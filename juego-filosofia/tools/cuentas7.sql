-- ============================================================================
--  ACADEMIA · REGALOS (comprar el curso para otra persona)
--  Pegar entero en Supabase → SQL Editor → Run (una sola vez). Requiere haber
--  ejecutado antes cuentas6.sql.
--
--  · Quien regala paga en Paddle un precio de pago único («Regalo 3 meses»,
--    «Regalo 12 meses»). Paddle avisa a la función del servidor y se crea un
--    código de regalo (p. ej. NAVI-7KQ2-M9XD).
--  · La página de compra muestra el código y una tarjeta navideña para enviar.
--  · Quien lo recibe entra con su cuenta y canjea el código: se le activa el
--    plan Academia por esos meses (si ya tenía, se suman).
--  · Al final: los precios de regalo que hay que registrar con sus pri_….
-- ============================================================================

alter table public.odisea_paddle_precios drop constraint if exists odisea_paddle_precios_plan_check;
alter table public.odisea_paddle_precios add constraint odisea_paddle_precios_plan_check
  check (plan in ('academia', 'docente', 'cert', 'regalo3', 'regalo6', 'regalo12'));

create table if not exists public.odisea_regalos (
  codigo text primary key,
  meses integer not null,
  de text not null default '',
  para text not null default '',
  mensaje text not null default '',
  txn text unique,                    -- txn_… de Paddle
  comprado timestamptz not null default now(),
  canjeado_por text references public.odisea_viajeros(usuario) on delete set null,
  canjeado timestamptz
);
alter table public.odisea_regalos enable row level security;
revoke all on public.odisea_regalos from anon, authenticated;

-- ---------------------------------------------------------------- avisos de Paddle (versión con regalos)
create or replace function public.odisea_paddle_evento(p jsonb)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  t text := p->>'event_type'; d jsonb := p->'data'; ocurrio timestamptz := coalesce((p->>'occurred_at')::timestamptz, now());
  u text := lower(trim(coalesce(d->'custom_data'->>'usuario', ''))); pl text; it jsonb; venc timestamptz; c text; m int;
begin
  insert into odisea_paddle_avisos (id, tipo, datos) values (coalesce(p->>'event_id', gen_random_uuid()::text), coalesce(t, '?'), p)
  on conflict (id) do nothing;
  if not found then return 'repetido'; end if;

  for it in select * from jsonb_array_elements(coalesce(d->'items', '[]'::jsonb)) loop
    select plan into pl from odisea_paddle_precios where price_id = coalesce(it->'price'->>'id', it->>'price_id');
    exit when pl is not null;
  end loop;
  if pl is null then return 'precio_desconocido'; end if;

  -- regalo: no necesita cuenta; se crea un código por transacción
  if pl like 'regalo%' then
    if t <> 'transaction.completed' then return 'ignorado'; end if;
    if exists (select 1 from odisea_regalos where txn = d->>'id') then return 'repetido'; end if;
    m := substring(pl from 7)::int;
    loop
      c := 'NAVI-' || upper(substr(translate(encode(gen_random_bytes(9), 'base64'), '+/=0O1Il', ''), 1, 4)) || '-' || upper(substr(translate(encode(gen_random_bytes(9), 'base64'), '+/=0O1Il', ''), 1, 4));
      exit when length(c) = 14 and not exists (select 1 from odisea_regalos where codigo = c);
    end loop;
    insert into odisea_regalos (codigo, meses, de, para, mensaje, txn, comprado)
    values (c, m, left(coalesce(d->'custom_data'->>'de', ''), 60), left(coalesce(d->'custom_data'->>'para', ''), 60), left(coalesce(d->'custom_data'->>'mensaje', ''), 300), d->>'id', ocurrio);
    return 'regalo';
  end if;

  if u = '' then select usuario into u from odisea_pagos where id = d->>'id' or id = d->>'subscription_id' limit 1; end if;
  if u is null or u = '' or not exists (select 1 from odisea_viajeros where usuario = u) then return 'sin_usuario'; end if;

  if t like 'subscription.%' then
    venc := coalesce((d->'current_billing_period'->>'ends_at')::timestamptz, (d->>'canceled_at')::timestamptz);
    insert into odisea_pagos (id, usuario, plan, estado, vence, cliente, gestionar, actualizar_pago, evento, actualizado)
    values (d->>'id', u, pl, d->>'status', venc, d->>'customer_id', d->'management_urls'->>'cancel', d->'management_urls'->>'update_payment_method', ocurrio, now())
    on conflict (id) do update set
      plan = excluded.plan, estado = excluded.estado, vence = coalesce(excluded.vence, odisea_pagos.vence),
      cliente = coalesce(excluded.cliente, odisea_pagos.cliente), gestionar = coalesce(excluded.gestionar, odisea_pagos.gestionar),
      actualizar_pago = coalesce(excluded.actualizar_pago, odisea_pagos.actualizar_pago), evento = excluded.evento, actualizado = now()
    where odisea_pagos.evento <= excluded.evento;
    return 'ok';
  elsif t = 'transaction.completed' and d->>'subscription_id' is null then
    insert into odisea_pagos (id, usuario, plan, estado, cliente, evento) values (d->>'id', u, pl, 'completed', d->>'customer_id', ocurrio)
    on conflict (id) do nothing;
    return 'ok';
  end if;
  return 'ignorado';
end $$;
revoke all on function public.odisea_paddle_evento(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------- ver el código recién comprado
-- Lo consulta la página de compra con el txn_… que entrega Paddle al terminar el pago
-- (identificador largo y aleatorio, solo lo conoce quien pagó).
create or replace function public.odisea_regalo_ver(p_txn text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('codigo', codigo, 'meses', meses, 'de', de, 'para', para, 'mensaje', mensaje, 'canjeado', canjeado is not null)
  from odisea_regalos where txn = p_txn and length(coalesce(p_txn, '')) > 10;
$$;
grant execute on function public.odisea_regalo_ver(text) to anon, authenticated;

-- ---------------------------------------------------------------- canjear
create or replace function public.odisea_regalo_canjear(p_usuario text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); cod text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g')); r record; desde timestamptz; hasta timestamptz;
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion'; end if;
  if cod !~ '^NAVI-' then cod := 'NAVI-' || cod; end if;
  select * into r from odisea_regalos where codigo = cod for update;
  if r is null then raise exception 'codigo_invalido'; end if;
  if r.canjeado is not null then raise exception 'ya_canjeado'; end if;
  -- si ya tiene un plan Academia vigente, los meses se suman al final
  select greatest(now(), coalesce(max(vence), now())) into desde from odisea_pagos
   where usuario = u and plan in ('academia', 'docente') and estado in ('active', 'trialing', 'past_due', 'canceled') and coalesce(vence, now()) > now();
  hasta := coalesce(desde, now()) + make_interval(months => r.meses);
  insert into odisea_pagos (id, usuario, plan, estado, vence, evento) values ('reg_' || cod, u, 'academia', 'active', hasta, now());
  update odisea_regalos set canjeado_por = u, canjeado = now() where codigo = cod;
  return jsonb_build_object('meses', r.meses, 'vence', hasta, 'de', r.de);
end $$;
grant execute on function public.odisea_regalo_canjear(text, text, text) to anon, authenticated;

-- ---------------------------------------------------------------- precios de regalo (completar)
-- Crea en Paddle un producto «Regalo: Curso de Filosofía» con precios de PAGO ÚNICO
-- y regístralos aquí con su pri_… (regalo3 = 3 meses, regalo6 = 6 meses, regalo12 = 12 meses):
-- insert into odisea_paddle_precios (price_id, plan) values
--   ('pri_REGALO_3_MESES',  'regalo3'),
--   ('pri_REGALO_12_MESES', 'regalo12')
-- on conflict (price_id) do update set plan = excluded.plan;

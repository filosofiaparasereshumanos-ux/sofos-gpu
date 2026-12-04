-- ============================================================================
--  ACADEMIA · PAGOS CON PADDLE
--  Pegar entero en Supabase → SQL Editor → Run (una sola vez). Requiere haber
--  ejecutado antes cuentas.sql, cuentas2.sql y cuentas5.sql.
--
--  · Paddle avisa cada pago a la función «paddle-webhook» de Supabase, que
--    comprueba la firma y llama a odisea_paddle_evento (ver PAGOS.md).
--  · odisea_paddle_evento NO se puede llamar desde el juego: solo la función
--    del servidor, conectada directamente a la base de datos.
--  · El juego consulta su propio plan con odisea_acad_plan (usuario + sesión).
--  · Qué plan da cada precio de Paddle se define en odisea_paddle_precios
--    (al final de este archivo hay un ejemplo para completar con tus pri_…).
-- ============================================================================

create table if not exists public.odisea_paddle_precios (
  price_id text primary key,          -- pri_… de Paddle
  plan text not null check (plan in ('academia', 'docente', 'cert'))
);
alter table public.odisea_paddle_precios enable row level security;
revoke all on public.odisea_paddle_precios from anon, authenticated;

-- una fila por suscripción o compra
create table if not exists public.odisea_pagos (
  id text primary key,                -- sub_… (suscripción) o txn_… (compra única)
  usuario text not null references public.odisea_viajeros(usuario) on delete cascade,
  plan text not null,
  estado text not null,               -- active, trialing, past_due, paused, canceled, completed
  vence timestamptz,                  -- fin del período pagado (null en compras únicas)
  cliente text,                       -- ctm_… de Paddle
  gestionar text,                     -- enlace de Paddle para cancelar
  actualizar_pago text,               -- enlace de Paddle para cambiar la tarjeta
  evento timestamptz not null default now(),
  actualizado timestamptz not null default now()
);
alter table public.odisea_pagos enable row level security;
revoke all on public.odisea_pagos from anon, authenticated;
create index if not exists odisea_pagos_usuario on public.odisea_pagos(usuario);

-- registro de avisos recibidos (para revisar y no procesar dos veces el mismo)
create table if not exists public.odisea_paddle_avisos (
  id text primary key,                -- evt_… de Paddle
  tipo text not null,
  datos jsonb not null,
  recibido timestamptz not null default now()
);
alter table public.odisea_paddle_avisos enable row level security;
revoke all on public.odisea_paddle_avisos from anon, authenticated;

-- ---------------------------------------------------------------- avisos de Paddle
create or replace function public.odisea_paddle_evento(p jsonb)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare
  t text := p->>'event_type'; d jsonb := p->'data'; ocurrio timestamptz := coalesce((p->>'occurred_at')::timestamptz, now());
  u text := lower(trim(coalesce(d->'custom_data'->>'usuario', ''))); pl text; it jsonb; venc timestamptz;
begin
  insert into odisea_paddle_avisos (id, tipo, datos) values (coalesce(p->>'event_id', gen_random_uuid()::text), coalesce(t, '?'), p)
  on conflict (id) do nothing;
  if not found then return 'repetido'; end if;

  -- qué plan corresponde a los productos comprados
  for it in select * from jsonb_array_elements(coalesce(d->'items', '[]'::jsonb)) loop
    select plan into pl from odisea_paddle_precios where price_id = coalesce(it->'price'->>'id', it->>'price_id');
    exit when pl is not null;
  end loop;
  if pl is null then return 'precio_desconocido'; end if;

  -- si el aviso no trae el usuario (p. ej. una renovación), se busca por la suscripción ya guardada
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
    where odisea_pagos.evento <= excluded.evento;   -- un aviso viejo que llega tarde no pisa uno nuevo
    return 'ok';
  elsif t = 'transaction.completed' and d->>'subscription_id' is null then
    insert into odisea_pagos (id, usuario, plan, estado, cliente, evento) values (d->>'id', u, pl, 'completed', d->>'customer_id', ocurrio)
    on conflict (id) do nothing;
    return 'ok';
  end if;
  return 'ignorado';
end $$;
revoke all on function public.odisea_paddle_evento(jsonb) from public, anon, authenticated;

-- ---------------------------------------------------------------- plan propio (lo consulta el juego)
create or replace function public.odisea_acad_plan(p_usuario text, p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); s record;
begin
  if not odisea_ok(u, p_token) then return null; end if;
  -- la suscripción vigente más favorable (docente > academia); 3 días de gracia tras el vencimiento
  select * into s from odisea_pagos
   where usuario = u and plan in ('academia', 'docente')
     and estado in ('active', 'trialing', 'past_due', 'canceled') and coalesce(vence, now()) + interval '3 days' > now()
   order by (plan = 'docente') desc, vence desc nulls last limit 1;
  return jsonb_build_object(
    'plan', s.plan, 'estado', s.estado, 'vence', s.vence, 'gestionar', s.gestionar, 'actualizar_pago', s.actualizar_pago,
    'cert', exists (select 1 from odisea_pagos where usuario = u and plan = 'cert' and estado = 'completed'));
end $$;
grant execute on function public.odisea_acad_plan(text, text) to anon, authenticated;

-- ---------------------------------------------------------------- precios (completar)
-- Reemplaza los pri_… por los ID de tus precios en Paddle (Catálogo → Productos) y ejecuta:
-- insert into odisea_paddle_precios (price_id, plan) values
--   ('pri_ACADEMIA_MENSUAL', 'academia'),
--   ('pri_ACADEMIA_ANUAL',   'academia'),
--   ('pri_DOCENTE_MENSUAL',  'docente'),
--   ('pri_CERTIFICADO',      'cert')
-- on conflict (price_id) do update set plan = excluded.plan;

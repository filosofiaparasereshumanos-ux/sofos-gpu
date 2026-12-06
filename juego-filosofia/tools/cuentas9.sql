-- ODISEA · CUENTAS 9 · CÓDIGOS DE REGALO DE VARIOS USOS
-- Requiere haber ejecutado antes cuentas7.sql (tabla odisea_regalos).
-- Ejecutar una vez en Supabase → SQL Editor. No borra nada: los códigos existentes siguen valiendo para 1 cuenta.
--  · odisea_regalos.usos: cuántas cuentas pueden canjear el código (por defecto 1).
--  · odisea_regalo_canjes: quién canjeó cada código (una vez por cuenta).
--  · odisea_regalo_canjear: acepta códigos de varios usos.
-- Los códigos concretos NO se guardan en este archivo (el repositorio es público).

alter table public.odisea_regalos add column if not exists usos integer not null default 1;

create table if not exists public.odisea_regalo_canjes (
  codigo text not null references public.odisea_regalos(codigo) on delete cascade,
  usuario text not null references public.odisea_viajeros(usuario) on delete cascade,
  canjeado timestamptz not null default now(),
  primary key (codigo, usuario)
);
alter table public.odisea_regalo_canjes enable row level security;
revoke all on public.odisea_regalo_canjes from anon, authenticated;

-- los canjes ya hechos con códigos de un uso pasan a la tabla nueva
insert into public.odisea_regalo_canjes (codigo, usuario, canjeado)
  select codigo, canjeado_por, canjeado from public.odisea_regalos where canjeado_por is not null
  on conflict do nothing;

create or replace function public.odisea_regalo_canjear(p_usuario text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); cod text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g')); r record; n integer; desde timestamptz; hasta timestamptz;
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion'; end if;
  if cod !~ '^NAVI-' then cod := 'NAVI-' || cod; end if;
  select * into r from odisea_regalos where codigo = cod for update;
  if r is null then raise exception 'codigo_invalido'; end if;
  if exists (select 1 from odisea_regalo_canjes where codigo = cod and usuario = u) then raise exception 'ya_lo_usaste'; end if;
  select count(*) into n from odisea_regalo_canjes where codigo = cod;
  if n >= greatest(r.usos, 1) then raise exception 'ya_canjeado'; end if;
  -- si ya tiene un plan Academia vigente, los meses se suman al final
  select greatest(now(), coalesce(max(vence), now())) into desde from odisea_pagos
   where usuario = u and plan in ('academia', 'docente') and estado in ('active', 'trialing', 'past_due', 'canceled') and coalesce(vence, now()) > now();
  hasta := coalesce(desde, now()) + make_interval(months => r.meses);
  insert into odisea_pagos (id, usuario, plan, estado, vence, evento)
    values ('reg_' || cod || case when r.usos > 1 then '_' || u else '' end, u, 'academia', 'active', hasta, now());
  insert into odisea_regalo_canjes (codigo, usuario) values (cod, u);
  update odisea_regalos set canjeado_por = u, canjeado = now() where codigo = cod and n + 1 >= greatest(r.usos, 1);
  return jsonb_build_object('meses', r.meses, 'vence', hasta, 'de', r.de, 'quedan', greatest(r.usos, 1) - n - 1);
end $$;
grant execute on function public.odisea_regalo_canjear(text, text, text) to anon, authenticated;

-- Para crear un código de varios usos (cambia el código, los meses y los usos):
--   insert into public.odisea_regalos (codigo, meses, usos, de, mensaje)
--   values ('NAVI-XXXX-XXXX', 12, 10, 'Filosofía para Seres Humanos', 'cortesía');
-- Para ver quién lo canjeó:
--   select * from public.odisea_regalo_canjes where codigo = 'NAVI-XXXX-XXXX' order by canjeado;

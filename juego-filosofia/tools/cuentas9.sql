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

-- ---------------------------------------------------------------- página de regalo
-- Lo que ve el invitado antes de canjear: cuántos meses y de parte de quién (sin datos de nadie más).
create or replace function public.odisea_regalo_info(p_codigo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cod text := upper(regexp_replace(coalesce(p_codigo, ''), '\s', '', 'g')); r record; n integer;
begin
  if cod !~ '^NAVI-' then cod := 'NAVI-' || cod; end if;
  select * into r from odisea_regalos where codigo = cod;
  if r is null then return null; end if;
  select count(*) into n from odisea_regalo_canjes where codigo = cod;
  return jsonb_build_object('meses', r.meses, 'de', r.de, 'quedan', greatest(greatest(r.usos, 1) - n, 0));
end $$;
grant execute on function public.odisea_regalo_info(text) to anon, authenticated;

-- Nombre y correo (opcional) que el invitado deja al crear su cuenta. Solo el administrador puede leerlos.
create table if not exists public.odisea_perfiles (
  usuario text primary key references public.odisea_viajeros(usuario) on delete cascade,
  nombre text not null default '',
  correo text not null default '',
  origen text not null default '',
  actualizado timestamptz not null default now()
);
alter table public.odisea_perfiles enable row level security;
revoke all on public.odisea_perfiles from anon, authenticated;

create or replace function public.odisea_perfil_guardar(p_usuario text, p_token text, p_nombre text, p_correo text, p_origen text default '')
returns void language plpgsql security definer set search_path = public as $$
declare u text := lower(trim(p_usuario)); c text := lower(trim(coalesce(p_correo, '')));
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion'; end if;
  if c <> '' and c !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then raise exception 'correo_invalido'; end if;
  insert into odisea_perfiles (usuario, nombre, correo, origen) values (u, left(trim(coalesce(p_nombre, '')), 60), left(c, 120), left(coalesce(p_origen, ''), 40))
  on conflict (usuario) do update set nombre = excluded.nombre, correo = case when excluded.correo <> '' then excluded.correo else odisea_perfiles.correo end,
    origen = case when odisea_perfiles.origen = '' then excluded.origen else odisea_perfiles.origen end, actualizado = now();
end $$;
grant execute on function public.odisea_perfil_guardar(text, text, text, text, text) to anon, authenticated;
-- Para verlos:  select * from public.odisea_perfiles order by actualizado desc;

-- Para la página estadisticas.html (sección Pagos → Inscritos): nombre, correo y regalo canjeado. Solo administradores.
create or replace function public.odisea_perfiles_admin(p_usuario text, p_token text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare u text := lower(trim(p_usuario));
begin
  if not odisea_ok(u, p_token) or not exists (select 1 from odisea_admins where usuario = u) then raise exception 'no_autorizado'; end if;
  return coalesce((select jsonb_agg(x order by x->>'actualizado' desc) from (
    select jsonb_build_object('usuario', p.usuario, 'nombre', p.nombre, 'correo', p.correo, 'origen', p.origen, 'actualizado', p.actualizado,
      'codigos', (select string_agg(c.codigo, ', ' order by c.canjeado) from odisea_regalo_canjes c where c.usuario = p.usuario)) as x
    from odisea_perfiles p order by p.actualizado desc limit 2000) s), '[]'::jsonb);
end $$;
grant execute on function public.odisea_perfiles_admin(text, text) to anon, authenticated;

-- Para crear un código de varios usos (cambia el código, los meses y los usos):
--   insert into public.odisea_regalos (codigo, meses, usos, de, mensaje)
--   values ('NAVI-XXXX-XXXX', 12, 10, 'Filosofía para Seres Humanos', 'cortesía');
-- Para ver quién lo canjeó:
--   select * from public.odisea_regalo_canjes where codigo = 'NAVI-XXXX-XXXX' order by canjeado;

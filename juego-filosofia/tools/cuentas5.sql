-- ============================================================================
--  ACADEMIA · PROGRESO EN LA NUBE Y PLAN INSTITUCIÓN / UNIVERSIDAD
--  Pegar entero en Supabase → SQL Editor → Run (una sola vez). Requiere haber
--  ejecutado antes cuentas.sql y cuentas2.sql (usa odisea_viajeros y odisea_ok).
--
--  · Cada cuenta guarda su progreso de la Academia (semanas, exámenes, cuaderno).
--  · Una institución (colegio, universidad, seminario) tiene un administrador,
--    un código y un número de cupos. El administrador crea las cuentas de sus
--    estudiantes (usuario y clave inicial) y ve su avance en un panel.
--  · Al crearse, la institución queda en PRUEBA por 30 días con 40 cupos.
--    Para activarla tras el pago, el dueño del proyecto ejecuta, por ejemplo:
--      update odisea_instituciones set plan = 'activa', cupos = 200,
--             vence = now() + interval '6 months' where codigo = 'ABC123';
-- ============================================================================
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.odisea_academia (
  usuario text primary key references public.odisea_viajeros(usuario) on delete cascade,
  progreso jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now()
);
alter table public.odisea_academia enable row level security;
revoke all on public.odisea_academia from anon, authenticated;

create table if not exists public.odisea_instituciones (
  codigo text primary key,
  nombre text not null,
  admin text not null references public.odisea_viajeros(usuario) on delete cascade,
  plan text not null default 'prueba' check (plan in ('prueba', 'activa', 'suspendida')),
  cupos integer not null default 40,
  vence timestamptz not null default now() + interval '30 days',
  creado timestamptz not null default now()
);
alter table public.odisea_instituciones enable row level security;
revoke all on public.odisea_instituciones from anon, authenticated;

create table if not exists public.odisea_inst_alumnos (
  codigo text not null references public.odisea_instituciones(codigo) on delete cascade,
  usuario text not null references public.odisea_viajeros(usuario) on delete cascade,
  nombre text not null default '',
  grupo text not null default '',
  creado timestamptz not null default now(),
  primary key (codigo, usuario)
);
alter table public.odisea_inst_alumnos enable row level security;
revoke all on public.odisea_inst_alumnos from anon, authenticated;
create index if not exists odisea_inst_alumnos_usuario on public.odisea_inst_alumnos(usuario);

-- ---------------------------------------------------------------- progreso propio
create or replace function public.odisea_acad_guardar(p_usuario text, p_token text, p_prog jsonb)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
begin
  if not odisea_ok(p_usuario, p_token) then return false; end if;
  if pg_column_size(p_prog) > 200000 then raise exception 'demasiado_grande'; end if;
  insert into odisea_academia (usuario, progreso, actualizado) values (lower(trim(p_usuario)), coalesce(p_prog, '{}'::jsonb), now())
  on conflict (usuario) do update set progreso = excluded.progreso, actualizado = now();
  return true;
end $$;

-- devuelve el progreso y el acceso institucional (si la cuenta pertenece a una institución vigente)
create or replace function public.odisea_acad_cargar(p_usuario text, p_token text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); r jsonb;
begin
  if not odisea_ok(u, p_token) then return null; end if;
  select jsonb_build_object(
    'progreso', coalesce((select progreso from odisea_academia where usuario = u), '{}'::jsonb),
    'inst', (select jsonb_build_object('codigo', i.codigo, 'nombre', i.nombre, 'plan', i.plan, 'vence', i.vence,
               'vigente', i.plan <> 'suspendida' and i.vence > now())
             from odisea_inst_alumnos a join odisea_instituciones i on i.codigo = a.codigo where a.usuario = u order by a.creado desc limit 1),
    'admin', (select coalesce(jsonb_agg(jsonb_build_object('codigo', codigo, 'nombre', nombre, 'plan', plan, 'cupos', cupos, 'vence', vence)), '[]'::jsonb)
              from odisea_instituciones where admin = u)) into r;
  return r;
end $$;

-- ---------------------------------------------------------------- administración
create or replace function public.odisea_inst_crear(p_usuario text, p_token text, p_nombre text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); c text; n text := left(trim(coalesce(p_nombre, '')), 80);
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion'; end if;
  if length(n) < 3 then raise exception 'nombre_corto'; end if;
  if (select count(*) from odisea_instituciones where admin = u) >= 5 then raise exception 'demasiadas'; end if;
  loop
    c := upper(substr(translate(encode(gen_random_bytes(8), 'base64'), '+/=0O1Il', ''), 1, 6));
    exit when length(c) = 6 and not exists (select 1 from odisea_instituciones where codigo = c);
  end loop;
  insert into odisea_instituciones (codigo, nombre, admin) values (c, n, u);
  return jsonb_build_object('codigo', c, 'nombre', n, 'plan', 'prueba', 'cupos', 40);
end $$;

create or replace function public.odisea_inst_es_admin(u text, p_token text, p_codigo text)
returns boolean language sql stable security definer set search_path = public, extensions as $$
  select odisea_ok(u, p_token) and exists (select 1 from odisea_instituciones where codigo = upper(trim(p_codigo)) and admin = lower(trim(u)));
$$;
revoke all on function public.odisea_inst_es_admin(text, text, text) from public, anon, authenticated;

-- crea cuentas de estudiantes: p_lista = [{"usuario": "ana.perez", "nombre": "Ana Pérez", "grupo": "Filosofía I"}]
-- devuelve cada usuario con su clave inicial (solo se muestra esta vez)
create or replace function public.odisea_inst_alumnos_crear(p_usuario text, p_token text, p_codigo text, p_lista jsonb)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare cod text := upper(trim(p_codigo)); x jsonb; un text; base text; k int; cl text; out jsonb := '[]'::jsonb; libres int;
begin
  if not odisea_inst_es_admin(p_usuario, p_token, cod) then raise exception 'sin_permiso'; end if;
  if jsonb_typeof(p_lista) <> 'array' or jsonb_array_length(p_lista) > 200 then raise exception 'lista_invalida'; end if;
  select i.cupos - (select count(*) from odisea_inst_alumnos where codigo = cod) into libres from odisea_instituciones i where i.codigo = cod;
  if jsonb_array_length(p_lista) > libres then raise exception 'sin_cupos:%', libres; end if;
  for x in select * from jsonb_array_elements(p_lista) loop
    base := left(regexp_replace(lower(coalesce(x->>'usuario', '')), '[^a-z0-9_.ñáéíóúü-]', '', 'g'), 20);
    if length(base) < 3 then base := 'alumno'; end if;
    un := base; k := 1;
    while exists (select 1 from odisea_viajeros where usuario = un) loop k := k + 1; un := left(base, 20) || k::text; end loop;
    cl := lower(substr(translate(encode(gen_random_bytes(9), 'base64'), '+/=0O1Il', ''), 1, 8));
    insert into odisea_viajeros (usuario, clave) values (un, crypt(cl, gen_salt('bf', 10)));
    insert into odisea_inst_alumnos (codigo, usuario, nombre, grupo) values (cod, un, left(coalesce(x->>'nombre', ''), 80), left(coalesce(x->>'grupo', ''), 40));
    out := out || jsonb_build_object('usuario', un, 'clave', cl, 'nombre', coalesce(x->>'nombre', ''), 'grupo', coalesce(x->>'grupo', ''));
  end loop;
  return out;
end $$;

-- un estudiante que ya tiene cuenta puede unirse con el código de la institución
create or replace function public.odisea_inst_unirse(p_usuario text, p_token text, p_codigo text, p_nombre text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); cod text := upper(trim(p_codigo)); i record;
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion'; end if;
  select * into i from odisea_instituciones where codigo = cod;
  if i is null then raise exception 'codigo_invalido'; end if;
  if (select count(*) from odisea_inst_alumnos where codigo = cod) >= i.cupos then raise exception 'sin_cupos'; end if;
  insert into odisea_inst_alumnos (codigo, usuario, nombre) values (cod, u, left(coalesce(p_nombre, ''), 80)) on conflict do nothing;
  return jsonb_build_object('codigo', i.codigo, 'nombre', i.nombre);
end $$;

-- panel: estudiantes con su avance
create or replace function public.odisea_inst_panel(p_usuario text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare cod text := upper(trim(p_codigo));
begin
  if not odisea_inst_es_admin(p_usuario, p_token, cod) then raise exception 'sin_permiso'; end if;
  return jsonb_build_object(
    'inst', (select to_jsonb(i) - 'admin' from odisea_instituciones i where codigo = cod),
    'alumnos', (select coalesce(jsonb_agg(jsonb_build_object('usuario', a.usuario, 'nombre', a.nombre, 'grupo', a.grupo,
        'progreso', jsonb_build_object('w', coalesce(ac.progreso->'w', '{}'::jsonb), 'ex', coalesce(ac.progreso->'ex', '{}'::jsonb), 'fin', coalesce(ac.progreso->'fin', '{}'::jsonb) - 'essay'),
        'actualizado', ac.actualizado) order by a.grupo, a.nombre), '[]'::jsonb)
      from odisea_inst_alumnos a left join odisea_academia ac on ac.usuario = a.usuario where a.codigo = cod));
end $$;

-- leer el cuaderno (reflexiones y ensayo) de un estudiante, para corregir
create or replace function public.odisea_inst_cuaderno(p_usuario text, p_token text, p_codigo text, p_alumno text)
returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare cod text := upper(trim(p_codigo));
begin
  if not odisea_inst_es_admin(p_usuario, p_token, cod) then raise exception 'sin_permiso'; end if;
  if not exists (select 1 from odisea_inst_alumnos where codigo = cod and usuario = lower(trim(p_alumno))) then raise exception 'no_es_alumno'; end if;
  return (select progreso from odisea_academia where usuario = lower(trim(p_alumno)));
end $$;

-- nueva clave para un estudiante que la olvidó
create or replace function public.odisea_inst_clave(p_usuario text, p_token text, p_codigo text, p_alumno text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare cod text := upper(trim(p_codigo)); cl text;
begin
  if not odisea_inst_es_admin(p_usuario, p_token, cod) then raise exception 'sin_permiso'; end if;
  if not exists (select 1 from odisea_inst_alumnos where codigo = cod and usuario = lower(trim(p_alumno))) then raise exception 'no_es_alumno'; end if;
  cl := lower(substr(translate(encode(gen_random_bytes(9), 'base64'), '+/=0O1Il', ''), 1, 8));
  update odisea_viajeros set clave = crypt(cl, gen_salt('bf', 10)), tokens = '{}' where usuario = lower(trim(p_alumno));
  return cl;
end $$;

-- quitar a un estudiante de la institución (su cuenta sigue existiendo)
create or replace function public.odisea_inst_quitar(p_usuario text, p_token text, p_codigo text, p_alumno text)
returns boolean language plpgsql security definer set search_path = public, extensions as $$
declare cod text := upper(trim(p_codigo));
begin
  if not odisea_inst_es_admin(p_usuario, p_token, cod) then raise exception 'sin_permiso'; end if;
  delete from odisea_inst_alumnos where codigo = cod and usuario = lower(trim(p_alumno));
  return true;
end $$;

grant execute on function
  public.odisea_acad_guardar(text, text, jsonb), public.odisea_acad_cargar(text, text),
  public.odisea_inst_crear(text, text, text), public.odisea_inst_alumnos_crear(text, text, text, jsonb),
  public.odisea_inst_unirse(text, text, text, text), public.odisea_inst_panel(text, text, text),
  public.odisea_inst_cuaderno(text, text, text, text), public.odisea_inst_clave(text, text, text, text),
  public.odisea_inst_quitar(text, text, text, text)
to anon, authenticated;

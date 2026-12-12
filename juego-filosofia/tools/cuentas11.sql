-- Odisea de la Razón · aula en vivo
-- Código corto de 6 letras, entregas sin cuenta, panel del docente y sus clases en cualquier aparato.
-- Pegar entero en Supabase → SQL Editor → Run, después de cuentas2.sql. Solo añade cosas:
-- no cambia ni borra las tablas ni las funciones que ya existen.

-- código corto de cada clase en línea (lo pide el docente dueño de la clase)
create table if not exists public.odisea_aula_cortos (
  corto text primary key check (corto ~ '^[2-9A-HJ-NP-Z]{6}$'),
  codigo text not null unique references public.odisea_clases(codigo) on delete cascade,
  creado timestamptz not null default now());

-- avance de estudiantes sin cuenta: cada aparato tiene un identificador secreto al azar
create table if not exists public.odisea_aula_libres (
  codigo text not null references public.odisea_clases(codigo) on delete cascade,
  alumno text not null check (alumno ~ '^[a-z0-9]{16,32}$'),
  nombre text not null,
  linea text not null,
  actualizado timestamptz not null default now(),
  primary key (codigo, alumno));

alter table public.odisea_aula_cortos enable row level security;
alter table public.odisea_aula_libres enable row level security;
revoke all on public.odisea_aula_cortos, public.odisea_aula_libres from anon, authenticated;

-- el docente pide (o recupera) el código corto de su clase
create or replace function public.odisea_aula_corto(p_usuario text, p_token text, p_codigo text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare u text := lower(trim(p_usuario)); cod text := upper(trim(p_codigo)); c text; a text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'; b bytea; i int;
begin
  if not odisea_ok(p_usuario, p_token) then raise exception 'sesion'; end if;
  if not exists (select 1 from odisea_clases where codigo = cod and docente = u) then raise exception 'no_es_tu_clase'; end if;
  select corto into c from odisea_aula_cortos where codigo = cod;
  if c is not null then return c; end if;
  if (select count(*) from odisea_aula_cortos k join odisea_clases l on l.codigo = k.codigo where l.docente = u) >= 200 then raise exception 'demasiadas'; end if;
  loop
    b := gen_random_bytes(6); c := '';
    for i in 0..5 loop c := c || substr(a, (get_byte(b, i) % 32) + 1, 1); end loop;
    exit when not exists (select 1 from odisea_aula_cortos where corto = c);
  end loop;
  insert into odisea_aula_cortos (corto, codigo) values (c, cod);
  return c;
end $$;

-- el estudiante escribe el código corto y recibe el código completo de la tarea
create or replace function public.odisea_aula_abrir(p_corto text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('codigo', k.codigo, 'titulo', l.titulo)
  from odisea_aula_cortos k join odisea_clases l on l.codigo = k.codigo
  where k.corto = upper(regexp_replace(coalesce(p_corto, ''), '[^0-9A-Za-z]', '', 'g'));
$$;

-- el estudiante sin cuenta envía (y actualiza) su entrega firmada; solo en clases con código corto
create or replace function public.odisea_aula_entregar(p_codigo text, p_alumno text, p_nombre text, p_linea text)
returns boolean language plpgsql security definer set search_path = public as $$
declare cod text := upper(trim(p_codigo));
begin
  if not exists (select 1 from odisea_aula_cortos where codigo = cod) then return false; end if;
  if p_linea is null or length(p_linea) > 400 or left(p_linea, length(cod) + 9) <> 'ENTREGA:' || cod || ':' then return false; end if;
  if p_alumno !~ '^[a-z0-9]{16,32}$' then return false; end if;
  if not exists (select 1 from odisea_aula_libres where codigo = cod and alumno = p_alumno)
     and (select count(*) from odisea_aula_libres where codigo = cod) >= 300 then return false; end if;
  insert into odisea_aula_libres (codigo, alumno, nombre, linea) values (cod, p_alumno, left(coalesce(p_nombre, ''), 40), p_linea)
  on conflict (codigo, alumno) do update set nombre = excluded.nombre, linea = excluded.linea, actualizado = now();
  return true;
end $$;

-- el docente ve todas las entregas de su clase (con cuenta y sin cuenta) y cuándo llegó cada una
create or replace function public.odisea_aula_panel(p_usuario text, p_token text, p_codigo text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare cod text := upper(trim(p_codigo));
begin
  if not odisea_ok(p_usuario, p_token) then raise exception 'sesion'; end if;
  if not exists (select 1 from odisea_clases where codigo = cod and docente = lower(trim(p_usuario))) then raise exception 'no_es_tu_clase'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('linea', linea, 'actualizado', actualizado, 'cuenta', cuenta) order by actualizado desc), '[]'::jsonb) from (
    select linea, actualizado, true as cuenta from odisea_entregas where codigo = cod
    union all select linea, actualizado, false from odisea_aula_libres where codigo = cod) x);
end $$;

-- las clases del docente, para verlas desde cualquier aparato
create or replace function public.odisea_aula_mias(p_usuario text, p_token text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare u text := lower(trim(p_usuario));
begin
  if not odisea_ok(p_usuario, p_token) then raise exception 'sesion'; end if;
  return (select coalesce(jsonb_agg(jsonb_build_object('codigo', l.codigo, 'titulo', l.titulo, 'creado', l.creado, 'corto', k.corto,
      'n', (select count(*) from odisea_entregas e where e.codigo = l.codigo) + (select count(*) from odisea_aula_libres f where f.codigo = l.codigo)) order by l.creado desc), '[]'::jsonb)
    from odisea_clases l left join odisea_aula_cortos k on k.codigo = l.codigo where l.docente = u);
end $$;

grant execute on function public.odisea_aula_corto(text, text, text), public.odisea_aula_abrir(text),
  public.odisea_aula_entregar(text, text, text, text), public.odisea_aula_panel(text, text, text),
  public.odisea_aula_mias(text, text) to anon, authenticated;

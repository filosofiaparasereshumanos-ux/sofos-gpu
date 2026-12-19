-- Entrar con Google: tabla odisea_google y función odisea_google_entrar (solo la llama el servidor odisea-api,
-- que valida el token de Google con GOOGLE_CLIENT_ID). El servidor la crea solo al arrancar.
create table if not exists public.odisea_google (
  sub text primary key,
  usuario text not null unique,
  email text,
  creado timestamptz not null default now()
);
revoke all on public.odisea_google from public;
create or replace function public.odisea_google_entrar(p_sub text, p_email text, p_usuario text, p_token text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u text; base text; cand text; i int := 0;
begin
  if coalesce(p_sub, '') = '' then raise exception 'google_invalido'; end if;
  select g.usuario into u from odisea_google g where g.sub = p_sub;
  if u is not null and not exists (select 1 from odisea_viajeros where usuario = u) then delete from odisea_google where sub = p_sub; u := null; end if;
  if u is not null then
    update odisea_google set email = p_email where sub = p_sub;
    return odisea_sesion(u) || jsonb_build_object('vinculada', false);
  end if;
  if coalesce(p_usuario, '') <> '' and odisea_ok(p_usuario, p_token) then
    u := lower(trim(p_usuario));
    if exists (select 1 from odisea_google where usuario = u) then raise exception 'cuenta_ya_vinculada'; end if;
    insert into odisea_google (sub, usuario, email) values (p_sub, u, p_email);
    return odisea_sesion(u) || jsonb_build_object('vinculada', true);
  end if;
  base := lower(regexp_replace(split_part(coalesce(p_email, ''), '@', 1), '[^a-zA-Z0-9_.-]', '', 'g'));
  if length(base) < 3 then base := 'viajero'; end if;
  base := left(base, 18); cand := base;
  while exists (select 1 from odisea_viajeros where usuario = cand) loop
    i := i + 1; if i > 50 then raise exception 'usuario_ocupado'; end if;
    cand := base || (100 + floor(random() * 9900))::int::text;
  end loop;
  insert into odisea_viajeros (usuario, clave) values (cand, crypt(encode(gen_random_bytes(24), 'hex'), gen_salt('bf', 10)));
  insert into odisea_google (sub, usuario, email) values (p_sub, cand, p_email);
  return odisea_sesion(cand) || jsonb_build_object('vinculada', false, 'nueva', true);
end $f$;
revoke all on function public.odisea_google_entrar(text, text, text, text) from public;

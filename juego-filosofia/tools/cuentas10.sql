-- ODISEA · CUENTAS 10 · ESTADÍSTICAS DE REGALOS CON CÓDIGOS DE VARIOS USOS
-- Requiere haber ejecutado antes cuentas8.sql y cuentas9.sql.
-- Ejecutar una vez en Supabase → SQL Editor. No borra nada.
-- Corrige la página estadisticas.html: «Regalos canjeados» contaba solo los códigos AGOTADOS, así que un código
-- de varios usos no sumaba nada hasta gastarse entero. Ahora cuenta cada canje (tabla odisea_regalo_canjes),
-- «sin canjear» cuenta los usos que quedan libres y la lista de regalos muestra canjes/usos y quién canjeó.
--
-- Consulta directa (SQL Editor), por si la quieres sin abrir la página:
--   select g.codigo, g.meses, greatest(g.usos, 1) as usos, count(c.usuario) as canjes, max(c.canjeado) as ultimo
--   from odisea_regalos g left join odisea_regalo_canjes c on c.codigo = g.codigo
--   group by g.codigo order by canjes desc;

create or replace function public.odisea_pagos_admin(p_usuario text, p_token text, p_dias integer default 30)
returns jsonb language plpgsql stable security definer set search_path = public, extensions as $$
declare
  u text := lower(trim(p_usuario)); desde timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_dias, 30), 3650)));
  r jsonb;
begin
  if not odisea_ok(u, p_token) or not exists (select 1 from odisea_admins where usuario = u) then raise exception 'no_autorizado'; end if;

  with tx as (   -- cobros completados (cada aviso transaction.completed de Paddle)
    select a.recibido, coalesce((a.datos->>'occurred_at')::timestamptz, a.recibido) as fecha, a.datos->'data' as d
    from odisea_paddle_avisos a where a.tipo = 'transaction.completed'
  ), txp as (
    select t.fecha, t.d->>'id' as txn, t.d->>'currency_code' as moneda,
      coalesce((t.d->'details'->'totals'->>'grand_total')::numeric, (t.d->'details'->'totals'->>'total')::numeric, 0) / 100 as bruto,
      coalesce((t.d->'details'->'totals'->>'earnings')::numeric, 0) / 100 as neto,
      coalesce((select p.plan from jsonb_array_elements(coalesce(t.d->'items', '[]'::jsonb)) it
                join odisea_paddle_precios p on p.price_id = coalesce(it->'price'->>'id', it->>'price_id') limit 1), '?') as plan,
      nullif(lower(coalesce(t.d->'custom_data'->>'usuario', '')), '') as usuario,
      t.d->'custom_data'->>'para' as para, t.d->'custom_data'->>'de' as de,
      t.d->>'subscription_id' as sub, t.d->>'origin' as origen
    from tx t
  )
  select jsonb_build_object(
    'resumen', jsonb_build_object(
      'academia_activas', (select count(*) from odisea_pagos where plan = 'academia' and id not like 'reg\_%' and estado in ('active', 'trialing')),
      'docente_activas', (select count(*) from odisea_pagos where plan = 'docente' and estado in ('active', 'trialing')),
      'pago_pendiente', (select count(*) from odisea_pagos where estado = 'past_due'),
      'canceladas_vigentes', (select count(*) from odisea_pagos where estado = 'canceled' and vence > now()),
      'regalos_activos', (select count(*) from odisea_pagos where id like 'reg\_%' and vence > now()),
      'regalos_vendidos', (select count(*) from odisea_regalos where comprado >= desde and txn is not null),
      'regalos_cortesia', (select count(*) from odisea_regalos where comprado >= desde and txn is null),
      'cuentas_total', (select count(*) from odisea_viajeros),
      'cuentas_nuevas', (select count(*) from odisea_viajeros where creado >= desde),
      'regalos_canjeados', (select count(*) from odisea_regalo_canjes where canjeado >= desde),
      'regalos_canjeados_total', (select count(*) from odisea_regalo_canjes),
      'regalos_sin_canjear', (select coalesce(sum(greatest(greatest(g.usos, 1) - coalesce(c.n, 0), 0)), 0) from odisea_regalos g
                               left join (select codigo, count(*) as n from odisea_regalo_canjes group by codigo) c on c.codigo = g.codigo),
      'cobros', (select count(*) from txp where fecha >= desde),
      'cancelaciones', (select count(*) from odisea_paddle_avisos where tipo = 'subscription.canceled' and recibido >= desde)
    ),
    'ingresos', coalesce((select jsonb_agg(jsonb_build_object('moneda', moneda, 'bruto', bruto, 'neto', neto, 'n', n) order by bruto desc)
                 from (select moneda, sum(bruto) bruto, sum(neto) neto, count(*) n from txp where fecha >= desde group by moneda) s), '[]'),
    'por_plan', coalesce((select jsonb_agg(jsonb_build_object('plan', plan, 'moneda', moneda, 'bruto', bruto, 'n', n) order by bruto desc)
                 from (select plan, moneda, sum(bruto) bruto, count(*) n from txp where fecha >= desde group by plan, moneda) s), '[]'),
    'por_dia', coalesce((select jsonb_agg(jsonb_build_object('dia', dia, 'moneda', moneda, 'bruto', bruto, 'n', n) order by dia)
                 from (select date_trunc('day', fecha)::date dia, moneda, sum(bruto) bruto, count(*) n from txp where fecha >= desde group by 1, 2) s), '[]'),
    'cobros_lista', coalesce((select jsonb_agg(x order by x->>'fecha' desc) from (
                 select jsonb_build_object('fecha', fecha, 'txn', txn, 'plan', plan, 'moneda', moneda, 'bruto', bruto, 'neto', neto,
                   'usuario', usuario, 'para', para, 'de', de, 'renovacion', sub is not null and origen = 'subscription_recurring') x
                 from txp where fecha >= desde order by fecha desc limit 200) s), '[]'),
    'suscripciones', coalesce((select jsonb_agg(x order by x->>'actualizado' desc) from (
                 select jsonb_build_object('usuario', usuario, 'plan', plan, 'estado', estado, 'vence', vence, 'id', id, 'actualizado', actualizado) x
                 from odisea_pagos order by actualizado desc limit 200) s), '[]'),
    'regalos', coalesce((select jsonb_agg(x order by x->>'comprado' desc) from (
                 select jsonb_build_object('codigo', g.codigo, 'meses', g.meses, 'de', g.de, 'para', g.para, 'comprado', g.comprado, 'cortesia', g.txn is null, 'usos', greatest(g.usos, 1),
                   'canjes', (select count(*) from odisea_regalo_canjes c where c.codigo = g.codigo),
                   'canjeado', (select max(c.canjeado) from odisea_regalo_canjes c where c.codigo = g.codigo),
                   'canjeado_por', (select string_agg(c.usuario, ', ' order by c.canjeado) from odisea_regalo_canjes c where c.codigo = g.codigo)) x
                 from odisea_regalos g order by g.comprado desc limit 200) s), '[]'),
    'cuentas', coalesce((select jsonb_agg(x order by x->>'creado' desc) from (
                 select jsonb_build_object('usuario', v.usuario, 'creado', v.creado, 'actualizado', v.actualizado, 'sabiduria', v.sabiduria,
                   'plan', (select p.plan from odisea_pagos p where p.usuario = v.usuario and p.estado in ('active', 'trialing') and coalesce(p.vence, now()) > now() limit 1)) x
                 from odisea_viajeros v order by v.creado desc limit 300) s), '[]'),
    'avisos_sin_procesar', (select count(*) from odisea_paddle_avisos a where a.tipo = 'transaction.completed' and a.recibido >= desde
                 and not exists (select 1 from odisea_pagos p where p.id = a.datos->'data'->>'id' or p.id = a.datos->'data'->>'subscription_id')
                 and not exists (select 1 from odisea_regalos g where g.txn = a.datos->'data'->>'id'))
  ) into r;
  return r;
end $$;
grant execute on function public.odisea_pagos_admin(text, text, integer) to anon, authenticated;

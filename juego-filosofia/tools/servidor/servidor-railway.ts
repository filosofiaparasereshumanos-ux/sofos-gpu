// Odisea de la Razón · API en Railway (reemplaza a Supabase).
// - POST /rest/v1/rpc/:fn       -> llama a las funciones de la base (mismo formato que Supabase/PostgREST)
// - POST /functions/v1/paddle-webhook (y /quick-responder) -> avisos de Paddle con firma HMAC
// - WS   /realtime/v1/websocket -> salas en vivo (canal de difusión, protocolo de Supabase Realtime)
// - GET  /...                   -> el juego (rama publicada en GitHub), con rangos para el audio y caché del navegador
import postgres from "postgres@3.4.5";

const sql = postgres(Bun.env.DATABASE_URL ?? "", { max: 5, idle_timeout: 30, onnotice: () => {} });
const PADDLE_SECRET = Bun.env.PADDLE_WEBHOOK_SECRET ?? "";
const RAMA = Bun.env.RAMA_PRUEBA ?? "claude/odisea-railway";
const REPO = "filosofiaparasereshumanos-ux/sofos-gpu";

// Funciones que el juego puede llamar (las mismas que Supabase dejaba al público).
const PUBLICAS = new Set([
  "odisea_acad_cargar", "odisea_acad_guardar", "odisea_acad_plan", "odisea_agora_ver", "odisea_agora_votar",
  "odisea_aula_abrir", "odisea_aula_corto", "odisea_aula_entregar", "odisea_aula_mias", "odisea_aula_panel",
  "odisea_cargar", "odisea_clase_entregar", "odisea_clase_entregas", "odisea_clase_registrar", "odisea_entrar",
  "odisea_guardar", "odisea_guardar_v2", "odisea_inst_alumnos_crear", "odisea_inst_clave", "odisea_inst_crear",
  "odisea_inst_cuaderno", "odisea_inst_panel", "odisea_inst_quitar", "odisea_inst_unirse", "odisea_metricas_sumar",
  "odisea_metricas_ver", "odisea_perfil_guardar", "odisea_perfiles_admin", "odisea_ranking", "odisea_regalo_canjear",
  "odisea_regalo_info", "odisea_regalo_ver", "odisea_registrar", "odisea_salir", "odisea_borrar_cuenta",
]);

type Fn = { args: string[]; types: string[]; nDef: number; ret: string };
let FNS: Map<string, Fn> | null = null;
async function fns(): Promise<Map<string, Fn>> {
  if (FNS) return FNS;
  const rows = await sql`
    select p.proname, coalesce(p.proargnames, '{}') as args, p.pronargdefaults as ndef, format_type(p.prorettype, null) as ret,
      array(select format_type(t, null) from unnest(p.proargtypes::oid[]) with ordinality u(t, i) order by i) as types
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public'`;
  const m = new Map<string, Fn>();
  for (const r of rows) if (PUBLICAS.has(r.proname)) m.set(r.proname, { args: r.args, types: r.types, nDef: r.ndef, ret: r.ret });
  FNS = m; return m;
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "apikey, authorization, content-type, x-client-info, prefer, accept-profile, content-profile",
  "Access-Control-Max-Age": "86400",
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json; charset=utf-8" } });
const noEncontrada = (fn: string) => json({ code: "PGRST202", details: null, hint: null, message: `Could not find the function public.${fn} in the schema cache` }, 404);

async function rpc(fn: string, req: Request): Promise<Response> {
  const m = await fns(); const f = m.get(fn);
  if (!f) return noEncontrada(fn);
  let body: Record<string, unknown> = {};
  try { const t = await req.text(); body = t ? JSON.parse(t) : {}; } catch { return json({ code: "PGRST102", message: "Empty or invalid json" }, 400); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return json({ code: "PGRST102", message: "Empty or invalid json" }, 400);
  const keys = Object.keys(body);
  const required = f.args.slice(0, f.args.length - f.nDef);
  if (keys.some((k) => !f.args.includes(k)) || required.some((k) => !keys.includes(k))) return noEncontrada(fn);
  const parts: string[] = []; const vals: unknown[] = [];
  for (const k of keys) {
    const ty = f.types[f.args.indexOf(k)]; const v = body[k]; const esJson = ty === "jsonb" || ty === "json";
    vals.push(v === null || v === undefined ? null : ty === "boolean" ? v === true || v === "true" : ty === "jsonb" || ty === "json" ? JSON.stringify(v) : typeof v === "object" ? JSON.stringify(v) : String(v));
    parts.push(`"${k}" => $${vals.length}${esJson ? "::text" : ""}::${ty}`); // sin ::text el json se guardaba como texto (19 al 28 dic 2026)
  }
  const call = `public."${fn}"(${parts.join(", ")})`;
  try {
    if (f.ret === "void") { await sql.unsafe(`select ${call}`, vals as never[]); return new Response(null, { status: 204, headers: CORS }); }
    const [r] = await sql.unsafe(`select to_jsonb(${call}) as r`, vals as never[]);
    return json(r.r ?? null);
  } catch (e: any) {
    const code = e?.code ?? "XX000";
    const status = code === "P0001" ? 400 : /^(22|23|42)/.test(code) ? 400 : 500;
    if (status === 500) console.error("rpc", fn, e?.message);
    return json({ code, details: e?.detail ?? null, hint: e?.hint ?? null, message: e?.message ?? "error" }, status);
  }
}

// ---- Avance del curso: se junta con lo que ya hay en la cuenta, nunca lo reemplaza (misma función que src/09c-guardado.js)
const Guardado: any = ((): any => {
  const TX = { w: ['ref', 'com', 'caso'], fin: ['essay'] };
  // primer objeto JSON completo de un texto (sirve para rescatar copias dañadas)
  const primero = (t) => {
    let n = 0, s = false, esc = false;
    for (let i = 0; i < t.length; i++) { const c = t[i]; if (s) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === '{') n++; else if (c === '}' && --n === 0) return t.slice(0, i + 1); }
    return '';
  };
  const leer = (t) => { try { return JSON.parse(t); } catch (e) { try { return JSON.parse(primero(t)); } catch (e2) { return {}; } } };
  // entre el 19 y el 28 de diciembre de 2026 el servidor guardó el avance como texto, y al mezclarlo sus letras
  // quedaron como claves "0", "1", "2"…: aquí se reconoce y se rescata lo que había
  const limpio = (p) => {
    for (let k = 0; k < 8 && typeof p === 'string'; k++) p = leer(p);
    if (!p || typeof p !== 'object' || Array.isArray(p)) return {};
    const num = Object.keys(p).filter((k) => /^\d+$/.test(k)); if (!num.length) return p;
    const o = {}; for (const k of Object.keys(p)) if (!/^\d+$/.test(k)) o[k] = p[k];
    const t = num.map(Number).sort((a, b) => a - b).map((k) => p[k]).join('');
    return mezclar(limpio(t[0] === '{' ? t : ''), o);
  };
  const parecidos = (l, w) => { const m = Math.min(l.length, w.length); let a = 0, b = 0; while (a < m && l[a] === w[a]) a++; while (b < m - a && l[l.length - 1 - b] === w[w.length - 1 - b]) b++; return a + b >= l.length * 0.5; };
  const item = (x, y, textos) => {
    x = x && typeof x === 'object' ? x : {}; y = y && typeof y === 'object' ? y : {}; const o = { ...x, ...y };
    for (const k of Object.keys(o)) if (typeof x[k] === 'number' && typeof y[k] === 'number' && k !== 'tema' && !/T$/.test(k)) o[k] = Math.max(x[k], y[k]);
    for (const f of textos) {
      const a = typeof x[f] === 'string' ? x[f] : null, b = typeof y[f] === 'string' ? y[f] : null, ta = x[f + 'T'] || 0, tb = y[f + 'T'] || 0;
      if (a === null && b === null) continue;
      const ganaA = b === null || (a !== null && (ta !== tb ? ta > tb : a.length > b.length)), g = ganaA ? a : b, l = ganaA ? b : a;
      o[f] = g; const t = ganaA ? ta : tb; if (t) o[f + 'T'] = t; else delete o[f + 'T'];
      if (f === 'essay') { const s = ganaA ? x : y; if (s.tema != null) o.tema = s.tema; }
      const prev = [x[f + 'Prev'], y[f + 'Prev'], l && l.length > 40 && (l.length > g.length + 100 || !parecidos(l, g)) ? l : ''].filter((v) => typeof v === 'string' && v && v !== g).sort((p, q) => q.length - p.length)[0];
      if (prev) o[f + 'Prev'] = prev; else delete o[f + 'Prev'];
    }
    return o;
  };
  const mezclar = (a, b) => {
    a = limpio(a); b = limpio(b); const o = { ...a, ...b, w: {}, ex: { ...(a.ex || {}) }, fin: item(a.fin, b.fin, TX.fin) }, wa = a.w || {}, wb = b.w || {};
    for (const k of new Set([...Object.keys(wa), ...Object.keys(wb)])) o.w[k] = item(wa[k], wb[k], TX.w);
    for (const [k, v] of Object.entries(b.ex || {})) { const x = o.ex[k]; if (!x || (v && (v.s || 0) > (x.s || 0))) o.ex[k] = v; }
    if (a.name && !b.name) o.name = a.name; if (a.plan && !b.plan) o.plan = a.plan; return o;
  };
  return { TX, limpio, mezclar };
})();
const AVANCE_MAX = 4_000_000; // un curso completo con todos los textos ronda los 600 KB
async function guardarAvance(req: Request): Promise<Response> {
  let b: any; try { b = await req.json(); } catch { return json({ code: "PGRST102", message: "Empty or invalid json" }, 400); }
  const u = String(b?.p_usuario ?? "").trim().toLowerCase(), t = String(b?.p_token ?? "");
  try {
    const [k] = await sql`select public.odisea_ok(${u}, ${t}) as ok`; if (!k?.ok) return json(false);
    const nuevo = Guardado.limpio(b?.p_prog);
    return await sql.begin(async (tx: any) => {
      await tx`insert into odisea_academia (usuario) values (${u}) on conflict (usuario) do nothing`;
      const [f] = await tx`select progreso from odisea_academia where usuario = ${u} for update`;
      const m = JSON.stringify(Guardado.mezclar(f?.progreso, nuevo));
      if (m.length > AVANCE_MAX) { console.error("avance demasiado grande", m.length); return json({ code: "P0001", details: null, hint: null, message: "demasiado_grande" }, 400); }
      await tx`update odisea_academia set progreso = ${m}::text::jsonb, actualizado = now() where usuario = ${u}`;
      return json(true);
    });
  } catch (e: any) { console.error("guardarAvance", e?.message); return json({ code: e?.code ?? "XX000", details: null, hint: null, message: "error" }, 500); }
}
async function cargarAvance(req: Request): Promise<Response> {
  const r = await rpc("odisea_acad_cargar", req); if (r.status !== 200) return r;
  const j: any = await r.json(); return json(j ? { ...j, progreso: Guardado.limpio(j.progreso), mezcla: 1 } : j);
}

// ---- Paddle: misma lógica que la función de Supabase
const enc = new TextEncoder();
async function firmaValida(raw: string, cab: string | null): Promise<boolean> {
  if (!PADDLE_SECRET || !cab) return false;
  const partes = Object.fromEntries(cab.split(";").map((p) => p.split("=") as [string, string]));
  const ts = partes.ts, h1s = cab.split(";").filter((p) => p.startsWith("h1=")).map((p) => p.slice(3));
  if (!ts || !h1s.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey("raw", enc.encode(PADDLE_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(ts + ":" + raw)));
  const hex = [...sig].map((b) => b.toString(16).padStart(2, "0")).join("");
  return h1s.some((h) => h.length === hex.length && [...h].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}
async function paddle(req: Request): Promise<Response> {
  if (req.method !== "POST") return new Response("ok");
  const raw = await req.text();
  if (!(await firmaValida(raw, req.headers.get("Paddle-Signature")))) return new Response("firma inválida", { status: 401 });
  let ev: unknown; try { ev = JSON.parse(raw); } catch { return new Response("json inválido", { status: 400 }); }
  try { const [r] = await sql`select public.odisea_paddle_evento(${sql.json(ev as never)}) as r`; return new Response(String(r.r)); }
  catch (e: any) { console.error("odisea_paddle_evento", e?.message); return new Response("error", { status: 500 }); }
}

// ---- El juego, servido desde la rama publicada en GitHub (con rangos para el audio y caché del navegador)
const TIPOS: Record<string, string> = { html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", mjs: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8", json: "application/json", webmanifest: "application/manifest+json", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", gif: "image/gif", svg: "image/svg+xml", ico: "image/x-icon", mp3: "audio/mpeg", ogg: "audio/ogg", wav: "audio/wav", m4a: "audio/mp4", mp4: "video/mp4", webm: "video/webm", glb: "model/gltf-binary", gltf: "model/gltf+json", bin: "application/octet-stream", pdf: "application/pdf", woff2: "font/woff2", woff: "font/woff", txt: "text/plain; charset=utf-8", md: "text/plain; charset=utf-8" };
const FRESCOS = new Set(["html", "js", "mjs", "css", "json", "webmanifest", "txt", "md"]); // cambian con cada versión: el navegador pregunta siempre
type Pieza = { b: Uint8Array; t: string; etag: string; at: number };
const cache = new Map<string, Pieza>(); let cacheBytes = 0; const CACHE_MAX = 400_000_000;
const enCamino = new Map<string, Promise<Pieza | number>>();
function guardar(p: string, x: Pieza) {
  const old = cache.get(p); if (old) { cacheBytes -= old.b.byteLength; cache.delete(p); }
  cache.set(p, x); cacheBytes += x.b.byteLength;
  for (const [k, v] of cache) { if (cacheBytes <= CACHE_MAX) break; cache.delete(k); cacheBytes -= v.b.byteLength; } // se van los más antiguos
}
async function traer(p: string, t: string, viejo?: Pieza): Promise<Pieza | number> {
  try {
    const r = await fetch(`https://raw.githubusercontent.com/${REPO}/${RAMA}/juego-filosofia/${p.split("/").map(encodeURIComponent).join("/")}`);
    if (!r.ok) return viejo && r.status !== 404 ? viejo : (r.status === 404 ? 404 : 502);
    const b = new Uint8Array(await r.arrayBuffer());
    const x: Pieza = { b, t, etag: '"' + Bun.hash(b).toString(36) + "-" + b.byteLength.toString(36) + '"', at: Date.now() };
    if (b.byteLength < 30_000_000) guardar(p, x);
    return x;
  } catch { return viejo ?? 502; } // si GitHub falla, sigue sirviendo la copia que ya tenía
}
async function juego(path: string, req: Request): Promise<Response> {
  let p = path.replace(/^\/juego\/?/, "");
  if (p === "" || p.endsWith("/")) p += "index.html";
  if (p.includes("..")) return new Response("no", { status: 400 });
  const ext = (p.split(".").pop() || "").toLowerCase(); const t = TIPOS[ext] ?? "application/octet-stream";
  const fresco = FRESCOS.has(ext) || p === "sw.js";
  let x: Pieza | number | undefined = cache.get(p);
  const vida = fresco ? 5 * 60_000 : 60 * 60_000;
  if (!x || Date.now() - x.at > vida) {
    let pr = enCamino.get(p);
    if (!pr) { pr = traer(p, t, x as Pieza | undefined).finally(() => enCamino.delete(p)); enCamino.set(p, pr); }
    x = await pr;
  }
  if (typeof x === "number") return new Response("no encontrado", { status: x });
  const h: Record<string, string> = { "Content-Type": x.t, "ETag": x.etag, "Accept-Ranges": "bytes", "Cache-Control": fresco ? "no-cache" : "public, max-age=3600" };
  if (req.headers.get("if-none-match") === x.etag) return new Response(null, { status: 304, headers: h });
  const total = x.b.byteLength; const rango = req.headers.get("range");
  const m = rango && /^bytes=(\d*)-(\d*)$/.exec(rango.trim());
  if (m && (m[1] !== "" || m[2] !== "")) {
    let ini: number, fin: number;
    if (m[1] === "") { ini = Math.max(0, total - Number(m[2])); fin = total - 1; } else { ini = Number(m[1]); fin = m[2] === "" ? total - 1 : Math.min(Number(m[2]), total - 1); }
    if (ini >= total || ini > fin) return new Response(null, { status: 416, headers: { ...h, "Content-Range": `bytes */${total}` } });
    return new Response(req.method === "HEAD" ? null : x.b.subarray(ini, fin + 1), { status: 206, headers: { ...h, "Content-Range": `bytes ${ini}-${fin}/${total}`, "Content-Length": String(fin - ini + 1) } });
  }
  return new Response(req.method === "HEAD" ? null : x.b, { headers: { ...h, "Content-Length": String(total) } });
}



// ---- Entrar con Google (Google Identity Services): solo GOOGLE_CLIENT_ID, sin secreto.
const GOOGLE_CLIENT_ID = (Bun.env.GOOGLE_CLIENT_ID ?? "").trim();
const GOOGLE_SQL = `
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
`;
try { await sql.unsafe(GOOGLE_SQL); console.log("google: tabla y función listas"); } catch (e: any) { console.error("google sql", e?.message); }
let JWKS: { at: number; keys: Map<string, CryptoKey> } | null = null;
async function claveGoogle(kid: string): Promise<CryptoKey | null> {
  if (!JWKS || Date.now() - JWKS.at > 3600_000 || !JWKS.keys.has(kid)) {
    const r = await fetch("https://www.googleapis.com/oauth2/v3/certs"); const j: any = await r.json();
    const m = new Map<string, CryptoKey>();
    for (const k of j.keys ?? []) m.set(k.kid, await crypto.subtle.importKey("jwk", k, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]));
    JWKS = { at: Date.now(), keys: m };
  }
  return JWKS.keys.get(kid) ?? null;
}
const b64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
async function tokenGoogle(cred: string): Promise<any> {
  const [h, p, s] = String(cred || "").split("."); if (!h || !p || !s) throw new Error("google_invalido");
  const head = JSON.parse(new TextDecoder().decode(b64u(h)));
  if (head.alg !== "RS256") throw new Error("google_invalido");
  const key = await claveGoogle(head.kid); if (!key) throw new Error("google_invalido");
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64u(s), enc.encode(h + "." + p)); if (!ok) throw new Error("google_invalido");
  const c = JSON.parse(new TextDecoder().decode(b64u(p))); const now = Date.now() / 1000;
  if (!["accounts.google.com", "https://accounts.google.com"].includes(c.iss) || c.aud !== GOOGLE_CLIENT_ID || !(c.exp > now - 60) || !c.sub) throw new Error("google_invalido");
  if (c.email_verified !== true && c.email_verified !== "true") throw new Error("google_correo");
  return c;
}
async function google(req: Request): Promise<Response> {
  if (!GOOGLE_CLIENT_ID) return noEncontrada("odisea_google");
  let b: any = {}; try { b = await req.json(); } catch { return json({ code: "PGRST102", message: "Empty or invalid json" }, 400); }
  let c: any; try { c = await tokenGoogle(b?.p_credential); } catch (e: any) { return json({ code: "P0001", message: /google_correo/.test(e?.message) ? "google_correo" : "google_invalido" }, 400); }
  try {
    const [r] = await sql`select public.odisea_google_entrar(${String(c.sub)}, ${c.email ?? null}, ${b?.p_usuario ?? null}, ${b?.p_token ?? null}) as r`;
    return json(r.r);
  } catch (e: any) {
    const code = e?.code ?? "XX000"; if (code !== "P0001") console.error("odisea_google", e?.message);
    return json({ code, message: code === "P0001" ? e?.message : "error" }, code === "P0001" ? 400 : 500);
  }
}

// ---- Cuidado de los jugadores: borrar la cuenta, reportar y suspensión automática (lo pide Google Play)
const CUIDADO_SQL = `
create table if not exists public.odisea_reportes (
  tipo text not null check (tipo in ('viajero', 'ranking')),
  reportado text not null, nombre text not null default '', motivo text not null,
  reportante text not null default '', origen text not null, creado timestamptz not null default now(),
  primary key (tipo, reportado, origen)
);
create table if not exists public.odisea_bloqueados (
  tipo text not null, id text not null, hasta timestamptz not null, primary key (tipo, id)
);
revoke all on public.odisea_reportes, public.odisea_bloqueados from public;

-- borra la cuenta y todo lo que cuelga de ella (academia, perfil, entregas, clases, institución, plan) por ON DELETE CASCADE
create or replace function public.odisea_borrar_cuenta(p_usuario text, p_token text, p_confirma text, p_con_plan boolean default false)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u text := lower(trim(coalesce(p_usuario, '')));
begin
  if not odisea_ok(u, p_token) then raise exception 'sesion_invalida'; end if;
  if lower(trim(coalesce(p_confirma, ''))) <> u then raise exception 'confirmacion'; end if;
  -- una suscripción que se renueva sigue cobrándose en Paddle: se avisa antes
  if not coalesce(p_con_plan, false) and exists (select 1 from odisea_pagos where usuario = u and id like 'sub\\_%' and estado in ('active', 'trialing', 'past_due')) then raise exception 'plan_activo'; end if;
  delete from odisea_google where usuario = u;
  delete from odisea_reportes where tipo = 'ranking' and reportado = u;
  delete from odisea_bloqueados where tipo = 'ranking' and id = u;
  delete from odisea_viajeros where usuario = u;
  return jsonb_build_object('ok', true);
end $f$;

-- p_origen lo pone el servidor (código derivado de la conexión): tres conexiones distintas en 7 días suspenden 7 días
create or replace function public.odisea_reportar_int(p_tipo text, p_reportado text, p_nombre text, p_motivo text, p_reportante text, p_origen text)
 returns jsonb language plpgsql security definer set search_path to 'public' as $f$
declare r text := trim(coalesce(p_reportado, '')); n int; susp boolean := false;
begin
  if p_tipo not in ('viajero', 'ranking') or p_motivo not in ('apodo', 'acoso', 'trampa', 'otro') then raise exception 'reporte_invalido'; end if;
  if p_tipo = 'viajero' and (r !~ '^[A-Za-z0-9]{6,12}$' or r = p_reportante) then raise exception 'reporte_invalido'; end if;
  if p_tipo = 'ranking' then r := lower(r); if not exists (select 1 from odisea_viajeros where usuario = r) then raise exception 'reporte_invalido'; end if; end if;
  select count(*) into n from odisea_reportes where origen = p_origen and creado > now() - interval '1 day';
  if n >= 10 then raise exception 'demasiados_reportes'; end if;
  insert into odisea_reportes (tipo, reportado, nombre, motivo, reportante, origen)
    values (p_tipo, r, left(coalesce(p_nombre, ''), 40), p_motivo, left(coalesce(p_reportante, ''), 12), p_origen)
    on conflict (tipo, reportado, origen) do update set creado = now(), motivo = excluded.motivo, nombre = excluded.nombre;
  select count(*) into n from odisea_reportes where tipo = p_tipo and reportado = r and creado > now() - interval '7 days';
  if n >= 3 then
    insert into odisea_bloqueados (tipo, id, hasta) values (p_tipo, r, now() + interval '7 days') on conflict (tipo, id) do update set hasta = excluded.hasta;
    susp := true;
  end if;
  return jsonb_build_object('ok', true, 'suspendido', susp);
end $f$;

create or replace function public.odisea_ranking(p_tipo text, p_clave text)
 returns jsonb language sql stable security definer set search_path to 'public' as $f$
  select coalesce(jsonb_agg(r), '[]'::jsonb) from (
    select coalesce(alias, usuario) as nombre, usuario,
      case p_tipo when 'hoy' then hoy_puntos when 'semana' then semana_puntos else vencidos end as puntos,
      case p_tipo when 'hoy' then hoy_aciertos::text || '/10' when 'semana' then (case when racha > 1 then racha::text || ' días seguidos' else '' end) else mejor::text end as detalle
    from odisea_viajeros
    where case p_tipo when 'hoy' then hoy_fecha = p_clave and hoy_puntos > 0 when 'semana' then semana = p_clave and semana_puntos > 0 else vencidos > 0 end
      and not exists (select 1 from odisea_bloqueados b where b.tipo = 'ranking' and b.id = usuario and b.hasta > now())
    order by 3 desc, mejor desc, actualizado asc limit 30) r;
$f$;
revoke all on function public.odisea_reportar_int(text, text, text, text, text, text) from public;
`;
try { await sql.unsafe(CUIDADO_SQL); console.log("cuidado: tablas y funciones listas"); } catch (e: any) { console.error("cuidado sql", e?.message); }
// jugadores en línea suspendidos (se refresca cada minuto y tras cada reporte)
let SUSP = new Set<string>();
async function suspendidos() { try { const r = await sql`select id from odisea_bloqueados where tipo = 'viajero' and hasta > now()`; SUSP = new Set(r.map((x: any) => x.id)); } catch (e: any) { console.error("suspendidos", e?.message); } }
async function limpiarReportes() { try { await sql`delete from odisea_reportes where creado < now() - interval '90 days'`; await sql`delete from odisea_bloqueados where hasta < now()`; } catch { /* se intenta mañana */ } }
await suspendidos(); await limpiarReportes();
setInterval(suspendidos, 60_000); setInterval(limpiarReportes, 24 * 3600_000);
// la dirección IP nunca se guarda: solo un código que cambia con la clave de la base
const SAL = await crypto.subtle.importKey("raw", enc.encode("odisea-reportes:" + (Bun.env.DATABASE_URL ?? "")), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
async function origen(req: Request, server: any): Promise<string> {
  const ip = req.headers.get("x-real-ip") || (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || server.requestIP(req)?.address || "?";
  const h = new Uint8Array(await crypto.subtle.sign("HMAC", SAL, enc.encode(ip))); return [...h.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function reportar(req: Request, server: any): Promise<Response> {
  let b: any; try { b = await req.json(); } catch { return json({ code: "PGRST102", message: "Empty or invalid json" }, 400); }
  const t = (x: unknown) => (typeof x === "string" ? x : "");
  try {
    await sql`select public.odisea_reportar_int(${t(b?.p_tipo)}, ${t(b?.p_reportado)}, ${t(b?.p_nombre)}, ${t(b?.p_motivo)}, ${t(b?.p_reportante)}, ${await origen(req, server)})`;
    await suspendidos(); return json({ ok: true });
  } catch (e: any) { const code = e?.code ?? "XX000"; if (code !== "P0001") console.error("odisea_reportar", e?.message); return json({ code, message: code === "P0001" ? e.message : "error" }, code === "P0001" ? 400 : 500); }
}
// vínculo entre la web y la app de Android (huella de la firma de Google Play, en la variable ANDROID_SHA256)
const HUELLAS = (Bun.env.ANDROID_SHA256 ?? "").split(",").map((x) => x.trim().toUpperCase()).filter((x) => /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(x));
const assetlinks = () => json([{ relation: ["delegate_permission/common.handle_all_urls"], target: { namespace: "android_app", package_name: "com.filosofiaparasereshumanos.odisea", sha256_cert_fingerprints: HUELLAS } }]);

// ---- Carga temporal por formulario (19 dic; se quita después). Solo con CARGA_TOKEN.
const CARGA_TOKEN = Bun.env.CARGA_TOKEN ?? "";
function tokenOk(url: URL) { const t = url.searchParams.get("t") ?? ""; return CARGA_TOKEN.length >= 32 && t.length === CARGA_TOKEN.length && [...t].reduce((d, c, i) => d | (c.charCodeAt(0) ^ CARGA_TOKEN.charCodeAt(i)), 0) === 0; }
async function carga(req: Request, url: URL): Promise<Response> {
  if (!tokenOk(url)) return json({ message: "no encontrado" }, 404);
  if (req.method === "GET") return new Response(`<!doctype html><meta charset="utf-8"><title>carga</title><input type="file" id="f"><button id="b">Cargar</button><pre id="o"></pre><script>document.getElementById("b").onclick=async()=>{const f=document.getElementById("f").files[0];if(!f)return;const r=await fetch(location.href,{method:"POST",body:await f.text()});document.getElementById("o").textContent=r.status+" "+await r.text();};</script>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  const txt = await req.text();
  if (!txt.startsWith("truncate table public.odisea_viajeros,")) return json({ error: "archivo inesperado" }, 400);
  try { await sql.begin((tx) => tx.unsafe(txt)); } catch (e: any) { return json({ error: e?.message, detail: e?.detail }, 500); }
  const t = await sql`select table_name t, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', table_name), false, true, '')))[1]::text n from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1`;
  const [h] = await sql`select count(*) n, md5(string_agg(pg_get_functiondef(p.oid), '' order by p.proname)) h from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public'`;
  const [d] = await sql.unsafe(`select md5(string_agg(usuario||coalesce(clave,'')||coalesce(datos::text,''), '|' order by usuario)) h from odisea_viajeros`);
  const [c] = await sql.unsafe(`select md5(string_agg(table_name||column_name||data_type||coalesce(column_default,''), ',' order by table_name, ordinal_position)) h from information_schema.columns where table_schema='public'`);
  const out = { conteos: t.map((r: any) => r.t.replace("odisea_", "") + "=" + r.n), funciones: h.n, md5fn: h.h, md5viajeros: d.h, md5cols: c.h };
  console.log("CARGA2 " + JSON.stringify(out));
  return json(out);
}

// ---- Guardado y venta del curso (28 dic 2026)
const CURSO_SQL = `
create table if not exists public.odisea_respaldo_guardado (
  lote timestamptz not null, tabla text not null, usuario text not null references public.odisea_viajeros (usuario) on delete cascade, datos jsonb not null, primary key (lote, tabla, usuario)
);
revoke all on public.odisea_respaldo_guardado from public;
-- los dos regalos que ya se venden en el juego (3 y 12 meses): sin esto el pago entra y el código no sale
insert into public.odisea_paddle_precios (price_id, plan) values
  ('pri_01m9334r65wy0ed0k8dser85wm', 'regalo3'), ('pri_01m9333qttznb6tg40hp46mxmd', 'regalo12') on conflict (price_id) do nothing;
-- un pago único (completed, sin vencimiento) también da acceso al curso
create or replace function public.odisea_acad_plan(p_usuario text, p_token text)
 returns jsonb language plpgsql security definer set search_path to 'public', 'extensions' as $f$
declare u text := lower(trim(p_usuario)); s record;
begin
  if not odisea_ok(u, p_token) then return null; end if;
  select * into s from odisea_pagos
   where usuario = u and plan in ('academia', 'docente')
     and ((estado = 'completed' and vence is null) or (estado in ('active', 'trialing', 'past_due', 'canceled') and coalesce(vence, now()) + interval '3 days' > now()))
   order by (plan = 'docente') desc, (estado = 'completed') desc, vence desc nulls last limit 1;
  return jsonb_build_object(
    'plan', s.plan, 'estado', s.estado, 'vence', s.vence, 'gestionar', s.gestionar, 'actualizar_pago', s.actualizar_pago,
    'cert', exists (select 1 from odisea_pagos where usuario = u and plan = 'cert' and estado = 'completed'));
end $f$;
`;
try { await sql.unsafe(CURSO_SQL); console.log("curso: plan y precios listos"); } catch (e: any) { console.error("curso sql", e?.message); }
// arregla una vez lo que quedó guardado como texto. Antes copia TODO el avance en odisea_respaldo_guardado y comprueba la copia; si no calza, no toca nada
const comoObjeto = (d: any): any => { for (let k = 0; k < 8 && typeof d === "string"; k++) { try { d = JSON.parse(d); } catch { return null; } } return d && typeof d === "object" && !Array.isArray(d) ? d : null; };
async function repararGuardado() {
  const curso = await sql`select usuario from odisea_academia where jsonb_typeof(progreso) <> 'object' or progreso ? '0'`;
  const juego = (await sql`select usuario, datos from odisea_viajeros where jsonb_typeof(datos) <> 'object'`).filter((f: any) => comoObjeto(f.datos)); // lo que no se entiende no se toca
  console.log(`guardado por reparar: ${curso.length} del curso, ${juego.length} del juego`); if (!curso.length && !juego.length) return;
  const lote = new Date().toISOString();
  await sql.begin("isolation level repeatable read", async (tx: any) => {
    await tx`insert into odisea_respaldo_guardado (lote, tabla, usuario, datos) select ${lote}::timestamptz, 'academia', usuario, progreso from odisea_academia`;
    await tx`insert into odisea_respaldo_guardado (lote, tabla, usuario, datos) select ${lote}::timestamptz, 'viajeros', usuario, datos from odisea_viajeros`;
    const [c] = await tx`with o as (select 'academia' tabla, usuario, progreso datos from odisea_academia union all select 'viajeros', usuario, datos from odisea_viajeros), r as (select * from odisea_respaldo_guardado where lote = ${lote}::timestamptz)
      select count(o.usuario)::int as originales, count(r.usuario)::int as copias, (count(*) filter (where o.datos::text is distinct from r.datos::text))::int as distintas from o full join r using (tabla, usuario)`;
    if (!c.originales || c.originales !== c.copias || c.distintas) throw new Error("la copia no calza: no se repara nada");
    console.log(`copia comprobada: ${c.copias} de ${c.originales} avances, ${c.distintas} distintos`);
  });
  const n = { curso: 0, juego: 0 };
  // con la fila tomada, la copia queda siempre igual a lo último que había
  for (const { usuario } of curso) await sql.begin(async (tx: any) => {
    const [f] = await tx`select progreso from odisea_academia where usuario = ${usuario} for update`; if (!f) return;
    await tx`insert into odisea_respaldo_guardado (lote, tabla, usuario, datos) select ${lote}::timestamptz, 'academia', usuario, progreso from odisea_academia where usuario = ${usuario} on conflict (lote, tabla, usuario) do update set datos = excluded.datos`;
    await tx`update odisea_academia set progreso = ${JSON.stringify(Guardado.limpio(f.progreso))}::text::jsonb where usuario = ${usuario}`; n.curso++;
  });
  for (const { usuario } of juego) await sql.begin(async (tx: any) => {
    const [f] = await tx`select datos from odisea_viajeros where usuario = ${usuario} for update`; const d = f && comoObjeto(f.datos); if (!d) return;
    await tx`insert into odisea_respaldo_guardado (lote, tabla, usuario, datos) select ${lote}::timestamptz, 'viajeros', usuario, datos from odisea_viajeros where usuario = ${usuario} on conflict (lote, tabla, usuario) do update set datos = excluded.datos`;
    await tx`update odisea_viajeros set datos = ${JSON.stringify(d)}::text::jsonb where usuario = ${usuario}`; n.juego++;
  });
  console.log(`guardado reparado: ${n.curso} del curso, ${n.juego} del juego`);
}
try { await repararGuardado(); } catch (e: any) { console.error("reparar guardado", e?.message); }

type WsData = { topic: string | null };
Bun.serve<WsData>({
  port: Number(Bun.env.PORT ?? 3000),
  async fetch(req, server) {
    const url = new URL(req.url); const p = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (p === "/realtime/v1/websocket") { if (server.upgrade(req, { data: { topic: null } })) return; return new Response("upgrade", { status: 426 }); }
    if (p === "/rest/v1/rpc/odisea_google" && req.method === "POST") return google(req);
    if (p === "/rest/v1/rpc/odisea_reportar" && req.method === "POST") return reportar(req, server);
    if (p === "/.well-known/assetlinks.json" && HUELLAS.length) return assetlinks();
    if (p === "/config") return json({ google_client_id: GOOGLE_CLIENT_ID || null });
    if (p === "/rest/v1/rpc/odisea_acad_guardar" && req.method === "POST") return guardarAvance(req);
    if (p === "/rest/v1/rpc/odisea_acad_cargar" && req.method === "POST") return cargarAvance(req);
    if (p.startsWith("/rest/v1/rpc/") && req.method === "POST") return rpc(decodeURIComponent(p.slice(13)), req);
    if (p === "/functions/v1/paddle-webhook" || p === "/functions/v1/quick-responder") return paddle(req);
    if (p === "/curso" || p === "/curso/" || p === "/course" || p === "/course/") { // dirección directa al Curso de Filosofía (la Academia)
      const q = url.search ? "&" + url.search.slice(1) : "";
      return new Response(null, { status: 302, headers: { Location: (p.startsWith("/course") ? "/index-en.html" : "/") + "?academia" + q } });
    }
    if (/^\/(sofos-gpu\/)?juego-filosofia(\/|$)/.test(p) || p === "/sofos-gpu" || p.startsWith("/sofos-gpu/")) { // enlaces con la ruta vieja de GitHub Pages
      const limpio = p.replace(/^\/sofos-gpu/, "").replace(/^\/juego-filosofia/, "") || "/";
      return new Response(null, { status: 301, headers: { Location: limpio + url.search } });
    }
    if (p === "/juego" ) return Response.redirect(url.origin + "/juego/", 302);
    if (p.startsWith("/juego/")) return juego(p, req);
    if (p === "/_carga") return carga(req, url);
    if (p === "/salud") { try { await sql`select 1`; return json({ ok: true, servicio: "odisea" }); } catch { return json({ ok: false }, 503); } }
    if (req.method === "GET" || req.method === "HEAD") return juego("/juego" + p, req); // el juego también en la raíz
    return json({ message: "no encontrado" }, 404);
  },
  websocket: {
    maxPayloadLength: 64 * 1024, idleTimeout: 120,
    message(ws, raw) {
      let m: any; try { m = JSON.parse(String(raw)); } catch { return; }
      const { topic, event, payload, ref } = m || {};
      const reply = (t: string) => ws.send(JSON.stringify({ topic: t, event: "phx_reply", payload: { status: "ok", response: {} }, ref }));
      if (event === "heartbeat") return reply("phoenix");
      if (typeof topic !== "string" || !/^realtime:odisea-sala-[A-Za-z0-9-]{2,40}$/.test(topic)) return;
      if (event === "phx_join") { if (ws.data.topic) ws.unsubscribe(ws.data.topic); ws.data.topic = topic; ws.subscribe(topic); return reply(topic); }
      if (event === "phx_leave") { ws.unsubscribe(topic); ws.data.topic = null; return reply(topic); }
      if (event === "broadcast" && ws.data.topic === topic && payload && typeof payload.event === "string") {
        const q = payload.payload ?? {}; if (SUSP.has(String(q.id ?? "")) || SUSP.has(String(q.from ?? ""))) return; // jugador suspendido por reportes
        ws.publish(topic, JSON.stringify({ topic, event: "broadcast", payload: { type: "broadcast", event: payload.event, payload: payload.payload ?? {} }, ref: null }));
      }
    },
  },
});
console.log("odisea api lista");
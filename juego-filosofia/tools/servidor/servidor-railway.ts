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
  "odisea_regalo_info", "odisea_regalo_ver", "odisea_registrar", "odisea_salir",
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
    const ty = f.types[f.args.indexOf(k)]; const v = body[k];
    vals.push(v === null || v === undefined ? null : ty === "jsonb" || ty === "json" ? JSON.stringify(v) : typeof v === "object" ? JSON.stringify(v) : String(v));
    parts.push(`"${k}" => $${vals.length}::${ty}`);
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

type WsData = { topic: string | null };
Bun.serve<WsData>({
  port: Number(Bun.env.PORT ?? 3000),
  async fetch(req, server) {
    const url = new URL(req.url); const p = url.pathname;
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    if (p === "/realtime/v1/websocket") { if (server.upgrade(req, { data: { topic: null } })) return; return new Response("upgrade", { status: 426 }); }
    if (p === "/rest/v1/rpc/odisea_google" && req.method === "POST") return google(req);
    if (p === "/config") return json({ google_client_id: GOOGLE_CLIENT_ID || null });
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
      if (typeof topic !== "string" || !/^realtime:odisea-sala-[A-Z0-9]{2,12}$/.test(topic)) return;
      if (event === "phx_join") { if (ws.data.topic) ws.unsubscribe(ws.data.topic); ws.data.topic = topic; ws.subscribe(topic); return reply(topic); }
      if (event === "phx_leave") { ws.unsubscribe(topic); ws.data.topic = null; return reply(topic); }
      if (event === "broadcast" && ws.data.topic === topic && payload && typeof payload.event === "string") {
        ws.publish(topic, JSON.stringify({ topic, event: "broadcast", payload: { type: "broadcast", event: payload.event, payload: payload.payload ?? {} }, ref: null }));
      }
    },
  },
});
console.log("odisea api lista");

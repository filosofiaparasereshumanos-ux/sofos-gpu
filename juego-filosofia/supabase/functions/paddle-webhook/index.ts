// Supabase Edge Function «paddle-webhook»
// Recibe los avisos de Paddle (suscripciones y compras), comprueba que vienen
// de Paddle con la firma HMAC-SHA256 y los registra con odisea_paddle_evento.
//
// Necesita UN secreto en Supabase → Edge Functions → Secrets:
//   PADDLE_WEBHOOK_SECRET = la «clave secreta» del destino de notificaciones en Paddle
// SUPABASE_DB_URL lo pone Supabase automáticamente. Ver PAGOS.md.
// Al crearla, desactiva «Verify JWT» (Paddle no envía sesión de Supabase).
import postgres from 'npm:postgres@3.4.4';

const SECRET = Deno.env.get('PADDLE_WEBHOOK_SECRET') ?? '';
const sql = postgres(Deno.env.get('SUPABASE_DB_URL') ?? '', { max: 1, prepare: false });
const enc = new TextEncoder();

async function firmaValida(raw: string, cabecera: string | null): Promise<boolean> {
  if (!SECRET || !cabecera) return false;
  const partes = Object.fromEntries(cabecera.split(';').map((p) => p.split('=') as [string, string]));
  const ts = partes.ts, h1s = cabecera.split(';').filter((p) => p.startsWith('h1=')).map((p) => p.slice(3));
  if (!ts || !h1s.length) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false; // máximo 5 minutos de diferencia
  const key = await crypto.subtle.importKey('raw', enc.encode(SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = new Uint8Array(await crypto.subtle.sign('HMAC', key, enc.encode(ts + ':' + raw)));
  const hex = [...sig].map((b) => b.toString(16).padStart(2, '0')).join('');
  // comparación en tiempo constante
  return h1s.some((h) => h.length === hex.length && [...h].reduce((d, c, i) => d | (c.charCodeAt(0) ^ hex.charCodeAt(i)), 0) === 0);
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  const raw = await req.text();
  if (!(await firmaValida(raw, req.headers.get('Paddle-Signature')))) return new Response('firma inválida', { status: 401 });
  let evento: unknown;
  try { evento = JSON.parse(raw); } catch { return new Response('json inválido', { status: 400 }); }
  try {
    const [r] = await sql`select public.odisea_paddle_evento(${sql.json(evento as never)}) as r`;
    return new Response(String(r.r));
  } catch (e) {
    console.error('odisea_paddle_evento', e);
    return new Response('error', { status: 500 }); // Paddle reintentará
  }
});

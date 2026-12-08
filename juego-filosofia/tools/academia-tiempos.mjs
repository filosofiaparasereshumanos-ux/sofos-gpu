// Calcula en qué segundo empieza cada frase de las lecciones narradas de la Academia, para que el
// «modo video» cambie imágenes y rótulos al compás de la voz. Usa ffmpeg (silencedetect), sin servicios externos.
//   node tools/academia-tiempos.mjs [en]   -> academia/[en/]tiempos.json
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const EN = process.argv[2] === 'en', L2 = EN ? 'en/' : '';
const SRC = EN ? join(here, 'tools/i18n/build-en/src') : join(here, 'src');
const ctx = {}; vm.createContext(ctx);
let code = ['09a-academia-datos.js', ...[2, 3, 4, 5, 6, 7, 8].map((n) => `09a-academia-s${n}.js`)].map((f) => readFileSync(join(SRC, f), 'utf8')).join('\n');
vm.runInContext(code + '\nglobalThis.A = ACADEMIA;', ctx);
const A = ctx.A;
for (let n = 1; n <= 8; n++) { const f = join(here, `academia/${L2}amp-s${n}.js`); if (existsSync(f)) vm.runInContext(readFileSync(f, 'utf8').replace(/\}\([\w.]+\);?\s*$/, '}(A);'), ctx); }
// mismas reglas que el navegador (09h-academia-video.js)
export const frases = (t) => (t.match(/[^.!?…]+(?:[.!?…]+[»"”’)\]]*|$)\s*/g) || [t]).filter((s) => s.trim());

function silencios(f) {
  const out = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', f, '-af', 'silencedetect=n=-38dB:d=0.22', '-f', 'null', '-'], { encoding: 'utf8', maxBuffer: 1 << 26 }).stderr || '';
  const res = []; let s0 = null, dur = 0;
  for (const l of out.split('\n')) {
    let m = l.match(/silence_start: ([\d.]+)/); if (m) s0 = +m[1];
    m = l.match(/silence_end: ([\d.]+)/); if (m && s0 !== null) { res.push([s0, +m[1]]); s0 = null; }
    m = l.match(/Duration: (\d+):(\d+):([\d.]+)/); if (m) dur = +m[1] * 3600 + +m[2] * 60 + +m[3];
  }
  return { sil: res, dur };
}
function alinear(text, f) {
  const { sil, dur } = silencios(f); if (!dur) return null;
  const S = frases(text), tot = S.reduce((a, s) => a + s.length, 0); let acc = 0; const t = [0];
  const lead = sil.length && sil[0][0] < 0.05 ? sil[0][1] : 0, tail = sil.length && sil[sil.length - 1][1] > dur - 0.1 ? sil[sil.length - 1][0] : dur;
  let used = 0;
  for (let k = 0; k < S.length - 1; k++) {
    acc += S[k].length; const exp = lead + (acc / tot) * (tail - lead);
    let best = null, bd = 2.2;
    sil.forEach(([a, b], i) => { if (i < used || a < 0.05) return; const mid = b - 0.08, d = Math.abs(mid - exp); if (d < bd && mid > t[t.length - 1] + 0.4) { bd = d; best = i; } });
    if (best !== null) { used = best + 1; t.push(+(sil[best][1] - 0.08).toFixed(2)); } else t.push(+Math.max(exp, t[t.length - 1] + 0.4).toFixed(2));
  }
  t[0] = +lead.toFixed(2);
  return { d: +dur.toFixed(2), t };
}
const OUT = {}; let nf = 0;
for (let n = 1; n <= 8; n++) {
  (A['s' + n] || []).forEach((w, i) => {
    const k = String(i + 1).padStart(2, '0');
    w.leccion.forEach((p, j) => { const f = join(here, `audio/academia/${L2}s${n}-${k}-${j + 1}.mp3`); if (existsSync(f)) { const r = alinear(p, f); if (r) { OUT[`s${n}-${k}-${j + 1}`] = r; nf++; } } });
    const X = A.amp && A.amp[w.id];
    if (X && X.prof) X.prof.forEach((p, j) => { const f = join(here, `audio/academia/amp/${L2}${w.id}-${j + 1}.mp3`); if (existsSync(f)) { const r = alinear(p, f); if (r) { OUT[`amp/${w.id}-${j + 1}`] = r; nf++; } } });
  });
  console.log('semestre', n, 'archivos', nf);
}
writeFileSync(join(here, `academia/${L2}tiempos.json`), JSON.stringify(OUT));
console.log('listo', nf, 'archivos');

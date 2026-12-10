// Ficha de una lección para escribir su guion visual: frases numeradas (párrafo.frase)
// con su duración en la voz, datos didácticos, pensadores nombrados e imágenes útiles.
//   node tools/hyperframes/ficha.mjs s2-03
import { existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargar, leccion, LEAD } from './gen.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const key = process.argv[2];
const D = cargar(), L = leccion(D, key), k2 = String(L.k).padStart(2, '0');
const out = [];
out.push(`# ${key} · ${L.prof ? 'PROFUNDIZACIÓN · ' : ''}Semestre ${L.n}, Semana ${L.k}: ${L.w.t}`);
if (L.prof) out.push('(La lección narrada de esta semana ya tiene su propio guion; este es la profundización, que suena después. No repetir el «Para pensar»: el cierre de la profundización lo pone el generador, con el campo opcional "fin" del guion, ≤ 110 caracteres, que invita a la lectura de la fuente: ' + ((L.w.lectura && L.w.lectura.fuente) || '—') + ')');
out.push(`Duración de la voz: ${L.VO.toFixed(0)} s. Conceptos: ${(L.w.conceptos || []).join(', ')}`);
out.push('\n## Frases (at = "párrafo.frase", duración en segundos)');
const texto = [];
L.par.forEach((fr, j) => {
  const tk = D.T[L.tkey(j + 1)];
  fr.forEach((f, q) => { const a = tk.t[q], b = q + 1 < fr.length ? tk.t[q + 1] : tk.d; out.push(`${j + 1}.${q + 1} [${(b - a).toFixed(1)} s] ${f.trim()}`); texto.push(f); });
  out.push('');
});
const did = L.prof ? {} : L.did;
out.push('## Didáctica');
if (did.frase) out.push('Frase: ' + did.frase);
(did.ideas || []).forEach((x) => out.push('Idea: ' + x));
(did.glosario || []).forEach(([t, d]) => out.push(`Glosario: ${t} — ${d}`));
(did.esquema || []).forEach((x, i) => out.push(`Esquema ${i + 1}: ${x}`));
if (did.pensar) out.push('Para pensar (se muestra solo al final): ' + did.pensar);
// pensadores nombrados en el texto
const all = texto.join(' ');
const hits = [];
for (const [id, s] of Object.entries(D.S)) {
  const names = new Set([s.name, s.short]); String(s.name).split(/\s+de\s+|\s+/).slice(0, 1).forEach((x) => { if (x.length >= 6) names.add(x); });
  const i = [...names].filter((x) => x && x.length >= 4).map((x) => all.indexOf(x)).filter((x) => x >= 0);
  if (i.length) hits.push([Math.min(...i), id, s]);
}
hits.sort((a, b) => a[0] - b[0]);
out.push('\n## Pensadores del juego nombrados (id · nombre · fechas · imágenes)');
hits.forEach(([, id, s]) => out.push(`${id} · ${s.name} · ${s.dates || '—'} · retrato:${existsSync(join(ROOT, 'img/p-' + id + '.jpg')) ? 'sí' : 'NO'} escena:${existsSync(join(ROOT, 'img/esc-' + id + '.jpg')) ? 'esc-' + id + '.jpg' : 'NO'}`));
out.push('\n## Imágenes de esta semana: academia/s' + L.n + '-' + k2 + '.jpg, academia/sem-' + L.n + '.jpg');
console.log(out.join('\n'));

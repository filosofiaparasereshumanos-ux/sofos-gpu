// Ficha para traducir un guion al inglés: cada escena del guion español con la frase inglesa
// de la voz que suena cuando aparece, y el texto inglés completo de la lección.
//   node tools/hyperframes/traducir.mjs s2-03-p
// La traducción se guarda en tools/hyperframes/guiones/en/<clave>.json, con la MISMA estructura
// (mismos "at", tipos, ids e imágenes, mismo número de elementos): solo cambian los textos.
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cargar, leccion } from './gen.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const key = process.argv[2];
const D0 = cargar('es'), D = cargar('en'), L0 = leccion(D0, key), L = leccion(D, key);
const G = JSON.parse(readFileSync(join(ROOT, 'tools/hyperframes/guiones', key + '.json'), 'utf8'));
const map = (ref) => {
  const [p, q] = String(ref).split('.').map(Number), a = D0.T[L0.tkey(p)], b = D.T[L.tkey(p)];
  const f = (a.t[(q || 1) - 1] ?? 0) / a.d; let best = 0;
  b.t.forEach((t, i) => { if (Math.abs(t / b.d - f) < Math.abs(b.t[best] / b.d - f)) best = i; });
  return [p, best];
};
const out = [`# ${key} → inglés · ${L.w.t}${L.prof ? ' (Going deeper)' : ''}`];
if (existsSync(join(ROOT, 'tools/hyperframes/guiones/en', key + '.json'))) out.push('(ya existe una traducción en guiones/en/' + key + '.json)');
out.push('\n## Escenas: guion español y lo que dice la voz inglesa en ese momento');
(G.beats || []).forEach((b, i) => {
  const [p, j] = map(b.at); const fr = L.par[p - 1];
  out.push(`\n[${i}] at ${b.at} · ${b.type}\n  ES: ${JSON.stringify(Object.fromEntries(Object.entries(b).filter(([k]) => !['at', 'type'].includes(k))))}\n  VOZ EN: ${fr.slice(j, j + 3).map((x) => x.trim()).join(' ')}`);
});
if (G.fin) out.push(`\n[fin] ES: ${G.fin}`);
out.push('\n## Texto inglés completo de la voz');
L.par.forEach((fr, j) => out.push(`${j + 1}. ${fr.map((x) => x.trim()).join(' ')}`));
if (!L.prof && L.did) out.push(`\nPara pensar (EN): ${L.did.pensar || '—'}`);
console.log(out.join('\n'));

// Escribe tools/i18n/build-en/ (src/*.js y template.html) con los textos traducidos de
// en.json (y las correcciones de en-fix.json, que mandan). Luego: node build.mjs --lang en
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, srcFiles, scan, scanHtml } from './common.mjs';
const D = join(ROOT, 'tools', 'i18n'); const OUT = join(D, 'build-en');
const EN = JSON.parse(readFileSync(join(D, 'en.json'), 'utf8'));
const FIX = existsSync(join(D, 'en-fix.json')) ? JSON.parse(readFileSync(join(D, 'en-fix.json'), 'utf8')) : {};
// la interfaz de la Academia (acad-ui-en.json) se suma a las correcciones manuales
if (existsSync(join(D, 'acad-ui-en.json'))) for (const [k, v] of Object.entries(JSON.parse(readFileSync(join(D, 'acad-ui-en.json'), 'utf8')))) if (FIX[k] == null) FIX[k] = v;
const GLOSS = JSON.parse(readFileSync(join(D, 'glosario.json'), 'utf8')).map(([a, b]) => [new RegExp(a, 'g'), b]);
const gloss = (t) => (t == null ? t : GLOSS.reduce((x, [re, b]) => x.replace(re, b), t));
const tr = (s) => (FIX[s] != null ? FIX[s] : gloss(EN[s]));
let used = 0, kept = 0;
const escLit = (s, q) => s.replace(/\\/g, '\\\\').replace(new RegExp(q, 'g'), '\\' + q).replace(/\n/g, '\\n').replace(/\r/g, '\\r');
const escTpl = (s) => s.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
function render(code, items, a, b) {
  // reemplaza los textos que están directamente dentro de [a, b)
  let out = '', pos = a;
  const top = items.filter((it) => it.start >= a && it.end <= b && !items.some((o) => o !== it && o.start <= it.start && o.end >= it.end && o.start >= a && o.end <= b && (o.start < it.start || o.end > it.end)));
  for (const it of top) {
    out += code.slice(pos, it.start); pos = it.end; const t = tr(it.text);
    if (it.kind === 'lit') { if (t && t !== it.text) { out += it.quote + escLit(t, it.quote) + it.quote; used++; } else { out += code.slice(it.start, it.end); kept++; } continue; }
    // plantilla: los huecos ⟦i⟧ deben seguir todos, una vez cada uno
    const ok = t && it.exprs.every((_, i) => t.split(`⟦${i}⟧`).length === 2);
    if (!ok) { out += '`'; let p = it.start + 1; for (const [s, e] of it.exprs) { out += code.slice(p, s) + render(code, items, s, e); p = e; } out += code.slice(p, it.end); kept++; continue; }
    let res = '`', rest = t; const parts = [];
    for (let i = 0; i < it.exprs.length; i++) { }
    res += escTpl(t).replace(/⟦(\d+)⟧/g, (_, i) => '${' + render(code, items, it.exprs[+i][0], it.exprs[+i][1]) + '}'); res += '`';
    out += res; used++;
  }
  return out + code.slice(pos, b);
}
mkdirSync(join(OUT, 'src'), { recursive: true });
// textos del curso traducidos a mano (tools/i18n/en-src/): reemplazan al archivo entero
const ENSRC = join(D, 'en-src'); const ok = (f) => { try { new Function('ACADEMIA', readFileSync(f, 'utf8').replace(/^const ACADEMIA\s*=/m, 'ACADEMIA =')); return true; } catch (e) { console.log('en-src inválido:', f, e.message); return false; } };
const hand = {};
for (const f of srcFiles()) if (existsSync(join(ENSRC, f)) && ok(join(ENSRC, f))) hand[f] = readFileSync(join(ENSRC, f), 'utf8');
if (['did-1.json', 'did-2.json'].every((f) => existsSync(join(ENSRC, f)))) {
  try { const d = Object.assign({}, ...['did-1.json', 'did-2.json'].map((f) => JSON.parse(readFileSync(join(ENSRC, f), 'utf8')))); hand['09a-academia-did.js'] = '// Review material for each week (English).\nACADEMIA.did = ' + JSON.stringify(d) + ';\n'; } catch (e) { console.log('did inválido:', e.message); }
}
console.log('curso en inglés a mano:', Object.keys(hand).join(', ') || 'ninguno');
for (const f of srcFiles()) {
  if (hand[f]) { writeFileSync(join(OUT, 'src', f), hand[f]); continue; }
  let code = readFileSync(join(ROOT, 'src', f), 'utf8'); const items = scan(code);
  code = render(code, items, 0, code.length);
  // voz, números y fechas en inglés
  code = code.replace(/\/\^es\[-_\]ES\/i/g, '/^en[-_](US|GB)/i').replace(/\/\^es\/i/g, '/^en/i').replace(/'es-ES'/g, "'en-US'").replace(/u\.lang = 'es-ES'/g, "u.lang = 'en-US'");
  // Academia: rótulos cortos que el extractor no detecta (literal exacto entre comillas simples)
  if (/^09[b-g]/.test(f) && existsSync(join(D, 'acad-raw-en.json'))) for (const [a, b] of Object.entries(JSON.parse(readFileSync(join(D, 'acad-raw-en.json'), 'utf8')))) code = code.split("'" + a + "'").join("'" + b.replace(/'/g, '’') + "'");
  writeFileSync(join(OUT, 'src', f), code);
}
let html = readFileSync(join(ROOT, 'src', 'template.html'), 'utf8'); const hi = scanHtml(html);
for (const it of hi.reverse()) { const t = tr(it.text); if (!t || t === it.text) { kept++; continue; } const v = it.kind === 'attr' ? t.replace(/"/g, '&quot;') : t.replace(/</g, '&lt;'); html = html.slice(0, it.start) + v + html.slice(it.end); used++; }
html = html.replace('content: "Nuevo"', 'content: "New"');
html = html.replace('id="b-lang" href="index-en.html">English<', 'id="b-lang" href="index.html">Español<');
html = html.replace('id="b-lang2" href="index-en.html" aria-label="English version">EN<', 'id="b-lang2" href="index.html" aria-label="Versión en español">ES<');
writeFileSync(join(OUT, 'src', 'template.html'), html);
console.log('traducidos', used, 'sin traducir', kept);

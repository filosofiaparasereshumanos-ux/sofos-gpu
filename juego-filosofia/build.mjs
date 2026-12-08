// Empaqueta el juego en archivos HTML autocontenidos.
//   node build.mjs              -> index.html (viaje 3D) y cartas.html (duelo de cartas)
//   node build.mjs --fragment X -> además genera X (viaje 3D) sin <html>/<head>, para incrustar
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
// --lang en: usa los textos traducidos de tools/i18n/build-en/ (ver tools/i18n/apply.mjs) y escribe index-en.html
const EN = process.argv.includes('--lang') && process.argv[process.argv.indexOf('--lang') + 1] === 'en';
const read = (p) => readFileSync(join(here, EN && /^src\/(\d\d[a-z]?-.*\.js|template\.html)$/.test(p) ? 'tools/i18n/build-en/' + p : p), 'utf8');

// el código publicado sale comprimido y con nombres acortados (más liviano y más difícil de copiar).
// Necesita terser: TERSER=<ruta a node_modules/terser> o terser instalado; con --no-min sale legible.
const BANNER = '/*! Odisea de la Razón · © Filosofía para Seres Humanos (filosofiaparasereshumanos.com). Todos los derechos reservados. Ver LICENSE. */\n';
let terser = null;
if (!process.argv.includes('--no-min')) { try { terser = await import(process.env.TERSER ? join(process.env.TERSER, 'main.js') : 'terser'); } catch (e) { try { terser = await import(join(process.env.TERSER || '', 'dist/bundle.min.js')); } catch (e2) { console.warn('aviso: sin terser, el código sale sin comprimir'); } } }
async function minify(code) {
  if (!terser) return BANNER + code;
  const r = await terser.minify(code, { module: true, ecma: 2020, compress: { passes: 2, drop_debugger: true }, mangle: { toplevel: true }, format: { comments: false, ascii_only: false } });
  return BANNER + r.code;
}
function page(template, code, description, extraHead = '') {
  const fragment = template.replace('/*__GAME__*/', () => code);
  const cut = fragment.search(/<canvas id="bg"|<div id="app">/);
  const head = fragment.slice(0, cut), body = fragment.slice(cut);
  const full = `<!doctype html>
<html lang="${EN ? 'en' : 'es'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="description" content="${description}">
${extraHead}${head}</head>
<body>
${body}</body>
</html>
`;
  return { fragment, full };
}
const join_ = (files) => files.map((f) => `// ---- ${f} ----\n` + read(f)).join('\n');

// --- Duelo de cartas (juego principal)
if (!EN) {
const cartas = ['cartas/base.js', 'src/00b-audio.js', 'src/01-data.js', 'src/01a-lessons.js', 'src/03a-music.js', 'cartas/cards.js', 'cartas/game.js'];
const c = page(read('cartas/template.html'), await minify(join_(cartas)), 'Duelo de filósofos: vence a 25 pensadores, de Tales a Kant, y colecciona sus ideas como cartas.');
writeFileSync(join(here, 'cartas.html'), c.full);
console.log(`cartas.html (duelo de cartas): ${(c.full.length / 1024).toFixed(0)} KB`);
}

// --- Curso ampliado: lista de semanas con audio de profundización y versión de los archivos amp (se genera aquí)
// En inglés: src/amp-en y audio/academia/amp/en, y además la lista de lecciones base con audio inglés (audio/academia/en)
{
  const { existsSync } = await import('node:fs'); const { createHash } = await import('node:crypto');
  const AD = EN ? 'src/amp-en' : 'src/amp', AU = EN ? 'audio/academia/amp/en' : 'audio/academia/amp';
  // solo archivos que compilan (en inglés, los que aún se están traduciendo pueden estar a medias)
  const parses = (f) => { try { new Function('ACADEMIA', readFileSync(join(here, AD, f), 'utf8')); return true; } catch (e) { console.log('(se omite ' + AD + '/' + f + ': ' + e.message + ')'); return false; } };
  const amp = existsSync(join(here, AD)) ? readdirSync(join(here, AD)).filter((f) => f.endsWith('.js') && parses(f)).sort() : [];
  const g = { amp: {} }; const src = amp.map((f) => readFileSync(join(here, AD, f), 'utf8')).join('\n');
  new Function('ACADEMIA', src)(g);
  const ok = Object.entries(g.amp).filter(([id, X]) => X.prof.every((_, j) => existsSync(join(here, AU, id + '-' + (j + 1) + '.mp3')))).map(([id]) => id).sort();
  const v = createHash('sha1').update(src).digest('hex').slice(0, 8);
  let out = '// generado por build.mjs: no editar\nACADEMIA.ampAudio = ' + JSON.stringify(ok) + ';\nACADEMIA.ampV = ' + JSON.stringify(v) + ';\n';
  // versión de los videos HyperFrames (academia/video): cambia si cambia cualquier composición
  { const VD = join(here, 'academia/video'); if (existsSync(VD)) { const h = createHash('sha1'); for (const sub of ['', 'en/']) if (existsSync(join(VD, sub))) readdirSync(join(VD, sub)).filter((f) => /\.(html|json)$/.test(f)).sort().forEach((f) => h.update(sub + f).update(readFileSync(join(VD, sub, f)))); out += 'ACADEMIA.videoV = ' + JSON.stringify(h.digest('hex').slice(0, 8)) + ';\n'; } }
  if (EN) {
    const base = ['09a-academia-datos.js', ...[2, 3, 4, 5, 6, 7, 8].map((n) => '09a-academia-s' + n + '.js')];
    // (antes se reasignaba el parámetro y A quedaba vacío: el curso inglés nunca usaba las voces grabadas)
    const A = new Function(base.map((f) => read('src/' + f)).join('\n') + '\nreturn ACADEMIA;')();
    const lec = []; for (let n = 1; n <= 8; n++) (A['s' + n] || []).forEach((w, i) => { const k = String(i + 1).padStart(2, '0'); if (w.leccion && w.leccion.every((_, j) => existsSync(join(here, 'audio/academia/en/s' + n + '-' + k + '-' + (j + 1) + '.mp3')))) lec.push(w.id); });
    out += 'ACADEMIA.lecAudio = ' + JSON.stringify(lec) + ';\n';
    console.log(`curso en inglés: ${lec.length} lecciones con audio`);
  }
  writeFileSync(join(here, (EN ? 'tools/i18n/build-en/' : '') + 'src/09a-academia-z-ampaudio.js'), out);
  console.log(`curso ampliado${EN ? ' (inglés)' : ''}: ${Object.keys(g.amp).length} semanas, ${ok.length} con audio`);
}

// --- Aventura 3D (versión anterior)
const parts3d = readdirSync(join(here, 'src')).filter((f) => /^\d\d[a-z]?-.*\.js$/.test(f)).sort().map((f) => 'src/' + f);
let narr = '{}'; try { narr = read(EN ? 'audio/en/index.json' : 'audio/index.json'); } catch (e) { console.log('(sin audio/index.json: solo voz del sistema)'); }
// voces grabadas aparte (p. ej. el filósofo guía), que no salen de tools/narrate.py
if (!EN) try { const n = JSON.parse(narr), x = JSON.parse(read('audio/extra-index.json')); Object.assign(n.spk, x.spk); Object.assign(n.p, x.p); narr = JSON.stringify(n); } catch (e) { /* sin extras */ }
// Cabecera de la versión web: app instalable y vista previa al compartir el enlace
const APP_HEAD = `<meta name="theme-color" content="#120d07">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="img/favicon.png">
<link rel="apple-touch-icon" href="img/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Odisea">
<meta property="og:type" content="website">
<meta property="og:title" content="Odisea de la Razón · ¿Te atreves a pensar?">
<meta property="og:description" content="Conversa y debate con Sócrates, Hipatia, Sor Juana y 228 pensadores más en 37 épocas, de Sumer a nuestros días. Explora el mundo junto a otros viajeros y debate con ellos. Gratis, en el navegador.">
<meta property="og:image" content="https://filosofiaparasereshumanos-ux.github.io/sofos-gpu/juego-filosofia/marketing/vista-previa.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
`;
const a = page(read('src/template.html'), await minify(`const NARR_INDEX = ${narr};\n` + join_(parts3d)), 'El primer juego educativo completo de filosofía, ciencia e historia: conversa y debate con 231 pensadoras y pensadores en 37 épocas, de Sumer a nuestros días. Gratis, en el navegador.', APP_HEAD);
let full = a.full;
if (EN) full = full.replace('<meta property="og:title" content="Odisea de la Razón · ¿Te atreves a pensar?">', '<meta property="og:title" content="Odyssey of Reason · Dare to think?">')
  .replace(/<meta property="og:description" content="[^"]*">/, '<meta property="og:description" content="Talk and debate with Socrates, Hypatia, Sor Juana and 228 more thinkers across 37 eras, from Sumer to today. Explore the world with other travelers. Free, in your browser.">')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="The first complete educational game of philosophy, science and history: talk and debate with 231 thinkers across 37 eras, from Sumer to today. Free.">');
writeFileSync(join(here, EN ? 'index-en.html' : 'index.html'), full);
console.log(`${EN ? 'index-en.html' : 'index.html'} (viaje 3D): ${(full.length / 1024).toFixed(0)} KB`);

// --- Curso ampliado: un archivo por semestre (academia/amp-sN.js), que se descarga al abrir una semana
{
  const { mkdirSync, existsSync } = await import('node:fs');
  const AD = EN ? 'src/amp-en' : 'src/amp', OD = EN ? 'academia/en' : 'academia';
  mkdirSync(join(here, OD), { recursive: true });
  const parses = (f) => { try { new Function('ACADEMIA', readFileSync(join(here, AD, f), 'utf8')); return true; } catch (e) { return false; } };
  const amp = existsSync(join(here, AD)) ? readdirSync(join(here, AD)).filter((f) => f.endsWith('.js') && parses(f)).sort() : [];
  for (let n = 1; n <= 8; n++) {
    const fs_ = amp.filter((f) => f.startsWith('s' + n)); if (!fs_.length) continue;
    const code = '(function (ACADEMIA) {\n' + fs_.map((f) => read(AD + '/' + f)).join('\n') + '\n})(window.__ACAD);\n';
    let out = code; if (terser) out = (await terser.minify(code, { ecma: 2020, compress: { passes: 1 }, mangle: true, format: { comments: false, ascii_only: false } })).code;
    writeFileSync(join(here, OD + '/amp-s' + n + '.js'), out);
    console.log(`${OD}/amp-s${n}.js: ${(out.length / 1024).toFixed(0)} KB`);
  }
}

const i = process.argv.indexOf('--fragment');
if (i > 0 && process.argv[i + 1]) { writeFileSync(process.argv[i + 1], a.fragment); console.log('fragmento:', process.argv[i + 1]); }

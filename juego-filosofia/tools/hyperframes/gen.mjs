// ============================================================================
//  Lecciones de la Academia en video (HyperFrames)
//  Lee el guion visual de cada lección (tools/hyperframes/guiones/sN-KK.json),
//  el texto y los tiempos reales de la voz del Guía, y escribe una composición
//  HyperFrames por lección en academia/video/sN-KK.html.
//   · En el curso, la composición se reproduce en vivo, sincronizada con la voz
//     (09h-academia-video.js llama a window.__acSeek(t)).
//   · Para sacar un MP4: node tools/hyperframes/render.mjs s1-01
//  Uso: node tools/hyperframes/gen.mjs [s1-01 ...]   (sin argumentos: todas)
// ============================================================================
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync } from 'node:fs';
import vm from 'node:vm';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const GUI = join(ROOT, 'tools/hyperframes/guiones');
const OUT = join(ROOT, 'academia/video');
export const LEAD = 2.6, PEND = 9;

// ---------------------------------------------------------------- datos
// lang 'en': textos traducidos (tools/i18n/build-en), voces y tiempos ingleses; las composiciones van a academia/video/en/
export function cargar(lang = 'es') {
  const EN = lang === 'en', SRC = EN ? join(ROOT, 'tools/i18n/build-en/src') : join(ROOT, 'src'), AC = join(ROOT, 'academia', EN ? 'en' : '');
  const ctx = {}; vm.createContext(ctx);
  const files = ['09a-academia-datos.js', ...[2, 3, 4, 5, 6, 7, 8].map((n) => `09a-academia-s${n}.js`), '09a-academia-did.js'];
  vm.runInContext(files.filter((f) => existsSync(join(SRC, f))).map((f) => readFileSync(join(SRC, f), 'utf8')).join('\n') + '\nglobalThis.A = ACADEMIA;', ctx);
  const A = ctx.A;
  // la profundización narrada de cada semana (academia/amp-sN.js)
  ctx.window = { __ACAD: A }; A.amp = A.amp || {};
  for (let n = 1; n <= 8; n++) { const f = join(AC, `amp-s${n}.js`); if (existsSync(f)) vm.runInContext(readFileSync(f, 'utf8'), ctx); }
  const T = JSON.parse(readFileSync(join(AC, 'tiempos.json'), 'utf8'));
  const S = {}; const re = /id:\s*'([\w-]+)',(?:\s*\w+:\s*(?:true|false|\d+),)*\s*name:\s*'([^']+)'(?:,\s*short:\s*'([^']*)')?(?:,\s*dates:\s*'([^']*)')?/g; let m;
  for (const f of readdirSync(join(ROOT, 'src')).filter((f) => f.endsWith('.js'))) { const t = readFileSync(join(ROOT, 'src', f), 'utf8'); while ((m = re.exec(t))) if (!S[m[1]]) S[m[1]] = { name: m[2], short: m[3] || m[2], dates: m[4] || '' }; }
  return { A, T, S, lang, EN };
}
// textos fijos de la composición
const TXT = {
  es: { sem: 'Semestre', week: 'Semana', prof: 'Profundización', PROF: 'PROFUNDIZACIÓN', pensar: 'Para pensar', next: 'Siguiente paso: la lectura', finDef: 'Ahora, a leer las fuentes con tus propios ojos.', brand: 'Academia · Odisea de la Razón', glos: 'Glosario', ACAD: 'ACADEMIA' },
  en: { sem: 'Semester', week: 'Week', prof: 'Going deeper', PROF: 'GOING DEEPER', pensar: 'Something to think about', next: 'Next step: the reading', finDef: 'Now read the sources with your own eyes.', brand: 'Academy · Odyssey of Reason', glos: 'Glossary', ACAD: 'ACADEMY' },
};
export const frases = (t) => (t.match(/[^.!?…]+(?:[.!?…]+[»"”’)\]]*|$)\s*/g) || [t]).filter((s) => s.trim());
// key: sN-KK (la lección narrada) o sN-KK-p (su profundización)
export function leccion(D, key) {
  const m = key.match(/^s(\d)-(\d\d)(-p)?$/); if (!m) throw new Error('clave inválida ' + key);
  const [, n, k, pp] = m, w = D.A['s' + n][+k - 1], prof = !!pp;
  const X = prof ? D.A.amp && D.A.amp[w.id] : null; if (prof && !(X && X.prof)) throw new Error('sin profundización ' + key);
  const tkey = (j) => (prof ? `amp/${w.id}-${j}` : `s${n}-${k}-${j}`);
  const par = (prof ? X.prof : w.leccion).map(frases), off = [], dur = []; let acc = 0;
  par.forEach((fr, j) => { const tk = D.T[tkey(j + 1)]; if (!tk) throw new Error('faltan tiempos ' + key + '-' + (j + 1)); off.push(acc); dur.push(tk.d); acc += tk.d; });
  const up = D.EN ? '../../../' : '../../', L2 = D.EN ? 'en/' : '';
  const audio = (j) => (prof ? `${up}audio/academia/amp/${L2}${w.id}-${j}.mp3` : `${up}audio/academia/${L2}s${n}-${k}-${j}.mp3`);
  return { key, n: +n, k: +k, w, prof, par, off, dur, VO: acc, tkey, audio, did: (D.A.did && D.A.did[w.id]) || {} };
}

// ---------------------------------------------------------------- utilidades
const esc = (x) => String(x ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// texto con un poco de marcado permitido: <b>, <em>, <i>, <br>
const tx = (x) => esc(x).replace(/&lt;(\/?)(b|em|i)&gt;/g, '<$1$2>').replace(/&lt;br\s*\/?&gt;/g, '<br>');
const fx = (v) => (+v).toFixed(2);

// ---------------------------------------------------------------- escenas
// Cada tipo devuelve { cls, html, stag?: selector que entra escalonado a lo largo de la escena }
const TIPOS = {
  big: (b) => ({ cls: 'center', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<h1 class="in big${(b.h || '').length > 34 ? ' long' : ''}">${tx(b.h)}</h1>${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}` }),
  mega: (b) => ({ cls: 'center', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="in mega${[...(b.word || '')].length > 9 ? ' mid' : ''}">${tx(b.word)}</div>${b.h2 ? `<div class="in h2">${tx(b.h2)}</div>` : ''}${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}` }),
  eq: (b) => {
    const box = (x, res) => `<div class="w in${res ? ' res' : ''}"><div class="gr">${tx(x.gr)}</div>${x.tr ? `<div class="tr">${tx(x.tr)}</div>` : ''}${x.me ? `<div class="me">${tx(x.me)}</div>` : ''}</div>`;
    return { cls: 'center', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="eq">${(b.terms || []).map((x) => box(x)).join('<div class="op in">+</div>')}${b.result ? `<div class="op in">=</div>${box(b.result, 1)}` : ''}</div>` };
  },
  vs: (b) => ({ cls: 'center', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="vs${b.soft ? ' soft' : ''}"><div class="col in no"><div class="ic">✕</div><div class="h">${tx(b.no.h)}</div>${b.no.d ? `<div class="d">${tx(b.no.d)}</div>` : ''}</div><div class="col in yes"><div class="ic">✓</div><div class="h">${tx(b.yes.h)}</div>${b.yes.d ? `<div class="d">${tx(b.yes.d)}</div>` : ''}</div></div>` }),
  sage: (b, C) => {
    const s = C.sage(b.id);
    return { cls: 'left', html: `<div class="card in">${C.img('p-' + b.id + '.jpg') ? `<img src="${C.ip('p-' + b.id + '.jpg')}">` : ''}<div><div class="nm">${tx(b.name || s.name)}</div><div class="dt">${tx(b.dates ?? s.dates)}</div></div></div>${b.quote ? `<blockquote class="in${b.quote.length > 120 ? ' long' : ''}">«${tx(b.quote)}»</blockquote>` : ''}${b.h2 ? `<div class="in h2">${tx(b.h2)}</div>` : ''}${b.tag ? `<div class="in tag">${tx(b.tag)}</div>` : ''}` };
  },
  duo: (b, C) => {
    const c = (id) => `<div class="card v in">${C.img('p-' + id + '.jpg') ? `<img src="${C.ip('p-' + id + '.jpg')}">` : ''}<div class="nm">${tx(C.sage(id).short)}</div></div>`;
    return { cls: 'center', html: `<div class="duo">${c(b.a)}<div class="mid in">${b.small ? `<div class="small">${tx(b.small)}</div>` : ''}<div class="big2">${tx(b.big || '')}</div></div>${c(b.b)}</div>` };
  },
  quote: (b) => ({ cls: 'left', html: `${b.src ? `<div class="src in">${tx(b.src)}</div>` : ''}<blockquote class="in${b.text.length > 120 ? ' long' : ''}">«${tx(b.text)}»</blockquote>${b.tag ? `<div class="in tag">${tx(b.tag)}</div>` : ''}` }),
  list: (b) => ({ cls: 'left', stag: '.list li', html: `${b.kicker ? `<div class="kicker in">${tx(b.kicker)}</div>` : ''}${b.h2 ? `<div class="in h2">${tx(b.h2)}</div>` : ''}<ul class="list">${(b.items || []).map((x) => `<li>${tx(x)}</li>`).join('')}</ul>` }),
  pills: (b) => ({ cls: 'center', stag: '.pill', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}${b.strike ? `<div class="in strike">${b.strike.map((x) => `<span>${tx(x)}</span>`).join('')}</div>` : ''}${b.h2 ? `<div class="in h2">${tx(b.h2)}</div>` : ''}<div class="pills">${(b.pills || []).map((x) => `<div class="pill">${tx(x)}</div>`).join('')}</div>` }),
  words: (b) => ({ cls: 'center', stag: '.four div', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}${b.big ? `<div class="mega sm in">${tx(b.big)}</div>` : ''}<div class="four">${(b.items || []).map((x) => `<div>${tx(x)}</div>`).join('')}</div>${b.small ? `<div class="in small" style="margin-top:34px">${tx(b.small)}</div>` : ''}` }),
  checks: (b) => ({ cls: 'center', stag: '.checks div', html: `${b.h2 ? `<div class="in h2">${tx(b.h2)}</div>` : ''}<div class="checks${b.no ? ' no' : ''}">${(b.items || []).map((x) => `<div><i class="ck">${b.no ? '✕' : '✓'}</i>${tx(x)}</div>`).join('')}</div>` }),
  chain: (b) => ({ cls: 'center', stag: '.chain > *', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="chain">${(b.nodes || []).map((x, i) => `${i ? `<div class="arr">${tx((b.arrows || [])[i - 1] || '→')}</div>` : ''}<div class="node">${tx(x.h)}${x.small ? `<small>${tx(x.small)}</small>` : ''}</div>`).join('')}</div>${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}` }),
  steps: (b) => ({ cls: 'center', stag: '.rings > *', html: `${b.src ? `<div class="src in">${tx(b.src)}</div>` : ''}${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}<div class="rings">${(b.items || []).map((x, i, a) => `${i ? '<div class="sarr">→</div>' : ''}<div class="step" style="--d:${Math.round(110 + (180 * i) / Math.max(1, a.length - 1))}px"><div class="ring${i === a.length - 1 ? ' last' : ''}"></div><span>${tx(x)}</span></div>`).join('')}</div>` }),
  compare: (b) => ({ cls: 'center', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="ml"><div class="box in m">${tx(b.a.h)}${b.a.small ? `<small>${tx(b.a.small)}</small>` : ''}</div><div class="bridge in${b.sym ? ' sym' : ''}"><div class="grad"></div>${b.arrow ? `<span>${tx(b.arrow)}</span>` : ''}</div><div class="box in l">${tx(b.b.h)}${b.b.small ? `<small>${tx(b.b.small)}</small>` : ''}</div></div>${b.note ? `<div class="in warn">${tx(b.note)}</div>` : ''}${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}` }),
  chips: (b) => ({ cls: 'center', stag: '.reg', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="regs">${(b.items || []).map((x, i) => `<div class="reg${(b.hl || []).includes(i) ? ' gk' : ''}">${tx(x)}</div>`).join('')}</div>${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}` }),
  timeline: (b) => ({ cls: 'center', stag: '.tp', html: `${b.kicker ? `<div class="in kicker">${tx(b.kicker)}</div>` : ''}<div class="tline in"><div class="tbar"></div>${(b.points || []).map((x, i, a) => `<div class="tp" style="left:${a.length === 1 ? 50 : 4 + (92 * i) / (a.length - 1)}%"><i></i><b>${tx(x.y)}</b><span>${tx(x.t)}</span></div>`).join('')}</div>${b.small ? `<div class="in small" style="margin-top:40px">${tx(b.small)}</div>` : ''}` }),
  term: (b) => ({ cls: 'center', html: `<div class="in kicker">${tx(b.kicker || b.glos || 'Glosario')}</div><div class="in termw">${tx(b.term)}</div><div class="in rule"></div><div class="in h2 def">${tx(b.def)}</div>` }),
  thesis: (b, C) => ({ cls: 'left', html: `${b.id ? TIPOS.sage({ id: b.id }, C).html.replace(/class="card in"/, 'class="card in"') : ''}<div class="thesis in">${tx(b.left)}<span class="eqs">${tx(b.op || '=')}</span>${tx(b.right)}</div>${b.small ? `<div class="in small">${tx(b.small)}</div>` : ''}${b.tag ? `<div class="in tag" style="margin-top:20px">${tx(b.tag)}</div>` : ''}` }),
};
export const TIPOS_LISTA = Object.keys(TIPOS);

// ---------------------------------------------------------------- composición
// D0: los datos en español, con los que se escribió el guion; en inglés, cada «párrafo.frase» del guion
// se lleva a la frase inglesa que empieza en el mismo punto relativo del párrafo
export function componer(D, key, G, D0) {
  const L = leccion(D, key), { n, k, w, par, off, dur, VO, did, prof } = L, X = TXT[D.EN ? 'en' : 'es'];
  const END = +(LEAD + VO + PEND).toFixed(2);
  if (D.EN) {
    const L0 = leccion(D0, key), seen = [];
    const map = (ref) => {
      const [p, q] = String(ref).split('.').map(Number), a = D0.T[L0.tkey(p)], b = D.T[L.tkey(p)];
      if (!a || !b) throw new Error(`${key}: no existe el párrafo ${ref}`);
      const f = (a.t[(q || 1) - 1] ?? 0) / a.d; let best = 0;
      b.t.forEach((t, i) => { if (Math.abs(t / b.d - f) < Math.abs(b.t[best] / b.d - f)) best = i; });
      return [p, best];
    };
    // que dos escenas (o dos fondos) distintos no caigan en la misma frase inglesa
    const remap = (list) => { let prev = null; for (const x of list) { let [p, i] = map(x.at); if (prev && prev[0] === p && i <= prev[1] && prev[1] + 1 < D.T[L.tkey(p)].t.length) i = prev[1] + 1; prev = [p, i]; x.at = `${p}.${i + 1}`; } };
    G = JSON.parse(JSON.stringify(G)); remap(G.bg || []); remap(G.beats || []); void seen;
  }
  const at = (ref) => { const [p, q] = String(ref).split('.').map(Number); const tk = D.T[L.tkey(p)]; if (!tk || !par[p - 1]) throw new Error(`${key}: no existe la frase ${ref}`); return +(LEAD + off[p - 1] + (tk.t[(q || 1) - 1] ?? 0)).toFixed(2); };
  const pEnd = (p) => +(LEAD + off[p - 1] + dur[p - 1]).toFixed(2);
  const C = {
    sage: (id) => D.S[id] || { name: id, short: id, dates: '' },
    img: (f) => existsSync(join(ROOT, 'img', f)),
    ip: (f) => (D.EN ? '../../../img/' : '../../img/') + f,
  };
  const clips = [], anim = []; let z = 0;
  const clip = (a, b, cls, html, zi) => { const id = 'c' + (++z); clips.push(`<div id="${id}" class="clip ${cls}" data-start="${fx(a)}" data-duration="${fx(b - a)}" data-track-index="${zi}" style="z-index:${zi}">${html}</div>`); return id; };

  // fondos
  const MOV = { in: [[1.04, 0, 0], [1.15, -1.5, -1]], out: [[1.16, 1, -1], [1.04, -1, 1]], l: [[1.1, 2, 0], [1.1, -2.5, 0]], r: [[1.1, -2, 0], [1.1, 2.5, 0]], up: [[1.1, 0, 2], [1.1, 0, -2.5]], zoom: [[1.3, 0, 6], [1.8, 0, 10]] };
  const bgs = [{ at: 0, img: `academia/sem-${n}.jpg`, move: 'in' }, ...(G.bg || []).map((x) => ({ ...x, at: at(x.at) }))].sort((a, b) => a.at - b.at);
  bgs.forEach((x, i) => {
    if (!C.img(x.img)) throw new Error(`${key}: no existe img/${x.img}`);
    const a = x.at, b = Math.min(END, (bgs[i + 1] ? bgs[i + 1].at : END) + 1.2), [f, t] = MOV[x.move] || MOV[['in', 'l', 'out', 'r', 'up'][i % 5]];
    const id = clip(a, b, 'bg', `<div class="kb" style="background-image:url(${C.ip(x.img)})"></div>`, 1 + i);
    anim.push(`tl.fromTo("#${id}",{opacity:0},{opacity:1,duration:1.2,ease:"none"},${fx(a)});`);
    anim.push(`tl.fromTo("#${id} .kb",{scale:${f[0]},xPercent:${f[1]},yPercent:${f[2]}},{scale:${t[0]},xPercent:${t[1]},yPercent:${t[2]},duration:${fx(b - a)},ease:"none"},${fx(a)});`);
  });

  // escenas: título, guion, cierre
  const tt = w.t.length > 42 ? ' long' : '';
  const beats = [{ a: 0, cls: 'center title', html: `<div class="in kicker">${prof ? X.prof + ' · ' : ''}${X.sem} ${n} · ${X.week} ${k}</div><h1 class="in${tt}">${tx(w.t)}</h1><div class="in rule"></div>${did.frase ? `<div class="in sub">${tx(did.frase)}</div>` : ''}` }];
  for (const b of G.beats || []) {
    const fn = TIPOS[b.type]; if (!fn) throw new Error(`${key}: tipo de escena desconocido «${b.type}»`);
    const r = fn(b.type === 'term' && !b.kicker ? { ...b, glos: X.glos } : b, C); beats.push({ a: at(b.at), ...r, cls: r.cls + (b.align === 'left' ? ' left' : '') });
  }
  const finA = pEnd(par.length) + 0.6;
  const lec = w.lectura || {};
  const fin = prof ? `<div class="in kicker">${X.next}</div><div class="in h2 q">${tx(G.fin || X.finDef)}</div><div class="in rule"></div>${lec.fuente ? `<div class="in sub2">${tx(lec.fuente)}</div>` : `<div class="in sub2">${X.brand}</div>`}`
    : `<div class="in kicker">${X.pensar}</div><div class="in h2 q">${tx(did.pensar || '')}</div><div class="in rule"></div><div class="in sub2">${X.brand}</div>`;
  beats.push({ a: finA, cls: 'center end', html: fin });
  beats.sort((x, y) => x.a - y.a);
  // avisos de calidad (no detienen la generación)
  const warn = [];
  beats.forEach((b, i) => { const e = i + 1 < beats.length ? beats[i + 1].a : END; if (e - b.a < 2.4) warn.push(`escena de ${(e - b.a).toFixed(1)} s en ${fx(b.a)} (muy breve)`); });
  const larg = (o, path = '') => { if (typeof o === 'string') { const lim = /quote|text|def/.test(path) ? 190 : /small|h2|tag|note|me|t$/.test(path) ? 120 : 64; if (o.replace(/<[^>]+>/g, '').length > lim) warn.push(`texto largo (${path}): «${o.slice(0, 50)}…»`); } else if (o && typeof o === 'object') for (const [kk, v] of Object.entries(o)) if (!['at', 'type', 'img', 'move', 'id', 'a', 'b'].includes(kk) || typeof v === 'object') larg(v, kk); };
  (G.beats || []).forEach((b) => { larg(b); ['items', 'points', 'pills', 'nodes', 'terms'].forEach((f) => { if (b[f] && b[f].length > (f === 'items' && b.type === 'chips' ? 8 : 6)) warn.push(`${b.type} en ${b.at}: demasiados elementos (${b[f].length})`); }); if (b.id && !D.S[b.id]) warn.push(`pensador desconocido «${b.id}»`); if (b.id && !C.img('p-' + b.id + '.jpg')) warn.push(`sin retrato p-${b.id}.jpg`); ['a', 'b'].forEach((f) => { if (b.type === 'duo' && !C.img('p-' + b[f] + '.jpg')) warn.push(`sin retrato p-${b[f]}.jpg`); }); });
  beats.forEach((b, i) => {
    const a = b.a, e = i + 1 < beats.length ? beats[i + 1].a : END;
    if (e - a < 0.8) return;
    const id = clip(a, e, 'beat ' + b.cls, b.html, 200);
    anim.push(`tl.from("#${id} .in",{opacity:0,y:34,filter:"blur(6px)",duration:.8,stagger:.18,ease:"power3.out"},${fx(a + 0.05)});`);
    if (b.stag) { const span = Math.min(6, (e - a) * 0.55); anim.push(`tl.from("#${id} ${b.stag}",{opacity:0,y:26,scale:.9,duration:.7,stagger:{amount:${fx(span)}},ease:"back.out(1.6)"},${fx(a + 0.4)});`); }
    if (i + 1 < beats.length) anim.push(`tl.to("#${id}",{opacity:0,duration:.45,ease:"power1.in"},${fx(e - 0.5)});`);
  });

  // subtítulos: una frase (o media, si es muy larga) a la vez
  const subs = [];
  par.forEach((fr, j) => fr.forEach((f, q) => {
    const a = at(`${j + 1}.${q + 1}`), b = q + 1 < fr.length ? at(`${j + 1}.${q + 2}`) : pEnd(j + 1);
    const t = f.trim(); let parts = [t];
    if (t.length > 125) {
      const cut = (s) => { const mid = s.length / 2; let best = -1; for (let c = 20; c < s.length - 20; c++) if (/[,:;]/.test(s[c]) && (best < 0 || Math.abs(c - mid) < Math.abs(best - mid))) best = c; if (best < 0) { for (let c = Math.floor(mid); c < s.length; c++) if (s[c] === ' ') { best = c; break; } } return best > 0 ? [s.slice(0, best + 1).trim(), s.slice(best + 1).trim()] : [s]; };
      parts = cut(t); if (parts.some((p) => p.length > 125)) parts = parts.flatMap((p) => (p.length > 125 ? cut(p) : [p]));
    }
    let t0 = a; const tot = parts.reduce((x, p) => x + p.length, 0);
    parts.forEach((p) => { const t1 = t0 + ((b - a) * p.length) / tot; subs.push([t0, t1, p]); t0 = t1; });
  }));
  subs.forEach(([a, b, t]) => clips.push(`<div class="clip subt" data-start="${fx(a)}" data-duration="${fx(Math.max(0.3, b - a - 0.05))}" data-track-index="400"><span>${esc(t)}</span></div>`));
  const audios = par.map((_, j) => `<audio id="vo${j + 1}" src="${L.audio(j + 1)}" data-start="${fx(LEAD + off[j])}" data-duration="${fx(dur[j])}" data-track-index="2" preload="none"></audio>`).join('\n');

  return { END, warn, html: `<!doctype html>
<html lang="${D.EN ? 'en' : 'es'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=1920, height=1080" />
<title>${prof ? X.prof + ': ' : ''}${esc(w.t)}</title>
<script src="${D.EN ? '../' : ''}assets/gsap.min.js"></script>
<link rel="stylesheet" href="${D.EN ? '../' : ''}assets/leccion.css" />
</head>
<body>
<div id="root" data-composition-id="main" data-start="0" data-duration="${END}" data-width="1920" data-height="1080" data-leccion="${key}" data-lead="${LEAD}" data-off="${off.map(fx).join(',')}">
${clips.join('\n')}
<div class="shade"></div><div class="grain"></div><div class="frame"></div>
<div class="brand">${X.ACAD}${prof ? ' · ' + X.PROF : ''} · <b>${X.sem} ${n} · ${X.week} ${k}</b></div>
<div class="prog" id="prog"></div>
${audios}
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({ paused: true });
tl.fromTo("#prog",{scaleX:0},{scaleX:1,duration:${END},ease:"none"},0);
${anim.join('\n')}
window.__timelines["main"] = tl;
tl.seek(0);
</script>
<script src="${D.EN ? '../' : ''}assets/vivo.js"></script>
</body>
</html>
` };
}

// ---------------------------------------------------------------- principal
// estructura que la traducción debe conservar igual: tiempos, tipos, pensadores, imágenes, número de elementos
const FIJOS = new Set(['at', 'type', 'img', 'move', 'id', 'a', 'b', 'hl', 'soft', 'sym', 'align', 'no']);
export function comparar(G0, G1, key) {
  const out = [];
  const walk = (x, y, path) => {
    if (typeof x === 'string' || typeof x !== 'object' || x === null) {
      const leaf = path.split('.').pop();
      if (FIJOS.has(leaf) && typeof x !== 'object') { if (x !== y) out.push(`${path}: «${y}» debería ser «${x}»`); return; }
      if (typeof x === 'string') { if (typeof y !== 'string' || (!y.trim() && x.trim())) out.push(`${path}: falta el texto`); else if (y === x && /[¿¡]|\b(que|los|las|del|una|por|para|como|pero|es|son)\b/.test(y)) out.push(`${path}: parece sin traducir «${y.slice(0, 40)}»`); }
      return;
    }
    if (Array.isArray(x)) { if (!Array.isArray(y) || y.length !== x.length) { out.push(`${path}: ${x.length} elementos y la traducción tiene ${Array.isArray(y) ? y.length : 0}`); return; } x.forEach((v, i) => walk(v, y[i], path + '.' + i)); return; }
    if (!y || typeof y !== 'object') { out.push(`${path}: falta`); return; }
    for (const kk of Object.keys(x)) walk(x[kk], y[kk], path + '.' + kk);
    for (const kk of Object.keys(y)) if (!(kk in x)) out.push(`${path}.${kk}: sobra`);
  };
  walk(G0, G1, key);
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const args = process.argv.slice(2), li = args.indexOf('--lang'), lang = li >= 0 ? args.splice(li, 2)[1] : 'es', EN = lang === 'en';
  const D = cargar(lang), D0 = EN ? cargar('es') : D, GD = EN ? join(GUI, 'en') : GUI, OD = EN ? join(OUT, 'en') : OUT;
  mkdirSync(OD, { recursive: true });
  const keys = args.length ? args : readdirSync(GD).filter((f) => /^s\d-\d\d(-p)?\.json$/.test(f)).map((f) => f.replace('.json', '')).sort();
  const lista = []; let err = 0;
  for (const key of keys) {
    try {
      const G = JSON.parse(readFileSync(join(GD, key + '.json'), 'utf8'));
      if (EN) { const dif = comparar(JSON.parse(readFileSync(join(GUI, key + '.json'), 'utf8')), G, key); if (dif.length) throw new Error('la traducción no conserva la estructura del guion:\n    ' + dif.slice(0, 12).join('\n    ')); }
      const { html, END, warn } = componer(D, key, G, D0);
      warn.forEach((x) => console.warn('  ⚠', key, x));
      writeFileSync(join(OD, key + '.html'), html); lista.push(key);
      console.log('✓', key, END.toFixed(0) + ' s', (G.beats || []).length, 'escenas');
    } catch (e) { err++; console.error('✗', key, e.message); }
  }
  // índice de lecciones con video (lo lee el curso)
  const all = readdirSync(OD).filter((f) => /^s\d-\d\d(-p)?\.html$/.test(f)).map((f) => f.replace('.html', '')).sort();
  writeFileSync(join(OD, 'lista.json'), JSON.stringify(all));
  if (err) process.exitCode = 1;
}

// ============================================================================
//  DICCIONARIO FILOSÓFICO Y JUEGOS DEL ÁRBOL (mundo XL · El árbol de la filosofía)
//  · El diccionario se abre desde cualquier mundo (pausa) y desde la portada:
//    ramas, corrientes y conceptos, con definición, ejemplo, quiénes los representan
//    y conceptos relacionados (los opuestos también). Buscador y filtro por rama.
//  · Juegos: ¿qué rama es?, los opuestos (materialismo o idealismo…), ¿de qué
//    corriente es?, y parejas de conceptos y definiciones.
// ============================================================================
ACH.push({ id: 'arbolista', i: '🌳', n: 'Jardinero del árbol', d: 'Juega los cuatro juegos del árbol de la filosofía.' }, { id: 'lexico', i: '📖', n: 'Lector del diccionario', d: 'Lee treinta entradas del diccionario filosófico.' });
const DIC = {
  KEY: 'odisea-razon.dicc-leido', GKEY: 'odisea-razon.juegos-arbol',
  T: {
    title: '📖 Diccionario filosófico', sub: 'Ramas, corrientes y conceptos de la filosofía, explicados con ejemplos.', search: 'Buscar: ontología, materialismo, a priori…', all: 'Todas',
    tipo: { rama: 'Rama', corriente: 'Corriente', concepto: 'Concepto' }, ej: 'Ejemplo', rep: 'Quiénes lo representan', rel: 'Relacionados y opuestos', leidos: (a, b) => `Leídas: ${a} de ${b}`, listen: '🔊 Escuchar',
    eye: 'El árbol de la filosofía', menu: '🌳 Juegos del árbol', again: 'Jugar otra vez', close: 'Cerrar', next: 'Siguiente', pts: (n) => `+${n} sabiduría`,
    ramas: '🌳 Jugar: ¿qué rama es?', opuestos: '⚖️ Jugar: los opuestos', corrientes: '🧭 Jugar: ¿de qué corriente es?', parejas: '🧩 Jugar: parejas de conceptos', diccionario: '📖 Abrir el diccionario filosófico',
    rH: '¿Qué rama de la filosofía es?', rI: 'Cada pregunta pertenece a una rama del árbol. Elige cuál.', rEnd: (a, b) => `Acertaste ${a} de ${b}. Toda pregunta filosófica cae en alguna rama: saber cuál ayuda a pensar con orden.`,
    oH: 'Los opuestos', oI: (a, b) => `Dos corrientes que responden lo contrario: ${a} y ${b}. ¿A cuál pertenece cada idea?`, oEnd: (a, b) => `Acertaste ${a} de ${b}.`,
    cH: '¿De qué corriente es?', cI: 'Lee la idea y elige la corriente filosófica que la defiende.', cEnd: (a, b) => `Acertaste ${a} de ${b}.`,
    pH: 'Parejas de conceptos', pI: 'Toca un concepto y luego su definición. Une las cinco parejas.', pEnd: (e) => `¡Completado! ${e ? `Te equivocaste ${e} ${document.documentElement.lang === 'en' ? (e === 1 ? 'time' : 'times') : (e === 1 ? 'vez' : 'veces')}.` : 'Sin un solo error.'}`,
  },
  by(id) { return DICC.find((x) => x.id === id); },
  rama(id) { return RAMAS.find((x) => x.id === id) || { n: id, c: '#d6a84a', i: '' }; },
  read() { return new Set(store.get(this.KEY, []) || []); },
  markRead(id) { const s = this.read(); if (s.has(id)) return; s.add(id); store.set(this.KEY, [...s]); if (s.size >= 30) try { achieve('lexico'); } catch (e) { /* nada */ } },
  sage(id) { for (const [ei, e] of ERAS.entries()) { const s = e.sages.find((x) => x.id === id); if (s) return { s, e, ei }; } return null; },
  voz(t) { try { if (t && typeof Narr !== 'undefined' && Narr.has('narr', t)) Voice.utter(t, null); else Voice.utter(t, null); } catch (e) { /* sin voz */ } },
  modal(id, cls) { let el = document.getElementById(id); if (el) return el; el = document.createElement('div'); el.id = id; el.className = 'nb'; el.hidden = true;
    el.innerHTML = `<div class="nb-card ${cls}" role="dialog"><button class="ls-x pn-x" aria-label="✕">✕</button><div class="eyebrow"></div><h3 class="dc-h"></h3><p class="dc-p"></p><div class="dc-body"></div><div class="btns dc-btns"></div></div>`;
    document.body.appendChild(el); el.querySelector('.pn-x').addEventListener('click', () => { Voice.stop(); Panel.close(id); }); return el; },
  // ---------------------------------------------------------------- el diccionario
  open(focus) {
    const el = this.modal('dicc', 'dc-card'); el.querySelector('.eyebrow').textContent = this.T.eye; el.querySelector('.dc-h').textContent = this.T.title; el.querySelector('.dc-p').textContent = this.T.sub;
    const body = el.querySelector('.dc-body'); body.innerHTML = '<input class="dc-s" type="search" autocomplete="off"><div class="dc-f"></div><p class="dc-n"></p><div class="dc-list"></div>';
    const inp = body.querySelector('.dc-s'); inp.placeholder = this.T.search; this.filt = ''; this.q = '';
    const f = body.querySelector('.dc-f'); const chip = (id, label, col) => { const b = document.createElement('button'); b.className = 'dc-chip'; b.style.setProperty('--c', col); b.textContent = label; b.addEventListener('click', () => { this.filt = id; f.querySelectorAll('.dc-chip').forEach((x) => x.classList.toggle('on', x === b)); this.paint(); }); f.appendChild(b); return b; };
    chip('', this.T.all, '#d6a84a').classList.add('on'); for (const r of RAMAS) chip(r.id, `${r.i} ${r.n}`, r.c);
    inp.addEventListener('input', () => { this.q = inp.value; this.paint(); });
    el.querySelector('.dc-btns').innerHTML = ''; Panel.open('dicc'); this.paint(focus);
  },
  paint(focus) {
    const box = document.querySelector('#dicc .dc-list'); if (!box) return; box.innerHTML = ''; const norm = (x) => String(x).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); const q = norm(this.q || '');
    const L = DICC.filter((d) => (!this.filt || d.r === this.filt) && (!q || norm(d.n).includes(q) || norm(d.def).includes(q))).sort((a, b) => ({ rama: 0, corriente: 1, concepto: 2 }[a.t] - { rama: 0, corriente: 1, concepto: 2 }[b.t]) || a.n.localeCompare(b.n, 'es'));
    const rd = this.read(); document.querySelector('#dicc .dc-n').textContent = this.T.leidos(rd.size, DICC.length);
    for (const d of L) { const r = this.rama(d.r); const c = document.createElement('div'); c.className = 'dc-it' + (rd.has(d.id) ? ' read' : ''); c.id = 'dc-' + d.id; c.style.setProperty('--c', r.c);
      c.innerHTML = '<button class="dc-top"><b></b><span class="dc-t"></span><span class="dc-r"></span></button><div class="dc-more" hidden></div>';
      c.querySelector('b').textContent = d.n; c.querySelector('.dc-t').textContent = this.T.tipo[d.t] || d.t; c.querySelector('.dc-r').textContent = `${r.i} ${r.n}`;
      c.querySelector('.dc-top').addEventListener('click', () => this.expand(c, d)); box.appendChild(c); }
    if (focus) { const c = document.getElementById('dc-' + focus); if (c) { this.expand(c, this.by(focus)); setTimeout(() => c.scrollIntoView({ block: 'center' }), 50); } }
  },
  expand(c, d) {
    const m = c.querySelector('.dc-more'); if (!m.hidden) { m.hidden = true; return; } m.hidden = false; m.innerHTML = ''; this.markRead(d.id); c.classList.add('read'); Audio.click && Audio.click();
    const p = (t, cls) => { const e = document.createElement('p'); e.className = cls; e.textContent = t; m.appendChild(e); return e; };
    p(d.def, 'dc-def'); if (d.ej) { const e = p('', 'dc-ej'); e.innerHTML = '<i></i> '; e.querySelector('i').textContent = this.T.ej + ':'; e.append(d.ej); }
    const reps = (d.rep || []).map((id) => this.sage(id)).filter(Boolean);
    if (reps.length) { p(this.T.rep, 'dc-lab'); const row = document.createElement('div'); row.className = 'dc-reps'; for (const { s, e } of reps) { const b = document.createElement('span'); b.className = 'dc-rep'; b.innerHTML = '<i class="medal sm"></i><span></span>'; setMedal(b.querySelector('.medal'), s.id, s.short[0]); b.querySelector('span').textContent = `${s.short} · ${e.name}`; row.appendChild(b); } m.appendChild(row); }
    const rels = (d.rel || []).map((id) => this.by(id)).filter(Boolean);
    if (rels.length) { p(this.T.rel, 'dc-lab'); const row = document.createElement('div'); row.className = 'dc-rels'; for (const x of rels) { const b = document.createElement('button'); b.className = 'dc-rel'; b.style.setProperty('--c', this.rama(x.r).c); b.textContent = x.n; b.addEventListener('click', () => { this.filt = ''; this.q = ''; const s = document.querySelector('#dicc .dc-s'); if (s) s.value = ''; document.querySelectorAll('#dicc .dc-chip').forEach((y, k) => y.classList.toggle('on', k === 0)); this.paint(x.id); }); row.appendChild(b); } m.appendChild(row); }
    const lb = document.createElement('button'); lb.className = 'btn dc-l'; lb.textContent = this.T.listen; lb.addEventListener('click', () => { Voice.stop(); this.voz(`${d.n}. ${d.def}`); }); m.appendChild(lb);
  },
  // ---------------------------------------------------------------- juegos
  gst() { return store.get(this.GKEY, {}) || {}; },
  done(g, pts) { const s = this.gst(); if (!s[g]) { s[g] = 1; store.set(this.GKEY, s); try { addScore(pts); } catch (e) { /* nada */ } toast(this.T.pts(pts)); } if (['ramas', 'opuestos', 'corrientes', 'parejas'].every((k) => this.gst()[k])) try { achieve('arbolista'); } catch (e) { /* nada */ } },
  game(h, p) { const el = this.modal('dcj', 'dc-card dcj-card'); el.querySelector('.eyebrow').textContent = this.T.eye; el.querySelector('.dc-h').textContent = h; el.querySelector('.dc-p').textContent = p; el.querySelector('.dc-body').innerHTML = ''; el.querySelector('.dc-btns').innerHTML = ''; if (el.hidden) Panel.open('dcj'); return el.querySelector('.dc-body'); },
  btn(label, fn, cls = 'btn primary') { const b = document.createElement('button'); b.className = cls; b.textContent = label; b.addEventListener('click', () => { Audio.click && Audio.click(); fn(); }); document.querySelector('#dcj .dc-btns').appendChild(b); },
  end(g, pts, text) { document.querySelector('#dcj .dc-body').innerHTML = ''; document.querySelector('#dcj .dc-p').textContent = text; this.done(g, pts); const b = document.querySelector('#dcj .dc-btns'); b.innerHTML = ''; this.btn(this.T.again, () => this.play(g), 'btn'); this.btn(this.T.close, () => Panel.close('dcj')); },
  ask(body, q, opts, okIdx, fb, after) {
    const p = document.createElement('p'); p.className = 'dc-q'; p.textContent = q; body.appendChild(p); const box = document.createElement('div'); box.className = 'dc-ans'; body.appendChild(box); const f = document.createElement('p'); f.className = 'dc-fb'; body.appendChild(f);
    opts.forEach((t, i) => { const b = document.createElement('button'); b.className = 'ans'; b.textContent = t; b.addEventListener('click', () => { const good = i === okIdx; if (good) Audio.correct && Audio.correct(); else Audio.wrong && Audio.wrong();
      box.querySelectorAll('button').forEach((x, k) => { x.disabled = true; if (k === okIdx) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); f.textContent = fb || ''; document.querySelector('#dcj .dc-btns').innerHTML = ''; this.btn(this.T.next, () => after(good)); }); box.appendChild(b); });
  },
  play(g) { if (g === 'diccionario') return this.open(); this[g](); },
  ramas() {
    const body = this.game(this.T.rH, this.T.rI); const L = shuffle([...RAMAS_Q]).slice(0, 8); let i = 0, ok = 0;
    const step = () => { body.innerHTML = ''; document.querySelector('#dcj .dc-btns').innerHTML = ''; if (i >= L.length) return this.end('ramas', 40, this.T.rEnd(ok, L.length)); const it = L[i++]; const right = this.rama(it.r);
      const opts = shuffle([right, ...shuffle(RAMAS.filter((r) => r.id !== it.r)).slice(0, 3)]); this.ask(body, it.q, opts.map((r) => `${r.i} ${r.n}`), opts.indexOf(right), `${right.n}: ${right.d}`, (good) => { if (good) ok++; step(); }); };
    step();
  },
  opuestos() {
    const P = PARES[Math.floor(Math.random() * PARES.length)]; const A = this.by(P.a), B = this.by(P.b); const body = this.game(this.T.oH, this.T.oI(A.n, B.n)); const L = shuffle([...P.s]); let i = 0, ok = 0;
    const step = () => { body.innerHTML = ''; document.querySelector('#dcj .dc-btns').innerHTML = ''; if (i >= L.length) return this.end('opuestos', 40, `${this.T.oEnd(ok, L.length)} ${A.n}: ${A.def} ${B.n}: ${B.def}`);
      const [t, side] = L[i++]; this.ask(body, /^«/.test(t) ? t : '«' + t + '»', [A.n, B.n], side === 'a' ? 0 : 1, (side === 'a' ? A : B).def, (good) => { if (good) ok++; step(); }); };
    step();
  },
  corrientes() {
    const body = this.game(this.T.cH, this.T.cI); const L = shuffle([...CORR_Q]).slice(0, 8); let i = 0, ok = 0;
    const step = () => { body.innerHTML = ''; document.querySelector('#dcj .dc-btns').innerHTML = ''; if (i >= L.length) return this.end('corrientes', 40, this.T.cEnd(ok, L.length));
      const it = L[i++]; const opts = shuffle([it.ok, ...it.no]).map((id) => this.by(id)).filter(Boolean); const right = this.by(it.ok);
      this.ask(body, /^«/.test(it.q) ? it.q : '«' + it.q + '»', opts.map((d) => d.n), opts.indexOf(right), `${right.n}: ${right.def}`, (good) => { if (good) ok++; step(); }); };
    step();
  },
  parejas() {
    const body = this.game(this.T.pH, this.T.pI); const L = shuffle(DICC.filter((d) => d.t !== 'rama')).slice(0, 5); let sel = null, left = L.length, errs = 0;
    const grid = document.createElement('div'); grid.className = 'dc-pairs'; body.appendChild(grid); const colA = document.createElement('div'), colB = document.createElement('div'); grid.append(colA, colB);
    const mk = (d, side) => { const b = document.createElement('button'); b.className = 'dc-pc ' + side; b.textContent = side === 'n' ? d.n : d.def; b.dataset.id = d.id; b.addEventListener('click', () => {
      if (b.classList.contains('ok')) return; Audio.click && Audio.click();
      if (!sel || sel.classList.contains(side)) { if (sel) sel.classList.remove('sel'); sel = b; b.classList.add('sel'); return; }
      if (sel.dataset.id === b.dataset.id) { sel.classList.remove('sel'); sel.classList.add('ok'); b.classList.add('ok'); Audio.correct && Audio.correct(); this.markRead(d.id); sel = null; if (--left === 0) setTimeout(() => this.end('parejas', 40, this.T.pEnd(errs)), 600); }
      else { errs++; Audio.wrong && Audio.wrong(); b.classList.add('bad'); const s = sel; setTimeout(() => { b.classList.remove('bad'); s.classList.remove('sel'); }, 500); sel = null; } }); return b; };
    for (const d of L) colA.appendChild(mk(d, 'n')); for (const d of shuffle([...L])) colB.appendChild(mk(d, 'd'));
  },
  menu() { const body = this.game(this.T.menu, ''); for (const g of ['ramas', 'opuestos', 'corrientes', 'parejas', 'diccionario']) { const b = document.createElement('button'); b.className = 'vs-item dc-m' + (this.gst()[g] ? ' done' : ''); b.textContent = this.T[g]; b.addEventListener('click', () => { Audio.click && Audio.click(); this.play(g); }); body.appendChild(b); } },
};
{
  const GAMES = ['ramas', 'opuestos', 'corrientes', 'parejas', 'diccionario'];
  const o0 = Places.open.bind(Places);
  Places.open = function (poi) { const r = o0(poi); const foot = document.querySelector('#place .ls-foot'); if (!foot) return r; foot.querySelectorAll('.dc-play').forEach((b) => b.remove());
    for (const g of ((poi && poi.juego) || []).filter((x) => GAMES.includes(x))) { const b = document.createElement('button'); b.className = 'aid bj-play dc-play'; b.textContent = DIC.T[g]; b.addEventListener('click', () => { Audio.click && Audio.click(); Places.close(); setTimeout(() => DIC.play(g), 80); }); foot.prepend(b); }
    return r; };
  // en la pausa: el diccionario siempre; los juegos, en el mundo del árbol
  const pc = document.getElementById('b-pcodex');
  if (pc) { const d = document.createElement('button'); d.className = 'btn'; d.id = 'b-pdicc'; d.textContent = DIC.T.title; d.addEventListener('click', () => { Audio.click && Audio.click(); resumeGame(); setTimeout(() => DIC.open(), 60); }); pc.after(d);
    const j = document.createElement('button'); j.className = 'btn'; j.id = 'b-parbol'; j.hidden = true; j.textContent = DIC.T.menu; j.addEventListener('click', () => { Audio.click && Audio.click(); resumeGame(); setTimeout(() => DIC.menu(), 60); }); d.after(j); }
  setInterval(() => { const j = document.getElementById('b-parbol'); if (j) j.hidden = !(world && ERAS[world.idx] && ERAS[world.idx].id === 'conceptos'); }, 700);
  // en la portada (queda dentro de «Más para explorar»)
  setTimeout(() => { const mb = document.getElementById('b-more'); if (!mb || document.getElementById('dc-tcard')) return; const c = document.createElement('button'); c.id = 'dc-tcard'; c.innerHTML = '<b>📖</b><span><strong></strong><small></small></span>'; c.querySelector('strong').textContent = DIC.T.title; c.querySelector('small').textContent = DIC.T.sub; c.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); DIC.open(); }); mb.before(c); }, 500);
  const st = document.createElement('style');
  st.textContent = '#dicc,#dcj{z-index:67}.dc-card{max-height:92vh;overflow-y:auto;max-width:660px}.dc-h{font-family:var(--display);font-weight:normal;color:#ffe2a0;margin:2px 34px 4px 0}.dc-p{color:#e8dcc0;line-height:1.45}'
    + '.dc-s{width:100%;box-sizing:border-box;padding:10px 14px;border-radius:12px;border:1px solid rgba(214,168,74,.5);background:rgba(0,0,0,.35);color:#fff;font:inherit;font-size:1rem}.dc-f{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0}.dc-chip{border:1.5px solid var(--c);background:transparent;color:#fff;border-radius:999px;padding:4px 10px;font:inherit;font-size:.8rem;cursor:pointer}.dc-chip.on{background:color-mix(in srgb,var(--c) 45%,transparent)}.dc-n{color:#c8b890;font-size:.85rem;margin:4px 0}'
    + '.dc-it{border-left:5px solid var(--c);border-radius:12px;margin:6px 0;background:rgba(255,255,255,.04)}.dc-it.read .dc-top b::after{content:" ✓";color:#8ff0c4;font-size:.8em}.dc-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px;width:100%;padding:10px 12px;background:none;border:0;color:#fff;font:inherit;text-align:left;cursor:pointer}.dc-top b{font-weight:normal;font-family:var(--display);font-size:1.05rem;flex:1 1 auto}.dc-t,.dc-r{font-size:.75rem;color:#e0d0b0;border:1px solid rgba(255,255,255,.2);border-radius:999px;padding:2px 8px}'
    + '.dc-more{padding:0 14px 12px}.dc-def{color:#fff8e8;line-height:1.5;margin:4px 0}.dc-ej{color:#e8dcc0;font-size:.92rem;line-height:1.45}.dc-ej i{color:#ffd36a;font-style:normal}.dc-lab{color:#d6a84a;font-size:.78rem;letter-spacing:.1em;text-transform:uppercase;margin:10px 0 4px}'
    + '.dc-reps,.dc-rels{display:flex;flex-wrap:wrap;gap:6px}.dc-rep{display:inline-flex;align-items:center;gap:6px;padding:3px 10px 3px 3px;border-radius:999px;background:rgba(255,255,255,.07);font-size:.82rem}.dc-rep .medal{width:26px;height:26px}.dc-rel{border:1.5px solid var(--c);background:rgba(0,0,0,.25);color:#fff;border-radius:999px;padding:3px 10px;font:inherit;font-size:.82rem;cursor:pointer}.dc-l{margin-top:10px}'
    + '.dc-q{font-size:1.05rem;color:#fff8e8;line-height:1.5}.dc-ans .ans{width:100%;margin:4px 0;text-align:left}.dc-fb{color:#e8dcc0;font-size:.92rem;line-height:1.45}.dc-m{display:block;width:100%;text-align:left;margin:6px 0}.dc-m.done::after{content:" ✓";color:#8ff0c4}'
    + '.dc-pairs{display:grid;grid-template-columns:1fr 1.6fr;gap:10px}.dc-pairs>div{display:flex;flex-direction:column;gap:6px}.dc-pc{padding:8px 10px;border-radius:10px;border:1.5px solid rgba(214,168,74,.45);background:rgba(255,255,255,.04);color:#fff;font:inherit;font-size:.85rem;text-align:left;cursor:pointer;line-height:1.35}.dc-pc.n{font-family:var(--display);font-size:.95rem}.dc-pc.sel{border-color:#ffd36a;background:rgba(255,211,106,.18)}.dc-pc.ok{border-color:#4ae08a;background:rgba(74,224,138,.15);opacity:.7}.dc-pc.bad{border-color:#e05a5a;background:rgba(224,90,90,.2)}'
    + '#dc-tcard{display:flex;align-items:center;gap:12px;width:min(440px,92vw);margin:10px auto 0;padding:12px 16px;border-radius:14px;border:1.5px solid rgba(138,208,160,.7);background:rgba(16,40,26,.85);color:#e8fff0;text-align:left;cursor:pointer;font-family:var(--body,Georgia)}#dc-tcard b{font-size:1.6rem}#dc-tcard span{display:flex;flex-direction:column}#dc-tcard small{color:#bfe8cf}';
  document.head.appendChild(st);
}
if (location.hash === '#debug') window.__dic = DIC;

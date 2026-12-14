// ============================================================================
//  ENGANCHE: tres cosas para que la gente juegue más
//  1. Primer minuto espectacular: la primera vez que se toca JUGAR, el viajero
//     aparece en Atenas frente a un pensador y empieza su primer debate de inmediato.
//  2. Dilema del día: uno distinto cada día, el mismo para todos; votas y ves qué
//     votó el resto (los votos se suman de forma anónima, como las estadísticas).
//  3. Reto de un pensador por WhatsApp: tras vencer a un pensador, cinco preguntas
//     sobre él para enviar a un amigo; al abrir el enlace le tocan las mismas.
// ============================================================================
const Enganche = {
  T: {
    first: (n) => `⚔️ Tu primer debate: convence a ${n} respondiendo bien sus preguntas.`,
    firstWin: '🏛️ ¡Tu primera victoria! Ahora explora Atenas: toca «🗺️ Mapa» para ver a todos los pensadores y lugares.',
    dd: '⚖️ Dilema del día', ddS: 'Vota y mira qué eligió el resto del mundo', ddDone: '⚖️ Dilema del día · ya votaste: mira los resultados',
    ddEye: 'Dilema del día', ddVotes: (n) => `${n} ${n === 1 ? 'voto' : 'votos'} hasta ahora`, ddFew: 'Eres de los primeros en votar hoy.', ddMine: 'Tu voto', ddShare: '📲 Compartir el dilema', ddBack: 'Mañana habrá un dilema nuevo.',
    ddShareT: (q) => `Dilema del día en la Odisea de la Razón: ${q} Vota tú también:`,
    rpBtn: (n) => `📲 Reta a un amigo con ${n}`, rpEye: 'Reto de un pensador', rpH: (n) => `Cinco preguntas sobre ${n}`, rpI: 'Quince segundos por pregunta. Al final tendrás un enlace para que un amigo responda las mismas.',
    rpIn: (who, c, t, n) => `${who} acertó ${c} de 5 sobre ${n} en ${t} segundos. ¿Le ganas? Te tocan exactamente las mismas preguntas.`,
    rpGo: 'Empezar', rpRes: (c, t) => `Acertaste ${c} de 5 en ${t} segundos.`, rpWin: '¡Le ganaste!', rpLose: 'Esta vez ganó tu amigo.', rpTie: '¡Empate!',
    rpShare: '📲 Enviar el reto', rpShareT: (c, t, n) => `Saqué ${c} de 5 sobre ${n} en ${t} segundos en la Odisea de la Razón. ¿Me ganas? Te tocan las mismas preguntas:`,
    close: 'Cerrar', next: 'Siguiente', time: 'Se acabó el tiempo',
  },
  url() { return location.origin + location.pathname; },
  share(text, link) { const full = text + ' ' + link; try { if (navigator.share) { navigator.share({ text, url: link }).catch(() => {}); return; } } catch (e) { /* nada */ } window.open('https://wa.me/?text=' + encodeURIComponent(full), '_blank'); },
  modal(id) {
    let el = document.getElementById(id); if (el) return el;
    el = document.createElement('div'); el.id = id; el.className = 'nb eng-nb'; el.hidden = true;
    el.innerHTML = '<div class="nb-card eng-card" role="dialog"><button class="ls-x pn-x" aria-label="✕">✕</button><div class="eyebrow"></div><div class="eng-body"></div></div>';
    document.body.appendChild(el); el.querySelector('.pn-x').addEventListener('click', () => { el.hidden = true; Voice.stop(); clearInterval(this.tmr); });
    return el;
  },
};
// ---------------------------------------------------------------- 1. primer minuto
const Rapido = {
  KEY: 'odisea-razon.rapido', on: false,
  first() { return !store.get(SAVE_KEY, null) && !store.get(this.KEY, null); },
  go() {
    store.set(this.KEY, 1); try { localStorage.setItem('odisea-razon.guia-inicial', '1'); } catch (e) { /* nada */ }
    const i = ERAS.findIndex((e) => e.id === 'atenas'); if (i < 0) return openTravel0('title');
    this.on = true; try { Metricas.hit('rapido', ''); } catch (e) { /* nada */ }
    startOdyssey(i);
    let n = 0; const wait = setInterval(() => {
      n++; if (n > 80) { clearInterval(wait); this.on = false; return; }
      const be = document.getElementById('b-enter'); if (be && !be.hidden && G.state !== 'play') { be.click(); return; }
      if (G.state === 'talk') { try { Talk.close(); } catch (e) { /* nada */ } }
      if (G.state !== 'play' || !sages.length) return; clearInterval(wait);
      const s = sages.find((x) => !x.boss && x.state === 'idle') || sages[0];
      player.pos.set(s.pos.x + (s.pos.x > 0 ? -3.2 : 3.2), player.pos.y, s.pos.z + 1.2); player.yaw = Math.atan2(-(s.pos.x - player.pos.x), -(s.pos.z - player.pos.z)); player.pitch = 0;
      toast(Enganche.T.first(s.data.short));
      setTimeout(() => { if (G.state === 'play' && s.state === 'idle') Duel.start(s); }, 1600);
    }, 250);
  },
};
let openTravel0 = openTravel;
openTravel = function (from) { if (from === 'title' && Rapido.first()) return Rapido.go(); return openTravel0(from); };
// ---------------------------------------------------------------- 2. dilema del día
const Dilema = {
  KEY: 'odisea-razon.dilema', L: 'abc',
  today() { const L = typeof DILEMAS_DIA !== 'undefined' ? DILEMAS_DIA : []; if (!L.length) return null; const d = Math.floor(Date.now() / 864e5); return L[d % L.length]; },
  mine() { const v = store.get(this.KEY, null); const t = this.today(); return v && t && v.id === t.id && v.day === Math.floor(Date.now() / 864e5) ? v.k : -1; },
  async counts(t) {
    try { if (typeof CUENTA_CFG === 'undefined') return null; const r = await fetch(CUENTA_CFG.url + '/rest/v1/rpc/odisea_metricas_ver', { method: 'POST', headers: { apikey: CUENTA_CFG.key, Authorization: 'Bearer ' + CUENTA_CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_dias: 1 }) });
      if (!r.ok) return null; const data = await r.json(); return t.a.map((_, k) => Number((data.find((x) => x.evento === 'dd_' + this.L[k] && x.era === t.id) || {}).n || 0)); } catch (e) { return null; }
  },
  open() {
    const t = this.today(); if (!t) return; const el = Enganche.modal('dd'); el.querySelector('.eyebrow').textContent = Enganche.T.ddEye; el.hidden = false;
    const body = el.querySelector('.eng-body'); body.innerHTML = ''; const q = document.createElement('h3'); q.className = 'eng-q'; q.textContent = t.q; body.appendChild(q);
    const k = this.mine(); if (k >= 0) return this.results(t, k);
    const box = document.createElement('div'); box.className = 'eng-ans'; body.appendChild(box);
    t.a.forEach((txt, i) => { const b = document.createElement('button'); b.className = 'ans'; b.textContent = txt; b.addEventListener('click', () => this.vote(t, i)); box.appendChild(b); });
  },
  vote(t, k) {
    Audio.click && Audio.click(); store.set(this.KEY, { id: t.id, k, day: Math.floor(Date.now() / 864e5) });
    try { Metricas.hit('dd_' + this.L[k], t.id); Metricas.flush(); } catch (e) { /* nada */ }
    this.mineAdd = true; this.results(t, k); this.paint();
  },
  async results(t, k) {
    const body = document.querySelector('#dd .eng-body'); const old = body.querySelector('.eng-ans'); if (old) old.remove();
    const res = document.createElement('div'); res.className = 'eng-res'; body.appendChild(res);
    const draw = (c) => { res.innerHTML = ''; const n = c.reduce((a, b) => a + b, 0);
      t.a.forEach((txt, i) => { const pc = n ? Math.round((c[i] / n) * 100) : 0; const r = document.createElement('div'); r.className = 'eng-bar' + (i === k ? ' mine' : ''); r.innerHTML = '<span></span><i><b></b></i><em></em>'; r.querySelector('span').textContent = (i === k ? '✓ ' : '') + txt; r.querySelector('b').style.width = pc + '%'; r.querySelector('em').textContent = pc + ' %'; res.appendChild(r); });
      const p = document.createElement('p'); p.className = 'eng-n'; p.textContent = n < 5 ? Enganche.T.ddFew : Enganche.T.ddVotes(n); res.appendChild(p); };
    const local = t.a.map((_, i) => (i === k ? 1 : 0)); draw(local);
    const cm = document.createElement('p'); cm.className = 'eng-c'; cm.textContent = t.c; body.appendChild(cm);
    const sh = document.createElement('button'); sh.className = 'btn primary'; sh.textContent = Enganche.T.ddShare; sh.addEventListener('click', () => { Enganche.share(Enganche.T.ddShareT(t.q), Enganche.url()); try { Metricas.hit('dd_comparte', t.id); } catch (e) { /* nada */ } }); body.appendChild(sh);
    const bk = document.createElement('p'); bk.className = 'eng-n'; bk.textContent = Enganche.T.ddBack; body.appendChild(bk);
    setTimeout(async () => { const c = await this.counts(t); if (!c) return; if (this.mineAdd && c[k] === 0) c[k] = 1; draw(c); }, 1500);
  },
  paint() { const b = document.getElementById('t-dd'); if (!b) return; const done = this.mine() >= 0; b.querySelector('strong').textContent = done ? Enganche.T.ddDone : Enganche.T.dd; b.querySelector('small').textContent = done ? '' : (this.today() || {}).q || Enganche.T.ddS; b.classList.toggle('done', done); },
  card() {
    if (document.getElementById('t-dd') || !this.today()) return; const box = document.getElementById('t-dest'); if (!box) return;
    const b = document.createElement('button'); b.id = 't-dd'; b.innerHTML = '<strong></strong><small></small>'; b.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); this.open(); });
    box.prepend(b); this.paint();
  },
};
// ---------------------------------------------------------------- 3. reto de un pensador
const RetoP = {
  find(id) { for (const e of ERAS) { const s = e.sages.find((x) => x.id === id); if (s) return s; } return null; },
  qs(d, seed) { const R = mulberry32([...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0); const L = (d.q || []).filter((q) => q && q.a && q.a.length >= 2);
    const pick = L.map((q) => [R(), q]).sort((a, b) => a[0] - b[0]).slice(0, 5).map((x) => x[1]);
    return pick.map((q) => ({ q: q.q, ok: q.a[0], a: q.a.map((t) => [R(), t]).sort((x, y) => x[0] - y[0]).map((x) => x[1]) })); },
  start(d, inc) {
    if (!d) return; const seed = inc ? inc.s : Reto.seed(); const Q = this.qs(d, seed); if (Q.length < 3) return;
    const el = Enganche.modal('rp'); el.querySelector('.eyebrow').textContent = Enganche.T.rpEye; el.hidden = false; const body = el.querySelector('.eng-body');
    body.innerHTML = '<div class="rp-top"><i class="medal"></i><h3 class="eng-q"></h3></div><p class="eng-c"></p>'; setMedal(body.querySelector('.medal'), d.id, d.short[0]);
    body.querySelector('h3').textContent = Enganche.T.rpH(d.short); body.querySelector('.eng-c').textContent = inc ? Enganche.T.rpIn(String(inc.n || '').slice(0, 22) || '?', inc.c, inc.t, d.short) : Enganche.T.rpI;
    const go = document.createElement('button'); go.className = 'btn primary'; go.textContent = Enganche.T.rpGo; body.appendChild(go);
    go.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); this.play(d, Q, seed, inc); });
  },
  play(d, Q, seed, inc) {
    const body = document.querySelector('#rp .eng-body'); let i = 0, ok = 0; const t0 = performance.now();
    const step = () => {
      clearInterval(Enganche.tmr); if (i >= Q.length) return this.end(d, Q.length, ok, Math.round((performance.now() - t0) / 1000), seed, inc);
      const it = Q[i++]; body.innerHTML = ''; const pr = document.createElement('p'); pr.className = 'eng-n'; pr.textContent = `${i} / ${Q.length}`; body.appendChild(pr);
      const bar = document.createElement('div'); bar.className = 'rp-bar'; bar.innerHTML = '<i></i>'; body.appendChild(bar);
      const q = document.createElement('h3'); q.className = 'eng-q'; q.textContent = it.q; body.appendChild(q);
      const box = document.createElement('div'); box.className = 'eng-ans'; body.appendChild(box); let done = false;
      const fin = (good, b) => { if (done) return; done = true; clearInterval(Enganche.tmr); if (good) { ok++; Audio.correct && Audio.correct(); } else Audio.wrong && Audio.wrong();
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (x.textContent === it.ok) x.classList.add('right'); else if (x === b) x.classList.add('wrong'); }); setTimeout(step, 900); };
      it.a.forEach((txt) => { const b = document.createElement('button'); b.className = 'ans'; b.textContent = txt; b.addEventListener('click', () => fin(txt === it.ok, b)); box.appendChild(b); });
      const ts = performance.now(); Enganche.tmr = setInterval(() => { const f = 1 - (performance.now() - ts) / 15000; bar.querySelector('i').style.width = Math.max(0, f * 100) + '%'; if (f <= 0) fin(false, null); }, 100);
    };
    step();
  },
  end(d, n, c, t, seed, inc) {
    const body = document.querySelector('#rp .eng-body'); body.innerHTML = ''; const h = document.createElement('h3'); h.className = 'eng-q';
    if (inc) { const win = c > inc.c || (c === inc.c && t < inc.t), tie = c === inc.c && t === inc.t; h.textContent = tie ? Enganche.T.rpTie : win ? Enganche.T.rpWin : Enganche.T.rpLose; if (win) try { achieve('oraculo'); } catch (e) { /* nada */ } }
    else h.textContent = Enganche.T.rpRes(c, t);
    body.appendChild(h); if (inc) { const p = document.createElement('p'); p.className = 'eng-c'; p.textContent = Enganche.T.rpRes(c, t); body.appendChild(p); }
    const name = (typeof Fame !== 'undefined' && Fame.alias && Fame.alias()) || '';
    const link = Enganche.url() + '?rp=' + Reto.enc({ i: d.id, s: seed, n: name.slice(0, 22), c, t });
    const sh = document.createElement('button'); sh.className = 'btn primary'; sh.textContent = Enganche.T.rpShare; sh.addEventListener('click', () => { Enganche.share(Enganche.T.rpShareT(c, t, d.short), link); try { Metricas.hit('rp_comparte', ''); } catch (e) { /* nada */ } }); body.appendChild(sh);
    const cl = document.createElement('button'); cl.className = 'btn'; cl.textContent = Enganche.T.close; cl.addEventListener('click', () => { document.getElementById('rp').hidden = true; }); body.appendChild(cl);
    try { Metricas.hit(inc ? 'rp_juega' : 'rp_crea', ''); } catch (e) { /* nada */ }
  },
  boot() {
    const raw = new URLSearchParams(location.search).get('rp'); if (!raw) return;
    let inc = null; try { inc = Reto.dec(raw); } catch (e) { inc = null; }
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* nada */ }
    if (!inc || !inc.i) return; const d = this.find(String(inc.i)); if (!d) return;
    inc.c = Math.max(0, Math.min(5, inc.c | 0)); inc.t = Math.max(1, Math.min(999, inc.t | 0)); setTimeout(() => this.start(d, inc), 1200);
  },
};
{
  // el botón del reto en la tarjeta del concepto, tras vencer a un pensador
  const sc0 = Duel.showConcept.bind(Duel);
  Duel.showConcept = function () { const s = this._won; sc0(); try { const card = document.querySelector('#concept .concept-card'); if (!card || !s) return; card.querySelectorAll('.rp-op').forEach((x) => x.remove());
    if (!(s.data.q || []).length || (ERAS[G.eraIdx] && ERAS[G.eraIdx].sacred)) return; const b = document.createElement('button'); b.className = 'btn rp-op'; b.textContent = Enganche.T.rpBtn(s.data.short);
    b.addEventListener('click', (e) => { e.stopPropagation(); Audio.click && Audio.click(); RetoP.start(s.data, null); }); const btn = document.getElementById('b-concept'); if (btn) btn.before(b); else card.appendChild(b); } catch (e) { /* nada */ } };
  // tras la primera victoria del arranque rápido, una pista para seguir
  const w0 = Duel.win.bind(Duel); Duel.win = function () { w0(); if (Rapido.on) { Rapido.on = false; setTimeout(() => toast(Enganche.T.firstWin), 5200); } };
  setTimeout(() => RetoP.boot(), 600);
  setInterval(() => { Dilema.card(); Dilema.paint(); }, 2500); setTimeout(() => Dilema.card(), 900);
  const st = document.createElement('style');
  st.textContent = '.eng-nb{z-index:85}.eng-card{max-width:520px;max-height:92vh;overflow-y:auto}.eng-q{font-family:var(--display);font-weight:normal;color:#ffe2a0;font-size:1.15rem;line-height:1.35;margin:6px 34px 10px 0}.eng-ans .ans{width:100%;margin:5px 0;text-align:left}'
    + '.eng-c{color:#f3e6c4;line-height:1.5;font-size:.95rem}.eng-n{color:#c8b890;font-size:.85rem;margin:6px 0}.eng-bar{display:grid;grid-template-columns:1fr 1fr 44px;gap:8px;align-items:center;margin:6px 0;font-size:.9rem}.eng-bar i{height:12px;border-radius:6px;background:rgba(255,255,255,.1);overflow:hidden}.eng-bar b{display:block;height:100%;background:#d6a84a}.eng-bar.mine b{background:#4ae08a}.eng-bar em{font-style:normal;text-align:right}'
    + '.rp-top{display:flex;align-items:center;gap:10px}.rp-top .medal{flex:0 0 52px;width:52px;height:52px}.rp-bar{height:6px;border-radius:4px;background:rgba(255,255,255,.1);overflow:hidden;margin:4px 0 8px}.rp-bar i{display:block;height:100%;width:100%;background:#e8b04a}.rp-op{display:block;margin:10px auto 0}'
    + '#t-dd{display:flex;flex-direction:column;gap:2px;padding:12px 16px;border-radius:14px;border:2px solid #c8a0ff;background:linear-gradient(150deg,rgba(60,30,90,.92),rgba(24,12,40,.95));color:#f4eaff;text-align:left;cursor:pointer;font-family:var(--body,Georgia);box-shadow:0 0 20px rgba(200,160,255,.3)}#t-dd strong{font-size:1.05rem}#t-dd small{color:#dcc8f4;font-size:.85rem;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}#t-dd.done{border-color:#4ae08a}';
  document.head.appendChild(st);
}
if (location.hash === '#debug') { window.__rapido = Rapido; window.__dilema = Dilema; window.__retop = RetoP; }

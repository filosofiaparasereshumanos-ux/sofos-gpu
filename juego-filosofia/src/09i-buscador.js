// ============================================================================
//  BUSCADOR DE PENSADORES: escribes un nombre (o parte, sin tildes), eliges
//  entre los resultados y el juego te lleva al mundo donde está y camina hasta
//  quedar frente a él. Se abre desde la portada, la pantalla de épocas, la
//  pausa y, en el mundo, con la tecla «/» o el botón 🔍 del HUD.
// ============================================================================
const Buscador = {
  EN: document.documentElement.lang === 'en',
  get T() {
    return this.EN
      ? { btn: '🔍 Find a philosopher…', ph: 'Name, school or idea: Plato, Stoics, Kant…', none: 'No one by that name. Try another spelling or part of the name.', world: 'World', go: 'Go ›', here: 'You are here', count: (n) => `${n} thinkers in the game`, arrive: (n) => `${n} is waiting for you here. Get close and talk to them.`, close: 'Close', tip: 'Tip: press / in a world to search' }
      : { btn: '🔍 Buscar un filósofo…', ph: 'Nombre, escuela o idea: Platón, estoicos, Kant…', none: 'No hay nadie con ese nombre. Prueba otra forma de escribirlo o una parte del nombre.', world: 'Mundo', go: 'Ir ›', here: 'Estás aquí', count: (n) => `${n} pensadores en el juego`, arrive: (n) => `${n} te espera aquí. Acércate y habla.`, close: 'Cerrar', tip: 'Consejo: en un mundo, pulsa / para buscar' };
  },
  norm: (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]+/g, ' ').replace(/\s+/g, ' ').trim(),
  // índice: cada pensador de cada mundo (un mismo id puede estar en dos mundos)
  index() {
    if (this.I) return this.I;
    const I = [];
    (CHRONO || ERAS.map((_, i) => i)).forEach((idx) => {
      const e = ERAS[idx]; if (!e || !e.sages) return;
      e.sages.forEach((s) => {
        const extra = [String(s.id || '').replace(/[_-]/g, ' '), s.concept && s.concept.name, typeof ESCUELAS !== 'undefined' && ESCUELAS.map && ESCUELAS.map[s.id] && this.schoolName(ESCUELAS.map[s.id])].filter(Boolean).join(' ');
        I.push({ s, idx, e, id: this.norm(String(s.id || '').replace(/[_-]/g, ' ')), n: this.norm(s.name), sh: this.norm(s.short), ep: this.norm(s.epithet), x: this.norm(extra) });
      });
    });
    return (this.I = I);
  },
  schoolName(id) { try { const sc = ESCUELAS.schools.find((x) => x.id === id); return sc ? sc.n : ''; } catch (e) { return ''; } },
  find(q) {
    const t = this.norm(q); if (!t) return [];
    const words = t.split(' ');
    const out = [];
    for (const r of this.index()) {
      let sc = 0;
      if (r.sh === t || r.n === t) sc = 100;
      else if (r.id === t) sc = 95; // el nombre en español sirve también en la versión inglesa
      else if (r.sh.startsWith(t) || r.n.startsWith(t)) sc = 80;
      else if (t.length >= 3 && r.id.startsWith(t)) sc = 75;
      else if (r.n.split(' ').some((w) => w.startsWith(t))) sc = 70;
      else if (words.every((w) => r.n.includes(w) || r.sh.includes(w))) sc = 55;
      else if (words.every((w) => (r.n + ' ' + r.sh + ' ' + r.ep).includes(w))) sc = 35;
      else if (t.length >= 4 && words.every((w) => (r.n + ' ' + r.ep + ' ' + r.x).includes(w))) sc = 20;
      if (sc) out.push([sc - (r.s.boss ? 0 : 0.5), r]);
    }
    out.sort((a, b) => b[0] - a[0] || a[1].s.name.localeCompare(b[1].s.name));
    // si un pensador aparece en dos mundos, se muestran los dos
    return out.slice(0, 40).map((x) => x[1]);
  },
  // ---------------------------------------------------------------- interfaz
  css() {
    if (document.getElementById('bus-css')) return;
    const st = document.createElement('style'); st.id = 'bus-css';
    st.textContent = `
#bus{position:fixed;inset:0;z-index:9000;background:rgba(6,4,2,.86);backdrop-filter:blur(6px);display:flex;justify-content:center;align-items:flex-start;padding:max(14px,env(safe-area-inset-top)) 16px 16px}
#bus[hidden]{display:none}
#bus .bx{width:100%;max-width:640px;max-height:100%;display:flex;flex-direction:column;background:linear-gradient(#1c140b,#120c06);border:1px solid rgba(233,187,92,.45);border-radius:16px;box-shadow:0 18px 60px rgba(0,0,0,.6);overflow:hidden}
#bus .hd{display:flex;gap:8px;align-items:center;padding:12px;border-bottom:1px solid rgba(233,187,92,.25)}
#bus input{flex:1;min-width:0;font:inherit;font-size:1.08rem;background:rgba(0,0,0,.35);color:#ffe9b8;border:1px solid rgba(233,187,92,.5);border-radius:10px;padding:.65em .8em;outline:none}
#bus input:focus{border-color:#e9bb5c;box-shadow:0 0 0 3px rgba(233,187,92,.18)}
#bus .x{background:none;border:1px solid rgba(233,187,92,.45);color:#e9bb5c;border-radius:10px;font-size:1.1rem;width:2.6em;height:2.6em;cursor:pointer;flex:none}
#bus .ls{overflow-y:auto;padding:6px;-webkit-overflow-scrolling:touch}
#bus .it{display:flex;gap:12px;align-items:center;width:100%;text-align:left;background:none;border:0;border-radius:12px;padding:8px 10px;color:#f3e3c3;cursor:pointer;font:inherit}
#bus .it:hover,#bus .it.on{background:rgba(233,187,92,.13)}
#bus .ph{width:52px;height:52px;border-radius:50%;flex:none;background:#2a1d10 center/cover;border:2px solid rgba(233,187,92,.6);display:grid;place-items:center;font-size:1.3rem;color:#e9bb5c;font-family:var(--display,Georgia)}
#bus .tx{flex:1;min-width:0;line-height:1.25}
#bus .nm{font-family:var(--display,Georgia);color:#ffe6a8;font-size:1.05rem}
#bus .nm small{color:#c9b38a;font-family:inherit;font-size:.78rem;margin-left:.4em}
#bus .ep{color:#d9c7a3;font-size:.86rem;font-style:italic;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#bus .wd{color:#e9bb5c;font-size:.78rem;letter-spacing:.04em;margin-top:2px}
#bus .go{color:#e9bb5c;font-size:.9rem;flex:none}
#bus .em{color:#c9b38a;text-align:center;padding:22px 16px;font-size:.95rem}
#bus .ft{color:#9c8a68;font-size:.78rem;text-align:center;padding:8px;border-top:1px solid rgba(233,187,92,.15)}
.bus-open{display:flex;align-items:center;gap:.5em;width:100%;max-width:420px;margin:10px auto 4px;background:rgba(0,0,0,.35);border:1px solid rgba(233,187,92,.5);color:#e8d6ae;border-radius:999px;padding:.6em 1em;font:inherit;font-size:.98rem;cursor:pointer;text-align:left}
.bus-open:hover{border-color:#e9bb5c;color:#ffe6a8}
#hud-bus{position:absolute;pointer-events:auto;z-index:30;top:calc(env(safe-area-inset-top) + 78px);left:calc(env(safe-area-inset-left) + 12px);height:36px;padding:0 12px;border-radius:18px;font-family:var(--body,Georgia);background:rgba(10,7,3,.6);border:1px solid rgba(233,187,92,.55);color:#e9bb5c;font-size:1.05rem;cursor:pointer}
`;
    document.head.appendChild(st);
  },
  build() {
    if (this.el) return this.el;
    this.css();
    const d = document.createElement('div'); d.id = 'bus'; d.hidden = true; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true');
    d.innerHTML = '<div class="bx"><div class="hd"><input type="search" autocomplete="off" spellcheck="false" enterkeyhint="go"><button class="x" type="button">✕</button></div><div class="ls" role="listbox"></div><div class="ft"></div></div>';
    document.body.appendChild(d);
    const inp = d.querySelector('input'), ls = d.querySelector('.ls');
    inp.placeholder = this.T.ph; inp.setAttribute('aria-label', this.T.ph); d.querySelector('.x').setAttribute('aria-label', this.T.close);
    d.querySelector('.ft').textContent = this.T.count(new Set(this.index().map((r) => r.s.id)).size) + (IS_TOUCH ? '' : ' · ' + this.T.tip);
    inp.addEventListener('input', () => this.render(inp.value));
    inp.addEventListener('keydown', (ev) => {
      const its = [...ls.querySelectorAll('.it')]; let k = its.findIndex((x) => x.classList.contains('on'));
      if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); k = ev.key === 'ArrowDown' ? Math.min(its.length - 1, k + 1) : Math.max(0, k - 1); its.forEach((x, i) => x.classList.toggle('on', i === k)); if (its[k]) its[k].scrollIntoView({ block: 'nearest' }); }
      else if (ev.key === 'Enter') { ev.preventDefault(); (its[k] || its[0]) && (its[k] || its[0]).click(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); this.close(); }
      ev.stopPropagation();
    });
    d.addEventListener('keydown', (ev) => ev.stopPropagation());
    d.addEventListener('keyup', (ev) => ev.stopPropagation());
    d.querySelector('.x').addEventListener('click', () => this.close());
    d.addEventListener('click', (ev) => { if (ev.target === d) this.close(); });
    return (this.el = d);
  },
  render(q) {
    const ls = this.el.querySelector('.ls'); ls.innerHTML = '';
    const R = q.trim() ? this.find(q) : this.index().filter((r) => r.s.boss).slice(0, 40);
    if (!R.length) { const p = document.createElement('div'); p.className = 'em'; p.textContent = this.T.none; ls.appendChild(p); return; }
    R.forEach((r, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'it' + (i === 0 && q.trim() ? ' on' : ''); b.setAttribute('role', 'option');
      b.innerHTML = '<div class="ph"></div><div class="tx"><div class="nm"></div><div class="ep"></div><div class="wd"></div></div><span class="go"></span>';
      const ph = b.querySelector('.ph'); ph.textContent = (r.s.short || r.s.name || '?')[0];
      const im = new Image(); im.onload = () => { ph.style.backgroundImage = `url("${im.src}")`; ph.textContent = ''; }; im.src = ART.portrait(r.s.id);
      const nm = b.querySelector('.nm'); nm.textContent = r.s.name; if (r.s.dates) { const sm = document.createElement('small'); sm.textContent = this.EN ? r.s.dates.replace(/\s*a\.\s?C\./g, ' BC').replace(/\s*d\.\s?C\./g, ' AD') : r.s.dates; nm.appendChild(sm); }
      b.querySelector('.ep').textContent = r.s.epithet || '';
      const here = (G.state === 'play' || G.state === 'paused') && G.eraIdx === r.idx;
      b.querySelector('.wd').textContent = (r.s.boss ? '★ ' : '') + `${this.T.world}: ${r.e.name}` + (here ? ' · ' + this.T.here : '');
      b.querySelector('.go').textContent = this.T.go;
      b.addEventListener('click', () => { try { Audio.init(); Audio.click(); } catch (e) { /* sin sonido */ } this.go(r); });
      ls.appendChild(b);
    });
  },
  open() {
    const d = this.build(); this.from = G.state;
    if (G.state === 'play') { G.state = 'paused'; this.paused = true; input.fire = false; input.keys = {}; try { unlockPointer(); } catch (e) { /* nada */ } } else this.paused = false;
    d.hidden = false; const inp = d.querySelector('input'); inp.value = ''; this.render('');
    setTimeout(() => inp.focus(), 40);
  },
  close(silent) {
    if (!this.el || this.el.hidden) return; this.el.hidden = true;
    if (!silent && this.paused && G.state === 'paused' && $('#pause').hidden) { G.state = 'play'; try { lockPointer(); } catch (e) { /* nada */ } }
    this.paused = false;
  },
  // ---------------------------------------------------------------- viajar y llegar
  go(r) {
    this.close(true);
    const id = r.s.id, idx = r.idx, gen = (this.gen = (this.gen || 0) + 1);
    if ((G.state === 'play' || G.state === 'paused') && G.eraIdx === idx && world && world.idx === idx) { hideAll(); G.state = 'play'; $('#hud').hidden = false; if (IS_TOUCH) $('#touch').hidden = false; try { lockPointer(); } catch (e) { /* nada */ } return this.arrive(id, gen); }
    if (G.state === 'play' || G.state === 'paused') { G.travelFrom = 'pause'; G.explore = true; } else { G.travelFrom = 'title'; G.explore = false; }
    (G.guideMet || (G.guideMet = new Set())).add(idx); hideAll(); travelTo(idx);
    const t0 = performance.now();
    const wait = () => {
      if (gen !== this.gen) return;
      if (G.eraIdx === idx) (G.guideMet || (G.guideMet = new Set())).add(idx); // el guía no interrumpe: vamos directo al filósofo buscado
      if (G.state === 'intro') { const b = document.getElementById('b-enter'); if (b && !b.hidden) b.click(); }
      if (G.state === 'play' && G.eraIdx === idx) return setTimeout(() => this.arrive(id, gen), 700);
      if (performance.now() - t0 < 60000) setTimeout(wait, 300);
    };
    setTimeout(wait, 500);
  },
  st(id) { const s = sages.find((x) => x.data.id === id); return { state: G.state, era: G.eraIdx, sage: !!s, dist: s ? Math.hypot(s.pos.x - player.pos.x, s.pos.z - player.pos.z) : null }; },
  arrive(id, gen, tries = 0) {
    if (gen !== this.gen) return;
    if (G.state === 'talk' && tries < 150) return setTimeout(() => this.arrive(id, gen, tries + 1), 400); // si alguien habla al llegar, esperamos
    if (G.state !== 'play') return;
    const s = sages.find((x) => x.data && x.data.id === id); if (!s) return;
    // de pie frente a él, como en el recorrido narrado
    const nr = 1.4 + (s.radius || 0.6), dx = s.pos.x < -0.5 ? nr : s.pos.x > 0.5 ? -nr : 0, dz = Math.abs(s.pos.x) < 0.5 ? (s.boss ? 4.4 : 3) : 0.4;
    const x = s.pos.x + dx, z = s.pos.z + dz;
    const p0 = { x: player.pos.x, z: player.pos.z }, dist = Math.hypot(x - p0.x, z - p0.z), D = Math.min(2600, 500 + dist * 45), t0 = performance.now();
    const yaw1 = Math.atan2(-(s.pos.x - x), -(s.pos.z - z)), yaw0 = player.yaw; let dy = yaw1 - yaw0; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    const place = (k) => {
      const e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, px = p0.x + (x - p0.x) * e, pz = p0.z + (z - p0.z) * e;
      let y = player.pos.y; try { const gr = groundAt(world, px, pz, player.pos.y + 3); if (gr) y = gr.top; } catch (er) { /* suelo plano */ }
      input.walk = null; player.pos.set(px, y, pz); if (player.vel) player.vel.set(0, 0, 0); player.yaw = yaw0 + dy * Math.min(1, k * 1.5); if ('pitch' in player) player.pitch = 0.04;
    };
    const done = () => { G.focusSage = { s, until: performance.now() + 45000 }; toast(this.T.arrive(s.data.name)); };
    if (document.hidden || dist < 0.3) { place(1); return done(); }
    const step = () => { if (gen !== this.gen || G.state !== 'play') return; const k = Math.min(1, (performance.now() - t0) / D); place(k); if (k < 1) requestAnimationFrame(step); else done(); };
    requestAnimationFrame(step);
  },
  // ---------------------------------------------------------------- botones de entrada
  mount() {
    this.css();
    const mk = (where, how) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'bus-open'; b.textContent = this.T.btn; b.addEventListener('click', () => { try { Audio.init(); Audio.click(); } catch (e) { /* sin sonido */ } this.open(); }); how(where, b); return b; };
    const play = document.getElementById('b-play'); if (play && !document.getElementById('bus-title')) mk(play, (w, b) => { b.id = 'bus-title'; w.insertAdjacentElement('afterend', b); });
    const hero = document.getElementById('tv-hero'); if (hero && !document.getElementById('bus-travel')) mk(hero, (w, b) => { b.id = 'bus-travel'; w.insertAdjacentElement('beforebegin', b); });
    const pt = document.getElementById('b-ptravel'); if (pt && !document.getElementById('bus-pause')) { const b = document.createElement('button'); b.className = 'btn'; b.id = 'bus-pause'; b.textContent = this.EN ? '🔍 Find a philosopher' : '🔍 Buscar un filósofo'; b.addEventListener('click', () => this.open()); pt.insertAdjacentElement('afterend', b); }
    const hud = document.getElementById('hud'); if (hud && !document.getElementById('hud-bus')) { const b = document.createElement('button'); b.id = 'hud-bus'; b.type = 'button'; b.textContent = this.EN ? '🔍 Search' : '🔍 Buscar'; b.title = this.T.btn; b.setAttribute('aria-label', this.T.btn); b.addEventListener('click', (ev) => { ev.stopPropagation(); this.open(); }); hud.appendChild(b); }
    addEventListener('keydown', (ev) => {
      if (ev.key !== '/' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      if (!(G.state === 'play' || G.state === 'paused' || !$('#title').hidden || !$('#travel').hidden)) return;
      ev.preventDefault(); this.open();
    });
  },
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => Buscador.mount()); else Buscador.mount();
window.__bus = Buscador;

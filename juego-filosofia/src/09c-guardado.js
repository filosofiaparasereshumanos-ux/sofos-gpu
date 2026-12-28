// ============================================================================
//  ACADEMIA · GUARDADO DEL AVANCE (que nada se pierda al cambiar de teléfono)
//  · mezclar(): junta dos copias del avance sin perder nada. Los puntajes: el mejor.
//    Los textos: el más nuevo; si la otra versión era distinta, queda guardada aparte.
//    El servidor (tools/servidor/servidor-railway.ts) usa esta misma función: si se
//    cambia aquí, se cambia allá.
//  · Primero se trae la copia de la cuenta y solo después se sube: un teléfono nuevo
//    nunca pisa el avance con una copia vacía.
//  · Se sube solo lo que cambió, se reintenta si falla y se avisa si no está guardando.
// ============================================================================
const Guardado = (() => {
  const TX = { w: ['ref', 'com', 'caso'], fin: ['essay'] };
  // primer objeto JSON completo de un texto (sirve para rescatar copias dañadas)
  const primero = (t) => {
    let n = 0, s = false, esc = false;
    for (let i = 0; i < t.length; i++) { const c = t[i]; if (s) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') s = false; continue; } if (c === '"') s = true; else if (c === '{') n++; else if (c === '}' && --n === 0) return t.slice(0, i + 1); }
    return '';
  };
  const leer = (t) => { try { return JSON.parse(t); } catch (e) { try { return JSON.parse(primero(t)); } catch (e2) { return {}; } } };
  // entre el 19 y el 28 de diciembre de 2026 el servidor guardó el avance como texto, y al mezclarlo sus letras
  // quedaron como claves "0", "1", "2"…: aquí se reconoce y se rescata lo que había
  const limpio = (p) => {
    for (let k = 0; k < 8 && typeof p === 'string'; k++) p = leer(p);
    if (!p || typeof p !== 'object' || Array.isArray(p)) return {};
    const num = Object.keys(p).filter((k) => /^\d+$/.test(k)); if (!num.length) return p;
    const o = {}; for (const k of Object.keys(p)) if (!/^\d+$/.test(k)) o[k] = p[k];
    const t = num.map(Number).sort((a, b) => a - b).map((k) => p[k]).join('');
    return mezclar(limpio(t[0] === '{' ? t : ''), o);
  };
  const parecidos = (l, w) => { const m = Math.min(l.length, w.length); let a = 0, b = 0; while (a < m && l[a] === w[a]) a++; while (b < m - a && l[l.length - 1 - b] === w[w.length - 1 - b]) b++; return a + b >= l.length * 0.5; };
  const item = (x, y, textos) => {
    x = x && typeof x === 'object' ? x : {}; y = y && typeof y === 'object' ? y : {}; const o = { ...x, ...y };
    for (const k of Object.keys(o)) if (typeof x[k] === 'number' && typeof y[k] === 'number' && k !== 'tema' && !/T$/.test(k)) o[k] = Math.max(x[k], y[k]);
    for (const f of textos) {
      const a = typeof x[f] === 'string' ? x[f] : null, b = typeof y[f] === 'string' ? y[f] : null, ta = x[f + 'T'] || 0, tb = y[f + 'T'] || 0;
      if (a === null && b === null) continue;
      const ganaA = b === null || (a !== null && (ta !== tb ? ta > tb : a.length > b.length)), g = ganaA ? a : b, l = ganaA ? b : a;
      o[f] = g; const t = ganaA ? ta : tb; if (t) o[f + 'T'] = t; else delete o[f + 'T'];
      if (f === 'essay') { const s = ganaA ? x : y; if (s.tema != null) o.tema = s.tema; }
      const prev = [x[f + 'Prev'], y[f + 'Prev'], l && l.length > 40 && (l.length > g.length + 100 || !parecidos(l, g)) ? l : ''].filter((v) => typeof v === 'string' && v && v !== g).sort((p, q) => q.length - p.length)[0];
      if (prev) o[f + 'Prev'] = prev; else delete o[f + 'Prev'];
    }
    return o;
  };
  const mezclar = (a, b) => {
    a = limpio(a); b = limpio(b); const o = { ...a, ...b, w: {}, ex: { ...(a.ex || {}) }, fin: item(a.fin, b.fin, TX.fin) }, wa = a.w || {}, wb = b.w || {};
    for (const k of new Set([...Object.keys(wa), ...Object.keys(wb)])) o.w[k] = item(wa[k], wb[k], TX.w);
    for (const [k, v] of Object.entries(b.ex || {})) { const x = o.ex[k]; if (!x || (v && (v.s || 0) > (x.s || 0))) o.ex[k] = v; }
    if (a.name && !b.name) o.name = a.name; if (a.plan && !b.plan) o.plan = a.plan; return o;
  };
  return { TX, limpio, mezclar };
})();
{
  const A = Academia, T = (es, en) => (A.EN ? en : es);
  // firma de cada parte, para saber qué cambió
  const partes = (p) => { const m = {}; for (const [k, v] of Object.entries(p.w || {})) m['w.' + k] = JSON.stringify(v); for (const [k, v] of Object.entries(p.ex || {})) m['ex.' + k] = JSON.stringify(v); m.fin = JSON.stringify(p.fin || {}); m.name = JSON.stringify(p.name || ''); return m; };
  const textos = (p) => { const m = {}; for (const [k, v] of Object.entries(p.w || {})) for (const f of Guardado.TX.w) if (typeof v[f] === 'string') m[k + '.' + f] = v[f]; if (p.fin && typeof p.fin.essay === 'string') m.essay = p.fin.essay; return m; };
  A.merge = Guardado.mezclar;
  // la copia local también se limpia al leerla
  const ld = A.load.bind(A);
  A.load = function () {
    if (this.st) return this.st; ld(); this.st = Guardado.limpio(this.st); this.st.w = this.st.w || {}; this.st.ex = this.st.ex || {}; this._tx = textos(this.st); return this.st;
  };
  // guardar: se anota la hora de cada texto que cambió; primero en el aparato, luego en la cuenta
  A.save = function () {
    const st = this.load(), t = textos(st), v = this._tx || {}, now = Date.now();
    for (const [k, x] of Object.entries(t)) if (x !== v[k]) { if (k === 'essay') st.fin.essayT = now; else { const i = k.lastIndexOf('.'); st.w[k.slice(0, i)][k.slice(i + 1) + 'T'] = now; } }
    this._tx = t; this.saveLocal(); this.push();
  };
  // deja la mezcla dentro de los mismos objetos: lo que el estudiante está escribiendo sigue conectado a su avance
  A.adoptar = function (m) {
    const st = this.load(), pon = (o, n) => { for (const k of Object.keys(o)) if (!(k in n)) delete o[k]; Object.assign(o, n); return o; };
    const w = st.w, ex = st.ex, fin = st.fin; for (const [k, v] of Object.entries(m.w || {})) w[k] = w[k] ? pon(w[k], v) : v; Object.assign(ex, m.ex || {}); const f = fin ? pon(fin, m.fin || {}) : m.fin || {};
    pon(st, { ...m, w, ex, fin: f }); this._tx = textos(st);
  };
  A.nube = 'local'; // local | trayendo | guardando | ok | falla | sesion
  A.estadoNube = function (s) {
    this.nube = this.ses() ? s : this.nube === 'sesion' || s === 'sesion' ? 'sesion' : 'local'; const el = document.querySelector('#ac .ac-top'); if (!el) return;
    let n = el.querySelector('.ac-nube'); if (!n) { n = document.createElement('button'); n.className = 'ac-nube'; n.setAttribute('aria-live', 'polite'); el.querySelector('.ac-x').before(n); n.addEventListener('click', () => { if (this.nube === 'sesion' || this.nube === 'local') { const fin = this.nube === 'sesion'; this.nube = 'local'; this.close(); try { if (fin) Cuenta.forget(); Cuenta.setMode(fin ? 'entrar' : 'nueva'); Cuenta.msg(''); show('cuenta'); } catch (e) { /* nada */ } } else if (this.nube === 'falla') this.reintentar(true); }); }
    const X = { local: [T('Solo en este aparato', 'Only on this device'), T('Tu avance está solo en este aparato. Toca para crear tu cuenta y no perderlo.', 'Your progress is only on this device. Tap to create your account and keep it.')], trayendo: [T('Buscando tu avance…', 'Getting your progress…'), ''], guardando: [T('Guardando…', 'Saving…'), ''], ok: [T('✓ En tu cuenta', '✓ In your account'), T('Tu avance está guardado en tu cuenta: entra con ella desde cualquier aparato.', 'Your progress is saved in your account: sign in from any device.')], falla: [T('⚠ Sin guardar', '⚠ Not saved'), T('No se pudo guardar en tu cuenta. Tu avance sigue en este aparato y se reintenta solo. Toca para reintentar ahora.', 'It could not be saved to your account. Your progress is still on this device and we keep trying. Tap to retry now.')], sesion: [T('⚠ Vuelve a entrar', '⚠ Sign in again'), T('Tu sesión terminó y tu avance no se está guardando en tu cuenta. Toca para entrar.', 'Your session ended and your progress is not being saved to your account. Tap to sign in.')] }[this.nube];
    n.textContent = X[0]; n.title = X[1]; n.dataset.s = this.nube;
  };
  A.traido = ''; // usuario cuya copia ya se trajo en esta visita
  A.pull = function () {
    if (!this.ses()) { this.estadoNube('local'); return Promise.resolve(); }
    if (this._pl) return this._pl; const u = this.ses().usuario; this.estadoNube('trayendo');
    this._pl = (async () => {
      try {
        const r = await this.rpc('odisea_acad_cargar', {}); if (!this.ses() || this.ses().usuario !== u) return;
        if (!r) { this.estadoNube('sesion'); return; }
        this.srv = r; const rem = Guardado.limpio(r.progreso), antes = JSON.stringify(partes(this.load()));
        this.enCuenta = r.mezcla ? partes(rem) : {}; this.adoptar(Guardado.mezclar(rem, this.load())); this.saveLocal(); this.traido = u; this._n = 0;
        const cambio = JSON.stringify(partes(this.st)) !== antes; this.subir(); if (cambio) this.repintar();
      } catch (e) { this.estadoNube('falla'); this.reintentar(); }
    })().finally(() => { this._pl = null; });
    return this._pl;
  };
  // si llegó avance desde la cuenta y el estudiante no está escribiendo ni escuchando, se muestra
  A.repintar = function () {
    const v = this.view, el = document.getElementById('ac'); if (!v || !el || el.hidden || document.querySelector('#ac .ac-sheet')) return; const f = document.activeElement; if (this.playing || (f && el.contains(f) && /TEXTAREA|INPUT/.test(f.tagName))) return;
    if (v.k === 'home') this.home(); else if (v.k === 'sem') this.sem(v.n); else if (v.k === 'week') { const t = el.querySelector('.ac-tabs button.on'), k = t && t.dataset.t; if (k !== 'q' && !this.held) this.week(v.n, v.i, k); }
  };
  A.push = function () { if (!this.ses()) return this.estadoNube('local'); clearTimeout(this._pt); this._pt = setTimeout(() => this.subir(), 1500); if (this.traido === this.ses().usuario) this.estadoNube('guardando'); };
  A.subir = async function (saliendo) {
    const s = this.ses(); if (!s) return; if (this.traido !== s.usuario) return this.pull(); // nunca se sube sin haber traído antes
    clearTimeout(this._pt); this._pt = 0; if (this._sub) { this._otra = 1; return; }
    const st = this.load(), p = partes(st), v = this.enCuenta || {}, d = Object.keys(p).filter((k) => p[k] !== v[k]); if (!d.length) return this.estadoNube('ok');
    let prog = st; if (this.srv && this.srv.mezcla) { prog = { w: {}, ex: {} }; for (const k of d) { const i = k.indexOf('.'), g = k.slice(0, i), id = k.slice(i + 1); if (i < 0) prog[k] = st[k] || (k === 'fin' ? {} : ''); else prog[g][id] = st[g][id]; } }
    this._sub = 1; this.estadoNube('guardando'); let ok = false;
    try {
      const cuerpo = { p_usuario: s.usuario, p_token: s.token, p_prog: prog }; let r;
      if (saliendo && JSON.stringify(cuerpo).length < 50000) { const x = await fetch(CUENTA_CFG.url + '/rest/v1/rpc/odisea_acad_guardar', { method: 'POST', keepalive: true, headers: { apikey: CUENTA_CFG.key, Authorization: 'Bearer ' + CUENTA_CFG.key, 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo) }); if (!x.ok) throw new Error(String(x.status)); r = await x.json(); } else r = await Cuenta.rpc('odisea_acad_guardar', cuerpo);
      if (r === false) { this.traido = ''; this.estadoNube('sesion'); } else { ok = true; this._n = 0; if (this.srv && this.srv.mezcla) for (const k of d) this.enCuenta[k] = p[k]; else this.enCuenta = p; }
    } catch (e) { this.estadoNube('falla'); this.reintentar(); }
    this._sub = 0; if (ok) { if (this._otra) { this._otra = 0; this.subir(); } else this.estadoNube('ok'); } else this._otra = 0;
  };
  A.reintentar = function (ya) { clearTimeout(this._rt); const go = () => { if (this.ses()) (this.traido === this.ses().usuario ? this.subir() : this.pull()); }; if (ya) { this._n = 0; return go(); } this._n = (this._n || 0) + 1; this._rt = setTimeout(go, Math.min(120000, 4000 * 2 ** Math.min(this._n - 1, 5))); };
  window.addEventListener('online', () => { if (A.nube === 'falla') A.reintentar(true); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (A._pt) A.subir(true); } else if (A.nube === 'falla') A.reintentar(true); });
  const pg = A.page; A.page = function () { const r = pg.apply(this, arguments); this.estadoNube(this.nube); return r; };
  // la otra versión de un texto (escrita en otro aparato) queda a mano, sin mezclarse con la actual
  const otra = (p, txt) => { if (!txt) return; const d = document.createElement('details'); d.className = 'ac-otra'; const s = document.createElement('summary'), x = document.createElement('p'); s.textContent = T('Otra versión que escribiste antes o en otro aparato', 'Another version you wrote before or on another device'); x.textContent = txt; d.append(s, x); p.appendChild(d); };
  for (const [fn, f] of [['t_com', 'com'], ['t_caso', 'caso'], ['t_ref', 'ref']]) { const o = A[fn]; A[fn] = function (p, w) { const r = o.apply(this, arguments); otra(p, this.wk(w.id)[f + 'Prev']); donde(p); return r; }; }
  const es = A.essay; A.essay = function () { const r = es.apply(this, arguments), b = document.querySelector('#ac .ac-body'); if (b) { otra(b, (this.load().fin || {}).essayPrev); donde(b); } return r; };
  const RE = /Se guarda sol[oa] en este dispositivo\.?|(It(’|')s |It is |It )?(saves|saved)[^.]*(on|to) (this|your) device\.?/i;
  const donde = (p) => { if (!A.ses()) return; const t = p.querySelector('textarea'), n = T('Se guarda en tu cuenta.', 'It is saved to your account.'); if (t) t.placeholder = t.placeholder.replace(RE, n); p.querySelectorAll('.ac-tip').forEach((x) => { if (RE.test(x.textContent)) x.textContent = x.textContent.replace(RE, n); }); };
  const css = document.createElement('style'); css.textContent = `
#ac .ac-top .ac-nube{width:auto;height:auto;font-size:.76rem;line-height:1.2;padding:7px 10px;border-radius:99px;color:#d9c49a;white-space:nowrap}
#ac .ac-top .ac-nube[data-s="ok"]{color:#9fe0a0;border-color:rgba(120,200,140,.45)}#ac .ac-top .ac-nube[data-s="falla"],#ac .ac-top .ac-nube[data-s="sesion"]{color:#ffd0a0;border-color:#e08a4f;background:rgba(160,70,20,.3)}
#ac .ac-otra{margin-top:12px;border:1px solid rgba(216,178,90,.3);border-radius:10px;padding:8px 12px;color:#cdb98f}#ac .ac-otra p{white-space:pre-wrap;user-select:text;color:#f1e4c6}`;
  document.head.appendChild(css);
  // al entrar con una cuenta, el avance del curso que ya había en este aparato no se borra: se junta con el de la cuenta
  window.OdiseaMezcla = (a, b) => JSON.stringify(Guardado.mezclar(a || '{}', b || '{}'));
}

// ============================================================================
//  ACADEMIA DE FILOSOFÍA PARA SERES HUMANOS · INTERFAZ
//  Portada → planes y semestres → semanas → semana (lección narrada, lectura,
//  cuestionario, reflexión, ir al mundo) → examen → constancia del semestre.
//  El progreso queda en este dispositivo ('odisea-razon.academia').
// ============================================================================
const Academia = {
  K: 'odisea-razon.academia', EN: document.documentElement.lang === 'en', muted: (() => { try { return !!localStorage.getItem('odisea-razon.acmute'); } catch (e) { return false; } })(),
  st: null, a: null, playing: false, view: null,
  load() { if (this.st) return this.st; try { this.st = JSON.parse(localStorage.getItem(this.K) || '{}'); } catch (e) { this.st = {}; } this.st.w = this.st.w || {}; this.st.ex = this.st.ex || {}; return this.st; },
  save() { try { localStorage.setItem(this.K, JSON.stringify(this.st)); } catch (e) { /* nada */ } },
  wk(id) { const s = this.load(); return (s.w[id] = s.w[id] || {}); },
  // aprobado: 8 de 10 en el cuestionario ampliado (q10), o 4 de 5 en el antiguo (q), que se respeta
  done(w) { const p = this.load().w[w.id]; return !!(p && (p.q10 >= 8 || p.q >= 4)); },
  amp(id) { const X = (ACADEMIA.amp && ACADEMIA.amp[id]) || null, has = !!(ACADEMIA.ampAudio && ACADEMIA.ampAudio.includes(id)); if (X && (this.EN || has)) X.audio = has; return X; },
  // en la versión inglesa, la lección base tiene voz grabada solo si su audio ya está (ACADEMIA.lecAudio); si no, la lee el dispositivo
  lecRec(id) { return !this.EN || !!(ACADEMIA.lecAudio && ACADEMIA.lecAudio.includes(id)); },
  // el curso ampliado de cada semestre se descarga aparte (academia/amp-sN.js) al abrir una de sus semanas
  ampLoad(n, cb) {
    const L = this.ampOk = this.ampOk || {}; if (L[n]) return cb();
    window.__ACAD = ACADEMIA; ACADEMIA.amp = ACADEMIA.amp || {};
    const sc = document.createElement('script'); let done = 0; const fin = (ok) => { if (done++) return; if (ok) L[n] = 1; cb(); };
    sc.src = 'academia/' + (this.EN ? 'en/' : '') + 'amp-s' + n + '.js?v=' + (ACADEMIA.ampV || 1); sc.onload = () => fin(1); sc.onerror = () => fin(0); setTimeout(() => fin(0), 15000); document.head.appendChild(sc);
  },
  need(id) { return this.amp(id) ? 8 : 4; },
  weeks(n) { return ACADEMIA['s' + n] || null; },
  nDone(n) { const W = this.weeks(n) || []; return W.filter((w) => this.done(w)).length; },
  locked(i) { return ACADEMIA.cobro && i >= ACADEMIA.gratis && !this.load().plan; },
  hit(k) { try { Metricas.hit(k, 'academia'); } catch (e) { /* nada */ } },
  click() { try { Audio.click && Audio.click(); } catch (e) { /* nada */ } },
  esc(t) { return String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); },
  shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },

  // ---------------------------------------------------------------- contenedor
  el() {
    let el = document.getElementById('ac'); if (el) return el;
    el = document.createElement('div'); el.id = 'ac'; el.hidden = true;
    el.innerHTML = '<div class="ac-box"><div class="ac-top"><button class="ac-back" aria-label="Atrás">‹</button><div class="ac-crumb"></div><button class="ac-x" aria-label="Cerrar">✕</button></div><div class="ac-body"></div></div>';
    document.body.appendChild(el);
    el.querySelector('.ac-x').addEventListener('click', () => this.close());
    el.querySelector('.ac-back').addEventListener('click', () => { this.click(); this.back(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Escape') this.close(); e.stopPropagation(); });
    el.addEventListener('keyup', (e) => e.stopPropagation());
    return el;
  },
  open() { this.hit('academia_abre'); const el = this.el(); el.hidden = false; document.body.classList.add('ac-on'); try { document.exitPointerLock && document.exitPointerLock(); } catch (e) { /* nada */ } this.home(); },
  close() { this.hush(); const el = document.getElementById('ac'); if (el) el.hidden = true; document.body.classList.remove('ac-on'); },
  back() { this.hush(); const v = this.view; if (!v || v.k === 'home') return this.close(); if (v.k === 'sem') return this.home(); if (v.k === 'final' || v.k === 'essay') return this.home(); if (v.k === 'week' || v.k === 'exam') return this.sem(v.n); this.home(); },
  page(crumb, html, view) {
    const el = this.el(); this.view = view; el.querySelector('.ac-crumb').textContent = crumb;
    const b = el.querySelector('.ac-body'); b.innerHTML = html; b.scrollTop = 0; return b;
  },

  // ---------------------------------------------------------------- inicio: planes y semestres
  home() {
    this.hush(); const A = ACADEMIA, e = this.esc;
    let h = '<div class="ac-hero"><div class="ac-eye">🎓 Academia</div><h1>Academia de Filosofía para Seres Humanos</h1><p>Un curso completo de filosofía en <b>8 semestres</b>, desde las tablillas de Sumer hasta hoy, con el Guía como profesor. Énfasis en la <b>metafísica</b> y la <b>escolástica</b>, y luego la modernidad y el pensamiento contemporáneo, desde el <b>realismo filosófico</b> de Aristóteles y Tomás de Aquino.</p></div>';
    if (!A.cobro) h += '<p class="ac-note">✨ <b>Acceso anticipado:</b> todo el programa está abierto mientras lo revisamos. Tu progreso queda guardado en este dispositivo.</p>';
    h += '<h3>Cómo funciona</h3><div class="ac-how"><div><b>🎧 Lección</b><small>El Guía explica el tema y lo profundiza con su voz.</small></div><div><b>📜 Lectura</b><small>Fragmentos de las fuentes, con su referencia.</small></div><div><b>📖 Fuente</b><small>Un texto primario largo con guía de lectura.</small></div><div><b>✅ Cuestionario</b><small>10 preguntas: apruebas con 8.</small></div><div><b>🖋️ Comentario</b><small>Comentario de texto guiado, con rúbrica.</small></div><div><b>⚖️ Caso</b><small>Un dilema actual para pensar.</small></div><div><b>✍️ Reflexión</b><small>Tu cuaderno de filosofía.</small></div><div><b>🌍 Mundo</b><small>Visita la época en el juego.</small></div><div><b>🏅 Examen</b><small>Al final del semestre: 70 % para aprobar.</small></div></div>';
    h += '<h3>Los 8 semestres</h3><div class="ac-sems">';
    for (const s of A.semestres) {
      const W = this.weeks(s.n), d = W ? this.nDone(s.n) : 0, ex = this.load().ex['s' + s.n];
      h += '<button class="ac-sem' + (W ? '' : ' soon') + '" data-n="' + s.n + '"><span class="ac-num">' + s.n + '</span><span class="ac-st"><b>' + e(s.t) + '</b><small>' + e(s.d) + '</small>' +
        (W ? '<span class="ac-bar"><i style="width:' + Math.round(d / W.length * 100) + '%"></i></span><em>' + (ex && ex.ok ? '🏅 Aprobado · ' : '') + d + ' de ' + W.length + ' semanas</em>' : '<em>Próximamente</em>') + '</span></button>';
    }
    const nx = A.semestres.filter((s) => (this.load().ex['s' + s.n] || {}).ok).length, fin = this.load().fin || {};
    h += '</div><h3>Certificado final</h3><div class="ac-exam' + (nx >= 8 ? '' : ' off') + '"><b>🎓 Certificado de finalización</b><small>Para obtenerlo: aprobar los exámenes de los 8 semestres (' + nx + '/8), el examen integral (' + (fin.ok ? '✓ aprobado' : '50 preguntas, 70 %') + ') y un ensayo final (' + (fin.essayOk ? '✓ entregado' : 'mínimo 1.500 palabras') + '). Lleva un código verificable.</small><div class="ac-row"><button class="ac-btn ac-essay">✍️ Ensayo final</button><button class="ac-btn pri ac-final"' + (nx >= 8 ? '' : ' disabled') + '>Examen integral</button></div></div>';
    h += '<h3>Planes</h3><div class="ac-plans">';
    for (const p of A.planes) h += '<div class="ac-plan' + (p.id === 'academia' ? ' best' : '') + '"><b>' + e(p.n) + '</b><span>' + e(p.p) + '</span><small>' + e(p.d) + '</small></div>';
    h += '</div><p class="ac-fine">' + e(A.aviso) + ' Los pagos se habilitarán pronto con Mercado Pago.</p>';
    const b = this.page('Academia', h, { k: 'home' });
    b.querySelector('.ac-final').addEventListener('click', () => { this.click(); this.finalExam(); });
    b.querySelector('.ac-essay').addEventListener('click', () => { this.click(); this.essay(); });
    b.querySelectorAll('.ac-sem').forEach((x) => x.addEventListener('click', () => { this.click(); const n = +x.dataset.n; if (this.weeks(n)) this.sem(n); else this.soon(x); }));
  },
  soon(x) { x.classList.add('shake'); setTimeout(() => x.classList.remove('shake'), 500); },

  // ---------------------------------------------------------------- semestre: lista de semanas
  sem(n) {
    this.hush(); const S = ACADEMIA.semestres[n - 1], W = this.weeks(n), e = this.esc, all = this.nDone(n) === W.length, ex = this.load().ex['s' + n];
    let h = '<div class="ac-hero sm"><div class="ac-eye">Semestre ' + n + '</div><h1>' + e(S.t) + '</h1><p>' + e(S.d) + '</p><span class="ac-bar big"><i style="width:' + Math.round(this.nDone(n) / W.length * 100) + '%"></i></span></div><div class="ac-weeks">';
    W.forEach((w, i) => {
      const p = this.load().w[w.id] || {}, lk = this.locked(i), ok = this.done(w);
      const marks = (p.lec ? '🎧' : '·') + (p.lect ? '📜' : '·') + (p.q != null || p.q10 != null ? (ok ? '✅' : '❌') : '·') + (p.ref ? '✍️' : '·');
      h += '<button class="ac-week' + (ok ? ' ok' : '') + (lk ? ' lock' : '') + '" data-i="' + i + '"><span class="ac-num">' + (ok ? '✓' : i + 1) + '</span><span class="ac-st"><b>' + e(w.t) + '</b><small>' + (lk ? '🔒 Con la suscripción Academia' : marks + (p.q10 != null ? ' · cuestionario ' + p.q10 + '/10' : p.q != null ? ' · cuestionario ' + p.q + '/5' : '')) + '</small></span></button>';
    });
    h += '</div><div class="ac-exam' + (all ? '' : ' off') + '"><b>🏅 Examen del semestre</b><small>' + (ex && ex.ok ? 'Aprobado con ' + ex.s + '/' + ex.n + '. Puedes descargar tu constancia o repetirlo.' : all ? '20 preguntas sobre todo el semestre. Apruebas con 14.' : 'Se abre al aprobar el cuestionario de las 10 semanas (' + this.nDone(n) + '/10).') + '</small><div class="ac-row">' +
      (all || (ex && ex.ok) ? '<button class="ac-btn pri ac-goexam">' + (ex && ex.ok ? 'Repetir examen' : 'Rendir examen') + '</button>' : '') + (ex && ex.ok ? '<button class="ac-btn ac-cert">Descargar constancia</button>' : '') + '</div></div>';
    const b = this.page('Academia › Semestre ' + n, h, { k: 'sem', n });
    b.querySelectorAll('.ac-week').forEach((x) => x.addEventListener('click', () => { this.click(); const i = +x.dataset.i; if (this.locked(i)) return this.paywall ? this.paywall(n, i) : this.home(); this.week(n, i); }));
    const ge = b.querySelector('.ac-goexam'); if (ge) ge.addEventListener('click', () => { this.click(); this.exam(n); });
    const gc = b.querySelector('.ac-cert'); if (gc) gc.addEventListener('click', () => this.cert(n));
  },

  // ---------------------------------------------------------------- semana
  week(n, i, tab) {
    if (!(this.ampOk && this.ampOk[n])) { this.page('Semestre ' + n + ' › Semana ' + (i + 1), '<p class="ac-tip">Cargando la semana…</p>', { k: 'week', n, i }); return this.ampLoad(n, () => { (this.ampOk = this.ampOk || {})[n] = 1; this.week(n, i, tab); }); }
    this.hush(); const w = this.weeks(n)[i], e = this.esc; this.hit('academia_semana_' + w.id);
    const X = this.amp(w.id);
    const tabs = [['lec', '🎧 Lección'], ...(ACADEMIA.did && ACADEMIA.did[w.id] ? [['rep', '🧠 Repaso']] : []), ['lect', '📜 Lectura'], ...(X ? [['fuente', '📖 Fuente']] : []), ['q', '✅ Cuestionario'], ...(X ? [['com', '🖋️ Comentario'], ['caso', '⚖️ Caso']] : []), ['ref', '✍️ Reflexión'], ['mundo', '🌍 Mundo']];
    let h = '<div class="ac-wh"><div class="ac-eye">Semestre ' + n + ' · Semana ' + (i + 1) + '</div><h2>' + e(w.t) + '</h2>' + (X && X.horas ? '<details class="ac-horas"><summary>⏱ Esta semana: unas ' + (Math.round(X.horas.reduce((a, b) => a + b[1], 0) / 6) / 10).toString().replace('.', this.EN ? '.' : ',') + ' horas de estudio</summary>' + X.horas.map(([t, m]) => '<span>' + e(t) + ' · ' + m + ' min</span>').join('') + '</details>' : '') + '</div><div class="ac-tabs">' + tabs.map(([k, t]) => '<button data-t="' + k + '">' + t + '</button>').join('') + '</div><div class="ac-pane"></div><div class="ac-nav"></div>';
    const b = this.page('Semestre ' + n + ' › Semana ' + (i + 1), h, { k: 'week', n, i });
    const show = (k) => { this.hush(); b.querySelectorAll('.ac-tabs button').forEach((x) => x.classList.toggle('on', x.dataset.t === k)); this[('t_' + k)](b.querySelector('.ac-pane'), w, n, i); };
    b.querySelectorAll('.ac-tabs button').forEach((x) => x.addEventListener('click', () => { this.click(); show(x.dataset.t); }));
    const nav = b.querySelector('.ac-nav'), W = this.weeks(n);
    if (i > 0) { const p = document.createElement('button'); p.className = 'ac-btn'; p.textContent = '‹ Semana ' + i; p.addEventListener('click', () => this.week(n, i - 1)); nav.appendChild(p); }
    if (i < W.length - 1 && !this.locked(i + 1)) { const p = document.createElement('button'); p.className = 'ac-btn'; p.textContent = 'Semana ' + (i + 2) + ' ›'; p.addEventListener('click', () => this.week(n, i + 1)); nav.appendChild(p); }
    show(tab || 'lec');
  },
  t_lec(p, w, n, i) {
    const e = this.esc, k = String(i + 1).padStart(2, '0'), X = this.amp(w.id), PR = (X && X.prof) || [], L = w.leccion.length, all = w.leccion.concat(PR);
    const T_PLAY = '▶ Escuchar al Guía', T_PP = '🎧 Escuchar la profundización', T_MUTE = 'Silenciar';
    // la lección suena al pulsar «Escuchar»; la profundización solo si el usuario la elige con su propio botón
    p.innerHTML = '<div class="ac-player"><button class="ac-btn pri ac-play">' + T_PLAY + '</button><button class="ac-btn ac-mute" aria-label="' + T_MUTE + '">' + (this.muted ? '🔇' : '🔊') + '</button><span class="ac-pinfo">' + L + ' partes · unos ' + Math.round(w.leccion.join(' ').split(/\s+/).length / 140) + ' minutos' + (!this.lecRec(w.id) ? ' · la lee la voz de tu dispositivo' : '') + '</span></div><div class="ac-text">' + all.map((t, j) => (j === L ? '<h3 class="ac-proh">📚 Profundización</h3><div class="ac-player ac-pplayer"><button class="ac-btn ac-pplay">' + T_PP + '</button><span class="ac-pinfo">' + PR.length + ' partes · unos ' + Math.round(PR.join(' ').split(/\s+/).length / 140) + ' minutos' + (!X.audio ? ' · la lee la voz de tu dispositivo' : '') + '</span></div>' : '') + '<p data-j="' + j + '">' + e(t) + '</p>').join('') + '</div><div class="ac-concepts"><b>Conceptos clave</b>' + w.conceptos.map((c) => '<span>' + e(c) + '</span>').join('') + '</div><div class="ac-row"><button class="ac-btn ac-readok">Marcar como leída</button><button class="ac-btn pri ac-tolect">Ir a la lectura ›</button></div>';
    const btn = p.querySelector('.ac-play'), pbtn = p.querySelector('.ac-pplay'), mbtn = p.querySelector('.ac-mute'), ps = p.querySelectorAll('.ac-text p');
    const mark = () => { this.wk(w.id).lec = 1; this.save(); };
    let end = L, cur = -1; // end: hasta dónde suena esta vez (la lección o la profundización)
    const labels = () => {
      const lecOn = end === L, on = this.playing || this.held;
      btn.textContent = lecOn && this.playing ? '❚❚ Pausa' : lecOn && this.held ? '▶ Continuar' : T_PLAY;
      if (pbtn) pbtn.textContent = !lecOn && this.playing ? '❚❚ Pausa' : !lecOn && this.held ? '▶ Continuar' : T_PP;
      mbtn.textContent = this.muted ? '🔇' : '🔊'; void on;
    };
    const play = (j) => {
      cur = j; ps.forEach((x) => x.classList.toggle('now', +x.dataset.j === j));
      if (j >= end) { ps.forEach((x) => x.classList.remove('now')); this.hush(); cur = -1; if (end === L) mark(); labels(); if (end === L && pbtn) { btn.textContent = '↺ Escuchar de nuevo'; pbtn.classList.add('pri'); } return; }
      try { ps[j].scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (er) { /* nada */ }
      if (j >= L ? !X.audio : !this.lecRec(w.id)) { this.speak(all[j], () => play(j + 1)); return labels(); }
      const L2 = this.EN ? 'en/' : '';
      this.sound(j < L ? 'audio/academia/' + L2 + 's' + n + '-' + k + '-' + (j + 1) + '.mp3' : 'audio/academia/amp/' + L2 + w.id + '-' + (j - L + 1) + '.mp3', () => play(j + 1), j); labels();
    };
    // un mismo botón empieza, pausa y continúa (el mp3 sigue desde el mismo segundo; la voz del dispositivo, desde el párrafo)
    const toggle = (from, to) => {
      this.click();
      const mine = end === to && cur >= from && cur < to;
      if (mine && this.playing) { if (this.a && !this.a.paused && this.a.src) { this.a.pause(); this.playing = false; this.held = true; } else { this.hush(); this.held = true; } return labels(); }
      if (mine && this.held) { this.held = false; if (this.a && this.a.paused && this.a.src && this.a.currentTime > 0 && !this.a.ended && this.a.onended) { this.playing = true; const pr = this.a.play(); if (pr && pr.catch) pr.catch(() => { this.playing = false; labels(); }); return labels(); } return play(cur); }
      this.hush(); end = to; play(from);
    };
    btn.addEventListener('click', () => toggle(0, L));
    // mandos para la pantalla de video (modo cine): pausar ahí mismo, saltar de parte, adelantar
    const seekIn = (frac) => { const a = this.a; if (!a || !a.src || !(frac > 0)) return; const f = () => { try { if (a.duration) a.currentTime = Math.min(a.duration - 0.2, frac * a.duration); } catch (er) { /* nada */ } }; if (a.readyState >= 1) f(); else a.addEventListener('loadedmetadata', f, { once: true }); };
    this.ctl = {
      id: w.id, L, n: all.length, hasProf: PR.length > 0,
      get cur() { return cur; }, get end() { return end; },
      toggle: () => (cur >= 0 ? toggle(end === L ? 0 : L, end) : toggle(0, L)),
      prof: () => { if (PR.length) toggle(L, all.length); },
      jump: (j, frac) => { j = Math.max(0, Math.min(all.length - 1, j)); this.click(); this.hush(); end = j < L ? L : all.length; play(j); seekIn(frac); },
      skip: (sec) => {
        const a = this.a, mp3 = a && a.src && /\.mp3/.test(a.src) && cur >= 0;
        if (mp3 && a.duration) { const t = a.currentTime + sec; if (t >= 0 && t < a.duration - 0.3) { a.currentTime = t; return; } }
        if (cur < 0) return; const j = cur + (sec > 0 ? 1 : (mp3 && a.currentTime > 3 ? 0 : -1)); if (j >= end) return; this.ctl.jump(Math.max(end === L ? 0 : L, j));
      },
    };
    if (pbtn) pbtn.addEventListener('click', () => toggle(L, all.length));
    mbtn.addEventListener('click', () => {
      this.click(); this.muted = !this.muted; try { localStorage.setItem('odisea-razon.acmute', this.muted ? '1' : ''); } catch (er) { /* nada */ }
      if (this.a) this.a.muted = this.muted;
      if (this.playing && cur >= 0 && (cur >= L ? !X.audio : !this.lecRec(w.id))) play(cur); // la voz del dispositivo se reinicia en silencio o con sonido
      labels();
    });
    ps.forEach((x) => x.addEventListener('click', () => { if (!this.playing) return; const j = +x.dataset.j; end = j < L ? L : all.length; play(j); }));
    p.querySelector('.ac-readok').addEventListener('click', (ev) => { mark(); ev.target.textContent = '✓ Leída'; });
    p.querySelector('.ac-tolect').addEventListener('click', () => { mark(); this.week(n, i, 'lect'); });
  },
  t_lect(p, w, n, i) {
    const e = this.esc, L = w.lectura;
    p.innerHTML = '<div class="ac-read">' + L.texto.map((t) => '<blockquote>' + e(t) + '</blockquote>').join('') + '<cite>' + e(L.fuente) + '</cite></div><p class="ac-tip">Lee despacio, dos veces. Subraya mentalmente la frase que te parezca más importante: la necesitarás en la reflexión.</p><div class="ac-row"><button class="ac-btn pri">' + (this.amp(w.id) ? 'Ir a la fuente completa ›' : 'Ir al cuestionario ›') + '</button></div>';
    this.wk(w.id).lect = 1; this.save();
    p.querySelector('.ac-btn').addEventListener('click', () => this.week(n, i, this.amp(w.id) ? 'fuente' : 'q'));
  },
  t_q(p, w, n, i) {
    const X = this.amp(w.id), need = this.need(w.id);
    this.quiz(p, X ? w.q.concat(X.q || []) : w.q, need, (s) => { const r = this.wk(w.id); if (X) r.q10 = Math.max(r.q10 || 0, s); else r.q = Math.max(r.q || 0, s); this.save(); this.hit('academia_q_' + w.id + '_' + s); if (s >= need) this.checkAch(); },
      (ok) => ok ? [[X ? 'Ir al comentario de texto ›' : 'Ir a la reflexión ›', () => this.week(n, i, X ? 'com' : 'ref')]] : [['Repasar la lección', () => this.week(n, i, 'lec')], ['Intentar de nuevo', () => this.week(n, i, 'q')]]);
  },
  t_fuente(p, w, n, i) {
    const e = this.esc, F = this.amp(w.id).fuente, words = F.partes.reduce((a, x) => a + x.p.join(' ').split(/\s+/).length, 0);
    p.innerHTML = '<div class="ac-src"><div class="ac-srch"><b>' + e(F.titulo) + '</b><span>' + e(F.ref) + ' · ' + words.toLocaleString('es') + ' palabras · unos ' + (Math.round(words / 45 / 5) * 5) + ' minutos de lectura atenta y anotada</span><small>' + e(F.nota) + '</small></div>' +
      '<div class="ac-guia"><b>🧭 Guía de lectura</b><p>Lee primero estas preguntas, luego el texto completo, y vuelve a ellas al terminar. Puedes responderlas por escrito en tu cuaderno.</p><ol>' + F.guia.map((g) => '<li>' + e(g) + '</li>').join('') + '</ol></div>' +
      F.partes.map((x) => '<h3>' + e(x.h) + '</h3>' + x.p.map((t) => '<p>' + e(t).replace(/\[(\d+[a-e])\]/g, '<sup>$1</sup>').replace(/^(SÓCRATES|GLAUCÓN)\. —/, '<b>$1.</b> —') + '</p>').join('')).join('') +
      '<cite>' + e(F.ref) + '</cite></div><div class="ac-row"><button class="ac-btn pri">Ir al cuestionario ›</button></div>';
    this.wk(w.id).fuente = 1; this.save();
    p.querySelector('.ac-row .ac-btn').addEventListener('click', () => this.week(n, i, 'q'));
  },
  writer(p, key, min, label, copyHead) {
    const r = this.wk(key.id), f = key.f;
    p.insertAdjacentHTML('beforeend', '<textarea class="ac-ta" rows="14" placeholder="' + label + ' Se guarda solo en este dispositivo."></textarea><div class="ac-row"><small class="ac-saved"></small><button class="ac-btn ac-copy">Copiar</button></div>');
    const ta = p.querySelector('textarea'), sv = p.querySelector('.ac-saved'); ta.value = r[f] || '';
    const cnt = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; sv.textContent = n + (min ? ' / ' + min : '') + ' palabras' + (n ? ' · guardado ✓' : '') + (min && n >= min ? ' · ¡extensión lograda!' : ''); if (min && n >= min && !r[f + 'Ok']) { r[f + 'Ok'] = 1; this.save(); this.hit('academia_' + f + '_' + key.id); } }; cnt();
    let t = 0; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { r[f] = ta.value; this.save(); cnt(); }, 400); });
    p.querySelector('.ac-copy').addEventListener('click', (ev) => { try { navigator.clipboard.writeText(copyHead + '\n\n' + ta.value); ev.target.textContent = '✓ Copiado'; } catch (er) { /* nada */ } });
  },
  t_com(p, w, n, i) {
    const e = this.esc, C = this.amp(w.id).com;
    p.innerHTML = '<div class="ac-com"><p class="ac-prompt">🖋️ Comentario de texto guiado</p><blockquote class="ac-pas">' + e(C.pasaje) + '<cite>' + e(C.ref) + '</cite></blockquote><p>' + e(C.consigna) + '</p>' +
      '<div class="ac-steps">' + C.pasos.map(([t, d]) => '<details><summary>' + e(t) + '</summary><p>' + e(d) + '</p></details>').join('') + '</div>' +
      '<details class="ac-rub"><summary>📋 Cómo se evalúa (rúbrica)</summary><table>' + C.rubrica.map(([t, d]) => '<tr><th>' + e(t) + '</th><td>' + e(d) + '</td></tr>').join('') + '</table><small>Usa la rúbrica para corregirte a ti mismo, o entrégalo a tu docente.</small></details></div>';
    this.writer(p, { id: w.id, f: 'com' }, C.min, 'Escribe aquí tu comentario de texto.', w.t + ' · Comentario de ' + C.ref);
  },
  t_caso(p, w) {
    const e = this.esc, K = this.amp(w.id).caso;
    p.innerHTML = '<div class="ac-caso"><p class="ac-prompt">⚖️ ' + e(K.t) + '</p>' + K.texto.map((t) => '<p>' + e(t) + '</p>').join('') + '<ol>' + K.preguntas.map((q) => '<li>' + e(q) + '</li>').join('') + '</ol><p class="ac-tip">Responde con argumentos: toma una posición, da razones, usa los conceptos de la semana y considera una objeción.</p></div>';
    this.writer(p, { id: w.id, f: 'caso' }, 0, 'Escribe aquí tus respuestas.', w.t + ' · Caso: ' + K.t);
  },
  t_ref(p, w) {
    const r = this.wk(w.id);
    p.innerHTML = '<p class="ac-prompt">' + this.esc(w.reflexion) + '</p><textarea class="ac-ta" rows="9" placeholder="Escribe aquí tu reflexión. Se guarda sola en este dispositivo."></textarea><div class="ac-row"><small class="ac-saved"></small><button class="ac-btn ac-copy">Copiar</button></div><p class="ac-tip">Una buena reflexión filosófica toma una posición, da al menos una razón y considera una objeción.</p>';
    const ta = p.querySelector('textarea'), sv = p.querySelector('.ac-saved'); ta.value = r.ref || '';
    const cnt = () => { const n = ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0; sv.textContent = n + ' palabras' + (n ? ' · guardado ✓' : ''); }; cnt();
    let t = 0; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { r.ref = ta.value; this.save(); cnt(); }, 400); });
    p.querySelector('.ac-copy').addEventListener('click', (ev) => { try { navigator.clipboard.writeText(w.t + '\n\n' + w.reflexion + '\n\n' + ta.value); ev.target.textContent = '✓ Copiado'; } catch (er) { /* nada */ } });
  },
  t_mundo(p, w) {
    const idx = ERAS.findIndex((x) => x.id === w.era), E = ERAS[idx];
    p.innerHTML = '<div class="ac-world"><div class="ac-wimg"></div><b></b><p>Recorre la época en el juego, conversa con sus pensadores y responde sus preguntas. Lo que aprendiste en la lección te servirá para ganar los duelos.</p><div class="ac-row"><button class="ac-btn pri">🌍 Viajar ahora</button></div><small>Puedes volver a la Academia desde el menú de pausa.</small></div>';
    p.querySelector('b').textContent = E ? (E.num ? E.num + ' · ' : '') + E.name : w.era;
    p.querySelector('.ac-btn').addEventListener('click', () => { if (idx < 0) return; this.hit('academia_mundo_' + w.era); this.close(); try { G.travelFrom = 'title'; G.explore = false; hideAll(); travelTo(idx); } catch (er) { /* nada */ } });
  },

  // ---------------------------------------------------------------- cuestionario (también el examen)
  quiz(p, Q, need, onEnd, after) {
    const qs = Q.map((q) => ({ q: q.q, e: q.e, ok: q.a[0], a: this.shuffle(q.a) })); let k = 0, s = 0;
    const one = () => {
      if (k >= qs.length) {
        const ok = s >= need; onEnd(s);
        p.innerHTML = '<div class="ac-res ' + (ok ? 'ok' : 'no') + '"><b>' + (ok ? '🎉 ¡Aprobado!' : 'Casi…') + '</b><span>' + s + ' de ' + qs.length + '</span><small>' + (ok ? 'Excelente trabajo.' : 'Necesitas ' + need + ' respuestas correctas. Repasa y vuelve a intentarlo.') + '</small><div class="ac-row"></div></div>';
        const row = p.querySelector('.ac-row'); for (const [t, f] of after(ok, s)) { const b = document.createElement('button'); b.className = 'ac-btn' + (row.children.length ? '' : ' pri'); b.textContent = t; b.addEventListener('click', () => { this.click(); f(); }); row.appendChild(b); }
        try { ok ? Audio.success && Audio.success() : Audio.fail && Audio.fail(); } catch (er) { /* nada */ }
        return;
      }
      const q = qs[k];
      p.innerHTML = '<div class="ac-qh"><span>Pregunta ' + (k + 1) + ' de ' + qs.length + '</span><span>' + s + ' ✓</span></div><div class="ac-qq"></div><div class="ac-qa"></div><div class="ac-qe" hidden></div>';
      p.querySelector('.ac-qq').textContent = q.q; const box = p.querySelector('.ac-qa');
      for (const t of q.a) {
        const b = document.createElement('button'); b.textContent = t; box.appendChild(b);
        b.addEventListener('click', () => {
          if (box.dataset.done) return; box.dataset.done = 1; const right = t === q.ok; if (right) s++;
          box.querySelectorAll('button').forEach((x) => { if (x.textContent === q.ok) x.classList.add('ok'); else if (x === b) x.classList.add('no'); });
          try { right ? Audio.correct && Audio.correct() : Audio.wrong && Audio.wrong(); } catch (er) { /* nada */ }
          const ex = p.querySelector('.ac-qe'); ex.hidden = false; ex.innerHTML = '<b>' + (right ? '✓ Correcto. ' : '✗ La respuesta es: ' + this.esc(q.ok) + '. ') + '</b>' + this.esc(q.e) + '<div class="ac-row"><button class="ac-btn pri">' + (k + 1 < qs.length ? 'Siguiente ›' : 'Ver resultado') + '</button></div>';
          ex.querySelector('button').addEventListener('click', () => { k++; one(); });
        });
      }
    };
    one();
  },
  exam(n) {
    this.hush(); const W = this.weeks(n), pool = [];
    for (const w of W) pool.push(...this.shuffle(w.q).slice(0, 1));
    const extra = this.shuffle(W.flatMap((w) => w.q).filter((q) => !pool.includes(q))).slice(0, 2);
    const Q = this.shuffle([...pool, ...extra, ...(ACADEMIA['s' + n + 'x'] || [])]).slice(0, 20);
    const b = this.page('Semestre ' + n + ' › Examen', '<div class="ac-wh"><div class="ac-eye">Examen del semestre ' + n + '</div><h2>' + this.esc(ACADEMIA.semestres[n - 1].t) + '</h2></div><div class="ac-pane"></div>', { k: 'exam', n });
    const need = Math.ceil(Q.length * 0.7); this.hit('academia_examen_' + n);
    this.quiz(b.querySelector('.ac-pane'), Q, need, (s) => {
      const ex = this.load().ex['s' + n] || {}; const ok = s >= need;
      if (ok && (!ex.ok || s > ex.s)) { this.load().ex['s' + n] = { ok: 1, s, n: Q.length, d: ex.d || Date.now() }; this.save(); }
      if (ok) { this.hit('academia_aprueba_' + n); try { achieve('semestre' + n); } catch (er) { /* nada */ } }
    }, (ok) => ok ? [['🏅 Descargar constancia', () => this.cert(n)], ['Volver al semestre', () => this.sem(n)]] : [['Volver al semestre', () => this.sem(n)], ['Intentar de nuevo', () => this.exam(n)]]);
  },
  finalExam() {
    this.hush(); const all = []; for (const s of ACADEMIA.semestres) { const W = this.weeks(s.n); if (!W) continue; all.push(...this.shuffle([...W.flatMap((w) => w.q), ...(ACADEMIA['s' + s.n + 'x'] || [])]).slice(0, 6)); }
    const Q = this.shuffle(all).slice(0, 50), need = Math.ceil(Q.length * 0.7);
    const b = this.page('Academia › Examen integral', '<div class="ac-wh"><div class="ac-eye">Examen integral</div><h2>Los 8 semestres</h2><p class="ac-tip">' + Q.length + ' preguntas de todo el programa. Apruebas con ' + need + '.</p></div><div class="ac-pane"></div>', { k: 'final' });
    this.hit('academia_integral');
    this.quiz(b.querySelector('.ac-pane'), Q, need, (s) => { const f = this.load().fin = this.load().fin || {}; if (s >= need && (!f.ok || s > f.s)) { f.ok = 1; f.s = s; f.n = Q.length; f.d = f.d || Date.now(); this.save(); this.hit('academia_integral_ok'); } if (s >= need) try { achieve('graduado'); } catch (er) { /* nada */ } },
      (ok) => ok ? [['✍️ Ir al ensayo final', () => this.essay()], ['Volver', () => this.home()]] : [['Volver', () => this.home()], ['Intentar de nuevo', () => this.finalExam()]]);
  },
  essay() {
    this.hush(); const f = this.load().fin = this.load().fin || {}, MIN = 1500;
    const temas = ['¿Por qué hay algo y no más bien nada? Recorre tres respuestas del programa y defiende la tuya.', '¿Es posible la metafísica después de Kant? Discute con al menos un autor medieval y uno contemporáneo.', 'Esencia y existencia: de Avicena y Tomás de Aquino a Heidegger y Zubiri.', 'El problema de los universales: ¿existen las naturalezas comunes o solo los nombres?', 'Tema libre, acordado con tu docente, que dialogue con al menos tres semestres del programa.'];
    const b = this.page('Academia › Ensayo final', '<div class="ac-wh"><div class="ac-eye">Ensayo final</div><h2>Tu ensayo filosófico</h2></div><p class="ac-tip">Elige un tema. Mínimo ' + MIN + ' palabras: plantea una tesis, argumenta con los autores estudiados (cita la fuente), considera objeciones y concluye. Se guarda solo en este dispositivo.</p><div class="ac-temas">' + temas.map((t, i) => '<label><input type="radio" name="actema" value="' + i + '"> ' + this.esc(t) + '</label>').join('') + '</div><textarea class="ac-ta" rows="16" placeholder="Escribe aquí tu ensayo…"></textarea><div class="ac-row"><small class="ac-saved"></small><button class="ac-btn ac-copy">Copiar</button><button class="ac-btn pri ac-send">Entregar</button></div><p class="ac-fine">Al aprobar el examen integral y entregar el ensayo, descargas gratis tu certificado de finalización (' + ACADEMIA.ficha.horas + ' horas) con código verificable.</p>', { k: 'essay' });
    const ta = b.querySelector('textarea'), sv = b.querySelector('.ac-saved'); ta.value = f.essay || '';
    if (f.tema != null) { const r = b.querySelector('input[value="' + f.tema + '"]'); if (r) r.checked = true; }
    b.querySelectorAll('input[name=actema]').forEach((r) => r.addEventListener('change', () => { f.tema = +r.value; this.save(); }));
    const words = () => (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0);
    const cnt = () => { const n = words(); sv.textContent = n + ' / ' + MIN + ' palabras' + (f.essayOk ? ' · ✓ entregado' : ''); }; cnt();
    let t = 0; ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { f.essay = ta.value; this.save(); cnt(); }, 400); });
    b.querySelector('.ac-copy').addEventListener('click', (ev) => { try { navigator.clipboard.writeText(ta.value); ev.target.textContent = '✓ Copiado'; } catch (er) { /* nada */ } });
    b.querySelector('.ac-send').addEventListener('click', (ev) => {
      f.essay = ta.value; if (f.tema == null) { sv.textContent = 'Elige un tema primero.'; return; } if (words() < MIN) { sv.textContent = 'Te faltan ' + (MIN - words()) + ' palabras.'; return; }
      f.essayOk = 1; f.essayD = Date.now(); this.save(); this.hit('academia_ensayo'); cnt(); ev.target.textContent = '✓ Entregado';
    });
  },
  checkAch() { if (this.nDone(1) >= 1) try { achieve('academico'); } catch (e) { /* nada */ } },

  // ---------------------------------------------------------------- constancia del semestre (gratis)
  code(n, name, d) { let h = 2166136261; for (const c of n + '|' + name + '|' + d) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return 'OR-S' + n + '-' + (h >>> 0).toString(36).toUpperCase().padStart(7, '0'); },
  cert(n) {
    const st = this.load(), ex = st.ex['s' + n]; if (!ex) return;
    let name = st.name || ''; name = (prompt('¿Qué nombre quieres que aparezca en la constancia?', name) || '').trim().slice(0, 48); if (!name) return; st.name = name; this.save();
    const S = ACADEMIA.semestres[n - 1], d = new Date(ex.d), fecha = d.toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }), code = this.code(n, name, ex.d);
    const c = document.createElement('canvas'); c.width = 1600; c.height = 1130; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1600, 1130); bg.addColorStop(0, '#fbf3df'); bg.addColorStop(1, '#efdfb8'); g.fillStyle = bg; g.fillRect(0, 0, 1600, 1130);
    g.strokeStyle = '#8a6420'; g.lineWidth = 10; g.strokeRect(40, 40, 1520, 1050); g.lineWidth = 2; g.strokeRect(62, 62, 1476, 1006);
    g.textAlign = 'center'; g.fillStyle = '#6a4a14'; g.font = '600 34px Georgia'; g.fillText('ACADEMIA DE FILOSOFÍA PARA SERES HUMANOS', 800, 170);
    g.font = '28px Georgia'; g.fillText('Odisea de la Razón', 800, 215);
    g.fillStyle = '#2b1d08'; g.font = 'italic 64px Georgia'; g.fillText('Constancia de semestre aprobado', 800, 330);
    g.font = '30px Georgia'; g.fillStyle = '#4a3512'; g.fillText('Se deja constancia de que', 800, 420);
    g.font = 'bold 76px Georgia'; g.fillStyle = '#1d1405'; g.fillText(name, 800, 520);
    g.strokeStyle = '#b08a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(380, 550); g.lineTo(1220, 550); g.stroke();
    g.font = '32px Georgia'; g.fillStyle = '#4a3512'; g.fillText('aprobó el Semestre ' + n + ' del programa de filosofía:', 800, 625);
    g.font = 'italic bold 50px Georgia'; g.fillStyle = '#6a4a14'; g.fillText('«' + S.t + '»', 800, 700);
    g.font = '28px Georgia'; g.fillStyle = '#4a3512'; g.fillText('10 semanas de estudio y examen final aprobado con ' + ex.s + ' de ' + ex.n + ' respuestas correctas.', 800, 770);
    g.fillText(fecha, 800, 820);
    g.font = '64px serif'; g.fillText('🏅', 800, 925);
    g.font = '22px Georgia'; g.fillStyle = '#7a6236'; g.fillText('Código ' + code + ' · Constancia de estudio libre; no es un título académico.', 800, 1010);
    g.font = 'italic 26px Georgia'; g.textAlign = 'left'; g.fillText('El Guía', 180, 950); g.textAlign = 'right'; g.fillText('filosofiaparasereshumanos', 1420, 950);
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'constancia-semestre-' + n + '.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }, 'image/png');
    this.hit('academia_constancia_' + n);
  },

  // ---------------------------------------------------------------- audio
  sound(src, cb) {
    let a = this.a; if (!a) { a = this.a = document.createElement('audio'); a.preload = 'auto'; }
    a.onended = () => { this.miss = 0; cb && cb(); }; a.onerror = () => { if (!this.playing) return; this.miss = (this.miss || 0) + 1; if (this.miss < 3 && cb) return cb(); this.miss = 0; this.playing = false; const b = document.querySelector('#ac .ac-play'); if (b) b.textContent = '▶ Escuchar al Guía'; const pi = document.querySelector('#ac .ac-pinfo'); if (pi) pi.textContent = 'La narración de esta semana estará disponible pronto; mientras tanto, puedes leer la lección.'; };
    a.muted = !!this.muted; this.held = false;
    a.src = src; a.currentTime = 0; this.playing = true; const p = a.play(); if (p && p.catch) p.catch(() => { this.playing = false; });
  },
  // voz del dispositivo (gratis) para la profundización sin grabación
  voice() {
    const S = window.speechSynthesis; if (!S) return null; const V = S.getVoices().filter((v) => /^es/i.test(v.lang)); if (!V.length) return null;
    const score = (v) => (/natural|neural|online|premium|enhanced/i.test(v.name) ? 8 : 0) + (/google|microsoft|apple|siri|paulina|monica|jorge|diego|juan/i.test(v.name) ? 4 : 0) + (/es[-_](MX|US|419|CL|AR|CO)/i.test(v.lang) ? 2 : /es[-_]ES/i.test(v.lang) ? 1 : 0);
    return V.sort((a, b) => score(b) - score(a))[0];
  },
  speak(text, cb) {
    const S = window.speechSynthesis; if (!S) { this.playing = false; return; }
    this.hush(); this.playing = true; const tok = this.tok = (this.tok || 0) + 1, v = this.voice();
    const parts = text.match(/[^.!?;:]+[.!?;:»]*\s*/g) || [text]; let i = 0;
    const next = () => {
      if (tok !== this.tok || !this.playing) return; if (i >= parts.length) return cb && cb();
      const u = new SpeechSynthesisUtterance(parts[i++].trim()); u.lang = v ? v.lang : 'es-ES'; if (v) u.voice = v; u.rate = 0.95; u.volume = this.muted ? 0 : 1;
      u.onend = next; u.onerror = (ev) => { if (ev && ev.error === 'interrupted') return; next(); }; S.speak(u);
    };
    if (!S.getVoices().length && 'onvoiceschanged' in S) { let done = 0; const go = () => { if (done++) return; next(); }; S.onvoiceschanged = go; setTimeout(go, 700); } else next();
  },
  hush() { this.playing = false; this.held = false; this.tok = (this.tok || 0) + 1; try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) { /* nada */ } const a = this.a; if (a) try { a.onended = null; a.pause(); } catch (e) { /* nada */ } },

  // ---------------------------------------------------------------- entradas: portada y pausa
  card() {
    const play = document.getElementById('b-play'); if (!play) return; const ex = document.getElementById('ac-hero'); if (ex) { const cn = document.getElementById('b-continue'), ref = cn && cn.previousElementSibling === play ? cn : play; if (ref.nextElementSibling !== ex) ref.after(ex); return; }
    const c = document.createElement('button'); c.id = 'ac-hero'; c.setAttribute('aria-label', 'Curso de Filosofía');
    c.innerHTML = '<span class="ah-img"></span><span class="ah-shade"></span><span class="ah-motes">' + '<i></i>'.repeat(14) + '</span><span class="ah-shine"></span>' +
      '<span class="ah-badge">✨ NUEVO</span><span class="ah-body"><span class="ah-cap">🎓</span><span class="ah-eye">Académico · 8 semestres · 80 lecciones</span><strong class="ah-t">Curso de Filosofía</strong>' +
      '<span class="ah-go">Empezar el curso <b>›</b></span></span>';
    c.addEventListener('click', () => { this.click(); this.hit('academia_portada'); this.open(); });
    const cont = document.getElementById('b-continue'); (cont && !cont.hidden && cont.previousElementSibling === play ? cont : play).after(c);
  },
  pause() {
    if (document.getElementById('b-pacad')) return; const ref = document.getElementById('b-pcodex'); if (!ref) return;
    const b = document.createElement('button'); b.className = 'btn'; b.id = 'b-pacad'; b.textContent = '🎓 Academia'; b.addEventListener('click', () => this.open()); ref.after(b);
  },
  boot() {
    const q = new URLSearchParams(location.search); if (q.get('academia') === null && !/academia/.test(location.hash)) return;
    setTimeout(() => this.open(), 900);
  },
};
ACH.push({ id: 'academico', i: '📚', n: 'Estudiante de la Academia', d: 'Aprueba tu primer cuestionario en la Academia de Filosofía.' });
for (const S of ACADEMIA.semestres) ACH.push({ id: 'semestre' + S.n, i: '🏅', n: 'Semestre ' + S.n + ' aprobado', d: 'Aprueba el examen del semestre «' + S.t + '».' });
ACH.push({ id: 'graduado', i: '🎓', n: 'Graduado de la Academia', d: 'Aprueba el examen integral de los 8 semestres.' });
{
  if (typeof Track !== 'undefined') { const tu0 = Track.update.bind(Track); Track.update = function () { tu0(); if (!Academia.playing) return; try { if (this.gain) this.gain.gain.value *= 0.12; else if (this.el) this.el.volume *= 0.12; } catch (e) { /* nada */ } }; }
  const css = document.createElement('style'); css.textContent = `
#ac{position:fixed;inset:0;z-index:9000;background:rgba(8,6,3,.82);backdrop-filter:blur(6px);display:grid;place-items:center;padding:12px;font-family:var(--body,Georgia,serif);color:#f6ead2}
#ac[hidden]{display:none}
#ac .ac-box{width:min(860px,100%);height:min(94vh,100%);display:flex;flex-direction:column;border-radius:16px;border:1px solid rgba(216,178,90,.55);background:linear-gradient(170deg,#2a1d0c,#140e06 70%);box-shadow:0 20px 60px rgba(0,0,0,.6);overflow:hidden}
#ac .ac-top{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid rgba(216,178,90,.25);background:rgba(0,0,0,.25)}
#ac .ac-top button{font:inherit;font-size:1.3rem;width:40px;height:40px;border-radius:10px;border:1px solid rgba(216,178,90,.4);background:rgba(0,0,0,.3);color:#f6ead2;cursor:pointer;flex:none}
#ac .ac-crumb{flex:1;min-width:0;font-size:.88rem;color:#d9c49a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#ac .ac-body{flex:1;overflow-y:auto;padding:18px 20px 30px;-webkit-overflow-scrolling:touch}
#ac h1{font-family:var(--display,Georgia);font-size:clamp(1.4rem,4.4vw,2.1rem);margin:.2em 0 .3em;color:#ffe6a8;line-height:1.15}
#ac h2{font-family:var(--display,Georgia);font-size:clamp(1.2rem,3.6vw,1.6rem);margin:.15em 0 .4em;color:#ffe6a8;line-height:1.2}
#ac h3{margin:1.4em 0 .6em;color:#e9bb5c;font-size:1.05rem;letter-spacing:.04em;text-transform:uppercase}
#ac p{line-height:1.6}
#ac .ac-eye{color:#e9bb5c;font-size:.8rem;letter-spacing:.12em;text-transform:uppercase}
#ac .ac-hero{padding:16px;border-radius:14px;background:radial-gradient(circle at 15% 0,rgba(233,187,92,.22),transparent 60%),rgba(0,0,0,.2);border:1px solid rgba(216,178,90,.25)}
#ac .ac-note{padding:10px 12px;border-radius:10px;background:rgba(60,140,90,.18);border:1px solid rgba(80,190,120,.4);font-size:.92rem}
#ac .ac-how{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
#ac .ac-how div{padding:10px;border-radius:10px;background:rgba(255,255,255,.05);display:flex;flex-direction:column;gap:3px}#ac .ac-how small{color:#cdb98f;font-size:.8rem}
#ac .ac-sems,#ac .ac-weeks{display:flex;flex-direction:column;gap:8px}
#ac .ac-sem,#ac .ac-week{display:flex;gap:12px;align-items:flex-start;text-align:left;font:inherit;color:inherit;padding:12px;border-radius:12px;border:1px solid rgba(216,178,90,.35);background:rgba(0,0,0,.25);cursor:pointer;width:100%;box-sizing:border-box}
#ac .ac-sem:hover,#ac .ac-week:hover{border-color:#e9bb5c;background:rgba(233,187,92,.1)}
#ac .ac-sem.soon{opacity:.6}#ac .ac-week.ok{border-color:rgba(80,190,120,.6)}#ac .ac-week.lock{opacity:.55}
#ac .ac-num{flex:none;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:#e9bb5c;color:#2a1d0c;font-weight:bold;font-size:1.05rem}
#ac .ac-week.ok .ac-num{background:#3ccf7a}
#ac .ac-st{display:flex;flex-direction:column;gap:3px;min-width:0;flex:1}#ac .ac-st small{color:#cdb98f;font-size:.84rem;line-height:1.4}#ac .ac-st em{font-size:.78rem;color:#e9bb5c;font-style:normal}
#ac .ac-bar{display:block;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:4px}#ac .ac-bar i{display:block;height:100%;background:linear-gradient(90deg,#e9bb5c,#3ccf7a)}#ac .ac-bar.big{height:9px;margin-top:10px}
#ac .ac-plans{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
#ac .ac-plan{padding:12px;border-radius:12px;border:1px solid rgba(216,178,90,.35);background:rgba(0,0,0,.25);display:flex;flex-direction:column;gap:4px}
#ac .ac-plan.best{border-color:#e9bb5c;background:rgba(233,187,92,.12)}#ac .ac-plan span{color:#ffe6a8;font-weight:bold}#ac .ac-plan small{color:#cdb98f;font-size:.82rem;line-height:1.4}
#ac .ac-temas{display:flex;flex-direction:column;gap:6px;margin:10px 0}#ac .ac-temas label{display:flex;gap:8px;align-items:flex-start;padding:8px 10px;border-radius:8px;background:rgba(255,255,255,.05);cursor:pointer;line-height:1.4;font-size:.92rem}#ac .ac-btn[disabled]{opacity:.45;cursor:default}
#ac .ac-fine{font-size:.78rem;color:#a99673;margin-top:14px}
#ac .ac-exam{margin-top:16px;padding:14px;border-radius:12px;border:1px solid #e9bb5c;background:rgba(233,187,92,.12);display:flex;flex-direction:column;gap:6px}#ac .ac-exam.off{opacity:.65;border-color:rgba(216,178,90,.35)}#ac .ac-exam small{color:#d9c49a}
#ac .ac-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:flex-end;margin-top:12px}
#ac .ac-btn{font:inherit;font-size:.92rem;padding:10px 14px;border-radius:10px;border:1px solid rgba(216,178,90,.55);background:rgba(0,0,0,.3);color:#f6ead2;cursor:pointer}
#ac .ac-btn.pri{background:linear-gradient(180deg,#e9bb5c,#b8862e);color:#2a1d0c;font-weight:bold;border-color:#ffd98a}
#ac .ac-tabs{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px;margin:6px 0 12px;scrollbar-width:none}
#ac .ac-tabs button{flex:none;font:inherit;font-size:.86rem;padding:8px 11px;border-radius:999px;border:1px solid rgba(216,178,90,.4);background:rgba(0,0,0,.25);color:#f6ead2;cursor:pointer}#ac .ac-tabs button.on{background:#e9bb5c;color:#2a1d0c;font-weight:bold}
#ac .ac-player{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:10px}#ac .ac-pinfo{font-size:.84rem;color:#cdb98f}
#ac .ac-text p{padding:6px 10px;border-left:3px solid transparent;border-radius:6px;transition:background .3s}#ac .ac-text p.now{background:rgba(233,187,92,.13);border-left-color:#e9bb5c}
#ac .ac-concepts{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}#ac .ac-concepts span{padding:4px 10px;border-radius:999px;background:rgba(233,187,92,.16);border:1px solid rgba(233,187,92,.4);font-size:.84rem}
#ac .ac-horas{margin-top:8px;font-size:.86rem;color:#d9c79c}#ac .ac-horas summary{cursor:pointer}#ac .ac-horas span{display:inline-block;margin:6px 6px 0 0;padding:3px 9px;border-radius:999px;background:rgba(233,187,92,.12);border:1px solid rgba(233,187,92,.3)}
#ac .ac-pplayer{margin:0 0 12px}#ac .ac-mute{min-width:44px;padding-left:10px;padding-right:10px}#ac .ac-proh{margin:22px 0 10px;color:#e9bb5c;font-size:1.05rem;border-top:1px solid rgba(233,187,92,.35);padding-top:14px}
#ac .ac-src{line-height:1.7}#ac .ac-srch{display:flex;flex-direction:column;gap:4px;margin-bottom:12px}#ac .ac-srch b{font-size:1.2rem;color:#f3d48c}#ac .ac-srch span{font-size:.86rem;color:#cdb98f}#ac .ac-srch small{font-size:.8rem;color:#b9a679;font-style:italic}
#ac .ac-src h3{margin:20px 0 8px;color:#e9bb5c;font-size:1rem}#ac .ac-src p{margin:0 0 9px}#ac .ac-src sup{color:#e9bb5c;font-size:.7rem;margin-right:3px}#ac .ac-src cite{display:block;font-size:.84rem;color:#cdb98f;text-align:right;margin-top:10px}
#ac .ac-guia,#ac .ac-rub,#ac .ac-caso{padding:12px 16px;border-radius:12px;background:rgba(255,240,200,.06);border:1px solid rgba(233,187,92,.3);margin:10px 0}#ac .ac-guia ol,#ac .ac-caso ol{padding-left:20px;margin:6px 0}#ac .ac-guia li,#ac .ac-caso li{margin:5px 0}
#ac .ac-pas{margin:10px 0;padding:12px 16px;border-left:4px solid #e9bb5c;background:rgba(255,240,200,.07);border-radius:0 10px 10px 0;font-style:italic;line-height:1.65}#ac .ac-pas cite{display:block;font-style:normal;font-size:.84rem;color:#cdb98f;text-align:right;margin-top:6px}
#ac .ac-steps details{margin:6px 0;padding:8px 12px;border-radius:10px;background:rgba(255,255,255,.04);border:1px solid rgba(233,187,92,.22)}#ac .ac-steps summary,#ac .ac-rub summary{cursor:pointer;font-weight:600}#ac .ac-steps p{margin:6px 0 0}
#ac .ac-rub table{width:100%;border-collapse:collapse;margin:8px 0;font-size:.88rem}#ac .ac-rub th{text-align:left;padding:5px 8px 5px 0;color:#f3d48c;vertical-align:top;white-space:nowrap}#ac .ac-rub td{padding:5px 0}
#ac .ac-read blockquote{margin:0 0 12px;padding:12px 16px;border-left:4px solid #e9bb5c;background:rgba(255,240,200,.07);border-radius:0 10px 10px 0;font-style:italic;line-height:1.65}
#ac .ac-read cite{display:block;font-size:.84rem;color:#cdb98f;text-align:right}
#ac .ac-tip{font-size:.85rem;color:#cdb98f}
#ac .ac-qh{display:flex;justify-content:space-between;font-size:.84rem;color:#cdb98f}#ac .ac-qq{font-size:1.15rem;margin:10px 0 12px;line-height:1.45;color:#fff4dc}
#ac .ac-qa{display:flex;flex-direction:column;gap:8px}#ac .ac-qa button{font:inherit;text-align:left;padding:12px 14px;border-radius:10px;border:1px solid rgba(216,178,90,.4);background:rgba(0,0,0,.3);color:#f6ead2;cursor:pointer;line-height:1.35}
#ac .ac-qa button.ok{background:rgba(60,207,122,.25);border-color:#3ccf7a}#ac .ac-qa button.no{background:rgba(220,70,60,.25);border-color:#e05a4a}
#ac .ac-qe{margin-top:12px;padding:12px;border-radius:10px;background:rgba(255,255,255,.06);line-height:1.5}
#ac .ac-res{text-align:center;padding:24px 10px;display:flex;flex-direction:column;gap:6px;align-items:center}#ac .ac-res b{font-size:1.6rem;color:#ffe6a8}#ac .ac-res span{font-size:2.4rem;font-weight:bold}#ac .ac-res.ok span{color:#3ccf7a}#ac .ac-res.no span{color:#e9bb5c}#ac .ac-res .ac-row{justify-content:center}
#ac .ac-prompt{font-size:1.05rem;padding:12px;border-radius:10px;background:rgba(233,187,92,.1);border:1px solid rgba(233,187,92,.35)}
#ac .ac-ta{width:100%;box-sizing:border-box;font:inherit;font-size:1rem;line-height:1.55;padding:12px;border-radius:10px;border:1px solid rgba(216,178,90,.45);background:rgba(0,0,0,.35);color:#fff4dc;resize:vertical}
#ac .ac-saved{flex:1;font-size:.82rem;color:#cdb98f}
#ac .ac-world{text-align:center;padding:10px}#ac .ac-world>b{font-size:1.3rem;color:#ffe6a8}#ac .ac-world .ac-row{justify-content:center}#ac .ac-world small{color:#a99673}
#ac .ac-nav{display:flex;justify-content:space-between;gap:8px;margin-top:22px;padding-top:12px;border-top:1px solid rgba(216,178,90,.2)}
#ac .shake{animation:acsh .4s}@keyframes acsh{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
#ac-hero{position:relative;display:block;width:min(440px,100%);height:236px;margin:12px auto 6px;padding:0;border:0;border-radius:18px;overflow:hidden;cursor:pointer;text-align:left;color:#fff4dc;font-family:var(--body,Georgia);isolation:isolate;box-sizing:border-box;box-shadow:0 0 0 2px #e9bb5c,0 0 26px rgba(233,187,92,.55),0 14px 30px rgba(0,0,0,.5);animation:ahglow 2.6s ease-in-out infinite}
#ac-hero .ah-img{position:absolute;inset:-6%;background:url(img/academia.jpg) center 40%/cover;animation:ahkb 16s ease-in-out infinite alternate;z-index:-3}
#ac-hero .ah-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,6,2,.05) 0%,rgba(10,6,2,.35) 40%,rgba(10,6,2,.92) 100%);z-index:-2}
#ac-hero .ah-shine{position:absolute;top:0;left:-60%;width:45%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,236,170,.45),transparent);transform:skewX(-18deg);animation:ahshine 3.8s ease-in-out infinite;z-index:-1;pointer-events:none}
#ac-hero .ah-motes i{position:absolute;bottom:-6px;width:4px;height:4px;border-radius:50%;background:#ffd98a;box-shadow:0 0 8px #ffd98a;opacity:0;animation:ahmote 6s linear infinite;z-index:-1}
#ac-hero .ah-motes i:nth-child(1){left:4%;animation-delay:0.0s;animation-duration:5.0s}#ac-hero .ah-motes i:nth-child(2){left:11%;animation-delay:0.4s;animation-duration:6.0s}#ac-hero .ah-motes i:nth-child(3){left:18%;animation-delay:0.9s;animation-duration:7.0s}#ac-hero .ah-motes i:nth-child(4){left:25%;animation-delay:1.3s;animation-duration:8.0s}#ac-hero .ah-motes i:nth-child(5){left:32%;animation-delay:1.7s;animation-duration:5.0s}#ac-hero .ah-motes i:nth-child(6){left:39%;animation-delay:2.1s;animation-duration:6.0s}#ac-hero .ah-motes i:nth-child(7){left:46%;animation-delay:2.6s;animation-duration:7.0s}#ac-hero .ah-motes i:nth-child(8){left:53%;animation-delay:3.0s;animation-duration:8.0s}#ac-hero .ah-motes i:nth-child(9){left:60%;animation-delay:3.4s;animation-duration:5.0s}#ac-hero .ah-motes i:nth-child(10){left:67%;animation-delay:3.9s;animation-duration:6.0s}#ac-hero .ah-motes i:nth-child(11){left:74%;animation-delay:4.3s;animation-duration:7.0s}#ac-hero .ah-motes i:nth-child(12){left:81%;animation-delay:4.7s;animation-duration:8.0s}#ac-hero .ah-motes i:nth-child(13){left:88%;animation-delay:5.2s;animation-duration:5.0s}#ac-hero .ah-motes i:nth-child(14){left:95%;animation-delay:5.6s;animation-duration:6.0s}
#ac-hero .ah-badge{position:absolute;top:12px;right:12px;padding:5px 10px;border-radius:999px;background:linear-gradient(180deg,#ff5a5a,#c81e3c);color:#fff;font:bold .74rem/1 var(--body,Georgia);letter-spacing:.08em;box-shadow:0 0 14px rgba(255,80,80,.8);animation:ahpulse 1.4s ease-in-out infinite}
#ac-hero .ah-body{position:absolute;left:0;right:0;bottom:0;padding:14px 16px 14px;display:flex;flex-direction:column;gap:3px}
#ac-hero .ah-cap{position:absolute;top:-30px;left:14px;font-size:2.4rem;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6));animation:ahfloat 3s ease-in-out infinite}
#ac-hero .ah-eye{font:600 .78rem/1 var(--body,Georgia);letter-spacing:.2em;text-transform:uppercase;color:#ffd98a}
#ac-hero .ah-t{font-family:var(--display,Georgia);font-size:2.5rem;line-height:1;letter-spacing:.02em;text-transform:uppercase;margin-bottom:46px;color:#fff;text-shadow:0 2px 12px rgba(0,0,0,.8),0 0 20px rgba(233,187,92,.5)}
#ac-hero .ah-s{font-size:.86rem;color:#f1dfb8;text-shadow:0 1px 4px #000}
#ac-hero .ah-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}#ac-hero .ah-chips em{font-style:normal;font-size:.72rem;padding:3px 8px;border-radius:999px;background:rgba(233,187,92,.22);border:1px solid rgba(255,217,138,.6)}
#ac-hero .ah-go{position:absolute;right:14px;bottom:14px;padding:9px 14px;border-radius:12px;background:linear-gradient(180deg,#ffe08a,#d39b35);color:#2a1d0c;font-weight:bold;font-size:.9rem;box-shadow:0 4px 14px rgba(0,0,0,.5)}#ac-hero .ah-go b{display:inline-block;animation:ahnudge 1.2s ease-in-out infinite}
#ac-hero:hover .ah-img{animation-duration:6s}#ac-hero:active{transform:scale(.985)}
@keyframes ahglow{50%{box-shadow:0 0 0 2px #ffe08a,0 0 42px rgba(255,210,120,.85),0 14px 30px rgba(0,0,0,.5)}}
@keyframes ahkb{from{transform:scale(1) translate(0,0)}to{transform:scale(1.12) translate(-2%,-2%)}}
@keyframes ahshine{0%{left:-60%}55%,100%{left:130%}}
@keyframes ahmote{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-240px);opacity:0}}
@keyframes ahpulse{50%{transform:scale(1.08)}}@keyframes ahfloat{50%{transform:translateY(-6px) rotate(-6deg)}}@keyframes ahnudge{50%{transform:translateX(4px)}}
@media (max-width:420px){#ac-hero{height:224px}#ac-hero .ah-t{font-size:2.15rem}#ac-hero .ah-cap{top:-26px;font-size:2rem}}
@media (prefers-reduced-motion:reduce){#ac-hero,#ac-hero *{animation:none!important}}
body.ac-on #guia,body.ac-on .gpop{display:none!important}
@media (max-width:520px){#ac{padding:0}#ac .ac-box{height:100%;border-radius:0}#ac .ac-body{padding:14px 14px 28px}#ac-card small{font-size:.72rem}}`;
  document.head.appendChild(css);
  setTimeout(() => Academia.boot(), 700); setTimeout(() => { Academia.card(); Academia.pause(); }, 400); setInterval(() => { Academia.card(); Academia.pause(); }, 3000);
}
if (/debug/.test(location.hash)) { window.Academia = Academia; window.ACADEMIA = ACADEMIA; }

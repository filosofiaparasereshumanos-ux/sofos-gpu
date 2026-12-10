// ============================================================================
//  DUELO AL ATARDECER: dos jugadores, uno en cada orilla de la calle de un pueblo
//  del Oeste. Suena el reloj, sale una pregunta al medio y quien responde bien
//  primero «dispara» y gana la ronda. De 6 a 12 preguntas, con muerte súbita si
//  hay empate.
//  · En vivo contra un amigo: se crea un duelo con un código y un enlace para
//    mandar por WhatsApp; los mensajes viajan por Supabase Realtime (como el modo
//    aula) y no se guardan. Quien crea el duelo hace de juez: reparte las
//    preguntas y decide quién disparó primero, midiendo en cada celular el tiempo
//    desde que apareció la pregunta (así no gana quien tiene mejor internet).
//  · Contra el Forastero, un pistolero de la máquina con tres dificultades.
// ============================================================================
const OE_EN = document.documentElement.lang === 'en';
const Oeste = {
  T: OE_EN ? {
    title: 'Showdown at Sunset', sub: 'Two gunslingers, one question. Whoever answers right first wins the round.',
    name: 'Your gunslinger name', who: 'Your gunslinger', rounds: 'Questions', topic: 'Topic', all: 'The whole odyssey (mixed)',
    live: '🤠 Challenge a friend live', liveS: 'You get a link to send on WhatsApp', code: 'I have a code', join: 'Join', bot: '🌵 Practice against the Stranger', botS: 'A machine gunslinger, always ready',
    dif: { novato: 'Rookie', pistolero: 'Gunslinger', leyenda: 'Legend' }, how: 'How to play: the clock strikes, the question appears in the middle of the street and four answers. The first to answer correctly fires and wins the round. If you get it wrong, your revolver jams for that round.',
    wait: 'Waiting for your rival…', waitS: 'Send this link. When your friend opens it, the duel begins.', wa: 'Send on WhatsApp', copy: 'Copy link', copied: 'Link copied', share: 'Share', cancel: 'Cancel',
    invite: (n, k, t) => `🤠 ${n ? n + ' challenges' : 'I challenge'} you to a philosophy duel at sunset: ${k} questions about ${t}. Whoever answers right first wins. Accept here:`,
    connecting: 'Riding into town…', joinT: (n, k, t) => `${n} challenges you to a duel: ${k} questions · ${t}`, accept: 'Accept the duel', full: 'That duel already started, or no one is waiting there.', offline: 'Live duels need an internet connection. You can practice against the Stranger.',
    vs: 'VS', round: (i, n) => `Round ${i} of ${n}`, sudden: 'Sudden death', last: 'Final round', ready: 'Ready…', steady: 'Steady…',
    draw: 'DRAW!', you: 'You', jam: 'Wrong! Your revolver jammed.', waitR: 'Waiting for your rival…', shot: (s) => `Bang! ${s} s`,
    rWin: (n, t) => `${n} drew first · ${t} s`, rMe: (t) => `You drew first! · ${t} s`, rNone: 'Nobody hit the mark. Only the tumbleweed passes by.', time: 'Time is up',
    wanted: 'WANTED', reward: (k) => `Reward: ${k} bullets of wisdom`, crime: 'For knowing too much philosophy', tie: 'A draw: the town is too small for both of you… and too big as well.',
    youWin: 'You won the duel!', youLose: 'You lost the duel', stats: (c, n, m, f) => `Correct: ${c} of ${n} · average ${m} s · fastest shot ${f} s`,
    again: '🔁 Rematch', againW: 'Waiting for your rival to accept…', againR: 'Your rival wants a rematch!', sendRes: '📲 Send the result', newD: 'New duel', exit: 'Leave town',
    resT: (a, b, n) => `🤠 I won ${a} to ${b} in a philosophy duel at sunset against ${n}. Dare to challenge me?`, resL: (a, b, n) => `🤠 ${n} beat me ${b} to ${a} in a philosophy duel at sunset. Who dares to avenge me?`,
    gone: 'Your rival left the duel.', lost: 'The connection with your rival was lost.', stranger: 'The Stranger', menu: 'Duel',
    portal: '🤠 Showdown at sunset', portalS: 'Challenge a friend on WhatsApp: whoever answers right first wins',
    vReady: 'Ready.', vDraw: 'Draw!', vLast: 'Final round.', vSudden: 'Sudden death.', vWin: 'Victory!', vLose: 'Defeat.', vNone: 'Nobody hit the mark.',
  } : {
    title: 'Duelo al atardecer', sub: 'Dos pistoleros, una pregunta. Quien responde bien primero gana la ronda.',
    name: 'Tu nombre de pistolero', who: 'Tu pistolero', rounds: 'Preguntas', topic: 'Tema', all: 'Toda la odisea (mezcla)',
    live: '🤠 Retar a un amigo en vivo', liveS: 'Te damos un enlace para mandar por WhatsApp', code: 'Tengo un código', join: 'Unirme', bot: '🌵 Practicar contra el Forastero', botS: 'Un pistolero de la máquina, siempre listo',
    dif: { novato: 'Novato', pistolero: 'Pistolero', leyenda: 'Leyenda' }, how: 'Cómo se juega: suena el reloj, la pregunta aparece en medio de la calle con cuatro respuestas. El primero que acierta dispara y gana la ronda. Si te equivocas, se te encasquilla el revólver en esa ronda.',
    wait: 'Esperando a tu rival…', waitS: 'Manda este enlace. Cuando tu amigo lo abra, empieza el duelo.', wa: 'Enviar por WhatsApp', copy: 'Copiar el enlace', copied: 'Enlace copiado', share: 'Compartir', cancel: 'Cancelar',
    invite: (n, k, t) => `🤠 ${n ? n + ' te reta' : 'Te reto'} a un duelo de filosofía al atardecer: ${k} preguntas sobre ${t}. Gana quien acierta primero. Acepta aquí:`,
    connecting: 'Llegando al pueblo…', joinT: (n, k, t) => `${n} te reta a duelo: ${k} preguntas · ${t}`, accept: 'Aceptar el duelo', full: 'Ese duelo ya empezó o ya no hay nadie esperando.', offline: 'Los duelos en vivo necesitan internet. Puedes practicar contra el Forastero.',
    vs: 'VS', round: (i, n) => `Ronda ${i} de ${n}`, sudden: 'Muerte súbita', last: 'Ronda final', ready: 'Preparados…', steady: 'Listos…',
    draw: '¡DESENFUNDA!', you: 'Tú', jam: '¡Fallaste! Se te encasquilló el revólver.', waitR: 'Esperando a tu rival…', shot: (s) => `¡Pum! ${s} s`,
    rWin: (n, t) => `${n} disparó primero · ${t} s`, rMe: (t) => `¡Disparaste primero! · ${t} s`, rNone: 'Nadie dio en el blanco. Solo pasa el matojo rodando.', time: 'Se acabó el tiempo',
    wanted: 'SE BUSCA', reward: (k) => `Recompensa: ${k} balas de sabiduría`, crime: 'Por saber demasiada filosofía', tie: 'Empate: este pueblo es demasiado pequeño para los dos… y también demasiado grande.',
    youWin: '¡Ganaste el duelo!', youLose: 'Perdiste el duelo', stats: (c, n, m, f) => `Aciertos: ${c} de ${n} · promedio ${m} s · disparo más rápido ${f} s`,
    again: '🔁 Revancha', againW: 'Esperando a que tu rival acepte…', againR: '¡Tu rival quiere la revancha!', sendRes: '📲 Enviar el resultado', newD: 'Nuevo duelo', exit: 'Salir del pueblo',
    resT: (a, b, n) => `🤠 Le gané ${a} a ${b} a ${n} en un duelo de filosofía al atardecer. ¿Te atreves a retarme?`, resL: (a, b, n) => `🤠 ${n} me ganó ${b} a ${a} en un duelo de filosofía al atardecer. ¿Quién se atreve a vengarme?`,
    gone: 'Tu rival dejó el duelo.', lost: 'Se perdió la conexión con tu rival.', stranger: 'El Forastero', menu: 'Duelo',
    portal: '🤠 Duelo al atardecer', portalS: 'Reta a un amigo por WhatsApp: gana quien acierta primero',
    vReady: 'Preparados.', vDraw: '¡Desenfunda!', vLast: 'Ronda final.', vSudden: 'Muerte súbita.', vWin: '¡Victoria!', vLose: 'Derrota.', vNone: 'Nadie dio en el blanco.',
  },
  KEY: 'odisea-razon.oeste',
  TQ: 15000, EXTRA: 3,
  BOT: { novato: { p: 0.55, a: 4.5, b: 9 }, pistolero: { p: 0.72, a: 3, b: 6.5 }, leyenda: { p: 0.88, a: 1.8, b: 4.2 } },
  cfg: null, s: null, el: null, timers: [],
  // ---------------------------------------------------------------- utilidades
  $(sel) { return this.el.querySelector(sel); },
  later(f, ms) { const t = setTimeout(f, ms); this.timers.push(t); return t; },
  clear() { this.timers.forEach(clearTimeout); this.timers = []; clearInterval(this.iv); clearInterval(this.pingIv); },
  pref() { const d = { name: '', sk: 'vaquero', n: 8, era: '', dif: 'pistolero' }; const v = store.get(this.KEY, {}); return Object.assign(d, v); },
  save() { store.set(this.KEY, this.cfg); },
  rid(n) { return Sala.rid(n); },
  url() { return location.origin + location.pathname; },
  online() { return typeof Sala !== 'undefined' && Sala.ok(); },
  eraName(id) { if (!id) return OE_EN ? 'the whole odyssey' : 'toda la odisea'; const e = ERAS.find((x) => x.id === id); return e ? e.name : id; },
  fmt(ms) { return (ms / 1000).toLocaleString(OE_EN ? 'en-US' : 'es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); },
  voz(t) { try { if (t && typeof Narr !== 'undefined' && Narr.has('narr', t)) Voice.utter(t, null); } catch (e) { /* sin voz */ } },
  hit(ev, era) { try { Metricas.hit(ev, era || ''); } catch (e) { /* nada */ } },
  note(m) { if (!this.el || this.el.hidden) { toast(m); return; } let n = this.$('.oe-note'); if (!n) { n = document.createElement('div'); n.className = 'oe-note'; this.el.appendChild(n); } n.textContent = m; n.classList.remove('go'); void n.offsetWidth; n.classList.add('go'); },
  // ---------------------------------------------------------------- sonidos
  bang() { try { Audio.noise(0.55, { vol: 0.5, freq: 650, q: 0.45, slide: 0.25 }); Audio.tone(68, 0.45, { type: 'sine', vol: 0.45, slide: 0.4 }); Audio.noise(1.4, { vol: 0.07, freq: 300, q: 0.4, slide: 0.5 }); } catch (e) { /* sin sonido */ } },
  click() { try { Audio.tone(2400, 0.03, { type: 'square', vol: 0.05 }); Audio.tone(900, 0.06, { type: 'triangle', vol: 0.05 }); } catch (e) { /* nada */ } },
  ricochet() { try { Audio.tone(2600, 0.6, { type: 'sine', vol: 0.06, slide: 0.35 }); } catch (e) { /* nada */ } },
  bell() { try { [1, 1.5, 2.01].forEach((m, k) => Audio.tone(660 * m, 1.6 - k * 0.3, { type: 'triangle', vol: 0.12 / (k + 1) })); } catch (e) { /* nada */ } },
  heart() { try { Audio.tone(58, 0.12, { type: 'sine', vol: 0.3 }); setTimeout(() => { try { Audio.tone(52, 0.14, { type: 'sine', vol: 0.22 }); } catch (e) { /* nada */ } }, 170); } catch (e) { /* nada */ } },
  music(on, low) {
    try {
      if (!this.mus) { this.mus = document.createElement('audio'); this.mus.loop = false; this.mus.preload = 'auto'; this.mk = 0; this.mus.addEventListener('ended', () => { this.mk = 1 - this.mk; this.mus.src = this.mk ? 'audio/oesteb.mp3' : 'audio/oeste.mp3'; this.mus.play().catch(() => {}); }); this.mus.src = 'audio/oeste.mp3'; }
      const v = Math.min(1, 0.6 * ((G.settings && G.settings.music) ?? 1) * (low ? 0.4 : 1)); this.mus.volume = v;
      if (on) { if (typeof Track !== 'undefined') Track.pause(); this.mus.play().catch(() => {}); } else { this.mus.pause(); if (typeof Track !== 'undefined') Track.resume(); }
    } catch (e) { /* sin música */ }
  },
  // ---------------------------------------------------------------- preguntas
  pool(era) {
    const out = []; ERAS.forEach((e, ei) => { if (era && e.id !== era) return; for (const s of e.sages || []) (s.q || []).forEach((q, k) => { if (q && q.q && q.a && q.a.length >= 3 && q.q.length <= 190 && q.a.every((a) => String(a).length <= 90)) out.push({ s: s.id, k, q, ei }); }); });
    return out;
  },
  // quien hace de juez elige las preguntas y manda, para cada una, a qué pensador y pregunta corresponde y el texto
  build(seed, n, era) {
    let h = 2166136261; for (const ch of seed + 'oeste') { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } const r = mulberry32(h >>> 0);
    let pool = this.pool(era); if (pool.length < n + this.EXTRA) pool = this.pool('');
    // que no salgan dos seguidas del mismo pensador
    const pick = shuffle(pool, r); const out = []; const used = new Set();
    for (const it of pick) { if (out.length >= n + this.EXTRA) break; if (used.has(it.s)) continue; used.add(it.s); out.push(it); }
    return out.map((it) => ({ s: it.s, k: it.k, ei: it.ei, q: it.q.q, a: it.q.a.slice(), e: it.q.e || '', p: shuffle([...it.q.a.keys()], r) }));
  },
  // el que se une usa su propia versión (por si juega en otro idioma) si la encuentra
  local(x) {
    for (const e of ERAS) for (const s of e.sages || []) if (s.id === x.s) { const q = (s.q || [])[x.k]; if (q && q.a && q.a.length === x.a.length) return { ...x, q: q.q, a: q.a.slice(), e: q.e || '' }; }
    return x;
  },
  opts(x) { return x.p.map((j) => ({ t: x.a[j], ok: j === 0 })); },
  // ---------------------------------------------------------------- interfaz
  mount() {
    if (this.el) return this.el;
    const el = document.createElement('div'); el.id = 'oe'; el.hidden = true;
    el.innerHTML = `<div class="oe-bg"></div><div class="oe-sun"></div><div class="oe-dust"></div>
      <div class="oe-gun oe-l"><div class="oe-tag"><b></b><span class="oe-stars"></span></div><div class="oe-fig"></div><i class="oe-fire"></i></div>
      <div class="oe-gun oe-r"><div class="oe-tag"><b></b><span class="oe-stars"></span></div><div class="oe-fig"></div><i class="oe-fire"></i></div>
      <div class="oe-weed"></div><div class="oe-flash"></div>
      <div class="oe-top"><span class="oe-round"></span></div>
      <div class="oe-big"></div>
      <div class="oe-card" hidden><div class="oe-q"></div><div class="oe-ans"></div><div class="oe-bar"><i></i></div><div class="oe-msg"></div></div>
      <div class="oe-panel" hidden></div>
      <button class="oe-x" aria-label="✕">✕</button>`;
    document.body.appendChild(el); this.el = el;
    el.querySelector('.oe-x').addEventListener('click', () => this.close());
    if (!document.getElementById('oe-font')) { const l = document.createElement('link'); l.id = 'oe-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Rye&display=swap'; document.head.appendChild(l); }
    return el;
  },
  panel(html) { const p = this.$('.oe-panel'); p.innerHTML = html; p.hidden = false; this.$('.oe-card').hidden = true; this.$('.oe-big').textContent = ''; return p; },
  hidePanel() { this.$('.oe-panel').hidden = true; },
  setGun(side, name, sk, stars, n) {
    const g = this.$('.oe-' + side); g.querySelector('b').textContent = name || '';
    g.querySelector('.oe-fig').style.backgroundImage = `url(img/oeste-${sk === 'vaquera' ? 'vaquera' : 'vaquero'}.png)`;
    g.classList.toggle('flip', (side === 'r') === (sk !== 'vaquera')); // las dos siluetas miran al centro
    const st = g.querySelector('.oe-stars'); st.innerHTML = ''; for (let k = 0; k < Math.max(n || 0, stars || 0); k++) { const i = document.createElement('i'); i.textContent = '★'; if (k < (stars || 0)) i.className = 'on'; st.appendChild(i); }
  },
  open(opts = {}) {
    this.mount(); this.cfg = this.pref(); this.el.hidden = false; this.el.className = 'lobby';
    try { Audio.init && Audio.init(); } catch (e) { /* nada */ }
    this.music(true); this.hit('oeste_abre');
    if (opts.code) return this.joinView(opts.code);
    this.lobby();
  },
  close() {
    this.leaveNet(); this.clear(); this.s = null; if (this.el) this.el.hidden = true; this.music(false); try { Voice.stop(); } catch (e) { /* nada */ }
  },
  // ---------------------------------------------------------------- vestíbulo
  lobby() {
    this.leaveNet(); this.clear(); this.s = null; this.el.className = 'lobby';
    const T = this.T, c = this.cfg; this.setGun('l', '', c.sk, 0, 0); this.setGun('r', '', c.sk === 'vaquera' ? 'vaquero' : 'vaquera', 0, 0);
    this.$('.oe-round').textContent = '';
    const p = this.panel(`<h2 class="oe-h"></h2><p class="oe-sub"></p>
      <label class="oe-lab"><span class="l-name"></span><input class="oe-name" maxlength="16" autocomplete="off"></label>
      <div class="oe-row"><span class="oe-lt l-who"></span><button class="oe-sk" data-sk="vaquero"><i style="background-image:url(img/oeste-vaquero.png)"></i></button><button class="oe-sk" data-sk="vaquera"><i style="background-image:url(img/oeste-vaquera.png)"></i></button></div>
      <div class="oe-row"><span class="oe-lt l-rounds"></span>${[6, 8, 10, 12].map((n) => `<button class="oe-chip oe-n" data-n="${n}">${n}</button>`).join('')}</div>
      <label class="oe-lab"><span class="l-topic"></span><select class="oe-era"></select></label>
      <button class="oe-btn big b-live"><b></b><small></small></button>
      <div class="oe-row oe-codebox"><input class="oe-code" maxlength="6" autocomplete="off" autocapitalize="characters"><button class="oe-btn b-join"></button></div>
      <button class="oe-btn b-bot"><b></b><small></small></button>
      <div class="oe-row oe-difs">${Object.keys(this.BOT).map((k) => `<button class="oe-chip oe-d" data-d="${k}"></button>`).join('')}</div>
      <p class="oe-how"></p>`);
    p.querySelector('.oe-h').textContent = T.title; p.querySelector('.oe-sub').textContent = T.sub;
    p.querySelector('.l-name').textContent = T.name; p.querySelector('.l-who').textContent = T.who; p.querySelector('.l-rounds').textContent = T.rounds; p.querySelector('.l-topic').textContent = T.topic;
    const nm = p.querySelector('.oe-name'); nm.value = c.name || (typeof Fame !== 'undefined' && Fame.alias && Sala.clean(Fame.alias())) || ''; nm.placeholder = T.name;
    nm.addEventListener('change', () => { c.name = Sala.clean(nm.value); this.save(); });
    const sel = p.querySelector('.oe-era'); sel.add(new Option(T.all, '')); (typeof CHRONO !== 'undefined' ? CHRONO : [...ERAS.keys()]).forEach((ei) => { const e = ERAS[ei]; if (e && (e.sages || []).length) sel.add(new Option(`${e.num} · ${e.name}`, e.id)); }); sel.value = c.era || '';
    sel.addEventListener('change', () => { c.era = sel.value; this.save(); });
    const mark = () => { p.querySelectorAll('.oe-sk').forEach((b) => b.classList.toggle('on', b.dataset.sk === c.sk)); p.querySelectorAll('.oe-n').forEach((b) => b.classList.toggle('on', +b.dataset.n === c.n)); p.querySelectorAll('.oe-d').forEach((b) => b.classList.toggle('on', b.dataset.d === c.dif)); this.setGun('l', '', c.sk, 0, 0); this.setGun('r', '', c.sk === 'vaquera' ? 'vaquero' : 'vaquera', 0, 0); };
    p.querySelectorAll('.oe-sk').forEach((b) => b.addEventListener('click', () => { c.sk = b.dataset.sk; this.save(); this.click(); mark(); }));
    p.querySelectorAll('.oe-n').forEach((b) => b.addEventListener('click', () => { c.n = +b.dataset.n; this.save(); this.click(); mark(); }));
    p.querySelectorAll('.oe-d').forEach((b) => { b.textContent = T.dif[b.dataset.d]; b.addEventListener('click', () => { c.dif = b.dataset.d; this.save(); this.click(); mark(); }); });
    mark();
    const takeName = () => { c.name = Sala.clean(nm.value) || c.name || ''; this.save(); return c.name || (OE_EN ? 'Gunslinger' : 'Pistolero'); };
    const bl = p.querySelector('.b-live'); bl.querySelector('b').textContent = T.live; bl.querySelector('small').textContent = T.liveS;
    bl.addEventListener('click', () => { this.click(); takeName(); if (!this.online()) { this.note(T.offline); return; } this.host(); });
    const code = p.querySelector('.oe-code'); code.placeholder = T.code; const bj = p.querySelector('.b-join'); bj.textContent = T.join;
    const doJoin = () => { const v = code.value.toUpperCase().replace(/[^A-Z0-9]/g, ''); if (v.length < 4) { code.focus(); return; } takeName(); if (!this.online()) { this.note(T.offline); return; } this.joinView(v); };
    bj.addEventListener('click', doJoin); code.addEventListener('keydown', (e) => { if (e.key === 'Enter') doJoin(); });
    const bb = p.querySelector('.b-bot'); bb.querySelector('b').textContent = T.bot; bb.querySelector('small').textContent = T.botS;
    bb.addEventListener('click', () => { this.click(); takeName(); this.startBot(); });
    p.querySelector('.oe-how').textContent = T.how;
  },
  // ---------------------------------------------------------------- red
  leaveNet() { if (this.net) { try { RT.send('adios', { id: this.myId }); } catch (e) { /* nada */ } RT.close(); this.net = false; } },
  connect(code, handlers) {
    this.net = true; this.myId = this.myId || this.rid(8); this.lastSeen = Date.now();
    const wrap = {}; for (const [k, f] of Object.entries(handlers)) wrap[k] = (m) => { if (m.to && m.to !== this.myId) return; if (m.id && this.s && this.s.rid && m.id !== this.s.rid && k !== 'hola') return; this.lastSeen = Date.now(); f(m); };
    wrap.ping = (m) => { if (this.s && m.id === this.s.rid) this.lastSeen = Date.now(); };
    wrap.adios = (m) => { if (this.s && m.id === this.s.rid) this.lostRival(this.T.gone); };
    RT.connect('oeste-' + code, wrap, (st) => { this.netSt = st; if (st === 'error' && this.s && !this.s.started) { this.note(this.T.offline); } });
  },
  watch() { clearInterval(this.pingIv); this.pingIv = setInterval(() => { if (!this.net || !this.s) return; RT.send('ping', { id: this.myId }); if (this.s.started && !this.s.over && Date.now() - this.lastSeen > 18000) this.lostRival(this.T.lost); }, 4000); },
  lostRival(msg) { if (!this.s || this.s.gone) return; this.s.gone = true; this.clear(); this.note(msg); if (this.s.over) { const r = this.$('.oe-rem'); if (r) r.hidden = true; return; } this.leaveNet(); this.lobby(); },
  host() {
    const c = this.cfg; const code = this.rid(5);
    this.s = { mode: 'vivo', role: 'host', code, n: c.n, era: c.era, me: { name: c.name, sk: c.sk }, rival: null, rid: null, started: false };
    const link = this.url() + '?duelo=' + code; const T = this.T;
    const p = this.panel(`<h2 class="oe-h"></h2><div class="oe-bigcode"></div><p class="oe-sub"></p><div class="oe-link"></div>
      <button class="oe-btn big wa"></button><div class="oe-row"><button class="oe-btn sm b-copy"></button><button class="oe-btn sm b-share"></button></div>
      <p class="oe-status"><span class="oe-spin"></span><span class="st"></span></p><button class="oe-btn sm ghost b-cancel"></button>`);
    p.querySelector('.oe-h').textContent = T.title; p.querySelector('.oe-bigcode').textContent = code; p.querySelector('.oe-sub').textContent = T.waitS; p.querySelector('.oe-link').textContent = link;
    p.querySelector('.st').textContent = T.wait;
    const text = T.invite(c.name, c.n, this.eraName(c.era));
    const wa = p.querySelector('.wa'); wa.textContent = '🟢 ' + T.wa; wa.addEventListener('click', () => { window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + link), '_blank'); this.hit('oeste_wa'); });
    const cp = p.querySelector('.b-copy'); cp.textContent = T.copy; cp.addEventListener('click', () => { try { navigator.clipboard.writeText(text + ' ' + link).then(() => this.note(T.copied)); } catch (e) { this.note(link); } });
    const sh = p.querySelector('.b-share'); sh.textContent = T.share; sh.hidden = !navigator.share; sh.addEventListener('click', () => { try { navigator.share({ text, url: link }).catch(() => {}); } catch (e) { /* nada */ } });
    const cc = p.querySelector('.b-cancel'); cc.textContent = T.cancel; cc.addEventListener('click', () => this.lobby());
    this.connect(code, {
      hola: (m) => {
        const s = this.s; if (!s || s.role !== 'host') return;
        if (s.rid && m.id !== s.rid) { RT.send('lleno', { to: m.id }); return; }
        if (!s.rid) { s.rid = m.id; s.rival = { name: Sala.clean(m.name) || (OE_EN ? 'Rival' : 'Rival'), sk: m.sk === 'vaquera' ? 'vaquera' : 'vaquero' }; this.hit('oeste_vivo'); this.newGame(); }
        else if (this.s.listo) RT.send('listo', this.s.listo);
      },
      resp: (m) => { if (this.s && this.s.role === 'host') this.answer('g', m.i, m.k, m.t); },
      revancha: () => { if (!this.s) return; this.s.wantR = true; if (this.s.myR) this.newGame(); else this.remAsk(); },
    });
    this.watch(); this.hit('oeste_crea');
    // mientras espera, avisa que hay un duelo abierto (por si el otro llega después)
    this.iv = setInterval(() => { if (this.s && !this.s.rid) RT.send('abierto', { id: this.myId, name: c.name, n: c.n, era: c.era }); }, 2000);
  },
  joinView(code) {
    const c = this.cfg; const T = this.T; this.leaveNet(); this.clear(); this.el.className = 'lobby';
    this.s = { mode: 'vivo', role: 'guest', code, me: { name: c.name, sk: c.sk }, rival: null, rid: null, started: false };
    const p = this.panel(`<h2 class="oe-h"></h2><p class="oe-sub"></p>
      <label class="oe-lab"><span class="l-name"></span><input class="oe-name" maxlength="16" autocomplete="off"></label>
      <div class="oe-row"><span class="oe-lt l-who"></span><button class="oe-sk" data-sk="vaquero"><i style="background-image:url(img/oeste-vaquero.png)"></i></button><button class="oe-sk" data-sk="vaquera"><i style="background-image:url(img/oeste-vaquera.png)"></i></button></div>
      <button class="oe-btn big b-acc" disabled></button><p class="oe-status"><span class="oe-spin"></span><span class="st"></span></p><button class="oe-btn sm ghost b-cancel"></button>`);
    p.querySelector('.oe-h').textContent = T.title; p.querySelector('.oe-sub').textContent = T.connecting; p.querySelector('.l-name').textContent = T.name; p.querySelector('.l-who').textContent = T.who;
    p.querySelector('.st').textContent = T.connecting;
    const nm = p.querySelector('.oe-name'); nm.value = c.name || ''; nm.placeholder = T.name;
    const mark = () => { p.querySelectorAll('.oe-sk').forEach((b) => b.classList.toggle('on', b.dataset.sk === c.sk)); this.setGun('l', '', c.sk, 0, 0); };
    p.querySelectorAll('.oe-sk').forEach((b) => b.addEventListener('click', () => { c.sk = b.dataset.sk; this.save(); this.click(); mark(); })); mark();
    const acc = p.querySelector('.b-acc'); acc.textContent = T.accept;
    const cc = p.querySelector('.b-cancel'); cc.textContent = T.cancel; cc.addEventListener('click', () => this.lobby());
    let tries = 0;
    const hola = () => { const s = this.s; if (!s || s.started) return; s.me.name = Sala.clean(nm.value) || c.name || (OE_EN ? 'Gunslinger' : 'Pistolero'); s.me.sk = c.sk; c.name = s.me.name; this.save(); RT.send('hola', { id: this.myId, name: s.me.name, sk: s.me.sk }); };
    acc.addEventListener('click', () => { this.click(); acc.disabled = true; p.querySelector('.st').textContent = T.connecting; hola(); clearInterval(this.iv); this.iv = setInterval(() => { if (++tries > 15) { clearInterval(this.iv); this.note(T.full); this.lobby(); return; } hola(); }, 1500); });
    this.connect(code, {
      abierto: (m) => { const s = this.s; if (!s || s.started) return; s.hostInfo = m; p.querySelector('.oe-sub').textContent = T.joinT(Sala.clean(m.name) || (OE_EN ? 'Someone' : 'Alguien'), m.n, this.eraName(m.era)); if (acc.disabled && !s.asked) { acc.disabled = false; p.querySelector('.st').textContent = ''; p.querySelector('.oe-spin').hidden = true; } },
      listo: (m) => { const s = this.s; if (!s || s.role !== 'guest') return; s.asked = true; clearInterval(this.iv); s.rid = m.id; s.rival = { name: Sala.clean(m.name) || 'Rival', sk: m.sk === 'vaquera' ? 'vaquera' : 'vaquero' }; this.setup(m); },
      lleno: () => { clearInterval(this.iv); this.note(T.full); this.lobby(); },
      ronda: (m) => { if (this.s && this.s.role === 'guest' && this.s.started && this.s.qs) this.round(m.i, m.d); },
      res: (m) => { if (this.s && this.s.role === 'guest' && this.s.started && this.s.cur) this.result(m); },
      fin: (m) => { if (this.s && this.s.role === 'guest' && this.s.started) this.end(m); },
      revancha: () => { if (!this.s) return; this.s.wantR = true; this.remAsk(); },
    });
    this.watch();
    // si en unos segundos nadie anuncia el duelo, igual se puede intentar
    this.later(() => { if (this.s && !this.s.hostInfo && !this.s.asked) { acc.disabled = false; p.querySelector('.st').textContent = ''; p.querySelector('.oe-spin').hidden = true; p.querySelector('.oe-sub').textContent = T.sub; } }, 4000);
  },
  // ---------------------------------------------------------------- partida
  newGame() {
    const s = this.s; s.myR = false; s.wantR = false; s.over = false;
    const seed = this.rid(8); s.qs = this.build(seed, s.n, s.era);
    const msg = { id: this.myId, to: s.rid, n: s.n, era: s.era, name: s.me.name, sk: s.me.sk, qs: s.qs };
    s.listo = msg; if (s.mode === 'vivo') RT.send('listo', msg);
    this.setup(msg, true);
  },
  setup(m, mine) {
    const s = this.s; s.n = Math.max(6, Math.min(12, m.n | 0)); s.era = m.era || '';
    if (!mine) s.qs = (m.qs || []).map((x) => this.local(x));
    s.sc = { h: 0, g: 0 }; s.i = -1; s.started = true; s.myR = false; s.wantR = false; s.cur = null; s.over = false; s.stats = { me: [], ok: 0 };
    clearInterval(this.iv); this.hidePanel(); this.el.className = 'duel';
    const me = s.role === 'guest' ? 'g' : 'h'; s.side = me;
    this.paintScore();
    // presentación: «Ana VS Pedro»
    const big = this.$('.oe-big'); big.innerHTML = ''; const a = document.createElement('div'); a.className = 'oe-vs'; a.innerHTML = '<b></b><i></i><b></b>';
    a.children[0].textContent = s.me.name; a.children[1].textContent = this.T.vs; a.children[2].textContent = s.rival.name; big.appendChild(a);
    this.music(true, false);
    if (s.role === 'host') this.later(() => this.next(), 3200);
  },
  paintScore() { const s = this.s; const me = s.side, ot = me === 'h' ? 'g' : 'h'; this.setGun('l', s.me.name, s.me.sk, s.sc[me], s.n); this.setGun('r', s.rival.name, s.rival.sk, s.sc[ot], s.n); },
  // el juez decide la siguiente ronda
  next() {
    const s = this.s; if (!s || s.over) return; const i = s.i + 1;
    const tie = s.sc.h === s.sc.g;
    // se acaba al terminar las preguntas, salvo empate: entonces, muerte súbita (hasta tres más)
    if ((i >= s.n && !tie) || i >= s.n + this.EXTRA || i >= s.qs.length) { const m = { sc: s.sc }; if (s.mode === 'vivo') RT.send('fin', m); this.end(m); return; }
    const d = 1400 + Math.floor(Math.random() * 2200);
    if (s.mode === 'vivo') RT.send('ronda', { i, d });
    this.round(i, d);
  },
  round(i, d) {
    const s = this.s; if (!s) return; s.i = i; s.ans = { h: null, g: null }; s.mine = null; s.resolved = false; s.shown = 0;
    const T = this.T; const x = s.qs[i]; if (!x) return; s.cur = { x, o: this.opts(x) };
    this.el.classList.remove('shot-l', 'shot-r', 'hit-l', 'hit-r', 'none'); this.$('.oe-card').hidden = true;
    const sudden = i >= s.n; const last = i === s.n - 1;
    this.$('.oe-round').textContent = sudden ? '⚡ ' + T.sudden : (last ? T.last + ' · ' : '') + T.round(i + 1, s.n);
    const big = this.$('.oe-big'); big.innerHTML = ''; const r = document.createElement('div'); r.className = 'oe-ready'; r.textContent = T.ready; big.appendChild(r);
    this.voz(sudden ? T.vSudden : last ? T.vLast : T.vReady); this.music(true, true);
    this.el.classList.add('tense');
    const beats = Math.max(1, Math.floor(d / 650)); for (let k = 0; k < beats; k++) this.later(() => this.heart(), k * 650);
    this.later(() => { r.textContent = T.steady; }, d * 0.55);
    this.later(() => this.show(), d);
  },
  show() {
    const s = this.s; if (!s) return; const T = this.T; this.el.classList.remove('tense');
    this.bell(); this.voz(T.vDraw);
    const big = this.$('.oe-big'); big.innerHTML = ''; const dr = document.createElement('div'); dr.className = 'oe-draw'; dr.textContent = T.draw; big.appendChild(dr); this.later(() => { if (dr.parentNode) dr.remove(); }, 560);
    this.later(() => this.reveal(), 520);
  },
  reveal() {
    const s = this.s; if (!s || s.resolved) return; const T = this.T;
    const card = this.$('.oe-card'); card.hidden = false; card.classList.remove('done'); card.querySelector('.oe-q').textContent = s.cur.x.q; card.querySelector('.oe-msg').textContent = '';
    const box = card.querySelector('.oe-ans'); box.innerHTML = '';
    s.cur.o.forEach((o, k) => { const b = document.createElement('button'); b.className = 'oe-a'; b.innerHTML = '<em></em><span></span>'; b.querySelector('em').textContent = 'ABCD'[k]; b.querySelector('span').textContent = o.t; b.addEventListener('click', () => this.pick(k)); box.appendChild(b); });
    s.shown = performance.now();
    const bar = card.querySelector('.oe-bar i'); bar.style.transition = 'none'; bar.style.width = '100%'; void bar.offsetWidth; bar.style.transition = `width ${this.TQ}ms linear`; bar.style.width = '0%';
    if (s.mode === 'bot') this.botPlay();
    if (s.role === 'host') { clearInterval(this.iv); this.iv = setInterval(() => this.check(), 100); }
    else { this.later(() => { if (s.cur && !s.mine && !s.resolved) { s.mine = { k: -1 }; card.querySelector('.oe-msg').textContent = T.time; } }, this.TQ); }
  },
  pick(k) {
    const s = this.s; if (!s || s.mine || s.resolved || !s.shown) return; const t = Math.round(performance.now() - s.shown); if (t > this.TQ + 200) return;
    s.mine = { k, t }; const ok = s.cur.o[k].ok; const card = this.$('.oe-card'); const bs = card.querySelectorAll('.oe-a');
    bs[k].classList.add('mine'); card.classList.add('done');
    s.stats.me.push(t); if (ok) s.stats.ok++;
    if (ok) { card.querySelector('.oe-msg').textContent = this.T.shot(this.fmt(t)) + ' · ' + this.T.waitR; this.click(); }
    else { card.querySelector('.oe-msg').textContent = this.T.jam; this.ricochet(); bs[k].classList.add('bad'); }
    if (s.role === 'host') this.answer('h', s.i, k, t); else RT.send('resp', { id: this.myId, i: s.i, k, t });
  },
  answer(side, i, k, t) {
    const s = this.s; if (!s || s.i !== i || s.resolved || s.ans[side]) return; k = k | 0; t = Math.max(150, Math.min(this.TQ + 200, t | 0));
    if (!s.cur || !s.cur.o[k]) return; s.ans[side] = { k, t, ok: s.cur.o[k].ok }; this.check();
  },
  check() {
    const s = this.s; if (!s || s.resolved || !s.shown) return; const a = s.ans; const el = performance.now() - s.shown;
    let done = (a.h && a.g) || el > this.TQ + 1500;
    if (!done) { const cs = [a.h, a.g].filter((v) => v && v.ok); if (cs.length && el > Math.min(...cs.map((v) => v.t)) + 1300) done = true; }
    if (!done) return; clearInterval(this.iv);
    const okH = a.h && a.h.ok, okG = a.g && a.g.ok; let w = '';
    if (okH && okG) w = a.h.t <= a.g.t ? 'h' : 'g'; else if (okH) w = 'h'; else if (okG) w = 'g';
    const m = { i: s.i, w, a: { h: a.h, g: a.g } }; if (s.mode === 'vivo') RT.send('res', m); this.result(m);
  },
  result(m) {
    const s = this.s; if (!s || s.resolved || m.i !== s.i) return; s.resolved = true; this.clear(); this.watch();
    const T = this.T; const me = s.side; const card = this.$('.oe-card'); card.hidden = false; card.classList.add('done');
    const bs = card.querySelectorAll('.oe-a'); s.cur.o.forEach((o, k) => { if (o.ok) bs[k] && bs[k].classList.add('ok'); });
    const ot = me === 'h' ? 'g' : 'h'; const ra = m.a && m.a[ot]; if (ra && bs[ra.k] && !s.cur.o[ra.k].ok) bs[ra.k].classList.add('rbad');
    if (ra && bs[ra.k]) bs[ra.k].classList.add('rival');
    const msg = card.querySelector('.oe-msg');
    if (m.w) {
      s.sc[m.w]++; const iWon = m.w === me; const shooter = iWon ? 'l' : 'r', victim = iWon ? 'r' : 'l';
      this.el.classList.add('shot-' + shooter, 'hit-' + victim); this.bang(); this.$('.oe-flash').classList.remove('go'); void this.el.offsetWidth; this.$('.oe-flash').classList.add('go');
      const t = m.a[m.w].t; msg.textContent = iWon ? T.rMe(this.fmt(t)) : T.rWin(s.rival.name, this.fmt(t));
      try { iWon ? Audio.correct() : Audio.wrong(); } catch (e) { /* nada */ }
    } else { this.el.classList.add('none'); msg.textContent = T.rNone; this.voz(T.vNone); }
    if (s.cur.x.e) { const e = document.createElement('div'); e.className = 'oe-e'; e.textContent = s.cur.x.e; msg.appendChild(e); }
    this.paintScore(); this.music(true, false);
    if (s.role === 'host') this.later(() => this.next(), s.cur.x.e ? 4300 : 3200);
  },
  end(m) {
    const s = this.s; if (!s) return; s.over = true; this.clear(); this.watch(); const T = this.T;
    if (m && m.sc) s.sc = { h: m.sc.h | 0, g: m.sc.g | 0 };
    const me = s.side, ot = me === 'h' ? 'g' : 'h'; const a = s.sc[me], b = s.sc[ot]; const win = a > b, tie = a === b;
    this.paintScore(); this.$('.oe-card').hidden = true; this.$('.oe-big').innerHTML = ''; this.$('.oe-round').textContent = '';
    this.el.className = 'duel over' + (win ? ' won' : tie ? '' : ' lost');
    if (win) { this.voz(T.vWin); try { Audio.victory(); } catch (e) { /* nada */ } } else if (!tie) this.voz(T.vLose);
    if (win && s.mode === 'vivo') try { achieve('pistolero'); } catch (e) { /* nada */ }
    if (win && s.mode === 'bot' && s.dif === 'leyenda') try { achieve('leyenda-oeste'); } catch (e) { /* nada */ }
    this.hit(s.mode === 'vivo' ? 'oeste_fin' : 'oeste_bot', s.mode === 'bot' ? s.dif : '');
    const wn = win ? s.me : s.rival; const times = s.stats.me; const avg = times.length ? times.reduce((x, y) => x + y, 0) / times.length : 0; const best = s.stats.me.length ? Math.min(...s.stats.me) : 0;
    const p = this.panel(`<div class="oe-poster"><div class="oe-w1"></div><div class="oe-wfig"></div><div class="oe-wname"></div><div class="oe-wscore"></div><div class="oe-wcrime"></div><div class="oe-wrew"></div></div>
      <h2 class="oe-h"></h2><p class="oe-sub oe-st"></p><p class="oe-rem" hidden></p>
      <div class="oe-row"><button class="oe-btn big b-again"></button></div><div class="oe-row"><button class="oe-btn sm wa b-res"></button><button class="oe-btn sm b-new"></button><button class="oe-btn sm ghost b-exit"></button></div>`);
    p.classList.add('end');
    p.querySelector('.oe-w1').textContent = tie ? '⚖' : T.wanted; p.querySelector('.oe-wfig').style.backgroundImage = `url(img/oeste-${(tie ? s.me : wn).sk === 'vaquera' ? 'vaquera' : 'vaquero'}.png)`;
    p.querySelector('.oe-wname').textContent = tie ? `${s.me.name} · ${s.rival.name}` : wn.name; p.querySelector('.oe-wscore').textContent = `${a} – ${b}`;
    p.querySelector('.oe-wcrime').textContent = tie ? '' : T.crime; p.querySelector('.oe-wrew').textContent = T.reward(Math.max(a, b));
    p.querySelector('.oe-h').textContent = tie ? T.tie : win ? T.youWin : T.youLose;
    p.querySelector('.oe-st').textContent = T.stats(s.stats.ok, s.i + 1, this.fmt(avg), this.fmt(best));
    const ag = p.querySelector('.b-again'); ag.textContent = T.again;
    ag.addEventListener('click', () => { this.click(); if (s.mode === 'bot') { this.startBot(); return; } s.myR = true; RT.send('revancha', { id: this.myId }); if (s.role === 'host' && s.wantR) this.newGame(); else { const r = p.querySelector('.oe-rem'); r.hidden = false; r.textContent = T.againW; ag.disabled = true; } });
    const rs = p.querySelector('.b-res'); rs.textContent = T.sendRes;
    rs.addEventListener('click', () => { const text = (win || tie ? T.resT(a, b, s.rival.name) : T.resL(a, b, s.rival.name)); const link = this.url() + '?oeste=1'; try { if (navigator.share && IS_TOUCH) { navigator.share({ text, url: link }).catch(() => {}); return; } } catch (e) { /* nada */ } window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + link), '_blank'); this.hit('oeste_comparte'); });
    const nw = p.querySelector('.b-new'); nw.textContent = T.newD; nw.addEventListener('click', () => { this.click(); this.lobby(); });
    const ex = p.querySelector('.b-exit'); ex.textContent = T.exit; ex.addEventListener('click', () => this.close());
  },
  remAsk() { const r = this.$('.oe-rem'); if (!r || !this.s || !this.s.over) return; r.hidden = false; r.textContent = this.T.againR; const ag = this.$('.b-again'); if (ag) ag.classList.add('pulse'); },
  // ---------------------------------------------------------------- el Forastero
  startBot() {
    this.leaveNet(); this.clear(); const c = this.cfg;
    this.s = { mode: 'bot', role: 'host', dif: c.dif, n: c.n, era: c.era, me: { name: c.name || (OE_EN ? 'Gunslinger' : 'Pistolero'), sk: c.sk }, rival: { name: `${this.T.stranger} · ${this.T.dif[c.dif]}`, sk: c.sk === 'vaquera' ? 'vaquero' : 'vaquera' }, rid: 'bot', started: false };
    this.hit('oeste_bot_ini', c.dif); this.newGame();
  },
  botPlay() {
    const s = this.s; const B = this.BOT[s.dif] || this.BOT.pistolero; const x = s.cur.x;
    const read = Math.min(3, (x.q.length + x.a.join('').length) * 0.006); const t = Math.round((B.a + Math.random() * (B.b - B.a) + read) * 1000);
    if (t > this.TQ) return; const ok = Math.random() < B.p;
    let k = s.cur.o.findIndex((o) => o.ok); if (!ok) { const bad = s.cur.o.map((o, j) => j).filter((j) => !s.cur.o[j].ok); k = bad[Math.floor(Math.random() * bad.length)]; }
    const i = s.i; this.later(() => this.answer('g', i, k, t), t);
  },
  // ---------------------------------------------------------------- arranque
  boot() {
    const q = new URLSearchParams(location.search); const code = (q.get('duelo') || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6); const o = q.get('oeste');
    if (!code && !o) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* nada */ }
    setTimeout(() => this.open(code.length >= 4 ? { code } : {}), 1300);
  },
  card() {
    if (document.getElementById('t-oeste')) return; const play = document.getElementById('b-play'); if (!play) return; const cont = document.getElementById('b-continue'); const anchor = cont && cont.parentElement === play.parentElement && cont.compareDocumentPosition(play) & Node.DOCUMENT_POSITION_PRECEDING ? cont : play;
    const b = document.createElement('button'); b.id = 't-oeste'; b.innerHTML = '<span class="oc-fig"></span><span class="oc-t"><strong></strong><small></small></span>';
    b.querySelector('strong').textContent = this.T.portal; b.querySelector('small').textContent = this.T.portalS;
    b.addEventListener('click', () => { try { Audio.init && Audio.init(); } catch (e) { /* nada */ } this.click(); this.hit('oeste_portada'); this.open(); });
    anchor.after(b);
  },
};
ACH.push({ id: 'pistolero', i: '🤠', n: 'Pistolero de la razón', d: 'Gana un duelo al atardecer contra un amigo.' }, { id: 'leyenda-oeste', i: '🌵', n: 'Leyenda del Oeste', d: 'Vence al Forastero en la dificultad Leyenda.' });
{
  setTimeout(() => Oeste.boot(), 700); setTimeout(() => Oeste.card(), 900); setInterval(() => Oeste.card(), 2500);
  const st = document.createElement('style');
  st.textContent = `
#oe{position:fixed;inset:0;z-index:92;overflow:hidden;background:#2a140a;color:#fff3dc;font-family:var(--body,Georgia);user-select:none;-webkit-user-select:none}
#oe[hidden]{display:none}
#oe .oe-bg{position:absolute;inset:-3%;background:url(img/oeste-fondo.jpg) center 40%/cover;transition:filter .6s,transform .6s}
#oe.lobby .oe-bg{background-image:url(img/oeste-fondo2.jpg);filter:brightness(.62) saturate(1.05)}
#oe .oe-sun{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 46%,rgba(255,190,90,.35),transparent 55%),linear-gradient(transparent 60%,rgba(30,10,2,.55));pointer-events:none}
#oe .oe-dust{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(255,220,160,.5) 1px,transparent 1.5px),radial-gradient(rgba(255,210,150,.35) 1px,transparent 1.6px);background-size:140px 120px,90px 70px;animation:oeDust 18s linear infinite;opacity:.55}
@keyframes oeDust{to{background-position:600px -40px,-400px 30px}}
#oe.tense .oe-bg{filter:saturate(1.25) contrast(1.08);transform:scale(1.035)}
#oe.tense .oe-sun{background:radial-gradient(ellipse at 50% 46%,rgba(255,150,60,.25),transparent 50%),radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.6))}
#oe .oe-gun{position:absolute;bottom:4%;height:min(52vh,560px);width:min(30vw,340px);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transition:transform .5s,opacity .5s,filter .4s}
#oe .oe-l{left:1.5%}#oe .oe-r{right:1.5%}
#oe .oe-fig{flex:1;width:100%;background:center bottom/contain no-repeat;filter:drop-shadow(0 0 12px rgba(255,170,80,.35)) drop-shadow(0 6px 4px rgba(0,0,0,.6))}
#oe .oe-gun.flip .oe-fig{transform:scaleX(-1)}
#oe .oe-tag{display:flex;flex-direction:column;align-items:center;gap:2px;margin-bottom:6px;min-height:44px}
#oe .oe-tag b{font-family:'Rye',var(--display,Georgia);font-weight:normal;font-size:clamp(.95rem,2.2vw,1.35rem);color:#ffe7b8;text-shadow:0 2px 4px #000,0 0 14px rgba(0,0,0,.8);white-space:nowrap;max-width:46vw;overflow:hidden;text-overflow:ellipsis}
#oe .oe-stars{display:flex;flex-wrap:wrap;justify-content:center;gap:1px;max-width:160px}
#oe .oe-stars i{font-style:normal;font-size:.9rem;color:rgba(255,230,180,.25);text-shadow:0 1px 2px #000}#oe .oe-stars i.on{color:#ffcc4a;text-shadow:0 0 8px #ff9a2a,0 1px 2px #000}
#oe.lobby .oe-gun{opacity:.9}
#oe.tense .oe-gun .oe-fig{animation:oeTwitch .65s ease-in-out infinite}
@keyframes oeTwitch{50%{filter:drop-shadow(0 0 18px rgba(255,120,40,.55)) drop-shadow(0 6px 4px rgba(0,0,0,.6))}}
#oe .oe-fire{position:absolute;bottom:47%;width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe27a 18%,#ff8a1a 40%,rgba(255,80,0,0) 70%);opacity:0;pointer-events:none}
#oe .oe-l .oe-fire{right:-10px}#oe .oe-r .oe-fire{left:-10px}
#oe.shot-l .oe-l .oe-fire,#oe.shot-r .oe-r .oe-fire{animation:oeFire .45s ease-out}
@keyframes oeFire{0%{opacity:1;transform:scale(.3)}30%{opacity:1;transform:scale(1.4)}100%{opacity:0;transform:scale(1.8)}}
#oe.hit-l .oe-l{animation:oeHit .7s ease-out;filter:brightness(.6)}#oe.hit-r .oe-r{animation:oeHit .7s ease-out;filter:brightness(.6)}
@keyframes oeHit{0%{transform:translateX(0)}15%{transform:translateX(var(--k,-14px)) rotate(-4deg)}35%{transform:translateX(calc(var(--k,-14px) * -.5))}60%{transform:translateX(4px)}100%{transform:none}}
#oe .oe-r{--k:14px}
#oe.over.won .oe-r,#oe.over.lost .oe-l{transform:rotate(var(--fall,-78deg)) translateY(12%);transform-origin:50% 100%;opacity:.55;transition:transform 1.2s cubic-bezier(.5,0,.8,.4),opacity 1.2s}
#oe.over.won .oe-r{--fall:78deg}
#oe .oe-flash{position:absolute;inset:0;background:#fff6dc;opacity:0;pointer-events:none}#oe .oe-flash.go{animation:oeFlash .5s ease-out}
@keyframes oeFlash{0%{opacity:.85}100%{opacity:0}}
#oe.shot-l,#oe.shot-r{animation:oeShake .45s}
@keyframes oeShake{20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}}
#oe .oe-weed{position:absolute;bottom:6%;left:-90px;width:64px;height:64px;border-radius:50%;opacity:0;pointer-events:none;background:repeating-conic-gradient(rgba(120,80,40,.9) 0 8deg,transparent 8deg 22deg),radial-gradient(circle,transparent 30%,rgba(110,70,30,.8) 32%,transparent 60%);box-shadow:inset 0 0 0 3px rgba(110,70,35,.6)}
#oe.none .oe-weed{animation:oeWeed 3.4s linear}
@keyframes oeWeed{0%{opacity:1;transform:translateX(0) rotate(0)}25%{transform:translateX(28vw) translateY(-26px) rotate(260deg)}50%{transform:translateX(56vw) rotate(520deg)}75%{transform:translateX(84vw) translateY(-18px) rotate(780deg)}100%{opacity:1;transform:translateX(112vw) rotate(1040deg)}}
#oe .oe-top{position:absolute;top:10px;left:0;right:0;text-align:center;pointer-events:none}
#oe .oe-round{display:inline-block;font-family:'Rye',var(--display,Georgia);font-size:clamp(.95rem,2.4vw,1.3rem);color:#ffe2a8;text-shadow:0 2px 4px #000;padding:4px 16px;border-radius:999px;background:rgba(30,12,4,.55)}
#oe .oe-round:empty{display:none}
#oe .oe-big{position:absolute;left:0;right:0;top:34%;text-align:center;pointer-events:none;z-index:3}
#oe .oe-ready{font-family:'Rye',var(--display,Georgia);font-size:clamp(2rem,7vw,4.2rem);color:#ffe2a8;text-shadow:0 4px 10px #000;animation:oePulse 1.3s ease-in-out infinite}
@keyframes oePulse{50%{transform:scale(1.06);opacity:.8}}
#oe .oe-draw{font-family:'Rye',var(--display,Georgia);font-size:clamp(2.6rem,10vw,6.5rem);color:#fff;text-shadow:0 0 22px #ff7a1a,0 6px 10px #000;animation:oeDraw .9s ease-out forwards}
@keyframes oeDraw{0%{transform:scale(2.4);opacity:0}25%{transform:scale(1);opacity:1}80%{opacity:1}100%{opacity:0;transform:scale(.9) translateY(-30px)}}
#oe .oe-draw{animation-duration:.56s}
#oe .oe-vs{display:flex;align-items:center;justify-content:center;gap:clamp(10px,4vw,40px);font-family:'Rye',var(--display,Georgia);animation:oeDraw 3s ease-out forwards}
#oe .oe-vs b{font-weight:normal;font-size:clamp(1.3rem,5vw,3rem);color:#ffe7b8;text-shadow:0 4px 8px #000;max-width:36vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#oe .oe-vs i{font-style:normal;font-size:clamp(2rem,8vw,5rem);color:#ff9a3a;text-shadow:0 0 20px #ff5a00,0 4px 8px #000}
#oe .oe-card{position:absolute;z-index:4;left:50%;top:12%;transform:translateX(-50%);width:min(620px,40vw);max-height:80vh;overflow-y:auto;padding:16px 16px 12px;border-radius:14px;background:linear-gradient(170deg,rgba(255,244,214,.97),rgba(236,214,168,.97));color:#2a1608;box-shadow:0 10px 40px rgba(0,0,0,.6),inset 0 0 0 2px #8a5a28,inset 0 0 0 5px rgba(255,250,235,.6);animation:oeCard .35s cubic-bezier(.2,1.4,.5,1)}
#oe .oe-card[hidden]{display:none}
@keyframes oeCard{from{transform:translateX(-50%) scale(.6);opacity:0}}
#oe .oe-q{font-family:var(--display,Georgia);font-size:clamp(1.02rem,2.3vw,1.3rem);line-height:1.35;margin:0 0 12px;text-align:center;overflow-wrap:break-word}
#oe .oe-ans{display:grid;grid-template-columns:1fr;gap:8px}
#oe .oe-a{display:flex;align-items:center;gap:10px;text-align:left;padding:10px 12px;border-radius:10px;border:2px solid #8a5a28;background:#fffaf0;color:#2a1608;font:inherit;font-size:1rem;line-height:1.3;cursor:pointer;overflow-wrap:anywhere;transition:transform .1s,background .2s}
#oe .oe-a:hover{background:#fff1cf}#oe .oe-a:active{transform:scale(.98)}
#oe .oe-a em{flex:0 0 28px;height:28px;border-radius:50%;background:#7a3a12;color:#ffe2a8;display:grid;place-items:center;font-style:normal;font-family:'Rye',Georgia;font-size:.9rem}
#oe .oe-card.done .oe-a{cursor:default;opacity:.75}
#oe .oe-a.mine{outline:3px solid #2a6ad8;opacity:1}#oe .oe-a.bad{background:#f2c4b4;border-color:#a8321e}
#oe .oe-a.ok{background:#c9efc0;border-color:#2e8a2e;opacity:1}#oe .oe-a.rbad{background:#f4d6cc}
#oe .oe-a.rival::after{content:'🎯';margin-left:auto}
#oe .oe-bar{height:7px;border-radius:4px;background:rgba(80,40,10,.2);overflow:hidden;margin-top:10px}#oe .oe-bar i{display:block;height:100%;width:100%;background:linear-gradient(90deg,#c0391a,#e8a030)}
#oe .oe-card.done .oe-bar{visibility:hidden}
#oe .oe-msg{margin-top:8px;text-align:center;font-weight:bold;min-height:1.3em;line-height:1.35}
#oe .oe-e{font-weight:normal;font-style:italic;font-size:.92rem;margin-top:6px;color:#5a3a1a}
#oe .oe-panel{position:absolute;z-index:5;left:50%;top:50%;transform:translate(-50%,-50%);width:min(470px,92vw);max-height:94vh;overflow-y:auto;padding:18px 18px 14px;border-radius:16px;background:rgba(32,14,5,.88);border:2px solid #c88a3a;box-shadow:0 12px 50px rgba(0,0,0,.7);text-align:center;backdrop-filter:blur(3px)}
#oe .oe-panel[hidden]{display:none}
#oe .oe-h{font-family:'Rye',var(--display,Georgia);font-weight:normal;color:#ffd890;font-size:clamp(1.4rem,5vw,2rem);margin:0 0 4px;text-shadow:0 3px 6px #000;line-height:1.2}
#oe .oe-sub{margin:0 0 12px;color:#f3dcb4;line-height:1.4;font-size:.95rem}
#oe .oe-lab{display:flex;flex-direction:column;gap:4px;text-align:left;margin:8px 0;font-size:.85rem;color:#e8c890}
#oe .oe-lab input,#oe .oe-lab select,#oe .oe-code{font:inherit;font-size:1rem;padding:9px 12px;border-radius:10px;border:1.5px solid #a8743a;background:#1a0a03;color:#fff3dc;min-width:0}
#oe .oe-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;margin:8px 0}
#oe .oe-lt{font-size:.85rem;color:#e8c890;margin-right:4px}
#oe .oe-chip{min-width:44px;padding:7px 12px;border-radius:999px;border:1.5px solid #a8743a;background:rgba(0,0,0,.35);color:#ffe2a8;font:inherit;cursor:pointer}
#oe .oe-chip.on{background:#d8902a;color:#2a1000;border-color:#ffd27a;font-weight:bold}
#oe .oe-sk{width:58px;height:70px;border-radius:12px;border:1.5px solid #a8743a;background:rgba(255,220,160,.12);cursor:pointer;padding:4px}
#oe .oe-sk i{display:block;width:100%;height:100%;background:center/contain no-repeat;filter:invert(.92) sepia(.6)}
#oe .oe-sk.on{background:#d8902a;border-color:#ffd27a}#oe .oe-sk.on i{filter:none}
#oe .oe-btn{display:flex;flex-direction:column;align-items:center;gap:2px;width:100%;margin:8px 0;padding:11px 14px;border-radius:12px;border:2px solid #ffd27a;background:linear-gradient(180deg,#e8a43a,#b8641a);color:#2a1000;font:inherit;font-weight:bold;font-size:1.02rem;cursor:pointer;box-shadow:0 4px 0 #6a3208}
#oe .oe-btn small{font-weight:normal;font-size:.8rem;opacity:.85}
#oe .oe-btn.big{font-size:1.12rem;padding:13px 14px}
#oe .oe-btn.sm{width:auto;flex:1 1 auto;padding:9px 12px;font-size:.92rem;margin:4px 0}
#oe .oe-btn.ghost{background:transparent;color:#ffe2a8;box-shadow:none;border-color:rgba(255,210,122,.5)}
#oe .oe-btn.wa{background:linear-gradient(180deg,#3ad56a,#1e9a48);border-color:#a8ffc0;color:#04230f;box-shadow:0 4px 0 #0b5a26}
#oe .oe-btn:disabled{opacity:.5;cursor:default}
#oe .oe-btn.b-bot{background:linear-gradient(180deg,#8a5a34,#5a3416);color:#ffe7c4;border-color:#c89a6a;box-shadow:0 4px 0 #2a1406}
#oe .oe-btn.pulse{animation:oePulse 1s ease-in-out infinite}
#oe .oe-codebox{flex-wrap:nowrap}#oe .oe-codebox .oe-code{flex:1;text-transform:uppercase;letter-spacing:.2em;text-align:center}#oe .oe-codebox .oe-btn{width:auto;margin:0;flex:0 0 auto}
#oe .oe-how{font-size:.8rem;color:#d8c09a;line-height:1.4;margin:10px 0 0}
#oe .oe-bigcode{font-family:'Rye',Georgia;font-size:clamp(2.4rem,11vw,3.6rem);letter-spacing:.18em;color:#ffd27a;text-shadow:0 0 18px rgba(255,150,40,.6);margin:4px 0}
#oe .oe-link{font-size:.78rem;color:#c8a878;word-break:break-all;margin:0 0 6px}
#oe .oe-status{display:flex;align-items:center;justify-content:center;gap:8px;color:#f3dcb4;min-height:1.4em;margin:6px 0}
#oe .oe-spin{width:16px;height:16px;border-radius:50%;border:2px solid rgba(255,210,122,.3);border-top-color:#ffd27a;animation:oeSpin 1s linear infinite}#oe .oe-spin[hidden]{display:none}
@keyframes oeSpin{to{transform:rotate(360deg)}}
#oe .oe-rem{color:#ffd27a;font-weight:bold;margin:4px 0}
#oe .oe-panel.end{width:min(440px,94vw)}
#oe .oe-poster{position:relative;width:min(240px,58vw);aspect-ratio:420/584;margin:0 auto 10px;background:url(img/oeste-cartel.jpg) center/cover;color:#3a1c06;display:flex;flex-direction:column;align-items:center;padding:8% 9% 6%;box-sizing:border-box;box-shadow:0 8px 24px rgba(0,0,0,.6);transform:rotate(-2deg);animation:oePoster .7s cubic-bezier(.2,1.5,.5,1)}
@keyframes oePoster{from{transform:rotate(-14deg) scale(.4);opacity:0}}
#oe .oe-w1{font-family:'Rye',Georgia;font-size:clamp(1.5rem,6vw,2.1rem);line-height:1}
#oe .oe-wfig{flex:1;width:70%;margin:6px 0 4px;background:center/contain no-repeat;filter:sepia(1) brightness(.5)}
#oe .oe-wname{font-family:'Rye',Georgia;font-size:clamp(.95rem,4vw,1.25rem);text-align:center;line-height:1.1;overflow-wrap:anywhere}
#oe .oe-wscore{font-family:'Rye',Georgia;font-size:clamp(1.3rem,5vw,1.7rem)}
#oe .oe-wcrime,#oe .oe-wrew{font-size:.72rem;text-align:center;font-style:italic;line-height:1.2}
#oe .oe-note{position:absolute;z-index:8;top:56px;left:50%;transform:translateX(-50%);width:max-content;max-width:90vw;padding:9px 16px;border-radius:12px;background:rgba(20,8,2,.92);border:1.5px solid #ffd27a;color:#ffe7c4;text-align:center;opacity:0;pointer-events:none}#oe .oe-note.go{animation:oeNote 4.5s ease forwards}
@keyframes oeNote{0%{opacity:0;transform:translate(-50%,-10px)}8%,85%{opacity:1;transform:translate(-50%,0)}100%{opacity:0}}
#oe .oe-x{position:absolute;z-index:6;top:8px;right:10px;width:40px;height:40px;border-radius:50%;border:1.5px solid rgba(255,210,122,.6);background:rgba(20,8,2,.6);color:#ffe2a8;font-size:1.1rem;cursor:pointer}
#t-oeste{display:flex;align-items:center;gap:12px;width:min(440px,92vw);margin:12px auto 0;padding:10px 14px;border-radius:14px;border:2px solid #ffb24a;background:linear-gradient(100deg,rgba(40,14,4,.92),rgba(150,60,14,.88)),url(img/oeste-fondo.jpg) center/cover;color:#fff0d0;text-align:left;cursor:pointer;font-family:var(--body,Georgia);box-shadow:0 0 22px rgba(255,140,40,.35)}
#t-oeste .oc-fig{flex:0 0 40px;height:54px;background:url(img/oeste-vaquero.png) center/contain no-repeat;filter:invert(.9) sepia(1) saturate(2) hue-rotate(-10deg)}
#t-oeste strong{display:block;font-family:'Rye',var(--display,Georgia);font-weight:normal;font-size:1.1rem;color:#ffd890}#t-oeste small{color:#f3d8b0;font-size:.85rem;line-height:1.35}
@media (max-width:760px){
  #oe .oe-card{width:94vw;top:9%;max-height:62vh;padding:12px 12px 10px}
  #oe .oe-gun{height:30vh;width:34vw;bottom:2%}
  #oe .oe-tag{min-height:38px}
  #oe .oe-big{top:30%}
}
@media (max-width:760px) and (orientation:portrait){#oe .oe-gun{height:27vh}#oe .oe-fire{width:60px;height:60px}}
@media (min-width:761px){#oe .oe-ans{grid-template-columns:1fr 1fr}}
@media (max-height:520px){#oe .oe-card{top:4%;max-height:90vh;width:min(560px,58vw)}#oe .oe-gun{height:62vh;width:20vw}#oe .oe-ans{grid-template-columns:1fr 1fr}}
`;
  document.head.appendChild(st);
}
if (location.hash === '#debug') window.__oeste = Oeste;

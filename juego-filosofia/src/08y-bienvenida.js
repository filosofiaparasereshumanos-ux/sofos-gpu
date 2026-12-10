// ============================================================================
//  LA INVITACIÓN A ATENAS: un enlace para compartir por WhatsApp
//  (grecia.html o index.html?bienvenida=1) que abre una bienvenida para quien
//  llega por primera vez: una voz le explica el juego y le propone una visita
//  guiada a la Atenas clásica. El recorrido avanza solo; después de cada
//  pensador aparece una «pregunta relámpago» (si no contesta, la visita sigue
//  igual) con el concepto que acaba de aprender. Al terminar Atenas: el balance
//  y cuatro caminos (seguir el viaje, jugar, un duelo con un amigo, invitar).
// ============================================================================
const Bienvenida = {
  EN: document.documentElement.lang === 'en',
  on: false, ok: 0, n: 0, seen: null, a: null,
  T: document.documentElement.lang === 'en' ? {
    eyebrow: 'An invitation', h: 'Odyssey of Reason', sub: 'A guided visit to classical Athens',
    lead: 'Socrates, Plato and Aristotle will speak to you in their own voices. You don\'t need to touch anything: the tour moves on by itself.',
    chips: [['🏛️', '40 worlds', 'from Sumer to the cosmos'], ['🗣️', '250+ thinkers', 'each one with their own voice'], ['⚡', 'Lightning questions', 'to test what you learn'], ['🏅', 'Debates and medals', 'win with ideas, not weapons']],
    go: '▶ Start the journey through Athens', mine: 'I\'d rather play myself', listen: '🔊 Listening to the welcome…', skipV: 'Skip ⏭', mins: 'about 10 minutes · with sound',
    qh: '⚡ Lightning question', qt: (s) => `What did ${s} just teach you?`, qok: 'Correct!', qbad: 'Not quite.', qnone: 'Time\'s up. Here is the answer:', concept: 'Concept', next: 'Continue ▶', auto: (n) => `The tour continues in ${n} s`,
    endH: 'You have visited classical Athens', endS: (k, n) => n ? `You answered ${k} of ${n} lightning questions correctly.` : 'You listened to the thinkers of Athens.',
    learned: 'Ideas you take with you', cont: (w) => `🎧 Continue the tour: ${w}`, play: '🎮 Play myself in Athens', duel: '🤠 Challenge a friend to a duel', share: '💬 Invite a friend on WhatsApp', close: 'Close',
    msg: '🏛️ I invite you on a guided visit to classical Athens: Socrates, Plato and Aristotle speak to you in their own voices, with lightning questions along the way. You don\'t need to do anything, the tour moves on by itself. Odyssey of Reason ▶',
    card: 'Guided visit to Athens', cardS: 'Watch it yourself or invite someone on WhatsApp', cardSee: '▶ Watch', cardInv: '💬 Invite',
  } : {
    eyebrow: 'Una invitación', h: 'Odisea de la Razón', sub: 'Una visita guiada a la Atenas clásica',
    lead: 'Sócrates, Platón y Aristóteles te hablarán con su propia voz. No tienes que tocar nada: el recorrido avanza solo.',
    chips: [['🏛️', '40 mundos', 'de Sumer al cosmos'], ['🗣️', 'Más de 250 pensadores', 'cada uno con su voz'], ['⚡', 'Preguntas relámpago', 'para poner a prueba lo que aprendes'], ['🏅', 'Debates y medallas', 'se gana con ideas, no con armas']],
    go: '▶ Empezar el viaje por Atenas', mine: 'Prefiero jugar yo', listen: '🔊 Escuchando la bienvenida…', skipV: 'Saltar ⏭', mins: 'unos 10 minutos · con sonido',
    qh: '⚡ Pregunta relámpago', qt: (s) => `¿Qué te acaba de enseñar ${s}?`, qok: '¡Correcto!', qbad: 'No exactamente.', qnone: 'Se acabó el tiempo. La respuesta es:', concept: 'Concepto', next: 'Seguir ▶', auto: (n) => `El recorrido sigue en ${n} s`,
    endH: 'Has visitado la Atenas clásica', endS: (k, n) => n ? `Respondiste bien ${k} de ${n} preguntas relámpago.` : 'Escuchaste a los pensadores de Atenas.',
    learned: 'Ideas que te llevas', cont: (w) => `🎧 Seguir el recorrido: ${w}`, play: '🎮 Jugar yo en Atenas', duel: '🤠 Retar a un amigo a un duelo', share: '💬 Invitar a un amigo por WhatsApp', close: 'Cerrar',
    msg: '🏛️ Te invito a una visita guiada por la Atenas clásica: Sócrates, Platón y Aristóteles te hablan con su propia voz, con preguntas relámpago por el camino. No tienes que hacer nada, el recorrido avanza solo. Odisea de la Razón ▶',
    card: 'Visita guiada a Atenas', cardS: 'Mírala tú o invita a alguien por WhatsApp', cardSee: '▶ Ver', cardInv: '💬 Invitar',
  },
  AI() { return ERAS.findIndex((e) => e.id === 'atenas'); },
  ci() { return Recorrido.order().indexOf(this.AI()); },
  link() { const p = location.pathname.replace(/[^/]*$/, ''); return location.origin + p + (this.EN ? 'grecia-en.html' : 'grecia.html'); },
  hit(k) { try { Metricas.hit(k, 'atenas'); } catch (e) { /* nada */ } },
  share() {
    const text = this.T.msg, url = this.link(); this.hit('bienvenida_invita');
    try { if (navigator.share && IS_TOUCH) { navigator.share({ text, url }).catch(() => {}); return; } } catch (e) { /* nada */ }
    window.open('https://wa.me/?text=' + encodeURIComponent(text + ' ' + url), '_blank');
  },
  voice(name, cb) {
    this.hush(); const a = document.createElement('audio'); a.src = 'audio/entradas/' + (this.EN ? 'en-' : '') + name + '.mp3'; a.volume = 1; this.a = a;
    const done = () => { if (this.a !== a) return; this.a = null; cb && cb(); };
    a.addEventListener('ended', done); a.addEventListener('error', done); const p = a.play(); if (p && p.catch) p.catch(done);
  },
  hush() { const a = this.a; this.a = null; if (a) try { a.pause(); } catch (e) { /* nada */ } },
  // ---------------------------------------------------------------- la pantalla de bienvenida
  el() {
    let el = document.getElementById('bv'); if (el) return el; const T = this.T;
    el = document.createElement('div'); el.id = 'bv'; el.hidden = true;
    el.innerHTML = '<div class="bv-bg"></div><div class="bv-shade"></div><div class="bv-motes"></div><div class="bv-box"><div class="bv-eye"></div><h1></h1><h2></h2><p class="bv-lead"></p><div class="bv-chips"></div><div class="bv-act"><button class="bv-go"></button><small class="bv-min"></small><button class="bv-mine"></button></div><div class="bv-listen" hidden><span></span><button class="bv-skip"></button></div></div>';
    document.body.appendChild(el);
    el.querySelector('.bv-eye').textContent = T.eyebrow; el.querySelector('h1').textContent = T.h; el.querySelector('h2').textContent = T.sub; el.querySelector('.bv-lead').textContent = T.lead;
    el.querySelector('.bv-go').textContent = T.go; el.querySelector('.bv-mine').textContent = T.mine; el.querySelector('.bv-min').textContent = T.mins;
    el.querySelector('.bv-listen span').textContent = T.listen; el.querySelector('.bv-skip').textContent = T.skipV;
    const ch = el.querySelector('.bv-chips'); for (const [i, t, d] of T.chips) { const c = document.createElement('div'); c.className = 'bv-chip'; c.innerHTML = '<b></b><span><strong></strong><small></small></span>'; c.querySelector('b').textContent = i; c.querySelector('strong').textContent = t; c.querySelector('small').textContent = d; ch.appendChild(c); }
    el.querySelector('.bv-go').addEventListener('click', () => this.begin());
    el.querySelector('.bv-mine').addEventListener('click', () => { this.hit('bienvenida_juega'); this.hush(); el.hidden = true; });
    el.querySelector('.bv-skip').addEventListener('click', () => { this.hush(); this.launch(); });
    return el;
  },
  show() { const el = this.el(); el.classList.remove('listening'); el.querySelector('.bv-listen').hidden = true; el.querySelector('.bv-act').hidden = false; el.hidden = false; this.hit('bienvenida_abre'); },
  begin() {
    try { Audio.init && Audio.init(); Audio.click && Audio.click(); } catch (e) { /* nada */ }
    const el = this.el(); el.classList.add('listening'); el.querySelector('.bv-act').hidden = true; el.querySelector('.bv-listen').hidden = false; this.hit('bienvenida_empieza');
    this.voice('bv-hola', () => this.launch());
  },
  launch() {
    const el = this.el(); el.hidden = true; this.on = true; this.ok = 0; this.n = 0; this.seen = new Set();
    Recorrido.mode = 'resumen'; Recorrido.start(Math.max(0, this.ci()));
  },
  // ---------------------------------------------------------------- pregunta relámpago
  quiz(s, cb) {
    const d = s.data; if (!d || !d.q || !d.q.length || this.seen.has(d.id)) return cb(); this.seen.add(d.id);
    const T = this.T; const g = Recorrido.gen; const x = d.q[Math.floor(Math.random() * Math.min(3, d.q.length))];
    const opts = x.a.map((t, k) => ({ t, ok: k === 0 })); for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    let el = document.getElementById('bv-q'); if (!el) { el = document.createElement('div'); el.id = 'bv-q'; (document.getElementById('app') || document.body).appendChild(el); }
    el.innerHTML = '<div class="bq-card"><div class="bq-h"></div><div class="bq-t"></div><div class="bq-q"></div><div class="bq-o"></div><div class="bq-r" hidden><b></b><p class="bq-e"></p><div class="bq-c"><small></small><strong></strong><p></p></div><div class="bq-n"><span></span><button></button></div></div><div class="bq-bar"><i></i></div></div>';
    el.querySelector('.bq-h').textContent = T.qh; el.querySelector('.bq-t').textContent = T.qt(d.short || d.name); el.querySelector('.bq-q').textContent = x.q;
    el.hidden = false; this.n++;
    const TQ = 16000; const bar = el.querySelector('.bq-bar i'); bar.style.transition = 'none'; bar.style.width = '100%'; requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transition = `width ${TQ}ms linear`; bar.style.width = '0%'; }));
    let done = false, tA = 0, tI = 0;
    const finish = () => { clearTimeout(tA); clearInterval(tI); el.hidden = true; if (g === Recorrido.gen && Recorrido.on) cb(); };
    const resolve = (k) => {
      if (done) return; done = true; clearTimeout(tA); const bs = el.querySelectorAll('.bq-o button'); const good = k >= 0 && opts[k].ok; if (good) this.ok++;
      bs.forEach((b, j) => { b.disabled = true; if (opts[j].ok) b.classList.add('ok'); else if (j === k) b.classList.add('bad'); });
      try { good ? (Audio.correct ? Audio.correct() : Audio.click && Audio.click()) : (Audio.wrong && Audio.wrong()); } catch (e) { /* nada */ }
      el.querySelector('.bq-bar').hidden = true; const r = el.querySelector('.bq-r'); r.hidden = false; r.classList.toggle('good', good);
      r.querySelector('b').textContent = k < 0 ? T.qnone + ' ' + opts.find((o) => o.ok).t : good ? T.qok : T.qbad; r.querySelector('.bq-e').textContent = x.e || '';
      const c = r.querySelector('.bq-c'); if (d.concept) { c.hidden = false; c.querySelector('small').textContent = T.concept; c.querySelector('strong').textContent = d.concept.name; c.querySelector('p').textContent = d.concept.text; } else c.hidden = true;
      const nb = r.querySelector('.bq-n button'); nb.textContent = T.next; nb.onclick = finish; let left = 14; const sp = r.querySelector('.bq-n span');
      const tick = () => { sp.textContent = T.auto(left); if (left-- <= 0) finish(); }; tick(); tI = setInterval(tick, 1000);
    };
    const box = el.querySelector('.bq-o'); opts.forEach((o, k) => { const b = document.createElement('button'); b.textContent = o.t; b.addEventListener('click', () => resolve(k)); box.appendChild(b); });
    tA = setTimeout(() => resolve(-1), TQ);
  },
  // ---------------------------------------------------------------- final de Atenas
  end() {
    this.on = false; Recorrido.stop(); const T = this.T; const AI = this.AI(); const O = Recorrido.order(); const nci = this.ci() + 1; const nx = ERAS[O[nci]];
    achieve('ateniense'); this.hit('bienvenida_termina');
    let el = document.getElementById('bv-end'); if (!el) { el = document.createElement('div'); el.id = 'bv-end'; document.body.appendChild(el); }
    el.innerHTML = '<div class="be-card"><div class="be-h"></div><p class="be-s"></p><div class="be-l"></div><div class="be-ideas"></div><div class="be-b"></div><button class="be-x" aria-label="✕">✕</button></div>';
    el.querySelector('.be-h').textContent = '🏛️ ' + T.endH; el.querySelector('.be-s').textContent = T.endS(this.ok, this.n); el.querySelector('.be-l').textContent = T.learned;
    const ideas = el.querySelector('.be-ideas'); for (const s of ERAS[AI].sages) if (s.concept) { const i = document.createElement('div'); i.innerHTML = '<strong></strong><small></small>'; i.querySelector('strong').textContent = s.concept.name; i.querySelector('small').textContent = s.short || s.name; ideas.appendChild(i); }
    const bb = el.querySelector('.be-b'); const close = () => { el.hidden = true; this.hush(); };
    const add = (t, cls, f) => { const b = document.createElement('button'); b.className = cls; b.textContent = t; b.addEventListener('click', () => { try { Audio.click && Audio.click(); } catch (e) { /* nada */ } f(); }); bb.appendChild(b); };
    if (nx) add(T.cont(nx.name), 'be-p', () => { close(); Recorrido.mode = 'resumen'; Recorrido.start(nci); });
    add(T.play, '', () => { close(); this.hit('bienvenida_juega_fin'); });
    if (typeof Oeste !== 'undefined') add(T.duel, '', () => { close(); Oeste.open(); });
    add(T.share, 'be-wa', () => this.share());
    el.querySelector('.be-x').addEventListener('click', close);
    el.hidden = false; this.voice('bv-fin');
  },
  // ---------------------------------------------------------------- tarjeta en la portada
  card() {
    if (document.getElementById('bv-card')) return; const anchor = document.getElementById('rc-tcard'); if (!anchor) return; const T = this.T;
    const c = document.createElement('div'); c.id = 'bv-card'; c.innerHTML = '<b>🏛️</b><span><strong></strong><small></small></span><button class="bc-see"></button><button class="bc-inv"></button>';
    c.querySelector('strong').textContent = T.card; c.querySelector('small').textContent = T.cardS; c.querySelector('.bc-see').textContent = T.cardSee; c.querySelector('.bc-inv').textContent = T.cardInv;
    c.querySelector('.bc-see').addEventListener('click', () => this.show()); c.querySelector('.bc-inv').addEventListener('click', () => this.share());
    anchor.after(c);
  },
  boot() {
    const q = new URLSearchParams(location.search); if (!q.get('bienvenida') && !q.get('atenas')) return;
    try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) { /* nada */ }
    setTimeout(() => this.show(), 900);
  },
};
ACH.push({ id: 'ateniense', i: '🏛️', n: 'Ciudadano de Atenas', d: 'Completa la visita guiada a la Atenas clásica.' });
{
  // después de cada pensador de Atenas, la pregunta relámpago
  const sa0 = Recorrido.sayAll.bind(Recorrido);
  Recorrido.sayAll = function (who, name, parts, cb) { if (Bienvenida.on && who && who.data && !who.npc && who.data.q) return sa0(who, name, parts, () => Bienvenida.quiz(who, cb)); return sa0(who, name, parts, cb); };
  // al salir de Atenas, el balance en lugar del mundo siguiente
  const ge0 = Recorrido.goEra.bind(Recorrido);
  Recorrido.goEra = function (first) { if (Bienvenida.on && !first && this.ci > Bienvenida.ci()) return Bienvenida.end(); return ge0(first); };
  const st0 = Recorrido.stop.bind(Recorrido);
  Recorrido.stop = function () { const q = document.getElementById('bv-q'); if (q) q.hidden = true; if (Bienvenida.on) Bienvenida.on = false; return st0(); };
  setTimeout(() => Bienvenida.boot(), 650); setTimeout(() => Bienvenida.card(), 300); setInterval(() => Bienvenida.card(), 3000);
  const st = document.createElement('style');
  st.textContent = `
body.rc-on #guia,body.rc-on .gpop{display:none !important}
#bv{position:fixed;inset:0;z-index:95;overflow:hidden;background:#1a1006;color:#fff6e2;font-family:var(--body,Georgia);display:flex;align-items:center;justify-content:center}
#bv[hidden],#bv-q[hidden],#bv-end[hidden]{display:none}
#bv .bv-bg{position:absolute;inset:-6%;background:url(img/bienvenida.jpg) center/cover;animation:bvKen 38s ease-in-out infinite alternate}
#bv.listening .bv-bg{background-image:url(img/bienvenida2.jpg);animation-duration:60s}
@keyframes bvKen{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.14) translate(-2.5%,-1.5%)}}
#bv .bv-shade{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 40%,rgba(20,10,0,.15),rgba(12,6,0,.78) 72%),linear-gradient(transparent 40%,rgba(10,5,0,.85))}
#bv .bv-motes{position:absolute;inset:0;pointer-events:none;background-image:radial-gradient(rgba(255,226,160,.7) 1px,transparent 1.6px),radial-gradient(rgba(255,210,140,.45) 1px,transparent 1.8px);background-size:160px 140px,110px 90px;animation:bvMote 30s linear infinite;opacity:.6}
@keyframes bvMote{to{background-position:200px -700px,-160px -500px}}
#bv .bv-box{position:relative;width:min(760px,92vw);max-height:94vh;overflow:auto;text-align:center;padding:18px 16px}
#bv .bv-eye{letter-spacing:.32em;text-transform:uppercase;font-size:.78rem;color:#f0c770}
#bv h1{font-family:var(--display,Georgia);font-weight:normal;font-size:clamp(2.1rem,7vw,4rem);margin:.15em 0 0;color:#ffe6ae;text-shadow:0 3px 18px rgba(0,0,0,.8),0 0 40px rgba(255,190,90,.35)}
#bv h2{font-family:var(--display,Georgia);font-weight:normal;font-size:clamp(1rem,3vw,1.45rem);margin:.2em 0 .6em;color:#fff1d2}
#bv .bv-lead{font-size:clamp(.98rem,2.4vw,1.12rem);line-height:1.5;max-width:600px;margin:0 auto 14px;text-shadow:0 2px 8px #000}
#bv .bv-chips{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;margin:0 auto 16px;max-width:620px}
#bv .bv-chip{display:flex;gap:9px;align-items:center;text-align:left;padding:9px 11px;border-radius:12px;background:rgba(20,12,4,.62);border:1px solid rgba(240,199,112,.45);backdrop-filter:blur(3px)}
#bv .bv-chip b{font-size:1.45rem}#bv .bv-chip span{display:flex;flex-direction:column}#bv .bv-chip strong{color:#ffe2a0;font-weight:normal;font-family:var(--display,Georgia)}#bv .bv-chip small{color:#e6d6b4;font-size:.8rem}
#bv .bv-act{display:flex;flex-direction:column;align-items:center;gap:8px}
#bv .bv-go{font:inherit;font-size:clamp(1.05rem,3vw,1.3rem);padding:15px 28px;border-radius:999px;border:0;cursor:pointer;color:#2a1600;background:linear-gradient(180deg,#ffe39a,#e2a63c);box-shadow:0 6px 26px rgba(255,180,60,.45),inset 0 -3px 0 rgba(0,0,0,.18);animation:bvPulse 2.4s ease-in-out infinite}
@keyframes bvPulse{50%{box-shadow:0 6px 40px rgba(255,190,70,.75),inset 0 -3px 0 rgba(0,0,0,.18);transform:scale(1.03)}}
#bv .bv-min{color:#e8d7b2;font-size:.82rem}
#bv .bv-mine{font:inherit;font-size:.92rem;background:none;border:0;color:#f3e2bd;text-decoration:underline;cursor:pointer;padding:6px}
#bv .bv-listen{display:flex;flex-direction:column;align-items:center;gap:10px;font-size:1.05rem;color:#ffe9b8}
#bv .bv-listen span{animation:bvBlink 1.6s ease-in-out infinite}@keyframes bvBlink{50%{opacity:.55}}
#bv .bv-skip{font:inherit;padding:9px 18px;border-radius:999px;border:1px solid rgba(240,199,112,.7);background:rgba(30,18,6,.75);color:#fff1d2;cursor:pointer}
#bv.listening .bv-chips,#bv.listening .bv-lead{opacity:.85}
#bv-q{position:absolute;inset:0;z-index:45;display:flex;align-items:center;justify-content:center;background:rgba(10,6,2,.45);padding:14px}
#bv-q .bq-card{position:relative;width:min(560px,100%);max-height:92%;overflow:auto;padding:18px 16px 14px;border-radius:18px;background:linear-gradient(170deg,rgba(44,28,10,.97),rgba(18,11,4,.97));border:1px solid #e9bb5c;box-shadow:0 14px 50px rgba(0,0,0,.7),0 0 30px rgba(255,190,80,.18);color:#fff4dc;animation:bqIn .35s ease-out}
@keyframes bqIn{from{transform:translateY(16px) scale(.97);opacity:0}}
#bv-q .bq-h{letter-spacing:.2em;text-transform:uppercase;font-size:.78rem;color:#ffd36a}
#bv-q .bq-t{color:#d9c59c;font-size:.9rem;margin:2px 0 8px}
#bv-q .bq-q{font-family:var(--display,Georgia);font-size:clamp(1.05rem,3vw,1.28rem);line-height:1.35;margin-bottom:12px;color:#ffeccb}
#bv-q .bq-o{display:grid;gap:8px}
#bv-q .bq-o button{font:inherit;text-align:left;padding:11px 13px;border-radius:12px;border:1px solid rgba(233,187,92,.55);background:rgba(255,255,255,.05);color:#fff4dc;cursor:pointer}
#bv-q .bq-o button.ok{background:rgba(70,160,90,.35);border-color:#7ee39a}#bv-q .bq-o button.bad{background:rgba(180,60,50,.35);border-color:#ff8f80}
#bv-q .bq-bar{height:5px;border-radius:9px;background:rgba(255,255,255,.12);margin-top:12px;overflow:hidden}#bv-q .bq-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffd36a,#ff9a3c)}
#bv-q .bq-r{margin-top:12px}#bv-q .bq-r>b{display:block;font-size:1.1rem;color:#ffb6a6}#bv-q .bq-r.good>b{color:#9df0b3}
#bv-q .bq-e{margin:6px 0 10px;line-height:1.45;color:#efe1c0}
#bv-q .bq-c{padding:10px 12px;border-radius:12px;background:rgba(255,211,106,.1);border-left:3px solid #ffd36a}
#bv-q .bq-c small{display:block;letter-spacing:.16em;text-transform:uppercase;font-size:.7rem;color:#d8b25a}#bv-q .bq-c strong{font-family:var(--display,Georgia);font-weight:normal;font-size:1.15rem;color:#ffe2a0}#bv-q .bq-c p{margin:4px 0 0;line-height:1.45;font-size:.93rem}
#bv-q .bq-n{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;color:#bfae8e;font-size:.85rem}
#bv-q .bq-n button{font:inherit;padding:10px 18px;border-radius:999px;border:0;background:linear-gradient(180deg,#ffe39a,#e2a63c);color:#2a1600;cursor:pointer}
#bv-end{position:fixed;inset:0;z-index:94;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(ellipse at center,rgba(40,24,6,.55),rgba(8,4,0,.88)),url(img/bienvenida2.jpg) center/cover}
#bv-end .be-card{position:relative;width:min(600px,100%);max-height:94vh;overflow:auto;padding:22px 18px 16px;border-radius:20px;background:rgba(22,14,5,.92);border:1px solid #e9bb5c;color:#fff4dc;text-align:center;box-shadow:0 16px 60px rgba(0,0,0,.7)}
#bv-end .be-h{font-family:var(--display,Georgia);font-size:clamp(1.3rem,4vw,1.8rem);color:#ffe2a0;margin-right:24px;margin-left:24px}
#bv-end .be-s{color:#f0e0bc;margin:6px 0 12px}
#bv-end .be-l{letter-spacing:.18em;text-transform:uppercase;font-size:.72rem;color:#d8b25a;margin-bottom:6px}
#bv-end .be-ideas{display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:16px}
#bv-end .be-ideas div{display:flex;flex-direction:column;padding:6px 11px;border-radius:10px;background:rgba(255,211,106,.1);border:1px solid rgba(233,187,92,.4)}#bv-end .be-ideas strong{font-weight:normal;color:#ffe9bd}#bv-end .be-ideas small{color:#bfa880;font-size:.72rem}
#bv-end .be-b{display:grid;gap:8px}
#bv-end .be-b button{font:inherit;padding:12px 14px;border-radius:14px;border:1px solid rgba(233,187,92,.6);background:rgba(50,32,10,.85);color:#fff4dc;cursor:pointer}
#bv-end .be-b button.be-p{background:linear-gradient(180deg,#ffe39a,#e2a63c);color:#2a1600;border:0;font-size:1.05rem}
#bv-end .be-b button.be-wa{background:#1f8f4e;border-color:#3ccf7a}
#bv-end .be-x{position:absolute;top:10px;right:10px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(233,187,92,.6);background:rgba(0,0,0,.4);color:#fff;cursor:pointer}
#bv-card{display:flex;align-items:center;gap:10px;width:min(440px,92vw);margin:8px auto 0;padding:8px 10px 8px 14px;border-radius:12px;border:1px solid var(--gold,#d8b25a);background:linear-gradient(150deg,rgba(90,60,20,.88),rgba(30,18,6,.92));color:#fff4dc;font-family:var(--body,Georgia);text-align:left}
#bv-card>b{font-size:1.5rem}#bv-card span{display:flex;flex-direction:column;flex:1;min-width:0}#bv-card small{color:#e6d3ab;font-size:.78rem}
#bv-card button{font:inherit;font-size:.82rem;padding:8px 10px;border-radius:10px;border:1px solid rgba(233,187,92,.6);background:rgba(0,0,0,.3);color:#fff4dc;cursor:pointer;white-space:nowrap}#bv-card .bc-inv{background:#1f8f4e;border-color:#3ccf7a}
@media (max-width:520px){#bv .bv-chips{grid-template-columns:1fr}#bv .bv-chip:nth-child(n+3){display:none}#bv-card small{display:none}}
`;
  document.head.appendChild(st);
}
if (location.hash === '#debug') window.__bv = Bienvenida;

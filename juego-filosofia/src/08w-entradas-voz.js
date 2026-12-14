// ============================================================================
//  LA ENTRADA DE CADA MUNDO, NARRADA
//  Al llegar a un mundo, una voz de narrador (grabada con ElevenLabs) lee su
//  nombre, el texto de la entrada y la cita. La música baja mientras habla. Se
//  puede apagar con el botón 🔊 de la entrada; al pulsar «Entrar» se calla.
//  En el recorrido narrado, se espera a que termine antes de entrar.
// ============================================================================
const IntroVoz = {
  KEY: 'odisea-razon.entradas-voz', a: null, playing: false, idx: -1,
  T: document.documentElement.lang === 'en' ? { on: '🔊 Narration on', off: '🔇 Narration off', play: '▶ Listen to the narration' } : { on: '🔊 Narración activada', off: '🔇 Narración apagada', play: '▶ Escuchar la narración' },
  on() { return store.get(this.KEY, true) !== false && G.settings.voices !== false; },
  src(id) { return 'audio/entradas/' + (document.documentElement.lang === 'en' ? 'en-' : '') + id + '.mp3'; },
  // suena por el mismo canal de audio que las voces de los pensadores (Web Audio), que el teléfono ya
  // desbloqueó con el primer toque: un <audio> nuevo que empieza solo lo bloquean iPhone y algunos Android
  play(idx) {
    this.stop(); const e = ERAS[idx]; if (!e || !this.on()) return; this.idx = idx; this.blocked = false;
    const vol = Math.min(1.3, 0.6 + (G.settings.sfx ?? 0.85) * 0.6); const me = { stopped: false, stop() { this.stopped = true; } }; this.a = me;
    const done = () => { if (this.a !== me) return; this.playing = false; this.a = null; this.paint(); };
    const blocked = () => { if (this.a !== me) return; this.playing = false; this.a = null; this.blocked = true; this.paint(); };
    const c = typeof Audio !== 'undefined' && Audio.ctx;
    if (c) {
      if (c.state === 'suspended') try { c.resume(); } catch (er) { /* nada */ }
      const url = this.src(e.id); this.buf = this.buf || new Map();
      const pr = this.buf.get(url) || fetch(url).then((r) => { if (!r.ok) throw new Error('audio ' + r.status); return r.arrayBuffer(); }).then((ab) => new Promise((res, rej) => { const q = c.decodeAudioData(ab, res, rej); if (q && q.then) q.then(res, rej); }));
      if (!this.buf.has(url)) { this.buf.clear(); this.buf.set(url, pr); }
      pr.then((b) => {
        if (this.a !== me || me.stopped) return;
        const g = c.createGain(); g.gain.value = vol; g.connect(c.destination); const sN = c.createBufferSource(); sN.buffer = b; sN.connect(g);
        sN.onended = done; me.stop = function () { this.stopped = true; try { sN.onended = null; sN.stop(); } catch (er) { /* nada */ } };
        sN.start(0); this.playing = true; this.paint();
        // si el canal sigue suspendido (bloqueado), se ofrece el botón para escucharla con un toque
        setTimeout(() => { if (this.a === me && c.state !== 'running') { me.stop(); blocked(); } }, 900);
      }, () => this.playEl(me, e, vol, done, blocked));
    } else this.playEl(me, e, vol, done, blocked);
    this.paint();
  },
  playEl(me, e, vol, done, blocked) {
    if (this.a !== me) return; const a = document.createElement('audio'); a.src = this.src(e.id); a.volume = Math.min(1, vol);
    me.stop = function () { this.stopped = true; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (er) { /* nada */ } };
    a.addEventListener('playing', () => { if (this.a === me) { this.playing = true; this.paint(); } }); a.addEventListener('ended', done); a.addEventListener('error', done);
    const p = a.play(); if (p && p.catch) p.catch((er) => (er && er.name === 'NotAllowedError' ? blocked() : done()));
  },
  stop() { const a = this.a; this.a = null; this.playing = false; if (a) try { a.stop(); } catch (e) { /* nada */ } this.paint(); },
  btn() {
    let b = document.getElementById('i-voz'); if (b) return b; const box = document.querySelector('#intro .btns'); if (!box) return null;
    b = document.createElement('button'); b.id = 'i-voz'; b.className = 'btn ghost'; b.type = 'button';
    b.addEventListener('click', () => { try { Audio.init && Audio.init(); if (Audio.ctx && Audio.ctx.state !== 'running') Audio.ctx.resume(); } catch (e) { /* nada */ } if (this.blocked || (this.on() && !this.a)) { store.set(this.KEY, true); this.play(G.eraIdx); return; } const v = !this.on(); store.set(this.KEY, v); if (v) this.play(G.eraIdx); else this.stop(); this.paint(); });
    box.appendChild(b); return b;
  },
  paint() { const b = this.btn(); if (!b) return; const T = this.T; b.textContent = !this.on() ? T.off : this.playing || this.a ? T.on : T.play; b.classList.toggle('iv-play', this.on() && !this.playing && !this.a); },
};
{
  const se0 = startEra; // eslint-disable-line no-undef
  startEra = function (idx, fresh) { const r = se0(idx, fresh); IntroVoz.t0 = performance.now(); try { const e = ERAS[idx]; if (e && IntroVoz.on() && typeof Audio !== 'undefined' && Audio.ctx) { const url = IntroVoz.src(e.id); IntroVoz.buf = IntroVoz.buf || new Map(); if (!IntroVoz.buf.has(url)) { const c = Audio.ctx; IntroVoz.buf.clear(); const pr = fetch(url).then((x) => { if (!x.ok) throw new Error('audio'); return x.arrayBuffer(); }).then((ab) => new Promise((res, rej) => { const q = c.decodeAudioData(ab, res, rej); if (q && q.then) q.then(res, rej); })); pr.catch(() => IntroVoz.buf.delete(url)); IntroVoz.buf.set(url, pr); } } } catch (er) { /* nada */ } IntroVoz.stop(); IntroVoz.paint(); setTimeout(() => { if (G.state === 'intro' && G.eraIdx === idx && !document.getElementById('intro').hidden) IntroVoz.play(idx); }, 650); return r; }; // eslint-disable-line no-global-assign
  const ee0 = enterEra; // eslint-disable-line no-undef
  enterEra = function () { IntroVoz.stop(); return ee0(); }; // eslint-disable-line no-global-assign
  // cualquier otra salida de la entrada (volver al menú, viajar) también la calla
  setInterval(() => { if (IntroVoz.a && G.state !== 'intro') IntroVoz.stop(); }, 500);
  // la música baja mientras habla el narrador
  if (typeof Track !== 'undefined') { const tu0 = Track.update.bind(Track); Track.update = function () { tu0(); if (!IntroVoz.playing) return; try { if (this.gain) this.gain.gain.value *= 0.3; else if (this.el) this.el.volume *= 0.3; } catch (e) { /* nada */ } }; }
  // en el recorrido narrado, la entrada se escucha entera antes de entrar: el recorrido pulsa «Entrar»
  // cada poco; mientras habla el narrador, esa pulsación automática espera (la del jugador, no)
  { const b = document.getElementById('b-enter'); if (b) { const c0 = HTMLElement.prototype.click; b.click = function () { if (typeof Recorrido !== 'undefined' && Recorrido.on && G.state === 'intro' && (IntroVoz.a || (IntroVoz.on() && performance.now() - (IntroVoz.t0 || 0) < 1600))) return; c0.call(b); }; } }
}
{ const st = document.createElement('style'); st.textContent = '#i-voz.iv-play{border-color:#ffd36a !important;color:#ffe9b0 !important;animation:ivP 1.6s ease-in-out infinite}@keyframes ivP{50%{box-shadow:0 0 18px rgba(255,211,106,.6)}}'; document.head.appendChild(st); }
if (location.hash === '#debug') window.__introvoz = IntroVoz;

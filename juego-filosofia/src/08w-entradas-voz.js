// ============================================================================
//  LA ENTRADA DE CADA MUNDO, NARRADA
//  Al llegar a un mundo, una voz de narrador (grabada con ElevenLabs) lee su
//  nombre, el texto de la entrada y la cita. La música baja mientras habla. Se
//  puede apagar con el botón 🔊 de la entrada; al pulsar «Entrar» se calla.
//  En el recorrido narrado, se espera a que termine antes de entrar.
// ============================================================================
const IntroVoz = {
  KEY: 'odisea-razon.entradas-voz', a: null, playing: false, idx: -1,
  T: document.documentElement.lang === 'en' ? { on: '🔊 Narration on', off: '🔇 Narration off' } : { on: '🔊 Narración activada', off: '🔇 Narración apagada' },
  on() { return store.get(this.KEY, true) !== false && G.settings.voices !== false; },
  src(id) { return 'audio/entradas/' + (document.documentElement.lang === 'en' ? 'en-' : '') + id + '.mp3'; },
  play(idx) {
    this.stop(); const e = ERAS[idx]; if (!e || !this.on()) return; this.idx = idx;
    const a = document.createElement('audio'); a.preload = 'auto'; a.src = this.src(e.id); this.a = a;
    a.volume = Math.min(1, 0.55 + (G.settings.sfx ?? 0.85) * 0.5);
    a.addEventListener('playing', () => { if (this.a === a) this.playing = true; });
    const done = () => { if (this.a !== a) return; this.playing = false; this.a = null; this.paint(); };
    a.addEventListener('ended', done); a.addEventListener('error', done);
    const p = a.play(); if (p && p.catch) p.catch(() => done());
    this.paint();
  },
  stop() { const a = this.a; this.a = null; this.playing = false; if (a) try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) { /* nada */ } this.paint(); },
  btn() {
    let b = document.getElementById('i-voz'); if (b) return b; const box = document.querySelector('#intro .btns'); if (!box) return null;
    b = document.createElement('button'); b.id = 'i-voz'; b.className = 'btn ghost'; b.type = 'button';
    b.addEventListener('click', () => { const v = !this.on(); store.set(this.KEY, v); if (v) this.play(G.eraIdx); else this.stop(); this.paint(); });
    box.appendChild(b); return b;
  },
  paint() { const b = this.btn(); if (b) b.textContent = this.on() ? this.T.on : this.T.off; },
};
{
  const se0 = startEra; // eslint-disable-line no-undef
  startEra = function (idx, fresh) { const r = se0(idx, fresh); IntroVoz.t0 = performance.now(); IntroVoz.stop(); IntroVoz.paint(); setTimeout(() => { if (G.state === 'intro' && G.eraIdx === idx && !document.getElementById('intro').hidden) IntroVoz.play(idx); }, 650); return r; }; // eslint-disable-line no-global-assign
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
if (location.hash === '#debug') window.__introvoz = IntroVoz;

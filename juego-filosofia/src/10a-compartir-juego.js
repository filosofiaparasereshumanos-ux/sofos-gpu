// ============================================================================
//  COMPARTIR EL JUEGO DESDE LA ENTRADA: un botón visible bajo «Jugar» que abre
//  una hoja con el enlace público del juego, WhatsApp, el menú de compartir del
//  celular (navigator.share) y «Copiar enlace» (computador).
// ============================================================================
const CompartirJuego = {
  EN: document.documentElement.lang === 'en',
  url() { return this.EN ? GAME_URL + 'juego-filosofia/index-en.html' : GAME_URL; },
  T: document.documentElement.lang === 'en' ? {
    btn: 'Share the game', btnS: 'Invite your friends · it\'s free', title: 'Share Odyssey of Reason',
    msg: (w, n) => `🏛️ I invite you to play Odyssey of Reason: talk and debate with Socrates, Hypatia, Sor Juana and ${n}+ thinkers across ${w} worlds, from Sumer to the cosmos. Free, in your browser:`,
    lead: 'This is the game\'s link. Send it to whoever you like:', wa: 'Send on WhatsApp', more: 'Share…', copy: 'Copy link', copied: 'Link copied!', close: 'Close',
  } : {
    btn: 'Compartir el juego', btnS: 'Invita a tus amigos · es gratis', title: 'Comparte Odisea de la Razón',
    msg: (w, n) => `🏛️ Te invito a jugar Odisea de la Razón: conversa y debate con Sócrates, Hipatia, Sor Juana y más de ${n} pensadores en ${w} mundos, de Sumer al cosmos. Gratis, en el navegador:`,
    lead: 'Este es el enlace del juego. Envíalo a quien quieras:', wa: 'Enviar por WhatsApp', more: 'Compartir…', copy: 'Copiar enlace', copied: '¡Enlace copiado!', close: 'Cerrar',
  },
  text() { let w = 40, n = 250; try { w = ERAS.length; n = Math.floor(ERAS.reduce((a, e) => a + e.sages.length, 0) / 10) * 10; } catch (e) { /* nada */ } return this.T.msg(w, n); },
  hit(k) { try { Metricas.hit(k, 'portada'); } catch (e) { /* nada */ } },
  copy(btn) {
    const u = this.url(); const ok = () => { btn.textContent = '✓ ' + this.T.copied; this.hit('comparte_copia'); };
    try { navigator.clipboard.writeText(u).then(ok, () => { prompt('', u); }); } catch (e) { prompt('', u); }
  },
  open() {
    try { Audio.click(); } catch (e) { /* nada */ }
    this.hit('comparte_abre');
    let d = document.getElementById('cp'); if (d) d.remove();
    const u = this.url(), msg = this.text(), full = msg + ' ' + u;
    d = document.createElement('div'); d.id = 'cp'; d.className = 'cp-juego';
    const box = document.createElement('div'); box.className = 'cp-box'; d.appendChild(box);
    const h = document.createElement('h3'); h.textContent = this.T.title; box.appendChild(h);
    const p = document.createElement('p'); p.className = 'cp-hint'; p.textContent = this.T.lead; box.appendChild(p);
    const link = document.createElement('p'); link.className = 'cp-url cp-big'; u.replace(/^https?:\/\//, '').split(/(?<=\.io\/)/).forEach((t, i) => { if (i) link.appendChild(document.createElement('wbr')); link.appendChild(document.createTextNode(t)); }); box.appendChild(link);
    const wa = document.createElement('a'); wa.className = 'cp-wa'; wa.href = 'https://wa.me/?text=' + encodeURIComponent(full); wa.target = '_blank'; wa.rel = 'noopener';
    wa.innerHTML = '<svg viewBox="0 0 32 32" width="26" height="26" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6a1.2 1.2 0 0 0-.9.4 3.7 3.7 0 0 0-1.1 2.7 6.4 6.4 0 0 0 1.3 3.4 14.7 14.7 0 0 0 5.7 5c2.1.9 2.9 1 4 .8a3.4 3.4 0 0 0 2.2-1.6 2.8 2.8 0 0 0 .2-1.6c-.1-.2-.3-.3-.6-.4z"/></svg>';
    wa.appendChild(document.createTextNode(this.T.wa)); box.appendChild(wa);
    wa.addEventListener('click', () => this.hit('comparte_wa'));
    const row = document.createElement('div'); row.className = 'cp-row'; box.appendChild(row);
    const mk = (t, fn) => { const b = document.createElement('button'); b.className = 'cp-b'; b.textContent = t; b.addEventListener('click', () => fn(b)); row.appendChild(b); return b; };
    // celular: el menú propio del teléfono (Instagram, Telegram, correo, etc.)
    if (navigator.share) mk(this.T.more, () => { this.hit('comparte_menu'); navigator.share({ title: this.EN ? 'Odyssey of Reason' : 'Odisea de la Razón', text: msg, url: u }).catch(() => {}); });
    mk('🔗 ' + this.T.copy, (b) => this.copy(b));
    const x = document.createElement('button'); x.className = 'cp-x'; x.textContent = this.T.close; x.addEventListener('click', () => d.remove()); box.appendChild(x);
    d.addEventListener('click', (e) => { if (e.target === d) d.remove(); });
    document.body.appendChild(d);
  },
  // el botón va bajo «Jugar» / «Continuar mi odisea» y la tarjeta del curso (que se coloca sola justo tras «Jugar»)
  place(b) {
    const play = document.getElementById('b-play'); if (!play) return;
    const cont = document.getElementById('b-continue'), hero = document.getElementById('ac-hero');
    let ref = cont && cont.previousElementSibling === play ? cont : play;
    if (hero && hero.parentElement === play.parentElement) ref = hero.previousElementSibling === ref || hero.previousElementSibling === play ? hero : ref;
    if (ref.nextElementSibling !== b) ref.after(b);
  },
  build() {
    let b = document.getElementById('b-share');
    if (!b) {
      if (!document.getElementById('b-play')) return;
      b = document.createElement('button'); b.className = 'share-game'; b.id = 'b-share';
      b.innerHTML = '<b aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path fill="currentColor" d="M18 16a3 3 0 0 0-2.4 1.2l-6.7-3.4a3 3 0 0 0 0-1.6l6.7-3.4A3 3 0 1 0 15 7a3 3 0 0 0 .1.8L8.4 11.2a3 3 0 1 0 0 3.6l6.7 3.4A3 3 0 1 0 18 16z"/></svg></b><span></span><small></small>';
      b.querySelector('span').textContent = this.T.btn; b.querySelector('small').textContent = this.T.btnS;
      b.addEventListener('click', () => this.open());
    }
    this.place(b);
  },
};
{
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => CompartirJuego.build()); else CompartirJuego.build();
  setTimeout(() => CompartirJuego.build(), 800); setInterval(() => CompartirJuego.build(), 2000);
  const st = document.createElement('style');
  st.textContent = '.share-game{display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;width:min(440px,92vw);margin:10px auto 0;padding:9px 16px;border-radius:14px;border:1.5px solid rgba(232,176,74,.75);background:rgba(20,14,6,.62);color:#ffe2a0;cursor:pointer;font-family:var(--body,Georgia);box-sizing:border-box}'
    + '.share-game b{grid-row:1 / span 2;display:grid;place-items:center;width:36px;height:36px;border-radius:50%;background:linear-gradient(160deg,#f3c869,#b8862e);color:#241806}'
    + '.share-game span{font-size:1.02rem;font-weight:600;letter-spacing:.02em}.share-game small{color:#d8c8a0;font-size:.8rem}'
    + '.share-game:hover{background:rgba(40,28,10,.75);border-color:#ffd36a}'
    + '#cp .cp-url.cp-big{font-size:1rem;word-break:normal;overflow-wrap:anywhere;font-weight:600;color:#ffd36a;padding:10px 8px;user-select:all;-webkit-user-select:all}';
  document.head.appendChild(st);
}

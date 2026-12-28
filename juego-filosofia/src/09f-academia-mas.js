// ============================================================================
//  ACADEMIA · BELLEZA, DIDÁCTICA, PAGO FÁCIL, INVITAR Y REGALAR
//  · Imágenes: portada de cada semestre (img/academia/sem-N.jpg) e ilustración
//    de cada semana (img/academia/sN-WW.jpg).
//  · Repaso: la idea en una frase, ideas clave, esquema, glosario con tarjetas
//    y una pregunta para pensar (ACADEMIA.did, src/09a-academia-did.js).
//  · Muro de pago: al tocar una semana con candado, crear cuenta y pagar en un
//    solo paso.
//  · Invitar a un amigo (WhatsApp o compartir) y regalar el curso con código
//    (tools/cuentas7.sql) y tarjeta navideña descargable.
// ============================================================================
const REGALO_CFG = {
  // precios de PAGO ÚNICO en Paddle (pri_…) para regalar; vacío = esa opción no aparece
  precios: { 3: 'pri_01m9334r65wy0ed0k8dser85wm', 12: 'pri_01m9333qttznb6tg40hp46mxmd' },
  montos: { 3: 'US$15', 12: 'US$45' },
};
const ACAD_URL = 'https://odiseadelarazon.up.railway.app/';
ACADEMIA.did = ACADEMIA.did || {};

Object.assign(Academia, {
  img(k) { const m = /^s(\d)-(\d+)$/.exec(k); return 'img/academia/' + (m ? 's' + m[1] + '-' + m[2].padStart(2, '0') : k) + '.jpg'; },
  hasGift() { return !!(PADDLE_CFG.token && (REGALO_CFG.precios[3] || REGALO_CFG.precios[12])); },
  // ------------------------------------------------------------ capa superpuesta (dentro de la Academia)
  sheet(html, cls) {
    this.unsheet(); const el = this.el(), d = document.createElement('div'); d.className = 'ac-sheet ' + (cls || '');
    d.innerHTML = '<div class="ac-shbox"><button class="ac-shx" aria-label="Cerrar">✕</button>' + html + '</div>';
    d.addEventListener('click', (e) => { if (e.target === d) this.unsheet(); });
    d.querySelector('.ac-shx').addEventListener('click', () => this.unsheet());
    el.appendChild(d); requestAnimationFrame(() => d.classList.add('on')); return d;
  },
  unsheet() { document.querySelectorAll('#ac .ac-sheet').forEach((x) => x.remove()); },
  // ------------------------------------------------------------ cuenta en el mismo paso
  authForm() {
    return '<div class="ac-auth"><div class="ac-authtabs"><button data-m="nueva" class="on">Soy nuevo</button><button data-m="entrar">Ya tengo cuenta</button></div>' +
      '<input class="ac-in ac-au" placeholder="Nombre de usuario (sin espacios)" autocomplete="username" autocapitalize="off">' +
      '<input class="ac-in ac-ap" type="password" placeholder="Contraseña (mínimo 6)" autocomplete="new-password">' +
      '<small class="ac-amsg">Tu plan queda en tu cuenta: entras desde cualquier aparato. No pedimos correo.</small></div>';
  },
  bindAuth(box) {
    let m = 'nueva';
    box.querySelectorAll('.ac-authtabs button').forEach((b) => b.addEventListener('click', () => { m = b.dataset.m; box.querySelectorAll('.ac-authtabs button').forEach((x) => x.classList.toggle('on', x === b)); box.querySelector('.ac-ap').autocomplete = m === 'nueva' ? 'new-password' : 'current-password'; }));
    // devuelve true si quedó con sesión
    return async () => {
      if (this.ses()) return true;
      const u = box.querySelector('.ac-au').value.trim().toLowerCase(), p = box.querySelector('.ac-ap').value, msg = box.querySelector('.ac-amsg');
      if (!/^[a-z0-9_.ñáéíóúü-]{3,24}$/.test(u)) { msg.textContent = 'El usuario debe tener entre 3 y 24 letras o números, sin espacios.'; return false; }
      if (p.length < 6) { msg.textContent = 'La contraseña debe tener al menos 6 caracteres.'; return false; }
      msg.textContent = m === 'nueva' ? 'Creando tu cuenta…' : 'Entrando…';
      try {
        const r = await Cuenta.rpc(m === 'nueva' ? 'odisea_registrar' : 'odisea_entrar', { p_usuario: u, p_clave: p });
        Cuenta.ses = { usuario: r.usuario, token: r.token }; localStorage.setItem('odisea-cuenta', JSON.stringify(Cuenta.ses)); try { Cuenta.paint(); } catch (e) { /* nada */ }
        if (m === 'nueva') { try { Cuenta.push(); } catch (e) { /* nada */ } } else { try { if (Cuenta.weight(Cuenta.objeto(r.datos)) <= Cuenta.weight(Cuenta.snapshot())) Cuenta.push(); else Cuenta.espera = true; } catch (e) { /* nada */ } }
        await this.pull(); msg.textContent = '✓ Sesión iniciada como ' + r.usuario + '.'; return true;
      } catch (e) { msg.textContent = Cuenta.errText(e); return false; }
    };
  },
  // ------------------------------------------------------------ muro de pago
  paywall(n, i) {
    this.hit('academia_muro'); const P = PADDLE_CFG.precios, e = this.esc, w = n ? this.weeks(n)[i] : null;
    const opt = (k, t, s, best) => P[k] ? '<button class="ac-opt' + (best ? ' best' : '') + '" data-k="' + k + '"><b>' + t + '</b><small>' + s + '</small></button>' : '';
    const navi = Date.now() < Date.UTC(2027, 0, 7);
    const h = (navi ? '<div class="ac-xtag">' + '🎄 Súper oferta de Navidad' + '</div>' : '') + '<div class="ac-pwimg" style="background-image:url(' + (w ? this.img(w.id) : 'img/academia.jpg') + '),url(img/academia.jpg)"></div><div class="ac-pwin">' +
      (w ? '<div class="ac-eye">Semestre ' + n + ' · Semana ' + (i + 1) + '</div><h2>' + e(w.t) + '</h2>' : '<h2>Curso de Filosofía completo</h2>') +
      '<p>Desbloquea los <b>8 semestres</b>: 80 lecciones narradas, lecturas de fuentes, repasos, exámenes y el certificado final.</p>' +
      '<div class="ac-opts">' + opt('academia_mes', 'US$5 al mes', 'Cancela cuando quieras', true) + opt('academia_anio', 'US$45 al año', 'Ahorras 25 %') + '</div>' +
      (this.ses() ? '<small class="ac-amsg">Comprando con tu cuenta «' + e(this.ses().usuario) + '».</small>' : this.authForm()) +
      '<button class="ac-btn pri ac-pwgo">Desbloquear ahora</button>' +
      '<p class="ac-fine">Pago seguro con tarjeta, PayPal, Apple Pay o Google Pay (Paddle). Reembolso en 14 días.</p>' +
      '<div class="ac-row ac-pwmore">' + (this.hasGift() ? '<button class="ac-btn ac-pwgift">🎁 Regalarlo a alguien</button>' : '') + '<button class="ac-btn ac-pwinv">📲 Invitar a un amigo</button></div></div>';
    const d = this.sheet(h, 'pw'); let k = P.academia_mes ? 'academia_mes' : 'docente';
    const sel = () => d.querySelectorAll('.ac-opt').forEach((x) => x.classList.toggle('on', x.dataset.k === k)); sel();
    d.querySelectorAll('.ac-opt').forEach((x) => x.addEventListener('click', () => { this.click(); k = x.dataset.k; sel(); }));
    const auth = d.querySelector('.ac-auth') ? this.bindAuth(d.querySelector('.ac-auth')) : async () => true;
    d.querySelector('.ac-pwgo').addEventListener('click', async (ev) => { this.click(); ev.target.disabled = true; const ok = await auth(); ev.target.disabled = false; if (!ok) return; if (this.pago && this.pago.plan) { this.unsheet(); return this.home(); } this.unsheet(); this.buy(k); });
    const g = d.querySelector('.ac-pwgift'); if (g) g.addEventListener('click', () => { this.unsheet(); this.regalo(); });
    d.querySelector('.ac-pwinv').addEventListener('click', () => this.invitar());
  },
  // ------------------------------------------------------------ invitar
  async invitar() {
    this.hit('academia_invitar');
    const t = 'Estoy estudiando el Curso de Filosofía de Filosofía para Seres Humanos: 8 semestres y 80 lecciones, de Sumer a hoy, con lecciones narradas y certificado. Las primeras semanas de cada semestre son gratis. Empieza aquí: ' + ACAD_URL;
    try { if (navigator.share) { await navigator.share({ title: 'Curso de Filosofía', text: t }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
    window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
  },
  // ------------------------------------------------------------ regalar
  regalo(pre) {
    this.hush(); const e = this.esc, R = REGALO_CFG; const m0 = pre && R.precios[pre] ? pre : [3, 12].find((x) => R.precios[x]);
    let h = '<div class="ac-gifthero"><div class="ac-eye">🎄 Navidad</div><h1>Regala filosofía</h1><p>Regala el <b>Curso de Filosofía</b> completo: 8 semestres, 80 lecciones narradas y certificado final. Recibes al instante un <b>código</b> y una <b>tarjeta navideña</b> para enviar o imprimir. No necesitas cuenta para regalar.</p></div>';
    if (!this.hasGift()) h += '<p class="ac-note">Los regalos se habilitan en unos días. Mientras tanto, puedes invitar a alguien a empezar gratis.</p><div class="ac-row"><button class="ac-btn pri ac-ginv">📲 Invitar a un amigo</button></div>';
    else {
      h += '<h3>1. Elige el regalo</h3><div class="ac-opts">' + [3, 12].filter((m) => R.precios[m]).map((m) => '<button class="ac-opt' + (m === m0 ? ' on' : '') + '" data-m="' + m + '"><b>' + m + ' meses · ' + R.montos[m] + '</b><small>' + (m === 12 ? 'Un año entero de filosofía' : 'Para empezar con fuerza') + '</small></button>').join('') + '</div>' +
        '<h3>2. Personaliza la tarjeta</h3><div class="ac-form"><input class="ac-in ac-gpara" maxlength="40" placeholder="Para (nombre de quien recibe)"><input class="ac-in ac-gde" maxlength="40" placeholder="De (tu nombre)"></div>' +
        '<textarea class="ac-ta ac-gmsg" rows="3" maxlength="240" placeholder="Mensaje (opcional): «Para que sigas preguntando por el ser…»"></textarea>' +
        '<div class="ac-row"><button class="ac-btn pri ac-gbuy">🎁 Pagar y recibir el código</button></div><p class="ac-fine">Pago único, sin renovación. Quien lo recibe lo canjea en la Academia con su cuenta; si ya tenía plan, los meses se suman. Reembolso en 14 días si el código no se ha canjeado.</p>';
    }
    h += '<h3>¿Te regalaron el curso?</h3><div class="ac-row" style="justify-content:flex-start"><button class="ac-btn ac-gcanj">🎟️ Canjear un código</button></div>';
    const b = this.page('Academia › Regalar', h, { k: 'regalo' });
    const inv = b.querySelector('.ac-ginv'); if (inv) inv.addEventListener('click', () => this.invitar());
    b.querySelector('.ac-gcanj').addEventListener('click', () => this.canjear());
    let m = m0;
    b.querySelectorAll('.ac-opt').forEach((x) => x.addEventListener('click', () => { this.click(); m = +x.dataset.m; b.querySelectorAll('.ac-opt').forEach((y) => y.classList.toggle('on', y === x)); }));
    const go = b.querySelector('.ac-gbuy');
    if (go) go.addEventListener('click', async () => {
      this.click(); const para = b.querySelector('.ac-gpara').value.trim(), de = b.querySelector('.ac-gde').value.trim(), msg = b.querySelector('.ac-gmsg').value.trim();
      if (!para || !de) { b.querySelector('.ac-gpara').focus(); go.textContent = 'Escribe «Para» y «De»'; setTimeout(() => { go.textContent = '🎁 Pagar y recibir el código'; }, 1800); return; }
      this.gift = { m, para, de, msg }; this.hit('academia_regalo_compra');
      try {
        const P = await this.paddle(); this._modo = 'regalo';
        P.Checkout.open({ items: [{ priceId: R.precios[m], quantity: 1 }], customData: { regalo: '1', para, de, mensaje: msg }, settings: { displayMode: 'overlay', theme: 'dark', locale: 'es' } });
      } catch (er) { alert('No se pudo abrir el pago. Revisa tu conexión e inténtalo de nuevo.'); }
    });
  },
  async regaloListo(txn) {
    this._modo = null; this.hit('academia_regalo_ok');
    const b = this.page('Academia › Tu regalo', '<div class="ac-gifthero"><div class="ac-eye">🎁 ¡Gracias!</div><h1>Preparando tu regalo…</h1><p class="ac-gwait">Estamos recibiendo la confirmación del pago. Tarda unos segundos.</p></div>', { k: 'regalo' });
    let r = null;
    for (let k = 0; k < 30 && !r; k++) { await new Promise((ok) => setTimeout(ok, k ? 2500 : 1500)); try { r = await Cuenta.rpc('odisea_regalo_ver', { p_txn: txn }); } catch (e) { /* reintento */ } }
    if (!r) { b.querySelector('.ac-gwait').innerHTML = 'El pago se recibió, pero el código aún no llega. No cierres esta página y recárgala en un minuto; si no aparece, escríbenos desde filosofiaparasereshumanos.com con el número de pedido del correo de Paddle (' + this.esc(txn) + ').'; return; }
    try { localStorage.setItem('odisea-razon.regalos', JSON.stringify([...(JSON.parse(localStorage.getItem('odisea-razon.regalos') || '[]')), { txn, codigo: r.codigo, para: r.para, meses: r.meses }].slice(-20))); } catch (e) { /* nada */ }
    this.regaloTarjeta(r);
  },
  regaloTarjeta(r) {
    const e = this.esc;
    const h = '<div class="ac-gifthero"><div class="ac-eye">🎁 Regalo listo</div><h1>Para ' + e(r.para) + '</h1><p>' + r.meses + ' meses del Curso de Filosofía. Este es el código:</p><div class="ac-gcode">' + e(r.codigo) + '</div></div>' +
      '<canvas class="ac-gcard" width="1600" height="1000"></canvas>' +
      '<div class="ac-row"><button class="ac-btn pri ac-gdl">⬇️ Descargar tarjeta</button><button class="ac-btn ac-gwa">💬 Enviar por WhatsApp</button><button class="ac-btn ac-gcp">📋 Copiar código</button></div>' +
      '<p class="ac-fine">Para canjearlo: entrar a ' + e(ACAD_URL.replace('https://', '').replace(/\/$/, '')) + ' → «Empezar el curso» → Academia → «🎟️ Canjear un regalo». Guarda el código: también queda en este aparato.</p>';
    const b = this.page('Academia › Tu regalo', h, { k: 'regalo' }); const c = b.querySelector('.ac-gcard');
    this.drawCard(c, r);
    b.querySelector('.ac-gdl').addEventListener('click', () => c.toBlob((bl) => { const a = document.createElement('a'); a.href = URL.createObjectURL(bl); a.download = 'regalo-curso-de-filosofia.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }, 'image/png'));
    const txt = '🎄 ' + r.para + ', te regalo ' + r.meses + ' meses del Curso de Filosofía de Filosofía para Seres Humanos' + (r.de ? ' (de ' + r.de + ')' : '') + '.' + (r.mensaje ? '\n«' + r.mensaje + '»' : '') + '\nTu código: ' + r.codigo + '\nCanjéalo en ' + ACAD_URL + ' → Empezar el curso → Canjear un regalo.';
    b.querySelector('.ac-gwa').addEventListener('click', () => window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener'));
    b.querySelector('.ac-gcp').addEventListener('click', (ev) => { try { navigator.clipboard.writeText(r.codigo); ev.target.textContent = '✓ Copiado'; } catch (er) { /* nada */ } });
  },
  drawCard(c, r) {
    const g = c.getContext('2d'), W = 1600, H = 1000;
    const paint = (im) => {
      const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0d2a1c'); bg.addColorStop(1, '#3a0d12'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      if (im) { g.globalAlpha = .55; const s = Math.max(W / im.width, H / im.height); g.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); g.globalAlpha = 1; const sh = g.createLinearGradient(0, 0, W, 0); sh.addColorStop(0, 'rgba(8,10,6,.92)'); sh.addColorStop(.62, 'rgba(8,10,6,.55)'); sh.addColorStop(1, 'rgba(8,10,6,.1)'); g.fillStyle = sh; g.fillRect(0, 0, W, H); }
      g.strokeStyle = '#d9b35a'; g.lineWidth = 6; g.strokeRect(34, 34, W - 68, H - 68); g.lineWidth = 1.5; g.strokeRect(52, 52, W - 104, H - 104);
      for (let k = 0; k < 70; k++) { g.fillStyle = 'rgba(255,255,255,' + (0.15 + Math.random() * .5) + ')'; g.beginPath(); g.arc(Math.random() * W, Math.random() * H, Math.random() * 3 + .6, 0, 7); g.fill(); }
      g.textAlign = 'left'; g.fillStyle = '#e9c77a'; g.font = '600 30px Georgia'; g.fillText('FELIZ NAVIDAD · FILOSOFÍA PARA SERES HUMANOS', 110, 150);
      g.fillStyle = '#fff6e2'; g.font = 'bold 96px Georgia'; g.fillText('Te regalo', 110, 270); g.fillText('filosofía', 110, 375);
      g.fillStyle = '#f2dfb4'; g.font = '36px Georgia'; g.fillText('Para ' + (r.para || '') + (r.de ? '  ·  de ' + r.de : ''), 110, 455);
      g.font = 'italic 32px Georgia'; g.fillStyle = '#e8d6ad';
      const words = ('«' + (r.mensaje || 'Para que nunca dejes de preguntar por el ser.') + '»').split(' '); let line = '', y = 525;
      for (const wd of words) { if (g.measureText(line + wd).width > 820) { g.fillText(line, 110, y); line = ''; y += 44; if (y > 640) break; } line += wd + ' '; } if (y <= 640) g.fillText(line, 110, y);
      g.fillStyle = '#e9c77a'; g.font = '30px Georgia'; g.fillText('Curso de Filosofía · ' + r.meses + ' meses · 8 semestres · 80 lecciones', 110, 730);
      g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(104, 760, 760, 110); g.strokeStyle = '#d9b35a'; g.lineWidth = 2; g.strokeRect(104, 760, 760, 110);
      g.fillStyle = '#ffe8a8'; g.font = 'bold 64px "Courier New", monospace'; g.fillText(r.codigo, 130, 838);
      g.fillStyle = '#d8c79f'; g.font = '24px Georgia'; g.fillText('Canjéalo en ' + ACAD_URL.replace('https://', '').replace(/\/$/, '') + ' → Academia → Canjear un regalo', 110, 920);
    };
    paint(null); const im = new Image(); im.onload = () => paint(im); im.src = 'img/academia/regalo.jpg';
  },
  canjear() {
    this.hush();
    const h = '<div class="ac-gifthero"><div class="ac-eye">🎟️ Canjear</div><h1>Canjea tu regalo</h1><p>Escribe el código de tu tarjeta (por ejemplo, NAVI-7KQ2-M9XD). El curso completo quedará activo en tu cuenta.</p></div>' +
      '<input class="ac-in ac-gcod" placeholder="NAVI-XXXX-XXXX" autocapitalize="characters" style="font-size:1.3rem;letter-spacing:.12em;width:100%;box-sizing:border-box;max-width:100%">' +
      (this.ses() ? '<p class="ac-amsg">Se activará en tu cuenta «' + this.esc(this.ses().usuario) + '».</p>' : this.authForm()) +
      '<div class="ac-row"><button class="ac-btn pri ac-gok">Canjear</button></div><p class="ac-gres"></p>';
    const b = this.page('Academia › Canjear regalo', h, { k: 'regalo' });
    const auth = b.querySelector('.ac-auth') ? this.bindAuth(b.querySelector('.ac-auth')) : async () => true, res = b.querySelector('.ac-gres');
    if (this._codPre) { b.querySelector('.ac-gcod').value = this._codPre; this._codPre = ''; const hp = b.querySelector('.ac-gifthero'); hp.querySelector('h1').textContent = '🎁 ¡Te regalaron el curso!'; hp.querySelector('p').textContent = this.ses() ? 'Tu código ya está escrito. Toca «Canjear» y el Curso de Filosofía completo quedará activo en tu cuenta.' : 'Tu código ya está escrito. Crea tu cuenta gratis (elige un usuario y una contraseña) y toca «Canjear»: el Curso de Filosofía completo quedará activo.'; }
    b.querySelector('.ac-gok').addEventListener('click', async (ev) => {
      this.click(); const cod = b.querySelector('.ac-gcod').value.trim(); if (cod.length < 8) { res.textContent = 'Escribe el código completo.'; return; }
      ev.target.disabled = true; const ok = await auth(); if (!ok) { ev.target.disabled = false; return; }
      try {
        const r = await this.rpc('odisea_regalo_canjear', { p_codigo: cod }); await this.pullPlan(); this.hit('academia_regalo_canje');
        res.innerHTML = '🎉 <b>¡Listo!</b> Tienes ' + r.meses + ' meses del curso completo' + (r.de ? ', regalo de ' + this.esc(r.de) : '') + '. Activo hasta el ' + this.esc(this.fecha(r.vence)) + '.';
        ev.target.textContent = 'Ir a la Academia'; ev.target.disabled = false; ev.target.onclick = () => this.home();
      } catch (er) {
        const m = String(er && er.message || er); ev.target.disabled = false;
        res.textContent = /ya_lo_usaste/.test(m) ? 'Ya canjeaste este código con tu cuenta.' : /ya_canjeado/.test(m) ? 'Ese código ya fue canjeado.' : /codigo_invalido/.test(m) ? 'No encontramos ese código. Revisa que esté bien escrito.' : /PGRST202|Could not find/.test(m) ? 'Los regalos aún se están habilitando. Inténtalo más tarde.' : this.err(er);
      }
    });
  },
  // ------------------------------------------------------------ repaso de la semana
  t_rep(p, w) {
    const D = ACADEMIA.did[w.id], e = this.esc; if (!D) return;
    p.innerHTML = '<div class="ac-frase"><small>💡 La idea en una frase</small><p>' + e(D.frase) + '</p></div>' +
      '<h3>Ideas clave</h3><ol class="ac-ideas">' + D.ideas.map((x) => '<li>' + e(x) + '</li>').join('') + '</ol>' +
      '<h3>El recorrido de la lección</h3><div class="ac-esq">' + D.esquema.map((x, k) => '<div><span>' + (k + 1) + '</span><p>' + e(x) + '</p></div>').join('') + '</div>' +
      '<h3>Conceptos <small>· toca una tarjeta para ver su definición</small></h3><div class="ac-cards">' + D.glosario.map(([t, d]) => '<button class="ac-card"><span class="f"><b>' + e(t) + '</b><i>¿Qué significa?</i></span><span class="b">' + e(d) + '</span></button>').join('') + '</div>' +
      '<div class="ac-pensar"><small>🤔 Para pensar</small><p>' + e(D.pensar) + '</p></div>';
    p.querySelectorAll('.ac-card').forEach((c) => c.addEventListener('click', () => { this.click(); c.classList.toggle('flip'); }));
    this.wk(w.id).rep = 1; this.save();
  },
});
{
  const A = Academia;
  // pago: distinguir el regalo de la suscripción
  const op2 = A.onPaddle.bind(A);
  A.onPaddle = function (ev) { if (ev && ev.name === 'checkout.closed' && this._modo === 'regalo') this._modo = null; if (ev && ev.name === 'checkout.completed' && this._modo === 'regalo') { const txn = ev.data && (ev.data.transaction_id || ev.data.id); try { window.Paddle.Checkout.close(); } catch (e) { /* nada */ } return this.regaloListo(txn); } return op2(ev); };
  // inicio: portadas en los semestres y franja de Navidad
  const hm3 = A.home.bind(A);
  A.home = function () {
    hm3(); const b = document.querySelector('#ac .ac-body'); if (!b) return;
    b.querySelectorAll('.ac-sem').forEach((x) => { const n = x.dataset.n; const im = document.createElement('span'); im.className = 'ac-semimg'; im.style.backgroundImage = 'url(' + this.img('sem-' + n) + ')'; x.prepend(im); });
    const hero = b.querySelector('.ac-hero'); if (hero) hero.classList.add('img');
    const x = document.createElement('div'); x.className = 'ac-xmas';
    x.innerHTML = '<div><b>🎄 Regala filosofía esta Navidad</b><small>Un código y una tarjeta para quien quieras. O invita a alguien a empezar gratis hoy.</small></div><div class="ac-row" style="justify-content:flex-start"><button class="ac-btn pri ac-xg">🎁 Regalar el curso</button><button class="ac-btn ac-xc">🎟️ Canjear un regalo</button><button class="ac-btn ac-xi">📲 Invitar</button></div>';
    const ficha = b.querySelector('.ac-ficha'); (ficha ? ficha.parentElement : hero).after(x);
    x.querySelector('.ac-xg').addEventListener('click', () => { this.click(); this.regalo(); });
    x.querySelector('.ac-xc').addEventListener('click', () => { this.click(); this.canjear(); });
    x.querySelector('.ac-xi').addEventListener('click', () => { this.click(); this.invitar(); });
    // sin plan y con cobro: botón grande de desbloquear arriba
    if (ACADEMIA.cobro && !(this.pago && this.pago.plan) && !(this.srv && this.srv.inst && this.srv.inst.vigente)) {
      const u = document.createElement('button'); u.className = 'ac-btn pri ac-unlock'; u.innerHTML = '🔓 Desbloquear los 8 semestres · desde US$5 al mes'; u.addEventListener('click', () => { this.click(); this.paywall(); }); x.before(u);
    }
  };
  // semestre: portada e ilustraciones de cada semana
  const sm2 = A.sem.bind(A);
  A.sem = function (n) {
    sm2(n); const b = document.querySelector('#ac .ac-body'); if (!b) return;
    const hero = b.querySelector('.ac-hero'); if (hero) { hero.classList.add('img'); hero.style.setProperty('--bg', 'url(' + this.img('sem-' + n) + ')'); }
    const W = this.weeks(n) || [];
    b.querySelectorAll('.ac-week').forEach((x) => { const w = W[+x.dataset.i]; if (!w) return; const im = document.createElement('span'); im.className = 'ac-wimg'; im.style.backgroundImage = 'url(' + this.img(w.id) + ')'; x.querySelector('.ac-num').after(im); });
  };
  // semana: ilustración arriba y la idea en una frase en la lección
  const wk2 = A.week.bind(A);
  A.week = function (n, i, tab) {
    wk2(n, i, tab); const b = document.querySelector('#ac .ac-body'); const w = (this.weeks(n) || [])[i]; if (!b || !w) return;
    const wh = b.querySelector('.ac-wh'); if (wh) { wh.classList.add('img'); wh.style.setProperty('--bg', 'url(' + this.img(w.id) + ')'); }
  };
  const tl2 = A.t_lec.bind(A);
  A.t_lec = function (p, w, n, i) { tl2(p, w, n, i); const D = ACADEMIA.did[w.id]; if (!D) return; const d = document.createElement('div'); d.className = 'ac-frase'; d.innerHTML = '<small>💡 La idea en una frase</small><p>' + this.esc(D.frase) + '</p>'; p.prepend(d); };
  // atrás desde regalar
  const bk2 = A.back.bind(A); A.back = function () { if (document.querySelector('#ac .ac-sheet')) return this.unsheet(); if (this.view && this.view.k === 'regalo') { this.hush(); return this.home(); } return bk2(); };
  const css = document.createElement('style'); css.textContent = `
#ac .ac-hero.img,#ac .ac-wh.img{position:relative;overflow:hidden;border-radius:16px;padding:22px 18px 18px;background:linear-gradient(180deg,rgba(10,7,3,.25),rgba(10,7,3,.92)),var(--bg,url(img/academia.jpg)) center/cover;min-height:170px;display:flex;flex-direction:column;justify-content:flex-end}
#ac .ac-wh.img{min-height:190px;margin-bottom:6px}#ac .ac-wh.img h2{text-shadow:0 2px 12px #000}
#ac .ac-sem{position:relative;overflow:hidden}#ac .ac-semimg{flex:none;width:86px;align-self:stretch;min-height:86px;border-radius:10px;background:#2a1d0c center/cover;margin-right:4px;box-shadow:0 0 0 1px rgba(216,178,90,.3)}
#ac .ac-wimg{flex:none;width:64px;height:44px;border-radius:8px;background:#2a1d0c center/cover;box-shadow:0 0 0 1px rgba(216,178,90,.25)}
#ac .ac-week.lock .ac-wimg{filter:grayscale(.7) brightness(.7)}
#ac .ac-xmas{margin:16px 0;padding:14px;border-radius:14px;background:linear-gradient(120deg,rgba(20,70,45,.55),rgba(110,20,30,.5));border:1px solid rgba(233,199,122,.45);display:flex;flex-direction:column;gap:8px}#ac .ac-xmas small{display:block;color:#f0e2c0}
#ac .ac-unlock{display:block;width:100%;margin:14px 0 0;padding:14px;font-size:1.02rem}
#ac .ac-xtag{position:relative;z-index:2;margin:0;padding:9px 14px;text-align:center;font-weight:700;letter-spacing:.06em;color:#fff;background:linear-gradient(90deg,#a81e27,#e8524a,#a81e27);border-radius:18px 18px 0 0}
#ac .ac-sheet{position:absolute;inset:0;z-index:20;background:rgba(5,3,1,.72);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .2s}#ac .ac-sheet.on{opacity:1}
#ac .ac-shbox{position:relative;width:100%;max-width:560px;max-height:92%;overflow:auto;background:#1b130a;border:1px solid rgba(233,187,92,.5);border-radius:18px 18px 0 0;box-shadow:0 -10px 40px rgba(0,0,0,.6);transform:translateY(30px);transition:transform .25s}#ac .ac-sheet.on .ac-shbox{transform:none}
@media (min-width:700px){#ac .ac-sheet{align-items:center}#ac .ac-shbox{border-radius:18px}}
#ac .ac-shx{position:absolute;top:10px;right:10px;z-index:2;width:36px;height:36px;border-radius:50%;border:0;background:rgba(0,0,0,.55);color:#fff;font-size:1rem;cursor:pointer}
#ac .ac-pwimg{height:150px;background:#2a1d0c center/cover;mask-image:linear-gradient(#000 55%,transparent)}#ac .ac-pwin{padding:0 18px 18px;margin-top:-30px;position:relative}#ac .ac-pwin h2{margin:4px 0 6px}
#ac .ac-opts{display:grid;gap:8px;margin:12px 0}#ac .ac-opt{text-align:left;font:inherit;padding:12px 14px;border-radius:12px;border:1px solid rgba(216,178,90,.4);background:rgba(0,0,0,.3);color:#f6ead2;cursor:pointer;display:flex;flex-direction:column}#ac .ac-opt small{color:#cdb98f}#ac .ac-opt.on{border-color:#f0c56a;background:rgba(240,197,106,.16);box-shadow:0 0 0 2px rgba(240,197,106,.35)}#ac .ac-opt b{font-size:1.05rem}
#ac .ac-pwgo{width:100%;padding:14px;font-size:1.05rem;margin-top:10px}#ac .ac-pwmore{justify-content:center}
#ac .ac-auth{display:flex;flex-direction:column;gap:8px;margin:8px 0}#ac .ac-authtabs{display:flex;gap:6px}#ac .ac-authtabs button{flex:1;font:inherit;font-size:.9rem;padding:8px;border-radius:999px;border:1px solid rgba(216,178,90,.4);background:transparent;color:#f6ead2;cursor:pointer}#ac .ac-authtabs button.on{background:#e9bb5c;color:#2a1d0c}
#ac .ac-amsg{color:#cdb98f;display:block}
#ac .ac-gifthero{padding:22px 18px;border-radius:16px;background:linear-gradient(180deg,rgba(8,20,12,.3),rgba(10,7,3,.9)),url(img/academia/regalo.jpg) center/cover,linear-gradient(120deg,#0d2a1c,#3a0d12);margin-bottom:12px}
#ac .ac-gcode{display:inline-block;margin-top:6px;padding:10px 16px;border-radius:10px;border:2px dashed #e9c77a;font:bold 1.6rem "Courier New",monospace;letter-spacing:.08em;color:#ffe8a8;background:rgba(0,0,0,.4);user-select:all}
#ac .ac-gcard{width:100%;height:auto;border-radius:12px;margin:10px 0;box-shadow:0 8px 30px rgba(0,0,0,.5)}
#ac .ac-frase{margin:6px 0 14px;padding:14px 16px;border-radius:12px;background:linear-gradient(120deg,rgba(233,187,92,.18),rgba(233,187,92,.05));border-left:4px solid #e9bb5c}#ac .ac-frase small,#ac .ac-pensar small{color:#e9bb5c;letter-spacing:.06em;text-transform:uppercase;font-size:.72rem}#ac .ac-frase p{margin:4px 0 0;font-size:1.12rem;line-height:1.45;color:#fff4dc}
#ac .ac-ideas{padding-left:22px}#ac .ac-ideas li{margin:8px 0;line-height:1.5}
#ac .ac-esq{display:flex;flex-direction:column;gap:0}#ac .ac-esq div{display:flex;gap:12px;align-items:flex-start;position:relative;padding-bottom:12px}#ac .ac-esq div:not(:last-child)::after{content:'';position:absolute;left:15px;top:32px;bottom:0;width:2px;background:rgba(216,178,90,.35)}#ac .ac-esq span{flex:none;width:32px;height:32px;border-radius:50%;background:#e9bb5c;color:#2a1d0c;font-weight:bold;display:grid;place-items:center}#ac .ac-esq p{margin:5px 0 0}
#ac .ac-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}#ac .ac-card{font:inherit;min-height:120px;border-radius:12px;border:1px solid rgba(216,178,90,.4);background:rgba(0,0,0,.3);color:#f6ead2;cursor:pointer;padding:12px;text-align:left;position:relative}#ac .ac-card .f{display:flex;flex-direction:column;gap:6px}#ac .ac-card .f i{color:#cdb98f;font-size:.8rem}#ac .ac-card .b{display:none;font-size:.88rem;line-height:1.45}#ac .ac-card.flip{background:rgba(233,187,92,.14);border-color:#e9bb5c}#ac .ac-card.flip .f{display:none}#ac .ac-card.flip .b{display:block}
#ac .ac-pensar{margin-top:16px;padding:14px 16px;border-radius:12px;background:rgba(120,160,255,.08);border-left:4px solid #8fb4ff}#ac .ac-pensar p{margin:4px 0 0;font-style:italic}`;
  document.head.appendChild(css);
  // enlaces directos: index.html#regalo y #canjear
  // index.html#canjear=NAVI-XXXX-XXXX abre el canje con el código ya escrito (enlaces de regalo)
  // si es la primera visita, espera a que elija idioma (si elige el otro, la página se recarga con el mismo enlace)
  const listo = (f) => { const lf = document.getElementById('lang-first'); if (lf && !lf.hidden) return setTimeout(() => listo(f), 300); f(); };
  if (/^#suscribirme$/i.test(location.hash)) setTimeout(() => listo(() => { try { A.open(); A.home(); setTimeout(() => A.paywall(), 400); A.hit('academia_suscribirme_link'); } catch (e) { /* nada */ } }), 1900);
  const hm = location.hash.match(/^#(regalo|canjear)(?:[=-](?:NAVI-)?([A-Za-z0-9]{4}-?[A-Za-z0-9]{4}))?$/i);
  if (hm) setTimeout(() => listo(() => { try { if (hm[2] && window.RegaloPage) return window.RegaloPage.open('NAVI-' + hm[2].toUpperCase().replace(/^(\w{4})-?(\w{4})$/, '$1-$2')); A.open(); if (hm[1].toLowerCase() === 'regalo') A.regalo(); else { A._codPre = hm[2] ? 'NAVI-' + hm[2].toUpperCase().replace(/^(\w{4})-?(\w{4})$/, '$1-$2') : ''; A.canjear(); } } catch (e) { /* nada */ } }), 1900);
}

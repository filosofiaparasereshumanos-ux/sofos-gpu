// ============================================================================
//  APP DE ANDROID (Google Play)
//  Google no permite vender el curso con Paddle dentro de la app, ni enlazar a
//  una página donde se compre. En la app el juego y las semanas gratis funcionan
//  igual; quien ya tiene plan entra con su cuenta y estudia. No se muestran
//  precios, compras, regalos ni enlaces de pago.
//  La web NO cambia: esto solo se activa dentro de la app.
//  Cómo se reconoce: la app abre «?app=android» (o llega con el referente
//  android-app://…). Se recuerda en sessionStorage, nunca en localStorage: la app
//  comparte el almacenamiento con Chrome y la web debe seguir vendiendo.
// ============================================================================
const AppAndroid = {
  PKG: 'android-app://com.filosofiaparasereshumanos.odisea',
  on: (() => {
    try {
      if (new URLSearchParams(location.search).get('app') === 'android' || document.referrer.indexOf('android-app://com.filosofiaparasereshumanos.odisea') === 0) { sessionStorage.setItem('odisea-app', 'android'); return true; }
      return sessionStorage.getItem('odisea-app') === 'android';
    } catch (e) { return /[?&]app=android\b/.test(location.search); }
  })(),
  T: CUIDADO_EN ? {
    h: 'This lesson is not available in the app', p: 'In the app you can study the first two weeks of every semester for free, and play the whole game.',
    s: 'If your account already includes the full course, sign in and all the lessons open here.', in: 'Sign in to my account', free: 'See the free weeks', lock: '🔒 Not available in the app', tag: '🔒 Not in the app', alt: 'Keep playing',
    go: 'See the free weeks', inst: '🏛️ My institution', instD: 'If your school or university gave you a code, enter it here.', instP: 'Students use the username and password given by their institution, or join with its code.', plan: '✓ Your account includes the full course', yours: 'You are signed in as ', priv: 'Privacy', rules: 'Rules',
  } : {
    h: 'Esta lección no está disponible en la app', p: 'En la app puedes estudiar gratis las dos primeras semanas de cada semestre y jugar el juego completo.',
    s: 'Si tu cuenta ya incluye el curso completo, entra con ella y aquí se abren todas las lecciones.', in: 'Entrar a mi cuenta', free: 'Ver las semanas gratis', lock: '🔒 No disponible en la app', tag: '🔒 No disponible en la app', alt: 'Seguir jugando',
    go: 'Ver las semanas gratis', inst: '🏛️ Mi institución', instD: 'Si tu colegio o universidad te dio un código, escríbelo aquí.', instP: 'Los estudiantes usan el usuario y la clave que les dio su institución, o se unen con su código.', plan: '✓ Tu cuenta incluye el curso completo', yours: 'Entraste como ', priv: 'Privacidad', rules: 'Reglas',
  },
  // lo que nunca debe verse en la app
  FUERA: '.acp-offer,.acp-gift,.acp-links,.acp-buy,.acp-doc,.ac-buys,.ac-plans,.ac-sub,.ac-xmas,.ac-unlock,.ac-pwgift,.ac-opts,.ac-xtag,.ac-goinst',
  limpia(root) {
    if (!root) return; root.querySelectorAll(this.FUERA).forEach((x) => x.remove());
    root.querySelectorAll('a[href*="terminos"],a[href*="reembolsos"],a[href*="curso.html"],a[href*="paddle"]').forEach((x) => x.remove());
    root.querySelectorAll('.ac-week.lock small').forEach((x) => { if (x.textContent !== this.T.lock) x.textContent = this.T.lock; });
  },
  init() {
    if (!this.on) return; const T = this.T, A = Academia; document.documentElement.classList.add('app-android');
    try { sessionStorage.setItem('odisea-app', 'android'); } catch (e) { /* nada */ }
    ACADEMIA.planes.length = 0; PADDLE_CFG.token = ''; REGALO_CFG.precios = {}; // sin token no hay cómo abrir un pago
    Instalar.can = () => false; const ib = $('#b-install'); if (ib) ib.remove(); Instalar.paint();
    const br = document.querySelector('.brand-by'); if (br) { br.removeAttribute('href'); br.removeAttribute('target'); }
    A.hasGift = () => false; A.buy = async () => {}; A.paddle = () => Promise.reject(new Error('app')); A.regalo = function () { this.home(); }; A.canjear = function () { this.home(); };
    if (window.RegaloPage) window.RegaloPage.open = () => { A.open(); A.home(); };
    A.entrarApp = function () { this.unsheet(); this.close(); try { Cuenta.setMode('entrar'); Cuenta.msg(''); show('cuenta'); } catch (e) { /* nada */ } };
    A.paywall = function (n, i) {
      this.hit('app_semana_cerrada'); const e = this.esc, w = n ? this.weeks(n)[i] : null, s = this.ses();
      const d = this.sheet('<div class="ac-pwimg" style="background-image:url(' + (w ? this.img(w.id) : 'img/academia.jpg') + '),url(img/academia.jpg)"></div><div class="ac-pwin">' + (w ? '<div class="ac-eye">' + e(w.t) + '</div>' : '') +
        '<h2>' + T.h + '</h2><p>' + T.p + '</p><p>' + T.s + '</p>' + (s ? '<small class="ac-amsg">' + T.yours + '«' + e(s.usuario) + '».</small>' : '') + '<div class="ac-row" style="justify-content:flex-start;gap:10px;flex-wrap:wrap">' + (s ? '' : '<button class="ac-btn pri ac-apin">' + T.in + '</button>') + '<button class="ac-btn ac-apfree">' + T.free + '</button></div></div>', 'pw');
      const b = d.querySelector('.ac-apin'); if (b) b.addEventListener('click', () => { this.click(); this.entrarApp(); });
      d.querySelector('.ac-apfree').addEventListener('click', () => { this.click(); this.unsheet(); this.sem(n || 1); });
    };
    const hm = A.home;
    A.home = function () {
      hm.call(this); const b = document.querySelector('#ac .ac-body'); if (!b) return; const P = this.pago;
      b.querySelectorAll('.acp-facts span').forEach((x) => { if (/gratis|[Ff]ree/.test(x.textContent)) x.textContent = CUIDADO_EN ? 'Certificate' : 'Certificado'; });
      const pl = b.querySelector('.acp-plan'); if (pl) pl.innerHTML = '<b>' + T.plan + '</b>';
      b.querySelectorAll('.acp-det').forEach((x) => { const i = x.querySelector('.acp-inst'); if (!i) return; x.querySelector('summary').textContent = T.inst; const db = x.querySelector('.acp-dbody'); db.innerHTML = ''; const p = document.createElement('p'); p.textContent = T.instD; i.textContent = T.inst; db.append(p, i); });
      const f = b.querySelector('.acp-fine'); if (f) f.innerHTML = this.esc(ACADEMIA.aviso) + ' <a href="' + Cuidado.link('privacidad.html') + '" target="_blank">' + T.priv + '</a> · <a href="' + Cuidado.link('reglas.html') + '" target="_blank">' + T.rules + '</a>';
      if (!this.ses() && !(P && P.plan)) { const c = b.querySelector('.acp-ctas'); if (c) { const x = document.createElement('button'); x.className = 'acp-btn ghost acp-apin'; x.textContent = T.in; x.addEventListener('click', () => { this.click(); this.entrarApp(); }); c.appendChild(x); } }
      AppAndroid.limpia(b);
    };
    // plan de institución: estudiantes y paneles sí; crear una institución (que termina en un pago) no
    const it = A.inst, poda = () => {
      const b = document.querySelector('#ac .ac-body'); if (!b || !A.view || A.view.k !== 'inst') return; const nt = [...b.children].find((x) => x.matches('p.ac-note') && /US\$|\$/.test(x.textContent)); if (nt) nt.textContent = T.instP;
      const f = b.querySelector('.ac-iname'); if (f) { const fm = f.closest('.ac-form'); let k = fm.previousElementSibling; while (k && (k.matches('.ac-tip') || k.tagName === 'H3')) { const pv = k.previousElementSibling, h = k.tagName === 'H3'; k.remove(); if (h) break; k = pv; } fm.remove(); }
      const hw = b.querySelector('.ac-how'); if (hw) hw.remove(); const hp = b.querySelector('.ac-hero p'); if (hp) hp.remove(); const ey = b.querySelector('.ac-hero .ac-eye'); if (ey) ey.textContent = T.inst;
    };
    A.inst = async function () { const r = it.call(this); poda(); await r; poda(); };
    // red de seguridad: si otra parte de la Academia vuelve a pintar algo de venta, se quita antes de verse
    const pg = A.page; A.page = function () { const r = pg.apply(this, arguments); const el = document.getElementById('ac'); if (el && !el._app) { el._app = new MutationObserver(() => AppAndroid.limpia(el)); el._app.observe(el, { childList: true, subtree: true }); } AppAndroid.limpia(el); return r; };
    // tarjeta que une un mundo con su lección
    const ps = Puente.show; Puente.show = function (era) {
      ps.call(this, era); const el = document.getElementById('puente'); if (!el || !this.cur || !this.cur.lk) return;
      el.querySelectorAll('.pu-meta span').forEach((x) => { if (/🔒/.test(x.textContent)) x.textContent = T.tag; }); el.querySelector('.pu-go').textContent = T.go; el.querySelector('.pu-alt').hidden = true;
      this.cur.f = { ...this.cur.f, i: 0 }; this.cur.lk = false;
    };
    if (/^#(regalo|canjear|suscribirme)/i.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* nada */ } }
  },
};
Cuidado.init();
AppAndroid.init();

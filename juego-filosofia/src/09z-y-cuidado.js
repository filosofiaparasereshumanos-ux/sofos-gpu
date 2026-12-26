// ============================================================================
//  CUIDADO DE LOS JUGADORES (web y app de Android)
//  1) Reglas de convivencia: se aceptan una vez, antes de la primera conexión
//     con otros jugadores. Sin aceptarlas se juega solo, sin conexión.
//  2) Reportar a un viajero (al encontrarlo) o un apodo del ranking. Quien
//     reporta deja de ver a esa persona al instante. Tres reportes de personas
//     distintas en 7 días suspenden solos a ese jugador (lo hace el servidor).
//  3) Borrar la cuenta desde «Mi cuenta» (y desde borrar-cuenta.html).
//  Servidor: funciones odisea_reportar y odisea_borrar_cuenta.
// ============================================================================
const CUIDADO_EN = document.documentElement.lang === 'en';
const ctx_ = (es, en) => (CUIDADO_EN ? en : es);
const Cuidado = {
  KEY: 'odisea-reglas', V: '1', pend: null, rep: null,
  T: {
    h: ctx_('Antes de jugar con otras personas', 'Before you play with other people'),
    p: ctx_('En línea ves a otros viajeros y ellos ven tu apodo y tu avatar. No hay chat. Para jugar juntos, acepta estas reglas:', 'Online you see other travelers and they see your nickname and avatar. There is no chat. To play together, accept these rules:'),
    r: CUIDADO_EN
      ? ['Use a respectful nickname: no insults, hate, sexual words or personal data.', 'Do not harass or pester other people with challenges.', 'Play fair: no cheating or impersonating others.', 'If someone breaks the rules, use «Report». Repeated reports suspend that player automatically.']
      : ['Usa un apodo respetuoso: sin insultos, odio, palabras sexuales ni datos personales.', 'No acoses ni insistas con retos a otras personas.', 'Juega limpio: sin trampas ni hacerte pasar por otra persona.', 'Si alguien no cumple, usa «Reportar». Varios reportes suspenden solos a ese jugador.'],
    yes: ctx_('Acepto las reglas', 'I accept the rules'), no: ctx_('Jugar solo', 'Play alone'), ver: ctx_('Leer las reglas completas', 'Read the full rules'),
    solo: ctx_('Sigues jugando solo. Puedes jugar en línea cuando quieras desde el letrero 🌍.', 'You keep playing alone. You can go online whenever you want from the 🌍 sign.'),
    rb: ctx_('🚩 Reportar', '🚩 Report'), rh: (n) => ctx_('Reportar a ', 'Report ') + n, rp: ctx_('¿Qué pasó? Tu reporte es anónimo para la otra persona.', 'What happened? Your report is anonymous to the other person.'),
    m: [['apodo', ctx_('Apodo ofensivo', 'Offensive nickname')], ['acoso', ctx_('Acoso o insistencia', 'Harassment')], ['trampa', ctx_('Hace trampa', 'Cheating')], ['otro', ctx_('Otra cosa', 'Something else')]],
    cancel: ctx_('Cancelar', 'Cancel'), ok: ctx_('Gracias. Recibimos tu reporte y ya no verás a esa persona.', 'Thank you. We got your report and you won’t see that person again.'),
    okR: ctx_('Gracias. Recibimos tu reporte.', 'Thank you. We got your report.'), many: ctx_('Ya enviaste varios reportes hoy. Inténtalo mañana.', 'You already sent several reports today. Try again tomorrow.'),
    err: ctx_('No se pudo enviar el reporte ahora. Dejaste de ver a esa persona; inténtalo de nuevo más tarde.', 'The report could not be sent now. You will no longer see that person; try again later.'), errR: ctx_('No se pudo enviar el reporte ahora. Inténtalo más tarde.', 'The report could not be sent now. Try again later.'),
    del: ctx_('Borrar mi cuenta', 'Delete my account'), dh: ctx_('¿Borrar tu cuenta?', 'Delete your account?'),
    dp: ctx_('Se borran para siempre tu usuario, tu avance del juego y del curso, tu cuaderno, tus puntajes y el acceso a tu plan si tienes uno. También se borra el avance de este aparato. No se puede deshacer.', 'Your username, your game and course progress, your notebook, your scores and access to your plan, if you have one, are deleted forever. The progress on this device is deleted too. This cannot be undone.'),
    dc: ctx_('Si creaste un aula o una institución, también se borra.', 'If you created a class or an institution, it is deleted too.'),
    dw: (u) => ctx_('Para confirmar, escribe tu usuario: ', 'To confirm, type your username: ') + u, dy: ctx_('Borrar para siempre', 'Delete forever'),
    dn: ctx_('No, conservarla', 'No, keep it'), dbad: ctx_('Ese no es tu usuario.', 'That is not your username.'), ding: ctx_('Borrando tu cuenta…', 'Deleting your account…'), dok: ctx_('Tu cuenta fue borrada.', 'Your account was deleted.'),
    dplan: ctx_('Tienes un plan que se renueva solo, y borrar la cuenta no lo cancela. Primero cancélalo desde el correo de confirmación de tu compra. Si ya lo hiciste, toca otra vez «Borrar para siempre».', 'You have a plan that renews by itself, and deleting the account does not cancel it. First cancel it from your purchase confirmation email. If you already did, tap «Delete forever» again.'),
    dses: ctx_('Tu sesión terminó. Vuelve a entrar y repite el borrado.', 'Your session ended. Sign in again and repeat.'), derr: ctx_('No se pudo borrar ahora. Inténtalo otra vez en un momento.', 'It could not be deleted now. Try again in a moment.'),
    alta: ctx_('Al crear tu cuenta aceptas las ', 'By creating your account you accept the '), reg: ctx_('reglas', 'rules'), y: ctx_(' y la ', ' and the '), priv: ctx_('política de privacidad', 'privacy policy'),
  },
  link(p) { return p + (typeof AppAndroid !== 'undefined' && AppAndroid.on ? '?app=android' : '') + (CUIDADO_EN ? '#en' : ''); },
  ok() { try { return localStorage.getItem(this.KEY) === this.V; } catch (e) { return !!this._ok; } },
  // panel genérico (usa las tarjetas .nb del juego y pausa el mundo mientras está abierto)
  panel(id) {
    let el = document.getElementById(id); if (el) el.remove();
    el = document.createElement('div'); el.id = id; el.className = 'nb cu-nb'; el.hidden = true; el.innerHTML = '<div class="nb-card cu-card" role="dialog" aria-modal="true"></div>'; document.body.appendChild(el); return el.firstChild;
  },
  mk(tag, cls, txt) { const x = document.createElement(tag); if (cls) x.className = cls; if (txt != null) x.textContent = txt; return x; },
  // ---------------------------------------------------------------- 1. reglas
  reglas(si, no) {
    this.pend = { si, no }; if (document.getElementById('cu-reglas') && !document.getElementById('cu-reglas').hidden) return;
    const c = this.panel('cu-reglas'), T = this.T; c.append(this.mk('h3', '', T.h), this.mk('p', '', T.p));
    const ul = this.mk('ul'); T.r.forEach((r) => ul.appendChild(this.mk('li', '', r))); c.appendChild(ul);
    const a = this.mk('a', 'cu-link', T.ver); a.href = this.link('reglas.html'); a.target = '_blank'; a.rel = 'noopener'; c.appendChild(a);
    const b = this.mk('div', 'btns'), y = this.mk('button', 'btn primary', T.yes), n = this.mk('button', 'btn ghost', T.no); b.append(y, n); c.appendChild(b);
    const fin = (v) => { Audio.click(); const p = this.pend; this.pend = null; Panel.close('cu-reglas'); if (v) { this._ok = true; try { localStorage.setItem(this.KEY, this.V); } catch (e) { /* nada */ } } if (p) (v ? p.si : p.no)(); };
    y.addEventListener('click', () => fin(true)); n.addEventListener('click', () => fin(false)); Panel.open('cu-reglas');
  },
  // ---------------------------------------------------------------- 2. reportar
  reportar(tipo, id, nombre) {
    const c = this.panel('cu-rep'), T = this.T; c.append(this.mk('h3', '', T.rh(nombre)), this.mk('p', '', T.rp)); const g = this.mk('div', 'cu-mot');
    for (const [k, t] of T.m) { if (tipo === 'ranking' && k === 'acoso') continue; const b = this.mk('button', 'btn', t); b.addEventListener('click', () => { Audio.click(); g.querySelectorAll('button').forEach((x) => (x.disabled = true)); this.enviar(tipo, id, nombre, k).finally(() => Panel.close('cu-rep')); }); g.appendChild(b); }
    const n = this.mk('button', 'btn ghost', T.cancel); n.addEventListener('click', () => { Audio.click(); Panel.close('cu-rep'); }); c.append(g, n); Panel.open('cu-rep');
  },
  async enviar(tipo, id, nombre, motivo) {
    const v = tipo === 'viajero', T = this.T; if (v) Juntos.mute(id);
    try {
      await Cuenta.rpc('odisea_reportar', { p_tipo: tipo, p_reportado: String(id), p_nombre: String(nombre || '').slice(0, 40), p_motivo: motivo, p_reportante: Juntos.myId() });
      toast(v ? T.ok : T.okR);
    } catch (e) { toast(/demasiados/.test(String(e.message)) ? T.many : v ? T.err : T.errR); }
  },
  // botoncito del ranking mundial (Fame.renderWeb)
  bandera(r) {
    const b = this.mk('button', 'cu-flag', '🚩'); b.setAttribute('aria-label', this.T.rh(r.nombre)); b.title = this.T.rb;
    b.addEventListener('click', () => { Audio.click(); this.reportar('ranking', r.usuario, String(r.nombre).slice(0, 22)); }); return b;
  },
  // ---------------------------------------------------------------- 3. borrar la cuenta
  borrar() {
    const s = Cuenta.ses; if (!s) return; const c = this.panel('cu-del'), T = this.T; let conPlan = false;
    c.append(this.mk('h3', '', T.dh), this.mk('p', '', T.dp), this.mk('p', 'cu-small', T.dc));
    const l = this.mk('label', '', T.dw(s.usuario)), i = this.mk('input'); i.autocapitalize = 'none'; i.autocomplete = 'off'; i.spellcheck = false; i.id = 'cu-del-u'; l.htmlFor = i.id;
    const m = this.mk('p', 'cu-msg'); m.setAttribute('aria-live', 'polite'); const b = this.mk('div', 'btns'), y = this.mk('button', 'btn cu-rojo', T.dy), n = this.mk('button', 'btn primary', T.dn); b.append(y, n); c.append(l, i, m, b);
    n.addEventListener('click', () => { Audio.click(); Panel.close('cu-del'); });
    y.addEventListener('click', async () => {
      Audio.click(); const v = i.value.trim().toLowerCase(); if (v !== s.usuario.toLowerCase()) { m.textContent = T.dbad; i.focus(); return; }
      y.disabled = n.disabled = true; m.textContent = T.ding; clearTimeout(Cuenta.timer); Cuenta.timer = null;
      try {
        await Cuenta.rpc('odisea_borrar_cuenta', { p_usuario: s.usuario, p_token: s.token, p_confirma: v, p_con_plan: conPlan });
        for (const k of Object.keys(Cuenta.snapshot())) localStorage.removeItem(k);
        Cuenta.forget(T.dok); localStorage.removeItem('odisea-juntos-id'); m.textContent = T.dok; setTimeout(() => location.reload(), 1500);
      } catch (e) {
        const t = String(e && e.message || e); y.disabled = n.disabled = false;
        if (/plan_activo/.test(t)) { conPlan = true; m.textContent = T.dplan; } else m.textContent = /sesion_invalida/.test(t) ? T.dses : T.derr;
      }
    });
    Panel.open('cu-del');
  },
  init() {
    const T = this.T;
    // toda conexión con otros jugadores (mundo, grupos, salas, duelos) pasa por aquí: MRT hereda de RT
    const cn = RT.connect;
    RT.connect = function (sala, manos, estado) {
      if (Cuidado.ok()) return cn.call(this, sala, manos, estado);
      Cuidado.reglas(() => cn.call(this, sala, manos, estado), () => { G.settings.mundo = false; saveSettings(); syncSettings(); if (this === MRT) Juntos.stop(); if (estado) estado('error'); if (typeof Avatar !== 'undefined') Avatar.paintTitle(); toast(T.solo); });
    };
    const mm = $('#mp-meet-m'); if (mm) { const b = this.mk('button', 'mute', T.rb); b.id = 'mp-meet-r'; mm.after(b); b.addEventListener('click', () => { const id = Juntos.near, r = id && Juntos.R.get(id); if (r) this.reportar('viajero', id, r.name); }); }
    const lo = $('#ct-logout'); if (lo) { const p = this.mk('p', 'ct-txt'); const b = this.mk('button', 'cu-del-b', T.del); b.id = 'ct-borrar'; b.addEventListener('click', () => { Audio.click(); this.borrar(); }); p.appendChild(b); lo.parentElement.after(p); }
    const or = document.querySelector('#ct-out .ct-or'); if (or) or.after(this.legal());
    if (typeof Academia !== 'undefined' && Academia.authForm) { const af = Academia.authForm; Academia.authForm = function () { return af.call(this) + '<p class="cu-legal">' + Cuidado.legal().innerHTML + '</p>'; }; }
    const st = document.createElement('style'); st.textContent = '.cu-nb{z-index:9500}.cu-card{max-width:460px;box-sizing:border-box}.cu-card h3{font-family:var(--display);font-weight:normal;color:#ffe2a0;margin:4px 0 8px;font-size:1.3rem}.cu-card p,.cu-card li,.cu-card label{color:#f3e6c4;line-height:1.45}.cu-card ul{padding-left:20px;margin:8px 0}.cu-card li{margin:6px 0}.cu-link{display:inline-block;color:var(--gold);margin:2px 0 12px}'
      + '.cu-mot{display:grid;gap:8px;margin:12px 0}.cu-mot .btn,.cu-card>.btn{width:100%;margin:0}.cu-card input{width:100%;box-sizing:border-box;margin:8px 0;padding:11px 12px;border-radius:10px;border:1px solid rgba(233,199,122,.45);background:rgba(0,0,0,.35);color:#fff3d6;font:inherit;font-size:16px}.cu-card label{display:block;margin-top:8px}.cu-small{opacity:.8;font-size:.9rem}.cu-msg{min-height:1.3em;color:#ffd08a!important}'
      + '.btn.cu-rojo{background:#7c1f1a;color:#fff;border-color:#c9574e}.cu-del-b{background:none;border:0;color:#e79a90;text-decoration:underline;font:inherit;font-size:.95rem;padding:10px;cursor:pointer}.cu-flag{background:none;border:0;font-size:.85rem;opacity:.55;cursor:pointer;padding:8px;margin-left:2px}.cu-flag:hover{opacity:1}'
      + '.cu-legal{font-size:.85rem;opacity:.85;text-align:center;margin:8px 0;line-height:1.4}.cu-legal a{color:var(--gold,#e9c77a)}'; document.head.appendChild(st);
  },
  legal() {
    const T = this.T, p = this.mk('p', 'cu-legal'); const a = (h, t) => { const x = this.mk('a', '', t); x.href = this.link(h); x.target = '_blank'; x.rel = 'noopener'; return x; };
    p.append(T.alta, a('reglas.html', T.reg), T.y, a('privacidad.html', T.priv), '.'); return p;
  },
};

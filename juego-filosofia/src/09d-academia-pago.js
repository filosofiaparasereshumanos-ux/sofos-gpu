// ============================================================================
//  ACADEMIA · PAGOS CON PADDLE
//  Compra con Paddle Checkout (ventana superpuesta). La compra queda ligada a la
//  cuenta del juego (customData.usuario); Paddle avisa al servidor (Supabase →
//  función paddle-webhook) y el juego consulta el plan con odisea_acad_plan.
//  Mientras PADDLE_CFG.token esté vacío no se cobra nada (acceso anticipado).
//  Ver PAGOS.md.
// ============================================================================
const PADDLE_CFG = {
  env: 'production',          // 'sandbox' para probar con tarjetas de prueba
  token: 'live_06d4f9921e2f563cbf21b57e373',                  // token del lado del cliente (live_… o test_…): es público por diseño
  precios: { academia_mes: 'pri_01m91xesr31hqr5qgwf3600ecw', academia_anio: '', academia_unico: '' /* curso completo, pago único: ver 09g-zz-unico.js */, docente: 'pri_01m91xdfyv3rx47je71wt0t4bn' },
  // false: se puede comprar, pero nada se bloquea todavía (mientras se prueba el primer pago real). true: semanas 3-10 solo con plan.
  bloquear: true,
};
if (PADDLE_CFG.token && PADDLE_CFG.precios.academia_mes && PADDLE_CFG.bloquear) ACADEMIA.cobro = true;

Object.assign(Academia, {
  pago: null, // { plan, estado, vence, gestionar, actualizar_pago }
  async pullPlan() {
    if (!this.ses()) { this.pago = null; return null; }
    try { const r = await this.rpc('odisea_acad_plan', {}); this.pago = r || null; } catch (e) { /* sin servidor: sin cambios */ }
    return this.pago;
  },
  paddle() {
    if (this._pd) return this._pd;
    this._pd = new Promise((ok, no) => {
      if (window.Paddle) return ok(window.Paddle);
      const s = document.createElement('script'); s.src = 'https://cdn.paddle.com/paddle/v2/paddle.js'; s.async = true;
      s.onload = () => {
        try {
          if (PADDLE_CFG.env === 'sandbox') window.Paddle.Environment.set('sandbox');
          window.Paddle.Initialize({ token: PADDLE_CFG.token, eventCallback: (ev) => this.onPaddle(ev) });
          ok(window.Paddle);
        } catch (e) { no(e); }
      };
      s.onerror = () => { this._pd = null; no(new Error('paddle')); };
      document.head.appendChild(s);
    });
    return this._pd;
  },
  async buy(clave) {
    const price = PADDLE_CFG.precios[clave]; if (!PADDLE_CFG.token || !price) return;
    const s = this.ses();
    if (!s) {
      if (confirm('Para comprar necesitas una cuenta del juego (usuario y contraseña): así tu plan te acompaña en cualquier aparato. ¿Crear o entrar a tu cuenta ahora?')) {
        this.close(); try { Cuenta.setMode && Cuenta.setMode('nueva'); Cuenta.msg(''); show('cuenta'); } catch (e) { /* nada */ }
      }
      return;
    }
    this.hit('academia_compra_' + clave);
    try {
      const P = await this.paddle();
      P.Checkout.open({
        items: [{ priceId: price, quantity: 1 }],
        customData: { usuario: s.usuario },
        settings: { displayMode: 'overlay', theme: 'dark', locale: this.EN ? 'en' : 'es', allowLogout: false },
      });
    } catch (e) { alert('No se pudo abrir el pago. Revisa tu conexión e inténtalo de nuevo.'); }
  },
  onPaddle(ev) {
    if (!ev || ev.name !== 'checkout.completed') return;
    this.hit('academia_pago_ok');
    // el aviso de Paddle tarda unos segundos en llegar al servidor
    let k = 0; const before = JSON.stringify(this.pago);
    const tick = async () => {
      await this.pullPlan(); k++;
      if (JSON.stringify(this.pago) !== before || k >= 20) { if (this.view && this.view.k === 'home') this.home(); return; }
      setTimeout(tick, 3000);
    };
    setTimeout(tick, 2500);
    const n = document.querySelector('#ac .ac-paymsg'); if (n) n.textContent = '✓ Pago recibido. Activando tu plan…';
  },
  fecha(d) { try { return new Date(d).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; } },
});
{
  const A = Academia;
  // acceso: suscripción propia (Academia o Docente)
  const lk1 = A.locked.bind(A); A.locked = function (i) { if (this.pago && this.pago.plan) return false; return lk1(i); };
  // al traer el progreso, traer también el plan
  const pl1 = A.pull.bind(A); A.pull = async function () { await pl1(); await this.pullPlan(); };
  // inicio: botones de compra en cada plan y estado de la suscripción
  const hm1 = A.home.bind(A);
  A.home = function () {
    hm1(); const b = document.querySelector('#ac .ac-body'); if (!b) return; const e = this.esc, P = this.pago, on = !!(PADDLE_CFG.token && PADDLE_CFG.precios.academia_mes);
    const fine = [...b.querySelectorAll('.ac-fine')].find((x) => /Mercado Pago/.test(x.textContent));
    if (fine) fine.textContent = ACADEMIA.aviso + (on ? ' Pagos seguros con Paddle (tarjeta, PayPal, Apple Pay o Google Pay). Puedes cancelar cuando quieras.' : ' Los pagos se habilitarán pronto.');
    if (!on) return;
    const note = [...b.querySelectorAll('.ac-note')].find((x) => /Acceso anticipado/.test(x.textContent)); if (note && PADDLE_CFG.bloquear) note.remove();
    const btn = (clave, txt, pri) => '<button class="ac-btn' + (pri ? ' pri' : '') + ' ac-buy" data-k="' + clave + '">' + txt + '</button>';
    for (const card of b.querySelectorAll('.ac-plan')) {
      const t = card.querySelector('b').textContent; let h = '';
      if (/^Academia/.test(t)) h = P && P.plan ? '<em class="ac-have">✓ Tu plan</em>' : btn('academia_mes', 'Mensual · US$5', true) + (PADDLE_CFG.precios.academia_anio ? btn('academia_anio', 'Anual · US$45') : '');
      else if (/^Docente/.test(t)) h = P && P.plan === 'docente' ? '<em class="ac-have">✓ Tu plan</em>' : PADDLE_CFG.precios.docente ? btn('docente', 'Suscribirme · US$20') : '';
      if (h) { const d = document.createElement('div'); d.className = 'ac-buys'; d.innerHTML = h; card.appendChild(d); }
    }
    // estado de la suscripción
    const plans = b.querySelector('.ac-plans');
    if (plans) {
      const s = document.createElement('div'); s.className = 'ac-sub';
      if (P && P.plan) {
        const nom = P.plan === 'docente' ? 'Docente / Aula' : 'Academia';
        s.innerHTML = '<b>🎓 Plan ' + e(nom) + (P.estado === 'past_due' ? ' · pago pendiente' : P.estado === 'canceled' ? ' · cancelado' : ' · activo') + '</b><small>' +
          (P.vence ? (P.estado === 'canceled' ? 'Acceso hasta el ' : 'Próxima renovación: ') + e(this.fecha(P.vence)) : '') + '</small><div class="ac-row" style="justify-content:flex-start">' +
          (P.actualizar_pago ? '<a class="ac-btn" target="_blank" rel="noopener" href="' + e(P.actualizar_pago) + '">💳 Cambiar tarjeta</a>' : '') +
          (P.gestionar && P.estado !== 'canceled' ? '<a class="ac-btn" target="_blank" rel="noopener" href="' + e(P.gestionar) + '">Cancelar suscripción</a>' : '') + '</div>';
      } else s.innerHTML = '<small class="ac-paymsg">' + (this.ses() ? 'La compra queda ligada a tu cuenta «' + e(this.ses().usuario) + '».' : 'Para comprar necesitas una cuenta del juego: así tu plan te acompaña en cualquier aparato.') + ' Puedes cancelar cuando quieras.</small>';
      plans.after(s);
    }
    const lg = document.createElement('p'); lg.className = 'ac-fine'; lg.innerHTML = 'Pagos procesados por Paddle.com, nuestro revendedor y comerciante registrado. <a href="terminos.html" target="_blank">Términos</a> · <a href="reembolsos.html" target="_blank">Reembolso en 14 días</a> · <a href="privacidad.html" target="_blank">Privacidad</a> · <a href="curso.html" target="_blank">Ficha del curso</a>'; (b.querySelector('.ac-sub') || b.querySelector('.ac-plans')).after(lg);
    b.querySelectorAll('.ac-buy').forEach((x) => x.addEventListener('click', (ev) => { ev.stopPropagation(); this.click(); this.buy(x.dataset.k); }));
  };
  const css = document.createElement('style'); css.textContent = `
#ac .ac-buys{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ac .ac-buys .ac-btn{padding:8px 10px;font-size:.85rem}
#ac .ac-have{color:#9fe0a0;font-style:normal;font-weight:bold;margin-top:6px}
#ac .ac-sub{margin-top:10px;padding:12px;border-radius:12px;background:rgba(0,0,0,.25);border:1px solid rgba(216,178,90,.3);display:flex;flex-direction:column;gap:6px}#ac .ac-sub small{color:#cdb98f}
#ac a.ac-btn{text-decoration:none;display:inline-block}
#ac .ac-certok{display:block;margin-top:8px;color:#9fe0a0}`;
  document.head.appendChild(css);
}

// ---------------------------------------------------------------- certificado final (gratis al completar el curso)
Object.assign(Academia, {
  certFinal() {
    const st = this.load(), f = st.fin || {}, nx = ACADEMIA.semestres.filter((s) => (st.ex['s' + s.n] || {}).ok).length;
    if (nx < 8 || !f.ok || !f.essayOk) return;
    let name = st.name || ''; name = (prompt('¿Qué nombre quieres que aparezca en el certificado?', name) || '').trim().slice(0, 48); if (!name) return; st.name = name; this.save();
    const F = ACADEMIA.ficha, dt = Math.max(f.d || 0, f.essayD || 0) || Date.now(), fecha = new Date(dt).toLocaleDateString('es', { day: 'numeric', month: 'long', year: 'numeric' }), code = this.code('F', name, dt).replace('OR-SF', 'OR-CF');
    const c = document.createElement('canvas'); c.width = 1600; c.height = 1130; const g = c.getContext('2d');
    const bg = g.createLinearGradient(0, 0, 1600, 1130); bg.addColorStop(0, '#fbf3df'); bg.addColorStop(1, '#ead6a6'); g.fillStyle = bg; g.fillRect(0, 0, 1600, 1130);
    g.strokeStyle = '#7a5410'; g.lineWidth = 14; g.strokeRect(36, 36, 1528, 1058); g.lineWidth = 3; g.strokeRect(62, 62, 1476, 1006); g.lineWidth = 1; g.strokeRect(76, 76, 1448, 978);
    g.textAlign = 'center'; g.fillStyle = '#6a4a14'; g.font = '600 34px Georgia'; g.fillText('ACADEMIA DE FILOSOFÍA PARA SERES HUMANOS', 800, 160);
    g.fillStyle = '#2b1d08'; g.font = 'bold 78px Georgia'; g.fillText('Certificado de finalización', 800, 275);
    g.font = '30px Georgia'; g.fillStyle = '#4a3512'; g.fillText('Se certifica que', 800, 365);
    let fz = 80; do { g.font = 'bold ' + fz + 'px Georgia'; fz -= 4; } while (g.measureText(name).width > 1300 && fz > 36); g.fillStyle = '#1d1405'; g.fillText(name, 800, 465);
    g.strokeStyle = '#b08a3a'; g.lineWidth = 2; g.beginPath(); g.moveTo(360, 495); g.lineTo(1240, 495); g.stroke();
    g.font = '32px Georgia'; g.fillStyle = '#4a3512'; g.fillText('completó y aprobó el', 800, 565);
    g.font = 'italic bold 56px Georgia'; g.fillStyle = '#6a4a14'; g.fillText(F.titulo, 800, 640);
    g.font = '28px Georgia'; g.fillStyle = '#4a3512';
    g.fillText('8 semestres · ' + F.horas + ' horas cronológicas · 80 lecciones · 8 exámenes semestrales', 800, 705);
    g.fillText('Examen integral aprobado con ' + (f.s || 0) + ' de ' + (f.n || 50) + ' respuestas correctas y ensayo filosófico final.', 800, 750);
    g.fillText('De Sumer a la filosofía contemporánea, desde el realismo de Aristóteles y Tomás de Aquino.', 800, 795);
    g.font = 'bold 30px Georgia'; g.fillText(fecha, 800, 855);
    g.font = 'italic 28px Georgia'; g.textAlign = 'left'; g.fillText('El Guía', 190, 950); g.textAlign = 'right'; g.fillText('Filosofía para Seres Humanos', 1410, 950);
    g.strokeStyle = '#8a6420'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(170, 912); g.lineTo(470, 912); g.moveTo(1110, 912); g.lineTo(1430, 912); g.stroke();
    g.beginPath(); g.arc(800, 945, 52, 0, Math.PI * 2); g.fillStyle = '#9b1c1c'; g.fill(); g.fillStyle = '#f6e1b0'; g.font = 'bold 30px Georgia'; g.textAlign = 'center'; g.fillText('ΦΣ', 800, 956);
    g.font = '21px Georgia'; g.fillStyle = '#7a6236'; g.fillText('Código ' + code + ' · ' + ACADEMIA.aviso.split('.')[0] + '. No es un título universitario oficial.', 800, 1030);
    c.toBlob((b) => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'certificado-curso-de-filosofia.png'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); }, 'image/png');
    this.hit('academia_certificado');
  },
});
{
  const A = Academia, hm2 = A.home.bind(A);
  A.home = function () {
    hm2(); const b = document.querySelector('#ac .ac-body'); const cx = b && b.querySelector('.ac-exam .ac-final'); if (!cx) return;
    const st = this.load(), f = st.fin || {}, nx = ACADEMIA.semestres.filter((s) => (st.ex['s' + s.n] || {}).ok).length, row = cx.parentElement;
    const sm = row.parentElement.querySelector('small'); if (sm) sm.textContent = sm.textContent.replace('Lleva un código verificable.', 'Es gratis y lleva un código verificable.');
    if (nx >= 8 && f.ok && f.essayOk) {
      row.insertAdjacentHTML('beforeend', '<button class="ac-btn pri ac-getcert">🎓 Descargar certificado</button>');
      row.querySelector('.ac-getcert').addEventListener('click', () => { this.click(); this.certFinal(); });
      const d = document.createElement('small'); d.className = 'ac-certok'; d.textContent = '✓ ¡Completaste el curso! Tu certificado de ' + ACADEMIA.ficha.horas + ' horas está listo.'; row.after(d);
    }
  };
}
// enlace directo a la Academia (curso.html → index.html#academia)
if (location.hash === '#academia') setTimeout(() => { try { Academia.open(); } catch (e) { /* nada */ } }, 1800);

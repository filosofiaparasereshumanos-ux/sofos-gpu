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
  token: '',                  // token del lado del cliente (live_… o test_…): es público por diseño
  precios: { academia_mes: '', academia_anio: '', docente: '', cert: '' }, // pri_…
};
if (PADDLE_CFG.token && PADDLE_CFG.precios.academia_mes) ACADEMIA.cobro = true;

Object.assign(Academia, {
  pago: null, // { plan, estado, vence, gestionar, actualizar_pago, cert }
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
    const note = [...b.querySelectorAll('.ac-note')].find((x) => /Acceso anticipado/.test(x.textContent)); if (note) note.remove();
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
    // certificado final pagado
    const cx = b.querySelector('.ac-exam .ac-final'), fin = this.load().fin || {};
    if (cx && PADDLE_CFG.precios.cert) {
      const row = cx.parentElement, d = document.createElement('small'); d.className = 'ac-certpay';
      if (P && P.cert) d.textContent = '✓ Certificado pagado. ' + (fin.ok && fin.essayOk ? 'Tu ensayo está en revisión; recibirás el certificado con su código.' : 'Cuando apruebes el examen integral y entregues el ensayo, se emitirá tu certificado.');
      else if (fin.ok && fin.essayOk) { row.insertAdjacentHTML('beforeend', btn('cert', '🎓 Solicitar certificado · US$30', true)); d.textContent = 'Un evaluador lee tu ensayo y emite el certificado de finalización con código verificable.'; }
      if (d.textContent) row.after(d);
    }
    b.querySelectorAll('.ac-buy').forEach((x) => x.addEventListener('click', (ev) => { ev.stopPropagation(); this.click(); this.buy(x.dataset.k); }));
  };
  // ensayo: texto del pago
  const es1 = A.essay.bind(A);
  A.essay = function () { es1(); const f = [...document.querySelectorAll('#ac .ac-fine')].find((x) => /próximamente/.test(x.textContent)); if (f && PADDLE_CFG.token && PADDLE_CFG.precios.cert) f.textContent = 'Con el certificado final (US$30) un evaluador lee tu ensayo antes de emitir el certificado de finalización con código verificable. Tu ensayo se guarda en tu cuenta.'; };
  const css = document.createElement('style'); css.textContent = `
#ac .ac-buys{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}#ac .ac-buys .ac-btn{padding:8px 10px;font-size:.85rem}
#ac .ac-have{color:#9fe0a0;font-style:normal;font-weight:bold;margin-top:6px}
#ac .ac-sub{margin-top:10px;padding:12px;border-radius:12px;background:rgba(0,0,0,.25);border:1px solid rgba(216,178,90,.3);display:flex;flex-direction:column;gap:6px}#ac .ac-sub small{color:#cdb98f}
#ac a.ac-btn{text-decoration:none;display:inline-block}
#ac .ac-certpay{display:block;margin-top:8px;color:#cdb98f}`;
  document.head.appendChild(css);
}

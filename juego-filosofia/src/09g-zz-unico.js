// ============================================================================
//  ACADEMIA · CURSO COMPLETO CON PAGO ÚNICO (precio de lanzamiento)
//  Se enciende solo cuando PADDLE_CFG.precios.academia_unico tiene el id (pri_…)
//  del precio en Paddle. Mientras esté vacío, dentro del juego todo sigue igual.
//  Encendido: la portada y el muro de pago ofrecen el curso por un pago único, y
//  no se ofrecen ni la mensualidad ni los regalos de 3 y 12 meses (costarían más
//  que el curso entero). Quien ya paga por mes o tiene un regalo no cambia, y los
//  códigos de regalo se siguen canjeando.
//  El mismo precio se escribe en curso.html (CURSO.precio).
// ============================================================================
const UNICO = { monto: Academia.EN ? 'CLP 9,990' : '$9.990' };
if (PADDLE_CFG.precios.academia_unico) {
  const A = Academia, T = (es, en) => (A.EN ? en : es);
  A.hasGift = () => false;
  const hm = A.home; A.home = function () {
    hm.call(this); const o = document.querySelector('#ac .acp-offer'); if (!o) return; o.classList.remove('navi');
    o.innerHTML = '<div class="acp-otag">' + T('Precio de lanzamiento', 'Launch price') + '</div><div class="acp-price"><b>' + UNICO.monto + '</b></div><div class="acp-alt">' + T('pesos chilenos, pago único', 'Chilean pesos, one-time payment') + '</div>' +
      '<ul><li>' + [T('Los 8 semestres y las 80 lecciones narradas, sin vencimiento', 'All 8 semesters and 80 narrated lessons, with no expiry'), T('Lecturas de las fuentes, cuestionarios y exámenes', 'Readings from the sources, quizzes and exams'), T('Tu cuaderno guardado en tu cuenta', 'Your notebook saved in your account'), T('Certificado de finalización sin costo', 'Certificate of completion at no cost')].join('</li><li>') + '</li></ul>' +
      '<button class="acp-btn gold wide acp-buy">' + T('Comprar el curso', 'Buy the course') + '</button><p class="acp-small">' + T('Las dos primeras semanas de cada semestre son gratis. Reembolso en 14 días.', 'The first two weeks of every semester are free. 14-day refund.') + '</p>';
    o.querySelector('.acp-buy').addEventListener('click', () => { this.click(); this.paywall(); });
  };
  const pw = A.paywall; A.paywall = function (n, i) {
    const P = PADDLE_CFG.precios, m = P.academia_mes; P.academia_mes = P.academia_unico; let r; // el muro de siempre, con una sola opción
    try { r = pw.call(this, n, i); } finally { P.academia_mes = m; }
    const d = document.querySelector('#ac .ac-sheet'); if (!d) return r; const x = d.querySelector('.ac-xtag'); if (x) x.remove();
    const o = d.querySelector('.ac-opt'); if (o) { o.dataset.k = 'academia_unico'; o.querySelector('b').textContent = UNICO.monto + ' · ' + T('pago único', 'one-time payment'); o.querySelector('small').textContent = T('Precio de lanzamiento en pesos chilenos. Sin mensualidades ni vencimiento.', 'Launch price in Chilean pesos. No monthly fee, no expiry.'); }
    d.querySelectorAll('.ac-opt').forEach((y) => { if (y !== o) y.remove(); }); return r;
  };
  // el muro guarda la opción elegida como «academia_mes»: aquí se compra siempre el pago único
  const by = A.buy; A.buy = function (k) { return by.call(this, k === 'academia_mes' ? 'academia_unico' : k); };
  const sm = A.sem; A.sem = function (n) { const r = sm.call(this, n); document.querySelectorAll('#ac .ac-week.lock small').forEach((x) => { x.textContent = T('🔒 Con el curso completo', '🔒 With the full course'); }); return r; };
}

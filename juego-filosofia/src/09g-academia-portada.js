// ACADEMIA · PORTADA SIMPLE
// Reemplaza la portada acumulada por capas con una sola página clara:
// 1) portada con la promesa y dos botones (empezar / regalar), 2) los 8 semestres,
// 3) la oferta (suscripción o, si ya tiene plan, su estado), 4) el regalo,
// 5) lo demás plegado (cómo funciona, ficha, certificado, docentes e instituciones) y el aviso legal.
(() => {
  const A = Academia;
  A.home = function () {
    this.hush(); const AC = ACADEMIA, e = this.esc, st = this.load(), P = this.pago || null;
    const cobra = !!AC.cobro, inst = this.srv && this.srv.inst, conPlan = !!((P && P.plan) || (inst && inst.vigente) || !cobra);
    const tot = AC.semestres.reduce((a, s) => a + this.nDone(s.n), 0), empezo = tot > 0 || Object.keys(st.w || {}).length > 0;
    // siguiente semana pendiente (para «Continuar»)
    let nx = null;
    for (const s of AC.semestres) { const W = this.weeks(s.n) || []; const i = W.findIndex((w) => !this.done(w)); if (i >= 0) { nx = { n: s.n, i, w: W[i] }; break; } }
    const ses = this.ses(), nombre = ses ? ses.usuario : '';

    // 1 · portada
    let h = '<section class="acp-hero"><div class="acp-hin">' +
      '<div class="acp-eye">Filosofía para Seres Humanos</div>' +
      '<h1>Curso de Filosofía</h1>' +
      '<p class="acp-lead">' + (empezo && nombre ? 'Qué bueno verte, ' + e(nombre) + '. ' : '') + 'Las grandes preguntas, de Sumer a hoy, pensadas en serio desde el realismo de Aristóteles y Tomás de Aquino.</p>' +
      '<div class="acp-facts"><span>8 semestres</span><span>80 lecciones narradas</span><span>Certificado gratis</span></div>' +
      '<div class="acp-ctas">' +
      (empezo && nx ? '<button class="acp-btn gold acp-go">▶ Continuar · semestre ' + nx.n + ', semana ' + (nx.i + 1) + '</button>' : '<button class="acp-btn gold acp-go">▶ ' + (conPlan ? 'Empezar el curso' : 'Empezar gratis') + '</button>') +
      (this.hasGift() ? '<button class="acp-btn ghost acp-gift">🎁 Regalar</button>' : '') +
      '</div></div></section>';
    if (inst) h += '<p class="acp-note">🎓 Estudias con ' + e(inst.nombre) + '. Tu avance se comparte con tu institución.</p>';

    // 2 · el programa
    h += '<h2 class="acp-h">El programa</h2><div class="acp-sems">';
    for (const s of AC.semestres) {
      const W = this.weeks(s.n), d = W ? this.nDone(s.n) : 0, ok = (st.ex['s' + s.n] || {}).ok;
      h += '<button class="acp-sem" data-n="' + s.n + '"><span class="acp-simg" style="background-image:url(' + this.img('sem-' + s.n) + ')"><i>' + s.n + '</i></span><span class="acp-st"><b>' + e(s.t) + '</b><small>' + e(s.d) + '</small>' +
        (d ? '<span class="acp-bar"><i style="width:' + Math.round(d / W.length * 100) + '%"></i></span><em>' + (ok ? '🏅 Aprobado · ' : '') + d + ' de ' + W.length + ' semanas</em>' : '') + '</span><span class="acp-arr">›</span></button>';
    }
    h += '</div>';

    // 3 · oferta o estado del plan
    if (!conPlan) {
      const anio = PADDLE_CFG.precios.academia_anio;
      const navi = Date.now() < Date.UTC(2027, 0, 7);
      h += '<section class="acp-offer' + (navi ? ' navi' : '') + '"><div class="acp-otag">' + (navi ? '🎄 Súper oferta de Navidad' : 'Curso completo') + '</div><div class="acp-price"><b>US$5</b><span>al mes</span></div>' +
        (anio ? '<div class="acp-alt">o US$45 al año</div>' : '') +
        '<ul><li>Los 8 semestres y las 80 lecciones narradas por el Guía</li><li>Lecturas de las fuentes, cuestionarios y exámenes</li><li>Tu cuaderno guardado en tu cuenta</li><li>Certificado de finalización sin costo</li></ul>' +
        '<button class="acp-btn gold wide acp-buy">Suscribirme</button>' +
        '<p class="acp-small">Las dos primeras semanas de cada semestre son gratis. Cancela cuando quieras · reembolso en 14 días.</p></section>';
    } else if (P && P.plan) {
      const nom = P.plan === 'docente' ? 'Docente / Aula' : 'Academia';
      h += '<section class="acp-plan"><b>✓ Plan ' + e(nom) + (P.estado === 'past_due' ? ' · pago pendiente' : P.estado === 'canceled' ? ' · cancelado' : ' · activo') + '</b>' +
        (P.vence ? '<small>' + (P.estado === 'canceled' || String(P.id || '').startsWith('reg_') ? 'Acceso hasta el ' : 'Próxima renovación: ') + e(this.fecha(P.vence)) + '</small>' : '') +
        ((P.actualizar_pago || P.gestionar) ? '<div class="acp-links">' + (P.actualizar_pago ? '<a target="_blank" rel="noopener" href="' + e(P.actualizar_pago) + '">Cambiar tarjeta</a>' : '') + (P.gestionar && P.estado !== 'canceled' ? '<a target="_blank" rel="noopener" href="' + e(P.gestionar) + '">Cancelar suscripción</a>' : '') + '</div>' : '') + '</section>';
    }

    // 4 · regalo
    if (this.hasGift()) {
      const R = REGALO_CFG;
      h += '<section class="acp-gift" style="background-image:linear-gradient(90deg,rgba(14,10,5,.94) 30%,rgba(14,10,5,.55)),url(' + this.img('regalo') + ')">' +
        '<div class="acp-gtag">🎄 Navidad</div><h3>Regala el curso</h3><p>Pago único, sin renovación. Recibes al instante un código y una tarjeta para enviar.</p><div class="acp-gopts">' +
        [3, 12].filter((m) => R.precios[m]).map((m) => '<button class="acp-btn ' + (m === 12 ? 'gold' : 'ghost') + ' acp-gm" data-m="' + m + '">' + m + ' meses · ' + R.montos[m] + '</button>').join('') +
        '</div><div class="acp-links"><a href="#" class="acp-canj">¿Te regalaron el curso? Canjear código</a><a href="#" class="acp-inv">Invitar a un amigo</a></div></section>';
    } else h += '<p class="acp-center"><a href="#" class="acp-inv">📲 Invitar a un amigo</a></p>';

    // 5 · lo demás, plegado
    const nxe = AC.semestres.filter((s) => (st.ex['s' + s.n] || {}).ok).length, fin = st.fin || {}, listo = nxe >= 8 && fin.ok && fin.essayOk;
    const det = (t, body, open) => '<details class="acp-det"' + (open ? ' open' : '') + '><summary>' + t + '</summary><div class="acp-dbody">' + body + '</div></details>';
    h += '<div class="acp-more">';
    h += det('🎓 Certificado final' + (nxe ? ' · ' + nxe + '/8' : ''), '<p>Gratis al terminar: aprueba los exámenes de los 8 semestres (' + nxe + '/8), el examen integral (' + (fin.ok ? '✓ aprobado' : '50 preguntas, 70 %') + ') y un ensayo final (' + (fin.essayOk ? '✓ entregado' : 'mínimo 1.500 palabras') + '). Lleva un código verificable.</p><div class="acp-row">' +
      (listo ? '<button class="acp-btn gold acp-cert">🎓 Descargar certificado</button>' : '') + '<button class="acp-btn ghost acp-essay">✍️ Ensayo final</button><button class="acp-btn ghost acp-final"' + (nxe >= 8 ? '' : ' disabled') + '>Examen integral</button></div>', nxe >= 8);
    h += det('¿Cómo es cada semana?', '<ul class="acp-how"><li><b>🎧 Lección</b> narrada por el Guía, con su profundización de unos 15 minutos.</li><li><b>📜 Lectura</b> de las fuentes, con su referencia.</li><li><b>📖 Fuente</b> primaria larga, con guía de lectura.</li><li><b>✅ Cuestionario</b> de 10 preguntas: apruebas con 8.</li><li><b>🖋️ Comentario de texto</b> guiado, con rúbrica.</li><li><b>⚖️ Caso</b> para pensar.</li><li><b>✍️ Reflexión</b> en tu cuaderno de filosofía.</li><li><b>🌍 Mundo</b>: visitas la época en el juego.</li><li><b>🏅 Examen</b> al final de cada semestre.</li></ul>');
    h += det('Ficha del programa', (this.fichaHTML ? this.fichaHTML() : '') + '<div class="acp-row"><button class="acp-btn ghost acp-prog">📄 Programa completo y bibliografía</button></div>');
    h += det('Docentes e instituciones', '<p><b>Docente / Aula · US$20 al mes.</b> Todo el curso y un aula de hasta 40 estudiantes con panel de notas.</p>' +
      (P && P.plan === 'docente' ? '<p>✓ Es tu plan.</p>' : PADDLE_CFG.precios.docente && cobra ? '<div class="acp-row"><button class="acp-btn ghost acp-doc">Suscribirme como docente</button></div>' : '') +
      '<p><b>Colegios y universidades.</b> Cuentas para cada estudiante, panel de avance y prueba gratis de 30 días.</p><div class="acp-row"><button class="acp-btn ghost acp-inst">🏛️ Plan para instituciones</button></div>');
    h += '</div>';
    h += '<p class="acp-fine">' + e(AC.aviso) + (cobra ? ' Pagos seguros procesados por Paddle.com, nuestro revendedor y comerciante registrado (tarjeta, PayPal, Apple Pay o Google Pay).' : '') +
      ' <a href="terminos.html" target="_blank">Términos</a> · <a href="reembolsos.html" target="_blank">Reembolsos</a> · <a href="privacidad.html" target="_blank">Privacidad</a></p>';

    const b = this.page('Academia', h, { k: 'home' });
    const on = (sel, fn) => b.querySelectorAll(sel).forEach((x) => x.addEventListener('click', (ev) => { ev.preventDefault(); this.click(); fn(x); }));
    on('.acp-go', () => { if (nx && empezo) { if (this.locked(nx.i) && this.paywall) this.paywall(nx.n, nx.i); else this.week(nx.n, nx.i); } else this.sem(1); });
    on('.acp-sem', (x) => this.sem(+x.dataset.n));
    on('.acp-buy', () => this.paywall());
    on('.acp-gift', () => this.regalo());
    on('.acp-gm', (x) => this.regalo(+x.dataset.m));
    on('.acp-canj', () => this.canjear());
    on('.acp-inv', () => this.invitar());
    on('.acp-cert', () => this.certFinal());
    on('.acp-essay', () => this.essay());
    on('.acp-final', (x) => { if (!x.disabled) this.finalExam(); });
    on('.acp-prog', () => this.prog());
    on('.acp-inst', () => this.inst());
    on('.acp-doc', () => this.buy('docente'));
  };

  const css = document.createElement('style'); css.textContent = `
#ac .acp-hero{position:relative;margin:-4px -4px 18px;border-radius:18px;overflow:hidden;min-height:430px;display:flex;align-items:flex-end;background:linear-gradient(180deg,rgba(14,10,5,.05) 0%,rgba(14,10,5,.55) 45%,#140e07 96%),url(img/academia.jpg) center/cover;box-shadow:0 0 0 1px rgba(233,199,122,.35),0 18px 40px rgba(0,0,0,.45)}
#ac .acp-hin{padding:22px 20px 22px}
#ac .acp-eye{color:#e9c77a;font-size:.72rem;letter-spacing:.18em;text-transform:uppercase}
#ac .acp-hero h1{font-family:var(--display,Georgia);font-size:clamp(2.1rem,9vw,3.2rem);line-height:1.02;margin:8px 0 10px;color:#fff3d6;text-shadow:0 2px 18px rgba(0,0,0,.6);letter-spacing:.02em}
#ac .acp-lead{margin:0 0 12px;font-size:1.06rem;line-height:1.5;color:#f1e4c6;max-width:560px}
#ac .acp-facts{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:16px}
#ac .acp-facts span{font-size:.8rem;padding:4px 10px;border-radius:99px;background:rgba(233,199,122,.14);border:1px solid rgba(233,199,122,.4);color:#f5dfa8}
#ac .acp-ctas,#ac .acp-row,#ac .acp-gopts{display:flex;flex-wrap:wrap;gap:10px;align-items:center}#ac .acp-ctas .acp-btn{margin:0;box-sizing:border-box;height:52px;padding:0 18px;display:inline-flex;align-items:center;gap:6px}
#ac .acp-btn{font:inherit;font-size:1rem;cursor:pointer;border-radius:12px;padding:12px 18px;border:1px solid rgba(233,199,122,.55);line-height:1.25;min-height:0;height:auto;transition:transform .15s,filter .15s}
#ac .acp-btn:active{transform:scale(.97)}
#ac .acp-btn.gold{background:linear-gradient(#f3cd77,#c9922f);color:#1d1405;font-weight:bold;border-color:#f3d48a;box-shadow:0 6px 18px rgba(201,146,47,.35)}
#ac .acp-btn.ghost{background:rgba(20,14,7,.55);color:#f5e6c4}
#ac .acp-btn.wide{width:100%}
#ac .acp-btn[disabled]{opacity:.45;cursor:default}
#ac .acp-h{font-family:var(--display,Georgia);font-weight:normal;color:#e9c77a;font-size:1.25rem;letter-spacing:.06em;margin:6px 2px 10px}
#ac .acp-sems{display:flex;flex-direction:column;gap:8px;margin-bottom:22px}
#ac .acp-sem{display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;text-align:left;font:inherit;color:inherit;padding:8px 10px 8px 8px;border-radius:14px;border:1px solid rgba(216,178,90,.28);background:rgba(0,0,0,.22);cursor:pointer}
#ac .acp-sem:hover{border-color:#e9bb5c;background:rgba(233,187,92,.08)}
#ac .acp-simg{flex:none;position:relative;width:74px;height:74px;border-radius:10px;background:#2a1d0c center/cover;box-shadow:0 0 0 1px rgba(216,178,90,.3)}
#ac .acp-simg i{position:absolute;left:5px;top:5px;width:22px;height:22px;border-radius:50%;background:rgba(20,14,7,.82);color:#f3cd77;font-style:normal;font-size:.8rem;display:grid;place-items:center}
#ac .acp-st{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
#ac .acp-st b{font-size:1.02rem;color:#fbeed2}
#ac .acp-st small{color:#cdb98f;font-size:.85rem;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#ac .acp-st em{font-style:normal;font-size:.75rem;color:#e9c77a}
#ac .acp-bar{height:4px;border-radius:4px;background:rgba(255,255,255,.1);margin-top:4px;overflow:hidden}
#ac .acp-bar i{display:block;height:100%;background:linear-gradient(90deg,#c9922f,#f3cd77)}
#ac .acp-arr{color:#e9c77a;font-size:1.5rem;padding:0 2px}
#ac .acp-offer{position:relative;margin:0 0 16px;padding:22px 20px 18px;border-radius:18px;text-align:center;background:radial-gradient(120% 90% at 50% 0%,rgba(233,187,92,.2),rgba(20,14,7,.6) 70%);border:1px solid #e9bb5c;box-shadow:0 10px 30px rgba(0,0,0,.35)}
#ac .acp-offer.navi{border-color:#e05a4f!important;box-shadow:0 0 0 1px rgba(224,90,79,.4),0 18px 50px rgba(224,90,79,.18)}#ac .acp-offer.navi .acp-otag{background:linear-gradient(90deg,#c9262f,#e8524a);color:#fff;font-weight:700}
#ac .acp-otag{display:inline-block;font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:#1d1405;background:#f3cd77;border-radius:99px;padding:3px 12px}
#ac .acp-price{display:flex;justify-content:center;align-items:baseline;gap:6px;margin:10px 0 0}
#ac .acp-price b{font-family:var(--display,Georgia);font-size:3rem;color:#fff1cf;line-height:1}
#ac .acp-price span{color:#e6d6b4}
#ac .acp-alt{color:#cdb98f;font-size:.9rem;margin-top:2px}
#ac .acp-offer ul{list-style:none;padding:0;margin:14px auto 16px;max-width:400px;text-align:left}
#ac .acp-offer li{padding:5px 0 5px 26px;position:relative;color:#f1e4c6;font-size:.95rem}
#ac .acp-offer li:before{content:'✓';position:absolute;left:4px;color:#f3cd77;font-weight:bold}
#ac .acp-small{margin:10px 0 0;font-size:.8rem;color:#b8a888}
#ac .acp-plan{margin:0 0 16px;padding:14px 16px;border-radius:14px;border:1px solid rgba(120,200,140,.45);background:rgba(40,90,55,.18);display:flex;flex-direction:column;gap:4px}
#ac .acp-plan small{color:#cdb98f}
#ac .acp-gift{margin:0 0 18px;padding:20px 18px;border-radius:18px;background-size:cover;background-position:center right;border:1px solid rgba(233,199,122,.4)}
#ac .acp-gtag{font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;color:#9fd8a8}
#ac .acp-gift h3{font-family:var(--display,Georgia);font-weight:normal;font-size:1.6rem;margin:4px 0 6px;color:#fff3d6}
#ac .acp-gift p{margin:0 0 14px;color:#efe0bf;max-width:300px;font-size:.95rem}
#ac .acp-links{display:flex;flex-wrap:wrap;gap:6px 16px;margin-top:12px;font-size:.88rem}
#ac .acp-links a,#ac .acp-center a,#ac .acp-fine a{color:#e9c77a}
#ac .acp-center{text-align:center}
#ac .acp-note{font-size:.9rem;color:#e6d6b4;background:rgba(233,187,92,.08);border-radius:10px;padding:8px 12px}
#ac .acp-more{display:flex;flex-direction:column;gap:6px;margin-bottom:14px}
#ac .acp-det{border:1px solid rgba(216,178,90,.22);border-radius:12px;background:rgba(0,0,0,.18)}
#ac .acp-det summary{cursor:pointer;padding:12px 14px;color:#f1e4c6;list-style:none;display:flex;justify-content:space-between}
#ac .acp-det summary::-webkit-details-marker{display:none}
#ac .acp-det summary:after{content:'+';color:#e9c77a;font-size:1.2rem;line-height:1}
#ac .acp-det[open] summary:after{content:'–'}
#ac .acp-dbody{padding:0 14px 14px;color:#e6d6b4;font-size:.93rem}
#ac .acp-dbody p{margin:0 0 10px}
#ac .acp-how{padding-left:0;list-style:none;margin:0}
#ac .acp-how li{padding:4px 0}
#ac .acp-fine{font-size:.78rem;color:#9f9070;line-height:1.5}
`;
  document.head.appendChild(css);
})();

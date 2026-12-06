// ACADEMIA · INVITAR A UN AMIGO
// Un panel que genera una tarjeta hermosa (imagen 1080×1350 con el logo) y un mensaje
// en español, en inglés o en los dos, listo para WhatsApp. Reemplaza el invitar() de texto simple.
(() => {
  const A = Academia;
  const EN = document.documentElement.lang === 'en';
  const URL_ES = 'https://filosofiaparasereshumanos-ux.github.io/';
  const URL_EN = 'https://filosofiaparasereshumanos-ux.github.io/sofos-gpu/juego-filosofia/index-en.html?academia';
  // String.raw: el traductor automático no toca estos textos (la tarjeta en español debe seguir en español en la versión inglesa)
  const K = String.raw, NL = '\n';
  const TX = {
    es: {
      eye: K`FILOSOFÍA PARA SERES HUMANOS`, title: [K`Curso de`, K`Filosofía`],
      tag: K`El curso más completo y divertido para aprender filosofía`,
      facts: [K`8 semestres`, K`80 lecciones narradas`, K`41 mundos para jugar`, K`Certificado`],
      quote: K`«Todos los hombres desean por naturaleza saber.»`, qa: K`Aristóteles`,
      from: (n) => n + K` te invita`, cta: K`Empieza gratis`,
      msg: (n, u) => K`🏛️ *El curso más completo y divertido para aprender filosofía*` + NL + NL + (n ? n + K` te invita al ` : K`Te invito al `) +
        K`*Curso de Filosofía* de Filosofía para Seres Humanos: 8 semestres y 80 lecciones narradas, de Sumer a hoy, con lecturas de las fuentes, exámenes, certificado y un juego con 41 mundos para recorrer la historia del pensamiento.` + NL + NL + K`✨ Empieza gratis aquí:` + NL + '👉 ' + u,
    },
    en: {
      eye: 'PHILOSOPHY FOR HUMAN BEINGS', title: ['Philosophy', 'Course'],
      tag: 'The most complete and fun course to learn philosophy',
      facts: ['8 semesters', '80 narrated lessons', '41 worlds to play', 'Certificate'],
      quote: '“All men by nature desire to know.”', qa: 'Aristotle',
      from: (n) => n + ' invites you', cta: 'Start free',
      msg: (n, u) => '🏛️ *The most complete and fun course to learn philosophy*\n\n' + (n ? n + ' invites you to the ' : 'Join me in the ') +
        '*Philosophy Course* by Philosophy for Human Beings: 8 semesters and 80 narrated lessons, from Sumer to today, with primary-source readings, exams, a certificate and a game with 41 worlds to travel through the history of thought.\n\n✨ Start free here:\n👉 ' + u,
    },
  };
  const UI = EN ? {
    h: '💌 Invite a friend', p: 'Share the course with someone who loves to ask big questions. We create a card and a message for you.',
    name: 'Your name (optional)', lang: 'Language', both: 'Español + English', es: 'Español', en: 'English',
    wa: 'Send on WhatsApp', share: 'Share image + message', dl: 'Save image', cp: 'Copy message', ok: '✓ Copied',
    tip: 'Tip: on your phone, «Share image + message» sends the card and the text together to WhatsApp.',
  } : {
    h: '💌 Invita a un amigo', p: 'Comparte el curso con alguien a quien le gusten las grandes preguntas. Te preparamos una tarjeta y un mensaje.',
    name: 'Tu nombre (opcional)', lang: 'Idioma', both: 'Español + English', es: 'Español', en: 'English',
    wa: 'Enviar por WhatsApp', share: 'Compartir imagen y mensaje', dl: 'Guardar imagen', cp: 'Copiar mensaje', ok: '✓ Copiado',
    tip: 'En el celular, «Compartir imagen y mensaje» manda la tarjeta y el texto juntos a WhatsApp.',
  };
  const WA_SVG = '<svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7zm5.9-8c-.3-.2-1.9-1-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6 0-.9.4s-1.2 1.2-1.2 2.9 1.2 3.3 1.4 3.6 2.4 3.7 5.9 5.2c2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.2-.2-.6-.4z"/></svg>';

  const imgs = {};
  const load = (src) => imgs[src] || (imgs[src] = new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }));

  function wrap(g, text, x, y, maxW, lh, maxLines) {
    const words = text.split(' '); let line = '', n = 0;
    for (const w of words) {
      const t = line ? line + ' ' + w : w;
      if (g.measureText(t).width > maxW && line) { g.fillText(line, x, y); y += lh; line = w; if (++n >= maxLines - 1) { /* última línea */ } } else line = t;
    }
    g.fillText(line, x, y); return y + lh;
  }

  // Dibuja la tarjeta. modo: 'both' | 'es' | 'en'
  async function draw(c, modo, nombre) {
    const g = c.getContext('2d'), W = c.width, H = c.height;
    const P = TX[modo === 'en' ? 'en' : 'es'], S = modo === 'both' ? TX.en : null;
    const [bg, logo] = await Promise.all([load('img/academia.jpg'), load('img/logo-fpsh.png')]);
    try { if (document.fonts && document.fonts.load) await document.fonts.load('700 40px Cinzel'); } catch (e) { /* nada */ }
    const serif = (document.fonts && document.fonts.check && document.fonts.check('700 40px Cinzel')) ? 'Cinzel, Georgia, serif' : 'Georgia, "Times New Roman", serif';
    // fondo
    const bgr = g.createLinearGradient(0, 0, 0, H); bgr.addColorStop(0, '#1c1208'); bgr.addColorStop(1, '#070503'); g.fillStyle = bgr; g.fillRect(0, 0, W, H);
    if (bg) { const s = Math.max(W / bg.width, H / bg.height) * 1.05; g.globalAlpha = .62; g.drawImage(bg, (W - bg.width * s) / 2, (H - bg.height * s) / 2 - 40, bg.width * s, bg.height * s); g.globalAlpha = 1; }
    const sh = g.createLinearGradient(0, 0, 0, H); sh.addColorStop(0, 'rgba(8,5,2,.55)'); sh.addColorStop(.32, 'rgba(8,5,2,.35)'); sh.addColorStop(.62, 'rgba(8,5,2,.82)'); sh.addColorStop(1, 'rgba(6,4,2,.97)'); g.fillStyle = sh; g.fillRect(0, 0, W, H);
    const vg = g.createRadialGradient(W / 2, H * .42, W * .2, W / 2, H * .5, W * .95); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
    // polvo dorado (fijo, para que la imagen sea estable)
    let sd = 7; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
    for (let k = 0; k < 120; k++) { const x = rnd() * W, y = rnd() * H, r = rnd() * 2.6 + .5; g.fillStyle = 'rgba(255,' + (200 + rnd() * 50 | 0) + ',140,' + (.12 + rnd() * .5) + ')'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
    // marco
    g.strokeStyle = 'rgba(217,179,90,.9)'; g.lineWidth = 4; g.strokeRect(36, 36, W - 72, H - 72); g.lineWidth = 1.2; g.strokeRect(52, 52, W - 104, H - 104);
    g.fillStyle = '#d9b35a'; for (const [x, y] of [[36, 36], [W - 36, 36], [36, H - 36], [W - 36, H - 36]]) { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-9, -9, 18, 18); g.restore(); }
    g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    // logo con halo
    let y = 88;
    if (logo) { const lh = 190, lw = logo.width / logo.height * lh; const hal = g.createRadialGradient(W / 2, y + lh / 2, 10, W / 2, y + lh / 2, lh * .8); hal.addColorStop(0, 'rgba(233,199,122,.35)'); hal.addColorStop(1, 'rgba(233,199,122,0)'); g.fillStyle = hal; g.fillRect(W / 2 - lh, y - 40, lh * 2, lh + 80); g.shadowColor = 'rgba(0,0,0,.7)'; g.shadowBlur = 18; g.drawImage(logo, W / 2 - lw / 2, y, lw, lh); g.shadowBlur = 0; y += lh + 62; } else y += 120;
    g.fillStyle = '#e9c77a'; g.font = '600 28px ' + serif; g.letterSpacing = '6px'; g.fillText(P.eye, W / 2, y); g.letterSpacing = '0px';
    // título
    y += 104; g.fillStyle = '#fff4dc'; g.shadowColor = 'rgba(0,0,0,.8)'; g.shadowBlur = 24; g.font = '700 102px ' + serif;
    g.fillText(P.title[0], W / 2, y); y += 110; const tg = g.createLinearGradient(0, y - 100, 0, y); tg.addColorStop(0, '#ffe7a6'); tg.addColorStop(1, '#c9953e'); g.fillStyle = tg; g.fillText(P.title[1], W / 2, y); g.shadowBlur = 0;
    // filete
    y += 40; g.strokeStyle = 'rgba(233,199,122,.7)'; g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 220, y); g.lineTo(W / 2 - 24, y); g.moveTo(W / 2 + 24, y); g.lineTo(W / 2 + 220, y); g.stroke(); g.fillStyle = '#e9c77a'; g.font = '30px Georgia'; g.fillText('✦', W / 2, y + 10);
    // lema
    y += 74; g.fillStyle = '#fbe9c4'; g.font = 'italic 48px Georgia, serif'; y = wrap(g, P.tag, W / 2, y, W - 200, 58, 3);
    if (S) { g.fillStyle = 'rgba(240,222,180,.82)'; g.font = 'italic 34px Georgia, serif'; y = wrap(g, S.tag, W / 2, y + 4, W - 240, 42, 2); }
    // datos
    y += 24; g.font = '600 28px Georgia, serif'; const F = P.facts; const pads = 22, gap = 14; const ws = F.map((f) => g.measureText(f).width + pads * 2);
    const rows = [[0, 1], [2, 3]];
    for (const r of rows) {
      const tw = r.reduce((a, i) => a + ws[i], 0) + gap * (r.length - 1); let x = W / 2 - tw / 2;
      for (const i of r) { g.fillStyle = 'rgba(20,13,6,.72)'; g.strokeStyle = 'rgba(233,199,122,.6)'; g.lineWidth = 1.5; rr(g, x, y - 38, ws[i], 54, 27); g.fill(); g.stroke(); g.fillStyle = '#f3dba3'; g.fillText(F[i], x + ws[i] / 2, y - 2); x += ws[i] + gap; }
      y += 66;
    }
    // cita
    y += 10; g.fillStyle = 'rgba(240,226,196,.85)'; g.font = 'italic 32px Georgia, serif'; g.fillText(P.quote, W / 2, y); y += 40; g.fillStyle = '#c9a65d'; g.font = '24px Georgia, serif'; g.fillText('— ' + P.qa, W / 2, y);
    // pie: invitación + botón
    const by = H - 178;
    if (nombre) { g.fillStyle = '#ffe9b8'; g.font = '600 34px Georgia, serif'; g.fillText('✦ ' + P.from(nombre) + ' ✦', W / 2, by - 30); }
    g.font = '700 40px ' + serif; const ctaT = (S ? P.cta + ' · ' + S.cta : P.cta) + '  ›'; const bw = Math.min(W - 160, Math.max(470, g.measureText(ctaT).width + 100)), bh = 84; const bgd = g.createLinearGradient(0, by, 0, by + bh); bgd.addColorStop(0, '#f2d084'); bgd.addColorStop(1, '#b8862f');
    g.shadowColor = 'rgba(233,187,92,.55)'; g.shadowBlur = 30; g.fillStyle = bgd; rr(g, W / 2 - bw / 2, by, bw, bh, 42); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#2a1a06'; g.font = '700 40px ' + serif; g.fillText(ctaT, W / 2, by + 56);
    g.fillStyle = 'rgba(233,210,160,.85)'; g.font = '26px Georgia, serif'; g.fillText('filosofiaparasereshumanos-ux.github.io', W / 2, H - 66);
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

  function mensaje(modo, nombre) {
    if (modo === 'es') return TX.es.msg(nombre, URL_ES);
    if (modo === 'en') return TX.en.msg(nombre, URL_EN);
    return TX.es.msg(nombre, URL_ES) + NL + NL + '— 🇬🇧 —' + NL + NL + TX.en.msg(nombre, URL_EN);
  }

  A.invitarCard = draw;
  A.invitarMsg = mensaje;
  A.invitar = function () {
    this.hit('academia_invitar'); this.click && this.click();
    const e = this.esc, ses = this.ses && this.ses();
    let nombre = ''; try { nombre = localStorage.getItem('odisea-razon.invnom') || (ses ? ses.usuario : ''); } catch (er) { nombre = ses ? ses.usuario : ''; }
    let modo = 'both'; try { modo = localStorage.getItem('odisea-razon.invmodo') || 'both'; } catch (er) { /* nada */ }
    const h = '<div class="aci"><h2>' + UI.h + '</h2><p class="aci-p">' + UI.p + '</p>' +
      '<div class="aci-card"><canvas width="1080" height="1350"></canvas></div>' +
      '<input class="ac-in aci-nom" maxlength="32" placeholder="' + UI.name + '" value="' + e(nombre) + '">' +
      '<div class="aci-lang" role="radiogroup" aria-label="' + UI.lang + '">' +
      [['both', UI.both], ['es', UI.es], ['en', UI.en]].map(([k, t]) => '<button class="aci-chip" data-m="' + k + '">' + t + '</button>').join('') + '</div>' +
      '<textarea class="ac-ta aci-msg" rows="6"></textarea>' +
      '<button class="aci-wa">' + WA_SVG + '<span>' + UI.wa + '</span></button>' +
      '<div class="aci-row"><button class="ac-btn aci-sh">📤 ' + UI.share + '</button><button class="ac-btn aci-dl">⬇️ ' + UI.dl + '</button><button class="ac-btn aci-cp">📋 ' + UI.cp + '</button></div>' +
      '<p class="ac-fine aci-tip">' + UI.tip + '</p></div>';
    const d = this.sheet(h, 'inv'), c = d.querySelector('canvas'), ta = d.querySelector('.aci-msg'), nom = d.querySelector('.aci-nom');
    let editado = false, tk = 0;
    const repinta = () => { const t = ++tk; setTimeout(() => { if (t === tk) draw(c, modo, nombre.trim()); }, 120); };
    const sync = () => {
      d.querySelectorAll('.aci-chip').forEach((x) => { const on = x.dataset.m === modo; x.classList.toggle('on', on); x.setAttribute('aria-checked', on); });
      if (!editado) ta.value = mensaje(modo, nombre.trim());
      repinta();
    };
    d.querySelectorAll('.aci-chip').forEach((x) => x.addEventListener('click', () => { this.click && this.click(); modo = x.dataset.m; editado = false; try { localStorage.setItem('odisea-razon.invmodo', modo); } catch (er) { /* nada */ } sync(); }));
    nom.addEventListener('input', () => { nombre = nom.value; editado = false; try { localStorage.setItem('odisea-razon.invnom', nombre.trim()); } catch (er) { /* nada */ } sync(); });
    ta.addEventListener('input', () => { editado = true; });
    sync();
    const blob = () => new Promise((ok) => c.toBlob(ok, 'image/jpeg', .9));
    const fname = () => (modo === 'en' ? 'philosophy-course-invitation' : 'invitacion-curso-de-filosofia') + '.jpg';
    d.querySelector('.aci-wa').addEventListener('click', () => { this.hit('academia_invitar_wa'); window.open('https://wa.me/?text=' + encodeURIComponent(ta.value), '_blank', 'noopener'); });
    const shb = d.querySelector('.aci-sh');
    const puedeArchivo = (() => { try { return !!(navigator.canShare && navigator.canShare({ files: [new File([new Blob(['x'])], 'x.jpg', { type: 'image/jpeg' })] })); } catch (er) { return false; } })();
    if (!puedeArchivo && !navigator.share) shb.remove();
    shb.addEventListener('click', async () => {
      this.hit('academia_invitar_img');
      try {
        if (puedeArchivo) { const f = new File([await blob()], fname(), { type: 'image/jpeg' }); await navigator.share({ files: [f], text: ta.value }); }
        else await navigator.share({ title: UI.h, text: ta.value });
      } catch (er) { if (er && er.name === 'AbortError') return; window.open('https://wa.me/?text=' + encodeURIComponent(ta.value), '_blank', 'noopener'); }
    });
    d.querySelector('.aci-dl').addEventListener('click', async () => { this.hit('academia_invitar_dl'); const b = await blob(); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = fname(); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 2000); });
    d.querySelector('.aci-cp').addEventListener('click', async (ev) => { const bt = ev.currentTarget, t0 = bt.textContent; try { await navigator.clipboard.writeText(ta.value); } catch (er) { ta.select(); try { document.execCommand('copy'); } catch (e2) { /* nada */ } } bt.textContent = UI.ok; setTimeout(() => { bt.textContent = t0; }, 1600); });
  };

  // Botón visible en la portada (además de los enlaces existentes)
  const home0 = A.home;
  A.home = function () {
    const r = home0.apply(this, arguments);
    const cta = document.querySelector('#ac .acp-ctas');
    if (cta && !cta.querySelector('.acp-inv2')) {
      const b = document.createElement('button'); b.className = 'acp-btn ghost acp-inv2'; b.textContent = UI.h;
      b.addEventListener('click', () => this.invitar()); cta.appendChild(b);
    }
    return r;
  };

  const css = document.createElement('style');
  css.textContent = [
    '#ac .ac-sheet.inv .ac-shbox{max-width:520px}',
    '#ac .aci{padding:22px 18px 18px}#ac .aci h2{margin:0 0 6px;font-size:1.45rem;color:#f3d48e}#ac .aci-p{margin:0 0 14px;opacity:.85;font-size:.95rem}',
    '#ac .aci-card{position:relative;margin:0 auto 14px;width:min(100%,calc(46vh * .8));aspect-ratio:4/5;border-radius:14px;overflow:hidden;box-shadow:0 12px 40px rgba(0,0,0,.6),0 0 0 1px rgba(233,199,122,.35)}',
    '#ac .aci-card canvas{display:block;width:100%;height:100%}',
    '#ac .aci-nom{width:100%;box-sizing:border-box;margin:0 0 10px}',
    '#ac .aci-lang{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}',
    '#ac .aci-chip{flex:1 1 auto;font:inherit;font-size:.9rem;padding:9px 12px;border-radius:999px;border:1px solid rgba(233,199,122,.45);background:rgba(255,255,255,.04);color:#f1e2c0;cursor:pointer}',
    '#ac .aci-chip.on{background:linear-gradient(#f2d084,#c4913a);color:#2a1a06;border-color:transparent;font-weight:700}',
    '#ac .aci-msg{width:100%;box-sizing:border-box;font-size:.85rem;line-height:1.4;margin:0 0 12px;resize:vertical}',
    '#ac .aci-wa{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;font:inherit;font-weight:700;font-size:1.08rem;padding:14px;border:0;border-radius:14px;background:#25d366;color:#06321a;cursor:pointer;box-shadow:0 6px 20px rgba(37,211,102,.35);margin:0 0 10px}',
    '#ac .aci-wa:active{transform:scale(.98)}',
    '#ac .aci-row{display:flex;flex-wrap:wrap;gap:8px}#ac .aci-row .ac-btn{flex:1 1 140px;margin:0}',
    '#ac .aci-tip{margin:10px 0 0}',
  ].join('\n');
  document.head.appendChild(css);
})();

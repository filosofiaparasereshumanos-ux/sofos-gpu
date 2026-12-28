// PÁGINA DE REGALO (index.html#canjear=NAVI-XXXX-XXXX)
// Lo primero que ve el invitado: 1) un regalo que se abre con chaya y serpentinas,
// 2) sus datos (nombre, correo opcional, usuario y contraseña) para crear la cuenta y activar el regalo,
// 3) la bienvenida: el viaje de 8 semestres, cómo es cada semana, la invitación a jugar y el inicio del semestre 1.
(() => {
  const A = Academia;
  const EN = document.documentElement.lang === 'en';
  const T = EN ? {
    eye: 'Philosophy for Human Beings', has: 'You have a gift!', from: (d) => d + ' is giving you something special.', fromX: 'Someone who appreciates you is giving you something special.',
    tap: 'Tap the gift to open it', got: 'You’ve been given the Philosophy Course!', months: (m) => (m === 12 ? 'A full year' : m + ' months') + ' of full access',
    full: 'Full access to the course', tag: 'The most complete and fun course to learn philosophy',
    chips: ['8 semesters', '80 narrated lessons', '41 worlds to play', 'Certificate'], code: 'Your code', go: 'Receive my gift',
    h2: 'Tell us about yourself', p2: 'We’ll create your account and activate your gift. It takes one minute.',
    name: 'Your name', mail: 'Your email (optional)', user: 'Username (no spaces)', pass: 'Password (at least 6 characters)', show: 'Show',
    note: 'With your username and password you can sign in from any device. We’ll only use your email to let you know about course news.',
    have: 'Already have an account? Sign in', newA: 'I’m new: create my account', into: (u) => 'Your gift will be activated on your account «' + u + '».', act: '🎁 Activate my gift',
    eName: 'Write your name.', eMail: 'That email doesn’t look right.', eUser: 'The username must have 3 to 24 letters or numbers, no spaces.', ePass: 'The password must have at least 6 characters.',
    creating: 'Creating your account…', entering: 'Signing in…', redeem: 'Activating your gift…',
    eCode: 'We couldn’t find this gift code. Check the link, or try again later.', eDone: 'This gift has already been used up. Ask the person who sent it to you.',
    welcome: (n) => 'Welcome, ' + n + '!', active: (f) => 'Your Philosophy Course is active' + (f ? ' until ' + f : '') + '.', already: 'This gift was already on your account.',
    trip: 'Your journey', tripP: 'Five thousand years of thought in 8 semesters, from the tablets of Sumer to today, read from the realism of Aristotle and Thomas Aquinas.',
    week: 'Every week', wk: [['🎧', 'Narrated lesson', 'The Guide explains and deepens the topic with his voice.'], ['📜', 'Readings', 'Fragments of the great sources, with their reference.'], ['📖', 'Primary text', 'A long text with a reading guide.'], ['✅', 'Quiz', '10 questions to make sure you understood.']],
    game: 'And also, a game', gameT: 'The Odyssey of Reason', gameP: 'Travel through 41 worlds, talk and debate with the great thinkers, from Sumer to today. What you study in the course, you live in the game.', play: '🎮 Play now',
    start: 'Semester 1 · Your journey begins', first: 'First lesson', begin: '▶ Start the first lesson', acad: 'Go to the Academy',
    quote: '“Philosophy begins in wonder.”', qa: 'Plato, Theaetetus 155d',
  } : {
    eye: 'Filosofía para Seres Humanos', has: '¡Tienes un regalo!', from: (d) => d + ' te regala algo especial.', fromX: 'Alguien que te aprecia te regala algo especial.',
    tap: 'Toca el regalo para abrirlo', got: '¡Te regalaron el Curso de Filosofía!', months: (m) => (m === 12 ? 'Un año completo' : m + ' meses') + ' de acceso total',
    full: 'Acceso total al curso', tag: 'El curso más completo y divertido para aprender filosofía',
    chips: ['8 semestres', '80 lecciones narradas', '41 mundos para jugar', 'Certificado'], code: 'Tu código', go: 'Recibir mi regalo',
    h2: 'Cuéntanos de ti', p2: 'Creamos tu cuenta y dejamos tu regalo activado. Es un minuto.',
    name: 'Tu nombre', mail: 'Tu correo (opcional)', user: 'Nombre de usuario (sin espacios)', pass: 'Contraseña (mínimo 6 caracteres)', show: 'Ver',
    note: 'Con tu usuario y contraseña entras desde cualquier aparato. Tu correo solo lo usaremos para avisarte novedades del curso.',
    have: '¿Ya tienes cuenta? Entrar', newA: 'Soy nuevo: crear mi cuenta', into: (u) => 'Tu regalo quedará en tu cuenta «' + u + '».', act: '🎁 Activar mi regalo',
    eName: 'Escribe tu nombre.', eMail: 'Ese correo no parece válido.', eUser: 'El usuario debe tener entre 3 y 24 letras o números, sin espacios.', ePass: 'La contraseña debe tener al menos 6 caracteres.',
    creating: 'Creando tu cuenta…', entering: 'Entrando…', redeem: 'Activando tu regalo…',
    eCode: 'No encontramos este código de regalo. Revisa el enlace o inténtalo más tarde.', eDone: 'Este regalo ya se agotó. Pregúntale a quien te lo envió.',
    welcome: (n) => '¡Te damos la bienvenida, ' + n + '!', active: (f) => 'Tu Curso de Filosofía está activo' + (f ? ' hasta el ' + f : '') + '.', already: 'Este regalo ya estaba en tu cuenta.',
    trip: 'Tu viaje', tripP: 'Cinco mil años de pensamiento en 8 semestres, desde las tablillas de Sumer hasta hoy, leídos desde el realismo de Aristóteles y Tomás de Aquino.',
    week: 'Cada semana', wk: [['🎧', 'Lección narrada', 'El Guía explica el tema y lo profundiza con su voz.'], ['📜', 'Lecturas', 'Fragmentos de las grandes fuentes, con su referencia.'], ['📖', 'Texto primario', 'Un texto largo con guía de lectura.'], ['✅', 'Cuestionario', '10 preguntas para asegurar lo aprendido.']],
    game: 'Y además, un juego', gameT: 'La Odisea de la Razón', gameP: 'Recorre 41 mundos, conversa y debate con los grandes pensadores, de Sumer a hoy. Lo que estudias en el curso, lo vives en el juego.', play: '🎮 Jugar ahora',
    start: 'Semestre 1 · Comienza tu viaje', first: 'Primera lección', begin: '▶ Empezar la primera lección', acad: 'Ir a la Academia',
    quote: '«La filosofía comienza con el asombro.»', qa: 'Platón, Teeteto 155d',
  };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

  // ------------------------------------------------------------ chaya y serpentinas
  function chaya(cv, fuerte) {
    const g = cv.getContext('2d'), dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const col = ['#f2d084', '#e9c77a', '#ffffff', '#e0524f', '#4fb3e0', '#6fd38a', '#c38bf0', '#ffb347'];
    const P = [];
    const n = fuerte ? 260 : 170;
    for (let i = 0; i < n; i++) {
      const side = i % 3; // del centro y de las dos esquinas inferiores
      const x = side === 0 ? W / 2 : side === 1 ? 0 : W, y = side === 0 ? H * .45 : H;
      const ang = side === 0 ? Math.random() * Math.PI * 2 : (side === 1 ? -Math.PI / 2 + Math.random() * .9 : -Math.PI / 2 - Math.random() * .9);
      const sp = (side === 0 ? 6 + Math.random() * 12 : 14 + Math.random() * 14) * dpr;
      const serp = side === 0 && Math.random() < .22;
      P.push({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - (side === 0 ? 4 * dpr : 0), c: col[i % col.length], w: (6 + Math.random() * 7) * dpr, h: (3 + Math.random() * 5) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, serp, tr: [], ph: Math.random() * 6 });
    }
    const t0 = performance.now(); let raf = 0;
    const step = (t) => {
      const dt = Math.min(2, (t - (step.l || t)) / 16.7); step.l = t;
      g.clearRect(0, 0, W, H); let vivos = 0;
      for (const p of P) {
        p.vy += .32 * dpr * dt; p.vx *= Math.pow(.985, dt); p.vy *= Math.pow(.985, dt); p.ph += .1 * dt;
        p.x += (p.vx + Math.sin(p.ph) * .8 * dpr) * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.y < H + 40 * dpr) vivos++;
        g.fillStyle = p.c; g.strokeStyle = p.c;
        if (p.serp) {
          p.tr.push([p.x, p.y]); if (p.tr.length > 9) p.tr.shift();
          g.lineWidth = 3.5 * dpr; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); p.tr.forEach(([x, y], k) => { const o = Math.sin(k * 1.3 + p.ph * 2) * 7 * dpr; return k ? g.lineTo(x + o, y - o * .4) : g.moveTo(x, y); }); g.stroke();
        } else { g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.scale(1, Math.cos(p.ph * 2)); g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); g.restore(); }
      }
      if (vivos && t - t0 < 7000) raf = requestAnimationFrame(step); else g.clearRect(0, 0, W, H);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }

  const RG = {
    code: '', info: null, mode: 'nueva',
    async open(code) {
      this.code = code; this.close();
      try { A.hit('regalo_pagina'); } catch (e) { /* nada */ }
      const el = document.createElement('div'); el.id = 'rg';
      el.innerHTML = '<canvas class="rg-fx"></canvas><div class="rg-bg"></div><button class="rg-x" aria-label="✕">✕</button><div class="rg-in"></div>';
      document.body.appendChild(el); this.el = el; document.body.classList.add('rg-on');
      try { document.exitPointerLock && document.exitPointerLock(); } catch (e) { /* nada */ }
      el.querySelector('.rg-x').addEventListener('click', () => this.close());
      this.info = null;
      try { this.info = await Cuenta.rpc('odisea_regalo_info', { p_codigo: code }); } catch (e) { /* la función puede no existir aún */ }
      this.s1();
    },
    close() { const el = document.getElementById('rg'); if (el) el.remove(); document.body.classList.remove('rg-on'); },
    view(h, cls) {
      const box = this.el.querySelector('.rg-in'); box.className = 'rg-in ' + (cls || ''); box.innerHTML = h;
      box.classList.remove('in'); void box.offsetWidth; box.classList.add('in'); this.el.scrollTop = 0; return box;
    },
    fx(fuerte) { const cv = this.el && this.el.querySelector('.rg-fx'); if (cv && !matchMedia('(prefers-reduced-motion: reduce)').matches) chaya(cv, fuerte); try { A.click && A.click(); } catch (e) { /* nada */ } },
    // 1 · el regalo
    s1() {
      const I = this.info, de = I && I.de && !/^Filosofía para Seres Humanos$/i.test(I.de) ? I.de : '';
      const b = this.view('<div class="rg-eye">' + T.eye + '</div><h1 class="rg-h1">' + T.has + '</h1><p class="rg-lead">' + esc(de ? T.from(de) : T.fromX) + '</p>' +
        '<button class="rg-box" aria-label="' + T.tap + '"><span class="rg-rays"></span><span class="rg-body"></span><span class="rg-lid"></span><span class="rg-rib"></span><span class="rg-bow"><i></i><i></i></span></button>' +
        '<div class="rg-tap">👆 ' + T.tap + '</div>', 'c');
      const bx = b.querySelector('.rg-box');
      bx.addEventListener('click', () => { if (bx.classList.contains('open')) return; bx.classList.add('open'); this.fx(true); setTimeout(() => this.s1b(), 1150); });
    },
    s1b() {
      const I = this.info, m = I && I.meses;
      const b = this.view('<img class="rg-logo" src="img/logo-fpsh.png" alt="">' + '<div class="rg-eye">🎉 ' + T.eye + '</div><h1 class="rg-h1 gold">' + T.got + '</h1>' +
        '<p class="rg-big">' + (m ? T.months(m) : T.full) + '</p><p class="rg-tag">' + T.tag + '</p>' +
        '<div class="rg-chips">' + T.chips.map((c) => '<span>' + c + '</span>').join('') + '</div>' +
        '<div class="rg-code"><small>' + T.code + '</small><b>' + esc(this.code) + '</b></div>' +
        '<button class="rg-btn gold rg-go">' + T.go + ' ›</button>', 'c');
      b.querySelector('.rg-go').addEventListener('click', () => this.s2());
    },
    // 2 · datos y cuenta
    s2(err) {
      try { [1, 2, 3, 4, 5, 6, 7, 8].forEach((n) => { new Image().src = A.img('sem-' + n); }); new Image().src = 'img/bienvenida.jpg'; } catch (e) { /* nada */ }
      const ses = A.ses(); let nom = ''; try { nom = localStorage.getItem('odisea-razon.nombre') || ''; } catch (e) { /* nada */ }
      const nueva = this.mode === 'nueva';
      const b = this.view('<div class="rg-eye">🎁 ' + esc(this.code) + '</div><h1 class="rg-h1">' + T.h2 + '</h1><p class="rg-lead">' + T.p2 + '</p><div class="rg-form">' +
        (ses ? '<p class="rg-into">' + esc(T.into(ses.usuario)) + '</p>' : '') +
        (ses || nueva ? '<label><span>' + T.name + '</span><input class="rg-in-n" maxlength="40" autocomplete="name" value="' + esc(nom) + '"></label>' +
          '<label><span>' + T.mail + '</span><input class="rg-in-m" type="email" maxlength="120" autocomplete="email" inputmode="email"></label>' : '') +
        (ses ? '' : '<label><span>' + T.user + '</span><input class="rg-in-u" maxlength="24" autocomplete="username" autocapitalize="off" spellcheck="false"></label>' +
          '<label><span>' + T.pass + '</span><span class="rg-pw"><input class="rg-in-p" type="password" autocomplete="' + (nueva ? 'new-password' : 'current-password') + '"><button type="button" class="rg-show">' + T.show + '</button></span></label>') +
        '<p class="rg-msg" role="alert">' + esc(err || '') + '</p>' +
        '<button class="rg-btn gold wide rg-act">' + T.act + '</button>' +
        (ses ? '' : '<button class="rg-link rg-mode">' + (nueva ? T.have : T.newA) + '</button>') +
        '<p class="rg-note">' + T.note + '</p></div>', 'f');
      const q = (s) => b.querySelector(s), msg = q('.rg-msg');
      const un = q('.rg-in-u'), nn = q('.rg-in-n');
      let tocado = false;
      if (un) un.addEventListener('input', () => { tocado = true; });
      if (nn && un) nn.addEventListener('input', () => { if (!tocado) un.value = nn.value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 18); });
      if (nn && un && nom && !un.value) un.value = nom.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '').slice(0, 18);
      const sh = q('.rg-show'); if (sh) sh.addEventListener('click', () => { const p = q('.rg-in-p'); p.type = p.type === 'password' ? 'text' : 'password'; });
      const md = q('.rg-mode'); if (md) md.addEventListener('click', () => { this.mode = nueva ? 'entrar' : 'nueva'; this.s2(); });
      (nn || un) && setTimeout(() => (nn && !nn.value ? nn : un || nn).focus({ preventScroll: true }), 350);
      q('.rg-act').addEventListener('click', async (ev) => {
        const bt = ev.currentTarget; msg.textContent = '';
        const nombre = nn ? nn.value.trim() : '', correo = q('.rg-in-m') ? q('.rg-in-m').value.trim() : '';
        if (nn && (ses || nueva) && nombre.length < 2) { msg.textContent = T.eName; nn.focus(); return; }
        if (correo && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(correo)) { msg.textContent = T.eMail; q('.rg-in-m').focus(); return; }
        bt.disabled = true;
        try {
          if (!A.ses()) {
            const u = un.value.trim().toLowerCase(), p = q('.rg-in-p').value;
            if (!/^[a-z0-9_.ñáéíóúü-]{3,24}$/.test(u)) { msg.textContent = T.eUser; un.focus(); bt.disabled = false; return; }
            if (p.length < 6) { msg.textContent = T.ePass; q('.rg-in-p').focus(); bt.disabled = false; return; }
            msg.textContent = nueva ? T.creating : T.entering;
            const r = await Cuenta.rpc(nueva ? 'odisea_registrar' : 'odisea_entrar', { p_usuario: u, p_clave: p });
            Cuenta.ses = { usuario: r.usuario, token: r.token }; localStorage.setItem('odisea-cuenta', JSON.stringify(Cuenta.ses)); try { Cuenta.paint(); } catch (e) { /* nada */ }
            if (nueva) { try { Cuenta.push(); } catch (e) { /* nada */ } } else { try { if (Cuenta.weight(Cuenta.objeto(r.datos)) <= Cuenta.weight(Cuenta.snapshot())) Cuenta.push(); else Cuenta.espera = true; } catch (e) { /* nada */ } }
            try { await A.pull(); } catch (e) { /* nada */ }
          }
        } catch (e) { msg.textContent = Cuenta.errText(e); bt.disabled = false; return; }
        if (nombre) { try { localStorage.setItem('odisea-razon.nombre', nombre); localStorage.setItem('odisea-razon.invnom', nombre); } catch (e) { /* nada */ } }
        if (nombre || correo) { try { await A.rpc('odisea_perfil_guardar', { p_nombre: nombre, p_correo: correo, p_origen: 'regalo' }); } catch (e) { /* opcional */ } }
        msg.textContent = T.redeem; let r = null, ya = false;
        try { r = await A.rpc('odisea_regalo_canjear', { p_codigo: this.code }); }
        catch (er) {
          const m = String(er && er.message || er);
          if (/ya_lo_usaste/.test(m)) ya = true;
          else { msg.textContent = /ya_canjeado/.test(m) ? T.eDone : /codigo_invalido|PGRST202|Could not find/.test(m) ? T.eCode : (Cuenta.errText ? Cuenta.errText(er) : m); bt.disabled = false; return; }
        }
        try { await A.pullPlan(); } catch (e) { /* nada */ }
        try { A.hit(ya ? 'regalo_pagina_ya' : 'regalo_pagina_ok'); } catch (e) { /* nada */ }
        this.s3(nombre || (A.ses() || {}).usuario || '', r, ya);
      });
    },
    // 3 · bienvenida e inicio del semestre
    s3(nombre, r, ya) {
      const AC = ACADEMIA, s1 = AC.semestres[0], w1 = (A.weeks(1) || [])[0];
      const venc = r && r.vence ? A.fecha(r.vence) : (A.pago && A.pago.vence ? A.fecha(A.pago.vence) : '');
      const b = this.view(
        '<section class="rg-wel"><div class="rg-eye">🎉 ' + T.eye + '</div><h1 class="rg-h1 gold">' + esc(T.welcome(nombre)) + '</h1><p class="rg-lead">' + esc(ya ? T.already + ' ' + T.active(venc) : T.active(venc)) + '</p></section>' +
        '<section class="rg-start" style="background-image:linear-gradient(180deg,rgba(10,7,3,.15),rgba(10,7,3,.92) 70%),url(' + A.img('sem-1') + ')">' +
          '<div class="rg-eye">' + T.start + '</div><h2>' + esc(s1.t) + '</h2><p>' + esc(s1.d) + '</p>' +
          (w1 ? '<div class="rg-w1"><small>' + T.first + '</small><b>' + esc(w1.t) + '</b></div>' : '') +
          '<blockquote>' + T.quote + '<cite>— ' + T.qa + '</cite></blockquote>' +
          '<button class="rg-btn gold wide rg-begin">' + T.begin + '</button></section>' +
        '<h3 class="rg-h3">' + T.trip + '</h3><p class="rg-sub">' + T.tripP + '</p><div class="rg-sems">' +
          AC.semestres.map((s) => '<button class="rg-sem" data-n="' + s.n + '"><span style="background-image:url(' + A.img('sem-' + s.n) + ')"><i>' + s.n + '</i></span><b>' + esc(s.t) + '</b></button>').join('') + '</div>' +
        '<h3 class="rg-h3">' + T.week + '</h3><div class="rg-wk">' + T.wk.map(([i, t, d]) => '<div><span>' + i + '</span><b>' + t + '</b><small>' + d + '</small></div>').join('') + '</div>' +
        '<section class="rg-game" style="background-image:linear-gradient(90deg,rgba(8,6,3,.94) 35%,rgba(8,6,3,.45)),url(img/bienvenida.jpg)"><div class="rg-eye">' + T.game + '</div><h2>' + T.gameT + '</h2><p>' + T.gameP + '</p><button class="rg-btn ghost rg-play">' + T.play + '</button></section>' +
        '<div class="rg-end"><button class="rg-link rg-acad">' + T.acad + ' ›</button></div>', 'w');
      setTimeout(() => this.fx(false), 250);
      const go = (f) => { this.close(); try { f(); } catch (e) { /* nada */ } };
      b.querySelector('.rg-begin').addEventListener('click', () => go(() => { A.open(); if (A.weeks(1)) A.week(1, 0); else A.home(); }));
      b.querySelectorAll('.rg-sem').forEach((x) => x.addEventListener('click', () => go(() => { A.open(); A.sem(+x.dataset.n); })));
      b.querySelector('.rg-play').addEventListener('click', () => go(() => { try { A.close(); } catch (e) { /* nada */ } }));
      b.querySelector('.rg-acad').addEventListener('click', () => go(() => { A.open(); A.home(); }));
    },
  };
  window.RegaloPage = RG;

  const css = document.createElement('style');
  css.textContent = [
    'body.rg-on{overflow:hidden}',
    '#rg{position:fixed;inset:0;z-index:300;overflow-y:auto;-webkit-overflow-scrolling:touch;color:#f6ead2;font-family:var(--body,Georgia,serif);background:#0b0805}',
    '#rg .rg-bg{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 30%,rgba(90,60,20,.55),rgba(8,6,3,.96) 70%),url(img/academia.jpg) center/cover;filter:saturate(.9);z-index:0}',
    '#rg .rg-fx{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}',
    '#rg .rg-x{position:fixed;top:max(12px,env(safe-area-inset-top));right:12px;z-index:6;width:42px;height:42px;border-radius:50%;border:1px solid rgba(233,199,122,.5);background:rgba(0,0,0,.45);color:#f6ead2;font-size:1.1rem;cursor:pointer}',
    '#rg .rg-in{position:relative;z-index:2;max-width:620px;margin:0 auto;padding:max(56px,env(safe-area-inset-top)) 18px 40px;box-sizing:border-box;min-height:100%;opacity:0;transform:translateY(14px);transition:opacity .5s,transform .5s}',
    '#rg .rg-in.in{opacity:1;transform:none}',
    '#rg .rg-in.c{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}',
    '#rg .rg-eye{font-family:var(--display,Georgia,serif);letter-spacing:.22em;text-transform:uppercase;font-size:.75rem;color:#e9c77a;margin-bottom:8px}',
    '#rg .rg-h1{font-family:var(--display,Georgia,serif);font-size:clamp(2rem,8.5vw,3.1rem);line-height:1.08;margin:.1em 0 .3em;color:#fff4dc;text-shadow:0 4px 24px rgba(0,0,0,.6)}',
    '#rg .rg-h1.gold{background:linear-gradient(#ffe7a6,#c9953e);-webkit-background-clip:text;background-clip:text;color:transparent}',
    '#rg .rg-lead{font-size:1.12rem;opacity:.9;margin:0 0 18px;line-height:1.45}',
    // caja de regalo
    '#rg .rg-box{position:relative;width:200px;height:200px;margin:26px auto 10px;border:0;background:none;cursor:pointer;animation:rgWob 2.2s ease-in-out infinite}',
    '#rg .rg-body{position:absolute;left:20px;right:20px;bottom:0;height:120px;border-radius:10px;background:linear-gradient(135deg,#b3262f,#7d1520);box-shadow:inset 0 -14px 24px rgba(0,0,0,.3),0 18px 40px rgba(0,0,0,.6)}',
    '#rg .rg-lid{position:absolute;left:8px;right:8px;top:52px;height:40px;border-radius:8px;background:linear-gradient(135deg,#d03540,#8f1a25);box-shadow:0 6px 12px rgba(0,0,0,.35);transition:transform .8s cubic-bezier(.3,1.6,.5,1),opacity .8s;z-index:2}',
    '#rg .rg-rib{position:absolute;left:50%;top:52px;bottom:0;width:30px;margin-left:-15px;background:linear-gradient(90deg,#c9953e,#ffe7a6,#c9953e);z-index:3;transition:opacity .4s}',
    '#rg .rg-bow{position:absolute;left:50%;top:18px;width:0;height:0;z-index:4;transition:transform .8s cubic-bezier(.3,1.6,.5,1),opacity .8s}',
    '#rg .rg-bow i{position:absolute;top:0;width:52px;height:38px;border:9px solid #f2d084;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;box-sizing:border-box}',
    '#rg .rg-bow i:first-child{right:2px;transform:rotate(-18deg)}#rg .rg-bow i:last-child{left:2px;transform:rotate(18deg)}',
    '#rg .rg-rays{position:absolute;left:50%;top:60%;width:10px;height:10px;margin:-5px;border-radius:50%;box-shadow:0 0 0 0 rgba(255,231,166,0);transition:box-shadow .9s,transform .9s;z-index:1}',
    '#rg .rg-box.open{animation:none}',
    '#rg .rg-box.open .rg-lid{transform:translateY(-140px) rotate(-24deg);opacity:0}',
    '#rg .rg-box.open .rg-bow{transform:translateY(-170px) rotate(30deg);opacity:0}',
    '#rg .rg-box.open .rg-rib{opacity:0}',
    '#rg .rg-box.open .rg-rays{box-shadow:0 0 120px 80px rgba(255,231,166,.75)}',
    '@keyframes rgWob{0%,100%{transform:rotate(0)}10%{transform:rotate(-5deg) scale(1.03)}20%{transform:rotate(5deg) scale(1.03)}30%{transform:rotate(0)}}',
    '#rg .rg-tap{margin-top:14px;opacity:.85;animation:rgPulse 1.6s ease-in-out infinite}@keyframes rgPulse{50%{opacity:.4}}',
    // revelación
    '#rg .rg-logo{width:84px;height:auto;filter:drop-shadow(0 6px 18px rgba(0,0,0,.7));margin-bottom:10px}',
    '#rg .rg-big{font-family:var(--display,Georgia,serif);font-size:1.5rem;color:#fff4dc;margin:0 0 6px}',
    '#rg .rg-tag{font-style:italic;font-size:1.12rem;color:#f3dba3;margin:0 0 16px}',
    '#rg .rg-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 18px}#rg .rg-chips span{padding:7px 13px;border-radius:999px;border:1px solid rgba(233,199,122,.55);background:rgba(20,13,6,.6);font-size:.92rem}',
    '#rg .rg-code{display:inline-flex;flex-direction:column;padding:10px 22px;border:1.5px dashed rgba(233,199,122,.7);border-radius:12px;background:rgba(0,0,0,.4);margin:0 0 22px}#rg .rg-code small{opacity:.7;font-size:.8rem}#rg .rg-code b{font-family:"Courier New",monospace;font-size:1.35rem;letter-spacing:.12em;color:#ffe8a8}',
    '#rg .rg-btn{font:inherit;font-size:1.1rem;font-weight:700;cursor:pointer;border-radius:14px;padding:15px 26px;border:1px solid rgba(233,199,122,.6);transition:transform .15s,filter .15s}',
    '#rg .rg-btn:active{transform:scale(.97)}#rg .rg-btn:disabled{filter:grayscale(.6) brightness(.8)}',
    '#rg .rg-btn.gold{background:linear-gradient(#f2d084,#c4913a);color:#2a1a06;border-color:transparent;box-shadow:0 8px 30px rgba(233,187,92,.35)}',
    '#rg .rg-btn.ghost{background:rgba(0,0,0,.35);color:#f6ead2}#rg .rg-btn.wide{width:100%}',
    '#rg .rg-link{font:inherit;background:none;border:0;color:#e9c77a;text-decoration:underline;cursor:pointer;padding:10px;font-size:1rem}',
    // formulario
    '#rg .rg-in.f{text-align:center}#rg .rg-form{text-align:left;background:rgba(18,12,6,.82);border:1px solid rgba(233,199,122,.35);border-radius:18px;padding:20px 18px;box-shadow:0 18px 50px rgba(0,0,0,.5)}',
    '#rg .rg-form label{display:block;margin:0 0 12px}#rg .rg-form label>span:first-child{display:block;font-size:.9rem;opacity:.85;margin-bottom:5px}',
    '#rg .rg-form input{width:100%;box-sizing:border-box;font:inherit;font-size:16px;padding:13px 14px;border-radius:12px;border:1px solid rgba(233,199,122,.45);background:rgba(0,0,0,.45);color:#fff8ea}',
    '#rg .rg-form input:focus{outline:2px solid #e9c77a;outline-offset:1px}',
    '#rg .rg-pw{display:flex;gap:8px}#rg .rg-pw input{flex:1}#rg .rg-show{font:inherit;padding:0 14px;border-radius:12px;border:1px solid rgba(233,199,122,.45);background:rgba(255,255,255,.05);color:#f1e2c0;cursor:pointer}',
    '#rg .rg-msg{min-height:1.3em;color:#ffcf8a;margin:4px 0 10px;font-size:.95rem}',
    '#rg .rg-into{margin:0 0 12px;color:#bfe3b0}#rg .rg-note{font-size:.85rem;opacity:.7;margin:10px 0 0;text-align:center}#rg .rg-form .rg-link{display:block;margin:6px auto 0}',
    // bienvenida
    '#rg .rg-in.w{max-width:760px}#rg .rg-wel{text-align:center;margin-bottom:18px}',
    '#rg .rg-start{border-radius:20px;overflow:hidden;background-size:cover;background-position:center;padding:150px 22px 22px;border:1px solid rgba(233,199,122,.45);box-shadow:0 20px 60px rgba(0,0,0,.6);margin-bottom:26px}',
    '#rg .rg-start h2,#rg .rg-game h2{font-family:var(--display,Georgia,serif);font-size:clamp(1.6rem,6vw,2.2rem);margin:0 0 6px;color:#fff4dc}#rg .rg-start p{margin:0 0 14px;opacity:.9;line-height:1.45}',
    '#rg .rg-w1{display:flex;flex-direction:column;padding:10px 14px;border-left:3px solid #e9c77a;background:rgba(0,0,0,.35);border-radius:0 10px 10px 0;margin:0 0 14px}#rg .rg-w1 small{opacity:.7;font-size:.8rem}',
    '#rg blockquote{margin:0 0 18px;font-style:italic;font-size:1.08rem;color:#f3dba3}#rg blockquote cite{display:block;font-style:normal;font-size:.85rem;opacity:.7;margin-top:4px}',
    '#rg .rg-h3{font-family:var(--display,Georgia,serif);font-size:1.35rem;color:#e9c77a;margin:8px 0 6px}#rg .rg-sub{opacity:.85;margin:0 0 12px;line-height:1.45}',
    '#rg .rg-sems{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 12px;scroll-snap-type:x mandatory;margin-bottom:18px}',
    '#rg .rg-sem{flex:0 0 132px;scroll-snap-align:start;font:inherit;text-align:left;color:#f6ead2;background:rgba(18,12,6,.8);border:1px solid rgba(233,199,122,.35);border-radius:14px;padding:0 0 10px;cursor:pointer;overflow:hidden}',
    '#rg .rg-sem span{display:block;height:92px;background-size:cover;background-position:center;position:relative}#rg .rg-sem i{position:absolute;left:8px;top:8px;width:28px;height:28px;border-radius:50%;background:rgba(0,0,0,.65);display:grid;place-items:center;font-style:normal;color:#ffe7a6}',
    '#rg .rg-sem b{display:block;padding:8px 10px 0;font-size:.88rem;line-height:1.25}',
    '#rg .rg-wk{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin-bottom:26px}#rg .rg-wk div{background:rgba(18,12,6,.8);border:1px solid rgba(233,199,122,.3);border-radius:14px;padding:12px}#rg .rg-wk span{font-size:1.6rem}#rg .rg-wk b{display:block;margin:4px 0 2px}#rg .rg-wk small{opacity:.8;line-height:1.35;display:block}',
    '#rg .rg-game{border-radius:20px;background-size:cover;background-position:center;padding:26px 22px;border:1px solid rgba(233,199,122,.45);margin-bottom:12px}#rg .rg-game p{max-width:440px;line-height:1.45;margin:0 0 16px}',
    '#rg .rg-end{text-align:center}',
    '@media (min-width:700px){#rg .rg-wk{grid-template-columns:repeat(4,1fr)}#rg .rg-start{padding-top:200px}}',
  ].join('\n');
  document.head.appendChild(css);
})();

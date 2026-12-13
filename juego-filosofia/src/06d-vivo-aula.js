// ============================================================================
//  AULA EN VIVO (amplía el modo aula de 06-aula.js; necesita tools/cuentas11.sql)
//  - Código corto de 6 letras para la clase (lo crea el docente con su cuenta).
//  - Estudiantes SIN cuenta: su avance le llega solo al docente (id de aparato al azar).
//  - Panel del docente por mundo, con la hora del último avance y actualización cada minuto.
//  - Las clases del docente se recuperan desde su cuenta en cualquier aparato.
//  Si el servidor aún no tiene cuentas11.sql, todo sigue funcionando como antes.
// ============================================================================
const AulaVivo = {
  ID_KEY: 'odisea-aula-id', SENT_KEY: 'odisea-aula-envio', ALPHA6: /^[2-9A-HJ-NP-Z]{6}$/,
  timer: 0, poll: 0, nube: null, sending: false,
  T(es, en) { return document.documentElement.lang === 'en' ? en : es; },
  online() { return typeof Cuenta !== 'undefined' && Cuenta.on(); },
  falta(e) { return /PGRST202|Could not find/.test(String(e && e.message)); },
  corto(s) { const r = String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, ''); return this.ALPHA6.test(r) ? r : null; },
  bonito(c) { return c ? c.slice(0, 3) + ' ' + c.slice(3) : ''; },
  alumno() {
    let id = localStorage.getItem(this.ID_KEY);
    if (!/^[a-z0-9]{20}$/.test(id || '')) { const a = 'abcdefghijklmnopqrstuvwxyz0123456789'; id = [...crypto.getRandomValues(new Uint8Array(20))].map((x) => a[x % 36]).join(''); localStorage.setItem(this.ID_KEY, id); }
    return id;
  },
  sent() { try { return JSON.parse(localStorage.getItem(this.SENT_KEY) || 'null'); } catch (e) { return null; } },
  hora(t) { return new Date(t).toLocaleTimeString(this.T('es', 'en'), { hour: '2-digit', minute: '2-digit' }); },
  hace(iso) {
    const m = Math.max(0, Math.round((Date.now() - Date.parse(iso)) / 60000));
    if (m < 1) return this.T('ahora', 'now'); if (m < 60) return this.T(`hace ${m} min`, `${m} min ago`);
    const h = Math.round(m / 60); if (h < 24) return this.T(`hace ${h} h`, `${h} h ago`);
    const d = new Date(iso); return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
  },
  // ---------- estudiante sin cuenta: envía su avance solo
  async enviar(force) {
    if (!this.online() || Cuenta.ses || this.sending) return; // con cuenta ya lo envía Cuenta.push
    const e = AULA.entrega(); if (!e) return;
    const last = this.sent(); if (!force && last && last.raw === e.cls.raw && last.linea === e.linea && last.ok) return;
    this.sending = true;
    try {
      const ok = await Cuenta.rpc('odisea_aula_entregar', { p_codigo: e.cls.raw, p_alumno: this.alumno(), p_nombre: e.t.name, p_linea: e.linea });
      localStorage.setItem(this.SENT_KEY, JSON.stringify({ raw: e.cls.raw, linea: e.linea, ok: !!ok, t: Date.now() }));
    } catch (err) { if (this.falta(err)) localStorage.setItem(this.SENT_KEY, JSON.stringify({ raw: e.cls.raw, linea: '', ok: false, t: Date.now() })); }
    this.sending = false;
    if (!$('#aula').hidden && AULA.tab === 'student') AULA.renderStudent();
  },
  later() { clearTimeout(this.timer); this.timer = setTimeout(() => this.enviar(), 4000); },
  // ---------- docente: une las entregas del servidor a la tabla local, sin avisos repetidos
  merge(k, rows) {
    const all = store.get(AULA.KEY_CLASSES, {}); const c = all[k]; if (!c) return 0; const d = AULA.decode(c.code); let n = 0;
    for (const row of rows || []) {
      const m = String(row.linea).match(/^ENTREGA:([0-9A-Z]+):([^:\n]{1,40}):(\d+)\.([0-9A-Z]+):(\d{8})(?::M([0-8-]{6}))?:([0-9A-Z]{2})$/); if (!m) continue;
      const line = `ENTREGA:${m[1]}:${m[2]}:${m[3]}.${m[4]}:${m[5]}${m[6] ? ':M' + m[6] : ''}`;
      if (AULA.check(line) + AULA.check(line.split('').reverse().join('')) !== m[7] || m[1] !== d.raw) continue;
      let bits; try { bits = [...m[4].toLowerCase()].reduce((acc, ch) => acc * 36n + BigInt(parseInt(ch, 36)), 0n).toString(2).padStart(+m[3], '0'); } catch (e) { continue; }
      const name = m[2].trim(); const key = name.toLowerCase(); const prev = c.subs[key];
      if (!prev || !prev.visto || prev.visto <= row.actualizado) c.subs[key] = { name, bits, date: m[5], map: m[6] || (prev && prev.map) || '', visto: row.actualizado, cuenta: !!row.cuenta };
      n++;
    }
    store.set(AULA.KEY_CLASSES, all); return n;
  },
  pintarCodigo(c) {
    const box = $('.au-codebox'); if (!box) return; let lg = box.querySelector('.av-largo');
    if (!c.corto) { $('#au-ccode').textContent = c.code; if (lg) lg.remove(); box.querySelector('small').textContent = this.T('Código de clase', 'Class code'); return; }
    box.querySelector('small').textContent = this.T('Código para tus estudiantes', 'Code for your students');
    $('#au-ccode').textContent = this.bonito(c.corto);
    if (!lg) { lg = document.createElement('small'); lg.className = 'av-largo'; box.appendChild(lg); }
    lg.textContent = this.T(`Código largo (sirve también sin internet): ${c.code}`, `Long code (also works offline): ${c.code}`);
    $('#au-invite').value = this.T(
      `Tarea de filosofía: ${c.title}\n1. Entra en Odisea de la Razón: ${GAME_URL}\n2. Toca «Modo aula» → «Soy estudiante».\n3. Escribe el código ${this.bonito(c.corto)} y tu nombre.\n4. Juega: tu avance me llega solo. No necesitas crear cuenta.`,
      `Philosophy assignment: ${c.title}\n1. Open Odyssey of Reason: ${GAME_URL}\n2. Tap «Classroom» → «I'm a student».\n3. Type the code ${this.bonito(c.corto)} and your name.\n4. Play: your progress reaches me automatically. No account needed.`);
  },
  // ---------- docente: tabla por mundo
  porMundo(k) {
    const all = store.get(AULA.KEY_CLASSES, {}); const c = all[k]; const d = c && AULA.decode(c.code); if (!d) return;
    const subs = Object.values(c.subs || {}).sort((a, b) => a.name.localeCompare(b.name, 'es'));
    if (!subs.length) { if (this.online() && Cuenta.ses && c.corto) $('#au-table').innerHTML = `<p class="qd-note">${this.T('Todavía no llega el avance de ningún estudiante. Aparecerá aquí solo, apenas empiecen a jugar con el código.', 'No student progress yet. It will show up here as soon as they start playing with the code.')}</p>`; return; }
    const tasks = AULA.tasksOf(d); const cols = d.items.map((x) => ({ x, n: tasks.filter((t) => AULA.applies(x, t)).length }));
    const eras = [...new Set(d.items.map((x) => x.ei))];
    const rows = subs.map((s) => {
      const per = new Map(eras.map((ei) => [ei, { ok: 0, tot: 0 }])); let p = 0;
      for (const col of cols) { const seg = s.bits.slice(p, p + col.n); p += col.n; const e = per.get(col.x.ei); e.tot += col.n; e.ok += [...seg].filter((b) => b === '1').length; }
      const ok = [...s.bits].filter((b) => b === '1').length; return { s, per, pct: s.bits.length ? Math.round((ok / s.bits.length) * 100) : 0 };
    });
    const box = $('#au-table'); const sec = document.createElement('div'); sec.className = 'av-mundo';
    const tog = document.createElement('div'); tog.className = 'qd-sugg av-tog';
    const vista = this.vista || 'mundo';
    [['mundo', this.T('Por mundo', 'By world')], ['pensador', this.T('Por pensador', 'By thinker')]].forEach(([v, t]) => { const b = document.createElement('button'); b.className = 'chip' + (vista === v ? ' on' : ''); b.textContent = t; b.addEventListener('click', () => { Audio.click(); this.vista = v; AULA.renderSubs(k); }); tog.appendChild(b); });
    sec.appendChild(tog);
    const activos = subs.filter((s) => s.visto && Date.now() - Date.parse(s.visto) < 15 * 60000).length;
    const avg = (ei) => { let ok = 0, tot = 0; rows.forEach((r) => { const e = r.per.get(ei); ok += e.ok; tot += e.tot; }); return tot ? Math.round((ok / tot) * 100) : 0; };
    const low = eras.length > 1 ? eras.map((ei) => ({ ei, v: avg(ei) })).sort((a, b) => a.v - b.v)[0] : null;
    const sum = document.createElement('p'); sum.className = 'qd-note av-sum';
    sum.textContent = this.T(
      `${subs.length} ${subs.length === 1 ? 'estudiante' : 'estudiantes'} · ${activos} ${activos === 1 ? 'activo' : 'activos'} en los últimos 15 min` + (low ? ` · mundo con menos avance: ${ERAS[low.ei].name} (${low.v} %)` : ''),
      `${subs.length} ${subs.length === 1 ? 'student' : 'students'} · ${activos} active in the last 15 min` + (low ? ` · world with least progress: ${ERAS[low.ei].name} (${low.v} %)` : ''));
    sec.appendChild(sum);
    if (vista === 'mundo') {
      const wrap = document.createElement('div'); wrap.className = 'au-tblwrap'; const tbl = document.createElement('table'); tbl.className = 'au-tbl av-tbl';
      const head = document.createElement('tr');
      const th = (txt, title) => { const e = document.createElement('th'); e.textContent = txt; if (title) e.title = title; return e; };
      head.append(th(this.T('Estudiante', 'Student')), th('%'), ...eras.map((ei) => th(ERAS[ei].num, ERAS[ei].name)), th(this.T('Último avance', 'Last progress')));
      tbl.appendChild(head);
      const cell = (ok, tot) => { const td = document.createElement('td'); if (!tot) { td.textContent = '–'; return td; } const v = Math.round((ok / tot) * 100); td.className = 'av-c' + (v === 100 ? ' full' : v >= 50 ? ' mid' : v > 0 ? ' low' : ' zero'); td.textContent = v + ' %'; td.title = this.T(`${ok} de ${tot} tareas`, `${ok} of ${tot} tasks`); return td; };
      for (const r of rows) {
        const tr = document.createElement('tr'); const tdn = document.createElement('td'); tdn.textContent = r.s.name; if (r.s.visto && Date.now() - Date.parse(r.s.visto) < 15 * 60000) tdn.classList.add('av-live'); tr.appendChild(tdn);
        const tdp = document.createElement('td'); tdp.className = 'pct' + (r.pct === 100 ? ' full' : r.pct >= 50 ? ' mid' : ''); tdp.textContent = r.pct + ' %'; tr.appendChild(tdp);
        eras.forEach((ei) => { const e = r.per.get(ei); tr.appendChild(cell(e.ok, e.tot)); });
        const tdv = document.createElement('td'); tdv.className = 'av-when'; tdv.textContent = r.s.visto ? this.hace(r.s.visto) : `${r.s.date.slice(6, 8)}/${r.s.date.slice(4, 6)}`; tr.appendChild(tdv);
        tbl.appendChild(tr);
      }
      const tr = document.createElement('tr'); tr.className = 'av-avg'; const t0 = document.createElement('td'); t0.textContent = this.T('Toda la clase', 'Whole class'); tr.appendChild(t0); tr.appendChild(document.createElement('td'));
      eras.forEach((ei) => { let ok = 0, tot = 0; rows.forEach((r) => { const e = r.per.get(ei); ok += e.ok; tot += e.tot; }); tr.appendChild(cell(ok, tot)); }); tr.appendChild(document.createElement('td')); tbl.appendChild(tr);
      wrap.appendChild(tbl); sec.appendChild(wrap);
      const leg = document.createElement('p'); leg.className = 'qd-note'; leg.textContent = eras.map((ei) => `${ERAS[ei].num} ${ERAS[ei].name}`).join(' · '); sec.appendChild(leg);
      // esconder la tabla por pensador y su leyenda
      const old = box.querySelector('.au-tblwrap'); if (old) { old.hidden = true; const nx = old.nextElementSibling; if (nx && nx.classList.contains('qd-note')) nx.hidden = true; }
    }
    box.prepend(sec);
  },
  // ---------- docente: sus clases desde la cuenta
  async traerClases() {
    if (!this.online() || !Cuenta.ses || this.nube === Cuenta.ses.usuario) return; this.nube = Cuenta.ses.usuario;
    try {
      const rows = await Cuenta.rpc('odisea_aula_mias', { p_usuario: Cuenta.ses.usuario, p_token: Cuenta.ses.token }); const all = store.get(AULA.KEY_CLASSES, {}); let n = 0;
      for (const r of rows || []) { const d = AULA.decode(r.codigo); if (!d) continue; if (!all[d.raw]) { all[d.raw] = { title: r.titulo || this.T('Tarea de filosofía', 'Philosophy assignment'), code: d.code, created: Date.parse(r.creado) || Date.now(), subs: {}, corto: r.corto || '' }; n++; } else if (r.corto && !all[d.raw].corto) all[d.raw].corto = r.corto; }
      store.set(AULA.KEY_CLASSES, all);
      if (n && !$('#aula').hidden && AULA.tab === 'teacher') { toast(this.T(`Recuperé ${n} ${n === 1 ? 'clase' : 'clases'} de tu cuenta.`, `Restored ${n} ${n === 1 ? 'class' : 'classes'} from your account.`)); AULA.renderClasses(); }
    } catch (e) { if (!this.falta(e)) this.nube = null; }
  },
};

// unirse: acepta el código corto
{
  const join0 = AULA.join.bind(AULA);
  AULA.join = async function () {
    const corto = AulaVivo.corto($('#au-code').value);
    if (corto && AulaVivo.online()) {
      let r = null;
      try { r = await Cuenta.rpc('odisea_aula_abrir', { p_corto: corto }); } catch (e) { if (!AulaVivo.falta(e)) { toast(AulaVivo.T('Sin conexión. Inténtalo otra vez en un momento.', 'No connection. Try again in a moment.')); return; } }
      const d = r && r.codigo && this.decode(r.codigo);
      if (d) $('#au-code').value = d.code;
      else if (!this.decode($('#au-code').value)) { toast(AulaVivo.T('No encontré esa clase. Revisa el código con tu docente.', 'Class not found. Check the code with your teacher.')); Audio.wrong(); return; }
    }
    join0();
    const t = store.get(this.KEY_TASK, null);
    if (t) { if (corto && this.decode(t.code) && $('#au-code').value === t.code) { t.corto = corto; store.set(this.KEY_TASK, t); this.renderStudent(); } AulaVivo.enviar(true); }
  };
  // mensaje para el estudiante sin cuenta
  const rs0 = AULA.renderStudent.bind(AULA);
  AULA.renderStudent = function () {
    rs0();
    const t = store.get(this.KEY_TASK, null); const cls = t && this.decode(t.code); const box = $('#au-online-s');
    if (cls && t.corto) $('#au-who').textContent = `${t.name} · ${AulaVivo.T('clase', 'class')} ${AulaVivo.bonito(t.corto)}`;
    if (!cls || !AulaVivo.online() || Cuenta.ses) return;
    const s = AulaVivo.sent();
    if (s && s.raw === cls.raw && s.ok) { box.hidden = false; box.textContent = AulaVivo.T(`✓ Tu avance le llega solo a tu docente (último envío: ${AulaVivo.hora(s.t)}). No necesitas cuenta ni enviar nada.`, `✓ Your progress reaches your teacher automatically (last sent ${AulaVivo.hora(s.t)}). No account needed.`); }
    else if (!s || s.raw !== cls.raw) { box.hidden = false; box.textContent = AulaVivo.T('Tu avance se enviará solo a tu docente mientras juegas.', 'Your progress will be sent to your teacher while you play.'); }
  };
  // panel del docente en línea
  AULA.syncOnline = async function (k) {
    const box = $('#au-online-t'); const on = AulaVivo.online(); box.hidden = !on; $('#au-sync').hidden = !(on && Cuenta.ses);
    const all0 = store.get(this.KEY_CLASSES, {}); if (all0[k]) AulaVivo.pintarCodigo(all0[k]);
    if (!on) return;
    if (!Cuenta.ses) { box.textContent = AulaVivo.T('Crea tu cuenta de docente en «Mi cuenta» (solo usuario y contraseña) y tendrás un código corto de 6 letras: el avance de tus estudiantes te llegará solo, aunque ellos no tengan cuenta.', 'Create your teacher account in «My account» (just a username and password) to get a 6-letter code: your students\' progress will reach you automatically, even without accounts.'); return; }
    const d = all0[k] && this.decode(all0[k].code); if (!d) return;
    if (!box.dataset.k || box.dataset.k !== k) box.textContent = AulaVivo.T('Consultando el avance en línea…', 'Checking online progress…'); box.dataset.k = k;
    try {
      const args = { p_usuario: Cuenta.ses.usuario, p_token: Cuenta.ses.token, p_codigo: d.raw };
      const mine = await Cuenta.rpc('odisea_clase_registrar', { ...args, p_titulo: all0[k].title });
      if (!mine) { box.textContent = AulaVivo.T('Esta clase ya la registró otra cuenta de docente: aquí solo verás las entregas que pegues.', 'Another teacher account already registered this class: you will only see the submissions you paste.'); return; }
      let corto = null; try { corto = await Cuenta.rpc('odisea_aula_corto', args); } catch (e) { if (!AulaVivo.falta(e)) throw e; }
      let rows; try { rows = await Cuenta.rpc('odisea_aula_panel', args); } catch (e) { if (!AulaVivo.falta(e)) throw e; rows = await Cuenta.rpc('odisea_clase_entregas', args); }
      const all = store.get(this.KEY_CLASSES, {}); if (!all[k]) return; if (corto) { all[k].corto = corto; store.set(this.KEY_CLASSES, all); }
      AulaVivo.merge(k, rows); if (this.current === k) { AulaVivo.pintarCodigo(store.get(this.KEY_CLASSES, {})[k]); this.renderSubs(k); }
      const n = Object.keys(store.get(this.KEY_CLASSES, {})[k].subs || {}).length;
      const nota = $('#au-classbox').lastElementChild; if (nota && nota.classList.contains('qd-note')) nota.textContent = AulaVivo.T('Esta clase queda guardada en tu cuenta: la ves desde cualquier aparato al entrar con tu usuario.', 'This class is saved in your account: you can see it from any device by signing in.');
      box.textContent = AulaVivo.T(`✓ Clase en vivo · ${n} ${n === 1 ? 'estudiante' : 'estudiantes'} · se actualiza sola cada minuto (última vez ${AulaVivo.hora(Date.now())}).`, `✓ Live class · ${n} ${n === 1 ? 'student' : 'students'} · updates every minute (last ${AulaVivo.hora(Date.now())}).`);
    } catch (e) { box.textContent = AulaVivo.T('No se pudo consultar el avance en línea ahora; lo intento de nuevo en un minuto.', 'Could not check online progress now; trying again in a minute.'); }
    clearTimeout(AulaVivo.poll);
    AulaVivo.poll = setTimeout(() => { if (!$('#aula').hidden && this.tab === 'teacher' && this.current === k && !document.hidden) this.syncOnline(k); }, 60000);
  };
  const sub0 = AULA.renderSubs.bind(AULA);
  AULA.renderSubs = function (k) { sub0(k); AulaVivo.porMundo(k); };
  const rc0 = AULA.renderClasses.bind(AULA);
  AULA.renderClasses = function () { rc0(); AulaVivo.traerClases(); };
}
// cada avance del juego programa un envío (solo si hay una tarea de clase y no hay cuenta)
{ const set1 = store.set.bind(store); store.set = (k, v) => { set1(k, v); if (String(k).startsWith('odisea-razon.') && k !== AULA.KEY_CLASSES && AulaVivo.online() && !Cuenta.ses && store.get(AULA.KEY_TASK, null)) AulaVivo.later(); }; }
document.addEventListener('visibilitychange', () => { if (document.hidden && AulaVivo.timer) { clearTimeout(AulaVivo.timer); AulaVivo.timer = 0; AulaVivo.enviar(); } });
{
  const st = document.createElement('style');
  st.textContent = `.av-tog{margin:10px 0 4px}.av-sum{margin:4px 0}.av-tbl td.av-c{font-weight:600}.av-tbl td.av-c.zero{color:rgba(239,227,198,.35)}.av-tbl td.av-c.low{color:#ffb36a}.av-tbl td.av-c.mid{color:var(--gold-bright)}.av-tbl td.av-c.full{color:#8fe08a}.av-tbl tr.av-avg td{border-top:1px solid var(--gold);font-style:italic}.av-tbl td.av-live::after{content:' ●';color:#8fe08a;font-size:.7em;vertical-align:middle}.av-tbl td.av-when{color:var(--parchment-dim);font-size:.85rem}#aula .au-tblwrap{max-width:calc(100vw - 32px)}.au-codebox small.av-largo{font-size:.72rem;opacity:.75;word-break:break-all;text-align:center}`;
  document.head.appendChild(st);
}

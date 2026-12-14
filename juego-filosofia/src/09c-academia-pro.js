// ============================================================================
//  ACADEMIA · PROGRAMA FORMAL, BIBLIOGRAFÍA, PLAN INSTITUCIÓN Y NUBE
//  · Ficha académica del curso (horas, metodología, evaluación, enfoque).
//  · Programa completo con bibliografía por semestre.
//  · Plan Institución / Universidad: un administrador crea las cuentas de sus
//    estudiantes y sigue su avance (tools/cuentas5.sql en Supabase).
//  · Con sesión iniciada, el progreso de la Academia se guarda en la cuenta.
// ============================================================================
ACADEMIA.ficha = {
  titulo: 'Curso Académico de Filosofía',
  horas: 400, horasSem: 48, horasFinal: 16, ects: 16,
  enfoque: 'El curso sigue la tradición del realismo filosófico: de Aristóteles a Tomás de Aquino y sus grandes continuadores (Suárez, Gilson, Fabro, Maritain, Millán-Puelles). La realidad existe con independencia de nosotros y la inteligencia humana puede conocerla y alcanzar la verdad. Desde ese punto de vista se expone cada autor y cada corriente con fidelidad a sus propios textos, y luego se la examina críticamente.',
  objetivos: [
    'Conocer el desarrollo histórico de la filosofía, desde las sabidurías de Sumer, Egipto, la India, China y Persia hasta el pensamiento contemporáneo, incluido el latinoamericano.',
    'Comprender con precisión los grandes problemas de la metafísica: el ser y la nada, la sustancia, el acto y la potencia, la esencia y la existencia, los universales, la causa primera.',
    'Estudiar a fondo la escolástica medieval y tardía, y su diálogo con la filosofía islámica y judía.',
    'Leer y comentar fuentes primarias con sus referencias canónicas.',
    'Argumentar por escrito: tomar posición, dar razones y responder objeciones.',
  ],
  metodo: [
    ['🎧 Lección narrada', 'El Guía expone el tema de la semana (unos 5 minutos de audio y su texto completo).'],
    ['📜 Lectura de fuentes', 'Fragmentos de los textos originales, en traducción propia, con su referencia canónica (Diels-Kranz, Stephanus, Bekker, Suma Teológica, AT, A/B…).'],
    ['✅ Cuestionario', 'Cinco preguntas con explicación de cada respuesta. Se aprueba con cuatro.'],
    ['✍️ Reflexión escrita', 'Una pregunta abierta que obliga a tomar posición. Queda en el cuaderno del estudiante.'],
    ['🌍 Práctica en el mundo 3D', 'Visita de la época en el juego: conversación con sus pensadores y debates.'],
    ['📚 Bibliografía', 'Fuentes y estudios recomendados para profundizar cada semestre.'],
  ],
  evaluacion: [
    'Cuestionario semanal: requisito para avanzar (4 de 5).',
    'Examen de semestre: 20 preguntas sobre las diez semanas; se aprueba con el 70 %.',
    'Examen integral: preguntas de los ocho semestres; se aprueba con el 70 %.',
    'Ensayo final: mínimo 1.500 palabras sobre un tema del programa; en el plan Institución lo lee y corrige el docente.',
  ],
  carga: [['Lecciones y profundizaciones narradas', 10], ['Lectura de las fuentes primarias', 12], ['Comentarios de texto guiados', 11.5], ['Cuestionarios (10 preguntas por semana)', 3.5], ['Casos para pensar', 5], ['Reflexiones y repaso', 3], ['Preparación y examen del semestre', 3]],
};
ACADEMIA.biblioGeneral = [
  'Guillermo Fraile, Historia de la Filosofía (BAC, varios tomos).',
  'Frederick Copleston, Historia de la filosofía (Ariel, 9 tomos).',
  'Giovanni Reale y Dario Antiseri, Historia del pensamiento filosófico y científico (Herder).',
  'Étienne Gilson, El ser y los filósofos (EUNSA).',
  'Antonio Millán-Puelles, Fundamentos de filosofía (Rialp) y Léxico filosófico (Rialp).',
  'Tomás Alvira, Luis Clavell y Tomás Melendo, Metafísica (EUNSA).',
];
ACADEMIA.biblio = {
  1: ['Fuentes: G. S. Kirk, J. E. Raven y M. Schofield, Los filósofos presocráticos (Gredos).', 'Fuentes: C. Eggers Lan y otros (eds.), Los filósofos presocráticos, 3 vols. (Gredos).', 'Fuentes: Poema de Gilgamesh, ed. Federico Lara Peinado (Tecnos).', 'W. K. C. Guthrie, Historia de la filosofía griega, tomos I y II (Gredos).', 'Werner Jaeger, La teología de los primeros filósofos griegos (FCE).', 'Mircea Eliade, Historia de las creencias y de las ideas religiosas, tomo I (Paidós).'],
  2: ['Fuentes: Platón, Diálogos (Gredos).', 'Fuentes: Aristóteles, Metafísica, ed. trilingüe de Valentín García Yebra (Gredos).', 'Fuentes: Aristóteles, Física, Acerca del alma y Ética a Nicómaco (Gredos).', 'Werner Jaeger, Aristóteles (FCE).', 'W. D. Ross, Aristóteles (Sudamericana).', 'Giovanni Reale, Por una nueva interpretación de Platón (Herder).'],
  3: ['Fuentes: Plotino, Enéadas, trad. Jesús Igal (Gredos).', 'Fuentes: Séneca, Cartas a Lucilio; Epicteto, Manual; Marco Aurelio, Meditaciones (Gredos).', 'Fuentes: Diógenes Laercio, Vidas de los filósofos ilustres.', 'A. A. Long, La filosofía helenística (Alianza).', 'Pierre Hadot, ¿Qué es la filosofía antigua? (FCE).', 'Pierre Hadot, Plotino o la simplicidad de la mirada (Alpha Decay).'],
  4: ['Fuentes: Agustín de Hipona, Confesiones y La ciudad de Dios (BAC).', 'Fuentes: Boecio, La consolación de la filosofía.', 'Fuentes: Anselmo de Canterbury, Proslogion.', 'Fuentes: Maimónides, Guía de perplejos, trad. David Gonzalo Maeso (Trotta).', 'Étienne Gilson, La filosofía en la Edad Media (Gredos).', 'Miguel Cruz Hernández, Historia del pensamiento en el mundo islámico (Alianza).'],
  5: ['Fuentes: Tomás de Aquino, El ente y la esencia.', 'Fuentes: Tomás de Aquino, Suma Teológica y Suma contra los gentiles (BAC).', 'Fuentes: Juan Duns Escoto, Tratado del primer principio.', 'Étienne Gilson, El tomismo (EUNSA).', 'Cornelio Fabro, Participación y causalidad según Tomás de Aquino (EUNSA).', 'John F. Wippel, The Metaphysical Thought of Thomas Aquinas (CUA Press).'],
  6: ['Fuentes: Francisco Suárez, Disputaciones metafísicas (Gredos).', 'Fuentes: Francisco de Vitoria, Relecciones sobre los indios y el derecho de guerra.', 'Fuentes: Descartes, Meditaciones metafísicas; Spinoza, Ética; Leibniz, Monadología.', 'Étienne Gilson, La unidad de la experiencia filosófica (Rialp).', 'José Pereira, Suárez: Between Scholasticism and Modernity (Marquette).', 'Frederick Copleston, Historia de la filosofía, tomos III y IV (Ariel).'],
  7: ['Fuentes: Locke, Ensayo sobre el entendimiento humano; Berkeley, Principios; Hume, Investigación sobre el entendimiento humano.', 'Fuentes: Kant, Crítica de la razón pura, trad. Pedro Ribas (Taurus).', 'Fuentes: Hegel, Fenomenología del espíritu.', 'Étienne Gilson, El realismo metódico (Rialp).', 'Antonio Millán-Puelles, La estructura de la subjetividad (Rialp).', 'Frederick Copleston, Historia de la filosofía, tomos V a VII (Ariel).'],
  8: ['Fuentes: Heidegger, Ser y tiempo, trad. Jorge Eduardo Rivera (Trotta).', 'Fuentes: Husserl, Investigaciones lógicas; Quine, Desde un punto de vista lógico; Kripke, El nombrar y la necesidad.', 'Fuentes: Xavier Zubiri, Sobre la esencia e Inteligencia sentiente (Alianza).', 'Jacques Maritain, Siete lecciones sobre el ser (Desclée).', 'Antonio Millán-Puelles, Teoría del objeto puro (Rialp).', 'Enrique Dussel, Filosofía de la liberación (FCE).'],
};
ACADEMIA.planes.splice(3, 0, { id: 'inst', n: 'Institución / Universidad', p: 'Desde US$150 al mes', d: 'Colegios, universidades y seminarios: cuentas para cada estudiante, panel de avance y cuadernos, grupos y exámenes. Prueba gratis de 30 días con 40 cupos.' });

Object.assign(Academia, {
  srv: null, // { progreso, inst, admin } desde la nube
  ses() { try { return typeof Cuenta !== 'undefined' && Cuenta.ses && Cuenta.ses.token ? Cuenta.ses : null; } catch (e) { return null; } },
  async rpc(fn, args) { const s = this.ses(); if (!s) throw new Error('sesion'); return Cuenta.rpc(fn, { p_usuario: s.usuario, p_token: s.token, ...args }); },
  err(e) {
    const m = String(e && e.message || e);
    if (/sin_cupos/.test(m)) return 'No quedan cupos en esta institución.' + (m.split(':')[1] ? ' Cupos libres: ' + m.split(':')[1] + '.' : '');
    if (/codigo_invalido/.test(m)) return 'Ese código de institución no existe.';
    if (/nombre_corto/.test(m)) return 'Escribe el nombre completo de la institución.';
    if (/sin_permiso|sesion/.test(m)) return 'Tu sesión terminó o no tienes permiso. Vuelve a entrar.';
    if (/PGRST202|Could not find/.test(m)) return 'El plan Institución aún no está habilitado en el servidor. Inténtalo más tarde.';
    return 'No se pudo completar. Revisa tu conexión e inténtalo de nuevo.';
  },
  // ------------------------------------------------------------ nube: mezcla del progreso local y el de la cuenta
  merge(a, b) {
    const o = { ...a, ...b, w: { ...(a.w || {}) }, ex: { ...(a.ex || {}) }, fin: { ...(a.fin || {}), ...(b.fin || {}) } };
    for (const [k, v] of Object.entries(b.w || {})) { const x = o.w[k] || {}; o.w[k] = { ...x, ...v, q: Math.max(x.q || 0, v.q || 0), q10: Math.max(x.q10 || 0, v.q10 || 0) }; if (x.ref && (!v.ref || x.ref.length > v.ref.length)) o.w[k].ref = x.ref; }
    for (const [k, v] of Object.entries(b.ex || {})) { const x = o.ex[k]; if (!x || (v.s || 0) > (x.s || 0)) o.ex[k] = v; }
    if (a.fin && a.fin.essay && (!b.fin || !b.fin.essay || a.fin.essay.length > b.fin.essay.length)) o.fin.essay = a.fin.essay;
    if (a.fin && a.fin.ok) { o.fin.ok = 1; o.fin.s = Math.max(a.fin.s || 0, (b.fin && b.fin.s) || 0); }
    o.name = a.name || b.name; o.plan = a.plan || b.plan; return o;
  },
  async pull() {
    if (!this.ses()) return; try {
      const r = await this.rpc('odisea_acad_cargar', {}); if (!r) return; this.srv = r;
      const loc = this.load(); this.st = this.merge(r.progreso || {}, loc); this.st.w = this.st.w || {}; this.st.ex = this.st.ex || {}; this.saveLocal(); this.push();
    } catch (e) { /* sin servidor: se queda lo local */ }
  },
  push() { if (!this.ses()) return; clearTimeout(this._pt); this._pt = setTimeout(() => { this.rpc('odisea_acad_guardar', { p_prog: this.load() }).catch(() => {}); }, 1500); },
  saveLocal() { try { localStorage.setItem(this.K, JSON.stringify(this.st)); } catch (e) { /* nada */ } },
  // ------------------------------------------------------------ programa completo
  prog() {
    this.hush(); const F = ACADEMIA.ficha, e = this.esc;
    let h = '<div class="ac-hero"><div class="ac-eye">Programa</div><h1>' + e(F.titulo) + '</h1><p>Academia de Filosofía para Seres Humanos · Programa de estudios</p></div>' + this.fichaHTML();
    h += '<h3>Enfoque</h3><p>' + e(F.enfoque) + '</p><h3>Objetivos</h3><ul class="ac-ul">' + F.objetivos.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul>';
    h += '<h3>Metodología</h3><div class="ac-how">' + F.metodo.map(([t, d]) => '<div><b>' + e(t) + '</b><small>' + e(d) + '</small></div>').join('') + '</div>';
    h += '<h3>Carga de trabajo por semestre</h3><table class="ac-tab"><tbody>' + F.carga.map(([t, n]) => '<tr><td>' + e(t) + '</td><td>' + n + ' h</td></tr>').join('') + '<tr class="tot"><td>Total por semestre (10 semanas, unas 4,5 h por semana)</td><td>' + F.horasSem + ' h</td></tr></tbody></table>';
    h += '<h3>Plan de estudios</h3><table class="ac-tab"><thead><tr><th>Semestre</th><th>Horas</th></tr></thead><tbody>' + ACADEMIA.semestres.map((s) => '<tr><td><b>' + s.n + '. ' + e(s.t) + '</b><br><small>' + e(s.d) + '</small></td><td>' + F.horasSem + ' h</td></tr>').join('') +
      '<tr><td><b>Trabajo final</b><br><small>Examen integral y ensayo final</small></td><td>' + F.horasFinal + ' h</td></tr><tr class="tot"><td>Total del programa</td><td>' + F.horas + ' h</td></tr></tbody></table><p class="ac-fine">Horas cronológicas de dedicación estimada. Equivalencia orientativa: ' + F.ects + ' créditos ECTS (25 horas por crédito).</p>';
    h += '<h3>Evaluación y certificación</h3><ul class="ac-ul">' + F.evaluacion.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul><p class="ac-fine">' + e(ACADEMIA.aviso) + '</p>';
    h += '<h3>Bibliografía general</h3><ul class="ac-ul">' + ACADEMIA.biblioGeneral.map((x) => '<li>' + e(x) + '</li>').join('') + '</ul>';
    for (const s of ACADEMIA.semestres) h += '<h3>Bibliografía · Semestre ' + s.n + '</h3><ul class="ac-ul">' + (ACADEMIA.biblio[s.n] || []).map((x) => '<li>' + e(x) + '</li>').join('') + '</ul>';
    h += '<div class="ac-row"><button class="ac-btn ac-print">🖨️ Imprimir o guardar en PDF</button></div>';
    const b = this.page('Academia › Programa', h, { k: 'prog' });
    b.querySelector('.ac-print').addEventListener('click', () => this.printProg());
  },
  fichaHTML() {
    const F = ACADEMIA.ficha;
    return '<div class="ac-ficha">' + [['Duración', '8 semestres de 10 semanas'], ['Carga horaria', F.horas + ' horas cronológicas'], ['Unidades', '80 lecciones con profundización narrada, fuente, comentario y caso'], ['Modalidad', 'En línea, a tu ritmo'], ['Evaluación', 'Cuestionarios, 8 exámenes, examen integral y ensayo'], ['Certificación', 'Certificado de finalización con código verificable'], ['Enfoque', 'Realismo filosófico clásico'], ['Requisitos', 'Ninguno: desde los 15 años']].map(([k, v]) => '<div><small>' + k + '</small><b>' + v + '</b></div>').join('') + '</div>';
  },
  printProg() {
    const b = document.querySelector('#ac .ac-body'); if (!b) return; const w = window.open('', '_blank'); if (!w) return;
    w.document.write('<!doctype html><meta charset="utf-8"><title>Programa · Curso Académico de Filosofía</title><style>body{font:15px/1.55 Georgia,serif;max-width:760px;margin:30px auto;padding:0 20px;color:#1d1405}h1,h3{color:#5a3d0c}table{width:100%;border-collapse:collapse}td,th{border-bottom:1px solid #d9c49a;padding:6px;text-align:left;vertical-align:top}.ac-ficha{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ac-ficha small{display:block;color:#7a6236}.ac-how div{margin:6px 0}.ac-how small{display:block}.ac-row,.ac-eye{display:none}</style>' + b.innerHTML);
    w.document.close(); setTimeout(() => { try { w.print(); } catch (e) { /* nada */ } }, 400);
  },
  // ------------------------------------------------------------ plan institución
  async inst() {
    this.hush(); const e = this.esc, s = this.ses();
    let h = '<div class="ac-hero"><div class="ac-eye">🏛️ Plan Institución</div><h1>Para colegios, universidades y seminarios</h1><p>La institución crea las cuentas de sus estudiantes, organiza grupos y sigue el avance de cada uno: semanas aprobadas, exámenes, reflexiones y ensayo final.</p></div>';
    h += '<div class="ac-how"><div><b>👥 Cuentas para cada estudiante</b><small>Crea decenas de cuentas de una vez, con usuario y clave inicial.</small></div><div><b>📊 Panel de avance</b><small>Semanas, exámenes y última actividad de cada estudiante.</small></div><div><b>📓 Cuadernos</b><small>Lee las reflexiones y el ensayo final para corregir.</small></div><div><b>🔑 Claves</b><small>Genera una clave nueva si alguien la olvida.</small></div></div>';
    h += '<p class="ac-note">Prueba gratis por 30 días con 40 cupos. Luego, desde US$150 al mes; cupos y precio a convenir según el tamaño de la institución.</p>';
    if (!s) {
      h += '<div class="ac-exam"><b>Primero entra con tu cuenta</b><small>El administrador de la institución y los estudiantes usan una cuenta del juego (usuario y contraseña). Si eres estudiante, entra con el usuario y la clave que te dio tu institución.</small><div class="ac-row"><button class="ac-btn pri ac-login">Entrar o crear cuenta</button></div></div>';
      const b = this.page('Academia › Institución', h, { k: 'inst' }); b.querySelector('.ac-login').addEventListener('click', () => { this.close(); try { Cuenta.setMode && Cuenta.setMode('entrar'); Cuenta.msg(''); show('cuenta'); } catch (er) { /* nada */ } }); return;
    }
    h += '<div class="ac-instbox"><small>Cargando…</small></div>';
    const b = this.page('Academia › Institución', h, { k: 'inst' }); const box = b.querySelector('.ac-instbox');
    let r = null; try { r = await this.rpc('odisea_acad_cargar', {}); this.srv = r; } catch (er) { box.innerHTML = '<p class="ac-note">' + e(this.err(er)) + '</p>'; return; }
    if (!r) { box.innerHTML = '<p class="ac-note">Tu sesión terminó. Vuelve a entrar.</p>'; return; }
    let x = '';
    if (r.inst) x += '<div class="ac-exam"><b>🎓 Eres estudiante de ' + e(r.inst.nombre) + '</b><small>' + (r.inst.vigente ? 'Acceso completo al programa. Tu avance se comparte con tu institución.' : 'El plan de tu institución no está vigente.') + '</small></div>';
    for (const i of r.admin || []) x += '<div class="ac-exam"><b>🏛️ ' + e(i.nombre) + '</b><small>Código <b>' + e(i.codigo) + '</b> · ' + (i.plan === 'prueba' ? 'Prueba' : i.plan === 'activa' ? 'Activa' : 'Suspendida') + ' · ' + i.cupos + ' cupos · vence el ' + new Date(i.vence).toLocaleDateString('es') + '</small><div class="ac-row"><button class="ac-btn pri" data-panel="' + e(i.codigo) + '">Abrir panel</button></div></div>';
    x += '<h3>Crear una institución</h3><p class="ac-tip">Quedarás como administrador.</p><div class="ac-form"><input class="ac-in ac-iname" maxlength="80" placeholder="Nombre de la institución (ej.: Universidad de Santiago, Filosofía I)"><button class="ac-btn pri ac-icreate">Crear</button></div>';
    x += '<h3>Soy estudiante y tengo un código</h3><div class="ac-form"><input class="ac-in ac-icode" maxlength="6" placeholder="Código (6 letras)" style="text-transform:uppercase"><input class="ac-in ac-iyou" maxlength="80" placeholder="Tu nombre completo"><button class="ac-btn ac-ijoin">Unirme</button></div><p class="ac-imsg ac-tip"></p>';
    box.innerHTML = x; const msg = box.querySelector('.ac-imsg');
    box.querySelectorAll('[data-panel]').forEach((bt) => bt.addEventListener('click', () => this.panel(bt.dataset.panel)));
    box.querySelector('.ac-icreate').addEventListener('click', async () => { try { const i = await this.rpc('odisea_inst_crear', { p_nombre: box.querySelector('.ac-iname').value }); this.hit('academia_inst_crea'); this.panel(i.codigo); } catch (er) { msg.textContent = this.err(er); } });
    box.querySelector('.ac-ijoin').addEventListener('click', async () => { try { const i = await this.rpc('odisea_inst_unirse', { p_codigo: box.querySelector('.ac-icode').value, p_nombre: box.querySelector('.ac-iyou').value }); msg.textContent = '✓ Te uniste a ' + i.nombre + '.'; this.pull(); } catch (er) { msg.textContent = this.err(er); } });
  },
  resumen(p) {
    let sem = 0, wk = 0; for (const [, v] of Object.entries(p.w || {})) if (v.q10 >= 8 || v.q >= 4) wk++;
    for (const [, v] of Object.entries(p.ex || {})) if (v.ok) sem++;
    return { wk, sem, fin: p.fin && p.fin.ok };
  },
  async panel(cod) {
    this.hush(); const e = this.esc; const b = this.page('Institución › Panel', '<small>Cargando…</small>', { k: 'panel', cod });
    let r; try { r = await this.rpc('odisea_inst_panel', { p_codigo: cod }); } catch (er) { b.innerHTML = '<p class="ac-note">' + e(this.err(er)) + '</p>'; return; }
    const I = r.inst, A = r.alumnos || [];
    let h = '<div class="ac-hero sm"><div class="ac-eye">Panel de la institución</div><h1>' + e(I.nombre) + '</h1><p>Código para estudiantes: <b class="ac-code">' + e(I.codigo) + '</b> · ' + A.length + ' de ' + I.cupos + ' cupos · ' + (I.plan === 'prueba' ? 'prueba gratuita' : I.plan) + ' hasta el ' + new Date(I.vence).toLocaleDateString('es') + '</p></div>';
    h += '<h3>Crear cuentas de estudiantes</h3><p class="ac-tip">Una persona por línea: <b>Nombre Apellido</b> y, si quieres, <b>; grupo</b>. Ej.: «Ana Pérez; Filosofía I». Se crea un usuario y una clave inicial para cada uno.</p><textarea class="ac-ta ac-list" rows="6" placeholder="Ana Pérez; Filosofía I&#10;Diego Soto; Filosofía I"></textarea><div class="ac-row"><small class="ac-pmsg"></small><button class="ac-btn pri ac-mk">Crear cuentas</button></div><div class="ac-new"></div>';
    h += '<h3>Estudiantes</h3>' + (A.length ? '<div class="ac-scroll"><table class="ac-tab ac-stu"><thead><tr><th>Estudiante</th><th>Semanas</th><th>Semestres</th><th>Última actividad</th><th></th></tr></thead><tbody>' + A.map((a) => { const R = this.resumen(a.progreso || {}); return '<tr><td><b>' + e(a.nombre || a.usuario) + '</b><br><small>' + e(a.usuario) + (a.grupo ? ' · ' + e(a.grupo) : '') + '</small></td><td>' + R.wk + '/80</td><td>' + R.sem + '/8' + (R.fin ? ' 🎓' : '') + '</td><td><small>' + (a.actualizado ? new Date(a.actualizado).toLocaleDateString('es') : '—') + '</small></td><td class="ac-act"><button data-a="cuad" data-u="' + e(a.usuario) + '">📓</button><button data-a="clave" data-u="' + e(a.usuario) + '">🔑</button><button data-a="quitar" data-u="' + e(a.usuario) + '">✕</button></td></tr>'; }).join('') + '</tbody></table></div><div class="ac-row"><button class="ac-btn ac-csv">⬇️ Descargar planilla</button></div>' : '<p class="ac-tip">Todavía no hay estudiantes.</p>');
    b.innerHTML = h; const pm = b.querySelector('.ac-pmsg');
    b.querySelector('.ac-mk').addEventListener('click', async () => {
      const lines = b.querySelector('.ac-list').value.split('\n').map((l) => l.trim()).filter(Boolean); if (!lines.length) return;
      const lista = lines.map((l) => { const [n, g] = l.split(';').map((x) => (x || '').trim()); const p = n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().split(/\s+/); return { nombre: n, grupo: g || '', usuario: (p[0] + (p[1] ? '.' + p[1] : '')).replace(/[^a-z0-9_.-]/g, '').slice(0, 20) }; });
      pm.textContent = 'Creando…';
      try { const out = await this.rpc('odisea_inst_alumnos_crear', { p_codigo: cod, p_lista: lista }); this.hit('academia_inst_alumnos'); this.creds(b.querySelector('.ac-new'), out, I); pm.textContent = '✓ ' + out.length + ' cuentas creadas. Guarda las claves: solo se muestran ahora.'; b.querySelector('.ac-list').value = ''; }
      catch (er) { pm.textContent = this.err(er); }
    });
    b.querySelectorAll('.ac-act button').forEach((bt) => bt.addEventListener('click', async () => {
      const u = bt.dataset.u, a = bt.dataset.a;
      try {
        if (a === 'clave') { if (!confirm('¿Generar una clave nueva para ' + u + '? La anterior dejará de funcionar.')) return; const c = await this.rpc('odisea_inst_clave', { p_codigo: cod, p_alumno: u }); alert('Nueva clave de ' + u + ': ' + c); }
        if (a === 'quitar') { if (!confirm('¿Quitar a ' + u + ' de la institución? Su cuenta seguirá existiendo.')) return; await this.rpc('odisea_inst_quitar', { p_codigo: cod, p_alumno: u }); this.panel(cod); }
        if (a === 'cuad') this.cuaderno(cod, u);
      } catch (er) { alert(this.err(er)); }
    }));
    const csv = b.querySelector('.ac-csv'); if (csv) csv.addEventListener('click', () => this.dl('estudiantes-' + I.codigo + '.csv', 'nombre;usuario;grupo;semanas;semestres;integral;ultima actividad\n' + A.map((a) => { const R = this.resumen(a.progreso || {}); return [a.nombre, a.usuario, a.grupo, R.wk, R.sem, R.fin ? 'sí' : 'no', a.actualizado ? a.actualizado.slice(0, 10) : ''].join(';'); }).join('\n')));
  },
  creds(box, out, I) {
    const e = this.esc; const url = location.origin + location.pathname + '?academia=1';
    box.innerHTML = '<table class="ac-tab"><thead><tr><th>Nombre</th><th>Usuario</th><th>Clave inicial</th></tr></thead><tbody>' + out.map((o) => '<tr><td>' + e(o.nombre) + '</td><td><b>' + e(o.usuario) + '</b></td><td><code>' + e(o.clave) + '</code></td></tr>').join('') + '</tbody></table><div class="ac-row"><button class="ac-btn ac-dlc">⬇️ Descargar claves</button></div>';
    box.querySelector('.ac-dlc').addEventListener('click', () => this.dl('claves-' + I.codigo + '.csv', 'nombre;grupo;usuario;clave;entrar en\n' + out.map((o) => [o.nombre, o.grupo, o.usuario, o.clave, url].join(';')).join('\n')));
  },
  async cuaderno(cod, u) {
    const e = this.esc; const b = this.page('Panel › Cuaderno de ' + u, '<small>Cargando…</small>', { k: 'cuad', cod });
    let p; try { p = await this.rpc('odisea_inst_cuaderno', { p_codigo: cod, p_alumno: u }) || {}; } catch (er) { b.innerHTML = '<p class="ac-note">' + e(this.err(er)) + '</p>'; return; }
    let h = '<div class="ac-wh"><div class="ac-eye">Cuaderno</div><h2>' + e(u) + '</h2></div>';
    for (const s of ACADEMIA.semestres) { const W = this.weeks(s.n) || []; const rs = W.filter((w) => p.w && p.w[w.id] && p.w[w.id].ref); if (!rs.length) continue; h += '<h3>Semestre ' + s.n + '</h3>' + rs.map((w) => '<div class="ac-cq"><b>' + e(w.t) + '</b><small>' + e(w.reflexion) + '</small><p>' + e(p.w[w.id].ref) + '</p></div>').join(''); }
    if (p.fin && p.fin.essay) h += '<h3>Ensayo final</h3><div class="ac-cq"><p>' + e(p.fin.essay) + '</p></div>';
    if (h.indexOf('ac-cq') < 0) h += '<p class="ac-tip">Todavía no hay reflexiones escritas.</p>';
    b.innerHTML = h;
  },
  dl(name, text) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + text], { type: 'text/csv' })); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500); },
});
{
  const A = Academia;
  // acceso: suscripción propia o institución vigente
  const lk0 = A.locked.bind(A); A.locked = function (i) { if (this.srv && this.srv.inst && this.srv.inst.vigente) return false; return lk0(i); };
  // guardar también en la nube
  const sv0 = A.save.bind(A); A.save = function () { sv0(); this.push(); };
  const op0 = A.open.bind(A); A.open = function () { op0(); this.pull().then(() => { if (this.view && this.view.k === 'home') this.home(); }); };
  // volver atrás desde las vistas nuevas
  const bk0 = A.back.bind(A); A.back = function () { const v = this.view; if (v && (v.k === 'prog' || v.k === 'inst')) { this.hush(); return this.home(); } if (v && v.k === 'panel') return this.inst(); if (v && v.k === 'cuad') return this.panel(v.cod); return bk0(); };
  // inicio: ficha académica, programa y plan institución
  const hm0 = A.home.bind(A);
  A.home = function () {
    hm0(); const b = document.querySelector('#ac .ac-body'); if (!b) return; const F = ACADEMIA.ficha;
    const hero = b.querySelector('.ac-hero'); if (hero) { hero.querySelector('h1').innerHTML = this.esc(F.titulo) + '<small class="ac-h1s">Academia de Filosofía para Seres Humanos</small>'; hero.querySelector('.ac-eye').textContent = '🎓 8 semestres · ' + F.horas + ' horas · Certificado'; }
    const fx = document.createElement('div'); fx.innerHTML = this.fichaHTML() + '<div class="ac-row" style="justify-content:flex-start"><button class="ac-btn pri ac-goprog">📄 Programa completo y bibliografía</button><button class="ac-btn ac-goinst">🏛️ Plan para instituciones</button></div>';
    hero.after(fx); fx.querySelector('.ac-goprog').addEventListener('click', () => { this.click(); this.prog(); }); fx.querySelector('.ac-goinst').addEventListener('click', () => { this.click(); this.inst(); });
    const plan = [...b.querySelectorAll('.ac-plan')].find((p) => /Institución/.test(p.textContent)); if (plan) { plan.classList.add('inst'); plan.style.cursor = 'pointer'; plan.addEventListener('click', () => this.inst()); }
    if (this.srv && this.srv.inst) { const n = document.createElement('p'); n.className = 'ac-note'; n.textContent = '🎓 Estudias con ' + this.srv.inst.nombre + '. Tu avance se comparte con tu institución.'; fx.before(n); }
  };
  // semestre: bibliografía al final
  const sm0 = A.sem.bind(A);
  A.sem = function (n) { sm0(n); const b = document.querySelector('#ac .ac-body'); const L = ACADEMIA.biblio[n]; if (!b || !L) return; const d = document.createElement('div'); d.innerHTML = '<h3>📚 Bibliografía del semestre</h3><ul class="ac-ul">' + L.map((x) => '<li>' + this.esc(x) + '</li>').join('') + '</ul><p class="ac-fine">' + ACADEMIA.ficha.horasSem + ' horas de dedicación estimada.</p>'; b.appendChild(d); };
  const css = document.createElement('style'); css.textContent = `
#ac .ac-ficha{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:14px}
#ac .ac-ficha div{padding:10px 12px;border-radius:10px;background:rgba(233,187,92,.08);border:1px solid rgba(216,178,90,.3);display:flex;flex-direction:column;gap:2px}
#ac .ac-ficha small{font-size:.72rem;letter-spacing:.08em;text-transform:uppercase;color:#cdb98f}#ac .ac-ficha b{font-size:.95rem;color:#fff4dc}
#ac .ac-h1s{display:block;font-size:.5em;letter-spacing:.06em;color:#e9bb5c;margin-top:4px}
#ac .ac-ul{padding-left:20px;line-height:1.55}#ac .ac-ul li{margin:4px 0}
#ac .ac-tab{width:100%;border-collapse:collapse;font-size:.9rem}#ac .ac-tab td,#ac .ac-tab th{padding:8px;border-bottom:1px solid rgba(216,178,90,.25);text-align:left;vertical-align:top}#ac .ac-tab th{color:#e9bb5c;font-weight:normal;font-size:.8rem;text-transform:uppercase;letter-spacing:.06em}#ac .ac-tab td:last-child{white-space:nowrap}#ac .ac-tab tr.tot td{font-weight:bold;color:#ffe6a8}#ac .ac-tab small{color:#cdb98f}
#ac .ac-plan.inst{border-color:#7fb8ff;background:rgba(80,140,230,.12)}
#ac .ac-form{display:flex;flex-wrap:wrap;gap:8px}#ac .ac-in{flex:1;min-width:180px;font:inherit;padding:10px 12px;border-radius:10px;border:1px solid rgba(216,178,90,.45);background:rgba(0,0,0,.35);color:#fff4dc}
#ac .ac-code{font-size:1.2em;letter-spacing:.15em;color:#ffe6a8}
#ac .ac-scroll{overflow-x:auto}#ac .ac-stu{min-width:520px}#ac .ac-act button{font:inherit;background:rgba(0,0,0,.3);border:1px solid rgba(216,178,90,.4);color:#f6ead2;border-radius:8px;padding:4px 7px;margin-left:3px;cursor:pointer}
#ac code{background:rgba(255,255,255,.08);padding:2px 6px;border-radius:5px;font-size:1rem;letter-spacing:.05em}
#ac .ac-cq{padding:10px 12px;border-radius:10px;background:rgba(255,255,255,.05);margin-bottom:8px}#ac .ac-cq small{display:block;color:#cdb98f;margin:3px 0}#ac .ac-cq p{white-space:pre-wrap;margin:6px 0 0}`;
  document.head.appendChild(css);
  // al iniciar sesión, traer el progreso de la cuenta
  setTimeout(() => A.pull(), 2500);
}
if (/debug/.test(location.hash)) window.Academia = Academia;

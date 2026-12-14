// ============================================================================
//  PUENTE A LA ACADEMIA
//  Al vencer al maestro de una época (se abre el portal), una tarjeta invita a
//  la lección de la Academia que trata a esos pensadores. Si la semana es de
//  pago, el botón lleva al muro de la suscripción y se ofrece además una semana
//  gratis del mismo semestre. Se muestra una sola vez por mundo y espera a que
//  no haya otra ventana abierta (capítulos del libro, tarjetas para compartir…).
//  No cambia precios ni cobros: usa Academia.locked, Academia.week y Academia.paywall.
// ============================================================================
// mundo → [semana de la Academia, por qué esa lección]
const PUENTE_MAPA = {
  presocraticos: ['s1-7', 'Tales y los de Mileto buscaron el principio de todo. La Academia te cuenta cómo nació esa pregunta.'],
  atenas: ['s2-1', 'Sócrates y los sofistas discuten en la plaza. La Academia te muestra por qué esa discusión cambió la filosofía.'],
  helenismo: ['s3-1', 'Diógenes, Epicuro y los estoicos buscaron cómo vivir bien. La Academia empieza por el mundo que los hizo posibles.'],
  medieval: ['s4-3', 'Agustín abre la Edad Media que acabas de recorrer: el corazón inquieto, el mal y el tiempo.'],
  renacimiento: ['s6-1', 'Pico y el Renacimiento pusieron al ser humano en el centro. La Academia lo explica desde Nicolás de Cusa.'],
  modernidad: ['s6-5', 'Descartes dudó de todo para encontrar algo cierto. La Academia te lleva paso a paso por su método.'],
  xix: ['s8-2', 'Nietzsche anunció la muerte de Dios. La Academia explica qué quiso decir y por qué sigue importando.'],
  contemporanea: ['s8-4', 'Heidegger volvió a preguntar qué es ser. La Academia te guía por Ser y tiempo.'],
  latinoamerica: ['s8-10', '¿Hay una filosofía latinoamericana? La Academia recorre ese debate, de Bello a la filosofía de la liberación.'],
  mexicas: ['s6-2', 'Después de los mexicas llegó la conquista, y con ella una pregunta: ¿qué derechos tienen los pueblos de América?'],
  incas: ['s6-2', 'Después de los incas llegó la conquista, y con ella una pregunta: ¿qué derechos tienen los pueblos de América?'],
  mapuche: ['s6-2', 'Los mapuche resistieron la conquista. La Academia cuenta cómo se discutió en Europa el derecho de los pueblos de América.'],
  china: ['s1-5', 'Confucio y Laozi buscaron el camino. La Academia compara sus dos respuestas.'],
  india: ['s1-4', 'El Buda y las Upanishads preguntaron por el yo. La Academia te explica sus respuestas.'],
  africa: ['s1-3', 'Ptahhotep te habló de la instrucción. La Academia explica Maat, la idea egipcia de verdad y justicia.'],
  sumer: ['s1-2', 'Gilgamesh buscó la inmortalidad y Hammurabi escribió la ley. La Academia empieza ahí la historia del pensar.'],
  islam: ['s4-9', 'Al-Kindi, Al-Farabi y Avicena unieron fe y filosofía. La Academia te cuenta cómo lo hicieron.'],
  poetas: ['s1-1', 'La poesía y la filosofía nacen del mismo asombro. La primera lección de la Academia empieza por ahí.'],
  ciencia: ['s2-7', 'Antes de Galileo y Newton, Aristóteles explicó la naturaleza con causas. La Academia muestra qué cambió.'],
  japon: ['s1-4', 'El zen de Dōgen viene del budismo. La Academia te lleva a su origen, en la India del Buda.'],
  vikingos: ['s1-1', 'Los vikingos explicaron el mundo con mitos. La Academia muestra cómo del mito nació el logos.'],
  persia: ['s1-6', 'Zaratustra planteó la elección entre el bien y el mal. La Academia profundiza en su enseñanza.'],
  ateos: ['s3-2', 'Lucrecio aprendió de Epicuro a no temer a los dioses ni a la muerte. La Academia te explica a su maestro.'],
  teistas: ['s4-7', 'Anselmo quiso entender lo que creía. La Academia explica su famoso argumento.'],
  pensadoras: ['s8-5', 'Beauvoir pensó la libertad de las mujeres. La Academia la estudia junto a Sartre y Heidegger.'],
  justicia: ['s3-6', 'Cicerón defendió una ley natural, anterior a toda ley escrita. La Academia te la explica.'],
  misticos: ['s1-4', 'Shankara, Bodhidharma y Milarepa beben de las Upanishads y del Buda. La Academia te lleva a esas fuentes.'],
  mente: ['s7-2', 'Montessori y Piaget preguntaron cómo aprendemos. La Academia empieza con Locke y su papel en blanco.'],
  tierra: ['s1-7', 'Los primeros filósofos miraron la naturaleza y se preguntaron de qué está hecha. La Academia empieza ahí.'],
  numeros: ['s1-8', 'Pitágoras vio números en todo. La Academia explica su idea junto a la de Heráclito.'],
  belleza: ['s3-9', '¿Qué es lo bello? Plotino dio una de las respuestas más hondas. La Academia te la explica.'],
  pueblos: ['s6-2', 'Toro Sentado y Te Whiti defendieron a sus pueblos. La Academia cuenta cómo nació la idea del derecho de los pueblos.'],
  cuidado: ['s2-10', 'Galeno y Nightingale cuidaron a otros. La Academia pregunta con Aristóteles qué es una vida buena.'],
  falacias: ['s2-1', 'Gorgias enseñaba a persuadir. La Academia muestra cómo Sócrates enfrentó a los sofistas.'],
  cosmos: ['s6-1', 'Kepler y Hawking miraron un universo enorme. La Academia cuenta cuándo dejamos de verlo cerrado.'],
  biblia: ['s4-1', 'La Biblia se encontró con la filosofía griega. La Academia cuenta qué pasó entre Atenas y Jerusalén.'],
  coran: ['s4-10', 'Averroes dijo que la verdad no contradice a la verdad. La Academia explica cómo unió el Corán y la razón.'],
  psicologia: ['s7-4', 'Pávlov y Skinner estudiaron el hábito. Hume ya había dicho que la costumbre guía nuestra mente.'],
  etica: ['s7-8', 'Foot y Thomson discutieron dilemas morales. La Academia te explica el imperativo de Kant que está detrás.'],
  conceptos: ['s5-3', 'Ente, esencia, existencia: las ramas del árbol. La Academia te las explica con Tomás de Aquino.'],
  vias: ['s5-5', 'Acabas de recorrer las cinco vías. La Academia las explica una por una, con Tomás de Aquino.'],
};

const Puente = {
  K: 'odisea-razon.puente', waiting: false, cur: null,
  st() { try { return JSON.parse(localStorage.getItem(this.K) || '{}'); } catch (e) { return {}; } },
  mark(id) { const s = this.st(); s[id] = Date.now(); try { localStorage.setItem(this.K, JSON.stringify(s)); } catch (e) { /* nada */ } },
  // busca la semana: n = semestre, i = índice en el semestre
  find(wid) { const n = +wid.slice(1, wid.indexOf('-')), W = (typeof Academia !== 'undefined' && Academia.weeks(n)) || []; const i = W.findIndex((w) => w.id === wid); return i < 0 ? null : { n, i, w: W[i] }; },
  extra(eraId, wid) { let k = 0; for (let n = 1; n <= 8; n++) for (const w of (ACADEMIA['s' + n] || [])) if (w.era === eraId && w.id !== wid) k++; return k; },
  css() {
    if (document.getElementById('pu-css')) return; const s = document.createElement('style'); s.id = 'pu-css';
    s.textContent = '#puente .nb-card{width:min(480px,100%);padding:0;overflow:hidden;text-align:left}' +
      '#puente .pu-img{height:150px;background:#2a1e10 center/cover no-repeat;position:relative}' +
      '#puente .pu-img:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(26,20,12,0) 40%,#1a140c 100%)}' +
      '#puente .pu-in{padding:4px 18px 16px}' +
      '#puente .pu-done{color:var(--parchment);opacity:.85;font-size:.95rem;margin:2px 0 8px}' +
      '#puente h3{font-family:var(--display);color:var(--parchment);font-size:1.25rem;line-height:1.25;margin:4px 0 8px}' +
      '#puente .pu-why{color:var(--parchment);font-size:1.02rem;line-height:1.45;margin:0 0 10px}' +
      '#puente .pu-meta{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 14px}' +
      '#puente .pu-meta span{font-size:.82rem;border:1px solid rgba(214,168,74,.5);color:var(--gold);border-radius:99px;padding:3px 10px}' +
      '#puente .pu-row{display:flex;flex-direction:column;gap:8px}' +
      '#puente .pu-row .btn{width:100%;margin:0}' +
      '#puente .pu-alt{background:none;border:0;color:var(--gold);text-decoration:underline;font:inherit;font-size:.95rem;padding:6px;cursor:pointer}' +
      '#puente .pu-later{background:none;border:0;color:var(--parchment);opacity:.7;font:inherit;font-size:.92rem;padding:6px;cursor:pointer}';
    document.head.appendChild(s);
  },
  build() {
    let el = document.getElementById('puente'); if (el) return el; this.css();
    el = document.createElement('div'); el.id = 'puente'; el.className = 'nb'; el.hidden = true;
    el.innerHTML = '<div class="nb-card" role="dialog" aria-labelledby="pu-t"><button class="ls-x pn-x" id="pu-x" aria-label="Cerrar">✕</button><div class="pu-img"></div><div class="pu-in"><div class="eyebrow">🎓 Academia</div><p class="pu-done"></p><h3 id="pu-t"></h3><p class="pu-why"></p><div class="pu-meta"></div><div class="pu-row"><button class="btn primary pu-go"></button><button class="pu-alt" hidden></button><button class="pu-later">Seguir jugando</button></div></div></div>';
    document.body.appendChild(el);
    el.querySelector('#pu-x').addEventListener('click', () => this.later());
    el.querySelector('.pu-later').addEventListener('click', () => this.later());
    el.querySelector('.pu-go').addEventListener('click', () => this.go(false));
    el.querySelector('.pu-alt').addEventListener('click', () => this.go(true));
    return el;
  },
  // ¿hay otra ventana encima del juego?
  busy() {
    if (typeof G === 'undefined' || G.state !== 'play') return true;
    if ([...document.querySelectorAll('.nb')].some((x) => !x.hidden && x.id !== 'puente')) return true;
    const ac = document.getElementById('ac'); if (ac && !ac.hidden) return true;
    return false;
  },
  // se llama al cerrar la tarjeta del concepto tras vencer al maestro de la época
  queue(era) {
    if (!era || !PUENTE_MAPA[era.id] || typeof Academia === 'undefined' || Academia.EN) return;
    if (this.st()[era.id]) return; // una sola vez por mundo
    const t0 = Date.now(), tick = () => {
      if (Date.now() - t0 > 150000) return; // si en dos minutos y medio no hubo un momento libre, se deja para otra vez
      if (this.busy() || Date.now() - t0 < 6500) return setTimeout(tick, 1500);
      this.show(era);
    };
    setTimeout(tick, 6500);
  },
  show(era) {
    const m = PUENTE_MAPA[era.id], f = m && this.find(m[0]); if (!f) return;
    const el = this.build(), lk = Academia.locked(f.i), S = ACADEMIA.semestres[f.n - 1], more = this.extra(era.id, f.w.id);
    this.cur = { era, f, lk }; this.mark(era.id);
    el.querySelector('.pu-img').style.backgroundImage = 'url(' + (Academia.img ? Academia.img(f.w.id) : 'img/academia.jpg') + '),url(img/academia.jpg)';
    el.querySelector('.pu-done').textContent = '¡Terminaste ' + era.name.replace(/^(El|La|Los|Las) /, (a) => a.toLowerCase()) + '!';
    el.querySelector('#pu-t').textContent = f.w.t;
    el.querySelector('.pu-why').textContent = m[1];
    el.querySelector('.pu-meta').innerHTML = '';
    const tags = ['Semestre ' + f.n + ' · Semana ' + (f.i + 1), '🎧 Lección narrada', lk ? '🔒 Con la suscripción' : '✨ Gratis'];
    if (more) tags.push('+' + more + (more === 1 ? ' lección más' : ' lecciones más') + ' de este mundo');
    for (const t of tags) { const s = document.createElement('span'); s.textContent = t; el.querySelector('.pu-meta').appendChild(s); }
    el.querySelector('.pu-go').textContent = lk ? 'Desbloquear esta lección' : 'Ver la lección';
    const alt = el.querySelector('.pu-alt'); alt.hidden = !lk; alt.textContent = 'Empezar gratis con la semana 1 de «' + S.t + '»';
    Panel.open('puente'); Metricas.hit('puente_muestra', era.id);
    try { Audio.tone && Audio.tone(330, 1.4, { type: 'sine', vol: 0.08, slide: 1.25 }); } catch (e) { /* nada */ }
  },
  later() { try { Audio.click && Audio.click(); } catch (e) { /* nada */ } if (this.cur) Metricas.hit('puente_luego', this.cur.era.id); Panel.close('puente'); this.cur = null; },
  go(free) {
    const c = this.cur; if (!c) return; try { Audio.click && Audio.click(); } catch (e) { /* nada */ }
    Metricas.hit(free ? 'puente_gratis' : c.lk ? 'puente_muro' : 'puente_abre', c.era.id);
    // se esconde la tarjeta sin volver al juego: el juego sigue en pausa hasta que se cierre la Academia
    document.getElementById('puente').hidden = true; this.waiting = true;
    Academia.open(); Academia.sem(c.f.n);
    if (free) Academia.week(c.f.n, 0);
    else if (c.lk && Academia.paywall) Academia.paywall(c.f.n, c.f.i);
    else Academia.week(c.f.n, c.f.i);
  },
};
// al cerrar la Academia abierta desde la tarjeta, se vuelve a caminar por el mundo
{
  const a0 = Academia.close;
  Academia.close = function () { a0.apply(this, arguments); if (Puente.waiting) { Puente.waiting = false; Puente.cur = null; Panel.close('puente'); } };
}
// cuándo aparece: al cerrar la tarjeta del concepto del maestro de la época (se abre el portal)
{
  const c0 = closeConcept;
  closeConcept = function () {
    const s = Duel._won, era = ERAS[G.eraIdx]; c0();
    if (s && s.boss) Puente.queue(era);
  };
  // el botón, la tecla Enter y «Ver lección» ya llaman a closeConcept por su nombre (ver 07p-historia.js), así que no hace falta tocarlos
}

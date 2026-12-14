// ============================================================================
//  PORTADA: TRES MEJORAS PARA QUE LA GENTE JUEGUE MÁS
//  1. Mundos destacados bajo JUGAR: entrar de un toque a la ética, la mente, el
//     cosmos, Atenas o el Japón zen (antes casi todos empezaban y se quedaban en Sumer).
//  2. El recorrido narrado, bien visible: «🎧 Escúchalo mientras caminas».
//  3. Un motivo para volver: las misiones de hoy y la racha a la vista en la portada,
//     un aviso al volver otro día y otro tras cada victoria.
// ============================================================================
const P2EN = () => document.documentElement.lang === 'en'; const P2D = (k) => (P2EN() ? (k === 1 ? 'day' : 'days') : (k === 1 ? 'día' : 'días'));
const Portada2 = {
  KEY: 'odisea-razon.bienvenida-dia',
  DEST: [['etica', true], ['psicologia', true], ['cosmos', false], ['atenas', false], ['japon', false]],
  T: {
    dest: 'Mundos destacados', nuevo: 'Nuevo', rc: '🎧 Escúchalo mientras caminas', rcS: 'Recorrido narrado: el juego se juega solo y te cuenta toda la historia',
    mis: (d, k) => `🎯 Misiones de hoy: ${d} de 3` + (k ? ` · 🔥 racha de ${k} ${P2D(k)}` : ''), misS: 'Complétalas y vuelve mañana para mantener tu racha',
    hola: (k) => `🔥 ¡Volviste! Llevas una racha de ${k} ${P2D(k)}: completa las misiones de hoy para seguirla.`,
    holaN: '👋 ¡Qué bueno verte de nuevo! Hoy tienes tres misiones nuevas.',
    tras: (d) => `🎯 Misiones de hoy: ${d} de 3. ¡Completa las que faltan y vuelve mañana para tu racha!`,
  },
  build() {
    if (document.getElementById('t-dest')) return; const play = document.getElementById('b-play'); if (!play) return;
    const box = document.createElement('div'); box.id = 't-dest';
    // 2. el recorrido narrado, grande
    const rc = document.createElement('button'); rc.id = 't-rc'; rc.innerHTML = '<b>🎧</b><span><strong></strong><small></small></span>';
    rc.querySelector('strong').textContent = this.T.rc; rc.querySelector('small').textContent = this.T.rcS;
    rc.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); try { Metricas.hit('rc_portada', ''); } catch (x) { /* nada */ } if (typeof Recorrido !== 'undefined') Recorrido.open(); });
    // 3. misiones y racha
    const mi = document.createElement('button'); mi.id = 't-mis'; mi.innerHTML = '<strong></strong><small></small>'; mi.querySelector('small').textContent = this.T.misS;
    mi.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); try { Metricas.hit('mis_portada', ''); } catch (x) { /* nada */ } if (typeof Mision !== 'undefined') Mision.open(); });
    // 1. mundos destacados
    const h = document.createElement('div'); h.className = 'td-h'; h.textContent = this.T.dest;
    const strip = document.createElement('div'); strip.className = 'td-strip';
    for (const [id, nuevo] of this.DEST) {
      const i = ERAS.findIndex((e) => e.id === id); if (i < 0) continue; const e = ERAS[i];
      const c = document.createElement('button'); c.className = 'td-card'; c.style.backgroundImage = `url(img/e-${i}.jpg)`;
      c.innerHTML = '<i></i><b></b><small></small>'; const tag = c.querySelector('i'); if (nuevo) tag.textContent = P2EN() ? 'New' : this.T.nuevo; else tag.remove();
      c.querySelector('b').textContent = e.name; c.querySelector('small').textContent = (typeof ERA_HOOK !== 'undefined' && ERA_HOOK[e.id]) || '';
      c.addEventListener('click', () => { Audio.init && Audio.init(); Audio.click && Audio.click(); try { Metricas.hit('destacado', e.id); } catch (x) { /* nada */ } startOdyssey(i); });
      strip.appendChild(c);
    }
    box.append(h, strip, rc, mi);
    const after = document.getElementById('inst-card') && !document.getElementById('inst-card').hidden ? document.getElementById('inst-card') : play;
    after.after(box); this.paint();
    // la tarjeta antigua del recorrido (más abajo) ya no hace falta
    const old = document.getElementById('rc-tcard'); if (old) old.hidden = true;
  },
  paint() {
    const mi = document.getElementById('t-mis'); if (!mi || typeof Mision === 'undefined') return;
    try { const s = Mision.st(); const T = Mision.today(); const d = T.filter((x) => (s.n[x[0]] || 0) >= x[2]).length; mi.querySelector('strong').textContent = this.T.mis(d, Mision.streak(s)); mi.classList.toggle('full', d >= 3); } catch (e) { /* nada */ }
  },
  // al volver otro día: un saludo con la racha (una vez al día)
  hello() {
    if (typeof Mision === 'undefined') return; const today = new Date().toISOString().slice(0, 10); const last = store.get(this.KEY, '');
    if (last === today) return; store.set(this.KEY, today); if (!last) return;
    const k = Mision.streak(Mision.st()); setTimeout(() => toast(k ? this.T.hola(k) : this.T.holaN), 1800);
  },
};
{
  const tick = () => { if (!document.getElementById('t-dest')) Portada2.build(); else { Portada2.paint(); const old = document.getElementById('rc-tcard'); if (old && !old.hidden) old.hidden = true; } };
  setTimeout(tick, 600); setInterval(tick, 2500);
  setTimeout(() => Portada2.hello(), 1200);
  // tras cada victoria: cuánto falta de las misiones de hoy
  const w0 = Duel.win.bind(Duel);
  Duel.win = function () { w0(); setTimeout(() => { try { const s = Mision.st(); const d = Mision.today().filter((x) => (s.n[x[0]] || 0) >= x[2]).length; if (d < 3) toast(Portada2.T.tras(d)); } catch (e) { /* nada */ } }, 2600); };
  const st = document.createElement('style');
  st.textContent = '#t-dest{width:min(440px,92vw);margin:12px auto 0;display:flex;flex-direction:column;gap:10px}'
    + '.td-h{font-family:var(--display);color:#ffe2a0;letter-spacing:.16em;text-transform:uppercase;font-size:.78rem;text-align:left;margin-top:4px}'
    + '#title{grid-template-columns:minmax(0,1fr);overflow-x:hidden}#title .title-panel{min-width:0;max-width:100%;box-sizing:border-box}#title .title-panel>*{max-width:100%;box-sizing:border-box}.td-strip{width:100%;min-width:0;max-width:100%;box-sizing:border-box;display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:4px;-webkit-overflow-scrolling:touch}'
    + '.td-card{flex:0 0 66%;scroll-snap-align:start;position:relative;height:150px;border-radius:16px;border:1.5px solid rgba(232,176,74,.7);background:#1a140c center/cover;overflow:hidden;text-align:left;padding:0;cursor:pointer;box-shadow:0 8px 22px rgba(0,0,0,.45)}'
    + '.td-card::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,rgba(8,5,2,.92))}'
    + '.td-card b,.td-card small,.td-card i{position:absolute;z-index:1;left:12px;right:12px}.td-card b{bottom:30px;font-family:var(--display);font-weight:normal;color:#fff;font-size:1.08rem}.td-card small{bottom:10px;color:#f0dfb8;font-size:.78rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.td-card i{top:10px;left:10px;right:auto;font-style:normal;background:#4ae08a;color:#06210f;border-radius:999px;padding:2px 10px;font-size:.75rem;font-weight:bold}'
    + '#t-rc{display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:14px;border:2px solid #7ab8f0;background:linear-gradient(150deg,rgba(20,50,90,.92),rgba(8,20,40,.95));color:#eaf4ff;text-align:left;cursor:pointer;font-family:var(--body,Georgia);box-shadow:0 0 22px rgba(122,184,240,.35);animation:rcGlow 2.6s ease-in-out infinite}'
    + '#t-rc b{font-size:1.9rem}#t-rc span{display:flex;flex-direction:column}#t-rc strong{font-size:1.08rem}#t-rc small{color:#bcd8f2}@keyframes rcGlow{50%{box-shadow:0 0 34px rgba(122,184,240,.6)}}'
    + '#t-mis{display:flex;flex-direction:column;gap:2px;padding:10px 16px;border-radius:14px;border:1.5px solid rgba(255,150,80,.7);background:rgba(60,24,8,.85);color:#ffe8d8;text-align:left;cursor:pointer;font-family:var(--body,Georgia)}#t-mis strong{font-size:1rem}#t-mis small{color:#f0c8a8;font-size:.8rem}#t-mis.full{border-color:#4ae08a}';
  document.head.appendChild(st);
}

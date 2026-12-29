// SOLO PARA LA PÁGINA DE PRUEBA: no va en la versión publicada.
// Medidor de cuadros por segundo y botón para comparar la gráfica nueva con la actual en el mismo lugar.
G.settings.metricas = false; // las pruebas no cuentan en las estadísticas del juego
const Prueba12 = {
  n: 0, t: performance.now(),
  init() {
    const b = document.createElement('button'); b.id = 'prueba12'; b.type = 'button';
    b.style.cssText = 'position:fixed;right:8px;bottom:calc(8px + env(safe-area-inset-bottom));z-index:99999;padding:8px 12px;border-radius:12px;border:1px solid #d6a84a;background:rgba(12,10,16,.82);color:#f3e6c4;font:600 13px/1.35 system-ui,sans-serif;text-align:center';
    b.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); this.cambia(); }); document.body.append(b); this.b = b; this.pinta(0);
    const m = document.createElement('button'); m.type = 'button'; m.style.cssText = b.style.cssText; m.style.right = 'auto'; m.style.left = '8px'; m.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); this.otro(); }); document.body.append(m); this.m = m;
    const loop = () => { requestAnimationFrame(loop); this.n++; const now = performance.now(); if (now - this.t >= 1000) { this.pinta(Math.round((this.n * 1000) / (now - this.t))); this.n = 0; this.t = now; } }; loop();
  },
  nueva() { return typeof G12 !== 'undefined' && !!G12.W && G12.W === world && G.settings.quality !== 'low'; },
  pinta(f) { const q = { high: 'alta', mid: 'media', low: 'baja' }[G.settings.quality] || ''; this.b.innerHTML = (world ? 'Gráfica ' + (this.nueva() ? 'NUEVA' : 'ACTUAL') : 'Prueba') + '<br>' + f + ' cuadros/s · calidad ' + q + (world && G.state === 'play' ? '<br><u>Toca para comparar</u>' : ''); if (this.m) { this.m.style.display = world && G.state === 'play' ? '' : 'none'; this.m.innerHTML = 'Mundo: ' + (world ? ERAS[world.idx].name || ERAS[world.idx].title || ERAS[world.idx].id : '') + '<br><u>Ir al siguiente</u>'; } },
  otro() { // recorre los mundos en orden histórico
    if (!world || G.state !== 'play') return; const L = CHRONO.map((c) => (typeof c === 'number' ? c : ERAS.findIndex((e) => e.id === c))); const i = L.indexOf(world.idx); G.settings.graf12 = true; startEra(L[(i + 1) % L.length], true); setTimeout(() => { try { enterEra(); } catch (e) { /* nada */ } }, 60);
  },
  cambia() {
    if (!world || G.state !== 'play' || world.zoneIn || (world.cave && world.cave.in)) return;
    const p = player.pos.clone(), y = player.yaw, i = player.pitch; const c = { wx: Clima.wx, wk: Clima.wk, want: Clima.want, t0: Clima.t0, wNext: Clima.wNext }; G.settings.graf12 = G.settings.graf12 === false; loadWorld(world.idx); Clima.attach(); Object.assign(Clima, c); player.pos.copy(p); player.yaw = y; player.pitch = i; this.n = 0; this.t = performance.now(); this.pinta(0);
  },
};
Prueba12.init();
setTimeout(() => { Clima.pick = () => 'clear'; }, 0); // cielo despejado, para comparar siempre lo mismo

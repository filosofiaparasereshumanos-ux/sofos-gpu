// Prueba automática de todos los mundos: entra a cada uno, habla con un pensador,
// abre un lugar y comprueba que no haya errores. Úsala antes de publicar.
//   (con el juego servido en http://localhost:8765)  node tools/prueba-mundos.cjs [carpeta de three] [index.html|index-en.html]
// Sale con código 1 si algún mundo da error.
const { chromium } = require('playwright');
const THREE = process.argv[2] || process.env.THREE_DIR; const PAGE = process.argv[3] || 'index.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const ctx = await b.newContext({ viewport: { width: 900, height: 600 }, serviceWorkers: 'block' }); const p = await ctx.newPage(); let errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  await ctx.addInitScript(() => { try { localStorage.setItem('odisea-razon.guia-inicial', '1'); localStorage.setItem('odisea-razon.rapido', '1'); localStorage.setItem('odisea-razon.instalar-visto', String(Date.now())); } catch (e) {} });
  if (THREE) await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (r) => r.fulfill({ path: THREE + '/' + r.request().url().split('three@0.160.0/')[1], contentType: 'application/javascript' }));
  await p.goto('http://localhost:8765/' + PAGE + '#debug', { timeout: 120000 }); await p.waitForFunction(() => document.getElementById('loading').style.display === 'none', null, { timeout: 180000 });
  const n = await p.evaluate(() => window.__dbg.ERAS.length); const bad = [];
  if (errs.length) bad.push(['inicio', errs.slice()]);
  for (let i = 0; i < n; i++) {
    errs = [];
    const name = await p.evaluate((i) => { const d = window.__dbg; d.G.settings.mundo = false; d.startEra(i, true); const be = document.getElementById('b-enter'); if (be && !be.hidden) be.click(); return d.ERAS[i].id; }, i);
    await p.waitForTimeout(3500);
    const info = await p.evaluate(() => { const d = window.__dbg; try { d.Talk.close(true); } catch (e) {} const s = d.sages.find((x) => x.state !== 'sealed'); let r = [d.G.state, d.sages.length];
      if (s) { d.Talk.open(s); r.push(!document.getElementById('talk').hidden); d.Talk.close(); }
      const poi = (d.world.pois || [])[0]; if (poi) { d.Places.open(poi); r.push(!document.getElementById('place').hidden); d.Places.close(); } return r; });
    await p.waitForTimeout(400);
    const ok = !errs.length && info[0] === 'play' && info[1] > 0;
    console.log((ok ? '✓' : '✗') + ' ' + String(i).padStart(2) + ' ' + name + ' ' + JSON.stringify(info) + (errs.length ? ' ' + errs.slice(0, 2).join(' | ') : ''));
    if (!ok) bad.push([name, errs.slice(0, 3), info]);
  }
  await b.close();
  console.log(bad.length ? `\n${bad.length} mundos con problemas` : '\nTodos los mundos funcionan');
  process.exit(bad.length ? 1 : 0);
})();

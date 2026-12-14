// ============================================================================
//  XLI · LAS CINCO VÍAS: el escenario y sus enganches.
//  Una montaña sagrada bajo un cielo de estrellas con el horizonte dorado. Por el
//  camino de luz se cruzan la gran puerta de entrada y cinco arcos numerados; a
//  cada lado, junto a su sabio, un santuario con el símbolo animado de su vía:
//    I   engranajes que giran bajo una luz que no se mueve (el primer motor)
//    II  una cadena de lámparas que reciben ahora la luz de una fuente
//    III flores que nacen y se apagan alrededor de una llama fija
//    IV  una escalinata de luz cada vez más brillante
//    V   un arquero invisible: la flecha va al blanco; y una bellota que se hace encina
//  Al fondo, el templo de luz del Ser (Ipsum esse subsistens), al que llegan cinco
//  hilos de luz, uno desde cada santuario.
//  Teatro animado (src/06zz-vias.js, de otro módulo): Vias.open(k) con k = 0 la
//  puerta, 1..5 las vías, 6 la síntesis final. Todo va con guarda: si Vias no
//  existe, no se ofrece nada.
//  Imágenes: este mundo no tiene pinturas propias (e-, h-, t-, w-, f-); se
//  evitan esas cargas y se pintan en un lienzo la ilustración de la época y el
//  retrato de Juan Damasceno. Los demás retratos reutilizan los que ya existen.
// ============================================================================
const VIAS_IDX = ERAS.findIndex((e) => e.id === 'vias');
const VIAS_K = { 'vias-aristoteles': 1, 'vias-avicena': 2, 'vias-maimonides': 3, 'vias-anselmo': 4, 'vias-damasceno': 5, 'vias-tomas': 6 };
const VIAS_NAMES = ['La puerta de las cinco vías', 'I · El movimiento', 'II · La causa', 'III · Lo posible y lo necesario', 'IV · Los grados', 'V · El orden del mundo', 'El templo del Ser'];
const VIAS_COL = [0xffd36a, 0xffc860, 0xffe6a0, 0xffb4c8, 0xfff0c8, 0xc8f0a0, 0xfff4d8];
const viasOk = () => typeof Vias !== 'undefined' && Vias && typeof Vias.open === 'function';
function viasOpen(k) {
  if (!viasOk()) return;
  try { input.keys = {}; input.walk = null; input.auto = false; input.fire = false; unlockPointer(); } catch (e) { /* nada */ }
  try { Vias.open(k); } catch (e) { console.warn('vias', e); }
}

THEMES[VIAS_IDX] = { // XLI · Las cinco vías: noche estrellada con el horizonte de oro, como un amanecer que no acaba
  sky: [0x0a0a2a, 0xffb868, 0x3a2a4a], sunDir: [0.15, 0.16, -1], sunCol: 0xffd8a0, sunInt: 1.7, sunDisk: 0xfff0c8,
  hemi: [0xffe8c8, 0x3a3050, 1.05], fog: [0x5a4a6a, 0.0042], exposure: 1.15, stars: true, noClouds: true,
  accent: 0xffd36a, enemy: { col: 0x9a90b8, core: 0x1a1430, shell: 'octa' }, lampCol: 0xffe0a0,
};

// ---------- texturas pintadas en lienzo (sin imágenes externas)
function viasFloorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); const R = mulberry32(4141);
  x.fillStyle = '#6e6880'; x.fillRect(0, 0, 512, 512);
  // losas irregulares de piedra clara con juntas doradas
  for (let j = 0; j < 8; j++) { let px = (j % 2) * -32; while (px < 512) { const w = 48 + R() * 40; const l = 52 + R() * 36; const g = Math.floor(l);
    x.fillStyle = `rgb(${g + 50},${g + 44},${g + 64})`; x.fillRect(px + 2, j * 64 + 2, w - 4, 60); px += w; } }
  x.strokeStyle = 'rgba(232,190,100,0.55)'; x.lineWidth = 2.5;
  for (let j = 0; j <= 8; j++) { x.beginPath(); x.moveTo(0, j * 64); x.lineTo(512, j * 64); x.stroke(); }
  // motas de cuarzo
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(255,${220 + R() * 35},${160 + R() * 60},${0.15 + R() * 0.35})`; x.fillRect(R() * 512, R() * 512, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function viasHalo() {
  return cachedTex('vias-halo', () => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.22, 'rgba(255,255,255,0.55)'); g.addColorStop(0.6, 'rgba(255,255,255,0.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; });
}
function viasFade() { // degradado vertical para columnas y cortinas de luz (opaco abajo, transparente arriba)
  return cachedTex('vias-fade', () => { const c = document.createElement('canvas'); c.width = 4; c.height = 128; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 128, 0, 0);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.5, 'rgba(255,255,255,0.4)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 4, 128);
    const t = new THREE.CanvasTexture(c); return t; });
}
function viasPathTex() { // el camino de luz: dorado en el centro, se desvanece hacia los bordes
  return cachedTex('vias-path', () => { const c = document.createElement('canvas'); c.width = 64; c.height = 4; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 64, 0);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(0.7, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 4);
    const t = new THREE.CanvasTexture(c); return t; });
}
function viasSign(text, col = '#ffd36a') {
  const c = document.createElement('canvas'); c.width = 768; c.height = 144; const x = c.getContext('2d');
  x.fillStyle = 'rgba(24,16,40,0.78)'; x.beginPath(); if (x.roundRect) x.roundRect(6, 6, 756, 132, 40); else x.rect(6, 6, 756, 132); x.fill();
  x.strokeStyle = col; x.lineWidth = 6; x.stroke();
  x.fillStyle = '#fff4d8'; x.font = '600 60px "Marcellus SC", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 384, 76, 720);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function viasSprite(tex, w, h, x, y, z) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(w, h, 1); s.position.set(x, y, z); return s; }
function viasGlowSprite(col, size, opacity = 1) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: viasHalo(), color: new THREE.Color(col), transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, fog: false }));
  s.scale.set(size, size, 1); s.userData.noMerge = true; return s;
}
function viasAdd(col, opacity, map) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(col), map: map || null, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false }); }
// un engranaje en una sola malla (rueda + dientes), para que sea liviano
const VIAS_GEAR = {};
function viasGearGeo(r, n) {
  const k = r + ':' + n; if (VIAS_GEAR[k]) return VIAS_GEAR[k];
  const parts = [new THREE.CylinderGeometry(r, r, 0.12, 20).toNonIndexed(), new THREE.CylinderGeometry(r * 0.3, r * 0.3, 0.2, 12).toNonIndexed()];
  for (let i = 0; i < n; i++) { const a = (i / n) * TAU; const b = new THREE.BoxGeometry(0.12, 0.12, r * 0.32).toNonIndexed(); b.translate(0, 0, r + r * 0.12); b.rotateY(a); parts.push(b); }
  const strip = (g) => { const ng = new THREE.BufferGeometry(); ng.setAttribute('position', g.attributes.position); ng.setAttribute('normal', g.attributes.normal); return ng; };
  const g = mergeGeometries(parts.map(strip), false); g.rotateX(Math.PI / 2); return (VIAS_GEAR[k] = g);
}

// ---------- los santuarios de las vías (se colocan como «prop» de cada sabio)
const VIAS_SHRINES = {};
function viasShrine(W, k, st, off) {
  const g = new THREE.Group(); g.position.copy(off); g.rotation.y = -st.side * Math.PI / 2; // su frente mira al camino
  const marble = std(0xeee6d8, { roughness: 0.45 }), gold = std(0xd8a84a, { roughness: 0.3, metalness: 0.75 }); const col = VIAS_COL[k];
  g.add(mesh(new THREE.CylinderGeometry(2, 2.2, 0.3, 6), marble, 0, 0.15, 0));
  g.add(mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.12, 6), std(0x5a4a6a, { roughness: 0.6 }), 0, 0.36, 0, false, true));
  for (const sx of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.16, 0.2, 3.3, 10), marble, sx * 1.55, 1.95, -0.2)); g.add(mesh(new THREE.BoxGeometry(0.5, 0.2, 0.5), gold, sx * 1.55, 3.65, -0.2, false, false)); }
  g.add(mesh(new THREE.TorusGeometry(1.55, 0.12, 8, 28, Math.PI), gold, 0, 3.7, -0.2, false, false));
  g.add(mesh(new THREE.ConeGeometry(0.22, 0.5, 4), gold, 0, 5.5, -0.2, false, false));
  // halo de fondo: se enciende más cuando ya viste la vía animada
  const halo = mesh(new THREE.CircleGeometry(1.4, 32), viasAdd(col, 0.32, viasHalo()), 0, 2.2, -0.45, false, false); halo.userData.noMerge = true; g.add(halo);
  g.add(viasSprite(viasSign(VIAS_NAMES[k], '#' + new THREE.Color(col).getHexString()), 3.2, 0.6, 0, 6.15, -0.2));
  const sym = new THREE.Group(); g.add(sym); VIAS_SYMBOL[k](W, sym, col, gold, marble);
  const base = 0.32; W.anim.push((t) => { halo.material.opacity = base * (W.viasSeen && W.viasSeen.has(k) ? 1.9 : 1) + Math.sin(t * 1.2 + k) * 0.06; });
  W.colliders.push({ t: 1, x: st.pos.x + off.x, z: st.pos.z + off.z, r: 1.9, h: 3 });
  VIAS_SHRINES[k] = { x: st.pos.x + off.x, z: st.pos.z + off.z, side: st.side };
  (W.spots = W.spots || []).push({ x: st.pos.x + off.x, z: st.pos.z + off.z, r: 2.9, verb: 'Ver', label: '▶ Ver la vía animada · ' + VIAS_NAMES[k], on: () => viasOk() && !W.zoneIn, act: () => viasOpen(k) });
  return g;
}
const VIAS_SYMBOL = {
  // I · el movimiento: una luz quieta arriba; debajo, engranajes que giran solo porque otro los mueve ahora
  1(W, g, col, gold) {
    const core = mesh(new THREE.SphereGeometry(0.26, 18, 12), glow(0xfff2c8, 3), 0, 3.12, 0, false, false); g.add(core); const h = viasGlowSprite(col, 1.4); h.position.set(0, 3.12, 0.05); g.add(h);
    const ax = mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 6), glow(col, 2), 0, 2.78, 0, false, false); g.add(ax);
    const brass = std(0xc89a48, { metalness: 0.85, roughness: 0.3 });
    const A = mesh(viasGearGeo(0.48, 12), brass, 0, 2.3, 0, false, false), B = mesh(viasGearGeo(0.36, 9), brass, 0.58, 1.68, 0.02, false, false), C = mesh(viasGearGeo(0.3, 8), brass, 0.02, 1.2, 0.04, false, false);
    g.add(A, B, C);
    const stone = mesh(new THREE.DodecahedronGeometry(0.2, 0), std(0x8a8090, { flat: true }), 0.4, 0.62, 0.1, false, false); g.add(stone);
    W.anim.push((t) => { const w = t * 0.9; A.rotation.z = w; B.rotation.z = -w * 0.48 / 0.36 + 0.2; C.rotation.z = w * 0.48 / 0.3; stone.position.x = 0.4 + Math.sin(t * 0.9) * 0.18; stone.rotation.z = -t * 0.9; h.material.opacity = 0.85 + Math.sin(t * 2) * 0.1; });
  },
  // II · la causa: una fuente arriba y una cadena de lámparas que reciben su luz ahora mismo
  2(W, g, col) {
    const src = mesh(new THREE.OctahedronGeometry(0.24, 0), glow(0xfff6d8, 3.2), 0, 3.2, 0, false, false); g.add(src); const h = viasGlowSprite(col, 1.5); h.position.set(0, 3.2, 0.05); g.add(h);
    const pts = [[0, 3.2], [-0.5, 2.7], [0.5, 2.25], [-0.5, 1.8], [0.5, 1.35], [-0.5, 0.9]]; const lamps = []; const thread = glow(col, 1.4);
    for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; const L = Math.hypot(x1 - x0, y1 - y0); const s = mesh(new THREE.CylinderGeometry(0.018, 0.018, L, 5), thread, (x0 + x1) / 2, (y0 + y1) / 2, 0, false, false); s.rotation.z = Math.atan2(x0 - x1, y1 - y0); g.add(s);
      const lamp = new THREE.Group(); lamp.position.set(x1, y1, 0); lamp.add(mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.1, 10), std(0xb8863a, { metalness: 0.7, roughness: 0.35 }), 0, -0.08, 0, false, false));
      lamp.add(mesh(new THREE.SphereGeometry(0.08, 10, 8), glow(0xffe0a0, 2.6), 0, 0.04, 0, false, false)); const lh = viasGlowSprite(col, 0.55, 0.8); lamp.add(lh); g.add(lamp); lamps.push(lh); }
    const pulse = viasGlowSprite(0xffffff, 0.45); g.add(pulse);
    W.anim.push((t) => { const p = (t * 0.7) % 1, f = p * (pts.length - 1), i = Math.floor(f), u = f - i; const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
      pulse.position.set(lerp(a[0], b[0], u), lerp(a[1], b[1], u), 0.06); lamps.forEach((l, j) => { const d = Math.abs(f - (j + 1)); const s = 0.55 + Math.max(0, 1 - d) * 0.35; l.scale.set(s, s, 1); }); src.rotation.y = t; });
  },
  // III · lo posible y lo necesario: flores que nacen y se apagan alrededor de una llama que no se apaga
  3(W, g, col) {
    g.add(mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.9, 10), std(0xeee6d8, { roughness: 0.45 }), 0, 0.82, 0, false, false));
    const fl = new THREE.Group(); fl.position.set(0, 1.27, 0); g.add(fl);
    const outer = mesh(new THREE.ConeGeometry(0.2, 0.62, 12), glow(0xffb040, 2.4), 0, 0.31, 0, false, false), inner = mesh(new THREE.ConeGeometry(0.1, 0.38, 10), glow(0xfff4c0, 3.4), 0, 0.22, 0, false, false); fl.add(outer, inner);
    const fh = viasGlowSprite(0xffc070, 1.6); fh.position.y = 0.4; fl.add(fh);
    const stem = std(0x4a8a4a, { roughness: 0.8 }), petal = glow(col, 1.6), heart = glow(0xfff0a0, 2.2); const flowers = [];
    for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; const f = new THREE.Group(); f.position.set(Math.cos(a) * 1.05, 0.42, Math.sin(a) * 0.9 + 0.1);
      f.add(mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.5, 5), stem, 0, 0.25, 0, false, false)); const hd = mesh(new THREE.ConeGeometry(0.15, 0.18, 6, 1, true), petal, 0, 0.56, 0, false, false); hd.rotation.x = Math.PI; f.add(hd); f.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), heart, 0, 0.52, 0, false, false));
      g.add(f); flowers.push(f); }
    W.anim.push((t) => { flowers.forEach((f, i) => { const s = Math.max(0.001, Math.sin(t * 0.55 + i * 0.9)); f.scale.setScalar(s); }); const k = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 13.7) * 0.03; fl.scale.set(1, k, 1); });
  },
  // IV · los grados: una escalinata de luz, cada peldaño más brillante, hacia lo máximo
  4(W, g, col) {
    const n = 7; for (let i = 0; i < n; i++) g.add(mesh(new THREE.BoxGeometry(0.62, 0.08, 0.34), glow(col, 0.35 + i * 0.42), -0.95 + i * 0.29, 0.62 + i * 0.37, 0, false, false));
    const top = mesh(new THREE.SphereGeometry(0.22, 18, 12), glow(0xffffff, 3.2), 1.05, 3.3, 0, false, false); g.add(top); const th = viasGlowSprite(col, 1.6); th.position.set(1.05, 3.3, 0.05); g.add(th);
    const mote = viasGlowSprite(0xffffff, 0.4); g.add(mote);
    W.anim.push((t) => { const p = (t * 0.22) % 1; const f = p * n; const i = Math.min(n - 1, Math.floor(f)); mote.position.set(-0.95 + f * 0.29, 0.72 + i * 0.37 + Math.abs(Math.sin(f * Math.PI)) * 0.12, 0.05); const s = 0.25 + p * 0.45; mote.scale.set(s, s, 1); th.material.opacity = 0.8 + Math.sin(t * 1.5) * 0.15; });
  },
  // V · el orden del mundo: la flecha va derecha al blanco; la bellota se hace encina
  5(W, g, col, gold) {
    const wood = std(0x7a5232, { roughness: 0.7 });
    const bow = mesh(new THREE.TorusGeometry(0.55, 0.03, 6, 20, Math.PI * 0.86), wood, -1.0, 2.4, 0, false, false); bow.rotation.z = Math.PI / 2 + Math.PI * 0.07; bow.position.x = -1.18; g.add(bow);
    g.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.05, 4), glow(0xfff4d8, 1.4), -1.0, 2.4, 0, false, false));
    const tg = new THREE.Group(); tg.position.set(1.1, 2.4, 0); tg.rotation.y = -Math.PI / 2; g.add(tg);
    [[0.42, 0xfff0c8], [0.3, col], [0.17, 0xfff0c8], [0.07, 0xffb050]].forEach(([r, c]) => tg.add(mesh(new THREE.CircleGeometry(r, 24), glow(c, 1.6), 0, 0, -0.01 * r, false, false)));
    const arrow = new THREE.Group(); g.add(arrow);
    const shaft = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.62, 5), wood, 0, 0, 0, false, false); shaft.rotation.z = Math.PI / 2; arrow.add(shaft);
    const tip = mesh(new THREE.ConeGeometry(0.04, 0.12, 6), gold, 0.36, 0, 0, false, false); tip.rotation.z = -Math.PI / 2; arrow.add(tip);
    const trail = viasGlowSprite(col, 0.5, 0.7); arrow.add(trail);
    // la bellota y la encina que crece, delante del santuario
    const acorn = new THREE.Group(); acorn.position.set(0, 0.42, 0.95); g.add(acorn);
    const nut = mesh(new THREE.SphereGeometry(0.1, 10, 8), std(0xa8743a, { roughness: 0.5 }), 0, 0.1, 0, false, false); nut.scale.set(1, 1.3, 1); acorn.add(nut); acorn.add(mesh(new THREE.SphereGeometry(0.105, 10, 6, 0, TAU, 0, Math.PI / 2), std(0x6a4a2a, { roughness: 0.9 }), 0, 0.18, 0, false, false));
    const oak = new THREE.Group(); oak.position.set(0, 0.36, 0.95); g.add(oak);
    oak.add(mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.7, 6), std(0x5a3a22), 0, 0.35, 0, false, false));
    const leaf = std(0x5a9a4a, { roughness: 0.8, flat: true }); for (const [x, y, z, r] of [[0, 0.85, 0, 0.32], [0.22, 0.72, 0.05, 0.22], [-0.2, 0.74, -0.04, 0.24]]) oak.add(mesh(new THREE.IcosahedronGeometry(r, 0), leaf, x, y, z, false, false));
    W.anim.push((t) => {
      const c = (t % 2.6) / 2.6; const u = Math.min(1, c / 0.62); arrow.position.set(lerp(-0.95, 0.72, u), 2.4 + Math.sin(u * Math.PI) * 0.14, 0.03); arrow.rotation.z = Math.cos(u * Math.PI) * 0.3; arrow.visible = c < 0.9; trail.material.opacity = u < 1 ? 0.7 : 0.2;
      const gcy = (t % 12) / 12; const grow = gcy < 0.2 ? 0 : Math.min(1, (gcy - 0.2) / 0.6); oak.scale.setScalar(Math.max(0.001, grow * (gcy > 0.92 ? (1 - gcy) / 0.08 : 1))); acorn.scale.setScalar(Math.max(0.001, 1 - grow * 1.4));
    });
  },
};
// el sabio final: un altar con la Suma abierta y, encima, la luz del Ser con tres órbitas
function viasIpsum(W, st, off) {
  const g = new THREE.Group(); g.position.copy(off);
  const marble = std(0xeee6d8, { roughness: 0.45 }), gold = std(0xd8a84a, { roughness: 0.3, metalness: 0.75 });
  g.add(mesh(new THREE.BoxGeometry(1.8, 1.1, 0.9), marble, 0, 0.55, 0)); g.add(mesh(new THREE.BoxGeometry(2, 0.12, 1.05), gold, 0, 1.16, 0, false, false));
  for (const sx of [-1, 1]) { const p = mesh(new THREE.BoxGeometry(0.62, 0.04, 0.48), glow(0xfff2d0, 1.3), sx * 0.33, 1.27, 0.05, false, false); p.rotation.z = sx * -0.12; g.add(p); }
  const orb = new THREE.Group(); orb.position.y = 3.3; g.add(orb);
  orb.add(mesh(new THREE.SphereGeometry(0.42, 24, 16), glow(0xfff8e8, 3.4), 0, 0, 0, false, false)); const oh = viasGlowSprite(0xffe6a0, 3.2); orb.add(oh);
  const rings = [0, 1, 2].map((i) => { const r = mesh(new THREE.TorusGeometry(0.85 + i * 0.22, 0.02, 6, 48), glow(0xffd36a, 2.4), 0, 0, 0, false, false); r.rotation.set(i * 1.1, i * 0.7, 0); orb.add(r); return r; });
  // cinco chispas, una por vía, que giran alrededor de la misma luz
  const sparks = VIAS_COL.slice(1, 6).map((c) => { const s = viasGlowSprite(c, 0.45); orb.add(s); return s; });
  g.add(viasSprite(viasSign('Ipsum esse subsistens', '#ffd36a'), 4.2, 0.79, 0, 6.5, 0));
  W.anim.push((t) => { rings.forEach((r, i) => { r.rotation.x += 0; r.rotation.y = t * (0.3 + i * 0.15); r.rotation.z = t * 0.1 * (i - 1); }); orb.position.y = 3.3 + Math.sin(t * 0.8) * 0.08; oh.material.opacity = 0.85 + Math.sin(t * 1.3) * 0.12;
    sparks.forEach((s, i) => { const a = t * 0.6 + (i / 5) * TAU; s.position.set(Math.cos(a) * 1.25, Math.sin(a * 1.3) * 0.25, Math.sin(a) * 1.25); }); });
  W.colliders.push({ t: 1, x: st.pos.x + off.x, z: st.pos.z + off.z, r: 1.2, h: 2 });
  return g;
}
{
  const bp0 = buildProp;
  buildProp = function (W, kind, st, off) {
    const k = /^via([1-5])$/.exec(kind || '');
    if (k) return viasShrine(W, +k[1], st, off);
    if (kind === 'ipsum') return viasIpsum(W, st, off);
    return bp0(W, kind, st, off);
  };
}

ERA_BUILDERS[VIAS_IDX] = function (W) {
  const floor = viasFloorTexture(); floor.repeat.set(9, 14); ground(W, floor, [80, 120], 0.6, false);
  const R = mulberry32(4101); W.spots = W.spots || []; W.viasSeen = new Set(store.get('odisea-razon.vias-vistas', []) || []); try { if (typeof Vias !== 'undefined' && typeof Vias.done === 'function') for (const k of Vias.done() || []) W.viasSeen.add(+k); } catch (e) { /* nada */ }
  const marble = std(0xeee6d8, { roughness: 0.45 }), gold = std(0xd8a84a, { roughness: 0.3, metalness: 0.75 }), rock = std(0x5e5470, { roughness: 0.95, flat: true }), rockL = std(0x7a6e88, { roughness: 0.95, flat: true });
  // ---------- el camino de luz y sus piedras luminosas
  { const p = mesh(new THREE.PlaneGeometry(4.6, 72), viasAdd(0xffcf70, 0.22, viasPathTex()), 0, 0.03, -2, false, false); p.rotation.x = -Math.PI / 2; p.renderOrder = 1; W.group.add(p);
    const n = 52, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 8, 6), glow(0xffe4a0, 2.6), n); const m4 = new THREE.Matrix4(); let k = 0;
    for (let z = 33; z > -38 && k < n; z -= 2.8) for (const sx of [-1, 1]) if (k < n) { m4.makeTranslation(sx * 2.5, 0.08, z); inst.setMatrixAt(k++, m4); }
    inst.count = k; inst.userData.noMerge = true; W.group.add(inst); }
  // ---------- la gran puerta de la entrada (k = 0)
  { const z = 26, g = new THREE.Group(); g.position.set(0, 0, z);
    for (const sx of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.34, 0.42, 5.6, 12), marble, sx * 4.6, 2.8, 0)); g.add(mesh(new THREE.BoxGeometry(1.1, 0.4, 1.1), gold, sx * 4.6, 5.75, 0)); g.add(mesh(new THREE.BoxGeometry(1.2, 0.4, 1.2), marble, sx * 4.6, 0.2, 0));
      W.colliders.push({ t: 1, x: sx * 4.6, z, r: 0.55, h: 6 }); }
    g.add(mesh(new THREE.TorusGeometry(4.6, 0.26, 10, 40, Math.PI), gold, 0, 5.9, 0, false, false));
    const curtain = mesh(new THREE.PlaneGeometry(9, 10.3), viasAdd(0xffd890, 0.1, viasFade()), 0, 5.1, 0, false, false); curtain.userData.noMerge = true; g.add(curtain);
    g.add(viasSprite(viasSign('Las cinco vías', '#ffd36a'), 4.6, 0.86, 0, 11.4, 0));
    const star = viasGlowSprite(0xfff0c0, 2.4); star.position.set(0, 10.5, 0); g.add(star);
    W.group.add(g); W.anim.push((t) => { curtain.material.opacity = 0.08 + Math.sin(t * 0.9) * 0.04; star.material.opacity = 0.8 + Math.sin(t * 1.7) * 0.15; });
    W.spots.push({ x: 0, z: z + 0.4, r: 2.4, verb: 'Ver', label: '▶ La puerta de las cinco vías · introducción animada', on: () => viasOk() && !W.zoneIn, act: () => viasOpen(0) }); }
  // ---------- cinco arcos de luz numerados sobre el camino
  ['I', 'II', 'III', 'IV', 'V'].forEach((num, i) => { const z = 17 - i * 10; if (W._near(0, z, -1)) return; const g = new THREE.Group(); g.position.set(0, 0, z);
    for (const sx of [-1, 1]) { g.add(mesh(new THREE.CylinderGeometry(0.2, 0.26, 4, 10), marble, sx * 3.3, 2, 0)); W.colliders.push({ t: 1, x: sx * 3.3, z, r: 0.32, h: 4 }); }
    g.add(mesh(new THREE.TorusGeometry(3.3, 0.13, 8, 32, Math.PI), glow(VIAS_COL[i + 1], 1.5), 0, 4, 0, false, false));
    g.add(viasSprite(viasSign(num, '#' + new THREE.Color(VIAS_COL[i + 1]).getHexString()), 1.6, 0.3, 0, 7.75, 0)); W.group.add(g); });
  // ---------- la montaña: rocas y cipreses a los lados, cumbres lejanas
  for (const sx of [-1, 1]) for (let z = 34; z > -46; z -= 4.2) { const x = sx * (25 + R() * 3); const s = 1.6 + R() * 2.4; const m = mesh(new THREE.DodecahedronGeometry(s, 0), R() < 0.5 ? rock : rockL, x, s * 0.4, z + R() * 2, false, true); m.rotation.set(R() * 3, R() * 3, R() * 3); m.scale.y = 0.8 + R() * 0.9; W.group.add(m); }
  for (const sx of [-1, 1]) for (let z = 30; z > -42; z -= 7) { const x = sx * (21 + R() * 1.6), zz = z + R() * 3; if (W._near(x, zz, 1.5)) continue; const c = cypress(5 + R() * 3); c.position.set(x, 0, zz); W.group.add(c); W.colliders.push({ t: 1, x, z: zz, r: 0.6, h: 6 }); }
  { const far = farStd(W, 0x3a3050, 0.25), snow = farStd(W, 0xffe0b0, 0.35);
    for (let k = 0; k < 12; k++) { const a = -Math.PI * 0.95 + (k / 11) * Math.PI * 0.9 - Math.PI * 0.025; const d = 190 + R() * 60; const h = 40 + R() * 50; const x = Math.cos(a) * d, z = Math.sin(a) * d * 0.8 - 30;
      W.group.add(mesh(new THREE.ConeGeometry(h * 0.9, h, 6), far, x, h / 2 - 6, z, false, false)); W.group.add(mesh(new THREE.ConeGeometry(h * 0.22, h * 0.25, 6), snow, x, h - 6 - h * 0.11, z, false, false)); }
    W.group.add(mesh(new THREE.ConeGeometry(110, 150, 7), farStd(W, 0x2e2644, 0.2), 0, 60, -260, false, false)); W.group.add(mesh(new THREE.ConeGeometry(26, 36, 7), farStd(W, 0xffd8a0, 0.3), 0, 117, -260, false, false)); }
  // ---------- el templo de luz del Ser, al fondo
  const TZ = -62, CORE = new THREE.Vector3(0, 8.2, TZ);
  { const g = new THREE.Group(); g.position.set(0, 0, TZ);
    [[11, 0.8], [9.6, 1.6], [8.4, 2.4]].forEach(([r, y]) => g.add(mesh(new THREE.CylinderGeometry(r, r + 0.4, 0.8, 32), marble, 0, y - 0.4, 0, false, true)));
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.add(mesh(new THREE.CylinderGeometry(0.42, 0.5, 8, 12), marble, Math.cos(a) * 7, 6.4, Math.sin(a) * 7, false, false)); }
    g.add(mesh(new THREE.CylinderGeometry(7.8, 7.8, 0.9, 32, 1, true), gold, 0, 10.8, 0, false, false));
    const dome = mesh(new THREE.SphereGeometry(7.4, 32, 12, 0, TAU, 0, Math.PI / 2), viasAdd(0xffd890, 0.16), 0, 11.2, 0, false, false); dome.userData.noMerge = true; g.add(dome);
    const core = mesh(new THREE.SphereGeometry(1.6, 24, 16), glow(0xfff8e8, 3.4), 0, 8.2, 0, false, false); g.add(core); const ch = viasGlowSprite(0xffe6a0, 16); ch.position.y = 8.2; g.add(ch);
    const rings = [0, 1, 2].map((i) => { const r = mesh(new THREE.TorusGeometry(2.6 + i * 0.9, 0.06, 6, 64), glow(0xffd36a, 2.2), 0, 8.2, 0, false, false); r.rotation.x = 0.6 + i * 0.7; g.add(r); return r; });
    const beam = mesh(new THREE.CylinderGeometry(1.1, 2.4, 110, 20, 1, true), viasAdd(0xffe0a0, 0.24, viasFade()), 0, 63, 0, false, false); beam.userData.noMerge = true; g.add(beam);
    g.add(viasSprite(viasSign('El templo del Ser', '#ffd36a'), 7, 1.3, 0, 21, 0));
    W.group.add(g);
    W.anim.push((t) => { rings.forEach((r, i) => { r.rotation.y = t * (0.12 + i * 0.07); r.rotation.z = Math.sin(t * 0.2 + i) * 0.3; }); ch.material.opacity = 0.75 + Math.sin(t * 0.7) * 0.15; beam.material.opacity = 0.2 + Math.sin(t * 0.5) * 0.05; }); }
  // ---------- cinco hilos de luz, uno desde cada santuario, que llegan al mismo templo
  { const sp = stationPositions(5); const up = new THREE.Vector3(0, 1, 0); const motes = [];
    sp.forEach(([sx0, sz0], i) => { const side = Math.sign(sx0) || 1; const a = new THREE.Vector3(sx0 + side * 4.2, 6.6, sz0 - 0.6); const d = CORE.clone().sub(a); const L = d.length();
      const m = mesh(new THREE.CylinderGeometry(0.035, 0.035, L, 5, 1, true), viasAdd(VIAS_COL[i + 1], 0.32), 0, 0, 0, false, false); m.position.copy(a).addScaledVector(d, 0.5); m.quaternion.setFromUnitVectors(up, d.clone().normalize()); m.userData.noMerge = true; W.group.add(m);
      const s = viasGlowSprite(VIAS_COL[i + 1], 0.9); W.group.add(s); motes.push([s, a, d, m, i + 1]); });
    W.anim.push((t) => { for (const [s, a, d, m, k] of motes) { const p = (t * 0.07 + k * 0.2) % 1; s.position.copy(a).addScaledVector(d, p); const seen = W.viasSeen && W.viasSeen.has(k); m.material.opacity = seen ? 0.6 : 0.28; } }); }
  // ---------- el mirador del templo, junto al maestro (k = 6)
  { const x = 7.2, z = -27.2; if (!W._near(x, z, -2)) { const g = new THREE.Group(); g.position.set(x, 0, z);
      g.add(mesh(new THREE.CylinderGeometry(0.7, 0.85, 1.1, 8), marble, 0, 0.55, 0)); g.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.1, 8), gold, 0, 1.15, 0, false, false));
      for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 5), marble, Math.cos(a) * 0.45, 1.5, Math.sin(a) * 0.45, false, false)); }
      g.add(mesh(new THREE.SphereGeometry(0.5, 16, 8, 0, TAU, 0, Math.PI / 2), viasAdd(0xffd890, 0.35), 0, 1.8, 0, false, false));
      const c = mesh(new THREE.SphereGeometry(0.16, 12, 8), glow(0xfff8e8, 3.2), 0, 1.5, 0, false, false); g.add(c); const h = viasGlowSprite(0xffe6a0, 1.3); h.position.y = 1.55; g.add(h);
      g.add(viasSprite(viasSign('▶ La síntesis final', '#ffd36a'), 2.8, 0.52, 0, 2.75, 0)); W.group.add(g); W.colliders.push({ t: 1, x, z, r: 0.9, h: 1.5 });
      W.anim.push((t) => { h.material.opacity = 0.75 + Math.sin(t * 2) * 0.2; });
      W.spots.push({ x, z: z + 1.4, r: 1.9, verb: 'Ver', label: '▶ El templo del Ser · la síntesis animada', on: () => viasOk() && !W.zoneIn, act: () => viasOpen(6) }); } }
  // ---------- una flor de luz aquí y allá, y faroles flotantes a lo largo del camino
  { const petal = glow(0xffe0a0, 1.4), stem = std(0x3a6a3a);
    for (let i = 0; i < 26; i++) { const x = (R() < 0.5 ? -1 : 1) * (6 + R() * 13), z = -40 + R() * 72; if (W._near(x, z, 0.6)) continue; W.group.add(mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.4, 4), stem, x, 0.2, z, false, false)); W.group.add(mesh(new THREE.SphereGeometry(0.07, 6, 4), petal, x, 0.42, z, false, false)); } }
  { const lan = []; for (let i = 0; i < 10; i++) { const z = 30 - i * 7, x = (i % 2 ? 1 : -1) * 4.4; const s = viasGlowSprite(0xffd890, 0.9, 0.9); s.position.set(x, 3 + (i % 3) * 0.4, z); W.group.add(s);
      const m = mesh(new THREE.OctahedronGeometry(0.1, 0), glow(0xfff0c0, 2.6), x, s.position.y, z, false, false); m.userData.noMerge = true; W.group.add(m); lan.push([s, m, s.position.y, i]); }
    W.anim.push((t) => { for (const [s, m, y, i] of lan) { const yy = y + Math.sin(t * 0.8 + i) * 0.25; s.position.y = m.position.y = yy; m.rotation.y = t + i; } }); }
  // las vías ya vistas brillan más (si el teatro avisa al terminar una)
  W.viasMark = (k) => { if (k === undefined || k === null) return; W.viasSeen.add(+k); try { store.set('odisea-razon.vias-vistas', [...W.viasSeen]); } catch (e) { /* nada */ } };
};

// ---------- conversación: «▶ Ver la vía animada» con cada sabio y con el guía
{
  const inVias = () => !!(ERAS[G.eraIdx] && ERAS[G.eraIdx].id === 'vias');
  const o0 = Talk.options;
  Talk.options = function () {
    o0.call(this);
    try {
      if (this.npc || !this.data || !inVias() || !viasOk()) return; const k = VIAS_K[this.data.id]; if (!k) return;
      const box = document.getElementById('tk-ops'); if (!box || box.querySelector('.vias-op')) return;
      const b = document.createElement('button'); b.className = 'tk-op vias-op'; b.textContent = k === 6 ? '▶ Ver la síntesis animada' : '▶ Ver la vía animada';
      b.addEventListener('click', () => { Audio.click(); this.close(); viasOpen(k); });
      box.insertBefore(b, box.children[1] || null);
    } catch (e) { /* nada */ }
  };
  const n0 = Talk.npcOptions;
  if (n0) Talk.npcOptions = function () {
    const r = n0.apply(this, arguments);
    try {
      const n = this.npc && this.npc.npc; if (!n || !inVias() || !viasOk() || !/^guia/.test(n.id)) return r;
      const box = document.getElementById('tk-ops'); if (!box || box.querySelector('.vias-op')) return r;
      const b = document.createElement('button'); b.className = 'tk-op vias-op quest'; b.textContent = '▶ La puerta de las cinco vías';
      b.addEventListener('click', () => { Audio.click(); this.close(); viasOpen(0); });
      box.insertBefore(b, box.firstChild);
    } catch (e) { /* nada */ }
    return r;
  };
  // al llegar, una pista
  const e0 = enterEra;
  enterEra = function () { const was = G.state; e0.apply(this, arguments); if (was === 'intro' && inVias() && viasOk()) setTimeout(() => { try { toast('▶ Cruza la gran puerta para ver la introducción animada de las cinco vías.'); } catch (e) { /* nada */ } }, 2600); };
  // cuando el teatro termina una vía, su santuario y su hilo de luz brillan más
  const mark = (ev) => { try { const d = ev && ev.detail; const k = d && typeof d === 'object' ? (d.k ?? d.via ?? d.i) : d; if (world && world.viasMark) world.viasMark(k); } catch (e) { /* nada */ } };
  window.addEventListener('vias-done', mark);
}

// ---------- imágenes: retratos que ya existen, y lo que falta pintado en un lienzo
const VIAS_P = { 'vias-aristoteles': 'aristoteles', 'vias-avicena': 'avicena', 'vias-maimonides': 'maimonides', 'vias-anselmo': 'anselmo', 'vias-tomas': 'tomas' };
const ViasArt = {
  _p: null, _e: null,
  // retrato de Juan Damasceno, a la manera de un icono: fondo de oro, nimbo, capucha y barba blanca
  damasceno() {
    if (this._p) return this._p; const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
    const bg = x.createLinearGradient(0, 0, 0, 512); bg.addColorStop(0, '#e8c46a'); bg.addColorStop(1, '#b8862e'); x.fillStyle = bg; x.fillRect(0, 0, 512, 512);
    x.strokeStyle = 'rgba(120,70,20,0.5)'; x.lineWidth = 10; x.strokeRect(14, 14, 484, 484);
    x.fillStyle = '#f4dc8e'; x.beginPath(); x.arc(256, 210, 132, 0, TAU); x.fill(); x.strokeStyle = '#8a5a1a'; x.lineWidth = 5; x.stroke();
    x.fillStyle = '#2e2430'; x.beginPath(); x.moveTo(70, 512); x.quadraticCurveTo(90, 320, 256, 300); x.quadraticCurveTo(422, 320, 442, 512); x.fill();
    x.fillStyle = '#5a3a22'; x.beginPath(); x.moveTo(256, 300); x.lineTo(226, 512); x.lineTo(286, 512); x.fill();
    x.fillStyle = '#2a2026'; x.beginPath(); x.ellipse(256, 196, 92, 108, 0, Math.PI * 0.95, Math.PI * 2.05); x.fill();
    x.fillStyle = '#c89870'; x.beginPath(); x.ellipse(256, 214, 58, 72, 0, 0, TAU); x.fill();
    x.fillStyle = '#e8e4dc'; x.beginPath(); x.moveTo(204, 236); x.quadraticCurveTo(256, 360, 308, 236); x.quadraticCurveTo(256, 268, 204, 236); x.fill();
    x.strokeStyle = '#3a2416'; x.lineWidth = 4; x.beginPath(); x.moveTo(226, 204); x.lineTo(246, 204); x.moveTo(266, 204); x.lineTo(286, 204); x.stroke();
    x.beginPath(); x.moveTo(256, 210); x.lineTo(250, 238); x.lineTo(260, 240); x.stroke();
    x.fillStyle = '#efe4c8'; x.save(); x.translate(330, 400); x.rotate(-0.25); x.fillRect(-14, -70, 28, 140); x.restore();
    x.fillStyle = '#7a1e1e'; x.font = '600 30px Georgia, serif'; x.textAlign = 'center'; x.fillText('Ο ΑΓΙΟΣ', 92, 110); x.fillText('ΙΩΑΝΝΗΣ', 420, 110); x.font = '600 26px Georgia, serif'; x.fillText('Ο ΔΑΜΑΣΚΗΝΟΣ', 420, 146);
    return (this._p = c.toDataURL('image/jpeg', 0.88));
  },
  // ilustración de la época: la montaña de noche, el camino con sus cinco luces y el templo en la cumbre
  era() {
    if (this._e) return this._e; const W = 1280, H = 720; const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const R = mulberry32(41);
    const sky = x.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#0a0a2a'); sky.addColorStop(0.45, '#3a2a5a'); sky.addColorStop(0.72, '#e8985a'); sky.addColorStop(1, '#ffd890'); x.fillStyle = sky; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 420; i++) { const y = R() * H * 0.6; x.fillStyle = `rgba(255,${230 + R() * 25},${200 + R() * 55},${(1 - y / (H * 0.6)) * (0.4 + R() * 0.6)})`; const s = R() < 0.08 ? 2.4 : 1.2; x.fillRect(R() * W, y, s, s); }
    const glowAt = (px, py, r, col) => { const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.beginPath(); x.arc(px, py, r, 0, TAU); x.fill(); };
    x.fillStyle = '#2a2140'; x.beginPath(); x.moveTo(0, H); x.lineTo(0, 560); x.lineTo(240, 470); x.lineTo(420, 520); x.lineTo(640, 230); x.lineTo(860, 520); x.lineTo(1040, 460); x.lineTo(W, 540); x.lineTo(W, H); x.fill();
    x.fillStyle = '#3a2e52'; x.beginPath(); x.moveTo(140, H); x.lineTo(640, 250); x.lineTo(1140, H); x.fill();
    glowAt(640, 205, 260, 'rgba(255,236,190,0.75)');
    x.fillStyle = '#fff4dc'; for (let i = -3; i <= 3; i++) x.fillRect(640 + i * 16 - 3, 190, 6, 44); x.beginPath(); x.arc(640, 190, 60, Math.PI, 0); x.fill(); x.fillRect(570, 232, 140, 8);
    x.strokeStyle = 'rgba(255,214,120,0.7)'; x.lineWidth = 6; x.beginPath(); const P = [[640, 700], [520, 610], [740, 520], [560, 430], [720, 350], [600, 290], [640, 245]]; P.forEach(([px, py], i) => (i ? x.lineTo(px, py) : x.moveTo(px, py))); x.stroke();
    ['#ffc860', '#ffe6a0', '#ffb4c8', '#fff0c8', '#c8f0a0'].forEach((col, i) => { const [px, py] = P[i + 1]; glowAt(px, py, 46, col); x.fillStyle = '#fffaf0'; x.beginPath(); x.arc(px, py, 7, 0, TAU); x.fill(); });
    x.fillStyle = 'rgba(255,240,200,0.18)'; x.beginPath(); x.moveTo(610, 0); x.lineTo(670, 0); x.lineTo(700, 200); x.lineTo(580, 200); x.fill();
    return (this._e = c.toDataURL('image/jpeg', 0.86));
  },
};
{
  for (const [a, b] of Object.entries(VIAS_P)) if (typeof SPRITES !== 'undefined' && SPRITES['p-' + b]) SPRITES['p-' + a] = SPRITES['p-' + b];
  const p0 = ART.portrait.bind(ART), e0 = ART.era.bind(ART);
  ART.portrait = (id) => (id === 'vias-damasceno' ? ViasArt.damasceno() : p0(VIAS_P[id] || id));
  ART.era = (i) => (i === VIAS_IDX && VIAS_IDX >= 0 ? ViasArt.era() : e0(i));
  if (typeof Share !== 'undefined' && Share.portrait) { const s0 = Share.portrait.bind(Share); Share.portrait = (id) => (id === 'vias-damasceno' ? Share.img(ViasArt.damasceno()) : s0(VIAS_P[id] || id)); }
  if (typeof Lesson !== 'undefined' && Lesson.art) { const a0 = Lesson.art.bind(Lesson); Lesson.art = (id) => a0(VIAS_P[id] || id); }
  // este mundo no tiene horizonte, suelo, muros ni telas pintadas: no se piden (evita errores 404)
  const skip = (idx) => idx === VIAS_IDX && VIAS_IDX >= 0;
  const h0 = addHorizon, g0 = paintGround, w0 = paintWalls, f0 = dressFabrics;
  addHorizon = function (W, idx) { if (!skip(idx)) return h0(W, idx); };
  paintGround = function (W, idx) { if (!skip(idx)) return g0(W, idx); };
  paintWalls = function (W, idx) { if (!skip(idx)) return w0(W, idx); };
  dressFabrics = function (idx) { if (!skip(idx)) return f0(idx); };
}
if (location.hash === '#debug') window.__vias = { open: viasOpen, ok: viasOk, art: ViasArt, idx: VIAS_IDX, shrines: VIAS_SHRINES };

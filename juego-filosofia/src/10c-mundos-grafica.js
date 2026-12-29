// ============================================================================
//  LA GRÁFICA NUEVA EN TODOS LOS MUNDOS
//  Aplica las mejoras de 10b-atardecer.js a cada época con su propia hora, clima
//  y paisaje. Los Presocráticos usan su costa (10b); los demás, lo de aquí:
//   · las montañas de cono se convierten en cordilleras con roca, pasto y nieve
//   · afuera de cada plaza hay terreno de verdad, y en cinco mundos lago, río o mar
//   · las copas de bolas y conos pasan a tener hojas, agujas, flores o palmas
//   · el agua de fuentes y canales refleja el cielo
// ============================================================================
const G12_TINTA = { // colores de terreno: orilla o tierra suelta, pasto, pasto 2, roca
  seco: [[0.50, 0.38, 0.24], [0.27, 0.24, 0.09], [0.40, 0.32, 0.13], [0.34, 0.28, 0.22]],
  verde: [[0.34, 0.29, 0.18], [0.10, 0.17, 0.045], [0.19, 0.25, 0.07], [0.23, 0.22, 0.20]],
  andes: [[0.40, 0.33, 0.24], [0.16, 0.20, 0.07], [0.30, 0.29, 0.13], [0.25, 0.23, 0.23]],
  bosque: [[0.20, 0.17, 0.10], [0.045, 0.10, 0.035], [0.09, 0.15, 0.05], [0.16, 0.16, 0.15]],
  desierto: [[0.52, 0.35, 0.20], [0.42, 0.28, 0.155], [0.52, 0.365, 0.21], [0.33, 0.215, 0.135]],
  sabana: [[0.46, 0.24, 0.11], [0.42, 0.32, 0.11], [0.52, 0.41, 0.17], [0.34, 0.22, 0.15]],
  frio: [[0.22, 0.21, 0.19], [0.09, 0.12, 0.06], [0.16, 0.18, 0.10], [0.24, 0.26, 0.29]],
  noche: [[0.14, 0.15, 0.20], [0.08, 0.11, 0.12], [0.12, 0.15, 0.16], [0.16, 0.17, 0.23]],
  rojo: [[0.52, 0.27, 0.14], [0.40, 0.29, 0.10], [0.50, 0.37, 0.15], [0.44, 0.20, 0.11]],
};
// nub: nubes 0..1 · hor: cuánto se ve el horizonte pintado · capas: manchas del suelo · moj: charcos y piedra húmeda
// rel: relieve · arena: color del polvo del suelo · fuera: terreno (tinta, amp, alto, nieve) · pasto: matas · polvo, rayos, cine: fuerza
const G12_BASE = { nub: 0.8, hor: 1, capas: 0.35, moj: 0, rel: 1, arena: [0.46, 0.36, 0.25], polvo: 0.5, rayos: 1, cine: 0.85, neb: 0.62 };
const G12_M = {
  presocraticos: { nub: 1, polvo: 1, cine: 1 },
  sumer: { neb: 0.42, capas: 0.8, polvo: 1, arena: [0.60, 0.43, 0.26], fuera: { t: 'desierto', amp: 1.2, alto: 7 }, agua: { x0: -300, x1: 300, z0: -150, z1: -82, y: -0.9, clara: [0.24, 0.25, 0.17], honda: [0.07, 0.12, 0.11] } },
  atenas: { capas: 0.4, hor: 1, fuera: { t: 'seco', amp: 0.15, alto: 34, plano: 118 }, pasto: { col: [0xb89a52, 0x9a8a48, 0x808044], n: 500, dentro: 0 } },
  helenismo: { capas: 0.7, moj: 0.8, hor: 0.6, fuera: { t: 'seco', amp: 0.8, alto: 10 }, agua: { x0: -300, x1: 300, z0: -320, z1: -70, y: -0.8 }, pasto: { col: [0xb89a52, 0x9a8a48, 0x808044], n: 420, dentro: 1 } },
  medieval: { capas: 0.25, moj: 0.55, arena: [0.16, 0.14, 0.13], polvo: 0.15, rayos: 0, cine: 0.6, nub: 0 },
  renacimiento: { capas: 0.18, fuera: { t: 'verde', amp: 0.8, alto: 15 } },
  modernidad: { capas: 0.2, moj: 0.25, arena: [0.16, 0.12, 0.10], polvo: 0.15, nub: 0.5, cine: 0.7, fuera: { t: 'noche', amp: 0.8, alto: 14 } },
  xix: { capas: 0.45, moj: 0.7, arena: [0.24, 0.17, 0.14], fuera: { t: 'andes', amp: 0.6, alto: 12, nieve: 52 } },
  contemporanea: { capas: 0.3, moj: 1, arena: [0.12, 0.14, 0.18], polvo: 0.1, nub: 0.55, cine: 0.7 },
  latinoamerica: { capas: 0.3, arena: [0.50, 0.32, 0.20], fuera: { t: 'andes', amp: 0.7, alto: 14, nieve: 60 } },
  mexicas: { hor: 0.4, capas: 0.5, arena: [0.52, 0.40, 0.26], fuera: { t: 'verde', amp: 0.8, alto: 10, nieve: 58 }, agua: { x0: -300, x1: 300, z0: -170, z1: -74, y: -0.7, islas: 1 } },
  incas: { capas: 0.45, arena: [0.42, 0.36, 0.26], fuera: { t: 'andes', amp: 1, alto: 16, nieve: 78 }, pasto: { col: [0xa8a058, 0x8a9048, 0xb8a868], n: 360, dentro: 1 } },
  mapuche: { hor: 0, capas: 0.8, moj: 0.9, polvo: 0.4, arena: [0.20, 0.13, 0.08], fuera: { t: 'bosque', amp: 1, alto: 16, nieve: 46 }, agua: { x0: -300, x1: -36, z0: -175, z1: 70, y: -0.8 }, pasto: { col: [0x6a7a3a, 0x4a6a30, 0x8a8a48], n: 760, dentro: 1 } },
  china: { capas: 0.45, moj: 0.8, arena: [0.24, 0.21, 0.19], fuera: { t: 'bosque', amp: 0.9, alto: 12, neb: 1.0 }, neb: 1.0 },
  india: { capas: 0.55, arena: [0.52, 0.28, 0.16], polvo: 0.8, fuera: { t: 'seco', amp: 0.7, alto: 10 } },
  africa: { capas: 0.85, arena: [0.60, 0.29, 0.13], polvo: 1, fuera: { t: 'sabana', amp: 0.8, alto: 6, nieve: 48 }, pasto: { col: [0xc8a850, 0xb08a3a, 0xd8bc68], n: 760, dentro: 1 } },
  islam: { capas: 0.12, moj: 0.3, arena: [0.20, 0.19, 0.26], nub: 0.5, cine: 0.7, polvo: 0.3, fuera: { t: 'noche', amp: 0.8, alto: 9 } },
  poetas: { capas: 0.6, moj: 0.4, arena: [0.24, 0.20, 0.14], polvo: 0.25, fuera: { t: 'verde', amp: 1, alto: 14 }, pasto: { col: [0x6a8a4a, 0x86a058, 0x5a7a48], n: 760, dentro: 1 } },
  ciencia: { capas: 0.25, moj: 0.5, arena: [0.34, 0.34, 0.33], polvo: 0.2, fuera: { t: 'verde', amp: 0.7, alto: 13 } },
  japon: { capas: 0.15, arena: [0.72, 0.70, 0.66], polvo: 0.3, fuera: { t: 'bosque', amp: 1, alto: 26 } },
  vikingos: { capas: 0.7, moj: 0.8, arena: [0.17, 0.14, 0.11], polvo: 0.25, cine: 0.8, nub: 0.6, fuera: { t: 'frio', amp: 0.9, alto: 14, nieve: 17 }, agua: { x0: -300, x1: 300, z0: -120, z1: -70, y: -0.8, honda: [0.015, 0.04, 0.055] }, pasto: { col: [0x5a6a48, 0x6a7450, 0x4a5a40], n: 420, dentro: 1 } },
  persia: { neb: 0.5, capas: 0.15, arena: [0.62, 0.44, 0.26], polvo: 0.7, fuera: { t: 'desierto', amp: 1, alto: 12 } },
  ateos: { capas: 0.3, moj: 0.45, arena: [0.20, 0.22, 0.28], polvo: 0.15, nub: 0.5, cine: 0.7, fuera: { t: 'noche', amp: 0.8, alto: 14 } },
  teistas: { capas: 0.3, arena: [0.52, 0.36, 0.24], fuera: { t: 'seco', amp: 0.8, alto: 12 } },
  pensadoras: { capas: 0.1, arena: [0.60, 0.54, 0.52], polvo: 0.2, fuera: { t: 'verde', amp: 0.9, alto: 14 } },
  justicia: { capas: 0.22, arena: [0.60, 0.55, 0.46], polvo: 0.3, fuera: { t: 'seco', amp: 0.8, alto: 13 } },
  misticos: { capas: 0.6, moj: 0.7, arena: [0.24, 0.21, 0.19], neb: 1.0, fuera: { t: 'andes', amp: 1.2, alto: 20, nieve: 46 }, pasto: { col: [0x9a9468, 0x7a7a50, 0xb0a478], n: 420, dentro: 1 } },
  mente: { capas: 0.2, arena: [0.42, 0.30, 0.18], polvo: 0.15, fuera: { t: 'seco', amp: 0.8, alto: 13 } },
  tierra: { capas: 0.7, moj: 0.7, arena: [0.17, 0.13, 0.08], polvo: 0.15, neb: 0.95, fuera: { t: 'bosque', amp: 0.9, alto: 16 }, pasto: { col: [0x4a7a3a, 0x5c8a44, 0x3a6a34], n: 760, dentro: 1 } },
  numeros: { capas: 0.15, moj: 0.5, arena: [0.20, 0.16, 0.26], polvo: 0.15, cine: 0.6, nub: 0.6, fuera: { t: 'noche', amp: 0.7, alto: 15 } },
  belleza: { capas: 0.15, arena: [0.46, 0.33, 0.21], polvo: 0.2, fuera: { t: 'verde', amp: 0.9, alto: 15 } },
  pueblos: { capas: 0.7, arena: [0.52, 0.30, 0.15], polvo: 0.9, fuera: { t: 'rojo', amp: 0.8, alto: 6 }, pasto: { col: [0xc8a048, 0xa8843a, 0xd8b868], n: 760, dentro: 1 } },
  cuidado: { capas: 0.08, arena: [0.62, 0.66, 0.62], polvo: 0.1, fuera: { t: 'verde', amp: 0.8, alto: 13 } },
  falacias: { capas: 0.5, moj: 0.6, arena: [0.34, 0.22, 0.14], fuera: { t: 'seco', amp: 0.6, alto: 9 } },
  cosmos: { capas: 0.15, moj: 0.4, arena: [0.08, 0.10, 0.16], polvo: 0.1, nub: 0, cine: 0.6, fuera: { t: 'noche', amp: 0.6, alto: 16 } },
  biblia: { neb: 0.42, capas: 0.6, arena: [0.62, 0.48, 0.30], polvo: 1, nub: 0.6, fuera: { t: 'desierto', amp: 1, alto: 13 } },
  coran: { neb: 0.5, capas: 0.1, arena: [0.46, 0.30, 0.20], polvo: 0.3, nub: 0.65, fuera: { t: 'desierto', amp: 1, alto: 11 } },
  psicologia: { capas: 0, rel: 0.4, moj: 0.8, polvo: 0, cine: 0.25, nub: 0.75, rayos: 0.6 },
  etica: { capas: 0.15, arena: [0.62, 0.55, 0.43], polvo: 0.3, fuera: { t: 'verde', amp: 0.9, alto: 13 } },
  conceptos: { capas: 0.2, arena: [0.34, 0.20, 0.12], polvo: 0.15, nub: 0.7, fuera: { t: 'seco', amp: 0.9, alto: 14 } },
  vias: { capas: 0.3, moj: 0.4, arena: [0.34, 0.28, 0.30], polvo: 0.4, nub: 0.35, fuera: { t: 'noche', amp: 1, alto: 16, nieve: 74 } },
};
const g12Cfg = (idx) => Object.assign({}, G12_BASE, ERAS[idx] && G12_M[ERAS[idx].id]);
const g12Lum = (c) => c.r * 0.2126 + c.g * 0.7152 + c.b * 0.0722;
// el cielo sale de la hora de cada época: sol bajo = atardecer, sol alto = pleno día, estrellas y horizonte oscuro = noche
function g12Cielo(th, idx) {
  const c = g12Cfg(idx), e = new THREE.Vector3(...th.sunDir).normalize().y, dia = smooth01((e - 0.2) / 0.3), disco = th.sunDisk ? 1 : 0;
  const noche = th.stars ? 1 - smooth01((g12Lum(new THREE.Color(th.sky[1])) - 0.06) / 0.14) : 0;
  return { v: new THREE.Vector4(c.nub, disco * lerp(0.72, 0.08, dia) * (1 - noche), disco * (1 - noche), dia * (1 - noche)), noche };
}
// horizonte pintado: queda solo la franja de abajo, fundida con el cielo nuevo
function g12Horizonte(W) {
  const H = W.horizon, k = G12.costa ? 0 : W._g12hor; if (!k) { H.visible = false; return; }
  if (!W._g12horOk) { W._g12horOk = true; const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#000'); g.addColorStop(0.46, '#000'); const v = Math.round(255 * k), u = Math.round(v * 0.45); g.addColorStop(0.56, `rgb(${u},${u},${u})`); g.addColorStop(0.63, `rgb(${v},${v},${v})`); g.addColorStop(1, `rgb(${v},${v},${v})`); x.fillStyle = g; x.fillRect(0, 0, 4, 512);
    H.material.alphaMap = new THREE.CanvasTexture(c); H.material.needsUpdate = true; G12.junk.push(H.material.alphaMap); }
  H.material.color.setScalar(0.8 * (0.18 + 0.82 * G12.u.uDia.value));
}

// ---------------------------------------------------------------- después de construir cada mundo: cambiar conos, bolas y rocas
const G12_AGUA = new Set([0x4aa8c8, 0x1a3a6a, 0x2a7a9a, 0x3a7a8a, 0x3a8aaa, 0x3aa8c0, 0x4a9ab8, 0x4a9ab0, 0x3a8ab0, 0x3a7aa8, 0x3a6a7a]);
const _farStd = farStd; farStd = function () { const m = _farStd.apply(this, arguments); m.userData.g12far = true; return m; };
const g12Radio = (o) => { const e = o.matrixWorld.elements; return Math.hypot(e[0], e[1], e[2]); };
function g12Remodel(W, ya) { // ya: segunda vuelta, con lo que se agrega después (jardines, puntos de interés)
  const id = ERAS[W.idx].id, quitar = [], hsl = {}, box = new THREE.Box3(); W._g12cimas = W._g12cimas || []; W._g12hojas = W._g12hojas || [];
  const skip = new Set(W.zoneGroups || []); if (ya) { (sages || []).concat(citizens || []).forEach((s) => s.group && skip.add(s.group)); if (W._g12fuera) skip.add(W._g12fuera); }
  W.group.updateMatrixWorld(true);
  const ver = (o) => {
    if (skip.has(o)) return; for (const h of o.children.slice()) ver(h);
    if (!o.isMesh || Array.isArray(o.material) || o.userData.g12) return; const m = o.material, g = o.geometry, p = g.parameters || {}; if (!m || !m.color) return;
    if (!ya && m.isMeshStandardMaterial && G12_AGUA.has(m.color.getHex()) && g12Has(7)) { m.userData.g12agua = true; return; }
    if (!m.isMeshStandardMaterial || m.metalness > 0.4 || m.transparent) return; m.color.getHSL(hsl); const e = o.matrixWorld.elements, esc = g12Radio(o);
    // montañas
    if (g12Has(1) && W._g12cfg.fuera && g.type === 'ConeGeometry' && p.radialSegments >= 6 && (m.userData.g12far || p.radius >= 60 || (id === 'misticos' && p.radius >= 14))) {
      if (p.radius < 12 || (hsl.l > 0.72 && p.radius < 32) || (id === 'vias' && p.radius < 28)) { quitar.push(o); return; } // la punta nevada la pone el terreno
      box.setFromObject(o); W._g12cimas.push({ x: e[12], z: e[14], y: box.min.y, h: box.max.y - box.min.y, w: Math.max((box.max.x - box.min.x) / 2, Math.abs(e[12]) < 70 && e[14] > -80 ? 0 : (box.max.y - box.min.y) * (id === 'incas' ? 0.55 : 0.8)), d: (box.max.z - box.min.z) / 2, liso: p.radius >= 60 }); quitar.push(o); return;
    }
    if (g12Has(1) && id === 'africa' && g.type === 'CylinderGeometry' && p.radiusBottom === 30 && p.radiusTop === 15) { quitar.push(o); return; }
    if (g12Has(1) && id === 'china' && m.userData.g12far) { if (g.type === 'CylinderGeometry') { box.setFromObject(o); (W._g12karst = W._g12karst || []).push([e[12], e[14], (box.max.x - box.min.x) / 2, box.max.y]); } if (g.type === 'CylinderGeometry' || g.type === 'SphereGeometry') quitar.push(o); return; }
    if (g12Has(1) && id === 'atenas' && m.color.getHex() === 0x8e8a5e) { quitar.push(o); return; }
    // rocas
    if (g12Has(2) && g.type === 'DodecahedronGeometry' && id !== 'numeros' && p.radius >= 0.3 && p.radius < 8) { const R = p.radius; o.geometry = g12RocaGeo(R > 1.2 ? 1 : 0, R); return; }
    if (!g12Has(8)) return;
    // copas
    const verde = hsl.h > 0.17 && hsl.h < 0.47 && hsl.s > 0.1;
    if (g.type === 'IcosahedronGeometry' && p.detail <= 1 && id !== 'numeros' && id !== 'psicologia') {
      if (o.isInstancedMesh) { if (p.radius === 1 && p.detail === 1) { W._g12hojas.push({ o, inst: true, r: 0.9, t: 'hoja' }); } return; }
      if (hsl.s < 0.12 || p.radius * esc < 0.32) return; W._g12hojas.push({ o, r: p.radius * esc, t: verde ? 'hoja' : hsl.h > 0.05 && hsl.h < 0.17 ? 'hoja' : hsl.h <= 0.05 && hsl.s > 0.45 && hsl.l < 0.55 ? 'hoja' : 'flor' }); return;
    }
    if (verde && hsl.h < 0.42 && ((id === 'africa' && g.type === 'CylinderGeometry' && p.radiusTop === 2.6) || (id === 'coran' && g.type === 'SphereGeometry' && p.radius >= 0.5 && p.radius < 2 && p.thetaLength > 3))) { W._g12hojas.push({ o, r: (p.radius || 1.9) * esc, t: 'hoja' }); return; }
    if (id === 'vikingos' && g.type === 'ConeGeometry' && hsl.l > 0.8 && p.radius < 1) { W._g12hojas.push({ o, t: 'aguja', r: 0.8 }); return; } // puntas nevadas
    if (g.type === 'ConeGeometry' && verde && p.radius * esc >= 0.3) {
      if (p.radialSegments === 4 && p.height > 2 && p.radius < 0.6) W._g12hojas.push({ o, t: 'palma', L: p.height * esc });
      else if (p.radialSegments >= 5) W._g12hojas.push({ o, t: 'aguja', r: p.radius * esc, alto: p.height > p.radius * 3.2, disco: p.height * Math.hypot(e[4], e[5], e[6]) < p.radius * esc * 0.6 });
    }
  };
  for (const c of W.group.children.slice()) ver(c);
  for (const o of quitar) if (o.parent) o.parent.remove(o);
}
{
  ERA_BUILDERS.forEach((f, i) => { if (!f || (ERAS[i] && ERAS[i].id === 'presocraticos')) return; ERA_BUILDERS[i] = function (W) { const r = f.apply(this, arguments); if (G12.building === W) try { W._g12cfg = g12Cfg(i); g12Remodel(W, false); g12Hojas(W); } catch (e) { console.warn('g12', e); } return r; }; });
}
function g12RocaGeo(det, R) {
  const k = 'r' + det + '|' + R.toFixed(1); G12.rocas = G12.rocas || {}; if (G12.rocas[k]) return G12.rocas[k]; g12NoiseTex();
  const g = new THREE.IcosahedronGeometry(1, g12Hi() ? 3 : 2 + det * 0), p = g.attributes.position, v = new THREE.Vector3(), s = R * 0.37;
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const n = g12N(v.x * 0.16 + s + v.y * 0.05, v.z * 0.16 + s) * 0.55 + g12N(v.x * 0.5 + s, v.y * 0.5 + v.z * 0.3) * 0.3, cor = Math.max(0, Math.abs(v.x * 0.8 + v.y * 0.5) - 0.62) + Math.max(0, Math.abs(v.z * 0.7 - v.y * 0.6) - 0.6) + Math.max(0, Math.abs(v.x * 0.5 - v.z * 0.75) - 0.66); v.multiplyScalar(R * (0.80 + n * 0.5 - cor * 0.85 + 0.14 * g12Ridge(v.x * 0.35 + 0.3, v.z * 0.35 + v.y * 0.3))); p.setXYZ(i, v.x, v.y, v.z); }
  g.computeVertexNormals(); return (G12.rocas[k] = g);
}

// ---------------------------------------------------------------- 8 · hojas, agujas, flores y palmas
function g12HojaTex(t) {
  return cachedTex('g12' + t, () => {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = mulberry32(t.length * 7 + 3), gris = (a) => { const v = Math.round(a * 255); return `rgb(${v},${v},${v})`; };
    const hoja = (px, py, an, L, w, col) => { x.save(); x.translate(px, py); x.rotate(an); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(L * 0.25, -w * 1.2, L * 0.7, -w, L, 0); x.bezierCurveTo(L * 0.7, w, L * 0.25, w * 1.2, 0, 0); x.fill(); x.strokeStyle = 'rgba(255,255,255,0.30)'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(2, 0); x.lineTo(L * 0.92, 0); x.stroke(); x.restore(); };
    if (t === 'hoja') { for (let k = 0; k < 46; k++) { const a = r() * TAU, R = Math.sqrt(r()) * 84, px = S / 2 + Math.cos(a) * R, py = S / 2 + Math.sin(a) * R; hoja(px, py, a + (r() - 0.5) * 1.8, 34 + r() * 16, 10 + r() * 5, gris(0.62 + r() * 0.36)); } }
    else if (t === 'flor') { for (let k = 0; k < 44; k++) { const a = r() * TAU, R = Math.sqrt(r()) * 96, px = S / 2 + Math.cos(a) * R, py = S / 2 + Math.sin(a) * R, q = 9 + r() * 7, a0 = r() * TAU; x.fillStyle = gris(0.80 + r() * 0.2); for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(px + Math.cos(a0 + (i * TAU) / 5) * q * 0.7, py + Math.sin(a0 + (i * TAU) / 5) * q * 0.7, q * 0.62, q * 0.45, a0 + (i * TAU) / 5, 0, TAU); x.fill(); } x.fillStyle = gris(0.55); x.beginPath(); x.arc(px, py, q * 0.22, 0, TAU); x.fill(); } }
    else if (t === 'aguja') { // ramas de conífera: agujas a ambos lados
      for (let b = 0; b < 7; b++) { const a0 = -Math.PI / 2 + (b - 3) * 0.36, L = 150 + r() * 60 - Math.abs(b - 3) * 10, ox = S / 2, oy = S * 0.96; x.strokeStyle = gris(0.4); x.lineWidth = 3; x.beginPath(); x.moveTo(ox, oy); x.lineTo(ox + Math.cos(a0) * L, oy + Math.sin(a0) * L); x.stroke();
        for (let k = 0; k < 30; k++) { const q = 0.12 + (k / 30) * 0.9, px = ox + Math.cos(a0) * L * q, py = oy + Math.sin(a0) * L * q; for (const e of [-1, 1]) { const an = a0 + e * (0.7 - q * 0.25), l = 30 * (1.1 - q * 0.5) * (0.8 + r() * 0.4); x.strokeStyle = gris(0.55 + r() * 0.45); x.lineWidth = 3.4; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(an) * l, py + Math.sin(an) * l); x.stroke(); } } } }
    else { // palma: nervio central (a lo alto de la imagen) y foliolos
      x.strokeStyle = gris(0.7); x.lineWidth = 7; x.beginPath(); x.moveTo(S / 2, S); x.lineTo(S / 2, 6); x.stroke();
      for (let k = 0; k < 34; k++) { const q = k / 33, py = S - 10 - q * (S - 24), l = (S / 2 - 8) * Math.sin(Math.min(1, q * 1.6 + 0.22) * Math.PI * 0.5) * (1 - Math.pow(q, 3) * 0.75); for (const e of [-1, 1]) hoja(S / 2, py, -Math.PI / 2 + e * (1.05 - q * 0.5), l, 5.2, gris(0.6 + r() * 0.4)); } }
    const im = x.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) d[i] = d[i + 1] = d[i + 2] = 175; x.putImageData(im, 0, 0);
    const T = new THREE.CanvasTexture(c); T.colorSpace = THREE.SRGBColorSpace; T.anisotropy = 4; return T;
  });
}
function g12Hojas(W) {
  const L = W._g12hojas; W._g12hojas = []; if (!L.length) return; g12Uniforms(); const hi = g12Hi(), r = mulberry32(300 + W.idx), tope = (hi ? 9000 : 4600) - (W._g12nh || 0);
  const A = { hoja: [20, 13], flor: [24, 16], aguja: [30, 17], palma: [1, 1] }, area = (q) => (q.t === 'aguja' ? 1 : 1), v = new THREE.Vector3(), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler(), col = new THREE.Color(), ce = new THREE.Vector3(), M = new THREE.Matrix4(), I4 = new THREE.Matrix4();
  // cuántas ramitas por copa: más en las grandes, y todas se achican si el mundo tiene demasiadas
  const cu = (h) => h.t === 'palma' ? 1 : (A[h.t][hi ? 0 : 1] * clamp(Math.pow(h.r, h.r > 2 ? 0.75 : 0.5), 0.45, h.t === 'aguja' ? 8 : 3)) * (h.alto ? 2.1 : 1) * (h.inst ? h.o.count * 0.55 : 1);
  let tot = 0; for (const h of L) tot += cu(h) * area(h); const f = Math.min(1, Math.max(400, tope) / tot), B = {}, osc = new Map(); W._g12nh = (W._g12nh || 0) + Math.min(tot, tope);
  const quad = (S, p, qn, s, sy, nn, lz, k) => { for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(i * s, j * sy, 0).applyQuaternion(qn); S.P.push(p.x + v.x, p.y + v.y, p.z + v.z); S.N.push(nn.x, nn.y, nn.z); S.T.push((i + 1) / 2, (j + 1) / 2); S.C.push(k.r * lz, k.g * lz, k.b * lz); } };
  const copa = (h, geo, mw, k0, R, N) => { // reparte ramitas sobre la superficie de la forma original
    const S = B[h.t] || (B[h.t] = { P: [], N: [], T: [], C: [] }), p = geo.attributes.position, ix = geo.index, nt = (ix ? ix.count : p.count) / 3; ce.setFromMatrixPosition(mw); const ar = []; let s = 0;
    const tri = (i) => { const g = (w) => (ix ? ix.getX(i * 3 + w) : i * 3 + w); a.fromBufferAttribute(p, g(0)).applyMatrix4(mw); b.fromBufferAttribute(p, g(1)).applyMatrix4(mw); c.fromBufferAttribute(p, g(2)).applyMatrix4(mw); };
    for (let i = 0; i < nt; i++) { tri(i); s += b.sub(a).cross(c.sub(a)).length() / 2; ar.push(s); }
    const tam = Math.sqrt(s / N) * (h.alto ? 0.74 : h.disco ? 0.8 : h.t === 'aguja' ? 0.92 : 0.78), P = new THREE.Vector3(), nn = new THREE.Vector3(), up = new THREE.Vector3();
    for (let i = 0; i < N; i++) { const z = r() * s; let t = 0; while (t < nt - 1 && ar[t] < z) t++; tri(t); let u = r(), w = r(); if (u + w > 1) { u = 1 - u; w = 1 - w; } P.copy(a).addScaledVector(n.copy(b).sub(a), u).addScaledVector(n.copy(c).sub(a), w); n.copy(b).sub(a).cross(c.sub(a)).normalize(); nn.copy(P).sub(ce); if (n.dot(nn) < 0) n.negate(); nn.normalize().lerp(n, 0.35); nn.y += 0.12; nn.normalize();
      const ta = tam * (0.8 + r() * 0.45), lz = (0.66 + r() * 0.5) * lerp(0.7, 1.1, clamp(nn.y * 0.5 + 0.5, 0, 1));
      if (h.t === 'aguja') { if (h.disco) up.set(P.x - ce.x, 0.02 + r() * 0.16, P.z - ce.z).normalize(); else up.set(n.x * (h.alto ? 0.6 : 1), h.alto ? 1.5 : -0.12 + r() * 0.3, n.z * (h.alto ? 0.6 : 1)).normalize(); if (h.disco) up.multiplyScalar(1 / Math.hypot(up.x, up.y, up.z)), n.copy(up); const fx = new THREE.Vector3(n.z, 0, -n.x).normalize(); if (!fx.lengthSq()) fx.set(1, 0, 0); fx.applyAxisAngle(up, h.disco ? (r() - 0.5) * 0.5 : (r() - 0.5) * 1.3); M.makeBasis(fx, up, new THREE.Vector3().crossVectors(fx, up)); q.setFromRotationMatrix(M); P.addScaledVector(up, h.disco ? -ta * 0.35 : ta * 0.1); if (h.alto) { const w = ta * 0.62; quad(S, P, q, w, ta, nn, lz, k0); continue; } }
      else { e.set((r() - 0.5) * 2.4, r() * TAU, (r() - 0.5) * 2.4); q.setFromEuler(e); P.addScaledVector(nn, -ta * 0.12); }
      quad(S, P, q, ta, ta, nn, lz, k0); } };
  for (const h of L) { const o = h.o; o.updateMatrixWorld(true); const N = Math.max(3, Math.round(cu(h) * f));
    if (h.t === 'palma') { // hoja de palma arqueada en vez del cono
      const S = B.palma || (B.palma = { P: [], N: [], T: [], C: [] }), mw = o.matrixWorld; col.copy(o.material.color); const seg = 4, L2 = h.L, w = h.L * 0.2, pts = [];
      ce.setFromMatrixPosition(o.parent.matrixWorld); a.set(0, -L2 / 2, 0).applyMatrix4(mw); b.set(0, L2 / 2, 0).applyMatrix4(mw); if (Math.hypot(a.x - ce.x, a.z - ce.z) > Math.hypot(b.x - ce.x, b.z - ce.z)) { c.copy(a); a.copy(b); b.copy(c); } const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, y0 = a.y, sx = -dz / l, sz = dx / l, ex = L2 * (0.9 + r() * 0.3), alz = 0.35 + r() * 0.35;
      a.set(ce.x, 0, ce.z); for (let i = 0; i <= seg; i++) { const t = i / seg, y = Math.max(y0, b.y) + (alz * t - 1.05 * t * t) * ex * 0.75, dd = ex * (t - 0.18 * t * t * t); pts.push([a.x + (dx / l) * dd, y, a.z + (dz / l) * dd]); }
      for (let i = 0; i < seg; i++) for (const [j, s] of [[i, -1], [i, 1], [i + 1, 1], [i, -1], [i + 1, 1], [i + 1, -1]]) { const P = pts[j], caida = -0.14 * w; S.P.push(P[0] + sx * w * s, P[1] + caida, P[2] + sz * w * s); S.N.push(sx * s * 0.25 + (dx / l) * 0.3, 0.9, sz * s * 0.25 + (dz / l) * 0.3); S.T.push((s + 1) / 2, j / seg); const lz = 0.8 + 0.3 * (j / seg); S.C.push(col.r * lz * 1.5, col.g * lz * 1.35, col.b * lz); }
      o.visible = false; if (o.parent) o.scale.setScalar(0.0001); continue; }
    if (h.inst) { const g = o.geometry, k = new THREE.Color(), por = Math.max(4, Math.round(N / o.count)); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, I4); I4.premultiply(o.matrixWorld); if (o.instanceColor) o.getColorAt(i, k); else k.copy(o.material.color); copa(h, g, I4, k, 1, por); } o.geometry = g.clone().scale(0.72, 0.72, 0.72); o.material = o.material.clone(); o.material.color.multiplyScalar(0.42); o.userData.g12 = 1; continue; }
    col.copy(o.material.color); if (h.t === 'aguja') col.multiplyScalar(1.25); copa(h, o.geometry, o.matrixWorld, col, h.r, N);
    // adentro queda la forma original, más chica y oscura, para que la copa no se vea hueca
    const hx = o.material.color.getHex(); if (!osc.has(hx)) { const m = o.material.clone(); m.color.multiplyScalar(h.t === 'flor' ? 0.72 : 0.34); m.userData = { g12: 'copa' }; osc.set(hx, m); } o.material = osc.get(hx); o.scale.multiplyScalar(h.alto || h.disco ? 0.9 : h.t === 'aguja' ? 0.8 : 0.72); o.userData.g12 = 1; }
  for (const t in B) { const S = B[t]; if (!S.P.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(S.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(S.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(S.T, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(S.C, 3));
    const mt = (W._g12mh = W._g12mh || {}); if (!mt[t]) { const m = new THREE.MeshLambertMaterial({ color: 0xffffff, map: g12HojaTex(t), alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true }); m.userData.realFor = m.map.uuid; mt[t] = g12Translucent(m, { k: t === 'aguja' ? 0.35 : t === 'flor' ? 0.55 : 0.62, min: 0.2, flor: t === 'flor' }); }
    const m = new THREE.Mesh(g, mt[t]); m.userData.noMerge = true; m.userData.g12 = 1; m.castShadow = hi || t === 'palma'; m.receiveShadow = hi; m.name = 'g12' + t; W.group.add(m); }
}

// ---------------------------------------------------------------- 1 · terreno de cada época
function g12Altura(W) { // devuelve la altura del terreno en (x, z)
  const F = W._g12cfg.fuera, A = W._g12cfg.agua, P = W._g12cimas || [], pl = F.plano || 46, ax = F.ax, z0 = -64.5, sd = W.idx * 0.37;
  return (x, z) => {
    const dx = Math.max(Math.abs(x) - ax, 0), dz = z < z0 ? z0 - z : z > 37.6 ? z - 37.6 : 0, d = Math.hypot(dx, dz);
    const g = g12Fbm(x * 0.03 + sd, z * 0.03), f = g12Fbm(x * 0.0075 + sd, z * 0.0075 + 0.4), n1 = g12Ridge(x * 0.0055 + sd, z * 0.0055), n2 = g12Ridge(x * 0.015, z * 0.015 + sd), n3 = g12N(x * 0.035 + sd, z * 0.035);
    let h = -0.1 + smooth01((d - 1) / 9) * (g - 0.42) * F.amp * 1.7 + smooth01((d - pl) / 70) * F.alto * (0.25 + 1.5 * f * n1);
    if (A && x > A.x0 && x < A.x1) { const s = 10 * (g12N(x * 0.013 + sd, 0.3) - 0.5) + 5 * (g12N(x * 0.05, z * 0.05) - 0.5); let k = smooth01((A.z1 - z + s) / 12) * smooth01((z - A.z0 + s * 1.6) / 26); if (A.x1 < 0) k *= smooth01((A.x1 - x + s) / 9); if (A.islas) k *= 1 - smooth01((g12N(x * 0.021 + 0.2, z * 0.021) - 0.6) / 0.07) * 0.85; h = lerp(h, A.y - 2.6, k); }
    for (const p of P) { const q = Math.hypot((x - p.x) / (p.w * 1.18), (z - p.z) / (Math.max(p.d, Math.min(26, p.w)) * 1.18)); if (q >= 1) continue; const c = 1 - q; const crest = p.liso ? 0.94 + 0.1 * n2 * (1 - c) : 0.56 + 0.46 * n1 + 0.26 * (n2 - 0.5) + 0.07 * (n3 - 0.5); h = Math.max(h, (p.y + p.h * 1.06 * (p.liso ? Math.pow(Math.min(c, 0.94), 1.7) * 1.08 : c * (1 - 0.12 * smooth01((c - 0.75) / 0.25))) * crest + (p.liso ? 0 : p.h * 0.06 * c)) * smooth01((d - 1) / 13)); }
    if (z > 38) h = lerp(h, -9, smooth01((z - 39) / 9) * smooth01((46 - Math.abs(x)) / 16)); // al sur, el camino sobre el vacío
    return h;
  };
}
function g12Fuera(W) {
  const F = W._g12cfg.fuera, U = g12Uniforms(), hi = g12Hi(), T = G12_TINTA[F.t]; let ax = 24.7;
  // hasta dónde llegan los muros a los lados: el terreno empieza detrás
  F.ax = F.ax || ax; const H = (W._g12H = g12Altura(W)), P = W._g12cimas || [];
  T.forEach((c, i) => U.uF.value[i].set(...c)); U.uNv.value.set(F.nieve || 999, F.roca || 26, W._g12cfg.neb, F.nieve ? 1 : 0);
  // malla en abanico: fina donde hay montañas y al norte, gruesa a la espalda
  const nf = hi ? 300 : 190, nb = hi ? 90 : 54, R1 = 330, angs = []; for (let i = 0; i < nf; i++) angs.push(-Math.PI - 0.12 + ((Math.PI + 0.24) * i) / nf); for (let i = 0; i < nb; i++) angs.push(0.12 + ((Math.PI - 0.24) * i) / nb);
  let r0 = 330, r1 = 0; for (const p of P) { const q = Math.hypot(p.x, p.z), w = Math.max(p.w, p.d); r0 = Math.min(r0, q - w * 0.75); r1 = Math.max(r1, q + w * 0.35); } if (r1 === 0) { r0 = 120; r1 = 230; } r0 = clamp(r0, 72, 200); r1 = clamp(r1, r0 + 30, 320);
  const anillos = [], n1 = hi ? 12 : 8, n2 = hi ? 20 : 13; for (let i = 0; i < n1; i++) anillos.push([0, Math.pow(i / n1, 1.5)]); for (let i = 0; i <= n2; i++) anillos.push([1, i / n2]); anillos.push([1, 1.12]);
  const V = [], I = [], nr = anillos.length, na = angs.length; const cx = 0, cz = -13.4, hx = F.ax, hz = 51.1;
  for (const an of angs) { const c = Math.cos(an), s = Math.sin(an), rb = Math.min(hx / Math.max(Math.abs(c), 1e-4), hz / Math.max(Math.abs(s), 1e-4)); for (const [k, t] of anillos) { const R = k ? lerp(r0, r1, t) : lerp(rb, Math.max(r0, rb + 1), t), RR = Math.max(R, rb + (k ? 20 + t * 40 : 0)); const x = cx + c * RR, z = cz + s * RR; V.push(x, t > 1.05 ? -6 : H(x, z), z); } }
  for (let i = 0; i < na; i++) for (let j = 0; j < nr - 1; j++) { const a = i * nr + j, b = ((i + 1) % na) * nr + j; I.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(3) < 0) { g.setIndex(I.map((_, i) => I[i - (i % 3) + [0, 2, 1][i % 3]])); g.computeVertexNormals(); }
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }); m.userData.g12 = 'monte'; g12Patch(m, 'monte');
  const grp = new THREE.Group(), me = new THREE.Mesh(g, m); me.receiveShadow = hi; me.castShadow = false; me.layers.enable(3); me.frustumCulled = false; grp.add(me); grp.userData.noMerge = true; W.group.add(grp); W._g12fuera = grp;
  if (W._g12karst) { const kg = new THREE.IcosahedronGeometry(1, hi ? 5 : 4), kp = kg.attributes.position, v = new THREE.Vector3(); // columnas de piedra caliza con bosque arriba
    const gs = W._g12karst.map(([x, z, w, y]) => { const q = kg.clone(), p = q.attributes.position, s = x * 0.071; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(kp, i); const an = Math.atan2(v.z, v.x) / TAU + 0.5, su = g12Ridge(an * 1.0 + s, v.y * 0.05 + s) * 0.3 + g12Ridge(an * 3.0 + s, v.y * 0.12) * 0.16, pe = Math.pow(Math.max(0, 1 - Math.max(v.y, 0) ** 2), 0.26) * (1 - 0.34 * smooth01((v.y + 0.2) / 1.2)); const l = Math.hypot(v.x, v.z) || 1; p.setXYZ(i, x + (v.x / l) * pe * w * (0.72 + su), (y + 4) * (0.5 + 0.5 * v.y) - 4 + (g12N(v.x * 0.4 + s, v.z * 0.4) - 0.5) * 5 * smooth01((v.y + 0.3) * 1.2), z + (v.z / l) * pe * w * (0.72 + su)); } q.computeVertexNormals(); return q; });
    const mk = new THREE.Mesh(mergeGeometries(gs), m); mk.layers.enable(3); grp.add(mk); }
  // el suelo pintado termina en la plaza; afuera manda el terreno
  const gm = W.groundMesh; if (gm && !gm.userData.g12corte) { gm.userData.g12corte = 1; gm.geometry = gm.geometry.clone(); const p = gm.geometry.attributes.position, uv = gm.geometry.attributes.uv; let mx = 0; for (let i = 0; i < p.count; i++) mx = Math.max(mx, Math.abs(p.getX(i))); if (mx > F.ax + 0.6) for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > F.ax) { const s = Math.sign(p.getX(i)), nx = F.ax + 0.4; p.setX(i, s * nx); uv.setX(i, 0.5 + s * (nx / (2 * mx))); } p.needsUpdate = uv.needsUpdate = true; gm.geometry.computeBoundingSphere(); gm.geometry.computeBoundingBox(); }
}
// matas de pasto: donde el suelo es tierra
function g12Pasto(W) {
  const c = W._g12cfg.pasto; if (!c || !g12Has(8)) return; const hi = g12Hi(), nb = hi ? 10 : 7, P = [], N = [], r = mulberry32(8);
  for (let b = 0; b < nb; b++) { const a = r() * TAU, R = r() * 0.16, x = Math.cos(a) * R, z = Math.sin(a) * R, h = 0.34 + r() * 0.4, cu = 0.12 + r() * 0.26, w = 0.013 + r() * 0.009, dx = Math.cos(a + (r() - 0.5)), dz = Math.sin(a + (r() - 0.5)), sx = -dz, sz = dx, pt = (t, s) => [x + dx * cu * t * t + sx * s * w * (1 - t * 0.85), h * t * (1 - 0.18 * t * t), z + dz * cu * t * t + sz * s * w * (1 - t * 0.85)];
    for (const [t0, t1] of [[0, 0.5], [0.5, 1]]) for (const [t, s] of t1 === 1 ? [[t0, -1], [t0, 1], [t1, 0]] : [[t0, -1], [t0, 1], [t1, 1], [t0, -1], [t1, 1], [t1, -1]]) { P.push(...pt(t, s)); const l = Math.hypot(dx * 0.5, 0.9, dz * 0.5); N.push((dx * 0.5) / l, 0.9 / l, (dz * 0.5) / l); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const mat = g12Translucent(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), { k: 0.9, min: 0.35, pasto: true }), n = Math.round(c.n * (hi ? 1.8 : 1)), im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(), rr = mulberry32(21 + W.idx), H = W._g12H, ax = W._g12cfg.fuera ? W._g12cfg.fuera.ax : 24, wa = W._g12cfg.agua; let k = 0;
  const libre = (x, z) => !(W.colliders || []).some((o) => (o.t === 1 ? Math.hypot(o.x - x, o.z - z) < o.r + 0.25 : x > o.x0 - 0.2 && x < o.x1 + 0.2 && z > o.z0 - 0.2 && z < o.z1 + 0.2));
  for (let i = 0; i < n * 7 && k < n; i++) { const fuera = !c.dentro || rr() < 0.42, cx = fuera ? (rr() < 0.6 ? (rr() < 0.5 ? -1 : 1) * (ax + 1 + rr() * 9) : (rr() * 2 - 1) * ax) : (rr() * 2 - 1) * 23.2, cz = fuera ? (Math.abs(cx) > ax ? -66 + rr() * 104 : -65 - rr() * 9) : -45 + rr() * 80;
    if (!fuera && (Math.abs(cx) < 3.4 || W._near(cx, cz, 0.9) || !libre(cx, cz))) continue; if (fuera && !H) continue;
    for (let j = 0; j < 5 && k < n; j++) { const x = cx + (rr() - 0.5) * 0.9, z = cz + (rr() - 0.5) * 0.9, s = 0.65 + rr() * 0.75, y = fuera ? H(x, z) - 0.03 : 0; if (wa && y < wa.y + 0.3) continue; v.set(x, y, z); e.set(0, rr() * TAU, 0); m4.compose(v, q.setFromEuler(e), sc.set(s, s * (0.8 + rr() * 0.5), s)); im.setMatrixAt(k, m4); im.setColorAt(k, col.set(c.col[(rr() * c.col.length) | 0]).multiplyScalar(0.8 + rr() * 0.4)); k++; } }
  im.count = k; im.receiveShadow = hi; im.castShadow = false; im.userData.g12 = 1; W.group.add(im);
}
// ---------------------------------------------------------------- entrada a un mundo que no es la costa
function g12Mundo(W, h) {
  const c = (W._g12cfg = W._g12cfg || g12Cfg(W.idx)), U = g12Uniforms(); W._g12hor = c.hor; U.uSea.value = -99; U.uAr.value.set(...c.arena); U.uNv.value.set(999, 26, c.neb, 0);
  U.uK.value.set(h(2) * c.rel, h(3) * c.moj, h(4), h(1) * c.capas);
  g12Remodel(W, true); g12Hojas(W);
  if (g12Has(1) && c.fuera) { if (c.agua) U.uSea.value = c.agua.y; g12Fuera(W); }
  g12Pasto(W);
  if (g12Has(7) && c.agua && W._g12H) { const A = c.agua, y = A.y, ax = c.fuera.ax, pl = A.x1 < 0 ? [[A.x0, A.x1, A.z0, A.z1]] : [[A.x0, A.x1, A.z0, A.z1]]; const caja = pl.map(([a, b, d, e]) => new THREE.Box3(new THREE.Vector3(a, y - 0.1, d), new THREE.Vector3(b, y + 0.1, e)));
    g12Water(W, { y, x0: Math.max(A.x0, -190), x1: Math.min(A.x1, 190), z0: A.z0, z1: A.z1, H: W._g12H, planos: pl, cajas: caja, clara: A.clara, honda: A.honda }); if (W.stars) W.stars.layers.enable(3); }
}

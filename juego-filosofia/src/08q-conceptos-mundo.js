// ============================================================================
//  XL · EL ÁRBOL DE LA FILOSOFÍA: una gran biblioteca al aire libre al atardecer.
//  En el centro, un árbol gigante cuyas ramas son las disciplinas de la filosofía
//  (cada una con su letrero y un fruto de luz de su color); estanterías altas a los
//  lados, libros que flotan, atriles, un globo terráqueo y una rosa de los vientos.
// ============================================================================
THEMES.push({ // XL · El árbol de la filosofía: atardecer dorado y violeta, con estrellas
  sky: [0x2a2050, 0xe8a060, 0xffe0b0], sunDir: [0.5, 0.3, -0.7], sunCol: 0xffd8a0, sunInt: 1.8, sunDisk: 0xffe8c0,
  hemi: [0xffe0c0, 0x4a3a50, 0.9], fog: [0x6a5a78, 0.0048], exposure: 1.1, stars: true,
  accent: 0x8ad0a0, enemy: { col: 0xb0a0c8, core: 0x2a2040, shell: 'octa' }, lampCol: 0xffe0b0,
});
function treeFloorTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  for (let i = 0; i < 8; i++) for (let j = 0; j < 16; j++) { const k = (i + j) % 3; x.fillStyle = ['#8a5a34', '#7a4e2c', '#94643c'][k]; x.fillRect(i * 64 + (j % 2 ? 32 : 0), j * 32, 64, 32); x.strokeStyle = 'rgba(40,20,8,0.45)'; x.lineWidth = 2; x.strokeRect(i * 64 + (j % 2 ? 32 : 0), j * 32, 64, 32); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function treeSign(text, col) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d');
  x.fillStyle = 'rgba(20,14,8,0.82)'; x.beginPath(); if (x.roundRect) x.roundRect(4, 4, 504, 120, 30); else x.rect(4, 4, 504, 120); x.fill();
  x.strokeStyle = col; x.lineWidth = 8; x.stroke();
  x.fillStyle = '#fff6e0'; x.font = '600 52px "Marcellus SC", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 256, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
ERA_BUILDERS.push(function (W) {
  const floor = treeFloorTexture(); floor.repeat.set(6, 10); ground(W, floor, [80, 120], 0.7, false);
  const R = mulberry32(40); const bark = std(0x5a3a22, { roughness: 0.95 }), wood = std(0x6a4426, { roughness: 0.8 }), gold = std(0xd8a84a, { roughness: 0.3, metalness: 0.7 });
  // ---------- el árbol de la filosofía
  { const g = new THREE.Group(); g.position.set(0, 0, -8);
    g.add(mesh(new THREE.CylinderGeometry(1.1, 2.2, 11, 14), bark, 0, 5.5, 0));
    for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; const root = mesh(new THREE.CylinderGeometry(0.25, 0.6, 3.4, 8), bark, Math.cos(a) * 1.9, 0.5, Math.sin(a) * 1.9); root.rotation.z = Math.cos(a) * 1.1; root.rotation.x = -Math.sin(a) * 1.1; g.add(root); }
    // copa de hojas suaves
    for (let k = 0; k < 26; k++) { const a = R() * Math.PI * 2, rr = 2 + R() * 5.5; g.add(mesh(new THREE.IcosahedronGeometry(1.4 + R() * 1.4, 1), std(new THREE.Color().setHSL(0.27 + R() * 0.08, 0.45, 0.32 + R() * 0.1).getHex(), { roughness: 0.9, flatShading: true }), Math.cos(a) * rr, 11.5 + R() * 3.5, Math.sin(a) * rr, false, false)); }
    // las ramas: una por disciplina, con su letrero y un fruto de luz
    const L = typeof RAMAS !== 'undefined' ? RAMAS : []; const fruits = [];
    L.forEach((rm, k) => { const a = (k / L.length) * Math.PI * 2 + 0.3, len = 6.5, h = 7.5 + (k % 3) * 1.4;
      const br = mesh(new THREE.CylinderGeometry(0.16, 0.42, len, 8), bark, Math.cos(a) * len / 2, h, Math.sin(a) * len / 2); br.rotation.z = Math.PI / 2 - 0.35; br.rotation.y = -a; g.add(br);
      const tip = new THREE.Vector3(Math.cos(a) * (len - 0.4), h + 1.1, Math.sin(a) * (len - 0.4));
      const col = new THREE.Color(rm.c || '#ffd36a'); const fr = mesh(new THREE.SphereGeometry(0.42, 16, 12), glow(col.getHex(), 2.4), tip.x, tip.y - 0.9, tip.z, false, false); g.add(fr); fruits.push([fr, tip.y - 0.9, k]);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: treeSign(((rm.i || '') + ' ' + rm.n).trim(), rm.c || '#ffd36a'), transparent: true, depthWrite: false, toneMapped: false })); sp.scale.set(3.2, 0.8, 1); sp.position.set(tip.x, tip.y + 0.2, tip.z); g.add(sp); });
    W.group.add(g); W.colliders.push({ t: 1, x: 0, z: -8, r: 2.4, h: 11 });
    W.anim.push((t) => { for (const [f, y, k] of fruits) f.position.y = y + Math.sin(t * 1.3 + k) * 0.15; }); }
  // ---------- estanterías altas a ambos lados, llenas de libros de colores
  const spines = [0x8a2a2a, 0x2a4a8a, 0x2a6a3a, 0x8a6a2a, 0x5a2a6a, 0x2a6a6a, 0x9a4a2a, 0x3a3a5a];
  for (const sx of [-1, 1]) for (let z = 30; z >= -40; z -= 8) { const x = sx * 22; if (W._near(x, z, 2)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
    g.add(mesh(new THREE.BoxGeometry(6.6, 7, 1), wood, 0, 3.5, -0.2));
    for (let s = 0; s < 5; s++) { const y = 0.6 + s * 1.35; g.add(mesh(new THREE.BoxGeometry(6.4, 0.1, 0.9), std(0x4a2e18), 0, y - 0.1, 0.1, false, false)); let px = -3;
      while (px < 2.9) { const w = 0.14 + R() * 0.16, hh = 0.75 + R() * 0.4; g.add(mesh(new THREE.BoxGeometry(w, hh, 0.6), std(spines[Math.floor(R() * spines.length)], { roughness: 0.7 }), px + w / 2, y + hh / 2, 0.15, false, false)); px += w + 0.02; } }
    W.group.add(g); W.colliders.push({ t: 0, x0: x - 0.6, x1: x + 0.6, z0: z - 3.3, z1: z + 3.3 }); }
  // ---------- libros que flotan y giran despacio
  const books = [];
  for (let i = 0; i < 16; i++) { const b = new THREE.Group(); const x = (R() - 0.5) * 30, z = -38 + R() * 66, y = 3 + R() * 5;
    b.add(mesh(new THREE.BoxGeometry(0.9, 0.16, 0.65), std(spines[i % spines.length]), 0, 0, 0, false, false)); b.add(mesh(new THREE.BoxGeometry(0.84, 0.12, 0.6), std(0xfff4dc), 0.02, 0, 0, false, false));
    b.position.set(x, y, z); W.group.add(b); books.push([b, y, R() * 6]); }
  W.anim.push((t) => { for (const [b, y, o] of books) { b.position.y = y + Math.sin(t * 0.8 + o) * 0.4; b.rotation.y = t * 0.3 + o; b.rotation.z = Math.sin(t * 0.5 + o) * 0.2; } });
  // ---------- atriles con libros abiertos y un globo terráqueo
  for (const [x, z] of [[-6, 18], [6, 10], [-6, -2], [6, -20], [-6, -28]]) { if (W._near(x, z, 1.4)) continue;
    const g = new THREE.Group(); g.position.set(x, 0, z); g.add(mesh(new THREE.CylinderGeometry(0.08, 0.12, 1.1, 8), wood, 0, 0.55, 0));
    const top = mesh(new THREE.BoxGeometry(0.8, 0.06, 0.6), wood, 0, 1.15, 0); top.rotation.x = -0.4; g.add(top);
    const pg = mesh(new THREE.BoxGeometry(0.7, 0.04, 0.5), glow(0xfff2d0, 0.6), 0, 1.2, 0.02, false, false); pg.rotation.x = -0.4; g.add(pg); W.group.add(g); W.colliders.push({ t: 1, x, z, r: 0.4, h: 1.2 }); }
  { const g = new THREE.Group(); g.position.set(9, 0, 22); if (!W._near(9, 22, 1.5)) {
    g.add(mesh(new THREE.CylinderGeometry(0.1, 0.4, 1.2, 10), gold, 0, 0.6, 0)); const globe = mesh(new THREE.SphereGeometry(0.8, 24, 16), std(0x3a6a9a, { roughness: 0.6 }), 0, 2, 0); g.add(globe);
    const ring = mesh(new THREE.TorusGeometry(0.95, 0.04, 6, 32), gold, 0, 2, 0); ring.rotation.x = 0.4; g.add(ring); W.group.add(g); W.colliders.push({ t: 1, x: 9, z: 22, r: 0.6, h: 2.5 });
    W.anim.push((t) => { globe.rotation.y = t * 0.4; }); } }
  // ---------- rosa de los vientos en el suelo, delante del árbol
  { const g = new THREE.Group(); g.position.set(0, 0.03, 6);
    const ring = mesh(new THREE.RingGeometry(2.6, 2.9, 48), glow(0xd8a84a, 1.2), 0, 0, 0, false, false); ring.rotation.x = -Math.PI / 2; g.add(ring);
    for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2; const p = mesh(new THREE.ConeGeometry(0.3, k % 2 ? 1.4 : 2.4, 4), glow(k % 2 ? 0x8ad0a0 : 0xffd36a, 1.4), Math.cos(a) * (k % 2 ? 1.1 : 1.6), 0.02, Math.sin(a) * (k % 2 ? 1.1 : 1.6), false, false); p.rotation.x = -Math.PI / 2; p.rotation.z = -a + Math.PI / 2; g.add(p); }
    W.group.add(g); }
});

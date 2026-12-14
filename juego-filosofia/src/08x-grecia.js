// ============================================================================
//  LA ATENAS CLÁSICA, MÁS HERMOSA: es el mundo con el que empieza la invitación
//  de bienvenida, así que tiene que impresionar.
//  · Luz dorada de media tarde en lugar del mediodía blanco.
//  · Al fondo, la Acrópolis sobre su roca, con el Partenón completo y pintado
//    como lo pintaban los griegos (azules, rojos y dorados), y la gran Atenea de
//    bronce con la lanza que brilla (los marinos, se decía, veían su punta desde
//    el mar).
//  · Casas de tejas rojas al pie de la colina, olivos y cipreses.
//  · Estandartes en las estoas, palomas que vuelan sobre el ágora y polvo dorado
//    en el aire.
// ============================================================================
{
  const AI = ERAS.findIndex((e) => e.id === 'atenas');
  if (AI >= 0 && THEMES[AI]) Object.assign(THEMES[AI], {
    sky: [0x3a6cb8, 0xffd8a4, 0x8a7458], sunDir: [0.5, 0.42, 0.62], sunCol: 0xffdcaa, sunInt: 2.55, sunDisk: 0xffe2b0,
    hemi: [0xffe6c8, 0x8a7458, 0.72], fog: [0xf2d2a8, 0.0042], exposure: 1.06,
  });
  // texturas pintadas: friso con triglifos azules y metopas rojas, estandartes con meandro dorado
  const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const meander = (x, y0, w, s, col) => { x.strokeStyle = col; x.lineWidth = s * 0.28; for (let k = 0; k < w / s; k++) { const a = k * s; x.beginPath(); x.moveTo(a, y0 + s); x.lineTo(a, y0); x.lineTo(a + s * 0.75, y0); x.lineTo(a + s * 0.75, y0 + s * 0.62); x.lineTo(a + s * 0.38, y0 + s * 0.62); x.lineTo(a + s * 0.38, y0 + s * 0.35); x.stroke(); } };
  let FRIEZE = null, BANNERS = null, MOTE = null;
  const frieze = () => FRIEZE || (FRIEZE = canvasTex(512, 64, (x, w, h) => {
    x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, w, h);
    for (let k = 0; k < 16; k++) { const a = k * 32; x.fillStyle = '#2a4f9a'; x.fillRect(a, 6, 11, h - 12); x.fillStyle = '#1c3a78'; x.fillRect(a + 3, 6, 2, h - 12); x.fillRect(a + 7, 6, 2, h - 12);
      x.fillStyle = '#b8432c'; x.fillRect(a + 13, 8, 17, h - 16); x.fillStyle = '#f1e2c2'; x.beginPath(); x.arc(a + 21.5, 26, 4, 0, 7); x.fill(); x.fillRect(a + 19.5, 30, 4, 14); }
    x.fillStyle = '#c9a24a'; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5);
  }));
  const banners = () => BANNERS || (BANNERS = ['#24489a', '#a83a2a'].map((bg) => canvasTex(64, 192, (x, w, h) => {
    x.fillStyle = bg; x.fillRect(0, 0, w, h); x.fillStyle = '#d8b04a'; x.fillRect(0, 0, w, 8); x.fillRect(4, 0, 4, h); x.fillRect(w - 8, 0, 4, h);
    meander(x, 14, w, 12, '#e8c460'); meander(x, h - 34, w, 12, '#e8c460');
    x.strokeStyle = '#e8c460'; x.lineWidth = 3; x.beginPath(); x.arc(w / 2, h / 2, 16, 0, 7); x.stroke(); // la lechuza de Atenea, en un medallón
    x.fillStyle = '#e8c460'; x.beginPath(); x.ellipse(w / 2, h / 2 + 2, 8, 10, 0, 0, 7); x.fill(); x.fillStyle = bg; x.beginPath(); x.arc(w / 2 - 3.5, h / 2 - 2, 2.6, 0, 7); x.arc(w / 2 + 3.5, h / 2 - 2, 2.6, 0, 7); x.fill();
    x.beginPath(); x.moveTo(0, h); x.lineTo(w / 2, h - 18); x.lineTo(w, h); x.fill();
  })));
  const mote = () => MOTE || (MOTE = canvasTex(32, 32, (x) => { const g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); }));

  // el Partenón completo: 8 columnas de frente y 17 de costado, con el lado largo hacia el ágora
  function parthenon(marble, cap) {
    const g = new THREE.Group(); const L = 46, Wd = 21, CH = 10, sp = 2.85;
    const base = new THREE.Group(); for (let i = 0; i < 3; i++) base.add(mesh(new THREE.BoxGeometry(L + 5 - i * 1.4, 0.55, Wd + 5 - i * 1.4), cap, 0, 0.27 + i * 0.55, 0, false, true)); g.add(base);
    const y0 = 1.65; const colG = new THREE.CylinderGeometry(0.72, 0.88, CH, 14); const capG = new THREE.BoxGeometry(1.9, 0.35, 1.9); const echG = new THREE.CylinderGeometry(1.0, 0.72, 0.4, 14);
    const put1 = (x, z) => { g.add(mesh(colG, marble, x, y0 + CH / 2, z, true, false)); g.add(mesh(echG, cap, x, y0 + CH + 0.1, z, false, false)); g.add(mesh(capG, cap, x, y0 + CH + 0.45, z, false, false)); };
    const nx = 17, nz = 8; const x0 = -((nx - 1) * sp) / 2, z0 = -((nz - 1) * sp) / 2;
    for (let i = 0; i < nx; i++) { put1(x0 + i * sp, z0); put1(x0 + i * sp, -z0); }
    for (let k = 1; k < nz - 1; k++) { put1(x0, z0 + k * sp); put1(-x0, z0 + k * sp); }
    g.add(mesh(new THREE.BoxGeometry(L - 7, CH - 0.4, Wd - 7), std(0xcdb48c, { roughness: 0.85 }), 0, y0 + (CH - 0.4) / 2, 0, false, true)); // la cella
    const yE = y0 + CH + 0.62; const EL = (nx - 1) * sp + 2.4, EW = (nz - 1) * sp + 2.4;
    g.add(mesh(new THREE.BoxGeometry(EL, 1.1, EW), cap, 0, yE + 0.55, 0, false, false)); // arquitrabe
    const fm = new THREE.MeshStandardMaterial({ map: frieze(), roughness: 0.7 }); fm.map.wrapS = THREE.RepeatWrapping; fm.map.repeat.set(3, 1);
    const fz = new THREE.BoxGeometry(EL + 0.02, 1.25, EW + 0.02); g.add(mesh(fz, fm, 0, yE + 1.72, 0, false, false)); // friso pintado
    g.add(mesh(new THREE.BoxGeometry(EL + 0.9, 0.45, EW + 0.9), cap, 0, yE + 2.55, 0, false, false)); // cornisa
    // frontones en los extremos, con el tímpano azul y figuras doradas
    const yP = yE + 2.78; const blue = std(0x2a4f9a, { roughness: 0.7 }); const gold = std(0xd8aa48, { metalness: 0.7, roughness: 0.35, emissive: 0x3a2808, ei: 0.6 });
    for (const sd of [-1, 1]) {
      const p = pediment(EW + 0.9, 3.4, 1.0, cap); p.rotation.y = Math.PI / 2; p.position.set(sd * (EL / 2 + 0.1), yP, 0); g.add(p);
      const t = pediment(EW - 1.6, 2.5, 0.2, blue); t.rotation.y = Math.PI / 2; t.position.set(sd * (EL / 2 + 0.62), yP + 0.25, 0); g.add(t);
      for (let k = -3; k <= 3; k++) { const hh = 1.9 - Math.abs(k) * 0.42; if (hh < 0.4) continue; g.add(mesh(new THREE.BoxGeometry(0.3, hh, 0.55), gold, sd * (EL / 2 + 0.78), yP + 0.3 + hh / 2, k * 1.45, false, false)); }
      g.add(mesh(new THREE.SphereGeometry(0.55, 10, 8), gold, sd * (EL / 2 + 0.3), yP + 3.6, 0, false, false)); // acroterio
    }
    // tejado de tejas
    const roof = std(0xb4583a, { roughness: 0.8, flat: true }); const sl = Math.atan2(3.4, EW / 2); const rw = Math.hypot(EW / 2 + 0.45, 3.4);
    for (const sd of [-1, 1]) { const r = mesh(new THREE.BoxGeometry(EL + 0.9, 0.3, rw), roof, 0, yP + 1.7, sd * (EW / 4 + 0.1), false, false); r.rotation.x = sd * sl; g.add(r); }
    return g;
  }
  function athena() {
    const g = new THREE.Group(); const br = std(0xb8893a, { metalness: 0.85, roughness: 0.32 }); const st = std(0xd8ccb0, { roughness: 0.8 });
    g.add(mesh(new THREE.BoxGeometry(3.4, 3.2, 3.4), st, 0, 1.6, 0)); g.add(mesh(new THREE.BoxGeometry(3.9, 0.4, 3.9), st, 0, 3.4, 0));
    g.add(mesh(new THREE.CylinderGeometry(1.0, 1.7, 7, 12), br, 0, 7.1, 0)); // peplo
    g.add(mesh(new THREE.CylinderGeometry(0.85, 1.0, 2.6, 12), br, 0, 11.9, 0)); // torso
    g.add(mesh(new THREE.SphereGeometry(0.72, 14, 12), br, 0, 13.8, 0)); // cabeza
    g.add(mesh(new THREE.ConeGeometry(0.8, 1.2, 12), br, 0, 14.6, 0)); // casco
    g.add(mesh(new THREE.BoxGeometry(0.22, 1.1, 1.6), br, 0, 15.1, -0.1)); // cimera
    const sh = mesh(new THREE.CylinderGeometry(2.1, 2.1, 0.25, 20), br, -1.6, 9.2, 0.4); sh.rotation.z = Math.PI / 2; sh.rotation.y = 0.3; g.add(sh); // escudo
    const arm = mesh(new THREE.CylinderGeometry(0.28, 0.28, 3, 8), br, 1.35, 12.3, 0); arm.rotation.z = -0.35; g.add(arm);
    g.add(mesh(new THREE.CylinderGeometry(0.12, 0.12, 15, 6), br, 1.9, 10.5, 0)); // lanza
    const tip = mesh(new THREE.ConeGeometry(0.32, 1.3, 8), glow(0xffd27a, 5), 1.9, 18.6, 0, false, false); g.add(tip);
    const halo = mesh(new THREE.SphereGeometry(0.9, 12, 10), glow(0xffcf70, 2.5, { transparent: true, opacity: 0.35, additive: true }), 1.9, 18.6, 0, false, false); g.add(halo);
    g.userData.tip = halo; return g;
  }
  const B0 = ERA_BUILDERS[AI];
  if (B0) ERA_BUILDERS[AI] = function (W) {
    B0(W);
    try {
      const r = mulberry32(777);
      const marble = std(0xffffff, { map: texMarble('ii', 0xf3e9d8, 0xb8a890), roughness: 0.45 }); const cap = std(0xf0e4cc, { roughness: 0.55 });
      // un manto de tierra y hierba seca bajo todo, para que el horizonte no quede vacío
      const apron = new THREE.PlaneGeometry(420, 420); apron.rotateX(-Math.PI / 2); W.group.add(mesh(apron, std(0x8e8a5e, { roughness: 1 }), 0, -0.08, -60, false, true));
      // la roca de la Acrópolis
      const AZ = -122;
      // una roca de verdad: acantilados irregulares con vetas ocres y grises, y la cima plana
      const hg = new THREE.CylinderGeometry(33, 44, 20, 28, 5); const hp = hg.attributes.position; const cols = [];
      const cA = new THREE.Color(0xb39a74), cB = new THREE.Color(0x8c7a62), cC = new THREE.Color(0x7d8a5a), tmp = new THREE.Color();
      for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i), z = hp.getZ(i); const a = Math.atan2(z, x);
        if (y > -9.9 && y < 9.9) { const k = 0.9 + 0.12 * Math.sin(a * 5 + y * 0.4) + 0.08 * Math.sin(a * 13) + (r() - 0.5) * 0.08; hp.setX(i, x * k); hp.setZ(i, z * k); hp.setY(i, y + (r() - 0.5) * 1.2); }
        tmp.copy(cA).lerp(cB, 0.5 + 0.5 * Math.sin(y * 1.3 + a * 2)); if (y < -6) tmp.lerp(cC, 0.55); cols.push(tmp.r, tmp.g, tmp.b); }
      hg.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3)); hg.computeVertexNormals();
      const hill = new THREE.Mesh(hg, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true })); hill.position.set(0, 10, AZ); hill.receiveShadow = true; W.group.add(hill);
      const rockM = std(0x9a8566, { roughness: 1, flat: true });
      for (let i = 0; i < 18; i++) { const a = r() * Math.PI * 2, d = 42 + r() * 6; const b = mesh(new THREE.DodecahedronGeometry(2 + r() * 3, 0), rockM, Math.cos(a) * d, 1, AZ + Math.sin(a) * d, false, true); b.rotation.set(r() * 3, r() * 3, 0); W.group.add(b); }
      W.group.add(mesh(new THREE.CylinderGeometry(33.4, 33.4, 2.6, 11, 1, true), std(0xc8b088, { roughness: 0.9, side: THREE.DoubleSide }), 0, 21.2, AZ, false, false)); // muralla
      W.group.add(mesh(new THREE.CylinderGeometry(33, 33, 0.2, 11), std(0xd8c6a2, { roughness: 0.9 }), 0, 20.05, AZ, false, true)); // explanada
      const P = parthenon(marble, cap); P.position.set(3, 20.1, AZ - 4); W.group.add(P);
      const A = athena(); A.position.set(-20, 20.1, AZ + 12); A.rotation.y = 0.5; A.scale.setScalar(1.05); W.group.add(A);
      // el Erecteion, pequeño, con su pórtico
      const E = templeFacade(5, 'ionic', marble, cap, 6); E.scale.setScalar(0.8); E.position.set(-8, 20.1, AZ - 22); W.group.add(E);
      // la subida y los Propileos
      const ramp = mesh(new THREE.BoxGeometry(7, 0.6, 34), std(0xcab48c, { roughness: 0.95 }), 22, 10.4, AZ + 31, false, true); ramp.rotation.x = 0.55; W.group.add(ramp);
      const PR = templeFacade(6, 'doric', marble, cap, 6.5); PR.scale.setScalar(0.75); PR.position.set(20, 20.1, AZ + 26); W.group.add(PR);
      // casas de tejas rojas al pie de la colina
      const nH = 70; const wallG = new THREE.BoxGeometry(1, 1, 1), roofG = new THREE.ConeGeometry(0.78, 0.6, 4); roofG.rotateY(Math.PI / 4);
      const wallI = new THREE.InstancedMesh(wallG, std(0xeadfc8, { roughness: 0.9 }), nH), roofI = new THREE.InstancedMesh(roofG, std(0xb4583a, { roughness: 0.8, flat: true }), nH);
      const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Sc = new THREE.Vector3(); let n = 0;
      while (n < nH) { const a = r() * Math.PI * 2, d = 52 + r() * 40; const x = Math.cos(a) * d, z = AZ + Math.sin(a) * d * 0.7; if (z > -66 || Math.abs(x) < 30 && z > -80) continue;
        const w = 3 + r() * 3, h = 2.2 + r() * 1.6, dd = 3 + r() * 3; Q.setFromEuler(new THREE.Euler(0, r() * 3, 0));
        M4.compose(V.set(x, h / 2, z), Q, Sc.set(w, h, dd)); wallI.setMatrixAt(n, M4); M4.compose(V.set(x, h + 0.45 * Math.max(w, dd) * 0.5, z), Q, Sc.set(w * 0.95, Math.max(w, dd) * 0.75, dd * 0.95)); roofI.setMatrixAt(n, M4); n++; }
      W.group.add(wallI, roofI);
      // olivos y cipreses en la falda de la colina
      for (let i = 0; i < 26; i++) { const a = r() * Math.PI * 2, d = 46 + r() * 12; const x = Math.cos(a) * d, z = AZ + Math.sin(a) * d * 0.8; if (z > -64) continue; const t = r() < 0.65 ? oliveTree(r) : cypress(5 + r() * 3); t.position.set(x, 0, z); t.scale.setScalar(1.5 + r() * 0.6); W.group.add(t); }
      for (const [x, z] of [[-30, -66], [30, -66], [-36, -74], [36, -74], [-26, -70], [26, -70]]) { const c = cypress(7 + r() * 2); c.position.set(x, 0, z); c.scale.setScalar(1.3); W.group.add(c); }
      // el templo del ágora, pintado: tímpano azul y acroterios dorados
      { const blue = std(0x2a4f9a, { roughness: 0.7 }); const gold = std(0xd8aa48, { metalness: 0.7, roughness: 0.35, emissive: 0x3a2808, ei: 0.6 });
        const tp = pediment(20.4, 2.1, 0.2, blue); tp.position.set(0, 12.9, -50.3); W.group.add(tp);
        for (const [x, y] of [[0, 15.3], [-11.4, 12.7], [11.4, 12.7]]) W.group.add(mesh(new THREE.SphereGeometry(0.45, 10, 8), gold, x, y, -50.6, false, false)); }
      // estandartes azules y rojos entre las columnas de las estoas
      const bt = banners(); const bannerG = new THREE.PlaneGeometry(1.5, 4.2); const flags = [];
      for (const side of [-1, 1]) for (let z = -39.5, k = 0; z <= 31; z += 10, k++) {
        const m = new THREE.Mesh(bannerG, new THREE.MeshStandardMaterial({ map: bt[(k + (side > 0 ? 1 : 0)) % 2], side: THREE.DoubleSide, roughness: 0.85 }));
        m.position.set(side * 18.9, 4.1, z); m.rotation.y = side * Math.PI / 2; W.group.add(m); flags.push(m);
      }
      // palomas que dan vueltas sobre el ágora
      const birds = []; const wingG = new THREE.BufferGeometry(); wingG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0.9, 0, 0.25, 0.15, 0, -0.35], 3)); wingG.computeVertexNormals();
      const wm = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, side: THREE.DoubleSide, roughness: 0.8 });
      for (let i = 0; i < 14; i++) { const b = new THREE.Group(); const L = new THREE.Mesh(wingG, wm), R = new THREE.Mesh(wingG, wm); R.scale.x = -1; b.add(L, R, mesh(new THREE.SphereGeometry(0.16, 6, 5), wm, 0, 0, 0, false, false)); W.group.add(b);
        birds.push({ b, L, R, rad: 14 + r() * 18, h: 13 + r() * 9, sp: 0.18 + r() * 0.12, ph: r() * 7, cz: -14 + r() * 14 }); }
      // polvo dorado flotando en la luz
      const NP = 260; const pos = new Float32Array(NP * 3); for (let i = 0; i < NP; i++) { pos[i * 3] = (r() - 0.5) * 60; pos[i * 3 + 1] = 0.5 + r() * 9; pos[i * 3 + 2] = -55 + r() * 100; }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pts = new THREE.Points(pg, new THREE.PointsMaterial({ size: 0.16, map: mote(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffe2a8, opacity: 0.8 })); W.group.add(pts);
      W.anim.push((t) => {
        A.userData.tip.scale.setScalar(1 + Math.sin(t * 2.2) * 0.25);
        for (let i = 0; i < flags.length; i++) flags[i].rotation.z = Math.sin(t * 1.3 + i) * 0.04;
        for (const o of birds) { const a = t * o.sp + o.ph; o.b.position.set(Math.cos(a) * o.rad, o.h + Math.sin(a * 2) * 1.2, o.cz + Math.sin(a) * o.rad * 0.7); o.b.rotation.y = -a; const f = Math.sin(t * 9 + o.ph) * 0.7; o.L.rotation.z = f; o.R.rotation.z = -f; }
        const p = pg.attributes.position; for (let i = 0; i < NP; i++) { let y = p.getY(i) + 0.004; if (y > 9.5) y = 0.5; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.5 + i) * 0.003); } p.needsUpdate = true;
      });
    } catch (e) { console.warn('grecia', e); }
  };
}

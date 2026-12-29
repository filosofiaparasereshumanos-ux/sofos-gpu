// ============================================================================
//  ATARDECER JUNTO AL MAR (prueba piloto en un solo mundo)
//  Doce mejoras de imagen, cada una con su número para poder verlas por separado:
//   1 terreno con ruido en capas   2 relieve en suelo y rocas   3 lo mojado brilla
//   4 sombra de rincón             5 cielo de atardecer HDR     6 sombras que se difuminan con la distancia
//   7 mar con reflejo y olas       8 hojas a contraluz          9 polvo al caminar
//  10 rayos de sol entre árboles  12 color de cine
//  (la 11, desenfoque de movimiento, se deja fuera a propósito: marea en primera
//  persona y borra los letreros que hay que leer).
//  Todo se genera con código, sin descargas. Con calidad «baja» no se activa.
//  Para llevarlo a más mundos: agregarlos a G12.eras. Para apagarlo: G.settings.graf12 = false.
// ============================================================================
const G12 = {
  eras: new Set(ERAS.map((e) => e.id)), W: null, building: null, patched: [], junk: [], frame: 0,
  pasos: null, // solo para pruebas (#debug): lista de pasos activos; null = todos
  sea: -0.6, u: null,
};
if (location.hash === '#debug') { const p = store.get('odisea-razon.pasos12', null); if (p) G12.pasos = new Set(p); }
const g12Has = (n) => !G12.pasos || G12.pasos.has(n);
const g12Ok = (idx) => G.settings.graf12 !== false && G.settings.quality !== 'low' && !!ERAS[idx] && G12.eras.has(ERAS[idx].id);
const g12Hi = () => G.settings.quality === 'high';

// ---------------------------------------------------------------- ruido compartido (una textura de 256 px)
function g12NoiseTex() {
  if (G12.noise) return G12.noise;
  const S = 256, d = new Uint8Array(S * S * 4);
  const layer = (seed, base, oct, gain) => {
    const out = new Float32Array(S * S); let amp = 1, f = base;
    for (let o = 0; o < oct; o++, amp *= gain, f *= 2) {
      const r = mulberry32(seed + o * 71), g = new Float32Array(f * f); for (let i = 0; i < g.length; i++) g[i] = r();
      for (let y = 0; y < S; y++) { const v = (y / S) * f, y0 = v | 0, fy = v - y0, sy = fy * fy * (3 - 2 * fy), a = (y0 % f) * f, b = ((y0 + 1) % f) * f;
        for (let x = 0; x < S; x++) { const u = (x / S) * f, x0 = u | 0, fx = u - x0, sx = fx * fx * (3 - 2 * fx), x1 = (x0 + 1) % f; const p = g[a + x0] + (g[a + x1] - g[a + x0]) * sx, q = g[b + x0] + (g[b + x1] - g[b + x0]) * sx; out[y * S + x] += (p + (q - p) * sy) * amp; } }
    }
    let lo = 1e9, hi = -1e9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo); return out;
  };
  const A = layer(11, 4, 6, 0.55), B = layer(57, 8, 5, 0.6);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x, xp = y * S + ((x + 1) % S), xm = y * S + ((x + S - 1) % S), yp = ((y + 1) % S) * S + x, ym = ((y + S - 1) % S) * S + x;
    d[i * 4] = A[i] * 255; d[i * 4 + 1] = B[i] * 255;
    d[i * 4 + 2] = clamp(0.5 - (B[xp] - B[xm]) * 3.2, 0, 1) * 255; d[i * 4 + 3] = clamp(0.5 - (B[yp] - B[ym]) * 3.2, 0, 1) * 255; // pendiente, para relieve y olas
  }
  G12.noiseA = A; const t = new THREE.DataTexture(d, S, S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = g12Hi() ? 4 : 1; t.needsUpdate = true;
  return (G12.noise = t);
}
function g12N(x, z) { // el mismo ruido, leído desde JavaScript (0..1)
  const S = 256, A = G12.noiseA; let u = (x - Math.floor(x)) * S, v = (z - Math.floor(z)) * S; if (u >= S) u = 0; if (v >= S) v = 0; const x0 = u | 0, y0 = v | 0, fx = u - x0, fy = v - y0, x1 = (x0 + 1) % S, y1 = (y0 + 1) % S;
  return lerp(lerp(A[y0 * S + x0], A[y0 * S + x1], fx), lerp(A[y1 * S + x0], A[y1 * S + x1], fx), fy);
}
function g12Uniforms() {
  if (G12.u) return G12.u;
  return (G12.u = {
    uN: { value: g12NoiseTex() }, uAO: { value: null }, uT: { value: 0 }, uWet: { value: 0 }, uSea: { value: G12.sea }, uDia: { value: 1 }, uAr: { value: new THREE.Vector3(0.52, 0.36, 0.21) },
    uF: { value: [0, 1, 2, 3].map(() => new THREE.Vector3(0.4, 0.4, 0.4)) }, uNv: { value: new THREE.Vector4(999, 0, 0.5, 0) }, // terreno de afuera: orilla, pasto, pasto 2, roca; altura de la nieve, altura de la roca, neblina, fuerza de la nieve
    uK: { value: new THREE.Vector4(1, 1, 1, 1) }, // relieve, mojado, sombra de rincón, arena en capas
    uRays: { value: null },
  });
}

// ---------------------------------------------------------------- 5 · cielo de atardecer en HDR
const _g12MakeSky = makeSky;
makeSky = function (th) {
  const m = _g12MakeSky(th); const idx = THEMES.indexOf(th);
  if (!g12Ok(idx) || !g12Has(5)) return m;
  const u = m.material.uniforms, sh = g12Uniforms(); u.uN = sh.uN; u.uT = sh.uT; const ci = g12Cielo(th, idx); u.uCi = { value: ci.v }; u.uNo = { value: ci.noche };
  m.material.fragmentShader = `uniform vec3 top,hor,bot,sunCol,sunDir; uniform sampler2D uN; uniform float uT, uNo; uniform vec4 uCi; varying vec3 vDir; // uCi: nubes, banda cálida, disco, pleno día
    float nub(vec2 p){ return texture2D(uN, p).r * 0.62 + texture2D(uN, p * 2.7 + 0.37).g * 0.26 + texture2D(uN, p * 7.3).r * 0.12; }
    void main(){ vec3 d = normalize(vDir); float h = d.y, s = max(dot(d, sunDir), 0.0);
      vec2 az = normalize(d.xz + 1e-5), sz = normalize(sunDir.xz); float lado = 0.5 + 0.5 * dot(az, sz);
      vec3 base = mix(hor, top, pow(clamp(h, 0.0, 1.0), 0.42));
      // banda cálida pegada al horizonte, más encendida del lado del sol, y un violeta frío al frente
      vec3 oro = sunCol * vec3(1.15, 0.72, 0.38);
      base = mix(base, oro * 0.95, exp(-max(h, 0.0) * 8.5) * pow(lado, 3.0) * uCi.y);
      base = mix(base, top * vec3(1.5, 0.95, 1.25), exp(-max(h, 0.0) * 5.0) * (1.0 - lado) * 0.55 * (1.0 - uCi.w) * (1.0 - uNo));
      vec3 c = h > 0.0 ? base : mix(base, bot, pow(clamp(-h, 0.0, 1.0), 0.35));
      if (h > 0.005) {
        // nubes altas: densidad con ruido en capas y luz del sol que las atraviesa por el borde
        vec2 p = d.xz / (h + 0.16) * 0.085 + vec2(uT * 0.0006, uT * 0.0002);
        float n = nub(p), n2 = nub(p + sz * 0.018);
        float dens = smoothstep(0.72 - 0.25 * uCi.x, 0.97 - 0.25 * uCi.x, n) * smoothstep(0.01, 0.10, h) * min(uCi.x * 4.0, 1.0);
        float luz = clamp(0.5 + (n - n2) * 5.0, 0.0, 1.0);
        vec3 somb = mix(top * 1.35, hor * vec3(0.62, 0.42, 0.52), 0.55), claro = mix(hor * 1.1, sunCol * vec3(1.5, 0.95, 0.62), 0.35 + 0.65 * pow(lado, 1.5));
        somb = mix(somb, mix(hor, top, 0.42) * 0.86 + 0.05 * hor.g, uCi.w); claro = mix(claro, mix(hor, vec3(clamp(dot(hor, vec3(0.6)), 0.1, 1.0)), 0.75) * 1.12, uCi.w);
        somb = mix(somb, top * 0.8 + hor * 0.16, uNo); claro = mix(claro, hor * 0.9 + top * 0.4 + sunCol * 0.10, uNo);
        vec3 nb = mix(somb, claro, luz) + sunCol * pow(s, 40.0) * (1.0 - dens) * 0.9;
        c = mix(c, nb, dens * mix(0.88, 0.6, uNo));
        // cirros finos
        float ci = smoothstep(0.52, 0.86, texture2D(uN, vec2(p.x * 0.55 + p.y * 1.4, p.y * 0.35 - p.x * 0.18) * 1.7).r) * smoothstep(0.08, 0.35, h) * (1.0 - dens);
        c += claro * ci * mix(mix(0.24, 0.16, uCi.w), 0.05, uNo);
      }
      c += sunCol * (smoothstep(0.99925, 0.9996, s) * 12.0 + pow(s, 520.0) * 1.3 + pow(s, 60.0) * 0.30 + pow(s, 7.0) * 0.07) * uCi.z;
      if (uNo > 0.01) { // luna con manchas y un halo suave
        vec3 lx = normalize(cross(sunDir, vec3(0.0, 1.0, 0.0))), ly = cross(lx, sunDir); vec2 lu = vec2(dot(d, lx), dot(d, ly)) * 2.6;
        c += sunCol * uNo * (smoothstep(0.99915, 0.99930, s) * (0.75 + 0.55 * texture2D(uN, lu + 0.4).r - 0.5 * smoothstep(0.5, 0.7, texture2D(uN, lu * 0.6 + 0.1).g)) * 1.5 + pow(s, 260.0) * 0.16 + pow(s, 22.0) * 0.07); }
      gl_FragColor = vec4(c, 1.0);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;
  m.material.needsUpdate = true; return m;
};

// ---------------------------------------------------------------- 1 · terreno: costa, playa, colinas e islas con ruido en capas
const g12Ridge = (x, z) => 1 - Math.abs(g12N(x, z) * 2 - 1);
const g12Fbm = (x, z) => g12N(x, z) * 0.6 + g12N(x * 2.3 + 0.31, z * 2.3 + 0.17) * 0.28 + g12N(x * 5.9 + 0.7, z * 5.9) * 0.12;
function g12Height(x, z) { const h = g12Land(x, z); return z > 38 ? lerp(h, G12.sea - 0.6, smooth01((z - 39) / 7) * smooth01((50 - Math.abs(x)) / 14)) : h; } // al sur se abre una caleta
function g12Land(x, z) {
  const f = g12Fbm(x * 0.0075 + 0.13, z * 0.0075 + 0.4), g = g12Fbm(x * 0.03, z * 0.03);
  if (x < -24.4) { // oeste: dunas bajas, playa y fondo del mar
    const d = -x - 24.4, orilla = 9 + 9 * g12N(0.2, z * 0.011) + 3 * g12N(0.7, z * 0.05);
    const cabo = smooth01((-88 - z) / 45) * smooth01((70 + x) / 40); // un cabo al noroeste, a la derecha del sol
    let h = d < orilla ? lerp(0.05 + smooth01(d / 4) * (g * 0.9 - 0.12), G12.sea, Math.pow(d / orilla, 1.6)) : G12.sea - (d - orilla) * 0.11;
    h += cabo * (4 + 13 * g12Ridge(x * 0.012, z * 0.012) * f * 1.6); return h;
  }
  if (x > 24.4) { // este: colinas que suben y vuelven a bajar antes del río de Heráclito
    const d = x - 24.4, k = Math.sin(clamp(d / 34, 0, 1) * Math.PI); return 0.05 + smooth01(d / 5) * k * (2.2 + 9.5 * f * (0.6 + 0.7 * g12Ridge(x * 0.02, z * 0.02))) + smooth01(d / 3) * g * 0.7 - smooth01((d - 30) / 6) * 1.6;
  }
  const d = -64.5 - z; const k = smooth01(d / 40); return 0.04 + smooth01(d / 4) * g * 0.8 + k * (3 + 16 * f * (0.5 + g12Ridge(x * 0.015, z * 0.015)));
}
function smooth01(t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }
function g12Grid(x0, x1, z0, z1, st, H, skip) {
  const nx = Math.round((x1 - x0) / st), nz = Math.round((z1 - z0) / st), P = new Float32Array((nx + 1) * (nz + 1) * 3), I = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + ((x1 - x0) * i) / nx, z = z0 + ((z1 - z0) * j) / nz, k = (j * (nx + 1) + i) * 3; P[k] = x; P[k + 1] = H(x, z); P[k + 2] = z; }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, e = c + 1; if (skip && skip((P[a * 3] + P[b * 3]) / 2, (P[a * 3 + 2] + P[c * 3 + 2]) / 2)) continue; I.push(a, c, b, b, c, e); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}
function g12Terrain(W) {
  const st = g12Hi() ? 1.3 : 2, grp = new THREE.Group(); grp.userData.noMerge = true;
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95 }); mat.userData.g12 = 'tierra'; g12Patch(mat, 'tierra');
  const add = (g) => { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.castShadow = false; m.layers.enable(3); grp.add(m); return m; };
  const a = 24.4; // la costa llega justo hasta los muros bajos de la plaza
  add(g12Grid(-a - st * 40, -a, -150, 96, st, g12Height));
  add(g12Grid(a, a + 37, -150, 96, st, g12Height));
  add(g12Grid(-a, a, -150, -64.5, st, (x, z) => { const h = g12Height(Math.sign(x) * Math.min(Math.abs(x), 24.39), z), w = smooth01((Math.abs(x) - 14) / 10.4); return w > 0 ? lerp(h, g12Height(Math.sign(x || 1) * 24.41, z), w) : h; }));
  // sierra lejana al este y norte, en lugar de los conos
  const far = new THREE.MeshStandardMaterial({ color: 0x8a6a58, roughness: 1 }); far.userData.g12 = 'lejos'; g12Patch(far, 'lejos');
  const sierra = (n, R0, R1, a0, a1, alto, seed) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const an = lerp(a0, a1, i / n), e = Math.sin((i / n) * Math.PI) ** 0.4; for (let k = 0; k <= 4; k++) { const q = k / 4, R = lerp(R0, R1, q), nn = 0.35 * g12Ridge(i / n * 1.7 + seed, q * 0.2) + 0.4 * g12Ridge(i / n * 4.1 + seed, q * 0.45) + 0.25 * g12N(i / n * 11 + seed, q); P.push(Math.cos(an) * R, G12.sea - 1 + Math.pow(q, 0.8) * alto * nn * e, Math.sin(an) * R); if (i < n && k < 4) { const v = i * 5 + k; I.push(v, v + 5, v + 1, v + 1, v + 5, v + 6); } } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, far); m.layers.enable(3); m.castShadow = m.receiveShadow = false; far.side = THREE.DoubleSide; grp.add(m); };
  sierra(90, 185, 300, -1.45, 1.35, 92, 0.1); // este
  sierra(46, 330, 385, -2.02, -1.5, 46, 0.55); // norte, tras el cabo
  sierra(34, 300, 350, 3.02, 3.42, 30, 0.33); // isla al oeste
  sierra(20, 250, 280, 3.62, 3.80, 17, 0.8); // islote cerca del sol
  W.group.add(grp); W._g12terr = grp;
  // el suelo de la plaza termina en los muros; de ahí en adelante manda el terreno
  const gm = W.groundMesh; if (gm) { const p = gm.geometry.attributes.position, uv = gm.geometry.attributes.uv; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i)) > 25) { const s = Math.sign(p.getX(i)); p.setX(i, s * 24.7); uv.setX(i, 0.5 + s * (24.7 / 80)); } p.needsUpdate = uv.needsUpdate = true; gm.geometry.computeBoundingSphere(); }
  // fuera los conos y el plano de mar antiguos
  W.group.traverse((o) => { const c = o.isMesh && o.material && o.material.color && o.material.color.getHex(); if (c === 0x7a6a5a && o.geometry.boundingSphere !== undefined) { o.geometry.computeBoundingBox(); if (o.geometry.boundingBox.min.x > 40) o.visible = false; } });
}
// rocas con volumen (no lisas): costa, pie de los muros y colinas
function g12Rocks(W) {
  const geo = new THREE.IcosahedronGeometry(1, g12Hi() ? 4 : 3); const p = geo.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const n = g12N(v.x * 0.16 + 0.5 + v.y * 0.05, v.z * 0.16 + 0.5) * 0.55 + g12N(v.x * 0.5 + 0.2, v.y * 0.5 + v.z * 0.3) * 0.3; const cor = Math.max(0, Math.abs(v.x * 0.8 + v.y * 0.5) - 0.62) + Math.max(0, Math.abs(v.z * 0.7 - v.y * 0.6) - 0.6) + Math.max(0, Math.abs(v.x * 0.5 - v.z * 0.75) - 0.66); v.multiplyScalar(0.72 + n * 0.55 - cor * 0.9 + 0.16 * g12Ridge(v.x * 0.35 + 0.3, v.z * 0.35 + v.y * 0.3)); v.y *= 0.74; p.setXYZ(i, v.x, v.y, v.z); }
  geo.deleteAttribute('uv'); const merged = geo; merged.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ color: 0x9c8468, roughness: 0.9 }); g12Patch(mat, 'roca');
  const r = mulberry32(77), list = []; const N = g12Hi() ? 90 : 55;
  for (let i = 0; i < N; i++) { const z = -120 + r() * 200, d = 6 + r() * 16, x = -24.4 - d, s = 0.35 + Math.pow(r(), 3) * 2.6; list.push([x, g12Height(x, z) + s * 0.12, z, s]); }
  for (let i = 0; i < N * 0.6; i++) { const e = r() < 0.5 ? -1 : 1, x = e * (25.6 + r() * 5), z = -60 + r() * 98, s = 0.25 + r() * 0.7; list.push([x, g12Height(x, z) + s * 0.1, z, s]); }
  const im = new THREE.InstancedMesh(merged, mat, list.length), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), c = new THREE.Color();
  list.forEach(([x, y, z, s], i) => { e.set((r() - 0.5) * 0.5, r() * TAU, (r() - 0.5) * 0.5); m4.compose(v.set(x, y, z), q.setFromEuler(e), sc.set(s * (0.8 + r() * 0.6), s * (0.7 + r() * 0.5), s)); im.setMatrixAt(i, m4); im.setColorAt(i, c.setScalar(0.75 + r() * 0.45)); });
  im.castShadow = im.receiveShadow = true; im.layers.enable(3); im.computeBoundingSphere(); W.group.add(im);
}

// ---------------------------------------------------------------- 2, 3, 4 y 6 · superficies
// Se inyecta en los materiales ya existentes del mundo (y se retira al salir de él).
const G12_SHADOW = `
  // penumbra variable: primero busca qué tapa el sol y a qué distancia; mientras más lejos, más difusa la sombra
  float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 sc ) {
    sc.xyz /= sc.w; vec3 ddx = dFdx( sc.xyz ), ddy = dFdy( sc.xyz ); sc.z += shadowBias;
    if ( sc.x < 0.0 || sc.x > 1.0 || sc.y < 0.0 || sc.y > 1.0 || sc.z > 1.0 ) return 1.0;
    float det = ddx.x * ddy.y - ddx.y * ddy.x; vec2 gr = abs( det ) > 1e-14 ? vec2( ddy.y * ddx.z - ddx.y * ddy.z, ddx.x * ddy.z - ddy.x * ddx.z ) / det : vec2( 0.0 ); gr = clamp( gr, -6.0, 6.0 );
    float a = fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) * 6.2831853;
    vec2 tx = 1.0 / shadowMapSize, q = vec2( cos( a ), sin( a ) ); float bl = 0.0, n = 0.0; mat2 M = mat2( -0.7373688, 0.6754903, -0.6754903, -0.7373688 );
    for ( int i = 0; i < G12_NB; i ++ ) { q = M * q; vec2 o = q * sqrt( ( float( i ) + 0.5 ) / float( G12_NB ) ) * 0.0095; float d = unpackRGBAToDepth( texture2D( shadowMap, sc.xy + o ) ); if ( d < sc.z + dot( o, gr ) - 0.0006 ) { bl += d; n += 1.0; } }
    if ( n < 0.5 ) return 1.0;
    float w = clamp( ( sc.z - bl / n ) * 0.085, tx.x * 1.1, 0.0095 ), s = 0.0;
    for ( int i = 0; i < G12_NP; i ++ ) { q = M * q; vec2 o = q * sqrt( ( float( i ) + 0.5 ) / float( G12_NP ) ) * w; s += step( sc.z + dot( o, gr ), unpackRGBAToDepth( texture2D( shadowMap, sc.xy + o ) ) ); }
    return s / float( G12_NP );
  }`;
const G12_KIND = { suelo: 1, piedra: 2, tierra: 3, roca: 4, lejos: 5, monte: 6, agua: 7 };
function g12Patch(m, kind) {
  if (m.userData.g12p) return; const U = g12Uniforms(), K = G12_KIND[kind], hi = g12Hi(), pcss = g12Has(6);
  m.userData.g12p = kind; G12.patched.push(m);
  m.onBeforeCompile = (s) => {
    for (const k of ['uN', 'uAO', 'uT', 'uWet', 'uSea', 'uK', 'uDia', 'uAr', 'uF', 'uNv']) s.uniforms[k] = U[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vG12; varying vec3 vG12n;')
      .replace('#include <worldpos_vertex>', `#include <worldpos_vertex>
      { vec4 p12 = vec4( transformed, 1.0 ); vec3 n12 = objectNormal;
      #ifdef USE_INSTANCING
        p12 = instanceMatrix * p12; n12 = mat3( instanceMatrix ) * n12;
      #endif
      vG12 = ( modelMatrix * p12 ).xyz; vG12n = normalize( mat3( modelMatrix ) * n12 ); }`);
    let f = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vG12; varying vec3 vG12n; uniform sampler2D uN, uAO; uniform float uT, uWet, uSea, uDia; uniform vec4 uK, uNv; uniform vec3 uAr, uF[4]; float g12w = 0.0, g12c = 0.0, g12ao = 1.0;
      vec4 g12tex( float e ) { vec3 a = abs( vG12n ); return a.y > max( a.x, a.z ) ? texture2D( uN, vG12.xz * e ) : a.x > a.z ? texture2D( uN, vG12.zy * e ) : texture2D( uN, vG12.xy * e ); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      vec4 g12b = g12tex( 0.13 ), g12d = g12tex( 0.62 );
      ${K === 2 ? '' : 'vec4 g12a = g12tex( 0.021 ); float g12cap = g12a.r * 0.5 + g12b.g * 0.32 + g12d.r * 0.18;'}
      ${K === 1 ? `
        // 1: manchas de distinta escala y arena que tapa las juntas; 3: charcos y piedra húmeda
        diffuseColor.rgb *= mix( 1.0, mix( 0.74, 1.46, g12cap ), uK.w );
        float ar = smoothstep( 0.55, 0.68, g12b.r * 0.55 + g12a.g * 0.45 + ( g12d.g - 0.5 ) * 0.22 ) * uK.w;
        diffuseColor.rgb = mix( diffuseColor.rgb, uAr * ( 0.7 + 0.6 * g12d.r ) * ( uNv.y > 0.0 ? clamp( dot( diffuseColor.rgb, vec3( 0.3, 0.6, 0.1 ) ) / dot( uAr, vec3( 0.3, 0.6, 0.1 ) ), 0.75, 1.9 ) : 1.0 ), ar * 0.8 ); float mj = max( uK.y, uWet );
        float hoyo = g12a.r * 0.62 + g12b.r * 0.30 + g12d.g * 0.08 - ar * 0.12;
        g12c = smoothstep( 0.355 + uWet * 0.07, 0.325 + uWet * 0.07, hoyo ) * mj; g12w = max( smoothstep( 0.43 + uWet * 0.35, 0.34 + uWet * 0.2, hoyo ), uWet * 0.8 ) * mj;
        diffuseColor.rgb *= mix( 1.0, 0.42, max( g12w * 0.8, g12c ) );` : ''}
      ${K === 3 ? `
        float yy = vG12.y - uSea + ( g12b.r - 0.5 ) * 0.22, emp = 1.0 - smoothstep( 0.72, 0.9, vG12n.y );
        vec3 arena = vec3( 0.56, 0.39, 0.235 ) * ( 0.72 + 0.55 * g12cap ), pasto = mix( vec3( 0.245, 0.225, 0.075 ), vec3( 0.40, 0.30, 0.115 ), g12b.g ) * ( 0.7 + 0.6 * g12d.r ), roca = vec3( 0.36, 0.28, 0.215 ) * ( 0.55 + 0.9 * g12b.r );
        float ver = smoothstep( 0.62, 1.25, yy + ( g12a.g - 0.5 ) * 0.9 );
        vec3 capas = mix( arena, pasto, ver * uK.w ); capas = mix( capas, roca, clamp( emp + smoothstep( 7.0, 12.0, vG12.y ) * 0.6, 0.0, 1.0 ) * uK.w ); diffuseColor.rgb *= capas;
        // la ola que va y viene deja la arena mojada
        float lam = 0.10 + 0.05 * sin( uT * 0.55 + vG12.z * 0.06 + g12a.r * 4.0 ); g12w = ( 1.0 - smoothstep( lam, lam + 0.24, yy ) ) * uK.y; g12w = max( g12w, uWet * 0.7 * uK.y ); g12c = g12w * 0.55; diffuseColor.rgb *= mix( 1.0, 0.36, g12w );` : ''}
      ${K === 4 ? `diffuseColor.rgb *= mix( 0.45, 1.35, g12cap ); g12w = ( 1.0 - smoothstep( 0.15, 0.75, vG12.y - uSea + ( g12b.r - 0.5 ) * 0.4 ) ) * uK.y; diffuseColor.rgb *= mix( 1.0, 0.38, g12w ); g12c = g12w * 0.4;` : ''}
      ${K === 2 ? `diffuseColor.rgb *= mix( 1.0, mix( 0.74, 1.2, g12b.g * 0.6 + g12d.r * 0.4 ), uK.x ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.62, 0.52, 0.42 ), ( 1.0 - smoothstep( 0.0, 0.9, vG12.y + ( g12b.r - 0.5 ) * 0.9 ) ) * 0.6 * uK.x * ( 1.0 - smoothstep( 0.5, 0.9, vG12n.y ) ) );` : ''}
      ${K === 5 ? `diffuseColor.rgb *= mix( 0.55, 1.3, g12a.g );` : ''}
      ${K === 6 ? `
        // terreno de cada época: orilla, pasto, roca en lo empinado y nieve en lo alto
        vec4 g12e = g12tex( 0.0052 ); { float le = smoothstep( 35.0, 130.0, length( vViewPosition ) ); mat2 rq = mat2( 0.6, 0.8, -0.8, 0.6 ); g12b = mix( g12b, texture2D( uN, rq * vG12.xz * 0.0173 + vG12.y * 0.013 ), le ); g12d = mix( g12d, texture2D( uN, vG12.xz * rq * 0.043 - vG12.y * 0.021 ), le ); } float yy = vG12.y - uSea + ( g12b.r - 0.5 ) * 0.5, emp = 1.0 - smoothstep( 0.60, 0.88, vG12n.y + ( g12b.g - 0.5 ) * 0.22 + ( g12a.r - 0.5 ) * 0.25 );
        vec3 pasto = mix( uF[ 1 ], uF[ 2 ], smoothstep( 0.35, 0.65, g12b.g * 0.5 + g12a.r * 0.5 ) ) * ( 0.66 + 0.4 * g12d.r + 0.3 * g12e.g );
        vec3 capas = mix( uF[ 0 ] * ( 0.72 + 0.55 * g12cap ), pasto, smoothstep( 0.35, 1.3, yy + ( g12a.g - 0.5 ) * 0.9 ) );
        capas = mix( capas, uF[ 3 ] * ( 0.5 + 0.7 * g12b.r + 0.35 * g12a.g ), clamp( emp + smoothstep( uNv.y, uNv.y * 1.7 + 6.0, vG12.y + ( g12a.r - 0.5 ) * 14.0 ) * 0.8, 0.0, 1.0 ) );
        float nv = smoothstep( uNv.x, uNv.x + 5.0, vG12.y + ( g12a.r - 0.5 ) * 26.0 + ( g12b.g - 0.5 ) * 8.0 ) * smoothstep( 0.42, 0.62, vG12n.y + ( g12b.r - 0.5 ) * 0.35 ) * uNv.w;
        capas = mix( capas, vec3( 0.80, 0.86, 0.95 ) * ( 0.85 + 0.2 * g12b.g ), nv ); diffuseColor.rgb = capas;
        float lam = 0.10 + 0.05 * sin( uT * 0.55 + vG12.z * 0.06 + g12a.r * 4.0 ); g12w = 1.0 - smoothstep( lam, lam + 0.3, yy ); g12w = max( g12w, uWet * 0.7 * ( 1.0 - nv ) ) * step( 0.01, uK.y + uWet ); g12c = g12w * 0.5; diffuseColor.rgb *= mix( 1.0, 0.4, g12w );` : ''}
      ${K === 7 ? `diffuseColor.rgb *= mix( 0.30, 0.55, g12b.g );` : ''}
      ${K === 1 ? `{ vec2 au = ( vG12.xz - vec2( -26.0, -66.0 ) ) / 104.0; g12ao = au.x > 0.0 && au.x < 0.5 && au.y > 0.0 && au.y < 1.0 ? mix( 1.0, texture2D( uAO, vec2( au.x * 2.0, 1.0 - au.y ) ).r, uK.z ) : 1.0; }` : ''}
      ${K === 2 || K === 4 ? `g12ao = mix( 1.0, mix( 0.42, 1.0, smoothstep( -0.05, 0.85, vG12.y + max( 0.0, vG12n.y - 0.5 ) * 20.0 ) ) * mix( 0.62, 1.0, smoothstep( -0.9, 0.1, vG12n.y ) ), uK.z );` : ''}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
      roughnessFactor = mix( roughnessFactor, 0.34, g12w * 0.75 ); roughnessFactor = mix( roughnessFactor, 0.07, g12c );${K === 7 ? ' roughnessFactor = 0.06;' : ''}`)
      .replace('#include <metalnessmap_fragment>', K === 7 ? 'float metalnessFactor = 0.0;' : '#include <metalnessmap_fragment>')
      .replace('#include <normal_fragment_maps>', `vec3 g12n0 = normal;\n#include <normal_fragment_maps>
      { vec2 sl = ( ( g12b.ba - 0.5 ) * ${K === 5 ? '0.9' : '0.55'} + ( g12d.ba - 0.5 ) * ${K === 3 ? '0.55' : K === 4 ? '1.0' : '0.42'} ) * uK.x * ${K === 1 ? '0.7' : K === 4 ? '1.5' : '1.0'}; vec3 a = abs( vG12n ), t = a.y > max( a.x, a.z ) ? vec3( sl.x, 0.0, sl.y ) : a.x > a.z ? vec3( 0.0, sl.y, sl.x ) : vec3( sl.x, sl.y, 0.0 );
      normal = normalize( normal + ( viewMatrix * vec4( t, 0.0 ) ).xyz );
      ${K === 6 ? 'mat2 ro = mat2( 0.8, 0.6, -0.6, 0.8 ); vec2 gr = ( texture2D( uN, ro * vG12.xz * 0.023 + vG12.y * 0.011 ).ba - 0.5 ) * 0.8 + ( texture2D( uN, vG12.xz * ro * 0.0071 - vG12.y * 0.004 ).ba - 0.5 ) * 1.1; float lj = smoothstep( 25.0, 110.0, length( vViewPosition ) ); normal = normalize( normal + ( viewMatrix * vec4( gr.x, 0.0, gr.y, 0.0 ) ).xyz * lj * uK.x );' : ''}
      ${K === 7 ? 'vec2 on = ( texture2D( uN, vG12.xz * 0.21 + uT * vec2( 0.013, 0.007 ) ).ba - 0.5 ) * 0.16 + ( texture2D( uN, vG12.zx * 0.53 - uT * vec2( 0.011, 0.017 ) ).ba - 0.5 ) * 0.10; normal = normalize( g12n0 + ( viewMatrix * vec4( on.x, 0.0, on.y, 0.0 ) ).xyz );' : K === 1 ? 'vec2 on = ( texture2D( uN, vG12.xz * 0.35 + uT * 0.012 ).ba - 0.5 ) * 0.035; normal = normalize( mix( normal, normalize( g12n0 + ( viewMatrix * vec4( on.x, 0.0, on.y, 0.0 ) ).xyz ), g12c ) );' : 'normal = normalize( mix( normal, g12n0, g12c * 0.8 ) );'} }`)
      .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
      #if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
        iblIrradiance *= uDia; radiance *= uDia; // de noche el cielo ilumina menos
        ${K === 7 ? 'radiance *= 1.9;' : ''}${K === 6 ? 'radiance *= 0.35 + g12c;' : ''}${K === 1 ? 'iblIrradiance *= 0.12; radiance *= mix( 0.05, 1.7, max( g12c, g12w * 0.18 ) );' : ''}
      #endif`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      reflectedLight.indirectDiffuse *= g12ao; reflectedLight.indirectSpecular *= mix( g12ao, 1.0, g12c ); reflectedLight.directDiffuse *= mix( 0.5, 1.0, g12ao ); reflectedLight.directSpecular = min( reflectedLight.directSpecular, vec3( 2.2 ) );`);
    if (K === 6) f = f.replace('#include <fog_fragment>', `{ // aire entre la cámara y las montañas: los valles se pierden primero
      float dz = length( vViewPosition ), ng = smoothstep( 30.0, 270.0, dz ); vec3 aire = fogColor * mix( vec3( 1.0 ), vec3( 0.80, 0.86, 1.04 ), smoothstep( 0.0, 45.0, vG12.y ) );
      gl_FragColor.rgb = mix( gl_FragColor.rgb, aire, ng * mix( uNv.z * 0.38, min( uNv.z * 1.1, 0.92 ), exp( - max( vG12.y, 0.0 ) * 0.05 ) ) ); }`);
    if (K === 5) f = f.replace('#include <fog_fragment>', 'gl_FragColor.rgb = mix( gl_FragColor.rgb * 0.8, fogColor * vec3( 0.60, 0.50, 0.68 ), 0.45 + 0.35 * exp( -max( vG12.y, 0.0 ) * 0.035 ) );');
    if (pcss) f = f.replace('#include <shadowmap_pars_fragment>', `#define G12_NB ${hi ? 10 : 6}\n#define G12_NP ${hi ? 18 : 9}\n` + THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', 'float g12viejo(').replace('vec2 cubeToUV', G12_SHADOW + '\n\tvec2 cubeToUV'));
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'g12' + K + (hi ? 'h' : 'm') + (pcss ? 's' : ''); m.needsUpdate = true;
}
function g12Dress(W) {
  const skip = new Set(); (sages || []).forEach((s) => s.group && s.group.traverse((o) => skip.add(o))); (citizens || []).forEach((s) => s.group && s.group.traverse((o) => skip.add(o)));
  W.group.traverse((o) => {
    if (!o.isMesh || skip.has(o) || Array.isArray(o.material)) return; const m = o.material;
    if (!m || !m.isMeshStandardMaterial || m.userData.g12p || m.userData.g12 || (m.transparent && !m.userData.g12agua) || (m.metalness > 0.5 && !m.userData.g12agua) || m.userData.g12far || (!m.userData.g12agua && m.emissive && m.emissive.getHex() && m.emissiveIntensity > 0.4) || m.userData.robe) return;
    const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox; if (b.min.x > 60) return; // el río de Heráclito queda como estaba
    const wp = o.getWorldPosition(_v1); if (wp.x > 60) return;
    const plano = o === W.groundMesh || (g.type === 'PlaneGeometry' && b.max.y - b.min.y < 0.02 && (b.max.x - b.min.x) > 5 && Math.abs(wp.y) < 0.05 && wp.x > -30);
    if (m.userData.g12agua) { m.transparent = false; m.emissiveIntensity = 0; g12Patch(m, 'agua'); return; }
    if (o.isInstancedMesh && !G12.costa) return;
    g12Patch(m, plano ? 'suelo' : 'piedra');
  });
}
const _g12Figura = buildFigure; buildFigure = function () { const f = _g12Figura.apply(this, arguments); if (f && f.group) f.group.userData.g12fig = true; return f; }; // las personas caminan: no dejan mancha fija
// 4 · sombra de rincón: se dibuja una sola vez desde arriba qué objetos tocan el suelo y se difumina
function g12BakeAO(W) {
  const w = 512, h = 1024, mk = () => new THREE.WebGLRenderTarget(w, h, { depthBuffer: true, generateMipmaps: false });
  const a = mk(), b = mk(), cam = new THREE.OrthographicCamera(-26, 26, 52, -52, 0, 1.31); cam.position.set(0, 1.45, -14); cam.up.set(0, 0, -1); cam.lookAt(0, 0, -14); cam.updateMatrixWorld();
  const black = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide, fog: false }), hid = [];
  const keep = new Set(); W.group.traverse((o) => { if (o.userData.g12fig) o.traverse((q) => keep.add(q)); }); (sages || []).concat(citizens || []).forEach((s) => s.group && s.group.traverse((o) => keep.add(o)));
  for (const c of scene.children) if (c !== W.group && !c.isLight && c.visible) { hid.push([c, true]); c.visible = false; } // el caminante y lo que se mueve no dejan mancha
  W.group.updateMatrixWorld(true); const box = new THREE.Box3();
  W.group.traverse((o) => { if (!o.isMesh && !o.isSprite && !o.isPoints && !o.isLine) return; let ok = o.isMesh && o.visible && o.castShadow && !keep.has(o) && !o.material.transparent; if (ok && !o.isInstancedMesh) { box.setFromObject(o); ok = box.max.y - Math.max(box.min.y, 0) > 0.12 && box.min.y < 1.2; } if (!ok) { hid.push([o, o.visible]); o.visible = false; } });
  const prev = { rt: renderer.getRenderTarget(), bg: scene.background, om: scene.overrideMaterial, fog: scene.fog, sh: renderer.shadowMap.autoUpdate, env: scene.environment, p: particles.points.visible, l: lamp.visible };
  scene.background = new THREE.Color(0xffffff); scene.overrideMaterial = black; scene.fog = null; renderer.shadowMap.autoUpdate = false; particles.points.visible = false; lamp.visible = false;
  renderer.setRenderTarget(a); renderer.clear(); renderer.render(scene, cam);
  scene.background = prev.bg; scene.overrideMaterial = prev.om; scene.fog = prev.fog; renderer.shadowMap.autoUpdate = prev.sh; particles.points.visible = prev.p; lamp.visible = prev.l; hid.forEach(([o, v]) => (o.visible = v));
  const q = g12Quad(`uniform sampler2D t; varying vec2 vUv; void main(){ float s = 0.0, w = 0.0; for (int i = 0; i < 64; i++) { float f = (float(i) + 0.5) / 64.0, an = float(i) * 2.3999632; vec2 o = vec2(cos(an), sin(an)) * f * vec2(1.9 / 52.0, 1.9 / 104.0); float k = 1.0 - f * 0.75; s += texture2D(t, vUv + o).r * k; w += k; } float v = s / w; v = smoothstep(0.0, 1.0, v); gl_FragColor = vec4(vec3(mix(0.16, 1.0, v)), 1.0); }`, { t: { value: a.texture } });
  renderer.setRenderTarget(b); q.render(renderer); renderer.setRenderTarget(prev.rt); q.dispose(); a.dispose(); black.dispose();
  // la imagen sale con el norte arriba: se corrige en la lectura
  G12.junk.push(b); b.texture.flipY = false; g12Uniforms().uAO.value = b.texture; return b;
}
class G12Quad { constructor(mat) { this.m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); this.m.frustumCulled = false; this.c = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.mat = mat; } render(r) { r.render(this.m, this.c); } dispose() { this.m.geometry.dispose(); this.mat.dispose(); } }
function g12Quad(fs, u) { return new G12Quad(new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, toneMapped: false, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: fs })); }

// ---------------------------------------------------------------- 7 · el mar: reflejo, Fresnel, olas y espuma
function g12Water(W, reg) { // reg: lago, río o mar de otros mundos { y, x0, x1, z0, z1, H, planos, clara, honda }
  const U = g12Uniforms(), hi = g12Hi(), rw = hi ? 768 : 256, rh = hi ? 432 : 320;
  const rt = new THREE.WebGLRenderTarget(rw, rh, { type: THREE.HalfFloatType }); G12.junk.push(rt);
  // profundidad de la costa para la espuma y el color
  const RX = reg ? [reg.x0, reg.x1, reg.z0, reg.z1] : [-80, -25, -150, 96], SY = reg ? reg.y : G12.sea, HH = reg ? reg.H : g12Height; const dw = reg ? 128 : 64, dh = 256, D = new Uint8Array(dw * dh * 4); for (let j = 0; j < dh; j++) for (let i = 0; i < dw; i++) { const x = lerp(RX[0], RX[1], i / (dw - 1)), z = lerp(RX[2], RX[3], j / (dh - 1)); const v = clamp((SY - (g12Has(1) ? HH(x, z) : -3)) / 3, 0, 1) * 255; const k = (j * dw + i) * 4; D[k] = D[k + 1] = D[k + 2] = v; D[k + 3] = 255; }
  const dt = new THREE.DataTexture(D, dw, dh); dt.magFilter = dt.minFilter = THREE.LinearFilter; dt.needsUpdate = true; G12.junk.push(dt);
  const su = W.sky.material.uniforms;
  const mat = new THREE.ShaderMaterial({ fog: false,
    uniforms: { uN: U.uN, uT: U.uT, uR: { value: rt.texture }, uM: { value: new THREE.Matrix4() }, uD: { value: dt }, sunDir: su.sunDir, sunCol: su.sunCol, hor: su.hor, top: su.top, uC: { value: camera.position }, uB: { value: 0 }, uRx: { value: new THREE.Vector4(RX[0], RX[2], RX[1] - RX[0], RX[3] - RX[2]) }, uBo: { value: reg ? 1 : 0 }, uA1: { value: new THREE.Vector3(...((reg && reg.clara) || [0.16, 0.27, 0.23])) }, uA2: { value: new THREE.Vector3(...((reg && reg.honda) || [0.035, 0.085, 0.115])) } },
    vertexShader: 'uniform mat4 uM; varying vec4 vR; varying vec3 vP; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vR = uM * w; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D uN, uR, uD; uniform float uT, uB; uniform vec3 sunDir, sunCol, hor, top, uC, uA1, uA2; uniform vec4 uRx; uniform float uBo; varying vec4 vR; varying vec3 vP;
      vec2 ola(vec2 p, float s, vec2 v){ return texture2D(uN, p * s + v * uT).ba - 0.5; }
      void main(){ vec3 V = uC - vP; float dist = length(V); V /= dist; vec2 p = vP.xz;
        float lejos = 1.0 / (1.0 + dist * 0.012);
        // tres trenes de olas de distinto tamaño que avanzan hacia la costa
        vec2 n = ola(p, 0.012, vec2(-0.0060, 0.0022)) * 0.55 + ola(p, 0.047, vec2(-0.011, -0.008)) * 0.55 + ola(p, 0.19, vec2(0.021, -0.026)) * 0.45 * lejos;
        float sw = sin(p.x * 0.42 + uT * 0.85 + texture2D(uN, p * 0.006).r * 9.0); n.x += sw * 0.05 * lejos;
        float am = 0.62 * (0.55 + 0.45 * smoothstep(8.0, 40.0, dist)); vec3 N = normalize(vec3(n.x * am, 1.0, n.y * am));
        float nv = max(dot(N, V), 0.02), F = 0.02 + 0.98 * pow(1.0 - nv, 5.0);
        vec2 ruv = vR.xy / vR.w + N.xz * vec2(0.10, 0.22) * (0.35 + 0.65 * lejos); vec3 R = uB > 0.5 ? mix(hor, top, 0.25 + 0.4 * N.x) : texture2D(uR, clamp(ruv, 0.002, 0.998)).rgb; R = min(R, vec3(3.5));
        vec2 du = (p - uRx.xy) / uRx.zw; float prof = du.x > 0.0 && du.y > 0.0 && du.y < 1.0 ? texture2D(uD, min(du, vec2(1.0))).r * 3.0 : 3.0; if (uBo < 0.5) prof = mix(3.0, prof, smoothstep(0.0, 0.12, du.x)); else if (du.x > 1.0) prof = 3.0;
        // agua clara en la orilla, honda y fría mar adentro; las crestas dejan pasar luz
        vec3 agua = mix(uA1, uA2, 1.0 - exp(-prof * 1.3)); agua *= 0.35 + 0.65 * dot(sunCol, vec3(0.33));
        agua += vec3(0.05, 0.13, 0.10) * smoothstep(0.02, 0.35, sw * 0.18 + n.x) * max(dot(-V.xz, sunDir.xz), 0.0) * sunCol;
        agua += hor * 0.10; vec3 c = mix(agua, R, clamp(0.06 + F, 0.0, 1.0));
        // camino de sol: destellos quebrados por las olas
        vec2 g2 = ola(p, 0.33, vec2(-0.03, 0.021)) + ola(p, 0.71, vec2(0.044, 0.03)) * 0.8; vec3 Ng = normalize(vec3(N.x + g2.x * 0.42 * (0.3 + 0.7 * lejos), 1.0, N.z + g2.y * 0.42 * (0.3 + 0.7 * lejos)));
        float sp = max(dot(Ng, normalize(V + sunDir)), 0.0); c += sunCol * vec3(1.1, 0.8, 0.5) * min(pow(sp, 420.0) * 5.5 + pow(sp, 60.0) * 0.22, 4.5);
        // espuma: orla en la orilla y olas que rompen
        float e1 = texture2D(uN, p * 0.16 + vec2(uT * 0.012, 0.0)).g, e2 = texture2D(uN, p * 0.5 - uT * 0.01).r; float fr = sin(prof * 9.0 - uT * 1.1 + e1 * 5.0) * 0.5 + 0.5;
        float esp = smoothstep(0.20, 0.02, prof) * smoothstep(0.35, 0.65, e2 + 0.18) + smoothstep(0.82, 0.98, fr) * smoothstep(0.95, 0.10, prof) * smoothstep(0.42, 0.62, e1 * 0.5 + e2 * 0.5);
        c = mix(c, (hor * 0.75 + sunCol * 0.42) , clamp(esp, 0.0, 0.85));
        c = mix(c, mix(hor, sunCol, 0.25) * 0.95, smoothstep(140.0, 430.0, dist) * 0.55);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
  let g; if (reg) { g = mergeGeometries(reg.planos.map(([a, b, c, d]) => { const q = new THREE.PlaneGeometry(b - a, d - c); q.rotateX(-Math.PI / 2); q.translate((a + b) / 2, SY, (c + d) / 2); return q; })); } else { const g1 = new THREE.PlaneGeometry(414, 640), g2 = new THREE.PlaneGeometry(90, 262.4); g1.translate(-233, 20, 0); g2.translate(19, -168.8, 0); g = mergeGeometries([g1, g2]); g.rotateX(-Math.PI / 2); g.translate(0, G12.sea, 0); }
  const m = new THREE.Mesh(g, mat); m.name = 'g12mar'; m.renderOrder = -5; W.group.add(m); W._g12sea = { m, rt, cam: new THREE.PerspectiveCamera(), n: 0, y: SY, reg, box: null }; g.computeBoundingBox(); W._g12sea.box = g.boundingBox;
  W.group.traverse((o) => { if (o.isMesh && o !== m && o.material.color && o.material.color.getHex() === 0x1f5a88) o.visible = false; if (o.isLight) o.layers.enable(3); });
  W.sky.layers.enable(3); scene.traverse((o) => { if (o.isLight) o.layers.enable(3); });
}
const _g12M = new THREE.Matrix4(), _g12I = new THREE.Matrix4(), _g12F = new THREE.Frustum();
const _g12p = new THREE.Vector3(), _g12f = new THREE.Vector3(), _g12B = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
function g12Reflect(W) {
  const S = W._g12sea; if (!S || !W.sky.visible) return; if (!S.m.visible) return;
  // solo cuando se mira hacia el mar; en celular, un cuadro de cada tres
  camera.updateMatrixWorld(); camera.getWorldDirection(_g12f); if (S.reg) { _g12M.multiplyMatrices(camera.projectionMatrix, _g12I.copy(camera.matrixWorld).invert()); _g12F.setFromProjectionMatrix(_g12M); if (camera.position.y < S.y || Math.abs(camera.position.x) > 60 || !S.reg.cajas.some((b) => _g12F.intersectsBox(b))) return; }
  const ang = Math.atan(Math.tan((camera.fov * Math.PI) / 360) * camera.aspect); if (!S.reg && (_g12f.x > Math.sin(ang) + 0.05 || camera.position.x > 40)) return;
  if (!g12Hi() && S.n++ % 3) return;
  const c = S.cam, y = S.y; c.fov = camera.fov; c.aspect = camera.aspect; c.near = 0.5; c.far = 600; c.updateProjectionMatrix(); c.layers.set(3);
  c.position.copy(camera.position); c.position.y = 2 * y - c.position.y; _g12p.copy(camera.position).add(_g12f); _g12p.y = 2 * y - _g12p.y; c.up.set(0, -1, 0); c.lookAt(_g12p); c.updateMatrixWorld();
  // reflejo: cámara espejada bajo el agua, con «arriba» invertido y la imagen volteada en X
  S.m.material.uniforms.uM.value.copy(_g12B).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  const rt = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate, sp = _v1.copy(W.sky.position).clone(), tm = renderer.toneMapping; renderer.shadowMap.autoUpdate = false; S.m.visible = false; W.sky.position.copy(c.position);
  renderer.setRenderTarget(S.rt); renderer.clear(); renderer.render(scene, c); renderer.setRenderTarget(rt); renderer.shadowMap.autoUpdate = sh; S.m.visible = true; W.sky.position.copy(sp); renderer.toneMapping = tm;
}

// ---------------------------------------------------------------- 8 · hojas y pasto que dejan pasar la luz
function g12Translucent(m, o) { // o: fuerza a contraluz, luz mínima en sombra, viento
  const U = g12Uniforms(), pcss = g12Has(6), hi = g12Hi(); G12.patched.push(m); m.userData.g12p = 'hoja';
  m.onBeforeCompile = (s) => {
    s.uniforms.uT = U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT; varying float vAlto;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      { vec3 b = position;
      #ifdef USE_INSTANCING
        b = ( instanceMatrix * vec4( position, 1.0 ) ).xyz;
      #endif
      vAlto = position.y; float k = ${o.pasto ? 'position.y * position.y * 0.55' : '0.05'}; transformed.x += sin( uT * 1.6 + b.x * 0.7 + b.z * 0.45 ) * k; transformed.z += cos( uT * 1.25 + b.x * 0.4 - b.z * 0.8 ) * k * 0.7; }`);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vAlto;')
      .replace('#include <normal_fragment_begin>', 'float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;\nvec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal;')
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.pasto ? 'diffuseColor.rgb *= mix( 0.35, 1.25, smoothstep( 0.0, 0.5, vAlto ) );' : '{ float ny = inverseTransformDirection( normalize( vNormal ), viewMatrix ).y; diffuseColor.rgb *= mix( 0.38, 1.0, smoothstep( -0.75, 0.75, ny ) ); }'))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
      #if NUM_DIR_LIGHTS > 0
      { // la luz entra por detrás de la hoja y sale teñida hacia la cámara
        vec3 L = directionalLights[ 0 ].direction, Vv = normalize( vViewPosition ), H = normalize( L + normal * 0.45 ); float contra = pow( saturate( dot( Vv, - H ) ), 3.0 ), envu = saturate( - dot( normal, L ) ) * 0.16 + 0.05;
        float som = ${o.pasto ? '0.6' : '0.15'};
        #ifdef USE_SHADOWMAP
        som = mix( ${o.min.toFixed(2)}, 1.0, saturate( directLight.color.r / max( directionalLights[ 0 ].color.r, 1e-3 ) ) );
        #else
        reflectedLight.directDiffuse *= ${o.pasto ? '0.9' : '0.55'};
        #endif
        reflectedLight.directDiffuse += directionalLights[ 0 ].color * pow( diffuseColor.rgb, vec3( 0.86 ) ) * ${o.pasto ? 'vec3( 1.1, 0.95, 0.38 )' : o.flor ? 'vec3( 1.0, 0.86, 0.86 )' : 'vec3( 0.92, 0.95, 0.40 )'} * ( contra * ${o.k.toFixed(2)} + envu ) * som; }
      #endif`);
    if (pcss) f = f.replace('#include <shadowmap_pars_fragment>', `#define G12_NB ${hi ? 6 : 4}\n#define G12_NP ${hi ? 9 : 6}\n` + THREE.ShaderChunk.shadowmap_pars_fragment.replace('float getShadow(', 'float g12viejo(').replace('vec2 cubeToUV', G12_SHADOW + '\n\tvec2 cubeToUV'));
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'g12hoja' + (o.pasto ? 'p' : o.flor ? 'f' : 'h') + o.k + o.min + (hi ? 'h' : 'm') + (pcss ? 's' : ''); return m;
}
function g12SprigTex() {
  return cachedTex('g12rama', () => {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = mulberry32(4);
    x.fillStyle = 'rgba(96,104,62,0)'; x.fillRect(0, 0, S, S);
    const leaf = (px, py, an, L, w, col) => { x.save(); x.translate(px, py); x.rotate(an); x.fillStyle = col; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.45, -w, L, 0); x.quadraticCurveTo(L * 0.45, w, 0, 0); x.fill(); x.strokeStyle = 'rgba(235,235,190,0.35)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(2, 0); x.lineTo(L * 0.9, 0); x.stroke(); x.restore(); };
    for (let b = 0; b < 5; b++) { const a0 = -Math.PI / 2 + (b - 2) * 0.55 + (r() - 0.5) * 0.2, L = 96 + r() * 26; x.strokeStyle = '#5a4a34'; x.lineWidth = 3; x.beginPath(); x.moveTo(S / 2, S * 0.86); const ex = S / 2 + Math.cos(a0) * L * 1.25, ey = S * 0.86 + Math.sin(a0) * L * 1.55; x.lineTo(ex, ey); x.stroke();
      for (let k = 2; k < 11; k++) { const t = k / 10.5; for (const e of [-1, 1]) leaf(lerp(S / 2, ex, t), lerp(S * 0.86, ey, t), a0 + e * (0.75 - t * 0.35) + (r() - 0.5) * 0.3, 34 + r() * 14, 7 + r() * 2.5, ['#7c8a55', '#93a068', '#67764a', '#a9b27c'][(r() * 4) | 0]); } }
    // el borde transparente toma color de hoja para que no salga halo oscuro
    const im = x.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) { d[i] = 120; d[i + 1] = 132; d[i + 2] = 84; } x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  });
}
function g12LeafMat() { const m = new THREE.MeshLambertMaterial({ color: 0xffffff, map: g12SprigTex(), alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true }); m.userData.realFor = m.map.uuid; /* sin relieve automático */ return g12Translucent(m, { k: 0.68, min: 0.2 }); }
function g12Olive(seed, W) {
  const r = mulberry32(seed), g = new THREE.Group(), hi = g12Hi(); const bark = W._g12bark || (W._g12bark = (() => { const m = new THREE.MeshStandardMaterial({ color: 0x6e5844, roughness: 0.95 }); g12Patch(m, 'roca'); return m; })());
  const leaf = W._g12leaf || (W._g12leaf = g12LeafMat());
  // tronco retorcido con surcos
  const limb = (p0, p1, r0, r1, seg = 9) => { const rad = hi ? 12 : 8, P = [], I = [], T = []; const d = p1.clone().sub(p0), up = d.clone().normalize(), sx = new THREE.Vector3(1, 0, 0.3).cross(up).normalize(), sz = up.clone().cross(sx); const bx = (r() - 0.5) * 0.5, bz = (r() - 0.5) * 0.5;
    for (let j = 0; j <= seg; j++) { const t = j / seg, c = p0.clone().addScaledVector(d, t); c.x += Math.sin(t * Math.PI) * bx; c.z += Math.sin(t * Math.PI) * bz; const R = lerp(r0, r1, Math.pow(t, 0.7)); for (let i = 0; i <= rad; i++) { const a = (i / rad) * TAU, tw = a + t * 1.6, rr = R * (0.82 + 0.26 * Math.pow(Math.abs(Math.sin(tw * 2.5 + seed)), 1.5) + 0.12 * Math.sin(tw * 5 + t * 7)); P.push(c.x + (sx.x * Math.cos(a) + sz.x * Math.sin(a)) * rr, c.y + (sx.y * Math.cos(a) + sz.y * Math.sin(a)) * rr, c.z + (sx.z * Math.cos(a) + sz.z * Math.sin(a)) * rr); T.push(i / rad, t); if (j < seg && i < rad) { const v = j * (rad + 1) + i; I.push(v, v + rad + 1, v + 1, v + 1, v + rad + 1, v + rad + 2); } } }
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setIndex(I); q.computeVertexNormals(); const m = new THREE.Mesh(q, bark); m.castShadow = m.receiveShadow = true; g.add(m); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z); const top = V((r() - 0.5) * 0.7, 1.5 + r() * 0.35, (r() - 0.5) * 0.5); limb(V(0, -0.15, 0), top, 0.46, 0.25);
  const blobs = []; const nb = 5; for (let i = 0; i < nb; i++) { const a = (i / nb) * TAU + r() * 0.7, R = 0.75 + r() * 0.65, e = V(top.x + Math.cos(a) * R, top.y + 0.75 + r() * 0.8, top.z + Math.sin(a) * R); limb(top.clone(), e, 0.15, 0.05, 4); blobs.push([e, 0.8 + r() * 0.35]); } blobs.push([V(top.x, top.y + 1.55, top.z), 0.95]);
  // copa: ramitas con hojas; las normales salen del centro para que la luz modele el volumen
  const N = hi ? 74 : 32, P = [], Q = [], T = [], CO = [], c = V(top.x, top.y + 0.75, top.z), n = V(), e = new THREE.Euler(), q = new THREE.Quaternion(), v = V();
  for (const [b, R] of blobs) for (let i = 0; i < N; i++) { n.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1).normalize(); const k = Math.pow(r(), 0.4) * R, px = b.x + n.x * k, py = b.y + n.y * k * 0.72, pz = b.z + n.z * k; e.set((r() - 0.5) * 2.2, r() * TAU, (r() - 0.5) * 2.2); q.setFromEuler(e); const s = (hi ? 0.36 : 0.4) + r() * 0.26; const nn = V(px - c.x, (py - c.y) * 1.2, pz - c.z), hondo = clamp((nn.length() - 0.35) / 1.25, 0, 1); nn.normalize(); const lz = lerp(0.3, 1.08, hondo * hondo) * (0.72 + r() * 0.42), am = r() * 0.22; // adentro de la copa, más oscuro; tono distinto por ramita
    for (const [u, w] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { v.set(u * s, w * s, 0).applyQuaternion(q); P.push(px + v.x, py + v.y, pz + v.z); Q.push(nn.x, nn.y, nn.z); T.push((u + 1) / 2, (w + 1) / 2); CO.push(lz * (0.92 + am), lz, lz * (0.95 - am)); } }
  const L = new THREE.BufferGeometry(); L.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); L.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); L.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); const lm = new THREE.Mesh(L, leaf); L.setAttribute('color', new THREE.Float32BufferAttribute(CO, 3)); lm.userData.noMerge = true; lm.castShadow = true; lm.receiveShadow = hi; g.add(lm); return g;
}
const _g12Olive = oliveTree, G12_COSTA = ERAS.findIndex((e) => e.id === 'presocraticos');
oliveTree = function (r) { const t = _g12Olive(r); const W = G12.building; if (!W || !g12Has(8) || (W.idx !== G12_COSTA && (W._g12k || 0) >= 9)) return t; const n = g12Olive(100 + (W._g12k = (W._g12k || 0) + 1) * 17, W); n.rotation.y = W._g12k * 1.7; return n; };
const _g12NewWorld = newWorld;
newWorld = function (idx) { const W = _g12NewWorld(idx); G12.building = g12Ok(idx) ? W : null; return W; };
const _g12Grass = addGrass;
addGrass = function (W, idx, sp) {
  if (G12.building !== W || !g12Has(8)) return _g12Grass(W, idx, sp);
  if (idx !== G12_COSTA) return; // en los demás mundos lo pone g12Pasto
  // matas de pasto seco: hojas curvas y finas que se mecen
  const hi = g12Hi(), nb = hi ? 11 : 8, P = [], N = [], C = [], r = mulberry32(8);
  for (let b = 0; b < nb; b++) { const a = r() * TAU, R = r() * 0.16, x = Math.cos(a) * R, z = Math.sin(a) * R, h = 0.38 + r() * 0.42, cu = 0.12 + r() * 0.26, w = 0.013 + r() * 0.008, dx = Math.cos(a + (r() - 0.5)), dz = Math.sin(a + (r() - 0.5)), sx = -dz, sz = dx; const pt = (t, s) => [x + dx * cu * t * t + sx * s * w * (1 - t * 0.85), h * t * (1 - 0.18 * t * t), z + dz * cu * t * t + sz * s * w * (1 - t * 0.85)];
    for (const [t0, t1] of [[0, 0.45], [0.45, 0.8], [0.8, 1]]) for (const [t, s] of t1 === 1 ? [[t0, -1], [t0, 1], [t1, 0]] : [[t0, -1], [t0, 1], [t1, 1], [t0, -1], [t1, 1], [t1, -1]]) { P.push(...pt(t, s)); const l = Math.hypot(dx * 0.5, 0.9, dz * 0.5); N.push((dx * 0.5) / l, 0.9 / l, (dz * 0.5) / l); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  const mat = g12Translucent(new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide }), { k: 1.3, min: 0.35, pasto: true });
  const n = hi ? 1500 : 760, im = new THREE.InstancedMesh(g, mat, n), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), sc = new THREE.Vector3(), col = new THREE.Color(); let k = 0; const rr = mulberry32(21);
  for (let i = 0; i < n * 6 && k < n; i++) { const fuera = rr() < 0.45; const cx = fuera ? (rr() < 0.6 ? -1 : 1) * (25.5 + rr() * 9) : (rr() * 2 - 1) * 23.4, cz = fuera ? -70 + rr() * 118 : -45 + rr() * 80;
    if (!fuera && (Math.abs(cx) < 4.6 || W._near(cx, cz, 1.2) || (Math.abs(cx) < 17 && rr() < 0.55))) continue; if (fuera && g12Has(1) && g12Height(cx, cz) < G12.sea + 0.55) continue; if (fuera && !g12Has(1)) continue;
    for (let j = 0; j < 5 && k < n; j++) { const x = cx + (rr() - 0.5) * 0.9, z = cz + (rr() - 0.5) * 0.9, s = 0.65 + rr() * 0.75; v.set(x, fuera ? g12Height(x, z) - 0.03 : 0, z); e.set(0, rr() * TAU, 0); m4.compose(v, q.setFromEuler(e), sc.set(s, s * (0.8 + rr() * 0.5), s)); im.setMatrixAt(k, m4); im.setColorAt(k, col.set([0xb89a52, 0x9a8a48, 0xc8ac64, 0x808044][(rr() * 4) | 0]).multiplyScalar(0.8 + rr() * 0.4)); k++; } }
  im.count = k; im.receiveShadow = hi; im.castShadow = false; W.group.add(im);
  // olivos de la costa, fuera de los muros: enmarcan el sol
  if (g12Has(1)) for (const [x, z, s] of [[-27.5, -19, 1.15], [-29.2, -30, 1.25], [-27.2, -41, 1.1], [-28.5, 3, 1.2], [-27, 17, 1.05], [28, -12, 1.2], [30, 9, 1.3], [27.5, 24, 1.1], [29, -34, 1.25]]) { const t = g12Olive(700 + Math.round(x * 7 + z * 13), W); t.scale.setScalar(s); t.position.set(x, g12Height(x, z) - 0.05, z); t.rotation.y = z; t.traverse((o) => o.layers.enable(3)); W.group.add(t); }
};

// ---------------------------------------------------------------- 9 · polvo: al caminar y flotando a contraluz
function g12Dust(W) {
  const N = g12Hi() ? 110 : 60, g = new THREE.BufferGeometry(), a = new Float32Array(N * 3), l = new Float32Array(N * 2); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('vida', new THREE.BufferAttribute(l, 2));
  const su = W.sky.material.uniforms, m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { sunCol: su.sunCol, hor: su.hor, uH: { value: 800 } }, vertexShader: 'attribute vec2 vida; uniform float uH; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); float t = vida.x; vA = t > 0.0 ? t * (1.0 - t) * 2.2 * smoothstep(0.35, 1.1, -mv.z) : 0.0; gl_PointSize = t > 0.0 ? vida.y * (1.6 - t) * uH / max(0.3, -mv.z) : 0.0; gl_Position = projectionMatrix * mv; }', fragmentShader: 'uniform vec3 sunCol, hor; varying float vA; void main(){ vec2 d = gl_PointCoord - 0.5; float r = 1.0 - smoothstep(0.05, 0.5, length(d)); if (vA * r < 0.004) discard; gl_FragColor = vec4(hor * 0.42 + sunCol * 0.30, r * r * vA * 0.42);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}' });
  const p = new THREE.Points(g, m); p.frustumCulled = false; p.renderOrder = 5; W.group.add(p); W._g12dust = { p, a, l, v: new Float32Array(N * 3), i: 0, N, acc: 0, last: null };
}
function g12DustTick(W, dt) {
  const D = W._g12dust; if (!D) return; const P = player.pos; D.p.material.uniforms.uH.value = renderer.domElement.height * 0.75;
  if (D.last && G.state === 'play') { const dx = P.x - D.last.x, dz = P.z - D.last.z, v = Math.hypot(dx, dz); if (v > 0.001 && v < 2 && P.y < 0.4) D.acc += v * 5.5; else D.acc = Math.min(D.acc, 0.9);
    while (D.acc >= 1) { D.acc--; const i = D.i++ % D.N; D.a[i * 3] = P.x - dx * 3 + (Math.random() - 0.5) * 0.5; D.a[i * 3 + 1] = 0.2; D.a[i * 3 + 2] = P.z - dz * 3 + (Math.random() - 0.5) * 0.5; D.v[i * 3] = dx * 4 + (Math.random() - 0.5) * 0.5; D.v[i * 3 + 1] = 0.25 + Math.random() * 0.35; D.v[i * 3 + 2] = dz * 4 + (Math.random() - 0.5) * 0.5; D.l[i * 2] = 1; D.l[i * 2 + 1] = 0.18 + Math.random() * 0.24; } }
  D.last = D.last || new THREE.Vector3(); D.last.copy(P); let vivo = false;
  for (let i = 0; i < D.N; i++) if (D.l[i * 2] > 0) { vivo = true; D.l[i * 2] = Math.max(0, D.l[i * 2] - dt * 0.75); for (let k = 0; k < 3; k++) { D.a[i * 3 + k] += D.v[i * 3 + k] * dt; D.v[i * 3 + k] *= 1 - dt * 1.4; } }
  D.p.visible = vivo; if (vivo) { D.p.geometry.attributes.position.needsUpdate = D.p.geometry.attributes.vida.needsUpdate = true; }
}

// ---------------------------------------------------------------- 10 · rayos de sol (a un cuarto de resolución)
const G12Rays = {
  enabled: false, needsSwap: false, clear: false, renderToScreen: false, a: null, b: null, k: 0,
  setSize(w, h) { this.w = Math.max(64, w >> 2); this.h = Math.max(64, h >> 2); if (this.a) { this.a.setSize(this.w, this.h); this.b.setSize(this.w, this.h); } },
  init() { if (this.a) return; const mk = () => new THREE.WebGLRenderTarget(this.w || 256, this.h || 256, { type: THREE.HalfFloatType, depthBuffer: false }); this.a = mk(); this.b = mk();
    this.u = { t: { value: null }, s: { value: new THREE.Vector2() }, asp: { value: 1 } };
    // 1) se queda con el cielo encendido cerca del sol; lo que está delante queda negro
    this.q1 = g12Quad('uniform sampler2D t; uniform vec2 s; uniform float asp; varying vec2 vUv; void main(){ vec3 c = min(texture2D(t, vUv).rgb, vec3(4.0)); float l = dot(c, vec3(0.3, 0.6, 0.1)); vec2 d = (vUv - s) * vec2(asp, 1.0); gl_FragColor = vec4(c * smoothstep(0.55, 1.5, l) * exp(-dot(d, d) * 5.5), 1.0); }', this.u);
    // 2) lo arrastra desde el sol hacia afuera, dos pasadas cortas
    this.u2 = { t: { value: null }, s: this.u.s, L: { value: 0.3 } };
    this.q2 = g12Quad('uniform sampler2D t; uniform vec2 s; uniform float L; varying vec2 vUv; void main(){ vec2 d = (s - vUv) * L / 12.0, p = vUv; vec3 c = vec3(0.0); float w = 1.0, q = 0.0; for (int i = 0; i < 12; i++) { c += texture2D(t, p).rgb * w; q += w; w *= 0.93; p += d; } gl_FragColor = vec4(c / q, 1.0); }', this.u2); },
  render(r, wb, rb) { const g = grade.uniforms; g.uRk.value = 0; const W = G12.W; if (!W || !W.sky.visible) return; this.init(); const sd = W.sky.material.uniforms.sunDir.value; _g12p.copy(sd).multiplyScalar(100).add(camera.position).project(camera); camera.getWorldDirection(_g12f); const f = _g12f.dot(sd); if (f < 0.15) return;
    const fade = smooth01((f - 0.15) / 0.4) * smooth01((1.7 - Math.max(Math.abs(_g12p.x), Math.abs(_g12p.y))) / 0.7), sc = W.sky.material.uniforms.sunCol.value; if (fade <= 0.01 || sc.r < 0.05) return;
    this.u.s.value.set(_g12p.x * 0.5 + 0.5, _g12p.y * 0.5 + 0.5); this.u.asp.value = camera.aspect; this.u.t.value = rb.texture; r.setRenderTarget(this.a); this.q1.render(r);
    this.u2.t.value = this.a.texture; this.u2.L.value = 0.34; r.setRenderTarget(this.b); this.q2.render(r); this.u2.t.value = this.b.texture; this.u2.L.value = 0.9; r.setRenderTarget(this.a); this.q2.render(r);
    g.uRays.value = this.a.texture; g.uRk.value = fade * 0.30 * W._g12rayos; },
  dispose() {},
};
composer.insertPass(G12Rays, 1); // después de dibujar la escena

// ---------------------------------------------------------------- 12 · color de cine (sobre la gradación que ya había)
{
  const g = grade.uniforms; g.uRays = { value: null }; g.uRk = { value: 0 }; g.uCine = { value: 0 };
  const m = grade.material; m.fragmentShader = m.fragmentShader.replace('void main(){', `uniform sampler2D uRays; uniform float uRk, uCine;
    float g12h(vec2 p){ vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    void main(){`)
    .replace('// gradación de color', `if (uRk > 0.001) c += texture2D(uRays, vUv).rgb * uRk;
      if (uCine > 0.001) { // contraste suave alrededor del gris medio, sombras frías y luces cálidas
        vec3 k = exp2((log2(max(c, 1e-4)) + 2.47) * 1.09 - 2.47); float y = dot(k, vec3(0.2126, 0.7152, 0.0722)); k *= mix(vec3(0.80, 0.97, 1.30), vec3(1.09, 1.0, 0.86), smoothstep(0.02, 0.55, y)); c = mix(c, k, uCine); }
      // gradación de color`)
    .replace('c += (n - 0.5) * 0.03 * max(c, vec3(0.05));', `float n2 = g12h(gl_FragCoord.xy + fract(time) * 517.0) + g12h(gl_FragCoord.yx + fract(time * 1.7) * 311.0) - 1.0;
      c += mix((n - 0.5) * 0.03, n2 * 0.045, uCine) * max(c, vec3(0.05));`);
  m.needsUpdate = true;
}

// ---------------------------------------------------------------- entrada, salida y cada cuadro
function g12Leave() {
  for (const m of G12.patched) { delete m.onBeforeCompile; delete m.customProgramCacheKey; delete m.userData.g12p; m.needsUpdate = true; }
  G12.patched = []; for (const j of G12.junk) j.dispose(); G12.junk = []; G12.W = null; G12.costa = false; G12Rays.enabled = false; const g = grade.uniforms; g.uRk.value = 0; g.uCine.value = 0; g.uRays.value = null;
}
function g12Enter(W) {
  G12.building = null; if (!g12Ok(W.idx)) return; const U = g12Uniforms(); G12.W = W; G12.costa = ERAS[W.idx].id === 'presocraticos'; const h = (n) => (g12Has(n) ? 1 : 0);
  U.uK.value.set(h(2), h(3), h(4), h(1)); U.uT.value = 0;
  if (G12.costa) {
    U.uSea.value = G12.sea; U.uNv.value.set(999, 0, 0.5, 0); U.uAr.value.set(0.52, 0.36, 0.21);
    if (g12Has(1)) { g12Terrain(W); g12Rocks(W); }
    if (g12Has(7)) g12Water(W);
  } else g12Mundo(W, h);
  g12BakeAO(W); g12Dress(W);
  if (g12Has(9)) g12Dust(W);
  if (!g12Hi()) W.group.traverse((o) => { if (o.isInstancedMesh && o.count > 50 && o.geometry.type === 'IcosahedronGeometry') o.castShadow = false; }); // en celular, las florcitas ya tienen su sombra de rincón
  if (g12Has(5) && W.clouds) W.clouds.visible = false;
  const c = g12Cfg(W.idx); W._g12rayos = c.rayos; G12Rays.enabled = g12Has(10) && c.rayos > 0; grade.uniforms.uCine.value = h(12) * c.cine;
}
{
  const _load = loadWorld;
  loadWorld = function (idx) { try { g12Leave(); } catch (e) { console.warn('g12', e); } const r = _load.apply(this, arguments); try { g12Enter(world); } catch (e) { console.warn('g12', e); g12Leave(); } return r; };
  const _q = applyQuality;
  applyQuality = function () { // si el equipo va lento y la calidad baja en plena partida, se apaga lo que más cuesta
    const r = _q.apply(this, arguments); const W = G12.W; if (!W || W !== world) return r;
    const baja = G.settings.quality === 'low'; if (W._g12sea) W._g12sea.m.material.uniforms.uB.value = baja ? 1 : 0; G12Rays.enabled = !baja && g12Has(10) && W._g12rayos > 0; if (!baja && W.groundMesh) W.groundMesh.material.envMapIntensity = 1; return r;
  };
  // primer paso del dibujo: aquí la cámara ya es la definitiva (primera o tercera persona, mapa o paseo)
  composer.insertPass({ enabled: true, needsSwap: false, clear: false, renderToScreen: false, setSize() {}, dispose() {}, render() {
    const W = G12.W; if (W && W === world) try {
      const t = performance.now() / 1000, d = Math.min(0.05, Math.max(0, t - (G12.t || t))); G12.t = t; const U = G12.u; U.uT.value += d;
      U.uWet.value = typeof Clima !== 'undefined' && Clima.wx === 'rain' ? Clima.wk : Math.max(0, U.uWet.value - d * 0.02); // llovió: queda mojado y se seca de a poco
      if (g12Has(5)) { if (W.horizon) g12Horizonte(W); if (W.clouds) W.clouds.visible = false; }
      if (W._realDone && W.groundMesh && W.groundMesh.material.envMapIntensity < 1) W.groundMesh.material.envMapIntensity = 1;
      if (W.sun) { W._g12sol = W._g12sol || W.theme.sunInt; U.uDia.value = 0.22 + 0.78 * clamp(W.sun.intensity / W._g12sol, 0, 1); }
      g12DustTick(W, d); g12Reflect(W);
    } catch (e) { if (!G12.err) { G12.err = true; console.warn('g12', e); } }
  } }, 0);
}
if (location.hash === '#debug' && window.__dbg) Object.assign(window.__dbg, { G12, Clima, zoneEnter, applyQuality: () => applyQuality() });

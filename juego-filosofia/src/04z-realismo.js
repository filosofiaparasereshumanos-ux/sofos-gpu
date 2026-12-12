// ============================================================================
//  REALISMO (prueba piloto): luz de entorno, relieve en las superficies,
//  sombras también en el celular y sombra de contacto bajo cada persona.
//  Se activa en todos los mundos (o solo en los de REAL_ERAS si se define una lista).
//  Para desactivarlo: Ajustes -> G.settings.realismo = false.
// ============================================================================

const REAL_ERAS = null; // null = todos los mundos
// mundos techados o de noche cerrada: sin sombras del sol, que oscurecerían todo el interior
const REAL_NO_SHADOW = new Set(['medieval']); // en esos mundos el celular queda sin sombras, como antes
const Real = {
  on: false, world: null, env: null, pmrem: null,
  nrmCache: new Map(), blobTex: null,
};

// --- relieve: mapa de normales y de rugosidad a partir de la luminancia de una imagen
function realLuma(img, size) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, size, size);
  const d = x.getImageData(0, 0, size, size).data; const L = new Float32Array(size * size);
  for (let i = 0; i < size * size; i++) L[i] = (d[i * 4] * 0.2126 + d[i * 4 + 1] * 0.7152 + d[i * 4 + 2] * 0.0722) / 255;
  return L;
}
function realMaps(srcTex, strength = 2.2, rough = 0.8) {
  const img = srcTex.image; if (!img || !(img.width || img.videoWidth)) return null;
  const key = srcTex.uuid + '|' + strength + '|' + rough; if (Real.nrmCache.has(key)) return Real.nrmCache.get(key);
  const S = Math.min(1024, Math.max(256, Math.pow(2, Math.round(Math.log2(img.width || 512)))));
  // suaviza un poco para que el relieve siga las formas grandes (juntas, vetas) y no el ruido
  const L0 = realLuma(img, S), L = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += L0[((y + j + S) % S) * S + ((x + i + S) % S)];
    L[y * S + x] = s / 9;
  }
  let mean = 0; for (let i = 0; i < L.length; i++) mean += L[i]; mean /= L.length;
  const nc = document.createElement('canvas'); nc.width = nc.height = S; const nx = nc.getContext('2d'); const ni = nx.createImageData(S, S);
  const rc = document.createElement('canvas'); rc.width = rc.height = S; const rx = rc.getContext('2d'); const ri = rx.createImageData(S, S);
  const at = (x, y) => L[((y + S) % S) * S + ((x + S) % S)];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const gx = (at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x - 1, y) + at(x - 1, y + 1));
    const gy = (at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1)) - (at(x - 1, y - 1) + 2 * at(x, y - 1) + at(x + 1, y - 1));
    let X = -gx * strength, Y = gy * strength, Z = 1; const n = Math.hypot(X, Y, Z); X /= n; Y /= n; Z /= n;
    const i = (y * S + x) * 4;
    ni.data[i] = (X * 0.5 + 0.5) * 255; ni.data[i + 1] = (Y * 0.5 + 0.5) * 255; ni.data[i + 2] = (Z * 0.5 + 0.5) * 255; ni.data[i + 3] = 255;
    // lo más oscuro (juntas, grietas) es más áspero; lo claro y liso brilla un poco
    const r = Math.min(1, Math.max(0.05, rough + (mean - L[y * S + x]) * 0.9));
    ri.data[i] = ri.data[i + 1] = ri.data[i + 2] = r * 255; ri.data[i + 3] = 255;
  }
  nx.putImageData(ni, 0, 0); rx.putImageData(ri, 0, 0);
  const mk = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = srcTex.wrapS; t.wrapT = srcTex.wrapT; t.repeat.copy(srcTex.repeat); t.offset.copy(srcTex.offset); t.anisotropy = 8; t.colorSpace = THREE.NoColorSpace; return t; };
  const out = { normal: mk(nc), rough: mk(rc) }; Real.nrmCache.set(key, out); return out;
}
// aplica el relieve a un material con textura (si la imagen ya cargó); devuelve true cuando quedó listo
function realDress(m, strength, rough) {
  if (!m || !m.isMeshStandardMaterial || !m.map) return false;
  if (m.userData.realFor === m.map.uuid) return true;
  const maps = realMaps(m.map, strength, rough); if (!maps) return false;
  m.normalMap = maps.normal; m.normalScale = new THREE.Vector2(1, 1); m.roughnessMap = maps.rough; m.roughness = 1;
  m.bumpMap = null; m.userData.realFor = m.map.uuid; m.needsUpdate = true; return true;
}

// --- sombra de contacto: un disco oscuro y difuso a los pies
function realBlobTex() {
  if (Real.blobTex) return Real.blobTex;
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.75)'); g.addColorStop(0.45, 'rgba(0,0,0,0.42)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return (Real.blobTex = new THREE.CanvasTexture(c));
}
function realBlob(r, opacity = 0.55) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2), new THREE.MeshBasicMaterial({ map: realBlobTex(), transparent: true, depthWrite: false, opacity, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.castShadow = m.receiveShadow = false; m.userData.noMerge = true; return m;
}

// --- luz de entorno: el cielo de la época ilumina y se refleja en mármol, metal y agua
function realEnv(W) {
  if (!Real.pmrem) Real.pmrem = new THREE.PMREMGenerator(renderer);
  const es = new THREE.Scene(); const sky = makeSky(W.theme); es.add(sky);
  // suelo cálido bajo el horizonte para que los reflejos de abajo no sean cielo
  const th = W.theme; const gcol = new THREE.Color(th.hemi[1]).multiplyScalar(0.8);
  const gd = new THREE.Mesh(new THREE.CircleGeometry(300, 32), new THREE.MeshBasicMaterial({ color: gcol, side: THREE.DoubleSide })); gd.rotation.x = -Math.PI / 2; gd.position.y = -6; es.add(gd);
  const rt = Real.pmrem.fromScene(es, 0.02); sky.geometry.dispose(); sky.material.dispose(); gd.geometry.dispose(); gd.material.dispose();
  return rt;
}

function realApply(W) {
  Real.on = (!REAL_ERAS || REAL_ERAS.has(ERAS[W.idx] && ERAS[W.idx].id)) && G.settings.realismo !== false && G.settings.quality !== 'low';
  Real.world = W;
  if (!Real.on) { scene.environment = null; return; }
  if (Real.env) Real.env.dispose(); Real.env = realEnv(W); scene.environment = Real.env.texture;
  const hi = G.settings.quality === 'high'; const first = !W._realLit; W._realLit = true;
  W.group.traverse((o) => {
    if (o.isHemisphereLight && first) o.intensity *= 0.9; // ahora el cielo aporta la luz ambiente
    if (o.isDirectionalLight && o.castShadow !== undefined) { if (first) o.intensity *= 1.0; o.castShadow = hi || !REAL_NO_SHADOW.has(ERAS[W.idx] && ERAS[W.idx].id); o.shadow.mapSize.set(hi ? 2048 : 1024, hi ? 2048 : 1024); o.shadow.radius = 3; }
    if (o.isMesh && o.material) for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
      if (!m.isMeshStandardMaterial) continue;
      m.envMapIntensity = m.metalness > 0.5 ? 1.0 : 0.22;
      // piedra y mármol sin textura: un poco más pulidos para que reflejen el cielo
      if (!m.map && m.roughness >= 0.5 && m.roughness <= 0.7 && m.metalness < 0.2) m.roughness = 0.48;
      m.needsUpdate = true;
    }
  });
  // sombras del sol también en calidad media (celular), con un mapa más pequeño
  renderer.shadowMap.enabled = true;
  // sombra de contacto bajo cada pensador y ciudadano, y al pie de cada columna
  for (const s of sages || []) if (s.group && !s.group.userData.blob) { const b = realBlob(0.62, 0.6); b.position.y = 0.012; s.group.add(b); s.group.userData.blob = b; }
  for (const c of citizens || []) if (c.group && !c.group.userData.blob) { const b = realBlob(0.55, 0.5); b.position.y = 0.012; c.group.add(b); c.group.userData.blob = b; }
  if (first) for (const k of W.colliders || []) if (k.t === 1 && k.r && k.r < 2.5) { const b = realBlob(k.r * 1.9, 0.38); b.position.set(k.x, 0.011, k.z); W.group.add(b); }
}
// cada cuadro: completa el relieve de las texturas que terminan de cargar
function realTick() {
  if (!Real.on || !Real.world) return;
  const W = Real.world; if (W._realDone) return; let pending = false; W._realTicks = (W._realTicks || 0) + 1;
  // el suelo pintado (img/t-N.jpg) llega después: se espera a que reemplace la textura generada
  if (W.groundMesh) { const gm = W.groundMesh.material; if (gm.map && gm.map.isCanvasTexture && W._realTicks < 900) pending = true; else { const ok = realDress(gm, 1.5, 0.95); if (ok) gm.envMapIntensity = 0.05; pending = !ok || pending; } }
  for (const m of W.paintMats || []) pending = !realDress(m, 2.4, 0.85) || pending;
  if (!W._realOther) { W._realOther = true; W.group.traverse((o) => { if (o.isMesh && o.material && !Array.isArray(o.material) && o.material.map && o.material.map.isCanvasTexture && o !== W.groundMesh && o.material !== W.groundMesh.material) realDress(o.material, 1.6, 0.8); }); }
  if (!pending) W._realDone = true;
}
{
  const _load = loadWorld;
  loadWorld = function (idx) { const r = _load.apply(this, arguments); try { realApply(world); } catch (e) { console.warn('realismo', e); } return r; };
  const _render = composer.render.bind(composer);
  composer.render = function (dt) { try { realTick(); } catch (e) { console.warn('realismo', e); } return _render(dt); };
  const _q = applyQuality;
  applyQuality = function () { const r = _q.apply(this, arguments); if (world) try { realApply(world); } catch (e) { console.warn('realismo', e); } return r; };
}

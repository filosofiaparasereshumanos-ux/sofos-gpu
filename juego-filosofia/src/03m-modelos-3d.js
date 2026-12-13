// ============================================================================
//  FILÓSOFOS EN 3D (prueba): cuerpo humano real en vez del muñeco de piezas.
//  Por mundos: Atenas completa por ahora. El modelo se genera con tools/filosofos-3d (MakeHuman + Blender)
//  y se carga cuando aparece el pensador; mientras carga, o si falla, queda el muñeco de siempre.
//  Los gestos (cabeza, brazos) siguen saliendo de Sage.update: aquí solo se copian a los huesos.
// ============================================================================
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';

// pensadores que ya tienen cuerpo 3D (archivo modelos/<id>.glb). Cada modelo se baja solo cuando
// aparece su pensador, o sea, al entrar a su mundo.
const FIG3D_IDS = ['socrates', 'protagoras', 'hipocrates', 'platon', 'aristoteles', 'tales', 'pitagoras', 'teano', 'heraclito', 'democrito', 'parmenides', 'diogenes', 'epicuro', 'pirron', 'seneca', 'epicteto', 'hipatia', 'marcoaurelio', 'agustin', 'hildegarda', 'averroes', 'dante', 'ockham', 'tomas', 'pizan', 'leonardo', 'pico', 'copernico', 'maquiavelo', 'montaigne', 'bacon', 'hobbes', 'descartes', 'spinoza', 'locke', 'hume', 'rousseau', 'kant', 'hegel', 'schopenhauer', 'kierkegaard', 'thoreau', 'marx', 'mill', 'nietzsche',
  'wittgenstein', 'frankl', 'sartre', 'beauvoir', 'camus', 'arendt', 'heidegger',
  'nezahualcoyotl', 'sorjuana', 'marti', 'paz', 'castellanos', 'freire',
  'tochihuitzin', 'macuilxochitzin', 'tecayehuatzin', 'tlacaelel',
  'incaroca', 'garcilaso', 'guamanpoma', 'pachacutec', 'machi', 'kimche', 'janequeo', 'lautaro',
  'laozi', 'mozi', 'mencio', 'banzhao', 'zhuangzi', 'confucio',
  'gargi', 'mahavira', 'nagarjuna', 'aryabhata', 'buda',
  'ptahhotep', 'ibnjaldun', 'zerayacob', 'mandela', 'maathai', 'tutu',
  'enheduanna', 'shuruppak', 'hammurabi', 'gilgamesh',
  'alkindi', 'rabia', 'aljuarismi', 'alfarabi', 'alhacen', 'avicena', 'safo', 'libai', 'rumi', 'dickinson', 'tagore', 'mistral', 'neruda', 'arquimedes', 'galileo', 'newton', 'darwin', 'lovelace', 'curie', 'einstein', 'murasaki', 'dogen', 'rikyu', 'basho', 'nishida',
  'volva', 'egill', 'aud', 'thorgeir', 'snorri', 'zaratustra', 'ciro', 'mani', 'burzoe', 'ferdousi', 'ajita', 'lucrecio', 'diderot', 'feuerbach', 'ernestinerose', 'sagan', 'russell', 'anselmo', 'maimonides', 'algazali', 'teresa', 'leibniz', 'weil', 'pascal',
  'chatelet', 'wollstonecraft', 'gouges', 'truth', 'tristan', 'stein', 'zambrano', 'solon', 'ciceron', 'lascasas', 'montesquieu', 'gandhi', 'king', 'rawls', 'bodhidharma', 'huineng', 'milarepa', 'kabir', 'mirabai', 'ramana', 'shankara', 'comenio', 'pestalozzi', 'montessori', 'freud', 'piaget', 'vygotsky', 'wjames', 'humboldt', 'leopold', 'carson', 'mendes', 'naess', 'caceres', 'lovelock', 'euclides', 'fibonacci', 'boole', 'ramanujan', 'noether', 'godel', 'turing', 'vitruvio', 'hokusai', 'beethoven', 'tolstoi', 'kandinsky', 'frida', 'schiller', 'torosentado', 'joseph', 'alcenegro', 'tewhiti', 'liliuokalani', 'unaipon', 'pacificador', 'galeno', 'vesalio', 'semmelweis', 'nightingale', 'pasteur', 'cajal', 'schweitzer', 'gorgias', 'trasimaco', 'eutidemo', 'pedrohispano', 'barnum', 'bernays', 'stebbing', 'kepler', 'cherschel', 'leavitt', 'payne', 'chandrasekhar', 'rubin', 'hawking', 'moises', 'david', 'jesus', 'mateo', 'marcos', 'lucas', 'juan', 'pablo', 'wundt', 'pavlov', 'horney', 'skinner', 'maslow', 'ainsworth', 'jung', 'bentham', 'anscombe', 'foot', 'thomson', 'noddings', 'levinas', 'rand', 'jonas', 'plotino', 'cavendish', 'elisabeth', 'berkeley', 'husserl', 'popper', 'suarez', 'vias-damasceno'];
const FIG3D = Object.fromEntries(FIG3D_IDS.map((id) => [id, 'modelos/' + id + '.glb']));
// las cinco vías reusan los modelos de sus autores (el color de la ropa viene del mundo)
for (const id of ['aristoteles', 'avicena', 'maimonides', 'anselmo', 'tomas']) FIG3D['vias-' + id] = FIG3D[id];
const FIG3D_SCALE = 1.24; // el modelo mide 1,62 m; el muñeco del juego, unos 1,95
const Fig3D = { loader: null, cache: new Map(), off: false };

function fig3dLoad(url) {
  if (!Fig3D.cache.has(url)) {
    if (!Fig3D.loader) { Fig3D.loader = new GLTFLoader(); Fig3D.loader.setMeshoptDecoder(MeshoptDecoder); }
    Fig3D.cache.set(url, new Promise((ok, fail) => Fig3D.loader.load(url, (g) => ok(g.scene), undefined, fail)));
  }
  return Fig3D.cache.get(url);
}

// hueso de referencia: el que contiene el nombre y está al lado pedido (x>0 o x<0) en reposo
function fig3dBone(root, name, side) {
  let best = null;
  root.traverse((o) => {
    if (!o.isBone || !o.name.toLowerCase().includes(name)) return;
    const p = o.getWorldPosition(new THREE.Vector3());
    if (side && Math.sign(p.x) !== side) return;
    if (!best) best = o;
  });
  return best;
}

function fig3dAttach(sage) {
  sage.m3d = null;
  const url = FIG3D[sage.data.id];
  if (!url || Fig3D.off || (G.settings && G.settings.filosofos3d === false)) return;
  sage.m3d = { ready: false };
  fig3dLoad(url).then((tpl) => {
    if (!sage.group.parent) return; // el mundo ya se cerró
    const m = skClone(tpl); m.scale.setScalar(FIG3D_SCALE); m.updateMatrixWorld(true);
    const rig = {};
    const want = { head: ['head', 0], armR: ['upperarm01', 1], armL: ['upperarm01', -1], chest: ['spine03', 0], handR: ['wrist', 1] };
    for (const k in want) {
      const b = fig3dBone(m, want[k][0], want[k][1]); if (!b) continue;
      const W = b.getWorldQuaternion(new THREE.Quaternion()); // m no tiene padre todavía: espacio del modelo
      rig[k] = { b, rest: b.quaternion.clone(), W, Wi: W.clone().invert() };
    }
    if (!rig.head || !rig.armR || !rig.armL) throw new Error('modelo sin huesos');
    // la ropa toma los colores del pensador (los mismos de su muñeco), así un solo cuerpo sirve para varios
    const look = sage.data.look || {}, tint = { tunica: look.robe, falda: look.robe, himation: look.robe2, cinto: look.robe2 };
    m.traverse((o) => {
      if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      const k = Object.keys(tint).find((n) => o.material && o.material.name.startsWith(n));
      if (k && tint[k] !== undefined) { o.material = o.material.clone(); o.material.color.setHex(tint[k]); }
    });
    const f = sage.fig;
    // el muñeco queda como esqueleto invisible: sus giros siguen marcando los gestos
    f.group.traverse((o) => { if (o.isMesh && o !== f.halo) o.visible = false; });
    // la copa (u otro objeto de la mano derecha) pasa a la mano del modelo
    const hand = f.armR.children.find((c) => c.isGroup && c.children.length);
    if (hand && rig.handR) {
      hand.traverse((o) => { if (o.isMesh) o.visible = true; });
      hand.position.set(0, 0, 0); hand.quaternion.copy(rig.handR.Wi); hand.scale.setScalar(1 / FIG3D_SCALE * 0.8);
      hand.position.set(0, 0.085, 0.035); rig.handR.b.add(hand);
    }
    f.group.add(m);
    sage.m3d = { ready: true, model: m, rig };
  }).catch((e) => { console.warn('filósofo 3D: queda el muñeco', e); sage.m3d = null; });
}

// giro del muñeco (en el espacio de la figura) -> cuaternión del hueso: rest * W⁻¹ * delta * W
const _e3 = new THREE.Euler(), _q3 = new THREE.Quaternion();
function fig3dSet(r, x, y, z) {
  if (!r) return;
  _q3.setFromEuler(_e3.set(x, y, z));
  r.b.quaternion.copy(r.rest).multiply(r.Wi).multiply(_q3).multiply(r.W);
}
function fig3dDrive(sage) {
  const f = sage.fig, R = sage.m3d.rig;
  fig3dSet(R.head, f.head.rotation.x, f.head.rotation.y, 0);
  fig3dSet(R.armR, f.armR.rotation.x + 0.25, 0, f.armR.rotation.z - 0.18);
  fig3dSet(R.armL, f.armL.rotation.x + 0.1, 0, f.armL.rotation.z + 0.18);
  if (R.chest) R.chest.b.scale.set(1, 1, 1).multiplyScalar(f.body.scale.y);
}

const _sageUpdate3d = Sage.prototype.update;
Sage.prototype.update = function (dt, t, player, inDuel) {
  if (this.m3d === undefined) fig3dAttach(this);
  _sageUpdate3d.call(this, dt, t, player, inDuel);
  if (this.m3d && this.m3d.ready) fig3dDrive(this);
};

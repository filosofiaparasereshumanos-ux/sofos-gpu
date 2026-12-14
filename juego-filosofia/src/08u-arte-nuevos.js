// ============================================================================
//  ARTE DE LA PLAZA DE LAS DECISIONES Y DEL ÁRBOL DE LA FILOSOFÍA: retratos de sus
//  pensadores (img/retratos-40.jpg) y cuadros de sus lugares (img/lugares-38/39.jpg).
// ============================================================================
{
  const set = (era, ids) => { const ei = ERAS.findIndex((e) => e.id === era); if (ei >= 0) ids.forEach((id, k) => { PLACE_ART[id] = [ei, k, ids.length]; }); };
  set('etica', ['via-tranvia', 'estanque-singer', 'calculadora-bentham', 'tribunal-nuremberg', 'informe-belmont', 'velo-ignorancia', 'taller-virtudes', 'coche-autonomo']);
  set('conceptos', ['liceo-aristoteles', 'carta-descartes', 'escuela-salamanca', 'circulo-viena', 'cuarto-chino', 'arbol-ramas', 'sala-opuestos', 'sala-conceptos']);
  ['bentham', 'anscombe', 'foot', 'thomson', 'noddings', 'levinas', 'jonas', 'plotino', 'cavendish', 'elisabeth', 'berkeley', 'husserl', 'popper', 'suarez'].forEach((id, k) => { SPRITES['p-' + id] = ['img/retratos-40.jpg', k % 7, Math.floor(k / 7), 7, 2]; });
}

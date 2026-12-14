// ============================================================================
//  ERRORES Y REPORTES
//  · Si algo falla en el celular de alguien, se cuenta de forma anónima (como las
//    estadísticas): solo el comienzo del mensaje de error, sin datos de la persona.
//  · Botón «⚠️ Reportar un error» en la conversación con un pensador y en cada
//    lugar: el jugador elige qué pasa (un dato incorrecto, algo que no funciona) y
//    se suma un contador con el pensador o el lugar. Se ve en estadisticas.html.
// ============================================================================
const Errores = {
  n: 0,
  slug(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 24) || 'desconocido'; },
  log(msg) { if (this.n >= 4) return; this.n++; try { Metricas.hit('error', this.slug(msg)); } catch (e) { /* nada */ } },
  T: {
    btn: '⚠️ Reportar un error', h: '¿Qué encontraste?', thanks: 'Gracias: tu aviso llegó al autor del juego (de forma anónima). Así el juego mejora.',
    opts: [['dato', '📚 Un dato o una cita incorrecta'], ['falla', '🛠️ Algo no funciona o me quedé atrapado'], ['texto', '✏️ Un error de redacción o traducción'], ['otro', document.documentElement.lang === 'en' ? '💬 Something else' : '💬 Otra cosa']],
  },
  report(id) {
    let el = document.getElementById('rep'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'rep'; el.className = 'nb'; el.innerHTML = '<div class="nb-card rep-card" role="dialog"><button class="ls-x pn-x" aria-label="✕">✕</button><h3></h3><div class="rep-o"></div></div>';
    el.querySelector('h3').textContent = this.T.h; el.querySelector('.pn-x').addEventListener('click', () => el.remove());
    const box = el.querySelector('.rep-o');
    for (const [k, t] of this.T.opts) { const b = document.createElement('button'); b.className = 'ans'; b.textContent = t; b.addEventListener('click', () => {
      try { Metricas.hit('rep_' + k, this.slug(id)); Metricas.flush(); } catch (e) { /* nada */ } Audio.click && Audio.click(); el.remove(); toast(this.T.thanks); }); box.appendChild(b); }
    document.body.appendChild(el);
  },
  add(box, id, cls) { if (!box || box.querySelector('.rep-b')) return; const b = document.createElement('button'); b.className = 'rep-b ' + (cls || ''); b.textContent = this.T.btn; b.addEventListener('click', (e) => { e.stopPropagation(); this.report(id); }); box.appendChild(b); },
};
window.addEventListener('error', (e) => Errores.log((e && e.message) || 'error'));
window.addEventListener('unhandledrejection', (e) => Errores.log('promesa ' + ((e && e.reason && e.reason.message) || '')));
{
  // en la conversación con un pensador (y con los ciudadanos)
  const o0 = Talk.options.bind(Talk); Talk.options = function () { o0(); try { if (this.data && !this.npc) Errores.add(document.getElementById('tk-ops'), this.data.id, 'tk-op'); } catch (e) { /* nada */ } };
  const n0 = Talk.npcOptions && Talk.npcOptions.bind(Talk); if (n0) Talk.npcOptions = function () { const r = n0(); try { if (this.npc) Errores.add(document.getElementById('tk-ops'), this.npc.id, 'tk-op'); } catch (e) { /* nada */ } return r; };
  // en cada lugar
  const p0 = Places.open.bind(Places); Places.open = function (poi) { const r = p0(poi); try { const f = document.querySelector('#place .ls-foot'); if (f && poi) { f.querySelectorAll('.rep-b').forEach((x) => x.remove()); Errores.add(f, poi.id, 'aid'); } } catch (e) { /* nada */ } return r; };
  const st = document.createElement('style');
  st.textContent = '#rep{z-index:95}.rep-card{max-width:440px}.rep-card h3{font-family:var(--display);font-weight:normal;color:#ffe2a0;margin:2px 34px 10px 0}.rep-o .ans{width:100%;margin:5px 0;text-align:left}.rep-b{opacity:.75;font-size:.85rem}';
  document.head.appendChild(st);
}
if (location.hash === '#debug') window.__err = Errores;

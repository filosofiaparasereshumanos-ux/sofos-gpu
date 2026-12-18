// ============================================================================
//  PORTADA MÁS SIMPLE: a la vista quedan JUGAR, el dilema del día, los mundos
//  destacados, el recorrido y las misiones. Todo lo demás (evento semanal, libro,
//  frase, museo, Biblia, torneo, oráculo, reto, aula, avatar, en línea…) se
//  agrupa en «Más para explorar», que se despliega con un toque.
// ============================================================================
const PortadaSimple = {
  KEY: 'odisea-razon.portada-mas',
  T: { more: '✨ Más para explorar', moreS: 'Evento semanal, museo, torneo, modo aula, reto, avatar y más', less: document.documentElement.lang === 'en' ? '✨ Show less' : '✨ Menos' },
  build() {
    const play = document.getElementById('b-play'); const mb = document.getElementById('b-more'); if (!play || !mb) return;
    let box = document.getElementById('t-extra');
    if (!box) {
      const btn = document.createElement('button'); btn.id = 't-extra-b'; btn.innerHTML = '<strong></strong><small></small>';
      box = document.createElement('div'); box.id = 't-extra';
      const open = !!store.get(this.KEY, false); box.hidden = !open; this.label(btn, open);
      btn.addEventListener('click', () => { Audio.click && Audio.click(); box.hidden = !box.hidden; store.set(this.KEY, !box.hidden); this.label(btn, !box.hidden); });
      mb.before(btn); mb.before(box);
    }
    // todo lo que esté entre los destacados y el botón, salvo «Continuar», va al desplegable
    const keep = new Set(['b-play', 'b-continue', 't-dest', 't-oeste', 'b-share', 't-extra-b', 't-extra', 'b-lang2', 't-timeline', 'inst-card', 'ac-hero', 'bus-title']);
    let n = play.nextElementSibling;
    while (n && n !== document.getElementById('t-extra-b')) { const nx = n.nextElementSibling; if (!keep.has(n.id)) box.appendChild(n); n = nx; }
  },
  label(btn, open) { btn.querySelector('strong').textContent = open ? this.T.less : this.T.more; btn.querySelector('small').textContent = open ? '' : this.T.moreS; },
};
{
  setTimeout(() => PortadaSimple.build(), 700); setInterval(() => PortadaSimple.build(), 2000);
  const st = document.createElement('style');
  st.textContent = '#t-extra-b{display:flex;flex-direction:column;align-items:center;gap:2px;width:min(440px,92vw);margin:12px auto 0;padding:10px 14px;border-radius:14px;border:1.5px dashed rgba(232,176,74,.6);background:rgba(20,14,6,.6);color:#ffe2a0;cursor:pointer;font-family:var(--body,Georgia)}#t-extra-b strong{font-size:1rem}#t-extra-b small{color:#d8c8a0;font-size:.8rem}'
    + '#t-extra{display:flex;flex-direction:column;align-items:stretch;gap:0}#t-extra[hidden]{display:none}';
  document.head.appendChild(st);
}

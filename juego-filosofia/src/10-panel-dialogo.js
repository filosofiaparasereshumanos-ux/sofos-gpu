// ============================================================================
//  PANEL DE CONVERSACIÓN PASO A PASO
//  Las opciones de la conversación con un pensador (que arman varios módulos)
//  se ordenan en tres pasos: 1 · Conoce (quién es y qué pensaba), 2 · Dialoga
//  (piensa con él o ella) y 3 · Desafía (el debate y el encargo). Se ve un paso a
//  la vez, con una opción destacada, tarjetas con su explicación, el botón
//  «Siguiente» y un pie discreto (invitar, reportar, adiós). Cada pensador abre
//  en el primer paso que te falta. Solo reordena: cada botón conserva su acción.
//  Va al final (10-…) para envolver Talk.options después de todos los demás.
// ============================================================================
const PasoDialogo = {
  KEY: 'odisea-razon.pasos-charla',
  EN: document.documentElement.lang === 'en',
  T: {
    es: {
      steps: ['Conoce', 'Dialoga', 'Desafía'], sacred3: 'Repasa', next: (s) => `Siguiente: ${s}`, of: (a) => `Paso ${a} de 3`,
      won: '✓ Ya ganaste este debate. Si quieres, vuelve a dialogar o conversa con otro pensador.',
      sub: {
        quien: 'Su vida, en breve', idea: 'Lo esencial de su pensamiento', mas: 'Su historia, parte por parte', anec: 'Un momento curioso de su vida',
        frase: 'Sus palabras más recordadas', leccion: 'Toda su lección, narrada con su voz', versus: 'Mira cómo discuten los dos', vias: 'La explicación animada',
        parabola: 'Una de sus parábolas', dialogo: 'Toma postura y defiéndela con razones', postura: 'Discute una pregunta abierta', juicio: 'Ponte en su lugar ante el tribunal',
        duo: 'Compara dos escuelas de pensamiento', cuaderno: 'Escribe lo que piensas tú', ai: 'Hazle cualquier pregunta',
        debate: 'Responde sus preguntas y gana el debate', debateS: 'Responde y muestra lo que comprendiste', encargo: 'Una misión en esta época',
      },
    },
    en: {
      steps: ['Discover', 'Dialogue', 'Challenge'], sacred3: 'Review', next: (s) => `Next: ${s}`, of: (a) => `Step ${a} of 3`,
      won: '✓ You already won this debate. You can dialogue again or talk to another thinker.',
      sub: {
        quien: 'Their life, in brief', idea: 'The core of their thought', mas: 'Their story, part by part', anec: 'A curious moment of their life',
        frase: 'Their best-remembered words', leccion: 'Their whole lesson, in their voice', versus: 'Watch the two of them argue', vias: 'The animated explanation',
        parabola: 'One of the parables', dialogo: 'Take a stance and back it with reasons', postura: 'Argue an open question', juicio: 'Stand in their place before the court',
        duo: 'Compare two schools of thought', cuaderno: 'Write what you think', ai: 'Ask them anything',
        debate: 'Answer their questions and win the debate', debateS: 'Answer and show what you understood', encargo: 'A mission in this era',
      },
    },
  },
  // a qué paso va cada opción, y su icono
  PASO: { quien: 0, idea: 0, mas: 0, anec: 0, frase: 0, leccion: 0, versus: 0, vias: 0, parabola: 0, dialogo: 1, postura: 1, juicio: 1, duo: 1, cuaderno: 1, ai: 1, debate: 2, encargo: 2 },
  ICON: { quien: '👤', idea: '💡', mas: '📖', anec: '✦', frase: '❝', leccion: '🎧', versus: '🎬', vias: '▶', parabola: '📜', dialogo: '💬', postura: '🗣', juicio: '⚖', duo: '⇄', cuaderno: '✎', ai: '✨', debate: '⚔', encargo: '📜' },
  STAR: ['leccion', 'dialogo', 'debate'],
  t() { return this.T[this.EN ? 'en' : 'es']; },
  all() { const o = store.get(this.KEY, {}); return o && typeof o === 'object' ? o : {}; },
  mark(id, paso, k) {
    const all = this.all(); const e = all[id] || (all[id] = { c: [] });
    if (paso === 0 && k && !e.c.includes(k)) e.c.push(k); if (paso === 1 && /^(duo|juicio|postura|ai)$/.test(k)) e.p = 1; // el diálogo y el cuaderno cuentan al terminarlos
    store.set(this.KEY, all);
  },
  // ¿qué pasos ya hizo el jugador con este pensador?
  done(T) {
    const d = T.data, s = T.sage, e = this.all()[d.id] || { c: [] }; const r = [false, false, false];
    r[0] = e.c.length >= 2 || e.c.includes('leccion') || (typeof Explica !== 'undefined' && Explica.heard(d.id));
    const po = store.get(typeof POSTURA_KEY !== 'undefined' ? POSTURA_KEY : '', {}) || {}; const cu = typeof Cuaderno !== 'undefined' ? Cuaderno.all() : {};
    r[1] = !!e.p || !!po[d.id] || !!cu[d.id];
    r[2] = s.state === 'defeated';
    return r;
  },
  keyOf(b) {
    if (b.dataset.k) return b.dataset.k;
    const c = b.classList;
    if (c.contains('share')) return 'invitar'; if (c.contains('rep-b')) return 'reportar'; if (c.contains('duo-op')) return 'duo'; if (c.contains('vias-op')) return 'vias';
    if (c.contains('bye')) return 'bye';
    return '';
  },
  clean(t) { return t.replace(/^[^\p{L}\p{N}¿¡«"]+/u, '').trim(); },
  build(T) {
    const box = document.getElementById('tk-ops'); if (!box) return;
    const d = T.data, sacred = typeof isSacred === 'function' && isSacred();
    const tx = this.t(); const names = tx.steps.slice(); if (sacred) names[2] = tx.sacred3;
    const btns = [...box.children].filter((b) => b.tagName === 'BUTTON');
    const groups = [[], [], []], foot = [];
    for (const b of btns) {
      const k = this.keyOf(b);
      if (k === 'invitar' || k === 'reportar' || k === 'bye') { foot.push([k, b]); continue; }
      groups[this.PASO[k] ?? 0].push([k, b]);
    }
    const done = this.done(T);
    // el paso que se muestra: el mismo mientras dure la conversación; si no, el primero que falta
    // solo los pasos que tienen algo (p. ej. con Jesús no hay «Dialoga»)
    const vis = [0, 1, 2].filter((i) => groups[i].length || (i === 2 && done[2])); if (!vis.length) vis.push(0);
    if (!T._pd || T._pd.id !== d.id || !vis.includes(T._pd.st)) { const st = vis.find((i) => !done[i]); T._pd = { id: d.id, st: st ?? vis[0] }; }
    const quest = groups[2].some(([k]) => k === 'encargo');
    box.innerHTML = ''; box.classList.add('pd-on');
    // pasos
    const nav = document.createElement('div'); nav.className = 'pd-steps'; nav.setAttribute('role', 'tablist');
    const panes = [];
    vis.forEach((i, pos) => {
      const n = names[i]; const b = document.createElement('button'); b.dataset.i = i; b.type = 'button'; b.className = 'pd-step' + (done[i] ? ' done' : '') + (i === 2 && quest && !done[2] ? ' dot' : '');
      b.setAttribute('role', 'tab'); b.innerHTML = '<i></i><span></span>'; b.querySelector('i').textContent = done[i] ? '✓' : String(pos + 1); b.querySelector('span').textContent = n;
      b.addEventListener('click', () => { if (T._pd.st === i) return; Audio.click && Audio.click(); this.show(T, i); });
      nav.appendChild(b);
    });
    box.appendChild(nav);
    vis.forEach((i, pos) => {
      const g = groups[i]; const pane = document.createElement('div'); pane.className = 'pd-pane'; pane.dataset.i = i; pane.setAttribute('role', 'tabpanel');
      const star = g.find(([k]) => k === this.STAR[i]) || (i === 1 && g.find(([k]) => k === 'juicio' || k === 'postura'));
      const rest = g.filter((x) => x !== star);
      if (star) pane.appendChild(this.card(star, true, sacred));
      if (rest.length) { const grid = document.createElement('div'); grid.className = 'pd-grid'; rest.forEach((x) => grid.appendChild(this.card(x, false, sacred))); if (rest.length % 2) grid.lastChild.classList.add('wide'); pane.appendChild(grid); }
      if (!g.length) { const p = document.createElement('p'); p.className = 'pd-empty'; p.textContent = i === 2 && done[2] ? tx.won : '—'; pane.appendChild(p); }
      const nxt = vis[pos + 1];
      if (nxt !== undefined) {
        const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'pd-next'; nx.textContent = tx.next(names[nxt]) + ' →';
        nx.addEventListener('click', () => { Audio.click && Audio.click(); this.show(T, nxt); }); pane.appendChild(nx);
      }
      // progreso: lo que el jugador toca en los pasos 1 y 2
      pane.addEventListener('click', (ev) => { const b = ev.target.closest('.tk-op'); if (!b || i > 1) return; try { this.mark(d.id, i, this.keyOf(b)); } catch (e) { /* nada */ } }, true);
      panes.push(pane); box.appendChild(pane);
    });
    if (foot.length) {
      const f = document.createElement('div'); f.className = 'pd-foot';
      for (const k of ['invitar', 'reportar', 'bye']) for (const [kk, b] of foot) if (kk === k) { b.classList.add('pd-f-' + k); if (k === 'reportar') b.textContent = b.textContent.replace(/ un error$| a bug$/i, ''); if (k === 'invitar') b.textContent = b.textContent.replace(/ a conocerme$| to meet me$/i, ''); f.appendChild(b); }
      box.appendChild(f);
    }
    this.show(T, T._pd.st, true);
  },
  card([k, b], star, sacred) {
    const label = this.clean(b.textContent); const sub = (k === 'debate' && sacred ? this.t().sub.debateS : this.t().sub[k]) || '';
    b.classList.add('pd-card'); if (star) b.classList.add('star');
    b.innerHTML = '<i class="pd-ic"></i><span class="pd-tx"><b></b><small></small></span>';
    b.querySelector('.pd-ic').textContent = this.ICON[k] || '•'; b.querySelector('b').textContent = label; b.querySelector('small').textContent = sub;
    if (!sub) b.querySelector('small').remove();
    b.setAttribute('aria-label', label);
    return b;
  },
  show(T, i, first) {
    const box = document.getElementById('tk-ops'); if (!box || !box.classList.contains('pd-on')) return;
    T._pd.st = i;
    box.querySelectorAll('.pd-step').forEach((b) => { const on = +b.dataset.i === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
    box.querySelectorAll('.pd-pane').forEach((p) => { const on = +p.dataset.i === i; p.hidden = !on; if (on && !first) { p.classList.remove('in'); void p.offsetWidth; p.classList.add('in'); } });
    if (!first) { const card = box.closest('.talk-card'); const nav = box.querySelector('.pd-steps'); if (card && nav && nav.getBoundingClientRect().top < card.getBoundingClientRect().top) nav.scrollIntoView({ block: 'nearest' }); }
  },
};
{
  const o0 = Talk.options;
  Talk.options = function () {
    o0.call(this);
    try { if (!this.npc && this.data && this.mode === 'main') PasoDialogo.build(this); } catch (e) { console.warn('pasos', e); }
  };
  // en las demás pantallas de la conversación (encargo, diálogo, explicación…) las opciones vuelven a ser una lista
  const r0 = Talk.renderOps;
  Talk.renderOps = function (ops) { const box = document.getElementById('tk-ops'); if (box) box.classList.remove('pd-on'); return r0.call(this, ops); };
  const c0 = Talk.close;
  Talk.close = function (keep) { if (!keep) this._pd = null; return c0.call(this, keep); };
  const op0 = Talk.open;
  Talk.open = function (sage) { this._pd = null; return op0.call(this, sage); };
  const st = document.createElement('style');
  st.textContent = [
    '#tk-ops.pd-on{display:block;margin-top:12px}',
    '.pd-steps{display:flex;gap:6px;margin:0 0 12px;padding:4px;border-radius:16px;background:rgba(0,0,0,.28);border:1px solid rgba(214,168,74,.22)}',
    '.pd-step{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center;gap:7px;padding:8px 6px;border:0;border-radius:12px;background:none;color:var(--parchment-dim);font-family:var(--display);font-size:.86rem;letter-spacing:.06em;cursor:pointer;position:relative;transition:background .2s,color .2s}',
    '.pd-step i{flex:0 0 auto;display:grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1px solid rgba(214,168,74,.55);font-style:normal;font-family:var(--body);font-size:.82rem;line-height:1}',
    '.pd-step span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pd-step.on{background:linear-gradient(180deg,rgba(214,168,74,.32),rgba(214,168,74,.14));color:var(--gold-bright);box-shadow:inset 0 0 0 1px rgba(255,211,106,.45)}',
    '.pd-step.on i{background:var(--gold);border-color:var(--gold);color:#1a1408}',
    '.pd-step.done i{background:rgba(92,196,154,.2);border-color:var(--right);color:#bff0d8}',
    '.pd-step.done.on i{background:var(--right);color:#0d1a14}',
    '.pd-step.dot::after{content:"";position:absolute;top:5px;right:8px;width:7px;height:7px;border-radius:50%;background:#ffb347;box-shadow:0 0 6px #ffb347}',
    '.pd-pane.in{animation:pdIn .28s ease-out}@keyframes pdIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
    '#tk-ops .pd-card{display:flex;align-items:center;gap:10px;width:100%;margin:0;padding:10px 12px;text-align:left;border-radius:14px;border:1px solid rgba(214,168,74,.28);background:rgba(255,255,255,.035);color:var(--parchment);font-family:var(--body);letter-spacing:0;font-size:1rem;line-height:1.2;transition:background .2s,border-color .2s,transform .1s}',
    '#tk-ops .pd-card:hover{border-color:var(--gold);background:rgba(214,168,74,.12)}#tk-ops .pd-card:active{transform:scale(.98)}',
    '.pd-ic{flex:0 0 auto;display:grid;place-items:center;width:34px;height:34px;border-radius:50%;background:rgba(214,168,74,.12);border:1px solid rgba(214,168,74,.3);font-style:normal;font-size:1.02rem;color:var(--gold-bright)}',
    '.pd-tx{display:flex;flex-direction:column;gap:2px;min-width:0}.pd-tx b{font-weight:500}.pd-tx small{font-size:.8rem;color:var(--parchment-dim);font-style:italic;line-height:1.2}',
    '#tk-ops .pd-card.star{padding:14px 14px;margin-bottom:8px;border-color:var(--gold);background:linear-gradient(120deg,rgba(214,168,74,.26),rgba(214,168,74,.08));box-shadow:0 4px 18px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,230,160,.18)}',
    '#tk-ops .pd-card.star .pd-ic{width:44px;height:44px;font-size:1.3rem;background:var(--gold);color:#1a1408;border-color:var(--gold-bright)}',
    '#tk-ops .pd-card.star b{font-family:var(--display);font-weight:normal;letter-spacing:.05em;font-size:1.04rem;color:var(--gold-bright)}#tk-ops .pd-card.star small{font-size:.86rem;color:#d9c9a3}',
    '#tk-ops .pd-card.quest:not(.star){border-color:rgba(240,184,90,.6);background:rgba(240,184,90,.1)}#tk-ops .pd-card.quest b{color:#ffd98a;font-family:var(--body)}',
    '#tk-ops .pd-card.ai:not(.star){border-color:rgba(143,233,255,.45)}#tk-ops .pd-card.duo-op{border-color:rgba(214,168,74,.28) !important}#tk-ops .pd-card.duo-op:hover{border-color:var(--gold) !important}',
    '.pd-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pd-grid .wide{grid-column:1/-1}',
    '.pd-grid .pd-card{min-height:54px}',
    '.pd-empty{margin:4px 2px 8px;color:#bfe6a8;font-size:1rem}',
    '.pd-next{display:block;width:100%;margin:10px 0 0;padding:10px 12px;border-radius:14px;border:1px dashed rgba(214,168,74,.55);background:none;color:var(--gold);font-family:var(--display);letter-spacing:.08em;font-size:.86rem;cursor:pointer}',
    '.pd-next:hover{background:rgba(214,168,74,.1);border-style:solid}',
    '.pd-foot{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;margin-top:12px;padding-top:10px;border-top:1px solid rgba(214,168,74,.18)}',
    '#tk-ops .pd-foot .tk-op{padding:7px 12px;font-size:.9rem;border-radius:999px;border:1px solid transparent;background:none;color:var(--parchment-dim);opacity:1;white-space:nowrap}',
    '#tk-ops .pd-foot .pd-f-invitar{color:#bff5d4;border-color:rgba(37,211,102,.45);background:rgba(37,211,102,.08)}',
    '#tk-ops .pd-foot .pd-f-bye{color:var(--parchment);border-color:rgba(214,168,74,.3)}',
    '@media (max-width:420px){#tk-ops .pd-foot .tk-op{padding:6px 10px;font-size:.84rem}.pd-foot{gap:4px}.pd-step{font-size:.8rem;gap:5px;padding:8px 4px}.pd-grid .pd-card{padding:9px 10px;gap:8px}.pd-ic{width:30px;height:30px;font-size:.95rem}.pd-tx b{font-size:.96rem}.pd-tx small{font-size:.76rem}}',
    '@media (min-width:700px){.pd-grid{grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}.pd-grid .wide{grid-column:auto}}',
  ].join('');
  document.head.appendChild(st);
}
if (location.hash === '#debug') window.__pasos = PasoDialogo;

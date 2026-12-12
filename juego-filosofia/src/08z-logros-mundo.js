// ============================================================================
//  LOGRO DE MUNDO: al vencer al maestro de una época, el viajero recibe una
//  imagen vertical (1080×1920, para historias de Instagram o WhatsApp) con un
//  pensador de ese mundo, una de sus frases con su fuente y la marca del juego.
//  · La frase de cada mundo está elegida a mano (LOGRO_FRASES) entre FRASES:
//    se prefieren citas con obra conocida. Si la frase es una tradición o una
//    paráfrasis, la tarjeta lo dice. Los mundos que no están en la lista usan
//    la primera frase con fuente del maestro, o ninguna.
//  · Aparece al volver a jugar después de la tarjeta del concepto (o de la
//    lección), con «Compartir», «Descargar» y «Seguir».
//  Archivo propio: solo se engancha a Duel.showConcept, sin cambiar otros.
// ============================================================================
// por mundo: who = pensador (su retrato y su frase), i = índice en FRASES[who],
// autor = cómo se firma si no es el propio pensador ('' = solo la fuente), src = fuente si hay que precisarla, tipo = 'tradición' o 'paráfrasis' si no es cita literal,
// foto = otro retrato del mismo pensador
const LOGRO_FRASES = {
  presocraticos: { who: 'parmenides', i: 1 }, atenas: { who: 'aristoteles', i: 2 }, helenismo: { who: 'marcoaurelio', i: 1 },
  medieval: { who: 'tomas', i: 1 }, renacimiento: { who: 'bacon', i: 1 }, modernidad: { who: 'kant', i: 0 },
  xix: { who: 'nietzsche', i: 1 }, contemporanea: { who: 'heidegger', i: 0 }, latinoamerica: { who: 'freire', i: 0 },
  mexicas: { who: 'tochihuitzin', i: 0 }, incas: { who: 'guamanpoma', i: 1 }, mapuche: { who: 'lautaro', i: 1, autor: '', src: 'Grito mapuche', tipo: 'tradición' },
  china: { who: 'confucio', i: 0 }, india: { who: 'buda', i: 1 }, africa: { who: 'mandela', i: 2 },
  sumer: { who: 'gilgamesh', i: 0, autor: '' }, islam: { who: 'alkindi', i: 0 }, poetas: { who: 'neruda', i: 1 },
  ciencia: { who: 'einstein', i: 0 }, japon: { who: 'dogen', i: 0 }, vikingos: { who: 'snorri', i: 1, autor: '' },
  persia: { who: 'ferdousi', i: 0 }, ateos: { who: 'russell', i: 1 }, teistas: { who: 'pascal', i: 0 },
  pensadoras: { who: 'zambrano', i: 1 }, justicia: { who: 'rawls', i: 0 }, misticos: { who: 'shankara', i: 1, autor: '', src: 'Chandogya Upanishad, frase central de la enseñanza de Shankara' },
  mente: { who: 'wjames', i: 0 }, tierra: { who: 'leopold', i: 0 }, numeros: { who: 'turing', i: 2 },
  belleza: { who: 'schiller', i: 0 }, pueblos: { who: 'alcenegro', i: 1 }, cuidado: { who: 'schweitzer', i: 0 },
  falacias: { who: 'gorgias', i: 0 }, cosmos: { who: 'hawking', i: 0 }, biblia: { who: 'pablo', i: 1 },
  coran: { who: 'mushaf', i: 1, autor: '' }, psicologia: { who: 'jung', i: 0 }, etica: { who: 'jonas', i: 0 },
  conceptos: { who: 'plotino', i: 1 }, vias: { who: 'vias-tomas', i: 0, foto: 'tomas' },
};
const Logro = {
  pend: null, busy: false,
  T: {
    top: 'MUNDO COMPLETADO', topSac: 'CAMINO RECORRIDO', title: '¡Completaste «⟦0⟧»!', sub: 'Tu logro está listo para compartir en tus historias.',
    share: '📲 Compartir', down: '⬇ Descargar imagen', go: 'Seguir', making: 'Preparando tu imagen…',
    saved: 'Imagen guardada: súbela a tu historia de Instagram o envíala por WhatsApp.',
    by: 'Lo completó ⟦0⟧', beat: '⟦0⟧ pensadores vencidos', beatSac: '⟦0⟧ voces escuchadas', dare: '¿Te atreves con este mundo?',
    shareText: '🏛 Completé «⟦0⟧» en Odisea de la Razón, el juego gratis de filosofía. ¿Te atreves? Entra directo aquí:',
    trad: 'tradición', para: 'paráfrasis',
  },
  f(s, ...a) { return s.replace(/⟦(\d)⟧/g, (_, i) => a[i] ?? ''); },
  // ---------------------------------------------------------------- la frase de un mundo
  pick(idx) {
    const e = ERAS[idx]; if (!e) return null; const S = SAGE_BY_ID(); const boss = e.sages.find((s) => s.boss) || e.sages[0];
    let c = LOGRO_FRASES[e.id];
    if (!c || !S[c.who] || typeof FRASES === 'undefined' || !FRASES[c.who] || !FRASES[c.who][c.i]) {
      // mundo sin elección a mano: la primera frase del maestro que tenga obra conocida
      const L = (typeof FRASES !== 'undefined' && FRASES[boss.id]) || []; const j = L.findIndex((f) => !/atribuid|tradici|resumen|idea|película/i.test(f[1]));
      c = j >= 0 ? { who: boss.id, i: j } : { who: boss.id, i: -1 };
    }
    const d = (S[c.who] && S[c.who].d) || boss; const fr = c.i >= 0 && FRASES[c.who] ? FRASES[c.who][c.i] : null;
    let tipo = c.tipo || ''; if (fr && !tipo && /resumen|idea central|idea de/i.test(fr[1])) tipo = 'paráfrasis';
    return { d, foto: c.foto || c.who, text: fr ? fr[0] : '', src: c.src || (fr ? fr[1] : ''), autor: c.autor != null ? c.autor : d.name, tipo };
  },
  stats(idx) { const e = ERAS[idx]; return { n: e.sages.filter((s) => G.codex.has(s.id)).length, t: e.sages.length }; },
  // ---------------------------------------------------------------- la imagen
  async card(idx) {
    const e = ERAS[idx], P = this.pick(idx); const W = 1080, H = 1920; const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d');
    const disp = '"Marcellus SC", "Marcellus", Georgia, serif', body = '"EB Garamond", Georgia, serif'; const cx = W / 2;
    try { await document.fonts.ready; } catch (er) { /* nada */ }
    const [bg, por, logo] = await Promise.all([Share.img(ART.era(idx)), Share.portrait(P.foto), Share.loadLogo()]);
    // fondo: el paisaje de la época, oscurecido; si no hay, un degradado cálido
    const g0 = x.createLinearGradient(0, 0, 0, H); g0.addColorStop(0, '#2a1d10'); g0.addColorStop(1, '#0c0804'); x.fillStyle = g0; x.fillRect(0, 0, W, H);
    if (bg) { const k = Math.max(W / bg.width, H / bg.height) * 1.04; const bw = bg.width * k, bh = bg.height * k; x.filter = 'blur(4px) saturate(1.05)'; x.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh); x.filter = 'none'; }
    let gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(10,6,2,0.82)'); gr.addColorStop(0.3, 'rgba(10,6,2,0.35)'); gr.addColorStop(0.55, 'rgba(10,6,2,0.6)'); gr.addColorStop(1, 'rgba(10,6,2,0.96)'); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    // marco dorado doble
    x.strokeStyle = '#d8b25a'; x.lineWidth = 4; x.strokeRect(34, 34, W - 68, H - 68); x.strokeStyle = 'rgba(216,178,90,0.45)'; x.lineWidth = 1.5; x.strokeRect(50, 50, W - 100, H - 100);
    // encabezado
    x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,0.85)'; x.shadowBlur = 16;
    x.fillStyle = '#d8b25a'; x.font = `40px ${disp}`; x.fillText(e.sacred ? this.T.topSac : this.T.top, cx, 150);
    x.fillStyle = 'rgba(255,233,176,0.9)'; x.font = `34px ${body}`; x.fillText([e.num, e.years].filter(Boolean).join(' · '), cx, 205, W - 160);
    let fs = 96; x.font = `${fs}px ${disp}`; const nm = e.name; while (x.measureText(nm).width > W - 140 && fs > 54) { fs -= 4; x.font = `${fs}px ${disp}`; }
    x.fillStyle = '#ffd36a'; x.fillText(nm, cx, 215 + fs); x.shadowBlur = 0;
    // rayos y medalla con el retrato
    const cy = 640, R = 220;
    x.save(); x.translate(cx, cy); for (let i = 0; i < 24; i++) { x.rotate(Math.PI / 12); const rg = x.createLinearGradient(0, 0, 0, -640); rg.addColorStop(0, 'rgba(255,214,120,0.28)'); rg.addColorStop(1, 'rgba(255,214,120,0)'); x.fillStyle = rg; x.beginPath(); x.moveTo(-24, 0); x.lineTo(24, 0); x.lineTo(0, -640); x.closePath(); x.fill(); } x.restore();
    const halo = x.createRadialGradient(cx, cy, 100, cx, cy, 420); halo.addColorStop(0, 'rgba(255,205,100,0.5)'); halo.addColorStop(1, 'rgba(255,205,100,0)'); x.fillStyle = halo; x.fillRect(0, cy - 440, W, 880);
    x.save(); x.beginPath(); x.arc(cx, cy, R + 20, 0, Math.PI * 2); const mg = x.createLinearGradient(cx - R, cy - R, cx + R, cy + R); mg.addColorStop(0, '#fff0b0'); mg.addColorStop(0.5, '#d8a838'); mg.addColorStop(1, '#8a5a18'); x.fillStyle = mg; x.shadowColor = 'rgba(255,200,90,0.7)'; x.shadowBlur = 46; x.fill(); x.restore();
    x.save(); x.beginPath(); x.arc(cx, cy, R, 0, Math.PI * 2); x.clip();
    if (por) { const k = Math.max((2 * R) / por.width, (2 * R) / por.height); x.drawImage(por, cx - (por.width * k) / 2, cy - (por.height * k) / 2, por.width * k, por.height * k); }
    else { const rg = x.createRadialGradient(cx, cy - 40, 20, cx, cy, R); rg.addColorStop(0, '#3a2a16'); rg.addColorStop(1, '#16100a'); x.fillStyle = rg; x.fillRect(cx - R, cy - R, 2 * R, 2 * R); x.fillStyle = '#ffd36a'; x.font = `220px ${disp}`; x.textBaseline = 'middle'; x.fillText((P.d.short || '?')[0], cx, cy + 12); x.textBaseline = 'alphabetic'; }
    x.restore(); x.strokeStyle = 'rgba(255,240,190,0.9)'; x.lineWidth = 4; x.beginPath(); x.arc(cx, cy, R + 4, 0, Math.PI * 2); x.stroke();
    // laurel
    x.fillStyle = '#ffd36a'; for (const sg of [-1, 1]) for (let i = 0; i < 9; i++) { const th = Math.PI / 2 + sg * (0.32 + i * 0.21); const rr = R + 50; x.save(); x.translate(cx + Math.cos(th) * rr, cy + Math.sin(th) * rr); x.rotate(th + sg * 0.45); x.beginPath(); x.ellipse(0, 0, 9, 22, 0, 0, Math.PI * 2); x.fill(); x.restore(); }
    // nombre del pensador
    x.shadowColor = 'rgba(0,0,0,0.9)'; x.shadowBlur = 12; x.fillStyle = '#fff4dc'; x.font = `52px ${disp}`; x.fillText(P.d.name || P.d.short || '', cx, cy + R + 112, W - 140);
    if (P.d.epithet) { x.fillStyle = 'rgba(243,230,196,0.85)'; x.font = `italic 34px ${body}`; x.fillText(P.d.epithet, cx, cy + R + 158, W - 160); }
    const wrap = (t, maxW) => { const ws = t.split(' '), out = []; let line = ''; for (const w of ws) { const tt = line ? line + ' ' + w : w; if (x.measureText(tt).width > maxW && line) { out.push(line); line = w; } else line = tt; } if (line) out.push(line); return out; };
    // la frase con su firma, centrada en el espacio libre
    if (P.text) {
      let qs = 60, lines; for (;;) { x.font = `italic ${qs}px ${body}`; lines = wrap('«' + P.text + '»', W - 200); if (lines.length * qs * 1.25 <= 470 || qs <= 38) break; qs -= 2; }
      const lh = qs * 1.25; x.font = `34px ${disp}`; const firma = '— ' + [P.autor, P.src].filter(Boolean).join(', '); const fl = wrap(firma, W - 200).slice(0, 2);
      const hgt = lines.length * lh + 20 + fl.length * 44 + (P.tipo ? 40 : 0); const top = cy + R + 200, bot = 1480;
      let y = top + Math.max(0, (bot - top - hgt) / 2) + qs * 0.8;
      x.font = `italic ${qs}px ${body}`; x.fillStyle = '#fff4dc'; lines.forEach((l, k) => x.fillText(l, cx, y + k * lh)); y += (lines.length - 1) * lh + 20 + 44;
      // firma: autor y fuente; si no es cita literal, se dice
      x.font = `34px ${disp}`; x.fillStyle = '#ffd36a'; fl.forEach((l, k) => x.fillText(l, cx, y + k * 44)); y += (fl.length - 1) * 44 + 40;
      if (P.tipo) { x.font = `italic 28px ${body}`; x.fillStyle = 'rgba(243,230,196,0.75)'; x.fillText('(' + (P.tipo === 'tradición' ? this.T.trad : this.T.para) + ')', cx, y); }
    }
    // quién lo completó (para llegar al maestro hay que vencer a todos los pensadores del mundo)
    const st = this.stats(idx); const name = (typeof Juntos !== 'undefined' && Juntos.myName && Juntos.myName()) || '';
    x.font = `40px ${disp}`; x.fillStyle = '#fff4dc'; if (name) x.fillText(this.f(this.T.by, name), cx, 1548, W - 160);
    x.font = `32px ${body}`; x.fillStyle = 'rgba(255,233,176,0.85)'; x.fillText(this.f(e.sacred ? this.T.beatSac : this.T.beat, Math.max(st.n, st.t)), cx, 1594, W - 160); x.shadowBlur = 0;
    // reto y pie con la marca
    x.fillStyle = 'rgba(255,211,106,0.16)'; x.strokeStyle = '#d8b25a'; x.lineWidth = 3; x.beginPath(); if (x.roundRect) x.roundRect(80, 1636, W - 160, 80, 40); else x.rect(80, 1636, W - 160, 80); x.fill(); x.stroke();
    x.fillStyle = '#ffffff'; x.font = `600 38px ${body}`; x.fillText(this.T.dare, cx, 1689);
    Share.foot(x, W, 1792, logo);
    return cv;
  },
  // ---------------------------------------------------------------- la ventana con la imagen
  async open(idx) {
    if (this.busy) return; this.busy = true; const e = ERAS[idx];
    G.state = 'logro'; try { unlockPointer(); } catch (er) { /* nada */ } input.keys = {}; input.fire = false; input.auto = false; input.walk = null;
    try { $('#hud').hidden = true; $('#touch').hidden = true; } catch (er) { /* nada */ }
    let d = document.getElementById('logro'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'logro'; d.innerHTML = '<div class="lg-box"><h3></h3><p class="lg-sub"></p><div class="lg-img"><span class="lg-wait"></span></div><div class="lg-row"></div><button class="lg-go"></button></div>';
    d.querySelector('h3').textContent = this.f(this.T.title, e.name); d.querySelector('.lg-sub').textContent = this.T.sub; d.querySelector('.lg-wait').textContent = this.T.making;
    const go = d.querySelector('.lg-go'); go.textContent = this.T.go; go.addEventListener('click', () => { try { Audio.click(); } catch (er) { /* nada */ } this.close(); });
    document.getElementById('app').appendChild(d);
    let cv = null; try { cv = await this.card(idx); } catch (er) { console.warn(er); }
    this.busy = false; if (!cv) { this.close(); return; }
    const im = new Image(); im.alt = this.f(this.T.title, e.name); im.src = cv.toDataURL('image/jpeg', 0.85); const box = d.querySelector('.lg-img'); box.textContent = ''; box.appendChild(im);
    const row = d.querySelector('.lg-row'); const fname = `logro-${e.id}.jpg`; const link = typeof Ir !== 'undefined' ? Ir.url('mundo=' + e.id) : GAME_URL;
    const text = this.f(this.T.shareText, e.name) + ' ' + link;
    const mk = (t, cls, fn) => { const b = document.createElement('button'); b.className = 'lg-b ' + cls; b.textContent = t; b.addEventListener('click', fn); row.appendChild(b); return b; };
    mk(IS_TOUCH ? this.T.share : this.T.down, 'main', async () => { try { Audio.click(); } catch (er) { /* nada */ } await Share.send(cv, fname, text, this.T.saved); try { achieve && achieve('foto'); } catch (er) { /* nada */ } });
    if (IS_TOUCH) mk(this.T.down, '', () => this.download(cv, fname));
    setTimeout(() => { const b = row.querySelector('.main'); if (b) b.focus({ preventScroll: true }); }, 60);
  },
  async download(cv, fname) { const blob = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.9)); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast(this.T.saved); },
  close() {
    const d = document.getElementById('logro'); if (d) d.remove(); this.busy = false;
    if (G.state !== 'logro') return; G.state = 'play'; $('#hud').hidden = false; if (IS_TOUCH) $('#touch').hidden = false; try { lockPointer(); } catch (er) { /* nada */ } updateHud();
  },
  // al volver a jugar después de vencer al maestro, se muestra el logro
  tick() { const p = this.pend; if (!p || G.state !== 'play') return; this.pend = null; if (p.idx !== G.eraIdx || !ERAS[p.idx]) return; this.open(p.idx); },
};
{
  const sc0 = Duel.showConcept.bind(Duel);
  Duel.showConcept = function () { sc0(); const s = this._won; if (s && s.boss && ERAS[G.eraIdx] && ERAS[G.eraIdx].sages.some((x) => x.id === s.data.id)) Logro.pend = { idx: G.eraIdx }; };
  setInterval(() => { try { Logro.tick(); } catch (e) { console.warn(e); } }, 400);
  window.addEventListener('keydown', (e) => { if (G.state === 'logro' && e.code === 'Escape') { e.preventDefault(); Logro.close(); } }, true);
}
if (location.hash === '#debug') { window.__logro = Logro; window.__logroSim = () => { const b = sages.find((s) => s.boss); if (!b) return 'sin maestro'; b.defeat && b.defeat(); Duel._won = b; Duel._bonus = 500; Duel._heal = 0; Duel.showConcept(); return G.state; }; window.__logroState = () => G.state; window.__logroIdx = (id) => ERAS.findIndex((e) => e.id === id); }
{
  const st = document.createElement('style');
  st.textContent = '#logro{position:absolute;inset:0;z-index:70;display:flex;align-items:center;justify-content:center;background:rgba(8,5,2,.82);backdrop-filter:blur(4px);padding:max(12px,env(safe-area-inset-top)) 12px max(12px,env(safe-area-inset-bottom))}'
    + '#logro .lg-box{display:flex;flex-direction:column;align-items:center;gap:10px;max-width:520px;width:100%;max-height:100%;text-align:center;color:#fff4dc}'
    + '#logro h3{margin:0;font-family:var(--display,Georgia);font-weight:normal;font-size:clamp(1.25rem,5vw,1.8rem);color:#ffd36a;letter-spacing:.03em}'
    + '#logro .lg-sub{margin:0;font-size:.95rem;opacity:.85}'
    + '#logro .lg-img{flex:1 1 auto;min-height:0;display:flex;align-items:center;justify-content:center;width:100%}'
    + '#logro .lg-img img{max-height:min(62vh,820px);max-width:100%;border-radius:12px;border:2px solid #d8b25a;box-shadow:0 10px 40px rgba(0,0,0,.6)}'
    + '#logro .lg-wait{display:block;padding:80px 0;opacity:.8;font-style:italic}'
    + '#logro .lg-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}'
    + '#logro .lg-b{font:inherit;font-size:1rem;padding:12px 20px;border-radius:999px;border:1px solid #d8b25a;background:rgba(255,211,106,.12);color:#fff4dc;cursor:pointer}'
    + '#logro .lg-b.main{background:linear-gradient(90deg,#f9a03f,#e1306c 55%,#833ab4);border:0;color:#fff;font-weight:600;box-shadow:0 6px 20px rgba(225,48,108,.35)}'
    + '#logro .lg-go{font:inherit;background:none;border:0;color:#e9d8b0;text-decoration:underline;cursor:pointer;padding:6px 14px;font-size:.95rem}';
  document.head.appendChild(st);
}

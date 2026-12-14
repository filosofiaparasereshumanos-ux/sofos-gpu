// ============================================================================
//  VOCES GRABADAS SIEMPRE QUE SE PUEDA
//  · El audio del navegador solo arranca tras un toque: cualquier toque, tecla o
//    clic lo activa (antes, algunos caminos —la rueda de épocas, los mundos
//    destacados— no lo hacían y se oía la voz del sistema en vez de la grabada).
//  · Si la voz grabada no carga a la primera, se reintenta una vez.
//  · Cuando de verdad no hay grabación, la voz del sistema elegida respeta si
//    habla un hombre o una mujer (antes el guía podía sonar con voz de mujer).
// ============================================================================
{
  const wake = () => { try { Audio.init && Audio.init(); if (Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); } catch (e) { /* nada */ } };
  for (const ev of ['pointerdown', 'touchstart', 'keydown', 'click']) document.addEventListener(ev, wake, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume().catch(() => {}); });
  // la voz grabada: si aún no hay contexto de audio, se crea; si la carga falla, se reintenta una vez
  const p0 = Narr.play.bind(Narr);
  Narr.play = function (spk, text, o = {}) {
    if (!Audio.ctx) wake();
    const fb = o.fallback; let tried = false;
    const o2 = { ...o, fallback: () => { if (!tried) { tried = true; for (const s of narrSplit(text)) { const f = this.find(spk, s); if (f) this.bufs.delete(f.p); } if (p0(spk, text, { ...o, fallback: fb })) return; } if (fb) fb(); else if (o.onend) o.onend(); } };
    return p0(spk, text, o2);
  };
  // la voz del sistema, con el género de quien habla
  const FEM = /female|mujer|femen|paulina|m[oó]nica|helena|laura|sabina|luc[ií]a|elvira|marisol|conchita|pilar|isabel|carmen|esperanza|ximena|dalia|elena|paloma|ana\b/i;
  const MAS = /\bmale|hombre|mascul|jorge|diego|pablo|juan|enrique|carlos|ra[uú]l|alvaro|álvaro|jos[eé]|miguel|andr[eé]s|gonzalo|tom[aá]s|manuel|antonio|sergio|alonso|jaime/i;
  const pickFor = (fem) => {
    try { const vs = speechSynthesis.getVoices().filter((v) => (document.documentElement.lang === 'en' ? /^en/i : /^es/i).test(v.lang)); if (!vs.length) return null;
      const want = vs.filter((v) => (fem ? FEM : MAS).test(v.name) && !(fem ? MAS : FEM).test(v.name)); return want[0] || null; } catch (e) { return null; }
  };
  const isFem = (who) => { if (!who) return false; if (who.npc) return !!who.npc.npc && !!who.npc.npc.female; const id = who.data && who.data.id; return !!(id && typeof PERFILES !== 'undefined' && (PERFILES._mujeres || []).includes(id)); };
  const s0 = Voice.synth.bind(Voice);
  Voice.synth = function (text, who, rate, onend) {
    const v0 = this.v; const v = who ? pickFor(isFem(who)) : null; if (v) this.v = v;
    try { return s0(text, who, rate, onend); } finally { this.v = v0; }
  };
}

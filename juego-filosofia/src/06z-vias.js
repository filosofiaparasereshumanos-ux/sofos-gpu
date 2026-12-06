// ============================================================================
//  TEATRO DE LAS CINCO VÍAS (Summa Theologiae I, q. 2, a. 1-3)
//  Una experiencia a pantalla completa, por escenas: Vias.open(k, onClose)
//  · k = 0: la puerta (a. 1-2: por qué hay que demostrar y cómo, por los efectos)
//  · k = 1..5: cada vía, con animación, interacción, resumen, malentendido y preguntas
//  · k = 6: el final (objeciones antiguas y modernas, qué alcanza la razón)
//  Vias.done() -> vías completadas; evento window 'vias-done' (detail: k).
//  Vias.texts() -> {clave: texto} narrable; si la clave está en Vias.audio
//  (o Vias.audio === true) suena audio/vias/<clave>.mp3 en lugar de la voz del sistema.
// ============================================================================
const Vias = (() => {
  const KEY = 'odisea-razon.vias', MUTE_KEY = 'odisea-razon.vias-mudo';
  const PI = Math.PI, T2 = PI * 2;
  const GOLD = '255,211,106', WARM = '255,160,70', WHITE = '255,248,228', BLUE = '140,180,255', VIOLET = '170,130,255';
  const PARCH = '#efe3c6', DIM = '#b8ac90', GOLDC = '#ffd36a';
  const NUM = ['✦', 'I', 'II', 'III', 'IV', 'V', '✦'];
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const ease = (v) => { v = clamp(v, 0, 1); return v * v * (3 - 2 * v); };
  const mix = (a, b, k) => a + (b - a) * k;
  const rnd = (s) => { let x = s | 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return ((x >>> 0) % 100000) / 100000; }; };
  let U = 40, SW = 400, SH = 400; // unidad y tamaño del escenario (px CSS), por fotograma

  // ------------------------------------------------------------------ dibujo
  function glow(X, x, y, r, c, a = 1) {
    if (r <= 0 || a <= 0) return;
    const g = X.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.3, `rgba(${c},${a * 0.38})`); g.addColorStop(1, `rgba(${c},0)`);
    X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, T2); X.fill();
  }
  function dot(X, x, y, r, col) { X.fillStyle = col; X.beginPath(); X.arc(x, y, Math.max(0.1, r), 0, T2); X.fill(); }
  function font(size, disp, it) { return `${it ? 'italic ' : ''}${Math.round(size)}px ${disp ? '"Marcellus SC", "Marcellus", Georgia, serif' : '"EB Garamond", Georgia, serif'}`; }
  function wrap(X, s, maxW) {
    const out = []; for (const para of String(s).split('\n')) {
      let line = ''; for (const w of para.split(' ')) { const tr = line ? line + ' ' + w : w; if (X.measureText(tr).width > maxW && line) { out.push(line); line = w; } else line = tr; }
      out.push(line);
    }
    return out;
  }
  function rr(X, x, y, w, h, r) { X.beginPath(); X.moveTo(x + r, y); X.arcTo(x + w, y, x + w, y + h, r); X.arcTo(x + w, y + h, x, y + h, r); X.arcTo(x, y + h, x, y, r); X.arcTo(x, y, x + w, y, r); X.closePath(); }
  // texto suelto
  function txt(X, s, x, y, o = {}) {
    const size = o.size || clamp(U * 0.36, 12, 18); X.font = font(size, o.disp, o.it); X.textAlign = o.align || 'center'; X.textBaseline = 'middle';
    X.globalAlpha = o.a === undefined ? 1 : o.a; X.fillStyle = o.color || PARCH;
    if (o.shadow) { X.shadowColor = o.shadow; X.shadowBlur = size * 0.8; }
    const lines = o.maxW ? wrap(X, s, o.maxW) : [s]; const lh = size * 1.2;
    lines.forEach((l, i) => X.fillText(l, x, y + (i - (lines.length - 1) / 2) * lh));
    X.shadowBlur = 0; X.globalAlpha = 1;
  }
  // rótulo con marco dorado (centrado en x, y), siempre dentro del escenario
  function tag(X, s, x, y, o = {}) {
    const size = o.size || clamp(U * 0.34, 12, 17); X.font = font(size, o.disp, o.it);
    const maxW = Math.min(o.maxW || U * 6, SW - 16); const lines = wrap(X, s, maxW - size * 1.2); const lh = size * 1.22;
    const tw = Math.max(...lines.map((l) => X.measureText(l).width)); const pad = size * 0.6;
    const bw = tw + pad * 2, bh = lines.length * lh + pad * 1.1;
    const bx = clamp(x - bw / 2, 6, Math.max(6, SW - bw - 6)), by = clamp(y - bh / 2, 4, Math.max(4, SH - bh - 4));
    X.globalAlpha = o.a === undefined ? 1 : o.a;
    X.fillStyle = o.bg || 'rgba(14,10,26,0.78)'; rr(X, bx, by, bw, bh, Math.min(size * 0.6, bh / 2)); X.fill();
    X.strokeStyle = o.edge || 'rgba(214,168,74,0.6)'; X.lineWidth = 1; X.stroke();
    X.fillStyle = o.color || PARCH; X.textAlign = 'center'; X.textBaseline = 'middle';
    lines.forEach((l, i) => X.fillText(l, bx + bw / 2, by + pad * 0.55 + lh * (i + 0.5)));
    X.globalAlpha = 1;
    return { x: bx, y: by, w: bw, h: bh };
  }
  function arrow(X, x1, y1, x2, y2, col, lw = 2, dash) {
    X.strokeStyle = col; X.fillStyle = col; X.lineWidth = lw; if (dash) X.setLineDash(dash);
    X.beginPath(); X.moveTo(x1, y1); X.lineTo(x2, y2); X.stroke(); X.setLineDash([]);
    const a = Math.atan2(y2 - y1, x2 - x1), hs = lw * 3 + 5;
    X.beginPath(); X.moveTo(x2, y2); X.lineTo(x2 - Math.cos(a - 0.45) * hs, y2 - Math.sin(a - 0.45) * hs); X.lineTo(x2 - Math.cos(a + 0.45) * hs, y2 - Math.sin(a + 0.45) * hs); X.closePath(); X.fill();
  }
  function cross(X, x, y, s, a = 1) { X.globalAlpha = a; X.strokeStyle = '#e8737f'; X.lineWidth = Math.max(2, s * 0.18); X.lineCap = 'round'; X.beginPath(); X.moveTo(x - s / 2, y - s / 2); X.lineTo(x + s / 2, y + s / 2); X.moveTo(x + s / 2, y - s / 2); X.lineTo(x - s / 2, y + s / 2); X.stroke(); X.lineCap = 'butt'; X.globalAlpha = 1; }
  function check(X, x, y, s, a = 1) { X.globalAlpha = a; X.strokeStyle = '#7fd8a8'; X.lineWidth = Math.max(2, s * 0.18); X.lineCap = 'round'; X.beginPath(); X.moveTo(x - s / 2, y); X.lineTo(x - s / 8, y + s / 2.5); X.lineTo(x + s / 2, y - s / 2.5); X.stroke(); X.lineCap = 'butt'; X.globalAlpha = 1; }
  function sun(X, x, y, r, t, a = 1, rays = true) {
    glow(X, x, y, r * 4.2, GOLD, 0.42 * a); glow(X, x, y, r * 1.9, WHITE, 0.75 * a);
    if (rays) {
      X.save(); X.translate(x, y); X.rotate(t * 0.06); X.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 16; i++) { X.rotate(T2 / 16); const L = r * (2.6 + (i % 2) * 1.1 + Math.sin(t * 0.8 + i) * 0.25); X.fillStyle = `rgba(255,214,140,${0.07 * a})`; X.beginPath(); X.moveTo(-r * 0.2, -r * 0.5); X.lineTo(0, -L); X.lineTo(r * 0.2, -r * 0.5); X.fill(); }
      X.restore();
    }
    const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,255,248,${a})`); g.addColorStop(0.6, `rgba(255,236,170,${a})`); g.addColorStop(1, `rgba(255,190,90,${0.9 * a})`);
    X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, T2); X.fill();
  }
  function flame(X, x, y, s, t, a = 1) {
    if (a <= 0.01) return;
    glow(X, x, y - s * 0.6, s * 2.6, WARM, 0.45 * a);
    const sway = Math.sin(t * 3.1) * s * 0.12;
    for (const [c, k] of [['255,110,40', 1], ['255,180,60', 0.72], ['255,244,200', 0.42]]) {
      const f = 1 + Math.sin(t * 11 + k * 7) * 0.07; const hh = s * 1.7 * k * f, ww = s * 0.62 * k;
      X.fillStyle = `rgba(${c},${a})`; X.beginPath(); X.moveTo(x + sway * k, y - hh);
      X.bezierCurveTo(x + ww * 1.15, y - hh * 0.42, x + ww, y, x, y); X.bezierCurveTo(x - ww, y, x - ww * 1.15, y - hh * 0.42, x + sway * k, y - hh); X.fill();
    }
  }
  function logWood(X, x, y, w, h, heat) {
    const c0 = [96, 64, 40], c1 = [255, 120, 50];
    const c = c0.map((v, i) => Math.round(mix(v, c1[i], heat * 0.85)));
    if (heat > 0.05) glow(X, x, y, w * 0.9, WARM, 0.35 * heat);
    X.fillStyle = `rgb(${c})`; rr(X, x - w / 2, y - h / 2, w, h, h / 2); X.fill();
    X.strokeStyle = `rgba(40,24,14,${0.6 - heat * 0.4})`; X.lineWidth = 1.2;
    for (let i = 1; i < 4; i++) { X.beginPath(); X.moveTo(x - w / 2 + h * 0.4 + i * w * 0.18, y - h * 0.32); X.lineTo(x - w / 2 + h * 0.4 + i * w * 0.18 + w * 0.1, y - h * 0.32); X.stroke(); }
    X.fillStyle = `rgb(${c.map((v) => Math.min(255, v + 40))})`; X.beginPath(); X.ellipse(x + w / 2 - h * 0.12, y, h * 0.36, h * 0.46, 0, 0, T2); X.fill();
    X.strokeStyle = 'rgba(60,36,20,0.6)'; X.beginPath(); X.ellipse(x + w / 2 - h * 0.12, y, h * 0.2, h * 0.27, 0, 0, T2); X.stroke();
  }
  function lantern(X, x, y, s, on) {
    if (on > 0.02) glow(X, x, y, s * 3.6, GOLD, 0.6 * on);
    const r = Math.round(mix(42, 255, on)), g = Math.round(mix(38, 236, on)), b = Math.round(mix(56, 180, on));
    X.fillStyle = `rgb(${r},${g},${b})`; X.beginPath(); X.arc(x, y, s * 0.55, 0, T2); X.fill();
    X.strokeStyle = 'rgba(214,168,74,0.85)'; X.lineWidth = Math.max(1, s * 0.1); X.stroke();
    X.beginPath(); X.moveTo(x - s * 0.3, y + s * 0.62); X.lineTo(x + s * 0.3, y + s * 0.62); X.moveTo(x, y + s * 0.62); X.lineTo(x, y + s * 1.6); X.stroke();
  }
  function gear(X, x, y, r, n, ang, fill, edge) {
    X.save(); X.translate(x, y); X.rotate(ang); X.beginPath();
    const ri = r * 0.8, d = T2 / n;
    for (let i = 0; i < n; i++) { const a0 = i * d; X.lineTo(Math.cos(a0) * ri, Math.sin(a0) * ri); X.lineTo(Math.cos(a0 + d * 0.14) * r, Math.sin(a0 + d * 0.14) * r); X.lineTo(Math.cos(a0 + d * 0.44) * r, Math.sin(a0 + d * 0.44) * r); X.lineTo(Math.cos(a0 + d * 0.58) * ri, Math.sin(a0 + d * 0.58) * ri); }
    X.closePath(); X.fillStyle = fill; X.fill(); X.strokeStyle = edge; X.lineWidth = 1.2; X.stroke();
    X.beginPath(); X.arc(0, 0, r * 0.5, 0, T2); X.strokeStyle = edge; X.stroke();
    for (let i = 0; i < 4; i++) { X.rotate(PI / 2); X.beginPath(); X.moveTo(r * 0.12, 0); X.lineTo(r * 0.5, 0); X.stroke(); }
    dot(X, 0, 0, r * 0.13, edge); X.restore();
  }
  function person(X, x, y, s, col, a = 1) {
    X.globalAlpha = a; X.fillStyle = col; X.beginPath(); X.arc(x, y - s * 1.55, s * 0.28, 0, T2); X.fill();
    X.beginPath(); X.moveTo(x - s * 0.42, y); X.quadraticCurveTo(x - s * 0.46, y - s * 1.14, x, y - s * 1.2); X.quadraticCurveTo(x + s * 0.46, y - s * 1.14, x + s * 0.42, y); X.closePath(); X.fill(); X.globalAlpha = 1;
  }
  function leafAt(X, x, y, len, ang) { X.save(); X.translate(x, y); X.rotate(ang); X.beginPath(); X.moveTo(0, 0); X.quadraticCurveTo(len * 0.5, -len * 0.36, len, 0); X.quadraticCurveTo(len * 0.5, len * 0.36, 0, 0); X.fill(); X.restore(); }
  function sprout(X, x, y, s, g = 1, col = '#86c97e') {
    if (g <= 0.01) return; X.strokeStyle = col; X.fillStyle = col; X.lineWidth = Math.max(1.5, s * 0.07);
    X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x + s * 0.08, y - s * 0.5 * g, x, y - s * g); X.stroke();
    leafAt(X, x, y - s * 0.55 * g, s * 0.42 * g, -0.5); leafAt(X, x, y - s * 0.8 * g, s * 0.36 * g, PI + 0.5);
  }
  function stone(X, x, y, s, col = '#8f877c') {
    X.fillStyle = col; X.beginPath(); X.moveTo(x - s * 0.5, y); X.quadraticCurveTo(x - s * 0.58, y - s * 0.46, x - s * 0.08, y - s * 0.52);
    X.quadraticCurveTo(x + s * 0.48, y - s * 0.56, x + s * 0.54, y - s * 0.08); X.quadraticCurveTo(x + s * 0.52, y + s * 0.03, x, y + s * 0.02); X.closePath(); X.fill();
    X.fillStyle = 'rgba(255,255,255,0.12)'; X.beginPath(); X.ellipse(x - s * 0.12, y - s * 0.34, s * 0.2, s * 0.08, -0.3, 0, T2); X.fill();
  }
  function bird(X, x, y, s, col, t) {
    const f = Math.sin(t * 7) * 0.5; X.fillStyle = col;
    X.beginPath(); X.ellipse(x, y, s * 0.5, s * 0.25, 0, 0, T2); X.fill(); X.beginPath(); X.arc(x + s * 0.45, y - s * 0.16, s * 0.18, 0, T2); X.fill();
    X.beginPath(); X.moveTo(x - s * 0.15, y - s * 0.05); X.lineTo(x - s * 0.35, y - s * (0.62 + f * 0.4)); X.lineTo(x + s * 0.22, y - s * 0.05); X.fill();
    X.beginPath(); X.moveTo(x + s * 0.6, y - s * 0.2); X.lineTo(x + s * 0.8, y - s * 0.13); X.lineTo(x + s * 0.6, y - s * 0.08); X.fill();
    X.beginPath(); X.moveTo(x - s * 0.45, y); X.lineTo(x - s * 0.78, y - s * 0.14); X.lineTo(x - s * 0.74, y + s * 0.12); X.fill();
  }
  function flower(X, x, y, s, b, hue, a = 1) {
    if (b <= 0.02 || a <= 0.01) return; X.globalAlpha = a;
    X.strokeStyle = '#5f9a5a'; X.lineWidth = Math.max(1.2, s * 0.06); X.beginPath(); X.moveTo(x, y); X.quadraticCurveTo(x - s * 0.1, y - s * 0.5 * b, x, y - s * b); X.stroke();
    X.fillStyle = '#5f9a5a'; leafAt(X, x, y - s * 0.35 * b, s * 0.3 * b, -0.4);
    const cy = y - s * b, pr = s * 0.24 * b; glow(X, x, cy, pr * 3, `${hue}`, 0.25 * a);
    X.fillStyle = `rgba(${hue},${a})`; for (let i = 0; i < 6; i++) { const an = i / 6 * T2; X.beginPath(); X.ellipse(x + Math.cos(an) * pr * 0.7, cy + Math.sin(an) * pr * 0.7, pr * 0.62, pr * 0.34, an, 0, T2); X.fill(); }
    dot(X, x, cy, pr * 0.38, '#ffe28a'); X.globalAlpha = 1;
  }
  function sparkle(X, x, y, r, a) { if (a <= 0.01) return; X.globalAlpha = a; X.fillStyle = '#fff6dc'; X.beginPath(); X.moveTo(x, y - r); X.lineTo(x + r * 0.22, y - r * 0.22); X.lineTo(x + r, y); X.lineTo(x + r * 0.22, y + r * 0.22); X.lineTo(x, y + r); X.lineTo(x - r * 0.22, y + r * 0.22); X.lineTo(x - r, y); X.lineTo(x - r * 0.22, y - r * 0.22); X.closePath(); X.fill(); X.globalAlpha = 1; glow(X, x, y, r * 1.6, GOLD, a * 0.4); }
  function oak(X, x, y, s, g, a = 1) {
    if (g <= 0.01) return; const h = s * g; X.globalAlpha = a;
    X.fillStyle = '#6e4e30'; X.beginPath(); X.moveTo(x - s * 0.06 * g, y); X.lineTo(x - s * 0.035 * g, y - h * 0.62); X.lineTo(x + s * 0.035 * g, y - h * 0.62); X.lineTo(x + s * 0.06 * g, y); X.fill();
    const cy = y - h * 0.68, R = h * 0.3;
    for (const [dx, dy, k, c] of [[-0.55, 0.15, 0.7, '#3d6e3a'], [0.55, 0.15, 0.7, '#3d6e3a'], [0, -0.35, 0.8, '#4f8a45'], [-0.3, -0.1, 0.75, '#5c9a4e'], [0.3, -0.1, 0.75, '#5c9a4e'], [0, 0.1, 0.8, '#68a858']]) dot(X, x + dx * R, cy + dy * R, R * k, c);
    X.globalAlpha = 1;
  }
  function acorn(X, x, y, s) {
    X.fillStyle = '#c08a45'; X.beginPath(); X.ellipse(x, y, s * 0.3, s * 0.4, 0, 0, T2); X.fill();
    X.fillStyle = '#6b4a2a'; X.beginPath(); X.ellipse(x, y - s * 0.28, s * 0.36, s * 0.17, 0, 0, T2); X.fill(); X.fillRect(x - s * 0.04, y - s * 0.56, s * 0.08, s * 0.16);
    X.fillStyle = 'rgba(255,255,255,0.18)'; X.beginPath(); X.ellipse(x - s * 0.1, y + s * 0.02, s * 0.07, s * 0.16, 0.2, 0, T2); X.fill();
  }
  function fadeDown(X, y0, y1, c, a = 1) { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(0.75, `rgba(${c},${a * 0.6})`); g.addColorStop(1, `rgba(${c},0)`); return g; }
  function archPath(X, cx, base, aw, ah) { X.beginPath(); X.moveTo(cx - aw / 2, base); X.lineTo(cx - aw / 2, base - ah + aw / 2); X.arc(cx, base - ah + aw / 2, aw / 2, PI, 0); X.lineTo(cx + aw / 2, base); X.closePath(); }
  function stairs(X, x0, y0, x1, y1, n, lit) { // de abajo-izquierda a arriba-derecha
    const sw = (x1 - x0) / n, sh = (y0 - y1) / n;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) / n, l = lit === undefined ? k : lit, x = x0 + i * sw, y = y0 - (i + 1) * sh, b = l * k;
      const g = X.createLinearGradient(0, y, 0, y0); g.addColorStop(0, `rgba(${Math.round(mix(90, 255, b))},${Math.round(mix(80, 210, b))},${Math.round(mix(120, 140, b))},${0.22 + 0.25 * b})`); g.addColorStop(1, 'rgba(40,30,60,0)');
      X.fillStyle = g; X.fillRect(x + 1, y, sw - 2, y0 - y);
      glow(X, x + sw / 2, y, sw * 0.7, GOLD, 0.08 + 0.3 * b);
      X.fillStyle = `rgba(255,232,170,${0.35 + 0.6 * b})`; rr(X, x, y - 3, sw - 1, 5, 2.5); X.fill();
    }
  }
  // dos o más celdas: horizontales si hay anchura, verticales si no
  function cells(n, w, h) { const hor = w > h * 1.05; return Array.from({ length: n }, (_, i) => (hor ? { x: (w / n) * i, y: 0, w: w / n, h } : { x: 0, y: (h / n) * i, w, h: h / n })); }
  function threads(X, x, y, pts, a = 0.18) { X.strokeStyle = `rgba(${GOLD},${a})`; X.lineWidth = 1; for (const [px, py] of pts) { X.beginPath(); X.moveTo(x, y); X.lineTo(px, py); X.stroke(); } }
  function tone(f, d = 0.5, v = 0.07) { try { if (typeof Audio !== 'undefined' && Audio.tone) Audio.tone(f, d, { type: 'sine', vol: v, attack: 0.02 }); } catch (e) { /* sin audio */ } }
  function click() { try { if (typeof Audio !== 'undefined' && Audio.click) Audio.click(); } catch (e) { /* nada */ } }

  // ------------------------------------------------------------------ escenas
  // Cada escena: draw(X, S, t, w, h, dt); opcional acts(S) -> [{l, f, on, hold, range}], tap(S, x, y)
  const SC = {};
  // -------- la puerta
  SC.door = { draw(X, S, t, w, h) {
    const cx = w / 2, aw = Math.min(w * 0.4, h * 0.34), ah = aw * 1.5, base = h * 0.52 + ah * 0.5, o = ease(t / 2.4), cy0 = base - ah * 0.45;
    glow(X, cx, cy0, ah * 1.5, GOLD, 0.2 + 0.35 * o);
    X.save(); X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 20; i++) { const a = -PI / 2 + (i - 9.5) * 0.16 + Math.sin(t * 0.5 + i * 1.7) * 0.03, L = ah * (1.1 + 0.35 * Math.sin(t * 0.7 + i)); X.fillStyle = `rgba(255,215,140,${0.05 * o})`; X.beginPath(); X.moveTo(cx, cy0); X.lineTo(cx + Math.cos(a - 0.035) * L, cy0 + Math.sin(a - 0.035) * L); X.lineTo(cx + Math.cos(a + 0.035) * L, cy0 + Math.sin(a + 0.035) * L); X.fill(); }
    X.restore();
    archPath(X, cx, base, aw, ah); X.fillStyle = '#120e1c'; X.fill();
    const g = X.createRadialGradient(cx, cy0, 0, cx, cy0, ah * 0.75); g.addColorStop(0, `rgba(255,252,236,${o})`); g.addColorStop(0.45, `rgba(255,212,120,${0.8 * o})`); g.addColorStop(1, `rgba(150,80,30,${0.5 * o})`); X.fillStyle = g; X.fill();
    const lw = (aw / 2) * (1 - o * 0.88); X.save(); archPath(X, cx, base, aw, ah); X.clip(); X.fillStyle = 'rgba(46,32,24,0.97)'; X.fillRect(cx - aw / 2, base - ah, lw, ah); X.fillRect(cx + aw / 2 - lw, base - ah, lw, ah); X.restore();
    archPath(X, cx, base, aw, ah); X.strokeStyle = '#d6a84a'; X.lineWidth = 3; X.stroke();
    archPath(X, cx, base + 2, aw * 1.16, ah * 1.08); X.strokeStyle = 'rgba(214,168,74,0.35)'; X.lineWidth = 1.5; X.stroke();
    for (let i = 0; i < 3; i++) { X.fillStyle = `rgba(214,168,74,${0.32 - i * 0.08})`; X.fillRect(cx - aw * (0.66 + i * 0.13), base + 3 + i * U * 0.2, aw * (1.32 + i * 0.26), U * 0.13); }
    for (let i = 0; i < 5; i++) { const a = t * 0.35 + i * T2 / 5; const x = cx + Math.cos(a) * aw * 1.05, y = base - ah * 1.05 + Math.sin(a) * aw * 0.2; glow(X, x, y, U * 0.55, GOLD, 0.7); dot(X, x, y, U * 0.07, '#fff6dc'); }
    txt(X, 'aquí no se vence: se comprende', cx, Math.min(h - U * 0.35, base + U * 1.0), { it: 1, color: DIM, a: ease((t - 1.5) / 1.5) });
  } };
  // -------- evidente en sí, no para nosotros
  SC.sun = { draw(X, S, t, w, h) {
    const sx = w / 2, sy = h * 0.24, r = U * 0.95;
    sun(X, sx, sy, r, t, 1);
    const hy = h * 0.74;
    X.fillStyle = fadeDown(X, hy - U, h, '29,23,48'); X.beginPath(); X.moveTo(0, h); X.lineTo(0, hy); X.quadraticCurveTo(w * 0.25, hy - U * 1.2, w * 0.5, hy - U * 0.2); X.quadraticCurveTo(w * 0.75, hy + U * 0.6, w, hy - U * 0.7); X.lineTo(w, h); X.fill();
    X.strokeStyle = 'rgba(255,214,140,0.7)'; X.lineWidth = 2; X.beginPath(); X.moveTo(0, hy); X.quadraticCurveTo(w * 0.25, hy - U * 1.2, w * 0.5, hy - U * 0.2); X.quadraticCurveTo(w * 0.75, hy + U * 0.6, w, hy - U * 0.7); X.stroke();
    oak(X, w * 0.27, hy - U * 0.62, U * 1.8, 1); glow(X, w * 0.27, hy - U * 1.9, U * 1.2, GOLD, 0.18);
    flower(X, w * 0.62, hy + U * 0.1, U * 0.7, 1, '255,200,220'); flower(X, w * 0.68, hy + U * 0.22, U * 0.55, 1, '200,220,255');
    // un ojo que mira las cosas iluminadas, no el sol
    const ex = w * 0.82, ey = h * 0.9, es = U * 0.55;
    X.fillStyle = '#efe3c6'; X.beginPath(); X.moveTo(ex - es, ey); X.quadraticCurveTo(ex, ey - es * 0.8, ex + es, ey); X.quadraticCurveTo(ex, ey + es * 0.8, ex - es, ey); X.fill();
    dot(X, ex - es * 0.2, ey - es * 0.05, es * 0.32, '#3a5a8a'); dot(X, ex - es * 0.25, ey - es * 0.08, es * 0.14, '#0a0a12');
    X.setLineDash([3, 5]); X.strokeStyle = 'rgba(239,227,198,0.45)'; X.lineWidth = 1.2; X.beginPath(); X.moveTo(ex - es * 1.2, ey - es * 0.4); X.lineTo(w * 0.32, hy - U * 1.4); X.stroke(); X.setLineDash([]);
    tag(X, 'evidente en sí', sx + r * 2.6, sy - r * 0.2, { maxW: U * 4 });
    tag(X, 'para nosotros: por sus efectos', w * 0.5, h * 0.94, { maxW: U * 5.5, a: ease((t - 1) / 1.2) });
  } };
  // -------- humo y fuego: demostración «quia»
  SC.smoke = {
    acts: (S) => [{ l: S.on ? 'Vuelve a esconder el fuego' : '¿De dónde sale el humo?', f: () => { S.on = !S.on; }, on: S.on }],
    draw(X, S, t, w, h, dt) {
      S.rv = mix(S.rv || 0, S.on ? 1 : 0, Math.min(1, dt * 3));
      const fx = w * 0.5, gy = h * 0.82, hillH = h * 0.42 * (1 - S.rv * 0.8);
      flame(X, fx, gy - U * 0.1, U * 0.75, t); flame(X, fx - U * 0.6, gy, U * 0.45, t + 1.3); flame(X, fx + U * 0.55, gy, U * 0.5, t + 2.1);
      for (let i = 0; i < 26; i++) {
        const ph = (t * 0.18 + i / 26) % 1; const y = gy - U * 0.8 - ph * h * 0.75; const x = fx + Math.sin(ph * 5 + i * 1.3) * U * (0.3 + ph * 1.6) + ph * U * 0.8;
        glow(X, x, y, U * (0.5 + ph * 1.6), '175,165,200', (1 - ph) * 0.45 * clamp(ph * 6, 0, 1));
      }
      X.fillStyle = fadeDown(X, gy - hillH, h, '24,19,42'); X.beginPath(); X.moveTo(-10, h); X.lineTo(-10, gy); X.quadraticCurveTo(w * 0.2, gy, w * 0.5 - U * 2.6, gy - hillH * 0.6); X.quadraticCurveTo(w * 0.5, gy - hillH * 1.15, w * 0.5 + U * 2.6, gy - hillH * 0.6); X.quadraticCurveTo(w * 0.8, gy, w + 10, gy); X.lineTo(w + 10, h); X.fill();
      X.strokeStyle = 'rgba(214,168,74,0.55)'; X.lineWidth = 1.5; X.stroke();
      tag(X, 'efecto: lo que ves', fx + U * 2.6, h * 0.16, { maxW: U * 4 });
      if (S.rv > 0.4) { const a = ease((S.rv - 0.4) / 0.5); tag(X, 'causa: lo que deduces', fx - U * 2.8, gy - U * 1.4, { maxW: U * 4, a }); arrow(X, fx + U * 1.6, h * 0.22, fx + U * 0.5, gy - U * 1.6, `rgba(${GOLD},${0.8 * a})`, 2, [6, 5]); tag(X, 'del efecto a la causa: demostración «quia»', w / 2, h * 0.94, { a, color: GOLDC }); }
    },
  };
  // -------- razón y fe
  SC.faith = { draw(X, S, t, w, h) {
    const x0 = w * 0.1, y0 = h * 0.86, x1 = w * 0.66, y1 = h * 0.36;
    stairs(X, x0, y0, x1, y1, 6, 0.5);
    const dx = x1 + U * 0.2, dw = Math.min(U * 2.2, w * 0.24), dh = dw * 1.6;
    glow(X, dx + dw / 2, y1 - dh * 0.5, dh * 1.3, GOLD, 0.45);
    archPath(X, dx + dw / 2, y1, dw, dh); const g = X.createLinearGradient(0, y1 - dh, 0, y1); g.addColorStop(0, '#fffbe8'); g.addColorStop(1, '#ffc65a'); X.fillStyle = g; X.fill(); X.strokeStyle = '#d6a84a'; X.lineWidth = 2; X.stroke();
    const k = (t * 0.12) % 1, st = Math.floor(k * 6), fr = k * 6 - st; const px = x0 + (st + fr) * (x1 - x0) / 6 + U * 0.2, py = y0 - (st + ease(fr * 1.5)) * (y0 - y1) / 6;
    person(X, px, py, U * 0.42, '#efe3c6');
    tag(X, 'razón: los preámbulos', (x0 + x1) / 2 - U * 0.6, y0 - (y0 - y1) * 0.2 + U * 0.6, { maxW: U * 4.2 });
    tag(X, 'fe: lo que Dios revela', dx + dw / 2, Math.max(U * 0.5, y1 - dh - U * 0.55), { maxW: U * 4.2, color: GOLDC });
    tag(X, '«la fe supone el conocimiento natural, como la gracia supone la naturaleza»', w / 2, h * 0.95, { it: 1, maxW: U * 9, a: ease((t - 1.2) / 1.5) });
  } };
  // -------- cinco rayos
  const RAYS = [['I · Movimiento', 'Hay cosas que se mueven'], ['II · Causa', 'Unas cosas causan a otras'], ['III · Contingencia', 'Hay cosas que nacen y mueren'], ['IV · Grados', 'Hay más y menos bueno y verdadero'], ['V · Gobierno', 'Lo que no conoce obra por un fin']];
  SC.rays5 = {
    tap(S, x, y) { for (const h of S.hits || []) if (Math.hypot(x - h.x, y - h.y) < h.r) { S.sel = h.i; click(); tone(392 + h.i * 66, 0.6); return true; } return false; },
    draw(X, S, t, w, h) {
      const cx = w / 2, cy = h * 0.47, R = Math.min(w * 0.38, h * 0.36); S.hits = [];
      sun(X, cx, cy, U * 0.55, t, 1, false);
      for (let i = 0; i < 5; i++) {
        const a = -PI / 2 + i * T2 / 5, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.92, on = S.sel === i;
        const g = X.createLinearGradient(cx, cy, x, y); g.addColorStop(0, `rgba(${GOLD},0.6)`); g.addColorStop(1, `rgba(${GOLD},${on ? 0.9 : 0.25})`);
        X.strokeStyle = g; X.lineWidth = on ? 4 : 2; X.beginPath(); X.moveTo(cx, cy); X.lineTo(x, y); X.stroke();
        const p = ((t * 0.4 + i * 0.2) % 1); dot(X, mix(cx, x, p), mix(cy, y, p), 2.4, '#fff6dc');
        glow(X, x, y, U * (on ? 1.3 : 0.9), GOLD, on ? 0.7 : 0.35 + 0.1 * Math.sin(t * 2 + i));
        X.fillStyle = 'rgba(14,10,26,0.85)'; X.beginPath(); X.arc(x, y, U * 0.48, 0, T2); X.fill(); X.strokeStyle = on ? GOLDC : 'rgba(214,168,74,0.7)'; X.lineWidth = 1.5; X.stroke();
        txt(X, NUM[i + 1], x, y + 1, { disp: 1, size: U * 0.38, color: GOLDC });
        txt(X, RAYS[i][0].split(' · ')[1], x, y + U * 0.8 * (Math.sin(a) < -0.5 ? -1.3 : 1), { size: clamp(U * 0.3, 12, 16), color: on ? GOLDC : PARCH });
        S.hits.push({ x, y, r: U * 0.9, i });
      }
      if (S.sel !== undefined) tag(X, `${RAYS[S.sel][0]}: ${RAYS[S.sel][1]}`, cx, h * 0.95, { color: GOLDC, maxW: U * 8 });
      else txt(X, 'toca un rayo', cx, h * 0.95, { it: 1, color: DIM, a: 0.6 + 0.4 * Math.sin(t * 2.5) });
    },
  };
  // -------- el camino de cuatro pasos
  SC.path4 = { draw(X, S, t, w, h) {
    const L = ['1 · Un hecho que se ve', '2 · Un principio que se entiende', '3 · No se puede ir al infinito', '4 · «Y esto todos lo llaman Dios»'];
    const narrow = w < h * 1.1; const pts = [];
    for (let i = 0; i < 4; i++) pts.push(narrow ? [w * (i % 2 ? 0.62 : 0.38), h * (0.86 - i * 0.24)] : [w * (0.13 + i * 0.25), h * (0.8 - i * 0.17)]);
    X.strokeStyle = 'rgba(214,168,74,0.35)'; X.lineWidth = 2; X.setLineDash([4, 6]); X.beginPath(); pts.forEach(([x, y], i) => (i ? X.lineTo(x, y) : X.moveTo(x, y))); X.stroke(); X.setLineDash([]);
    const k = (t * 0.22) % 1.25, seg = Math.min(2.999, k * 3);
    const si = Math.floor(seg), f = seg - si; const tx = mix(pts[si][0], pts[si + 1][0], ease(f)), ty = mix(pts[si][1], pts[si + 1][1], ease(f));
    pts.forEach(([x, y], i) => { const lit = i <= seg + 0.05 || k > 1; if (i === 3) sun(X, x, y - U * 0.1, U * 0.45, t, lit ? 1 : 0.45, true); else { glow(X, x, y, U * 0.9, GOLD, lit ? 0.5 : 0.15); X.fillStyle = lit ? '#e8d4a0' : '#4a4258'; X.beginPath(); X.ellipse(x, y, U * 0.5, U * 0.2, 0, 0, T2); X.fill(); } });
    if (k <= 1) { glow(X, tx, ty - U * 0.3, U * 0.6, GOLD, 0.8); dot(X, tx, ty - U * 0.3, 3, '#fff'); }
    pts.forEach(([x, y], i) => { if (narrow) tag(X, L[i], i % 2 ? x - U * 1.2 : x + U * 1.2, y - U * 0.7, { maxW: Math.min(U * 5, w * 0.62) }); else tag(X, L[i], x, y + U * (i === 3 ? 1 : 0.85), { maxW: w * 0.24 }); });
  } };

  // -------- I. movimiento
  SC.leaves = { draw(X, S, t, w, h) {
    const r = rnd(7); const gy = h * 0.84;
    X.fillStyle = fadeDown(X, gy, h, '60,100,170', 0.3); X.fillRect(0, gy, w, h - gy);
    for (let i = 0; i < 9; i++) { const y = gy + 6 + i * (h - gy) / 9; const off = (t * 40 * (1 + i * 0.1)) % 80; X.strokeStyle = `rgba(160,200,255,${0.25 - i * 0.02})`; X.lineWidth = 1; X.setLineDash([20, 60]); X.lineDashOffset = -off; X.beginPath(); X.moveTo(0, y); X.lineTo(w, y); X.stroke(); }
    X.setLineDash([]); X.lineDashOffset = 0;
    oak(X, w * 0.2, gy, Math.min(U * 4.5, h * 0.75), 1);
    sprout(X, w * 0.8, gy, U * 1.6, 0.4 + 0.6 * ((Math.sin(t * 0.5) + 1) / 2));
    for (let i = 0; i < 18; i++) { const sp = 0.05 + r() * 0.05, ph = (t * sp + r()) % 1; const x = w * (0.1 + r() * 0.6) + Math.sin(t * 1.3 + i) * U * 0.8 + ph * U * 2, y = h * 0.1 + ph * (gy - h * 0.1); X.fillStyle = `hsla(${25 + r() * 25},75%,${50 + r() * 15}%,${Math.min(1, (1 - ph) * 3)})`; leafAt(X, x, y, U * 0.32, t * 2 + i); }
    tag(X, 'todo cambio es un «movimiento»', w / 2, h * 0.08, { a: ease((t - 0.8) / 1.2) });
  } };
  SC.fire = {
    acts: (S) => [{ l: S.go ? 'Empezar de nuevo' : 'Acerca el fuego', f: () => { if (S.go) { S.go = false; S.h = 0; S.p = 0; } else S.go = true; }, on: S.go }],
    draw(X, S, t, w, h, dt) {
      S.p = clamp((S.p || 0) + (S.go ? dt * 0.7 : -dt * 2), 0, 1); if (S.go && S.p >= 1) S.h = clamp((S.h || 0) + dt * 0.6, 0, 1);
      const gy = h * 0.7, lx = w * 0.64, lw = Math.min(U * 3.6, w * 0.42), lh = U * 0.75;
      const fx = mix(w * 0.18, lx - lw * 0.25, ease(S.p)), fy = mix(gy, gy - lh * 0.45, ease(S.p));
      logWood(X, lx, gy, lw, lh, S.h || 0);
      if ((S.h || 0) > 0.6) for (let i = 0; i < 4; i++) flame(X, lx - lw * 0.35 + i * lw * 0.24, gy - lh * 0.4, U * 0.5 * ease((S.h - 0.6) / 0.4), t + i * 1.7);
      flame(X, fx, fy, U * 0.7, t);
      X.fillStyle = 'rgba(214,168,74,0.25)'; X.fillRect(w * 0.05, gy + lh * 0.6, w * 0.9, 2);
      const hot = (S.h || 0) > 0.8;
      tag(X, 'fuego: caliente en acto', fx, gy - U * 2.2, { color: GOLDC, maxW: U * 4 });
      tag(X, hot ? 'madera: ahora caliente en acto' : 'madera: caliente en potencia', lx + U * 0.4, gy + U * 1.5, { color: hot ? GOLDC : '#a8c8ff', maxW: U * 5 });
      if (hot) tag(X, 'pasó de la potencia al acto', w / 2, h * 0.1, { a: ease(((S.h || 0) - 0.8) / 0.2) });
    },
  };
  SC.self = { draw(X, S, t, w, h) {
    const cx = w / 2, gy = h * 0.5, lw = Math.min(U * 5, w * 0.7), lh = U * 1;
    X.save(); X.beginPath(); X.rect(cx - lw, 0, lw, h); X.clip(); logWood(X, cx, gy, lw, lh, 0.9); X.restore();
    X.save(); X.beginPath(); X.rect(cx, 0, lw, h); X.clip(); logWood(X, cx, gy, lw, lh, 0); X.fillStyle = 'rgba(120,160,255,0.18)'; rr(X, cx - lw / 2, gy - lh / 2, lw, lh, lh / 2); X.fill(); X.restore();
    for (let i = 0; i < 3; i++) flame(X, cx - lw * 0.38 + i * lw * 0.13, gy - lh * 0.45, U * 0.4, t + i);
    X.fillStyle = 'rgba(14,10,26,0.9)'; X.beginPath(); X.arc(cx, gy, U * 0.55, 0, T2); X.fill(); X.strokeStyle = GOLDC; X.lineWidth = 1.5; X.stroke(); cross(X, cx, gy, U * 0.45, 0.6 + 0.4 * Math.sin(t * 3));
    tag(X, 'en acto', cx - lw * 0.28, gy - U * 1.7, { color: GOLDC }); tag(X, 'en potencia', cx + lw * 0.28, gy - U * 1.7, { color: '#a8c8ff' });
    tag(X, '¿las dos cosas a la vez, y en lo mismo? Imposible', cx, gy + U * 1.6, { maxW: U * 7 });
    tag(X, 'todo lo que se mueve es movido por otro', cx, h * 0.92, { color: GOLDC, maxW: U * 8, a: ease((t - 1.5) / 1.2) });
  } };
  SC.staff = {
    acts: (S) => [{ l: S.stop ? 'Mueve la mano' : 'Detén la mano', f: () => { S.stop = !S.stop; }, on: S.stop }],
    draw(X, S, t, w, h, dt) {
      if (!S.stop) S.ph = (S.ph || 0) + dt * 2.2;
      const off = Math.sin(S.ph || 0) * U * 0.5 + U * 0.5, gy = h * 0.72;
      const hx = w * 0.16 + off, hy = h * 0.4, sx2 = w * 0.62 + off, sy2 = gy - U * 0.4;
      X.strokeStyle = '#a07848'; X.lineWidth = Math.max(4, U * 0.16); X.lineCap = 'round'; X.beginPath(); X.moveTo(hx + U * 0.2, hy + U * 0.1); X.lineTo(sx2, sy2); X.stroke(); X.lineCap = 'butt';
      // mano
      X.fillStyle = '#e8c8a0'; X.beginPath(); X.ellipse(hx, hy, U * 0.5, U * 0.38, -0.5, 0, T2); X.fill(); for (let i = 0; i < 4; i++) { X.beginPath(); X.ellipse(hx + U * 0.3 + i * U * 0.04, hy - U * 0.25 + i * U * 0.17, U * 0.22, U * 0.1, 0.4, 0, T2); X.fill(); }
      X.fillStyle = '#d8b088'; X.fillRect(hx - U * 1.6, hy - U * 0.22, U * 1.2, U * 0.44);
      stone(X, sx2 + U * 0.75, gy, U * 1.5);
      X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy + 2, w, 2);
      const lab = (s, x, y) => tag(X, s, x, y, { maxW: U * 3.4 });
      lab('mano: mueve', hx, hy - U * 1.2); lab('bastón: mueve porque es movido', (hx + sx2) / 2 + U * 0.4, (hy + sy2) / 2 + U * 1.3); lab('piedra: es movida', sx2 + U * 0.8, gy - U * 1.5);
      tag(X, S.stop ? 'en el mismo instante, todo se detiene' : 'todo se mueve a la vez, ahora', w / 2, h * 0.93, { color: GOLDC, maxW: U * 8 });
    },
  };
  SC.gears = {
    init: (S) => { S.n = 4; S.motor = true; S.rot = 0; },
    acts: (S) => [
      { l: '+ 1 engranaje', f: () => { if (S.n !== Infinity) S.n++; } },
      { l: '+ 10', f: () => { if (S.n !== Infinity) S.n += 10; } },
      { l: '∞', f: () => { S.n = Infinity; } },
      { l: S.motor ? 'Quitar el primer motor' : 'Devolver el primer motor', f: () => { S.motor = !S.motor; }, on: !S.motor },
    ],
    draw(X, S, t, w, h, dt) {
      if (S.motor) S.rot += dt * 1.1;
      const maxVis = w < 600 ? 7 : 12, inf = S.n === Infinity, vis = Math.min(inf ? maxVis : S.n, maxVis) + 1;
      const R = Math.min(U * 1.05, (w * 0.86) / (vis * 1.86 + (S.n > maxVis - 1 ? 1.8 : 0))), pitch = R * 1.86;
      const total = vis * pitch + (S.n > maxVis - 1 ? R * 1.8 : 0), x0 = (w - total) / 2 + R, cy = h * 0.46;
      for (let i = 0; i < vis; i++) {
        const x = x0 + i * pitch, dir = i % 2 ? -1 : 1, ang = dir * S.rot + (i % 2 ? PI / 10 : 0);
        if (i === 0) {
          if (S.motor) { glow(X, x, cy, R * 2.6, GOLD, 0.55); gear(X, x, cy, R, 10, ang, '#e9bd5c', '#fff0c0'); }
          else { X.setLineDash([4, 5]); X.strokeStyle = 'rgba(239,227,198,0.5)'; X.lineWidth = 1.5; X.beginPath(); X.arc(x, cy, R * 0.92, 0, T2); X.stroke(); X.setLineDash([]); txt(X, '?', x, cy, { disp: 1, size: R * 0.8, color: DIM }); }
        } else gear(X, x, cy, R, 10, ang, S.motor ? '#6e6488' : '#3a3448', S.motor ? '#c8b8e8' : '#6a6080');
      }
      if (S.n > maxVis - 1) txt(X, inf ? '… ∞' : `… +${S.n - (maxVis - 1)}`, x0 + vis * pitch - R * 0.2, cy, { size: clamp(R * 0.7, 12, 22), color: DIM, align: 'left' });
      tag(X, S.motor ? 'primer motor: mueve' : 'sin primer motor', x0, cy - R * 1.9 - U * 0.3, { color: S.motor ? GOLDC : '#e8a0a8', maxW: U * 3.8 });
      if (vis > 2) tag(X, 'intermedios: solo transmiten', x0 + pitch * Math.min(3, vis - 1), cy + R * 1.8 + U * 0.4, { maxW: U * 4.2 });
      const n = inf ? 'infinitos' : S.n;
      tag(X, S.motor ? `${n} intermedios, y todos giran gracias al primero` : `${n} intermedios… y ninguno se mueve`, w / 2, h * 0.92, { color: S.motor ? GOLDC : '#ffb0b8', maxW: U * 9 });
    },
  };
  SC.time = { draw(X, S, t, w, h) {
    const [A, B] = cells(2, w, h);
    // dominós en el tiempo (no es esto)
    X.save(); X.translate(A.x, A.y); X.globalAlpha = 0.55;
    const n = 7, gy = A.h * 0.66, dw = A.w * 0.6 / n, k = (t * 0.6) % (n + 3);
    for (let i = 0; i < n; i++) { const fall = clamp(k - i, 0, 1); X.save(); X.translate(A.w * 0.2 + i * dw, gy); X.rotate(ease(fall) * 1.05); X.fillStyle = '#d8ccb0'; X.fillRect(-dw * 0.14, -dw * 1.5, dw * 0.28, dw * 1.5); X.restore(); }
    arrow(X, A.w * 0.8, gy + U * 0.5, A.w * 0.2, gy + U * 0.5, 'rgba(239,227,198,0.6)', 1.5); X.globalAlpha = 1;
    txt(X, 'hacia el pasado', A.w / 2, gy + U * 0.85, { size: clamp(U * 0.28, 11, 14), color: DIM });
    tag(X, 'No: fichas que cayeron hace siglos', A.w / 2, A.h * 0.2, { maxW: A.w * 0.9, color: '#e8b0b8' });
    X.restore();
    // cadena que sostiene ahora (sí)
    X.save(); X.translate(B.x, B.y);
    const cx = B.w / 2, top = B.h * 0.12, sw = Math.sin(t * 0.9) * 0.05;
    X.fillStyle = '#d6a84a'; X.fillRect(cx - U * 1.2, top, U * 2.4, 4);
    X.save(); X.translate(cx, top + 4); X.rotate(sw); const links = 6, ll = (B.h * 0.5) / links;
    for (let i = 0; i < links; i++) { X.strokeStyle = '#e8c878'; X.lineWidth = 2.5; X.beginPath(); X.ellipse(0, i * ll + ll / 2, i % 2 ? 3 : ll * 0.22, ll * 0.55, 0, 0, T2); X.stroke(); }
    lantern(X, 0, links * ll + U * 0.5, U * 0.6, 1); X.restore();
    tag(X, 'Sí: cada eslabón sostiene ahora al siguiente', cx, B.h * 0.9, { maxW: B.w * 0.9, color: GOLDC });
    X.restore();
  } };
  SC.pure = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.46, R = Math.min(w, h) * 0.42; const pts = [];
    for (let ring = 1; ring <= 3; ring++) for (let i = 0; i < ring * 5; i++) { const a = t * (0.5 / ring) * (ring % 2 ? 1 : -1) + i * T2 / (ring * 5); pts.push([cx + Math.cos(a) * R * ring / 3 * 1.2, cy + Math.sin(a) * R * ring / 3 * 0.75]); }
    threads(X, cx, cy, pts, 0.12);
    for (const [x, y] of pts) { glow(X, x, y, U * 0.3, BLUE, 0.5); dot(X, x, y, 2, '#dfe8ff'); }
    sun(X, cx, cy, U * 0.7, 0, 1, true);
    tag(X, 'acto puro: mueve sin ser movido', cx, cy + U * 1.5, { color: GOLDC, maxW: U * 6, a: ease((t - 0.6) / 1.2) });
    tag(X, '«y esto todos lo entienden como Dios»', cx, h * 0.93, { it: 1, maxW: U * 8, a: ease((t - 1.8) / 1.2) });
  } };
  SC.notgear = { draw(X, S, t, w, h) {
    const cy = h * 0.74, R = Math.min(U * 0.7, w / 14);
    for (let i = 0; i < 5; i++) gear(X, w / 2 + (i - 2) * R * 1.86, cy, R, 10, (i % 2 ? -1 : 1) * t + (i % 2 ? PI / 10 : 0), '#6e6488', '#c8b8e8');
    const lx = w * 0.68, ly = h * 0.22;
    X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const gx = w / 2 + (i - 2) * R * 1.86; X.strokeStyle = `rgba(${GOLD},0.12)`; X.lineWidth = 8; X.beginPath(); X.moveTo(lx, ly); X.lineTo(gx, cy - R); X.stroke(); } X.restore();
    sun(X, lx, ly, U * 0.55, t, 1);
    const gx = w * 0.22, gyy = h * 0.3; gear(X, gx, gyy, U * 1.1, 14, 0, '#4a4258', '#8a809a'); cross(X, gx, gyy, U * 1.2, 0.85);
    tag(X, 'No: el engranaje más grande', gx, gyy + U * 1.7, { maxW: U * 4, color: '#e8b0b8' });
    tag(X, 'Sí: la fuente, fuera de la cadena', lx, ly + U * 1.4, { maxW: U * 4.2, color: GOLDC });
  } };

  // -------- II. causa eficiente
  SC.sunTree = { draw(X, S, t, w, h) {
    const sx = w * 0.2, sy = h * 0.2, tx = w * 0.55, gy = h * 0.82;
    sun(X, sx, sy, U * 0.6, t);
    X.save(); X.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const p = (t * 0.35 + i / 6) % 1; dot(X, mix(sx, tx, p), mix(sy, gy - U * 2, p), 2.5, `rgba(${GOLD},${1 - p})`); } X.restore();
    oak(X, tx, gy, Math.min(U * 4, h * 0.7), 1);
    for (let i = 0; i < 5; i++) dot(X, tx + Math.cos(i * 1.3) * U * 0.9, gy - U * 2.6 + Math.sin(i * 2.1) * U * 0.5, U * 0.12, '#e8604a');
    const fy = gy - U * 0.15, fx = w * 0.84; dot(X, fx, fy, U * 0.2, '#e8604a'); glow(X, fx, fy, U * 0.6, '255,120,90', 0.4);
    X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy, w, 2);
    tag(X, 'el sol hace crecer el árbol', mix(sx, tx, 0.5), sy + U * 0.4, { maxW: U * 3.8 }); tag(X, 'el árbol da el fruto', fx, fy - U * 1.2, { maxW: U * 3 });
    tag(X, 'un orden de causas eficientes', w / 2, h * 0.94, { color: GOLDC, a: ease((t - 1) / 1.2) });
  } };
  SC.selfCause = { draw(X, S, t, w, h) {
    const cx = w / 2, gy = h * 0.68;
    X.setLineDash([5, 5]); X.strokeStyle = 'rgba(239,227,198,0.6)'; X.lineWidth = 1.5;
    X.beginPath(); X.arc(cx, gy - U * 2.2, U * 0.4, 0, T2); X.stroke();
    X.beginPath(); X.moveTo(cx - U * 0.62, gy); X.quadraticCurveTo(cx - U * 0.68, gy - U * 1.7, cx, gy - U * 1.75); X.quadraticCurveTo(cx + U * 0.68, gy - U * 1.7, cx + U * 0.62, gy); X.stroke(); X.setLineDash([]);
    const a0 = t * 1.5; X.strokeStyle = `rgba(${GOLD},0.8)`; X.lineWidth = 2.5; X.beginPath(); X.arc(cx, gy - U * 1.3, U * 1.6, a0, a0 + PI * 1.6); X.stroke();
    const ae = a0 + PI * 1.6; arrow(X, cx + Math.cos(ae - 0.1) * U * 1.6, gy - U * 1.3 + Math.sin(ae - 0.1) * U * 1.6, cx + Math.cos(ae) * U * 1.6, gy - U * 1.3 + Math.sin(ae) * U * 1.6, `rgba(${GOLD},0.9)`, 2.5);
    cross(X, cx + U * 2, gy - U * 2.6, U * 0.7, 0.9);
    tag(X, 'para causarse, tendría que existir antes de existir', cx, h * 0.12, { maxW: U * 7 });
    tag(X, 'nada es causa eficiente de sí mismo', cx, h * 0.92, { color: GOLDC, maxW: U * 8, a: ease((t - 1.2) / 1.2) });
  } };
  function lampRow(X, S, t, x0, x1, y, n, on, s) {
    const vis = Math.min(n, 7); const step = (x1 - x0) / vis;
    for (let i = 0; i < vis; i++) {
      const x = x0 + step * (i + 0.5), px = i ? x0 + step * (i - 0.5) : x0 - step * 0.3;
      if (on > 0.02) { X.strokeStyle = `rgba(${GOLD},${0.35 * on})`; X.lineWidth = 3; X.beginPath(); X.moveTo(px, y); X.lineTo(x, y); X.stroke(); const p = (t * 1.2 + i * 0.3) % 1; dot(X, mix(px, x, p), y, 2.2, `rgba(255,250,220,${on})`); }
      lantern(X, x, y, s, on);
    }
    if (n > vis) txt(X, `+${n - vis}`, x1 + U * 0.1, y, { color: DIM, align: 'left', size: clamp(U * 0.32, 12, 16) });
  }
  SC.lamps = {
    init: (S) => { S.on = true; S.n = 4; S.a = 1; },
    acts: (S) => [{ l: S.on ? 'Apagar la fuente' : 'Encender la fuente', f: () => { S.on = !S.on; tone(S.on ? 523 : 262, 0.4); }, on: !S.on }, { l: '+ Lámpara', f: () => { S.n++; } }, { l: '+ 100', f: () => { S.n += 100; } }],
    draw(X, S, t, w, h) {
      S.a = S.on ? 1 : 0; // a la vez: sin retraso
      const y = h * 0.48, sx = w * 0.1, s = Math.min(U * 0.55, w / 22);
      if (S.on) sun(X, sx, y, s * 1.1, t, 1, true); else { X.setLineDash([4, 4]); X.strokeStyle = 'rgba(239,227,198,0.5)'; X.beginPath(); X.arc(sx, y, s * 1.1, 0, T2); X.stroke(); X.setLineDash([]); }
      lampRow(X, S, t, sx + s * 1.6, w * 0.9, y, S.n, S.a, s);
      tag(X, S.on ? 'fuente' : 'sin fuente', sx + U * 0.4, y - U * 1.5, { color: S.on ? GOLDC : '#e8a0a8', maxW: U * 3 });
      tag(X, S.on ? `${S.n} lámparas brillan ahora, porque la fuente da su luz ahora` : `${S.n} lámparas… y ninguna brilla`, w / 2, h * 0.88, { color: S.on ? GOLDC : '#ffb0b8', maxW: U * 9 });
    },
  };
  const MEL = [523, 587, 659, 784, 659, 587, 523, 440, 392, 440, 523, 659];
  SC.song = {
    init: (S) => { S.play = false; S.notes = []; S.mi = 0; S.last = -9; },
    acts: (S) => [{ l: S.play ? '♪ Sonando… (suelta para parar)' : 'Mantén pulsado para tocar', hold: true, on: S.play }],
    draw(X, S, t, w, h, dt) {
      const top = h * 0.3, gap = U * 0.32, lx = w * 0.14;
      for (let i = 0; i < 5; i++) { X.strokeStyle = `rgba(239,227,198,${S.play ? 0.45 : 0.2})`; X.lineWidth = 1; X.beginPath(); X.moveTo(lx + U, top + i * gap); X.lineTo(w * 0.95, top + i * gap); X.stroke(); }
      // lira
      X.strokeStyle = '#e8c878'; X.lineWidth = 3; X.beginPath(); X.moveTo(lx - U * 0.6, top + gap * 5); X.quadraticCurveTo(lx - U * 1, top - gap, lx - U * 0.45, top - gap * 1.5); X.moveTo(lx + U * 0.6, top + gap * 5); X.quadraticCurveTo(lx + U * 1, top - gap, lx + U * 0.45, top - gap * 1.5); X.stroke();
      X.beginPath(); X.moveTo(lx - U * 0.62, top - gap * 0.6); X.lineTo(lx + U * 0.62, top - gap * 0.6); X.stroke();
      for (let i = 0; i < 4; i++) { const xx = lx - U * 0.35 + i * U * 0.23; const vib = S.play ? Math.sin(t * 40 + i) * 1.5 : 0; X.lineWidth = 1; X.beginPath(); X.moveTo(xx, top - gap * 0.6); X.quadraticCurveTo(xx + vib, top + gap * 2, xx, top + gap * 4.6); X.stroke(); }
      if (S.play) { glow(X, lx, top + gap * 2, U * 1.6, GOLD, 0.35); if (t - S.last > 0.34) { S.last = t; const f = MEL[S.mi++ % MEL.length]; tone(f, 0.55, 0.06); S.notes.push({ x: lx + U, f, a: 1 }); } }
      for (const n of S.notes) { n.x += dt * U * 2.2; if (!S.play) n.a -= dt * 7; const y = top + gap * 4 - ((n.f - 392) / (784 - 392)) * gap * 4; txt(X, '♪', n.x, y, { size: U * 0.55, color: GOLDC, a: clamp(n.a, 0, 1), shadow: 'rgba(255,200,90,0.8)' }); }
      S.notes = S.notes.filter((n) => n.a > 0 && n.x < w);
      tag(X, S.play ? 'la canción existe mientras se toca' : 'sin quien toque, ni un segundo de canción', w / 2, h * 0.86, { color: S.play ? GOLDC : PARCH, maxW: U * 8 });
    },
  };
  SC.grand = {
    init: (S) => { S.time = false; S.src = true; S.g = 1; },
    acts: (S) => [{ l: S.time ? 'Volver atrás' : 'Pasa el tiempo', f: () => { S.time = !S.time; }, on: S.time }, { l: S.src ? 'Apaga la fuente' : 'Enciende la fuente', f: () => { S.src = !S.src; }, on: !S.src }],
    draw(X, S, t, w, h, dt) {
      S.g = mix(S.g, S.time ? 0 : 1, Math.min(1, dt * 2.5)); const [A, B] = cells(2, w, h); const hor = A.w < w;
      X.save(); X.translate(A.x, A.y);
      const gy = A.h * (hor ? 0.68 : 0.7), s = Math.min(U * 0.55, A.h * 0.18), xs = [0.22, 0.5, 0.78].map((k) => A.w * k);
      person(X, xs[0], gy, s * 1.05, '#d8ccb0', 0.15 + 0.85 * S.g); person(X, xs[1], gy, s, '#e8dcc0', 0.35 + 0.65 * S.g); person(X, xs[2], gy, s * 0.8, '#fff0d0', 1); glow(X, xs[2], gy - s, s * 2, GOLD, 0.25);
      for (let i = 0; i < 2; i++) arrow(X, xs[i] + s * 0.6, gy - s, xs[i + 1] - s * 0.6, gy - s, 'rgba(239,227,198,0.5)', 1.5);
      ['abuelo', 'padre', 'tú'].forEach((n, i) => txt(X, n, xs[i], gy + s * 0.45, { size: clamp(U * 0.28, 11, 15), color: DIM }));
      tag(X, 'accidental, en el tiempo: tú sigues aunque el abuelo ya no viva', A.w / 2, hor ? A.h * 0.18 : A.h * 0.16, { maxW: A.w * 0.92, size: clamp(U * 0.3, 11, 15) });
      X.restore();
      X.save(); X.translate(B.x, B.y);
      const y = B.h * (hor ? 0.52 : 0.55), ls = Math.min(U * 0.5, B.h * 0.14);
      if (S.src) sun(X, B.w * 0.16, y, ls, t, 1, false); else { X.setLineDash([4, 4]); X.strokeStyle = 'rgba(239,227,198,0.5)'; X.beginPath(); X.arc(B.w * 0.16, y, ls, 0, T2); X.stroke(); X.setLineDash([]); }
      lampRow(X, S, t, B.w * 0.26, B.w * 0.9, y, 3, S.src ? 1 : 0, ls);
      tag(X, 'esencial, ahora: sin la fuente, todo se apaga a la vez', B.w / 2, hor ? B.h * 0.18 : B.h * 0.16, { maxW: B.w * 0.92, size: clamp(U * 0.3, 11, 15), color: GOLDC });
      X.restore();
      X.strokeStyle = 'rgba(214,168,74,0.3)'; X.beginPath(); if (hor) { X.moveTo(w / 2, h * 0.1); X.lineTo(w / 2, h * 0.9); } else { X.moveTo(w * 0.1, h / 2); X.lineTo(w * 0.9, h / 2); } X.stroke();
    },
  };
  SC.firstCause = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.47, R = Math.min(w * 0.42, h * 0.4);
    for (let ring = 1; ring <= 2; ring++) for (let i = 0; i < ring * 6; i++) {
      const a = i * T2 / (ring * 6) + ring * 0.3, x = cx + Math.cos(a) * R * ring / 2, y = cy + Math.sin(a) * R * ring / 2 * 0.8;
      const fx = ring === 1 ? cx : cx + Math.cos(a) * R / 2, fy = ring === 1 ? cy : cy + Math.sin(a) * R / 2 * 0.8;
      X.strokeStyle = `rgba(${GOLD},0.25)`; X.lineWidth = 1.5; X.beginPath(); X.moveTo(fx, fy); X.lineTo(x, y); X.stroke();
      const p = (t * 0.6 + i * 0.13) % 1; dot(X, mix(fx, x, p), mix(fy, y, p), 2, '#fff6dc'); lantern(X, x, y, U * 0.32, 1);
    }
    sun(X, cx, cy, U * 0.6, t);
    tag(X, 'primera causa: da el ser ahora', cx, cy + U * 1.3, { color: GOLDC, maxW: U * 5.5 });
    tag(X, '«a la que todos llaman Dios»', cx, h * 0.94, { it: 1, a: ease((t - 1.5) / 1.2) });
  } };

  // -------- III. contingencia
  const HUES = ['255,190,215', '200,215,255', '255,225,150', '220,190,255', '255,170,150', '190,240,220'];
  function field(X, t, w, h, gy, n, alpha, seed = 3, cycle = true) {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) { const x = w * (0.06 + 0.88 * (i + 0.5) / n) + (r() - 0.5) * U * 0.4, sp = 0.18 + r() * 0.2, ph = r() * T2; const b = cycle ? clamp(Math.sin(t * sp + ph) * 1.4 + 0.4, 0, 1) : 1; flower(X, x, gy, U * (0.8 + r() * 0.5), b, HUES[i % HUES.length], alpha); }
  }
  function sky(X, t, w, h, n, alpha, seed = 5, cycle = true) {
    const r = rnd(seed);
    for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h * 0.45, sp = 0.15 + r() * 0.2, ph = r() * T2; const a = cycle ? clamp(Math.sin(t * sp + ph) * 1.5 + 0.3, 0, 1) : 1; sparkle(X, x, y, U * (0.12 + r() * 0.12), a * alpha); }
  }
  SC.flowers = { draw(X, S, t, w, h) {
    const gy = h * 0.86; X.fillStyle = fadeDown(X, gy, h, '40,70,45', 0.4); X.fillRect(0, gy, w, h - gy);
    sky(X, t, w, h, 18, 1); field(X, t, w, h, gy, w < 600 ? 7 : 11, 1);
    tag(X, 'pueden ser y no ser', w / 2, h * 0.55, { color: GOLDC, a: ease((t - 1) / 1.2) });
  } };
  SC.lifeline = { draw(X, S, t, w, h) {
    const k = (t / 9) % 1, bx0 = w * 0.08, bx1 = w * 0.92, by = h * 0.82, a0 = 0.3, a1 = 0.72;
    const b = k < a0 ? 0 : k > a1 ? 0 : Math.sin(((k - a0) / (a1 - a0)) * PI);
    const fx = w / 2, gy = h * 0.62; flower(X, fx, gy, U * 2.2, clamp(b * 1.3, 0, 1), HUES[0], clamp(b * 2, 0, 1));
    X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(w * 0.3, gy, w * 0.4, 2);
    X.fillStyle = '#2a2438'; rr(X, bx0, by - 7, bx1 - bx0, 14, 7); X.fill();
    const g = X.createLinearGradient(mix(bx0, bx1, a0), 0, mix(bx0, bx1, a1), 0); g.addColorStop(0, 'rgba(255,211,106,0.2)'); g.addColorStop(0.5, 'rgba(255,211,106,0.95)'); g.addColorStop(1, 'rgba(255,211,106,0.2)');
    X.fillStyle = g; rr(X, mix(bx0, bx1, a0), by - 7, (bx1 - bx0) * (a1 - a0), 14, 7); X.fill();
    const cx = mix(bx0, bx1, k); X.fillStyle = '#fff'; X.beginPath(); X.moveTo(cx, by - 10); X.lineTo(cx - 6, by - 20); X.lineTo(cx + 6, by - 20); X.fill();
    const sz = clamp(U * 0.3, 11, 15);
    txt(X, 'no era', mix(bx0, bx1, a0 / 2), by + 20, { size: sz, color: DIM }); txt(X, 'es', mix(bx0, bx1, (a0 + a1) / 2), by + 20, { size: sz, color: GOLDC }); txt(X, 'ya no es', mix(bx0, bx1, (1 + a1) / 2), by + 20, { size: sz, color: DIM });
    tag(X, 'lo que puede no ser, alguna vez no es', w / 2, h * 0.12, { maxW: U * 8 });
  } };
  SC.hypo = {
    init: (S) => { S.s = 1; },
    acts: (S) => [{ range: true, v: S.s, l: 'Retrocede en el tiempo', f: (v) => { S.s = v; } }],
    draw(X, S, t, w, h) {
      const r = rnd(11), gy = h * 0.8, items = []; const n = w < 600 ? 14 : 22;
      for (let i = 0; i < n; i++) items.push({ x: w * (0.05 + 0.9 * r()), y: i % 2 ? gy : h * (0.08 + r() * 0.42), b: 0.06 + r() * 0.88, star: !(i % 2), hue: HUES[i % 6], s: 0.7 + r() * 0.6 });
      let alive = 0;
      for (const it of items) { const a = clamp((S.s - it.b) * 12, 0, 1); if (a > 0) alive++; if (it.star) sparkle(X, it.x, it.y, U * 0.18 * it.s, a); else flower(X, it.x, it.y, U * it.s, a, it.hue, a); }
      X.fillStyle = 'rgba(214,168,74,0.25)'; X.fillRect(0, gy, w, 2);
      const yr = S.s >= 0.99 ? 'ahora' : alive ? 'antes…' : 'nada';
      if (!alive) { glow(X, w / 2, h * 0.45, U * 3, '20,10,30', 0.6); tag(X, 'si todo pudiera no ser, alguna vez no habría habido nada', w / 2, h * 0.45, { color: '#ffb0b8', maxW: U * 7.5 }); }
      else tag(X, yr === 'ahora' ? 'ahora: hay cosas' : `${alive} cosas… cada vez menos`, w / 2, h * 0.92, { maxW: U * 7 });
    },
  };
  SC.contra = { draw(X, S, t, w, h) {
    const [A, B] = cells(2, w, h), hor = A.w < w;
    X.save(); X.translate(A.x, A.y); glow(X, A.w / 2, A.h / 2, Math.min(A.w, A.h) * 0.4, '10,6,20', 0.9);
    X.strokeStyle = 'rgba(239,227,198,0.25)'; X.setLineDash([3, 5]); X.beginPath(); X.arc(A.w / 2, A.h / 2, Math.min(A.w, A.h) * 0.22, 0, T2); X.stroke(); X.setLineDash([]);
    txt(X, 'nada', A.w / 2, A.h / 2, { it: 1, color: DIM, size: clamp(U * 0.4, 13, 20) });
    tag(X, 'si todo fuera contingente', A.w / 2, A.h * 0.14, { maxW: A.w * 0.9, size: clamp(U * 0.3, 11, 15) }); X.restore();
    X.save(); X.translate(B.x, B.y); sky(X, t, B.w, B.h, 10, 1, 9, false); field(X, t, B.w, B.h, B.h * 0.85, 5, 1, 4, false);
    tag(X, 'pero ahora hay cosas', B.w / 2, B.h * 0.55, { maxW: B.w * 0.9, color: GOLDC, size: clamp(U * 0.3, 11, 15) }); X.restore();
    const ax0 = hor ? w * 0.4 : w / 2, ay0 = hor ? h / 2 : h * 0.4, ax1 = hor ? w * 0.6 : w / 2, ay1 = hor ? h / 2 : h * 0.6;
    arrow(X, ax0, ay0, ax1, ay1, 'rgba(239,227,198,0.6)', 2, [5, 4]); cross(X, (ax0 + ax1) / 2, (ay0 + ay1) / 2, U * 0.5, 0.6 + 0.4 * Math.sin(t * 3));
    tag(X, 'de la nada, nada sale: luego hay algo necesario', w / 2, h * 0.94, { color: GOLDC, maxW: U * 9, a: ease((t - 1.2) / 1.2) });
  } };
  SC.rings = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.47, R = Math.min(w * 0.4, h * 0.4); const inner = [];
    for (let i = 0; i < 5; i++) { const a = t * 0.15 + i * T2 / 5; inner.push([cx + Math.cos(a) * R * 0.45, cy + Math.sin(a) * R * 0.38]); }
    threads(X, cx, cy, inner, 0.35);
    inner.forEach(([x, y], i) => { for (let j = 0; j < 2; j++) { const a = t * 0.15 + i * T2 / 5 + (j - 0.5) * 0.5; const ox = cx + Math.cos(a) * R, oy = cy + Math.sin(a) * R * 0.82; X.strokeStyle = `rgba(${GOLD},0.2)`; X.beginPath(); X.moveTo(x, y); X.lineTo(ox, oy); X.stroke(); sparkle(X, ox, oy, U * 0.14, 0.8); } glow(X, x, y, U * 0.5, BLUE, 0.5); dot(X, x, y, U * 0.1, '#eaf0ff'); });
    sun(X, cx, cy, U * 0.5, t);
    tag(X, 'necesario por sí', cx, cy + U * 1.1, { color: GOLDC, maxW: U * 4 });
    tag(X, 'necesario por otro: recibe de él su necesidad', cx, h * 0.07, { maxW: U * 7.5, size: clamp(U * 0.3, 11, 15) });
    tag(X, 'y en esta serie tampoco se va al infinito', cx, h * 0.94, { maxW: U * 8, a: ease((t - 1.2) / 1.2) });
  } };
  SC.sustain = {
    init: (S) => { S.off = false; S.a = 1; },
    acts: (S) => [{ l: S.off ? 'Que vuelva a estar' : 'Imagina que no estuviera', f: () => { S.off = !S.off; }, on: S.off }],
    draw(X, S, t, w, h, dt) {
      S.a = clamp(S.a + (S.off ? -dt * 1.6 : dt * 1.6), 0, 1); const cx = w / 2, cy = h * 0.2, gy = h * 0.86, r = rnd(4), n = w < 600 ? 7 : 11, pts = [];
      for (let i = 0; i < n; i++) pts.push([w * (0.06 + 0.88 * (i + 0.5) / n), gy - U * 1.1]);
      threads(X, cx, cy, pts, 0.22 * S.a);
      if (S.a > 0.01) sun(X, cx, cy, U * 0.55, t, S.a); X.setLineDash([4, 5]); X.strokeStyle = `rgba(239,227,198,${0.5 * (1 - S.a)})`; X.beginPath(); X.arc(cx, cy, U * 0.55, 0, T2); X.stroke(); X.setLineDash([]);
      sky(X, t, w, h, 10, S.a, 6, false); field(X, t, w, h, gy, n, S.a, 4, false); r();
      if (S.a < 0.3) tag(X, 'nada de lo que puede no ser seguiría siendo', w / 2, h * 0.55, { color: '#ffb0b8', maxW: U * 7, a: 1 - S.a / 0.3 });
      else tag(X, 'lo necesario sostiene ahora lo contingente', w / 2, h * 0.55, { color: GOLDC, maxW: U * 7, a: S.a });
    },
  };
  SC.necessary = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.4, gy = h * 0.88;
    sky(X, t, w, h, 16, 0.8, 8); field(X, t, w, h, gy, w < 600 ? 7 : 11, 1, 5, false);
    sun(X, cx, cy, U * 0.8, t); tag(X, 'necesario por sí: no recibe el ser, lo da', cx, cy + U * 1.7, { color: GOLDC, maxW: U * 6 });
    tag(X, '«y esto todos lo llaman Dios»', cx, h * 0.07, { it: 1, a: ease((t - 1.5) / 1.2) });
  } };

  // -------- IV. grados
  const BEINGS = ['piedra', 'planta', 'animal', 'persona'], ADDS = ['existe', '+ vive', '+ siente', '+ entiende y ama'];
  function being(X, id, x, y, s, t) { if (id === 0) stone(X, x, y, s); else if (id === 1) sprout(X, x, y, s * 1.1, 1); else if (id === 2) bird(X, x, y - s * 0.4, s, '#c8b090', t); else { person(X, x, y, s * 0.6, '#fff0d0'); glow(X, x, y - s * 0.6, s, GOLD, 0.25); } }
  SC.compare = { draw(X, S, t, w, h) {
    const rows = ['bueno', 'verdadero', 'noble'], x0 = w * 0.18, x1 = w * 0.86;
    rows.forEach((r, i) => { const y = h * (0.25 + i * 0.22); const g = X.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(90,80,120,0.4)'); g.addColorStop(1, 'rgba(255,220,140,0.95)'); X.fillStyle = g; rr(X, x0, y - 6, (x1 - x0) * ease((t - i * 0.3) / 1.5), 12, 6); X.fill(); txt(X, r, x0 - U * 0.2, y, { align: 'right', disp: 1, size: clamp(U * 0.3, 11, 16), color: GOLDC }); });
    txt(X, 'menos', x0, h * 0.82, { color: DIM, size: clamp(U * 0.3, 11, 15) }); txt(X, 'más', x1, h * 0.82, { color: GOLDC, size: clamp(U * 0.3, 11, 15) });
    glow(X, x1 + U * 0.4, h * 0.47, U * 1.6, GOLD, 0.3 + 0.1 * Math.sin(t * 2));
  } };
  SC.order = {
    init: (S) => { let o; do { o = [0, 1, 2, 3].sort(() => Math.random() - 0.5); } while (o.join() === '0,1,2,3'); S.o = o; S.p = []; S.pos = {}; S.err = -9; S.done = false; },
    acts: (S) => [{ l: 'Barajar de nuevo', f: () => SC.order.init(S) }],
    tap(S, x, y) {
      for (const hh of S.hits || []) if (Math.hypot(x - hh.x, y - hh.y) < hh.r) {
        if (hh.id === S.p.length) { S.p.push(hh.id); tone(392 + S.p.length * 98, 0.5); if (S.p.length === 4) { S.done = true; S.dt0 = S.tt; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, 0.05), i * 120)); } }
        else { S.err = S.tt; S.p = []; tone(180, 0.35, 0.06); }
        return true;
      }
      return false;
    },
    draw(X, S, t, w, h, dt) {
      S.tt = t; const s = Math.min(U * 1.1, w / 7), top = h * 0.24, hits = [];
      const rest = S.o.filter((id) => !S.p.includes(id)); const shake = t - S.err < 0.4 ? Math.sin(t * 60) * 6 : 0;
      const sx0 = w * 0.14, sx1 = w * 0.86, sy0 = h * 0.86, sy1 = h * 0.42;
      if (S.done) { const a = ease((t - S.dt0) / 1); stairs(X, sx0, sy0, sx1, sy1, 4, a); sun(X, sx1 + U * 0.2, sy1 - U * 1.4, U * 0.45, t, a); tag(X, 'el máximo da la medida del más y el menos', w / 2, U * 0.6, { color: GOLDC, maxW: U * 8, a }); }
      else { X.strokeStyle = 'rgba(214,168,74,0.3)'; X.setLineDash([4, 6]); X.beginPath(); for (let i = 0; i < 4; i++) { const x = sx0 + (sx1 - sx0) * (i + 0.5) / 4, y = sy0 - (sy0 - sy1) * (i + 1) / 4; X.moveTo(x - s * 0.5, y); X.lineTo(x + s * 0.5, y); } X.stroke(); X.setLineDash([]); }
      for (const id of [0, 1, 2, 3]) {
        let tx, ty; const pi = S.p.indexOf(id);
        if (pi >= 0) { tx = sx0 + (sx1 - sx0) * (pi + 0.5) / 4; ty = sy0 - (sy0 - sy1) * (pi + 1) / 4 - 2; }
        else { const ri = rest.indexOf(id); tx = w * (0.5 + (ri - (rest.length - 1) / 2) * Math.min(0.22, 0.85 / Math.max(1, rest.length))) + shake; ty = top + s * 0.5; }
        const P = S.pos[id] || (S.pos[id] = { x: tx, y: ty }); P.x = mix(P.x, tx, Math.min(1, dt * 8)); P.y = mix(P.y, ty, Math.min(1, dt * 8));
        if (pi < 0) { glow(X, P.x, P.y - s * 0.4, s * 0.9, GOLD, 0.15 + 0.1 * Math.sin(t * 3 + id)); hits.push({ x: P.x, y: P.y - s * 0.4, r: s * 0.75, id }); }
        being(X, id, P.x, P.y, s * 0.8, t);
        txt(X, pi >= 0 && S.done ? ADDS[id] : BEINGS[id], P.x, P.y + U * 0.4, { size: clamp(U * 0.28, 11, 15), color: pi >= 0 ? GOLDC : PARCH });
      }
      S.hits = hits;
      if (!S.done) tag(X, t - S.err < 2.5 ? 'pista: ¿quién solo existe? ¿quién además vive, siente, entiende?' : 'toca de menos a más ser', w / 2, U * 0.55, { maxW: U * 8, color: t - S.err < 2.5 ? '#ffb0b8' : PARCH });
    },
  };
  SC.summit = { draw(X, S, t, w, h) {
    const x0 = w * 0.1, y0 = h * 0.9, x1 = w * 0.78, y1 = h * 0.3;
    stairs(X, x0, y0, x1, y1, 7); sun(X, x1 + U * 0.6, y1 - U * 0.9, U * 0.6, t);
    const k = (t * 0.1) % 1, st = Math.floor(k * 7), fr = k * 7 - st; person(X, x0 + (st + fr) * (x1 - x0) / 7 + U * 0.2, y0 - (st + ease(fr * 1.6)) * (y0 - y1) / 7, U * 0.38, '#efe3c6');
    tag(X, 'lo máximo', x1 + U * 0.3, y1 + U * 0.6, { color: GOLDC, maxW: U * 3 });
    tag(X, '«más» y «menos» se dicen por cercanía a lo máximo', w * 0.38, h * 0.12, { maxW: U * 7 });
  } };
  SC.size = {
    init: (S) => { S.sz = false; },
    acts: (S) => [{ l: S.sz ? 'Ser, bondad, verdad' : '¿Y el tamaño?', f: () => { S.sz = !S.sz; }, on: S.sz }],
    draw(X, S, t, w, h) {
      if (!S.sz) {
        const rows = ['ser', 'bondad', 'verdad'], x0 = w * 0.2, x1 = w * 0.74, lx = w * 0.86, ly = h * 0.42;
        rows.forEach((r, i) => { const y = h * (0.24 + i * 0.18); const g = X.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(90,80,120,0.35)'); g.addColorStop(1, 'rgba(255,220,140,0.95)'); X.fillStyle = g; rr(X, x0, y - 5, x1 - x0, 10, 5); X.fill(); X.strokeStyle = `rgba(${GOLD},0.3)`; X.beginPath(); X.moveTo(x1, y); X.lineTo(lx, ly); X.stroke(); txt(X, r, x0 - U * 0.2, y, { align: 'right', disp: 1, size: clamp(U * 0.3, 11, 16), color: GOLDC }); });
        sun(X, lx, ly, U * 0.45, t);
        const tb = tag(X, 'perfecciones que, en sí, no tienen límite', w / 2, h * 0.84, { color: GOLDC, maxW: U * 7 }); check(X, tb.x - U * 0.5, tb.y + tb.h / 2, U * 0.45);
      } else {
        const gy = h * 0.74; X.fillStyle = '#2a2238'; X.beginPath(); X.moveTo(w * 0.04, gy); X.lineTo(w * 0.3, h * 0.12); X.lineTo(w * 0.42, h * 0.3); X.lineTo(w * 0.56, gy); X.fill();
        X.fillStyle = 'rgba(255,255,255,0.08)'; X.beginPath(); X.moveTo(w * 0.3, h * 0.12); X.lineTo(w * 0.34, h * 0.2); X.lineTo(w * 0.27, h * 0.18); X.fill();
        person(X, w * 0.76, gy, U * 0.45, '#fff0d0'); glow(X, w * 0.76, gy - U * 0.5, U * 1.4, GOLD, 0.4 + 0.1 * Math.sin(t * 2));
        X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy, w, 2);
        tag(X, 'más grande no es más ser', w * 0.3, gy + U * 0.6, { maxW: U * 4 }); tag(X, 'un niño tiene más ser que una montaña', w * 0.74, h * 0.2, { maxW: U * 4, color: GOLDC });
        tag(X, 'no vale para el tamaño ni el calor: el fuego de Tomás es física de su época', w / 2, h * 0.93, { maxW: U * 9, size: clamp(U * 0.3, 11, 15) });
      }
    },
  };
  SC.flowdown = { draw(X, S, t, w, h) {
    const x0 = w * 0.08, y0 = h * 0.9, x1 = w * 0.8, y1 = h * 0.28, n = 5, sw = (x1 - x0) / n, sh = (y0 - y1) / n;
    stairs(X, x0, y0, x1, y1, n, 0.25);
    const lx = x1 + U * 0.5, ly = y1 - U * 0.9; sun(X, lx, ly, U * 0.6, t);
    for (let i = 0; i < n; i++) { const p = clamp(Math.sin(t * 1.4 - (n - 1 - i) * 0.6) * 0.5 + 0.5, 0, 1); glow(X, x0 + (i + 0.5) * sw, y0 - (i + 1) * sh, sw * 0.7, GOLD, 0.15 + 0.45 * p * ((i + 1) / n)); }
    X.save(); X.globalCompositeOperation = 'lighter'; for (let j = 0; j < 30; j++) { const p = (t * 0.22 + j / 30) % 1, x = mix(lx, x0 + sw * 0.5, p) + Math.sin(j * 7 + t) * U * 0.2, y = mix(ly, y0 - sh, p) + Math.sin(p * 30) * 4; dot(X, x, y, 1.8, `rgba(255,236,180,${(1 - p) * 0.9})`); } X.restore();
    tag(X, 'cada grado brilla porque participa de lo máximo', w * 0.4, h * 0.1, { maxW: U * 7 });
    tag(X, 'lo máximamente verdadero es máximamente ente', w * 0.62, h * 0.94, { maxW: U * 7, it: 1, size: clamp(U * 0.3, 11, 15), a: ease((t - 1.5) / 1.2) });
  } };
  SC.source4 = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.42, R = Math.min(w * 0.38, h * 0.34), pts = [];
    for (let i = 0; i < 4; i++) { const a = PI * 0.15 + i * PI * 0.7 / 3 + PI * 0.0; pts.push([cx + Math.cos(a + PI * 0.05) * R * 1.05, cy + Math.sin(a + PI * 0.05) * R * 0.95 + U * 0.4]); }
    pts.forEach(([x, y], i) => { X.strokeStyle = `rgba(${GOLD},0.3)`; X.lineWidth = 1.5; X.beginPath(); X.moveTo(cx, cy); X.lineTo(x, y - U * 0.5); X.stroke(); being(X, 3 - i, x, y, U * 0.8, t); });
    sun(X, cx, cy, U * 0.65, t);
    ['ser', 'bondad', 'verdad'].forEach((s, i) => { const a = -PI / 2 + (i - 1) * 0.9; txt(X, s, cx + Math.cos(a) * U * 1.7, cy + Math.sin(a) * U * 1.5, { disp: 1, size: clamp(U * 0.32, 12, 17), color: GOLDC, a: ease((t - i * 0.4) / 1) }); });
    tag(X, '«y a esto llamamos Dios»', cx, h * 0.95, { it: 1, a: ease((t - 1.6) / 1.2) });
  } };

  // -------- V. gobierno
  SC.acorn = { draw(X, S, t, w, h) {
    const k = (t / 11) % 1, gy = h * 0.86, x = w / 2; X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy, w, 2);
    if (k < 0.15) { glow(X, x, gy - U * 0.5, U * 1.4, GOLD, 0.25); acorn(X, x, gy - U * 0.5, U * 1.3); } else if (k < 0.35) { acorn(X, x + U * 0.5, gy - U * 0.35, U * 1.1 * (1 - (k - 0.15) / 0.2)); sprout(X, x, gy, U * 2.2, ease((k - 0.15) / 0.2)); } else oak(X, x, gy, Math.min(U * 5, h * 0.8), 0.25 + 0.75 * ease((k - 0.35) / 0.45));
    glow(X, x, gy - h * 0.4, h * 0.4, GOLD, 0.08);
    tag(X, 'bellota → encina: no sabe nada, y tiende a su meta', w / 2, h * 0.08, { maxW: U * 8 });
  } };
  const FACES = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]];
  function die(X, x, y, s, n, ang = 0) { X.save(); X.translate(x, y); X.rotate(ang); X.fillStyle = '#f4ecd8'; rr(X, -s / 2, -s / 2, s, s, s * 0.18); X.fill(); for (const [a, b] of FACES[n]) dot(X, a * s * 0.26, b * s * 0.26, s * 0.08, '#2a2030'); X.restore(); }
  SC.dice = {
    init: (S) => { S.d = []; S.o = 0; S.rt = -9; S.pt = -9; },
    acts: (S) => [{ l: 'Lanzar el dado', f: () => { S.d.push(1 + Math.floor(Math.random() * 6)); if (S.d.length > 8) S.d.shift(); S.rt = S.tt; tone(300 + Math.random() * 300, 0.15); } }, { l: 'Plantar una bellota', f: () => { S.o = Math.min(8, S.o + 1); S.pt = S.tt; tone(523, 0.4); } }],
    draw(X, S, t, w, h) {
      S.tt = t; const [A, B] = cells(2, w, h), sz = clamp(U * 0.28, 11, 15);
      X.save(); X.translate(A.x, A.y); const ds = Math.min(U * 1.3, A.h * 0.32), rolling = t - S.rt < 0.6;
      die(X, A.w / 2, A.h * 0.42, ds, rolling ? 1 + Math.floor(t * 20) % 6 : S.d[S.d.length - 1] || 5, rolling ? t * 14 : 0);
      S.d.forEach((n, i) => die(X, A.w / 2 + (i - (S.d.length - 1) / 2) * ds * 0.42, A.h * 0.78, ds * 0.32, n));
      tag(X, 'azar: cada vez distinto', A.w / 2, A.h * 0.1, { maxW: A.w * 0.9, size: sz }); X.restore();
      X.save(); X.translate(B.x, B.y); const gy = B.h * 0.62, g = ease((t - S.pt) / 1.5);
      if (S.o) oak(X, B.w / 2, gy, Math.min(U * 2.4, B.h * 0.5), 0.3 + 0.7 * g); else acorn(X, B.w / 2, gy - U * 0.3, U * 0.7);
      X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(B.w * 0.1, gy, B.w * 0.8, 2);
      for (let i = 0; i < S.o; i++) oak(X, B.w / 2 + (i - (S.o - 1) / 2) * U * 0.55, B.h * 0.86, U * 0.6, 1);
      tag(X, 'naturaleza: siempre, o casi siempre, igual', B.w / 2, B.h * 0.1, { maxW: B.w * 0.9, size: sz, color: GOLDC }); X.restore();
    },
  };
  function arrowShape(X, x, y, ang, L) { X.save(); X.translate(x, y); X.rotate(ang); X.strokeStyle = '#e8d4a8'; X.lineWidth = 2; X.beginPath(); X.moveTo(-L / 2, 0); X.lineTo(L / 2, 0); X.stroke(); X.fillStyle = '#e8d4a8'; X.beginPath(); X.moveTo(L / 2 + 6, 0); X.lineTo(L / 2 - 3, -4); X.lineTo(L / 2 - 3, 4); X.fill(); X.fillStyle = '#d06050'; X.beginPath(); X.moveTo(-L / 2, 0); X.lineTo(-L / 2 - 6, -5); X.lineTo(-L / 2 + 4, 0); X.lineTo(-L / 2 - 6, 5); X.fill(); X.restore(); }
  SC.archer = {
    init: (S) => { S.shot = null; },
    acts: (S) => [{ l: 'Soltar sin arquero', f: () => { S.shot = { t0: S.tt, aim: false, r: Math.random() }; } }, { l: 'Que el arquero apunte', f: () => { S.shot = { t0: S.tt, aim: true }; } }],
    draw(X, S, t, w, h) {
      S.tt = t; const gy = h * 0.8, ax = w * 0.14, ay = gy - U * 1.6, tx = w * 0.86, ty = h * 0.44, tr = Math.min(U * 0.9, w * 0.09);
      X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy, w, 2);
      X.strokeStyle = '#8a6a48'; X.lineWidth = 3; X.beginPath(); X.moveTo(tx, ty); X.lineTo(tx, gy); X.stroke();
      [['#efe3c6', 1], ['#c84a4a', 0.75], ['#efe3c6', 0.5], ['#e8b84a', 0.25]].forEach(([c, k]) => dot(X, tx, ty, tr * k, c));
      const sh = S.shot, st = sh ? t - sh.t0 : 0, archer = !sh || sh.aim;
      const pull = sh && sh.aim ? ease(st / 0.6) * (st < 0.65 ? 1 : 0) : 0;
      // arquero
      const pa = archer ? 1 : 0.18; X.globalAlpha = pa; X.strokeStyle = '#efe3c6'; X.lineWidth = 3; X.lineCap = 'round';
      X.beginPath(); X.arc(ax - U * 0.5, ay - U * 0.95, U * 0.24, 0, T2); X.stroke();
      X.beginPath(); X.moveTo(ax - U * 0.5, ay - U * 0.7); X.lineTo(ax - U * 0.5, ay + U * 0.6); X.lineTo(ax - U * 0.8, gy); X.moveTo(ax - U * 0.5, ay + U * 0.6); X.lineTo(ax - U * 0.2, gy); X.moveTo(ax - U * 0.5, ay - U * 0.4); X.lineTo(ax + U * 0.2, ay); X.moveTo(ax - U * 0.5, ay - U * 0.4); X.lineTo(ax - U * 0.2 - pull * U * 0.5, ay); X.stroke();
      X.strokeStyle = '#c8a060'; X.beginPath(); X.arc(ax, ay, U * 0.8, -1.1, 1.1); X.stroke(); X.lineWidth = 1; X.strokeStyle = '#efe3c6';
      const bx = ax + Math.cos(1.1) * U * 0.8; X.beginPath(); X.moveTo(bx, ay - Math.sin(1.1) * U * 0.8); X.lineTo(ax - U * 0.2 - pull * U * 0.5, ay); X.lineTo(bx, ay + Math.sin(1.1) * U * 0.8); X.stroke(); X.globalAlpha = 1; X.lineCap = 'butt';
      const L = U * 1.2;
      if (!sh) arrowShape(X, ax + U * 0.3, ay, 0, L);
      else if (sh.aim) {
        const f = clamp((st - 0.65) / 0.8, 0, 1);
        if (st < 0.65) arrowShape(X, ax + U * 0.3 - pull * U * 0.5, ay, 0, L);
        else { const x = mix(ax + U * 0.3, tx - L * 0.4, f), arc = Math.sin(f * PI) * U * 0.9, y = mix(ay, ty, f) - arc, ang = Math.atan2((ty - ay) - Math.cos(f * PI) * U * 0.9 * PI, tx - ax); arrowShape(X, x, y, f < 1 ? ang * 0.6 : 0, L); }
        if (f >= 1) { const k = clamp((st - 1.45) / 0.6, 0, 1); glow(X, tx, ty, tr * 3 * (0.5 + k), GOLD, 0.6 * (1 - k * 0.5)); tag(X, 'llega al blanco porque alguien la dirige', w / 2, h * 0.12, { color: GOLDC, maxW: U * 8 }); }
      } else {
        const f = clamp(st / 1.1, 0, 1), dist = U * (0.6 + sh.r * 1.6); const x = ax + U * 0.3 + dist * f, y = ay + (gy - 4 - ay) * f * f, ang = f * (1.2 + sh.r * 2);
        arrowShape(X, x, y, ang, L);
        if (f >= 1) tag(X, 'sin quien la dirija, la flecha no va al blanco', w / 2, h * 0.12, { color: '#ffb0b8', maxW: U * 8 });
      }
    },
  };
  SC.inner = { draw(X, S, t, w, h) {
    const C = cells(3, w, h), sz = clamp(U * 0.28, 11, 15);
    C.forEach((c, i) => {
      X.save(); X.translate(c.x, c.y); const cx = c.w / 2, cy = c.h * 0.5, m = Math.min(c.w, c.h);
      if (i === 0) { const hx = cx - m * 0.28, fx = cx + m * 0.28; flower(X, fx, cy + m * 0.25, m * 0.3, 1, HUES[2]); X.fillStyle = '#c89a40'; rr(X, hx - m * 0.08, cy - m * 0.1, m * 0.16, m * 0.2, 4); X.fill(); const p = (Math.sin(t * 1.2) + 1) / 2; const bx = mix(hx, fx, p), by = cy - m * 0.05 + Math.sin(t * 5) * m * 0.05; dot(X, bx, by, m * 0.04, '#f0c040'); X.strokeStyle = `rgba(${GOLD},0.35)`; X.setLineDash([2, 4]); X.beginPath(); X.moveTo(hx, cy); X.quadraticCurveTo(cx, cy - m * 0.25, fx, cy + m * 0.05); X.stroke(); X.setLineDash([]); txt(X, 'la abeja y su panal', cx, c.h * 0.9, { size: sz, color: DIM }); }
      else if (i === 1) { sun(X, cx, cy, m * 0.07, t, 0.9, false); X.strokeStyle = 'rgba(160,190,255,0.35)'; X.beginPath(); X.ellipse(cx, cy, m * 0.32, m * 0.2, 0, 0, T2); X.stroke(); const a = t * 0.8; dot(X, cx + Math.cos(a) * m * 0.32, cy + Math.sin(a) * m * 0.2, m * 0.04, '#7ab0ff'); txt(X, 'los astros y su órbita', cx, c.h * 0.9, { size: sz, color: DIM }); }
      else { const g = ((t * 0.12) % 1); acorn(X, cx - m * 0.22, cy + m * 0.25, m * 0.16); sprout(X, cx + m * 0.12, cy + m * 0.32, m * 0.45, ease(g * 1.5)); txt(X, 'la semilla y la planta', cx, c.h * 0.9, { size: sz, color: DIM }); }
      glow(X, cx, cy, m * 0.35, GOLD, 0.08 + 0.05 * Math.sin(t * 2 + i));
      X.restore();
    });
    tag(X, 'el fin está inscrito dentro de cada naturaleza', w / 2, U * 0.5, { color: GOLDC, maxW: U * 8 });
  } };
  SC.paley = { draw(X, S, t, w, h) {
    const [A, B] = cells(2, w, h), sz = clamp(U * 0.3, 11, 15);
    X.save(); X.translate(A.x, A.y); const m = Math.min(A.w, A.h), cx = A.w / 2, cy = A.h * 0.52; X.globalAlpha = 0.7;
    X.fillStyle = '#c8a060'; X.beginPath(); X.arc(cx, cy, m * 0.28, 0, T2); X.fill(); X.fillStyle = '#1a1626'; X.beginPath(); X.arc(cx, cy, m * 0.24, 0, T2); X.fill(); X.fillStyle = '#c8a060'; X.fillRect(cx - m * 0.04, cy - m * 0.36, m * 0.08, m * 0.08);
    gear(X, cx - m * 0.08, cy, m * 0.1, 10, t, '#8a7a5a', '#d8c8a0'); gear(X, cx + m * 0.1, cy - m * 0.04, m * 0.08, 8, -t * 1.25 + 0.2, '#8a7a5a', '#d8c8a0'); gear(X, cx + m * 0.03, cy + m * 0.13, m * 0.06, 7, -t * 1.6, '#8a7a5a', '#d8c8a0');
    X.globalAlpha = 1; tag(X, 'No: piezas ajustadas desde fuera', cx, A.h * 0.1, { maxW: A.w * 0.92, size: sz, color: '#e8b0b8' }); X.restore();
    X.save(); X.translate(B.x, B.y); const m2 = Math.min(B.w, B.h), bx = B.w / 2, gy = B.h * 0.84;
    oak(X, bx, gy, m2 * 0.62, 1); glow(X, bx, gy - m2 * 0.4, m2 * 0.35, GOLD, 0.25 + 0.1 * Math.sin(t * 2));
    acorn(X, bx - m2 * 0.25, gy - m2 * 0.04, m2 * 0.1); arrow(X, bx - m2 * 0.2, gy - m2 * 0.1, bx - m2 * 0.06, gy - m2 * 0.36, `rgba(${GOLD},0.85)`, 2);
    tag(X, 'Sí: tendencia desde dentro', bx, B.h * 0.1, { maxW: B.w * 0.92, size: sz, color: GOLDC }); X.restore();
  } };
  SC.govern = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.45, R = Math.min(w * 0.42, h * 0.38), pts = [];
    for (let i = 0; i < 3; i++) { X.strokeStyle = 'rgba(160,190,255,0.18)'; X.beginPath(); X.ellipse(cx, cy, R * (0.45 + i * 0.27), R * (0.3 + i * 0.18), 0, 0, T2); X.stroke(); const a = t * (0.6 - i * 0.15) + i * 2; const p = [cx + Math.cos(a) * R * (0.45 + i * 0.27), cy + Math.sin(a) * R * (0.3 + i * 0.18)]; pts.push(p); dot(X, p[0], p[1], U * 0.1, ['#7ab0ff', '#e8a060', '#c0d8ff'][i]); }
    const bx = cx + Math.cos(t * 1.7) * R * 0.95, by = cy + R * 0.55 + Math.sin(t * 3.4) * U * 0.3; dot(X, bx, by, 3, '#f0c040'); pts.push([bx, by]);
    const ox = cx - R * 0.9, oy = cy + R * 0.75; oak(X, ox, oy, U * 1.6, 0.6 + 0.4 * ((Math.sin(t * 0.4) + 1) / 2)); pts.push([ox, oy - U * 0.8]);
    threads(X, cx, cy, pts, 0.3); sun(X, cx, cy, U * 0.6, t);
    tag(X, 'un ser inteligente ordena todo a su fin', cx, cy - U * 1.5, { color: GOLDC, maxW: U * 6 });
    tag(X, '«y a esto llamamos Dios»', cx, h * 0.95, { it: 1, a: ease((t - 1.6) / 1.2) });
  } };

  // -------- final
  SC.evil = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.48, R = Math.min(w, h) * 0.3, r = rnd(13);
    glow(X, cx, cy, R * 1.3, '60,20,40', 0.5);
    X.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const a0 = i / 9 * T2 + r() * 0.5, sw = Math.sin(t * 0.6 + i) * 0.08; X.strokeStyle = `rgba(${90 + r() * 40},${40 + r() * 20},${70 + r() * 30},0.85)`; X.lineWidth = 2 + r() * 2; X.beginPath(); X.moveTo(cx + Math.cos(a0) * R * 0.15, cy + Math.sin(a0) * R * 0.12); X.bezierCurveTo(cx + Math.cos(a0 + 1 + sw) * R * 0.7, cy + Math.sin(a0 + 1) * R * 0.5, cx + Math.cos(a0 - 0.6) * R * 0.9, cy + Math.sin(a0 - 0.6 + sw) * R * 0.8, cx + Math.cos(a0 + 0.4) * R * 1.05, cy + Math.sin(a0 + 0.4) * R * 0.85); X.stroke();
      for (let j = 1; j < 4; j++) { const q = j / 4, px = cx + Math.cos(a0 + 0.3 * q) * R * (0.3 + 0.7 * q), py = cy + Math.sin(a0 + 0.3 * q) * R * (0.25 + 0.6 * q); X.beginPath(); X.moveTo(px, py); X.lineTo(px + Math.cos(a0 + 2) * 7, py + Math.sin(a0 + 2) * 7); X.stroke(); } }
    X.lineCap = 'butt';
    const g = ease((t - 0.3) / 2.5);
    X.strokeStyle = `rgba(${GOLD},${0.7 * g})`; X.lineWidth = 1.5; X.beginPath(); for (let i = 0; i <= 120; i++) { const a = i / 120 * T2 * 3 + t * 0.3, rr2 = R * (0.3 + 0.7 * i / 120); const x = cx + Math.cos(a) * rr2 * g, y = cy + Math.sin(a) * rr2 * 0.8 * g; i ? X.lineTo(x, y) : X.moveTo(x, y); } X.stroke();
    glow(X, cx, cy, R * 0.8 * g, GOLD, 0.35 * g); flower(X, cx, cy + U * 0.7, U * 1.5, ease((t - 1) / 2), HUES[2]);
    tag(X, '«tan poderoso y bueno que saca bien incluso del mal»', cx, h * 0.93, { it: 1, maxW: U * 8.5, a: ease((t - 1.5) / 1.2) });
  } };
  SC.nature = { draw(X, S, t, w, h) {
    const cx = w / 2, ly = h * 0.16, gy = h * 0.8; sun(X, cx, ly, U * 0.5, t);
    const a = [w * 0.25, gy], b = [w * 0.75, gy];
    sprout(X, a[0], gy, U * 1.5, 1); person(X, b[0], gy, U * 0.5, '#efe3c6');
    X.strokeStyle = `rgba(${GOLD},0.35)`; X.setLineDash([3, 5]); X.beginPath(); X.moveTo(a[0], gy - U * 1.6); X.lineTo(cx, ly + U * 0.6); X.moveTo(b[0], gy - U * 1.1); X.lineTo(cx, ly + U * 0.6); X.stroke(); X.setLineDash([]);
    X.fillStyle = 'rgba(214,168,74,0.3)'; X.fillRect(0, gy, w, 2);
    tag(X, 'la naturaleza obra por un fin', a[0], gy + U * 0.6, { maxW: U * 3.6, size: clamp(U * 0.28, 11, 15) }); tag(X, 'la voluntad cambia y puede fallar', b[0], gy + U * 0.6, { maxW: U * 3.6, size: clamp(U * 0.28, 11, 15) });
    tag(X, 'primer principio inmóvil y necesario', cx, ly + U * 1.2, { color: GOLDC, maxW: U * 5 });
  } };
  SC.whoCaused = { draw(X, S, t, w, h) {
    const [A, B] = cells(2, w, h), sz = clamp(U * 0.28, 11, 15);
    X.save(); X.translate(A.x, A.y); const y = A.h * 0.5; lampRow(X, S, t, A.w * 0.12, A.w * 0.92, y, 3, 1, Math.min(U * 0.45, A.h * 0.12)); arrow(X, A.w * 0.02, y, A.w * 0.12, y, `rgba(${GOLD},0.7)`, 2);
    tag(X, 'lo que recibe el ser necesita causa', A.w / 2, A.h * 0.15, { maxW: A.w * 0.92, size: sz }); X.restore();
    X.save(); X.translate(B.x, B.y); sun(X, B.w / 2, B.h * 0.5, Math.min(U * 0.6, B.h * 0.15), t);
    tag(X, 'quien es su propio ser no recibe el ser: no necesita causa', B.w / 2, B.h * 0.15, { maxW: B.w * 0.92, size: sz, color: GOLDC }); X.restore();
    tag(X, '«¿y quién causó a Dios?»', w / 2, h * 0.94, { it: 1, a: 1 - ease((t - 2) / 1) * 0.5 });
  } };
  SC.humeKant = { draw(X, S, t, w, h) {
    const [A, B] = cells(2, w, h), sz = clamp(U * 0.28, 11, 15);
    for (const [c, real] of [[A, false], [B, true]]) {
      X.save(); X.translate(c.x, c.y); const y = c.h * 0.55, r = Math.min(U * 0.35, c.w * 0.07), k = (t * 0.5) % 1;
      const x1 = mix(c.w * 0.15, c.w * 0.45, ease(Math.min(1, k * 2))), x2 = c.w * 0.55 + r * 2 + (k > 0.5 ? ease((k - 0.5) * 2) * c.w * 0.25 : 0);
      if (real) { X.strokeStyle = `rgba(${GOLD},0.7)`; X.lineWidth = 2; X.beginPath(); X.moveTo(x1, y); X.quadraticCurveTo((x1 + x2) / 2, y - c.h * 0.25, x2, y); X.stroke(); glow(X, (x1 + x2) / 2, y - c.h * 0.13, U * 0.6, GOLD, 0.4); }
      dot(X, x1, y, r, '#e8dcc0'); dot(X, x2, y, r, '#c84a4a');
      tag(X, real ? 'realismo: la inteligencia entiende el ser, no solo la sucesión' : 'Hume: solo vemos una cosa tras otra', c.w / 2, c.h * 0.15, { maxW: c.w * 0.92, size: sz, color: real ? GOLDC : PARCH });
      X.restore();
    }
  } };
  SC.bigbang = { draw(X, S, t, w, h) {
    const cx = w * 0.5, cy = h * 0.58, k = (t / 7) % 1, R = Math.min(w, h) * 0.38 * ease(k * 1.4), r = rnd(21);
    for (let i = 0; i < 90; i++) { const a = r() * T2, d = r(); dot(X, cx + Math.cos(a) * d * R, cy + Math.sin(a) * d * R * 0.7, 1.3, `rgba(${r() < 0.3 ? '255,200,160' : '200,215,255'},${0.9 - k * 0.5})`); }
    glow(X, cx, cy, R * 0.6 + 4, '255,190,150', 0.3 * (1 - k));
    const sx = cx, sy = h * 0.12; sun(X, sx, sy, U * 0.4, t, 0.9);
    X.strokeStyle = `rgba(${GOLD},0.22)`; for (let i = 0; i < 7; i++) { const a = PI * (0.1 + i * 0.8 / 6); X.beginPath(); X.moveTo(sx, sy); X.lineTo(cx + Math.cos(a) * Math.max(R, U) , cy - Math.sin(a) * Math.max(R, U) * 0.7 * -1 - Math.max(R, U) * 0.0); X.stroke(); }
    tag(X, 'cómo cambia el cosmos: física', w * 0.24, h * 0.92, { maxW: U * 4, size: clamp(U * 0.28, 11, 15) });
    tag(X, 'por qué hay ser ahora: metafísica', w * 0.76, h * 0.25, { maxW: U * 4, size: clamp(U * 0.28, 11, 15), color: GOLDC });
  } };
  const ATTRS = [['Simple', 'Sin partes ni composición: en Dios, esencia y ser no son dos cosas (q. 3).'], ['Perfecto', 'No le falta nada: es acto puro, sin potencia (q. 4).'], ['Bueno', 'Es el bien mismo, fuente de todo bien (q. 6).'], ['Infinito', 'Su ser no está limitado por ninguna esencia que lo reciba (q. 7).'], ['Uno', 'No puede haber dos que sean el Ser mismo (q. 11).']];
  SC.attrs = {
    tap(S, x, y) { for (const hh of S.hits || []) if (Math.hypot(x - hh.x, y - hh.y) < hh.r) { S.sel = hh.i; S.seen = S.seen || {}; S.seen[hh.i] = 1; click(); tone(440 + hh.i * 70, 0.6); return true; } return false; },
    draw(X, S, t, w, h) {
      const cx = w / 2, cy = h * 0.44, R = Math.min(w * 0.36, h * 0.32); S.hits = [];
      sun(X, cx, cy, U * 0.5, t);
      ATTRS.forEach(([n], i) => { const a = -PI / 2 + i * T2 / 5, x = cx + Math.cos(a) * R * 1.1, y = cy + Math.sin(a) * R; const on = S.sel === i, seen = S.seen && S.seen[i];
        glow(X, x, y, U * 1.1, GOLD, on ? 0.6 : seen ? 0.3 : 0.15 + 0.08 * Math.sin(t * 2 + i));
        txt(X, n, x, y, { disp: 1, size: clamp(U * 0.42, 14, 22), color: on ? '#fff3cf' : GOLDC, shadow: on ? 'rgba(255,200,90,0.9)' : null }); S.hits.push({ x, y, r: U * 1, i }); });
      if (S.sel !== undefined) tag(X, ATTRS[S.sel][1], cx, h * 0.93, { maxW: U * 9 }); else txt(X, 'toca cada palabra', cx, h * 0.93, { it: 1, color: DIM, a: 0.6 + 0.4 * Math.sin(t * 2.5) });
    },
  };
  SC.esse = { draw(X, S, t, w, h) {
    const cx = w / 2, cy = h * 0.42; sun(X, cx, cy, U * 1.1, t, 1);
    for (let i = 0; i < 40; i++) { const a = i * 2.4 + t * 0.1, d = (t * 0.06 + i / 40) % 1; sparkle(X, cx + Math.cos(a) * d * w * 0.5, cy + Math.sin(a) * d * h * 0.5, U * 0.08, (1 - d) * 0.8); }
    txt(X, 'IPSUM ESSE SUBSISTENS', cx, cy + U * 2.1, { disp: 1, size: clamp(U * 0.48, 15, 30), color: '#fff0c0', shadow: 'rgba(255,200,90,0.8)', a: ease((t - 0.6) / 1.5) });
    txt(X, 'el Ser mismo subsistente', cx, cy + U * 2.75, { it: 1, size: clamp(U * 0.34, 13, 19), color: DIM, a: ease((t - 1.2) / 1.5) });
    tag(X, '«Yo soy el que soy» (Éxodo 3,14)', cx, h * 0.93, { it: 1, a: ease((t - 2) / 1.5) });
  } };
  SC.limit = { draw(X, S, t, w, h) {
    const x0 = w * 0.06, y0 = h * 0.88, x1 = w * 0.55, y1 = h * 0.42; stairs(X, x0, y0, x1, y1, 5, 0.6);
    const vx = x1 + U * 0.3, vw = w * 0.38, top = h * 0.08;
    glow(X, vx + vw / 2, (top + y1) / 2, Math.max(vw, y1 - top) * 0.75, '255,226,160', 0.35);
    for (let i = 0; i < 9; i++) { const x = vx + (i + 0.5) * vw / 9 + Math.sin(t * 0.7 + i) * 4; const gg = X.createLinearGradient(0, top, 0, y1); gg.addColorStop(0, 'rgba(255,236,190,0)'); gg.addColorStop(0.5, `rgba(255,236,190,${0.18 + 0.06 * Math.sin(t + i)})`); gg.addColorStop(1, 'rgba(255,236,190,0)'); X.strokeStyle = gg; X.lineWidth = 2; X.beginPath(); X.moveTo(x, top); X.quadraticCurveTo(x + Math.sin(t * 0.9 + i) * 8, (top + y1) / 2, x, y1); X.stroke(); }
    const ccx = vx + vw / 2, ccy = (top + y1) / 2, cr = Math.min(vw, y1 - top) * 0.2;
    for (let i = 0; i < 3; i++) { const a = -PI / 2 + i * T2 / 3; X.strokeStyle = 'rgba(255,240,200,0.45)'; X.lineWidth = 2; X.beginPath(); X.arc(ccx + Math.cos(a) * cr * 0.6, ccy + Math.sin(a) * cr * 0.6, cr, 0, T2); X.stroke(); }
    glow(X, ccx, ccy, cr * 2.5, GOLD, 0.25);
    person(X, x1 - U * 0.3, y1, U * 0.4, '#efe3c6');
    tag(X, 'razón: que Dios existe y es uno', (x0 + x1) / 2, y0 - U * 0.3, { maxW: U * 4.5, size: clamp(U * 0.28, 11, 15) });
    tag(X, 'Trinidad: se conoce porque Dios la revela', ccx, y1 + U * 0.9, { maxW: Math.min(U * 4.5, vw + U), size: clamp(U * 0.28, 11, 15), color: GOLDC });
  } };
  // -------- emblema (resumen, malentendido, preguntas, final)
  SC.emblem = { draw(X, S, t, w, h, dt, k, fin) {
    const cx = w / 2, cy = h / 2, R = Math.min(w, h) * 0.32;
    if (R < 18) return;
    X.save(); X.translate(cx, cy); X.rotate(t * 0.05); X.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 24; i++) { X.rotate(T2 / 24); X.fillStyle = `rgba(255,214,140,${0.05 + 0.02 * Math.sin(t + i)})`; X.beginPath(); X.moveTo(-R * 0.05, -R * 0.7); X.lineTo(0, -R * (1.5 + (i % 3) * 0.2)); X.lineTo(R * 0.05, -R * 0.7); X.fill(); }
    X.restore();
    glow(X, cx, cy, R * 1.4, GOLD, 0.3); X.strokeStyle = 'rgba(214,168,74,0.7)'; X.lineWidth = 1.5; X.beginPath(); X.arc(cx, cy, R * 0.66, 0, T2); X.stroke(); X.strokeStyle = 'rgba(214,168,74,0.3)'; X.beginPath(); X.arc(cx, cy, R * 0.74, 0, T2); X.stroke();
    X.fillStyle = 'rgba(14,10,26,0.7)'; X.beginPath(); X.arc(cx, cy, R * 0.64, 0, T2); X.fill();
    txt(X, NUM[k], cx, cy + R * 0.03, { disp: 1, size: R * 0.55, color: '#ffe9b0', shadow: 'rgba(255,200,90,0.9)' });
    if (fin) { const r = rnd(31); for (let i = 0; i < 40; i++) { const a = r() * T2, sp = 0.4 + r() * 0.6, d = ((t * 0.25 * sp + r()) % 1); sparkle(X, cx + Math.cos(a) * d * R * 2.2, cy + Math.sin(a) * d * R * 1.6, U * 0.1 * (1 - d) + 1, 1 - d); } }
  } };

  // ------------------------------------------------------------------ contenido
  const R3 = 'ST I, q. 2, a. 3';
  const DATA = [
    { title: 'La puerta', sub: 'Antes de las vías · q. 2, a. 1-2', steps: [
      ['door', 'Bienvenido al Teatro de las cinco vías. Santo Tomás de Aquino se preguntó con toda calma si Dios existe, y respondió con cinco caminos que parten de cosas que cualquiera puede ver. Aquí no se vence a nadie: se comprende.', 'ST I, q. 2'],
      ['sun', 'Primera pregunta: ¿no es evidente que Dios existe? Tomás distingue. En sí misma, la frase «Dios existe» es evidente, porque en Dios ser y ser Dios son lo mismo. Pero no lo es para nosotros, porque no vemos qué es Dios. Es como un sol demasiado brillante para mirarlo de frente: lo conocemos por su luz sobre las cosas.', 'ST I, q. 2, a. 1'],
      ['smoke', 'Por eso hay que demostrarlo, y se puede, pero de un modo especial: no desde la causa hacia sus efectos, sino desde los efectos hacia la causa. Si ves humo detrás de la colina, sabes que hay fuego, aunque no lo veas. Toca el botón y descubre de dónde sale.', 'ST I, q. 2, a. 2'],
      ['faith', '¿Y esto no es cosa de fe? Tomás responde que la existencia de Dios, en cuanto la alcanza la razón, no es un artículo de fe, sino un preámbulo: un umbral que la razón puede cruzar por sí misma. La fe supone el conocimiento natural, como la gracia supone la naturaleza.', 'ST I, q. 2, a. 2, ad 1'],
      ['rays5', 'Tomás propone cinco vías. Cada una parte de un hecho distinto: que las cosas se mueven, que unas causan a otras, que nacen y mueren, que son más o menos buenas, y que obran por un fin. Toca cada rayo para ver de dónde parte.', R3],
      ['path4', 'Todas siguen el mismo camino en cuatro pasos. Un hecho que se ve. Un principio que la inteligencia entiende. Una razón por la que no se puede ir al infinito. Y una conclusión: existe algo primero, «y esto todos lo llaman Dios». Empecemos.', R3],
    ],
    sum: ['«Dios existe» es evidente en sí, pero no para nosotros, porque no conocemos qué es Dios.', 'Por eso hay que demostrarlo desde lo que nos es más conocido: los efectos.', 'La demostración «quia» va del efecto a la causa, y prueba que la causa existe.', 'La existencia de Dios alcanzada por la razón es un preámbulo de la fe, no un artículo de fe.', 'Las cinco vías parten de hechos de experiencia y siguen cuatro pasos.'],
    cita: '«Esta proposición, Dios existe, en cuanto a sí misma es evidente, porque el predicado es lo mismo que el sujeto. Pero como nosotros no sabemos de Dios qué es, no nos es evidente, sino que necesita ser demostrada por lo que nos es más conocido: los efectos.»', ref: 'ST I, q. 2, a. 1',
    mal: ['«Si hay que demostrarlo, es que Dios es algo dudoso.»', 'No. Lo que falla no es la luz, sino nuestra vista. Dios es evidente en sí; somos nosotros quienes necesitamos subir desde lo que vemos.'],
    quiz: [
      ['¿Por qué «Dios existe» no es evidente para nosotros?', ['Porque no es evidente en sí misma', 'Porque no conocemos qué es Dios', 'Porque la razón no sirve para estas cosas'], 1, 'Es evidente en sí, pero no conocemos su esencia; por eso partimos de los efectos.'],
      ['Una demostración «quia» va…', ['de la causa a los efectos', 'de los efectos a la causa', 'de una definición a otra'], 1, 'Como del humo al fuego: desde lo que vemos, sabemos que la causa existe.'],
      ['La existencia de Dios, alcanzada por la razón, es para Tomás…', ['un artículo de fe', 'un preámbulo de la fe', 'una opinión sin fundamento'], 1, 'La fe supone el conocimiento natural, como la gracia supone la naturaleza.'],
    ] },
    { title: 'Primera vía · El movimiento', sub: 'ex parte motus', steps: [
      ['leaves', 'Primera vía, la más clara según Tomás: la del movimiento. Empieza con algo que nadie discute: en este mundo hay cosas que se mueven. Las hojas caen, el agua corre, las plantas crecen. Para Tomás, moverse es más que desplazarse: es cualquier cambio.', R3],
      ['fire', 'Moverse es pasar de la potencia al acto. La madera está fría, pero puede calentarse: es caliente en potencia. El fuego ya es caliente en acto. Toca «Acerca el fuego» y mira: solo algo que ya está en acto hace pasar a otro de la potencia al acto.', R3],
      ['self', 'Por eso nada se mueve a sí mismo en el mismo respecto. La madera no puede ser a la vez caliente en acto y solo caliente en potencia. Si algo se mueve, lo mueve otro. Todo lo que se mueve es movido por otro.', R3],
      ['staff', 'Tomás da un ejemplo: la mano mueve el bastón, y el bastón mueve la piedra. Fíjate en lo decisivo: todo ocurre a la vez. El bastón mueve la piedra solo mientras la mano lo mueve a él. Detén la mano y mira qué pasa.', R3],
      ['gears', 'Ahora tú. El engranaje dorado es el que mueve; los demás solo transmiten lo que reciben. Añade todos los que quieras, incluso infinitos, y luego quita el primero. Ningún intermediario mueve por sí mismo: sin un primero, nada se movería.', R3],
      ['time', 'Cuidado con un error frecuente: esta cadena no va hacia atrás en el tiempo, como fichas de dominó que cayeron hace siglos. Es una dependencia de ahora, como una lámpara colgada de una cadena. Tomás pensaba que no se puede demostrar que el mundo empezó, y aun así la vía vale.', 'ST I, q. 46, a. 2'],
      ['pure', 'Luego hay que llegar a un primer motor que no es movido por nadie. No le falta nada que adquirir: no tiene potencia, es acto puro. Por eso mueve todo sin cambiar él mismo. «Y esto todos lo entienden como Dios».', R3 + '; Aristóteles, Física VIII'],
      ['notgear', 'Un último matiz: el primer motor no es el engranaje más grande al principio de la máquina. Si fuera una pieza más, también sería movido. Está en otro plano: es la fuente de todo movimiento, sin ser parte de la cadena.', 'ST I, q. 3, a. 1'],
    ],
    sum: ['Consta por los sentidos que algunas cosas se mueven.', 'Moverse es pasar de la potencia al acto, y solo lo hace pasar algo que ya está en acto.', 'Nada es a la vez, en lo mismo, motor y movido: todo lo que se mueve es movido por otro.', 'En motores ordenados ahora no se puede ir al infinito: sin primero, no habría intermedios ni movimiento.', 'Luego hay un primer motor no movido, acto puro: Dios.'],
    cita: '«Es cierto, y consta por los sentidos, que en este mundo algunas cosas se mueven. Todo lo que se mueve es movido por otro. […] Luego es necesario llegar a un primer motor que no es movido por ninguno; y esto todos lo entienden como Dios.»', ref: R3,
    mal: ['«La primera vía busca el primer empujón del universo, hace miles de millones de años.»', 'No. Habla de una serie ordenada ahora, en la que cada motor mueve solo mientras es movido. Valdría aunque el mundo no hubiera tenido comienzo.'],
    quiz: [
      ['Para Tomás, «moverse» significa…', ['solo cambiar de lugar', 'pasar de la potencia al acto', 'ser empujado por una máquina'], 1, 'Es cualquier cambio: la madera que se calienta, la planta que crece.'],
      ['En el ejemplo de la mano, el bastón y la piedra, ¿qué es lo decisivo?', ['que la mano empezó antes en el tiempo', 'que el bastón mueve solo mientras es movido ahora', 'que la piedra es pesada'], 1, 'Es una serie simultánea: si la mano se detiene, todo se detiene a la vez.'],
      ['Si añadimos infinitos engranajes sin un primer motor…', ['al final se mueven', 'ninguno se mueve, porque todos solo transmiten', 'se mueven solos poco a poco'], 1, 'Multiplicar intermediarios no da lo que ninguno tiene: el poder de mover por sí mismo.'],
    ] },
    { title: 'Segunda vía · La causa eficiente', sub: 'ex ratione causae efficientis', steps: [
      ['sunTree', 'Segunda vía: la de la causa eficiente. La causa eficiente es la que hace que algo sea: el escultor de la estatua, el sol de la luz del día. Y vemos que en el mundo hay un orden de causas: unas cosas dependen de otras para ser y para obrar.', R3],
      ['selfCause', 'Nada puede ser causa de sí mismo. Para hacerse a sí mismo, tendría que existir antes de existir, y eso es imposible. Por eso, todo lo que es causado depende de otro.', R3],
      ['lamps', 'Mira esta hilera de lámparas: cada una brilla porque recibe ahora la luz de la anterior. Apaga la fuente y verás que todas se apagan a la vez. Añade lámparas: sin fuente, ninguna brilla. Quitada la primera causa, se quitan las intermedias y la última.', R3],
      ['song', 'Otro ejemplo: una canción existe solo mientras alguien la toca. Mantén pulsado el botón para tocar. Cuando sueltas, la música no sigue sola ni un segundo. Así dependen las cosas, en cada instante, de la causa que les da el ser.', 'ST I, q. 104, a. 1'],
      ['grand', 'Ahora, el contraste. Tu abuelo engendró a tu padre, y tu padre a ti; pero tú sigues existiendo aunque tu abuelo ya no viva. Esa serie es accidental, en el tiempo, y Tomás admite que por sí sola podría no tener comienzo. Compara las dos series.', 'ST I, q. 46, a. 2, ad 7'],
      ['firstCause', 'La vía habla de la serie esencial: de lo que hace ser ahora. Ahí no se puede ir al infinito, porque sin primera causa no habría intermedias ni última. Luego hay una causa eficiente primera, que no recibe el ser de nadie. «A la que todos llaman Dios».', R3],
    ],
    sum: ['En las cosas sensibles hay un orden de causas eficientes.', 'Nada es causa eficiente de sí mismo: sería anterior a sí mismo.', 'En causas ordenadas, la primera causa a la intermedia, y la intermedia a la última.', 'Quitada la causa, se quita el efecto: sin primera no habría intermedias ni última.', 'Luego hay una primera causa eficiente: Dios.'],
    cita: '«Encontramos que en las cosas sensibles hay un orden de causas eficientes; y no se encuentra, ni es posible, que algo sea causa eficiente de sí mismo, porque sería anterior a sí mismo, lo cual es imposible. […] Luego es necesario poner una causa eficiente primera, a la que todos llaman Dios.»', ref: R3,
    mal: ['«Es la cadena de los antepasados: alguien tuvo que ser el primer hombre.»', 'No. La serie de abuelos es accidental, y Tomás admite que podría ser infinita. La vía habla de causas que actúan a la vez, ahora, como la luz que depende de su fuente.'],
    quiz: [
      ['¿Por qué nada puede ser causa de sí mismo?', ['Porque tendría que existir antes de existir', 'Porque las causas son siempre materiales', 'Porque así lo enseña la fe'], 0, 'Para causarse tendría que ser anterior a sí mismo, lo cual es imposible.'],
      ['La serie abuelo, padre, hijo es…', ['esencial: si falta el abuelo, el hijo desaparece', 'accidental: el hijo sigue aunque el abuelo haya muerto', 'la serie de la que habla la segunda vía'], 1, 'Por eso no es el ejemplo de la vía: Tomás admite que esa serie podría no tener comienzo.'],
      ['¿Qué ejemplo se parece más a la segunda vía?', ['Una canción que suena solo mientras alguien la toca', 'Un árbol genealógico muy largo', 'Una carrera de relevos de hace siglos'], 0, 'La vía trata de una dependencia actual, en cada instante.'],
    ] },
    { title: 'Tercera vía · Lo posible y lo necesario', sub: 'ex possibili et necessario', steps: [
      ['flowers', 'Tercera vía: lo posible y lo necesario. Mira estas flores: nacen y se marchitan. Las estrellas también se encienden y un día se apagan. Hay cosas que pueden ser y no ser: no tienen que existir. Las llamamos contingentes.', R3],
      ['lifeline', 'Lo que puede no ser, alguna vez no es. Esta flor no existía antes de brotar, y no existirá cuando se marchite. Su ser no le pertenece por sí mismo: lo tiene, pero podría no tenerlo.', R3],
      ['hypo', 'Ahora, una hipótesis: si todo pudiera no ser. Mueve la línea del tiempo hacia atrás. Si todas las cosas fueran como estas flores, en algún momento no habría habido nada. Y de la nada no sale nada.', R3],
      ['contra', 'Pero ahora hay cosas: tú, estas flores, las estrellas. Luego la hipótesis es falsa: no todo es contingente. Tiene que haber algo necesario, algo que no puede no ser.', R3],
      ['rings', 'Tomás da un paso más. Algo necesario puede recibir su necesidad de otro, como una luz encendida por otra luz. Pero en esa serie tampoco se puede ir al infinito, por la misma razón que en las causas. Hay que llegar a algo necesario por sí mismo.', R3],
      ['sustain', 'Esa realidad necesaria no solo está al principio: sostiene ahora en el ser todo lo que puede no ser. Toca el botón e imagina que no estuviera.', 'ST I, q. 104, a. 1'],
      ['necessary', 'Luego hay algo necesario por sí mismo, que no recibe de otro su necesidad y es causa de la necesidad de los demás. Tomás toma este camino, en parte, de Maimónides. «Y esto todos lo llaman Dios».', R3 + '; Maimónides, Guía de perplejos II, 1'],
    ],
    sum: ['Hay cosas que pueden ser y no ser: nacen y mueren.', 'Lo que puede no ser, alguna vez no es.', 'Si todo pudiera no ser, alguna vez nada habría sido, y ahora tampoco habría nada.', 'Pero hay cosas: luego existe algo necesario.', 'Lo necesario, o lo es por otro, o por sí; y no se puede ir al infinito.', 'Luego hay algo necesario por sí: Dios.'],
    cita: '«Encontramos en las cosas algunas que pueden ser y no ser, pues se ve que se generan y se corrompen. […] Luego es necesario poner algo que sea necesario por sí, que no tenga la causa de su necesidad en otro, sino que sea causa de la necesidad de los demás; y esto todos lo llaman Dios.»', ref: R3,
    mal: ['«Es el argumento “todo tiene una causa, luego Dios”; y entonces Dios también necesitaría causa.»', 'No dice que todo tenga causa. Dice que lo que no tiene el ser por sí mismo lo recibe de otro. Lo necesario por sí no recibe el ser: no necesita causa.'],
    quiz: [
      ['Algo contingente es lo que…', ['existe siempre', 'puede ser y no ser', 'es imposible'], 1, 'Como las flores: nacen y mueren; su ser no les pertenece por sí mismo.'],
      ['Si todo fuera contingente, según la vía…', ['alguna vez no habría habido nada, y ahora tampoco habría nada', 'todo existiría para siempre', 'Dios sería contingente'], 0, 'De la nada no sale nada; pero ahora hay cosas.'],
      ['¿De qué pensador toma Tomás, en parte, esta vía?', ['Maimónides', 'Descartes', 'Kant'], 0, 'Moisés Maimónides, Guía de perplejos, II, 1.'],
    ] },
    { title: 'Cuarta vía · Los grados de perfección', sub: 'ex gradibus', steps: [
      ['compare', 'Cuarta vía: los grados de perfección. Todos comparamos: decimos que algo es más bueno, más verdadero o más noble que otra cosa. Una persona generosa es mejor que una cruel; un amigo leal, más noble que un traidor.', R3],
      ['order', 'Prueba tú. Aquí hay una piedra, una planta, un animal y una persona. Tócalos de menos a más ser. La piedra existe; la planta, además, vive; el animal, además, siente; la persona, además, entiende y ama.', R3],
      ['summit', 'Fíjate: decimos «más» y «menos» por la cercanía a un máximo. Algo es más bueno cuanto más se acerca a lo óptimo; más verdadero, cuanto más se acerca a lo verdadero. Los grados apuntan a una cumbre.', R3],
      ['size', 'Un matiz importante: esto no vale para cualquier cualidad. No hay un «máximo tamaño», y una montaña no tiene más ser que un niño. La vía habla del ser, la bondad y la verdad, que en sí no tienen límite. El fuego que usa Tomás de ejemplo es física de su época.', R3],
      ['flowdown', 'Aristóteles enseña que lo máximamente verdadero es también máximamente ente. Y lo máximo en un orden es causa de todo lo que hay en ese orden, como la luz de la cumbre que baja por cada escalón: cada uno brilla porque participa de ella.', 'Aristóteles, Metafísica II, 1'],
      ['source4', 'Luego hay algo que es causa del ser, de la bondad y de toda perfección en todas las cosas. No es el mejor de una lista, sino la fuente de todo lo bueno. «Y a esto llamamos Dios».', R3],
    ],
    sum: ['En las cosas hay más y menos bueno, verdadero y noble.', '«Más» y «menos» se dicen por la cercanía a lo máximo.', 'Hay algo máximamente verdadero, bueno y noble, y por eso máximamente ente.', 'Lo máximo en un género es causa de todo lo de ese género.', 'Luego hay algo que es causa del ser, la bondad y toda perfección: Dios.'],
    cita: '«Se encuentra en las cosas algo más y menos bueno, y verdadero, y noble. […] Luego hay algo que para todos los entes es causa de su ser, de su bondad y de cualquier perfección; y a esto llamamos Dios.»', ref: R3,
    mal: ['«Entonces tendría que existir el máximo de todo: lo más grande, lo más pesado, lo más caliente.»', 'No. La vía vale para perfecciones que en sí no tienen límite ni materia, como el ser, la bondad y la verdad. El tamaño o el calor son cualidades materiales; el fuego era solo un ejemplo de la física de su tiempo.'],
    quiz: [
      ['Ordenados de menos a más ser:', ['persona, animal, planta, piedra', 'piedra, planta, animal, persona', 'planta, piedra, persona, animal'], 1, 'Existir; además vivir; además sentir; además entender y amar.'],
      ['La cuarta vía se aplica sobre todo a…', ['el tamaño y el peso', 'el ser, la bondad y la verdad', 'el calor y el frío'], 1, 'Son perfecciones trascendentales, que en sí no tienen límite.'],
      ['Para Tomás, lo máximo en un orden es…', ['un ejemplo más entre otros', 'causa de todo lo que hay en ese orden', 'algo puramente imaginario'], 1, 'Cada grado participa de lo máximo, como cada escalón de la luz de la cumbre.'],
    ] },
    { title: 'Quinta vía · El gobierno del mundo', sub: 'ex gubernatione rerum', steps: [
      ['acorn', 'Quinta vía: el gobierno del mundo. Mira esta bellota. No sabe nada, no tiene ojos ni planes. Y sin embargo tiende a una meta: llegar a ser encina. No se convierte en pez ni en piedra. Las cosas sin conocimiento obran por un fin.', R3],
      ['dice', 'Si fuera por azar, a veces saldría una cosa y a veces otra, como al lanzar un dado. Pero las naturalezas obran siempre, o casi siempre, del mismo modo, y hacia lo mejor. Lanza el dado varias veces, y luego planta varias bellotas.', R3],
      ['archer', 'Ahora piensa en una flecha. La flecha no conoce el blanco: si llega a él, es porque un arquero la dirige. Suéltala sin arquero, y luego deja que el arquero apunte.', R3],
      ['inner', 'Pero cuidado: en la naturaleza nadie empuja a la bellota desde fuera, como a una flecha. El fin está inscrito dentro de ella, en su propia naturaleza. La abeja hace su panal, los astros siguen su órbita, la semilla crece. ¿Quién inscribió en ellas esa dirección?', 'ST I, q. 103, a. 1, ad 3'],
      ['paley', 'Otro error frecuente: pensar que esta vía es la del relojero, que ajusta piezas desde fuera. Tomás no habla de piezas, sino de naturalezas que tienden por sí mismas a su fin. Por eso la evolución no la refuta: también ella supone seres que crecen, se reproducen y obran con regularidad.', R3],
      ['govern', 'Lo que no conoce no tiende a un fin si no lo dirige alguien que conoce y entiende. Luego hay un ser inteligente que ordena todas las cosas naturales a su fin. Tomás recoge aquí una idea de Juan Damasceno. «Y a esto llamamos Dios».', R3 + '; Juan Damasceno, De fide orthodoxa I, 3'],
    ],
    sum: ['Las cosas sin conocimiento, como los cuerpos naturales, obran por un fin.', 'Lo muestra que obran siempre o casi siempre del mismo modo, hacia lo mejor.', 'Luego llegan a su fin no por azar, sino por una orientación.', 'Lo que no conoce no tiende a un fin si no lo dirige alguien que conoce, como la flecha el arquero.', 'Luego hay un ser inteligente que ordena las cosas naturales a su fin: Dios.'],
    cita: '«Vemos que algunas cosas que carecen de conocimiento, como los cuerpos naturales, obran por un fin. […] Pero lo que no tiene conocimiento no tiende a un fin si no es dirigido por alguien que conoce y entiende, como la flecha por el arquero. Luego hay algo inteligente por quien todas las cosas naturales son ordenadas a su fin; y a esto llamamos Dios.»', ref: R3,
    mal: ['«Es el argumento del diseño: el universo es un reloj y Dios el relojero, y la evolución lo desmiente.»', 'No. Tomás habla de la finalidad interna de las naturalezas: la bellota tiende a ser encina. La evolución no lo refuta, porque ella misma supone naturalezas que obran con regularidad hacia fines.'],
    quiz: [
      ['¿Qué hecho observa la quinta vía?', ['Que las cosas sin conocimiento obran por un fin', 'Que el universo es una máquina', 'Que todo ocurre por azar'], 0, 'La bellota, la abeja, los astros: obran hacia algo sin saberlo.'],
      ['¿Por qué no es azar?', ['Porque obran siempre o casi siempre del mismo modo', 'Porque nunca cambia nada', 'Porque nadie lo ha estudiado'], 0, 'El azar da resultados distintos cada vez; la naturaleza, regularidad.'],
      ['¿En qué se diferencia del relojero de Paley?', ['En nada', 'Tomás habla de la tendencia interna de las naturalezas, no de piezas ajustadas', 'Tomás niega que haya fines'], 1, 'No es un ajuste externo, sino una orientación inscrita en cada naturaleza.'],
    ] },
    { title: 'El final · Objeciones y cumbre', sub: 'qué alcanza la razón', steps: [
      ['evil', 'Ya recorriste las cinco vías. Ahora, las objeciones. La primera la plantea el mismo Tomás: si Dios existiera, siendo bueno sin límite, no habría ningún mal. Responde con san Agustín: Dios no permitiría ningún mal si no fuera tan poderoso y bueno que sacara bien incluso del mal.', 'ST I, q. 2, a. 3, ad 1'],
      ['nature', 'Segunda objeción: Dios no hace falta, porque la naturaleza explica lo natural y la voluntad humana lo humano. Tomás responde: la naturaleza obra por un fin, y por eso bajo la dirección de un agente superior; y lo que cambia y puede fallar, como nuestra voluntad, remite a un primer principio inmóvil y necesario.', 'ST I, q. 2, a. 3, ad 2'],
      ['whoCaused', 'Una objeción moderna: «¿y quién causó a Dios?». Pero las vías no dicen que todo tenga causa. Dicen que lo que pasa de la potencia al acto, o lo que puede no ser, depende de otro. Lo que es acto puro y necesario por sí no recibe el ser: no tiene causa, porque no la necesita.', 'ST I, q. 3, a. 4'],
      ['humeKant', 'Hume dijo que la causalidad es solo costumbre: vemos que una cosa sigue a otra. Kant, que solo vale dentro de la experiencia. El realista responde: la inteligencia no ve solo sucesiones, entiende el ser. Que lo que no tiene el ser por sí lo reciba de otro no es una costumbre, sino una exigencia de lo real; sin ella caería también la ciencia.', 'Respuesta realista'],
      ['bigbang', 'Y otra: «el big bang ya lo explica». Pero las vías no tratan del comienzo en el tiempo. Aunque el universo no hubiera empezado nunca, seguiría necesitando ahora algo que lo haga ser y moverse. La física estudia cómo cambian las cosas; la metafísica, por qué hay ser.', 'ST I, q. 46, a. 2'],
      ['attrs', 'La razón alcanza que Dios existe, y algo más, sobre todo diciendo lo que no es. No es compuesto: es simple. No le falta nada: es perfecto. Es bueno, infinito y uno. Toca cada palabra.', 'ST I, q. 3-11'],
      ['esse', 'Y al final, la cumbre: en Dios, ser y esencia son lo mismo. No tiene el ser: es el Ser mismo subsistente. Por eso Tomás dice que el nombre más propio de Dios es el que reveló a Moisés: «Yo soy el que soy».', 'ST I, q. 4, a. 2; q. 13, a. 11; Éxodo 3,14'],
      ['limit', 'Pero la razón tiene un límite, y saberlo también es sabiduría. Puede llegar al umbral: que Dios existe y es uno. Que sea Trinidad, Padre, Hijo y Espíritu Santo, no se demuestra: se conoce porque Dios lo revela. Aquí termina el teatro, pero no el camino.', 'ST I, q. 32, a. 1'],
    ],
    sum: ['Objeción del mal: Dios es tan bueno y poderoso que saca bien incluso del mal (Agustín).', 'Objeción de la naturaleza: también ella obra por un fin bajo la dirección de un primer agente.', '«¿Quién causó a Dios?»: las vías no dicen que todo tenga causa; lo que es acto puro no la necesita.', 'Las vías no tratan del comienzo en el tiempo, sino de la dependencia actual.', 'La razón alcanza que Dios existe y, por vía negativa, que es simple, perfecto, bueno, infinito y uno.', 'Dios es el Ser mismo subsistente; la Trinidad no se demuestra: se revela.'],
    cita: '«Dios, siendo sumamente bueno, de ningún modo permitiría que hubiera algo malo en sus obras, si no fuera tan omnipotente y bueno que sacara bien incluso del mal.»', ref: 'ST I, q. 2, a. 3, ad 1, citando a Agustín, Enquiridión 11',
    mal: ['«Si la razón demuestra que Dios existe, ya lo sabemos todo de Dios.»', 'No. Sabemos que existe y, sobre todo, lo que no es. Su esencia nos supera, y misterios como la Trinidad solo se conocen por revelación.'],
    quiz: [
      ['¿Cómo responde Tomás a la objeción del mal?', ['Negando que exista el mal', 'Con Agustín: Dios es tan bueno y poderoso que saca bien incluso del mal', 'Diciendo que Dios no se ocupa del mundo'], 1, 'El mal es real, pero no tiene la última palabra.'],
      ['«¿Quién causó a Dios?» no afecta a las vías porque…', ['Dios se causó a sí mismo', 'las vías no dicen que todo tenga causa, sino lo que recibe el ser', 'es una pregunta prohibida'], 1, 'Que algo se cause a sí mismo es imposible, como vimos en la segunda vía.'],
      ['¿Qué no puede demostrar la razón, según Tomás?', ['Que Dios existe', 'Que Dios es uno', 'Que Dios es Trinidad'], 2, 'La Trinidad se conoce por revelación (ST I, q. 32, a. 1).'],
    ] },
  ];

  // ------------------------------------------------------------------ estado y DOM
  let el = null, cv = null, X = null, stageEl = null, raf = 0, last = 0, T = 0, isOpen = false;
  let k = 0, p = 0, pages = [], S = {}, t0 = 0, onClose = null, answers = {}, sayTimer = 0, aud = null, cw = 0, ch = 0, dpr = 1;
  const stars = [], motes = []; let bgC = null;
  const GUIA_T = 'El Guía';
  const api = { audio: document.documentElement.lang === 'en' ? [] : true }; // narración Kokoro en audio/vias/ (en/ para inglés)
  try { api.mute = localStorage.getItem(MUTE_KEY) === '1'; } catch (e) { api.mute = false; }

  const CSS = `
#vt{position:fixed;inset:0;z-index:150;display:flex;flex-direction:column;background:#06050d;color:var(--parchment,#efe3c6);font-family:var(--body,Georgia,serif);overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:manipulation;animation:vtIn .6s ease}
#vt[hidden]{display:none}
@keyframes vtIn{from{opacity:0}to{opacity:1}}
#vt .vt-cv{position:absolute;inset:0;width:100%;height:100%;display:block}
#vt .vt-top{position:relative;z-index:2;display:flex;align-items:flex-start;gap:8px;padding:calc(10px + var(--sat,0px)) calc(12px + var(--sar,0px)) 4px calc(12px + var(--sal,0px))}
#vt .vt-h{flex:1;min-width:0;text-align:center}
#vt .vt-eye{font-family:var(--display,serif);letter-spacing:.3em;font-size:.64rem;color:var(--gold,#d6a84a);text-transform:uppercase;opacity:.9}
#vt .vt-title{font-family:var(--display,serif);font-size:clamp(1.05rem,4.2vw,1.65rem);letter-spacing:.05em;color:#ffe9b0;text-shadow:0 0 18px rgba(255,200,90,.5);margin-top:3px;line-height:1.15;text-wrap:balance}
#vt .vt-sub{font-style:italic;font-size:.85rem;color:var(--parchment-dim,#b8ac90);margin-top:1px}
#vt .vt-pips{display:flex;gap:6px;justify-content:center;margin-top:7px;flex-wrap:wrap}
#vt .vt-pips i{width:7px;height:7px;border-radius:50%;background:rgba(239,227,198,.18);transition:background .3s,transform .3s,box-shadow .3s}
#vt .vt-pips i.on{background:#d6a84a}
#vt .vt-pips i.cur{background:#ffd36a;box-shadow:0 0 9px #ffd36a;transform:scale(1.45)}
#vt .vt-ic{width:42px;height:42px;flex:none;border-radius:50%;border:1px solid rgba(214,168,74,.45);background:rgba(10,8,20,.55);color:#efe3c6;font-size:1.05rem;cursor:pointer;display:grid;place-items:center;padding:0}
#vt .vt-ic:hover,#vt .vt-ic:focus-visible{border-color:#ffd36a;color:#ffd36a;outline:none}
#vt .vt-stage{position:relative;z-index:1;flex:1 1 auto;min-height:150px;touch-action:none;cursor:default}
#vt .vt-stage.tap{cursor:pointer}
#vt .vt-panel{position:relative;z-index:2;width:min(780px,calc(100% - 20px));margin:0 auto calc(10px + var(--sab,0px));box-sizing:border-box;padding:12px 18px 12px;border-radius:18px;background:linear-gradient(180deg,rgba(26,19,42,.86),rgba(10,8,18,.93));border:1px solid rgba(214,168,74,.45);box-shadow:0 12px 40px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,230,170,.14),0 0 30px rgba(255,190,90,.07);max-height:52vh;display:flex;flex-direction:column}
#vt .vt-panel{flex:0 1 auto;min-height:0}
#vt.tall .vt-stage{min-height:64px;flex:1 0 64px}
#vt.tall .vt-panel{max-height:none}
#vt .vt-scroll{overflow-y:auto;min-height:0;flex:1 1 auto;overscroll-behavior:contain}
#vt .vt-who{font-family:var(--display,serif);letter-spacing:.22em;font-size:.66rem;color:var(--gold,#d6a84a);text-transform:uppercase;display:flex;justify-content:space-between;gap:8px;align-items:baseline}
#vt .vt-who span:last-child{letter-spacing:.04em;text-transform:none;font-family:var(--body,serif);font-style:italic;font-size:.8rem;color:var(--parchment-dim,#b8ac90);text-align:right}
#vt .vt-text{font-size:clamp(1.02rem,2.7vw,1.16rem);line-height:1.5;margin:6px 0 2px;text-wrap:pretty}
#vt .vt-text.in{animation:vtTx .5s ease}
@keyframes vtTx{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#vt .vt-acts{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0;justify-content:center;align-items:center}
#vt .vt-acts:empty{display:none}
#vt .vt-act{font:inherit;font-size:1rem;padding:9px 16px;min-height:42px;border-radius:999px;border:1px solid rgba(255,211,106,.75);background:rgba(255,211,106,.1);color:#ffe9b0;cursor:pointer;box-shadow:0 0 16px rgba(255,200,90,.16);touch-action:manipulation}
#vt .vt-act:hover,#vt .vt-act:focus-visible{background:rgba(255,211,106,.22);outline:none}
#vt .vt-act.on{background:rgba(255,211,106,.3);box-shadow:0 0 22px rgba(255,200,90,.35)}
#vt .vt-act.hold{padding:12px 22px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
#vt .vt-rangew{display:flex;align-items:center;gap:10px;width:min(460px,100%);font-size:.9rem;color:var(--parchment-dim,#b8ac90)}
#vt .vt-range{flex:1;accent-color:#ffd36a;height:28px;min-width:0}
#vt .vt-nav{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;flex:none}
#vt .vt-btn{font-family:var(--display,serif);letter-spacing:.1em;font-size:.88rem;padding:10px 16px;min-height:44px;border-radius:12px;border:1px solid rgba(214,168,74,.5);background:rgba(255,255,255,.03);color:#efe3c6;cursor:pointer;white-space:nowrap}
#vt .vt-btn.pri{background:linear-gradient(180deg,#f0c766,#b98a2e);color:#1a1206;border-color:#ffd36a;box-shadow:0 0 20px rgba(255,200,90,.35)}
#vt .vt-btn:disabled{opacity:.3;cursor:default;box-shadow:none}
#vt .vt-btn:focus-visible{outline:2px solid #ffd36a;outline-offset:2px}
#vt .vt-n{font-size:.85rem;color:var(--parchment-dim,#b8ac90);text-align:center}
#vt h3{font-family:var(--display,serif);font-weight:normal;letter-spacing:.12em;color:#ffd36a;font-size:1.02rem;margin:4px 0 8px;text-align:center}
#vt ol.vt-sum{margin:0;padding:0;list-style:none;counter-reset:vs}
#vt ol.vt-sum li{counter-increment:vs;position:relative;padding:5px 0 5px 36px;line-height:1.42;font-size:1.02rem}
#vt ol.vt-sum li::before{content:counter(vs);position:absolute;left:0;top:4px;width:25px;height:25px;border-radius:50%;border:1px solid rgba(255,211,106,.7);color:#ffd36a;font-family:var(--display,serif);font-size:.85rem;display:grid;place-items:center;background:rgba(255,211,106,.08)}
#vt ol.vt-sum li:last-child{color:#ffe9b0}
#vt .vt-cita{margin:12px 0 2px;padding:10px 14px;border-left:2px solid #d6a84a;background:rgba(255,211,106,.05);border-radius:0 10px 10px 0;font-style:italic;line-height:1.45}
#vt .vt-cita cite{display:block;font-style:normal;font-family:var(--display,serif);letter-spacing:.14em;font-size:.72rem;color:#d6a84a;margin-top:6px}
#vt .vt-mal{display:grid;gap:10px}
#vt .vt-mal div{padding:10px 14px;border-radius:12px;line-height:1.45}
#vt .vt-mal .no{background:rgba(208,80,92,.1);border:1px solid rgba(208,80,92,.4)}
#vt .vt-mal .si{background:rgba(92,196,154,.08);border:1px solid rgba(92,196,154,.4)}
#vt .vt-mal b{display:block;font-family:var(--display,serif);font-weight:normal;letter-spacing:.14em;font-size:.72rem;margin-bottom:3px}
#vt .vt-mal .no b{color:#e8909a}#vt .vt-mal .si b{color:#7fd8a8}
#vt .vt-q{font-size:1.1rem;line-height:1.4;margin:2px 0 10px;text-align:center}
#vt .vt-opts{display:grid;gap:8px}
#vt .vt-opt{font:inherit;font-size:1rem;text-align:left;padding:10px 14px;border-radius:12px;border:1px solid rgba(214,168,74,.4);background:rgba(255,255,255,.03);color:#efe3c6;cursor:pointer;line-height:1.35}
#vt .vt-opt:hover:not(:disabled){border-color:#ffd36a;background:rgba(255,211,106,.08)}
#vt .vt-opt:disabled{cursor:default}
#vt .vt-opt.ok{border-color:#5cc49a;background:rgba(92,196,154,.15)}
#vt .vt-opt.bad{border-color:#d0505c;background:rgba(208,80,92,.14)}
#vt .vt-exp{margin-top:10px;padding:8px 12px;border-radius:10px;background:rgba(255,211,106,.07);line-height:1.4;font-size:.98rem}
#vt .vt-end{text-align:center}
#vt .vt-end .big{font-family:var(--display,serif);font-size:1.3rem;color:#ffe9b0;letter-spacing:.06em;text-shadow:0 0 16px rgba(255,200,90,.5)}
#vt .vt-end p{margin:6px 0}
#vt .vt-row{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:10px}
#vt .vt-map{display:flex;justify-content:center;gap:6px;margin:10px 0 2px;flex-wrap:wrap}
#vt .vt-map button{width:38px;height:38px;border-radius:50%;border:1px solid rgba(214,168,74,.45);background:rgba(10,8,20,.5);color:#b8ac90;font-family:var(--display,serif);cursor:pointer;padding:0;font-size:.8rem}
#vt .vt-map button.d{color:#1a1206;background:#d6a84a;border-color:#ffd36a}
#vt .vt-map button.c{box-shadow:0 0 0 2px #ffd36a}
@media (max-width:520px){#vt .vt-panel{padding:10px 14px 10px;width:calc(100% - 14px);margin-bottom:calc(7px + var(--sab,0px))}#vt .vt-btn{padding:9px 12px;letter-spacing:.06em}#vt .vt-text{font-size:1rem;line-height:1.45}#vt .vt-eye{font-size:.58rem}}
@media (max-height:560px) and (min-width:600px){#vt .vt-panel{max-height:60vh}}
`;

  function build() {
    if (el) return;
    const st = document.createElement('style'); st.id = 'vt-css'; st.textContent = CSS; document.head.appendChild(st);
    el = document.createElement('div'); el.id = 'vt'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Teatro de las cinco vías');
    el.innerHTML = '<canvas class="vt-cv" aria-hidden="true"></canvas><div class="vt-top"><button class="vt-ic vt-mute" aria-label="Voz"></button><div class="vt-h"><div class="vt-eye">Teatro de las cinco vías</div><div class="vt-title"></div><div class="vt-sub"></div><div class="vt-pips"></div></div><button class="vt-ic vt-x" aria-label="Cerrar">✕</button></div><div class="vt-stage"></div><div class="vt-panel"><div class="vt-scroll"></div><div class="vt-nav"><button class="vt-btn vt-back">‹ Atrás</button><span class="vt-n"></span><button class="vt-btn pri vt-next">Siguiente ›</button></div></div>';
    document.body.appendChild(el);
    cv = el.querySelector('.vt-cv'); X = cv.getContext('2d'); stageEl = el.querySelector('.vt-stage');
    el.querySelector('.vt-x').addEventListener('click', () => api.close());
    el.querySelector('.vt-back').addEventListener('click', () => go(-1));
    el.querySelector('.vt-next').addEventListener('click', () => go(1));
    const mb = el.querySelector('.vt-mute'); const paintMute = () => { mb.textContent = api.mute ? '🔇' : '🔊'; mb.setAttribute('aria-pressed', api.mute ? 'true' : 'false'); };
    paintMute(); mb.addEventListener('click', () => { api.mute = !api.mute; try { localStorage.setItem(MUTE_KEY, api.mute ? '1' : '0'); } catch (e) { /* nada */ } paintMute(); if (api.mute) hush(); else narrate(); });
    // toques y deslizamientos en el escenario
    let sx = 0, sy = 0, tapped = false;
    stageEl.addEventListener('pointerdown', (e) => {
      sx = e.clientX; sy = e.clientY; tapped = false; const sc = scene(); if (!sc || !sc.tap) return;
      const r = stageEl.getBoundingClientRect(); tapped = !!sc.tap(S, e.clientX - r.left, e.clientY - r.top);
    });
    stageEl.addEventListener('pointerup', (e) => { if (tapped) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dy) < 60) go(dx < 0 ? 1 : -1); });
    window.addEventListener('resize', () => { if (isOpen) bgC = null; });
  }
  function onKey(e) {
    if (!isOpen) return;
    e.stopPropagation(); e.stopImmediatePropagation();
    const btn = document.activeElement && document.activeElement.tagName === 'BUTTON' && el.contains(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); api.close(); }
    else if (e.key === 'ArrowRight' && document.activeElement.type !== 'range') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft' && document.activeElement.type !== 'range') { e.preventDefault(); go(-1); }
    else if ((e.key === 'Enter' || e.key === ' ') && !btn) { e.preventDefault(); go(1); }
    else if (/^[1-4]$/.test(e.key) && pages[p] && pages[p].type === 'quiz') { const b = el.querySelectorAll('.vt-opt')[+e.key - 1]; if (b && !b.disabled) b.click(); }
  }
  function onKeyUp(e) { if (isOpen) { e.stopPropagation(); e.stopImmediatePropagation(); } }

  const D = () => DATA[k];
  function scene() { const pg = pages[p]; if (!pg) return null; return pg.type === 'step' ? SC[D().steps[pg.i][0]] : SC.emblem; }
  function makePages() { pages = D().steps.map((_, i) => ({ type: 'step', i })); pages.push({ type: 'sum' }, { type: 'mal' }); D().quiz.forEach((_, q) => pages.push({ type: 'quiz', q })); pages.push({ type: 'end' }); }

  // ------------------------------------------------------------------ voz
  function hush() { clearTimeout(sayTimer); try { if (typeof Voice !== 'undefined') Voice.stop(); } catch (e) { /* nada */ } if (aud) { try { aud.onended = null; aud.onerror = null; aud.pause(); } catch (e) { /* nada */ } } }
  function voiceOn() { return !api.mute && !(typeof G !== 'undefined' && G.settings && G.settings.voices === false); }
  function sysSay(text) { try { if (typeof Voice !== 'undefined') Voice.say(text); } catch (e) { /* sin voz */ } }
  function speak(key, text) {
    hush(); if (!voiceOn() || !text) return;
    sayTimer = setTimeout(() => {
      if (!isOpen) return; const L = api.audio;
      if (L === true || (Array.isArray(L) && L.includes(key))) {
        if (!aud) aud = document.createElement('audio');
        aud.onerror = () => sysSay(text); aud.src = 'audio/vias/' + (document.documentElement.lang === 'en' ? 'en/' : '') + key + '.mp3';
        try { aud.volume = typeof G !== 'undefined' && G.settings ? Math.min(1, 0.5 + G.settings.sfx * 0.6) : 1; } catch (e) { /* nada */ }
        const pr = aud.play(); if (pr && pr.catch) pr.catch(() => sysSay(text));
      } else sysSay(text);
    }, 280);
  }
  function narr(kk, pg) {
    const d = DATA[kk];
    if (pg.type === 'step') return [kk + '-' + (pg.i + 1), d.steps[pg.i][1]];
    if (pg.type === 'sum') return [kk + '-r', 'En resumen. ' + d.sum.join(' ')];
    if (pg.type === 'mal') return [kk + '-m', 'Un malentendido frecuente: ' + d.mal[0].replace(/[«»“”]/g, '') + ' ' + d.mal[1]];
    return [null, ''];
  }
  function narrate() { const [key, text] = narr(k, pages[p]); if (key) speak(key, text); else hush(); }

  // ------------------------------------------------------------------ páginas
  function esc(s) { return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
  function render() {
    const d = D(), pg = pages[p], box = el.querySelector('.vt-scroll');
    el.querySelector('.vt-title').textContent = d.title; el.querySelector('.vt-sub').textContent = d.sub;
    const pips = el.querySelector('.vt-pips'); pips.innerHTML = pages.map((_, i) => `<i class="${i < p ? 'on' : ''}${i === p ? ' cur' : ''}"></i>`).join('');
    el.classList.toggle('tall', pg.type !== 'step');
    S = {}; t0 = T; const sc = scene(); if (sc && sc.init) sc.init(S);
    stageEl.classList.toggle('tap', !!(sc && sc.tap));
    const back = el.querySelector('.vt-back'), next = el.querySelector('.vt-next'), n = el.querySelector('.vt-n');
    back.disabled = p === 0; next.hidden = false; next.disabled = false; next.textContent = 'Siguiente ›';
    n.textContent = pg.type === 'step' ? `${pg.i + 1} / ${d.steps.length}` : pg.type === 'quiz' ? `Pregunta ${pg.q + 1} de ${d.quiz.length}` : '';
    if (pg.type === 'step') {
      const [, text, ref] = d.steps[pg.i];
      box.innerHTML = `<div class="vt-who"><span>${GUIA_T}</span><span>${esc(ref || '')}</span></div><div class="vt-text in"></div><div class="vt-acts"></div>`;
      box.querySelector('.vt-text').textContent = text;
      if (pg.i === d.steps.length - 1) next.textContent = 'Resumen ›';
      renderActs();
    } else if (pg.type === 'sum') {
      box.innerHTML = `<h3>El argumento, paso a paso</h3><ol class="vt-sum">${d.sum.map((s) => `<li>${esc(s)}</li>`).join('')}</ol><div class="vt-cita">${esc(d.cita)}<cite>${esc(d.ref)} · traducción propia</cite></div>`;
    } else if (pg.type === 'mal') {
      box.innerHTML = `<h3>Un malentendido frecuente</h3><div class="vt-mal"><div class="no"><b>Se suele pensar</b>${esc(d.mal[0])}</div><div class="si"><b>En realidad</b>${esc(d.mal[1])}</div></div>`;
      next.textContent = 'Comprobar ›';
    } else if (pg.type === 'quiz') {
      const [q, opts, ok, exp] = d.quiz[pg.q]; const a = answers[pg.q];
      box.innerHTML = `<h3>¿Lo comprendiste?</h3><div class="vt-q">${esc(q)}</div><div class="vt-opts">${opts.map((o, i) => `<button class="vt-opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${esc(o)}</button>`).join('')}</div><div class="vt-exp" hidden></div>`;
      const paint = (sel) => {
        box.querySelectorAll('.vt-opt').forEach((b, i) => { b.disabled = true; if (i === ok) b.classList.add('ok'); else if (i === sel) b.classList.add('bad'); });
        const ex = box.querySelector('.vt-exp'); ex.hidden = false; ex.textContent = (sel === ok ? '✓ Correcto. ' : '✗ No exactamente. ') + exp; next.disabled = false;
      };
      if (a !== undefined) paint(a); else next.disabled = true;
      box.querySelectorAll('.vt-opt').forEach((b) => b.addEventListener('click', () => { if (answers[pg.q] !== undefined) return; const i = +b.dataset.i; answers[pg.q] = i; paint(i); tone(i === ok ? 784 : 220, 0.35, 0.06); if (i === ok) setTimeout(() => tone(1046, 0.5, 0.05), 110); try { next.focus({ preventScroll: true }); } catch (e) { /* nada */ } }));
      if (pg.q === d.quiz.length - 1) next.textContent = 'Terminar ›';
    } else {
      complete(k);
      const good = d.quiz.filter((qq, i) => answers[i] === qq[2]).length, dn = api.done();
      box.innerHTML = `<div class="vt-end"><div class="big">✦ ${k === 0 ? 'Has cruzado la puerta' : k === 6 ? 'Has llegado a la cumbre' : 'Has comprendido la ' + d.title.split(' · ')[0].toLowerCase()} ✦</div><p>Respondiste bien ${good} de ${d.quiz.length}.</p><div class="vt-map">${DATA.map((_, i) => `<button data-k="${i}" class="${dn.includes(i) ? 'd' : ''}${i === k ? ' c' : ''}" aria-label="${esc(DATA[i].title)}">${NUM[i] === '✦' ? (i ? 'Ω' : '◇') : NUM[i]}</button>`).join('')}</div><div class="vt-row"></div></div>`;
      box.querySelectorAll('.vt-map button').forEach((b) => b.addEventListener('click', () => api.open(+b.dataset.k, onClose)));
      const row = box.querySelector('.vt-row');
      const add = (l, f, pri) => { const b = document.createElement('button'); b.className = 'vt-btn' + (pri ? ' pri' : ''); b.textContent = l; b.addEventListener('click', f); row.appendChild(b); };
      if (k < 6) add('Siguiente: ' + DATA[k + 1].title.split(' · ')[0] + ' ›', () => api.open(k + 1, onClose), true);
      add('Repasar desde el inicio', () => api.open(k, onClose));
      add('Volver al juego', () => api.close(), k === 6);
      next.hidden = true;
      if (k === 6 || good === d.quiz.length) [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => tone(f, 0.9, 0.04), i * 140));
    }
    box.scrollTop = 0;
    narrate();
  }
  function renderActs() {
    const box = el.querySelector('.vt-acts'); if (!box) return; box.innerHTML = '';
    const sc = scene(); if (!sc || !sc.acts) return;
    for (const a of sc.acts(S)) {
      if (a.range) {
        const w = document.createElement('label'); w.className = 'vt-rangew'; w.innerHTML = '<span>antes</span><input type="range" class="vt-range" min="0" max="100" step="1"><span>ahora</span>';
        const inp = w.querySelector('input'); inp.value = Math.round(a.v * 100); inp.setAttribute('aria-label', a.l); inp.addEventListener('input', () => a.f(inp.value / 100)); box.appendChild(w); continue;
      }
      const b = document.createElement('button'); b.className = 'vt-act' + (a.on ? ' on' : '') + (a.hold ? ' hold' : ''); b.textContent = a.l; box.appendChild(b);
      if (a.hold) {
        const on = (e) => { e.preventDefault(); if (S.play) return; S.play = true; try { b.setPointerCapture(e.pointerId); } catch (er) { /* nada */ } b.classList.add('on'); b.textContent = '♪ Sonando… (suelta para parar)'; try { if (typeof Audio !== 'undefined' && Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); } catch (er) { /* nada */ } };
        const off = () => { if (!S.play) return; S.play = false; b.classList.remove('on'); b.textContent = 'Mantén pulsado para tocar'; };
        b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off); b.addEventListener('contextmenu', (e) => e.preventDefault());
        b.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) on({ preventDefault() {}, pointerId: 0 }); } }); b.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') off(); });
      } else b.addEventListener('click', () => { click(); a.f(); renderActs(); });
    }
  }
  function go(dir) {
    const np = p + dir; if (np < 0 || np >= pages.length) return;
    const pg = pages[p]; if (dir > 0 && pg.type === 'quiz' && answers[pg.q] === undefined) return;
    if (dir > 0 && pg.type === 'end') return;
    p = np; click(); render();
  }
  function complete(kk) {
    const dn = api.done(); if (dn.includes(kk)) { try { window.dispatchEvent(new CustomEvent('vias-done', { detail: kk })); } catch (e) { /* nada */ } return; }
    dn.push(kk); dn.sort((a, b) => a - b); try { localStorage.setItem(KEY, JSON.stringify(dn)); } catch (e) { /* nada */ }
    try { window.dispatchEvent(new CustomEvent('vias-done', { detail: kk })); } catch (e) { /* nada */ }
  }

  // ------------------------------------------------------------------ fondo y bucle
  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1); const W = el.clientWidth || innerWidth, H = el.clientHeight || innerHeight;
    if (W === cw && H === ch && bgC) return; cw = W; ch = H; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    bgC = document.createElement('canvas'); bgC.width = cv.width; bgC.height = cv.height; const b = bgC.getContext('2d'); b.scale(dpr, dpr);
    const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#04030c'); g.addColorStop(0.55, '#0d0a22'); g.addColorStop(1, '#1d1228'); b.fillStyle = g; b.fillRect(0, 0, W, H);
    glow(b, W * 0.78, H * 0.16, Math.max(W, H) * 0.55, '255,190,90', 0.09); glow(b, W * 0.12, H * 0.62, Math.max(W, H) * 0.5, VIOLET, 0.09); glow(b, W * 0.5, H * 1.05, Math.max(W, H) * 0.6, '255,170,80', 0.08);
    const r = rnd(99); for (let i = 0; i < (W * H) / 2600; i++) { b.fillStyle = `rgba(${r() < 0.3 ? '255,230,180' : '220,228,255'},${0.15 + r() * 0.5})`; const s = r() < 0.92 ? 1 : 1.6; b.fillRect(r() * W, r() * H, s, s); }
    stars.length = 0; for (let i = 0; i < 46; i++) stars.push({ x: r() * W, y: r() * H * 0.8, r: 0.6 + r() * 1.4, ph: r() * T2, sp: 0.6 + r() * 1.6 });
    motes.length = 0; for (let i = 0; i < 38; i++) motes.push({ x: r() * W, y: r() * H, v: 6 + r() * 16, r: 0.6 + r() * 1.8, ph: r() * T2 });
  }
  function frame(now) {
    if (!isOpen) return; raf = requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; T += dt;
    resize(); X.setTransform(1, 0, 0, 1, 0, 0); X.drawImage(bgC, 0, 0); X.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const s of stars) { const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(T * s.sp + s.ph)); dot(X, s.x, s.y, s.r, `rgba(255,244,220,${a})`); if (s.r > 1.5) glow(X, s.x, s.y, s.r * 5, GOLD, a * 0.25); }
    const r = stageEl.getBoundingClientRect(), er = el.getBoundingClientRect(); SW = r.width; SH = r.height; U = clamp(Math.min(SW, SH * 1.25) / 10, 22, 64);
    const sc = scene(); const pg = pages[p];
    if (sc && SW > 10 && SH > 10) { X.save(); X.translate(r.left - er.left, r.top - er.top); try { sc.draw(X, S, T - t0, SW, SH, dt, k, pg && pg.type === 'end'); } catch (e) { if (!S._err) { S._err = 1; console.warn('Vias:', e); } } X.restore(); }
    X.save(); X.globalCompositeOperation = 'lighter';
    for (const m of motes) { m.y -= m.v * dt; m.x += Math.sin(T * 0.6 + m.ph) * 6 * dt; if (m.y < -10) { m.y = ch + 10; m.x = Math.random() * cw; } const a = 0.25 + 0.3 * Math.sin(T * 1.5 + m.ph); glow(X, m.x, m.y, m.r * 4, GOLD, Math.max(0, a) * 0.6); }
    X.restore();
  }

  // ------------------------------------------------------------------ API
  api.open = function (kk = 0, cb) {
    kk = clamp(Math.round(+kk || 0), 0, DATA.length - 1); build();
    const was = isOpen; k = kk; p = 0; answers = {}; if (cb !== undefined) onClose = cb; else if (!was) onClose = null;
    makePages();
    if (!was) {
      try { if (typeof Panel !== 'undefined') Panel.open('vt'); else el.hidden = false; } catch (e) { el.hidden = false; }
      el.hidden = false; isOpen = true; last = 0; bgC = null;
      window.addEventListener('keydown', onKey, true); window.addEventListener('keyup', onKeyUp, true);
      try { if (typeof Audio !== 'undefined' && Audio.ctx && Audio.ctx.state === 'suspended') Audio.ctx.resume(); } catch (e) { /* nada */ }
      raf = requestAnimationFrame(frame);
      // el mundo 3D queda tapado: no lo dibujamos mientras el teatro está abierto
      try { if (typeof renderer !== 'undefined' && renderer && !renderer.__viasR) { renderer.__viasR = renderer.render; renderer.render = function () {}; } } catch (e) { /* nada */ }
    }
    render();
    try { el.querySelector('.vt-next').focus({ preventScroll: true }); } catch (e) { /* nada */ }
    return api;
  };
  api.close = function () {
    if (!isOpen) return; isOpen = false; hush(); cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey, true); window.removeEventListener('keyup', onKeyUp, true);
    try { if (typeof renderer !== 'undefined' && renderer && renderer.__viasR) { renderer.render = renderer.__viasR; delete renderer.__viasR; } } catch (e) { /* nada */ }
    try { if (typeof Panel !== 'undefined') Panel.close('vt'); } catch (e) { /* nada */ }
    el.hidden = true; const cb = onClose; onClose = null;
    if (typeof cb === 'function') { try { cb(k); } catch (e) { console.warn(e); } }
  };
  api.isOpen = () => isOpen;
  api.done = function () { try { const v = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(v) ? v.filter((x) => Number.isInteger(x) && x >= 0 && x < DATA.length) : []; } catch (e) { return []; } };
  api.texts = function () {
    const o = {}; DATA.forEach((d, kk) => { d.steps.forEach((_, i) => { const [key, tx] = narr(kk, { type: 'step', i }); o[key] = tx; }); for (const type of ['sum', 'mal']) { const [key, tx] = narr(kk, { type }); o[key] = tx; } });
    return o;
  };
  api.titles = () => DATA.map((d) => d.title);
  api.go = (dir) => { if (isOpen) go(dir); }; // para pruebas
  api._S = () => S;
  api.page = () => ({ k, p, type: pages[p] && pages[p].type, n: pages.length });
  return api;
})();
try { window.Vias = Vias; } catch (e) { /* nada */ }

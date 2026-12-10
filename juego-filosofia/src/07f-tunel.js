// ============================================================================
//  EL VIAJE EN EL TIEMPO
//  Al cambiar de época (desde la rueda de mundos, el portal o un enlace) se
//  atraviesa un túnel de luz: estrellas que se estiran, un reloj que gira y los
//  años que corren hasta la época de destino. Mientras tanto se construye el
//  mundo nuevo, así la espera se convierte en parte del viaje.
// ============================================================================
const Tunel = {
  el: null, on: false, built: false,
  T: { k: 'Viajando en el tiempo', to: 'Rumbo a' },
  build() {
    if (this.el) return; const el = document.createElement('div'); el.id = 'tunel'; el.hidden = true;
    el.innerHTML = '<canvas></canvas><div class="tn-c"><div class="tn-clock"><i></i><i class="m"></i></div><span class="tn-k"></span><b class="tn-y"></b><span class="tn-n"></span></div>';
    (document.getElementById('app') || document.body).appendChild(el); this.el = el; this.cv = el.querySelector('canvas');
  },
  play(to, go, opt) {
    this.epic = !!(opt && opt.epic);
    if (this.on || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { go(); return; }
    this.build(); const el = this.el; const from = world ? world.idx : -1; const E = ERAS[to]; if (!E) { go(); return; }
    this.on = true; this.built = false; this.t0 = performance.now(); this.from = from; this.to = to; this.called = false; this.go = go;
    el.querySelector('.tn-k').textContent = this.T.k; el.querySelector('.tn-n').textContent = `${this.T.to} ${E.num} · ${E.name}`;
    this.yFrom = from >= 0 && ERAS[from] ? ERAS[from].years : ''; this.yTo = E.years; el.querySelector('.tn-y').textContent = this.yFrom || this.yTo;
    // estrellas del túnel con el color de la época de destino
    const th = (typeof THEMES !== 'undefined' && THEMES[to]) || null; this.acc = th ? '#' + new THREE.Color(th.accent).getHexString() : '#ffd36a';
    this.stars = Array.from({ length: 260 }, () => ({ a: Math.random() * Math.PI * 2, z: Math.random(), s: 0.4 + Math.random() * 1.2, c: Math.random() < 0.3 }));
    el.classList.toggle('epic', this.epic); el.querySelector('.tn-c').style.opacity = this.epic ? '0' : '';
    if (this.epic) this.epicSetup(from, to, opt);
    el.hidden = false; el.classList.remove('out'); void el.offsetWidth; el.classList.add('in');
    Audio.init && Audio.init(); Audio.portal && Audio.portal(); buzz([15, 40, 15, 40, 60]);
    const loop = () => { if (!this.on) return; try { this.frame(); } catch (e) { console.warn('túnel', e); this.finish(); return; } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  },
  frame() {
    if (this.epic) return this.epicFrame();
    const el = performance.now() - this.t0, cv = this.cv, c = cv.getContext('2d');
    const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const k = Math.min(1, el / 1200); const speed = 0.004 + k * k * 0.03;
    c.fillStyle = 'rgba(6,5,14,0.32)'; c.fillRect(0, 0, W, H);
    const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * 0.6;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, R * 0.5); g.addColorStop(0, `rgba(255,236,190,${0.25 + k * 0.35})`); g.addColorStop(0.4, 'rgba(120,90,200,0.08)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.lineCap = 'round';
    for (const s of this.stars) {
      const z0 = s.z; s.z += speed * (0.6 + s.z * 2); if (s.z > 1) { s.z = 0.02; s.a = Math.random() * Math.PI * 2; }
      const r0 = Math.pow(z0, 2.2) * R, r1 = Math.pow(s.z, 2.2) * R; const ca = Math.cos(s.a), sa = Math.sin(s.a);
      c.strokeStyle = s.c ? this.acc : `rgba(255,${230 - s.z * 60 | 0},${200 - s.z * 80 | 0},${0.4 + s.z * 0.6})`; c.lineWidth = s.s * (0.5 + s.z * 2.5);
      c.beginPath(); c.moveTo(cx + ca * r0, cy + sa * r0); c.lineTo(cx + ca * (r1 + 2), cy + sa * (r1 + 2)); c.stroke();
    }
    // las agujas del reloj giran cada vez más deprisa
    const hand = this.el.querySelectorAll('.tn-clock i'); const rot = (el / 1000) ** 2 * 720; hand[0].style.transform = `rotate(${rot}deg)`; hand[1].style.transform = `rotate(${rot * 12}deg)`;
    if (el > 700) this.el.querySelector('.tn-y').textContent = this.yTo;
    else if (this.yFrom && el > 250) this.el.querySelector('.tn-y').textContent = Math.random() < 0.5 ? this.yFrom : this.yTo;
    if (!this.called && el > 650) { this.called = true; const f = this.go; this.go = null; setTimeout(() => { try { f(); } catch (e) { console.warn(e); this.finish(); } }, 0); }
    const ready = this.built || (this.called && el > 3200 && G.state !== 'transition');
    if ((ready && el > 1500) || el > 9000) this.finish();
  },

  // ---------------------------------------------------------------- la gran travesía (al cruzar el portal)
  // 1. despedida: «Época completada» y los pensadores conocidos giran hacia el vórtice
  // 2. hipervelocidad: el color pasa del mundo que dejas al que te espera y corren los años
  // 3. llegada: número, nombre y cita del mundo nuevo, acorde y destello
  epicSetup(from, to, opt) {
    const E = ERAS[to], F = from >= 0 ? ERAS[from] : null, el = this.el;
    const col = (i) => { const th = (typeof THEMES !== 'undefined' && THEMES[i]) || null; return th ? new THREE.Color(th.accent) : new THREE.Color(0xffd36a); };
    this.cA = col(from >= 0 ? from : to); this.cB = col(to);
    this.names = ((opt && opt.names) || []).slice(0, 14).map((n, i, a) => ({ n, a: (i / Math.max(1, a.length)) * Math.PI * 2, r: 0.32 + (i % 3) * 0.05 }));
    let ep = el.querySelector('.tn-ep'); if (!ep) { ep = document.createElement('div'); ep.className = 'tn-ep'; ep.innerHTML = '<div class="tn-done"><span class="tn-dk"></span><b class="tn-dn"></b></div><div class="tn-arr"><span class="tn-an"></span><b class="tn-at"></b><em class="tn-ay"></em><q class="tn-aq"></q><small class="tn-aa"></small></div><i class="tn-flash"></i>'; el.appendChild(ep); }
    ep.querySelector('.tn-dk').textContent = '✦ Época completada ✦';
    ep.querySelector('.tn-dn').textContent = F ? F.num + ' · ' + F.name : '';
    ep.querySelector('.tn-an').textContent = E.num;
    ep.querySelector('.tn-at').textContent = E.name;
    ep.querySelector('.tn-ay').textContent = E.years || '';
    ep.querySelector('.tn-aq').textContent = E.quote ? E.quote.t : '';
    ep.querySelector('.tn-aa').textContent = E.quote ? '— ' + E.quote.a : '';
    ep.className = 'tn-ep'; this.phase = 0; this.chord = false;
  },
  epicFrame() {
    const el = performance.now() - this.t0, cv = this.cv, c = cv.getContext('2d'), root = this.el, ep = root.querySelector('.tn-ep');
    const W = cv.clientWidth || innerWidth, H = cv.clientHeight || innerHeight, dpr = Math.min(2, devicePixelRatio || 1);
    if (cv.width !== Math.round(W * dpr)) { cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = W / 2, cy = H / 2, R = Math.hypot(W, H) * 0.6;
    // tiempos (ms): despedida 0-1900, hipervelocidad 1900-3900, llegada 3900+
    const warp = Math.max(0, Math.min(1, (el - 1500) / 1600)), arrive = Math.max(0, (el - 3900) / 1000);
    const mix = Math.min(1, Math.max(0, (el - 1900) / 1800)); const col = this.cA.clone().lerp(this.cB, mix);
    const rgb = (a) => `rgba(${col.r * 255 | 0},${col.g * 255 | 0},${col.b * 255 | 0},${a})`;
    c.fillStyle = `rgba(6,5,14,${0.22 + (1 - warp) * 0.1})`; c.fillRect(0, 0, W, H);
    // corazón de luz que late y se agranda
    const core = (0.12 + warp * 0.35 + Math.sin(el / 160) * 0.02) * R;
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, core * 2); g.addColorStop(0, `rgba(255,248,225,${0.5 + warp * 0.4})`); g.addColorStop(0.25, rgb(0.35 + warp * 0.3)); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    // anillos que corren hacia ti
    c.lineWidth = 2;
    for (let i = 0; i < 9; i++) { const z = ((el / (900 - warp * 520)) + i / 9) % 1; const rr = Math.pow(z, 2.4) * R * 1.4; c.strokeStyle = rgb((1 - z) * 0.08 + z * 0.5 * (0.3 + warp)); c.beginPath(); c.arc(cx, cy, rr, 0, Math.PI * 2); c.stroke(); }
    // estrellas que se estiran (más largas en la hipervelocidad)
    const speed = 0.003 + warp * warp * 0.05; c.lineCap = 'round';
    for (const s of this.stars) {
      const z0 = s.z; s.z += speed * (0.6 + s.z * 2); if (s.z > 1) { s.z = 0.02; s.a = Math.random() * Math.PI * 2; }
      const r0 = Math.pow(z0, 2.2) * R, r1 = Math.pow(s.z, 2.2) * R * (1 + warp * 0.25); const ca = Math.cos(s.a), sa = Math.sin(s.a);
      c.strokeStyle = s.c ? rgb(0.9) : `rgba(255,${235 - s.z * 50 | 0},${210 - s.z * 70 | 0},${0.35 + s.z * 0.65})`; c.lineWidth = s.s * (0.5 + s.z * (2.5 + warp * 2));
      c.beginPath(); c.moveTo(cx + ca * r0, cy + sa * r0); c.lineTo(cx + ca * (r1 + 2), cy + sa * (r1 + 2)); c.stroke();
    }
    // los pensadores que conociste giran en espiral y caen al vórtice
    if (el < 2600 && this.names.length) {
      const k = Math.max(0, Math.min(1, (el - 500) / 2000)); c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const it of this.names) {
        const a = it.a + el / 900 + k * 5, r = it.r * Math.min(W, H) * (1 - k * k); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8;
        c.font = `${Math.round((15 + 6 * (1 - k)) * (W < 500 ? 0.85 : 1))}px Georgia`; c.fillStyle = `rgba(255,230,170,${Math.min(1, el / 400) * (1 - k)})`; c.shadowColor = rgb(1); c.shadowBlur = 12; c.fillText('✦ ' + it.n, x, y); c.shadowBlur = 0;
      }
    }
    // años que corren durante la hipervelocidad
    const y = root.querySelector('.tn-y'); if (y) y.textContent = el < 1900 ? '' : el < 3600 ? (Math.random() < 0.5 ? this.yFrom || this.yTo : this.yTo) : '';
    // fases (clases CSS) y sonido
    const ph = el < 1900 ? 1 : el < 3900 ? 2 : 3;
    if (ph !== this.phase) { this.phase = ph; ep.className = 'tn-ep p' + ph; root.querySelector('.tn-c').style.opacity = ph === 2 ? '1' : '0';
      if (ph === 2 && Audio.tone) { for (let i = 0; i < 8; i++) Audio.tone(196 * Math.pow(2, i / 4), 0.9, { type: 'sine', vol: 0.045, when: i * 0.16, slide: 1.25 }); }
      if (ph === 3 && Audio.tone) { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => Audio.tone(f, 2.6, { type: 'triangle', vol: 0.06, attack: 0.02, when: i * 0.05 })); Audio.tone(130.8, 2.8, { type: 'sine', vol: 0.09 }); buzz([30, 60, 120]); } }
    // el mundo nuevo se construye a mitad de la hipervelocidad
    if (!this.called && el > 2600) { this.called = true; const f = this.go; this.go = null; setTimeout(() => { try { f(); } catch (e) { console.warn(e); this.finish(); } }, 0); }
    const ready = this.built || (this.called && el > 6500 && G.state !== 'transition');
    if ((ready && el > 6600) || el > 12000) this.finish();
  },
  // el portal estalla en anillos de luz desde donde está en la pantalla, y luego empieza la travesía
  burst(then) {
    let x = innerWidth / 2, y = innerHeight / 2;
    try { const P = world.portal.group.position.clone(); P.y += 2.2; P.project(camera); if (P.z < 1) { x = (P.x + 1) / 2 * innerWidth; y = (1 - P.y) / 2 * innerHeight; } } catch (e) { /* centro */ }
    const b = document.createElement('div'); b.className = 'tn-burst'; b.style.setProperty('--x', x + 'px'); b.style.setProperty('--y', y + 'px');
    b.innerHTML = '<i></i><i></i><i></i><b></b>'; (document.getElementById('app') || document.body).appendChild(b);
    Audio.init && Audio.init(); if (Audio.tone) { Audio.tone(110, 1.2, { type: 'sawtooth', vol: 0.05, slide: 4, filter: 1800 }); Audio.noise && Audio.noise(0.9, { vol: 0.06, freq: 1200, slide: 3 }); }
    buzz([20, 30, 20, 30, 80]);
    requestAnimationFrame(() => b.classList.add('go'));
    setTimeout(() => { then(); setTimeout(() => b.remove(), 700); }, 950);
  },
  finish() {
    if (!this.on) return; this.on = false; const el = this.el; el.classList.remove('in'); el.classList.add('out');
    setTimeout(() => { if (!this.on) el.hidden = true; }, 650);
  },
};
// el mundo nuevo ya está listo: el túnel puede abrirse
{ const s0 = startEra; startEra = function (idx, fresh) { s0(idx, fresh); if (Tunel.on) setTimeout(() => { Tunel.built = true; }, 120); }; }
{
  const so = startOdyssey;
  startOdyssey = function (idx) {
    const sv = store.get(SAVE_KEY, null);
    if (sv && sv.eraIdx !== idx && ((sv.beaten && sv.beaten.length) || sv.score > 0) && !confirm(`Tienes una odisea en curso en «${ERAS[sv.eraIdx].name}». ¿Quieres viajar ahora a «${ERAS[idx].name}»? Tu códice, tu cuaderno y tus logros se conservan.`)) return;
    Tunel.play(idx, () => { const c = window.confirm; window.confirm = () => true; try { so(idx); } finally { window.confirm = c; } });
  };
  const tt = travelTo;
  travelTo = function (idx) { if (G.state === 'loading') return tt(idx); Tunel.play(idx, () => tt(idx)); };
  const ep = enterPortal;
  // al cruzar el portal se va SIEMPRE al mundo siguiente (también si llegaste desde la rueda de mundos);
  // en la odisea, el último mundo lleva al final; explorando, el último vuelve al primero
  enterPortal = function () {
    let nx = nextEra(G.eraIdx);
    if (nx < 0 && !G.explore) return ep();
    if (nx < 0) nx = CHRONO[0];
    if (G.state === 'transition') return;
    G.state = 'transition'; unlockPointer(); Voice.stop && Voice.stop();
    if (G.diedEra !== G.eraIdx) achieve('logos'); G.diedEra = -1;
    const names = (typeof sages !== 'undefined' ? sages : []).filter((s) => s.state === 'defeated' || (G.codex && G.codex.has(s.data.id))).map((s) => s.data.short);
    const explore = !!G.explore;
    const go = () => { G.explore = explore; startEra(nx, explore); };
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return go();
    Tunel.burst(() => Tunel.play(nx, go, { epic: true, names }));
  };
}
{
  const st = document.createElement('style');
  st.textContent = '#tunel{position:fixed;inset:0;z-index:200;background:#06050e;opacity:0;transition:opacity .45s ease}#tunel[hidden]{display:none}#tunel.in{opacity:1}#tunel.out{opacity:0;transition:opacity .6s ease}#tunel canvas{position:absolute;inset:0;width:100%;height:100%}'
    + '#tunel .tn-c{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;color:#fff3d6;width:min(92vw,560px);text-shadow:0 2px 12px rgba(0,0,0,.8)}'
    + '#tunel .tn-clock{position:relative;width:74px;height:74px;margin:0 auto 14px;border-radius:50%;border:2px solid rgba(255,211,106,.85);box-shadow:0 0 24px rgba(255,211,106,.55),inset 0 0 18px rgba(255,211,106,.35);background:radial-gradient(circle,rgba(40,28,10,.6),rgba(10,8,4,.2))}'
    + '#tunel .tn-clock i{position:absolute;left:50%;bottom:50%;width:3px;height:24px;margin-left:-1.5px;border-radius:2px;background:#ffd36a;transform-origin:50% 100%}#tunel .tn-clock i.m{height:32px;width:2px;margin-left:-1px;background:#fff4dc}'
    + '#tunel .tn-k{display:block;font-family:var(--display,Georgia);font-size:.78rem;letter-spacing:.3em;text-transform:uppercase;color:#ffd36a}'
    + '#tunel .tn-y{display:block;margin:8px 0 6px;font-family:var(--display,Georgia);font-size:clamp(1.6rem,7vw,2.8rem);letter-spacing:.06em;color:#fff}'
    + '#tunel .tn-n{display:block;font-size:clamp(.95rem,3.6vw,1.2rem);font-style:italic;color:#ffe9b8}'
    + '.tn-burst{position:fixed;inset:0;z-index:199;pointer-events:none;overflow:hidden}.tn-burst i,.tn-burst b{position:absolute;left:var(--x);top:var(--y);width:40px;height:40px;margin:-20px 0 0 -20px;border-radius:50%;transform:scale(0)}'
    + '.tn-burst i{border:3px solid rgba(255,230,170,.9);box-shadow:0 0 30px rgba(255,211,106,.9),inset 0 0 20px rgba(255,211,106,.6)}.tn-burst b{background:radial-gradient(circle,#fff 0,#fff3d6 30%,rgba(255,211,106,.6) 55%,rgba(6,5,14,0) 72%)}'
    + '.tn-burst.go i{transition:transform .9s cubic-bezier(.2,.7,.2,1),opacity .9s;transform:scale(60);opacity:0}.tn-burst.go i:nth-child(2){transition-delay:.12s}.tn-burst.go i:nth-child(3){transition-delay:.24s}.tn-burst.go b{transition:transform .95s cubic-bezier(.6,0,.4,1);transform:scale(90)}'
    + '#tunel .tn-ep{position:absolute;inset:0;pointer-events:none;color:#fff3d6;text-align:center;text-shadow:0 2px 14px rgba(0,0,0,.85)}'
    + '#tunel .tn-done,#tunel .tn-arr{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.92);width:min(92vw,640px);opacity:0;transition:opacity .7s ease,transform 1.2s ease}'
    + '#tunel .tn-ep.p1 .tn-done{opacity:1;transform:translate(-50%,-50%) scale(1)}#tunel .tn-ep.p2 .tn-done{opacity:0;transform:translate(-50%,-50%) scale(.4);transition:opacity .5s,transform .8s ease-in}'
    + '#tunel .tn-dk{display:block;font-family:var(--display,Georgia);letter-spacing:.32em;text-transform:uppercase;font-size:.8rem;color:#ffd36a}#tunel .tn-dn{display:block;margin-top:10px;font-family:var(--display,Georgia);font-size:clamp(1.3rem,5.5vw,2.2rem)}'
    + '#tunel .tn-ep.p3 .tn-arr{opacity:1;transform:translate(-50%,-50%) scale(1)}#tunel .tn-an{display:block;font-family:var(--display,Georgia);font-size:clamp(3rem,16vw,6.5rem);line-height:1;color:#ffd36a;text-shadow:0 0 30px rgba(255,211,106,.8),0 4px 20px rgba(0,0,0,.9);letter-spacing:.06em}'
    + '#tunel .tn-at{display:block;margin-top:6px;font-family:var(--display,Georgia);font-size:clamp(1.4rem,6.4vw,2.6rem)}#tunel .tn-ay{display:block;margin:6px 0 14px;font-size:.95rem;color:#ffe9b8;opacity:.85}'
    + '#tunel .tn-aq{display:block;font-style:italic;font-size:clamp(1rem,4vw,1.25rem);line-height:1.45;color:#fff;opacity:0;transition:opacity 1s .5s}#tunel .tn-aq::before{content:"«"}#tunel .tn-aq::after{content:"»"}#tunel .tn-aq:empty{display:none}#tunel .tn-aa{display:block;margin-top:6px;color:#ffd36a;opacity:0;transition:opacity 1s .8s}'
    + '#tunel .tn-ep.p3 .tn-aq,#tunel .tn-ep.p3 .tn-aa{opacity:1}'
    + '#tunel .tn-flash{position:absolute;inset:0;background:radial-gradient(circle,#fff 0,rgba(255,243,214,.9) 35%,rgba(255,211,106,0) 75%);opacity:0}#tunel .tn-ep.p3 .tn-flash{animation:tnFlash 1.1s ease-out}@keyframes tnFlash{0%{opacity:.95}100%{opacity:0}}'
    + '#tunel.epic.out{transition:opacity 1.1s ease}#tunel:not(.epic) .tn-ep{display:none}';
  document.head.appendChild(st);
}
if (location.hash === '#debug') { window.__tunel = Tunel; window.__portal = { enter: () => enterPortal(), travel: (i) => { G.travelFrom = 'title'; G.explore = false; hideAll(); travelTo(i); }, next: (i) => nextEra(i) }; }

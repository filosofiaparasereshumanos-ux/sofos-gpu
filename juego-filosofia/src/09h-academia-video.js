// ============================================================================
//  ACADEMIA · MODO VIDEO DE LA LECCIÓN
//  Mientras el Guía narra, una pantalla 16:9 acompaña la voz: pinturas con
//  movimiento lento, el pensador del que se habla, las citas, los términos del
//  glosario, una línea de tiempo que se va dibujando, el esquema de la semana y
//  subtítulos. Todo se arma en el navegador con imágenes que ya tiene el juego:
//  no hay archivos de video que descargar. Los tiempos de cada frase salen de
//  academia/tiempos.json (tools/academia-tiempos.mjs); sin ellos, se estiman.
// ============================================================================
const AcVideo = {
  tr: (es, en) => (document.documentElement.lang === 'en' ? en : es),
  KEY: 'odisea-razon.acvideo', T: null, tP: null,
  on() { try { return localStorage.getItem(this.KEY) !== '0'; } catch (e) { return true; } },
  set(v) { try { localStorage.setItem(this.KEY, v ? '1' : '0'); } catch (e) { /* nada */ } },
  // mismas reglas que tools/academia-tiempos.mjs
  frases: (t) => (t.match(/[^.!?…]+(?:[.!?…]+[»"”’)\]]*|$)\s*/g) || [t]).filter((s) => s.trim()),
  times() {
    if (this.T || this.tP) return this.tP || Promise.resolve(this.T);
    const EN = document.documentElement.lang === 'en';
    this.tP = fetch('academia/' + (EN ? 'en/' : '') + 'tiempos.json?v=' + (ACADEMIA.tiemposV || 1)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})).then((j) => { this.T = j || {}; this.tP = null; return this.T; });
    return this.tP;
  },
  // pensadores del juego: nombre → ficha (para mostrar su escena y su retrato cuando el Guía los nombra)
  sages() {
    if (this._sg) return this._sg;
    const all = [], seen = new Set();
    try { (typeof ERAS !== 'undefined' ? ERAS : []).forEach((e) => (e.sages || []).forEach((s) => { if (s && s.id && !seen.has(s.id)) { seen.add(s.id); all.push(s); } })); } catch (e) { /* nada */ }
    const keys = [];
    all.forEach((s) => {
      const v = new Set([s.name, s.short].filter(Boolean));
      // «Tomás de Aquino» también como «Aquino» y «santo Tomás»; «Agustín de Hipona» como «Agustín»
      String(s.name || '').split(/\s+de\s+|\s+/).slice(0, 1).forEach((x) => { if (x.length >= 6) v.add(x); });
      v.forEach((n) => { if (n && n.length >= 4 && /^[A-ZÁÉÍÓÚÑ]/.test(n)) keys.push([n, s]); });
    });
    keys.sort((a, b) => b[0].length - a[0].length);
    return (this._sg = keys);
  },
  findSage(t) {
    let best = null, bi = 1e9; // el primero que se nombra en la frase
    for (const [n, s] of this.sages()) { const i = t.indexOf(n); if (i >= 0 && i < bi && !/[\wáéíóúñ]/i.test(t[i - 1] || ' ') && !/[\wáéíóúñ]/i.test(t[i + n.length] || ' ')) { best = s; bi = i; } }
    return best;
  },
  norm: (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''),
  esc: (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),

  // ------------------------------------------------------------ guion visual de una parte
  plan(text, did, used) {
    return this.frases(text).map((f) => {
      const b = { f };
      const q = f.match(/«([^»]{14,220})»/); if (q) b.quote = q[1];
      const s = this.findSage(f); if (s) b.sage = s;
      if (did && did.glosario) {
        const nf = this.norm(f);
        for (const [term, def] of did.glosario) {
          const base = this.norm(String(term).replace(/\s*\(.*\)\s*/, '').split(/\s+y\s+|,|\//)[0].trim());
          if (base.length >= 3 && !used.has('g:' + base) && new RegExp('(^|[^a-z])' + base.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^a-z]|$)').test(nf)) { b.term = [term, def]; used.add('g:' + base); break; }
        }
      }
      const d = f.match(/\b(siglo [IVXL]+(?: (?:a|d)\. ?C\.)?|(?:hacia |en |c\. )?\d{3,4}(?: (?:a|d)\. ?C\.)?)\b/i);
      if (d) {
        const v = d[1].replace(/^(hacia|en) /i, '').trim(), num = v.match(/\d{3,4}/);
        if (/siglo|C\./.test(v) || (num && +num[0] >= 300 && +num[0] <= 2100)) b.date = v;
      }
      return b;
    });
  },

  // ------------------------------------------------------------ escenario
  css() {
    if (document.getElementById('acv-css')) return;
    const st = document.createElement('style'); st.id = 'acv-css';
    st.textContent = `
.acv{position:sticky;top:0;z-index:3;aspect-ratio:16/9;width:100%;border-radius:14px;overflow:hidden;background:#0d0905;margin:0 0 12px;box-shadow:0 10px 30px rgba(0,0,0,.45);border:1px solid rgba(233,187,92,.35);font-family:var(--body,Georgia,serif);color:#fbf1dc;user-select:none;container-type:inline-size}
.acv-bg{position:absolute;inset:-4%;background-size:cover;background-position:center;opacity:0;transition:opacity 1.4s ease}
.acv-bg.on{opacity:1}
.acv-bg.kb0{animation:acvKb0 16s ease-in-out infinite alternate}.acv-bg.kb1{animation:acvKb1 16s ease-in-out infinite alternate}.acv-bg.kb2{animation:acvKb2 16s ease-in-out infinite alternate}
@keyframes acvKb0{from{transform:scale(1.02) translate(0,0)}to{transform:scale(1.16) translate(-3%,-2%)}}
@keyframes acvKb1{from{transform:scale(1.15) translate(3%,1%)}to{transform:scale(1.03) translate(-1%,0)}}
@keyframes acvKb2{from{transform:scale(1.05) translate(-2%,2%)}to{transform:scale(1.18) translate(2%,-1%)}}
.acv-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(8,5,2,.55) 0%,rgba(8,5,2,0) 28%,rgba(8,5,2,0) 55%,rgba(8,5,2,.82) 100%)}
.acv.esqon .acv-top,.acv.esqon .acv-sub,.acv.esqon .acv-card,.acv.ideason .acv-top,.acv.ideason .acv-sub{opacity:0!important}
.acv-top{position:absolute;transition:opacity .5s;left:3.5%;right:3.5%;top:3.2%;display:flex;gap:2%;align-items:flex-start;justify-content:space-between;font-size:clamp(9px,1.9cqi,15px)}
.acv-eye{color:#e9bb5c;letter-spacing:.14em;text-transform:uppercase;text-shadow:0 1px 4px #000}
.acv-chip{max-width:58%;background:rgba(12,8,3,.62);border:1px solid rgba(233,187,92,.45);border-radius:999px;padding:.35em .9em;text-align:right;transition:opacity .6s;backdrop-filter:blur(3px)}
.acv-chip b{color:#e9bb5c;margin-right:.4em}
.acv-sub{position:absolute;left:6%;right:6%;bottom:7%;text-align:center;font-size:clamp(12px,3.1cqi,26px);line-height:1.35;text-shadow:0 2px 6px #000,0 0 2px #000;transition:opacity .35s}
.acv-card{position:absolute;left:4%;top:17%;max-width:46%;background:rgba(14,9,4,.78);border:1px solid rgba(233,187,92,.55);border-radius:12px;padding:1.6cqi 2cqi;backdrop-filter:blur(4px);opacity:0;transform:translateY(10px) scale(.97);transition:opacity .6s,transform .6s;font-size:clamp(10px,2.2cqi,18px);line-height:1.35}
.acv-card.on{opacity:1;transform:none}
.acv-card.r{left:auto;right:4%}
.acv-card .t{font-family:var(--display,Georgia);color:#ffe6a8;font-size:1.25em;letter-spacing:.03em;margin-bottom:.25em}
.acv-card .k{color:#e9bb5c;font-size:.75em;letter-spacing:.14em;text-transform:uppercase}
.acv-card.q{max-width:62%;left:50%;transform:translate(-50%,10px);text-align:center;font-style:italic;font-size:clamp(12px,2.9cqi,24px)}
.acv-card.q.on{transform:translate(-50%,0)}
.acv-card.q:before{content:'“';display:block;font-size:2.2em;line-height:.6;color:#e9bb5c;font-style:normal}
.acv-por{display:flex;gap:1em;align-items:center}.acv-por img{width:clamp(44px,11cqi,96px);height:clamp(44px,11cqi,96px);border-radius:50%;object-fit:cover;border:2px solid #e9bb5c;flex:none}
.acv-tl{position:absolute;left:6%;right:6%;top:13.5%;height:12%;opacity:0;transition:opacity .8s;pointer-events:none}.acv-tl.on{opacity:1}
.acv-tl svg{width:100%;height:100%;overflow:visible}
.acv-esq{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,5,2,.72);opacity:0;transition:opacity .7s;pointer-events:none}.acv-esq.on{opacity:1}
.acv-esq ol{margin:0;padding:0 8%;list-style:none;counter-reset:e;font-size:clamp(10px,2.3cqi,19px);max-width:86%}
.acv-esq li{counter-increment:e;display:flex;gap:.7em;align-items:baseline;padding:.32em 0;opacity:.45;transform:translateX(-8px);transition:all .6s}
.acv-esq li:before{content:counter(e);flex:none;width:1.7em;height:1.7em;display:grid;place-items:center;border-radius:50%;border:1px solid #e9bb5c;color:#e9bb5c;font-size:.8em}
.acv-esq li.v{opacity:.8;transform:none}.acv-esq li.c{opacity:1;color:#ffe6a8;transform:none}.acv-esq li.c:before{background:#e9bb5c;color:#1a1206}
.acv-esq h4{font-family:var(--display,Georgia);color:#e9bb5c;letter-spacing:.14em;text-transform:uppercase;font-size:clamp(10px,2cqi,16px);margin:0 0 .6em;text-align:center}
.acv-bar{position:absolute;left:0;bottom:0;height:3px;background:#e9bb5c;width:0;transition:width .3s linear}
.acv{cursor:pointer}
.acv-ctl{position:absolute;left:0;right:0;bottom:0;z-index:4;padding:6% 2.2% 1.6%;background:linear-gradient(to top,rgba(6,4,2,.88),rgba(6,4,2,.55) 55%,transparent);opacity:0;transform:translateY(6px);transition:opacity .25s,transform .25s;pointer-events:none;cursor:default}
.acv.ui .acv-ctl,.acv.held .acv-ctl,.acv.done .acv-ctl{opacity:1;transform:none}.acv.ui .acv-ctl>*,.acv.held .acv-ctl>*,.acv.done .acv-ctl>*{pointer-events:auto}
.acv.idle .acv-ctl,.acv.idle .acv-pz{display:none}
.acv-prog{position:relative;height:16px;cursor:pointer;touch-action:none;margin:0 .4% .35em}
.acv-prog:before{content:'';position:absolute;left:0;right:0;top:6px;height:4px;border-radius:2px;background:rgba(255,236,190,.25)}
.acv-prog-f{position:absolute;left:0;top:6px;height:4px;border-radius:2px;background:#e9bb5c;width:0}
.acv-prog-f:after{content:'';position:absolute;right:-7px;top:-5px;width:14px;height:14px;border-radius:50%;background:#ffe6a8;box-shadow:0 0 0 3px rgba(233,187,92,.35)}
.acv-prog i{position:absolute;top:5px;width:2px;height:6px;background:rgba(10,7,3,.9)}
.acv-row{display:flex;align-items:center;gap:clamp(4px,1cqi,10px);font-size:clamp(11px,1.9cqi,15px)}
.acv-row button{background:rgba(12,8,3,.55);border:1px solid rgba(233,187,92,.45);color:#ffe6a8;border-radius:9px;font:inherit;line-height:1;min-width:2.5em;height:2.4em;padding:0 .6em;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap}
.acv-row button:hover{background:rgba(233,187,92,.22)}
.acv-row .acv-pp{min-width:3em;font-size:1.15em;background:rgba(233,187,92,.25)}
.acv-row .acv-pt{color:#e9d3a0;margin-left:.3em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.acv-row .sp{flex:1}
.acv-row .acv-cine b{font-weight:normal;margin-left:.35em}
.acv-pz{position:absolute;inset:0;z-index:3;display:grid;place-items:center;pointer-events:none;opacity:0;transition:opacity .25s;background:rgba(6,4,2,.35)}
.acv.held .acv-pz{opacity:1}
.acv-pz div{display:grid;place-items:center;gap:.5em;text-align:center;color:#ffe6a8;text-shadow:0 2px 8px #000;font-size:clamp(11px,2.1cqi,17px)}
.acv-pz span,.acv-flash{width:clamp(54px,12cqi,96px);height:clamp(54px,12cqi,96px);border-radius:50%;display:grid;place-items:center;background:rgba(12,8,3,.62);border:2px solid rgba(233,187,92,.8);font-size:clamp(20px,4.6cqi,38px);color:#ffe6a8;padding-left:.12em}
.acv-flash{position:absolute;left:50%;top:50%;z-index:3;transform:translate(-50%,-50%) scale(.8);opacity:0;pointer-events:none;padding-left:0}
.acv-flash.go{animation:acvFl .6s ease-out}
@keyframes acvFl{0%{opacity:.95;transform:translate(-50%,-50%) scale(.8)}100%{opacity:0;transform:translate(-50%,-50%) scale(1.35)}}
.acv-end{position:absolute;left:0;right:0;bottom:27%;z-index:3;display:none;justify-content:center;flex-wrap:wrap;gap:10px;padding:0 4%;cursor:default}
.acv.done .acv-end{display:flex}
.acv-end button{font:inherit;font-size:clamp(12px,2.3cqi,18px);border-radius:999px;padding:.55em 1.2em;cursor:pointer;border:1px solid rgba(233,187,92,.6);background:rgba(12,8,3,.75);color:#ffe6a8}
.acv-end button.pri{background:linear-gradient(#f1cf7a,#d9a644);color:#2a1a05;border:0;box-shadow:0 4px 18px rgba(233,187,92,.35)}
.acv-intro .alt{display:block;margin:.7em auto 0;background:none!important;box-shadow:none!important;color:#ffe6a8!important;text-decoration:underline;font-size:clamp(11px,2cqi,15px)!important;padding:.2em!important}
.acv.ui .acv-sub,.acv.held .acv-sub{bottom:20%}
.acv.cine{position:fixed;z-index:100001;left:50%;top:calc(50% + 20px);transform:translate(-50%,-50%);width:min(calc(100vw - 24px),calc((100dvh - 64px) * 1.7778));height:auto;aspect-ratio:16/9;margin:0;border-radius:10px;box-shadow:0 20px 80px rgba(0,0,0,.8)}
.acv.cine:fullscreen,.acv:fullscreen{transform:none;left:0;top:0;width:100vw;height:100vh;aspect-ratio:auto;border-radius:0;border:0}
.acv-cbg{position:fixed;inset:0;z-index:100000;background:#050302;color:#e9d3a0;font-family:var(--body,Georgia,serif)}
.acv-cbg .hd{position:absolute;left:0;right:0;top:0;height:52px;display:flex;align-items:center;gap:12px;padding:0 14px}
.acv-cbg .hd .tt{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:.95rem}.acv-cbg .hd .tt b{color:#e9bb5c;font-weight:normal;letter-spacing:.1em;text-transform:uppercase;font-size:.75rem;margin-right:.6em}
.acv-cbg .hd button{background:rgba(233,187,92,.12);border:1px solid rgba(233,187,92,.5);color:#ffe6a8;border-radius:999px;padding:.45em 1em;font:inherit;font-size:.9rem;cursor:pointer;white-space:nowrap}
.acv-cbg .kb{position:absolute;left:0;right:0;bottom:6px;text-align:center;font-size:.78rem;color:rgba(233,211,160,.6)}
@media (max-height:520px),(hover:none){.acv-cbg .kb{display:none}}
.acv-cbg .rot{display:none;position:absolute;left:0;right:0;bottom:max(18px,env(safe-area-inset-bottom));text-align:center;font-size:.95rem;color:#e9d3a0;padding:0 20px}
@media (orientation:portrait) and (hover:none){.acv-cbg .rot{display:block}}
@media (max-height:520px){.acv.cine{top:50%;width:min(100vw,calc(100dvh * 1.7778));border-radius:0;border-left:0;border-right:0}.acv-cbg .hd{height:auto;padding:8px;justify-content:flex-end}.acv-cbg .hd .tt{display:none}.acv-cbg .hd button{position:relative;z-index:100002;font-size:0;padding:0;width:40px;height:40px;border-radius:50%}.acv-cbg .hd button:before{content:'✕';font-size:18px}}
@container (max-width:520px){.acv-row .acv-cine b,.acv-row .acv-pt{display:none}.acv-row button{min-width:2.2em;height:2.2em}}
.acv-intro{position:absolute;inset:0;display:grid;place-items:center;text-align:center;padding:6%;background:radial-gradient(ellipse at center,rgba(8,5,2,.35),rgba(8,5,2,.8));transition:opacity .8s}
.acv-intro .t{font-family:var(--display,Georgia);font-size:clamp(16px,4.6cqi,40px);color:#ffe6a8;line-height:1.15;text-shadow:0 2px 10px #000}
.acv-intro .f{font-style:italic;font-size:clamp(11px,2.5cqi,20px);margin-top:.8em;max-width:46em;text-shadow:0 1px 6px #000}
.acv-intro button{margin-top:1.1em;background:linear-gradient(#f1cf7a,#d9a644);color:#2a1a05;border:0;border-radius:999px;padding:.55em 1.4em;font-size:clamp(12px,2.5cqi,19px);font-family:inherit;cursor:pointer;box-shadow:0 4px 18px rgba(233,187,92,.35)}
.acv-intro.off{opacity:0;pointer-events:none}
.acv.full{position:fixed;inset:0;z-index:99999;border-radius:0;margin:0;width:100vw;height:100vh;aspect-ratio:auto;border:0}
.acv:fullscreen{border-radius:0;border:0;width:100vw;height:100vh;aspect-ratio:auto}
.acv-ideas{position:absolute;inset:0;display:grid;place-items:center;background:rgba(8,5,2,.78);opacity:0;transition:opacity .8s;pointer-events:none;padding:5%}.acv-ideas.on{opacity:1}
.acv-ideas ul{list-style:none;margin:0;padding:0;font-size:clamp(11px,2.4cqi,20px);max-width:92%}
.acv-ideas li{margin:.5em 0;padding-left:1.4em;position:relative;opacity:0;transform:translateY(8px);transition:all .7s}.acv-ideas li.v{opacity:1;transform:none}
.acv-ideas li:before{content:'✦';position:absolute;left:0;color:#e9bb5c}
.acv-toggle{display:block;background:none;border:1px solid rgba(233,187,92,.45);color:#e9bb5c;border-radius:999px;padding:.25em .8em;font-size:.82rem;cursor:pointer;margin:0 0 10px}
.acv-hf{position:absolute;inset:0;width:100%;height:100%;border:0;pointer-events:none;z-index:1;background:#0d0906}
.acv-intro{z-index:2}
.acv.hfon .acv-intro{background:linear-gradient(to top,rgba(8,5,2,.55),transparent 45%);align-items:end;padding-bottom:11%}
.acv.hfon .acv-intro .t,.acv.hfon .acv-intro .f,.acv.hfon:not(.hfoff) .acv-bar{display:none}
.acv.hfoff .acv-hf,.acv-hf.p,.acv.pon .acv-hf{display:none}.acv.pon .acv-hf.p{display:block}
@container (max-width:560px){.acv-eye{display:none}.acv-chip{max-width:100%}.acv-card{top:20%;max-width:60%}.acv-card.q{max-width:84%}.acv-sub{bottom:9%}}
`;
    document.head.appendChild(st);
  },

  mount(p, w, n, i) {
    this.css(); this.stop();
    const k = String(i + 1).padStart(2, '0'), did = (ACADEMIA.did && ACADEMIA.did[w.id]) || null, X = (ACADEMIA.amp && ACADEMIA.amp[w.id]) || null;
    const L = w.leccion.length, all = w.leccion.concat((X && X.prof) || []);
    const tg = document.createElement('button'); tg.className = 'acv-toggle'; tg.type = 'button';
    const box = document.createElement('div'); box.className = 'acv';
    const week = 'img/academia/s' + n + '-' + k + '.jpg';
    box.innerHTML = '<div class="acv-bg"></div><div class="acv-bg"></div><div class="acv-shade"></div>' +
      '<div class="acv-tl"><svg viewBox="0 0 1000 100" preserveAspectRatio="none"></svg></div>' +
      '<div class="acv-top"><div class="acv-eye">' + this.tr('Semestre ', 'Semester ') + n + ' · ' + this.tr('Semana ', 'Week ') + (i + 1) + '</div><div class="acv-chip" style="opacity:0"></div></div>' +
      '<div class="acv-card"></div><div class="acv-sub"></div>' +
      '<div class="acv-esq"><div><h4>' + this.tr('Esquema de la lección', 'Lesson outline') + '</h4><ol>' + ((did && did.esquema) || []).map((x) => '<li>' + this.esc(x) + '</li>').join('') + '</ol></div></div>' +
      '<div class="acv-ideas"><div><h4 style="font-family:var(--display,Georgia);color:#e9bb5c;letter-spacing:.14em;text-transform:uppercase;text-align:center;margin:0 0 .5em">' + this.tr('Ideas clave', 'Key ideas') + '</h4><ul>' + ((did && did.ideas) || []).map((x) => '<li>' + this.esc(x) + '</li>').join('') + '</ul></div></div>' +
      '<div class="acv-intro"><div><div class="t">' + this.esc(w.t) + '</div>' + (did && did.frase ? '<div class="f">' + this.esc(did.frase) + '</div>' : '') + '<button type="button" class="go-cine">' + this.tr('▶ Ver en modo cine', '▶ Watch in cinema mode') + '</button><button type="button" class="alt go-here">' + this.tr('o verla aquí', 'or watch it here') + '</button></div></div>' +
      '<div class="acv-bar"></div><div class="acv-pz"><div><span>▶</span>' + this.tr('En pausa · toca para seguir', 'Paused · tap to continue') + '</div></div><div class="acv-flash"></div><div class="acv-end"></div>' +
      '<div class="acv-ctl"><div class="acv-prog" title="' + this.tr('Ir a otro momento', 'Jump to another moment') + '"><div class="acv-prog-f"></div></div><div class="acv-row">' +
      '<button type="button" class="acv-prev" title="' + this.tr('Atrás 10 s (←)', 'Back 10 s (←)') + '">↺10</button><button type="button" class="acv-pp" title="' + this.tr('Pausa / seguir (espacio)', 'Pause / play (space)') + '">▶</button><button type="button" class="acv-next" title="' + this.tr('Adelante 10 s (→)', 'Forward 10 s (→)') + '">10↻</button><span class="acv-pt"></span><span class="sp"></span>' +
      '<button type="button" class="acv-mu" title="' + this.tr('Sonido', 'Sound') + '">🔊</button><button type="button" class="acv-cc" title="' + this.tr('Subtítulos (C)', 'Subtitles (C)') + '">CC</button><button type="button" class="acv-cine" title="' + this.tr('Modo cine (T)', 'Cinema mode (T)') + '">🎬<b>' + this.tr('Cine', 'Cinema') + '</b></button><button type="button" class="acv-fs" title="' + this.tr('Pantalla completa (F)', 'Full screen (F)') + '">⛶</button></div></div>';
    p.insertBefore(box, p.firstChild); p.insertBefore(tg, box);
    const st = this.S = { box, w, n, k, did, L, all, used: new Set(), dates: [], j: -1, s: -1, beats: [], tm: null, t0: 0, bgI: 0, bgUrl: '', sagesSeen: new Set(), cc: true, ideasT: 0 };
    const paint = () => { const v = this.on(); tg.textContent = v ? this.tr('🎬 Modo video: activado (tocar para ocultar)', '🎬 Video mode: on (tap to hide)') : this.tr('🎬 Ver la lección en modo video', '🎬 Watch the lesson in video mode'); box.style.display = v ? '' : 'none'; };
    tg.addEventListener('click', () => { this.set(!this.on()); paint(); }); paint();
    this.setBg(week);
    // la lección compuesta con HyperFrames (academia/video/sN-KK.html), si existe
    const VD = 'academia/video/' + (this.isEN() ? 'en/' : '');
    this.hfList().then((l) => {
      if (this.S !== st || !l.includes('s' + n + '-' + k)) return;
      const f = document.createElement('iframe'); f.className = 'acv-hf'; f.tabIndex = -1; f.title = w.t; f.setAttribute('aria-hidden', 'true');
      f.src = VD + 's' + n + '-' + k + '.html?v=' + (ACADEMIA.videoV || 1);
      box.insertBefore(f, box.querySelector('.acv-intro')); st.hf = f; box.classList.add('hfon');
      // la profundización, con su propia composición (academia/video/sN-KK-p.html)
      if (!l.includes('s' + n + '-' + k + '-p')) return;
      const g = f.cloneNode(); g.classList.add('p'); g.src = VD + 's' + n + '-' + k + '-p.html?v=' + (ACADEMIA.videoV || 1);
      box.insertBefore(g, box.querySelector('.acv-intro')); st.hfp = g;
    });
    const start = () => { const c = this.ctl(); if (c) c.toggle(); else { const b = p.querySelector('.ac-play'); if (b) b.click(); } };
    box.querySelector('.go-cine').addEventListener('click', (ev) => { ev.stopPropagation(); this.cine(true); start(); });
    box.querySelector('.go-here').addEventListener('click', (ev) => { ev.stopPropagation(); start(); });
    // tocar la imagen: pausa o sigue ahí mismo (como en cualquier reproductor)
    box.addEventListener('click', (ev) => {
      if (ev.target.closest('button,.acv-prog,.acv-row,.acv-end')) return;
      const c = this.ctl(); if (!c) return;
      if (st.box.classList.contains('done')) return this.ui();
      const was = Academia.playing; c.toggle(); this.flash(was ? '❚❚' : '▶'); this.ui();
    });
    box.addEventListener('pointermove', (ev) => { if (ev.pointerType === 'mouse') this.ui(); });
    box.addEventListener('mouseenter', () => { st.hover = true; }); box.addEventListener('mouseleave', () => { st.hover = false; box.classList.remove('ui'); });
    box.querySelector('.acv-pp').addEventListener('click', () => { const c = this.ctl(); if (c) { c.toggle(); this.ui(); } });
    box.querySelector('.acv-prev').addEventListener('click', () => { const c = this.ctl(); if (c) { c.skip(-10); this.ui(); } });
    box.querySelector('.acv-next').addEventListener('click', () => { const c = this.ctl(); if (c) { c.skip(10); this.ui(); } });
    box.querySelector('.acv-mu').addEventListener('click', () => { const b = p.querySelector('.ac-mute'); if (b) b.click(); this.ui(); });
    box.querySelector('.acv-cine').addEventListener('click', () => this.cine(!box.classList.contains('cine')));
    const prog = box.querySelector('.acv-prog');
    const seekAt = (ev) => {
      const c = this.ctl(); if (!c) return; const r = prog.getBoundingClientRect(), x = Math.max(0, Math.min(0.999, (ev.clientX - r.left) / r.width));
      const prof = c.cur >= 0 ? c.end > c.L : st.done === 'prof', from = prof ? c.L : 0, cnt = prof ? c.n - c.L : c.L, f = x * cnt, jj = from + Math.floor(f);
      c.jump(jj, f - Math.floor(f)); this.ui();
    };
    prog.addEventListener('click', (ev) => { ev.stopPropagation(); seekAt(ev); });
    box.querySelector('.acv-cc').addEventListener('click', () => { this.ui(); st.cc = !st.cc; box.querySelector('.acv-cc').style.opacity = st.cc ? 1 : 0.5; box.querySelector('.acv-sub').style.display = st.cc ? '' : 'none'; [0, 1].forEach((x) => { const W = this.hfW(x); if (W && W.__acCC) W.__acCC(st.cc); }); });
    box.querySelector('.acv-fs').addEventListener('click', () => this.full());
    this.times();
    // el párrafo que suena lo marca la lección con la clase «now»
    const loop = () => { if (!box.isConnected) return this.stop(); this.tick(p); st.raf = requestAnimationFrame(loop); };
    st.raf = requestAnimationFrame(loop);
  },
  isEN() { return document.documentElement.lang === 'en'; },
  ctl() { const c = typeof Academia !== 'undefined' && Academia.ctl; return c && this.S && c.id === this.S.w.id ? c : null; },
  // los mandos aparecen al mover el ratón o tocar, y se esconden solos mientras suena
  ui() { const st = this.S; if (!st) return; st.box.classList.add('ui'); clearTimeout(st.uiT); st.uiT = setTimeout(() => { if (this.S === st) st.box.classList.remove('ui'); }, 2800); },
  flash(t) { const f = this.S && this.S.box.querySelector('.acv-flash'); if (!f) return; f.textContent = t; f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); },
  // modo cine: la pantalla de la lección ocupa la vista, con fondo oscuro; Esc o ✕ para salir
  cine(on) {
    const st = this.S; if (!st) return; const box = st.box;
    if (!on) {
      if (document.fullscreenElement === box) { try { document.exitFullscreen(); } catch (e) { /* nada */ } }
      box.classList.remove('cine'); if (st.cbg) st.cbg.remove(); if (st.ph) st.ph.remove(); st.cbg = st.ph = null; return;
    }
    if (box.classList.contains('cine')) return;
    const ph = document.createElement('div'); ph.style.height = box.offsetHeight + 'px'; ph.style.marginBottom = '12px'; box.before(ph); st.ph = ph;
    const bg = document.createElement('div'); bg.className = 'acv-cbg';
    bg.innerHTML = '<div class="hd"><div class="tt"><b>' + this.tr('Semestre ', 'Semester ') + st.n + ' · ' + this.tr('Semana ', 'Week ') + (+st.k) + '</b>' + this.esc(st.w.t) + '</div><button type="button">✕ ' + this.tr('Salir del modo cine', 'Exit cinema mode') + '</button></div>' +
      '<div class="rot">🔄 ' + this.tr('Gira el teléfono para ver la lección en grande', 'Turn your phone sideways to watch it bigger') + '</div>' +
      '<div class="kb">' + this.tr('Espacio: pausa · ← →: 10 segundos · C: subtítulos · F: pantalla completa · Esc: salir', 'Space: pause · ← →: 10 seconds · C: subtitles · F: full screen · Esc: exit') + '</div>';
    bg.querySelector('button').addEventListener('click', () => this.cine(false));
    bg.addEventListener('click', (ev) => { if (ev.target === bg) this.cine(false); });
    (box.closest('#ac') || document.body).appendChild(bg); st.cbg = bg; box.classList.add('cine'); this.ui();
    // en el teléfono en vertical: pantalla completa y, si se puede, apaisado
    if (matchMedia('(hover:none)').matches && innerHeight > innerWidth && box.requestFullscreen) {
      // si el teléfono no deja girar la pantalla, mejor el modo cine normal con el aviso de girar
      const back = () => { if (document.fullscreenElement === box) document.exitFullscreen().catch(() => {}); };
      box.requestFullscreen().then(() => { try { screen.orientation.lock('landscape').catch(back); } catch (e) { back(); } }).catch(() => {});
    }
  },
  keys(ev) {
    const st = this.S; if (!st || !st.box.isConnected || st.box.style.display === 'none') return;
    const cine = st.box.classList.contains('cine') || document.fullscreenElement === st.box;
    if (!cine && !st.hover) return;
    const t = ev.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    const c = this.ctl(), k = ev.key; let ok = true;
    if (k === ' ' || k === 'k' || k === 'K') { if (c) { const was = Academia.playing; c.toggle(); this.flash(was ? '❚❚' : '▶'); } }
    else if (k === 'ArrowLeft' || k === 'j' || k === 'J') { if (c) c.skip(-10); }
    else if (k === 'ArrowRight' || k === 'l' || k === 'L') { if (c) c.skip(10); }
    else if (k === 'f' || k === 'F') this.full();
    else if (k === 'c' || k === 'C') st.box.querySelector('.acv-cc').click();
    else if (k === 't' || k === 'T') this.cine(!st.box.classList.contains('cine'));
    else if (k === 'Escape' && st.box.classList.contains('cine') && !document.fullscreenElement) this.cine(false);
    else ok = false;
    if (ok) { ev.preventDefault(); ev.stopPropagation(); this.ui(); }
  },
  // al terminar: volver a ver, seguir con la profundización o pasar a la lectura
  endBtns(kind) {
    const st = this.S, e = st.box.querySelector('.acv-end'); if (st.endK === kind) return; st.endK = kind; const c = this.ctl();
    const B = [];
    if (kind === 'lec') { if (c && c.hasProf) B.push(['pri', this.tr('📚 Seguir con la profundización ›', '📚 Continue: going deeper ›'), () => c.prof()]); B.push(['', this.tr('↺ Ver de nuevo', '↺ Watch again'), () => c.jump(0)]); }
    else { B.push(['pri', this.tr('Siguiente paso: la lectura ›', 'Next step: the reading ›'), () => { this.cine(false); const b = st.box.parentNode && st.box.parentNode.querySelector('.ac-tolect'); if (b) b.click(); }]); B.push(['', this.tr('↺ Ver de nuevo la profundización', '↺ Watch going deeper again'), () => c && c.jump(c.L)]); }
    e.innerHTML = ''; B.forEach(([cl, t, f]) => { const b = document.createElement('button'); b.type = 'button'; b.className = cl; b.textContent = t; b.addEventListener('click', (ev) => { ev.stopPropagation(); f(); }); e.appendChild(b); });
  },
  // estado de los mandos, en cada cuadro
  chrome(j) {
    const st = this.S, A = Academia, c = this.ctl(), box = st.box;
    const io = box.querySelector('.acv-intro'); box.classList.toggle('idle', !!io && !io.classList.contains('off'));
    const held = j >= 0 && !!A.held && !A.playing; box.classList.toggle('held', held);
    const done = j < 0 && !!st.done; box.classList.toggle('done', done); if (done) this.endBtns(st.done); else st.endK = null;
    // con los mandos a la vista, el subtítulo del video sube para no quedar tapado
    const up = box.classList.contains('ui') || held || done; if (st.lift !== up) { st.lift = up; [st.hf, st.hfp].forEach((f) => { try { const d = f && f.contentDocument; if (!d || !d.head) return; if (!d.getElementById('acui')) { const y = d.createElement('style'); y.id = 'acui'; y.textContent = '.subt{transition:padding .25s}html.acui .subt{padding-bottom:250px}'; d.head.appendChild(y); } d.documentElement.classList.toggle('acui', up); } catch (e) { st.lift = null; } }); }
    const pp = box.querySelector('.acv-pp'), ic = A.playing ? '❚❚' : '▶'; if (pp.textContent !== ic) pp.textContent = ic;
    const mu = box.querySelector('.acv-mu'), mi = A.muted ? '🔇' : '🔊'; if (mu.textContent !== mi) mu.textContent = mi;
    const pt = box.querySelector('.acv-pt'); let lbl = '';
    if (c && j >= 0) lbl = j < st.L ? this.tr('Parte ', 'Part ') + (j + 1) + this.tr(' de ', ' of ') + st.L : this.tr('Profundización · ', 'Going deeper · ') + (j - st.L + 1) + '/' + (st.all.length - st.L);
    if (pt.textContent !== lbl) pt.textContent = lbl;
    const prog = box.querySelector('.acv-prog'), prof = c && c.cur >= 0 ? c.end > c.L : st.done === 'prof', cnt = prof ? st.all.length - st.L : st.L;
    if (prog.dataset.k !== String(cnt)) { prog.dataset.k = cnt; prog.querySelectorAll('i').forEach((x) => x.remove()); for (let x = 1; x < cnt; x++) { const t = document.createElement('i'); t.style.left = ((x / cnt) * 100).toFixed(2) + '%'; prog.appendChild(t); } }
  },
  hfList() { return this._hl || (this._hl = fetch('academia/video/' + (this.isEN() ? 'en/' : '') + 'lista.json?v=' + (ACADEMIA.videoV || 1)).then((r) => (r.ok ? r.json() : [])).catch(() => [])); },
  hfW(p) { const f = this.S && (p ? this.S.hfp : this.S.hf); let W = null; try { W = f && f.contentWindow; } catch (e) { /* nada */ } return W && W.__acSeek ? W : null; },
  hfSeek(t, p) { const W = this.hfW(p); if (W) { const c = p ? 'hfpCC' : 'hfCC'; if (this.S[c] !== this.S.cc && W.__acCC) { this.S[c] = this.S.cc; W.__acCC(this.S.cc); } W.__acSeek(t < 0 ? W.__acInfo.end - 0.05 : t); } },
  stop() { const st = this.S; if (st) { try { this.cine(false); } catch (e) { /* nada */ } } if (st && st.raf) cancelAnimationFrame(st.raf); if (st && st.box && st.box.classList.contains('full')) st.box.classList.remove('full'); this.S = null; },
  full() {
    const b = this.S && this.S.box; if (!b) return;
    if (document.fullscreenElement) return document.exitFullscreen();
    if (b.classList.contains('full')) return b.classList.remove('full');
    if (b.requestFullscreen) b.requestFullscreen().catch(() => b.classList.add('full')); else b.classList.add('full');
  },
  setBg(url) {
    const st = this.S; if (!st || st.bgUrl === url) return; st.bgUrl = url;
    const ls = st.box.querySelectorAll('.acv-bg'), nx = ls[st.bgI = 1 - st.bgI], old = ls[1 - st.bgI];
    const im = new Image(); im.onload = () => { nx.style.backgroundImage = 'url("' + url + '")'; nx.className = 'acv-bg on kb' + Math.floor(Math.random() * 3); old.classList.remove('on'); };
    im.onerror = () => { if (/\/esc-/.test(url)) { st.bgUrl = ''; this.setBg(url.replace('/esc-', '/p-')); } };
    im.src = url;
  },
  card(html, cls) {
    const c = this.S.box.querySelector('.acv-card'); c.classList.remove('on');
    clearTimeout(this.S.cardT);
    this.S.cardT = setTimeout(() => { c.className = 'acv-card ' + (cls || ''); c.innerHTML = html; requestAnimationFrame(() => c.classList.add('on')); }, 260);
  },
  hideCard() { const c = this.S && this.S.box.querySelector('.acv-card'); if (c) c.classList.remove('on'); },

  // ------------------------------------------------------------ cada cuadro
  tick(p) {
    const st = this.S, A = typeof Academia !== 'undefined' ? Academia : null; if (!st || !A) return;
    const now = p.querySelector('.ac-text p.now'), j = now ? +now.dataset.j : -1, playing = !!A.playing;
    const intro = st.box.querySelector('.acv-intro');
    if (j < 0) {
      if (st.j >= 0) st.done = st.j >= st.all.length - 1 ? 'prof' : st.j >= st.L - 1 && st.j < st.L ? 'lec' : null;
      this.chrome(j);
      // al terminar la lección: las ideas clave, una por una
      const pend = st.hfp && st.j >= st.L; // terminó (o se detuvo) la profundización con video: su composición cierra sola
      if (pend) { st.box.classList.add('pon'); st.box.classList.remove('hfoff'); this.hfSeek(st.j >= st.all.length - 1 ? -1 : 1.8, 1); return; }
      if (st.j >= 0 && st.j >= st.L - 1 && !st.ideasT && st.did && st.did.ideas) { st.ideasT = performance.now(); this.hideCard(); st.box.querySelector('.acv-sub').textContent = ''; st.box.querySelector('.acv-ideas').classList.add('on'); st.box.classList.add('ideason'); }
      if (st.ideasT) { const lis = st.box.querySelectorAll('.acv-ideas li'), el = (performance.now() - st.ideasT) / 1000; lis.forEach((li, x) => li.classList.toggle('v', el > 0.6 + x * 2.2)); }
      else intro.classList.toggle('off', !!st.done);
      if (st.j >= 0 && st.j >= st.L - 1) st.hfEnd = 1;
      if (st.hf) { st.box.classList.remove('hfoff', 'pon'); this.hfSeek(st.hfEnd ? -1 : 1.8); }
      st.j = j; return;
    }
    st.done = null; this.chrome(j);
    intro.classList.add('off'); if (st.ideasT) { st.ideasT = 0; st.box.querySelector('.acv-ideas').classList.remove('on'); st.box.classList.remove('ideason'); }
    if (j !== st.j) this.part(j);
    // en qué frase va la voz
    const a = A.a, T = this.T || {}, key = j < st.L ? 's' + st.n + '-' + st.k + '-' + (j + 1) : 'amp/' + st.w.id + '-' + (j - st.L + 1);
    let t, D;
    const mp3 = a && a.src && /\.mp3/.test(a.src) && (playing || A.held || a.currentTime > 0);
    if (mp3) { t = a.currentTime; D = (T[key] && T[key].d) || a.duration || 0; } else { if (playing && !st.paused) { st.el = (st.el || 0) + Math.min(0.1, (performance.now() - (st.last || performance.now())) / 1000); } st.last = performance.now(); st.paused = !playing; t = st.el || 0; D = st.chars / 14.5; }
    if (!mp3) st.last = performance.now();
    const tt = mp3 && T[key] && T[key].t && T[key].t.length === st.beats.length ? T[key].t : st.est(D);
    let s = 0; for (let x = 0; x < tt.length; x++) if (t >= tt[x] - 0.15) s = x;
    if (s !== st.s) this.beat(s);
    st.hfEnd = 0;
    if (st.hf) {
      const P = j >= st.L && !!st.hfp; st.box.classList.toggle('pon', P); st.box.classList.toggle('hfoff', j >= st.L && !P);
      const W = this.hfW(P); if (W && (P || j < st.L)) { const x = P ? j - st.L : j; this.hfSeek(W.__acInfo.lead + (W.__acInfo.off[x] || 0) + t, P); }
    }
    const from = j < st.L ? 0 : st.L, cnt = j < st.L ? st.L : st.all.length - st.L, pc = (((j - from + (D ? Math.min(1, t / D) : 0)) / cnt) * 100).toFixed(2) + '%';
    st.box.querySelector('.acv-bar').style.width = pc; st.box.querySelector('.acv-prog-f').style.width = pc;
    // el esquema se muestra al empezar cada parte de la lección, unos segundos
    const eq = !!(j < st.L && st.esqUntil && t < st.esqUntil && st.s === 0 && st.did && st.did.esquema);
    st.box.querySelector('.acv-esq').classList.toggle('on', eq); st.box.classList.toggle('esqon', eq);
  },
  part(j) {
    const st = this.S; st.j = j; st.s = -1; st.el = 0; st.last = performance.now();
    const text = st.all[j] || ''; st.beats = this.plan(text, st.did, st.used); st.chars = text.length;
    const lens = st.beats.map((b) => b.f.length), tot = lens.reduce((a, b) => a + b, 0) || 1;
    st.est = (D) => { let acc = 0; return lens.map((l) => { const v = (acc / tot) * D; acc += l; return v; }); };
    // capítulo del esquema que corresponde a esta parte
    const E = (st.did && st.did.esquema) || [], chip = st.box.querySelector('.acv-chip');
    if (E.length && j < st.L) {
      const e = Math.min(E.length - 1, Math.floor((j / st.L) * E.length)), prev = st.esq;
      st.esq = e; chip.innerHTML = '<b>' + (e + 1) + '/' + E.length + '</b>' + this.esc(E[e]); chip.style.opacity = 1;
      st.box.querySelectorAll('.acv-esq li').forEach((li, x) => { li.className = x < e ? 'v' : x === e ? 'c' : ''; });
      st.esqUntil = prev !== e ? 3.2 : 0;
    } else if (j >= st.L) { chip.innerHTML = '<b>📚</b>' + this.tr('Profundización', 'Going deeper'); chip.style.opacity = 1; st.esqUntil = 0; }
    // fondo: la imagen de la semana al empezar; luego, el pensador del que se habla
    if (j === 0) this.setBg('img/academia/s' + st.n + '-' + st.k + '.jpg');
  },
  beat(s) {
    const st = this.S; st.s = s; const b = st.beats[s]; if (!b) return;
    const sub = st.box.querySelector('.acv-sub'); sub.style.opacity = 0;
    setTimeout(() => { if (this.S === st) { sub.textContent = b.f.trim(); sub.style.opacity = 1; } }, 180);
    if (b.sage) this.setBg('img/esc-' + b.sage.id + '.jpg');
    else if (s > 0 && s % 4 === 0) this.setBg(['img/academia/s' + st.n + '-' + st.k + '.jpg', 'img/academia/sem-' + st.n + '.jpg'][(s / 4) % 2]);
    if (b.date) this.addDate(b.date);
    if (b.quote || (b.term && !(b.sage && !st.sagesSeen.has(b.sage.id)))) st.cardSage = null;
    if (b.quote) this.card('<div>' + this.esc(b.quote) + '</div>' + (b.sage ? '<div class="k" style="margin-top:.6em">' + this.esc(b.sage.short || b.sage.name) + '</div>' : ''), 'q');
    else if (b.sage && !st.sagesSeen.has(b.sage.id)) { st.sagesSeen.add(b.sage.id); st.cardSage = b.sage.id; this.card('<div class="acv-por"><img src="img/p-' + b.sage.id + '.jpg" alt=""><div><div class="t">' + this.esc(b.sage.name) + '</div><div class="k">' + this.esc(b.sage.dates || '') + '</div>' + (b.sage.epithet ? '<div style="font-style:italic;margin-top:.2em">' + this.esc(b.sage.epithet) + '</div>' : '') + '</div></div>'); }
    else if (b.term) this.card('<div class="k">' + this.tr('Glosario', 'Glossary') + '</div><div class="t">' + this.esc(b.term[0]) + '</div><div>' + this.esc(b.term[1]) + '</div>', 'r');
    else if (s % 3 === 0 || (b.sage && st.cardSage && st.cardSage !== b.sage.id)) this.hideCard();
  },
  // línea de tiempo: cada fecha nombrada queda marcada, ordenada
  yr(d) {
    const m = String(d).match(/\d{3,4}/), ac = /a\. ?C\./.test(d);
    if (m) return ac ? -m[0] : +m[0];
    const r = String(d).match(/siglo ([IVXL]+)/i); if (!r) return null;
    const v = r[1].toUpperCase().split('').reduce((acc, c, i, arr) => { const val = { I: 1, V: 5, X: 10, L: 50 }[c], nx = { I: 1, V: 5, X: 10, L: 50 }[arr[i + 1]] || 0; return acc + (val < nx ? -val : val); }, 0);
    return ac ? -(v * 100 - 50) : v * 100 - 50;
  },
  addDate(d) {
    const st = this.S, y = this.yr(d); if (y === null || st.dates.some((x) => x.y === y)) return;
    st.dates.push({ y, d }); if (st.dates.length > 7) st.dates.shift();
    const D = st.dates.slice().sort((a, b) => a.y - b.y), lo = D[0].y, hi = D[D.length - 1].y, span = Math.max(1, hi - lo);
    const svg = st.box.querySelector('.acv-tl svg');
    svg.innerHTML = '<line x1="0" y1="60" x2="1000" y2="60" stroke="#e9bb5c" stroke-opacity=".6" stroke-width="2"/>' + D.map((x) => {
      const px = D.length === 1 ? 500 : 40 + ((x.y - lo) / span) * 920, isNew = x.y === y;
      return '<g><circle cx="' + px + '" cy="60" r="' + (isNew ? 9 : 6) + '" fill="' + (isNew ? '#ffe6a8' : '#e9bb5c') + '"/><text x="' + px + '" y="' + (isNew ? 34 : 40) + '" text-anchor="middle" fill="' + (isNew ? '#ffe6a8' : '#e9d3a0') + '" font-size="' + (isNew ? 26 : 20) + '" style="paint-order:stroke;stroke:#000;stroke-width:4px">' + this.esc(x.d) + '</text></g>';
    }).join('');
    const tl = st.box.querySelector('.acv-tl'); tl.classList.add('on'); clearTimeout(st.tlT); st.tlT = setTimeout(() => tl.classList.remove('on'), 6500);
  },
};
// la lección de cada semana estrena su pantalla de video arriba del texto
if (typeof Academia !== 'undefined') {
  const tl0 = Academia.t_lec;
  Academia.t_lec = function (p, w, n, i) { const r = tl0.call(this, p, w, n, i); try { AcVideo.mount(p, w, n, i); } catch (e) { /* el texto sigue disponible */ } return r; };
  document.addEventListener('fullscreenchange', () => { /* el botón ⛶ alterna */ });
  addEventListener('keydown', (ev) => AcVideo.keys(ev), true);
  const cl0 = Academia.close; if (cl0) Academia.close = function (...a) { try { AcVideo.cine(false); } catch (e) { /* nada */ } return cl0.apply(this, a); };
}
if (location.hash === '#debug') { window.__acvideo = AcVideo; window.__acad = typeof Academia !== 'undefined' ? Academia : null; }

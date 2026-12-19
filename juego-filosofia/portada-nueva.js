/*! Odisea de la Razón · portada ordenada y cuenta junto al idioma. © Filosofía para Seres Humanos. */
// Reordena la portada sin quitar nada: arriba el idioma y la cuenta; luego Jugar y el curso; «Hoy» en una
// fila que se desliza; los mundos destacados; y todo lo demás en mosaicos por tema. Lo del perfil (avatar,
// victorias, logros, escuelas, códice, cuaderno, salón de la fama, jugar en línea) pasa a «Mi cuenta».
// Mueve los mismos botones del juego (no los copia), así que todo sigue funcionando igual.
(function () {
  'use strict';
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = function (es, en) { return EN ? en : es; };
  var $ = function (id) { return document.getElementById(id); };
  var GRUPOS = {
    hoy: ['t-dd', 't-mis', 'sem-card', 'fr-dia', 'lib-card', 'bv-card'],
    juega: ['b-oracle', 'b-reto', 'b-mis', 't-oeste', 'tp-tcard', 'b-versus', 't-rc', 'b-sala', 'b-aula'],
    explora: ['b-tiempo', 'b-frases', 'b-falacias', 'b-cosmos', 'mu-tcard', 'bj-tcard', 'dc-tcard', 'b-qd', 'b-travel'],
    pie: ['b-install', 'b-howto', 'b-settings', 'b-fs', 'b-lang', 'b-new'],
    perfil: ['b-avatar', 'b-vic', 'b-logros', 'b-escuelas', 'b-codex', 'b-cuaderno', 'b-fame', 'b-online'],
  };
  var SALTA = { 'b-login': 1, 'b-more': 1, 't-extra-b': 1 };
  var CSS = ''
    + '#title .title-panel{padding-top:54px}'
    + '#pn-top{position:absolute;top:8px;right:8px;left:8px;display:flex;justify-content:flex-end;gap:8px;z-index:5}'
    + '#pn-top .lang-pill{position:static}'
    + '#pn-acc{display:inline-flex;align-items:center;gap:6px;max-width:60vw;padding:5px 12px;border:1px solid var(--gold,#d6a84a);border-radius:999px;background:rgba(20,16,10,.6);color:var(--gold-bright,#ffd98a);font-family:var(--display,Georgia);font-size:.78rem;letter-spacing:.06em;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '#pn-acc i{font-style:normal;font-size:.95rem}'
    + '#pn-hero{display:flex;flex-direction:column;align-items:center;width:100%;order:5}'
    + '.pn-sec{order:20;width:min(560px,100%);margin:22px auto 0;text-align:left}'
    + '.pn-sec>h3{margin:0 4px 8px;font-family:var(--display,Georgia);font-weight:normal;font-size:.78rem;letter-spacing:.22em;text-transform:uppercase;color:var(--gold,#d6a84a)}'
    + '#pn-hoy .pn-row{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 2px 8px;scrollbar-width:thin}'
    + '#pn-hoy .pn-row>*{flex:0 0 min(270px,78vw);scroll-snap-align:start;margin:0!important;width:auto!important;max-width:none!important;box-sizing:border-box;align-self:stretch;max-height:150px;overflow:hidden}'
    + '.pn-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}'
    + '@media (min-width:720px){.pn-grid{grid-template-columns:repeat(3,1fr)}.pn-sec{width:min(640px,100%)}#pn-hoy .pn-row>*{flex-basis:300px}}'
    + '.pn-grid>*{position:relative;display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:center!important;text-align:center!important;gap:3px!important;box-sizing:border-box;width:auto!important;min-width:0!important;max-width:none!important;min-height:104px;margin:0!important;padding:12px 8px!important;border:1px solid rgba(214,168,74,.32)!important;border-radius:16px!important;background:linear-gradient(160deg,rgba(48,36,18,.85),rgba(16,13,10,.9))!important;box-shadow:none!important;color:var(--parchment,#efe3c6)!important;font:inherit;cursor:pointer;overflow:hidden;animation:none!important}'
    + '.pn-grid>*:hover{border-color:var(--gold,#d6a84a)!important;transform:translateY(-1px)}'
    + '.pn-grid>* *{text-align:center!important}'
    + '.pn-grid>* svg,.pn-grid>* img:not(.pn-keep){max-width:34px!important;max-height:34px!important;position:static!important;opacity:1!important}'
    + '.pn-grid>* b,.pn-grid>* .pn-ico{font-size:1.5rem!important;line-height:1!important}'
    + '.pn-grid>* strong,.pn-grid>* span{font-family:var(--display,Georgia)!important;font-size:.86rem!important;letter-spacing:.03em!important;color:var(--gold-bright,#ffd98a)!important;font-weight:normal!important}'
    + '.pn-grid>* small{display:-webkit-box!important;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:normal!important;font-family:var(--body,Georgia)!important;font-size:.7rem!important;letter-spacing:0!important;text-transform:none!important;color:var(--parchment-dim,#cbbd9c)!important}'
    + '.pn-grid>* div{display:flex!important;flex-direction:column!important;align-items:center!important;gap:2px!important;background:none!important;padding:0!important;margin:0!important}'
    + '#pn-pie .pn-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}'
    + '#pn-pie .pn-chips>*{display:inline-flex!important;align-items:center!important;gap:6px!important;width:auto!important;min-width:0!important;max-width:none!important;margin:0!important;padding:8px 14px!important;border-radius:999px!important;border:1px solid rgba(214,168,74,.35)!important;background:rgba(20,16,10,.6)!important;box-shadow:none!important;color:var(--parchment,#efe3c6)!important;font-family:var(--display,Georgia)!important;font-size:.78rem!important;letter-spacing:.06em!important;text-transform:none!important;text-decoration:none!important;min-height:0!important;animation:none!important}'
    + '#pn-pie .pn-chips>* small,#pn-pie .pn-chips>* svg,#pn-pie .pn-chips>* img{display:none!important}'
    + '#pn-pie .pn-chips>* div{display:inline!important;background:none!important;padding:0!important}'
    + '#pn-pie .pn-chips>* strong,#pn-pie .pn-chips>* span{font:inherit!important;color:inherit!important}'
    + '.pn-grid>[hidden],.pn-row>[hidden],.pn-chips>[hidden]{display:none!important}'
    + '#pn-perfil{width:100%;margin:6px 0 16px}#pn-perfil h3{margin:0 0 8px;font-family:var(--display,Georgia);font-weight:normal;font-size:.8rem;letter-spacing:.2em;text-transform:uppercase;color:var(--gold,#d6a84a);text-align:center}'
    + '#pn-perfil .pn-grid{grid-template-columns:repeat(2,1fr)}@media (min-width:720px){#pn-perfil .pn-grid{grid-template-columns:repeat(3,1fr)}}'
    + '#pn-perfil .pn-grid>*{min-height:88px}'
    + '#pn-perfil .on-sw i{display:none!important}'
    + '.pn-grid>.mini-b{font-family:var(--display,Georgia)!important;font-size:.86rem!important;letter-spacing:.03em!important;text-transform:none!important;color:var(--gold-bright,#ffd98a)!important}'
    + '#b-logros::before{content:"🏆"}#b-codex::before{content:"📚"}#b-cuaderno::before{content:"🗺️"}#b-fame::before{content:"⭐"}'
    + '.pn-grid>#b-logros::before,.pn-grid>#b-codex::before,.pn-grid>#b-cuaderno::before,.pn-grid>#b-fame::before{display:block;font-size:1.5rem;line-height:1;margin-bottom:4px}'
    + '#t-more #b-logros::before,#t-more #b-codex::before,#t-more #b-cuaderno::before,#t-more #b-fame::before{content:none}'
    + '.pn-vacio{display:none!important}';
  function sec(id, titulo, cls, donde) {
    var s = $(id); if (s) return s.querySelector('.' + cls);
    s = document.createElement('div'); s.id = id; s.className = 'pn-sec';
    if (titulo) { var h = document.createElement('h3'); h.textContent = titulo; s.appendChild(h); }
    var c = document.createElement('div'); c.className = cls; s.appendChild(c); donde.appendChild(s); return c;
  }
  function mover(ids, caja) { ids.forEach(function (i) { var e = $(i); if (e && e.parentNode !== caja) caja.appendChild(e); }); }
  function cuentaOn() { var l = $('b-login'); return !!l && !l.hidden; }
  function acc() {
    var top = $('pn-top'), l = $('b-login'), b = $('pn-acc');
    if (!top) return;
    if (!b) { b = document.createElement('button'); b.id = 'pn-acc'; b.type = 'button'; b.addEventListener('click', function () { var x = $('b-login'); if (x) x.click(); }); top.appendChild(b); }
    b.hidden = !cuentaOn();
    var txt = l ? l.textContent : '';
    var m = /·\s*(.+)$/.exec(txt);
    var nom = m ? m[1].trim() : T('Entrar', 'Sign in'); if (b.getAttribute('data-n') !== nom) { b.setAttribute('data-n', nom); b.innerHTML = '<i>👤</i>'; var s = document.createElement('span'); s.textContent = nom; b.appendChild(s); }
    b.setAttribute('aria-label', m ? T('Mi cuenta', 'My account') : T('Crear cuenta o entrar', 'Create account or sign in'));
  }
  function ordenar() {
    var panel = document.querySelector('#title .title-panel'), play = $('b-play');
    if (!panel || !play) return;
    if (!$('pn-css')) { var st = document.createElement('style'); st.id = 'pn-css'; st.textContent = CSS; document.head.appendChild(st); }
    // arriba: idioma y cuenta
    var top = $('pn-top'); if (!top) { top = document.createElement('div'); top.id = 'pn-top'; panel.insertBefore(top, panel.firstChild); }
    var lp = $('b-lang2'); if (lp && lp.parentNode !== top) top.insertBefore(lp, top.firstChild);
    acc();
    // Jugar y Continuar en su propio bloque (así nada más se cuelga detrás de Jugar)
    var hero = $('pn-hero'); if (!hero) { hero = document.createElement('div'); hero.id = 'pn-hero'; play.parentNode.insertBefore(hero, play); }
    var cont = $('b-continue'); if (cont && cont.parentNode !== hero) hero.appendChild(cont);
    if (play.parentNode !== hero) hero.appendChild(play);
    // tras Jugar, siempre en este orden: el curso, Compartir e Instalar (el mismo que usan sus propios módulos, así nada salta)
    var prev = play; ['ac-hero', 'b-share', 'inst-card'].forEach(function (id) { var el = $(id); if (!el) return; el.style.order = ''; if (prev.nextElementSibling !== el) prev.after(el); prev = el; });
    // secciones
    var hoy = sec('pn-hoy', T('Hoy', 'Today'), 'pn-row', panel); mover(GRUPOS.hoy, hoy);
    var dest = $('t-dest'); if (dest && dest.parentNode !== panel) panel.appendChild(dest); if (dest) dest.style.order = '21';
    if ($('pn-hoy')) $('pn-hoy').style.order = '20';
    var bus = $('bus-title'); if (bus) { if (bus.parentNode !== panel) panel.appendChild(bus); bus.style.order = '22'; bus.style.width = 'min(560px,100%)'; bus.style.margin = '18px auto 0'; }
    var jg = sec('pn-juega', T('Juega', 'Play'), 'pn-grid', panel); mover(GRUPOS.juega, jg); $('pn-juega').style.order = '23';
    var ex = sec('pn-explora', T('Explora', 'Explore'), 'pn-grid', panel); mover(GRUPOS.explora, ex); $('pn-explora').style.order = '24';
    // lo del perfil: en «Mi cuenta» si hay cuentas; si no, en la portada
    var pf;
    var ct = document.querySelector('#cuenta .settings');
    if (cuentaOn() && ct) {
      var box = $('pn-perfil');
      if (!box) { box = document.createElement('div'); box.id = 'pn-perfil'; var h = document.createElement('h3'); h.textContent = T('Tu perfil', 'Your profile'); box.appendChild(h); var g = document.createElement('div'); g.className = 'pn-grid'; box.appendChild(g); var msg = $('ct-msg'); ct.insertBefore(box, msg || null); }
      pf = box.querySelector('.pn-grid');
    } else { pf = sec('pn-perfil-portada', T('Tu perfil', 'Your profile'), 'pn-grid', panel); $('pn-perfil-portada').style.order = '25'; }
    mover(GRUPOS.perfil, pf);
    var pie = sec('pn-pie', '', 'pn-chips', panel); mover(GRUPOS.pie, pie); $('pn-pie').style.order = '26';
    // lo nuevo que no esté en ningún grupo, a «Explora»
    ['t-extra', 't-more'].forEach(function (id) { var c = $(id); if (!c) return; Array.prototype.slice.call(c.children).forEach(function (e) { if (SALTA[e.id]) return; if (e.matches && e.matches('.quick, .on-bar')) { Array.prototype.slice.call(e.children).forEach(function (x) { ex.appendChild(x); }); } else ex.appendChild(e); }); });
    Array.prototype.slice.call(panel.querySelectorAll('.quick, .on-bar')).forEach(function (w) { if (!w.closest('.pn-sec')) Array.prototype.slice.call(w.children).forEach(function (x) { ex.appendChild(x); }); });
    // contenedores viejos vacíos fuera de la vista (siguen existiendo para el resto del juego)
    ['t-extra-b', 't-extra', 'b-more', 't-more'].forEach(function (id) { var e = $(id); if (e) e.classList.add('pn-vacio'); });
    Array.prototype.slice.call(panel.querySelectorAll('.quick, .on-bar')).forEach(function (w) { if (!w.children.length) w.classList.add('pn-vacio'); });
    var brand = panel.querySelector('.brand-by'); if (brand) brand.style.order = '40';
    var copy = panel.querySelector('.brand-copy'); if (copy) copy.style.order = '41';
  }
  function boot() { try { ordenar(); } catch (e) { /* la portada sigue como estaba */ } }
  setTimeout(boot, 900); setInterval(boot, 1500);
})();

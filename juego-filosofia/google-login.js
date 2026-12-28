/*! Odisea de la Razón · entrar con Google (Google Identity Services). © Filosofía para Seres Humanos. */
// Agrega «Continuar con Google» al panel de cuenta. El servidor de cuentas (odisea-api) entrega el
// GOOGLE_CLIENT_ID en /config y valida el token de Google; si no hay client id, el botón no aparece.
// Usa la misma sesión que el panel de usuario y contraseña (localStorage «odisea-cuenta»).
(function () {
  'use strict';
  var API = 'https://odiseadelarazon.up.railway.app';
  var KEY = 'odisea-cuenta';
  var EN = (document.documentElement.lang || '').slice(0, 2) === 'en';
  var T = function (es, en) { return EN ? en : es; };
  var $ = function (s) { return document.querySelector(s); };
  function web() { return (location.protocol === 'https:' || location.hostname === 'localhost') && window.top === window.self && !/claude/i.test(location.hostname); }
  function ses() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function msg(t) { var m = $('#ct-msg'); if (m) m.textContent = t; }
  function snapshot() {
    var d = {};
    for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k && k.indexOf('odisea-razon.') === 0 && k !== 'odisea-razon.settings') d[k] = localStorage.getItem(k); }
    return d;
  }
  function weight(d) { // igual que Cuenta.weight: cuánto camino hay en una copia
    var j = function (k, def) { try { var v = JSON.parse(d[k]); return v == null ? def : v; } catch (e) { return def; } };
    var sv = j('odisea-razon.save', {}) || {}; var cx = j('odisea-razon.codex', []) || [];
    return cx.length * 1000 + (sv.eraIdx || 0) * 100 + (sv.beaten || []).length * 10 + Math.min(9, Math.floor((sv.score || 0) / 1000));
  }
  function rpc(fn, args) {
    return fetch(API + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(args) })
      .then(function (r) { return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { /* nada */ } if (!r.ok) throw new Error(String((j && j.message) || t || r.status)); return j; }); });
  }
  function errText(e) {
    var m = String(e && e.message || e);
    if (/cuenta_ya_vinculada/.test(m)) return T('Esta cuenta ya está vinculada con otro correo de Google.', 'This account is already linked to another Google email.');
    if (/google_invalido|google_correo/.test(m)) return T('Google no confirmó tu correo. Inténtalo otra vez.', 'Google did not confirm your email. Please try again.');
    if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return T('Sin conexión. Inténtalo otra vez en un momento.', 'No connection. Try again in a moment.');
    return T('No se pudo entrar con Google: ', 'Could not sign in with Google: ') + m;
  }
  function onCredential(resp) {
    var s = ses(); var args = { p_credential: resp.credential };
    if (s && s.usuario && s.token) { args.p_usuario = s.usuario; args.p_token = s.token; }
    msg(T('Entrando con Google…', 'Signing in with Google…'));
    rpc('odisea_google', args).then(function (r) {
      localStorage.setItem(KEY, JSON.stringify({ usuario: r.usuario, token: r.token }));
      var remote = r.datos || {}, local = snapshot(), AC = 'odisea-razon.academia';
      for (var n = 0; n < 8 && typeof remote === 'string'; n++) { try { remote = JSON.parse(remote); } catch (e) { remote = {}; } } // copias guardadas como texto (19 al 28 dic 2026)
      if (!remote || typeof remote !== 'object') remote = {};
      if (weight(remote) > weight(local)) {
        if (local[AC] && window.OdiseaMezcla) remote[AC] = window.OdiseaMezcla(remote[AC], local[AC]); // el avance del curso de este aparato no se borra
        Object.keys(local).forEach(function (k) { localStorage.removeItem(k); });
        Object.keys(remote).forEach(function (k) { if (k.indexOf('odisea-razon.') === 0) localStorage.setItem(k, remote[k]); });
        msg(T('Recuperamos tu odisea. Cargando…', 'We recovered your odyssey. Loading…'));
        return setTimeout(function () { location.reload(); }, 900);
      }
      var sv = {}; try { sv = JSON.parse(local['odisea-razon.save'] || '{}') || {}; } catch (e) { /* nada */ }
      return rpc('odisea_guardar', { p_usuario: r.usuario, p_token: r.token, p_datos: local, p_sabiduria: sv.score || 0 }).catch(function () { /* se guarda al jugar */ })
        .then(function () { msg(r.vinculada ? T('Listo: ahora también entras con Google.', 'Done: you can now also sign in with Google.') : T('¡Listo! Tu camino se guarda en tu cuenta.', 'Done! Your journey is saved to your account.')); setTimeout(function () { location.reload(); }, 900); });
    }).catch(function (e) { msg(errText(e)); });
  }
  function boxes() {
    var out = $('#ct-out'), inn = $('#ct-in'); if (!out || !inn) return null;
    var a = document.getElementById('ct-google'); if (!a) {
      a = document.createElement('div'); a.id = 'ct-google'; a.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:8px;margin:4px 0 14px';
      var o = document.createElement('p'); o.className = 'ct-txt'; o.style.margin = '0'; o.textContent = T('o con usuario y contraseña:', 'or with a username and password:');
      var bb = document.createElement('div'); bb.id = 'ct-google-b';
      a.appendChild(bb); a.appendChild(o); out.insertBefore(a, out.firstChild);
    }
    var b = document.getElementById('ct-google-link'); if (!b) {
      b = document.createElement('div'); b.id = 'ct-google-link'; b.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;margin:6px 0 12px';
      var p = document.createElement('p'); p.className = 'ct-txt'; p.style.margin = '0'; p.textContent = T('Vincula tu cuenta con Google para entrar sin contraseña:', 'Link your account to Google to sign in without a password:');
      var lb = document.createElement('div'); lb.id = 'ct-google-lb';
      b.appendChild(p); b.appendChild(lb); inn.appendChild(b);
    }
    return { out: document.getElementById('ct-google-b'), inn: document.getElementById('ct-google-lb') };
  }
  function start(cid) {
    var g = window.google && google.accounts && google.accounts.id; var bx = boxes(); if (!g || !bx) return;
    g.initialize({ client_id: cid, callback: onCredential, ux_mode: 'popup', auto_select: false, cancel_on_tap_outside: true });
    var opt = { theme: 'outline', size: 'large', shape: 'pill', width: 260, locale: EN ? 'en' : 'es' };
    g.renderButton(bx.out, Object.assign({ text: 'continue_with' }, opt));
    g.renderButton(bx.inn, Object.assign({ text: 'signin_with' }, opt));
  }
  function boot() {
    if (!web() || !$('#ct-out')) return;
    fetch(API + '/config').then(function (r) { return r.ok ? r.json() : null; }).then(function (c) {
      if (!c || !c.google_client_id) return;
      var s = document.createElement('script'); s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = function () { start(c.google_client_id); }; document.head.appendChild(s);
    }).catch(function () { /* sin servidor: solo usuario y contraseña */ });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

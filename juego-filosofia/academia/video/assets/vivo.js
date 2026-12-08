// Reproducción en vivo dentro del curso: la Academia marca el segundo de la voz
// y esta composición se coloca en ese instante. En el render a MP4 no se usa.
(function () {
  var fe = null; try { fe = window.frameElement; } catch (e) { /* otro origen */ }
  if (!(fe && fe.classList.contains('acv-hf')) && location.hash !== '#vivo') return;
  var root = document.getElementById('root'), tl = window.__timelines && window.__timelines.main;
  document.documentElement.classList.add('vivo');
  var clips = [].slice.call(root.querySelectorAll('[data-start]')).filter(function (el) { return el.tagName !== 'AUDIO'; }).map(function (el) { return [el, +el.dataset.start, +el.dataset.start + +el.dataset.duration]; });
  function fit() {
    var w = innerWidth, h = innerHeight, s = Math.min(w / 1920, h / 1080);
    root.style.transformOrigin = '0 0'; root.style.position = 'absolute';
    root.style.setProperty('--subfs', Math.max(40, 12.5 / s).toFixed(0) + 'px');
    root.style.transform = 'translate(' + (w - 1920 * s) / 2 + 'px,' + (h - 1080 * s) / 2 + 'px) scale(' + s + ')';
    document.documentElement.style.cssText = document.body.style.cssText = 'width:100%;height:100%;overflow:hidden;background:#0d0906';
  }
  var last = -1;
  window.__acSeek = function (t) {
    t = Math.max(0, Math.min(+root.dataset.duration - 0.05, t));
    if (Math.abs(t - last) < 0.01) return; last = t;
    for (var i = 0; i < clips.length; i++) { var c = clips[i], on = t >= c[1] && t < c[2]; if (c[0].__on !== on) { c[0].__on = on; c[0].style.visibility = on ? 'visible' : 'hidden'; } }
    if (tl) tl.seek(t, false);
  };
  window.__acCC = function (on) { document.querySelectorAll('.subt').forEach(function (el) { el.classList.toggle('off', !on); }); };
  window.__acInfo = { lead: +root.dataset.lead, off: root.dataset.off.split(',').map(Number), end: +root.dataset.duration };
  addEventListener('resize', fit); fit(); window.__acSeek(1.8);
})();

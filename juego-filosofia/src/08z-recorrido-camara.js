// ============================================================================
//  RECORRIDO: SIEMPRE DE FRENTE A LO QUE SE ESCUCHA
//  · Los pensadores no salen a pasear durante el recorrido, y al llegar a un
//    mundo vuelven a su tarima: así el personaje llega frente a ellos y no
//    frente a un sitio vacío.
//  · El punto donde se detiene se calcula de frente a la obra o al pensador, a
//    unos 3 m, mirando desde el camino central; si ahí hay un muro, prueba a
//    los lados.
//  · El cuerpo del personaje gira hacia donde camina y, al detenerse, hacia lo
//    que mira (antes se quedaba en cualquier dirección porque el recorrido lo
//    mueve sin «caminar»).
// ============================================================================
{
  // 1 · los pensadores esperan en su sitio
  if (typeof Paseo !== 'undefined') { const st0 = Paseo.step.bind(Paseo); Paseo.step = function (s, dt, pl, inDuel, y0) { if (Recorrido.on) { s._wt = null; s._wait = 3; s._walk = 0; return; } return st0(s, dt, pl, inDuel, y0); }; }
  const home = () => { for (const s of sages || []) { if (!s.st || !s.st.pos) continue; s.pos.x = s.st.pos.x; s.pos.z = s.st.pos.z; s._wt = null; } };
  const ar0 = Recorrido.arrive.bind(Recorrido); Recorrido.arrive = function (g) { try { home(); } catch (e) { /* nada */ } return ar0(g); };

  // 2 · de frente, a buena distancia, sin muros delante ni detrás
  const free = (x, z) => { try { if (pointBlocked({ x, y: 0.6, z })) return false; const B = world.zoneIn ? world.zoneIn.b : ARENA; return x > B.x0 + 0.6 && x < B.x1 - 0.6 && z > B.z0 + 0.6 && z < B.z1 - 0.6; } catch (e) { return true; } };
  const wt0 = Recorrido.walkTo.bind(Recorrido);
  Recorrido.walkTo = function (x, z, fx, fz, cb) {
    let dx = x - fx, dz = z - fz; const d0 = Math.hypot(dx, dz);
    if (d0 > 0.05 && d0 < 9) {
      dx /= d0; dz /= d0;
      // mirar desde el camino central: a las cosas de los costados se las mira desde el centro; a las del centro, desde la entrada
      const cX = Math.abs(fx) > 1.2 ? -Math.sign(fx) : 0, cZ = Math.abs(fx) > 1.2 ? 0.25 : 1; const cl = Math.hypot(cX, cZ);
      let ux = dx * 0.35 + (cX / cl) * 0.65, uz = dz * 0.35 + (cZ / cl) * 0.65; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;
      const D = Math.max(2.9, Math.min(4.6, d0 > 3.6 ? d0 : 3.1));
      let best = null;
      for (const a of [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05]) {
        const ca = Math.cos(a), sa = Math.sin(a); const vx = ux * ca - uz * sa, vz = ux * sa + uz * ca;
        const px = fx + vx * D, pz = fz + vz * D;
        // también el sitio de la cámara, que va detrás del personaje
        if (free(px, pz) && free(fx + vx * (D + 2.2), fz + vz * (D + 2.2))) { best = [px, pz]; break; }
        if (!best && free(px, pz)) best = [px, pz];
      }
      if (best) { x = best[0]; z = best[1]; }
    }
    Recorrido.look = { x: fx, z: fz };
    return wt0(x, z, fx, fz, cb);
  };

  // 3 · el cuerpo del personaje mira hacia donde camina y, quieto, hacia lo que se escucha
  if (typeof Vista !== 'undefined') {
    const b0 = Vista.before.bind(Vista); let lx = null, lz = null, lt = 0;
    Vista.before = function () {
      if (Recorrido.on && this.active && this.active()) {
        const now = performance.now(); const dt = Math.min(0.1, ((now - (lt || now)) / 1000) || 0.016); lt = now;
        const mvx = lx === null ? 0 : player.pos.x - lx, mvz = lz === null ? 0 : player.pos.z - lz; lx = player.pos.x; lz = player.pos.z;
        let want = player.yaw; if (Math.hypot(mvx, mvz) > 0.004) want = Math.atan2(-mvx, -mvz);
        if (this.by === undefined) this.by = want; let d = want - this.by; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; this.by += d * Math.min(1, dt * 8);
      } else { lx = lz = null; }
      const r = b0();
      // durante el recorrido, la cámara va un poco por encima del hombro: el personaje no tapa a quien habla
      if (r && Recorrido.on) { const k = 0.95; camera.position.x += Math.cos(player.yaw) * k; camera.position.z -= Math.sin(player.yaw) * k; }
      return r;
    };
  }
  // mientras habla, la vista se mantiene centrada en quien habla (o en la obra)
  setInterval(() => {
    if (!Recorrido.on || !Recorrido.look || Recorrido.paused || !player) return; const L = Recorrido.look;
    if (Math.hypot(player.vel ? player.vel.x : 0, player.vel ? player.vel.z : 0) > 0.2) return;
    const want = Math.atan2(-(L.x - player.pos.x), -(L.z - player.pos.z)); let d = want - player.yaw; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    if (Math.abs(d) > 0.02 && Math.abs(d) < 1.2) player.yaw += d * 0.25;
  }, 100);
}
// la imagen de un lugar no se queda puesta cuando habla un pensador o se salta un paso
{ const sy0 = Recorrido.say.bind(Recorrido); Recorrido.say = function (who, name, text, cb) { if (who) this.art = null; return sy0(who, name, text, cb); };
  const sk0 = Recorrido.skip.bind(Recorrido); Recorrido.skip = function () { this.art = null; return sk0(); }; }

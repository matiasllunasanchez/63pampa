// LAS SOMBRAS DE LO QUE VUELA (11/12, el autor: "agrega sombras a todo lo que creas correspondiente en el mismo mecanismo,
// si tenes que hacer un sistema de sombras hacelo"). UN solo dibujo para todos: tu avion y la formacion (render/plane.js
// drawShadow), los cazas y helicopteros enemigos, los Harrier, los globos, los numerales de las otras escenas. La planta
// (el volador visto desde arriba) va EN EL PISO del mundo, corrida del lado opuesto al SOL que se ve en pantalla, mas
// clara y difusa con la altura, y quebrada sobre el agua. Los numeros: data/sombra.js.
import { ctx, W, HOR, F } from './ctx.js';
import { proj } from '../core/fx.js';
import { cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { geoPorPunto, esTierraEn } from '../core/geografia.js';
import { SOMBRA } from '../data/sombra.js';

let SOL_S = null, SOL_TAPA = 0;
/** El sol en pantalla ({x, y} del telon, o null sin sol) y cuanto lo tapan las nubes: lo pone game.js cada cuadro. */
export function solSombra(s, tapa) { SOL_S = s; SOL_TAPA = tapa || 0; }

/** La sombra de un volador en (wx, wy, z) — z desde la camara, wy su altura. `o`: { env: envergadura en m, pk: la clave
 *  del avion (data/sombra.js PLANTA_DE) o fam: 'flecha'|'delta'|'recta'|'bimotor'|'heli'|'globo', rot: rolido (rad),
 *  haciaCam: viene de frente, f: escala de pantalla (la penumbra) }. */
export function sombraVolador(wx, wy, z, o) {
  const f = o.f || 1;
  const O = SOMBRA, alto = Math.max(0, wy);
  const cielo = O.CIELO[cfg.sky] || { largo: 1, alfa: 1 };
  const agua = !(geoPorPunto() ? esTierraEn(wx, run.dist + z) : cfg.terrain === 'land');
  const abre = 1 + Math.min(O.ABRE_MAX, alto * O.ABRE_M);
  const env = o.env * abre;                                                   // m: la envergadura de ESTE volador
  // LA ACTITUD (11/12, el autor: "la sombra no acompaña las piruetas", "gira sobre el stick derecho y deberia variar"):
  // la planta se gira en 3D antes de aplastarla contra el piso — rolido (el ala de canto se vuelve una raya), cabeceo
  // (de trompa arriba el largo se acorta hasta la cruz) y rumbo (vira hacia donde banquea)
  const fi = (o.rot || 0) * O.ROLIDO, th = o.cab || 0, psi = o.rumbo || 0;
  const cf = Math.cos(fi), sf = Math.sin(fi), ct = Math.cos(th), st = Math.sin(th), cp = Math.cos(psi), sp = Math.sin(psi);
  const sentido = o.haciaCam ? -1 : 1;                                       // de frente: la nariz hacia la camara
  const largoZ = env * O.LARGO_Z;
  // DEL LADO OPUESTO AL SOL: el astro en pantalla da su rumbo (x respecto del centro) y su elevacion (alto sobre HOR)
  let corre = 0, correX = 0;
  if (SOL_S && cielo.alfa >= 0.6) {
    const az = Math.atan2(SOL_S.x - W / 2, F), tanEl = Math.max(O.SOL.TAN_MIN, (HOR - SOL_S.y) / F);
    const d = alto / tanEl * (1 - SOL_TAPA);
    corre = -Math.cos(az) * d; correX = -Math.sin(az) * d;
    // hacia la camara, con tope: mas cerca la perspectiva la infla y deja de leerse como el avion (11/12)
    corre = Math.max(corre, -z * O.SOL.ACERCA_MAX);
  }
  let a0 = Math.max(O.ALFA_MIN, O.ALFA - alto * O.ALFA_M) * cielo.alfa * (agua ? O.AGUA.alfa : O.TIERRA.alfa) * (1 - SOL_TAPA * O.SOL.TAPADO_ALFA);
  const borra = (O.BORRA_BASE + Math.min(O.BORRA_MAX, alto * O.BORRA_M)) * f + (cielo.alfa < 0.6 ? 0.8 : 0);
  // la planta entera (la media planta y su espejo), proyectada al piso
  const de = o.fam || O.PLANTA_DE[o.pk] || 'flecha', fam = typeof de === 'string' ? de : de.p, lz = (de && de.lz) || 1;
  // la PLANTA: media planta espejada (`m`, o el arreglo solo) mas piezas de UN lado (`x`: la sonda del A-4, a estribor)
  const P = O.PLANTAS[fam] || O.PLANTAS.flecha, H = P.m || P, pts = [], piezas = [pts];
  const en = (x, q) => {
    const a = x * env, b = q * largoZ * lz;
    const X = a * cf, Z = b * ct - a * sf * st;                         // rolido y cabeceo
    const gx = X * cp + Z * sp, gz = -X * sp + Z * cp;                  // rumbo
    return proj(wx + correX + sentido * gx, 0, Math.max(1, z + corre + sentido * gz));
  };
  for (const [x, q] of H) pts.push(en(x, q));
  for (let i = H.length - 1; i >= 0; i--) { const [x, q] = H[i]; if (x > 0) pts.push(en(-x, q)); }
  for (const pz of P.x || []) piezas.push(pz.map(([x, q]) => en(x, q)));
  const forma = (dx, dy) => {
    ctx.beginPath();
    for (const ps of piezas) { ps.forEach((p, i) => i ? ctx.lineTo(p.x + dx, p.y + dy) : ctx.moveTo(p.x + dx, p.y + dy)); ctx.closePath(); }
  };
  ctx.save();
  ctx.fillStyle = '#0c1416';
  if (fam === 'globo') {                              // EL GLOBO: una mancha redonda (no tiene planta de avion)
    const c = proj(wx + correX, 0, Math.max(1, z + corre)), cz = proj(wx + correX, 0, Math.max(1, z + corre + env * 0.5));
    const rx = env * 0.5 * c.k, ry = Math.max(0.8, Math.abs(c.y - cz.y));
    for (const [r, a] of [[1.35, 0.35], [1, 0.7]]) { ctx.globalAlpha = a0 * a; ctx.beginPath(); ctx.ellipse(c.x, c.y, rx * r, ry * r, 0, 0, 6.2832); ctx.fill(); }
    ctx.restore(); ctx.globalAlpha = 1; return true;
  }
  if (fam === 'heli') {                               // el DISCO del rotor: una elipse rala en el piso
    const c = proj(wx + correX, 0, Math.max(1, z + corre)), cz = proj(wx + correX, 0, Math.max(1, z + corre + env * 0.5));
    ctx.globalAlpha = a0 * O.DISCO_A;
    ctx.beginPath(); ctx.ellipse(c.x, (c.y + cz.y) / 2, env * 0.5 * c.k, Math.max(1, Math.abs(c.y - cz.y)), 0, 0, 6.2832); ctx.fill();
  }
  if (borra > 0.4) {                                  // la PENUMBRA: copias corridas y tenues alrededor
    // ocho copias en anillo (dos radios): el borde se degrada en vez de escalonarse
    for (const r of [borra, borra * 0.5]) for (let i = 0; i < 8; i++) {
      const an = i * Math.PI / 4 + (r < borra ? 0.4 : 0);
      ctx.globalAlpha = a0 * 0.14; forma(Math.cos(an) * r, Math.sin(an) * r * 0.6); ctx.fill();
    }
    a0 *= 0.45;
  }
  forma(0, 0);
  if (!agua) { ctx.globalAlpha = a0; ctx.fill(); }
  else {
    // SOBRE EL AGUA, QUEBRADA: la misma forma recortada, en franjas que el oleaje aclara y oscurece
    ctx.clip();
    let y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
    for (const p of pts) { y0 = Math.min(y0, p.y); y1 = Math.max(y1, p.y); x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); }
    const N = O.AGUA.franjas * 2, fh = (y1 - y0 + 2) / N;
    for (let i = 0; i < N; i++) {
      ctx.globalAlpha = a0 * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(run.t * O.AGUA.vel + i * 1.9 + wx * 0.3)));
      ctx.fillRect(x0 - 2, y0 - 1 + i * fh, x1 - x0 + 4, fh + 0.3);
    }
  }
  ctx.restore();
  ctx.globalAlpha = 1;
  return true;
}

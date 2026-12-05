// LOS PUNTOS DE VIENTOS DEL ATLANTICO (4/12, el autor: "Puntos por vientos del atlantico: TIEMPO sin morir suma puntos,
// esquivar cosas cerca tambien, kilometros tambien, etc. LO MISMO para el modo destreza"). PAZ y DESTREZA suman igual;
// DESTREZA lleva ademas los aros (systems/aros.js), que suman aparte.
//
// Lo que suma, con su numero en data/vientos.js PUNTOS_VIENTOS:
//   TIEMPO    cada segundo en el aire
//   KM        cada kilometro volado
//   RASANTE   cada segundo pegado al agua o al suelo (debajo de RAS_ALTO m)
//   ROCES     rozar un poste, una casa, una ola… — lo cobra systems/collision.js (el roce de siempre, 75 / 250 en pirueta);
//             aca solo se lleva la cuenta (`run.rocePts`)
//   PIRUETAS  cada pirueta que arranca
//   FAUNA     pasar cerca de una ballena que salta, un albatros, una bandada de la fauna (sin tocarla)
// En VIENTOS el goteo de siempre del pasillo (systems/flight.js, 12/s por el multiplicador) no corre: lo reemplaza esto,
// asi el desglose del final suma lo que dice el puntaje.
import { run } from '../core/run.js';
import { plane, stats } from '../core/state.js';
import { popup, proj } from '../core/fx.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { PUNTOS_VIENTOS as PV } from '../data/vientos.js';
import { RADAR_VERDE } from '../data/palette.js';

let d = null;
export function reset() {
  d = { seg: 0, tiempo: 0, km: 0, kmPts: 0, rasS: 0, rasPts: 0, roces: 0, piruetas: 0, piruPts: 0, fauna: 0, faunaPts: 0,
    mvPrev: false, g0: stats.grazes || 0 };
  run.rocePts = 0;
}
/** Lo que se junto, por rubro (el HUD y la pantalla del final). */
export const desglose = () => d && {
  seg: d.seg, km: d.km, rasS: d.rasS, roces: d.roces, piruetas: d.piruetas, fauna: d.fauna,
  pts: { tiempo: d.tiempo, km: d.kmPts, rasante: d.rasPts, roces: run.rocePts || 0, piruetas: d.piruPts, fauna: d.faunaPts },
};

const suma = n => { run.score += n; };
const aviso = (txt, PZ) => { const s = proj(plane.x, plane.y + 2, PZ); popup(s.x, s.y - 10, txt, RADAR_VERDE.cerca); };

/** Un cuadro de vuelo. `bichos`: la fauna visible (systems/fauna.js); `PZ`: la profundidad del avion. */
export function step(dt, bichos, PZ) {
  if (!d) reset();
  // TIEMPO
  d.seg += dt;
  const t = PV.TIEMPO * dt; d.tiempo += t; suma(t);
  // KM
  const km = Math.floor(Math.max(0, run.dist) / 1000);
  if (km > d.km) { const n = km - d.km; d.km = km; d.kmPts += n * PV.KM; suma(n * PV.KM); aviso('+' + PV.KM + '  ' + km + ' KM', PZ); }
  // RASANTE: la altura sobre lo que haya abajo
  const wz = run.dist + PZ, piso = esTierraEn(plane.x, wz) ? alturaSuelo(plane.x, wz) : 0;
  if (plane.y - piso < PV.RAS_ALTO) { const r = PV.RASANTE * dt; d.rasS += dt; d.rasPts += r; suma(r); }
  // ROCES: la cuenta (los puntos ya los puso collision.js)
  d.roces = (stats.grazes || 0) - d.g0;
  // PIRUETAS: cada una que arranca
  const mv = !!run.mv;
  if (mv && !d.mvPrev) { d.piruetas++; d.piruPts += PV.PIRUETA; suma(PV.PIRUETA); }
  d.mvPrev = mv;
  // FAUNA: la que cruza la profundidad del avion cerca y sin tocarlo
  for (const o of bichos || []) {
    if (o.cercaV || o.z > PZ || o.z < PZ - 6) continue;
    o.cercaV = true;
    const oy = (o.y || 0) + (o.h || 2) / 2;
    if (oy < -0.5) continue;   // (abajo del agua no cuenta)
    const dist = Math.hypot(plane.x - o.x, plane.y - oy);
    if (dist < PV.FAUNA_R) { d.fauna++; d.faunaPts += PV.FAUNA; suma(PV.FAUNA); aviso('+' + PV.FAUNA, PZ); }
  }
}

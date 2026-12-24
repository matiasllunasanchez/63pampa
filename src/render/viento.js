// EL VIENTO SE VE (13/12, el autor: "no se entiende cuando se mueve solo el avion; si es viento hay que avisar que hay viento
// con algun indicador leve"). El viento de costado (systems/vientoAlto.js `deriva`) empuja al avion desde los 80 m y el
// tablero solo avisa VIENTO FUERTE arriba de VIENTO_ALTO.AVISO: por debajo el avion derivaba sin que nada lo explicara.
// Ahora el aire lo muestra: rafagas finas y claras que cruzan el cielo PARA EL LADO AL QUE TE LLEVA, mas, mas rapidas y
// mas marcadas cuanto mas empuja. Van en el mundo (entre vos y el fondo, como la lluvia) y no en el tablero: la UI es fija.
import { ctx, W, H } from './ctx.js';
import { run } from '../core/run.js';
import { va } from '../core/vientoAlto.js';

export const VIENTO_VE = {
  DESDE: 0.5,     // m/s de deriva desde los que se empieza a ver
  PLENO: 5,       // m/s con los que se ve entero
  N: 16,          // rafagas a pleno
  VEL: [70, 210], // px/s de cruce [suave, pleno]
  LARGO: [14, 34],
  ALFA: [0.3, 0.65],
  Y: [0.1, 0.6],  // franja del cielo (fraccion del alto)
};
// LA CORRENTADA SE VE CAER (23/12, el autor: "debe avisarte el juego o se tiene que notar que es viento"): mientras avisa y
// mientras hunde, las mismas rayas pero de arriba ABAJO por toda la pantalla; las de costado se callan. Nunca sobre un aro.
export const CORR_VE = {
  N: 30,            // rayas a pleno (la mitad durante el aviso)
  VEL: [230, 430],  // px/s de caida [aviso, pleno]
  LARGO: [18, 46],
  ALFA: [0.35, 0.75],
  LADEO: 0.12,      // lo que se acuestan para donde sopla
  ARO: 1.25,        // radios del aro que quedan limpios
};
const V = VIENTO_VE, C = CORR_VE;
const caidas = [];
const rafagas = [];
let tPrev = 0;

function nueva(lado, entra) {
  return {
    x: entra ? (lado > 0 ? -30 : W + 30) - Math.random() * 60 * lado : Math.random() * W,
    y: H * (V.Y[0] + Math.random() * (V.Y[1] - V.Y[0])),
    l: V.LARGO[0] + Math.random() * (V.LARGO[1] - V.LARGO[0]),
    k: 0.6 + Math.random() * 0.4,   // cuanto pesa esta (velocidad y alfa)
    f: Math.random() * 6.28,
  };
}

const nuevaCaida = arriba => ({ x: Math.random() * W, y: arriba ? -Math.random() * H * 0.5 : Math.random() * H,
  l: C.LARGO[0] + Math.random() * (C.LARGO[1] - C.LARGO[0]), k: 0.6 + Math.random() * 0.4 });
/** Las rayas de la correntada. `I` 0..1; `aros` los circulos de pantalla { x, y, r } que no se tapan. */
function drawCaida(dt, I, lado, aros) {
  const n = I > 0 ? Math.round(C.N * (0.3 + 0.7 * I)) : 0;
  while (caidas.length < n) caidas.push(nuevaCaida(true));
  if (!caidas.length) return;
  const vel = C.VEL[0] + (C.VEL[1] - C.VEL[0]) * I, al = C.ALFA[0] + (C.ALFA[1] - C.ALFA[0]) * I, dx = lado * C.LADEO;
  ctx.save(); ctx.lineWidth = 1;
  for (let i = caidas.length - 1; i >= 0; i--) {
    const r = caidas[i];
    r.y += vel * r.k * dt; r.x += vel * r.k * dx * dt;
    if (r.y - r.l > H) { if (i >= n) { caidas.splice(i, 1); continue; } Object.assign(r, nuevaCaida(true)); }
    const my = r.y - r.l / 2, mx = r.x - dx * r.l / 2;
    if (aros.some(a => Math.hypot(a.x - mx, a.y - my) < a.r * C.ARO + r.l / 2)) continue;
    ctx.globalAlpha = al * r.k * Math.max(0, Math.min(1, r.y / 40));
    ctx.strokeStyle = '#46525c';
    ctx.beginPath(); ctx.moveTo(r.x + 1, r.y); ctx.lineTo(r.x + 1 - dx * r.l, r.y - r.l); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - dx * r.l, r.y - r.l); ctx.stroke();
  }
  ctx.restore(); ctx.globalAlpha = 1;
}

/** Un cuadro: mueve y dibuja. `deriva` en m/s, positiva hacia la derecha (la misma que suma flight.js); `cae` si se vuela
 *  (con la correntada, las rayas que caen); `aros` los circulos de pantalla que esas rayas no tapan. */
export function drawViento(deriva, cae = false, aros = []) {
  const dt = Math.max(0, Math.min(0.05, run.t - tPrev)); tPrev = run.t;
  const baja = cae ? va.avisa * 0.4 + va.corr * 0.6 : 0;
  drawCaida(dt, baja, deriva >= 0 ? 1 : -1, aros);
  const I = Math.max(0, Math.min(1, (Math.abs(deriva) - V.DESDE) / (V.PLENO - V.DESDE))) * (1 - Math.min(1, baja * 1.6));
  const lado = deriva >= 0 ? 1 : -1;
  const n = Math.round(V.N * Math.sqrt(I));   // las primeras aparecen pronto: lo que importa es que el viento se note
  while (rafagas.length < n) rafagas.push(nueva(lado, rafagas.length > 0 && I > 0));
  if (!n) { rafagas.length = 0; return; }
  const vel = V.VEL[0] + (V.VEL[1] - V.VEL[0]) * I;
  ctx.save();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1;
  for (let i = rafagas.length - 1; i >= 0; i--) {
    const r = rafagas[i];
    r.x += lado * vel * r.k * dt;
    r.y += Math.sin(run.t * 2.1 + r.f) * 4 * dt;
    const fuera = lado > 0 ? r.x - r.l > W : r.x + r.l < 0;
    if (fuera) { if (i >= n) { rafagas.splice(i, 1); continue; } Object.assign(r, nueva(lado, true)); }
    // se enciende en el medio de la pantalla y se apaga en los bordes: entra y sale sin aparecer de golpe
    const borde = Math.min(1, Math.max(0, Math.min(r.x, W - r.x) / 60));
    ctx.globalAlpha = (V.ALFA[0] + (V.ALFA[1] - V.ALFA[0]) * I) * r.k * borde;
    // la raya clara con su sombra oscura debajo: se lee igual contra la niebla blanca que contra el cielo gris
    const y2 = r.y + Math.sin(r.f) * 0.8;
    ctx.strokeStyle = '#46525c';
    ctx.beginPath(); ctx.moveTo(r.x, r.y + 1); ctx.lineTo(r.x - lado * r.l, y2 + 1); ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - lado * r.l, y2); ctx.stroke();
  }
  ctx.restore();
  ctx.globalAlpha = 1;
}

// EL VIENTO SE VE (13/12, el autor: "no se entiende cuando se mueve solo el avion; si es viento hay que avisar que hay viento
// con algun indicador leve"). El viento de costado (systems/vientoAlto.js `deriva`) empuja al avion desde los 80 m y el
// tablero solo avisa VIENTO FUERTE arriba de VIENTO_ALTO.AVISO: por debajo el avion derivaba sin que nada lo explicara.
// Ahora el aire lo muestra: rafagas finas y claras que cruzan el cielo PARA EL LADO AL QUE TE LLEVA, mas, mas rapidas y
// mas marcadas cuanto mas empuja. Van en el mundo (entre vos y el fondo, como la lluvia) y no en el tablero: la UI es fija.
import { ctx, W, H } from './ctx.js';
import { run } from '../core/run.js';

export const VIENTO_VE = {
  DESDE: 0.5,     // m/s de deriva desde los que se empieza a ver
  PLENO: 5,       // m/s con los que se ve entero
  N: 16,          // rafagas a pleno
  VEL: [70, 210], // px/s de cruce [suave, pleno]
  LARGO: [14, 34],
  ALFA: [0.3, 0.65],
  Y: [0.1, 0.6],  // franja del cielo (fraccion del alto)
};
const V = VIENTO_VE;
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

/** Un cuadro: mueve y dibuja. `deriva` en m/s, positiva hacia la derecha (la misma que suma flight.js). */
export function drawViento(deriva) {
  const dt = Math.max(0, Math.min(0.05, run.t - tPrev)); tPrev = run.t;
  const I = Math.max(0, Math.min(1, (Math.abs(deriva) - V.DESDE) / (V.PLENO - V.DESDE)));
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

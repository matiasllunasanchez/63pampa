// EL VIENTO DE COSTADO SOBRE EL AVION (5/12, el autor: "el avion se mueve solo, entiendo que es el viento pero hay que
// fisicamente graficar algun vientito sobre el avion para entender que sucede y que no es un error").
//
// Lineas finas que pasan por delante y alrededor del avion EN EL SENTIDO EN QUE EMPUJA el viento, mas seguidas, largas
// y marcadas cuanto mas fuerte empuja. Lee `run.vientoLado` (systems/flight.js: las rafagas de la fase + el viento de
// altura, + hacia la derecha), asi que vale para todo modo con viento de costado, no solo para una mision.
// Va en pantalla (480x270), despues del avion: es lo que pasa entre el avion y la camara.

import { ctx, W } from './ctx.js';
import { P } from '../data/palette.js';

const UMBRAL = 0.55;          // por debajo, no se dibuja nada: el viento no esta moviendo al avion (5/12: "no siempre")
const FUNDE = 3;              // 1/s: lo que tarda en entrar y apagarse (≈ un tercio de segundo)
const TASA = 46;              // lineas por segundo con empuje 1
const VEL = [170, 250];       // px/s
const LARGO = [7, 15];        // px (con empuje 1; crece con el empuje)
const VIDA = 0.42;            // s
const ANCHO = 44, ALTO = 16;  // la caja alrededor del avion donde nacen

const lineas = [];
let acum = 0, env = 0;   // env: 0..1, la presencia de las lineas (entra y se apaga)

/** Un cuadro: mueve y dibuja. `lado` = run.vientoLado; (x, y) = el avion en pantalla; `k` = la escala del avion;
 *  `manos` = el jugador lo esta llevando de costado (5/12, el autor: "cuando el avion se mueve sin que yo lo toque"). */
export function drawVientoAvion(dt, lado, x, y, k = 1, manos = false) {
  const f = Math.min(1.4, Math.abs(lado || 0));
  const s = Math.sign(lado || 0);
  const quiere = f > UMBRAL && !manos ? 1 : 0;
  env += (quiere - env) * Math.min(1, FUNDE * dt);
  if (env > 0.05 && dt > 0) {
    acum += TASA * (f - UMBRAL * 0.5) * env * dt;
    while (acum >= 1) {
      acum -= 1;
      // nacen del lado DE DONDE VIENE el viento y cruzan el avion hacia donde empuja
      lineas.push({
        x: x - s * ANCHO * k * (0.4 + Math.random() * 0.9),
        y: y + (Math.random() - 0.5) * 2 * ALTO * k,
        v: s * (VEL[0] + Math.random() * (VEL[1] - VEL[0])) * (0.8 + 0.3 * f),
        len: (LARGO[0] + Math.random() * (LARGO[1] - LARGO[0])) * (0.7 + 0.5 * f) * Math.max(0.6, k),
        a: Math.min(0.75, 0.3 + 0.35 * f) * env, t: 0,
      });
    }
  } else acum = 0;
  for (let i = lineas.length - 1; i >= 0; i--) {
    const l = lineas[i];
    l.t += dt; l.x += l.v * dt;
    if (l.t >= VIDA || l.x < -40 || l.x > W + 40) lineas.splice(i, 1);
  }
  if (!lineas.length) return;
  ctx.save();
  ctx.lineWidth = 1;
  for (const l of lineas) {
    const u = l.t / VIDA, alfa = l.a * Math.sin(Math.PI * Math.min(1, u));   // entra y se apaga
    if (alfa <= 0.01) continue;
    const cola = l.x - Math.sign(l.v) * l.len;
    ctx.globalAlpha = alfa;
    ctx.strokeStyle = P.crest;
    ctx.beginPath(); ctx.moveTo(cola, l.y + 0.5); ctx.lineTo(l.x, l.y + 0.5); ctx.stroke();
    // la punta, mas clara: se lee para que lado va
    ctx.globalAlpha = Math.min(1, alfa * 1.3);
    ctx.strokeStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(l.x - Math.sign(l.v) * 2, l.y + 0.5); ctx.lineTo(l.x, l.y + 0.5); ctx.stroke();
  }
  ctx.restore();
}

/** Al reiniciar la corrida. */
export function resetVientoAvion() { lineas.length = 0; acum = 0; env = 0; }

/** Para las sondas: cuanto se ven las lineas y cuantas hay. */
export const vientoAvionEstado = () => ({ env: +env.toFixed(2), n: lineas.length });

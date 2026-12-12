// LA PIRUETITA (12/12, el autor: "agregarle un avion haciendo la piruetita de forma simple en cada control / combinacion de
// piruetas en opciones / controles"). Un avioncito visto de atras —alas, fuselaje y deriva, en lineas— que repite en loop
// la figura de cada pirueta de data/moves.js, simplificada: cuanto se corre (dx, dy, en px), cuanto rola (rad) y cuanto
// levanta la trompa (`cab`, 0..1: de atras se ve como la deriva que se acorta y la panza que asoma).
import { ctx } from './ctx.js';

const PI = Math.PI;
const ss = t => { const c = Math.max(0, Math.min(1, t)); return c * c * (3 - 2 * c); };
const bell = t => Math.sin(Math.max(0, Math.min(1, t)) * PI);
// cada figura: p 0..1 (la pirueta) → { dx, dy, rol, cab }. dy positivo es para abajo (pantalla)
const FIG = {
  tonel: p => ({ dx: bell(p) * 4, rol: ss(p) * 2 * PI }),
  barrel: p => ({ dx: Math.sin(p * 2 * PI) * 5, dy: -Math.cos(p * 2 * PI) * 4 + 4, rol: ss(p) * 2 * PI }),
  spin: p => ({ dy: p * 6 - bell(p) * 2, rol: ss(p) * 2 * PI * 1.5 }),
  splits: p => p < 0.3 ? { rol: ss(p / 0.3) * PI } : p < 0.65 ? { rol: PI, dy: ss((p - 0.3) / 0.35) * 8, cab: -0.6 }
    : { rol: PI + ss((p - 0.65) / 0.35) * PI, dy: 8 },
  breakt: p => ({ dx: ss(p) * 8, dy: bell(p) * 4, rol: bell(p) * 1.1 }),
  hiyo: p => ({ dy: -Math.sin(p * 2 * PI) * 5 * (p < 0.5 ? 1 : 0.6), cab: Math.sin(p * 2 * PI) * 0.5 }),
  loyo: p => ({ dy: Math.sin(p * 2 * PI) * 5 * (p < 0.5 ? 1 : 0.6), cab: -Math.sin(p * 2 * PI) * 0.5 }),
  jink: p => ({ dx: Math.sin(p * 2 * PI) * 7, rol: Math.cos(p * 2 * PI) * 0.6 * bell(p) }),
  sturn: p => ({ dx: Math.sin(p * 3 * PI) * 6, rol: Math.cos(p * 3 * PI) * 0.7 }),
  mask: p => ({ dy: ss(p) * 7, cab: -bell(p) * 0.5 }),
  dive: p => ({ dy: ss(p) * 7, cab: -bell(p) * 0.5 }),
  divemax: p => ({ dy: ss(p) * 9, cab: -bell(p) * 0.7 }),
  climb: p => ({ dy: -ss(p) * 7, cab: bell(p) * 0.5 }),
  climbmax: p => ({ dy: -ss(p) * 9, cab: bell(p) * 0.7 }),
  popup: p => ({ dy: -bell(p) * 7, cab: bell(p) * 0.6 }),
  salto: p => ({ dx: ss(p) * 6, dy: -bell(p) * 6, rol: bell(p) * 0.5, cab: Math.cos(p * PI) * 0.4 }),
  cobra: p => ({ cab: bell(p) * 1, dy: -bell(p) * 1.5 }),
  mortal: p => ({ dy: -Math.sin(p * 2 * PI) * 6, cab: Math.cos(p * 2 * PI - PI / 2) * 1, rol: p > 0.25 && p < 0.75 ? PI : 0 }),
  cobrainv: p => ({ dy: Math.sin(p * 2 * PI) * 6, cab: -Math.cos(p * 2 * PI - PI / 2) * 1, rol: p > 0.25 && p < 0.75 ? PI : 0 }),
  cielo: p => ({ dy: -ss(p) * 10, cab: bell(p) * 1, rol: ss(p) * PI }),
  barrena: p => ({ dy: ss(p) * 10, rol: ss(p) * 4 * PI, cab: -bell(p) * 0.6 }),
  derrape: p => ({ dx: Math.sin(p * 2 * PI) * 8, rol: -Math.sin(p * 2 * PI) * 0.9 }),
};
const CICLO = 2.2, PAUSA = 0.35;   // s de la vuelta entera y la parte quieta al final

/** El avioncito de la pirueta `id` centrado en (x, y), al tiempo `t` (s). `col`: el color de las lineas. */
export function piruetita(id, x, y, t, col = '#cfe6ff', esc = 1) {
  const f = FIG[id] || FIG.tonel, u = (t % CICLO) / CICLO, p = Math.min(1, u / (1 - PAUSA / CICLO));
  const q = f(p), rol = q.rol || 0, cab = Math.max(-1, Math.min(1, q.cab || 0));
  ctx.save();
  ctx.translate(Math.round(x + (q.dx || 0) * esc), Math.round(y + (q.dy || 0) * esc));
  ctx.rotate(rol); ctx.scale(esc, esc);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1;
  // las alas (con un pelo de diedro) y el fuselaje
  ctx.beginPath(); ctx.moveTo(-7, 0.6); ctx.lineTo(-1.5, -0.2); ctx.moveTo(1.5, -0.2); ctx.lineTo(7, 0.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 2 * PI); ctx.fill();
  // la deriva: con la trompa arriba se acorta (se ve desde abajo) y asoma la panza; con la trompa abajo, al reves
  const alto = 4 * (1 - Math.abs(cab) * 0.7);
  ctx.beginPath(); ctx.moveTo(0, -1.4); ctx.lineTo(0, -1.4 - alto); ctx.stroke();
  // los planos de cola, chicos
  ctx.beginPath(); ctx.moveTo(-2.6, -0.2 - cab * 1.5); ctx.lineTo(2.6, -0.2 - cab * 1.5); ctx.stroke();
  ctx.restore();
}

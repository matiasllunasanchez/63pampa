// LA FRAGATA A TAMAÑO REAL: cuando sale y como tira. La forma y el choque: core/fragata.js. El dibujo: render/elementos_nuevos.js.
// Tira con lo que ya existe: las trazadoras de Oerlikon y el Sea Cat de los buques del ataque (mismas balas, mismo daño, mismo dibujo).
import { run } from '../core/run.js';
import { cfg } from '../core/state.js';
import { missiles, obstacles } from '../core/world.js';
import { DEFENSAS } from '../data/defensas.js';
import { SPAWN_Z, FLY_X, SHIP_H } from '../data/tuning.js';
import { upgrade } from '../core/upgrade.js';
import { esTierraEn } from '../core/geografia.js';
import { topeCarril } from '../core/zigzag.js';
import { BOCAS, punto, proa } from '../core/fragata.js';
import { beep } from './audio.js';

export const FRAGATA = {
  P: 0.45,              // de cada barco que le toca al mar, cuantos son este (si ya paso la distancia)
  CADA: 2200,           // distancia minima entre una y otra
  COSTADO: [72, 84],    // el centro, afuera del pasillo (38) con medio buque (29) y aire
  CRUZADA: [13, 19],    // el centro, corrido: de un lado quedan mas de 20 u libres
  AIRE: 90,             // alrededor de la cruzada no nace nada: hay que poder elegir por donde pasar
  // En ESCUADRON una trazadora de buque te baja (core/damage.js), asi que tiene que poder esquivarse moviendose: no te sigue, va DERECHO al
  // punto donde estabas cuando tiro (con su error: `dx`, `dy`). Quieto, te agarra.
  OERLIKON: { costado: { desde: 160, hasta: 305, cada: 0.5, n: 3, dx: 10, dy: 5, primero: 0.2 },
    cruzada: { desde: 150, hasta: 305, cada: 0.5, n: 3, dx: 10, dy: 5, primero: 0.2 } },
  SEACAT: { desde: 150, hasta: 285, cuantos: 1 },
};
let ultima = -1e9, cruzadaEn = -1e9;
/** Le toca un barco al mar: devuelve la fragata, o null si no va (y entonces sale el barco chico de siempre). `rnd`: el azar de la siembra. */
export function sorteaFragata(rnd) {
  if (!upgrade('elementos')) return null;
  if (run.dist < ultima) ultima = cruzadaEn = -1e9;          // arranco otra corrida
  if (run.dist - ultima < FRAGATA.CADA || rnd() > FRAGATA.P) return null;
  const modo = rnd() < 0.5 ? 'cruzada' : 'costado', lado = rnd() < 0.5 ? -1 : 1, [a, b] = modo === 'cruzada' ? FRAGATA.CRUZADA : FRAGATA.COSTADO;
  const x = lado * (a + rnd() * (b - a)), d = run.dist + SPAWN_Z;
  for (let i = -4; i <= 4; i++) if (esTierraEn(x + i * 8, d)) return null;                          // necesita agua en toda la eslora
  if (topeCarril(FLY_X, d) !== FLY_X || topeCarril(-FLY_X, d) !== -FLY_X) return null;             // entre paredes no entra
  if (modo === 'cruzada' && obstacles.some(o => o.z > SPAWN_Z - FRAGATA.AIRE && o.type !== 'humo')) return null;
  ultima = run.dist; if (modo === 'cruzada') cruzadaEn = run.dist;
  return creaFragata(modo, x, SPAWN_Z, rnd);
}
export const creaFragata = (modo, x, z, rnd = Math.random) => ({ type: 'mast', real: true, modo, x, h: SHIP_H, z, vx: (rnd() < 0.5 ? -1 : 1) * 1.2, ph: rnd() * 6, done: false });
/** Recien nacio una cruzada: que la siembra espere. */
export const despejado = () => run.dist >= cruzadaEn && run.dist - cruzadaEn < FRAGATA.AIRE;

const gauss = s => (Math.random() + Math.random() + Math.random() - 1.5) * s * 1.2;
/** Un cuadro. `k`: el freno de los tiros (ATAQUE COORDINADO, `run.defK`). */
export function tickFragata(o, dt, plane, PZ, k = 1) {
  o.x += o.vx * dt;
  if (o.fog) { for (const f of o.fog) f.t += dt; while (o.fog.length && o.fog[0].t > 0.16) o.fog.shift(); }
  if (o.callada) return;
  const A = FRAGATA.OERLIKON[o.modo] || FRAGATA.OERLIKON.costado, M = FRAGATA.SEACAT;
  if (o.z < A.hasta && o.z > A.desde) {
    o.cd = (o.cd === undefined ? A.primero : o.cd) - dt * k;
    if (o.cd <= 0) {
      o.cd = A.cada * (0.85 + Math.random() * 0.3); o.boca = ((o.boca || 0) + 1) % BOCAS.oerlikon.length;
      const b = BOCAS.oerlikon[o.boca], p = punto(o, b), ox = gauss(A.dx), oy = gauss(A.dy);
      // la rafaga sale junta y abierta: un hilo de tres, no tres punterias
      const V = run.spd + 150;
      for (let i = 0; i < A.n; i++) { const z = o.z + i * 5, T = (z - PZ) / V, q = i - 1;
        missiles.push({ tracer: true, buque: true, arma: 'oerlikon', recta: true, x: p.x, y: p.y, z, kx: (plane.x + ox + q * 3 - p.x) / T, ky: (Math.max(1.5, plane.y + oy + q * 1.4) - p.y) / T, done: false }); }
      (o.fog || (o.fog = [])).push({ b, t: 0 }); beep(300, 0.05, 'square', 0.04);
    }
  }
  if ((o.gatos || 0) < M.cuantos && o.z < M.hasta && o.z > M.desde) {
    // EL SEA CAT: a esta distancia ya no lo corrigen (DEFENSAS.cat.ciego), asi que va derecho a donde estabas: correrse lo saca
    o.gatos = (o.gatos || 0) + 1;
    const p = punto(o, BOCAS.seacat), T = (o.z - PZ) / (run.spd + DEFENSAS.cat.vel);
    missiles.push({ tipo: 'wolf', def: 'cat', id: 5000 + ((run.t * 1000) | 0), x: p.x, y: p.y, z: o.z, vx: (plane.x - p.x) / T, vy: (plane.y - p.y) / T, sinGuia: true, done: false });
    (o.fog || (o.fog = [])).push({ b: BOCAS.seacat, t: 0, grande: true }); beep(980, 0.09, 'sawtooth', 0.05, -300); run.shake = Math.min(6, run.shake + 1);
  }
}

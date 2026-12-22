// LOS COPOS NEGROS (22/12, el autor, del testimonio del piloto: "Sí, las dos"; docs/historia/TESTIMONIO_URETA.md). Los proyectiles del
// buque que no pegan revientan solos a cierta distancia: un destello corto y una mancha de humo negro que queda colgada en el aire,
// alrededor y adelante tuyo, a tu altura. Pocos de lejos, muchos cerca del buque, de a grupos y desparejos.
//
// SOLO SE VE: no pega, no cobra, no avisa nada. Por eso su azar es PROPIO (`azar`, abajo): si sacara numeros de Math.random o de
// core/azar.js correria los de la punteria del buque y cambiaria la dificultad. Los dibuja render/copos.js.
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { blanco } from '../core/blanco.js';
import { ARTILLERIA } from '../data/sistemas_buque.js';
import { COPOS as C } from '../data/copos.js';

let s = 0x9e3779b9;
const azar = () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
const entre = (a, b) => a + (b - a) * azar();
const copos = [];          // { x, y, z, t (negativo: por reventar), vida, r, forma, vx }
let falta = 0.4;

export function reset() { copos.length = 0; falta = 0.4; mapa.length = 0; relojes.clear(); }
/** EL REBOBINADO DEL RELEVO: quedan en el mundo mientras la camara va para atras (como systems/artilleria.js `correr`). */
export function correr(dz) { for (const c of copos) c.z -= dz; }

/** ¿Que tan tupido? 0 = nadie tira; si no, de 0+ (la pieza que mas alcanza recien empieza) a 1 (encima del buque). Cuentan las piezas
 *  VIVAS, cada una en su propio alcance: el buque que callaste a cañonazos deja el cielo limpio. */
function fuego() {
  if (!blanco.on || blanco.hundido || blanco.escapando || blanco.tipo !== 'buque') return 0;
  let u = 0;
  for (const x of blanco.sistemas) {
    if (x.estado === 'fuera') continue;
    const A = x.tipo === 'canon_45' ? ARTILLERIA.C45 : ARTILLERIA.AA[x.tipo];
    if (A && x.tipo !== 'gpmg' && blanco.z >= A.desde && blanco.z <= A.hasta) u = Math.max(u, 1 - (blanco.z - A.desde) / (A.hasta - A.desde), 0.02);
  }
  return u;
}

/** Un cuadro. `e` = { activo, pz }: el mismo `activo` de la artilleria. Devuelve cuantos reventaron en este cuadro (para el sonido). */
export function step(dt, e) {
  let revienta = 0;
  for (let i = copos.length - 1; i >= 0; i--) {
    const c = copos[i], antes = c.t;
    c.t += dt; c.z -= run.spd * dt; c.x += c.vx * dt;
    if (antes < 0 && c.t >= 0) revienta++;
    if (c.t > c.vida || c.z < e.pz * 0.5) copos.splice(i, 1);
  }
  const u = e.activo ? fuego() : 0;
  if (!u) return revienta;
  falta -= dt;
  if (falta > 0) return revienta;
  falta = (C.CADA_LEJOS + (C.CADA_CERCA - C.CADA_LEJOS) * u) * entre(0.6, 1.5);
  // UN GRUPO: un centro al costado de tu linea, y los copos desparramados alrededor, cada uno a su tiempo
  const n = 1 + Math.floor(azar() * (2 + u * 3.5)), lado = azar() < 0.5 ? -1 : 1;
  const cx = plane.x + (plane.vx || 0) * 0.5 + lado * entre(C.LADO[0], C.LADO[1]), cy = plane.y + entre(-3, 9), 
    // …y siempre ANTES del buque: cuando lo tenes encima, el grupo se arrima en vez de perderse
    lejos = Math.min(e.pz + C.ADELANTE[1], blanco.z - 30), cz = entre(Math.min(e.pz + C.ADELANTE[0], lejos * 0.6), lejos);
  if (lejos < e.pz * 2) return revienta;
  for (let i = 0; i < n && copos.length < C.MAX; i++) {
    const z = cz + entre(-26, 26);
    if (z > blanco.z - 25) continue;                       // (revientan antes del buque, no adentro)
    let x = cx + entre(-9, 9);
    if (Math.abs(x - plane.x) < C.LIBRE) x = plane.x + lado * (C.LIBRE + azar() * 4);   // el medio, limpio: es por donde se mira
    copos.push({ x, y: Math.max(C.PISO, cy + entre(-5, 6)), z, t: -azar() * 0.4, vida: entre(C.VIDA[0], C.VIDA[1]), r: entre(C.R[0], C.R[1]), forma: Math.floor(azar() * 4), vx: entre(-1.2, 1.2) });
  }
  return revienta;
}

// ---- LAS ISLAS (22/12, el autor: "sumá los copos también en las islas") -------------------------------------------------------
// Alla el mapa es abierto y se vuela en cualquier rumbo: cada copo queda FIJO en el punto del mapa donde revento (x, y, z en metros, y
// absoluta) y no se corre con el avion ni con la camara. Misma forma, mismos numeros y mismo azar; los dibuja systems/islas/copos3d.js.
// EL TOPE ES UNO SOLO para todos los buques (C.MAX), y cada buque lleva su reloj: varios tirando lo espesan, no lo multiplican.
const mapa = [];
const relojes = new Map();
/** `P` = { x, z, yaw, alto (absoluta) } del avion; `buques` = los que te estan tirando: [{ id, x, z, u (0..1 que tan cerca), k (daño) }];
 *  `suelo(x, z)`. Devuelve cuantos reventaron en este cuadro. */
export function pasoMapa(dt, P, buques, suelo) {
  let revienta = 0;
  for (let i = mapa.length - 1; i >= 0; i--) {
    const c = mapa[i], antes = c.t;
    c.t += dt; c.x += c.vx * dt;
    if (antes < 0 && c.t >= 0) revienta++;
    if (c.t > c.vida) mapa.splice(i, 1);
  }
  const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  for (const b of buques) {
    const t = (relojes.get(b.id) ?? azar() * C.CADA_LEJOS) - dt;
    if (t > 0) { relojes.set(b.id, t); continue; }
    relojes.set(b.id, (C.CADA_LEJOS + (C.CADA_CERCA - C.CADA_LEJOS) * b.u) * entre(0.6, 1.5) / b.k);
    const n = 1 + Math.floor(azar() * (2 + b.u * 3.5)), lado = azar() < 0.5 ? -1 : 1;
    const l0 = lado * entre(C.LADO[0], C.LADO[1]), d0 = entre(C.ADELANTE[0], C.ADELANTE[1]), y0 = P.alto + entre(-3, 9);
    for (let i = 0; i < n && mapa.length < C.MAX; i++) {
      const d = d0 + entre(-26, 26);
      let l = l0 + entre(-9, 9);
      if (Math.abs(l) < C.LIBRE) l = lado * (C.LIBRE + azar() * 4);
      const x = P.x + sy * d + cy * l, z = P.z - cy * d + sy * l;
      if (Math.hypot(x - b.x, z - b.z) < C.LEJOS_DEL_CASCO) continue;   // (ni adentro ni pegado al buque)
      mapa.push({ x, y: Math.max(suelo(x, z) + C.PISO, y0 + entre(-5, 6)), z, t: -azar() * 0.4, vida: entre(C.VIDA[0], C.VIDA[1]), r: entre(C.R[0], C.R[1]), forma: Math.floor(azar() * 4), vx: entre(-1.2, 1.2) });
    }
  }
  return revienta;
}
export const enMapa = () => mapa;

/** Lo que ve el render (y las sondas). */
export const snapshot = () => copos;

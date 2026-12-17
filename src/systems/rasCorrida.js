// LA CORRIDA DEL RASANTE (RAS_LIBRE, 15/12). El autor: "un juego de esquive bueno y PROFUNDO como los de celular, aun sin
// disparar; disparar es opcion del jugador, pero idealmente se pasa TODO esquivando".
//
// Tres cosas, puras (sin stores: el orquestador pasa lo que hace falta y pone el sonido y los carteles):
//   1. LOS PATRONES — filas de fragatas y olas con UNA salida garantizada. El generador lleva la "linea segura" (`gx`) de
//      fila en fila y nunca la corre mas de lo que el avion alcanza de costado en el tiempo entre filas (RAS_CORRIDA.ALCANCE
//      es la fraccion de ese alcance que se usa: margen para el jugador). tools/ras_bot.mjs lo prueba con un bot que solo
//      esquiva, contra las mismas reglas de choque de systems/collision.js.
//   2. LOS ROCES — pasar cerca (sin tocar) de una fragata o por arriba de una ola, en cadena.
//   3. LA CUENTA — segundos y roces de la corrida, para el cartel del final.
import { RAS_CORRIDA, FLY_X, OLA_H, OLA_WZ, OLA_WZ_VAR, OLA_ROMP_HW } from '../data/tuning.js';
import { HULL_Y } from '../core/hitbox.js';

// LAS MEDIDAS DE CHOQUE, las mismas de systems/collision.js (core/hitbox.js): la fragata mata por el CASCO a ras (5 + la
// semi-envergadura 2,1 del avion, debajo de HULL_Y) y por el CASTILLO arriba (2 + 2,1, hasta su altura).
export const MAST_CASCO = 5 + 2.1, MAST_CASTILLO = 2 + 2.1, MAST_H = 6.5;
export const MAR_MAX = 1.9;   // el pico del mar de fondo (el plano promedia 1,1): contra eso se mide la ola

/** El alcance de costado del avion en `s` segundos arrancando quieto: acelera ACEL hasta TOPE (systems/flight.js). */
export function alcance(s, latK = 1) {
  const a = 115 * latK, v = 30 * latK, tA = v / a;
  return s <= tA ? 0.5 * a * s * s : 0.5 * a * tA * tA + v * (s - tA);
}

/** EL NIVEL de la corrida por los segundos que lleva: cada uno suma patrones al sorteo y aprieta huecos y distancias. */
export function nivel(seg) {
  const N = RAS_CORRIDA.NIVELES;
  let i = 0;
  for (let k = 0; k < N.length; k++) if (seg >= N[k].desde) i = k;
  return N[i];
}

const clampX = x => Math.max(-FLY_X + 6, Math.min(FLY_X - 6, x));

/**
 * UN PATRON. `seg` = segundos de corrida, `gx0` = donde quedo la linea segura del patron anterior (o el avion), `spd` =
 * la velocidad (u/s), `rnd` = el sorteo. Devuelve { filas: [{ dz, gx, items }], largo, gx, nombre }: `dz` contado desde
 * donde nace el patron, `gx` la linea segura de esa fila, `items` lo que se siembra ({ type:'mast', x } o
 * { type:'ola', kind, x, h, hw?, gapX?, gapW? }).
 */
export const SIN_BUQUES = ['rompiente', 'marejada'];   // (16/12) los patrones que son solo olas
/** `soloOlas` (16/12, el autor via DEMO: "en el tutorial la corrida tira barcos; tiene que respetar lo que permite el modo"):
 *  donde no van fragatas (la etapa las prohibe) solo salen los patrones de olas. */
export function patron(seg, gx0, spd, rnd, latK = 1, soloOlas = false) {
  const N = nivel(seg), tipos = soloOlas ? SIN_BUQUES : N.tipos, nombre = tipos[(rnd() * tipos.length) | 0];
  const C = RAS_CORRIDA, filas = [];
  const paso = N.paso;                                     // distancia entre filas (u)
  const saltoU = C.SALTO_S * Math.max(60, spd);           // lo que se vuela en SALTO_S: el aire antes y despues de un salto
  // lo que se puede correr la linea segura entre dos filas: una fraccion del alcance real
  const mueve = dz => alcance(dz / Math.max(60, spd), latK) * C.ALCANCE;
  let gx = gx0, dz = 0;
  const hacia = (dzF, quiere) => {                         // la proxima linea segura, alcanzable desde la anterior
    const m = mueve(dzF - dz);
    return clampX(Math.max(gx - m, Math.min(gx + m, quiere)));
  };
  // UNA PUERTA: fragatas de punta a punta con UN hueco de `ancho` centrado en `centro`
  const puerta = (centro, ancho) => {
    const items = [], borde = ancho / 2 + MAST_CASCO, sep = C.SEP_MAST;
    for (let x = centro - borde; x > -FLY_X - MAST_CASCO; x -= sep) items.push({ type: 'mast', x });
    for (let x = centro + borde; x < FLY_X + MAST_CASCO; x += sep) items.push({ type: 'mast', x });
    return items;
  };
  const lado = () => (rnd() < 0.5 ? -1 : 1);
  const sorteaX = () => (rnd() * 2 - 1) * (FLY_X - 10);
  const fila = (dzF, gxF, items) => { dz = dzF; gx = gxF; filas.push({ dz: dzF, gx: gxF, items }); };

  if (nombre === 'slalom') {
    // fragatas sueltas a un lado y al otro: la salida es el lado contrario, fila por fila
    let s = gx >= 0 ? -1 : 1;
    for (let i = 0; i < N.filas; i++) {
      // (el slalom da vuelta el costado en cada fila: frenar y volver cuesta mas que arrancar quieto — SLALOM_K del alcance)
      const z = (i + 1) * paso, m = alcance((z - dz) / Math.max(60, spd), latK) * C.ALCANCE * C.SLALOM_K;
      const g = clampX(Math.max(gx - m, Math.min(gx + m, s * C.SLALOM_X)));
      fila(z, g, [{ type: 'mast', x: g - s * (MAST_CASCO + N.hueco / 2) }]);
      s = -s;
    }
  } else if (nombre === 'puerta' || nombre === 'zigzag') {
    const n = nombre === 'puerta' ? 1 : N.filas;
    for (let i = 0; i < n; i++) {
      const z = (i + 1) * paso, g = hacia(z, sorteaX());
      fila(z, g, puerta(g, N.hueco));
    }
  } else if (nombre === 'rompiente') {
    // la ola parcial: se esquiva de costado — la salida es el lado lejano
    for (let i = 0; i < Math.max(1, N.filas - 1); i++) {
      const z = (i + 1) * paso * 1.6, s = lado(), g = hacia(z, s * (FLY_X - 7));
      const ox = clampX(g - Math.sign(g || 1) * C.ROMP_LIBRE);
      fila(z, g, [{ type: 'ola', kind: 'rompiente', x: ox, h: OLA_H.rompiente * 0.9, hw: OLA_ROMP_HW }]);
    }
  } else if (nombre === 'marejada') {
    // la de ancho completo: se SALTA (↑ y soltar) — o, si trae brecha, se pasa por la brecha
    const z = Math.max(paso * 1.4, saltoU), conBrecha = rnd() < 0.5, g = conBrecha ? hacia(z, sorteaX()) : gx;
    fila(z, g, [{ type: 'ola', kind: 'marejada', x: 0, h: OLA_H.marejada * N.olaK, ...(conBrecha ? { gapX: g, gapW: 9 } : {}), salto: !conBrecha }]);
  } else if (nombre === 'combo') {
    // salto + puerta: la marejada y, detras, una puerta — hay que caer del salto ya apuntando al hueco
    const z1 = Math.max(paso * 1.4, saltoU);
    fila(z1, gx, [{ type: 'ola', kind: 'marejada', x: 0, h: OLA_H.marejada * N.olaK, salto: true }]);
    const z2 = z1 + paso * 1.3, g = hacia(z2, sorteaX());
    fila(z2, g, puerta(g, N.hueco));
  } else if (nombre === 'embudo') {
    // dos hileras que se cierran hacia un hueco: se entra ancho y se sale fino
    const g = hacia(paso * N.filas, sorteaX());
    for (let i = 0; i < N.filas; i++) {
      const z = (i + 1) * paso, f = (i + 1) / N.filas, ancho = N.hueco + (FLY_X * 2 - N.hueco) * (1 - f) * 0.8;
      const gi = gx + (g - gx) * f;
      fila(z, gi, [{ type: 'mast', x: gi - ancho / 2 - MAST_CASCO }, { type: 'mast', x: gi + ancho / 2 + MAST_CASCO }]);
    }
  }
  // DESPUES DE UN SALTO, aire: el resorte te baja a 20 m/s y frenar eso para saltar otra vez lleva mas de medio segundo
  const ultSalto = filas.reduce((m, f) => (f.items.some(i => i.salto) ? f.dz : m), -1);
  const largo = Math.max((filas.length ? filas[filas.length - 1].dz : 0) + N.respiro, ultSalto >= 0 ? ultSalto + saltoU : 0);
  return { filas, largo, gx, nombre };
}

/** ¿Mata este item al avion en (x, y) con el item a `dz` de distancia en z? Las reglas de collision.js. */
export function mata(it, x, y, dz, base = MAR_MAX) {
  if (it.type === 'mast') {
    if (Math.abs(dz) > 3) return false;
    const dx = Math.abs(x - it.x);
    return (y < HULL_Y && dx < MAST_CASCO) || (y < MAST_H + 1 && dx < MAST_CASTILLO);
  }
  return y < base + bump(it, x, dz);
}
/** El bulto de una ola (core/sea.js olaBump, con el mismo espesor). */
export function bump(it, x, dz) {
  const wz = it.wz || OLA_WZ * (1 + (it.h / OLA_H[it.kind] - 1) * OLA_WZ_VAR);
  const gz = Math.exp(-(dz * dz) / (2 * wz * wz)), wx = x - (it.x || 0);
  let px = 1;
  if (it.hw) px = Math.exp(-(wx * wx) / (2 * it.hw * it.hw));
  if (it.gapW) px *= 1 - Math.exp(-((wx - it.gapX) ** 2) / (2 * it.gapW * it.gapW));
  return it.h * gz * px;
}

// ---------- LOS ROCES y LA CUENTA (estado de la corrida) ----------
let cadena = 0, ultimoRoce = -1e9, roces = 0, mejor = 0;
export function resetCorrida() { cadena = 0; ultimoRoce = -1e9; roces = 0; mejor = 0; }
/** UN ROCE: `margen` = lo que sobro al cruzar (ver `margen`). Devuelve { pts, cadena } si fue roce, o null. */
export function roce(o, margen, ahora) {
  if (margen <= 0 || margen > RAS_CORRIDA.ROCE_M) return null;
  cadena = ahora - ultimoRoce <= RAS_CORRIDA.CADENA_S ? cadena + 1 : 1;
  ultimoRoce = ahora; roces++; mejor = Math.max(mejor, cadena);
  const pts = RAS_CORRIDA.ROCE_PTS * Math.min(cadena, RAS_CORRIDA.CADENA_TOPE);
  return { pts, cadena };
}
/** El margen que sobro al cruzar `o` (u): de costado contra la fragata, por arriba contra la ola. null = no aplica. */
export function margen(o, x, y, base) {
  if (o.type === 'mast') {
    const dx = Math.abs(x - o.x);
    return y < HULL_Y ? dx - MAST_CASCO : y < MAST_H + 1 ? dx - MAST_CASTILLO : null;
  }
  if (o.type === 'ola' && o.kind !== 'gigante') {
    const b = bump(o, x, 0);
    if (b < 0.6) return null;                       // ni se acerco: no es una ola que hayas pasado
    return y - (base + b);
  }
  return null;   // (lo aereo ya tiene su roce en systems/collision.js: no se cuenta dos veces)
}
export const cuenta = () => ({ roces, mejor, cadena });

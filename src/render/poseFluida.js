// LA POSE FLUIDA ENTRE PIRUETAS (29/11, el autor: "mejorar la fluidez de los aviones entre pirueta y pirueta… desde todos
// los angulos y piruetas posibles. Probemos primero con uno y si esta ok lo implementamos con todos").
//
// SOLO EL DIBUJO. Las piruetas (systems/moves.js, islas.js) siguen clavando sus poses igual que siempre: misma duracion,
// mismas reglas, misma fisica. Lo que se arregla es como las MUESTRA render/plane.js, que tenia tres saltos:
//   · LA ACTITUD DE GOLPE: una pirueta pone `pitch`/`bank` en el primer cuadro (el high yo-yo arranca con la trompa a
//     fondo, el tonel endereza el alabeo en cero). El dibujo ahora persigue esos valores con un tope de velocidad
//     (`suavizaPose`) — llega en una o dos decimas, no en un cuadro. Fuera de pirueta no hace nada: el vuelo ya llega
//     con peso (systems/vuelo.js) y no se toca.
//   · LA HOJA DE GOLPE: de la fina (±14°) a la empinada (±32°) o a la cobra (40°) en un cuadro. Ahora la empinada espera a
//     que la trompa DIBUJADA llegue al tope de la fina (`steepEfectivo`), la cobra pasa por la empinada antes de la hoja 4
//     (`cobraHoja`), y todo cambio de hoja o de fila grande se funde (`fundido`): el cuadro de recien se apaga encima del
//     nuevo, como el FUNDIDO DE FILA del vuelo normal.
//   · (EL TONEL A SALTOS DE 15° se probo girando el cuadro de la hoja 8 lo que le faltaba —`restoGiro`— y se saco el 30/11:
//     rotar pixel art sin suavizado lo deforma, y la calidad del tonel bajaba notablemente. El tonel tampoco se funde.)
//
// Pura (sin canvas ni estado del juego): la mide tools/ en node y la usa render/plane.js.

/** Prendida para TODOS los aviones (29/11: probada en el A-4B y, con el OK del autor, pasada a los 26). `on` queda como
 *  perilla para comparar (la sonda `__poseFluida` de render/plane.js). */
export const POSE_FLUIDA = { on: true };

/** Tope de velocidad del dibujo durante una pirueta, en unidades de pose por segundo (pitch y bank van de -1 a 1).
 *  8/s: de nivelado a la trompa a fondo en 0,12 s. Mas rapido se vuelve a ver el salto; mas lento, la pose llega tarde. */
export const PF = {
  PITCH_V: 8, BANK_V: 9,
  STEEP_DESDE: 0.62,      // la empinada entra con la trompa dibujada a 0,62 (12,4° en la fina): el resto lo cubre el fundido
  COBRA_DESDE: 0.2,       // la cobra (hoja 4) — con menos, todavia es la fina / la empinada
  COBRA_EMPINADA: 0.34,   // …y hasta aca pasa por la empinada (32°) antes de la fila de 40° de la hoja 4
  FUNDE_HOJA: 0.13,       // s: cambio de hoja (otra camara, otra escala)
  FUNDE_FILA: 0.08,       // s: cambio de fila dentro de las hojas de pirueta (de 30° en 30°): corto, si no se ve doble
  COBRA_BAJA_V: 5,        // /s: lo mas rapido que BAJA la trompa de la cobra dibujada (la cobra que se va al cielo la
                          // soltaba de 100° a 0 en un cuadro; la bajada propia de la cobra es mas lenta y no se toca)
};

/** El estado del suavizado (uno por quien dibuja). */
export const crearPoseFluida = () => ({ p: 0, b: 0, c: 0, ok: false, vKey: '', vT: -9, vPrev: null, vCur: null, vCurT: -9, vDur: 0 });

/** Persigue `pitch`/`bank` con tope de velocidad mientras hay pirueta (`enMv`) y hasta alcanzarlos despues. Fuera de eso
 *  devuelve los valores tal cual. `cobra` (`mvCobra`) solo se frena al BAJAR, y solo durante la pirueta. */
export function suavizaPose(st, pitch, bank, dt, enMv, cobra = 0) {
  if (!st.ok || dt <= 0 || dt > 0.25) { st.p = pitch; st.b = bank; st.c = cobra; st.ok = true; return st; }
  st.c = enMv ? Math.max(cobra, st.c - PF.COBRA_BAJA_V * dt) : cobra;
  const dp = pitch - st.p, db = bank - st.b;
  if (!enMv && Math.abs(dp) < 0.02 && Math.abs(db) < 0.02) { st.p = pitch; st.b = bank; return st; }
  const mp = PF.PITCH_V * dt, mb = PF.BANK_V * dt;
  st.p += Math.max(-mp, Math.min(mp, dp));
  st.b += Math.max(-mb, Math.min(mb, db));
  return st;
}

/** ¿La pose empinada (hoja 2) se dibuja ya? Con la pose fluida, recien cuando la trompa dibujada va para ese lado y pasa
 *  STEEP_DESDE; si la pirueta no levanta la trompa (`pitch` 0 con `steep`), como siempre. */
export function steepEfectivo(fl, steep, pitchDib, pitchReal) {
  if (!fl || !steep) return steep;
  if (pitchReal * steep < PF.STEEP_DESDE) return steep;      // la pirueta no lo pide con la trompa: no hay a quien esperar
  return pitchDib * steep >= PF.STEEP_DESDE ? steep : 0;
}

/** Con que hoja se dibuja la COBRA (`mvCobra`, 0..1): 'fina' (todavia nada), 'empinada' (hoja 2, 32°) o 'cobra' (hoja 4).
 *  Sin la pose fluida, la de siempre: la hoja 4 apenas pasa de 0,05. El DERRAPE no entra aca: tiene su fila propia. */
export function cobraHoja(fl, mvCobra, derrape) {
  if (!(mvCobra > 0.05)) return 'fina';
  if (!fl || derrape) return 'cobra';
  return mvCobra < PF.COBRA_DESDE ? 'fina' : mvCobra < PF.COBRA_EMPINADA ? 'empinada' : 'cobra';
}

/** La fila de la hoja 4 para la cobra: 40°, 75° o 100°. Con la pose fluida, la mas cercana al angulo (~100·mvCobra);
 *  sin ella, los cortes de siempre. */
export function filaCobra(fl, mvCobra) {
  if (!fl) return mvCobra < 0.45 ? 0 : mvCobra < 0.85 ? 1 : 2;
  return mvCobra < 0.575 ? 0 : mvCobra < 0.875 ? 1 : 2;
}

/** EL FUNDIDO ENTRE VISTAS. `key` nombra la vista de este cuadro (hoja + fila); `cuadro` es lo que se dibujo
 *  ({img, sx, sy, sw, sh, dx, dy, dw, dh, rot}). Cuando la vista cambia, el cuadro de recien queda de fantasma y se
 *  apaga en `dur` s. Devuelve el fantasma a dibujar encima (con su `a`) o null. `grande` = cambio de hoja. */
export function fundido(st, fl, key, cuadro, ahora, grande) {
  let out = null;
  // (un cuadro viejo — el avion no se dibujo un rato: muerto, una escena — no se funde: apareceria de la nada)
  if (fl && st.vCur && key !== st.vKey && ahora - st.vCurT < 0.2) {
    st.vPrev = st.vCur; st.vT = ahora; st.vDur = grande ? PF.FUNDE_HOJA : PF.FUNDE_FILA;
  }
  if (fl && st.vPrev) {
    const u = (ahora - st.vT) / st.vDur;
    if (u >= 1 || u < 0) st.vPrev = null;
    else out = { ...st.vPrev, a: (1 - u) * (1 - u) };
  }
  st.vKey = key; st.vCur = cuadro; st.vCurT = ahora;
  if (!fl) st.vPrev = null;
  return out;
}

/** Lo que el cuadro del TONEL (hojas de 24 columnas, una cada 15°) tiene que girar en pantalla para llegar al angulo
 *  real: entre -7,5° y 7,5°. */
export const restoGiro = (giro, col) => {
  let r = giro - col * Math.PI / 12;
  r -= Math.round(r / (Math.PI * 2)) * Math.PI * 2;
  return r;
};

// LAS RAFAGAS DE COSTADO DE LA FASE (`rafagas`, 23/11 EL INVINCIBLE; 13/12 rehechas, el autor: "el viento creo hace que se
// pierda el control del avion muy seguido y es molesto, no se entiende por que sucede ni como evitarlo. Reducirlo,
// espaciarlo… y que el viento varie segun altura: si veo que me molesta mucho el viento, bajo o subo"; "el viento es
// insoportable"). Antes: dos senos cruzados SIN PAUSA, 70 m/s² × hasta 1,33 (≈93 en el pico, mas que los 70 de la MIRA:
// en el pico el viento le ganaba al control) a cualquier altura. Ahora: EPISODIOS sueltos con calma en el medio, un tope
// que el control siempre puede (data/tuning.js RAFAGAS) y CALMA AL RAS: bajar a la ola es como se le escapa.
// Puro: el estado vive en `st` (lo crea rafagasNuevo) y el azar entra por `rnd`.
import { RAFAGAS as R } from '../data/tuning.js';

export const rafagasNuevo = () => ({ t: 0, prox: R.PRIMERA, dur: 0, u: -1, dir: 1, tr: 0 });

/** Cuanto pega a esta altura, 0..1: RAS.K abajo de RAS.CALMA m, sube hasta 1 en RAS.LLENO. */
export function rafagaAltura(y) {
  const C = R.RAS;
  if (y <= C.CALMA) return C.K;
  if (y >= C.LLENO) return 1;
  const u = (y - C.CALMA) / (C.LLENO - C.CALMA);
  return C.K + (1 - C.K) * u * u * (3 - 2 * u);
}

/** Un paso. `raf` la intensidad de la fase (0..1), `y` la altura. Devuelve { ax: m/s² de costado (+ derecha), ay: m/s²
 *  de sube y baja, g: -1..1 el empuje sin la altura (para las lineas de viento), act: 0..1 cuanto sopla ahora, k: el de
 *  la altura }. */
export function rafagasPaso(st, dt, raf, y, rnd = Math.random) {
  st.t += dt;
  const k = rafagaAltura(y);
  let env = 0;
  if (st.u >= 0) {
    st.u += dt / st.dur;
    if (st.u >= 1) { st.u = -1; st.prox = R.CADA[0] + rnd() * (R.CADA[1] - R.CADA[0]); }
    else { const s = Math.sin(Math.PI * st.u); env = s * s; }
  } else {
    st.prox -= dt;
    if (st.prox <= 0) { st.u = 0; st.dur = R.DURA[0] + rnd() * (R.DURA[1] - R.DURA[0]); st.dir = rnd() < 0.5 ? -1 : 1; st.tr = rnd() * 6; }
  }
  // dentro de la rafaga, un rulo chico encima (no es una pared lisa); nunca pasa de 1
  const g = st.dir * env * (1 - R.RULO + R.RULO * Math.sin(st.t * 5.1 + st.tr));
  return { ax: g * raf * k * R.EMPUJE, ay: env * raf * k * R.BOB * Math.sin(st.t * 3.4 + st.tr), g: g * raf * k, act: env * raf, k };
}

// EL PULSO: la matematica PURA de la prueba — escalada, pool y armado de secuencias.
//
// Mismo lugar y misma razon que core/squad.js: cero dependencias, cero estado, y por eso se puede
// probar en node (`npm run unit`). Lo que decide CUAN dificil es la prueba de un nivel no puede
// vivir enterrado adentro del sistema: es la perilla que hay que poder verificar sin abrir el
// juego. systems/pulso.js es el que tiene estado y sonido; esto es solo cuentas.
//
// La unidad de dificultad es `t01`: el avance de campaña normalizado 0..1 (mision 1 = 0, ultima
// = 1). Se elige asi y no "numero de nivel" porque los modos tienen largos distintos — CICLO y
// PATRIA entran con su propia fraccion sin que estas cuentas sepan de misiones.
import { EXO_DIF, PULSO, PULSO_PREMIO, COMPASES, REMATE, POOL_BASICO } from '../data/pulso.js';
import { moveAllowed } from '../data/upgrades.js';

const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, f) => a + (b - a) * f;

/** Margen (segundos) de UN compas: escala con el avance y se achica con el grado de flak. */
export function beatFor(t01, flak) {
  const base = lerp(PULSO.T_BEAT[0], PULSO.T_BEAT[1], clamp01(t01));
  const k = PULSO.FLAK_T[Math.max(0, Math.min(PULSO.FLAK_T.length - 1, flak | 0))];
  return base * k;
}

/** Cuantas PIRUETAS pide la secuencia (sin contar el remate). `dz` era el ajuste de la zona
 *  (la brava pedia una mas); la zona se fue el 15/9 y el parametro queda porque el largo por
 *  MISION —que es lo que va a venir de la historia— entra por la misma puerta. */
export function barsFor(t01, dz) {
  const n = Math.round(lerp(PULSO.BARS[0], PULSO.BARS[1], clamp01(t01))) + (dz | 0);
  return Math.max(0, n);
}

/** ¿Se perdona un error en esta secuencia? Escala por nivel, no por dificultad (no existe). */
export const errFor = t01 => (clamp01(t01) <= PULSO.ERR_LV ? 1 : 0);

/** El pool de compases DISPONIBLES (regla 1: el examen toma lo aprendido).
 *
 *  En campaña sale de la libreta del Pichon: si todavia no aprendio ninguna pirueta el pool queda
 *  VACIO — y eso no es un bug, es la regla llevada hasta el final. Una secuencia sin piruetas es
 *  solo el remate: en la primera mision el examen es soltar bien, que es exactamente lo unico que
 *  el juego enseño hasta ahi. Fuera de campaña se usa el pool basico (no hay libreta que respetar).
 */
export function poolFor({ campaign, owned, off } = {}) {
  if (!campaign) return COMPASES.filter(c => POOL_BASICO.includes(c.seq));
  return COMPASES.filter(c => moveAllowed(c.move, { campaign: true, owned: owned || [], off }));
}

/** Arma UNA secuencia: `n` piruetas del pool + el remate, sin repetir maniobra seguida.
 *  `rnd` se inyecta (Math.random por defecto) para que el test sea determinista. */
export function armar(pool, n, rnd = Math.random) {
  const seqs = [];
  let last = null;
  for (let i = 0; i < n && pool.length; i++) {
    const cand = pool.filter(c => c.move !== last);
    const from = cand.length ? cand : pool;
    const c = from[Math.min(from.length - 1, Math.floor(rnd() * from.length))];
    seqs.push(c.seq); last = c.move;
  }
  seqs.push(REMATE.seq);
  return seqs;
}

// ---------------- EL PREMIO (Q3) ----------------
// Tambien es cuenta pura, y por la misma razon que la escalada: si el premio se desbalancea no da
// error ni se ve — el climax simplemente pasa a pagar de mas o de menos, y eso solo se descubre
// mirando el recuento de diez misiones. Aca se prueba en un segundo.

/** PAR de tiempo de una secuencia: cuanto tendria que tardar el que no duda.
 *  `n` compases × su margen × PAR. Sale del margen VIGENTE (que ya trae el nivel y el flak), asi
 *  que el sello de velocidad es igual de alcanzable en la primera mision que en la ultima. */
export const parSecsFor = (n, beatMax) => Math.max(0, n) * Math.max(0, beatMax) * PULSO_PREMIO.PAR;

/** Los SELLOS del premio (plan §3). `secs` es el tiempo REAL desde que arranco la secuencia.
 *
 *  ERAN TRES. El tercero —ZONA BRAVA— premiaba haber elegido el blanco dificil, y se fue con la
 *  zona (15/9): no se puede premiar una decision que el jugador ya no toma. Quedan los dos que
 *  miden la MANO, que es lo unico que el Pulso pregunta. */
export function sellosDe({ errs, secs, par } = {}) {
  return {
    limpio: !(errs > 0),
    rapido: secs > 0 && par > 0 && secs <= par,
  };
}

/** Puntos del climax: la base por lo que sumaron los sellos. Entra al recuento de la mision como
 *  una fila mas (game.js), no como una moneda aparte. `base` era la paga de la zona elegida; hoy
 *  es una sola (PULSO_IMPACTO.pts) porque no hay nada que elegir. */
export function puntosDe(base, s) {
  base = base || 0;
  const k = 1
    + (s && s.limpio ? PULSO_PREMIO.LIMPIO : 0)
    + (s && s.rapido ? PULSO_PREMIO.RAPIDO : 0)
    ;
  return Math.round(base * k);
}

/** Cuantos sellos se llevo (0..SELLOS_MAX): el numero que se muestra en el recuento. Son dos —limpio y rapido—
 *  desde que se borro la zona brava (9dcc01c2); el recuento decia "/3" igual (6/12). */
export const SELLOS_MAX = 2;
export const sellosN = s => (s ? (s.limpio ? 1 : 0) + (s.rapido ? 1 : 0) : 0);

// ---------------- EL EXOCET: la combinacion segun la distancia (23/12, data/pulso.js EXO_DIF) ----------------
const EJE = { u: ['d', ['l', 'r']], d: ['u', ['l', 'r']], l: ['r', ['u', 'd']], r: ['l', ['u', 'd']] };
/** Las tres combinaciones (distancia, rumbo, altura) para un lanzamiento a `k` (0 cerca, 1 lejos). `azar` se pasa en los tests. */
export function exoCombos(k, azar = Math.random) {
  const E = EXO_DIF, [min, max] = E.ITEM, uno = l => l[Math.min(l.length - 1, Math.floor(azar() * l.length))];
  const dif = clamp01(clamp01(Number.isFinite(k) ? k : 0.5) + (azar() * 2 - 1) * E.AZAR);
  const total = Math.max(min * 3, Math.min(max * 3, Math.round(lerp(E.TECLAS[0], E.TECLAS[1], dif))));
  const n = [0, 1, 2].map(() => Math.floor(total / 3)), i0 = Math.floor(azar() * 3) % 3;
  for (let i = 0; i < total % 3; i++) n[(i0 + i) % 3]++;
  if (azar() < E.DISPAR) { const a = Math.floor(azar() * 3) % 3, b = (a + 1 + Math.floor(azar() * 2) % 2) % 3; if (n[a] > min && n[b] < max) { n[a]--; n[b]++; } }
  const repite = E.REPITE * Math.max(0, 1 - dif / E.SIN_REPETIR), gira = lerp(E.GIRA[0], E.GIRA[1], dif);
  let p = null, pp = null;
  return n.map(m => Array.from({ length: m }, () => {
    let t; if (!p) t = uno(['u', 'd', 'l', 'r']); else if (azar() < repite) t = p; else if (azar() < gira) { const o = EJE[p][1], q = o.filter(v => v !== pp); t = uno(q.length ? q : o); } else t = EJE[p][0];
    pp = p; p = t; return t;
  }));
}

// LA RUTA — el estado de la corrida (docs/sistemas/PLAN_NAFTA_ALCANCE.md §3.3, fase N1).
//
// La MATEMATICA vive en core/ruta.js, que es puro y lo prueba `npm run unit`. Aca vive lo que tiene
// estado: la ruta de la mision en curso, ya anclada a sus fases y a su objetivo. Misma division que
// core/fases.js ↔ systems/fases.js, y se arma en el mismo lugar (`setRunObjective`) por el mismo
// motivo: las fracciones no significan nada sin su objetivo.
//
// UNA MISION SIN `ruta` ES TODAS LAS DE HOY: `hay()` da falso, nadie lee nada, y el juego es el de
// siempre hasta el ultimo decimal.
import { anclas, validarRuta, posKm, kmPorMetro, lineasRadar, techoAlcance, fraccionDeKm } from '../core/ruta.js';
import { run } from '../core/run.js';
import { FLY_TOP, RUTA_RADAR_RAMPA_M } from '../data/tuning.js';

let ruta = null;      // el dato de la mision (null = sin ruta)
let marcas = null;    // sus anclas contra las fases
let objetivo = 0;
let lineas = null;     // el horizonte de radar en fracciones: { entra, sale }
let libre = 0;         // LA ZONA LIBRE del arranque (modos sueltos): hasta este metro, ni radar ni siembra
let retenido = false;  // EL RADAR RETENIDO (la Chancha al rojo, 23/11): la linea de la ida espera a `soltarRadar`
// EL RADAR DEL CICLO (17/12, el autor via DEMO: "ZONA DE RADAR salio con la placa en FUERA DE RADAR"): en CICLO DE MUERTE la
// linea del radar es la del RITMO del ciclo (la calma hasta CICLO_RITMO.CHILL del tramo, game.js), no la de la ruta real de
// la mision —que caia en otro lado, o faltaba y el radar estaba siempre—. Fraccion del objetivo, o null fuera del ciclo
let ciclo = null;

/** Le pasa a la corrida la ruta de la mision. Una ruta invalida NO se usa (y se avisa por consola):
 *  mejor el juego de siempre que km inventados. El unit test la ataja antes de llegar aca. */
export function setRuta(r, fases, obj) {
  ruta = null; marcas = null; lineas = null; libre = 0; retenido = false; ciclo = null; objetivo = obj > 0 ? obj : 0;
  if (!r || !objetivo) return null;
  const e = validarRuta(r, fases);
  if (e.length) { console.warn('[ruta] invalida, se ignora: ' + e.join(' · ')); return null; }
  ruta = r; marcas = anclas(r, fases); lineas = lineasRadar(r, marcas);
  return ruta;
}

export const hay = () => !!ruta;
/** CICLO: la linea del radar pasa a ser la fraccion `f` del objetivo (ver `ciclo`). Va despues de setRuta. */
export const setCiclo = f => { ciclo = f > 0 ? f : null; };
export const cicloActivo = () => ciclo !== null;

/** LA ZONA LIBRE (data/modos_sueltos.js ARRANQUE): al tomar el control, hasta el metro `m` no hay radar (el
 *  techo se va arriba de todo y el HUD dice FUERA DE RADAR) ni se siembra nada (systems/spawn.js). */
export const setLibre = m => { libre = m > 0 ? m : 0; };
export const libreHasta = () => libre;
export const enLibre = () => libre > 0 && run.dist < libre;
export const dato = () => ruta;

/** Los km de la ruta en la fraccion `p` del objetivo. */
export const kmEn = p => (ruta ? posKm(p, marcas) : 0);

/** EL RADAR RETENIDO (EL INVINCIBLE, 23/11, el autor: "la zona de radar recien unos 5 o 10 segundos despues de
 *  cargar"): mientras esta retenido, la linea de la ida no llega aunque se la pase. `soltarRadar()` la corre a
 *  donde estas (si ya la habias pasado), y desde ahi el techo baja con su rampa de siempre. */
export function retenerRadar() { if (ciclo !== null || (ruta && lineas && lineas.entra > 0)) retenido = true; }
export const radarRetenido = () => retenido;
export function soltarRadar() {
  if (!retenido) return;
  retenido = false;
  if (ciclo !== null) { ciclo = Math.max(ciclo, Math.max(0, run.dist) / objetivo); return; }
  lineas = { ...lineas, entra: Math.max(lineas.entra, Math.max(0, run.dist) / objetivo) };
}

/** LA FRACCION DEL PASILLO en la que cae el km `km` de la ida (la inversa de `kmEn`). La cinta de arriba dibuja en
 *  fracciones del pasillo —en TIEMPO de vuelo— y no en km: ver hud.js drawObjectiveBar. */
export const frDeKm = km => (ruta ? fraccionDeKm(Math.max(0, Math.min(ruta.blancoKm, km)), marcas) : 0);

/** LOS CORTES DE SECTOR de la ida, en km (29/11, la cinta por sectores: ver game.js `cintaRuta`): los km de cada
 *  ancla entre la base y el blanco, sin las puntas. Cada sector tiene su propia compresion (km por metro). */
export const cortesIda = () => (ruta ? marcas.filter(a => a.p > 0 && a.p < 1).map(a => a.km) : []);

/** Km recorridos desde la base, ahora. */
export const pos = () => (ruta ? posKm(Math.max(0, run.dist) / objetivo, marcas) : 0);

/** Cuanto falta al blanco (la ida; 0 pasado el buque). */
export const alBlanco = () => (ruta ? Math.max(0, ruta.blancoKm - pos()) : 0);

/** Cuanto falta para casa en la vuelta (desde el blanco hasta la base: la misma distancia). */
export const aCasa = () => (ruta ? Math.max(0, 2 * ruta.blancoKm - pos()) : 0);

/** Cuantos km reales vale un metro de pasillo aca (la compresion del tramo vigente). */
export const kmPorM = () => (ruta ? kmPorMetro(Math.max(0, run.dist) / objetivo, marcas, objetivo) : 0);

// ---------- EL RADAR CON ALCANCE (PLAN_NAFTA_ALCANCE §3.4, N2) ----------

/** ¿El radar enemigo llega hasta aca? Sin ruta, siempre (el juego de siempre). Con ruta, solo entre
 *  la linea de `radarKm` de la ida y la de la vuelta. */
export function enAlcance() {
  if (enLibre()) return false;
  if (ciclo !== null) return !retenido && objetivo > 0 && Math.max(0, run.dist) / objetivo >= ciclo;
  if (!ruta) return true;
  if (retenido) return false;
  const p = Math.max(0, run.dist) / objetivo;
  return p >= lineas.entra && (lineas.sale === null || p < lineas.sale);
}

/** LA SALIDA DEL RADAR en la vuelta (la linea que cierra el escape): a que metro del pasillo, y cuantos km faltan. null si no hay. */
export const salidaM = () => (ruta && lineas && lineas.sale !== null ? lineas.sale * objetivo : null);
export const aSalidaKm = () => (ruta && ruta.radarKm ? Math.max(0, ruta.blancoKm + ruta.radarKm - pos()) : 0);

/** DONDE EMPIEZA EL RADAR DE VERDAD, en metros del pasillo (19/12, la banda verde de la cinta): la MISMA linea que mira `enAlcance`
 *  —la del ritmo en el CICLO, la de la ruta, o 0 si esta desde el despegue— y nunca antes de que termine la zona libre. */
export const entraM = () => Math.max(libre, ciclo !== null ? ciclo * objetivo : ruta && lineas ? lineas.entra * objetivo : 0);

/** El techo del radar corregido por el alcance. Lo aplica `techoRadar()` de systems/fases.js, que
 *  es la puerta unica del techo: detector, red, tinte, estrellas y HUD leen de ahi. Sin ruta
 *  devuelve el mismo numero que recibe. */
export function techo(t) {
  if (retenido) return FLY_TOP;   // (el radar retenido: arriba de todo, nadie te ve)
  const base = ruta ? techoAlcance(t, run.dist, objetivo, lineas, FLY_TOP, RUTA_RADAR_RAMPA_M) : t;
  if (!libre || run.dist >= libre + RUTA_RADAR_RAMPA_M) return base;
  // la zona libre: sin techo, y al salir el techo baja en rampa (como al cruzar el horizonte de una ruta)
  const k = Math.max(0, Math.min(1, (run.dist - libre) / Math.max(1, RUTA_RADAR_RAMPA_M)));
  return FLY_TOP + (base - FLY_TOP) * k;
}

// __rutaDbg (QUITAR): el alcance del radar en este metro
if (typeof window !== 'undefined') window.__rutaDbg = () => JSON.stringify({ hay: !!ruta, en: enAlcance(), p: +(Math.max(0, run.dist) / (objetivo || 1)).toFixed(3), lineas });

// LAS ESTADISTICAS DEL JUGADOR (21/12, el autor via DEMO: "agregar un punto de menu con el detalle del puntaje actual del jugador en
// detalle de cada mision y demas, tiempos y cosas asi interesantes de datos del jugador"; aprobada la propuesta: "Yes, all of it").
// La pantalla ESTADISTICAS del menu principal (render/menus.js drawEstadisticas) dibuja lo que se anota aca.
//
// EL ESTADO VIVE ACA (regla de core/state.js): este modulo es el unico que toca `rasante_estadisticas`; game.js anota con
// `tramo()` y `corrida()` y lee con `leer()`. Las herramientas y las pruebas no anotan: eso lo decide game.js (sinRastro), igual
// que con los puntos de la cuenta.
//
// QUE SE ANOTA. Una CORRIDA es una salida que termina (cumplida, derribado, o se salio de VIENTOS / LAS ISLAS desde la pausa). Un
// TRAMO es un pedazo de corrida: en CICLO cada buque reinicia los contadores de la corrida (reset), asi que cada buque hundido
// se anota como tramo y el ultimo cierra la corrida. Forma:
//   { v, desde, corridas, cumplidas, segs, km, aire, tierra, harriers, disparos, impactos, roces, esquives, rasMax, buques,
//     eyecciones, aterrizajes, perfectos,
//     misiones: { <id>: { int, ok, mejor, est, tMin, tMax, km } },   (r1..r6 del libro, patria, ciclo, vientos*, contrarreloj, islas)
//     aviones:  { <key>: { segs, salidas, mejor } } }
// LO DE ANTES (lo que ya guardaba el juego antes de este registro) se toma una sola vez, al crearlo: los segundos por avion y los
// Harrier del album, el record de POR LA PATRIA y los de VIENTOS. Lo demas arranca en cero.

const KEY = 'rasante_estadisticas';
const VIENTOS = ['vientos', 'vientos_pasa', 'vientos_tiro', 'vientos_paz'];

let cache = null, mock = null;

const num = v => (Number.isFinite(+v) ? +v : 0);
function vacio() {
  return { v: 1, desde: Date.now(), corridas: 0, cumplidas: 0, segs: 0, km: 0, aire: 0, tierra: 0, harriers: 0, disparos: 0,
    impactos: 0, roces: 0, esquives: 0, rasMax: 0, buques: 0, eyecciones: 0, aterrizajes: 0, perfectos: 0, misiones: {}, aviones: {} };
}
const leerLS = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
/** Lo que el juego ya guardaba antes de que existiera este registro. */
function deAntes(e) {
  try {
    const seg = JSON.parse(leerLS('rasante_album_seg')) || {};
    for (const k in seg) { e.aviones[k] = { segs: num(seg[k]), salidas: 0, mejor: 0 }; e.segs += num(seg[k]); }
  } catch (x) { }
  e.harriers = num(leerLS('rasante_album_harriers'));
  const pat = num(leerLS('rasante_frontal_best'));
  if (pat > 0) mision(e, 'patria').mejor = pat;
  for (const id of VIENTOS) { const b = num(leerLS('rasante_vientos_best_' + id)); if (b > 0) mision(e, id).mejor = b; }
  return e;
}
function load() {
  if (cache) return cache;
  let raw = null;
  try { raw = JSON.parse(leerLS(KEY)); } catch (e) { raw = null; }
  if (raw && typeof raw === 'object' && raw.v) {
    cache = Object.assign(vacio(), raw);
    cache.misiones = raw.misiones || {}; cache.aviones = raw.aviones || {};
  } else { cache = deAntes(vacio()); persist(); }
  return cache;
}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { } }
function mision(e, id) { return e.misiones[id] || (e.misiones[id] = { int: 0, ok: 0, mejor: 0, est: 0, tMin: 0, tMax: 0, km: 0 }); }
function avion(e, k) { return e.aviones[k] || (e.aviones[k] = { segs: 0, salidas: 0, mejor: 0 }); }

/** Suma los contadores de un pedazo de vuelo. `d` = { segs, km, aire, tierra, harriers, disparos, impactos, roces, esquives, rasMax,
 *  buques, eyecciones, avion } (todos opcionales). */
function sumar(e, d) {
  for (const k of ['segs', 'km', 'aire', 'tierra', 'harriers', 'disparos', 'impactos', 'roces', 'esquives', 'buques', 'eyecciones']) e[k] += num(d[k]);
  e.rasMax = Math.max(e.rasMax, num(d.rasMax));
  if (d.avion) avion(e, d.avion).segs += num(d.segs);
}

/** UN TRAMO de una corrida que sigue (CICLO: el buque hundido antes del siguiente). */
export function tramo(d) { const e = load(); sumar(e, d); persist(); }

/** FIN DE UNA CORRIDA. `d` = lo de tramo() mas { mision, cumplida, puntos, estrellas, tTotal, kmTotal, aterrizo: 0..4 }.
 *  `tTotal` / `kmTotal`: lo que duro la corrida entera (en CICLO, todos los tramos), para los records de la mision. */
export function corrida(d) {
  const e = load();
  sumar(e, d);
  e.corridas++;
  if (d.cumplida) e.cumplidas++;
  if (d.aterrizo) { e.aterrizajes++; if (d.aterrizo >= 4) e.perfectos++; }
  const pts = Math.floor(num(d.puntos)), t = num(d.tTotal != null ? d.tTotal : d.segs), km = num(d.kmTotal != null ? d.kmTotal : d.km);
  if (d.mision) {
    const m = mision(e, d.mision);
    m.int++;
    m.mejor = Math.max(m.mejor, pts);
    m.est = Math.max(m.est, num(d.estrellas));
    m.tMax = Math.max(m.tMax, t);
    m.km = Math.max(m.km, km);
    if (d.cumplida) { m.ok++; if (t > 0 && (!m.tMin || t < m.tMin)) m.tMin = t; }
  }
  if (d.avion) { const a = avion(e, d.avion); a.salidas++; if (!String(d.mision || '').startsWith('vientos')) a.mejor = Math.max(a.mejor, pts); }
  persist();
}

/** Lo anotado (o el de MUESTRA, si esta puesto). Solo lectura: no se modifica lo que devuelve. */
export function leer() { return mock || load(); }

/** LA MUESTRA (para capturas y pruebas): datos inventados que la pantalla muestra en lugar de los reales, SIN guardarse.
 *  `on` false la saca. */
export function muestra(on = true) {
  if (!on) { mock = null; return null; }
  const av = (segs, salidas, mejor) => ({ segs, salidas, mejor });
  const mi = (int, ok, mejor, est, tMin, tMax, km) => ({ int, ok, mejor, est, tMin, tMax, km });
  mock = Object.assign(vacio(), {
    desde: Date.UTC(2026, 10, 27, 15), corridas: 214, cumplidas: 61, segs: 41870, km: 6234, aire: 482, tierra: 913, harriers: 57,
    disparos: 38110, impactos: 14392, roces: 1288, esquives: 2304, rasMax: 6, buques: 23, eyecciones: 31, aterrizajes: 18, perfectos: 7,
    misiones: {
      r6: mi(12, 5, 48210, 4, 412, 655, 98), r1: mi(9, 4, 39870, 3, 388, 520, 87), r2: mi(15, 3, 35120, 3, 501, 702, 110),
      r3: mi(7, 2, 28400, 2, 455, 610, 92), r5: mi(11, 1, 22890, 2, 640, 640, 120), r4: mi(3, 0, 9450, 0, 0, 301, 41),
      patria: mi(64, 0, 61230, 4, 0, 1104, 188), ciclo: mi(29, 0, 74400, 0, 0, 1630, 240),
      vientos: mi(18, 0, 15600, 0, 0, 420, 71), vientos_pasa: mi(6, 0, 8800, 0, 0, 300, 50), vientos_tiro: mi(4, 0, 7300, 0, 0, 280, 45),
      vientos_paz: mi(5, 0, 3100, 0, 0, 900, 140), contrarreloj: mi(11, 0, 0, 0, 0, 180, 62), islas: mi(8, 0, 0, 0, 0, 1820, 260),
    },
    aviones: { sky: av(15400, 88, 74400), dagger: av(9100, 47, 61230), supere: av(5200, 21, 48210), a4c: av(4300, 19, 39870),
      a4q: av(2800, 14, 22890), pucara: av(2100, 12, 18200), herc: av(1500, 6, 9450), mb339: av(900, 5, 12100), neptune: av(570, 2, 6800) },
  });
  return mock;
}

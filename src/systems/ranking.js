// LOS RANKINGS (30/11, el autor: "un LEADERBOARD en el menu: jugadores por puntos totales, luego por mision y finalmente
// separados por avion"; "solo Steam nativo"; "que no sea hackeable facilmente"). Las tablas viven en Steam
// (electron/steam_ranking.js); aca se decide QUE se sube y a cual, y se guarda lo ultimo que se bajo para dibujarlo.
//
// TRES TABLAS, todas "la mejor marca":
//   TOTAL                     los puntos acumulados de la cuenta (`rasante_puntos`: todo lo que sumaste en todas)
//   MISION_<id>               la mejor corrida de esa mision (r1..r6 del libro, PATRIA, CICLO)
//   MISION_<id>_<avion>       la mejor de esa mision con ese avion (POR MISION, con un avion elegido)
//   AVION_<avion>             la mejor con ese avion en cualquier mision (POR AVION; 30/11, el autor: "por avion es literal
//                             solo por avion")
// El NOMBRE es el APODO que se pone la primera vez (render/arranque.js), y si una fila no lo trae, el de Steam.
//
// QUE NO SEA FACIL DE TRUCAR: Steam firma QUIEN sube (nadie sube a nombre de otro). El numero lo sube el juego, asi
// que antes de mandarlo se descarta lo imposible (ver `creible`); lo que igual se cuele se borra a mano desde el panel
// de socio de Steam. Blindarlo del todo pide un servidor que recalcule — el autor eligio Steam nativo.
import { LIBRO_VUELO } from '../data/libro_vuelo.js';
import { PLANES } from '../data/planes.js';
import { tx } from '../core/i18n.js';

const api = () => (typeof window !== 'undefined' && window.rasanteSteam && window.rasanteSteam.rankingBajar ? window.rasanteSteam : null);
/** ¿Hay rankings? (solo el build de Steam, con Steam abierto) */
export const hay = () => { const s = api(); try { return !!(s && s.estado().activo); } catch (e) { return false; } };

// LO CREIBLE: una corrida de menos de RANK.MIN_S no sube; ni un puntaje que crezca mas rapido que RANK.PTS_S por segundo
// de vuelo (el techo del juego honesto, con margen), ni un total que salte mas de lo que dio la corrida.
export const RANK = { MIN_S: 20, PTS_S: 400, TOPE: 50000000 };
export function creible(puntos, segs) {
  if (!Number.isFinite(puntos) || puntos <= 0 || puntos > RANK.TOPE) return false;
  if (!Number.isFinite(segs) || segs < RANK.MIN_S) return false;
  return puntos <= segs * RANK.PTS_S;
}

const limpio = s => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
export const tablaTotal = () => 'TOTAL';
export const tablaMision = m => 'MISION_' + limpio(m);
export const tablaAvion = (m, a) => 'MISION_' + limpio(m) + '_' + limpio(a);
export const tablaPorAvion = a => 'AVION_' + limpio(a);
/** Todos los aviones que tienen ranking (los de cualquier mision), en el orden de data/planes.js. */
export function aviones() {
  const usados = new Set(misiones().flatMap(m => m.aviones));
  return PLANES.filter(p => usados.has(p.key)).map(p => p.key);
}

/** Las misiones que tienen ranking, en el orden del libro, y despues los modos sueltos. */
export function misiones() {
  const lib = LIBRO_VUELO.map(m => ({ id: m.id, nombre: tx(m.name), aviones: [...new Set((m.aviones || []).map(a => a.plane))] }));
  const todos = PLANES.filter(p => !p.prox).map(p => p.key);
  return [...lib,
    { id: 'patria', nombre: tx({ es: 'POR LA PATRIA', en: 'FOR THE HOMELAND' }), aviones: todos },
    { id: 'ciclo', nombre: tx({ es: 'CICLO DE MUERTE', en: 'DEATH CYCLE' }), aviones: todos },
    // (4/12: VIENTOS DEL ATLANTICO · DESTREZA, los aros — solo con el Skyhawk)
    { id: 'vientos', nombre: tx({ es: 'VIENTOS DEL ATLÁNTICO · DESTREZA', en: 'ATLANTIC WINDS · SKILL' }), aviones: ['sky'] },
    // (5/12, el autor: la pregunta de DESTREZA — solo atravesar / solo disparos / ambas —: cada una con su tabla, para que los
    // puntajes se comparen parejo; AMBAS sigue en la de arriba)
    { id: 'vientos_pasa', nombre: tx({ es: 'VIENTOS · DESTREZA · SOLO ATRAVESAR', en: 'WINDS · SKILL · FLY-THROUGH ONLY' }), aviones: ['sky'] },
    { id: 'vientos_tiro', nombre: tx({ es: 'VIENTOS · DESTREZA · SOLO DISPAROS', en: 'WINDS · SKILL · SHOOTING ONLY' }), aviones: ['sky'] },
    // (4/12, el autor: PAZ tambien con su ranking — tiempo, km, roces…, sin aros)
    { id: 'vientos_paz', nombre: tx({ es: 'VIENTOS DEL ATLÁNTICO · PAZ', en: 'ATLANTIC WINDS · PEACE' }), aviones: ['sky'] }];
}
export const nombreAvion = k => { const p = PLANES.find(x => x.key === k); return p ? tx(p.name) : k; };

/** FIN DE UNA CORRIDA: sube la mision, la mision con ese avion, y el total de la cuenta. `segs` = lo que duro. */
export function enviar({ mision, avion, puntos, segs, total }) {
  const s = api();
  if (!s || !hay() || !mision) return;
  const lista = [];
  if (creible(puntos, segs)) {
    lista.push({ nombre: tablaMision(mision), puntos: Math.floor(puntos) });
    if (avion) lista.push({ nombre: tablaAvion(mision, avion), puntos: Math.floor(puntos) });
    // (los aros de VIENTOS no se mezclan con los puntos de combate de POR AVION: tienen solo su tabla)
    if (avion && !String(mision).startsWith('vientos')) lista.push({ nombre: tablaPorAvion(avion), puntos: Math.floor(puntos) });
  }
  if (Number.isFinite(total) && total > 0 && total <= RANK.TOPE) lista.push({ nombre: tablaTotal(), puntos: Math.floor(total) });
  if (!lista.length) return;
  let apodo = '';
  try { apodo = (localStorage.getItem('rasante_nombre') || '').trim(); } catch (e) { }   // (render/arranque.js NOMBRE_KEY)
  for (const t of lista) t.apodo = apodo;
  try { s.rankingSubir(lista).catch(() => { }); } catch (e) { }
  cache.clear();   // lo que se mire despues ya trae la marca nueva
}

// LO BAJADO: por tabla, { estado: 'cargando'|'listo'|'error', top, mio }
const cache = new Map();
/** Lo que hay de la tabla `nombre` (y la pide si no esta): el top 10 mundial y tu fila con los de alrededor. */
export function ver(nombre) {
  const s = api();
  if (!s || !hay()) return { estado: 'sinSteam' };
  let c = cache.get(nombre);
  if (c && (c.estado !== 'error' || performance.now() - c.t < 5000)) return c;
  c = { estado: 'cargando', top: [], mio: [], t: performance.now() };
  cache.set(nombre, c);
  Promise.all([s.rankingBajar(nombre, 'global', 1, 10), s.rankingBajar(nombre, 'alrededor', -2, 2)])
    .then(([g, a]) => {
      if (!g) { c.estado = 'error'; c.t = performance.now(); return; }
      c.top = g.filas; c.total = g.total; c.mio = a ? a.filas : []; c.estado = 'listo';
    })
    .catch(() => { c.estado = 'error'; c.t = performance.now(); });
  return c;
}

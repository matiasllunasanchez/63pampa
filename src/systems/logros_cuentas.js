// LOS CONTADORES DE LOS LOGROS (23/12/2026; los 19 estan en data/logros_lanzamiento.js). Cuentan HECHOS, no cuadros, y quedan de una
// partida a la otra. EL ESTADO VIVE ACA (regla de core/state.js): este modulo es el unico que toca `rasante_logros_cuentas`.
// Que valga o no (el tutorial, las herramientas y la demo no cuentan) lo decide game.js, `logroCuenta`.
//
// CUANDO SE ESCRIBE: un hecho, en el momento —son pocos—. Los segundos se suman en memoria y se escriben cada GUARDA_S, y en
// `guardar()`, que game.js llama al pausar y al salir del vuelo. Nunca por cuadro.
import { LANZAMIENTO, lleva } from '../data/logros_lanzamiento.js';

const KEY = 'rasante_logros_cuentas';
const GUARDA_S = 10;
const metaDe = c => (LANZAMIENTO.find(l => l.cuenta === c) || { meta: Infinity }).meta;

let cache = null, sucio = false, sinGuardar = 0;

function load() {
  if (cache) return cache;
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) { raw = null; }
  cache = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  return cache;
}
function persist() { sucio = false; sinGuardar = 0; try { localStorage.setItem(KEY, JSON.stringify(cache)); } catch (e) { } }

/** Un hecho mas. Devuelve true solo la vez que llega a la meta. */
export function sumar(c, cuanto = 1) {
  const e = load(), antes = lleva(e[c]);
  e[c] = antes + cuanto; persist();
  return antes < metaDe(c) && e[c] >= metaDe(c);
}
/** Una cosa DISTINTA mas (el avion que junto hielo): repetida no suma ni escribe. */
export function distinto(c, id) {
  const e = load(), l = Array.isArray(e[c]) ? e[c] : (e[c] = []);
  if (!id || l.includes(id)) return false;
  l.push(id); persist();
  return l.length === metaDe(c);
}
/** Tiempo, cuadro a cuadro: queda en memoria y se escribe cada GUARDA_S. */
export function tiempo(c, dt) {
  const e = load(), antes = lleva(e[c]);
  e[c] = antes + dt; sucio = true;
  const llego = antes < metaDe(c) && e[c] >= metaDe(c);
  if ((sinGuardar += dt) >= GUARDA_S || llego) persist();
  return llego;
}
/** Escribe lo que falte (al pausar, al terminar). Sin nada nuevo no hace nada. */
export function guardar() { if (sucio) persist(); }
/** LO QUE EL JUGADOR YA TENIA: se toma una sola vez, la primera que el juego abre con estos contadores. */
export function sembrar(antes) {
  const e = load(); if (e.v) return;
  e.v = 1;
  for (const c in antes) if (+antes[c] > 0) e[c] = Math.max(lleva(e[c]), +antes[c]);
  persist();
}
export const leer = () => load();
/** Para las pruebas: vuelve a leer de lo guardado, como al abrir el juego. */
export const releer = () => { cache = null; sucio = false; sinGuardar = 0; return load(); };

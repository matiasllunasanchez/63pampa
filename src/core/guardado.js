// GUARDAR O DESCARTAR LAS OPCIONES (24/12/2026, el autor: "en todas las opciones deberia haber un guardar cambios antes de salir y sino vuelve donde
// estaba"). UN SOLO mecanismo para todas: mientras OPCIONES o CONTROLES estan abiertas hay un BORRADOR. Lo elegido se aplica en vivo (se oye y se ve),
// pero NADA va al disco hasta GUARDAR. DESCARTAR devuelve cada valor a como estaba al entrar; cerrar el juego sin guardar es descartar.
//
// PARA UNA PREFERENCIA NUEVA: escribirla con `poner` (o `quitar`; `hace` para lo que se guarda en otro lado, como pantalla.json) y que este en la
// lista de game.js `itemsOpc` —las filas de OPCIONES entran solas—. Fuera de un borrador las tres actuan en el acto, como siempre.
// No dibuja ni escucha nada, y no importa a nadie: se prueba en Node.
let borrador = null;   // { items, base: id → valor, pend: clave → funcion que escribe }

const difiere = (k, fn) => { if (borrador) borrador.pend.set(k, fn); else fn(); };
/** Guarda `v` (texto) en la clave `k`. */
export function poner(k, v) { difiere(k, () => { try { localStorage.setItem(k, v); } catch (e) { /* vale por esta sesion */ } }); }
export function quitar(k) { difiere(k, () => { try { localStorage.removeItem(k); } catch (e) { /* no estaba */ } }); }
/** Lo que no se guarda en localStorage. `k`: para que el ultimo pedido reemplace al anterior. */
export function hace(k, fn) { difiere(k, fn); }

export const abierto = () => !!borrador;
/** Empieza el borrador. `items`: { id, nombre(), get(), set(v), claves } — los valores se comparan con ===, asi que un objeto va como texto. */
export function abre(items) { if (!borrador) borrador = { items, base: new Map(items.map(i => [i.id, i.get()])), pend: new Map() }; }
/** Lo guardado de un item (lo que esta EN USO), o undefined si no hay borrador. */
export const base = id => borrador ? borrador.base.get(id) : undefined;
export const distinto = id => { const i = borrador && borrador.items.find(x => x.id === id); return !!i && i.get() !== borrador.base.get(id); };
/** Los items que quedaron distintos de como estaban. */
export const cambios = () => borrador ? borrador.items.filter(i => i.get() !== borrador.base.get(i.id)) : [];
/** GUARDAR: todo, o solo los items `ids` (la PERSONALIZADA y la configuracion elegida tienen su propio GUARDAR). El borrador sigue abierto. */
export function guarda(ids = null) {
  if (!borrador) return;
  const { items, base: b, pend } = borrador, van = ids ? items.filter(i => ids.includes(i.id)) : items;
  const claves = ids ? van.flatMap(i => i.claves || []) : [...pend.keys()];
  for (const k of claves) { const fn = pend.get(k); if (fn) { pend.delete(k); fn(); } }
  for (const i of van) b.set(i.id, i.get());
}
/** DESCARTAR: vuelve todo a como estaba. En mas de una vuelta, porque una fila puede arrastrar a otra (el mapa COSTA pone su cielo). */
export function descarta() {
  if (!borrador) return;
  for (let v = 0; v < 3; v++) { const c = cambios(); if (!c.length) break; for (const i of c) i.set(borrador.base.get(i.id)); }
  borrador.pend.clear();
}
/** Se fue de la pantalla: lo que no se guardo, se descarta. */
export function cierra() { if (!borrador) return; descarta(); borrador = null; }

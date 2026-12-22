// CONTRARRELOJ: LA APUESTA (data/contrarreloj.js tiene los numeros y el pedido del autor). Este modulo no sabe de pantallas:
// arma la apuesta, cuenta el reloj y los aros, y dice como termino. game.js la arranca, le pasa los aros cobrados y aplica
// el resultado a los puntos de la cuenta; render/menus.js dibuja la apuesta y el resultado; render/hud.js el reloj.
//
//   elegido: { seg, nivel }          lo que se esta eligiendo en el menu (aunque no se haya apostado)
//   corrida: { seg, nivel, aros, apuesta, gana, t, cuenta, fin } la apuesta en juego; `fin` = null mientras corre, o
//            'ganada' | 'tiempo' | 'derribo' | 'abandono'
import { CONTRARRELOJ as C } from '../data/contrarreloj.js';

/** Lo que se apuesta con `puntos` en la cuenta (0 = no alcanza para apostar). */
export function apuestaDe(puntos) {
  const p = Math.max(0, Math.floor(+puntos || 0));
  if (p < C.MINIMO) return 0;
  return Math.max(C.REDONDEO, Math.min(C.TOPE, Math.floor((p * C.PARTE) / C.REDONDEO) * C.REDONDEO));
}
/** Los aros que pide la combinacion. */
export const arosDe = (seg, nivel) => (C.AROS[seg] || C.AROS[C.TIEMPOS[0]])[Math.max(0, C.NIVELES.indexOf(nivel))];
/** Lo que se gana si se llega (neto, sobre lo apostado). */
export const ganaDe = (apuesta, nivel) => Math.round(apuesta * (C.PAGA[nivel] || 0));

const elegido = { seg: C.TIEMPOS[0], nivel: C.NIVELES[0] };
let corrida = null;
export const eleccion = () => elegido;
export function elegir(o) { Object.assign(elegido, o); }

/** APOSTAR: arma la corrida con lo elegido. Devuelve null si los puntos no alcanzan. */
export function apostar(puntos) {
  const apuesta = apuestaDe(puntos);
  if (!apuesta) return null;
  const { seg, nivel } = elegido;
  corrida = { seg, nivel, aros: arosDe(seg, nivel), apuesta, gana: ganaDe(apuesta, nivel), t: 0, cuenta: 0, fin: null, base: null };
  return corrida;
}
/** La apuesta en juego (o la que acaba de terminar, hasta `soltar`). */
export const actual = () => corrida;
/** ¿Hay una apuesta corriendo (sin resolver)? */
export const corre = () => !!corrida && !corrida.fin;
export function soltar() { corrida = null; }

/** Un cuadro de vuelo: `dt` segundos, `cobrados` = los aros cobrados en la corrida (aros.estado().pasados). La base se
 *  toma en el primer cuadro: lo de antes no cuenta. Devuelve el fin si la apuesta se resolvio en este cuadro. */
export function paso(dt, cobrados) {
  if (!corre()) return null;
  const c = corrida;
  if (c.base == null) c.base = cobrados;
  c.cuenta = Math.max(0, cobrados - c.base);
  if (c.cuenta >= c.aros) return terminar('ganada');
  c.t += Math.max(0, dt);
  if (c.t >= c.seg) { c.t = c.seg; return terminar('tiempo'); }
  return null;
}
/** Se termina por otra cosa (el derribo, salir desde la pausa). */
export function terminar(fin) {
  if (!corre()) return null;
  corrida.fin = fin;
  return fin;
}
/** Los segundos que quedan. */
export const quedan = () => (corrida ? Math.max(0, corrida.seg - corrida.t) : 0);
/** Lo que la apuesta le hace a la cuenta: + lo ganado o - lo apostado (0 si no termino). */
export const neto = () => (!corrida || !corrida.fin ? 0 : corrida.fin === 'ganada' ? corrida.gana : -corrida.apuesta);

/** LA TABLA LOCAL (21/12: "solo una tabla local de CONTRARRELOJ con la mejor apuesta ganada"): las MEJORES ganancias, de
 *  mayor a menor. `lista` es la guardada; devuelve la nueva y en que puesto entro esta (-1 = no entro). */
export function anotar(lista, c, fecha) {
  const L = Array.isArray(lista) ? lista.filter(x => x && Number.isFinite(x.gana)) : [];
  if (!c || c.fin !== 'ganada') return { lista: L, puesto: -1 };
  const fila = { gana: c.gana, aros: c.aros, seg: c.seg, nivel: c.nivel, fecha };
  L.push(fila);
  L.sort((a, b) => b.gana - a.gana);
  const out = L.slice(0, C.MEJORES);
  return { lista: out, puesto: out.indexOf(fila) };
}

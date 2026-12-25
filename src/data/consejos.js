// QUIEN HABLA EN LA PANTALLA DE PERDISTE (24/12/2026, el autor: "Variemos los mensajes del juego contra mensajes de Juan, a veces Juan a veces
// Pichon a veces Turco"). JUAN cuenta solo historia real, a lapiz en su ficha; PICHÓN y EL TURCO, las reglas del juego que el tutorial no explica
// (docs/sistemas/LO_QUE_NO_CUENTA_EL_TUTORIAL.md), con la caja de dialogo del tutorial. Se turnan de a uno, y cada uno con lo suyo (24/12, el autor:
// "Turco concentrado mas en comentarios de los controles indicadores y demas, Pichon en las mecanicas, piruetas, y cosas para hacer del avion").
// Las lineas del Turco siguen docs/historia/VOZ_TURCO.md y FALTA QUE LAS REVISE ALGUIEN DE TUCUMAN.
// NINGUNO NOMBRA NI DIBUJA UN BOTON, UNA TECLA O UN STICK (24/12, el autor: "Los controles se muestran en mensajes separados").
//   voz    de quien es
//   txt    la clave de data/strings.js, o una por modo (lo que cambia de un modo al otro)
//   modos  donde vale la regla: nunca una del CICLO en otro lado
//   no     las causas con las que no va (a quien toco el agua no se le dice que vuele mas bajo)
//   justo  cuando es el consejo de ESTA muerte: va antes que los demas
//   accion lo que se dibuja APARTE, debajo de la caja, con el control de ahora (game.js mandoConsejo)
//   sobra  cuando no hace falta decirlo
const PISO = ['death_sea', 'death_land', 'death_cliff', 'death_pared'], HARRIER = ['death_caza', 'death_aden', 'death_sidewinder'];
const RADAR = ['death_missile', 'death_seadart'], SECO = ['death_fuel', 'death_seco'], SUELTOS = ['survival', 'cycle'];
export const CONSEJOS = [
  { id: 'pasada', voz: 'pichon', modos: ['cycle'], txt: 'cons_pasada', justo: c => c.perdio },
  { id: 'eyeccion', voz: 'pichon', modos: SUELTOS, txt: 'cons_eyeccion', accion: 'eyectar', justo: c => PISO.includes(c.causa), sobra: c => c.eyecto },
  { id: 'harrier', voz: 'pichon', modos: SUELTOS, txt: 'cons_harrier', justo: c => HARRIER.includes(c.causa) },
  { id: 'ras', voz: 'pichon', modos: SUELTOS, txt: 'cons_ras', no: PISO },
  { id: 'turbo', voz: 'pichon', modos: SUELTOS, txt: 'cons_turbo', no: ['death_sidewinder'], justo: c => RADAR.includes(c.causa) },   // (con el Sidewinder ya lo dice el por que)
  { id: 'poderes', voz: 'pichon', modos: SUELTOS, txt: { survival: 'cons_poderesPatria', cycle: 'cons_poderesCiclo' } },   // (en el CICLO la Chancha no se paga)
  { id: 'base', voz: 'turco', modos: SUELTOS, txt: 'cons_base', accion: 'base', justo: c => c.fallas },
  { id: 'alarma', voz: 'turco', modos: SUELTOS, txt: 'cons_alarma', justo: c => RADAR.includes(c.causa) },
  { id: 'chancha', voz: 'turco', modos: SUELTOS, txt: 'cons_chancha', justo: c => SECO.includes(c.causa) },
];
export const VOCES_FIN = ['juan', 'pichon', 'turco'];
export const QUIEN_FIN = { pichon: { personaje: 'PICHÓN', cara: 'pichon_radio_explicando' }, turco: { personaje: 'EL TURCO', cara: 'turco_radio_ceja' } };
/** Quien habla en la derrota `n` (desde 0) y que dice. `ult`: { pichon, turco }, el ultimo consejo de cada uno, que no repite la vez siguiente.
 *  `c`: { modo, causa, perdio: en esta corrida del CICLO perdio puntos del ataque por caer antes de pasar el buque, fallas: habia aviones con
 *  fallas, eyecto: en esta corrida ya salto alguno }. Devuelve null donde no hay consejos (la nota de Juan, como siempre) o { voz, id, dice, txt, hist }: con Juan, `txt` es lo que dice
 *  Pichón si su nota no entra (nunca lo mismo que va a decir en su turno), e `hist`, la nota de los que se volvian por fallas: una de cada dos,
 *  asi la de la causa tambien sale. */
export function hablaFin(n, ult, c) {
  const voz = VOCES_FIN[n % 3], vuelta = Math.floor(n / 3), dice = voz === 'juan' ? 'pichon' : voz;
  const van = CONSEJOS.filter(q => q.voz === dice && q.modos.includes(c.modo) && !(q.no && q.no.includes(c.causa)) && !(q.sobra && q.sobra(c)));
  if (!van.length) return null;
  // el de esta muerte, una vuelta de cada dos (muriendo siempre igual tambien salen los demas); si no, el que sigue en la lista
  const u = (ult && ult[dice]) || null, va = van.find(x => x.justo && x.justo(c)), k = va ? vuelta >> 1 : vuelta;
  const sigue = no => { for (let i = 0; i < van.length; i++) { const x = van[(k + i) % van.length]; if (x.id !== u && x !== no) return x; } return null; };
  let q = va && vuelta % 2 === 0 && va.id !== u ? va : sigue() || van[0];
  if (voz === 'juan') q = sigue(q) || q;
  const seVolvian = voz === 'juan' && vuelta % 2 === 0 && (c.fallas || SECO.includes(c.causa));
  return { voz, id: q.id, dice, txt: typeof q.txt === 'string' ? q.txt : q.txt[c.modo], accion: q.accion || null, hist: seVolvian ? 'hist_volvian' : null };
}

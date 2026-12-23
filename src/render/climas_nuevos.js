// LOS COLORES DE CADA CLIMA para el mar, el cielo y la tierra nuevos (22/12, el autor: "EL mar debe ser UNO SOLO DURANTE TODA LA PARTIDA
// si esta activo UPGRADE… todas las mejoras habladas estan de principio a fin en la mision").
//
// UN SOLO MAR Y UNA SOLA TIERRA: la malla, el dibujo y las salpicaduras son siempre los mismos; lo que cambia con el clima es la luz.
// Aca no hay dibujo, solo numeros: agregar un cielo es agregar una fila. El atardecer (`dusk`) es la referencia y no se toca.
import { cfg } from '../core/state.js';
import { temaMezcla } from './theme.js';

// LA TIERRA: cinco materiales (murtilla, pasto, turba, piedra, arena) de ocho tonos, de la sombra a la luz. Dos juegos: a contraluz del
// atardecer y a pleno dia. Cada clima mezcla los dos (`dia`), les baja el color (`gris`) y los tiñe (`luz`)
const TARDE = [.078,.067,.102,.141,.102,.122,.227,.153,.145,.329,.212,.165,.459,.298,.188,.608,.404,.227,.769,.553,.306,.914,.741,.455,.086,.071,.102,.157,.125,.118,.251,.188,.122,.353,.263,.137,.482,.353,.161,.627,.467,.200,.788,.604,.271,.922,.761,.416,.075,.059,.086,.129,.094,.106,.196,.137,.122,.278,.188,.141,.369,.255,.169,.482,.337,.212,.616,.463,.278,.784,.612,.376,.090,.082,.118,.157,.145,.176,.239,.216,.235,.341,.314,.306,.463,.424,.384,.592,.541,.467,.733,.663,.529,.878,.804,.635,.165,.133,.149,.275,.212,.184,.396,.298,.235,.537,.416,.302,.678,.545,.384,.796,.663,.478,.886,.773,.592,.949,.875,.714];
const hx = s => s.split(' ').flatMap(c => [0, 2, 4].map(i => parseInt(c.slice(i, i + 2), 16) / 255));
const DIA = hx('1e1a1a 2f2622 453429 5c4630 775f3c 96794d b89c69 dcc595 1f2416 2e341d 434725 5a5b2f 75733a 938d4a b3aa62 d6cd8a 1c1916 2a241d 3b3226 4e4231 64553f 7d6c52 9b896b bfae8d 26282a 383a3b 4d4f4f 646664 7e807c 9a9b95 b8b8b0 dad9cf 3c382f 565043 726b58 8f866f aba187 c4bb9f d9d2b9 eee9d6');
function rampa(dia, gris, luz) {
  const o = new Float32Array(120);
  for (let i = 0; i < 40; i++) { const c = [0, 1, 2].map(k => TARDE[i * 3 + k] * (1 - dia) + DIA[i * 3 + k] * dia), l = c[0] * .3 + c[1] * .55 + c[2] * .15;
    for (let k = 0; k < 3; k++) o[i * 3 + k] = Math.min(1, (c[k] + (l - c[k]) * gris) * luz[k]); }
  return o;
}
// ref: el cielo que se refleja en el agua, del horizonte para arriba · hondo/cuerpo: el agua · brillo: el camino del sol (color ya con su fuerza)
// esp: la espuma · lz: la luz sobre lo demas (roca mojada, bajio, charcos) · tope: lo mas claro que puede salir · b1/b2: el aire de cerca y de lejos
// amb: la luz del cielo sobre la tierra · sol: cuanta del sol · bruma: el velo de los costados · astro: el color del destello, o null (tapado)
const C = {
  dusk: { elS: [.46,.40,.50], elL: [1.12,.80,.60], elF: [1,.74,.40,.95], elA: [.30,.17,.11], ref: [[.80,.47,.20],[.72,.36,.13],[.47,.27,.17],[.23,.17,.17]], hondo: [.040,.066,.090], cuerpo: [.066,.100,.122], brillo: [1,.62,.26], esp: [1,1,1], lz: [1,1,1], tope: [.98,.90,.72], topeT: [.93,.80,.58],
    b1: [.335,.225,.185], b2: [.62,.33,.18], amb: 1, sol: 1, dia: 0, gris: 0, luz: [1,1,1], bruma: '#c4693a', astro: '255,176,92', polvo: [1,1,1],
    sierra: { hz: [226,104,40], t: [[44,22,30],[58,29,35],[78,38,39],[108,52,42],[146,72,46],[206,128,88]] } },
  dawn: { elS: [.56,.54,.62], elL: [1.10,.96,.84], elF: [1,.86,.62,.85], elA: [.30,.26,.25], ref: [[.88,.62,.42],[.70,.50,.40],[.38,.38,.40],[.20,.27,.31]], hondo: [.032,.074,.090], cuerpo: [.058,.122,.134], brillo: [1,.74,.42], esp: [1,1.04,1.14], lz: [1,1,1.02], tope: [.98,.93,.82], topeT: [.95,.86,.68],
    b1: [.40,.33,.28], b2: [.74,.52,.37], amb: 1.12, sol: 1, dia: .5, gris: .05, luz: [1,.99,.95], bruma: '#c79a78', astro: '255,196,120', polvo: [1.05,1.05,1.05],
    sierra: { hz: [222,158,116], t: [[42,40,50],[54,50,58],[74,64,68],[106,84,78],[150,112,88],[226,186,150]] } },
  clear: { elS: [.52,.62,.74], elL: [1.05,1.05,1.02], elF: [1,.98,.90,.80], elA: [.18,.30,.36], ref: [[.80,.80,.75],[.62,.71,.76],[.37,.49,.59],[.22,.33,.44]], hondo: [.030,.086,.106], cuerpo: [.056,.148,.168], brillo: [.86,.80,.66], esp: [1.08,1.20,1.42], lz: [1,1.10,1.22], tope: [1,.98,.94], topeT: [.97,.94,.84],
    b1: [.47,.51,.51], b2: [.72,.75,.74], amb: 1.55, sol: .62, dia: .92, gris: .04, luz: [1,1,.97], bruma: '#c3ccce', astro: '255,236,180', polvo: [1.25,1.35,1.5],
    sierra: { hz: [196,206,208], t: [[36,48,58],[48,61,70],[68,81,86],[94,104,102],[134,138,124],[226,232,234]] } },
  sun: { elS: [.54,.66,.80], elL: [1.12,1.12,1.06], elF: [1,.99,.92,.80], elA: [.14,.32,.42], ref: [[.72,.84,.92],[.52,.72,.87],[.28,.50,.72],[.16,.34,.57]], hondo: [.024,.096,.128], cuerpo: [.046,.172,.198], brillo: [.80,.78,.70], esp: [1.10,1.24,1.50], lz: [1,1.14,1.32], tope: [1,1,1], topeT: [.98,.96,.88],
    b1: [.47,.56,.60], b2: [.66,.79,.88], amb: 1.7, sol: .50, dia: 1, gris: 0, luz: [1.04,1.04,1], bruma: '#c6dcea', astro: '255,232,168', polvo: [1.35,1.45,1.6],
    sierra: { hz: [172,204,226], t: [[34,52,68],[46,66,80],[64,86,96],[90,110,110],[130,144,130],[232,240,246]] } },
  cloudy: { elS: [.60,.66,.70], elL: [.96,1.0,1.0], elF: [.86,.90,.90,.55], elA: [.24,.31,.34], ref: [[.66,.70,.71],[.55,.59,.61],[.41,.45,.48],[.30,.34,.38]], hondo: [.044,.074,.086], cuerpo: [.080,.124,.136], brillo: [0,0,0], esp: [1.02,1.14,1.36], lz: [.88,1,1.14], tope: [.94,.95,.94], topeT: [.86,.87,.82],
    b1: [.42,.45,.46], b2: [.60,.64,.65], amb: 2.15, sol: 0, dia: 1, gris: .32, luz: [.86,.89,.88], bruma: '#b4bcc0', astro: null, polvo: [1.0,1.1,1.25],
    sierra: { hz: [160,168,170], t: [[40,48,54],[52,60,65],[70,78,82],[92,98,99],[116,121,119],[196,202,204]] } },
  // (de noche y con tormenta encima va el velo azul de data/noche.js, que se come dos tercios del contraste: aca va de mas)
  storm: { elS: [.70,.86,.98], elL: [1.45,1.62,1.75], elF: [.95,1,1,1], elA: [.24,.33,.40], ref: [[.74,.80,.84],[.60,.66,.72],[.40,.46,.52],[.24,.29,.35]], hondo: [.030,.050,.066], cuerpo: [.120,.170,.195], brillo: [0,0,0], esp: [1.12,1.30,1.60], lz: [.85,1,1.2], tope: [1,1,1], topeT: [.96,.98,.96],
    b1: [.44,.50,.55], b2: [.58,.65,.71], amb: 3.0, sol: 0, dia: 1, gris: .40, luz: [.98,1.04,1.08], bruma: '#7d8890', astro: null, polvo: [1.1,1.2,1.4],
    sierra: { hz: [112,124,136], t: [[18,22,28],[26,32,38],[40,47,54],[60,69,75],[86,95,100],[190,202,208]] } },
  night: { elS: [.58,.74,.98], elL: [1.25,1.45,1.75], elF: [.88,.96,1,1], elA: [.18,.27,.42], ref: [[.66,.80,.98],[.50,.63,.84],[.28,.39,.60],[.14,.21,.37]], hondo: [.024,.044,.074], cuerpo: [.100,.150,.205], brillo: [.62,.68,.74], esp: [1.05,1.28,1.65], lz: [.8,1,1.35], tope: [1,1,1], topeT: [.94,1,1],
    b1: [.36,.46,.60], b2: [.48,.62,.80], amb: 2.7, sol: .45, dia: 1, gris: .50, luz: [.92,1.04,1.24], bruma: '#6f86ab', astro: '188,214,255', polvo: [1.1,1.3,1.6],
    sierra: { hz: [96,122,164], t: [[12,18,32],[18,27,44],[32,44,66],[54,70,96],[88,108,138],[200,218,240]] } },
};
C.moon = { ...C.night, ref: [[.74,.82,.92],[.56,.64,.76],[.32,.39,.50],[.17,.22,.32]], b2: [.54,.63,.74] };
const CLAVES = ['ref', 'hondo', 'cuerpo', 'brillo', 'esp', 'lz', 'tope', 'topeT', 'b1', 'b2', 'amb', 'sol', 'rampa', 'polvo', 'ch1', 'ch2', 'elS', 'elL', 'elF', 'elA'];
for (const c of Object.values(C)) { c.rampa = rampa(c.dia, c.gris, c.luz); c.ref = c.ref.flat();
  c.ch1 = c.dia ? c.cuerpo.map((v, i) => v * 0.7 + c.ref[6 + i] * 0.35) : [.070, .072, .088]; c.ch2 = c.dia ? c.ref.slice(6, 9).map((v, i) => v * 0.6 + c.ref[3 + i] * 0.3) : [.205, .130, .100]; }   // los charcos: agua quieta con el cielo adentro
const mez = (a, b, k) => (typeof a === 'number' ? a + (b - a) * k : Float32Array.from(a, (v, i) => v + (b[i] - v) * k));
const hex = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');

let cual = null, antes = null, hoy = null, kHoy = -1;
// LAS ISLAS traen su propio clima (systems/islas/clima.js): game.js lo pone aca por cuadro, y todo lo que toma la luz de `clima()` va con el
let deIslas = null;
export function climaDeIslas(q) { deIslas = q; }   // { de, a, k } con los nombres de C, o null: manda el cielo elegido
/** El cielo que alumbra: el de las islas si estas en ellas, si no el elegido. */
export const enLasIslas = () => !!deIslas;
export const cieloDeLuz = () => (deIslas ? deIslas.a : cfg.sky);
const nombre = () => (deIslas ? deIslas.a : C[cfg.sky] ? cfg.sky : 'dusk');
/** EL CLIMA DE AHORA, ya mezclado. Si el cielo cambia fundiendose (el frente de tormenta: render/theme.js) la luz va con el; si cambia de
 *  golpe (otra mision), de golpe. `mezcla` = 0..1 de avance y `antes` = el cielo que se va (render/cielo_nuevo.js los funde igual). */
export function clima() {
  const n = nombre(), u = deIslas ? (deIslas.de && deIslas.de !== n ? deIslas.k : null) : temaMezcla();
  if (deIslas) { const d = u === null ? null : deIslas.de; if (n !== cual || d !== antes) { cual = n; antes = d; kHoy = -1; } }
  else if (n !== cual) { antes = cual && u !== null ? cual : null; cual = n; kHoy = -1; }
  if (u === null) antes = null;
  const k = antes ? Math.round(u * u * (3 - 2 * u) * 48) / 48 : 1;
  if (k === kHoy) return hoy;
  kHoy = k; const B = C[cual], A = antes && C[antes];
  hoy = { ...B, nombre: cual, antes, mezcla: k };
  if (A && k < 1) for (const q of CLAVES) hoy[q] = mez(A[q], B[q], k);
  // la espuma que vuela (render/salpicadura.js), de la luz a la sombra: la del atardecer con la luz de este cielo
  hoy.tonos = [[255, 240, 208], [236, 210, 173], [184, 168, 152], [119, 121, 127]].map(t => hex(t.map((v, i) => v * hoy.esp[i])));
  return hoy;
}
/** Sube la luz del clima a un programa de la placa (los que no usa quedan en null y no pasa nada). */
export function climaAlSombreador(gl, U) {
  const c = clima();
  gl.uniform3fv(U['uRef[0]'], c.ref); gl.uniform3fv(U.uHondo, c.hondo); gl.uniform3fv(U.uCuerpo, c.cuerpo); gl.uniform3fv(U.uBrillo, c.brillo); gl.uniform3fv(U.uEsp, c.esp);
  gl.uniform3fv(U.uLz, c.lz); gl.uniform3fv(U.uTope, c.tope); gl.uniform3fv(U.uTopeT, c.topeT); gl.uniform3fv(U.uB1, c.b1); gl.uniform3fv(U.uB2, c.b2);
  gl.uniform1f(U.uAmb, c.amb); gl.uniform1f(U.uSolT, c.sol); gl.uniform3fv(U['uRA[0]'], c.rampa); gl.uniform3fv(U.uPolvo, c.polvo); gl.uniform3fv(U.uCh1, c.ch1); gl.uniform3fv(U.uCh2, c.ch2);
}

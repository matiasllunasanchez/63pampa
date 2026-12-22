// LA LUZ DE NOCHE DE LOS SKYHAWK (22/12, el autor via DEMO, con la foto de una cabina: "eran luces rojas ?", "las luces rojas son
// luces medio qe iluminan UN POCO desde adentro del indicador, no todo"). Los demas aviones siguen con el tablero en ambar
// (render/noche.js tableroNoche). Aca no hay un color encima de todo: cada reloj tiene UNA LAMPARITA adentro, apoyada contra el
// vidrio, que se va apagando por la cara; lo blanco queda blanco (rosado al lado de la lampara) y la chapa queda oscura, con
// apenas un reflejo en el aro. El lugar y la fuerza cambian de reloj a reloj, siempre los mismos (nada al azar por cuadro).
//
// LA ALARMA: el rojo de la lampara es tenue, asi que el rojo de alarma se destaca por BRILLO. El reloj en alarma no se oscurece:
// queda a plena luz entre los demas, y su marco titila como siempre.
//
// Dos dibujos horneados por reloj (`horno`, el de hud.js): lo que oscurece (multiply) y la lampara (lighter). Por cuadro, dos drawImage.
import { ctx } from './ctx.js';

const SKYHAWKS = { sky: 1, a4c: 1, a4q: 1 };
export const esSkyhawk = av => !!SKYHAWKS[av];
/** El color con que se apaga lo que no es reloj (la escuadrilla, los paneles de arriba): luz neutra, un pelo calida. */
export const TINTE_SKY = 'rgb(212,186,178)';
/** La chapa de atras y los nombres pintados en ella, de noche. */
export const CHAPA_SKY = '#434246', ROTULO_SKY = '#b3aaa4';
/** El horizonte en blanco y negro: cielo claro, tierra negra (de lo cercano a la linea a lo lejano). El negro de la bola es un CARBON,
 *  mas claro que el aro y el bisel, y el `canto` es el filo de luz de la pelota contra el aro: asi se lee el redondel entero (22/12, el
 *  autor, con la foto del de verdad: "el negro de la pelota adentro y el negro de afuera son distintos"). */
export const BOLA_SKY = { cielo: ['#d9dcdb', '#c3c7c7', '#a9aeaf'], tierra: ['#3b4043', '#313638', '#2a2f31'], escala: ['#30363a', '#e9ecec'], canto: '#596063' };

const TAU = Math.PI * 2;
// (angulo de la lampara en el aro y su fuerza, de izquierda a derecha por la fila)
const LAMPARAS = [[-2.5, 0.8], [-0.75, 1], [-1.9, 0.62], [-2.35, 0.95], [-1.45, 0.75], [-0.6, 0.9], [2.6, 0.7], [-1.1, 0.85], [-2.7, 0.92], [-0.9, 0.7]];
const lampara = (x, C) => LAMPARAS[Math.abs(Math.round(x / (C + 3))) % LAMPARAS.length];

function camino(g, C, forma) {
  const r = 11.7, c = C / 2; g.beginPath();
  if (forma === 'arco') { g.arc(c, c, r, Math.PI, 0); g.lineTo(c + r, c + r); g.lineTo(c - r, c + r); g.closePath(); } else g.arc(c, c, r, 0, TAU);
}
/** Lo que oscurece: la chapa casi negra, la cara a media luz y mas clara cerca de su lampara. */
function sombra(g, C, forma, a, f, claros) {
  const c = C / 2, lx = c + Math.cos(a) * 11, ly = c + Math.sin(a) * 11;
  g.fillStyle = '#4b484b'; g.fillRect(0, 0, C, C);
  let gr = g.createRadialGradient(lx, ly, 2, lx, ly, 11);   // el reflejo de la lampara en el aro
  gr.addColorStop(0, `rgba(150,74,66,${0.6 * f})`); gr.addColorStop(1, 'rgba(150,74,66,0)'); g.fillStyle = gr; g.fillRect(0, 0, C, C);
  g.save(); camino(g, C, forma); g.clip();
  g.fillStyle = '#a7a19e'; g.fillRect(0, 0, C, C);
  gr = g.createRadialGradient(lx, ly, 1, lx, ly, 17);
  gr.addColorStop(0, 'rgba(255,196,186,1)'); gr.addColorStop(0.45, 'rgba(226,180,172,0.6)'); gr.addColorStop(1, 'rgba(167,161,158,0)'); g.fillStyle = gr; g.fillRect(0, 0, C, C);
  g.restore();
  for (const [px, py] of claros) {   // las lucecitas que asoman de la boca (el escudo, la Chancha) no quedan mitad apagadas
    gr = g.createRadialGradient(px, py, 3.6, px, py, 6.2); gr.addColorStop(0, '#c9c3bf'); gr.addColorStop(1, 'rgba(201,195,191,0)'); g.fillStyle = gr; g.fillRect(0, 0, C, C);
  }
}
/** La lampara: un punto contra el vidrio y su resplandor, que no llega al otro lado. */
function brillo(g, C, forma, a, f) {
  const c = C / 2, lx = c + Math.cos(a) * 10.6, ly = c + Math.sin(a) * 10.6;
  g.save(); camino(g, C, forma); g.clip();
  const gr = g.createRadialGradient(lx, ly, 0, lx, ly, 16);
  gr.addColorStop(0, `rgba(228,52,36,${0.46 * f})`); gr.addColorStop(0.25, `rgba(196,30,22,${0.3 * f})`); gr.addColorStop(0.6, `rgba(150,16,14,${0.1 * f})`); gr.addColorStop(1, 'rgba(120,8,8,0)');
  g.fillStyle = gr; g.fillRect(0, 0, C, C); g.restore();
}
/** Un reloj de noche, en (x, y): `alarma` = a plena luz. */
export function lamparaSkyhawk(x, y, C, forma, alarma, horno, claros = []) {
  const [a, f] = lampara(x, C), id = forma + ':' + Math.round(x);
  const s = alarma ? null : horno('sky_sombra:' + id, C, C, g => sombra(g, C, forma, a, f, claros)), b = horno('sky_luz:' + id, C, C, g => brillo(g, C, forma, a, f));
  ctx.save();
  if (s) { ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(s, x, y, C, C); }
  if (b && !alarma) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(b, x, y, C, C); }
  ctx.restore();
}
/** En la CABINA (los relojes hundidos en su tablero, que ya viene oscuro): solo la lampara. (cx, cy) el centro de la esfera. */
export function lamparaCabina(x, cx, cy, C, horno) {
  const [a, f] = lampara(x, C), b = horno('sky_cab:' + Math.round(x), C, C, g => brillo(g, C, 'redondo', a, f)); if (!b) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(b, cx - C / 2, cy - C / 2, C, C); ctx.restore();
}

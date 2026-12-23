// BOLA DE FUEGO DE FRENTE, desde hoja de sprites (assets/world/explosions/explosions_front.png).
//
// Es la explosion vista de cara: la que corresponde cuando el avion se estrella contra algo o
// cuando revienta un blanco — a diferencia del HONGO (render/boom.js), que se ve de perfil y
// crece desde el suelo.
//
// GRILLA UNIFORME de 12x3 = 36 frames. Se usa la CELDA calculada y no la caja ajustada de cada
// frame: con cajas ajustadas el centro de la bola se corre de un frame al otro y la explosion
// SALTA de posicion al animarse. La celda mantiene el centro quieto, que es lo que importa.
const SRC = '../assets/world/explosions/explosions_front.png';
export const sheet = new Image();
sheet.src = SRC;
export const isReady = () => sheet.complete && sheet.naturalWidth > 0;

// LAS CAJAS SE MIDIERON UNA POR UNA, no por grilla. Aunque la hoja PARECE una grilla de 12x3
// celdas de 85x85, el contenido se DERRAMA de una celda a la vecina: 31 de las 36 celdas teoricas
// tienen pixeles pegados al borde. Recortando por celda se veian los cortes rectangulares a los
// costados de cada bola — mitad de la explosion de al lado entraba en el frame.
// Cada caja es [x, y, w, h] del alfa real, y se dibuja CENTRADA: la bola es casi simetrica, asi
// que centrar la caja mantiene el foco quieto mientras la llamarada cambia de tamaño.
const F = (x, y, w, h) => ({ x, y, w, h });
// (5/12, el autor: "la explosion a veces se ve recortada"): en la hoja original los fuegos de una fila se metian en la
// caja de la de abajo, y las cajas los cortaban. Se rearmo la hoja cuadro por cuadro (cada mancha de alfa a su cuadro, en
// celdas con aire) y las cajas son las de cada dibujo entero.
export const FRAMES = [
  F(29, 27, 37, 40), F(116, 19, 56, 56), F(206, 12, 67, 70), F(298, 10, 76, 74), F(395, 9, 73, 77), F(488, 9, 80, 77),
  F(586, 11, 75, 72), F(682, 7, 75, 80), F(773, 6, 85, 82), F(872, 9, 79, 76), F(969, 10, 78, 74), F(1065, 11, 78, 72),
  F(16, 108, 64, 69), F(104, 102, 79, 80), F(207, 107, 65, 71), F(304, 108, 64, 69), F(406, 114, 51, 56), F(486, 99, 83, 86),
  F(580, 100, 87, 84), F(679, 101, 81, 82), F(772, 103, 88, 78), F(868, 104, 88, 76), F(968, 100, 80, 84), F(1061, 100, 85, 84),
  F(6, 198, 84, 78), F(104, 198, 80, 78), F(200, 199, 79, 77), F(298, 200, 76, 74), F(394, 194, 76, 87), F(489, 201, 77, 73),
  F(585, 200, 77, 74),
];
export const NF = FRAMES.length;
/** Duracion del ciclo en segundos. Corta a proposito: es un fogonazo, no una nube. */
export const DUR = 1.15;
/** Diametro de la bola en unidades de MUNDO, para escala 1 (bomba reventada en el aire). */
export const SIZE = 26;
// alto de referencia: contra este se escalan los frames, asi los chicos del principio salen
// chicos de verdad en vez de estirarse al tamaño de la bola desplegada
const H_REF = 85;

/** Dibuja la bola de fuego de `o` (usa o.boomT y o.scale) a la escala de pantalla `k`. */
import { luz } from './brillo.js';
import { explotaBola } from './explosion_nueva.js';   // (23/12, UPGRADE)

export function drawBlast(ctx, proj, o, k) {
  if (explotaBola(o, SIZE * (o.scale || 1))) return;
  const t = o.boomT / DUR;
  if (t >= 1) return;                                  // ya termino: no dibuja nada
  const f = FRAMES[Math.min(NF - 1, (t * NF) | 0)];
  const s = proj(o.x, o.y, o.z);
  const esc = SIZE * (o.scale || 1) * k / H_REF;       // px de mundo por px de la hoja
  const w = f.w * esc, h = f.h * esc;
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(sheet, f.x, f.y, f.w, f.h, Math.round(s.x - w / 2), Math.round(s.y - h / 2), Math.round(w), Math.round(h));
  ctx.restore();
  // LA LUZ DE LA BOLA (render/brillo.js): un DESTELLO al reventar, que se apaga con la bola. El
  // primer 15 % es el fogonazo y va entero; despues cae mas rapido que la bola misma, porque lo que
  // queda dando vueltas al final ya es humo, y el humo no ilumina.
  const fl = t < 0.15 ? 1 : Math.pow(1 - (t - 0.15) / 0.85, 1.6);
  luz(ctx, s.x, s.y, Math.max(w, h) * 1.1, [255, 150, 60], fl);
}

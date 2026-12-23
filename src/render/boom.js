// HONGO de la explosion, desde hoja de sprites (assets/world/explosions/bomb.png).
//
// La hoja trae el CICLO COMPLETO en una grilla de 6x3, leida por filas:
//   fila 0  destello -> columna que sube -> hongo naranja formandose y creciendo
//   fila 1  el hongo se enfria a humo blanco
//   fila 2  se apaga a gris oscuro y se disipa
// 18 frames que cuentan la vida entera de la explosion. El dibujo procedural anterior tenia que
// fingir ese arco con dos rectangulos y un lerp de color.
//
// Las cajas se midieron sobre el alfa (bandas vacias entre filas y columnas), no a ojo.
// (5/12, el autor: "la explosion a veces se ve recortada"): la columna de la derecha venia cortada por el borde de la
// hoja (y el primer hongo, por arriba). Se rehizo su mitad derecha espejando la izquierda —el hongo es simetrico—, se
// le cerro la tapa y las cajas crecieron hasta abarcar cada dibujo entero.

const SRC = '../assets/world/explosions/bomb.png';
export const sheet = new Image();
sheet.src = SRC;
export const isReady = () => sheet.complete && sheet.naturalWidth > 0;

const F = (x, y, w, h) => ({ x, y, w, h });
export const FRAMES = [
  F(21, 3, 111, 166), F(188, 3, 111, 166), F(360, 3, 120, 166), F(529, 3, 132, 166), F(685, 3, 163, 168), F(858, 0, 180, 171),
  F(7, 191, 141, 170), F(173, 191, 142, 170), F(349, 191, 142, 170), F(522, 191, 143, 170), F(685, 191, 162, 170), F(858, 191, 171, 170),
  F(7, 385, 141, 168), F(173, 385, 142, 170), F(348, 385, 143, 168), F(522, 385, 143, 170), F(682, 385, 166, 170), F(860, 385, 165, 170),
];

// DURACION del ciclo, en segundos. Tiene que coincidir con la ventana en la que el hongo hace
// daño (ver collision.js: boomT < 4.5) y con la poda de obstaculos (boomT > 6): si el sprite
// terminara antes, quedaria una zona de daño invisible.
export const DUR = 6;
// ALTO del hongo en unidades de MUNDO cuando esta desplegado. El sprite se ancla al SUELO y se
// escala a esto; el alto de la zona de daño (collision.js) se calcula aparte y sigue el mismo arco.
export const H_WORLD = 40;

/** Dibuja el hongo de `o` a la escala `k`, anclado al piso. */
import { luz } from './brillo.js';
import { explotaHongo } from './explosion_nueva.js';   // (23/12, UPGRADE)

export function drawBoom(ctx, px, proj, o, k) {
  if (explotaHongo(o, H_WORLD * (o.escala || 1), DUR)) return;
  const t = Math.max(0, Math.min(0.999, o.boomT / DUR));
  const f = FRAMES[(t * FRAMES.length) | 0];
  const base = proj(o.x, 0, o.z);
  // los primeros frames son el destello y la columna: ocupan menos alto que el hongo desplegado,
  // asi que la escala crece con el ciclo en vez de ser fija (si no, el destello saldria gigante)
  const grow = Math.min(1, 0.35 + o.boomT / 1.2);
  const h = H_WORLD * grow * k * (o.escala || 1), w = h * f.w / f.h;   // (`escala`: el hongo del Exocet, systems/blanco.js)
  ctx.save();
  ctx.imageSmoothingEnabled = true;      // reduccion grande: nearest deja el humo con escalones
  ctx.globalAlpha = o.boomT > DUR - 1.2 ? Math.max(0, (DUR - o.boomT) / 1.2) : 1;   // se disipa
  ctx.drawImage(sheet, f.x, f.y, f.w, f.h, Math.round(base.x - w / 2), Math.round(base.y - h), Math.round(w), Math.round(h));
  ctx.restore();
  // LA LUZ DEL HONGO: el fuego de la base, no el humo de arriba — por eso el centro va bajo, a un
  // tercio del alto. Ilumina fuerte los primeros dos segundos y se apaga; el hongo sigue seis, pero
  // lo que queda despues de esos dos es una columna de humo, que no da luz.
  luz(ctx, base.x, base.y - h * 0.3, h * 0.8, [255, 140, 50], Math.max(0, 1 - o.boomT / 2.2));
}

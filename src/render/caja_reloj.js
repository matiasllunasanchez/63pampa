// LA PROFUNDIDAD DE LOS RELOJES (22/12/2026, el autor: "fijate qe los indicadores parecen una imagen enciam de otra", "no tienen
// profundidad", "deberian tener todos esos"). La chapa de cada reloj es una pieza de 39 puntos de lado, estirada, y encima iban la aguja y
// los numeros nitidos: se leia como un papel pegado sobre otro. Ahora la boca se dibuja a trazo y es un AGUJERO: el canto biselado, la
// pared del tubo, la cara en el fondo con la sombra que le tira el borde y, adelante de todo, el vidrio. La caja hace sombra sobre el
// tablero, la aguja sobre la cara y el avioncito sobre la bola. La luz es una sola, la de los tornillos: de arriba a la izquierda.
//
// La usan la fila de chapa (render/hud.js) y el tablero negro del Super Etendard (render/tablero_su.js). Todo se hornea una vez (hornoHud)
// menos la sombra de lo que se mueve. Medidas en unidades de diseño; `k` = pixeles por unidad (los desenfoques van en pixeles).
const TAU = Math.PI * 2;
/** Los radios de la boca: donde empieza el canto, donde cae la pared y donde queda la cara. */
const BOCA = { CANTO: 12.7, PARED: 11.9, CARA: 11.05 };
/** Lo que se corre la sombra de una aguja sobre la cara, y su fuerza. */
export const SOMBRA_AGUJA = { X: 0.5, Y: 0.85, A: 0.55 };
/** Los tonos de lo hundido en la chapa comun: [en sombra, medio, con luz]. Los del metal bueno salen de su paleta (tonosBoca). */
const COMUN = { canto: ['#0b0d0e', '#3a4145', '#a9b3b7'], pared: ['#020303', '#0e1112', '#4d565b'] };
export const tonosBoca = m => (m ? { canto: [m.o, m.s, m.h], pared: ['#0b0a08', m.o, m.s] } : COMUN);
const CARA = ['#080a0b', '#11171a', '#232b2f'];
/** Un degrade de arriba a la izquierda a abajo a la derecha, en una pieza de lado `L`. */
export const luz = (g, L, cs) => { const d = g.createLinearGradient(L * 0.18, L * 0.12, L * 0.82, L * 0.92); cs.forEach((q, i) => d.addColorStop(i / (cs.length - 1), q)); return d; };
/** La boca como camino (sin beginPath): `r` de radio; la de arco es recta abajo, con las puntas redondeadas en `q`. */
const traza = (g, c, r, forma, q) => {
  if (forma === 'redondo') { g.moveTo(c + r, c); g.arc(c, c, r, 0, TAU); return; }
  g.moveTo(c - r, c); g.arc(c, c, r, Math.PI, 0); g.lineTo(c + r, c + r - q); g.quadraticCurveTo(c + r, c + r, c + r - q, c + r);
  g.lineTo(c - r + q, c + r); g.quadraticCurveTo(c - r, c + r, c - r, c + r - q); g.closePath();
};
/** La sombra que el borde le tira a lo que esta hundido. `camino` agrega el hueco al trazo (sin beginPath); `L` = el lado de la pieza. */
export function dibHundido(g, k, L, camino, f = 1) {
  g.save(); g.beginPath(); camino(g); g.clip();
  g.shadowColor = `rgba(0,0,0,${0.95 * f})`; g.shadowBlur = 3.2 * k; g.shadowOffsetX = 1.2 * k; g.shadowOffsetY = 1.9 * k;
  g.fillStyle = '#000'; g.beginPath(); g.rect(-L, -L, 3 * L, 3 * L); camino(g); g.fill('evenodd'); g.restore();
}
/** El agujero de la chapa: canto, pared, cara y la sombra del borde. `L` = el lado de la caja, `m` = el metal o nada. */
export function dibBoca(g, k, L, forma, m) {
  const c = L / 2, t = tonosBoca(m), pinta = (r, q, cs) => { g.fillStyle = luz(g, L, cs); g.beginPath(); traza(g, c, r, forma, q); g.fill(); };
  pinta(BOCA.CANTO, 1.9, t.canto); pinta(BOCA.PARED, 1.4, t.pared); pinta(BOCA.CARA, 1, CARA);
  dibHundido(g, k, L, q => traza(q, c, BOCA.CARA, forma, 1));
}
/** El espesor de la chapa: el canto de arriba y el de la izquierda con luz, los otros dos en sombra. */
export function dibCanto(g, L, m) {
  const e = 0.55, lado = (col, ...p) => { g.fillStyle = col; g.beginPath(); p.forEach(([a, b], i) => (i ? g.lineTo(a, b) : g.moveTo(a, b))); g.closePath(); g.fill(); };
  const [l, s] = m ? ['rgba(255,255,255,0.5)', 'rgba(0,0,0,0.42)'] : ['rgba(255,255,255,0.2)', 'rgba(0,0,0,0.5)'];
  lado(l, [0, 0], [L, 0], [L - e, e], [e, e]); lado(l, [0, 0], [e, e], [e, L - e], [0, L]);
  lado(s, [L, 0], [L, L], [L - e, L - e], [L - e, e]); lado(s, [0, L], [e, L - e], [L - e, L - e], [L, L]);
}
/** La sombra de una pieza de w x h (puntas de radio `r`) sobre el tablero, en un lienzo con `m` de margen: la que toca y la que se abre. */
export function dibSombra(g, k, m, w, h, r = 0) {
  g.fillStyle = '#000';
  for (const [col, b, dx, dy] of [['rgba(0,0,0,0.6)', 2, 0.6, 1.1], ['rgba(0,0,0,0.55)', 0.7, 0.2, 0.35]]) {
    g.shadowColor = col; g.shadowBlur = b * k; g.shadowOffsetX = dx * k; g.shadowOffsetY = dy * k; g.beginPath(); if (r) g.roundRect(m, m, w, h, r); else g.rect(m, m, w, h); g.fill();
  }
  g.shadowColor = 'rgba(0,0,0,0)'; g.shadowBlur = g.shadowOffsetX = g.shadowOffsetY = 0;
}
/** El vidrio: una lengua de luz arriba a la izquierda —baja, para no lavar el rojo— y, en los redondos, el filo que da la vuelta abajo a la derecha. */
export function dibVidrio(g, L, forma, r = BOCA.CARA) {
  const c = L / 2; g.save(); g.beginPath(); traza(g, c, r, forma, 1); g.clip();
  const v = g.createLinearGradient(c - 8, c - 11, c + 1, c + 1); v.addColorStop(0, 'rgba(255,255,255,0.16)'); v.addColorStop(0.55, 'rgba(255,255,255,0.05)'); v.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = v; g.beginPath(); g.ellipse(c - 3, c - 7, 11.5, 6, -0.45, 0, TAU); g.fill();
  if (forma === 'redondo') { g.lineCap = 'round'; for (const [a, w] of [[0.05, 1.1], [0.1, 0.5]]) { g.strokeStyle = `rgba(215,232,240,${a})`; g.lineWidth = w; g.beginPath(); g.arc(c, c, r - 0.75, 0.08 * Math.PI, 0.42 * Math.PI); g.stroke(); } }
  g.restore();
}
/** La bola del horizonte, encima de su dibujo: se apaga hacia el canto y el aro le tira su sombra. `R` = su radio; la pieza mide 2R. */
export function dibBola(g, k, R) {
  const cam = q => { q.moveTo(2 * R, R); q.arc(R, R, R, 0, TAU); };
  g.save(); g.beginPath(); cam(g); g.clip();
  const l = g.createRadialGradient(R * 0.82, R * 0.72, R * 0.4, R, R, R); l.addColorStop(0, 'rgba(0,0,0,0)'); l.addColorStop(0.65, 'rgba(0,0,0,0.1)'); l.addColorStop(1, 'rgba(0,0,0,0.5)');
  g.fillStyle = l; g.fillRect(0, 0, 2 * R, 2 * R); g.restore(); dibHundido(g, k, 2 * R, cam, 0.6);
}

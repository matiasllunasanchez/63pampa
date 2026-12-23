// EL METAL DEL CAÑON (22/12/2026, el autor: "y mejora las balas", "los 3 estados"; del marco cuadrado con tuercas que llevaban la plata
// y el oro: "esto asi no, cambia el borde"; y de la chapa del reloj con su tornillo: "esta bien eso, pero hay qe upgradearlo si mejora
// el cañon"): las balas y la chapa del reloj del cañon en la METRALLA comun, de PLATA y de ORO. Los colores, en data/iconos.js
// (CANON_METAL). Todo a trazo y se dibuja una vez: lo guarda el horno del HUD (hornoHud).

// UN TIRO DE CAÑON, con las medidas de un 20 x 110 (185 de largo, 109,5 de vaina, 29,5 el culote y 20 la bala), un poco mas gordo de lo
// que es para que se lea chico. A lo largo, de 0 (el culote) a 1 (la punta); a lo alto, de 0 (el eje) a 1 (el culote).
const VAINA = [[0, 1], [0.022, 1], [0.022, 0.74], [0.05, 0.74], [0.05, 0.98], [0.41, 0.94], [0.47, 0.73], [0.592, 0.73]];
const BALA = [[0.592, 0.66], [0.76, 0.66]], PUNTA = [[0.88, 0.62], [0.985, 0.2]];
const silueta = (g, L, R, medio, curva) => {
  g.beginPath(); g.moveTo(medio[0][0] * L, 0);
  for (const [u, v] of medio) g.lineTo(u * L, -v * R);
  if (curva) { g.quadraticCurveTo(curva[0][0] * L, -curva[0][1] * R, curva[1][0] * L, -curva[1][1] * R); g.lineTo(curva[1][0] * L, curva[1][1] * R); const [u, v] = medio[medio.length - 1]; g.quadraticCurveTo(curva[0][0] * L, curva[0][1] * R, u * L, v * R); }
  for (const [u, v] of [...medio].reverse()) g.lineTo(u * L, v * R);
  g.closePath();
};
/** El redondo de un cilindro acostado: la luz arriba, la sombra abajo y un filo de reflejo en el canto. */
const redondo = (g, R, p) => {
  const d = g.createLinearGradient(0, -R, 0, R);
  for (const [f, c] of [[0, p.s], [0.14, p.g], [0.26, p.h], [0.38, p.h], [0.5, p.g], [0.76, p.s], [0.93, p.o], [1, p.s]]) d.addColorStop(f, c);
  return d;
};
/** Un tiro acostado, la punta a la derecha, con el eje en (x, y): `L` de largo y `A` de alto. `pal.p` = los tonos de la bala (sin ellos, los de la vaina un paso mas oscuros). */
export function dibTiro(g, x, y, L, A, pal) {
  const R = A / 2, p = pal.p || { h: pal.g, g: pal.s, s: pal.o, o: pal.o };
  g.save(); g.translate(x, y); g.lineJoin = 'round';
  g.fillStyle = g.strokeStyle = '#05080a'; g.lineWidth = 0.34;   // el borde, que lo despega del fondo
  silueta(g, L, R, BALA, PUNTA); g.stroke(); silueta(g, L, R, VAINA); g.stroke();
  g.fillStyle = redondo(g, R * 0.66, p); silueta(g, L, R, BALA, PUNTA); g.fill();
  g.fillStyle = redondo(g, R, pal); silueta(g, L, R, VAINA); g.fill();
  g.fillStyle = pal.o; g.fillRect(L * 0.625, -R * 0.66, L * 0.03, R * 1.32);   // la banda de forzamiento
  g.globalAlpha = 0.6; g.fillRect(L * 0.022, -R * 0.74, L * 0.028, R * 1.48); g.fillRect(L * 0.58, -R * 0.73, L * 0.014, R * 1.46);   // la ranura del culote y la boca de la vaina
  g.restore();
}
/** Cuanto toma el metal bueno del color del cielo (la chapa comun, 1): con todo, la plata se veia color crema. */
export const TINTE_BAÑO = 0.3;
/** LA CHAPA del reloj, de metal: un baño que cruza de esquina a esquina, con sus reflejos y el cepillado. Se llama con la boca ya recortada. */
export function baño(g, L, p) {
  const d = g.createLinearGradient(0, 0, L, L * 0.8);
  for (const [f, c] of [[0, p.g], [0.1, p.h], [0.2, p.g], [0.42, p.s], [0.62, p.g], [0.76, p.h], [0.86, p.g], [1, p.s]]) d.addColorStop(f, c);
  g.fillStyle = d; g.fillRect(0, 0, L, L);
}

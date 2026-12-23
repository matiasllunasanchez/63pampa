// LAS GOTAS DEL VIDRIO, lo que comparten la lluvia (render/lluvia_nueva.js), el rocio de volar bajo (render/salitre.js) y el salpicon de la ola
// (render/salpicon_ola.js): de que tamaño salen y que pasa cuando dos se tocan. Sin dibujo y sin estado.
const azar = (a, b) => a + Math.random() * (b - a);
/** EL TAMAÑO (23/12/2026, el autor: "a veces parecen todas del mismo tamaño, darle mas variabilidad"): como en un vidrio de verdad, muchas minimas,
 *  algunas medianas y pocas gordas. `chico` y `grande` son las del medio; salen desde un tercio de la chica hasta el doble de la grande. */
export function tamanoGota(chico, grande) { const q = Math.random(); return q < 0.55 ? chico * azar(0.35, 0.8) : q < 0.87 ? azar(chico, grande) : grande * azar(1.15, 2); }
export const GOTA_MAX = 7, JUNTA = 0.18;   // radio tope de una gota juntada, y cuanto dura el temblor de la union (s)
/** SI DOS SE CHOCAN SE HACEN UNA (23/12, el autor: "si las gotas se chocan (diferentes velocidades) se unen en una"). La mas grande se come a la
 *  otra: queda MAS GRANDE ("mas grande", el autor: se suma la superficie; con el volumen de verdad casi no se notaba) y promedia lugar y velocidad por peso. `gana.une` arranca en 1 y es el temblor (lo gasta `tiembla`). */
export function juntaGotas(L) {
  for (let i = L.length - 1; i > 0; i--) {
    const a = L[i]; if (a.t < 0) continue;
    for (let j = i - 1; j >= 0; j--) {
      const b = L[j], s = (a.r + b.r) * 0.8, dx = a.x - b.x, dy = a.y - b.y;
      if (b.t < 0 || dx > s || dx < -s || dy > s || dy < -s || dx * dx + dy * dy > s * s) continue;
      const g = a.r > b.r ? a : b, c = g === a ? b : a, vg = g.r ** 3, vc = c.r ** 3, k = vc / (vg + vc);
      g.x += (c.x - g.x) * k; g.y += (c.y - g.y) * k; g.v += (c.v - g.v) * k; g.r = Math.max(g.r, Math.min(GOTA_MAX, Math.hypot(g.r, c.r)));
      if (g.rMax) g.rMax = Math.max(g.rMax, g.r); g.a = Math.max(g.a ?? 1, c.a ?? 1); if (k > 0.04) g.une = 1;
      if (g !== b) L[j] = g; L.splice(i, 1); break;                                             // (queda la que gana, en el lugar de abajo)
    }
  }
}
/** El temblor de una gota recien juntada: por cuanto se multiplica su tamaño en este cuadro. */
export function tiembla(g, dt) { if (!(g.une > 0)) return 1; g.une -= dt / JUNTA; return 1 + 0.35 * Math.max(0, g.une) * Math.cos((1 - g.une) * 7); }

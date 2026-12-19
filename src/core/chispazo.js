// LOS RAYOS DE LA CONCENTRACIÓN MÁXIMA (19/12, el autor via DEMO: "los efectos de rayitos me gustaria profesionalizarlos un poco
// mejor"). Antes cada rayo se sorteaba de nuevo en CADA cuadro y se leia como ruido. Aca vive la forma y la vida de cada uno, puro y
// en segundos; los dibuja render/chispazo.js, y los usan el cartel (render/rotulo.js) y la cara del piloto (render/hud.js).

/** Un sorteo propio (xorshift): no toca el Math.random del juego. */
export function sorteo(semilla) {
  let s = (semilla | 0) || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

/** LA FORMA: se parte al medio una y otra vez, y cada medio se corre un poco, la mitad que el anterior (2^niveles tramos).
 *  `abre`: cuanto se aparta de la recta, en fraccion del largo. Devuelve [[x, y], ...], con las puntas en su lugar. */
export function forma(x0, y0, x1, y1, abre, azar, niveles = 4) {
  let pts = [[x0, y0], [x1, y1]], d = Math.hypot(x1 - x0, y1 - y0) * abre;
  for (let n = 0; n < niveles; n++, d *= 0.52) {
    const q = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], l = Math.hypot(bx - ax, by - ay) || 1, k = (azar() - 0.5) * 2 * d;
      q.push([(ax + bx) / 2 - (by - ay) / l * k, (ay + by) / 2 + (bx - ax) / l * k], pts[i]);
    }
    pts = q;
  }
  return pts;
}

/** LA VIDA de un rayo (s): CAE (la punta corre hasta el final), QUEDA (con un parpadeo: pega, afloja y vuelve a pegar), APAGA. */
export const RAYO = { CAE: 0.035, QUEDA: 0.11, APAGA: 0.13, TIEMBLA: 0.045, GRANDE: 1.35 };
const suave = (a, b, x) => { const k = Math.max(0, Math.min(1, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
/** Cuanto brilla a los `e` segundos de nacer (0..1); `largo` estira la vida (los grandes). */
export function brilloRayo(e, largo = 1) {
  const q = e / largo;
  if (q < 0 || q >= RAYO.CAE + RAYO.QUEDA + RAYO.APAGA) return 0;
  if (q < RAYO.CAE) return 0.7 + 0.3 * q / RAYO.CAE;
  const h = q - RAYO.CAE;
  if (h < RAYO.QUEDA) return 1 - 0.45 * suave(0, 0.03, h) + 0.4 * suave(0.04, 0.055, h);
  return 0.95 * Math.pow(1 - (h - RAYO.QUEDA) / RAYO.APAGA, 1.6);
}

/** UNA TANDA de rayos que se van turnando. `nace(azar, grande)` da { x0, y0, x1, y1, abre } o null (en esta no sale); `max` a la vez,
 *  uno nuevo cada `cada` s (con su variacion), y uno GRANDE cada `cadaGrande`. `paso(t)` los hace vivir y devuelve los vivos. */
export function crearChispazos({ max, cada, cadaGrande, semilla = 7 }) {
  const azar = sorteo(semilla);
  let vivos = [], ult = -1, prox = 0, proxG = 0;
  return {
    paso(t, nace) {
      if (ult < 0 || t < ult || t - ult > 0.4) { vivos = []; prox = t; proxG = t + cadaGrande * (0.3 + 0.4 * azar()); }   // empieza de cero
      ult = t;
      vivos = vivos.filter(r => brilloRayo(t - r.t0, r.largo) > 0);
      if (t >= prox && vivos.length < max) {
        const grande = t >= proxG, b = nace(azar, grande);
        prox = t + cada * (0.5 + azar());
        if (grande) proxG = t + cadaGrande * (0.7 + 0.6 * azar());
        if (b) {
          const tronco = forma(b.x0, b.y0, b.x1, b.y1, b.abre, azar), largo = Math.hypot(b.x1 - b.x0, b.y1 - b.y0), ramas = [];
          // LAS RAMAS: una o dos, mas finas, que se abren del tronco hacia adelante
          for (let k = 0, n = grande ? 2 : azar() < 0.55 ? 1 : 0; k < n; k++) {
            const i = 3 + Math.floor(azar() * 9), [px, py] = tronco[i], a = Math.atan2(b.y1 - b.y0, b.x1 - b.x0) + (azar() < 0.5 ? -1 : 1) * (0.5 + 0.5 * azar());
            const l = largo * (0.22 + 0.2 * azar());
            ramas.push({ i, pts: forma(px, py, px + Math.cos(a) * l, py + Math.sin(a) * l, 0.22, azar, 3) });
          }
          vivos.push({ ...b, grande, t0: t, largo: grande ? RAYO.GRANDE : 1, tronco, ramas, tiembla: [], tT: -1 });
        }
      }
      // EL TEMBLOR: mientras vive, los puntos del medio se corren apenas, cada TIEMBLA s y no cada cuadro
      for (const r of vivos) if (r.tT < 0 || t - r.tT >= RAYO.TIEMBLA) { r.tT = t; r.tiembla = r.tronco.map(() => [azar() - 0.5, azar() - 0.5]); }
      return vivos;
    },
    limpia() { vivos = []; ult = -1; },
  };
}

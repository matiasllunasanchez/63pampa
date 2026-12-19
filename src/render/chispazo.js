// EL DIBUJO DE LOS RAYOS de la CONCENTRACIÓN MÁXIMA (19/12; la forma y la vida, en core/chispazo.js): el nucleo casi blanco, que se afina
// hacia la punta, y un halo amarillo en capas. Uno solo para el cartel y la cara del piloto. Sin shadowBlur: son poligonos llenos.
import { ctx } from './ctx.js';
import { RAYO, brilloRayo } from '../core/chispazo.js';

/** De afuera hacia adentro: [ancho en nucleos, color, opacidad]. El oscuro es un filo: sobre la letra, que es del mismo amarillo, lo despega. */
const CAPAS = [[6.5, '#ffc83c', 0.16], [3.4, '#2a1c02', 0.5], [2.6, '#ffd63c', 0.55], [1.8, '#fff08a', 0.7], [1, '#fffef2', 1]];

/** El quebrado `pts` como una tira que se afina: `a` de grueso al empezar, casi nada en la punta. */
function tira(pts, a, fin) {
  const n = pts.length - 1, izq = [], der = [];
  for (let i = 0; i <= n; i++) {
    const p = pts[Math.max(0, i - 1)], q = pts[Math.min(n, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const g = a / 2 * (1 - (1 - fin) * i / n), nx = -(q[1] - p[1]) / l * g, ny = (q[0] - p[0]) / l * g;
    izq.push([pts[i][0] + nx, pts[i][1] + ny]); der.push([pts[i][0] - nx, pts[i][1] - ny]);
  }
  ctx.moveTo(izq[0][0], izq[0][1]);
  for (const p of izq) ctx.lineTo(p[0], p[1]);
  for (let i = n; i >= 0; i--) ctx.lineTo(der[i][0], der[i][1]);
  ctx.closePath();
}

/** Los rayos vivos a los `t` s. `grosor`: el del nucleo; `sacude`: cuanto se corre el temblor. */
export function drawChispazos(vivos, t, grosor, sacude) {
  const alfa = ctx.globalAlpha;
  for (const r of vivos) {
    const e = t - r.t0, b = brilloRayo(e, r.largo);
    if (b <= 0) continue;
    const n = r.tronco.length - 1, hasta = Math.max(1, Math.ceil(n * Math.min(1, e / r.largo / RAYO.CAE)));
    const mueve = (p, i) => i === 0 || i >= n ? p : [p[0] + r.tiembla[i][0] * sacude, p[1] + r.tiembla[i][1] * sacude];
    const tronco = r.tronco.slice(0, hasta + 1).map(mueve), g = grosor * (r.grande ? 1.35 : 1);
    const fin = r.salta ? 0.6 : 0.12;   // el que salta de letra a letra llega entero; el que se escapa al aire, en punta
    const ramas = r.ramas.filter(m => m.i < hasta).map(m => { const p = tronco[m.i], d = [p[0] - m.pts[0][0], p[1] - m.pts[0][1]]; return m.pts.map(q => [q[0] + d[0], q[1] + d[1]]); });
    for (const [k, col, a] of CAPAS) {
      ctx.globalAlpha = alfa * a * b; ctx.fillStyle = col;
      ctx.beginPath(); tira(tronco, g * k, fin); ctx.fill('nonzero');
      if (ramas.length) { ctx.globalAlpha = alfa * a * b * 0.8; ctx.beginPath(); for (const m of ramas) tira(m, g * k * 0.6, 0.1); ctx.fill('nonzero'); }
    }
  }
  ctx.globalAlpha = alfa;
}

/** EL GOLPE DE LUZ donde pega: una mancha redonda, horneada una vez. */
let mancha = null;
export const LUZ = 32;
export function manchaLuz() {
  if (mancha) return mancha;
  mancha = document.createElement('canvas'); mancha.width = mancha.height = LUZ * 2;
  const g = mancha.getContext('2d'), gr = g.createRadialGradient(LUZ, LUZ, 0, LUZ, LUZ, LUZ);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,252,220,0.75)'); gr.addColorStop(1, 'rgba(255,240,138,0)');
  g.fillStyle = gr; g.fillRect(0, 0, LUZ * 2, LUZ * 2);
  return mancha;
}
/** Cuanto alumbra el golpe: fuerte al pegar y se va enseguida. */
export const golpeLuz = (r, t) => Math.max(0, 1 - (t - r.t0) / 0.14) * (r.grande ? 1 : 0.8);

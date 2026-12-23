// DONDE PEGA LA LLUVIA (23/12, el autor: "y el efecto velocidad y la lluvia tambien"): la gota no se corta en el aire. Al caer en el mar levanta una
// coronita y deja un aro que se abre, mas grande cuanto mas cerca. Y con lluvia fuerte, a lo lejos, las CORTINAS: franjas de agua que corren con el viento.
import { ctx, W, HOR, SC } from './ctx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { proj } from '../core/fx.js';
import { esTierraEn } from '../core/geografia.js';
import { enLasIslas } from './climas_nuevos.js';

const VIDA = 0.34, TOPE = 190, Z = [9, 95], golpes = []; let ult = 0, tela = null, corre = 0;
const pix = v => Math.round(v * SC) / SC;
export function gotasEnElMar(cuanta, col, luz) {
  const ya = performance.now() / 1000, dt = ult ? Math.min(0.05, ya - ult) : 0; ult = ya;
  if (enLasIslas() || !cuanta || plane.y > 90) { golpes.length = 0; return; }
  for (let i = Math.floor(TOPE / VIDA * cuanta * dt + Math.random()); i > 0 && golpes.length < TOPE; i--) {
    const z = Z[0] + (Z[1] - Z[0]) * Math.random() ** 1.5, x = plane.x + (Math.random() * 2 - 1) * z * 1.25; golpes.push({ x, wz: run.dist + z, t: 0, r: 0.6 + Math.random() * 0.8 });
  }
  const aro = [new Path2D(), new Path2D()], cor = new Path2D();
  for (let i = golpes.length - 1; i >= 0; i--) {
    const g = golpes[i]; g.t += dt; const z = g.wz - run.dist, u = g.t / VIDA; if (u >= 1 || z < 5) { golpes.splice(i, 1); continue; }
    if (g.tierra == null) g.tierra = !!esTierraEn(g.x, g.wz); if (g.tierra) continue;
    const s = proj(g.x, 0, z); if (s.y < HOR + 6) continue;
    const r = s.k * 0.3 * g.r * (0.35 + u); if (r > 0.3) { const p = aro[u < 0.5 ? 0 : 1]; p.moveTo(s.x + r, s.y); for (let q = 1; q <= 10; q++) p.lineTo(s.x + r * Math.cos(q * Math.PI / 5), s.y + r * 0.3 * Math.sin(q * Math.PI / 5)); }
    if (u < 0.45) { const h = Math.max(0.5, s.k * 0.3 * g.r * Math.sin(u / 0.45 * Math.PI)), w = Math.max(0.25, s.k * 0.045); cor.rect(pix(s.x - w / 2), pix(s.y - h), w, h); if (s.k > 5) { cor.rect(pix(s.x - w * 3), pix(s.y - h * 0.55), w * 0.8, h * 0.4); cor.rect(pix(s.x + w * 2.4), pix(s.y - h * 0.65), w * 0.8, h * 0.4); } }
  }
  ctx.save(); ctx.strokeStyle = ctx.fillStyle = col; ctx.lineWidth = 0.35; ctx.globalAlpha = Math.min(0.7, 0.42 * luz); ctx.stroke(aro[0]); ctx.globalAlpha = 0.22 * luz; ctx.stroke(aro[1]); ctx.globalAlpha = Math.min(0.85, 0.6 * luz); ctx.fill(cor); ctx.restore();
}
/** Las cortinas: un paño horneado de rayas finas que se junta y se abre, corriendo a lo ancho. `ang` el de la caida. */
export function cortinas(cuanta, col, ang, dt) {
  if (cuanta < 0.5 || enLasIslas()) return;
  if (!tela) { const w = 480, h = 90; tela = document.createElement('canvas'); tela.width = w; tela.height = h; const g = tela.getContext('2d'), im = g.createImageData(w, h);
    for (let x = 0; x < w; x++) { const p = x / w * Math.PI * 2, b = Math.max(0, 0.5 * Math.sin(p * 2 + 1) + 0.35 * Math.sin(p * 5) + 0.25 * Math.sin(p * 9 + 2)), f = 0.45 + 0.55 * (Math.abs(Math.sin(x * 127.1) * 43758.5) % 1);
      for (let y = 0; y < h; y++) { const v = y / h, i = (y * w + x) * 4; im.data[i] = im.data[i + 1] = im.data[i + 2] = 255; im.data[i + 3] = 255 * b * f * Math.min(1, v * 2.2) * Math.min(1, (1 - v) * 7); } }
    g.putImageData(im, 0, 0); }
  corre = (corre + dt * (10 + 40 * Math.abs(Math.sin(ang)))) % W;
  const sg = ang >= 0 ? -1 : 1, x0 = ((sg * corre) % W + W) % W, sm = ctx.imageSmoothingEnabled; tinta(col);
  ctx.save(); ctx.globalAlpha = 0.15 * cuanta; ctx.imageSmoothingEnabled = true; ctx.transform(1, 0, -Math.tan(ang) * 0.6, 1, Math.tan(ang) * 0.6 * HOR, 0);
  for (const x of [x0 - W * 2, x0 - W, x0, x0 + W]) ctx.drawImage(tela, x, HOR - 66, W + 0.5, 74); ctx.restore(); ctx.imageSmoothingEnabled = sm;
}
let deCol = ''; function tinta(c) { if (c === deCol) return; deCol = c; const g = tela.getContext('2d'); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, tela.width, tela.height); g.globalCompositeOperation = 'source-over'; }

// EL PAPEL DE LOS MENUS (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md): en tierra, la interfaz es papel. Una sola hoja con su
// fibra, hecha una vez en un lienzo aparte; cada ficha, cinta o carta es un recorte de esa hoja.
import { ctx, W as NW, H as NH } from './ctx.js';
import { UI } from '../data/palette.js';

const K = 2;
let hoja = null, album = null;
const azar = sem => () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(pinta) {
  const c = document.createElement('canvas'); c.width = NW * K; c.height = NH * K;
  const g = c.getContext('2d'); g.scale(K, K); pinta(g); return c;
}
function fibra(g, rnd, x, y, w, h, n) {
  for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.35 ? '#e2d6bb' : '#efe7d4'; g.fillRect(x + Math.floor(rnd() * (w - 4) * K) / K, y + Math.floor(rnd() * h * K) / K, 1 + rnd() * 3, 0.5); }
}
function laHoja() {
  return hoja || (hoja = lienzo(g => { g.fillStyle = UI.papel; g.fillRect(0, 0, NW, NH); fibra(g, azar(1982), 0, 0, NW, NH, 1500); }));
}
/** Pinta papel en el rectangulo (para usar con un recorte ya puesto, o solo). */
export function papel(x, y, w, h) {
  const sx = Math.min(Math.max(0, x), NW - 1), sy = Math.min(Math.max(0, y), NH - 1);
  ctx.drawImage(laHoja(), sx * K, sy * K, Math.min(w, NW - sx) * K, Math.min(h, NH - sy) * K, x, y, w, h);
}
/** Una FICHA: papel con su sombra dura y el filo. */
export function fichaPapel(x, y, w, h, sombra = 2) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)'; ctx.fillRect(x + sombra, y + sombra, w, h);
  papel(x, y, w, h);
  ctx.fillStyle = UI.papelSombra; ctx.fillRect(x, y + h - 0.7, w, 0.7); ctx.fillRect(x + w - 0.7, y, 0.7, h);
}
/** LA CINTA de la fila marcada: una tira de papel cortada a mano (las puntas dentadas). */
export function cinta(x, y, w, h) {
  const n = Math.max(2, Math.round(h / 3)), d = h / n;
  const forma = (dx, dy) => {
    ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + w + dx, y + dy);
    for (let i = 0; i < n; i++) { ctx.lineTo(x + w - 1.6 + dx, y + (i + 0.5) * d + dy); ctx.lineTo(x + w + dx, y + (i + 1) * d + dy); }
    for (let i = n; i > 0; i--) { ctx.lineTo(x + dx, y + i * d + dy); ctx.lineTo(x + 1.6 + dx, y + (i - 0.5) * d + dy); }
    ctx.closePath();
  };
  ctx.save();
  forma(1.5, 1.5); ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'; ctx.fill();
  forma(0, 0); ctx.clip(); papel(x, y, w, h);
  ctx.restore();
}
/** Dos tiritas de cinta de enmascarar en las esquinas de arriba de una lamina pegada. */
export function pegada(x, y, w) {
  for (const [cx, a] of [[x, -0.6], [x + w, 0.6]]) { ctx.save(); ctx.translate(cx, y); ctx.rotate(a); ctx.fillStyle = 'rgba(214, 196, 140, 0.9)'; ctx.fillRect(-7, -2.5, 14, 5); ctx.restore(); }
}
/** EL ALBUM ABIERTO sobre la mesa: las dos paginas y el lomo. */
export function albumAbierto() {
  if (!album) album = lienzo(g => {
    const rnd = azar(632);
    g.fillStyle = UI.mesa; g.fillRect(0, 0, NW, NH);
    for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? '#25211b' : '#171410'; g.fillRect(rnd() * NW, Math.floor(rnd() * NH * K) / K, 12 + rnd() * 60, 1); }
    const y = 5, h = NH - 25, m = 208;
    g.fillStyle = '#0c0a08'; g.fillRect(8, y + 4, NW - 12, h);
    g.fillStyle = '#4a2f22'; g.fillRect(3, y - 2, NW - 6, h + 4);              // la tapa
    for (const [x, w] of [[7, m - 7], [m, NW - 7 - m]]) {
      g.fillStyle = UI.papelSombra; g.fillRect(x, y + 1.5, w, h);
      g.fillStyle = UI.papel; g.fillRect(x, y, w, h); fibra(g, rnd, x, y, w, h, 700);
    }
    const s = g.createLinearGradient(m - 11, 0, m + 11, 0);                     // el lomo
    s.addColorStop(0, 'rgba(60, 45, 25, 0)'); s.addColorStop(0.48, 'rgba(60, 45, 25, 0.38)'); s.addColorStop(0.52, 'rgba(60, 45, 25, 0.38)'); s.addColorStop(1, 'rgba(60, 45, 25, 0)');
    g.fillStyle = s; g.fillRect(m - 11, y, 22, h);
  });
  ctx.drawImage(album, 0, 0, NW, NH);
}
/** EL VELO DE LAS LISTAS: oscuro donde va el texto, a la izquierda; a la derecha se ve la ilustracion. */
export function veloLista() {
  const g = ctx.createLinearGradient(0, 0, NW, 0);
  g.addColorStop(0, 'rgba(10, 13, 15, 0.86)'); g.addColorStop(0.38, 'rgba(10, 13, 15, 0.66)'); g.addColorStop(0.75, 'rgba(10, 13, 15, 0.22)'); g.addColorStop(1, 'rgba(10, 13, 15, 0.30)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, NW, NH);
}

// LOS PUENTES DEL CALLEJON (24/12): el de ACERO y el de MADERA, los dos DE PUEBLO (el autor: "las luces son de una ciudad, no de malvinas" / "quiza puede ser
// algun puente de pueblo"): hierro liviano y oxidado, tablones, remiendos, pilas de piedra y tres faroles a kerosen. La idea sale del de Bodie Creek, de la estancia
// de Goose Green (armazon de acero, piso de madera, pilas de piedra); no es una copia de ese ni de ninguno.
// Salieron de render/paredes.js cuando se rehicieron (el autor: "mejora esa columna de puente /
// y el puente en general / aplica luz al puente / y sombras / y de noche luces algunas como la pista / depende si el puente es de metal o de madera").
// Lo que mata es la franja b.y0..b.y1 (core/zigzag.js), que no cambia: aca solo se dibuja. Los tiros: core/suelo_tiro.js.
//
// LA LUZ. En el pasillo el sol esta siempre ADELANTE, asi que un puente se ve a contraluz: las caras que miran al avion van en sombra y cada pieza prende
// el canto que da al sol, mas cuanto mas cerca de el queda en la pantalla. De ahi salen tambien la sombra sobre el agua, que viene hacia el avion, y los
// brillos de la panza. Sin sol (nublado, tormenta) queda la sombra blanda de abajo. DE NOCHE (data/noche.js) se prenden faroles a
// kerosen, pocos y flojos; de dia estan igual, apagados.
import { ctx, px, W, HOR, F } from './ctx.js';
import { cam, cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { sueloEn } from '../core/geografia.js';
import { theme } from './theme.js';
import { mez } from './paredes.js';
import { luz } from './brillo.js';
import { clima } from './climas_nuevos.js';
import { solAhora } from './mar_nuevo.js';
import { esNoche } from '../data/noche.js';
import { ZZ_PARED_X, ZZ_PUENTE_PILAR } from '../data/tuning.js';

const hash2 = (a, b) => { let h = Math.imul((a | 0) ^ 0x9e37, 374761393) + Math.imul((b | 0) + 17, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const quad = (c, ax, ay, bx, by, cx, cy, dx, dy) => { c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(cx, cy); c.lineTo(dx, dy); c.closePath(); c.fill(); };
const NIV = 6, SOL = { x: W / 2, y: HOR - 12, f: 0, hex: '#ffb05c' };
/** El sol de este cuadro, donde lo puso el mar (render/mar_nuevo.js `solAhora`), con el color de este cielo. */
function miraElSol() {
  const a = clima().astro; SOL.x = solAhora.x; SOL.y = solAhora.y; SOL.f = a && !esNoche(cfg.sky) ? solAhora.f : 0;
  if (a) SOL.hex = '#' + a.split(',').map(v => (+v | 0).toString(16).padStart(2, '0')).join('');
}
const cercaDelSol = (x, y) => SOL.f * Math.exp(-Math.hypot(x - SOL.x, (y - SOL.y) * 1.3) / 120);
/** Los tonos de un material: cuerpo, sombra, y la luz en NIV pasos hasta el color del sol. */
function tonos(base, L, nb, s) {
  const luzB = mez(mez(base, '#b4bab8', 0.42), L.luz, 0.3 - s * 0.4), t = { cuerpo: nb(mez(base, L.som, 0.3 + s)), som: nb(mez(base, L.som, 0.72 + s * 0.3)), luzs: [], cuerpos: [] };
  for (let i = 0; i < NIV; i++) { const u = i / (NIV - 1); t.luzs.push(nb(mez(luzB, SOL.hex, u * 0.92))); t.cuerpos.push(nb(mez(mez(base, L.som, 0.3 + s), SOL.hex, u * 0.3))); }
  t.luz = t.luzs[0]; return t;
}
const nivel = (x, y) => Math.min(NIV - 1, Math.round(cercaDelSol(x, y) * NIV));

/** Una pieza recta de (xa, ya) a (xb, yb) a la profundidad `z`, de `g` metros de ancho: el cuerpo, el canto que mira al sol y el otro en sombra. */
function pieza(xa, ya, xb, yb, z, g, c, fino) {
  const A = proj(xa, ya, z), B = proj(xb, yb, z), dx = B.x - A.x, dy = B.y - A.y, l = Math.hypot(dx, dy) || 1, w = Math.max(0.5, g * A.k / 2), mx = (A.x + B.x) / 2, my = (A.y + B.y) / 2;
  let nx = -dy / l, ny = dx / l; const alSol = SOL.f > 0.05 ? nx * (SOL.x - mx) + ny * (SOL.y - my) < 0 : ny > 0 || (ny === 0 && nx > 0); if (alSol) { nx = -nx; ny = -ny; }
  const n = nivel(mx, my), tira = (a, b, col) => { ctx.fillStyle = col; quad(ctx, A.x + nx * a, A.y + ny * a, B.x + nx * a, B.y + ny * a, B.x + nx * b, B.y + ny * b, A.x + nx * b, A.y + ny * b); };
  tira(w, -w, c.cuerpos[n]);
  if (fino && w > 0.8) { tira(w, w * 0.45, c.luzs[n]); tira(-w * 0.35, -w, c.som); }
}
/** Una franja de punta a punta entre dos alturas, a la profundidad `z`; `col` un tono, o [lejos, cerca] del sol. */
function franja(ancho, y0, y1, z, col, alfa = 1) {
  const A = proj(-ancho, y1, z), B = proj(ancho, y1, z), C = proj(-ancho, y0, z), D = proj(ancho, y0, z); ctx.globalAlpha = alfa;
  if (Array.isArray(col)) { const R = 190, g = ctx.createLinearGradient(SOL.x - R, 0, SOL.x + R, 0); g.addColorStop(0, col[0]); g.addColorStop(0.5, SOL.f > 0.05 ? mez(col[0], col[1], cercaDelSol(SOL.x, A.y)) : col[0]); g.addColorStop(1, col[0]); ctx.fillStyle = g; } else ctx.fillStyle = col;
  quad(ctx, A.x, A.y, B.x, B.y, D.x, D.y, C.x, C.y); ctx.globalAlpha = 1; return { A, B, C, D };
}
/** Una cara acostada (`y` fija) entre dos profundidades. */
function losa(xa, xb, y, za, zb, col, da = 0, db = 0) {
  const a = proj(xa + db, y, zb), b = proj(xb + db, y, zb), c = proj(xb + da, y, za), d = proj(xa + da, y, za);
  ctx.fillStyle = col; quad(ctx, a.x, a.y, b.x, b.y, c.x, c.y, d.x, d.y);
}
/** LA SOMBRA EN EL AGUA (o en la tierra). Con sol viene hacia el avion, tan larga como bajo este, y se corre al lado contrario; el borde ondea con el mar. Sin
 *  sol es una mancha blanda justo debajo. `pies`: [x, medio ancho] de cada columna. */
function sombraDelPuente(b, cz, cz1, ancho, pies, nb, L, niebla, calado) {
  const f = SOL.f, tinta = nb(mez(L.som, '#05070a', 0.75)), tope = 2.6;
  const bruta = (z0, z1, a) => { z0 = Math.max(tope, z0); if (z1 <= z0) return; ctx.globalAlpha = a * (1 - niebla); losa(-ancho, ancho, 0, z0, z1, tinta); };
  bruta(cz - 1, cz1 + 1, 0.16); bruta(cz + 2, cz1 - 2, 0.12);
  if (f > 0.05) {
    const largo = Math.max(0.55, Math.min(2.1, 34 / Math.max(10, HOR - SOL.y))), az = -(SOL.x - W / 2) / F, z0 = cz - b.y0 * largo - 1, z1 = cz1 - b.y0 * largo;
    const N = 9; for (let i = 0; i < N; i++) { const u = i / N, za = Math.max(tope, z0 + (z1 - z0) * u), zb = z0 + (z1 - z0) * (u + 0.94 / N); if (zb <= za) continue; const o = Math.sin(run.t * 1.7 + i * 1.9) * 0.8; ctx.globalAlpha = f * (i === 0 || i === N - 1 ? 0.2 : 0.36) * (1 - niebla); losa(-ancho, ancho, 0, za, zb + o * 0.2, tinta); }
    if (calado) for (let i = 0; i < 10; i++) { const x = -ancho + ancho * 2 * (i + 0.5) / 10, y1 = b.y1 * largo, za = Math.max(tope, cz - y1), zb = z0; if (zb > za) { ctx.globalAlpha = f * 0.18 * (1 - niebla); losa(x - 0.8, x + 0.8, 0, za, zb, tinta, az * y1, az * b.y0 * largo); } }   // la celosia: listones sueltos
    for (const [x, m] of pies) for (const z of [cz1, cz]) { const l = b.y0 * largo, za = Math.max(tope, z - l), q = (z - za) / l; if (za >= z) continue; ctx.globalAlpha = f * 0.34 * (1 - niebla); losa(x - m, x + m, 0, za, z, tinta, az * l * q); }
  }
  ctx.globalAlpha = 1;
}
/** UN FAROL A KEROSEN en un palo, SOBRE el tablero (24/12, el autor: "la luz del puente no tiene sentido abajo, debe ir arriba por donde pasan las personas"):
 *  `y0` el piso, `y` el farol. De noche alumbra un pedacito del paso y parpadea; de dia, apagado. Sin reflejo en el agua: desde abajo lo tapa el tablero. */
function farol(x, y0, y, z, noche, niebla, i, madera) {
  const s = proj(x, y, z), p = proj(x, y0, z), t = Math.max(0.9, Math.min(s.k * 0.36, 4.5)); if (s.x < -60 || s.x > W + 60) return;
  const w = Math.max(0.5, s.k * 0.16); ctx.globalAlpha = 1 - niebla * 0.5;
  if (noche) {
    const v = 0.78 + 0.22 * Math.sin(run.t * 9 + i * 4.1) * Math.sin(run.t * 5.3 + i), col = [255, 158, 70], a = v * (1 - niebla * 0.6), R = Math.max(5, s.k * 3);
    luz(ctx, s.x, s.y, Math.max(6, s.k * 3.2), col, 0.62 * a);
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R); g.addColorStop(0, `rgba(${col},${0.85 * a})`); g.addColorStop(0.4, `rgba(${col},${0.32 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(s.x, s.y, R, 0, 6.2832); ctx.fill();
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, 0.22); const c = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.3); c.addColorStop(0, `rgba(${col},${0.55 * a})`); c.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(0, 0, R * 1.3, 0, 6.2832); ctx.fill(); ctx.restore();   // el charco de luz en el piso
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.fillStyle = madera; ctx.fillRect(s.x - w / 2 + t * 0.7, s.y - t * 0.9, w, p.y - s.y + t * 0.9); ctx.fillRect(s.x, s.y - t * 0.9, t * 0.7, w * 0.7); ctx.fillStyle = '#23272a'; ctx.fillRect(s.x - t * 0.7, s.y - t * 0.85, t * 1.4, t * 0.4);
  ctx.fillStyle = noche ? '#ffc978' : '#6d6a5e'; ctx.fillRect(s.x - t / 2, s.y - t * 0.45, t, t * 0.75);
  ctx.globalAlpha = 1;
}
/** EL CAJON DE HORMIGON al pie de cada torre, redondo (24/12, el autor: "la union entre las columnas y el agua es demasiado falsa, mejorala. y aca hay algo
 *  punteagudo": era una caja sin costado, y su tapa salia en punta). El borde de abajo es una elipse acostada en el mar, asi que el agua lo RODEA: la sombra de
 *  contacto, el reflejo partido, la franja mojada con algas que sube y baja con el oleaje, y la espuma que rompe contra el frente y se abre en anillos. */
function cajon(cx, z, nb, L, lejos, agua, niebla, det, R = 4, H = 2.2, piedra = '#8d8c84', hiladas = R < 3) {
  const zc = z + R; if (z < 3.5) return;
  const roca = theme.land.rock, elipse = y => { const n = proj(cx, y, z), f = proj(cx, y, zc + R), c = proj(cx, y, zc); return { x: c.x, y: (n.y + f.y) / 2, rx: R * c.k, ry: Math.max(0.3, Math.abs(n.y - f.y) / 2), k: c.k }; };
  const T = elipse(H), B = elipse(0), k = B.k, sd = (cx * 3 | 0) + (lejos ? 50 : 0), t = run.t, sube = Math.sin(t * 1.3 + sd) * 0.18;
  const seco = mez(roca, piedra, 0.62), osc = lejos ? 0.42 : 0.2, tono = (c, q) => nb(mez(c, L.som, Math.min(0.95, q + osc)));
  const disco = (E, m, n = m) => { ctx.beginPath(); ctx.ellipse(E.x, E.y, E.rx * m, E.ry * n, 0, 0, 6.2832); ctx.fill(); };
  if (agua) {
    ctx.fillStyle = nb(mez(roca, '#04070a', 0.9));
    for (const [m, a] of [[1.45, 0.16], [1.25, 0.24], [1.1, 0.34]]) { ctx.globalAlpha = a * (1 - niebla); disco(B, m); }   // la sombra de contacto
    const h = Math.min(46, 7 * k), n = det ? 12 : 5;   // el reflejo, que se deshace hacia abajo
    for (let i = 0; i < n; i++) { const u = i / n, w = B.rx * (0.96 - u * 0.3); ctx.globalAlpha = 0.4 * (1 - u) * (1 - niebla); ctx.fillRect(B.x - w + Math.sin(t * 2.6 + i * 1.9) * B.rx * 0.13 * (0.3 + u), B.y + B.ry * 0.6 + h * u, w * 2 * (0.75 + 0.25 * hash2(i, sd)), h / n * 0.6); }
  }
  ctx.globalAlpha = 1;
  // EL CUERPO: un cilindro, con la luz corrida a un lado
  const cuerpo = (y0, y1, c) => { const A = elipse(y1), D = elipse(y0), g = ctx.createLinearGradient(D.x - D.rx, 0, D.x + D.rx, 0);
    const h = SOL.x < D.x, p = [tono(mez(mez(c, L.luz, 0.3), SOL.hex, 0.55 * cercaDelSol(D.x, D.y)), 0), tono(c, 0.2), tono(c, 0.42), tono(c, 0.66)];   // (contra el sol: la luz entra por el canto que lo mira)
    [0.03, 0.3, 0.62, 1].forEach((q, i) => g.addColorStop(h ? q : 1 - q, p[i]));
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(A.x, A.y, A.rx, A.ry, 0, 3.1416, 0, true); ctx.lineTo(D.x + D.rx, D.y); ctx.ellipse(D.x, D.y, D.rx, D.ry, 0, 0, 3.1416); ctx.closePath(); ctx.fill(); };
  cuerpo(0, H, seco);
  const borde = (a, y) => { const E = elipse(y); return [E.x + Math.cos(a) * E.rx, E.y + Math.sin(a) * E.ry]; };   // un punto de la cara de adelante, a 0..pi
  if (det && hiladas) for (let f = 0, nf = R > 3 ? 4 : 3; f < nf; f++) {   // LAS HILADAS DE PIEDRA: cada una con su tono y su junta, trabadas y desparejas
    const y1 = H * (nf - f) / nf, y0 = y1 - H / nf, np = R > 3 ? 11 : 7;
    for (let i = 0; i < np; i++) { const q = hash2(i + f * 19, sd), a = 3.1416 * Math.min(1, (i + (f % 2) * 0.5 + q * 0.25) / np), a2 = 3.1416 * Math.min(1, (i + 0.9 + (f % 2) * 0.5) / np), [xa, ya] = borde(a, y1), [xb] = borde(a2, y1), [, yb] = borde(a, y0);
      ctx.globalAlpha = 0.5; ctx.fillStyle = q > 0.5 ? tono(mez(seco, L.luz, 0.4 * q), 0.12) : tono(seco, 0.55); ctx.fillRect(Math.min(xa, xb), ya, Math.abs(xb - xa), yb - ya);
      ctx.globalAlpha = 0.8; ctx.fillStyle = tono(seco, 0.8); const j = Math.max(0.3, 0.07 * k); ctx.fillRect(xa - j / 2, ya, j, yb - ya); ctx.fillRect(Math.min(xa, xb), yb - j / 2, Math.abs(xb - xa), j); }
  }
  ctx.globalAlpha = 1;
  if (agua) { cuerpo(0, 0.95 + sube, mez(roca, '#33382f', 0.75)); cuerpo(0, 0.42 + sube, mez(roca, '#2c3a22', 0.82)); }
  if (det) for (let i = 0; i < 26; i++) {   // el borde de lo mojado, roto; chorreaduras y manchas
    const a = 3.1416 * (i + 0.5) / 26, q = hash2(i, sd), y = agua ? 0.95 + sube : 0.5, [x0, y0] = borde(a, i % 3 ? y + q * 0.35 : H), [, y1] = borde(a, i % 3 ? y - 0.1 : H - 0.3 - q * 0.9), w = Math.max(0.3, Math.sin(a) * 0.36 * k);
    ctx.globalAlpha = i % 3 ? 0.85 : 0.35; ctx.fillStyle = tono(mez(roca, '#33382f', 0.75), 0.1); ctx.fillRect(x0 - w / 2, y0, w, y1 - y0);
  }
  ctx.globalAlpha = 1;
  if (cam.y > H) { ctx.fillStyle = tono(mez(seco, L.luz, 0.35), 0); disco(T, 1); ctx.fillStyle = tono(seco, 0.28); disco(T, 0.86); }
  if (!agua) return;
  // LA ESPUMA: el collar que rompe contra el frente, y dos anillos rotos que se abren y se apagan
  const blanca = nb(mez('#eee9da', L.som, lejos ? 0.3 : 0.06)), media = nb(mez(mez('#b9b6a6', L.cuerpo, 0.25), L.som, 0.2)), n = det ? 44 : 16;
  for (let r = 0; r < 2; r++) { const u = (t * 0.28 + r * 0.5 + (sd + 200) * 0.13) % 1, m = 1.08 + u * 0.75; ctx.fillStyle = media;
    for (let i = 0; i < n; i++) { const q = hash2(i + r * 71, sd); if (q < 0.38 + u * 0.4) continue; const a = 6.2832 * (i + q) / n; ctx.globalAlpha = (1 - u) * 0.6 * (1 - niebla); const w = (0.35 + q * 0.8) * k * (0.35 + 0.65 * Math.abs(Math.sin(a))); ctx.fillRect(B.x + Math.cos(a) * B.rx * m - w / 2, B.y + Math.sin(a) * B.ry * m, w, Math.max(0.25, 0.09 * k)); } }
  for (let i = 0; i < n; i++) {
    const a = -0.35 + 3.85 * (i + 0.5) / n, q = hash2(i, sd + 7), late = 0.5 + 0.5 * Math.sin(t * (2 + q * 1.6) + i * 1.3), w = (0.22 + q * 0.4) * k, h = Math.max(0.3, (0.1 + 0.26 * late * q) * k);
    const x = B.x + Math.cos(a) * B.rx * 1.03, y = B.y + Math.sin(a) * B.ry * 1.05 - sube * 0.4 * k;
    ctx.globalAlpha = 0.8 * (1 - niebla); ctx.fillStyle = media; ctx.fillRect(x - w / 2, y - h * 0.2, w * 1.25, h * 0.9);
    ctx.globalAlpha = (0.55 + 0.45 * late) * (1 - niebla); ctx.fillStyle = blanca; ctx.fillRect(x - w / 2, y - h * 0.75, w * 0.85, h * 0.75);
    if (det && q > 0.72 && late > 0.55) { const p = Math.max(0.25, 0.09 * k), z1 = (late - 0.55) * 2.2 * k * q; ctx.globalAlpha *= 0.8; ctx.fillRect(x, y - h - z1, p, p); ctx.fillRect(x + w * 0.5, y - h - z1 * 0.6, p, p); }   // las gotas que saltan
  }
  ctx.globalAlpha = 1;
}
/** EL PUENTE DE VIGAS DE ACERO. Se pasa por abajo: la celosia va ARRIBA del tablero, y lo que mata es la franja b.y0..b.y1 (core/zigzag.js), que no cambia.
 *  REHECHO (24/12, el autor: "mejora esa columna de puente por favor / y el puente en general"): era una lamina en un solo plano con dos losas grises de
 *  pilares. Ahora tiene FONDO —dos celosias, una por canto, y la panza con sus travesaños, que es lo que se ve al pasar—, cada pieza con su canto de luz y
 *  su sombra, cartelas en los nudos, remaches y oxido de cerca, y las columnas son TORRES de reticulado que se abren hacia abajo sobre un cajon de hormigon
 *  (`cajon`). De lejos (`fino` falso) solo las piezas. Los tiros le sacan chispas: core/suelo_tiro.js. */
export function barrPuente({ b, cz, cz1, ancho, L, nb, niebla }) {
  miraElSol();
  const roca = theme.land.rock, k = proj(0, 0, cz).k, fino = k > 0.42, cerca = k > 1.5;
  const base = mez(mez(roca, '#4a555c', 0.72), '#7a4a2c', 0.34), pal = s => tonos(base, L, nb, s), noche = esNoche(cfg.sky);
  const F0 = pal(0), F1 = pal(0.34), oxido = nb(mez(base, '#7a3d1e', 0.7)), palo = mez(theme.land.furrow || roca, '#8a5a33', 0.62), W0 = tonos(palo, L, nb, 0), W1 = tonos(palo, L, nb, 0.34);
  const alto = b.y1 - b.y0, yTab = b.y0 + alto * 0.26, N = 20, paso = ancho * 2 / N, xT = ZZ_PARED_X - ZZ_PUENTE_PILAR.ADENTRO;
  ctx.globalAlpha = 1;
  const celosia = (z, c, det) => {
    for (let i = 0; i <= N; i++) {
      const xa = -ancho + i * paso, sube = i % 2 === 0, q = hash2(i, c === F0 ? 5 : 6);
      if (i < N) pieza(xa, sube ? yTab : b.y1 - 0.5, xa + paso, sube ? b.y1 - 0.5 : yTab, z, q > 0.8 ? 0.62 : 0.36, q > 0.8 ? (c === F0 ? W0 : W1) : c, det);   // (cada tanto, un tirante cambiado por un palo)
      pieza(xa, yTab, xa, b.y1, z, 0.5, c, det); if (det && q < 0.16) { pieza(xa + 0.35, yTab, xa + 0.25, yTab + alto * 0.42, z, 0.5, W0, true); for (const u of [0.1, 0.32]) pieza(xa - 0.5, yTab + alto * u, xa + 0.8, yTab + alto * u, z, 0.14, F0.som ? { ...F0, cuerpos: F0.cuerpos.map(() => F0.som) } : F0, false); }   // (y un parante entablillado)
    }
    pieza(-ancho, b.y1 - 0.4, ancho, b.y1 - 0.4, z, 0.7, c, det);
    if (det) for (let i = 0; i <= N; i++) {   // las cartelas: la chapa que junta las piezas en cada nudo
      const x = -ancho + i * paso, y = i % 2 ? b.y1 - 0.7 : yTab + 0.5, A = proj(x - 0.7, y + 0.5, z), B = proj(x + 0.7, y - 0.5, z);
      const n = nivel(A.x, A.y); ctx.fillStyle = c.cuerpos[n]; ctx.fillRect(A.x, A.y, B.x - A.x, B.y - A.y); ctx.fillStyle = c.luzs[n]; ctx.fillRect(A.x, A.y, B.x - A.x, Math.max(0.25, 0.16 * A.k));
      if (cerca) { ctx.fillStyle = c.som; const r = Math.max(0.25, 0.13 * A.k); for (const [u, v] of [[0.2, 0.3], [0.8, 0.3], [0.2, 0.75], [0.8, 0.75], [0.5, 0.52]]) ctx.fillRect(A.x + (B.x - A.x) * u, A.y + (B.y - A.y) * v, r, r); }
    }
  };
  const agua = sueloEn(b.z0) !== 'land';
  const torre = (cx, z, c, det) => {
    const yA = b.y0, yB = 2.2, an = y => 1.5 + (1 - (y - yB) / (yA - yB)) * 1.7, P = 4;
    cajon(cx, z, nb, L, c !== F0, agua, niebla, det, 4, 2.2, '#7d776a', true);
    z += 4;   // (la torre se para en el medio del cajon)
    for (let p = 0; p < P; p++) {
      const y0 = yB + (yA - yB) * p / P, y1 = yB + (yA - yB) * (p + 1) / P, a0 = an(y0), a1 = an(y1);
      pieza(cx - a0, y0, cx + a1, y1, z, 0.34, c, det); pieza(cx + a0, y0, cx - a1, y1, z, p === 1 ? 0.5 : 0.34, p === 1 ? (c === F0 ? W0 : W1) : c, det); pieza(cx - a1, y1, cx + a1, y1, z, 0.55, c, det);
    }
    for (const s of [-1, 1]) pieza(cx + s * an(yB), yB, cx + s * an(yA), yA, z, 0.85, c, det);
    pieza(cx - 2.7, yA - 0.4, cx + 2.7, yA - 0.4, z, 0.9, c, det);   // el apoyo, contra la viga
    if (det) { const A = proj(cx - 2.6, yA, z), B = proj(cx + 2.6, yA - 5, z), g = ctx.createLinearGradient(0, A.y, 0, B.y); g.addColorStop(0, 'rgba(6,8,12,0.62)'); g.addColorStop(1, 'rgba(6,8,12,0)'); ctx.fillStyle = g; ctx.save(); ctx.globalAlpha = 1 - niebla; quad(ctx, A.x, A.y, B.x, A.y, B.x + 0.6 * A.k, B.y, A.x - 0.6 * A.k, B.y); ctx.restore(); }   // la sombra del tablero, que cae sobre la torre
  };
  sombraDelPuente(b, cz, cz1, ancho, [[-xT, 2.6], [xT, 2.6]], nb, L, niebla, true);
  // DE ATRAS PARA ADELANTE: el canto lejano, la panza, el canto cercano
  for (const lado of [-1, 1]) torre(lado * xT, cz1, F1, false);
  celosia(cz1, F1, false);
  const yP = cam.y > yTab ? yTab : b.y0; losa(-ancho, ancho, yP, cz, cz1, nb(cam.y > yTab ? mez(base, L.luz, 0.3) : mez(base, L.som, 0.72)));
  if (fino && cam.y < b.y0) {
    for (let i = 0; i < 9; i++) { const x = -ancho + ancho * 2 * (i + 0.5) / 9; losa(x - 0.45, x + 0.45, b.y0, cz, cz1, F1.som); }
    for (let i = 5; i > 0; i--) { const z = cz + (cz1 - cz) * i / 6; losa(-ancho, ancho, b.y0, z, z + 0.9, F1.cuerpo); losa(-ancho, ancho, b.y0, z, z + 0.2, F0.luz); }
  }
  // LOS FAROLES del paso, entre las dos celosias: van antes que el canto cercano, que los recorta
  if (fino || noche) for (const [x, i] of [[-xT + 1, 1], [ancho * 0.07, 2], [xT - 2, 3]]) farol(x, yTab, yTab + 2.7, cz + 2.5, noche, niebla, i, W0.som);
  for (const lado of [-1, 1]) torre(lado * xT, cz, F0, fino);
  // LA VIGA: alma, alas, un nervio cada medio tramo, chorreaduras de oxido, remaches
  const tab = franja(ancho, b.y0, yTab, cz, [F0.cuerpo, nb(mez(mez(base, L.som, 0.2), SOL.hex, 0.45))]), hV = tab.C.y - tab.A.y, yv = (x, u) => { const q = (x - tab.A.x) / ((tab.B.x - tab.A.x) || 1); return tab.A.y + (tab.B.y - tab.A.y) * q + hV * u; };
  if (fino) for (let i = 0; i < 24; i++) {   // el oxido, chorreado
    const q = hash2(i, 41), A = proj(-ancho + ancho * 2 * (i + q) / 24, yTab, cz); if (A.x < -20 || A.x > W + 20) continue;
    ctx.globalAlpha = 0.25 + 0.45 * q; ctx.fillStyle = oxido; ctx.fillRect(A.x, yv(A.x, 0.4), Math.max(0.4, (0.4 + 1.6 * hash2(i, 77)) * A.k), hV * (0.2 + 0.4 * q)); ctx.globalAlpha = 1;
  }
  // EL PISO DE TABLONES: las puntas, desparejas, apoyadas sobre la viga
  franja(ancho, yTab - (yTab - b.y0) * 0.34, yTab, cz, W0.cuerpo);
  if (fino) for (let i = 0, NT = 74, pt = ancho * 2 / NT; i < NT; i++) {
    const x = -ancho + i * pt, q = hash2(i, 13), A = proj(x, yTab + 0.18 * q, cz), B = proj(x + pt, yTab - (yTab - b.y0) * (0.26 + 0.16 * hash2(i, 29)), cz); if (B.x < -4 || A.x > W + 4) continue;
    ctx.fillStyle = q > 0.6 ? W0.luzs[nivel(A.x, A.y)] : q < 0.2 ? W0.som : W0.cuerpos[nivel(A.x, A.y)]; ctx.fillRect(A.x, A.y, B.x - A.x, B.y - A.y); ctx.fillStyle = W0.som; ctx.fillRect(A.x, A.y, Math.max(0.3, 0.12 * A.k), B.y - A.y);
  }
  { const y = yTab - alto * 0.035, A = proj(0, y, cz), h = hV * 0.42, g = ctx.createLinearGradient(0, tab.A.y + hV * 0.34, 0, tab.A.y + hV * 0.34 + h); g.addColorStop(0, 'rgba(6,8,12,0.5)'); g.addColorStop(1, 'rgba(6,8,12,0)'); ctx.globalAlpha = 1 - niebla; ctx.fillStyle = g; quad(ctx, tab.A.x, tab.A.y + hV * 0.34, tab.B.x, tab.B.y + hV * 0.34, tab.B.x, tab.B.y + hV * 0.34 + h, tab.A.x, tab.A.y + hV * 0.34 + h); ctx.globalAlpha = 1; }   // la sombra del ala sobre el alma
  // LA BARANDA: palos torcidos y dos alambres flojos
  if (fino) { const hB = 1.5; for (let i = 0; i <= N; i++) { const x = -ancho + (i + 0.5) * paso; pieza(x, yTab, x + (hash2(i, 51) - 0.5) * 0.5, yTab + hB, cz, 0.26, W0, true);
    for (const u of [0.55, 0.92]) { const A = proj(x, yTab + hB * u, cz), B = proj(x + paso, yTab + hB * u, cz); ctx.strokeStyle = F0.som; ctx.lineWidth = Math.max(0.3, 0.06 * A.k); ctx.beginPath(); ctx.moveTo(A.x, A.y); ctx.quadraticCurveTo((A.x + B.x) / 2, (A.y + B.y) / 2 + 0.35 * A.k, B.x, B.y); ctx.stroke(); } } }
  celosia(cz, F0, fino);
  // la panza marcada: por ahi se pasa, asi que su borde es informacion, no adorno
  franja(ancho, b.y0, b.y0 + alto * 0.045, cz, F0.som); franja(ancho, b.y0 + alto * 0.045, b.y0 + alto * 0.065, cz, [F0.luz, SOL.hex], 1 - niebla);
  ctx.globalAlpha = 1;
}

/** EL PUENTE DE MADERA: un viaducto de troncos sobre caballetes. Reemplazo al arco de roca, que se leia como una figurita. REHECHO (24/12) con la misma luz, el
 *  mismo fondo y el mismo pie en el agua que el de acero: dos hileras de caballetes, la panza con sus vigas, tablon por tablon, y cada pata en su pila de piedra. */
export function barrMadera({ b, cz, cz1, ancho, L, nb, niebla }) {
  miraElSol();
  const k = proj(0, 0, cz).k, fino = k > 0.42, noche = esNoche(cfg.sky), base = mez(theme.land.furrow || theme.land.rock, '#8a5a33', 0.62), T0 = tonos(base, L, nb, 0), T1 = tonos(base, L, nb, 0.34);
  const canto = b.y1 - b.y0, yTab = b.y0 + canto * 0.42, xT = ZZ_PARED_X - ZZ_PUENTE_PILAR.MADERA, agua = sueloEn(b.z0) !== 'land', N = 22, paso = ancho * 2 / N;
  ctx.globalAlpha = 1; sombraDelPuente(b, cz, cz1, ancho, [[-xT, 4], [xT, 4]], nb, L, niebla, false);
  const caballete = (cx, z, c, det) => {
    for (const s of [-1, 1]) cajon(cx + s * 6.4, z, nb, L, c !== T0, agua, niebla, det, 1.7, 1.1, '#7d776a');
    z += 1.7; const pie = 6.4, cab = 3, yB = 1, an = y => pie + (cab - pie) * (y - yB) / (b.y0 - yB), P = 3;
    for (let p = 0; p < P; p++) { const y0 = yB + (b.y0 - yB) * p / P, y1 = yB + (b.y0 - yB) * (p + 1) / P;
      pieza(cx - an(y0), y0, cx + an(y1), y1, z, 0.45, c, det); pieza(cx + an(y0), y0, cx - an(y1), y1, z, 0.45, c, det); pieza(cx - an(y1) - 0.6, y1, cx + an(y1) + 0.6, y1, z, 0.7, c, det); }
    for (const x of [-1, 1]) pieza(cx + x * an(yB), yB, cx + x * an(b.y0), b.y0, z, 1.15, c, det);
    pieza(cx, yB + 0.5, cx, b.y0, z, 0.9, c, det); pieza(cx - 4.4, b.y0 - 0.4, cx + 4.4, b.y0 - 0.4, z, 1, c, det);
    if (det) { const A = proj(cx - 4.4, b.y0, z), B = proj(cx + 4.4, b.y0 - 4.5, z), g = ctx.createLinearGradient(0, A.y, 0, B.y); g.addColorStop(0, 'rgba(8,6,5,0.6)'); g.addColorStop(1, 'rgba(8,6,5,0)'); ctx.fillStyle = g; ctx.globalAlpha = 1 - niebla; ctx.fillRect(A.x, A.y, B.x - A.x, B.y - A.y); ctx.globalAlpha = 1; }
  };
  const baranda = (z, c, det) => {
    for (let i = 0; i <= N; i++) { const x = -ancho + i * paso; pieza(x, yTab, x + (hash2(i, 3) - 0.5) * 0.7, b.y1 + (hash2(i, 4) - 0.4) * 0.6, z, 0.5, c, det); if (det && i < N && hash2(i, 9) > 0.45) pieza(x, yTab + 0.2, x + paso, b.y1 - 0.5, z, 0.2, c, false); }
    pieza(-ancho, b.y1 - 0.25, ancho, b.y1 - 0.25, z, 0.5, c, det); pieza(-ancho, (yTab + b.y1) / 2, ancho, (yTab + b.y1) / 2, z, 0.3, c, false);
  };
  for (const lado of [-1, 1]) caballete(lado * xT, cz1, T1, false);
  baranda(cz1, T1, false);
  losa(-ancho, ancho, cam.y > yTab ? yTab : b.y0, cz, cz1, nb(cam.y > yTab ? mez(base, L.luz, 0.32) : mez(base, L.som, 0.74)));
  if (fino && cam.y < b.y0) { for (let i = 9; i > 0; i--) { const z = cz + (cz1 - cz) * i / 10; losa(-ancho, ancho, b.y0, z, z + 0.7, i % 2 ? T0.cuerpo : T1.som); } for (let i = 0; i < 7; i++) { const x = -ancho + ancho * 2 * (i + 0.5) / 7; losa(x - 0.6, x + 0.6, b.y0, cz, cz1, T0.cuerpo); losa(x + 0.6, x + 0.9, b.y0, cz, cz1, T1.som); } }
  // LOS FAROLES, en postes entre las dos barandas
  if (fino || noche) for (const [x, i] of [[-xT - 1, 4], [-ancho * 0.1, 5], [xT + 1.5, 6]]) farol(x, yTab, b.y1 + 0.9, cz + 2, noche, niebla, i, T0.som);
  for (const lado of [-1, 1]) caballete(lado * xT, cz, T0, fino);
  franja(ancho, b.y0, yTab, cz, [T0.cuerpo, nb(mez(mez(base, L.som, 0.2), SOL.hex, 0.42))]);
  // LOS TABLONES: las puntas, una por una, con su tono y su juntura; y los durmientes que asoman
  const NT = 56, pt = ancho * 2 / NT;
  if (fino) for (let i = 0; i < NT; i++) {
    const x = -ancho + i * pt, q = hash2(i, 11), A = proj(x, yTab, cz), B = proj(x + pt, b.y0 + canto * 0.2, cz); if (B.x < -4 || A.x > W + 4) continue;
    ctx.globalAlpha = 0.25 + 0.4 * q; ctx.fillStyle = q > 0.55 ? T0.luzs[nivel(A.x, A.y)] : T0.som; ctx.fillRect(A.x, A.y, B.x - A.x, B.y - A.y);
    ctx.globalAlpha = 0.9; ctx.fillStyle = T0.som; ctx.fillRect(A.x, A.y, Math.max(0.3, 0.14 * A.k), B.y - A.y);
    if (i % 4 === 0) { const C = proj(x, b.y0 + canto * 0.17, cz), D = proj(x + 0.9, b.y0 + 0.05, cz); ctx.fillStyle = T0.luzs[nivel(C.x, C.y)]; ctx.fillRect(C.x, C.y, D.x - C.x, D.y - C.y); ctx.globalAlpha = 0.6; ctx.fillStyle = T0.som; ctx.fillRect(C.x + (D.x - C.x) * 0.3, C.y + (D.y - C.y) * 0.3, (D.x - C.x) * 0.4, (D.y - C.y) * 0.4); }
  }
  ctx.globalAlpha = 1; franja(ancho, yTab - canto * 0.05, yTab, cz, [T0.luz, SOL.hex]);
  baranda(cz, T0, fino);
  franja(ancho, b.y0, b.y0 + canto * 0.06, cz, T0.som, 1 - niebla);   // la panza marcada: por ahi se pasa
}

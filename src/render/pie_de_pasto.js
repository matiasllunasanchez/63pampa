// EL PIE EN EL PASTO (22/12, el autor sobre los soldados: "siguen siendo feos, parecen stickers"). Lo que esta parado en el campo terminaba en una linea
// limpia encima del pasto. Aca se le ponen delante las matas del suelo: el mismo dibujo (siete hojas que se abren) y los mismos colores que las
// de render/tierra_nueva.js, contados una vez al armar la copia (render/elementos_nuevos.js) y guardados con ella.
const h2 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// (los ocho cortes de luz del pasto: la fila 1 de `RL` en tierra_nueva.js)
const RL = [.2828, .3657, .4439, .5206, .6024, .6891, .7805, .8702], VERDE = [.33, .31, .165], SECO = [.66, .56, .30], SOL = [1, .66, .33], CIELO = [.31, .285, .325];
/** El tono 0..7 del pasto a la altura `pt` de la hoja (0 el pie, 1 la punta) con la luz del clima. */
function tono(pt, seco, C) {
  let l = 0; const p = pt * pt, luz = C.sol * .5, a = pt < .02 ? .72 : 1;
  for (let m = 0; m < 3; m++) { const c = VERDE[m] + (SECO[m] - VERDE[m]) * seco; l += c * (CIELO[m] * C.amb * 1.35 * (.42 + .75 * pt) + SOL[m] * luz * (.20 * pt + p * 1.3)) * a * [.30, .55, .15][m]; }
  l = Math.sqrt(l * 1.05); let i = 0; for (let j = 1; j < 8; j++) if (l > .5 * (RL[j - 1] + RL[j])) i = j; return i;
}
/** Las matas al pie. `d`, `dentro`: los pixeles de la copia y cuales son suyos; `u1`: pixeles por unidad de mundo; `yb`: la fila del piso.
 *  `matas`: [[x, alto, ancho, sem]…] en unidades desde el centro `xc`; sin eso, una hilera a todo lo largo del pie. Marca en `hoja` (255 = nada). */
export function ponePasto(d, dentro, hoja, w, h, xc, yb, u1, C, matas, sem) {
  const pie = new Int16Array(w).fill(-1); let a = w, b = -1; const j0 = Math.max(0, Math.floor(yb - u1 * 1.1));
  for (let i = 0; i < w; i++) { for (let j = h - 1; j >= j0; j--) if (dentro[j * w + i]) { pie[i] = j; break; } if (pie[i] >= 0) { if (i < a) a = i; b = i; } }
  if (b < 0) return;
  if (!matas) { matas = []; const p = .46, n = Math.ceil((b - a) / u1 / p) + 1; for (let i = 0; i <= n; i++) matas.push([(a - xc) / u1 - .15 + (i + (h2(i, sem) - .5) * .7) * p, .26 + .40 * h2(i, sem + 7), .34 + .20 * h2(i, sem + 13), sem + i * 31]); }
  const R = C.rampa, piso = Math.min(h - 1, Math.round(yb) - 1);
  for (const [x, alto, ancho, s] of matas) {
    const cx = xc + x * u1, ci = Math.max(0, Math.min(w - 1, Math.round(cx))), H = Math.max(2, alto * u1), W = Math.max(1.2, ancho * u1), seco = .25 + .6 * h2(s, 3);
    // se apoya donde termina la figura en esa columna; si ahi no hay nada (o es algo que va por el aire), en el piso
    let y0 = piso; for (let i = Math.max(0, ci - 2); i <= Math.min(w - 1, ci + 2); i++) if (pie[i] > piso - u1 * .30 && pie[i] < y0) y0 = pie[i]; y0 = Math.min(h - 1, y0 + Math.round(u1 * (.02 + .20 * h2(s, 5))));   // (cada mata a su altura: en fila eran una tabla)
    const B = []; for (let i = 0; i < 7; i++) { const q = h2(i, s), r = h2(i + 31, s); B.push([(q - .5) * .9, (q - .5) * 1.5 + (r - .5) * .5, .55 + .45 * r]); }
    for (let j = 0; j < H; j++) { const y = y0 - j; if (y < 0 || y >= h) continue; const v = (j + .5) / H;
      for (let i = Math.floor(cx - W * 1.7); i <= cx + W * 1.7; i++) { if (i < 0 || i >= w) continue; const u = (i + .5 - cx) / W; let pt = -1;
        if (H < 4) { if (Math.abs(u) < .75 - .45 * v) pt = v; }
        else for (const [x0, ab, al] of B) if (v < al && Math.abs(u - x0 - ab * v * v * .75) < Math.max(.16 * (1 - v / al), .55 / W)) pt = Math.max(pt, v / al);
        if (pt < 0) continue; const p = y * w + i, t = tono(pt, seco, C), q = p * 4; hoja[p] = t; for (let m = 0; m < 3; m++) d[q + m] = R[(8 + t) * 3 + m] * 255; d[q + 3] = 255; } } }
}

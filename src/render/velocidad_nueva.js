// LAS RAYAS DE VELOCIDAD (23/12, el autor: "y el efecto velocidad y la lluvia tambien"). Las mismas rayas de siempre (core/world.js `streaks`), igual de
// tenues ("transparencia al 50%", 8/10) y en los mismos momentos: cambia el trazo. Era un palito parejo de 9 px; ahora es aire que se acerca: nace fino
// cerca del punto de fuga, se alarga y engorda al venirse encima, y se afina hacia la cola. Va con UPGRADE.
import { ctx, W, H } from './ctx.js';
import { theme } from './theme.js';
import { mez } from './paredes.js';
import { nocheDe } from './noche.js';
import { cfg } from '../core/state.js';

const CAPAS = 5, ALFA = [0.14, 0.25, 0.34, 0.42, 0.55], TRAMOS = [[0, 0.22, 1, 1], [0.22, 0.55, 0.62, 0.72], [0.55, 1, 0.3, 0.42]];   // de la punta (0) a la cola (1): grosor y alfa
/** `S` las rayas; (cx, cy) de donde salen; `fy` el achatado; `corre(x, cx)` lo que las baja el viento; `cab` = desde la cabina, cada una con su `dy`. */
export function rayasVelocidad(S, centro, fy, corre, cabY) {
  if (!S.length) return;
  const T = Array.from({ length: CAPAS }, () => null), no = nocheDe(cfg.sky), col = mez(theme.sky.skyMid, '#ffffff', no ? 0.55 : 0.72);
  for (const s of S) {
    const cab = s.dy !== undefined, cx = cab ? W / 2 : centro.x, cy = cab ? cabY + s.dy : centro.y, q = (s.a * 7.31) % 1, u = Math.min(1, s.r / 210);
    const L = (s.L || 9) * (0.8 + 2.3 * u * u) * (0.75 + 0.5 * ((s.a * 13.7) % 1)), c = Math.cos(s.a), n = Math.sin(s.a) * fy;
    const x = cx + c * (s.r + L), y = cy + n * (s.r + L); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) { if (cx + c * s.r < 0 || cx + c * s.r > W || cy + n * s.r < 0 || cy + n * s.r > H) continue; }
    // entra de a poco y se apaga al final; una de cada cinco, mas marcada
    const viva = Math.min(1, (s.life == null ? 1 : s.life) / 0.14) * Math.min(1, u * 3.2 + 0.25), k = Math.max(0, Math.min(CAPAS - 1, Math.round((q < 0.2 ? 4 : 1 + q * 2) * viva)));
    const P = T[k] || (T[k] = { g: 0, n: 0, t: TRAMOS.map(() => new Path2D()) }); P.g += 0.55 + 0.8 * u * u; P.n++;
    TRAMOS.forEach(([a, b], i) => { const p = P.t[i], ra = s.r + L * (1 - a), rb = s.r + L * (1 - b), xa = cx + c * ra, xb = cx + c * rb; p.moveTo(xa, cy + n * ra + corre(xa, cx)); p.lineTo(xb, cy + n * rb + corre(xb, cx)); });
  }
  ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'butt';
  T.forEach((P, k) => { if (P) TRAMOS.forEach(([, , g, a], i) => { ctx.lineWidth = Math.max(0.25, P.g / P.n * g * 1.25); ctx.globalAlpha = ALFA[k] * a * 1.15; ctx.stroke(P.t[i]); }); });
  ctx.restore();
}

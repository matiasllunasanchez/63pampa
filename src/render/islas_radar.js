// LAS ISLAS REALES — LA RED DEL RADAR EN LAS VISTAS DEL PASILLO (20/11). Los tramos vienen ya proyectados de
// systems/islas/islas.js `redRadar` (via game.js): [x0, y0, x1, y1, alfa, onda, …]. El de ellos en verde, como la
// red del pasillo (render/world.js `drawRadarNet`); el nuestro, celeste. La onda que sale del centro, mas brillante.
import { ctx, W, H } from './ctx.js';
import { T } from '../core/i18n.js';
import { anilloCercania } from './cercania.js';
import { RADAR_AMIGO_OP } from '../data/tuning.js';

const COL = { gb: [96, 255, 120], arg: [140, 210, 255] };

// (21/12, RENDIMIENTO: el string del color se armaba en cada tramo — miles por cuadro, el 10 % del cuadro en las islas).
// Se recuerda por color y alfa: EL MISMO texto que antes, armado una sola vez.
const RGBA = new Map();
function rgbaDe(r, g, b, aTxt) {
  const k = (r << 16 | g << 8 | b) + aTxt;   // el alfa ya es texto ("0.123"): la clave es exacta
  let v = RGBA.get(k);
  if (v === undefined) { v = `rgba(${r},${g},${b},${aTxt})`; if (RGBA.size > 20000) RGBA.clear(); RGBA.set(k, v); }
  return v;
}

export function drawRedIslas(R) {
  if (!R || !R.tramos.length) return;
  // (20/12, el autor via DEMO: "en ISLAS el radar amigo bajar a opacidad 20%"): el nuestro, el 20 % del 0,7 de antes (systems/islas/radar3d.js)
  const c = COL[R.bando] || COL.gb, T = R.tramos, k = R.bando === 'arg' ? RADAR_AMIGO_OP : R.visto ? 1 : 0.7;
  ctx.lineWidth = 1;
  let ult = null;
  for (let i = 0; i < T.length; i += 6) {
    const a = T[i + 4] * k, o = T[i + 5];
    const m = Math.min(255, 1 + o * 0.6);
    const col = rgbaDe(Math.min(255, c[0] * m) | 0, Math.min(255, c[1] * m) | 0, Math.min(255, c[2] * m) | 0, a.toFixed(3));
    if (col !== ult) { ctx.strokeStyle = col; ult = col; }   // (21/12) el mismo color no se vuelve a fijar
    ctx.beginPath(); ctx.moveTo(T[i], T[i + 1]); ctx.lineTo(T[i + 2], T[i + 3]); ctx.stroke();
  }
  ctx.lineWidth = 1;
}

// LOS HARRIERS QUE TE PERSIGUEN (systems/islas/islas.js `amenazas`): adelante y en cuadro, un recuadro rojo con la
// distancia; atras o fuera de cuadro, una flecha roja en el borde, del lado por donde vienen, con ATRAS y los metros.
const ROJO = '#ff4a36', PISO_Y = H - 78;   // (el tablero ocupa la franja de abajo)
const ROTULO_S = 1;   // s que el nombre del misil queda en pantalla desde que se lo ve (4/12)
export function drawAmenazas(L, t) {
  if (!L || !L.length) return;
  ctx.font = '5px monospace'; ctx.textAlign = 'center';
  const late = 0.65 + 0.35 * Math.sin(t * 10);
  for (const a of L) {
    const km = a.misil ? a.n + ' ' + a.seg.toFixed(1) + ' s' : a.dist >= 1000 ? (a.dist / 1000).toFixed(1) + ' km' : Math.round(a.dist) + ' m';
    // EL MISIL QUE TE VIENE, AL MINIMO (4/12, el autor: "estan demasiado marcados con cuadrados, no se lee nada… el texto
    // debe aparecer 1 segundo apenas es visible el misil y debe irse"; "los indicadores de donde viene y nombres deben ir AL
    // MINIMO"). De donde viene lo dicen el fogonazo y el humo en el que lo tiro y su estela (teatro.js, proyectiles3d.js):
    // aca solo su NOMBRE, chico, el primer ROTULO_S que se lo ve, y se apaga. Sin rombo, sin raya, sin flecha en el borde.
    // (Antes, 21/11: rombo que latia, raya punteada hasta tu avion y los segundos que faltaban)
    if (a.misil) {
      // (12/12) el anillo que se cierra en sus ultimos segundos: cuanto le falta (render/cercania.js)
      if (a.adelante && a.x > 0 && a.x < W && a.y > 0 && a.y < PISO_Y) anilloCercania(a.x, a.y, a.seg, 1.5, t);
      if (a.visto > ROTULO_S || a.x < 8 || a.x > W - 8 || a.y < 8 || a.y > PISO_Y) continue;
      ctx.globalAlpha = Math.min(1, 4 * (1 - a.visto / ROTULO_S));
      ctx.fillStyle = '#1c0804'; ctx.fillText(a.n, Math.round(a.x) + 0.5, Math.round(a.y - 7) + 0.5);
      ctx.fillStyle = ROJO; ctx.fillText(a.n, Math.round(a.x), Math.round(a.y - 7));
      ctx.globalAlpha = 1;
      continue;
    }
    if (a.adelante && !a.misil && a.x > 8 && a.x < W - 8 && a.y > 8 && a.y < PISO_Y) {
      const r = 6;
      ctx.strokeStyle = ROJO; ctx.lineWidth = 1; ctx.globalAlpha = late;
      ctx.strokeRect(Math.round(a.x - r) + 0.5, Math.round(a.y - r) + 0.5, r * 2, r * 2);
      ctx.fillStyle = ROJO; ctx.fillText(km, Math.round(a.x), Math.round(a.y + r + 7));
      ctx.globalAlpha = 1;
      continue;
    }
    // la DIRECCION desde el centro: adelante, la del punto en pantalla; atras, el lado y la altura (y abajo)
    let dx, dy;
    if (a.adelante) { dx = a.x - W / 2; dy = a.y - H / 2; }
    else { dx = a.x; dy = Math.max(30, Math.abs(a.y) * 0.5 + 30) * (a.y > 0 ? 1 : 1); }
    const n = Math.hypot(dx, dy) || 1, ux = dx / n, uy = dy / n;
    // el punto del borde (el rectangulo util, arriba del tablero)
    const mx = W / 2 - 14, my = (PISO_Y - 14) / 2, cyc = (PISO_Y) / 2;
    const k = Math.min(Math.abs(ux) > 1e-3 ? mx / Math.abs(ux) : 1e9, Math.abs(uy) > 1e-3 ? my / Math.abs(uy) : 1e9);
    const px = W / 2 + ux * k, py = cyc + uy * k;
    ctx.save(); ctx.translate(px, py); ctx.rotate(Math.atan2(uy, ux));
    ctx.globalAlpha = late; ctx.fillStyle = ROJO; ctx.strokeStyle = '#1c0804';
    ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-4, -5); ctx.lineTo(-1, 0); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore(); ctx.globalAlpha = 1;
    ctx.fillStyle = ROJO;
    ctx.fillText((a.adelante ? '' : T('islasAtras')) + km, Math.round(px - ux * 14), Math.round(py - uy * 12 + 2));
  }
  ctx.textAlign = 'left';
}

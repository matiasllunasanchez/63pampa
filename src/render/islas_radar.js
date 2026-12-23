// LAS ISLAS REALES — LA RED DEL RADAR EN LAS VISTAS DEL PASILLO (20/11). Los tramos vienen ya proyectados de
// systems/islas/islas.js `redRadar` (via game.js): [x0, y0, x1, y1, alfa, onda, …]. El de ellos en verde, como la
// red del pasillo (render/world.js `drawRadarNet`); el nuestro, celeste. La onda que sale del centro, mas brillante.
import { ctx, W, H, HOR } from './ctx.js';
import { T, dec } from '../core/i18n.js';
import { anilloCercania, VER_CUADROS } from './cercania.js';
import { RADAR_AMIGO_OP } from '../data/tuning.js';

const COL = { gb: [96, 255, 120], arg: [140, 210, 255] };

// (21/12, RENDIMIENTO: el string del color se armaba en cada tramo — miles por cuadro, el 10 % del cuadro en las islas).
// Se recuerda por color y alfa: EL MISMO texto que antes, armado una sola vez.
const RGBA = new Map();
function rgbaDe(r, g, b, a) {
  const mil = Math.round(a * 1000), k = (r << 16 | g << 8 | b) * 1024 + Math.min(1023, mil);   // (23/12) la clave es un numero: armar el texto del alfa para buscarlo costaba mas que dibujar
  let v = RGBA.get(k);
  if (v === undefined) { v = `rgba(${r},${g},${b},${(mil / 1000).toFixed(3)})`; if (RGBA.size > 20000) RGBA.clear(); RGBA.set(k, v); }
  return v;
}

const ONDA_AL = [0.3, 0.6, 1], CAJAS = [[], [], [], [], [], []];   // los tramos de cada pasada de la onda (de lejos y de cerca, tres fuerzas)
export function drawRedIslas(R) {
  if (!R || !R.tramos.length) return;
  // (20/12, el autor via DEMO: "en ISLAS el radar amigo bajar a opacidad 20%"): el nuestro, el 20 % del 0,7 de antes (systems/islas/radar3d.js)
  const c = COL[R.bando] || COL.gb, T = R.tramos, k = R.bando === 'arg' ? RADAR_AMIGO_OP : R.visto ? 1 : 0.7;
  // (23/12/2026, el autor: "[mejorá] los efectos radar, tanto del buque como el amigo"): la red, mas fina; y la ONDA que nace en el centro, con cuerpo
  // —un resplandor ancho y sumado, y el filo casi blanco—: es ella la que dice de donde sale. La red propia sigue a su opacidad de siempre (RADAR_AMIGO_OP); su onda sube un poco mas
  ctx.save(); ctx.lineWidth = 0.6;
  let ult = null; const amiga = R.bando === 'arg', piso = amiga ? 1 : 0.3;   // (la amiga es tan tenue que no se amontona: entera)
  for (let i = 0; i < T.length; i += 6) {
    // contra el horizonte las lineas se amontonan: ahi cada una pesa menos, y la malla se abre a medida que se acerca
    const a = T[i + 4] * k * (piso + (1 - piso) * Math.min(1, Math.abs((T[i + 1] + T[i + 3]) / 2 - HOR) / 34)), o = T[i + 5], m = Math.min(255, 1 + o * 0.6);
    const col = rgbaDe(Math.min(255, c[0] * m) | 0, Math.min(255, c[1] * m) | 0, Math.min(255, c[2] * m) | 0, a);
    if (col !== ult) { ctx.strokeStyle = col; ult = col; }   // (21/12) el mismo color no se vuelve a fijar
    ctx.beginPath(); ctx.moveTo(T[i], T[i + 1]); ctx.lineTo(T[i + 2], T[i + 3]); ctx.stroke();
  }
  // la onda, en tres escalones de fuerza: un solo camino por escalon (de lejos hay miles de tramos). LO LEJANO VA APARTE Y FLOJO: contra el
  // horizonte los tramos se amontonan en dos pixeles y, sumados, parecian un rayo blanco. El largo en pantalla dice que tan lejos esta
  ctx.globalCompositeOperation = 'lighter'; const kO = amiga ? Math.min(1, RADAR_AMIGO_OP * 3.6) : k * 0.6;
  // (23/12) cada tramo se reparte UNA vez en su pasada, y no los miles de tramos en cada una de las seis
  for (const q of CAJAS) q.length = 0;
  for (let i = 0; i < T.length; i += 6) {
    const o = T[i + 5]; if (o < 0.15 || o >= 9 || T[i + 4] <= 0.2) continue;
    const lejos = Math.abs(T[i + 2] - T[i]) + Math.abs(T[i + 3] - T[i + 1]) < 16 || Math.abs((T[i + 1] + T[i + 3]) / 2 - HOR) < 12;
    CAJAS[(lejos ? 0 : 3) + (o < 0.45 ? 0 : o < 0.75 ? 1 : 2)].push(i);
  }
  for (let q = 0; q < 6; q++) {
    const lejos = q < 3, al = ONDA_AL[q % 3], L = CAJAS[q]; if (!L.length) continue;
    ctx.beginPath(); for (const i of L) { ctx.moveTo(T[i], T[i + 1]); ctx.lineTo(T[i + 2], T[i + 3]); }
    ctx.strokeStyle = `rgb(${c})`;
    if (lejos) { ctx.lineWidth = 0.6; ctx.globalAlpha = kO * al * (amiga ? 0.6 : 0.35); ctx.stroke(); continue; }
    ctx.lineWidth = 3.4; ctx.globalAlpha = kO * al * 0.24; ctx.stroke();
    ctx.strokeStyle = amiga ? '#bfe4ff' : '#8dff9a'; ctx.lineWidth = 0.8; ctx.globalAlpha = kO * al * 0.7; ctx.stroke();
  }
  ctx.restore();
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
    const km = a.misil ? a.n + ' ' + dec(a.seg) + ' s' : a.dist >= 1000 ? dec(a.dist / 1000) + ' km' : Math.round(a.dist) + ' m';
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
      if (!VER_CUADROS) continue;   // (23/12, a prueba: render/cercania.js. Los de atras y los de afuera siguen con su flecha)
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

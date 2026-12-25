// LA ARTILLERIA DEL BUQUE — el dibujo (la logica es systems/artilleria.js; PLAN_DEFENSAS_BUQUE F3).
//
// Las COLUMNAS del 4,5": una pared de agua blanca que sube de golpe, se sostiene y se derrumba — lo
// que se ve venir es el aviso. Y el FOGONAZO en la torre del buque: la salva tiene autor, y dice
// para donde mirar. Las trazadoras de los 20/40 mm son misiles `tracer` y las dibuja game.js.
// El render no importa sistemas: todo llega por parametro (`a` es `artilleria.snapshot()`).
import { ctx, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { blanco, zVista } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { luzNoche } from './noche.js';
import { drawColumna, PAL_TIERRA } from './columna.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { fuegoNuevo, fogonazo, SUYA } from './fuego_nuevo.js';
import { preparaCruce } from './cruce.js';

// LA COLUMNA, REHECHA (28/11): el dibujo vive en render/columna.js (lo comparten la bomba, los piques y la rompiente).
export function drawArtilleria(a) {
  if (!a) return;
  // de atras para adelante: la columna cercana tapa a la lejana
  const cols = a.cols.filter(c => c.z > PZ * 0.6).sort((p, q) => q.z - p.z);
  // (17/12, el autor: "si estas sobre TIERRA, los impactos levantan agua del suelo"): el suelo bajo CADA impacto decide —en
  // el agua la columna blanca; en tierra (o la tierra de una costa) un estallido de TIERRA: mas bajo y ancho, nace en el
  // suelo (las lomas) y despide el doble de terrones, con la nube de polvo de la paleta
  if (blanco.on) preparaCruce();   // (25/12: por si la atravesas: el agua se arma antes, no en el cuadro del golpe)
  for (const c of cols) {
    const wz = run.dist + c.z;
    if (esTierraEn(c.x, wz)) drawColumna(proj(c.x, alturaSuelo(c.x, wz) + 0.2, zVista(c.z)), c, a.alto * 0.7,
      { ancho: 3.4, pal: PAL_TIERRA, gotasN: 70, subeT: 0.16, rocio: 0.45 });
    else drawColumna(proj(c.x, 1, zVista(c.z)), c, a.alto);
  }
  if (blanco.on && a.fog.length) {
    const z = zVista(blanco.z);
    for (const f of a.fog) {
      const s = proj(f.x, blanco.base + BL.LEN * 0.11, z), r = Math.max(2, 3 * s.k) * (1 - f.u * 0.5);
      if (fuegoNuevo()) { fogonazo(s.x, s.y, r * 1.5, f.u, SUYA, Math.round(f.x * 131) + 5); luzNoche(ctx, s.x, s.y, 6 + s.k * 4, [255, 210, 120], 0.6 * (1 - f.u)); continue; }
      // EL FOGONAZO (11/12: era un cuadrado amarillo palido): un resplandor redondo con una estrella de cuatro puntas
      // que se apaga, y la bocanada gris que queda en la boca del cañon
      const v = 1 - f.u, g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 1.4);
      g.addColorStop(0, 'rgba(255,248,214,1)'); g.addColorStop(0.35, 'rgba(255,200,110,0.75)'); g.addColorStop(1, 'rgba(255,140,50,0)');
      ctx.globalAlpha = v; ctx.fillStyle = g; ctx.fillRect(s.x - r * 1.4, s.y - r * 1.4, r * 2.8, r * 2.8);
      ctx.strokeStyle = '#fff6da'; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(0.6, r * 0.12);
      ctx.beginPath(); ctx.moveTo(s.x - r * 1.3 * v, s.y); ctx.lineTo(s.x + r * 1.3 * v, s.y); ctx.moveTo(s.x, s.y - r * 0.7 * v); ctx.lineTo(s.x, s.y + r * 0.7 * v); ctx.stroke();
      ctx.lineCap = 'butt'; ctx.lineWidth = 1;
      ctx.globalAlpha = 0.45 * f.u * v * 4; ctx.fillStyle = '#b9bfc2';
      ctx.beginPath(); ctx.arc(s.x + r * f.u, s.y - r * f.u * 0.8, Math.max(1, r * (0.4 + f.u)), 0, 6.2832); ctx.fill();
      luzNoche(ctx, s.x, s.y, 6 + s.k * 4, [255, 210, 120], 0.6 * (1 - f.u));
    }
  }
  ctx.globalAlpha = 1;
}

// LA ARTILLERIA DEL BUQUE — el dibujo (la logica es systems/artilleria.js; PLAN_DEFENSAS_BUQUE F3).
//
// Las COLUMNAS del 4,5": una pared de agua blanca que sube de golpe, se sostiene y se derrumba — lo
// que se ve venir es el aviso. Y el FOGONAZO en la torre del buque: la salva tiene autor, y dice
// para donde mirar. Las trazadoras de los 20/40 mm son misiles `tracer` y las dibuja game.js.
// El render no importa sistemas: todo llega por parametro (`a` es `artilleria.snapshot()`).
import { ctx, px, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { blanco, zVista } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { luzNoche } from './noche.js';
import { drawColumna } from './columna.js';

// LA COLUMNA, REHECHA (28/11): el dibujo vive en render/columna.js (lo comparten la bomba, los piques y la rompiente).
export function drawArtilleria(a) {
  if (!a) return;
  // de atras para adelante: la columna cercana tapa a la lejana
  const cols = a.cols.filter(c => c.z > PZ * 0.6).sort((p, q) => q.z - p.z);
  for (const c of cols) drawColumna(proj(c.x, 1, zVista(c.z)), c, a.alto);
  if (blanco.on && a.fog.length) {
    const z = zVista(blanco.z);
    for (const f of a.fog) {
      const s = proj(f.x, blanco.base + BL.LEN * 0.11, z), r = Math.max(2, 3 * s.k) * (1 - f.u * 0.5);
      ctx.globalAlpha = 1 - f.u;
      px(s.x - r / 2, s.y - r / 2, r, r, '#fff1b0');
      luzNoche(ctx, s.x, s.y, 6 + s.k * 4, [255, 210, 120], 0.6 * (1 - f.u));
    }
  }
  ctx.globalAlpha = 1;
  void run;
}

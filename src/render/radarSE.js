// EL RADAR DEL SUPER ETENDARD (5/12, el autor: "el radar del superetendard me detecta todo, hace unos corchetes azules
// finitos como EN LA MIRA con el texto chiquito y me dice que es cada cosa, los vehiculos son con un color azul, las
// municiones como misiles son con azul mas fluor y tipo brillante onda glow con efecto encendido y apagado").
// game.js arma la lista (`marcasRadarSE`) mientras el SE tiene el radar prendido; aca solo se dibuja.
import { ctx, px, KSC } from './ctx.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { VERDE_LOCK } from './blanco.js';

const AZUL = '#4a9eff', FLUOR = '#6ff8ff';

/** `marcas`: [{ x, y, z, w, h, txt, mun }] — y es el centro; w y h, el tamaño en el mundo. */
export function drawRadarSE(marcas) {
  if (!marcas || !marcas.length) return;
  const prendido = Math.floor(run.t * 7) % 2 === 0;   // el titilar de las municiones
  const puestos = [];
  ctx.save();
  ctx.font = 'bold 4px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const m of marcas) {
    const s = proj(m.x, m.y, m.z);
    if (s.k <= 0 || s.x < -20 || s.y < -20) continue;
    const hw = Math.max(m.mun ? 4 : 6, m.w * s.k * 0.6), hh = Math.max(m.mun ? 4 : 5, m.h * s.k * 0.6);
    const l = Math.round(s.x - hw), r = Math.round(s.x + hw), t = Math.round(s.y - hh), b = Math.round(s.y + hh);
    const a = Math.max(2, Math.round(Math.min(hw, hh) * 0.5));
    const col = m.mun ? FLUOR : m.fijo ? VERDE_LOCK : AZUL;   // (22/12: el blanco FIJADO, del verde de su mira)
    if (m.mun) { ctx.shadowColor = FLUOR; ctx.shadowBlur = (prendido ? 6 : 2) * KSC; ctx.globalAlpha = prendido ? 1 : 0.4; }
    else { ctx.shadowBlur = 0; ctx.globalAlpha = 0.85; }
    // LOS CORCHETES, de un pixel: las cuatro esquinas
    for (const [x, dx] of [[l, 1], [r, -1]]) for (const [y, dy] of [[t, 1], [b, -1]]) {
      px(dx > 0 ? x : x - a + 1, y, a, 1, col);
      px(x, dy > 0 ? y : y - a + 1, 1, a, col);
    }
    ctx.shadowBlur = 0;
    // EL TEXTO NO SE PISA: si cae encima de otro (el buque con sus misiles saliendo), sube un renglon
    const tw = ctx.measureText(m.txt).width + 2;
    let ty = t - 4;
    for (let n = 0; n < 8 && puestos.some(p => Math.abs(p.x - s.x) < (p.w + tw) / 2 && Math.abs(p.y - ty) < 5); n++) ty -= 5;
    puestos.push({ x: s.x, y: ty, w: tw });
    ctx.fillStyle = '#0a0e11'; ctx.fillText(m.txt, s.x + 0.5, ty + 0.5);
    ctx.fillStyle = col; ctx.fillText(m.txt, s.x, ty);
  }
  ctx.restore();
}

// EL RADAR DEL SUPER ETENDARD (5/12, el autor: "el radar del superetendard me detecta todo, hace unos corchetes azules
// finitos como EN LA MIRA con el texto chiquito y me dice que es cada cosa, los vehiculos son con un color azul, las
// municiones como misiles son con azul mas fluor y tipo brillante onda glow con efecto encendido y apagado").
// game.js arma la lista (`marcasRadarSE`) mientras el SE tiene el radar prendido; aca solo se dibuja.
import { ctx } from './ctx.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { VERDE_LOCK } from './blanco.js';
import { etiqueta, corchete, medida } from './marcas.js';

const AZUL = '#4a9eff', FLUOR = '#6ff8ff';

/** `marcas`: [{ x, y, z, w, h, txt, mun }] — y es el centro; w y h, el tamaño en el mundo. */
export function drawRadarSE(marcas) {
  if (!marcas || !marcas.length) return;
  const prendido = Math.floor(run.t * 7) % 2 === 0;   // el titilar de las municiones
  const puestos = [], textos = [];
  ctx.save();
  for (const m of [...marcas].sort((a, b) => !!b.marcado - !!a.marcado)) {   // (el buque primero: su nombre, el mas pegado)
    const s = proj(m.x, m.y, m.z);
    if (s.k <= 0 || s.x < -20 || s.y < -20) continue;
    const hw = Math.max(m.mun ? 4 : 6, m.w * s.k * 0.6), hh = Math.max(m.mun ? 4 : 5, m.h * s.k * 0.6);
    const l = s.x - hw, r = s.x + hw, t = s.y - hh, b = s.y + hh;
    const col = m.mun ? FLUOR : m.fijo ? VERDE_LOCK : AZUL;   // (22/12: el blanco FIJADO, del verde de su mira)
    // (22/12: las municiones van encendidas y titilan; lo demas, fino y quieto. El blanco FIJADO ya lleva su corchete: aca, nada)
    if (m.fijo && m.marcado) continue;
    if (!m.marcado) corchete(l, t, r, b, col, { g: m.mun ? 0.6 : 0.5, alfa: m.mun ? (prendido ? 1 : 0.4) : 0.9, halo: m.mun ? (prendido ? 1 : 0.3) : 0 });
    // EL TEXTO NO SE PISA: si cae encima de otro (el buque con sus misiles saliendo), sube un renglon
    const [tw, th] = medida(m.txt, 3.4);
    let ty = t - 1.5;
    for (let n = 0; n < 8 && puestos.some(p => Math.abs(p.x - s.x) < (p.w + tw) / 2 && Math.abs(p.y - ty) < th + 0.5); n++) ty -= th + 0.75;
    puestos.push({ x: s.x, y: ty, w: tw });
    textos.push({ txt: m.txt, x: s.x, y: ty, col, alfa: m.mun && !prendido ? 0.75 : 1, pie: ty < t - 3 ? t : null });
  }
  for (const e of textos) if (e.pie != null) etiqueta(e.txt, e.x, e.y, e.col, { z: 3.4, alfa: e.alfa, pie: e.pie });   // (los corridos, con su hilo, abajo de los demas)
  for (const e of textos) if (e.pie == null) etiqueta(e.txt, e.x, e.y, e.col, { z: 3.4, alfa: e.alfa });
  ctx.restore();
}

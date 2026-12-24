// QUE ES CADA AVISO (23/12/2026): dado el texto con que nace un cartel, su tono, si se muestra y como se escribe. La tabla es data/avisos.js;
// aca, solo como se la busca. Se busca por el TEXTO porque los carteles nacen en muchos lados (game.js, los sistemas, `popup`) ya traducidos:
// asi ninguno cambia y todos pasan por el mismo lugar.
import { STRINGS } from '../data/strings.js';
import { AVISOS, CALLADOS_SUELTOS, PROPIOS } from '../data/avisos.js';
import { P } from '../data/palette.js';
import { getLang, tx } from './i18n.js';

const norma = t => String(t).replace(/[!¡~]/g, '').replace(/\s+/g, ' ').trim();
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
let fijos = null, moldes = null;
/** El indice de los textos del juego: los fijos, por su texto; los que llevan {n}, por su molde. La clave de la tabla gana. */
function indice() {
  fijos = new Map(); moldes = [];
  for (const l in STRINGS) for (const k in STRINGS[l]) {
    const v = STRINGS[l][k]; if (typeof v !== 'string') continue;
    const t = norma(v), solo = t.replace(/\{\w+\}/g, '').trim();
    if (!solo || t.length > 140) continue;
    if (!t.includes('{')) { if (!fijos.has(t) || AVISOS[k]) fijos.set(t, { k, molde: t }); continue; }
    if (solo.length < 3 || /[a-záéíóúñ]{3}/.test(solo)) continue;   // (un aviso va en mayusculas: el resto es prosa)
    const m = { k, molde: t, re: new RegExp('^' + t.split(/\{\w+\}/).map(esc).join('(.+?)') + '$') };
    if (AVISOS[k]) moldes.unshift(m); else moldes.push(m);
  }
}
/** AL ARMAR LA CORRIDA (24/12): el indice ya hecho. Se armaba con el primer cartel, que suele ser el del impacto: 3,5 ms en el peor cuadro. */
export function preparaAvisos() { if (!fijos) indice(); }
function busca(t) {
  if (!fijos) indice();
  const n = norma(t), f = fijos.get(n); if (f) return { ...f, val: [] };
  for (const m of moldes) { const r = m.re.exec(n); if (r) return { ...m, val: r.slice(1) }; }
  return null;
}
/** Una segunda linea en minuscula: "BUSCÁ AIRE MÁS CALIENTE" → "Buscá aire más caliente". Los datos ({n}) y los nombres propios, como vienen. */
export function frase(molde, val = []) {
  if (/[a-záéíóúñ]{3}/.test(molde.replace(/\{\w+\}/g, ''))) return molde;
  let s = molde.split(/(\{\w+\})/).map(p => (p[0] === '{' ? p : p.toLowerCase())).join('');
  for (const p of PROPIOS) s = s.replace(new RegExp('(^|[^\\p{L}])' + p.toLowerCase() + '(?=$|[^\\p{L}])', 'gu'), (_, a) => a + p);
  s = s.replace(/^([^\p{L}{\d]*)(\p{L})/u, (_, a, b) => a + b.toUpperCase());
  s = s.replace(/°c/g, '°C');
  let i = 0; return s.replace(/\{\w+\}/g, () => val[i++] ?? '');
}
const VERDES = ['#7fe07a', '#8fd16a'], AZULES = ['#5ab4ff', '#8fc8ec', '#9fdcff', '#9fc3ff'];
const tonoPorColor = (col, alerta) => (VERDES.includes(col) || AZULES.includes(col) ? 'propio' : col === P.warn ? (alerta ? 'peligro' : 'cuidado') : 'dato');

const cache = new Map();
/** { tono, tit, sub } del cartel: `tono` 'calla' = no se muestra. */
export function avisoDe(txt, sub, col, alerta) {
  const id = getLang() + '|' + txt + '|' + (sub || '') + '|' + (col || '') + '|' + !!alerta;
  let r = cache.get(id); if (r) return r;
  if (cache.size > 300) cache.clear();   // (los que cuentan un porcentaje traen un texto nuevo cada vez)
  const t = busca(txt), s = sub ? busca(sub) : null, a = (s && AVISOS[s.k]) || (t && AVISOS[t.k]) || null;
  const suelto = !t && CALLADOS_SUELTOS.some(q => q.test(txt));
  r = { clave: a && a === (s && AVISOS[s.k]) ? s.k : t ? t.k : null, tono: suelto ? 'calla' : (a && a.tono) || tonoPorColor(col, alerta), tit: a && a.tit ? tx(a.tit) : norma(txt),
    sub: a && a.sub ? tx(a.sub) : s ? frase(s.molde, s.val) : sub ? norma(sub) : null };
  cache.set(id, r); return r;
}

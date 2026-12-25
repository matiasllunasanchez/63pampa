// IDIOMA: resolucion, cambio y traduccion. Unico dueño de LANG.
//
// El idioma se resuelve una vez al cargar, en este orden: ?lang=xx  →  localStorage
// 'rasante_lang'  →  idioma del sistema  →  inglés (revision de Steam: un sistema en aleman o
// frances tiene que ver el juego en ingles, no en castellano).
//
// Todo texto visible del juego pasa por T('clave'); nada de strings sueltos en el resto del
// codigo. Si falta una clave en el idioma activo, T() cae al español y despues a la clave cruda,
// asi que un idioma incompleto nunca deja la pantalla en blanco.
import { STRINGS } from '../data/strings.js';
import { poner } from './guardado.js';
import { EN } from '../data/en/index.js';

let LANG = 'es';

function detectLang() {
  try { const u = new URLSearchParams(location.search).get('lang'); if (u && STRINGS[u]) return u; } catch (e) { }
  try { const s = localStorage.getItem('rasante_lang'); if (s && STRINGS[s]) return s; } catch (e) { }
  const n = (navigator.language || 'es').slice(0, 2).toLowerCase();
  return STRINGS[n] ? n : 'en';
}
LANG = detectLang();

/** Codigo del idioma activo ('es', 'en'...). Lo necesitan los datos que traen texto propio,
 *  como las descripciones de los aviones (PLANES[i].desc[LANG]). */
export function getLang() { return LANG; }

/** El bloque completo del idioma activo. Para las claves que son arrays (facts, guiones). */
export function L() { return STRINGS[LANG] || STRINGS.es; }

/** Traduce una clave. `p` reemplaza marcadores {n}: T('hud_best', { n: 120 }). */
/** LA TABLA DE CONTROLES DEL REGULADOR (9/12, el autor: "actualizá el tutorial con los nuevos controles… para despegar me
 *  dice LT mas stick arriba y no es mas así"): con el modo REGULADOR puesto (el de la version full) una clave `ctrl…` que
 *  tenga su `ctrl…Reg` usa esa — asi la pausa, el tutorial y los consejos dicen los mandos de verdad. game.js la prende. */
let ctrlReg = () => false;
export const setCtrlReg = f => { ctrlReg = f; };
// (24/12) …y antes que esa, la del aparato de ahora (core/input.js): `ctrl…Mou` con la mano derecha en el mouse, `ctrl…Nue` con el HOTAS
let ctrlApa = () => '';
export const setCtrlAparato = f => { ctrlApa = f; };
// (24/12) …y con MI CONFIGURACION del joystick, los botones propios en las `ctrl…P` (core/mando_mio.js); y las teclas propias en las `ctrl…K` (core/tec_mio.js)
let ctrlMio = null;
export const setCtrlMio = f => { ctrlMio = f; };
export function T(key, p) {
  let s = null;
  if (typeof key === 'string' && key.startsWith('ctrl') && ctrlReg()) for (const x of [ctrlApa(key), 'Reg']) if (s == null && x) s = L()[key + x] ?? STRINGS.es[key + x] ?? null;
  if (s == null) s = L()[key];
  if (s == null) s = (STRINGS.es[key] != null ? STRINGS.es[key] : key);   // fallback a es, luego a la clave
  if (ctrlMio && typeof key === 'string' && /^ctrl[A-Z]\w*[PK]$/.test(key)) s = ctrlMio(s, key);
  if (p) for (const k in p) s = s.split('{' + k + '}').join(p[k]);
  return s;
}

/** UN NUMERO CON DECIMALES como se escribe en cada idioma (23/12, el autor: "En castellano corresponde coma: 0,3 km"). La unidad va aparte,
 *  con un espacio: dec(km) + ' km'. */
export const dec = (v, n = 1) => { const s = Number(v).toFixed(n); return LANG === 'es' ? s.replace('.', ',') : s; };

/** Traduce un TEXTO DE DATOS (cartas, album, libro, tutorial...) que se escribio en castellano en su
 *  propio archivo. Acepta: un string (lo busca en data/en/), un { es, en } (elige), un array (traduce
 *  cada uno) o cualquier otra cosa (la devuelve igual). En castellano devuelve el texto tal cual; si
 *  falta la traduccion, cae al castellano. Ver data/en/index.js. */
export function tx(v) {
  if (v == null) return v;
  if (Array.isArray(v)) return v.map(tx);
  if (typeof v === 'object') return (v[LANG] != null && v[LANG] !== '') ? v[LANG] : (v.es != null ? v.es : v);
  if (typeof v !== 'string' || LANG === 'es') return v;
  const t = EN[v];
  if (t != null) return t;
  // los datos a veces se muestran en mayusculas o con espacios de mas: se prueba la forma limpia
  const k = v.trim();
  return EN[k] != null ? EN[k] : v;
}
/** EL NOMBRE DE UN BUQUE COMO SE MUESTRA (22/12, el autor: "y pone INVENCIBLE no INVINCIBLE"). 'HMS INVINCIBLE' es la clave en ships.js,
 *  armamento.js, blanco.js… y no cambia: esto va solo al DIBUJAR. En castellano, sin HMS (mezclaria los dos idiomas). */
export const buqueTx = n => (n === 'HMS INVINCIBLE' && LANG === 'es' ? 'INVENCIBLE' : n);

/** LA FECHA DEL LIBRO EN MINUSCULA (21/12, el autor via DEMO: "no usar mayuscula"): los datos la traen en mayusculas
 *  («30 DE MAYO DE 1982», «30 MAY 1982») y se muestra «30 de mayo de 1982» / «30 May 1982» — en ingles el mes va con mayuscula. */
const MESES_EN = /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/g;
export function fechaMin(s) {
  if (s == null) return s;
  return String(s).toLowerCase().replace(MESES_EN, m => m[0].toUpperCase() + m.slice(1));
}

/** Las escenas del guion (data/story.js) listas para el idioma activo: el texto de cada linea ya
 *  trae su `en` (lo elige core/dialogue.js); aca se traducen el titulo, el que habla (los que no son
 *  nombres propios: MECANICO, TODOS...) y la acotacion. Copias: SCENES no se toca. */
export function txEscenas(scenes) {
  if (LANG === 'es') return scenes;
  return (scenes || []).map(sc => sc && Object.assign({}, sc, {
    titulo: tx(sc.titulo),
    lineas: sc.lineas && sc.lineas.map(ln => Object.assign({}, ln, { personaje: tx(ln.personaje), accion: tx(ln.accion) })),
  }));
}

export function setLang(l) {
  if (STRINGS[l]) { LANG = l; poner('rasante_lang', l); }
}

/** Rota al siguiente idioma disponible (tecla [L]) y repinta el chrome de la pagina. */
export function cycleLang() {
  const ks = Object.keys(STRINGS);
  setLang(ks[(ks.indexOf(LANG) + 1) % ks.length]);
  applyChrome();
}

/** Aplica el idioma a lo que vive FUERA del canvas: encabezado, pie y accesibilidad. */
export function applyChrome() {
  const h = document.querySelector('header'), f = document.querySelector('footer');
  if (h) h.innerHTML = L().pageHeader;
  if (f) f.innerHTML = L().pageFooter;
  // el canvas se consulta aca (y no se recibe por parametro) para que el modulo no dependa
  // de que game.js le pase nada: asi se puede importar desde cualquier lado
  const cv = document.getElementById('g');
  if (cv) cv.setAttribute('aria-label', L().aria);
  // el reproductor de musica de arriba (src/index.html): su ayuda al pasar el mouse y la accesibilidad
  const at = (id, a, k) => { const el = document.getElementById(id); if (el) el.setAttribute(a, T(k)); };
  at('player', 'aria-label', 'htmlPlayer'); at('player', 'title', 'htmlPlayerTit');
  at('pprev', 'aria-label', 'htmlPrev'); at('pnext', 'aria-label', 'htmlNext');
  at('snd', 'aria-label', 'htmlSnd'); at('snd', 'title', 'htmlSndTit');
  document.documentElement.lang = LANG;
}

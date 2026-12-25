// MI CONFIGURACION DEL JOYSTICK (24/12, el autor: "y una custom del usuario?"; "Si es combinacion de tres botones que sea esa"; "selector con
// joystick, activar, pulsar combinacion y que se guarde automaticamente"; "trabajas con el mismo joystick que despues ves").
// (24/12, despues: "una pantalla aparte EXCLUSIVA de esto, con un boton de GUARDAR y CANCELAR"): lo que se toca en esa pantalla es un BORRADOR.
// Cada accion tiene un boton o una COMBINACION de hasta tres. En vuelo, lo apretado se traduce a los botones de la CONFIGURACION 1 y el resto de
// core/input.js no se entera. Los sticks, START (la pausa) y L1 + R1 (la eyeccion) son fijos. No escucha nada: se prueba en Node.
import { getLang } from './i18n.js';

/** accion → el boton de la configuracion 1 que la hace (`RAS`: solo el toque del rasante). El orden es el que se recorre si algo queda sin boton. */
export const RAS = 20;
export const ACCIONES = { Gun: 0, Gun2: 7, Rasante: RAS, MiraB: 6, Msl: 2, Secund: 11, Chapitas: 1, Especial: 3, Boost: 4, Tempo: 5, Brake: 10, Mant: 12, MantBaja: 13, EyectaPrep: 14, Cambio: 15, Chancha: 8 };
const IDS = Object.keys(ACCIONES), MAX = 3, FIJO = 9;   // START
const deFabrica = () => Object.fromEntries(IDS.map(a => [a, [ACCIONES[a] === RAS ? 0 : ACCIONES[a]]]));
const NOMBRE = ['✕', '◯', '□', '△', 'LB', 'RB', 'LT', 'RT', 'SELECT', 'START', 'L3', 'R3', 'cruceta ▲', 'cruceta ▼', 'cruceta ◄', 'cruceta ►'];
const CLAVE = 'rasante_mando_mio', valido = c => Array.isArray(c) && c.length <= MAX && c.every(i => Number.isInteger(i) && i >= 0 && i < 16 && i !== FIJO);

/** Lo guardado (`mapa`: accion → botones, en el orden en que se apretaron) y lo que se esta editando en CONTROLES. */
export const mio = { mapa: deFabrica(), sel: 'Gun', graba: false, vivos: [], aviso: null, v: 0 };   // (`v`: sube con cada cambio de botones; lo mira render/control.js)
try { const g = JSON.parse(localStorage.getItem(CLAVE)); if (g) { for (const a of IDS) if (valido(g[a])) mio.mapa[a] = g[a]; completa(); } } catch (e) { /* de fabrica */ }
/** Lo guardado ANTES del 24/12 podia tener acciones sin boton: el que se habia llevado el rasante vuelve a la que quedo sin; si no alcanza, de fabrica. */
function completa() {
  const m = mio.mapa, f = IDS.filter(a => !m[a].length); if (!f.length) return;
  if (f.length === 1 && f[0] !== 'Rasante' && m.Gun.length && m.Rasante.length && m.Rasante.join() !== m.Gun.join()) { m[f[0]] = m.Rasante; m.Rasante = m.Gun.slice(); } else mio.mapa = deFabrica();
}

/** EL BORRADOR de una configuracion (`m`: mapa, sel, graba, vivos, aviso, v), el mismo para el joystick y el teclado (core/tec_mio.js): al entrar a la
 *  pantalla se anota como estaba; GUARDAR lo escribe y CANCELAR lo devuelve. (24/12, el autor: "no PODES salir … si no tenes todas las acciones
 *  asignadas"; "Imposible"): con una accion sin boton, `termina(true)` no guarda ni cierra y devuelve false. CANCELAR vuelve a lo guardado, que esta completo. */
export function crearBorrador(m, sel0, fabrica, guarda) {
  let antes = null, pasos = []; const ids = Object.keys(m.mapa), copia = () => JSON.stringify(m.mapa), anota = () => { if (antes != null) pasos.push(copia()); };
  const limpia = () => { pasos = []; m.graba = false; m.vivos = []; m.aviso = null; };
  const b = { m, anota,
    /** Los de fabrica, en el borrador: no se guardan hasta GUARDAR. */
    reinicia() { anota(); m.mapa = fabrica(); m.v++; },
    /** DESHACER el ultimo cambio (24/12: un boton apretado sin querer no obliga a cancelar todo). */
    hayPasos: () => pasos.length > 0,
    deshace() { if (!pasos.length) return false; m.mapa = JSON.parse(pasos.pop()); m.v++; return true; },
    /** ¿Esta accion quedo distinta de lo guardado? · cuantas · y las que no tienen boton. */
    distinta: a => antes != null && JSON.stringify(JSON.parse(antes)[a]) !== JSON.stringify(m.mapa[a]),
    cuantas: () => ids.filter(b.distinta).length, faltan: () => ids.filter(a => !m.mapa[a].length),
    empieza() { antes = copia(); limpia(); m.sel = sel0; },
    cambio: () => antes != null && copia() !== antes,
    termina(si) { if (si) { if (b.faltan().length) return false; guarda(); } else if (antes != null) m.mapa = JSON.parse(antes); m.v++; antes = null; limpia(); return true; } };
  return b;
}
export const bMio = crearBorrador(mio, 'Gun', deFabrica, () => { try { localStorage.setItem(CLAVE, JSON.stringify(mio.mapa)); } catch (e) { /* vale por esta sesion */ } });

const incluye = (g, c) => c.every(i => g.includes(i)), mismo = (p, q) => p.length > 0 && p.length === q.length && incluye(p, q);
// el toque del rasante es un momento aparte del cañon (mientras corre la aguja, ese boton no dispara): pueden compartir
const comparten = (p, q) => (p === 'Rasante' && (q === 'Gun' || q === 'Gun2')) || (q === 'Rasante' && (p === 'Gun' || p === 'Gun2'));
/** Le da a `ac` esa combinacion. Si era de otra, esa se queda con la que `ac` deja (o SIN BOTON, si tambien la usa alguien). Devuelve la otra. */
export function asigna(ac, combo) {
  if (!valido(combo) || !combo.length) return null;
  const m = mio.mapa, antes = m[ac]; if (mismo(antes, combo)) return null;
  const seguia = ac === 'Gun' && mismo(m.Rasante, antes);   // el rasante iba con el cañon: lo sigue
  const otra = IDS.find(b => b !== ac && !(seguia && b === 'Rasante') && !comparten(ac, b) && mismo(m[b], combo)) || null;
  bMio.anota(); mio.v++; m[ac] = combo.slice(); if (seguia) m.Rasante = combo.slice();
  if (otra) m[otra] = IDS.some(b => b !== otra && !comparten(b, otra) && mismo(m[b], antes)) ? [] : antes.slice();
  return otra;
}

/** LA TRADUCCION. `lee(botones, t)` → los botones de la configuracion 1. Con una combinacion completa, lo que hacen sus botones SUELTOS no
 *  sale (LT + □ no es tambien □), salvo lo que ya estaba de antes. Como los dedos no caen juntos, un boton que tambien es parte de una combinacion
 *  espera ESPERA_S. La mira no espera ni se corta: es la que se mantiene. */
export const ESPERA_S = 0.07;
export function crearTraductor() {
  const est = {};   // accion → { t0, on, no }
  return {
    limpia() { for (const a in est) delete est[a]; },
    lee(b, t) {
      const out = [], m = mio.mapa, toca = {}; for (const a of IDS) toca[a] = m[a].length > 0 && m[a].every(i => b[i]);
      for (const a of IDS) {
        const mayor = x => x !== a && m[x].length > m[a].length && incluye(m[x], m[a]), e = est[a]; let on = false;
        if (toca[a]) {
          const s = e || (est[a] = { t0: t, on: false, no: false });
          if (a !== 'MiraB' && !s.on && !s.no) { if (IDS.some(x => mayor(x) && toca[x])) s.no = true; else if (IDS.some(mayor) && t - s.t0 < ESPERA_S) continue; }
          if (!s.no) on = s.on = true;
        } else if (e) { if (!e.on && !e.no) on = true; delete est[a]; }   // un toque mas corto que la espera cuenta igual
        if (on) out[ACCIONES[a]] = true;
      }
      return out;
    },
  };
}

/** GRABAR: hay que soltar todo, apretar lo que se quiera y soltar. `lee(botones)` → null (todavia no) · 'fijo' (START: cancela) · los botones. */
export function crearGrabador() {
  let listo = false, c = [];
  return {
    empieza() { listo = false; c = []; mio.vivos = []; },
    lee(b) {
      const ap = []; for (let i = 0; i < 16; i++) if (b[i]) ap.push(i);
      if (!listo) { listo = !ap.length; return null; }
      if (ap.includes(FIJO)) return 'fijo';
      for (const i of ap) if (!c.includes(i) && c.length < MAX) c.push(i);
      mio.vivos = c.slice();
      return c.length && !ap.length ? c : null;
    },
  };
}

// ---- LOS TEXTOS: los carteles y el tutorial nombran los botones de la configuracion 1; aca pasan a los propios ----
const DE = { LT: 'MiraB', L2: 'MiraB', RT: 'Gun2', R2: 'Gun2', LB: 'Boost', L1: 'Boost', RB: 'Tempo', R1: 'Tempo', L3: 'Brake', R3: 'Secund', SELECT: 'Chancha', '✕': 'Gun', '◯': 'Chapitas', '□': 'Msl', '△': 'Especial',
  '▲': 'Mant', '▼': 'MantBaja', '◄': 'EyectaPrep', '►': 'Cambio' };
export const nombreCombo = c => c.map(i => NOMBRE[i]).join(' + ');
/** `clave`: la `ctrl…P` de donde sale (en la del rasante, ✕ es el toque). `{suelta}`: lo que se aprieta con la mira ya puesta. */
export function textoMio(txt, clave = '') {
  const m = mio.mapa, sin = getLang() === 'en' ? 'no button' : 'sin botón', de = a => (m[a].length ? nombreCombo(m[a]) : sin);
  const resto = m.Msl.filter(i => !m.MiraB.includes(i)), dir = f => de(DE[f]);
  let s = String(txt).replace(/\b(LB|L1)( (?:\+|y|and) )(RB|R1)\b/g, '\u0001$2\u0002')
    .replace(/con la cruceta ◄(.*?)con ▲/, (_, x) => 'con \u0003◄' + x + 'con \u0003▲').replace(/D-pad ◄(.*?)▲/, (_, x) => '\u0003◄' + x + '\u0003▲')
    .replace(/\{suelta\}|(?:(?:cruceta|d-pad) ?|\u0003)([▲▼◄►])|\b(?:LT|L2|RT|R2|LB|L1|RB|R1|L3|R3|SELECT)\b|[✕◯□△]/gi, (x, f) => (x === '{suelta}' ? (m.Msl.length ? nombreCombo(resto.length ? resto : m.Msl) : sin) : f ? dir(f) : clave === 'ctrlRasanteP' && x === '✕' ? de('Rasante') : DE[x] ? de(DE[x]) : x))
    .replace(/\u0001/g, 'LB').replace(/\u0002/g, 'RB');
  // «mantener LT + LT + □»: cada boton una sola vez; y una alternativa repetida, tampoco
  if (clave) { const vistas = new Set(); s = s.split('·').map(p => { const ya = new Set(); return p.trim().split(/\s+\+\s+/).filter(x => { const k = x.replace(/^(mantener|hold) /, ''); return !ya.has(k) && ya.add(k); }).join(' + '); }).filter(p => !vistas.has(p) && vistas.add(p)).join('  ·  '); }
  return s;
}

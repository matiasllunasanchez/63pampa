// LOS MANDOS DIBUJADOS (21/11, el autor, sobre el tutorial: "no uses la palabra STICK: mostra una perilla igual a la
// del joystick, y en teclado dibuja una tecla"). Lee el MISMO texto de la tabla de CONTROLES (data/strings.js
// `ctrl<Nombre>K` / `…P`, ya pasado por `padTexto` para Xbox) y lo convierte en dibujitos:
//
//   teclado   cada tecla es una TECLA (la tapa clara con su letra; ESPACIO, SHIFT… mas anchas; las flechas con su
//             flecha). El «·» de la tabla separa alternativas: entre grupos va una barrita.
//   joystick  «stick izq ← →» es la PERILLA del joystick (el aro y el hongo corrido hacia donde se mueve, con las
//             flechas), «R1 / L2 / LB…» el gatillo de arriba, «✕ ◯ △ ▢ / A B X Y» el boton redondo, «cruceta ▲» la
//             cruz con el brazo que se aprieta.
//   lo demas  queda escrito (p. ej. «secuencias de toques»).
//
// Todo en la grilla del HUD (320x180): `h` es el alto de la fila (8-10 px). Sin estado: se parsea y se dibuja.
import { ctx } from './ctx.js';
import { P, UI } from '../data/palette.js';
import * as B from './botones.js';
import { padInfo, mandoPixel } from '../core/input.js';
import { T, getLang } from '../core/i18n.js';
// las palabras sueltas entre mandos («o», «y») se escriben en el idioma activo AL DIBUJAR: adentro la lista sigue
// diciendo 'o' / 'y', que es lo que miran los separadores de `apretados`
const VIS = { o: 'glO', y: 'glY' };
const vis = t => (VIS[t] ? T(VIS[t]) : t);

const PALABRAS_TECLA = new Set(['ESPACIO', 'SPACE', 'SHIFT', 'TAB', 'ENTER', 'ESC', 'SUPR', 'DEL', 'ALT', 'CTRL', 'RUEDITA', 'WHEEL', 'BACKSPACE']);
const FLECHA = { '←': 'l', '→': 'r', '↑': 'u', '↓': 'd', '▲': 'u', '▼': 'd', '◄': 'l', '►': 'r' };   // (9/12: «stick der ▲ + R3» es la perilla que sube)
const DIR_PAL = { izquierda: 'l', derecha: 'r', arriba: 'u', abajo: 'd', up: 'u', down: 'd' };   // (left/right no: en ingles nombran el stick)
const CARA = new Set(['✕', '◯', '△', '▢', '□', 'A', 'B', 'X', 'Y']);
const HOMBRO = /^(L1|R1|L2|R2|LB|RB|LT|RT|L3|R3|LS|RS|START|SELECT|OPTIONS|SHARE|MENU|VIEW|BACK)$/;

/** EL DIBUJO DEL BUQUE CON LA MIRA lo presta render/mando.js (23/12): son las funciones del juego (blanco.js, barra_alta.js), y desde aca no
 *  se pueden importar — este archivo se carga antes que ellas y daria la vuelta. `f(cx, cy, alto)`. */
let buqueConMira = null;
export const prestarBuque = f => { buqueConMira = f; };

/** El texto de un mando → la lista de glifos. `pad` = es del joystick. */
export function glifosDe(texto, pad) {
  const out = [];
  // EL BUQUE CON LA MIRA (29/11, el autor: "la bomba se suelta EXCLUSIVAMENTE con la mira… el icono del barco con la MIRA
  // TITILANDO AMARILLA, un +, y luego R3 presionado"): «⛴» es el casco con la mira que titila, y lo que sigue va despues del +
  // (9/12, el autor: "el orden primero es LB, esperar a la distancia y luego apretar X"): el buque va DONDE este en el texto
  // — «mantener LB + ⛴ + □» es LB, despues el buque con la mira (la espera) y despues □
  if (/⛴/.test(String(texto || ''))) {
    const [antes, despues] = String(texto).split('⛴').map(t => t.replace(/^\s*\+\s*|\s*\+\s*$/g, '').trim());
    return [...(antes ? [...glifosDe(antes, pad), { k: 'txt', t: '+' }] : []), { k: 'buque' },
      ...(despues ? [{ k: 'txt', t: '+' }, ...glifosDe(despues, pad)] : [])];
  }
  const grupos = String(texto || '').split('·').map(g => g.trim()).filter(Boolean);
  // (en el joystick «stick der ↑ + R3»: dos mandos juntos — se dibujan con un + en el medio)
  // EL GESTO DE LA BOMBA (21/11, el autor: "en controles tiene que ser la sensacion de R hacia abajo, mantiene: hacer
  // el gesto"): «stick der ↓ + R3» es UNA perilla que baja, se queda abajo y se hunde (el clic), no dos mandos sueltos
  const gesto = pad && grupos.length === 1 && grupos[0].includes('+') && /\bstick\b/i.test(grupos[0]) && /\b[RL]3\b/.test(grupos[0]);
  if (gesto) {
    const st = glifosDe(grupos[0].split('+')[0].trim(), true)[0];
    // (21/11, el autor: "el R3 esta re chico"): el R3 escrito adentro del hongo no se leia; al lado va su boton, a la
    // altura entera del glifo
    if (st && st.k === 'stick') return [{ ...st, mantiene: true, clic: true }, { k: 'hombro', t: st.lado + '3' }];
  }
  if (pad && grupos.some(g => g.includes('+'))) {
    return grupos.flatMap((g, gi) => [...(gi ? [{ k: 'sep' }] : []),
      ...g.split('+').map(x => x.trim()).filter(Boolean).flatMap((x, xi) => [...(xi ? [{ k: 'txt', t: '+' }] : []), ...glifosDe(x, true)])]);
  }
  grupos.forEach((g, gi) => {
    if (gi) out.push({ k: 'sep' });
    const pal = g.split(/\s+/);
    if (pad) {
      const low = g.toLowerCase();
      if (/sticks\b/.test(low)) { out.push({ k: 'stick', lado: 'L', dirs: [] }, { k: 'stick', lado: 'R', dirs: [] }); return; }
      if (/\bstick\b/.test(low)) {
        const lado = /\bder|\bright\b/.test(low) ? 'R' : 'L';
        const dirs = [], cuenta = {};
        for (const p of pal) {
          for (const ch of p) if (FLECHA[ch]) { cuenta[ch] = (cuenta[ch] || 0) + 1; if (!dirs.includes(FLECHA[ch])) dirs.push(FLECHA[ch]); }
          const d = DIR_PAL[p.toLowerCase()]; if (d && !dirs.includes(d)) dirs.push(d);
        }
        // (la misma flecha repetida es un TOQUE repetido: «→ →» = dos toques — se dibuja ×2)
        const veces = Math.max(1, ...Object.values(cuenta));
        // «stick der R3» (29/11): el stick HUNDIDO, mas grande y con R3 adentro — sin el boton R3 aparte
        if (/\b[RL][3S]\b/.test(g)) { out.push({ k: 'stick', lado, dirs: [], veces: 1, r3: true }); return; }
        if (padInfo.hotas && lado === 'R' && dirs.length && dirs.every(d => d === 'u' || d === 'd')) { out.push({ k: 'hombro', t: 'HAT' }); return; }   // (24/12: el stick derecho, en el HOTAS, es el giro para rolar y el HAT para mirar)
        out.push({ k: 'stick', lado, dirs, veces });
        return;
      }
      if (/^cruceta|^d-?pad/.test(low)) {
        // (◄ ► tambien: la tabla de CONTROLES usa esas — antes caian en ▲ y la Chancha se dibujaba como la bomba)
        const m = /[▲▼◀▶◄►]/.exec(g); out.push({ k: 'cruceta', dir: m ? { '▲': 'u', '▼': 'd', '◀': 'l', '▶': 'r', '◄': 'l', '►': 'r' }[m[0]] : 'u' });
        return;
      }
      // (24/12) los del HOTAS van con SU nombre (core/input.js HOTAS_TXT): el cañon decia R2, que en ese aparato son las chafitas
      if (/^(GATILLO|TRIGGER|PALANCA|THROTTLE|SE|ST|○)$/.test(g)) { out.push({ k: 'hombro', t: g }); return; }
      if (/^gatillo|^trigger/.test(low)) { out.push({ k: 'hombro', t: 'R2' }); return; }
      for (const p of pal) {
        if (HOMBRO.test(p)) out.push({ k: 'hombro', t: p });
        else if (CARA.has(p)) out.push({ k: 'cara', t: p });
        else out.push({ k: 'txt', t: p });
      }
      return;
    }
    // teclado: una tecla por palabra corta o conocida; las frases quedan escritas
    // (22/11, el teclado-joystick: «SHIFT izq», «CTRL der», «NUM 8» son UNA tecla; y «mantenida/sostener/held/hold»
    // al final es una nota escrita al lado de las teclas, no una frase entera)
    const LADO = { izq: 'IZQ', der: 'DER', l: 'L', r: 'R' };
    const pal2 = [];
    for (let i = 0; i < pal.length; i++) {
      const p = pal[i], sig = pal[i + 1];
      if (/^(SHIFT|CTRL|ALT)$/i.test(p) && sig && LADO[sig.toLowerCase()]) { pal2.push(p.toUpperCase() + ' ' + LADO[sig.toLowerCase()]); i++; }
      else if (/^(L|R)$/.test(p) && sig && /^(SHIFT|CTRL)$/i.test(sig)) { pal2.push(sig.toUpperCase() + ' ' + p); i++; }
      else if (/^NUM$/i.test(p) && sig) { pal2.push('NUM ' + sig); i++; }
      else pal2.push(p);
    }
    const nota = /^\(?(mantenida|mantener|sostener|held|hold)\)?$/i;
    const notaFin = pal2.length > 1 && nota.test(pal2[pal2.length - 1]) ? pal2.pop().replace(/[()]/g, '') : null;
    // (24/12) «mantener ↓» se escribe adelante y la tecla se dibuja, como en el joystick
    const notaIni = pal2.length > 1 && nota.test(pal2[0]) ? pal2.shift() : null;
    const RATON = { CLIC_IZQ: 'izq', CLIC_DER: 'der', CLIC_RUEDA: 'med', RUEDITA: 'rueda', WHEEL: 'rueda' };   // (24/12) lo del mouse va DIBUJADO: el mouse con lo que se toca prendido
    const esTecla = p => p === '+' || RATON[p] || FLECHA[p] || p.length <= 2 || PALABRAS_TECLA.has(p.toUpperCase()) || / /.test(p);
    if (!pal2.every(esTecla)) { out.push({ k: 'txt', t: g }); return; }
    if (notaIni) out.push({ k: 'txt', t: notaIni });
    for (const p of pal2) out.push(p === '+' ? { k: 'txt', t: '+' } : RATON[p] ? { k: 'raton', b: RATON[p], t: p } : { k: 'tecla', t: p });
    if (notaFin) out.push({ k: 'txt', t: notaFin });
  });
  return out;
}

/** SOLO EL LADO QUE SE PIDE (25/12): del mando de rolar —dos teclas, o un stick con izquierda y derecha—, el que va a `lado`. */
export function soloLado(gl, lado) {
  const grupos = [[]]; for (const g of gl) { if (g.k === 'sep') grupos.push([]); else grupos[grupos.length - 1].push(g); }
  return grupos.flatMap((gr, i) => {
    const tec = gr.filter(g => g.k === 'tecla'), saca = tec.length === 2 ? tec[lado === 'l' ? 1 : 0] : null;
    return [...(i ? [{ k: 'sep' }] : []), ...gr.filter(g => g !== saca).map(g => (g.k === 'stick' && (g.dirs || []).includes(lado) ? { ...g, dirs: [lado] } : g))];
  });
}
/** ELEGIR EN EL CIRCULO DEL ARMA (25/12): el toque solo no cambia nada, asi que se dibuja el boton SOSTENIDO y el stick (o el HAT del HOTAS) hacia
 *  `dir`, donde esta la opcion. Con R3, que es ese mismo stick, es UN gesto: se hunde y va. Las teclas eligen directo y quedan igual. */
export function eligeCon(gl, dir) {
  const st = gl.find(g => g.k === 'stick'), boton = gl.filter(g => g.k === 'hombro' || g.k === 'cruceta' || g.k === 'cara').map(g => ({ ...g, vivo: true }));
  if (!boton.length) return gl;
  if (padInfo.hotas) return [...boton, { k: 'txt', t: '+' }, { k: 'hombro', t: 'HAT' }, { k: 'txt', t: { u: '▲', r: '►', d: '▼', l: '◄' }[dir] }];
  if (!st) return gl;
  if (boton.length === 1 && boton[0].t === st.lado + '3') return [{ ...st, dirs: [dir], mantiene: true, clic: true }, { k: 'hombro', t: boton[0].t }];
  return [...boton, { k: 'txt', t: '+' }, { ...st, dirs: [dir] }];
}
// LAS PIRUETAS DIBUJADAS (21/11, el autor: "un listado prolijo con todas las combinaciones, con los sticks y las
// presiones de botones o teclas, con velocidad, veces o mantener: tiene que ser claro"). El combo de data/moves.js
// (`comboDe`) → glifos, con LA MANO de cada toque (19/12): «izq↓» es el stick L o la tecla S, «der←» el stick R o la flecha ←
// (rolando con la mano en el mouse, `mouse`: Q / E), «[G]» una tecla, «⟶» despues, «mirar ↓» mantener mirando (la derecha).
// Devuelve { gl, espejo, cond }: `espejo` = tiene la version para el otro lado (·), `cond` = lo que va entre parentesis.
// El «·» de un combo es DOS COSAS: el mismo combo para el otro lado (TONEL «→→ · ←←») o OTRA FORMA de pedirlo
// (COBRA «[G] · ⟳↑↓↑»). Si la segunda es la primera espejada, va una sola y «o al revés»; si no, las dos con una «o».
// (izq/der NO se espejan: son la MANO —el stick—, no el lado al que va el avion)
const ESPEJO = { '←': '→', '→': '←', Q: 'E', E: 'Q', A: 'D', D: 'A' };
const MANO_IZQ = { '↑': 'W', '↓': 'S', '←': 'A', '→': 'D' }, RUEDA_QE = { '←': 'Q', '→': 'E' };
// (24/12) con el teclado PERSONALIZADO, las teclas propias. Lo da vuelta core/input.js al dibujar: `f(tecla)`
let teclaPropia = t => t;
export const usarTeclaPropia = f => { teclaPropia = f; };
const espejar = s => s.replace(/[←→QEAD]/g, c => ESPEJO[c] || c);
export function comboGlifos(str, pad, mouse = false) {
  const alts = String(str || '').split('·').map(s => s.trim()).filter(Boolean);
  const sinPar = x => x.replace(/\s*\([^)]*\)/g, '').trim();
  const espejo = alts.length > 1 && sinPar(alts[1]) === espejar(sinPar(alts[0]));
  if (alts.length > 1 && !espejo) {
    const a = comboGlifos(alts[0], pad, mouse), b = comboGlifos(alts.slice(1).join(' · '), pad, mouse);
    return { gl: [...a.gl, { k: 'txt', t: getLang() === 'en' ? 'or' : 'o' }, ...b.gl], espejo: false, cond: a.cond, uno: a };   // (8/12: 'or' en ingles, revision de Steam)
  }
  const uno = alts[0] || '', cond = (/\(([^)]*)\)/.exec(uno) || [])[1] || null;
  const s = sinPar(uno);
  const gl = [];
  const re = /\[[^\]]+\]|mirar\s*[↑↓]|izq[↑↓←→]|der[↑↓←→]|⟶|\+|\by\b|[A-Z]\b|◄|►/g;
  let m;
  while ((m = re.exec(s))) {
    const k = m[0];
    if (k[0] === '[') {
      const adentro = k.slice(1, -1);
      // (13/12: «[L2+der↑]» — el «der↑» de adentro es el STICK derecho, no texto: se escribe como en CONTROLES)
      if (pad && /[+]/.test(adentro)) gl.push(...glifosDe(adentro.replace(/(izq|der)\s*([↑↓←→])/g, 'stick $1 $2').replace(/\+/g, ' + '), true));
      else if (adentro === '◄' || adentro === '►') gl.push({ k: 'cruceta', dir: adentro === '◄' ? 'l' : 'r' });
      else gl.push(pad && CARA.has(adentro) ? { k: 'cara', t: adentro } : pad && HOMBRO.test(adentro) ? { k: 'hombro', t: adentro } : { k: 'tecla', t: pad ? adentro : teclaPropia(adentro) });
    } else if (k.startsWith('mirar')) {
      const d = FLECHA[k.slice(-1)];
      gl.push(pad ? { k: 'stick', lado: 'R', dirs: [d], veces: 1, hold: true } : { k: 'tecla', t: k.slice(-1), hold: true });
    } else if (/^(izq|der)/.test(k) && !pad) {
      const f = k.slice(-1);
      gl.push({ k: 'tecla', t: k.startsWith('izq') ? teclaPropia(MANO_IZQ[f]) : mouse && RUEDA_QE[f] ? teclaPropia(RUEDA_QE[f]) : f });
    } else if (/^(izq|der)/.test(k)) gl.push({ k: 'stick', lado: k.startsWith('izq') ? 'L' : 'R', dirs: [FLECHA[k.slice(-1)]], veces: 1 });
    else if (k === '⟶') gl.push({ k: 'txt', t: '›' });
    else if (k === '+' || k === 'y') gl.push({ k: 'txt', t: k === 'y' && getLang() === 'en' ? 'and' : k });
    else gl.push({ k: 'tecla', t: k });
  }
  return { gl, espejo, cond };
}

// EL RITMO (21/11, el autor: "la frecuencia y velocidad de como deben presionarse, con efecto de presion con fondo
// amarillo en la tecla"): los mandos se APRIETAN solos, en orden y al tiempo real del juego — un toque cada 0,2 s (el
// detector de combos acepta hasta 0,28 s entre toques, core/input.js `COMBO_WIN`), los unidos con «+» juntos, lo que
// se sostiene (`hold`, «sostener») queda apretado, y una pausa antes de volver a empezar.
const APRETABLE = new Set(['tecla', 'raton', 'stick', 'cara', 'hombro', 'cruceta', 'rola']);
function apretados(lista, t) {
  // (21/11, el autor: "las teclas que son O hacerlas A LA VEZ; si es una sola tecla el efecto de apretar no hace falta,
  // queda estatica"): la lista se parte en ALTERNATIVAS (la barrita · o la «o»), y todas corren JUNTAS en el mismo reloj.
  // Adentro de cada una: lo unido con «+» se aprieta junto, una secuencia toque a toque, y UNA tecla sola no se mueve.
  const grupos = [[]];
  lista.forEach((g, i) => { if (g.k === 'sep' || (g.k === 'txt' && g.t === 'o')) grupos.push([]); else grupos[grupos.length - 1].push([g, i]); });
  const planes = grupos.map(gr => {
    const pasos = [];
    let junto = false;
    for (const [g, i] of gr) {
      if (g.k === 'txt' && g.t === '+') { junto = true; continue; }
      if (g.k === 'txt' && /sosten|hold/i.test(g.t) && pasos.length) { pasos[pasos.length - 1].dur = 1.2; pasos[pasos.length - 1].largo = true; continue; }
      if (g.k === 'txt' && g.t === '›') { pasos.push({ idx: [], dur: 0.3 }); continue; }
      if (!APRETABLE.has(g.k) || g.mantiene) continue;
      if (junto && pasos.length && pasos[pasos.length - 1].idx.length) { const p = pasos[pasos.length - 1]; p.idx.push(i); p.dur = Math.max(p.dur, 0.6); p.largo = true; }
      else pasos.push({ idx: [i], dur: g.hold ? 0.5 : g.k === 'rola' ? 0.6 : 0.2, hold: !!g.hold, largo: g.k === 'rola' });
      junto = false;
    }
    // una sola tecla, sin mantener: estatica
    const conMando = pasos.filter(p => p.idx.length);
    if (conMando.length === 1 && conMando[0].idx.length === 1 && !conMando[0].largo && !conMando[0].hold) return null;
    return conMando.length ? pasos : null;
  }).filter(Boolean);
  const set = new Set();
  if (!planes.length) return set;
  const total = Math.max(...planes.map(ps => ps.reduce((a, p) => a + p.dur, 0))) + 0.9;
  const ph = t % total;
  for (const pasos of planes) {
    let ya = 0;
    for (const p of pasos) {
      if (p.hold && ph >= ya) p.idx.forEach(i => set.add(i));   // lo que se mantiene sigue apretado hasta el final
      if (ph >= ya && ph < ya + p.dur && ph - ya < (p.largo ? p.dur - 0.08 : 0.13)) p.idx.forEach(i => set.add(i));
      ya += p.dur;
    }
  }
  return set;
}

const FUENTE = h => `bold ${Math.max(4, Math.round(h * 0.55))}px monospace`;

/** EL MANDO DE «CONTINUAR» (21/11, el autor: "reemplazar PRESIONA CUALQUIER TECLA PARA CONTINUAR por CONTINUAR, con un
 *  dibujo de TECLA o de BOTON DE JOYSTICK sin ninguna indicacion, con el efecto de presionar, repitiendolo"): una tecla
 *  en blanco (o un boton redondo sin simbolo) que se aprieta sola una y otra vez. `x, y` arriba a la izquierda; devuelve
 *  el ancho. */
export function teclaGenerica(x, y, h, t, pad) {
  const on = (t * 1.25) % 1 < 0.22, n = B.enPx(h), w = pad ? n : B.enPx(h * 1.5);
  B.poner(pad ? B.cara(n, '', on) : B.tecla(w, n, on), x, y + (pad && on ? B.PX : 0));
  return w * B.PX;
}
/** El icono del stick (el del dibujo del mando de CONTROLES y del tutorial, render/mando.js): circulo oscuro, aro claro
 *  y la letra (L / R) en blanco, centrado en (x, y) con radio `r`. `aro`: el color del aro (amarillo mientras se aprieta). */
export function letraStick(n, x, y, r, aro = '#c9ced2', ox = 0, oy = 0) {
  // (23/12, el autor: "mejorar el stick para que se entienda que es un stick"): el POZO queda quieto y adentro se mueve el HONGO
  // —su sombra, el canto con luz arriba y la copa hundida con la letra—, corrido (ox, oy)
  ctx.save();
  const c = (dx, dy, k, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x + dx, y + dy, r * k, 0, Math.PI * 2); ctx.fill(); };
  c(0, 0, 1, '#7f8a90'); c(0, 0, 0.88, '#0b0e10');
  c(ox * 0.8, oy * 0.8 + r * 0.14, 0.74, 'rgba(0,0,0,0.7)');
  c(ox, oy, 0.74, '#3d464b'); c(ox, oy - r * 0.05, 0.69, aro); c(ox, oy, 0.56, '#23292d');
  ctx.fillStyle = '#ffffff'; ctx.font = (r * (n.length > 1 ? 0.72 : 0.92)).toFixed(2) + 'px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(n, x + ox, y + oy + r * 0.05);
  ctx.restore();
}
const AIRE = 1;   // (21/11, "linea visual mas corta": menos aire entre mandos)
// SOBRE PAPEL (21/12, el autor, en una carta de maniobra: "no se notan las flechas"): cuando la letra de la fila es oscura (tinta
// sobre papel), las flechitas del stick van en tinta, mas grandes, y el stick deja mas aire a los costados para que no se toquen
// con el mando de al lado. Sobre fondo oscuro, como siempre (el amarillo se lee).
const esTinta = col => { const m = /^#([0-9a-f]{6})$/i.exec(col || ''); if (!m) return false; const n = parseInt(m[1], 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) < 140; };   // (la carta rota, #8f846c, es papel; el gris de los fondos oscuros, #8a969c para arriba, no)
let enPapel = false;
/** Cuanto mide cada glifo de ancho, con el alto `h`. */
// EL PIXEL ART (24/12, render/botones.js): las teclas y el mouse siempre; los del joystick, con su distribucion nueva o con el HOTAS
const enPixel = g => g.k === 'tecla' || g.k === 'raton' || (mandoPixel() && (g.k === 'stick' || g.k === 'cara' || g.k === 'hombro' || g.k === 'cruceta'));
const FLE = n => (enPapel || n > 16 ? 7 : 5);   // la flechita del stick: sobre papel, mas grande y en tinta
const forma = t => (padInfo.hotas ? '' : t);   // en el HOTAS, L1 o R2 son botones comunes: sin forma de gatillo
const clicStick = g => g.k === 'hombro' && /^[LR]3$/.test(g.t) && !padInfo.hotas;   // L3 / R3 es el stick hundido: su cabeza amarilla
function anchoPixel(g, h) {
  const n = B.enPx(h);
  if (g.k === 'raton') return B.anchoRaton(n, g.b) * B.PX;
  if (g.k === 'cara' || g.k === 'cruceta' || clicStick(g)) return n * B.PX;
  if (g.k === 'stick') return ((g.r3 ? B.enPx(h * 1.3) : n) + (g.dirs.some(d => d === 'l' || d === 'r') ? FLE(n) + 3 : 0)) * B.PX + (g.veces > 1 ? 8 : 0);
  ctx.font = FUENTE(h);
  if (g.k === 'hombro') return (B.anchoHombro(forma(g.t), n) || B.enPx(ctx.measureText(g.t).width) + 7) * B.PX;
  return Math.max(n, FLECHA[g.t] ? 0 : B.enPx(ctx.measureText(g.t).width) + 6) * B.PX;
}
/** Uno en pixel art con su esquina en (x, y): `on` apretado, `w` su ancho. */
function dibujarPixel(g, x, y, w, h, t, on, ritmo) {
  const n = B.enPx(h), y0 = y + (h - n * B.PX) / 2, my = y + h / 2, cx = x + w / 2, baja = on ? B.PX : 0;
  if (g.k === 'raton') return B.poner(B.raton(n, g.b, on), x, y0 + baja);
  if (g.k === 'cara') return B.poner(B.cara(n, g.t, on), x, y0 + baja);
  if (g.k === 'cruceta') return B.poner(B.cruceta(n, g.dir, on), x, y0 + baja);
  if (clicStick(g)) return B.poner(B.cabeza(n, g.t, on), x, y0 + baja);
  const texto = (dy, col) => { ctx.font = FUENTE(h); ctx.fillStyle = col; ctx.fillText(g.t, cx, my + dy); };
  if (g.k === 'hombro') {
    if (/^○$/.test(g.t)) return B.poner(B.cara(n, g.t, on), cx - n * B.PX / 2, y0 + baja);
    const W = Math.round(w / B.PX); B.poner(B.hombro(W, n, forma(g.t), on), x, y0 + baja); if (!B.anchoHombro(forma(g.t), n)) texto(0.4 + baja, on ? '#14100a' : '#ffffff'); return;
  }
  if (g.k === 'tecla') {
    const W = Math.round(w / B.PX), cap = n > 11 ? 2 : 1, yc = y0 + (n - cap) * B.PX / 2 + (on ? B.PX : 0); B.poner(B.tecla(W, n, on), x, y0);
    if (FLECHA[g.t]) { const f = B.flecha(FLECHA[g.t], n > 15 ? 7 : 5, '#14100a'); B.poner(f, cx - f.width * B.PX / 2, yc - f.height * B.PX / 2); } else { ctx.font = FUENTE(h); ctx.fillStyle = '#14100a'; ctx.fillText(g.t, cx, yc + 0.35); }
    return;
  }
  // EL STICK: el pozo quieto y la cabeza amarilla que va hacia donde se mueve. Con las mismas animaciones de siempre
  const N = g.r3 ? B.enPx(h * 1.3) : n, sx = x + (w - (g.veces > 1 ? 8 : 0)) / 2, dirs = g.dirs || []; let d = null, k = 0, clic = false, prende = on;
  if (g.gestoR) {   // sin tocar se anima solo; con el R3 apretado de verdad anima la subida; con los dos, queda arriba
    d = dirs[0] || 'u'; const p = (t * (g.est === 1 ? 0.9 : 0.55)) % 1; prende = g.est === 2;
    if (g.est === 2) { clic = true; k = 1; } else if (g.est === 1) { clic = true; k = p < 0.5 ? p * 2 : 2 - p * 2; } else { clic = p >= 0.2 && p < 0.85; k = p < 0.45 ? 0 : p < 0.85 ? Math.min(1, (p - 0.45) / 0.15) : Math.max(0, 1 - (p - 0.85) / 0.1); }
  } else if (g.r3) clic = prende = (t * 1.1) % 1 < 0.45;
  else if (g.vivo) { d = dirs[0]; k = 1; prende = true; }
  else if (ritmo && !g.mantiene) { d = dirs[0]; k = on ? 1 : 0; clic = on && !dirs.length; }
  else if (g.mantiene && dirs.length) { const p = (t * 0.55) % 1; d = dirs[0]; k = p < 0.12 ? p / 0.12 : p < 0.86 ? 1 : Math.max(0, (1 - p) / 0.14); clic = prende = !!g.clic && p > 0.45 && p < 0.66; }
  else if (dirs.length) { d = dirs[Math.floor(t * 1.4) % dirs.length]; k = Math.min(1, (t * 1.4 % 1) * 3); }
  const ux = d === 'l' ? -k : d === 'r' ? k : 0, uy = d === 'u' ? -k : d === 'd' ? k : 0, x1 = sx - N * B.PX / 2, y1 = my - N * B.PX / 2, col = enPapel ? UI.tinta : P.acento;
  if (padInfo.hotas) B.poner(B.stickHotas(N, g.lado === 'R' ? 0 : Math.round(ux * 2) / 2, g.lado === 'R' ? 0 : Math.round(uy * 2) / 2, g.lado === 'R', prende), x1, y1);
  else {
    const c = Math.round(N * 0.8) + ((N - Math.round(N * 0.8)) % 2), m = (N - c) / 2, paso = Math.max(1, Math.round(N * 0.14)), hunde = clic ? 2 : 0;
    B.poner(B.pozo(N, clic), x1, y1); B.poner(B.cabeza(c - hunde, clic || g.r3 ? g.lado + '3' : g.lado, prende), x1 + (m + hunde / 2 + Math.round(ux * paso)) * B.PX, y1 + (m + hunde / 2 + Math.round(uy * paso)) * B.PX);
  }
  for (const q of dirs) {
    const f = B.flecha(q, FLE(N), col), r = N * B.PX / 2 + 0.5, fw = f.width * B.PX, fh = f.height * B.PX;
    B.poner(f, q === 'l' ? sx - r - fw : q === 'r' ? sx + r : sx - fw / 2, q === 'u' ? my - r - fh + 0.6 : q === 'd' ? my + r - 0.6 : my - fh / 2);
  }
  if (g.veces > 1) { ctx.font = FUENTE(h); ctx.fillStyle = col; ctx.fillText('×' + g.veces, x + w - 4, my + 0.5); }
}
function ancho(g, h) {
  if (enPixel(g)) return anchoPixel(g, h);
  if (g.k === 'sep') { ctx.font = `bold ${Math.max(4, Math.round(h * 0.6))}px monospace`; return Math.max(6, Math.ceil(ctx.measureText(T('glOacc')).width + 2)); }   // la «ó» entre alternativas (22/11, el autor: "la letra ó con acento en vez del |")
  if (g.k === 'stick') return g.r3 ? Math.ceil(h * 1.4) : h + (g.dirs.length ? (enPapel ? 8 : 2) : 0) + (g.veces > 1 ? 8 : 0);
  if (g.k === 'buque') return Math.ceil(h * 2.2);
  if (g.k === 'cara' || g.k === 'cruceta' || g.k === 'rola') return h;
  ctx.font = FUENTE(h);
  if (g.k === 'tecla') return Math.max(h, Math.ceil((FLECHA[g.t] ? 0 : ctx.measureText(g.t).width) + 5));
  if (g.k === 'hombro') return Math.ceil(ctx.measureText(g.t).width + 6);
  ctx.font = `${Math.max(4, Math.round(h * 0.5))}px monospace`;
  return Math.ceil(ctx.measureText(vis(g.t)).width);
}
export function medir(lista, h, col) {
  const antes = enPapel; enPapel = esTinta(col);
  const r = lista.reduce((a, g, i) => a + ancho(g, h) + (i ? AIRE : 0), 0);
  enPapel = antes; return r;
}

function flecha(cx, cy, d, r, col, k = 1) {
  ctx.fillStyle = col;
  const [ux, uy] = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[d];
  const px = cx + ux * r, py = cy + uy * r, sx = -uy, sy = ux;
  ctx.beginPath();
  ctx.moveTo(px + ux * 2 * k, py + uy * 2 * k); ctx.lineTo(px + sx * 1.6 * k, py + sy * 1.6 * k); ctx.lineTo(px - sx * 1.6 * k, py - sy * 1.6 * k);
  ctx.closePath(); ctx.fill();
}
function redondo(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

/** Dibuja la fila con su esquina izquierda en (x, y) y alto `h`. `t` (s) anima la perilla (va y viene). */
export function dibujar(lista, x, y, h, t = 0, col = '#e8eef0', ritmo = false) {
  ctx.save();
  const antesPapel = enPapel; enPapel = esTinta(col);
  const flechaStick = (sx, my, d, r, c) => enPapel ? flecha(sx, my, d, r + 0.6, UI.tinta, 1.7) : flecha(sx, my, d, r, c);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  let cx = x;
  const ap = ritmo ? apretados(lista, t) : null;
  lista.forEach((g, i) => {
    if (i) cx += AIRE;
    // `vivo` (5/12, el autor: el W / stick arriba del despegue se prende mientras se sostiene, como el reloj del gas):
    // el mando que el jugador TIENE apretado ahora se dibuja apretado, sin ritmo
    const w = ancho(g, h), aprieta = !!(ap && ap.has(i)) || !!g.vivo;
    if (enPixel(g)) { dibujarPixel(g, cx, y, w, h, t, aprieta, !!ap); cx += w; return; }
    // apretada: hundida un punto
    if (aprieta && g.k !== 'stick') y += 1;
    const my = y + h / 2;
    if (g.k === 'sep') {
      ctx.font = `bold ${Math.max(4, Math.round(h * 0.6))}px monospace`; ctx.fillStyle = '#9aa7ad';
      ctx.fillText(T('glOacc'), cx + w / 2, my + 0.5);
    } else if (g.k === 'buque') {
      // EL CASCO CON LA MIRA (29/11): la silueta del buque y encima la mira que titila — es cuando se suelta. (23/12: la silueta de la
      // barra de la ruta y la mira verde del juego, con sus mismas funciones)
      if (buqueConMira) buqueConMira(cx + w / 2, my, h);
    } else if (g.k === 'stick' && g.gestoR) {
      // EL GESTO DEL STICK DERECHO, PASO A PASO (16/12, el autor via DEMO): sin tocar, se anima solo —R, se hunde (R3),
      // sube—; con el R3 apretado de verdad queda R3 con el aro NARANJA y anima la subida; con el R3 y el stick arriba se
      // queda arriba con el aro AMARILLO: el gesto esta hecho. `est` lo pone game.js con lo que lee el mando
      const r = h / 2 - 0.5, sx = cx + w / 2, kU = ((g.dirs || [])[0] === 'd' ? -1 : 1) * r * 0.42;   // (16/12: hacia abajo si la potencia tiene que bajar)
      for (const d of g.dirs) flechaStick(sx, my, d, r + 0.3, g.est === 2 ? '#ffd23a' : P.acento);
      let lab = g.lado, aro = '#c9ced2', oy = 0;
      if (g.est === 2) { lab = g.lado + '3'; aro = '#ffd23a'; oy = -kU; }
      else if (g.est === 1) { const p = (t * 0.9) % 1; lab = g.lado + '3'; aro = P.acento; oy = -kU * (p < 0.5 ? p / 0.5 : 1 - (p - 0.5) / 0.5); }
      else {
        const p = (t * 0.55) % 1;
        if (p < 0.2) { /* quieto: R */ }
        else if (p < 0.45) { lab = g.lado + '3'; aro = P.acento; }
        else if (p < 0.85) { lab = g.lado + '3'; aro = P.acento; oy = -kU * Math.min(1, (p - 0.45) / 0.15); }
        else { oy = -kU * Math.max(0, 1 - (p - 0.85) / 0.1); }
      }
      if (aro !== '#c9ced2') { ctx.strokeStyle = aro; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, my + oy * 0.5, r + 1.2, 0, Math.PI * 2); ctx.stroke(); }
      letraStick(lab, sx, my, r, aro, 0, oy * 0.7);
    } else if (g.k === 'stick' && g.r3) {
      // EL STICK HUNDIDO (R3), en grande: el aro, el hongo amarillo que se hunde y vuelve, y R3 bien legible
      const r = h * 0.7 - 0.5, sx = cx + w / 2, sy = my;
      const hunde = (t * 1.1) % 1 < 0.45;
      ctx.fillStyle = '#c9d3d7'; ctx.beginPath(); ctx.arc(sx, sy, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7d8b92'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.fillStyle = hunde ? P.acento : '#2b3338'; ctx.beginPath(); ctx.arc(sx, sy, r * (hunde ? 0.62 : 0.74), 0, Math.PI * 2); ctx.fill();
      if (hunde) { ctx.strokeStyle = P.acento; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.arc(sx, sy, r + 1.3, 0, Math.PI * 2); ctx.stroke(); }
      ctx.font = `bold ${Math.max(4, Math.round(h * 0.5))}px monospace`; ctx.fillStyle = hunde ? '#14100a' : '#e8eef0';
      ctx.fillText(g.lado + '3', sx, sy + 0.4);
    } else if (g.k === 'stick') {
      // LA PERILLA: el aro de la base y el hongo, corrido (y yendo y viniendo) hacia donde se mueve
      // CUAL STICK (13/12, el autor via DEMO: "el stick con la R adentro como el tutorial"): el icono del mando de
      // CONTROLES (`letraStick`, la letra grande adentro) que se corre hacia donde se mueve; las flechas, alrededor
      const r = h / 2 - 0.5, sx = cx + (w - (g.veces > 1 ? 8 : 0)) / 2;
      for (const d of g.dirs) flechaStick(sx, my, d, r + 0.3, P.acento);
      // a donde va el hongo: recorre las direcciones, de a una
      let ox = 0, oy = 0, hunde = false;
      if (g.vivo) {
        // apretado de verdad: el hongo clavado hacia su direccion y en amarillo
        const d = g.dirs[0], k = r * 0.42;
        ox = d === 'l' ? -k : d === 'r' ? k : 0; oy = d === 'u' ? -k : d === 'd' ? k : 0;
      } else if (ap && !g.mantiene) {
        // con RITMO el hongo va a su direccion solo mientras se aprieta (y se pinta de amarillo)
        const d = g.dirs[0], k = aprieta ? r * 0.42 : 0;
        ox = d === 'l' ? -k : d === 'r' ? k : 0; oy = d === 'u' ? -k : d === 'd' ? k : 0;
        hunde = aprieta && !g.dirs.length;
      } else if (g.mantiene && g.dirs.length) {
        // baja, SE QUEDA abajo, se hunde (el clic) y vuelve: un ciclo cada ~1,8 s
        const p = (t * 0.55) % 1, d = g.dirs[0];
        const k = (p < 0.12 ? p / 0.12 : p < 0.86 ? 1 : Math.max(0, (1 - p) / 0.14)) * r * 0.42;
        ox = d === 'l' ? -k : d === 'r' ? k : 0; oy = d === 'u' ? -k : d === 'd' ? k : 0;
        hunde = g.clic && p > 0.45 && p < 0.66;
        if (hunde) { ctx.strokeStyle = P.acento; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx, my, r + 1.2, 0, Math.PI * 2); ctx.stroke(); }
      } else if (g.dirs.length) {
        const d = g.dirs[Math.floor(t * 1.4) % g.dirs.length], k = Math.min(1, (t * 1.4 % 1) * 3) * r * 0.42;
        ox = d === 'l' ? -k : d === 'r' ? k : 0; oy = d === 'u' ? -k : d === 'd' ? k : 0;
      }
      // (corrido un poco hacia donde va; apretado o hundido, con el aro amarillo — hundido dice R3)
      letraStick(hunde ? g.lado + '3' : g.lado, sx, my, r, hunde || aprieta ? P.acento : '#c9ced2', ox * 0.7, oy * 0.7);
      if (g.veces > 1) { ctx.font = FUENTE(h); ctx.fillStyle = P.acento; ctx.fillText('×' + g.veces, cx + w - 4, my + 0.5); }
    } else if (g.k === 'cara') {
      const r = h / 2 - 0.5;
      ctx.fillStyle = aprieta ? P.acento : '#2b3337'; ctx.beginPath(); ctx.arc(cx + w / 2, my, r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7f9099'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.font = FUENTE(h); ctx.fillStyle = aprieta ? '#1c2226' : '#e8eef0'; ctx.fillText(g.t, cx + w / 2, my + 0.5);
    } else if (g.k === 'hombro') {
      ctx.fillStyle = aprieta ? P.acento : '#2b3337'; redondo(cx, y + 1, w, h - 2, 3); ctx.fill();
      ctx.strokeStyle = '#7f9099'; ctx.lineWidth = 0.8; ctx.stroke();
      ctx.font = FUENTE(h); ctx.fillStyle = aprieta ? '#1c2226' : '#e8eef0'; ctx.fillText(g.t, cx + w / 2, my + 0.5);
    } else if (g.k === 'rola') {
      // ROLANDO: una flecha en circulo; mientras «se aprieta», gira
      const r = h / 2 - 1.2, a0 = aprieta ? t * 9 : 0.6;
      ctx.strokeStyle = aprieta ? P.acento : '#9fb3c0'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.arc(cx + w / 2, my, r, a0, a0 + Math.PI * 1.5); ctx.stroke();
      const ex = cx + w / 2 + Math.cos(a0 + Math.PI * 1.5) * r, ey = my + Math.sin(a0 + Math.PI * 1.5) * r;
      ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(ex, ey, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (g.k === 'cruceta') {
      const a = h / 3, ox = cx + (w - a * 3) / 2, oy = y + (h - a * 3) / 2;
      ctx.fillStyle = '#2b3337'; ctx.fillRect(ox + a, oy, a, a * 3); ctx.fillRect(ox, oy + a, a * 3, a);
      const p = { u: [1, 0], d: [1, 2], l: [0, 1], r: [2, 1] }[g.dir];
      ctx.fillStyle = aprieta ? '#ffd27a' : P.acento; ctx.fillRect(ox + p[0] * a, oy + p[1] * a, a, a);
    } else {
      ctx.font = `${Math.max(4, Math.round(h * 0.5))}px monospace`; ctx.fillStyle = col;
      ctx.fillText(vis(g.t), cx + w / 2, my + 0.5);
    }
    if (aprieta && g.k !== 'stick') y -= 1;
    cx += w;
  });
  ctx.restore();
  enPapel = antesPapel;
  return cx - x;
}

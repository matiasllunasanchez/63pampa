// LAS LETRAS DE ARCADE — rotulos grandes con relleno en degrade y contorno grueso.
//
// Referencia del autor (23/9/2026): el "MISSION 1 COMPLETE!" y el "IN ▼" de un arcade de los
// noventa (docs/produccion/REFERENCIAS_ARCADE.md). Dos estilos, uno por referencia:
//   fuego  amarillo arriba, naranja al medio, rojo abajo, contorno casi negro — el del MISSION
//          COMPLETE. Es el de la flecha que marca el blanco.
//   hielo  blanco arriba y azul abajo, contorno azul noche — el del IN. Es el del rotulo que pasa
//          volando (RASANTE). Los dos estaban al reves hasta que el autor los invirtio (23/9).
//
// SE HORNEA UNA VEZ por palabra, estilo y tamaño en un canvas aparte.
// (21/12, el autor via DEMO: "Todos los textos de ESCAPA, RELEVO, NO ESTALLO, ETC mas nitidos"): antes se horneaba a la resolucion
// del MUNDO (480x270) y el buffer lo agrandaba en pixeles gordos; ahora se hornea a la del BUFFER (x SC) y se pega a su medida de
// mundo, asi sale tan nitido como el resto con la nitidez alta. El horneado es { width, height } en pixeles de MUNDO (lo que miden
// todos los calculos de lugar) + `img`, el lienzo grande: se pega con `pega`/`pegaTira`, nunca con drawImage directo.
import { ctx, px, W, H, SC, menuFont, rotuloFont, rotuloChicoFont } from './ctx.js';
import { fuerzaUI, azarUI, puntoMundo } from './temblor.js';
import { crearChispazos } from '../core/chispazo.js';
import { drawChispazos, manchaLuz, golpeLuz } from './chispazo.js';
const K = SC;
const nuevoHd = (w, h) => { const img = document.createElement('canvas'); img.width = Math.ceil(w * K); img.height = Math.ceil(h * K); const g = img.getContext('2d'); g.scale(K, K);
  return { width: w, height: h, img, g }; };
function pega(c, x, y, w = c.width, h = c.height) {
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c.img, x, y, w, h);
  ctx.imageSmoothingEnabled = sm;
}
function pegaTira(c, sx, sy, sw, sh, x, y, w, h) {
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c.img, sx * K, sy * K, sw * K, sh * K, x, y, w, h);
  ctx.imageSmoothingEnabled = sm;
}

const ESTILOS = {
  fuego: {
    stops: [[0, '#fff6a8'], [0.28, '#ffd02c'], [0.6, '#f27a18'], [1, '#b41d0c']],
    borde: '#1c0804', filo: '#701408',
    estela: ['#fff6a8', '#f7a020'],   // las rayas de viento del rotulo que vuela, en su color
  },
  hielo: {
    stops: [[0, '#ffffff'], [0.46, '#eef4ff'], [0.54, '#a8c6ff'], [1, '#3a66dc']],
    borde: '#0a1034', filo: '#223a94',
    estela: ['#ffffff', '#a8c6ff'],
  },
  // EL DE "LE DISTE! ESCAPA YA!" (autor, 7/10: "un texto similar a RASANTE, de otro color"): el
  // verde de la señal de soltar (la flecha `verde` de abajo), de claro a oscuro, con su filo.
  verde: {
    stops: [[0, '#f0ffe8'], [0.3, '#b6f5a4'], [0.62, '#4fbf52'], [1, '#1f6e2a']],
    borde: '#0b2410', filo: '#14501c',
    estela: ['#e6ffd8', '#7fe07a'],
  },
  // EL "¡ESCAPÁ YA!" (autor, 7/10: "y luego ESCAPÁ YA!, en rojo"): rojo de alarma, de claro a oscuro
  rojo: {
    stops: [[0, '#ffe2d8'], [0.3, '#ff8a70'], [0.62, '#e8321e'], [1, '#8c0e08']],
    borde: '#240402', filo: '#5c0a06',
    estela: ['#ffd0c4', '#ff6a50'],
  },
  // EL "¡MUY LARGA! ¡FALLASTE!" (autor, 7/10: "como el LE DISTE pero en gris, mas chico"): acero,
  // de claro a oscuro, sin color — el que no le pego no se lleva un color de premio ni de alarma
  gris: {
    stops: [[0, '#f4f5f6'], [0.32, '#c9ced3'], [0.64, '#8b939b'], [1, '#4c535a']],
    borde: '#101315', filo: '#2c3136',
    estela: ['#e8eaec', '#a4abb2'],
  },
  // EL "MOMENTUM NIVEL 1 / 2" (29/11, el autor: "marcarlo mas grande, con el mismo estilo de ESCAPA o RASANTE"): el
  // amarillo del momentum (la barrita del HUD, #e8cf3d), de claro a oscuro, con su filo
  momentum: {
    stops: [[0, '#fffbe2'], [0.3, '#fff08a'], [0.62, '#e8cf3d'], [1, '#8a6c06']],
    borde: '#1a1403', filo: '#5a4605',
    estela: ['#fff6c0', '#f0dc5a'],
  },
  // LAS LINEAS CHICAS del nombre del avion (autor, 27/9: "en blanco"): relleno liso, con el mismo
  // contorno casi negro del fuego para que se despeguen del cielo y del agua.
  blanco: {
    stops: [[0, '#ffffff'], [1, '#ffffff']],
    borde: '#1c0804', filo: '#1c0804',
    estela: ['#ffffff', '#ffffff'],
  },
};

const CACHE = new Map();
const MEDIR = typeof document === 'undefined' ? null : document.createElement('canvas');

/** El canvas con la palabra ya pintada. La llave lleva la FUENTE resuelta: mientras la tipografia
 *  no cargo, `menuFont` devuelve el monospace de respaldo, y cuando carga se re-hornea sola.
 *
 *  OTFLAG SANS EN NEGRITA (23/9, "algo mas BOLD"): la del logo (Kirana) es la version LIGHT y el
 *  rotulo se leia fino al lado de la referencia. De las del banco es la sans mas pesada y ancha;
 *  Gomarice tambien es gruesa pero angosta, y a este tamaño las letras se pegaban.
 *  (Desde el 27/9 el rotulo que VUELA va en Airborne GP —`fuente`—; OtflagSans queda para el resto.) */
/** El contorno grueso, y el margen que lleva el canvas horneado a cada lado de la letra. */
const borde = tam => Math.max(3, Math.round(tam * 0.26));
const padDe = tam => borde(tam) + 2;
/** Media altura de las MAYUSCULAS en fraccion del tamaño (con textBaseline 'middle'), y el aire
 *  entre el nombre del avion y el piloto de abajo. */
const CAJA = 0.36, SUB_AIRE = 2;

function hornear(txt, estilo, tam, fuente, esp = 0) {
  const font = (fuente || menuFont)(tam);
  const key = txt + '|' + estilo + '|' + font + '|' + esp;
  let c = CACHE.get(key);
  if (c) return c;
  const e = ESTILOS[estilo] || ESTILOS.fuego;
  const mide = MEDIR.getContext('2d');
  mide.font = font; mide.letterSpacing = esp + 'px';   // (`esp`: aire entre letras, 21/12)
  const grueso = borde(tam);
  const pad = padDe(tam);
  c = nuevoHd(Math.ceil(mide.measureText(txt).width) + pad * 2, Math.ceil(tam * 1.25) + pad * 2);
  const g = c.g;
  g.font = font; g.letterSpacing = esp + 'px'; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
  const cx = c.width / 2 + esp / 2, cy = c.height / 2;   // (el letterSpacing deja aire tambien despues de la ultima letra)
  // EL CONTORNO, de afuera hacia adentro: el grueso casi negro y un filo del color del estilo.
  g.lineWidth = grueso; g.strokeStyle = e.borde; g.strokeText(txt, cx, cy);
  g.lineWidth = Math.max(1, Math.round(tam * 0.1)); g.strokeStyle = e.filo; g.strokeText(txt, cx, cy);
  // EL RELLENO, en degrade vertical sobre el alto de las letras.
  const gr = g.createLinearGradient(0, cy - tam * 0.5, 0, cy + tam * 0.5);
  for (const [f, col] of e.stops) gr.addColorStop(f, col);
  g.fillStyle = gr; g.fillText(txt, cx, cy);
  CACHE.set(key, c);
  return c;
}

// RASANTE CON LA LETRA DEL LOGO (19/12, el autor via DEMO: "el texto RASANTE tiene que estar escrito tal cual el logo, pero los
// colores que ya estaban"): las letras salen del MISMO dibujo de la portada (render/menus.js LOGO), sin la linea, las estrellas ni
// las Malvinas de abajo. Si no cargo, la letra de antes.
const LOGO = typeof Image === 'undefined' ? null : new Image();
let LOGO_LETRAS = null;   // canvas con las siete letras, recortado
if (LOGO) {
  LOGO.onload = () => {
    const RW = 2400, RH = Math.round(RW * (LOGO.naturalHeight || 150) / (LOGO.naturalWidth || 300));
    const c = document.createElement('canvas'); c.width = RW; c.height = RH;
    const g = c.getContext('2d'); g.drawImage(LOGO, 0, 0, RW, RH);
    const d = g.getImageData(0, 0, RW, RH).data;
    // por filas: la palabra es la primera tira con tinta, de arriba hasta el primer renglon vacio (despues viene la linea)
    let y0 = -1, y1 = -1, x0 = RW, x1 = -1;
    for (let y = 0; y < RH; y++) {
      let a = RW, b = -1;
      for (let x = 0; x < RW; x++) if (d[(y * RW + x) * 4 + 3] > 8) { if (x < a) a = x; b = x; }
      if (b < 0) { if (y0 >= 0) break; continue; }
      if (y0 < 0) y0 = y;
      y1 = y; x0 = Math.min(x0, a); x1 = Math.max(x1, b);
    }
    if (y0 < 0) return;
    const l = document.createElement('canvas'); l.width = x1 - x0 + 1; l.height = y1 - y0 + 1;
    l.getContext('2d').drawImage(c, x0, y0, l.width, l.height, 0, 0, l.width, l.height);
    LOGO_LETRAS = l;
  };
  LOGO.src = '../assets/ui/logo_rasante.svg';
}
/** Como `hornear`, con las letras del logo: mismo alto de mayuscula, contorno, filo y degrade que la palabra a `tam`. */
function hornearLogo(estilo, tam) {
  if (!LOGO_LETRAS) return null;
  const key = 'logo|' + estilo + '|' + tam;
  let c = CACHE.get(key);
  if (c) return c;
  const e = ESTILOS[estilo], pad = padDe(tam), h = Math.round(tam * CAJA * 2), w = Math.round(h * LOGO_LETRAS.width / LOGO_LETRAS.height);
  const tinta = col => {
    const t = document.createElement('canvas'); t.width = w * K; t.height = h * K;
    const g = t.getContext('2d'); g.scale(K, K); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(LOGO_LETRAS, 0, 0, w, h); g.globalCompositeOperation = 'source-in';
    if (col) g.fillStyle = col;
    else { const gr = g.createLinearGradient(0, h / 2 - tam * 0.5, 0, h / 2 + tam * 0.5); for (const [f, k] of e.stops) gr.addColorStop(f, k); g.fillStyle = gr; }
    g.fillRect(0, 0, w, h);
    return t;
  };
  c = nuevoHd(w + pad * 2, h + pad * 2);
  const g = c.g;
  // el contorno: la silueta corrida en redondo (el trazo de `hornear`, que va centrado en el borde: medio ancho para afuera)
  const anillo = (col, r) => { const t = tinta(col); for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; g.drawImage(t, pad + Math.cos(a) * r, pad + Math.sin(a) * r, w, h); } };
  anillo(e.borde, borde(tam) / 2); anillo(e.filo, Math.max(1, Math.round(tam * 0.1)) / 2);
  g.drawImage(tinta(null), pad, pad, w, h);
  CACHE.set(key, c);
  return c;
}

/** Pinta `txt` centrado en (cx, cy), en coordenadas del mundo. */
export function letras(txt, estilo, tam, cx, cy, escala) {
  const c = hornear(txt, estilo, tam), k = escala || 1;
  const w = c.width * k, h = c.height * k;
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  pega(c, Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h));
  ctx.imageSmoothingEnabled = sm;
  return { w, h };
}

// ---------------------------------------------------------------------------------------------
// EL ROTULO QUE PASA VOLANDO (pedido del autor, 23/9): cada vez que el poder RASANTE cambia la
// camara, la palabra entra por la derecha como un avion, frena en el centro, se queda UN segundo y
// se va por la izquierda. Entra y sale inclinada hacia adelante y con estela; quieta, respira.
export const ROTULO = { ENTRA: 0.4, QUEDA: 1.0, SALE: 0.35 };
export const ROTULO_T = ROTULO.ENTRA + ROTULO.QUEDA + ROTULO.SALE;
const ROTULO_TAM = 30;
/** El NOMBRE DEL AVION que entra: la mitad que RASANTE (autor, 27/9) — es un nombre, no un poder. */
export const ROTULO_NOMBRE = 15;
/** …y EN EL RELEVO, a la mitad (21/12, el autor via DEMO: "la parte del RELEVO no esta tan nitida, y achica tamaño a la mitad"),
 *  con su linea chica tambien a la mitad. */
export const ROTULO_RELEVO = ROTULO_NOMBRE / 2, ROTULO_RELEVO_SUB = 6;
/** El tamaño del ¡LE DISTE! / ¡ESCAPÁ YA! (autor, 7/10: "mas chico el texto"). */
export const ROTULO_ESCAPE = 20;
/** El ¡ESCAPA! y el ¡FALLASTE! del CICLO: la mitad (19/12, el autor via DEMO: "el escapa en rojo esta bien pero a la mitad de grande"). */
export const ROTULO_ESCAPA = ROTULO_ESCAPE / 2, ROTULO_ESCAPA_SUB = 8;
/** ¡NO IMPACTÓ! y ¡ESCAPA!, DEL MISMO TAMAÑO (20/12, el autor via DEMO: "No impacto y ESCAPA tienen qe tener el mismo tamaño, no
 *  impacto debe ser mas chica, Y ESCAPA mas grande"): a mitad de camino entre los dos (20 y 10). */
export const ROTULO_PAR = 15;
/** …y despues ¡FALLASTE! y CONCENTRACIÓN tambien (20/12, el autor via DEMO: "sí, igualá fallaste y momentum también"); la linea chica
 *  de ¡FALLASTE! (PRÓXIMO BLANCO) crece en la misma proporcion: 8 → 12. MÁXIMA, el segundo renglon, sigue en ROTULO_CONC_MAX. */
export const ROTULO_PAR_SUB = 12;
/** …y el ¡MUY LARGA! / ¡FALLASTE!, mas chico todavia (autor, 7/10). */
export const ROTULO_FALLO = 16;
/** CONCENTRACIÓN (17/12, el autor: "a la mitad"): la mitad del ROTULO_ESCAPE de antes; y en la MÁXIMA, MÁXIMA va
 *  abajo en su renglon, mas grande que CONCENTRACIÓN pero no tanto como era (27). */
export const ROTULO_CONC = 10, ROTULO_CONC_MAX = 18;
const ROTULO_SUB = 12;   // las lineas chicas de arriba y abajo ("Toma el mando" / el piloto)

/** El ancho que ocupa `txt` ya horneado (con su contorno). */
export const anchoRotulo = (txt, estilo, tam) => hornear(txt, estilo, tam, rotuloFont).width;
/** Un cuadro del rotulo, `t` segundos despues de que arranco (reloj de pared: la camara lenta no
 *  lo estira). Fuera de [0, ROTULO_T] no dibuja nada. `estilo`: 'hielo' (RASANTE, el default) o
 *  'fuego' (el NOMBRE DEL AVION que entra en un cambio de piloto, 27/9 — la letra del "54" de la
 *  referencia de Metal Slug que mando el autor). `sub`: una linea CHICA debajo, que vuela pegada
 *  a la palabra (el nombre del piloto). `sobre`: otra igual ARRIBA ("Toma el mando"). Las dos en
 *  Josefin Sans (autor, 27/9): el nombre grita en la de carrera, lo que lo rodea se lee tranquilo.
 *  `op` (19/12): { logo: la palabra con la letra del logo, subTam }. */
export function drawRotuloVuelo(txt, t, estilo, sub, sobre, tamano, op = {}) {
  if (!(t >= 0 && t <= ROTULO_T)) return;
  const est = ESTILOS[estilo] ? estilo : 'hielo';
  // en AIRBORNE GP (27/9, pedido del autor): la letra de carrera es la del rotulo que vuela
  const tam = tamano || ROTULO_TAM;
  const c = (op.logo && hornearLogo(est, tam)) || hornear(txt, est, tam, rotuloFont, op.esp || 0), w = c.width, h = c.height;
  const [e1, e2] = ESTILOS[est].estela;
  const { ENTRA, QUEDA, SALE } = ROTULO;
  let x, v, pop = 1;
  if (t < ENTRA) {                                  // entra frenando (ease-out)
    const p = t / ENTRA, e = 1 - Math.pow(1 - p, 3);
    x = W + w / 2 + (W / 2 - W - w / 2) * e; v = (1 - p) * (1 - p);
  } else if (t < ENTRA + QUEDA) {                   // quieto: un golpe de escala al llegar
    const q = t - ENTRA;
    x = W / 2; v = 0; pop = 1 + 0.08 * Math.max(0, 1 - q / 0.14);
  } else {                                          // sale acelerando (ease-in)
    const p = (t - ENTRA - QUEDA) / SALE, e = p * p * p;
    x = W / 2 + (-w / 2 - W / 2) * e; v = p * p;
  }
  const y = Math.round(H * 0.3 + (v === 0 ? Math.sin(t * 6) : 0));
  // LA ESTELA: rayas de viento detras (a la derecha: la palabra vuela hacia la izquierda)
  if (v > 0.02) {
    for (let i = 0; i < 7; i++) {
      const largo = (40 + ((i * 37) % 60)) * v * 2.2;
      ctx.globalAlpha = 0.55 * v;
      px(x + w * 0.42 + (i % 3) * 6, y - h * 0.3 + i * h * 0.1, largo, 1, i % 2 ? e2 : e1);
    }
    ctx.globalAlpha = 1;
  }
  // …y la INCLINACION: la parte de arriba adelantada mientras se mueve, como un avion que acelera
  ctx.save();
  ctx.translate(x, y); ctx.transform(1, 0, -0.32 * v, 1, 0, 0); ctx.scale(pop, pop);
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  pega(c, -Math.round(w / 2), -Math.round(h / 2));
  // EN BLANCO (autor, 27/9). `sobre` va alineado al borde IZQUIERDO de la letra del nombre, no del
  // canvas horneado (que lleva `pad` de contorno). Hoy no se usa: el autor oculto "Toma el mando".
  const dPad = padDe(tam) - padDe(ROTULO_SUB);
  if (sobre) {
    const cs = hornear(sobre, 'blanco', ROTULO_SUB, rotuloChicoFont);
    pega(cs, Math.round(-w / 2 + dPad), Math.round(-h / 2 - cs.height * 0.75));
  }
  // EL PILOTO, CENTRADO Y PEGADO AL NOMBRE (autor, 27/9: "achiquemos el espacio"). Se mide de
  // letra a letra y no de canvas a canvas —los dos llevan margen de contorno—: el pie de las
  // mayusculas del nombre (media altura de caja + medio contorno) y la cabeza de las del piloto,
  // con SUB_AIRE pixeles de mundo entre medio.
  if (sub) {
    const st = op.subTam || ROTULO_SUB, cs = hornear(sub, 'blanco', st, rotuloChicoFont);   // (`subTam`: la de un rotulo a la mitad va mas chica que el)
    const pie = tam * CAJA + borde(tam) / 2;
    const cabeza = cs.height / 2 - st * CAJA - borde(st) / 2;
    pega(cs, -Math.round(cs.width / 2), Math.round(pie + SUB_AIRE - cabeza));
  }
  ctx.imageSmoothingEnabled = sm;
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// MOMENTUM X2 — LA SOBRECARGA (30/11, el autor: "si activamos el doble es MOMENTUM X2 y el X2 todo repleto de rayos, la
// palabra MOMENTUM titila como fallando de sobrecarga de energia, con algunos rayos tambien, y algo de blur de movimiento
// veloz hacia los costados como si estuviese cargadisima y temblando y a punto de explotar"). Vuela como el rotulo de
// siempre (entra, se queda, sale); quieta, tiembla, titila y chisporrotea. 
// (19/12: ya no se sortean cada cuadro — core/chispazo.js les da forma y vida; aca, de donde salen y adonde pegan)
const RAYOS = crearChispazos({ max: 6, cada: 0.05, cadaGrande: 0.4 });
/** EL BORDE DE LAS LETRAS y su silueta sola, del mismo horneado: { luz, tmp, borde: [x, y, nx, ny] desde el centro, con la normal hacia
 *  afuera }. Se lee una vez por palabra, de un lienzo propio que se tira (nunca del canvas del juego). */
const BORDES = new WeakMap();
function bordeLetras(c, txt, font) {
  let b = BORDES.get(c);
  if (b) return b;
  const w = c.width, h = c.height;
  const silueta = () => {
    const l = document.createElement('canvas'); l.width = w; l.height = h;
    const g = l.getContext('2d'); g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(txt, w / 2, h / 2);
    return l;
  };
  const d = silueta().getContext('2d').getImageData(0, 0, w, h).data, hay = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120 ? 1 : 0, pts = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (!hay(x, y)) continue;
    const nx = hay(x - 1, y) - hay(x + 1, y), ny = hay(x, y - 1) - hay(x, y + 1), l = Math.hypot(nx, ny);
    if (l) pts.push([x + 0.5 - w / 2, y + 0.5 - h / 2, nx / l, ny / l]);
  }
  const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
  b = { luz: silueta(), tmp, borde: pts };
  BORDES.set(c, b);
  return b;
}
/** DE DONDE A DONDE: casi todos saltan de una letra a otra; algunos se escapan al aire; el grande cruza MÁXIMA de punta a punta. Las
 *  coordenadas, desde el centro de MÁXIMA; `dy` es lo que esta mas arriba la primera linea. */
function naceRayo(b1, b2, dy, alto2) {
  return (azar, grande) => {
    const de = l => l[Math.floor(azar() * l.length)], busca = (l, ok) => { for (let i = 0; i < 40; i++) { const p = de(l); if (ok(p)) return p; } return null; };
    if (!b1.length || !b2.length) return null;
    if (grande) {
      // por arriba o por abajo de la palabra, no por el medio: que se siga leyendo
      const s = azar() < 0.5 ? -1 : 1, ida = azar() < 0.5 ? -1 : 1, m = Math.max(...b2.map(p => p[0]));
      const p = busca(b2, q => q[0] * ida < -m * 0.6 && q[1] * s > alto2 * 0.7), q = busca(b2, o => o[0] * ida > m * 0.6 && o[1] * s > alto2 * 0.7);
      return p && q && { x0: p[0], y0: p[1], x1: q[0], y1: q[1], abre: 0.13, salta: true };
    }
    const k = azar();
    if (k < 0.18) {   // entre los dos renglones
      const p = busca(b1, q => q[3] > 0.5), q = p && busca(b2, o => o[3] < -0.5 && Math.abs(o[0] - p[0]) < 22);
      return q && { x0: p[0], y0: p[1] - dy, x1: q[0], y1: q[1], abre: 0.24, salta: true };
    }
    if (k < 0.42) {  // de una letra a la otra
      const p = de(b2), q = busca(b2, o => Math.abs(o[0] - p[0]) > 14 && Math.abs(o[0] - p[0]) < 38);
      return q && { x0: p[0], y0: p[1], x1: q[0], y1: q[1], abre: 0.22, salta: true };
    }
    // al aire: sale del contorno de afuera
    const arriba = azar() < 0.3, l = arriba ? b1 : b2, off = arriba ? dy : 0, m = Math.max(...l.map(p => Math.abs(p[0])));
    const p = busca(l, q => arriba ? q[3] < -0.5 : q[3] > 0.5 || (Math.abs(q[0]) > m * 0.85 && q[0] * q[2] > 0));
    if (!p) return null;
    const a = Math.atan2(p[3], p[2]) + (azar() - 0.5) * 1.1, r = 16 + azar() * 16;
    return { x0: p[0], y0: p[1] - off, x1: p[0] + Math.cos(a) * r, y1: p[1] - off + Math.sin(a) * r, abre: 0.2 };
  };
}
/** LA LUZ en las letras donde pega cada rayo: la mancha, recortada a la silueta. (cx, cy): el centro del renglon. */
function luzLetras(b, vivos, t, cx, cy) {
  const w = b.tmp.width, h = b.tmp.height, g = b.tmp.getContext('2d');
  let hay = false;
  for (const r of vivos) {
    const k = golpeLuz(r, t), R = r.grande ? 20 : 13;
    if (k <= 0) continue;
    for (const [x, y] of r.salta ? [[r.x0, r.y0], [r.x1, r.y1]] : [[r.x0, r.y0]]) {
      const px0 = x - cx + w / 2, py0 = y - cy + h / 2;
      if (px0 < -R || py0 < -R || px0 > w + R || py0 > h + R) continue;
      if (!hay) { hay = true; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, w, h); }
      g.globalAlpha = k; g.drawImage(manchaLuz(), px0 - R, py0 - R, R * 2, R * 2);
    }
  }
  if (!hay) return;
  g.globalAlpha = 1; g.globalCompositeOperation = 'destination-in'; g.drawImage(b.luz, 0, 0);
  ctx.drawImage(b.tmp, Math.round(cx - w / 2), Math.round(cy - h / 2));
}
export function drawRotuloSobrecarga(txt, x2, t, tamano, tamano2) {
  if (!(t >= 0 && t <= ROTULO_T)) return;
  const tam = tamano || ROTULO_TAM;
  // (17/12, el autor: "MÁXIMA abajo, mas grande que la primera linea"): dos renglones centrados, MÁXIMA debajo a ROTULO_CONC_MAX
  // (o al `tamano2` que mande render/letrero.js)
  const tam2 = tamano2 || ROTULO_CONC_MAX;
  const c1 = hornear(txt, 'momentum', tam, rotuloFont), c2 = hornear(x2, 'momentum', tam2, rotuloFont);
  // de letra a letra, no de canvas a canvas (los dos llevan margen de contorno): el pie de la primera y la cabeza de la segunda
  const pie1 = tam * CAJA + borde(tam) / 2, cab2 = tam2 * CAJA + borde(tam2) / 2, AIRE = 2 + Math.round(tam2 * 0.3);   // (lugar para la tilde de la Á)
  const y1 = -(pie1 + AIRE + cab2) / 2, y2 = y1 + pie1 + AIRE + cab2;   // los centros de los dos renglones
  const w = Math.max(c1.width, c2.width), h = c1.height + c2.height;
  const { ENTRA, QUEDA, SALE } = ROTULO;
  let x, v;
  if (t < ENTRA) { const p = t / ENTRA; x = W + w / 2 + (W / 2 - W - w / 2) * (1 - Math.pow(1 - p, 3)); v = (1 - p) * (1 - p); }
  else if (t < ENTRA + QUEDA) { x = W / 2; v = 0; }
  else { const p = (t - ENTRA - QUEDA) / SALE; x = W / 2 + (-w / 2 - W / 2) * p * p * p; v = p * p; }
  // TEMBLANDO: un sacudon de un par de pixeles por cuadro, mas fuerte cuanto mas quieta (cargandose)
  const fz = fuerzaUI(), tiembla = (1.6 * (1 - v) + 0.4) * 2 * fz;
  const jx = puntoMundo(azarUI(21, t) * tiembla), jy = puntoMundo(azarUI(22, t) * tiembla);
  const y = Math.round(H * 0.3) + jy;
  const x1 = 0, xX = 0;   // los dos renglones centrados
  const sm = ctx.imageSmoothingEnabled;
  ctx.save();
  ctx.translate(Math.round(x) + jx, y); ctx.transform(1, 0, -0.32 * v, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  // EL BLUR DE COSTADO: copias tenues corridas a izquierda y derecha, que tiemblan — la energia que se escapa
  for (let k = 1; k <= 3; k++) {
    const d = k * (4.25 + azarUI(22 + k, t) * 2.5 * fz);
    ctx.globalAlpha = 0.16 / k;
    for (const sg of [-1, 1]) {
      pega(c1, Math.round(x1 - c1.width / 2 + sg * d), Math.round(y1 - c1.height / 2));
      pega(c2, Math.round(xX - c2.width / 2 + sg * d * 1.3), Math.round(y2 - c2.height / 2));
    }
  }
  // CONCENTRACIÓN, BARRIDA (21/12, el autor: "la palabra concentracion en BLUR MOVIMIENTO"): una estela de copias que se apagan
  // hacia atras —a la derecha, de donde viene—, solo en la primera palabra; MÁXIMA se queda con el temblor de arriba
  for (let k = 1; k <= 7; k++) {
    ctx.globalAlpha = 0.3 * (1 - k / 8);
    pega(c1, Math.round(x1 - c1.width / 2 + k * (2.8 + azarUI(26, t) * 0.8 * fz)), Math.round(y1 - c1.height / 2));
  }
  // MOMENTUM, FALLANDO: a veces se apaga, a veces se corta en franjas corridas (el glitch de la sobrecarga)
  const r = Math.random();
  ctx.globalAlpha = r < 0.12 ? 0.25 : r < 0.2 ? 0.6 : 1;
  if (r > 0.82) {
    const N = 5, fh = c1.height / N;
    for (let i = 0; i < N; i++) {
      const dx = puntoMundo(azarUI(30 + i, t) * 6 * fz);
      pegaTira(c1, 0, i * fh, c1.width, fh, Math.round(x1 - c1.width / 2) + dx, Math.round(y1 - c1.height / 2 + i * fh), c1.width, fh);
    }
  } else pega(c1, Math.round(x1 - c1.width / 2), Math.round(y1 - c1.height / 2));
  ctx.globalAlpha = 1;
  // EL X2, a pleno y con un pulso de escala
  const pulso = 1.02 + (0.06 * Math.sin(t * 40) + 0.04 * azarUI(27, t)) * fz;
  ctx.save(); ctx.translate(xX, y2); ctx.scale(pulso, pulso);
  pega(c2, -Math.round(c2.width / 2), -Math.round(c2.height / 2));
  // …Y LOS RAYOS, de letra a letra y entre los dos renglones, con la luz donde pegan
  const b1 = bordeLetras(c1, txt, rotuloFont(tam)), b2 = bordeLetras(c2, x2, rotuloFont(tam2)), vivos = RAYOS.paso(t, naceRayo(b1.borde, b2.borde, y2 - y1, tam2 * CAJA));
  luzLetras(b1, vivos, t, 0, y1 - y2); luzLetras(b2, vivos, t, 0, 0);
  drawChispazos(vivos, t, 1.5, 1.8);
  ctx.restore();
  ctx.imageSmoothingEnabled = sm;
  ctx.restore();
}

/** LA FLECHA DEL "IN ▼", apuntando abajo a (cx, puntaY). Forma de la referencia —ancha arriba, en
 *  punta abajo, con contorno— y color del estilo `fuego`: contorno casi negro y el relleno en el
 *  degrade amarillo → rojo, fila por fila. `u` es el tamaño del pixel (en pixeles de mundo). */
/** LA MISMA FLECHA ACOSTADA (27/11, el blanco en tierra pide tambien el costado): `dir` 1 apunta a la DERECHA, -1 a la
 *  izquierda; `puntaX` es la punta y `cy` el medio. El dibujo es el de `flechaIn` leido de costado. */
export function flechaLado(puntaX, cy, u, verde, dir) {
  const k = u || 1, d = dir < 0 ? -1 : 1;
  const FL = ['KKKKKKKKKKK', 'K111111111K', 'K222222222K', '.K3333333K.', '..K44444K..', '...K555K...', '....K5K....', '.....K.....'];
  const COL = verde === 'blanco'
    ? { K: '#14181d', 1: '#ffffff', 2: '#f4f6f8', 3: '#e2e6ea', 4: '#c9cfd6', 5: '#aab2bc' }
    : { K: '#1c0804', 1: '#fff6a8', 2: '#ffd02c', 3: '#f7a020', 4: '#f27a18', 5: '#c8300f' };
  const n = FL.length, w = FL[0].length, y0 = Math.round(cy - (w * k) / 2);
  const x0 = d > 0 ? Math.round(puntaX - n * k + k) : Math.round(puntaX);
  for (let j = 0; j < n; j++) {
    const fila = FL[j], col = d > 0 ? j : n - 1 - j;
    for (let i = 0; i < w; i++) { const ch = fila[i]; if (ch !== '.') px(x0 + col * k, y0 + i * k, k, k, COL[ch]); }
  }
}
export function flechaIn(cx, puntaY, u, verde, dir) {
  const k = u || 1, d = dir < 0 ? -1 : 1;
  const F = ['KKKKKKKKKKK', 'K111111111K', 'K222222222K', '.K3333333K.', '..K44444K..', '...K555K...', '....K5K....', '.....K.....'];
  // `verde`: EL MOMENTO DE SOLTAR (LA SUELTA). La misma flecha en el verde de la señal, con su
  // degrade de claro a oscuro, para que lata junto con el tablero.
  // `verde === 'blanco'`: LA DE METAL SLUG (autor, 4/10: "la flecha que indica la Chancha, mas clara,
  // como la de Metal Slug, blanca") — blanca con el filo oscuro, que se lee sobre cualquier cielo.
  const COL = verde === 'blanco'
    ? { K: '#14181d', 1: '#ffffff', 2: '#f4f6f8', 3: '#e2e6ea', 4: '#c9cfd6', 5: '#aab2bc' }
    : verde
    ? { K: '#0b2410', 1: '#e6ffd8', 2: '#b6f5a4', 3: '#7fe07a', 4: '#4fbf52', 5: '#2e8f3a' }
    : { K: '#1c0804', 1: '#fff6a8', 2: '#ffd02c', 3: '#f7a020', 4: '#f27a18', 5: '#c8300f' };
  // `dir`: 1 (default) la de siempre — ancha arriba, punta abajo, o sea APUNTANDO HACIA ABAJO.
  // -1 la misma dada vuelta fila por fila: punta arriba, cuerpo abajo. El dibujo es UNO solo y se
  // lee al reves; tener dos matrices era garantizar que el dia que una cambie, la otra no.
  // En los dos casos `puntaY` es la PUNTA, que es lo que se quiere alinear con algo.
  const w = F[0].length, x0 = Math.round(cx - (w * k) / 2);
  const y0 = d > 0 ? Math.round(puntaY - F.length * k + k) : Math.round(puntaY);
  for (let j = 0; j < F.length; j++) {
    const fila = F[d > 0 ? j : F.length - 1 - j];
    for (let i = 0; i < w; i++) {
      const ch = fila[i];
      if (ch !== '.') px(x0 + i * k, y0 + j * k, k, k, COL[ch]);
    }
  }
}

// ---------------------------------------------------------------------------------------------
// ZONA DE RADAR la pinta la barra del escaneo (render/letrero.js, 19/12): cuanto queda despues de que paso, y cuanto tarda en irse.
const RADAR_QUEDA = 1.3, RADAR_SALE = 0.45;
export const radarTotal = barre => barre + RADAR_QUEDA + RADAR_SALE;

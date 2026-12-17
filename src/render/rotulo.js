// LAS LETRAS DE ARCADE — rotulos grandes con relleno en degrade y contorno grueso.
//
// Referencia del autor (23/9/2026): el "MISSION 1 COMPLETE!" y el "IN ▼" de un arcade de los
// noventa (docs/produccion/REFERENCIAS_ARCADE.md). Dos estilos, uno por referencia:
//   fuego  amarillo arriba, naranja al medio, rojo abajo, contorno casi negro — el del MISSION
//          COMPLETE. Es el de la flecha que marca el blanco.
//   hielo  blanco arriba y azul abajo, contorno azul noche — el del IN. Es el del rotulo que pasa
//          volando (RASANTE). Los dos estaban al reves hasta que el autor los invirtio (23/9).
//
// SE HORNEA UNA VEZ por palabra, estilo y tamaño en un canvas aparte, a la resolucion del MUNDO
// (480x270) y no a la del buffer: al pintarlo con el suavizado apagado el buffer 2x lo agranda en
// pixeles gordos, que es lo que hace que se lea como arcade y no como una tipografia de sistema.
import { ctx, px, W, H, menuFont, rotuloFont, rotuloChicoFont, uiFont } from './ctx.js';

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

function hornear(txt, estilo, tam, fuente) {
  const font = (fuente || menuFont)(tam);
  const key = txt + '|' + estilo + '|' + font;
  let c = CACHE.get(key);
  if (c) return c;
  const e = ESTILOS[estilo] || ESTILOS.fuego;
  c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = font;
  const grueso = borde(tam);
  const pad = padDe(tam);
  c.width = Math.ceil(g.measureText(txt).width) + pad * 2;
  c.height = Math.ceil(tam * 1.25) + pad * 2;
  g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
  const cx = c.width / 2, cy = c.height / 2;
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

/** Pinta `txt` centrado en (cx, cy), en coordenadas del mundo. */
export function letras(txt, estilo, tam, cx, cy, escala) {
  const c = hornear(txt, estilo, tam), k = escala || 1;
  const w = c.width * k, h = c.height * k;
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c, Math.round(cx - w / 2), Math.round(cy - h / 2), Math.round(w), Math.round(h));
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
/** El tamaño del ¡LE DISTE! / ¡ESCAPÁ YA! (autor, 7/10: "mas chico el texto"). */
export const ROTULO_ESCAPE = 20;
/** …y el ¡MUY LARGA! / ¡FALLASTE!, mas chico todavia (autor, 7/10). */
export const ROTULO_FALLO = 16;
/** CONCENTRACIÓN (17/12, el autor: "a la mitad"): la mitad del ROTULO_ESCAPE de antes; y en la MÁXIMA, MÁXIMA va
 *  abajo en su renglon, mas grande que CONCENTRACIÓN pero no tanto como era (27). */
export const ROTULO_CONC = 10, ROTULO_CONC_MAX = 18;
const ROTULO_SUB = 12;   // las lineas chicas de arriba y abajo ("Toma el mando" / el piloto)

/** Un cuadro del rotulo, `t` segundos despues de que arranco (reloj de pared: la camara lenta no
 *  lo estira). Fuera de [0, ROTULO_T] no dibuja nada. `estilo`: 'hielo' (RASANTE, el default) o
 *  'fuego' (el NOMBRE DEL AVION que entra en un cambio de piloto, 27/9 — la letra del "54" de la
 *  referencia de Metal Slug que mando el autor). `sub`: una linea CHICA debajo, que vuela pegada
 *  a la palabra (el nombre del piloto). `sobre`: otra igual ARRIBA ("Toma el mando"). Las dos en
 *  Josefin Sans (autor, 27/9): el nombre grita en la de carrera, lo que lo rodea se lee tranquilo. */
export function drawRotuloVuelo(txt, t, estilo, sub, sobre, tamano) {
  if (!(t >= 0 && t <= ROTULO_T)) return;
  const est = ESTILOS[estilo] ? estilo : 'hielo';
  // en AIRBORNE GP (27/9, pedido del autor): la letra de carrera es la del rotulo que vuela
  const tam = tamano || ROTULO_TAM;
  const c = hornear(txt, est, tam, rotuloFont), w = c.width, h = c.height;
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
  ctx.drawImage(c, -Math.round(w / 2), -Math.round(h / 2));
  // EN BLANCO (autor, 27/9). `sobre` va alineado al borde IZQUIERDO de la letra del nombre, no del
  // canvas horneado (que lleva `pad` de contorno). Hoy no se usa: el autor oculto "Toma el mando".
  const dPad = padDe(tam) - padDe(ROTULO_SUB);
  if (sobre) {
    const cs = hornear(sobre, 'blanco', ROTULO_SUB, rotuloChicoFont);
    ctx.drawImage(cs, Math.round(-w / 2 + dPad), Math.round(-h / 2 - cs.height * 0.75));
  }
  // EL PILOTO, CENTRADO Y PEGADO AL NOMBRE (autor, 27/9: "achiquemos el espacio"). Se mide de
  // letra a letra y no de canvas a canvas —los dos llevan margen de contorno—: el pie de las
  // mayusculas del nombre (media altura de caja + medio contorno) y la cabeza de las del piloto,
  // con SUB_AIRE pixeles de mundo entre medio.
  if (sub) {
    const cs = hornear(sub, 'blanco', ROTULO_SUB, rotuloChicoFont);
    const pie = tam * CAJA + borde(tam) / 2;
    const cabeza = cs.height / 2 - ROTULO_SUB * CAJA - borde(ROTULO_SUB) / 2;
    ctx.drawImage(cs, -Math.round(cs.width / 2), Math.round(pie + SUB_AIRE - cabeza));
  }
  ctx.imageSmoothingEnabled = sm;
  ctx.restore();
}

// ---------------------------------------------------------------------------------------------
// MOMENTUM X2 — LA SOBRECARGA (30/11, el autor: "si activamos el doble es MOMENTUM X2 y el X2 todo repleto de rayos, la
// palabra MOMENTUM titila como fallando de sobrecarga de energia, con algunos rayos tambien, y algo de blur de movimiento
// veloz hacia los costados como si estuviese cargadisima y temblando y a punto de explotar"). Vuela como el rotulo de
// siempre (entra, se queda, sale); quieta, tiembla, titila y chisporrotea. Los rayos se sortean CADA CUADRO: crepitan.
const RAYO_COL = ['#fffbe2', '#fff08a', '#ffffff'];
/** Un rayo de (x0,y0) a (x1,y1): una linea quebrada con su halo. */
function rayo(x0, y0, x1, y1, abre) {
  const n = 5 + Math.floor(Math.random() * 3), pts = [[x0, y0]];
  for (let i = 1; i < n; i++) {
    const f = i / n;
    pts.push([x0 + (x1 - x0) * f + (Math.random() - 0.5) * abre, y0 + (y1 - y0) * f + (Math.random() - 0.5) * abre]);
  }
  pts.push([x1, y1]);
  const traza = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); ctx.stroke(); };
  ctx.lineJoin = 'miter';
  ctx.strokeStyle = 'rgba(255,214,60,0.45)'; ctx.lineWidth = 2.6; traza();
  ctx.strokeStyle = RAYO_COL[Math.floor(Math.random() * RAYO_COL.length)]; ctx.lineWidth = 0.9; traza();
}
/** Rayos sueltos alrededor de una caja (w x h centrada en 0,0): salen del borde hacia afuera o la cruzan. */
function rayosCaja(w, h, n, cruza) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r0 = 0.35 + Math.random() * 0.2, r1 = 0.6 + Math.random() * 0.35;
    const ex = Math.cos(a), ey = Math.sin(a);
    if (cruza && Math.random() < 0.45) rayo((Math.random() - 0.5) * w, -h * 0.5, (Math.random() - 0.5) * w, h * 0.5, h * 0.35);
    else rayo(ex * w * r0, ey * h * r0, ex * w * r1, ey * h * r1, h * 0.25);
  }
}
export function drawRotuloSobrecarga(txt, x2, t, tamano) {
  if (!(t >= 0 && t <= ROTULO_T)) return;
  const tam = tamano || ROTULO_TAM;
  // (17/12, el autor: "MÁXIMA abajo, mas grande que la primera linea"): dos renglones centrados, MÁXIMA debajo a ROTULO_CONC_MAX
  const tam2 = ROTULO_CONC_MAX;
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
  const tiembla = 1.6 * (1 - v) + 0.4;
  const jx = (Math.random() - 0.5) * 2 * tiembla, jy = (Math.random() - 0.5) * 2 * tiembla;
  const y = Math.round(H * 0.3) + jy;
  const x1 = 0, xX = 0;   // los dos renglones centrados
  const sm = ctx.imageSmoothingEnabled;
  ctx.save();
  ctx.translate(Math.round(x + jx), y); ctx.transform(1, 0, -0.32 * v, 1, 0, 0);
  ctx.imageSmoothingEnabled = false;
  // EL BLUR DE COSTADO: copias tenues corridas a izquierda y derecha, que tiemblan — la energia que se escapa
  for (let k = 1; k <= 3; k++) {
    const d = k * (3 + Math.random() * 2.5);
    ctx.globalAlpha = 0.16 / k;
    for (const sg of [-1, 1]) {
      ctx.drawImage(c1, Math.round(x1 - c1.width / 2 + sg * d), Math.round(y1 - c1.height / 2));
      ctx.drawImage(c2, Math.round(xX - c2.width / 2 + sg * d * 1.3), Math.round(y2 - c2.height / 2));
    }
  }
  // MOMENTUM, FALLANDO: a veces se apaga, a veces se corta en franjas corridas (el glitch de la sobrecarga)
  const r = Math.random();
  ctx.globalAlpha = r < 0.12 ? 0.25 : r < 0.2 ? 0.6 : 1;
  if (r > 0.82) {
    const N = 5, fh = c1.height / N;
    for (let i = 0; i < N; i++) {
      const dx = (Math.random() - 0.5) * 6;
      ctx.drawImage(c1, 0, i * fh, c1.width, fh, Math.round(x1 - c1.width / 2 + dx), Math.round(y1 - c1.height / 2 + i * fh), c1.width, fh);
    }
  } else ctx.drawImage(c1, Math.round(x1 - c1.width / 2), Math.round(y1 - c1.height / 2));
  ctx.globalAlpha = 1;
  // EL X2, a pleno y con un pulso de escala
  const pulso = 1 + 0.06 * Math.sin(t * 40) + 0.04 * Math.random();
  ctx.save(); ctx.translate(xX, y2); ctx.scale(pulso, pulso);
  ctx.drawImage(c2, -Math.round(c2.width / 2), -Math.round(c2.height / 2));
  // …REPLETO DE RAYOS: por encima, cruzandolo y saliendo de el
  rayosCaja(c2.width * 0.8, c2.height * 0.8, 9, true);
  ctx.restore();
  // unos pocos rayos en MOMENTUM tambien
  ctx.save(); ctx.translate(x1, y1); rayosCaja(c1.width * 0.85, c1.height * 0.7, 2 + Math.floor(Math.random() * 2), false); ctx.restore();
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
// ZONA DE RADAR (17/12, el autor: "que aparezca como el RASANTE, pero en VERDE, con una letra de pantalla de
// radar"), al tamaño del RASANTE y revelada por la barra del escaneo (drawRotuloRadar). La letra: verde de FOSFORO de pantalla de tubo, con su halo y sus lineas de barrido. Tres looks en prueba
// (RADAR_LOOK); el autor elige uno y los otros se borran.
//   fosforo   la letra de carrera de RASANTE, con el degrade en verde de fosforo, halo y rayas de tubo
//   pantalla  letra de bloques (Unitblock), verde plano que titila, halo ancho y rayas de tubo
//   vector    letra fina (Thernaly) solo con el trazo, como el dibujo vectorial de una pantalla de radar
export const RADAR_LOOKS = ['fosforo', 'pantalla', 'vector'];
export let RADAR_LOOK = 'fosforo';
export function radarLook(l) { if (RADAR_LOOKS.includes(l)) RADAR_LOOK = l; return RADAR_LOOK; }
const FOSFORO = { claro: '#eaffe8', medio: '#7dff8a', fuerte: '#2fe85a', oscuro: '#0c7a2a', borde: '#021a08', halo: '#36ff6a' };
const CACHE_RADAR = new Map();
/** Las rayas del tubo: una fila de cada dos, mas oscura, SOLO donde hay letra (source-atop). */
function rayasTubo(g, w, h, a) {
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(0,20,6,' + a + ')';
  for (let y = 0; y < h; y += 2) g.fillRect(0, y, w, 1);
  g.restore();
}
function hornearRadar(txt, look, tam) {
  const fam = look === 'pantalla' ? 'Unitblock' : look === 'vector' ? 'Thernaly' : null;
  const font = fam ? uiFont(fam, tam, '') : rotuloFont(tam);
  const key = txt + '|' + look + '|' + font;
  let c = CACHE_RADAR.get(key);
  if (c) return c;
  c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = font;
  const HALO = look === 'pantalla' ? 7 : 5, pad = borde(tam) + HALO + 2;
  c.width = Math.ceil(g.measureText(txt).width) + pad * 2;
  c.height = Math.ceil(tam * 1.25) + pad * 2;
  g.font = font; g.textBaseline = 'middle'; g.textAlign = 'center'; g.lineJoin = 'round';
  const cx = c.width / 2, cy = c.height / 2, F = FOSFORO;
  if (look === 'vector') {
    // el trazo, dos veces: el halo ancho y borroso, y la linea fina y blanca-verde encima
    g.shadowColor = F.halo; g.shadowBlur = HALO;
    g.fillStyle = 'rgba(6,40,14,0.55)'; g.fillText(txt, cx, cy);
    g.lineWidth = 2; g.strokeStyle = F.fuerte; g.strokeText(txt, cx, cy);
    g.shadowBlur = 0; g.lineWidth = 1; g.strokeStyle = F.claro; g.strokeText(txt, cx, cy);
  } else {
    // el contorno oscuro (como el RASANTE) y el halo verde por fuera
    g.shadowColor = F.halo; g.shadowBlur = HALO;
    g.lineWidth = look === 'pantalla' ? Math.max(2, Math.round(tam * 0.14)) : borde(tam);
    g.strokeStyle = F.borde; g.strokeText(txt, cx, cy);
    g.shadowBlur = 0;
    if (look === 'pantalla') { g.fillStyle = F.medio; g.fillText(txt, cx, cy); }
    else {
      g.lineWidth = Math.max(1, Math.round(tam * 0.1)); g.strokeStyle = F.oscuro; g.strokeText(txt, cx, cy);
      const gr = g.createLinearGradient(0, cy - tam * 0.5, 0, cy + tam * 0.5);
      gr.addColorStop(0, F.claro); gr.addColorStop(0.42, F.medio); gr.addColorStop(0.58, F.fuerte); gr.addColorStop(1, F.oscuro);
      g.fillStyle = gr; g.fillText(txt, cx, cy);
    }
    rayasTubo(g, c.width, c.height, look === 'pantalla' ? 0.4 : 0.3);
  }
  CACHE_RADAR.set(key, c);
  return c;
}
/** EL RADAR TE PINTA (17/12, el autor: "que aparezca con la barra vertical… las letras aparecen cuando pasa la barra,
 *  como un barrido de radar pintandolas"). No vuela: queda donde se queda el RASANTE, al mismo tamaño, y se REVELA de
 *  izquierda a derecha al paso de la barra del escaneo (world.drawRadarEscaneo, que cruza la pantalla en `barre`
 *  segundos con el mismo reloj). Lo recien pintado brilla blanco y se asienta en el verde; quieta respira, y al final
 *  se apaga como el fosforo: titila y se va. `t` en segundos desde el cruce. */
export const RADAR_QUEDA = 1.3, RADAR_SALE = 0.45;
/** La MITAD que RASANTE (17/12, el autor: "la mitad de tamaño"). */
export const RADAR_TAM = ROTULO_TAM / 2;
export const radarTotal = barre => barre + RADAR_QUEDA + RADAR_SALE;
export function drawRotuloRadar(txt, t, barre, tamano, look) {
  const B = barre || 1.1;
  if (!(t >= 0 && t <= radarTotal(B))) return;
  const lk = look || RADAR_LOOK;
  // A LA MITAD DE RASANTE, y si la frase no entrara, baja hasta ocupar el 80 % del ancho
  let tam = tamano || RADAR_TAM, c = hornearRadar(txt, lk, tam);
  while (c.width > W * 0.8 && tam > 12) c = hornearRadar(txt, lk, --tam);
  const w = c.width, h = c.height, x0 = Math.round(W / 2 - w / 2), y0 = Math.round(H * 0.3 - h / 2);
  const xF = W * t / B;                              // el frente de la barra, en pantalla
  const ver = Math.max(0, Math.min(w, Math.round(xF - x0)));
  const sale = Math.max(0, (t - B - RADAR_QUEDA) / RADAR_SALE);
  if (ver <= 0) return;
  const sm = ctx.imageSmoothingEnabled;
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  // EL TUBO: 'pantalla' titila y a veces se corre un pixel; los otros apenas respiran. Al salir, se apaga titilando
  let a = lk === 'pantalla' ? (Math.random() < 0.07 ? 0.45 : 0.88 + 0.12 * Math.sin(t * 50)) : 0.93 + 0.07 * Math.sin(t * 37);
  const dx = lk === 'pantalla' && Math.random() > 0.94 ? (Math.random() > 0.5 ? 1 : -1) : 0;
  if (sale > 0) a *= (1 - sale) * (Math.random() < 0.25 * sale ? 0.3 : 1);
  ctx.globalAlpha = a;
  ctx.drawImage(c, 0, 0, ver, h, x0 + dx, y0, ver, h);
  // LO RECIEN PINTADO: los ultimos pixeles detras de la barra, encendidos (copia aditiva que se apaga hacia atras)
  if (ver < w || xF - x0 - w < 24) {
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const hasta = Math.min(w, xF - x0 - i * 6), desde = Math.max(0, hasta - 6);
      if (hasta <= desde) continue;
      ctx.globalAlpha = 0.85 * (1 - i / 4);
      ctx.drawImage(c, desde, 0, hasta - desde, h, x0 + desde, y0, hasta - desde, h);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // LA BARRA, sobre la palabra mientras la cruza (la del escaneo ya cruza la pantalla; esta es su punta encendida
  // a la altura de la letra, para que se lea que es ELLA la que escribe)
  if (xF < x0 + w + 4) {
    ctx.globalAlpha = 1; ctx.fillStyle = FOSFORO.claro; ctx.fillRect(Math.round(xF) - 1, y0 - 3, 2, h + 6);
    ctx.globalAlpha = 0.35; ctx.fillStyle = FOSFORO.halo; ctx.fillRect(Math.round(xF) - 4, y0 - 3, 3, h + 6);
  }
  ctx.globalAlpha = 1;
  ctx.imageSmoothingEnabled = sm;
  ctx.restore();
}

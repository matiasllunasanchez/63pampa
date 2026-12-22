// LA CABINA EN PRIMERA PERSONA (docs/sistemas/PLAN_PRIMERA_PERSONA.md, F2 — 14/10/2026).
//
// La imagen la hornea Blender desde el ojo del piloto con LA MISMA proyeccion del juego (tools/blender/
// hornear_cabinas.py): se dibuja tal cual, a pantalla completa y clavada — la cabina es el avion; lo que
// rola y cabecea es el mundo de atras. Al doble (960x540): el buffer del juego.
//
// Las ANCLAS (data/cabina_anclas.js) dicen donde cae cada reloj, cada ventana del tablero y el colimador: ahi dibuja
// render/hud.js sus relojes vivos y sus placas.
//
// Sin la imagen (todavia no cargo) no se dibuja cabina: se ve el mundo y el HUD, nada se rompe.
import { ctx, cv, W, H, HOR, SC, F } from './ctx.js';
import { inp } from '../core/input.js';
import { run } from '../core/run.js';
import { CABINA_CAPAS, CABINA_ANCLAS, cabinaDe, ponerCabina } from '../data/cabina_anclas.js';
import { cfg, plane } from '../core/state.js';
import { esNoche } from '../data/noche.js';
import { luzMetal } from './unaImagen.js';
import { theme } from './theme.js';

// UNA CABINA POR AVION (22/12, el autor: "que cada cabina de cada avion sea distinta"): se carga la del avion que se vuela, la
// primera vez que se pide. (rutas literales: tools/build_web.py las ve y las saca del build web)
const RUTAS = {
  sky: { base: '../assets/planes/cabina_sky.png', palanca: '../assets/planes/cabina_sky_palanca.png', acelerador: '../assets/planes/cabina_sky_acelerador.png',
    espejo_izq: '../assets/planes/cabina_sky_espejo_izq.png', espejo_der: '../assets/planes/cabina_sky_espejo_der.png' },
  dagger: { base: '../assets/planes/cabina_dagger.png', palanca: '../assets/planes/cabina_dagger_palanca.png', acelerador: '../assets/planes/cabina_dagger_acelerador.png',
    espejo_izq: '../assets/planes/cabina_dagger_espejo_izq.png', espejo_der: '../assets/planes/cabina_dagger_espejo_der.png' },
  supere: { base: '../assets/planes/cabina_supere.png', palanca: '../assets/planes/cabina_supere_palanca.png', acelerador: '../assets/planes/cabina_supere_acelerador.png',
    espejo_izq: '../assets/planes/cabina_supere_espejo_izq.png', espejo_der: '../assets/planes/cabina_supere_espejo_der.png' },
};
const JUEGOS = {};
let IMG = new Image(), puesta = null;
export function avionCabina(key) {
  const c = cabinaDe(key);
  if (c === puesta) return;
  puesta = c; ponerCabina(c);
  if (!JUEGOS[c]) { JUEGOS[c] = {}; for (const n in RUTAS[c]) { JUEGOS[c][n] = new Image(); JUEGOS[c][n].src = RUTAS[c][n]; } }
  const J = JUEGOS[c];
  IMG = J.base; CAPA.palanca = J.palanca; CAPA.acelerador = J.acelerador;
  for (const n of ['espejo_izq', 'espejo_der']) ESPEJO[n] = { img: J[n], cv: null };
}

// LA LUZ DE AFUERA ENTRA (22/12): el horneado es neutro y aca toma el color del cielo, con un filo claro en los cantos de
// arriba; de noche queda a oscuras y las luces rojas del tablero alumbran los relojes. Se calcula UNA vez por imagen y cielo,
// en un lienzo aparte (nunca se lee el canvas del juego).
const TENIDAS = new Map();
let enIslas = false;
const rgb = c => (c[0] === '#' ? [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)) : c.match(/\d+/g).map(Number));
const NARANJA = (o, i) => o[i + 3] > 100 && o[i] > 90 && o[i] - o[i + 2] > 45 && o[i] - o[i + 1] > 18;
function conLuz(im, base) {
  const noche = esNoche(cfg.sky) && !enIslas, id = [im.src, enIslas, cfg.sky, theme.sky.metal].join('|');
  if (TENIDAS.has(id)) return TENIDAS.get(id);
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.drawImage(im, 0, 0);
  const D = g.getImageData(0, 0, w, h), d = D.data, o = new Uint8ClampedArray(d);
  const filo = enIslas ? [196, 204, 212] : rgb(theme.sky.sunGlow), kf = noche ? 0.30 : 0.55;
  const k = noche ? [0.20, 0.25, 0.36] : rgb(luzMetal() || '#ffffff').map(v => 1.12 * v / 255);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (!o[i + 3]) continue;
    let q = i;
    if (base && NARANJA(o, i)) {   // el filito naranja que deja el horno en los cantos: toma el color del vecino mas oscuro
      let n = 0, min = 1e9, cand = i;
      for (let a = -2; a <= 2; a++) for (let e = -2; e <= 2; e++) {
        const X = x + a, Y = y + e, j = (Y * w + X) * 4;
        if (X < 0 || Y < 0 || X >= w || Y >= h) continue;
        if (NARANJA(o, j)) n++;
        else if (o[j + 3] > 200 && o[j] + o[j + 1] + o[j + 2] < min) { min = o[j] + o[j + 1] + o[j + 2]; cand = j; }
      }
      if (n < 12) q = cand;
    }
    const hondo = base ? 1 - 0.38 * Math.max(0, (y / h - 0.45) / 0.55) : 0.95;   // (mas oscuro hacia el piso)
    let arriba = 0;
    for (let n = 1; n <= 3 && !arriba; n++) if (y >= n && o[((y - n) * w + x) * 4 + 3] < 30) arriba = n;
    const a = kf * [0, 1, 0.5, 0.22][arriba];
    for (let n = 0; n < 3; n++) { const v = o[q + n] * k[n] * hondo; d[i + n] = v + (filo[n] - v) * a; }
  }
  g.putImageData(D, 0, 0);
  if (noche && base) {
    g.globalCompositeOperation = 'source-atop';
    for (const n in CABINA_ANCLAS) {
      const A = CABINA_ANCLAS[n];
      if (A.length !== 3 || A[2] < 7.4 || n === 'chancha' || n === 'radar') continue;
      const R = A[2] * 4.6, q = g.createRadialGradient(A[0] * 2, A[1] * 2 - 8, 2, A[0] * 2, A[1] * 2 - 8, R);
      q.addColorStop(0, 'rgba(255,120,80,0.34)'); q.addColorStop(1, 'rgba(255,90,50,0)');
      g.fillStyle = q; g.fillRect(A[0] * 2 - R, A[1] * 2 - 8 - R, R * 2, R * 2);
    }
  }
  if (TENIDAS.size > 24) TENIDAS.clear();
  TENIDAS.set(id, c);
  return c;
}
// EL VIDRIO: dos bandas apenas claras que se corren con el alabeo, y el tinte verdoso de la mira
let bandas = null;
function drawVidrio() {
  if (!bandas) {
    bandas = document.createElement('canvas'); bandas.width = 200; bandas.height = 270;
    const g = bandas.getContext('2d');
    for (const [x, an, a] of [[40, 34, 0.10], [92, 12, 0.07]]) {
      const q = g.createLinearGradient(x, 0, x + an, 0);
      q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(0.5, `rgba(255,255,255,${a})`); q.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = q; g.fillRect(x, 0, an, 270);
    }
  }
  ctx.save();
  if (esNoche(cfg.sky)) ctx.globalAlpha *= 0.45;
  ctx.beginPath(); ctx.rect(140, 0, 200, 125); ctx.clip();
  ctx.translate(250 + (plane.bank || 0) * 40, -30); ctx.rotate(0.5); ctx.drawImage(bandas, -100, 0);
  ctx.restore();
  const ancho = CABINA_ANCLAS.radar && puesta === 'supere' ? 50 : 26;
  ctx.fillStyle = 'rgba(150,215,190,0.07)'; ctx.fillRect(W / 2 - ancho / 2, ancho > 26 ? 78 : 83, ancho, 62);
}
const lista = () => IMG.complete && IMG.naturalWidth > 0;

// LAS MANOS SE MUEVEN CON EL MANDO (el autor, 15/10): la palanca con la derecha —una sola pose que GIRA sobre su pie, de
// corrido (22/12; antes saltaba entre 3x3)— y el acelerador con la izquierda (freno / normal / turbo), horneados aparte
// (tools/blender/armar_cabinas.py). Sale de lo que el jugador APRIETA, no del avion: es su mano.
const CAPA = {};
const PIE = { x: 240, y: 424, giro: 0.15, cabeceo: 5, vel: 11 }, baston = { l: 0, c: 0, t: 0 };
function drawCapa(n, col) {
  const im = CAPA[n], c = CABINA_CAPAS[n];
  if (!(im && im.complete && im.naturalWidth && c)) return;
  ctx.drawImage(conLuz(im), col * c.fw, 0, c.fw, c.fh, c.x, c.y, c.w, c.h);
}

// LOS RELOJES DE RELLENO ANDAN (20/11, el autor: "las agujas que no tienen indicador y son solo relleno hay que
// ponerlas que se muevan, tiemblen y cada tanto bajen o suban, alguna mas fija y mas lenta y otra mas rapida"): el
// horno los deja sin aguja (hornear_cabina.py `DECO`) y aca cada uno tiene su caracter —donde descansa, cuanto tiembla,
// cada cuanto se va a otro valor y que tan rapido llega—. El 3ro es el hueco del reloj de TEMPERATURA (render/hud.js
// ANCLA_TEMP): ese no lleva aguja de relleno.
const AGUJA_C = '#d9d8cc';
const CARACTER = [
  { base: 0.20, tiembla: 0.020, cada: [3, 6], salto: 0.18, vel: 3.0 },     // el chico de la izquierda: nervioso
  { base: 0.70, tiembla: 0.015, cada: [4, 8], salto: 0.12, vel: 2.2 },
  null,                                                                     // (el de la temperatura)
  { base: 0.55, tiembla: 0.004, cada: [12, 20], salto: 0.06, vel: 0.4 },    // casi fijo y lento (la presion)
  { base: 0.35, tiembla: 0.010, cada: [6, 11], salto: 0.10, vel: 1.0 },
  { base: 0.82, tiembla: 0.030, cada: [2, 4], salto: 0.22, vel: 4.5 },      // el rapido (las RPM)
  { base: 0.12, tiembla: 0.006, cada: [9, 15], salto: 0.08, vel: 0.7 },
  { base: 0.62, tiembla: 0.012, cada: [5, 9], salto: 0.15, vel: 1.6 },
  { base: 0.40, tiembla: 0.003, cada: [15, 25], salto: 0.05, vel: 0.3 },    // el mas quieto
];
const AGUJAS = CARACTER.map(c => (c ? { v: c.base, meta: c.base, prox: c.cada[0] * Math.random() } : null));
let agujasT = null;
function drawAgujas() {
  const D = CABINA_ANCLAS.deco || [];
  const ahora = performance.now() / 1000, dt = agujasT === null ? 0 : Math.min(0.1, ahora - agujasT);
  agujasT = ahora;
  for (let i = 0; i < D.length; i++) {
    const c = CARACTER[i % CARACTER.length], a = AGUJAS[i % AGUJAS.length];
    if (!c || !a) continue;
    a.prox -= dt;
    if (a.prox <= 0) {   // cada tanto se va a otro valor (sube o baja) y despues vuelve cerca de su lugar
      a.prox = c.cada[0] + Math.random() * (c.cada[1] - c.cada[0]);
      a.meta = Math.max(0.03, Math.min(0.97, c.base + (Math.random() * 2 - 1) * c.salto));
    }
    a.v += (a.meta - a.v) * Math.min(1, dt * c.vel);
    const f = a.v + (Math.sin(ahora * 23 + i * 7) * 0.6 + Math.sin(ahora * 37 + i * 3) * 0.4) * c.tiembla;
    // la escala va de abajo a la izquierda (0) a abajo a la derecha (1), por arriba, como un reloj de verdad
    const ang = Math.PI * 0.75 + f * Math.PI * 1.5;
    const [x, y, r] = D[i], L = r * 0.78;
    ctx.strokeStyle = AGUJA_C; ctx.lineWidth = Math.max(0.8, r * 0.1); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - Math.cos(ang) * r * 0.18, y - Math.sin(ang) * r * 0.18); ctx.lineTo(x + Math.cos(ang) * L, y + Math.sin(ang) * L); ctx.stroke();
    ctx.fillStyle = '#2b3033'; ctx.beginPath(); ctx.arc(x, y, Math.max(0.8, r * 0.14), 0, Math.PI * 2); ctx.fill();
  }
  ctx.lineCap = 'butt';
}

// LOS ESPEJOS REFLEJAN (21/11, el autor: "deben reflejar lo de atras, se puede?"). No hay una camara para atras —el
// pasillo dibuja solo hacia adelante—, asi que el reflejo sale del MUNDO YA DIBUJADO: antes de poner la cabina encima
// se copia una franja vertical de ese lado, con el horizonte a la altura donde el espejo lo tiene, y se dibuja
// DADA VUELTA, un poco oscurecida (es un vidrio) y recortada con la forma del vidrio (assets/planes/cabina_espejo_*,
// horneada con la cabina). Asi el espejo cambia con el cielo, el horizonte que rola, el clima y la tierra o el mar.
const ESPEJO = {};   // (los llena avionCabina)
const ESPEJO_HOR = 0.58;   // a que altura del vidrio cae el horizonte (el mar abajo, como el horneado)
const ESPEJO_ZOOM = 1.9;   // cuanto mundo entra: la franja que se copia es este tanto mas grande que el vidrio
function copiarEspejos(atras, contactos) {
  for (const n in ESPEJO) {
    const E = ESPEJO[n], c = CABINA_CAPAS[n];
    if (!c || !(E.img.complete && E.img.naturalWidth)) { E.listo = false; continue; }
    if (!E.cv) { E.cv = document.createElement('canvas'); E.cv.width = c.fw; E.cv.height = c.fh; E.cx = E.cv.getContext('2d'); }
    const x = E.cx, tw = E.cv.width, th = E.cv.height;
    if (atras) {
      // EN LAS ISLAS, LA CAMARA DE ATRAS (systems/three-arena.js `espejo`): ya viene dada vuelta; a cada espejo su mitad
      const izq = n === 'espejo_izq', hw = atras.width / 2;
      x.save(); x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = false;
      x.drawImage(atras, izq ? 0 : hw, 0, hw, atras.height, 0, 0, tw, th);
      x.restore();
      vidrio(E, x, tw, th);
      continue;
    }
    // la franja del mundo: del lado del espejo, mas hacia afuera (lo que queda atras y al costado)
    const sw = c.w * ESPEJO_ZOOM, sh = c.h * ESPEJO_ZOOM;
    const sx = c.x + c.w / 2 - sw / 2 + (c.x < W / 2 ? -sw * 0.6 : sw * 0.6), sy = HOR - sh * ESPEJO_HOR;
    x.save();
    x.globalCompositeOperation = 'copy'; x.imageSmoothingEnabled = false;
    x.setTransform(-1, 0, 0, 1, tw, 0);                          // dado vuelta: es un espejo
    x.drawImage(cv, Math.max(0, sx * SC), Math.max(0, sy * SC), sw * SC, sh * SC, 0, 0, tw, th);
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.restore();
    // LO QUE VIENE DE ATRAS EN EL PASILLO (los Harriers en tu cola, los misiles): no hay escena para atras, asi que
    // cada uno se pone a mano con su direccion — `contactos` = [{ l, up, d, tipo }] en metros (d = cuanto atras)
    for (const k of contactos || []) contacto(x, tw, th, k, n === 'espejo_izq');
    vidrio(E, x, tw, th);
  }
}
/** Un contacto de atras en el espejo `izq`/der. EL PASILLO ESTA COMPRIMIDO (el Harrier de la cola anda a ~6 m detras y
 *  25 m al costado): un cono de espejo de verdad no lo agarraria nunca. Asi que cada espejo cubre una FRANJA DE
 *  COSTADO —el izquierdo lo que viene por la izquierda, el derecho por la derecha, los dos lo de atras al medio— y
 *  el tamaño crece cuanto mas cerca esta. */
const ESP_LADO = 14, ESP_ANCHO = 30;   // m: el centro de la franja de cada espejo y cuanto cubre
function contacto(x, tw, th, k, izq) {
  if (!(k.d > 0.5)) return;
  const rel = (k.l - (izq ? -ESP_LADO : ESP_LADO)) / ESP_ANCHO;
  const px0 = tw / 2 + rel * tw, py0 = th * ESPEJO_HOR - (k.up / ESP_ANCHO) * tw;
  if (px0 < -8 || px0 > tw + 8 || py0 < -8 || py0 > th + 8) return;
  const L = Math.min(tw * 0.7, Math.max(3, tw * (k.tipo === 'misil' ? 3 : 9) / (k.d + 10)));
  x.save(); x.translate(px0, py0); x.rotate(-(k.bank || 0));
  if (k.tipo === 'misil') {
    // de frente: la punta clara y el humo que se abre atras de el (para arriba en el espejo no: se queda chico)
    x.fillStyle = '#e9e4d6'; x.fillRect(-L * 0.25, -L * 0.25, Math.max(1, L * 0.5), Math.max(1, L * 0.5));
    x.fillStyle = 'rgba(255,170,90,0.85)'; x.fillRect(-L * 0.12, -L * 0.12, Math.max(1, L * 0.24), Math.max(1, L * 0.24));
  } else {
    // el Harrier DE FRENTE: las alas, el fuselaje y la deriva, oscuros contra el cielo
    x.fillStyle = '#23292e';
    x.fillRect(-L / 2, -Math.max(1, L * 0.05), L, Math.max(1, L * 0.11));
    x.fillRect(-Math.max(1, L * 0.09), -Math.max(1, L * 0.12), Math.max(2, L * 0.18), Math.max(2, L * 0.22));
    x.fillRect(-Math.max(0.5, L * 0.03), -Math.max(1.5, L * 0.32), Math.max(1, L * 0.06), Math.max(1.5, L * 0.22));
  }
  x.restore();
}
function vidrio(E, x, tw, th) {
    x.save();
    // el VIDRIO: un poco mas oscuro y frio, y un brillo en diagonal
    x.fillStyle = 'rgba(18,28,38,0.22)'; x.fillRect(0, 0, tw, th);
    const g = x.createLinearGradient(0, 0, tw, th * 0.5);
    g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.45, 'rgba(255,255,255,0.10)'); g.addColorStop(0.6, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, tw, th);
    // la FORMA del vidrio
    x.globalCompositeOperation = 'destination-in';
    x.drawImage(E.img, 0, 0, tw, th);
    x.restore();
    E.listo = true;
}
function drawEspejos() {
  for (const n in ESPEJO) {
    const E = ESPEJO[n], c = CABINA_CAPAS[n];
    if (E.listo && E.cv) ctx.drawImage(E.cv, c.x, c.y, c.w, c.h);
  }
}

/** `key` = el avion que se vuela; `atras` = el cuadro de la camara de atras (las islas) o null; `contactos` = lo que viene de atras en el pasillo. */
export function drawCabina(atras = null, contactos = null, key = null) {
  avionCabina(key);
  if (!lista()) return;
  const s = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  copiarEspejos(atras, contactos);   // (ANTES de la cabina: lo que se copia es el mundo)
  enIslas = !!atras;
  drawVidrio();
  ctx.drawImage(conLuz(IMG, true), 0, 0, W, H);
  drawEspejos();
  drawAgujas();
  drawManos();
  ctx.imageSmoothingEnabled = s;
}

/** LAS MANOS, otra vez ENCIMA de los relojes vivos (21/11, el autor: "el indicador deberia estar por detras de la
 *  mano"): render/hud.js dibuja los relojes del tablero despues de la cabina y la palanca quedaba tapada por el de
 *  abajo al medio. El HUD llama a esto al terminar el tablero. */
export function drawManos() {
  if (!lista()) return;
  const s = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  const tope = v => Math.max(-1, Math.min(1, v)), t = performance.now(), k = Math.min(1, Math.min(0.1, (t - baston.t) / 1000) * PIE.vel);
  baston.t = t;
  baston.l += (tope((inp.r - inp.l) + (inp.rollAx || 0)) - baston.l) * k;
  baston.c += (tope(inp.u - inp.d) - baston.c) * k;           // + trepar = palanca atras
  drawCapa('acelerador', inp.brake ? 0 : (inp.turbo || run.boost) ? 2 : 1);
  ctx.save();
  ctx.translate(PIE.x, PIE.y + baston.c * PIE.cabeceo); ctx.rotate(baston.l * PIE.giro); ctx.translate(-PIE.x, -PIE.y);
  drawCapa('palanca', 0);
  ctx.restore();
  ctx.imageSmoothingEnabled = s;
}

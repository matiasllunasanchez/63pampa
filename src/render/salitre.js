// LA SAL EN EL PARABRISAS, DIBUJADA (17/11/2026, el autor; el estado en systems/salitre.js, las perillas en
// SALITRE de data/tuning.js). Una costra blanca y aspera —salitre cristalizado— con manchas marrones y verdosas
// (el plancton y las algas quemados contra el vidrio) que avanza DE LOS BORDES AL CENTRO a medida que sube
// `run.sal`. Va sobre el mundo y debajo del HUD; en primera persona, sobre el vidrio y debajo de la cabina.
//
// COMO SE ARMA: cada pixel tiene su UMBRAL (cuanta sal hace falta para taparlo): bajo en los bordes, alto en el
// centro, con ruido para que el frente no sea un ovalo. La capa se recalcula entera solo cuando la sal cambia de
// escalon (NIV escalones: la sal sube en minutos, no en cuadros), asi que cada cuadro es un drawImage.
import { ctx, W, H } from './ctx.js';
import { SALITRE } from '../data/tuning.js';

const NIV = 64;
let lienzo = null, g = null, img = null, umbral = null, base = null, grano = null, nivelHecho = -1;

// ruido de valor, determinista (la costra es siempre la misma: es ESE vidrio)
const hash = (x, y) => { let h = (x * 374761393 + y * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y, esc, sem) {
  const fx = x / esc, fy = y / esc, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash(x0 + sem, y0), b = hash(x0 + 1 + sem, y0), c = hash(x0 + sem, y0 + 1), d = hash(x0 + 1 + sem, y0 + 1);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

function armar() {
  lienzo = document.createElement('canvas'); lienzo.width = W; lienzo.height = H;
  g = lienzo.getContext('2d'); img = g.createImageData(W, H);
  umbral = new Float32Array(W * H); base = new Uint8ClampedArray(W * H * 3); grano = new Float32Array(W * H);
  const cy = H * 0.46;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const nx = (x - W / 2) / (W / 2), ny = (y - cy) / (y < cy ? cy : H - cy);
    const r = Math.min(1.2, Math.sqrt(nx * nx * 0.8 + ny * ny) / 1.18);     // 0 al centro … ~1 en las esquinas
    const n1 = ruido(x, y, 46, 11) * 0.65 + ruido(x, y, 17, 23) * 0.35, n2 = ruido(x, y, 5, 37);
    umbral[i] = (1 - r) + (n1 - 0.5) * 2 * SALITRE.RUIDO + (n2 - 0.5) * 0.05;
    // el COLOR: sal blanca con grano, manchas marrones o verdosas donde el ruido grande lo dice, y cristales
    const gr = ruido(x, y, 2, 51), mancha = ruido(x, y, 28, 67), tono = ruido(x, y, 60, 79), h = hash(x * 7 + 3, y * 13 + 5);
    let R = 206 + gr * 30, G = 202 + gr * 28, B = 188 + gr * 24;
    if (mancha > 0.58) {
      const k = Math.min(1, (mancha - 0.58) * 3.2) * 0.55;
      const [mr, mg, mb] = tono > 0.5 ? [132, 116, 82] : [112, 124, 88];   // marron (plancton) o verdoso (algas)
      R += (mr - R) * k; G += (mg - G) * k; B += (mb - B) * k;
    }
    if (h < 0.035) { R = 246; G = 246; B = 240; }                            // un cristal que agarra la luz
    base[i * 3] = R; base[i * 3 + 1] = G; base[i * 3 + 2] = B;
    grano[i] = 0.78 + 0.22 * gr;
  }
}

function pintar(nivel) {
  const sal = nivel / NIV, S = SALITRE;
  // la sal llena tapa hasta el centro (algun hueco del ruido puede quedar: el ultimo pedacito de vista)
  const s = sal * 1.18 - 0.06, op = S.OPACO[0] + (S.OPACO[1] - S.OPACO[0]) * sal, d = img.data;
  for (let i = 0; i < W * H; i++) {
    const a = Math.max(0, Math.min(1, (s - umbral[i]) / S.BORDE));
    d[i * 4] = base[i * 3]; d[i * 4 + 1] = base[i * 3 + 1]; d[i * 4 + 2] = base[i * 3 + 2];
    // en el frente que avanza la sal va en cristales sueltos, no en un degradado
    const frente = a < 1 && a > 0 ? (grano[i] > 0.9 ? 1 : 0.45) : 1;
    d[i * 4 + 3] = 255 * a * op * grano[i] * frente;
  }
  g.putImageData(img, 0, 0);
  nivelHecho = nivel;
}

/** La costra, con `sal` 0..1 (run.sal). */
export function drawSalitre(sal) {
  if (!(sal > 0.004)) return;
  if (!lienzo) armar();
  const nivel = Math.max(1, Math.round(Math.min(sal, SALITRE.TAPA) * NIV));   // (5/12: nunca mas del 80 % de la pantalla — SALITRE.TAPA)
  if (nivel !== nivelHecho) pintar(nivel);
  const sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(lienzo, 0, 0, W, H);
  ctx.imageSmoothingEnabled = sm;
}

// EL AGUA EN EL VIDRIO (19/11 el lavado; 16/12 rehecho dos veces, el autor: las rayitas que salian del centro eran
// "un protector de pantalla de Windows 95"; de las maquetas eligio la LAMINA "mucho menos violenta": el CENTRO LIMPIO,
// empañado solo en los bordes con algun toque que sube desde ABAJO, y nunca molestar al juego; las gotas, no redondas:
// ovaladas con COLA, la cola para atras del camino que hacen).
//   · LA LAMINA: el vidrio mojado en los bordes —el fondo borroso y aclarado— con una mascara fija (centro limpio,
//     bordes empañados, lenguas desde abajo). El borroso sale de achicar el lienzo a 1/4 y volverlo a estirar: sin blur
//     de filtro y sin leer pixeles (drawImage de lienzo a lienzo, todo en la placa).
//   · LAS GOTAS: pocas, grandes y lentas, nunca en el centro. Cada una refracta el fondo (lo que hay atras, dado vuelta),
//     con borde oscuro y brillo. SIN SILICONAR se pegan, crecen y cuando pesan corren para los costados y arriba, con la
//     cola cada vez mas larga; CON EL SILICONADO son perlas chicas en los bordes que se sueltan enseguida y salen volando.
// ES DECORADO (16/12, el autor): solo muestra que vas pegado al agua. No se limpia y volar bajo es el juego, asi que no
// castiga: liviana, solo en los bordes, el centro siempre limpio (la sal, systems/salitre.js, es aparte).
// Cuanta agua: `run.mojaK` (el rocio de volar bajo), `run.nubeK` (la nube) y `k` (el lavado de la sal); reloj de pared.
import { run } from '../core/run.js';
import { cv, SC, PZ } from './ctx.js';
import { obstacles } from '../core/world.js';
import { plane, S } from '../core/state.js';
import { OLA_H, OLA_WZ, OLA_WZ_VAR } from '../data/tuning.js';
// EL BULTO DE UNA OLA, la misma cuenta que systems/rasCorrida.js `bump` (render no importa systems: copiada con las mismas
// perillas de data/tuning.js; si cambia alla, cambia aca)
function olaBulto(it, x, dz) {
  const wz = it.wz || OLA_WZ * (1 + (it.h / OLA_H[it.kind] - 1) * OLA_WZ_VAR);
  const gz = Math.exp(-(dz * dz) / (2 * wz * wz)), wx = x - (it.x || 0);
  let px = 1;
  if (it.hw) px = Math.exp(-(wx * wx) / (2 * it.hw * it.hw));
  if (it.gapW) px *= 1 - Math.exp(-((wx - it.gapX) ** 2) / (2 * it.gapW * it.gapW));
  return it.h * gz * px;
}
const AGUA = {
  CX: 0.5, CY: 0.62,              // el punto de frente del vidrio: de ahi se aleja el agua
  SUBE: 0.55,                     // cuanto tira para arriba el aire
  LIMPIO: [0.40, 0.38, 0.44],     // el ovalo del centro que nunca se moja: radio x, radio y (fraccion de W/H), centro y
  LAMINA: 0.6,                    // alfa de la lamina a pleno (16/12: es DECORADO —solo dice que vas cerca del agua—, nunca tapa)
  GOTAS: 30,                      // tope de gotas
  pega:  { nacen: 5, r: [1.0, 2.4], crece: 0.5, suelta: 2.0, acel: 26, vmax: 70, cola: 0.22 },
  // EL LAVADO (16/12, el autor: "cuando entras a la nube y el agua limpia el salitre, MUCHA mas agua unos segundos"):
  // chorros que ya nacen corriendo, mas grandes, y la lamina a pleno con el ovalo limpio mas chico
  lava:  { nacen: 45, r: [1.6, 3.2], crece: 0, suelta: 0.05, acel: 60, vmax: 110, cola: 0.35 },
  LAVA_LIMPIO: 0.62, LAVA_LAMINA: 1.0,
  // A FONDO Y A RAS (17/12, el autor via DEMO: "muy rapido o con turbo, a 5 m o menos, el agua del vidrio se DUPLICA: el
  // doble de rapido y el doble de cantidad, y se cierra un poco hacia el centro"): `furia` 0..1, con rampa (SUBE/BAJA por s).
  // RAPIDA: la parte de las gotas que corre al doble (el resto, como siempre). LIMPIO: el ovalo limpio, a esa fraccion.
  // Sigue siendo decorado: el ovalo achicado no llega al avion ni a la mira
  FURIA: { ALT: [5, 7], VEL: [1.15, 1.4], SUBE: 2.2, BAJA: 1.2, RAPIDA: 0.7, LIMPIO: 0.82 },
  // LOS SALPICONES DE OLA (16/12, el autor: "al pasar cerca de una ola, salpicones grandes, cortos, del lado de la ola")
  SALPICON: { DUR: 0.8, CERCA: 2.6, GOTAS: 9 },
  perla: { nacen: 18, r: [0.8, 1.5], crece: 0, suelta: 0.15, acel: 420, vmax: 240, cola: 0.05 },
};
const gotas = [];
let lavaUlt = 0, chico = null, mascara = null, lamina = null, mascaraLava = null, mascaraFuria = null, splC = null, furia = 0;
const dentroLimpio = (x, y, e = 1) => {
  const L = AGUA.LIMPIO, nx = (x - W / 2) / (W * L[0] * e), ny = (y - H * L[2]) / (H * L[1] * e);
  return nx * nx + ny * ny < 1;
};
// LA MASCARA de la lamina (una vez): 0 en el centro, sube hacia los bordes con ruido, y lenguas que suben desde abajo
function armarMascara() {
  mascara = hacerMascara(1); mascaraLava = hacerMascara(AGUA.LAVA_LIMPIO); mascaraFuria = hacerMascara(AGUA.FURIA.LIMPIO);
  const mw = mascara.width, mh = mascara.height;
  chico = document.createElement('canvas'); chico.width = mw; chico.height = mh;
  lamina = document.createElement('canvas'); lamina.width = mw; lamina.height = mh;
  splC = document.createElement('canvas'); splC.width = mw; splC.height = mh;
}
// (`e` achica el ovalo limpio: el lavado usa una mascara con el centro mas chico)
function hacerMascara(e) {
  const mw = W / 4 | 0, mh = H / 4 | 0;
  const cnv = document.createElement('canvas'); cnv.width = mw; cnv.height = mh;
  const m = cnv.getContext('2d'), im = m.createImageData(mw, mh), d = im.data, L = AGUA.LIMPIO.map((v, i) => i < 2 ? v * e : v);
  for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
    const X = x * 4, Y = y * 4, nx = (X - W / 2) / (W * L[0]), ny = (Y - H * L[2]) / (H * L[1]);
    const r = Math.sqrt(nx * nx + ny * ny), n = ruido(X, Y, 22, 91) * 0.7 + ruido(X, Y, 8, 97) * 0.3;
    // los toques de abajo: lenguas que se meten un poco mas hacia el centro, solo en la mitad de abajo
    const lengua = ny > 0.3 ? Math.max(0, ruido(X, 0, 26, 103) - 0.55) * 2.4 * Math.min(1, (ny - 0.3) * 2) : 0;
    let a = Math.max(0, Math.min(1, (r - 1.0 + lengua * 0.45) / 0.55 + (n - 0.5) * 0.7));
    a = a * a * (3 - 2 * a);
    d[(y * mw + x) * 4 + 3] = 255 * a;
  }
  m.putImageData(im, 0, 0);
  return cnv;
}
function drawLamina(a, t, lava = 0) {
  if (!mascara) armarMascara();
  const c = chico.getContext('2d'), l = lamina.getContext('2d'), mw = chico.width, mh = chico.height;
  // el fondo, chiquito (asi sale borroso) y un poco corrido para arriba: el agua dobla la luz
  c.imageSmoothingEnabled = true; c.globalCompositeOperation = 'copy'; c.drawImage(cv, 0, -3 * SC * 4 / 4, cv.width, cv.height, 0, 0, mw, mh);
  l.globalCompositeOperation = 'copy'; l.drawImage(mascara, 0, 0);
  if (lava > 0.01) { l.globalCompositeOperation = 'source-over'; l.globalAlpha = Math.min(1, lava); l.drawImage(mascaraLava, 0, 0); l.globalAlpha = 1; }
  if (furia > 0.01) { l.globalCompositeOperation = 'source-over'; l.globalAlpha = furia; l.drawImage(mascaraFuria, 0, 0); l.globalAlpha = 1; }
  l.globalCompositeOperation = 'source-in'; l.drawImage(chico, 0, 0);
  // un aclarado frio encima (el agua blanquea lo que hay atras)
  l.globalCompositeOperation = 'source-atop'; l.fillStyle = 'rgba(200,222,230,0.28)'; l.fillRect(0, 0, mw, mh);
  if (!(a > 0.01)) return;
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true;
  ctx.globalAlpha = a * (AGUA.LAMINA + (AGUA.LAVA_LAMINA - AGUA.LAMINA) * Math.min(1, lava)) * (0.92 + 0.08 * Math.sin(t * 0.9));
  // dos pasadas apenas corridas: el borde de la lamina tiembla con el aire en vez de ser una mancha quieta
  ctx.drawImage(lamina, -2, -1, W + 4, H + 2);
  ctx.globalAlpha *= 0.5; ctx.drawImage(lamina, -6 + Math.sin(t * 1.3) * 2, -4, W + 12, H + 6);

  ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
// LA GOTA: cabeza ovalada y cola que se afina, apuntando para atras del camino (ang = hacia donde va)
function formaGota(r, L) {
  ctx.beginPath(); ctx.moveTo(0, -r);
  ctx.ellipse(0, 0, r * 1.12, r, 0, -Math.PI / 2, Math.PI / 2);
  ctx.quadraticCurveTo(-L * 0.35, r * 0.75, -L - r, 0);
  ctx.quadraticCurveTo(-L * 0.35, -r * 0.75, 0, -r);
  ctx.closePath();
}
function gota(g) {
  const r = g.r, L = r * 0.6 + g.cola, k = g.a;
  if (k < 0.02) return;
  ctx.save(); ctx.translate(g.x, g.y); ctx.rotate(g.ang);
  formaGota(r, L);
  ctx.save(); ctx.clip();
  // la refraccion: lo que hay alrededor, dado vuelta y achicado adentro de la gota
  const R = r * 4.5;
  ctx.rotate(-g.ang); ctx.scale(-1, -1); ctx.globalAlpha = 0.9 * k;
  ctx.drawImage(cv, (g.x - R) * SC, (g.y - R) * SC, R * 2 * SC, R * 2 * SC, -r * 1.3, -r * 1.3, r * 2.6, r * 2.6);
  ctx.restore();
  // el borde oscuro y el brillo de abajo (la luz que junta la gota)
  ctx.globalAlpha = 0.3 * k; ctx.strokeStyle = '#0b1e28'; ctx.lineWidth = Math.max(0.4, r * 0.25); ctx.stroke();
  ctx.globalAlpha = 0.3 * k; ctx.fillStyle = '#dcefff';
  ctx.beginPath(); ctx.ellipse(r * 0.15, r * 0.45, r * 0.55, r * 0.25, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // el brillo de arriba, sin girar: la luz viene de arriba
  ctx.globalAlpha = 0.9 * k; ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(g.x - r * 0.3, g.y - r * 0.4, Math.max(0.45, r * 0.28), 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
}
function nace(tipo, e = 1) {
  const A = AGUA[tipo];
  for (let n = 0; n < 12; n++) {
    let x, y;
    if (tipo === 'perla') { const a = Math.random() * Math.PI * 2, rr = 1.05 + Math.random() * 0.5; x = W / 2 + Math.cos(a) * rr * W * AGUA.LIMPIO[0]; y = H * AGUA.LIMPIO[2] + Math.sin(a) * rr * H * AGUA.LIMPIO[1]; }
    else { x = Math.random() * W; y = Math.random() * H * 0.82; }
    if (x < 2 || x > W - 2 || y < 2 || y > H * 0.82 || dentroLimpio(x, y, e)) continue;
    const r = A.r[0] + Math.random() * (A.r[1] - A.r[0]);
    return mk(tipo, x, y, r, A);
  }
  return null;
}
function mk(tipo, x, y, r, A) {
  { return { tipo, x, y, r, rMax: r * (1.6 + Math.random() * 0.8), t: 0, suelta: A.suelta * (0.5 + Math.random()), v: 0, cola: 0, ang: 0, a: 0, vida: 0,
    rapida: Math.random() < AGUA.FURIA.RAPIDA };   // (17/12: si corre al doble con la furia)
  }
}
// EL SALPICON: una mancha de agua que pega y se escurre (el fondo borroso y aclarado, recortado en una forma de chorros)
// con gotas gordas que salen corriendo, y en menos de un segundo no queda nada
const salpicones = [];
let olaVista = null;
function salpicar(lado) {
  const x = W * (lado < 0 ? 0.06 + Math.random() * 0.22 : 0.72 + Math.random() * 0.22), y = H * (0.3 + Math.random() * 0.42);
  const sp = { x, y, t: 0, lado, r: 26 + Math.random() * 20, sem: Math.random() * 100 };
  salpicones.push(sp);
  for (let i = 0; i < AGUA.SALPICON.GOTAS; i++) {
    const a = Math.random() * Math.PI * 2, d = Math.random() * sp.r * 0.8;
    const g = mk('lava', x + Math.cos(a) * d * 1.4, y + Math.sin(a) * d * 0.7, 1.8 + Math.random() * 2.4, AGUA.lava);
    g.v = 30 + Math.random() * 60; g.t = 1; gotas.push(g);
  }
}
// (todos los salpicones juntos en una capa chica: manchas difusas -> el fondo borroso adentro -> aclarado)
function drawSalpicones(dt) {
  if (!salpicones.length || !splC) return;
  const c = splC.getContext('2d'), q = splC.width / W;
  c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, splC.width, splC.height);
  for (let i = salpicones.length - 1; i >= 0; i--) {
    const sp = salpicones[i]; sp.t += dt;
    const f = sp.t / AGUA.SALPICON.DUR;
    if (f >= 1) { salpicones.splice(i, 1); continue; }
    const a = (f < 0.1 ? f / 0.1 : 1 - (f - 0.1) / 0.9) ** 1.4, esc = 0.8 + f * 0.45;
    for (let k = 0; k < 6; k++) {   // manchas estiradas hacia afuera y abajo: el agua que pego y se escurre
      const h = Math.sin(sp.sem + k * 12.9898) * 43758.5453, u = h - Math.floor(h), ang = (k / 6) * Math.PI * 2 + u;
      const r = sp.r * esc * (0.4 + u * 0.4) * q, cx = (sp.x + Math.cos(ang) * sp.r * 0.5 * esc + sp.lado * f * 12) * q, cy = (sp.y + Math.sin(ang) * sp.r * 0.3 * esc + f * 10) * q;
      c.save(); c.translate(cx, cy); c.scale(1.6, 0.75);
      const rg = c.createRadialGradient(0, 0, 0, 0, 0, r);
      rg.addColorStop(0, `rgba(255,255,255,${a})`); rg.addColorStop(0.55, `rgba(255,255,255,${a * 0.7})`); rg.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = rg; c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.fill(); c.restore();
    }
  }
  c.globalCompositeOperation = 'source-in'; c.drawImage(chico, 0, -1);
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = 'rgba(215,236,245,0.4)'; c.fillRect(0, 0, splC.width, splC.height);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.globalAlpha = 0.95;
  ctx.drawImage(splC, 0, 0, W, H); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
// ¿Hay una ola pasando al lado, cerca del avion? De que lado (o los dos, si es una marejada entera). Solo mira: el
// juego ya calcula el roce (systems/rasCorrida.js); aca se usa el mismo bulto para saber DONDE salpica
function olaAlLado() {
  for (const o of obstacles) {
    if (o.type !== 'ola' || o.salpico) continue;
    // (la cresta pasa por el avion entre dos cuadros: se mira el cruce, no solo la ventana de ±2 m)
    const dz0 = o.salpDz, dzA = o.z - PZ; o.salpDz = dzA;
    if (!(Math.abs(dzA) <= 2 || (dz0 > 0 && dzA < 0))) continue;
    const dz = Math.abs(dzA) <= 2 ? dzA : 0, iz = olaBulto(o, plane.x - 5, dz), dr = olaBulto(o, plane.x + 5, dz);
    const alto = Math.max(iz, dr);
    if (plane.y - alto > AGUA.SALPICON.CERCA) continue;
    o.salpico = true;
    return Math.abs(iz - dr) < 0.15 * alto ? 0 : iz > dr ? -1 : 1;
  }
  return null;
}
/** EL VIDRIO SECO al salir (17/12, el autor via DEMO: en la pista, quieto, ya tenia gotas — las de la salida anterior a ras) */
export function vidrioSeco() { gotas.length = 0; salpicones.length = 0; furia = 0; lavaUlt = 0; }
export function drawLavado(k) {
  const moja = run.mojaK || 0, nube = run.nubeK || 0, sil = !!run.siliconado;
  const lava = k || 0;   // el lavado de la sal (run.lavaK)
  // la ola al lado: salpica de ese lado (una marejada entera, de los dos)
  const ola = olaAlLado();
  if (ola !== null) { if (ola <= 0) salpicar(-1); if (ola >= 0) salpicar(1); }
  const ahora = performance.now() / 1000, dt = lavaUlt ? Math.min(0.05, ahora - lavaUlt) : 0;
  lavaUlt = ahora;
  // LA FURIA (17/12): turbo, o bastante sobre la velocidad de siempre (run.velU), y a ras; sube y baja en rampa
  { const F = AGUA.FURIA, rap = run.boost ? 1 : Math.max(0, Math.min(1, ((run.velU || 1) - F.VEL[0]) / (F.VEL[1] - F.VEL[0])));
    const bajo = Math.max(0, Math.min(1, (F.ALT[1] - plane.y) / (F.ALT[1] - F.ALT[0])));
    const obj = (S.state === 'play' ? rap * bajo : 0) * Math.min(1, moja * 1.5);
    furia = obj > furia ? Math.min(obj, furia + dt * F.SUBE) : Math.max(obj, furia - dt * F.BAJA);
    if (typeof window !== 'undefined' && window.__furia != null) furia = +window.__furia; }   // (SONDA: fija la furia — QUITAR)
  // la lamina: la nube moja todo; el rocio sin siliconar tambien, menos; con el siliconado el agua no se queda
  const lam = Math.max(nube, sil ? moja * 0.1 : moja * 0.35);
  if (!(lam > 0.01 || moja > 0.01 || lava > 0.01 || gotas.length || salpicones.length)) { lavaUlt = 0; return; }
  ctx.save();
  drawLamina(Math.min(1, Math.max(lam * (1 + furia * 0.6), lava)), ahora, lava);   // (17/12: con la furia, mas agua en la lamina)
  drawSalpicones(dt);
  // las que nacen este cuadro
  const tipo = sil ? 'perla' : 'pega', cuanta = Math.max(moja, nube * 0.5);
  for (let i = 0, m = Math.floor(AGUA[tipo].nacen * cuanta * (1 + furia) * dt + Math.random()); i < m && gotas.length < AGUA.GOTAS * (1 + furia); i++) { const g = nace(tipo, 1 - (1 - AGUA.FURIA.LIMPIO) * furia); if (g) gotas.push(g); }
  for (let i = 0, m = Math.floor(AGUA.lava.nacen * lava * dt + Math.random() * lava); i < m && gotas.length < AGUA.GOTAS * 2.5; i++) { const g = nace('lava', AGUA.LAVA_LIMPIO); if (g) gotas.push(g); }
  const cx = W * AGUA.CX, cy = H * AGUA.CY;
  for (let i = gotas.length - 1; i >= 0; i--) {
    const g = gotas[i], A = AGUA[g.tipo];
    g.t += dt;
    // hacia donde la lleva el aire: lejos del punto de frente y para arriba
    const dx = g.x - cx, dy = g.y - cy, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d * 0.6 - AGUA.SUBE, u = Math.hypot(ux, uy);
    g.ang = Math.atan2(uy / u, ux / u);
    if (g.t < g.suelta) { g.r = Math.min(g.rMax, g.r + A.crece * dt); }   // pegada: crece
    else { const kF = g.rapida ? 1 + furia : 1;   // (17/12: con la furia, la mayoria corre al doble)
      g.v = Math.min(A.vmax * kF, g.v + A.acel * kF * dt * (g.r / A.r[1])); g.x += ux / u * g.v * dt; g.y += uy / u * g.v * dt; g.r = Math.max(0.6, g.r - 0.15 * dt); }
    g.cola = Math.min(g.r * 9, g.v * A.cola * (g.tipo === 'perla' ? 0.6 : 1) + (g.t > g.suelta ? 1 : 0));
    // entra suave; se va por el borde o se apaga cuando ya no hay agua
    const sobra = moja > 0.01 || nube > 0.01 || lava > 0.01 || g.tipo === 'lava';
    g.a = sobra ? Math.min(1, g.a + dt * 4) : Math.max(0, g.a - dt * 1.5);
    if (!sobra) g.vida += dt;
    if (g.x < -10 || g.x > W + 10 || g.y < -10 || g.y > H + 10 || g.vida > 1.2) { gotas.splice(i, 1); continue; }
    gota(g);
  }
  ctx.restore();
}

// LA COSTRA DE HIELO EN EL AVION, CON RELIEVE (5/12/2026, el autor: "la costra de hielo en las alas y demas hacerle
// relieve, solo parece pintado encima, hacer 3D"). Antes era un celeste plano pegado sobre la silueta; ahora es una
// costra con espesor: crece DE LOS BORDES HACIA ADENTRO (el hielo se agarra primero en los filos), es mas gruesa y
// blanca (escarcha opaca) donde mas se junto y mas vidriosa donde recien empieza, y tiene RELIEVE: el espesor es un
// mapa de alturas y se ilumina con la luz de arriba (el filo que mira al cielo brilla, el de abajo queda en sombra
// azul). Ademas toma la luz del propio avion horneado: donde el sprite esta en sombra, el hielo tambien. El borde de
// la costra sale un pixel AFUERA de la silueta, dentado, y abajo cuelgan carambanos.
//
// SE HORNEA POR CUADRO, EN VIVO: el primer cuadro que pide cada pose (y cada escalon de hielo, de tamaño en pantalla y
// de giro) se calcula una vez a su lienzo y queda guardado — como las hojas por cuadro de rolido, pero sin tocar
// Blender: funciona con todos los aviones y todas las hojas. Se lee el cuadro de la HOJA (un lienzo aparte, nunca el
// del juego: ver render/world.js). Tope COSTRAS_MAX lienzos; pasado, se olvida el mas viejo.
//
// LA GRILLA ES DE PIXELES DE PANTALLA: cada celda es `pw` pixeles de la hoja, con `pw` = cuanto se achica el cuadro al
// dibujarlo. Asi los grumos y los carambanos son siempre de un pixel gordo del juego, cerca o lejos.

const NIV = 12, GIROS = 16, COSTRAS_MAX = 240;
const costras = new Map();
let lee = null, leeC = null;

const hash = (x, y, s) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
function ruido(x, y, esc, s) {
  const fx = x / esc, fy = y / esc, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  const a = hash(x0, y0, s), b = hash(x0 + 1, y0, s), c = hash(x0, y0 + 1, s), d = hash(x0 + 1, y0 + 1, s);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}

/** La costra de un cuadro: un lienzo de cw x ch celdas (o null si el cuadro no se pudo leer). `ux, uy` = hacia donde
 *  queda ARRIBA de la pantalla, en el espacio del sprite (la luz viene de ahi y los carambanos cuelgan al reves). */
function hornear(img, sx, sy, fw, fh, pw, niv, ux, uy) {
  const cw = Math.max(1, Math.floor(fw / pw)), ch = Math.max(1, Math.floor(fh / pw));
  if (!lee) { lee = document.createElement('canvas'); leeC = lee.getContext('2d', { willReadFrequently: true }); }
  if (lee.width !== cw || lee.height !== ch) { lee.width = cw; lee.height = ch; }
  let d;
  try {
    leeC.clearRect(0, 0, cw, ch); leeC.imageSmoothingEnabled = false;
    leeC.drawImage(img, sx, sy, cw * pw, ch * pw, 0, 0, cw, ch);
    d = leeC.getImageData(0, 0, cw, ch).data;
  } catch (e) { return null; }
  const N = cw * ch, A = new Uint8Array(N), L = new Float32Array(N), D = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    A[i] = d[i * 4 + 3] > 110 ? 1 : 0;
    // la TOBERA y el fuego (naranja/rojo) no juntan hielo: esta caliente
    if (A[i] && d[i * 4] > d[i * 4 + 1] + 45 && d[i * 4] > 150) A[i] = 2;
    L[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) / 255;
  }
  // la distancia al borde de la silueta (en celdas, hasta 7): el hielo se agarra primero en los filos
  const DMAX = 7, cola = [];
  for (let i = 0; i < N; i++) {
    if (!A[i]) { D[i] = 0; continue; }
    const x = i % cw, y = (i / cw) | 0;
    const borde = x === 0 || y === 0 || x === cw - 1 || y === ch - 1 || !A[i - 1] || !A[i + 1] || !A[i - cw] || !A[i + cw];
    D[i] = borde ? 1 : 255; if (borde) cola.push(i);
  }
  for (let q = 0; q < cola.length; q++) {
    const i = cola[q], v = D[i]; if (v >= DMAX) continue;
    const x = i % cw;
    for (const j of [x > 0 ? i - 1 : -1, x < cw - 1 ? i + 1 : -1, i - cw, i + cw]) {
      if (j < 0 || j >= N || !A[j] || D[j] <= v + 1) continue;
      D[j] = v + 1; cola.push(j);
    }
  }
  // EL ESPESOR (el mapa de alturas): cuanto hielo hay en cada celda. Avanza de los filos al centro con el nivel, con
  // ruido para que el frente no sea una linea pareja; el fuselaje (la franja del medio) junta menos
  const nivel = niv / NIV, Hh = new Float32Array(N), m0 = cw * 0.4, m1 = cw * 0.6;
  for (let i = 0; i < N; i++) {
    if (A[i] !== 1) continue;
    const x = i % cw, y = (i / cw) | 0;
    const n1 = ruido(x, y, 5, 3) * 0.7 + ruido(x, y, 2, 9) * 0.3;
    const umbral = (Math.min(D[i], DMAX) - 1) / (DMAX - 1) * 0.8 + (n1 - 0.5) * 0.5 + (x >= m0 && x < m1 ? 0.55 : 0);
    const t = (nivel * 1.25 - 0.08 - umbral) / 0.3;
    if (t <= 0) continue;
    Hh[i] = Math.min(1, t) * (0.7 + 0.3 * ruido(x, y, 1.6, 17));   // (grumos)
  }
  // el filo de la costra sale UN pixel afuera de la silueta, dentado (solo donde adentro ya hay hielo grueso)
  const afuera = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (A[i]) continue;
    const x = i % cw;
    let m = 0;
    if (x > 0) m = Math.max(m, Hh[i - 1]); if (x < cw - 1) m = Math.max(m, Hh[i + 1]);
    if (i - cw >= 0) m = Math.max(m, Hh[i - cw]); if (i + cw < N) m = Math.max(m, Hh[i + cw]);
    if (m > 0.55 && hash(x, (i / cw) | 0, 41) < 0.55 * nivel + 0.1) afuera[i] = m * 0.55;
  }
  for (let i = 0; i < N; i++) if (afuera[i]) Hh[i] = afuera[i];
  const out = document.createElement('canvas'); out.width = cw; out.height = ch;
  const oc = out.getContext('2d'), im = oc.createImageData(cw, ch), o = im.data;
  const H = i => (i < 0 || i >= N ? 0 : Hh[i]);
  for (let i = 0; i < N; i++) {
    const h = Hh[i]; if (h <= 0) continue;
    const x = i % cw, y = (i / cw) | 0;
    // el RELIEVE: la pendiente del espesor contra la luz (que viene de arriba de la pantalla)
    const gx = (x < cw - 1 ? H(i + 1) : 0) - (x > 0 ? H(i - 1) : 0), gy = H(i + cw) - H(i - cw);
    const s = Math.max(-1, Math.min(1, -(gx * ux + gy * uy) * 2.2));
    // escarcha opaca y blanca donde es gruesa; hielo vidrioso y celeste donde es fina
    let R = 168 + 62 * h, G = 212 + 34 * h, B = 236 + 16 * h;
    const luzAvion = A[i] ? 0.62 + 0.5 * L[i] : 0.9;                    // la luz horneada del avion, abajo del hielo
    R *= luzAvion; G *= luzAvion; B *= luzAvion;
    if (s > 0) { R += (255 - R) * s * 0.85; G += (255 - G) * s * 0.85; B += (255 - B) * s * 0.85; }
    else { const k = -s * 0.8; R += (70 - R) * k; G += (112 - G) * k; B += (160 - B) * k; }
    if (s > 0.25 && hash(x, y, 57) < 0.12) { R = 255; G = 255; B = 255; }   // un cristal que agarra el sol
    o[i * 4] = R; o[i * 4 + 1] = G; o[i * 4 + 2] = B;
    o[i * 4 + 3] = 255 * Math.min(0.92, 0.3 + 0.7 * h) * (A[i] ? 1 : 0.85);
  }
  // LOS CARAMBANOS: cuelgan de los filos de ABAJO (lo contrario de `u`), donde la costra ya es gruesa
  const dx = -ux, dy = -uy;
  for (let i = 0; i < N; i++) {
    if (A[i] !== 1 || Hh[i] < 0.5) continue;
    const x = i % cw, y = (i / cw) | 0;
    const x1 = Math.round(x + dx), y1 = Math.round(y + dy);
    if (x1 < 0 || y1 < 0 || x1 >= cw || y1 >= ch || A[y1 * cw + x1]) continue;
    if (hash(x, y, 73) > 0.28 * nivel) continue;
    const largo = 1 + Math.floor(hash(x, y, 89) * (1 + 3 * nivel));
    for (let k = 1; k <= largo; k++) {
      const xx = Math.round(x + dx * k), yy = Math.round(y + dy * k);
      if (xx < 0 || yy < 0 || xx >= cw || yy >= ch) break;
      const j = yy * cw + xx; if (A[j]) break;
      const f = 1 - (k - 1) / (largo + 0.5);
      o[j * 4] = k === 1 ? 236 : 200; o[j * 4 + 1] = k === 1 ? 248 : 232; o[j * 4 + 2] = 255;
      o[j * 4 + 3] = 255 * (0.35 + 0.55 * f);
    }
  }
  oc.putImageData(im, 0, 0);
  return { cv: out, cw, ch };
}

/** Dibuja la costra encima del avion. Mismos argumentos de cuadro que el sprite (`img`, `sx, sy, fw, fh`) y de destino
 *  centrado (`dW x dH`), bajo la transformacion del avion. `nivel` = run.hielo (0..1). */
export function costraHielo(ctx, img, sx, sy, fw, fh, dW, dH, nivel) {
  if (!(nivel > 0.04) || !img) return;
  const pw = Math.max(1, Math.round(fw / Math.max(1, dW)));
  const niv = Math.max(1, Math.min(NIV, Math.round(nivel * NIV)));
  // hacia donde queda ARRIBA de la pantalla en el espacio del sprite (el avion se dibuja girado y a veces espejado)
  const m = ctx.getTransform(), det = m.a * m.d - m.b * m.c || 1;
  const ux0 = (m.d * 0 - m.c * -1) / det, uy0 = (-m.b * 0 + m.a * -1) / det;   // la inversa aplicada a (0, -1)
  const ang = Math.round(Math.atan2(uy0, ux0) / (2 * Math.PI) * GIROS);
  const ux = Math.cos(ang * 2 * Math.PI / GIROS), uy = Math.sin(ang * 2 * Math.PI / GIROS);
  let porImg = costras.get(img);
  if (!porImg) { porImg = new Map(); costras.set(img, porImg); }
  const k = sx + ',' + sy + ',' + fw + ',' + pw + ',' + niv + ',' + ((ang % GIROS) + GIROS) % GIROS;
  let c = porImg.get(k);
  if (c === undefined) {
    c = hornear(img, sx, sy, fw, fh, pw, niv, ux, uy);
    porImg.set(k, c);
    let n = 0; for (const mm of costras.values()) n += mm.size;
    if (n > COSTRAS_MAX) porImg.delete(porImg.keys().next().value);
  } else { porImg.delete(k); porImg.set(k, c); }
  if (!c) return;
  const s0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c.cv, -dW / 2, -dH / 2, dW * c.cw * pw / fw, dH * c.ch * pw / fh);
  ctx.imageSmoothingEnabled = s0;
}

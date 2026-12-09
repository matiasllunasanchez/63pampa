// LA COSTRA DE HIELO EN EL AVION, CON RELIEVE (5/12/2026, el autor: "la costra de hielo en las alas y demas hacerle
// relieve, solo parece pintado encima, hacer 3D"). Antes era un celeste plano pegado sobre la silueta; ahora es una
// costra con espesor: crece DE LOS BORDES HACIA ADENTRO (el hielo se agarra primero en los filos), es mas gruesa y
// blanca (escarcha opaca) donde mas se junto y mas vidriosa donde recien empieza, y tiene RELIEVE: el espesor es un
// mapa de alturas y se ilumina con la luz de arriba (el filo que mira al cielo brilla, el de abajo queda en sombra
// azul). Ademas toma la luz del propio avion horneado: donde el sprite esta en sombra, el hielo tambien.
//
// SOLO EN LAS ALAS, DESDE EL BORDE DE ATAQUE (6/12, el autor: "el hielo en el avion se ve feo y solo deberia estar en
// las alas, no en todo el avion"). Antes crecia de todos los bordes de la silueta —fuselaje, cola, deriva— con
// carambanos colgando. Ahora: las alas se encuentran en el cuadro (las puntas en los extremos del eje largo, el ala
// pegada a la linea entre ellas, afuera del fuselaje), el hielo crece del filo de adelante hacia atras, en la raiz se
// afina, y es ESCARCHA (rime): blanca, granulada y opaca donde es gruesa, un polvillo a manchas donde recien empieza,
// con plumas de un pixel que salen del borde de ataque. Sin carambanos. Un cuadro donde el ala no se distingue (de
// costado) queda sin hielo.
//
// SE HORNEA POR CUADRO, EN VIVO: el primer cuadro que pide cada pose (y cada escalon de hielo, de tamaño en pantalla y
// de giro) se calcula una vez a su lienzo y queda guardado — como las hojas por cuadro de rolido, pero sin tocar
// Blender: funciona con todos los aviones y todas las hojas. Se lee el cuadro de la HOJA (un lienzo aparte, nunca el
// del juego: ver render/world.js). Tope COSTRAS_MAX lienzos; pasado, se olvida el mas viejo.
//
// LA GRILLA ES DE PIXELES DE PANTALLA: cada celda es `pw` pixeles de la hoja, con `pw` = cuanto se achica el cuadro al
// dibujarlo. Asi los grumos y las plumas son siempre de un pixel gordo del juego, cerca o lejos.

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
 *  queda ARRIBA de la pantalla, en el espacio del sprite (la luz viene de ahi). */
function hornear(img, sx, sy, fw, fh, pw, niv, ux, uy, otroEje) {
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
    // (6/12: fuego de verdad — el camuflaje tostado, al sol, tiene rojo de sobra y antes quedaba afuera)
    if (A[i] && d[i * 4] > 215 && d[i * 4 + 1] < 160 && d[i * 4] - d[i * 4 + 1] > 85) A[i] = 2;
    L[i] = (d[i * 4] * 0.3 + d[i * 4 + 1] * 0.55 + d[i * 4 + 2] * 0.15) / 255;
  }
  // SOLO EN LAS ALAS (6/12, el autor: "el hielo en el avion se ve feo y solo deberia estar en las alas, no en todo el
  // avion"). Las PUNTAS son el pixel opaco mas a la izquierda y el mas a la derecha del cuadro (el mismo criterio con el
  // que el horno mide las puntas de la estela, data/anclas.js). El ALA es lo que sigue pegado a la linea entre las dos
  // puntas, afuera del fuselaje, con una cuerda que se ensancha hacia la raiz: se la junta caminando desde cada punta.
  // El fuselaje, la cola, la deriva y la tobera no juntan hielo.
  // (el EJE del ala es el eje largo de la silueta — desde atras la envergadura le gana al fuselaje —, asi que
  // vale tambien banqueado, donde las puntas ya no son el pixel de mas a la izquierda y a la derecha)
  let n0 = 0, mx = 0, my = 0;
  for (let i = 0; i < N; i++) if (A[i] === 1) { n0++; mx += i % cw; my += (i / cw) | 0; }
  if (n0 < 12) return null;
  mx /= n0; my /= n0;
  let sxx = 0, syy = 0, sxy = 0;
  for (let i = 0; i < N; i++) {
    if (A[i] !== 1) continue;
    const x = i % cw - mx, y = ((i / cw) | 0) - my;
    sxx += x * x; syy += y * y; sxy += x * y;
  }
  const th0 = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  const T = new Float32Array(N), Dn = new Float32Array(N);
  let ex = 0, ey = 0, nx = 0, ny = 0, S = 0, c0 = 1;
  // (9/12, el autor: "cuando las alas estan congeladas y hago freno las alas dejan de estar congeladas") EL OTRO EJE: en
  // la COBRA con la trompa a 75-100° el avion se ve de panza y el fuselaje es mas largo que la envergadura — el eje
  // largo es el fuselaje y el cuadro quedaba sin hielo. Ahi (solo en la hoja de la cobra: `otroEje`) se prueba tambien
  // el eje perpendicular, que es el ala. No en las demas hojas: en la del PODER, de costado, agarraba la deriva.
  for (const th of otroEje ? [th0, th0 + Math.PI / 2] : [th0]) {
    const ax = Math.cos(th), ay = Math.sin(th);
    ex = ax < 0 ? -ax : ax; ey = ax < 0 ? -ay : ay;
    let pMin = 1e9, pMax = -1e9, iMin = 0, iMax = 0;
    for (let i = 0; i < N; i++) if (A[i] === 1) { const pr = (i % cw - mx) * ex + (((i / cw) | 0) - my) * ey; if (pr < pMin) { pMin = pr; iMin = i; } if (pr > pMax) { pMax = pr; iMax = i; } }
    // las PUNTAS de verdad (no su sombra sobre el eje, que con la cola alta queda lejos del ala), y la linea entre ellas
    const xL = iMin % cw, yL = (iMin / cw) | 0, xR = iMax % cw, yR = (iMax / cw) | 0;
    S = Math.hypot(xR - xL, yR - yL); if (S < 6) { c0 = 1e9; continue; }
    ex = (xR - xL) / S; ey = (yR - yL) / S;
    // la normal hacia ARRIBA de la hoja: la camara mira desde atras y arriba, asi que el BORDE DE ATAQUE queda arriba
    nx = -ey; ny = ex; if (ny > 0) { nx = -nx; ny = -ny; }
    for (let i = 0; i < N; i++) {
      const x = i % cw, y = (i / cw) | 0;
      T[i] = ((x - xL) * ex + (y - yL) * ey) / S; Dn[i] = (x - xL) * nx + (y - yL) * ny;
    }
    // la media cuerda en la punta (lo de mas afuera de cada ala); de ahi se ensancha hasta ~2,6 veces en la raiz (y 1,2
  // celdas de juego de yapa: el diedro de un ala finita la saca un poco de la linea entre las puntas)
    c0 = 1;
    for (let i = 0; i < N; i++) if (A[i] === 1 && (T[i] < 0.06 || T[i] > 0.94)) c0 = Math.max(c0, Math.abs(Dn[i]));
    if (c0 <= S * 0.18) break;
  }
  // (si lo de las puntas no es finito, el eje largo no era el ala —un cuadro de costado, o la hoja del PODER RASANTE vista
  // de arriba, donde el A-4 es tan largo como ancho—: sin hielo antes que hielo en la cola. Probado el eje horizontal
  // de reserva: en la hoja 3 de costado agarraba la deriva)
  if (c0 > S * 0.18) return null;
  const FUS = 0.14;
  const afueraFus = i => Math.abs(T[i] - 0.5) - FUS;
  const banda = i => 1.2 + (c0 + 0.6) * (1 + 1.6 * Math.min(1, (0.5 - Math.abs(T[i] - 0.5)) / (0.5 - FUS)));
  const W = new Uint8Array(N), cola = [];
  for (let i = 0; i < N; i++) if (A[i] === 1 && (T[i] < 0.03 || T[i] > 0.97)) { W[i] = 1; cola.push(i); }
  for (let q = 0; q < cola.length; q++) {
    const i = cola[q], x = i % cw;
    for (const j of [x > 0 ? i - 1 : -1, x < cw - 1 ? i + 1 : -1, i - cw, i + cw]) {
      if (j < 0 || j >= N || W[j] || A[j] !== 1 || afueraFus(j) <= 0 || Math.abs(Dn[j]) > banda(j)) continue;
      W[j] = 1; cola.push(j);
    }
  }
  // EL HIELO SE AGARRA EN EL BORDE DE ATAQUE: la distancia (en celdas, hasta DMAX) al filo de adelante del ala, y una
  // franja mas finita en el de atras y en las puntas
  const DMAX = 5, Df = new Uint8Array(N).fill(255), Db = new Uint8Array(N).fill(255);
  const frente = [], atras = [], rnx = Math.round(nx), rny = Math.round(ny);
  for (let i = 0; i < N; i++) {
    if (!W[i]) continue;
    // (adelante = del lado de la normal, no "arriba": el ala de abajo de un banqueado tambien tiene su borde de ataque)
    const x = i % cw, y = (i / cw) | 0, fx = x + rnx, fy = y + rny, bx = x - rnx, by = y - rny;
    if (fx < 0 || fy < 0 || fx >= cw || fy >= ch || !W[fy * cw + fx]) { Df[i] = 1; frente.push(i); }
    if (bx < 0 || by < 0 || bx >= cw || by >= ch || !W[by * cw + bx] || T[i] < 0.03 || T[i] > 0.97) { Db[i] = 1; atras.push(i); }
  }
  for (const [Dd, q0] of [[Df, frente], [Db, atras]]) {
    for (let q = 0; q < q0.length; q++) {
      const i = q0[q], v = Dd[i], x = i % cw; if (v >= DMAX) continue;
      for (const j of [x > 0 ? i - 1 : -1, x < cw - 1 ? i + 1 : -1, i - cw, i + cw]) {
        if (j < 0 || j >= N || !W[j] || Dd[j] <= v + 1) continue;
        Dd[j] = v + 1; q0.push(j);
      }
    }
  }
  // EL ESPESOR (el mapa de alturas): avanza del borde de ataque hacia atras con el nivel, con ruido para que el frente
  // no sea una linea pareja; en la raiz se afina hasta nada
  const nivel = niv / NIV, Hh = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (!W[i]) continue;
    const x = i % cw, y = (i / cw) | 0;
    const e = Math.min(Df[i], Db[i] * 3 + 1.5, DMAX);
    const n1 = ruido(x, y, 4, 3) * 0.7 + ruido(x, y, 1.7, 9) * 0.3;
    const umbral = (e - 1) / (DMAX - 1) * 0.85 + (n1 - 0.5) * 0.45;
    const t = (nivel * 0.95 - 0.05 - umbral) / 0.3;   // (lleno, cubre ~3/4 de la cuerda desde adelante: no todo el ala)
    if (t <= 0) continue;
    const raiz = Math.min(1, afueraFus(i) / 0.06);
    Hh[i] = Math.min(1, t) * raiz * (0.72 + 0.28 * ruido(x, y, 1.4, 17));   // (grumos)
  }
  // LAS PLUMAS DE ESCARCHA: la escarcha crece CONTRA el viento, asi que el borde de ataque grueso se dentea un pixel
  // afuera del ala, salteado
  const pluma = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    if (A[i] || i + cw >= N) continue;
    const x = i % cw, y = (i / cw) | 0, h = Hh[i + cw];
    if (h > 0.6 && hash(x, y, 41) < 0.35 * nivel) pluma[i] = h * 0.5;
  }
  for (let i = 0; i < N; i++) if (pluma[i]) Hh[i] = pluma[i];
  const out = document.createElement('canvas'); out.width = cw; out.height = ch;
  const oc = out.getContext('2d'), im = oc.createImageData(cw, ch), o = im.data;
  const H = i => (i < 0 || i >= N ? 0 : Hh[i]);
  for (let i = 0; i < N; i++) {
    const h = Hh[i]; if (h <= 0) continue;
    const x = i % cw, y = (i / cw) | 0;
    // el RELIEVE: la pendiente del espesor contra la luz (que viene de arriba de la pantalla)
    const gx = (x < cw - 1 ? H(i + 1) : 0) - (x > 0 ? H(i - 1) : 0), gy = H(i + cw) - H(i - cw);
    const s = Math.max(-1, Math.min(1, -(gx * ux + gy * uy) * 2.2));
    // LA ESCARCHA (rime): blanca, opaca y granulada donde es gruesa; donde recien empieza, un polvillo gris celeste
    // a manchas que deja ver el ala
    const grano = hash(x, y, 23);
    let R = 196 + 46 * h, G = 214 + 32 * h, B = 230 + 20 * h;
    const g = 0.88 + 0.18 * grano;
    R *= g; G *= g; B *= g;
    const luzAvion = A[i] ? 0.7 + 0.4 * L[i] : 0.92;                    // la luz horneada del avion, abajo del hielo
    R *= luzAvion; G *= luzAvion; B *= luzAvion;
    if (s > 0) { R += (255 - R) * s * 0.8; G += (255 - G) * s * 0.8; B += (255 - B) * s * 0.8; }
    else { const k = -s * 0.7; R += (88 - R) * k; G += (118 - G) * k; B += (150 - B) * k; }
    if (s > 0.2 && h > 0.5 && grano > 0.9) { R = 255; G = 255; B = 255; }   // un cristal que agarra el sol
    let a = Math.min(0.95, 0.22 + 0.78 * h);
    if (h < 0.45 && grano < 0.4) a *= 0.35;                              // (el polvillo, a manchas)
    o[i * 4] = Math.min(255, R); o[i * 4 + 1] = Math.min(255, G); o[i * 4 + 2] = Math.min(255, B);
    o[i * 4 + 3] = 255 * a * (A[i] ? 1 : 0.9);
  }
  oc.putImageData(im, 0, 0);
  return { cv: out, cw, ch };
}

/** Dibuja la costra encima del avion. Mismos argumentos de cuadro que el sprite (`img`, `sx, sy, fw, fh`) y de destino
 *  centrado (`dW x dH`), bajo la transformacion del avion. `nivel` = run.hielo (0..1). */
export function costraHielo(ctx, img, sx, sy, fw, fh, dW, dH, nivel, otroEje = false) {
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
  const k = sx + ',' + sy + ',' + fw + ',' + pw + ',' + niv + ',' + ((ang % GIROS) + GIROS) % GIROS + (otroEje ? 'e' : '');
  let c = porImg.get(k);
  if (c === undefined) {
    c = hornear(img, sx, sy, fw, fh, pw, niv, ux, uy, otroEje);
    porImg.set(k, c);
    let n = 0; for (const mm of costras.values()) n += mm.size;
    if (n > COSTRAS_MAX) porImg.delete(porImg.keys().next().value);
  } else { porImg.delete(k); porImg.set(k, c); }
  if (!c) return;
  const s0 = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  ctx.drawImage(c.cv, -dW / 2, -dH / 2, dW * c.cw * pw / fw, dH * c.ch * pw / fh);
  ctx.imageSmoothingEnabled = s0;
}

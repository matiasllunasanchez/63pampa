// LAS ISLAS REALES — EL MAPA DE DESARROLLO, DIBUJADO (los datos: systems/islas/islas.js `mapaDatos`, que pasa
// game.js; el render no lee systems). Sobre el velo de la pausa: el mapa a la izquierda —tu avion como una
// flecha naranja con su rumbo, el objetivo con su cuadro, los lugares y el cursor para saltar— y a la derecha,
// donde estas exactamente (latitud, longitud, altura, rumbo, el lugar mas cercano) y las teclas.
import { ctx, W as NW, H as NH, uiFont, titleFont } from './ctx.js';
import * as glifos from './glifos.js';
import { padActivo, padTexto } from '../core/input.js';
import { P } from '../data/palette.js';
import { T, dec } from '../core/i18n.js';
import { SILUETAS } from '../data/siluetas.js';

const X0 = 8, Y0 = 26, MW = 300, MH = NH - Y0 - 10;
// EL OBJETIVO DESTACADO (21/11): medio lado del cuadro (px), cada cuanto sale el aro (s) y cuanto se abre (px)
const OBJ_R = 5, OBJ_PULSO = 1.4, OBJ_ARO = 10;

/** Donde cae el mapa en pantalla (lo usa tambien game.js para mover el cursor en pixeles parejos). */
// los nombres de los lugares escritos siempre (hasta el 27/11); ahora solo los dice el cursor
const NOMBRES_LUGARES = false;

export function marco(img) {
  const k = Math.min(MW / img.width, MH / img.height);
  return { x: X0, y: Y0, w: Math.round(img.width * k), h: Math.round(img.height * k) };
}

function rombo(x, y, r) { ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r, y); ctx.closePath(); ctx.stroke(); }

// TU AVION, VISTO DE ARRIBA (25/12, data/siluetas.js: el contorno de la malla): `l` de largo, la nariz hacia `a` (0 = el norte, arriba)
const SILS = new Map();
function silueta(k) {
  const q = SILUETAS[k] ? k : 'sky'; let p = SILS.get(q); if (p) return p;
  p = new Path2D(); for (const l of SILUETAS[q].l) { p.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]); p.closePath(); }
  SILS.set(q, p); return p;
}
function avioncito(x, y, a, l, k, col, alfa = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(a - Math.PI / 2); ctx.scale(l, l); const p = silueta(k);
  ctx.strokeStyle = '#000000d0'; ctx.lineWidth = 2 / l; ctx.lineJoin = 'round'; ctx.stroke(p);
  ctx.globalAlpha *= alfa; ctx.fillStyle = col; ctx.fill(p, 'evenodd'); ctx.restore();
}

// EL VIAJE RAPIDO (25/12): el mapa solo, el avioncito que va hasta el lugar y deja su linea punteada, la camara que se le acerca y el fundido. `k` 0..1
const VIAJE_ZOOM = 3.2, VIAJE_NEGRO = 0.8;
export function drawViaje(d, a, k, t, av) {
  ctx.fillStyle = '#070a0d'; ctx.fillRect(0, 0, NW, NH);
  if (!d || !d.img) return;
  const e = Math.min(1, k / 0.9), va = e * e * (3 - 2 * e), m = marco(d.img), P0 = [m.x + d.avion.u * m.w, m.y + d.avion.v * m.h], P1 = [m.x + a.u * m.w, m.y + a.v * m.h];
  const x = P0[0] + (P1[0] - P0[0]) * va, y = P0[1] + (P1[1] - P0[1]) * va, z = 1 + (VIAJE_ZOOM - 1) * k * k;
  // (la camara: del mapa entero, en su lugar, a quedar centrada en el avioncito)
  const c = Math.min(1, k * 1.6), cx = (m.x + m.w / 2) * (1 - c) + x * c, cy = (m.y + m.h / 2) * (1 - c) + y * c;
  ctx.save(); ctx.translate(NW / 2, NH / 2); ctx.scale(z, z); ctx.translate(-cx, -cy);
  ctx.imageSmoothingEnabled = false; ctx.drawImage(d.img, m.x, m.y, m.w, m.h);
  ctx.strokeStyle = '#3a4a52'; ctx.lineWidth = 1; ctx.strokeRect(m.x - 0.5, m.y - 0.5, m.w + 1, m.h + 1);
  ctx.setLineDash([2.4, 2.4]); ctx.lineWidth = 2; ctx.strokeStyle = '#000000b0'; ctx.beginPath(); ctx.moveTo(...P0); ctx.lineTo(x, y); ctx.stroke();
  ctx.lineWidth = 1.1; ctx.strokeStyle = P.acento; ctx.stroke(); ctx.setLineDash([]);
  const r = 4 + Math.sin(t * 6) * 0.6; ctx.lineWidth = 0.8; ctx.strokeStyle = '#ffffff'; ctx.strokeRect(P1[0] - r, P1[1] - r, r * 2, r * 2);
  avioncito(x, y, Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) > 1 ? Math.atan2(P1[0] - P0[0], P0[1] - P1[1]) : d.avion.rumbo, 13, av, '#f4f7f8');
  ctx.restore();
  const n = Math.max(0, (k - VIAJE_NEGRO) / (1 - VIAJE_NEGRO)); if (n > 0) { ctx.globalAlpha = Math.min(1, n); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, NW, NH); ctx.globalAlpha = 1; }
}

/** `o`: { clicVa: se puede viajar desde aca, puede: ahora (volando), aviso: segundos desde que se pidio en tierra, avion: el elegido }. */
export function drawMapaIslas(d, t, o = {}) {
  const { clicVa = false, puede = true, aviso = 99, avion = 'sky' } = o;
  ctx.fillStyle = '#070a0dee'; ctx.fillRect(0, 0, NW, NH);
  ctx.fillStyle = P.acento; ctx.font = titleFont(14); ctx.textAlign = 'left';
  ctx.fillText(T('pauseMapa').toUpperCase(), X0, 18);
  if (!d || !d.img) { ctx.fillStyle = P.dim; ctx.font = uiFont('monospace', 7); ctx.fillText('…', X0, 40); return; }
  const m = marco(d.img), aP = q => [m.x + q.u * m.w, m.y + q.v * m.h];
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(d.img, m.x, m.y, m.w, m.h);
  ctx.strokeStyle = '#3a4a52'; ctx.lineWidth = 1; ctx.strokeRect(m.x - 0.5, m.y - 0.5, m.w + 1, m.h + 1);
  // LOS LUGARES: un punto y el nombre, EN AMARILLO y con contorno negro (19/11, el autor: "los textos de Isla
  // Borbon, Bahia Fox y demas estan demasiado ilegibles"; antes iban en 4 px crema sobre el relieve)
  ctx.font = 'bold 6px monospace'; ctx.lineJoin = 'round';
  const nombre = (txt, x, y, col) => { ctx.strokeStyle = '#000000d0'; ctx.lineWidth = 2; ctx.strokeText(txt, x, y); ctx.fillStyle = col; ctx.fillText(txt, x, y); };
  // (los nombres que se pisarian con uno ya escrito quedan solo como punto: los montes del este estan juntos)
  const puestos = [];
  ctx.save(); ctx.beginPath(); ctx.rect(m.x, m.y, m.w, m.h); ctx.clip();   // (los nombres no se salen del mapa)
  // LAS DOS ISLAS (21/11): en grande y crema, debajo de los lugares, centradas sobre cada isla
  ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
  for (const l of d.islas || []) {
    const [x, y] = aP(l);
    ctx.globalAlpha = 0.85; nombre(l.n, Math.round(x), Math.round(y), '#f0e6c4'); ctx.globalAlpha = 1;
  }
  ctx.font = 'bold 6px monospace'; ctx.textAlign = 'left';
  for (const l of d.lugares) {
    const [x, y] = aP(l), w = ctx.measureText(l.n).width + 2;
    ctx.fillStyle = '#ffd84a'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
    // (27/11, el autor: "que no tapen terreno: si pongo el cursor o el selector me muestra el nombre, asi no ocupa tanto
    // espacio"): el lugar es SOLO el punto; su nombre lo escribe el cursor cuando se le pega (abajo, EL CURSOR)
    if (!NOMBRES_LUGARES) continue;
    // (el que no entra a la derecha va a la izquierda del punto)
    const lx = x + 3 + w > m.x + m.w ? x - 3 - w : x + 3;
    const r = { x: lx - 1, y: y - 5, w, h: 7 };
    if (puestos.some(o => r.x < o.x + o.w && o.x < r.x + r.w && r.y < o.y + o.h && o.y < r.y + r.h)) continue;
    puestos.push(r);
    nombre(l.n, Math.round(lx), Math.round(y) + 2, '#ffd84a');
  }
  ctx.restore();
  // EL TEATRO (systems/islas/teatro.js): las bases (celeste lo nuestro, rojo lo britanico), los buques (un
  // trazo) y las PAC (su circulo, punteado). Lo britanico aparece recien cuando lo pasaste cerca.
  for (const q of d.teatro || []) {
    // (un BUQUE no se sabe de quien es: sin identificador — 21/11, el autor — va en gris)
    const [x, y] = aP(q), col = q.k === 'buque' ? '#b8c0c6' : q.bando === 'arg' ? '#8fc8ec' : '#e0503c';
    ctx.fillStyle = ctx.strokeStyle = col;
    if (q.k === 'base') { ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    else if (q.k === 'buque') { if (q.vivo) ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 1); else ctx.fillRect(Math.round(x), Math.round(y), 1, 1); }
    else if (q.k === 'pacv') { if (Math.floor(t * 5) % 2 === 0) ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); }
    else if (q.k === 'radar') {
      // LA ZONA DE RADAR: un circulo fino (el nuestro, celeste y entero; el de ellos, rojo y cortado) y un tinte
      ctx.save(); ctx.beginPath(); ctx.rect(m.x, m.y, m.w, m.h); ctx.clip();
      ctx.globalAlpha = 0.08; ctx.beginPath(); ctx.arc(x, y, q.r * m.w, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 0.85; ctx.lineWidth = 1; ctx.setLineDash(q.bando === 'arg' ? [] : [3, 2]); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
    }
    else if (q.k === 'pac') {
      ctx.setLineDash([1, 2]); ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(x, y, Math.max(2, q.r * m.w), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  // EL OBJETIVO: un cuadro naranja (tachado si ya cayo) que late
  // (21/11, el autor: "la base costera la deberia marcar el juego o indicarla SOLA en el mapa; no queda claro donde esta
  // ni adonde ir"): viva, el mapa la destaca sin que la marques — un cuadro mas grande con un aro que se abre (el PULSO,
  // OBJ_PULSO s), su NOMBRE y los km al lado, y una linea punteada desde tu avion (el rumbo que marca la brujula)
  if (d.obj) {
    const [x, y] = aP(d.obj), r = (d.obj.vivo ? OBJ_R : 3) + (d.obj.vivo ? Math.sin(t * 6) * 0.8 : 0);
    if (d.obj.vivo) {
      const [ax, ay] = aP(d.avion);
      ctx.save(); ctx.strokeStyle = P.acento; ctx.globalAlpha = 0.7; ctx.lineWidth = 1; ctx.setLineDash([2, 2]);
      ctx.beginPath(); ctx.moveTo(Math.round(ax) + 0.5, Math.round(ay) + 0.5); ctx.lineTo(Math.round(x) + 0.5, Math.round(y) + 0.5); ctx.stroke();
      ctx.setLineDash([]);
      const u = (t % OBJ_PULSO) / OBJ_PULSO;
      ctx.globalAlpha = 0.9 * (1 - u); ctx.beginPath(); ctx.arc(x, y, r + 2 + u * OBJ_ARO, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
      ctx.strokeRect(Math.round(x - r) + 0.5, Math.round(y - r) + 0.5, Math.round(r * 2), Math.round(r * 2));
    }
    ctx.strokeStyle = d.obj.vivo ? P.acento : P.dim; ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(x - r) + 0.5, Math.round(y - r) + 0.5, Math.round(r * 2), Math.round(r * 2));
    if (!d.obj.vivo) { ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.stroke(); }
    else {
      ctx.fillStyle = P.acento; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2);
      // (el nombre a la derecha; si no entra, a la izquierda)
      ctx.font = 'bold 6px monospace';
      const txt = d.obj.n + ' ' + dec(d.obj.d / 1000) + ' km', w = ctx.measureText(txt).width;
      const lx = x + r + 4 + w > m.x + m.w ? x - r - 4 - w : x + r + 4;
      nombre(txt, Math.round(lx), Math.round(y) + 2, P.acento);
    }
  }
  // LA GUIA DEL TUTORIAL: una flecha que late sobre la base costera, MARCA ACA, y abajo del mapa como se hace
  // (27/11, el autor: "lo de marcar es para el modo dev… la realidad es que no tenian"): la guia, el cursor y las teclas,
  // solo en el modo dev — en produccion el mapa se MIRA y nada mas
  const dev = typeof window !== 'undefined' && !!window.RASANTE_DEV;
  if (d.guia && dev) {
    const [x, y] = aP(d.guia), b = Math.round(Math.abs(Math.sin(t * 4)) * 4);
    ctx.fillStyle = '#ffe14d'; ctx.strokeStyle = '#000';
    ctx.beginPath(); ctx.moveTo(x, y - 7 - b); ctx.lineTo(x - 5, y - 15 - b); ctx.lineTo(x + 5, y - 15 - b); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.font = 'bold 7px monospace'; ctx.textAlign = 'center'; nombre(T('mapaGuiaAca'), Math.round(x), Math.round(y - 18 - b), '#ffe14d'); ctx.textAlign = 'left';
    const gy = m.y + m.h - 14;
    ctx.globalAlpha = 0.9; ctx.fillStyle = '#070a0d'; ctx.fillRect(m.x + 2, gy, m.w - 4, 12); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffe14d'; ctx.strokeRect(m.x + 2.5, gy + 0.5, m.w - 5, 11);
    ctx.font = 'bold 5px monospace'; ctx.fillStyle = '#ffe14d'; ctx.textAlign = 'center';
    ctx.fillText(T('mapaGuia'), m.x + m.w / 2, gy + 8); ctx.textAlign = 'left';
  }
  // LA MARCA DEL JUGADOR (ENTER / ✕ / click): un rombo amarillo que late, con su nombre
  if (d.marca) {
    const [x, y] = aP(d.marca), r = 4 + Math.sin(t * 6) * 0.8;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3; rombo(x, y, r); ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 1; rombo(x, y, r);
    ctx.font = 'bold 6px monospace'; nombre(d.marca.n, Math.round(x) + 7, Math.round(y) - 5, '#ffe14d');
  }
  // EL AVION: una flecha naranja con su rumbo (0 = norte, arriba)
  { const [x, y] = aP(d.avion), a = d.avion.rumbo;
    const p = (f, s) => [x + Math.sin(a) * f + Math.cos(a) * s, y - Math.cos(a) * f + Math.sin(a) * s];
    ctx.fillStyle = '#ffd479'; ctx.beginPath();
    ctx.moveTo(...p(6, 0)); ctx.lineTo(...p(-3, 3)); ctx.lineTo(...p(-1, 0)); ctx.lineTo(...p(-3, -3)); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#000a'; ctx.stroke(); }
  // EL CURSOR: una cruz con TU AVION al medio, visto de arriba y en blanco (25/12, el autor); vos estas en la flecha naranja. Traslucido, y
  // sobre un lugar el punto se dibuja encima: no tapa lo que se elige
  // (pegado a un punto: su nombre en blanco)
  if (d.cursor) {
    const p = d.cursor.punto, [x, y] = aP(p || d.cursor);
    const X = Math.round(x), Y = Math.round(y), b0 = 9 + (p ? 0 : Math.round(Math.abs(Math.sin(t * 4)) * 1.5));
    for (const [c, g] of [['#000000b0', 1], ['#ffffff', 0]]) { ctx.fillStyle = c; for (const s of [-1, 1]) { ctx.fillRect(s < 0 ? X - b0 - 5 - g : X + b0 + 1 - g, Y - g, 5 + 2 * g, 1 + 2 * g); ctx.fillRect(X - g, s < 0 ? Y - b0 - 5 - g : Y + b0 + 1 - g, 1 + 2 * g, 5 + 2 * g); } }
    avioncito(X + 0.5, Y + 0.5, 0, 14, avion, '#ffffff', 0.62);
    if (p) {
      ctx.fillStyle = '#000'; ctx.fillRect(X - 2, Y - 2, 4, 4); ctx.fillStyle = p.k === 'lugar' ? '#ffd84a' : p.k === 'obj' ? P.acento : '#e0503c'; ctx.fillRect(X - 1, Y - 1, 2, 2);
      // (27/11: el nombre ARRIBA del cuadro, centrado y adentro del mapa — al costado se metia en la columna de la derecha
      // o pisaba el nombre del objetivo)
      ctx.font = 'bold 6px monospace';
      const w = ctx.measureText(p.n).width, lx = Math.max(m.x + 2, Math.min(m.x + m.w - 2 - w, x - w / 2));
      nombre(p.n, Math.round(lx), Y - 18 < m.y + 6 ? Y + 24 : Y - 18, '#ffffff');
    }
  }
  // EN TIERRA NO HAY VIAJE RAPIDO (25/12): se avisa abajo del mapa, un momento
  if (aviso < 1.8) {
    ctx.font = titleFont(9); ctx.textAlign = 'center'; const txt = T('mapaEnTierra'), w = ctx.measureText(txt).width + 18, bx = Math.round(m.x + m.w / 2 - w / 2), yb = Math.round(m.y + m.h - 26);
    ctx.fillStyle = '#0a0f13'; ctx.fillRect(bx, yb, w, 17); ctx.strokeStyle = P.warn; ctx.lineWidth = 1; ctx.strokeRect(bx + 0.5, yb + 0.5, w - 1, 16);
    ctx.fillStyle = P.warn; ctx.fillText(txt, m.x + m.w / 2, yb + 12); ctx.textAlign = 'left';
  }
  // LA COLUMNA DE LA DERECHA: donde estas
  const cx = X0 + MW + 10;
  let y = 40;
  const linea = (txt, col, f = 6) => { ctx.fillStyle = col; ctx.font = uiFont('monospace', f); ctx.fillText(txt, cx, y); y += f + 3; };
  linea(T('mapaAqui'), P.acento, 7);
  linea(d.lat, P.foam); linea(d.lon, P.foam);
  linea(T('mapaAlt', { a: d.alt, s: d.suelo }), P.dim);
  linea(T('mapaRumbo', { r: d.rumbo }), P.dim);
  y += 4;
  if (d.cerca) linea(T('mapaCerca', { n: d.cerca.n, d: dec(d.cerca.d / 1000) }), P.dim, 5);
  if (d.obj && d.obj.vivo) { y += 4; linea(T('mapaObjetivo'), P.acento, 7); linea(d.obj.n + '  ' + dec(d.obj.d / 1000) + ' km', P.acento); }
  if (d.marca) { y += 4; linea(T('mapaMarca'), '#ffe14d', 7); linea(d.marca.n + '  ' + dec(d.marca.d / 1000) + ' km', '#ffe14d'); }
  if (d.cursor) { y += 4; linea(T('mapaCursor'), '#ffffff', 7); if (d.cursor.punto) linea(d.cursor.punto.n, '#ffffff'); linea(d.cursor.lat, P.foam); linea(d.cursor.lon, P.foam); linea(d.cursor.h + ' m', P.dim); }
  // QUE SE PUEDE HACER (25/12, el autor: "mejorar la UI del mapa para que se entienda que se puede hacer"; "en todos lados el grafico del boton
  // del control en uso, no texto"): una fila por accion, con su boton dibujado. Solo las que valen ahora
  const dev2 = typeof window !== 'undefined' && !!window.RASANTE_DEV, pad = padActivo();
  const L = [['W · A · S · D', 'stick izq', 'mapaLegMover'], ['← · → · Q · E', 'cruceta ◄ · cruceta ► · L1 · R1', 'mapaLegPunto'], ...(clicVa ? [['ENTER', '✕', 'mapaLegIr']] : []),
    ...(dev2 ? [['ENTER', '✕', 'mapaLegMarca'], ['I', '△', 'mapaLegIr'], ['SUPR', '□', 'mapaLegBorra']] : []), ['ESC', '◯', 'mapaLegVolver']];
  const FH = 14, alto = L.length * FH + 18, by = NH - 8 - alto, bw = NW - cx - 6;
  ctx.fillStyle = '#10171b'; ctx.fillRect(cx - 4, by, bw, alto); ctx.strokeStyle = '#3a4a52'; ctx.lineWidth = 1; ctx.strokeRect(cx - 3.5, by + 0.5, bw - 1, alto - 1);
  ctx.fillStyle = P.acento; ctx.font = uiFont('monospace', 7); ctx.fillText(T('mapaQue'), cx + 2, by + 11);
  L.forEach(([k, p, rot], i) => { ctx.globalAlpha = rot === 'mapaLegIr' && clicVa && !puede ? 0.4 : 1; const gl = glifos.glifosDe(pad ? padTexto(p) : k, pad).filter(g => g.k !== 'sep'), yy = by + 16 + i * FH, x1 = cx + 2 + Math.max(46, glifos.medir(gl, 10) + 5); glifos.dibujar(gl, cx + 2, yy, 10, t);
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.font = uiFont('monospace', 6.5); ctx.fillStyle = '#dfe7ea'; ctx.fillText(T(rot), x1, yy + 7.5); ctx.globalAlpha = 1; });
}

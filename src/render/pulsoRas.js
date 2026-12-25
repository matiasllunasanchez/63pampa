// EL PULSO DEL RASANTE, UN SOLO DIBUJO (4/12, el autor: "la aguja del toque azul debe ser igual en el juego… ambas barras
// deben ser las mismas, y el R A S A N T E tambien"): el medidor con su zona, la aguja con cabeza y punto, y la
// palabra con las letras del logo. Lo usan el demo del tutorial (render/mando.js) y el cartelito al lado del avion (render/hud.js);
// cambian solo el tamaño. Todo en la grilla de DISEÑO.
// (22/12, el autor via DEMO: "el rasante perfecto hay que mejorarlo segun la nueva UI", "y el R A S A N T E tambien"): el
// metal, el vidrio negro y la luz de los relojes (render/barra_alta.js). SIN CAJA detras de la palabra: el borde oscuro va
// pegado a cada letra. Todo lo que brilla se hornea una vez; por cuadro solo se pega.
import { ctx, labelFont, titleFont } from './ctx.js';
import { pega, barraLuz, brillo, deNoche, esSu } from './barra_alta.js';

// (22/12, el autor: "que el espacio azul sea amarillo y listo"): todo el rasante en el dorado del logo; el azul queda para el turbo
export const ORO = '#ffc441', ORO_CLARO = '#ffe7a6';
const PIE_K = 1.3;   // las estrellas y las islas, un poco mas grandes que en el logo: a este tamaño las islas eran una mancha
const METAL = [[0, '#fff3c0'], [0.3, '#ffcb52'], [0.52, '#e29a22'], [0.6, '#ffdc80'], [1, '#ffb52c']];   // el oro del logo completo: cielo, cuerpo, canto y reflejo del piso
const PIE_BAJA = 0.034, LINEA_H = 0.5;   // (22/12: "la barrita de rasante mas finita y mas abajo") cuanto baja el pie, en anchos; el alto de la linea
const RONDA = 1.9;   // s de una pasada de brillo por las estrellas y las islas
const NEGRO = '#07090a', TAU = Math.PI * 2;

/** EL MEDIDOR: un vidrio negro de w × h con su borde de metal, las marcas cada decimo y lo `lleno` (0..1) encendido en
 *  `col`. `pie` = el alto de una segunda ventana, abajo (el reloj de la racha); devuelve donde empieza. */
export function barraCaja(x, y, w, h, col = ORO, claro = ORO_CLARO, lleno = 0, marcas = true, pie = 0) {
  const b = Math.max(0.75, Math.min(1.2, h * 0.17)), sep = 0.55, alto = h + (pie ? sep + pie : 0), no = deNoche(), su = esSu();
  pega('rasMed:' + [w, h, pie, marcas].join(), x, y, w, alto, b + 0.6, (g, k) => {
    const caja = d => { g.beginPath(); g.roundRect(-d, -d, w + 2 * d, alto + 2 * d, 0.35 + d * 0.8); };
    g.fillStyle = 'rgba(0,0,0,0.5)'; caja(b + 0.4); g.fill();
    const m = g.createLinearGradient(0, -b, 0, alto + b), C = su ? ['#3a4245', '#14181a'] : no ? ['#4b4d52', '#1d1e21'] : ['#aeb8bd', '#4a5358'];
    m.addColorStop(0, C[0]); m.addColorStop(1, C[1]); g.fillStyle = m; caja(b); g.fill();
    for (const [vy, vh] of pie ? [[0, h], [h + sep, pie]] : [[0, h]]) {
      g.fillStyle = NEGRO; g.fillRect(0, vy, w, vh);
      g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(0, vy, w, 1 / k);
    }
    if (marcas) { g.fillStyle = 'rgba(214,224,228,0.42)'; const mh = Math.min(1.5, h * 0.28); for (let i = 1; i < 10; i++) g.fillRect(w * i / 10 - 0.15, h - mh, 0.3, mh); }
  });
  if (lleno) { barraLuz(x, y, w, h, lleno, col); ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = claro; ctx.fillRect(x, y, w * Math.min(1, lleno), h * 0.22); ctx.restore(); }
  return y + h + sep;
}

/** LA ZONA donde hay que tocar (de `sec0` a `sec0 + secW`, en fraccion del ancho): un acrilico encendido. */
export function sectorZona(x, y, w, h, sec0, secW, col = ORO, claro = ORO_CLARO) {
  const sw = w * secW;
  pega('rasSec:' + [sw.toFixed(2), h, col].join(), x + w * sec0, y, sw, h, 1.2, (g, k) => {
    g.save(); brillo(g, k, col, 0.9); g.fillStyle = col; g.fillRect(0, 0, sw, h); g.restore();
    const l = g.createLinearGradient(0, 0, 0, h); l.addColorStop(0, claro); l.addColorStop(0.45, col); l.addColorStop(1, col); g.fillStyle = l; g.fillRect(0, 0, sw, h);
  });
}

/** LA AGUJA: el fiel con borde oscuro, la cabeza (triangulo) arriba y el punto abajo. `ax` el centro, la barra de `y` a
 *  `y + h`; el tamaño sale del alto de la barra (8 = el del demo). */
export function agujaToque(ax, y, h, col = '#ffffff', dx = 0) {
  const k = Math.max(0.4, h / 8), y0 = y - 3 * k, y1 = y + h + 0.6 * k;
  ax += dx;
  const cabeza = d => { ctx.beginPath(); ctx.moveTo(ax - (3 + d) * k, y - (6 + d * 0.6) * k); ctx.lineTo(ax + (3 + d) * k, y - (6 + d * 0.6) * k); ctx.lineTo(ax, y - (1.6 - d * 1.2) * k); ctx.closePath(); ctx.fill(); };
  ctx.fillStyle = NEGRO; ctx.fillRect(ax - 1.15 * k, y0, 2.3 * k, y1 - y0); cabeza(1.1); ctx.beginPath(); ctx.arc(ax, y1, 1.9 * k, 0, TAU); ctx.fill();
  ctx.fillStyle = col; ctx.fillRect(ax - 0.55 * k, y0, 1.1 * k, y1 - y0); cabeza(0); ctx.beginPath(); ctx.arc(ax, y1, 1.2 * k, 0, TAU); ctx.fill();
}

// EL LOGO, POR PIEZAS (22/12, el autor: "Quizas puede ser el logo rasante? y cuando se completa se le pone la barrita de abajo y las
// 3 estrellas con las malvinas"): las siete letras, y el pie —la linea, las tres estrellas y las islas—, del MISMO dibujo de la
// portada. Se rasteriza una vez, se recorta lo opaco (cada exportacion del SVG trae otra mesa) y se corta: las letras por sus huecos,
// el pie por su lugar en el ancho.
const DIBUJO = typeof Image === 'undefined' ? null : new Image();
const PIE_LUGAR = [[0.573, 0.651], [0.67, 0.749], [0.768, 0.848], [0.855, 1]], LINEA = 0.573;   // las tres estrellas, las islas; hasta donde va la linea
let LOGO = null;   // { letras: [pieza], pie: [pieza], alto, pieY, pieH }, todo en fraccion del ancho; pieza = { c, x, y, w, h }
if (DIBUJO) {
  DIBUJO.onload = () => {
    const RW = 2400, RH = Math.round(RW * (DIBUJO.naturalHeight || 150) / (DIBUJO.naturalWidth || 300)), c = document.createElement('canvas'); c.width = RW; c.height = RH;
    const g = c.getContext('2d'); g.drawImage(DIBUJO, 0, 0, RW, RH);
    const d = g.getImageData(0, 0, RW, RH).data, tinta = (x, y) => d[(y * RW + x) * 4 + 3] > 8;
    const tiras = (n, hay) => { const r = []; let a = -1; for (let i = 0; i <= n; i++) { const si = i < n && hay(i); if (si && a < 0) a = i; if (!si && a >= 0) { r.push([a, i]); a = -1; } } return r; };
    const filas = tiras(RH, y => { for (let x = 0; x < RW; x++) if (tinta(x, y)) return true; return false; }); if (filas.length < 2) return;
    const [f, p] = [filas[0], [filas[1][0], filas[filas.length - 1][1]]], cols = (y0, y1) => tiras(RW, x => { for (let y = y0; y < y1; y++) if (tinta(x, y)) return true; return false; });
    const L = cols(...f), x0 = L[0][0], ancho = L[L.length - 1][1] - x0;
    const pieza = (a, b, y0, y1) => { const q = document.createElement('canvas'); q.width = b - a; q.height = y1 - y0; q.getContext('2d').drawImage(c, a, y0, b - a, y1 - y0, 0, 0, b - a, y1 - y0); return { c: q, x: (a - x0) / ancho, y: (y0 - f[0]) / ancho, w: (b - a) / ancho, h: (y1 - y0) / ancho }; };
    const chico = p => ({ ...p, x: 1 - (1 - p.x) * PIE_K, w: p.w * PIE_K, h: p.h * PIE_K });   // (anclado a la derecha y arriba)
    LOGO = { letras: L.map(([a, b]) => pieza(a, b, ...f)), pie: PIE_LUGAR.map(([a, b]) => pieza(Math.round(x0 + a * ancho), Math.round(x0 + b * ancho), ...p)).map(chico), alto: (f[1] - f[0]) / ancho };
  };
  DIBUJO.src = '../assets/ui/logo_rasante.svg';
}
/** Una pieza del logo de `w` de ancho, pintada: `col` (o `claro` arriba), con su borde oscuro pegado y `luz` de resplandor. */
function pieza(id, p, x, y, w, col, claro, luz, r = 0.5) {
  const pw = p.w * w, ph = p.h * w, m = 2.2, borde = 'rgba(5,8,10,0.86)';
  pega('rasLogo:' + [id, w, col, luz].join(), x + p.x * w, y + p.y * w, pw, ph, m, (g, k) => {
    const tinte = (a, b) => { const t = document.createElement('canvas'); t.width = Math.ceil(pw * k); t.height = Math.ceil(ph * k); const q = t.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(p.c, 0, 0, t.width, t.height);
      q.globalCompositeOperation = 'source-in'; const l = q.createLinearGradient(0, 0, 0, t.height); for (const [f, c] of a === METAL ? METAL : [[0, a], [0.55, b]]) l.addColorStop(f, c); q.fillStyle = l; q.fillRect(0, 0, t.width, t.height); return t; };
    const pon = (t, dx = 0, dy = 0) => g.drawImage(t, dx, dy, t.width / k, t.height / k), negro = tinte(borde, borde);
    for (let i = 0; i < 16; i++) pon(negro, Math.cos(i * TAU / 16) * r, Math.sin(i * TAU / 16) * r);
    const t = tinte(claro, col); if (luz) { g.save(); brillo(g, k, col, luz); pon(t); g.restore(); } pon(t);
  });
}
export const logoListo = () => !!LOGO;
/** LAS LETRAS DEL LOGO, de `w` de ancho: solo las primeras `nL` (22/12, el autor: "sin letras… por cada acierto aparece la R con la
 *  fuente del logo y asi"): no hay letras apagadas. `nL` con decimales = la ultima, a medio irse. `golpe` = la ultima recien puesta;
 *  `oro` = el reloj, con el logo completo en uso: metal, y los destellos de `destellos`. */
export function logoLetras(x, y, w, nL = 7, golpe = false, oro = null, hielo = false) {   // (`hielo`, 25/12: la palabra congelada)
  if (!LOGO) { if (nL >= 1) palabraLuz('RASANTE'.slice(0, Math.ceil(nL)), x + w / 2, y + w * 0.124, w * 0.15, ORO, w); return; }
  const a0 = ctx.globalAlpha;
  LOGO.letras.forEach((p, i) => {
    const a = Math.min(1, nL - i); if (a <= 0) return;
    const nueva = golpe && i === Math.ceil(nL) - 1;
    ctx.globalAlpha = a0 * a; pieza((hielo ? 'H' : oro === null ? 'L' : 'O') + i, p, x, y, w, hielo ? '#6fc4ea' : nueva ? '#fff3c4' : ORO, hielo ? '#f2fcff' : oro !== null ? METAL : nueva ? '#ffffff' : ORO_CLARO, nueva ? 1.4 : 0.7);
  });
  ctx.globalAlpha = a0;
  if (oro !== null) destellos(x, y, w, nL, oro);
}
/** LA PALABRA SE ROMPE (25/12): `s` segundos desde el error. Primero se pone roja y tiembla con la grieta puesta; despues cada letra se parte en
 *  dos y los pedazos caen girando hasta `fin`. */
export function logoRoto(x, y, w, s, avisa, fin, col = '#ff3b24', claro = '#ffb09c') {
  if (!LOGO || s >= fin) return;
  const a0 = ctx.globalAlpha, cae = Math.max(0, s - avisa * 0.45), e = cae / (fin - avisa * 0.45), abre = Math.min(1, s / 0.08) * w * 0.008;
  LOGO.letras.forEach((p, i) => {
    const cx = x + (p.x + p.w / 2) * w, cy = y + p.h * w / 2, pw = p.w * w + 3, ph = p.h * w + 3, t = Math.max(0, cae - (i * 5 % 7) * 0.035);
    for (const lado of [-1, 1]) {
      ctx.save(); ctx.globalAlpha = a0 * Math.max(0, 1 - Math.max(0, e - 0.55) / 0.45);
      const tiembla = cae > 0 ? 0 : Math.sin(s * 90 + i * 2) * w * 0.006;
      ctx.translate(cx + lado * (abre + t * w * (0.1 + 0.05 * (i % 3))) + tiembla, cy + (lado > 0 ? 0.6 : 0.4) * t * t * w * 2.6 - t * w * 0.16);
      ctx.rotate(lado * t * (1.6 + (i * 3 % 4) * 0.7));
      // la grieta: un corte en zigzag por el medio de la letra
      ctx.beginPath(); ctx.moveTo(lado * pw, -ph); ctx.lineTo(pw * 0.12, -ph); ctx.lineTo(pw * 0.12, -ph * 0.2); ctx.lineTo(-pw * 0.14, 0); ctx.lineTo(pw * 0.1, ph * 0.2); ctx.lineTo(-pw * 0.08, ph); ctx.lineTo(lado * pw, ph); ctx.closePath(); ctx.clip();
      pieza('R' + i, p, -(p.x + p.w / 2) * w, -(p.y + p.h / 2) * w, w, col, claro, 0.7); ctx.restore();
    }
  });
  ctx.globalAlpha = a0;
}
/** LOS DESTELLOS DEL ORO (22/12, el autor: "destellos brillosos de a partes como si estuviese hecho de oro el logo"): un reflejo en
 *  diagonal que cruza las letras una vez por RONDA, y chispazos sueltos que saltan de un canto a otro. El reflejo se hornea en PASOS
 *  cuadros (recortado a las letras); por cuadro se pega uno. */
const PASOS = 26, CANTOS = [[0, 0.06, 0.08], [3, 0.5, 0.04], [1, 0.42, 0.06], [5, 0.9, 0.1], [2, 0.86, 0.12], [6, 0.1, 0.08], [4, 0.94, 0.9], [0, 0.8, 0.2], [2, 0.12, 0.8], [6, 0.92, 0.94], [3, 0.1, 0.94], [5, 0.5, 0.94]];
function destellos(x, y, w, nL, t) {
  const a0 = ctx.globalAlpha, alto = LOGO.alto * w, ent = Math.floor(nL), u = LOGO.letras[Math.min(6, ent - 1)];
  const paso = Math.floor((t / RONDA % 1) / 0.62 * PASOS);
  if (ent > 0 && paso < PASOS) {
    ctx.save(); ctx.beginPath(); ctx.rect(x - 1, y - 1, (u.x + u.w) * w + 1.4, alto + 2); ctx.clip();   // solo las letras que quedan
    pega('rasOro:' + [w, paso].join(), x, y, w, alto, 0.4, (g, k) => {
      const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(alto * k); const q = c.getContext('2d'); q.imageSmoothingQuality = 'high';
      LOGO.letras.forEach(p => q.drawImage(p.c, p.x * w * k, p.y * w * k, p.w * w * k, p.h * w * k)); q.globalCompositeOperation = 'source-in';
      const cx = (-0.12 + 1.24 * paso / (PASOS - 1)) * c.width, an = c.height * 0.95, l = q.createLinearGradient(cx - an, c.height * 0.3, cx + an, c.height * 0.7);
      l.addColorStop(0, 'rgba(255,250,225,0)'); l.addColorStop(0.36, 'rgba(255,250,225,0.25)'); l.addColorStop(0.5, '#ffffff'); l.addColorStop(0.64, 'rgba(255,250,225,0.25)'); l.addColorStop(1, 'rgba(255,250,225,0)');
      q.fillStyle = l; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, 0, 0, w, alto);
    });
    ctx.restore();
  }
  for (const [cada, dur, dn] of [[0.46, 0.38, 0], [0.61, 0.42, 5]]) {   // dos chispazos a la vez, a destiempo
    const n = Math.floor(t / cada), e = (t - n * cada) / dur, [i, fx, fy] = CANTOS[(n * 5 + dn) % CANTOS.length], p = LOGO.letras[i];
    if (e < 1 && i < ent) { ctx.globalAlpha = a0 * Math.sin(e * Math.PI); chispazo(x + (p.x + p.w * fx) * w, y + p.h * fy * w, w * (0.035 + 0.045 * Math.sin(e * Math.PI))); }
  }
  ctx.globalAlpha = a0;
}
/** Un destello de cuatro puntas, de radio `r`. */
function chispazo(cx, cy, r) {
  ctx.fillStyle = '#fffbe6'; ctx.beginPath(); for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4, d = j % 2 ? r * 0.16 : r; ctx.lineTo(cx + Math.sin(an) * d, cy - Math.cos(an) * d); } ctx.closePath(); ctx.fill();
}
/** Otra palabra con la letra del logo (la Kirana, al natural), centrada en `x` y con la mayuscula de `h` de alto. */
export function palabraLogo(txt, x, y, h, ancho = 0, col = ORO, claro = ORO_CLARO) {
  const tam = h / 0.81, fuente = titleFont(tam), lista = typeof document === 'undefined' || !document.fonts || !document.fonts.check || document.fonts.check(fuente);
  let aire = tam * 0.1657;   // el aire del logo (render/estilo.js), sin su engrosado: en este tamaño quedaba gorda (22/12, el autor: "la palabra perfecto menos gorda")
  // con `ancho`, JUSTIFICADA (22/12, el autor: "justificar el PERFECTO en el ancho total de la barra"): la tinta va de punta a punta y lo que
  // se reparte es el aire entre las letras, que quedan del mismo tamaño
  ctx.save(); ctx.font = fuente; ctx.textAlign = 'left'; const m = ctx.measureText(txt), iz = m.actualBoundingBoxLeft || 0, tinta = iz + (m.actualBoundingBoxRight || m.width); ctx.restore();
  if (ancho && txt.length > 1) aire = (ancho - tinta) / (txt.length - 1);
  const W = tinta + aire * (txt.length - 1);
  pega('rasKir:' + [txt, h, col, lista, ancho].join(), x - W / 2, y, W, h, 1.2, (g, k) => {
    g.font = fuente; g.letterSpacing = aire + 'px'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    const luz = g.createLinearGradient(0, 0, 0, h); luz.addColorStop(0, claro); luz.addColorStop(0.55, col);
    const pon = () => { g.fillStyle = luz; g.fillText(txt, iz, h); };
    g.lineWidth = 0.7; g.strokeStyle = 'rgba(5,8,10,0.86)'; g.strokeText(txt, iz, h);
    g.save(); brillo(g, k, col, 0.2); pon(); g.restore(); pon();
  });
}
/** EL PIE DEL LOGO, cuando la palabra se completo: la linea es la barra que se gasta (`fr`, 0..1) y las tres estrellas y las islas
 *  brillan de a una, en oro. `y` = el de las letras; `t` = el reloj; `s` = segundos desde que se completo (entran en fila). */
export function logoPie(x, y, w, fr, t, s = 9) {
  if (!LOGO) return;
  y += PIE_BAJA * w;
  const a0 = ctx.globalAlpha, q = LOGO.pie[0], cy = y + (q.y + q.h * 0.43) * w, h = Math.max(LINEA_H, w * 0.0075), lw = (1 - (1 - LINEA) * PIE_K - 0.014) * w, entra = Math.min(1, s / 0.25);
  // la linea del logo, con su vidrio negro atras para que se vea cuanto se gasto
  pega('rasLin:' + w, x, cy - h / 2, lw, h, 1, g => { g.fillStyle = 'rgba(5,8,10,0.86)'; g.beginPath(); g.roundRect(-0.35, -0.35, lw + 0.7, h + 0.7, 0.5); g.fill(); g.fillStyle = 'rgba(255,196,65,0.22)'; g.fillRect(0, 0, lw, h); });
  barraLuz(x, cy - h / 2, lw, h, fr * entra, ORO);
  LOGO.pie.forEach((p, i) => {
    const e = Math.max(0, Math.min(1, (s - 0.2 - i * 0.12) / 0.16)); if (!e) return;
    // EL BRILLO EN FILA: una pasada cada RONDA segundos, estrella por estrella y despues las islas
    const u = (t / RONDA % 1) * 5.2 - i, b = u > 0 && u < 1.5 ? Math.sin(Math.min(1, u / 1.5) * Math.PI) : 0, golpe = Math.max(b, s < 1.2 ? 1 - Math.abs(s - 0.34 - i * 0.12) / 0.3 : 0);
    ctx.globalAlpha = a0 * e; pieza('P' + i, p, x, y, w, i === 3 ? ORO_CLARO : ORO, ORO_CLARO, 0, i === 3 ? 0.3 : 0.4);
    if (golpe > 0.02) {
      ctx.globalAlpha = a0 * Math.min(1, golpe); pieza('P' + i, p, x, y, w, '#fff3c4', '#ffffff', i === 3 ? 0.9 : 1.6, 0.3);
      const cx = x + (p.x + p.w * (i === 3 ? 0.68 : 0.5)) * w, dy = y + (p.y + p.h * (i === 3 ? 0.3 : 0.42)) * w, r = (1.2 + 1.9 * golpe) * (i === 3 ? 1.15 : 1);
      chispazo(cx, dy, r);
    }
  });
  ctx.globalAlpha = a0;
}

/** UNA PALABRA ENCENDIDA, SIN CAJA: la letra con su luz y un borde oscuro pegado. Centrada en `x`, apoyada en `y`; con `tope`
 *  se achica (nunca se estira) hasta entrar. Devuelve su ancho. */
export function palabraLuz(txt, x, y, tam, col, tope = 99) {
  ctx.save(); ctx.font = labelFont(tam); let w = ctx.measureText(txt).width; ctx.restore();
  if (w > tope) { tam *= tope / w; w = tope; }
  const fuente = labelFont(tam), W = Math.ceil(w) + 1;
  pega('rasPal:' + [txt, fuente, col].join(), x - W / 2, y - tam, W, tam * 1.2, 1.4, (g, k) => {
    g.font = fuente; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round';
    g.lineWidth = Math.max(0.9, tam * 0.3); g.strokeStyle = 'rgba(6,8,9,0.88)'; g.strokeText(txt, W / 2, tam);
    g.fillStyle = col; g.save(); brillo(g, k, col, 0.5); g.fillText(txt, W / 2, tam); g.restore(); g.fillText(txt, W / 2, tam);
  });
  return w;
}

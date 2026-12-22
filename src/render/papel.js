// EL PAPEL DE LOS MENUS (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md): en tierra, la interfaz es papel. Una sola hoja con su
// fibra, hecha una vez en un lienzo aparte; cada ficha, cinta o carta es un recorte de esa hoja.
import { ctx, SC, KSC, W as NW, H as NH } from './ctx.js';
import { UI } from '../data/palette.js';

const K = 2;
let hoja = null, album = null;
const azar = sem => () => (sem = (sem * 16807) % 2147483647) / 2147483647;
function lienzo(pinta) {
  const c = document.createElement('canvas'); c.width = NW * K; c.height = NH * K;
  const g = c.getContext('2d'); g.scale(K, K); pinta(g); return c;
}
function fibra(g, rnd, x, y, w, h, n) {
  for (let i = 0; i < n; i++) { g.fillStyle = rnd() > 0.35 ? '#e2d6bb' : '#efe7d4'; g.fillRect(x + Math.floor(rnd() * (w - 4) * K) / K, y + Math.floor(rnd() * h * K) / K, 1 + rnd() * 3, 0.5); }
}
function laHoja() {
  return hoja || (hoja = lienzo(g => { g.fillStyle = UI.papel; g.fillRect(0, 0, NW, NH); fibra(g, azar(1982), 0, 0, NW, NH, 1500); }));
}
/** Pinta papel en el rectangulo (para usar con un recorte ya puesto, o solo). */
export function papel(x, y, w, h, g = ctx) {
  const sx = Math.min(Math.max(0, x), NW - 1), sy = Math.min(Math.max(0, y), NH - 1);
  g.drawImage(laHoja(), sx * K, sy * K, Math.min(w, NW - sx) * K, Math.min(h, NH - sy) * K, x, y, w, h);
}
/** Una FICHA: papel con su sombra dura y el filo. */
export function fichaPapel(x, y, w, h, sombra = 2) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)'; ctx.fillRect(x + sombra, y + sombra, w, h);
  papel(x, y, w, h);
  ctx.fillStyle = UI.papelSombra; ctx.fillRect(x, y + h - 0.7, w, 0.7); ctx.fillRect(x + w - 0.7, y, 0.7, h);
}
/** UNA HOJA PEGADA CON CINTA (21/12, el autor, en la eleccion de avion: "aca tambien bordes ambos con cinta"): el lenguaje de
 *  la tira PEGADA en una ficha grande.
 *  CADA HOJA, DISTINTA (21/12, el autor via DEMO: "variar las posiciones de las cintas, los anchos, las hojas con irregularidades,
 *  inclinaciones, etc", "darle una pasada general a todo el juego"): de su `id` salen, siempre iguales, donde van las cintas y
 *  cuantas, su largo, ancho y angulo, el corte del borde, un canto arrancado, una punta doblada o rota y la inclinacion. Se
 *  inclina SOLO EL PAPEL, y hacia afuera: el texto, los iconos y el mouse siguen en el rectangulo (x, y, w, h).
 *    id      quien es la hoja (sin `id`, su lugar y su ancho: que no se use asi si se mueve)
 *    sin     lugares donde NO va cinta (ver LUGARES), para no tapar teclas, titulos o la hoja de al lado
 *    evita   la hoja vecina, [id, sin]: las cintas nunca quedan en los mismos lugares que las de ella
 *    dobla   false = las puntas de abajo quedan sanas
 *    cintas  puestas a mano: [[u, v, angulo], ...] en fraccion de la hoja, en vez de las que le tocan por su id
 *            ([] = sin cinta: el mismo papel y la misma sombra, suelto)
 *    afuera  cuanto se corren de la esquina; negativo, hacia adentro (21/12, el autor, en CONTRARRELOJ: "mas encima de los bordes",
 *            y en el RANKING: "qe sostienen esas cintas ?"): todas muerden la hoja lo mismo
 *    k       escala cintas y puntas (1 = la grilla de los menus; 2/3 en la grilla chica de diseño)
 *  Se hornea una vez por hoja (HOJAS) y despues es un solo drawImage. */
export function hojaPegada(x, y, w, h, { dobla = true, k = 1, id = null, sin = [], evita = null, cintas = null, afuera = -3.2 } = {}) {
  const m = ctx.getTransform(), e = m.a || SC, quien = id || 'en' + semilla(x, y, w), MG = 24 * k;
  const clave = [quien, x.toFixed(1), y.toFixed(1), w.toFixed(1), h.toFixed(1), k.toFixed(2), e, dobla, sin, evita, cintas, afuera].join('|');
  let c = HOJAS.get(clave);
  if (!c) {
    c = document.createElement('canvas'); c.width = Math.ceil((w + 2 * MG) * e); c.height = Math.ceil((h + 2 * MG) * e);
    const g = c.getContext('2d'); g.scale(e, e); g.translate(MG - x, MG - y);
    horneaHoja(g, x, y, w, h, k, rasgosHoja(quien, { sin, evita, dobla, cintas }), afuera);
    if (HOJAS.size >= 12) HOJAS.delete(HOJAS.keys().next().value);
    HOJAS.set(clave, c);
  }
  // al pixel entero de la pantalla: 1 a 1, sin volver a suavizar
  const px = Math.round(e * (x - MG) + (m.e || 0)), py = Math.round(e * (y - MG) + (m.f || 0));
  ctx.drawImage(c, (px - (m.e || 0)) / e, (py - (m.f || 0)) / e, c.width / e, c.height / e);
}
const HOJAS = new Map();
/** LOS LUGARES DE UNA CINTA: [u, v, angulo] en fraccion de la hoja. Las esquinas, cruzadas; los cantos, a lo largo hacia afuera. */
const LUGARES = {
  tl: [0, 0, -0.75], tr: [1, 0, 0.75], bl: [0, 1, 0.75], br: [1, 1, -0.75],
  t: [0.5, 0, Math.PI / 2], t1: [0.2, 0, Math.PI / 2], t2: [0.8, 0, Math.PI / 2], b: [0.5, 1, Math.PI / 2], l: [0, 0.4, 0], r: [1, 0.55, 0],
};
const PEGADAS = [['tr', 'bl'], ['tl', 'br'], ['tl', 'tr'], ['t'], ['t1', 't2'], ['tl', 'r'], ['tr', 'l'], ['tl', 'tr', 'bl'], ['t', 'bl'], ['t1', 'tr'], ['tl', 't2'], ['tl', 'tr', 'br']];
const hashHoja = s => { let n = 2166136261; for (let i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 13; n = Math.imul(n, 1540483477); return (n ^ (n >>> 15)) >>> 0; };
/** LOS RASGOS de una hoja: funcion pura de su id (la mira tools/unit.js). */
export function rasgosHoja(id, { sin = [], evita = null, dobla = true, cintas: aMano = null } = {}) {
  const puede = PEGADAS.filter(p => !p.some(q => sin.includes(q)));
  const otra = evita ? rasgosHoja(evita[0], { sin: evita[1] }).lugares.join() : '';
  const lista = puede.filter(p => p.join() !== otra);
  const rnd = azar(1 + hashHoja(id) % 2147483645); rnd(); rnd();
  const toca = lista[Math.floor(rnd() * lista.length)] || puede[0] || ['t'];
  const lugares = aMano ? aMano.map(([u, v]) => Object.keys(LUGARES).find(q => LUGARES[q][0] === u && LUGARES[q][1] === v) || '') : toca;
  const cintas = lugares.map((q, i) => ({ q, sitio: aMano ? aMano[i] : LUGARES[q], largo: 19 + rnd() * 13, ancho: 6.5 + rnd() * 3.5, giro: (rnd() - 0.5) * (aMano ? 0.1 : 0.36), corre: aMano ? 0 : (rnd() - 0.5) * 0.08, alfa: 0.76 + rnd() * 0.14 }));
  // la punta tocada: en una esquina sin cinta, doblada, rota o nada
  const libres = (dobla ? ['br', 'tr', 'bl', 'tl'] : ['tr', 'tl']).filter(q => !lugares.includes(q));
  const u = rnd(), punta = libres.length && u < 0.8 ? { q: libres[Math.floor(rnd() * libres.length)], rota: u > 0.5, p: 3.8 + rnd() * 2.4 } : null;
  const canto = rnd() < 0.45 ? Math.floor(rnd() * 4) : -1;   // el canto arrancado (0 arriba, 1 derecha, 2 abajo, 3 izquierda)
  const giro = (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.65);
  return { lugares, cintas, punta, canto, giro, sem: 1 + hashHoja(id + '*') % 2147483645 };
}
function horneaHoja(g, x, y, w, h, k, R, afuera) {
  const rnd = azar(R.sem), cx = x + w / 2, cy = y + h / 2, ang = R.giro * Math.min(0.018, 2.4 * k / Math.max(w, h));
  const co = Math.cos(ang), si = Math.sin(ang);
  // EL BORDE: un poco mas grande que el rectangulo (al girar no se mete en el texto) y apenas ondulado; el canto arrancado, con dientes
  const B = 1.1 * k, X0 = x - B, Y0 = y - B, X1 = x + w + B, Y1 = y + h + B, P = R.punta ? R.punta.p * k : 0, q = R.punta && R.punta.q;
  const esq = [['tl', X0, Y0, 1, 1], ['tr', X1, Y0, -1, 1], ['br', X1, Y1, -1, -1], ['bl', X0, Y1, 1, -1]];
  const gira = ([a, b]) => [cx + (a - cx) * co - (b - cy) * si, cy + (a - cx) * si + (b - cy) * co];
  const pts = [];
  for (let i = 0; i < 4; i++) {
    const [n0, ax, ay, sx0, sy0] = esq[i], [n1, bx, by, sx1, sy1] = esq[(i + 1) % 4], hor = i % 2 === 0, roto = R.canto === i;
    // de una esquina a la otra; la punta tocada le come `P` a los dos cantos que la tocan
    const a = hor ? [ax + (n0 === q ? sx0 * P : 0), ay] : [ax, ay + (n0 === q ? sy0 * P : 0)];
    const b = hor ? [bx + (n1 === q ? sx1 * P : 0), by] : [bx, by + (n1 === q ? sy1 * P : 0)];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / ((roto ? 1.7 : 11) * k)));
    const nx = hor ? 0 : (i === 1 ? 1 : -1), ny = hor ? (i === 0 ? -1 : 1) : 0;   // hacia afuera
    for (let j = 0; j <= n; j++) {
      const f = j / n, d = j === 0 || j === n ? 0 : roto ? rnd() * 1.5 * k - 0.3 * k : (rnd() - 0.4) * 0.9 * k;
      pts.push(gira([a[0] + (b[0] - a[0]) * f + nx * d, a[1] + (b[1] - a[1]) * f + ny * d]));
    }
    if (n1 === q && R.punta.rota) {   // la punta rota: el corte de un canto al otro, con dientes
      const c = hor ? [bx, by + sy1 * P] : [bx + sx1 * P, by];
      for (let j = 1; j < 5; j++) { const f = j / 5, d = (rnd() - 0.5) * 1.3 * k; pts.push(gira([b[0] + (c[0] - b[0]) * f + d, b[1] + (c[1] - b[1]) * f + d])); }
    }
  }
  const forma = (f = p => p) => { g.beginPath(); pts.forEach((p, i) => { const [a, b] = f(p); i ? g.lineTo(a, b) : g.moveTo(a, b); }); g.closePath(); };
  // la sombra crece hacia abajo a la derecha: la hoja despegada
  const s = g.createLinearGradient(x, y, x + w, y + h); s.addColorStop(0, 'rgba(0,0,0,0.25)'); s.addColorStop(1, 'rgba(0,0,0,0.6)');
  g.save(); g.filter = 'blur(' + (1.5 * k * KSC) + 'px)'; g.fillStyle = s;
  forma(([a, b]) => [a + k * (1 + 2 * (a - x) / w), b + k * (1 + 2 * (b - y) / h)]); g.fill(); g.restore();
  g.save(); forma(); g.clip(); papel(x - 5 * k, y - 5 * k, w + 10 * k, h + 10 * k, g); amarilleo(x, y, w, h, rnd, g); g.restore();
  forma(); g.strokeStyle = 'rgba(90, 70, 40, 0.35)'; g.lineWidth = 0.5 * k; g.stroke();
  if (R.punta && !R.punta.rota) {   // el dorso del doblez
    const [, ex, ey, sx, sy] = esq.find(c => c[0] === q);
    g.fillStyle = UI.papelSombra; g.beginPath();
    [[ex, ey + sy * P], [ex + sx * P, ey + sy * P], [ex + sx * P, ey]].map(gira).forEach(([a, b], i) => i ? g.lineTo(a, b) : g.moveTo(a, b)); g.closePath(); g.fill(); g.stroke();
  }
  for (const c of R.cintas) {
    const [u, v, a] = c.sitio, corner = u % 1 === 0 && v % 1 === 0, su = u === 0 ? -1 : u === 1 ? 1 : 0, sv = v === 0 ? -1 : v === 1 ? 1 : 0;
    // en la esquina, cruzando los dos bordes (`afuera`); en el canto, a lo largo hacia afuera: adentro quedan 4
    const largo = corner ? c.largo : c.largo * 0.6, f = corner ? afuera : largo / 2 - 4;
    const p = gira([x + (corner ? u : u + (su ? 0 : c.corre)) * w + su * f * k, y + (corner ? v : v + (sv ? 0 : c.corre)) * h + sv * f * k]);
    cintaAncha(p[0], p[1], a + ang + c.giro, k, { g, largo, ancho: c.ancho, alfa: c.alfa });
  }
}
/** UNA CINTA ANCHA de las de hojaPegada, centrada en (cx, cy) y girada `a` (21/12: tambien la estampita del album, "como para que
 *  parezca 'pegada' a la hoja"). */
export function cintaAncha(cx, cy, a, k = 1, { g = ctx, largo = 26, ancho = 8, alfa = 0.85 } = {}) {
  g.save(); g.translate(cx, cy); g.rotate(a);
  const tw = largo * k, th = ancho * k;
  g.fillStyle = 'rgba(0, 0, 0, 0.18)'; g.fillRect(-tw / 2 + 0.5 * k, -th / 2 + 0.5 * k, tw, th);
  g.fillStyle = `rgba(226, 212, 170, ${alfa})`; g.fillRect(-tw / 2, -th / 2, tw, th);
  g.fillStyle = 'rgba(255, 255, 255, 0.14)'; g.fillRect(-tw / 2, -th / 2, tw, 0.6 * k);
  g.restore();
}
// UNA TIRA POR PROFUNDIDAD (21/12, el autor: "El efecto de hoja en cada item de mision podria estar mejor ?", y despues de
// jugarlo: "este estilo creo qe me gusta mas que la cinta en ESTE PRIMER MENU, luego en los menues dentro dejemos el de cita,
// y en el mas adelante el recortado mal"): el menu principal, la de siempre (puntas dentadas); un nivel adentro, B = PEGADA
// (corte limpio, una tirita de cinta de enmascarar y la punta levantada); mas adentro, A = RECORTADA (bordes rotos, torcida,
// sombra blanda, amarillo distinto por fila).
const semilla = (x, y, w) => 1 + ((Math.round(x) * 73856093) ^ (Math.round(y) * 19349663) ^ (Math.round(w) * 83492791)) % 2147483646;
/** El amarilleo de cada tira: el mismo papel, un poco mas viejo o mas nuevo segun la fila. */
function amarilleo(x, y, w, h, rnd, c = ctx) {
  c.fillStyle = `rgba(170, 125, 45, ${0.05 + rnd() * 0.12})`; c.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = c.createLinearGradient(x, 0, x + w, 0);   // las puntas, mas tocadas
  g.addColorStop(0, 'rgba(120, 85, 30, 0.22)'); g.addColorStop(0.08, 'rgba(120, 85, 30, 0)'); g.addColorStop(0.92, 'rgba(120, 85, 30, 0)'); g.addColorStop(1, 'rgba(120, 85, 30, 0.22)');
  c.fillStyle = g; c.fillRect(x - 3, y - 3, w + 6, h + 6);
}
// LA LETRA SIEMPRE ADENTRO DEL PAPEL (21/12, el autor, con el titulo de VIDEO asomando por arriba de la tira: "arregla"): la tira
// gira sobre su centro y la letra va derecha, asi que en una fila ancha las puntas suben y bajan (w / 2) · ang. El que llama
// pasa el rectangulo que tiene que quedar TAPADO; aca la inclinacion se limita para que la punta no se corra mas de CAE_MAX
// (cuanto mas ancha, mas derecha) y el papel crece justo eso arriba y abajo.
const CAE_MAX = 1;
export function inclina(w, ang) {
  const a = Math.sign(ang) * Math.min(Math.abs(ang), CAE_MAX / Math.max(1, w / 2));
  return { ang: a, crece: Math.abs(a) * w / 2 };
}
function cintaA(x, y, w, h) {
  const rnd = azar(semilla(x, y, w)), inc = inclina(w, (rnd() - 0.5) * 0.022), ang = inc.ang, dx = (rnd() - 0.5) * 2;
  y -= inc.crece + 0.3; h += (inc.crece + 0.3) * 2;   // (0,3: lo que ondula el borde)
  // el borde: arriba y abajo apenas ondulado (corte de tijera a mano); las puntas, ROTAS, con dientes de distinto largo
  const pts = [];
  for (let u = 0; u <= w; u += 5) pts.push([x + u, y + (rnd() - 0.5) * 0.6]);
  for (let v = 0; v <= h; v += 1.2) pts.push([x + w - rnd() * 2.6, y + v]);
  for (let u = w; u >= 0; u -= 5) pts.push([x + u, y + h + (rnd() - 0.5) * 0.6]);
  for (let v = h; v >= 0; v -= 1.2) pts.push([x + rnd() * 2.6, y + v]);
  const forma = () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
  ctx.save();
  ctx.translate(x + w / 2 + dx, y + h / 2); ctx.rotate(ang); ctx.translate(-x - w / 2, -y - h / 2);
  ctx.save(); ctx.shadowColor = 'rgba(0, 0, 0, 0.55)'; ctx.shadowBlur = 4 * KSC; ctx.shadowOffsetX = KSC; ctx.shadowOffsetY = 1.5 * KSC;
  forma(); ctx.fillStyle = UI.papel; ctx.fill(); ctx.restore();
  forma(); ctx.clip(); papel(x, y, w, h); amarilleo(x, y, w, h, rnd);
  ctx.restore();
}
// COMO ESTA PEGADA CADA FILA (21/12, el autor: "quiza podemos ir poniendo cintas variables segun punto de menu para darle mas
// variedad", "qe no sea siempre la misma inclinacion"): un modo por punto del menu, fijo para esa fila y distinto del de las
// vecinas. `ang`: la inclinacion de la tira (rad; poca, que la letra va derecha). `tiras`: [punta, alto, corre, giro, largo,
// ancho] — punta 0 = izquierda, 1 = derecha; alto 0 = arriba, 1 = abajo; corre = px hacia adentro; largo 0 = el alto de la fila.
// Nada pisa la letra: a la izquierda viven en el margen (la letra arranca 14 px adentro) y a la derecha, solo en la esquina.
const PEGADOS = [
  { ang: -0.007, tiras: [[0, 0.5, 3, 0.24, 0, 7]] },                                  // la de siempre, cruzada
  { ang: 0.012, tiras: [[0, 0, 1.5, 0.72, 15, 6], [1, 0, 1, -0.8, 13, 5.5]] },        // las dos esquinas de arriba
  { ang: 0.004, tiras: [[0, 0.5, 2.5, -0.17, 0, 8]] },                                // cruzada para el otro lado, mas ancha
  { ang: -0.013, tiras: [[0, 0, 1.5, 0.95, 13, 5.5], [0, 1, 1.5, -0.6, 14, 5.5]] },   // las dos esquinas de la izquierda
  { ang: 0.009, tiras: [[0, 0.5, 2, 0.05, 0, 6], [1, 0, 1, -0.55, 14, 6]] },          // casi derecha, y una esquina
  { ang: -0.003, tiras: [[0, 0.5, 2.5, 0.36, 0, 5.5], [0, 0.5, 2.5, -0.3, 0, 5.5]] }, // dos cruzadas en X
];
function cintaB(x, y, w, h, variante = 0) {
  // (21/12, el autor: "todos los qe usen la cinta, corramoslos un poco a la derecha para q no se superponga el titulo"): la tira
  // arranca 5 mas a la izquierda y la tirita de cinta va en ese margen, asi no pisa la letra (que queda en su columna de siempre)
  x -= 5; w += 5;
  const rnd = azar(semilla(x, y, w)), pega = PEGADOS[variante % PEGADOS.length], inc = inclina(w, pega.ang), ang = inc.ang;
  y -= inc.crece; h += inc.crece * 2;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2); ctx.rotate(ang); ctx.translate(-x - w / 2, -y - h / 2);
  // la sombra: pegada a la izquierda (casi nada), despegada a la derecha (la punta levantada proyecta mas)
  const s = ctx.createLinearGradient(x, 0, x + w, 0); s.addColorStop(0, 'rgba(0,0,0,0.25)'); s.addColorStop(0.7, 'rgba(0,0,0,0.4)'); s.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.save(); ctx.filter = 'blur(' + 1.5 * KSC + 'px)'; ctx.fillStyle = s;
  ctx.beginPath(); ctx.moveTo(x + 1, y + 1); ctx.lineTo(x + w + 1, y + 1.5); ctx.lineTo(x + w + 3, y + h + 3); ctx.lineTo(x + 1, y + h + 1.2); ctx.closePath(); ctx.fill(); ctx.restore();
  // el papel, con la punta de abajo a la derecha doblada para arriba
  const p = 4.5;
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - p); ctx.lineTo(x + w - p, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.clip();
  papel(x, y, w, h); amarilleo(x, y, w, h, rnd); ctx.restore();
  ctx.fillStyle = UI.papelSombra; ctx.beginPath(); ctx.moveTo(x + w, y + h - p); ctx.lineTo(x + w - p, y + h - p); ctx.lineTo(x + w - p, y + h); ctx.closePath(); ctx.fill();   // el dorso del doblez
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.35)'; ctx.lineWidth = 0.5; ctx.stroke();
  // las tiritas de cinta de enmascarar, segun como este pegada esta fila
  for (const [u, v, corre, giro, largo, an] of pega.tiras) {
    const L = largo || h + 3;
    ctx.save(); ctx.translate(u ? x + w - corre : x + corre, y + v * h); ctx.rotate(giro);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'; ctx.fillRect(-an / 2 + 0.5, -L / 2 + 0.5, an, L);
    ctx.fillStyle = 'rgba(226, 212, 170, 0.82)'; ctx.fillRect(-an / 2, -L / 2, an, L);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'; ctx.fillRect(-an / 2, -L / 2, an, 1);
    ctx.restore();
  }
  ctx.restore();
}
/** LA CINTA de la fila marcada. `nivel` 1 (o nada): la del menu principal, cortada a mano con las puntas dentadas;
 *  2: PEGADA (los menus de adentro); 3: RECORTADA (mas adentro: el libro de vuelo y lo que sigue). */
/** `variante`: que punto del menu es (la PEGADA cambia de cintas y de inclinacion con el). */
export function cinta(x, y, w, h, nivel = 1, variante = 0) {
  if (nivel >= 3) return cintaA(x, y, w, h);
  if (nivel === 2) return cintaB(x, y, w, h, variante);
  const n = Math.max(2, Math.round(h / 3)), d = h / n;
  const forma = (dx, dy) => {
    ctx.beginPath(); ctx.moveTo(x + dx, y + dy); ctx.lineTo(x + w + dx, y + dy);
    for (let i = 0; i < n; i++) { ctx.lineTo(x + w - 1.6 + dx, y + (i + 0.5) * d + dy); ctx.lineTo(x + w + dx, y + (i + 1) * d + dy); }
    for (let i = n; i > 0; i--) { ctx.lineTo(x + dx, y + i * d + dy); ctx.lineTo(x + 1.6 + dx, y + (i - 0.5) * d + dy); }
    ctx.closePath();
  };
  ctx.save();
  forma(1.5, 1.5); ctx.fillStyle = 'rgba(0, 0, 0, 0.45)'; ctx.fill();
  forma(0, 0); ctx.clip(); papel(x, y, w, h);
  ctx.restore();
}
/** EL ALBUM ABIERTO sobre la mesa: las dos paginas y el lomo. */
export function albumAbierto() {
  if (!album) album = lienzo(g => {
    const rnd = azar(632);
    g.fillStyle = UI.mesa; g.fillRect(0, 0, NW, NH);
    for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? '#25211b' : '#171410'; g.fillRect(rnd() * NW, Math.floor(rnd() * NH * K) / K, 12 + rnd() * 60, 1); }
    const y = 5, h = NH - 25, m = 208;
    g.fillStyle = '#0c0a08'; g.fillRect(8, y + 4, NW - 12, h);
    g.fillStyle = '#4a2f22'; g.fillRect(3, y - 2, NW - 6, h + 4);              // la tapa
    for (const [x, w] of [[7, m - 7], [m, NW - 7 - m]]) {
      g.fillStyle = UI.papelSombra; g.fillRect(x, y + 1.5, w, h);
      g.fillStyle = UI.papel; g.fillRect(x, y, w, h); fibra(g, rnd, x, y, w, h, 700);
    }
    const s = g.createLinearGradient(m - 11, 0, m + 11, 0);                     // el lomo
    s.addColorStop(0, 'rgba(60, 45, 25, 0)'); s.addColorStop(0.48, 'rgba(60, 45, 25, 0.38)'); s.addColorStop(0.52, 'rgba(60, 45, 25, 0.38)'); s.addColorStop(1, 'rgba(60, 45, 25, 0)');
    g.fillStyle = s; g.fillRect(m - 11, y, 22, h);
  });
  ctx.drawImage(album, 0, 0, NW, NH);
}
/** EL VELO DE LAS LISTAS: oscuro donde va el texto, a la izquierda; a la derecha se ve la ilustracion. */
export function veloLista() {
  const g = ctx.createLinearGradient(0, 0, NW, 0);
  g.addColorStop(0, 'rgba(10, 13, 15, 0.86)'); g.addColorStop(0.38, 'rgba(10, 13, 15, 0.66)'); g.addColorStop(0.75, 'rgba(10, 13, 15, 0.22)'); g.addColorStop(1, 'rgba(10, 13, 15, 0.30)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, NW, NH);
}

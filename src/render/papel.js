// EL PAPEL DE LOS MENUS (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md): en tierra, la interfaz es papel. Una sola hoja con su
// fibra, hecha una vez en un lienzo aparte; cada ficha, cinta o carta es un recorte de esa hoja.
import { ctx, KSC, W as NW, H as NH } from './ctx.js';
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
export function papel(x, y, w, h) {
  const sx = Math.min(Math.max(0, x), NW - 1), sy = Math.min(Math.max(0, y), NH - 1);
  ctx.drawImage(laHoja(), sx * K, sy * K, Math.min(w, NW - sx) * K, Math.min(h, NH - sy) * K, x, y, w, h);
}
/** Una FICHA: papel con su sombra dura y el filo. */
export function fichaPapel(x, y, w, h, sombra = 2) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.42)'; ctx.fillRect(x + sombra, y + sombra, w, h);
  papel(x, y, w, h);
  ctx.fillStyle = UI.papelSombra; ctx.fillRect(x, y + h - 0.7, w, 0.7); ctx.fillRect(x + w - 0.7, y, 0.7, h);
}
/** UNA HOJA PEGADA CON CINTA (21/12, el autor, en la eleccion de avion: "aca tambien bordes ambos con cinta"): el lenguaje de
 *  la tira PEGADA en una ficha grande — dos tiritas de cinta de enmascarar sobre las esquinas de arriba (la mitad afuera, para
 *  no tapar nada de adentro), la sombra que crece hacia abajo a la derecha (la hoja despegada) y, con `dobla`, la punta de
 *  abajo a la derecha doblada. `k` escala cinta y doblez (1 = la grilla de los menus; 2/3 en la grilla chica de diseño). */
export function hojaPegada(x, y, w, h, { dobla = true, k = 1, cintas = null, afuera = 2 } = {}) {
  const rnd = azar(semilla(x, y, w));
  ctx.save();
  const s = ctx.createLinearGradient(x, y, x + w, y + h); s.addColorStop(0, 'rgba(0,0,0,0.25)'); s.addColorStop(1, 'rgba(0,0,0,0.6)');
  ctx.save(); ctx.filter = 'blur(' + (1.5 * k * KSC) + 'px)'; ctx.fillStyle = s;
  ctx.beginPath(); ctx.moveTo(x + k, y + k); ctx.lineTo(x + w + k, y + 1.5 * k); ctx.lineTo(x + w + 3 * k, y + h + 3 * k); ctx.lineTo(x + 1.5 * k, y + h + 1.5 * k); ctx.closePath(); ctx.fill(); ctx.restore();
  const p = dobla ? 4.5 * k : 0;
  ctx.save(); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h - p); ctx.lineTo(x + w - p, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.clip();
  papel(x, y, w, h); amarilleo(x, y, w, h, rnd); ctx.restore();
  ctx.strokeStyle = 'rgba(90, 70, 40, 0.35)'; ctx.lineWidth = 0.5 * k; ctx.stroke();
  if (dobla) { ctx.fillStyle = UI.papelSombra; ctx.beginPath(); ctx.moveTo(x + w, y + h - p); ctx.lineTo(x + w - p, y + h - p); ctx.lineTo(x + w - p, y + h); ctx.closePath(); ctx.fill(); }
  // DOS CINTAS ANCHAS EN ESQUINAS OPUESTAS (21/12, el autor via DEMO: "las cintas en los cuadrados grandes podes ponerlas mas
  // anchas y en dos extremos opuestos ?"): arriba a la derecha y abajo a la izquierda —la de abajo a la derecha queda para el
  // doblez—, cruzadas sobre la esquina y corridas un poco hacia afuera, para tapar lo menos posible de adentro
  // (`cintas`: [u, v, angulo] en fraccion de la hoja, por si alguna hoja las necesita en otro lado; `afuera`: cuanto se
  // corren de la esquina — negativo, hacia adentro: la cinta cruza los dos bordes y muerde el papel)
  for (const [u, v, a] of cintas || [[1, 0, 0.75], [0, 1, 0.75]]) {
    const fuera = afuera * k, cx = x + u * w + (u === 0 ? -fuera : u === 1 ? fuera : 0), cy = y + v * h + (v === 0 ? -fuera : v === 1 ? fuera : 0);
    cintaAncha(cx, cy, a + (rnd() - 0.5) * 0.15, k);
  }
  ctx.restore();
}
/** UNA CINTA ANCHA de las de hojaPegada, centrada en (cx, cy) y girada `a` (21/12: tambien la estampita del album, "como para que
 *  parezca 'pegada' a la hoja"). */
export function cintaAncha(cx, cy, a, k = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(a);
  const tw = 26 * k, th = 8 * k;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)'; ctx.fillRect(-tw / 2 + 0.5 * k, -th / 2 + 0.5 * k, tw, th);
  ctx.fillStyle = 'rgba(226, 212, 170, 0.85)'; ctx.fillRect(-tw / 2, -th / 2, tw, th);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)'; ctx.fillRect(-tw / 2, -th / 2, tw, 0.6 * k);
  ctx.restore();
}
// UNA TIRA POR PROFUNDIDAD (21/12, el autor: "El efecto de hoja en cada item de mision podria estar mejor ?", y despues de
// jugarlo: "este estilo creo qe me gusta mas que la cinta en ESTE PRIMER MENU, luego en los menues dentro dejemos el de cita,
// y en el mas adelante el recortado mal"): el menu principal, la de siempre (puntas dentadas); un nivel adentro, B = PEGADA
// (corte limpio, una tirita de cinta de enmascarar y la punta levantada); mas adentro, A = RECORTADA (bordes rotos, torcida,
// sombra blanda, amarillo distinto por fila).
const semilla = (x, y, w) => 1 + ((Math.round(x) * 73856093) ^ (Math.round(y) * 19349663) ^ (Math.round(w) * 83492791)) % 2147483646;
/** El amarilleo de cada tira: el mismo papel, un poco mas viejo o mas nuevo segun la fila. */
function amarilleo(x, y, w, h, rnd) {
  ctx.fillStyle = `rgba(170, 125, 45, ${0.05 + rnd() * 0.12})`; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);   // las puntas, mas tocadas
  g.addColorStop(0, 'rgba(120, 85, 30, 0.22)'); g.addColorStop(0.08, 'rgba(120, 85, 30, 0)'); g.addColorStop(0.92, 'rgba(120, 85, 30, 0)'); g.addColorStop(1, 'rgba(120, 85, 30, 0.22)');
  ctx.fillStyle = g; ctx.fillRect(x - 3, y - 3, w + 6, h + 6);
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
/** Dos tiritas de cinta de enmascarar en las esquinas de arriba de una lamina pegada. */
export function pegada(x, y, w) {
  for (const [cx, a] of [[x, -0.6], [x + w, 0.6]]) { ctx.save(); ctx.translate(cx, y); ctx.rotate(a); ctx.fillStyle = 'rgba(214, 196, 140, 0.9)'; ctx.fillRect(-7, -2.5, 14, 5); ctx.restore(); }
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

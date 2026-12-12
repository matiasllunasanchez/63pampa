// EL EXOCET PILOTABLE (5/12): el misil del Super Etendard dibujado con su hoja horneada en Blender
// (tools/blender/hojas.py `exocet_tonel`: la vuelta entera cada 10° x 9 cabeceos, 168 x 168 desde el 5/12, como la hoja 8 del avion) y la marca roja de la
// zona del buque a la que hay que embocarle. Lo usa game.js mientras `exoPil` esta activo, en lugar de drawPlane.
import { sombraVolador } from './sombras.js';
import { ctx, px, PZ, menuFont } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { hzSprite } from '../core/horizon.js';
import { PLANE_SCALE } from './plane.js';
import { blanco } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { SHEET_FW, SHEET_FH } from '../data/planes.js';
import { cuadro } from './cuadro.js';
import { luz } from './brillo.js';

const TOBERA_Y = [-5, -4, -2];   // (por fila de cabeceo de sheet.png, en px de la hoja desde el centro del cuadro: la boca de la tobera)
const hoja = new Image();
let hojaOk = false;
hoja.onload = () => { hojaOk = true; };
hoja.src = '../assets/planes/exocet/sheet.png';
// EL TONEL (5/12, el autor: "el rol del misil se ve HORRIBLE, deberia verse desde atras, tiene que tener los mismos movimientos
// que el avion, si lo rolas gira como si fuese un papel"): la vuelta entera sobre su eje horneada en Blender
// (tools/blender/hojas.py `exocet_tonel`) — 36 rolidos (cada 10°, columna c = c x 10° en sentido horario) x 9 cabeceos
// (fila 0 = trompa arriba, 4 = nivelado, 8 = trompa abajo). Se elige el cuadro del angulo: la pantalla no gira.
const TONEL_COLS = 36, TONEL_FILAS = 9;
const tonel = new Image();
let tonelOk = false;
tonel.onload = () => { tonelOk = true; };
tonel.src = '../assets/planes/exocet/tonel.png';

/** El misil en la posicion del avion. Sin la hoja cargada, una silueta minima.
 *  EL ROLIDO (5/12): los mismos giros que drawPlane — el alabeo (bank ±1 = ±60°), el tonel y las piruetas que rolan
 *  (`mvRoll`, `mvGiro`), el giro libre de Q/E (`freeRoll`) y el horizonte — sumados en un angulo que se persigue con
 *  suavizado (rola de corrido aunque el bank cambie de golpe) y se dibuja con el cuadro horneado de ese angulo. */
let rolSuave = null, cabSuave = null;
// LA ESTELA (5/12, el autor: "el exocet en primera persona DEBE tener una estela"): bocanadas que salen de la tobera y se
// quedan donde el misil paso (x, y del mundo), arrimandose a la camara mas despacio que el mundo real —a la velocidad del
// misil pasarian en un parpadeo— y abriendose y apagandose con la edad. Se curva con cada maniobra. Estado de DIBUJO.
// (5/12, + GENERAL: "la estela llena la pantalla de blanco"): con VIDA 2,1 y ACERCA 7 la bocanada llegaba a z≈0, al lado de la
// camara, y su radio (que crece con q.k) tapaba todo. Ahora no pasa de la mitad del camino a la camara (Z_MIN = PZ/2), el
// radio tiene techo (R_MAX px) y la bocanada se apaga al acercarse: un cono que se abre detras del misil, no una pared.
// (6/12, el autor: "el humo se ve por delante del misil y cuando te moves a los costados es como si fuese una vela, el
// humo tiene que ser una COLA ESTELA DETRAS perdiendose en la pantalla, y por ENCIMA del fuego"): con el tope a PZ/2 las
// bocanadas se juntaban en una bola alrededor del misil que se mecia entera al moverte. Ahora la cola es LARGA: viene de
// la tobera hacia la camara (DETRAS del misil, que se aleja) hasta Z_FIN y se pierde por abajo de la pantalla; cada
// bocanada queda en la x/y del mundo donde salio, asi que al ir de costado la cola se dobla y queda atras. La cerca de la
// camara se apaga (CERCA m antes de Z_FIN) y el radio sigue con techo (R_MAX): no vuelve la pared blanca. Se dibuja
// DESPUES de la llama (el humo encima del fuego) y la bocanada recien salida es transparente (NACE s): la boca se ve
// La camara va casi en el eje del misil: una cola que viene derecho a ella se amontona en una bola. Por eso la bocanada
// ademas CAE (m/s del mundo) con la edad: la cola se estira hacia abajo y sale por el pie de la pantalla.
const ESTELA = [], EST = { CADA: 0.012, VIDA: 1.3, Z_FIN: 2.5, CERCA: 3, CAE: 2.2, R0: 0.45, ABRE: 1.7, R_MAX: 11, NACE: 0.07 };
let estUlt = -9;
// (5/12, el autor: "con una estela de humo detras y bastante fuego, tiene que verse epico"): el humo es GORDO y con volumen
// —cada bocanada lleva su sombra abajo y su luz arriba—, sale caliente (naranja, del fuego) y se enfria a blanco y despues
// a gris sucio. `humoExocet` es la misma bocanada para el misil que vuela solo y el del escolta (render/persec.js).
export function humoExocet(x, y, r, a, edad, vida) {
  const u = Math.min(1, edad / vida);
  const caliente = Math.max(0, 1 - edad / 0.12);
  const g = Math.round(244 - 96 * u);
  ctx.globalAlpha = a * 0.55;
  ctx.fillStyle = `rgb(${g - 70},${g - 66},${g - 60})`;              // la sombra de abajo
  ctx.beginPath(); ctx.arc(x + r * 0.18, y + r * 0.28, r * 0.95, 0, 6.283); ctx.fill();
  ctx.globalAlpha = a;
  ctx.fillStyle = caliente > 0 ? `rgb(255,${Math.round(g - 60 * caliente)},${Math.round(g - 150 * caliente)})` : `rgb(${g},${g + 2},${g + 4})`;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fill();
  ctx.globalAlpha = a * 0.5;
  ctx.fillStyle = '#ffffff';                                           // la luz de arriba
  ctx.beginPath(); ctx.arc(x - r * 0.25, y - r * 0.3, r * 0.45, 0, 6.283); ctx.fill();
  ctx.globalAlpha = 1;
}
function estela(sc) {
  const t = run.t;
  if (t < estUlt || t - estUlt > 0.3) ESTELA.length = 0;   // (otro vuelo, o volvio de una pausa larga)
  if (t - estUlt >= EST.CADA) {
    ESTELA.push({ x: plane.x, y: plane.y, t, s: 0.75 + Math.random() * 0.5, dx: (Math.random() - 0.5) * 0.9, dy: Math.random() * 0.6 });
    estUlt = t;
  }
  while (ESTELA.length && t - ESTELA[0].t > EST.VIDA) ESTELA.shift();
  // (de la mas vieja a la mas nueva: la de cerca de la tobera tapa a las de atras)
  for (let i = 0; i < ESTELA.length; i++) {
    const e = ESTELA[i], edad = t - e.t, a = 1 - edad / EST.VIDA;
    const z = PZ - (PZ - EST.Z_FIN) * (edad / EST.VIDA);
    const q = proj(e.x + e.dx * edad * 2, e.y - 0.35 + e.dy * edad - EST.CAE * edad, z);
    if (q.k <= 0) continue;
    const r = Math.min(EST.R_MAX * (sc || 1), Math.max(1, (EST.R0 + edad * EST.ABRE) * e.s * q.k * 0.5 * (sc || 1)));
    const lejos = Math.min(1, (z - EST.Z_FIN) / EST.CERCA), nace = Math.min(1, edad / EST.NACE);
    humoExocet(q.x, q.y, r, (0.5 * a * a + 0.06) * a * lejos * nace, edad, EST.VIDA);
  }
}
/** LA LLAMA DEL MOTOR COHETE, vista de atras (5/12, "bastante fuego… epico"): un halo grande que suma luz, el cono de
 *  fuego naranja con lenguas que titilan, el nucleo casi blanco y chispas; derrama luz en el aire (render/brillo.js).
 *  `R` = el radio del nucleo en pixeles de pantalla. La usan el misil pilotable, el que vuela solo y el del escolta. */
export function llamaExocet(x, y, R, t = run.t) {
  const fl = 0.8 + 0.2 * Math.sin(t * 47) * Math.sin(t * 13.7);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const H = R * 7 * fl;
  const g = ctx.createRadialGradient(x, y, 0, x, y, H);
  g.addColorStop(0, 'rgba(255,190,110,0.55)'); g.addColorStop(0.35, 'rgba(255,120,40,0.28)'); g.addColorStop(1, 'rgba(200,60,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, H, 0, 6.283); ctx.fill();
  // EL CHORRO: el fuego sale de la tobera hacia la camara (de atras y apenas desde arriba, cae en pantalla): un cono largo
  // que titila, amarillo adentro y naranja afuera, mas largo con el turbo
  const L = R * (6.5 + 2.5 * Math.sin(t * 31) * Math.sin(t * 7.3)) * (run.boost ? 1.4 : 1);
  for (const [anc, col, al] of [[1.9, 'rgba(255,110,30,', 0.55], [1.2, 'rgba(255,180,70,', 0.75], [0.55, 'rgba(255,245,200,', 0.95]]) {
    const gc = ctx.createLinearGradient(x, y, x, y + L);
    gc.addColorStop(0, col + al + ')'); gc.addColorStop(1, col + '0)');
    ctx.fillStyle = gc;
    ctx.beginPath(); ctx.moveTo(x - R * anc, y); ctx.quadraticCurveTo(x - R * anc * 0.6, y + L * 0.6, x, y + L * (anc / 1.9 * 0.4 + 0.6));
    ctx.quadraticCurveTo(x + R * anc * 0.6, y + L * 0.6, x + R * anc, y); ctx.closePath(); ctx.fill();
  }
  // las LENGUAS: seis, alrededor de la boca, cada una con su latido
  for (let i = 0; i < 6; i++) {
    const an = i / 6 * 6.283 + t * 3.1, l = R * (1.6 + 0.9 * Math.abs(Math.sin(t * (23 + i * 5) + i)));
    const lx = x + Math.cos(an) * l * 0.45, ly = y + Math.sin(an) * l * 0.45;
    ctx.globalAlpha = 0.55;
    ctx.fillStyle = i % 2 ? '#ff8a2a' : '#ffb347';
    ctx.beginPath(); ctx.ellipse(lx, ly, l * 0.55, l * 0.32, an, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(x, y, R * 1.35 * fl, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(x, y, R * 0.8 * fl, 0, 6.283); ctx.fill();
  // las CHISPAS: puntos que saltan de la boca (del reloj, no del azar por cuadro: no titilan como pixeles rotos)
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 7; i++) {
    const f = (t * 2.3 + i * 0.37) % 1, an = i * 2.39 + Math.floor(t * 2.3 + i * 0.37) * 1.7;
    const d = R * (1.2 + f * 5);
    ctx.globalAlpha = 0.9 * (1 - f);
    ctx.fillRect(Math.round(x + Math.cos(an) * d), Math.round(y + Math.sin(an) * d), Math.max(1, R * 0.35), Math.max(1, R * 0.35));
  }
  ctx.restore();
  luz(ctx, x, y, R * 9, [255, 150, 70], 0.9);
}
/** Un cuadro de la hoja del TONEL del Exocet (columna = rolido cada 10°, fila = cabeceo, 4 = nivelado), centrado en
 *  (x, y) y de `w` x `h` en pantalla. Recorta el cuadro una vez (render/cuadro.js): la hoja entera es de 6048 x 1512.
 *  Devuelve false si la hoja todavia no cargo. */
export function cuadroExocet(x, y, w, h, col = 0, fila = 4) {
  if (!tonelOk) return false;
  const fw = tonel.width / TONEL_COLS, fh = tonel.height / TONEL_FILAS;
  const c = cuadro(tonel, col * fw, fila * fh, fw, fh);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = (w > fw * 0.75);
  ctx.drawImage(c, x - w / 2, y - h / 2, w, h);
  ctx.imageSmoothingEnabled = sm;
  return true;
}
/** EL EXOCET QUE VUELA SOLO (el que suelta el Super Etendard; game.js lo dibuja en el bucle de los misiles del jugador):
 *  el humo de `pm.humo` con volumen, el misil de la hoja horneada (de cola, nivelado) y la llama. `s` = su proyeccion,
 *  `k` = la escala de esa profundidad. El rocio en el agua lo sigue dibujando game.js. */
export function drawExocetVuelo(pm, s, k) {
  for (const h of pm.humo || []) {
    const hz = h.wz - run.dist;
    if (hz <= 3) continue;
    const hs = proj(h.x, h.y, hz), u = h.t / 0.9;
    humoExocet(hs.x, hs.y, Math.max(1.2, hs.k * (0.7 + u * 2.4)), 0.55 * (1 - u) + 0.05, h.t, 0.9);
  }
  const lado = Math.max(8, k * 4.2);
  if (!cuadroExocet(Math.round(s.x), Math.round(s.y), lado, lado)) return false;
  if (pm.motor) llamaExocet(s.x, s.y + lado * 0.02, Math.max(1, k * 0.32));
  return true;
}
export function drawExocet(camScale, dz = 0) {
  // `dz`: el traspaso del SE al misil (game.js exoTraspasoDz) — se dibuja mas adelante mientras la camara lo alcanza
  sombraVolador(plane.x, plane.y, PZ + dz, { f: 0.45, env: 8.5, pk: 'supere', rot: (plane.bank || 0) * Math.PI / 3 });   // (11/12: render/sombras.js)
  const s = proj(plane.x, plane.y, PZ + dz);
  const bank = Math.max(-1, Math.min(1, plane.bank || 0)), pitch = plane.pitch || 0;
  const sc = PLANE_SCALE * (camScale || 1) * (dz ? proj(0, 0, PZ + dz).k / proj(0, 0, PZ).k : 1);
  const w = SHEET_FW * sc, h = SHEET_FH * sc;
  const meta = bank * Math.PI / 3 + (run.mvRoll || 0) + (run.mvGiro || 0) + (run.freeRoll || 0) + hzSprite();
  // (la diferencia, por el camino corto: al terminar el tonel el angulo pasa de 2π a 0 y no tiene que desenrollarse)
  const dif = rolSuave == null ? 0 : Math.atan2(Math.sin(meta - rolSuave), Math.cos(meta - rolSuave));
  rolSuave = rolSuave == null || run.mv === 'tonel' ? meta : rolSuave + dif * 0.35;
  // EL CABECEO: de la fila 4 (nivelado) a la 0 / la 8 con la trompa arriba / abajo (pitch ±0.5 = los extremos), suavizado
  const cabMeta = Math.max(-1, Math.min(1, pitch / 0.5));
  cabSuave = cabSuave == null ? cabMeta : cabSuave + (cabMeta - cabSuave) * 0.25;
  ctx.save();
  ctx.translate(s.x, s.y);
  let fy;
  if (tonelOk) {
    const col = ((Math.round(rolSuave * 180 / Math.PI / 10) % TONEL_COLS) + TONEL_COLS) % TONEL_COLS;
    const fila = Math.round((1 - cabSuave) / 2 * (TONEL_FILAS - 1));
    cuadroExocet(0, 0, w, h, col, fila);   // (la hoja es al doble: el cuadro se dibuja del mismo tamaño en pantalla)
    // (la tobera esta sobre el eje del rolido: no se mueve con el giro; entre las tres filas de sheet.png, interpolada)
    const k = fila / (TONEL_FILAS - 1) * 2, i = Math.min(1, Math.floor(k));
    fy = (TOBERA_Y[i] + (TOBERA_Y[i + 1] - TOBERA_Y[i]) * (k - i)) * sc;
  } else {
    // (sin la hoja del tonel, la de antes girada en pantalla)
    const row = pitch > 0.25 ? 0 : pitch < -0.25 ? 2 : 1;
    ctx.rotate(rolSuave);
    if (hojaOk) { const hw = hoja.width / 9, hh = hoja.height / 3; ctx.drawImage(hoja, 4 * hw, row * hh, hw, hh, -w / 2, -h / 2, w, h); }
    else { px(-1.5, -6, 3, 10, '#d8d8d0'); px(-6, 1, 12, 1, '#a8a8a0'); }
    fy = TOBERA_Y[row] * sc;
  }
  // LA LLAMA del motor cohete, ENCIMA y en la boca de la tobera (la hoja la hornea a TOBERA_Y px del centro del cuadro)
  llamaExocet(0, fy, 2.4 * sc * (run.boost ? 1.35 : 1));
  ctx.restore();
  if (!dz) estela(camScale);   // (6/12: el humo ENCIMA del fuego y detras del misil — ver EST)
}

/** LA ZONA: el recuadro rojo sobre el tramo del casco elegido, con su nombre. `zona` es el indice de cuarto (0 = proa). */
export function drawZonaExo(zona, nombre) {
  if (!blanco.on || zona == null || blanco.z <= PZ) return;
  const x0 = BL.X - BL.LEN / 2 + zona * BL.LEN / 4, x1 = x0 + BL.LEN / 4;
  const a = proj(x0, blanco.base, blanco.z), b = proj(x1, blanco.base + 14, blanco.z);
  if (a.k <= 0) return;
  const l = Math.min(a.x, b.x), r = Math.max(a.x, b.x), t = Math.min(a.y, b.y), bt = Math.max(a.y, b.y);
  const on = Math.sin(run.t * 9) > -0.3;
  ctx.save();
  ctx.globalAlpha = on ? 0.95 : 0.45;
  ctx.strokeStyle = '#ff3a2a'; ctx.lineWidth = 1;
  ctx.strokeRect(Math.round(l) + 0.5, Math.round(t) + 0.5, Math.max(2, Math.round(r - l)), Math.max(2, Math.round(bt - t)));
  ctx.fillStyle = '#ff3a2a'; ctx.font = menuFont(7); ctx.textAlign = 'center';
  ctx.fillText(nombre, (l + r) / 2, t - 3);
  ctx.restore();
}

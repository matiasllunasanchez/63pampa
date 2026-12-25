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
import { SHEET_FW } from '../data/planes.js';
import { cuadro } from './cuadro.js';
import { luz } from './brillo.js';
import { upgrade } from '../core/upgrade.js';
import { exocetNuevo } from './exocet_nuevo.js';
import { danoHoja } from './exocet_dano.js';

// EL TONEL (5/12, el autor: "el rol del misil se ve HORRIBLE, deberia verse desde atras, tiene que tener los mismos movimientos
// que el avion, si lo rolas gira como si fuese un papel"): la vuelta entera sobre su eje horneada en Blender
// (tools/blender/hojas.py `exocet_tonel`) — 36 rolidos (cada 10°, columna c = c x 10° en sentido horario) x 9 cabeceos
// (fila 0 = trompa arriba, 4 = nivelado, 8 = trompa abajo). Se elige el cuadro del angulo: la pantalla no gira.
const TONEL_COLS = 36, TONEL_FILAS = 9;
const tonel = new Image();
let tonelOk = false;
tonel.onload = () => { tonelOk = true; };
tonel.src = '../assets/planes/exocet/tonel.png';
// LA HOJA DE VUELO (22/12, el autor: "el exocet todavia visualmente no me convence cuando lo estoty manejando, se siente qe es un papel
// qe esta apuntando hacia arriba"): la del misil que volas vos (tools/blender/hojas.py `exocet_vuelo`). La camara va en su eje: nivelado, la
// cola tapa casi toda la trompa y asoma apenas el lomo (la camara va un poco mas alta); cuando sube, baja o va de costado, la trompa se va para ese lado y se le ve el lomo, la panza o el flanco. Fila =
// cabeceo x 9 + guiñada, columna = rolido cada 10° de un cuarto de vuelta (el misil es igual cada 90°, la vuelta sale entera). La tobera
// esta siempre en el centro del cuadro. `CAB` y `GUI` son los angulos horneados, en grados; el nivelado es la fila 4.
const VUELO = { LADO: 120, ROL: 9, CAB: [17, 14, 11, 8, 5.5, 1.5, -3.5, -8, -13], GUI: [-16, -12, -8, -4, 0, 4, 8, 12, 16], VX: 26, VY: 13, SIGUE: 0.16, TOBERA: -4 };
const vuelo = new Image();
let vueloOk = false;
vuelo.onload = () => { vueloOk = true; };
vuelo.src = '../assets/planes/exocet/vuelo.png';

/** El misil en la posicion del avion. Sin la hoja cargada, una silueta minima.
 *  EL ROLIDO (5/12): los mismos giros que drawPlane — el alabeo (bank ±1 = ±60°), el tonel y las piruetas que rolan
 *  (`mvRoll`, `mvGiro`), el giro libre de Q/E (`freeRoll`) y el horizonte — sumados en un angulo que se persigue con
 *  suavizado (rola de corrido aunque el bank cambie de golpe) y se dibuja con el cuadro horneado de ese angulo. */
let rolSuave = null, cabSuave = null, guiSuave = 0;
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
// (22/12, "apuntando hacia arriba"): la caida la hacia parecer la columna de un cohete que despega. Ya no cae: queda a la altura por la que
// paso el misil y viene a la camara, que va mas alta — se abre hacia el pie de la pantalla por la perspectiva sola, como un camino.
const ESTELA = [], EST = { CADA: 0.012, VIDA: 1.15, Z_FIN: 2.2, CERCA: 5, CAE: 0.25, R0: 0.3, ABRE: 0.75, R_MAX: 26, NACE: 0.09 };
let estUlt = -9;
// (5/12, el autor: "con una estela de humo detras y bastante fuego, tiene que verse epico"): el humo es GORDO y con volumen
// —cada bocanada lleva su sombra abajo y su luz arriba—, sale caliente (naranja, del fuego) y queda blanco. `humoExocet` es la misma bocanada para el misil que vuela solo y el del escolta (render/persec.js).
export function humoExocet(x, y, r, a, edad, vida) {
  // (22/12, el autor, por el testimonio del piloto: "Como la estela blanca del exocet ?"): BLANCA hasta el final. Antes se enfriaba a gris
  // sucio; ahora se va porque se afina (`a`, que lo baja quien llama). La sombra, apenas azulada: el volumen sobre una nube o la espuma.
  const caliente = Math.max(0, 1 - edad / 0.1);
  ctx.globalAlpha = a * 0.3;
  ctx.fillStyle = '#b9c4ce';                                            // la sombra de abajo
  ctx.beginPath(); ctx.arc(x + r * 0.16, y + r * 0.26, r * 0.95, 0, 6.283); ctx.fill();
  ctx.globalAlpha = a;
  ctx.fillStyle = caliente > 0 ? `rgb(255,${Math.round(246 - 55 * caliente)},${Math.round(242 - 140 * caliente)})` : '#f4f5f4';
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
    // (22/12: las que faltan entre la anterior y esta, repartidas por el camino — con una sola por cuadro era un collar de bolitas)
    const u = ESTELA[ESTELA.length - 1], n = u ? Math.max(1, Math.min(8, Math.round((t - u.t) / EST.CADA))) : 1;
    for (let i = 1; i <= n; i++) {
      const f = i / n, de = u || { x: plane.x, y: plane.y, t };
      ESTELA.push({ x: de.x + (plane.x - de.x) * f, y: de.y + (plane.y - de.y) * f, t: de.t + (t - de.t) * f,
        s: 0.8 + Math.random() * 0.4, dx: (Math.random() - 0.5) * 0.5, dy: Math.random() * 0.4 });
    }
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
    humoExocet(q.x, q.y, r, (0.62 * a + 0.1) * a * lejos * nace, edad, EST.VIDA);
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
/** LA LLAMA DEL MISIL QUE VOLAS (22/12): el chorro viene HACIA LA CAMARA, no cuelga para abajo. Discos de fuego uno delante del otro,
 *  desde la boca y corridos para el lado contrario a la trompa (`dx`, `dy`: el eje del misil en pantalla), cada vez mas grandes y mas
 *  transparentes; lenguas alrededor de la boca, y el nucleo. Deja ver las alas y los timones. */
function llamaCola(x, y, R, dx, dy, t = run.t) {
  const fl = 0.86 + 0.14 * Math.sin(t * 47) * Math.sin(t * 13.7), L = run.boost ? 1.35 : 1;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const H = R * 5 * fl, g = ctx.createRadialGradient(x, y, 0, x, y, H);
  g.addColorStop(0, 'rgba(255,180,100,0.45)'); g.addColorStop(0.4, 'rgba(255,110,40,0.18)'); g.addColorStop(1, 'rgba(200,60,20,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, H, 0, 6.283); ctx.fill();
  for (let i = 5; i >= 1; i--) {                          // (el de mas cerca de la camara primero)
    const u = i / 5, lat = 1 + 0.12 * Math.sin(t * (29 + i * 7) + i), r = R * (0.95 + u * 0.95) * lat;
    const px_ = x - dx * R * 3.4 * u * L, py_ = y - dy * R * 3.4 * u * L;
    const f = ctx.createRadialGradient(px_, py_, 0, px_, py_, r);
    f.addColorStop(0, `rgba(255,${Math.round(225 - 95 * u)},${Math.round(150 - 110 * u)},${0.5 - 0.32 * u})`); f.addColorStop(1, 'rgba(255,90,20,0)');
    ctx.fillStyle = f; ctx.beginPath(); ctx.arc(px_, py_, r, 0, 6.283); ctx.fill();
  }
  for (let i = 0; i < 8; i++) {                            // las lenguas: alrededor de la boca, parejas para todos lados
    const an = i / 8 * 6.283 + t * 2.3, l = R * (0.95 + 0.7 * Math.abs(Math.sin(t * (21 + i * 5) + i * 1.7)));
    ctx.globalAlpha = 0.5; ctx.fillStyle = i % 2 ? '#ff7a22' : '#ffa53a';
    ctx.beginPath(); ctx.ellipse(x + Math.cos(an) * l * 0.55, y + Math.sin(an) * l * 0.55, l * 0.5, l * 0.24, an, 0, 6.283); ctx.fill();
  }
  ctx.globalAlpha = 0.95;
  ctx.fillStyle = '#ffc766'; ctx.beginPath(); ctx.arc(x, y, R * 0.95 * fl, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#fff8dc'; ctx.beginPath(); ctx.arc(x, y, R * 0.6 * fl, 0, 6.283); ctx.fill();
  ctx.restore();
  luz(ctx, x, y, R * 8, [255, 150, 70], 0.8);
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
  const s = proj(plane.x, plane.y, PZ + dz);
  const bank = Math.max(-1, Math.min(1, plane.bank || 0)), pitch = plane.pitch || 0;
  const sc = PLANE_SCALE * (camScale || 1) * (dz ? proj(0, 0, PZ + dz).k / proj(0, 0, PZ).k : 1);
  const meta = bank * Math.PI / 3 + (run.mvRoll || 0) + (run.mvGiro || 0) + (run.freeRoll || 0) + hzSprite();
  // (la diferencia, por el camino corto: al terminar el tonel el angulo pasa de 2π a 0 y no tiene que desenrollarse)
  const dif = rolSuave == null ? 0 : Math.atan2(Math.sin(meta - rolSuave), Math.cos(meta - rolSuave));
  rolSuave = rolSuave == null || run.mv === 'tonel' ? meta : rolSuave + dif * 0.35;
  // EL CABECEO Y LA GUIÑADA: la trompa va hacia donde el misil se mueve de verdad (el stick pesa, y la velocidad tambien), suavizados
  const cabMeta = Math.max(-1, Math.min(1, pitch / 0.5 * 0.5 + (plane.vy || 0) / VUELO.VY * 0.6));
  cabSuave = cabSuave == null ? cabMeta : cabSuave + (cabMeta - cabSuave) * VUELO.SIGUE;
  guiSuave += (Math.max(-1, Math.min(1, (plane.vx || 0) / VUELO.VX)) - guiSuave) * VUELO.SIGUE;
  sombraVolador(plane.x, plane.y, PZ + dz, { f: 0.45, env: 2.9, pk: 'exocet', rumbo: guiSuave * 0.28 });   // (11/12: render/sombras.js)
  if (upgrade('aviones')) { exocetNuevo(s, cabSuave, guiSuave, rolSuave, sc, PZ + dz); return; }   // UPGRADE (23/12): en 3D, con su fuego y su humo
  ctx.save();
  ctx.translate(s.x, s.y);
  if (vueloOk) {
    const fc = Math.round((1 - cabSuave) * 4), fg = Math.round((guiSuave + 1) * 4), f = VUELO.LADO, lado = SHEET_FW * f / 168 * sc;
    const col = ((Math.round(rolSuave * 180 / Math.PI / 10) % VUELO.ROL) + VUELO.ROL) % VUELO.ROL, y0 = VUELO.TOBERA * sc;
    const c = cuadro(vuelo, col * f, (fc * 9 + fg) * f, f, f);
    const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = lado > f * 0.75;
    ctx.drawImage(c, -lado / 2, y0 - lado / 2, lado, lado);
    ctx.imageSmoothingEnabled = sm;
    llamaCola(0, y0, 2.3 * sc * (run.boost ? 1.2 : 1), VUELO.GUI[fg] / 16, -VUELO.CAB[fc] / 16);
  } else { px(-1.5, -6, 3, 10, '#d8d8d0'); px(-6, 1, 12, 1, '#a8a8a0'); llamaCola(0, VUELO.TOBERA * sc, 2.3 * sc, 0, 0); }
  ctx.restore();
  if (!dz) estela(camScale);   // (6/12: el humo ENCIMA del fuego y detras del misil — ver EST)
  danoHoja(s.x, s.y + VUELO.TOBERA * sc, sc);   // (24/12: los golpes)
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

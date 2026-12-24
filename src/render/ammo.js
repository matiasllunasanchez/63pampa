// TRAZADORAS del cañón del avión.
//
// Antes eran un cuadrado claro mas una linea de ctx.stroke(): la linea sale ANTIALIASADA, y una
// diagonal difuminada al lado de un mundo hecho de pixeles enteros canta muchisimo. Ademas el
// cuadrado era del mismo color a 3 px del avion que a 200 m, asi que las rafagas se leian como
// una fila de puntos flotando, sin direccion ni profundidad.
//
// COMO SE DIBUJA AHORA. La estela se MUESTREA hacia atras en z y se proyecta punto por punto, en
// vez de trazar una linea entre dos extremos. De ahi salen las dos cosas que la hacen leer:
//   · la PERSPECTIVA sale sola — la cola queda gruesa cerca del avion y se afina hacia el
//     horizonte, que es como se ve una trazadora alejandose (al reves que un cometa: lo que esta
//     mas cerca de la camara es lo mas grande, aunque sea lo mas viejo);
//   · el COLOR enfria hacia atras — la cabeza es el proyectil encendido, y lo que queda detras se
//     apaga con la edad. Blanco → ambar → naranja → rojo sucio.
// Todo con px() (rects enteros): nada de strokes, nada de degrades.

import { ctx, px, PZ } from './ctx.js';
import { proj as projReal } from '../core/fx.js';
import { zVista } from '../core/blanco.js';
// LA TRAZADORA QUE VA AL BUQUE (PLAN_DEFENSAS_BUQUE) vuela mas alla de 240, y el buque se DIBUJA a la
// profundidad comprimida de `zVista`: dibujada a su z real, la bala se veia llegar al casco y seguir
// de largo antes de pegar. Hasta 200 `zVista` es la identidad: las balas de siempre no cambian.
const proj = (x, y, z) => projReal(x, y, zVista(z));
import { luzNoche } from './noche.js';
import { bocasRas } from './plane.js';
import { fuegoNuevo, trazadora, reflejoDeBala, TUYA } from './fuego_nuevo.js';
import { cfg } from '../core/state.js';

// del nucleo encendido al rescoldo. El indice 0 es la cabeza; de ahi para atras, enfriando.
const HOT = ['#fffdf2', '#ffeeb4', '#ffcf62', '#f59a2e', '#cf6418', '#8d3d10'];
const TAIL_Z = 6;    // cuanto mundo hacia atras cubre la estela
const TAIL_N = 5;    // en cuantos pedazos se parte

/** Donde estaba la bala cuando iba por `z`. Con puntería libre (`path`) la trayectoria es la recta
 *  que va del avion al punto apuntado, asi que la estela ACOMPAÑA el desvio en vez de salir recta
 *  hacia atras — se nota al disparar bien al costado. Sin path, la bala va derecho. */
function at(b, z) {
  if (!b.path) return { x: b.x, y: b.y };
  const f = (z - b.z0) / ((b.zt || 110) - b.z0);   // mismo reparto que usa la colision (systems/collision.js)
  return { x: b.x0 + (b.tx - b.x0) * f, y: Math.max(0, b.y0 + (b.ty - b.y0) * f) };
}

// LA TRAZADORA A 45° (17/12, el autor: "en rasante a 45 grados se ven feos los disparos"). Con la camara del poder la
// rafaga se veia como puntitos sueltos: la estela de 6 m apuntando al fondo se achicaba a un pixel, y la bala nacia
// en el centro del avion, tapada por el fuselaje de la hoja a 45°. Aca:
//   · NACE EN LA BOCA: el corrimiento entre la boca de la hoja (render/plane.js `bocasRas`) y donde cae en pantalla el
//     origen de la bala se achica con la perspectiva y se cierra en el punto apuntado — la rafaga sale de las raices
//     del ala y converge en la mira, como un armamento reglado;
//   · UN TRAZO RECTO: RAS_TRAZA.LARGO m de mundo de la cola a la cabeza, en pixeles enteros, que se afina y se apaga
//     hacia atras. Recien salida, la cola arranca en la boca.
const RAS_TRAZA = { LARGO: 12, N: 6, VIEJA_MS: 120, ANCHO: 0.2, CABEZA: 0.26, MIN: 2 };
const RAS_LARGO = 24;   // (23/12, UPGRADE) con el poder el avion es el doble de grande: la raya tambien
let bocasT = -2, bocasDis = null;
function bocasDiseno() {
  if (bocasRas.t < 0 || performance.now() - bocasRas.t > RAS_TRAZA.VIEJA_MS) return null;
  if (bocasT !== bocasRas.t) {
    const inv = ctx.getTransform().invertSelf();
    bocasDis = bocasRas.pts.map(p => inv.transformPoint(p));
    bocasDis.sort((a, b) => a.x - b.x);               // [izquierda, derecha]
    bocasT = bocasRas.t;
  }
  return bocasDis;
}
function trazo(a, b, w, c) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y))));
  for (let i = 0; i <= n; i++) { const t = i / n; px(Math.round(a.x + (b.x - a.x) * t - w / 2), Math.round(a.y + (b.y - a.y) * t - w / 2), w, w, c); }
}
// DONDE SE VE LA BALA cuando va por `z`, saliendo de SU boca (17/12, BOCAS en data/planes.js): el corrimiento entre la
// boca en pantalla y donde cae el origen de la bala se achica con la perspectiva y se cierra en el punto apuntado
function enBoca(b, bocas) {
  const z0 = b.z0, zt = b.zt || 110;
  const M = b.lado ? bocas[b.lado < 0 ? 0 : 1] : { x: (bocas[0].x + bocas[1].x) / 2, y: (bocas[0].y + bocas[1].y) / 2 };
  const s0 = proj(b.x0, b.y0, z0), ox = M.x - s0.x, oy = M.y - s0.y;
  return z => {
    const q = at(b, z), p = proj(q.x, q.y, z), d = Math.max(0, 1 - (z - z0) / (zt - z0)) * p.k / s0.k;
    return { x: p.x + ox * d, y: p.y + oy * d, k: p.k };
  };
}
// RECTA (17/12, el autor: los tiros salian como "firuletes"): la trazadora es UN segmento recto de la cola a la cabeza,
// a lo largo de su velocidad real — se parte en tramos solo para que se enfrie hacia atras, todos sobre la misma recta
function drawBulletRas(b, en) {
  const z0 = b.z0;
  const C = RAS_TRAZA, A = en(Math.max(z0, b.z - C.LARGO)), B = en(b.z);
  let prev = A;
  for (let i = 1; i <= C.N; i++) {
    const f = i / C.N;   // f: 0 la cola, 1 la cabeza
    const p = { x: A.x + (B.x - A.x) * f, y: A.y + (B.y - A.y) * f };
    ctx.globalAlpha = 0.15 + 0.85 * f * f;
    trazo(prev, p, Math.max(f > 0.5 ? C.MIN : 1, Math.round(B.k * C.ANCHO * (0.4 + 0.6 * f) * (b.gordo || 1))), HOT[Math.min(HOT.length - 1, Math.round((1 - f) * (HOT.length - 1)))]);
    prev = p;
  }
  ctx.globalAlpha = 1;
  const s = B, w = Math.max(C.MIN, Math.round(s.k * C.CABEZA * (b.gordo || 1)));
  ctx.globalAlpha = 0.3;
  px(s.x - w / 2 - 1, s.y - w / 2 - 1, w + 2, w + 2, HOT[2]);
  ctx.globalAlpha = 1;
  px(s.x - w / 2, s.y - w / 2, w, w, HOT[0]);
  luzNoche(ctx, s.x, s.y, 4 + s.k * 0.8, [255, 180, 90], 0.55);
}

/** Dibuja una trazadora del jugador. `b` es un elemento de core/world.js `bullets`. */
export function drawBullet(b) {
  if (!Number.isFinite(b.x + b.y + b.z)) return;   // (23/12: una bala sin posicion cortaba el cuadro de noche — luz() no la acepta)
  // (las del avion que se dibujo —traen `lado`—; las de los compañeros salen de su propio caño en el mundo)
  const bo = b.path && b.lado !== undefined ? bocasDiseno() : null;
  const en = bo ? enBoca(b, bo) : (z => { const q = at(b, z); return proj(q.x, q.y, z); });
  if (fuegoNuevo()) {   // (23/12, UPGRADE: la raya de luz, tambien con la camara a 45 grados — render/fuego_nuevo.js)
    const ras = bo && bocasRas.ras, B = en(b.z), A = en(Math.max(b.path ? b.z0 : PZ + 1, b.z - (ras ? RAS_LARGO : 9)));
    if (ras && cfg.terrain !== 'land') { const q = at(b, b.z); reflejoDeBala(proj(q.x, 0.2, b.z), q.y, B.k); }
    trazadora(B, A, TUYA, { g: (b.gordo || 1) * (ras ? 1.8 : 1), chispas: ras ? 1.8 : 1, sem: Math.round((b.x0 || 0) * 97 + (b.ty || 0) * 31) }); luzNoche(ctx, B.x, B.y, 4 + B.k * 0.8, [255, 180, 90], 0.55); return;
  }
  if (bo && bocasRas.ras) { drawBulletRas(b, en); return; }
  // ESTELA, de atras hacia adelante para que lo caliente quede encima de lo frio
  for (let i = TAIL_N; i >= 1; i--) {
    const z = b.z - (i / TAIL_N) * TAIL_Z;
    if (z <= PZ + 1) continue;                       // ese tramo todavia no salio del cañon
    const p = en(z);
    const w = Math.max(1, Math.round(p.k * 0.15 * (b.gordo || 1)));
    ctx.globalAlpha = 0.7 * (1 - i / (TAIL_N + 1));
    px(p.x - w / 2, p.y - w / 2, w, w, HOT[Math.min(HOT.length - 1, i)]);
  }
  ctx.globalAlpha = 1;

  // CABEZA: el proyectil encendido. Halo tibio + nucleo blanco. El halo va a alpha bajo y un
  // pixel mas grande: sin el, la bala lejana es un pixel suelto que se pierde contra el cielo.
  const s = en(b.z);
  const w = Math.max(1, Math.round(s.k * 0.19 * (b.gordo || 1)));   // (`gordo`: el cañon del Hercules)
  ctx.globalAlpha = 0.28;
  px(s.x - w / 2 - 1, s.y - w / 2 - 1, w + 2, w + 2, HOT[2]);
  ctx.globalAlpha = 1;
  px(s.x - w / 2, s.y - w / 2, w, w, HOT[0]);
  // DE NOCHE LA TRAZADORA ILUMINA (render/noche.js, 4/10): un halo chico que abre la oscuridad
  luzNoche(ctx, s.x, s.y, 4 + s.k * 0.8, [255, 180, 90], 0.55);
  // DESTELLO en cruz, solo BIEN de cerca (los primeros metros tras la boca). Mas lejos la cabeza
  // ya es un pixel y la cruz la volveria a engordar, que es justo lo que se estaba corrigiendo.
  if (s.k > 4.5) {
    ctx.globalAlpha = 0.5;
    px(s.x - w / 2 - 1, s.y, 1, 1, HOT[1]);
    px(s.x + w / 2, s.y, 1, 1, HOT[1]);
    ctx.globalAlpha = 1;
  }
}

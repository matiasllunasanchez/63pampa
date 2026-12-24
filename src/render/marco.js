// EL MARCO — la NIEBLA DE GUERRA de los costados del PASILLO.
//
// Tapa con un velo lo que NO es pasillo: el mundo que queda afuera del carril por donde puede
// venir algo. El carril siempre estuvo ahi (FLY_X para el avion, SPAWN_X para lo que nace), pero
// era invisible: se aprendia muriendo contra un borde que nadie dibujo nunca.
//
// DOS MODOS, y no son el mismo efecto con otro color:
//   BRUMA (blanco) — el mar se pierde en la bruma. Es el clima del Atlantico Sur y suma al mundo.
//   FOCUS (negro)  — el resto se apaga. Es una viñeta de cine: no dice nada del mundo, dice
//                    "mira aca". Para quien quiera el pasillo lo mas legible posible.
//
// LA REGLA QUE LO VUELVE HONESTO: el borde interno del velo es la PROYECCION del carril, y nunca
// la cruza. Como todo lo que puede pegarte nace dentro de SPAWN_X (y MARCO_X le suma margen para
// el ala), el velo no puede tapar un obstaculo — ni el mas extremo, ni el mas lejano. Es la
// diferencia con `cfg.fog` (systems/fog.js), que SI tapa y por eso es dificultad y no preferencia.
//
// POR QUE SE DIBUJA POR FILAS. La misma cuenta que el raster del mar (drawSea en world.js): a la
// fila `dy` bajo el horizonte le corresponde k = dy / cam.y, y con esa escala el borde del carril
// cae donde cae. Fila por fila el velo sigue la perspectiva exacta y el degradado horizontal le
// saca el filo. Un poligono con un solo degradado dejaba un canto duro en la parte donde la cuña
// se cierra — se veia el truco.

import { ctx, W, H, HOR, F } from './ctx.js';
import { cam, cfg } from '../core/state.js';
import { MARCO_X, MARCO_REACH, MARCO_A, MARCO_COL, MARCO_SKY } from '../data/tuning.js';
import { bendW, paredesTapan } from '../core/zigzag.js';
import { run } from '../core/run.js';
import { lomadasDe } from '../core/geografia.js';
import { oscuroGigante } from './world.js';
import { cieloNuevo, brumaNueva } from './cielo_nuevo.js';

// margen de dibujo hacia afuera de la pantalla: con el HORIZONTE GIRATORIO el mundo rota y las
// esquinas dejan de estar tapadas por el borde. Mismo motivo que el -70/W+140 del cielo.
const OVER = 96;

/** Color con alfa en hexa (#rrggbbaa). Mismo helper que drawVeil: el degradado necesita el alfa
 *  DENTRO del color, no en globalAlpha, porque cada parada del degradado tiene el suyo. */
// (21/12, RENDIMIENTO: ~860 strings por cuadro, dos por fila) EL MISMO texto, recordado por color y byte de alfa
const HEXA = new Map();
function hexA(c, k) {
  const b = Math.round(Math.max(0, Math.min(1, k)) * 255);
  let t = HEXA.get(c);
  if (t === undefined) { t = []; HEXA.set(c, t); }
  let v = t[b];
  if (v === undefined) { v = c + b.toString(16).padStart(2, '0'); if (b >= 0 && b <= 255) t[b] = v; }
  return v;
}

// UN DEGRADADO POR COLOR (24/12, OPTIMIZACION_24-12): de ese color a nada, entre 0 y 1; cada fila lo estira a su lugar con la transformacion.
// El alfa va en 256 escalones, asi que hay pocos distintos. Se creaban 512 por cuadro, y esa memoria hacia trabajar al recolector.
const VELOS = new Map();
function velo(col, k) {
  const c = hexA(col, k); let g = VELOS.get(c); if (g !== undefined) return g;
  if (VELOS.size > 600) VELOS.clear();   // (la luz del cielo cambia el color)
  if (c.length === 9 && c.endsWith('00')) g = null;   // no se ve: no se dibuja
  else { g = ctx.createLinearGradient(0, 0, 1, 0); g.addColorStop(0, c); g.addColorStop(1, hexA(col, 0)); }
  VELOS.set(c, g); return g;
}

/** ¿Esta activo el marco? Unico lugar del codigo que sabe que 'off' es el valor apagado. */
// ...y se apaga solo cuando hay PAREDES (zigzag Z3): la ladera ya dice donde termina el carril,
// y un velo encima de una montaña es una montaña borrosa. Con los acantilados POR TRAMO de la
// geografia (G3) se apaga solo donde estan, y con su mismo fundido (`paredesTapan`, 0..1).
// A que distancia se mira si hay acantilado: un poco adelante, asi el velo ya se esta yendo
// cuando la ladera entra en cuadro.
const MARCO_PAREDES_Z = 80;
const tapa = () => paredesTapan(run.dist + MARCO_PAREDES_Z);
// …Y LAS LOMADAS (render/colinas.js, 30/9), POR COSTADO: donde la tierra de afuera se levanta, el velo
// se aparta de ese lado — en una costa queda del lado del agua, que es donde todavia hace falta
const tapaLado = lado => Math.max(tapa(), lomadasDe(run.dist + MARCO_PAREDES_Z, lado));
const marcoOn = () => (cfg.marco === 'bruma' || cfg.marco === 'focus') && Math.min(tapaLado(-1), tapaLado(1)) < 1;

/** El velo lateral. Se dibuja DENTRO del giro del horizonte (es aire del mundo, rola con el) y
 *  ANTES del avion, la lluvia y los popups: el marco esta afuera, nunca sobre tu propio avion. */
export function drawMarco() {
  if (!marcoOn()) return;
  // (la OLA GIGANTE se come la bruma: con la pared encima no queda luz que la haga blanca — world.js oscuroGigante)
  const og = 1 - oscuroGigante();
  if (og <= 0.01) return;
  const nuevo = cfg.marco === 'bruma' && cieloNuevo(), A0 = MARCO_A[cfg.marco] * (nuevo ? 0.45 : 1);   // (22/12: mas floja, para no teñir la espuma de las olas)
  const col = nuevo ? brumaNueva() : MARCO_COL[cfg.marco], aL = A0 * (1 - tapaLado(-1)) * og, aR = A0 * (1 - tapaLado(1)) * og;
  const reachMax = W * MARCO_REACH;

  if (cam.y <= 0.1) return;   // camara al ras: la fila no tiene profundidad y la cuenta se dispara

  const M = ctx.getTransform(), { a: ma, b: mb, c: mc, d: md, e: me, f: mf } = M;
  // UNA SOLA PASADA, del cielo al primer plano. El cielo se hizo primero por bandas (ahi no hay
  // perspectiva que seguir, solo opacidad) y se veian los escalones: diez lineas horizontales
  // cruzando las sierras. Ahora comparte el bucle — y de paso empalma sin costura con el suelo,
  // que era el otro problema del corte en dos: arriba del horizonte el velo terminaba en
  // MARCO_REACH y abajo en el borde del carril, y el salto se leia como una muesca.
  for (let y = -OVER; y < H + OVER; y++) {
    const dy = y - HOR;
    // ARRIBA DEL HORIZONTE el carril no existe: k = 0 lo colapsa en el punto de fuga, que es
    // exactamente como se ve un carril infinitamente lejos. La unica diferencia es que ahi el
    // velo se APAGA hacia arriba (aFade) — las esquinas de arriba son donde vive el HUD, y
    // lavarle el fondo a los instrumentos es lo unico que este efecto no puede hacer.
    const k = Math.max(0, dy) / cam.y;                  // misma escala que la fila del mar
    // CUADRATICA y medida contra el ALTO DE PANTALLA (no contra el margen de dibujo): el velo
    // se muere rapido apenas sube del horizonte, asi que sostiene la costura de la linea y en
    // las esquinas de arriba ya no queda casi nada. Con una rampa lineal, la palabra GAS del
    // HUD quedaba sobre bruma a 0.38 y dejaba de leerse.
    const sk = dy >= 0 ? 0 : Math.min(1, -dy / HOR);
    const aFade = MARCO_SKY + (1 - MARCO_SKY) * (1 - sk) * (1 - sk);
    // EL VELO DOBLA CON EL CARRIL (zigzag Z1). Aca `k` ya ES F/z —la misma escala que el mar—,
    // asi que la profundidad de la fila sale de invertirlo. Sin esto el velo se quedaria recto
    // mientras el mundo dobla, y taparia justo el lado de adentro de la curva: exactamente lo
    // que el marco promete no hacer nunca (su regla es que jamas cruza el carril).
    const zb = k > 0.0001 ? bendW(F / k) * k : 0;
    const xL = W / 2 + (-MARCO_X - cam.x) * k + zb;    // borde IZQUIERDO del carril en pantalla
    const xR = W / 2 + (MARCO_X - cam.x) * k + zb;
    const rL = Math.min(reachMax, xL), rR = Math.min(reachMax, W - xR);
    if (rL <= 0 && rR <= 0 && dy > 0) break;            // el carril ya es mas ancho que la pantalla
    if (rL > 0) {
      // el alfa cae con lo que queda de velo: donde la cuña se cierra, en vez de terminar en una
      // astilla dura, se apaga
      const g = velo(col, aL * aFade * Math.min(1, rL / reachMax)), x0 = xL - rL;
      if (g) { ctx.setTransform(ma * rL, mb * rL, mc, md, ma * x0 + me, mb * x0 + mf); ctx.fillStyle = g; ctx.fillRect((-OVER - x0) / rL, y, (xL + OVER) / rL, 1); }
    }
    if (rR > 0) {
      const g = velo(col, aR * aFade * Math.min(1, rR / reachMax)), x0 = xR + rR;   // (espejado: de afuera hacia el carril)
      if (g) { ctx.setTransform(-ma * rR, -mb * rR, mc, md, ma * x0 + me, mb * x0 + mf); ctx.fillStyle = g; ctx.fillRect((x0 - W - OVER) / rR, y, (W + OVER - xR) / rR, 1); }
    }
  }
  ctx.setTransform(M);
}

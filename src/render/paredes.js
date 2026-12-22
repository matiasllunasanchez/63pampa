// LAS PAREDES DEL CALLEJON — las laderas a los costados del carril (PLAN_PASILLO_ZIGZAG Z3).
//
// POR QUE EXISTEN, que no es lo que parece: no son decorado. El playtest de Z2 encontro que el
// carril curvo SOLO —sobre mar abierto, plano, sin nada a los costados— MAREA. El mundo se
// inclina y el avion se corre hacia afuera, y el ojo no tiene contra que explicarlo. Las laderas
// son EL MARCO DE REFERENCIA que vuelve legible el viraje: con dos cerros pasando al lado, la
// misma inclinacion se lee como "estoy doblando" en vez de como "la pantalla se torcio".
//
// Y de paso son la CONSECUENCIA. Hasta ahora el trazado se podia ignorar; con paredes, seguir el
// camino es la regla — te salis y chocas. Es lo que el autor imaginaba desde el principio.
//
// COMO SE DIBUJA: una tira de columnas verticales a lo largo de `z`, de LEJOS A CERCA (pintor),
// cada una un cuadrilatero entre dos muestras consecutivas. La altura sale de `paredH()` en
// core/zigzag.js — la MISMA funcion que evalua la colision, que es la regla de este repo desde
// core/sea.js y core/tierra.js: lo que ves es lo que te mata.
//
// La `x` es constante en el MARCO DEL CARRIL (±ZZ_PARED_X) y toda la curvatura entra por `proj()`,
// que ya suma `bendW(z)`. Por eso las laderas doblan solas con el camino: no saben que existe el
// zigzag, igual que no lo sabe el resto del mundo.
import * as veg from './vegetacion.js';
import { ctx, px, W, H, HOR, F } from './ctx.js';
import { cam } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { pared, paredH, paredXAt, paredCara, bendW, barreraCerca } from '../core/zigzag.js';
import { alturaSuelo, sueloEn } from '../core/geografia.js';
import { theme } from './theme.js';
import { paredesPintadas } from './tierra_nueva.js';
import { ZZ_PARED_Z, ZZ_PARED_PASO, ZZ_MESETA_W, ZZ_NIEBLA_Z0, ZZ_NIEBLA_FULL,
  ZZ_PARED_X } from '../data/tuning.js';

// SOLAPE entre poligonos vecinos, en pixeles. Dos cuadrilateros que comparten un borde EXACTO no
// se tocan en el pixel: el redondeo del rasterizado deja pasar el fondo por la juntura, y a lo
// largo de toda la cresta eso se lee como UN HILO dibujado encima del cerro. Estirar medio pixel
// cada pieza sobre su vecina lo tapa, y no cuesta nada.
const SOLAPE = 0.9;

/** LA CARA DE LA LADERA ES TIERRA EXPUESTA: MARRON, no verde y no gris.
 *
 *  Dos intentos antes de acertar, y los dos por la misma confusion. El primero uso la paleta del
 *  acantilado suelto (`'cliff'`): se veia GRIS, y un cerro de Malvinas no es un farallon de piedra.
 *  El segundo la saco de `theme.land` tal cual: se veia VERDE, porque esa paleta es la del PASTO —
 *  y el pasto crece ARRIBA. Lo que se ve de costado en un talud cortado es la tierra de abajo del
 *  pasto, que es marron.
 *
 *  Asi que la cara es el tema del suelo CALENTADO hacia el marron (mas rojo, menos verde) sobre la
 *  base de `rock`, que ya es el tono mas terroso de la paleta. Sigue respondiendo al clima —de
 *  noche se apaga, con lluvia se oscurece— pero nunca se vuelve verde. El verde queda donde
 *  corresponde: la CORONA del filo y la meseta de arriba, que son pasto de verdad. */
export function caraLadera() {
  const t = theme.land;
  return {
    cuerpo: tierra(t.rock, 1.0),      // el grueso del talud: tierra
    luz: tierra(t.rock, 1.55),        // el hombro que da al sol
    som: tierra(t.rock, 0.48),        // el pie, en sombra
    veta: tierra(t.rock, 0.72),       // la veta mas oscura a media ladera
  };
}

/** Un color del tema llevado a TIERRA: se escala el brillo y se lo empuja al marron subiendo el
 *  rojo y bajando el verde. La proporcion (rojo ×1.18, verde ×0.88) es lo que separa "turba" de
 *  "pasto" sin inventar una paleta nueva que despues quede desfasada del resto del juego. */
function tierra(hex, k) {
  const v = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((v >> 16) & 255) * k * 1.18) | 0;
  const g = Math.min(255, ((v >> 8) & 255) * k * 0.88) | 0;
  const b = Math.min(255, (v & 255) * k * 0.78) | 0;
  // ⚠ DEVUELVE HEXA, no `rgb(...)`, y no es un capricho: `mez()` mezcla parseando hexadecimal, asi
  // que un `rgb(...)` le daba NaN y la ladera se dibujaba NEGRA. El color estaba bien calculado y
  // aun asi se veia mal — el bug estaba en el formato, no en el tono.
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

/** LA TIERRA DE ARRIBA sale del TEMA, no de constantes. Es la leccion de PLAN_TIERRA_COSTA T1: una
 *  paleta fija es el bug de "el suelo no tiene clima" — bajo tormenta, de noche o con sol pleno la
 *  meseta seria exactamente el mismo verde mientras el terreno de al lado cambia. Al derivarla del
 *  tema, el cerro se moja con la lluvia y se apaga de noche junto con todo lo demas, gratis.
 *
 *  ⚠ SIEMPRE `land`, NUNCA `cland`, aunque el mapa sea COSTA o MAR. Arriba de un cerro hay campo:
 *  turba, pasto y matas. La arenisca de `cland` es la PLAYA — tiene sentido al nivel del agua y
 *  ninguno en una meseta a treinta metros. Es una decision del autor y va escrita porque el codigo
 *  de al lado (la corona, la roca) si mira el terreno, y la proxima persona va a querer "unificar".*/
export function tierraArriba() {
  const t = theme.land;
  return { cerca: t.near, lejos: t.far, borde: t.tuft, corona: t.mid, mata: t.tuft, furrow: t.furrow };
}

/** LA VEGETACION DE LA MESETA: matas y algun arbol, deterministas por celda de mundo.
 *
 *  Sin esto la meseta es un plano de color liso, y un plano liso no tiene ESCALA — no se sabe si
 *  se esta a diez metros o a cien. Las matas son lo que dice a que altura vas, y de paso son lo
 *  que hace que la tierra de arriba se lea como el mismo campo que el mapa de TIERRA.
 *
 *  Determinista por posicion (hash), como el pasto y el pedrero: nada titila, y dos pasadas por
 *  el mismo cerro ven el mismo arbusto en el mismo lugar. */
function vegetacion(T, wx0, wz, camZ, gy, lado, alpha) {
  const PASO = 11;
  for (let off = 8; off < 150; off += PASO) {
    const wx = wx0 + lado * off;
    const ix = Math.round(wx / PASO), iz = Math.round(wz / PASO);
    const h1 = hash2(ix, iz);
    if (h1 < 0.55) continue;                                  // campo abierto: las matas son ralas
    const h2 = hash2(ix + 907, iz - 311);
    const s = proj(wx + (h2 - 0.5) * PASO, gy, camZ);
    if (s.x < -6 || s.x > W + 6 || s.y < HOR) continue;
    const k = s.k;
    if (k < 0.55) continue;                                   // demasiado lejos: seria un pixel sucio
    ctx.globalAlpha = alpha;
    // LA VEGETACION HORNEADA (render/vegetacion.js): matas de las islas teñidas con el clima, y en vez
    // del arbol de antes un afloramiento de piedras blancas — "en las islas no hay arboles" (el autor)
    if (h1 > 0.955 ? veg.piedras(s.x, s.y, k * 3.6, h2) : veg.mata(s.x, s.y, k * 2.3, h2, T.mata)) continue;
    if (h1 > 0.955) {
      // UN ARBOL. En Malvinas casi no hay, y por eso son raros a proposito: uno cada tanto le da
      // escala al cerro sin convertirlo en un bosque que ahi no existiria.
      const th = Math.max(2, k * 2.6), tw = Math.max(1, k * 0.45);
      px(s.x - tw / 2, s.y - th, tw, th, T.furrow);                       // tronco
      const cw = Math.max(2, k * 1.9), ch = Math.max(2, k * 1.7);
      px(s.x - cw / 2, s.y - th - ch * 0.75, cw, ch, T.corona);           // copa
      px(s.x - cw / 2, s.y - th - ch * 0.75, cw, Math.max(1, ch * 0.4), T.mata);
    } else {
      const w = Math.max(1, k * 0.75), hh = Math.max(1, k * (0.7 + h2 * 0.7));
      px(s.x - w / 2, s.y - hh, w, hh, T.corona);                         // el arbusto
      px(s.x - w / 2, s.y - hh, w, Math.max(1, hh * 0.45), T.mata);       // punta iluminada
    }
  }
}

/** hash entero → [0,1). Copia local: este modulo no puede importar de world.js. */
function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** EL COLOR DE LA NIEBLA, y acertarlo es TODO el asunto de que no se vea el corte.
 *
 *  El primer intento fundio la ladera hacia `theme.sky.horizon` — el color del CIELO — y dejaba una
 *  linea vertical clarisima. Medido en pixeles: el cerro terminaba en gris claro (152,157,152)
 *  pegado a agua oscura (18,33,35), un salto de 386. La niebla no lo escondia: lo delataba.
 *
 *  El error es de razonamiento, no de numero. La ladera se ve casi entera POR DEBAJO del horizonte
 *  —a 260 m su cresta asoma tres pixeles— asi que lo que tiene detras no es cielo: es EL MAR (o la
 *  turba). Fundirla hacia el color que el raster del terreno usa en su fila mas lejana la hace
 *  desaparecer de verdad, porque termina siendo exactamente el mismo color que lo que la rodea.
 *
 *  Es la misma fuente que dibuja esa fila (`theme.water.base0` / `theme.land.far`), asi que si
 *  algun dia cambia la paleta, cambian los dos juntos. */
// LA BRUMA DE LEJOS ES DEL AIRE, NO DEL MAR (12/12, el autor: los acantilados de lejos "se ven cortados, una franja
// plana", y recien de cerca toman su forma). Pasados los 210 m la ladera se pintaba del tono del MAR (water.base0):
// se fundia con el agua y el cerro lejano se leia como el mar levantado en una banda chata. Ahora la niebla tira al
// HORIZONTE DEL CIELO, como la bruma de las sierras del fondo (render/sierras.js): la silueta se lee clara contra el
// agua de abajo y apenas mas oscura que el cielo. NIEBLA_AIRE: cuanto del cielo (1 = se borra contra el cielo).
const NIEBLA_AIRE = 0.6;
const MESA_LEJOS = ZZ_NIEBLA_FULL;   // (la meseta lejana: ver drawParedes)
let nieblaClave = '', nieblaMemo = '';
function nieblaCol() {
  // con geografia, el suelo de la fila mas lejana es el del tramo que esta en el horizonte
  const suelo = sueloEn(run.dist + ZZ_PARED_Z) === 'land' ? theme.land.far : theme.water.base0;
  const cielo = theme.sky.horizon || suelo, clave = suelo + cielo;
  if (clave !== nieblaClave) { nieblaClave = clave; nieblaMemo = mez(suelo, cielo, NIEBLA_AIRE); }
  return nieblaMemo;
}

/** EL FILO QUE LE PASA POR DELANTE a un punto del callejon: la `y` de PANTALLA del borde de roca
 *  mas alto que cubre su columna, mirando solo lo que esta MAS CERCA que el. `null` si no lo
 *  cubre nada, y entonces el punto se ve entero.
 *
 *  ES LA MEDIA QUE FALTABA. El primer intento contestaba por si o por no —una linea de vision
 *  contra la roca, y el objeto se dibujaba o no se dibujaba—, y por eso a un cañon al que la loma
 *  le tiene que tapar SOLO LOS PIES se lo dibujaba entero: quedaba montado encima del terreno.
 *  Un obstaculo detras de un cerro casi nunca esta tapado del todo ni visible del todo; asoma. La
 *  respuesta correcta no es un booleano, es DONDE lo corta.
 *
 *  SE RECORRE LA MISMA TIRA DE COLUMNAS QUE DIBUJA LA LADERA, con la misma `paredCara` y el mismo
 *  apoyo en el terreno. Tiene que ser asi: si el filo que recorta y el filo que se pinta salieran
 *  de dos cuentas distintas, el objeto se cortaria en una linea que no esta en la pantalla — que
 *  es peor que no recortarlo.
 *
 *  EL OJO SE PUEDE PASAR APARTE (`ex`/`ey`) y la distancia volada tambien (`dv`): es lo que
 *  permite preguntarle al motor "¿y desde arriba de las crestas?" o barrer el callejon entero sin
 *  tener que volarlo. Sin eso, la unica forma de comprobar esto es mirar una captura y creerle. */
export function techoLadera(wx, camZ, ex, ey, dv) {
  const p = pared();
  if (!p || camZ <= 4) return null;
  const lado = wx >= 0 ? 1 : -1;
  const d = dv === undefined ? run.dist : dv;
  const oX = px2(wx, camZ, ex);
  let techo = null;
  // el paso es mas grueso que el del dibujo a proposito: aca no se pinta nada, se busca un borde,
  // y un error de medio metro de profundidad en el filo no se ve. Lo que si se veria es el costo.
  for (let z = 4; z < camZ; z += Math.max(6, z * 0.08)) {
    const wz = d + z;
    const h = paredH(wz, lado);
    if (h <= 0.05) continue;
    const pie = lado * paredXAt(wz, lado);
    const cre = lado * paredCara(wz, lado, h);
    const a = px2(pie, z, ex), b = px2(cre, z, ex);
    if (oX < Math.min(a, b) || oX > Math.max(a, b)) continue;   // la roca no llega a esta columna
    const gy = alturaSuelo(pie, wz);
    const y = py2(gy + h, z, ey);
    if (techo === null || y < techo) techo = y;
  }
  return techo;
}

/** proj() con el ojo puesto a mano. Son las dos mitades de core/fx.js con `cam` como parametro —
 *  no se puede usar `proj` directo porque ahi el ojo es SIEMPRE la camara, y media prueba de esto
 *  consiste justamente en mirar desde otro lado. */
const px2 = (x, z, ex) => W / 2 + (x - (ex === undefined ? cam.x : ex) + bendW(z)) * (F / z);
const py2 = (y, z, ey) => HOR + ((ey === undefined ? cam.y : ey) - y) * (F / z);

/** ¿LA LADERA TAPA UN PUNTO DEL HORIZONTE? (las luces lejanas de la noche, render/noche.js — 18/10). Un punto
 *  de PANTALLA (sx, sy) que esta lejisimos: lo tapa cualquier tramo de roca mas cerca cuya cresta quede por
 *  encima de el y cuya columna caiga del lado de la roca — la cara o la meseta de arriba, que sigue hacia
 *  afuera (`techoLadera` mira solo la cara, porque los obstaculos estan siempre adentro del carril). */
export function tapaHorizonte(sx, sy) {
  const p = pared();
  if (!p) return false;
  for (const lado of [-1, 1]) {
    for (let z = 4; z < 2000; z += Math.max(6, z * 0.08)) {
      const wz = run.dist + z, h = paredH(wz, lado);
      if (h <= 0.05) continue;
      const pie = lado * paredXAt(wz, lado), a = px2(pie, z);
      if (lado > 0 ? sx < a : sx > a) continue;                       // la columna esta adentro del carril
      if (py2(alturaSuelo(pie, wz) + h, z) <= sy) return true;
    }
  }
  return false;
}

/** ¿Hay algo que dibujar? Barato y primero: sin paredes esto no cuesta ni un `proj`. */
export const hayParedes = () => !!pared();
/** El alto con el que se DIBUJA la ladera: el de paredH, promediado sobre el tramo que cubre cada rebanada (de cerca, el mismo). */
export function altoDibujo(wz, lado, paso) {
  if (paso <= 6) return paredH(wz, lado);
  const n = Math.min(8, Math.ceil(paso / 5)); let s = 0, ok = 0;
  for (let i = 0; i < n; i++) { const hi = paredH(wz + paso * ((i + 0.5) / n - 0.5), lado); if (hi > 0.05) { s += hi; ok++; } }
  return ok * 2 > n ? s / ok : 0;
}

/** Las laderas del cuadro. Se llama despues del terreno y antes de los obstaculos.
 *
 *  ORDEN DE PINTOR: se va de lejos a cerca para que lo cercano tape lo lejano. Los OBSTACULOS se
 *  dibujan despues, o sea SIEMPRE encima — y es aceptable porque viven adentro del carril
 *  (±SPAWN_X) y las paredes estan afuera (±ZZ_PARED_X): el unico solape posible es en la banda
 *  del horizonte, donde todo mide dos pixeles. Ordenarlos de verdad exigiria meter las laderas en
 *  la misma lista ordenada por z que los obstaculos, y son 130 columnas por cuadro. */
let antesPared = null;
export const setAntesPared = f => { antesPared = f; };
// EL CERRO DE ATRAS (12/12, el autor, por DEMO: opcion (b) — "una silueta alta de mentira detras de los acantilados, solo
// dibujo"). Los acantilados miden 26 m (ZZ_PARED_H: son el choque y el techo del radar) y de lejos son pocos pixeles: se
// veian CRECER al acercarse. Detras de cada uno sube ahora un macizo de TRAS_K veces su alto, retirado hacia afuera con la
// misma ladera que sigue de la cresta, todo en BRUMA: de lejos el acantilado y su cerro son UNA MASA del color del aire
// (la niebla de `nieblaCol`), y de cerca el acantilado conserva su tierra y el cerro queda atras, palido. No choca ni
// tapa nada del juego: se dibuja antes que la ladera, que le pasa por encima.
const TRAS_K = 2.8;        // cuantas veces el alto del acantilado (en promedio: la cresta quiebra, `crestaTras`)
const TRAS_PEND = 1.7;     // cuanto se retira la cresta del cerro por metro que sube por encima del acantilado
const TRAS_BRUMA = 0.78;   // bruma minima del cerro aun de cerca (1 = color del aire)
const TRAS_SUAVE = 90;     // m: el cerro sigue al macizo, no al filo — se promedia el alto sobre este tramo
// la cresta del cerro: tres ondas largas y un quiebre corto, deterministas por metro de mundo (nada titila al avanzar)
export const crestaTras = (wz, lado) => 0.78 + 0.22 * Math.sin(wz * 0.0105 + lado * 2.1) + 0.14 * Math.sin(wz * 0.031 + lado * 5.3)
  + 0.08 * Math.sin(wz * 0.083 + lado) + 0.06 * Math.sin(wz * 0.21 + lado * 7) + 0.04 * Math.sin(wz * 0.53 + lado * 11);
export function altoTras(wz, lado) {
  let s = 0, n = 0;
  for (let i = -2; i <= 2; i++) { const h = paredH(wz + i * TRAS_SUAVE / 4, lado); s += h; n++; }
  return s / n;
}
function drawTrasfondo(dv, T, L) {
  const FOG = nieblaCol();
  for (const lado of [-1, 1]) {
    let prev = null;
    ctx.globalAlpha = 1;
    for (let camZ = ZZ_PARED_Z; camZ >= 30; camZ -= Math.max(ZZ_PARED_PASO * 2, camZ * 0.04)) {
      const wz = dv + camZ;
      const h = altoTras(wz, lado);
      if (h <= 0.5) { prev = null; continue; }
      const wx = lado * paredXAt(wz, lado);
      const gy = alturaSuelo(wx, wz);
      const wxc = lado * paredCara(wz, lado, Math.min(h, paredH(wz, lado) || h));
      const H = h * TRAS_K * crestaTras(wz, lado);
      const wxb = wxc + lado * (H - h) * TRAS_PEND;
      const pie = proj(wxc, gy + h * 0.6, camZ), cima = proj(wxb, gy + H, camZ);
      const niebla = Math.max(TRAS_BRUMA, Math.min(1, (camZ - ZZ_NIEBLA_Z0) / (ZZ_NIEBLA_FULL - ZZ_NIEBLA_Z0)));
      const medio = proj(wxc + lado * (H * 0.55 - h) * TRAS_PEND, gy + H * 0.55, camZ);
      const cur = { pie, cima, medio, niebla };
      if (prev) {
        // DOS TONOS y una veta por columna: el pie mas terroso, la mitad de arriba mas lavada por el aire (perspectiva
        // aerea dentro del mismo cerro). Las vetas son el mismo ruido de la cresta, asi no titilan
        const nb = (niebla + prev.niebla) / 2, veta = 0.06 * Math.sin(wz * 0.047 + lado * 3);
        const base = mez(mez(mez(L.cuerpo, L.som, 0.3), T.lejos, 0.35), FOG, Math.min(0.8, nb - 0.08) - veta);   // (tope: de lejos conserva su sombra, no se vuelve aire liso)
        ctx.fillStyle = base;
        quad(ctx, prev.pie.x, prev.pie.y, pie.x, pie.y, medio.x, medio.y, prev.medio.x, prev.medio.y);
        ctx.fillStyle = mez(mez(L.cuerpo, L.luz, 0.4), FOG, Math.min(0.93, nb + 0.1));
        quad(ctx, prev.medio.x, prev.medio.y + 0.5, medio.x, medio.y + 0.5, cima.x, cima.y, prev.cima.x, prev.cima.y);
        const atrasA = proj(wxb + lado * H * 2.2, gy, camZ);
        quad(ctx, prev.cima.x, prev.cima.y, cima.x, cima.y, atrasA.x, Math.max(atrasA.y, HOR), prev.atras.x, Math.max(prev.atras.y, HOR));
        cur.atras = atrasA;
      } else cur.atras = proj(wxb + lado * H * 2.2, gy, camZ);
      prev = cur;
    }
  }
}

export function drawParedes() {
  const p = pared();
  if (!p || paredesPintadas()) return;   // (22/12) las pinto la tierra nueva
  const dv = run.dist;
  const T = tierraArriba();
  const L = caraLadera();
  drawTrasfondo(dv, T, L);   // (12/12: el cerro de atras, antes que todo)

  // se marcha de LEJOS a CERCA. `prev` guarda la columna anterior para poder cerrar el
  // cuadrilatero entre las dos: dibujar cada muestra como una barra suelta deja costuras
  // verticales que titilan al avanzar (se probo, y se ve).
  // (11/12) LOS DOS LADOS JUNTOS (eran un lado entero y despues el otro): asi lo que vuela por el medio —la ola
  // gigante— entra entre rebanada y rebanada en su profundidad (`setAntesPared`, world.js)
  const prevs = { '-1': null, '1': null };
    // SE MARCHA HASTA EL HORIZONTE (ZZ_PARED_Z) y no hasta una distancia comoda: parando antes,
    // entre la ultima rebanada y la linea del horizonte queda una franja sin dibujar y por ahi se
    // ve el mar — el cerro aparece CORTADO. El paso crece con la distancia para que las columnas
    // lejanas no cuesten de mas: alla todas pintan el mismo color de niebla igual.
  for (let camZ = ZZ_PARED_Z; camZ >= 3; camZ -= Math.max(ZZ_PARED_PASO, camZ * 0.05)) {
    if (antesPared) antesPared(camZ);
    for (const lado of [-1, 1]) {
      let prev = prevs[lado];
      const wz = dv + camZ;
      // LA PARED SE MUEVE EN X con las PUNTAS DE TIERRA (Z3.b): el borde no es una recta, entra y
      // sale. Es lo que de verdad hace el callejon — el jugador zigzaguea esquivando promontorios,
      // con la camara completamente quieta.
      const wx = lado * paredXAt(wz, lado);                 // EL PIE de la ladera
      // DE LEJOS, LA CRESTA PROMEDIADA (11/12, el autor: "se ve horrible el tema de los acantilados cuando se ven de
      // lejos"). El `filo` de paredH cambia cada 7 m, y alla el paso de muestreo es de 20 a 60 m: cada rebanada caia
      // en un filo al azar y la sierra lejana salia en ALMENAS — escalones de castillo. Se promedia el alto sobre el
      // tramo que cubre la rebanada (solo el dibujo: la colision sigue con paredH tal cual, y de cerca es lo mismo)
      const paso = Math.max(ZZ_PARED_PASO, camZ * 0.05);
      let h = paredH(wz, lado);
      if (paso > 6) {
        const n = Math.min(8, Math.ceil(paso / 5));
        let s = 0, ok = 0;
        for (let i = 0; i < n; i++) { const hi = paredH(wz + paso * ((i + 0.5) / n - 0.5), lado); if (hi > 0.05) { s += hi; ok++; } }
        h = ok * 2 > n ? s / ok : 0;
      }
      if (h <= 0.05) { prevs[lado] = null; continue; }          // fuera de la ventana: el paisaje se abre
      // LA CRESTA VA MAS AFUERA QUE EL PIE — la ladera es un TALUD, no un muro. Es lo unico que de
      // verdad la saca de plana: por mucha textura que se le ponga encima, una cara VERTICAL se lee
      // como pared. Y no es dibujo: `paredCara` es la misma funcion contra la que resuelve la
      // colision, asi que el talud que ves es el talud que te mata.
      const wxc = lado * paredCara(wz, lado, h);
      // la ladera se APOYA en el terreno, como todo lo que se apoya (PLAN_TIERRA_COSTA T3). Con la
      // MISMA pregunta que el vuelo y la siembra: sin geografia es `hayRelieve ? tierraH : 0`, lo de
      // siempre; con geografia, el relieve del tramo donde cae el pie (PLAN_GEOGRAFIA G3)
      const gy = alturaSuelo(wx, wz);
      const base = proj(wx, gy, camZ);
      const top = proj(wxc, gy + h, camZ);
      if (prev) {
        // LA NIEBLA DE DISTANCIA, primero de todo: la usan la meseta Y la cara, y la meseta se
        // dibuja antes. Declararla mas abajo la dejaba en zona muerta temporal y el render se caia
        // en el primer cuadro con un ReferenceError.
        const f = Math.max(0, 1 - camZ / ZZ_NIEBLA_FULL);
        // LA NIEBLA LLEGA A 1 ANTES DEL LIMITE DE DIBUJO, y de eso depende que no se vea el corte:
        // si en el ultimo metro dibujado la ladera todavia conserva algo de su color, ahi hay un
        // canto — una linea vertical donde el terreno simplemente termina. Saturando la niebla en
        // ZZ_NIEBLA_FIN, el ultimo tramo se pinta EXACTAMENTE del color del horizonte y el corte
        // queda invisible por construccion, no por suerte.
        const niebla = Math.max(0, Math.min(1,
          (camZ - ZZ_NIEBLA_Z0) / (ZZ_NIEBLA_FULL - ZZ_NIEBLA_Z0)));
        // LA MESETA, PRIMERO (va detras de la cara: la cara le tapa el filo y el empalme queda
        // limpio). Solo se dibuja cuando LA CAMARA ESTA POR ENCIMA de esta cresta — es una
        // superficie horizontal, y desde abajo no se ve: dibujarla igual la proyectaria por encima
        // del horizonte, o sea pintando cielo. Que aparezca al trepar no es un truco: es
        // exactamente lo que pasa cuando subis lo suficiente para ver arriba del cerro.
        // ⚠ LA MESETA NO SE PUEDE SALTEAR NUNCA — SE RECORTA. Exigir que la camara este sobre LAS
        // DOS crestas del tramo (el intento anterior) evitaba el cuadro dado vuelta, pero a costa
        // de no dibujar nada en los tramos donde una cresta esta arriba y la otra abajo. Y ahi,
        // entre la cara del acantilado y la tierra de arriba, quedaba UN AGUJERO por el que se veia
        // el mar. Era mi propio arreglo el que lo abria.
        //
        // La forma correcta de una superficie horizontal que la camara no alcanza a mirar por
        // encima no es "no dibujarla": es que su borde se va AL HORIZONTE. Asi que se recortan los
        // cuatro vertices contra HOR y se dibuja siempre que quede area — el tramo de transicion
        // se llena solo, sin cuñas invertidas y sin huecos.
        {
          // EL ANCHO DE LA MESETA CRECE CON LA DISTANCIA, y sin eso hay un agujero. Con un ancho
          // FIJO de 200 unidades la meseta tapa de sobra cerca, pero a 180 m su borde exterior cae
          // en la columna 425 de una pantalla de 480: por esas 55 columnas se veia EL MAR pasando
          // por detras del cerro, cerca del horizonte y hacia afuera. Se ve mejor cuanto mas alto
          // se vuela, que es justo cuando la meseta aparece.
          //
          // Es la misma cuenta que el `halfW` del pasto en world.js: cuanto mundo hay que barrer
          // para tapar el ancho de pantalla A ESTA PROFUNDIDAD. El fijo queda como piso.
          const mesaW = Math.max(ZZ_MESETA_W, (W / 2 + 40) * camZ / F);
          const fueraA = proj(wxc + lado * mesaW, gy + h, camZ);
          const fueraB = proj(prev.wxc + lado * mesaW, gy + prev.h, prev.camZ);
          // RECORTE AL HORIZONTE: una superficie horizontal nunca se ve por encima de HOR. Con la
          // camara bajo la cresta, su borde ES el horizonte, y el cuadrilatero se aplasta contra
          // el en vez de darse vuelta.
          const yA = Math.max(fueraA.y, HOR), yB = Math.max(fueraB.y, HOR);
          const tA = Math.max(top.y, HOR), tB = Math.max(prev.top.y, HOR);
          const fM = Math.max(0, 1 - camZ / ZZ_NIEBLA_FULL);
          // SE DIBUJA SIEMPRE. El recorte contra HOR ya resuelve los tres casos solo: con la camara
          // por encima de la cresta sale la superficie normal; por debajo, los cuatro vertices caen
          // en el horizonte y el cuadrilatero queda de area cero (no pinta nada, y la cara tapa);
          // y en el tramo de TRANSICION —una cresta arriba y otra abajo— sale la cuña que llena el
          // hueco, que es justamente lo que faltaba.
          //
          // ⚠ NADA DE PONERLE UNA CONDICION DE "¿hay altura?" comparando el borde con la cresta:
          // los dos estan A LA MISMA ALTURA DE MUNDO, asi que su `y` de pantalla es IDENTICA y la
          // condicion nunca se cumple — la meseta desaparecia entera. El alto del cuadrilatero sale
          // de la diferencia de PROFUNDIDAD entre las dos columnas, no del ancho hacia afuera.
          ctx.globalAlpha = 1;                                   // opaca, como la ladera
          ctx.fillStyle = mez(mez(T.lejos, T.cerca, Math.min(1, fM * 1.6)), nieblaCol(), niebla);
          // …PERO DE LEJOS SE VA (12/12, el autor: los acantilados de lejos "se ven cortados, una franja plana"). Pasada
          // la niebla total la meseta es UN SOLO COLOR de punta a punta de la pantalla: una banda chata que tapaba el pie
          // de los cerros y los dejaba como almenas sobre una franja. Medido en Electron (sin ella la silueta se lee
          // entera); se apaga en alfa entre MESA_LEJOS y 1,5x, cuando ya es pura niebla, y cerca no cambia nada.
          const mesaA = 1 - Math.max(0, Math.min(1, (camZ - MESA_LEJOS) / (MESA_LEJOS * 0.5)));
          if (mesaA > 0.01) {
            ctx.globalAlpha = mesaA;
            quad(ctx, prev.top.x, tB + SOLAPE, top.x, tA + SOLAPE, fueraA.x, yA, fueraB.x, yB);
            ctx.globalAlpha = 1;
          }
          // EL FILO Y EL CAMPO solo cuando la camara mira POR ENCIMA de esta cresta: son detalles
          // de la superficie de arriba, y desde abajo esa superficie no se ve. Va como `if` y NO
          // como `continue` — un `continue` aca se saltearia el dibujo de LA CARA, que es lo unico
          // que no puede faltar nunca (fue el error de un minuto atras).
          if (cam.y > gy + h) {
            // NO VA UN "FILO" ADEMAS DE LA CORONA. Habia dos marcas dibujadas sobre el MISMO borde
            // —una clara aca y una oscura abajo— y dos lineas en el mismo lugar no se leen como un
            // borde: se leen como un HILO pintado encima del cerro. Queda una sola, la corona, y
            // del color del pasto de arriba, para que sea el pasto doblandose sobre el filo y no
            // una raya. El borde igual se entiende: lo marca el cambio de verde a marron.
            // …y encima, el CAMPO: matas y algun arbol. Es lo que le da escala a la meseta.
            // la vegetacion SI se desvanece con alfa: son motas de un pixel, y una mota tapada por
            // niebla y una mota que no esta se ven igual. Lo que no puede ser transparente es la
            // MASA del cerro.
            vegetacion(T, wxc, wz, camZ, gy + h, lado, 1 - niebla);
          }
        }
        // FUNDIDO CON LA DISTANCIA: la ladera se pierde en la bruma en vez de terminar en un
        // filo a 260 m. Es el mismo criterio que el `fade` del pasto.
        // (`f` y `niebla` se calculan arriba: la meseta se dibuja antes que la cara y tambien los
        //  necesita — se leian antes de existir y el render moria en el primer cuadro.)
        // ⚠ LA LADERA SE PIERDE EN LA NIEBLA, NO SE VUELVE TRANSPARENTE. Es la correccion del
        // septimo playtest y es una diferencia conceptual, no de gusto: bajando el ALFA se ve el
        // cielo A TRAVES del cerro, y un cerro no es de vidrio. Se veia el fondo pasar por adentro
        // de la montaña.
        //
        // Lo correcto es niebla de distancia: la ladera queda OPACA de punta a punta y lo que
        // cambia es su COLOR, que se funde hacia el tono del horizonte. Asi la silueta desaparece
        // exactamente igual —sin canto duro, que era el problema anterior— pero nunca se ve nada
        // por detras. Es como se pierde un cerro de verdad en la bruma.
        //
        // EL COLOR DE LA NIEBLA lo elige `nieblaCol()` — el tono del TERRENO en su fila mas
        // lejana, no el del cielo. Ahi esta la mitad del truco; la otra mitad es que la ladera
        // nunca pierde opacidad. Ver el comentario de esa funcion.
        const aBase = 1;
        const x0 = prev.base.x, x1 = base.x;
        // EL CUERPO EN TRES FRANJAS, y esto es lo que separa un CERRO de una cortina. Con un solo
        // tono plano la ladera se leia como un telon de cartulina parado al costado (primera
        // version, y se veia): no tenia ni volumen ni escala. Tres franjas horizontales —el pie en
        // sombra, el medio en roca, el hombro al sol— alcanzan, porque el ojo lee volumen por el
        // gradiente vertical mucho antes que por la textura.
        //
        // El TONO CAMBIA POR BANDA (hash sobre la profundidad): dos cerros vecinos no son el mismo
        // gris. Sin esto la sierra entera parece una sola pieza extruida.
        // EL TONO VARIA EN CONTINUO con la distancia (antes saltaba por bloques de 55 m y de 3 m, y la
        // ladera se leia en baldosas — "no quiero que se vea cuadrado", el autor 4/10)
        const tinte = 0.5 + 0.5 * Math.sin(wz / 37 + (lado > 0 ? 1.7 : 0));
        const FOG = nieblaCol();
        // cada franja se funde con la niebla POR SEPARADO: asi el volumen del cerro se sigue
        // leyendo mientras se aleja, en vez de aplanarse de golpe a un solo tono.
        const nb = c => mez(c, FOG, niebla);
        // ESTRIACION VERTICAL. Cada columna del talud se aclara o se oscurece un poco segun su
        // posicion de mundo, y como una columna ES una franja vertical, el resultado son las
        // carcavas y los regueros de una ladera erosionada. Es la textura que faltaba: los
        // manchones son horizontales, y con solo esos la cara se leia "en capas".
        // ⚠ LA CARA ES UN TALUD, ASI QUE SU X TAMBIEN INTERPOLA. Desde que la cresta se retira
        // hacia afuera (`paredCara`), el pie y la cresta NO estan en la misma columna de pantalla.
        // Los cuadrilateros de la cara se dibujaban con la x DEL PIE de punta a punta, asi que la
        // cara terminaba mas adentro que donde arranca la meseta — y entre las dos quedaba una
        // franja sin pintar por la que se veia el mundo de atras. ESE era el agujero entre la
        // pared y la tierra de arriba; se encontro pintando la ladera de magenta y la meseta de
        // cian, que es lo unico que lo hizo evidente.
        //
        // Estas cuatro funciones dan el punto de la cara a la fraccion `t` de altura, para la
        // columna anterior (p) y para esta (c). Con ellas cada franja es un TRAPECIO inclinado
        // hacia afuera, y el borde de arriba coincide exactamente con el de la meseta.
        const pX = t => prev.base.x + (prev.top.x - prev.base.x) * t;
        const pY = t => prev.base.y + (prev.top.y - prev.base.y) * t;
        const cX = t => base.x + (top.x - base.x) * t;
        const cY = t => base.y + (top.y - base.y) * t;
        const est = 0.52 + 0.3 * Math.sin(wz * 0.21 + (lado > 0 ? 2.1 : 0)) + 0.12 * Math.sin(wz * 0.57);
        const estriar = c => est < 0.42 ? mez(c, L.som, (0.42 - est) * 0.55)
          : est > 0.62 ? mez(c, L.luz, (est - 0.62) * 0.45) : c;
        const cuerpo = estriar(L.cuerpo);
        const franjas = [
          [0.00, 0.34, nb(estriar(mez(L.som, cuerpo, 0.4 + tinte * 0.2)))],   // el pie, en sombra
          [0.34, 0.72, nb(cuerpo)],                                           // el cuerpo: tierra
          [0.72, 1.00, nb(estriar(mez(cuerpo, L.luz, 0.5 + tinte * 0.3)))],   // el hombro, al sol
        ];
        // EL SOLAPE, que es lo que mata EL HILO. Dos poligonos que comparten un borde exacto no
        // se tocan en el pixel: el redondeo del rasterizado deja una costura de un pixel por la
        // que se ve el fondo, y a lo largo de toda la cresta eso se lee como un HILO dibujado.
        // Cada franja se estira medio pixel hacia abajo (tapa la juntura con la de abajo) y la de
        // arriba, ademas, medio hacia arriba (tapa la juntura con la meseta, que se dibujo antes).
        // Es el remedio clasico de esta clase de costura y no cuesta nada.
        // UN SOLO DEGRADE de abajo hacia arriba en vez de tres franjas de corte duro: el pie en sombra,
        // el cuerpo de tierra y el hombro al sol se FUNDEN (el autor, 4/10: las franjas, rebanada tras
        // rebanada, armaban un damero en las laderas del zigzag)
        ctx.globalAlpha = aBase;
        const gyA = (pY(0) + cY(0)) / 2, gyB = (pY(1) + cY(1)) / 2;
        const gr = ctx.createLinearGradient(0, gyA, 0, gyB === gyA ? gyA - 1 : gyB);
        gr.addColorStop(0, franjas[0][2]); gr.addColorStop(0.5, franjas[1][2]); gr.addColorStop(1, franjas[2][2]);
        ctx.fillStyle = gr;
        quad(ctx, pX(1), pY(1) - SOLAPE, cX(1), cY(1) - SOLAPE, cX(0), cY(0) + SOLAPE, pX(0), pY(0) + SOLAPE);
        // LA TEXTURA DE LA CARA. Tres franjas planas dan volumen pero no dan MATERIA: la ladera se
        // leia como cartulina doblada. En vez de modelar relieve de verdad —que en este motor
        // seria caro y ademas se veria peor— se pinta TEXTURA: manchones de tierra mas clara y mas
        // oscura repartidos por la cara, deterministas por banda de mundo.
        //
        // No son ruido: cada manchon abarca una banda de ~9 m a lo largo del camino, asi que al
        // volar se ven pasar como vetas y afloramientos, y le dan ESCALA al cerro — sin una marca
        // asi, uno de 10 m y uno de 40 se ven exactamente igual.
        // LAS RAYAS DE LA LADERA (el autor, 4/10: "las manchas del terreno en las montañas y costados,
        // pero rayas, irregulares"): vetas de PASTO SECO, TURBA y MURTILLA que corren a lo largo de la
        // ladera. Cada una ONDULA (su altura sale de un seno de la distancia, no de un escalon) y se
        // AFINA en las puntas (alfa que nace y muere dentro de su tramo) — no son rectangulos.
        const alfaT = aBase * (1 - niebla);
        const RAYAS = [L.luz, L.veta, '#c9b266', '#3a3024', '#6b3a2c'];
        for (let m = 0; m < 4; m++) {
          const largo = 14 + m * 5, fase = (lado > 0 ? 3.1 : 0) + m * 1.9;
          const tramo = Math.floor((wz + m * 7) / largo), u = ((wz + m * 7) / largo) - tramo;
          const hm = hash2(tramo, m * 271 + (lado > 0 ? 61 : 17));
          if (hm < 0.40) continue;                              // la cara no se cubre entera
          const centro = 0.15 + 0.7 * (0.5 + 0.5 * Math.sin(wz * 0.09 + fase + hm * 4));
          const ancho = (0.04 + hm * 0.09) * Math.sin(Math.PI * u);
          const y0 = Math.max(0, centro - ancho), y1 = Math.min(1, centro + ancho);
          if (y1 - y0 < 0.01) continue;
          const col = RAYAS[(hash2(tramo, m * 271 + 33) * RAYAS.length) | 0];
          ctx.globalAlpha = alfaT * 0.26 * Math.sin(Math.PI * u);
          ctx.fillStyle = col;
          quad(ctx, pX(y1), pY(y1), cX(y1), cY(y1), cX(y0), cY(y0), pX(y0), pY(y0));
        }
        // NO HAY CORONA. Era una franja de pasto dibujada en la cresta de CADA columna, y ese es
        // el HILO VERDE que se veia: cuando por detras hay un cerro mas alto, esa franja queda con
        // marron arriba y marron abajo, y deja de leerse como el filo de un cerro para leerse como
        // una linea pintada cruzando la ladera. Geometricamente estaba bien —es pasto sobre una
        // loma cercana— pero el ojo la lee como un error, y en esto manda el ojo.
        //
        // El borde no necesita marca: lo dice el cambio de verde (meseta) a marron (cara). Y donde
        // no hay meseta porque la cresta esta sobre la camara, tampoco hay filo que marcar — hay
        // cielo.
        //
        // ⚠ Fue la segunda vez que este borde se llevo una linea encima. Antes eran DOS (corona +
        // filo). Si alguien vuelve a querer marcar la cresta: no.
        // SOMBRA al pie: asienta la ladera contra el agua o la turba en vez de dejarla flotando
        const sh = Math.max(1, base.k * 0.6);
        ctx.globalAlpha = aBase * 0.5 * (1 - niebla);
        ctx.fillStyle = L.som;
        quad(ctx, x0, prev.base.y - sh, x1, base.y - sh, x1, base.y, x0, prev.base.y);
      }
      prevs[lado] = { base, top, wx, wxc, h, camZ };
    }
  }
  ctx.globalAlpha = 1;
}

/** LA BARRERA que cierra el callejon (zigzag Z8). Se dibuja DESPUES de las laderas y antes de los
 *  obstaculos, y cruza el pasillo entero: es lo unico del mundo que no tiene por donde rodearse.
 *
 *  CUATRO PIELES Y UN SOLO OBJETO. Por dentro todas son lo mismo —una franja maciza entre dos
 *  alturas— y lo unico que cambia es como se dibujan. La excepcion es el ARCO, cuyo hueco es curvo
 *  de verdad tambien en la colision: si el hueco se dibuja curvo y se cobra recto, el dibujo miente
 *  justo donde el jugador esta apuntando.
 *
 *  ⚠ SE PINTA DE PUNTA A PUNTA Y UN POCO MAS (`ZZ_PARED_X * 2`): la barrera tiene que ENTRARSE en
 *  las dos laderas, no llegar justo. Llegando justo, entre su borde y la cara del cerro queda una
 *  rendija por la que se ve el mundo de atras — el mismo agujero que costo tres playtests en la
 *  juntura de la meseta, en otro lugar. */
export function drawBarreras() {
  const p = pared();
  if (!p || (p.barreras === 'no' && !p.puestas)) return;   // ni sorteadas ni puestas (G3)
  const dv = run.dist;
  const b = barreraCerca(dv + 4, ZZ_PARED_Z);
  if (!b) return;
  const cz = Math.max(3, b.z0 - dv), cz1 = Math.max(4, b.z1 - dv);
  if (b.z1 - dv <= 3) return;
  const T = tierraArriba(), L = caraLadera();
  const ancho = ZZ_PARED_X * 2;
  const niebla = Math.max(0, Math.min(1, (cz - ZZ_NIEBLA_Z0) / (ZZ_NIEBLA_FULL - ZZ_NIEBLA_Z0)));
  const FOG = nieblaCol();
  const nb = c => mez(c, FOG, niebla);
  const P4 = { b, cz, cz1, ancho, T, L, nb, niebla };
  ctx.globalAlpha = 1;
  if (b.tipo === 'puente') barrPuente(P4);
  else if (b.tipo === 'cables') barrCables(P4);
  else if (b.tipo === 'madera') barrMadera(P4);
  else barrRoca(P4);
  ctx.globalAlpha = 1;
}

/** Una cara vertical de punta a punta, entre dos alturas, a la profundidad `z`. Es el ladrillo con
 *  el que estan hechas tres de las cuatro pieles. */
function franjaAncha(ancho, y0, y1, z, col, alpha) {
  const A = proj(-ancho, y1, z), B = proj(ancho, y1, z);
  const C = proj(-ancho, y0, z), D = proj(ancho, y0, z);
  ctx.globalAlpha = alpha === undefined ? 1 : alpha;
  ctx.fillStyle = col;
  quad(ctx, A.x, A.y, B.x, B.y, D.x, D.y, C.x, C.y);
  return { A, B, C, D };
}

/** EL COLLADO DE ROCA: macizo desde el agua. Se pasa POR ARRIBA. Es la unica de las cuatro que
 *  empuja hacia el filo del radar, o sea afuera de donde el juego premia — el contrapeso de las
 *  otras tres, que empujan hacia abajo. */
function barrRoca({ b, cz, cz1, ancho, T, L, nb, niebla }) {
  // la tapa primero (va detras), y solo la que la camara puede ver
  const yT = cam.y > b.y1 ? b.y1 : b.y0;
  const l1 = proj(-ancho, yT, cz1), l2 = proj(ancho, yT, cz1);
  const c1 = proj(-ancho, yT, cz), c2 = proj(ancho, yT, cz);
  ctx.fillStyle = nb(cam.y > b.y1 ? T.cerca : mez(L.cuerpo, L.som, 0.45));
  quad(ctx, l1.x, l1.y, l2.x, l2.y, c2.x, c2.y, c1.x, c1.y);
  // la cara, en las mismas tres franjas que el talud: pie en sombra, cuerpo, hombro al sol
  const h = b.y1;
  franjaAncha(ancho, 0, h * 0.36, cz, nb(mez(L.som, L.cuerpo, 0.45)));
  franjaAncha(ancho, h * 0.34, h * 0.74, cz, nb(L.cuerpo));
  const top = franjaAncha(ancho, h * 0.72, h, cz, nb(mez(L.cuerpo, L.luz, 0.5)));
  // EL FILO: es LA COTA que hay que superar, y sin marcarla el ojo no sabe si ya la paso
  ctx.globalAlpha = 1 - niebla;
  ctx.fillStyle = T.corona;
  quad(ctx, top.A.x, top.A.y, top.B.x, top.B.y,
    top.B.x, top.B.y + Math.max(1, top.A.k * 0.6), top.A.x, top.A.y + Math.max(1, top.A.k * 0.6));
}

/** EL PUENTE DE MADERA: un viaducto de troncos apoyado en los dos barrancos.
 *
 *  REEMPLAZA AL ARCO DE ROCA. El arco se dibujaba como una PLACA a una sola profundidad pegada
 *  delante del pasillo, y por eso se leia como una FIGURITA: no salia del terreno, estaba puesto
 *  encima. Para que saliera de la misma estructura tendria que ser un AGUJERO en el terreno, y el
 *  terreno del callejon es un campo de alturas — puede subir y bajar, no puede tener huecos.
 *
 *  Un puente no tiene ese problema: ES una cosa aparte apoyada sobre el barranco, asi que leerse
 *  como un objeto puesto ahi no es un defecto — es lo que es. Y la madera ademas se separa sola de
 *  la roca por color, que es lo que le faltaba al arco para no confundirse con el cerro.
 *
 *  SE DIBUJA CON FONDO: el tablero va de `cz` a `cz1` y no en un solo plano. Es la otra mitad de
 *  por que aquello parecia una calcomania — una cosa sin espesor no esta en el mundo, esta pegada
 *  a la pantalla. */
function barrMadera({ b, cz, cz1, ancho, L, nb, niebla }) {
  const T = tierraArriba();
  // LA MADERA SALE DEL TEMA, como todo: es la turba calentada al naranja. Una paleta fija seria el
  // bug de "el puente no tiene clima" — de noche o con tormenta seguiria siendo el mismo marron
  // mientras el cerro de al lado cambia.
  const tabla = mez(T.furrow, '#8a5a33', 0.55);
  const claro = mez(tabla, L.luz, 0.45);
  const oscuro = mez(tabla, L.som, 0.5);
  const canto = b.y1 - b.y0;
  const yTab = b.y0 + canto * 0.42;          // arriba del tablero; lo de encima es baranda
  // EL TABLERO CON ESPESOR: primero la cara de arriba (de cz1 a cz), despues el canto de frente.
  ctx.globalAlpha = 1;
  {
    const l1 = proj(-ancho, yTab, cz1), l2 = proj(ancho, yTab, cz1);
    const c1 = proj(-ancho, yTab, cz), c2 = proj(ancho, yTab, cz);
    ctx.fillStyle = nb(cam.y > yTab ? claro : oscuro);
    quad(ctx, l1.x, l1.y, l2.x, l2.y, c2.x, c2.y, c1.x, c1.y);
  }
  franjaAncha(ancho, b.y0, yTab, cz, nb(tabla));
  // LOS TABLONES, uno por uno: es lo que dice "madera" y no "viga". Se dibujan como costuras
  // verticales sobre el canto, alternando el tono — a esta escala la veta no se ve, la juntura si.
  const NT = 40, pasoT = ancho * 2 / NT;
  for (let i = 0; i < NT; i++) {
    if (i % 2) continue;
    const x = -ancho + i * pasoT;
    const A = proj(x, yTab, cz), B = proj(x + pasoT * 0.5, b.y0, cz);
    ctx.fillStyle = nb(i % 4 === 0 ? oscuro : claro);
    quad(ctx, A.x, A.y, B.x, A.y, B.x, B.y, A.x, B.y);
  }
  // LA BARANDA: postes y un pasamanos corrido. Es lo que lo vuelve reconocible de lejos, cuando el
  // tablero todavia mide tres pixeles — la silueta de una baranda no se parece a nada mas.
  const NP = 22, pasoP = ancho * 2 / NP;
  ctx.fillStyle = nb(oscuro);
  for (let i = 0; i <= NP; i++) {
    const x = -ancho + i * pasoP;
    const A = proj(x, b.y1, cz), B = proj(x, yTab, cz);
    const w = Math.max(1, 0.45 * A.k);
    quad(ctx, A.x - w, A.y, A.x + w, A.y, B.x + w, B.y, B.x - w, B.y);
  }
  franjaAncha(ancho, b.y1 - canto * 0.14, b.y1, cz, nb(claro));
  // LAS TORRES DE CABALLETE, contra los dos barrancos: dos montantes que se abren hacia abajo y
  // las cruces de San Andres entre ellos. Es la firma del viaducto de madera, y va PEGADA a las
  // laderas para no meter palos adentro del hueco por el que hay que pasar.
  for (const lado of [-1, 1]) {
    const cx = lado * (ZZ_PARED_X - 5), cab = 3, pie = 7;
    ctx.fillStyle = nb(tabla);
    for (const sg of [-1, 1]) {
      const A = proj(cx + sg * cab, b.y0, cz), B = proj(cx + sg * pie, 0, cz);
      const w = Math.max(1.2, 1.5 * A.k);
      quad(ctx, A.x - w, A.y, A.x + w, A.y, B.x + w, B.y, B.x - w, B.y);
    }
    // las cruces, en dos pisos
    ctx.fillStyle = nb(oscuro);
    for (let piso = 0; piso < 2; piso++) {
      const y0 = b.y0 * (piso / 2), y1 = b.y0 * ((piso + 1) / 2);
      const an0 = cab + (pie - cab) * (1 - piso / 2), an1 = cab + (pie - cab) * (1 - (piso + 1) / 2);
      for (const sg of [-1, 1]) {
        const A = proj(cx - sg * an1, y1, cz), B = proj(cx + sg * an0, y0, cz);
        const w = Math.max(1, 0.6 * A.k);
        quad(ctx, A.x - w, A.y, A.x + w, A.y, B.x + w, B.y, B.x - w, B.y);
      }
      // el travesaño horizontal que cierra el piso
      const H1 = proj(cx - an1, y1, cz), H2 = proj(cx + an1, y1, cz);
      const h = Math.max(1, 0.5 * H1.k);
      quad(ctx, H1.x, H1.y - h, H2.x, H2.y - h, H2.x, H2.y, H1.x, H1.y);
    }
  }
  // la panza marcada: por ahi se pasa, asi que su borde es informacion y no adorno
  ctx.globalAlpha = 1 - niebla;
  const C = proj(-ancho, b.y0, cz), D = proj(ancho, b.y0, cz);
  ctx.fillStyle = mez(oscuro, L.som, 0.5);
  quad(ctx, C.x, C.y - Math.max(1, C.k * 0.45), D.x, D.y - Math.max(1, D.k * 0.45), D.x, D.y, C.x, C.y);
}

/** EL PUENTE DE VIGAS DE ACERO. Tablero, celosia y pilares — y la celosia va ARRIBA del tablero,
 *  no abajo, que no es un capricho estetico: abajo estaria adentro del hueco por el que hay que
 *  pasar, o sea dibujando material donde la colision dice que no hay. Un puente de paso inferior
 *  lo resuelve solo, y ademas es el que se ve en las fotos.
 *
 *  LO QUE LO SACO DE "REGLA METALICA" ES LO MISMO QUE FUNCIONO EN EL DE MADERA: algo parado EN EL
 *  AGUA y un ritmo vertical denso. Los pilares estaban dibujados casi negros contra un barranco
 *  casi negro —o sea, no estaban— y los montantes iban uno de cada dos. Ahora los pilares van mas
 *  claros que la roca y con zapata, y hay un montante por tramo. */
function barrPuente({ b, cz, cz1, ancho, L, nb, niebla }) {
  const acero = mez(theme.land.rock, '#2b333a', 0.6);
  const claro = mez(theme.land.rock, '#7e8a93', 0.62);
  const alto = b.y1 - b.y0;
  const yTab = b.y0 + alto * 0.26;           // arriba del tablero; de ahi para arriba, celosia
  // EL TABLERO CON ESPESOR: la cara de arriba primero (va detras), despues el canto de frente.
  ctx.globalAlpha = 1;
  {
    const l1 = proj(-ancho, yTab, cz1), l2 = proj(ancho, yTab, cz1);
    const c1 = proj(-ancho, yTab, cz), c2 = proj(ancho, yTab, cz);
    ctx.fillStyle = nb(cam.y > yTab ? claro : mez(acero, L.som, 0.35));
    quad(ctx, l1.x, l1.y, l2.x, l2.y, c2.x, c2.y, c1.x, c1.y);
  }
  const tab = franjaAncha(ancho, b.y0, yTab, cz, nb(acero));
  // LA CELOSIA: diagonales alternadas MAS un montante por tramo. Se dibuja con cuadrilateros finos
  // y no con `stroke` porque el resto del juego es raster y una linea antialiaseada se ve de otro
  // juego. El montante en cada tramo es lo que le da el RITMO — sin el, la celosia se lee como un
  // zigzag suelto flotando y no como estructura.
  const N = 20, paso = ancho * 2 / N;
  for (let i = 0; i < N; i++) {
    const xa = -ancho + i * paso, xb = xa + paso;
    const sube = i % 2 === 0;
    const A = proj(xa, sube ? yTab : b.y1, cz), B = proj(xb, sube ? b.y1 : yTab, cz);
    const w = Math.max(1, 0.75 * A.k);
    ctx.fillStyle = nb(claro);
    quad(ctx, A.x, A.y, B.x, B.y, B.x + w, B.y, A.x + w, A.y);
    const V0 = proj(xa, yTab, cz), V1 = proj(xa, b.y1, cz);
    quad(ctx, V0.x - w, V0.y, V0.x + w, V0.y, V1.x + w, V1.y, V1.x - w, V1.y);
  }
  // el cordon superior, una viga llena que cierra la celosia arriba
  franjaAncha(ancho, b.y1 - alto * 0.13, b.y1, cz, nb(acero));
  // LOS PILARES, hasta el agua y con zapata. Iban casi negros contra un barranco casi negro: el
  // puente flotaba porque sus apoyos, sencillamente, no se veian. Van MAS CLAROS que la roca —
  // hormigon, no sombra— y algo mas adentro, para que se recorten contra el agua y no contra el
  // cerro.
  for (const lado of [-1, 1]) {
    const cx = lado * (ZZ_PARED_X - 8);
    const A = proj(cx, yTab, cz), B = proj(cx, 0, cz);
    const w = Math.max(1.4, 2.4 * A.k);
    ctx.fillStyle = nb(mez(claro, L.som, 0.3));
    quad(ctx, A.x - w, A.y, A.x + w, A.y, B.x + w, B.y, B.x - w, B.y);
    // la zapata: ensancha al pie y lo asienta en el agua en vez de dejarlo clavado
    const z = Math.max(1, 1.2 * B.k);
    ctx.fillStyle = nb(mez(acero, L.som, 0.2));
    quad(ctx, B.x - w * 1.9, B.y - z, B.x + w * 1.9, B.y - z, B.x + w * 1.9, B.y + z, B.x - w * 1.9, B.y + z);
  }
  // LAS LUCES DE TOPE, rojas y latiendo: es lo que lo hace legible a 800 m, cuando la celosia
  // todavia mide dos pixeles y no se lee nada.
  const lit = 0.55 + 0.45 * Math.sin(run.t * 3);
  ctx.globalAlpha = (1 - niebla) * lit;
  for (const lado of [-1, 1]) {
    const s = proj(lado * (ZZ_PARED_X - 8), b.y1 + 1.8, cz);
    const r = Math.max(1, 1.1 * s.k);
    px(s.x - r / 2, s.y - r / 2, r, r, '#ff5a3c');
  }
  // la panza marcada: por ahi se pasa, asi que su borde es informacion, no adorno
  ctx.globalAlpha = 1 - niebla;
  ctx.fillStyle = '#5a656d';
  quad(ctx, tab.C.x, tab.C.y - Math.max(1, tab.C.k * 0.45), tab.D.x, tab.D.y - Math.max(1, tab.D.k * 0.45),
    tab.D.x, tab.D.y, tab.C.x, tab.C.y);
}

/** EL TENDIDO: dos torres en las laderas y el manojo de cables cruzando el pasillo.
 *
 *  Es lo que de verdad mata pilotos bajos, y es tenso PORQUE casi no se ve. Por eso el peso del
 *  dibujo esta en LAS TORRES: son altas, oscuras y estan siempre en el mismo sitio, asi que el
 *  cable no hay que verlo — hay que deducirlo. Un obstaculo invisible del que se ve el anuncio es
 *  tension; uno del que no se ve nada es una moneda al aire, que es otra cosa. */
function barrCables({ b, cz, ancho, L, nb, niebla }) {
  const hierro = mez(theme.land.rock, '#191d22', 0.62);
  const torreX = ZZ_PARED_X - 3;
  // LAS TORRES, primero: celosia simplificada — dos patas que se abren y tres travesaños.
  ctx.globalAlpha = 1;
  ctx.fillStyle = nb(hierro);
  for (const lado of [-1, 1]) {
    // LA TORRE VA GRANDE Y ALTA: es el ANUNCIO, y el anuncio no puede ser sutil. Con `b.y1 + 4` se
    // quedaba a la altura del cable y se confundia con el, asi que no anunciaba nada; subiendola
    // doce metros la punta queda contra el CIELO, que es el unico fondo del juego contra el que un
    // hierro negro se recorta solo.
    const pie = 7, cabeza = 2.2, altoT = b.y1 + 12;
    // ⚠ LAS PATAS VAN GRUESAS. Con medio metro de ancho la torre salia en SUBPIXEL —medido: 0.6 px
    // a 130 m— y el tendido entero quedaba invisible: no un obstaculo tenso, un obstaculo que no
    // esta. El cable puede no verse; el anuncio del cable, no.
    for (const s of [-1, 1]) {
      const A = proj(lado * torreX + s * cabeza, altoT, cz), B = proj(lado * torreX + s * pie, 0, cz);
      const w = Math.max(1.6, 2.1 * A.k);
      quad(ctx, A.x - w, A.y, A.x + w, A.y, B.x + w, B.y, B.x - w, B.y);
    }
    for (let i = 1; i <= 3; i++) {
      const y = altoT * (i / 4), an = cabeza + (pie - cabeza) * (1 - i / 4);
      const A = proj(lado * torreX - an, y, cz), B = proj(lado * torreX + an, y, cz);
      const h = Math.max(1.4, 1.5 * A.k);
      quad(ctx, A.x, A.y - h, B.x, B.y - h, B.x, B.y, A.x, A.y);
    }
    // LA LUZ DE AVISO en la punta, roja y latiendo. Es lo mismo que llevan las torres de verdad y
    // por la misma razon: a 800 m la celosia mide dos pixeles y lo unico que se lee es el punto.
    const lit = 0.5 + 0.5 * Math.sin(run.t * 2.6 + (lado > 0 ? 1.7 : 0));
    const s2 = proj(lado * torreX, altoT + 1.5, cz);
    const r = Math.max(1, 1.1 * s2.k);
    ctx.globalAlpha = (1 - niebla) * lit;
    px(s2.x - r / 2, s2.y - r / 2, r, r, '#ff5a3c');
    ctx.globalAlpha = 1;
    ctx.fillStyle = nb(hierro);
  }
  // EL MANOJO: tres cables con panza de catenaria, dibujados por tramos. Ocupan TODA la franja que
  // mata, de arriba a abajo — asi no queda un hueco entre cable y cable por el que el jugador crea
  // que pasa y despues muera sin entender.
  const N = 18;
  for (let c = 0; c < 3; c++) {
    const yBorde = b.y1 - (c / 2) * (b.y1 - b.y0) * 0.55;
    const panza = (b.y1 - b.y0) * 0.45;
    ctx.globalAlpha = 1 - niebla * 0.7;
    ctx.fillStyle = nb(mez(hierro, L.luz, 0.35 + c * 0.12));
    for (let i = 0; i < N; i++) {
      const ua = i / N, ub = (i + 1) / N;
      const xa = -torreX + ua * torreX * 2, xb = -torreX + ub * torreX * 2;
      const ya = yBorde - Math.sin(ua * Math.PI) * panza, yb = yBorde - Math.sin(ub * Math.PI) * panza;
      const A = proj(xa, ya, cz), B = proj(xb, yb, cz);
      const w = Math.max(1, 1.05 * A.k);
      quad(ctx, A.x, A.y - w, B.x, B.y - w, B.x, B.y + w, A.x, A.y + w);
    }
  }
}

/** Un cuadrilatero. Se dibuja con path y no con `px` porque la ladera es un TRAPECIO: sus dos
 *  lados tienen alturas distintas, y aproximarlo con rectangulos deja escalones. */
function quad(c, ax, ay, bx, by, cx, cy, dx, dy) {
  c.beginPath();
  c.moveTo(ax, ay); c.lineTo(bx, by); c.lineTo(cx, cy); c.lineTo(dx, dy);
  c.closePath(); c.fill();
}

/** Mezcla dos colores hexa y DEVUELVE HEXA. Copia local y chica: este modulo no puede importar de
 *  world.js (seria render→render con un archivo de 2600 lineas por una funcion de tres).
 *
 *  ⚠ DEVOLVER HEXA NO ES COSMETICO — es lo que permite ANIDARLA, y anidarla es lo que hace el
 *  dibujo: primero se mezclan dos tonos de tierra y despues el resultado se mezcla con la niebla.
 *  Devolviendo `rgb(...)`, la segunda llamada le pasaba `"gb(54,38,29)"` a un parseInt hexadecimal,
 *  sacaba NaN, y `NaN | 0` es 0: **negro puro**.
 *
 *  Y el sintoma era desconcertante a proposito de lo enga~noso que fue: el tercio del MEDIO de la
 *  ladera se veia bien (ese no anida) y los otros dos negros. Parecia un problema de niebla o de
 *  paleta; los colores se calculaban perfectos y el que estaba roto era el formato. Se encontro
 *  midiendo pixeles del canvas, no mirando la pantalla. */
export function mez(a, b, k) {
  k = Math.max(0, Math.min(1, k)) || 0;
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const r = (((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * k) | 0;
  const g = (((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * k) | 0;
  const bl = ((pa & 255) + ((pb & 255) - (pa & 255)) * k) | 0;
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1);
}

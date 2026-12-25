// LA CAMA DE VUELO — lo que hace que el avion PESE (docs/sistemas/PLAN_CINE_PESO.md, fase P1).
//
// Es la parte de `systems/flight.js` que NO es reglas de juego: integrar la posicion, los topes
// del carril, el seguimiento de la camara y la relajacion del alabeo y el cabeceo. Nada de
// colision, nafta, puntaje, spawn, radar ni racha — por eso se puede invocar sin arrastrar el
// juego entero.
//
// POR QUE EXISTE. El PASILLO no se siente suave por las curvas de las piruetas: esas son las
// mismas en todos lados. Se siente suave porque **el mundo corre debajo, la camara llega TARDE y
// las actitudes vuelven con peso**. Una cinematica que corre `moves.js` pero no esto se ve como un
// modelito girando en el lugar, por buena que sea su timeline — que es exactamente el diagnostico
// que abrio este plan (§0: altura 0.00 · carril 0.00 · camara 0.00).
//
// NO ES UN SEGUNDO SISTEMA DE MOVIMIENTO (PLAN_DIRECTOR_CINEMATICAS §6.4): es el PRIMERO, separado
// de sus reglas para poder llamarlo desde una cinematica. `flight.js` lo llama —era codigo suyo,
// literalmente estas lineas— asi que el avion de una cinematica es EL MISMO avion del pasillo.
// Si algun dia el vuelo cambia de peso, las cinematicas cambian con el sin tocarlas.
import { plane, cam } from '../core/state.js';
import { enCabina, CABINA } from '../core/cabina.js';
import { run } from '../core/run.js';
import { wake, parts, prune } from '../core/world.js';
import { proj } from '../core/fx.js';
import { P } from '../data/palette.js';
import { PZ, W, F } from '../render/ctx.js';
import { CANTO_AGUA } from '../data/tuning.js';
import { FLY_X, ALA_PX, ROCIO_ABRE, ROCIO_BAJA, ROCIO_RAS_ABRE, ROCIO_RAS_BAJA,
         ROCIO_BARRIDO, ROCIO_PUNTA, ROCIO_COLUMNA, ROCIO_RAS_COLUMNA,
         AGUA_RAS_GRADOS, ESTELA_ALT, ROCIO_TURBO, BANDA_ALT, RAS_POLVO, PIQUE } from '../data/tuning.js';
import { sueloEn, esTierraEn, alturaSuelo, geoExterna } from '../core/geografia.js';
import { paredH, paredCara } from '../core/zigzag.js';
import { PITCH_LERP } from '../core/physics.js';
import { inp } from '../core/input.js';
const CAM_ATRASO = 2.2;
// LA ESTELA DENSA (estelaVuelo): hasta que altura, cada cuantos m un punto (≈ el espaciado de la concentracion suave a
// velocidad de crucero) y el tope de puntos por cuadro
const ESTELA_DENSA = { ALT: 5, PASO: 0.4, MAX: 12, ROCIO: 2.5 };   // ROCIO: cuantas gotas mas nacen (ver nSpray)
let estelaX = null;
const PICADA_T = 3;   // s de picada sostenida para que el avion se dibuje trompa abajo
let picadaT = 0;   // m que la camara puede quedar atras del avion en vertical (ver el tope, abajo)
import { TURBO, ALTO } from '../data/tuning.js';

// cuanto sube la camara con turbo (unidades de mundo): el efecto de 'alejarse'
export const BOOST_LIFT = 2.2;
// PANEO a fondo del stick derecho, en unidades de mundo. Es "un poco" a proposito: casi el triple
// del BOOST_LIFT de 2.2, asi que se nota sin discusion, pero el avion no se va de cuadro ni se
// pierde el horizonte. Es una mirada, no una camara libre.
export const CAM_PAN = 6;

/** Un cuadro de vuelo, SIN reglas de juego.
 *
 *  @param dt  segundos
 *  @param o   `{ bank, pitch, pan, boost }`
 *     `bank`/`pitch`  OBJETIVOS de actitud (-1..1). Los resuelve quien llama —el vuelo desde la
 *                     palanca, una cinematica desde el vacio (0 = nivelar)— porque la INTENCION es
 *                     de cada uno; lo que esta funcion aporta es el PESO con que se llega ahi.
 *                     Se ignoran mientras hay pirueta: ahi el dueño de la actitud es moves.js.
 *     `pan`           paneo pedido (-1..1). El jugador mira arriba/abajo; una cinematica no.
 *     `boost`         turbo puesto: la camara se va para atras.
 *     `ras`           `{ lift, piso, lat }` o null: LA CAMARA DEL PODER RASANTE. `lift` es la
 *                     altura de la camara sobre el avion (2.6 es la de siempre; MAS la aleja del
 *                     agua en el mundo y por lo tanto BAJA al avion en el cuadro), `piso` hasta
 *                     donde puede bajar, y `lat` cuanto se corre la camara al costado — el avion
 *                     se va a la izquierda del cuadro. Quien lo pide es el orquestador: este
 *                     modulo no sabe que existe el poder, solo que le cambiaron el encuadre.
 *     `techo`         tope de altura. Por omision el del juego (`FLY_TOP`): quien vuela el
 *                     pasillo no lo pasa nunca y no cambia nada. Lo levanta UNA cinematica, y por
 *                     una razon: el techo es una REGLA DE JUEGO —«hasta aca llega el carril»— y en
 *                     una salida trepando lo que hacia era FRENAR el avion contra un vidrio
 *                     invisible justo cuando la escena pide que se vaya (playtest 8/2026).
 */
// EL TURBO ALEJA AL AVION (8/10, TURBO en data/tuning.js): una profundidad de DIBUJO que entra y sale
// suave con la poscombustion. game.js la suma al `dz` de drawPlane, como el acercamiento de la cobra.
// LA CAMARA NUNCA QUEDA BAJO LA TIERRA (25/12, el autor: "la camara termina por debajo de la tierra y se ve la nada misma"). Va PZ metros
// detras del avion y su piso era fijo, contado desde el mar: con una loma de mas de 3 m se metia adentro. El piso sale ahora del
// terreno: el de abajo de la camara, el que viene (una rampa de SUBE m por metro, para que suba antes y sin saltos) y el que hay entre ella y el
// avion, que no lo tape. Sobre el mar y la tierra plana no manda nunca: ahi el encuadre es el de siempre.
export const CAM_TIERRA = { AIRE: 2, SUBE: 0.35, VE: 56, PASO: 2, LINEA: 0.6, HASTA: 0.7, MIN: 0.9, PARED: 1.5 };
const sueloA = (x, z) => (esTierraEn(x, run.dist + z) ? alturaSuelo(x, run.dist + z) : 0);
export function pisoTerreno() {
  if (geoExterna.on) return -Infinity;
  const C = CAM_TIERRA; let p = -Infinity;
  for (let z = 0; z <= C.VE; z += C.PASO) {
    const u = z / PZ, g = sueloA(cam.x + (plane.x - cam.x) * Math.min(1, u), z);
    if (g > 0) p = Math.max(p, g + C.AIRE - C.SUBE * z, u > 0 && u <= C.HASTA ? (g + C.LINEA - plane.y * u) / (1 - u) : -Infinity);
  }
  return p;
}
/** Sube la camara hasta el piso del terreno: suave, y de una sola vez si ya estaba adentro. */
export function camaraSobreTierra(dt, piso = pisoTerreno()) {
  if (cam.y < piso) cam.y += (piso - cam.y) * Math.min(1, dt * 14);
  if (!geoExterna.on) { const g = sueloA(cam.x, 0); if (g > 0 && cam.y < g + CAM_TIERRA.MIN) cam.y = g + CAM_TIERRA.MIN; }
}
/** …ni adentro de la roca del cañon: el poder RASANTE la corre 10 m al costado. */
function camaraFueraDeLaPared() {
  const C = CAM_TIERRA;
  for (const l of [-1, 1]) for (let z = 0; z <= 24; z += 4) {
    const wz = run.dist + z; if (paredH(wz, l) <= cam.y) continue;
    const lim = paredCara(wz, l, cam.y) - C.PARED + z * 0.5; if (l * cam.x > lim) cam.x = l * lim;
  }
}

let turboZ = 0, alza = 0;
export const turboDz = () => turboZ;
/** Lo que la camara de vuelo traia del avion anterior, a cero (25/12, el autor: "si muero cerca de la pantalla por algun zoom, cuando revivo el avion esta
 *  super cerca de la pantalla"). La llama game.js `camaraDeCero`, con las demas. */
export const soltarCamara = () => { turboZ = alza = 0; };
export function stepVuelo(dt, o) {
  o = o || {};
  // (25/12) EL AVION Y SU CAMARA EN SEGUNDOS DE VERDAD, EL MUNDO EN LOS SUYOS. Con la CONCENTRACION el avion ya corria de costado y de
  // alto a velocidad normal, pero la camara, el alabeo y el cabeceo lo perseguian con el reloj LENTO: se iba al borde de la
  // pantalla y se inclinaba tarde ("patinando como en hielo"). `dtM` queda para lo que empuja el mundo: el viento y la curva.
  const dtM = dt; dt *= run.tempoRel || 1;
  turboZ += ((run.boost ? TURBO.ALEJA : 0) - turboZ) * Math.min(1, dt * TURBO.CAM_RATE);
  // (14/11: el techo de siempre ya no es el carril sino LO ALTO — data/tuning.js ALTO)
  const techo = o.techo === undefined ? ALTO.TECHO : o.techo;
  // ---- INTEGRAR. `moves.js` y el bloque de control escriben VELOCIDADES; la posicion se integra
  // en un solo lugar, y este es. Sin esto una pirueta es un sprite rotando sobre una foto.
  // LA DERIVA DE LA CURVA (zigzag Z2) se suma ACA, en la integracion, y NUNCA a `plane.vx`.
  // No es un detalle de estilo: con CONTROL POR ALABEO, `flight.js` ASIGNA `plane.vx` entero
  // cada cuadro (`plane.vx = bankVx(...)`), asi que un empujon a la velocidad se pisaria solo y
  // el modo por alabeo no sentiria la curva. Sumada a la posicion, la centrifuga la sienten los
  // dos esquemas de control igual.
  //
  // Como el resto de lo que este modulo no conoce (el poder RASANTE, el techo de una cinematica),
  // llega POR PARAMETRO: la cama de vuelo no sabe que existe el zigzag. Sin el parametro vale 0,
  // y por eso una cinematica —o el juego con el pasillo recto— integra exactamente como siempre.
  plane.x += plane.vx * dt + (o.deriva || 0) * dtM;
  plane.y += plane.vy * dt + (o.vyViento || 0) * dtM;   // (la correntada del viento de altura, systems/vientoAlto.js)
  // EL TOPE LATERAL, que por omision es el carril de siempre. Lo levanta EL CALLEJON (zigzag Z3)
  // y por una razon de correccion, no de gusto: con paredes, la cara de la roca queda MAS AFUERA
  // que FLY_X, asi que el avion se frenaba contra el borde invisible de siempre y no podia tocar
  // la ladera nunca — la pared quedaba de adorno. Con paredes, el limite del carril ES la roca.
  //
  // Es el mismo mecanismo que `techo`: un parametro con default, para que sin callejon la cuenta
  // sea exactamente la de siempre y `feel` no se mueva.
  const limX = o.limX || FLY_X;
  if (plane.x < -limX) { plane.x = -limX; plane.vx = 0; }
  if (plane.x > limX) { plane.x = limX; plane.vx = 0; }
  if (plane.y > techo) { plane.y = techo; plane.vy = 0; }

  // ---- LA CAMARA LLEGA TARDE, y ese retardo ES el peso. No sigue al avion: lo persigue.
  // EL CORRIMIENTO LATERAL DEL PODER RASANTE (RF-04). La camara se va A UN COSTADO del avion, asi
  // que el avion deja el centro del cuadro y se planta abajo a la izquierda — que es el encuadre
  // que Matias marco con dos referencias del video. No es una camara nueva: es la de siempre
  // mirando desde otro lado, y por eso hereda su peso (el lerp de abajo) y su transicion.
  //
  // EL SIGNO: `cam.x` MAYOR que la x del avion lo empuja hacia la IZQUIERDA de la pantalla, porque
  // la proyeccion es `W/2 + (x - cam.x) * F/z`. Un `lat` positivo mueve la camara a la derecha y
  // al avion a la izquierda.
  const lat = o.ras ? (o.ras.lat || 0) : 0;
  // LA MIRADA AL APICE (zigzag Z2): en la curva la camara se adelanta HACIA ADENTRO, que es lo
  // que hace un piloto y lo que hace que la curva se descubra a tiempo en vez de aparecer. Entra
  // por el mismo renglon que el corrimiento del poder RASANTE porque es lo mismo —correr la
  // camara al costado— y asi hereda gratis el peso del lerp: la mirada VIAJA, no salta.
  cam.x += (plane.x * 0.86 + lat + (o.lead || 0) - cam.x) * Math.min(1, dt * 7);
  // PANEO DEL JUGADOR (stick derecho vertical · [R]/[F]): mirar un poco hacia abajo o hacia arriba
  // sin mover el avion. Es el MISMO mecanismo que el turbo — se corre la camara en el MUNDO — asi
  // que empujar el stick hacia ABAJO SUBE la camara: entra mas mundo por debajo, que es lo que
  // uno quiere cuando mira para abajo. Va suavizado (no es un interruptor) y NO afecta al vuelo.
  run.camPan += (Math.max(-1, Math.min(1, o.pan || 0)) * CAM_PAN - run.camPan) * Math.min(1, dt * 4);
  // TURBO: la camara se VA PARA ATRAS. No se escala el raster (eso partia el mar en rayas, ver
  // CAM_ZOOMS en game.js): se sube la camara en el MUNDO, asi la proyeccion se recalcula sola,
  // entra mas agua en pantalla y el avion baja en el cuadro. Es un movimiento de camara real.
  // LA CAMARA DEL PODER RASANTE (SPEC_PODER_RASANTE RF-04): la quinta camara del juego, y solo
  // existe mientras el poder dura. Se pide por `o.ras` —el orquestador lo resuelve, este modulo no
  // conoce el poder— y son DOS NUMEROS: cuanto se cae la camara respecto del avion, y hasta donde
  // puede bajar el piso.
  //
  // Y LA TRANSICION NO SE PROGRAMA: la camara ya llega tarde (ese lerp de 3.2 es el peso de toda
  // la cama de vuelo), asi que cambiar el destino la hace VIAJAR sola, de ida y de vuelta, en
  // medio segundo. Escribir una interpolacion aparte habria sido una segunda camara peleando con
  // la primera — el criterio de cierre pide "sin corte seco" y esto es exactamente eso, gratis.
  const camLift = (o.ras ? o.ras.lift : 2.6) + (o.boost ? BOOST_LIFT : 0) + run.camPan;
  const piso = o.ras ? o.ras.piso : 3.4, pisoT = enCabina() ? -Infinity : pisoTerreno();
  // (25/12: lo que el terreno la levanta, `alza`; entra solo cuando pide mas que el piso de siempre y se va de a poco — en el mar y en lo plano es 0)
  alza *= Math.exp(-dt * 2); if (alza < 0.01) alza = 0;
  if (pisoT > piso) alza = Math.max(alza, pisoT - plane.y - camLift);
  const mira = plane.y + camLift + alza;
  cam.y += (mira - cam.y) * Math.min(1, dt * 3.2);
  // EL AVION NO SE VA DE CUADRO (21/11, el autor: "cuando bajo en el pasillo el avion se va de la parte visible: que se
  // mantenga en un limite"): el lerp llega tarde a proposito, pero en una picada fuerte (vy -20) la camara quedaba ~6 m
  // por arriba y el avion se salia por abajo. El atraso se topa en CAM_ATRASO (y al subir, igual)
  cam.y = Math.max(plane.y + camLift - CAM_ATRASO, Math.min(mira + CAM_ATRASO, cam.y));
  // LA PICADA SE VE (21/11, "poner la grafica del avion que baja en picada casi vertical"): bajando fuerte y sin pirueta,
  // el dibujo pasa a la pose empinada trompa abajo (render/plane.js, la hoja 2). Con histeresis para que no titile
  // (21/11, el autor: "solo si mantengo el stick izquierdo hacia ABAJO 3 segundos sin parar"): la picada (inp.d, S o
  // stick izq ↓) sostenida PICADA_T s seguidos; soltarla un instante vuelve a contar de cero
  picadaT = inp.d > 0.3 && !run.mv && !run.aguante ? picadaT + dt : 0;   // (25/12: con la barra de RASANTE va clavado, no pica)
  run.picada = !run.mv && !enCabina() && picadaT >= PICADA_T;
  if (cam.y < piso) cam.y = piso;
  if (!enCabina()) { camaraSobreTierra(dt, pisoT); if (!geoExterna.on) camaraFueraDeLaPared(); }
  // PRIMERA PERSONA (core/cabina.js): el ojo en el avion — sin retardo, sin piso, sin paneo
  if (enCabina()) { cam.x = plane.x; cam.y = plane.y + CABINA.OJO; }

  // ---- ACTITUDES CON PESO: el alabeo y el cabeceo no saltan a su objetivo, llegan.
  // Durante una PIRUETA no se tocan: ahi los clava movesSystem (son las poses de la maniobra), y
  // al soltarla el avion vuelve a nivel por aca — que es lo que le faltaba a la cinematica, donde
  // el avion quedaba banqueado para siempre.
  if (!run.mv) {
    plane.bank += ((o.bank || 0) - plane.bank) * Math.min(1, dt * 9);   // entra/sale con peso
    plane.pitch += ((o.pitch || 0) - plane.pitch) * Math.min(1, dt * PITCH_LERP);   // igual de rapido que el alabeo
  }
}


// EL ENVION HACIA ARRIBA de la gota barrida: CERO. Es lo unico que la sacaba del rayo del
// barrido — con 0.55 la gota subia mientras el mundo se iba, y el resultado era una direccion
// propia que no coincidia con ninguna raya de la pantalla. Lo vertical lo hacen las particulas de
// COLUMNA, que son otras y para eso estan; estas van EN LINEA y nada mas.
const SALTO = 0;
// (El reparto de la poblacion —PUNTA y COLUMNA— y la velocidad del barrido viven en data/tuning.js
//  junto con el resto de las perillas del agua.)

/** EL POLVO QUE LEVANTAS al volar a ras sobre TIERRA (autor, 4/10: "no hacer exactamente el mismo que
 *  el agua"). Nada de columnas ni de V: una nube baja que rueda hacia atras y a los costados y queda
 *  flotando, del color de ese suelo —la arena de una costa, la turba adentro—, y si vas muy bajo, algun
 *  terron pateado. Va detras del avion (`fondo`), como el polvo de las ruedas. */
function polvoRas(nAgua, ancho, cerca, alt) {
  const R = RAS_POLVO;
  const C = sueloEn(run.dist + PZ) === 'coast' ? PIQUE.ARENA : PIQUE.TURBA;
  const barrido = run.spd * R.BAJA, gordo = run.boost ? ROCIO_TURBO : 1;
  const n = Math.round(nAgua * R.N + (nAgua > 0 ? Math.random() * 0.6 : 0));
  for (let i = 0; i < n; i++) {
    const lado = Math.random() < 0.5 ? -1 : 1;
    const s = proj(plane.x + (Math.random() - 0.5) * ancho * 1.6, 0, PZ - Math.random() * cerca);
    const bx = s.x + lado * ALA_PX * Math.random();          // de cualquier punto bajo el ala, no de la punta
    parts.push({
      x: bx, y: s.y - 1,
      vx: lado * (R.ABRE * (0.4 + Math.random() * 0.8)),
      vy: -R.SUBE * (0.3 + Math.random() * 0.9) + barrido * (0.6 + Math.random() * 0.5),
      life: R.VIDA * (0.6 + Math.random() * 0.6),
      c: C.polvo[(Math.random() * C.polvo.length) | 0],
      r: R.TAM * (0.7 + Math.random() * 0.7) * gordo,
      fondo: true,
    });
    // EL TERRON: solo muy bajo, y sale con envion (el polvo flota; la tierra cae)
    if (alt < 2.8 && Math.random() < R.TERRON) {
      parts.push({
        x: bx, y: s.y - 1,
        vx: lado * (12 + Math.random() * 26), vy: -(45 + Math.random() * 55),
        life: 0.3 + Math.random() * 0.25,
        c: C.terron[(Math.random() * C.terron.length) | 0], r: 0.8 + Math.random() * 0.5, fondo: true,
      });
    }
  }
}

/** LA ESTELA SIN AVION: el que la dejaba ya no esta (murio o entra el que sigue) y se queda atras con el agua. Quieta, seguia abajo de
 *  donde habia desaparecido (22/12, el autor: "el efecto de salpicadura del avion se mantiene cuando el avion desaparecio").
 *  Ademas se deshace sola: hay muertes en las que el mundo se frena (`d` = 0) y ahi tampoco tiene que quedar. */
const ESTELA_SOLA = 0.18;   // s: en eso la espuma baja a un tercio
export function estelaAtras(d, dt) {
  estelaX = null; const k = Math.exp(-dt / ESTELA_SOLA);
  for (const w of wake) { w.z -= d; w.i *= k; }
  prune(wake, w => w.z > 2.4 && w.i > 0.02);
}

/** EL AGUA QUE LEVANTAS al volar a ras: la estela sobre el mar y el rocio que salta.
 *
 *  Vive aca por la misma razon que el resto de la cama: era codigo de `flight.js` y hace falta
 *  TAMBIEN en una cinematica. Volar rasante sin que el agua reaccione no se lee como rasante — se
 *  lee como volar bajo sobre una foto, que es de lo que se quejo el playtest.
 *
 *  `alt` entra por parametro (y no de `plane.y`) porque el vuelo la calcula una vez por cuadro
 *  junto con el roce; `pista`/`tierra` apagan el agua donde no hay agua.
 */
export function estelaVuelo(dt, o) {
  o = o || {};
  const alt = o.alt === undefined ? plane.y : o.alt;
  // estela sobre el agua
  const lowI = Math.max(0, 1 - alt / ESTELA_ALT);
  // DE CANTO (CANTO_AGUA, 25/11): cuanto va de canto, de que lado queda la punta de abajo y a que altura. La punta raya el
  // agua (`tx`/`ti` en la estela: render/world.js la une en una linea) y la V del casco se apaga
  const C = CANTO_AGUA, fi = (run.freeRoll || 0) + (run.mvRoll || 0) + Math.max(-1, Math.min(1, (plane.bank || 0) / C.BANK_TOPE)) * C.BANK, sn = Math.sin(fi);
  const semi = ALA_PX * PZ / F, cu = Math.max(0, Math.min(1, (Math.abs(sn) - C.DESDE) / (C.PLENO - C.DESDE)));
  const canto = cu * cu * (3 - 2 * cu), altPunta = alt - semi * Math.abs(sn);
  const seco0 = !!(o.pista || o.tierra);
  const rayaI = seco0 ? 0 : canto * Math.max(0, Math.min(1, 1 - altPunta / C.ALT));
  const tipX = plane.x + Math.sign(sn || 1) * semi * Math.abs(Math.cos(fi));
  const poderAgua = !!o.ras && Math.abs(run.t - run.rocioRasT) < 0.25;   // (el surco de la punta tambien es suyo)
  run.cantoAgua = seco0 ? 0 : canto * Math.max(0, Math.min(1, 1 - alt / ESTELA_ALT));
  if (lowI > 0 && !o.pista && !o.tierra) {
    // LA ESTELA DENSA (16/12, el autor: "con la concentracion vi una estela en el agua que me encanto"): la estela siembra un
    // punto por cuadro, a `spd·dt` m uno del otro, y en camara lenta el dt se achica —los puntos quedan 3 a 6 veces mas
    // juntos y la V se lee como una cinta de espuma continua—. Bien pegado al agua (ESTELA_DENSA.ALT) se siembra esa misma
    // densidad a cualquier velocidad: los puntos que faltan entre este cuadro y el anterior, repartidos en el camino
    const paso = Math.max(0.01, run.spd * dt), ult = wake[wake.length - 1];
    const n = alt <= ESTELA_DENSA.ALT && ult && estelaX !== null ? Math.min(ESTELA_DENSA.MAX, Math.ceil(paso / ESTELA_DENSA.PASO)) : 1;
    for (let j = n - 1; j >= 0; j--) {
      const f = j / n;   // 0 = ahora · cerca de 1 = el cuadro anterior
      wake.push({ x: plane.x + (estelaX - plane.x) * f || plane.x, z: PZ - paso * f, i: lowI * (1 - C.APAGA * canto), seed: Math.random() * 100, d: run.derrapeAgua || 0,   // seed: motas estables · d: patinazo del derrape
        tx: tipX, ti: poderAgua ? 0 : rayaI, tl: Math.sign(sn || 1) });
    }
    while (wake.length > 150) wake.shift();
    estelaX = plane.x;
  } else estelaX = null;
  for (const wp of wake) wp.z -= run.spd * dt;
  prune(wake, w => w.z > 2.4);

  // rocío a ras del agua (escala con la cercanía) — solo sobre agua; sobre tierra levanta polvo
  //
  // `mas` multiplica el rocio y por omision es 1: el PASILLO no cambia. Lo levanta una CINEMATICA,
  // y por una razon honesta — el pasillo es juego y el rocio no puede taparte lo que tenes que
  // esquivar; un plano rasante es una TOMA, y ahi el agua saltando ES el tema.
  // EL ESCALON DEL MEDIO ES LA BANDA, y por eso sale de `BANDA_ALT`: el salto de 1 a 3 gotas es una
  // de las formas en que el rocio te avisa que empezaste a cobrar x10, junto con las cortinas.
  // Queda con `<` estricto —a la altura justa ya estas en el escalon de arriba—; los otros dos
  // numeros son sueltos a proposito: el 2,8 es densidad pura y el 7 tiene hermano en ROCIADA_ALT
  // pero no esta atado, porque la densidad del rocio no tiene por que seguir a otro efecto.
  // (16/12, LA ESTELA DENSA) en camara lenta las gotas viven mas cuadros y se juntan muchas mas en pantalla: bien pegado al
  // agua y sin la concentracion, nacen ESTELA_DENSA.ROCIO veces mas para la misma nube
  const aguaRas = !!o.ras && Math.abs(run.t - run.rocioRasT) < 0.25;   // (23/12: el agua del poder la dibuja render/rociada_ras.js)
  const densa = alt <= ESTELA_DENSA.ALT && !run.tempoVisual ? ESTELA_DENSA.ROCIO : 1;
  const nSpray = aguaRas ? 0 : Math.round((alt < 2.8 ? 6 : alt < BANDA_ALT ? 3 : alt < 7 ? 1 : 0) * (o.mas || 1) * (1 - C.APAGA * canto) * densa);
  // LA PUNTA QUE CORTA EL AGUA (CANTO_AGUA): una cortina fina que sale de la punta de abajo, para arriba y hacia afuera
  // (16/12, el autor: "el chorro del ala no sigue los 45°") CON EL PODER, el agua se barre por el eje de la hoja (AGUA_RAS_GRADOS)
  // girado con el ala alabeada en pantalla (run.alaGiro, render/plane.js): ni la cortina ni el rocio caen derecho
  const giroA = o.ras && run.t - run.alaT < 0.25 ? (run.alaGiro || 0) : 0;
  const gB = o.ras ? AGUA_RAS_GRADOS * Math.PI / 180 + giroA : 0, bX = -Math.sin(gB), bY = Math.cos(gB);
  if (rayaI > 0.05 && !seco0 && !aguaRas) {
    const sT = proj(tipX, 0, PZ), lado = Math.sign(sn || 1), n = Math.round(C.GOTAS * rayaI + Math.random() * 0.8);
    for (let i = 0; i < n; i++) parts.push({
      x: sT.x + (Math.random() - 0.5) * 2, y: sT.y - 1,
      vx: lado * C.ABRE * (0.2 + Math.random()) + (Math.random() - 0.5) * 10 + bX * run.spd * ROCIO_BARRIDO * 0.6,
      vy: -C.SUBE * (0.4 + Math.random() * 0.8) * (0.5 + rayaI * 0.5) + bY * run.spd * ROCIO_BARRIDO * 0.6,
      life: 0.18 + Math.random() * 0.22,
      c: Math.random() < 0.6 ? P.foam : '#f2f7fb',
      r: (0.8 + Math.random() * 0.9) * (run.boost ? ROCIO_TURBO : 1),
    });
    // LA BRUMA: gotas gordas y lentas que quedan flotando sobre la punta (el velo de agua pulverizada)
    for (let i = 0; i < Math.round(C.BRUMA * rayaI + Math.random() * 0.6); i++) parts.push({
      x: sT.x + lado * Math.random() * 5, y: sT.y - 2 - Math.random() * 3,
      vx: lado * C.ABRE * 0.3 * Math.random() + bX * run.spd * ROCIO_BARRIDO * 0.8, vy: -(20 + Math.random() * 40) + bY * run.spd * ROCIO_BARRIDO * 0.8,
      life: 0.22 + Math.random() * 0.2, c: Math.random() < 0.5 ? P.foam : P.crest, r: 2 + Math.random() * 2,
    });
    // EL SURCO: salpicaduras chicas sobre la raya recien cortada, un poco detras de la punta
    for (let i = 0; i < Math.round(C.SURCO * rayaI + Math.random() * 0.6); i++) {
      const sS = proj(tipX + lado * (Math.random() * C.PAR), 0, PZ - Math.random() * 3);
      parts.push({ x: sS.x, y: sS.y - 1, vx: lado * (5 + Math.random() * 15) + bX * run.spd * ROCIO_BARRIDO, vy: -(30 + Math.random() * 60) + bY * run.spd * ROCIO_BARRIDO,
        life: 0.12 + Math.random() * 0.14, c: Math.random() < 0.5 ? '#f2f7fb' : P.foam, r: 0.7 + Math.random() * 0.6 });
    }
  }
  // DE DONDE SALE Y HACIA DONDE VA. Por omision es lo del PASILLO: una manchita angosta delante del
  // morro, que es donde uno la ve desde afuera del avion.
  //
  // DESDE ADENTRO ES OTRA COSA, y es el pedido del playtest: «el efecto rasante se hace adelante en
  // la punta, debe hacerse en los costados, bien alrededor de toda la cabina». Y es la verdad — a
  // dos metros del agua el avion levanta una cortina que el aire tira PARA ATRAS Y PARA AFUERA, y
  // desde la cabina lo que ves no es el chorro del morro (ese lo tapa el tablero): son los dos
  // muros de agua pasandote por al lado del canopy. Tres perillas, y las tres en 0 dejan el
  // pasillo exactamente como estaba:
  //   `ancho`  apertura del nacimiento, en unidades de MUNDO (4 = el chorrito del morro)
  //   `cerca`  cuanto mas cerca de la camara puede nacer: mas cerca = mas grande y mas afuera
  //   `abre`   cuanto se ABRE cada gota, proporcional a lo lejos del centro que nacio. Es lo que
  //            convierte una nube que sube en dos cortinas que se van a los costados.
  const ancho = o.ancho || 4, cerca = o.cerca || 2, abre = o.abre || 0;
  // SOBRE TIERRA NO ES AGUA EN MARRON (autor, 4/10): es otro gesto. Ver RAS_POLVO en data/tuning.js.
  // (sin `return`: el temblor del final vale igual sobre tierra)
  const seca = !!(o.tierra || o.pista);
  if (seca) polvoRas(nSpray, ancho, cerca, alt);
  for (let i = 0; i < (seca ? 0 : nSpray); i++) {
    const nace = (Math.random() - 0.5) * ancho;                  // de que lado del eje nacio
    const s = proj(plane.x + nace, 0, PZ - Math.random() * cerca);
    // TIERRA ES TODO LO QUE NO ES AGUA, y eso incluye la PISTA. Los dos datos existen porque dicen
    // cosas distintas —`tierra` es "hay relieve abajo" y `pista` es "estoy sobre la cabecera"— pero
    // para lo que salta son lo mismo: polvo, no espuma. Mirando solo `tierra`, rasar la pista de
    // salida levantaba agua de mar sobre el asfalto.
    const onLand = o.tierra || o.pista;
    const fuera = abre ? (s.x - W / 2) * abre : 0;
    // NACE EN LAS PUNTAS, a la misma distancia que las CORTINAS de punta de ala de render/plane.js
    // (F3.1). El agua que arranca un avion a ras sale de las puntas —son los vortices tocando la
    // superficie— y por eso son dos lineas y no un chorro central.
    //   fuente: https://pilotinstitute.com/wingtip-vortices/
    //
    // SE MIDE DESDE LA SOMBRA y no desde la punta dibujada, aunque la punta dibujada exista y este
    // medida (run.alaLx). Se probo con ella y fue un error: TODO el efecto de agua —la lengua, los
    // brazos en V, las cortinas— cuelga de la SOMBRA con geometria fija, y el sprite del PODER
    // muestra al avion desde 45°, corrido y girado respecto de esa sombra. Colgando el rocio del
    // sprite y las barras de la sombra, los dos se separaban justo al activar el poder.
    const punta = Math.random() < ROCIO_PUNTA;
    // (16/12) CON EL PODER, EL ALA ALABEADA: las puntas van sobre el ala girada en pantalla (`giroA`) y la de ABAJO —la que
    // roza el agua— se lleva casi todo
    const bajo = Math.sin(giroA) >= 0 ? 1 : -1, pesoBajo = 0.5 + 0.45 * Math.min(1, Math.abs(Math.sin(giroA)) / 0.5);
    const lado = punta ? (giroA ? (Math.random() < pesoBajo ? bajo : -bajo) : (Math.random() < 0.5 ? -1 : 1))
      : nace === 0 ? (Math.random() < 0.5 ? -1 : 1) : Math.sign(nace);
    const bx = s.x + (punta ? lado * ALA_PX * Math.cos(giroA) : 0);
    const by = s.y - 1 + (punta ? lado * ALA_PX * Math.sin(giroA) : 0);
    // LA COLUMNA: la primera mitad del gesto. El vortice levanta el agua DERECHO —una lineita
    // vertical de dos o tres pixeles— y recien despues el aire se la lleva. Va como particulas
    // APARTE y no como una curva porque el paso de particulas es lineal (x += vx*dt, con gravedad
    // fija y chica): una sola gota con envion arriba y barrido atras dibuja una DIAGONAL, no
    // "primero vertical y despues abierta". Con dos poblaciones si.
    // con el PODER la columna tiene su propia fraccion: sale ANTES del giro del eje, asi que si
    // desentona con las barridas se la baja ahi sin tocar el pasillo.
    if (punta && Math.random() < (o.ras ? ROCIO_RAS_COLUMNA : ROCIO_COLUMNA)) {
      parts.push({
        x: bx, y: by, vx: (Math.random() - 0.5) * 8, vy: -(150 + Math.random() * 90),
        life: 0.09 + Math.random() * 0.07,
        c: onLand ? '#6b6250' : (Math.random() < 0.5 ? P.foam : '#f2f7fb'),
        r: run.boost ? ROCIO_TURBO : 1,
      });
      continue;
    }
    // EL ANGULO SALE DE PERILLA (data/tuning.js, ROCIO_ABRE / ROCIO_BAJA). Arranco copiando la
    // pendiente de los brazos de la rociada —para que el rocio y las barras se leyeran como UN
    // efecto y no dos superpuestos— pero el autor lo tuneo aparte y hoy son distintas: la rociada
    // abre 4/1,3 (unos 18°) y el rocio 2/1,3 (unos 33°). Que sean dos perillas es justamente lo
    // que permite eso.
    //
    // Como todas las gotas salen del mismo lugar con velocidad CONSTANTE, su rastro es una V que
    // arranca en punta y se abre sola: no hay que programar "primero junto y despues abierto".
    // CADA VISTA TIENE SU PAR: en el pasillo una V corta, y con el poder puesto la que haga falta
    // para acompanar la figura del agua de esa hoja. Son dos pares y no uno con excepciones porque
    // tunear uno no tiene que mover el otro — que fue justo lo que costo encontrar.
    const rAbre = o.ras ? ROCIO_RAS_ABRE : ROCIO_ABRE;
    const rBaja = o.ras ? ROCIO_RAS_BAJA : ROCIO_BAJA;
    const rn = Math.hypot(rAbre, rBaja) || 1;
    // …Y CON EL PODER PUESTO, EL EJE SE INCLINA. El mundo no cambia, pero el avion se dibuja con la
    // hoja del poder, que lo muestra desde unos 45° al costado: la figura del agua se acuesta y el
    // rocio tiene que acompanarla. Es un giro del eje ENTERO, asi que vale igual con la V abierta o
    // con ROCIO_ABRE en 0 (donde, sin esto, el chorro caia derecho mientras todo se iba en diagonal).
    const g = (o.ras ? AGUA_RAS_GRADOS : 0) * Math.PI / 180 + giroA;   // (y con el ala alabeada, el eje gira con ella)
    const cg = Math.cos(g), sg = Math.sin(g);
    const ex0 = lado * (rAbre / rn), ey0 = rBaja / rn;
    const exr = ex0 * cg - ey0 * sg, eyr = ex0 * sg + ey0 * cg;
    const barrido = run.spd * ROCIO_BARRIDO;
    parts.push({
      x: bx, y: by,
      vx: (Math.random() - 0.5) * 14 + fuera + exr * barrido,
      vy: -(50 + Math.random() * 110) * (0.5 + lowI) * SALTO + eyr * barrido,
      life: 0.25 + Math.random() * 0.3,
      c: onLand ? (Math.random() < 0.6 ? '#6b6250' : '#4a4636') : (Math.random() < 0.7 ? P.foam : P.crest),
      // el TURBO engorda la gota en vez de agregar gotas: el presupuesto ya esta lleno (tuning)
      r: (1 + Math.random() * 1.3) * (run.boost ? ROCIO_TURBO : 1),
      // (25/11, el autor: "el agua aparece por encima del ala… solo en rasante"): con el poder el avion se ve de costado y
      // las gotas suben por delante del ala — van al FONDO, detras del avion (game.js dibuja los `fondo` antes)
      fondo: !!o.ras,
    });
  }
  // ESTE 4,5 NO ES LA BANDA aunque hoy valga lo mismo: es proximidad FISICA al agua —la marejada
  // promedia 1,1 y pica en 1,9—, no rentabilidad, y aparece dos veces porque es umbral Y rampa
  // (atarlo cambiaria la PENDIENTE del temblor, no solo donde arranca). Se puede querer el aviso
  // en 6 o solo en 3 sin mover el x10.
  if (alt < 4.5) run.shake = Math.max(run.shake, (4.5 - alt) * 0.3);   // no es la banda
}

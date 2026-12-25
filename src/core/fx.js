// FEEDBACK VISUAL compartido: proyeccion y helpers de efecto que varios sistemas disparan.
//
// Todo esto lo usan el vuelo, las colisiones, el momentum Y el render. Vive aca (y no dentro de
// un sistema) porque solo toca stores + paleta + las medidas del mundo: no necesita el closure
// de game.js. Sacarlo del monolito es lo que permite que systems/collision.js sea un archivo.

import { aEscala } from './hitbox.js';
import { upgrade } from './upgrade.js';
import { marca } from './marcas.js';
import { impacta } from './impactos.js';
import { desarma, sueltaPieza, pasoPieza, claveDe, rotMat } from './piezas_avion.js';
import { CORTES } from '../data/piezas_avion.js';
import { tomaGolpe } from './rotura.js';   // (23/12: que parte del avion pego)
import { S, cam, cfg, plane, stats } from './state.js';
import { cartel } from './cartel.js';
import { run } from './run.js';
import { geoActiva, geoPorPunto, esTierraEn, alturaSuelo, sueloEn } from './geografia.js';   // G1: agua o tierra, por punto
import { parts, popups, obstacles, estallidos } from './world.js';
import { P } from '../data/palette.js';
import { POLVO_ABRE, POLVO_BAJA, POLVO_BARRIDO, ESTALLIDO, DERRIBO, ARRASTRE, PIQUE, PART_DIV, PART_TAMANO, PART_MIN, PART_ABRE } from '../data/tuning.js';
import { recetaDe, CHUNKS_MAX, CHUNK_LIFE, SEC_N, SEC_T,
  ONDA_T, ONDA_R, ONDA_PUSH, CERCA, FLASH_T,
  CHAIN_R, CHAIN_DEPTH, CHAIN_DELAY, DESPIECE, PARTS_MAX,
  dadoDe, elegirVariante, MORIBUNDO_MAX, EYECT_P, EYEC_ASIENTO_T, VIDA_LARGA, piezaHorneada, ESTALLIDO_AVION } from '../data/despiece.js';

import { W, HOR, F, PZ } from '../render/ctx.js';
import { bendW } from './zigzag.js';
import { boom, duck, chapuzon, balaAlAgua } from '../systems/audio.js';

/** Proyeccion pseudo-3D: mundo (x,y,z) → pantalla. Devuelve tambien `k` (escala en esa z).
 *  Es la primitiva mas usada del juego (~40 sitios): la lee todo el render y las colisiones. */
export function proj(x, y, z) {
  z += cam.atras;   // (0 siempre, salvo la eyeccion de LAS ISLAS: core/eyeccion_islas.js)
  // DETRAS DEL OJO no hay pantalla. Con la camara de persecucion nada llega aca (el avion va 14 m
  // adelante); en PRIMERA PERSONA (core/cabina.js) el ojo esta en el avion y lo que ya paso —la
  // formacion, la cola, una pieza que vuela para atras— cae a z <= 0: se manda afuera del cuadro y
  // sin tamaño en vez de dividir por cero.
  if (z < 0.25) return { x: -1e5, y: -1e5, k: 1e-4 };
  const k = F / z;
  // EL ZIGZAG (PLAN_PASILLO_ZIGZAG Z1) entra ACA y en ningun lado mas del vuelo: a la
  // profundidad `z` el carril esta corrido de costado por lo que doblo el trazado entre la
  // camara y ese punto. Como TODO lo que se dibuja en el mundo pasa por esta funcion, con una
  // linea dobla el mundo entero — los obstaculos, el avion, las balas, las sombras, los popups.
  //
  // Con el zigzag apagado `bendW()` devuelve CERO EXACTO, asi que esto es `+ 0` y la cuenta
  // vuelve a ser, bit a bit, la de siempre. Esa es la garantia del item, y la cuida
  // `npm run unit`.
  return { x: W / 2 + (x - cam.x + bendW(z)) * k, y: HOR + (cam.y - y) * k, k };
}

/** LA MISMA PROYECCION, escrita en `o` en vez de en un objeto nuevo (21/12, RENDIMIENTO: los bucles calientes —las
 *  lomas, render/colinas.js— proyectan miles de vertices por cuadro). Misma cuenta, mismo orden: mismos bits. */
export function projEn(o, x, y, z) {
  z += cam.atras;
  if (z < 0.25) { o.x = -1e5; o.y = -1e5; o.k = 1e-4; return o; }
  const k = F / z;
  o.x = W / 2 + (x - cam.x + bendW(z)) * k; o.y = HOR + (cam.y - y) * k; o.k = k;
  return o;
}

// CUANTO DURA UN CARTEL: sale del LARGO DEL TEXTO, y no de una constante.
//
// Volando rasante nadie lee de un tiron. Se lee en RAFAGAS de decimas, entre correccion y
// correccion, porque la vista no se puede ir del centro: leer siete palabras cuesta tres o cuatro
// vistazos repartidos en varios segundos. Con una duracion fija —1,1 s para todo— un "+400"
// sobraba y una linea de radio de diez palabras se iba antes de que se terminara de leer. Eso no
// es un cartel que se pierde: es un cartel que le enseña al jugador a no leer los carteles.
//
// EL PISO ES EL VALOR DE SIEMPRE, y es deliberado: los puntajes son de una palabra y tienen que
// salir identicos al cuadro, porque son la mitad de los popups del juego y la que define el ritmo.
// Lo unico que cambia es lo que antes se iba corto.
export const POP_VIDA = 1.1;            // lo que dura un cartel de UNA palabra (el puntaje)
export const POP_SUBE = 14 * POP_VIDA;  // lo que sube de punta a punta: SIEMPRE lo mismo

/** Segundos que un cartel necesita en pantalla para su texto. */
export function vidaCartel(txt) {
  const palabras = String(txt).trim().split(/\s+/).length;
  return Math.max(POP_VIDA, Math.min(6, 0.6 + palabras * 0.32));
}

/** Texto flotante de feedback (puntaje, aviso) en coordenadas de mundo.
 *
 *  SUBE SIEMPRE LO MISMO, no siempre a la misma velocidad: la velocidad sale de la vida
 *  (`POP_SUBE / life`). Con la velocidad fija, un cartel que dura cuatro segundos se iba 56 px
 *  para arriba y terminaba de leerse en otra parte de la pantalla —o encima de otro instrumento—
 *  que es justo lo que la duracion variable venia a arreglar. El de una palabra da 14 exacto, o
 *  sea el numero de siempre. */
// LOS PUNTOS VAN ARRIBA (23/11, el autor: "los + de puntos sumarlos arriba directamente, asi no ensucian todo lo que viene
// de frente"): donde el puntaje se ve (POR LA PATRIA, el CICLO, las islas) el "+N" no nace en el mundo — sube al marcador
// (render/hud.js `ptsEn`). game.js prende `puntosArriba.on` cada cuadro.
// (6/12, el autor: "el +100 12KM que aparece a veces en verde no lo entiendo… Todo puntaje debe suceder cerca de la zona de
// puntaje"): tambien los "+N" que traen su motivo ("+100  12 KM", "+700  x7"): el numero lo pone el marcador (el salto del
// puntaje) y el motivo queda en `motivos` para que el marcador lo escriba al lado ("+100 · 12 KM")
// (11/12, el autor, viendo otro juego: "la forma en la que se cuentan puntos me gusta, que aparezca cerca del elemento y vaya
// hacia el coso de puntajes"): el "+N" NACE donde paso la cosa (x, y de pantalla del mundo) y VUELA al marcador; el numero del
// marcador sube recien cuando llega (render/hud.js ptsVuelan / ptsMostrado). `vuelan`: los que estan en el aire.
export const puntosArriba = { on: false, motivos: [], vuelan: [] };
// __puntoVuela (sonda): un "+N motivo" desde el medio de la pantalla del mundo, como lo dispararia un blanco
if (typeof window !== 'undefined') window.__puntoVuela = (n = 200, mot = '', x = 240, y = 120) => { popup(+x, +y, (mot ? mot + ' ' : '') + '+' + n); return JSON.stringify({ on: puntosArriba.on, vuelan: puntosArriba.vuelan.length }); };
// EL DAÑO VUELA A LA SALUD (12/12, el autor via DEMO: no veia el daño leve ir comiendo el reloj de vida; "como los puntos"):
// cada golpe que el avion aguanta larga un "-N" rojo que nace en el avion y vuela al reloj de SALUD (render/hud.js
// danoVuela). Lo llena systems/damage.js (takeHit, roce); { x, y } en px del mundo, n = puntos que pego (escudo + chapa).
export const danoVuela = [];
/** LAS CHISPAS DEL GOLPE (17/12): el daño de cada golpe que saca vida; las ubica y dibuja render/chispas.js sobre tu avion. */
export const chispasPedidas = [];
/** EL TEXTO DE UN GOLPE QUE NO SACA VIDA (15/12, el autor via DEMO: los textos de impacto "flotando cerca del avion", no en la
 *  pila de carteles de arriba a la derecha): esquivaste, la onda te freno, el escudo de la corrida… Flota en el mundo, junto
 *  a donde se lo pide (`x`, `y`: px del mundo, el avion), y se apaga ahi. Lo que SI saca vida va por `danoAlReloj`. */
// (19/12, el autor via DEMO: ESQUIVADO mas chico) `chico`: el tamaño del cartelito RASANTE PERFECTO, y si hay un rotulo
// grande cruzando, se corre para que no lo tape (game.js, donde se dibujan)
export function golpeTexto(x, y, txt, c, chico) {
  const n = popups.length; popup(x, y, txt, c, false, true);
  if (chico && popups.length > n) popups[popups.length - 1].chico = true;
}
// (15/12, el autor via DEMO: "el texto del golpe, flotando cerca del avion; si saca vida, que vuele al indicador de vida") —
// `mot` es LA CAUSA ("PÁJAROS", "ONDA EXPANSIVA"…): nace con el "-N" junto al avion y viaja con el al reloj de SALUD
/** EL GOLPE EN EL RELOJ DE SALUD (17/12, el autor via DEMO: "cada vez que te pegan, el reloj de SALUD tiene que reaccionar"):
 *  cuando fue el ultimo golpe que saco vida (performance.now; -1 = ninguno). Lo lee render/hud.js relojSaludFila. */
export const saludGolpe = { t0: -1 };
export function danoAlReloj(x, y, n, mot) {
  if (!(n >= 1) || !Number.isFinite(x) || !Number.isFinite(y)) return;
  saludGolpe.t0 = performance.now();
  danoVuela.push({ x, y, n: Math.round(n), mot: mot || '', t0: performance.now() });
  chispasPedidas.push(n);   // (17/12: la chispa en la chapa — render/chispas.js)
  if (chispasPedidas.length > 8) chispasPedidas.shift();
  if (danoVuela.length > 8) danoVuela.shift();
}
export function popup(x, y, txt, c, big, enMundo) {
  // (6/12, "de la misma forma y mismo estilo"): tambien "TEXTO +N" (la carpa, el choque de misiles…) — todo puntaje sale igual
  // (6/12, el autor, de los modos sin puntaje en pantalla — libro, tutorial, PERSECUCION, ARENA, PASADAS —: "Ocultarlos ahi"):
  // un puntaje NUNCA sale en el mundo. Donde se ve el puntaje lo muestra el marcador (render/hud.js ptsEn, con el motivo);
  // donde no, no se muestra. Los puntos se suman igual (los suma quien llama).
  const mp = /^(.*?)\s*\+\s*\d[\d.,]*(?![\d.,]|\s*%)\s*(.*)$/.exec(String(txt));
  if (mp) {
    const mot = [mp[1], mp[2]].map(t => t.trim()).filter(Boolean).join(' ');
    const n = parseInt((/\+\s*(\d[\d.,]*)/.exec(String(txt)) || [])[1]?.replace(/[.,]/g, '') || '0', 10);
    if (puntosArriba.on && n > 0 && Number.isFinite(x) && Number.isFinite(y)) puntosArriba.vuelan.push({ x, y, n, mot, c: c || null, t0: performance.now() });
    else if (mot && puntosArriba.on) puntosArriba.motivos.push(mot);
    return;
  }
  // (6/12, el autor: "todos los mensajes ... tienen que aparecer como aparecen los carteles ahi en esa zona; estan
  // actualmente en el aire los textos"): volando, un mensaje NUNCA flota en el mundo ni sube desde el medio de la
  // pantalla — va a la pila de carteles de arriba (core/cartel.js), con el mismo estilo que el resto. Solo en el
  // pasillo y la pista (`play`, `takeoff`), donde el HUD dibuja esa pila; la ARENA, las PASADAS y el MOMENTUM tienen
  // su propia pantalla y siguen con los suyos. `enMundo` lo deja donde esta (el titulo de una cinematica, LAS ISLAS)
  if (!enMundo && (S.state === 'play' || S.state === 'takeoff')) { cartel(String(txt), c || P.accent); return; }
  const life = vidaCartel(txt);
  popups.push({ x, y, txt, c: c || P.accent, life, vy: POP_SUBE / life, big: !!big });
}

/** Explosion: reventon de particulas en (x,y,z) + sacudon de camara. `big` la agranda y agacha
 *  la musica un instante (ducking). */
/** EL POLVO QUE LEVANTA UNA RUEDA — carreteo, despegue y el pasaje bajo antes de tocar.
 *
 *  LO LEVANTAN TODOS LOS AVIONES, no solo el tuyo, asi que esto se llama una vez por avion y por
 *  cuadro. Vivia COPIADO en dos lugares de game.js con la misma linea literal —y el segundo hasta
 *  lo decia: "el mismo del carreteo"—; dos copias de un efecto es un efecto que se va a
 *  desincronizar el dia que alguien toque una.
 *
 *  VA PARA ATRAS EN V CORTA (pedido de Matias, 15/9/2026), igual que el rocio de systems/vuelo.js.
 *  Antes el `vx` era al azar simetrico: una nubecita que se quedaba donde nacio mientras el avion se
 *  le iba, y a cualquier velocidad se leia como humo quieto. Ahora cada mota sale con la direccion
 *  (POLVO_ABRE de costado, POLVO_BAJA hacia atras) multiplicada por la velocidad, asi que la nube se
 *  abre sola en V y se estira cuanto mas rapido vas — sin programar ninguna etapa.
 *
 *  @param x,z   donde esta el avion, en coordenadas de MUNDO
 *  @param prob  cuanto levanta este avion por cuadro (el lider mas que los de la formacion)
 */
export function polvoSuelo(x, z, prob) {
  if (Math.random() >= prob) return;
  const s = proj(x + (Math.random() - 0.5) * 3, 0, z - Math.random() * 1.5);
  // el lado de la V lo decide DONDE nacio la mota respecto del eje, no una moneda: asi las de la
  // izquierda se van a la izquierda y la nube tiene dos brazos en vez de un abanico al azar.
  const lado = Math.random() < 0.5 ? -1 : 1;
  const n = Math.hypot(POLVO_ABRE, POLVO_BAJA) || 1;
  const barrido = run.spd * POLVO_BARRIDO;
  parts.push({
    x: s.x, y: s.y - 1,
    vx: (Math.random() - 0.5) * 10 + lado * (POLVO_ABRE / n) * barrido,
    // el envion hacia arriba se queda (la rueda patea la tierra para arriba); lo que se le suma es
    // el arrastre hacia atras, que en pantalla es HACIA ABAJO — el mundo viene hacia la camara.
    vy: -(15 + Math.random() * 25) + (POLVO_BAJA / n) * barrido,
    life: 0.4, c: '#6b6f62', r: 1.2, fondo: true,   // detras del avion (game.js, PARTS_FONDO_A)
  });
}

export function explodeAt(x, y, z, big, noBall, noShake) {
  if (big) marca('explosion grande');
  const s = proj(x, y, z);
  // LO QUE REVIENTA DETRAS DEL AVION VA DETRAS (9/12, el autor: "acaba de explotar el misil en el agua y se ve POR ENCIMA del
  // avion" / "cuando eso ocurre detras"): las chispas son de pantalla, sin z; `atras` las manda a la pasada de antes del avion
  // (game.js, junto a las `fondo`, pero a alfa entera)
  const atras = z > PZ + 1;
  for (let i = 0, n = big ? 24 : 12; i < n; i++) {
    const a = Math.random() * 6.283, v = (14 + Math.random() * 55) * Math.min(1.6, s.k / 3 + 0.4);
    parts.push({
      x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 15, life: 0.4 + Math.random() * 0.5,
      c: Math.random() < 0.6 ? P.accent : (Math.random() < 0.5 ? P.warn : P.dim), r: upgrade('explosiones') ? Math.max(0.5, Math.min(1.5, s.k * 0.12)) : Math.max(1, s.k * 0.35), atras,
    });
  }
  // BOLA DE FUEGO de frente. Se empuja como 'airboom' (el mismo tipo que usa la bomba reventada
  // en el aire) para reutilizar su reloj y su poda: ya se avanza en collision.js y en game.js.
  // `done: true` la deja fuera de toda colision — es puro dibujo.
  // `noBall`: el que llama pone su propia bola (el derribo usa una version PIXEL mas chica que
  // no tape los pedazos del avion) — aca quedan las chispas, el sacudon y el ducking.
  if (noBall && upgrade('fuego')) impacta(x, y, z, 'choque', big ? 1.3 : 0.9);   // (23/12: la que pega y no estalla, el golpe seco contra la chapa)
  if (!noBall) obstacles.push({ type: 'airboom', x, y, z, boomT: 0, scale: big ? 0.85 : 0.42, done: true });
  // `noShake`: el que llama pone SU sacudon. Lo usa morir() desde D3, que lo escala por distancia —
  // el sacudon fijo de aca hacia que una explosion a 300 m se sintiera igual que una al lado.
  // Sin el parametro, el comportamiento es el de siempre (§4.6: explodeAt no se rompe).
  if (!noShake) run.shake = Math.min(6, run.shake + (big ? 4.5 : 2));
  boom(big ? 0.16 : 0.08);
  if (big) duck(0.55);                      // explosion grande → ducking de la musica
}

/** LA COLUMNA DE LA BOMBA. Lo que hace que el impacto se lea como una bomba y no como un misil
 *  que revienta: un chorro ANGOSTO y ALTO que sube derecho y se desploma — espuma sobre el agua,
 *  tierra sobre el suelo. La bola de fuego de `explodeAt` va aparte; esto es lo que levanta. */
// __columnaEn (sonda): una columna de bomba (o un pique) delante del avion, para verla sin tirar la bomba
if (typeof window !== 'undefined') window.__columnaEn = (x = 0, dz = 40, chica = false) => { const z = dz; if (chica) piqueAgua(+x, 1, z); else columnaBomba(+x, 1, z, true); return 'ok'; };
export function columnaBomba(x, y, z, agua) {
  if (agua) chapuzon(3, z);   // (23/12: todo lo que levanta agua suena — systems/audio.js)
  // (28/11, el autor: "las tres del agua en pasillo e isla"): la columna de render/columna.js, alta y blanca en el agua;
  // en el suelo, de TIERRA —mas baja, mas ancha y mas rapida—. Objeto del mundo (`salpica`): avanza con el pasillo
  obstacles.push(agua
    ? { type: 'salpica', x, y, z, boomT: 0, dur: 2.4, alto: 20, h: 20, ancho: 3.4, gotas: 44, subeT: 0.22, caeT: 0.9, sem: Math.random() * 99, done: true }
    : { type: 'salpica', x, y, z, boomT: 0, dur: 2.0, alto: 12, h: 12, ancho: 3.8, gotas: 30, subeT: 0.18, caeT: 0.8, tierra: true, sem: Math.random() * 99, done: true });
}

/** UN PIQUE: la columna chica de una trazadora que cae al agua (el escape, PLAN_VUELTA_REAL V2).
 *  La hermana menor de `columnaBomba`: pocas gotas, baja, y se va rapido. */
export function piqueAgua(x, y, z, callado) {   // (`callado`: el que llama ya le puso su sonido)
  // (17/12, el autor: "sobre TIERRA, las balas del buque levantan agua del suelo"): el suelo bajo el pique decide. En
  // tierra, terrones y polvo —la columna chica en la paleta de TIERRA, nacida en el suelo, mas ancha y con mas terrones—
  const wz = run.dist + z;
  if (esTierraEn(x, wz)) {
    obstacles.push({ type: 'salpica', x, y: alturaSuelo(x, wz) + 0.2, z, boomT: 0, dur: 0.9, alto: 2.6, h: 2.6, ancho: 1.2, gotas: 22, subeT: 0.08, caeT: 0.5, rocio: 0.4, tierra: true, sem: Math.random() * 99, done: true });
    return;
  }
  if (!callado) chapuzon(1, z);
  // (28/11) la columna chica de render/columna.js, como objeto del mundo: avanza con el agua y se queda en el rebobinado
  obstacles.push({ type: 'salpica', x, y, z, boomT: 0, dur: 0.75, alto: 3.2, h: 3.2, ancho: 0.6, gotas: 8, subeT: 0.1, caeT: 0.4, sem: Math.random() * 99, done: true });
}

/** LA ESPUMA DE LA ROMPIENTE CUANDO REVIENTA (23/11, el autor: "se escucha y salen chispas como si las cosas chocaran
 *  algo invisible"): era `explodeAt` sin bola — chispas NARANJAS de impacto con su golpe. Esto es agua: un abanico ancho
 *  de gotas blancas y verde espuma que sube a lo largo de la cresta y cae pesado, sin un solo color de fuego. */
export function espumaRompe(x, y, z) {
  // (28/11) una cortina ancha y baja de rocio que salta de la cresta (render/columna.js), del agua y no del fuego
  obstacles.push({ type: 'salpica', x: x + (Math.random() - 0.5) * 6, y, z, boomT: 0, dur: 1.0, alto: 4.5, h: 4.5, ancho: 3, rocio: 0.1, gotas: 26, subeT: 0.15, caeT: 0.55, sem: Math.random() * 99, done: true });
}

/** EL PIQUE DE UNA MUNICION QUE CAE (2/10: "volando rasante cerca de los Sea Wolf o Sea Cat, que las
 *  municiones —misiles, disparos de la barcaza o de los aviones, incluso mis balas— caigan en el agua
 *  y salpiquen"). No es una lluvia de gotas —la primera version "parecen burbujas"—: es la raya de
 *  las fotos de un tiro que da en el mar, un penacho en V corta que CRECE desde el agua hacia arriba
 *  y se desvanece, con su espuma en la base. Aca se anota en el mundo (x y la z ABSOLUTA, asi queda
 *  atras al volar) y lo dibuja render/world.js (`drawPiques`). Cada municion tiene su altura y su
 *  ancho (PIQUE.TIPO: una bala es una raya finita, un misil una columna gorda), con algo de azar.
 *  Y salpica a los costados: unas gotas leves que salen en DIAGONAL, de abajo hacia arriba, mas bajas
 *  que el penacho — lo que lo hace agua y no una luz. Sobre tierra, terrones y polvo de ESE suelo. */
export const piques = [];
// __piques (QUITAR): cuantos piques hay vivos y cuantos en tierra — sin esto "no se ven" no distingue
// entre que no nacen y que nacen y no se dibujan
if (typeof window !== 'undefined') window.__piques = () => JSON.stringify({ n: piques.length, tierra: piques.filter(p => p.tierra).length, parts: parts.length });
if (typeof window !== 'undefined') window.__piqueEn = (x, z, tipo) => { piqueMunicion(+x, +z, tipo || 'bala'); return window.__piques(); };
// (24/12) `en` { ola, y, suelo }: el tiro dio en la cara de una ola (el penacho nace a esa altura y viaja con ella) o contra tierra levantada, `suelo` 'turba' | 'arena'
export function piqueMunicion(x, z, tipo = 'bala', en = null) {
  if (!(z > 2.5 && z < PIQUE.Z_MAX)) return;
  const T = PIQUE.TIPO[tipo] || PIQUE.TIPO.bala;
  const wz = run.dist + z, tierra = en ? !!en.suelo : esTierraEn(x, wz);
  // EN TIERRA, MAS GRANDE (3/10, el autor: "los efectos de las balas en el suelo no se ven"): contra
  // el pasto y las matas el penacho del tamaño del agua se perdia
  const enT = tierra ? en && en.y > 3 ? PIQUE.LEVANTA_X : PIQUE.TIERRA_X : en && tipo !== 'balaRas' ? PIQUE.OLA_X : 1;
  const alto = T.alto * enT * (0.8 + Math.random() * 0.4), ancho = T.ancho * enT * (0.8 + Math.random() * 0.4);
  // EN TIERRA (2/10: "lo mismo del agua pero para la tierra, con mas particulas alrededor y color
  // marron segun tierra"): nace a la altura del SUELO (las lomas), con el color de ESE suelo —la arena
  // de una costa, la turba adentro— y en vez de gotas levanta terrones y una nube de polvo baja.
  const arena = tierra && (en ? en.suelo : sueloEn(wz)) === (en ? 'arena' : 'coast');
  const y0 = en ? en.y : tierra ? alturaSuelo(x, wz) + 0.2 : PIQUE.Y;
  const C = tierra ? (arena ? PIQUE.ARENA : PIQUE.TURBA) : null;
  piques.push({ x, wz, y0, t0: run.t, alto, ancho, tierra, rgb: C ? C.rgb : PIQUE.AGUA_RGB, ola: en && en.ola || null, dz: en && en.ola ? z - en.ola.z : 0 });
  if (piques.length > PIQUE.MAX) piques.shift();
  // EN TIERRA, SOLO EL PENACHO (3/10, el autor: "oculta las particulas de tierra y deja solo el efecto
  // similar al agua pero con el color de tierra"): sin terrones ni nube de polvo. El penacho lo dibuja
  // render/world.js (`drawPiques`) con el color de ese suelo.
  if (tierra) return;
  if (tipo === 'misil') chapuzon(2, z); else if (tipo !== 'balaRas') balaAlAgua(z, 0.6);   // (la 'balaRas' ya suena: systems/collision.js)
  const s = proj(x, y0, z), k = s.k;
  const techo = Math.min(PIQUE.ALTO_PX, k * PIQUE.ALTO * alto) * PIQUE.GOTAS_ALTO;
  // LAS GOTAS (o los TERRONES) DE LOS COSTADOS: en diagonal, hacia afuera y arriba, mas bajas que el penacho
  const n = Math.round((tierra ? PIQUE.TERRONES : PIQUE.GOTAS) * (0.5 + 0.5 * ancho));
  for (let i = 0; i < n; i++) {
    const lado = i % 2 ? 1 : -1;
    const vy = -Math.sqrt(2 * 90 * techo * (tierra ? 0.5 + Math.random() * 0.9 : 0.3 + Math.random() * 0.7));
    parts.push({
      x: s.x + lado * Math.max(0.5, k * PIQUE.BOCA * ancho * 0.5), y: s.y,
      vx: lado * (0.4 + Math.random() * (tierra ? 1.3 : 0.8)) * -vy * (0.6 + 0.4 * ancho), vy,
      life: Math.min(0.9, (-2 * vy / 90) * (0.8 + Math.random() * 0.3)),
      c: tierra ? C.terron[(Math.random() * C.terron.length) | 0] : (Math.random() < 0.55 ? '#d6e8e4' : '#9dbcb8'),
      r: Math.max(0.6, k * (tierra ? 0.12 : 0.09) * (0.7 + 0.3 * ancho)),
      fondo: tierra,   // los terrones van detras del avion (game.js); las gotas del agua no se tocaron
    });
  }
  // …Y EN TIERRA, EL POLVO: una nube baja que se abre al ras y tarda en irse
  if (tierra) {
    for (let i = 0, m = Math.round(PIQUE.POLVO * (0.5 + 0.5 * ancho)); i < m; i++) {
      parts.push({ x: s.x + (Math.random() - 0.5) * k * 0.6 * ancho, y: s.y - Math.random() * 2,
        vx: (Math.random() - 0.5) * k * 2.2 * ancho, vy: -(3 + Math.random() * 9) * Math.min(2.5, 0.5 + k * 0.25),
        life: 0.7 + Math.random() * 0.6, c: C.polvo[(Math.random() * C.polvo.length) | 0],
        r: Math.max(0.8, k * 0.22 * (0.6 + 0.4 * ancho)), fondo: true });
    }
  }
}

// ---------------- EL DESPIECE (PLAN_DESTRUCCION D0) ----------------
//
// El derribo del jugador ya tenia el sistema bueno — pedazos con inercia que caen, rebotan y
// quedan humeando — pero era EXCLUSIVO del jugador: todo lo demas moria desvaneciendose. Esto lo
// generaliza sin reinventarlo: es el MISMO tipo 'chunk', la misma fisica y el mismo dibujo; lo
// unico nuevo es que la receta (cuantos, de que tamaño y color) sale de data/despiece.js.

/** Cuantos pedazos vivos hay ahora mismo. */
const chunksVivos = () => { let n = 0; for (const o of obstacles) if (o.type === 'chunk' && !o.liviano) n++; return n; };

/** Hace lugar para `n` pedazos nuevos: envejece los MAS VIEJOS hasta el borde de su vida, que es
 *  como se disuelven sin desaparecer de golpe. El cap manda sobre el espectaculo (§4.4) — pero al
 *  que acaba de morir NUNCA se le niega el despiece: se le quita lugar al que ya se estaba yendo. */
function hacerLugar(n) {
  let sobran = chunksVivos() + n - CHUNKS_MAX;
  if (sobran <= 0) return;
  const vivos = obstacles.filter(o => o.type === 'chunk' && !o.liviano);
  vivos.sort((a, b) => b.chunkT - a.chunkT);                 // los mas viejos primero
  // EL CAP ES DURO, y se cobra ACA y no en el prune del cuadro: envejecer al viejo y esperar a que
  // lo barra el filtro no alcanza — entre dos muertes casi simultaneas no siempre hay un cuadro en
  // el medio, y el tope se pasaba largamente (medido: 147 pedazos vivos con tope 60, y 78 despues
  // de un primer intento). Sacarlos de la lista es lo unico que garantiza el presupuesto (§4.4).
  for (let i = 0; i < vivos.length && sobran > 0; i++, sobran--) {
    const k = obstacles.indexOf(vivos[i]);
    if (k >= 0) obstacles.splice(k, 1);
  }
}

/** EL ACTA DE LA MUERTE (PLAN_DESTRUCCION_V2 §2): el contexto que decide la variante.
 *
 *  Todo sale de lo que YA existe en el instante del golpe — no hay estado nuevo que mantener ni
 *  nada que el llamador tenga que recordar. El unico dato que el llamador aporta es `killer`, que
 *  es lo unico que el objeto no puede saber de si mismo.
 *
 *  `lado` se lee del IMPULSO y no de la geometria: el impulso ES por donde entro la energia. Un
 *  balazo desde atras empuja hacia adelante (vz > 0) y eso es un impacto en la popa.
 */
export function actaDe(o, imp, killer) {
  const I = imp || {};
  const vx = I.vx || 0, vy = I.vy || 0, vz = I.vz || 0;
  const lado = Math.abs(vy) > Math.abs(vx) && Math.abs(vy) > Math.abs(vz) && vy < 0 ? 'arriba'
    : Math.abs(vx) > Math.abs(vz) ? (vx > 0 ? 'der' : 'izq')
    : (vz >= 0 ? 'popa' : 'proa');
  const enAire = (o.y || 0) > 4;
  return {
    killer: killer || 'canon',
    imp: { vx, vy, vz },
    mag: Math.hypot(vx, vy, vz),
    lado,
    alt: enAire ? 'aire' : ((geoPorPunto() ? !esTierraEn(o.x, run.dist + o.z) : cfg.terrain === 'sea') ? 'agua' : 'suelo'),
    masa: recetaDe(o.type).masa || 'medio',
    dado: dadoDe(o),
  };
}

/** DESPIEZA un objeto: lo convierte en escombro segun su receta.
 *
 *  @param o     el obstaculo que muere (de ahi salen tipo y posicion)
 *  @param acta  EL ACTA (v2 §2): `{ killer, imp, lado, alt, masa, dado, variante }`. Antes esto
 *               era el impulso pelado; ahora el impulso viaja adentro (`acta.imp`) junto con el
 *               resto del contexto. Se cambio la firma en vez de aceptar las dos formas: dos
 *               verdades para lo mismo es exactamente como se llega a que una quede vieja.
 *               El impulso sigue siendo lo mismo de siempre — `{ vz }` hacia adelante (la bala
 *               empuja, tu avion arrastra), `{ vx, vy }` para el que viene de un lado o de arriba.
 *
 *  No explota ni suena: eso lo pone el que llama (explodeAt sigue siendo suyo). Aca solo hay
 *  escombro — es lo que permite migrar tipo por tipo sin romper a nadie (§4.6). */
/** La receta EFECTIVA de una muerte: la del tipo con la variante encima. Un solo lugar donde se
 *  hace la mezcla — si `morir()` y `despiece()` la resolvieran cada uno por su lado, una variante
 *  podria cambiar el escombro y no la bola de fuego, que es media muerte. */
export function recetaEfectiva(tipo, variante) {
  const r = recetaDe(tipo);
  return variante && variante.receta ? Object.assign({}, r, variante.receta) : r;
}

export function despiece(o, acta) {
  const A = acta || {};
  const r = recetaEfectiva(o.type, A.variante);
  const I = A.imp || {};
  const bvz = I.vz || 0, bvx = I.vx || 0, bvy = I.vy || 0;
  hacerLugar(r.n);
  // ALTURA DE ORIGEN: los obstaculos de suelo no llevan `y` (se dibujan desde el piso con su `h`),
  // asi que el escombro nace a media altura del objeto y no bajo tierra.
  const y0 = Math.max(0.4, o.y != null && o.y > 0.4 ? o.y : (o.h ? o.h / 2 : 1));
  const dz = r.size[1] - r.size[0];
  for (let i = 0; i < r.n; i++) {
    const a = Math.random() * 6.283;
    obstacles.push({
      type: 'chunk', done: true, chunkT: 0,
      x: o.x + (Math.random() - 0.5) * 2.2,
      y: Math.max(0.5, y0 + (Math.random() - 0.5) * 1.6),
      z: o.z,
      vx: bvx + Math.cos(a) * r.spread * (0.35 + Math.random() * 0.65),
      vy: bvy + r.up * (0.35 + Math.random() * 0.8),
      // el impulso hacia adelante se reparte disparejo: si todos salieran igual serian una
      // formacion, no un destrozo
      vz: bvz * (0.45 + Math.random() * 0.55) + (Math.random() - 0.5) * 5,
      spin: Math.random() * 6.28, vspin: (Math.random() - 0.5) * 14,
      size: r.size[0] + Math.random() * dz,
      hot: Math.random() < r.hot,
      c: r.c[i % r.c.length], c2: r.c[r.c.length - 1],
      grav: r.grav || 1,                       // lo liviano PLANEA: la lona no cae como una chapa
      // LA PIEZA que se reconoce (el plato del radar, el rotor del helo): sale UNA sola y es la
      // primera. Gira mucho mas rapido que el escombro — es lo que la delata a la distancia.
      pieza: i === 0 ? r.pieza : null,
      vspin2: i === 0 && r.pieza ? (Math.random() < 0.5 ? -1 : 1) * 26 : 0,
      // LA MUERTE EN DOS ACTOS (D2): el ULTIMO pedazo es el resto grande — cae girando en espiral,
      // humeando, y revienta al tocar el suelo. Es la caida del helicoptero: el rotor se va por un
      // lado y el fuselaje se hace tirabuzon hasta el final.
      // LA PIEZA HORNEADA que le toca (render/partes.js). Se reparte por indice y no al azar: el
      // pedazo 0 es el que las variantes convierten en "la pieza grande", asi que la lista de la
      // receta ya viene en el orden en que conviene gastarlas.
      // LA PIEZA HORNEADA que le toca. El pedazo 0 se lleva LA FIRMA del tipo si esa firma tiene
      // modelo (PLAN_HORNEADO B5) — el rotor del helo, el plato del radar, el cañon del nido. Hasta
      // B5 `pieza` no tenia hoja y el render la dibujaba con tres recetas a mano para todas: una
      // barra, una elipse y un bulto. O sea que el rotor de un helicoptero y el cable de un poste
      // eran el mismo rectangulo, y lo unico que los separaba era el color.
      parte: i === 0 && piezaHorneada(r.pieza) ? r.pieza
        : (r.partes ? r.partes[i % r.partes.length] : null),
      espiral: r.caida === 'espiral' && i === r.n - 1,
      acto2: r.caida === 'espiral' && i === r.n - 1,
      ph: Math.random() * 6.28,
    });
  }
  // LA FORMA DE LA VARIANTE (v2 §3). El escombro ya esta: aca se le da a UNO o DOS pedazos el
  // papel grande que hace que la muerte se reconozca de lejos. Se REESCRIBEN pedazos que ya
  // existen en vez de agregar objetos nuevos — asi el presupuesto de D5 no se entera de nada.
  formaDeVariante(o, A, r, obstacles.slice(-r.n));
}

/** Le da silueta a la variante. Lo que distingue a las cuatro muertes del aire es CUANTOS PEDAZOS
 *  GRANDES quedan y que hacen; el color es el mismo fuselaje en las cuatro, y tiene que serlo. */
function formaDeVariante(o, A, r, cs) {
  const v = A.variante;
  if (!v || !cs.length) return;
  const primero = cs[0], ultimo = cs[cs.length - 1];
  const lado = A.dado < 0.5 ? -1 : 1;
  if (v.forma === 'ala') {
    // EL ALA sale ENTERA, grande y girando rapido; y planea, porque es una superficie.
    primero.pieza = 'ala'; primero.parte = 'ala'; primero.size = r.size[1] * 2.2; primero.grav = 0.45;
    primero.vspin2 = lado * 30; primero.vy = 6 + A.dado * 5; primero.vx = lado * 17;
    // EL RESTO se va en tirabuzon y revienta al tocar. Es la maquinaria de dos actos del helo
    // (D2) aplicada a otro cuerpo — no un sistema nuevo (§4.3 del plan viejo).
    ultimo.espiral = true; ultimo.acto2 = true; ultimo.size = r.size[1] * 1.7;
    ultimo.hot = true; ultimo.vida = VIDA_LARGA; ultimo.pieza = null; ultimo.parte = 'fuselaje';
  } else if (v.forma === 'partido') {
    // DOS MITADES que se separan: la PROA gira rapido y cae pesada; la COLA cae PLANA, tumbando
    // despacio y flotando. Van para lados opuestos: es lo que hace legible que se partio.
    // se partio POR EL FUSELAJE: adelante queda el morro, atras la cola con la tobera
    primero.pieza = null; primero.parte = 'morro'; primero.size = r.size[1] * 2.0; primero.vspin = 11 * lado;
    primero.vx = -lado * (14 + A.dado * 6); primero.grav = 1.2; primero.vida = VIDA_LARGA;
    ultimo.pieza = null; ultimo.parte = 'cola'; ultimo.size = r.size[1] * 1.8; ultimo.vspin = 1.3 * lado;
    ultimo.vx = lado * (14 + A.dado * 6); ultimo.grav = 0.65; ultimo.hot = true;
    ultimo.vida = VIDA_LARGA;
  } else if (v.forma === 'moribundo') {
    // ENTERO Y DE LARGO: este no cae, se ALEJA. La silueta es una linea de humo que se va y una
    // explosion lejos — la unica de las cuatro que no termina donde empezo.
    // el que se va muriendo es el AVION todavia entero: el tramo de fuselaje, no un ala suelta
    primero.pieza = 'ala'; primero.parte = 'fuselaje'; primero.size = r.size[1] * 2.4;
    primero.moribundo = true; primero.acto2 = true; primero.hot = true;
    primero.vida = VIDA_LARGA; primero.grav = 0;
    primero.vx = (A.dado - 0.5) * 8; primero.vy = -2; primero.vz = 30;
    primero.vspin = 0.7; primero.vspin2 = 0;
  }
  // LA EYECCION. Un piloto que alcanza a salir — no va en `desintegracion` porque de ahi no sale
  // nadie, y fingir que si seria el festival que el §6.5 prohibe.
  //
  // El dado es OTRO: reusar el mismo que eligio la variante ataria las dos decisiones (siempre se
  // eyectaria en las mismas variantes). Se deriva del primero, que lo mantiene determinista.
  const dado2 = (A.dado * 7.3) % 1;
  if (v.forma && dado2 < EYECT_P * (v.forma === 'moribundo' ? 1.8 : 1)) {
    obstacles.push({
      type: 'chunk', done: true, chunkT: 0, paraca: true,
      x: o.x, y: (primero.y || 2) + 1.5, z: o.z,
      vx: (A.dado - 0.5) * 7, vy: 15, vz: 5,
      spin: 0, vspin: 0, size: 0.95, hot: false,
      c: '#d8d2c4', c2: '#8f959b', grav: 0.1, vida: VIDA_LARGA, ph: 0, parte: null,
    });
  }
}

/** CHISPAZO del primer instante (D2). Dos naturalezas, y se distinguen a un cuadro de distancia:
 *  'metal' es acero contra acero — chispas blancas, rapidas y cortas; 'polvo' es mamposteria o
 *  lona — tierra que se levanta lenta y se queda flotando. */
export function chispazo(x, y, z, clase) {
  if (!clase) return;
  if (upgrade('fuego')) { impacta(x, y, z, clase === 'metal' ? 'choque' : 'tierra', clase === 'metal' ? 1 : 2.2); return; }   // (23/12: el chispazo dibujado, core/impactos.js)
  const s = proj(x, y, z);
  const metal = clase === 'metal';
  for (let i = 0, n = metal ? 14 : 18; i < n; i++) {
    const a = Math.random() * 6.283;
    const v = metal ? 60 + Math.random() * 90 : 10 + Math.random() * 26;
    parts.push({
      x: s.x, y: s.y,
      vx: Math.cos(a) * v, vy: Math.sin(a) * v - (metal ? 10 : 26),
      life: metal ? 0.12 + Math.random() * 0.16 : 0.7 + Math.random() * 0.6,
      c: metal ? (Math.random() < 0.5 ? '#fff4d6' : '#ffd98a')
        : (Math.random() < 0.5 ? '#8a8272' : '#6b6f62'),
      r: metal ? Math.max(1, s.k * 0.18) : Math.max(1, s.k * 0.4),
    });
  }
}

/** LA MUERTE COMPLETA de un objeto (D2): la bola que le corresponde, su chispazo, su escombro, sus
 *  secundarias y la columna que deja. Es el unico punto de entrada — quien mata algo llama a esto y
 *  no arma la escena a mano, que es como se llego a que carpa, helo, radar y deposito murieran
 *  idéntico.
 *
 *  `explodeAt` sigue existiendo y sigue siendo valido (§4.6): lo usan la bomba, el misil enemigo y
 *  todo lo que no es la muerte de un objeto con receta. */
export const MUERTES = [];   // bitacora de las ultimas muertes (la lee la sonda __muertes)
// La variante que salio en la ULTIMA muerte. La lee la sonda: sin esto, afirmar "salio `ala`" solo
// se puede por inspeccion visual, que es justo lo que el fixture viene a reemplazar.
export let ULTIMA_VARIANTE = null;

/** Cuantos "se van muriendo" hay en el aire ahora mismo. */
const moribundosVivos = () => obstacles.reduce((n, c) => n + (c.moribundo ? 1 : 0), 0);

/** UNA EXPLOSION QUE SE PUEDE ATRAVESAR (ver ESTALLIDO en data/tuning.js): la deja en el mundo y
 *  collision.js la cobra cuando el avion la cruza, segun su edad. Solo la regla, sin dibujo. */
export function estallido(x, y, z, r) {
  estallidos.push({ x, y, z, r, t: 0, cobrado: false });
}

export function morir(o, imp, depth, killer) {
  const d0 = depth || 0;
  // EL ACTA Y LA VARIANTE (v2). Se arman ACA, en el unico punto de entrada de la muerte, y no en
  // cada llamador: quien mata sabe con que mato y nada mas — el resto lo deriva el acta sola.
  const acta = actaDe(o, imp, killer);
  acta.variante = elegirVariante(o.type, acta);
  // CAP DEL MORIBUNDO (§6.2): es el unico que sigue vivo despues de morir, asi que es el unico que
  // puede acumularse. Pasado el tope cae a `ala`, que es la otra muerte del cañon — no se cancela
  // la variante, se sustituye: quedarse sin variante seria una muerte generica en medio de otras
  // cuatro que no lo son.
  if (acta.variante && acta.variante.forma === 'moribundo' && moribundosVivos() >= MORIBUNDO_MAX) {
    const alt = (DESPIECE[o.type].variantes || []).find(v => v.forma === 'ala');
    acta.variante = alt || null;
  }
  ULTIMA_VARIANTE = acta.variante ? acta.variante.id : null;
  const r = recetaEfectiva(o.type, acta.variante);
  MUERTES.push({ t: +run.t.toFixed(2), tipo: o.type, depth: d0, z: Math.round(o.z), var: ULTIMA_VARIANTE });
  if (MUERTES.length > 24) MUERTES.shift();
  const y0 = o.y != null && o.y > 0.4 ? o.y : (o.h ? o.h / 2 : 1);
  // LA BOLA — y su ausencia. Que la carpa no tenga es tan parte de su muerte como que el deposito
  // tenga la grande: una lona que revienta en llamas miente sobre de que esta hecha.
  if (r.bola) explodeAt(o.x, y0, o.z, r.bola === 'grande', false, true);   // el sacudon lo pone golpe()
  // …Y SU ZONA: lo que revienta con bola se puede atravesar, pero no recien reventado. EMBESTIDO
  // no: ahi el choque ya cobro lo suyo, y la explosion nace pegada al avion.
  if (r.bola && killer !== 'choque') estallido(o.x, y0, o.z, r.bola === 'grande' ? ESTALLIDO.R_GRANDE : ESTALLIDO.R_CHICA);
  else boom(0.06);
  chispazo(o.x, y0, o.z, r.chispa);
  // D3 — LA ONDA Y EL GOLPE. Lo grande manda onda; todo manda golpe, escalado por CUAN CERCA fue.
  if (r.bola === 'grande') onda(o.x, y0, o.z);
  golpe(o.x, o.z, r.bola === 'grande' ? 1 : r.bola ? 0.5 : 0.28);
  despiece(o, acta);
  // SECUNDARIAS: el combustible no explota de una: se va prendiendo. Cada una es un 'sec' con su
  // propio reloj — obstaculos como cualquier otro, asi que viajan con el mundo y no se quedan
  // clavadas en la pantalla mientras el avion sigue.
  if (r.sec) {
    const n = SEC_N[0] + ((Math.random() * (SEC_N[1] - SEC_N[0] + 1)) | 0);
    for (let i = 0; i < n; i++) obstacles.push({
      type: 'sec', done: true,
      x: o.x + (Math.random() - 0.5) * 7, y: Math.max(0.5, y0 + Math.random() * 4), z: o.z,
      t: 0.25 + Math.random() * SEC_T, grande: Math.random() < 0.35,
    });
  }
  // LA COLUMNA que queda ardiendo en el lugar
  if (r.humo) obstacles.push({ type: 'humo', done: true, x: o.x, y: 0, z: o.z, humoT: 0, humoMax: r.humo });
  // EL RESTO (PLAN_HORNEADO B1). Lo que QUEDA: la carcasa, con silueta propia, plantada donde
  // estaba la cosa. Hasta aca lo unico que sobrevivia a una muerte era la columna de humo, que se
  // apaga a los 6 segundos — pasabas de vuelta por el mismo lugar y el campamento estaba intacto.
  // El resto no se apaga: se queda hasta que el pasillo lo deja atras.
  //
  // NO LO DEJA LO QUE SE DESINTEGRA. `plane` y las variantes que revientan en el aire no tienen
  // `resto` en la receta, y eso es una respuesta, no un olvido: un avion que estalla a 200 m no
  // deja carcasa en el suelo, deja pedazos. La ausencia es tan expresiva como la presencia — la
  // misma regla que la bola de fuego que la carpa no tiene.
  //
  // `pose` se sortea UNA VEZ y viaja con el objeto: el edificio tiene tres estados de derrumbe y
  // la barcaza dos finales, y si se eligieran al dibujar, el resto parpadearia entre poses.
  if (r.resto) obstacles.push({
    type: 'resto', done: true, hoja: r.resto, x: o.x, z: o.z, y: 0,
    gy: o.gy || 0, h: o.h, esc: aEscala(o) ? aEscala(o).esc : 1, pose: Math.random(), flip: Math.random() < 0.5,
    de: o.hoja || null, colDe: o.col || 0,   // (que edificio era: su resto es el de esa casa, render/edificios_nuevos.js)
  });
  // D4 — EL ENCADENAMIENTO. Solo lo que revienta GRANDE prende a sus vecinos, y solo hasta
  // CHAIN_DEPTH saltos: sin las dos condiciones, un campamento denso se enciende entero de una vez
  // y deja de ser una jugada para ser un bug.
  if (r.bola === 'grande' && d0 < CHAIN_DEPTH) encadenar(o, d0);
}

/** Prende la mecha de los vecinos dentro de CHAIN_R. No los mata: les pone un RETARDO, que es lo
 *  que hace que la cadena se lea como una cadena y no como una explosion mas grande (plan §3). */
function encadenar(o, depth) {
  let i = 0;
  for (const v of obstacles) {
    if (v === o || v.done || v.chainT || v.hp === undefined || !DESPIECE[v.type]) continue;
    if (Math.hypot(v.x - o.x, v.z - o.z) > CHAIN_R) continue;
    // ESCALONADOS, no todos con su propio azar. Con retardos sorteados sueltos, dos vecinos podian
    // caer con 0.12 s de diferencia (medido) — y eso no se lee como una cadena, se lee como una
    // explosion con eco. Cada victima entra un escalon despues que la anterior.
    v.chainT = CHAIN_DELAY[0] + i * 0.22 + Math.random() * (CHAIN_DELAY[1] - CHAIN_DELAY[0]) * 0.5;
    v.chainDepth = depth + 1;
    i++;
  }
}

/** Se consumio la mecha: el vecino muere. Puntua con la racha que ya tenias — encadenar es la
 *  jugada de estilo, asi que paga como tal, pero con la economia que ya existe y no una nueva. */
function morirEnCadena(o) {
  const pts = Math.round(150 * (run.multShow || 1));
  run.score += pts; stats.air++;
  const s = proj(o.x, o.h ? o.h / 2 : 1, o.z);
  popup(s.x, s.y - 8, '+' + pts, P.warn);
  morir(o, { vz: 12, vy: 6 }, o.chainDepth || 1, 'cadena');
  o.z = -99; o.done = true;
}

/** EL GOLPE (D3): lo que la explosion te hace A VOS. `f` es su calibre (1 = deposito).
 *
 *  ESTO ES LA ETAPA ENTERA en tres lineas: hasta ahora toda explosion sacudia lo mismo, asi que
 *  una a 300 m se sentia igual que una pegada al ala — y con eso, ninguna se sentia. Acá el
 *  sacudon, el fogonazo y el ducking salen de la distancia real al avion.
 *
 *  La caida es CUADRATICA y no lineal a proposito: lineal, media pantalla de distancia todavia
 *  sacudia medio golpe. Lo que se quiere es que a `CERCA` metros ya casi no llegue nada. */
export function golpe(x, z, f) {
  const d = Math.hypot(x - plane.x, z - PZ);
  const cerca = Math.max(0, 1 - d / CERCA);
  const k = cerca * cerca * f;
  if (k < 0.02) return;                                  // lejos: se ve, no se siente
  run.shake = Math.min(7, run.shake + 7 * k);
  run.flash = Math.min(1, run.flash + 0.9 * k);
  if (k > 0.35) duck(0.55);                              // solo lo que te alcanza agacha la musica
}

/** LA ONDA (D3): el anillo que se abre. Es un obstaculo mas — viaja con el mundo y se poda con
 *  todo lo demas — y ademas EMPUJA el escombro que agarra adentro, que es lo que hace que dos
 *  muertes juntas se lean como una sola detonacion y no como dos efectos superpuestos. */
export function onda(x, y, z) {
  obstacles.push({ type: 'onda', done: true, x, y, z, ondaT: 0 });
  for (const c of obstacles) {
    if (c.type !== 'chunk') continue;
    const d = Math.hypot(c.x - x, c.z - z);
    if (d > ONDA_R || d < 0.01) continue;
    const k = (1 - d / ONDA_R) * ONDA_PUSH;
    c.vx += ((c.x - x) / d) * k;
    c.vz += ((c.z - z) / d) * k;
    c.vy += k * 0.35;
    c.vspin += (Math.random() - 0.5) * k;
  }
}

// ---------------- EL AVION QUE REVIENTA (13/12) ----------------
// Ver ESTALLIDO_AVION (data/despiece.js). Todo es `chunk` para que lo muevan, lo poden y lo dibujen los dos mundos (el que
// vuela y el que quedo detenido tras tu derribo) sin un tipo nuevo: `liviano` lo separa del escombro con pieza.
const EA = ESTALLIDO_AVION;
const entre = ([a, b]) => a + Math.random() * (b - a);
const livianosVivos = () => { let n = 0; for (const o of obstacles) if (o.liviano) n++; return n; };
/** Hace lugar para `n` livianos: se van los mas viejos (las bocanadas casi apagadas, las esquirlas por caer). */
function lugarLiviano(n) {
  let sobran = livianosVivos() + n - EA.LIVIANOS_MAX;
  if (sobran <= 0) return;
  const vivos = obstacles.filter(o => o.liviano).sort((a, b) => (b.chunkT / b.vida) - (a.chunkT / a.vida));
  for (let i = 0; i < vivos.length && sobran > 0; i++, sobran--) {
    const k = obstacles.indexOf(vivos[i]);
    if (k >= 0) obstacles.splice(k, 1);
  }
}
/** Una BOCANADA de humo en el MUNDO: se queda donde nacio (el mundo la lleva), crece y se apaga. */
function bocanada(x, y, z, r0, r1, vida, fuego) {
  obstacles.push({ type: 'chunk', done: true, liviano: 'humo', chunkT: 0, vida, x, y, z,
    vx: (Math.random() - 0.5) * 0.8, vy: 0.6 + Math.random() * 0.6, vz: 0, r0, r1, fuego, ph: Math.random() * 6.28 });
}

/** EL AVION REVIENTA: racimo, esquirlas y meteoros (13/12). `vz` es la inercia que traia (relativa al mundo, como la de
 *  los pedazos); `esc` escala todo (1 = un caza); `meteoros` cuantos pedazos grandes salen encendidos (null = al azar). */
export function estallidoAvion(x, y, z, { vz = 0, esc = 1, meteoros = null, racimo = true, esquirlas = 1 } = {}) {
  const R = EA.RACIMO, Q = EA.ESQUIRLAS, M = EA.METEOROS;
  const nQ = Math.round(Q.N * esquirlas * esc);
  lugarLiviano((racimo ? 1 : 0) + nQ);
  if (racimo) {
    // las bocanadas: posiciones y radios desparejos (un racimo, no una esfera), cada una con su demora
    const b = [];
    for (let i = 0; i < R.N; i++) {
      const a = Math.random() * 6.283, d = i === 0 ? 0 : R.R * esc * (0.35 + Math.random() * 0.65);
      b.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.8, r: R.R * esc * (0.45 + Math.random() * 0.4) * (i === 0 ? 1.25 : 1),
        t0: i === 0 ? 0 : Math.random() * 0.16, ph: Math.random() * 6.28 });
    }
    obstacles.push({ type: 'chunk', done: true, liviano: 'racimo', esc, vz0: vz, chunkT: 0, vida: R.DUR, x, y, z,
      vx: 0, vy: 0.4, vz, b });
  }
  for (let i = 0; i < nQ; i++) {
    // ESQUIRLAS: en todas direcciones (algo mas para arriba: el reventon empuja), con la inercia del avion encima
    const a = Math.random() * 6.283, e = Math.random() * 2 - 1, v = entre(Q.V) * Math.sqrt(esc), h = Math.sqrt(1 - e * e);
    obstacles.push({ type: 'chunk', done: true, liviano: 'esquirla', chunkT: 0, vida: entre(Q.VIDA), x, y, z,
      vx: Math.cos(a) * h * v, vy: e * v + 3, vz: Math.sin(a) * h * v + vz * (0.75 + Math.random() * 0.25),
      spin: Math.random() * 6.28, vspin: (Math.random() - 0.5) * 22, size: entre(Q.SIZE),
      c: Math.random() < 0.55 ? '#23262a' : Math.random() < 0.5 ? '#4a5056' : '#7d858c' });
  }
  // LOS METEOROS: pedazos grandes con pieza horneada (ala, motor, cola…), encendidos, que salen en abanico y caen en arco
  const nM = meteoros != null ? meteoros : Math.round(entre(M.N));
  if (nM > 0) hacerLugar(nM);
  const partes = recetaDe('plane').partes || [];
  const giro = Math.random() * 6.283;
  for (let i = 0; i < nM; i++) {
    const a = giro + (i / nM) * 6.283 + (Math.random() - 0.5) * 0.9, v = entre(M.V) * Math.sqrt(esc);
    obstacles.push({ type: 'chunk', done: true, chunkT: 0, meteoro: true, vida: M.VIDA, x, y, z,
      vx: Math.cos(a) * v, vy: entre(M.SUBE), vz: Math.sin(a) * v * 0.6 + vz * 0.9,
      spin: Math.random() * 6.28, vspin: (Math.random() - 0.5) * 9, size: entre(M.SIZE) * esc, hot: true,
      c: '#3c4146', c2: '#6a7178', grav: M.G / 30, parte: partes.length ? partes[(Math.random() * partes.length) | 0] : null,
      humoT: 0, ph: Math.random() * 6.28 });
  }
}
/** El humo de la parte que arde: una bocanada cada tanto, que queda en el mundo. */
function humeaPieza(o, dt) {
  if (o.chunkT > o.fuego || o.hundida || o.z < 3) return; const B = EA.METEOROS.BOCANADA, ala = /^ala/.test(o.q.p), cada = ala ? 0.045 : 0.05; o.humoT += dt;
  // (el ala larga un hilo, por donde se corto, y queda atras: que se vea el ala y no el humo)
  const l = ala ? (o.q.p === 'alaD' ? -1 : 1) * 1.1 : 0;
  while (o.humoT >= cada) { o.humoT -= cada; lugarLiviano(1); bocanada(o.x + o.R[0] * l, o.y + o.R[3] * l + 0.1, o.z + 0.6, B.R0 * (ala ? 0.45 : 1), B.R1 * (o.quieta ? 1.3 : ala ? 0.42 : 0.9), B.VIDA, !ala); }
}
/** La estela del meteoro: una bocanada cada HUMO_CADA s donde esta (que el mundo se lleva), mas chica y caliente al nacer. */
function humearMeteoro(o, dt) {
  const M = EA.METEOROS, B = M.BOCANADA;
  o.vx *= Math.max(0, 1 - dt * M.DRAG); o.vz *= Math.max(0, 1 - dt * M.DRAG);
  if (o.y <= 0.2) { o.meteoro = false; o.hot = false; return; }    // toco: se apaga
  o.humoT += dt;
  while (o.humoT >= M.HUMO_CADA) {
    o.humoT -= M.HUMO_CADA;
    lugarLiviano(1);
    bocanada(o.x, o.y, o.z, B.R0 * o.size, B.R1 * o.size, B.VIDA * (0.8 + Math.random() * 0.4), true);
  }
}
/** Un cuadro de un liviano. El racimo y la bocanada flotan (suben apenas y frenan); la esquirla frena con el aire y cae. */
function stepLiviano(o, dt) {
  o.chunkT += dt;
  if (o.liviano === 'esquirla') {
    const Q = EA.ESQUIRLAS, f = Math.max(0, 1 - dt * Q.DRAG);
    o.vx *= f; o.vz *= f; o.vy = o.vy * f - Q.G * dt;
    o.spin += o.vspin * dt;
    if (o.y <= 0) { o.y = 0; o.vx = o.vy = o.vz = o.vspin = 0; }
  } else {
    // el racimo frena despacio (es la masa del avion que sigue de largo); la bocanada nace quieta en el aire
    const f = Math.max(0, 1 - dt * (o.liviano === 'racimo' ? 0.25 : 2.2));
    o.vx *= f; o.vz *= f;
  }
  o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
}

// ---------------- EL AVION QUE SE PIERDE (16/10) ----------------
// El autor: "a veces puede explotar, otras se puede prender fuego, luego se eyecta el piloto y cae en la
// tierra, y despues de la eyeccion el avion puede explotar o caer prendido fuego, todo al azar. De cada
// 5 aviones 3 o 4 se eyectaban." Fuera de la campaña (que va por el guion) es lo que pasa con TODO
// avion propio que se pierde por misil o por fuego: el ultimo (game.js `die`) y el que deja lugar a un
// relevo. Es un objeto del MUNDO y no el avion del jugador: en el relevo ese avion pasa a ser el que
// entra. Es un `chunk` (con `derribado`) para moverse como el escombro en todos los estados — con la
// camara en el derribo, con el mundo en vuelo — y para que la colision lo ignore. Lo dibuja
// render/squad.js (`drawDerribado`); el dado y los tiempos estan en DERRIBO (data/tuning.js).
const azar = ([a, b]) => a + Math.random() * (b - a);
/** Pierde el avion `av` ({x, y}) por `tipo` ('misil' | 'bala'). `look` es la hoja que se dibuja.
 *  Devuelve el objeto (game.js mira `fin` para saber cuando termino de caer). */
export function derribar(av, tipo, look) {
  const D = DERRIBO;
  const dir = Math.random() < 0.5 ? -1 : 1;
  // SIN NAFTA ('seco'): no hay golpe ni fuego — el motor se apaga, planea, el piloto se eyecta siempre
  const seco = tipo === 'seco';
  const explota = !seco && Math.random() < (D.EXPLOTA[tipo] ?? 0.4);
  const eyecta = seco || Math.random() < D.P_EYECTA;
  const tEyecta = eyecta ? azar(D.EYECTA_T) : Infinity;
  const estalla = Math.random() < D.ESTALLA_P;
  const o = {
    type: 'chunk', done: true, chunkT: 0, derribado: true, vida: D.MAX_T + 4, look,
    x: av.x, y: Math.max(1.5, av.y), z: PZ, vx: dir * D.DERIVA, vy: D.VY0, vz: D.VZ,
    t: 0, roll: 0, dir, explota, tEyecta, eyecto: false, seco,
    tEstalla: estalla && !seco ? (eyecta ? tEyecta : 0.3) + azar(D.ESTALLA_T) : Infinity, fin: false,
    spin: 0, vspin: 0, size: 1, grav: 0, ph: 0, parte: null,
  };
  // EL GOLPE: o la bola de fuego (sigue cayendo, roto y en llamas) o el fuego que prende
  // (13/12) el golpe que lo rompe larga su racimo, chatarra y un pedazo encendido; el avion sigue cayendo en llamas
  if (explota) { explodeAt(o.x, o.y, o.z, true, true, true); estallidoAvion(o.x, o.y, o.z, { vz: upgrade('explosiones') ? Math.max(D.VZ, run.spd * 0.97) : D.VZ, esc: 0.8, esquirlas: 0.8, meteoros: 1 }); }
  else if (!seco) { boom(0.18, true); chispazoFuego(o); impacta(o.x, o.y, PZ + 2, 'choque', 1, o); }
  obstacles.push(o);
  if (claveDe(look) && !seco) { o.wz = run.dist + PZ; o.d0 = run.dist; o.vw = o.vwBase = run.spd; soltarPedazo(o, Math.round(D.GOLPE * (explota ? 1.6 : 1))); }
  // (23/12, UPGRADE) el golpe que lo rompe se lleva una parte: un ala o la deriva, y de ese lado rola
  if (explota) { const d = Math.random(); if (d < 0.7) pierde(o, dir > 0 ? 'der' : 'izq', 0.35 + d * 0.5, { x: dir * 8, y: 8, z: -4 }); else pierde(o, 'cola', 1, { x: -dir * 5, y: 10, z: -5 }); }
  return o;
}
function chispazoFuego(o) {
  const s = proj(o.x, o.y, o.z);
  for (let i = 0; i < 12; i++) {
    const a = Math.random() * 6.283, v = 30 + Math.random() * 60;
    parts.push({ x: s.x, y: s.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.35 + Math.random() * 0.3,
      c: Math.random() < 0.5 ? '#ffd27a' : '#ff8a3a', r: 1 + Math.random() });
  }
}
/** Un cuadro del derribado: cae rolando en llamas; en su momento salta el piloto; y revienta en el aire
 *  o al tocar el agua o el suelo. Termina con `fin` (y `chunkT` pasado: el prune comun se lo lleva). */
function stepDerribado(o, dt) {
  if (o.fin) { o.chunkT = o.vida + 1; return; }
  const D = DERRIBO;
  o.t += dt;
  o.vy = Math.max(D.VY_MAX, o.vy - D.G * dt);
  // (23/12, UPGRADE) SE LO VE CAER: el mundo sigue avanzando y el que caia quedaba atras de la camara en un tercio de segundo. Va por delante, a la marcha de
  // la camara y un poco mas (`vw`, en el mundo), hasta que revienta o toca
  // (25/12, el autor: "arrastro el avion que acababa de morir hacia el otro avion anterior") …MIENTRAS LA CAMARA VA PARA ADELANTE. Cuando vuelve a buscar al
  // que venia atras (game.js, el rebobinado) copiaba esa marcha y se iba para atras con ella: ahi se suelta (`libre`) y cae en su lugar, con lo que traia
  if (o.wz != null) { const v = dt > 0 ? (run.dist - o.d0) / dt : 0; o.d0 = run.dist; if (v < 0) o.libre = o.lejos = true;
    if (o.libre) o.vw *= Math.exp(-D.FRENA * dt); else o.vw = Math.max(v + D.VZ * 1.6, (o.vwBase || 0) * D.SUYA); o.wz += o.vw * dt; o.z = o.wz - run.dist - o.vz * dt; }
  o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt;
  o.roll += o.dir * D.ROLL * (o.seco ? 0.3 : 1) * dt;   // el seco planea: rola apenas
  // EL FUEGO Y EL HUMO: llamas pegadas al avion y la columna negra que deja atras (el seco no arde)
  const s = proj(o.x, o.y, o.z);
  if (!o.seco) for (let i = 0; i < 3; i++) parts.push({ x: s.x + (Math.random() - 0.5) * s.k * 1.2, y: s.y + (Math.random() - 0.5) * s.k * 0.6,
    vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 18, life: 0.18 + Math.random() * 0.2,
    c: ['#fff1b0', '#ffc24a', '#ff7a2a'][i], r: upgrade('explosiones') ? 0.5 : Math.max(1, s.k * (0.35 - i * 0.07)) });
  // (13/12) LA COLUMNA NEGRA queda en el MUNDO: bocanadas que no se mueven con la camara, asi la estela dibuja por donde cayo
  if (!o.seco) {
    o.humoT = (o.humoT || 0) + dt;
    const B = EA.METEOROS.BOCANADA;
    while (o.humoT >= EA.METEOROS.HUMO_CADA) { o.humoT -= EA.METEOROS.HUMO_CADA; lugarLiviano(1); bocanada(o.x, o.y, o.z, B.R0 * 1.6, B.R1 * 1.8, B.VIDA * 1.2, true); }
  }
  // SE VA DESINTEGRANDO: los pedazos quedan atras con el mundo (25/12)
  if (o.wz != null && !o.seco) { o.pedT = (o.pedT || 0) + dt * D.PEDAZOS; while (o.pedT >= 1) { o.pedT--; soltarPedazo(o, 1); } }
  const wz = run.dist + o.z;
  const tierra = esTierraEn(o.x, wz);
  const suelo = tierra ? alturaSuelo(o.x, wz) + 0.5 : 1;
  // LA EYECCION: el mismo paracaidas del piloto ARGENTINO (fila 0 de la hoja) — si todavia hay altura
  if (!o.eyecto && o.t >= o.tEyecta && o.y > suelo + 2) {
    o.eyecto = true;
    run.eyectados = (run.eyectados || 0) + 1;   // (lo lee el KIT DE SUPERVIVENCIA, game.js)
    if (o.alEyectar) o.alEyectar();   // (23/12: el avion era el del jugador — la cuenta del logro, game.js)
    boom(0.06, true);
    obstacles.push({
      type: 'chunk', done: true, chunkT: 0, paraca: true,
      x: o.x, y: o.y + 0.5, z: o.z + 1,
      vx: -o.dir * 2, vy: 9, vz: o.wz != null ? o.vw * 0.8 : o.vz, ...(o.wz != null ? { mundo: true, wz: o.wz + 1 } : null), spin: 0, vspin: 0, size: 0.95, hot: false,
      c: '#d8d2c4', c2: '#8f959b', grav: 0.1, vida: 7, ph: 0, parte: null, arg: true,
    });
  }
  // EL FINAL: revienta en el aire, o al tocar (o se le acaba el tiempo)
  const estalla = o.t >= o.tEstalla && o.y > suelo + 1.5;
  const toca = o.y <= suelo || o.t > D.MAX_T;
  if (estalla || toca) {
    if (toca) o.y = Math.max(o.y, suelo);
    explodeAt(o.x, o.y, o.z, true, true, true);
    estallidoAvion(o.x, o.y, o.z, { vz: o.vz });
    boom(0.25, true);
    if (!desarma(o.look, { x: o.x, y: o.y, wz: run.dist + o.z, vx: o.vx, vy: estalla ? o.vy * 0.5 : 6, vw: o.vw || run.spd, R: rotMat(caboDe(o), 0, -o.roll), w: [0, 0, -o.dir * DERRIBO.ROLL] }, o.roto)) despiece({ type: 'plane', x: o.x, y: o.y, z: o.z }, { imp: { vz: o.vz, vy: estalla ? 4 : 8 } });
    if (toca) columnaBomba(o.x, o.y, o.z, !tierra);
    o.fin = true;
  }
}

// ---------------- EL ARRASTRE (4/12) ----------------
// El autor: "la fisica de la colision quiero mejorarla bastante, no me gusta que desaparezca directamente"
// → que el avion se ARRASTRE (rebota, derrapa, da vueltas), que queden PEDAZOS en el mundo y que lo que
// chocaste reaccione. Hasta aca el choque cambiaba el avion por la bola de fuego en el mismo cuadro.
// Ahora el avion entero sigue con tu velocidad: pega, rebota, se arrastra por el agua o la tierra
// rolando y largando chispas o agua, se le van saliendo pedazos, y RECIEN al frenar revienta (`alFin`, que
// pone game.js: la explosion grande del choque de siempre, en donde quedo). Contra una PARED (acantilado,
// los palos o el casco del buque) no hay de largo: rebota para atras y cae al pie.
// Vive en coordenadas de MUNDO (`wz`), no de camara: asi frena de verdad contra el suelo, la camara que lo
// sigue lo puede dejar atras, y no depende de cuanto avance el mundo en cada estado (dead, relevo, vuelo).
// El dibujo es el del derribado (render/squad.js `drawDerribado`): la hoja del avion girada por `roll`.
// Las perillas en ARRASTRE (data/tuning.js).
export function arrastrar(av, look, pared, alFin) {
  const A = ARRASTRE;
  const dir = (av.vx || 0) > 0.5 ? 1 : (av.vx || 0) < -0.5 ? -1 : Math.random() < 0.5 ? -1 : 1;
  const vw = Math.max(20, run.spd) * (pared ? -A.PARED_REBOTE : A.VZ0);
  const o = {
    type: 'chunk', done: true, chunkT: 0, derribado: true, arrastre: true, vida: A.MAX_T + 6, look,
    x: av.x, y: Math.max(0.6, av.y), z: PZ, wz: run.dist + PZ, vw, vx: dir * A.DERIVA, vy: pared ? 3 : av.y < 3 ? A.SALTO : Math.min(0, av.vy || 0) - 4,   // (a ras el golpe lo hace PICAR; en el aire cae)
    t: 0, roll: av.roll || 0, vroll: dir * A.ROLL0, dir, toques: 0, fin: false, alFin, tChispa: 0,
    spin: 0, vspin: 0, size: 1, grav: 0, ph: 0, parte: null, tEyecta: Infinity,
  };
  obstacles.push(o);
  const g = tomaGolpe(av.vx, pared); if (g) rompeParte(o, g);   // (con UPGRADE: se rompe por donde pego)
  impacta(o.x, o.y, PZ + 2, 'choque', 2.2, o);   // (23/12, UPGRADE: el golpe contra lo que chocaste — render/fuego_nuevo.js)
  // LOS PEDAZOS QUE YA SALIERON (los del objeto que chocaste, que se rompio un instante antes —
  // collision.js `morir`—) pasan a vivir en el MUNDO y duran mas: quedan tirados ahi y se ven pasar
  anclarPedazos(o.x, PZ, 14);
  return o;
}
/** Hacia donde apunta la trompa del que cae: sigue su camino. */
const caboDe = o => Math.max(-0.75, Math.min(0.4, o.vy * 0.04));
/** LE FALTA UNA PARTE MAS (23/12, UPGRADE, los aviones con partes propias): sale la pieza en 3D, de su lugar. `k`: izq | der | cola | trompa. */
function pierde(o, k, corte = 1, e = { x: 0, y: 8, z: 0 }) {
  const k3 = claveDe(o.look); if (!k3) return false; const r = o.roto = o.roto || { izq: 0, der: 0, cola: 0, trompa: 0 }; if (r[k]) return false; r[k] = corte; o.rotoV = (o.rotoV || 0) + 1;
  const R = rotMat(o.cab != null ? o.cab : caboDe(o), o.gui || 0, -o.roll), q = k === 'der' || k === 'izq' ? { p: k === 'der' ? 'alaD' : 'alaI', a: corte * CORTES[k3].span, b: 9 } : k === 'cola' ? { p: 'deriva' } : { p: 'punta' };
  const de = o.wz != null ? o : { ...o, wz: run.dist + o.z, vw: run.spd };
  sueltaPieza(k3, o.look, { ...de, R, w: [0, 0, -(o.vroll != null ? o.vroll : o.dir * DERRIBO.ROLL)] }, q, e); return true;
}
/** SE ROMPE POR DONDE PEGO (23/12, el autor: "si colisiona un ala, romper esa ala, y asi"): el ala o la cola sale volando entera (render/avion_roto.js
 *  la corta del mismo avion) y lo que queda cae distinto. No toca cuanto dura la caida ni a que velocidad avanza: la camara y la eyeccion, igual. */
function rompeParte(o, g) {
  const r = o.roto = o.roto || { izq: 0, der: 0, cola: 0, trompa: 0 }, k = g.parte === 'ala' ? (g.lado > 0 ? 'der' : 'izq') : g.parte;
  if (k === 'panza' || r[k]) return; r[k] = g.corte || 1;
  const k3 = claveDe(o.look); o.rotoV = (o.rotoV || 0) + 1; o.semR = o.semR || 1 + obstacles.length * 7 + (run.dist | 0) % 997;
  // (en el aire sigue con lo que traia: se lo ve partirse, frena recien al tocar; contra una pared, rebota como siempre)
  if (o.rotoV === 1 && !o.toques) { if (o.vw > 0) o.vw = Math.max(o.vw, run.spd * 0.98); o.vy = Math.max(o.vy, g.parte === 'ala' ? 4 : 3); }
  if (k === 'trompa') { if (k3) { r.trompa = 0; pierde(o, 'trompa', 1, { x: o.dir * 4, y: 9, z: -o.vw * 0.1 }); } soltarPedazo(o, 5); return; }
  const L0 = k === 'cola' ? 0 : g.lado; if (k3) {   // (23/12, con partes propias: sale la pieza de verdad, en 3D)
    if (L0 && o.rotoV === 1) { o.dir = L0; o.vroll = L0 * ARRASTRE.ROLL0 * 1.25; o.vx = L0 * ARRASTRE.DERIVA * 1.3; }
    const c = r[k]; r[k] = 0; o.rotoV--; pierde(o, k, c, { x: L0 * 5 + (L0 ? 0 : 1.5), y: 9, z: -o.vw * 0.03 }); soltarPedazo(o, 3); return;
  }
  const L = k === 'cola' ? 0 : g.lado, c = Math.cos(o.roll), s = Math.sin(o.roll), d = L * 1.8;
  if (L && o.rotoV === 1) { o.dir = L; o.vroll = L * ARRASTRE.ROLL0 * 1.25; o.vx = L * ARRASTRE.DERIVA * 1.3; }   // (sin un ala, rola y se va para ese lado)
  obstacles.push({ type: 'chunk', done: true, chunkT: 0, mundo: true, trozo: L || 'cola', corte: r[k], look: o.look, semR: L > 0 ? o.semR + 5 : o.semR, rotoV: 0,
    x: o.x + d * c, y: Math.max(0.4, o.y - d * s + (L ? 0 : 1.2)), z: o.wz - run.dist, wz: o.wz, vx: o.vx + L * 5 + (L ? 0 : 1.5), vy: Math.max(7, o.vy * 0.6 + 8), vz: o.vw * 0.8,
    spin: o.roll, vspin: (L || o.dir) * 6.5, size: 1, hot: true, grav: 0.85, vida: ARRASTRE.RESTOS, ph: 0, parte: null });
  soltarPedazo(o, 3);
}
/** Donde quedo el muñon que arde: en el ala rota, o en el medio si no falta ninguna. En unidades de mundo, girado con el avion. */
function munon(o) { const r = o.roto; if (!r || (!r.izq && !r.der)) return [0, 0]; const l = r.der && (!r.izq || o.dir > 0) ? r.der : -r.izq, d = l * 1.5; return [d * Math.cos(o.roll), d * Math.sin(o.roll)]; }
/** Pasa al mundo los pedazos recien nacidos cerca de (x, z): quedan donde caen y duran `A.RESTOS` s. */
function anclarPedazos(x, z, r) {
  for (const c of obstacles) {
    if (c.type !== 'chunk' || c.derribado || c.paraca || c.mundo || c.chunkT > 0.12) continue;
    if (Math.abs(c.x - x) > r || Math.abs(c.z - z) > r) continue;
    c.mundo = true; c.wz = run.dist + c.z; c.vz += Math.max(0, run.spd) * 0.15;
    c.vida = Math.max(c.vida || CHUNK_LIFE, ARRASTRE.RESTOS * (0.7 + Math.random() * 0.3));
  }
}
function stepArrastre(o, dt) {
  // LOS RESTOS QUEDAN (8/12, el autor: "el avion cuando impacta explota desapareciendo, es horrible el efecto. Choque con una
  // ola y hace PLAF, revienta como un globo"): despues de la explosion el casco no se borra — queda quemado donde paro,
  // ardiendo en tierra o hundiendose de a poco en el mar, y se va con el mundo
  if (o.fin) {
    o.restoT = (o.restoT || 0) + dt;
    o.z = o.wz - run.dist;
    if (o.hunde) { o.y -= ARRASTRE.HUNDE * dt; o.roll += (o.dir * 0.5 - o.roll % (Math.PI * 2)) * Math.min(1, dt); }
    const s = proj(o.x, Math.max(0, o.y), o.z);
    if (Math.random() < dt * 14) parts.push({ x: s.x + (Math.random() - 0.5) * s.k, y: s.y,
      vx: (Math.random() - 0.5) * 8, vy: -10 - Math.random() * 10, life: 1 + Math.random() * 0.6,
      c: o.hunde ? (Math.random() < 0.5 ? '#c9d3d6' : '#8f9a9e') : Math.random() < 0.6 ? '#2b2b28' : '#4a4a42', r: Math.max(1.4, s.k * 0.45) });
    if (!o.hunde && Math.random() < dt * 10) parts.push({ x: s.x + (Math.random() - 0.5) * s.k * 0.8, y: s.y,
      vx: (Math.random() - 0.5) * 6, vy: -6 - Math.random() * 10, life: 0.2 + Math.random() * 0.2, c: Math.random() < 0.5 ? '#ffc24a' : '#ff7a2a', r: Math.max(1, s.k * 0.25) });
    if (o.restoT > ARRASTRE.RESTO_S || o.z < -4 || (o.hunde && o.y < -ARRASTRE.HUNDIDO)) o.chunkT = o.vida + 1;
    return;
  }
  const A = ARRASTRE;
  o.t += dt;
  o.z = o.wz - run.dist;
  const wz = o.wz;
  const tierra = esTierraEn(o.x, wz);
  const suelo = (tierra ? alturaSuelo(o.x, wz) : 0) + 0.45;
  o.vy -= A.G * dt;
  o.x += o.vx * dt; o.y += o.vy * dt; o.wz += o.vw * dt;
  if (o.roto && o.y > suelo) {   // EN EL AIRE, LO QUE LE FALTA MANDA: sin un ala rola cada vez mas para ese lado; sin las dos, da vueltas parejo; sin cola, se bambolea
    const r = o.roto, falta = (r.der ? 1 : 0) - (r.izq ? 1 : 0);
    o.vroll += falta * 9 * dt; o.vx += falta * 5 * dt; if (r.cola) o.vroll += Math.sin(o.t * 11) * 34 * dt;
    o.vroll = Math.max(-11, Math.min(11, o.vroll));
  }
  o.roll += o.vroll * dt;
  // (23/12) la trompa sigue el camino —sube al picar, se clava al caer— y arrastrandose se cruza
  o.cab = (o.cab || 0) + (Math.max(-0.7, Math.min(0.5, o.vy * 0.045)) - (o.cab || 0)) * Math.min(1, dt * 5); o.gui = (o.gui || 0) + o.dir * (o.toques ? 1.5 : 0.35) * dt;
  const s = proj(o.x, o.y, o.wz - run.dist), mu = munon(o), mx = mu[0] * s.k, my = mu[1] * s.k;
  let pisa = false;
  if (o.y <= suelo) {
    o.y = suelo;
    pisa = true;
    if (o.vy < -A.REBOTA_MIN) {
      // EL GOLPE CONTRA EL PISO: rebota (cada vez menos), se le sale un pedazo y gira mas
      o.toques++;
      o.vy = -o.vy * A.REBOTE;
      o.vw *= A.PIERDE_TOQUE; o.vx *= 0.7;
      o.vroll += o.dir * A.ROLL_TOQUE * (0.6 + Math.random() * 0.8);   // (para el mismo lado: da vueltas, no se sacude)
      boom(0.08 + Math.min(0.1, -o.vy * 0.01), true);
      run.shake = Math.max(run.shake, 5);
      golpeArrastre(o, s, tierra, 14); if (!tierra) chapuzon(2, o.wz - run.dist);
      soltarPedazo(o, 1 + (Math.random() < 0.5 ? 1 : 0));
      // (23/12, con partes propias) cada golpe le arranca algo mas, y se lo ve: la deriva si cayo panza arriba o de cola, la trompa si se clavo
      if (claveDe(o.look)) { const inv = Math.cos(o.roll) < 0.2; if (o.toques === 1) { if (!pierde(o, inv || o.cab > 0 ? 'cola' : 'trompa', 1, { x: -o.dir * 5, y: 9, z: o.vw * 0.05 })) pierde(o, 'cola', 1, { x: -o.dir * 4, y: 9, z: 0 }); } else pierde(o, 'cola', 1, { x: o.dir * 5, y: 8, z: 0 }); }
      // y EL ALA QUE PEGA CONTRA EL PISO tambien se parte: la que venia abajo
      const baja = Math.sin(o.roll); if (o.roto && Math.abs(baja) > 0.4) { const l = baja > 0 ? 1 : -1; if (!o.roto[l > 0 ? 'der' : 'izq']) { rompeParte(o, { parte: 'ala', lado: l, corte: 0.5 + (o.semR || 3) % 5 * 0.05 }); impacta(o.x + l * 1.6 * Math.cos(o.roll), o.y, o.wz - run.dist, tierra ? 'tierra' : 'metal', 1.6); } }
    } else o.vy = 0;
  }
  if (pisa) {
    // EL ARRASTRE: frena contra el agua o la tierra; el giro se va apagando con la velocidad
    o.vw = Math.sign(o.vw) * Math.max(0, Math.abs(o.vw) - (tierra ? A.FRENO_TIERRA : A.FRENO_AGUA) * dt);
    o.vx *= Math.max(0, 1 - dt * 2);
    o.vroll *= Math.max(0, 1 - dt * A.ROLL_FRENO);
    // las chispas (tierra) o el agua que levanta (mar), segun lo rapido que va
    const k = Math.min(1, Math.abs(o.vw) / 40);
    o.tChispa -= dt;
    if (o.tChispa <= 0) { o.tChispa = 0.03; golpeArrastre(o, s, tierra, Math.round(2 + k * 5)); }
    if (Math.random() < dt * A.PEDAZO_S * k) soltarPedazo(o, 1);
  }
  // EL FUEGO Y EL HUMO, siempre: viene roto
  for (let i = 0; i < 2; i++) parts.push({ x: s.x + mx + (Math.random() - 0.5) * s.k * 1.2, y: s.y + my + (Math.random() - 0.5) * s.k * 0.5,
    vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 18, life: 0.18 + Math.random() * 0.2,
    c: ['#fff1b0', '#ffc24a', '#ff7a2a'][i + (Math.random() < 0.5 ? 1 : 0)], r: Math.max(1, s.k * (0.32 - i * 0.07)) });
  if (Math.random() < (o.roto ? 0.45 : 0.8)) parts.push({ x: s.x + mx + (Math.random() - 0.5) * s.k, y: s.y + my,
    vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 12, life: 0.9 + Math.random() * 0.5,
    c: Math.random() < 0.6 ? '#2b2b28' : '#4a4a42', r: Math.max(1.4, s.k * 0.5) });
  // EL FINAL: casi quieto en el piso (o se acabo el tiempo) → revienta ahi
  if ((pisa && Math.abs(o.vw) < A.PARA && o.t > A.MIN_T) || o.t > A.MAX_T) {
    if (claveDe(o.look)) o.roto = o.roto || {};
    o.fin = true;
    o.hunde = !tierra && !(cfg.coast > 0 && wz < cfg.coast); o.vw = 0;   // (en la pista no se hunde) o.vx = 0; o.vroll = 0; o.vida = Math.max(o.vida, o.t + A.RESTO_S + 2);
    o.z = o.wz - run.dist;
    const antes = obstacles.length;
    if (o.alFin) o.alFin(o);   // (game.js: la explosion grande del choque, con su despiece y su humo)
    else {
      explodeAt(o.x, o.y, o.z, true, false, true); boom(0.25, true);
      despiece({ type: 'plane', x: o.x, y: o.y, z: o.z }, { imp: { vz: 6, vy: 7 } });
      columnaBomba(o.x, o.y, o.z, !tierra);
    }
    // LO QUE QUEDA: los pedazos del avion y la columna que sigue ardiendo, en el mundo
    for (let i = antes; i < obstacles.length; i++) {
      const c = obstacles[i];
      if (c.type === 'chunk' && !c.mundo && !c.derribado) { c.mundo = true; c.wz = run.dist + c.z; c.vida = Math.max(c.vida || CHUNK_LIFE, A.RESTOS * (0.7 + Math.random() * 0.3)); }
    }
    obstacles.push({ type: 'humo', done: true, x: o.x, y: 0, z: o.z, humoT: 0, humoMax: A.HUMO });
  }
}
/** Chispas sobre la tierra, agua que salta sobre el mar: lo que levanta el avion al arrastrarse. */
function golpeArrastre(o, s, tierra, n) {
  const sp = Math.min(1.4, Math.abs(o.vw) / 40 + 0.3);
  for (let i = 0; i < n; i++) {
    if (tierra) parts.push({ x: s.x + (Math.random() - 0.5) * s.k * 1.4, y: s.y + s.k * 0.2,
      vx: (Math.random() - 0.5) * 90 * sp, vy: -20 - Math.random() * 60 * sp, life: 0.15 + Math.random() * 0.25,
      c: Math.random() < 0.5 ? '#fff1c8' : '#ffb347', r: 0.8 + Math.random() * 0.8 });
    else parts.push({ x: s.x + (Math.random() - 0.5) * s.k * 1.6, y: s.y + s.k * 0.2,
      vx: (Math.random() - 0.5) * 70 * sp, vy: -30 - Math.random() * 70 * sp, life: 0.4 + Math.random() * 0.4,
      c: Math.random() < 0.6 ? P.foam : '#cfe3ea', r: 1.2 + Math.random() * 1.6 });
    // y el polvo/rocio que queda flotando atras
    if (i % 3 === 0) parts.push({ x: s.x + (Math.random() - 0.5) * s.k, y: s.y,
      vx: (Math.random() - 0.5) * 16, vy: -6 - Math.random() * 10, life: 0.7 + Math.random() * 0.5,
      c: tierra ? '#6b6f62' : '#dfe9ec', r: Math.max(1.4, s.k * 0.4) });
  }
}
/** Se le sale un pedazo de chapa al avion que se arrastra: queda en el mundo, atras. */
function soltarPedazo(o, n) {
  const C = [P.body, P.bodyDark, P.dim, '#3a3a36'];
  for (let i = 0; i < n; i++) obstacles.push({
    type: 'chunk', done: true, chunkT: 0, mundo: true,
    x: o.x + (Math.random() - 0.5) * 1.5, y: o.y + 0.3, z: o.wz - run.dist, wz: o.wz,
    vx: (Math.random() - 0.5) * 8, vy: 4 + Math.random() * 7, vz: o.vw * (0.4 + Math.random() * 0.5),
    spin: Math.random() * 6.28, vspin: (Math.random() - 0.5) * 16,
    size: 0.25 + Math.random() * 0.35, hot: Math.random() < 0.4, c: C[(Math.random() * C.length) | 0], c2: P.bodyDark,
    grav: 1, vida: ARRASTRE.RESTOS * (0.6 + Math.random() * 0.4), ph: 0, parte: null,
  });
}

/** UN CUADRO de un pedazo: sigue de largo con su inercia, cae, rebota corto y humea si esta
 *  caliente. Vivia adentro del bloque de estado 'dead' de game.js, donde solo podia correr para
 *  los restos del jugador; ahora la llaman los dos lados — el mundo en vuelo (collision.js) y el
 *  mundo detenido (game.js) — porque desde D0 hay escombro ajeno cayendo mientras se juega. */
const pisoDe = (x, wz) => (esTierraEn(x, wz) ? [alturaSuelo(x, wz), true] : [0, false]);
function golpePieza(o, tierra, k) { if (!tierra && !o.mojo) { o.mojo = true; chapuzon(k > 1 ? 2 : 1, o.z); } const s = proj(o.x, o.y, o.z); golpeArrastre({ ...o, vw: 40 * k }, s, tierra, Math.round(3 + 9 * k)); if (k > 0.6 && o.toques < 3) { impacta(o.x, o.y, o.z, tierra ? 'tierra' : 'metal', k, o); boom(0.04 * k, true); } }
export function stepChunk(o, dt) {
  if (o.pieza3d) { pasoPieza(o, dt, pisoDe, golpePieza); humeaPieza(o, dt); return; }   // (23/12: las partes del avion, core/piezas_avion.js)
  if (o.arrastre) { stepArrastre(o, dt); return; }    // el avion que choco y se arrastra (4/12)
  if (o.derribado) {   // el avion propio que se pierde (16/10). Suelto (25/12, `libre`), lo que larga vive lejos como el: data/despiece.js chunkSeFue
    const antes = o.libre ? new Set(obstacles) : null; stepDerribado(o, dt);
    if (antes) for (const q of obstacles) if (q.type === 'chunk' && !antes.has(q)) q.lejos = true;
    return;
  }
  if (o.liviano) { stepLiviano(o, dt); return; }        // racimo, esquirla o bocanada del avion que revienta (13/12)
  o.chunkT += dt;
  if (o.meteoro) humearMeteoro(o, dt);
  // EL PEDAZO ANCLADO AL MUNDO (4/12, el arrastre): `vz` es su velocidad contra el suelo, no contra la camara —
  // frena, queda tirado y la camara lo deja atras. Lo que el mundo le haya corrido a `z` se pisa con `wz`.
  if (o.mundo) o.z = o.wz - run.dist;
  // ESPIRAL (D2): el resto del helicoptero cae en tirabuzon. No es fisica de rigidos (§4.3): es el
  // mismo pedazo de siempre con el lado empujandolo en circulo — a esta escala se lee igual.
  if (o.espiral) {
    o.ph += dt * 7;
    o.vx = Math.cos(o.ph) * 13; o.vy = Math.min(o.vy, -3);
    if (Math.random() < 0.7) {
      const es = proj(o.x, o.y, o.z);
      parts.push({ x: es.x, y: es.y, vx: (Math.random() - 0.5) * 8, vy: -6 - Math.random() * 8, life: 0.7, c: '#4a4a44', r: Math.max(1, es.k * 0.3) });
    }
  }
  // EL QUE SE VA MURIENDO (v2): sostiene el rumbo y baja despacio. No es fisica nueva — es el
  // mismo pedazo de siempre con el motor todavia empujando, y por eso `grav` 0 y `vz` sostenida.
  // Termina en `acto2`: revienta al tocar, lejos de donde lo tocaste.
  if (o.moribundo) {
    o.vz = Math.max(o.vz, 26);
    o.vy = Math.max(o.vy - dt * 1.2, -7);
    // HUMO NEGRO GORDO — es LA firma de esta muerte a distancia, y por eso va aparte del hilito
    // del `hot`: mas denso, mas grande y mas oscuro. La silueta es la linea que deja, no el pedazo.
    const ms = proj(o.x, o.y, o.z);
    parts.push({ x: ms.x, y: ms.y, vx: (Math.random() - 0.5) * 6, vy: -10 - Math.random() * 8,
      life: 1.1, c: Math.random() < 0.6 ? '#2b2b28' : '#43433c', r: Math.max(1.5, ms.k * 0.55) });
  }
  // EL PARACAIDAS baja despacio y NO tumba: uno que girara seria un pedazo mas de escombro.
  if (o.paraca) { o.vy = Math.max(o.vy, -4.5); o.spin = 0; }
  // …Y AL ABRIRSE, EL ASIENTO SE VA SOLO (29/9): el Martin-Baker suelta al piloto y cae aparte,
  // dando tumbos y mas rapido que la cupula. Nace UNA vez, en el cuadro en que se abre, con la
  // inercia que traia el piloto. Es escombro comun: no mata ni puntua.
  if (o.paraca && !o.soltoAsiento && o.chunkT >= EYEC_ASIENTO_T) {
    o.soltoAsiento = true;
    obstacles.push({ type: 'chunk', done: true, chunkT: 0, asientoSolo: true,
      x: o.x + 0.4, y: o.y - 0.3, z: o.z, vx: (o.vx || 0) + 1.5, vy: Math.min(o.vy, 2), vz: o.vz,
      spin: 0, vspin: 7, size: 0.95, hot: false, grav: 0.7, vida: 3.5, ph: 0, parte: null });
  }
  o.z += o.vz * dt; o.x += o.vx * dt; o.y += o.vy * dt;
  o.vy -= 30 * (o.grav || 1) * dt; o.vz *= Math.max(0, 1 - dt * 0.75);
  o.spin += (o.vspin + (o.vspin2 || 0)) * dt;
  if (o.mundo) { if (o.y <= 0.05) { o.vz *= Math.max(0, 1 - dt * 3); o.vx *= Math.max(0, 1 - dt * 3); o.vspin *= Math.max(0, 1 - dt * 3); } o.wz = o.z + run.dist; }
  // (23/12, UPGRADE) EL PARACAIDAS QUE TOCA no rebota: queda en el mundo, flotando o parado, y la tela se desarma (render/eyeccion_nueva.js)
  if (o.paraca && upgrade('fuego')) {
    const wz = run.dist + o.z, piso = esTierraEn(o.x, wz) ? alturaSuelo(o.x, wz) : 0;
    if (o.toco !== undefined || (o.vy < 0 && o.y <= piso)) {
      if (o.toco === undefined) { if (!esTierraEn(o.x, wz)) chapuzon(1, o.z); o.toco = o.chunkT; o.mundo = true; o.wz = wz; o.vida = Math.max(o.vida || CHUNK_LIFE, o.toco + 3); }
      o.y = piso; o.vx = o.vy = o.vz = 0; return;
    }
  }
  if (o.y <= 0) {
    if (!o.mojo && (geoPorPunto() ? !esTierraEn(o.x, run.dist + o.z) : cfg.terrain === 'sea')) { o.mojo = true; chapuzon(o.acto2 ? 3 : 1, o.z); }
    // EL SEGUNDO ACTO: tocar el suelo es el final de la caida, no un rebote mas
    if (o.acto2) { o.acto2 = false; o.espiral = false; explodeAt(o.x, 0.5, o.z, false); boom(0.12); }
    o.y = 0; o.vy = -o.vy * 0.32; o.vz *= 0.6; o.vx *= 0.6; o.vspin *= 0.5;
    // salpicon/polvo del rebote, proyectado donde toco
    const bs = proj(o.x, 0, o.z);
    for (let i = 0; i < 3; i++) parts.push({ x: bs.x + (Math.random() - 0.5) * 4, y: bs.y, vx: (Math.random() - 0.5) * 26, vy: -20 - Math.random() * 26, life: 0.4, c: (geoPorPunto() ? !esTierraEn(o.x, run.dist + o.z) : cfg.terrain === 'sea') ? P.foam : '#6b6f62', r: 1.2 });
  }
  // HUMO: los pedazos calientes van dejando un hilito que sube
  if (o.hot && Math.random() < 0.5) {
    const hs = proj(o.x, o.y, o.z);
    parts.push({ x: hs.x, y: hs.y, vx: (Math.random() - 0.5) * 6, vy: -8 - Math.random() * 10, life: 0.5, c: '#5a5a52', r: Math.max(1, hs.k * 0.16) });
  }
}

/** UN CUADRO de los efectos de muerte que viven en el mundo (D0/D2). Devuelve `true` si se ocupo
 *  del objeto — los que llaman lo usan para saltearse el resto de su bucle: son FX puros y no
 *  colisionan con nada.
 *
 *  Vive aca por la misma razon que stepChunk: lo corren los DOS mundos, el que vuela
 *  (systems/collision.js) y el que quedo detenido tras el derribo (game.js). Una explosion
 *  secundaria que se congela porque el jugador acaba de morir seria justo la mitad del efecto. */
export function stepDestruccion(o, dt) {
  // LA MECHA (D4). Va antes del despacho por tipo y NO consume el objeto: el vecino encendido
  // sigue siendo un obstaculo normal hasta que le toca — se lo puede esquivar, chocar o tirar
  // durante ese cuarto de segundo, que es exactamente lo que hace legible la cadena.
  if (o.chainT > 0) {
    o.chainT -= dt;
    if (o.chainT <= 0) { o.chainT = 0; morirEnCadena(o); }
  }
  if (o.type === 'chunk') { stepChunk(o, dt); return true; }
  if (o.type === 'sec') {
    // SECUNDARIA: espera su turno y revienta. El retardo ES la lectura (plan §3) — sin el, cinco
    // explosiones juntas son una sola explosion mas grande.
    o.t -= dt;
    if (o.t <= 0) {
      explodeAt(o.x, o.y, o.z, o.grande); o.type = 'airboom'; o.boomT = 0; o.scale = o.grande ? 0.5 : 0.3;
      estallido(o.x, o.y, o.z, o.grande ? ESTALLIDO.R_CHICA : ESTALLIDO.R_CHICA * 0.7);
    }
    return true;
  }
  if (o.type === 'onda') { o.ondaT += dt; return true; }
  if (o.type === 'humo') {
    // LA COLUMNA: la pira sigue tirando humo despues de que se apago todo lo demas. Sube y se
    // abre con la altura, como el humo de verdad.
    o.humoT += dt;
    if (Math.random() < 0.55 && !upgrade('explosiones')) {   // (con UPGRADE la dibuja render/explosion_nueva.js)
      const hs = proj(o.x + (Math.random() - 0.5) * 2, 0.5, o.z);
      const viejo = o.humoT / o.humoMax;
      parts.push({
        x: hs.x, y: hs.y, vx: (Math.random() - 0.5) * 10, vy: -16 - Math.random() * 16,
        life: 1.1 + Math.random() * 0.8,
        c: Math.random() < 0.3 - viejo * 0.25 ? '#c07a42' : (Math.random() < 0.5 ? '#3e3e3a' : '#565650'),
        r: Math.max(1, hs.k * (0.5 + Math.random() * 0.5)),
      });
    }
    return true;
  }
  return false;
}

/** MAS CHICAS Y MAS (2/10). Cada particula que nacio este cuadro se parte en PART_DIV granos de
 *  PART_TAMANO de su tamaño, con dispersion (ver PART_* en data/tuning.js). Se marca `fino` para no
 *  volver a partirla. Corre adentro de `capParts`, que todos los estados ya llaman una vez por
 *  cuadro despues de podar: asi ningun efecto tiene que saberlo. */
function partir() {
  const n0 = parts.length;
  for (let i = 0; i < n0; i++) {
    const p = parts[i];
    if (p.fino) continue;
    p.fino = true;
    const r0 = p.r || 1, d = r0 * 1.4;
    p.r = Math.max(PART_MIN, r0 * PART_TAMANO);
    for (let j = 1; j < PART_DIV; j++) {
      parts.push({
        ...p,
        x: p.x + (Math.random() - 0.5) * d, y: p.y + (Math.random() - 0.5) * d,
        vx: p.vx * (0.85 + Math.random() * 0.3) + (Math.random() - 0.5) * PART_ABRE,
        vy: p.vy * (0.85 + Math.random() * 0.3) + (Math.random() - 0.5) * PART_ABRE,
        life: p.life * (0.75 + Math.random() * 0.45),
      });
    }
  }
}

/** TOPE DE PARTICULAS (D5). Se llama despues de podar las muertas, en el mismo lugar y el mismo
 *  cuadro: si la poblacion se paso del presupuesto, se van las mas viejas — que estan al final de
 *  su vida y ya casi no se ven. `parts` se MUTA con splice (nunca se reasigna: lo vigila
 *  `npm run lint:state`). */
export function capParts() {
  partir();
  const sobran = parts.length - PARTS_MAX;
  if (sobran > 0) parts.splice(0, sobran);
}

/** Salpicadura de sangre + tierra al eliminar un soldado. `soloSangre` (19/12): el delfin y la tonina, sin la tierra marron. */
export function bloodBurst(sx, sy, n, soloSangre = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283, sp = 22 + Math.random() * 55, blood = soloSangre || Math.random() < 0.55;
    parts.push({
      x: sx + (Math.random() - 0.5) * 3, y: sy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 24, life: 0.35 + Math.random() * 0.45,
      c: blood ? (Math.random() < 0.5 ? '#a81b1b' : '#7a1212') : (Math.random() < 0.5 ? '#6b5a3a' : '#463a26'), r: 1 + Math.random() * 1.6
    });
  }
}

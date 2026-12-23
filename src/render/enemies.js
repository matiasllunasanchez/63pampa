// HOJAS DE SPRITES DE LOS ENEMIGOS — helicoptero, caza, radar movil, camion AA, barcaza y globo.
//
// Las hornea tools/bake_enemies.html desde modelos low-poly (npx electron tools/bake_enemies_run.js),
// igual que las hojas de los aviones jugables. El dibujo a mano de render/world.js QUEDA como
// respaldo: si una hoja no cargo (o el build web la vacio), el juego sigue mostrando lo de antes.
//
// `box` es el rectangulo de CONTENIDO dentro del frame (el frame tiene aire alrededor para que
// el helo pueda girar el rotor sin cortarse). Se usa para anclar: los vehiculos apoyan el BORDE
// INFERIOR del contenido en el suelo, no el del frame. NO SE MIDE A MANO: lo mide el horneador
// sobre el alfa y lo escribe en src/data/cajas.js, que es lo que se importa aca. Re-hornear y
// listo — no hay nada que volver a contar.
//
// `wu` = cuantas unidades de MUNDO abarca el ancho del CONTENIDO. Es la perilla de tamaño por
// enemigo: subirla agranda al bicho en pantalla sin tocar la colision (los hitboxes viven en
// core/hitbox.js y no leen nada de aca). Esa SI es a mano, porque no es una medida.
import { drawBorde } from './borde.js';
import { upgrade } from '../core/upgrade.js';
import { CAJAS as CAJAS_HORNO } from '../data/cajas.js';
import { CAJAS_THREE } from '../data/cajas_three.js';
import { ANCLAS_CUADROS } from '../data/anclas_cuadros.js';   // (23/11) las anclas medidas en cada pose
import { HORNO_VIEJO } from '../data/horno.js';

// EL HORNO DE BLENDER (fase 2, 3/10/2026): las hojas de los aviones enemigos (helicopteros, caza,
// Harrier, Chancha) las hornea tools/blender/ y viven en las rutas de siempre. Las de three.js
// quedaron en assets/world/enemies/three/, con sus cajas en data/cajas_three.js: con `?horno=three`
// (data/horno.js) se vuelve a esas.
const CAJAS = HORNO_VIEJO ? { ...CAJAS_HORNO, ...CAJAS_THREE } : CAJAS_HORNO;

// Rutas como LITERALES SUELTOS: tools/build_web.py re-embebe buscando el literal exacto
// '../assets/...' — un `BASE + nombre` armado en runtime no lo encontraria y el build fallaria.
const FILES = {
  helo: '../assets/world/enemies/helo.png',
  helo_seaking: '../assets/world/enemies/helo_seaking.png',
  helo_wessex: '../assets/world/enemies/helo_wessex.png',
  helo_sealynx: '../assets/world/enemies/helo_sealynx.png',
  helo_gazelle: '../assets/world/enemies/helo_gazelle.png',
  helo_scout: '../assets/world/enemies/helo_scout.png',
  jet: '../assets/world/enemies/jet.png',
  harrier: '../assets/world/enemies/harrier.png',
  harrier_rear: '../assets/world/enemies/harrier_rear.png',
  harrier_cola: '../assets/world/enemies/harrier_cola.png',
  harrier_pasa: '../assets/world/enemies/harrier_pasa.png',
  roca_baja: '../assets/world/enemies/roca_baja.png',
  roca_media: '../assets/world/enemies/roca_media.png',
  roca_alta: '../assets/world/enemies/roca_alta.png',
  harrier_turn: '../assets/world/enemies/harrier_turn.png',
  radar: '../assets/world/enemies/radar.png',
  aatruck: '../assets/world/enemies/aatruck.png',
  lcu: '../assets/world/enemies/lcu.png',
  balloon: '../assets/world/enemies/balloon.png',
  balloon_cara: '../assets/world/enemies/balloon_cara.png',   // el del tutorial, con caritas de aerosol (18/11)
  // EL GLOBO METEOROLOGICO CON RADIOSONDA (14/12, horneado de tools/blender/modelos_sonda.py): la esfera con el paracaidas,
  // la cajita (cuelga girando / cae dando tumbos) y los jirones del globo reventado
  radiosonda: '../assets/world/enemies/radiosonda.png',
  radiosonda_caja: '../assets/world/enemies/radiosonda_caja.png',
  radiosonda_jirones: '../assets/world/enemies/radiosonda_jirones.png',
  ballena: '../assets/world/enemies/ballena.png',   // LA FAUNA DEL MAR (4/12, systems/fauna.js): la ballena franca austral
  delfin: '../assets/world/enemies/delfin.png',     // …el delfin austral (Peale)
  tonina: '../assets/world/enemies/tonina.png',     // …y la tonina overa (Commerson), mas chica
  orca: '../assets/world/enemies/orca.png',         // (4/12) la fauna de las islas: la orca,
  pinguino: '../assets/world/enemies/pinguino.png', // el pinguino papua, el lobo marino, el elefante marino,
  lobo: '../assets/world/enemies/lobo.png',
  elefante: '../assets/world/enemies/elefante.png',
  oveja: '../assets/world/enemies/oveja.png',       // la oveja del campo y el albatros de ceja negra
  albatros: '../assets/world/enemies/albatros.png',
  caballo: '../assets/world/enemies/caballo.png',   // (6/12) el caballo cimarron: cuatro pelajes, el galope, parado y pastando
  aa: '../assets/world/enemies/aa.png',
  manpad: '../assets/world/enemies/manpad.png',
  tent: '../assets/world/enemies/tent.png',
  eyectado: '../assets/world/enemies/eyectado.png',
  depot: '../assets/world/enemies/depot.png',
  bidon: '../assets/world/enemies/bidon.png',   // el bidon que se agarra (18/10, GAS en amarillo)
  bldg: '../assets/world/enemies/bldg.png',
  // EL CAMPO: LA ESTANCIA (6/12, tools/blender/modelos_campo.py): la casa de chapa, el galpon de esquila, el puesto del
  // ovejero, la turba, los corrales, el Land Rover y el tractor. Los junta systems/spawn.js `armarEstancia`.
  casa_campo: '../assets/world/enemies/casa_campo.png',
  galpon_esquila: '../assets/world/enemies/galpon_esquila.png',
  puesto_campo: '../assets/world/enemies/puesto_campo.png',
  turba: '../assets/world/enemies/turba.png',
  corral: '../assets/world/enemies/corral.png',
  landrover: '../assets/world/enemies/landrover.png',
  tractor: '../assets/world/enemies/tractor.png',
  // LA COSTA (6/12, tools/blender/modelos_costa.py; systems/spawn.js `armarCosta` y `armarCasco`)
  muelle: '../assets/world/enemies/muelle.png',
  bote: '../assets/world/enemies/bote.png',
  galpon_costa: '../assets/world/enemies/galpon_costa.png',
  tambores: '../assets/world/enemies/tambores.png',
  tanque_comb: '../assets/world/enemies/tanque_comb.png',
  casco_hundido: '../assets/world/enemies/casco_hundido.png',
  faro: '../assets/world/enemies/faro.png',
  postes: '../assets/world/enemies/postes.png',   // (6/12) el poste de luz: madera, hormigon y con transformador
  postes_tel: '../assets/world/enemies/postes_tel.png',   // (6/12) el poste del telefono del campo: madera o caño galvanizado
  fragata: '../assets/world/enemies/fragata.png',
  pesquero: '../assets/world/enemies/pesquero.png',
  costero: '../assets/world/enemies/costero.png',
  chancha: '../assets/world/enemies/chancha.png',
  // LOS RESTOS (B1): el estado roto de cada cosa. Mismas rutas literales, mismo motivo.
  resto_aa: '../assets/world/enemies/resto_aa.png',
  resto_manpad: '../assets/world/enemies/resto_manpad.png',
  resto_aatruck: '../assets/world/enemies/resto_aatruck.png',
  resto_radar: '../assets/world/enemies/resto_radar.png',
  resto_depot: '../assets/world/enemies/resto_depot.png',
  resto_bldg: '../assets/world/enemies/resto_bldg.png',
  resto_tent: '../assets/world/enemies/resto_tent.png',
  resto_helo: '../assets/world/enemies/resto_helo.png',
  resto_jet: '../assets/world/enemies/resto_jet.png',
  resto_lcu: '../assets/world/enemies/resto_lcu.png',
  resto_balloon: '../assets/world/enemies/resto_balloon.png',
  // LOS BUQUES (B2): tres clases x tres vistas (costado / proa / hundiendose).
  buque_t42: '../assets/world/enemies/buque_t42.png',
  buque_t21: '../assets/world/enemies/buque_t21.png',
  buque_log: '../assets/world/enemies/buque_log.png',
  buque_cv: '../assets/world/enemies/buque_cv.png',
  buque_cv_hd: '../assets/world/enemies/buque_cv_hd.png',
  // LA BASE COSTERA, el blanco en tierra (data/estructuras.js `hoja`), con el teleobjetivo de los buques
  base_costera: '../assets/world/enemies/base_costera.png',
  proa_t42: '../assets/world/enemies/proa_t42.png',
  proa_t21: '../assets/world/enemies/proa_t21.png',
  proa_log: '../assets/world/enemies/proa_log.png',
  proa_cv: '../assets/world/enemies/proa_cv.png',
  hundido_t42: '../assets/world/enemies/hundido_t42.png',
  hundido_t21: '../assets/world/enemies/hundido_t21.png',
  hundido_log: '../assets/world/enemies/hundido_log.png',
  hundido_cv: '../assets/world/enemies/hundido_cv.png',
};

// EL `wu` DE LOS JETS ESTABA MAL, y era la mitad del problema. Medido: el contenido del sprite
// del A-4 del jugador ocupa 52 de los 84 px del frame y se dibuja a 0.85, o sea 44 px de pantalla
// a z=14 -> 4.6 UNIDADES DE MUNDO de envergadura. El Harrier declaraba 10.5: mas del DOBLE que el
// avion del jugador, cuando un Sea Harrier tiene MENOS envergadura que un A-4 (7,7 m contra 8,4).
// Con 4.2 (los mismos 4.6 por la relacion real de envergaduras) el Harrier queda a escala: sigue
// viendose mas grande que vos porque esta MAS CERCA de la camara (z=6 contra tu z=14), que es lo
// correcto, pero deja de ser un avion de juguete gigante. Pasa de ocupar el 49% del ancho de
// pantalla al 20%.
//
// EL JET Y LAS TRES HOJAS DEL HARRIER van al DOBLE de resolucion que el resto (128x96 contra
// 64x48), y `wu` NO cambia:
// el mundo no se entera, solo deja de verse el pixel gordo. El motivo esta medido — el Harrier es
// el unico enemigo que se te pone a z=6, mas cerca de la camara que tu propio avion (z=14), y ahi
// su sprite se ampliaba 5.4x mientras el tuyo se dibuja a 0.85x.
// LAS CAJAS LAS MIDE EL HORNO Y SE IMPORTAN (PLAN_HORNEADO B0). `fw/fh/cols/rows/box` salen de
// src/data/cajas.js, que escribe `npx electron tools/bake_enemies_run.js` escaneando el alfa de
// la hoja recien horneada. Antes se contaban a ojo y se pegaban aca a mano: un numero mal copiado
// dejaba al bicho flotando o enterrado, sin ninguna prueba que lo agarrara.
//
// LO QUE QUEDA A MANO ES LO QUE NO SE PUEDE MEDIR. `wu` (cuantas unidades de MUNDO abarca el
// ancho del contenido) y `href` (la altura de referencia de los que se escalan por alto) son
// PERILLAS DE ARTE: dicen que tan grande se ve el bicho, no que tan grande es el dibujo. El horno
// mide hechos; el tamaño en pantalla lo decide un humano.
//
// EL `wu` DE LOS JETS ESTABA MAL, y era la mitad del problema. Medido: el contenido del sprite
// del A-4 del jugador ocupa 52 de los 84 px del frame y se dibuja a 0.85, o sea 44 px de pantalla
// a z=14 -> 4.6 UNIDADES DE MUNDO de envergadura. El Harrier declaraba 10.5: mas del DOBLE que el
// avion del jugador, cuando un Sea Harrier tiene MENOS envergadura que un A-4 (7,7 m contra 8,4).
// Con 4.2 (los mismos 4.6 por la relacion real de envergaduras) el Harrier queda a escala.
//
// EL JET Y LAS TRES HOJAS DEL HARRIER van al DOBLE de resolucion que el resto (128x96 contra
// 64x48), y `wu` NO cambia:
// el mundo no se entera, solo deja de verse el pixel gordo. El motivo esta medido — el Harrier es
// el unico enemigo que se te pone a z=6, mas cerca de la camara que tu propio avion (z=14), y ahi
// su sprite se ampliaba 5.4x mientras el tuyo se dibuja a 0.85x.
const ARTE = {
  helo: { wu: 11.5 },
  // LOS CINCO HELICOPTEROS BRITANICOS (30/9). Se hornean con la MISMA camara, asi que la hoja ya
  // trae el tamaño real relativo; el `wu` lo APLASTA: el Sea King se queda con el 11.5 del helo de
  // siempre y los chicos no bajan de ~9.4. A escala real el Scout seria la mitad, y los cinco
  // comparten la caja de choque (core/hitbox.js): te chocaria un pedazo de helicoptero que no se ve.
  // La cuenta: wu = 11.5 * (0.55 + 0.45 * ancho_real / ancho_Sea_King).
  helo_seaking: { wu: 11.5 },
  helo_wessex: { wu: 10.8 },
  helo_sealynx: { wu: 10.0 },
  helo_gazelle: { wu: 9.4 },
  helo_scout: { wu: 9.4 },
  jet: { wu: 4.2 },
  // EL SEA HARRIER (B3) hereda el `wu` del jet al que reemplaza, y a proposito: cambiarlo seria
  // cambiar cuanto ocupa el perseguidor en pantalla, o sea el juego. Esto es arte.
  // (13/12, paso D) DE FRENTE y LA VUELTA EN U, horneadas con la camara de harrier_cola: el `wu` sale de la caja de cada hoja con
  // la medida de la de cola (96 px de caja = 4,2), asi el avion mide LO MISMO de frente, de cola, de costado y girando
  harrier: { wu: 3.5 },
  harrier_rear: { wu: 4.2 },
  // EL HARRIER DE COLA HORNEADO COMO TU AVION (4/10/2026): 9 alabeos x 5 cabeceos, la camara de las
  // hojas del jugador. Mismo `wu` que la vista de cola a la que reemplaza: no cambia de tamaño.
  harrier_cola: { wu: 4.2 },
  // LA PASADA (13/12, paso C): la misma camara al doble y con el yaw. Su caja es la UNION de las vistas de costado (mas ancha
  // que la de cola), asi que el `wu` se saca de la de cola para que el avion mida LO MISMO: 128 px de caja / (48 px / 4,2 x 2)
  harrier_pasa: { wu: 5.6 },
  // LOS CRESTONES (el `cliff` que se esquiva, 4/10/2026): NO usan `wu` — render/world.js estira el
  // contenido al rectangulo de choque del obstaculo (hw x h), que es lo que hay que esquivar
  roca_baja: { wu: 1 }, roca_media: { wu: 1 }, roca_alta: { wu: 1 },
  harrier_turn: { wu: 6.4 },
  radar: { wu: 6.2 },
  aatruck: { wu: 6.6 },
  // lcu y balloon llevan 3 POSES DE ROLIDO (izq/centro/der): el render las cicla con un seno
  // lento por objeto — el tambaleo en el lugar que hace que no parezcan imagenes fijas
  lcu: { wu: 8.6 },
  balloon: { wu: 5.6 },
  balloon_cara: { wu: 5.6 },
  // (14/12) el ancho del CONTENIDO de cada hoja en metros: la esfera mide 3,2 (data/tuning.js RADIOSONDA); la caja, con el
  // brazo del sensor y las antenas, 1,6; los jirones, en la escala de la esfera
  radiosonda: { wu: 3.2 },
  radiosonda_caja: { wu: 1.6 },
  radiosonda_jirones: { wu: 2.2 },
  // LA FAUNA (4/12): el largo nadando — la ballena, poco menos que la barcaza; el delfin, la mitad de un avion
  ballena: { wu: 7 },
  delfin: { wu: 2.2 },
  tonina: { wu: 1.6 },
  // (exagerados como todo el pasillo: un pinguino de verdad a 100 m es un pixel)
  orca: { wu: 4.6 }, pinguino: { wu: 1.3 }, lobo: { wu: 3 }, elefante: { wu: 4 }, oveja: { wu: 2 }, albatros: { wu: 3.6 },
  caballo: { wu: 3.7 },   // (6/12) 2,6 m de punta de hocico a punta de cola, exagerado como la oveja
  aa: { wu: 5.2 },
  // el equipo de misil al hombro: dos soldados en un pozo — mas chico que el Rapier, del ancho
  // de un par de soldados con la red alrededor
  manpad: { wu: 3.6 },
  tent: { wu: 5.4 },
  // LA EYECCION: `wu` es el ancho de la CUPULA abierta (la caja une las dos poses y la cupula es lo
  // mas ancho), el mismo que tenia la media elipse dibujada a mano que reemplaza
  eyectado: { wu: 5.8 },
  // depot y bldg se escalan por ALTURA al dibujar (o.h varia por spawn): wu es el ancho a la
  // altura de referencia y drawFrame recibe el k ya multiplicado por (o.h / href)
  depot: { wu: 8.2, href: 5.5 },
  bidon: { wu: 2.6 },
  bldg: { wu: 6.8, href: 9.5 },
  // EL CAMPO (6/12). Las tres que se chocan (casa, galpon, puesto) van como la `bldg`: por ALTURA, con `wu = href x
  // ancho/alto del contenido` — asi el contenido mide `o.h` de alto. Lo bajo (`campo`, render/world.js) por `wu` nomas,
  // a la misma exageracion (~1,8 el modelo) que las casas: un Land Rover no puede quedar del tamaño de un galpon.
  casa_campo: { wu: 10.1, href: 7 },
  galpon_esquila: { wu: 15.7, href: 7 },
  puesto_campo: { wu: 5.6, href: 5 },
  turba: { wu: 8 }, corral: { wu: 8.6 }, landrover: { wu: 5.5 }, tractor: { wu: 8 },
  // LA COSTA (6/12): el galpon y el faro como `bldg`, el tanque como `depot` (revienta), todos por altura; lo demas, decorado
  galpon_costa: { wu: 9.75, href: 6 },
  faro: { wu: 5.5, href: 18 },
  tanque_comb: { wu: 6, href: 5.5 },
  muelle: { wu: 16 }, bote: { wu: 6.5 }, tambores: { wu: 7 }, casco_hundido: { wu: 16 },
  // EL POSTE DE LUZ (6/12): se escala por ALTURA como el depot (o.h = la punta del aislador de arriba). `wu` = el ancho
  // de la caja (la union de las cuatro columnas: de muerto a muerto de las dos riendas) a href: 90 px de caja / 9,93 px por unidad
  postes: { wu: 9.06, href: 10.3 },
  // el del telefono: 16 px de caja a 9,9 px por unidad, a la altura del aislador (6,35)
  postes_tel: { wu: 1.62, href: 6.35 },
  fragata: { wu: 11 },
  // LOS CIVILES que salen en lugar de la fragata cada tanto (4/10/2026): mas chicos que ella
  pesquero: { wu: 7 }, costero: { wu: 8.5 },
  // LA CHANCHA: el unico avion AMIGO horneado, y el objeto mas grande del juego. `wu` 26 es
  // el mismo ancho que ya usaba su dibujo procedural, asi que la cita no se re-ajusta.
  chancha: { wu: 26 },

  // ---------------- LOS RESTOS (PLAN_HORNEADO B1) ----------------
  // Cada resto lleva el `wu` DE SU VIVO, no uno propio, y no es pereza: el resto tiene que caer
  // exactamente donde estaba la cosa y medir lo mismo. Si el camion volcado fuera mas chico que el
  // camion, el momento de la muerte se leeria como un salto de escala en vez de como una muerte.
  // Los unicos que se apartan son los que de verdad cambian de tamaño al romperse: el globo, que
  // desinflado ocupa mas piso del que ocupaba en el aire, y la carpa, que caida se desparrama.
  resto_aa: { wu: 5.2 },
  resto_manpad: { wu: 3.6 },
  resto_aatruck: { wu: 6.6 },
  resto_radar: { wu: 6.2 },
  resto_depot: { wu: 8.2, href: 5.5 },
  resto_bldg: { wu: 6.8, href: 9.5 },
  resto_tent: { wu: 6.2 },
  resto_helo: { wu: 9.0 },
  resto_jet: { wu: 5.4 },
  resto_lcu: { wu: 8.6 },
  resto_balloon: { wu: 6.4 },

  // ---------------- LOS BUQUES (PLAN_HORNEADO B2) ----------------
  // `wu: 1` NO es un tamaño olvidado: es lo que convierte la escala de `drawFrame` en PIXELES.
  // Todo el resto del roster vive en unidades de mundo y se proyecta con el `k` de la camara del
  // pasillo; el buque de la aproximacion no — su tamaño sale de una cuenta larga y muy afinada
  // (la compresion contra el tope del encuadre, el `grow` del PULSO, la ventana de la cabina) que
  // vive en `drawApproachBarge` y termina en una ESLORA EN PIXELES. Con wu = 1, pasarle esa eslora
  // como escala hace que el contenido mida exactamente eso. Es la unica familia de hojas que se
  // dibuja asi, y es a proposito: la alternativa era duplicar la cuenta.
  buque_t42: { wu: 1 }, buque_t21: { wu: 1 }, buque_log: { wu: 1 }, buque_cv: { wu: 1 }, base_costera: { wu: 1 },
  proa_t42: { wu: 1 }, proa_t21: { wu: 1 }, proa_log: { wu: 1 }, proa_cv: { wu: 1 },
  hundido_t42: { wu: 1 }, hundido_t21: { wu: 1 }, hundido_log: { wu: 1 }, hundido_cv: { wu: 1 },
};

// La union de las dos mitades: lo medido y lo decidido. Si el horno agrega una hoja sin entrada
// en ARTE, el juego lo dice en voz alta al arrancar en vez de dibujarla del tamaño de un pixel.
import { dibujaHoja } from './cuadro.js';
import { elementoNuevo, dibujaElemento } from './elementos_nuevos.js';
export const SHEETS = {};
for (const k in CAJAS) {
  const c = CAJAS[k], a = ARTE[k];
  if (!a) { console.warn(`enemies: la hoja '${k}' no tiene wu en ARTE — no se dibuja`); continue; }
  SHEETS[k] = { fw: c.fw, fh: c.fh, cols: c.cols, rows: c.rows, box: c.box, puntos: c.puntos, ...a };
}

// EL PORTAAVIONES DE CERCA (22/12, tools/blender/hojas.py `buque_cv_hd`): el mismo encuadre al doble de pixeles — su caja es la de buque_cv x2
if (SHEETS.buque_cv && !HORNO_VIEJO) {
  const c = SHEETS.buque_cv, b = c.box;
  SHEETS.buque_cv_hd = { ...c, fw: c.fw * 2, fh: c.fh * 2, box: { x0: b.x0 * 2, y0: b.y0 * 2, x1: b.x1 * 2 + 1, y1: b.y1 * 2 + 1 } };
}
for (const k in SHEETS) {
  const s = SHEETS[k];
  s.img = new Image();
  // (con el horno viejo, las que hornea Blender se piden de three/: la ruta se arma desde la literal)
  const ruta = HORNO_VIEJO && CAJAS_THREE[k] && FILES[k] ? FILES[k].replace('/enemies/', '/enemies/three/') : FILES[k];
  if (ruta) s.img.src = ruta;   // build web sin hoja: src vacio, ready() da false y listo
}

/** ¿La hoja de `k` esta lista para dibujar? Si no, world.js cae a su dibujo a mano. */
export const ready = k => { const s = SHEETS[k]; return s.img.complete && s.img.naturalWidth > 0; };

// FLASH DE IMPACTO: para pintar el sprite de blanco un instante se lo pasa por un canvas
// auxiliar (dibujar frame → 'source-in' blanco → estampar encima). Antes el flash era un
// RECTANGULO blanco sobre el enemigo, y con las hojas horneadas se leia como si parpadeara el
// hitbox de depuracion — el destello tiene que tener LA FORMA del bicho, no la de su caja.
const tint = document.createElement('canvas');
const tintCtx = tint.getContext('2d');

/** DONDE CAE, EN PANTALLA, UN ANCLA DE LA HOJA. `i` es el indice en `puntos` (lo escribe el horno
 *  proyectando un punto del MODELO con la misma camara con la que horneo — ver bake_enemies_run).
 *  Recibe el mismo anclaje y la misma escala que `drawFrame`, asi que devuelve exactamente el
 *  lugar donde ese punto del modelo quedo dibujado.
 *
 *  Existe para lo que se pinta por CODIGO ENCIMA del sprite y tiene que caer preciso: hoy, los
 *  cuatro discos de helice de la Chancha, que no se hornean porque un disco quieto se ve muerto.
 *  Antes iban en fracciones a ojo del ancho del avion, y cada vez que el modelo movia un motor las
 *  helices quedaban al lado de su gondola sin que nada lo dijera.
 *
 *  Devuelve tambien `esc` (pixeles de pantalla por pixel de hoja) para dimensionar lo que se pinte. */
export function anclaje(k, i, cx, { bottomY, centerY }, k2, cuadro) {
  const s = SHEETS[k], b = s.box;
  // con `cuadro`, la del cuadro que se esta dibujando (la Chancha alabea: la boca del pod se mueve con el ala)
  const pc = cuadro != null && !HORNO_VIEJO && ANCLAS_CUADROS[k] && ANCLAS_CUADROS[k][cuadro];
  const p = pc ? pc[i] : s.puntos && s.puntos[i];
  if (!p) return null;
  const cw = b.x1 - b.x0 + 1, ch = b.y1 - b.y0 + 1;
  const esc = s.wu * k2 / cw;
  const top = bottomY !== undefined ? bottomY - (b.y1 + 1) * esc : centerY - (b.y0 + ch / 2) * esc;
  return { x: cx + (p[0] - (b.x0 + cw / 2)) * esc, y: top + p[1] * esc, esc };
}

/** Dibuja el frame (col,row) de la hoja `k`.
 *  `cx` = centro horizontal en pantalla. `bottomY` o `centerY`: los de TIERRA anclan el pie del
 *  contenido al suelo, los del AIRE centran el contenido en su altura de vuelo. `k2` = escala de
 *  proyeccion (k de proj, ya con el zoom de cercania si aplica). `flip` espeja en horizontal.
 *  `flash` = true pinta el sprite de blanco (impacto no letal — ver `tint` arriba).
 *  `dark` (0..1) lo OSCURECE conservando su forma: mismo mecanismo que el flash pero con
 *  'source-atop' y azul de sombra. Nacio para el Harrier de cola (PLAN_HARRIERS_PERSECUCION H1)
 *  y se queda como respaldo si `harrier_rear` no cargo. Sirve para cualquier bicho a contraluz. */
/** LO QUE VUELA BRILLA (autor, 4/10: "que se repita en los Harriers y demas cosas que tengan
 *  brillos"). La luz de borde y sus destellos (render/borde.js) se dibujan sobre estas hojas igual
 *  que sobre tu avion: mismo sol, mismo clima, misma niebla. Son los aviones y helicopteros — la
 *  chapa que vuela a contraluz—; lo de tierra y los buques quedan afuera a proposito. */
const BRILLAN = new Set(['jet', 'harrier', 'harrier_rear', 'harrier_cola', 'harrier_pasa', 'harrier_turn', 'chancha',
  'helo', 'helo_seaking', 'helo_wessex', 'helo_sealynx', 'helo_gazelle', 'helo_scout']);

// A CONTRALUZ SOBRE EL MAR NUEVO (22/12): el sol esta detras del barco, y su contorno de arriba se enciende. La silueta entera
// en color de sol, corrida `px` pixeles hacia arriba y pintada ANTES del barco: asoma solo el filo, y mide lo mismo de lejos
// (el filo de render/borde.js es de la hoja: a 150 m mide menos que un pixel). Una copia teñida por cuadro, guardada.
export const contraluz = { px: 0 };
const siluetas = new WeakMap();
function silueta(img, sx, sy, sw, sh) {
  let m = siluetas.get(img); if (!m) siluetas.set(img, m = new Map());
  const q = sx + ',' + sy; let c = m.get(q);
  if (!c) { c = document.createElement('canvas'); c.width = sw; c.height = sh; const x = c.getContext('2d'); x.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#ffcf94'; x.fillRect(0, 0, sw, sh); if (m.size < 48) m.set(q, c); }
  return c;
}
export function drawFrame(ctx, k, col, row, cx, { bottomY, centerY }, k2, flip, flash, dark) {
  const s = SHEETS[k], b = s.box;
  if (!dark && elementoNuevo(k)) return dibujaElemento(ctx, k, s, col, row, cx, { bottomY, centerY }, k2, flip, flash);
  const cw = b.x1 - b.x0 + 1, ch = b.y1 - b.y0 + 1;
  const scale = s.wu * k2 / cw;                    // px de pantalla por px de hoja
  const W = s.fw * scale, H = s.fh * scale;
  // origen del frame tal que el CONTENIDO quede anclado donde corresponde
  const top = bottomY !== undefined
    ? bottomY - (b.y1 + 1) * scale
    : centerY - (b.y0 + ch / 2) * scale;
  const cxf = (b.x0 + cw / 2) * scale;             // centro del contenido dentro del frame escalado
  let img = s.img, sx = col * s.fw, sy = row * s.fh;
  if (flash) {
    tint.width = s.fw; tint.height = s.fh;         // asignar el tamaño ya limpia el canvas
    tintCtx.globalCompositeOperation = 'source-over';
    tintCtx.drawImage(s.img, sx, sy, s.fw, s.fh, 0, 0, s.fw, s.fh);
    tintCtx.globalCompositeOperation = 'source-in';
    if (upgrade('fuego')) tintCtx.globalCompositeOperation = 'source-atop';   // (23/12: un velo, asi se ve el bicho y donde le pegaste)
    tintCtx.fillStyle = upgrade('fuego') ? 'rgba(255,236,200,.38)' : '#f2f6f4';
    tintCtx.fillRect(0, 0, s.fw, s.fh);
    img = tint; sx = 0; sy = 0;
  } else if (dark > 0) {
    tint.width = s.fw; tint.height = s.fh;
    tintCtx.globalCompositeOperation = 'source-over';
    tintCtx.drawImage(s.img, sx, sy, s.fw, s.fh, 0, 0, s.fw, s.fh);
    tintCtx.globalCompositeOperation = 'source-atop';   // solo donde HAY sprite: la caja no se pinta
    tintCtx.fillStyle = 'rgba(13,18,22,' + Math.min(1, dark) + ')';
    tintCtx.fillRect(0, 0, s.fw, s.fh);
    img = tint; sx = 0; sy = 0;
  }
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(cx, 0);
  if (flip) ctx.scale(-1, 1);
  if (contraluz.px && !flash) ctx.drawImage(silueta(s.img, col * s.fw, row * s.fh, s.fw, s.fh), -cxf, top - contraluz.px, W, H);
  dibujaHoja(ctx, img, sx, sy, s.fw, s.fh, -cxf, top, W, H);
  // el filo se calcula sobre la HOJA (no sobre el tinte): la silueta es la misma, y asi la cache de
  // destellos de render/borde.js es una sola por cuadro aunque el bicho este a contraluz o golpeado
  if (BRILLAN.has(k) && !flash) drawBorde(ctx, s.img, col * s.fw, row * s.fh, s.fw, s.fh, -cxf, top, W, H, k === 'chancha');   // (7/12: los de la Chancha, chicos y difusos)
  ctx.restore();
}

/** QUE HELICOPTERO ES `o`: uno de los cinco britanicos, fijo por bicho (sale de su `ph`, que se
 *  sortea al nacer), con los pesos de lo que mas volaba: Sea King y Wessex, despues el Lynx de las
 *  fragatas, y los dos chicos del Ejercito. Si la hoja de ese tipo no cargo, el helo de siempre. */
const HELOS = [['helo_seaking', 30], ['helo_wessex', 25], ['helo_sealynx', 20], ['helo_gazelle', 15], ['helo_scout', 10]];
const HELOS_TOT = HELOS.reduce((a, h) => a + h[1], 0);
export function heloDe(o) {
  let u = ((o.ph || 0) * 7.31 % 1) * HELOS_TOT;
  for (const [k, p] of HELOS) { if (u < p) return ready(k) ? k : 'helo'; u -= p; }
  return 'helo';
}

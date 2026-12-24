// EL BUQUE DE LA SUELTA — el estado (docs en data/blanco.js).
//
// Vive en core/ y no en el sistema por la misma razon que `pmissiles`: lo leen TRES capas — el
// sistema que lo mueve, collision.js que le pega con la bomba y el render que lo dibuja — y el
// render no puede importar sistemas (`npm run lint:layers`). El objeto se MUTA, nunca se reasigna
// (`npm run lint:state`).
import { BL, PERFIL } from '../data/blanco.js';
import { SISTEMAS, SIS_ALCANCE, estadoDe } from '../data/sistemas_buque.js';
import { armamentoDe } from '../data/armamento.js';
import { geo, alturaSuelo, esTierraEn } from './geografia.js';
import { BOMBA_G, BOMBA_PLANEO, BOMBA_EYECTOR, BOMBA_ENVION, BOMBA_REL_MAX, SPAWN_Z } from '../data/tuning.js';

export const blanco = {
  on: false,          // hay buque en este pasillo
  clase: 't21',
  // QUE BLANCO ES (data/estructuras.js): 'buque' en el agua, o 'estructura' en tierra — una base, un
  // edificio. La suelta es la misma; cambian el piso y el dibujo.
  tipo: 'buque',
  // EL PISO DEL BLANCO: la altura contra la que se mide todo — donde apoya el casco o la estructura,
  // donde la bomba "se queda corta", cuanto hay que saltar. Un buque, la flotacion (`AGUA`); una
  // estructura, la explanada que la geografia le aplana debajo (`alturaBlanco()` + la tierra).
  base: 1,
  nombre: '',
  z: 0, zPrev: 0,     // profundidad de camara, este cuadro y el anterior (el cruce se mide entre los dos)
  dano: 0,
  hundido: false,
  sinkT: 0,           // segundos desde que se hundio
  pasada: 0,          // cuantas pasadas se fallaron
  marcas: [],         // donde le pegaron: { x, y, t } — el fuego se dibuja ahi
  res: '', resT: -9,  // el ultimo veredicto de una bomba, para el HUD
  // LAS SEÑAS DE PUMA: lo que el sistema quiere que se diga por radio ('asoma', 'sube', 'solta'…).
  // game.js las vacia cada cuadro y las pasa a la radio; `dicho` evita repetir una en la pasada.
  cues: [],
  dicho: {},
  // EL FINAL FILMADO (BL.LENTO…): camara lenta desde el impacto, negro sostenido despues del cruce
  // y, si hay otra pasada, el fundido de salida. -1 = no esta corriendo.
  lento: false,
  negroT: -1,
  salidaT: -1,
  pendiente: null,    // lo que se resuelve al terminar el negro: 'hundido' | 'reencare' | { fallo }
  altPiso: -1,        // el piso del avion durante el final filmado (-1 = libre)
  // LA VUELTA REAL (PLAN_VUELTA_REAL V0): cuantas pasadas da la mision, si despues del buque hay
  // vuelta, y si estamos en EL ESCAPE — pegarle con vuelta no corta: se escapa hasta perder las
  // estrellas, y recien ahi el viraje.
  pasadas: 1, conVuelta: false, escapando: false,
  // EL ESTANTE (data/cargas.js): que cuelga del par de ala ('bomba' | 'tanque' | null), cuantas
  // bombas de ala quedan, y la del CENTRO — la del buque, bloqueada hasta que el buque esta a tiro.
  ala: null, alaN: 0, centroN: 0,
  pred: null,         // lo que haria la bomba soltada AHORA (predecir), o null
  listo: false,       // ES EL MOMENTO: soltar ahora pega armada en el casco
  extra: 0,           // el envion de la holgura que necesita una suelta AHORA (ver `holgura`)
  enDist: false,      // el buque esta en la VENTANA DE DISTANCIA (independiente de tu altura)
  previa: false,      // la ventana de distancia se abre en BL.PREVIA_S segundos (el corchete en verde fijo)
  buenaAlt: false,    // estas en la banda de BL.ALT_IDEAL
  tuvoVentana: false, // la ventana de esta pasada llego a abrirse (para saber si se PASO)
  perdidaT: -1,       // reloj del MOMENTO PERDIDO (fundido + piloto automatico), -1 = no
  // LA BOMBA DE LA MISION (data/bombas.js): 'mk17' | 'brp', y cuanto tarda SU espoleta en armarse
  bomba: 'brp', armaT: BL.ARMA_T,
  // EL ATAQUE CUMPLIDO: una bomba pego en el casco y cuenta — estallo, o es una MK-17 que no
  // detono. `hundido` es solo lo primero; el cruce y el escape miran esto.
  cumplido: false,
  // LA QUE DETONA DESPUES (MK-17): segundos que faltan, y donde pego. -1 = ninguna
  tardeT: -1, tardeX: 0, tardeY: 0,
  // LO QUE PASO CON CADA BOMBA (19/12, el autor via DEMO: "son dos estados o mensajes a mostrar"): una cola que game.js vacia para
  // los dos carteles del centro (systems/blanco.js `resultado`). `juzgada`: en esta pasada ya se dijo como salio una; `golpeK`: la
  // que reviento, hasta que la camara lenta la muestre ('explota', o 'seco' el tanque vacio, que pega y nada mas)
  resultados: [], juzgada: false, golpeK: null,
  // LOS BOQUETES: donde reventó una bomba, esa franja del casco es humo y fuego — en el cruce se
  // pasa por ahi sin llevarse los palos. { x, r } (centro y media anchura).
  boquetes: [],
  // ¡LE ERRASTE! ANTES DEL NEGRO (autor, 8/10): segundos que faltan para que arranque el fundido
  // despues de cruzar sin pegarle (-1 = no). Mientras corre el avion sigue volando y se lee el rotulo.
  preNegroT: -1,
  // LA BOMBA TRABADA (autor, 8/10: "a veces se trababan"): la del buque no salio y no va a salir
  trabada: false,
  // LOS SISTEMAS DEL BUQUE (docs/sistemas/PLAN_DEFENSAS_BUQUE.md): su armamento real, pieza por pieza
  // (data/armamento.js). { tipo, u, h, nombre, dano, estado, hitT, cambioT, quien }. PERSISTEN entre
  // las pasadas de la fila — no pasan por `resetBlanco` hasta la corrida siguiente: el que viene atras
  // encuentra el buque como lo dejo el anterior. `quien` = que pasada lo dejo como esta.
  sistemas: [],
  // LA ESCOLTA (decision D5 del autor, 20/10: se VE): { nombre, hoja, lado, sistemas } o null.
  escolta: null,
};

export function resetBlanco(on, nombre, clase, tipo, base) {
  blanco.on = !!on; blanco.nombre = nombre || ''; blanco.clase = PERFIL[clase] ? clase : 't21';
  BL.LEN = (BL.ESLORA && BL.ESLORA[blanco.nombre]) || BL.LEN_BASE;   // (20/12: la eslora de ESTE buque — data/blanco.js ESLORA)
  blanco.tipo = tipo === 'estructura' ? 'estructura' : 'buque';
  blanco.base = typeof base === 'number' ? base : AGUA;
  blanco.z = 0; blanco.zPrev = 0; blanco.dano = 0; blanco.hundido = false; blanco.sinkT = 0;
  blanco.pasada = 0; blanco.marcas.length = 0; blanco.res = ''; blanco.resT = -9;
  blanco.resultados.length = 0; blanco.juzgada = false; blanco.golpeK = null; blanco.golpeItb = false;
  blanco.impacto = null;   // (17/12: la bomba que pego sin estallar — systems/blanco.js `impacto`)
  blanco.cues.length = 0; for (const k in blanco.dicho) delete blanco.dicho[k];
  blanco.lento = false; blanco.lentoPend = false; blanco.negroT = -1; blanco.salidaT = -1; blanco.pendiente = null; blanco.altPiso = -1;
  blanco.preNegroT = -1; blanco.trabada = false;
  blanco.ala = null; blanco.alaN = 0; blanco.centroN = 0; blanco.pred = null; blanco.listo = false;
  blanco.extra = 0; blanco.enDist = false; blanco.buenaAlt = false; blanco.tuvoVentana = false; blanco.perdidaT = -1;
  blanco.escapando = false; blanco.cumplido = false; blanco.trasExocet = false; blanco.tardeT = -1; blanco.boquetes.length = 0;
  blanco.sistemas.length = 0; blanco.escolta = null;
}

const nuevoSistema = x => ({ tipo: x.tipo, u: x.u, h: x.h, nombre: x.nombre || SISTEMAS[x.tipo].nombre,
  dano: 0, estado: 'vivo', hitT: -9, cambioT: -9, quien: -1 });

/** Arma el armamento real del buque (data/armamento.js) y su escolta. `iniciales` es como lo
 *  ENCONTRO la mision (F5: la Ardent con el Sea Cat ya fuera): [{ tipo, estado, n?, escolta? }] — `n`
 *  elige el n-esimo de ese tipo (sin `n`, todos); `escolta` lo aplica a la escolta. Un buque sin entrada se queda sin sistemas: juega la defensa
 *  de respaldo de data/defensas.js, como antes de este plan. */
export function armarSistemas(nombre, iniciales) {
  const a = armamentoDe(nombre);
  if (!a) return;
  for (const x of a.sistemas) blanco.sistemas.push(nuevoSistema(x));
  if (a.escolta) blanco.escolta = { nombre: a.escolta.nombre, hoja: a.escolta.hoja, lado: a.escolta.lado,
    sistemas: a.escolta.sistemas.map(nuevoSistema) };
  for (const ini of iniciales || []) {
    let k = 0;
    // `escolta: true` lo aplica a la escolta (la Brilliant de r2, con el 910 que fallo contra ORO)
    const lista = ini.escolta ? (blanco.escolta ? blanco.escolta.sistemas : []) : blanco.sistemas;
    for (const sis of lista) {
      if (sis.tipo !== ini.tipo) continue;
      if (ini.n !== undefined && k++ !== ini.n) continue;
      const S = SISTEMAS[sis.tipo];
      sis.dano = ini.estado === 'fuera' ? S.hp : S.hp * S.danado;
      sis.estado = estadoDe(sis.tipo, sis.dano);
    }
  }
}

/** LA CAJA DE IMPACTO de un sistema, en el mundo: centro (x, y) y medios lados (hx, hy). La pieza
 *  apoya sobre su altura medida (`h`, fraccion de la eslora) y la caja la envuelve. */
export function cajaSistema(s) {
  const S = SISTEMAS[s.tipo];
  const x = BL.X - BL.LEN / 2 + s.u * BL.LEN;
  return { x, y: blanco.base + s.h * BL.LEN - S.alto * 0.5, hx: S.ancho, hy: S.alto };
}

/** ¿El buque esta al alcance del cañon? Delante, a flote, y a menos de SIS_ALCANCE. */
export const sistemasATiro = () => blanco.on && !blanco.hundido && !blanco.escapando && blanco.tipo === 'buque'
  && blanco.sistemas.length > 0 && blanco.z > PZ_MIN && blanco.z < SIS_ALCANCE;
const PZ_MIN = 20;

/** EL RADAR DEL BUQUE (PLAN_DEFENSAS_BUQUE, el 909 del Sea Dart): cuanto carga la barra del radar
 *  cuando subis CERCA de un buque que tiene Sea Dart (1 = como siempre). Con todos sus 909 FUERA —o su
 *  lanzador FUERA— cerca del buque se puede subir sin que nadie te pinte: la suelta alta, que es la de
 *  ventana mas ancha (la espoleta necesita vuelo), queda libre para el de atras. DAÑADOS, a la mitad.
 *  Lejos del buque, o en un buque sin Sea Dart, el radar es el de la flota y no cambia. */
export const SIS_RADAR_Z = 900;
export function radarBuque() {
  if (!blanco.on || blanco.hundido || blanco.tipo !== 'buque' || blanco.z > SIS_RADAR_Z || blanco.z < PZ_MIN) return 1;
  const r = blanco.sistemas.filter(x => x.tipo === 'seadart_909');
  if (!r.length) return 1;
  const l = blanco.sistemas.filter(x => x.tipo === 'seadart_lanz');
  if (r.every(x => x.estado === 'fuera') || (l.length && l.every(x => x.estado === 'fuera'))) return 0;
  return r.some(x => x.estado === 'vivo') ? 1 : 0.5;
}

/** HASTA DONDE VIVE UNA BALA: 240 como siempre; con el buque a tiro, hasta pasar su casco. Lo leen la
 *  colision (el prune) y el dibujo de las trazadoras. */
export const balaTope = () => sistemasATiro() ? Math.max(240, blanco.z + 6) : 240;

/** Altura del casco (unidades de mundo, sobre la flotacion) en la coordenada lateral `x`, o -1 si
 *  `x` cae fuera de la eslora. Sale del perfil medido de la hoja horneada: pega donde se ve casco. */
export function altoEn(x) {
  const u = (x - (BL.X - BL.LEN / 2)) / BL.LEN;
  if (u < 0 || u >= 1) return -1;
  const p = PERFIL[blanco.clase];
  return p[Math.min(p.length - 1, Math.floor(u * p.length))] * BL.LEN;
}

/** En que parte del casco cae `x`: 'centro' (la zona de maquinas, el blanco marcado) o 'extremo'. */
export const zonaEn = x => Math.abs(x - BL.X) <= BL.LEN * BL.CENTRO ? 'centro' : 'extremo';

/** LA VISTA COMPRIMIDA: la profundidad a la que se DIBUJA el buque. Hasta Z_REAL es la verdadera
 *  (la suelta y el paso se juegan con la perspectiva exacta); mas alla crece como una potencia
 *  suave, con la misma pendiente en el empalme, asi que no hay codo: el buque a 3 km se ve como
 *  uno a 1 km. Es el recurso del buque pintado de la aproximacion (que crecia mas de lo que la
 *  perspectiva manda) llevado a un objeto del mundo. SOLO DIBUJO: la bomba y el choque usan `z`. */
const Z_REAL = 200, Z_P = 0.25;
export const zVista = z => z <= Z_REAL ? z : Z_REAL * (1 + (Math.pow(z / Z_REAL, Z_P) - 1) / Z_P);

/** LA FLOTACION: la misma altura contra la que detona la bomba sobre agua (collision.js). Es el
 *  piso de un BUQUE; el de una estructura es `blanco.base` (ver arriba). */
export const AGUA = 1;
/** Sobre la tierra la bomba detona a esto del suelo (collision.js): el piso de una estructura es la
 *  explanada mas esto. */
export const TIERRA = 0.3;

/** EL SUELO a `dz` metros del blanco (negativo: antes), en la columna `x`: donde detonaria una bomba
 *  que cae ahi. Un buque, el agua; una estructura, la tierra de la geografia (+ lo que la bomba
 *  detona arriba de ella) o el agua si ahi no hay tierra. */
function pisoEn(x, dz) {
  if (blanco.tipo !== 'estructura') return blanco.base;
  const wz = geo.obj + dz;
  return esTierraEn(x, wz) ? alturaSuelo(x, wz) + TIERRA : AGUA;
}

/** SIMULA LA SUELTA desde el estado actual del avion, con la MISMA integracion que collision.js, y
 *  dice que pasaria: 'dormida' (pega sin armar), 'corta' (cae al agua antes), 'larga' (pasa por
 *  encima), 'costado' (no cruza la eslora), o 'centro' / 'extremo' (pega armada ahi).
 *
 *  Es la luz de SOLTA del HUD. No es un guiado: la bomba real no sabe nada de esto, y si el avion
 *  se mueve despues de soltar, la bomba no se entera. Es leer adelante lo que la fisica ya decide. */
export function predecir(px, py, vy, vx, spd, zBuque, acc) {
  return simular(px, py, vy, vx, spd, zBuque, 0, acc);
}

/** LA SUELTA AL RAS (8/10, el autor: "mantener RASANTE y tirar la bomba debe ser mas facil, porque me
 *  permite mantener la altura PERFECTA"). Pegado al agua la bomba no tenia caida: tocaba el mar al
 *  salir, sin armar. Con RASANTE puesto sale LANZADA — un envion hacia arriba, el tiro de los que
 *  bombardeaban al ras — con la vy justa para caer en el MISMO TIEMPO que soltada quieta desde
 *  `pyIdeal`. Mismo tiempo es mismo alcance (lo horizontal no depende de la altura) y la espoleta
 *  armada igual; y como va mas baja que la de arriba hasta el final, al casco le entra mejor.
 *  `piso` = contra que detona (el agua, o la base de la estructura). */
function caida(py, vy, piso) {
  let y = py, v = vy, t = 0;
  const dt = 1 / 60;
  for (let i = 0; i < 300; i++) {
    t += dt;
    v -= BOMBA_G * Math.min(1, t / BOMBA_PLANEO) * dt; y += v * dt;
    if (y <= piso) break;
  }
  return t;
}
export function vyAlRas(py, pyIdeal, piso, arriba = false) {
  // (16/12, RAS_LIBRE.BUQUE) `arriba`: por encima de la altura perfecta tambien — sale empujada hacia abajo para caer en el
  // mismo tiempo que desde la ideal (con el poder de la corrida, cualquier altura sirve)
  if (py >= pyIdeal && arriba) {
    const T = caida(pyIdeal, 0, piso);
    let lo = -60, hi = 0;
    for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (caida(py, m, piso) < T) lo = m; else hi = m; }
    return (lo + hi) / 2;
  }
  if (py >= pyIdeal) return 0;
  const T = caida(pyIdeal, 0, piso);
  let lo = 0, hi = 40;
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (caida(py, m, piso) < T) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

/** LA HOLGURA DE LA SUELTA (pedido del autor, 26/9/2026): "quiero que el juego te permita lanzar la
 *  bomba un poco antes y la trayectoria se acomode a esa ventana, que no sea exactamente por fisica
 *  segun velocidad altura y demas, que haya cierto juego para que dure aprox 3 segundos sin turbo".
 *
 *  POR QUE HACIA FALTA, medido con esta misma funcion: la ventana puramente balistica dura entre
 *  0,53 s (al ras y rapido) y 2,11 s (a 18 m y lento), y tipicamente ~1 s. "Es literal UN PARPADEO
 *  para que el jugador pueda tirar la bomba en tiempo, forma y altura."
 *
 *  QUE ES: un PRESUPUESTO DE ENVION, en unidades/s, que la bomba puede llevar de mas al salir.
 *  Soltada antes de tiempo se queda corta —cae al agua delante del buque—, y lo que la hace llegar
 *  es salir empujada. Esta funcion busca el envion MAS CHICO que alcanza para pegar: devuelve ese
 *  numero, o null si ni con todo el presupuesto llega (o sea, soltaste demasiado antes).
 *
 *  Y ES UNA SOLA CORRECCION, AL SOLTAR, NO UN GUIADO. La bomba sale con ese vz y desde ahi no la
 *  toca nadie mas que la gravedad: sigue siendo el tiro oblicuo del 20/9. Lo que se acomoda es el
 *  gancho, no la bomba en el aire — y por eso una suelta muy temprana sigue siendo un error.
 *
 *  EL PRESUPUESTO ES FIJO Y POR ESO EL TURBO SIGUE COSTANDO: los mismos metros de envion cubren
 *  menos TIEMPO cuanto mas rapido venis, asi que la ventana se acorta sola al acelerar. Es la
 *  propiedad que el autor pidio con "aprox 3 segundos sin turbo". */
export function holgura(px, py, vy, vx, spd, zBuque, tope, acc) {
  if (!(tope > 0)) return null;
  // De menos a mas: el primero que pega es el mas barato, y salir con el envion justo es lo que
  // hace que la bomba caiga donde se ve que va a caer.
  const PASOS = 14;
  for (let i = 0; i <= PASOS; i++) {
    const extra = tope * i / PASOS;
    const r = simular(px, py, vy, vx, spd, zBuque, extra, acc);
    if (r === 'centro' || r === 'extremo') return extra;
  }
  return null;
}

/** El vuelo de la bomba, cuadro a cuadro y con el buque viniendo: el MISMO integrador que
 *  systems/collision.js mueve de verdad. `extra` es el envion de la holgura (0 = balistica pura). */
function simular(px, py, vy, vx, spd, zBuque, extra, acc) {
  const vz = spd * (1 + BOMBA_ENVION) + BOMBA_EYECTOR + extra;
  let x = px, y = py, z = 18, v = vy, t = 0, zs = zBuque, s = spd;   // 18 = PZ + 4, donde nace la bomba
  const dt = 1 / 60;
  // LA ACELERACION ENTRA EN LA CUENTA (26/9/2026). Medido: soltando al principio de la ventana con
  // el avion todavia acelerando (108 -> 139 durante el vuelo de la bomba) la bomba se quedaba
  // CUARENTA unidades corta y erraba, aunque la cuenta verde dijera que si. El motivo es el
  // corazon del tiro oblicuo: la bomba avanza `vz - run.spd`, asi que cada unidad que el avion
  // gana DESPUES de soltar es una unidad que la bomba pierde. (Es la cara B de "frenar la estira",
  // que es la misma regla del otro lado.)
  //
  // Suponer velocidad constante convertia eso en una MENTIRA de la luz verde. Ahora la prediccion
  // arrastra el ritmo al que venis acelerando: si mantenes el gas, la cuenta dice la verdad; si lo
  // cambias a mitad de la ventana, se recalcula sola al cuadro siguiente — y ver el numero caer de
  // 3 a 1 al meter turbo es el juego diciendote lo que el turbo cuesta.
  const a = acc || 0;
  // SIN BASURA (24/12, OPTIMIZACION_24-12): el piso de un BUQUE se lee una vez y el choque se resuelve al SALIR del bucle. Con
  // cualquiera de las dos cosas adentro, el motor de Electron 43 guardaba un numero por paso: ~900 KB por cuadro al acercarse al buque
  const fijo = blanco.tipo !== 'estructura', piso = fijo ? blanco.base : 0; let llega = false;
  for (let i = 0; i < 240; i++) {
    const zAntes = z, zsAntes = zs;
    t += dt;
    // EL TECHO SE MUEVE CON LA HOLGURA. `BOMBA_REL_MAX` existe para que una bomba tirada frenando
    // a fondo no aterrice mas alla de la linea de siembra, donde todavia no nacio nada (ver el
    // bloque BOMBA_* de data/tuning.js). En la SUELTA no protege de nada —el buque esta ahi, a una
    // distancia conocida— y en cambio era lo que hacia que el presupuesto de envion saturara:
    // medido, de 120 para arriba la ventana no crecia un milisegundo mas.
    s += a * dt;
    z += Math.min(BOMBA_REL_MAX + extra, vz - s) * dt;
    zs -= s * dt;
    v -= BOMBA_G * Math.min(1, t / BOMBA_PLANEO) * dt; y += v * dt;
    x += vx * dt;
    if (zAntes < zsAntes && z >= zs) { llega = true; break; }
    // CONTRA EL SUELO DE VERDAD, el mismo contra el que detona la bomba (collision.js): el agua de un
    // buque, o —delante de una estructura— la tierra con sus lomas. Suponerla plana a la altura de
    // la base prometia en verde una bomba que despues se comia una loma antes de la explanada.
    // EL CORTE DE LA BOMBA REAL (19/11): collision.js descarta las bombas que pasan SPAWN_Z adelante. Sin esto, con
    // mucha holgura (la dificultad FACIL) la luz se prendia a ~600 m prometiendo un impacto que la bomba real nunca
    // alcanzaba: se borraba en el camino. Medido: siete de ocho sueltas en verde, erradas.
    if (z >= SPAWN_Z) return 'larga';
    if (y <= (fijo ? piso : pisoEn(x, z - zs))) return 'corta';
  }
  if (!llega) return 'corta';
  const h = altoEn(x);
  if (h < 0) return 'costado';
  if (y > blanco.base + h) return 'larga';
  if (t < blanco.armaT) return 'dormida';
  return zonaEn(x);
}

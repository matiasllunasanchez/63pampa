// EL SIDEWINDER (AIM-9L): el misil de los Sea Harrier. La matematica, sola y PURA.
//
// POR QUE EXISTE (pedido del autor, 30/9/2026): el Harrier dejo de "tirar y errar". De atras
// soltaba rafagas que no tenian codigo de impacto —el aviso era el contenido— y de frente los
// cazas armados del pasillo tiraban un par de trazadoras por pasada. Las dos cosas se van y quedan
// UNO o DOS misiles por Harrier: termicos, que se VEN venir y te SIGUEN, y que se esquivan de dos
// formas distintas segun de donde vengan.
//
// DOS GEOMETRIAS, UNA SOLA ARMA:
//
//   'cola'    te lo tira el Harrier que tenes atras (LA COLA, systems/caza.js). Te sigue de a poco
//             y NO se lo saca corriendose: copia todo lo que hagas. Tiene DOS salidas:
//               · una MANIOBRA (una pirueta del catalogo, `run.mv`) hecha cuando ya esta CERCA — ahi
//                 pierde el blanco y SIGUE DE LARGO. Antes no le hace nada: todavia puede corregir.
//                 Es el truco de los pilotos del 82 contra el AIM-9L: quebrar tarde, cuando al misil
//                 ya no le da el radio de giro.
//               · LA POSCOMBUSTION CON MOVIMIENTOS BRUSCOS (pedido del autor, 30/9): mientras quemas y
//                 quebras, el misil se ATRASA —su buscador se queda cada vez mas lejos de tus
//                 quiebres y deja de acortar— hasta que te pierde. Es la salida cara (la
//                 poscombustion se come la nafta) y la que no pide puntería de reloj.
//             Si te alcanza, TE ELIMINA (pedido del autor, 30/9): no es daño, es el avion.
//
//   'frente'  te lo tira un caza del pasillo que viene de cara (systems/collision.js). Sale
//             APUNTADO a donde estabas y corrige POCO: se inclina pero no quiebra. Se esquiva
//             como cualquier cosa de frente, corriendose — no hace falta maniobra (si la haces y
//             no lo chocas, tambien vale: el perfil de colision se encoge igual que con todo).
//
// POR QUE LA COLA ES UNA REGLA Y NO UNA PERSECUCION FISICA. Se probo pensarlo como un misil que
// cierra con velocidad y giro limitados, y el resultado es uno de dos: o el jugador lo deja atras
// corriendose de costado (el avion hace 30 u/s de lado) y la maniobra sobra, o el misil gira tan
// rapido que ninguna maniobra lo saca. Lo que el autor pidio es la regla del medio —"te sigue, se
// va acercando, y solo una maniobra a tiempo lo pierde"—, asi que se escribe como regla: la
// posicion es un camino de aproximacion ATADO al avion (lo que hagas, lo copia) y el desenlace se
// decide por la maniobra dentro de la zona. Es legible y no tiene casos raros de borde.
//
// PURO: no importa stores ni canvas. Quien llama le pasa el blanco (`b`) ya resuelto — asi lo
// mide `npm run unit` en node y lo usa collision.js en el juego con la MISMA cuenta.
//
//   b = { x, y, vx, vy, spd, pz, maniobra, tight, boost }
//       la posicion y velocidad del avion, `run.spd`, la profundidad del avion (PZ), si hay una
//       pirueta en curso (`!!run.mv`), si esa pirueta encoge el perfil (`mvTight`) y si la
//       POSCOMBUSTION esta encendida (`run.boost`).
import { AIM9 } from '../data/tuning.js';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** Un AIM-9L que sale desde ATRAS (el Harrier de LA COLA, asomado en `desde`).
 *  Guarda el camino relativo al avion: de donde sale respecto de vos. */
export function lanzarCola(desde, b, P = AIM9, zona = null) {
  return {
    // LA ZONA DEL AVION por la que se acerca (pedido del autor 1/10): con varios misiles en el aire,
    // cada uno viene por un lado distinto —arriba, abajo, un ala, la otra— y "cuanto mas cerca, mas
    // hacia el centro". Es un corrimiento que se cierra parejo con el camino (ver pasoCola). Sin
    // zona (un solo misil) vale cero y el camino es el de siempre.
    sx: zona ? zona.x : 0, sy: zona ? zona.y : 0,
    tipo: 'aim9', modo: 'cola', fase: 'guia', t: 0, done: false,
    x: desde.x, y: desde.y, z: desde.z,
    // el camino: el corrimiento con que nace, que se va cerrando hasta cero (ver pasoCola)
    dx0: desde.x - b.x, dy0: desde.y - b.y, dz0: desde.z - b.pz,
    // EL BUSCADOR se queda un pelo atras de lo que hace el avion (COLA_LAG): es lo que hace que se
    // lo vea CORREGIR en vez de moverse pegado como una calcomania. Se apaga al llegar.
    ax: b.x, ay: b.y,
    vx: 0, vy: 0, vz: 0,
    u: 0,                     // el avance del camino, 0..1 (integrado: la evasion lo frena)
    zona: false,              // ya entro a la ventana de quiebre (el aviso se da una vez)
    ...evasionInicial(b),
    seed: (desde.x * 7.13 + desde.z * 3.1) % 6.283,   // desfase del cabeceo, sin azar
    tr: [], trT: 0,           // la estela (ver `estela`)
  };
}

/** Un AIM-9L que sale DE FRENTE (un caza del pasillo en `desde`), apuntado a donde estas ahora.
 *
 *  SALE APUNTADO y despues corrige poco. Apuntar al salir es lo que hace que quedarse quieto sea
 *  morir; corregir poco es lo que hace que correrse sea vivir. Las dos mitades juntas son el "te
 *  sigue un poco, pero no gira bruscamente" del pedido. */
export function lanzarFrente(desde, b, P = AIM9) {
  const cierre = b.spd + P.FRENTE_V;
  const tti = Math.max(0.3, (desde.z - b.pz) / Math.max(1, cierre));
  return {
    tipo: 'aim9', modo: 'frente', fase: 'guia', t: 0, done: false, aviso: P.FRENTE_AVISO || 0,
    x: desde.x, y: desde.y, z: desde.z,
    // la puntería del disparo: el camino recto de donde sale a donde estabas
    vx: (b.x - desde.x) / tti, vy: (b.y - desde.y) / tti, vz: 0,
    // y la correccion, que arranca en cero y se gana despacio (FRENTE_ACC)
    cx: 0, cy: 0,
    ...evasionInicial(b),
    seed: (desde.x * 5.3 + desde.z * 1.7) % 6.283,
    tr: [], trT: 0,
  };
}

/** UN CUADRO. Devuelve el EVENTO del cuadro, o null:
 *
 *    'zona'      (cola) entro a la ventana de quiebre: es el momento de maniobrar. Una vez.
 *    'pierde'    (cola) maniobraste en la zona: perdio el blanco y sigue de largo.
 *    'impacto'   te alcanzo (cola: llego sin que rompieras · frente: te cruzo dentro de la caja).
 *    'cruza'     (frente) te cruzo por afuera de la caja: lo esquivaste.
 *    'choca'     (cola) se dio con otro misil despues de un quiebre grupal (ver `quiebreGrupal`).
 *    'fin'       ya no juega (se fue lejos, se apago): hay que sacarlo del mundo.
 *
 *  Muta `m`. Las fases terminales ('perdido', 'pasa') siguen moviendolo hasta 'fin' para que se
 *  lo vea irse: un misil que desaparece en el aire al fallar se lee como un bug, no como un esquive. */
export function pasoAim9(m, dt, b, P = AIM9) {
  m.t += dt;
  const ev = m.modo === 'cola' ? pasoCola(m, dt, b, P) : pasoFrente(m, dt, b, P);
  estela(m, dt, b, P);
  return ev;
}

/** LA ESTELA: el camino que hizo, punto a punto, EN EL MARCO DEL MUNDO. El humo se queda donde lo
 *  dejo el motor y el mundo se lo lleva a la velocidad del avion (`b.spd`) — por eso de frente se
 *  estira hacia atras del misil, hasta el caza que lo tiro, y de atras se abre hacia la camara. */
function estela(m, dt, b, P) {
  for (const p of m.tr) { p.z -= b.spd * dt; p.e += dt; }
  while (m.tr.length && (m.tr[0].e > P.ESTELA_VIDA || m.tr[0].z < 1)) m.tr.shift();
  m.trT -= dt;
  if (m.trT <= 0 && m.fase !== 'impacto' && m.fase !== 'estallido') {
    m.trT = P.ESTELA_DT;
    m.tr.push({ x: m.x, y: m.y, z: m.z, e: 0 });
    if (m.tr.length > P.ESTELA_N) m.tr.shift();
  }
}

/** La velocidad del misil contra el AIRE, en el marco de la camara: hacia donde apunta su nariz.
 *  La lee el dibujo para elegir la vista de la hoja y girarla. (La camara vuela hacia +z a
 *  `spd`: lo que para ella esta quieto, contra el aire va a `spd`.) */
export function velAire(m, spd, P = AIM9) {
  if (m.modo === 'frente') return { x: m.vx + m.cx, y: m.vy + m.cy, z: -P.FRENTE_V };
  return { x: m.vx, y: m.vy, z: m.vz + spd };
}

/** Fraccion del camino recorrido (cola): 0 al salir, 1 al llegar. Se INTEGRA y no sale del reloj:
 *  la evasion con poscombustion lo frena (ver `evasion`). */
export const avance = m => m.u || 0;

/** El estado de la evasion con que nace cualquier Sidewinder: sin presion, y con la velocidad del
 *  avion de ese cuadro como referencia para medir la primera aceleracion. */
function evasionInicial(b) {
  return { eva: 0, acc: 0, pvx: b.vx || 0, pvy: b.vy || 0 };
}

/** LA EVASION CON POSCOMBUSTION (pedido del autor, 30/9/2026): "si el avion aplica posquemado y
 *  realiza movimientos bruscos, el misil empieza a tener mas delay y puede evitarse tambien".
 *
 *  BRUSCO ES ACELERAR, NO IR RAPIDO. Quebrar de un lado al otro: cambiar de velocidad de golpe.
 *  Deslizarse parejo de costado da aceleracion CERO y no cuenta — si contara, la evasion seria
 *  apretar dos teclas y mantenerlas. Se mide la aceleracion del avion cuadro a cuadro, suavizada
 *  (EVA_TAU): un zigzag sostenido cuenta entero y un volantazo suelto no. Medido con los dos
 *  controles: cambiar de lado da ~100-115 u/s² (el umbral, EVA_A, es la mitad); bombear gas y
 *  picada da 33-52 y NO llega solo — el que sostiene la altura con el gas no esta quebrando. Lo
 *  vertical suma si va junto con un quiebre: la aceleracion es una sola, de costado y de altura.
 *
 *  `m.eva` (0..1) SUBE solo con las DOS cosas a la vez —poscombustion encendida Y brusco— y baja
 *  si falta cualquiera. Lo que hace con el misil lo decide cada geometria (pasoCola / pasoFrente). */
function evasion(m, dt, b, P) {
  const idt = 1 / Math.max(dt, 1e-4), vx = b.vx || 0, vy = b.vy || 0;
  // un golpe de UN cuadro —chocar la pared, el arranque de una pirueta— no llena el promedio solo:
  // lo que pase de dos veces el umbral cuenta como dos veces el umbral
  const acc = Math.min(2 * P.EVA_A, Math.hypot((vx - m.pvx) * idt, (vy - m.pvy) * idt));
  m.pvx = vx; m.pvy = vy;
  m.acc += (acc - m.acc) * clamp(dt / P.EVA_TAU, 0, 1);
  const sube = b.boost && m.acc >= P.EVA_A;
  m.eva = clamp(m.eva + (sube ? P.EVA_SUBE : -P.EVA_BAJA) * dt, 0, 1);
}

/** PIERDE EL BLANCO y sigue de largo: con la velocidad que traia (no puede copiar lo que hiciste:
 *  por eso te perdio), adelantandose rapido, y abriendose hacia el lado del que vino — si no,
 *  pasaria justo por encima de tu avion y un esquive se leeria como un impacto. `porque` dice como
 *  lo perdiste ('maniobra' | 'quemado'): la radio lo festeja distinto. */
function perder(m, P, porque) {
  m.fase = 'perdido'; m.tp = 0; m.porque = porque;
  const lado = m.dx0 >= 0 ? 1 : -1;
  m.vx = m.vx + lado * P.PASA_KICK;
  m.vy = m.vy * 0.5 + P.PASA_KICK * 0.25;
  m.vz = P.PASA_VZ;
  return 'pierde';
}

/** LA POSCOMBUSTION DE GOLPE (29/11, el autor: "si un misil te esta siguiendo y de repente usas postcombustion, deberia
 *  tener ALTA chance de perderte"; BOOST_PIERDE en data/tuning.js): el de la COLA que todavia te guia te pierde como si lo
 *  hubieras sacudido quemando. La tirada la hace systems/collision.js. Devuelve 'pierde' o null. */
export function perderPorTurbo(m, P = AIM9) {
  if (m.modo !== 'cola' || m.fase !== 'guia' || m.senuelo) return null;
  return perder(m, P, 'quemado');
}

/** EL QUIEBRE CON VARIOS MISILES EN LA COLA (pedido del autor 1/10): "que con algun movimiento
 *  brusco o un giro de 360° pueda hacer que los misiles que vienen atras estallen entre ellos, y yo
 *  seguir".
 *
 *  La regla: si estas MANIOBRANDO y hay DOS o mas misiles de atras que ya vienen a media distancia
 *  (avance >= CHOQUE_U), pierden el blanco a la vez — y como venian cerrando hacia el mismo punto
 *  desde lados distintos, se cruzan y se dan entre ellos. Con varios, el quiebre sirve ANTES que con
 *  uno solo (no hace falta esperar la zona): es lo que deja que estallen LEJOS. Uno solo sigue con
 *  su regla de siempre — quebrar cuando esta encima, y se va de largo sin explotar. Los que todavia
 *  vienen lejos no entran: siguen viniendo y piden otra maniobra.
 *
 *  DONDE ESTALLAN: ATRAS TUYO Y LEJOS, donde venian (el autor, 1/10: "tienen que estar mas lejos
 *  para estallar… no encima mio… si explotan tiene que ser detras mio, adelante me podrian
 *  lastimar"). El encuentro queda CHOQUE_ATRAS por detras del avion y corrido CHOQUE_X hacia el
 *  costado del que venia el primero — nunca en tu eje: ahi la bola de fuego te tapaba.
 *
 *  Marca a los que chocan (fase 'choque', con el punto de encuentro RELATIVO al avion) y los
 *  devuelve. Se llama UNA vez por cuadro, antes de moverlos. */
export function quiebreGrupal(ms, b, P = AIM9) {
  if (!b.maniobra) return [];
  const g = ms.filter(m => m.tipo === 'aim9' && m.modo === 'cola' && m.fase === 'guia' && m.u >= P.CHOQUE_U);
  if (g.length < 2) return [];
  const lado = g[0].x - b.x >= 0 ? 1 : -1;
  // EL PRIMERO LLEVA LA EXPLOSION: cuando se encuentran, los demas se borran y este queda como el
  // estallido — viajando con vos, que es lo que deja verlo (ver `seChoca` y `arde`)
  g[0].lider = g.length;
  for (const m of g) {
    m.fase = 'choque'; m.tc = 0; m.porque = 'choque';
    // todo relativo al avion del cuadro del quiebre: el punto no te sigue (por eso te perdieron)
    m.ox = m.x - b.x; m.oy = m.y - b.y; m.oz = m.z - b.pz;
    m.qx = lado * P.CHOQUE_X; m.qy = P.CHOQUE_Y; m.qz = -P.CHOQUE_ATRAS;
    m.bx0 = b.x; m.by0 = b.y;
  }
  return g;
}

/** El que va a chocarse con los otros: del lugar donde estaba al punto de encuentro, en CHOQUE_T.
 *  El punto quedo fijo donde estabas al quebrar (no te sigue: por eso te perdieron). */
function seChoca(m, dt, b, P) {
  m.tc += dt;
  const k = Math.min(1, m.tc / P.CHOQUE_T), e = k * k;        // acelera hacia el encuentro
  const x = m.bx0 + m.ox + (m.qx - m.ox) * e, y = m.by0 + m.oy + (m.qy - m.oy) * e;
  const z = b.pz + m.oz + (m.qz - m.oz) * e;
  const idt = 1 / Math.max(dt, 1e-4);
  m.vx = (x - m.x) * idt; m.vy = (y - m.y) * idt; m.vz = (z - m.z) * idt;
  m.x = x; m.y = y; m.z = z;
  if (k >= 1) {
    m.done = true;
    if (m.lider) { m.fase = 'estallido'; m.te = 0; m.ez = m.z - b.pz; }
    return 'choca';
  }
  return null;
}

/** EL ESTALLIDO, que es el misil lider despues del choque (el autor, 1/10: "tiene que ser una BUENA
 *  explosion"). No se queda clavado en el mundo: los misiles venian a TU velocidad y lo que revienta
 *  sigue viniendo, frenandose de a poco — por eso se lo ve arder ESTALLIDO_T segundos detras tuyo en
 *  vez de irse por el borde en un cuadro. De costado y de altura queda donde exploto. */
function arde(m, dt, b, P) {
  m.te += dt;
  m.ez -= P.ESTALLIDO_DERIVA * dt;
  m.z = Math.max(2.5, b.pz + m.ez);
  m.vx = m.vy = m.vz = 0;
  return m.te >= P.ESTALLIDO_T ? 'fin' : null;
}

function pasoCola(m, dt, b, P) {
  if (m.fase === 'perdido') return seVa(m, dt, P);
  if (m.fase === 'choque') return seChoca(m, dt, b, P);
  if (m.fase === 'estallido') return arde(m, dt, b, P);
  evasion(m, dt, b, P);
  // EL AVANCE, frenado por la evasion: mientras quemas y quebras no te alcanza (EVA_FRENO)
  m.u = Math.min(1, m.u + dt / P.COLA_T * (1 - P.EVA_FRENO * m.eva));
  const u = m.u;
  // EL BUSCADOR, atrasado. Un pelo siempre —se lo ve corregir en vez de ir pegado como una
  // calcomania— y MUCHO MAS con la evasion: ese es el "mas delay" del pedido, y es lo que despues lo
  // deja corrido de tu avion.
  const k = clamp(dt / (P.COLA_LAG + P.EVA_LAG * m.eva), 0, 1);
  // CON LA CONCENTRACION (25/12, `b.rel` = 1/escala; el autor: "te 'miran' y deberian detenerse en el tiempo"): el avion se mueve en
  // segundos de verdad y el camino estaba atado a el, asi que lo copiaba al instante. Lo que te moviste DE MAS contra el reloj del
  // mundo queda como atraso (ofx, ofy) y lo descuenta a COLA_ALCANZA m/s del mundo. Sin concentracion es 0
  if (b.rel > 1 && m.pbx !== undefined) { const f = 1 - 1 / b.rel; m.ofx = (m.ofx || 0) + (b.x - m.pbx) * f; m.ofy = (m.ofy || 0) + (b.y - m.pby) * f; }
  m.pbx = b.x; m.pby = b.y;
  if (m.ofx || m.ofy) { const a = P.COLA_ALCANZA * dt; m.ofx -= clamp(m.ofx, -a, a); m.ofy -= clamp(m.ofy, -a, a); }
  const vex = b.x - (m.ofx || 0), vey = b.y - (m.ofy || 0);   // (donde te ve)
  m.ax += (vex - m.ax) * k; m.ay += (vey - m.ay) * k;
  // el atraso BASE se apaga al llegar (en el ultimo tramo el misil ESTA en tu cola, no cerca); el
  // de la evasion NO se apaga: si al final todavia te viene persiguiendo atrasado, llega corrido
  const w = Math.max(1 - u * u, m.eva);
  const bx = vex + (m.ax - vex) * w, by = vey + (m.ay - vey) * w;
  // EL CAMINO. De costado y de altura cierra con (1-u)^2 —rapido al principio, fino al final: se
  // pone en tu cola enseguida y despues se te viene encima—, y de profundidad cierra parejo, que
  // es lo que en pantalla se lee como "se va acercando".
  const q = (1 - u) * (1 - u);
  // el buscador cabecea; con la evasion, CAZA — se lo ve dudar, que es el aviso de que lo estas perdiendo
  const cab = Math.sin(m.t * 9.5 + m.seed) * (P.COLA_WOB * (1 - u) + P.EVA_WOB * m.eva);
  // + LA ZONA por la que viene (varios misiles): se cierra PAREJO, mas lento que el camino — se
  // los ve repartidos alrededor del avion hasta el final, y recien ahi juntarse en el centro
  const x = bx + m.dx0 * q + (m.sx || 0) * (1 - u) + cab, y = by + m.dy0 * q + (m.sy || 0) * (1 - u) + cab * 0.45;
  const z = b.pz + m.dz0 * (1 - u);
  // VELOCIDAD, medida del propio camino: la necesita el dibujo (hacia donde apunta la nariz) y la
  // necesita el quiebre (con que se va de largo). Suavizada, y medida ANTES de que el cuadro del
  // quiebre la contamine con el tirón de la pirueta.
  const s = clamp(dt * 12, 0, 1), idt = 1 / Math.max(dt, 1e-4);
  m.vx += ((x - m.x) * idt - m.vx) * s;
  m.vy += ((y - m.y) * idt - m.vy) * s;
  m.vz += ((z - m.z) * idt - m.vz) * s;
  m.x = x; m.y = y; m.z = z;

  // LA EVASION LLENA: te perdio. Quemaste y quebraste hasta que el buscador no te encontro mas.
  if (m.eva >= 1) return perder(m, P, 'quemado');
  let ev = null;
  if (!m.zona && u >= P.COLA_ZONA) { m.zona = true; ev = 'zona'; }
  // LA REGLA DE LA COLA: una pirueta con el misil en la zona lo pierde. Vale cualquiera del
  // catalogo, y vale si ya venias haciendola al entrar — lo que cuenta es estar maniobrando
  // CUANDO esta cerca, no el cuadro exacto en que apretaste.
  // (26/11, el autor: "cualquier pirueta debe poder quitarte un misil en la parte trasera… cualquiera hecha dentro del
  // margen de los segundos que tarda el misil en darte"): con COLA_SIEMPRE vale desde que sale, no solo en la zona
  if ((m.zona || P.COLA_SIEMPRE) && b.maniobra) return perder(m, P, 'maniobra');
  if (u >= 1) {
    // LLEGO. Sin evasion esta exactamente sobre vos y pega; con evasion a medias puede llegar
    // CORRIDO por el atraso de su buscador, y entonces pasa de largo. Es la misma caja que
    // cualquier misil que te cruza.
    if (Math.abs(m.x - b.x) < P.CAJA.rx && Math.abs(m.y - b.y) < P.CAJA.ry) {
      m.fase = 'impacto'; m.done = true; return 'impacto';
    }
    return perder(m, P, 'quemado');
  }
  return ev;
}

/** El que perdio el blanco: recto, adelantandose, hasta perderse. */
function seVa(m, dt, P) {
  m.tp += dt;
  m.x += m.vx * dt; m.y += m.vy * dt; m.z += m.vz * dt;
  return m.tp >= P.PERDIDO_T || m.z > P.FIN_Z ? 'fin' : null;
}

function pasoFrente(m, dt, b, P) {
  // EL AVISO: quieto adelante —se acomoda a la distancia de FRENTE_VUELO s— y al largar se apunta de nuevo a donde estas
  if (m.aviso > 0) {
    const cierre = Math.max(1, b.spd + P.FRENTE_V), zObj = b.pz + cierre * (P.FRENTE_VUELO || 1);
    m.z += (zObj - m.z) * Math.min(1, dt * 3);
    m.aviso -= dt;
    if (m.aviso <= 0) {
      m.z = zObj;
      const tti = Math.max(0.3, (m.z - b.pz) / cierre);
      m.vx = (b.x - m.x) / tti; m.vy = (b.y - m.y) / tti; m.cx = 0; m.cy = 0;
    }
    return null;
  }
  m.z -= (b.spd + P.FRENTE_V) * dt;
  if (m.fase === 'guia') evasion(m, dt, b, P);
  if (m.fase === 'guia') {
    // LA CORRECCION: hacia donde estas AHORA, pero con dos topes — cuanto puede corregir
    // (FRENTE_LAT) y que tan rapido puede cambiar de idea (FRENTE_ACC). El segundo es el que
    // impide que "gire bruscamente": aunque te vea irte, tarda en acompañarte.
    const tti = Math.max(0.15, (m.z - b.pz) / Math.max(1, b.spd + P.FRENTE_V));
    const qx = clamp((b.x - (m.x + m.vx * tti)) / tti, -P.FRENTE_LAT, P.FRENTE_LAT);
    const qy = clamp((b.y - (m.y + m.vy * tti)) / tti, -P.FRENTE_LAT, P.FRENTE_LAT);
    // ...y con la EVASION tarda todavia mas: quemando y quebrando, ya casi no te acompaña
    const a = P.FRENTE_ACC * (1 - m.eva) * dt;
    m.cx += clamp(qx - m.cx, -a, a);
    m.cy += clamp(qy - m.cy, -a, a);
  }
  m.x += (m.vx + m.cx) * dt;
  m.y += (m.vy + m.cy) * dt;
  // TE CRUZA: se resuelve UNA vez, en el plano del avion, con la misma caja que cualquier misil
  // de frente (y la misma que se encoge con una pirueta de alas de canto).
  if (m.fase === 'guia' && m.z <= b.pz + 1.2) {
    const rx = b.tight ? P.CAJA.rxT : P.CAJA.rx, ry = b.tight ? P.CAJA.ryT : P.CAJA.ry;
    if (Math.abs(b.x - m.x) < rx && Math.abs(b.y - m.y) < ry) { m.fase = 'impacto'; m.done = true; return 'impacto'; }
    m.fase = 'pasa';
    return 'cruza';
  }
  if (m.z <= 2 || m.t > P.VIDA + (P.FRENTE_AVISO || 0)) return 'fin';
  return null;
}

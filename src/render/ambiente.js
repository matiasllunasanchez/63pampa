// EL FONDO ALREDEDOR DEL JUEGO (pedido del autor, 3/10/2026: "rellenar el fondo negro de alguna
// manera"; y despues "dejalo como opcion: NEGRO, ESTE, FICHIN").
//
// Desde que el juego crece a ESCALA ENTERA (ver `ajustarEscala` en ctx.js), en una ventana que no
// es multiplo exacto del buffer queda un marco alrededor — en la ventana de 1280x720 de Electron,
// el juego ocupa 960x540 y el resto es negro. OPCIONES -> FONDO elige con que se llena:
//
//   negro       el de siempre.
//   resplandor  EL PROPIO JUEGO: una copia chiquita del canvas, estirada a toda la ventana,
//               borroneada y oscurecida por CSS (#ambiente en styles.css). Es el "modo ambiente" de
//               los televisores: el borde toma el color de lo que pasa — azul con el mar, naranja
//               con una explosion, negro en los fundidos.
//   fichin      el juego adentro de un gabinete de arcade de los 90 (assets/ui/fondo_fichin.jpg,
//               la imagen del autor), y ES EL DE FABRICA. La imagen CUBRE la ventana entera y el
//               juego se hace del tamaño de su PANTALLA, un tubo negro medido a mano en la imagen
//               (FICHIN) — ctx.js, `setAreaJuego`. El tubo es mas cuadrado que 16:9: quedan bandas
//               negras arriba y abajo, adentro del vidrio, como en un CRT de verdad. Encima va el
//               resplandor chico, como luz del juego sobre el marco (ver styles.css).
//
// EL RESPLANDOR ES BARATO A PROPOSITO. No corre en el bucle del juego: un reloj propio a AMB_HZ
// copia el canvas grande a uno de AMB_W x AMB_H en DOS pasos (achicar 960 -> 32 de un saque con
// suavizado bilineal toma pocas muestras y titila; pasando por uno intermedio promedia de verdad).
// Y no reemplaza la imagen: la MEZCLA con la anterior (AMB_MEZCLA), asi un cambio brusco —un corte
// a negro, un fogonazo— se funde en el borde en vez de parpadear al ritmo del reloj. Con otro fondo
// elegido el reloj no existe.
//
// Sin #ambiente en la pagina (el build web viejo, una herramienta) no hace nada.
import { cv, setAreaJuego } from './ctx.js';

export const FONDOS = ['negro', 'resplandor', 'fichin'];

// (3/12, el autor: "el resplandor quiza genera sobrecarga grafica y no suma"): el desenfoque, la saturacion y el brillo
// ya no son un `filter` de CSS sobre una capa del tamaño de la ventana —eso lo rehace la GPU sobre toda la pantalla—
// sino un `filter` del canvas 2D al copiar, sobre AMB_W x AMB_H pixeles, 15 veces por segundo. La copia final es
// mas grande que antes (128x72 en vez de 32x18) para que estirada al monitor quede lisa sin el blur de CSS.
const AMB_W = 128, AMB_H = 72;    // la copia final, ya desenfocada: la estira el CSS sin filtro
const AMB_FILTRO = { resplandor: 'blur(2.5px) saturate(1.3) brightness(.65)', fichin: 'blur(2px) saturate(1.5) brightness(.95)' };
const AMB_BORDE = 10;             // la copia se dibuja mas grande que el canvas: el desenfoque se apaga afuera, no en el borde
const MID_W = 120, MID_H = 68;    // el paso intermedio de la reduccion
const AMB_HZ = 15;                // copias por segundo
const AMB_MEZCLA = 0.3;           // cuanto pesa cada copia nueva sobre la acumulada
/** LA IMAGEN DEL GABINETE, medida en sus propios pixeles (3/10, leyendo la imagen: el negro del
 *  tubo va de x 366 a 1006 y de y 137 a 529, con las esquinas redondeadas). `ancho` es el del juego
 *  adentro — un poco menos que el tubo, para que las esquinas del juego no muerdan la curva — y
 *  (cx, cy) el centro del tubo. */
// (25/11: la imagen se rehizo al doble, 2752x1535, para monitores grandes; las medidas siguen en las de 1376x768:
//  el CSS la estira a FICHIN.W x FICHIN.H por la escala, asi que vale cualquier tamaño con la misma proporcion)
const FICHIN = { W: 1376, H: 768, ancho: 600, cx: 686, cy: 333 };
/** LOS TRES ACERCAMIENTOS (autor, 3/10): `k` cuanto se acerca la camara sobre lo que ya cubre la
 *  ventana, y `abajo` hasta que fila de la imagen llega el borde de abajo de la pantalla. 1 es el
 *  gabinete entero; 2 corta a la mitad de las manos y el juego crece; 3, un poco mas. El tubo queda
 *  arriba del centro a proposito: abajo estan los mandos, que es lo que dice "esto es un fichin".
 *  …SALVO EN EL 3 (autor, 4/10: "deberia verse centrado, esta cortado arriba"): tan cerca, apoyarlo
 *  abajo dejaba el marco de arriba del tubo pegado al borde de la ventana. `centro` es cuanto manda
 *  el centro del tubo sobre `abajo` para ubicarlo en vertical (0 apoyado abajo, 1 centrado). */
const ZOOM = { 1: { k: 1, abajo: 768, centro: 0 }, 2: { k: 1.25, abajo: 670, centro: 0 }, 3: { k: 1.5, abajo: 615, centro: 1 } };
export const ZOOMS = [1, 2, 3];
/** Desde que aspecto la ventana cuenta como ultra ancha (un 16:9 es 1.78, un 21:9 2.33), y que parte del
 *  alto ocupa ahi el juego con cada acercamiento. */
const ULTRA = 1.9;
const ULTRA_ALTO = { 1: 0.8, 2: 0.87, 3: 0.94 };

/** EL ACERCAMIENTO DE FABRICA DEPENDE DE LA PANTALLA (autor, 4/10): notebook el 3, un monitor de
 *  1920 el 2, uno 4K el 1 — cuanto mas grande el vidrio, mas gabinete entra sin que el juego quede
 *  chico. Se mira el ancho del monitor en px CSS (lo que el sistema llama "resolucion" en una Mac
 *  escalada) y en pixeles fisicos (para reconocer un 4K aunque este escalado al doble):
 *    · menos de 1700 CSS → notebook (una MacBook dice 1512) ............ 3
 *    · 3800 fisicos o mas → 4K, este o no escalado ...................... 1
 *    · el resto → la clase 1920 ......................................... 2
 *  Es solo el de fabrica: lo que el jugador elija en OPCIONES se guarda y manda. */
export function zoomDePantalla() {
  if (typeof screen === 'undefined') return 3;
  const css = screen.width, fis = css * (window.devicePixelRatio || 1);
  if (css < 1700) return 3;
  if (fis >= 3800) return 1;
  return 2;
}
let zoom = 3;
/** Cuanto se sale la luz del juego por cada lado en el FICHIN, en fraccion del juego. */
const LUZ_SALE = 0.22;
/** …salvo ARRIBA, donde casi no sale (autor, 4/10): ahi el tubo tiene encima el marco del monitor, y
 *  la luz que subia lo teñia en una franja ancha por encima del logo, que no se alineaba con nada. */
const LUZ_ARRIBA = 0.03;

let reloj = null, fondo = 'negro', observado = false;

/** LA VISTA DEL ARRANQUE (autor, 3/10): mientras el fichin arranca se ve el GABINETE ENTERO; al
 *  echar la ficha la camara se ACERCA hasta el acercamiento elegido en OPCIONES. `vista` pisa a
 *  ZOOM[zoom] mientras dura; null = manda el de OPCIONES. */
let vista = null, anim = 0;
const ACERCA_T = 1.4;   // segundos del acercamiento: arranca con la ficha y aterriza con la portada
const zoomVigente = () => vista || ZOOM[zoom] || ZOOM[1];
function recalzar() { if (fondo === 'fichin') { setAreaJuego(areaFichin); calzarFichin(); } }

/** El gabinete entero, hasta que se eche la ficha. */
export function fichinEntero() {
  if (anim) cancelAnimationFrame(anim);
  anim = 0; vista = ZOOM[1]; recalzar();
}

/** De la vista entera al acercamiento elegido, con aceleracion y frenado (como una camara, no un
 *  corte). No hace nada si no se estaba en la vista entera o si ya esta andando. */
export function acercarFichin() {
  if (!vista || anim) return;
  const de = vista, a = ZOOM[zoom] || ZOOM[1], t0 = performance.now();
  const paso = now => {
    const u = Math.min(1, (now - t0) / 1000 / ACERCA_T);
    const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    vista = { k: de.k + (a.k - de.k) * e, abajo: de.abajo + (a.abajo - de.abajo) * e,
      centro: (de.centro || 0) + ((a.centro || 0) - (de.centro || 0)) * e };
    recalzar();
    if (u < 1) anim = requestAnimationFrame(paso);
    else { vista = null; anim = 0; recalzar(); }
  };
  anim = requestAnimationFrame(paso);
}

/** Copia el juego al resplandor, mezclando con lo que ya habia. */
function copiar(g, gm, mid, primera) {
  if (document.hidden) return;
  gm.drawImage(cv, 0, 0, MID_W, MID_H);
  g.globalAlpha = primera ? 1 : AMB_MEZCLA;
  g.filter = AMB_FILTRO[fondo] || AMB_FILTRO.resplandor;
  g.drawImage(mid, -AMB_BORDE, -AMB_BORDE * AMB_H / AMB_W, AMB_W + 2 * AMB_BORDE, AMB_H + 2 * AMB_BORDE * AMB_H / AMB_W);
  g.filter = 'none';
}

function prenderResplandor() {
  if (reloj) return;
  const c = document.querySelector('#ambiente canvas');
  if (!c || !cv) return;
  c.width = AMB_W; c.height = AMB_H;
  const g = c.getContext('2d');
  const mid = document.createElement('canvas');
  mid.width = MID_W; mid.height = MID_H;
  const gm = mid.getContext('2d');
  g.imageSmoothingEnabled = true; gm.imageSmoothingEnabled = true;
  copiar(g, gm, mid, true);
  reloj = setInterval(() => copiar(g, gm, mid, false), 1000 / AMB_HZ);
}

function apagarResplandor() {
  if (reloj) { clearInterval(reloj); reloj = null; }
}

/** Cuanto lugar tiene el juego adentro del tubo, con el gabinete entero metido en la ventana. */
/** EL GABINETE MANDA (autor, 3/10: "deberia ocupar el 100% de la pantalla"): la imagen CUBRE la
 *  ventana entera —se recorta lo que sobre por un lado, nunca queda un borde— y el juego se hace
 *  del tamaño del tubo, sea el numero que sea. Es la unica forma en que el juego NO va a escala
 *  entera: adentro del fichin, el que pone la medida es el mueble. Devuelve la escala de la imagen,
 *  su esquina y la caja del juego, todo en px CSS. */
function geoFichin() {
  const iw = window.innerWidth, ih = window.innerHeight, z = zoomVigente();
  let s = Math.max(iw / FICHIN.W, ih / FICHIN.H) * z.k;
  // MONITOR ULTRA ANCHO (25/11, feedback de un amigo en un 21:9: "en monitor grande se ve horrible"; el autor:
  // "hagamos zoom"). Mas ancho que el gabinete, cubrir la ventana lo agranda por el ANCHO: corta el mueble arriba
  // y abajo y el juego queda en la mitad del vidrio. Ahi la camara se acerca hasta que el juego ocupe casi todo
  // el alto (mas con cada acercamiento de OPCIONES) y el tubo va centrado: del gabinete queda el marco.
  const ancho = iw / ih > ULTRA;
  // (proporcional al acercamiento vigente: en el arranque, que va del gabinete entero al de OPCIONES, se acerca igual de suave)
  if (ancho) s = Math.max(s, (ih * ULTRA_ALTO[zoom] * 16 / 9) / FICHIN.ancho * z.k / (ZOOM[zoom] || ZOOM[1]).k);
  const z2 = ancho ? { ...z, centro: 1 } : z;
  // centrada en el tubo a lo ancho; en vertical, entre apoyada en `abajo` y con el tubo al centro
  // segun `centro`; y en ningun caso deja ver fuera de la imagen
  const x0 = Math.min(0, Math.max(iw - FICHIN.W * s, iw / 2 - FICHIN.cx * s));
  const yAbajo = ih - z2.abajo * s, yCentro = ih / 2 - FICHIN.cy * s, c = z2.centro || 0;
  const y0 = Math.min(0, Math.max(ih - FICHIN.H * s, yAbajo + (yCentro - yAbajo) * c));
  const w = FICHIN.ancho * s, h = w * 9 / 16;
  return { s, x0, y0, w, h, x: x0 + FICHIN.cx * s - w / 2, y: y0 + FICHIN.cy * s - h / 2 };
}
function areaFichin() { const g = geoFichin(); return { w: g.w, h: g.h, exacta: true }; }

/** Escala y corre la imagen para que el tubo rodee al juego (se llama en cada cambio de tamaño). */
function calzarFichin() {
  const f = document.getElementById('fichin'), stage = cv && cv.parentElement;
  if (!f || !stage || fondo !== 'fichin') return;
  const g = geoFichin();
  f.style.width = FICHIN.W * g.s + 'px'; f.style.height = FICHIN.H * g.s + 'px';
  f.style.left = g.x0 + 'px'; f.style.top = g.y0 + 'px';
  // el juego, clavado en el tubo (styles.css lo saca del flujo en este modo; el ancho lo pone
  // ajustarEscala con areaFichin, y el alto sale del aspect-ratio)
  stage.style.left = g.x + 'px'; stage.style.top = g.y + 'px';
  const r = { left: g.x, top: g.y, width: g.w, height: g.h };
  // LA LUZ DEL JUEGO (el resplandor en modo ambilight, ver styles.css): sobre el juego y LUZ_SALE
  // de mas por lado, que es hasta donde llega a teñir el marco del monitor
  const a = document.getElementById('ambiente');
  if (a) {
    const mx = r.width * LUZ_SALE, my = r.height * LUZ_SALE, arriba = r.height * LUZ_ARRIBA;
    a.style.left = (r.left - mx) + 'px'; a.style.top = (r.top - arriba) + 'px';
    a.style.width = (r.width + mx * 2) + 'px'; a.style.height = (r.height + arriba + my) + 'px';
  }
}

/** Devuelve el resplandor a la ventana entera y el juego a su lugar (sale del modo FICHIN). */
function soltarLuz() {
  const a = document.getElementById('ambiente');
  if (a) a.style.left = a.style.top = a.style.width = a.style.height = '';
  const stage = cv && cv.parentElement;
  if (stage) stage.style.left = stage.style.top = '';
}

/** El acercamiento del FICHIN (uno de ZOOMS). Lo llama la fila de OPCIONES. */
export function setZoomFichin(n) {
  zoom = ZOOM[n] ? n : 1;
  if (fondo === 'fichin') { setAreaJuego(areaFichin); calzarFichin(); }
}

/** DEL FICHIN AL FONDO `modo`, ACERCANDO (22/10, el autor: "¿y si el cambio lo haces acercando mas la
 *  pantalla y difuminando la maquinita de atras?"). Es un FLIP: se mide donde esta el juego adentro del
 *  tubo, se cambia el fondo de verdad (el juego salta a su lugar final), y con transform se lo devuelve
 *  visualmente al tubo — y de ahi se lo deja crecer hasta su lugar, mientras el gabinete crece con el (el
 *  tubo siempre rodeando al juego), se desenfoca y se desvanece. `alFin` cuando termino. */
export function salirDelFichin(modo, alFin) {
  const f = document.getElementById('fichin'), stage = cv && cv.parentElement;
  if (!f || !stage || fondo !== 'fichin' || modo === 'fichin') { setFondo(modo); if (alFin) alFin(); return; }
  const r0 = stage.getBoundingClientRect(), fr = f.getBoundingClientRect();
  const b = document.body;
  b.classList.add('fichin-saliendo');            // el gabinete sigue a la vista aunque el fondo cambie
  setFondo(modo);
  const r1 = stage.getBoundingClientRect();
  const sc = r1.width / r0.width;
  // el juego, devuelto al tubo (sin transicion todavia)
  stage.style.transformOrigin = '0 0';
  stage.style.transition = 'none';
  stage.style.transform = `translate(${r0.left - r1.left}px, ${r0.top - r1.top}px) scale(${1 / sc})`;
  // el gabinete, quieto donde estaba; el centro del tubo es el punto que no se mueve al escalarlo
  f.style.transition = 'none';
  f.style.transformOrigin = `${r0.left + r0.width / 2 - fr.left}px ${r0.top + r0.height / 2 - fr.top}px`;
  f.style.transform = 'none'; f.style.filter = 'none'; f.style.opacity = '1';
  const T = SALE_T + 's cubic-bezier(.45,0,.2,1)';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    stage.style.transition = 'transform ' + T;
    stage.style.transform = 'none';
    f.style.transition = `transform ${T}, filter ${T}, opacity ${T}`;
    const dx = (r1.left + r1.width / 2) - (r0.left + r0.width / 2), dy = (r1.top + r1.height / 2) - (r0.top + r0.height / 2);
    f.style.transform = `translate(${dx}px, ${dy}px) scale(${sc})`;
    f.style.filter = 'blur(14px)'; f.style.opacity = '0';
    setTimeout(() => {
      b.classList.remove('fichin-saliendo');
      stage.style.transition = stage.style.transform = stage.style.transformOrigin = '';
      f.style.transition = f.style.transform = f.style.transformOrigin = f.style.filter = f.style.opacity = '';
      if (alFin) alFin();
    }, SALE_T * 1000 + 60);
  }));
}
const SALE_T = 1.1;   // segundos de la salida del fichin

/** Pone el fondo `modo` (uno de FONDOS). Lo llaman la fila de OPCIONES y el arranque. */
export function setFondo(modo) {
  if (typeof document === 'undefined' || !document.body) return;
  fondo = FONDOS.includes(modo) ? modo : 'negro';
  for (const m of FONDOS) document.body.classList.toggle('fondo-' + m, m === fondo);
  // el resplandor corre tambien en el FICHIN: ahi es la luz del juego sobre el gabinete
  if (fondo === 'resplandor' || fondo === 'fichin') prenderResplandor(); else apagarResplandor();
  if (fondo !== 'fichin') soltarLuz();
  // el tamaño del juego depende del fondo: adentro del gabinete manda su pantalla, si no la ventana
  setAreaJuego(fondo === 'fichin' ? areaFichin : null);
  if (fondo === 'fichin') {
    if (!observado && window.ResizeObserver && cv && cv.parentElement) {
      observado = true;
      window.addEventListener('resize', calzarFichin);
    }
    calzarFichin();
  }
}

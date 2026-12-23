// EL FICHIN DEL ARRANQUE (22/12, el autor: "el fichin me gustaba cuando aparecia al inicio, pero al presionar enter ahi debe hacer zoom
// directo a la pantalla, no pasar por un freno y luego avanzar"). El gabinete entero con el arranque corriendo adentro del tubo; con la
// tecla, UN SOLO acercamiento hasta el juego a pantalla completa. Solo al arrancar: adentro del gabinete no se juega (se saco el 22/12).
//
// EL JUEGO NO CAMBIA DE TAMAÑO NUNCA. La caja (.stage) esta desde el primer cuadro donde y como va a quedar, y se la ACHICA A LA VISTA
// hasta el tubo con `scale` y `translate`. El acercamiento es una sola transformacion para los dos —gabinete y juego, la misma escala en
// cada instante, el tubo siempre rodeando al juego— y la mueve el compositor: un cuadro pesado del juego no la frena. Son las propiedades
// sueltas y no `transform` porque esa la usa el tubo al prenderse (.tubo-prende en styles.css), y asi se suman.
import { cv, ajustarEscala } from './ctx.js';

/** La imagen (assets/ui/gabinete.png, pixel art de 880x520 que hace tools/blender/gabinete) y el lienzo donde se pinta, mas ancho para la
 *  pantalla ultra ancha: lo que falta a los costados es el mismo azul casi negro de su borde. En pixeles del dibujo; `ancho` es el del
 *  tubo —320, 16:9 justo, la mitad del 640x360 que se ve— y (cx, cy) su centro. */
const F = { W: 1400, H: 520, imgX: 260, ancho: 320, cx: 700, cy: 236, medio: 260 };
const NOCHE = '#050f19';
const PASOS = 48;          // cuadros clave del acercamiento
const ENSAYO_N = 24;       // cuadros del ensayo
const ENSAYO_MAX = 8;      // …y su tope en segundos desde que la imagen cargo, por si una maquina no da mas
const SE_VA = 0.6;         // desde que parte del acercamiento el mueble se desvanece (lo que no tapa el juego si la pantalla no es 16:9)
let caja = null, img = null, lista = false, borde = null, anims = [], zoom = null, ojo = null;
const stage = () => cv && cv.parentElement;

/** El gabinete entero, pintado UNA vez en su lienzo. Un lienzo y no la imagen con cosas de CSS encima: eso el navegador lo vuelve a
 *  dibujar al crecer, dos veces en pleno acercamiento (medido). */
function pintar() {
  const c = caja.firstChild.getContext('2d');
  c.fillStyle = NOCHE; c.fillRect(0, 0, F.W, F.H); c.drawImage(img, F.imgX, 0);
}

/** Donde va el gabinete en esta ventana y el juego adentro del tubo, en px CSS. Cada pixel del dibujo ocupa `n` pixeles ENTEROS de la
 *  pantalla (x3 en 1080p, x4 en 2K, x6 en 4K), asi nunca se deforma: lo que sobra o falta es mas o menos mueble alrededor. */
function geo() {
  const iw = window.innerWidth, ih = window.innerHeight, d = window.devicePixelRatio || 1;
  // a lo sumo recorta un poco los bordes; y nunca tan chico que el mueble no llegue de arriba a abajo
  const n = Math.max(1, Math.ceil(Math.min(iw * d / 640, ih * d / 360) - 0.7), Math.ceil(ih * d / F.H)), s = n / d, px = v => Math.round(v * d) / d;
  const x = px(iw / 2 - F.cx * s), y = px(ih / 2 - F.medio * s);
  return { s, x, y, cx: x + F.cx * s, cy: y + F.cy * s, w: F.ancho * s };
}

/** Pone el gabinete y achica el juego a la vista hasta el tubo; si el acercamiento ya empezo, lo rehace con las medidas nuevas en el mismo
 *  instante en el que iba (una ventana que cambia de tamaño en el medio). */
function colocar() {
  const st = stage();
  if (!caja || !st) return;
  anims.forEach(a => a.cancel()); anims = [];
  st.style.translate = 'none';   // (el centro no depende de la escala: crece desde el)
  const g = geo(), r = st.getBoundingClientRect(), w1 = parseFloat(getComputedStyle(st).width) || r.width;
  const K = w1 / g.w, dx = r.left + r.width / 2 - g.cx, dy = r.top + r.height / 2 - g.cy;
  Object.assign(caja.style, { left: g.x + 'px', top: g.y + 'px', width: F.W * g.s + 'px', height: F.H * g.s + 'px', transformOrigin: F.cx * g.s + 'px ' + F.cy * g.s + 'px' });
  st.style.translate = -dx + 'px ' + -dy + 'px'; st.style.scale = String(1 / K);
  // en el tubo las letras del arranque pueden quedar mas chicas que su lienzo: ahi se achican suavizando, no salteando pixeles
  const dpr = window.devicePixelRatio || 1, bios = document.getElementById('bios');
  if (bios) bios.style.imageRendering = g.w * dpr < bios.width ? 'auto' : '';
  // …y el juego hace todo el camino con UN suavizado: el de su tamaño final, o suave si ahi va 1 a 1 (que da lo mismo)
  ajustarEscala();
  cv.style.imageRendering = w1 * dpr > cv.width * 1.05 ? '' : 'auto';
  if (!zoom) return;
  const mueble = [], juego = [];
  for (let i = 0; i <= PASOS; i++) {
    // la escala crece PAREJA PARA EL OJO (de a proporciones, no de a pixeles) y el corrimiento va atado a ella: el centro va derecho
    const e = (1 - Math.cos(Math.PI * i / PASOS)) / 2, s = Math.pow(K, e), q = Math.abs(K - 1) < 0.01 ? e : (s - 1) / (K - 1);
    mueble.push({ scale: String(s), translate: dx * q + 'px ' + dy * q + 'px' });
    juego.push({ scale: String(s / K), translate: -dx * (1 - q) + 'px ' + -dy * (1 - q) + 'px' });
  }
  const op = { duration: zoom.T * 1000, fill: 'both', easing: 'linear' }, seVa = [{ opacity: 1 }, { opacity: 1, offset: SE_VA }, { opacity: 0 }];
  anims = [caja.animate(mueble, op), st.animate(juego, op), caja.animate(seVa, op), borde.animate([{ opacity: 1 }, { opacity: 0 }], op)];
  anims.forEach(a => { if (zoom.ensayo) a.pause(); else a.startTime = zoom.t0; });
}

/** El gabinete entero, con el juego en el tubo. Sin la imagen no hay gabinete: el arranque se ve a pantalla completa. */
export function montarFichin() {
  const st = stage();
  if (caja || !st || !st.animate) return;
  caja = document.createElement('div'); caja.id = 'fichin'; caja.setAttribute('aria-hidden', 'true');
  const lienzo = document.createElement('canvas'); img = new Image();
  lienzo.width = F.W; lienzo.height = F.H; caja.appendChild(lienzo);
  img.onload = () => { if (caja) { pintar(); lista = true; } };
  img.onerror = quitarFichin; img.src = '../assets/ui/gabinete.png';
  borde = document.createElement('div'); borde.id = 'fichin-borde';
  st.appendChild(borde); document.body.appendChild(caja);
  document.body.classList.add('con-fichin');
  window.addEventListener('resize', colocar);
  // la caja del juego toma su tamaño final un rato despues (la pagina termina de maquetar, entra la pantalla completa): se la sigue. Sin esto
  // quedaba corrida adentro del tubo y el acercamiento empezaba con un salto
  if (window.ResizeObserver) { ojo = new ResizeObserver(colocar); ojo.observe(st); }
  colocar();
}

/** EL ENSAYO (22/12). La primera vez que se abre el juego la placa compila cada dibujo nuevo cuando aparece, y el acercamiento trae varios
 *  (el mueble que sale de cuadro, las letras que se funden): la imagen se paraba 0,3 s en el medio, justo el freno que se queria sacar. Asi
 *  que se corre entero una vez ANTES, en ENSAYO_N cuadros, detras del telon negro —casi opaco: si lo fuera del todo, la placa ni dibuja lo
 *  de atras (.fichin-ensayo en styles.css)— y todo queda compilado. `T` como en acercarFichin; `funde` = desde y hasta cuando se funden las
 *  letras a la portada, en segundos. Despues, `listo`. */
export function ensayarFichin(T, funde, listo) {
  if (!caja) { listo(); return; }
  const b = document.body, bios = document.getElementById('bios'), amb = document.getElementById('ambiente');
  b.classList.add('fichin-ensayo');
  zoom = { T, ensayo: true }; colocar();
  let i = 0, tope = performance.now() + ENSAYO_MAX * 1000;   // (y lo mismo, a lo sumo, para que la imagen cargue)
  const paso = () => {
    if (!caja || i > ENSAYO_N + 2 || performance.now() > tope) {
      b.classList.remove('fichin-ensayo', 'arranque-sale');
      for (const e of [bios, amb]) if (e) e.style.opacity = e.style.transition = e.style.display = '';
      if (caja) { caja.style.visibility = ''; zoom = null; colocar(); }
      listo(); return;
    }
    if (!lista) { requestAnimationFrame(paso); return; }   // (sin la imagen no hay nada que ensayar; si falla, quitarFichin)
    if (!i) tope = performance.now() + ENSAYO_MAX * 1000;
    const t = Math.min(1, i / ENSAYO_N) * T, u = Math.max(0, Math.min(1, (t - funde[0]) / (funde[1] - funde[0])));
    anims.forEach(a => { a.currentTime = t * 1000; });
    for (const [e, o] of [[bios, 1 - u], [amb, Math.max(0, i - ENSAYO_N) / 3]]) if (e) { e.style.transition = 'none'; e.style.opacity = String(o); }
    b.classList.toggle('arranque-sale', t >= funde[0]);
    if (i > ENSAYO_N) { if (bios) bios.style.display = 'none'; caja.style.visibility = 'hidden'; cv.style.imageRendering = ''; }   // (y como queda al final, sin el gabinete)
    i++; requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/** El acercamiento, de una y en `T` segundos: del gabinete entero al juego en su lugar. */
export function acercarFichin(T) {
  if (!caja || zoom) return;
  zoom = { T, t0: document.timeline.currentTime };
  colocar();
}

/** El juego ya esta en su lugar: se va el gabinete, y con el su imagen de la memoria. */
export function quitarFichin() {
  const st = stage();
  if (!caja) return;
  if (ojo) ojo.disconnect(); ojo = null; window.removeEventListener('resize', colocar);
  anims.forEach(a => a.cancel()); anims = [];
  st.style.translate = st.style.scale = '';
  const bios = document.getElementById('bios'); if (bios) bios.style.imageRendering = '';
  caja.firstChild.width = caja.firstChild.height = 0;
  caja.remove(); borde.remove(); caja = borde = zoom = img = null; lista = false;
  document.body.classList.remove('con-fichin');
  ajustarEscala();
}

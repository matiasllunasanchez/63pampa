// LA CINEMATICA DEL EXOCET (5/12/2026, el autor: "al lanzamiento del misil me gustaria armar una cinematica del misil
// modelado en blender pasando en rasante en el agua…"). Un clip de video cerrado (assets/world/cine/exocet.webm, 7 s,
// 480x270) que hornea tools/blender/cine_exocet.py: la persecucion del Super Etendard, el lanzamiento de costado y la
// camara del avion siguiendo al misil, que dobla a la derecha y se va derecho al ras del agua.
//
// `cineExocet(onEnd)` lo pasa ENCIMA del lienzo del juego, del mismo tamaño y con los pixeles gordos, y llama a `onEnd`
// cuando termina o cuando se saltea (ESC, ENTER, ESPACIO, un clic o un boton del mando). NO PAUSA EL JUEGO: quien lo
// llama tiene que tener el mundo quieto mientras dura (`cineExocetActivo()`). Las teclas que lo saltean no llegan al
// juego. Si el video no carga, `onEnd` sale enseguida: el lanzamiento nunca queda colgado.
// Lo usa el control del Exocet de + GENERAL (window.cineExocet, con typeof: sin el, un fundido corto).
const SRC = '../assets/world/cine/exocet.webm';
// EL MOTOR DEL MISIL (5/12, el autor: "que suene el motor del misil al lanzarlo"): la muestra del lanzamiento del Exocet
// (data/sfx.js exocetSale, 4,5 s) desde que prende el motor en el clip (tools/blender/cine_exocet.py T_SUELTA + CAIDA),
// atada al reloj del video; al terminar o saltearlo se apaga con un fundido corto. El sonido lo pone game.js
// (`cineExocetSonido`): render/ no habla con systems/audio.js (npm run lint:layers)
const T_MOTOR = 2.9;
let sonido = { motor: () => { }, callar: () => { } };
export function cineExocetSonido(s) { sonido = s; }
const SALTEAN = new Set(['Escape', 'Enter', 'Space']);
let activo = null;

export const cineExocetActivo = () => !!activo;

export function cineExocet(onEnd) {
  if (activo) return;
  const lienzo = document.getElementById('g');
  const v = document.createElement('video');
  v.src = SRC; v.muted = true; v.playsInline = true; v.preload = 'auto';
  Object.assign(v.style, { position: 'fixed', zIndex: 50, background: '#000', imageRendering: 'pixelated', objectFit: 'fill' });
  const encuadrar = () => {
    const r = lienzo ? lienzo.getBoundingClientRect() : { left: 0, top: 0, width: innerWidth, height: innerHeight };
    Object.assign(v.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  };
  encuadrar();
  let pad = null;
  const fin = () => {
    if (!activo) return;
    activo = null;
    removeEventListener('keydown', tecla, true); removeEventListener('keyup', tragar, true);
    removeEventListener('resize', encuadrar); v.removeEventListener('click', fin);
    cancelAnimationFrame(pad); v.pause(); v.remove();
    if (sono) sonido.callar();
    if (onEnd) onEnd();
  };
  const tecla = e => { e.stopPropagation(); e.preventDefault(); if (SALTEAN.has(e.code)) fin(); };
  const tragar = e => { e.stopPropagation(); };
  // el mando: cualquier boton apretado que no lo estuviera al empezar
  const antes = new Set();
  let sono = false;
  const mirarPad = primero => {
    if (!sono && v.currentTime >= T_MOTOR) { sono = true; sonido.motor(); }
    for (const g of (navigator.getGamepads ? navigator.getGamepads() : [])) {
      if (!g) continue;
      g.buttons.forEach((b, i) => { const k = g.index + ':' + i; if (b.pressed && !antes.has(k) && !primero) return fin(); if (b.pressed) antes.add(k); else antes.delete(k); });
    }
    if (activo) pad = requestAnimationFrame(() => mirarPad(false));
  };
  activo = v;
  addEventListener('keydown', tecla, true); addEventListener('keyup', tragar, true);
  addEventListener('resize', encuadrar); v.addEventListener('click', fin);
  v.addEventListener('ended', fin); v.addEventListener('error', fin);
  document.body.appendChild(v);
  mirarPad(true);
  const p = v.play(); if (p && p.catch) p.catch(fin);
}

if (typeof window !== 'undefined') { window.cineExocet = cineExocet; window.cineExocetActivo = cineExocetActivo; }

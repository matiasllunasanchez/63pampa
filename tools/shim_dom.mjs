// UN NAVEGADOR DE CARTON para Node (5/12/2026): lo minimo para que los sistemas del juego (systems/flight.js,
// collision.js, core/fx.js…) se puedan IMPORTAR y correr en los tests de regresion (tools/regresion.mjs) sin Electron.
// Todo lo que dibuja o suena cae en un objeto que acepta cualquier llamada y no hace nada: lo que se prueba es la
// logica del juego (la fisica, las reglas), no el dibujo. Se importa ANTES que cualquier modulo de src/.
const nada = () => mudo;
const mudo = new Proxy(function () {}, {
  get: (t, k) => (k === Symbol.toPrimitive ? () => 0 : k === 'then' ? undefined : k === 'length' ? 0 : mudo),
  set: () => true, apply: () => mudo, construct: () => mudo,
});
// (17/12) EL LIENZO QUE MIDE, solo si lo pide quien importa (`globalThis.__shimMide = true`, tools/hud_matriz.mjs): guarda
// lo que se le asigna (la letra, sobre todo) y `measureText` da un ancho aproximado —0,62 del cuerpo por letra— en vez de 0,
// para que las cajas con texto (lenguetas, placas) tengan su ancho. La regresion sigue con el mudo de siempre.
function contextoQueMide() {
  const guardado = {};
  const medir = t => { const m = /(\d+(?:\.\d+)?)px/.exec(guardado.font || ''); const px = m ? +m[1] : 10; return { width: String(t).length * px * 0.62, actualBoundingBoxAscent: px * 0.8, actualBoundingBoxDescent: px * 0.2 }; };
  return new Proxy({}, {
    get: (o, k) => (k === 'measureText' ? medir : k === 'then' ? undefined : k in guardado ? guardado[k] : mudo),
    set: (o, k, v) => { guardado[k] = v; return true; },
  });
}
// (19/12: render/delante.js —lo que tapa las luces de noche— llama al drawImage original por el prototipo de la clase)
globalThis.CanvasRenderingContext2D ||= class { drawImage() {} };
// (21/12) LA MATRIZ DE LOS PATRONES (el grano del papel, las nubes altas, UNA SOLA IMAGEN): sin ella el cuadro se cortaba con un
// ReferenceError antes de dibujar el tablero. La cuenta 2D de verdad: [a b c d e f], translate y scale por la derecha.
globalThis.DOMMatrix ||= class DOMMatrix {
  constructor(m = [1, 0, 0, 1, 0, 0]) { [this.a, this.b, this.c, this.d, this.e, this.f] = m; }
  translate(x = 0, y = 0) { return new DOMMatrix([this.a, this.b, this.c, this.d, this.a * x + this.c * y + this.e, this.b * x + this.d * y + this.f]); }
  scale(x = 1, y = x) { return new DOMMatrix([this.a * x, this.b * x, this.c * y, this.d * y, this.e, this.f]); }
};
const lienzo = () => ({ width: 480, height: 270, style: {}, getContext: () => (globalThis.__shimMide ? contextoQueMide() : mudo), addEventListener() {}, removeEventListener() {},
  getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 270 }), toDataURL: () => '', classList: { add() {}, remove() {}, toggle() {}, contains: () => false } });
const elemento = () => Object.assign(lienzo(), { appendChild() {}, setAttribute() {}, querySelector: () => null, play: () => Promise.resolve(), pause() {}, load() {} });
const g = globalThis;
g.window = g;
g.document = { createElement: elemento, getElementById: elemento, querySelector: () => null, querySelectorAll: () => [],
  addEventListener() {}, removeEventListener() {}, body: elemento(), documentElement: elemento(), fonts: { load: () => Promise.resolve(), ready: Promise.resolve() }, hidden: false };
g.Image = class { constructor() { this.complete = false; this.naturalWidth = 0; } set src(v) { this._src = v; } get src() { return this._src; } addEventListener() {} decode() { return Promise.resolve(); } };
g.Audio = class { constructor(s) { this.src = s || ''; this.currentTime = 0; this.volume = 1; this.paused = true; } play() { return Promise.resolve(); } pause() {} load() {} addEventListener() {} };
g.AudioContext = g.webkitAudioContext = function () { return mudo; };
g.localStorage = { _: {}, getItem(k) { return this._[k] ?? null; }, setItem(k, v) { this._[k] = String(v); }, removeItem(k) { delete this._[k]; } };
if (!g.navigator || !g.navigator.getGamepads) { try { Object.defineProperty(g, 'navigator', { value: { getGamepads: () => [], userAgent: 'node', vibrate() {} }, configurable: true }); } catch (e) { } }
// EL RELOJ: requestAnimationFrame no corre solo — el test avanza los cuadros a mano (`cuadros(n)`), con su tiempo
let reloj = 0, pendientes = [];
g.requestAnimationFrame = cb => { pendientes.push(cb); return pendientes.length; }; g.cancelAnimationFrame = () => {};
g.performance = g.performance || {}; const ahoraReal = performance.now.bind(performance);
Object.defineProperty(g.performance, 'now', { value: () => reloj, configurable: true, writable: true });
/** Avanza `n` cuadros de `dt` segundos (1/60 por defecto): corre lo que el juego pidio con requestAnimationFrame. */
export function cuadros(n, dt = 1 / 60) {
  for (let i = 0; i < n; i++) { reloj += dt * 1000; const cbs = pendientes; pendientes = []; for (const cb of cbs) cb(reloj); }
}
export const relojMs = () => reloj; void ahoraReal;
g.matchMedia = () => ({ matches: false, addEventListener() {} });
// LOS OYENTES de window/document se guardan para que el test pueda tocar teclas (`tecla('keydown', 'KeyQ')`)
const oyentes = {};
const escuchar = (t, f) => { (oyentes[t] = oyentes[t] || []).push(f); };
const olvidar = (t, f) => { oyentes[t] = (oyentes[t] || []).filter(x => x !== f); };
g.addEventListener = escuchar; g.removeEventListener = olvidar;
g.document.addEventListener = escuchar; g.document.removeEventListener = olvidar;
/** Dispara un evento de teclado (`keydown`/`keyup`) con su `code` a todos los oyentes del juego. */
export function tecla(tipo, code, extra = {}) {
  const e = { type: tipo, code, key: extra.key || code.replace(/^Key/, '').toLowerCase(), repeat: false,
    shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, getModifierState: () => false,
    preventDefault() {}, stopPropagation() {}, stopImmediatePropagation() {}, ...extra };
  for (const f of [...(oyentes[tipo] || [])]) f(e);
}
g.OffscreenCanvas = class { constructor(w, h) { Object.assign(this, lienzo(), { width: w, height: h }); } };
g.HTMLCanvasElement = class {}; g.Path2D = class { moveTo() {} lineTo() {} closePath() {} arc() {} rect() {} };
g.FontFace = class { load() { return Promise.resolve(this); } };
g.devicePixelRatio = 1;
g.location = { search: '', hash: '', href: 'file:///rasante/src/index.html', pathname: '/rasante/src/index.html', protocol: 'file:' };
g.setTimeout = g.setTimeout; g.screen = { width: 1920, height: 1080 };
g.getComputedStyle = () => mudo;
export const SHIM = true;

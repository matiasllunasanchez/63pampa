// EL MEDIDOR DE RENDIMIENTO (21/12, el autor via DEMO: "acaba de probar un amigo en windows y al entrar en rasante
// se lagea todo"; docs/sistemas/RENDIMIENTO_21-12.md). Dos cosas, y ninguna toca el dibujo del juego:
//   · EL INFORME: en la app, cada 20 s y al cerrar, se escribe <userData>/rendimiento.txt con los ms por cuadro de
//     cada modo (p50 / p95 / p99 del intervalo entre cuadros y del trabajo del cuadro). La placa de video, el
//     refresco del monitor y la version los agrega electron/main.js. Es lo que el jugador nos manda.
//   · LOS PEORES TIRONES (23/12, el autor: "Sí, sumalo"): los 20 peores de la sesion, separados 1 s, con la hora, donde estaba y que paso
//     justo antes (core/marcas.js); y cuantos cuadros pasaron de 20, 33 y 50 ms en TODA la sesion — los p50/p95/p99 son del ultimo minuto.
//   · EL CONTADOR DE FPS (OPCIONES -> FPS, apagado de fabrica): un rotulo del HTML arriba a la izquierda, AFUERA del
//     canvas — no cambia ni un pixel del juego, y no se graba en las capturas del canvas.
import { SC } from './ctx.js';
import { limiteFps } from '../core/limite_fps.js';
import { marca, marcasDe } from '../core/marcas.js';

const MAX = 3600;   // cuadros que se recuerdan por modo (un minuto a 60 fps): los ultimos, no todos
const modos = new Map();   // clave -> { iv: Float32Array, tr: Float32Array, n, i, total }
let ultimo = 0, rotulo = null, verFps = false, ultRotulo = 0, ultInforme = 0;
const recientes = [];   // los intervalos del ultimo medio segundo, para el contador

function modo(k) {
  let m = modos.get(k);
  if (!m) { m = { iv: new Float32Array(MAX), tr: new Float32Array(MAX), n: 0, i: 0, total: 0, m20: 0, m33: 0, m50: 0 }; modos.set(k, m); }
  return m;
}

// AL PRENDERSE EL PODER RASANTE (21/12, el autor via DEMO: "mi amigo lo tuvo en windows y generalmente cuando empieza el
// poder rasante, en el tutorial"): los primeros cuadros de cada vez que se prende, tal cual, para ver si queda un tiron.
const PODER_CUADROS = 120, PODER_VECES = 6;
const poderes = [];   // [{ modo, iv: [], tr: [] }], las ultimas PODER_VECES
let poderAntes = false, poderAhora = null;

// LOS PEORES TIRONES: 20 lugares fijos que se pisan (nada nuevo en cada cuadro). Dos a menos de SEPARA ms son el mismo: queda el peor
const PEORES = 20, SEPARA = 1000, LARGO = 5000;
const peores = Array.from({ length: PEORES }, () => ({ iv: 0, tr: 0, t: 0, hora: 0, modo: '', donde: '', antes: '', tapada: false }));
let ultPeor = null, tapadaHasta = 0;
function anotaPeor(now, iv, trabajo, clave, donde) {
  let p = ultPeor && now - ultPeor.t < SEPARA ? ultPeor : null;
  if (p) { if (iv <= p.iv) return; }
  else { p = peores[0]; for (let k = 1; k < PEORES; k++) if (peores[k].iv < p.iv) p = peores[k]; if (iv <= p.iv) return; }
  p.iv = iv; p.tr = trabajo; p.t = now; p.hora = Date.now(); p.modo = clave; p.donde = donde ? donde() : ''; p.antes = marcasDe(now + trabajo, now - iv); ultPeor = p;
}
/** Un cuadro: `now` del requestAnimationFrame, `trabajo` = ms que tardo el cuadro, `clave` = el modo en el que esta,
 *  `poder` = si el poder RASANTE esta prendido, `donde` = arma el texto de mision, avion y minuto (solo se llama si hubo un tiron). */
export function cuadro(now, trabajo, clave, poder = false, donde = null) {
  const iv = ultimo ? now - ultimo : 0;
  ultimo = now;
  if (poder && !poderAntes) {
    marca('RASANTE se prende');
    poderAhora = { modo: clave, iv: [], tr: [] };
    poderes.push(poderAhora); if (poderes.length > PODER_VECES) poderes.shift();
  }
  poderAntes = poder;
  if (poderAhora && iv > 0 && iv < 5000) {
    poderAhora.iv.push(iv); poderAhora.tr.push(trabajo);
    if (poderAhora.iv.length >= PODER_CUADROS) poderAhora = null;
  }
  // (la ventana tapada o minimizada no cuenta: el navegador frena los cuadros a proposito)
  const tapada = now < tapadaHasta || (typeof document !== 'undefined' && document.hidden);
  if (!tapada && iv > (limiteFps.activo() ? Math.max(25, 1500 / limiteFps.fps()) : 25) && iv < LARGO) anotaPeor(now, iv, trabajo, clave, donde);
  // un salto de mas de 1 s es una pausa (la ventana minimizada, una carga): no es un cuadro lento
  if (iv > 0 && iv < 1000) {
    const m = modo(clave);
    m.iv[m.i] = iv; m.tr[m.i] = trabajo; m.i = (m.i + 1) % MAX; if (m.n < MAX) m.n++; m.total++;
    if (!tapada && iv > 20) { m.m20++; if (iv > 33.5) { m.m33++; if (iv > 50.5) m.m50++; } }   // (33,5: un cuadro perdido a 60 Hz son 33,3 a 33,4)
    if (verFps) recientes.push(iv);
  }
  if (verFps && now - ultRotulo > 500) { pintarRotulo(); ultRotulo = now; }
  if (now - ultInforme > 20000) { ultInforme = now; marca('escribe este informe'); guardar(); }
}

const orden = (a, n) => a.slice(0, n).sort(), pct = (s, k) => s[Math.min(s.length - 1, Math.floor((s.length - 1) * k))];   // (se ordena una vez por modo)
const media = (a, n) => { let s = 0; for (let k = 0; k < n; k++) s += a[k]; return s / n; };   // (con 60 en un monitor de 144 los pasos son desparejos: la mediana diria 72 o 48)
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);

/** El texto del informe (sin lo de la placa, que lo pone electron/main.js). */
export function informe() {
  const L = [];
  L.push('PANTALLA: devicePixelRatio ' + (window.devicePixelRatio || 1) + ' · ventana ' + window.innerWidth + 'x' + window.innerHeight +
    ' · pantalla ' + screen.width + 'x' + screen.height);
  const cv = document.getElementById('g');
  let nit = '?'; try { nit = JSON.parse(localStorage.getItem('rasante_nitidez')) || 'alta'; } catch (e) { nit = 'alta'; }
  L.push('NITIDEZ: ' + String(nit).toUpperCase() + ' (guardada; vale al reiniciar) · buffer x' + SC + (/[?&]sc=/.test(location.search) ? ' (forzado por ?sc)' : ''));
  L.push('LIMITE DE FPS: ' + ({ no: 'SIN LIMITE', 60: '60', mitad: 'LA MITAD DEL MONITOR' })[limiteFps.modo()] +
    (limiteFps.modo() === 'no' ? '' : limiteFps.activo() ? ' (a ' + f1(limiteFps.fps()) + ')' : ' (no limita en este monitor)') + ' · refresco ' + (f1(limiteFps.hz()) + ' Hz'));
  const mem = performance.memory;
  if (mem) L.push('MEMORIA JS de la pagina: ' + Math.round(mem.usedJSHeapSize / 1048576) + ' MB usados de ' + Math.round(mem.jsHeapSizeLimit / 1048576) + ' MB');
  if (cv) L.push('CANVAS: ' + cv.width + 'x' + cv.height + ' · se ve a ' + Math.round(cv.getBoundingClientRect().width) + 'x' + Math.round(cv.getBoundingClientRect().height) + ' (px CSS)');
  L.push('');
  L.push('FPS, INTERVALO y TRABAJO: el ultimo minuto de cada modo. CUADROS y MAS DE: toda la sesion.');
  L.push('MODO                  CUADROS   FPS   INTERVALO ms p50 / p95 / p99   TRABAJO ms p50 / p95 / p99   MAS DE 20 / 33 / 50 ms');
  for (const [k, m] of modos) {
    if (m.n < 30) continue;
    const iv = orden(m.iv, m.n), tr = orden(m.tr, m.n), p50 = pct(iv, 0.5), p95 = pct(iv, 0.95), p99 = pct(iv, 0.99);
    L.push(k.padEnd(20) + String(m.total).padStart(9) + String(Math.round(1000 / media(m.iv, m.n))).padStart(6) + '   ' +
      (f1(p50) + ' / ' + f1(p95) + ' / ' + f1(p99)).padEnd(31) + (f1(pct(tr, 0.5)) + ' / ' + f1(pct(tr, 0.95)) + ' / ' + f1(pct(tr, 0.99))).padEnd(29) + m.m20 + ' / ' + m.m33 + ' / ' + m.m50);
  }
  const P = peores.filter(p => p.iv > 0).sort((a, b) => b.iv - a.iv);
  L.push(''); L.push('LOS PEORES TIRONES DE LA SESION (hasta ' + PEORES + ', separados 1 s; hora del equipo)');
  if (!P.length) L.push('   ninguno');
  P.forEach((p, i) => L.push('#' + (i + 1) + ' ' + new Date(p.hora).toTimeString().slice(0, 8) + ' · ' + f1(p.iv) + ' ms entre cuadros, ' + f1(p.tr) + ' de trabajo · ' + p.modo +
    (p.donde ? ' · ' + p.donde : '') + ' · ' + (p.antes || 'sin nada anotado antes') + (p.iv >= 1000 ? ' · (puede ser una carga)' : '')));
  if (poderes.length) {
    L.push('');
    L.push('PODER RASANTE AL PRENDERSE (los primeros ' + PODER_CUADROS + ' cuadros de cada vez; ms entre cuadros)');
    poderes.forEach((p, i) => {
      if (!p.iv.length) return;
      const peor = Math.max(...p.iv), lentos = p.iv.filter(v => v > 50).length;
      L.push('#' + (i + 1) + ' ' + p.modo + ' · peor ' + f1(peor) + ' · cuadros de mas de 50 ms: ' + lentos + ' · trabajo peor ' + f1(Math.max(...p.tr)));
      L.push('   primeros 30: ' + p.iv.slice(0, 30).map(v => Math.round(v)).join(' '));
    });
  }
  return L.join('\n');
}

/** Lo escribe en <userData>/rendimiento.txt (solo en la app; en la web no hay donde). */
export function guardar() {
  const rv = typeof window !== 'undefined' && window.rasanteVentana;
  if (!rv || !rv.rendimiento) return;
  try { rv.rendimiento(informe()); } catch (e) { /* el informe nunca frena el juego */ }
}

export function setVerFps(v) {
  verFps = !!v; recientes.length = 0;
  if (!rotulo && verFps && typeof document !== 'undefined') {
    rotulo = document.createElement('div');
    rotulo.id = 'medidor-fps';
    rotulo.style.cssText = 'position:fixed;left:6px;top:6px;z-index:99999;pointer-events:none;font:11px monospace;color:#9fe89f;' +
      'background:rgba(0,0,0,0.62);padding:2px 6px;border-radius:3px;white-space:pre';
    document.body.appendChild(rotulo);
  }
  if (rotulo) rotulo.style.display = verFps ? 'block' : 'none';
}

function pintarRotulo() {
  if (!rotulo || !recientes.length) return;
  const s = recientes.slice().sort((x, y) => x - y), med = media(s, s.length), peor = s[s.length - 1];
  rotulo.textContent = 'FPS ' + Math.round(1000 / med) + ' · ' + f1(med) + ' ms · peor ' + f1(peor) + ' ms';
  recientes.length = 0;
}

if (typeof window !== 'undefined') {
  if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('visibilitychange', () => { tapadaHasta = performance.now() + 1500; });
  window.addEventListener('beforeunload', guardar);
  window.__rendimiento = informe;   // SONDA: el informe, desde la consola o las herramientas
}

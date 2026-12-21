// EL MEDIDOR DE RENDIMIENTO (21/12, el autor via DEMO: "acaba de probar un amigo en windows y al entrar en rasante
// se lagea todo"; docs/sistemas/RENDIMIENTO_21-12.md). Dos cosas, y ninguna toca el dibujo del juego:
//   · EL INFORME: en la app, cada 20 s y al cerrar, se escribe <userData>/rendimiento.txt con los ms por cuadro de
//     cada modo (p50 / p95 / p99 del intervalo entre cuadros y del trabajo del cuadro). La placa de video, el
//     refresco del monitor y la version los agrega electron/main.js. Es lo que el jugador nos manda.
//   · EL CONTADOR DE FPS (OPCIONES -> FPS, apagado de fabrica): un rotulo del HTML arriba a la izquierda, AFUERA del
//     canvas — no cambia ni un pixel del juego, y no se graba en las capturas del canvas.
const MAX = 3600;   // cuadros que se recuerdan por modo (un minuto a 60 fps): los ultimos, no todos
const modos = new Map();   // clave -> { iv: Float32Array, tr: Float32Array, n, i, total }
let ultimo = 0, rotulo = null, verFps = false, ultRotulo = 0, ultInforme = 0;
const recientes = [];   // los intervalos del ultimo medio segundo, para el contador

function modo(k) {
  let m = modos.get(k);
  if (!m) { m = { iv: new Float32Array(MAX), tr: new Float32Array(MAX), n: 0, i: 0, total: 0 }; modos.set(k, m); }
  return m;
}

/** Un cuadro: `now` del requestAnimationFrame, `trabajo` = ms que tardo el cuadro, `clave` = el modo en el que esta. */
export function cuadro(now, trabajo, clave) {
  const iv = ultimo ? now - ultimo : 0;
  ultimo = now;
  // un salto de mas de 1 s es una pausa (la ventana minimizada, una carga): no es un cuadro lento
  if (iv > 0 && iv < 1000) {
    const m = modo(clave);
    m.iv[m.i] = iv; m.tr[m.i] = trabajo; m.i = (m.i + 1) % MAX; if (m.n < MAX) m.n++; m.total++;
    if (verFps) recientes.push(iv);
  }
  if (verFps && now - ultRotulo > 500) { pintarRotulo(); ultRotulo = now; }
  if (now - ultInforme > 20000) { ultInforme = now; guardar(); }
}

const pct = (a, n, k) => { const s = Array.from(a.subarray(0, n)).sort((x, y) => x - y); return s[Math.min(n - 1, Math.floor((n - 1) * k))]; };
const f1 = v => (Math.round(v * 10) / 10).toFixed(1);

/** El texto del informe (sin lo de la placa, que lo pone electron/main.js). */
export function informe() {
  const L = [];
  L.push('PANTALLA: devicePixelRatio ' + (window.devicePixelRatio || 1) + ' · ventana ' + window.innerWidth + 'x' + window.innerHeight +
    ' · pantalla ' + screen.width + 'x' + screen.height);
  const cv = document.getElementById('g');
  if (cv) L.push('CANVAS: ' + cv.width + 'x' + cv.height + ' · se ve a ' + Math.round(cv.getBoundingClientRect().width) + 'x' + Math.round(cv.getBoundingClientRect().height) + ' (px CSS)');
  L.push('');
  L.push('MODO                  CUADROS   FPS   INTERVALO ms p50 / p95 / p99   TRABAJO ms p50 / p95 / p99');
  for (const [k, m] of modos) {
    if (m.n < 30) continue;
    const p50 = pct(m.iv, m.n, 0.5), p95 = pct(m.iv, m.n, 0.95), p99 = pct(m.iv, m.n, 0.99);
    L.push(k.padEnd(20) + String(m.total).padStart(9) + String(Math.round(1000 / p50)).padStart(6) + '   ' +
      (f1(p50) + ' / ' + f1(p95) + ' / ' + f1(p99)).padEnd(31) + f1(pct(m.tr, m.n, 0.5)) + ' / ' + f1(pct(m.tr, m.n, 0.95)) + ' / ' + f1(pct(m.tr, m.n, 0.99)));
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
  const s = recientes.slice().sort((x, y) => x - y), med = s[Math.floor((s.length - 1) * 0.5)], peor = s[s.length - 1];
  rotulo.textContent = 'FPS ' + Math.round(1000 / med) + ' · ' + f1(med) + ' ms · peor ' + f1(peor) + ' ms';
  recientes.length = 0;
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', guardar);
  window.__rendimiento = informe;   // SONDA: el informe, desde la consola o las herramientas
}

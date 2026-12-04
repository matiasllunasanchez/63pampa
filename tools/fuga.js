// LA FUGA (2/12/2026, el autor: "no esta liberando cada vez que sale y entra, cada vez mas trabado"). Herramienta, no prueba.
//
//   npm run build:game && npx electron --js-flags=--expose-gc tools/fuga.js [vueltas] [pasillo|islas|ambos]
//
// Entra a una partida (tutorial etapa 3 = pasillo, etapa 4 = islas, con las sondas `__tutorial`), vuela unos segundos,
// sale al menu como el SALIR de la pausa (setState('modeselect')), junta basura y anota por vuelta: el heap de JS, los
// nodos del DOM, los listeners, los timers vivos, los <script>/<audio>/<canvas>, la RAM y los fps en el menu y en vuelo.
// Lo que crece vuelta a vuelta es lo que no se libera.
const { app, BrowserWindow, ipcMain } = require('electron');
app.commandLine.appendSwitch('mute-audio');
app.commandLine.appendSwitch('js-flags', '--expose-gc');
const path = require('path');
const fs = require('fs');
const RAIZ = path.join(__dirname, '..');
const VUELTAS = +(process.argv.find(a => /^\d+$/.test(a)) || 6);
const ESCENA = process.argv.find(a => /^(pasillo|islas|ambos|libro)$/.test(a)) || 'ambos';   // libro: r5 y r6 con `__mision`
const FRENO = +(process.env.FUGA_FRENO || 1);   // FUGA_FRENO=4: los fps en vuelo con la CPU frenada (a 120 Hz no se ve si cada cuadro cuesta mas)
const sleep = ms => new Promise(r => setTimeout(r, ms));
// (4/12, el autor ordeno music/original en instrumental/ y vocales/): en original se leen tambien las subcarpetas
// (solo instrumental/ y vocales/ — 4/12, el autor: "no tiene que leer olds, tiene que leer vocal e instrumental por ahora"),
// y vuelven como 'instrumental/x.m4a'
const SUBCARPETAS = ['instrumental', 'vocales'];
const listarTemas = (dir, subs) => {
  const es = f => /\.(mp3|m4a|ogg|opus|wav)$/i.test(f);
  try {
    const out = [];
    for (const d of fs.readdirSync(dir, { withFileTypes: true })) {
      if (d.isFile() && es(d.name)) out.push(d.name);
      else if (subs && d.isDirectory() && SUBCARPETAS.includes(d.name))
        for (const f of fs.readdirSync(path.join(dir, d.name))) if (es(f)) out.push(d.name + '/' + f);
    }
    return out.sort();
  } catch (err) { return []; }
};
const temas = c => listarTemas(path.join(RAIZ, 'assets', 'music', c), c === 'original');
ipcMain.on('musica-original', e => { e.returnValue = temas('original'); });
ipcMain.on('musica-soundtrack', e => { e.returnValue = temas('soundtrack'); });
ipcMain.on('steam-logro', e => { e.returnValue = false; });
ipcMain.on('steam-estado', e => { e.returnValue = null; });
ipcMain.on('pantalla-modo', e => { e.returnValue = false; });

// cuenta timers vivos, listeners agregados y Audio creados (se instala antes de que cargue el juego)
const ESPIA = `(() => { if (window.__fuga) return; const F = window.__fuga = { int: new Set(), tout: new Set(), lis: 0, audio: 0, raf: 0 };
  const si = window.setInterval, ci = window.clearInterval, st = window.setTimeout, ct = window.clearTimeout;
  window.setInterval = (...a) => { const id = si(...a); F.int.add(id); return id; }; window.clearInterval = id => { F.int.delete(id); ci(id); };
  window.setTimeout = (f, ...a) => { let id; id = st((...b) => { F.tout.delete(id); typeof f === 'function' && f(...b); }, ...a); F.tout.add(id); return id; };
  window.clearTimeout = id => { F.tout.delete(id); ct(id); };
  const ael = EventTarget.prototype.addEventListener, rel = EventTarget.prototype.removeEventListener;
  EventTarget.prototype.addEventListener = function (...a) { F.lis++; return ael.apply(this, a); };
  EventTarget.prototype.removeEventListener = function (...a) { F.lis--; return rel.apply(this, a); };
  const A = window.Audio; window.Audio = function (...a) { F.audio++; return new A(...a); }; window.Audio.prototype = A.prototype;
  F.vivos = new Map(); F.gl = { buf: 0, tex: 0, prog: 0, fb: 0, rb: 0 };
  for (const P of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) if (P) for (const [k, c, d] of [['buf', 'createBuffer', 'deleteBuffer'], ['tex', 'createTexture', 'deleteTexture'], ['prog', 'createProgram', 'deleteProgram'], ['fb', 'createFramebuffer', 'deleteFramebuffer'], ['rb', 'createRenderbuffer', 'deleteRenderbuffer']]) {
    const oc = P.prototype[c], od = P.prototype[d];
    P.prototype[c] = function (...a) { F.gl[k]++; const o = oc.apply(this, a); if (k === 'buf' && o) F.vivos.set(o, new Error().stack.split(String.fromCharCode(10)).slice(2, 14).map(l => l.trim().split('/').pop()).join(' < ')); return o; };
    P.prototype[d] = function (o) { if (o) { F.gl[k]--; F.vivos.delete(o); } return od.call(this, o); };
  }
  const r = window.requestAnimationFrame; window.requestAnimationFrame = f => { F.raf++; return r(f); };
})()`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1280, height: 760, show: true, x: -3000, y: 0,
    webPreferences: { backgroundThrottling: false, preload: path.join(RAIZ, 'electron', 'preload.js') } });
  win.webContents.on('dom-ready', () => win.webContents.executeJavaScript("localStorage.setItem('rasante_tutorial','[0,1,2,3,4,5]')").catch(() => {}));
  // (el depurador se engancha con una pagina en blanco cargada: sin pagina, Page.enable da "target closed")
  await win.loadURL('about:blank');
  const dbg = win.webContents.debugger; dbg.attach('1.3');
  await dbg.sendCommand('Page.enable');
  await dbg.sendCommand('Page.addScriptToEvaluateOnNewDocument', { source: ESPIA });
  await win.loadURL('file://' + path.join(RAIZ, 'src', 'index.html'));
  await sleep(3000);
  const js = s => win.webContents.executeJavaScript(s);
  const tecla = c => { win.webContents.sendInputEvent({ type: 'keyDown', keyCode: c }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: c }); };
  const ram = () => Math.round(app.getAppMetrics().reduce((a, p) => a + p.memory.workingSetSize, 0) / 1024);
  const fps = seg => js(`new Promise(ok => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < ${seg * 1000}) requestAnimationFrame(f); else ok(Math.round(n / ${seg})); }; requestAnimationFrame(f); })`);
  const foto = async () => {
    await js('window.gc && (gc(), gc())'); await sleep(300);
    const h = await dbg.sendCommand('Runtime.getHeapUsage');
    const dom = await dbg.sendCommand('Memory.getDOMCounters');
    const f = JSON.parse(await js(`JSON.stringify({ int: __fuga.int.size, tout: __fuga.tout.size, lis: __fuga.lis, audio: __fuga.audio,
      scripts: document.scripts.length, audios: document.querySelectorAll('audio').length, canvas: document.querySelectorAll('canvas').length,
      rafS: __fuga.raf, ...__fuga.gl })`));
    const m = app.getAppMetrics(), g = t => Math.round(m.filter(p => p.type === t).reduce((a, p) => a + p.memory.workingSetSize, 0) / 1024);
    return { heap: Math.round(h.usedSize / 1048576), nodos: dom.nodes, lisDom: dom.jsEventListeners, ...f, ram: ram(), ramTab: g('Tab'), ramGPU: g('GPU') };
  };
  const filas = [];
  const vuelta = async (i, etapa, nombre) => {
    await js("window.__pantalla('quickmenu')"); tecla('Return'); await sleep(1000);
    if (typeof etapa === 'string') await js(`window.__mision('${etapa}')`); else await js(`window.__tutorial(${etapa}, 1)`);
    for (let k = 0; k < 10; k++) { await sleep(600); tecla('Return'); }
    const r0 = (await js('__fuga.raf'));
    if (FRENO > 1) await dbg.sendCommand('Emulation.setCPUThrottlingRate', { rate: FRENO });
    const enVuelo = await fps(3);
    if (FRENO > 1) await dbg.sendCommand('Emulation.setCPUThrottlingRate', { rate: 1 });
    const rafPorS = Math.round(((await js('__fuga.raf')) - r0) / 3);
    await js("window.__pantalla('modeselect')"); await sleep(1500);
    const enMenu = await fps(2);
    const f = await foto();
    filas.push({ vuelta: i, escena: nombre, fpsVuelo: enVuelo, rafPorS, fpsMenu: enMenu, ...f });
    console.log(JSON.stringify(filas[filas.length - 1]));
  };
  console.log('inicio', JSON.stringify(await foto()));
  for (let i = 1; i <= VUELTAS; i++) {
    if (ESCENA === 'libro') { await vuelta(i, 'r5', 'r5'); await vuelta(i, 'r6', 'r6'); continue; }
    if (ESCENA !== 'islas') await vuelta(i, 2, 'pasillo');
    if (ESCENA !== 'pasillo') await vuelta(i, 3, 'islas');
  }
  if (process.env.FUGA_PILAS) { const t = JSON.parse(await js(`(() => { const c = {}; for (const s of __fuga.vivos.values()) c[s] = (c[s] || 0) + 1; return JSON.stringify(Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 12)); })()`));
    for (const [s, n] of t) console.log('PILA', n, s); }
  app.exit(0);
});

// LA MEDICION DE RENDIMIENTO (docs/sistemas/PLAN_OPTIMIZACION.md, 28/11/2026). Herramienta, no prueba automatica.
//
//   npm run build:game && npx electron tools/perf.js [pasillo|islas|ambos] [segundos]
//
// Entra al tutorial (etapa 3: el pasillo; etapa 4: las islas) con las sondas `__tutorial`, y por cada escena:
//   - el cuadro normal y con la CPU frenada 4 veces (DevTools `Emulation.setCPUThrottlingRate`): fps, p50, p95, p99;
//   - la RAM por proceso (`app.getAppMetrics`);
//   - el perfil de CPU: tiempo PROPIO de las funciones mas caras y tiempo TOTAL (con lo que llaman) de las del dibujo.
// Sin sonido. Atiende los `sendSync` de electron/preload.js igual que electron/main.js: sin eso la pagina se queda
// esperando y el arranque parece de 35 s (asi se midio mal la primera vez).
const { app, BrowserWindow, ipcMain } = require('electron');
app.commandLine.appendSwitch('mute-audio');
// PERF_FLAGS="--a=1 --b": parametros de Chromium para probar (los mismos que irian en electron/main.js)
for (const f of (process.env.PERF_FLAGS || '').split(/\s+/).filter(Boolean)) { const [k, v] = f.replace(/^--/, '').split('='); v === undefined ? app.commandLine.appendSwitch(k) : app.commandLine.appendSwitch(k, v); }
const path = require('path');
const fs = require('fs');

const RAIZ = path.join(__dirname, '..');
const ESCENA = process.argv.find(a => /^(pasillo|islas|ambos)$/.test(a)) || 'ambos';
const SEG = +(process.argv.find(a => /^\d+$/.test(a)) || 6);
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

// las funciones de dibujo cuyo tiempo TOTAL interesa (las que se pueden abaratar de a una)
const TOTALES = ['drawSea', 'drawSeaDots', 'marLejano', 'profundidad', 'drawHud', 'drawTablero', 'drawCampoIslas', 'drawObstacle',
  'drawPlane', 'drawSky', 'drawWorld', 'frameCuerpo', 'collisionSystem', 'flightSystem',
  // el tablero (render/hud.js)
  'drawHUD', 'relojFila', 'relojSaludFila', 'drawADI', 'gasArco', 'naftaArco', 'termoArco', 'drawBrujula', 'relojCanonFila', 'drawMisilesA', 'drawEstante', 'plate', 'drawCartel', 'drawObjectiveBar',
  'aguja', 'agujaSimple', 'icono', 'iconoFino', 'marcaFina', 'escalaReloj', 'escalaGuardada', 'pintaFino', 'uiFont', 'vidrioRoto', 'bordePlaca', 'tuercas', 'plateRota', 'avioncitoAdi', 'conFalla', 'marcaFalla'];

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 1280, height: 760, show: true, x: -3000, y: 0,
    webPreferences: { backgroundThrottling: false, preload: path.join(RAIZ, 'electron', 'preload.js') } });
  win.webContents.on('dom-ready', () => win.webContents.executeJavaScript("localStorage.setItem('rasante_tutorial','[0,1,2,3,4,5]')"));
  const t0 = Date.now();
  await win.loadURL('file://' + path.join(RAIZ, 'src', 'index.html'));
  console.log('arranque (evento load):', Date.now() - t0, 'ms');
  const js = s => win.webContents.executeJavaScript(s);
  const tecla = c => { win.webContents.sendInputEvent({ type: 'keyDown', keyCode: c }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: c }); };
  const ram = () => { const m = app.getAppMetrics(); const g = t => Math.round(m.filter(p => p.type === t).reduce((a, p) => a + p.memory.workingSetSize, 0) / 1024);
    return `${Math.round(m.reduce((a, p) => a + p.memory.workingSetSize, 0) / 1024)} MB (pestaña ${g('Tab')}, GPU ${g('GPU')})`; };
  await sleep(3000);
  console.log('menu: RAM', ram());
  const dbg = win.webContents.debugger; dbg.attach('1.3');
  const cuadro = () => js(`new Promise(ok => { const d = []; let p = performance.now(); const f = n => { d.push(n - p); p = n;
    if (d.length < ${SEG * 60}) requestAnimationFrame(f); else { d.sort((a, b) => a - b); const m = d.reduce((a, b) => a + b, 0) / d.length;
    ok('fps ' + Math.round(1000 / m) + ' · p50 ' + d[d.length >> 1].toFixed(1) + ' · p95 ' + d[Math.floor(d.length * 0.95)].toFixed(1) + ' · p99 ' + d[Math.floor(d.length * 0.99)].toFixed(1) + ' ms'); } };
    requestAnimationFrame(f); })`);
  const perfil = async () => {
    await dbg.sendCommand('Profiler.enable'); await dbg.sendCommand('Profiler.setSamplingInterval', { interval: 200 });
    await dbg.sendCommand('Profiler.start'); await sleep(SEG * 1000);
    const { profile } = await dbg.sendCommand('Profiler.stop');
    const nodos = new Map(profile.nodes.map(n => [n.id, n])), padre = new Map();
    for (const n of profile.nodes) for (const c of n.children || []) padre.set(c, n.id);
    const propio = new Map(), total = new Map(); let tot = 0;
    profile.samples.forEach((id, i) => {
      const d = profile.timeDeltas[i] || 0; tot += d;
      const f = nodos.get(id).callFrame, k = (f.functionName || '(anon)') + ' ' + f.url.split('/').pop() + ':' + f.lineNumber;
      propio.set(k, (propio.get(k) || 0) + d);
      const vistos = new Set();
      for (let x = id; x != null; x = padre.get(x)) { const nm = nodos.get(x).callFrame.functionName; if (TOTALES.includes(nm) && !vistos.has(nm)) { vistos.add(nm); total.set(nm, (total.get(nm) || 0) + d); } }
    });
    // QUIEN LLAMA a las nativas caras (save, fillRect, drawImage…): el padre JS de cada muestra
    const llama = {};
    profile.samples.forEach((id, i) => {
      const f = nodos.get(id).callFrame; if (f.url) return;
      const nat = f.functionName; if (!/^(save|restore|fillRect|drawImage|fillText|stroke|fill|setTransform|translate|rotate|scale)$/.test(nat)) return;
      const pp = padre.get(id), q = pp != null ? nodos.get(pp).callFrame : null;
      const k = nat + ' <- ' + (q ? (q.functionName || '(anon)') + ':' + q.lineNumber : '?');
      llama[k] = (llama[k] || 0) + (profile.timeDeltas[i] || 0);
    });
    const pc = v => (v / tot * 100).toFixed(1).padStart(5) + ' %';
    console.log('  nativas por quien las llama:');
    for (const [k, v] of Object.entries(llama).sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log('   ', pc(v), k);
    console.log('  CPU libre (idle):', pc(propio.get('(idle) :-1') || 0));
    console.log('  propio (las 12 mas caras):');
    for (const [k, v] of [...propio.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)) console.log('   ', pc(v), k);
    console.log('  total (con lo que llaman):');
    for (const [k, v] of [...total.entries()].sort((a, b) => b[1] - a[1])) console.log('   ', pc(v), k);
  };
  const escena = async (etapa, nombre) => {
    await js("window.__pantalla('quickmenu')"); tecla('Return'); await sleep(1200);
    await js(`window.__tutorial(${etapa}, 1)`);
    for (let i = 0; i < 14; i++) { await sleep(700); tecla('Return'); }
    await sleep(1500);
    // PERF_JS: un fragmento que corre antes de medir (p. ej. "window.__cfgset('borde','off')" para ver cuanto cuesta algo)
    if (process.env.PERF_JS) console.log('  (PERF_JS)', await js(process.env.PERF_JS));
    console.log('== ' + nombre);
    console.log('  normal  ', await cuadro());
    await dbg.sendCommand('Emulation.setCPUThrottlingRate', { rate: 4 });
    console.log('  CPU ÷4  ', await cuadro());
    await dbg.sendCommand('Emulation.setCPUThrottlingRate', { rate: 1 });
    console.log('  RAM     ', ram());
    await perfil();
  };
  if (ESCENA !== 'islas') await escena(2, 'PASILLO (tutorial etapa 3)');
  if (ESCENA !== 'pasillo') await escena(3, 'ISLAS (tutorial etapa 4)');
  app.exit(0);
});

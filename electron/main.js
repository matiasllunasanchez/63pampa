// Proceso principal de Electron: crea la ventana y carga el juego (src/index.html).
// El juego es una app canvas autocontenida; Electron solo la envuelve en una ventana nativa.
const { app, BrowserWindow, Menu, ipcMain, screen, systemPreferences } = require('electron');
const path = require('path');
const fs = require('fs');
const steam = require('./steam');

// EL MODO DEV (8/10): `yarn start` -> dev (sin el arranque del fichin, audio en mute, con el MODO DEV
// en el menu); `yarn start --prod` -> el juego de verdad. Empaquetado es siempre el de verdad.
const DEV = !app.isPackaged && !process.argv.includes('--prod');
// LA VERSION FULL (sin PROXIMAMENTE): `--full` al correrlo, o FIJA en el empaquetado con `rasanteFull` en el package.json
// que mete electron-builder (`npm run dist:amigos`: los builds de acceso anticipado para amigos, 23/11)
let FULL = process.argv.includes('--full');
try { if (require('../package.json').rasanteFull) FULL = true; } catch (e) { }
// TODO ABIERTO (25/11, el autor: "una version produccion pero que tenga todo abierto… estampitas, niveles, todo… pero
// que sea solo lanzable desde npm"): `npm run todo`. Es la FULL mas la campaña, el libro entero y el album lleno. Solo
// por argumento y nunca empaquetado: ningun build lo trae.
const TODO = !app.isPackaged && process.argv.includes('--todo');
if (TODO) FULL = true;
// EL PACK DE APOYO (14/12, el autor: "ocultar el Pampa salvo con un flag de supporter pack"): `--supporter-pack` al correrlo
// (`npm run full-demo:supporter`). Sin el flag, los aviones del pack (src/data/planes.js PACK_APOYO) no aparecen en el
// selector. A futuro: el DLC de Steam
const SUPPORTER = process.argv.includes('--supporter-pack');

// EL ICONO DEL JUEGO (12/10, el autor: "quitar el icono de Electron"). El empaquetado lo toma de build/
// (electron-builder: icon.icns / icon.ico / icon.png); esto es el de EJECUCION — la ventana en Windows y
// Linux, y el Dock en macOS, que con `npm start` mostraba el atomo de Electron. Vive en assets/ui/ porque
// esa carpeta va en el empaquetado y build/ no. Sale de assets/source/steam/rasante2.png.
const ICONO = path.join(__dirname, '..', 'assets', 'ui', 'icono.png');

// EN QUE MONITOR SE ABRE (16/10, el autor: "como hago para que el juego se abra en el otro monitor"). Se
// abre en el MISMO MONITOR EN EL QUE SE CERRO la ultima vez (se guarda en <userData>/monitor.json). Para
// elegirlo a mano: `npm start -- --monitor=2` (1 = el principal, 2 = el siguiente, en el orden del sistema).
// Si ese monitor ya no esta conectado, el principal.
const MONITOR_JSON = () => path.join(app.getPath('userData'), 'monitor.json');
function monitorElegido() {
  const todos = screen.getAllDisplays();
  const arg = process.argv.find(a => a.startsWith('--monitor='));
  if (arg) {
    const n = parseInt(arg.split('=')[1], 10);
    const orden = [screen.getPrimaryDisplay()].concat(todos.filter(d => d.id !== screen.getPrimaryDisplay().id));
    if (n >= 1 && n <= orden.length) return orden[n - 1];
  }
  try {
    const { id } = JSON.parse(fs.readFileSync(MONITOR_JSON(), 'utf8'));
    const d = todos.find(x => x.id === id);
    if (d) return d;
  } catch (e) { /* sin guardado: el principal */ }
  return screen.getPrimaryDisplay();
}

// EN MAC, LA PANTALLA COMPLETA "SIMPLE" (25/11, el autor: "cuando hace full screen se traba, hace primero un zoom
// hacia la maquina y luego hacia pantalla total"): la nativa de macOS abre la ventana en 1280x720 y despues la lleva
// con una animacion a un Space nuevo, con el juego ya corriendo — de ahi el zoom y el bajon de cuadros. La simple
// (la de antes de Lion) tapa la pantalla al instante, sin animacion ni Space: se pone ANTES de mostrar la ventana,
// asi el jugador la ve nacer ya completa. En Windows y Linux la de siempre (no anima).
const MAC = process.platform === 'darwin';
const esCompleta = w => (MAC ? w.isSimpleFullScreen() : w.isFullScreen());

// LO DE LA PANTALLA QUE SE DECIDE ANTES DE ABRIR (2/12, feedback de Mario: VSync y SIN BORDES). Se guarda en
// <userData>/pantalla.json (lo escribe OPCIONES -> PANTALLA, por `pantalla-guardar`) y se lee aca, al arrancar:
//   vsync: false  -> Chromium sin vsync ni tope de cuadros (el juego se pone su propio tope: src/game.js FPS_TOPE)
//   modo: 'sinbordes' -> la ventana nace SIN MARCO y del tamaño exacto del monitor (el marco no se saca con la
//                        ventana ya abierta: elegirla desde una ventana con marco se aplica al reiniciar)
const PANTALLA_JSON = () => path.join(app.getPath('userData'), 'pantalla.json');
function leerPantalla() { try { return JSON.parse(fs.readFileSync(PANTALLA_JSON(), 'utf8')) || {}; } catch (e) { return {}; } }
const PANT = leerPantalla();
// EL JUEGO NO SE FRENA SOLO (3/12, el autor: "de la nada te anda a 1 fps", en la 0.10): Chromium baja a ~1 cuadro por
// segundo una ventana que cree TAPADA o en segundo plano, y en Windows la deteccion de "tapada" (native window occlusion)
// se equivoca con pantalla completa, el overlay de Steam o dos monitores. Un juego no se frena: se apaga eso, y abajo
// `backgroundThrottling: false` en la ventana
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
// (8/12: en macOS, disable-frame-rate-limit deja la ventana SIN PINTAR —negra, aunque el juego corre debajo— con la
// pantalla completa simple; medido en la Mac del autor: solo disable-gpu-vsync pinta bien. Ahi va sin el tope de Chromium)
if (PANT.vsync === false) { app.commandLine.appendSwitch('disable-gpu-vsync'); if (!MAC) app.commandLine.appendSwitch('disable-frame-rate-limit'); }

function createWindow() {
  const disp = monitorElegido(), mon = disp.workArea;
  const sinBordes = PANT.modo === 'sinbordes';
  const win = new BrowserWindow({
    // (2/12) SIN BORDES: sin marco y del tamaño del monitor entero (no de su area de trabajo)
    ...(sinBordes ? { frame: false, x: disp.bounds.x, y: disp.bounds.y, width: disp.bounds.width, height: disp.bounds.height } : {}),
    width: 1280,
    height: 720,          // 16:9, el aspecto nativo del juego
    // centrada en el monitor elegido: la pantalla completa se hace en el monitor donde esta la ventana
    x: Math.round(mon.x + (mon.width - Math.min(1280, mon.width)) / 2),
    y: Math.round(mon.y + (mon.height - Math.min(720, mon.height)) / 2),
    minWidth: 640,
    minHeight: 360,
    backgroundColor: '#0d1216',   // igual al --bg del juego: sin flash blanco al abrir
    title: 'RASANTE',
    icon: ICONO,
    show: false,          // se muestra recién cuando el contenido está listo (evita parpadeo)
    // A PANTALLA COMPLETA DE ENTRADA (autor, 4/10). Si el jugador eligio VENTANA en OPCIONES, la pagina
    // lo pide apenas carga (ver `pantalla-completa` abajo y la fila PANTALLA en src/game.js).
    fullscreen: !MAC && !sinBordes,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      backgroundThrottling: false,   // (3/12: ver arriba, el juego no se frena a 1 fps)
      // lo lee el preload (window.RASANTE_DEV / RASANTE_FULL: `--full`, la version sin PROXIMAMENTE)
      additionalArguments: [...(DEV ? ['--rasante-dev'] : []), ...(FULL ? ['--rasante-full'] : []), ...(TODO ? ['--rasante-todo'] : []), ...(SUPPORTER ? ['--rasante-supporter'] : []), ...(PANT.vsync === false ? ['--rasante-novsync'] : []),
        // (22/12) LA RUEDITA ES LA POTENCIA: con el desplazamiento «natural» de la Mac llega dada vuelta. Sin tocar ('') viene prendido
        ...(MAC && systemPreferences.getUserDefault('com.apple.swipescrolldirection', 'string') !== '0' ? ['--rasante-scrollnatural'] : [])],
      contextIsolation: true,     // seguridad estándar
      nodeIntegration: false,     // el renderer NO tiene acceso a Node
      // El juego arranca la música al cargar, sin esperar un gesto. Electron YA permite autoplay
      // por defecto, así que esto es redundante hoy: se deja explícito porque el arranque
      // inmediato pasó a ser una dependencia y un cambio de default lo rompería en silencio.
      autoplayPolicy: 'no-user-gesture-required',
    },
  });

  // SIN MENU NATIVO (es un juego). En Mac `null` NO lo saca (22/12): el de fabrica de Electron queda cargado, escondido, con su
  // ⌘− / ⌘+ / ⌘0 que achican o agrandan LA PAGINA y Chromium lo guarda para siempre. Ahi va el mismo menu sin esas tres filas.
  Menu.setApplicationMenu(!MAC ? null : Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'fileMenu' }, { role: 'editMenu' },
    { label: 'View', submenu: [{ role: 'reload' }, { role: 'forceReload' }, { role: 'toggleDevTools' }, { type: 'separator' }, { role: 'togglefullscreen' }] },
    { role: 'windowMenu' }]));
  // EL ZOOM DE LA PAGINA, SIEMPRE EN 1 (22/12, el autor: "a los textos les falta mas nitidez"): con un zoom guardado (0,83) el
  // juego creia tener una pantalla mas chica y dibujaba a la mitad. Se corrige apenas la pagina entra, y queda corregido en disco.
  const zoomEnUno = () => {
    const c = win.webContents, z = c.getZoomLevel();
    if (!z) return;
    if (win.__zoomVenia === undefined) win.__zoomVenia = c.getZoomFactor();   // (para rendimiento.txt)
    c.setZoomLevel(0);
  };
  win.webContents.on('did-navigate', zoomEnUno);
  win.webContents.on('did-finish-load', () => { zoomEnUno(); win.webContents.setVisualZoomLevelLimits(1, 1).catch(() => {}); });
  win.__sinBordes = sinBordes;
  if (MAC && !sinBordes) win.setSimpleFullScreen(true);
  if (sinBordes) win.setBounds(disp.bounds);
  // (25/12) `--fecha=2027-01-01`: ver el mensaje de esa fecha en el menu sin cambiar el reloj; en el juego armado no existe
  const fecha = app.isPackaged ? null : process.argv.find(a => /^--fecha=\d{4}-\d{2}-\d{2}$/.test(a));
  win.loadFile(path.join(__dirname, '..', 'src', 'index.html'), fecha ? { search: fecha.slice(2) } : undefined);

  win.once('ready-to-show', () => win.show());
  // al cerrar, se anota en que monitor estaba (ver `monitorElegido`)
  win.on('close', () => {
    try { fs.writeFileSync(MONITOR_JSON(), JSON.stringify({ id: screen.getDisplayMatching(win.getBounds()).id })); } catch (e) { }
  });

  // EL LOG DE ERRORES (9/10: el juego "se termina tildando" y no habia forma de saber por que). Los
  // errores y avisos de la pagina —incluido el del loop que sobrevive a un cuadro roto, src/game.js
  // `frame`— se escriben en <userData>/rasante.log (en macOS, ~/Library/Application Support/<app>/).
  // Se recorta solo: pasando 1 MB arranca de nuevo.
  const logPath = path.join(app.getPath('userData'), 'rasante.log');
  const anotar = linea => {
    try {
      if (fs.existsSync(logPath) && fs.statSync(logPath).size > 1e6) fs.writeFileSync(logPath, '');
      fs.appendFileSync(logPath, new Date().toISOString() + ' ' + linea + '\n');
    } catch (e) { /* sin log no se rompe nada */ }
  };
  win.webContents.on('console-message', (e, nivel, msg, linea, fuente) => {
    if (nivel >= 2) anotar((nivel >= 3 ? 'ERROR ' : 'AVISO ') + msg + (fuente ? ' (' + fuente + ':' + linea + ')' : ''));
  });
  win.webContents.on('render-process-gone', (e, d) => anotar('EL RENDERER MURIO ' + JSON.stringify(d)));
  win.webContents.on('unresponsive', () => anotar('LA PAGINA NO RESPONDE'));

  // LE AVISA A LA PAGINA cuando esta a pantalla completa, para que se saque el encabezado y el pie
  // y el juego pueda crecer un escalon entero mas (ver `ajustarEscala` en src/render/ctx.js).
  // Va por clase en el body y no por IPC: es una sola linea de presentacion, no un canal.
  const pleno = on => win.webContents.executeJavaScript(
    `document.body.classList.${on ? 'add' : 'remove'}('pantalla-completa'); window.dispatchEvent(new Event('resize'));`).catch(() => {});
  win.on('enter-full-screen', () => pleno(true));
  win.on('leave-full-screen', () => pleno(false));
  // abrir YA a pantalla completa no dispara 'enter-full-screen': la clase se pone al cargar
  win.webContents.on('did-finish-load', () => pleno(esCompleta(win) || win.__sinBordes));
  win.__pleno = pleno;
  // poner o sacar la completa (F11 y OPCIONES -> PANTALLA). La simple de Mac no dispara los eventos: avisa aca
  win.__completa = v => {
    if (esCompleta(win) === !!v) return;
    if (MAC) { win.setSimpleFullScreen(!!v); pleno(!!v); } else win.setFullScreen(!!v);
  };

  // F11 alterna pantalla completa. ESCAPE YA NO SACA DE PANTALLA COMPLETA (autor, 4/10): es la tecla
  // de pausa y de volver en los menus, y se la comia la ventana. Para salir: OPCIONES -> PANTALLA, o F11.
  win.webContents.on('before-input-event', (event, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11') { win.__completa(!esCompleta(win)); event.preventDefault(); }
    // SALIR CON EL ATAJO DEL SISTEMA (revision de Steam): sin menu nativo, Cmd+Q en Mac no hace nada, y el
    // juego se come ALT en Windows. Se atajan aca, antes de que la pagina los vea.
    const k = (input.key || '').toLowerCase();
    if ((MAC && input.meta && k === 'q') || (!MAC && input.alt && k === 'f4')) { event.preventDefault(); salir(); }
  });
}

// LA MUSICA DE music/original, LEIDA DE LA CARPETA (17/10, el autor: POR LA PATRIA y CICLO DE MUERTE
// "deben reproducir de forma aleatoria la carpeta de music original"): lo que haya ahi es lo que suena —
// agregar o sacar un tema es soltar o borrar el archivo. La pagina lo pide al arrancar (preload.js).
// (26/11, el autor: "aleatorio con soundtrack y original"): tambien music/soundtrack, con la misma regla (sin subcarpetas:
// soundtrack/opcionales no entra)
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
const temasDe = carpeta => {
  const dir = path.join(__dirname, '..', 'assets', 'music', carpeta);
  return listarTemas(dir, carpeta === 'original');
};
ipcMain.on('musica-original', e => { e.returnValue = temasDe('original'); });
ipcMain.on('musica-soundtrack', e => { e.returnValue = temasDe('soundtrack'); });
// (4/12) la musica de VIENTOS DEL ATLANTICO: los temas chill — los de music/original/instrumental/chill (donde los puso el
// autor, 5/12) y los de music/chill —, como rutas desde assets/music. fiel_de_plata se suma en systems/audio.js
ipcMain.on('musica-chill', e => {
  e.returnValue = [
    ...listarTemas(path.join(__dirname, '..', 'assets', 'music', 'original', 'instrumental', 'chill'), false).map(f => 'original/instrumental/chill/' + f),
    ...temasDe('chill').map(f => 'chill/' + f),
  ];
});
// (6/12, el autor: "acabo de agregar más temas para destreza únicamente") VIENTOS · DESTREZA tiene su propia lista:
// los de music/original/instrumental/destreza (las tres: SOLO ATRAVESAR / SOLO DISPAROS / AMBAS). PAZ sigue con los chill
ipcMain.on('musica-destreza', e => {
  e.returnValue = listarTemas(path.join(__dirname, '..', 'assets', 'music', 'original', 'instrumental', 'destreza'), false).map(f => 'original/instrumental/destreza/' + f);
});

// OPCIONES -> PANTALLA: la pagina pide completa (true) o ventana (false) — ver electron/preload.js
ipcMain.on('pantalla-completa', (e, v) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (w && w.__completa) w.__completa(!!v);
});
// (2/12) EL MODO: 'completa' | 'ventana' | 'sinbordes'. Se guarda para el proximo arranque y se aplica lo que se pueda ya;
// devuelve true si hace falta reiniciar (pasar a o desde SIN BORDES cambia el marco, y eso solo al crear la ventana)
// (24/12) `prueba`: se esta probando en OPCIONES, sin GUARDAR todavia: se aplica pero no se escribe
ipcMain.on('pantalla-modo', (e, modo, prueba) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!prueba) guardarPantalla({ modo });
  if (!w) { e.returnValue = false; return; }
  const disp = screen.getDisplayMatching(w.getBounds());
  if (modo === 'sinbordes') {
    if (!w.__sinBordes) { e.returnValue = true; return; }
    w.__completa(false); w.setBounds(disp.bounds); w.__pleno(true); e.returnValue = false; return;
  }
  if (w.__sinBordes) {
    // la ventana sin marco no puede volver a tener marco: completa si se puede; ventana, al reiniciar
    if (modo === 'completa') { w.__completa(true); e.returnValue = false; return; }
    e.returnValue = true; return;
  }
  w.__completa(modo === 'completa');
  e.returnValue = false;
});
// (2/12) EL TAMAÑO DE LA VENTANA (OPCIONES -> PANTALLA, en VENTANA): el area del juego, centrada en su monitor
ipcMain.on('ventana-tamano', (e, ancho, alto) => {
  const w = BrowserWindow.fromWebContents(e.sender);
  if (!w || esCompleta(w) || w.__sinBordes) return;
  const area = screen.getDisplayMatching(w.getBounds()).workArea;
  const cw = Math.min(ancho | 0, area.width), ch = Math.min(alto | 0, area.height);
  w.setContentSize(cw, ch);
  const b = w.getBounds();
  w.setPosition(Math.round(area.x + (area.width - b.width) / 2), Math.round(area.y + (area.height - b.height) / 2));
});
// (2/12) VSYNC: se guarda y se aplica al reiniciar (los interruptores de Chromium van antes de abrir)
ipcMain.on('pantalla-vsync', (e, on) => { guardarPantalla({ vsync: !!on }); });
// (22/12) la escala del SISTEMA en el monitor de la ventana, sin el zoom de la pagina (devicePixelRatio trae los dos juntos)
ipcMain.on('pantalla-escala', e => {
  const w = BrowserWindow.fromWebContents(e.sender);
  e.returnValue = (w ? screen.getDisplayMatching(w.getBounds()) : screen.getPrimaryDisplay()).scaleFactor || 0;
});
ipcMain.handle('pantalla-refresco', e => {
  const w = BrowserWindow.fromWebContents(e.sender);
  return (w ? screen.getDisplayMatching(w.getBounds()) : screen.getPrimaryDisplay()).displayFrequency || 0;
});
function guardarPantalla(cambio) {
  try { fs.writeFileSync(PANTALLA_JSON(), JSON.stringify({ ...leerPantalla(), ...cambio })); } catch (e) { }
}

// STEAM (electron/steam.js): antes de arrancar, por el overlay. Si Steam lo va a relanzar, se cierra aca.
const SIGUE = steam.arrancarSteam(app);
if (!SIGUE) app.quit();
ipcMain.on('steam-logro', (e, id) => { e.returnValue = steam.logro(id); });
ipcMain.on('steam-estado', e => { e.returnValue = steam.estado(); });
ipcMain.handle('steam-ranking-subir', (e, lista) => steam.rankingSubir(lista));
ipcMain.handle('steam-ranking-bajar', (e, nombre, modo, desde, hasta) => steam.rankingBajar(nombre, modo, desde, hasta));

if (SIGUE) app.whenReady().then(() => {
  // el Dock de macOS sin empaquetar: el .icns de build/ recien entra al empaquetar
  if (process.platform === 'darwin' && app.dock) app.dock.setIcon(ICONO);
  createWindow();
  // macOS: reabrir ventana al clickear el dock si no hay ninguna
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

// SALIR CIERRA DE VERDAD (25/11, feedback de un amigo: "cuando apretas SALIR no cierra finalmente"). Es un
// juego: cerrar la ventana cierra la app tambien en macOS (la convencion de quedar vivo en el Dock es de las apps
// de documentos), y si algo la deja colgada —el hilo de Steam, un proceso hijo— a los 2 s se la corta igual.
// La pagina pide `salir` desde el menu (src/game.js quitGame); la X de la ventana pasa por aca mismo.
function salir() {
  app.quit();
  setTimeout(() => app.exit(0), 2000).unref();
}
// EL INFORME DE RENDIMIENTO (21/12, docs/sistemas/RENDIMIENTO_21-12.md): la pagina manda los ms por modo
// (src/render/rendimiento.js) y aca se le suma lo que solo sabe Electron — la placa, si la aceleracion esta prendida,
// el refresco del monitor— y se escribe <userData>/rendimiento.txt. Es lo que un jugador con el juego lento nos manda.
let gpuBasica = null;
// LAS ULTIMAS SESIONES (23/12): al primer informe de esta, el de la anterior pasa a rendimiento-1.txt, ese a -2 y ese a -3; el mas viejo se pisa
let informeRotado = false;
function rotarInformes() {
  if (informeRotado) return; informeRotado = true;
  const f = n => path.join(app.getPath('userData'), 'rendimiento' + (n ? '-' + n : '') + '.txt');
  for (let n = 2; n >= 0; n--) { try { if (fs.existsSync(f(n))) fs.renameSync(f(n), f(n + 1)); } catch (err) { /* el informe nunca frena el juego */ } }
}
app.whenReady().then(() => app.getGPUInfo('basic').then(i => { gpuBasica = i; }).catch(() => {}));
ipcMain.on('rendimiento-guardar', (e, texto) => {
  try {
    const win = BrowserWindow.fromWebContents(e.sender);
    const d = win ? screen.getDisplayMatching(win.getBounds()) : screen.getPrimaryDisplay();
    const gpus = gpuBasica && gpuBasica.gpuDevice ? gpuBasica.gpuDevice.map(g => (g.active ? '[activa] ' : '') + 'vendor 0x' + (g.vendorId || 0).toString(16) +
      ' device 0x' + (g.deviceId || 0).toString(16) + (g.driverVersion ? ' driver ' + g.driverVersion : '') + (g.deviceString ? ' ' + g.deviceString : '')).join('\n  ') : '(sin datos)';
    const out = [
      'RASANTE ' + app.getVersion() + ' · rendimiento · ' + new Date().toISOString(),
      'SISTEMA: ' + process.platform + ' ' + require('os').release() + ' · ' + process.arch + ' · CPU ' + ((require('os').cpus()[0] || {}).model || '?') +
        ' x' + require('os').cpus().length + ' · RAM ' + Math.round(require('os').totalmem() / 1073741824) + ' GB · Electron ' + process.versions.electron,
      'MONITOR: ' + d.size.width + 'x' + d.size.height + ' · escala ' + d.scaleFactor + ' · ' + (d.displayFrequency || '?') + ' Hz · vsync ' + (PANT.vsync === false ? 'NO' : 'si'),
      'ZOOM DE LA PAGINA: ' + (win ? Math.round(win.webContents.getZoomFactor() * 100) + ' % (nivel ' + win.webContents.getZoomLevel() + ')' +
        (win.__zoomVenia ? ' · al abrir venia guardado en ' + Math.round(win.__zoomVenia * 100) + ' % y se corrigio' : '') : '?'),
      'PLACA DE VIDEO:\n  ' + gpus,
      'ACELERACION (getGPUFeatureStatus): ' + JSON.stringify(app.getGPUFeatureStatus()),
      // (21/12) la memoria de TODOS los procesos del juego (pagina, GPU, principal): las hojas grandes viven en los bitmaps del poder
      'MEMORIA: ' + (() => { try { const m = app.getAppMetrics(); const mb = k => Math.round(k / 1024); return 'total ' + mb(m.reduce((a, x) => a + ((x.memory && x.memory.workingSetSize) || 0), 0)) + ' MB · ' +
        m.map(x => x.type + ' ' + mb((x.memory && x.memory.workingSetSize) || 0)).join(' · ') + ' (MB, working set)'; } catch (err) { return '(sin datos)'; } })(),
      'MEMORIA LIBRE DEL EQUIPO: ' + Math.round(require('os').freemem() / 1048576) + ' MB',
      '',
      String(texto || ''),
      '',
    ].join('\n');
    rotarInformes();
    fs.writeFileSync(path.join(app.getPath('userData'), 'rendimiento.txt'), out);
  } catch (err) { console.error('[RASANTE] rendimiento.txt:', err && err.message); }
});
ipcMain.on('salir', () => salir());
// (3/12, el autor: "si requiere reinicio que un modal confirme y reinicie el juego"): VSYNC y pasar a/desde SIN BORDES
// se aplican al crear la ventana. REINICIAR AHORA (src/game.js avisoReinicio) abre una copia nueva y cierra esta.
ipcMain.on('reiniciar', () => { app.relaunch(); salir(); });
app.on('window-all-closed', () => salir());

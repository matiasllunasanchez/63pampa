// FIXTURE — EL LIBRO DE VUELO (data/libro_vuelo.js): el menu HISTORIA de la demo y una salida real
// de punta a punta, por la puerta del jugador (teclas), no por sondas.
//
//   1. HISTORIA tiene dos secciones: CAMPAÑAS con la de Mateo BLOQUEADA, y el LIBRO DE VUELO con las
//      cuatro salidas en orden de fecha. CONTINUAR no aparece.
//   2. Confirmar sobre la campaña bloqueada no hace nada.
//   3. Cada salida: el contexto se lee → ELEGI TU AVION → se despega con ESA escuadrilla (tantos
//      aviones como volaron, todos PILOTO, la chapa elegida al mando), con su avion y su carga, sin
//      sello de PRUEBA (S.test apagado).
//   4. Al terminar —bien o mal— se cuenta LO QUE PASÓ y se vuelve al libro, sobre la misma fila.
//
// Uso: npm run libro          (LIBRO_SHOTS=<carpeta> guarda capturas de los menus)
//      LIBRO_PARTE=1|2|3        el menu y las salidas 1-2 · las 3-4 · las 5-6 y el derribo (tools/pruebas.mjs las corre a la vez)
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');   // las herramientas corren SIN SONIDO (autor, 19/11)
const path = require('path');
const { PERFIL, conPerfil } = require('./perfil_prueba.js');
const PARTE = +process.env.LIBRO_PARTE || 0, toca = p => !PARTE || PARTE === p;
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const OUT = process.env.LIBRO_SHOTS || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let win, fails = 0, paso = '';
const bad = m => { console.error('   ✗ ' + m); fails++; };
const ok = m => console.log('   ✓ ' + m);
const js = s => win.webContents.executeJavaScript(s);
const L = async () => JSON.parse(await js('String(window.__librodbg())'));
const tap = async (k, ms = 170) => {
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode: k });
  await sleep(60);
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: k });
  await sleep(ms);
};
const shot = async nombre => {
  if (!OUT) return;
  fs.mkdirSync(OUT, { recursive: true });
  const img = await win.webContents.capturePage();
  fs.writeFileSync(path.join(OUT, nombre + '.png'), img.toPNG());
};
/** Marca la salida `k` del libro: desde la lista de dias (si esta adentro de un DIA con varias, entra al dia). */
async function marcarSalida(k) {
  let d = await L();
  if (d.vista === 'dia' && !(d.fila.id === 'libro' && d.fila.k === k)) { await tap('Escape'); d = await L(); }
  if (d.fila.id === 'libro' && d.fila.k === k) return d;
  d = await hasta(x => x.state === 'campmenu' && ((x.fila.id === 'libro' && x.fila.k === k) || (x.fila.id === 'dia' && x.dias[x.fila.g].includes(k))), 'Down');
  if (!d || d.fila.id === 'libro') return d;
  await tap('Return');
  return hasta(x => x.state === 'campmenu' && x.vista === 'dia' && x.fila.id === 'libro' && x.fila.k === k, 'Down');
}
/** Abre la salida marcada: primero JUAN la cuenta sobre el mapa (18/12: `juanVa` en game.js, todavia en 'campmenu') y recien despues viene
 *  el contexto. ENTER completa cada linea y pasa a la siguiente. Devuelve el estado en el contexto, o null. */
async function abrirSalida() {
  await tap('Return', 400);
  const d = await L();
  if (d.state !== 'campmenu') { bad('ENTER sobre la salida no paso por JUAN: ' + d.state); return d.state === 'story' ? d : null; }
  return hasta(x => x.state === 'story', 'Return', 40);
}
/** Espera a que el estado sea `st` (o se cumpla `f`), tocando `k` cada tanto si se pasa. */
async function hasta(f, k, seg = 12) {
  for (let t0 = Date.now(); Date.now() - t0 < seg * 1000;) {
    const d = await L();
    if (f(d)) return d;
    if (k) await tap(k, 120); else await sleep(150);
  }
  return null;
}

app.whenReady().then(async () => {
  console.log('\nFIXTURE — EL LIBRO DE VUELO\n');
  win = new BrowserWindow({ width: 1280, height: 760, show: false, webPreferences: { backgroundThrottling: false, ...PERFIL } });
  await conPerfil(win);
  win.webContents.on('console-message', (e, l, m) => { if (l >= 3 && !m.includes('Security Warning')) errors.push((paso ? '[' + paso + '] ' : '') + m.slice(0, 600)); });
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html') + '?qa');
  await sleep(2600);
  await tap('Return');                                      // portada → modos
  // HISTORIA es la primera fila del menu de modos
  for (let i = 0; i < 8 && JSON.parse(await js('__pausedbg()')).modo !== 'campaign'; i++) await tap('Down');
  await tap('Return');

  console.log('1. el menu HISTORIA:');
  let d = await hasta(x => x.state === 'campmenu');
  if (!d) { bad('no se llego al menu HISTORIA'); return fin(); }
  // DOS NIVELES (16/10): la raiz son las dos puertas, y cada listado esta adentro de la suya
  if (JSON.stringify(d.filas) === JSON.stringify(['secCampanas', 'secLibro', 'back'])) ok('HISTORIA: CAMPAÑAS y LIBRO DE VUELO, cada una con su puerta');
  else bad('filas de la raiz: ' + JSON.stringify(d.filas));
  if (d.fila.id === 'secLibro') ok('con la campaña bloqueada, el cursor arranca en LIBRO DE VUELO'); else bad('la raiz arranca en ' + JSON.stringify(d.fila));
  await tap('Up'); await tap('Return');                     // a CAMPAÑAS
  d = await L();
  if (JSON.stringify(d.filas) === JSON.stringify(['c1-', 'back'])) ok('adentro de CAMPAÑAS: la de Mateo bloqueada, sin CONTINUAR');
  else bad('filas de CAMPAÑAS: ' + JSON.stringify(d.filas));
  await tap('Up');                                          // a la campaña bloqueada
  const d1 = await L();
  await tap('Return');
  const d2 = await L();
  if (d1.fila.id === 'c1' && d2.state === 'campmenu' && JSON.stringify(d2.filas) === JSON.stringify(d1.filas)) ok('confirmar la campaña bloqueada no hace nada');
  else bad(`la campaña bloqueada: fila ${JSON.stringify(d1.fila)} → estado ${d2.state}`);
  await tap('Escape');                                      // ESC sube a la raiz, sobre CAMPAÑAS
  d = await L();
  if (d.fila.id === 'secCampanas') ok('ESC vuelve a la raiz, sobre CAMPAÑAS'); else bad('ESC desde CAMPAÑAS: ' + JSON.stringify(d.fila));
  await tap('Down'); await tap('Return');                   // a LIBRO DE VUELO
  d = await L();
  // DE FABRICA, POR MISIONES (18/12); ◄ ► lo pasa a POR FECHAS
  if (d.orden === 'misiones') ok('el libro abre POR MISIONES'); else bad('el libro abre por ' + d.orden);
  await tap('Right'); d = await L();
  // POR DIA (26/11): una fila por fecha —la salida sola, o el DIA con varias adentro— y ATRAS al final. Las seis
  // salidas estan, cada una en un solo dia, y los dias con mas de una son filas `dia`
  const todas = d.dias.flat().sort();
  if (JSON.stringify(todas) === '[0,1,2,3,4,5]' && d.filas.some(f => /^dia/.test(f)) && d.filas[d.filas.length - 1] === 'back')
    ok('adentro del LIBRO DE VUELO: ' + (d.filas.length - 1) + ' dias, las seis salidas repartidas y ATRAS');
  else bad('filas del libro: ' + JSON.stringify(d.filas) + ' dias ' + JSON.stringify(d.dias));
  if ((d.fila.id === 'libro' && d.fila.k === 0) || (d.fila.id === 'dia' && d.dias[d.fila.g].includes(0))) ok('el cursor arranca en el primer dia');
  else bad('el cursor arranca en ' + JSON.stringify(d.fila));
  await shot('1_historia');
  // LAS DOS MANERAS (29/11): ◄ ► pasa de POR FECHAS a POR MISIONES (una fila por salida, con su nombre) y vuelve
  await tap('Right'); d = await L();
  const misFilas = d.filas.filter(f => /^libro\d/.test(f)).length;
  if (d.orden === 'misiones' && misFilas === 6 && !d.filas.some(f => /^dia/.test(f)) && d.filas[d.filas.length - 1] === 'back')
    ok('◄ ► → POR MISIONES: las seis salidas sueltas, sin dias, y ATRAS');
  else bad('POR MISIONES: orden ' + d.orden + ' filas ' + JSON.stringify(d.filas));
  await shot('1b_misiones');
  // por misiones, la salida 0 se abre derecho (sin dia en el medio) y al volver queda en esa fila
  d = await hasta(x => x.fila.id === 'libro' && x.fila.k === 0, 'Down');
  d = await abrirSalida();
  if (d && d.libro && d.libro.k === 0) ok('POR MISIONES: entrar abre el detalle de la salida'); else bad('POR MISIONES no abrio el contexto: ' + JSON.stringify(d && d.state));
  await tap('Escape');
  d = await hasta(x => x.state === 'campmenu');
  if (d && d.vista === 'libro' && d.orden === 'misiones' && d.fila.id === 'libro' && d.fila.k === 0) ok('ESC vuelve al libro POR MISIONES, sobre la misma salida');
  else bad('la vuelta del contexto: ' + JSON.stringify(d && { v: d.vista, o: d.orden, f: d.fila }));
  await tap('Left'); d = await L();
  if (d.orden === 'fechas' && d.filas.some(f => /^dia/.test(f))) ok('◄ ► de vuelta → POR FECHAS'); else bad('vuelta a POR FECHAS: ' + d.orden + ' ' + JSON.stringify(d.filas));

  for (let k = 0; k < 6; k++) {
    if (!toca(1 + (k >> 1))) continue;
    console.log(`\n${k + 2}. salida ${k + 1}:`);
    paso = 'salida ' + (k + 1);
    d = await marcarSalida(k);
    if (!d) { bad('no se pudo marcar la salida ' + k); continue; }
    d = await abrirSalida();
    if (!d || !d.libro || d.libro.k !== k) { bad('no abrio el contexto: ' + JSON.stringify(d)); continue; }
    ok(`contexto: ${d.escena} (${d.mision}, ${d.modo}, test=${d.test})`);
    if (k === 0) await shot('2_contexto');
    // DOS PUERTAS (autor, 13/10): ELEGI TU AVION solo aparece si la salida trae mas de un par avion +
    // carga distinto; si son todos iguales, el contexto despega derecho con el primero.
    d = await hasta(x => x.state === 'libroavion' || x.state === 'takeoff' || x.state === 'play', 'Return', 20);
    if (!d) { bad('el contexto no termino ni en ELEGI TU AVION ni en el despegue'); continue; }
    if (d.state === 'libroavion') {
      ok('ELEGI TU AVION');
      // se elige el SEGUNDO avion: asi se ve que la elegida va al mando y no la primera
      await tap('Down');
      if (k === 1) await shot('3_avion');
      await tap('Return');
      // (EL INVINCIBLE, 13/12: cada avion tiene sus propias hojas y se cuentan recien ahora)
      d = await hasta(x => x.state === 'takeoff' || x.state === 'play', 'Return', 25);
      if (!d) { bad('no despego'); continue; }
    } else ok('aviones iguales: despega derecho, sin elegir');
    const m = await js(`String(JSON.stringify((() => { const r = __librodbg(); return r; })()))`);
    ok(`despega: ${d.plane} · ${d.carga} · escuadron ${d.squad} · climax ${d.climax} · chancha ${d.chancha} · test=${d.test}`);
    if (d.test) bad('la salida real corre con el sello de PRUEBA');
    // 17/11: ya no todos PILOTO — pilotos generales (data/pilotos_generales.js), todos distintos
    if (d.pilotos.some(p => p === 'PILOTO') || new Set(d.pilotos).size !== d.pilotos.length) bad('pilotos: ' + d.pilotos.join(','));
    else ok('pilotos: ' + d.pilotos.join(', ') + ' · chapas: ' + d.chapas.join(', '));
    if (k === 2) { await sleep(2500); await shot('4_vuelo'); for (let i = 0; i < 40; i++) { win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'w' }); await sleep(100); } await shot('5_hud'); }
    // FIN: por la misma puerta del juego (el recuento → lo que pasó)
    await js('window.__finMision()');
    d = await hasta(x => x.state === 'epilogue');
    if (!d) { bad('al terminar no se conto lo que pasó'); continue; }
    ok('lo que pasó: ' + d.escena);
    // AL GANAR, DERECHO AL LIBRO (game.js: "al ganar se va derecho a donde iba el NO; el estado 'reintentar' queda sin
    // uso"). Si alguna vez vuelve a preguntar, NO (ESC) tambien vuelve al libro
    d = await hasta(x => x.state === 'reintentar' || x.state === 'campmenu', 'Return', 20);
    if (d && d.state === 'reintentar') { await sleep(500); await tap('Escape'); }
    d = await hasta(x => x.state === 'campmenu', null, 10);
    if (d && d.fila.id === 'libro' && d.fila.k === k && d.libro === null) ok('NO: vuelve al libro, sobre la misma salida');
    else bad('no volvio al libro: ' + JSON.stringify(d && { st: d.state, fila: d.fila, libro: d.libro }));
  }

  // UN DERRIBO NO CUENTA LO QUE PASÓ: pregunta REINTENTAR (23/11) y NO vuelve al libro
  if (!toca(3)) return fin();
  console.log('\n8. derribado:');
  paso = 'derribado';
  d = await marcarSalida(4);
  if (d) d = await abrirSalida();
  if (!d) bad('no se pudo abrir la salida del derribo');
  d = await hasta(x => x.state === 'libroavion' || x.state === 'takeoff' || x.state === 'play', 'Return', 20);
  if (d && d.state === 'libroavion') { await tap('Return'); await hasta(x => x.state === 'takeoff' || x.state === 'play', 'Return', 25); }
  // EL DESPEGUE LO HACE EL JUGADOR (core/despegue.js): gas a fondo hasta que levanta; sin gas se queda en la pista para siempre
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Shift' }); win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'w' });
  if (!await hasta(x => x.state === 'play', null, 30)) bad('con el gas a fondo no despego');
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'w' }); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Shift' });
  await js('window.__sealives && window.__sealives(1)');
  await js('window.__crash ? window.__crash() : null');
  d = await L();
  if (d.state === 'play') {
    // sin sonda de choque: el avion sin gas se cae solo al mar
    await hasta(x => x.state === 'dead', null, 25);
  }
  // (16/10, el autor: LO QUE PASÓ es solo si ganaste; perdida, la pantalla de derribo —con la explicacion
  // y la nota historica— y la tecla vuelve al libro, sobre la misma salida)
  d = await hasta(x => x.state === 'dead', null, 25);
  // (el pie con SI / NO sube despues del destrozo —DEATH_REVEAL— y hasta entonces ESC no hace nada: se insiste de a una)
  if (!d) bad('no hubo derribo');
  for (let i = 0; i < 12 && (d = await L()).state !== 'campmenu'; i++) { await sleep(900); await tap('Escape'); await sleep(400); }
  if (d && d.state === 'campmenu' && d.fila.id === 'libro' && d.fila.k === 4) ok('derribado → NO → vuelve al libro, sin lo que pasó');
  else bad('el derribo no volvio al libro: ' + (await L()).state);

  fin();
});

async function fin() {
  const pilas = await js('JSON.stringify((window.__errores || []).slice(0, 1))').catch(() => '[]');
  if (pilas !== '[]') console.log('   pila del primer error:\n' + JSON.parse(pilas)[0].pila);
  console.log('\nconsola:');
  if (errors.length) errors.slice(0, 5).forEach(e => bad(e)); else ok('sin errores');
  console.log(fails ? `\nFIXTURE LIBRO: FALLO (${fails})\n` : '\nFIXTURE LIBRO: OK\n');
  app.exit(fails ? 1 : 0);
}

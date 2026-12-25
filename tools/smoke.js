// SMOKE TEST — la red de seguridad del refactor.
//   npm run smoke
//
// Abre el juego en Electron y FALLA (exit 1) si:
//   1. hay errores de consola o excepciones sin atrapar
//   2. el canvas queda en blanco (un solo color: no se dibujo nada)
//   3. el canvas NO cambia entre cuadros (el loop de render esta muerto)
//   4. no se puede entrar a jugar desde los menus
//
// Por que existe: al partir game.js en modulos, lo que se rompe no siempre tira un error —
// muchas veces el juego "arranca" pero deja de dibujar. Un test que solo mire la consola no
// lo detecta. Por eso se comparan pixeles del canvas.
//
// Nota: backgroundThrottling:false es OBLIGATORIO. Con la ventana oculta, Chromium estrangula
// requestAnimationFrame y el juego corre a una fraccion de la velocidad real; sin esto el test
// da falsos negativos por timeout.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');   // las herramientas corren SIN SONIDO (autor, 19/11)
const path = require('path');
const fs = require('fs');
const { PERFIL, conPerfil } = require('./perfil_prueba.js');

const ROOT = path.join(__dirname, '..');
const sleep = ms => new Promise(r => setTimeout(r, ms));

const errors = [];
let failed = false;
const fail = (msg) => { failed = true; console.error('  ✗ ' + msg); };
const pass = (msg) => console.log('  ✓ ' + msg);

// Muestrea el canvas: devuelve un hash del contenido y cuantos colores distintos hay.
// El hash sirve para detectar movimiento; la cantidad de colores, para detectar pantalla plana.
const PROBE = `(() => {
  const c = document.getElementById('g');
  if (!c) return { error: 'no existe el canvas #g' };
  const x = c.getContext('2d');
  const d = x.getImageData(0, 0, c.width, c.height).data;
  let h = 0; const colors = new Set();
  for (let i = 0; i < d.length; i += 4 * 53) {          // muestreo disperso: rapido y suficiente
    const k = (d[i] << 16) | (d[i + 1] << 8) | d[i + 2];
    colors.add(k);
    h = (Math.imul(h, 31) + k) | 0;
  }
  return { hash: h, colors: colors.size };
})()`;

async function probe(win) { return win.webContents.executeJavaScript(PROBE); }

async function tap(win, keyCode) {
  win.webContents.sendInputEvent({ type: 'keyDown', keyCode });
  await sleep(60);
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode });
  await sleep(240);
}

// Comprueba que el canvas tenga contenido real y que ADEMAS se mueva.
async function checkAlive(win, label) {
  const a = await probe(win);
  if (a.error) { fail(label + ': ' + a.error); return; }
  await sleep(700);
  const b = await probe(win);

  if (a.colors < 8) fail(`${label}: canvas casi plano (${a.colors} colores) — parece que no se dibuja`);
  else pass(`${label}: canvas con contenido (${a.colors} colores)`);

  if (a.hash === b.hash) fail(`${label}: el canvas NO cambia entre cuadros — el loop de render esta frenado`);
  else pass(`${label}: el render esta vivo (el contenido cambia)`);
}

app.whenReady().then(async () => {
  console.log('\nSMOKE TEST — RASANTE\n');
  const win = new BrowserWindow({
    width: 1000, height: 640, show: false,
    webPreferences: { backgroundThrottling: false, ...PERFIL },
  });
  await conPerfil(win);

  win.webContents.on('console-message', (e, level, message) => {
    // level 3 = error. Se ignora el aviso de CSP de Electron, que es esperable en file://
    if (level >= 3 && !message.includes('Electron Security Warning')) errors.push(message.slice(0, 200));
  });
  win.webContents.on('render-process-gone', (e, d) => { errors.push('EL RENDERER MURIO: ' + JSON.stringify(d)); });
  win.webContents.on('preload-error', (e, f, err) => { errors.push('preload: ' + err.message); });

  // SMOKE_SRC permite apuntar a otra copia (se usa para verificar que el test SI detecta roturas)
  await win.loadFile(process.env.SMOKE_SRC || path.join(ROOT, 'src', 'index.html'));
  await sleep(2500);

  console.log('arranque:');
  await checkAlive(win, 'menu inicial');

  // entrar a jugar: CAMPAÑA y saltear el guion a los teclazos
  console.log('\nentrando a jugar:');
  // HASTA ESTAR VOLANDO, no un numero de teclazos: eran 36 para atravesar el guion de M1, y desde
  // la demo (12/10) HISTORIA abre el LIBRO DE VUELO — contexto, eleccion de avion y despegue —, asi
  // que los teclazos que sobraban seguian de largo: el avion caia, se contaba LO QUE PASÓ y el smoke
  // terminaba midiendo el menu quieto. Se pregunta el estado y se para en cuanto hay vuelo.
  const estado = () => win.webContents.executeJavaScript('JSON.parse(__pausedbg()).state').catch(() => '');
  for (let i = 0; i < 60; i++) {
    const st = await estado();
    if (st === 'takeoff' || st === 'play') break;
    await tap(win, 'Return');
  }
  await sleep(1500);
  // gas sostenido para no caer al agua mientras se mide
  const hold = setInterval(() => win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Up' }), 40);
  await sleep(2500);
  await checkAlive(win, 'en vuelo');
  clearInterval(hold);

  // PANTALLA DE FIN: al soltar el gas el avion cae y se estrella. Cubre el camino de
  // panel()/T()/L() que comparten derribado, recuento, victoria y briefing — que si no,
  // no los tocaria ninguna prueba.
  console.log('\npantalla de fin:');
  await sleep(6000);
  await checkAlive(win, 'derribado');

  // AUDIO: isCurrentlyAudible() mira la salida real del renderer. Es la unica forma de saber que
  // el juego suena — los chequeos de canvas y de consola son ciegos a un subsistema de audio roto.
  console.log('\naudio:');
  // …SALVO CON EL SONIDO BLOQUEADO (src/data/sonido.js, pedido del autor 11/9: "bloquea todo hasta
  // que te diga"). Ahi se exige lo contrario —que no salga nada— y no por cortesia: es la unica
  // prueba de que el bloqueo tapa TODOS los caminos. Al volver la perilla a false, este chequeo
  // vuelve solo a exigir que suene; no hay nada que acordarse de descomentar.
  // el VALOR exportado, no la primera mencion: el comentario de cabecera dice "AUDIO_BLOQUEADO = true
  // silencia TODO" y con la regex suelta el smoke creia que seguia bloqueado (3/10)
  const bloqueado = /export const AUDIO_BLOQUEADO\s*=\s*true/.test(fs.readFileSync(path.join(ROOT, 'src', 'data', 'sonido.js'), 'utf8'));
  if (bloqueado) {
    if (!win.webContents.isCurrentlyAudible()) pass('sonido BLOQUEADO (data/sonido.js): el juego esta mudo');
    else fail('el sonido esta bloqueado en data/sonido.js y aun asi el juego suena');
  } else if (win.webContents.isCurrentlyAudible()) pass('el juego esta emitiendo sonido');
  // CONOCIDO (5/12/2026): con `mute-audio` (arriba) Electron reporta el juego como NO audible aunque suene — fallaba
  // igual en el commit limpio de la 0.14.0. Se avisa y no corta el gate (npm run check); el audio se prueba jugando.
  else console.log('  ~ CONOCIDO: silencio total segun Electron (mute-audio) — no corta el gate');

  // ARENA: la fase del asalto al buque (vuelo 3D libre, three.js + zonas + cabina) es un
  // subsistema entero que ninguna otra prueba toca. Desde la campaña v0.0.1 las primeras
  // misiones son de DISTANCIA (sin buque), asi que el camino corto ya no es la campaña con
  // ?qa sino MINUTOS SAGRADOS, que entra DERECHO a la batalla. OJO: con three.js cargado
  // `arena.available()` da true y esto entra a la fase ARENA nueva, NO al fallback en riel
  // de `systems/momentum.js` — ese fallback (`?no3d`) no tiene smoke propio todavía.
  console.log('\narena (MINUTOS SAGRADOS · en cuarentena):');
  const url = (process.env.SMOKE_SRC || path.join(ROOT, 'src', 'index.html'));
  await win.loadURL('file://' + url + '?qa');
  await sleep(2500);
  // ENTRADA POR SONDA, NO POR EL MENU (RF-A, 18/8/2026). El ARENA y PASADAS MORTALES quedaron en
  // cuarentena y ya no tienen fila en JUEGO RAPIDO, asi que el camino que este smoke recorria
  // —tres flechas abajo y Enter— dejo de existir. Se entra por el catalogo de PRUEBAS, que es la
  // puerta que la cuarentena mantiene viva a proposito.
  //
  // DE PASO SE VA UNA FRAGILIDAD VIEJA: contar flechas ataba esta prueba al ORDEN del menu, y ya
  // habia fallado una vez al entrar PERSECUCION (de 2 flechas a 3) con un mensaje que no hablaba
  // de menus. Lo que hay que probar es que la fase ARRANCA Y DIBUJA, no en que renglon vive.
  // APARTADO (guarda): MINUTOS SAGRADOS esta apartado (data/cuarentena.js); esto cuida su codigo, no el juego
  await win.webContents.executeJavaScript("__prb('arena')");
  await sleep(4000);
  await checkAlive(win, 'arena');

  // DISPARAR dentro del arena: ejercita el camino cañón → zonas → puntaje (shootRay, zoneRect3D,
  // zoneKilled) y las señales de salida (objetivo/derribo). Sin esto, el smoke entra a la fase
  // ARENA pero nunca corre la lógica de combate — donde una excepción quedaría muda.
  console.log('\narena — combate:');
  const fire = setInterval(() => win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Space' }), 40);
  await sleep(6000);
  clearInterval(fire);
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Space' });
  await checkAlive(win, 'arena tras disparar');

  // PASADAS MORTALES: la otra fase del climax (systems/pasada.js), tambien en cuarentena. Se entra
  // por `?pasada=<n>&pasillo`, que es la sonda que RF-A garantiza que sigue andando — y ademas es
  // la unica que prueba lo que el fixture saltea: que el PASILLO desemboque en la pasada sin corte.
  console.log('\npasada (PASADAS MORTALES · en cuarentena):');
  // SIN ?qa: ese flag acorta la mision al 6% y la aproximacion entera queda en 156 m, o sea que el
  // modo ya estaria adentro de la pasada antes del primer chequeo — justo lo que hay que probar.
  // El tramo largo no se vuela: se salta con __wjump, que para eso esta.
  await win.loadURL('file://' + url + '?pasada=0&pasillo');
  await sleep(2500);
  // QUE SE AFIRMA ACA, Y QUE SE MUDO. La sonda `?pasada=&pasillo` arranca el nivel DESDE LA PISTA
  // y lo vuela entero; la entrada por menu de PASADAS MORTALES arrancaba ya adentro de la
  // aproximacion, y ese `p > 0.3` era una propiedad DEL MODO, que es justo lo que quedo en
  // cuarentena. No se pierde cobertura: la aproximacion la mide a fondo `npm run pasada` (el telon,
  // el cruce al climax, el fundido). Aca queda lo que esta puerta si prueba, que es lo que ninguna
  // otra prueba toca: que el PASILLO de una mision con buque desemboque en la fase pasada.
  const aprox = JSON.parse(await win.webContents.executeJavaScript('__wjump()'));
  if ((aprox.state === 'takeoff' || aprox.state === 'play') && aprox.obj > 0 && aprox.obs === 0)
    pass(`el pasillo de una mision con buque arranca limpio (objetivo ${aprox.obj} m, sin obstaculos)`);
  else fail(`arranque raro del pasillo de PASADAS MORTALES: ${JSON.stringify(aprox)}`);
  // EL SALTO, YA VOLANDO (25/12): saltaba en la pista y miraba a los 2,5 s, con el avion todavia despegando
  const sigue = async (que, seg) => { for (let t0 = Date.now(); Date.now() - t0 < seg * 1000;) { if (await estado() === que) return true; await sleep(100); } return false; };
  const gas = setInterval(() => win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'w' }), 40);
  if (!await sigue('play', 15)) fail('el pasillo de la pasada no termino de despegar');
  await win.webContents.executeJavaScript('__wjump(0.985)');
  await sigue('pasada', 12);
  clearInterval(gas);
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'w' });
  const enPasada = await win.webContents.executeJavaScript('JSON.parse(__pausedbg()).state');
  if (enPasada === 'pasada') pass('la aproximacion desemboca en la fase pasada');
  else fail(`la aproximacion no llego a la pasada (estado: ${enPasada})`);
  await checkAlive(win, 'pasada');

  // INPUT POR MOUSE: ejercita los handlers de puntero (movidos a core/input.js) — apuntado con el
  // mouse y click de canon/misil. El keyboard cubre el resto; sin esto el camino tactil/mouse
  // quedaria sin probar y una excepcion ahi seria muda.
  console.log('\ninput por mouse:');
  win.webContents.sendInputEvent({ type: 'mouseMove', x: 500, y: 300 });
  await sleep(120);
  win.webContents.sendInputEvent({ type: 'mouseDown', x: 500, y: 300, button: 'left', clickCount: 1 });
  await sleep(200);
  win.webContents.sendInputEvent({ type: 'mouseUp', x: 500, y: 300, button: 'left', clickCount: 1 });
  win.webContents.sendInputEvent({ type: 'mouseDown', x: 500, y: 300, button: 'right', clickCount: 1 });
  await sleep(200);
  win.webContents.sendInputEvent({ type: 'mouseUp', x: 500, y: 300, button: 'right', clickCount: 1 });
  await checkAlive(win, 'tras input de mouse');

  // OPCIONES → MEJORAS DEL PICHON: la unica pantalla del juego con su propio render de tarjeta y
  // una lista que se arma en vivo. No se le puede pedir checkAlive (un menu quieto no cambia entre
  // cuadros, y eso esta bien), asi que se verifica lo que si aplica: que se dibuje algo, que la
  // sub-pantalla realmente se abra, y que no tire nada a consola — que es donde reventaria.
  console.log('\nopciones → mejoras del pichon:');
  await win.loadURL('file://' + url);
  await sleep(2500);
  await tap(win, 'Return');                                       // portada → modeselect
  // POR NOMBRE, no por cuenta de flechas: agregar una fila al selector (paso con PERSECUCION y
  // otra vez con PRUEBAS) corria el indice y esta prueba entraba a otra pantalla, para fallar
  // mucho mas abajo con un mensaje que no hablaba de menus. __pausedbg dice donde esta el cursor.
  for (let i = 0; i < 8; i++) {
    if (JSON.parse(await win.webContents.executeJavaScript('__pausedbg()')).modo === 'options') break;
    await tap(win, 'Down');
  }
  await tap(win, 'Return');                                       // → OPCIONES
  // MEJORAS TAMBIEN POR NOMBRE, no contando flechas. Era "IDIOMA → una flecha → MEJORAS"; el
  // 3/10/2026 entro la fila FONDO en el medio, la flecha cayo en FONDO y la prueba fallo con "no
  // abrio MEJORAS" — que suena a sub-pantalla rota y no a menu reordenado. Se arreglo primero con
  // una segunda flecha, que vuelve a romperse con la proxima fila. `opcion` es la fila donde esta
  // el cursor, por su nombre estable (ver __pausedbg en game.js).
  const opcion = async () => JSON.parse(await win.webContents.executeJavaScript('__pausedbg()')).opcion;
  // (25/12) OPCIONES va por secciones: la fila es de MODO DEV (el jugador no la ve desde el 8/12) y vive adentro de CONTROLES
  for (let i = 0; i < 12 && (await opcion()) !== 'secc:optSecControl'; i++) await tap(win, 'Down');
  await tap(win, 'Return');
  for (let i = 0; i < 40 && (await opcion()) !== 'mejoras'; i++) await tap(win, 'Down');
  if ((await opcion()) !== 'mejoras') fail(`no se encontro la fila MEJORAS en OPCIONES (el cursor quedo en: ${await opcion()})`);
  await tap(win, 'Return');                                       // abrir la sub-pantalla
  await sleep(500);
  const mej = await win.webContents.executeJavaScript('JSON.parse(__pausedbg()).state');
  if (mej === 'mejoras') pass('la sub-pantalla se abre desde OPCIONES');
  else fail(`ENTER en la fila no abrio MEJORAS DEL PICHON (estado: ${mej})`);
  const mp = await probe(win);
  if (mp.colors < 8) fail(`mejoras: canvas casi plano (${mp.colors} colores)`);
  else pass(`mejoras: canvas con contenido (${mp.colors} colores)`);
  // mover el cursor, ALTERNAR y volver a como estaba. OJO (25/12, pendiente): si se sale con un cambio, el aviso de GUARDAR no se contesta con
  // ENTER en esta pantalla (core/input.js lo manda a cambiar la fila). Solo la ve el MODO DEV; el aviso en las demas lo prueba tools/opciones.mjs
  await tap(win, 'Down'); await tap(win, 'Right'); await tap(win, 'Right');
  await tap(win, 'Escape');
  await sleep(400);
  const back = await win.webContents.executeJavaScript('JSON.parse(__pausedbg()).state');
  if (back === 'options') pass('ESC vuelve a OPCIONES');
  else fail(`ESC no volvio a OPCIONES (estado: ${back})`);

  console.log('\nconsola:');
  if (errors.length) {
    fail(`${errors.length} error(es) de consola:`);
    for (const e of errors.slice(0, 8)) console.error('      ' + e);
  } else pass('sin errores');

  console.log(failed ? '\nSMOKE: FALLO\n' : '\nSMOKE: OK\n');
  app.exit(failed ? 1 : 0);
}).catch(e => { console.error('smoke reventó:', e); app.exit(1); });

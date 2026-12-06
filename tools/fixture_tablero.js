// PRUEBA AUTOMATICA DEL TABLERO (30/11, el autor, con la captura del Super Etendard: "BUG, el radar esta encimado.
// Hace por favor tests de todo esto. Completo.").
//   npm run tablero                       ·  TABLERO_SHOTS=/tmp/x npm run tablero   (deja una captura por caso)
//
// QUE MIRA: vuela de verdad cada avion en cada modo y, con los relojes YA dibujados, pide las cajas de todo lo que el
// tablero pinto en ese cuadro (`__placasHud`, las mismas que usa el velo de noche). Exige:
//   1. NADA SE PISA: ningun reloj de la fila de abajo se encima con otro (ni con el radar, que es lo que se rompio)
//   2. TODO ADENTRO: ninguna caja de la fila se sale de la pantalla
//   3. EL RADAR ESTA: el avion que lleva radar propio tiene su reloj dibujado, y el que no, no
//   4. LA FILA ES UNA SOLA: todos los relojes de abajo apoyan en el mismo renglon (misma y, mismo alto)
// CASOS: POR LA PATRIA con los 26 aviones (pasillo, con la brujula), EL SOBREVUELO DE LAS ISLAS con los mismos 26
// (brujula, termometro y radar a la vez: el caso mas cargado) el tutorial y las salidas del LIBRO DE VUELO con cada avion.
// Corre aparte de `npm run check` (como misiones): son unos minutos de juego real.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');   // las herramientas corren SIN SONIDO (autor, 19/11)
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
const OUT = process.env.TABLERO_SHOTS || '';
// TABLERO_SOLO=libro,tutorial (30/11): solo esas secciones (patria, islas, tutorial, libro)
const SOLO = (process.env.TABLERO_SOLO || '').split(',').filter(Boolean);
const toca = s => !SOLO.length || SOLO.includes(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const errors = [];
let win, fails = 0, casos = 0;
const bad = m => { console.error('   ✗ ' + m); fails++; };
// una sonda que tira un error en el juego no corta la prueba: se anota como falla y sigue con el caso siguiente
const js = s => win.webContents.executeJavaScript(`(() => { try { ${/;/.test(s) ? s : 'return (' + s + ');'} } catch (e) { return Promise.reject(new Error(String(e && e.stack || e).split('\\n').slice(0, 4).join(' | '))); } })()`).catch(e => { bad(`la sonda tiro un error: ${s.slice(0, 80)} (${e.message.slice(0, 400)})`); return null; });
const W = 320;   // la grilla de diseño del tablero (hud.js trabaja en 320 de ancho)
const RADAR = ['supere', 'neptune', 'dagger', 'mirage'];   // data/radar_propio.js AVIONES
const PIL = 30;   // la columna del piloto (MARGEN 4 + la cara 26): lo de ahi va apilado a proposito (nombre y cara)

// la misma caja anotada dos veces en el cuadro (la cara del piloto se anota al dibujar la placa y otra vez con el nombre)
// es UNA caja, no dos encimadas
const dedup = p => p.filter((c, i) => p.findIndex(d => d.x === c.x && d.y === c.y && d.w === c.w && d.h === c.h) === i);
const solapa = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) *
  Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

async function esperarPlay(ms = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const st = JSON.parse(await js('__pausedbg()')).state;
    if (st === 'play') return true;
    if (st === 'dificultad') { win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Return' }); await sleep(60); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Return' }); }
    await sleep(150);
  }
  return false;
}

/** Mira el tablero del cuadro actual. `avion` es la key del avion que vuela. */
async function revisar(caso, avion) {
  casos++;
  const ts = [];
  // varias muestras: algunos relojes aparecen y se van (el cañon al calentarse, la salud al golpe)
  for (let k = 0; k < 4; k++) { await sleep(250); const r = await js('__placasHud()'); if (r) ts.push(dedup(JSON.parse(r))); }
  if (!ts.length) { bad(`${caso}: no se pudo leer el tablero`); return; }
  const todas = ts.flat();
  const filaY = Math.max(...todas.map(c => c.y));
  let malo = false;
  for (const p of ts) {
    const fila = p.filter(c => c.y + c.h > filaY - 1);   // lo que apoya en el renglon de abajo
    for (let i = 0; i < fila.length; i++) for (let j = i + 1; j < fila.length; j++) {
      const s = solapa(fila[i], fila[j]);
      if (s > 1) { bad(`${caso}: dos relojes de la fila se pisan (${JSON.stringify(fila[i])} y ${JSON.stringify(fila[j])}, ${s.toFixed(0)} px²)`); malo = true; }
    }
    for (const c of fila) {
      if (c.x < 0 || c.x + c.w > W + 0.5) { bad(`${caso}: un reloj se sale de la pantalla (${JSON.stringify(c)})`); malo = true; }
      if (Math.abs(c.y + c.h - (filaY + fila.find(f => f.y === filaY).h)) > 0.5 && c.y >= filaY) { bad(`${caso}: un reloj fuera del renglon (${JSON.stringify(c)})`); malo = true; }
    }
    // (el renglon es la y que mas se repite entre los relojes de 26 de abajo; filaY puede ser el pie del estante)
    const ys = p.filter(c => c.w === 26 && c.h === 26 && c.y > 90).map(c => c.y);
    const renglon = ys.sort((a, b) => ys.filter(v => v === b).length - ys.filter(v => v === a).length)[0] ?? filaY;
    // NADA ARRIBA DE LA FILA (6/12, el autor: "NO PUEDE HABER UN INDICADOR ARRIBA DE OTRO… en ningun modo de nada de
    // nada"): fuera de la columna del piloto, ninguna caja (que no sea un cartel) en los 60 de arriba del renglon. El radar
    // va EN la fila, en el lugar de la brujula (la brujula, chica, en la esquina de la salud)
    for (const c of p) {
      if (c.cartel || c.x + c.w <= PIL || c.y >= renglon || c.y + c.h <= renglon - 60) continue;
      bad(`${caso}: un indicador ARRIBA de la fila (${JSON.stringify(c)})`); malo = true;
    }
    // ademas, NADA del tablero (fila o arriba) se encima de mas con otra cosa del tablero
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) {
      const s = solapa(p[i], p[j]);
      if (s > 0.25 * Math.min(p[i].w * p[i].h, p[j].w * p[j].h)) { bad(`${caso}: dos cajas del tablero encimadas (${JSON.stringify(p[i])} y ${JSON.stringify(p[j])})`); malo = true; }
    }
    if (malo) break;
  }
  // EL RADAR: un reloj cuadrado de 26 en la fila o arriba de la brujula — se pregunta al juego si lo lleva
  const tiene = await js('typeof __radarP === "function" ? __radarP() : null');
  if (tiene !== null && !!tiene !== RADAR.includes(avion)) { bad(`${caso}: radar ${tiene ? 'dibujado' : 'ausente'} y el avion ${RADAR.includes(avion) ? 'lo lleva' : 'no lo lleva'}`); malo = true; }
  if (OUT) fs.writeFileSync(path.join(OUT, caso.replace(/[^\w-]+/g, '_') + '.png'), (await win.webContents.capturePage()).toPNG());
  if (!malo) console.log(`   ✓ ${caso}`);
}

app.whenReady().then(async () => {
  console.log('\nPRUEBA AUTOMATICA — EL TABLERO: nada encimado, en todos los aviones y modos\n');
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  win = new BrowserWindow({ width: 1280, height: 720, show: false, webPreferences: { backgroundThrottling: false } });
  win.webContents.on('console-message', (e, l, m) => { if (l >= 3 && !m.includes('Security Warning')) errors.push(m.slice(0, 300)); });
  win.webContents.on('render-process-gone', (e, d) => errors.push('EL RENDERER MURIO: ' + JSON.stringify(d)));
  await win.loadURL('file://' + path.join(ROOT, 'src', 'index.html'));
  // sin apodo el juego se queda pidiendolo (render/arranque.js): uno de prueba y a recargar
  await js(`localStorage.getItem('rasante_nombre') || localStorage.setItem('rasante_nombre', 'PRUEBA')`);
  await win.reload(); await sleep(2600);
  for (const s of ['__placasHud', '__avion', '__patria', '__sobrevuelo', '__mision']) {
    if (!await js(`typeof window.${s} === 'function'`)) { console.error(`   ✗ falta la sonda ${s}`); app.exit(1); return; }
  }
  const N = JSON.parse(await js(`JSON.stringify(Array.from({ length: 200 }, (_, i) => __avion(i)).filter((k, i, a) => a.indexOf(k) === i))`));
  const gas = () => win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'w' });

  if (toca('patria')) {
    console.log(`1. POR LA PATRIA (pasillo), ${N.length} aviones:`);
    for (let i = 0; i < N.length; i++) {
      await js(`__avion(${i}); __patria()`);
      if (!await esperarPlay()) { bad(`PATRIA ${N[i]}: no llego a volar`); continue; }
      await js('__czalto(30)'); gas();
      await revisar(`PATRIA ${N[i]}`, N[i]);
      await js('__czalto(null)');
    }
  }

  if (toca('islas')) {
    console.log(`\n2. SOBREVUELO DE LAS ISLAS, ${N.length} aviones:`);
    for (let i = 0; i < N.length; i++) {
      await js(`__avion(${i}); __sobrevuelo(${i})`);
      if (!await esperarPlay()) { bad(`ISLAS ${N[i]}: no llego a volar`); continue; }
      gas();
      await revisar(`ISLAS ${N[i]}`, N[i]);
    }
  }
  // (30/11, el autor: "las misiones de la campaña vieja es al pedo"): fuera; lo que se juega es el LIBRO (5)

  // 3. EL TUTORIAL (30/11): las cuatro etapas, retomadas en un paso de practica (con su foco agrandado encima)
  if (toca('tutorial')) {
    const TUT = [[0, 4], [1, 2], [2, 1], [3, 1]];
    console.log(`\n3. EL TUTORIAL (${TUT.length} etapas):`);
    for (const [k, desde] of TUT) {
      await js(`__tutorial(${k}, ${desde})`);
      if (!await esperarPlay()) { bad(`TUTORIAL ${k + 1}: no llego a volar`); continue; }
      await sleep(2500); gas();
      await revisar(`TUTORIAL ${k + 1}`, 'a4b');
    }
  }

  // 4. EL LIBRO DE VUELO (30/11, el autor: "jugue la Sheffield y estaba mal"): cada salida con cada uno de sus aviones,
  // despegando como en el juego (`__libroVolar`); se mira ya en el aire
  if (toca('libro')) {
    const LIB = JSON.parse(await js(`JSON.stringify((window.__libroSalidas ? __libroSalidas() : []))`));
    console.log(`\n4. EL LIBRO DE VUELO (${LIB.length} salidas):`);
    for (const s of LIB) for (let av = 0; av < s.aviones.length; av++) {
      await js(`__libroVolar(${JSON.stringify(s.id)}, ${av})`);
      if (!await esperarPlay(40000)) { bad(`LIBRO ${s.id} ${s.aviones[av]}: no llego a volar`); continue; }
      gas(); await sleep(1500);
      await revisar(`LIBRO ${s.id} ${s.aviones[av]}`, s.aviones[av]);
    }
  }
  console.log('\nconsola:');
  if (errors.length) { bad(`${errors.length} error(es):`); errors.slice(0, 8).forEach(e => console.error('     ' + e)); }
  else console.log('   ✓ sin errores');
  console.log(fails ? `\nTABLERO: ${fails} FALLA(S) en ${casos} casos\n` : `\nTABLERO: OK (${casos} casos)\n`);
  app.exit(fails ? 1 : 0);
});

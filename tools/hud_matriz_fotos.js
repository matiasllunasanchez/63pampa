// LA MATRIZ DEL HUD EN ELECTRON (17/12/2026): lo que tools/hud_matriz.mjs no alcanza en Node — LAS ISLAS (el mundo sale de un
// Worker) y la etapa 4 del tutorial — y la HOJA DE CAPTURAS del peor caso, con el juego de verdad.
//   npm run hud:fotos                       ·  HUD_FOTOS=docs/auditoria_ui/hud_matriz npm run hud:fotos (deja las capturas)
// En cada caso fuerza el peor HUD (hud.js `__hudForzar`: alarma a tope, la pestaña del radar con bajada, el radar, el SEA CAT,
// AMENAZA al maximo, la pirueta, la escuadrilla de 8 con todas las lenguetas, los Mirage del Peru) y pide las cajas
// (`__cajasHud`): falla si dos zonas distintas se pisan o si la escuadrilla se aprieta, como la de Node.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');
const path = require('path'), fs = require('fs');
const ROOT = path.join(__dirname, '..'), OUT = process.env.HUD_FOTOS || '';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let win, fallas = 0;
const js = s => win.webContents.executeJavaScript(s);

const FORZAR = `(() => {
  __hudForzar.h = { estrellas: 4, busqueda: true, seawolf: { dentro: true, fase: 'salva', tipo: 'cat', nombre: 'SEA CAT', u: 1 },
    oleada: { nivel: 1, n: 9, frac: 1, max: true }, suelto: true, enPista: false };
  window.__ola = 7; __hudForzar.run = r => ({ detection: 0.8, radarWave: window.__ola, peruHud: PERU ? { mir: [{ vivo: true, hp: 1 }, { vivo: true, hp: 0.2 }], queda: 0.5 } : null,
    pirueta: { txt: 'MORTAL', salvo: true, t: r.t - 1 },
    derribadoTag: { n: 0, t: performance.now() / 1000 - 0.5, nombre: 'HALCON 1' },
    tagsAvion: [{ n: 4, txt: 'VUELVE A LA BASE', col: '#e8a33d', t: performance.now() / 1000 - 0.5 }] });
  __hudCartel('ZONA RADAR', null, 'CON BAJADA DE DOS RENGLONES', { pestana: 'radar' });
  __hudCartel('TE DETECTÓ EL RADAR', '#e0503a', 'TE DISPARAN DESDE EL BUQUE', { pestana: 'alarmas' });
  __golpeFalla([1, 2, 3], 8, true);
})()`;

async function esperarPlay(ms = 20000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) {
    const st = JSON.parse(await js('__pausedbg()')).state;
    if (st === 'play') return true;
    if (st === 'takeoff') {   // (despega a mano: gas y ENTER, como el jugador)
      win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'w' });
      win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Return' }); await sleep(60); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Return' });
    }
    if (st === 'dificultad') { win.webContents.sendInputEvent({ type: 'keyDown', keyCode: 'Return' }); await sleep(60); win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'Return' }); }
    await sleep(150);
  }
  console.error('     (quedo en ' + JSON.parse(await js('__pausedbg()')).state + ')');
  return false;
}
const caja = b => `[${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)}]`;
function choques(c) {
  const mal = [];
  for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) {
    const a = c[i], b = c[k];
    if (a.id === b.id || !(a.w > 0 && a.h > 0 && b.w > 0 && b.h > 0)) continue;
    const s = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    if (s > 1) mal.push(`${a.id}${caja(a)} × ${b.id}${caja(b)}`);
  }
  return [...new Set(mal)];
}
async function caso(nombre, arrancar, peru) {
  await js('__hudForzar.h = null; __hudForzar.run = null;');
  await js('window.__trailerInmortal = true; 0');   // (que no lo bajen mientras se mira el HUD)
  await js(arrancar);
  if (!await esperarPlay()) { console.error(`   ✗ ${nombre}: no llego a volar`); fallas++; return; }
  win.webContents.sendInputEvent({ type: 'keyUp', keyCode: 'w' });
  await sleep(2500);
  await js('setInterval(() => window.__alto && __alto(60), 100); 0');
  await js(`var PERU = ${peru}; ${FORZAR}`);
  // LA OLEADA SUBE A x4 con las cuatro alarmas prendidas (19/12): se miran TODOS los cuadros, que una placa al deslizarse no tape una
  // baliza. Va aca y no solo en tools/hud_matriz.mjs: en Node las letras miden otra cosa, y la caja del x4 caia en otro lado
  await sleep(700);
  await js(`window.__tapadas = {}; (function mira() { if (!window.__tapadas) return; for (const b of __balizasTapadas()) __tapadas[Math.round(b.x) + ',' + Math.round(b.y)] = 1; requestAnimationFrame(mira); })(); window.__ola = 10; 0`);
  await sleep(1500);
  const tapadas = JSON.parse(await js('(() => { const t = JSON.stringify(Object.keys(__tapadas)); window.__tapadas = null; return t; })()'));
  const c = JSON.parse(await js('JSON.stringify(__cajasHud())')), p = await js('__squadPaso()');
  const mal = choques(c).concat(tapadas.map(t => 'una placa tapa la alarma de ' + t));
  if (p.paso !== p.lleno) mal.push(`escuadrilla apretada (${p.paso} de ${p.lleno})`);
  for (const b of c) if (b.w > 0 && b.h > 0 && (b.x < -0.5 || b.y < -0.5 || b.x + b.w > 320.5 || b.y + b.h > 180.5)) mal.push(`se sale de la pantalla: ${b.id}${caja(b)}`);
  // LA CABINA, CON LAS PLACAS DE AFUERA (19/12): las mismas cajas en el mismo lugar, y nada encima de nada
  const comunes = l => ['alerta', 'radar', 'seawolf', 'avisoAlarmas'].map(id => id + l.filter(b => b.id === id).map(caja).join('')).join(' ');
  const AVISO = "__hudCartel('TE DETECTÓ EL RADAR', '#e0503a', 'TE DISPARAN DESDE EL BUQUE', { pestana: 'alarmas' }); 0";
  await js(AVISO); await sleep(500);
  const af = JSON.parse(await js('JSON.stringify(__cajasHud())'));
  await js(`__primeraPersona(true); ${AVISO}`); await sleep(600);
  const cab = JSON.parse(await js('JSON.stringify(__cajasHud())'));
  if (comunes(cab) !== comunes(af)) mal.push(`cabina distinta de afuera: ${comunes(cab)} / ${comunes(af)}`);
  mal.push(...choques(cab).map(t => 'en la cabina: ' + t));
  if (OUT) { const d = await js("document.getElementById('g').toDataURL('image/png')"); fs.writeFileSync(path.join(OUT, 'cabina_' + nombre.replace(/[^a-z0-9]+/gi, '_').toLowerCase() + '.png'), Buffer.from(d.split(',')[1], 'base64')); }
  await js('__primeraPersona(false); 0');
  console.log(`${mal.length ? '   ✗' : '   ✓'} ${nombre}${mal.length ? ': ' + mal.join(', ') : ''}`);
  fallas += mal.length ? 1 : 0;
  if (OUT) {
    const d = await js("document.getElementById('g').toDataURL('image/png')");
    fs.writeFileSync(path.join(OUT, nombre.replace(/[^a-z0-9]+/gi, '_').toLowerCase() + '.png'), Buffer.from(d.split(',')[1], 'base64'));
  }
}
app.whenReady().then(async () => {
  if (OUT) fs.mkdirSync(OUT, { recursive: true });
  win = new BrowserWindow({ width: 1280, height: 720, show: false, webPreferences: { backgroundThrottling: false } });
  await win.loadFile(path.join(ROOT, 'src/index.html'), { query: { prod: '1' } });
  await sleep(2500);
  const SOLO = process.env.HUD_SOLO ? new RegExp(process.env.HUD_SOLO, 'i') : null;
  const CASOS = [
    ['CICLO Dagger', "__cfgset('vert','gas'); __ciclo('dagger','cycle')", true],
    ['CICLO Super Etendard', "__cfgset('vert','gas'); __ciclo('supere','cycle')", false],
    ['POR LA PATRIA A-4B', '__avion(0); __patria()', true],
    ['LAS ISLAS A-4B', "__avion(0); __sobrevuelo(0)", true],
    ['LAS ISLAS Dagger', "(() => { for (let i = 0; i < 40; i++) if (__avion(i) === 'dagger') return __sobrevuelo(i); })()", false],
    ['TUTORIAL 4', '__tutorial(3, 1)', false],
  ];
  for (const [n, a, p] of CASOS) if (!SOLO || SOLO.test(n)) await caso(n, a, p);
  console.log(fallas ? `\n${fallas} casos con el HUD pisado` : '\nTODO LIMPIO');
  app.exit(fallas ? 1 : 0);
});

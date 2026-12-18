// LOS LOGROS DE STEAM, PARA CARGAR A MANO EN STEAMWORKS (18/12/2026, src/data/logros.js):
//   npx electron tools/logros_run.js
// Abre tools/logros_iconos.html oculto y deja en steam/logros/:
//   - <API>_ACHIEVED.png y <API>_UNACHIEVED.png, 256x256 (los nombres que pide la carga en bloque de Steamworks);
//   - LISTA.md: por logro, API name, nombre ES/EN, descripcion ES/EN y si va oculto.
// Son PNG y no webp: Steamworks no acepta webp. Falla (codigo 1) si un logro apunta a una estampita que no existe, le
// falta el ingles o su icono sale vacio.
const { app, BrowserWindow } = require('electron');
app.commandLine.appendSwitch('mute-audio');   // las herramientas corren SIN SONIDO (autor, 19/11)
const path = require('path');
const fs = require('fs');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'steam', 'logros');

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 400, height: 400, show: false, webPreferences: { backgroundThrottling: false } });
  const errores = [];
  win.webContents.on('console-message', ev => { if (ev.level === 'error') errores.push(ev.message); });
  await win.loadFile(path.join(__dirname, 'logros_iconos.html'));
  let code = 0;
  try {
    for (let i = 0; i < 100 && !(await win.webContents.executeJavaScript('!!window.__listo')); i++) await new Promise(r => setTimeout(r, 100));
    const filas = await win.webContents.executeJavaScript('__logros()');
    fs.mkdirSync(OUT, { recursive: true });
    for (const f of fs.readdirSync(OUT)) if (/_(UN)?ACHIEVED\.png$/.test(f)) fs.unlinkSync(path.join(OUT, f));
    const mal = [];
    const png = url => Buffer.from(url.split(',')[1], 'base64');
    for (const f of filas) {
      if (f.falta) { mal.push(f.api + ': no existe la estampita ' + (f.estampita || f.icono)); continue; }
      if (!f.nombre.en) mal.push(f.api + ': falta el nombre en ingles de "' + f.nombre.es + '" (data/en/)');
      if (f.vacio) mal.push(f.api + ': el icono salio vacio');
      fs.writeFileSync(path.join(OUT, f.api + '_ACHIEVED.png'), png(f.logrado));
      fs.writeFileSync(path.join(OUT, f.api + '_UNACHIEVED.png'), png(f.sinLograr));
    }
    const celda = s => String(s || '').replace(/\|/g, '\\|');
    const lineas = [
      '# Logros de Steam: la lista para Steamworks',
      '',
      `Generada por \`npx electron tools/logros_run.js\` desde \`src/data/logros.js\`. **No se edita a mano**: se cambia logros.js y se vuelve a generar.`,
      '',
      `${filas.length} logros (tope de Steam para una app nueva: 100). Íconos al lado: \`<API>_ACHIEVED.png\` y \`<API>_UNACHIEVED.png\`, 256×256.`,
      '',
      'Cómo se carga (Steamworks → RASANTE → *Stats y logros* → *Logros*), ver `steam/LEEME.md`.',
      '',
      '| # | API name | Nombre (ES) | Descripción (ES) | Name (EN) | Description (EN) | Oculto | Estampita |',
      '|---|---|---|---|---|---|---|---|',
      ...filas.map((f, i) => `| ${i + 1} | \`${f.api}\` | ${celda(f.nombre.es)} | ${celda(f.desc.es)} | ${celda(f.nombre.en)} | ${celda(f.desc.en)} | ${f.oculto ? 'sí' : ''} | ${f.estampita ? '`' + f.estampita + '`' : '(ícono de `' + f.icono + '`)'} |`),
      '',
    ];
    fs.writeFileSync(path.join(OUT, 'LISTA.md'), lineas.join('\n'));
    console.log(`logros: ${filas.length} → steam/logros/ (LISTA.md + ${filas.length * 2} PNG)`);
    if (mal.length) { console.error('PROBLEMAS:\n  ' + mal.join('\n  ')); code = 1; }
  } catch (e) {
    console.error('logros: fallo', e && e.message, '\n', errores.join('\n'));
    code = 1;
  }
  app.exit(code);
});

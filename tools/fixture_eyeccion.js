// LA EYECCION EN LAS ISLAS SE VE (20/12, el autor: "Eyección en ISLAS no se ve al piloto"). Corre el juego de verdad, vuela, se eyecta y
// cuenta cuanto tiempo se DIBUJO la hoja del piloto adentro de la pantalla (espia drawImage: que el objeto exista no prueba
// que se pinte — ese era el error). Afuera y desde la cabina, y a baja altura. Sin ventana y sin sonido.
//   npx electron tools/fixture_eyeccion.js          REPO=/otra/copia para medir otro arbol
const { app, BrowserWindow } = require('electron'); const path = require('path'), os = require('os'), fs = require('fs');
const REPO = process.env.REPO || path.join(__dirname, '..'), MINIMO = 2.5;
const CASOS = [['afuera', 60, false], ['cabina', 60, true], ['bajo', 12, false]];
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eyec-'));
// (el espia va ANTES que el juego: render/delante.js se guarda el drawImage de fabrica al cargar y puesto despues no se enteraba, 23/12)
const ESPIA = path.join(tmp, 'espia.js');
fs.writeFileSync(ESPIA, `window.__vis = [];
    (() => { const d = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (i, ...a) {
        if (this.canvas.id === 'g' && i && /eyectado/.test(i.src || '') && this.globalAlpha > 0.5) { const m = this.getTransform(), k = a.length > 4 ? 4 : 0, x = a[k], y = a[k + 1];
          const c = m.transformPoint({ x: x + (a[k + 2] || 0) / 2, y: y + (a[k + 3] || 0) / 2 });
          if (c.x > 0 && c.x < this.canvas.width && c.y > 0 && c.y < this.canvas.height) window.__vis.push(performance.now()); }
        return d.call(this, i, ...a); }; })();`);
app.commandLine.appendSwitch('mute-audio'); app.setPath('userData', tmp); app.on('window-all-closed', () => {});
const zz = ms => new Promise(r => setTimeout(r, ms));
async function caso([n, alto, cabina]) {
  const w = new BrowserWindow({ width: 1280, height: 720, show: false, webPreferences: { backgroundThrottling: false, preload: ESPIA, contextIsolation: false, sandbox: false } });
  const ev = s => w.webContents.executeJavaScript(s), st = () => ev('JSON.parse(__pausedbg()).state');
  await w.loadFile(path.join(REPO, 'src/index.html'), { query: { prod: '1' } });
  await zz(2500); await ev('__sobrevuelo(0)');
  for (let i = 0; i < 160 && await st() !== 'play'; i++) { for (const type of ['keyDown', 'keyUp']) { w.webContents.sendInputEvent({ type, keyCode: 'Return' }); await zz(60); } await zz(200); }
  await zz(2500);
  if (cabina) { await ev('__primeraPersona(true); 0'); await zz(1200); }
  // se lo sostiene en el aire hasta que salta; desde ahi, el avion vacio hace lo suyo
  await ev(`window.__trailerInmortal = true; window.__al = setInterval(() => __alto(${alto}), 16); window.__vis = []; window.__chau = null;
    window.__vr = setInterval(() => { const e = JSON.parse(__eyec()).eyecto; if (e && !__chau) { __chau = performance.now(); clearInterval(__al); window.__trailerInmortal = false; } }, 8); 0`);
  await zz(300);
  const tec = (t, ks) => ev(ks.map(k => `window.dispatchEvent(new KeyboardEvent('${t}', { code: '${k}', key: '${k}', bubbles: true }))`).join(';') + '; 0');
  for (const par of [['KeyQ', 'KeyE'], ['ArrowLeft', 'ArrowRight']]) {
    if (await ev('!!window.__chau')) break;
    await tec('keydown', par); for (let i = 0; i < 70 && !await ev('!!window.__chau'); i++) await zz(20); await tec('keyup', par);
  }
  let murio = false;
  for (let i = 0; i < 90; i++) { await zz(100); if (await st() === 'dead') { murio = true; break; } }
  await zz(4000);   // (hasta que el fundido lo tapa)
  const r = await ev(`(() => { if (!__chau) return null; let s = 0; for (let i = 1; i < __vis.length; i++) { const d = __vis[i] - __vis[i - 1]; if (d < 150) s += d; } return { visto: s / 1000, veces: __vis.length }; })()`);
  w.destroy();
  if (!r) return `FALLA  ${n}: no se eyecto`;
  const bien = r.visto >= MINIMO && murio;
  return `${bien ? 'OK    ' : 'FALLA '} ${n}: el piloto se vio ${r.visto.toFixed(2)} s (minimo ${MINIMO})${murio ? '' : '; y el avion vacio nunca choco'}`;
}
app.whenReady().then(async () => {
  let mal = 0;
  for (const c of CASOS) { let t; try { t = await caso(c); } catch (e) { t = `FALLA  ${c[0]}: ${e.message}`; } if (!t.startsWith('OK')) mal++; console.log(t); }
  fs.rmSync(tmp, { recursive: true, force: true }); app.exit(mal ? 1 : 0);
});

// UN PERFIL LIMPIO PARA CADA PRUEBA EN ELECTRON (25/12/2026). Las ventanas de prueba compartian el perfil guardado: lo que dejaba una corrida
// —el orden del libro, un volumen— cambiaba el resultado de la siguiente. Este vive en memoria: nace vacio, no toca las partidas de nadie y se
// va al cerrar, asi que tambien se pueden correr varias a la vez.
//   webPreferences: { ...PERFIL }          y despues          await conPerfil(win); await win.loadURL(…)
const path = require('path');
const PERFIL = { partition: 'prueba-' + process.pid };
// lo que un jugador ya contesto la primera vez: el idioma, el apodo y la bienvenida
const DE_ENTRADA = { rasante_lang: 'es', rasante_nombre: 'PRUEBA', rasante_bienvenida: require('../package.json').version,   // (sale una vez por version)
  rasante_juan_bienvenida: '1' };
async function conPerfil(win, extra = {}) {
  await win.loadFile(path.join(__dirname, 'perfil_prueba.html'));
  await win.webContents.executeJavaScript(`Object.entries(${JSON.stringify({ ...DE_ENTRADA, ...extra })}).forEach(([k, v]) => localStorage.setItem(k, v))`);
}
module.exports = { PERFIL, conPerfil };

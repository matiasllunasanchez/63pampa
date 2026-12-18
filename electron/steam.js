// STEAM (24/11, el autor: "ir preparando todo para subir el build a Steam"). Habla con el cliente de
// Steam por steamworks.js. Solo se prende en el build de Steam (`npm run steam:build` mete el App ID en
// el package.json empaquetado como `rasanteSteam`) o probando a mano con `--steam` (toma el App ID de
// steam/config.json). En cualquier otro caso —npm start, full-demo, los builds de amigos— no hace NADA.
// Si Steam no esta abierto o algo falla, el juego sigue igual: Steam nunca puede trabar el arranque.
const path = require('path');
const fs = require('fs');

function appIdPedido(app) {
  try { const id = require('../package.json').rasanteSteam; if (id) return Number(id); } catch (e) { }
  if (!app.isPackaged && process.argv.includes('--steam')) {
    try {
      const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'steam', 'config.json'), 'utf8'));
      return Number(cfg.appId) || 480;   // 480 = Spacewar, la app de prueba de Valve, mientras no haya App ID
    } catch (e) { return 480; }
  }
  return 0;
}

let cliente = null;

// Va ANTES de app.whenReady (el overlay necesita prender sus banderas de Chromium antes de arrancar).
// Devuelve false si hay que cerrar: el juego se abrio por fuera de Steam y Steam lo va a relanzar.
function arrancarSteam(app) {
  const appId = appIdPedido(app);
  if (!appId) return true;
  let sw;
  try { sw = require('steamworks.js'); } catch (e) { console.warn('steam: no esta steamworks.js', e.message); return true; }
  // abierto con doble click en vez de desde Steam: Steam lo relanza como corresponde (solo empaquetado)
  try { if (app.isPackaged && sw.restartAppIfNecessary(appId)) return false; } catch (e) { }
  // SIN OVERLAY (24/11, el autor: "veo unos pequeños bajones de FPS" en el Playtest; apagando el
  // overlay de Steam mejoro). Steam lo mete en el juego con DYLD_INSERT_LIBRARIES (Mac); sacandolo
  // del entorno ACA, antes de que Electron abra sus procesos de GPU y de la pagina, no llega a
  // ellos. En Windows tampoco se prende (electronEnableSteamOverlay fuerza la GPU dentro del proceso
  // y repinta a 60 por segundo: peor para los FPS). Shift+Tab no abre nada; no hace falta.
  if (process.platform === 'darwin') delete process.env.DYLD_INSERT_LIBRARIES;
  try {
    cliente = sw.init(appId);
  } catch (e) {
    console.warn('steam: no se pudo iniciar (Steam cerrado?)', e.message);
    cliente = null;
  }
  return true;
}

// LOS LOGROS: el id es el "API name" que se carga en Steamworks. Sin Steam no hace nada.
// (18/12, src/data/logros.js) despues de una tanda de activate, UN StoreStats propio (koffi, steam_ranking.js) por si
// steamworks.js no lo llama: hacerlo dos veces no hace daño. Steam limita cuantas veces por minuto se guarda: por eso
// se junta la tanda (la puesta al dia del arranque activa varios seguidos) y se guarda una sola vez.
let guardarT = null;
function logro(id) {
  if (!cliente || !id) return false;
  let ok = false;
  try { ok = cliente.achievement.activate(String(id)); } catch (e) { return false; }
  if (ok && !guardarT) guardarT = setTimeout(() => { guardarT = null; if (listoRanking()) R.guardarStats(); }, 1500);
  return ok;
}

const estado = () => cliente ? { activo: true, nombre: cliente.localplayer.getName() } : { activo: false };

// LOS RANKINGS (30/11, electron/steam_ranking.js): steamworks.js no los trae; van por la API plana de Steam con koffi,
// sobre la misma biblioteca que ya arranco `cliente`. Sin Steam devuelven null.
const R = require('./steam_ranking');
const { limpio } = require('./apodo_limpio');
const listoRanking = () => !!cliente && R.preparar();
async function rankingSubir(lista) {
  if (!listoRanking() || !Array.isArray(lista)) return null;
  const out = [];
  for (const t of lista.slice(0, 4)) out.push(await R.subir(String(t.nombre).slice(0, 120), t.puntos, t.apodo ? limpio(String(t.apodo).slice(0, 16)) : ''));
  return out;
}
async function rankingBajar(nombre, modo, desde, hasta) {
  if (!listoRanking()) return null;
  let yo = null;
  try { yo = cliente.localplayer.getSteamId().steamId64; } catch (e) { }
  return R.bajar(String(nombre).slice(0, 120), modo, desde | 0, hasta | 0, yo);
}

module.exports = { arrancarSteam, logro, estado, rankingSubir, rankingBajar };

// LOS RANKINGS DE STEAM (30/11, el autor: "un LEADERBOARD: puntos totales, luego por mision y finalmente separados por
// avion"; "solo Steam nativo"). steamworks.js 0.4 no trae leaderboards, asi que se llaman directo a la API plana de
// Steam (steam_api_flat.h) con koffi, sobre LA MISMA libsteam_api que ya cargo y arranco steamworks.js (abrir el mismo
// archivo devuelve la misma biblioteca ya cargada: no se inicia Steam dos veces).
//
// Las llamadas de leaderboards son ASINCRONAS en Steam (devuelven un SteamAPICall_t): aca se sondean con
// ISteamUtils::IsAPICallCompleted / GetAPICallResult cada 50 ms, y cada una es una Promise.
//
// LOS STRUCTS se leen a mano: Steam los empaqueta a 4 en Mac/Linux y a 8 en Windows (VALVE_CALLBACK_PACK_*), asi
// que cada lectura tiene sus dos juegos de offsets.
//
// SIN STEAM NO HACE NADA: si la biblioteca o una funcion no esta, `listo()` da false y todo devuelve null.
const path = require('path');
const { limpio } = require('./apodo_limpio');

const WIN = process.platform === 'win32';
const CB = 1100;   // k_iSteamUserStatsCallbacks
const CB_FIND = CB + 4, CB_DOWN = CB + 5, CB_UP = CB + 6;
const SORT_DESC = 2, DISPLAY_NUMERIC = 1, UPLOAD_KEEP_BEST = 1;
const REQ = { global: 0, alrededor: 1, amigos: 2 };

let F = null, stats = null, utils = null, friends = null;

function rutaLib() {
  const base = path.dirname(require.resolve('steamworks.js')).replace('app.asar' + path.sep, 'app.asar.unpacked' + path.sep);
  if (WIN) return path.join(base, 'dist', 'win64', 'steam_api64.dll');
  if (process.platform === 'darwin') return path.join(base, 'dist', 'osx', 'libsteam_api.dylib');
  return path.join(base, 'dist', 'linux64', 'libsteam_api.so');
}

/** Se llama DESPUES de que steamworks.js inicio Steam (electron/steam.js). */
function preparar() {
  if (F) return true;
  try {
    const koffi = require('koffi');
    const lib = koffi.load(rutaLib());
    const f = {
      stats: lib.func('void *SteamAPI_SteamUserStats_v012()'),
      utils: lib.func('void *SteamAPI_SteamUtils_v010()'),
      friends: lib.func('void *SteamAPI_SteamFriends_v017()'),
      find: lib.func('uint64_t SteamAPI_ISteamUserStats_FindOrCreateLeaderboard(void *self, const char *name, int sort, int display)'),
      upload: lib.func('uint64_t SteamAPI_ISteamUserStats_UploadLeaderboardScore(void *self, uint64_t lb, int method, int32_t score, void *details, int n)'),
      download: lib.func('uint64_t SteamAPI_ISteamUserStats_DownloadLeaderboardEntries(void *self, uint64_t lb, int req, int start, int end)'),
      entry: lib.func('bool SteamAPI_ISteamUserStats_GetDownloadedLeaderboardEntry(void *self, uint64_t entries, int i, _Out_ uint8_t *out, void *details, int n)'),
      count: lib.func('int SteamAPI_ISteamUserStats_GetLeaderboardEntryCount(void *self, uint64_t lb)'),
      completo: lib.func('bool SteamAPI_ISteamUtils_IsAPICallCompleted(void *self, uint64_t call, _Out_ uint8_t *failed)'),
      resultado: lib.func('bool SteamAPI_ISteamUtils_GetAPICallResult(void *self, uint64_t call, _Out_ uint8_t *out, int size, int expected, _Out_ uint8_t *failed)'),
      nombre: lib.func('const char *SteamAPI_ISteamFriends_GetFriendPersonaName(void *self, uint64_t id)'),
      // (18/12, LOS LOGROS: electron/steam.js) sube a Steam lo que activo steamworks.js; sin conexion, lo guarda el cliente
      guardar: lib.func('bool SteamAPI_ISteamUserStats_StoreStats(void *self)'),
    };
    stats = f.stats(); utils = f.utils(); friends = f.friends();
    if (!stats || !utils) return false;
    F = f;
    return true;
  } catch (e) {
    console.warn('steam ranking: no disponible', e.message);
    F = null;
    return false;
  }
}

const listo = () => !!F;

/** Espera el resultado de una llamada asincronica de Steam: un Buffer de `size` bytes, o null. */
function esperar(call, size, cb, tope = 15000) {
  return new Promise(res => {
    if (!call) return res(null);
    const t0 = Date.now(), fallo = Buffer.alloc(1);
    const tic = () => {
      try {
        if (F.completo(utils, call, fallo)) {
          const out = Buffer.alloc(size);
          const ok = F.resultado(utils, call, out, size, cb, fallo);
          return res(ok && !fallo[0] ? out : null);
        }
      } catch (e) { return res(null); }
      if (Date.now() - t0 > tope) return res(null);
      setTimeout(tic, 50);
    };
    tic();
  });
}

const u64 = (b, o) => b.readBigUInt64LE(o);
// EL APODO (30/11, el autor: "ingresá tu apodo"): viaja en los DETALLES de la fila (hasta 64 int32 que Steam guarda con
// el puntaje), dos caracteres por entero. Al bajar, si la fila trae apodo se muestra ese; si no, el nombre de Steam.
const APODO_INTS = 8;
function apodoADetalles(apodo) {
  const t = String(apodo || '').slice(0, APODO_INTS * 2), b = Buffer.alloc(APODO_INTS * 4);
  for (let i = 0; i < t.length; i++) b.writeUInt16LE(t.charCodeAt(i), i * 2);
  return t.length ? b : null;
}
function detallesAApodo(b, n) {
  let out = '';
  for (let i = 0; i < Math.min(n, APODO_INTS) * 2; i++) { const c = b.readUInt16LE(i * 2); if (!c) break; out += String.fromCharCode(c); }
  return out.replace(/[^\p{L}\p{N} \-_.]/gu, '').trim();
}
const TAM = WIN ? { find: 16, down: 24, up: 32, entry: 32 } : { find: 12, down: 20, up: 28, entry: 28 };

const handles = new Map();   // nombre -> handle (BigInt) — FindOrCreate una sola vez por tabla
async function tabla(nombre) {
  if (!preparar()) return null;
  if (handles.has(nombre)) return handles.get(nombre);
  const r = await esperar(F.find(stats, nombre, SORT_DESC, DISPLAY_NUMERIC), TAM.find, CB_FIND);
  if (!r || !r[8]) return null;
  const h = u64(r, 0);
  if (!h) return null;
  handles.set(nombre, h);
  return h;
}

/** Sube `puntos` a la tabla `nombre` (Steam se queda con el mejor). Devuelve { mejoro, puesto } o null. */
async function subir(nombre, puntos, apodo) {
  const h = await tabla(nombre);
  if (!h) return null;
  const p = Math.max(0, Math.min(2147483647, Math.floor(Number(puntos) || 0)));
  const r = await esperar(F.upload(stats, h, UPLOAD_KEEP_BEST, p, apodoADetalles(apodo), apodoADetalles(apodo) ? APODO_INTS : 0), TAM.up, CB_UP);
  if (!r || !r[0]) return null;
  const o = WIN ? { cambio: 20, rank: 24 } : { cambio: 16, rank: 20 };
  return { mejoro: !!r[o.cambio], puesto: r.readInt32LE(o.rank) };
}

/** Las filas de la tabla: `modo` 'global' (de `desde` a `hasta`, base 1), 'alrededor' (desde/hasta relativos a vos)
 *  o 'amigos'. Devuelve { total, filas: [{ puesto, nombre, puntos, yo }] } o null. */
async function bajar(nombre, modo = 'global', desde = 1, hasta = 50, yoId = null) {
  const h = await tabla(nombre);
  if (!h) return null;
  const r = await esperar(F.download(stats, h, REQ[modo] ?? 0, desde, hasta), TAM.down, CB_DOWN);
  if (!r) return null;
  const entradas = u64(r, 8), n = r.readInt32LE(16);
  const filas = [];
  const e = Buffer.alloc(TAM.entry), det = Buffer.alloc(APODO_INTS * 4);
  for (let i = 0; i < n; i++) {
    det.fill(0);
    if (!F.entry(stats, entradas, i, e, det, APODO_INTS)) continue;
    const id = u64(e, 0);
    let nom = limpio(detallesAApodo(det, e.readInt32LE(16)));   // (un apodo ofensivo cae al nombre de Steam)
    if (!nom) try { nom = friends ? F.nombre(friends, id) || '' : ''; } catch (err) { }
    filas.push({ puesto: e.readInt32LE(8), nombre: nom, puntos: e.readInt32LE(12), yo: yoId != null && String(id) === String(yoId) });
  }
  let total = 0;
  try { total = F.count(stats, h); } catch (err) { }
  return { total, filas };
}

/** LOS LOGROS (18/12): StoreStats, por si steamworks.js no lo llama despues de `activate` (no esta verificado). */
function guardarStats() {
  if (!preparar()) return false;
  try { return !!F.guardar(stats); } catch (e) { return false; }
}

module.exports = { preparar, listo, subir, bajar, guardarStats };

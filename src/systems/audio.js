// AUDIO: musica, efectos con samples y sonidos procedurales (beep/boom).
//
// Este modulo es DUEÑO de: el AudioContext, el oscilador del motor, el mute, el ducking y las
// pistas de musica. Nada de eso se toca desde afuera — se manipula por las funciones exportadas.
//
// Lo que necesita saber del juego (estado, config, avion...) NO lo lee de variables globales:
// entra por parametro. Asi el modulo no depende del closure de game.js y se puede probar solo.
import { FRENO_SLOW } from '../data/piruetas_son.js';
import { SFXB, SFX_DEF } from '../data/sfx.js';
import { poner } from '../core/guardado.js';
import { TIRO_SON, TIRO_JUNTOS } from '../data/tiro_son.js';
import { RAS_MUS, RAS_AGUA, BANDA_ALT, METRALLAS, BALA_AGUA } from '../data/tuning.js';
import { va as vientoAlto } from '../core/vientoAlto.js';
import { AUDIO_BLOQUEADO } from '../data/sonido.js';
import { DURA } from '../data/voces.js';
import { MUSICA_MOMENTOS } from '../data/musica_momentos.js';
import { PECHO, apuro, cadaLatido, cadaResp, cadaTic, capas, tictac, latir, respirar } from '../core/pecho.js';
import { MEZCLA, MEZCLA_PROPIA, ERRORES, FOCO_RADAR, FOCO_CONC, EXPLOSIONES_MAX, CHAPUZON, METRALLA_TONO, BUS_DE, PERILLAS_SONIDO, VOL_FABRICA } from '../data/mezcla.js';

let lastState = 'modeselect';   // ultimo estado conocido, para las llamadas que no lo reciben

let AC = null, eng = null;

// música (streaming vía <audio>, aparte del SFX WebAudio). Embebida como data URI (artifact autocontenido).
// A futuro: cambiar soundtracks por nivel/momento/secuencia (una pista por contexto).
// Audio ORIGINAL (mp3) para la app de escritorio. El build web re-embebe versiones
// comprimidas (assets/audio/web/*.m4a) para entrar en el límite de 16 MB del Artifact;
// ver tools/build_web.py (mapea cada mp3 a su m4a, o descarta las que no entran).
const MUSIC_LOBBY = '../assets/music/lobby.mp3';   // the_weight_of_honor — lobby en loop
const MUSIC_GAME = '../assets/music/game.mp3';    // weight_of_honor_v2 — fondo del juego, volumen bajo
// LA BASE DE CADA MUSICA (21/11, medido con ebur128 — ver data/mezcla.js): el lobby (-12 LUFS de archivo) y la historia
// (-13,6) sonaban 6-9 dB arriba de la musica de vuelo y el salto al entrar a jugar se notaba. Ahora: lobby ~-20, historia
// ~-21, vuelo ~-27,5 (un colchon: la voz, las armas y las explosiones van arriba)
const VOL_LOBBY = 0.27, VOL_STORY = 0.285, VOL_JUEGO = 0.155;
// …Y LAS PISTAS SE EMPAREJAN: las de `original` rondan -15 LUFS de archivo, y game.mp3, zona_rasante y misty_malvinas
// vienen ~2,5 dB mas fuertes. El recorte por nombre las deja todas en el mismo nivel (10^((-15,2 - LUFS)/20))
const RECORTE = { 'game.mp3': 0.74, 'zona_rasante.m4a': 0.75, 'misty_malvinas.m4a': 0.73, 'gambeta.m4a': 1.13, 'gambeta2.m4a': 1.08 };
const recorte = a => { try { const f = decodeURIComponent((a.src || '').split('/').pop()); return RECORTE[f] || 1; } catch (e) { return 1; } };
const musLobby = new Audio(MUSIC_LOBBY); musLobby.loop = true; musLobby.volume = VOL_LOBBY;
const musGame = new Audio(MUSIC_GAME); musGame.loop = true; musGame.volume = VOL_JUEGO;
const MUSIC_STORY = '../assets/music/story.mp3';   // epic_himno — pantallas de HISTORIA
const musStory = new Audio(MUSIC_STORY); musStory.loop = true; musStory.volume = VOL_STORY;
// EL SOUNDTRACK PROPIO (9/10/2026). Hasta hoy el reproductor llevaba un pool de once pistas
// "pmetal" bajadas de afuera; el autor las BORRO del disco y dejo en `assets/music/soundtrack/`
// las del soundtrack del juego. Esto es esa lista.
//
// SON .m4a Y NO .mp3, al reves que las tres de la base (lobby/game/story). No es inconsistencia:
// las tres viejas tienen su gemela comprimida en `assets/music/web/` para el build web, y estas
// ya vienen comprimidas de fabrica. El build web igual las descarta por tamaño — ver
// tools/build_web.py, WEB_DROP: son 5 MB cada una y el tope del bundle web es 16 MB.
//
// CADA PISTA TIENE NOMBRE ademas de numero, porque una mision puede PEDIR la suya (`musica` en
// data/missions.js, que llega aca por `setRunMusic`). Un indice crudo alla seria una bomba de
// tiempo: agregar una cancion al principio de esta lista le cambiaria la musica a esa mision sin
// que nada avise.
//
// ALAMBRE YA TIENE MISION (10/10/2026) y por eso entra. El 9/10 habia quedado RESERVADA afuera
// —el autor la guardaba para una mision sin decir cual— con el criterio de que una pista
// reservada no puede sonar suelta en la rueda antes de significar algo. La mision es M3, la del
// invento del Pichon; ver el porque en setRunMusic. Ahora que suena donde tiene que sonar,
// tambien puede elegirse a mano en los modos libres.
//
// NADIE VUELA SOLO: el autor movio la version larga a `soundtrack/opcionales/` y dejo la corta,
// asi que el reproductor usa la que quedo (la larga ya no existe en esa ruta y la pista estaba
// MUDA). `opcionales/` es el cajon de variantes del autor: el juego no lee nada de ahi.
const MUSIC_POOL = [
  ['zona', '../assets/music/original/vocales/zona_rasante.m4a'],
  ['nadie', '../assets/music/original/vocales/nadie_vuela_solo_short.m4a'],
  ['misty', '../assets/music/original/vocales/misty_malvinas.m4a'],
  ['alambre', '../assets/music/original/vocales/alambre.mp3'],
  // (8/12, el autor: "agrega como vocal adicional donde aparecen los vocales tambien, el nuevo tema pegado_al_mar")
  ['pegado', '../assets/music/original/vocales/Pegado%20al%20mar%20inicio.m4a'],
];
const musPool = MUSIC_POOL.map(([, src]) => { const a = new Audio(src); a.volume = 0.22; return a; });
// ZONA RASANTE es la pista PRINCIPAL de las partidas de PRUEBAS (el autor, 4/10: "pone zona
// rasante como track principal de las partidas de prueba"). Va en el reproductor como una mas —
// en una prueba arranca ella, y ◄ ► siguen cambiando.
const musZona = musPool[0];

// LAS MISIONES, AL AZAR DE `music/original` (13/10/2026, el autor: "las musicas para las misiones van
// a venir de forma ALEATORIA de music/original" — "me referi solo a libro de vuelo"). Las salidas
// del LIBRO DE VUELO sortean una de estas al arrancar el mapa, y cuando termina sortean otra (nunca
// la misma dos veces seguidas). No entran en el reproductor: ahi la musica no se elige. La CAMPAÑA
// no las usa: cada mision va a tener su tema y su repertorio (hoy, `musica` en data/missions.js).
// Rutas ENTERAS y literales a proposito: tools/build_web.py las vacia (WEB_DROP) y busca el texto
// exacto. Vacias, el sorteo no tiene de donde sacar y la mision cae a game.mp3.
// …Y EN ELECTRON SE LEE LA CARPETA (17/10): lo que haya en music/original es lo que suena
// (window.rasanteMusica, electron/preload.js). La lista de abajo queda de respaldo —sin Electron, o si
// la carpeta no se pudo leer— y para el build web, que busca estas rutas literales.
const ORIGINAL_DISCO = (() => {
  try { const l = typeof window !== 'undefined' && window.rasanteMusica && window.rasanteMusica.original(); return Array.isArray(l) ? l : []; }
  catch (e) { return []; }
})();
// (la carpeta armada por partes: tools/build_web.py rechaza toda ruta ../assets/ literal que no sepa
// re-embeber, y en la web esto no corre — ahi no hay rasanteMusica)
const ORIGINAL_DIR = ['..', 'assets', 'music', 'original', ''].join('/');
// (las viejas se mudaron a original/olds/ el 21/11: la carpeta no se lee recursiva, asi que no entran)
const MUSIC_MISION_TODAS = ORIGINAL_DISCO.length ? ORIGINAL_DISCO.map(f => ORIGINAL_DIR + f.split('/').map(encodeURIComponent).join('/')) : [
  '../assets/music/original/instrumental/carnavalitox.mp3',
  '../assets/music/original/instrumental/chamoide.m4a',
  '../assets/music/original/instrumental/fenretardo.mp3',
  '../assets/music/original/instrumental/chaffkarera.m4a',
  '../assets/music/original/instrumental/fiel_de_plata.m4a',
  '../assets/music/original/instrumental/malambomb.m4a',
  '../assets/music/original/vocales/dicen_de_mi.m4a',
  '../assets/music/original/vocales/Pegado%20al%20mar%20inicio.m4a',
  '../assets/music/original/instrumental/tangalfa.m4a',
  '../assets/music/original/instrumental/bandoneon.m4a',
  '../assets/music/original/instrumental/virus_rasante.m4a',
].filter(Boolean);
// EL AZAR DEL VUELO ES ORIGINAL + SOUNDTRACK (26/11, el autor: "metamos aleatorio con soundtrack y original, a veces
// instrumental a veces no"): en Electron se lee la carpeta music/soundtrack entera (sin opcionales/); sin Electron, las
// cuatro del reproductor. Sin repetidos: la isla libre suma misty por su cuenta y no tiene que pesar doble.
const SOUNDTRACK_DISCO = (() => {
  try { const l = typeof window !== 'undefined' && window.rasanteMusica && window.rasanteMusica.soundtrack && window.rasanteMusica.soundtrack(); return Array.isArray(l) ? l : []; }
  catch (e) { return []; }
})();
const SOUNDTRACK_DIR = ['..', 'assets', 'music', 'soundtrack', ''].join('/');
// …SALVO LAS DE LA CAMPAÑA (26/11, el autor: "excepto el mate, gambeta 1 y 2, nadie vuela solo: esos los dejamos para
// la campaña"; despues: "agregale nadie vuela solo" — esa SI suena en vuelo): no entran en el azar ni en la lista de
// OPCIONES. Se compara el nombre del archivo sin extension.
// (4/12, el autor: "separame los temas de campaña en otra carpeta"): viven en original/campana/, que no se lee; esto queda de resguardo
const SOLO_CAMPANA = ['el_mate', 'gambeta', 'gambeta2'];
// LOS OCULTOS (12/12, el autor: "ocultar DICEN DE MI 2"): no suenan ni se muestran en ningun lado — ni el azar del vuelo,
// ni la placa, ni OPCIONES. El archivo queda en la carpeta (Electron la lee entera): se los saca por nombre, sin extension
const OCULTAS = ['dicen_de_mi_2'];
const deVuelo = src => { const f = decodeURIComponent(String(src).split('/').pop()).replace(/\.[^.]+$/, '').toLowerCase(); return !SOLO_CAMPANA.includes(f) && !OCULTAS.includes(f); };
// (4/12: el soundtrack se mudo a original/vocales, asi que el filtro de la campaña vale tambien para original)
const MUSIC_MISION = MUSIC_MISION_TODAS.filter(deVuelo);
const MUSIC_SOUNDTRACK = (SOUNDTRACK_DISCO.length ? SOUNDTRACK_DISCO.map(f => SOUNDTRACK_DIR + f.split('/').map(encodeURIComponent).join('/')) : MUSIC_POOL.map(([, src]) => src)).filter(deVuelo);
/** La lista mezclada (Fisher-Yates), sin tocar la original. */
const barajar = l => { const o = l.slice(); for (let i = o.length - 1; i > 0; i--) { const k = (Math.random() * (i + 1)) | 0; [o[i], o[k]] = [o[k], o[i]]; } return o; };
const sinRepetir = l => l.filter((x, i) => l.findIndex(y => decodeURIComponent(y) === decodeURIComponent(x)) === i);
const MUSIC_VUELO = sinRepetir([...MUSIC_MISION, ...MUSIC_SOUNDTRACK]);
const SOLO_ORIGINAL = true;   // ver setRunMusic (21/11)
/** EL NOMBRE DE UN TEMA, del archivo: «nadie_vuela_solo_short.m4a» → NADIE VUELA SOLO (el «short» es del archivo) */
// (12/12, la placa de musica decia «PEGADO AL MAR INICIO»): se limpian las colas de archivo que no son del titulo —
// «short», «inicio» y el «(1)» de las copias—. El archivo de Pegado al mar se llama asi desde 3b010c68 (antes
// pegado_al_mar.m4a, mismos bytes): es el tema entero, no un corte aparte
const COLA_ARCHIVO = /\s+(short|inicio)$|\s*\(\d+\)$/i;
// LOS TITULOS A MANO: nombre del archivo sin extension, en minuscula → como se muestra. Lo que no este aca sale del archivo
const TITULOS = {
  misty_malvinas: 'MANTO DE NEBLINAS',   // (12/12, el autor)
  zona_rasante: 'ZONA RADAR',            // (12/12, el autor)
  ultima_chance_1: 'ÚLTIMA CHANCE 1', ultima_chance_2: 'ÚLTIMA CHANCE 2', ultima_chance_3: 'ÚLTIMA CHANCE 3',   // (24/12, a prueba)
};
const nombreTema = src => TITULOS[decodeURIComponent(String(src).split('/').pop()).replace(/\.[^.]+$/, '').toLowerCase()] || decodeURIComponent(String(src).split('/').pop()).replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim().replace(COLA_ARCHIVO, '').trim().toUpperCase();
/** LA MUSICA EN VUELO DEL JUGADOR (OPCIONES, 26/11, el autor: "permitir cambiar musica desde opciones, DENTRO de
 *  opciones"): null = al azar; un nombre de tema = ese, y al terminar vuelve a empezar. Lo que la mision fija
 *  (las etapas del tutorial, 21/11: "siempre, sin posibilidad de cambio") manda igual. */
const musMision = new Audio(); musMision.volume = 0.22;
let enMision = false, misionSrc = '';
// EL TEMA DE LA PLACA DE OPCIONES (9/12, el autor: "en el menu de opciones habilitar un boton para poder cambiar el
// soundtrack de forma facil arriba a la derecha mostrar el tema reproduciendo y cambiar a otro"): ◄ ► recorren el tema
// del lobby y todos los de vuelo. El elegido suena YA en los menus y despues en todo vuelo, repetido (lo que la mision
// fija manda igual). El del lobby = sin eleccion: los menus con el suyo y el vuelo al azar de siempre. Se guarda.
const TEMA_KEY = 'rasante_tema_fijo';   // (20/12: antes 'rasante_tema', que ademas guardaba lo tocado en la pausa; esa ya no se lee)
let temaMenu = null;   // un src de MUSIC_VUELO, o null
try { const g = localStorage.getItem(TEMA_KEY); if (g && MUSIC_VUELO.includes(g)) temaMenu = g; } catch (e) { }
const mismoSrc = (a, src) => { try { return decodeURIComponent(a.src || '').endsWith(decodeURIComponent(src).replace(/^(\.\.\/)+/, '')); } catch (e) { return false; } };
export function temaMenuNombre() { return temaMenu ? nombreTema(temaMenu) : 'EL PESO DEL HONOR'; }
// (9/12, el autor: "ademas de cambiar rapidamente el tema tambien poder cambiar solo instrumental, solo vocal, ambas"):
// ◄ ► recorren solo los temas del lado elegido
const delFiltro = src => !filtroVoz || conVoz(src) === (filtroVoz === 'vocal');
/** Al cambiar INSTRUMENTAL / VOCAL: si el tema elegido quedo del otro lado, vuelve al del lobby (y el vuelo, al azar). */
export function temaMenuAjustar() {
  if (!temaMenu || delFiltro(temaMenu)) return;
  temaMenu = null;
  poner(TEMA_KEY, '');
  curTrack = null; updateMusic(lastState);
}
export function temaMenuPaso(d) {
  const l = [null, ...MUSIC_VUELO.filter(delFiltro)], i = l.indexOf(temaMenu);
  temaMenu = l[((i + d) % l.length + l.length) % l.length];
  poner(TEMA_KEY, temaMenu || '');
  temaMenuSuena();
}
function temaMenuSuena() {
  if (temaMenu) { misionSrc = temaMenu; musMision.src = temaMenu; }
  curTrack = null;
  updateMusic(lastState);
}
/** El elegido (su archivo, o null) y como volver a uno: DESCARTAR en OPCIONES (24/12). */
export const temaMenuSrc = () => temaMenu;
export function temaMenuPon(src) { temaMenu = src; poner(TEMA_KEY, src || ''); temaMenuSuena(); }
/** Carga en musMision una pista de MUSIC_MISION al azar, distinta de la anterior. */
// EL AZAR CON EXTRAS (`musica: 'azar:carpeta/archivo|…'` — 22/11, el autor: "misty mountains y todos los temas
// originales en el mapa de islas libre, de forma aleatoria"): el mismo sorteo de music/original con esas pistas sumadas
let azarPool = null;
// INSTRUMENTAL o VOCAL (2/12, el autor: "musica en vuelo deberia ser: al azar, instrumental, vocal"): el sorteo se queda
// con las pistas de ese lado. CON_VOZ = los archivos que llevan voz (nombre sin extension, en minuscula) — LA LISTA LA DA EL
// AUTOR: mientras este vacia, INSTRUMENTAL suena todo y VOCAL tambien (si el filtro deja la bolsa vacia, se sortea de todas).
// (4/12, el autor ordeno music/original en instrumental/ y vocales/): con voz = lo que esta en vocales/
const conVoz = src => /\/vocales\//.test(decodeURIComponent(String(src)));
let filtroVoz = null;   // null al azar · 'instrumental' · 'vocal'
export function setFiltroVoz(v) { filtroVoz = v === 'instrumental' || v === 'vocal' ? v : null; }
function sortearMision() {
  const todas = azarPool || MUSIC_VUELO;
  const filtrada = filtroVoz ? todas.filter(src => conVoz(src) === (filtroVoz === 'vocal')) : todas;
  const pool = filtrada.length ? filtrada : todas;
  if (!pool.length) return false;
  let src;
  do src = pool[(Math.random() * pool.length) | 0];
  while (pool.length > 1 && src === misionSrc);
  misionSrc = src; musMision.src = src;
  return true;
}
// termina una: sale otra al azar, sin hueco
// UN TEMA FIJO de music/original (`musica: 'original:<nombre>'` en la mision — 21/11, el autor: "karera2 en la etapa 1
// del tutorial"): suena ese, y al terminar vuelve a empezar en vez de sortear otro
let misionFija = false;
let elegido = false;   // suena el tema que eligio el jugador (OPCIONES o ◄ ► en la pausa): al terminar se repite
function fijarMision(nombre) {
  const src = MUSIC_VUELO.find(s => decodeURIComponent(s.split('/').pop()).replace(/\.[^.]+$/, '').toLowerCase() === nombre.toLowerCase());
  if (!src) return false;
  misionSrc = src; if (!musMision.src.endsWith(src.split('/').pop())) musMision.src = src;
  return true;
}
// UNA LISTA FIJA (`musica: 'lista:carpeta/archivo|carpeta/archivo|…'` — 21/11, el autor: "etapa de islas: fernetardo +
// virus rasante + carnavalitox + chamoide"): suenan en ese orden y al terminar la ultima vuelve a la primera
let misionLista = null, listaIdx = 0;
function fijarLista(txt) {
  const l = txt.split('|').map(s => s.trim()).filter(Boolean).map(r => '../assets/music/' + r.split('/').map(encodeURIComponent).join('/'));
  if (!l.length) return false;
  misionLista = l; listaIdx = 0; misionSrc = l[0]; musMision.src = l[0];
  return true;
}
// LA MUSICA PROPIA DE UNA SALIDA DEL LIBRO (`musica: [...]` en data/libro_vuelo.js → 'propia:a|b|c'; 24/12, el autor): cada
// arranque o reinicio trae LA QUE SIGUE a la ultima que sono, desde cero; ◄ ► se mueven solo entre estas, y al terminar se
// repite la misma. Con una sola en la lista es fija: no se puede cambiar
let propia = null;
const propiaUltima = new Map();   // por lista: la ultima que sono, en esta sesion del juego
function ponerPropia(i) {
  const n = propia.length, k = ((i % n) + n) % n;
  propiaUltima.set(propia.join('|'), k);
  misionSrc = musMision.src = propia[k];
  capasOn = !!MUSICA_MOMENTOS[propiaSuena()];   // (la que va POR MOMENTOS la toca systems/momentos.js: esta queda callada)
}
/** Cual de las propias suena, como esta escrita en la lista ('invencible/….m4a'), o null. */
export function propiaSuena() { return propia ? decodeURIComponent(misionSrc).replace('../assets/music/', '') : null; }
function fijarPropia(txt) {
  const l = txt.split('|').map(s => s.trim()).filter(Boolean).map(r => '../assets/music/' + r.split('/').map(encodeURIComponent).join('/'));
  if (!l.length) return false;
  propia = l;
  ponerPropia((propiaUltima.get(l.join('|')) ?? -1) + 1);
  return true;
}
/** Suena la musica propia de la salida y hay mas de una para elegir. */
export function musicaPropiaElegible() { return enMision && !!propia && propia.length > 1; }
musMision.addEventListener('ended', () => {
  // LA LISTA SIGUE SOLA (5/12, el autor: "cuando termina un tema arranca el siguiente al azar, sin silencio y sin repetir
  // el mismo seguido"): al terminar la vuelta se baraja de nuevo, y si el primero de la nueva es el que acaba de sonar,
  // se lo pasa al fondo
  if (temaMenu && inLobby(lastState)) { try { musMision.currentTime = 0; } catch (e) { } musMision.play().catch(() => { }); return; }   // el de la placa, en los menus: se repite
  if (enMision && misionLista) {
    listaIdx++;
    if (listaIdx >= misionLista.length) {
      const ult = misionLista[misionLista.length - 1];
      misionLista = barajar(misionLista);
      if (misionLista.length > 1 && misionLista[0] === ult) misionLista.push(misionLista.shift());
      listaIdx = 0;
    }
    misionSrc = musMision.src = misionLista[listaIdx]; musMision.play().catch(() => { }); syncPlayerBtn(); return;
  }
  if (enMision && (misionFija || elegido)) { try { musMision.currentTime = 0; } catch (e) { } musMision.play().catch(() => { }); return; } if (enMision && sortearMision()) { musMision.play().catch(() => { }); syncPlayerBtn(); } });

// PLAYLIST del REPRODUCTOR: la base del juego + el soundtrack, presentadas como TRACK 1..N.
// Es la lista que se puede cambiar en vuelo (modos que NO son historia) y de la que la campaña
// saca su pista. El lobby (musLobby) y las pantallas de historia (musStory) quedan aparte: no
// entran en el reproductor.
//
// ⚠ musGame VA PRIMERA Y TIENE QUE SEGUIR PRIMERA: la campaña fija `scriptedIdx = 0` (ver
// setRunMusic) y eso es un indice crudo en esta lista. Mover game.mp3 de lugar le cambia la
// musica a la campaña entera sin que ningun error lo avise.
const PLAYLIST = [musGame, ...musPool];
const ZONA_IDX = PLAYLIST.indexOf(musZona);
/** El indice en PLAYLIST de la pista que se llama asi. -1 si no existe (un nombre mal escrito en
 *  data/missions.js): el que llama cae a la pista por defecto y la mision no se queda muda. */
function idxDePista(nombre) {
  if (!nombre) return -1;
  const i = MUSIC_POOL.findIndex(([n]) => n === nombre);
  return i < 0 ? -1 : PLAYLIST.indexOf(musPool[i]);
}
// Pista del REPRODUCTOR: la que suena en CICLO DE MUERTE y POR LA PATRIA. Se sortea al cargar y
// desde ahi encadena sola (termina una, sigue la proxima; despues de la ultima vuelve a la primera).
// No se re-sortea al reiniciar un nivel — asi la musica CONTINUA en vez de cortarse.
// El jugador la cambia con ◄ ►, teclas 1..N o el joystick (L3/R3).
let trackIdx = (Math.random() * PLAYLIST.length) | 0;
// ENCADENADO: cuando una pista TERMINA arranca la siguiente, y despues de la ultima vuelve a la
// primera. Por eso las del reproductor NO llevan loop propio (musLobby y musStory si lo llevan:
// son ambientes de una pantalla, no una lista). El listener se cablea al final del archivo, donde
// ya existen setTrack y scriptedIdx.
PLAYLIST.forEach(a2 => { a2.loop = false; });
let scriptedIdx = null;  // campaña: la pista la fija el NIVEL (no el jugador); null en los demas modos

/** La pista que suena en juego: en campaña la fija el nivel; en el resto, la que eligio el jugador. */
function gameTrack() { return enMision ? musMision : PLAYLIST[scriptedIdx != null ? scriptedIdx : trackIdx] || musGame; }
let muted = false, musicStarted = false;
// que pista esta sonando AHORA. Sirve para detectar el CAMBIO de contexto (lobby <-> juego <->
// historia): cuando cambia, la nueva arranca DE CERO en vez de retomar donde habia quedado.
let curTrack = null;
let duckT = 0;   // ducking: las explosiones grandes agachan la musica un instante
// EL SILENCIO DEL PODER RASANTE. Lo prende el orquestador (`setRasante`) y lo leen las dos mitades
// del audio: la musica se va al hilo y las capas de AMBIENTE se apagan, pero el motor y el agua
// se quedan — y el agua sube. Es un flag y no un parametro de `updateMusic` porque `updateSfx` lo
// necesita tambien, y pasarlo dos veces era pedir que se desincronicen.
let rasOn = false;
// >>> ENGANCHE FUTURO: LA MUSICA DEL MODO RASANTE (22/12, el autor: "quizas en el modo rasante vamos a poner otra musica, pero la
// tengo que armar: deja el espacio marcado por ahi en el codigo para enganchar a futuro"). TODAVIA NO HAY TEMA: hoy el modo no cambia
// la pista, solo baja la que suena a un hilo (RAS_MUS, data/tuning.js). Cuando este:
//   1. el archivo, en assets/music/, y su Audio aca arriba, como `musStory`
//   2. `updateMusic`: con `rasOn` y en juego, `want` es ese tema; sumarlo a las dos listas que pausan a los demas, y darle su volumen
//      (el RAS_MUS de ahi es para la pista de la partida; al soltar el poder, esa sigue sola)
//   3. `volumenMusicaJuego`: lo mismo para la musica en capas (systems/capas.js)
// `rasOn` se prende al completar RASANTE y se apaga al gastarlo o al caer.
/** ¿El poder RASANTE esta puesto? Lo dice el orquestador una vez por cuadro. */
export function setRasante(v) { rasOn = !!v; }
try { muted = localStorage.getItem('rasante_muted') === '1'; } catch (e) { }
// EL BLOQUEO (data/sonido.js) gana sobre la preferencia guardada: todo lo que suena en este modulo
// ya pregunta por `muted`, asi que alcanza con que arranque en true y que nadie lo baje.
if (AUDIO_BLOQUEADO) muted = true;


// LA MEZCLA POR GRUPOS (18/10, data/mezcla.js): cada sonido sale por su grupo, y el grupo pesa lo que
// dice MEZCLA × lo que el jugador puso en OPCIONES × el FOCO DEL RADAR (cuando te miran, los demas se
// corren). Reemplaza al maestro unico de 0.3 y a los `m: 1` que lo salteaban.
const nivelJugador = Object.fromEntries(Object.entries(VOL_FABRICA).map(([p, v]) => [p, v / 10]));   // de fabrica (data/mezcla.js)
let focoRadar = 0, focoMeta = 0;   // 0..1: cuanto protagonismo tiene el radar ahora
/** Lo pone OPCIONES → SONIDO: `perilla` es musica/ambiente/unidad, `v` de 0 a 1. */
export function setNivel(perilla, v) { if (perilla in nivelJugador) nivelJugador[perilla] = Math.max(0, Math.min(1, +v || 0)); }
function perillaDe(bus) { for (const p in PERILLAS_SONIDO) if (PERILLAS_SONIDO[p].includes(bus)) return p; return 'unidad'; }
/** Cuanto pesa un grupo AHORA (mezcla × jugador × foco del radar). */
function busGain(bus, importa) {
  const suya = propia && !inLobby(lastState) ? MEZCLA_PROPIA : null;   // (la salida con musica propia: manda la cancion)
  const F = suya ? suya.foco : FOCO_RADAR;
  const foco = F[bus] !== undefined ? 1 - (1 - F[bus]) * focoRadar : 1;
  return (MEZCLA[bus] !== undefined ? MEZCLA[bus] : MEZCLA.combate) * nivelJugador[perillaDe(bus)] * foco * (FOCO_CONC[bus] !== undefined && !importa ? 1 - (1 - FOCO_CONC[bus]) * focoConc : 1) * (suya && suya.grupos[bus] || 1);
}
let focoConc = 0;   // 0..1: cuanto se alejo el mundo por la concentracion (`pechoPiloto`)
/** El multiplicador de un sonido del catalogo, por su grupo. */
function gainDe(key) { return busGain(BUS_DE[key] || 'combate', importaYa(key)); }
// LO QUE SE ALEJA TAMBIEN SE PONE LENTO (25/12, data/mezcla.js FOCO_CONC): la radio, el ambiente y las alarmas que no importan suenan como de lejos y
// graves. `concSalva`: los sonidos que importan ahora (los manda game.js por `pechoPiloto`).
let concSalva = [], concHondo = 0, lentoAntes = 1;
const importaYa = key => concSalva.includes(key) || FOCO_CONC.SIEMPRE.includes(key);
function tickLento() {
  const r = 1 - (1 - (FOCO_CONC.lento + (FOCO_CONC.hondo - FOCO_CONC.lento) * concHondo)) * focoConc;
  if (r === 1 && lentoAntes === 1) return; lentoAntes = r;
  const pon = (a, key) => { if (!a) return; const q = (a.tono || 1) * (key && importaYa(key) ? 1 : r); if (Math.abs(a.playbackRate - q) > 0.004 || r === 1) { a.preservesPitch = false; a.playbackRate = q; } };
  for (const k in SFX_DEF) { if (!FOCO_CONC.LENTOS.includes(BUS_DE[k])) continue; for (const rel of SFX_DEF[k].f || []) { const p = sfxPool[rel]; if (p) for (const a of p.a) pon(a, k); } }
  for (const k of SFX_LOOP_KEYS) if (FOCO_CONC.LENTOS.includes(BUS_DE[k])) pon(sfxLoop(k), k);
  pon(vozA, 'pilot'); pon(rvA, 'radarVerde'); pon(detA, 'radarDetectando');
}
/** El foco del radar sigue a su meta con rampa (entra rapido, vuelve despacio). */
function tickFoco(dt) {
  // (el de la concentracion no se queda pegado: si nadie lo pide hace 0,2 s, vuelve solo)
  { const pide = pecho.on && !muted && !enPausa && performance.now() - pecho.visto < 200 ? 1 : 0; focoConc = Math.max(0, Math.min(1, focoConc + (pide ? dt / FOCO_CONC.entra : -dt / FOCO_CONC.sale))); }
  tickLento();
  const T = focoMeta > focoRadar ? FOCO_RADAR.entra : FOCO_RADAR.sale;
  focoRadar += (focoMeta - focoRadar) * Math.min(1, dt / Math.max(0.01, T) * 3);
}
/** ¿Cuantas explosiones suenan ahora? (para el tope de EXPLOSIONES_MAX) */
function explosionesSonando() {
  let n = 0;
  for (const k in SFX_DEF) if (k.startsWith('ex') && k !== 'exocetSale') for (const rel of SFX_DEF[k].f) {
    const pool = sfxPool[rel]; if (pool) for (const a of pool.a) if (a && !a.paused && !a.ended) n++;
  }
  return n;
}
// ...salvo los que declaran su propio `m` en el catalogo. Es para la VOZ: 0.3 esta calibrado para
// que efectos que suenan todo el tiempo (motor, metralla, explosiones) no le ganen a la musica,
// pero una linea de radio que suena una vez por relevo y dura dos segundos tiene que ESCUCHARSE
// por encima del motor. Bajar el motor en vez de subir la voz seria peor: el motor es la sensacion
// de velocidad del juego y agacharlo se siente como que el avion se apago.
const AMB_COAST_V = 0.8;  // ambiente de batalla en COSTA (war_near_soldats): suena al 80%
const SFX_LOOP_KEYS = Object.keys(SFX_DEF).filter(k => SFX_DEF[k].loop);
const sfxPool = {}, sfxLoopA = {}, sfxTgt = {};
export function sfxSrc(key) { if (!SFXB) return null; const d = SFX_DEF[key]; return d && d.f.length ? d : null; }
// one-shot: pool de 3 por archivo para que se solapen sin cortarse.
// ALTERNANCIA: para los sonidos marcados `alt`, las variantes salen POR TURNO (1, 2, 1, 2...)
// en vez de al azar. Al azar, una moneda repite: se escuchaba tres veces seguidas la misma y el
// roce sonaba a bug. Con turno, dos roces seguidos nunca suenan iguales.
const sfxTurn = {};
/** CERCA SUENA CERCA (19/10, el autor: "los sonidos cerca de camara deben sonar cerca"): un sonido del mundo a
 *  `z` metros de la camara. A unos 20 m suena como siempre; pegado a la camara, hasta casi el doble; y se apaga
 *  con la distancia hasta un piso, para que lo lejano se siga oyendo apenas. */
export const cercania = z => Math.min(1.8, Math.max(0.15, 45 / (Math.max(0, z || 0) + 25)));
export function sfxEn(key, z) { const d = SFX_DEF[key]; return sfxOne(key, d ? d.v * cercania(z) : undefined); }
/** EL TRUENO DE LA OLA GIGANTE (14/11): un sample del autor (terrain/thunder), elegido, afinado y medido por
 *  la DISTANCIA de la ola `z` (m). Encima: el doble, seco, fuerte y apenas agudo. A media distancia: el largo
 *  que rueda. Lejos: el largo o el corto, mas bajo de volumen y mas GRAVE (lo agudo se pierde en la
 *  distancia). Cada uno con su variacion al azar, asi dos seguidos nunca suenan iguales. El retraso desde el
 *  rayo lo pone systems/tormenta.js. */
export function truenoOla(z) {
  const cerca = Math.max(0, Math.min(1, 1 - (z - 150) / 900));       // 1 encima … 0 a 1050 m
  const key = z < 330 ? 'truenoDoble' : z < 750 ? (Math.random() < 0.6 ? 'truenoLargo' : 'truenoDoble')
    : (Math.random() < 0.55 ? 'truenoLargo' : 'truenoCorto');
  const rate = (0.84 + 0.18 * cerca) * (0.95 + Math.random() * 0.1);
  // (7/12, revisando la mezcla): el volumen propio salteaba el del catalogo y el trueno de la ola encima pegaba a -11 LUFS,
  // 10 dB arriba de la radio. Con el 0.3: encima ~-19 (como el aviso del Exocet), lejos ~-28 (abajo de la musica)
  return sfxOne(key, (0.75 + 1.5 * cerca) * 0.3, true, rate);
}

const GRANDES = ['exXheavy', 'exHeavy'];
/** Cual de las 3 copias de un archivo usar (23/12): la primera LIBRE desde la que toca; si suenan las tres, la que mas avanzo. (Antes iba
 *  por turno y cortaba una que sonaba aunque hubiera otra libre.) Una frenada por la pausa (`espera`) no esta libre. */
export function copiaLibre(pool) {
  const suena = a => a && !a.ended && (!a.paused || a.espera);
  for (let j = 0; j < 3; j++) { const i = (pool.i + j) % 3; if (!suena(pool.a[i])) return i; }
  let m = 0; for (let i = 1; i < 3; i++) if (pool.a[i].currentTime > pool.a[m].currentTime) m = i;
  return m;
}
/** `desde`: el segundo del archivo donde entra (si no, el `offset` del catalogo). */
export function sfxOne(key, vol, forzar, rate, desde) {
  const d = sfxSrc(key); if (!d || muted) return false;
  // (`forzar`: la explosion de MI avion no la saltea el tope — 21/10: es la que tiene que sonar siempre)
  // (23/12: las GRANDES tampoco: son una bomba, un buque o un deposito, y se ven enteras)
  if (!forzar && !GRANDES.includes(key) && key.startsWith('ex') && key !== 'exocetSale' && explosionesSonando() >= EXPLOSIONES_MAX) return true;   // ya hay bastantes
  const rel = d.alt
    ? d.f[(sfxTurn[key] = ((sfxTurn[key] || 0) + 1)) % d.f.length]
    : d.f[(Math.random() * d.f.length) | 0];
  const pool = sfxPool[rel] || (sfxPool[rel] = { i: 0, a: [] });
  const cual = copiaLibre(pool), a = pool.a[cual] || (pool.a[cual] = new Audio(SFXB + rel));
  pool.i = cual + 1;   // (la ultima usada es siempre (i - 1) % 3: lo lee pasoChapuzones)
  const v = Math.min(1, (vol !== undefined ? vol : d.v) * (d.k ?? 1) * gainDe(key));   // (`k`: el recorte del archivo, data/sfx.js exXheavy)
  const t0 = desde ?? d.offset ?? 0;
  try { a.currentTime = t0; } catch (e) { }   // offset: arranca N segundos adentro del sample
  // (`rate`: el tono — el trueno de la ola baja de tono con la distancia; sin el, el de siempre)
  a.preservesPitch = false; a.tono = rate || 1;   // (`tono`: el suyo, aparte de lo lento de la concentracion)
  a.playbackRate = a.tono * (lentoAntes < 1 && FOCO_CONC.LENTOS.includes(BUS_DE[key]) && !importaYa(key) ? lentoAntes : 1);
  playFaded(a, v, d.fi || 0, d.fo || 0, t0, d.fin);
  return true;
}

/** COMO SALIO LA BOMBA (24/12, data/tiro_son.js): los sonidos del autor, uno por cartel. UNO SOLO A LA VEZ: el que entra apaga al anterior con un
 *  fundido corto, asi las colas largas (¡LE ERRASTE! dura 7 s) no se juntan. false = ese esta apagado, no hay samples o hay silencio: va lo de antes.
 *  `casco`: 'cascoDentro' o 'cascoPaso', el golpe de la que no estalla, en el mismo instante (de cada uno hay dos, por turno). */
const TIROS = Object.keys(TIRO_SON);
let tiroOn = false, cascoN = 0;
const tiroAnota = k => { if (typeof window !== 'undefined' && window.__tiros) window.__tiros.push([k, performance.now()]); };   // (sonda: que sono y cuando)
export function tiroSuena(key, casco) {
  const cual = casco ? casco + (1 + cascoN++ % 2) : null, van = [key, ...(TIRO_JUNTOS[key] || []), cual].filter(k => k && sfxSrc(k));
  if (muted || !van.length) return false;
  for (const k of TIROS) sfxStop(k, 0.15);
  tiroOn = true;
  for (const k of van) { tiroAnota(k); sfxOne(k, undefined, true); }
  return !casco || van.includes(cual);   // (con el del casco sacado de la tabla, vuelve la chapa de antes)
}
/** Se dejo de volar (menu, recuento, derrota) o se puso el silencio: lo que quede sonando se apaga. */
export function tirosCallan(fo = 0.5) { if (!tiroOn) return; tiroOn = false; for (const k of TIROS) sfxStop(k, fo); }
/** Cargados de antes (al armar el blanco), para que el primero no llegue tarde. */
export function cargarTiros() { cargarSones(TIROS); }
/** Lo mismo para cualquier lista del catalogo (las piruetas: systems/piruetas_son.js). */
export function cargarSones(lista) {
  if (!SFXB || muted) return;
  for (const k of lista) { const d = sfxSrc(k), rel = d && d.f[0]; if (!d || sfxPool[rel]) continue; const a = new Audio(SFXB + rel); a.preload = 'auto'; sfxPool[rel] = { i: 0, a: [a] }; }
}

/** Un sonido que se pide TODOS los cuadros mientras algo dura (23/12, el viento del roce): arranca, y no se repite hasta que el ultimo lleve
 *  `cada` segundos sonando, asi suena entero y el que sigue entra cuando ese se va apagando. false = no hay samples (como sfxOne). */
export function sfxCada(key, cada) {
  const d = sfxSrc(key); if (!d || muted) return false;
  for (const rel of d.f) for (const a of (sfxPool[rel] ? sfxPool[rel].a : []))
    if (a && !a.ended && (!a.paused || a.espera) && a.currentTime - (d.offset || 0) < cada) return true;
  return sfxOne(key);
}

/** EL INTERRUPTOR (23/12, data/sfx.js switch1…3): algo se PRENDE o se APAGA. Uno de los tres al azar, nunca el mismo dos veces seguidas.
 *   si    el pitido de antes: suena si no hay samples (build web) o si el archivo no cargo
 *   vol   multiplica el volumen; tono: 1 = tal cual, menos = mas grave (apagado, o un arma que no te queda)
 *   luz   la prendio el JUEGO y no una tecla: si hace menos de CLIC_JUNTAS s sono otro clic, calla (varias luces juntas = un clic) */
const CLICS = ['switch1', 'switch2', 'switch3'], CLIC_JUNTAS = 0.25;
let clicUlt = '', clicT = -1e9;
const clicRoto = k => { const p = sfxPool[SFX_DEF[k].f[0]]; return !!p && p.a.some(a => a && a.error); };
/** Los tres, cargados de antes: asi el primero no llega tarde y se sabe si alguno falta. (Desde `audio()`, la primera tecla.) */
function cargarClics() {
  if (!SFXB) return;
  for (const k of CLICS) { const rel = SFX_DEF[k].f[0]; if (sfxPool[rel]) continue;
    const a = new Audio(SFXB + rel); a.preload = 'auto'; sfxPool[rel] = { i: 0, a: [a] }; }
}
export function interruptor({ si = null, vol = 1, tono = 1, luz = false } = {}) {
  if (muted) return;
  const ahora = performance.now() / 1000;
  if (luz && ahora - clicT < CLIC_JUNTAS) return;
  clicT = ahora;
  const hay = CLICS.filter(k => k !== clicUlt && sfxSrc(k) && !clicRoto(k)), k = hay[(Math.random() * hay.length) | 0];
  if (!k || !sfxOne(k, SFX_DEF[k].v * vol, false, tono * (0.97 + Math.random() * 0.06))) { if (si) si(); return; }
  clicUlt = k;
}

/** LA VOZ DE UN PILOTO (core/voces.js decide cual): suena `k` y la musica se agacha lo que dura. Una sola a la vez.
 *  `vozPilotoNivel(x)` la baja mientras suena (un misil viniendo: data/voces.js CON_MISIL). */
let vozA = null, vozK = 1;
export function vozPiloto(k) {
  const d = sfxSrc('pilot'); if (!d || muted) return false;
  const rel = `audios/pilots/${k}.wav`, pool = sfxPool[rel] || (sfxPool[rel] = { i: 0, a: [] });
  const a = pool.a[0] || (pool.a[0] = new Audio(SFXB + rel));
  if (vozA && vozA !== a && !vozA.paused) vozA.pause();
  vozA = a; try { a.currentTime = 0; } catch (e) { }
  playFaded(a, Math.min(1, d.v * gainDe('pilot') * vozK), 0, 0, 0);
  duck(DURA[k] || 3);
  return true;
}
export function vozPilotoNivel(x) {
  vozK = x; if (!vozA || vozA.paused) return;
  const v = Math.min(1, sfxSrc('pilot').v * gainDe('pilot') * x);
  vozA.volume += (v - vozA.volume) * 0.2;
}
/** Corta la voz que este sonando, con un fundido corto (en seco se oye un clic). */
export function vozPilotoCorta(fo = 0.12) {
  const a = vozA; if (!a || a.paused) return;
  vozA = null;
  const tok = a.fadeTok = ++fadeTok, v0 = a.volume, t0 = performance.now();
  const tick = () => {
    if (a.fadeTok !== tok) return;
    const u = (performance.now() - t0) / 1000 / fo;
    if (u >= 1) { a.volume = 0; a.pause(); return; }
    a.volume = v0 * (1 - u); requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Apaga un one-shot que este sonando (todas sus variantes y copias del pool) con un fundido de
 *  `fo` segundos —no en seco: un corte a pleno volumen es un clic—. Toma el token del fundido, asi
 *  el de `playFaded` que estuviera corriendo se retira. */
export function sfxStop(key, fo) {
  const d = sfxSrc(key); if (!d) return;
  const dur = fo === undefined ? 0.08 : fo;
  for (const rel of d.f) {
    const pool = sfxPool[rel]; if (!pool) continue;
    for (const a of pool.a) {
      if (a) a.espera = false;   // (frenada por la pausa: ya no vuelve)
      if (!a || a.paused) continue;
      const tok = a.fadeTok = ++fadeTok, v0 = a.volume, t0 = performance.now();
      const tick = () => {
        if (a.fadeTok !== tok) return;
        const u = (performance.now() - t0) / 1000 / dur;
        if (u >= 1) { a.volume = 0; a.pause(); return; }
        a.volume = v0 * (1 - u);
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
  }
}

// FUNDIDO de entrada/salida de un one-shot (`fi`/`fo` del catalogo, en segundos).
// Un sample cortado en seco salta de silencio a amplitud plena en una muestra: eso NO es el ataque
// del sonido, es un CLIC, y se escucha por encima del efecto. Igual del otro lado al terminar.
//
// Se hace sobre el volumen del <audio> porque los samples no pasan por WebAudio (no hay nodo de
// ganancia donde programar una rampa). Se lee currentTime por frame en vez de calcular tiempos de
// antemano: en el primer play `duration` todavia puede ser NaN, y asi el fundido de salida
// simplemente no aplica esa vez en lugar de reventar la cuenta.
let fadeTok = 0;
function playFaded(a, vol, fi, fo, t0, fin) {   // (`fin`: el segundo del archivo donde termina, si la cola es silencio)
  a.volume = fi > 0 ? 0 : vol; a.espera = false;
  a.play().catch(() => { });
  if (!fi && !fo) return;
  // TOKEN: el pool REUSA los elementos, y si el mismo vuelve a sonar antes de terminar quedarian
  // dos rampas peleandose el volumen del mismo <audio>. La vieja se corta sola al ver otro token.
  const tok = a.fadeTok = ++fadeTok;
  const tick = () => {
    if (a.fadeTok !== tok || a.ended || (a.paused && !a.espera)) return;
    if (a.espera) { requestAnimationFrame(tick); return; }   // (en la pausa el fundido espera con el sonido)
    const t = a.currentTime, d = fin || a.duration;
    if (fin && t >= fin) { a.pause(); return; }
    let g = 1;
    if (fi > 0) g = Math.min(g, (t - t0) / fi);
    if (fo > 0 && d > 0) g = Math.min(g, (d - t) / fo);   // d NaN (aun sin metadata) → sin salida
    a.volume = Math.max(0, Math.min(1, g)) * vol;
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function sfxLoop(key) {
  if (key in sfxLoopA) return sfxLoopA[key];
  const d = sfxSrc(key); if (!d) return (sfxLoopA[key] = null);
  const a = new Audio(SFXB + d.f[0]); a.loop = true; a.volume = 0;
  return (sfxLoopA[key] = a);
}
let engAltT = 0;   // temporizador del crossfade normal↔normal2
// LA DESCARGA DE LA METRALLA (autor, 4/10). Se detecta por FLANCO, aca y no en el sistema de armas,
// porque es puro sonido: cada vez que la metralla DEJA de tirar —soltaste el boton o se recalento—
// suena la descarga, que se apaga en fundido (`fo` en data/sfx.js); cada vez que vuelve a tirar, la
// descarga se va en un fundido cortito (sfxStop) y entra la rafaga
// (el loop `gun`) de una, a su volumen, sin el fundido de entrada de los loops. (Hubo una CARGA al
// apretar, antes de la rafaga: el autor la saco el mismo dia.)
let tirabaPrev = false;
let compaPrev = false;   // los compañeros tiraban el cuadro anterior (la rafaga arranca y corta en seco, como la tuya)
let chapaT = 0.4;   // el proximo golpe de chapa del fuego del buque (ver updateSfx)
// (sonda) que loops y one-shots estan sonando ahora, con su volumen — para verificar el fuego del buque sin escucharlo
if (typeof window !== 'undefined') window.__sfxdbg = () => {
  const o = {};
  for (const k in sfxLoopA) { const a = sfxLoopA[k]; if (a && !a.paused) o[k] = +a.volume.toFixed(3); }
  for (const rel in sfxPool) for (const a of sfxPool[rel].a) if (a && !a.paused && !a.ended) o[rel.split('/').pop()] = +a.volume.toFixed(3);
  return JSON.stringify({ muted, started: musicStarted, o });
};
/** TU BALA EN EL AGUA (18/12, el autor via DEMO): un golpe corto (data/sfx.js balaAgua, alternados), por la cercania `z`,
 *  con tope (BALA_AGUA.DT) y azar (PROB, TONO): la rafaga larga suena a agua y no a un tambor */
export function balaAlAgua(z, vol = 1) {
  const ahora = performance.now() / 1000;
  if (ahora - balaAguaT < BALA_AGUA.DT || Math.random() > BALA_AGUA.PROB) return;
  balaAguaT = ahora;
  const d = SFX_DEF.balaAgua;
  sfxOne('balaAgua', d.v * BALA_AGUA.V * vol * cercania(z), false, 1 + (Math.random() * 2 - 1) * BALA_AGUA.TONO);
}
let balaAguaT = -1;
/** ALGO CAYO AL AGUA (23/12, el autor: "todo lo que genere splashs"): `tam` 1 chico, 2 medio, 3 grande; `z` a cuantos metros de la camara.
 *  Lo llama quien levanta la salpicadura (core/fx.js y las islas); aca se junta y suena una vez por cuadro, la mas fuerte de cada grupo
 *  (`pasoChapuzones`). Los numeros, en data/mezcla.js CHAPUZON. La espuma de las olas, la lluvia y tu rociada no pasan por aca. */
const chapCola = [], chapSuena = [], chapVistos = [];
let chapUlt = '', chapT = -1e9, chapV = 0;
export function chapuzon(tam, z) { if (!muted && z > -120 && chapCola.length < 40) chapCola.push({ tam, z: Math.abs(z || 0) }); }   // (lo que quedo atras tambien se aleja; a mas de 120 m, nada)
function pasoChapuzones() {
  if (!chapCola.length) return;
  let m = null;
  for (const q of chapCola) { const C = CHAPUZON[q.tam]; q.v = C.v * cercania(q.z / C.LEJOS); if (!m || q.v > m.v) m = q; }
  chapCola.length = 0;
  const C = CHAPUZON[m.tam], ahora = performance.now() / 1000;
  if (ahora - chapT < (m.tam === 1 ? CHAPUZON.JUNTO_CHICO : CHAPUZON.JUNTO) && m.v <= chapV * 1.25) return;   // (la misma caida, o un pedazo del mismo grupo)
  for (let i = chapSuena.length - 1; i >= 0; i--) if (chapSuena[i].a.paused || chapSuena[i].a.ended) chapSuena.splice(i, 1);
  if (chapSuena.length >= CHAPUZON.VOCES) {   // LLENO: entra solo si es mas fuerte que la mas floja, y la corta
    let f = 0; for (let i = 1; i < chapSuena.length; i++) if (chapSuena[i].v < chapSuena[f].v) f = i;
    if (chapSuena[f].v >= m.v) return;
    const s = chapSuena.splice(f, 1)[0]; s.a.fadeTok = ++fadeTok; s.a.pause();
  }
  const roto = k => { const p = sfxPool[SFX_DEF[k].f[0]]; return !!p && p.a.some(a => a && a.error); };
  const hay = C.son.filter(k => k !== chapUlt && sfxSrc(k) && !roto(k));
  // el primero de la lista es el de su tamaño: sale siempre que no haya sido el anterior
  const k = hay[0] === C.son[0] ? hay[0] : hay[(Math.random() * hay.length) | 0];
  if (!k || !sfxOne(k, SFX_DEF[k].v * m.v, false, C.tono * (0.95 + Math.random() * 0.1))) return;
  chapUlt = k; chapT = ahora; chapV = m.v;
  const p = sfxPool[SFX_DEF[k].f[0]], a = p.a[(p.i - 1) % 3];
  for (let i = chapSuena.length - 1; i >= 0; i--) if (chapSuena[i].a === a) chapSuena.splice(i, 1);
  chapSuena.push({ a, v: m.v });
  chapVistos.push({ k, tam: m.tam, z: Math.round(m.z || 0), v: +a.volume.toFixed(3) }); if (chapVistos.length > 30) chapVistos.shift();
}
if (typeof window !== 'undefined') window.__chapuz = () => { const s = JSON.stringify(chapVistos); chapVistos.length = 0; return s; };   // (sonda: lo que sono desde la ultima vez)
/** EL SONIDO DE UN BALAZO EN EL AGUA (21/11, el autor: "sonidos de agua aleatorios por cada efecto de agua que aparece"):
 *  uno de los dos salpicones, a volumen al azar; `cerca` 0..1 lo sube cuanto mas cerca cayo */
export function salpicon(cerca = 0.5) { sfxOne('agua' + ((Math.random() * 2) | 0), Math.min(1, (0.55 + 0.45 * cerca) * (0.8 + Math.random() * 0.2))); }
// `w` es un snapshot de solo lectura del mundo. Antes esto leia 7 variables del closure de
// game.js; pasarlas explicitas deja el modulo probable por si solo y sin dependencias ocultas.
const slowPrev = {};
let gasPrev = 0, apagaSuena = false;   // la palanca del cuadro anterior, y si suena el motor que se apaga
export function updateSfx(dt, w) {
  for (const k of SFX_LOOP_KEYS) sfxTgt[k] = 0;
  pasoChapuzones();
  // EL FOCO DEL RADAR (data/mezcla.js): te estan pintando (DETECTANDO) o el verde suena cerca del techo
  focoMeta = muted || enPausa ? 0 : Math.max(detOn ? 1 : 0, rvOn ? rvCerca : 0);
  tickFoco(dt);
  const flying = w.state === 'play' || w.state === 'takeoff';
  if (!flying || muted) postcombustion(dt, false);
  // LA PALANCA LLEGO A 0 (25/12, data/sfx.js motorApaga): el motor se apaga, una vez; si vuelve el gas o se deja de volar, se va en un fundido corto.
  // `w.gas` es la palanca misma y no motorK, que tambien da 0 mientras se frena
  { const vuela = w.state === 'play', g = vuela ? w.gas || 0 : 0;
    if (apagaSuena && (!vuela || g > 0.005)) { sfxStop('motorApaga', 0.4); apagaSuena = false; }
    if (vuela && gasPrev > 0.005 && g <= 0.005) apagaSuena = sfxOne('motorApaga');
    gasPrev = g; }
  if (!flying) tirabaPrev = false;   // fuera de vuelo no hay rafaga que soltar (la descarga no suena al volver)
  if (!muted) {
    if (flying && w.plane) {
      // motor: crossfade lento entre las dos tomas de crucero
      engAltT += dt;
      const mixB = 0.5 + 0.5 * Math.sin(engAltT / 14 * Math.PI * 2);
      // EL MOTOR SIGUE AL GAS (REGULADOR, 7/12, data/tuning.js MOTOR_SON): `w.motorK` 0 callado … 1 normal … 2 a fondo
      // (7/12) EN LA CARRERA, DESDE EL PRIMER GAS HASTA QUE LEVANTA, suena EL ARRANQUE solo; al levantar se funden
      const mk = w.arranque ? 0 : w.motorK ?? 1;
      if (w.arranque) sfxTgt.arranque = SFX_DEF.arranque.v;
      sfxTgt.engN = SFX_DEF.engN.v * (1 - mixB * 0.85) * mk;
      sfxTgt.engN2 = SFX_DEF.engN2.v * (0.15 + mixB * 0.85) * mk;
      // EL TURBO PEGA FUERTE AL PRENDERLO Y DESPUES SE ASIENTA (21/11, el autor: "que suene fuerte cuando lo activo y
      // que baje a un poco mas de la mitad mientras mantengo"): `abEnv` 1 → TURBO_SOST en TURBO_CAE s, pasado el golpe
      turboT = w.boost ? turboT + dt : 0;
      abEnv = turboT < TURBO_GOLPE ? 1 : 1 - (1 - TURBO_SOST) * Math.min(1, (turboT - TURBO_GOLPE) / TURBO_CAE);
      if (w.boost) sfxTgt.turbo = SFX_DEF.turbo.v * abEnv;               // turbo en loop con fade
      postcombustion(dt, !!w.boost);                                      // …y la poscombustion encima
      // EL AGUA, y con el poder puesto MAS FUERTE (RF-05). Es la mitad que queda cuando el mundo se
      // apaga: motor y agua. Que el agua SUBA mientras todo lo demas baja es lo que hace que el
      // silencio no se lea como que se rompio el sonido — se lee como que te acercaste al mar.
      if (w.state === 'play' && w.plane.y <= BANDA_ALT) sfxTgt.waterNear = SFX_DEF.waterNear.v * (rasOn ? RAS_AGUA : 1);
      // (el Hercules no tiene metralla: su cañon suena tiro a tiro en flight.js — `canon`)
      const tirando = w.state === 'play' && w.firing && !w.overheat && !w.canon;
      // cual de las tres metrallas suena (METRALLAS en data/tuning.js): si cambia entre corridas, la
      // que sonaba se apaga sola por el fundido de los loops
      const gk = (METRALLAS[w.metralla] || METRALLAS[1]).sfx, gd = SFX_DEF[gk];
      if (tirando) {
        sfxTgt[gk] = gd.v;                                                // metralla
        if (!tirabaPrev) {                                                // APRETASTE: corta la descarga y entra la rafaga ya
          sfxStop('descarga');
          const g = sfxLoop(gk);
          if (g) {
            if (gd.bucle) { try { g.currentTime = gd.entra || 0; } catch (e) { } }    // la de ORO: arranca del giro; la comun, de su primer tiro (`entra`)
            g.volume = gd.v * gainDe(gk);
            // cada rafaga, un tono apenas distinto (METRALLA_TONO): el mismo loop siempre igual cansa
            g.preservesPitch = false; g.playbackRate = 1 + (Math.random() * 2 - 1) * METRALLA_TONO;
          }
        }
      } else if (tirabaPrev) {                                            // SOLTASTE (o se recalento)
        sfxOne('descarga');
        // (23/11, el autor: "se traban los tiros pero sigue el sonido"): la rafaga se CORTA en seco, las tres — el fundido
        // de los loops (~1,3 s) la dejaba sonando con el cañon ya trabado; la cola la pone la descarga
        { const g = sfxLoop(gk); if (g) { g.volume = 0; g.pause(); } }
      }
      tirabaPrev = tirando;
      // AMBIENTE POR CONTEXTO DEL MAPA — y con el poder puesto, NADA. La tormenta, la batalla y el
      // viento son el MUNDO, y el mundo es justo lo que el poder apaga: quedan el motor y el agua,
      // que son el avion. Se saltea el bloque entero en vez de bajarle el volumen a cada capa para
      // que agregar una capa nueva no se olvide de callarse.
      if (rasOn) { /* el silencio (RF-05) */ } else if (w.cfg.sky === 'storm') {
        if (w.cfg.terrain === 'sea' || w.cfg.terrain === 'coast') sfxTgt.ambStorm = SFX_DEF.ambStorm.v;
        else sfxTgt.ambRain = SFX_DEF.ambRain.v;
      } else if (w.cfg.terrain === 'coast') {
        // COSTA: el desembarco esta EN CURSO, asi que la batalla se escucha SIEMPRE de fondo
        // (no solo cuando pasa un grupo cerca, como en tierra). Va al 50%.
        sfxTgt.ambWarNear = AMB_COAST_V;
      } else if (w.cfg.terrain === 'land') {
        const near = w.soldiers && w.soldiers.some(sd => !sd.dead && sd.z > 3 && sd.z < 90);
        if (near) sfxTgt.ambWarNear = SFX_DEF.ambWarNear.v;
        else if (w.cfg.obstacles > 0) sfxTgt.ambWarFar = SFX_DEF.ambWarFar.v;
        else sfxTgt.ambWind = SFX_DEF.ambWind.v;
      }
    }
    // LA CORRENTADA SE OYE (23/12): el soplido del viento crece con el aviso y sigue mientras hunde (systems/vientoAlto.js)
    if (w.state === 'play' && !rasOn && vientoAlto.avisa > 0) sfxTgt.ambWind = SFX_DEF.ambWind.v * (0.6 + 0.4 * vientoAlto.avisa);
    if (w.state === 'momentum') sfxTgt.alarm = SFX_DEF.alarm.v;           // alarma durante el momentum
    // LA CAMARA LENTA: el reloj del MOMENTUM y el slow_3 de la COBRA, cada uno desde el principio al prenderse
    if (w.tempo) sfxTgt.momClock = SFX_DEF.momClock.v;
    if (w.freno) sfxTgt.frenoSlow = SFX_DEF.frenoSlow.v * FRENO_SLOW;   // (24/12: debajo del freno, data/piruetas_son.js)
    for (const [k, on] of [['momClock', !!w.tempo], ['frenoSlow', !!w.freno]]) {
      if (on && !slowPrev[k]) { const a = sfxLoop(k); if (a) try { a.currentTime = 0; } catch (e) { } }
      slowPrev[k] = on;
    }
    // EL FUEGO DEL BUQUE (21/11): cerca del barco que te tira, las balas pasando (en loop) y, cada tanto y al azar, un
    // golpe de chapa — uno de cuatro, a volumen variable, cada 0,6 a 2,2 s
    if (w.state === 'play' && w.fuegoBuque) {
      sfxTgt.balasCerca = SFX_DEF.balasCerca.v;
      chapaT -= dt;
      // (la chapa, al azar mientras dura la rafaga: balas que rozan el avion — 21/11, "lo mismo con el sonido metalico")
      if (chapaT <= 0) { chapaT = 0.3 + Math.random() * 0.8; sfxOne('chapa' + ((Math.random() * 4) | 0), 0.8 + Math.random() * 0.2); }
      // (el agua ya no va por reloj: suena con CADA pique que se ve — `salpicon()`, lo llaman game.js y teatro.js)
    } else chapaT = 0.4;
    // LAS RAFAGAS DE LOS COMPAÑEROS (6/12, game.js rafagaCompa): arrancan y cortan en seco — sin el fundido de los loops,
    // que las volvia un chorro parejo
    { const on = w.state === 'play' && !!w.fuegoCompas, a = sfxLoop('gunCompa');
      if (on) { sfxTgt.gunCompa = SFX_DEF.gunCompa.v; if (a && !compaPrev) a.volume = SFX_DEF.gunCompa.v * gainDe('gunCompa'); }
      else if (compaPrev && a) { a.volume = 0; a.pause(); }
      compaPrev = on; }
    // …y la del buque de LA SUELTA, por distancia: solo cerca o encima (systems/blanco.js alarmaVol, 0..1)
    if (w.state === 'play' && w.alarmaBuque > 0) sfxTgt.alarm = SFX_DEF.alarm.v * w.alarmaBuque;
  }
  for (const k of SFX_LOOP_KEYS) {
    const a = sfxLoop(k); if (!a) continue;
    // `bucle` (data/sfx.js): da vueltas por un tramo y no por el archivo entero
    const b = SFX_DEF[k].bucle;
    if (b && !a.paused && a.currentTime >= b[1]) { try { a.currentTime = b[0]; } catch (e) { } }
    const tgt = Math.min(1, (sfxTgt[k] || 0) * gainDe(k));   // (7/12: tope 1 — un volumen mayor tira excepcion en <audio>)
    a.volume += (tgt - a.volume) * Math.min(1, dt * 3.5);
    if (tgt > 0 && a.paused && musicStarted) { if (SFX_DEF[k].desde0) { try { a.currentTime = 0; } catch (e) { } } a.play().catch(() => { }); }
    else if (tgt === 0 && !a.paused && a.volume < 0.012) { a.pause(); a.volume = 0; }
  }
}
// la música del lobby suena SOLO en las pantallas previas a arrancar (selección de modo + menú);
// desde que empieza la partida (takeoff/play) y en sus pantallas de fin (derribado, nivel, victoria,
// objetivo) suena la del juego — nunca la del lobby.
// LOBBY = TODA la navegacion previa a jugar: portada, eleccion de modo, OPCIONES y eleccion de
// avion. Ahi suena SIEMPRE lobby.mp3 en loop, sin cortes al pasar de una pantalla a otra.
//
// 'options' faltaba, y el aviso de abajo lo habia anticipado: entrar a configurar cortaba la
// musica del lobby y arrancaba la del juego. Ahora ademas es LA pantalla de configuracion (absorbio
// al menu [M]), asi que se pasa mucho mas tiempo ahi.
//
// El unico corte a proposito es 'story': ahi arranca la campaña y entra el himno (musStory).
//
// ⚠️ SI SE AGREGA UN ESTADO PREVIO AL JUEGO, VA ACA. Olvidarlo hace que suene la pista del juego
// en una pantalla de menu. Ojo tambien con render: game.js tiene su PROPIO inLobby() para rotar el
// fondo, y las dos listas tienen que decir lo mismo.
function inLobby(state) {
  // 'campmenu', 'quickmenu', 'mejoras' y 'saves' son navegacion PREVIA a jugar igual que las otras:
  // faltaban (el aviso de arriba lo habia anticipado) y entrar al submenu de HISTORIA cortaba la
  // musica del lobby para arrancar la del juego, sin que hubiera juego todavia.
  return state === 'title' || state === 'modeselect' || state === 'options' || state === 'menu'
    || state === 'campmenu' || state === 'quickmenu' || state === 'pruebas' || state === 'misiones'
    || state === 'mejoras' || state === 'saves' || state === 'libroavion' || state === 'dificultad' || state === 'album' || state === 'ranking' || state === 'gracias' || state === 'estadisticas';
}
// EL LIBRO DE VUELO CON STORY.mp3 (23/11, el autor: "reproducir cada vez que arranca una mision de libro de vuelo el mp3
// STORY a la mitad de volumen, y que se mantenga en la parte de elegi tu avion"): con `libro` (lo pasa game.js), el
// contexto ('story') y ELEGI TU AVION ('libroavion') suenan con el himno a VOL_LIBRO de su volumen, sin cortarse entre
// las dos pantallas (es la misma pista: no se reinicia). Al despegar entra la musica del vuelo, como siempre.
const VOL_LIBRO = 0.5;
let lastLibro = false;
export function updateMusic(state, libro = lastLibro) {
  lastState = state; lastLibro = libro;
  if (muted) { if (eng) eng.g.gain.value = 0; return; }
  // pistas: HISTORIA (himno epico) / lobby / juego (la pista del reproductor o la del nivel)
  const gm = gameTrack();
  // EL ARRANQUE DEL FICHIN retiene la musica hasta que entra la ficha (ver `retenerMusica`)
  // ...y EN PAUSA tampoco suena nada (autor, 16/10: ver pausarAudio)
  // ...y LA TARJETA DE MISION va sin musica (autor, 16/10): solo el zumbido y las teclas (ver zumbido)
  // (…salvo la tarjeta del LIBRO DE VUELO: ahi arranca STORY.mp3, ver VOL_LIBRO)
  const tarjetaMuda = enTarjeta && !(libro && state === 'story');
  if (musicaRetenida || tarjetaMuda || musPausa) { for (const m of [musLobby, musStory, ...PLAYLIST, musMision]) if (!m.paused) m.pause(); return; }
  const conLibro = libro && (state === 'story' || state === 'libroavion');
  // (con un tema elegido en la placa de OPCIONES, los menus suenan con ese y no con el del lobby)
  const menuTema = inLobby(state) && !!temaMenu;
  if (menuTema && !mismoSrc(musMision, temaMenu)) { misionSrc = temaMenu; musMision.src = temaMenu; }
  const want = state === 'story' || conLibro ? musStory : inLobby(state) ? (menuTema ? musMision : musLobby) : gm;
  for (const m of [musLobby, musStory, ...PLAYLIST, musMision]) if (m !== want && !m.paused) m.pause();
  if (musicStarted && want.paused && (want !== musStory || MUSIC_STORY) && !(capasOn && want === gm)) {
    // entrar al lobby, arrancar un mapa o pasar a una cinematica REINICIA la pista: se vuelve a
    // escuchar desde el principio, no desde donde quedo la vez anterior.
    if (want !== curTrack) { try { want.currentTime = 0; } catch (e) { } }
    want.play().catch(() => { });
  }
  curTrack = want;
  // el lobby y la historia no tienen mezcla dinamica: su base por el grupo de la musica
  if (want === musLobby) musLobby.volume = Math.min(1, VOL_LOBBY * busGain('musica'));
  else if (menuTema && want === musMision) musMision.volume = Math.min(1, VOL_LOBBY * 1.4 * busGain('musica') * recorte(musMision));   // (las de vuelo vienen ~3 dB abajo del lobby)
  else if (want === musStory) musStory.volume = Math.min(1, VOL_STORY * (conLibro ? VOL_LIBRO : 1) * busGain('musica'));
  // mezcla dinamica: en MOMENTUM la musica se AHOGA (camara lenta, como bajo el agua) y
  // las explosiones grandes la agachan un instante (ducking). Lerp por frame → suave.
  //
  // Y EN EL PODER RASANTE, EL SILENCIO (SPEC_PODER_RASANTE RF-05). Es el unico boost del juego que
  // BAJA el volumen — todos los demas gritan y este susurra, y esa es una de las cinco cosas que
  // lo hacen suyo (§7). La musica no se apaga del todo: queda un hilo de concentracion debajo
  // (RAS_MUS), que es lo que Matias pidio el 23/8. Con cero se leia como un bug de audio.
  //
  // El LERP es el mismo de siempre (0.08 por cuadro), asi que la entrada es un agachon suave y la
  // salida —al soltar el poder— es la EXHALACION que pide el spec: el sonido volviendo solo. No
  // hace falta programarla; es la misma rampa leida al reves.
  // (16/10, el autor: "bajemos un poco la musica" — de 0.30 a 0.22, y lo demas en la misma proporcion)
  const tv = Math.min(1, (rasOn ? RAS_MUS : state === 'momentum' ? 0.05 : VOL_JUEGO) * (duckT > 0 ? 0.45 : 1) * busGain('musica') * recorte(gm));
  gm.volume += (tv - gm.volume) * 0.08;
  // LA MUSICA EN CAPAS (systems/capas.js) toma el lugar de la pista de la partida: la de siempre se calla
  if (capasOn && want === gm && !gm.paused) gm.pause();
}

// ---------- LA MUSICA EN CAPAS (systems/capas.js, docs/produccion/MUSICA_CAPAS.md) ----------
// El reproductor de capas vive aparte, pero el AudioContext y el volumen son de este modulo: de aca
// salen el contexto y el volumen de la musica de juego con TODO lo que la mezcla ya sabe (mute,
// bloqueo, OPCIONES, ducking, RASANTE, MOMENTUM, pausa, tarjeta). Mientras suenan, la pista normal de
// la partida no arranca (updateMusic).
let capasOn = false;
export function capasSonando(v) { capasOn = !!v; }
export function contextoAudio() { return ctxAudio(); }
export function volumenMusicaJuego() {
  if (muted || musicaRetenida || enTarjeta || musPausa || inLobby(lastState)) return 0;
  return (rasOn ? RAS_MUS : lastState === 'momentum' ? 0.05 : VOL_JUEGO) * (duckT > 0 ? 0.45 : 1) * busGain('musica');
}
function startMusicOnce(state) { if (musicStarted || muted || musicaRetenida) return; musicStarted = true; updateMusic(state || 'modeselect'); }

// ---------- EL ARRANQUE DEL FICHIN (pedido del autor, 3/10/2026) ----------
// Al abrir el programa: negro, se ve el gabinete, el tubo SE PRENDE como un televisor y suena un
// INSERT COIN de 8 bits — y recien ahi el juego, con su musica. La parte visual es de
// render/arranque.js; aca viven los dos sonidos (sintetizados: no hay archivo que cargar ni que
// pueda faltar) y el freno de la musica, que si no arrancaria sola al cargar (ARRANQUE INMEDIATO).
let musicaRetenida = false;
/** Frena (true) o suelta (false) la musica del juego. Al soltar arranca como si recien cargara. */
export function retenerMusica(v) {
  musicaRetenida = !!v;
  if (!musicaRetenida) startMusicOnce(lastState || 'title');
}

/** El AudioContext, creado si hace falta. En Electron no espera un gesto (autoplayPolicy). */
function ctxAudio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (AC && AC.state === 'suspended') AC.resume();
  return AC;
}
/** Una nota agendada a `t` segundos de ahora: ataque seco y caida exponencial, como un chip. */
function nota(f, t, dur, type, vol, slide) {
  const o = AC.createOscillator(), g = AC.createGain(), t0 = AC.currentTime + t;
  o.type = type; o.frequency.setValueAtTime(f, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(AC.destination); o.start(t0); o.stop(t0 + dur + 0.02);
}

/** EL TUBO QUE SE PRENDE: el golpe grave del rele, el chisporroteo de la estatica del vidrio y el
 *  silbido fino del fly-back, que queda un rato y se va. */
export function sonidoTubo() {
  if (muted || !ctxAudio()) return;
  try {
    nota(110, 0, 0.22, 'sine', 0.28, 38);                 // el golpe
    const n = AC.sampleRate * 0.4, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2) * (Math.random() < 0.3 ? 1 : 0.25);
    const s = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter();
    fl.type = 'highpass'; fl.frequency.value = 2400; g.gain.value = 0.07;
    s.buffer = buf; s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start();
    nota(9200, 0.05, 1.3, 'sine', 0.008);                 // el silbido
  } catch (e) { }
}

/** INSERT COIN, propio: la moneda (dos notas, la segunda sostenida) y un arpegio corto de onda
 *  cuadrada que sube y remata una octava arriba — el "listo, jugá" de cualquier fichin. */
export function sonidoFicha() {
  if (muted || !ctxAudio()) return;
  try {
    nota(988, 0, 0.07, 'square', 0.07);                   // si
    nota(1319, 0.07, 0.32, 'square', 0.07);               // mi, sostenido
    const arp = [784, 988, 1175, 1568];                   // sol si re sol
    arp.forEach((f, i) => nota(f, 0.42 + i * 0.065, 0.07, 'square', 0.05));
    nota(2093, 0.42 + arp.length * 0.065, 0.3, 'square', 0.055);   // do, arriba
    nota(1047, 0.42 + arp.length * 0.065, 0.3, 'triangle', 0.08);  // con el bajo
  } catch (e) { }
}

// ---------- LA POSCOMBUSTION (autor, 16/10) ----------
// Al apretar el turbo suena el ARRANQUE (afterburner_start, una vez). Si se lo mantiene, ENCIMA del final
// del arranque —un segundo antes de que termine— entra el SOSTENIDO (afterburner_2) en loop, con un fundido
// de ese mismo segundo: el empalme no se oye. Al soltar, los dos se van en un fundido corto.
const AB = { encima: 1, sale: 0.25 };
const TURBO_GOLPE = 0.6, TURBO_CAE = 1.4, TURBO_SOST = 0.55;   // el golpe del turbo (s), cuanto tarda en asentarse, y a cuanto
let turboT = 0, abEnv = 1;
let abI = null, abS = null, abT = -1, abPrev = false;
function abAudio(key) {
  const d = sfxSrc(key); if (!d) return null;
  const a = new Audio(SFXB + d.f[0]); a.volume = 0; return a;
}
function postcombustion(dt, on) {
  if (!SFXB) return;
  if (on && !muted && !enPausa) {
    if (!abI) { abI = abAudio('abInicio'); abS = abAudio('abSostenido'); if (!abI) return; }
    if (!abPrev) {                                   // APRETASTE: el arranque, desde el principio
      abT = 0; abPrev = true;
      try { abI.currentTime = 0; } catch (e) { } abI.volume = SFX_DEF.abInicio.v * gainDe('abInicio') * abEnv; abI.play().catch(() => { });
      if (abS && !abS.paused) { abS.pause(); abS.volume = 0; }
    }
    abT += dt;
    if (!abI.paused) abI.volume = SFX_DEF.abInicio.v * gainDe('abInicio') * abEnv;   // (se asienta con el turbo)
    const durI = abI.duration > 0 ? abI.duration : 5.6, tEnc = durI - AB.encima;
    if (abS && abT >= tEnc) {
      const D = SFX_DEF.abSostenido;
      if (abS.paused) { try { abS.currentTime = D.desde; } catch (e) { } abS.play().catch(() => { }); }
      if (abS.currentTime >= D.hasta) { try { abS.currentTime = D.desde; } catch (e) { } }
      const u = Math.min(1, (abT - tEnc) / AB.encima);
      abS.volume = D.v * gainDe('abSostenido') * u * abEnv;
      if (!abI.paused) abI.volume = SFX_DEF.abInicio.v * gainDe('abInicio') * (1 - u) * abEnv;   // el arranque se apaga mientras entra el otro
    }
    return;
  }
  // SOLTASTE (o salio del vuelo): los dos se van en AB.sale segundos
  abPrev = false;
  if (abT < 0 || !abI) return;
  const k = Math.max(0, 1 - dt / AB.sale);
  abI.volume *= k; if (abS) abS.volume *= k;
  if (abI.volume < 0.01 && (!abS || abS.volume < 0.01)) {
    abI.pause(); if (abS) abS.pause(); abT = -1;
  }
}

// ---------- CORTAR TODO AL EMPEZAR (7/12, el autor: "Asegurate de STOPEAR LA REPRODUCCION cada vez que arranca otra partida
// o se reinicia" — "de todos los sonidos del juego") ----------
// Corta en seco los efectos —loops (vuelven al principio), one-shots, la zona de radar, el silbido del misil, la caida, la
// poscombustion y el oscilador del motor— y deja las metas en 0. La MUSICA no: tiene su propia regla (setRunMusic / `keep`).
/** Un loop solo, en seco y al principio (la carrera que vuelve a la cabecera corta su ARRANQUE). */
export function cortarLoop(k) { sfxTgt[k] = 0; const a = sfxLoopA[k]; if (a) { if (!a.paused) a.pause(); a.volume = 0; try { a.currentTime = 0; } catch (e) { } } }
export function cortarSonidos() {
  for (const k of SFX_LOOP_KEYS) { sfxTgt[k] = 0; const a = sfxLoopA[k]; if (a) { if (!a.paused) a.pause(); a.volume = 0; try { a.currentTime = 0; } catch (e) { } } }
  for (const rel in sfxPool) for (const a of sfxPool[rel].a) if (a) { a.espera = false; if (!a.paused) { a.pause(); try { a.currentTime = 0; } catch (e) { } } }
  tiroOn = false;
  if (rvA && !rvA.paused) rvA.pause();
  if (detA && !detA.paused) { detA.pause(); detOn = false; }
  if (mcG && AC) mcG.gain.setTargetAtTime(0, AC.currentTime, 0.02);
  if (silb && AC) { silb.g.gain.setTargetAtTime(0, AC.currentTime, 0.02); silb.gn.gain.setTargetAtTime(0, AC.currentTime, 0.02); }
  if (abI) { abI.pause(); if (abS) abS.pause(); abT = -1; abPrev = false; }
  if (eng) eng.g.gain.value = 0;
  tirabaPrev = false; compaPrev = false; turboT = 0;
}

// ---------- LA PAUSA (autor, 16/10: "en pausa el sonido de atras debe frenar, al igual que la musica, todo") ----------
// Con el juego en pausa update() no corre, asi que los loops de ambiente (la batalla en tierra, el viento,
// la lluvia, el agua) quedaban sonando con el ultimo volumen que tenian. Ahora la pausa calla TODO: la
// musica (updateMusic lee `enPausa`), los loops, la zona de radar y los one-shots que esten sonando. Al
// volver, los loops y la musica retoman solos en el cuadro siguiente.
// LOS ONE-SHOTS (23/12, el autor: "cuando exploto la bomba en el tutorial la bomba se corto el sonido"): el dialogo que congela los
// mataba a la mitad, y la explosion mas larga dura 10 s. Ahora, en un DIALOGO lo que ya estaba sonando termina; en la PAUSA se
// frena todo como siempre y al volver sigue donde estaba. Los que son motor o radar (CONTINUOS) se frenan en los dos y despues siguen.
const CONTINUOS = ['lv1', 'motorApaga', 'radarDetecta', 'radarAzul', 'exocetSale'];
let enPausa = false, musPausa = false;
function frenarOneShots(todos) {
  const cont = new Set(CONTINUOS.flatMap(k => SFX_DEF[k].f));
  for (const rel in sfxPool) if (todos || cont.has(rel)) for (const a of sfxPool[rel].a) if (a && !a.paused && !a.ended) { a.espera = true; a.pause(); }
}
/** Lo que freno la pausa sigue (`sigue`), o se olvida si ya no se esta volando. `cont`: los continuos quedan frenados (hay un dialogo debajo). */
function soltarOneShots(sigue, cont) {
  const no = new Set(cont ? CONTINUOS.flatMap(k => SFX_DEF[k].f) : []);
  for (const rel in sfxPool) if (!no.has(rel)) for (const a of sfxPool[rel].a) if (a && a.espera) { a.espera = false; if (sigue && !muted) a.play().catch(() => { }); }
}
/** Lo pide game.js en cada cuadro con el estado de la pausa. Idempotente.
 *  `musica`: si tambien se calla la musica. La pausa real la calla; el dialogo que congela el juego
 *  (tutorial, consignas) calla solo los efectos y deja seguir la musica (autor, 19/11).
 *  `sigue`: si al soltar la pausa se sigue volando (si se salio al menu, lo frenado no vuelve). */
export function pausarAudio(v, musica = v, sigue = true) {
  v = !!v; musica = !!musica && v;
  const cambioMus = musica !== musPausa;
  musPausa = musica;
  if (v && (cambioMus || !enPausa)) { if (musica) frenarOneShots(true); else { soltarOneShots(sigue, true); frenarOneShots(false); } }
  else if (!v && enPausa) soltarOneShots(sigue, false);
  if (v === enPausa) { if (cambioMus) updateMusic(lastState); return; }
  enPausa = v;
  if (v) {
    for (const k of SFX_LOOP_KEYS) { const a = sfxLoopA[k]; if (a && !a.paused) a.pause(); }
    if (rvA && !rvA.paused) rvA.pause();
    if (detA && !detA.paused) { detA.pause(); detOn = false; }
    if (mcG && AC) mcG.gain.setTargetAtTime(0, AC.currentTime, 0.02);   // el silbido del misil que viene
    if (silb && AC) { silb.g.gain.setTargetAtTime(0, AC.currentTime, 0.02); silb.gn.gain.setTargetAtTime(0, AC.currentTime, 0.02); }   // (1/12: y el de la caida sin gas)
    if (abI) { abI.pause(); if (abS) abS.pause(); abT = -1; abPrev = false; }
    if (eng) eng.g.gain.value = 0;
  }
  updateMusic(lastState);
}

// ---------- LAS PANTALLAS (pedido del autor, 16/10/2026) ----------
// EL ARRANQUE DE LA PC: el booting suena desde el negro, antes de que prenda el tubo, y sigue debajo
// del BIOS (es el disco y el ventilador de la maquina cargando). Cuando aparece INSERTE FICHA NO se
// apaga: BAJA y queda de fondo, bajito, hasta que la ficha da paso a la portada (autor, 16/10). Por
// eso es un <audio> propio y no un one-shot del pool: hay que poder moverle el volumen a mitad de
// camino. En loop por las dudas: el aviso espera una tecla sin limite y el archivo dura dos minutos.
const BOOT = { alto: 0.8, bajo: 0.16 };
let bootA = null, bootTok = 0;
function rampaBoot(v1, seg, alFinal) {
  const a = bootA, tok = ++bootTok, v0 = a.volume, t0 = performance.now();
  const tick = () => {
    if (tok !== bootTok) return;
    const u = Math.min(1, (performance.now() - t0) / 1000 / seg);
    a.volume = v0 + (v1 - v0) * u;
    if (u < 1) requestAnimationFrame(tick); else if (alFinal) alFinal();
  };
  requestAnimationFrame(tick);
}
/** El booting de la PC: 'alto' arranca, 'bajo' lo deja de fondo, false lo apaga en fundido. */
export function arranquePc(nivel) {
  if (nivel === 'alto') {
    const d = sfxSrc('bootPc'); if (!d || muted) return;
    if (!bootA) { bootA = new Audio(SFXB + d.f[0]); bootA.loop = true; }
    bootA.volume = 0; bootA.currentTime = 0; bootA.play().catch(() => { });
    rampaBoot(BOOT.alto * gainDe('bootPc'), 0.3);
  } else if (!bootA || bootA.paused) {
    return;
  } else if (nivel === 'bajo') {
    rampaBoot(BOOT.bajo * gainDe('bootPc'), 0.8);
  } else {
    rampaBoot(0, 1.2, () => bootA.pause());
  }
}

// EL ZUMBIDO DE LA TARJETA: humming MUY bajito mientras esta en pantalla la tarjeta de mision. Es un
// loop propio (no del catalogo de loops de vuelo, que se manejan por contexto de juego) y entra y sale
// con una rampa corta, asi prender/apagar cada cuadro no hace clic.
const ZUMBIDO_V = 0.07;
let zumbidoA = null, zumbidoOn = false, zumbidoRaf = 0;
// mientras se ve la tarjeta la MUSICA SE CALLA (autor, 16/10: "quita las musicas mientras esa
// pantalla esta activa"). Es un flag aparte del zumbido: sin samples (build web) no hay zumbido,
// pero la musica igual se tiene que ir. Lo lee updateMusic.
let enTarjeta = false;
/** Lo pide game.js en cada cuadro: true mientras se ve una tarjeta de mision. Idempotente. */
export function zumbido(on) {
  if (!!on !== enTarjeta) { enTarjeta = !!on; updateMusic(lastState); }
  on = !!on && !muted && !!SFXB;
  if (on === zumbidoOn) return;
  zumbidoOn = on;
  if (on && !zumbidoA) { zumbidoA = new Audio(SFXB + 'screens/humming.mp3'); zumbidoA.loop = true; zumbidoA.volume = 0; }
  if (!zumbidoA) return;
  if (on) zumbidoA.play().catch(() => { });
  const a = zumbidoA, tok = ++zumbidoRaf, v0 = a.volume, v1 = on ? ZUMBIDO_V : 0, t0 = performance.now();
  const tick = () => {
    if (tok !== zumbidoRaf) return;
    const u = Math.min(1, (performance.now() - t0) / 400);
    a.volume = v0 + (v1 - v0) * u;
    if (u < 1) requestAnimationFrame(tick);
    else if (!on) a.pause();
  };
  requestAnimationFrame(tick);
}

// LA ZONA DE RADAR ENEMIGO (autor, 16/10). Al entrar en su alcance —cuando la linea verde empieza a
// barrer la pantalla— suena green_radar_start (eso lo dispara game.js con el barrido); despues queda
// green_radar en loop, y su volumen lo pone LO CERCA QUE ESTES DE QUE TE VEAN: bajito al ras, sube a
// medida que te acercas al techo del radar, y a pleno por encima, con la pantalla en verde. Se va en
// fundido al salir. El archivo trae 0,6 s de silencio en cada punta: en vez de `loop` (que los repetiria
// cada vuelta) se da vuelta a mano entre `desde` y `hasta`.
// `leve`: lo que suena en la zona mientras NO te estan detectando (18/10, el autor: "bajarlo mas, que apenas sea
// leve; cuando empieza a mostrar DETECTANDO, al volumen de ahora"). Detectando, de `lejos` a `visto` como siempre.
const RV = { leve: 0.015, lejos: 0.06, visto: 0.5, desde: 0.6, hasta: 56.55, trasInicio: 3.6 };
let rvA = null, rvOn = false, rvCerca = 0;
/** Lo pide game.js en cada cuadro. `adentro`: en el alcance del radar enemigo. `t`: segundos desde que
 *  entraste (el barrido; el loop entra cuando termina green_radar_start). `cerca`: 0 al ras, 1 en el
 *  techo del radar o por encima. */
export function zonaRadar(adentro, t, cerca, detectandoYa) {
  adentro = !!adentro && !muted && !!SFXB;
  if (adentro && !rvA) { rvA = new Audio(SFXB + SFX_DEF.radarVerde.f[0]); rvA.volume = 0; }
  if (!rvA) return;
  const suena = adentro && (t || 0) >= RV.trasInicio;
  if (suena && !rvOn) { rvOn = true; try { rvA.currentTime = RV.desde; } catch (e) { } rvA.volume = 0; rvA.play().catch(() => { }); }
  if (!suena && rvOn && rvA.volume < 0.005) { rvOn = false; rvA.pause(); return; }
  if (!rvOn) return;
  if (rvA.paused && suena) rvA.play().catch(() => { });   // volviendo de la pausa
  if (rvA.currentTime >= RV.hasta) try { rvA.currentTime = RV.desde; } catch (e) { }
  const c = Math.max(0, Math.min(1, cerca || 0));
  rvCerca = suena ? c : 0;
  // (el volumen sale del grupo de atencion: RV dice cuanto de su pleno, el grupo cuanto pesa el pleno)
  const meta = suena ? (detectandoYa ? RV.lejos + (RV.visto - RV.lejos) * c : RV.leve) * gainDe('radarVerde') : 0;
  rvA.volume += (meta - rvA.volume) * (suena ? 0.08 : 0.06);
}

// DETECTANDO (autor, 16/10): detecting_2 en loop mientras estas arriba del techo del radar y la barra
// sube — te estan pintando. Entra y sale con una rampa corta. Lo pide game.js en cada cuadro.
let detA = null, detOn = false;
export function detectando(on) {
  on = !!on && !muted && !enPausa && !!SFXB;
  if (on && !detA) { detA = new Audio(SFXB + SFX_DEF.radarDetectando.f[0]); detA.loop = true; detA.volume = 0; }
  if (!detA) return;
  if (on && !detOn) { detOn = true; try { detA.currentTime = 0; } catch (e) { } detA.play().catch(() => { }); }
  const meta = on ? SFX_DEF.radarDetectando.v * gainDe('radarDetectando') : 0;
  detA.volume += (meta - detA.volume) * (on ? 0.3 : 0.15);
  if (!on && detOn && detA.volume < 0.01) { detOn = false; detA.pause(); }
}

/** EL MISIL QUE TE VIENE ENCIMA (18/10, el autor: "los misiles que nos tiran, cuando estan cerca, deben sonar").
 *  No hay muestra del Sidewinder (ni de ningun misil enemigo en vuelo: solo los lanzamientos), asi que se
 *  sintetiza: el silbido del motor cohete — ruido por un pasabanda — que crece y se afina a medida que el mas
 *  cercano se acerca. Lo pide game.js en cada cuadro con la distancia en metros (Infinity = ninguno). Sale por
 *  el grupo ENEMIGO (perilla AMBIENTE). Cuando aparezca una grabacion buena, reemplaza a esto. */
const MC = { lejos: 140, cerca: 6, max: 0.9, f0: 700, f1: 2800 };
let mcSrc = null, mcF = null, mcG = null;
export function misilCerca(d) {
  const on = !muted && !enPausa && d < MC.lejos;
  if (!on && !mcSrc) return;
  if (!ctxAudio()) return;
  if (!mcSrc) {
    try {
      const n = AC.sampleRate * 2, buf = AC.createBuffer(1, n, AC.sampleRate), x = buf.getChannelData(0);
      for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
      mcSrc = AC.createBufferSource(); mcSrc.buffer = buf; mcSrc.loop = true;
      mcF = AC.createBiquadFilter(); mcF.type = 'bandpass'; mcF.Q.value = 2.2; mcF.frequency.value = MC.f0;
      mcG = AC.createGain(); mcG.gain.value = 0;
      mcSrc.connect(mcF); mcF.connect(mcG); mcG.connect(AC.destination); mcSrc.start();
    } catch (e) { mcSrc = null; return; }
  }
  const u = on ? Math.max(0, Math.min(1, (MC.lejos - d) / (MC.lejos - MC.cerca))) : 0, t = AC.currentTime;
  mcF.frequency.setTargetAtTime(MC.f0 + (MC.f1 - MC.f0) * u * u, t, 0.05);
  mcG.gain.setTargetAtTime(MC.max * u * u * busGain('enemigo', true), t, on ? 0.04 : 0.12);
}

/** EL TRUENO (systems/tormenta.js): sintetizado — no hay muestra en assets/sfx. Ruido marron por un pasabajos:
 *  un chasquido corto y el retumbo largo que rueda y se apaga, con dos o tres golpes adentro. `k` 0..1: cuan
 *  cerca cayo (lejos: mas grave, mas bajo y mas largo). Sale por el grupo AMBIENTE (data/mezcla.js). */
export function trueno(k = 1) {
  if (muted || enPausa || !ctxAudio()) return;
  try {
    const dur = 2.4 + (1 - k) * 1.6, n = Math.floor(AC.sampleRate * dur);
    const buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    let ult = 0;
    for (let i = 0; i < n; i++) { ult = (ult + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = ult * 3.5; }
    const src = AC.createBufferSource(); src.buffer = buf;
    const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 120 + 260 * k;
    const g = AC.createGain(), t0 = AC.currentTime, v = (0.35 + 0.65 * k) * 1.6 * busGain('ambiente');
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(v * (0.6 + 0.4 * k), t0 + 0.04);              // el chasquido
    g.gain.exponentialRampToValueAtTime(v * 0.45, t0 + 0.35);
    for (let i = 1; i <= 2; i++) {                                                 // los golpes del retumbo
      const ti = t0 + 0.4 + i * (0.35 + Math.random() * 0.4);
      g.gain.linearRampToValueAtTime(v * (0.75 - i * 0.15), ti);
      g.gain.exponentialRampToValueAtTime(v * 0.3, ti + 0.3);
    }
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f); f.connect(g); g.connect(AC.destination);
    src.start(t0); src.stop(t0 + dur + 0.05);
  } catch (e) { }
}

/** LA CARGA DEL PROGRAMA (la entrada a la mision, render/carga.js): el chillido de la casetera de las
 *  computadoras de los 80 — el tono guia parejo y despues los datos, dos frecuencias que saltan al azar.
 *  Sintetizado, como el tubo: bajito, porque es textura y no un golpe. `guia` y `datos` en segundos. */
export function sonidoCarga(guia, datos) {
  if (muted || !ctxAudio()) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter(), t0 = AC.currentTime;
    o.type = 'square'; f.type = 'lowpass'; f.frequency.value = 2600;
    o.frequency.setValueAtTime(808, t0);
    for (let t = guia; t < guia + datos; t += 0.012) o.frequency.setValueAtTime(Math.random() < 0.5 ? 1022 : 2044, t0 + t);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(0.022, t0 + 0.03);
    g.gain.setValueAtTime(0.022, t0 + guia + datos - 0.04);
    g.gain.linearRampToValueAtTime(0.0001, t0 + guia + datos);
    o.connect(f); f.connect(g); g.connect(AC.destination);
    o.start(t0); o.stop(t0 + guia + datos + 0.05);
  } catch (e) { }
}

// ARRANQUE INMEDIATO: se intenta hacer sonar la musica apenas carga el juego, sin esperar a que el
// jugador toque algo. En Electron funciona (autoplayPolicy en electron/main.js); en el navegador la
// politica de autoplay lo rechaza y `musicStarted` vuelve a false, con lo que el arranque por gesto
// de audio() sigue siendo el camino. Por eso se comprueba si la pista realmente quedo sonando.
(() => {
  const tryStart = () => {
    if (musicStarted || muted || musicaRetenida) return;
    musicStarted = true;
    updateMusic('title');
    const want = musLobby;                    // al abrir siempre estamos en la portada
    const p = want.play();
    if (p && p.catch) p.catch(() => { musicStarted = false; });   // bloqueado: que lo reintente el gesto
  };
  if (document.readyState === 'complete') tryStart();
  else window.addEventListener('load', tryStart, { once: true });
})();
// EN MODO DEV ARRANCA EN MUTE (8/10, core/dev.js) sin tocar lo que el jugador guardo: el juego de
// verdad vuelve a sonar como lo dejo.
if (typeof window !== 'undefined' && window.RASANTE_DEV) setTimeout(() => setMuted(true, true), 0);
export function setMuted(v, sinGuardar) {
  // con el bloqueo puesto el boton no destraba nada, pero lo que se GUARDA es lo que el jugador
  // eligio: al levantar el bloqueo, cada uno vuelve a como lo tenia
  muted = AUDIO_BLOQUEADO || v;
  if (!sinGuardar) poner('rasante_muted', v ? '1' : '0');
  const b = document.getElementById('snd'); if (b) b.classList.toggle('muted', muted);
  if (muted) { musLobby.pause(); musStory.pause(); PLAYLIST.forEach(m => m.pause()); if (eng) eng.g.gain.value = 0; tirosCallan(0.05); }
  else { startMusicOnce(); updateMusic(lastState); }
}
(() => {
  const b = document.getElementById('snd'); if (!b) return;   // botón de sonido (esquina sup. der.)
  b.classList.toggle('muted', muted);
  b.addEventListener('click', () => { audio(); setMuted(!muted); });
})();

export function audio() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } }
  if (AC && AC.state === 'suspended') AC.resume();
  if (AC && !eng) {
    try {
      const o = AC.createOscillator(), g = AC.createGain(), f = AC.createBiquadFilter();
      o.type = 'sawtooth'; o.frequency.value = 70;
      f.type = 'lowpass'; f.frequency.value = 320;
      g.gain.value = 0;
      o.connect(f); f.connect(g); g.connect(AC.destination); o.start();
      eng = { o, g };
    } catch (e) { }
  }
  cargarClics();
  startMusicOnce();   // la música arranca en la primera interacción (autoplay policy)
}
export function beep(f, dur, type, vol, slide) {
  if (!AC || muted) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'square'; o.frequency.value = f;
    if (slide) o.frequency.linearRampToValueAtTime(slide, AC.currentTime + dur);
    g.gain.value = vol || 0.04;
    g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + dur);
    o.connect(g); g.connect(AC.destination); o.start(); o.stop(AC.currentTime + dur);
  } catch (e) { }
}
/** LA TECLA ERRADA (systems/pulso.js): un beep con el nivel de los errores y la perilla UNIDAD. */
export function beepError(f, dur, vol, slide) { const v = vol * ERRORES.tecla * nivelJugador.unidad; if (v > 0) beep(f, dur, 'sawtooth', v, slide); }
/** EL ARO DE VIENTOS · DESTREZA (4/12, el autor: "tiene que tener un sonido de feedback al contar"): dos notas
 *  limpias de campanita, la segunda una quinta arriba, que suben por la escala pentatonica con la racha (racha 1 = do).
 *  `racha` 0 = la racha que se corta: una nota grave que baja. */
const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
export function aroSonido(racha) {
  if (!AC || muted) return;
  try {
    const nota = (f, t0, dur, vol, baja) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
      o.type = 'sine'; o.frequency.setValueAtTime(f, t);
      if (baja) o.frequency.exponentialRampToValueAtTime(f * 0.6, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    };
    if (!racha) { nota(330, 0, 0.22, 0.05, true); return; }
    const f = 523.25 * Math.pow(2, PENTA[Math.min(racha - 1, PENTA.length - 1)] / 12);
    nota(f, 0, 0.18, 0.09); nota(f * 1.5, 0.06, 0.26, 0.07); nota(f * 2, 0.06, 0.12, 0.025);
  } catch (e) { }
}
/** EL ARO DORADO (5/12, el autor: "el sonido debe acompañar si agarro los x5 x6 etc"): un arpegio mayor de campanas que
 *  sube medio tono por cada escalon del multiplicador (x6 la base), con un brillo arriba — mas largo y mas lleno que el
 *  verde, y distinto en cada uno. */
export function aroSonidoMult(mult) {
  if (!AC || muted) return;
  try {
    const nota = (f, t0, dur, vol, tipo) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
      o.type = tipo || 'triangle'; o.frequency.setValueAtTime(f, t);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + dur + 0.02);
    };
    const base = 659.25 * Math.pow(2, Math.min(12, Math.max(0, mult - 6)) / 12);   // (x6 = mi; x18 ya una octava arriba)
    [1, 1.26, 1.5, 2].forEach((r, i) => nota(base * r, i * 0.055, 0.32 - i * 0.03, 0.08));
    nota(base * 3, 0.22, 0.4, 0.035, 'sine'); nota(base * 4, 0.24, 0.3, 0.02, 'sine');
  } catch (e) { }
}
export function boom(vol, hi) {
  if (!AC || muted) return;
  try {
    const n = AC.sampleRate * 0.22, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter();
    fl.type = hi ? 'highpass' : 'lowpass'; fl.frequency.value = hi ? 1800 : 900;
    g.gain.value = (vol || 0.12) * nivelJugador.ambiente;   // (7/12: el golpe sintetico tambien obedece a la perilla de AMBIENTE)
    s.buffer = buf; s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start();
  } catch (e) { }
}

/** EL FIBRON DEL PILOTO CONCENTRADO (25/12, el autor: "¿y ruido de fibra o fibron?"; render/foco_piloto.js): el roce de la punta mientras se dibuja cada
 *  marca — una vuelta larga (el circulo) y los toques cortos de la letra—. Sintetizado: ruido por un filtro angosto que se corre con la mano, y un
 *  chillido apenas. `n` marcas, una atras de otra cada `paso` s. */
export function fibron(n = 1, paso = 0.16, vol = 0.09) {
  if (!AC || muted) return;
  try {
    const sr = AC.sampleRate, dur = 0.85, v = vol * nivelJugador.ambiente; if (!(v > 0)) return;
    for (let j = 0; j < n; j++) {
      const buf = AC.createBuffer(1, Math.round(sr * dur), sr), d = buf.getChannelData(0), s0 = Math.random() * 6;
      for (let i = 0; i < d.length; i++) {
        const t = i / sr, u = (t - 0.38) / 0.45, c = u < 0 ? Math.sin(Math.PI * Math.min(1, t / 0.38)) * (0.8 + 0.2 * Math.sin(t * 34 + s0)) : u < 1 ? Math.pow(Math.abs(Math.sin(u * Math.PI * 6 + s0)), 0.6) * 0.75 * (1 - u * 0.5) : 0;
        d[i] = ((Math.random() * 2 - 1) + 0.12 * Math.sin(t * 6283 * (2.1 + 0.25 * Math.sin(t * 19 + s0)))) * c;
      }
      const s = AC.createBufferSource(), g = AC.createGain(), fl = AC.createBiquadFilter(), t0 = AC.currentTime + j * paso;
      fl.type = 'bandpass'; fl.Q.value = 1.4; fl.frequency.setValueAtTime(2300, t0); fl.frequency.linearRampToValueAtTime(3400, t0 + 0.2); fl.frequency.linearRampToValueAtTime(2500, t0 + 0.38); fl.frequency.linearRampToValueAtTime(3000, t0 + dur);
      g.gain.value = v * (1 - 0.15 * j); s.buffer = buf; s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(t0);
    }
  } catch (e) { }
}
/** EL RELOJ, LA RESPIRACION Y EL LATIDO DEL PILOTO CONCENTRADO (25/12, core/pecho.js `capas`: cual pesa cuanto). Se llama todos los cuadros: `on` =
 *  concentrado y volando, `m` = metros al misil mas cercano, `max` = la maxima, `g` = gastado de la carga, `h` = cuanto de la maxima llego. Va en segundos
 *  de VERDAD: el mundo se frena, el corazon no. Al salir se apaga en 0,3 s. El reloj se calla si esta el del autor (`concReloj`). */
const pecho = { on: false, visto: 0, p: 0, t0: 0, tic: 0, lat: 0, resp: 0, g: 0, c: null, sale: null, via: null, ruido: null, n: 0, nt: 0, nr: 0 };
export function pechoPiloto(on, m, max = false, g = 0, h = 0, salva = []) {
  if (on) { concSalva = salva; concHondo = h; }
  if (!AC) return;
  try {
    const ya = performance.now(), dt = Math.min(0.1, (ya - pecho.visto) / 1000), t = AC.currentTime; pecho.visto = ya;
    on = on && !muted && !enPausa;
    if (on !== pecho.on) {
      pecho.on = on;
      if (on) {   // (una salida nueva por concentracion: el fundido de la anterior no la toca)
        pecho.sale = AC.createGain(); pecho.sale.gain.value = nivelJugador.ambiente; pecho.sale.connect(AC.destination);
        pecho.via = {}; for (const k of ['reloj', 'resp', 'lat']) { const v = pecho.via[k] = AC.createGain(); v.gain.value = k === 'reloj' ? 1 : 0; v.connect(pecho.sale); }
        pecho.t0 = t; pecho.nt = 0; pecho.tic = t + 0.05; pecho.resp = pecho.lat = 0; pecho.p = apuro(m); pecho.g = 0;
      } else if (pecho.sale) { const s = pecho.sale; pecho.sale = pecho.via = null; s.gain.setTargetAtTime(0, t, 0.1); setTimeout(() => s.disconnect(), 700); }
    }
    if (!on) return;
    if (!max) pecho.g = g;   // (al sumar la segunda carga la barra vuelve a llenarse: vale lo que iba)
    const q = apuro(m), c = pecho.c = capas(pecho.g, max, h); pecho.p += (q - pecho.p) * Math.min(1, dt / (q > pecho.p ? PECHO.SUBE : PECHO.BAJA));
    for (const k in pecho.via) pecho.via[k].gain.setTargetAtTime(c[k], t, 0.12);
    if (!pecho.ruido) { const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; pecho.ruido = b; }
    if (t >= pecho.tic - 0.03) { const s = Math.max(t, pecho.tic); if (!sfxSrc('concReloj')) tictac(AC, pecho.via.reloj, pecho.ruido, s, pecho.nt % 2, PECHO.V_RELOJ); pecho.nt++; pecho.tic = s + cadaTic(s - pecho.t0, h); }
    if (c.resp > 0.02 && t >= pecho.resp - 0.03) { const s = Math.max(t, pecho.resp); respirar(AC, pecho.via.resp, pecho.ruido, s, pecho.p, PECHO.V_RESP); pecho.nr++; pecho.resp = s + cadaResp(pecho.p); }
    if (c.lat > 0.02 && t >= pecho.lat - 0.03) { const s = Math.max(t, pecho.lat); latir(AC, pecho.via.lat, s, pecho.p, PECHO.V_LAT); pecho.n++; pecho.lat = s + cadaLatido(pecho.p); }
  } catch (e) { }
}
if (typeof window !== 'undefined') window.__pecho = () => JSON.stringify({ on: pecho.on, p: +pecho.p.toFixed(2), tics: pecho.nt, resp: pecho.nr, latidos: pecho.n, capas: pecho.c && Object.values(pecho.c).map(v => +v.toFixed(2)).join('/'), mundo: +(1 - focoConc).toFixed(2) });
/** LA BOMBA QUE PERFORA LA CHAPA SIN ESTALLAR (23/12, el autor: "ruido de golpe de metal perforado"): los golpes de chapa del juego, mas
 *  graves y encimados —el golpe, el desgarro y el retumbe del casco hueco—. `vol` 0..1. */
export function chapaPerforada(vol = 1) {
  sfxOne('chapa0', vol, true, 0.62); sfxOne('chapa2', vol, true, 0.5); sfxOne('chapa1', vol, true, 0.45);
  boom(0.16 * vol); beep(82, 0.38, 'sine', 0.2 * vol * nivelJugador.ambiente, 34);
}

// ---------- interfaz para el resto del juego ----------
// El motor (oscilador grave) y el ducking los maneja este modulo; game.js solo pide efectos.

/** EL SILBIDO DE LA CAIDA (1/12, sin sosten): un tono de viento que sube mientras el avion baja, mas fuerte y agudo cuanto
 *  mas rapido cae (`k` 0..1; 0 lo apaga en un instante). Sintetizado: un seno con su soplido de ruido filtrado. */
let silb = null;
export function silbidoCaida(k) {
  if (!AC || (!silb && !(k > 0))) return;
  try {
    if (!silb) {
      const o = AC.createOscillator(), g = AC.createGain(), n = AC.sampleRate * 2, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
      const ns = AC.createBufferSource(), fl = AC.createBiquadFilter(), gn = AC.createGain();
      ns.buffer = buf; ns.loop = true; fl.type = 'bandpass'; fl.Q.value = 6;
      o.type = 'sine'; g.gain.value = 0; gn.gain.value = 0;
      o.connect(g); g.connect(AC.destination); ns.connect(fl); fl.connect(gn); gn.connect(AC.destination);
      o.start(); ns.start();
      silb = { o, g, fl, gn };
    }
    const t = AC.currentTime, kk = muted || enPausa ? 0 : Math.max(0, Math.min(1, k || 0));
    silb.o.frequency.setTargetAtTime(520 + 700 * kk, t, 0.25);
    silb.fl.frequency.setTargetAtTime(900 + 1400 * kk, t, 0.25);
    silb.g.gain.setTargetAtTime(0.012 * kk, t, kk > 0 ? 0.3 : 0.08);
    silb.gn.gain.setTargetAtTime(0.05 * kk, t, kk > 0 ? 0.3 : 0.08);
  } catch (e) { }
}

/** Silencia el motor (al entrar en momentum, al morir, al cambiar de pantalla). */
export function engineOff() { if (eng) eng.g.gain.value = 0; }

/** Rumble grave del motor en camara lenta (MOMENTUM): pulso tipo latido. */
export function engineRumble(momT) {
  if (!eng || muted) return;
  eng.o.frequency.value = 30 + Math.sin(momT * 1.5) * 3;
  eng.g.gain.value = 0.014 + 0.009 * Math.max(0, Math.sin(momT * 2.6));
}

/** Tono del motor en vuelo: sube con la velocidad. Si hay samples de motor (engN) el
 *  oscilador calla y deja sonar la grabacion; sin samples (build web) hace de motor. */
export function engineFly(spd, boost, gain) {
  if (!eng) return;
  eng.o.frequency.value = 46 + spd * 0.55 + (boost ? 28 : 0);
  // `muted` tambien aca: era el unico camino que no lo miraba, y cada cuadro le volvia a subir la
  // ganancia al oscilador que updateMusic acababa de apagar (en el build web, sin samples, sonaba)
  eng.g.gain.value = muted || sfxSrc('engN') ? 0 : gain;
}

/** ¿Esta silenciado? Lo consultan el tipeo del guion y el rumble. */
export function isMuted() { return muted; }

/** Una explosion grande agacha la musica un instante (ducking). */
export function duck(v) { duckT = Math.max(duckT, v); }

/** Recuperacion del ducking; se llama una vez por frame desde update(). */
export function tickDuck(dt) { duckT = Math.max(0, duckT - dt); }

/** Fija la musica del run segun el modo.
 *  - CAMPAÑA (historia): cada nivel tiene su pista (playlist[nivel]); el jugador no la elige.
 *  - CICLO / POR LA PATRIA: usa la pista sorteada del reproductor, y NO la re-sortea — asi al
 *    reiniciar un nivel la musica CONTINUA en vez de arrancar otra.
 *
 *  - PRUEBAS (`prueba`): arranca ZONA RASANTE, aunque la prueba vuele una mision de campaña; el
 *    reproductor queda libre para cambiarla.
 *
 *  `keep` = REINTENTO tras morir: la pista NO se corta, sigue sonando desde donde venia. Es la
 *  UNICA excepcion; empezar un mapa por cualquier otra via arranca la musica de cero. */
// LA MUSICA EXCLUSIVA (9/12, el autor: "el soundtrack dejarlo seleccionable para todos los modos excepto libro de vuelo y
// campaña que tendran musicas exclusivas" / "por ahora dejarlo reproduciendo con lo que esta"): ahi no manda el tema
// elegido ni se cambia con ◄ ►; suena lo de siempre. En todo lo demas (tutorial, CICLO, POR LA PATRIA, VIENTOS, islas…)
// el tema de la placa de OPCIONES pisa lo que el modo traiga.
let musicaExclusiva = false;
export function setRunMusic(isCampaign, level, keep, prueba, pista, mision, exclusiva) {
  musicaExclusiva = !!exclusiva;
  // HISTORIA: game.mp3 (PLAYLIST[0]) durante el juego real — las cinematicas tienen la suya
  // (musStory) y el lobby la propia. Antes la pista salia del numero de nivel.
  //
  // SALVO QUE LA MISION PIDA LA SUYA (`musica` en data/missions.js). La primera es ALAMBRE en
  // M3 — la mision cuyo objetivo es, textual, «probar el invento del Pichon», y la cancion se
  // llama como lo que el pibe hace. Arranca CON la mision y no se puede cambiar: en campaña
  // `gameTrack()` lee `scriptedIdx`, asi que ◄ ► mueven el numerito del reproductor y nada mas.
  // Eso es lo que "obligatorio" quiere decir, y ya funcionaba asi — lo unico nuevo es CUAL.
  //
  // En PRUEBAS sigue mandando ZONA RASANTE aunque la prueba vuele esa misma mision: una prueba
  // no es la campaña, y esa regla es anterior.
  const pedida = isCampaign && !prueba ? idxDePista(pista) : -1;
  scriptedIdx = isCampaign && !prueba ? (pedida >= 0 ? pedida : 0) : null;
  // UNA SALIDA DEL LIBRO DE VUELO (`mision`; nunca una prueba): una de
  // music/original al azar. En el REINTENTO (`keep`) no se re-sortea — sigue la que venia.
  if (keep && enMision) { /* sigue la que sonaba */ }
  else {
    const antes = enMision;
    // POR AHORA, TODO VUELO SUENA CON music/original (21/11, el autor: "reproducí todas las que no están en la carpeta
    // olds pero están en original, quiero probar; las de olds son MUY rápidas desde el inicio"): la campaña, las
    // pruebas y los modos sueltos tambien sortean de ahi. Para volver a lo de antes: SOLO_ORIGINAL = false.
    // LA MUSICA CHILL (VIENTOS DEL ATLANTICO, 4/12, el autor: "usando fiel de plata como base y despues hare una carpeta de
    // musica chill"): (5/12, el autor sumo los temas) TODOS los chill — electron/main.js `musica-chill`, rutas desde
    // assets/music — MAS fiel_de_plata, mezclados y en ronda (no solo de repuesto: entra en la mezcla siempre)
    let fijaC = null, chillLista = null;
    if (pista === 'chill') {
      let ts = []; try { ts = (window.rasanteMusica && window.rasanteMusica.chill && window.rasanteMusica.chill()) || []; } catch (e) { }
      chillLista = barajar([...ts, 'original/instrumental/fiel_de_plata.m4a']).join('|');
    }
    // VIENTOS · DESTREZA (6/12, el autor: "acabo de agregar más temas para destreza únicamente"): su lista propia —
    // electron/main.js `musica-destreza` —, al azar y en ronda igual que la chill. Sin la carpeta (web), la chill
    if (pista === 'destreza') {
      let ts = []; try { ts = (window.rasanteMusica && window.rasanteMusica.destreza && window.rasanteMusica.destreza()) || []; } catch (e) { }
      if (!ts.length) { try { ts = (window.rasanteMusica && window.rasanteMusica.chill && window.rasanteMusica.chill()) || []; } catch (e) { } ts = [...ts, 'original/instrumental/fiel_de_plata.m4a']; }
      chillLista = barajar(ts).join('|');
    }
    const fija = typeof pista === 'string' && pista.startsWith('original:') ? pista.slice(9) : fijaC;
    const lista = typeof pista === 'string' && pista.startsWith('lista:') ? pista.slice(6) : chillLista;
    const azar = typeof pista === 'string' && pista.startsWith('azar:') ? pista.slice(5) : null;
    azarPool = azar ? sinRepetir([...MUSIC_VUELO, ...azar.split('|').map(x => x.trim()).filter(Boolean)
      .map(r => '../assets/music/' + r.split('/').map(encodeURIComponent).join('/'))]) : null;
    if (propia) capasOn = false;
    misionLista = null; propia = null;
    const suya = typeof pista === 'string' && pista.startsWith('propia:') ? pista.slice(7) : null;
    misionFija = suya ? fijarPropia(suya) : lista ? fijarLista(lista) : !!fija && fijarMision(fija);
    // el tema que eligio el jugador en OPCIONES, salvo que la mision traiga el suyo
    elegido = !musicaExclusiva && !!temaMenu;
    if (elegido) { misionFija = false; misionLista = null; misionSrc = temaMenu; musMision.src = temaMenu; }
    enMision = misionFija || elegido || ((SOLO_ORIGINAL || (!!mision && !prueba && pedida < 0)) && sortearMision());
    if (antes && !enMision && !musMision.paused) musMision.pause();
  }
  if (prueba && !keep && trackIdx !== ZONA_IDX) {
    const antes = gameTrack();
    if (!antes.paused) antes.pause();
    trackIdx = ZONA_IDX;
  }
  // MAPA NUEVO = la pista arranca de cero. Se la pausa y se limpia curTrack para que el proximo
  // updateMusic la relance desde el principio. Con `keep` no se toca: sigue sonando (durante la
  // pantalla de derribado nunca se pauso, asi que el reintento es continuo, sin corte).
  if (!keep) {
    const gm = gameTrack();
    if (!gm.paused) gm.pause();
    curTrack = null;
  }
  syncPlayerBtn();
}

// ---------- REPRODUCTOR (cambiar de pista en vuelo, modos que no son historia) ----------
/** UNA PISTA AL AZAR para la corrida (los modos sueltos, 16/10): del reproductor —game.mp3 y el
 *  soundtrack, la musica de las misiones—, nunca la `original` (esa es del libro de vuelo). */
export function sortearPista() { trackIdx = (Math.random() * PLAYLIST.length) | 0; syncPlayerBtn(); }
export function trackCount() { return PLAYLIST.length; }
export function currentTrackName() {
  // con music/original sonando (libro de vuelo, POR LA PATRIA, CICLO): el nombre del tema, del archivo
  if (enMision && misionSrc) return nombreTema(misionSrc);
  return 'TRACK ' + (trackIdx + 1);
}

/** Cambia a la pista `i` (envuelve). Si hay una pista de juego sonando, el cambio es EN VIVO. */
export function setTrack(i) {
  const n = PLAYLIST.length;
  trackIdx = ((i % n) + n) % n;
  syncPlayerBtn();
  updateMusic(lastState);   // si estamos en juego (no lobby/historia), suena la nueva ya
}
// ◄ ► CON music/original SONANDO (17/10): no hay lista que recorrer — salta a otro tema al azar
function saltarMision(dir = 1) {
  if (musicaPropiaElegible()) {
    ponerPropia(propia.indexOf(misionSrc) + dir); syncPlayerBtn();
    if (musicStarted && !muted && !musPausa) musMision.play().catch(() => { });
    return;
  }
  // EN ORDEN (26/11): ◄ ► en la pausa recorren los temas uno por uno. VALE PARA ESTE VUELO (20/12, el autor: "me clavaste la
  // musica alambre todo el tiempo"): al terminar sigue el azar, y el proximo vuelo sortea de nuevo. Antes se repetia y quedaba
  // guardado como el tema de OPCIONES, para los menus y todos los vuelos. Dejar uno fijo se hace solo desde OPCIONES
  const pool = azarPool || MUSIC_VUELO;
  if (!pool.length) return;
  const i = pool.findIndex(x => decodeURIComponent(x) === decodeURIComponent(misionSrc));
  misionSrc = pool[((i < 0 ? 0 : i + dir) % pool.length + pool.length) % pool.length];
  musMision.src = misionSrc; elegido = false; misionFija = false; misionLista = null;
  syncPlayerBtn();
  if (musicStarted && !muted && !musPausa) musMision.play().catch(() => { });   // (en la pausa suena al seguir)
}
// (no se cambia en la musica EXCLUSIVA —libro de vuelo y campaña—, 9/12, el autor: "no permitimos cambiar"; antes era
// el tema FIJO de cada etapa, 21/11: "siempre, sin posibilidad de cambio")
// LA MUSICA FIJA (13/12, el autor: con la musica que no se puede cambiar, las flechas de la placa en gris y sin efecto):
// la del modo (campaña, libro de vuelo) o la que fija la mision (las etapas del tutorial)
export function musicaFija() { return !musicaPropiaElegible() && (musicaExclusiva || (enMision && misionFija)); }
export function nextTrack() { if (musicaFija()) return; if (enMision) return saltarMision(1); setTrack(trackIdx + 1); }
export function prevTrack() { if (musicaFija()) return; if (enMision) return saltarMision(-1); setTrack(trackIdx - 1); }

// avance automatico al terminar cada pista (ver 'ENCADENADO' arriba).
PLAYLIST.forEach((a2, i) => a2.addEventListener('ended', () => {
  // CAMPAÑA: la pista la fija el nivel, asi que se repite en vez de saltar a la siguiente —
  // si no, el nivel perderia la musica que se le asigno.
  if (scriptedIdx != null) { try { a2.currentTime = 0; } catch (e) { } a2.play().catch(() => { }); return; }
  const nx = PLAYLIST[(i + 1) % PLAYLIST.length];
  try { nx.currentTime = 0; } catch (e) { }   // la siguiente arranca de cero, no donde quedo
  setTrack(i + 1);
}));

// refleja el nombre de la pista actual en el reproductor de la UI
function syncPlayerBtn() {
  const el = document.getElementById('ptrack');
  if (el) el.textContent = currentTrackName();
}
(() => {
  const prev = document.getElementById('pprev'), next = document.getElementById('pnext');
  if (!prev || !next) return;
  syncPlayerBtn();
  prev.addEventListener('click', e => { e.preventDefault(); audio(); prevTrack(); });
  next.addEventListener('click', e => { e.preventDefault(); audio(); nextTrack(); });
})();

// PANTALLAS de narrativa y de fin de mision: recuento, briefing, derribado, victoria y guion.
//
// Cada funcion recibe `w`: un snapshot chico de solo lectura con lo que necesita mostrar. No leen
// estado global — asi se pueden dibujar en cualquier momento (util para probarlas sueltas) y se ve
// de un vistazo de que dependen.
import * as glifos from './glifos.js';
import { control } from './control.js';
import { fichaPapel, cintaAncha, hojaPegada } from './papel.js';
import { ctx, KSC, U, DW as W, DH as H, px, wrapText, titleFont, menuFont, labelFont, handFont, juanFont, rotuloChicoFont, avisoFont, uiFont, tinta, lapiz, fuenteCruda } from './ctx.js';
import { tituloLogo, anchoTitulo, entra, maquina, insignia, letraPestania } from './estilo.js';
import { P, UI } from '../data/palette.js';
import { T, L, tx, getLang, fechaMin } from '../core/i18n.js';
import { wrapChars } from '../core/util.js';
import { clamp01 } from '../core/physics.js';
import { radio, restante, visible, log, bloque as radioBloque } from '../core/radioVN.js';
import { run } from '../core/run.js';
import { sinceReady, txtOf, luegoDe, palabrasVisibles } from '../core/dialogue.js';
import { PLACA_DE_CUADRO } from '../data/placas.js';
import { HUD_TECHO, HUD_TECHO_DER, cintaCaja, vozMin, VOZ, pilotoCaja, sinTilde, pisoCabina, enPanel, marcoVoz, VOZ_MARCO, VOZ_DER, slotDer, DLG_K } from './hud.js';
import { enCabina } from '../core/cabina.js';
import { padActivo, padTexto } from '../core/input.js';
import { retrato, busto } from './retratos.js';
import { LOOK, marcoPixel } from './unaImagen.js';
import { caraJuan, renglonesJuan, altoJuan } from './juan.js';
import { JUAN } from '../data/libro_mapa.js';
import { QUIEN_FIN } from '../data/consejos.js';
import { trazosDe, largoDe, duraPaso, notaDe, PAUSA_ESQ } from '../core/esquema.js';

// Segundos que la pantalla de victoria espera antes de traer la frase de cierre. No es un valor
// de "sensacion" como los de data/tuning.js: es el ritmo de UNA pantalla, y vive con ella.
const VIC_QUOTE_T = 1.1;

// EMBLEMA de las Malvinas (la 4ª "estrella"): silueta real de las islas (assets/images/malvinas.webp,
// islas negras sobre transparente). Se PINTA tiñendo sus píxeles opacos con `source-in` → una versión
// dorada (ganada) y una tenue (falta). Las dos se hornean UNA vez al cargar la imagen.
const MAL = { img: new Image(), ready: false, gold: null, dim: null, sello: null, tenue: null };
function tintSil(img, color) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const x = c.getContext('2d');
  x.drawImage(img, 0, 0);
  x.globalCompositeOperation = 'source-in';   // conserva el alfa de las islas, reemplaza el color
  x.fillStyle = color; x.fillRect(0, 0, c.width, c.height);
  return c;
}
// GANADO = dorado (P.acento) · NO GANADO = BLANCO. Antes el 'no ganado' era gris azulado y se
// perdia contra las ilustraciones de fondo; el blanco se lee sobre cualquier foto.
MAL.img.onload = () => { MAL.ready = true; MAL.gold = tintSil(MAL.img, P.acento); MAL.dim = tintSil(MAL.img, P.ink);
  MAL.sello = tintSil(MAL.img, UI.sello); MAL.tenue = tintSil(MAL.img, UI.tintaBaja); };   // (22/12: sobre PAPEL, en tinta)
MAL.img.src = '../assets/ui/malvinas.webp';

// FONDOS DE FIN DE PARTIDA: ilustraciones que reemplazan al mundo del juego detras del recuento y
// del derribado. Se sortea una al terminar (no por cuadro: parpadearia) — el indice lo elige
// game.js y llega en el snapshot, para que estas funciones sigan sin estado propio.
//
// Las rutas van SUELTAS y explicitas (no armadas con plantillas) porque tools/build_web.py las
// re-embebe buscando el literal en el bundle: una ruta construida en runtime no la encontraria.
const WIN_SRC = [
  '../assets/photos/win/win1.jpg',
  '../assets/photos/win/win2.jpg',
  '../assets/photos/win/win3.jpg',
  '../assets/photos/win/win4.jpg',
  '../assets/photos/win/win5.jpg',
  // LOS FIJOS DE UNA MISION (`fondoRecuento`): despues de los del sorteo, que no los toca (WIN_AZAR_N)
  '../assets/photos/win/win_invincible.jpg',   // (25/11, el autor: EL INVINCIBLE, el GANASTE del Exocet)
  '../assets/photos/win/win_sheffield.jpg',    // (26/11, el autor: EL SHEFFIELD ardiendo, el GANASTE del Exocet)
];
/** Cuantos de WIN_SRC entran al sorteo: los primeros. Los de abajo son de una mision. */
const WIN_AZAR_N = 5;
const LOSE_SRC = [
  '../assets/photos/lose/lose1.jpg',
  '../assets/photos/lose/lose2.jpg',
  '../assets/photos/lose/lose3.jpg',
  '../assets/photos/lose/lose4.png',
  '../assets/photos/lose/lose5.png',
  '../assets/photos/lose/lose6.jpg',
];
// FONDO GENERAL (lobby / selección). ppal01 va PRIMERA y es fija: es la portada con la que
// arranca el juego siempre, y ademas dura mas que las otras (ver PPAL_SEG, abajo). El resto rota
// al azar cada PPAL_ROT segundos (ver game.js).
// Para sumar una foto: copiarla a la carpeta con el proximo numero y agregar la linea aca.
const PPAL_SRC = [
  '../assets/photos/ppal/ppal01.jpg',
  // '../assets/photos/ppal/ppal02.jpg',
  // '../assets/photos/ppal/ppal03.jpg',
  '../assets/photos/ppal/ppal04.jpg',
  '../assets/photos/ppal/ppal05.jpg',
  // '../assets/photos/ppal/ppal06.jpg',
  // '../assets/photos/ppal/ppal07.jpg',
  '../assets/photos/ppal/ppal08.jpg',
  '../assets/photos/ppal/ppal09.jpg',
  '../assets/photos/ppal/ppal10.jpg',
  // '../assets/photos/ppal/ppal11.jpg',
];
// el build web VACIA estas rutas (ver tools/build_web.py): sin ruta no se pide nada y
// drawEndBg cae al fondo opaco de siempre
const load = src => { const i = new Image(); if (src) i.src = src; return i; };
const WIN_BG = WIN_SRC.map(load), LOSE_BG = LOSE_SRC.map(load), PPAL_BG = PPAL_SRC.map(load);
export const WIN_BG_N = WIN_AZAR_N, LOSE_BG_N = LOSE_BG.length, PPAL_BG_N = PPAL_BG.length;
/** El indice de un fondo de victoria por su nombre de archivo ('win3'), o -1 si no existe. */
export const winBgDe = nombre => WIN_SRC.findIndex(s => s.endsWith('/' + nombre + '.jpg'));

// CUANTO DURA CADA FONDO, por indice de PPAL_SRC. Las que no estan aca duran lo de siempre.
//
// No todas las fotos valen lo mismo. ppal01 es LA ESCUADRILLA —los seis caminando hacia los
// aviones, dibujados como los personajes de esta historia— y es la primera que se ve al abrir el
// juego. Ocho segundos alcanzan para una foto de archivo que ilustra; no alcanzan para una en la
// que hay gente que el jugador va a conocer, y a la que va a querer volver a mirar despues de
// jugar. Las demas ilustran; esta presenta.
//
// Es una tabla y no un `if (idx === 0)` porque la pregunta "cuanto dura esta foto" se va a volver
// a hacer con la proxima que valga la pena, y un `if` por foto se convierte en cinco `if`.
const PPAL_SEG = { 0: 20 };

/** Segundos que dura el fondo `i` del lobby. `def` es el valor de siempre (PPAL_ROT). */
export const ppalSeg = (i, def) => PPAL_SEG[((i | 0) % PPAL_BG_N + PPAL_BG_N) % PPAL_BG_N] || def;

// Opacidad del velo negro sobre las ilustraciones. En las pantallas de FIN va alto: son las que
// tienen mas texto encima (puntaje, causa, dato historico) y con la foto muy visible se perdian
// las letras. El lobby usa uno mas bajo — ahi la foto casi no compite con texto.
const END_VEIL = 0.78;

// LA FOTO DE LA DERROTA, LEIDA DE ANTES (23/12): se decodificaba al dibujarla por primera vez, en pleno juego: hasta 445 ms de tiron unos tres segundos
// despues de chocar (CPU a un cuarto) con la mas pesada. Ahora se lee aparte desde el choque; si no llego a tiempo, se dibuja la de siempre.
const FOTO_LISTA = { de: null, bmp: null };
/** Pide la foto de derrota `idx` (game.js, al sortearla). */
export function preparaLose(idx) {
  const i = ((idx | 0) % LOSE_BG.length + LOSE_BG.length) % LOSE_BG.length, de = LOSE_BG[i]; if (FOTO_LISTA.de === de || !LOSE_SRC[i] || typeof createImageBitmap !== 'function') return;
  if (FOTO_LISTA.bmp) FOTO_LISTA.bmp.close(); FOTO_LISTA.de = de; FOTO_LISTA.bmp = null;
  if (!/\.png$/.test(LOSE_SRC[i])) return;   // (las pesadas son las png; un jpg leido del archivo cambia apenas de color, y adelantarlo no gano nada medido)
  fetch(LOSE_SRC[i]).then(r => r.blob()).then(b => createImageBitmap(b)).then(b => { if (FOTO_LISTA.de === de) FOTO_LISTA.bmp = b; else b.close(); }).catch(() => {});
}

/** Dibuja una imagen cubriendo la pantalla (cover: llena sin deformar, recortando el sobrante). */
function cover(img, a) {
  if (!img || !img.naturalWidth) return false;
  const s = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * s, h = img.naturalHeight * s; if (FOTO_LISTA.de === img && FOTO_LISTA.bmp) img = FOTO_LISTA.bmp;
  ctx.globalAlpha = a;
  ctx.imageSmoothingEnabled = true;   // se BAJA de ~1024px: suavizar evita el aliasing feo
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  ctx.globalAlpha = 1;
  return true;
}

/** FONDO GENERAL del lobby/seleccion. Cruza de `prev` a `idx` segun `fade` (0..1) — un corte seco
 *  entre dos fotos a pantalla completa es brusco, el cruce lo vuelve intencional. Los relojes y el
 *  sorteo viven en game.js; aca solo se dibuja lo que llega por parametro. */
export function drawPpalBg(prev, idx, fade) {
  const n = PPAL_BG.length;
  const at = i => PPAL_BG[((i | 0) % n + n) % n];
  const f = fade == null ? 1 : Math.max(0, Math.min(1, fade));
  ctx.fillStyle = '#0a0e11'; ctx.fillRect(0, 0, W, H);   // base: tapa el mundo del juego
  if (f < 1) cover(at(prev), 1);
  cover(at(idx), f);
  ctx.fillStyle = '#080d11'; ctx.globalAlpha = 0.45;     // velo tenue: los menus tienen su propio panel()
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 1;
}

/** Pinta la ilustracion de fin cubriendo la pantalla (cover), con un velo oscuro encima para que
 *  el texto se lea. `a` multiplica el alfa (lo usa el fundido del derribado). Si la imagen no
 *  cargo, deja el fondo opaco de siempre y devuelve false. */
function drawEndBg(list, idx, a, velo = END_VEIL) {
  const A = a == null ? 1 : a;
  const img = list[((idx | 0) % list.length + list.length) % list.length];
  ctx.globalAlpha = A; ctx.fillStyle = '#0a0e11'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1;
  const ok = cover(img, A);
  if (ok) {                                              // velo: la foto es ambiente, el texto manda
    ctx.fillStyle = '#080d11'; ctx.globalAlpha = A * velo;
    ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  return ok;
}

// ---------- RECUENTO DE FIN DE MISION ----------
// Las filas entran de a una acumulando el total; despues caen las estrellas y la calificacion.
// LAS MALVINAS como 4ª "estrella" (rango S): la silueta real de las islas (assets/images/malvinas.webp),
// dorada y con halo cuando se gano, tenue cuando falta. Si la imagen no cargo aun, cae a un vector.
// (22/12) "estrellas mas chicas, malvinas mas grande, proporcionalmente parecidas": `ISLAS_W` es lo que SE VE de las islas, no la imagen
// —que trae aire alrededor: MAL_VE es la caja de lo pintado—. El halo es el brillo de la silueta: un circulo tocaba la tercera estrella.
const ISLAS_W = 17.5, MAL_VE = { x: 30 / 445, y: 18 / 280, w: 387 / 445, h: 250 / 280 };
function drawMalvinas(cx, cy, s, won, t, rot, papel) {
  const sc = s * (won && !papel ? 1 + Math.sin(t * 4) * 0.04 : 1);   // late apenas cuando se gano
  ctx.save();
  ctx.translate(cx, cy); ctx.rotate(rot || 0); ctx.scale(sc, sc);
  const tex = papel ? (won ? MAL.sello : MAL.tenue) : won ? MAL.gold : MAL.dim;
  if (MAL.ready && tex) {
    const w = ISLAS_W / MAL_VE.w, h = w * MAL.img.naturalHeight / MAL.img.naturalWidth;
    ctx.imageSmoothingEnabled = true;                     // emblema chico: bordes suaves lee mejor
    if (papel) { if (!won) ctx.globalAlpha = 0.35; }       // (la tinta no late ni brilla)
    else if (won) { ctx.shadowColor = P.acento; ctx.shadowBlur = (1.6 + Math.max(0, Math.sin(t * 4)) * 1.4) * KSC * s; }   // el halo que pulsa
    ctx.drawImage(tex, -(MAL_VE.x + MAL_VE.w / 2) * w, -(MAL_VE.y + MAL_VE.h / 2) * h, w, h);
  } else {                                                // fallback vectorial (imagen no cargada)
    ctx.fillStyle = papel ? (won ? UI.sello : UI.renglon) : won ? P.acento : P.ink;
    ctx.beginPath();
    ctx.moveTo(-7, -1); ctx.lineTo(-5.5, -3.5); ctx.lineTo(-3, -3); ctx.lineTo(-2.2, -0.5);
    ctx.lineTo(-3.2, 2.2); ctx.lineTo(-5, 3.2); ctx.lineTo(-6.8, 1.5); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-1, -2.8); ctx.lineTo(1.5, -4); ctx.lineTo(4, -3.2); ctx.lineTo(5.2, -1);
    ctx.lineTo(4, 0.2); ctx.lineTo(5, 1); ctx.lineTo(3.6, 2.6); ctx.lineTo(2, 4.2);
    ctx.lineTo(1, 2.4); ctx.lineTo(1.8, 1); ctx.lineTo(-0.2, 0); ctx.lineTo(-1.2, -1);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// GALARDON reutilizable: 3 estrellas + las Malvinas como 4ª, en FILA HORIZONTAL centrada en (cx,cy).
// Lo usan el recuento de fin de nivel (campaña/ciclo) y el DERRIBADO de POR LA PATRIA. `appearT` es el
// reloj de la animacion de entrada: las estrellas entran de a una y las islas al final.
const ESTRELLA_R = 6.5, AWARD_AIRE = 5;                      // el radio de la estrella y el aire entre lo que se ve (a escala 1)
/** Una estrella DIBUJADA (22/12: el ★ de la letra cambiaba de tamaño entre Windows y Mac), centrada por lo que ocupa. */
function estrella(r, llena, papel) {
  const R = llena ? r : r - 0.75, dy = r * (1 - Math.cos(Math.PI / 5)) / 2;   // (la hueca, por dentro: con el trazo mide lo mismo)
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * 0.4 : R;
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, dy + Math.sin(a) * q);
  }
  ctx.closePath();
  if (llena) { ctx.fillStyle = papel ? UI.sello : P.acento; ctx.fill(); }     // ganada dorada · pendiente BLANCA (legible sobre foto)
  else { ctx.strokeStyle = papel ? UI.tintaBaja : P.ink; ctx.lineWidth = papel ? 0.6 : 0.9; ctx.lineJoin = 'miter'; ctx.stroke(); }
}
/** `sc` agranda todo el galardón. Las pantallas de fin lo muestran GRANDE y arriba de todo: el
 *  premio es lo primero que el jugador tiene que ver, los números vienen después. */
export function drawAward(cx, cy, stars, appearT, t, sc, papel = false) {
  // (22/12) el mismo aire entre BORDES, no entre centros, y la fila entera centrada en cx: las islas son mas anchas que una estrella
  const S = sc || 1, aw = 2 * ESTRELLA_R * Math.sin(Math.PI * 0.4), paso = aw + AWARD_AIRE;
  const x0 = -(3 * paso + ISLAS_W) / 2;
  for (let i = 0; i < 3; i++) {
    const a = appearT - i * 0.22;
    if (a < 0) continue;
    const k = (1 + Math.max(0, 1 - a * 4) * 0.5) * S;
    ctx.save();
    ctx.translate(cx + (x0 + i * paso + aw / 2) * S, cy); ctx.scale(k, k);
    estrella(ESTRELLA_R, i < stars, papel);
    ctx.restore();
  }
  const ma = appearT - 3 * 0.22 - 0.15;                   // las Malvinas, un toque despues
  if (ma >= 0) drawMalvinas(cx + (x0 + 3 * paso + ISLAS_W / 2) * S, cy, (1 + Math.max(0, 1 - ma * 3.5) * 0.2) * S, stars >= 4, t, 0, papel);
  ctx.textBaseline = 'alphabetic';                        // el resto de las pantallas asume esto
}

export function drawResults(w) {
  const R = w.lastRun; if (!R) return;
  // FONDO: ilustracion de victoria (antes era un relleno opaco para tapar el mundo del juego,
  // que se colaba entre las filas y lo hacia ilegible; la foto tapa igual y ambienta)
  drawEndBg(WIN_BG, w.bg || 0, 1, 0.34);   // (con la hoja, la foto se ve: el texto va en el papel)
  // EL FINAL DE UNA ETAPA DEL TUTORIAL (18/11): felicitacion, las estrellas (por los golpes, no por puntos) y los
  // consejos de lo que sigue. Sin total ni desglose: en el tutorial no se juega por puntaje.
  oscurecePie();
  if (R.tut) {
    const stT2 = w.resT - 0.3;
    // EN SU HOJA (22/12), como la mision cumplida. (5/12, el autor: "el nombre de la etapa deberia estar arriba centrado y abajo el ETAPA COMPLETA")
    const cs = R.tut.consejos, px = R.tut.proxima, AN = 230, X = (W - AN) / 2, LH = 10.5, alto = 95 + cs.length * LH + (px ? 11 : 0);
    const y0 = Math.round((H - 14 - alto) / 2), yC = y0 + 88, linea = (t, y, f, col) => { ctx.textAlign = 'center'; entra(t, W / 2, y, maquina, f, AN, col); };
    hojaPegada(X - 13, y0, AN + 26, alto, { dobla: false, cintas: [], k: 2 / 3, id: 'etapa|' + cs.length });
    const nom = (R.mission.etapa ? R.mission.etapa + ' · ' : '') + tx(R.mission.name);
    tituloLogo(nom, W / 2, y0 + 19, Math.min(13, 13 * AN / anchoTitulo(nom, 13)), UI.sello, 'center');
    linea(T(R.tut.titulo), y0 + 30, 7, UI.tinta);
    drawAward(W / 2, y0 + 44, R.tut.golpes ? R.stars : 4, stT2, w.t, 0.95, true);   // (sin un golpe es el resultado perfecto: las islas se pintan)
    linea(R.tut.golpes ? T('tutGolpes', { n: R.tut.golpes }) : T('tutSinGolpes'), y0 + 59, 6, UI.tintaBaja);
    // los consejos dibujan sus marcas (⟦PAUSA⟧, ⟦Gun⟧…) como el boton o la tecla (5/12), todos con la misma letra: la que deja entrar al mas largo
    if (stT2 > 0.8) {
      const rot = T('tutConsejos'); ctx.textAlign = 'left'; ctx.fillStyle = UI.tintaBaja; ctx.font = labelFont(6); ctx.fillText(rot, X, y0 + 75);
      const xh = X + ctx.measureText(rot).width + 4; ctx.fillStyle = UI.renglon; ctx.fillRect(xh, y0 + 72.8, X + AN - xh, 0.4);
      let f = 6.5; ctx.font = maquina(f);
      while (f > 4.5 && cs.some(c => medirTxt(c) > AN)) { f -= 0.25; ctx.font = maquina(f); }
      cs.forEach((c, i) => { ctx.textAlign = 'left'; ctx.font = maquina(f); ctx.fillStyle = UI.tinta; txtGlifos(c, X, yC + i * LH); });
      if (px) linea(T('tutProxima', { n: px.etapa, name: tx(px.name) }), yC + cs.length * LH + 5, 7, UI.sello);
    }
    if (stT2 > 1.4) continuar(W / 2, H - 7, w.t);
    return;
  }
  // EL RECUENTO, EN SU HOJA (22/12, el autor: "mision cumplida falta las malvinas ademas de las 3 estrellas y centralo"): el resultado y la
  // mision; el PREMIO con la CALIFICACION chica abajo (5/12); el desglose, un renglon por dato, a maquina; y el TOTAL. La hoja mide
  // lo que mide el recuento y va centrada; el CONTINUAR, afuera, sobre la foto.
  const filas = R.puntos === false ? [] : R.rows, n = filas.length, AN = 172, X = (W - AN) / 2, XR = X + AN;
  const PASO = Math.min(10, 56 / Math.max(1, n - 1)), alto = n ? 95 + (n - 1) * PASO : 42, y0 = Math.round((H - 14 - alto) / 2);
  const done = w.resRow >= n, stT = w.resT - (R.rows.length * 0.45 + 0.15);
  hojaPegada(X - 13, y0, AN + 26, alto, { dobla: false, cintas: [], k: 2 / 3, id: 'recuento|' + n });
  const tit = T(R.puntos === false ? 'res_fin' : R.salvo ? 'res_salvo' : 'res_title');
  tituloLogo(tit, W / 2, y0 + 19, Math.min(13, 13 * AN / anchoTitulo(tit, 13)), UI.sello, 'center');
  const fecha = R.mission.date || R.mission.fecha, sub = tx(R.mission.name) + (fecha ? ' · ' + fechaMin(tx(fecha)) : '');
  ctx.textAlign = 'center'; entra(sub, W / 2, y0 + 29, maquina, 6, AN, UI.tinta);
  if (n) {
    if (done) {
      // GALARDON: 3 estrellas + las MALVINAS como 4ª (rango "S"), que se pintan solo con el puntaje maximo
      drawAward(W / 2, y0 + 42, R.stars, stT, w.t, 0.95, true);
      if (stT > 0.75) { ctx.textAlign = 'center'; entra(T(R.rank), W / 2, y0 + 56, maquina, 5.5, AN, UI.tintaBaja); }
    }
    // las filas siguen entrando de a una (w.resRow). A la derecha, lo que sumo; antes, el dato (cuantos, que porcentaje)
    const yF = y0 + 68;
    filas.forEach((r, i) => {
      if (i >= w.resRow) return;
      const y = yF + i * PASO, vivo = (r.v || 0) >= 1, rot = T(r.k), col = vivo ? UI.tinta : UI.tintaBaja;
      ctx.textAlign = 'left'; entra(rot[0] + rot.slice(1).toLowerCase(), X, y, maquina, 6, 96, col);
      ctx.textAlign = 'right';
      if (r.n !== undefined) entra(String(r.n), XR - 40, y, maquina, 6, 30, UI.tintaBaja);
      entra(vivo ? '+' + nf(r.v) : '—', XR, y, maquina, 6, 38, col);
      ctx.fillStyle = UI.renglon; ctx.fillRect(X, y + 2.6, AN, 0.4);
    });
    if (done) {
      const y = yF + (n - 1) * PASO + 18, rot = T('res_total'), num = nf(R.total), wr = anchoTitulo(rot, 8);
      ctx.font = maquina(12); const x = W / 2 - (wr + 7 + ctx.measureText(num).width) / 2;
      tituloLogo(rot, x, y, 8, UI.tinta);
      ctx.textAlign = 'left'; ctx.font = maquina(12); tinta(num, x + wr + 7, y, UI.sello);
    }
  }
  ctx.textAlign = 'center';
  if (done && stT > 1.1) continuar(W / 2, H - 7, w.t);
}

/** El pie de la foto, apenas mas oscuro: el CONTINUAR (y el REINTENTAR) se leen sobre cualquiera. */
function oscurecePie() {
  const g = ctx.createLinearGradient(0, H - 36, 0, H);
  g.addColorStop(0, 'rgba(6, 9, 12, 0)'); g.addColorStop(1, 'rgba(6, 9, 12, 0.7)');
  ctx.fillStyle = g; ctx.fillRect(0, H - 36, W, 36);
}
const nf = x => Math.floor(x || 0).toLocaleString('es-AR');
const LE = (es, en) => (getLang() === 'en' ? en : es);
// ---------- BRIEFING CORTO (ciclo de muerte / campaña sin guion) ----------
export function drawBrief(w) {
  ctx.fillStyle = '#0a0e11f2'; ctx.fillRect(0, 0, W, H);   // igual que el recuento: fondo opaco
  const m = w.mission;
  ctx.textAlign = 'center';
  ctx.fillStyle = P.dim; ctx.font = '6px monospace';
  ctx.fillText(T('brief_title'), W / 2, 30);
  ctx.fillStyle = P.acento; ctx.font = 'bold 12px monospace';
  ctx.fillText(tx(m.name), W / 2, 48);
  ctx.fillStyle = '#5c6e73'; ctx.font = '6px monospace';
  ctx.fillText(tx(m.date), W / 2, 60);
  // contexto corto de la mision (2-3 lineas, envueltas)
  ctx.fillStyle = P.ink; ctx.font = '7px monospace';
  const txt = T(m.brief);
  const lines = wrapChars(txt, 46);
  lines.forEach((l, i) => ctx.fillText(l, W / 2, 84 + i * 11));
  // objetivo, en el lenguaje del tipo de meta. Si coincide con el titulo (misiones de buque,
  // donde el blanco ES la mision) no se repite: solo aporta en metas de otro tipo (distancia...)
  const goalTxt = tx(w.goalLabel);
  if (w.goalLabel !== m.name) {
    ctx.fillStyle = P.warn; ctx.font = 'bold 7px monospace';
    ctx.fillText(T('brief_goal') + '  ' + goalTxt, W / 2, 84 + lines.length * 11 + 14);
  }
  if (w.briefT > 0.6 && Math.sin(w.t * 4) > -0.3) {
    ctx.fillStyle = P.acento; ctx.font = 'bold 7px monospace';
    ctx.fillText(T('brief_go'), W / 2, H - 16);
  }
}

// ---------- LOS TEXTOS DE LAS PANTALLAS DE FIN: que se LEAN (autor, 16/10: "no se entienden") ----------
// Iban en la manuscrita de los menus (EmbolismSpark) a 9 px, gris sobre una foto: trazo finito y
// desparejo contra cielo, bandera y monumento. Ahora la causa, el por que y el dato van en JOSEFIN
// (la letra limpia de los rotulos, que se lee a 12 px de mundo), con sombra, y sobre una FRANJA
// oscura que solo tapa donde hay texto: la foto sigue siendo el ambiente, el texto manda.
const FIN_TXT = { ancho: 296, sombra: 'rgba(0, 0, 0, 0.95)' };
const finFont = size => rotuloChicoFont(size);
/** Parte `txt` en renglones de `maxW` px con la fuente activa (la misma cuenta que wrapText). */
function renglones(txt, maxW) {
  const out = []; let line = '';
  for (const w of String(txt).split(' ')) {
    if (line && ctx.measureText(line + ' ' + w).width > maxW) { out.push(line); line = w; }
    else line = line ? line + ' ' + w : w;
  }
  if (line) out.push(line);
  return out;
}
/** La franja oscura detras de un bloque de texto: de `y0` a `y1`, con los bordes esfumados. */
function franja(y0, y1, a) {
  const g = ctx.createLinearGradient(0, y0 - 6, 0, y1 + 6);
  g.addColorStop(0, 'rgba(6, 9, 12, 0)'); g.addColorStop(0.2, `rgba(6, 9, 12, ${a})`);
  g.addColorStop(0.8, `rgba(6, 9, 12, ${a})`); g.addColorStop(1, 'rgba(6, 9, 12, 0)');
  ctx.fillStyle = g; ctx.fillRect(0, y0 - 6, W, y1 - y0 + 12);
}
/** Dibuja los renglones centrados con sombra; `y` es la base del primero. */
/** «CONTINUAR» (21/11): la palabra en negrita y en acento, con una tecla (o un boton de joystick) que se aprieta sola
 *  delante. `align`: 'center' (centrado en `x`) o 'right' (termina en `x`). `y` = la linea de base del texto. */
export function continuar(x, y, t, align = 'center', px0 = 8) {
  ctx.save();
  ctx.font = labelFont(px0); ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';   // (23/12, el autor, en la tele: "un fibron demasiado gordo"): sin negrita, la letra trae un solo peso
  const txt = T('continuePrompt'), wt = ctx.measureText(txt).width, h = Math.round(px0 * 1.05);
  // (2/12, feedback de Mario: "el boton de continuar deberia coincidir con lo que estoy indicando"): ya no es una tecla en
  // blanco — el boton que acepta: ✕ (A en Xbox) en el mando, ENTER en el teclado. Late en acento, como antes se apretaba
  const pad = padActivo(), gl = glifos.glifosDe(pad ? padTexto('✕') : 'ENTER', pad);
  const wk = glifos.medir(gl, h), gap = 3, total = wk + gap + wt;
  const x0 = align === 'right' ? x - total : x - total / 2;
  glifos.dibujar(gl, x0, y - h + 1, h, t, (t * 1.25) % 1 < 0.22 ? P.acento : '#e8eef0');
  ctx.fillStyle = P.acento; ctx.fillText(txt, x0 + wk + gap, y);
  ctx.restore();
}
function bloque(lines, y, lh, color) {
  ctx.save();
  ctx.shadowColor = FIN_TXT.sombra; ctx.shadowBlur = 2 * KSC; ctx.shadowOffsetY = KSC;
  ctx.fillStyle = color;
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + i * lh));
  ctx.restore();
}

/** EL DESGLOSE DE VIENTOS (5/12, "aplica UX"): en vez de renglones corridos, una tabla por GRUPOS lado a lado — VUELO,
 *  MANIOBRAS y, en DESTREZA, AROS —, cada fila con su rotulo a la izquierda, el dato y lo que sumo a la derecha. Lo que
 *  quedo en cero va apagado (se lee que existe, no compite). `y` = el borde de arriba; devuelve el de abajo. */
const VF = { col: 100, gap: 4, fila: 8, cab: 9, pad: 3 };
function tablaVientos(v, y) {
  const p = v.pts || {}, a = v.aros, n = x => Math.floor(x || 0).toLocaleString('es-AR');
  const t = Math.floor(v.seg / 60) + ':' + String(Math.floor(v.seg % 60)).padStart(2, '0');
  const ras = v.rasS != null ? Math.floor(v.rasS) + ' s' : '';
  const grupos = [
    { tit: T('vfGrpVuelo'), filas: [
      [T('vfAire'), t, p.tiempo, v.seg >= 1], [T('vfKm'), String(v.km), p.km, v.km > 0], [T('vfRasante'), ras, p.rasante, (p.rasante || 0) >= 1]] },
    { tit: T('vfGrpManiobras'), filas: [
      [T('vfRoces'), String(v.roces), p.roces, v.roces > 0], [T('vfPiruetas'), String(v.piruetas), p.piruetas, v.piruetas > 0],
      [T('vfFauna'), String(v.fauna), p.fauna, v.fauna > 0]] },
  ];
  if (a) grupos.push({ tit: T('vfGrpAros'), filas: [
    [T('vfAros'), String(a.pasados), a.pts, a.pasados > 0], [T('vfDorados'), String(a.dorados || 0), null, a.dorados > 0],
    [T('vfMejor'), a.multMax ? 'x' + a.multMax : '—', null, a.multMax > 0]] });
  const N = grupos.length, ancho = N * VF.col + (N - 1) * VF.gap, x0 = Math.round(W / 2 - ancho / 2);
  const alto = VF.cab + 3 * VF.fila + VF.pad;
  ctx.save();
  ctx.shadowColor = 'transparent';
  franja(y - 2, y + alto, 0.72);   // (22/12: una sola franja esfumada; antes, tres cajas negras con filo de color)
  grupos.forEach((g, i) => {
    const x = x0 + i * (VF.col + VF.gap);
    ctx.textAlign = 'left'; ctx.font = labelFont(5); ctx.fillStyle = P.acento;
    ctx.fillText(g.tit, x + VF.pad, y + 6.5);
    // el total del grupo, arriba a la derecha
    const tot = g.filas.reduce((s, f) => s + (f[2] || 0), 0);
    ctx.textAlign = 'right'; ctx.fillStyle = tot >= 1 ? P.acento : P.dim; ctx.font = menuFont(5);
    ctx.fillText(tot >= 1 ? '+' + n(tot) : '—', x + VF.col - VF.pad, y + 6.5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.25)'; ctx.fillRect(x + VF.pad, y + VF.cab - 1, VF.col - VF.pad * 2, 0.5);
    g.filas.forEach(([rot, dato, pts, vivo], k) => {
      const fy = y + VF.cab + k * VF.fila + 6;
      ctx.globalAlpha = vivo ? 1 : 0.6;
      ctx.textAlign = 'left'; ctx.font = labelFont(5); ctx.fillStyle = P.foam; ctx.fillText(rot, x + VF.pad, fy);
      ctx.textAlign = 'right'; ctx.font = menuFont(6); ctx.fillStyle = P.ink; ctx.fillText(dato, x + VF.col - 25, fy);
      if (pts != null) { ctx.font = menuFont(6); ctx.fillStyle = vivo ? P.acento : P.dim; ctx.fillText(pts >= 1 ? '+' + n(pts) : '—', x + VF.col - VF.pad, fy); }
      ctx.globalAlpha = 1;
    });
  });
  ctx.restore();
  ctx.textAlign = 'center';
  return y + alto;
}


/** EL RECUADRO DE LA NOTA HISTORICA, como una FICHA DE ARCHIVO (autor, 16/10: el recuadro liso
 *  "quedaba simple"): una pestaña dorada de carpeta con el rotulo en negro, la ficha oscura con un
 *  degrade, escuadras en las esquinas como las de un documento montado, y un "1982" de agua al
 *  fondo a la derecha. El texto, a la izquierda. Se apoya ABAJO, cerca del filete del pie
 *  (`yFondo`); si es tan largo que llegaria al puntaje (`yMin`), crece hacia abajo igual. */
const ORO = '214, 160, 70';
// ESCRITA A MANO (autor, 16/10), en EmbolismSpark (autor, 18/10, elegida entre las manuscritas del
// banco). OJO: dibuja las vocales acentuadas SIN la tilde (tools/glifos.js) — el autor lo sabe y la
// eligio igual. La unica del banco con tildes es Mayorice (handFont). Un poco mas grande que la
// letra de imprenta porque la manuscrita a 7 px se empasta. Tinta clara, color papel.
const notaFont = () => juanFont(9.5);   // (20/12: la nota la escribe JUAN, con su marcador — ctx.js FONTS.juan)
// LA CUENTA JUAN (18/12, el autor via DEMO): su cara a la izquierda y el texto al lado, siguiendo por abajo si es largo. El
// recuadro no crece por la cara mas de lo que hay: si con ella no entra, la cara se achica, y la nota sale igual que antes.
export const NOTA_INFO = { renglones: 0, lado: 0, alto: 0, lugar: 0, salio: false };   // (sonda: la ultima nota dibujada)
function mideNota(txt, yFondo, yMin) {
  const lugar = yFondo - yMin - 8;
  let lado, LH, pie, lines, bh;
  for ([lado, LH, pie] of [[22, 10, 4], [18, 10, 4], [14, 10, 4], [10, 10, 4], [10, 9, 0], [10, 8, 0]]) {   // (las ultimas: renglones apretados)
    lines = renglonesJuan(txt, FIN_TXT.ancho - 16, lado, Math.ceil((altoJuan(lado) - 4) / LH));
    bh = Math.max(8 + lines.length * LH + pie, altoJuan(lado) + 5);
    if (bh <= lugar) break;
  }
  return { lado, LH, lines, bh, lugar, entra: bh <= lugar };
}
function notaHistorica(txt, yFondo, yMin) {
  const bw = FIN_TXT.ancho + 4, bx = (W - bw) / 2;
  const { lado, LH, lines, bh, lugar } = mideNota(txt, yFondo, yMin);
  Object.assign(NOTA_INFO, { renglones: lines.length, lado, alto: bh, lugar, salio: bh <= lugar });
  // (5/12, "nada cortado abajo"): si entre lo de arriba y el pie no entra entera, no sale — antes se corria para abajo y
  // tapaba el REINTENTAR
  if (yMin + 8 + bh > yFondo) return false;
  const by = Math.max(yMin + 8, yFondo - bh);
  ctx.save();
  // la ficha
  fichaPapel(bx, by, bw, bh, 1.5);
  // el 1982 de agua, recortado por la ficha
  ctx.beginPath(); ctx.rect(bx, by, bw, bh); ctx.clip();
  ctx.font = titleFont(Math.max(18, bh * 0.9)); ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(163, 50, 31, 0.09)'; ctx.fillText('1982', bx + bw - 4, by + bh / 2 + 1);
  ctx.restore();
  // la pestaña de carpeta, con el rotulo
  ctx.font = labelFont(6);
  const tw = ctx.measureText(T('notaHist')).width + 10, th = 8, tx = bx + 6, ty = by - th;
  ctx.fillStyle = UI.sello;
  ctx.beginPath(); ctx.moveTo(tx, by); ctx.lineTo(tx + 2, ty); ctx.lineTo(tx + tw - 2, ty); ctx.lineTo(tx + tw, by); ctx.closePath(); ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = UI.papel;
  ctx.fillText(T('notaHist'), tx + 5, by - 2);
  // el texto
  ctx.save(); ctx.translate(bx + 8 - W / 2, 0);   // `bloque` dibuja en W/2: se corre al margen
  ctx.textAlign = 'left'; ctx.font = notaFont();
  lines.forEach((l, i) => { ctx.save(); ctx.translate(l.dx, 0); lapiz(l.t, W / 2, by + 11 + i * LH, null, i + l.t.length); ctx.restore(); });   /* (20/12) a lapiz: la escribe Juan */   // (20/12) tinta en el papel
  ctx.restore();
  caraJuan(bx + 6, by + 3, lado, UI.sello);
  ctx.textAlign = 'center';
  return true;
}

/** PICHÓN Y EL TURCO en el lugar de la nota de Juan (24/12, data/consejos.js): la misma caja de dialogo del tutorial, apoyada en `yFondo`.
 *  Devuelve false si no entra. */
function hablaPiloto(h, yFondo, yMin, mando) {
  if (yFondo - 50 * DLG_K < yMin) return false;   // (lo mas que mide con dos o tres renglones)
  cajaVN({ ...QUIEN_FIN[h.dice], wrap: [T(h.txt)], der: true, piso: yFondo, barra: null });
  const m = h.accion && mando && mando(h.accion);
  if (m) teclasLeccion([m], yFondo + 2.5, performance.now() / 1000);   // (el control, aparte: el personaje no lo nombra)
  return true;
}

export function drawDead(w) {
  // la pantalla sube con un fade corto (reveal 0→1) para empalmar con el destrozo que se vio antes
  const rev = w.reveal == null ? 1 : w.reveal;
  ctx.save();
  ctx.globalAlpha = rev;
  // (24/12) los modos de puntos, el piloto rescatado: los Skyhawk sobre el mar, no un memorial
  if (w.rescatado) drawEndBg(WIN_BG, winBgDe('win5'), rev, 0.34);
  else drawEndBg(LOSE_BG, w.bg || 0, rev, 0.34);   // ilustracion de derrota (antes: velo sobre el mundo)
  ctx.globalAlpha = rev;                // drawEndBg deja el alfa en 1
  ctx.textAlign = 'center';
  // ORDEN DE LECTURA: el TITULAR arriba de todo — es lo que pasó — y debajo el resto en orden de
  // importancia: causa, premio, puntaje, dato historico. El titular lleva la tipografia del
  // logotipo: es la misma voz que "RASANTE", el remate de la partida.
  // campaña: nadie murio — la escuadrilla entera quedo averiada y la mision no salio
  // EL TITULAR. Tres, y cada uno dice algo distinto: DERRIBADO (te bajaron), FUERA DE COMBATE
  // (campaña: nadie murio, la escuadrilla quedo averiada) y HAS PERDIDO — el del PULSO, donde no
  // te bajo nadie: erraste la mano y el buque sigue flotando. Decirle "derribado" a eso seria
  // mentirle al jugador sobre lo que acaba de pasar.
  // LA CAUSA y el POR QUE PASO (data/derrotas.js, 28/9), en un solo bloque legible (ver FIN_TXT). El
  // por que ocupa uno o dos renglones y empuja todo lo de abajo lo que ocupe.
  const pq = w.porque || {};
  ctx.font = finFont(9);
  const causa = renglones(T(w.deathCause), FIN_TXT.ancho);
  ctx.font = finFont(7);
  // (`extra`: lo que la escuadrilla le dejo al buque aunque erro la bomba — PLAN_DEFENSAS_BUQUE, D3)
  const que = [...(pq.que ? renglones(T(pq.que), FIN_TXT.ancho) : []), ...(pq.extra ? renglones(pq.extra, FIN_TXT.ancho) : [])];
  const yQue = 40 + (causa.length - 1) * 11 + 12;
  const finArriba = que.length ? yQue + (que.length - 1) * 9 : 40 + (causa.length - 1) * 11;
  franja(14, finArriba + 40, 0.66);
  // (22/12) como el logo; sin hoja a proposito: que perder no se vea igual que cumplir
  const tit = T(w.rescatado ? 'dead_rescate' : w.perdido ? 'dead_pulso' : w.out ? 'dead_out' : 'dead');
  tituloLogo(tit, W / 2, 26, Math.min(17, 17 * (W - 40) / anchoTitulo(tit, 17)), P.acento, 'center');
  ctx.font = finFont(9); bloque(causa, 40, 11, P.ink);
  ctx.font = finFont(7); bloque(que, yQue, 9, P.foam);
  const baja = Math.max(0, finArriba - 54 + 11);

  // (25/12, el autor: "me apareció… una nota histórica o algo así, y de repente desapareció") LA PANTALLA SE ACOMODA UNA SOLA VEZ: el lugar de las
  // estrellas se guarda desde el primer cuadro. Antes bajaban el puntaje al salir (0,2 s despues) y la nota, que ya no entraba, se iba
  const hasAward = w.stars > 0;
  // POR LA PATRIA: la corrida ENTERA fue el "nivel" → se premia con estrellas segun el puntaje.
  // w.stars viene de game.js (0 en los demas modos, donde el derribado es fracaso y no se premian).
  const yAward = 62 + baja;
  if (hasAward && w.awardT >= 0) drawAward(W / 2, yAward, w.stars, w.awardT, w.t, 1.25);

  // PUNTAJE — chico y PEGADO al galardon (autor, 16/10): es el pie del premio, no un segundo titular
  const yScore = hasAward ? yAward + 20 : 66 + baja;
  let yFinPuntaje = yScore;
  // …y si con el record en su renglon la nota no entra, el record va al lado del puntaje (25/12)
  const PIE_Y = H - 21, h = w.habla;
  const textoNota = !h || h.voz === 'juan' ? T((h && h.hist) || pq.hist || '') || L().facts[w.factIdx] : null;
  ctx.font = notaFont();
  const entraNota = y => (textoNota ? mideNota(textoNota, PIE_Y - 7, y + 4).entra : PIE_Y - 7 - 50 * DLG_K >= y + 4);
  const yEyec = yScore + (w.eyecArr > 0 ? 11 : 0), juntos = w.best > 0 && !w.vientos && !entraNota(yEyec + 13) && entraNota(yEyec);
  // VIENTOS DEL ATLANTICO (5/12, el autor: "organizame esta informacion que esta forma de mostrar la info es HORRIBLE,
  // aplica UX"): el puntaje grande con el record debajo, y el desglose en una tabla por grupos (ver tablaVientos)
  let bestHecho = false;
  if (w.vientos) {
    ctx.fillStyle = P.dim; ctx.font = labelFont(5);
    ctx.fillText(T('vfPuntaje'), W / 2, yScore - 4);
    ctx.fillStyle = P.ink; ctx.font = menuFont(11);
    ctx.fillText(Math.floor(w.score).toLocaleString('es-AR'), W / 2, yScore + 5);
    yFinPuntaje = yScore + 5;
    if (w.best > 0) {
      const supera = Math.floor(w.score) >= w.best;
      ctx.fillStyle = supera ? P.acento : P.dim; ctx.font = avisoFont(6);
      ctx.fillText(supera ? T('newRecord') : T('bestDead', { n: Math.floor(w.best).toLocaleString('es-AR') }), W / 2, yFinPuntaje + 7);
      yFinPuntaje += 7;
    }
    bestHecho = true;
    yFinPuntaje = tablaVientos(w.vientos, yFinPuntaje + 4);
  } else {
    ctx.fillStyle = P.ink; ctx.font = menuFont(10);
    const sc = T('scoreLabel', { n: Math.floor(w.score) });
    if (juntos) {
      const supera = Math.floor(w.score) >= w.best, rec = supera ? T('newRecord') : T('bestDead', { n: w.best }), a = ctx.measureText(sc).width;
      ctx.font = avisoFont(8); const b = ctx.measureText(rec).width, x = W / 2 - (a + 10 + b) / 2;
      ctx.textAlign = 'left'; ctx.fillStyle = supera ? P.acento : P.dim; ctx.fillText(rec, x + a + 10, yScore);
      ctx.fillStyle = P.ink; ctx.font = menuFont(10); ctx.fillText(sc, x, yScore); ctx.textAlign = 'center';
      bestHecho = true;
    } else ctx.fillText(sc, W / 2, yScore);
  }
  // EL RECORD, SOLO SI HAY UNO. `best` llega en CERO fuera de POR LA PATRIA —el unico modo que lo
  // hace y el unico que lo muestra— y tambien en una partida nueva. Antes el cero pasaba igual y la
  // pantalla decia «MEJOR 0», que no es un record sino un cero; y en los modos con objetivo llegaba
  // a decir «NUEVO RECORD» por un maximo hecho en otro modo que ademas no se iba a guardar.
  // LOS PILOTOS EYECTADOS EN EL ARRASTRE (5/12): lo que sumaron, aparte — ya estan adentro del puntaje
  if (w.eyecArr > 0) {
    yFinPuntaje += 11;
    ctx.fillStyle = P.acento; ctx.font = menuFont(7);   // (la del puntaje: la de los carteles no trae el +)
    ctx.fillText(T('eyecArrFin', { c: w.eyecArr, n: Math.floor(w.eyecArrPts).toLocaleString('es-AR') }), W / 2, yFinPuntaje);
  }
  if (w.best > 0 && !bestHecho) {
    const supera = Math.floor(w.score) >= w.best;
    ctx.fillStyle = supera ? P.acento : P.dim;
    // en la letra gorda de los carteles (Gomarice): la fina se perdia sobre la foto. Mismo paso que
    // de las estrellas al puntaje, para que los tres renglones queden parejos (autor, 16/10)
    ctx.font = avisoFont(8);
    ctx.fillText(supera ? T('newRecord') : T('bestDead', { n: w.best }), W / 2, yFinPuntaje + 13);
    yFinPuntaje += 13;
  }

  // EL PIE (autor, 16/10: "mas espacio con el texto de abajo, que deberia ser un footer"): una
  // franja propia al fondo, separada por un filete, con reintentar al centro y volver al menu a la
  // derecha. Nada del cuerpo baja de PIE_Y (arriba).

  // LA NOTA HISTORICA (autor, 16/10: "todas las notas historicas deben estar indicadas con una
  // seccion visual que las diferencie"): un recuadro propio con su rotulo, entre el puntaje y el pie.
  // El dato de ESTE caso si lo hay (data/derrotas.js); si no, uno al azar.
  ctx.font = notaFont();
  // (24/12) …O PICHÓN, O EL TURCO, por turnos (data/consejos.js). La de Juan que no entra ni arrimandose al puntaje le deja el lugar a Pichón
  const nota = k => notaHistorica(k ? T(k) : L().facts[w.factIdx], PIE_Y - 7, yFinPuntaje + 8) || notaHistorica(k ? T(k) : L().facts[w.factIdx], PIE_Y - 7, yFinPuntaje + 4);
  if (!(h && h.voz !== 'juan' && hablaPiloto(h, PIE_Y - 7, yFinPuntaje + 4, w.mandoConsejo)) && !(h && h.hist && nota(h.hist)) && !nota(pq.hist) && h) hablaPiloto(h, PIE_Y - 7, yFinPuntaje + 4, w.mandoConsejo);

  // el pie: la foto apenas mas oscura (22/12; antes, una franja negra con un filete)
  oscurecePie();
  // REINTENTAR SI / NO (23/11, el autor: "cada vez que se termina un mapa o mision una pantalla que pregunte
  // REINTENTAR SI NO"): el pie ya no dice "apreta cualquier cosa" — pregunta, y NO vuelve de donde se vino
  if (w.deathT > 0.7) drawReintentar({ sel: w.sel, t: w.t });
  ctx.restore();
}

/** EL PIE DE REINTENTAR: la pregunta y los dos botones, en la franja de abajo (la misma del derribado). La
 *  geometria se exporta: el clic del mouse la resuelve game.js contra estas mismas cajas. */
// (26/11, el autor: "mas chiquito y un poco mejor ubicado"): botones mas chicos, el grupo pregunta + SI + NO
// centrado en el ancho y en el alto de la franja del pie (H - 21 … H)
export const REINTENTAR_UI = { y: H - 21, by: H - 15, bh: 9, bw: 20, si: W / 2 + 4, no: W / 2 + 28, preg: W / 2 };
/** Que boton hay en (x, y) de la grilla de diseño: 0 = SI, 1 = NO, -1 = ninguno. */
export function reintentarEn(x, y) {
  const R = REINTENTAR_UI;
  if (y < R.by - 3 || y > R.by + R.bh + 3) return -1;
  if (x >= R.si - 3 && x <= R.si + R.bw + 3) return 0;
  if (x >= R.no - 3 && x <= R.no + R.bw + 3) return 1;
  return -1;
}
/** El fondo de victoria solo (REINTENTAR sin recuento detras). */
export function drawWinBg(idx) { drawEndBg(WIN_BG, idx || 0); }
export function drawReintentar(w) {
  const R = REINTENTAR_UI;
  ctx.save();
  // (la franja y el filete los pone drawDead: REINTENTAR ya solo sale al perder)
  ctx.shadowColor = FIN_TXT.sombra; ctx.shadowBlur = 2 * KSC; ctx.shadowOffsetY = KSC;
  ctx.textAlign = 'right'; ctx.fillStyle = P.ink; ctx.font = letraPestania(U);   // (22/12) la letra de los menus, en la grilla de diseño
  ctx.fillText(T('retryAsk'), R.preg, R.by + 6.8);
  ctx.shadowColor = 'transparent';
  [['retrySi', R.si], ['retryNo', R.no]].forEach(([k, x], i) => {
    // (22/12) la INSIGNIA de los menus en vez del recuadro; la caja del mouse es la misma
    const on = w.sel === i, xt = x + 9;
    ctx.textAlign = 'left'; ctx.fillStyle = on ? P.acento : P.ink; ctx.font = letraPestania(U); ctx.fillText(T(k), xt, R.by + 6.8);
    if (on) { const an = ctx.measureText(T(k)).width; ctx.save(); ctx.translate(xt, R.by + 6.8); ctx.scale(1 / U, 1 / U); insignia(0, 0, an * U, P.acento); ctx.restore(); }
  });
  ctx.restore();
}

// EL FIN DE LA CAMPAÑA, en su hoja (22/12). Salio el renglon "(2 niveles de prueba…)": la campaña tiene catorce misiones.
export function drawVictory(w) {
  drawEndBg(WIN_BG, w.bg || 0, 1, 0.34); oscurecePie();
  const AN = 210, X = (W - AN) / 2, y0 = 18, tit = T('vic_titulo');
  hojaPegada(X - 13, y0, AN + 26, 120, { dobla: false, cintas: [], k: 2 / 3, id: 'campana' });
  tituloLogo(tit, W / 2, y0 + 24, Math.min(14, 14 * AN / anchoTitulo(tit, 14)), UI.sello, 'center');
  ctx.textAlign = 'center'; entra(T('vic_puntaje', { n: nf(w.score) }), W / 2, y0 + 42, maquina, 9, AN, UI.tinta);
  // CIERRE: la frase de Iorio, ultima cosa que se ve del juego. Entra DESPUES del puntaje (VIC_QUOTE_T) y con fundido propio a
  // proposito: el puntaje cierra la partida, esto cierra el tema. Por eso ademas va con una linea de separacion.
  const qa = clamp01((w.levelT - VIC_QUOTE_T) / 1.2);
  if (qa > 0) {
    ctx.save(); ctx.globalAlpha = qa; ctx.textAlign = 'center';
    ctx.fillStyle = UI.renglon; ctx.fillRect(W / 2 - 40, y0 + 54, 80, 0.6);
    ctx.fillStyle = UI.tinta; ctx.font = maquina(7.5); wrapText(T('quoteIorio'), W / 2, y0 + 70, AN - 10, 11);
    ctx.fillStyle = UI.sello; ctx.font = maquina(7); ctx.fillText(T('quoteIorioBy'), W / 2, y0 + 106);
    ctx.restore();
  }
  if (w.levelT > VIC_QUOTE_T + 1.6) continuar(W / 2, H - 7, w.t);
}

// LAMINAS del guion: cada pantalla de historia puede traer `img` (el cuadro del storyboard,
// ej. 'M1_5b') que se busca en assets/story/<img>.png. Las imagenes TODAVIA NO EXISTEN — el
// texto ya asume ese fondo y cuando se generen aparecen solas. Carga perezosa, cache por
// nombre, y si el archivo falta no pasa nada (queda la tarjeta negra de siempre).
const STORY_IMGS = new Map();
function lazyImg(cache, base, name, ext) {
  let e = cache.get(name);
  if (!e) {
    e = { img: new Image(), ok: false };
    e.img.onload = () => { e.ok = true; };
    e.img.src = base + name + (ext || '.png');
    cache.set(name, e);
  }
  return e.ok ? e.img : null;
}
// EN WEBP, igual que las placas y por el mismo motivo: son fondos de pantalla completa y en PNG
// pesarian cerca de 800 KB cada uno. Los prepara `install_placas.py --que cuadros`.
function storyImg(name) { return lazyImg(STORY_IMGS, '../assets/story/', name, '.webp'); }
// PLACAS de ambiente (RETRATOS §3: assets/plates/<id>.png) y RETRATOS de dialogo
// (RETRATOS §5: assets/portraits/<cara>.png). Misma cascada: si el asset falta, no pasa nada —
// la placa cae a la tarjeta negra y el retrato a la silueta placeholder de la caja VN.
const PLATE_IMGS = new Map();
// Las placas van en WEBP y no en PNG: son 32 imagenes de pantalla completa, y en PNG pesarian
// cerca de 800 KB cada una contra los ~90 KB del webp. Con el techo de 16 MB del build web esa
// diferencia decide si entran o no. Las genera tools/install_placas.py desde los originales.
function plateImg(name) { return lazyImg(PLATE_IMGS, '../assets/plates/', name, '.webp'); }
// los retratos se cargan en render/retratos.js: el mismo cache lo usa el cuadro del piloto (hud.js)
const portraitImg = retrato;
// tinte del texto por REGISTRO (SISTEMA_DIALOGO.md): 'carta' = el block militar del padre (papel
// viejo); sin estilo, la tipografia tecnica de siempre.
//
// TIERRA YA NO ESTA EN ESTA TABLA. El cuaderno de Mateo dejo de ser "el layout de siempre con otro
// color de texto" y paso a tener pantalla propia (drawCuaderno), con su tinta, su letra a mano y
// su hoja — un tinte solo no alcanzaba para que una carta escrita a birome pareciera una carta.
const STORY_STYLES = { CARTA: '#c9b48a' };

// EL INTERSTICIAL: negro pleno con una linea de texto, y nada mas.
//
// Lo usa la campaña para dos cosas (PENDIENTES_GUION G-09): el TITULO DE LA MISION unos segundos
// antes de que aparezca la escena con imagen, y el «DIA SIGUIENTE» entre una mision y la que sigue.
//
// POR QUE NEGRO PLENO Y NO UNA TARJETA. La tarjeta de mision ya existe y tiene marco, placa y dos
// lineas de datos: es una PANTALLA. Esto es un RESPIRO — el corte que separa dos cosas para que no
// se lean como una sola. Si tuviera marco dejaria de separar y pasaria a ser una pantalla mas.
//
// Comparte el grano y la scanline con drawStory a proposito: tiene que verse de la misma familia,
// no de otro juego. Sin marco de expediente, que es lo unico que lo distingue.
//
// `p` es 0..1: el avance del intersticial. Entra y sale con un fundido corto — el texto aparece
// despues del negro y se va antes, asi el corte nunca deja el texto colgado sobre la escena.
export function interstitial(txt, p, t) {
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
  // grano y scanline, iguales a los de la pantalla de historia
  ctx.globalAlpha = 0.10;
  for (let i = 0; i < 42; i++) px(Math.random() * W, Math.random() * H, 1, 1, '#8a9ba1');
  ctx.globalAlpha = 0.05;
  px(0, ((t || 0) * 9) % (H + 30) - 15, W, 7, '#eaf6ff');
  ctx.globalAlpha = 1;
  // el texto vive en el tercio central del intersticial: 0.2 para entrar, 0.2 para salir
  const a = clamp01(Math.min(p / 0.2, (1 - p) / 0.2));
  if (a <= 0 || !txt) return;
  ctx.globalAlpha = a;
  ctx.textAlign = 'center';
  // LA TIPOGRAFIA ES LA DE LA TARJETA DE MISION (drawTarjeta), y no es un gusto: el uso principal de esta pantalla es el
  // NOMBRE DE LA MISION unos segundos antes de la escena, o sea que el jugador ve el mismo texto dos veces seguidas. Con la
  // misma letra, la negra es la que ANTICIPA a la otra. Desde el 22/12, las dos como el logo: amarilla aca, roja en el papel
  // SE PARTE EN RENGLONES, con el mismo ancho de 32 caracteres que la tarjeta. Sin esto los
  // titulos largos del guion —«EL DIA QUE SANGRO EL MAR»— se salen de los 320 de ancho del
  // espacio de DISEÑO y quedan cortados contra los bordes. El bloque se centra de verdad: con dos
  // renglones, uno queda arriba y otro abajo del medio, no los dos por debajo.
  // (y respeta los saltos de linea del texto: los cortes de fase traen dos renglones, 15/10)
  const ls = String(tx(txt)).toUpperCase().split('\n').flatMap(r => wrapChars(r, 32));
  const y0 = H / 2 + 4 - (ls.length - 1) * 7;
  const fs = Math.min(12, ...ls.map(l => 12 * (W - 30) / Math.max(1, anchoTitulo(l, 12))));
  ls.forEach((t2, i) => tituloLogo(t2, W / 2, y0 + i * 14, fs, P.acento, 'center'));
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
}

// pantalla de HISTORIA: negro tipo "pantalla de carga" con grano de pelicula y scanline,
// texto tipeado letra a letra con cursor. NO se ve el terreno de juego (eso llega con el fade).
//
// F1 dibuja UNA LINEA POR VEZ (la unidad del motor, core/dialogue.js) sobre la tarjeta negra de
// siempre — que es exactamente el ultimo escalon de la cascada de fallbacks (RF-01: sin ningun
// asset, la escena igual se ve y se juega). Los cuatro registros visuales (la caja VN con busto,
// el CUADRO a pantalla completa, la hoja del cuaderno, el block de la carta) son F2/F3: por ahora
// el tipo solo cambia el tinte del texto.
export function drawStory(w) {
  const d = w.dlg, sc = d.seq[d.si] || {}, ln = (sc.lineas || [])[d.li] || null;
  const tipo = (ln && ln.tipo) || sc.tipo || 'VN';          // una linea puede cambiar de registro
  const img = (ln && ln.img) || sc.img;                     // ...y traer su propio cuadro
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
  // fondo: el cuadro de la linea/escena (assets/story) o, en VN, la PLACA de ambiente
  // (assets/plates). Si ninguno existe todavia, tarjeta negra — la cascada de RF-01.
  // cascada de tres: el CUADRO propio de la escena si existe, si no la PLACA del lugar donde
  // pasa ese cuadro (data/placas.js), si no la que la escena declare a mano. Y si no hay
  // ninguna, tarjeta negra — RF-01 otra vez.
  const bg = (img && storyImg(img))
    || (img && PLACA_DE_CUADRO[img] && plateImg(PLACA_DE_CUADRO[img]))
    || (sc.placa && plateImg(sc.placa)) || null;
  // DONDE CAE LA LAMINA: ENCAJADA Y CENTRADA, nunca estirada. Las placas de AIRE son 16:9 y llenan
  // la pantalla, pero las paginas del cuaderno son 3:4 VERTICAL: estiradas a lo ancho no se leen
  // como una hoja. Se escala por el lado que primero toca el borde y el resto queda en negro, que
  // es como se ve una hoja puesta sobre una pantalla.
  //
  // El rectangulo se calcula ANTES de dibujar porque el cuaderno lo necesita para saber donde esta
  // la hoja izquierda: sus margenes son fracciones de la lamina, no de la pantalla.
  const lam = bg ? (() => {
    const e = Math.min(W / bg.naturalWidth, H / bg.naturalHeight);
    const bw = bg.naturalWidth * e, bh = bg.naturalHeight * e;
    return { x: (W - bw) / 2, y: (H - bh) / 2, w: bw, h: bh };
  })() : null;
  // EL CUADERNO SE VA POR SU PROPIA PUERTA, y antes de todo lo demas: no le sirve el velo (la hoja
  // ES el fondo), ni el grano frio, ni la linea de barrido, ni el marco de expediente, ni el texto
  // centrado en el medio de la pantalla. Ver drawCuaderno.
  //
  // Y SE LLEVA LA HOJA, NO EL FONDO. De la cascada de tres solo le sirve el PRIMER escalon: la
  // carilla dibujada de la escena (assets/story/carta*.webp), que es una hoja abierta con el
  // renglonado libre a la izquierda. La placa de ambiente NO es una hoja — `p1c_cuaderno` es un
  // dibujo de Mateo escribiendo, en vertical, y la letra le caia encima de las rodillas y no se
  // leia una palabra. Sin carilla propia, drawCuaderno pinta la suya (RF-01).
  if (tipo === 'TIERRA') { drawCuaderno(w, d, sc, ln, (img && storyImg(img)) || null); return; }
  let enCaja = false;
  if (bg) {
    ctx.globalAlpha = 0.85;
    ctx.drawImage(bg, lam.x, lam.y, lam.w, lam.h);
    // (22/12, el autor: "no hay que tapar el fondo… y mas si hay arte detras"): con el texto en su papel, el velo ya no hace falta; queda
    // en lo que va escrito encima de la lamina (la carta) y donde el NARRADOR corta el cuaderno de Mateo: ahi es la marca de que ya no habla el
    enCaja = !!ln && (tipo === 'NARRADOR' || tipo === 'VN') && sc.tipo !== 'TIERRA';
    ctx.globalAlpha = enCaja ? 0.12 : 0.55; ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
  }
  // grano de pelicula (parpadea) + una banda de scanline que baja lenta
  ctx.globalAlpha = 0.10;
  for (let i = 0; i < 42; i++) px(Math.random() * W, Math.random() * H, 1, 1, '#8a9ba1');
  ctx.globalAlpha = 0.05;
  px(0, (w.t * 9) % (H + 30) - 15, W, 7, '#eaf6ff');
  ctx.globalAlpha = 1;
  // marco fino (tarjeta de expediente)
  if (!enCaja) { ctx.strokeStyle = '#1c262e'; ctx.strokeRect(8.5, 8.5, W - 17, H - 17); }   // (con la lamina a la vista, le cruzaba una raya)

  const card = tipo === 'TARJETA';
  // ¿Alguien HABLA? → la caja VN de abajo (RF-01, F2): busto + nombre + linea, subiendo desde
  // el borde inferior (referencia visual: la captura estilo Police Stories del 6/8).
  // Las acotaciones (sin personaje), las tarjetas y el registro CARTA siguen con el layout
  // centrado de tarjeta: la caja es de dialogo, no de narracion.
  // LA NARRACION TAMBIEN VA A LA CAJA (pedido de Matias, 27/8).
  //
  // Antes las lineas sin personaje —"Un campo en la provincia. Un Rastrojero oxidado…"— se
  // tipeaban CENTRADAS EN EL MEDIO DE LA PANTALLA, encima de la placa. Es el peor lugar posible:
  // tapa justo el centro de la imagen, que es lo que la placa tiene para mostrar, y ademas cambia
  // de sitio respecto del dialogo, asi que el ojo salta arriba y abajo entre una linea y la
  // siguiente de la MISMA escena.
  //
  // Ahora usa la misma caja de abajo, sin busto y sin nombre —no la dice nadie— y en tinta
  // apagada, que es lo que la distingue del dialogo sin necesitar otro tipo ni otra alineacion.
  // La imagen queda entera arriba y el texto siempre aparece en el mismo lugar.
  // (Ademas iba CENTRADA hasta el 29/8; ver la nota en cajaVN de por que se alineo a la izquierda.)
  //
  // CARTA NO entra aca: ese registro es el papel del block del padre, y ahi el texto ES la
  // pantalla — meterlo en una caja lo volveria un dialogo mas. (TIERRA tampoco, pero ese ya se
  // fue antes por la puerta de drawCuaderno.)
  //
  // LA LINEA DE NARRADOR DE UNA ESCENA DEL CUADERNO SI ENTRA, y por eso este renglon importa: en
  // P4_1, "Esa misma semana, empezaba la guerra." no la escribio Mateo, asi que no sale con su
  // letra en su hoja — cae aca, en la caja de abajo, sobre la pagina oscurecida. El corte de la
  // hoja limpia al velo es la marca de que dejo de hablar la carta.
  const esNarracion = tipo === 'NARRADOR' || (tipo === 'VN' && ln && !ln.personaje);
  const vnBox = ln && (esNarracion || (tipo === 'VN' && ln.personaje));
  // EL TITULO DE ESCENA NO SE DIBUJA MAS (pedido de Matias, 29/8/2026).
  //
  // Era el rotulo de ubicacion arriba a la izquierda —"RÍO GALLEGOS · LA LÍNEA DE VUELO"— y venia
  // de la idea de cine: se lee una vez, de reojo, y se sale del camino. Lo que pasa en la practica
  // es que las placas de ambiente YA DICEN DONDE ESTAMOS, mucho mejor que cinco pixeles de texto:
  // la linea de vuelo al amanecer se reconoce sin que nadie la nombre. El rotulo quedaba
  // duplicando la imagen y, sobre las placas claras, ensuciandola.
  //
  // EL DATO NO SE BORRA: `titulo` sigue en cada escena de data/story.js, lo lee la sonda `__sdbg`
  // y lo imprimen los fixtures (asi se sabe en que escena estas sin mirar la pantalla). Lo que se
  // fue es el dibujo, que es la decision que se puede volver atras en un renglon.
  //
  // LA TARJETA DE NIVEL ES LA EXCEPCION: ahi el nombre de la mision ES el contenido de la pantalla, y
  // tiene layout propio (drawTarjeta).
  if (card && sc.titulo) { drawTarjeta(w, d, sc, ln); return; }
  if (vnBox) { drawVNBox(w, d, ln, d.si + 1 >= d.seq.length && d.li + 1 >= ((sc.lineas || []).length), esNarracion); return; }
  // ---- layout centrado (narracion, tarjeta de nivel, cuaderno y carta) ----
  const yText = card ? 104 : 108;
  ctx.textAlign = 'center';
  // LA LINEA, tipeada. `d.wrap` ya viene partida en renglones por el motor; aca solo se gastan
  // los `d.typed` caracteres que van escritos.
  ctx.font = '7px monospace';
  // EL NARRADOR NO ES UN PERSONAJE, y hasta ahora se veia igual que uno.
  //
  // En una escena del cuaderno todo el texto salia con la tinta azul de la birome de Mateo —
  // incluidas las lineas que Mateo NO escribio, como "Esa misma semana empezaba la guerra". Las
  // leia como parte de la carta, en la voz del pibe, y eso le cambia el sentido: una cosa es que
  // el narrador cierre el prologo y otra es que un chico de dieciocho lo prediga.
  //
  // Una linea con `tipo: 'NARRADOR'` se pinta en gris frio, fuera del registro de la escena: no
  // es tinta, no es voz, es el juego hablando.
  const narra = ln && ln.tipo === 'NARRADOR';
  const colTxt = narra ? '#7d8f97' : (STORY_STYLES[tipo] || '#9fb0b6');
  ctx.fillStyle = colTxt;
  let left = d.typed, curX = W / 2, curY = yText;
  for (let i = 0; i < d.wrap.length; i++) {
    const y = yText + i * 11;
    if (left <= 0) { curY = y - 11; break; }
    const shown = d.wrap[i].slice(0, left);
    left -= d.wrap[i].length + 1;                          // +1: el espacio que comio el wrap
    ctx.fillText(shown, W / 2, y);
    curX = W / 2 + ctx.measureText(shown).width / 2 + 2; curY = y;
  }
  // cursor de maquina de escribir (bloque titilante)
  if (!d.done && Math.sin(d.seqT * 14) > -0.5) px(curX, curY - 6, 4, 7, colTxt); // (21/12, el autor: "el indicador de tipeo tecla del color de cada texto")
  // PROMPT de avance. Solo cuando se PUEDE avanzar: durante el `hold` desaparece, y esa ausencia
  // es la señal visible del silencio obligatorio (RF-07).
  const last = d.si + 1 >= d.seq.length && d.li + 1 >= ((sc.lineas || []).length);
  // el guion de campaña termina en el despegue, pero el EPILOGO sigue al briefing/recuento:
  // ahi corresponde "continuar", no "despegar"
  promptAvanzar(w, d, last);
  // progreso: un puntito por LINEA de la escena en curso (la unidad del motor)
  const n = (sc.lineas || []).length;
  for (let i = 0; i < n; i++)
    px(W / 2 - n * 4 + i * 8 + 2, H - 13, 3, 3, i === d.li ? P.acento : '#2e3c45');
}

// ---------- LA TARJETA DE MISION ----------
// ESTRUCTURADA, COMO UN EXPEDIENTE (autor, 16/10): todo alineado a la izquierda, de arriba a abajo
//   CAPÍTULO N            chico y apagado, en la esquina de arriba
//   EL TITULO             grande y en rojo, apareciendo DE A UNA PALABRA (cada una con su beep)
//   ───────────           una raya que separa
//   la linea              en blanco, tipeada con la tecla de verdad (short_key)
// Antes iba todo centrado en el medio: el titulo, chico y en naranja, quedaba flotando.
//
// LAS PALABRAS NO SE CORREN: el titulo se parte en renglones ENTERO y despues se dibujan solo las
// palabras que ya salieron, cada una en el lugar que le toca — igual que el texto tipeado de la caja.
// El cuando lo decide el motor (palabrasVisibles en core/dialogue.js), que es tambien quien atrasa
// la linea de abajo hasta que el titulo esta completo.
// EL INFORME ES UNA HOJA (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md; antes, una terminal verde con un radar de adorno): la
// hoja del expediente sobre la mesa —el mismo papel del plano de Juan—, escrita a maquina, con la lamina abrochada a la derecha.
const HOJA = { x: 9, y: 7, w: W - 18, h: H - 14 };
let hojaLienzo = null;
function hojaInforme() {
  if (!hojaLienzo) {
    const k = 3; hojaLienzo = document.createElement('canvas'); hojaLienzo.width = W * k; hojaLienzo.height = H * k;
    const g = hojaLienzo.getContext('2d'); g.scale(k, k);
    const rnd = (sem => () => (sem = (sem * 16807) % 2147483647) / 2147483647)(1982);
    g.fillStyle = UI.mesa; g.fillRect(0, 0, W, H);
    // la mesa: tablas con su veta
    for (let y = 0; y < H; y += 30) { g.fillStyle = '#12100d'; g.fillRect(0, y, W, 0.67); }
    for (let i = 0; i < 260; i++) { g.fillStyle = rnd() > 0.5 ? '#25211b' : '#171410'; g.fillRect(rnd() * W, Math.floor(rnd() * H * 1.5) / 1.5, 8 + rnd() * 40, 0.67); }
    const { x, y, w, h } = HOJA;
    g.fillStyle = '#0c0a08'; g.fillRect(x + 3, y + 3, w, h);
    g.fillStyle = UI.papelSombra; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(0.008); g.fillRect(-w / 2, -h / 2, w, h); g.restore();   // la hoja de abajo
    g.fillStyle = UI.papel; g.fillRect(x, y, w, h);
    // la fibra y el uso: manchitas apenas mas oscuras, el doblez del medio y los dos agujeros del archivador
    for (let i = 0; i < 420; i++) { g.fillStyle = rnd() > 0.35 ? '#e2d6bb' : '#efe7d4'; g.fillRect(x + Math.floor(rnd() * w * 1.5) / 1.5, y + Math.floor(rnd() * h * 1.5) / 1.5, 0.67 + Math.floor(rnd() * 3) * 0.67, 0.67); }
    g.fillStyle = '#dccfb2'; g.fillRect(x, y + h * 0.56, w, 0.67); g.fillStyle = '#f2ebda'; g.fillRect(x, y + h * 0.56 + 0.67, w, 0.67);
    for (const yy of [0.36, 0.64]) { g.fillStyle = UI.mesa; g.beginPath(); g.arc(x + 4.2, y + h * yy, 1.5, 0, Math.PI * 2); g.fill(); }
  }
  ctx.drawImage(hojaLienzo, 0, 0, W, H);
}

const TARJ = { x: 18, cap: 21, titulo: 30, tituloRot: 38, tituloFs: 15, rojo: UI.sello, tinta: UI.tinta };
// LA LAMINA DE LA LINEA (23/11, data/libro_vuelo.js `tarjeta`): a la derecha del texto, lo que dice el renglon —el avion, el misil,
// el buque, el mapa—. Hasta el 21/12 se dibujaba de izquierda a derecha mientras se tipeaba; ahora es una foto (drawFotos, abajo).
// (23/11, el autor: "centrame el contenido… el cuadrado sobresale de la linea roja… todo alineado, centrado y con espaciados
// uniformes"): la lamina se arma contra el MARGEN DERECHO de la tarjeta, el mismo que el izquierdo (TARJ.x, donde termina la
// linea roja): sus escuadras (3 px afuera) terminan justo ahi. Arriba arranca a la altura de la primera linea del texto.
const LAM_ESC = 3, LAM = { w: 106, h: 59.6, src: '../assets/libro/' };   // (la pantalla de la tarjeta es de 320 x 180)
const LAM_IMG = {};
function laminaImg(n) {
  let im = LAM_IMG[n];
  if (!im) { im = LAM_IMG[n] = new Image(); im.src = LAM.src + n + '.png'; }
  if (!im.complete || !im.naturalWidth) return null;
  if (n.startsWith('fotos/')) return im;   // (21/12: las de assets/libro/fotos/ son a color, van como estan)
  // el dibujo de linea, pasado a TINTA (los archivos vienen en verde sobre transparente)
  if (!im.tinta) {
    const c = im.tinta = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = UI.tinta; g.fillRect(0, 0, c.width, c.height);
  }
  return im.tinta;
}
// LAS FOTOS PEGADAS (21/12, el autor: "fotos pegadas en la historia… la parte derecha deberian ser efectos de fotos que vienen
// desde el costado, no aparecer lateralmente tipo radar"): cada lamina es una foto de borde claro con su pie, que ENTRA DESLIZANDO
// desde afuera de la hoja, por la derecha, un poco girada, y se asienta en su lugar; recien ahi se le pone la cinta. Si el
// renglon lleva varias, caen de a una. Al pasar de renglon, la de antes se va por donde vino. El reloj es el del renglon (d.t).
const FOTO = { entra: 0.62, sale: 0.3, entre: 0.85, borde: 3, pie: 11 };
/** Donde va cada foto (x, y desde la esquina de la columna; w, h de la imagen; giro) segun cuantas trae el renglon. */
const FOTO_LUGAR = {
  1: [[0, 0, 106, 59.6, -0.02]],
  2: [[0, 0, 88, 44, -0.028], [46, 59, 56, 26, 0.022]],   // (la primera manda: 21/12, el autor: "pesa firme la argentina")
  3: [[-1, 0, 51, 28.7, -0.035], [56, 2, 51, 28.7, 0.03], [15, 44, 76, 40, -0.015]],
};
const fotosDe = ln => (!ln || !ln.lamina ? [] : ln.fotos || [[ln.lamina, ln.laminaTxt]]);
const FOTOS_EST = { ln: null, desde: 0, antes: [], t: 0 };
/** Una foto en su lugar; `k` 0..1 = cuanto entro (0 = afuera, a la derecha). `pegada` 0..1 = la cinta. */
function pegarFoto([n, pie], [fx, fy, w, h, giro], x0, y0, k, pegada, libro, ln) {
  const mando = /^mando:(\w+)$/.exec(n), b = FOTO.borde, W2 = w / 2 + b, chica = w < 90, alto = h + b + FOTO.pie - (chica ? 2 : 0);
  const cx = x0 + fx + w / 2, cy = y0 + fy - b + alto / 2, lejos = W + 24 + W2 - cx;
  ctx.save();
  ctx.translate(cx + lejos * (1 - k), cy - 5 * (1 - k)); ctx.rotate(giro + 0.2 * (1 - k));
  // la sombra: larga mientras viene por el aire, corta cuando apoya
  const so = 1.2 + 3.5 * Math.min(1, Math.abs(1 - k) * 3);
  ctx.fillStyle = 'rgba(60, 46, 26, 0.32)'; ctx.fillRect(-W2 + so, -alto / 2 + so, W2 * 2, alto);
  ctx.fillStyle = '#f6f1e4'; ctx.fillRect(-W2, -alto / 2, W2 * 2, alto);
  ctx.strokeStyle = '#cdbf9f'; ctx.lineWidth = 0.4; ctx.strokeRect(-W2, -alto / 2, W2 * 2, alto);
  const ix = -w / 2, iy = -alto / 2 + b, im = mando ? null : laminaImg(n);
  if (im) {
    // (cubre la ventana, recortada al centro; suavizada: son dibujos mas grandes que su lugar)
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, z = Math.max(w / iw, h / ih), sw = w / z, sh = h / z;
    const suave = ctx.imageSmoothingEnabled, q = ctx.imageSmoothingQuality;
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(im, (iw - sw) / 2, (ih - sh) / 2, sw, sh, ix, iy, w, h);
    ctx.imageSmoothingEnabled = suave; ctx.imageSmoothingQuality = q;
  }
  ctx.strokeStyle = 'rgba(60, 50, 34, 0.45)'; ctx.lineWidth = 0.4; ctx.strokeRect(ix, iy, w, h);
  // UN MANDO (26/11): `mando:<Nombre>` es la foto entera; `ln.mando` va ENCIMA del dibujo, abajo al centro, con la foto ya pegada
  const cual = mando ? mando[1] : pegada >= 1 && ln && ln.mando;
  if (cual) {
    const pad = padActivo(), gl = glifos.glifosDe(pad ? padTexto(T('ctrl' + cual + 'P')) : T('ctrl' + cual + 'K'), pad);
    const g0 = mando ? 18 : 11, gh = Math.min(g0, Math.floor(g0 * (w - 12) / Math.max(1, glifos.medir(gl, g0, TARJ.tinta)))), gw = glifos.medir(gl, gh, TARJ.tinta);
    glifos.dibujar(gl, -gw / 2, mando ? iy + (h - gh) / 2 : iy + h - gh - 3, gh, performance.now() / 1000, TARJ.tinta, true);
  }
  // EL PIE, en el borde de abajo: en el libro lo anota Juan a lapiz (21/12, el autor via DEMO: "esto escrito a mano", "los pies de
  // las fotos"); en las demas tarjetas, como estaba. Se achica hasta entrar
  if (pie) {
    const s = tx(pie), fuente = fs => (libro ? juanFont(fs) : 'bold ' + fs + 'px monospace');
    let fs = libro ? (chica ? 7.5 : 9) : 5; for (; fs > 4; fs -= 0.5) { ctx.font = fuente(fs); if (ctx.measureText(s).width <= w) break; }
    ctx.textAlign = 'center';
    if (libro) lapiz(s, 0, iy + h + (chica ? 7 : 8), TARJ.tinta, s.length); else { ctx.fillStyle = TARJ.tinta; ctx.fillText(s, 0, iy + h + 7.5); }
  }
  // la cinta, arriba al medio, cuando ya apoyo
  if (pegada > 0) {
    ctx.globalAlpha = 0.85 * pegada; ctx.translate(0, -alto / 2); ctx.rotate(-giro * 2.5);
    cintaAncha(0, 0, 0, 2 / 3, { largo: 27, ancho: 8, alfa: 1 });   // (21/12) la misma cinta que las hojas
  }
  ctx.restore();
}
/** Las fotos del renglon `ln` (data/libro_vuelo.js), entrando con el reloj del renglon. */
function drawFotos(ln, d, yTop, libro) {
  const E = FOTOS_EST, x0 = W - TARJ.x - FOTO.borde - LAM.w, fotos = fotosDe(ln), ahora = performance.now();
  if (E.ln !== ln || ahora - E.t > 400) {
    // (la pantalla se cerro y volvio: no hay foto de antes. Con la misma foto que recien, se queda quieta)
    const antes = E.ln && E.ln !== ln && ahora - E.t <= 400 ? fotosDe(E.ln) : [];
    const igual = antes.length && antes.map(f => f[0]).join() === fotos.map(f => f[0]).join();
    E.antes = igual ? [] : antes; E.desde = igual ? -99 : null; E.ln = ln;
  }
  E.t = ahora;
  // arrancan con la primera letra (en el primer renglon, despues de que se arma el titulo)
  if (E.desde === null && (d.typed > 0 || d.done)) E.desde = d.t;
  const t = E.desde === null ? 0 : d.t - E.desde;
  const sal = Math.min(1, t / FOTO.sale);
  if (E.antes.length && sal < 1) E.antes.forEach((f, i) => pegarFoto(f, FOTO_LUGAR[E.antes.length][i], x0, yTop, 1 - sal * sal, 0, libro, null));
  const t0 = E.antes.length ? FOTO.sale * 0.6 : 0;
  fotos.forEach((f, i) => {
    const u = (t - t0 - i * FOTO.entre) / FOTO.entra;
    if (E.desde === null || u <= 0) return;
    // frena llegando, se pasa apenas y vuelve
    const v = Math.min(1, u) - 1, k = 1 + 1.9 * v * v * v + 0.9 * v * v;
    pegarFoto(f, FOTO_LUGAR[fotos.length][i], x0, yTop, k, Math.max(0, Math.min(1, (u - 1) * 5)), libro, ln);
  });
}
// EL ESQUEMA DE LA HOJA (22/12; los pasos y sus tiempos, core/esquema.js): las fotos a lo ancho y, a lapiz de Juan, flechas, fechas y
// cantidades. Al pasar de hoja, las fotos de la anterior se van por la derecha, como siempre.
const ESQ = { ln: null, antes: null, t: 0 };
const entraFoto = u => { const v = Math.min(1, u) - 1; return 1 + 1.9 * v * v * v + 0.9 * v * v; };   // (frena llegando, se pasa apenas y vuelve)
const fotosEsq = ln => ln.esquema.filter(p => p.foto).concat(ln.fotoLuego || []);
function fotoEsq(p, u) { if (u > 0) pegarFoto(p.foto, p.en, 0, 0, entraFoto(u / FOTO.entra), Math.max(0, Math.min(1, (u / FOTO.entra - 1) * 7)), true, p); }
function drawEsquema(ln, d) {
  const ahora = performance.now();
  if (ESQ.ln !== ln || ahora - ESQ.t > 400) { ESQ.antes = ESQ.ln && ESQ.ln !== ln && ahora - ESQ.t <= 400 ? ESQ.ln : null; ESQ.ln = ln; }
  ESQ.t = ahora;
  const sal = d.t / FOTO.sale;
  if (ESQ.antes && sal < 1) for (const p of fotosEsq(ESQ.antes)) pegarFoto(p.foto, p.en, 0, 0, 1 - sal * sal, 0, true, null);
  if (d.tEsq === null) return;
  const lang = getLang();
  let t = d.t - d.tEsq;
  for (const p of ln.esquema) {
    if (t <= 0) break;
    const dur = duraPaso(p, lang), k = Math.min(1, t / (dur - PAUSA_ESQ));
    if (p.foto) fotoEsq(p, t);
    else if (p.nota) {
      const s = notaDe(p, lang); ctx.font = juanFont(p.px || 11); ctx.textAlign = 'left';
      // (centrada con su ancho entero: a medio escribir no se corre)
      lapiz(s.slice(0, Math.ceil(s.length * k)), p.al === 'left' ? p.en[0] : p.en[0] - ctx.measureText(s).width / 2, p.en[1], p.col === 'sello' ? UI.sello : null, s.length);
    } else trazoEsq(p, k);
    t -= dur;
  }
  // la foto de lo que dice Juan despues entra con su caja
  if (ln.fotoLuego && d.tLuego !== null) fotoEsq(ln.fotoLuego, d.t - d.tLuego);
}
/** Un trazo de lapiz a medio hacer (`k` 0..1), con su punta si es una flecha. */
function trazoEsq(p, k) {
  const qs = trazosDe(p);
  let q = k * qs.reduce((s, r) => s + largoDe(r), 0);
  ctx.save(); ctx.strokeStyle = TARJ.tinta; ctx.globalAlpha = 0.85; ctx.lineWidth = 0.9; ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const r of qs) {
    if (q <= 0) break;
    ctx.moveTo(r[0][0], r[0][1]);
    for (let i = 1; i < r.length && q > 0; i++) {
      const [x0, y0] = r[i - 1], [x1, y1] = r[i], l = Math.hypot(x1 - x0, y1 - y0), f = Math.min(1, q / l);
      ctx.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); q -= l;
    }
  }
  if (p.flecha && k >= 1) {
    const r = qs[0], b = r[r.length - 1], z = r[r.length - 4], an = Math.atan2(b[1] - z[1], b[0] - z[0]);
    for (const g of [-0.5, 0.45]) { ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - 5 * Math.cos(an + g), b[1] - 5 * Math.sin(an + g)); }
  }
  ctx.stroke(); ctx.restore();
}
// EL SCROLL DE LA TARJETA (29/11, el autor: "los textos nunca deben pisar los botones de ANTERIOR y SIGUIENTE; si el
// texto no entra, scroll hacia abajo"). TARJ_PISO: la base del ultimo renglon visible, arriba de los controles (y 155)
// y de los puntitos (y 158). `t` = el ultimo cuadro en que se dibujo una tarjeta: el scroll solo vale con una en pantalla
const TARJ_PISO = 150;
const TSCROLL = { clave: null, off: 0, max: 0, manual: false, t: -1e9 };
/** La base (y) de cada renglon tipeado, con los mismos pasos que el dibujo: medio renglon el blanco, 8 la cabeza, 11 el resto. */
export function tarjetaRenglones(wrap, nCab, y0) {
  const ys = [];
  for (let i = 0, y = y0; i < wrap.length; y += wrap[i] === '' ? 5 : i < nCab ? 8 : 11, i++) ys.push(y);
  return ys;
}
/** Corre el texto de la tarjeta `dy` px (de diseño; + = hacia abajo). false si no hay tarjeta que scrollear: la tecla
 *  sigue su camino de siempre. Llegar al fondo devuelve el seguimiento del cursor. */
export function tarjetaScroll(dy) {
  if (performance.now() - TSCROLL.t > 250 || TSCROLL.max <= 0) return false;
  TSCROLL.off = Math.max(0, Math.min(TSCROLL.max, TSCROLL.off + dy));
  TSCROLL.manual = TSCROLL.off < TSCROLL.max - 0.5;
  return true;
}
// JUAN HABLA DESPUES DE LA HOJA (22/12, el autor, en LO QUE PASÓ del Invencible: "ponelo abajo y como dialogo adicional a la card",
// "como dialogo y no como texto final de card"): la caja de dialogos de siempre (cajaVN), chica y encima de la hoja, a la izquierda de
// la foto que acompaña. Sube cuando la hoja termino de escribirse. DJ: su lugar, arriba de los controles y de los puntitos
const DJ = { x: 14, w: 218, piso: 151.5, busto: 21 };
function dialogoJuan(d) {
  if (d.tLuego === null || d.t < d.tLuego) return;
  ctx.font = juanFont(9);
  const wrap = renglonesJuan(luegoDe(d.seq[d.si].lineas[d.li]), DJ.w - DJ.busto - 20, 0, 0).map(r => r.t);
  cajaVN({ papel: true, en: DJ, personaje: JUAN.quien, cara: JUAN.cara + '_hablando', wrap, typed: d.luego, cursor: !d.done, parpadeo: d.seqT,
    ease: 1 - Math.pow(1 - Math.min(1, (d.t - d.tLuego) / 0.35), 3) });
}
function drawTarjeta(w, d, sc, ln) {
  hojaInforme();
  ctx.textAlign = 'left';
  // la linea chica de arriba: CAPÍTULO N en las misiones, o el `rotulo` de la tarjeta (LO QUE PASÓ)
  const rot = sc.rotulo ? T(sc.rotulo) : sc.capitulo ? T('tarj_capitulo', { n: sc.capitulo }) : '';
  // EL TITULO SOBRE LA LINEA DE LA GRILLA (23/11, el autor: "el titulo un poco mas arriba, a la altura de la linea del
  // final de la primer cuadricula"): la base del titulo en la segunda linea de la grilla (y 30, pantallaVieja); con
  // rotulo, el rotulo sube y el titulo baja lo justo para no pisarse
  const yTit = rot ? TARJ.tituloRot : TARJ.titulo;
  // (JUAN YA NO VA EN LA CABEZA de LO QUE PASÓ — 22/12, el autor: "juan sacalo de ahi arriba", primero en el Invencible y despues en
  // las seis: habla abajo, en su caja, donde tenga algo que decir — dialogoJuan)
  const xCab = TARJ.x;
  if (rot) {
    ctx.font = 'bold 6px monospace'; ctx.fillStyle = UI.tintaBaja;
    ctx.fillText(rot, xCab, TARJ.cap);
  }
  // EL TITULO EN UNA SOLA LINEA (29/11, el autor: "el titulo de la mision ocupa dos lineas y empuja el texto hacia
  // abajo"): ya no se parte en renglones — la letra se achica sola hasta que el titulo entra en el ancho de la tarjeta
  // (18 px el que entra; «RESCATE ARA GENERAL BELGRANO» baja a ~17). Sin rotulo arriba, deja libre la esquina del EN LINEA
  const titulo = String(sc.titulo);
  // COMO EL LOGO (22/12, render/estilo.js); antes, en estarcido
  const anchoTit = W - TARJ.x - xCab - (rot ? 0 : 16), fsTit = Math.min(TARJ.tituloFs, TARJ.tituloFs * anchoTit / anchoTitulo(titulo, TARJ.tituloFs));
  const visto = titulo.split(/\s+/).filter(Boolean).slice(0, Math.max(0, palabrasVisibles())).join(' ');   // (entra palabra por palabra)
  if (visto) tituloLogo(visto, xCab, yTit, fsTit, TARJ.rojo);
  const yRaya = yTit + 10;
  if (palabrasVisibles() > 0) px(TARJ.x, yRaya, W - TARJ.x * 2, 1, UI.sello);
  // LA LINEA, tipeada A MAQUINA, en tinta sobre la hoja (19/12; antes, en fosforo verde). Lo de abajo cuenta como era:
  // la de un monitor monocromo de los 80 — verde, con el resplandor del fosforo alrededor de cada
  // letra, un parpadeo leve de brillo, las lineas de barrido encima y el cursor de bloque que se
  // queda titilando al terminar, como una terminal esperando. `d.wrap` la trae partida por el motor.
  const yText0 = yRaya + 18;
  // EL SUBTITULO (26/11, el autor: "EL TEMPORAL usalo como subtitulo, con un salto de linea y sin punto, dale protagonismo"):
  // `ln.subtitulo` (data/libro_vuelo.js tarjeta) en su renglon, mas grande, y el texto tipeado empieza abajo
  const yText = ln && ln.subtitulo ? yText0 + 16 : yText0;
  // EL LIBRO, A MAQUINA (21/12, el autor via DEMO: "este texto debe ser maquinas de escribir"): Special Elite en tinta, como las
  // otras tiras tipeadas del rediseño. A 7,5 px si el renglon mas ancho entra en la columna (al lado de la lamina, si hay);
  // si no, la tarjeta entera baja lo justo. Las de la campaña siguen como estaban
  const maq = !!sc.libro, fMaq = fs => fuenteCruda('SpecialElite', fs);
  let fsMaq = 7.5;
  if (maq) {
    const nC = (ln && ln.nCabeza) || 0, ancho = (ln && ln.lamina ? W - TARJ.x - LAM_ESC - LAM.w - 12 : W - 18) - TARJ.x;
    ctx.font = fMaq(fsMaq);
    const mas = Math.max(1, ...d.wrap.slice(nC).map(r => ctx.measureText(r).width));
    if (mas > ancho) fsMaq = Math.floor(fsMaq * ancho / mas * 4) / 4;
  }
  if (ln && ln.subtitulo && palabrasVisibles() > 0) {
    ctx.font = maq ? fMaq(9.5) : 'bold 10px monospace'; ctx.fillStyle = TARJ.tinta;
    ctx.fillText(tx(ln.subtitulo), TARJ.x, yText0 + 2);
  }
  ctx.font = maq ? fMaq(fsMaq) : 'bold 7px monospace'; ctx.fillStyle = TARJ.tinta;
  // EL TEXTO NUNCA PISA ANTERIOR / SIGUIENTE (29/11, el autor: "los textos nunca deben pisar los botones; si no entra,
  // scroll hacia abajo"): el bloque se recorta en TARJ_PISO —arriba de los controles y de los puntitos— y, si es mas
  // largo, se corre (TSCROLL): mientras se tipea sigue al cursor; despues lo mueven la rueda, ↑ ↓ y el stick
  // (tarjetaScroll, desde core/input.js), y ▲ ▼ titilan del lado que queda texto
  const nCab = (ln && ln.nCabeza) || 0, FUENTE = ctx.font;
  const ys = tarjetaRenglones(d.wrap, nCab, yText);
  const yUlt = ys.length ? ys[ys.length - 1] : yText;
  const clave = (sc.id || sc.titulo) + '#' + d.si + '#' + d.li;
  if (TSCROLL.clave !== clave) { TSCROLL.clave = clave; TSCROLL.off = 0; TSCROLL.manual = false; }
  // (un texto que se pasa por 2 px entra igual, arriba de los controles: sin esto se corria y cortaba la fecha)
  const sobra = yUlt + 2 - TARJ_PISO;
  TSCROLL.max = sobra <= 2 ? 0 : sobra; TSCROLL.t = performance.now();
  // el renglon que se esta tipeando (o el ultimo)
  let iCur = 0;
  for (let i = 0, left = d.typed; i < d.wrap.length && left > 0; i++) { iCur = i; left -= d.wrap[i].length + 1; }
  if (!TSCROLL.manual) TSCROLL.off = Math.max(0, Math.min(TSCROLL.max, (ys[iCur] || yText) + 2 - TARJ_PISO));
  TSCROLL.off = Math.max(0, Math.min(TSCROLL.max, TSCROLL.off));
  const off = TSCROLL.off, yTope = yText - 8;
  ctx.save();
  ctx.beginPath(); ctx.rect(0, yTope, W, TARJ_PISO + 3 - yTope); ctx.clip();
  let left = d.typed, curX = TARJ.x, curY = yText, yFin = yText;
  // (el renglon en blanco de un '\n\n' separa los parrafos con MEDIO renglon: entero, el texto se salia por abajo)
  // LA CABEZA (`ln.nCabeza`, data/libro_vuelo.js `hoyCtx`): la fecha y debajo el lugar, tipeados primero, chicos y finos
  for (let i = 0; i < d.wrap.length; i++) {
    if (left <= 0) break;
    const y = ys[i] - off;
    let shown = d.wrap[i].slice(0, left);
    left -= d.wrap[i].length + 1;
    if (!shown) continue;
    const cab = i < nCab;
    if (cab && i === 0) shown = fechaMin(shown);   // (la fecha, en minuscula: 21/12, "no usar mayuscula")
    ctx.font = cab ? (maq ? fMaq(6) : '5px monospace') : FUENTE; ctx.globalAlpha = cab ? 0.75 : 1;
    ctx.fillText(shown, TARJ.x, cab ? y - 2 : y);
    curX = TARJ.x + ctx.measureText(shown).width + 1; curY = y; yFin = y;
  }
  ctx.font = FUENTE;
  // el cursor: un bloque del alto de la letra, titilando a medio segundo como el de una terminal; recien
  // aparece cuando empieza a tipear (antes, el titulo es lo unico que pasa) y no se va al terminar
  // (cuando habla Juan, el cursor es el de su caja)
  if (d.typed > 0 && !(d.tLuego !== null && d.t >= d.tLuego) && (d.done ? (d.seqT % 1) < 0.5 : Math.sin(d.seqT * 14) > -0.5)) {
    ctx.fillRect(curX, curY - 6, 4, 7);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
  // ▲ ▼: hay mas texto arriba / abajo. Contra el borde derecho de la columna de texto (antes de la lamina, si hay)
  if (TSCROLL.max > 0 && d.typed > 0) {
    const xF = ln && ln.lamina ? W - TARJ.x - LAM_ESC - LAM.w - 9 : W - 14, prende = (d.seqT % 0.8) < 0.55;
    ctx.save(); ctx.fillStyle = TARJ.tinta;
    const flecha = (y, dir) => { ctx.beginPath(); ctx.moveTo(xF - 3, y); ctx.lineTo(xF + 3, y); ctx.lineTo(xF, y + dir * 3.5); ctx.closePath(); ctx.fill(); };
    if (off > 0.5) { ctx.globalAlpha = prende ? 0.9 : 0.45; flecha(yTope + 4, -1); }
    if (off < TSCROLL.max - 0.5) { ctx.globalAlpha = prende ? 0.9 : 0.45; flecha(TARJ_PISO - 1, 1); }
    // la guia: una raya fina con el tramo que se esta viendo
    const alto = TARJ_PISO - 6 - (yTope + 8), vista = (TARJ_PISO + 3 - yTope) / (TARJ_PISO + 3 - yTope + TSCROLL.max);
    ctx.globalAlpha = 0.18; ctx.fillRect(xF - 0.25, yTope + 8, 0.5, alto);
    ctx.globalAlpha = 0.6; ctx.fillRect(xF - 0.5, yTope + 8 + (alto * (1 - vista)) * (off / TSCROLL.max), 1, alto * vista);
    ctx.restore();
  }
  if (ln && ln.esquema) drawEsquema(ln, d); else if (ln && ln.lamina) drawFotos(ln, d, yText0 - 6, maq);
  if (ln && ln.luego) dialogoJuan(d);
  const last = d.si + 1 >= d.seq.length && d.li + 1 >= ((sc.lineas || []).length);
  // LOS CONTROLES, VERDES Y ADENTRO DE LAS ESCUADRAS (autor, 16/10): la caja es el recuadro que
  // marcan las cuatro esquinas de pantallaVieja, y el verde es el del fosforo
  promptAvanzar(w, d, last, { bx: 15, by: 15, bw: W - 30, bh: H - 30 }, { color: TARJ.tinta, lado: 6, fuente: '4px monospace' });
  const n = (sc.lineas || []).length;
  for (let i = 0; i < n; i++)
    px(W / 2 - n * 4 + i * 8 + 2, H - 22, 2, 2, i === d.li ? UI.sello : UI.renglon);
}

// ---------- EL CUADERNO DE MATEO (registro TIERRA) ----------
//
// Las cartas del pibe son el unico texto del juego que no dice una maquina: las escribe una
// persona, a mano, con una birome, sobre un cuaderno de hojas rayadas que el jugador tiene
// delante. Hasta el 29/8/2026 se dibujaban igual que todas las demas pantallas —monospace,
// centradas en el medio, con el velo negro al 55% encima de la lamina— y eso las volvia una
// pantalla de sistema con una foto de cuaderno atras.
//
// Ahora la pantalla ES la hoja (pedido de Matias, 29/8/2026). De ahi salen las cuatro decisiones
// de este bloque, y ninguna es de gusto:
//
//   1. EL TEXTO VA EN LA HOJA IZQUIERDA. Las catorce laminas (assets/story/carta*.webp) estan
//      dibujadas con el dibujo a la DERECHA del espiral y la hoja izquierda RAYADA Y VACIA. El
//      hueco ya estaba hecho y el texto se dibujaba encima del dibujo.
//   2. LA LETRA ES MANUSCRITA (handFont, ver FONTS.mano en render/ctx.js) y de la MISMA TINTA que
//      los dibujos de la lamina — el azul esta medido sobre carta1_p4.webp. Es la misma birome
//      que dibujo el colectivo 60 de la primera pagina.
//   3. NO HAY VELO. La lamina va a alfa 1 y el unico oscuro que queda es la franja de abajo, que
//      es donde viven los controles y los puntos de avance.
//   4. LOS CONTROLES VAN ABAJO, EN SU PROPIA FRANJA RESERVADA (ver promptCuaderno).
//
// Es un layout PROPIO, no una variante del centrado, y vale SOLO para TIERRA. Las cartas del padre
// (CARTA) siguen con el layout de siempre: son otro papel, otra letra y otra mano.
//
// LA LINEA DE NARRADOR NO ENTRA ACA, y es a proposito. Una linea con `tipo: 'NARRADOR'` dentro de
// una escena del cuaderno —"Esa misma semana, empezaba la guerra."— no la escribio Mateo, asi que
// se va por el camino de siempre: la caja de dialogo de abajo, sobre la pagina oscurecida. Ese
// corte de la hoja iluminada al velo ES la marca de que dejo de hablar la carta.
const CUAD = {
  // LA BIROME. `tinta` es el azul medido sobre los dibujos de la lamina (la mediana de sus pixeles
  // azules, #2f337e): la letra y el dibujo salen del mismo boligrafo. `fresca` es esa tinta
  // aguada, para los caracteres que estan saliendo de la punta ahora mismo.
  tinta: '#2a3178', fresca: '#616ac0',
  papel: '#fbf7e6',          // el crema de la hoja, medido igual. Solo se usa si la lamina no cargo
  cuerpo: 9, paso: 12,       // cuerpo de la letra y separacion de renglones, en unidades de diseño
  minEsc: 0.74,              // hasta donde se achica la letra cuando una carta larga no entra
  fresco: 6,                 // cuantos caracteres quedan "mojados" detras de la punta
  // LA ZONA DE LOS CONTROLES, abajo de todo. Es una franja RESERVADA (pedido de Matias,
  // 29/8/2026): la carta se corta antes de llegar, siempre, aunque le sobren renglones. Por eso
  // `franja` la usan LOS DOS —el degrade oscuro y el piso de la caja de escritura— y no hay dos
  // numeros que se puedan despegar: subirla o bajarla mueve las dos cosas juntas.
  franja: 22,
  aire: 3,                   // lo que separa el ultimo renglon de la carta del borde de esa zona
  // LA COLUMNA DE ESCRITURA, en fracciones del rectangulo de la LAMINA y no de la pantalla: la
  // lamina entra encajada y centrada, asi que en fracciones los margenes sobreviven a cualquier
  // tamaño de imagen y al letterbox. Medidos sobre carta1_p4.webp (960x536): el rayado de la hoja
  // izquierda va de x=34 a x=450 y de y=80 a y=509, y el espiral esta en x=480. Estos numeros
  // dejan margen adentro de eso — el que deja cualquiera que escribe en un cuaderno.
  x0: 0.075, x1: 0.440, y0: 0.150, y1: 0.945,
};

// EL TEMBLOR DE LA MANO: un desvio fijo por renglon —siempre el mismo, asi no parpadea entre
// cuadros— y distinto en cada uno. Es la diferencia entre escrito e impreso: ningun renglon a mano
// cae exactamente sobre la raya, ni arranca en el mismo punto, ni queda paralelo al de arriba.
const pulso = (i, sem) => { const x = Math.sin((i + 1) * 12.9898 + sem * 78.233) * 43758.5453; return x - Math.floor(x); };

/** Parte el texto en renglones MIDIENDO EN PIXELES con la tipografia activa, y devuelve para cada
 *  uno donde arranca en el texto crudo — que es lo que permite saber cuantos caracteres de ESE
 *  renglon ya se escribieron a partir del `typed` del motor, que cuenta sobre el texto entero.
 *
 *  Hace falta uno propio porque `wrapChars` mide en CARACTERES: con una manuscrita proporcional
 *  eso deja un renglon corto y el siguiente pasado de largo. */
function wrapTinta(txt, maxW) {
  const filas = []; let ini = 0, linea = '', pos = 0;
  for (const p of txt.split(' ')) {
    const arranque = pos; pos += p.length + 1;
    const cand = linea ? linea + ' ' + p : p;
    if (linea && ctx.measureText(cand).width > maxW) { filas.push({ txt: linea, from: ini }); ini = arranque; linea = p; }
    else linea = cand;
  }
  if (linea) filas.push({ txt: linea, from: ini });
  return filas;
}

// El wrap se recalcula SOLO cuando cambia la linea (o la fuente, o el ancho de la columna): medir
// en pixeles cuesta, y la carta mas larga del guion —289 caracteres— se parte de nuevo hasta siete
// veces buscando el cuerpo que entra en la hoja. La FUENTE va en la clave porque handFont devuelve
// monospace hasta que Mayorice termina de cargar: si el wrap quedara cacheado con la metrica del
// monospace, la carta se veria mal partida para siempre.
const cuadCache = { clave: '', filas: [], esc: 1 };

function drawCuaderno(w, d, sc, ln, hoja) {
  ctx.fillStyle = '#05070a'; ctx.fillRect(0, 0, W, H);
  let lam;
  if (hoja) {
    // ENCAJADA Y CENTRADA, nunca estirada, y a ALFA 1: la hoja no es una foto atras del texto, es
    // el papel sobre el que esta escrito.
    const e = Math.min(W / hoja.naturalWidth, H / hoja.naturalHeight);
    const bw = hoja.naturalWidth * e, bh = hoja.naturalHeight * e;
    lam = { x: (W - bw) / 2, y: (H - bh) / 2, w: bw, h: bh };
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(hoja, lam.x, lam.y, lam.w, lam.h);
  } else {
    // ULTIMO ESCALON DE LA CASCADA (RF-01: sin un solo asset la escena se ve y se juega). Sin
    // carilla dibujada se pinta una a mano —crema, renglonada, con el lomo en el medio— y la
    // carta se sigue leyendo, que es lo unico que no se puede perder. La tarjeta negra de las
    // otras pantallas no sirve aca: tinta azul sobre negro no se lee.
    //
    // HOY LA USA UNA SOLA ESCENA: M11_CARTA, «LA ÚLTIMA CARTA · SIN COPIAR». El guion tiene
    // quince cartas y assets/story tiene catorce carillas; a esa le falta la suya.
    lam = { x: 6, y: 6, w: W - 12, h: H - 12 };
    ctx.fillStyle = '#151109'; ctx.fillRect(lam.x - 2, lam.y - 2, lam.w + 4, lam.h + 4);
    ctx.fillStyle = CUAD.papel; ctx.fillRect(lam.x, lam.y, lam.w, lam.h);
    for (let y = lam.y + 10; y < lam.y + lam.h - 8; y += 6.5) px(lam.x + 8, y, lam.w - 16, 0.5, '#ddd4b8');
    px(W / 2 - 1, lam.y + 2, 2, lam.h - 4, '#cdc09c');       // el lomo, donde iria el espiral
  }
  // GRANO DE PAPEL: motas OSCURAS, pocas y quietas dentro de la hoja. El grano frio del resto de
  // las pantallas es gris claro sobre negro; sobre el crema, sencillamente no existe.
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 30; i++) px(Math.random() * W, Math.random() * (H - CUAD.franja), 1, 1, '#6b5f42');
  ctx.globalAlpha = 1;
  // LA FRANJA DE ABAJO — el unico oscuro que queda en la pantalla, y no es decoracion: los
  // controles son de color claro y sobre papel crema no se leerian. Es ademas la zona RESERVADA:
  // la carta se corta antes (ver `bh` mas abajo), asi que aca nunca hay dos textos encimados.
  // Tres paradas y no dos: con un degrade lineal la zona util —los ultimos 8 px, donde caen las
  // palabras— se quedaba a mitad de camino, y sobre las carillas de fondo mas claro el naranja del
  // acento se lavaba. La parada del medio adelanta el oscuro y deja el arranque igual de suave.
  const gr = ctx.createLinearGradient(0, H - CUAD.franja, 0, H);
  gr.addColorStop(0, 'rgba(8,11,16,0)');
  gr.addColorStop(0.55, 'rgba(8,11,16,0.55)');
  gr.addColorStop(1, 'rgba(8,11,16,0.90)');
  ctx.fillStyle = gr; ctx.fillRect(0, H - CUAD.franja, W, CUAD.franja);

  // ---- la columna de la hoja izquierda ----
  const bx = lam.x + lam.w * CUAD.x0, bw = lam.w * (CUAD.x1 - CUAD.x0);
  const by = lam.y + lam.h * CUAD.y0;
  // EL PISO MANDA SOBRE LA LAMINA. La caja mide lo que dice la lamina O lo que queda hasta la zona
  // reservada, lo que sea MENOS: una carta larga se achica (el autoajuste de abajo) antes que
  // meter un renglon abajo de los botones. Sin este `min`, la carilla del cuaderno da de si hasta
  // y = 169 y la zona empieza en 158 — once pixeles de superposicion esperando una carta larga.
  const bh = Math.min(lam.h * (CUAD.y1 - CUAD.y0), (H - CUAD.franja - CUAD.aire) - by);
  ctx.textAlign = 'left';
  // SIN ENCABEZADO (pedido de Matias, 29/8/2026). El titulo de la escena ("CARTA DE MATEO", "LA
  // PRIMERA PÁGINA DEL CUADERNO") se dibujaba arriba de la columna, con la misma tinta aguada.
  // Se lo comio su propia logica: la pantalla ya ES un cuaderno abierto y la letra ya ES la de
  // Mateo — un renglon que dice "carta de Mateo" arriba de la carta de Mateo no agrega nada y le
  // roba el primer renglon a la unica voz de la pagina. El dato sigue en los datos y en la sonda
  // (ver la nota en drawStory); lo que se fue es el dibujo.
  const y0 = by;

  // ---- la carta, partida y escrita ----
  const txt = txtOf(ln), alto = bh - (y0 - by);
  const clave = (ln && ln.id ? ln.id : '') + '|' + txt.length + '|' + Math.round(bw) + '|' + handFont(CUAD.cuerpo);
  if (cuadCache.clave !== clave) {
    // BUSCA EL CUERPO QUE ENTRA. Casi todas las cartas entran en el tamaño nominal; las dos o tres
    // largas del guion se achican unos puntos antes que perder un renglon abajo del borde. Que la
    // letra de una pagina sea un poco mas chica que la de otra es exactamente lo que pasa en un
    // cuaderno de verdad cuando el que escribe ve que no le va a alcanzar la hoja.
    let esc = 1, filas;
    for (;;) {
      ctx.font = handFont(CUAD.cuerpo * esc);
      filas = wrapTinta(txt, bw);
      if (filas.length * CUAD.paso * esc <= alto || esc <= CUAD.minEsc) break;
      esc = Math.max(CUAD.minEsc, esc - 0.04);
    }
    cuadCache.clave = clave; cuadCache.esc = esc;
    cuadCache.filas = filas;
    // SI NI ACHICANDO ENTRA, SE AVISA. Una carta que se pasa de hoja no se ve rota: se ve como
    // una carta a la que le falta el final, y eso no se descubre mirando —hay que estar leyendo
    // justo esa— asi que lo tiene que gritar la consola. El aviso sale UNA vez por linea (esta
    // adentro del recalculo) y lo levantan los fixtures, que juntan lo que la consola escupe.
    // Se avisa y se dibuja igual: es preferible una carta que se desborda a una carta cortada.
    if (filas.length * CUAD.paso * esc > alto)
      console.warn(`cuaderno: la carta ${ln && ln.id} no entra en la hoja ` +
        `(${filas.length} renglones al ${Math.round(esc * 100)}%, entran ${Math.floor(alto / (CUAD.paso * esc))}) — ` +
        `hay que partirla en dos lineas de guion`);
  }
  const esc = cuadCache.esc, filas = cuadCache.filas, paso = CUAD.paso * esc;
  ctx.font = handFont(CUAD.cuerpo * esc);
  // UN TRAZO DE BIROME va DOS VECES: la segunda apenas corrida y muy tenue. Un boligrafo no deja
  // un borde limpio — deja el trazo y un halo del lado donde la punta se apoya. Sin eso la letra
  // se ve nitida como una fuente y no espesa como tinta.
  // (20/12) …y la tinta va EN la hoja, multiplicada con el papel y desigual letra por letra (ctx.js tinta)
  const trazo = (str, x, y, a) => {
    ctx.globalAlpha = a * 0.30; tinta(str, x + 0.35, y + 0.35, CUAD.tinta, str.length);
    ctx.globalAlpha = a; tinta(str, x, y, CUAD.tinta, str.length);
    ctx.globalAlpha = 1;
  };
  const sem = (ln && ln.id ? ln.id.length : 0) + d.li * 3;    // el temblor es fijo por linea
  // CUANTO SE VE DE CADA RENGLON, contado antes de dibujar nada. Hace falta saber CUAL es el
  // ultimo renglon escrito antes de empezar: la tinta fresca es solo la del renglon donde esta la
  // punta ahora, no la de los seis ultimos caracteres de cada renglon (que es lo que salia si se
  // decidia renglon por renglon — y dejaba la ultima palabra de TODOS los renglones destiñida).
  const visto = filas.map(f => Math.max(0, Math.min(f.txt.length, d.typed - f.from)));
  let ultimo = -1;
  for (let i = 0; i < filas.length; i++) if (visto[i] > 0) ultimo = i;
  let puntaX = bx, puntaY = y0;
  for (let i = 0; i <= ultimo; i++) {
    const f = filas[i], vis = visto[i];
    const yy = y0 + i * paso + (pulso(i, sem) - 0.5) * 1.4;
    const xx = bx + (pulso(i, sem + 7) - 0.5) * 1.6;
    ctx.save();
    ctx.translate(xx, yy);
    ctx.rotate((pulso(i, sem + 3) - 0.5) * 0.014);            // menos de medio grado de inclinacion
    // LA TINTA QUE TODAVIA NO ASENTO. Los ultimos caracteres escritos entran palidos y se van
    // afirmando: es lo que reemplaza al cursor de bloque titilante del resto del juego. Un
    // cuadradito que parpadea es una terminal; esto es una punta que deja tinta y sigue.
    // Cuando la linea ya esta completa (`d.done`) no queda nada mojado: la carta esta escrita.
    const mojado = i === ultimo && !d.done ? CUAD.fresco : 0;
    const corte = Math.max(0, vis - mojado);
    const seco = f.txt.slice(0, corte);
    trazo(seco, 0, 0, 1);
    let ax = ctx.measureText(seco).width;
    for (let k = corte; k < vis; k++) {
      const edad = (k - corte) / CUAD.fresco;                 // 0 = el mas viejo de los mojados
      trazo(f.txt[k], ax, 0, 0.25 + (1 - edad) * 0.75);
      ax += ctx.measureText(f.txt[k]).width;
    }
    ctx.restore();
    puntaX = xx + ax; puntaY = yy;
  }
  // LA PUNTA DE LA BIROME, donde esta escribiendo ahora mismo. Es un trazo corto e INCLINADO que
  // baja hasta el renglon: un rectangulito parado se lee como el cursor de una terminal, que es
  // justo lo que esta pantalla no es. Se va cuando la linea termino — la lapicera se levanta de
  // la hoja, no se queda titilando.
  if (!d.done) {
    ctx.save();
    ctx.strokeStyle = CUAD.tinta; ctx.lineWidth = 0.7; ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(puntaX + 1.8, puntaY - 4.2); ctx.lineTo(puntaX + 0.3, puntaY - 0.3);
    ctx.stroke();
    ctx.globalAlpha = 0.35; px(puntaX, puntaY - 1, 1, 1, CUAD.fresca);   // el punto de apoyo
    ctx.restore();
  }

  // ---- los dos controles ----
  //
  // SIN LOS PUNTITOS DE AVANCE (pedido de Matias, 29/8/2026). El resto de las pantallas de guion
  // dibuja un punto por linea de la escena abajo del todo, y en el cuaderno esa fila era lo unico
  // que quedaba en el medio de la hoja delatando que hay una interfaz. Una carta no viene con un
  // indicador de cuantos renglones le faltan: se lee hasta que se termina.
  //
  // La franja oscura SE QUEDA aunque los puntos se hayan ido: es la zona de los dos controles.
  const last = d.si + 1 >= d.seq.length && d.li + 1 >= ((sc.lineas || []).length);
  promptCuaderno(w, d, last);
}

/** LOS DOS CONTROLES DEL CUADERNO: los dos ABAJO, en el mismo renglon, uno contra cada borde
 *  (pedido de Matias, 29/8/2026 — es la tercera pasada sobre esto y la que quedo).
 *
 *      ANTERIOR ◀                                                        SIGUIENTE ▶
 *
 *  Los dos con la misma forma —palabra y despues icono— porque son el mismo control en direcciones
 *  opuestas. Y viven adentro de la franja RESERVADA de abajo (`CUAD.franja`), que ningun otro texto
 *  puede pisar: la caja de escritura de la carta se corta antes de llegar ahi, siempre.
 *
 *  Es la UNICA pantalla del juego donde los dos no van juntos, y hay un motivo. En las demas se
 *  cuelgan del borde de la caja de dialogo, que ya es un rectangulo opaco al que pertenecen (ver
 *  promptAvanzar). Aca no hay caja: hay una hoja de cuaderno que ocupa la pantalla entera, y dos
 *  iconos juntos en el medio del papel se leerian como algo dibujado en la hoja. En los extremos,
 *  sobre la franja oscura, se leen como lo que son — los bordes de la pagina que se pasa.
 *
 *  Las reglas de cuando aparece cada uno son las mismas de siempre: AVANZAR parpadea al habilitarse
 *  y desaparece mientras corre un `hold` (RF-07); VOLVER esta fijo y no depende del hold, porque el
 *  silencio impide adelantarse, no volver a leer. */
function promptCuaderno(w, d, last) {
  const y = H - 4 - LADO_TECLA, base = y + LADO_TECLA - 2;   // el mismo renglon para los dos
  ctx.font = '5px monospace'; ctx.fillStyle = P.acento;
  // ANTERIOR pegado al borde izquierdo. PALABRA Y DESPUES ICONO, igual que SIGUIENTE: los dos son
  // el mismo control en direcciones opuestas y tienen que armarse con las mismas piezas en el
  // mismo orden. Antes iba al reves (icono y despues palabra) y arriba de todo, y quedaban dos
  // botones distintos en dos alturas distintas.
  //
  // No depende de `canAdvance`: el hold cierra AVANZAR, no VOLVER — el silencio impide adelantarse,
  // no volver a leer.
  if (d.li > 0 || d.si > 0) {
    ctx.globalAlpha = 0.62;
    ctx.textAlign = 'left';
    ctx.fillText(T('backPrompt'), 4, base);
    // (2/12: con el mando, su boton — ◯ —, no la flecha del teclado)
    if (padActivo()) glifos.dibujar(mandoAvanza(-1), 4 + ctx.measureText(T('backPrompt')).width + 3, y, LADO_TECLA);
    else glifos.dibujar([{ k: 'tecla', t: '←' }], 4 + ctx.measureText(T('backPrompt')).width + 3, y, LADO_TECLA);
    ctx.globalAlpha = 1;
  }
  // SIGUIENTE pegado al derecho. Parpadea al habilitarse y desaparece mientras corre un `hold`
  // (RF-07); la ultima pantalla dice otra palabra y va a pleno, porque ahi la palabra ES
  // informacion nueva y no un recordatorio del gesto.
  if (!w.canAdvance || Math.sin(sinceReady() * 5) <= -0.35) return;
  const ultima = last && w.state !== 'epilogue';
  const glP = padActivo() ? mandoAvanza(1) : null, xI = W - 4 - (glP ? glifos.medir(glP, LADO_TECLA) : LADO_TECLA);
  ctx.globalAlpha = ultima ? 1 : 0.62;
  ctx.textAlign = 'right';
  ctx.fillText(T(ultima ? 'startPrompt' : 'nextPrompt'), xI - 3, base);
  glifos.dibujar(glP || [{ k: 'tecla', t: '→' }], xI, y, LADO_TECLA);
  ctx.globalAlpha = 1;
}

/** EL PROMPT DE AVANZAR — la tecla, abajo a la derecha, chiquito.
 *
 *  ERA UN RENGLON CENTRADO Y GRANDE ("CUALQUIER TECLA para continuar", 8 px, en el medio) y se
 *  comia la pantalla: en las escenas del cuaderno el texto de Mateo le caia encima, y en todas
 *  las demas competia con lo unico que importa, que es lo que alguien esta diciendo.
 *
 *  Ahora es una tecla dibujada y una palabra, pegadas a la esquina. El jugador aprende el gesto
 *  en la primera pantalla y despues no necesita que se lo repitan de a ocho pixeles en el medio
 *  de la escena — le alcanza con saber que sigue habilitado.
 *
 *  Se dibuja SIEMPRE en el mismo lugar de la pantalla, venga de la caja VN o del layout
 *  centrado: si saltara de lugar segun el registro, el jugador tendria que buscarlo cada vez. */
/** LA TECLA-FLECHA, la MISMA para los dos controles (pedido de Matias, 27/8).
 *
 *  ANTERIOR y SIGUIENTE son el mismo gesto en direcciones opuestas, asi que se dibujan con el
 *  mismo glifo espejado: placa con contorno de acento y una punta de flecha adentro. Antes
 *  SIGUIENTE usaba el glifo del ENTER —una placa rellena con la flechita que baja y dobla— y eso
 *  los hacia leer como dos controles de sistemas distintos: uno era "la tecla Enter" y el otro
 *  "una flecha". Ahora son un par.
 *
 *  Se dibuja SIEMPRE que haya algo atras, aunque el avance este cerrado por un `hold`: el silencio
 *  impide adelantarse, no volver a leer. Si desapareciera junto con la de avanzar, el jugador
 *  aprenderia que "durante la pausa no hay controles", que es lo contrario de lo que pasa. */

// LA MEDIDA DE LA TECLA, una sola para los dos controles: ANTERIOR y SIGUIENTE son el mismo glifo
// espejado, asi que con tamaños distintos se leerian como dos controles de sistemas distintos.
const LADO_TECLA = 8;

/** `estilo` (opcional): { color, lado, fuente } — la TARJETA DE MISION los pide verdes y mas chicos,
 *  adentro de sus escuadras (autor, 16/10). Sin estilo, los de siempre. */
/** El mando de SIGUIENTE (1) o ANTERIOR (-1) en el aparato que se esta usando: flechas en teclado; ✕ / ◯ en el joystick
 *  (core/input.js: cualquier boton avanza, el ◯ vuelve). */
const mandoAvanza = dir => glifos.glifosDe(padActivo() ? padTexto(dir > 0 ? '✕' : '◯') : (dir > 0 ? '→' : '←'), padActivo());
function promptAvanzar(w, d, last, caja, estilo) {
  const col = (estilo && estilo.color) || P.acento, LADO = (estilo && estilo.lado) || LADO_TECLA;
  const fuente = (estilo && estilo.fuente) || '5px monospace';
  // LOS DOS CONTROLES SE CUELGAN DE LA CAJA (pedido de Matias, 27/8), no de la pantalla:
  //
  //   AVANZAR  → esquina inferior DERECHA, ADENTRO de la caja.
  //   VOLVER   → justo ARRIBA de la caja, alineado a su borde derecho.
  //
  // Estaban clavados a la pantalla y eso traia dos problemas. Uno medible: AVANZAR se dibujaba en
  // x = W-10-13 = 297 y su palabra arrancaba en x = 314, o sea FUERA del canvas de 320 — se veia
  // corrida contra el borde y cortada. El otro, de lectura: VOLVER estaba arriba a la izquierda,
  // encima del rotulo de la escena, y se pisaban.
  //
  // Colgados de la caja los dos quedan juntos sobre el mismo borde derecho, y la caja los
  // reacomoda sola cuando cambia de alto con los renglones.
  //
  // MUCHO MAS CHICOS: la caja quedo en ~39 px de alto y un icono de 13 se comia un tercio. A 8 px
  // sigue siendo legible como tecla y deja de competir con lo que hay que leer.
  const der = caja ? caja.bx + caja.bw : W - 6;
  const izq = caja ? caja.bx : 6;
  const abajo = caja ? caja.by + caja.bh : H - 6;

  // AVANZAR: pegado a la esquina inferior derecha de la caja, con 4 px de aire. La palabra va A
  // SU IZQUIERDA —no a la derecha, que es lo que la sacaba del canvas— y solo en la ULTIMA
  // pantalla, donde dice EMPEZAR y esa palabra es informacion nueva. En las intermedias alcanza
  // el glifo: el jugador ya aprendio el gesto en la primera.
  const xIcono = der - 4 - LADO, yIcono = abajo - 4 - LADO;
  const visible = w.canAdvance && Math.sin(sinceReady() * 5) > -0.35;
  if (visible) {
    // en la ULTIMA pantalla la palabra cambia —ahi el control no sigue la escena, DESPEGA— y esa
    // es informacion que no esta en ningun otro lado. En las demas dice siempre SIGUIENTE.
    const ultima = last && w.state !== 'epilogue';
    ctx.font = fuente; ctx.fillStyle = col; ctx.textAlign = 'right';
    ctx.globalAlpha = ultima ? 1 : 0.5;
    // (26/11, el autor: "anterior y siguiente adaptarse a teclado o joystick y marcar la tecla que venimos usando en todos
    // lados"): el glifo de siempre (render/glifos.js) — → en teclado, ✕ en el joystick —, con su ancho a la izquierda
    const gA = mandoAvanza(1), wA = glifos.medir(gA, LADO);
    if (estilo && estilo.pareja) ctx.font = fuente;   // (medir cambia la letra: sin esto SIGUIENTE no sale con la de ANTERIOR)
    ctx.fillText(T(ultima ? 'startPrompt' : 'nextPrompt'), der - 4 - wA - 3, yIcono + LADO - 1.5);
    glifos.dibujar(gA, der - 4 - wA, yIcono, LADO, performance.now() / 1000, col);
    ctx.globalAlpha = 1;
  }
  // VOLVER: en la esquina inferior IZQUIERDA, a la MISMA ALTURA que AVANZAR y en espejo — la tecla
  // primero y la palabra despues (autor, 12/10: "el anterior ponerlo a la izquierda al mismo nivel
  // del DESPEGAR"). Estaba arriba de la caja, sobre el borde derecho, y se leia como otra cosa.
  //
  // NO PARPADEA. La de avanzar titila porque APARECE: es una habilitacion, y el titileo avisa que
  // ya se puede. Volver esta disponible desde siempre y no cambia de estado, asi que un parpadeo
  // seria movimiento sin informacion. Va fija y apagada.
  //
  // No depende de `canAdvance`: el hold cierra AVANZAR, no VOLVER.
  if (d.li > 0 || d.si > 0) {
    const xV = izq + 4, yV = yIcono;
    ctx.globalAlpha = 0.5;
    const gV = mandoAvanza(-1), wV = glifos.medir(gV, LADO);
    glifos.dibujar(gV, xV, yV, LADO, 0, col);
    ctx.font = fuente; ctx.fillStyle = col; ctx.textAlign = 'left';
    ctx.fillText(T('backPrompt'), xV + wV + 3, yV + LADO - 1.5);
    ctx.textAlign = 'left'; ctx.globalAlpha = 1;
  }
}


// LA CAJA VN (F2 del spec, RF-01): panel inferior que SUBE al arrancar la escena, busto del
// hablante asomando por el borde superior, nombre en acento y la linea tipeada a la izquierda.
// Cascada de assets: retrato real (assets/portraits/<cara>.png) → SILUETA placeholder (el mock
// del 6/8: la caja se ve completa hoy, sin un solo asset generado) → sin `cara`, solo nombre.
// LOS MANDOS ADENTRO DE UNA LINEA (4/12, el autor, sobre "apretá START, o ESC en el teclado": "debe decir START o ESC segun
// tengas JOYSTICK o teclado, nada mas. y el dibujo de la tecla o el boton START"): una marca «⟦PAUSA⟧» en el texto de una
// linea se dibuja como el boton START (con joystick) o la tecla ESC (teclado), en el renglon, con render/glifos.js
const GL_TXT_H = 7;
// (5/12) cualquier marca es una accion: «⟦Gun⟧», «⟦PAUSA⟧»… (24/12: las dibuja render/control.js)
const glifoMarca = control;
// (pares: texto; impares: la marca. Una marca cortada por el tipeo no se muestra hasta que se completa)
const trozos = s => String(s).replace(/⟦\w*$/, '').split(/⟦(\w+)⟧/);
/** El ancho de un renglon con marcas (el `measureText` del resto). */
export function medirTxt(s) {
  if (!String(s).includes('⟦')) return ctx.measureText(s).width;
  const f = ctx.font; let w = 0;
  trozos(s).forEach((p, i) => {
    if (i % 2) { const gl = glifoMarca(p); if (gl) w += glifos.medir(gl, GL_TXT_H) + 2; ctx.font = f; } else w += ctx.measureText(p).width;
  });
  return w;
}
/** `fillText` de un renglon (alineado a la izquierda, `y` = la base de la letra) con las marcas dibujadas; devuelve donde termino. */
export function txtGlifos(s, x, y) {
  if (!String(s).includes('⟦')) { ctx.fillText(s, x, y); return x + ctx.measureText(s).width; }
  const f = ctx.font, col = ctx.fillStyle; let cx = x;
  trozos(s).forEach((p, i) => {
    if (i % 2) {
      const gl = glifoMarca(p); if (!gl) return;
      cx += 1; glifos.dibujar(gl, Math.round(cx), Math.round(y - GL_TXT_H + 1), GL_TXT_H, performance.now() / 1000);
      cx += glifos.medir(gl, GL_TXT_H) + 1; ctx.font = f; ctx.fillStyle = col;
    } else if (p) { ctx.fillText(p, cx, y); cx += ctx.measureText(p).width; }
  });
  return cx;
}

/** LA CAJA VN — el panel de dialogo de abajo. UNA sola implementacion, dos usuarios.
 *
 *  La usan el modo historia (pantalla quieta, texto tipeado, se avanza apretando) y LA RADIO EN
 *  VUELO (aparece sola, dura unos segundos y se va). Que sea la misma funcion no es prolijidad:
 *  es lo que garantiza que hablar en tierra y hablar por radio se VEAN igual. Dos copias
 *  parecidas se separan en la primera correccion que alguien haga en una sola, y el jugador
 *  percibe eso como dos sistemas distintos aunque no sepa decir por que.
 *
 *  @param o.personaje  quien habla (null = acotacion, sin nombre ni busto)
 *  @param o.cara       id del retrato en assets/portraits (null = sin busto)
 *  @param o.accion     que ESTA HACIENDO (acotacion escenica; se dibuja aparte del dialogo)
 *  @param o.wrap       los renglones YA PARTIDOS
 *  @param o.typed      cuantos caracteres mostrar (Infinity = todo)
 *  @param o.ease       0..1, la entrada subiendo desde el borde
 *  @param o.cursor     dibujar el cursor de tipeo
 *  @param o.barra      0..1, la barrita de tiempo restante (null = no va)
 *  @param o.parpadeo   reloj para los parpadeos (segundos)
 *  @param o.papel      true = JUAN, a lapiz en su ficha · 'maquina' = LA CAMPAÑA (22/12): la misma ficha, escrita a maquina
 *  @param o.piso       con `der`: la misma caja, centrada y apoyada en `piso` (PERDISTE, 24/12)
 *  @param o.en         { x, w, piso, busto }: la caja chica, apoyada en `piso` y encima de otra cosa (Juan en LO QUE PASÓ)
 */
/** LA VOZ DEL TUTORIAL, FIJA (13/12): la caja de la pausa y la radio en vuelo en el MISMO lugar, arriba a la derecha,
 *  debajo de la cinta del objetivo (hud.js: MARGEN 4 + 11 de alto). En diseño (320 × 180). */
/** Dibuja lo que sigue a la escala de los dialogos (DLG_K), anclado en (ax, ay); `escRect` pasa un rectangulo a lo que se ve. */
function escalaDesde(ax, ay) { ctx.save(); ctx.translate(ax, ay); ctx.scale(DLG_K, DLG_K); ctx.translate(-ax, -ay); }
const escRect = (ax, ay, x, y, w, h) => ({ x: ax + (x - ax) * DLG_K, y: ay + (y - ay) * DLG_K, w: w * DLG_K, h: h * DLG_K });
/** LA CAJA DE LO QUE SE DICE VOLANDO (23/12/2026, el autor: "La propuesta de QUIEN HABLA tambien hagamosla"): el mismo fondo, el mismo canto de
 *  chapa y el retrato del mismo lado —contra la derecha, con el nombre arriba del texto— en la radio, en la charla y en la grande del tutorial,
 *  que sale solo con el juego parado. El que habla desde mi cara (drawVozPropia) lleva el canto amarillo: es la unica diferencia, y dice quien. */
export function cajaVN(o) {
  const vuelo = !o.papel;   // (en tierra, el papel; volando, la de VOZ_MARCO)
  const ease = o.ease === undefined ? 1 : o.ease;
  // FIJA ARRIBA A LA DERECHA (13/12, el autor: la caja del tutorial "se mueve a distintos lugares"; tiene que quedar
  // fija arriba a la derecha, debajo de la cinta del objetivo): `der` — mas angosta, re-partida a su ancho
  const der = !!o.der, maq = o.papel === 'maquina', mono = maq ? maquina : px => px + 'px monospace';
  ctx.font = '6px monospace';
  // (16/12, el autor via DEMO: "demasiados renglones") LA CAJA DE LA PAUSA SE ENSANCHA con el texto largo: arranca en
  // VOZ_DER.ANCHO y crece hacia la izquierda hasta que el texto entra en dos renglones (o hasta el ancho de la pantalla)
  let anchoDer = VOZ_DER.ANCHO, wrap = o.wrap;
  if (der) {
    const cw = ctx.measureText('0').width, todo = o.wrap.join(' '), maxDer = Math.floor((W - 2 * VOZ_DER.MARGEN) / DLG_K);
    wrap = wrapChars(todo, Math.floor((anchoDer - 56) / cw));
    while (wrap.length > 2 && anchoDer < maxDer) { anchoDer = Math.min(maxDer, anchoDer + 6); wrap = wrapChars(todo, Math.floor((anchoDer - 56) / cw)); }
  }
  const rows = Math.max(2, wrap.length);
  // EL BUSTO VA ADENTRO DE LA CAJA (pedido de Matias, 8/2026). Antes asomaba 12 px por encima del
  // borde superior, apoyado en el aire. Al meterlo adentro, su alto —mas el del nombre, que ahora
  // va PEGADO ABAJO— pasa a ser un PISO del alto del panel: si la caja fuera mas baja que el
  // retrato, el busto volveria a salirse por abajo y estariamos en el mismo lugar por el otro lado.
  const conCara = !!o.cara;
  // LA MITAD DE ALTA QUE ANTES (pedido de Matias, 27/8). La caja se comia mas de un tercio de la
  // pantalla y tapaba la placa, que es lo que hay para mirar.
  //
  // La perilla que de verdad manda NO es el padding ni el busto: es el ANCHO DE RENGLON. La
  // altura sale de cuantos renglones entran, asi que ensanchar el wrap de 52 a 68 caracteres —
  // con el cuerpo bajado de 7 a 6 px, que es lo que hace lugar para esos caracteres— convierte
  // una linea de cuatro renglones en una de tres. Achicar el padding solo hubiera ganado unos
  // pocos pixeles y hubiera dejado el texto apretado contra los bordes.
  //
  // EL BUSTO SE QUEDA EN 36 (pedido de Matias, 27/8): se probo en 22 y a esa escala la cara deja
  // de leerse, que es justo para lo que esta. El alto de la caja lo bajan los renglones, no el
  // retrato — y con el wrap ancho ya alcanza.
  const en = o.en, PS = en ? en.busto : 36, PAD_R = en ? 3.5 : 4;                      // lado del busto y su margen contra el borde
  const ALTO_NOMBRE = 9;                         // el renglon del nombre + su subrayado
  const FILA = o.papel && !maq ? 9.5 : 8;                // alto de renglon del cuerpo (la letra de Juan, mas grande)
  const bw = en ? en.w : der ? anchoDer : W - 12, bx = en ? en.x : der ? (o.piso ? (W - anchoDer) / 2 : W - anchoDer - VOZ_DER.MARGEN) : 6;
  const accN = o.accion ? wrapChars(o.accion, 70).length : 0;
  // EL PIE (29/11, el autor: ANTERIOR se pisaba con el nombre bajo el busto y con el tercer renglon): en el modo
  // historia la caja suma una fila propia abajo para ANTERIOR / SIGUIENTE (promptAvanzar), asi no comparten lugar con
  // nada. La radio en vuelo no tiene esos controles y no la pide.
  const PIE = o.pie ? maq ? 13 : 10 : 0;
  const bh = en ? Math.max(PAD_R + PS + ALTO_NOMBRE - 0.5, 6 + rows * FILA) : Math.max(conCara ? PAD_R * 2 + PS + (vuelo ? 0 : ALTO_NOMBRE) : 30, 12 + rows * FILA + accN * 7 + (vuelo ? 6 + (o.continuar ? 7 : 0) : 0)) + PIE;
  // `arriba`: la caja cuelga del techo en vez de apoyarse en el piso. La pide la pausa de una LECCION
  // cuando lo que se esta enfocando es la fila de relojes de abajo — la caja la taparia entera.
  const by = en ? en.piso - bh + (1 - ease) * (H - en.piso + bh) : der ? (o.piso ? o.piso - bh : VOZ_DER.Y)   // (sin deslizarse: queda clavada en su lugar)
    : o.arriba ? 6 - (1 - ease) * (bh + 16) : (H - bh - 6) + (1 - ease) * (bh + 16);
  // (16/12) A LA ESCALA DE LOS DIALOGOS (DLG_K): la del tutorial desde su esquina de arriba a la derecha; la de arriba desde el
  // centro de su borde de arriba; la de abajo desde el centro de su borde de abajo
  const ax = der && !o.piso ? bx + bw : bx + bw / 2, ay = (der && !o.piso) || o.arriba ? by : by + bh;
  if (en) ctx.save(); else escalaDesde(ax, ay);
  // panel oscuro con doble borde, el estilo de expediente del juego
  // (19/12) los dos materiales de la interfaz: `papel` (Juan, en tierra) una ficha; lo demas, una chapa con su filo
  const acento = o.papel ? UI.sello : P.acento;
  if (o.papel) fichaPapel(bx, by, bw, bh, 1.5);
  if (en) { ctx.strokeStyle = acento; ctx.lineWidth = 0.7; ctx.strokeRect(bx + 1.7, by + 1.7, bw - 3.4, bh - 3.4); }   // (sobre otra hoja: con marco propio)
  else if (o.papel) { /* la ficha ya esta: la chapa encima dejaba a JUAN en lapiz sobre negro (22/12) */ }
  else marcoVoz(bx, by, bw, bh);
  anotaVoz(bx, by, bw, bh);
  let tx0 = bx + 10, nameX = null;
  if (conCara) {
    const px0 = vuelo ? bx + bw - PAD_R - PS : bx + 6, py0 = by + PAD_R, ps = PS;
    busto(o.cara, px0, py0, ps);   // (sin retrato, la silueta)
    if (LOOK.una) marcoPixel(px0, py0, ps, ps, { borde: acento, bordeA: 0.8 });
    else { ctx.globalAlpha = 0.7; ctx.strokeStyle = acento; ctx.strokeRect(px0 + 0.5, py0 + 0.5, ps - 1, ps - 1); ctx.globalAlpha = 1; }
    if (!vuelo) { tx0 = px0 + ps + 8; nameX = px0 + ps / 2; }
  }
  // EL NOMBRE VA SIEMPRE PEGADO DEBAJO DEL BUSTO, no al fondo del panel. Colgado del fondo se
  // despegaba del retrato apenas la caja crecia con los renglones, y quedaban el busto arriba y
  // su nombre tres renglones abajo, sin nada que los atara.
  if (o.personaje) {
    ctx.font = maq ? maquina(6.5) : `bold ${en ? 4.5 : 6}px monospace`; ctx.fillStyle = acento;
    if (nameX !== null) {
      const nameY = by + PAD_R + PS + (en ? 5 : 7);
      ctx.textAlign = 'center'; ctx.fillText(o.personaje, nameX, nameY);
      const nw = ctx.measureText(o.personaje).width;
      if (!en) px(nameX - nw / 2, nameY + 2, nw, 1, acento);
    } else {
      ctx.textAlign = 'left'; ctx.fillText(o.personaje, tx0, by + 9.5);
    }
  }
  // LA ACCION — que esta haciendo el que habla, arriba de lo que dice y en otro tono.
  //
  // Antes esto vivia METIDO ADENTRO del dialogo: "(bajito) Siempre hacen chistes". El jugador lo
  // leia como parte de la frase, con la voz del personaje, y una acotacion escenica pasaba por
  // texto dicho. Son dos cosas distintas —lo que alguien DICE y lo que alguien HACE— y tienen que
  // verse distintas o el guion miente sobre si mismo.
  //
  // SIN PARENTESIS (pedido de Matias, 27/8). Con parentesis se leia como un emote de chat —
  // "(se levanta y atiende)"— y no como lo que es. Un guion impreso no encierra la accion entre
  // parentesis: la pone aparte, en otro cuerpo, y se entiende sola por como esta puesta. Aca eso
  // se hace con TRES cosas y ninguna es puntuacion: una marca de acento corta a la izquierda, el
  // texto mas chico y apagado, y un renglon de aire antes del dialogo. La marca es lo que hace el
  // trabajo del parentesis sin ocupar lugar en la frase.
  let dy = 0;
  if (o.accion) {
    ctx.textAlign = 'left'; ctx.font = mono(5);
    const ax0 = (conCara ? bx + 6 + PS + 8 : bx + 10) + 5;    // 5 px de sangria para la marca
    const acc = wrapChars(o.accion, Math.floor((bw - (ax0 - bx) - 10) / 3));
    const y0 = by + PAD_R + 5;
    // FONDO DE ACENTO, mas apagado que la marca (pedido de Matias, 27/8): la marca lleva 0.55 y el
    // fondo 0.10, asi que la barrita sigue siendo lo que corta y el bloque solo queda "encendido".
    // Con los dos al mismo alfa el rectangulo se comia la marca y la acotacion pasaba a competir
    // con el dialogo, que es exactamente lo que no tiene que hacer.
    const anchoAcc = Math.max(...acc.map(t => ctx.measureText(t).width));
    ctx.globalAlpha = 0.10;
    px(ax0 - 5, y0 - 5, anchoAcc + 9, acc.length * 7 + 2, acento);
    ctx.globalAlpha = 0.55; px(ax0 - 5, y0 - 4, 1, acc.length * 7 - 2, acento);
    ctx.globalAlpha = 1;
    ctx.fillStyle = maq ? UI.tintaBaja : '#9db0b9';
    // SE TIPEA, y antes que el dialogo (ver ACC_PAUSA en core/dialogue.js). El fondo y la marca se
    // dibujan COMPLETOS desde el primer cuadro aunque el texto todavia no este: el bloque tiene
    // que ocupar su lugar desde el arranque, o el dialogo de abajo se correria hacia arriba
    // mientras la acotacion se escribe.
    let quedan = o.accTyped === undefined ? Infinity : o.accTyped;
    for (let i = 0; i < acc.length && quedan > 0; i++) {
      ctx.fillText(acc[i].slice(0, quedan), ax0, y0 + i * 7);
      quedan -= acc[i].length + 1;
    }
    dy = acc.length * 7 + 2;                                   // + el aire que la separa del dialogo
  }
  // la linea (los renglones ya vienen partidos por quien llama)
  const ty0 = en ? by + (bh - (wrap.length - 1) * FILA) / 2 + 2.5 : (vuelo ? by + (o.personaje ? 18 : 11) : conCara ? by + PAD_R + 6 : by + 13) + dy;   // primer renglon a la altura del busto
  // TODO A LA IZQUIERDA, dialogo y narracion por igual (pedido de Matias, 29/8/2026).
  //
  // La narracion venia CENTRADA, con este argumento: no la dice nadie, asi que no se alinea contra
  // un busto que no existe. Lo que se ve al jugarlo es lo contrario — un parrafo centrado obliga a
  // buscar donde empieza cada renglon, y en una escena donde se alternan lineas con hablante y
  // lineas de narracion el ojo salta de margen en cada una. Lo que separa una acotacion de una voz
  // ya lo dicen el tinte apagado y la ausencia de nombre y de busto; la alineacion no tenia que
  // trabajar de eso.
  //
  // (Aca vivia la cuenta que centraba el renglon COMPLETO en vez de lo que iba escrito, para que
  // el texto no se corriera un pixel a la izquierda con cada letra nueva. Se fue con el centrado:
  // alineado a la izquierda el problema no existe, el texto arranca clavado en tx0 y solo crece
  // hacia la derecha.)
  ctx.textAlign = 'left';
  // (21/12, el autor: "siempre qe habla juan esta con handrwiting"): en papel habla JUAN, a lapiz
  ctx.font = o.papel && !maq ? juanFont(9) : mono(6);
  if (maq) {   // a 7, o lo que deje entrar al renglon mas largo
    ctx.font = maquina(7);
    ctx.font = maquina(Math.min(7, 7 * (bx + bw - 9 - tx0) / Math.max(1, ...wrap.map(l => ctx.measureText(l).width))));
  }
  ctx.fillStyle = o.tinta || (o.papel ? UI.tinta : P.ink);
  let left = o.typed === undefined ? Infinity : o.typed, curX = tx0, curY = ty0;
  for (let i = 0; i < wrap.length; i++) {
    const y = ty0 + i * FILA;
    if (left <= 0) { curY = y - FILA; break; }
    const shown = wrap[i].slice(0, left);
    left -= wrap[i].length + 1;
    if (o.papel && !maq) { lapiz(shown, tx0, y, null, i); curX = tx0 + ctx.measureText(shown).width + 2; } else curX = txtGlifos(shown, tx0, y) + 2;
    curY = y;
  }
  const t = o.parpadeo || 0;
  if (o.cursor && Math.sin(t * 14) > -0.5) px(curX, curY - 5, 3, 6, acento);
  // EL DIALOGO QUE FRENA EL JUEGO dice como se sigue (21/11, el autor: "aclarar al final del dialogo, como tiene la
  // campaña, PRESIONAR CUALQUIER TECLA PARA CONTINUAR"): abajo a la derecha, cuando la linea ya termino de escribirse
  if (o.continuar && o.cursor) continuar(bx + bw - 8 - (vuelo && conCara ? PS + PAD_R : 0), by + bh - 5, t, 'right', 6);
  // LA BARRITA DE TIEMPO. Solo la radio en vuelo la trae, y ocupa el lugar del "OK": las dos
  // contestan la misma pregunta —cuanto falta para la proxima linea— y la radio la contesta sola
  // porque el jugador tiene las manos en el avion y no puede apretar nada.
  if (o.barra !== null && o.barra !== undefined) {
    const w0 = bw - 12;
    px(bx + 6, by + bh - 4, w0, 1, '#1c262e');
    px(bx + 6, by + bh - 4, Math.max(0, Math.round(w0 * o.barra)), 1, acento);
  }
  // DEVUELVE SU RECTANGULO. Los controles de avanzar y volver se cuelgan de los bordes de la
  // caja, y la caja cambia de alto con los renglones: si cada uno calculara por su cuenta donde
  // esta el borde, la cuenta viviria en dos lados y se despegarian a la primera correccion.
  ctx.restore();
  const r = en ? { x: bx, y: by, w: bw, h: bh } : escRect(ax, ay, bx, by, bw, bh);
  if (der && !o.piso) { slotDer.abajo = r.y + r.h; slotDer.t = performance.now(); slotDer.cx = r.x + r.w / 2; slotDer.w = r.w; }   // (los carteles se apilan debajo: hud.js drawCartel)
  return { bx: r.x, by: r.y, bw: r.w, bh: r.h };
}

// ---------- EL TOAST: la radio EN VUELO ----------
//
// LA REGLA QUE LO ORDENA TODO (decision del autor, 19/8/2026): **el dialogo no se superpone NUNCA
// a la UI.** O se acopla —chico, en una banda libre, sin tapar un solo instrumento— o va en modo
// PAUSA, que se lleva la UI entera y pide el 100% de la atencion. No hay punto medio: una caja de
// dialogo encima del combustible y de la munición es lo peor de los dos mundos — ni se lee comoda
// ni deja jugar.
//
// POR QUE NO ES `cajaVN`. La caja del modo historia esta anclada al borde de abajo y crece con los
// renglones: en vuelo eso significa taparle al jugador la nafta, el cañon, los misiles y el
// escuadron justo cuando alguien le esta hablando. El comentario de `cajaVN` dice que las dos
// formas de hablar tienen que VERSE IGUAL, y sigue siendo cierto — pero para el dialogo que PIDE
// atencion. La radio en vuelo es otra cosa: es un aviso que pasa, y se ve como lo que es.
//
// DOS BANDAS PARA LA VOZ, cada una con su dueño (playtest 10/9).
//
// LA RADIO (toast y panel) CUELGA DE LA CINTA DEL OBJETIVO, con su mismo ancho — ver `vozCaja`.
// Lo que dice la radio es casi siempre sobre esa ruta: el buque, la costa, el que viene. Leerlo
// pegado al instrumento que lo explica es leerlo una vez sola, y de paso la radio deja la franja
// de encima del tablero, que es por donde pasa el avion cuando va rasante.
//
// LA CHARLA se queda en la banda de abajo, sola (ver `drawCharla`): sus renglones son el doble de
// largos y no entran en el ancho de la cinta.
//
// EL PISO DE LA BANDA DE ABAJO no se copia: sale del tablero. `HUD_TECHO` es el canto de los
// cuadrados del HUD de vuelo, calculado en render/hud.js con las mismas constantes con que se
// ubican. Estuvo COPIADO y en 110, y la copia se pudrio (PLAN_UI §1c).
const HUD_TINTA = HUD_TECHO;                             // lo mas alto que pinta el HUD de vuelo

/** DONDE CUELGA LA VOZ ESTE CUADRO: debajo de la cinta, a un AIRE, con SU ancho y centrada con
 *  ella. El ancho nunca baja de `vozMin` —el mismo minimo con que la cinta se estira—, asi que
 *  "el mismo ancho" es verdad por construccion y el renglon siempre entra. Sin cinta este cuadro
 *  (un modo sin objetivo ni record) cuelga del mismo lugar, como si la hubiera. */
function vozCaja() {
  const c = cintaCaja(), min = vozMin();
  const w = Math.max(min, c ? c.w : 0);
  const x = c ? c.x + Math.round((c.w - w) / 2) : Math.round((W - w) / 2);
  const y = (c ? c.y2 : VOZ.margen + 11) + VOZ.aire;
  return { x, y, w };
}

// EL TOAST: nombre y dos renglones en cuerpo 5, busto de 16. Era de cuerpo 6, busto de 22 y 30 px
// de alto; colgado de una cinta de 11 queda en 23 — un aviso no puede pesar el triple que el
// instrumento del que cuelga.
const TOAST_H = 23;

// ---------- MI VOZ: el que transmite ----------
//
// DIFERENCIAR EMISOR DE RECEPTOR (playtest 11/9). Lo que dice el piloto que vuela sale de SU CARA
// —el cuadro de arriba de la esquina izquierda, afuera del tablero— en una caja que ENTRA DE ATRAS
// de la cara hacia la derecha, como las balizas de atras del radar, con el borde en acento. Los
// otros siguen llegando por sus canales: la radio cuelga de la cinta y la charla va en su caja. Asi
// se lee de un vistazo quien transmite (yo, abajo, pegado a mi cara) y que me llega.
//
// Vale para las dos voces: una linea mia de RADIO y una linea mia de una CHARLA salen igual. Si
// hablo mientras una charla de otros esta en pantalla, la caja de charla sube arriba de la mia.
// Sin cuadro (un indicativo sin retrato) mi voz vuelve a la radio de arriba, como las demas.
const PROPIA_PAD = 4;
let propiaRadio = false;              // ¿mi voz de radio esta en la banda ESTE cuadro? (la mira la charla)
let radioOtro = null;                 // la linea de radio de OTRO este cuadro: la dibuja la caja de la derecha
let techoAhora = null, techoPrev = null;
/** LO MAS ALTO QUE OCUPO LA VOZ EN LA BANDA DE ABAJO el cuadro anterior (mi caja o la de charla),
 *  o null. Lo lee el HUD, via game.js, para apoyar los avisos de altura arriba y no debajo: el HUD
 *  se dibuja antes que la voz, asi que mira el cuadro de antes — un cuadro no se ve. */
export const techoBanda = () => techoPrev;
/** (19/12) LAS CAJAS DE VOZ que se dibujaron recien, en la grilla de diseño: el aviso de estampita no se les pone encima. */
const vozZ = [];
const anotaVoz = (x, y, w, h) => {
  const m = ctx.getTransform && ctx.getTransform(), k = ctx.canvas && ctx.canvas.width / W;
  if (m && k && m.a) vozZ.push({ x: (m.a * x + m.e) / k, y: (m.d * y + m.f) / k, w: w * m.a / k, h: h * m.d / k, t: performance.now() });
  vencidas();   // (22/12: antes se vaciaba solo en `cajasVoz`, que en un vuelo sin estampitas no lo llama nadie, y crecia sin fin)
};
const vencidas = () => { const a = performance.now() - 60; while (vozZ.length && vozZ[0].t < a) vozZ.shift(); };
export function cajasVoz() { vencidas(); return vozZ; }
function nuevoCuadroVoz() { techoPrev = techoAhora; techoAhora = null; propiaRadio = false; radioOtro = null; }
/** CON EL DIALOGO CONGELADO no se dibuja el toast (drawRadioVN), y la caja de la derecha (drawCharla) seguia mostrando
 *  la ultima linea de radio que vio: el remate del paso anterior quedaba al lado de la pausa nueva (21/11, el autor:
 *  "quedo un dialogo de la etapa anterior"). game.js llama esto en vez de drawRadioVN mientras dura la pausa. */
export const vozSinRadio = () => { nuevoCuadroVoz(); otroUlt = null; otroK = 0; };   // (y sin fundido: el reloj de la caja esta quieto)
const subeTecho = y => { techoAhora = techoAhora == null ? y : Math.min(techoAhora, y); };
const hablaYo = (yo, nombre) => !!(yo && nombre && sinTilde(nombre) === sinTilde(yo.nombre));

let propiaCab = 0;   // (22/12) en la cabina, el lugar que ocupa mi voz este cuadro en la ventana de la radio (→ pisoCabina)
/** Mi caja, al lado de mi cara. `o` = { filas, font, paso, typed (o null: todo), ease 0..1, barra }. */
function drawVozPropia(yo, o) {
  // (19/11: la cara bajo a la fila de los relojes) LA CAJA SALE PARA ARRIBA, DE ATRAS DE LA CARA: a su derecha ahora
  // estan los relojes, y la voz no puede taparlos
  // (16/12, el autor via DEMO: en el relevo tapaba el rotulo del avion): sale de arriba de la placa del avion (`techo`)
  const techo = yo.techo != null ? yo.techo : yo.y;
  // (22/12, el autor: "los indicadores esten DENTRO del avion") en la cabina va en la ventana de la radio, al alto del texto
  const cab = enCabina(), h = cab ? o.filas.length * o.paso + 8 : yo.alto || yo.lado, x0 = yo.x, y = techo - VOZ.aire - h;
  ctx.font = o.font;
  let anchoTxt = 20;
  for (const f of o.filas) anchoTxt = Math.max(anchoTxt, medirTxt(f));
  // (en cabina la cara esta contra el borde DERECHO: la caja crece para la izquierda, alineada a su canto)
  const der = x0 > W / 2, lado = yo.lado || h;
  const w = Math.min(der ? x0 + lado - VOZ.margen : W - VOZ.margen - x0, Math.ceil(anchoTxt) + PROPIA_PAD * 2);
  const e = 1 - Math.pow(1 - Math.max(0, Math.min(1, o.ease)), 3);     // entra rapido, frena al llegar
  const by = y + Math.round((1 - e) * (h + VOZ.aire));
  const bx = der ? x0 + lado - w : x0;
  if (cab) propiaCab = h * e; else subeTecho(y);
  enPanel('radio', bx, y, w, h, () => cajaVozPropia(o, { bx, by, w, h, techo }));
}
function cajaVozPropia(o, { bx, by, w, h, techo }) {
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, W, techo); ctx.clip();   // sale DE ATRAS de la cara (y de su placa)
  if (LOOK.una) { marcoPixel(bx, by, w, h, { fondo: '#070b0f', fondoA: 0.94, borde: P.acento, bordeA: 0.8, luz: '#1c262e' }); anotaVoz(bx, by, w, h); }
  else {
    ctx.globalAlpha = 0.94; ctx.fillStyle = '#070b0f'; ctx.fillRect(bx, by, w, h); anotaVoz(bx, by, w, h);
    ctx.globalAlpha = 0.75; ctx.strokeStyle = P.acento; ctx.strokeRect(bx + 0.5, by + 0.5, w - 1, h - 1);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left'; ctx.fillStyle = P.ink;
  const n = o.filas.length, ty0 = by + Math.round((h - n * o.paso) / 2) + o.paso - 1;
  let left = o.typed == null ? Infinity : o.typed;
  for (let i = 0; i < n && left > 0; i++) {
    txtGlifos(o.filas[i].slice(0, left), bx + PROPIA_PAD, ty0 + i * o.paso);
    left -= o.filas[i].length + 1;                    // +1: el espacio que se comio el wrap
  }
  if (o.barra > 0) px(bx + 1, by + h - 2, (w - 2) * o.barra, 1, P.acento);
  ctx.restore();
}

/** LAS TECLAS DE UNA LECCION (M1_CAMBIOS 8): una fila de plaquitas centradas, «ROTULO  tecla», que
 *  cuelga de la caja de dialogo de la pausa. `items` = [{ rot, tecla }], ya traducidos y en la
 *  version del aparato que se esta usando — esto solo dibuja. `y` es el techo de la fila. */
const MARGEN_TECLAS = 4;
export function teclasLeccion(items, y, t = 0, hasta = null) {
  const pie = !!(hasta && hasta.w);   // (23/12) el pie del dialogo
  const ALTO = pie ? 17 : 11, PAD = pie ? 5 : 4, GAP = pie ? 0 : 6, SEP = 4, GH = pie ? 10 : 8;
  // (21/11, el autor: "no uses la palabra STICK: mostra una perilla, o en teclado dibuja una tecla") — si el item
  // trae `glifos` (render/glifos.js), la tecla va dibujada en vez de escrita
  const medir = it => {
    if (it.mas) return { a: 0, b: 0, w: 5 };   // (1/12) el '+' entre dos mandos que van juntos
    ctx.font = '5px monospace'; const a = ctx.measureText(it.rot).width;
    ctx.font = 'bold 6px monospace'; const b = it.glifos ? glifos.medir(it.glifos, GH) : ctx.measureText(it.tecla).width;
    return { a, b, w: Math.ceil(PAD + a + SEP + b + PAD) };
  };
  const ms = items.map(medir);
  const total = ms.reduce((t, m) => t + m.w, 0) + GAP * (items.length - 1);
  // `hasta` (13/12): { x, y } — alineadas a la derecha contra esa x, a esa altura: al costado de la caja fija del
  // tutorial (VOZ_DER), asi no bajan a la franja de las laminas. Si no entran al costado, van debajo como siempre
  // (16/12, el autor via DEMO: "las tarjetas tienen que ir centradas debajo del dialogo"): con `hasta.cx`, centradas bajo la caja
  // fija, a la altura `hasta.y` (sin salirse de la pantalla); es el mismo lugar donde despues va la consigna en vuelo
  const bajo = hasta && hasta.cx != null;
  const alCostado = !bajo && hasta && hasta.x - total >= MARGEN_TECLAS;
  if (alCostado || bajo) y = hasta.y;
  let x = bajo ? Math.round(Math.max(MARGEN_TECLAS, Math.min(W - MARGEN_TECLAS - total, hasta.cx - total / 2)))
    : alCostado ? Math.round(hasta.x - total) : Math.round(W / 2 - total / 2);
  if (bajo) { slotDer.abajo = Math.max(slotDer.abajo, y + ALTO); slotDer.t = performance.now(); }   // (lo que se apile despues va debajo)
  ctx.save();
  ctx.textAlign = 'left';
  // EL PIE DEL DIALOGO (23/12, el autor: "el cartel de disparar cañon y esquivar quedo como medio alejado de la UI"): una sola
  // tira pegada abajo de la caja, con su mismo marco y su ancho; cada mando en su parte, separadas por una linea
  if (pie) {
    const pw = Math.max(hasta.w, total + 4), px0 = Math.max(MARGEN_TECLAS, hasta.x + hasta.w - pw);
    marcoVoz(px0, y, pw, ALTO); anotaVoz(px0, y, pw, ALTO);
    x = px0 + (pw - total) / 2;
    ctx.textBaseline = 'middle';
    items.forEach((it, i) => {
      const m = ms[i], my = y + ALTO / 2;
      if (it.mas) { ctx.font = '7px monospace'; ctx.fillStyle = P.acento; ctx.textAlign = 'center'; ctx.fillText('+', x + m.w / 2, my); ctx.textAlign = 'left'; x += m.w; return; }
      if (i && !items[i - 1].mas) { ctx.fillStyle = UI.chapa; ctx.fillRect(x - 0.25, y + 5, 0.5, ALTO - 10); }
      ctx.font = '5px monospace'; ctx.fillStyle = P.ink; ctx.fillText(it.rot, x + PAD, my + 0.3);
      if (it.glifos) glifos.dibujar(it.glifos, x + PAD + m.a + SEP, y + (ALTO - GH) / 2, GH, t);
      else { ctx.font = '6px monospace'; ctx.fillStyle = P.acento; ctx.fillText(it.tecla, x + PAD + m.a + SEP, my + 0.3); }
      x += m.w;
    });
    ctx.restore();
    return;
  }
  items.forEach((it, i) => {
    const m = ms[i];
    if (it.mas) { ctx.font = 'bold 8px monospace'; ctx.fillStyle = P.ink; ctx.textAlign = 'center'; ctx.fillText('+', x + m.w / 2, y + 8); ctx.textAlign = 'left'; x += m.w + GAP; return; }
    ctx.globalAlpha = 0.94; ctx.fillStyle = '#070b0f'; ctx.fillRect(x, y, m.w, ALTO); anotaVoz(x, y, m.w, ALTO);
    ctx.globalAlpha = 1; ctx.strokeStyle = P.acento; ctx.strokeRect(x + 0.5, y + 0.5, m.w - 1, ALTO - 1);
    ctx.font = '5px monospace'; ctx.fillStyle = P.dim; ctx.fillText(it.rot, x + PAD, y + 7);
    if (it.glifos) glifos.dibujar(it.glifos, x + PAD + m.a + SEP, y + (ALTO - GH) / 2, GH, t);
    else { ctx.font = 'bold 6px monospace'; ctx.fillStyle = P.ink; ctx.fillText(it.tecla, x + PAD + m.a + SEP, y + 8); }
    x += m.w + GAP;
  });
  ctx.restore();
}

export function drawRadioVN() {
  nuevoCuadroVoz();
  if (!visible()) return;
  const yo = pilotoCaja();
  // ¿HABLA MI AVION? Entonces la linea sale de mi cara (ver drawVozPropia).
  if (hablaYo(yo, radio.personaje)) {
    drawVozPropia(yo, { filas: radioBloque(), font: '5px monospace', paso: VOZ.fila,
      ease: radio.ease, barra: restante() });
    propiaRadio = true;
    return;
  }
  // LA DEL OTRO VA A LA CAJA DE LA DERECHA, la misma de la charla (12/9). Colgaba de la cinta arriba
  // al centro, y ahi el jugador no la encontraba: el eje izquierda/derecha es el que dice QUIEN
  // habla, y el canal —radio o charla— no cambia eso. La dibuja `drawCharla`, que corre despues y es
  // la dueña de esa caja; aca solo se la deja anotada para este cuadro. (El modo PANEL no cambia:
  // sigue colgando de la cinta, porque es un registro de lo dicho y no una voz que pasa.)
  radioOtro = { personaje: radio.personaje, cara: radio.cara, wrap: radioBloque(),
    typed: null, barra: restante() };
}

/** LA CHARLA EN VUELO (SPEC_CHARLAS_VUELO): la caja que le faltaba. HOY ES LA DE LA DERECHA — ver
 *  dibujarOtro, mas abajo; este comentario queda por lo que explica de por que existe.
 *
 *  POR QUE NO ALCANZABA `drawStory`. Aquella es la tarjeta de HISTORIA y arranca con un
 *  `fillRect(0,0,W,H)`: tapa el mundo entero, que es correcto en 'story' y absurdo volando. El
 *  resultado de no tener una propia fue un bug de manual — la charla corria su maquina, congelaba
 *  el odometro hasta 25 s y NO DIBUJABA NADA. El jugador veia el avion volando sin avanzar.
 *
 *  ES HERMANA DEL TOAST DE RADIO a proposito: mismo busto, mismo borde. Las dos son "alguien esta
 *  hablando mientras volas" y tienen que leerse como la misma familia — lo que las separa es que la
 *  charla es una CONVERSACION (se tipea, dura, ocupa hasta tres renglones) y la radio es un aviso.
 *
 *  YA NO COMPARTEN BANDA (playtest 10/9). La radio subio a colgar de la cinta del objetivo con su
 *  mismo ancho; la charla NO PUDO ir con ella: sus renglones son de `WRAP_BODY` = 68 caracteres, y
 *  en el ancho de la cinta (~145 px) eso son seis renglones colgando sobre el horizonte. Se quedo
 *  abajo, sola, en el piso que era del toast. Si algun dia sube, sube RE-PARTIDA, no achicada. */
const CHV_CARA = 26;   // el retrato del otro: el mismo cuadrado que mi cara

// LA VOZ DEL OTRO, ESPEJO DE LA MIA (playtest 11/9 a la noche). Mi linea sale de mi cara, abajo a
// la izquierda; la del otro ENTRA DESDE LA DERECHA a la misma altura, con su retrato contra el borde
// y el texto a su izquierda — y al terminar SE VUELVE A IR por donde vino. El canal tiene entrada y
// salida, como la placa del radar y como las balizas: mientras no habla nadie, la pantalla queda
// limpia, y de un vistazo se sabe quien transmite (izquierda, yo) y quien habla (derecha, el otro).
//
// La caja de 262x38 centrada en la banda de abajo se fue con esto: era la unica cosa del vuelo que
// se paraba en el medio de la pantalla.
const OTRO_PAD = 4, OTRO_FILA = 6, OTRO_ENTRA = 0.34;
const OTRO_CARA_K = 0.45;   // el primer tramo de la entrada es del retrato; el resto, del texto
let otroK = 0, otroT = -1, otroUlt = null, otroArriba = false;

// EN CABINA, COMO UN SUBTITULO (21/11, el autor: "que es esto, horrible. Cambiemos la forma en la que se muestran
// mensajes, chats, y demas en la cabina"): la caja de la derecha entraba encima de los relojes del tablero y se cortaba
// contra el borde. Adentro del avion la voz del otro va ABAJO AL CENTRO, una sola caja con la cara adentro, que sube
// desde el borde y se vuelve a bajar; los carteles se apilan arriba de ella (hud.js `pisoCabina`).
const CAB_CARA = 22, CAB_PAD = 4, CAB_FILA = 6;
function dibujarOtroCabina(v, k) {
  const e = 1 - Math.pow(1 - k, 3);
  ctx.font = '5px monospace';
  let ancho = 60;
  for (const f of v.wrap) ancho = Math.max(ancho, medirTxt(f));
  ctx.font = 'bold 5px monospace';
  ancho = Math.max(ancho, ctx.measureText(v.personaje || '').width);
  const tw = Math.min(Math.round(W * 0.6), Math.ceil(ancho) + CAB_PAD * 2);
  const alto = Math.max(CAB_CARA + 4, 10 + v.wrap.length * CAB_FILA + 2), total = 2 + CAB_CARA + tw;
  const x = Math.round(W / 2 - total / 2), y = Math.round(H - 3 - alto + (1 - e) * (alto + 4));
  pisoCabina.alto = (alto * DLG_K + 2) * e;
  // (22/12, el autor: "los indicadores esten DENTRO del avion") en la ventana de la radio del tablero
  enPanel('radio', x, y, total, alto, () => cajaOtroCabina(v, k, e, { x, y, total, alto, tw }));
}
function cajaOtroCabina(v, k, e, { x, y, total, alto, tw }) {
  ctx.save();
  ctx.globalAlpha = VOZ_MARCO.fondoA * e; ctx.fillStyle = VOZ_MARCO.fondo; ctx.fillRect(x, y, total, alto); anotaVoz(x, y, total, alto);
  ctx.globalAlpha = e; ctx.strokeStyle = VOZ_MARCO.borde; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, total - 1, alto - 1);
  const cy = y + Math.round((alto - CAB_CARA) / 2);
  const xc = x + total - 2 - CAB_CARA;
  ctx.fillStyle = '#0d1319'; ctx.fillRect(xc, cy, CAB_CARA, CAB_CARA);
  const im = v.cara ? portraitImg(v.cara) : null;
  if (im) ctx.drawImage(im, xc, cy, CAB_CARA, CAB_CARA);
  ctx.globalAlpha = 0.7 * e; ctx.strokeStyle = P.acento; ctx.strokeRect(xc + 0.5, cy + 0.5, CAB_CARA - 1, CAB_CARA - 1);
  ctx.globalAlpha = e;
  const tx = x + CAB_PAD;
  ctx.textAlign = 'left';
  if (v.personaje) { ctx.font = 'bold 5px monospace'; ctx.fillStyle = P.acento; ctx.fillText(v.personaje, tx, y + 7); }
  ctx.font = '5px monospace'; ctx.fillStyle = P.ink;
  let left = v.typed == null ? Infinity : v.typed;
  for (let i = 0; i < v.wrap.length && left > 0; i++) {
    txtGlifos(v.wrap[i].slice(0, left), tx, y + 13 + i * CAB_FILA);
    left -= v.wrap[i].length + 1;
  }
  if (v.barra > 0) px(x + 1, y + alto - 2, (total - 2) * v.barra, 1, P.acento);
  ctx.restore();
}

function dibujarOtro(v, k, yo) {
  if (enCabina()) { dibujarOtroCabina(v, k); return; }
  ctx.font = '5px monospace';
  // (16/12, el autor via DEMO: "demasiados renglones") EL TEXTO LARGO ENSANCHA LA CAJA, hasta media pantalla (contando el
  // retrato y la escala de los dialogos): se re-parte a lo justo para dos renglones. Solo se dibuja distinto — el motor
  // sigue contando con su wrap — y no toca los renglones en blanco (los saltos de linea a proposito)
  if (v.wrap.length > 2 && !v.wrap.some(f => f === '')) {
    const cw = ctx.measureText('0').width, todo = v.wrap.join(' ');
    const colsMax = Math.floor((W / 2 / DLG_K - CHV_CARA - VOZ.aire - OTRO_PAD * 2) / cw);
    let cols = Math.max(...v.wrap.map(f => f.length)), ws = v.wrap;
    while (ws.length > 2 && cols < colsMax) { cols = Math.min(colsMax, cols + 2); ws = wrapChars(todo, cols); }
    v = { ...v, wrap: ws };
  }
  let ancho = 40;
  for (const f of v.wrap) ancho = Math.max(ancho, medirTxt(f));
  ctx.font = 'bold 5px monospace';
  ancho = Math.max(ancho, ctx.measureText(v.personaje || '').width);
  // (25/11) con tres renglones la caja crece por abajo lo que haga falta; con uno o dos queda del alto del retrato
  const alto = Math.max(CHV_CARA, 13.5 + (v.wrap.length - 1) * OTRO_FILA + 5), tw = Math.min(W - 2 * VOZ.margen - CHV_CARA - VOZ.aire, Math.ceil(ancho) + OTRO_PAD * 2);
  // EN DOS TIEMPOS (pedido del autor, 12/9): PRIMERO ENTRA EL RETRATO desde el borde, y recien
  // cuando esta puesto SALE EL TEXTO de atras de el, hacia la izquierda. Al irse pasa al reves: el
  // texto se guarda detras del retrato y despues el retrato se va. Es el gesto de alguien que
  // aparece y despues habla — y de paso el ojo llega a la cara antes que a la letra.
  const suave = v2 => 1 - Math.pow(1 - v2, 3);
  const eCara = suave(Math.min(1, k / OTRO_CARA_K));
  const eTxt = suave(Math.max(0, (k - OTRO_CARA_K) / (1 - OTRO_CARA_K)));
  const caraX = Math.round(W - VOZ.margen - CHV_CARA + (1 - eCara) * (CHV_CARA + VOZ.margen));
  const bx = Math.round(caraX - VOZ.aire - tw + (1 - eTxt) * tw);
  // a la altura de mi cara; y si mi voz de radio esta en esa banda, esta sube arriba de la mia
  // (19/11, el autor: "los dialogos arriba de la UI"): la cara bajo a la fila, asi que la caja ya no va a su altura
  // sino ARRIBA del tablero, como la mia
  // (16/12, el autor via DEMO: la caja tapaba el rotulo SECUNDARIA del estante): se apoya arriba de el (HUD_TECHO_DER)
  const base = Math.min(yo ? yo.y : Infinity, HUD_TECHO_DER) - VOZ.aire - alto;
  // (13/12) en el TUTORIAL, fija arriba a la derecha: el mismo lugar que la caja de la pausa (VOZ_DER)
  const y = otroArriba ? VOZ_DER.Y : propiaRadio && yo ? base - 2 - alto : base;
  if (!otroArriba) subeTecho(y);   // (arriba no le quita lugar a los carteles de abajo)
  // (16/12) A LA ESCALA DE LOS DIALOGOS (DLG_K), desde la esquina de la derecha donde se apoya (arriba en el tutorial, abajo si no)
  const ax = W - VOZ.margen, ay = otroArriba ? y : y + alto, wTot = CHV_CARA + VOZ.aire + tw;
  if (otroArriba) { slotDer.abajo = y + alto * DLG_K; slotDer.t = performance.now(); slotDer.cx = ax - wTot * DLG_K / 2; slotDer.w = wTot * DLG_K; }   // (cx: el centro de caja + cara ya puestas — la consigna del tutorial se centra ahi)   // (y los carteles van debajo de ella)
  escalaDesde(ax, ay);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, y - 1, caraX - VOZ.aire, alto + 2); ctx.clip();   // sale DE ATRAS del retrato
  if (LOOK.una) { marcoPixel(bx, y, tw, alto, VOZ_MARCO); anotaVoz(bx, y, tw, alto); }
  else {
    ctx.globalAlpha = VOZ_MARCO.fondoA; ctx.fillStyle = VOZ_MARCO.fondo; ctx.fillRect(bx, y, tw, alto); anotaVoz(bx, y, tw, alto);
    ctx.globalAlpha = 1; ctx.strokeStyle = VOZ_MARCO.borde; ctx.strokeRect(bx + 0.5, y + 0.5, tw - 1, alto - 1);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  if (v.personaje) {
    ctx.font = 'bold 5px monospace'; ctx.fillStyle = P.acento;
    ctx.fillText(v.personaje, bx + OTRO_PAD, y + 7.5);
  }
  // EL TIPEO ES DEL MOTOR: `typed` cuenta sobre el texto ENTERO y se va gastando renglon por renglon
  ctx.font = '5px monospace'; ctx.fillStyle = P.ink;
  let left = v.typed == null ? Infinity : v.typed;      // la radio no se tipea: llega entera
  for (let i = 0; i < v.wrap.length && left > 0; i++) {
    txtGlifos(v.wrap[i].slice(0, left), bx + OTRO_PAD, y + 13.5 + i * OTRO_FILA);
    left -= v.wrap[i].length + 1;                       // +1: el espacio que se comio el wrap
  }
  // la barrita de tiempo de la radio, al ras del borde de abajo: es la unica forma honesta de decir
  // "esto se va a ir" sin pedirle al jugador que mire un reloj. La charla no la lleva: dura lo que
  // dura la conversacion.
  if (v.barra > 0) px(bx + 1, y + alto - 2, (tw - 2) * v.barra, 1, P.acento);
  ctx.restore();
  // EL RETRATO, contra el borde: es de donde viene la voz, igual que mi cara del otro lado
  const px0 = caraX;
  ctx.fillStyle = '#0d1319'; ctx.fillRect(px0, y, CHV_CARA, CHV_CARA); anotaVoz(px0, y, CHV_CARA, CHV_CARA);
  const im = v.cara ? portraitImg(v.cara) : null;
  if (im) ctx.drawImage(im, px0, y, CHV_CARA, CHV_CARA);
  else {                                                // la misma silueta de respaldo que el toast
    const u = CHV_CARA / 36;
    ctx.fillStyle = '#22303b';
    ctx.fillRect(px0 + 13 * u, y + 6 * u, 10 * u, 11 * u);
    ctx.fillRect(px0 + 6 * u, y + 20 * u, 24 * u, 16 * u);
  }
  if (LOOK.una) marcoPixel(px0, y, CHV_CARA, CHV_CARA, { borde: P.acento, bordeA: 0.8 });
  else { ctx.globalAlpha = 0.7; ctx.strokeStyle = P.acento; ctx.strokeRect(px0 + 0.5, y + 0.5, CHV_CARA - 1, CHV_CARA - 1); }
  ctx.globalAlpha = 1;
  ctx.restore();   // (la escala de los dialogos)
}

/** La charla en vuelo. Se la llama SIEMPRE (con `dlg` en null cuando no hay ninguna): la caja del
 *  otro tiene que poder irse sola, y para eso hay que seguir dibujandola un ratito despues. */
export function drawCharla(w) {
  const d = w && w.dlg;
  otroArriba = !!(w && w.arriba);
  const sc = d && d.seq ? d.seq[d.si] : null;
  const ln = sc && sc.lineas ? sc.lineas[d.li] : null;
  const yo = pilotoCaja();
  // SI LA LINEA ES MIA, sale de mi cara como mi radio (ver drawVozPropia), tipeandose igual
  const mia = !!ln && hablaYo(yo, ln.personaje);
  if (mia) drawVozPropia(yo, { filas: d.wrap.slice(0, 3), font: '6px monospace', paso: 7, typed: d.typed,
    ease: Math.max(0, Math.min(1, d.sceneT / 0.3)) });
  // LA CAJA DE LA DERECHA muestra la charla si hay una, y si no la linea de radio del otro. Manda la
  // charla: es una conversacion, y la radio es un aviso que pasa.
  const v = ln && !mia
    ? { personaje: ln.personaje, cara: ln.cara, wrap: d.wrap.slice(0, 3), typed: d.typed, barra: null }
    : radioOtro;
  const activa = !!v;
  if (activa) otroUlt = v;
  // EL RELOJ LO TRAE EL SNAPSHOT (`w.t`) y ya no se lee `run.t` de aca: con la charla en vuelo
  // congelando el mundo, `run.t` no corre mientras se habla y la caja se quedaria en ease 0 —
  // invisible, justo cuando es lo unico que hay en pantalla. game.js manda `run.t` EXTENDIDO con
  // el reloj de pared de la congelada.
  const ahora = w && typeof w.t === 'number' ? w.t : run.t;
  const dt = otroT < 0 || ahora < otroT ? 0 : Math.min(0.1, ahora - otroT);
  otroT = ahora;
  otroK = activa ? Math.min(1, otroK + dt / OTRO_ENTRA) : Math.max(0, otroK - dt / OTRO_ENTRA);
  pisoCabina.alto = propiaCab; propiaCab = 0;
  if (otroK <= 0) { otroUlt = null; return; }
  if (otroUlt) dibujarOtro(otroUlt, otroK, yo);
}

// ---------- EL PANEL: la radio de la escuadrilla ----------
//
// La otra presentacion del MISMO dato (perilla en OPCIONES). Donde el toast muestra UNA linea que
// pasa, el panel muestra LAS ULTIMAS CUATRO — la radio como la escucha un piloto: lo que se dijo
// hace diez segundos todavia esta ahi.
//
// Cuelga del MISMO lugar que el toast y con el mismo ancho (`vozCaja`): cambiar de forma en
// OPCIONES no puede mudar la radio de lugar. Crece HACIA ABAJO desde la cinta, con la linea NUEVA
// siempre en el renglon de arriba y las viejas corriendose debajo — leer siempre en el mismo
// renglon es la mitad de por que un chat se puede seguir de reojo. (Abajo crecia hacia arriba desde
// el piso; es la misma regla puesta del otro lado.)
const PANEL_FILA = 7, PANEL_VIDA = 14;                    // segundos que una linea queda legible

export function drawRadioPanel() {
  nuevoCuadroVoz();
  if (!log.length) return;
  const { x: bx, y: y0, w: bw } = vozCaja();
  ctx.textAlign = 'left'; ctx.font = '5px monospace';
  // cuantos caracteres entran, MEDIDO: el ancho ya no es un numero fijo, es el de la cinta
  const cols = Math.max(12, Math.floor((bw - 8) / ctx.measureText('0').width));
  let y = y0;
  // de la mas NUEVA a la mas vieja, bajando
  for (let i = log.length - 1; i >= 0; i--) {
    const e = log[i];
    const vida = 1 - Math.min(1, e.t / PANEL_VIDA);
    if (vida <= 0) continue;
    // la nueva a pleno; las viejas se apagan por edad Y por posicion — las dos cosas dicen "esto
    // ya paso" y juntas se leen sin tener que pensarlo
    const a = vida * (i === log.length - 1 ? 1 : 0.55);
    const linea = (e.personaje ? e.personaje + ': ' : '') + e.txt;
    const txt = linea.length > cols ? linea.slice(0, cols - 1) + '…' : linea;
    // el fondo va MAS opaco que el texto (0.9 contra `a`): una fila vieja al 55% de alfa con fondo
    // al 55% no se leia — lo que se apaga con la edad es la TINTA, no la plaquita que la sostiene
    ctx.globalAlpha = Math.min(0.9, a + 0.35); px(bx, y, bw, PANEL_FILA - 1, '#070b0f');
    ctx.globalAlpha = a;
    // el NOMBRE en acento y lo dicho en tinta normal: en un chat, quien habla se busca primero
    const nom = e.personaje ? e.personaje + ': ' : '';
    ctx.fillStyle = P.acento; ctx.fillText(nom, bx + 4, y + 5);
    ctx.fillStyle = P.ink;
    txtGlifos(txt.slice(nom.length), bx + 4 + ctx.measureText(nom).width, y + 5);
    y += PANEL_FILA;
  }
  ctx.globalAlpha = 1;
}

/** DONDE ESTA LA VOZ, para que una prueba pueda afirmar la regla sin mirar capturas (el toast
 *  aparece y se va): cuelga de la cinta a un aire (`y1` = `cinta.y2` + aire) y tiene su ancho.
 *  `charla` es el piso de la banda de abajo, que ahora es solo de la charla. */
export const toastBanda = () => {
  const v = vozCaja();
  return { x: v.x, w: v.w, y1: v.y, y2: v.y + TOAST_H, cinta: cintaCaja(), vozMin: vozMin(),
    // el cuadro del piloto con la cara que muestra AHORA: el gesto se afirma con un dato, no a ojo
    piloto: pilotoCaja(),
    charla: { k: +otroK.toFixed(2), cara: CHV_CARA }, hudTinta: HUD_TINTA };
};

function drawVNBox(w, d, ln, last, narra) {
  const k = Math.min(1, d.sceneT / 0.35), ease = 1 - Math.pow(1 - k, 3);   // entrada: sube
  const caja = cajaVN({ personaje: ln.personaje, cara: ln.cara, accion: ln.accion, wrap: d.wrap,
           typed: d.typed, accTyped: d.accTyped, ease, cursor: !d.done, barra: null, parpadeo: d.seqT,
           // la narracion se lee como acotacion y no como voz por el TINTE apagado —y por no traer
           // nombre ni busto—, no por la alineacion: va a la izquierda como el dialogo (29/8)
           papel: 'maquina', tinta: narra ? UI.tintaBaja : null, pie: true });   // (22/12, el autor: "vamos como convirtiendo el juego a la parte historica")
  promptAvanzar(w, d, last, caja, { color: UI.tinta, lado: 7, fuente: maquina(5.5), pareja: true });
}

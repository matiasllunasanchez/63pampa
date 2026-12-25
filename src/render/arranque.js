// EL ARRANQUE (pedido del autor, 3/10/2026; el gabinete alrededor es de render/fichin.js). Al abrir el programa:
//
//   1. NEGRO, y se FUNDE el gabinete con el tubo apagado.
//      Ya desde aca suena el BOOTING de la PC (autor, 16/10): fuerte bajo el BIOS, bajito desde INSERTE
//      FICHA, y se va con la portada.
//   2. El tubo SE PRENDE como un televisor (la animacion es de styles.css, el sonido de audio.js).
//   3. Texto de BIOS, "como cuando arrancaba una PC vieja", tipeandose.
//   4. La pantalla vacia, y INSERTE FICHA bien grande en el medio, SOLO. Despues suena el insert coin
//      (el mp3, `alCargado`), y cuando termina el cartel CAMBIA por PRESIONE CUALQUIER TECLA PARA
//      CONTINUAR, en el mismo lugar (autor, 4/10: primero el cartel, despues el sonido).
//   6. La tecla ES la ficha (autor, 3/10: "que el sonido de ficha suene cuando presiono enter"):
//      suena la moneda y EN ESE INSTANTE empieza el acercamiento, uno solo, del gabinete a la pantalla completa (22/12). En el camino
//      las letras se funden a la portada, con su musica. Hasta que termina, las teclas no hacen nada.
//
// Es DOM y un canvas propio (#bios, encima del juego y adentro de su caja), no el canvas del juego:
// el juego ya corre debajo desde el primer cuadro y esto solo decide que se ve. El #bios se dibuja en
// la grilla de diseño (320x180) pero a RES veces su tamaño (autor, 4/10: "la resolucion de las letras
// es muy baja"): las cuentas siguen en 320x180 y las letras salen nitidas. El estado vive en clases del <body> que ya vienen puestas desde el HTML,
// asi el primer pintado ya es negro:
//   arranque-negro    el telon negro (#arranque) tapa todo
//   arranque-apagado  el tubo esta apagado: no se ve nada adentro del gabinete
//   arranque-bios     el #bios tapa al juego
//
// SOLO EN EL JUEGO DE VERDAD. La pantalla espera una tecla y se queda con todas mientras corre, asi
// que trabaria a cualquier prueba que apriete teclas apenas carga (tools/smoke.js y los fixtures).
// El preload de Electron marca `RASANTE_APP`, y las pruebas abren el juego sin preload. En el
// navegador se puede forzar con `?intro`. Sin ninguno de los dos, termina en el acto.
//
// NO SE SALTEA (autor, 4/10: "no se puede adelantar, hay que esperar; recien se toma cualquier tecla
// cuando la pantalla diga presionar cualquier tecla"): antes una tecla adelantaba hasta el aviso; ahora
// solo cuenta EN el aviso, y ahi es la ficha. Las teclas, los clics y los botones del mando no llegan
// al juego mientras esto corre.
import { cv, fuenteCruda } from './ctx.js';
import { montarFichin, ensayarFichin, acercarFichin, quitarFichin } from './fichin.js';
import { SFX_DEF } from '../data/sfx.js';
import { PLANES } from '../data/planes.js';
import { T, getLang, setLang, applyChrome } from '../core/i18n.js';
/** Cuantos ARCHIVOS de sonido distintos tiene el catalogo (lo que dice el BIOS que cargo). */
const N_SONIDOS = new Set(Object.values(SFX_DEF).flatMap(d => d.f || [])).size;

/** Los tiempos, en segundos. FUNDE es el de styles.css (#arranque): si se cambia uno, el otro. */
export const ARRANQUE = {
  NEGRO: 0.4, FUNDE: 1.4, ESPERA: 0.45,   // telon, fundido del gabinete, tubo apagado a la vista
  PRENDE: 0.8,                            // la animacion del tubo
  BIOS_DESDE: 0.5,                        // desde que prende el tubo hasta la primera letra
  LINEA: 0.2, MEMORIA: 0.7, CARGA: 0.9,   // cada renglon, el conteo de memoria, los puntos de CARGANDO
  VACIO: 0.7,                             // el BIOS se borra y queda negro antes del cartel
  SUENA: 0.45,                            // INSERTE FICHA solo, hasta que suena el insert coin
  FICHA: 0.45 + 1.25,                     // …y lo que dura el sonido (1,23 s): ahi cambia al aviso
  CREDITO: 0.35,                          // de la ficha a que las letras se empiecen a fundir a la portada
  ZOOM: 1.2,                              // (mas que CREDITO + APAGA) el acercamiento, del gabinete a la pantalla completa: arranca CON la ficha
  APAGA: 0.3,                             // el fundido del #bios al continuar (styles.css)
};

// EL BIOS. Ficticio y de la casa: "TALLER DEL TURCO" es el mecanico de la escuadrilla (M1). Cada
// renglon dice que es: `cab` cabecera, `ok` chequeo con OK al final, `mem` el conteo de memoria,
// `carga` CARGANDO con puntos, `''` un renglon en blanco.
// (16/10, el autor: "RASANTE BIOS sacamos, pongamos solo BIOS o algo de la epoca; abajo una maquina
// configurada por el Pichon, y algun detalle de MATYMUN"; "voces no tiene, sonidos cargados; modelos algo
// mas"; y "TODO con su traduccion en ingles"): una BIOS de las de antes, sin marca, la maquina armada por el
// Pichon y el numero de serie con la firma. Los textos son CLAVES de data/strings.js; las cuentas son de
// verdad — los archivos de sonido del catalogo (data/sfx.js) y los aviones del roster (data/planes.js).
const BIOS = [
  ['bios_rom', 'cab'],
  ['bios_maq', 'cab'],
  ['', ''],
  ['bios_cpu', 'ok'],
  ['bios_mem', 'mem'],
  ['bios_video', 'ok'],
  ['bios_sonido', 'ok'],
  ['bios_modelos', 'ok'],
  ['bios_monedero', 'ok'],
  ['bios_config', 'ok'],
  ['bios_mandos', 'ok'],
  ['', ''],   // (16/10, el autor: "dale espacios") la firma, separada de los chequeos
  ['bios_ns', 'cab'],
  ['bios_ig', 'cab'],   // (16/10, el autor: la cuenta del juego)
  ['', ''],
  // EL PILOTO, JUSTO ANTES DE CARGANDO RASANTE (30/11, el autor: "en la pantalla de carga con BIOS va tu apodo cargado previamente… antes de CARGANDO
  // RASANTE, con otro color, mismo estilo de letras, que llame un poco mas la atencion"): el apodo de la pantalla negra de antes del
  // fichin (pedirNombre), en el naranja de la ficha y con un brillo que late
  ['bios_jugador', 'apodo'],   // ("JUGADOR: APODO")
  ['bios_carga', 'carga'],
];
/** El texto de un renglon del BIOS, en el idioma activo (con las cuentas puestas). */
const biosTxt = k => (k === 'bios_jugador' ? T(k) + ': ' + nombreGuardado()
  : k === 'bios_rom' ? T(k, { v: VERSION_JUEGO && 'v' + VERSION_JUEGO }).trim()   // (24/12, el autor: "al lado diga v y la version del juego")
  : k ? T(k, { n: k === 'bios_sonido' ? N_SONIDOS : PLANES.length }) : '');
// LA CALIDAD DE CADA PANTALLA (veces la grilla de 320x180; todas pedidas por el autor el 4/10). RES: el BIOS,
// a 1x — la grilla del juego, tosco a proposito ("bajale la calidad a la primera pantalla", "menos
// calidad"). RES_FICHA y RES_AVISO: los dos carteles — subieron a 8 ("un poquito menos borroso") y
// despues bajaron ("a INSERTE FICHA bajarle un poco mas de calidad, y a presione cualquier tecla un
// poco tambien"). A pantalla completa el tubo estira el canvas, asi que menos es mas tosco.
const BW = 320, BH = 180, RES = 1, RES_FICHA = 4, RES_AVISO = 4;   // (21/12: la ficha a 4, para que la VGA caiga en pixel entero)
// LA LETRA DEL BIOS (21/12, el autor: "usemos esta para letra de BIOS"): Flexi IBM VGA True (VileR, CC BY-SA 4.0), la de la placa
// VGA de verdad. A 8 de la grilla (= 32 px del canvas a RES_BIOS 4) cada pixel de la letra es 2 px de alto: entero, sin borroneo
// vertical. Lo horizontal no puede ser entero: la version True ya viene corregida a 4:3 (el pixel de la VGA era 3/4 de ancho).
const RES_BIOS = 4, BIOS_PX = 8;
// …y los carteles (21/12, el autor: "y para inserte ficha y credito tambien y presione tecla"): a RES 4 cada cuerpo es N/4 pixeles
// de la VGA: 28 → 7 por pixel, 16 → 4, 8 → 2. Si no cargo la VGA, la maquinita de antes (Gomarice) con su cuerpo de antes.
const cartel = (vga, gom) => { const f = fuenteCruda('FlexiVGA', vga); return f.endsWith('monospace') ? fuenteCruda('Gomarice', gom) : f; };
// PIXEL DURO (21/12, el autor: "el efecto del texto de bios un poco mas pixelado ?"): la VGA no se escribe con fillText (que la
// suaviza: la version True tiene el pixel de 3/4 de ancho) sino como MAPA DE BITS: cada renglon se escribe una vez en un lienzo
// aparte a su grilla nativa (9x16 por letra: la letra estirada 4/3 de ancho, que es la VGA de pixel cuadrado), se le saca el
// suavizado (cada pixel, prendido o apagado) y se pega agrandado sin suavizar. Se lee el LIENZO APARTE, nunca el del juego.
// (Se probo tambien a media resolucion, el pixel el doble: no se leia.)
const vgaMapas = new Map();
const rgbDe = col => { const h = String(col).replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) || 0); };
function vgaMapa(txt, col) {
  const clave = txt + '|' + col;
  let m = vgaMapas.get(clave); if (m) return m;
  // se escribe a 4x (64 px) y cada pixel de la letra se prende si su CUADRADO de 4x4 esta tapado a mas de la mitad (a 16 px el
  // borde de cada columna cae entre dos pixeles y el umbral se comia trazos: la R parecia N; mirar solo el centro corria la
  // grilla una columna y el acento agudo de la Á/É salia como un borron a la izquierda, que se leia grave). Asi sale el mapa VGA
  // tal cual: la A da 10 38 6C C6.
  const w0 = Math.max(1, txt.length * 9), Z = 4, big = document.createElement('canvas'); big.width = w0 * Z; big.height = 16 * Z;
  const xb = big.getContext('2d', { willReadFrequently: true });
  xb.font = 16 * Z + 'px FlexiVGA'; xb.textBaseline = 'top'; xb.fillStyle = '#fff';
  xb.save(); xb.scale(4 / 3, 1); xb.fillText(txt, 0, 0); xb.restore();
  const src = xb.getImageData(0, 0, big.width, big.height).data;
  const c = document.createElement('canvas'); c.width = w0; c.height = 16;
  const x = c.getContext('2d', { willReadFrequently: true });
  const [r, gg, b] = rgbDe(col);
  { const im = x.createImageData(w0, 16), d = im.data;
    for (let py = 0; py < 16; py++) for (let px = 0; px < w0; px++) {
      let a = 0;
      for (let v = 0; v < Z; v++) for (let u = 0; u < Z; u++) a += src[((py * Z + v) * big.width + px * Z + u) * 4 + 3];
      const i = (py * w0 + px) * 4;
      d[i] = r; d[i + 1] = gg; d[i + 2] = b; d[i + 3] = a >= 128 * Z * Z ? 255 : 0;
    }
    x.putImageData(im, 0, 0); }
  m = c;
  vgaMapas.set(clave, m); return m;
}
/** Escribe `txt` en VGA de pixel duro, `alto` unidades de la grilla de alto (16 pixeles de letra). Devuelve el ancho. */
function vgaTexto(g, txt, x, y, alto, col, al = 'left') {
  if (!txt) return 0;
  const m = vgaMapa(txt, col), w = txt.length * 9 * alto / 16;
  const x0 = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x;
  const liso = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
  g.drawImage(m, x0, y, w, alto); g.imageSmoothingEnabled = liso;
  return w;
}
const COL = { texto: '#aab8bc', cab: '#e8eef0', ok: '#7fe07f', ficha: '#ffc441', aviso: '#e8eef0' };

let activo = false;
/** ¿Esta corriendo? Mientras si, el mando no le llega al juego (core/input.js). */
export const arranqueActivo = () => activo || cambiando;
let cambiando = false;   // (19/12) la pantalla del apodo abierta desde OPCIONES (cambiarNombre)

// EL NOMBRE DEL PILOTO (30/11, el autor: "antes de arrancar, si no pusimos nombre, pedir nombre de usuario… antes del
// fichin… input vacio en pantalla negra"). La PRIMERA vez que se abre el juego de verdad, antes de todo el arranque:
// la pantalla negra y un renglon para escribir. ENTER confirma. Con el mando: ▲ ▼ cambian la letra, ► agrega otra, ◄
// borra, A confirma (8/12: ahora con TECLADO EN PANTALLA, mas abajo). Se guarda en `rasante_nombre` y es el que va al RANKING (systems/ranking.js).
export const NOMBRE_KEY = 'rasante_nombre';
export const NOMBRE_MAX = 12;
export function nombreGuardado() { try { return (localStorage.getItem(NOMBRE_KEY) || '').trim(); } catch (e) { return ''; } }
const limpiarNombre = v => v.toUpperCase().replace(/[^A-ZÑ0-9 \-_.]/g, '').replace(/\s+/g, ' ').slice(0, NOMBRE_MAX);
// EL IDIOMA, la primera vez (8/12): una pantalla negra aparte, antes del apodo, con los dos idiomas grandes. Arranca
// marcado el del sistema. Flechas / cruceta / stick mueven, ENTER / Ⓐ / clic eligen. Se guarda en `rasante_lang`.
const IDIOMAS = [['es', 'ESPAÑOL'], ['en', 'ENGLISH']];
function idiomaElegido() { try { return !!localStorage.getItem('rasante_lang'); } catch (e) { return true; } }
function pedirIdioma(listo) {
  const caja = document.createElement('div');
  caja.id = 'idioma-piloto';
  caja.style.cssText = 'position:fixed;inset:0;z-index:60;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4vh;';
  const tit = document.createElement('div');
  tit.textContent = 'IDIOMA  ·  LANGUAGE';
  tit.style.cssText = 'font-family:Kirana,monospace;font-weight:bold;font-size:6vh;color:#e8eef0;letter-spacing:.04em;text-align:center;';
  const fila = document.createElement('div');
  fila.style.cssText = 'display:flex;gap:3vh;';
  let sel = Math.max(0, IDIOMAS.findIndex(([c]) => c === getLang())), hecho = false, padPrev = { a: true, l: true, r: true };
  const botones = IDIOMAS.map(([, nom], i) => {
    const d = document.createElement('div');
    d.textContent = nom;
    d.style.cssText = 'font-family:Gomarice,monospace;font-size:4.4vh;letter-spacing:.08em;width:30vh;height:11vh;display:flex;align-items:center;justify-content:center;border:.4vh solid #2c3438;cursor:pointer;user-select:none;';
    d.addEventListener('pointerenter', () => { sel = i; pintar(); });
    d.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); sel = i; pintar(); elegir(); });
    fila.appendChild(d);
    return d;
  });
  const pie = document.createElement('div');
  pie.style.cssText = 'font-family:Gomarice,monospace;font-size:2.4vh;color:#6f7c80;letter-spacing:.06em;';
  const pintar = () => {
    botones.forEach((d, i) => { const on = i === sel; d.style.color = on ? '#000' : '#aab8bc'; d.style.background = on ? '#ffc441' : 'transparent'; d.style.borderColor = on ? '#ffc441' : '#2c3438'; });
    pie.textContent = IDIOMAS[sel][0] === 'es' ? '◄ ►  ELEGIR     ·     ENTER / Ⓐ  CONFIRMAR' : '◄ ►  CHOOSE     ·     ENTER / Ⓐ  CONFIRM';
  };
  const mover = d => { sel = (sel + d + IDIOMAS.length) % IDIOMAS.length; pintar(); };
  const elegir = () => {
    if (hecho) return;
    hecho = true;
    setLang(IDIOMAS[sel][0]); applyChrome();
    window.removeEventListener('keydown', tecla, true);
    caja.remove();
    listo();
  };
  function tecla(e) {
    e.stopImmediatePropagation(); e.preventDefault();
    if (e.key === 'Enter' || e.key === ' ') elegir();
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') mover(-1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'Tab') mover(1);
  }
  window.addEventListener('keydown', tecla, true);
  caja.addEventListener('pointerdown', e => e.stopPropagation());
  caja.append(tit, fila, pie);
  document.body.appendChild(caja);
  pintar();
  // el mando: cruceta o stick izquierdo mueven, Ⓐ o START eligen (por flanco: el boton que se sostiene no repite)
  const pad = () => {
    if (hecho) return;
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null;
    if (p) {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes || [];
      const est = { l: b(14) || b(12) || ax[0] < -0.6, r: b(15) || b(13) || ax[0] > 0.6, a: b(0) || b(9) };
      if (est.l && !padPrev.l) mover(-1);
      if (est.r && !padPrev.r) mover(1);
      if (est.a && !padPrev.a) { padPrev = est; elegir(); return; }
      padPrev = est;
    }
    requestAnimationFrame(pad);
  };
  requestAnimationFrame(pad);
}

/** CAMBIAR EL APODO desde OPCIONES (19/12, el autor via DEMO: "que en opciones se pueda cambiar el apodo"): la misma pantalla de la primera vez,
 *  con el de ahora escrito y con salida. ESC la cierra sin tocar nada; Ⓑ tambien mientras no se haya escrito nada (o con el renglon vacio) y,
 *  si no, borra: el pie dice cual de las dos hace. `listo(cambio)` al cerrar. Las teclas y el mando no le llegan al juego. */
export function cambiarNombre(listo) {
  if (cambiando || typeof document === 'undefined') return;
  cambiando = true;
  pedirNombre(cambio => {
    if (listo) listo(cambio);
    // el juego recupera el mando recien con los botones sueltos: si no, la Ⓑ o el START que la cerro tambien le llega al menu de atras
    const suelta = () => {
      const p = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null;
      if (p && p.buttons.some(b => b && b.pressed)) requestAnimationFrame(suelta); else cambiando = false;
    };
    requestAnimationFrame(suelta);
  }, true);
}
function pedirNombre(listo, cambiar = false) {
  const caja = document.createElement('div');
  caja.id = 'nombre-piloto';
  caja.style.cssText = 'position:fixed;inset:0;z-index:60;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2.2vh;';
  const tit = document.createElement('div');
  tit.textContent = T('nombre_pide');
  const inp = document.createElement('input');
  inp.maxLength = NOMBRE_MAX; inp.spellcheck = false; inp.autocomplete = 'off';
  const pie = document.createElement('div');
  pie.textContent = T(cambiar ? 'nombre_pie_cambia' : 'nombre_pie');
  if (cambiar) inp.value = nombreGuardado();
  const f = 'Gomarice,monospace';   // (la letra de los avisos del arranque)
  tit.style.cssText = `font-family:Kirana,monospace;font-weight:bold;font-size:6vh;color:#e8eef0;letter-spacing:.04em;text-align:center;`;   // (la letra de RASANTE)
  inp.style.cssText = `font-family:${f};font-size:6vh;color:#ffffff;background:transparent;border:none;border-bottom:.4vh solid #ffc441;outline:none;text-align:center;width:24ch;letter-spacing:.12em;caret-color:#ffc441;text-transform:uppercase;`;
  pie.style.cssText = `font-family:${f};font-size:2.4vh;color:#6f7c80;letter-spacing:.06em;`;
  // EL TECLADO EN PANTALLA (8/12, revision de Steam: "The user is unable to enter Nick Name when only using a
  // controller. No virtual keyboard appears"): una grilla de letras que se maneja con la cruceta o el stick
  // izquierdo, Ⓐ escribe, Ⓑ borra, START confirma. Tambien se cliquea con el mouse. El teclado fisico escribe igual.
  const grilla = document.createElement('div');
  grilla.style.cssText = `display:grid;grid-template-columns:repeat(${TECLAS_COLS},5.4vh);grid-template-rows:5.4vh 1.2vh 5.4vh 5.4vh 5.4vh 1.2vh 5.4vh;gap:.8vh;margin-top:1.4vh;`;
  const teclas = TECLAS.map((k, i) => {
    const d = document.createElement('div');
    d.textContent = k === BORRAR ? T('nombre_borrar') : k === OK ? T('nombre_ok') : k === ' ' ? '␣' : k;
    const [, fila, col, ancho] = DISPOSICION[i];
    d.style.cssText = `grid-row:${FILA_GRILLA[fila]};grid-column:${col} / span ${ancho};font-family:${'Gomarice,monospace'};font-size:${ancho > 1 ? 2.4 : 3.2}vh;color:#aab8bc;border:.3vh solid #2c3438;height:5.4vh;display:flex;align-items:center;justify-content:center;cursor:pointer;user-select:none;letter-spacing:.06em;`;
    d.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); sel = i; pintar(); pulsar(); });
    grilla.appendChild(d);
    return d;
  });
  const piePad = document.createElement('div');
  piePad.textContent = T('nombre_pie_pad');
  piePad.style.cssText = pie.style.cssText + 'white-space:pre;';
  caja.append(tit, inp, grilla, pie, piePad);
  if (cambiar) {   // la salida con el mouse
    const v = document.createElement('div');
    v.id = 'nombre-volver'; v.textContent = T('nombre_volver');
    v.style.cssText = `font-family:${f};font-size:2.4vh;color:#8796a0;background:#1b2327;padding:1.2vh 3vh;letter-spacing:.06em;cursor:pointer;user-select:none;`;
    v.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); cerrar(false); });
    grilla.after(v);
  }
  document.body.appendChild(caja);
  setTimeout(() => inp.focus(), 50);
  let hecho = false, tocado = false, padPrev = { a: true, b: true, s: true, u: true, d: true, l: true, r: true }, sel = TECLAS.indexOf('Q'), repT = 0, repK = '';
  const pintar = () => teclas.forEach((d, i) => {
    const on = i === sel, letra = esLetra(TECLAS[i]);
    d.style.color = on ? '#000' : letra ? '#aab8bc' : '#8796a0';
    d.style.background = on ? '#ffc441' : letra ? 'transparent' : '#1b2327';
    d.style.borderColor = on ? '#ffc441' : letra ? '#2c3438' : '#1b2327';
  });
  const escribir = c => { const v = limpiarNombre(inp.value + c); if (v !== inp.value) inp.value = v; tocado = true; };
  const borrar = () => { tocado = true; inp.value = inp.value.slice(0, -1); };
  const pulsar = () => { const k = TECLAS[sel]; if (k === BORRAR) borrar(); else if (k === OK) confirmar(); else escribir(k); };
  // moverse en la grilla: las teclas anchas ocupan varias celdas; se busca la tecla de la fila de al lado mas cerca en columna
  const pos = DISPOSICION.map(([, f, c, w]) => ({ f, c: c - 1 + (w - 1) / 2 }));   // (la columna del centro de la tecla)
  const mover = (df, dc) => {
    if (dc) { sel = (sel + dc + TECLAS.length) % TECLAS.length; return pintar(); }
    const filas = pos[pos.length - 1].f + 1, f = (pos[sel].f + df + filas) % filas;
    let mejor = sel, dist = 1e9;
    pos.forEach((p, i) => { if (p.f === f && Math.abs(p.c - pos[sel].c) < dist) { dist = Math.abs(p.c - pos[sel].c); mejor = i; } });
    sel = mejor; pintar();
  };
  pintar();
  const confirmar = () => {
    const v = limpiarNombre(inp.value).trim();
    if (!v) { inp.style.borderBottomColor = '#e8321e'; setTimeout(() => { inp.style.borderBottomColor = '#ffc441'; }, 250); return; }
    try { localStorage.setItem(NOMBRE_KEY, v); } catch (e) { }
    cerrar(true);
  };
  const cerrar = cambio => {
    if (hecho) return;
    hecho = true;
    window.removeEventListener('keydown', tecla, true);
    caja.remove();
    if (cambiar) {   // la tecla que la cerro, si sigue apretada, no le repite al menu de atras
      const traga = e => { if (e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); } };
      window.addEventListener('keydown', traga, true);
      window.addEventListener('keyup', () => window.removeEventListener('keydown', traga, true), { capture: true, once: true });
    }
    listo(cambio);
  };
  const bVuelve = () => cambiar && (!tocado || !inp.value);
  // las teclas no llegan al juego (lo frena el capture), pero el renglon escribe igual (la accion por defecto sigue)
  function tecla(e) {
    e.stopImmediatePropagation();
    if (e.key === 'Enter') { e.preventDefault(); if (!e.repeat) confirmar(); return; }   // (el ENTER que la abrio, sostenido, no la cierra)
    if (e.key === 'Escape') { e.preventDefault(); if (cambiar && !e.repeat) cerrar(false); return; }
    if (e.key === 'Tab') e.preventDefault();
    if (document.activeElement !== inp) inp.focus();
  }
  window.addEventListener('keydown', tecla, true);
  inp.addEventListener('input', () => { tocado = true; const v = limpiarNombre(inp.value); if (v !== inp.value) inp.value = v; });
  caja.addEventListener('pointerdown', e => { e.stopPropagation(); inp.focus(); });
  // EL MANDO, sobre el teclado en pantalla: cruceta o stick izquierdo mueven (con repeticion al mantener),
  // Ⓐ pulsa la tecla marcada, Ⓑ borra, START confirma
  let tPrev = performance.now();
  const pad = () => {
    if (hecho) return;
    const ahora = performance.now(), dt = (ahora - tPrev) / 1000; tPrev = ahora;
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null;
    // con mando conectado la ayuda es la del mando; sin mando, la del teclado (no las dos a la vez)
    pie.style.display = p ? 'none' : ''; piePad.style.display = p ? '' : 'none';
    if (cambiar) { const k = T(bVuelve() ? 'nombre_pie_pad_vuelve' : 'nombre_pie_pad'); if (piePad.textContent !== k) piePad.textContent = k; }
    if (p) {
      const b = i => !!(p.buttons[i] && p.buttons[i].pressed), ax = p.axes || [];
      const est = { u: b(12) || ax[1] < -0.6, d: b(13) || ax[1] > 0.6, l: b(14) || ax[0] < -0.6, r: b(15) || ax[0] > 0.6, a: b(0), b: b(1), s: b(9) };
      const flanco = k => est[k] && !padPrev[k];
      const dir = est.u ? 'u' : est.d ? 'd' : est.l ? 'l' : est.r ? 'r' : '';
      let paso = false;
      if (dir !== repK) { repK = dir; repT = 0.38; paso = !!dir; }
      else if (dir) { repT -= dt; if (repT <= 0) { repT = 0.11; paso = true; } }
      if (paso) { if (dir === 'u') mover(-1, 0); else if (dir === 'd') mover(1, 0); else if (dir === 'l') mover(0, -1); else mover(0, 1); }
      if (flanco('a')) pulsar();
      if (flanco('b')) { if (bVuelve()) cerrar(false); else borrar(); }
      if (flanco('s') && !hecho) confirmar();
      padPrev = est;
    }
    if (!hecho) requestAnimationFrame(pad);
  };
  requestAnimationFrame(pad);
}
// LA BIENVENIDA DEL AUTOR (13/12, el autor via DEMO, con su texto). Despues del idioma y el apodo de la primera vez, y otra
// vez cada vez que cambia la version (`rasante_bienvenida` guarda la ultima vista). Cualquier tecla, clic o boton la
// cierra; el pie dice TECLA o BOTON segun haya un mando conectado (como el del apodo).
const BIENV_KEY = 'rasante_bienvenida';
const VERSION_JUEGO = typeof __RASANTE_VERSION__ !== 'undefined' ? __RASANTE_VERSION__ : '';
function bienvenidaPendiente() { try { return localStorage.getItem(BIENV_KEY) !== VERSION_JUEGO; } catch (e) { return false; } }
/** El icono de una red ('ig' Instagram, 'tt' TikTok, 'dc' Discord), dibujado en SVG (sin imagenes), del alto de la letra y en blanco. */
function iconoRed(red) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.style.cssText = 'width:1.05em;height:1.05em;vertical-align:-0.17em;margin:0 .12em;';
  svg.innerHTML = red === 'dc'
    ? '<path fill="#eef2f4" d="M19.6 5.3A17 17 0 0 0 15.4 4l-.5 1a15.7 15.7 0 0 0-5.8 0l-.5-1a17 17 0 0 0-4.2 1.3C1.7 9.3 1 13.2 1.3 17a17 17 0 0 0 5.2 2.6l1.1-1.8c-.6-.2-1.2-.5-1.7-.8l.4-.3a12.1 12.1 0 0 0 11.4 0l.4.3c-.5.3-1.1.6-1.7.8l1.1 1.8a17 17 0 0 0 5.2-2.6c.4-4.4-.7-8.3-2.9-11.7z"/><ellipse cx="8.6" cy="12.7" rx="1.7" ry="1.9" fill="#000"/><ellipse cx="15.4" cy="12.7" rx="1.7" ry="1.9" fill="#000"/>'
    : red === 'ig'
    ? '<rect x="3" y="3" width="18" height="18" rx="5.2" fill="none" stroke="#eef2f4" stroke-width="2.2"/><circle cx="12" cy="12" r="4.1" fill="none" stroke="#eef2f4" stroke-width="2.2"/><circle cx="17.3" cy="6.7" r="1.35" fill="#eef2f4"/>'
    : '<path fill="#eef2f4" d="M13.6 2.5h3.2c.3 2.2 1.8 3.7 4 3.9v3.2c-1.5 0-2.9-.45-4-1.2v6.9a6 6 0 1 1-6-6c.3 0 .6 0 .9.07v3.3a2.75 2.75 0 1 0 1.9 2.6V2.5z"/>';
  return svg;
}
function pedirBienvenida(listo) {
  const caja = document.createElement('div');
  caja.id = 'bienvenida-autor';
  caja.style.cssText = 'position:fixed;inset:0;z-index:60;background:#000;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:6vh;cursor:pointer;';
  const fila = document.createElement('div');
  // (13/12, el autor) una grilla: el retrato a la altura del PRIMER renglon del texto; el titulo abajo a la derecha, mas chico
  fila.style.cssText = 'display:grid;grid-template-columns:auto 1fr;column-gap:5vh;row-gap:3vh;align-items:start;max-width:160vh;padding:0 6vh;';
  const marco = document.createElement('div');
  marco.style.cssText = 'grid-column:1;grid-row:1;';
  const img = document.createElement('img');
  img.src = '../assets/portraits/autor.png';
  img.alt = '';
  // EL TAMAÑO (13/12, el autor): un cuadrado del alto del bloque de texto, de su primer renglon al ultimo; se mide
  // apenas el texto entra en pantalla (abajo, ajustarRetrato)
  img.style.cssText = 'display:block;border:.3vh solid #ffc441;box-sizing:border-box;';
  marco.append(img);
  const txt = document.createElement('div');
  txt.style.cssText = 'grid-column:2;grid-row:1;font-family:SpecialGothic,sans-serif;color:#d6dee1;font-size:2.75vh;line-height:1.45;letter-spacing:.02em;';
  const hola = document.createElement('div');
  hola.textContent = T('bienv_hola');
  hola.style.cssText = 'grid-column:2;grid-row:2;justify-self:end;font-family:Kirana,monospace;font-weight:bold;font-size:3.6vh;color:#ffc441;';
  // el cuerpo, renglon por renglon
  for (const renglon of T('bienv_cuerpo').split('\n')) {
    const d = document.createElement('div');
    d.style.marginBottom = '1.2vh';
    // la cuenta de las redes, en ambar; {ig}, {tt} y {dc}, los iconos de Instagram, TikTok y Discord (13/12, el autor), claros sobre el negro
    for (const pedazo of renglon.split(/(@malvinas\.rasante|\{ig\}|\{tt\}|\{dc\})/)) {
      if (pedazo === '@malvinas.rasante') { const c = document.createElement('span'); c.textContent = pedazo; c.style.color = '#ffc441'; d.append(c); }
      else if (/^\{(ig|tt|dc)\}$/.test(pedazo)) d.append(iconoRed(pedazo.slice(1, 3)));
      else if (pedazo) d.append(pedazo);
    }
    txt.appendChild(d);
  }
  fila.append(hola, marco, txt);
  const pie = document.createElement('div');
  pie.style.cssText = 'font-family:Gomarice,monospace;font-size:2.4vh;color:#6f7c80;letter-spacing:.06em;';
  caja.append(fila, pie);
  document.body.appendChild(caja);
  const ajustarRetrato = () => {
    const ult = txt.lastElementChild;
    // de la tapa de las mayusculas del primer renglon a la linea de base del ultimo: se le quita el interlineado de
    // arriba (~0.21 de la letra) y el de abajo con la cola de las letras (~0.37), medidos sobre la captura
    const fs = parseFloat(getComputedStyle(txt).fontSize) || 0;
    const alto = ult ? ult.getBoundingClientRect().bottom - txt.getBoundingClientRect().top - 0.58 * fs : 0;
    if (alto > 0) { img.style.width = alto + 'px'; img.style.height = alto + 'px'; img.style.marginTop = (0.21 * fs) + 'px'; }
  };
  ajustarRetrato();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajustarRetrato);
  window.addEventListener('resize', ajustarRetrato);
  let hecho = false, padPrev = null;
  const cerrar = () => {
    if (hecho) return;
    hecho = true;
    try { localStorage.setItem(BIENV_KEY, VERSION_JUEGO); } catch (e) { }
    window.removeEventListener('keydown', tecla, true);
    window.removeEventListener('resize', ajustarRetrato);
    caja.remove();
    listo();
  };
  function tecla(e) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) cerrar(); }
  // (un respiro antes de escuchar: el ENTER del apodo no la cierra de rebote)
  setTimeout(() => { if (!hecho) window.addEventListener('keydown', tecla, true); }, 400);
  caja.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); cerrar(); });
  const pad = () => {
    if (hecho) return;
    const p = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected) : null;
    pie.textContent = T(p ? 'bienv_piePad' : 'bienv_pie');
    if (p) {
      const algo = p.buttons.some(b => b && b.pressed);
      // por flanco, y solo despues de ver el mando suelto: el Ⓐ / START que confirmo el apodo no la cierra
      if (padPrev === false && algo) { cerrar(); return; }
      if (!algo) padPrev = false;
    }
    requestAnimationFrame(pad);
  };
  pad();
}
const BORRAR = '\u0008', OK = '\n', TECLAS_COLS = 10;
// (8/12, el autor: "el teclado de JOYSTICK debe ser QWERTY o como un smartphone, misma disposicion"): las filas de un
// teclado de celular —numeros, QWERTY, ASDF con la Ñ, ZXCV con los signos— y abajo la barra ancha, BORRAR y LISTO
// (8/12, despues: "todo lo que no son letras, cambiar la separacion, agrupacion y color de fondo"): tres bloques separados
// —los numeros arriba, las letras en el medio (la ZXCV corrida, como en el celular) y abajo los signos, la barra, BORRAR y
// LISTO— y lo que no es letra con fondo propio. Cada tecla: [tecla, fila, columna (desde 1), ancho]
const DISPOSICION = [
  ...[...'1234567890'].map((k, i) => [k, 0, i + 1, 1]),
  ...[...'QWERTYUIOP'].map((k, i) => [k, 1, i + 1, 1]),
  ...[...'ASDFGHJKLÑ'].map((k, i) => [k, 2, i + 1, 1]),
  ...[...'ZXCVBNM'].map((k, i) => [k, 3, i + 2, 1]),
  ['-', 4, 1, 1], ['_', 4, 2, 1], ['.', 4, 3, 1], [' ', 4, 4, 3], [BORRAR, 4, 7, 2], [OK, 4, 9, 2],
];
const TECLAS = DISPOSICION.map(d => d[0]);
// las filas de la grilla: un renglon finito de aire separa los numeros y la fila de abajo de las letras
const FILA_GRILLA = [1, 3, 4, 5, 7];
const esLetra = k => /^[A-ZÑ]$/.test(k);

/** Corre la secuencia. `alPrender` (el tubo), `alCargado` (el insert coin: INSERTE FICHA ya esta
 *  en pantalla), `alFicha` (la moneda) y `alTerminar` (ya se ve la
 *  portada) son los ganchos de sonido y musica de game.js. */
export function arrancar({ alEmpezar, alPrender, alFinBios, alCargado, alFicha, alTerminar } = {}) {
  const b = typeof document !== 'undefined' && document.body, stage = cv && cv.parentElement;
  const bios = b && document.getElementById('bios');
  // (en MODO DEV no hay arranque: directo al juego — 8/10, ver core/dev.js)
  const deVerdad = typeof window !== 'undefined' && !window.RASANTE_DEV && (window.RASANTE_APP || /[?&]intro\b/.test(location.search));
  if (!b || !stage || !bios || !deVerdad) {
    if (b) b.classList.remove('arranque-negro', 'arranque-apagado', 'arranque-bios');
    if (alTerminar) alTerminar();
    return;
  }
  activo = true;
  montarFichin();
  // EL NOMBRE, la primera vez: todo el arranque espera a que se escriba (el telon sigue negro debajo)
  // (8/12, el autor: "pantalla inicial antes de apodo elegir lenguaje, luego apodo, primera vez — pantallas diferentes"):
  // antes del apodo, su propia pantalla del IDIOMA, solo si todavia no se eligio ninguno
  // (13/12) y despues la BIENVENIDA del autor, la primera vez y en cada version nueva
  const seguir = () => { if (bienvenidaPendiente()) pedirBienvenida(correr); else correr(); };
  if (!nombreGuardado()) { const nombre = () => pedirNombre(seguir); if (idiomaElegido()) nombre(); else pedirIdioma(nombre); return; }
  seguir();
  function correr() {
  // EL BOOTING DE LA PC (autor, 16/10): suena desde el negro, antes de que prenda el tubo
  if (alEmpezar) alEmpezar();
  b.classList.add('arranque-bios');
  bios.width = BW * RES_BIOS; bios.height = BH * RES_BIOS;
  const g = bios.getContext('2d');

  // EL RELOJ: `fase` y el momento en que empezo, en segundos de pared
  const ahora = () => performance.now() / 1000;
  let fase = 'espera', desde = ahora(), prendido = false, ficha = false, padPrev = true;
  let cargado = false;
  const pasarA = f => {
    fase = f; desde = ahora();
    // el cartel, mas nitido: el canvas se agranda una sola vez al entrar a la ficha (o a lo que siga,
    // si una tecla salteo el BIOS)
    const res = f === 'ficha' ? RES_FICHA : f === 'aviso' || f === 'credito' ? RES_AVISO : f === 'bios' || f === 'espera' ? RES_BIOS : RES;
    if (bios.width !== BW * res) { bios.width = BW * res; bios.height = BH * res; }
  };
  const relojes = [];
  const despues = (s, fn) => relojes.push(setTimeout(fn, s * 1000));

  const prender = () => {
    if (prendido) return;
    prendido = true;
    b.classList.remove('arranque-negro', 'arranque-apagado');
    stage.classList.add('tubo-prende');
    setTimeout(() => stage.classList.remove('tubo-prende'), ARRANQUE.PRENDE * 1000);
    if (alPrender) alPrender();
    pasarA('bios');
  };
  const echarFicha = () => {
    if (ficha) return;
    ficha = true;
    if (alFicha) alFicha();
    pasarA('credito');
    acercarFichin(ARRANQUE.ZOOM);
    despues(ARRANQUE.CREDITO, mostrar);
    despues(ARRANQUE.ZOOM, terminar);
  };
  // la portada, en el medio del acercamiento. Las letras se funden y su lienzo queda, invisible, hasta que el juego llega: en el camino no se
  // saca ni se pone nada
  const mostrar = () => { b.classList.add('arranque-sale'); if (alTerminar) alTerminar(); };
  // …y recien con el juego en su lugar las teclas son suyas (la que sigue apretada, no: su repeticion saltearia la portada)
  const terminar = () => {
    if (!activo) return;
    activo = false;
    relojes.forEach(clearTimeout);
    ['keydown', 'pointerdown'].forEach(ev => window.removeEventListener(ev, tecla, true));
    const traga = e => { if (e.repeat) { e.stopImmediatePropagation(); e.preventDefault(); } };
    window.addEventListener('keydown', traga, true);
    window.addEventListener('keyup', () => window.removeEventListener('keydown', traga, true), { capture: true, once: true });
    b.classList.remove('arranque-bios', 'arranque-sale');
    quitarFichin();
  };
  // CUALQUIER TECLA: solo en el aviso ("PRESIONE CUALQUIER TECLA"), y ahi ES LA FICHA. Antes de eso se
  // traga y no hace nada — la secuencia no se adelanta. No llega al juego: si no, la misma tecla
  // saltearia tambien la portada.
  const avanzar = () => {
    if (fase === 'aviso') echarFicha();
  };
  function tecla(e) {
    e.preventDefault(); e.stopImmediatePropagation();
    if (e.type === 'keydown' && e.repeat) return;
    avanzar();
  }
  ['keydown', 'pointerdown'].forEach(ev => window.addEventListener(ev, tecla, true));

  ensayarFichin(ARRANQUE.ZOOM, [ARRANQUE.CREDITO, ARRANQUE.CREDITO + ARRANQUE.APAGA], () => {
    despues(ARRANQUE.NEGRO, () => b.classList.remove('arranque-negro'));
    despues(ARRANQUE.NEGRO + ARRANQUE.FUNDE + ARRANQUE.ESPERA, prender);
  });

  // el largo del BIOS: cada renglon dura LINEA, y los de memoria y carga lo suyo
  const durRenglon = tipo => tipo === 'mem' ? ARRANQUE.MEMORIA : tipo === 'carga' ? ARRANQUE.CARGA : ARRANQUE.LINEA;
  const BIOS_T = BIOS.reduce((s, [, tipo]) => s + durRenglon(tipo), 0);

  const cuadro = () => {
    if (!activo) return;
    // EL MANDO: cualquier boton, en el flanco (el que venia apretado de antes no cuenta)
    const pads = navigator.getGamepads ? [...navigator.getGamepads()].filter(p => p && p.connected) : [];
    const algun = pads.some(p => p.buttons.some(x => x.pressed));
    if (algun && !padPrev) avanzar();
    padPrev = algun;

    const t = ahora() - desde;
    if (fase === 'bios' && t > ARRANQUE.BIOS_DESDE + BIOS_T + 0.5) { pasarA('vacio'); if (alFinBios) alFinBios(); }
    else if (fase === 'vacio' && t > ARRANQUE.VACIO) pasarA('ficha');
    else if (fase === 'ficha' && t > ARRANQUE.SUENA && !cargado) { cargado = true; if (alCargado) alCargado(); }
    if (fase === 'ficha' && t > ARRANQUE.FICHA) pasarA('aviso');
    dibujar(g, fase, ahora() - desde, durRenglon);
    if (activo) requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
  }
}

/** Un cuadro del #bios. */
function dibujar(g, fase, t, durRenglon) {
  const k = g.canvas.width / BW;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = '#000'; g.fillRect(0, 0, BW, BH);
  g.textBaseline = 'top';
  const parpadeo = periodo => (t % periodo) < periodo * 0.6;
  if (fase === 'bios') {
    const vga = fuenteCruda('FlexiVGA', BIOS_PX), hayVga = !vga.endsWith('monospace');
    g.font = hayVga ? vga : 'bold 7px monospace'; g.textAlign = 'left';
    // AIRE ENTRE LETRAS (16/10, el autor: "esta todo muy encimado y no se lee, separa las letras"): a 7 px y a
    // la resolucion baja del BIOS las letras se pegaban; un pixel de mas entre cada una. (La VGA ya trae su aire en la celda.)
    if ('letterSpacing' in g) g.letterSpacing = hayVga ? '0px' : '1px';
    let tt = t - ARRANQUE.BIOS_DESDE, y = 10, cursorY = 10, cursorX = 12, cursorCol = COL.texto;
    for (const [clave, tipo] of BIOS) {
      const txt = biosTxt(clave);
      if (tt < 0) break;
      const dur = durRenglon(tipo), u = Math.min(1, tt / dur);
      g.fillStyle = tipo === 'cab' ? COL.cab : tipo === 'apodo' ? COL.ficha : COL.texto;
      if (tipo === 'apodo') { g.save(); g.shadowColor = COL.ficha; g.shadowBlur = 3 + 3 * (0.5 + 0.5 * Math.sin(t * 5)); }
      // los renglones normales se tipean; los demas aparecen enteros y lo que corre es su numero
      const visible = tipo === 'ok' || tipo === 'cab' || tipo === 'apodo' ? txt.slice(0, Math.ceil(txt.length * Math.min(1, u * 1.6))) : txt;
      const esc = (s, x0) => hayVga ? vgaTexto(g, s, x0, y, BIOS_PX, g.fillStyle, 'left') : (g.fillText(s, x0, y), g.measureText(s).width);
      const ancho = s => hayVga ? s.length * 9 * BIOS_PX / 16 : g.measureText(s).width;
      esc(visible, 12);
      if (tipo === 'apodo') g.restore();
      let fin = 12 + ancho(visible);
      if (tipo === 'ok' && u >= 1) { g.fillStyle = COL.ok; esc('OK', 216); fin = 230; }
      if (tipo === 'mem') {
        const k = Math.round(640 * u), num = String(k).padStart(4, '0') + 'K';
        esc(num, 70);
        if (u >= 1) { g.fillStyle = COL.ok; esc('OK', 216); }
        fin = 70 + ancho(num);
      }
      if (tipo === 'carga') {
        const puntos = '.'.repeat(Math.floor(u * 6));
        esc(puntos, 12 + ancho(txt) + 2);
        fin += 2 + ancho(puntos);
      }
      cursorY = y; cursorX = fin + 2; cursorCol = tipo === 'cab' ? COL.cab : tipo === 'apodo' ? COL.ficha : COL.texto;
      tt -= dur; y += 10;
    }
    if (parpadeo(0.5)) { g.fillStyle = cursorCol; g.fillRect(cursorX, cursorY + (hayVga ? 7 : 6), hayVga ? 4.5 : 5, hayVga ? 1 : 1); }
    if ('letterSpacing' in g) g.letterSpacing = '0px';
  } else if (fase === 'ficha' || fase === 'aviso' || fase === 'credito') {
    // EL CARTEL, UNO SOLO Y EN EL MEDIO: INSERTE FICHA fijo mientras suena el insert coin; al
    // terminar el sonido lo REEMPLAZA la invitacion, del mismo porte y titilando. Cuando cae la
    // ficha la invitacion queda quieta y aparece el credito.
    g.textAlign = 'center'; g.fillStyle = COL.ficha;
    // la VGA de pixel duro (vgaTexto) si ya cargo; si no, la maquinita de antes (Gomarice) con su cuerpo de antes
    const hayVga = !fuenteCruda('FlexiVGA', 8).endsWith('monospace');
    const pon = (s, x, y, vga, gom, al, col, max = 0) => {
      if (hayVga) return vgaTexto(g, s, x, y, vga, col, al);
      g.font = cartel(vga, gom); g.textAlign = al; g.fillStyle = col; max ? g.fillText(s, x, y, max) : g.fillText(s, x, y);
    };
    if (fase === 'ficha') pon(T('bios_ficha'), BW / 2, BH / 2 - 22, 28, 30, 'center', COL.ficha);
    else if (fase === 'credito' || parpadeo(1.0)) {
      // LETRA DE MAQUINITA (20/12, el autor): Gomarice; desde el 21/12 la VGA del BIOS
      pon(T('bios_tecla'), BW / 2, BH / 2 - 20, 16, 16, 'center', COL.ficha, BW - 16);
      pon(T('bios_continuar'), BW / 2, BH / 2 + 2, 16, 16, 'center', COL.ficha, BW - 16);
    }
    // CREDITO 1 apenas aparece PRESIONE CUALQUIER TECLA (autor, 16/10), no recien con la ficha (20/12: la letra del cartel)
    if (fase === 'aviso' || fase === 'credito') pon(T('bios_credito'), BW - 10, BH - 14, 8, 9, 'right', COL.texto);
  }
}

// NUCLEO DE DIBUJO: el canvas, su contexto, las medidas del mundo y las primitivas basicas.
//
// Todo el render del juego pasa por aca. Se separa para que cada modulo de pantalla pueda
// dibujar sin recibir el contexto por parametro en cada llamada.
//
// El juego se dibuja SIEMPRE en coordenadas 480x270 (W x H). El canvas real es 2x (SC) para que
// el texto y el arte queden nitidos; el escalado lo aplica el propio contexto, asi que el resto
// del codigo puede razonar en la grilla chica y olvidarse del buffer.
//
// RESOLUCION: la grilla era 320x180 y se subio a 480x270 (exactamente 1.5x) para que cada cosa
// tenga mas pixeles y admita mas detalle. HOR y F escalaron con ella: como proj() usa W/2, HOR y F
// juntos, TODO lo que se dibuja en coordenadas de MUNDO (mar, tierra, obstaculos, avion) se adapta
// solo y conserva su tamaño relativo. Lo que hubo que reescalar a mano fue lo que estaba en
// coordenadas ABSOLUTAS de pantalla: HUD, pantallas, menus y el visor del momentum.
// Las constantes de MUNDO (FLY_X, PZ, alturas de obstaculos...) NO se tocan.

export const W = 480, H = 270;
export const HOR = 96;   // fila del horizonte, en coordenadas de mundo
export const F = 135;    // distancia focal de la proyeccion (ver proj())
export let PZ = 16;      // profundidad a la que vuela el avion (= CABINA.PZ_AFUERA, 7/12: 14 → 16)
// …salvo en PRIMERA PERSONA (core/cabina.js): ahi el avion queda pegado al ojo. Es la unica escritura,
// la hace game.js una vez por cuadro; todo lo demas lo LEE (live binding del modulo).
export function setPZ(z) { PZ = z; }
/** Pixeles fisicos por px CSS DEL MONITOR. No es devicePixelRatio: ese trae ademas el zoom de la pagina (22/12: un ⌘− guardado
 *  lo dejaba en 0,83 y un monitor 1080 pasaba por uno de 900). La app lo pregunta afuera; en un navegador, lo que hay. */
export function escalaPantalla() {
  try { const e = window.rasanteVentana.escala(); if (e > 0) return e; } catch (e) { }
  return (typeof window !== 'undefined' && window.devicePixelRatio) || 1;
}
// LA NITIDEZ (21/12, el autor via DEMO: "las letras en general estan medio borrosas", "zona de radar, altura, etc, todo se ve
// blureado"; aprobado "Yes, with the toggle"): el buffer sigue a la PANTALLA. Con 1080 o mas de alto fisico va a 4x (1920x1080) y
// lo dibujado con codigo —texto, agujas, marcas, cajas— sale a la resolucion del monitor en vez de estirado; debajo, el 2x de
// siempre. Solo 2 o 4: U·SC tiene que dar entero (con 3 seria 4.5 pixeles por unidad de diseño = medio pixel), y el buffer no
// pasa de lo que muestra la pantalla. OPCIONES -> NITIDEZ BAJA lo vuelve a 2 (PCs flojas); se aplica al reiniciar.
// `?sc=2` / `?sc=4` lo fuerza (tools/perf.js mide los dos).
export const SC_BASE = 2;   // la escala con la que se afino todo: lo que se mide en pixeles del buffer se piensa en esta
export const SC = (() => {
  const q = typeof location !== 'undefined' && /[?&]sc=([24])\b/.exec(location.search);
  if (q) return +q[1];
  try { if (JSON.parse(localStorage.getItem('rasante_nitidez')) === 'baja') return SC_BASE; } catch (e) { }
  let alto = 0;
  try { alto = screen.height * escalaPantalla(); } catch (e) { }
  return alto >= 1000 ? 4 : SC_BASE;
})();
/** Lo que no sigue a la transformacion del contexto (shadowBlur, shadowOffset, `filter: blur(px)`) va en pixeles del BUFFER:
 *  se multiplica por esto para que mida lo mismo que con el buffer de siempre. */
export const KSC = SC / SC_BASE;

// GRILLA DE DISEÑO del HUD, las pantallas y los menus. Esas capas son texto y cajas en
// coordenadas ABSOLUTAS: subir la resolucion no les agrega detalle (el texto ya se rasteriza a la
// resolucion final del dispositivo), solo les correria todo de lugar. Por eso siguen razonando en
// 320x180 y el orquestador las dibuja con ctx.scale(U).
//
// No hay borroneo: U (1.5) x SC (2) = 3 EXACTO, asi que cada unidad de diseño cae en 3 pixeles
// enteros del buffer. De hecho el texto queda MAS nitido que antes (se rasteriza a 3x en vez de 2x).
export const DW = 320, DH = 180;
export const U = W / DW;   // 1.5 — factor de la grilla de diseño a la de mundo

export const cv = document.getElementById('g');
export const ctx = cv.getContext('2d');
// LAS TILDES DIBUJADAS ENCIMA (25/11, el autor: "dibujarlas encima"). Nacieron para Embolism Spark, que escribia "caidos" por
// "caídos"; desde el 24/12 el homenaje va en Shadows Into Light Two, que trae las suyas, y esto queda para los avisos en
// Gomarice (abajo). Se escribe la vocal pelada y se le dibuja la marca encima: el acento
// (una rayita inclinada), la virgulilla de la eñe y la dieresis. La posicion sale de medir el texto hasta esa letra, con
// la alineacion y el `maxWidth` de la llamada; las alturas son fracciones del cuerpo de la letra.
const CON_MARCA = /[áéíóúÁÉÍÓÚñÑüÜ]/;
const MARCA = { á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', Á: 'A', É: 'E', Í: 'I', Ó: 'O', Ú: 'U', ñ: 'n', Ñ: 'N', ü: 'u', Ü: 'U' };
// (22/12: en una funcion, para ponerselas tambien al lienzo donde se hornea la tinta — `multiplica`, mas abajo)
function ponMarcas(ctx) {
const fillTextNativo = ctx.fillText.bind(ctx);
// …Y LAS DE GOMARICE (19/12, via DEMO, lo vio VISUALES: los carteles decian "PROXIMO BLANCO" y "MASTILES"). La letra de los avisos trae
// VACIAS las vocales con tilde y la Ñ; cada cartel les sacaba la tilde para que no faltara la letra. Ahora se escribe la letra
// pelada de Gomarice y la marca va encima, igual que arriba; y el ancho se mide sobre esa misma letra (styles.css las pedia
// prestadas a OtflagSans, que es casi el doble de ancha)
const AVISO_FUENTE = 'Gomarice', pelada = t => t.replace(/[áéíóúÁÉÍÓÚñÑüÜ]/g, c => MARCA[c]);
const medirNativo = ctx.measureText.bind(ctx);
ctx.measureText = function (txt) {
  const t = String(txt);
  return medirNativo(CON_MARCA.test(t) && ctx.font.includes(AVISO_FUENTE) ? pelada(t) : txt);
};
// LA "í" DE LA LETRA DE LECTURA (13/12, el autor: "se ve como una l con tilde"; era Otflag Sans, y el 24/12 se midio que
// Special Gothic hace lo mismo). En grande la letra la dibuja bien, pero al cuerpo
// de los menus (8-9 px de diseño) el acento se pega al palito y se lee una "l" alta. Se escribe la "ı" sin punto (la letra
// la trae, mismo ancho) y el acento se dibuja aparte, con aire sobre la altura de la x (la mitad del cuerpo)
const I_FUENTE = 'SpecialGothic';
function fillTextI(t, x, y, maxW) {
  const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font), s = m ? +m[1] : 10;
  const sin = t.replace(/í/g, 'ı');
  if (maxW === undefined) fillTextNativo(sin, x, y); else fillTextNativo(sin, x, y, maxW);
  const total = ctx.measureText(sin).width, k = maxW !== undefined && total > maxW ? maxW / total : 1;
  const al = ctx.textAlign, x0 = al === 'center' ? x - total * k / 2 : (al === 'right' || al === 'end') ? x - total * k : x;
  ctx.save();
  ctx.textAlign = 'left';
  ctx.beginPath();
  for (let i = 0; i < t.length; i++) {
    if (t[i] !== 'í') continue;
    const pre = ctx.measureText(sin.slice(0, i)).width, w = ctx.measureText('ı').width;
    const cx = x0 + (pre + w / 2) * k, bot = y - s * 0.66, h = s * 0.2, g = Math.max(1, s * 0.09), b2 = s * 0.08;
    ctx.moveTo(cx - b2, bot); ctx.lineTo(cx - b2 + g, bot); ctx.lineTo(cx + b2 + g, bot - h); ctx.lineTo(cx + b2, bot - h); ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}
ctx.fillText = function (txt, x, y, maxW) {
  const t = String(txt);
  if (t.includes('í') && ctx.font.includes(I_FUENTE)) { fillTextI(t, x, y, maxW); return; }
  const marcas = CON_MARCA.test(t), aviso = marcas && ctx.font.includes(AVISO_FUENTE), sale = aviso ? pelada(t) : txt;
  if (maxW === undefined) fillTextNativo(sale, x, y); else fillTextNativo(sale, x, y, maxW);
  if (!aviso) return;
  const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font), s = m ? +m[1] : 10;
  const total = ctx.measureText(t).width, k = maxW !== undefined && total > maxW ? maxW / total : 1;
  const al = ctx.textAlign, x0 = al === 'center' ? x - total * k / 2 : (al === 'right' || al === 'end') ? x - total * k : x;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < t.length; i++) {
    const c = t[i], base = MARCA[c];
    if (!base) continue;
    const pre = ctx.measureText(t.slice(0, i)).width, w = ctx.measureText(base).width;
    const cx = x0 + (pre + w / 2) * k, mayus = base !== base.toLowerCase();
    const top = y - s * (mayus || aviso ? 0.78 : (base === 'i' ? 0.62 : 0.5)) - (aviso ? s * 0.04 : 0);   // arriba de la letra (la i: arriba de su punto)
    const g = Math.max(0.6, s * (aviso ? 0.12 : 0.075));
    ctx.beginPath();
    if (c === 'ñ' || c === 'Ñ') {                  // la virgulilla: una ese acostada
      const a = w * 0.42 * k, yy = top - s * 0.1;
      ctx.lineWidth = g; ctx.strokeStyle = ctx.fillStyle;
      ctx.moveTo(cx - a, yy + s * 0.03); ctx.quadraticCurveTo(cx - a / 2, yy - s * 0.07, cx, yy); ctx.quadraticCurveTo(cx + a / 2, yy + s * 0.07, cx + a, yy - s * 0.03);
      ctx.stroke();
    } else if (c === 'ü' || c === 'Ü') {           // la dieresis: dos puntos
      const r = g * 0.75, d = w * 0.22 * k;
      ctx.arc(cx - d, top - s * 0.08, r, 0, Math.PI * 2); ctx.moveTo(cx + d + r, top - s * 0.08); ctx.arc(cx + d, top - s * 0.08, r, 0, Math.PI * 2); ctx.fill();
    } else {                                        // el acento: una rayita inclinada hacia la derecha
      const h = s * 0.17, b2 = s * 0.08;
      ctx.moveTo(cx - b2 * 0.6, top); ctx.lineTo(cx - b2 * 0.6 + g, top); ctx.lineTo(cx + b2 + g * 0.5, top - h); ctx.lineTo(cx + b2 - g * 0.5, top - h); ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
};
}
ponMarcas(ctx);
cv.width = W * SC;
cv.height = H * SC;

// ---------------- EL JUEGO EN PANTALLA: ESCALA ENTERA, VECINO MAS CERCANO ----------------
//
// El buffer mide W*SC x H*SC (960x540) y el CSS lo estira al tamaño de la caja con
// `image-rendering: pixelated`, o sea VECINO MAS CERCANO. Eso ya estaba. Lo que NO estaba es que
// la caja creciera: `.stage` era `min(96vw, 960px)`, asi que en una ventana de 1512 el juego se
// dibujaba a 960x540 con escala 1.0 — cero ampliacion — y en un monitor 4K a pantalla completa
// seguia siendo la misma cajita. Medido antes de tocar nada.
//
// POR QUE ENTERA Y NO LLENANDO LA PANTALLA. Con vecino mas cercano y un factor fraccionario, unos
// pixeles del buffer ocupan 2 pixeles de pantalla y otros 3. En arte quieto casi no se nota; en
// ESTE juego, que es casi todo raster corriendo hacia la camara (el mar, el suelo, la estela), se
// lee como hormigueo. Con factor entero cada pixel del buffer es un cuadrado identico al de al
// lado, siempre. Se paga con barras negras cuando la pantalla no es multiplo exacto — 1440p es el
// caso incomodo (x2.667) — y es un precio que se ve mucho menos que el hormigueo.
//
// EL FACTOR SE CALCULA EN PIXELES FISICOS, no en CSS. En una pantalla con devicePixelRatio 2 una
// escala CSS de 1.0 ya son 2 pixeles fisicos por pixel del buffer: razonar en CSS daria factores
// enteros que en el vidrio no lo son, que es justo lo que se vino a evitar.
const stage = cv.parentElement;
const MARGEN = 16;   // el aire que el body deja arriba y abajo del stage, en px CSS
// LA ESCALA (2/12, feedback de Mario: "casi cualquier juego tiene selector de resolucion"): la grilla interna no cambia
// (480x270 / 960x540); lo que se elige es como se estira. 'entera' = pixel perfecto (lo de siempre, con margenes si no
// da justo); 'llenar' = fraccionaria, ocupa todo lo que entra sin deformar
let escalaModo = 'llenar';   // (2/12, autor) LLENAR de fabrica
export function setEscalaModo(m) { escalaModo = m === 'llenar' ? 'llenar' : 'entera'; ajustarEscala(); }

// (21/12) CON LA NITIDEZ ALTA EL BUFFER PUEDE SER MAS GRANDE QUE LA CAJA (una ventana chica en un monitor 1080): achicar con vecino
// mas cercano tira filas y columnas enteras y las rayas finas desaparecen. Ahi, y solo ahi, el navegador achica suavizando.
export function ajustarEscala() {
  ajustarCaja();
  if (!stage) return;
  const ve = cv.getBoundingClientRect().width * (window.devicePixelRatio || 1);
  cv.style.imageRendering = ve > 0 && ve < cv.width - 1 ? 'auto' : '';
}
function ajustarCaja() {
  if (!stage) return;
  const dpr = window.devicePixelRatio || 1;   // (con el zoom de la pagina incluido, a proposito: pasa px CSS de ESTA pagina a pixeles)
  // el alto disponible es la ventana MENOS lo que ocupa la pagina alrededor (encabezado, pie y los
  // margenes). Se mide, no se adivina: cambia con el idioma y con el ancho de la ventana, porque el
  // pie es texto que se reacomoda.
  // EL ALTO DE ALREDEDOR SE MIDE DE LOS ELEMENTOS, NO DEL DOCUMENTO. La primera version lo sacaba
  // de `scrollHeight - alto del stage`, y eso es un LAZO: el alto del stage sale del ancho que esta
  // funcion acaba de fijar, asi que cada medicion devolvia un numero mas chico y el observador la
  // volvia a llamar hasta colapsar el juego al minimo. Medido: paso de 960x540 a 480x270.
  // El encabezado y el pie, en cambio, no dependen del stage — solo del ancho de la ventana.
  const alto = e => (e && e.offsetParent !== null ? e.getBoundingClientRect().height : 0);
  // EL PIE NO CUENTA, Y ES A PROPOSITO. Medido en una ventana de 1280x720: el encabezado ocupa 14 px
  // y el pie 205 — la barra de ayuda es texto que se reacomoda en cuatro o cinco renglones. Restarlo
  // dejaba el juego en x1 cuando antes andaba en x2: una REGRESION disfrazada de prolijidad. Y la
  // pagina ya se desbordaba de antes (960 de stage + 220 de pagina no entran en 688), asi que el pie
  // siempre vivio abajo del pliegue. Queda igual: el juego no se achica por la ayuda.
  // A pantalla completa el pie es `display:none` y aporta 0 solo, sin un caso especial aca.
  // EN LA APP Y A PANTALLA COMPLETA NO HAY MARGEN (18/11, el autor: "mira el espacio al pedo que hay en un
  // monitor 1080"): el body no deja aire, y restar los 16 igual dejaba un 1080 justo debajo del x2 —el juego
  // en 960x540 en el medio de la pantalla—, cuando 540 x 2 es EXACTAMENTE 1080: llena el monitor, pixel perfecto.
  const sinAire = document.body && (document.body.classList.contains('electron') || document.body.classList.contains('pantalla-completa'));
  const alrededor = alto(document.querySelector('header')) + (sinAire ? 0 : MARGEN);
  const dispW = window.innerWidth * dpr;
  const dispH = Math.max(0, window.innerHeight - alrededor) * dpr;
  // (sin aire, un 3 % de tolerancia: una pantalla que le da al juego 1077 de alto en vez de 1080 igual va a x2,
  // y se pierden un par de pixeles del borde —el cuerpo recorta y centra— en vez de la mitad de la pantalla)
  if (escalaModo === 'llenar') {
    const kf = Math.min(dispW / cv.width, dispH / cv.height);
    stage.style.width = (cv.width * kf / dpr) + 'px'; stage.style.maxWidth = 'none';
    return;
  }
  const k = Math.floor(Math.min(dispW / cv.width, dispH / cv.height) + (sinAire ? 0.03 : 0));
  const ancho = cv.width * k / dpr;                    // lo que mediria con factor entero, en px CSS

  // LA ESCALA ENTERA SOLO SI ES MAS GRANDE QUE LO DE ANTES. Es la regla que impide que "prolijo"
  // signifique "mas chico": en una ventana de 900 px el primer escalon entero cae en x1 —480x270,
  // la MITAD de lo que el CSS daba— y el jugador no cambiaria nitidez por eso. Medido.
  // Entonces: si el escalon entero no llega a lo que daria el CSS de siempre, se suelta la medida a
  // mano y manda el CSS. Ahi la escala vuelve a ser fraccionaria —con su hormigueo— pero el juego
  // nunca sale mas chico que como salia. En ventana grande y a pantalla completa, que es donde el
  // juego se va a jugar de verdad, el entero gana por lejos y queda pixel perfecto.
  const comoAntes = Math.min(window.innerWidth * 0.96, cv.width);   // el `min(96vw, 960px)` del CSS
  if (k < 1 || ancho < comoAntes) { stage.style.width = ''; stage.style.maxWidth = ''; return; }
  stage.style.width = ancho + 'px';
  // (el CSS de la app topa el ancho en 100vw: con la tolerancia, el x2 puede pasarse unos pixeles y se recorta)
  stage.style.maxWidth = sinAire ? 'none' : '';
}

if (typeof window !== 'undefined') {
  window.addEventListener('resize', ajustarEscala);
  // el pie es texto que se reacomoda al cambiar de idioma y mueve el alto disponible
  // el pie es texto que se reacomoda al cambiar de idioma y mueve el alto disponible. El guard de
  // re-entrada no es ceremonia: esta funcion ESCRIBE un ancho, y escribirlo dispara al observador.
  let dentro = false;
  if (window.ResizeObserver) new ResizeObserver(() => {
    if (dentro) return;
    dentro = true;
    try { ajustarEscala(); } finally { requestAnimationFrame(() => { dentro = false; }); }
  }).observe(document.body);
  ajustarEscala();
  // una pasada mas cuando la pagina termino de maquetar: al correr este modulo el pie todavia
  // puede no tener su alto final, y el primer calculo saldria con un alrededor de menos.
  window.addEventListener('load', ajustarEscala);
}

/** Rectangulo de pixeles alineado a la grilla. Es la primitiva mas usada del juego (~160 sitios):
 *  redondea para que el arte quede pegado al pixel y nunca dibuja menos de 1x1. */
export function px(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
}

/** Como `px`, pero al PIXEL REAL del buffer (1/SC de pixel de mundo): lo usan las particulas, que
 *  desde el 2/10 son granos de medio pixel (PART_* en data/tuning.js). `px` redondea al pixel de
 *  mundo y nunca baja de 1: con el, una gota de 0,5 se dibujaba igual que una de 1. */
export function pxFino(x, y, w, h, c) {
  ctx.fillStyle = c;
  ctx.fillRect(Math.round(x * SC) / SC, Math.round(y * SC) / SC, Math.max(KSC, Math.round(w * SC)) / SC, Math.max(KSC, Math.round(h * SC)) / SC);   // (lo minimo: medio pixel de mundo, como siempre)
}

/** Velo semitransparente sobre todo el mundo: la base de las pantallas de menu y de fin. */
export function panel() { ctx.fillStyle = '#0d1216b8'; ctx.fillRect(0, 0, W, H); }

// TIPOGRAFIAS DE MARCA — se eligen ACA, en una palabra por rol. Las familias candidatas estan
// declaradas en styles.css y van al empaquetado, asi que cambiar de una a otra (o volver al
// monospace de siempre) no toca el CSS ni package.json.
// Dos cosas que hay que forzar:
//   1. Una fuente que NINGUN elemento del DOM usa no se descarga; el canvas no la dispara. Por
//      eso se pide explicitamente con document.fonts.load.
//   2. Hasta que llega, `ctx.font = '26px Kirana'` no falla: cae en silencio a la fuente por
//      defecto. Por eso solo se entrega cuando ya esta lista, y mientras tanto se devuelve el
//      monospace de siempre — el texto nunca queda con una metrica rara a medio cargar.
// El juego redibuja cada cuadro, asi que en el cuadro siguiente a la carga ya sale con la buena.
// Las familias declaradas en styles.css, en dos grupos segun el papel que cumplen:
//   MARCA   (assets/fonts/)        — display: titulan, se miran. No sirven para texto corrido.
//   SIMPLES (assets/fonts/simple/) — de lectura: para el texto que hay que LEER, no mirar.
// Se cargan todas, se usen o no: tenerlas listas es lo que permite comparar una contra otra en
// pantalla sin tocar el CSS ni el empaquetado.
export const FONT_BRAND = ['Kirana', 'SpecialGothic', 'Gomarice', 'MalvinasSans', 'AirborneGP', 'JosefinSans'];
export const FONT_SIMPLE = ['Opencare', 'Vegabond', 'Kabur', 'Mayorice', 'SpecialElite', 'JustAnotherHand', 'CaveatMedium', 'FlexiVGA'];   // (la maquina de escribir, 20/12)
// assets/fonts/simple/others/ — la tanda en prueba (ver DESC_TRY en render/menus.js)
export const FONT_OTHERS = ['ShadowsTwo', 'SmoothElegant',
  'Capsmall', 'CapsmallClean', 'OperationNapalm', 'OperationNapalmItalic', 'USSRStencil'];   // la tercera tanda (13/10)
// assets/fonts/panel/ui_game/ — candidatas para los numeros de los relojes (12/10)
export const FONT_PANEL = ['CosmicSuperHuman', 'CCSuperHuman', 'Wiltype', 'Thernaly', 'Unitblock'];
const fontReady = {};
if (typeof document !== 'undefined' && document.fonts && document.fonts.load) {
  for (const fam of [...FONT_BRAND, ...FONT_SIMPLE, ...FONT_OTHERS, ...FONT_PANEL]) {
    // (5/12: con el texto de muestra con tildes y Ñ: asi carga tambien la parte de la familia que las pone — styles.css
    // Gomarice — y no solo el primer dibujo que las pida)
    document.fonts.load('32px ' + fam, 'AaÉéÑñ¡¿').then(f => { fontReady[fam] = f.length > 0; }).catch(() => { });
  }
}
/** Fuente `fam` al tamaño pedido; hasta que carga (o si `fam` es null) devuelve el monospace de
 *  siempre — el texto nunca queda con una metrica rara a medio cargar. */
// TRES LETRAS Y NADA MAS (19/12, docs/proyecto/ANALISIS_UI_PARECE_IA.md): el ESTARCIDO de los titulos y carteles
// (OperationNapalm), la de LECTURA, de palo seco como la de los paneles (SpecialGothic), y la MANO de Juan y de Mateo (Mayorice).
// Aparte quedan el logotipo (Kirana), los numeros de los relojes (NUMEROS.fam) y la frase del mapa (MalvinasSans).
// (23/12: Cochocib y GlimpR ya no van en el build, por la licencia; 'GlimpRThin' queda como nombre de rol y sale en la de lectura)
// (24/12: tampoco van Otflag Sans ni Embolism Spark, por la licencia. En su lugar, Special Gothic y Shadows Into Light Two, OFL las dos:
// styles.css las ajusta para que ocupen lo mismo, asi los tamaños del juego no cambian)
// Las que se pedian antes se traducen aca, con el factor que conserva el ancho que ocupaban: sacar un renglon la devuelve.
const FAMILIAS = {
  JustAnotherHand: ['JustAnotherHand', 1.35],
  CaveatMedium: ['CaveatMedium', 1.1],   // (20/12, "achicala u poco nomas") la mano de Juan: a igual cuerpo sale mas chica que las otras manos   // (20/12) a igual cuerpo sale tres cuartos de las otras manos
  GlimpRThin: ['SpecialGothic', 0.96], GlimpRThinItalic: ['SpecialGothic', 0.96],
  SmoothElegant: ['SpecialGothic', 1], CapsmallClean: ['SpecialGothic', 1], JosefinSans: ['SpecialGothic', 1.1],
  Gomarice: ['OperationNapalm', 0.78], AirborneGP: ['OperationNapalm', 1],
};
// …Y EL MONOSPACE DEL SISTEMA (unos 260 `ctx.font = '…px monospace'`, distinto en cada computadora) se traduce al escribir
// `font`, en cualquier lienzo: la de lectura a 1,2 — el alto de mayuscula del monospace, y un poco mas angosta, asi lo que
// entraba sigue entrando—. Sin negrita, como hasta ahora.
const MONO_K = 1.2, MONO = new Map();
const reMono = /^(?:bold |normal )?([\d.]+) ?px monospace$/;
if (typeof CanvasRenderingContext2D !== 'undefined') {
  const d = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'font');
  if (d && d.set) Object.defineProperty(CanvasRenderingContext2D.prototype, 'font', {
    configurable: true, enumerable: d.enumerable, get: d.get,
    set(v) {
      let q = v;
      if (fontReady.SpecialGothic && typeof v === 'string' && v.endsWith('monospace')) {
        q = MONO.get(v);
        if (!q) { const m = reMono.exec(v); q = m ? Math.round(m[1] * MONO_K * 100) / 100 + 'px SpecialGothic' : v; if (MONO.size < 400) MONO.set(v, q); }
      }
      d.set.call(this, q);
    },
  });
}
/** TINTA EN EL PAPEL (20/12, el autor via DEMO: "las letras cursiva escritas a mano van encima del papel y tienen qe ir como
 *  efecto escritura den papel"). La letra a mano no se pega encima como un calco: se MULTIPLICA con el papel (la veta y las manchas
 *  se ven a traves del trazo), cada letra carga un poco mas o un poco menos de tinta (fijo por letra, no titila) y el borde se
 *  corre apenas, como tinta que chupa la fibra. Sin sombra dura. Escribe con la fuente, la alineacion y el alfa que ya tenga `ctx`. */
const RGB = c => { const h = c.replace('#', ''), n = parseInt(h.length === 3 ? h.replace(/./g, d => d + d) : h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export function tinta(s, x, y, col, sem = 0, corre = 1) {   // corre: cuanto se corre la tinta en la fibra (1 = lo de siempre)
  s = String(s); if (!s) return;
  const m = /(\d+(?:\.\d+)?)px/.exec(ctx.font), q = m ? +m[1] : 10, w = ctx.measureText(s).width, al = ctx.textAlign;
  const x0 = al === 'center' ? x - w / 2 : (al === 'right' || al === 'end') ? x - w : x, k = Math.abs(ctx.getTransform().a) || 1, aire = q * 0.6 + 6 * KSC * corre / k;
  multiplica('t|' + s + '|' + x + '|' + y + '|' + col + '|' + sem + '|' + corre, x0 - aire, y - q * 1.3 - aire, x0 + w + aire, y + q * 0.5 + aire, g => tintaEn(g, s, x, y, col, sem, corre));
}
/** LO QUE SE MULTIPLICA SOBRE EL PAPEL, HORNEADO (22/12). Cada letra de `tinta` era una mezcla `multiply` con su sombra, en cada
 *  cuadro, y cada una le hace releer el lienzo a la placa: ESTADISTICAS iba a 24 cuadros por segundo. Multiplicar una por una es lo
 *  mismo que multiplicarlas juntas: `dibuja(g)` se hace UNA vez sobre un lienzo blanco (el 1 de la cuenta), en el mismo lugar
 *  exacto de la grilla de pixeles, y ese lienzo va de una sobre el papel. Se hornea recien la SEGUNDA vez que se pide igual: lo que
 *  se mueve o aparece de a poco se dibuja directo. `id` = lo que cambia el dibujo; x0..y1 = la caja que lo encierra. */
const HORNEADO = new Map(), HORNEADO_PX = 6e6;   // (como mucho 6 Mpx: 24 MB; se va lo que hace mas que no se usa)
let horneadoPx = 0;
export function multiplica(id, x0, y0, x1, y1, dibuja) {
  const m = ctx.getTransform(), X = Math.floor(m.a * x0 + m.e), Y = Math.floor(m.d * y0 + m.f), w = Math.ceil(m.a * x1 + m.e) - X, h = Math.ceil(m.d * y1 + m.f) - Y;
  if (m.b || m.c || !(m.a > 0 && m.d > 0 && w > 0 && h > 0) || w * h > 2e6 || globalThis.__sinHornear) { dibuja(ctx); return; }
  id += '|' + ctx.font + '|' + ctx.textAlign + '|' + ctx.globalAlpha + '|' + m.a + '|' + m.d + '|' + m.e + '|' + m.f;
  let c = HORNEADO.get(id);
  if (c === undefined) { if (HORNEADO.size > 900) HORNEADO.clear(), horneadoPx = 0; HORNEADO.set(id, null); dibuja(ctx); return; }
  HORNEADO.delete(id);
  if (!c) {
    c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'); ponMarcas(g);
    g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
    g.setTransform(m.a, 0, 0, m.d, m.e - X, m.f - Y); g.font = ctx.font; g.textAlign = ctx.textAlign; g.globalAlpha = ctx.globalAlpha;
    dibuja(g); horneadoPx += w * h;
    for (const [k, v] of HORNEADO) { if (horneadoPx <= HORNEADO_PX) break; HORNEADO.delete(k); if (v) horneadoPx -= v.width * v.height; }
  }
  HORNEADO.set(id, c);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'multiply'; ctx.shadowColor = 'transparent';
  ctx.drawImage(c, X, Y); ctx.restore();
}
function tintaEn(ctx, s, x, y, col, sem, corre) {
  const a0 = ctx.globalAlpha, al = ctx.textAlign, total = ctx.measureText(s).width;
  let px = al === 'center' ? x - total / 2 : (al === 'right' || al === 'end') ? x - total : x;
  const [r, g, b] = RGB(col);
  ctx.save();
  ctx.globalCompositeOperation = 'multiply'; ctx.textAlign = 'left'; ctx.fillStyle = col;
  ctx.shadowColor = `rgba(${r},${g},${b},0.4)`; ctx.shadowBlur = 1.8 * KSC * corre; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;   // el corrido de la fibra
  const k = total / Math.max(1e-6, [...s].reduce((w, c) => w + ctx.measureText(c).width, 0));   // (lo que la letra junta de a pares)
  for (let i = 0; i < s.length; i++) {
    const c = s[i], q = Math.sin((i + 1) * 12.9898 + sem * 78.233) * 43758.5453, carga = 0.66 + 0.3 * (q - Math.floor(q));
    if (c !== ' ') { ctx.globalAlpha = a0 * carga; ctx.fillText(c, px, y); }
    px += ctx.measureText(c).width * k;
  }
  ctx.restore();
}
/** EL LAPIZ DE JUAN (20/12, el autor via DEMO: "los textos de mateo seran a lapicera, los de juan a lapiz"). Lo mismo que `tinta`
 *  pero en grafito: sin corrido (el lapiz no sangra en la fibra), con GRANO (una trama de puntos de distinta carga que deja ver el
 *  papel, del color que se pida: el plano tiene sus marcas en lapiz rojo) y la PRESION de cada letra pareja-dispareja, mas suave que
 *  la de la birome porque el lapiz se lee con menos contraste. Un brillo apenas, el del grafito. `col` null = el gris del grafito. */
export const GRAFITO_LAPIZ = '#3e3d42';
const granos = new Map();
export function grano(col) {
  let pat = granos.get(col);
  if (pat) return pat;
  const c = document.createElement('canvas'); c.width = c.height = 48;
  const g = c.getContext('2d'), [r, gg, b] = RGB(col), im = g.createImageData(48, 48);
  let q = 7;
  for (let i = 0; i < 48 * 48; i++) {
    q = (q * 16807) % 2147483647; const u = q / 2147483647;
    im.data[i * 4] = r; im.data[i * 4 + 1] = gg; im.data[i * 4 + 2] = b;
    im.data[i * 4 + 3] = 255 * (u < 0.12 ? 0.35 : 0.72 + 0.28 * u);   // casi todo cargado; algun hueco donde el papel no tomo grafito
  }
  g.putImageData(im, 0, 0);
  pat = ctx.createPattern(c, 'repeat'); pat.setTransform(new DOMMatrix().scale(0.5));   // (el grano mas fino que un pixel de diseño)
  granos.set(col, pat); return pat;
}
export function lapiz(s, x, y, col = null, sem = 0) {
  s = String(s); if (!s) return;
  col = col || GRAFITO_LAPIZ;
  const a0 = ctx.globalAlpha, al = ctx.textAlign, total = ctx.measureText(s).width;
  let px = al === 'center' ? x - total / 2 : (al === 'right' || al === 'end') ? x - total : x;
  ctx.save();
  ctx.textAlign = 'left'; ctx.fillStyle = grano(col);
  const k = total / Math.max(1e-6, [...s].reduce((w, c) => w + ctx.measureText(c).width, 0));
  const xs = [];
  for (let i = 0; i < s.length; i++) {
    const c = s[i], q = Math.sin((i + 1) * 12.9898 + sem * 78.233) * 43758.5453, presion = 0.8 + 0.2 * (q - Math.floor(q));
    if (c !== ' ') { ctx.globalAlpha = a0 * presion; ctx.fillText(c, px, y); xs.push([c, px]); }
    px += ctx.measureText(c).width * k;
  }
  // el brillo del grafito: un velo claro apenas corrido hacia arriba, solo encima de lo escrito
  ctx.globalCompositeOperation = 'source-atop'; ctx.globalAlpha = a0 * 0.10; ctx.fillStyle = '#c8c8d0';
  for (const [c, x0] of xs) ctx.fillText(c, x0, y - 0.4);
  ctx.restore();
}
/** LA FAMILIA TAL CUAL, sin pasar por FAMILIAS (20/12, el autor via DEMO: "la letra EN HOMENAJE BLA BLA estaba mejor antes" y el
 *  arranque con "letra de maquinita"): para los lugares que vuelven a su letra de antes mientras el resto del mapeo espera su respuesta. */
export function fuenteCruda(fam, size) { return fontReady[fam] ? size + 'px ' + fam : size + 'px monospace'; }
export function uiFont(fam, size, weight) {
  const t = FAMILIAS[fam];
  if (t && fontReady[t[0]]) return Math.round(size * t[1] * 100) / 100 + 'px ' + t[0];
  const w = weight === undefined ? 'bold ' : weight ? weight + ' ' : '';
  return fam && fontReady[fam] ? w + size + 'px ' + fam : w + size + 'px monospace';
}

// QUE FAMILIA VA EN CADA ROL. Cambiar una es una palabra; null vuelve al monospace de siempre.
const FONTS = {
  title: 'Kirana',      // logotipo RASANTE (alternativa ya probada: 'Gomarice')
  menu: 'SpecialGothic',// nombres de las opciones del menu de modo
  desc: 'SpecialGothic',// texto corrido del menu (probadas: Opencare, Vegabond, Cochocib,
                        // Kabur, Mayorice, GlimpR thin/italic, SmoothElegant)
  label: 'GlimpRThin',  // rotulos de seccion ("ELEGI MODO DE JUEGO")
  // LA LINEA DE DETALLE DE CADA FILA de los menus (la de abajo del nombre: "BLOQUEADA · se habilita…",
  // las fechas del LIBRO DE VUELO). Operation Napalm, mayusculas de maquina de escribir de expediente,
  // elegida por el autor el 13/10 entre tres tandas; va mas chica y espaciada (ver FILA en menus.js).
  fila: 'OperationNapalm',
  // LA BIROME DE MATEO: el unico texto del juego que no lo escribe una maquina sino una persona,
  // a mano, sobre un cuaderno (registro TIERRA — ver drawCuaderno en render/screens.js).
  //
  // Se eligio MAYORICE y no la unica otra manuscrita del banco (Cochocib) por una razon que no es
  // de gusto: Cochocib NO TIENE UN SOLO ACENTO NI LA EÑE. Sin ellos, "un frio que no tiene
  // nombre" saldria con la i de una fuente y la tilde de otra —o sin tilde— en las cartas de un
  // pibe que escribe "frío", "país", "podés", "mamá" y "el jujeño" en el mismo parrafo. Mayorice
  // cubre los acentos, la eñe y los signos de apertura, y ademas es una letra de PALO IMPRENTA a
  // birome, que es como escribe un conscripto de dieciocho — no una caligrafia inglesa.
  //
  // Si algun dia entra otra manuscrita al banco: pasarle antes tools/glifos.js, que es lo que
  // encontro este agujero.
  mano: 'Mayorice',
  // LA MANO DE JUAN (20/12, el autor: "hay qe elegir una fuente para mateo y otra para juan"; primero Just Another Hand, despues
  // probo Quentin y Caveat y eligio "Caveat"): el inventor y mecanico de hoy anota a LAPIZ (ctx.js lapiz) en cursiva suelta;
  // Mateo, el conscripto del 82, sigue con la birome (`mano`). Todo lo
  // que Juan escribe a mano: las notas del plano del LIBRO (render/libro_papel.js) y la nota historica (screens.js notaHistorica)
  juan: 'CaveatMedium',
  // EL AVISO DE RADAR (11/9): la placa que entra desde la izquierda en vuelo. Letra de CARTEL DE
  // DISPLAY y no el monospace de los rotulos: es una alarma, y tiene que verse distinta a todo lo
  // que se lee tranquilo.
  aviso: 'Gomarice',
  // EL ROTULO QUE PASA VOLANDO (27/9): "RASANTE" y el nombre del avion que entra en el relevo.
  // Airborne GP —letra de carrera, inclinada y ancha— pedida por el autor para esos dos. Las otras
  // letras de arcade (la flecha IN, los carteles de fuego) siguen con la de los menus.
  rotulo: 'AirborneGP',
  // …y sus LINEAS CHICAS (27/9): "Toma el mando" arriba del nombre del avion y el piloto abajo.
  // Josefin Sans: geometrica y limpia, se lee a 12 px de mundo donde la de carrera se empasta.
  rotuloChico: 'JosefinSans',
};
/** Cambia la familia de un rol EN VIVO (sonda __fuente en game.js, para comparar candidatas sobre la
 *  pantalla real). No persiste: al recargar vuelve a lo de FONTS. */
export function probarFuente(rol, fam) { if (rol in FONTS) FONTS[rol] = fam; return FONTS[rol]; }
/** Fuente de las lineas chicas del rotulo (Josefin Sans Bold: el archivo ya es la negrita). */
export const rotuloChicoFont = size => uiFont(FONTS.rotuloChico, size, '');
/** Fuente del rotulo que pasa volando (render/rotulo.js). Sin negrita: la display ya es gruesa. */
export const rotuloFont = size => uiFont(FONTS.rotulo, size, '');
/** Fuente de los avisos de vuelo (la placa del RADAR), sin negrita: la display ya es gruesa. */
export const avisoFont = size => uiFont(FONTS.aviso, size, '');
/** EL ESTARCIDO: titulos de mision y carteles (19/12). */
export const cartelFont = size => uiFont('OperationNapalm', size, '');
/** Fuente del logotipo al tamaño pedido, con el monospace de siempre como respaldo. */
export const titleFont = size => uiFont(FONTS.title, size);
/** Fuente de los nombres de opcion del menu. OJO: el resalte de la fila se MIDE con esta misma
 *  fuente (ver drawModeSelect) — si un lado cambia y el otro no, el recuadro deja de calzar. */
export const menuFont = size => uiFont(FONTS.menu, size);
/** Fuente del texto corrido del menu (las descripciones). Sin negrita: es para LEER, no para
 *  titular, y la negrita sobre una proporcional chica empasta. Mismo cuidado que menuFont con
 *  la medicion: el resalte de la fila se mide con esta misma fuente. */
export const descFont = size => uiFont(FONTS.desc, size, '');
/** Fuente de la linea de detalle de las filas de menu (FONTS.fila), sin negrita. */
export const filaFont = size => uiFont(FONTS.fila, size, '');
/** Fuente de los ROTULOS de seccion. Sin negrita: la GlimpR es condensada y fina a proposito —
 *  el rotulo tiene que ordenar la lista, no competir con los nombres de los modos. */
export const labelFont = size => uiFont(FONTS.label, size, '');
/** LA LETRA A MANO — la birome de Mateo en las paginas del cuaderno. Sin negrita a proposito: una
 *  manuscrita engordada deja de parecer escrita y pasa a parecer un rotulo. */
export const handFont = size => uiFont(FONTS.mano, size, '');
/** LA LETRA A MANO DE JUAN (FONTS.juan): las notas del plano del LIBRO DE VUELO y la nota historica. */
export const juanFont = size => uiFont(FONTS.juan, size, '');
export const planoFont = juanFont;

/** Escribe texto ajustado a un ancho maximo, cortando entre palabras y bajando `lh` por linea.
 *  A diferencia de wrapChars (que mide en caracteres), este mide en PIXELES con la tipografia
 *  activa del contexto — por eso vive aca y no en core/util.js.
 *
 *  DEVUELVE la y de la linea siguiente. Quien apila bloques debajo (la tarjeta de MEJORAS DEL
 *  PICHON) no puede saber de antemano si la descripcion ocupo una linea o tres. */
export function wrapText(txt, x, y, maxW, lh) {
  const words = String(txt).split(' '); let line = '', yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = w + ' '; yy += lh; }
    else line += w + ' ';
  }
  ctx.fillText(line.trim(), x, yy);
  return yy + lh;
}

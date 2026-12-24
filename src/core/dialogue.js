// MOTOR DE LINEAS del modo historia (SPEC_MODO_HISTORIA §4, RF-02/03/07).
//
// La unidad de presentacion es LA LINEA, no la pantalla: una linea = lo que se muestra de una vez
// = un futuro archivo de voz (SISTEMA_DIALOGO §3). El motor tipea esa linea letra a letra, la
// completa si el jugador aprieta, y despues respeta su `hold` — el silencio obligatorio, que es
// ACTUACION y no se puede saltear (RF-07).
//
// PURO A PROPOSITO: no importa canvas, audio ni i18n. Solo `util.js` (tambien puro). Asi lo prueba
// `npm run unit` con node, sin navegador — la parte de la historia que tiene que ser exacta (los
// holds) es justamente la que se puede medir sin mirar la pantalla.
//   - el que dibuja lee este store (render/screens.js)
//   - el que suena y el que decide a donde ir despues los maneja game.js con las señales que
//     devuelven stepDialogue()/pressDialogue() — los sistemas no llaman "hacia arriba".
import { wrapChars } from './util.js';
import { duraEsquema, letrasEsquema } from './esquema.js';   // (puro tambien)

// Velocidad del tipeo. El spec pide ~30 cps (RF-02) y ahi estuvo hasta el 27/8; jugado, 30 va
// DEMASIADO rapido — la linea termina antes de que el ojo la alcance y el tipeo deja de ser una
// puesta en escena para volverse un obstaculo. A la mitad, 15 cps, se lee al ritmo en que se
// escribe, que es de lo que se trata.
//
// Es la unica perilla del ritmo del texto: la usan el dialogo, la acotacion y el retraso entre
// las dos, asi que tocar este numero los mueve a los tres juntos y no se desincronizan.
export const TYPE_CPS = 20;
// AUTO-AVANCE (RF-03, apagado por defecto): segundos que queda una linea si nadie toca nada.
// La formula es de SISTEMA_DIALOGO: 12 caracteres por segundo es LENTO a proposito (el estandar
// de subtitulado tolera 17) y el minimo evita que un "Sesenta y uno." pase como un parpadeo.
export const AUTO_MIN = 1.6, AUTO_CPS = 12;
// ancho de renglon en caracteres (espacio de DISEÑO 320x180, ver ARQUITECTURA)
// 68 y no 52 (27/8): el ancho de renglon es LA perilla del alto de la caja de dialogo — la caja
// mide lo que miden sus renglones, asi que meter mas caracteres por renglon la achica de verdad,
// mientras que recortar el padding gana cuatro pixeles y aprieta el texto contra el borde. Con el
// cuerpo en 6 px entran 68 caracteres al lado del busto sin tocar el borde derecho.
export const WRAP_BODY = 68;

/** EL STORE de la historia. Identidad estable: se MUTA, nunca se reasigna (convencion 1). */
export const dlg = {
  seq: [],        // escenas de la secuencia en curso
  si: 0,          // indice de escena
  li: 0,          // indice de linea DENTRO de la escena
  t: 0,           // reloj de la linea actual (se reinicia en cada linea)
  tDone: 0,       // instante de `t` en que la linea quedo completa (arranca el hold)
  seqT: 0,        // reloj de la secuencia entera (lo usa la gracia anti-salteo de game.js)
  sceneT: 0,      // reloj de la ESCENA en curso: anima la entrada de la caja VN (sube de abajo)
  typed: 0,       // caracteres ya tipeados de la linea
  accTyped: 0,    // ...y de la acotacion, que se escribe ANTES (ver ACC_PAUSA)
  done: false,    // la linea termino de tipearse
  tEsq: null,     // instante de `t` en que arranca el dibujo de la hoja (`ln.esquema`, core/esquema.js); null = todavia no
  tLuego: null,   // instante de `t` en que entra lo que se dice DESPUES de la linea (`ln.luego`); null = todavia no
  luego: 0,       // caracteres ya tipeados de eso
  wrap: [],       // la linea partida en renglones, para el render
  lang: 'es',
  auto: false,    // auto-avance (RF-03): apagado por defecto
};

/** Escena actual, o null si la secuencia esta vacia / terminada. */
export function scene() { return dlg.seq[dlg.si] || null; }
/** Linea actual, o null (una escena puede no tener ninguna: la tarjeta de nivel sin objetivo). */
export function line() { const s = scene(); return s && s.lineas ? s.lineas[dlg.li] || null : null; }

/** Texto de una linea en el idioma activo. `en` vacio cae a `es` (regla D3, ya existente en el
 *  juego); `txt` es el atajo del adaptador de pantallas viejas, que ya viene resuelto. */
export function txtOf(ln) {
  if (!ln) return '';
  if (ln.txt != null) return ln.txt;
  // LA LINEA QUE NOMBRA UN MANDO (5/12, el autor: "si se esta usando el teclado, que hablen de teclado"): `kb` es la
  // variante del teclado; la de siempre (`es`/`en`) es la del joystick, con los nombres del mando que este enchufado
  // (8/12, revision de Steam: "Tutorial dialogue ... remain in Spanish after changing game language to English") el
  // idioma es el ACTIVO del juego (`usarIdioma`), no el que guardo el ultimo startSeq: el tutorial y la radio en vuelo
  // dicen lineas sin pasar por startSeq, y quedaban en el 'es' de arranque aunque el juego estuviera en ingles
  const lang = idioma ? idioma() : dlg.lang;
  if (ln.kb && mando) {
    if (!mando.pad()) { const k = ln.kb[lang] || ln.kb.es || ''; return mando.tec ? mando.tec(k) : k; }   // (24/12: con la mano en el mouse, lo del mouse)
    return mando.txt(ln[lang] || ln.es || '');
  }
  return ln[lang] || ln.es || '';
}
// el idioma activo (game.js le pasa getLang de core/i18n: este modulo no importa i18n, sigue puro)
let idioma = null;
export function usarIdioma(f) { idioma = f; }
// quien dice si hay joystick y como se llaman sus botones (game.js le pasa core/input: este modulo no lee el input)
let mando = null;
export function usarMando(pad, txt, tec) { mando = { pad, txt, tec }; }

// TECHO DEL SILENCIO (decision del autor, 19/8/2026 — jugando el guion de M1).
//
// Los `hold` del guion llegan hasta 4 s y eran, por diseño, "la actuacion": el silencio despues de
// una linea era el unico recurso que tiene un juego sin voces para actuar una pausa
// (SISTEMA_DIALOGO). Jugado, la espera se siente MUERTA — no leida como pausa dramatica sino como
// que el juego se colgo. Asi que el silencio se recorta acá, en UN lugar, y no borrando los holds
// del guion: los datos siguen diciendo cuanto dura cada pausa (la intencion del director queda
// escrita) y esta perilla decide cuanto de eso se respeta en pantalla. Subirla a 4 devuelve el
// diseño original sin tocar una sola linea de contenido.
//
// El recorte vale para el TIEMPO y para el INPUT a la vez: si la tecla se habilitara antes de que
// aparezca el cartel —o al reves— el prompt estaria mintiendo.
export const HOLD_MAX = 1;

// LA ACOTACION SE TIPEA ANTES QUE EL DIALOGO, y despues hay una pausa para leerla.
//
// Antes aparecia ENTERA de golpe, junto con la primera letra de lo que el personaje dice: los dos
// textos nacian al mismo tiempo y el ojo no sabia cual leer primero. Pero son consecutivos —
// «se levanta y atiende» pasa ANTES de «¿Para quien?...»— asi que ahora la caja los muestra en el
// orden en que ocurren: primero el NOMBRE (que ya estaba desde el cuadro 0), despues la ACCION
// tipeandose, una pausa, y recien ahi el dialogo.
//
// La pausa es corta a proposito: una acotacion son cinco o seis palabras, no un parrafo, y si el
// silencio se estira se siente igual que el hold largo que ya hubo que recortar (ver HOLD_MAX).
export const ACC_PAUSA = 0.55;

/** Segundos que faltan de silencio obligatorio. > 0 = el avance esta cerrado (RF-07). */
export function holdLeft() {
  const ln = line();
  if (!dlg.done || !ln) return 0;
  return Math.max(0, Math.min(ln.hold || 0, HOLD_MAX) - (dlg.t - dlg.tDone));
}
/** ¿Se puede avanzar? Es tambien lo que decide si se dibuja la flecha de "seguir". */
export function canAdvance() { return dlg.done && holdLeft() <= 0; }

/** Segundos desde que el avance quedo HABILITADO (0 si todavia no lo esta).
 *
 *  Lo necesita el render para que el parpadeo del cartel arranque cuando el cartel aparece. Vive
 *  acá y no allá porque depende del techo del silencio: el render tendria que rehacer la misma
 *  cuenta —y el dia que HOLD_MAX cambie, una de las dos copias se olvida. */
export function sinceReady() {
  const ln = line();
  if (!dlg.done || !ln) return 0;
  return Math.max(0, (dlg.t - dlg.tDone) - Math.min(ln.hold || 0, HOLD_MAX));
}

/** Cuanto dura una linea sola, con auto-avance encendido (RF-03). */
export function autoSecs(chars, hold, accion) {
  // `accion` opcional: sin sumarla, el auto-avance de la radio cortaria la linea antes de que
  // termine de escribirse la acotacion que va adelante.
  const acc = accion ? accion.length / TYPE_CPS + ACC_PAUSA : 0;
  return Math.max(AUTO_MIN, chars / AUTO_CPS) + acc + (hold || 0);
}

/** Arranca una secuencia de escenas. `lang` resuelve es/en por linea sin importar i18n. */
export function startSeq(scenes, lang) {
  dlg.seq.length = 0;
  for (const s of scenes || []) dlg.seq.push(s);
  dlg.si = 0; dlg.seqT = 0; dlg.lang = lang || 'es';
  startScene();
}
function startScene() { dlg.li = 0; dlg.sceneT = 0; startLine(); }
/** Lo que la linea ACOTA (que esta haciendo), o '' si no acota nada. */
export function accionDe(ln) { return (ln && ln.accion) || ''; }

/** Segundos que tarda la acotacion en escribirse, mas su pausa de lectura. 0 si no hay. */
function retrasoAccion(ln) {
  const a = accionDe(ln).length;
  return a ? a / TYPE_CPS + ACC_PAUSA : 0;
}

// LA TARJETA DE MISION SE ARMA EN ORDEN (autor, 16/10): primero el titulo, DE A UNA PALABRA (cada
// una con su beep, en game.js), y recien despues se tipea la linea blanca de abajo. Es la misma idea
// que la acotacion: el reloj del texto arranca despues. Vale solo para la PRIMERA linea de la tarjeta
// —el titulo se arma una vez— y un toque lo completa todo de golpe, como siempre (RF-02).
export const TARJETA_ESPERA = 0.35;   // pantalla quieta antes de la primera palabra
export const TARJETA_PALABRA = 0.28;  // entre palabra y palabra
export const TARJETA_PAUSA = 0.5;     // titulo completo → primera letra de abajo
/** Las palabras del titulo de una escena TARJETA ([] si no es tarjeta o no tiene titulo). */
export function palabrasTitulo(sc) {
  return sc && sc.tipo === 'TARJETA' && sc.titulo ? String(sc.titulo).split(/\s+/).filter(Boolean) : [];
}
/** Segundos que tarda en armarse el titulo de la tarjeta antes de que se tipee la linea. */
function retrasoTitulo() {
  const n = palabrasTitulo(scene()).length;
  return n && dlg.li === 0 ? TARJETA_ESPERA + (n - 1) * TARJETA_PALABRA + TARJETA_PAUSA : 0;
}
/** Cuantas palabras del titulo se ven ya. Todas si no es la primera linea o si ya se completo. */
export function palabrasVisibles() {
  const n = palabrasTitulo(scene()).length;
  if (!n || dlg.li > 0 || dlg.done || dlg.typed > 0) return n;
  if (dlg.t < TARJETA_ESPERA) return 0;
  return Math.min(n, 1 + Math.floor((dlg.t - TARJETA_ESPERA) / TARJETA_PALABRA));
}

function startLine() {
  const ln = line(), txt = txtOf(ln);
  dlg.t = 0; dlg.tDone = 0; dlg.typed = 0; dlg.accTyped = 0; dlg.tEsq = null; dlg.tLuego = null; dlg.luego = 0;
  dlg.done = !txt;                  // una linea vacia (o una escena sin lineas) ya esta "completa"
  dlg.wrap.length = 0;
  // LOS SALTOS DE LINEA (26/11, el autor: "usa el recurso de separar, saltos de linea"): cada '\n' corta el renglon y
  // '\n\n' deja uno en blanco. El '\n' cuenta como un caracter, igual que el espacio que se come el wrap
  for (const parte of String(txt).split('\n')) {
    const ws = wrapChars(parte, (ln && ln.wrap) || WRAP_BODY);
    if (!ws.length) ws.push('');
    for (const w of ws) dlg.wrap.push(w);
  }
}

// LO QUE SE DICE DESPUES, EN LA MISMA HOJA (22/12, el autor, sobre Juan en LO QUE PASÓ: "ponelo abajo y como dialogo adicional a la
// card"): `ln.luego` = { es, en } se tipea cuando la linea termino, tras una pausa, y la linea recien queda completa con los dos. Un
// toque completa todo junto y el siguiente avanza, como siempre
export const LUEGO_PAUSA = 0.8;
const idiomaYa = () => (idioma ? idioma() : dlg.lang);
export function luegoDe(ln) { return (ln && ln.luego && (ln.luego[idiomaYa()] || ln.luego.es)) || ''; }

/** Avanza el reloj. Devuelve 'auto' el cuadro en que el auto-avance pide pasar de linea (game.js
 *  decide: es el mismo camino que un toque del jugador). */
export function stepDialogue(dt) {
  dlg.seqT += dt; dlg.t += dt; dlg.sceneT += dt;
  const ln = line(), n = txtOf(ln).length;
  const na = accionDe(ln).length, retraso = retrasoAccion(ln) + retrasoTitulo();
  dlg.accTyped = Math.min(na, Math.floor(dlg.t * TYPE_CPS));
  if (!dlg.done) {
    // el reloj del dialogo arranca DESPUES de la acotacion y de su pausa
    dlg.typed = Math.min(n, Math.floor(Math.max(0, dlg.t - retraso) * TYPE_CPS));
    // EL DIBUJO DE LA HOJA (22/12) arranca con la primera letra y la linea no esta completa hasta que termino
    if (ln && ln.esquema && dlg.tEsq === null && (dlg.typed > 0 || !n)) dlg.tEsq = dlg.t + 0.2;
    if (dlg.typed >= n && (!ln || !ln.esquema || dlg.t - dlg.tEsq >= duraEsquema(ln.esquema, idiomaYa()))) {
      const n2 = luegoDe(ln).length;
      if (n2 && dlg.tLuego === null) dlg.tLuego = dlg.t + LUEGO_PAUSA;
      if (n2) dlg.luego = Math.min(n2, Math.floor(Math.max(0, dlg.t - dlg.tLuego) * TYPE_CPS));
      if (dlg.luego >= n2) { dlg.done = true; dlg.tDone = dlg.t; }
    }
    return null;
  }
  if (holdLeft() > 0) return null;                       // el silencio corre: nada mas pasa aca
  // (16/12, el autor via DEMO) los renglones cuentan uno menos, como en la radio (core/radioVN.js durDe): el de dos dura lo que uno
  // lleno, el de tres lo que hoy dos llenos. Nunca antes de terminar de escribirse (esto corre con la linea ya completa)
  // …y como el de dos tarda mas en ESCRIBIRSE, se le deja al menos la lectura que le queda al de uno despues del tipeo
  const cols = (ln && ln.wrap) || WRAP_BODY, nR = Math.min(n, Math.max(1, dlg.wrap.length - 1) * cols), n1 = Math.min(n, cols);
  const lee = autoSecs(n1, 0) - n1 / TYPE_CPS;
  // (con algo dicho despues, se le deja leer eso desde que se termino de escribir)
  const n2 = luegoDe(ln).length;
  if (dlg.auto && ln && ln.esquema && dlg.t - dlg.tDone < autoSecs(letrasEsquema(ln.esquema, idiomaYa()), ln.hold) / 2) return null;
  if (dlg.auto && n2 && dlg.t - dlg.tDone < autoSecs(n2, ln.hold) - n2 / TYPE_CPS) return null;
  if (dlg.auto && dlg.t >= Math.max(autoSecs(nR, ln && ln.hold), n / TYPE_CPS + lee + Math.min((ln && ln.hold) || 0, HOLD_MAX))) return 'auto';
  return null;
}

/** La linea entera de golpe, con lo que se dice despues. */
function completar() {
  dlg.typed = txtOf(line()).length; dlg.luego = luegoDe(line()).length;
  if (dlg.luego && (dlg.tLuego === null || dlg.tLuego > dlg.t)) dlg.tLuego = dlg.t;
  dlg.tEsq = -1e6;                                       // (el dibujo, entero)
  dlg.done = true; dlg.tDone = dlg.t;
}

/** Un toque del jugador. Devuelve que hizo:
 *   'complete' = termino el tipeo de golpe · 'next' = paso a la linea siguiente
 *   'scene'    = paso a la escena siguiente · 'end' = se acabo la secuencia (lo resuelve game.js)
 *   null       = SE IGNORO, porque esta corriendo un `hold` (RF-07: el silencio no se saltea). */
export function pressDialogue() {
  if (!dlg.done) {                                       // completar, NUNCA saltear (RF-02)
    completar();
    return 'complete';
  }
  if (holdLeft() > 0) return null;
  return advance();
}

/** Pasa a la linea/escena siguiente sin pedir permiso (lo usa el auto-avance y lo usara el skip). */
export function advance() {
  const s = scene();
  if (s && s.lineas && dlg.li + 1 < s.lineas.length) { dlg.li++; startLine(); return 'next'; }
  if (dlg.si + 1 < dlg.seq.length) { dlg.si++; startScene(); return 'scene'; }
  return 'end';
}

/** VOLVER A LA LINEA ANTERIOR. Existe por un motivo chico y muy real: el texto se avanza solo
 *  apretando, y una tecla de mas se come una linea que no llegaste a leer. Sin vuelta atras la
 *  unica salida es rejugar la mision entera para leer una frase.
 *
 *  RETROCEDE HASTA EL PRIMER RENGLON DE LA SECUENCIA, cruzando de escena si hace falta: el limite
 *  del jugador es "lo que vi en esta tanda", no "lo que vi en esta pantalla", y frenar en el borde
 *  de la escena obligaria a saber donde empieza y termina cada una — que es justo lo que el
 *  jugador no tiene por que saber.
 *
 *  La linea a la que se vuelve arranca YA ESCRITA (no se re-tipea): quien vuelve es porque quiere
 *  LEER, y verla aparecer letra por letra otra vez seria hacerlo esperar por algo que ya paso.
 *
 *  Devuelve 'back' si se movio, o null si ya estaba en la primera. */
export function backDialogue() {
  if (dlg.li > 0) { dlg.li--; } else if (dlg.si > 0) {
    dlg.si--;
    const prev = dlg.seq[dlg.si];
    dlg.li = Math.max(0, ((prev && prev.lineas) || []).length - 1);
    dlg.sceneT = 99;                          // la escena anterior ya entro: no se re-anima
  } else return null;
  startLine();
  completar();                                // ya escrita: se vuelve para leer, no para esperar
  return 'back';
}

// ---------- adaptador de las pantallas VIEJAS de strings.js ----------
// La campaña ya escrita vive como {title, paras[], img, style, level, obj} (v0.0.1). El motor no
// entiende ese formato — lo traduce este adaptador, asi el guion existente sigue andando sin
// tocar una sola linea de texto y sin dos motores en paralelo. El contenido nuevo se escribe
// directamente en el modelo de escena (data/story.js).

// 'PUMA: pegado al agua...' → habla PUMA. Solo cuenta como nombre un prefijo CORTO y EN MAYUSCULAS:
// asi "Viejo: llegamos" (el cuaderno de Mateo, que es narracion) no se confunde con un hablante.
const SPEAKER = /^([A-ZÁÉÍÓÚÑÜ][A-ZÁÉÍÓÚÑÜ0-9 .'-]{0,15}):\s+/;
export function splitSpeaker(raw) {
  const m = SPEAKER.exec(raw || '');
  if (!m) return { personaje: null, txt: raw || '' };
  return { personaje: m[1].trim(), txt: raw.slice(m[0].length) };
}

// `style` de las pantallas viejas → tipo de escena del spec (§2). Sin estilo es una pantalla de
// dialogo/narracion = VN; la tarjeta previa al nivel no es ninguno de los cuatro tipos y se marca
// TARJETA (ver "Divergencias" del spec).
const STYLE_TIPO = { tierra: 'TIERRA', carta: 'CARTA' };

// CARA por defecto de cada hablante (el retrato neutro de RETRATOS §4) para el guion viejo, que
// no trae `cara` por linea. Con la cara puesta la caja VN dibuja el busto: el retrato real si
// existe assets/portraits/<cara>.png, y si no un placeholder de silueta (el MOCK pedido el 6/8 —
// asi la caja se ve completa hoy, sin un solo asset). Los que por canon NO llevan cara (Norma,
// el Colorado en aire, la radio, la Chancha) no estan en el mapa → cara null → solo nombre (D4).
// Cuando el guion se pase al modelo de escena con `cara` por linea, este mapa deja de decidir.
// LOS IDS SALEN DE tools/hacer_prompts_retratos.py, que es quien nombra los archivos que se
// generan. `python3 tools/hacer_prompts_retratos.py --ids` lista los 72 validos.
//
// ⚠ ESTE MAPA SE DESINCRONIZA EN SILENCIO. Un id que no existe no da error: portraitImg() no
// encuentra el archivo, cae al placeholder de silueta, y la caja se ve igual de "bien" que si
// faltara el asset. Ya paso una vez —cinco de estas doce entradas apuntaban a nombres viejos
// (puma_reglamentario, vasco_cerrado, turco_grunon, condor_parlante)— y no se noto hasta mirar
// la pantalla y preguntarse por que no aparecian los retratos. Si se toca el generador, se
// vuelve a correr `--ids` y se compara contra esta lista.
const CARA_NEUTRA = {
  'TERO': 'tero_neutro', 'ESTEBAN': 'tero_neutro', 'PILOTO': 'tero_neutro',
  'PUMA': 'puma_neutro',
  'GITANO': 'gitano_neutro',                                  // su neutro ES la sonrisa (celda 1)
  'VASCO': 'vasco_neutro',
  'PICHON': 'pichon_neutro', 'PICHÓN': 'pichon_neutro',
  'TURCO': 'turco_neutro', 'EL TURCO': 'turco_neutro',
  'MATEO': 'mateo_neutro',
  'CONDOR': 'condor_reposo', 'CÓNDOR': 'condor_reposo',       // el parlante: la maquina no tiene cara
  'NORMA': 'norma_neutro',
  'COLORADO': 'colorado_neutro', 'EL COLORADO': 'colorado_neutro',
  'CLARIBEL': 'claribel_neutro',
};

// (Aca vivia CARA_ESCENA, la tabla de excepciones por escena — «en el arroyo, Esteban tiene
// treinta y Mateo ocho». Se fue el 24/8 cuando el guion se mudo a data/story.js: ahora la cara
// va escrita en la linea, al lado del texto que la necesita, y una excepcion deja de ser una
// excepcion. Este mapa de abajo queda SOLO para el adaptador del guion viejo.)

// numeracion de linea: de 10 en 10 y a tres digitos (010, 020…), como manda la regla D1 — asi
// entra una linea nueva en el medio sin renumerar ni pisar un ID que ya se uso.
const lineNo = i => String((i + 1) * 10).padStart(3, '0');

/** Convierte UNA pantalla vieja en una escena del modelo nuevo. `id` es el que le toca en la
 *  secuencia (STORYM1_3): los IDs `MNN_ESCENA_###` de verdad llegan cuando el guion se reescriba
 *  en el modelo de escena — estos son estables mientras el orden de las pantallas no cambie. */
export function sceneFromScreen(sc, id) {
  if (!sc) return { id, tipo: 'VN', lineas: [] };
  if (sc.level) {
    // TARJETA de nivel: el titulo es el nombre de la mision (fijo arriba) y el objetivo es la
    // unica linea tipeable. Sin objetivo queda una escena de cero lineas, que el motor banca.
    return { id, tipo: 'TARJETA', titulo: sc.level, img: sc.img,
             lineas: sc.obj ? [{ id: `${id}_${lineNo(0)}`, personaje: null, cara: null, txt: sc.obj, hold: 0 }] : [] };
  }
  const lineas = (sc.paras || []).map((p, i) => {
    const { personaje, txt } = splitSpeaker(p);
    // FALTA `hold` en todo el guion viejo: no se inventa (spec §8.3) — cae a 0 y queda anotado
    // en "Divergencias". Los holds de verdad llegan al pasar cada escena al modelo nuevo.
    const cara = personaje ? CARA_NEUTRA[personaje] || null : null;
    return { id: `${id}_${lineNo(i)}`, personaje, cara, txt, hold: 0 };
  });
  return { id, tipo: STYLE_TIPO[sc.style] || 'VN', titulo: sc.title, img: sc.img, style: sc.style, lineas };
}

/** Toda una secuencia vieja (`STRINGS.es.storyM1`) al modelo de escena. */
export function seqFromScreens(list, key) {
  return (list || []).map((sc, i) => sceneFromScreen(sc, (key || 'SEQ').toUpperCase() + '_' + (i + 1)));
}

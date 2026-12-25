// LOS CARTELES DEL CENTRO, dibujados (19/12; el turno, en core/letrero.js): cada uno con su rotulo de siempre (render/rotulo.js), RASANTE
// con la letra del logo, y la ZONA DE RADAR tipeada en la letra del ZONA LIBRE DE RADAR (render/hud.js letrasAviso), mas grande.
import { ctx, W, H, U, SC, filaFont } from './ctx.js';
import { P } from '../data/palette.js';
import { tipeo, LETRERO, debajoDe, PEGADO } from '../core/letrero.js';
import { drawRotuloVuelo, drawRotuloSobrecarga, anchoRotulo, ROTULO_T, ROTULO_PAR, ROTULO_ESCAPE, ROTULO_CONC_MAX } from './rotulo.js';
import { placasHud, slotDer, VOZ_DER, cajaAvionHud, cajaMuerteHud } from './hud.js';
import { enCabina } from '../core/cabina.js';

/** ZONA DE RADAR: el color, el cuerpo de la letra (pantalla de 480x270) y el minimo si falta ancho. */
const RADAR_COL = '#7dff8a', RADAR_TAM = 21, RADAR_MIN = 14;
/** La altura de siempre y, los del tiro, mas abajo (entre el buque y el avion). */
const CENTRO = H * 0.3, CENTRO_TIRO = CENTRO + Math.round(H * 0.15);
/** TODOS DEBAJO DEL AVION (20/12, el autor via DEMO, sobre el ¡ESTALLÓ! encima de la isla del Invincible: "bajalo sino", "y pone todos
 *  los carteles por ahi", "total se leen"): entre el avion y el tablero, para que no tapen el blanco en el horizonte. En CABINA (la vista
 *  de LAS ISLAS) no: ahi abajo esta el panel de instrumentos, y siguen a la altura de siempre. */
const CENTRO_BAJO = Math.round(H * 0.64);
/** Cuanto se agranda cada cartel del centro en el rediseño (ver drawLetrero). */
const LETRERO_K = { tiro: 0.52, escapa: 4 / 3, proximo: 4 / 3, relevo: 4 / 3, momentum: 4 / 3 };
/** …y sus lineas chicas (la del relevo, "Próximo piloto…", quedo en 12) y MÁXIMA, el segundo renglon de CONCENTRACIÓN. */
const SUB_K = { tiro: 0.68 }, MAXIMA_K = 7 / 6;
/** LOS DE LA BOMBA, UN TERCIO MAS CHICOS Y PEGADOS DEBAJO DEL AVION (24/12, el autor via DEMO: "achicalos 1/3 y ponelos un poco mas arriba casi
 *  centro un poco mas abajo demi avion"; nacio en ¡LE ERRASTE! y despues "Sí, todos iguales"). El tamaño: el `tiro` de LETRERO_K y SUB_K.
 *  (25/12, el autor: "reducir el tamaño del texto y mostrarlo en vez de contarlo"): de 8/9 a 0,52; lo muestra la caida en camara lenta (render/caida_bomba.js) */
const vaCerca = l => l.id === 'tiro';
const pref = id => enCabina() ? (id === 'tiro' ? CENTRO_TIRO : CENTRO) : CENTRO_BAJO;

/** Lo que hay en pantalla: las placas del tablero y la caja del dialogo. */
const cajas = () => {
  const v = placasHud().map(p => ({ x0: p.x * U, x1: (p.x + p.w) * U, y0: p.y * U, y1: (p.y + p.h) * U }));
  if (performance.now() - slotDer.t < 120 && slotDer.cx != null) v.push({ x0: (slotDer.cx - slotDer.w / 2) * U, x1: (slotDer.cx + slotDer.w / 2) * U, y0: VOZ_DER.Y * U, y1: slotDer.abajo * U });
  // (21/12) la caja de la muerte (TE ELIMINÓ UN / SIDEWINDER): el relevo que sale con ella no la pisa
  const cm = cajaMuerteHud; if (performance.now() - cm.t < 120) v.push({ x0: cm.x0 * U, x1: cm.x1 * U, y0: cm.y0 * U, y1: cm.y1 * U });
  return v;
};
/** El ancho libre a la altura [y0, y1], entre la placa mas cercana de cada lado. */
function libre(y0, y1, v) {
  let a = 8, b = W - 8;
  for (const p of v) {
    if (p.y1 < y0 || p.y0 > y1) continue;
    if (p.x1 < W / 2) a = Math.max(a, p.x1 + 8); else if (p.x0 > W / 2) b = Math.min(b, p.x0 - 8);
  }
  return { a, b };
}
/** LA ALTURA QUE NO TAPA NADA (19/12, el autor via DEMO: el ¡ESCAPA! caia sobre el avion): la mas cercana a `pref` donde el letrero
 *  —`arriba` y `abajo` de su renglon, `w` de ancho— no toca ni las cajas del tablero ni el avion. Cada letrero elige al salir y se
 *  queda ahi; si despues el avion se le mete abajo, elige de nuevo y va en un deslizamiento corto, sin saltar. */
const SITIO = { AIRE: 6, ROCE: 1, TECHO: 46, PISO: H * 0.74, CORRE: 14, BAJO: 14 };   // BAJO: lo que cuesta mas ir debajo que arriba
let sitio = null;   // { t0, meta, y, ult }
function altura(l, pref, arriba, abajo, w, v, cerca = false) {
  const av = letreroCaja.avion = cajaAvionHud(), obst = av ? v.concat([av]) : v;
  const toca = (y, m) => obst.some(p => p.x0 < W / 2 + w / 2 + m && p.x1 > W / 2 - w / 2 - m && p.y1 > y - arriba - m && p.y0 < y + abajo + m);
  const busca = m => {
    let mejor = null, costo = Infinity;
    for (let y = SITIO.TECHO + arriba; y <= SITIO.PISO - abajo; y++) {
      const c = Math.abs(y - pref) + (enCabina() && av && y > (av.y0 + av.y1) / 2 ? SITIO.BAJO : 0);
      if (c < costo && !toca(y, m)) { mejor = y; costo = c; }
    }
    return mejor;
  };
  const ahora = performance.now();
  // (¡IMPACTÓ! y lo que paso despues, uno atras del otro: el segundo sale en el lugar del primero, sin salto)
  const t0 = l.llega + '|' + l.txt, sigue = cerca && sitio && sitio.cerca && ahora - sitio.ult < 250;
  if (!sitio || (sitio.t0 !== t0 && !sigue)) sitio = { t0, cerca, meta: null, y: null, ult: ahora };
  sitio.t0 = t0;
  // (el pegado al avion: en la cabina no hay avion que mirar y va como los demas)
  if (cerca && av && !enCabina()) {
    const libre = y => !v.some(p => p.x0 < W / 2 + w / 2 && p.x1 > W / 2 - w / 2 && p.y1 > y - arriba && p.y0 < y + abajo);
    const y = debajoDe(av, sitio.meta, { arriba, abajo, techo: SITIO.TECHO, centro: Math.round(H * 0.5), piso: SITIO.PISO, libre });
    if (y != null) sitio.meta = y;
  }
  else if (sitio.meta == null || toca(sitio.meta, SITIO.ROCE)) sitio.meta = busca(SITIO.AIRE) ?? busca(SITIO.ROCE) ?? sitio.meta ?? pref;
  if (sitio.y == null) sitio.y = sitio.meta;
  sitio.y += (sitio.meta - sitio.y) * (1 - Math.exp(-Math.min(0.1, (ahora - sitio.ult) / 1000) * SITIO.CORRE));
  sitio.ult = ahora;
  // …y mientras se desliza, el avion que baja (o sube) lo empuja: no lo tapa ni un cuadro
  if (cerca && av && !enCabina() && sitio.meta > (av.y0 + av.y1) / 2 && sitio.y > (av.y0 + av.y1) / 2) sitio.y = Math.min(Math.max(sitio.y, av.y1 + PEGADO.ROCE + arriba), Math.max(sitio.y, sitio.meta));
  return Math.round(sitio.y);
}
/** Donde quedo el ultimo (pruebas y el ESQUIVADO, que se corre de ahi): { x, y, w, h } en pantalla, o null; y el avion que esquivo. */
export const letreroCaja = { v: null, avion: null };
/** Dibuja `l` (lo que devuelve el turno). */
export function drawLetrero(l) {
  letreroCaja.v = null;
  if (!l || !l.txt) return;
  if (l.id === 'radar') return zonaDeRadar(l);
  // EL ROTULO DE SIEMPRE, comprimido a lo que dura; solo se corre de altura para no tapar el avion ni el dialogo
  const { estilo = 'hielo', sub = null, sobrecarga = null, logo = false } = l, t = l.t * ROTULO_T / l.dura;
  // UN TERCIO MAS GRANDES EN EL REDISEÑO (21/12, PRUEBA, el autor via DEMO: "FALLASTE, NOMBRE RELEVO, ESCAPA NO IMPACTO Y ESTALLO
  // mas grandes? 1/3 mas grandes?"): el estarcido es angosto y a igual cuerpo se leia mas chico que en main. Sus lineas de abajo
  // (CAYÓ AL AGUA, PRÓXIMO BLANCO, "Próximo piloto…") en la misma proporcion: 12 → 16. CONCENTRACIÓN y el resto, como estaban.
  // (21/12, el autor despues de verlo: "vamos con esta version solo qe no impacto en el mismo tamaño que estalló y con el
  // letter-spacing un poco mas grande", "Proximo piloto... mas chico como la primera version", "Concentracion maxima mas grande"
  // y "maxima tambien pero menos"): ¡NO IMPACTÓ! (el unico 'tiro' a ROTULO_PAR) sube al cuerpo de ¡ESTALLÓ!, con aire entre
  // letras; la linea chica del relevo vuelve a 12; CONCENTRACIÓN un tercio mas y MÁXIMA (ROTULO_CONC_MAX) un sexto
  // (21/12, el autor: "escapa mas grande como no impacto, proximo blanco mas chico, fallaste como no impacto tambien"):
  // ¡ESCAPA! y ¡FALLASTE! tambien al cuerpo de ¡ESTALLÓ! con el aire entre letras; PRÓXIMO BLANCO vuelve a su 12
  const noImp = (l.id === 'tiro' && l.tam === ROTULO_PAR) || l.id === 'escapa' || l.id === 'proximo', cerca = vaCerca(l), K = l.id === 'momentum' && !sobrecarga ? 1 : LETRERO_K[l.id] || 1;   // (la CONCENTRACIÓN sola, como estaba)
  const tam = noImp ? Math.round(ROTULO_ESCAPE * K) : Math.round((l.tam || 0) * K), esp = noImp ? Math.round(tam * 0.08) : 0;
  const subK = SUB_K[l.id] || 1, subTam = sub && subK !== 1 ? Math.round((l.subTam || 12) * subK) : (l.subTam || 0);
  const tam2 = sobrecarga ? Math.round(ROTULO_CONC_MAX * MAXIMA_K) : 0;
  const arriba = logo ? 15 : sobrecarga ? Math.round(22 * K) : Math.round(tam * 0.62) + 2, abajo = logo ? 15 : sobrecarga ? Math.round(20 * MAXIMA_K) : Math.round(tam * 0.5) + (sub || cerca ? Math.round(16 * subK) : 2);   // (los de la bomba guardan siempre el lugar de la linea chica: el que sigue la trae)
  const w = Math.max(logo ? 190 : anchoRotulo(l.txt, estilo, tam) + esp * l.txt.length, sobrecarga ? Math.round(110 * K) : 0, sub ? sub.length * 6 * (subTam || 12) / 12 : 0);
  const y = altura(l, pref(l.id), arriba, abajo, w, cajas(), cerca);
  ctx.save(); ctx.translate(0, y - CENTRO);
  if (sobrecarga) drawRotuloSobrecarga(l.txt, sobrecarga, t, tam, tam2);
  else drawRotuloVuelo(l.txt, t, estilo, sub, null, tam, { logo, subTam, esp });
  ctx.restore();
  letreroCaja.v = { x: W / 2 - w / 2, y: y - arriba, w, h: arriba + abajo };
}
/** LA FRASE BRILLA COMO UNA PANTALLA DE RADAR (19/12, el autor via DEMO: "debe tener glow como si fuese efectos radar"; despues: "me gusta
 *  que brille toda la frase ZONA DE RADAR y en secuencia, desde RADAR hacia DE y luego ZONA, una vez que aparecio toda la frase"). Mientras se
 *  escribe no brilla nada; ya entera, un barrido la recorre desde RADAR —en español, de derecha a izquierda; RADAR ZONE, de izquierda a
 *  derecha—: la letra se enciende cuando pasa, se apaga de a poco, como el fosforo, y le queda su halo verde. Al terminar la primera pasada la
 *  frase esta toda encendida, y el barrido vuelve a pasar. Todo horneado una vez (halo, letra encendida y la estela): por cuadro son unas pocas
 *  copias, sin sombras. CRUZA: s que tarda en cruzar la frase; VUELTA: cada cuanto pasa; APAGA: lo que dura encendida; FONDO: el halo que queda. */
const BRILLO = { ANCLA: 'RADAR', CRUZA: 0.75, VUELTA: 1.1, APAGA: 0.42, FONDO: 0.5, AIRE: 14, HALO: '#3dff6a', NUCLEO: '#eaffe2' };
let brilloH = null;   // { key, w, h, halo, nucleo, tmp, estela, paso }
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
function hornearBrillo(txt, tam, ancho) {
  const key = txt + '|' + tam + '|' + ctx.font + '|' + ctx.letterSpacing;
  if (brilloH && brilloH.key === key) return brilloH;
  const A = BRILLO.AIRE, w = Math.ceil(ancho) + A * 2, h = tam + A * 2;
  const capa = pinta => {
    const c = lienzo(w * SC, h * SC), g = c.getContext('2d');
    g.scale(SC, SC); g.font = ctx.font; g.letterSpacing = ctx.letterSpacing; pinta(g, () => g.fillText(txt, A, A + tam));
    return c;
  };
  // (shadowBlur va en pixeles del lienzo, no escala: por eso * SC)
  const sombra = (g, f, b) => { g.shadowColor = BRILLO.HALO; g.shadowBlur = b * SC; f(); };
  const halo = capa((g, f) => { g.fillStyle = BRILLO.HALO; sombra(g, f, 11); sombra(g, f, 5); });
  const nucleo = capa((g, f) => { g.fillStyle = BRILLO.NUCLEO; sombra(g, f, 8); sombra(g, f, 3); });
  // LA ESTELA: lo encendido que esta cada punto segun hace cuanto paso el barrido; tres vueltas de largo (que nunca falte a los costados), la cabeza a la derecha de cada una
  const paso = Math.round(ancho / BRILLO.CRUZA * BRILLO.VUELTA) * SC, estela = lienzo(paso * 3, 1), g = estela.getContext('2d');
  for (let x = 0; x < paso * 3; x++) {
    const hace = (paso - 1 - x % paso) / paso * BRILLO.VUELTA, sube = Math.min(1, hace / 0.03);   // la cabeza, sin filo duro
    g.globalAlpha = sube * Math.exp(-hace / BRILLO.APAGA); g.fillRect(x, 0, 1, 1);
  }
  return (brilloH = { key, w, h, halo, nucleo, tmp: lienzo(w * SC, h * SC), estela, paso });
}
/** El brillo de la frase que arranca en (x, y), con `vw` px a la vista (al borrarse, menos) y `t` s desde que termino de escribirse.
 *  `capa`: 'halo' (debajo de las letras) o 'nucleo' (la letra encendida, encima). */
function brillo(capa, txt, tam, x, y, ancho, vw, t) {
  const b = hornearBrillo(txt, tam, ancho), A = BRILLO.AIRE, cw = Math.round((vw >= ancho - 0.5 ? b.w : A + vw) * SC);
  const izq = !txt.startsWith(BRILLO.ANCLA), W2 = b.tmp.width, g = b.tmp.getContext('2d');
  // la cabeza del barrido, en px del lienzo desde el lado de RADAR; la primera pasada no tiene nada adelante todavia
  const cab = Math.round((A + ancho * (t % BRILLO.VUELTA) / BRILLO.CRUZA) * SC), primera = t < BRILLO.CRUZA;
  const pega = a => { ctx.globalAlpha = a; ctx.drawImage(b.tmp, 0, 0, cw, b.tmp.height, x - A, y - tam - A, cw / SC, b.tmp.height / SC); ctx.globalAlpha = 1; };
  const copia = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(capa === 'halo' ? b.halo : b.nucleo, 0, 0); if (izq) g.setTransform(-1, 0, 0, 1, W2, 0); };
  const oculta = () => { if (primera) g.clearRect(cab, 0, W2, b.tmp.height); };
  if (capa === 'halo') { copia(); oculta(); pega(BRILLO.FONDO); }
  copia();
  g.globalCompositeOperation = 'destination-in'; g.drawImage(b.estela, cab - b.paso * 2, 0, b.estela.width, b.tmp.height);
  oculta(); pega(1);
}
/** ZONA DE RADAR: la escribe la barra del escaneo al pasar (`barre`: los segundos que tarda en cruzar); si tuvo que esperar su turno, la
 *  barra ya paso y se tipea. */
function zonaDeRadar(l) {
  const cabeza = Math.round(RADAR_TAM * 0.95), pie = 3, v = cajas();
  ctx.save(); ctx.textAlign = 'left';
  let tam = RADAR_TAM;
  const ancho = () => { ctx.font = filaFont(tam); ctx.letterSpacing = (tam / 10) + 'px'; return ctx.measureText(l.txt).width + tam * 0.5; };
  const y = altura(l, Math.round(pref(l.id)), cabeza, pie, ancho(), v), lug = libre(y - cabeza, y + pie, v);
  // si al centro no entra, achica; y si ni asi, se corre al medio de lo que queda libre
  const medio = 2 * Math.min(W / 2 - lug.a, lug.b - W / 2);
  while (tam > RADAR_MIN && ancho() > medio) tam--;
  const w = ancho(), cx = w > medio ? Math.max(lug.a + w / 2, Math.min(lug.b - w / 2, W / 2)) : W / 2, N = l.txt.length;
  let r = tipeo(N, l.t, l.dura);
  if (l.t < l.barre && l.t0 - l.llega < 0.1) {
    const f = Math.max(0, Math.min(1, (W * l.t / l.barre - (cx - w / 2)) / w));
    r = { n: Math.ceil(N * f), cursor: f > 0 };
  }
  if (r.n > 0 || r.cursor) {
    const x = Math.round(cx - ctx.measureText(l.txt).width / 2), vis = l.txt.slice(0, r.n), vw = ctx.measureText(vis).width;
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(2, tam * 0.2); ctx.strokeStyle = '#0a0e11cc'; ctx.strokeText(vis, x, y);
    // el brillo arranca con la frase entera: cuando la barra paso la ultima letra, o al terminar el tipeo
    const anchoT = ctx.measureText(l.txt).width, entera = l.t0 - l.llega < 0.1 ? l.barre * (cx + w / 2) / W : LETRERO.TIPEA, bt = l.t - entera;
    if (bt > 0) brillo('halo', l.txt, tam, x, y, anchoT, vw, bt);
    ctx.fillStyle = RADAR_COL; ctx.fillText(vis, x, y);
    if (bt > 0) brillo('nucleo', l.txt, tam, x, y, anchoT, vw, bt);
    if (r.cursor) { ctx.fillStyle = RADAR_COL; ctx.fillRect(Math.round(x + vw) + 1, Math.round(y - tam * 0.72), Math.round(tam * 0.42), Math.round(tam * 0.8)); }
  }
  ctx.restore();
  letreroCaja.v = { x: cx - w / 2, y: y - cabeza, w, h: cabeza + pie };
}

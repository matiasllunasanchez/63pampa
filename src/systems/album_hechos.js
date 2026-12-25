// LOS HECHOS QUE DESTAPAN ESTAMPITAS (21/12/2026, el autor: "la idea es que las estampas sean checkpoints de cosas interesantes o
// curiosidades de malvinas"). Un cuadro del vuelo adentro, los ids que se ganaron afuera: puro, sin tocar el juego ni guardar
// nada (eso es game.js albumDescubrir). Las que ya se destapaban solas (rasante, salitre, Sea Dart…) siguen en game.js.
//
//   paso(h, dt)  `h`: la foto del vuelo que arma game.js albumHechos(). Devuelve la lista de ids de este cuadro (casi siempre []).
//   reset()      vuelo nuevo: lo que se cuenta POR VUELO vuelve a cero.
export const HECHOS = { ALTO_S: 60, ALARMA_ALTA: 0.6, BOMBAS: 2, CLASES: 3 };

const nuevo = () => ({ alto: 0, subio: false, bombas: 0, msl: null, chaf: null, solto: false, visto: false, hundido: false, dist: null, misiles: new WeakSet() });
let v = nuevo();
let clases = new Set();   // las clases de buque cuyo radar te vio (entre vuelos: la guarda game.js)

export function reset() { v = nuevo(); }
export const clasesVistas = () => [...clases];
export const ponerClases = l => { clases = new Set(Array.isArray(l) ? l : []); };

export function paso(h, dt) {
  const out = [];
  if (v.dist != null && h.dist < v.dist - 50) v = nuevo();   // (la distancia volvio atras: arranco otro vuelo)
  v.dist = h.dist;
  // el cañon: el calor es LA METRALLA; la traba sola, EL CAÑÓN QUE SE TRABABA
  if (h.overheat) out.push(h.trabado ? 'est:colt' : 'est:metralla');
  if (h.bombaTrabada) out.push('est:bombaTrabada');
  // las bombas soltadas en el vuelo
  if (v.msl != null && h.msl < v.msl) v.bombas += v.msl - h.msl;
  v.msl = h.msl;
  if (v.bombas >= HECHOS.BOMBAS) out.push('est:soporte');
  // las chafitas: a quien engañaron, y haberlas gastado todas
  if (v.chaf != null && h.chapitas < v.chaf) v.solto = true;
  v.chaf = h.chapitas;
  if (v.solto && h.chapitasMax > 0 && h.chapitas <= 0) out.push('est:chafitas');
  for (const m of h.enganados || []) {
    if (v.misiles.has(m)) continue;
    v.misiles.add(m); out.push(m.tipo === 'aim9' ? 'est:bengalas' : 'est:fideos');
  }
  // el radar enemigo
  if (h.visto || h.det > 0) v.visto = true;
  if (h.det >= HECHOS.ALARMA_ALTA) v.subio = true;
  else if (v.subio && h.det <= 0) { v.subio = false; if (!h.borrada) out.push('est:guerraElec'); }
  if (h.arriba) { v.alto += dt; if (v.alto >= HECHOS.ALTO_S) out.push('est:mirage'); }
  if (h.visto && h.clase) { clases.add(h.clase); if (clases.size >= HECHOS.CLASES) out.push('est:tracker'); }
  if (h.rozaTierra) out.push('est:terreno');
  if (h.momentum) out.push('est:concentracion');
  // el buque hundido: con que bomba, con que vidrio, y si alguien te vio llegar
  if (h.hundido && !v.hundido) {
    if (h.itb) out.push('est:itb');
    else {
      if (h.bomba === 'brp') out.push('est:brp');
      if (h.bomba === 'snakeye') out.push('est:snakeye');
      if (!v.visto && h.conRadar !== false) out.push('est:tampoco');
    }
    // (25/12, el autor: "acabo de ganar la estampita de silicona y no elegi la carta"): la sal en el vidrio da la del SALITRE; la de la silicona, solo la carta
  }
  if (v.hundido && !h.hundido) v.visto = false;   // (en el CICLO, el buque siguiente es otra llegada)
  v.hundido = !!h.hundido;
  return out;
}

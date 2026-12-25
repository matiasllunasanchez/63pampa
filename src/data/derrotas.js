// POR QUE PERDISTE — la pantalla de derrota explica lo que paso y cuenta algo de la guerra que
// tenga que ver con ESE caso (pedido del autor 28/9: "cada pantalla de perdiste explique que
// sucedio… y acote detalles de historia de cada caso puntual").
//
// Cada causa de muerte (`death_*`, las mismas claves del titular) apunta a dos textos de
// data/strings.js: `que` (lo que paso, en una o dos lineas) y `hist` (el dato historico). La BOMBA
// errada se explica por su VEREDICTO (systems/blanco.js: dormida, corta, larga…): no es lo mismo
// que no explote que caer al agua. Una causa que no esta aca muestra el dato al azar de siempre.
const CHOQUE = { que: 'que_choque', hist: 'hist_choque' };
const TIERRA = { que: 'que_tierra', hist: 'hist_tierra' };
const FUEGO = { que: 'que_fuego', hist: 'hist_fuego' };
const NAFTA = { que: 'que_nafta', hist: 'hist_nafta' };

export const DERROTAS = {
  death_sea: { que: 'que_mar', hist: 'hist_mar' },
  death_land: TIERRA, death_cliff: TIERRA, death_pared: TIERRA,
  death_mast: CHOQUE, death_buque: CHOQUE, death_tree: CHOQUE, death_flag: CHOQUE, death_tower: CHOQUE, death_wire: CHOQUE,
  death_bldg: CHOQUE, death_ship: CHOQUE, death_depot: CHOQUE, death_radar: CHOQUE, death_aagun: CHOQUE, death_lcu: CHOQUE,
  death_balloon: CHOQUE, death_radiosonda: CHOQUE, death_barrera: CHOQUE, death_ballena: CHOQUE, death_orca: CHOQUE,   // (4/12: la fauna del mar)
  death_palos: { que: 'que_palos', hist: 'hist_palos' },
  death_estallido: { que: 'que_estallido', hist: 'hist_estallido' },
  death_onda: { que: 'que_estallido', hist: 'hist_estallido' },
  death_helo: { que: 'que_aire', hist: 'hist_choque' }, death_jet: { que: 'que_aire', hist: 'hist_choque' },
  death_missile: { que: 'que_misil', hist: 'hist_misil' },
  death_seadart: { que: 'que_seadart', hist: 'hist_seadart' },
  death_seawolf: { que: 'que_seawolf', hist: 'hist_seawolf' },
  death_seacat: { que: 'que_seacat', hist: 'hist_seacat' },
  death_pintado: { que: 'que_pintado', hist: 'hist_misil' },
  death_gunfire: FUEGO, death_aa: FUEGO,
  death_bomb: { que: 'que_seaslug', hist: 'hist_seaslug' },
  death_popa: { que: 'que_popa', hist: 'hist_popa' },
  death_45: { que: 'que_45', hist: 'hist_45' },
  death_caza: { que: 'que_caza', hist: 'hist_caza' },
  // el dato historico es el mismo del Sea Harrier: ya habla de los Sidewinder de ultima generacion
  death_sidewinder: { que: 'que_sidewinder', hist: 'hist_caza' },
  death_aden: { que: 'que_aden', hist: 'hist_caza' },
  death_fuel: NAFTA, death_seco: NAFTA,
  death_eyecto_rescate: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_tierra: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_islas_tierra: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_islas_mar: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_salvo_tierra: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_salvo_mar: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_salvo_seco_tierra: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_salvo_seco_mar: { que: null, hist: 'hist_eyeccion' },
  death_eyecto_mar: { que: null, hist: 'hist_eyeccion' },
  death_pulso: { que: 'que_pulso', hist: 'hist_bomba' },
  death_exocet_errado: { que: 'que_exocet_errado', hist: 'hist_exocet' },
  death_sin_contacto: { que: 'que_sin_contacto', hist: 'hist_neptune' },
  death_sin_humo: { que: 'que_sin_humo', hist: 'hist_neptune' },
  death_pasada: { que: 'que_pasada', hist: 'hist_bomba' },
};

/** LOS CHOQUES CONTRA UN OBJETO: el avion se dio contra una COSA —un mastil, una torre, un edificio,
 *  otra aeronave, los palos del buque—, de las que frenan la camara en los restos. Sale de los mismos
 *  grupos de arriba. En CAMPAÑA un choque asi no deja al avion averiado: revienta y se pierde la mision
 *  (game.js). El MAR y el TERRENO no entran (8/10, el autor: "contra objetos que necesiten frenar la
 *  camara, no contra el mar"): esos siguen siendo un averiado. */
const QUE_CHOQUE = ['que_choque', 'que_palos', 'que_aire'];
export const esChoque = causa => !!DERROTAS[causa] && QUE_CHOQUE.includes(DERROTAS[causa].que);

/** COMO SE CAE TU AVION, segun que lo bajo (12/10, el autor: "si es misil, explotar; si es bala o
 *  antiaereo, prenderse fuego y caer"). Tres respuestas:
 *    'misil'   revienta en el aire, en el acto
 *    'bala'    la municion chica: se prende fuego, humea y cae — y en la caida te podes eyectar
 *    'choque'  todo lo demas (mar, tierra, objetos, palos): revienta donde pego, como siempre */
const MISIL = ['death_missile', 'death_seadart', 'death_seawolf', 'death_seacat', 'death_sidewinder',
  'death_bomb', 'death_estallido'];
const BALA = ['death_gunfire', 'death_aa', 'death_aden', 'death_popa', 'death_45', 'death_caza', 'death_onda'];
export const tipoDerribo = causa => MISIL.includes(causa) ? 'misil' : BALA.includes(causa) ? 'bala' : 'choque';

/** LA CAUSA EN CORTO, para el cartel rojo de arriba a la derecha cuando se pierde un avion (16/12, el autor via DEMO: "corto y
 *  simple: CHOQUE CON HELICÓPTERO, MISIL, AL AGUA"). Devuelve { k, c } — `k` la clave de strings, `c` la clave de lo que lo
 *  bajo (golpe_*, para el {c}) — o null si no es una muerte (errar la suelta, el Exocet perdido, la eyeccion, la pasada). */
const MUERTE_AGUA = ['death_sea', 'death_ola'], MUERTE_SUELO = ['death_land', 'death_cliff', 'death_pared'];
const MUERTE_NAFTA = ['death_fuel', 'death_seco'];
const NO_ES_MUERTE = /^death_(fallo_blanco|suelta|exocet_errado|exocet_tarde|sin_contacto|sin_humo|eyecto|pasada)/;
export function muerteCorta(causa) {
  const c = String(causa || '');
  if (!c.startsWith('death_') || NO_ES_MUERTE.test(c)) return null;
  if (MUERTE_AGUA.includes(c)) return { k: 'muerte_agua' };
  if (MUERTE_SUELO.includes(c)) return { k: 'muerte_suelo' };
  if (MUERTE_NAFTA.includes(c)) return { k: 'muerte_nafta' };
  const g = 'golpe_' + c.slice(6);
  if (tipoDerribo(c) !== 'choque') return { k: 'muerte_lo', c: g, sino: tipoDerribo(c) === 'misil' ? 'golpe_missile' : 'golpe_gunfire' };
  return { k: 'muerte_choque', c: g, sino: null };
}

/** LA CAJA DE LA MUERTE EN DOS PARTES (17/12, el autor via DEMO: "TE ELIMINÓ UN / SIDEWINDER", "TE ESTRELLASTE CON / AGUA"; CONTRA / EL AGUA, a prueba desde el 19/12):
 *  una linea chica arriba (`arr`, mt_*) y abajo, grande, lo que te bajo (`gran`, mg_*). Con el articulo que pide cada cosa.
 *  Devuelve { arr, gran } (claves de strings) o null si no es una muerte (ver NO_ES_MUERTE). */
const ELIM = { un: 'mt_elimUn', una: 'mt_elimUna', el: 'mt_elimEl', la: 'mt_elimLa' };
const CHOC = { un: 'mt_chocUn', una: 'mt_chocUna', el: 'mt_chocEl', los: 'mt_chocLos' };
const ESTR = { '': 'mt_estr', un: 'mt_estrUn', una: 'mt_estrUna', el: 'mt_estrEl', la: 'mt_estrLa' };
export const CAJA_MUERTE = {
  // lo que te tira
  death_missile: [ELIM.un, 'missile'], death_pintado: [ELIM.un, 'missile'], death_sidewinder: [ELIM.un, 'sidewinder'],
  death_seadart: [ELIM.un, 'seadart'], death_seawolf: [ELIM.un, 'seawolf'], death_seacat: [ELIM.un, 'seacat'],
  death_bomb: [ELIM.un, 'seaslug'], death_caza: [ELIM.un, 'caza'],
  death_aden: [ELIM.el, 'aden'], death_gunfire: [ELIM.el, 'gunfire'], death_45: [ELIM.el, 'c45'],
  death_aa: [ELIM.la, 'aa'], death_popa: [ELIM.la, 'popa'], death_estallido: [ELIM.la, 'estallido'], death_onda: [ELIM.la, 'onda'],
  // contra lo que chocas
  death_helo: [CHOC.un, 'helo'], death_jet: [CHOC.un, 'jet'], death_balloon: [CHOC.un, 'balloon'],
  death_radiosonda: [CHOC.un, 'radiosonda'], death_ship: [CHOC.un, 'ship'], death_aagun: [CHOC.un, 'aagun'],
  death_bldg: [CHOC.un, 'bldg'], death_radar: [CHOC.un, 'radar'], death_flag: [CHOC.un, 'flag'], death_depot: [CHOC.un, 'depot'],
  death_tree: [CHOC.un, 'tree'], death_ballena: [CHOC.una, 'ballena'], death_orca: [CHOC.una, 'orca'],
  death_mast: [CHOC.una, 'fragata'], death_lcu: [CHOC.una, 'lcu'], death_tower: [CHOC.una, 'tower'],
  death_buque: [CHOC.el, 'portaaviones'],
  // la barrera del callejon (17/12, el autor: "TE ESTRELLASTE y listo"): sin linea de arriba, la frase entera en la caja
  death_barrera: [null, 'estrellaste'],
  death_palos: [CHOC.los, 'palos'], death_wire: [CHOC.los, 'wire'],
  // el agua y el suelo
  death_sea: [ESTR[''], 'agua'], death_ola: [ESTR.una, 'ola'], death_land: [ESTR.el, 'terreno'],
  death_cliff: [ESTR.un, 'cliff'], death_pared: [ESTR.la, 'pared'],
  // sin combustible
  death_fuel: ['mt_sin', 'combustible'], death_seco: ['mt_sin', 'combustible'],
};
/** EL ARMA REAL DEL BUQUE (17/12): si se sabe que pieza tiro (`arma`, data/armamento.js tipos), la caja la nombra en vez de lo
 *  generico — FUEGO ANTIAEREO, ARTILLERIA DE POPA, SEA DART. Solo para las causas que puede tirar un buque. */
const ARMA_CAJA = { oerlikon: [ELIM.un, 'oerlikon'], bofors: [ELIM.un, 'bofors'], gpmg: [ELIM.la, 'gpmg'], seaslug: [ELIM.un, 'seaslug'] };
const CON_ARMA = ['death_gunfire', 'death_popa', 'death_seadart'];
export function cajaMuerte(causa, arma) {
  const c = String(causa || '');
  if (!c.startsWith('death_') || NO_ES_MUERTE.test(c)) return null;
  const m = (CON_ARMA.includes(c) && ARMA_CAJA[arma]) || CAJA_MUERTE[c];
  if (m) return { arr: m[0], gran: 'mg_' + m[1] };
  // (una causa nueva sin fila: segun como cae — no queda la caja vacia)
  const t = tipoDerribo(c);
  return t === 'choque' ? { arr: null, gran: 'mg_choque' } : { arr: ELIM.un, gran: t === 'misil' ? 'mg_missile' : 'mg_gunfire' };
}

/** Lo que dice la pantalla para la causa `causa`. `veredicto` es el de la ultima bomba sobre el
 *  buque (blanco.res) y solo cuenta cuando se perdio por errar la suelta. Devuelve { que, hist }
 *  con CLAVES de strings (null = no hay). */
// (`bomba` es la de la mision, 'mk17' | 'brp' — data/bombas.js: sin dormida, el dato es el de ESA
// bomba, su origen incluido)
export function derrota(causa, veredicto, bomba) {
  if (causa === 'death_fallo_blanco' || causa === 'death_suelta') {
    const v = ['dormida', 'corta', 'larga', 'costado', 'averiado'].includes(veredicto) ? veredicto : 'nada';
    const hist = v === 'dormida' ? 'hist_bomba_dormida'
      : bomba === 'mk17' || bomba === 'brp' || bomba === 'snakeye' ? 'hist_bomba_' + bomba : 'hist_bomba';
    return { que: 'que_bomba_' + v, hist };
  }
  return DERROTAS[causa] || { que: null, hist: null };
}

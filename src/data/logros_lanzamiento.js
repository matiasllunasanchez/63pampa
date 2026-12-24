// LOS 19 LOGROS DEL LANZAMIENTO (23/12/2026, el autor: "Armemos los 19 del lanzamiento entonces"). LO UNICO QUE SE LE PIDE A STEAM:
// los demas de data/logros.js quedan para mas adelante y todavia no se piden (game.js logrosAlDia).
//
// API NAME, NOMBRE Y TEXTO son los que se cargan en Steamworks (steam/logros_lanzamiento, tools/unit.js los compara): cambiar uno
// aca es cambiarlo alla. LA CONDICION NO ES LA DE LA ESTAMPITA, que se sigue ganando la primera vez. Cada uno lleva una sola:
//   vista   el id que tiene que estar anotado en el album (`rasante_album`)
//   regla   el suelto de data/logros.js con el mismo API name (una coleccion)
//   cuenta  el contador de systems/logros_cuentas.js, y `meta`, cuanto hace falta
import { SUELTOS, cumple } from './logros.js';

const L = (api, como, es, en, dEs, dEn, oculto) => ({ api, ...como, name: { es, en }, desc: { es: dEs, en: dEn }, ...(oculto ? { oculto: true } : {}) });
const n = (cuenta, meta) => ({ cuenta, meta });

export const LANZAMIENTO = [
  L('CABINA_A4', { vista: 'cabina_a4' }, 'LA CABINA DEL SKYHAWK', 'THE SKYHAWK COCKPIT', 'Terminá el tutorial.', 'Finish the tutorial.'),
  L('RASANTE', n('rasante', 1), 'EL VUELO RASANTE', 'RASANTE FLIGHT', 'Activá el poder RASANTE por primera vez fuera del tutorial.', 'Trigger the RASANTE power for the first time outside the tutorial.'),
  L('TANQUES_SOLTADOS', n('tanques', 1), '¿REALMENTE QUERÍAS HACER ESO?', 'DID YOU REALLY WANT TO DO THAT?', 'Soltá los tanques de combustible una vez.', 'Drop your fuel tanks once.'),
  L('CARTA_ORO', { regla: true }, 'EL DORADO', 'EL DORADO', 'Conseguí una carta de oro.', 'Get a gold card.'),
  L('QUE_TOCASTE', n('queTocaste', 1), '¿QUÉ TOCASTE?', 'WHAT DID YOU PRESS?', 'Tocaste algo que no tenías que tocar.', 'You pressed something you weren\'t supposed to.', true),
  L('MISIL_EXOCET', n('exocet', 1), 'EL EXOCET', 'THE EXOCET', 'Acertá un lanzamiento de Exocet.', 'Hit your target with an Exocet.'),
  L('MISION_R5', { vista: 'mision:r5' }, 'ATAQUE AL INVENCIBLE', 'ATTACK ON THE INVINCIBLE', 'Cumplí esta salida del libro de vuelo.', 'Complete this flight-log sortie.'),
  L('CABINA_HARRIER', { vista: 'cabina_harrier' }, 'LA CABINA DEL SEA HARRIER', 'THE SEA HARRIER COCKPIT', 'Derribá 20 Sea Harrier.', 'Shoot down 20 Sea Harriers.', true),
  L('BOMBAS_ERRADAS', n('bombasErradas', 10), 'REALMENTE ERRABAN MUCHÍSIMO', 'THEY REALLY DID MISS A LOT', 'Errá 10 bombas.', 'Miss with 10 bombs.'),
  L('SALITRE', n('salitre', 5), 'LA SAL EN EL VIDRIO', 'SALT ON THE GLASS', 'Que la sal del mar te tape el parabrisas 5 veces.', 'Let the sea salt crust over your windscreen 5 times.'),
  L('FRIO', n('hielo', 3), 'EL FRÍO DEL ATLÁNTICO SUR', 'THE SOUTH ATLANTIC COLD', 'Juntá hielo en las alas con 3 aviones distintos.', 'Pick up ice on your wings with 3 different aircraft.'),
  L('CHANCHA', n('chancha', 10), 'LA CHANCHA', 'THE CHANCHA', 'Cargá combustible en vuelo 10 veces.', 'Refuel in flight 10 times.'),
  L('EYECCION', n('eyecciones', 20), 'LA EYECCIÓN', 'THE EJECTION', 'Eyectate 20 veces.', 'Eject 20 times.', true),
  L('CHAFITAS1', n('chafitas', 50), 'CHAFITAS', 'CHAFF', 'Desviá 50 misiles con chafitas.', 'Divert 50 missiles with chaff.'),
  L('SALTO', n('salto', 50), 'SALTO DE OLA', 'WAVE HOP', 'Hacé un SALTO DE OLA 50 veces.', 'Perform a WAVE HOP 50 times.'),
  L('PAZ_CORTA', n('pazSegs', 100 * 60), '¡AH! TE GUSTA DISOCIAR', 'AH! YOU LIKE TO ZONE OUT', 'Volá 100 minutos en PAZ.', 'Fly 100 minutes in PEACE.'),
  L('CARTAS_25', { regla: true }, 'ARMANDO EL MAZO', 'BUILDING THE DECK', 'Elegí 25 cartas de mejora distintas.', 'Pick 25 different upgrade cards.'),
  L('MANIOBRAS_TODAS', { regla: true }, 'EL GAMBETEADOR', 'THE DRIBBLER', 'Elegí alguna vez todas las cartas de maniobra.', 'Pick every manoeuvre card at least once.'),
  L('FAUNA_TODA', { regla: true }, 'LA BICHODEX COMPLETA', 'THE COMPLETE CRITTERDEX', 'Avistá todas las especies de la fauna.', 'Spot every species of wildlife.'),
];

/** Cuanto lleva un contador: un numero, o una lista de cosas distintas (los aviones con hielo). */
export const lleva = v => (Array.isArray(v) ? v.length : +v || 0);

/** Los API names ganados. `cuentas`: systems/logros_cuentas.js leer(); `vistos`, `registro`: lo anotado del album y data/album.js REGISTRO. */
export function ganadosLanzamiento(cuentas, vistos, registro) {
  return LANZAMIENTO.filter(l => l.vista ? vistos.has(l.vista)
    : l.cuenta ? lleva(cuentas[l.cuenta]) >= l.meta
    : cumple(SUELTOS.find(s => s.api === l.api).regla, vistos, registro)).map(l => l.api);
}

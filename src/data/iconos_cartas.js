// EL DIBUJO DE CADA CARTA DEL BANCO (18/10/2026). La hoja assets/hud/cartas.png la hornea Blender
// (24/12: a 128 x 128, 8 columnas, EN ESTE ORDEN; la arma tools/cartas_hoja.py. El autor: "Actualicemos todas las imagenes de las cartas, las
// estampitas son las qe tienen los diseños nuevos" y "las qe no esten rehacelas estilo pixelart": la que tiene estampita usa ese dibujo; las
// demas salen de tools/blender/cartas_finas.py, pasadas a pixel art.) Datos puros.
export const ICONOS = ['canon', 'cinta', 'bala', 'brp', 'snakeye', 'espoleta', 'ter', 'exocet',
  'chafitas', 'chapa', 'casco', 'llave', 'a4', 'caja_herr', 'motor', 'reloj',
  'cajon', 'tanques', 'hercules', 'arena', 'rasante', 'radar', 'neptune', 'auriculares',
  'antena', 'mirage', 'learjet', 'pinza', 'terreno', 'itb', 'paracaidas', 'pirueta',
  'fideos',    // (20/10: la maquina de fideos — la carta de las primeras chafitas)
  'aerosol',   // (17/11: el siliconado M-60 del parabrisas)
  'bidon',     // (23/11: el bidon verde de la Chancha, con su pico y la gota — tools/blender/modelos_cartas.py)
  // (25/11: la tanda del album — la eyeccion con el asiento, el Rapier con el Blowpipe, las chafitas por carga y cada pirueta)
  'eyeccion', 'rapier', 'chaf2', 'chaf3', 'chaf4', 'chaf_rec', 'chaf_den',
  'pir_mask', 'pir_splits', 'pir_breakt', 'pir_loyo', 'pir_sturn', 'pir_popup', 'pir_hiyo', 'pir_jink',
  'pir_spin', 'pir_climb', 'pir_climbmax', 'pir_barrel', 'pir_salto',
  'llave_bomba',   // (3/12: DESATASCAR — la bomba con la llave inglesa)
  'dagger_posc',   // (22/12, el autor: el Dagger del logro ENCENDIDO RÁPIDO; no sale de Blender, lo pega tools/cartas_rd.py)
  // (24/12: las que compartian dibujo y ahora tienen el suyo)
  'colt', 'metralla', 'espoleta2', 'chapa2', 'vuelta', 'posc', 'radar_malv', 'peru'];
export const ICONO_FW = 128, ICONO_COLS = 8;
/** Los que se dibujaron a 96: van en la esquina de su cuadro, sin estirar. */
const A96 = new Set(['canon', 'llave', 'dagger_posc']);
/** Donde esta el dibujo `n` en la hoja: su esquina y su lado. */
export const cuadroIcono = n => ({ sx: (n % ICONO_COLS) * ICONO_FW, sy: Math.floor(n / ICONO_COLS) * ICONO_FW, l: A96.has(ICONOS[n]) ? 96 : ICONO_FW });
/** Los que son una escena entera o siguen fuera del cuadro (el ala, la bomba de cerca): en la foto van de borde a borde. */
const ESCENAS = new Set(['rasante', 'espoleta2', 'llave_bomba']);
export const iconoEscena = n => ESCENAS.has(ICONOS[n]);

/** Carta → dibujo. Las familias comparten (las tres de MOMENTUM, las cuatro CHAFITAS…). */
const DE = {
  metralla2: 'colt', metralla3: 'metralla', canon: 'canon', cinta2: 'cinta', cinta3: 'cinta',
  potencia2: 'bala', potencia3: 'bala', brp: 'brp', snakeye: 'snakeye', espoletas1: 'espoleta', espoletas2: 'espoleta2',
  soporte1: 'ter', soporte2: 'ter', exocet: 'exocet',
  chafitas1: 'fideos', chafitas2: 'chaf2', chafitas3: 'chaf3', chafitas4: 'chaf4', chafRecarga: 'chaf_rec', chafPotencia: 'chaf_den',
  escudo1: 'chapa', escudo2: 'chapa2', veterano: 'reloj',   /* (22/11, el autor: "visualmente no se que es esto": el casco no se leia; el relevo en la mitad de tiempo = el reloj) */ reparacion: 'llave', destrabar: 'llave_bomba', amigo: 'a4', rescate: 'paracaidas',
  tallerLiv: 'caja_herr', tallerPes: 'motor', vuelta: 'vuelta', municion: 'cajon',
  tanques: 'tanques', chancha1: 'bidon', kc130: 'bidon',
  momentum1: 'arena', momentum2: 'arena', momentum3: 'arena', rasante1: 'rasante', radar1: 'radar',
  abLargo1: 'posc', abLargo2: 'posc', abLargo3: 'posc', abRapido1: 'dagger_posc', abRapido2: 'dagger_posc', abRapido3: 'dagger_posc',   // (28/11: la poscombustion; 22/12: el Dagger en vez del reloj)
  radarMalvinas: 'radar_malv', neptune: 'neptune', tracker: 'auriculares', guerraElec: 'antena', mirage: 'mirage', peru: 'peru',
  fenix: 'learjet', coordinado: 'pinza', terreno: 'terreno', itb: 'itb', siliconado: 'aerosol',
  // las PIRUETAS, cada una su camino (25/11)
  mask: 'pir_mask', splits: 'pir_splits', breakt: 'pir_breakt', loyo: 'pir_loyo', sturn: 'pir_sturn', popup: 'pir_popup',
  hiyo: 'pir_hiyo', jink: 'pir_jink', spin: 'pir_spin', climb: 'pir_climb', climbmax: 'pir_climbmax', barrel: 'pir_barrel', salto: 'pir_salto',
};
/** Si una carta nueva no tiene dibujo propio, el de su grupo. */
const POR_GRUPO = { armas: 'canon', defensa: 'chapa', alcance: 'tanques', poderes: 'arena', piruetas: 'pirueta',
  taller: 'caja_herr', inteligencia: 'radar' };

/** El cuadro (0..ICONOS.length-1) de la carta `c`. */
export function iconoDe(c) {
  const k = (c && (DE[c.id] || POR_GRUPO[c.grupo])) || 'pirueta';
  return Math.max(0, ICONOS.indexOf(k));
}

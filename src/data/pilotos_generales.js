// LOS PILOTOS GENERALES (17/11, el autor): los que vuelan en el LIBRO DE VUELO —antes todos "PILOTO" con
// la cara de Esteban—. "Los pilotos hay que variar entre los que tenemos… de ultima usemos todos los que
// tenemos, y despues agrego un lote mas grande de pilotos generales para libro de vuelo y por la patria,
// para no usar los de la campaña". Hasta ese lote, las caras son las que hay: el Criollo y los retratos
// del elenco. LOS NOMBRES SON APODOS INVENTADOS de la epoca, nunca de una persona real (la regla del libro:
// sin nombres reales en pantalla). Cuando llegue el lote nuevo, se cambia esta lista y nada mas.
//
// `caras` va gesto por gesto (los cinco de data/gestos.js), como PILOTOS_AVION.

const de = base => ({ neutro: base + '_neutro', sonrisa: base + '_sonrisa', preocupado: base + '_preocupado', ceno: base + '_ceno', roto: base + '_roto' });

// (6/12, el autor: "reutilicemos los pilotos existentes en el juego como ese de bigote y generemos 2 mas para utilizar de
// manera aleatoria entre las misiones genericas y demas"): ya no van las caras del elenco de la campaña con otro apodo.
// El pozo es el Criollo (el de bigote, av_a4b_*), los dos de cabina grande (el Viejo y el de la Fabrica) y dos nuevos en
// cabina de caza (el Flaco y el Tano, assets/source/retratos/pixel/cab_caza/). Lo usan el libro de vuelo (los numerales)
// y los modos sueltos (data/pilotos_avion.js sortea uno por corrida). En pantalla va un apellido (data/apellidos.js):
// el nombre de aca es interno. Sin Tero (es la cara de Esteban) ni el Turco (es el mecanico, no vuela).
export const PILOTOS_GENERALES = [
  { nombre: 'CRIOLLO', caras: { neutro: 'av_a4b_neutro', sonrisa: 'av_a4b_sonrisa', preocupado: 'av_a4b_preocupado', ceno: 'av_a4b_ceno', roto: 'av_a4b_miedo' } },
  { nombre: 'VIEJO', caras: de('piloto_viejo_cab') },
  { nombre: 'FABRICA', caras: de('piloto_fabrica_cab') },
  { nombre: 'FLACO', caras: de('piloto_flaco_cab') },
  { nombre: 'TANO', caras: de('piloto_tano_cab') },
];

// LOS DE LOS SKYHAWK (6/12, el autor: "generemos 3 mas", "3 para skyhawks eh"): vuelan SOLO los A-4 (A-4B, A-4C y A-4Q),
// en los modos sueltos y como numerales de las salidas del libro con A-4. Cabina de caza (cab_caza/): el Cordobes, el
// Chaqueño y el Gallego (este nacio en cabina grande y se paso a la de caza con la misma cara).
export const PILOTOS_SKYHAWK = [
  { nombre: 'CORDOBES', caras: { ...de('piloto_cordobes_cab'), neutro: 'piloto_cordobes_cab_calmo' } },   // (23/12: la neutra vieja sonreia)
  { nombre: 'CHAQUENO', caras: de('piloto_chaqueno_cab') },
  { nombre: 'GALLEGO', caras: de('piloto_gallego_cab') },
];
export const SKYHAWKS = ['sky', 'a4c', 'a4q'];

// LA TANDA DE LA VARIEDAD (23/12, el autor: "quiero hacer mas packs de pilotos, variedad, estilo argentino 1982", "trata de no
// repetir y darme variedad", "packs de emociones de cada cara"): nueve, con otra pose, ropa, cabina y luz cada uno, y los OCHO
// gestos (los cinco de siempre y los tres de las piruetas). Fuentes: assets/source/retratos/pixel/pilotos4/.
const de8 = n => { const b = 'piloto_' + n + '_cab'; return { ...de(b), pirueta: b + '_pirueta', euforia: b + '_euforia', mareado: b + '_mareado' }; };
const N = Object.fromEntries(['oficial', 'mascara', 'gorro', 'nocturno', 'abuelo', 'pibe', 'mendocino', 'entrerriano', 'polaco']
  .map(n => [n, { nombre: n.toUpperCase(), caras: de8(n) }]));
export const PILOTOS_VARIOS = Object.values(N);

// DONDE VUELA CADA UNO: por la cabina y la ropa que se le ven (el del casco de helicoptero no va en un Dagger). Los generales
// siguen en todos; los de los Skyhawk, solo en los suyos.
const POZOS = [
  { aviones: SKYHAWKS, pilotos: PILOTOS_SKYHAWK.concat(N.mascara, N.nocturno, N.mendocino) },
  { aviones: ['pucara', 'mb339', 'pampa', 't34c'], pilotos: PILOTOS_GENERALES.concat(N.entrerriano, N.pibe, N.nocturno) },
  { aviones: ['chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109'], pilotos: PILOTOS_GENERALES.concat(N.polaco, N.entrerriano) },
  { aviones: ['neptune', 'learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'skyvan'], pilotos: PILOTOS_GENERALES.concat(N.oficial, N.gorro, N.abuelo) },
];
const REACTORES = PILOTOS_GENERALES.concat(N.mascara, N.nocturno, N.mendocino);   // Dagger, Mirage, Super Etendard
/** El pozo de pilotos para un avion (clave de data/planes.js): siempre el MISMO array por avion (data/pilotos_avion.js lo usa de clave). */
export const pilotosDe = key => (POZOS.find(p => p.aviones.includes(key)) || { pilotos: REACTORES }).pilotos;

export const PILOTOS_TODOS = PILOTOS_GENERALES.concat(PILOTOS_SKYHAWK, PILOTOS_VARIOS);
const POR_NOMBRE = Object.fromEntries(PILOTOS_TODOS.map(p => [p.nombre, p]));

/** Las caras de un piloto general por su nombre, o null si no es uno de ellos. */
export const carasGeneral = nombre => (POR_NOMBRE[nombre] || {}).caras || null;

// LOS GESTOS DEL PILOTO EN VUELO (playtest 10/9): el cuadro de la cara, al lado del horizonte.
//
// Es INMERSION PURA — no dice nada que un instrumento no diga ya — y justamente por eso la regla
// es que nunca mienta: la cara cambia por lo MISMO que el tablero, un instante antes de que el
// jugador lo lea. Preocupado cuando rozas o te pinta el radar, con ceño cuando exprimis el avion,
// una sonrisa cuando algo se va al agua, roto cuando el avion se esta cayendo a pedazos.
//
// LAS CARAS YA EXISTEN: los cinco Fieles tienen neutro, ceno, preocupado, sonrisa y roto en
// assets/portraits (108x108). Usa el set a CARA DESCUBIERTA, salvo TERO: desde el 6/12 (el autor: "usemos
// a Tero cuando es piloto siempre que se use como piloto") vuela con el casco puesto, `tero_casco_<gesto>`
// (los retratos pixel de la cabina, tools/retratos_pixel_instalar.py), con todos sus gestos.

/** Nombre de piloto (sin tildes) → prefijo de sus retratos. Un piloto que no esta aca (los
 *  indicativos PATRIA n de los modos rapidos) no tiene cuadro: no hay cara que mostrar. */
// PILOTO es el de las salidas reales del LIBRO DE VUELO (data/libro_vuelo.js): no se nombra a nadie
// real, y hasta que haya un retrato propio vuela con la cara de Esteban (autor, 12/10), con casco.
export const CARA_PILOTO = { TERO: 'tero_casco', PUMA: 'puma', GITANO: 'gitano', VASCO: 'vasco', PICHON: 'pichon', PILOTO: 'tero_casco', ESTEBAN: 'tero_casco',
  // (13/12, el autor) los dos jugables del A-4C en EL INVINCIBLE (data/libro_vuelo.js `jugables`), con casco y todos los gestos
  ISAAC: 'isaac_casco', URETA: 'ureta_casco',
  // (14/12, el autor) y los dos del Super Etendard, en la misma mision
  FRANCISCO: 'francisco_casco', COLLAVINO: 'collavino_casco' };

/** De MAS a MENOS urgente. Subir de gesto es inmediato; bajar espera `GESTO_SOSTEN`. */
export const GESTOS = ['roto', 'preocupado', 'sonrisa', 'ceno', 'neutro'];

// LAS PIRUETAS EN LA CARA (6/12, el autor: "debe haber mas gestos para TERO en modo piloto, por ejemplo cuando hace
// piruetas"). Solo los pilotos que tienen esos retratos (GESTOS_EXTRA): durante la maniobra aguanta las G (`pirueta`),
// al cerrarla festeja (`euforia`), y si encadena dos seguidas queda mareado (`mareado`). Urgencia de todos, de MAS a MENOS.
const PIRUETAS = ['pirueta', 'euforia', 'mareado'];
export const GESTOS_EXTRA = { tero_casco: PIRUETAS, isaac_casco: PIRUETAS, ureta_casco: PIRUETAS,
  francisco_casco: PIRUETAS, collavino_casco: PIRUETAS };
export const GESTOS_ORDEN = ['golpe', 'serio', 'roto', 'preocupado', 'pirueta', 'mareado', 'euforia', 'sonrisa', 'ceno', 'neutro'];

// EN ACCION, SERIO (23/12, el autor: "si estan disparando la cara es SERIA, y si ponen turbo o estan apuntando la bomba o
// estan esquivando tambien"): con el gatillo, la mira de la bomba, el turbo o un misil encima manda `serio`, arriba de la
// sonrisa, el festejo y las alertas largas. Solo lo corta un GOLPE recien recibido (`golpe`, la cara de preocupado).
// `serio` es el retrato `ceno` de cada uno; SERIO_PROPIO, los que tienen otro mejor (el `ceno` de Tero aprieta los dientes).
export const SERIO_PROPIO = { tero_casco: 'tero_casco_preocupado' };
export const ESQUIVA = { MISIL: 220, RECIEN: 1.2 };   // metros a los que un misil cuenta como encima; segundos despues de un esquive
/** El retrato de `g` entre las caras de un piloto (o null). */
export const caraGesto = (caras, g) => (g === 'serio' ? caras.serio || caras.ceno : g === 'golpe' ? caras.preocupado : caras[g]) || null;
/** ¿Esta en accion? `r` = run (core/run.js). Pura. */
export const enAccion = r => !!(r.gatilloAntes || r.apuntaBomba || r.apuntaTanque || r.boost)
  || (r.misilD ?? Infinity) < ESQUIVA.MISIL || r.t - (r.esquivoT ?? -99) < ESQUIVA.RECIEN;
export const EUFORIA_T = 2.2, MAREADO_T = 2.5, MAREO_ENTRE = 3;   // segundos (incluyen GESTO_SOSTEN: bajar desde `pirueta` espera); MAREO_ENTRE = dos piruetas mas juntas que esto

// Segundos minimos antes de BAJAR a un gesto menos urgente. Sin esto, un roce de un cuadro o una
// ola que toca el margen hacen parpadear la cara, y una cara que parpadea no es una cara: es un
// indicador roto. Subir no espera — el susto llega cuando llega.
export const GESTO_SOSTEN = 0.9;

// LA SONRISA sale de un SALTO de puntaje en un solo cuadro: el goteo del multiplicador suma de a
// poco, un derribo o un blanco suma de golpe. Este es el umbral y lo que dura.
export const SONRISA_PTS = 250;
export const SONRISA_T = 1.4;

// LAS FECHAS ARGENTINAS (25/12/2026, el autor via DEMO: "Hagamos un mensaje apenas entramos al juego en el menu principal, solo
// dialogo o chiste"). Una frase por fecha, con la cara de quien la dice, una vez por dia al entrar al menu. Datos y cuentas puras:
// el dibujo es menus.drawFecha y el estado, game.js `fechaMsg`. La propuesta entera y las fuentes: docs/historia/FECHAS_ARGENTINAS.md.
//
//   activa   solo las aprobadas por el autor; las demas quedan escritas y no salen (salvo forzando la fecha, para verlas)
//   falta    lo que hay que resolver antes de que salga en una version (unit lleva la lista de las prendidas que lo tienen)
//   cinta    la cinta celeste y blanca, quieta, en la nota
//   sobria   dia de memoria: la nota de Juan, a lapiz, sin chiste
// La fecha es la HISTORICA y no la del asueto corrido: asi no hace falta internet. Lo unico que se calcula sale de Pascua y el Dia
// de la Madre. Si dos coinciden manda el primer grupo de la lista: memoria, silencio, la fecha comun y al final los ñoquis del 29.

/** El domingo de Pascua (algoritmo gregoriano), { m, d }. */
export function pascua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, g = Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451), q = h + l - 7 * m + 114;
  return { m: Math.floor(q / 31), d: q % 31 + 1 };
}
const dePascua = dias => (y, m, d) => { const p = pascua(y), f = new Date(y, p.m - 1, p.d + dias); return f.getMonth() + 1 === m && f.getDate() === d; };
const tercerDomingo = mes => (y, m, d) => m === mes && d >= 15 && d <= 21 && new Date(y, m - 1, d).getDay() === 0;
const el = (d0, m0, d1 = d0) => (y, m, d) => m === m0 && d >= d0 && d <= d1;

const MEMORIA = [
  { id: 'malvinas', activa: true, cinta: true, es: '2 de abril. Hoy recordamos a los caídos y a los veteranos de Malvinas.', en: 'April 2. Today we remember the fallen and the veterans of Malvinas.', cuando: el(2, 4) },
  { id: 'bautismo', es: '1 de mayo de 1982. La Fuerza Aérea Argentina entró en combate por primera vez.', en: 'May 1, 1982. The Argentine Air Force went into combat for the first time.', cuando: el(1, 5) },
  { id: 'belgrano', es: '2 de mayo de 1982. Hundieron al crucero General Belgrano. Murieron 323 tripulantes.', en: 'May 2, 1982. The cruiser General Belgrano was sunk. 323 crew members died.', cuando: el(2, 5) },
  { id: 'aviacion_naval', es: 'Día de la Aviación Naval. Recuerda el ataque al Sheffield, en 1982.', en: 'Naval Aviation Day. It marks the attack on the Sheffield, in 1982.', cuando: el(4, 5) },
  { id: 'isla_estados', es: '10 de mayo de 1982. Hundieron al transporte Isla de los Estados.', en: 'May 10, 1982. The transport ship Isla de los Estados was sunk.', cuando: el(10, 5) },
  { id: 'argonaut', es: '21 de mayo de 1982. Un Aermacchi de la Armada atacó a la fragata Argonaut.', en: 'May 21, 1982. A Navy Aermacchi attacked the frigate Argonaut.', cuando: el(21, 5) },
  { id: 'derechos', es: 'En 1829 se creó la Comandancia de Malvinas. Por eso hoy se afirman los derechos argentinos.', en: 'The Malvinas Command was created in 1829. That is why Argentina affirms its rights today.', cuando: el(10, 6) },
  { id: 'fin_guerra', es: '14 de junio de 1982. Terminó la guerra.', en: 'June 14, 1982. The war ended.', cuando: el(14, 6), falta: 'fuente oficial' },
].map(f => ({ activa: false, ...f, quien: 'JUAN', cara: 'juan_serio', sobria: true }));

// (24 de marzo y Viernes Santo: ese dia no habla nadie, tampoco otra fecha que coincida)
const SILENCIO = [{ id: 'memoria', cuando: el(24, 3), silencio: true }, { id: 'viernes_santo', cuando: dePascua(-2), silencio: true }];

const COMUNES = [
  { id: 'fin_de_anio', activa: true, quien: 'GITANO', cara: 'gitano_sonrisa', cuando: el(31, 12), es: 'Último vuelo del año. Que sea el más bajito.', en: 'Last flight of the year. Make it the lowest one.' },
  { id: 'anio_nuevo', activa: true, quien: 'PICHÓN', cara: 'pichon_sonrisa', cuando: el(1, 1, 3), es: 'Feliz año. Todavía no rompimos nada.', en: 'Happy New Year. We haven\'t broken anything yet.' },
  { id: 'reyes', activa: true, quien: 'PICHÓN', cara: 'pichon_sonrisa', cuando: el(6, 1), es: 'Dejé agua para los camellos. Se la tomó el Turco.', en: 'I left water out for the Three Kings\' camels. El Turco drank it.' },
  { id: 'carnaval', quien: 'GITANO', cara: 'gitano_sonrisa', cuando: (...f) => dePascua(-48)(...f) || dePascua(-47)(...f), es: 'Carnaval. Al que vuelva seco no le creo que voló bajo.', en: 'It\'s Carnival. Come back dry and I won\'t believe you flew low.' },
  { id: 'pascua', quien: 'PICHÓN', cara: 'pichon_sonrisa', cuando: dePascua(0), es: 'Escondí un huevo en el hangar. No me acuerdo dónde.', en: 'I hid an egg in the hangar. I can\'t remember where.' },
  { id: 'mayo', activa: true, quien: 'GITANO', cara: 'gitano_sonrisa', cuando: el(25, 5), es: '¡Viva la Patria! Hay locro. El último lava la olla.', en: 'Long live the homeland! There\'s stew. Last one washes the pot.' },
  { id: 'bandera', activa: true, quien: 'PUMA', cara: 'puma_neutro', cuando: el(20, 6), es: 'Hoy la bandera va adelante. Nosotros, atrás.', en: 'Flag Day. Today the flag leads. We follow.' },
  { id: 'independencia', activa: true, quien: 'EL TURCO', cara: 'turco_mate', cuando: el(9, 7), falta: 'revisión tucumana', es: 'La independencia ha sido en Tucumán, vago. De nada.', en: 'Independence happened in Tucumán, pal. You\'re welcome.' },
  { id: 'amigo', quien: 'GITANO', cara: 'gitano_sonrisa', cuando: el(20, 7), es: 'Feliz día del amigo. Hoy te cubro gratis.', en: 'Happy Friend\'s Day. Today I\'ll cover you for free.' },
  { id: 'san_martin', activa: true, quien: 'PUMA', cara: 'puma_neutro', cuando: el(17, 8), es: 'San Martín cruzó los Andes. Vos cruzá el mar.', en: 'San Martín crossed the Andes. You cross the sea.' },
  { id: 'primavera', quien: 'PICHÓN', cara: 'pichon_sonrisa', cuando: el(21, 9), es: 'Primavera. Traje el mantel, por las dudas.', en: 'Spring is here. I brought a picnic blanket, just in case.' },
  { id: 'madre', quien: 'NORMA', cara: 'norma_calida', cuando: tercerDomingo(10), es: '¿Llamaste a tu mamá? Dale, yo te espero.', en: 'Did you call your mum? Go on, I\'ll wait.' },
  { id: 'tradicion', quien: 'EL TURCO', cara: 'turco_mate', cuando: el(10, 11), falta: 'revisión tucumana', es: 'El mate se ceba, no se discute.', en: 'You pour the mate. You don\'t argue about it.' },
  { id: 'arbolito', quien: 'EL TURCO', cara: 'turco_mate', cuando: el(8, 12), falta: 'revisión tucumana', es: 'He armao el arbolito con tuerca\'. No toqués ninguna.', en: 'I built the Christmas tree out of nuts and bolts. Don\'t touch any.' },
  { id: 'navidad', quien: 'VASCO', cara: 'vasco_sonrisa', cuando: el(24, 12, 25), es: 'Feliz Navidad. … Comé algo.', en: 'Merry Christmas. … Eat something.' },
  { id: 'inocentes', quien: 'PICHÓN', cara: 'pichon_risa', cuando: el(28, 12), es: 'Le saqué las alas a tu avión. Que la inocencia te valga.', en: 'I took the wings off your plane. Happy Fools\' Day.' },
  { id: 'noquis', quien: 'GITANO', cara: 'gitano_sonrisa', cuando: (y, m, d) => d === 29, es: 'Es 29: ñoquis. Y un billete abajo del plato.', en: 'It\'s the 29th: gnocchi day. Put a banknote under your plate.' },
];
export const FECHAS = [...MEMORIA, ...SILENCIO, ...COMUNES];

/** El dia de `f` en la hora de la maquina, 'AAAA-MM-DD': la clave de "ya salio hoy". */
export const diaDe = f => f.getFullYear() + '-' + String(f.getMonth() + 1).padStart(2, '0') + '-' + String(f.getDate()).padStart(2, '0');
/** 'AAAA-MM-DD' → Date al mediodia local; null si no es una fecha que exista. */
export function leeDia(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '')); if (!m) return null;
  const f = new Date(+m[1], m[2] - 1, +m[3], 12); return diaDe(f) === m[0] ? f : null;
}
/** Lo que se dice en la fecha `f`, o null. Una apagada (o un silencio) tambien TAPA a la que coincida. `todas`: tambien las apagadas. */
export function fechaDe(f, todas = false) {
  const x = FECHAS.find(q => q.cuando(f.getFullYear(), f.getMonth() + 1, f.getDate()));
  return x && !x.silencio && (x.activa || todas) ? x : null;
}
/** Lo que toca al entrar al menu: { f, dia } o null si hoy no hay nada o ya salio (`visto` = el ultimo dia que salio). */
export function fechaAlEntrar(ahora, visto) {
  const dia = diaDe(ahora), f = dia === visto ? null : fechaDe(ahora);
  return f && { f, dia };
}

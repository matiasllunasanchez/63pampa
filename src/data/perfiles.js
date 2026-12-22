// LA IDENTIDAD DE CADA AVION, MAS ALLA DE COMO SE VE (13/11/2026, el autor: "limitar las capacidades de
// diferentes habilidades para los diferentes aviones para darle sentido a cada uno… que sea mas que un skin.
// El Hercules no podria hacer piruetas como un Skyhawk o un Pucara"). Datos puros, por clave de avion
// (data/planes.js). Lo que NO esta aca sigue en planes.js: velocidad (`vuelo`), sonda, cañon, radar.
//
//   maniobras  'agil'    todas las piruetas y los frenos (el de siempre)
//              'rigido'  las de esquive y los frenos simples; sin las de giro largo (TONEL BARRIL, TIRABUZON)
//                        ni los mortales — un caza de ala delta veloz y duro
//              'pesado'  nada acrobatico: solo pegarse al piso y trepar/picar (TERRAIN MASKING, ASCENSO…)
//   rolido     cuanto de la velocidad del giro libre [Q]/[E] (core/horizon.js FREE_ROLL_V) le toca
//   bancoKm    cada cuantos km se abre el banco suelto (sin decir: BANCO_KM, data/banco_suelto.js)
//   grupos     cuanto mas (o menos) sale cada grupo de cartas en el sorteo del banco (1 = igual)
//   fallasK    cuanto mas (o menos) probable es que salga con fallas (data/fallas.js, las bases × esto)
//   frio       el FRIO y el clima (data/frio.js, systems/frio.js; 1 = como el A-4B): `hielo` cuanto hielo junta
//              (menos con antihielo: el C-130 tenia aire caliente en bordes y tomas), `canon` cuanto le afecta el
//              frio al cañon (el Colt Mk 12 del A-4 era neumatico; los DEFA de 30 mm, a gas), `sal` en el parabrisas,
//              `arranque` fallas al salir de una base helada, `turbulencia` cuanto lo sacude el frente frio.
//              Investigacion y fuentes: docs/historia/CLIMA_FRIO_AVIONES.md (lo marcado ⚠ alla es diseño)
//   esquive    la chance BASE de que un disparo que te alcanza pase de largo (0..1). Las piruetas la suben mientras
//              duran (ESQUIVE, abajo). Liviano y chico, mas; grande y lento, casi nada
//
// Lo historico que sostiene algunas: el A-4 era un avion viejo y con repuestos cortados por el embargo (mas
// fallas); de los Super Etendard no se perdio ninguno (menos fallas). El resto es diseño de juego.

import { CALIBRE_AVION } from './sistemas_buque.js';
import { RADAR_PROPIO } from './radar_propio.js';

/** Lo que cada clase de maniobras deja hacer. `null` = todo. */
export const MANIOBRAS = {
  agil: null,
  rigido: ['mask', 'climb', 'climbmax', 'dive', 'divemax', 'tonel', 'breakt', 'sturn', 'jink', 'loyo', 'hiyo', 'salto',
    'popup', 'splits', 'cobra', 'derrape', 'gsost'],
  pesado: ['mask', 'climb', 'climbmax', 'dive', 'divemax'],
};

// `rayo` (26/11, data/tuning.js TORMENTA_ELEC): cuanto le pega a la electronica un rayo cercano (1 = A-4B). Mas el Neptune
// (radar grande, mucho equipo), el Hercules y el Super Etendard (avionica de ataque); menos los entrenadores simples
// `machMax` / `machAfter` (15/12, el autor: "el Skyhawk no es supersonico, el Mirage si… mantener velocidad y limitaciones
// variadas por avion"): el TECHO de velocidad, en Mach a nivel del mar —el real del avion (fuentes en el commit)—; con la
// poscombustion entera llega a `machAfter` (licencia del juego, solo los Mirage/Dagger). null = sin techo (los lentos ya
// tienen el suyo en data/planes.js `vuelo`). `lateral`: cuanto mas rapido se corre de costado (1 = el de siempre)
// `alarmaRef` (16/12, el autor via DEMO: "la referencia es POR AVION"): sale de CRUCERO_KMH (abajo) = crucero del A-4 / el
// suyo. A su velocidad normal (run.velU 1) la alarma corre a 1/alarmaRef: el que de verdad crucero mas rapido la borra antes
const BASE = { maniobras: 'agil', rolido: 1, bancoKm: null, grupos: {}, fallasK: 1, frio: {}, esquive: 0.08, rayo: 1,
  machMax: null, machAfter: null, lateral: 1, alarmaRef: 1 };

/** EL ESQUIVE (21/11, el autor: "cualquier pirueta aumenta muchisimo las chances de no recibir disparos y esquivarlos,
 *  va a depender del avion… un % de esquive base segun avion que aumenta bastante con ciertas piruetas que puede o no
 *  puede hacer cada avion"). Cuando un DISPARO te alcanza (no un choque, no una bomba propia, no la onda) se tira la
 *  chance: base del avion + lo que suma la pirueta en curso × su clase. Si sale, pasa de largo (core/esquive.js). Las
 *  piruetas que el avion no puede hacer no suman porque no las puede hacer. Numeros de juego. */
// LA ESCALA DE LAS PIRUETAS (18/12, el autor via DEMO): 1 BASICA = un gesto (trepar, picar, pegarse), 2 QUIEBRE = una
// figura corta, 3 ACROBACIA = una figura larga o encadenada, 4 MAESTRA = la vuelta entera (el mortal), 5 AL LIMITE = la
// G SOSTENIDA. Lo que vale cada nivel: el bono de esquive mientras dura y la chance de romperle la guia a un misil al
// arrancarla. (…y el autor: "subi un poco mas la escala, sobre todo las ultimas": la subida es mas empinada arriba, y
// cada nivel trae su propio TOPE de esquive — ESQUIVE.TOPE_NIVEL — porque con el tope unico de 0,75 los niveles 3 a 5
// daban lo mismo)
export const ESQUIVE_NIVEL = [0, 0.15, 0.3, 0.42, 0.54, 0.65];
// los nombres (internos por ahora: donde se muestran no esta decidido). En ingles: data/en/datos.js
export const NIVEL_NOMBRE = [null, 'BÁSICA', 'QUIEBRE', 'ACROBACIA', 'MAESTRA', 'AL LÍMITE'];
export const COMPLEJIDAD = {
  climb: 1, climbmax: 1, dive: 1, divemax: 1, mask: 1, popup: 1, salto: 1,
  tonel: 2, sturn: 2, jink: 2, hiyo: 2, loyo: 2, cobra: 2,
  breakt: 3, splits: 3, derrape: 3, barrel: 3, spin: 3, cielo: 3, barrena: 3, isl_vertical: 3,
  mortal: 4, cobrainv: 4, isl_vuelta: 4,
  gsost: 5,
};
export const ESQUIVE = {
  TOPE: 0.75,               // nunca invulnerable: aun en la mejor pirueta, uno de cada cuatro te pega
  // (18/12) …salvo que la pirueta en curso sea de las altas: su nivel (COMPLEJIDAD) trae un tope propio. Nunca 1: aun en
  // la G SOSTENIDA, uno de cada ocho te pega
  TOPE_NIVEL: [0.75, 0.75, 0.78, 0.81, 0.85, 0.88],
  // lo que suma cada pirueta MIENTRAS DURA (data/moves.js; las de las islas con `isl_` + su clase)
  // (18/12, el autor via DEMO: "toda pirueta da buena chance de esquivar, y cuanto mas compleja, mas") — sale de la ESCALA
  // por complejidad (abajo, ESQUIVE_NIVEL / COMPLEJIDAD), y el mismo numero es la chance de que un misil guiado te PIERDA
  // al arrancarla (systems/moves.js romperGuia)
  PIRUETA: null,
  // ROLAR TAMBIEN ESQUIVA (30/11, el autor: "rolar aumenta la probabilidad de esquivar misiles o lo que sea? DEBERIA"): el
  // giro libre [Q]/[E] (core/horizon.js) suma hasta esto rolando a la velocidad del tonel, en proporcion a lo rapido que
  // gira (un avion que rola lento suma menos) y por su clase. No se apila con la pirueta: cuenta la mayor de las dos.
  ROLIDO: 0.3,
  // …PERO SOLO EL GOLPE DE ROLIDO (18/12, el autor via DEMO: "que no se pueda spamear y pasar el nivel"; medido en Node:
  // rolar sin soltar dejaba el esquive clavado en el tope, gratis). El bono es entero el primer PLENO s de giro seguido, se
  // apaga del todo a los APAGA s y vuelve recien tras RECARGA s sin rolar (core/horizon.js lleva la cuenta)
  ROLIDO_FRESCO: { PLENO: 1, APAGA: 2, RECARGA: 1 },
  // LA VELOCIDAD MANDA (12/12, core/esquive.js): base = (la del avion + K) × la velocidad sobre la de siempre (tope MAX), y
  // la pirueta la multiplica por 1 + PIRUETA × su bono. Un A-4 (0,08): zona 1 ~0,17, zona 4 ~0,36, con turbo ~0,53; en
  // pleno mortal (bono 0,5) se duplica, hasta TOPE. Despacio te pegan mas; rapido, el peligro es chocar
  VEL: { K: 0.25, MAX: 1.7, PIRUETA: 2 },
  // cuanto del bono de la pirueta le toca a cada clase de avion (uno duro la hace mas lenta y abierta)
  CLASE: { agil: 1, rigido: 0.85, pesado: 0.6 },
  // LO QUE SE ESQUIVA: lo que te tiran. Chocar, la bomba propia, la onda y los palos del buque, no.
  // ROMPER LA GUIA al arrancar una pirueta (18/12): solo los misiles guiados a menos de RANGO de profundidad, y cada misil
  // tira una sola vez cada CD segundos (encadenar toneles no lo deja tirar de nuevo enseguida)
  ROMPE: { RANGO: 170, CD: 2.5 },
  CAUSAS: ['death_aa', 'death_aagun', 'death_gunfire', 'death_missile', 'death_sidewinder', 'death_aden', 'death_caza',
    'death_popa', 'death_45', 'death_seacat', 'death_seawolf', 'death_seadart'],
};
ESQUIVE.PIRUETA = Object.fromEntries(Object.entries(COMPLEJIDAD).map(([id, n]) => [id, ESQUIVE_NIVEL[n]]));


// EL ALA DELTA AL RAS (23/11, el autor: "Dagger/Mirage no pueden hacer todas las piruetas cerca del agua" — "poca
// maniobrabilidad a baja altura: su ala en delta perdia energia rapidamente al girar cerrado"): por debajo de `alto` m no
// salen las de giro cerrado y los frenos (`sin`); arriba, las de su clase como siempre
const RAS_DELTA = { alto: 25, sin: ['breakt', 'sturn', 'splits', 'loyo', 'cobra', 'derrape', 'mortal', 'cobrainv', 'gsost'] };
// EL A-4B SKYHAWK, SUBSONICO PERO AGIL (15/12, el autor: "mas agilidad lateral y demas para el A-4B"): pierde el
// estampido (no pasa Mach 0,9 al ras: skyhawk.org, Francillon) y a cambio se corre mas de costado, rola mas rapido y
// esquiva mas. Numeros de juego, medidos en Node contra el esquive de antes
const A4B_MACH = 0.9;
export const A4B_AGIL = { LATERAL: 1.2, ROLIDO: 1.25, ESQUIVE: 0.15 };
export const PERFILES = {
  // los SKYHAWK: el caballo de tiro. Todo, la base de todo; el banco le tira bombas y taller, y se rompe mas
  // (23/11, el autor: "en el tutorial no estoy viendo la brujula, pongamos la brujula en el Skyhawk tambien"): `brujula: true`
  // — la brujula en todos los modos, como el Super Etendard, pero CON el termometro (que se corre al hueco de al lado)
  sky: { machMax: A4B_MACH, lateral: A4B_AGIL.LATERAL, rolido: A4B_AGIL.ROLIDO, esquive: A4B_AGIL.ESQUIVE, fallasK: 1.3, grupos: { armas: 1.3, taller: 1.5 }, frio: { brujula: true } },
  // (6/12: el A-4C es la misma celula que el A-4B)
  a4c: { machMax: 0.9, esquive: 0.1, fallasK: 1.3, grupos: { armas: 1.3, taller: 1.5 }, frio: { brujula: true } },
  a4q: { machMax: 0.9, esquive: 0.1, fallasK: 1.3, grupos: { armas: 1.3, taller: 1.5 }, frio: { arranque: 1.1, brujula: true } },
  // el DAGGER: rapido y nervioso, de ala delta. Rola un poco menos y no hace las de giro largo; el banco, cañon
  dagger: { machMax: 1.13, machAfter: 1.3, esquive: 0.12, maniobras: 'rigido', rolido: 0.9, grupos: { armas: 1.6 }, frio: { canon: 0.5, turbulencia: 0.9 }, ras: RAS_DELTA },
  // el SUPER ETENDARD: el del Exocet. Menos cartas (cada 8 km) pero inteligencia; casi no falla
  // (23/11, el autor: "el Super Etendard no se le congelan las alas; el salitre y el agua no le afectan tanto, tardan mucho
  // mas: tenian un sistema de soplado caliente") — sin hielo, y la sal se pega mucho mas despacio. A VERIFICAR
  // (23/11, el autor: "el Super Etendard no tenia problema de temperatura: quitemos el termometro y pongamos la brujula"):
  // `termometro: false` — sin reloj de temperatura en el tablero; en su lugar, la brujula (pasillo e islas)
  supere: { machMax: 0.97, rayo: 1.2, esquive: 0.09, rolido: 0.9, bancoKm: 8, grupos: { inteligencia: 2 }, fallasK: 0.5, frio: { canon: 0.5, arranque: 0.7, hielo: 0, sal: 0.35, termometro: false } },
  // el MIRAGE 5P: el mas rapido y el mas duro de rolar; armas y defensa
  mirage: { machMax: 1.13, machAfter: 1.3, esquive: 0.12, maniobras: 'rigido', rolido: 0.85, grupos: { armas: 1.4, defensa: 1.3 }, frio: { canon: 0.5, turbulencia: 0.9 }, ras: RAS_DELTA },
  // los LIVIANOS: rolan rapido, hacen todo, y el banco abre mas seguido (baratos, faciles de atender)
  pucara: { rayo: 0.8, esquive: 0.15, rolido: 1.35, bancoKm: 5, frio: { canon: 0.8, sal: 0.5, arranque: 1.5, turbulencia: 1.3 } },
  mb339: { machMax: 0.75, rayo: 0.9, esquive: 0.16, rolido: 1.3, bancoKm: 5, frio: { canon: 0.5, arranque: 1.4, turbulencia: 1.3 } },
  pampa: { machMax: 0.7, rayo: 0.9, esquive: 0.16, rolido: 1.25, bancoKm: 5, frio: { canon: 0.5, arranque: 0.8, turbulencia: 1.2 } },
  // el HERCULES: 70 toneladas. Nada acrobatico, rola lentisimo; el banco le da municion, taller y chapa
  herc: { rayo: 1.2, esquive: 0.02, maniobras: 'pesado', rolido: 0.25, grupos: { taller: 1.6, defensa: 1.5 }, frio: { hielo: 0.2, sal: 0.6, arranque: 0.8, turbulencia: 0.5 } },
  // los de patrulla y transporte de las secundarias
  neptune: { rayo: 1.4, esquive: 0.03, maniobras: 'pesado', rolido: 0.3, frio: { hielo: 0.4, sal: 0.7, arranque: 1.3, turbulencia: 0.6 } },
  guarani: { esquive: 0.05, maniobras: 'pesado', rolido: 0.35, frio: { turbulencia: 0.9 } },
  // el ESCUADRON FENIX (civiles): rolan como lo que son, ejecutivos
  learjet: { machMax: 0.72, maniobras: 'rigido', rolido: 0.7, frio: { hielo: 0.3, arranque: 0.8, turbulencia: 0.8 } },
  citation: { machMax: 0.7, maniobras: 'rigido', rolido: 0.7, frio: { hielo: 0.4, turbulencia: 0.9 } },
  merlin: { maniobras: 'rigido', rolido: 0.65, frio: { hielo: 0.4 } },
  mu2: { maniobras: 'rigido', rolido: 0.7, frio: { hielo: 0.6, turbulencia: 0.9 } },
  aerostar: { maniobras: 'rigido', rolido: 0.75, frio: { hielo: 0.7, turbulencia: 1.1 } },
  // los CHINOOK (sin armas en el juego): rotores sin antihielo, mojados y sacudidos
  chinook_faa: { esquive: 0.03, frio: { hielo: 1.5, sal: 0.8, arranque: 1.3, turbulencia: 1.4 } },
  chinook_ej: { esquive: 0.03, frio: { hielo: 1.5, sal: 0.8, arranque: 1.3, turbulencia: 1.4 } },
  commander: { maniobras: 'rigido', rolido: 0.65, frio: { hielo: 0.5 } },
};

/** El perfil del avion `key` (con los valores por defecto donde no dice). */
// EL CRUCERO REAL de cada avion, en km/h (16/12, el autor via DEMO: la alarma por avion, opcion "crucero real"). Ancla: el
// A-4 a 801 (valor de juego elegido por el autor: GlobalSecurity, solo un fragmento de busqueda — pagina bloqueada, sin variante
// ni altura, NO VERIFICADO). Las alturas de las fuentes no son iguales: la comparacion es aproximada. `alarmaRef` = A-4 / este.
// Fuente y confianza, una por renglon:
const CRUCERO_A4 = 801;
export const CRUCERO_KMH = {
  sky: 801, a4c: 801, a4q: 801,   // GlobalSecurity A4D (fragmento, no verificado) — confianza: ninguna, valor del autor
  dagger: 956,      // = Mirage 5 (mismo fuselaje; el del Nesher no tiene fuente) — decision del autor
  mirage: 956,      // 516 kn, sin altura, Mirage 5 generico — Donald & Lake, Encyclopedia of World Military Aircraft (1996) p.129 — media
  supere: 966,      // 600 mph, sin altura — Air & Space Forces Magazine, Airpower Classics: Super Etendard, oct 2012 — media-baja
  mb339: 817,       // 441 kt TAS / M0,77, sin altura — SkyBrary M339 (fragmento de busqueda) — baja
  pampa: 747,       // 403 kn a 4000 m — Jane's All the World's Aircraft 1988–89 pp.3–4 — media-alta
  herc: 541,        // 292 kn, sin altura (C-130H) — Wikipedia, ficha del C-130H — media
  pucara: 430,      // 230 kn economico a 1800 m — Jane's Civil & Military Upgrades 1994–95 pp.2–4 — media
  neptune: 333,     // 180 kn, sin altura (P-2H) — Wilson, Combat Aircraft since 1945 (2000) p.82 — media
  learjet: 815,     // 440 kt, sin altura (35A) — AOPA Pilot, Quick Look: Learjet 35/36, may 2013 — media (crucero alto)
  citation: 661,    // 357 kn a 35000 ft (Citation I) — Jane's Civil & Military Upgrades 1994–95 pp.300–301 — media
  merlin: 560,      // 300 kn a 10000 ft, crucero maximo (Merlin IIIC) — Jane's 1982–83 pp.364–366 — media (no se cual uso la FAA)
  mu2: 483,         // 261 kn a 25000 ft, economico (MU-2L) — Jane's 1976–77 pp.127–129 — media
  aerostar: 476,    // 257 kt crucero maximo (601P), sin altura — Plane & Pilot, Piper Aerostar 600/601/700P — baja-media
  commander: 517,   // 279 kt a 20000 ft, normal (690A) — Twin Commander, ficha del 690A — media-alta
  guarani: 450,     // 240 kn economico, sin altura — Jane's 1965–66 pp.3–4 — media
  chinook_faa: 254, chinook_ej: 254,   // 137 kt (CH-47C), sin altura — aero-web.org (fragmento, sin fuente) — baja
  uh1h: 204,        // 110 kn a 5700 ft — Jane's 1987–88 p.365 — media-alta
  bell212: 185,     // 100 kn — Bell 212 RFM BHT-212IFR-FM-1 rev 3 — media-alta
  puma_ej: 248, puma_pna: 248,   // 134 kn economico (SA 330H, no L) — Jane's 1976–77 p.41 — media
  a109: 285,        // 154 kt normal (A109A) — GlobalAir (fragmento) — baja
  t34c: 396,        // 214 kn a 17000 ft, crucero maximo — Jane's 1988–89 pp.329–330 — media
  skyvan: 278,      // 150 kn economico a 10000 ft (Skyvan 3) — Jane's Civil & Military Upgrades 1994–95 pp.228–229 — media-alta
};
export const perfilDe = key => ({ ...BASE, ...(CRUCERO_KMH[key] ? { alarmaRef: CRUCERO_A4 / CRUCERO_KMH[key] } : {}), ...(PERFILES[key] || {}) });

/** ¿El avion `key` puede hacer la maniobra `id` (data/moves.js / data/upgrades.js)? `alto` (m sobre el agua o el suelo,
 *  opcional): al ras, el ala delta no hace las de giro cerrado (`ras`). */
export function puedeManiobra(key, id, alto) {
  const pf = perfilDe(key), lista = MANIOBRAS[pf.maniobras];
  if (lista && !lista.includes(id)) return false;
  return !(alto != null && pf.ras && alto < pf.ras.alto && pf.ras.sin.includes(id));
}
/** ¿La maniobra `id` la frena SOLO la altura? (para avisar: "al ras no") */
export function frenaAlRas(key, id, alto) {
  const pf = perfilDe(key);
  return !!(pf.ras && alto != null && alto < pf.ras.alto && pf.ras.sin.includes(id) && puedeManiobra(key, id));
}

/** LA CONFIGURACION DEL AVION, en piezas con su dibujo (13/11, el autor: "tener antes de empezar clara la
 *  configuracion del avion… un panel separado, con iconos y un hover"). La dibuja render/menus.js debajo del avion
 *  en el selector: cada pieza es un icono de la hoja de las cartas (`icono`, data/iconos_cartas.js), un rotulo
 *  corto debajo (`r`), si la tiene o no (`ok`: false la tacha) y el detalle que sale al pasar el mouse (`t`).
 *  Solo dice lo que ya decide el juego (planes.js, este perfil, el calibre y el radar). */
/** `op.libro` (21/12, el autor via DEMO, eligiendo avion en el LIBRO DE VUELO: "esta descripcion aca no aplica porque estoy por
 *  jugar una mision historica porque me hablas de modos de juego ?"): sin lo que es de los modos sueltos — la MEJORA cada tantos
 *  km (el banco: solo `suelto()` en game.js) y las FALLAS (su texto es de POR LA PATRIA y CICLO) — y el Exocet sin el "se gana
 *  como mejora": en el libro lo trae la carga de la mision. */
export function capacidadesDe(pl, lang = 'es', op = {}) {
  if (!pl) return [];
  const libro = !!op.libro;
  const en = lang === 'en', pf = perfilDe(pl.key), out = [];
  const pz = (icono, ok, r, es, eng) => out.push({ icono, ok, r, t: en ? eng : es });
  const cal = CALIBRE_AVION[pl.key] || '20';
  if (pl.sinArmas) pz('canon', false, en ? 'No gun' : 'Sin cañón', 'Sin armas: ni cañón, ni bombas, ni chafitas', 'No weapons: no gun, bombs or chaff');
  else if (pl.nuncaCanon) pz('canon', false, en ? 'No gun' : 'Sin cañón', 'Sin cañón: ataca con bombas', 'No gun: it attacks with bombs');
  else if (pl.sinCanon) pz('canon', false, en ? 'Gun: upgr.' : 'Cañón: mejora', 'Sin cañón: se gana como mejora', 'No gun: earned as an upgrade');
  else if (pl.canon) pz('canon', true, en ? 'Own gun' : 'Cañón propio', 'Su propio cañón', 'Its own gun');
  else pz('canon', true, (en ? 'Guns ' : 'Cañón ') + cal + ' mm', 'Dos cañones de ' + cal + ' mm', 'Two ' + cal + ' mm guns');
  if (pl.key === 'supere') pz('exocet', true, 'Exocet', libro ? 'Puede llevar el Exocet AM39' : 'Puede llevar el Exocet AM39 (se gana como mejora)', libro ? 'Can carry the Exocet AM39' : 'Can carry the Exocet AM39 (earned as an upgrade)');
  // (13/11, el autor: "no se entiende que es SI / NO"): el rotulo NOMBRA la cosa; si no la tiene, va en gris
  pz('hercules', pl.sonda !== false, en ? 'Tanker' : 'Chancha',
    pl.sonda === false ? 'Sin sonda de reabastecimiento: no hay Chancha' : 'Reabastece en vuelo de la Chancha (el KC-130)',
    pl.sonda === false ? 'No refuelling probe: no tanker' : 'Refuels in flight from the tanker (the KC-130)');
  const radar = RADAR_PROPIO.AVIONES.includes(pl.key), corto = radar && (pl.key === 'dagger' || pl.key === 'mirage');
  pz('radar', radar, corto ? (en ? 'Short radar' : 'Radar corto') : 'Radar',
    corto ? 'Radar corto: marca lo que tenés adelante y cerca' : radar ? 'Radar propio de busqueda' : 'Sin radar propio',
    corto ? 'Short radar: marks what is close ahead' : radar ? 'Own search radar' : 'No search radar');
  const man = pf.maniobras;
  pz('pirueta', man !== 'pesado', man === 'rigido' ? (en ? 'Some manoeuv.' : 'Piruetas limit.') : (en ? 'Manoeuvres' : 'Piruetas'),
    (man === 'pesado' ? 'Ninguna pirueta ni freno: solo pegarse al piso y trepar o picar' : man === 'rigido' ? 'Piruetas y frenos, sin tonel barril, tirabuzón ni los mortales' : 'Todas las piruetas y los frenos')
      + (pf.ras ? '; al ras, ni las de giro cerrado ni los frenos (el ala delta pierde energía)' : ''),
    (man === 'pesado' ? 'No piruetas or brakes: only hugging the ground and climbing or diving' : man === 'rigido' ? 'Piruetas and brakes, without barrel roll, corkscrew or back flips' : 'Every pirueta and brake')
      + (pf.ras ? '; down low, no tight turns or brakes (the delta wing bleeds energy)' : ''));
  // EL ESQUIVE (21/11): la base, y cuanto le rinde una pirueta (la clase)
  const esq = Math.round(pf.esquive * 100), cla = Math.round(ESQUIVE.CLASE[man] * 100);
  pz('casco', true, (en ? 'Dodge ' : 'Esquive ') + esq + '%',
    'Un disparo que te alcanza pasa de largo el ' + esq + '% de las veces; en plena pirueta, mucho más' + (cla < 100 ? ' (las piruetas le rinden el ' + cla + '%)' : ''),
    'A hit that reaches you misses ' + esq + '% of the time; mid-manoeuvre, far more' + (cla < 100 ? ' (manoeuvres give ' + cla + '%)' : ''));
  const rol = pf.rolido < 0.5 ? ['MUY LENTO', 'VERY SLOW'] : pf.rolido < 0.95 ? ['LENTO', 'SLOW'] : pf.rolido > 1.1 ? ['RÁPIDO', 'FAST'] : ['NORMAL', 'NORMAL'];
  // LA VELOCIDAD MAXIMA (15/12, el autor: "va a ser un spec mas para diferenciar los Dagger de los A-4"): el techo en Mach
  // (`machMax`) donde lo hay —SUPERSÓNICO si pasa Mach 1—; los lentos sin techo, el % del Skyhawk de siempre
  const vel = pl.vuelo && pl.vuelo.vel ? Math.round(pl.vuelo.vel * 100) : 100;
  const mStr = m => (en ? m.toFixed(2) : m.toFixed(2).replace('.', ','));
  if (pf.machMax) {
    const sup = pf.machMax >= 1, mA = pf.machAfter && pf.machAfter > pf.machMax ? pf.machAfter : null;
    pz('reloj', true, sup ? (en ? 'Super- sonic' : 'Super- sónico')   /* (en dos renglones: entero se apretaba) */ : (en ? 'Max Mach ' : 'Máx. Mach ') + mStr(pf.machMax),
      (sup ? 'Rompe la barrera del sonido: Mach ' + mStr(pf.machMax) + ' al ras' + (mA ? ', Mach ' + mStr(mA) + ' con la poscombustión entera' : '')
        : 'Velocidad máxima al ras: Mach ' + mStr(pf.machMax) + '. No rompe la barrera del sonido, ni en picada') + ' · rolido con Q / E ' + rol[0].toLowerCase(),
      (sup ? 'Breaks the sound barrier: Mach ' + mStr(pf.machMax) + ' at sea level' + (mA ? ', Mach ' + mStr(mA) + ' on full afterburner' : '')
        : 'Top speed at sea level: Mach ' + mStr(pf.machMax) + '. It never breaks the sound barrier, not even diving') + ' · Q / E roll ' + rol[1].toLowerCase());
  } else pz('reloj', true, (en ? 'Speed ' : 'Vel. ') + vel + '%', 'Velocidad ' + vel + '% del Skyhawk · rolido con Q / E ' + rol[0].toLowerCase(),
    'Speed ' + vel + '% of the Skyhawk · Q / E roll ' + rol[1].toLowerCase());
  // lo de los modos sueltos (el banco y las fallas): se aclara que es de ahi
  const G = { armas: ['armas', 'weapons'], defensa: ['defensa', 'defence'], alcance: ['alcance', 'range'], poderes: ['poderes', 'powers'],
    taller: ['taller', 'workshop'], inteligencia: ['inteligencia', 'intelligence'], piruetas: ['piruetas', 'manoeuvres'] };
  const mas = Object.keys(pf.grupos).filter(g => pf.grupos[g] > 1).map(g => G[g] ? G[g][en ? 1 : 0] : g);
  if (libro) return out;   // (lo que sigue es de los modos sueltos)
  const km = pf.bancoKm || 6;
  pz('cajon', true, (en ? 'Upgr. ' : 'Mejora ') + km + ' km', 'En Por la Patria y Ciclo de Muerte: una mejora cada ' + km + ' km' + (mas.length ? ', con más cartas de ' + mas.join(' y ') : ''),
    'In Survival and Death Cycle: an upgrade every ' + km + ' km' + (mas.length ? ', with more ' + mas.join(' and ') + ' cards' : ''));
  const fk = pf.fallasK;
  pz('caja_herr', true, fk > 1.05 ? (en ? 'More faults' : 'Más fallas') : fk < 0.95 ? (en ? 'Fewer faults' : 'Menos fallas') : (en ? 'Faults' : 'Fallas'),   // (5/12: «FALLAS -» se leia cortado; en dos renglones, como las demas)
    fk > 1.05 ? 'Fallas más frecuentes (Por la Patria y Ciclo de Muerte): avión viejo, repuestos cortados por el embargo' : fk < 0.95 ? 'Casi no falla (Por la Patria y Ciclo de Muerte)' : 'Fallas normales (Por la Patria y Ciclo de Muerte)',
    fk > 1.05 ? 'More frequent faults (Survival and Death Cycle): old airframe, spares cut by the embargo' : fk < 0.95 ? 'Rarely fails (Survival and Death Cycle)' : 'Normal faults (Survival and Death Cycle)');
  return out;
}

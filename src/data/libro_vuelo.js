// EL LIBRO DE VUELO — las misiones REALES de la demo / acceso anticipado.
// docs/historia/misiones/PROMPT_DEMO_MISIONES_REALES.md y LIBRO_DE_VUELO.md.
//
// Cuatro salidas que pasaron de verdad, una por avion, cada una con su dia y su hora. Se eligen
// desde HISTORIA → LIBRO DE VUELO: primero se lee el contexto, despues se elige el avion (uno de
// los que volaron ese dia, con la carga que llevaba) y se vuela; al final se cuenta lo que pasó,
// salga como salga la corrida.
//
// POR QUE UN ARCHIVO APARTE Y NO ENTRADAS EN missions.js: por la misma razon que el banco de
// pruebas (ver pruebas_misiones.js). `MISSIONS` es LA CAMPAÑA — su largo decide cuando termina el
// juego y `SHIP_MISSIONS` la sortea en el CICLO DE MUERTE. Estas no son campaña: en el juego
// completo son las MISIONES SUELTAS que la campaña desbloquea (MISIONES_SUELTAS.md), y en la demo
// son lo unico que se juega. `game.js` las concatena al final de `NIVELES` para resolverlas por
// indice, y nada que recorra la campaña se entera de que existen.
//
// LAS REGLAS QUE NO SE NEGOCIAN (autor, 12/10):
//   · SIN NOMBRES DE PERSONAS REALES en pantalla. Van matriculas, indicativos de escuadrilla y
//     «PILOTO». Fechas, horas, lugares, aviones, buques y cifras si, y exactos.
//   · NO SE INVENTA TEXTO. La prosa —el contexto, la descripcion de la fila, lo que pasó— se
//     propuso en LIBRO_DE_VUELO.md y el autor la aprobo el 12/10. Un texto nuevo sigue el mismo
//     camino: se propone ahi, y hasta el OK va como `PENDIENTE`.
//   · De dia. El avion es el del hecho. Lo que no existe en el juego (el Sea Wolf de la Brilliant,
//     la antiaerea propia de Pradera del Ganso, la Snakeye) NO se finge: se anota como pendiente.
//   · LOS SKYHAWK, UNA SOLA VIDA (13/12, el autor: "Los skyhawks en libro de vuelo solo tienen una vida"; "son cuatro
//     skyhawks pero los usa la maquina"). Toda fila de A-4 (sky, a4c, a4q) lleva `squad: 1` —volas uno, sin relevo: si
//     te bajan o erras, la mision se pierde— y los demas de la escuadrilla despegan y vuelan con vos como
//     `despeganCon` (los vuela la maquina, no son vidas). `filaN` mantiene en el menu cuantos volaron.
//   · EL DESPEGUE ES AUTOMATICO (21/11), con el rotulo tipeado — SALVO EL INVINCIBLE (13/12, el autor): ahi se despega a
//     mano, como en POR LA PATRIA y el CICLO (`despegueJugable`). Y sus hojas se parten: las de los dos aviones antes de
//     ELEGI TU AVION y las del elegido despues (`contexto` por avion).
import { CAMPAIGN_CFG } from './missions.js';
import { EN_MISIONES } from './en/misiones.js';   // (el ingles de las tarjetas: core/dialogue.js elige `es` o `en`)

/** LA CAMPAÑA, BLOQUEADA EN LA DEMO. Es la unica perilla: con `true` la fila de EL CUADERNO DE MATEO
 *  se ve en gris con su candado y CONTINUAR desaparece (no hay partidas que retomar de una campaña
 *  que no se puede jugar). El SELECTOR DE MISIONES del modo dev la sigue abriendo: es la herramienta. */
export const CAMPANA_BLOQUEADA = true;

/** El texto que todavia no tiene el OK del autor. Se ve en pantalla A PROPOSITO: una caja vacia
 *  se confunde con un bug, y un texto inventado se confunde con uno aprobado. */
export const PENDIENTE = '[ texto pendiente del OK del autor ]';

const P = over => ({ ...CAMPAIGN_CFG, ...over });

// EL LARGO DE LA IDA, en metros de juego (la vuelta mide lo mismo). Eran 6 km, el de IDA Y VUELTA
// SMALL, y no alcanzaba (autor, 12/10: "¿por que es TAN RAPIDA la llegada al Sheffield?" y "¿por que
// no recargamos con el Hercules antes del radar?"). Las dos eran la misma cuenta: el tramo entre la
// cita con el Hercules y la linea del radar es ~12% de la ida, y con 6 km eso son ~700 m — once
// segundos, contra los ~6 que tarda en llegar mas los ~11 que tarda en llenarte. Llegaba cuando ya
// se estaba entrando al radar y se despedia. Con 20 km el tramo dura ~45 s y la ida, ~2:20.
// (La NAFTA no cambia con el largo: con `ruta` se cobra en km reales, ver core/ruta.js.)
const LARGO = 20000;
const PAR = 13000;   // el de IDA Y VUELTA SMALL (4000 a 6 km), a escala

// LO QUE NACE (el `solo` de cada fase). Lo de siempre es MUNDO: la ola, la bandada, el globo de
// barrera, los postes. Lo que se agrega por salida es lo que habia ESE dia en ESE lugar — el 12 de mayo
// las islas eran nuestras y sobre la tierra no hay antiaerea enemiga; el 21, en San Carlos, si.
const MAR = ['ola', 'birds'];
const DEFENSA = ['ola', 'birds', 'balloon', 'poles'];
const FLOTA = ['ola', 'birds', 'helo'];                                     // los helicopteros de la flota
const DESEMBARCO = ['ola', 'birds', 'helo', 'aa', 'manpad', 'lcu'];        // San Carlos, 21 de mayo
const TIERRA_NUESTRA = ['birds', 'poles', 'tree', 'tower', 'flag'];         // las islas, antes del desembarco

/** LAS FASES de una salida real: el molde de IDA Y VUELTA SMALL (t17) SIN SU RADIO — las lineas de
 *  fase de t17 son de Puma y Condor, personajes de la campaña, y aca no vuela nadie de la campaña.
 *
 *    lejos    lo que nace en la primera mitad del rasante (por defecto, mar)
 *    cerca    lo que nace en la segunda mitad y en el blanco
 *    blanco   claves extra del tramo del blanco (la cita de la Plymouth)
 *    vuelta   la lista de tramos de la vuelta, `{ hasta, ...claves }`, de 1 a 2. Por defecto, una
 *             vuelta TRANQUILA — el playtest (12/10): "la dificultad al pasar el barco es muy dificil,
 *             y creo que se muere la nafta". El tipo `vuelta` sube solo la siembra al 160% y prende LA
 *             COLA; aca se escribe a la baja, y con bidones.
 *    grito    claves extra del PRIMER tramo de la vuelta (la cita de la Ardent: se dice una vez)
 *    casa     false = sin vuelta: el climax cierra la mision (el Pulso del Sheffield)
 */
const VUELTA_TRANQUILA = [{ hasta: 1.5, obstacles: 0.7, caza: 0 }, { hasta: 2.0, obstacles: 0.5, caza: 0 }];
// MAS QUE ESQUIVAR EN LA IDA (17/11, el autor: "la parte donde el avion solo vuela tiene pocas
// complicaciones, pocas olas, pocos pajaros… hay que meterle mas"). Con `solo: MAR` el sorteo de la mezcla
// de mar descarta casi todo lo que no es ola ni bandada y deja huecos: la densidad se sube a mano en el
// transito y el descenso, y un poco en la primera mitad del rasante. (1 = la de siempre.)
const IDA_DENSA = 2.2, RASANTE_DENSO = 1.5;
// `ida`: claves que van a TODOS los tramos de la ida (23/11: `aves`, `olas`, `rafagas` — data/fases y systems/spawn.js)
function fases({ lejos = MAR, cerca = DEFENSA, blanco = {}, vuelta = VUELTA_TRANQUILA, grito = {}, casa = true, transito = 0.25, ida: todaIda = {} } = {}) {
  // EL TRANSITO ALTO ES UN CUARTO DE LA IDA (en t17 era 16%): es donde ocurre la cita con el Hercules,
  // y tiene que alcanzar para que llegue, te enganche y te llene ANTES de la linea del radar (que se
  // ancla al comienzo del descenso). Con 16% pasaba de largo (autor, 12/10).
  // `transito` ESTIRA EL TRANSITO ALTO (EL INVINCIBLE, 23/11: la Chancha recien con la nafta en rojo): el tramo alto
  // termina en `transito` y lo que sigue se corre en proporcion. La mision que lo use alarga su `goal.dist` para que el
  // resto dure lo mismo (ver `estirar`). El silencio de radio queda a los mismos metros antes de la linea.
  const T = transito, d = (1 - T) / 0.75, tras = p => +(T + (p - 0.25) * d).toFixed(4);
  const ida = [
    { tipo: 'transito', hasta: +(0.12 * T / 0.25).toFixed(4), solo: MAR, obstacles: IDA_DENSA, bombs: 0, bidones: false },
    { tipo: 'transito', hasta: +(T - 0.06 * d).toFixed(4), solo: MAR, obstacles: IDA_DENSA, bombs: 0, bidones: false },
    // EL SILENCIO DE RADIO (autor, 14/10): unos km antes de la linea del radar (~110 reales, 7-8 s de
    // vuelo: la linea es larga y tiene que poder leerse entera ANTES de entrar; al 0.22 eran 4 s) el amigo lo
    // dice. Si ya no queda ningun amigo en el aire, la linea no suena (ver radioTramo en game.js).
    { tipo: 'transito', hasta: T, solo: MAR, obstacles: IDA_DENSA, bombs: 0, bidones: false, radio: 'libro_radar_silencio' },
    { tipo: 'descenso', hasta: tras(0.30), solo: MAR, obstacles: IDA_DENSA, bombs: 0, bidones: false },
    { tipo: 'rasante', hasta: tras(0.55), solo: lejos, obstacles: RASANTE_DENSO, bombs: 0, bidones: false },
    { tipo: 'rasante', hasta: tras(0.82), solo: cerca, bombs: 0, bidones: false },
    { tipo: 'filo', hasta: tras(0.88), radar: 6, bombs: 0, bidones: false },
    { tipo: 'blanco', hasta: 1, solo: cerca, bombs: 0, bidones: false, ...blanco },
  ];
  // SIN VUELTA (`casa: false`): el climax cierra la mision. Es el caso del PULSO — despues de la
  // cinematica no hay pasillo de regreso que funcione (se volaba con el mar en negro, 12/10).
  for (const f of ida) Object.assign(f, todaIda);
  if (!casa) return ida;
  return ida.concat(vuelta.map((v, i) => ({ tipo: 'vuelta', bombs: 0, bidones: true, ...v, ...(i === 0 ? grito : {}) })));
}

// EL CFG DE LA SALIDA: el de IDA Y VUELTA SMALL (nafta prendida, mar variado, sin globos), con el
// clima del dia. `squad` es CUANTOS AVIONES VOLARON: el escuadron de la corrida es la escuadrilla
// real, y el relevo pasa al avion de al lado como en la campaña.
const cfgReal = over => P({ fuelOn: true, fuelScale: 0.065, globos: false, mar: 'variado', ...over });

// ---------------------------------------------------------------------------------------------
// r1 · EL SHEFFIELD — 4 de mayo de 1982
// Fuentes: Armada Argentina; Gaceta Aeronautica; RNA. Despegue de Rio Grande 09:45 (la Gaceta dice
// 09:44), reabastecidos por un KC-130 en la ida, Exocet lanzados a las 11:04 desde 20-30 millas,
// aterrizaje 12:04 (el prompt decia 12:10). Niebla y bruma: regla del 2 al 12 de mayo.
// EL CLIMAX ES EL PULSO: subir, prender el radar una vez, cargar el blanco, soltar y bajar.
// SIN DEFENSA EN LA IDA: el lanzamiento fue a 20-30 millas, nunca se acercaron al buque.
// (26/11, el autor: "agreguemos busqueda… quitemos los helicopteros… EL NEPTUNE DIO LA POSICION EXACTA… la seleccion no
// tiene sentido"): se vuela como el Super Etendard de EL INVINCIBLE — `lanzamiento` abre la ZONA AZUL de la barra
// (el radar tira el dado, mas facil arriba), PATRIA 2 avisa y en la zona se lanza; el tramo es solo mar (game.js
// `tramoMar`). La BASE avisa por radio que el Neptune paso la posicion. Sin la despedida de los A-4C: el Exocet pega.
// EL TRANSITO LARGO DEL SHEFFIELD (26/11, el autor: "la distancia deberia ser mas larga, la Chancha viene a recargar
// cuando no gaste casi nada de nafta; tiene que justificarse al menos a la mitad; no modifiques el gasto, modifica la
// distancia"): como EL INVINCIBLE, el tramo alto se estira (SHE_TRANSITO) y el resto dura lo mismo. `sheT` lleva una
// fraccion del molde de siempre (transito 0.25) a la de ahora — para lo que se escribe a mano, como la zona azul.
const SHE_TRANSITO = 0.357;
const sheT = p => +(SHE_TRANSITO + (p - 0.25) * (1 - SHE_TRANSITO) / 0.75).toFixed(4);
const r1 = {
  id: 'r1', name: 'ATAQUE HMS SHEFFIELD',
  fecha: '4 DE MAYO DE 1982', hora: '11:04', horaQue: 'lanzamiento',
  sub: { es: 'DOS EXOCET CONTRA LA FLOTA', en: 'TWO EXOCETS AGAINST THE FLEET' },   // (5/12, aprobado por el autor: la linea del libro)
  desc: 'Dos Super Étendard de la Armada salen de Río Grande a buscar a la flota con un Exocet cada uno. Al ras del mar, con niebla, guiados por un Neptune.',
  despegue: { desde: 'BASE AERONAVAL RÍO GRANDE', zona: 'TIERRA DEL FUEGO', rumbo: 'blanco: destructor clase 42' },
  horaDespegue: '09:45',
  goal: { kind: 'ship', ship: 'HMS SHEFFIELD', dist: Math.round(LARGO * 0.75 / (1 - SHE_TRANSITO)) },
  // LA PASADA DE LA ETAPA 3 (26/11, el autor: "tiene que ser igual que la pasada de la etapa 3… debo poder pasar por
  // encima… y meter el escapa"; "la unica diferencia con la bomba es que se lanza solo si la secuencia es correcta y
  // despues apunta solo; el resto es igual"): la SUELTA sobre el buque, con el Exocet. Con el buque a tiro la tecla entra
  // al Pulso (`exocetPulso`); bien cargado, el misil sale en el pasillo guiado al casco, le pasas por encima y ESCAPÁ
  // (`escape`: sin vuelta, se sale perdiendo las estrellas, el viraje y VOLVISTE A SALVO). Mal cargado, se pierde y toma
  // la pasada el otro Super Etendard. (LICENCIA: el real se lanzo a 20-30 millas y nunca vio al buque.)
  climax: 'suelta',
  exocetPulso: true, escape: true,
  // LA ZONA AZUL (26/11, el autor: "el radar tengo que lanzarlo LEJOS, fuera del radar de ellos, ALTO; sobre el radar
  // enemigo, por debajo con menos probabilidad; y si llego al final de la zona ya debo poder verlo y lanzar"): arranca
  // en el tramo alto, antes de la linea del radar enemigo (SHE_TRANSITO), y llega hasta que el buque asoma. Afuera
  // del radar, mas alto mas chance; adentro, al ras y con poca chance (game.js BUSCA_PROPIA). Al final, ubicado solo
  buscaZona: [0.22, 0.84],
  // el radar propio al ras, adentro del radar enemigo, delata mas despacio: una carga entera no llena la barra
  radarBajoK: 0.75,
  cfg: cfgReal({ sky: 'cloudy', fog: 1, fogLen: 1, squad: 2, caza: 0 }),
  chanchaMinT: 40,
  chanchaVeces: { ida: 1, vuelta: 0 },
  // LA CHANCHA COMO EN 1982 (16/12, el autor via DEMO: "cisterna en un punto fijo, sin pedirla"): no hay tecla; la de la ida viene sola
  chanchaTecla: false,
  // KM APROXIMADOS (a confirmar): la cita con el Hercules fue en 50º30′S 65º30′O, a ~150 km de Rio
  // Grande; el blanco, a unos 650. LA ZONA DE LA CITA NO ES LA HISTORICA: en el juego, a 150 km de la
  // base el tanque todavia esta lleno y el Hercules te llenaba en dos segundos y se iba (medido: 98%).
  // Se corre a la segunda mitad del transito, donde ya gastaste, y llega hasta el radar.
  // (26/11) LA CHANCHA A MEDIA NAFTA: el Super Etendard con Exocet y un tanque lleva 2.150 km (core/nafta.js) y arriba
  // gasta ~0,95 km de tanque por km. Con el blanco a 650 la cita caia a los 230 km —con el 90% del tanque—; ahora el
  // blanco esta a 1.400 y la cita empieza a los 1.130 (≈50%) y termina antes de la linea del radar (1.220).
  // LICENCIA: la distancia real a la flota era de unos 650 km; la cinta de arriba muestra la del juego.
  ruta: { blancoKm: 1400, radarKm: 180, niveladoKm: 120, potenciaKm: 50, chanchaIda: [270, 200], chanchaAncla: true },
  // SIN VUELTA: el Pulso cierra la mision. La vuelta real (al ras hasta Rio Grande, 12:04) no tuvo
  // nada que jugar, y la del juego despues del Pulso se volaba en negro (12/10).
  // MAR ABIERTO de punta a punta, que es lo real: el ataque fue sobre el Atlantico, a 20-30 millas de
  // la flota. Sin `geografia`: todo es mar. (Sin los helicopteros de la flota desde el 26/11: nunca se acercaron.)
  // (25/11, el autor: "hay DEMASIADOS pajaros y todos concentrados en el pasillo"): con `solo: MAR` casi todo lo que
  // nace en la ida es bandada (la ola va por el clima), y la densidad de la ida la multiplica. Como en EL INVINCIBLE:
  // un cuarto de las bandadas del carril y mas olas para que la ida no quede vacia (las de adorno, afuera, siguen)
  // LA BASE: EL NEPTUNE DIO LA POSICION (26/11, el autor): en el tramo alto, justo antes de que se abra la zona azul.
  // (La cerca es solo mar: nunca hubo helicopteros — y el `solo` vale tambien en el escape)
  fases: fases({ cerca: MAR, casa: false, transito: SHE_TRANSITO, ida: { aves: 0.25, olas: 1.8 } }).map((f, i, a) =>
    (i === 1 ? { ...f, radio: 'libro_r1_neptune' } : f)),   // (26/11: en el tramo alto, antes de la zona azul)
  // EL PREMIO SUELTA UN EXOCET, no cuatro: cada Super Etendard lanzo uno. Y la dificultad del Pulso
  // es la de M4 (4 de mayo): la cuenta por indice de campaña le daba la de la ultima mision.
  pulsoBombas: 1, pulsoT01: 3 / 13,
  // (26/11, el autor: "pantalla de exito de sheffield"): el recuento con el Sheffield ardiendo
  fondoRecuento: 'win_sheffield',
  par: PAR,
  escuadrilla: '2ª ESCUADRILLA AERONAVAL DE CAZA Y ATAQUE',
  // LA CARGA REAL: un Exocet AM39 bajo el ala derecha y un tanque de 1.100 l bajo la izquierda — desde
  // el 14/10 horneada y colgada (data/cargas.js `exocet`).
  // UNA SOLA ESCUADRILLA (26/11, el autor: "no tiene sentido la seleccion, o solo para ver la configuracion"): los dos
  // eran iguales. Una fila que muestra el avion y su carga, con las dos matriculas en la placa (como EL INVINCIBLE)
  aviones: [
    { chapa: '3-A-202', plane: 'supere', carga: 'exocet', cargaTxt: 'EXOCET AM39 + 1 TANQUE',
      squad: 2, chapas: ['3-A-202', '3-A-203'] },
  ],
  contexto: 'R1_CONTEXTO', epi: 'R1_LO_QUE_PASO',
};

// ---------------------------------------------------------------------------------------------
// r2 · LA GLASGOW — 12 de mayo de 1982
// Fuentes: Presidencia de la Nacion (12/5); Fuerza Aerea, Direccion de Estudios Historicos; ASN.
// Dos escuadrillas de A-4B de Rio Gallegos: CUÑA (despega 12:20, contra la Brilliant) y ORO
// (12:30, contra la Glasgow). Se vuela ORO. La bomba atraveso a la Glasgow y estallo en el agua.
// Al volver, uno de ORO cruzo Pradera del Ganso y lo derribo la antiaerea propia. Ultimo dia de
// niebla.
// LA CHANCHA A MEDIA NAFTA (26/11, el autor: "en todas las misiones donde esta la Chancha la aparicion no se justifica;
// minimamente la distancia recorrida debio haber gastado la mitad del tanque o mas"): como EL SHEFFIELD, se alarga la
// DISTANCIA y no el gasto. El A-4B con 2 tanques + bomba lleva 2.600 km y arriba gasta 1,15 por km: con el blanco a 780
// la cita empezaba a los 280 km (12% del tanque). Ahora el blanco esta a 1.400 y la cita empieza a los 1.130 (≈50%);
// `chanchaAncla` (core/ruta.js) la pone a la mitad del tramo alto, para que tenga tiempo de llenarte antes del radar.
// LICENCIA: de Rio Gallegos al estrecho eran unos 780 km; la cinta de arriba muestra la del juego.
const r2 = {
  id: 'r2', name: 'ATAQUE HMS GLASGOW',   // nombre completo (autor, 16/10: "LA GLASGOW" quedaba feo)
  fecha: '12 DE MAYO DE 1982', hora: '12:30', horaQue: 'despegue',
  sub: { es: 'ORO CONTRA LA GLASGOW', en: 'ORO AGAINST THE GLASGOW' },   // (5/12, aprobado por el autor: la linea del libro)
  desc: 'Dos escuadrillas de A-4B salen de Río Gallegos contra dos buques en el estrecho. Volás la segunda, ORO, contra la Glasgow.',
  despegue: { desde: 'BASE AÉREA MILITAR RÍO GALLEGOS', zona: 'SANTA CRUZ', rumbo: 'blanco: destructor clase 42' },
  horaDespegue: '12:30',
  goal: { kind: 'ship', ship: 'HMS GLASGOW', dist: LARGO },
  climax: 'suelta',
  // LA MK-17 (la de las espoletas que fallaban en todo mayo) y el SEA WOLF: lo tiraba la Brilliant, que
  // escoltaba a la Glasgow, y fue lo que bajo a dos de la escuadrilla CUÑA. El juego lo pone en el blanco.
  bomba: 'mk17', defensa: 'wolf',
  // EL SEA WOLF DE LA BRILLIANT, CONFUNDIDO (PLAN_DEFENSAS_BUQUE F5): contra CUÑA funciono —bajo a dos—,
  // y contra ORO, la que se vuela, su sistema fallo con los aviones cruzandose (≈ fuentes britanicas,
  // PREGUNTAS_HISTORICAS "EL ARMAMENTO DE CADA BUQUE" punto 4). Su 910 arranca DAÑADO: tira, pero a
  // ratos pierde el blanco. La Glasgow tira lo suyo: el Sea Dart —que al ras no sirve— y el 4,5".
  sistemasIniciales: [{ escolta: true, tipo: 'seawolf_910', estado: 'danado' }],
  cfg: cfgReal({ sky: 'cloudy', fog: 1, fogLen: 1, squad: 4 }),
  chanchaMinT: 40,
  chanchaVeces: { ida: 1, vuelta: 1 },
  // LA CHANCHA COMO EN 1982 (16/12, el autor via DEMO: "cisterna en un punto fijo, sin pedirla"): no hay tecla; la de la ida y la de la
  // vuelta vienen solas, cada una en su punto de la ruta (chanchaIda / chanchaVuelta)
  chanchaTecla: false, chanchaVueltaSola: true,
  // KM APROXIMADOS (a confirmar): de Rio Gallegos al estrecho, unos 780.
  ruta: { blancoKm: 1400, radarKm: 180, niveladoKm: 120, potenciaKm: 50, chanchaIda: [270, 200], chanchaVuelta: [350, 420], chanchaAncla: true },
  // LA RUTA: mar, la costa de la Gran Malvina, el estrecho, la Isla Soledad, y los buques frente a
  // Puerto Argentino. Sobre las islas no hay antiaerea enemiga (eran nuestras). EN LA VUELTA, PRADERA
  // DEL GANSO: tierra con ANTIAEREA PROPIA, en alerta roja — la que bajo a uno de ORO. Es el adicional
  // del prompt: no todo lo que dispara es enemigo.
  // (26/11, el autor: "le falta quitar tanto pajaro, y no entiendo por que hay helicopteros cerca de la Glasgow"): el
  // rasante y el blanco son MAR —olas y pocas bandadas, como el Sheffield—; lo que defiende es el buque (Sea Wolf,
  // Sea Dart, 4,5"), no helicopteros sembrados. Las bandadas, a un cuarto en la ida y a la mitad en la vuelta.
  // (29/11, el autor: "en la Glasgow hay demasiados pajaros"): de un cuarto a menos de un decimo en la ida, y a un quinto en la vuelta
  fases: fases({ lejos: MAR, cerca: MAR, ida: { aves: 0.08, olas: 1.8 }, vuelta: [
    { hasta: 1.12, obstacles: 0.7, caza: 0, aves: 0.2 },
    { hasta: 1.30, obstacles: 1.2, caza: 0, aves: 0.2, solo: ['aa', 'birds', 'poles'] },   // Pradera del Ganso
    { hasta: 2.0, obstacles: 0.5, caza: 0, aves: 0.2 },
  ] }).map(f => (f.tipo === 'filo' ? { ...f, solo: MAR } : f)),   // (el filo del radar no tenia `solo`: sorteaba de todo)
  geografia: {
    ida: [
      { km: 9, suelo: 'mar' },
      { km: 2, suelo: 'costa', lado: 'izq' },               // la Gran Malvina
      { km: 0.4, suelo: 'mar' },                            // (una isla se entra desde el agua)
      { km: 0.8, suelo: 'isla', alto: 12 },                 // se la cruza
      { km: 1.5, suelo: 'mar', paredes: 'ambos' },          // el estrecho de San Carlos
      { km: 3, suelo: 'tierra', lomas: 4 },                 // la Isla Soledad
      { suelo: 'mar' },                                     // los buques, frente a Puerto Argentino
    ],
    vuelta: [
      { km: 2.4, suelo: 'mar' },
      { km: 3.6, suelo: 'tierra', lomas: 2 },               // Pradera del Ganso (la antiaerea propia)
      { km: 1.5, suelo: 'mar', paredes: 'ambos' },          // el estrecho
      { km: 2, suelo: 'costa', lado: 'der' },               // la Gran Malvina, del otro lado
      { suelo: 'mar' },
    ],
  },
  par: PAR,
  escuadrilla: 'ESCUADRILLA ORO · V BRIGADA AÉREA',
  // MATRICULAS de ORO segun el prompt (C-239 la confirma Los Andes; C-248 la confirma ASN; C-225 y
  // C-244 a confirmar). La carga del A-4B: una MK-17 de 1.000 lb al centro y dos tanques (a
  // confirmar con la orden de esa salida).
  aviones: [
    // (13/12: una sola vida — ver LOS SKYHAWK, UNA SOLA VIDA arriba; los otros tres despegan con vos)
    { chapa: 'C-225', plane: 'sky', carga: 'tanques_bomba', cargaTxt: '1 BOMBA MK-17 + 2 TANQUES', squad: 1, filaN: 4, despeganCon: [{ plane: 'sky', n: 3 }] },
    { chapa: 'C-244', plane: 'sky', carga: 'tanques_bomba', cargaTxt: '1 BOMBA MK-17 + 2 TANQUES', squad: 1, filaN: 4, despeganCon: [{ plane: 'sky', n: 3 }] },
    { chapa: 'C-248', plane: 'sky', carga: 'tanques_bomba', cargaTxt: '1 BOMBA MK-17 + 2 TANQUES', squad: 1, filaN: 4, despeganCon: [{ plane: 'sky', n: 3 }] },
    { chapa: 'C-239', plane: 'sky', carga: 'tanques_bomba', cargaTxt: '1 BOMBA MK-17 + 2 TANQUES', squad: 1, filaN: 4, despeganCon: [{ plane: 'sky', n: 3 }] },
  ],
  contexto: 'R2_CONTEXTO', epi: 'R2_LO_QUE_PASO',
};

// ---------------------------------------------------------------------------------------------
// r3 · LA ARDENT — 21 de mayo de 1982
// Fuentes: Boletin del Centro Naval 817 (relato de Castro Fox); Presidencia de la Nacion; La
// Capital de Mar del Plata; ASN. Primera seccion de la 3ª Escuadrilla Aeronaval de Caza y Ataque,
// despegue de Rio Grande a las 14:10, cuatro MK-82 con cola retardadora cada uno. Sin
// reabastecimiento. A la salida, dos Sea Harrier: los tres derribados; dos se eyectan.
// LA CITA REAL va en la vuelta, cuando entran los cazas: «¡Harrier! ¡Harrier!».
const r3 = {
  id: 'r3', name: 'ATAQUE HMS ARDENT',
  fecha: '21 DE MAYO DE 1982', hora: '14:10', horaQue: 'despegue',
  sub: { es: 'SIN HÉRCULES, A SAN CARLOS', en: 'NO TANKER, TO SAN CARLOS' },   // (5/12, aprobado por el autor: la linea del libro)
  desc: 'Tres A-4Q de la Armada, sin Hércules: cada litro contado. El blanco asignado no está; el alternativo, los buques de San Carlos.',
  despegue: { desde: 'BASE AERONAVAL RÍO GRANDE', zona: 'TIERRA DEL FUEGO', rumbo: 'blanco alternativo: bahía San Carlos' },
  horaDespegue: '14:10',
  goal: { kind: 'ship', ship: 'HMS ARDENT', dist: LARGO },
  climax: 'suelta',
  // LA MK-82 SNAKEYE (26/11, el autor: "dale, usa la Snakeye en la Ardent"): la de cola retardadora que llevaban los
  // A-4Q (data/bombas.js `snakeye`: arma enseguida, se suelta mas bajo). La Ardent tenia Sea Cat.
  bomba: 'snakeye', defensa: 'cat',
  // LA ARDENT YA HERIDA (PLAN_DEFENSAS_BUQUE F5): la oleada anterior (Dagger, ~14:00) le pego en el
  // hangar y se llevo el lanzador del Sea Cat y el Lynx; los A-4Q llegaron despues (≈ a confirmar,
  // PREGUNTAS_HISTORICAS "EL ARMAMENTO DE CADA BUQUE" punto 3). Le queda el 4,5" y los 20 mm.
  sistemasIniciales: [{ tipo: 'seacat_lanz', estado: 'fuera' }],
  // SIN CHANCHA: los Hercules estaban en otras operaciones. La nafta es lo que se lleva.
  chancha: false,
  cfg: cfgReal({ sky: 'cloudy', squad: 3 }),
  // KM: de Rio Grande a San Carlos hay ~640 en linea recta (estaba en 750, y sin Hercules sobraban)
  ruta: { blancoKm: 640, radarKm: 180, niveladoKm: 120, potenciaKm: 50 },
  // LA RUTA: mar, LA BOCA SUR DEL ESTRECHO con mal tiempo (niebla), el estrecho entre acantilados y la
  // bahia San Carlos con el desembarco: antiaerea, misiles de hombro, lanchas y helicopteros. EN LA
  // VUELTA, los dos Sea Harrier (LA COLA) y la cita real.
  // (28/11, el autor: "en la mision del Skyhawk de la Armada hay MUCHISIMOS pajaros… aflojale"): como en las otras de
  // mar pero menos ("que sea real": en mar abierto, con temporal, una bandada cada tanto), un decimo de las bandadas de
  // la ida y mas olas para que no quede vacia
  fases: fases({ lejos: MAR, cerca: DESEMBARCO, grito: { radio: 'libro_r3_harrier' }, ida: { aves: 0.1, olas: 1.8 }, vuelta: [
    { hasta: 1.4, obstacles: 0.8, caza: 1 },
    { hasta: 2.0, obstacles: 0.5, caza: 0 },
  ] }),
  geografia: {
    ida: [
      { km: 9, suelo: 'mar' },
      { km: 2, suelo: 'mar', niebla: 1 },                   // la boca sur, con mal tiempo
      { km: 2.5, suelo: 'mar', paredes: 'ambos' },          // el estrecho
      { km: 0.8, suelo: 'isla', alto: 10, ancho: 0.6, x: -14 },   // por arriba o por el canal
      { km: 2.5, suelo: 'mar', paredes: 'izq' },
      { km: 1.5, suelo: 'costa', lado: 'der' },             // la costa de San Carlos
      { suelo: 'mar' },                                     // la bahia, con la Ardent
    ],
    vuelta: [
      { km: 3, suelo: 'mar', paredes: 'ambos' },            // el estrecho, con los Harrier detras
      { km: 2, suelo: 'mar', niebla: 1 },
      { suelo: 'mar' },
    ],
  },
  par: PAR,
  escuadrilla: '3ª ESCUADRILLA AERONAVAL DE CAZA Y ATAQUE',
  // MATRICULAS segun ASN (baja confianza, a confirmar con la Armada). La carga real: cuatro MK-82
  // Snakeye y dos tanques. El juego cuelga una bomba al centro y dos tanques (`tanques_bomba`); la
  // Snakeye (frena en el aire: se suelta mas bajo) NO existe todavia como bomba — pendiente.
  aviones: [
    // (13/12: una sola vida — ver LOS SKYHAWK, UNA SOLA VIDA arriba; los otros dos despegan con vos)
    { chapa: '3-A-307', plane: 'a4q', carga: 'tanques_bomba', cargaTxt: '4 MK-82 SNAKEYE + 2 TANQUES', squad: 1, filaN: 3, despeganCon: [{ plane: 'a4q', n: 2 }] },
    { chapa: '3-A-312', plane: 'a4q', carga: 'tanques_bomba', cargaTxt: '4 MK-82 SNAKEYE + 2 TANQUES', squad: 1, filaN: 3, despeganCon: [{ plane: 'a4q', n: 2 }] },
    { chapa: '3-A-314', plane: 'a4q', carga: 'tanques_bomba', cargaTxt: '4 MK-82 SNAKEYE + 2 TANQUES', squad: 1, filaN: 3, despeganCon: [{ plane: 'a4q', n: 2 }] },
  ],
  contexto: 'R3_CONTEXTO', epi: 'R3_LO_QUE_PASO',
};

// ---------------------------------------------------------------------------------------------
// r4 · LA PLYMOUTH — 8 de junio de 1982
// Fuentes: Presidencia de la Nacion («un dia negro para la flota invasora»); DEF Online; Hastings y
// Jenkins (via Noonans). Dos escuadrillas de Dagger del Grupo 6 de Caza, PERRO y GATO, de tres
// aviones; uno vuelve por un pajaro que le dañó el parabrisas. Cinco llegan. Creian ir a Bahia
// Agradable y encuentran a la Plymouth en el estrecho de San Carlos, cerca de Punta Chancho. Cuatro
// bombas la alcanzan; vuelven todos. HORA: no hay una fuente argentina con la hora; los britanicos
// esperaban el ataque hacia las 13:30 y llego unos minutos antes. Va con «≈».
// LA CITA REAL va en el tramo del blanco: «¡Buque enemigo a las tres!».
const r4 = {
  id: 'r4', name: 'ATAQUE HMS PLYMOUTH',
  fecha: '8 DE JUNIO DE 1982', hora: '≈13:00', horaQue: 'ataque',
  sub: { es: 'LA FRAGATA SOLA EN EL ESTRECHO', en: 'THE LONE FRIGATE IN THE STRAIT' },   // (5/12, aprobado por el autor: la linea del libro)
  desc: 'Seis Dagger salen de Río Grande hacia Bahía Agradable. Al ras y muy rápidos, se pasan, y encuentran una fragata sola en el estrecho.',
  despegue: { desde: 'BASE AERONAVAL RÍO GRANDE', zona: 'TIERRA DEL FUEGO', rumbo: 'rumbo: Bahía Agradable' },
  horaDespegue: null,   // (sin fuente argentina de la hora: el rotulo no la escribe)
  goal: { kind: 'ship', ship: 'HMS PLYMOUTH', dist: LARGO },
  climax: 'suelta',
  // Bombas de 250 kg (la BRP-250 es la de 250 que el juego tiene; cual era exactamente, a confirmar).
  // La Plymouth (Tipo 12) tenia Sea Cat.
  bomba: 'brp', defensa: 'cat',
  // SIN CHANCHA por dos lados: el Dagger no tenia sonda (`sonda: false` en planes.js) y esa salida
  // no reabastecio. Se escribe igual: la regla tiene que leerse en la mision, no deducirse del avion.
  chancha: false,
  cfg: cfgReal({ sky: 'clear', squad: 5 }),
  // KM: de Rio Grande a Punta Chancho hay ~610 en linea recta
  ruta: { blancoKm: 610, radarKm: 180, niveladoKm: 120, potenciaKm: 50 },
  // LA RUTA: mar, la costa de la Gran Malvina, y el estrecho hacia el norte — donde aparece LA PLYMOUTH,
  // sola, de costado. En la vuelta, los Sea Harrier que mando la Exeter (no los alcanzaron).
  // (26/11, el autor: "ajustemos acorde a la Plymouth tambien", como la Glasgow): el rasante, el filo y el blanco son
  // MAR —sin globos ni postes en el estrecho—; lo que defiende es el Sea Cat de la Plymouth. Bandadas a un cuarto en la
  // ida y a la mitad en la vuelta (los Sea Harrier de la vuelta quedan: son la historia).
  fases: fases({ lejos: MAR, cerca: MAR, blanco: { radio: 'libro_r4_buque' }, ida: { aves: 0.25, olas: 1.8 }, vuelta: [
    { hasta: 1.4, obstacles: 0.7, caza: 1, aves: 0.5 },
    { hasta: 2.0, obstacles: 0.5, caza: 0, aves: 0.5 },
  ] }).map(f => (f.tipo === 'filo' ? { ...f, solo: MAR } : f)),
  geografia: {
    ida: [
      { km: 9, suelo: 'mar' },
      { km: 3, suelo: 'costa', lado: 'izq' },               // la Gran Malvina
      { km: 3, suelo: 'mar', paredes: 'izq' },              // el estrecho, pegado a la isla
      { km: 1.5, suelo: 'mar', paredes: 'ambos' },
      // (26/11, el PDF del autor, «CÓMO VOLARON»: "al ver la fragata viran sobre el agua, pasan una loma y atacan"):
      // la loma antes del blanco, como el cruce de la Gran Malvina en la Glasgow
      { km: 0.4, suelo: 'mar' },
      { km: 0.6, suelo: 'isla', alto: 14 },
      { suelo: 'mar' },                                     // cerca de Punta Chancho: la Plymouth
    ],
    vuelta: [
      { km: 2, suelo: 'mar', paredes: 'ambos' },
      { km: 3, suelo: 'costa', lado: 'der' },
      { suelo: 'mar' },
    ],
  },
  par: PAR,
  escuadrilla: 'ESCUADRILLAS PERRO Y GATO · GRUPO 6 DE CAZA',
  // SIN MATRICULAS: no se encontro una fuente con los numeros de esa salida. Se elige la
  // escuadrilla. La carga es la INDIA (3 tanques + 2 bombas de 250 kg, la propia del Dagger); el
  // prompt decia «dos tanques» — a confirmar.
  aviones: [
    { chapa: 'PERRO', plane: 'dagger', carga: 'india', cargaTxt: '2 BOMBAS DE 250 KG + 3 TANQUES',
      fila: { es: 'PERRO · DAGGER', en: 'PERRO · DAGGER' }, filaSub: { es: '2 BOMBAS DE 250 KG + 3 TANQUES', en: '2 × 250 KG BOMBS + 3 TANKS' } },
    { chapa: 'GATO', plane: 'dagger', carga: 'india', cargaTxt: '2 BOMBAS DE 250 KG + 3 TANQUES',
      fila: { es: 'GATO · DAGGER', en: 'GATO · DAGGER' }, filaSub: { es: '2 BOMBAS DE 250 KG + 3 TANQUES', en: '2 × 250 KG BOMBS + 3 TANKS' } },
    // EL LEARJET GUIA, JUGABLE (26/11, el autor: "deberian ser jugables tambien, hasta llegar a la zona y irse, y ahi
    // sale satisfactoria la mision"): LIBRA, del Escuadron Fenix. Lleva a los Dagger hasta el punto de quiebre, ellos
    // bajan al ras y el se vuelve: ahi se cumple (game.js `pasoGuia`). Sin armas.
    { chapa: 'LIBRA', plane: 'learjet', carga: 'nada', cargaTxt: 'SIN ARMAS · NAVEGACIÓN', rol: 'guia', squad: 1,
      fila: { es: 'LIBRA · LEARJET', en: 'LIBRA · LEARJET' }, filaSub: { es: 'SIN ARMAS · NAVEGACIÓN', en: 'UNARMED · NAVIGATION' } },
  ],
  // EL LEARJET QUE LOS GUIA (PDF del autor, «CÓMO VOLARON»: "alto, bajo, bajo, alto: guiados por un Learjet del Fénix
  // hasta un punto de quiebre"): con los Dagger vuela ADELANTE y arriba en el transito alto, y en el quiebre —antes del
  // silencio de radio— avisa y se vuelve trepando (game.js `pasoGuia`, render/squad.js `drawAvionVuelo`).
  guia: { plane: 'learjet', radio: 'libro_r4_quiebre', radioDagger: 'libro_r4_recibido', bajan: 'dagger' },
  contexto: 'R4_CONTEXTO', epi: 'R4_LO_QUE_PASO',
};

// ---------------------------------------------------------------------------------------------
// r5 · EL INVINCIBLE — 30 de mayo de 1982. Plan entero en docs/historia/misiones/PLAN_INVINCIBLE.md.
// Fuentes: Conclusion; Canal 26; RNA; ASN (C-301). Dos Super Etendard (uno con el ULTIMO Exocet, el
// otro de apoyo con su radar) y cuatro A-4C de la Fuerza Aerea, todos de Rio Grande (los A-4C a las
// 12:30), reabastecidos por dos KC-130 en la ida. Version argentina: el Exocet y las bombas alcanzaron
// al Invincible. Version britanica: el Exocet cayo al mar, dos A-4C derribados (Sea Dart) y los otros
// dos atacaron a la HMS Avenger sin acertar.
//
// SE ELIGE UNO DE LOS DOS AVIONES, y cada uno es otra mision (autor, 13/11: "si usamos un skyhawk la
// mision arranca persiguiendo a los superetendard, y cuando lanzan el exocet la mision es DEFENDERLO;
// si es con el superetendard, es llegar sin que nos maten y lanzar el exocet"). El `rol` de cada avion:
//   'lanza'   el SUPER ETENDARD vuela la ida con el Hercules y, en `lanzamiento` (una fraccion de la
//             ida, y no en el blanco: el Exocet se suelta LEJOS), juega EL PULSO con el buque chico
//             (`pulsoLejos`). El Pulso bien hecho cierra la mision, como en el Sheffield;
//   'escolta' el A-4C carga del Hercules, despues SIGUE a los Super Etendard (lider de PERSECUCION con el
//             sprite del Super Etendard) y en `lanzamiento` el lider se vuelve el Exocet: hay que
//             custodiarlo —tirarle a todo lo que se le cruce— hasta el portaaviones. Despues del impacto, la
//             pasada con sus bombas (6/12, el autor; carga 'a4c_invincible', blanco.js pasadaTrasExocet).
// (Hasta el 13/11 se jugaban los dos, uno detras del otro; game.js `empezarEscolta` sigue siendo el cambio.)
// el tramo alto de EL INVINCIBLE, en fraccion de su largo (antes 0.25 de LARGO * 1.2: ~1:37; ahora ~2:40)
const INV_TRANSITO = 0.357;
const r5 = {
  id: 'r5', name: 'ATAQUE AL INVENCIBLE',   // (5/12, el autor: antes ATAQUE HMS INVINCIBLE)
  fecha: '30 DE MAYO DE 1982', hora: '12:30', horaQue: 'despegue',
  sub: 'EL ÚLTIMO EXOCET',   // (5/12, el autor: la linea del libro — despegaron Super Etendard y Skyhawk juntos)
  desc: 'Dos Super Étendard con el último Exocet y cuatro A-4C salen juntos de Río Grande a buscar al portaaviones. Primero lanzás el misil; después, lo escoltás.',
  despegue: { desde: 'BASE AERONAVAL RÍO GRANDE', zona: 'TIERRA DEL FUEGO', rumbo: 'blanco: el grupo de portaaviones' },
  horaDespegue: '12:30',
  // EL TRANSITO LARGO (23/11, el autor: "la Chancha debe aparecer MUCHO DESPUES… la gasolina debe llegar al rojo recien
  // para que la Chancha aparezca, y unos 5 o 10 segundos despues de cargar la zona de radar"; "no tiene sentido recargar
  // si casi no se gasto"). El tramo alto pasa de ~1:37 a ~2:40 (INV_TRANSITO) y el resto dura lo mismo que antes: el
  // largo crece lo que crece el transito. En ese tramo se gasta hasta el rojo (`chanchaAlRojo`, game.js gastoAlRojo).
  goal: { kind: 'ship', ship: 'HMS INVINCIBLE', dist: Math.round(LARGO * 1.2 * 0.75 / (1 - INV_TRANSITO)) },
  climax: 'pulso',
  // DONDE SE LANZA EL EXOCET: a esta fraccion de la ida, no en el blanco. Lo que queda de ahi al
  // portaaviones es la escolta del A-4C (la manda su reloj, game.js ESCOLTA_DURA: 30 s desde el 20/12, mas el misil solo al buque).
  lanzamiento: +(INV_TRANSITO + 0.30 * (1 - INV_TRANSITO) / 0.75).toFixed(4),   // (el 0.55 de antes, corrido por el transito largo)
  pulsoLejos: 0.45,           // el buque, de lejos: el encuadre del Pulso multiplicado por esto
  pulsoBombas: 1, pulsoT01: 1,   // el ultimo Exocet; el Pulso de fines de mayo
  // (25/11, el autor: "GANASTE y de fondo… esta imagen"): el recuento con la ilustracion del ataque
  fondoRecuento: 'win_invincible',
  // LA REGLA DE LA MUSICA DEL LIBRO (24/12, el autor: "todas las misiones de libro de vuelo deben tener un sountrack especifico igual
  // q campaña, en caso de no tenerlo si rellenamos con el resto"): con `musica`, la salida suena siempre con la suya, sin importar el
  // tema elegido en OPCIONES; sin `musica`, una al azar de las de vuelo. Que cancion va en cada salida lo decide el autor.
  // LA MUSICA PROPIA DE LA SALIDA (24/12, el autor: probar estas tres «en secuencia… cada vez que arranque sea con una cancion
  // diferente», y cambiar «entre estas 3 nada mas»). Desde assets/music. A PRUEBA: cuando elija, dejar UNA sola aca —con una
  // sola suena siempre esa y ya no se puede cambiar (systems/audio.js, fijarPropia)—
  // (24/12, mas tarde: arranca por la 3, que sigue los momentos de la mision — data/musica_momentos.js)
  musica: ['invencible/ultima_chance_3.m4a', 'invencible/ultima_chance_1.m4a', 'invencible/ultima_chance_2.m4a'],
  cfg: cfgReal({ sky: 'cloudy', rain: 1, squad: 2 }),
  chanchaMinT: 40,
  chanchaVeces: { ida: 1, vuelta: 0 },
  // LA CHANCHA COMO EN 1982 (16/12, el autor via DEMO: "cisterna en un punto fijo, sin pedirla"): no hay tecla; la de la ida viene sola
  chanchaTecla: false,
  // LA CHANCHA AL ROJO: la de la ida no viene por km — viene cuando la nafta entra al rojo (el ultimo cuarto), y el
  // transito gasta para que eso pase hacia el 80% del tramo alto. La linea del radar espera a que te llene (+ unos
  // segundos). Ver game.js (gastoAlRojo, CH_ROJO).
  chanchaAlRojo: true,
  // KM APROXIMADOS (a confirmar): el grupo de portaaviones estaba al este de las islas, mas lejos que
  // el Sheffield.
  ruta: { blancoKm: 850, radarKm: 180, niveladoKm: 120, potenciaKm: 50, chanchaIda: [620, 400] },
  // (23/11, el autor: "la cantidad de pajaros es UN MONTON, reduzcamos; agreguemos olas, viento que nos mueva y nos
  // complique el control, o factores climaticos, pero no tanto pajaro"): un cuarto de las bandadas, mas olas, y
  // rafagas de costado a cualquier altura; con llovizna (el mar se pone grueso)
  fases: fases({ cerca: FLOTA, casa: false, transito: INV_TRANSITO, ida: { aves: 0.25, olas: 1.8, rafagas: 1 } }),
  par: Math.round(PAR * 1.2),
  escuadrilla: '2ª ESCUADRILLA AERONAVAL Y GRUPO 4 DE CAZA',
  // `squad` y `chapas` por avion: cada eleccion es su propia escuadrilla — dos Super Etendard, o cuatro
  // A-4C con el indicativo de ASN («Zonda», a confirmar) en la placa.
  aviones: [
    // (23/11, el autor: "arriba el nombre o la unidad con codigo"): las matriculas de los dos Super Etendard en la placa
    // del escuadron —antes decia SUPER ÉTENDARD, repetido con el modelo de abajo—. ⚠ A CONFIRMAR (PREGUNTAS_HISTORICAS)
    { chapa: '3-A-202', plane: 'supere', carga: 'exocet', cargaTxt: 'EL ÚLTIMO EXOCET + 1 TANQUE',
      // UNA SOLA VIDA (13/12, el autor: "los dos no tenian exocet asi qe la vida qe tiene el jugador es una sola, solo un
      // exocet"): volas UN Super Etendard, sin relevo —si te bajan, la mision se pierde— y el otro, el de apoyo con su
      // radar (PLAN_INVINCIBLE), despega con vos en la formacion (`despeganCon`, sin el misil). La fila sigue diciendo 2.
      rol: 'lanza', squad: 1, filaN: 2, chapas: ['3-A-202', '3-A-205'],
      // ELEGI TU ESCUADRILLA (5/12, aprobado por el autor): la fila es la escuadrilla, no un avion — sin la matricula,
      // que esta a confirmar (PREGUNTAS_HISTORICAS); abajo cuantos y que llevan
      fila: { es: 'SUPER ÉTENDARD · 2ª ESCUADRILLA AERONAVAL', en: 'SUPER ÉTENDARD · 2ND NAVAL SQUADRON' },
      filaSub: { es: 'EL ÚLTIMO EXOCET + 1 TANQUE', en: 'THE LAST EXOCET + 1 TANK' },
      // (29/11, el autor) LA MISION DE CADA ESCUADRILLA, en la pantalla de ELEGI TU AVION (render/menus.js drawLibroAvion)
      mision: { es: 'Encontrar el objetivo, configurar sus coordenadas y lanzar el Exocet', en: 'Find the target, set its coordinates and launch the Exocet' },
      // (23/11: los que despegan con el, en las filas de atras — render/squad.js `extras`)
      despeganCon: [{ plane: 'supere', n: 1 }, { plane: 'a4c', n: 4 }],
      // EL PILOTO Y EL QUE AVISA (14/12, el autor: "al superetendard siempre tiene qe tocarte Francisco… el otro nomas te
      // avisa de cosas qe van sucediendo"): vuela FRANCISCO, sin sorteo, y COLLAVINO —el otro Super Etendard— dice las
      // lineas del compañero (HALCÓN 2: la zona de radar, el Exocet en rango…) aunque haya una sola vida (game.js avisaLibro)
      jugables: ['FRANCISCO'], avisa: 'COLLAVINO',
      contexto: 'R5_SE' },   // (13/12: sus hojas, despues de elegirlo)
    // (6/12: el A-4C con su propia hoja — data/planes.js)
    { chapa: 'ZONDA 1', plane: 'a4c', carga: 'a4c_invincible', cargaTxt: '3 BOMBAS + 2 TANQUES',
      // UNA SOLA VIDA (13/12, el autor: "la vida que tenemos como jugador es una con los skyhawks"): volas UN A-4C, sin
      // relevo —si te bajan, la mision se pierde— y los otros tres despegan con vos (`despeganCon`) y escoltan el misil
      // (game.js ESCOLTA_COMPAS, aparte de las vidas). La fila sigue diciendo 4.
      rol: 'escolta', squad: 1, filaN: 4, chapas: ['ZONDA 1', 'ZONDA 2', 'ZONDA 3', 'ZONDA 4'],
      // LOS JUGABLES (13/12, el autor: "son los unicos dos jugables y se eligen de forma aleatoria al iniciar la mision"):
      // uno al mando, sorteado en cada salida, y el otro detras (game.js libroRoster); los demas, de los pilotos de los Skyhawk
      jugables: ['ISAAC', 'URETA'],
      fila: { es: 'ZONDA · A-4C SKYHAWK', en: 'ZONDA · A-4C SKYHAWK' }, filaSub: { es: '3 BOMBAS + 2 TANQUES', en: '3 BOMBS + 2 TANKS' },
      // (5/12, el rol de la escolta como lo dicen la radio y el cartel — strings esc_rol*: despejar y ser la carnada)
      mision: { es: 'Despejar el camino del Exocet y, después del impacto, soltar las bombas sobre el portaaviones', en: "Clear the Exocet's path and, after the impact, drop your bombs on the carrier" },
      despeganCon: [{ plane: 'supere', n: 2 }, { plane: 'a4c', n: 3 }],
      contexto: 'R5_A4C' },   // (13/12: su hoja, despues de elegirlo)
  ],
  contexto: 'R5_CONTEXTO', epi: 'R5_LO_QUE_PASO',
  // DESPEGUE A MANO (13/12, el autor via DEMO): EL INVINCIBLE se despega como en POR LA PATRIA y el CICLO, con el avion que
  // sea — la excepcion a TODA SALIDA DEL LIBRO DESPEGA SOLA (ver las reglas de arriba)
  despegueJugable: true,
};

// ---------------------------------------------------------------------------------------------
// r6 · EL RESCATE DEL BELGRANO — 2 y 3 de mayo de 1982 (21/11, pedido del autor; MISIONES_SUELTAS S-01)
// Fuentes: Armada (argentina.gob.ar/armada/crucero-ara-general-belgrano); Boletin del Centro Naval 829. El crucero
// fue torpedeado el 2 de mayo a las 16:02; la busqueda se ordeno unas seis horas despues. El Neptune 2-P-112 busco de
// noche unas nueve horas, muy bajo, sin indicios, y volvio a su base a las 06:30. Hacia las 05:00 lo relevo el 2-P-111
// (con un motor que consumia aceite de mas: en tiempos normales no habria volado), tambien muy bajo por el techo de
// nubes. Poco despues de las 09:00 vio una MANCHA DE ACEITE de unos 300 m de ancho que se extendia al SE y abrio una
// busqueda en cuadrados crecientes; los destructores D-26 y D-29 y el aviso A-3 fueron para alla.
// ⚠ A CONFIRMAR (PREGUNTAS_HISTORICAS «EL RESCATE DEL BELGRANO»): las horas de despegue (≈), la base, el humo y los
// circulos (son mecanica de juego, el autor 21/11), y donde exactamente.
// SE VUELA: ida por el pasillo bajo la tormenta (nubes a 150 m), y en la zona, fundido al MAR ABIERTO del motor de las
// islas: LA BUSQUEDA (systems/islas/busqueda.js). Vuelta por el pasillo. La nafta es decorativa (`naftaPiso`): alcanza y sobra.
const LARGO_BELGRANO = 12000;
const r6 = {
  id: 'r6', name: 'RESCATE AL BELGRANO',   // (5/12, el autor: antes RESCATE ARA GENERAL BELGRANO)
  fecha: '3 DE MAYO DE 1982', hora: '≈09:00', horaQue: 'mancha',
  sub: { es: 'LA MANCHA DE ACEITE', en: 'THE OIL SLICK' },   // (5/12, aprobado por el autor: la linea del libro)
  // (25/11, el autor: "Sí, armala" — la descripcion propuesta con el diseño de las zonas)
  desc: 'La tarde anterior hundieron al crucero General Belgrano. Un Neptune de la Armada sale a buscar a los náufragos, bajo un techo de nubes de 150 metros y con el mar en temporal. Se busca con el radar y siguiendo bengalas.',
  despegue: { desde: 'BASE AERONAVAL RÍO GRANDE', zona: 'TIERRA DEL FUEGO', rumbo: 'zona de búsqueda: el hundimiento del Belgrano' },
  // LAS ZONAS «?» DE LA BARRA (25/11, game.js `pasoZonas`): `n` franjas de `largo` (fraccion de la ida) repartidas de
  // `desde` a `hasta`; la mancha esta en una al azar y se encuentra con el radar. Al encontrarla, el MAR ABIERTO (`busqueda`)
  // arranca con la mancha adelante: las balsas se buscan a ojo
  zonas: { n: 4, desde: 0.3, hasta: 0.95, largo: 0.1 },
  goal: { kind: 'distance', meters: LARGO_BELGRANO },
  // LA BUSQUEDA: donde (el crucero se hundio en 55°24'S 61°32'O; las balsas derivaron al SE), con que rumbo se entra y
  // el clima del dia (data/islas_clima.js: TEMPORAL — lluvia, viento, mar muy grueso, relampagos)
  busqueda: { lon: -61.1, lat: -55.6, rumbo: 135, clima: 'temporal' },
  // EL TECHO: nubes a 150 m (la capa del pasillo baja hasta ahi; en el mar abierto, el velo de BUSQ.TECHO)
  techoNubes: 150,
  chancha: false,
  // (SIN RADAR BRITANICO: la busqueda fue lejos de la flota — sin barra, sin red, sin Sea Dart)
  cfg: cfgReal({ sky: 'storm', rain: 1, fog: 1, fogLen: 1, squad: 1, caza: 0, radar: 'off', fuelScale: 0.04, naftaPiso: 40 }),   // (naftaPiso: la nafta no aprieta — systems/flight.js)
  fases: [
    // (`vientoAlto: 0.6`, 26/11, el autor: "a veces se cuelga el gas y traba mi avion girando": con el temporal el viento de
    // altura pegaba x1,4 — correntadas de ~34 m/s que no se le ganaban con gas, justo donde hay que subir a 260 m)
    { tipo: 'rasante', hasta: 1, solo: MAR, obstacles: IDA_DENSA, bombs: 0, bidones: false, vientoAlto: 0.6 },
    { tipo: 'vuelta', hasta: 2, solo: MAR, obstacles: 0.8, bombs: 0, bidones: false, caza: 0, vientoAlto: 0.6 },
  ],
  par: PAR,
  escuadrilla: 'ESCUADRILLA AERONAVAL DE EXPLORACIÓN',
  // UN SOLO NEPTUNE (25/11, el autor: "quiza podemos ser siempre el mismo, el que encontro la gente"): el 2-P-111. El
  // 2-P-112 de la noche (nueve horas sin un indicio) no tenia final jugable; queda en la historia de la salida.
  // (antes, 21/11: "son dos salidas con 2 aviones marcando la hora cuando despega el avion")
  aviones: [
    { chapa: '2-P-111', plane: 'neptune', carga: 'nada', cargaTxt: 'MARCADORES DE HUMO', fecha: '3 DE MAYO DE 1982', hora: '≈03:00', encuentra: true,
      papel: 'EL RELEVO: LLEGA A LA ZONA HACIA LAS 05:00' },
  ],
  contexto: 'R6_CONTEXTO', epi: 'R6_LO_QUE_PASO',
};

/** LAS QUE SE JUEGAN (23/11, el autor: "vamos solo con la del Invincible y el resto dejemoslas bloqueadas tambien
 *  como EN DESARROLLO"): las demas se ven en su lugar del libro, en gris, y no se entran (el modo DEV las abre).
 *  Se van sumando a medida que cada una tenga sus laminas y su repaso. */
// (26/11, el autor, para la 0.2.0: "Invencible, Sheffield, Glasgow, Ardent y Plymouth, las otras quedan en proximamente":
// el Rescate del Belgrano sigue EN DESARROLLO)
// (26/11, el autor: "habilitame la mision del Belgrano en la version produccion")
// LOS NOMBRES (26/11, el autor: "los nombres adentro, ataque a tal cosa… nada de articulos"): ATAQUE HMS …, RESCATE ARA …;
// en la lista del libro va la FECHA (render/menus.js) y el nombre se ve al entrar
// (1/12, el autor: "el modo demo y el que se sube a steam quiero que solo tenga de LIBRO DE VUELO la mision de INVENCIBLE
// y la mision de RESCATE BELGRANO, el resto proximamente"): la FULL (Steam y amigos) y la demo, las dos
// PARA REPASAR (12/12, el autor: todas las salidas que se juegan hoy, abiertas en la demo para revisarlas).
// Perilla de ida y vuelta: con `false` vuelve a lo de arriba (r5 y r6). (13/12: OK del autor via DEMO, commiteada)
// (13/12, el autor: la 0.25.0 sale con 2 — vuelve a `false`)
export const LIBRO_REPASO = false;
const LIBRO_TODAS = ['r6', 'r1', 'r2', 'r3', 'r5', 'r4'];
// LAS QUE SE JUEGAN (13/12, el autor: el Belgrano tambien a PROXIMAMENTE, solo queda el ATAQUE AL INVENCIBLE). La unica
// linea a tocar para la FULL y la demo; las demas salidas van abajo, en PROXIMAMENTE. (antes ['r5', 'r6'])
const LIBRO_PUBLICAS = ['r5'];
export const LIBRO_ABIERTAS = LIBRO_REPASO ? LIBRO_TODAS : LIBRO_PUBLICAS;
// LA DEMO (la version NO FULL, 27/11, el autor: "dejamos jugar solo las misiones con aviones diferentes, pasar la mision
// regala estampita de ese avion"): una salida por avion — Neptune, Super Etendard, A-4B, A-4Q y Dagger. La del Invincible
// repite el Super Etendard y el A-4B: en la demo queda EN DESARROLLO. (a futuro, el autor: "quiza metemos sistema de puntos")
export const LIBRO_ABIERTAS_DEMO = LIBRO_REPASO ? LIBRO_TODAS : LIBRO_PUBLICAS;   // (1/12: igual que la FULL, ver arriba)
/** Las salidas, en orden de fecha: es el orden del LIBRO DE VUELO. */
export const LIBRO_VUELO = [r6, r1, r2, r3, r5, r4];

/** LAS QUE VIENEN (17/10, el autor: "agregar todas las misiones que relevamos en la documentacion, todas
 *  las que sucedieron, pero el resto ponerlas disabled debajo"). Los hechos reales de MISIONES_SUELTAS.md
 *  que todavia no se juegan: van en gris debajo de las salidas, en orden de fecha, con EN DESARROLLO
 *  al lado de la fecha. Sin nombres de personas (la regla de arriba): Owen Crippa es «el Aermacchi».
 *  `s` = su numero en MISIONES_SUELTAS.md. `fecha` null = el doc todavia no la fija. */
export const LIBRO_PROXIMAS = [
  // (29/11, el autor: "todos los aviones que faltan con sus correspondientes misiones pero proximamente": los de
  // data/planes_proximos.js, con `avion:`)
  { avion: 'mirage3', es: 'LOS MIRAGE CONTRA LOS SEA HARRIER', en: 'THE MIRAGES AGAINST THE SEA HARRIERS', fecha: { es: '1 DE MAYO DE 1982', en: '1 MAY 1982' } },
  { avion: 'canberra', es: 'LOS CANBERRA DEL PRIMERO DE MAYO', en: 'THE CANBERRAS OF THE FIRST OF MAY', fecha: { es: '1 DE MAYO DE 1982', en: '1 MAY 1982' } },
  { s: 2, es: 'EL NEPTUNE', en: 'THE NEPTUNE', fecha: { es: '4 DE MAYO DE 1982', en: '4 MAY 1982' } },
  { s: 9, es: 'EL AERMACCHI DEL ESTRECHO', en: 'THE AERMACCHI OVER THE SOUND', fecha: { es: '21 DE MAYO DE 1982', en: '21 MAY 1982' } },
  { s: 7, es: 'LOS DOS PUCARÁ', en: 'THE TWO PUCARÁS', fecha: { es: '21 DE MAYO DE 1982', en: '21 MAY 1982' } },
  { s: 10, es: 'TRES DAGGER CONTRA DOS HARRIER', en: 'THREE DAGGERS AGAINST TWO HARRIERS', fecha: { es: '21 DE MAYO DE 1982', en: '21 MAY 1982' } },
  { s: 11, es: 'COLGADO DEL PATÍN', en: 'HANGING FROM THE SKID', fecha: { es: '21 DE MAYO DE 1982', en: '21 MAY 1982' } },
  { s: 8, es: 'DESDE TIERRA: PUERTO HOWARD', en: 'FROM THE GROUND: PORT HOWARD', fecha: { es: '21 DE MAYO DE 1982', en: '21 MAY 1982' } },
  { s: 12, es: 'TRES DAGGER SOBRE PUERTO SAN CARLOS', en: 'THREE DAGGERS OVER PORT SAN CARLOS', fecha: { es: '24 DE MAYO DE 1982', en: '24 MAY 1982' } },
  { es: 'EL ATLANTIC CONVEYOR', en: 'THE ATLANTIC CONVEYOR', fecha: { es: '23 Y 25 DE MAYO DE 1982', en: '23 & 25 MAY 1982' } },
  { s: 13, es: 'SOBRE PRADERA DEL GANSO', en: 'OVER GOOSE GREEN', fecha: { es: '28 DE MAYO DE 1982', en: '28 MAY 1982' } },
  { s: 14, es: 'DOS PUCARÁ CONTRA DOS HELICÓPTEROS', en: 'TWO PUCARÁS AGAINST TWO HELICOPTERS', fecha: { es: '28 DE MAYO DE 1982', en: '28 MAY 1982' } },
  { s: 4, es: 'EL ESCUADRÓN FÉNIX', en: 'THE FÉNIX SQUADRON', fecha: { es: '7 DE JUNIO DE 1982', en: '7 JUNE 1982' } },
  // (21/11, el autor: "poner TODAS las misiones que mencioné": las 18 de LIBRO_DE_VUELO_MISIONES_REALES.pdf, en su orden)
  { es: 'EL ITB Y EL GLAMORGAN', en: 'THE ITB AND THE GLAMORGAN', fecha: { es: '11 Y 12 DE JUNIO DE 1982', en: '11–12 JUNE 1982' } },
  { es: 'DOS HERMANAS', en: 'TWO SISTERS', fecha: { es: '13 DE JUNIO DE 1982', en: '13 JUNE 1982' } },
  { avion: 'canberra', es: 'EL ÚLTIMO CANBERRA', en: 'THE LAST CANBERRA', fecha: { es: '13 DE JUNIO DE 1982', en: '13 JUNE 1982' } },
  { avion: 'a4c', es: 'LOS A-4C SOBRE SAN CARLOS', en: 'THE A-4Cs OVER SAN CARLOS', fecha: null },
];

// ---------------------------------------------------------------------------------------------
// LAS ESCENAS (mismo formato que data/story.js; las lee core/dialogue.js).
//
// EL CONTEXTO es una TARJETA: el dato (fecha · hora · base), despues EL AVION Y EL ARMA en dos lineas
// (que era, por que ese y no otro — autor, 14/10: "explicar cosas, antes de arrancar") y el contexto. LO QUE PASÓ es
// otra TARJETA. Una linea por frase larga: la tarjeta pasa de a una.
// `rotulo` (opcional): la linea CHICA de arriba del titulo, donde las misiones dicen CAPÍTULO N (autor,
// 16/10: "LO QUE PASÓ tambien chico, arriba"). El titulo grande queda solo con el nombre.
// LAS FOTOS (21/12, el autor: "fotos pegadas en la historia"): `fotos/<nombre>` es una escena a color de assets/libro/fotos/
// (tools/libro_fotos.py); las demas, el dibujo de linea de siempre. Todas entran deslizando (render/screens.js drawFotos).
// LAS LAMINAS (23/11, el autor: "agregarles graficos e imagenes de elementos, bombas, barcos, aviones, y todo lo que
// ayude al texto, no llenar pero si ayudar, con ese efecto verde… todo lineas o vectorizado"): una linea puede ser
// `[texto, lamina, rotulo]` — la lamina es assets/libro/<lamina>.png (dibujo de linea en fosforo verde, horneado por
// tools/blender/hornear_laminas.py) y se dibuja a la derecha de la tarjeta mientras se tipea (render/screens.js
// drawTarjeta); el `rotulo` va chico debajo. Con lamina el texto se angosta a LAMINA_WRAP caracteres.
const LAMINA_WRAP = 38, ESQ_WRAP = 62;
// (22/12) los pasos de un esquema, cortos (core/esquema.js): foto · nota a lapiz (`I` = desde la izquierda, `R` = en rojo) · flecha · trazo suelto
const F = (lam, pie, x, y, w, h, giro, mas) => ({ foto: [lam, pie], en: [x, y, w, h, giro], ...mas });
const N = (es, en, x, y, px = 11, mas) => ({ nota: { es, en }, en: [x, y], px, ...mas });
const FL = (...flecha) => ({ flecha }), LI = (...linea) => ({ linea }), I = { al: 'left' }, R = { col: 'sello' };
const ola = (x0, x1, y, a = 1.6) => ({ linea: Array.from({ length: Math.round((x1 - x0) / 4) + 1 }, (_, i) => [x0 + i * 4, y + Math.sin(i * 1.25) * a]) });
const sinSub = t => t.replace(/^[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ]{2,}\. /, '');
/** Un renglon de la cabeza en ingles: la fecha (con su « · MADRUGADA») o el lugar, por el diccionario. */
const cabezaEn = c => {
  if (EN_MISIONES[c]) return EN_MISIONES[c];
  const k = c.indexOf(' · ');
  return k > 0 && EN_MISIONES[c.slice(0, k)] ? EN_MISIONES[c.slice(0, k)] + (EN_MISIONES[c.slice(k)] || c.slice(k)) : c;
};
const tarjeta =(id, titulo, lineas, rotulo) => ({
  id, tipo: 'TARJETA', titulo, rotulo, libro: true,   // (`libro`: el texto a maquina y los pies de foto a mano — render/screens.js drawTarjeta, 21/12)
  lineas: lineas.map((l, i) => {
    // (una linea puede ser texto, [texto, lamina, rotulo] o { es, lamina, laminaTxt, fecha })
    const { es: es1, lamina: lam, laminaTxt: lamTxt, cabeza, mando, juan, largo, esquema, fotoLuego, wrap } = Array.isArray(l) ? { es: l[0], lamina: l[1], laminaTxt: l[2], mando: l[3] } : typeof l === 'string' ? { es: l } : l;
    // VARIAS FOTOS EN UN RENGLON (21/12): la lamina puede ser una lista de [lamina, pie] (hasta 3); entran de a una
    const fotos = Array.isArray(lam) ? lam : null, lamina = fotos ? fotos[0][0] : lam, laminaTxt = fotos ? fotos[0][1] : lamTxt;
    // EL SUBTITULO (26/11, el autor: "EL TEMPORAL lo estas usando como subtitulo, usalo como tal, dejale un salto de linea y
    // sin punto, dale ese protagonismo"): «ANTES.», «EL PLAN.», «EL TEMPORAL.»… al principio de la linea salen del texto y
    // van en su propio renglon, arriba (render/screens.js drawTarjeta)
    const sub = /^([A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ ]{2,})\. /.exec(es1);
    const es0 = sub ? es1.slice(sub[0].length) : es1;
    // LA CABEZA (26/11, el autor: "que se escriba primero la fecha y luego abajo todo, y el lugar debajo de la fecha"): sus
    // renglones van primero en el texto tipeado, y render/screens.js drawTarjeta los pinta chicos y finos (`nCabeza`)
    const es = cabeza ? cabeza.join('\n') + '\n\n' + es0 : es0;
    // EL INGLES (data/en/misiones.js): el mismo armado sobre la traduccion — su subtitulo («THE PLAN.») sale igual del
    // texto, y el subtitulo y el rotulo de la lamina los traduce render/screens.js al dibujarlos. Sin traduccion, '' (cae al es)
    const en1 = EN_MISIONES[es1], subEn = en1 && /^([A-Z][A-Z ]{2,})\. /.exec(en1), en0 = en1 && (subEn ? en1.slice(subEn[0].length) : en1);
    const en = !en1 ? '' : cabeza ? cabeza.map(c => cabezaEn(c)).join('\n') + '\n\n' + en0 : en0;
    return { id: id + '_' + String((i + 1) * 10).padStart(3, '0'), personaje: null, cara: null, hold: 0, es, en,
      ...(sub ? { subtitulo: sub[1] } : {}),
      ...(cabeza ? { nCabeza: cabeza.length } : {}),
      ...(juan ? { luego: { es: juan, en: EN_MISIONES[juan] || '' } } : {}),   // (lo que dice JUAN despues, en su caja: screens.js drawTarjeta)
      // EL ESQUEMA (22/12, core/esquema.js): la frase corta y sus pasos; `largo`, el texto entero que cuenta el album
      ...(esquema ? { esquema, wrap: wrap || ESQ_WRAP } : {}), ...(fotoLuego ? { fotoLuego } : {}),
      ...(largo ? { largo: { es: sinSub(largo), en: sinSub(EN_MISIONES[largo] || largo) } } : {}),
      ...(mando ? { mando } : {}),   // (el mando dibujado ENCIMA de la lamina: render/screens.js drawLamina)
      ...(lamina ? { lamina, laminaTxt: laminaTxt || '', wrap: LAMINA_WRAP } : {}),
      ...(fotos ? { fotos } : {}) };
  }),
});
// LA FECHA DEL DIA, FUERA DEL TEXTO (26/11, el autor: "las fechas de hoy no las pongamos en el mismo texto y menos con la
// palabra HOY; la fecha en el bloque de texto con letra mas chica y fina, arriba a la derecha, y luego el texto"):
// render/screens.js drawTarjeta la dibuja arriba a la derecha del bloque tipeado
// (26/11, despues: "la primera diapositiva —fecha · hora · base— unificarla con la segunda": `hoyCtx` suma el LUGAR debajo
// de la fecha, y la hoja suelta de `dato` ya no va)
// (22/12: van en `cabeza`, en cada hoja)

export const LIBRO_SCENES = {
  // EL CONTEXTO DE CADA SALIDA (23/11, el autor: "que cada mision te cuente EL CONTEXTO DONDE SUCEDE HOY, LO QUE SUCEDIO
  // ANTES Y CUAL ES EL PLAN A EJECUTAR… no hables a una sola persona, que sea CONTAR CUAL ES EL PLAN como si estuviesen
  // todos los pilotos reunidos"; "la mision jugable es el plan ejecutado"): HOY · ANTES · el avion · EL PLAN
  // (26/11, el autor: "hagamos laminas y horneemos todo lo necesario"): las laminas de EL SHEFFIELD, como las de EL
  // INVINCIBLE — el mapa, el Neptune, el Belgrano, el avion con el misil, el Hercules y la zona azul. El texto es el de
  // siempre (aprobado el 23/11); solo se le cuelgan los dibujos
  // (28/11, el autor: "EL PLAN… en FUTURO, con suposiciones… lo mismo para todas las misiones"): el plan se cuenta antes
  // de salir — saldrán, cargarán, debería estar —; lo que nadie podía saber (el pájaro del Dagger) va a LO QUE PASÓ
  // LAS OTRAS CINCO, TAMBIEN ESQUEMAS (22/12, el autor, sobre las del Invencible: "Sí, todas"): una frase corta por hoja y lo demas a
  // lapiz sobre las fotos. `largo` = el parrafo aprobado de antes, el que cuenta el album; tablas y fuentes en
  // docs/historia/misiones/R1_ESQUEMAS.md … R6_ESQUEMAS.md
  R1_CONTEXTO: tarjeta('R1_CONTEXTO', r1.name, [
    { cabeza: [r1.fecha, r1.despegue.desde], es: 'Un Neptune encontró a la flota británica.', wrap: 30,
      largo: 'Un Neptune de la Armada encontró esta mañana a la flota británica, al este de las islas.', esquema: [
        F('neptune', 'SP-2H NEPTUNE', 172, 58, 114, 64, 0.02),
        FL([166, 106], [142, 104], [126, 114]),
        N('esta mañana,', 'this morning,', 84, 118, 13), N('al este de las islas', 'east of the islands', 84, 131, 13),
        N('de la Armada', 'Navy', 229, 146, 12),
      ] },
    { es: 'La Argentina tiene cinco Exocet.',
      largo: 'El 2 de mayo un submarino británico hundió al crucero General Belgrano. La Argentina tiene cinco Exocet y no van a llegar más.', esquema: [
        F('belgrano', 'ARA GENERAL BELGRANO', 24, 72, 88, 49.5, -0.025),
        N('2 de mayo: lo hundió', '2 May: sunk by', 68, 140, 11), N('un submarino británico', 'a British submarine', 68, 150, 11),
        F('exocet', 'EXOCET AM39', 176, 72, 114, 46, 0.015),
        LI([133, 86], [132, 104]), LI([138, 85], [138, 104]), LI([144, 86], [143, 104]), LI([149, 85], [149, 103]), LI([129, 101], [154, 88]),
        N('no van a llegar más', 'no more are coming', 233, 145, 14, R),
      ] },
    { es: 'El único avión argentino que puede lanzar el Exocet.',
      largo: 'El Super Étendard es de la Armada y el único avión argentino que puede lanzar el Exocet: un misil antibuque que se suelta a 20 o 30 millas y llega solo, rozando el agua.', esquema: [
        F('fotos/exocet_ala', 'SUPER ÉTENDARD · EXOCET AM39', 100, 70, 120, 67.5, -0.015),
        N('de la Armada', 'Navy', 56, 84, 12.5), FL([56, 89], [66, 104], [92, 102]),
        N('se suelta a', 'released from', 56, 128, 11.5), N('20 o 30 millas', '20 or 30 miles', 56, 139, 11.5),
        FL([227, 118], [244, 122], [260, 110]),
        N('y llega solo,', 'and flies alone,', 266, 90, 11), N('rozando el agua', 'skimming the water', 266, 101, 11),
      ] },
    { es: 'EL PLAN. Saldrán dos, con un Exocet cada uno.',
      largo: 'EL PLAN. Saldrán dos Super Étendard, con un Exocet cada uno. Cargarán combustible de un Hércules en la ida y seguirán al ras, sin radar, hasta la posición que pasó el Neptune.', esquema: [
        F('fotos/se_pista', 'SUPER ÉTENDARD', 24, 98, 68, 38.3, -0.02),
        FL([98, 116], [104, 98], [114, 98]),
        F('fotos/kc130_se', 'HÉRCULES KC-130', 121, 81, 78, 43.9, 0.015),
        N('cargan en la ida', 'fuel on the way out', 160, 146, 11.5),
        FL([206, 92], [222, 96], [222, 124]),
        N('al ras,', 'low,', 256, 98, 12), N('sin radar', 'radar off', 256, 110, 12),
        FL([224, 130], [254, 133], [284, 130]), { mas: [293, 130] },
        N('hasta donde los', 'to where the', 256, 143, 11), N('vio el Neptune', 'Neptune saw them', 256, 153, 11),
      ] },
    // (26/11, el autor: "ajustalo" — decia "prenden el radar una sola vez" y en el juego se prende las veces que haga falta)
    { es: 'Prenderán el radar lo justo para encontrar al blanco.',
      largo: 'La flota debería seguir por ahí. Subirán y prenderán el radar lo justo para encontrar al blanco: cada barrido los delatará. Lanzarán a 20 o 30 millas y volverán al ras a Río Grande. Si un misil falla, quedará el otro.', esquema: [
        F('ui_busca', 'LA FLOTA DEBERÍA SEGUIR POR AHÍ', 24, 72, 132, 42, -0.012),
        N('1. subir y prender el radar', '1. climb, then radar on', 172, 82, 11.5, I),
        N('2. lanzar a 20 o 30 millas', '2. launch from 20 or 30 miles', 172, 97, 11.5, I),
        N('3. volver al ras a Río Grande', '3. fly back low to Río Grande', 172, 112, 11.5, I),
        FL([92, 126], [84, 134], [80, 137]), N('cada barrido los delata', 'every sweep gives them away', 88, 148, 12.5, R),
        N('si un misil falla, queda el otro', 'if one fails, there is the other', 172, 135, 11.5, I),
      ] },
  ]),
  R1_LO_QUE_PASO: tarjeta('R1_LO_QUE_PASO', r1.name, [
    { cabeza: [r1.fecha], es: 'A las 11:04 lanzaron los dos.', wrap: LAMINA_WRAP,
      largo: 'A las 11:04 los dos Super Étendard lanzaron sus Exocet desde 20 a 30 millas, y volvieron al ras a Río Grande.', esquema: [
        F('fotos/lanzamiento', 'SUPER ÉTENDARD', 178, 62, 110, 61.9, -0.02),
        N('desde 20 a 30 millas', 'from 20 to 30 miles', 76, 104, 13), FL([132, 100], [152, 92], [171, 98]),
        FL([210, 140], [180, 146], [148, 139]),
        N('volvieron al ras', 'they flew back low', 96, 132, 13), N('a Río Grande', 'to Río Grande', 96, 145, 13),
      ] },
    { es: 'Uno alcanzó al HMS Sheffield.', wrap: LAMINA_WRAP,
      largo: 'Uno alcanzó al HMS Sheffield. Murieron 20 tripulantes. Se hundió seis días después, mientras lo remolcaban.', esquema: [
        F('fotos/sheffield_misil', 'EXOCET AM39', 24, 80, 72, 40.5, -0.025),
        FL([102, 98], [109, 92], [117, 97]),
        F('fotos/sheffield', 'HMS SHEFFIELD', 122, 77, 86, 48.4, 0.015),
        N('murieron', '20 crew', 260, 95, 13), N('20 tripulantes', 'members died', 260, 108, 13),
        N('se hundió seis días después, mientras lo remolcaban', 'she sank six days later, while under tow', 160, 149, 12.5),
      ] },
  ], 'rot_lqp'),
  R2_CONTEXTO: tarjeta('R2_CONTEXTO', r2.name, [
    // (22/12, aprobado por el autor: tiraba solo la Glasgow, la Brilliant no tenia cañon; PREGUNTAS_HISTORICAS "La Glasgow (r2)")
    { cabeza: [r2.fecha, r2.despegue.desde], es: 'La Glasgow bombardea Puerto Argentino; la Brilliant la cubre.', wrap: 31,
      largo: 'La Glasgow bombardea desde el mar las posiciones de Puerto Argentino; la Brilliant la cubre. Es el último día de niebla.', esquema: [
        F('glasgow_brilliant', '', 156, 56, 134, 71, 0.015),
        FL([204, 143], [201, 130], [213, 117]), N('la Brilliant', 'Brilliant', 200, 151, 12),
        FL([276, 143], [281, 126], [270, 110]), N('la Glasgow', 'Glasgow', 272, 151, 12),
        N('desde el mar', 'from the sea', 80, 124, 12.5), N('el último día de niebla', 'on the last day of fog', 80, 138, 12.5),
      ] },
    { es: 'Muchas bombas atraviesan el buque sin estallar.',
      largo: 'En mayo las espoletas fallan seguido: muchas bombas atraviesan el buque sin estallar.', esquema: [
        F('espoleta', 'LA BOMBA QUE NO ESTALLA', 98, 68, 124, 69.8, -0.015),
        N('entra', 'goes in', 266, 82, 13), FL([248, 78], [214, 68], [186, 76]),
        FL([128, 126], [108, 140], [86, 122]), N('y sale', 'and comes out', 54, 103, 12), N('entera', 'in one piece', 54, 115, 12),
        N('en mayo,', 'in May,', 266, 112, 12, R), N('las espoletas', 'the fuzes', 266, 124, 12, R), N('fallan seguido', 'often fail', 266, 136, 12, R),
      ] },
    { es: 'Para soltar la bomba, el A-4B tiene que pasar por encima del buque.', wrap: 70,
      largo: 'El A-4B Skyhawk de la Fuerza Aérea no tiene misiles antibuque: ataca con una bomba, y para soltarla tiene que pasar por encima del buque, adentro de su antiaérea.', esquema: [
        F('a4b_bomba', 'LA CAÍDA DE LA BOMBA', 126, 70, 164, 52, 0.01),
        F('fotos/a4b', 'A-4B · FUERZA AÉREA', 26, 74, 74, 41.6, -0.025),
        N('no tiene misiles', 'no anti-ship', 63, 137, 11.5), N('antibuque', 'missiles', 63, 148, 11.5),
        FL([280, 137], [288, 118], [262, 96]), N('adentro de su antiaérea', 'inside its anti-aircraft fire', 204, 149, 13, R),
      ] },
    { es: 'EL PLAN. Dos escuadrillas de A-4B despegan de Río Gallegos.',
      largo: 'EL PLAN. Dos escuadrillas de A-4B despegan de Río Gallegos: la escuadrilla CUÑA, a las 12:20, contra la Brilliant, y la escuadrilla ORO, a las 12:30, contra la Glasgow.', esquema: [
        F('fotos/a4b', 'A-4B SKYHAWK', 24, 91, 76, 42.8, -0.02),
        FL([106, 108], [114, 92], [128, 92]), N('CUÑA · 12:20', 'CUÑA · 12:20', 164, 96, 13),
        FL([205, 92], [214, 89], [224, 92]), N('la Brilliant', 'Brilliant', 262, 96, 13),
        FL([106, 116], [114, 131], [128, 131]), N('ORO · 12:30', 'ORO · 12:30', 164, 135, 13),
        FL([205, 131], [212, 127], [220, 130]), F('fotos/glasgow', 'HMS GLASGOW', 228, 106, 64, 36, 0.02),
      ] },
    // (29/11, el autor: "graficar el Sea Wolf y el Sea Cat y poner la diferencia, explicar")
    { es: 'Irán al ras: una pasada por encima de cada buque, bombas y afuera.', wrap: 70,
      largo: 'Irán al ras sobre el agua: una pasada por encima de cada buque, bombas y afuera.\n\nLa Brilliant tendría Sea Wolf: nuevo, guiado por radar y muy rápido. El Sea Cat, más viejo, lo guía a mano un operador. No habrá que quedarse cerca.', esquema: [
        F('fotos/seawolf', 'SEA WOLF', 26, 72, 84, 47.3, -0.02),
        N('nuevo, por radar', 'new, radar-guided', 68, 140, 11.5), N('y muy rápido', 'and very fast', 68, 151, 11.5),
        N('la Brilliant', 'Brilliant', 160, 82, 11.5), N('lo tendría', 'would have it', 160, 93, 11.5), FL([146, 98], [134, 108], [118, 102]),
        F('fotos/seacat', 'SEA CAT', 210, 72, 84, 47.3, 0.02),
        N('más viejo: lo guía', 'older: guided by', 252, 140, 11.5), N('a mano un operador', 'hand, by an operator', 252, 151, 11.5),
        N('no quedarse', "don't stay", 160, 126, 13, R), N('cerca', 'close', 160, 139, 13, R),
      ] },
  ]),
  R2_LO_QUE_PASO: tarjeta('R2_LO_QUE_PASO', r2.name, [
    // (22/12, aprobado por el autor: el Sea Wolf bajo a dos de CUÑA; el tercero toco el mar al esquivar otro)
    { cabeza: [r2.fecha], es: 'De ocho A-4B volvieron cuatro.', wrap: LAMINA_WRAP,
      largo: 'De ocho A-4B volvieron cuatro. Los Sea Wolf de la Brilliant bajaron a dos de CUÑA; el tercero se estrelló en el mar al esquivar otro.', esquema: [
        F('fotos/seawolf', 'SEA WOLF', 192, 60, 96, 54, 0.02),
        N('tres de CUÑA:', 'three from CUÑA:', 92, 104, 13, R),
        N('a dos les dio el Sea Wolf;', 'two hit by Sea Wolf;', 92, 119, 13), FL([156, 116], [172, 121], [187, 108]),
        N('uno tocó el mar', 'one hit the sea', 92, 134, 13), N('al esquivarlo', 'evading it', 92, 146, 13),
      ] },
    { es: 'La Glasgow quedó fuera de combate el resto de la guerra.',
      largo: 'Una bomba de ORO atravesó a la Glasgow de lado a lado y estalló en el agua: el destructor quedó fuera de combate el resto de la guerra.', esquema: [
        F('fotos/glasgow_bomba', 'HMS GLASGOW', 104, 77, 112, 63, -0.015),
        N('una bomba de ORO', 'a bomb from ORO', 56, 92, 10.5), N('la atravesó', 'went through her', 58, 104, 11.5), N('de lado a lado', 'side to side', 58, 116, 11.5),
        FL([72, 121], [108, 146], [154, 118]),
        N('y estalló', 'and exploded', 264, 98, 12), N('en el agua', 'in the water', 264, 110, 12), FL([234, 90], [222, 82], [211, 92]),
      ] },
    { es: 'A uno de ORO lo derribó la antiaérea propia.',
      largo: 'Al volver, uno de ORO cruzó Pradera del Ganso y lo derribó la antiaérea propia.', esquema: [
        F('fotos/a4b', 'ESCUADRILLA ORO', 212, 78, 80, 45, 0.02),
        FL([206, 100], [168, 82], [132, 98]),
        F('fotos/pradera', 'PRADERA DEL GANSO', 26, 77, 98, 55.1, -0.02),
        N('al volver, la cruzó', 'on the way back,', 168, 122, 11.5), N('por encima', 'he flew over it', 168, 133, 11.5),
      ] },
  ], 'rot_lqp'),
  R3_CONTEXTO: tarjeta('R3_CONTEXTO', r3.name, [
    { cabeza: [r3.fecha, r3.despegue.desde], es: 'Los británicos desembarcan en San Carlos.', wrap: 28,
      largo: 'Los británicos desembarcan en San Carlos, y sus fragatas cubren el estrecho.', esquema: [
        F('fotos/san_carlos', 'EL ESTRECHO DE SAN CARLOS', 158, 58, 130, 73, 0.015),
        N('sus fragatas', 'their frigates', 82, 118, 13), N('cubren el estrecho', 'cover the strait', 82, 131, 13),
        FL([128, 122], [150, 128], [176, 116]),
      ] },
    { es: 'Los A-4Q, hechos para el portaaviones, vuelan desde Río Grande.', wrap: 70,
      largo: 'Después del Belgrano la flota argentina se quedó en el continente: los A-4Q de la Armada, hechos para el portaaviones, vuelan desde Río Grande.', esquema: [
        F('fotos/a4q', 'A-4Q · ARMADA', 26, 72, 116, 65.3, -0.02),
        N('después del Belgrano,', 'after the Belgrano,', 176, 92, 13, I), N('la flota argentina', 'the Argentine fleet', 176, 106, 13, I), N('se quedó en el continente', 'stayed on the mainland', 176, 120, 13, I),
        FL([200, 126], [180, 142], [150, 132]),
      ] },
    { es: 'Sus bombas frenan en el aire.',
      largo: 'Sus bombas tienen cola retardadora: frenan en el aire y dan tiempo a escapar de la explosión, así que se pueden soltar más bajo.', esquema: [
        F('fotos/a4q', 'A-4Q', 26, 70, 70, 39.4, -0.02),
        FL([102, 100], [140, 100], [148, 132]), ola(112, 296, 141),
        N('la cola retardadora', 'the retarding tail', 158, 112, 11.5, I), N('las frena', 'slows them down', 158, 123, 11.5, I),
        FL([104, 82], [190, 72], [288, 76]), N('y da tiempo a escapar', 'and gives time to escape', 236, 91, 12.5),
        N('se pueden', 'they can be', 60, 134, 12, R), N('soltar más bajo', 'dropped lower', 60, 146, 12, R),
      ] },
    { es: 'EL PLAN. Tres A-4Q despegarán a las 14:10.',
      largo: 'EL PLAN. La primera sección de la Tercera Escuadrilla despegará a las 14:10: tres A-4Q con cuatro bombas cada uno.', esquema: [
        F('fotos/a4q', 'A-4Q', 24, 83, 58, 32.6, -0.03), F('fotos/a4q', 'A-4Q', 92, 91, 58, 32.6, 0.02), F('fotos/a4q', 'A-4Q', 160, 84, 58, 32.6, -0.015),
        { llave: [229, 82, 132] }, N('4 bombas', '4 bombs', 270, 105, 15), N('cada uno', 'each', 270, 119, 15),
        N('la primera sección de la Tercera Escuadrilla', 'the first section of the Third Squadron', 122, 149, 12),
      ] },
    { es: 'Buscarán una fragata y soltarán bajo.',
      largo: 'No habrá Hércules: el combustible será el que se lleve. Entrarán al ras por la boca del estrecho, con mal tiempo; ahí debería haber fragatas. Buscarán una y soltarán bajo.', esquema: [
        N('sin Hércules: el combustible', 'no Hercules: the fuel', 26, 80, 12, { ...I, ...R }), N('será el que se lleve', 'is what they carry', 26, 92, 12, { ...I, ...R }),
        N('al ras, por la boca', 'low, through the mouth', 26, 114, 12.5, I), N('del estrecho,', 'of the strait,', 26, 126, 12.5, I), N('con mal tiempo', 'in bad weather', 26, 138, 12.5, I),
        FL([112, 134], [142, 140], [166, 122]),
        F('fotos/ardent', 'AHÍ DEBERÍA HABER FRAGATAS', 174, 70, 116, 65.3, 0.02),
      ] },
  ]),
  R3_LO_QUE_PASO: tarjeta('R3_LO_QUE_PASO', r3.name, [
    { cabeza: [r3.fecha], es: 'La HMS Ardent se hundió.', wrap: LAMINA_WRAP,
      largo: 'Los tres A-4Q le pegaron a la HMS Ardent; la segunda sección, ocho minutos después, también. La fragata se hundió.', esquema: [
        F('fotos/ardent_hundida', 'HMS ARDENT', 172, 60, 116, 65.3, 0.02),
        N('1. le pegaron los tres A-4Q', '1. all three A-4Qs hit her', 26, 104, 11.5, I), FL([149, 101], [157, 96], [166, 98]),
        N('2. ocho minutos después,', '2. eight minutes later,', 26, 124, 11.5, I), N('también la segunda sección', 'so did the second section', 26, 136, 11.5, I), FL([150, 134], [168, 144], [194, 138]),
      ] },
    { es: 'A la salida, dos Sea Harrier derribaron a los tres.',
      largo: 'A la salida, dos Sea Harrier derribaron a los tres: dos pilotos se eyectaron y sobrevivieron; el tercero no volvió.', esquema: [
        F('fotos/harriers', 'SEA HARRIER', 26, 80, 88, 49.5, -0.02),
        FL([120, 102], [129, 95], [138, 101]),
        F('fotos/eyeccion', 'LA EYECCIÓN', 144, 78, 78, 43.9, 0.02),
        N('dos se eyectaron y sobrevivieron', 'two ejected and survived', 172, 149, 12.5),
        N('el tercero', 'the third', 270, 102, 14, R), N('no volvió', 'did not return', 268, 116, 13.5, R),
      ] },
  ], 'rot_lqp'),
  R4_CONTEXTO: tarjeta('R4_CONTEXTO', r4.name, [
    { cabeza: [r4.fecha, r4.despegue.desde], es: 'Los británicos mueven tropas hacia Bahía Agradable.', wrap: 28,
      largo: 'Los británicos siguen en el estrecho de San Carlos y mueven tropas hacia Bahía Agradable.', esquema: [
        F('mapa_estrecho', 'LAS ISLAS', 156, 56, 134, 75.4, 0.01),
        { mas: [206, 94] }, N('San Carlos', 'San Carlos', 217, 104, 8, I),
        FL([208, 100], [216, 118], [248, 115]), { mas: [254, 114] }, N('Bahía', 'Bahía', 270.5, 123, 7.5), N('Agradable', 'Agradable', 270.5, 129.5, 7.5),
        N('siguen en el estrecho', 'they are still in', 80, 122, 12.5), N('de San Carlos', 'San Carlos Strait', 80, 135, 12.5),
        FL([128, 126], [156, 122], [190, 106]),
      ] },
    { es: 'Las fragatas británicas cuidan el estrecho.',
      largo: 'Desde el desembarco del 21 de mayo, las fragatas británicas cuidan el estrecho.', esquema: [
        F('fotos/san_carlos', 'EL ESTRECHO DE SAN CARLOS', 26, 72, 124, 67, -0.015),
        N('desde el desembarco', 'since the landing', 178, 98, 14, I), N('del 21 de mayo', 'on 21 May', 178, 113, 14, I),
        FL([204, 119], [184, 138], [156, 126]),
      ] },
    { es: 'El Dagger no puede cargar combustible en vuelo.',
      largo: 'El Dagger es la versión israelí del Mirage 5, de la Fuerza Aérea: más rápido que el Skyhawk, pero sin sonda para cargar combustible en vuelo.', esquema: [
        F('fotos/dagger', 'DAGGER · FUERZA AÉREA', 100, 70, 120, 67.5, -0.015),
        N('la versión israelí', 'the Israeli version', 54, 86, 11.5), N('del Mirage 5', 'of the Mirage 5', 54, 97, 11.5),
        N('más rápido que', 'faster than', 54, 124, 11.5), N('el Skyhawk', 'the Skyhawk', 54, 135, 11.5),
        N('no tiene sonda', 'it has no probe', 266, 92, 13.5, R), FL([266, 98], [262, 122], [216, 117]),
      ] },
    { es: 'EL PLAN. Dos escuadrillas de Dagger saldrán de Río Grande.',
      largo: 'EL PLAN. Saldrán de Río Grande dos escuadrillas de Dagger, PERRO y GATO, con tres tanques y sus bombas: el alcance justo para ir, atacar y volver.', esquema: [
        F('fotos/dagger', 'PERRO', 26, 90, 72, 40.5, -0.02), { mas: [108, 110] }, F('fotos/dagger', 'GATO', 118, 90, 72, 40.5, 0.02),
        { llave: [201, 86, 142] },
        N('3 tanques', '3 tanks', 257, 94, 13), N('y sus bombas:', 'and their bombs:', 257, 107, 13),
        N('el alcance justo', 'just enough range', 257, 123, 11.5, R), N('para ir, atacar', 'to go, attack', 257, 134, 11.5, R), N('y volver', 'and come back', 257, 145, 11.5, R),
      ] },
    { es: 'Sin carga en vuelo: lo que se lleve será lo que haya.',
      largo: 'No habrá carga en vuelo: lo que se lleve será lo que haya. En el estrecho debería quedar alguna fragata.', esquema: [
        N('Río Grande', 'Río Grande', 54, 112, 14),
        FL([60, 98], [116, 72], [178, 88]), N('ir, atacar', 'go, attack', 118, 96, 13),
        F('fotos/plymouth', 'DEBERÍA QUEDAR UNA FRAGATA', 186, 72, 104, 58.5, 0.02),
        FL([180, 128], [116, 150], [60, 120]), N('y volver', 'and return', 116, 126, 13),
      ] },
  ]),
  R4_LO_QUE_PASO: tarjeta('R4_LO_QUE_PASO', r4.name, [
    { cabeza: [r4.fecha], es: 'Cinco Dagger encontraron sola a la HMS Plymouth.', wrap: LAMINA_WRAP,
      largo: 'Uno volvió al rato porque un pájaro le rompió el parabrisas. Los otros cinco encontraron sola a la HMS Plymouth en el estrecho de San Carlos.', esquema: [
        F('fotos/plymouth', 'HMS PLYMOUTH', 180, 60, 108, 60.8, 0.02),
        N('en el estrecho de San Carlos', 'in San Carlos Strait', 234, 147, 12),
        N('eran seis: uno volvió al rato,', 'there were six: one turned back,', 26, 118, 11.5, I), N('un pájaro le rompió el parabrisas', 'a bird broke his windscreen', 26, 131, 11.5, I),
      ] },
    { es: 'La Plymouth quedó fuera de combate.',
      largo: 'Cuatro bombas la alcanzaron: una atravesó la chimenea y otra hizo estallar una carga de profundidad. Quedó fuera de combate. Volvieron todos.', esquema: [
        F('fotos/plymouth_ataque', 'HMS PLYMOUTH', 104, 77, 112, 63, 0.015),
        N('4 bombas:', '4 bombs:', 54, 90, 14), N('una atravesó', 'one went through', 54, 108, 12), N('la chimenea', 'the funnel', 54, 120, 12),
        FL([84, 116], [128, 130], [159, 112]),
        N('otra hizo estallar', 'another one', 266, 86, 11.5), N('una carga', 'set off a', 266, 97, 11.5), N('de profundidad', 'depth charge', 266, 108, 11.5), FL([258, 113], [238, 128], [198, 116]),
        N('volvieron todos', 'all came back', 266, 140, 13),
      ] },
  ], 'rot_lqp'),
  // UNA HOJA POR TIPO DE AVION (23/11, el autor: "en la explicacion de la mision del Invincible, explicar los roles de cada
  // tipo de avion y como funciona; una hoja para cada tipo de avion"): el que lanza, el que escolta y la cisterna, cada uno
  // con su lamina y lo que se hace con el en el juego
  // LAS HOJAS DEL INVENCIBLE SON ESQUEMAS (22/12, el autor: "qe el usuario lea el menor bloque de texto posible, qe sean cuadros
  // sinopticos"): los textos, aprobados por el; tabla y fuentes en docs/historia/misiones/R5_ESQUEMAS.md. `largo` = el parrafo de antes
  R5_CONTEXTO: tarjeta('R5_CONTEXTO', r5.name, [
    { cabeza: [r5.fecha, r5.despegue.desde], es: 'Desde el Invencible despegan los Harrier.', wrap: 30,
      largo: 'El portaaviones Invencible navega con su grupo al este de las islas. Desde ahí despegan los Harrier.', esquema: [
        { foto: ['fotos/invincible', 'PORTAAVIONES INVENCIBLE'], en: [148, 55, 118, 66.4, -0.015] },
        { flecha: [[284, 66], [268, 58], [240, 76]] }, { nota: { es: 'Harrier', en: 'Harrier' }, en: [287, 76], px: 11 },
        { flecha: [[118, 119], [138, 122], [158, 107]] }, { nota: { es: 'su grupo', en: 'her group' }, en: [95, 122], px: 11 },
        { nota: { es: 'al este de las islas', en: 'east of the islands' }, en: [207, 144], px: 12 },
      ] },
    { es: 'Queda un solo Exocet.',
      largo: 'De los cinco Exocet se usaron cuatro: dos contra el Sheffield el 4 de mayo y dos contra el Atlantic Conveyor el 25. Queda uno.', esquema: [
        { foto: ['fotos/sheffield', 'HMS SHEFFIELD'], en: [22, 71, 72, 40.5, -0.025] },
        { flecha: [[98, 88], [111, 112], [92, 130]] },
        { nota: { es: '4 de mayo', en: '4 May' }, en: [62, 134], px: 12 }, { nota: { es: '2 Exocet', en: '2 Exocets' }, en: [62, 146], px: 12 },
        { foto: ['fotos/conveyor', 'ATLANTIC CONVEYOR'], en: [122, 73, 72, 40.5, 0.02] },
        { flecha: [[198, 90], [211, 114], [192, 131]] },
        { nota: { es: '25 de mayo', en: '25 May' }, en: [161, 135], px: 12 }, { nota: { es: '2 Exocet', en: '2 Exocets' }, en: [161, 147], px: 12 },
        { foto: ['fotos/exocet_ala', 'EXOCET AM39'], en: [222, 71, 72, 40.5, -0.015] },
        { flecha: [[298, 88], [310, 112], [290, 129]] },
        { nota: { es: 'el último de cinco', en: 'the last of five' }, en: [248, 137], px: 12.5, col: 'sello' },
      ] },
    { es: 'EL PLAN. Despegarán todos juntos.',
      largo: 'EL PLAN. Despegarán juntos dos Super Étendard, uno con el último Exocet, y cuatro A-4C de la Fuerza Aérea. Un Hércules los cargará en la ida.', esquema: [
        { foto: ['fotos/se_pista', 'SUPER ÉTENDARD'], en: [24, 82, 62, 35, -0.02] },
        { nota: { es: '2: uno lleva', en: '2: one carries' }, en: [55, 137], px: 11 }, { nota: { es: 'el último Exocet', en: 'the last Exocet' }, en: [55, 147], px: 11 },
        { mas: [99, 99] },
        { foto: ['fotos/a4c', 'A-4C SKYHAWK'], en: [111, 82, 62, 35, 0.02] },
        { nota: { es: '4 de la', en: '4 from the' }, en: [142, 138], px: 11 }, { nota: { es: 'Fuerza Aérea', en: 'Air Force' }, en: [142, 148], px: 11 },
        { llave: [184, 77, 125] },
        { foto: ['fotos/kc130', 'HÉRCULES KC-130'], en: [207, 73, 84, 47.3, -0.015] },
        { nota: { es: 'los carga en la ida', en: 'fuel on the way out' }, en: [249, 143], px: 11 },
      ] },
  ]),
  // (13/12, el autor via DEMO: "separar las mecanicas del Super Etendard y del Skyhawk"): las de arriba son de los dos; despues
  // de ELEGI TU AVION, solo las del elegido (`contexto` de cada avion de r5 — game.js libroConfirmar)
  R5_SE: tarjeta('R5_SE', r5.name, [
    { es: 'Lo buscarán con el radar, antes de verlo.',
      largo: 'Los Super Étendard buscarán al Invencible con el radar antes de tenerlo a la vista, en la zona donde debería estar. Subir lo encontrará antes, pero los delatará.', esquema: [
        { foto: ['ui_busca', 'LA ZONA DE BÚSQUEDA'], en: [60, 69, 188, 48, -0.008] },
        { flecha: [[274, 100], [264, 112], [232, 101]] },
        { nota: { es: 'debería', en: 'she should' }, en: [280, 84], px: 11 }, { nota: { es: 'estar acá', en: 'be here' }, en: [280, 94], px: 11 },
        { flecha: [[36, 142], [31, 116], [37, 88]] },
        { nota: { es: 'subir: lo encuentra antes,', en: 'climbing: finds her sooner,' }, en: [44, 143], px: 12, al: 'left' },
        { nota: { es: 'pero los delata', en: 'but gives them away' }, en: [215, 143], px: 12, col: 'sello' },
      ] },
    { es: 'Si lo encuentran, lanzarán.', largo: 'Si lo encuentran, lanzarán el Exocet a distancia y volverán al ras a Río Grande.', esquema: [
        { foto: ['fotos/lanzamiento', 'SUPER ÉTENDARD'], en: [100, 68, 118, 66.4, -0.015] },
        { flecha: [[84, 118], [112, 136], [146, 125]] },
        { nota: { es: '1. Exocet,', en: '1. Exocet, from' }, en: [54, 106], px: 11.5 }, { nota: { es: 'a distancia', en: 'a distance' }, en: [54, 117], px: 11.5 },
        { flecha: [[264, 106], [266, 136], [230, 134]] },
        { nota: { es: '2. vuelta al ras', en: '2. back low' }, en: [262, 90], px: 11.5 }, { nota: { es: 'a Río Grande', en: 'to Río Grande' }, en: [262, 101], px: 11.5 },
      ] },
  ]),
  R5_A4C: tarjeta('R5_A4C', r5.name, [
    { es: 'Los A-4C irán detrás del misil.',
      largo: 'Los A-4C los custodiarán hasta el lanzamiento. Después seguirán al misil hasta el portaaviones, bajarán lo que se les cruce y soltarán sus bombas.', esquema: [
        { foto: ['fotos/lanzamiento', 'EL LANZAMIENTO'], en: [22, 72, 72, 40.5, -0.02] },
        { nota: { es: '1. custodiar hasta', en: '1. guard until' }, en: [58, 134], px: 11 }, { nota: { es: 'el lanzamiento', en: 'the launch' }, en: [58, 144], px: 11 },
        { flecha: [[100, 95], [108, 90], [116, 94]] },
        { foto: ['fotos/a4c_misil', 'EL EXOCET'], en: [119, 75, 82, 35, 0.015] },
        { nota: { es: '2. seguir al misil y', en: '2. follow it, bring down' }, en: [160, 135], px: 11 }, { nota: { es: 'bajar lo que se cruce', en: 'whatever crosses' }, en: [160, 145], px: 11 },
        { flecha: [[204, 95], [211, 90], [218, 94]] },
        { foto: ['fotos/invincible', 'INVENCIBLE'], en: [225, 72, 70, 40.5, -0.015] },
        { nota: { es: '3. soltar las bombas', en: '3. drop the bombs' }, en: [259, 134], px: 11 }, { nota: { es: 'en el portaaviones', en: 'on the carrier' }, en: [259, 144], px: 11 },
      ] },
  ]),
  // (25/11: las hojas del ANTES y del PLAN, texto propuesto — espera el OK del autor; la lamina del Belgrano hundiendose
  // con las balsas, tools/blender/modelos_libro.py `belgrano_hundiendose`)
  // (26/11, el autor: "situarse en el dia y momento POST evento, como para que la campaña sea HOY, y cuando termina contar
  // todo completo"; "explicar que submarino fue y que el Belgrano NO ESTABA EN LA ZONA, se estaba yendo"; "explicar el
  // temporal"; "nuestro plan: aclarar que no teniamos la ubicacion exacta"; "explicar como buscar en el juego"; "falta la
  // parte de que hacer en ISLAS"). Texto para el OK del autor.
  R6_CONTEXTO: tarjeta('R6_CONTEXTO', r6.name, [
    // (26/11, el autor: "a ese momento sabian que estaba fuera de la zona? quiza conviene explicarlo despues, y poner tipo
    // 'lo ultimo que sabemos es que se dirigia al continente'"): el nombre del submarino y lo de la zona de exclusion van
    // a LO QUE PASÓ
    { cabeza: [r6.fecha + ' · MADRUGADA', r6.despegue.desde], es: 'Un submarino británico torpedeó al crucero General Belgrano.', wrap: 31,
      largo: 'Ayer a las 16:02 un submarino británico torpedeó al crucero General Belgrano.\n\nLo último que sabemos es que navegaba hacia el oeste, de vuelta al continente.', esquema: [
        F('belgrano', 'ARA GENERAL BELGRANO', 162, 58, 126, 68, 0.015),
        N('ayer, a las 16:02', 'yesterday, at 16:02', 26, 120, 13, I),
        N('lo último que sabemos:', 'the last thing we know:', 26, 138, 11.5, I), N('navegaba hacia el oeste, de vuelta al continente', 'she was sailing west, back to the mainland', 26, 150, 11.5, I),
        FL([286, 146], [262, 152], [240, 147]),
      ] },
    { es: 'Hay reportes de balsas, pero nadie sabe dónde están.',
      largo: 'El crucero se hundió en alrededor de una hora. Hay reportes de balsas en el agua, pero nadie sabe dónde están: en la oscuridad y el mal tiempo, los destructores que lo escoltaban perdieron el contacto.', esquema: [
        F('fotos/balsas', 'LAS BALSAS', 26, 71, 118, 66.4, -0.02),
        N('se hundió en alrededor de una hora', 'she sank in about an hour', 228, 86, 11.5),
        N('de noche y con mal tiempo,', 'in the dark and bad weather,', 228, 112, 11.5), N('los destructores de la escolta', 'the escorting destroyers', 228, 124, 11.5), N('perdieron el contacto', 'lost contact', 228, 138, 13, R),
      ] },
    { es: 'EL TEMPORAL. Para ver algo hay que volar debajo de las nubes.',
      largo: 'EL TEMPORAL. Viento, lluvia, mar embravecido y agua helada.\n\nLas nubes están a 150 metros del mar: para ver algo hay que volar debajo de ellas, entre el agua y los 150 metros. No hace falta ir rasante.\n\nCada hora que pasa, el viento y las olas arrastran las balsas más lejos.', esquema: [
        ola(134, 294, 88, 2), N('las nubes', 'the clouds', 268, 101, 11),
        F('fotos/neptune', 'NEPTUNE', 138, 98, 54, 27, -0.02), ola(134, 294, 146, 1.2),
        { llave: [202, 93, 142] }, N('150 metros', '150 meters', 256, 121, 13),
        N('no hace falta ir rasante', 'no need to hug the sea', 257, 135, 9.5),
        N('viento, lluvia, mar', 'wind, rain, rough', 70, 92, 11.5), N('embravecido, agua helada', 'sea, freezing water', 70, 103, 11.5),
        N('cada hora, las balsas', 'every hour, the rafts', 70, 126, 12, R), N('están más lejos', 'are farther away', 70, 138, 12, R),
      ] },
    { es: 'NUESTRO PLAN. No tenemos la posición exacta del hundimiento.',
      largo: 'NUESTRO PLAN. No tenemos la posición exacta del hundimiento.\n\nLos Neptune de la Armada saldrán a buscar en distintas zonas del trayecto, con el radar de búsqueda. Las balsas deberían estar en alguna de ellas.', esquema: [
        F('neptune', 'LOS NEPTUNE DE LA ARMADA', 26, 84, 90, 50.6, -0.02),
        FL([122, 108], [136, 98], [152, 100]), N('buscarán por zonas,', 'will search by zones,', 206, 96, 13), N('con el radar', 'with the radar', 206, 109, 13),
        FL([206, 114], [208, 120], [206, 125]), N('las balsas deberían estar', 'the rafts should be', 206, 136, 13), N('en alguna de ellas', 'in one of them', 206, 149, 13),
      ] },
    // (26/11, el autor, con su texto: "La barra de arriba marca el trayecto…")
    { es: 'EN EL CAMINO. La barra de arriba marca el trayecto.',
      largo: 'EN EL CAMINO. La barra de arriba marca el trayecto. Encontrarás zonas de búsqueda marcadas en ella.\n\nEl combustible es justo: cubrí bien las zonas y no dejes ninguna sin revisar.', esquema: [
        F('ui_busca', 'LA BARRA DE ARRIBA', 26, 85, 176, 32, -0.008),
        FL([130, 144], [178, 146], [176, 112]), N('una zona de búsqueda', 'a search zone', 76, 147, 12.5),
        N('no dejes ninguna', "don't leave any", 258, 96, 12.5), N('sin revisar', 'unchecked', 258, 109, 12.5),
        N('el combustible es justo', 'fuel is tight', 252, 140, 12, R),
      ] },
    // (26/11: las nubes empastan el radar —game.js pZona—; sin el radar enemigo, que en esta salida no hay)
    { es: 'EN CADA ZONA. Bajá justo debajo de las nubes y prendé el radar.',
      largo: 'EN CADA ZONA. Volamos arriba de las nubes. En cada zona, bajá justo debajo de ellas y prendé el radar hasta cubrirla.\n\nMás alto, más lejos ve. Adentro o arriba de las nubes no ve nada.', esquema: [
        N('adentro o arriba, no ve nada', 'inside or above, it sees nothing', 160, 91, 11.5, { ...I, ...R }),
        ola(156, 296, 102, 2.6), FL([146, 86], [136, 98], [148, 118]),
        F('neptune', 'PRENDER EL RADAR', 26, 85, 92, 50, -0.02, { mando: 'Radar' }),
        N('hasta cubrir la zona', 'until the zone is covered', 226, 124, 13), N('más alto, más lejos ve', 'the higher, the farther it sees', 226, 142, 12),
      ] },
    // (26/11, el autor: "una vez que encuentres la zona aproximada del hundimiento entras en mar abierto. Busca las bengalas,
    // seguilas y prende el radar cuando estes cerca")
    { es: 'EN LA ZONA. Marcá cada grupo de balsas con humo.',
      largo: 'EN LA ZONA. Cuando encuentres la zona del hundimiento, entrarás de lleno en el mar abierto.\n\nNos informaron que lanzaron bengalas: seguilas y prendé el radar cerca de cada una. Al lado de algunas hay grupos de balsas; otras están solas.\n\nMarcá cada grupo de balsas con humo. El combustible y las bengalas son contados.', esquema: [
        F('fotos/neptune_balsas', 'EL MAR ABIERTO', 184, 82, 106, 57, 0.02),
        N('1. lanzaron bengalas: seguilas', '1. they fired flares: follow them', 26, 90, 12, I),
        N('2. prendé el radar cerca de cada una', '2. use the radar near each one', 26, 104, 10.5, I), N('(algunas no tienen balsas)', '(some have no rafts)', 36, 114, 10, I),
        N('3. si hay un grupo, marcalo con humo', '3. mark any group with smoke', 26, 128, 10.5, I),
        N('combustible y bengalas, contados', 'fuel and flares are limited', 26, 146, 12, { ...I, ...R }),
      ] },
    // (26/11, el autor: "no hace falta explicarlo con texto; si vas a explicar como marcarlas, usa el cuadrado de la derecha y
    // los sticks o teclas que ya conocemos"): la tecla que suelta el humo va dibujada encima de la foto (`mando`)
    { es: 'LAS BALSAS. La bengala de humo se lanza como una bomba.',
      largo: 'LAS BALSAS. La bengala de humo se lanza como una bomba, adentro de la cúpula azul.\n\nCon cada grupo marcado, subí pasando las nubes, arriba de 260 metros, sin salir de la cúpula, y prendé el radar para informar la posición.\n\nSuerte, compañero.', esquema: [
        F('balsas_humo', 'LANZAR LA BENGALA DE HUMO', 26, 84, 104, 54, -0.015, { mando: 'TiraB' }),
        N('1. lanzala adentro de la cúpula azul', '1. drop it inside the blue dome', 146, 90, 11.5, I),
        N('2. subí arriba de 260 metros,', '2. climb above 260 meters,', 146, 105, 11.5, I), N('sin salir de la cúpula', 'without leaving the dome', 157, 116, 11.5, I),
        N('3. radar: informá la posición', '3. radar: report the position', 146, 131, 11.5, I),
        N('Suerte, compañero.', 'Good luck, comrade.', 226, 149, 14, R),
      ] },
  ]),
  R6_LO_QUE_PASO: tarjeta('R6_LO_QUE_PASO', r6.name, [
    { cabeza: [r6.fecha], es: 'El Neptune encontró las balsas.', wrap: LAMINA_WRAP,
      largo: 'Poco después de las 9, el Neptune 2-P-111 vio la mancha de aceite bajo las nubes. Siguió buscando y encontró las balsas; voló en círculos sobre ellas hasta que el radar del destructor Piedra Buena lo tomó, y volvió a la base casi sin combustible.', esquema: [
        // (22/12, el autor: "el dialogo de juan se confunde con la hoja… Se supone qe la hoja escrita es por juan"): sin su caja. La duda
        // de la hora (las fuentes no coinciden) queda como un (?), a mano
        F('fotos/neptune_balsas', 'NEPTUNE 2-P-111', 206, 62, 88, 49.5, 0.02),
        N('1. poco después de las 9 (?), vio', '1. shortly after 9 (?), the crew', 26, 94, 12, I), N('la mancha de aceite', 'saw the oil slick', 37, 105, 12, I),
        N('2. voló en círculos sobre las balsas', '2. it circled over the rafts', 26, 121, 12, I),
        N('3. volvió casi sin combustible', '3. it came back almost out of fuel', 26, 137, 12, I),
      ] },
    { es: 'Estaba fuera de la zona de exclusión y se alejaba de las islas.', wrap: 70,
      largo: 'El submarino era el HMS Conqueror, de propulsión nuclear. El Belgrano estaba fuera de la zona de exclusión que había declarado el Reino Unido y navegaba hacia el oeste, alejándose de las islas.', esquema: [
        F('belgrano', 'ARA GENERAL BELGRANO', 104, 77, 112, 60, -0.01),
        FL([96, 118], [70, 124], [34, 118]), N('hacia el oeste', 'heading west', 60, 136, 13),
        N('la zona la había', 'the zone had been', 56, 86, 11), N('declarado el', 'declared by the', 56, 97, 11), N('Reino Unido', 'United Kingdom', 56, 108, 11),
        N('el submarino:', 'the submarine:', 264, 90, 11.5), N('HMS Conqueror,', 'HMS Conqueror,', 264, 104, 13, R), N('de propulsión', 'nuclear-', 264, 117, 11.5), N('nuclear', 'powered', 264, 128, 11.5),
      ] },
    { es: 'De 1.093 tripulantes volvieron 770.', wrap: LAMINA_WRAP,
      largo: 'El rescate siguió hasta el 4 de mayo con los destructores Bouchard y Piedra Buena, el aviso Gurruchaga y el Bahía Paraíso. De los 1.093 tripulantes del Belgrano volvieron 770. Murieron 323, la mayoría en las explosiones del ataque.', esquema: [
        N('murieron 323', '323 died', 90, 94, 17, R), N('la mayoría, en las explosiones', 'most of them in the explosions', 90, 108, 11.5),
        F('fotos/balsas', 'EL RESCATE', 184, 64, 106, 56, 0.02),
        N('hasta el 4 de mayo, el Bouchard, el Piedra Buena,', 'until 4 May, the Bouchard, the Piedra Buena,', 160, 141, 11.5), N('el Gurruchaga y el Bahía Paraíso', 'the Gurruchaga and the Bahía Paraíso', 160, 152, 11.5),
      ] },
  ], 'rot_lqp'),
  R5_LO_QUE_PASO: tarjeta('R5_LO_QUE_PASO', r5.name, [
    // (21/12, el autor: "la version FIRME va a ser la argentina por encima de la britanica, no esta mal comentarla"; el texto, con su OK)
    // (22/12, el autor, despues de verlo como dialogo de Juan: "se confunde con la hoja… Se supone qe la hoja escrita es por juan"): la hoja
    // cuenta la argentina; lo que dicen los britanicos, abajo, en una nota mas chica al lado de su foto
    { cabeza: [r5.fecha], es: 'El Exocet y las bombas alcanzaron al Invencible.', wrap: LAMINA_WRAP,
      largo: 'El Exocet y las bombas alcanzaron al Invencible. Los pilotos lo vieron, y lo contaron igual cuando los interrogaron por separado.', esquema: [
        { foto: ['fotos/version_ar', 'INVENCIBLE, 30 DE MAYO'], en: [193, 60, 88, 44, -0.028] },
        { flecha: [[112, 101], [150, 105], [185, 92]] },
        { nota: { es: 'los pilotos lo vieron', en: 'the pilots saw it' }, en: [24, 104], px: 12, al: 'left' },
        { nota: { es: 'por separado, contaron lo mismo', en: 'questioned separately, same story' }, en: [24, 115], px: 12, al: 'left' },
        { foto: ['fotos/version_uk', 'SEGÚN LOS BRITÁNICOS'], en: [239, 119, 56, 26, 0.022] },
        N('los británicos lo niegan: dicen que', 'the British deny it: they say the jets', 24, 134, 10.5, I),
        N('atacaron a la fragata Avenger', 'attacked the frigate Avenger', 24, 144.5, 10.5, I),
      ] },
    { es: 'Dos pilotos no volvieron.', wrap: LAMINA_WRAP, largo: 'Dos de los cuatro A-4C fueron derribados; sus pilotos no volvieron.', esquema: [
        { foto: ['fotos/a4c', 'A-4C SKYHAWK'], en: [193, 60, 106, 59.6, -0.02] },
        { nota: { es: '4 A-4C', en: '4 A-4Cs' }, en: [41, 108], px: 15 },
        { flecha: [[73, 104], [86, 98], [98, 103]] },
        { nota: { es: '2 derribados', en: '2 shot down' }, en: [138, 108], px: 15, col: 'sello' },
      ] },
  ], 'rot_lqp'),
};

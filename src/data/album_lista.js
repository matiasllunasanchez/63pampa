// LA LISTA DE LAS ESTAMPITAS (21/12/2026, el autor: "la idea es que las estampas sean checkpoints de cosas interesantes o
// curiosidades de malvinas"; "una carta no necesariamente es una estampita, y viceversa"; y "Sí, la combinada": esa idea, con
// sus 18 misiones como escenas y los buques aparte). Datos puros; data/album.js arma el album con esto.
//
// Cada estampita cuenta UNA curiosidad de verdad y se gana cuando PASA algo en el vuelo (systems/album_hechos.js), nunca por
// elegir una carta. Lo que solo era un efecto del juego (CHAPA REFORZADA, las POSCOMBUSTIONES, las piruetas…) sigue en su
// carta y no es estampita.
//
//   id     los temas de siempre conservan el suyo (los logros de Steam miran esos ids); las que salen de una carta llevan
//          `est:` adelante: elegir la carta NO es ganar la estampita.
//   de     lo que ya tenia destapado una partida guardada y ahora la cuenta esta: se le muestra ganada (sin regalar el logro).
//   lee    la carta de data/cartas_lee.js de donde sale el texto ya aprobado (que / dato / historia) y su marca. Lo que se
//          escribe aca encima (`que`, `historia`) pisa lo de la carta.
//   foto   el dibujo que llena la estampita (assets/); `sprite`, un objeto recortado; `arte`, el icono de la carta.
//
// ⚠ LA REGLA DE cartas_lee.js VALE IGUAL: lo que no esta verificado no entra. Sin nombres de pilotos.

const obj = k => ({ sprite: { src: 'world/album/est_' + k, n: 1, fr: 0 } });
const escena = k => ({ foto: 'world/album/est_' + k + '.png', pixel: true });

/** El dibujo nuevo de los TEMAS que siguen (data/album.js TEMAS): pisa el que tenian. */
export const DIBUJO_TEMA = {
  rasante: escena('rasante'), espoletas: obj('espoletas'), radar: obj('radar'), eyeccion: obj('eyeccion'),
  seadart: obj('seadart'), seacat: obj('seacat'), seawolf: obj('seawolf'),
};
/** Lo guardado que ahora cuenta un tema de siempre. */
export const DE_TEMA = {
  rasante: ['rasante1'], espoletas: ['espoletas1'], misil_exocet: ['exocet'], radar_sue: ['radar1'],
  eyeccion: ['rescate'], seawolf: ['coordinado'],
};

export const NUEVAS = {
  siliconado: { lee: 'siliconado', arte: 'aerosol', grupo: 'taller', de: ['siliconado'],
    name: { es: 'LA SILICONA DEL PARABRISAS', en: 'THE WINDSCREEN SILICONE' },
    que: { es: 'La sal tapa el vidrio de los bordes al centro. Con la silicona no se pega. Sin ella, hay que llegar igual.',
      en: 'The salt crusts the glass over from the edges in. With the silicone it does not stick. Without it, you still have to get there.' } },
  kc130: { lee: 'kc130', arte: 'bidon', grupo: 'alcance', de: ['kc130', 'chancha1'],
    name: { es: 'LOS DOS HÉRCULES CISTERNA', en: 'THE TWO TANKER HERCULES' },
    que: { es: 'La cisterna te espera en la ida. En la salida del Invencible, sin esa carga no se llega.',
      en: 'The tanker waits for you on the way in. On the Invincible sortie, without that fuel you do not make it.' } },
  tanques: { lee: 'tanques', arte: 'tanques', grupo: 'alcance', de: ['tanques'],
    name: { es: 'LOS TANQUES DE ALA', en: 'THE WING TANKS' } },
  soporte: { lee: 'soporte1', arte: 'ter', grupo: 'armas', de: ['soporte1', 'soporte2'],
    name: { es: 'EL SOPORTE MÚLTIPLE', en: 'THE MULTIPLE RACK' },
    que: { es: 'Más bombas colgadas son más pasadas sobre el buque. El precio es el peso: el avión acelera menos.',
      en: 'More bombs on the rack mean more passes over the ship. The price is weight: the aircraft accelerates less.' } },
  brp: { lee: 'brp', arte: 'brp', grupo: 'armas', de: ['brp', 'espoletas2'],
    name: { es: 'LA BOMBA ESPAÑOLA', en: 'THE SPANISH BOMB' } },
  snakeye: { lee: 'snakeye', arte: 'snakeye', grupo: 'armas', de: ['snakeye'],
    name: { es: 'LA BOMBA CON FRENO', en: 'THE BOMB WITH BRAKES' } },
  metralla: { lee: 'cinta2', ...obj('metralla'), grupo: 'armas', de: ['cinta2', 'cinta3', 'metralla3'],
    name: { es: 'LA METRALLA', en: 'THE GUNS' },
    que: { es: 'Con el gatillo apretado el cañón se calienta, y al final se calla. Rinden más las ráfagas cortas.',
      en: 'Hold the trigger and the gun heats up until it goes quiet. Short bursts get more out of it.' } },
  colt: { lee: 'metralla2', ...obj('colt'), grupo: 'armas', de: ['metralla2'],
    name: { es: 'EL CAÑÓN QUE SE TRABABA', en: 'THE GUN THAT JAMMED' },
    que: { es: 'A veces el cañón se traba solo, sin haber recalentado. Hay que soltar y esperar a que vuelva.',
      en: 'Sometimes the gun jams on its own, without overheating. Let go and wait for it to come back.' } },
  fallas: { lee: 'tallerLiv', ...obj('fallas_a4'), grupo: 'taller', de: ['tallerLiv'],
    name: { es: 'LAS FALLAS', en: 'THE FAULTS' },
    que: { es: 'Un avión puede fallar en la pista, en vuelo o al cargar combustible: la sonda, las bombas, los cañones o el altímetro. Los que esperan van solos a la base a repararse. El que volás lo mandás vos. Las cartas de TALLER también arreglan.',
      en: 'An aircraft can fail on the runway, in flight or while refuelling: the probe, the bombs, the guns or the altimeter. Those waiting in the flight go back to base on their own. You send the one you fly, and WORKSHOP cards fix them too.' },
    // (23/12, el autor: "Tambien hay qe contar qe despegaban pero se tenian qe volver por fallas"; las cuentas, docs/sistemas/FALLAS_1982.md)
    marca: 'fallas', dato: { es: 'UNO DE CADA TRES NO LLEGABA', en: 'ONE IN THREE NEVER GOT THERE' },
    historia: { es: 'En los relatos de la guerra, las fallas eran cosa común: cerca de uno de cada tres aviones no llegaba al blanco por eso. Algunos ni podían despegar. Otros despegaban igual y en vuelo se tenían que volver, en los A-4 casi siempre por problemas para cargar combustible. A otros se les trababan las bombas justo cuando tenían que soltarlas, o los cañones. La noche del 12 de junio, dos Canberra se volvieron por el altímetro.',
      en: 'In the accounts of the war, faults were a common thing: about one aircraft in three never reached the target because of them. Some could not even take off. Others did take off and had to turn back in flight, in the A-4s almost always because of trouble refuelling. On others the bombs jammed just when they had to drop them, or the guns did. On the night of 12 June, two Canberras turned back because of the altimeter.' } },
  bombaTrabada: { lee: 'tallerPes', ...obj('bomba_trabada'), grupo: 'taller', de: ['tallerPes', 'destrabar'],
    name: { es: 'LA BOMBA QUE NO SALÍA', en: 'THE BOMB THAT WOULD NOT DROP' },
    que: { es: 'Llegaste, apretaste, y la bomba sigue colgada: se trabó en el soporte.',
      en: 'You got there, you pressed, and the bomb is still hanging: it stuck on the rack.' } },
  itb: { lee: 'itb', ...obj('itb'), grupo: 'inteligencia', de: ['itb'],
    name: { es: 'EL EXOCET DEL ACOPLADO', en: 'THE EXOCET ON A TRAILER' },
    que: { es: 'Un Exocet lanzado desde tierra, que le pega al buque que tenés adelante.',
      en: 'An Exocet launched from land that hits the ship ahead of you.' } },
  fideos: { lee: 'chafitas1', ...obj('fideos'), grupo: 'defensa', de: ['chafitas1', 'chafRecarga', 'chafPotencia'],
    name: { es: 'LA MÁQUINA DE HACER FIDEOS', en: 'THE PASTA MACHINE' },
    que: { es: 'Las tiras de aluminio hacen una nube, y el misil de radar se va detrás de ella.',
      en: 'The aluminium strips make a cloud, and the radar missile goes after it.' } },
  chafitas: { lee: 'chafitas2', ...obj('chafitas'), grupo: 'defensa', de: ['chafitas2'],
    name: { es: 'CHAFITAS CARGA', en: 'THE CHAFF CARTRIDGE' },
    que: { es: 'Cada carga es una nube y una bengala, y se suelta abriendo el freno. Cuando se acaban, se acabaron.',
      en: 'Each charge is a cloud and a flare, released by opening the airbrake. When they run out, they run out.' } },
  bengalas: { lee: 'chafitas3', arte: 'chaf3', grupo: 'defensa', de: ['chafitas3', 'chafitas4'],
    name: { es: 'LAS BENGALAS CASERAS', en: 'THE HOME-MADE FLARES' },
    que: { es: 'El misil de calor busca tu motor. La bengala arde más fuerte y se lo lleva.',
      en: 'The heat-seeker looks for your engine. The flare burns hotter and draws it away.' } },
  radarMalvinas: { lee: 'radarMalvinas', ...obj('radar_malvinas'), grupo: 'inteligencia', de: ['radarMalvinas'],
    name: { es: 'EL RADAR DE PUERTO ARGENTINO', en: 'THE PUERTO ARGENTINO RADAR' },
    que: { es: 'Cuando una pareja de Harrier entra a buscarte, desde Puerto Argentino te avisan por radio.',
      en: 'When a pair of Harriers comes after you, Puerto Argentino warns you over the radio.' } },
  tampoco: { ...obj('radar_guardia'), grupo: 'inteligencia', de: [],
    name: { es: '«ENTONCES ELLOS TAMPOCO»', en: '"THEN NEITHER DO THEY"' }, desc: '',
    que: { es: 'Llegar hasta el buque sin que te vea ningún radar.', en: 'Reach the ship without any radar seeing you.' },
    dato: { es: '13 DE JUNIO, DOS HERMANAS', en: '13 JUNE, TWO SISTERS' },
    historia: { es: 'El 13 de junio, siete A-4B iban al ras contra el puesto de comando británico. En el camino le preguntaron al radar de Puerto Argentino: «¿Usted nos tiene en pantalla?». «No.» «Entonces ellos tampoco.» Bombardearon y volvieron todos los pilotos.',
      en: 'On 13 June, seven A-4Bs were flying at low level towards the British command post. On the way they asked the Puerto Argentino radar: "Do you have us on screen?" "No." "Then neither do they." They dropped their bombs and every pilot came back.' } },
  tracker: { lee: 'tracker', ...obj('tracker'), grupo: 'inteligencia', de: ['tracker'],
    name: 'EL TRACKER QUE ESCUCHABA',
    que: { es: 'Cada clase de buque tiene su radar. Que te vean tres distintos y vas a saber quién es quién.',
      en: 'Each class of ship has its own radar. Get spotted by three different ones and you will know who is who.' } },
  guerraElec: { lee: 'guerraElec', ...obj('guerra_elec'), grupo: 'inteligencia', de: ['guerraElec'],
    name: 'GUERRA ELECTRÓNICA',
    que: { es: 'La alarma del radar sube cuando te ven. Bajando al ras se vacía, y te pierden.',
      en: 'The radar alarm climbs when they see you. Drop to the deck and it empties: they lose you.' } },
  mirage: { lee: 'mirage', arte: 'mirage', grupo: 'inteligencia', de: ['mirage'],
    name: { es: 'LOS MIRAGE, DE SEÑUELO', en: 'THE MIRAGES AS DECOYS' },
    que: { es: 'Volar alto es dejar que te miren a vos. Un minuto así se hace largo.',
      en: 'Flying high means letting them look at you. A minute of it feels long.' } },
  fenix: { lee: 'fenix', arte: 'learjet', grupo: 'inteligencia',
    de: ['fenix', 'avion:citation', 'avion:merlin', 'avion:mu2', 'avion:aerostar', 'avion:commander', 'avion:guarani'],
    name: 'ESCUADRÓN FÉNIX',
    que: { es: 'Los aviones civiles del Fénix también se vuelan. No llevan armas.',
      en: 'You can fly the Fénix civilian aircraft too. They carry no weapons.' } },
  terreno: { lee: 'terreno', ...obj('terreno'), grupo: 'inteligencia', de: ['terreno'],
    name: 'CONOCER EL TERRENO',
    que: { es: 'Pasar rozando la tierra: cuanto más cerca de la loma, menos te ven.',
      en: 'Skim the ground: the closer to the hill, the less they see you.' } },
  // (25/12, el autor: "el globo meteorologico tambien haria una estampita"). La fuente: argentina.gob.ar, nota de la Fuerza Aerea sobre los meteorologos en
  // Malvinas (los comodoros García y Rabiolo y el suboficial mayor Cuervo). Que en la guerra se soltaran globos desde las islas NO esta verificado: no se dice
  radiosonda: { sprite: { src: 'world/enemies/radiosonda', n: 3, fr: 1 }, grupo: 'inteligencia', de: [],
    name: { es: 'EL GLOBO METEOROLÓGICO', en: 'THE WEATHER BALLOON' }, desc: '',
    que: { es: 'Sube con una cajita que mide el aire. Contra el globo o la caja te rompés. Pasando por el medio cortás la cuerda y sumás puntos.',
      en: 'It climbs with a small box that measures the air. Hit the balloon or the box and you crash. Fly between them to cut the string and score.' },
    dato: { es: 'EL PRONÓSTICO DEL 1º DE MAYO', en: 'THE FORECAST FOR 1 MAY' },
    historia: { es: 'El 30 de abril la niebla tapaba la costa y parecía que no se iba a poder volar. A las seis de la tarde los meteorólogos avisaron que desde media mañana se abría, y acertaron: el 1º de mayo la Fuerza Aérea entró en combate por primera vez. En Puerto Argentino, los observadores miraban el tiempo entre los bombardeos y lo mandaban al continente.',
      en: 'On 30 April fog covered the coast and it looked as if nobody would fly. At six in the evening the meteorologists said it would clear from mid-morning, and they were right: on 1 May the Argentine Air Force went into combat for the first time. In Puerto Argentino, observers watched the weather between bombardments and sent it to the mainland.' } },
  concentracion: { ...obj('concentracion'), grupo: 'poderes', de: ['momentum1', 'momentum2', 'momentum3'],
    name: { es: 'LA CONCENTRACIÓN', en: 'CONCENTRATION' }, desc: '',
    que: { es: 'El mundo va más lento y vos apuntás a velocidad normal. Dura unos segundos.',
      en: 'The world slows down while you aim at normal speed. It lasts a few seconds.' },
    dato: { es: 'ELLOS Y EL AVIÓN, NADA MÁS', en: 'THEM AND THE AIRCRAFT, NOTHING ELSE' },
    historia: { es: 'Muchos cuentan que en el peligro el tiempo va más lento. Quedan ellos y el avión, nada más. Lo estudiaron: parece que no es que uno vea más rápido, es que se acuerda de todo.',
      en: 'Many people say that in danger time slows down. It is just them and the aircraft, nothing else. It has been studied: it seems you do not see any faster, you just remember everything.' } },
};

/** LA GUERRA, en su orden. Con ':' adelante, un tema de siempre (data/album.js TEMAS); si no, una de NUEVAS. */
export const ORDEN_GUERRA = [':rasante', ':salitre', 'siliconado', ':frio', ':chancha', 'kc130', 'tanques',
  ':espoletas', 'brp', 'snakeye', 'soporte', 'bombaTrabada', 'metralla', 'colt', 'fallas',
  ':misil_exocet', ':radar_sue', 'itb', 'fideos', 'chafitas', 'bengalas',
  ':radar', 'radarMalvinas', 'tampoco', 'tracker', 'guerraElec', 'terreno', 'radiosonda', 'mirage', 'fenix',
  ':seadart', ':seacat', ':seawolf', ':sidewinder', ':antiaereo', ':eyeccion', 'concentracion', ':cabina_harrier', ':cabina_a4'];

/** LOS AVIONES con estampita: los que tienen una historia de la guerra para contar. Los demas se vuelan igual. */
/** LOS AVIONES QUE HOY SE PUEDEN VOLAR en la FULL (el candado del selector, game.js FULL_PATRIA_CICLO, sale de aca). Los demas son
 *  PRÓXIMAMENTE en el album: no cuentan en el total. Abrir un avion es sumarlo a esta lista. */
export const AVIONES_ABIERTOS = ['sky', 'a4q', 'a4c', 'supere'];
export const AVIONES_ALBUM = ['sky', 'dagger', 'supere', 'a4q', 'a4c', 'herc', 'mirage', 'pucara', 'mb339', 'neptune', 'learjet', 'uh1h', 't34c'];
/** …y lo guardado que ahora cuenta un avion. */
export const DE_AVION = { mirage: ['peru'], neptune: ['neptune'], a4q: ['reparacion'] };
/** Los del Escuadron Fenix: volar cualquiera destapa «ESCUADRÓN FÉNIX». */
export const AVIONES_FENIX = ['learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani'];

/** LOS BUQUES: su escena, y los que todavia no se pueden ganar hasta que abra su salida (no salen en el CICLO). */
export const DIBUJO_BUQUE = { 'HMS SHEFFIELD': escena('buque_sheffield'), 'HMS GLASGOW': escena('buque_glasgow'),
  'HMS ARDENT': escena('buque_ardent'), 'HMS INVINCIBLE': escena('buque_invincible'), 'HMS PLYMOUTH': escena('buque_plymouth') };
export const BUQUE_SOLO_SALIDA = ['HMS GLASGOW', 'HMS PLYMOUTH'];

/** LAS 18 MISIONES (docs/historia/misiones/LIBRO_DE_VUELO_MISIONES_REALES.pdf), en orden de fecha. `libro`: la salida que ya
 *  esta hecha; `s` / `es`: la de LIBRO_PROXIMAS (data/libro_vuelo.js), de donde salen el nombre y la fecha. Las cerradas se ven
 *  como PRÓXIMAMENTE y no cuentan en el total. */
export const MISIONES_ALBUM = [
  // `resumen`: EL CONTEXTO CORTO de la estampita (21/12, el autor: "SINTESIS" y "SINTESIS pero un poco"); el entero queda en el LIBRO
  { libro: 'r6', dibujo: escena('mision_r6b'), resumen: {
    es: 'El crucero se hundió en alrededor de una hora. Hay balsas en el agua, pero nadie sabe dónde: en la oscuridad y el mal tiempo, los destructores que lo escoltaban perdieron el contacto. Cada hora que pasa, el viento y las olas las arrastran más lejos.',
    en: 'The cruiser sank in about an hour. There are life rafts in the water, but nobody knows where: in the dark and the bad weather, the destroyers escorting her lost contact. Every hour that passes, the wind and the waves drag them further away.' } },
  { libro: 'r1', resumen: {
    es: 'El 2 de mayo un submarino británico hundió al crucero General Belgrano. La Argentina tiene cinco Exocet y no van a llegar más. El Super Étendard de la Armada es el único avión argentino que puede lanzarlos: se sueltan a 20 o 30 millas y llegan solos, rozando el agua. Saldrán dos, con uno cada uno, al ras y sin radar. Lo prenderán lo justo para encontrar al blanco: cada barrido los delatará.',
    en: "On 2 May a British submarine sank the cruiser General Belgrano. Argentina has five Exocets and no more are coming. The Navy's Super Étendard is the only Argentine aircraft that can launch them: they are released 20 to 30 miles out and fly on their own, skimming the water. Two will go, with one each, at wave-top height and radar off. They will switch it on just enough to find the target: every sweep will give them away." } },
  { libro: 'r2' },
  { k: 'aermacchi', s: 9 }, { k: 'pucara2', s: 7 }, { libro: 'r3' }, { k: 'dagger3', s: 10 }, { k: 'patin', s: 11 }, { k: 'howard', s: 8 },
  { k: 'sancarlos', s: 12 }, { k: 'conveyor', es: 'EL ATLANTIC CONVEYOR' }, { k: 'pradera', s: 13 }, { k: 'scouts', s: 14 },
  { libro: 'r5' }, { k: 'fenix', s: 4 }, { libro: 'r4' }, { k: 'glamorgan', es: 'EL ITB Y EL GLAMORGAN' }, { k: 'hermanas', es: 'DOS HERMANAS' },
].map(m => ({ dibujo: escena('mision_' + (m.libro || m.k)), ...m }));

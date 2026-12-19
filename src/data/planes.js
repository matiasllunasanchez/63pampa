// AVIONES jugables: datos y precarga de sus imagenes.
import { capasAvion } from './cargas.js';
import { HORNO_VIEJO } from './horno.js';
import { ANCLAS_RAS } from './anclas_ras.js';
//
// Cada avion tiene DOS imagenes: `src` es la ilustracion grande del menu de seleccion, y
// `sheet` el sprite sheet que se usa en vuelo (9 columnas de alabeo x 3 filas de cabeceo,
// SHEET_* de abajo). Las genera tools/bake_planes.html desde modelos 3D low-poly; si el arte
// final lo dibuja una persona, tiene que respetar ese mismo layout.
//
// La precarga corre al importar el modulo: los <img> se piden apenas arranca el juego y cada
// uno marca su propio flag (ready/sheetOk) al cargar, asi el render nunca dibuja una imagen
// a medio cargar.
// `src`: LA ILUSTRACION DEL SELECTOR (CICLO DE MUERTE / POR LA PATRIA). Desde el 4/10 sale del horno de
// Blender (tools/blender/armar_seleccion.py): el mismo modelo y el mismo contorno que las hojas, a 390 px
// de ancho — el menu la dibuja sin suavizar. Los dibujos viejos (preview.*) quedan en su carpeta.
// `nombre` (16/10): el nombre COMPLETO, el que va en la pantalla del avion (`name` sigue siendo el corto del
// HUD y los carteles). `ficha`: de donde salio, que se le hizo y como se uso en la guerra — la FICHA DEL
// AVION de esa pantalla. Sale de docs/historia/AVIONES_CATALOGO.md (lo verificado); el TC-68, de su nota
// de abajo. Un dato nuevo se verifica antes de entrar aca (PREGUNTAS_HISTORICAS).
// EL PACK DE APOYO (14/12, el autor: "ocultar el Pampa del selector salvo con el flag de supporter pack"; a futuro el Mentor
// B-45 y el DLC de Steam): sin `--supporter-pack` (src/core/dev.js SUPPORTER) no aparecen en el selector de ningun modo
export const PACK_APOYO = ['pampa', 'mirage'];   // (17/12, el autor: los que no estuvieron en la guerra van al pack)
// LAS BOCAS DE LOS CAÑONES (17/12, el autor: "ajustemos los disparos de cada avion donde corresponda" — la version
// RAPIDA; la exacta, medida en Blender pose por pose, queda en docs/proyecto/PLAN_HORNO_BLENDER.md). De donde salen el
// fogonazo y las trazadoras, por avion: `raiz` = fraccion del camino del centro a la punta del ala (las puntas que mide
// el horno), `dy` = corrimiento vertical en fraccion del cuadro (+ abajo). Se busca por la CLAVE del avion que se
// dibuja (`bocasDe(key)`), nunca por el elegido: una escuadrilla mezclada lee cada uno lo suyo.
// FUENTES: `fuente` dice de donde sale el TIPO de cañon; DONDE van, salvo el A-4, NO esta en los docs (⚠ a verificar).
export const BOCAS = {
  _def:   { raiz: 0.24, dy: 0 },
  // 2 × Colt Mk 12 de 20 mm, "uno en cada raiz alar" (docs/historia/ARMAMENTO_1982.md §2)
  sky:    { raiz: 0.24, dy: 0, fuente: 'ARMAMENTO_1982.md §2' },
  a4c:    { raiz: 0.24, dy: 0, fuente: 'ARMAMENTO_1982.md §2' },
  a4q:    { raiz: 0.24, dy: 0, fuente: 'ARMAMENTO_1982.md §2' },
  // 2 × DEFA 552 de 30 mm (PREGUNTAS_HISTORICAS.md · AVIONES_CATALOGO.md) — ⚠ la posicion (costados del fuselaje, bajo las tomas)
  dagger: { raiz: 0.09, dy: 0.05, fuente: 'PREGUNTAS_HISTORICAS.md (tipo) · ⚠ posicion' },
  mirage: { raiz: 0.09, dy: 0.05, fuente: '⚠ tipo y posicion' },
  // "mismo DEFA" (CLIMA_FRIO_AVIONES.md, fila con ⚠) — ⚠ la posicion
  supere: { raiz: 0.09, dy: 0.05, fuente: 'CLIMA_FRIO_AVIONES.md ⚠ · ⚠ posicion' },
  // 2 × HS.804 de 20 mm + 4 × FN Browning 7,62 (CLIMA_FRIO_AVIONES.md §7) — ⚠ la posicion (costados de la nariz)
  pucara: { raiz: 0.07, dy: 0.03, fuente: 'CLIMA_FRIO_AVIONES.md §7 (tipo) · ⚠ posicion' },
  // ⚠ tipo y posicion sin fuente: el lugar de siempre
  mb339:  { raiz: 0.24, dy: 0, fuente: '⚠' },
  t34c:   { raiz: 0.24, dy: 0, fuente: '⚠' },
  a109:   { raiz: 0.24, dy: 0, fuente: '⚠' },
};
export const bocasDe = key => BOCAS[key] || BOCAS._def;

export const PLANES = [
  { key: 'sky', guerra: { es: 'En la guerra contamos con 30 A-4B, del Grupo 5 de Caza. Perdimos 10, derribados por los Sea Harrier, los misiles de los buques y la artillería antiaérea.', en: 'In the war we had 30 A-4Bs, of the 5th Fighter Group. We lost 10, shot down by Sea Harriers, ship-launched missiles and anti-aircraft fire.' }, arma: 'faa', nombre: { es: 'DOUGLAS A-4B SKYHAWK', en: 'DOUGLAS A-4B SKYHAWK' },
    ficha: { es: 'Fuerza Aérea, Grupo 5 de Caza, desde Río Gallegos. Diseño norteamericano de los años 50: sin radar, sin contramedidas y sin misiles aire-aire — bombas y dos cañones de 20 mm que se trababan. El chaff era casero, cortado con una máquina de hacer fideos. Se reabastecía en vuelo del KC-130. Fue el caballo de tiro de la guerra y pagó con bajas altas.',
      en: 'Air Force, 5th Fighter Group, from Río Gallegos. A 1950s American design: no radar, no countermeasures and no air-to-air missiles — bombs and two 20 mm guns that jammed. The chaff was homemade, cut with a pasta machine. It refuelled in flight from the KC-130. The workhorse of the war, and it paid with heavy losses.' },
    name: 'A-4 SKYHAWK', src: '../assets/planes/a4-skyhawk/seleccion.png', sheet: '../assets/planes/a4-skyhawk/sheet.png', sheet2: '../assets/planes/a4-skyhawk/sheet2.png', sheet3: '../assets/planes/a4-skyhawk/sheet3.png', desc: { es: 'Equilibrado - protagonista de la campaña', en: 'Balanced - the campaign workhorse' } },
  // `sonda: false` (12/10, el autor: "no tenian reabastecimiento los Dagger"): sin sonda no hay Chancha —
  // el alcance es solo lo que lleva colgado (por eso volaban con tres tanques). Sin el campo, tiene sonda.
  { key: 'dagger', guerra: { es: 'En la guerra contamos con 27 Dagger, del Grupo 6 de Caza. Perdimos 11, la mayoría frente a los Sea Harrier y sus misiles Sidewinder.', en: 'In the war we had 27 Daggers, of the 6th Fighter Group. We lost 11, most of them to Sea Harriers and their Sidewinder missiles.' }, arma: 'faa', nombre: { es: 'IAI DAGGER (NESHER)', en: 'IAI DAGGER (NESHER)' },
    ficha: { es: 'El Nesher israelí, derivado del Mirage 5, comprado por la Argentina y rebautizado Dagger. Fuerza Aérea, Grupo 6 de Caza. Mucho más rápido que el Skyhawk, con dos cañones DEFA de 30 mm y misiles Shafrir 2. Sin radar ni contramedidas, y sin sonda: salía del continente con pocos minutos sobre el blanco. Sufrió bajas severas frente a los Sea Harrier.',
      en: 'The Israeli Nesher, derived from the Mirage 5, bought by Argentina and renamed Dagger. Air Force, 6th Fighter Group. Much faster than the Skyhawk, with two 30 mm DEFA guns and Shafrir 2 missiles. No radar, no countermeasures and no refuelling probe: it left the mainland with a few minutes over the target. It took severe losses against the Sea Harriers.' },
    sonda: false, name: 'IAI DAGGER', src: '../assets/planes/iai-dagger/seleccion.png', sheet: '../assets/planes/iai-dagger/sheet.png', sheet2: '../assets/planes/iai-dagger/sheet2.png', sheet3: '../assets/planes/iai-dagger/sheet3.png', desc: { es: 'Más rápido y con más fuego - difícil de controlar', en: 'Faster, harder-hitting - tricky to control' } },
  { key: 'supere', guerra: { es: 'La Armada contó con 5 Super Étendard; uno quedó como fuente de repuestos. No se perdió ninguno: volvieron de todas sus misiones.', en: 'The Navy had 5 Super Étendards; one was kept for spare parts. None was lost: they came back from every mission.' }, arma: 'armada', nombre: { es: 'DASSAULT SUPER ÉTENDARD', en: 'DASSAULT SUPER ÉTENDARD' },
    ficha: { es: 'Armada, 2ª Escuadrilla Aeronaval de Caza y Ataque, desde Río Grande. Se habían encargado catorce; llegaron cinco antes de que Francia cortara la entrega, y con ellos cinco Exocet AM39. Volaba al ras con el radar apagado y lo prendía unos segundos para marcar el blanco. Hundió el HMS Sheffield y el Atlantic Conveyor. No se perdió ninguno.',
      en: 'Navy, 2nd Naval Fighter and Attack Squadron, from Río Grande. Fourteen had been ordered; five arrived before France cut the delivery, along with five AM39 Exocets. It flew at wave height with its radar off and switched it on for a few seconds to mark the target. It sank HMS Sheffield and the Atlantic Conveyor. None was lost.' },
    name: 'SUPER ETENDARD', src: '../assets/planes/super-etendard/seleccion.png', sheet: '../assets/planes/super-etendard/sheet.png', sheet2: '../assets/planes/super-etendard/sheet2.png', sheet3: '../assets/planes/super-etendard/sheet3.png', desc: { es: 'Misiones especiales - misiles Exocet', en: 'Special missions - Exocet missiles' } },
  { key: 'a4q', guerra: { es: 'La Armada contó con 8 A-4Q, desde Río Grande. Perdimos 3, derribados por los Sea Harrier el 21 de mayo; uno de los pilotos murió y los otros dos se eyectaron.', en: 'The Navy had 8 A-4Qs, flying from Río Grande. We lost 3, shot down by Sea Harriers on 21 May; one pilot died and the other two ejected.' }, arma: 'armada', nombre: { es: 'DOUGLAS A-4Q SKYHAWK', en: 'DOUGLAS A-4Q SKYHAWK' },
    ficha: { es: 'La versión de la Armada: 3ª Escuadrilla Aeronaval de Caza y Ataque. Embarcada en el portaaviones ARA 25 de Mayo; cuando el portaaviones volvió a puerto, la escuadrilla siguió operando desde tierra, en Río Grande. Participó de los ataques que hundieron la HMS Ardent el 21 de mayo.',
      en: 'The Navy version: 3rd Naval Fighter and Attack Squadron. Embarked on the carrier ARA 25 de Mayo; when the carrier returned to port, the squadron kept flying from land, at Río Grande. It took part in the attacks that sank HMS Ardent on 21 May.' },
    name: 'A-4Q', src: '../assets/planes/a4q/seleccion.png', sheet: '../assets/planes/a4q/sheet.png', sheet2: '../assets/planes/a4q/sheet2.png', sheet3: '../assets/planes/a4q/sheet3.png', desc: { es: 'Variante naval - similar al A-4B/C', en: 'Naval variant - similar to the A-4B/C' } },
  // EL A-4C (6/12, el autor: "visualmente los Skyhawks A-4C deberian ser asi, los que estamos usando hoy son los A-4B"):
  // su propia hoja, con la pintura de la IV Brigada (tools/blender/modelos.py FICHAS['a4c']). Era un PROXIMAMENTE
  // (data/planes_proximos.js): los textos son los de alli. Vuela igual que el A-4B (misma celula). ⚠ La pintura de 1982 y
  // la nariz larga del C, en PREGUNTAS_HISTORICAS ("La pintura del A-4C")
  { key: 'a4c', guerra: { es: 'Del Grupo 4 de Caza, desde San Julián. Atacó a la flota en el estrecho de San Carlos y fue de los que más pagaron.',
      en: 'Of the 4th Fighter Group, flying from San Julián. It attacked the fleet in San Carlos Water and was among those who paid the most.' }, arma: 'faa', nombre: { es: 'DOUGLAS A-4C SKYHAWK', en: 'DOUGLAS A-4C SKYHAWK' },
    ficha: { es: 'El hermano del A-4B, de otro grupo y otra base. Mismo oficio: volar rasante sobre el agua, subir a soltar la bomba encima del buque y volver con lo que quedara de combustible.',
      en: 'The A-4B\'s brother, from another group and another base. Same trade: fly low over the water, pop up to release the bomb over the ship and come home on whatever fuel was left.' },
    name: 'A-4C', src: '../assets/planes/a4c-skyhawk/seleccion.png', sheet: '../assets/planes/a4c-skyhawk/sheet.png', sheet2: '../assets/planes/a4c-skyhawk/sheet2.png', sheet3: '../assets/planes/a4c-skyhawk/sheet3.png', desc: { es: 'Caza bombardero · el otro Skyhawk', en: 'Fighter-bomber · the other Skyhawk' } },
  // PAMPA 63 — FUERA DE SELECCION POR AHORA (no borrar: los assets estan horneados y el
  // modelo vive en tools/bake_planes.html).
  // El FMA IA-63 Pampa volo por primera vez en OCTUBRE DE 1984, dos años despues de la
  // guerra: es el unico anacronismo del roster. Vuelve como DESBLOQUEABLE, con la misma
  // placa honesta que usa el Mirage 5P en M10 — nombrar el hecho y despues ofrecer el
  // juego, sin fingir que una cosa es la otra. Ver docs/historia/AVIONES_CATALOGO.md.
  // { key: 'pampa', name: 'PAMPA 63', src: '../assets/planes/pampa-63/seleccion.png', sheet: '../assets/planes/pampa-63/sheet.png', sheet2: '../assets/planes/pampa-63/sheet2.png', sheet3: '../assets/planes/pampa-63/sheet3.png', desc: { es: 'Entrenador biplaza IA-63', en: 'IA-63 two-seat trainer' } },
  // MIRAGE 5P «MARA»: los diez que mando el PERU. Llegaron a Tandil el 5/6/1982 con la
  // escarapela argentina ya pintada y NUNCA entraron en combate (GUION_3 M10, verificado).
  // (17/12, el autor) VOLARLO ES DEL PACK DE APOYO (PACK_APOYO): la HISTORIA ya no lo desbloquea. El epilogo de M10 lo
  // cuenta (EL REGALO DEL PERU) y la primera mejora del Pichon despues de M10 da su estampita del album (game.js
  // upgConfirm). Ver docs/historia/AVIONES_CATALOGO.md.
  // EL HERCULES BOMBARDERO (16/10, el autor: "quiero agregar al Hercules como jugable en POR LA PATRIA y
  // CICLO DE MUERTE… este Hercules modificado"): el TC-68, el C-130H de la FAA al que le colgaron dos afustes
  // bajo la raiz del ala (un MER de 6 bombas cada uno) y bombardeo el British Wye (29/5) y el Hercules (8/6). OTRO modelo que la
  // Chancha (tools/blender/modelos_hercules.py), que queda como esta.
  //   vuelo   `vel` multiplica la velocidad objetivo, `acel` lo rapido que llega a ella, `turbo` cuanto
  //           del turbo le queda ("vuela mas lento, levanta mucha menos velocidad"); `carga: false`: lo
  //           que cuelga no lo frena (12 bombas de 250 kg son el 4% de lo que levanta)
  //   sinCanon + nuncaCanon  SIN CAÑON (18/12, el autor: "se le saca el cañón"): el que tenia en el centro era invento de
  //           juego, y en la lista de reformas del TC-68 que da un tripulante (Cerruti, docs/historia/PREGUNTAS_HISTORICAS.md)
  //           no figura ninguno. `nuncaCanon`: tampoco se gana — el banco no le ofrece la carta CAÑON ni las de la
  //           metralla, y el reloj CAÑON queda en la fila, vacio (render/hud.js)
  //   sinTobera  turbohelice: no hay llama de turbina · sinVariantes: el escuadron vuela la misma hoja
  //   escala / px  se dibuja al DOBLE que un caza ("tiene que ser mas grande"), con las hojas horneadas al
  //           doble de resolucion (cuadro de 168): las proporciones son las del C-130 de verdad
  { key: 'herc', guerra: { es: 'Contamos con 7 C-130H y 2 KC-130H cisternas, que sostuvieron el puente aéreo con las islas hasta el final. Perdimos uno: el TC-63, derribado por un Sea Harrier el 1 de junio con sus siete tripulantes.', en: 'We had 7 C-130Hs and 2 KC-130H tankers, which kept the air bridge to the islands open to the end. We lost one: TC-63, shot down by a Sea Harrier on 1 June with its seven crew.' }, arma: 'faa', sinPiruetas: true, nombre: { es: 'LOCKHEED C-130H HERCULES (TC-68)', en: 'LOCKHEED C-130H HERCULES (TC-68)' },
    ficha: { es: 'El TC-68: un C-130H de transporte de la Fuerza Aérea al que le colgaron dos afustes bajo la raíz del ala, con seis bombas cada uno. Un carguero convertido en bombardero. Atacó al buque británico British Wye el 29 de mayo y al petrolero Hercules el 8 de junio.',
      en: 'The TC-68: an Air Force C-130H transport fitted with two racks under the wing roots, six bombs each. A cargo plane turned bomber. It attacked the British ship British Wye on 29 May and the tanker Hercules on 8 June.' },
    name: 'HERCULES BOMBARDERO', sonda: false, sinTobera: true, sinVariantes: true, escala: 2, px: 2,
    vuelo: { vel: 0.66, acel: 0.35, turbo: 0.4, carga: false },
    sinCanon: true, nuncaCanon: true,
    src: '../assets/planes/hercules-bombardero/seleccion.png', sheet: '../assets/planes/hercules-bombardero/sheet.png', sheet2: '../assets/planes/hercules-bombardero/sheet2.png', sheet3: '../assets/planes/hercules-bombardero/sheet3.png',
    desc: { es: 'TC-68 - 12 bombas, lento y pesado, sin cañón', en: 'TC-68 - 12 bombs, slow and heavy, no gun' } },
  { key: 'mirage', guerra: { es: 'El Perú nos envió 10 Mirage 5P: llegaron a Tandil el 5 de junio, con la escarapela ya pintada, y la guerra terminó antes de que entraran en combate.', en: 'Peru sent us 10 Mirage 5Ps: they reached Tandil on 5 June, already wearing the roundel, and the war ended before they saw combat.' }, arma: 'faa', nombre: { es: 'DASSAULT MIRAGE 5P «MARA»', en: 'DASSAULT MIRAGE 5P «MARA»' },
    ficha: { es: 'Diez Mirage 5P que mandó el Perú. Salieron de La Joya, hicieron escala en Jujuy y aterrizaron en Tandil el 5 de junio de 1982, con la escarapela argentina ya pintada. Los pilotos peruanos volvieron a su país ese mismo día. Nunca entraron en combate.',
      en: 'Ten Mirage 5Ps sent by Peru. They left La Joya, stopped in Jujuy and landed at Tandil on 5 June 1982, already wearing the Argentine roundel. The Peruvian pilots flew home that same day. They never saw combat.' },
    name: 'MIRAGE 5P MARA', sonda: false, src: '../assets/planes/mirage-5p/seleccion.png', sheet: '../assets/planes/mirage-5p/sheet.png', sheet2: '../assets/planes/mirage-5p/sheet2.png', sheet3: '../assets/planes/mirage-5p/sheet3.png', desc: { es: 'El regalo del Perú - rápido, con poca autonomía', en: 'Peru\'s gift - fast, short legs' } },

  // LOS AVIONES DE LAS MISIONES SECUNDARIAS (16/10, el autor: "nos faltan los aviones de vuelos de diversion
  // para elegir… hagamos todos los que falten, seleccionables al menos para CICLO DE MUERTE y POR LA PATRIA").
  // Salen de docs/historia/misiones/MISIONES_SUELTAS.md; los modelos, de tools/blender/modelos_aviones.py.
  // Todos argentinos (FAA, Armada o civiles del Fenix con la bandera). Los que no tenian armas vuelan SIN
  // CAÑON (`sinCanon`, 17/10, el autor: "sacales el cañon y dejalo para la carta") y SIN BOMBAS NI CHAFITAS
  // (`sinArmas`: "deben aparecer cuando tenga — no debe ni existir la UI mientras no tenga la mejora o el
  // arma"). Todo eso se habilitaria con cartas del banco de los modos sueltos (PLAN_ROGUELIKE_SUELTOS.md).
  // Y EL PAMPA, que vuelve al roster con su placa honesta: no existia en 1982.
  { key: 'pampa', guerra: { es: 'El Pampa voló por primera vez en octubre de 1984: no estuvo en la guerra.', en: 'The Pampa first flew in October 1984: it was not in the war.' }, arma: 'faa', nombre: { es: 'FMA IA-63 PAMPA', en: 'FMA IA-63 PAMPA' },
    ficha: { es: 'Entrenador a reacción diseñado en Córdoba por la Fábrica Militar de Aviones, con Dornier. Voló por primera vez en octubre de 1984, dos años después de la guerra: no estuvo en Malvinas. Acá, sí.',
      en: 'Jet trainer designed in Córdoba by the Fábrica Militar de Aviones, with Dornier. It first flew in October 1984, two years after the war: it was never in the Falklands. Here, it is.' },
    name: 'PAMPA 63', sonda: false,
    src: '../assets/planes/pampa-63/seleccion.png', sheet: '../assets/planes/pampa-63/sheet.png', sheet2: '../assets/planes/pampa-63/sheet2.png', sheet3: '../assets/planes/pampa-63/sheet3.png',
    desc: { es: 'Entrenador biplaza IA-63 - no llegó a la guerra', en: 'IA-63 two-seat trainer - too late for the war' } },
  { key: 'pucara', guerra: { es: 'En las islas contamos con 24 Pucará, en Pradera del Ganso y Puerto Argentino. Los perdimos a todos: destruidos en combate y en los ataques a las pistas, accidentados en pistas de pasto y barro, o capturados al final.', en: 'On the islands we had 24 Pucarás, at Goose Green and Stanley. We lost them all: destroyed in combat and in the raids on the airstrips, crashed on grass and mud strips, or captured at the end.' }, arma: 'faa', nombre: { es: 'FMA IA-58 PUCARÁ', en: 'FMA IA-58 PUCARÁ' },
    ficha: { es: 'Avión de ataque a tierra diseñado y fabricado en Córdoba por la Fábrica Militar de Aviones. Biplaza en tándem, dos turbohélices, dos cañones de 20 mm y cuatro ametralladoras. Fuerza Aérea, Grupo 3 de Ataque: operó desde las islas, en Pradera del Ganso (BAM Cóndor) y Puerto Argentino, en pistas cortas y de pasto. Muchos se perdieron en tierra y en combate.',
      en: 'Ground-attack aircraft designed and built in Córdoba by the Fábrica Militar de Aviones. Tandem two-seater, two turboprops, two 20 mm guns and four machine guns. Air Force, 3rd Attack Group: it flew from the islands themselves, at Goose Green (BAM Cóndor) and Stanley, off short grass strips. Many were lost on the ground and in combat.' },
    name: 'IA-58 PUCARA', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.72, acel: 0.6, turbo: 0.55 },
    src: '../assets/planes/ia58-pucara/seleccion.png', sheet: '../assets/planes/ia58-pucara/sheet.png', sheet2: '../assets/planes/ia58-pucara/sheet2.png', sheet3: '../assets/planes/ia58-pucara/sheet3.png',
    desc: { es: 'Ataque a tierra argentino - lento, duro y con cañones', en: 'Argentine ground attack - slow, tough, heavy guns' } },
  { key: 'mb339', guerra: { es: 'La Armada llevó 7 MB-339A a Puerto Argentino. Perdimos 5: uno en un accidente el 3 de mayo, otro derribado por un misil el 28 de mayo, y el resto quedó en las islas al final.', en: 'The Navy took 7 MB-339As to Stanley. We lost 5: one in an accident on 3 May, another shot down by a missile on 28 May, and the rest were left on the islands at the end.' }, arma: 'armada', nombre: { es: 'AERMACCHI MB-339A', en: 'AERMACCHI MB-339A' },
    ficha: { es: 'Entrenador y ataque liviano italiano de la Armada, 1ª Escuadrilla de Ataque, desde Puerto Argentino. En abril cambió el blanco y rojo de escuela por camuflaje arena y verde. El 21 de mayo el teniente Owen Crippa, en el 4-A-115, se encontró solo con el desembarco en San Carlos, atacó con cohetes y cañones y volvió a contar lo que había visto.',
      en: 'Italian trainer and light attack jet of the Navy, 1st Attack Squadron, from Stanley. In April its red-and-white trainer paint gave way to tan and green camouflage. On 21 May Lt. Owen Crippa, in 4-A-115, came across the San Carlos landing alone, attacked with rockets and guns and flew back to report what he had seen.' },
    name: 'MB-339A', sonda: false, sinVariantes: true, vuelo: { vel: 0.85, acel: 0.75, turbo: 0.8 },
    src: '../assets/planes/mb-339a/seleccion.png', sheet: '../assets/planes/mb-339a/sheet.png', sheet2: '../assets/planes/mb-339a/sheet2.png', sheet3: '../assets/planes/mb-339a/sheet3.png',
    desc: { es: 'Entrenador de la Armada - liviano, cohetes y cañones', en: 'Navy trainer - light, rockets and guns' } },
  { key: 'neptune', guerra: { es: 'La Armada contó con 2 Neptune, los únicos en servicio. Ninguno fue derribado, pero gastados y sin repuestos por el embargo, se retiraron a mediados de mayo.', en: 'The Navy had 2 Neptunes, the only ones in service. None was shot down, but worn out and short of spares under the embargo, they were retired in mid-May.' }, arma: 'armada', nombre: { es: 'LOCKHEED SP-2H NEPTUNE', en: 'LOCKHEED SP-2H NEPTUNE' },
    ficha: { es: 'El patrullero marítimo de la Armada, Escuadrilla Aeronaval de Exploración: dos motores a pistón, dos turbinas de apoyo y el radar bajo la panza. Buscó a la flota británica para guiar a los Super Étendard, y buscó en el mar a los náufragos del General Belgrano. Gastados y sin repuestos por el embargo, se retiraron a mediados de mayo. No llevaba armas.',
      en: 'The Navy maritime patrol aircraft, Naval Reconnaissance Squadron: two piston engines, two boost jets and the radar under the belly. It hunted the British fleet to guide the Super Étendards, and searched the sea for the General Belgrano survivors. Worn out and short of spares under the embargo, they were retired in mid-May. It carried no weapons.' },
    name: 'SP-2H NEPTUNE', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, escala: 1.8, px: 2,
    vuelo: { vel: 0.6, acel: 0.35, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/sp2h-neptune/seleccion.png', sheet: '../assets/planes/sp2h-neptune/sheet.png', sheet2: '../assets/planes/sp2h-neptune/sheet2.png', sheet3: '../assets/planes/sp2h-neptune/sheet3.png',
    desc: { es: 'Patrullero de la Armada - enorme, lento, radar', en: 'Navy patrol plane - huge, slow, radar' } },
  { key: 'learjet', arma: 'faa', escuadron: 'fenix', nombre: { es: 'LEARJET 35A', en: 'LEARJET 35A' },
    ficha: { es: 'El Learjet 35A era de la Fuerza Aérea (Grupo 1 Aerofotográfico). El 7 de junio, en una misión de fotografía a gran altura, el T-24 fue derribado por un Sea Dart de la HMS Exeter; murieron sus cinco tripulantes, entre ellos el vicecomodoro Rodolfo de la Colina. No llevaba armas.',
      en: 'The Learjet 35A belonged to the Air Force (1st Aerial Photography Group). On 7 June, on a high-altitude photo mission, T-24 was shot down by a Sea Dart from HMS Exeter; its five crew died, among them Vice-Commodore Rodolfo de la Colina. It carried no weapons.' },
    name: 'LEARJET 35A', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.92, acel: 0.7, turbo: 0.7 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/learjet-35a/seleccion.png', sheet: '../assets/planes/learjet-35a/sheet.png', sheet2: '../assets/planes/learjet-35a/sheet2.png', sheet3: '../assets/planes/learjet-35a/sheet3.png',
    desc: { es: 'rápido, sin armas de verdad', en: 'fast, no real weapons' } },
  { key: 'citation', escuadron: 'fenix', nombre: { es: 'CESSNA CITATION', en: 'CESSNA CITATION' },
    ficha: { es: 'El Citation, un jet ejecutivo civil prestado por su empresa. No llevaba armas.',
      en: 'The Citation, a civilian business jet lent by its company. It carried no weapons.' },
    name: 'CITATION', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.85, acel: 0.65, turbo: 0.65 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/cessna-citation/seleccion.png', sheet: '../assets/planes/cessna-citation/sheet.png', sheet2: '../assets/planes/cessna-citation/sheet2.png', sheet3: '../assets/planes/cessna-citation/sheet3.png',
    desc: { es: 'jet ejecutivo civil', en: 'civilian business jet' } },
  { key: 'merlin', escuadron: 'fenix', nombre: { es: 'SWEARINGEN MERLIN', en: 'SWEARINGEN MERLIN' },
    ficha: { es: 'El Merlin, un turbohélice ejecutivo civil. No llevaba armas.',
      en: 'The Merlin, a civilian turboprop. It carried no weapons.' },
    name: 'MERLIN', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.72, acel: 0.55, turbo: 0.5 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/swearingen-merlin/seleccion.png', sheet: '../assets/planes/swearingen-merlin/sheet.png', sheet2: '../assets/planes/swearingen-merlin/sheet2.png', sheet3: '../assets/planes/swearingen-merlin/sheet3.png',
    desc: { es: 'turbohélice civil', en: 'civilian turboprop' } },
  { key: 'mu2', escuadron: 'fenix', nombre: { es: 'MITSUBISHI MU-2', en: 'MITSUBISHI MU-2' },
    ficha: { es: 'El MU-2, un turbohélice japonés de ala alta. No llevaba armas.',
      en: 'The MU-2, a high-wing Japanese turboprop. It carried no weapons.' },
    name: 'MU-2', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.74, acel: 0.6, turbo: 0.5 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/mitsubishi-mu2/seleccion.png', sheet: '../assets/planes/mitsubishi-mu2/sheet.png', sheet2: '../assets/planes/mitsubishi-mu2/sheet2.png', sheet3: '../assets/planes/mitsubishi-mu2/sheet3.png',
    desc: { es: 'turbohélice de ala alta', en: 'high-wing turboprop' } },
  { key: 'aerostar', escuadron: 'fenix', nombre: { es: 'AEROSTAR 601', en: 'AEROSTAR 601' },
    ficha: { es: 'El Aerostar, un bimotor a pistón chico y rápido. No llevaba armas.',
      en: 'The Aerostar, a small, fast piston twin. It carried no weapons.' },
    name: 'AEROSTAR', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.7, acel: 0.65, turbo: 0.5 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/aerostar-601/seleccion.png', sheet: '../assets/planes/aerostar-601/sheet.png', sheet2: '../assets/planes/aerostar-601/sheet2.png', sheet3: '../assets/planes/aerostar-601/sheet3.png',
    desc: { es: 'bimotor chico', en: 'small piston twin' } },
  { key: 'commander', escuadron: 'fenix', nombre: { es: 'ROCKWELL TURBO COMMANDER', en: 'ROCKWELL TURBO COMMANDER' },
    ficha: { es: 'El Commander, un turbohélice ejecutivo de ala alta. No llevaba armas.',
      en: 'The Commander, a high-wing business turboprop. It carried no weapons.' },
    name: 'COMMANDER', sonda: false, sinTobera: true, sinVariantes: true, vuelo: { vel: 0.72, acel: 0.55, turbo: 0.5 }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/turbo-commander/seleccion.png', sheet: '../assets/planes/turbo-commander/sheet.png', sheet2: '../assets/planes/turbo-commander/sheet2.png', sheet3: '../assets/planes/turbo-commander/sheet3.png',
    desc: { es: 'turbohélice ejecutivo', en: 'business turboprop' } },
  { key: 'guarani', arma: 'faa', escuadron: 'fenix', nombre: { es: 'FMA IA-50 GUARANÍ II', en: 'FMA IA-50 GUARANÍ II' },
    ficha: { es: 'Transporte liviano diseñado y fabricado en Córdoba por la Fábrica Militar de Aviones, de la Fuerza Aérea. Figura en la flota del Escuadrón Fénix. No llevaba armas.',
      en: 'Light transport designed and built in Córdoba by the Fábrica Militar de Aviones, flown by the Air Force. It appears in the Fénix Squadron fleet. It carried no weapons.' },
    name: 'GUARANI II', sonda: false, sinTobera: true, sinVariantes: true, escala: 1.3, px: 2, sinPiruetas: true,
    vuelo: { vel: 0.66, acel: 0.45, turbo: 0.45, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/ia50-guarani/seleccion.png', sheet: '../assets/planes/ia50-guarani/sheet.png', sheet2: '../assets/planes/ia50-guarani/sheet2.png', sheet3: '../assets/planes/ia50-guarani/sheet3.png',
    desc: { es: 'transporte hecho en Córdoba', en: 'transport made in Córdoba' } },
  // LOS QUE FALTABAN DE LAS ISLAS (18/11, el autor: "agreguemos los que faltan horneados para que puedan ser jugables";
  // docs/historia/HELICOPTEROS_ARGENTINOS.md): los siete helicopteros, el T-34C y el Skyvan. Vuelan como los
  // aviones (el vuelo propio del helicoptero es de la S-11, todavia idea). Armados solo el Agusta y el T-34C.
  { key: 'chinook_faa', arma: 'faa', nombre: { es: 'BOEING CH-47C CHINOOK', en: 'BOEING CH-47C CHINOOK' },
    guerra: { es: 'La Fuerza Aérea contó con 2 Chinook, del Grupo Aéreo 7.', en: 'The Air Force had 2 Chinooks, of the 7th Air Group.' },
    ficha: { es: 'El helicóptero pesado de transporte: dos rotores en tándem, dos turbinas y la rampa de carga atrás. Llevaba tropas, carga y piezas de artillería colgadas. No llevaba armas.',
      en: 'The heavy transport helicopter: two tandem rotors, two turbines and the cargo ramp at the back. It carried troops, cargo and slung artillery. It carried no weapons.' },
    name: 'CHINOOK FAA', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, escala: 1.6, px: 2, vuelo: { vel: 0.5, acel: 0.35, turbo: 0.35, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/ch47c-chinook-faa/seleccion.png', sheet: '../assets/planes/ch47c-chinook-faa/sheet.png', sheet2: '../assets/planes/ch47c-chinook-faa/sheet2.png', sheet3: '../assets/planes/ch47c-chinook-faa/sheet3.png',
    desc: { es: 'Transporte pesado de la Fuerza Aérea - enorme y lento', en: 'Air Force heavy lift - huge and slow' } },
  { key: 'chinook_ej', arma: 'ejercito', nombre: { es: 'BOEING CH-47C CHINOOK', en: 'BOEING CH-47C CHINOOK' },
    guerra: { es: 'En las islas, el Ejército contó con 2 Chinook, del Batallón de Aviación de Combate 601.', en: 'On the islands the Army had 2 Chinooks, of the 601st Combat Aviation Battalion.' },
    ficha: { es: 'El helicóptero pesado de transporte del Ejército: dos rotores en tándem, dos turbinas y la rampa de carga atrás. Movía tropas, munición y cañones entre los montes. No llevaba armas.',
      en: 'The Army heavy transport helicopter: two tandem rotors, two turbines and the cargo ramp at the back. It moved troops, ammunition and guns between the hills. It carried no weapons.' },
    name: 'CHINOOK EJERCITO', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, escala: 1.6, px: 2, vuelo: { vel: 0.5, acel: 0.35, turbo: 0.35, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/ch47c-chinook-ejercito/seleccion.png', sheet: '../assets/planes/ch47c-chinook-ejercito/sheet.png', sheet2: '../assets/planes/ch47c-chinook-ejercito/sheet2.png', sheet3: '../assets/planes/ch47c-chinook-ejercito/sheet3.png',
    desc: { es: 'Transporte pesado del Ejército - enorme y lento', en: 'Army heavy lift - huge and slow' } },
  { key: 'uh1h', arma: 'ejercito', nombre: { es: 'BELL UH-1H', en: 'BELL UH-1H' },
    guerra: { es: 'En las islas, el Ejército contó con 9 UH-1H, del Batallón de Aviación de Combate 601.', en: 'On the islands the Army had 9 UH-1Hs, of the 601st Combat Aviation Battalion.' },
    ficha: { es: 'El "Huey": el helicóptero utilitario del Ejército, una turbina y un rotor de dos palas. Llevaba tropas, heridos y abastecimiento, y el 21 de mayo uno fue a buscar al mar a un piloto eyectado de la Armada.',
      en: 'The "Huey": the Army utility helicopter, one turbine and a two-blade rotor. It carried troops, wounded and supplies, and on 21 May one went out over the sea to pick up an ejected Navy pilot.' },
    name: 'UH-1H', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.55, acel: 0.5, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/uh-1h/seleccion.png', sheet: '../assets/planes/uh-1h/sheet.png', sheet2: '../assets/planes/uh-1h/sheet2.png', sheet3: '../assets/planes/uh-1h/sheet3.png',
    desc: { es: 'Utilitario del Ejército - el Huey', en: 'Army utility - the Huey' } },
  { key: 'bell212', arma: 'faa', nombre: { es: 'BELL 212', en: 'BELL 212' },
    guerra: { es: 'La Fuerza Aérea contó con 2 Bell 212, del Grupo Aéreo 7.', en: 'The Air Force had 2 Bell 212s, of the 7th Air Group.' },
    ficha: { es: 'El Huey de dos turbinas: el helicóptero utilitario de la Fuerza Aérea, para rescate y enlace. No llevaba armas.',
      en: 'The twin-turbine Huey: the Air Force utility helicopter, for rescue and liaison. It carried no weapons.' },
    name: 'BELL 212', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.55, acel: 0.5, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/bell-212/seleccion.png', sheet: '../assets/planes/bell-212/sheet.png', sheet2: '../assets/planes/bell-212/sheet2.png', sheet3: '../assets/planes/bell-212/sheet3.png',
    desc: { es: 'Utilitario de la Fuerza Aérea - rescate y enlace', en: 'Air Force utility - rescue and liaison' } },
  { key: 'puma_ej', arma: 'ejercito', nombre: { es: 'AÉROSPATIALE SA-330L PUMA', en: 'AÉROSPATIALE SA-330L PUMA' },
    guerra: { es: 'En las islas, el Ejército contó con 5 Puma, del Batallón de Aviación de Combate 601.', en: 'On the islands the Army had 5 Pumas, of the 601st Combat Aviation Battalion.' },
    ficha: { es: 'Helicóptero mediano de transporte: dos turbinas sobre la cabina y rotor de cuatro palas. Llevaba una sección de tropa o carga. No llevaba armas.',
      en: 'Medium transport helicopter: two turbines above the cabin and a four-blade rotor. It carried a squad of troops or cargo. It carried no weapons.' },
    name: 'PUMA EJERCITO', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.55, acel: 0.5, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/sa330-puma-ejercito/seleccion.png', sheet: '../assets/planes/sa330-puma-ejercito/sheet.png', sheet2: '../assets/planes/sa330-puma-ejercito/sheet2.png', sheet3: '../assets/planes/sa330-puma-ejercito/sheet3.png',
    desc: { es: 'Transporte mediano del Ejército', en: 'Army medium transport' } },
  { key: 'puma_pna', arma: 'prefectura', nombre: { es: 'AÉROSPATIALE SA-330L PUMA', en: 'AÉROSPATIALE SA-330L PUMA' },
    guerra: { es: 'Prefectura Naval contó con 1 Puma en las islas.', en: 'The Coast Guard had 1 Puma on the islands.' },
    ficha: { es: 'El Puma de Prefectura Naval, con su pintura blanca, azul y amarilla: helicóptero mediano de transporte y rescate. No llevaba armas.',
      en: 'The Coast Guard Puma, in its white, blue and yellow paint: a medium transport and rescue helicopter. It carried no weapons.' },
    name: 'PUMA PREFECTURA', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.55, acel: 0.5, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/sa330-puma-prefectura/seleccion.png', sheet: '../assets/planes/sa330-puma-prefectura/sheet.png', sheet2: '../assets/planes/sa330-puma-prefectura/sheet2.png', sheet3: '../assets/planes/sa330-puma-prefectura/sheet3.png',
    desc: { es: 'Transporte y rescate de Prefectura', en: 'Coast Guard transport and rescue' } },
  { key: 'a109', arma: 'ejercito', nombre: { es: 'AGUSTA A-109A HIRUNDO', en: 'AGUSTA A-109A HIRUNDO' },
    guerra: { es: 'En las islas, el Ejército contó con 3 Agusta A-109A, del Batallón de Aviación de Combate 601.', en: 'On the islands the Army had 3 Agusta A-109As, of the 601st Combat Aviation Battalion.' },
    ficha: { es: 'Helicóptero liviano y rápido de dos turbinas, con tren retráctil. En el Ejército se usó armado, con lanzacohetes y ametralladoras, para escolta y ataque.',
      en: 'Light, fast twin-turbine helicopter with retractable gear. The Army flew it armed, with rocket pods and machine guns, for escort and attack.' },
    name: 'A-109A', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.62, acel: 0.6, turbo: 0.5, carga: false }, sinArmas: true,
    src: '../assets/planes/a109-hirundo/seleccion.png', sheet: '../assets/planes/a109-hirundo/sheet.png', sheet2: '../assets/planes/a109-hirundo/sheet2.png', sheet3: '../assets/planes/a109-hirundo/sheet3.png',
    desc: { es: 'Helicóptero armado del Ejército - liviano y rápido', en: 'Army armed helicopter - light and fast' } },
  { key: 't34c', arma: 'armada', nombre: { es: 'BEECHCRAFT T-34C TURBO MENTOR', en: 'BEECHCRAFT T-34C TURBO MENTOR' },
    guerra: { es: 'La Armada llevó 4 T-34C a las islas.', en: 'The Navy took 4 T-34Cs to the islands.' },
    ficha: { es: 'Entrenador de la Armada, de la escuela de aviación naval: una turbohélice y la cabina en tándem. En las islas voló armado, con cohetes y ametralladoras, para patrulla y ataque liviano.',
      en: 'Navy trainer from the naval aviation school: one turboprop and a tandem cockpit. On the islands it flew armed, with rockets and machine guns, for patrol and light attack.' },
    name: 'T-34C', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, vuelo: { vel: 0.62, acel: 0.55, turbo: 0.45, carga: false }, sinArmas: true,
    src: '../assets/planes/t34c-turbo-mentor/seleccion.png', sheet: '../assets/planes/t34c-turbo-mentor/sheet.png', sheet2: '../assets/planes/t34c-turbo-mentor/sheet2.png', sheet3: '../assets/planes/t34c-turbo-mentor/sheet3.png',
    desc: { es: 'Entrenador de la Armada - liviano, lento', en: 'Navy trainer - light and slow' } },
  { key: 'skyvan', arma: 'prefectura', nombre: { es: 'SHORT SC.7 SKYVAN', en: 'SHORT SC.7 SKYVAN' },
    guerra: { es: 'Prefectura Naval contó con 2 Skyvan en las islas.', en: 'The Coast Guard had 2 Skyvans on the islands.' },
    ficha: { es: 'La "caja de zapatos": transporte liviano de fuselaje cuadrado, ala alta y dos turbohélices, que despega en pistas muy cortas. Prefectura lo usó para enlace y patrulla. No llevaba armas.',
      en: 'The "shoebox": a light transport with a square fuselage, high wing and two turboprops that gets off very short strips. The Coast Guard used it for liaison and patrol. It carried no weapons.' },
    name: 'SKYVAN', sonda: false, sinTobera: true, sinVariantes: true, sinPiruetas: true, escala: 1.4, px: 2, vuelo: { vel: 0.58, acel: 0.45, turbo: 0.4, carga: false }, sinCanon: true, sinArmas: true,
    src: '../assets/planes/sc7-skyvan/seleccion.png', sheet: '../assets/planes/sc7-skyvan/sheet.png', sheet2: '../assets/planes/sc7-skyvan/sheet2.png', sheet3: '../assets/planes/sc7-skyvan/sheet3.png',
    desc: { es: 'Transporte de Prefectura - una caja con alas', en: 'Coast Guard transport - a box with wings' } },
];
// LAS FUERZAS (17/10, el autor: "los textos del Fenix son casi todos iguales al inicio — un cuadro tipo franja que
// muestre el escudo, diga de que fuerza es, y debajo el detalle"): la FRANJA de la pantalla del avion
// (render/menus.js). Un avion la toma de `escuadron` (el Fenix) o, si no tiene, de `arma`.
export const UNIDADES = {
  fenix: { nombre: { es: 'ESCUADRÓN FÉNIX · FUERZA AÉREA', en: 'FÉNIX SQUADRON · AIR FORCE' },
    detalle: { es: 'Pilotos civiles y militares en aviones ejecutivos —muchos prestados por empresas— que volaban hacia las islas para distraer al radar británico, guiar a las escuadrillas de ataque y hacer de puente de radio.',
      en: 'Civilian and military pilots in business aircraft —many lent by companies— flying toward the islands to decoy British radar, guide the attack flights and relay radio.' } },
  faa: { nombre: { es: 'FUERZA AÉREA ARGENTINA', en: 'ARGENTINE AIR FORCE' } },
  // (la Fuerza Aerea y la Armada: solo el nombre — sus fichas no comparten texto —, y debajo, si el avion no trae
// detalle de su unidad, CUANTOS HUBO EN LA GUERRA Y CUANTOS SE PERDIERON: `guerra` de cada avion, 17/10, de
// fuentes argentinas — Anexo de bajas con datos de la FAA, 1982malvinas.com, malvinense.com.ar, la Armada y
// zona-militar; las dudas en docs/historia/PREGUNTAS_HISTORICAS.md)
  armada: { nombre: { es: 'ARMADA ARGENTINA', en: 'ARGENTINE NAVY' } },
  // (18/11: los helicopteros del Ejercito y lo de Prefectura; sin escudo hasta que el autor pase los suyos)
  ejercito: { nombre: { es: 'EJÉRCITO ARGENTINO · BATALLÓN DE AVIACIÓN DE COMBATE 601', en: 'ARGENTINE ARMY · 601st COMBAT AVIATION BATTALION' } },
  prefectura: { nombre: { es: 'PREFECTURA NAVAL ARGENTINA', en: 'ARGENTINE COAST GUARD' } },
};
// 84x48 por cuadro (antes 56x32): se re-hornearon a 1.5x al subir la grilla del juego a 480x270.
// Con el buffer 2x del juego, el sprite cae a 2x EXACTO en pantalla — pixel art nitido.
// 9 cols (alabeo) x 3 filas (cabeceo: trepa/nivel/pica); tambien spec para arte manual.
// FRAME CUADRADO: el alto subio de 48 a 84 porque al alabear 60° la envergadura se para y las
// puntas de ala quedaban cortadas. El avion NO cambio de tamaño — lo que se agrego es aire
// transparente arriba y abajo, y el sprite se dibuja centrado.
export const SHEET_FW = 84, SHEET_FH = 84, SHEET_NF = 9, SHEET_ROWS = 3;
// LA HOJA DEL PODER va al DOBLE de resolucion de fuente y NO cambia nada en pantalla: durante el
// poder el sprite se dibuja a 142,8 px de mundo, o sea 3,4 px de pantalla por pixel horneado con
// la hoja de 84. Con 168 vuelve a 1,7 — exactamente la nitidez que el avion tiene en el pasillo.
// Lo unico que cambia en el render es el RECTANGULO DE ORIGEN del recorte; el tamaño dibujado no.
export const SHEET3_FW = 168, SHEET3_FH = 168;
// HOJA 4 (LA COBRA, el freno): 9 alabeos x 3 cabeceos de 40/75/100°, cuadro de 126. Vertical el avion
// mide su LARGO y no entraba en 84, asi que se horneo con la camara abierta x1,5: el avion tiene los
// mismos pixeles que en la hoja base, y el render dibuja el cuadro x1,5 (SHEET4_K) para que calce.
export const SHEET4_FW = 126, SHEET4_FH = 126, SHEET4_K = 1.5;
// ALTO DEL AVION dentro del frame. El frame es cuadrado (84) pero el avion sigue ocupando los
// mismos 48 px de siempre: el resto es aire transparente, arriba y abajo, para que quepa girado.
// Todo lo que se dibuje PEGADO al avion (llama de la turbina, fogonazos) tiene que medirse contra
// ESTO y no contra SHEET_FH — si no, queda flotando a 18 px de la cola.
export const SHEET_BODY_H = 48;
// (los campos de las hojas que se piden al primer uso: ver `hojasPerezosas`, mas abajo)
const CAMPOS_HOJAS = ['sheetOk', 'sheetImg', 'sheet2Ok', 'sheet2Img', 'sheet3Ok', 'sheet3Img', 'sheet4Ok', 'sheet4Img', 'capas',
  'tren', 'sheet5Ok', 'sheet5Img', 'tren5', 'sheet6Ok', 'sheet6Img', 'sheet7Ok', 'sheet7Img', 'sheet8Ok', 'sheet8Img', 'sheet9Ok', 'sheet9Img', 'sheet10Ok', 'sheet10Img', 'variantes'];
PLANES.forEach(pl => {
  // EL HORNO VIEJO (data/horno.js): con `?horno=three` las hojas son las que horneaba three.js,
  // guardadas en <carpeta>/three/. Las capas de carga lo siguen solas: se piden de la carpeta de
  // `sheet`. (La carpeta sale de la hoja y no de un literal: tools/build_web.py re-embebe cada
  // '../assets/…' que encuentra, y una ruta armada a medias lo hace fallar.)
  if (HORNO_VIEJO && pl.sheet) {
    const viejo = r => r && r.slice(0, r.lastIndexOf('/') + 1) + 'three/' + r.slice(r.lastIndexOf('/') + 1);
    pl.sheet = viejo(pl.sheet); pl.sheet2 = viejo(pl.sheet2); pl.sheet3 = viejo(pl.sheet3);
  }
  // LA HOJA 4 sale de la misma carpeta que la base. three.js nunca la horneo: con el horno viejo no
  // hay cobra dibujada y el render cae a la trepada de la hoja 2 (fallback real, como las otras).
  if (pl.sheet && !pl.sheet4 && !HORNO_VIEJO) pl.sheet4 = pl.sheet.replace(/sheet\.png$/, 'sheet4.png');
  pl.img = new Image(); pl.ready = false; pl.w = 977; pl.h = 471;
  pl.img.onload = () => { pl.ready = true; pl.w = pl.img.naturalWidth; pl.h = pl.img.naturalHeight; };
  pl.img.src = pl.src;
  // LAS HOJAS SE PIDEN AL PRIMER USO (28/11, PLAN_OPTIMIZACION P2): antes se pedian las de los 27 aviones al arrancar —unas
  // 600 imagenes— y el arranque tardaba ~40 s. Los campos son los mismos de siempre (`sheetImg`, `sheet2Ok`, `capas`…),
  // pero el primero que lee cualquiera de ellos dispara `cargarHojas` de ESE avion; mientras cargan valen lo que valia
  // una hoja que todavia no llego (los `…Ok` en false, el render cae a su respaldo). game.js las precarga al elegir el
  // avion y al armar la corrida, asi que en vuelo ya estan.
  hojasPerezosas(pl);
});

function hojasPerezosas(pl) {
  const h = { sheetOk: false, capas: {}, tren: null, tren5: null, variantes: [] };
  Object.defineProperty(pl, '_hojas', { value: h, enumerable: false });
  Object.defineProperty(pl, '_cargado', { value: false, writable: true, enumerable: false });
  for (const k of CAMPOS_HOJAS) Object.defineProperty(pl, k, {
    get() { if (!pl._cargado) cargarHojas(pl); return h[k]; },
    set(v) { h[k] = v; },
    enumerable: true, configurable: true,
  });
}
// LA HOJA 9 (las piruetas verticales del poder RASANTE, 9/12): la tiene el avion que trae sus anclas (data/anclas_ras.js,
// las escribe tools/blender/armar_juego.py al armar su hoja)
const conHoja9 = pl => !HORNO_VIEJO && !!(ANCLAS_RAS[pl.key] && ANCLAS_RAS[pl.key].ras9);
/** Pide las hojas de `pl` (una sola vez). Lo llama el primer acceso, o game.js para precargar. */
export function cargarHojas(pl) {
  if (!pl || pl._cargado !== false) return;
  pl._cargado = true;
  // la hoja es OPCIONAL: un avion sin `sheet` vuela con la ilustracion. Sin este guard se pediria
  // una imagen inexistente y quedaria un 404 en la consola.
  pl.sheetOk = false;
  if (pl.sheet) {
    pl.sheetImg = new Image();
    pl.sheetImg.onload = () => { pl.sheetOk = true; };
    pl.sheetImg.src = pl.sheet;
    // HOJA 2 (cabeceos EMPINADOS ±32°, para las piruetas): misma carpeta, 9 cols x 2 filas
    // (fila 0 = trepada fuerte, fila 1 = picada fuerte). Es OPCIONAL con fallback real: el build
    // web la descarta (limite de 16 MB) y el render cae a las filas normales de la hoja base.
    pl.sheet2Ok = false;
    if (pl.sheet2) {
      pl.sheet2Img = new Image();
      pl.sheet2Img.onload = () => { pl.sheet2Ok = true; };
      pl.sheet2Img.src = pl.sheet2;
    }
    // HOJA 3 (el PODER RASANTE): la misma grilla de 9x3 pero vista desde 35,5° AL COSTADO y 10°
    // por DEBAJO — que es de donde la mira la camara del poder, y no de donde la mira la del
    // pasillo. Frame al doble (168) porque durante el poder el sprite se dibuja al doble de
    // tamaño. Tambien es OPCIONAL con fallback real: si no cargo se sigue usando la hoja base,
    // que es lo que se venia usando hasta ahora.
    pl.sheet3Ok = false;
    if (pl.sheet3) {
      pl.sheet3Img = new Image();
      pl.sheet3Img.onload = () => { pl.sheet3Ok = true; };
      pl.sheet3Img.src = pl.sheet3;
    }
    pl.sheet4Ok = false;
    if (pl.sheet4) {
      pl.sheet4Img = new Image();
      pl.sheet4Img.onload = () => { pl.sheet4Ok = true; };
      pl.sheet4Img.src = pl.sheet4;
    }
    // LAS CAPAS DE CARGA (tanques y bombas), una por pieza y por vista — ver data/cargas.js. Viven
    // en la misma carpeta que las hojas y llevan el mismo sufijo: '' / '2' / '3'. Si una capa no
    // cargo, simplemente no se pinta: el avion vuela limpio, que es el fallback natural.
    const dir = pl.sheet.slice(0, pl.sheet.lastIndexOf('/') + 1);
    pl.capas = {};
    for (const nom of capasAvion(pl.key)) {
      // (la '5' es la de la HOJA FINA; el horno viejo no la tiene)
      // (la '9', la de las piruetas verticales del poder: los que la tienen — ver la HOJA 9, mas abajo; y la '10', la corrida
      // de esquive del poder, 15/12: vista 9 de este arreglo)
      pl.capas[nom] = ['', '2', '3', '4', ...(!HORNO_VIEJO ? ['5', '6', '7', '8'] : []), ...(conHoja9(pl) ? ['9', '10'] : [])].map(suf => { const im = new Image(); im.src = dir + nom + suf + '.png'; return im; });
    }
    // LAS VARIANTES DEL ESCUADRON (autor, 8/10: "todos tienen el mismo avion — deberian tener
    // variantes"): cuatro hojas base por avion, una por numeral — otro reparto y tono del camuflaje,
    // y dos con las bandas amarillas de identificacion (tools/blender/modelos.py, `_variantes`).
    // Las dibuja render/squad.js para los numerales fuera de campaña; si no cargan (build web, horno
    // viejo) los numerales vuelan con la hoja de siempre.
    // EL TREN DE ATERRIZAJE horneado (9/10): una capa con la grilla de la hoja base (render/plane.js
    // drawTren). Sin ella —build web, horno viejo— el tren se dibuja como antes.
    pl.tren = null;
    if (!HORNO_VIEJO) { pl.tren = new Image(); pl.tren.src = dir + 'tren.png'; }
    // LA HOJA FINA (14/10, probada en el A-4 y pasada a todos): 13 alabeos x 5 cabeceos — sheet5.png y su
    // tren. La usa render/plane.js en lugar de la base cuando cargo (`?fino=0` para comparar).
    pl.sheet5Ok = false; pl.tren5 = null;
    if (!HORNO_VIEJO) {
      pl.sheet5Img = new Image();
      pl.sheet5Img.onload = () => { pl.sheet5Ok = true; };
      pl.sheet5Img.src = dir + 'sheet5.png';
      pl.tren5 = new Image(); pl.tren5.src = dir + 'tren5.png';
    }
    // LA HOJA 6 (21/11): EL TONEL EN VERTICAL — trompa al cielo, la vuelta entera sobre su eje cada 15° (24
    // columnas, una fila, cuadro de 126 como la 4; tools/blender/hornear.py --vista tonelv). La dibuja
    // render/plane.js con `run.mvTonelV`; sin ella (build web, horno viejo) cae a la fila de 100° de la 4.
    pl.sheet6Ok = false;
    if (!HORNO_VIEJO) {
      pl.sheet6Img = new Image();
      pl.sheet6Img.onload = () => { pl.sheet6Ok = true; };
      pl.sheet6Img.src = dir + 'sheet6.png';
    }
    // LA HOJA 7 (27/11): EL TONEL DEL PODER RASANTE — la vuelta entera sobre su eje desde la camara de tres cuartos de la
    // hoja 3, cada 15° (24 columnas, una fila, cuadro de 168; hornear.py --vista rastonel). Sin ella, el giro de siempre.
    pl.sheet7Ok = false;
    if (!HORNO_VIEJO) {
      pl.sheet7Img = new Image();
      pl.sheet7Img.onload = () => { pl.sheet7Ok = true; };
      pl.sheet7Img.src = dir + 'sheet7.png';
    }
    // LA HOJA 8 (28/11): EL TONEL DEL PASILLO — la vuelta entera sobre su eje desde la camara del pasillo, cada 15° (24
    // columnas, cuadro de 84; hornear.py --vista tonelp). Al dar vuelta se ve la panza y lo que cuelga. Sin ella, el giro de siempre.
    pl.sheet8Ok = false;
    if (!HORNO_VIEJO) {
      pl.sheet8Img = new Image();
      pl.sheet8Img.onload = () => { pl.sheet8Ok = true; };
      pl.sheet8Img.src = dir + 'sheet8.png';
    }
    // LA HOJA 9 (9/12): LAS PIRUETAS VERTICALES DEL PODER RASANTE — la vuelta entera de cabeceo cada 10° desde la camara de la
    // hoja 3 (6 x 6 poses, cuadro de 504 a la resolucion de la de cerca; hornear.py --vista rasvert). Con ella la cobra, el
    // mortal, el salto y los yo-yo se ven desde la misma camara de tres cuartos y no de cola. La tienen los aviones con
    // anclas en data/anclas_ras.js (y las pinturas del A-4B, data/skins.js); sin ella, lo de siempre.
    pl.sheet9Ok = false;
    if (conHoja9(pl)) {
      pl.sheet9Img = new Image();
      pl.sheet9Img.onload = () => { pl.sheet9Ok = true; };
      pl.sheet9Img.src = dir + 'sheet9.png';
    }
    // LA HOJA 10 (15/12): LA CORRIDA DE ESQUIVE DEL PODER RASANTE — guiñada, alabeo de canto y el salto de la ola desde la
    // camara de la hoja 3 (10 filas x 13 columnas, cuadro de 336; tools/blender/hornear.py --vista esquive, donde esta la
    // grilla). Los mismos aviones que la hoja 9; sin ella, lo de siempre.
    pl.sheet10Ok = false;
    if (conHoja9(pl)) {
      pl.sheet10Img = new Image();
      pl.sheet10Img.onload = () => { pl.sheet10Ok = true; };
      pl.sheet10Img.src = dir + 'sheet10.png';
    }
    // (EL SELECTOR ANIMADO, 16/10: las hojas seleccion_anim / seleccion_tonel siguen en cada carpeta, pero el
    // menu dibuja la ilustracion quieta — "deja de moverlos, que floten nomas" — y ya no se piden)
    pl.variantes = HORNO_VIEJO || pl.sinVariantes ? [] : [1, 2, 3, 4].map(n => { const im = new Image(); im.src = dir + 'variante' + n + '.png'; return im; });
  }
}
/** Precarga las hojas del avion de clave `key` (o del objeto). */
export const cargarAvion = k => cargarHojas(typeof k === 'string' ? PLANES.find(p => p.key === k) : k);

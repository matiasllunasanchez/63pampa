// EL PLANO DEL LIBRO DE VUELO (18/12, el autor via DEMO: el mock "papel" aprobado, docs/proyecto/mapa_hitos/): lo que dice la
// hoja de la derecha de cada salida. Lo dibuja render/libro_papel.js.
//
// LAS NOTAS repiten, en minuscula, datos que YA estan en data/libro_vuelo.js (despegue.desde, escuadrilla, la carga,
// despegue.rumbo); la fecha, la hora y el nombre se leen de ahi. Si cambia uno, cambia el otro.
//
// LO QUE NO SE SABE NO SE DIBUJA COMO SABIDO (`z`):
//   punto   una posicion publicada (la Sheffield, aproximada: naval-history.net «52¾S, 57¼»)
//   zona    el lugar es geografico, la posicion del buque es aproximada (la Ardent y la Plymouth)
//   duda    no esta verificado donde estaba (la Glasgow: docs/historia/PREGUNTAS_HISTORICAS.md)
//   rumbo   la posicion esta discutida: una flecha y un "?" (el Invencible)
//   fuera   cae afuera del plano: se dice donde (el Belgrano)
// LOS PUNTOS estan en px de la lamina de 480 x 270 (la proyeccion de tools/blender/armar_laminas.py `mapa`; los saca
// docs/proyecto/mapa_hitos/prototipo/puntos.py). La costa es data/libro_costa.js (tools/libro_costa.py), en esa misma lamina.

/** El pedazo de la lamina que muestra el papel. */
export const CORTE = { x: 104, y: 30, w: 376, h: 200 };
export const PUNTOS = {
  sheffield: [343.5, 190.8], san_carlos: [259.1, 95.6], estrecho: [246.2, 104.2], stanley: [317.5, 109.8], pradera: [264.2, 120.2], hercules: [160.6, 210],
  agradable: [302.4, 113.8],   // 51,745°S 58,165°O — es.wikipedia.org «Bahía Agradable» (18/12)
};
/** LOS NOMBRES DEL MAPA (19/12, el autor via DEMO: "en vez de Islas Malvinas, el nombre de cada isla y los lugares basicos"), los
 *  mismos en las seis hojas, mas chicos y claros que las marcas de la salida. Las posiciones tienen su fuente en puntos.py.
 *  `en`: donde va el rotulo (px de la lamina); `punto`: el puntito; `raya`: hasta donde llega la raya. En castellano siempre.
 *  Una salida los corre con `nombres: { id: { … } }` cuando su ruta o su circulo pasan por ahi. */
export const NOMBRES = {
  // (20/12, el autor via DEMO: "texto gran malvina y isla soledad ponerlo fuera de las islas o en algun lado donde no moleste"):
  // en el MAR, con su raya hasta la isla — la Gran Malvina arriba (no pasa ninguna ruta), la Soledad abajo de Lafonia (donde ya la
  // ponia la Glasgow)
  gran_malvina: { n: 'GRAN MALVINA', en: [212, 68], isla: true, raya: [200, 100] },
  soledad: { n: 'ISLA SOLEDAD', en: [300, 166], al: 'left', isla: true, raya: [272, 140] },
  estrecho: { n: 'Estrecho de San Carlos', en: [163, 173], raya: [225, 143] },
  puerto: { n: 'Puerto Argentino', punto: 'stanley', en: [326, 113], al: 'left' },
  pradera: { n: 'Pradera del Ganso', punto: 'pradera', en: [318, 138], al: 'left', raya: 'pradera' },
};
/** EL DESEMBARCO: solo en las salidas del 21 de mayo en adelante (`desembarco: true`). */
export const DESEMBARCO = { lugar: 'san_carlos', n: 'San Carlos', sub: { es: 'desembarco británico, 21 de mayo', en: 'British landing, 21 May' } };
/** Las bases quedan fuera del plano, al oeste: solo importa a que altura entra la ruta. */
export const BASES = {
  rio_grande: { y: 269.8, n: 'Río Grande' },
  rio_gallegos: { y: 104.2, n: 'Río Gallegos' },
};
/** LA FUENTE DE LA COSTA: hay que nombrarla donde se publique el mapa (data/islas_dem.js). */
export const CREDITO_COSTA = { es: 'Costa: Mapzen / Tilezen, con datos de SRTM y ETOPO1', en: 'Coastline: Mapzen / Tilezen, with data from SRTM and ETOPO1' };

const GRANDE = { es: 'Desde Base Aeronaval Río Grande', en: 'From Río Grande Naval Air Base' };
// JUAN, EL QUE DIBUJA EL MAPA (18/12, el autor via DEMO): un personaje de hoy. Antes del contexto cuenta en pocas lineas
// que paso ese dia, en la caja de dialogo de los pilotos, y el plano se va dibujando con lo que dice.
// `intro`: las lineas, { es, en, ver } — `ver` son los TRAZOS que se dibujan con esa linea, en orden (TRAZOS); los que no nombra
// ninguna salen con la ultima. Sin `intro`, se entra derecho al contexto.
// `cara`: el gesto de Juan en esa linea, assets/portraits/juan_<cara>.png (18/12, el autor: "Sí, asignalas"); sin ella, la neutra.
// Los textos, en castellano y en ingles, son los aprobados por el autor (19/12, via DEMO y HISTORIA): docs/historia/PRESENTADOR_LIBRO_DE_VUELO.md.
export const JUAN = { quien: 'JUAN', cara: 'juan' };
/** Los trazos del plano y cuanto tarda el lapiz en cada uno (s). */
export const TRAZOS = { costa: 2.6, nombres: 1.6, fecha: 1, base: 0.5, marca: 0.7, hercules: 1.2, ruta: 1.6, blanco: 0.8, notas: 2 };
export const LIBRO_MAPA = {
  r6: { base: 'rio_grande', baseDuda: true, z: 'fuera',   // (baseDuda: que saliera de Rio Grande no esta confirmado — PREGUNTAS_HISTORICAS, r6)
    donde: { es: '55°24\'S 61°32\'O (fuera del plano)', en: '55°24\'S 61°32\'W (off the map)' },
    intro: [
      { ver: ['costa', 'nombres', 'fecha'], cara: 'triste', es: '3 de mayo de 1982. El día anterior habían hundido al crucero General Belgrano.',
          en: '3 May 1982. The day before, the cruiser General Belgrano had been sunk.' },
      { ver: ['blanco'], cara: 'dibuja', es: 'Fue más al sur que las islas. No me entró en la hoja, así que te anoté las coordenadas.',
          en: 'It was farther south than the islands. It didn\'t fit on the page, so I wrote down the coordinates for you.' },
      { ver: ['base', 'ruta'], cara: 'senala', es: 'Esta línea es el Neptune que salió a buscar a los náufragos.',
          en: 'This line is the Neptune that went out to look for the survivors.' }],
    notas: [{ es: '¿Desde Base Aeronaval Río Grande?', en: 'From Río Grande Naval Air Base?' }, { es: 'Escuadrilla Aeronaval de Exploración', en: 'Naval Reconnaissance Squadron' },
      { es: 'Neptune 2-P-111 · marcadores de humo', en: 'Neptune 2-P-111 · smoke markers' },
      { es: 'zona de búsqueda: el hundimiento del Belgrano', en: 'search area: the sinking of the Belgrano' }] },
  r1: { base: 'rio_grande', z: 'punto', lugar: 'sheffield', donde: { es: 'aprox. 52°45\'S 57°15\'O', en: 'approx. 52°45\'S 57°15\'W' }, hercules: true,
    intro: [
      { ver: ['costa', 'nombres', 'fecha', 'base'], cara: 'hablando', es: '4 de mayo de 1982. Dos aviones de la Armada salieron de Río Grande a buscar a la flota británica.',
          en: '4 May 1982. Two Navy planes left Río Grande to look for the British fleet.' },
      { ver: ['hercules'], cara: 'dibuja', es: 'La cruz es la cita con el Hércules. En realidad fue más al oeste: la dibujé en el borde para que entrara.',
          en: 'The cross is where they met the Hércules. It was really farther west: I drew it at the edge so it would fit.' },
      { ver: ['ruta', 'blanco'], cara: 'senala', es: 'Y más o menos acá, al sudeste de Puerto Argentino, estaba el Sheffield.',
          en: 'And more or less here, southeast of Puerto Argentino, was the Sheffield.' }],
    notas: [GRANDE, { es: '2ª Escuadrilla Aeronaval de Caza y Ataque', en: '2nd Naval Fighter and Attack Squadron' },
      { es: '2 Super Étendard · Exocet AM39 + 1 tanque', en: '2 Super Étendard · Exocet AM39 + 1 tank' },
      { es: 'blanco: destructor clase 42', en: 'target: Type 42 destroyer' }] },
  r2: { base: 'rio_gallegos', z: 'duda', nombres: { puerto: { en: [326, 92] } }, donde: { es: '¿dónde estaba?', en: 'where was it?' },
    intro: [
      { ver: ['costa', 'nombres', 'fecha', 'base'], cara: 'hablando', es: '12 de mayo de 1982. Esta vez salieron de Río Gallegos: ocho Skyhawk, en dos escuadrillas.',
          en: '12 May 1982. This time they left from Río Gallegos: eight Skyhawks, in two flights.' },
      { ver: ['ruta'], cara: 'serio', es: 'Iban contra dos buques británicos.',
          en: 'They were going after two British ships.' },
      { ver: ['blanco'], cara: 'duda', es: 'Acá me quedó un signo de pregunta. Dónde estaban esos buques, todavía no lo sé seguro.',
          en: 'I was left with a question mark here. Where those ships were, I still don\'t know for sure.' }],
    notas: [{ es: 'Desde Base Aérea Militar Río Gallegos', en: 'From Río Gallegos Military Air Base' },
      { es: 'Escuadrilla ORO · V Brigada Aérea', en: 'ORO Flight · V Air Brigade' },
      { es: 'A-4B · 1 bomba MK-17 + 2 tanques', en: 'A-4B · 1 MK-17 bomb + 2 tanks' },
      { es: 'blanco: destructor clase 42', en: 'target: Type 42 destroyer' }] },
  r3: { base: 'rio_grande', z: 'zona', lugar: 'san_carlos', donde: { es: 'zona aprox.', en: 'approx. area' },
    desembarco: true,
    intro: [
      { ver: ['costa', 'nombres', 'fecha', 'marca'], cara: 'serio', es: '21 de mayo de 1982. Ese día los británicos desembarcaron en San Carlos, en esta bahía.',
          en: '21 May 1982. That day the British landed at San Carlos, in this bay.' },
      { ver: ['base', 'ruta'], cara: 'hablando', es: 'Desde Río Grande salieron tres aviones de la Armada.',
          en: 'Three Navy planes left from Río Grande.' },
      { ver: ['blanco'], cara: 'dibuja', es: 'El círculo marca la zona adonde fueron. Es aproximado.',
          en: 'The circle marks the area they went to. It\'s approximate.' }],
    notas: [GRANDE, { es: '3ª Escuadrilla Aeronaval de Caza y Ataque', en: '3rd Naval Fighter and Attack Squadron' },
      { es: '3 A-4Q · 4 MK-82 Snakeye + 2 tanques', en: '3 A-4Q · 4 MK-82 Snakeye + 2 tanks' },
      { es: 'blanco alternativo: bahía San Carlos', en: 'alternate target: Bahía San Carlos' }] },
  r5: { base: 'rio_grande', z: 'rumbo', desembarco: true, nombres: { puerto: { en: [326, 101] }, pradera: { en: [322, 121] } }, donde: { es: 'portaaviones: posición en discusión', en: 'carrier: position disputed' },
    intro: [
      { ver: ['costa', 'nombres', 'fecha', 'base'], cara: 'hablando', es: '30 de mayo de 1982. La Armada y la Fuerza Aérea salieron juntas de Río Grande.',
          en: '30 May 1982. The Navy and the Air Force left Río Grande together.' },
      { ver: ['ruta'], cara: 'senala', es: 'Iban a buscar a un portaaviones, el Invencible, al este de las islas.',
          en: 'They were going to look for an aircraft carrier, the Invincible, east of the islands.' },
      { ver: ['blanco'], cara: 'pensativo', es: 'Acá va otro signo de pregunta: la posición exacta se discute.',
          en: 'Here goes another question mark: the exact position is disputed.' },
      { ver: [], cara: 'duda', es: 'Y lo que pasó ese día, también: cada lado lo cuenta distinto.',
          en: 'And so is what happened that day: each side tells it differently.' }],
    notas: [GRANDE, { es: '2ª Escuadrilla Aeronaval y Grupo 4 de Caza', en: '2nd Naval Squadron and Fighter Group 4' },
      { es: '2 Super Étendard (el último Exocet) + 4 A-4C', en: '2 Super Étendard (the last Exocet) + 4 A-4C' },
      { es: 'blanco: el grupo de portaaviones', en: 'target: the carrier group' }] },
  r4: { base: 'rio_grande', z: 'zona', lugar: 'estrecho', donde: { es: 'zona aprox.', en: 'approx. area' },
    marca: { lugar: 'agradable', n: 'Bahía Agradable' }, desembarco: true, nombres: { puerto: { en: [326, 99] } },
    intro: [
      { ver: ['costa', 'nombres', 'fecha'], cara: 'serio', es: '8 de junio de 1982. Los británicos llevaban más de dos semanas en las islas.',
          en: '8 June 1982. The British had been on the islands for more than two weeks.' },
      { ver: ['base', 'marca'], cara: 'senala', es: 'De Río Grande salieron seis Dagger. Iban para Bahía Agradable, por acá.',
          en: 'Six Daggers left Río Grande. They were heading for Bahía Agradable, around here.' },
      { ver: ['ruta', 'blanco'], cara: 'pensativo', es: 'Pero mirá dónde termina la línea: en el estrecho.',
          en: 'But look where the line ends: in the strait.' }],
    notas: [GRANDE, { es: 'Escuadrillas PERRO y GATO · Grupo 6 de Caza', en: 'PERRO and GATO Flights · Fighter Group 6' },
      { es: '6 Dagger · ¿2 bombas de 250 kg? + 3 tanques', en: '6 Dagger · 2 × 250 kg bombs? + 3 tanks' },
      { es: 'rumbo: Bahía Agradable', en: 'heading: Bahía Agradable' }] },
};

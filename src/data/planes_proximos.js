// LOS QUE VIENEN (29/11, el autor: "agreguemos todos los aviones que faltan con sus correspondientes misiones pero
// proximamente"; elegidos: los de combate). Se ven al final del carrusel del avion, como SILUETA con el candado de
// PROXIMAMENTE, su nombre y su ficha; no se eligen. No son PLANES (no tienen hojas ni perfil): el carrusel los suma
// detras (game.js `planeNav`) y render/menus.js drawMenu los dibuja con `w.proximo`.
//   `silueta`  la ilustracion de otro avion que se parece (en negro)
//   `src`      la carpeta de su propia ilustracion (seleccion_grande.png, horneada: el Canberra, tools/blender/modelos_aviones.py)
// Sus misiones van en data/libro_vuelo.js LIBRO_PROXIMAS (`avion:`). Lo historico, contra PREGUNTAS_HISTORICAS.md.
export const PLANES_PROXIMOS = [
  { key: 'canberra', proximo: true, arma: 'faa', src: '../assets/planes/canberra-b62/seleccion.png',
    name: 'CANBERRA', nombre: { es: 'ENGLISH ELECTRIC CANBERRA B.62', en: 'ENGLISH ELECTRIC CANBERRA B.62' },
    desc: { es: 'Bombardero bimotor · cuatro bombas', en: 'Twin-engine bomber · four bombs' },
    guerra: { es: 'Del Grupo 2 de Bombardeo, desde Trelew. Perdimos dos: uno ante un Sea Harrier el 1 de mayo y otro ante un Sea Dart el 13 de junio, la última noche de la guerra.',
      en: 'Of the 2nd Bomber Group, flying from Trelew. We lost two: one to a Sea Harrier on 1 May and another to a Sea Dart on 13 June, the last night of the war.' },
    ficha: { es: 'Un bombardero británico de los años cincuenta, mucho más grande que todo el resto del escuadrón. Llevaba cuatro bombas en vez de una: una sola pasada con las cuatro en fila, más chances de embocar y un blanco enorme y lento para el radar. La ironía: un avión británico tirando bombas británicas contra buques británicos.',
      en: 'A British bomber from the fifties, far bigger than the rest of the squadron. It carried four bombs instead of one: a single pass with all four in a row, better odds of a hit and a huge, slow target for radar. The irony: a British aircraft dropping British bombs on British ships.' } },
  { key: 'mirage3', proximo: true, arma: 'faa', silueta: 'mirage',
    name: 'MIRAGE III', nombre: { es: 'DASSAULT MIRAGE IIIEA', en: 'DASSAULT MIRAGE IIIEA' },
    desc: { es: 'Interceptor · Mach 2', en: 'Interceptor · Mach 2' },
    guerra: { es: 'Del Grupo 8 de Caza. El 1 de mayo salieron a pelear con los Sea Harrier sobre las islas y perdimos dos. Desde entonces cuidaron el continente.',
      en: 'Of the 8th Fighter Group. On 1 May they went out to fight the Sea Harriers over the islands and we lost two. From then on they guarded the mainland.' },
    ficha: { es: 'El interceptor de la Fuerza Aérea: rápido y hecho para pelear alto. Contra las islas le faltaba alcance y sin reabastecimiento llegaba con lo justo, así que después del primer día quedó cuidando el continente y haciendo de señuelo para las escuadrillas de ataque.',
      en: 'The Air Force interceptor: fast and built to fight high. Against the islands it lacked range and, with no refuelling, arrived with just enough, so after the first day it stayed guarding the mainland and acting as a decoy for the attack flights.' } },
  { key: 'a4c', proximo: true, arma: 'faa', silueta: 'sky',
    name: 'A-4C', nombre: { es: 'DOUGLAS A-4C SKYHAWK', en: 'DOUGLAS A-4C SKYHAWK' },
    desc: { es: 'Caza bombardero · el otro Skyhawk', en: 'Fighter-bomber · the other Skyhawk' },
    guerra: { es: 'Del Grupo 4 de Caza, desde San Julián. Atacó a la flota en el estrecho de San Carlos y fue de los que más pagaron.',
      en: 'Of the 4th Fighter Group, flying from San Julián. It attacked the fleet in San Carlos Water and was among those who paid the most.' },
    ficha: { es: 'El hermano del A-4B, de otro grupo y otra base. Mismo oficio: volar rasante sobre el agua, subir a soltar la bomba encima del buque y volver con lo que quedara de nafta.',
      en: 'The A-4B\'s brother, from another group and another base. Same trade: fly low over the water, pop up to release the bomb over the ship and come home on whatever fuel was left.' } },
];

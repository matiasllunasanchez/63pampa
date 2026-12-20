// LOS ICONOS DEL TABLERO — la tabla de reemplazo (playtest 10/9).
//
// El HUD dejo de rotular con palabras: NAFTA, CHANCHA, CAÑON y VIDA son iconos. Como todavia no
// estan dibujados, cada uno tiene una LETRA que se dibuja mientras tanto — el hueco existe, el
// tamaño esta reservado, y el dia que el icono aparezca no hay que tocar el render.
//
// COMO SE REEMPLAZA: se pone el PNG en `assets/hud/` y se escribe su nombre de archivo en `png`.
// Nada mas. Mientras `png` sea null se dibuja la letra.
//
// POR QUE UNA TABLA Y NO CARGAR EL ARCHIVO A VER SI ESTA: un `new Image()` a un archivo que no
// existe ensucia la consola con un error de red por cada icono, y `npm run smoke` falla justamente
// porque vigila que la consola este limpia. La tabla dice que hay; lo que no esta, no se pide.
//
// EL TAMAÑO: los iconos se dibujan en 7 px de la grilla de diseño, que son 21 px reales (U 1,5 x
// SC 2 = 3 exacto). Un PNG de 7x7 o de 21x21 entra sin medio pixel; cualquier otro tamaño se
// escala y pierde el filo del pixel art.
export const ICONOS = {
  // LA RUTA (la cinta de arriba al centro): siluetas en PIXELES, porque a 5-7 px de alto una letra
  // no dice nada y un dibujo bien pensado se lee perfecto. `pix` es el dibujo mientras no haya PNG:
  // '#' se pinta con el color principal que pasa quien dibuja y '+' con el secundario. Un PNG que
  // las reemplace va del MISMO tamaño que el dibujo (o x3 en pixeles reales).
  //
  // El BUQUE es un destructor Tipo 42 de costado —casco largo y bajo, superestructura con chimenea
  // y mastil—, que es la silueta del Sheffield, del Coventry y del Glasgow: la mitad de los blancos
  // de la campaña. El AVION va visto desde arriba y apunta al buque.
  // LOS BLANCOS, uno por CLASE. La clase sale de `SHIP_CLASS` (data/ships.js), la MISMA tabla que
  // elige la hoja de sprites del mundo: el icono de arriba y el barco que aparece al final tienen que
  // ser el mismo barco. Todos con la proa a la derecha, que es hacia donde va la ruta.
  buque_t42: { letra: 'D', png: null, pix: [     // destructor Tipo 42: Sheffield, Coventry (y Glamorgan)
    '.....#.....',
    '....###....',
    '..######...',
    '###########',
    '.#########.',
  ] },
  buque_t21: { letra: 'F', png: null, pix: [     // fragata Tipo 21: Ardent, Antelope (y Broadsword)
    '....#......',
    '....#.##...',
    '..#######..',
    '###########',
    '..########.',
  ] },
  buque_log: { letra: 'L', png: null, pix: [     // buque de desembarco: Sir Galahad, Sir Tristram
    '.#.........',
    '.###.......',
    '.####......',
    '###########',
    '.##########',
  ] },
  buque_carga: { letra: 'K', png: null, pix: [   // portacontenedores: el Atlantic Conveyor
    '#..........',
    '##.###.###.',
    '##.###.###.',
    '###########',
    '.#########.',
  ] },
  puerto: { letra: 'P', png: null, pix: [
    '++++...',
    '+..+...',
    '+......',
    '+......',
    '#######',
    '#.#.#.#',
  ] },
  avion: { letra: 'A', png: null, pix: [
    '..#....',
    '#.##...',
    '#######',
    '#.##...',
    '..#....',
  ] },
  // (13/12) la COLUMNA DEL ESCUADRON: un Skyhawk visto desde arriba. Se dibuja el fino (data/iconos_finos.js);
  // este de pixeles es el respaldo y el que da el tamaño
  skyhawk: { letra: 'A', png: null, pix: [
    '..#....',
    '.###...',
    '#######',
    '.###...',
    '..#....',
  ] },
  // (13/12, el autor) EL SKYHAWK DE PERFIL, para la cinta de arriba entre los km y los PTS: deriva alta atras, la
  // cabina, el fuselaje largo con la nariz que cae y el ala baja; apunta a la DERECHA, para donde vuela el avion
  skyhawkPerfil: { letra: 'A', png: null, pix: [
    '#..........',
    '##.........',
    '##.....##..',
    '##########.',
    '.##########',
    '...###.....',
  ] },
  bandera: { letra: 'F', png: null, pix: [   // la marca a batir de POR LA PATRIA (el mastil es la columna 0)
    '####',
    '###.',
    '##..',
    '#...',
    '#...',
    '#...',
    '#...',
  ] },

  // LOS DEL TABLERO. `col2` es el color de los '+' cuando quien dibuja no pasa uno: el oscuro de la
  // placa hace de CALADO (la ventanita del surtidor, el signo de la emergencia).
  nafta: { letra: 'N', png: null, col2: '#0a0e11', pix: [      // el surtidor
    '.###...',
    '.#+#.#.',
    '.###.#.',
    '.###.#.',
    '.###.#.',
    '.###.#.',
    '#####..',
  ] },
  // el avion tanque DE COSTADO: cola alta y ala por encima del fuselaje, que es la silueta del
  // Hercules. Visto desde arriba, un ala recta a 7 px es un signo +, y quedaba al lado de la cruz de
  // VIDA: dos cruces que dicen cosas distintas.
  chancha: { letra: 'T', png: null, pix: [
    '#......',
    '##.###.',
    '#######',
    '.######',
  ] },
  emergencia: { letra: 'E', png: null, col2: '#0a0e11', pix: [ // una gota con el signo de admiracion calado
    '..#..',
    '.###.',
    '.#+#.',
    '##+##',
    '#####',
    '##+##',
    '.###.',
  ] },
  canon: { letra: 'C', png: null, col2: '#e9edf0', pix: [      // un proyectil de 20 mm: vaina y punta
    '####...',
    '#####+.',
    '######+',
    '#####+.',
    '####...',
  ] },
  // LOS CUATRO DEL VUELO (11/9): velocidad, Mach, altitud y gas.
  vel: { letra: 'V', png: null, pix: [                          // dos cheurones: para adelante, rapido
    '#...#..',
    '.#...#.',
    '..#...#',
    '.#...#.',
    '#...#..',
  ] },
  // CON TURBO, la velocidad cambia de icono: las mismas dos flechas pero GRUESAS, y en acento (ver
  // drawHUD). Es el mismo gesto que la aguja, del mismo color: "esto que ves es turbo". Gruesas y no
  // tres finas: con tres de un pixel, a 7x5 el icono se lee como un damero y no como flechas.
  turbo: { letra: 'T', png: null, pix: [
    '##.##..',
    '.##.##.',
    '..##.##',
    '.##.##.',
    '##.##..',
  ] },
  mach: { letra: 'M', png: null, pix: [                         // la M del Machmetro
    '#...#',
    '##.##',
    '#.#.#',
    '#...#',
    '#...#',
  ] },
  alt: { letra: 'H', png: null, pix: [                          // una flecha que sube desde el agua
    '...#...',
    '..###..',
    '.#.#.#.',
    '...#...',
    '...#...',
    '.......',
    '#######',
  ] },
  gas: { letra: 'G', png: null, pix: [                          // la palanca: bocha, vara y la ranura
    '.###.',
    '.###.',
    '..#..',
    '..#..',
    '..#..',
    '#####',
    '#...#',
  ] },
  vida: { letra: '+', png: null, pix: [                         // la cruz (BLANCA: ver hud.js, relojSalud)
    '..##..',
    '..##..',
    '######',
    '######',
    '..##..',
    '..##..',
  ] },
  // LA OLA: la escala de abajo del reloj de SALUD, el agua. UNA sola linea y no dos: con dos, la de
  // arriba chocaba con la marca de 135 del reloj y la de abajo tocaba el borde de la placa.
  ola: { letra: '~', png: null, pix: [
    '.#..#.',
    '#.##.#',
  ] },
  // EL ESCUDO: la misma escala de abajo en los modos con chapa, donde deja de ser solo el agua y
  // para TODO el daño (core/damage.js, ESCUDO). La esquina de arriba a la derecha va vacia: al lado
  // cae la marca de 135 del reloj.
  escudo: { letra: 'E', png: null, pix: [
    '####.',
    '#####',
    '#####',
    '.###.',
    '..#..',
  ] },
  // LA BOMBA del estante del avion (12/9, con foto de una maqueta en la mano del autor): cuerpo
  // gordo y redondo, ojiva ROMA con la punta pintada —el '+' es el amarillo de la punta— y las
  // ALETAS DE COLA grandes y cuadradas, separadas del cuerpo por el vastago. La panza es lo unico
  // que no se ve en la foto y se dibuja igual que el lomo: a 5 px de alto no hay sombra posible.
  // Las aletas son el ENSANCHE del cuerpo en la cola, sin hueco en el medio: dibujadas como
  // cuatro paletas sueltas formaban una X (un damero), y separadas del cuerpo por el vastago se
  // leian como dos cosas distintas —una barrita y un rectangulo—. Pegadas, es un solo objeto.
  // Apunta a la DERECHA, que es para donde vuela el avion.
  //
  // …Y CON COLOR PROPIO (23/9, referencia del autor: la bomba de un arcade de los noventa — cuerpo
  // crema, bandas rojas, cola dorada). La silueta es la misma de arriba; lo que cambia es que ahora
  // se PINTA: la cola en oro, el cuerpo crema con luz arriba y sombra abajo, dos bandas rojas y la
  // espoleta amarilla. Apagada o en señal se sigue pintando de un solo color (`mono`).
  // …Y NEGRA (28/11, la foto del autor de la bomba bajo el A-4): cuerpo negro con luz arriba, la banda naranja en la base de
  // la ojiva, la espoleta clara en la punta y las aletas gris oscuro.
  bomba: { letra: 'B', png: null, col2: '#da842c', pix: [
    'gg........',
    'ggWWWWWRW.',
    'ggwwwwwrwo',
    'ggbbbbbRb.',
    'gg........',
  ], pal: { g: '#5e6468', W: '#6d7378', w: '#363a3d', b: '#1d2022', r: '#da842c', R: '#9c5519', o: '#c6cacc' } },
  // EL EXOCET (23/11): el lugar de la bomba en el estante; el dibujo de verdad es el FINO (data/iconos_finos.js)
  exocet: { letra: 'X', png: null, col2: '#d8e0e4', pix: [
    'f.........',
    'ffwwwwwwxx',
    'ffwwwwwwxx',
    'f.........',
    '..........',
  ], pal: { f: '#b8c6cc', w: '#d8e0e4', x: '#2a3338' } },
  // EL TANQUE DE ALA (LA SUELTA, 23/9): el estante muestra la CARGA, y un pilon con tanque no es un
  // hueco de bomba. Mismo tamaño que la bomba (10x5) y la silueta opuesta: un huso redondo en las
  // dos puntas, sin las aletas cuadradas de la cola — se distinguen por la forma antes que por el
  // color. El '+' es el tapon de carga, arriba.
  tanque: { letra: 'T', png: null, col2: '#c9d0d6', pix: [
    '..#####...',
    '.#######+.',
    '##########',
    '.########.',
    '..#####...',
  ] },
  // LAS CHAPITAS (8/10, el chaff): tiras sueltas en diagonal con la punta que destella ('+'), del
  // tamaño de la bomba (10x5) para que el estante tenga tres filas iguales. Sin silueta de objeto a
  // proposito: el chaff no es una cosa, es una nube — se distingue de la bomba y del tanque por eso.
  chapitas: { letra: 'C', png: null, col2: '#ffffff', pix: [
    '....+...+.',
    '...#...#..',
    '..#...#...',
    '.#...#...#',
    '#...#...#.',
  ] },
  // LAS SEÑAS (PLAN_VUELTA_REAL V4, "mirame la panza"): lo que el compañero te dice con la mano.
  // 9x9, en el color que les pase quien dibuja; '+' es el segundo color.
  sena_ok: { letra: 'OK', png: null, pix: [       // el pulgar arriba: estas sano
    '....##...', '...###...', '...##....', '.######..', '#######..', '#######..', '#######..', '######...', '.####....',
  ] },
  sena_recibido: { letra: 'R', png: null, pix: [   // recibido: la tilde
    '.........', '........#', '.......##', '......##.', '#....##..', '##..##...', '.####....', '..##.....', '.........',
  ] },
  // EL PACK DE SEÑALES (data/senales.js): los pictogramas de TUS señas
  senal_panza: { letra: 'P', png: null, pix: [     // mirame: el ojo
    '.........', '.........', '..#####..', '.#.....#.', '#..###..#', '#..###..#', '.#.....#.', '..#####..', '.........',
  ] },
  senal_abajo: { letra: 'V', png: null, pix: [     // mas abajo: la flecha al agua
    '...###...', '...###...', '...###...', '...###...', '#########', '.#######.', '..#####..', '...###...', '....#....',
  ] },
  senal_rompo_d: { letra: '>', png: null, pix: [   // rompo a la derecha
    '....#....', '....##...', '....###..', '########.', '#########', '########.', '....###..', '....##...', '....#....',
  ] },
  senal_rompo_i: { letra: '<', png: null, pix: [   // rompo a la izquierda
    '....#....', '...##....', '..###....', '.########', '#########', '.########', '..###....', '...##....', '....#....',
  ] },
  senal_alerta: { letra: '!', png: null, pix: [    // alerta
    '...###...', '...###...', '...###...', '...###...', '...###...', '....#....', '.........', '...###...', '...###...',
  ] },
  sena_dano: { letra: 'D', png: null, col2: '#e8842a', pix: [   // la chapa rota: una grieta
    '#########', '#...+...#', '#..++...#', '#...+...#', '#...++..#', '#....+..#', '#...++..#', '#...+...#', '#########',
  ] },
  sena_fuga: { letra: 'F', png: null, col2: '#e8842a', pix: [   // la gota que se escapa del tanque
    '....#....', '...###...', '..#####..', '.#######.', '.###+###.', '.##+++##.', '.#######.', '..#####..', '...###...',
  ] },
  sena_casa: { letra: 'C', png: null, pix: [       // a casa: la flecha para atras, al continente
    '...#.....', '..##.....', '.#######.', '########.', '.#######.', '..##...#.', '...#...#.', '.......#.', '.#######.',
  ] },
  sena_chancha: { letra: 'H', png: null, col2: '#e8842a', pix: [   // a la Chancha: la manguera con su canasta
    '#........', '.#.......', '..#......', '...#.....', '....#....', '.....#...', '.....+++.', '....+...+', '.....+++.',
  ] },
  // EL MISIL QUE VIENE, al final de la escala del radar (ver hud.js, drawMisilesA). Un misil COMUN
  // (segunda foto del autor) y al reves que la bomba: apunta a la IZQUIERDA, hacia vos. Cuerpo
  // fino y largo, ojiva en punta, los aletines chicos cerca de la punta —a un cuarto del morro,
  // como en la foto—, el bloque de aletas de cola grande atras, y la llama —el '+'— saliendo.
  // La ojiva son DOS pixeles de punta y no uno: con uno, el cuerpo arrancaba de golpe con sus
  // tres pixeles de espesor y el morro se leia romo, o sea como una bomba.
  misil: { letra: 'M', png: null, col2: '#e8a33d', pix: [
    '...#...##.',
    '..#######.',
    '#########+',
    '..#######.',
    '...#...##.',
  ] },
  rasante: { letra: 'R', png: null, pix: [                      // un avion rozando las olas
    '..#...',
    '######',
    '..#...',
    '......',
    '#.#.#.',
    '.#.#.#',
  ] },
  momentum: { letra: 'M', png: null, pix: [                     // el reloj de arena: el tiempo partido
    '#####',
    '.###.',
    '..#..',
    '..#..',
    '.###.',
    '#####',
  ] },
};

/** CLASE DE BUQUE → su icono. La clase la da `SHIP_CLASS` (data/ships.js). */
export const ICONO_BUQUE = { t42: 'buque_t42', t21: 'buque_t21', log: 'buque_log', cv: 'buque_cv' };

/** EXCEPCIONES POR NOMBRE, cuando la clase del mundo es una aproximacion y el icono puede ser fiel.
 *  El Atlantic Conveyor era un PORTACONTENEDORES; el mundo lo dibuja con la hoja de desembarco
 *  (`log`) porque no hay otra, pero arriba si se puede decir la verdad. */
export const ICONO_BUQUE_NOMBRE = { 'ATLANTIC CONVEYOR': 'buque_carga' };

// EL RELOJ DEL CAÑON, ATORNILLADO (9/10, pedido del autor: "las balas mas finas y largas, dorado,
// borde dorado [...] borde de cuadrado mas gordo con tuercas alrededor como asegurado"). A diferencia
// del resto de esta tabla, estos dibujos van en PIXELES REALES —un tercio del de diseño—: una bala
// fina con borde no entra en la grilla de diseño (con borde arriba y abajo, el dorado era UN pixel).
// Los pinta `relojCanon` en render/hud.js. Cada letra es un color de la paleta del metal; '.' es vacio.
// DOS METALES (9/10): la METRALLA DE PLATA y la de ORO (data/upgrades.js) usan el mismo dibujo; la
// COMUN es el reloj simple de antes. o borde · h luz · g cuerpo · s sombra · x el hueco del perno.
export const CANON_METAL = {
  pal: {
    oro: { o: '#6b4a10', h: '#ffe08a', g: '#e2aa32', s: '#a87a1c', x: '#2a1c06' },
    plata: { o: '#46505a', h: '#ffffff', g: '#c3ccd4', s: '#86929e', x: '#161b20' },
  },
  // vaina, el engarce (la columna oscura) y la punta ojival — 24x5, o sea 8 de diseño de largo
  bala: [
    '.ooooooooooooooooooo....',
    'ohhhhhhhhhhhhhohhhhhoo..',
    'ogggggggggggggogggggggoo',
    'osssssssssssssosssssoo..',
    '.ooooooooooooooooooo....',
  ],
  // la tuerca, 6x6 (2 de diseño): va centrada sobre el marco, que tambien mide 2; el centro es el perno
  tuerca: [
    '.oooo.',
    'ohhhgo',
    'ohxxgo',
    'ogxxso',
    'ogssso',
    '.oooo.',
  ],
};

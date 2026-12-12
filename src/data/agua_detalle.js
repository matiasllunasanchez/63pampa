// EL DETALLE DEL AGUA (11/12, el autor: "y el agua en general se puede agregar detalles o mejoras?" — de las capturas de
// un juego de surf en pixel art; "con cautela para no subir el rendimiento"). Dos capas finas por ENCIMA del mar de puntos
// y por debajo de las crestas (la cara de la ola las tapa): render/world.js `detalleAgua`.
//
// RAYAS: rayitas horizontales de viento, de medio pixel de alto, sembradas en una grilla FIJA AL MUNDO (no titilan, pasan
// con el mar). La grilla se abre con la distancia para que en pantalla queden igual de ralas: el costo no crece con el
// ancho del mar. Se mueven un poco con el viento (VIENTO m/s en x).
// VETAS: tiras punteadas de espuma que corren hacia la camara (lo que deja la ola al pasar). Pocas, largas, cortadas.
//
// Por clima: calma casi nada, viento mas, tormenta mucho (POR_CLIMA multiplica la probabilidad y el alfa).
export const AGUA_DET = {
  ON: true,
  Z_MIN: 4, Z_MAX: 85,           // m delante de la camara
  RAYA_FILA: 2.2,                // m entre filas de rayas (cerca); lejos se abre con FILA_LEJOS * z
  FILA_LEJOS: 0.035,
  RAYA_CELDA_PX: 9,              // px de pantalla por celda en x (la celda en m sale de la distancia)
  RAYA_P: 0.42,                  // probabilidad de raya por celda
  RAYA_LARGO: [0.9, 2.6],        // m de largo
  RAYA_A: 0.34,
  VIENTO: 0.6,
  VETA_SEP: 16,                  // m entre vetas en x
  VETA_P: 0.55,                  // probabilidad de que una veta exista
  VETA_PASO: 1.1,                // m entre puntos de la veta
  VETA_CORTE: 0.45,              // umbral del ruido que la corta en tramos
  VETA_A: 0.3,
  VETA_Z_MAX: 60,
  POR_CLIMA: { calm: 0.55, breeze: 1, storm: 1.35 },
};

// LA ORILLA DEL PUERTO (11/12, el autor, con capturas del despegue: "y si la costa la hacemos mas real?"): la rompiente
// al pie de la base era una franja lisa de espuma celeste (PORT_FOAM m de ancho). Ahora es agua con espuma VIVA:
// - LAVADO: contra las rocas, la espuma blanca que sube y baja (FRENTE ± FRENTE_VA, con fase por x: no sube toda junta)
// - LINEAS: N lineas de rompiente paralelas a la orilla que vienen hacia la costa (VEL en anchos de franja por s)
// - ENTRE LINEAS: espuma rala y translucida (VELO_A), con huecos (HUECOS) fijos al mundo
// render/world.js, en la franja de orilla del mar del puerto (`orillaViva`).
export const ORILLA = {
  ON: true,
  FRENTE: 0.22, FRENTE_VA: 0.12, FRENTE_VEL: 0.9,
  LINEAS: 3, LINEA_ANCHO: 0.16, VEL: 0.12,
  LINEA_A: 0.85, LAVADO_A: 0.8, VELO_A: 0.16,
  HUECOS: 0.3,
  MOJADO: '#1d2624', MOJADO_A: 0.55, MOJADO_ANCHO: 0.05,
};

// LA PLAYA DEL PUERTO (11/12, el autor: "tiene sentido que la playa sea directo al pasto? no son piedras o arena?"): entre
// el campo de la base y la rompiente, una franja de canto rodado y arena. ANCHO m ± ANCHO_VA (serpentea con x, no recta).
// Arriba seca y con piedras (PIEDRA_P por celda), abajo arena mojada que oscurece hacia el agua. Solo sin acantilado.
// La PISTA termina antes (PISTA_FIN m antes de la orilla mas adentro, donde ya terminaban las luces): no llega al agua.
export const PLAYA_PUERTO = {
  ON: true, ANCHO: 7, ANCHO_VA: 2.5,
  SECA: '#7d7462', ARENA: '#8b8169', MOJADA: '#4d4a40',
  PIEDRA_P: 0.35, PIEDRA_CLARA: '#a39a86', PIEDRA_OSC: '#4b463c',
  PISTA_FIN: 20,
  // EL UMBRAL (11/12, el autor: "dale, pone el umbral en la pista"): la pista ya no termina cortada en el pasto. Antes del
  // fin, las franjas blancas del umbral (UMBRAL_LARGO m, FRANJAS por lado) y la barra transversal; pasando el fin, la zona
  // pavimentada mas oscura (PAD m) con chevrones amarillos cada CHEVRON m. Solo en pistas con `umbral` (data/runways.js)
  UMBRAL_LARGO: 9, UMBRAL_DESDE: 2.5, FRANJAS: 4, BARRA: 0.8, PAD: 7, CHEVRON: 3.5, CHEVRON_W: 0.45,
  BORDE_VA: 2.2, BORDE_FINO: 0.7,   // m: lo irregular del borde contra el pasto (ruido medio y serrucho fino)
};

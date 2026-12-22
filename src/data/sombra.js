// (11/12, segunda vuelta — el autor: "la sombra sentis que es real? no deberia verse la punta? o hacia atras?"): ya no
// es el sprite aplastado (eso es el avion visto DE ATRAS, una raya de alas con un bulto). Es la PLANTA — el avion visto
// desde arriba — puesta en el piso del mundo y proyectada como todo lo demas: la nariz se va hacia el horizonte y se
// afina, la cola queda cerca, las alas atraviesan. PLANTA en fracciones de la envergadura (x al costado, z adelante).
// LA SOMBRA DEL AVION (11/12, el autor: "las sombras de los aviones estan bien? podemos mejorarlas?" — "si, hacela"). Era
// una mancha de cinco barras igual para todos. Ahora es la SILUETA del sprite de ese avion, en negro y aplastada contra el
// piso (APLASTA), con su rolido; difusa con la altura; larga al atardecer; blanda con nublado o de noche; y sobre el agua
// mas clara y quebrada por el oleaje. render/plane.js `drawShadow`. Sin sprite (wingmv, exocet), las barras de siempre.
export const SOMBRA = {
  // (11/12, el autor: "pero son exactamente iguales para todas"): UNA PLANTA POR FAMILIA de ala, y cada avion dice la
  // suya en PLANTA_DE (`lz`: largo relativo — el Hercules es mas corto que ancho). Las del helicoptero llevan el DISCO del
  // rotor, apenas marcado (gira: es una sombra rala)
  PLANTAS: {
    // EL A-4 (11/12, el autor: "la sombra parece de un avion de linea, no de un Skyhawk — donde esta la sonda?"): sacada de
    // las MEDIDAS DEL MODELO que hornea los sprites (tools/blender/modelos.py A4, envergadura 5.1): trompa larga, las tomas
    // en D al costado de la cabina, ala delta corta y ancha de cuerda con puntas cortadas, el estabilizador chico atras y la
    // tobera. `x`: la SONDA de reabastecimiento, de un solo lado (estribor), que pasa la trompa
    a4: { m: [[0, 0.775], [0.02, 0.735], [0.039, 0.667], [0.057, 0.578], [0.075, 0.382], [0.129, 0.278], [0.133, 0.216],
      [0.125, 0.078], [0.294, -0.082], [0.5, -0.206], [0.5, -0.373], [0.294, -0.396], [0.088, -0.412], [0.225, -0.447],
      [0.225, -0.545], [0.059, -0.539], [0.06, -0.592], [0, -0.592]],
      x: [[[0.078, 0.875], [0.102, 0.875], [0.11, 0.42], [0.07, 0.42]]] },
    // ala en FLECHA con cola: A-4, Super Etendard
    flecha: [[0, 0.78], [0.06, 0.6], [0.08, 0.2], [0.5, -0.2], [0.5, -0.3], [0.09, -0.24], [0.07, -0.5], [0.22, -0.64],
      [0.22, -0.7], [0.05, -0.66], [0, -0.72]],
    // EL EXOCET (22/12): el que volas tiraba la sombra del Super Etendard. Un cuerpo largo y fino que se va hacia adelante desde la tobera (q 0)
    misil: [[0, 1], [0.09, 0.94], [0.12, 0.8], [0.12, 0.5], [0.5, 0.34], [0.5, 0.29], [0.12, 0.29], [0.12, 0.11], [0.36, 0.05], [0.36, 0.02], [0.12, 0], [0, 0]],
    // DELTA sin cola horizontal, nariz larga: Mirage, Dagger
    delta: [[0, 0.95], [0.05, 0.72], [0.07, 0.3], [0.5, -0.55], [0.5, -0.6], [0.08, -0.6], [0.06, -0.8], [0, -0.82]],
    // ala RECTA con cola: entrenadores, Pucara, aviones de enlace, transportes
    recta: [[0, 0.55], [0.06, 0.45], [0.07, 0.12], [0.5, 0.08], [0.5, -0.08], [0.07, -0.06], [0.05, -0.4], [0.18, -0.42],
      [0.18, -0.5], [0.04, -0.5], [0, -0.55]],
    // ala recta con DOS MOTORES en las alas (gondolas que asoman adelante): Pucara, Hercules, Neptune, Guarani…
    bimotor: [[0, 0.5], [0.05, 0.42], [0.06, 0.12], [0.16, 0.12], [0.17, 0.3], [0.21, 0.3], [0.22, 0.1], [0.5, 0.06], [0.5, -0.08],
      [0.22, -0.07], [0.21, -0.2], [0.17, -0.2], [0.16, -0.06], [0.06, -0.06], [0.05, -0.42], [0.2, -0.44], [0.2, -0.52], [0.04, -0.52], [0, -0.56]],
    // HELICOPTERO: el fuselaje y el botalon de cola (el disco va aparte)
    heli: [[0, 0.32], [0.08, 0.24], [0.09, -0.08], [0.03, -0.14], [0.025, -0.56], [0.1, -0.58], [0.1, -0.62], [0, -0.62]],
  },
  PLANTA_DE: {
    exocet: { p: 'misil', lz: 5 },
    sky: 'a4', a4c: 'a4', a4q: 'a4', supere: 'flecha', mirage: 'delta', dagger: 'delta',
    pampa: 'recta', mb339: 'recta', t34c: 'recta', learjet: 'recta', citation: 'recta', commander: 'recta', aerostar: 'bimotor',
    pucara: 'bimotor', guarani: 'bimotor', merlin: 'bimotor', mu2: 'bimotor', skyvan: 'bimotor', neptune: 'bimotor',
    herc: { p: 'bimotor', lz: 0.8 },
    a109: 'heli', bell212: 'heli', uh1h: 'heli', puma_ej: 'heli', puma_pna: 'heli', chinook_ej: 'heli', chinook_faa: 'heli',
  },
  DISCO_A: 0.3,          // alfa del disco del rotor (relativo a la sombra)
  // EL LARGO, comprimido (11/12): el sprite es un dibujo plano a una sola profundidad y no muestra su propio largo; la
  // planta a escala real llegaba casi a la camara y la sombra parecia el doble del avion
  LARGO_Z: 0.8,   // (0.55 la achataba tanto que el A-4 parecia un avion de linea: alas largas y cuerpo corto)
  ENVERGADURA: 0.5,      // la envergadura, en anchos del cuadro del sprite (12/12: 0.85 daba una sombra 1,7 veces el avion — medido en la captura del autor en pista: ala 175 px, sombra 295)
  ROLIDO: 1,             // cuanto se angosta con el rolido (cos del giro)
  ALFA: 0.2, ALFA_MIN: 0.05,   // (11/12, tercera: "me sigue dando la impresion de que es muchisimo" — 0.34)
    // (11/12, el autor: "difuminalos un poco y bajales opacidad": era 0.5 / 0.08)
  BORRA_BASE: 1.3,       // px de penumbra que tiene siempre, aun al ras (el borde nunca corta a cuchillo)
  ALFA_M: 0.009,   // alfa al ras, piso, y cuanto se apaga por metro
  ABRE_M: 0.012, ABRE_MAX: 0.6,               // cuanto se agranda por metro (y tope)
  BORRA_M: 0.05, BORRA_MAX: 2.5,              // px de penumbra por metro (y tope): las copias corridas alrededor
  // POR CIELO: largo (estira hacia la camara: el sol esta adelante, bajo) y alfa
  // POR CIELO: largo (estira hacia la camara: el sol esta adelante, bajo) y alfa. (11/12, el autor sobre el atardecer en
  // la pista: "no es DEMASIADO?" — era 1,7 de largo y corrida 1,4 m por metro de altura: la sombra media dos aviones)
  // POR CIELO: solo el alfa (el LARGO y el lado ya no son un numero por cielo: salen del SOL en pantalla, ver SOL)
  CIELO: { dusk: { alfa: 0.9 }, dawn: { alfa: 0.9 }, cloudy: { alfa: 0.55 }, storm: { alfa: 0.4 }, night: { alfa: 0.35 }, moon: { alfa: 0.45 } },
  // EL SOL (11/12, el autor: "no varia segun la posicion del sol"): la sombra cae del lado OPUESTO al sol, corrida
  // altura / tan(elevacion) — con el sol a la derecha va a la izquierda, con el sol bajo adelante viene hacia la camara.
  // La elevacion sale de cuanto esta el sol sobre el horizonte en pantalla; TAN_MIN topea el corrimiento (sol rasante:
  // a lo sumo 1/TAN_MIN alturas) y TAPADO: con el sol tapado por nubes la sombra se queda abajo y se apaga
  SOL: { TAN_MIN: 1.6, TAPADO_ALFA: 0.5, ACERCA_MAX: 0.12 },   // (0.6 la mandaba detras de la camara: se perdia la referencia de altura)
  AGUA: { alfa: 1.7, franjas: 4, ola: 0.7, vel: 3 },   // sobre el agua: alfa, franjas que se corren, px y velocidad
  TIERRA: { alfa: 1 },
};

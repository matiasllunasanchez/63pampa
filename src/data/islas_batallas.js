// LAS BATALLAS EN TIERRA DE LAS ISLAS (25/12, el autor: "poner algunas zonas de batalla… entre argentinos y britanicos, resaltando la
// cantidad ademas de inexperiencia… con banderitas"; y despues: "mete mas variedad de soldados armas vehiculos destructibles estructuras
// qe los soldados se muevan por separado, qe mueran algunos"). Las mueve systems/islas/batalla.js y las dibuja systems/islas/batalla3d.js.
// Lo que paso y las fuentes: docs/historia/BATALLAS_TIERRA.md.
//
// NO CAMBIAN EL JUEGO: su gente no te tira, no da ni saca puntos y nada de esto se choca. Los tiros que se cruzan son entre ellos.
//
//   lon, lat     de donde se mide · `corre` metros [este, sur] desde ahi hasta el medio del campo
//   rumbo        hacia donde atacan los britanicos (grados, 0 = norte)
//   salida       a cuantos metros del medio arrancan ellos (atras) · lineas: donde esperan los nuestros, y adonde se repliegan
//   pozos        [cuantos en la primera linea, cuantos en la segunda] · ancho: el frente, en metros
//   arg          los nuestros, contando los dos del mortero y los dos del cañon · caidos: [de ellos, nuestros] que caen SOLOS, sin vos
//   cosas        [que, s, l, giro]: s metros hacia donde atacan, l a lo ancho (derecha), giro en grados desde el rumbo
export const BATALLAS = [
  // PUERTO SAN CARLOS, 21 de mayo: los 42 del teniente primero Esteban contra dos compañias (cuantos eran, la fuente no lo dice: 100 es del
  // juego). Se replegaron sin bajas y ellos tuvieron alrededor de una decena. Va en las lomas al noreste del pueblo, que el 24 ya es de ellos,
  // y a mas de 500 m del Rapier del este (islas_teatro.js). LOS DOS GAZELLE derribados son de verdad; los Scimitar estuvieron en la guerra
  // pero en este combate no consta, y el 105 y el mortero de 81 eran de la otra seccion del mismo equipo (altura 234).
  { n: 'PUERTO SAN CARLOS', lon: -59.030, lat: -51.505, corre: [640, -330], rumbo: 8, ancho: 300, salida: -200, lineas: [130, 270], pozos: [10, 6],
    arg: 42, grupos: 12, porGrupo: 8, caidos: [10, 0],
    cosas: [['scimitar', -165, 96, 0], ['scimitar', -180, -104, 0], ['landrover', -238, 40, 25], ['landrover', -250, -62, -40], ['carpa', -272, 96, 10], ['cajones_gb', -226, 12, 30],
      ['gazelle', -22, 138, 70], ['gazelle', 62, -172, 200], ['galpon', 26, 205, 96], ['corral', 6, -48, 0], ['turba', 48, 66, 20], ['turba', -70, -128, 80], ['turba', -58, 34, 130],
      ['nido', 118, 58, 0], ['nido', 122, -84, 0], ['nido', 262, 6, 0], ['cajones', 150, 20, 10], ['cajones', 292, -40, 60], ['carpa', 318, 52, 95], ['carpa', 326, -18, 80]] },
];
// LAS COSAS: malla entera y rota (assets/mallas), escala, radio y alto en metros, cuantas balas tuyas aguanta (una bomba cerca la rompe
// siempre), como revienta (estallido3d.js) y de quien es. Sin `rota` no se rompe. Los `bt_*` salen de tools/blender/modelos_batalla.py
export const COSAS = {
  scimitar: { malla: 'bt_scimitar', rota: 'bt_scimitar_rota', k: 2, r: 5, h: 5, vida: 14, rompe: 'fierro', bando: 'gb' },
  landrover: { malla: 'bt_landrover', rota: 'bt_landrover_rota', k: 2, r: 4, h: 4.5, vida: 5, rompe: 'nafta', bando: 'gb' },
  galpon: { malla: 'bt_galpon', rota: 'bt_galpon_rota', k: 2.4, r: 9, h: 9, vida: 16, rompe: 'casa' },
  carpa: { malla: 'carpa_fina', rota: 'carpa_rota', k: 4.2, r: 7, h: 6, vida: 5, rompe: 'casa' },
  cajones: { malla: 'bt_cajones', rota: null, k: 2.4, r: 3, h: 3, vida: 3, rompe: 'fierro', bando: 'arg', desaparece: true },
  cajones_gb: { malla: 'bt_cajones', rota: null, k: 2.4, r: 3, h: 3, vida: 3, rompe: 'fierro', bando: 'gb', desaparece: true },
  gazelle: { malla: 'bt_gazelle_rota', k: 4.2, humo: 0.45 },
  corral: { malla: 'bt_corral', k: 3.2 }, turba: { malla: 'bt_turba', k: 2.4 }, nido: { malla: 'bt_nido', k: 2.3 },
};
export const BANDERA_POZOS = 4;   // una bandera nuestra cada tantos pozos, contando desde el del medio (25/12: habia una en cada uno)
// COMO PELEA CADA UNO DE LOS NUESTROS (docs/historia/PREGUNTAS_HISTORICAS.md, "LA COLIMBA DE MATEO": no todos con la misma instruccion).
//   firme   apunta y tira poco · alto   rafagas largas que se van altas · guarda   casi siempre abajo, asoma cada tanto
export const TEMPLE = { firme: 0.42, alto: 0.33, guarda: 0.25 };
export const PELEA = {
  VIVE: 7000,         // m: mas lejos que esto la batalla espera quieta
  CERCA: 1500,        // m: hasta aca los piques levantan tierra
  PASADA: { R: 330, ALTO: 130, T: [7, 10] },   // tu pasada: a que distancia y altura los clava, y cuantos segundos
  BALA: 90, BOMBA: 260, BOMBA_MATA: 25,        // m: el susto de tu rafaga y de tu bomba, y lo que mata la bomba
  CORRE: [3.7, 5.9], TRAMO: [9, 27], PARA: [1.4, 5.5], TURNO: 6.5, FRENA: 75,   // m/s de cada uno; m de cada corrida; s que para; s que avanza medio frente; m a los que se plantan
  AGUANTA: 16,                                 // s que los nuestros los aguantan cerca antes de replegarse
  BALA_V: 270, TIROS: 150,                     // m/s de la trazadora y cuantas hay a la vez como mucho
  MORTERO: { arg: [6, 10], gb: [3, 5.5], T: 3.4, R: 13 },   // s entre tiros, s que vuela la granada, m a los que alcanza
  HERIDO: 0.5, CAMILLA: 5,                     // cuantos de los que caen son heridos; s que tardan en ir a buscarlo
};

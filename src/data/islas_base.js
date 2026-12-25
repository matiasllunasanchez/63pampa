// LA BASE VIVA (25/12, el autor: "el arranque de EN LAS ISLAS es horrible, arrancas ya volando… despegar normal, ambientar espacio con cosas
// y soldados haciendo cosas"): lo que hay alrededor de la cabecera de la BAM Malvinas. Lo mueve systems/islas/base.js, lo dibuja base3d.js.
// SOLO SE VE: nadie de aca te tira, da puntos ni se choca. Los modelos bv_*, de tools/blender/modelos_base_viva.py.
//
// Todo en metros DESDE EL AVION EN LA CABECERA: s hacia adelante, l a la derecha (la pista llega a ±22). `giro`: grados desde el rumbo.
export const CABECERA = 70;        // m desde la punta de la pista hasta donde espera el avion
export const DESPEGA_ALTO = 12;    // m: hasta pasar esta altura, tocar la pista es apoyar las ruedas (ni choque ni aterrizaje)
export const SE_FUE = 1800;        // m de la base: recien ahi los nuestros de tierra vuelven a cubrirse si pasas bajo
export const ESCALA = 1.22;        // la gente, apenas exagerada (la de las otras bases va a 2,2: al lado de tu avion serian gigantes)
export const COSAS = [
  // [malla, s, l, giro, escala, radio]
  ['bv_bombas', 9, 12.5, 200, 1.1, 0], ['bv_cisterna', 24, 17, 12, 1.1, 0], ['bv_tambores', 16, -15, 70, 1.1, 0], ['bv_jeep', 27, -17, 160, 1.1, 0], ['bt_cajones', 20, -17.5, 30, 1.4, 0],
  ['bv_tambores', 44, 20, 0, 1.1, 0], ['bt_cajones', 50, 17, 20, 1.4, 0], ['bt_cajones', 53, 20, 80, 1.4, 0], ['bv_camion', 66, 19, 180, 1.1, 0], ['bv_pozo', 84, -15, 40, 1, 0],
  ['bv_aa20', 46, -29, -20, 1.15, 5], ['bv_aa20', 190, 32, 25, 1.15, 5], ['bv_terminal', 112, -52, 90, 1.35, 14], ['bv_jeep', 96, -36, 60, 1.1, 5], ['bv_camion', 134, -38, 5, 1.1, 7],
  ['carpa_fina', 84, 38, 80, 2, 6], ['carpa_fina', 100, 41, 95, 2, 6], ['carpa_fina', 116, 38, 88, 2, 6], ['bt_nido', 34, -25, 0, 1.4, 0], ['bt_nido', 140, 26, 0, 1.4, 0], ['uh1h', 172, -44, 40, 0, 10],
];
export const HELI = 12.7;          // m de largo del UH-1H (su malla va por medida, no por escala)
export const GENTE = [
  // [que hace, s, l, giro, ...]: `mira` parados · `saluda` levantan el brazo cuando pasas · `pala` tapan el pozo · `mec` trabajan agachados
  ['senal', 13, -6.5, 170], ['calza', 1, -3, 0, 14, -12.5], ['calza', 1, 3, 0, 11, 10.5],
  ['mec', 8, 10.4, 90], ['mec', 6.5, 14, 0], ['mec', 30, 14.6, 90], ['mec', 25, -14.6, -90], ['mira', 17, 13, -120], ['jefe', 20, -12.5, 150],
  ['pala', 81.5, -15, 0], ['pala', 85, -18.4, 80], ['pala', 87.6, -14, 180], ['jefe', 79, -20, 20],
  ['jefe', 45, 14, 200], ['radio', 40, -22, 150], ['mira', 48, -24, 100], ['mira', 32, -22, 95], ['mira', 137, 24, -90],
  ['saluda', 33, -14, 95], ['saluda', 35.5, -15.2, 90], ['saluda', 38, -13.8, 85], ['saluda', 41, -15, 92], ['saluda', 58, 14, -90], ['saluda', 61, 15.2, -80], ['saluda', 96, 14, -90], ['saluda', 98.5, 15.4, -95],
  ['saluda', 101, 14.2, -88], ['saluda', 104, 16, -90], ['saluda', 107, 14.6, -92], ['saluda', 118, -14, 90], ['saluda', 121, -15.5, 80], ['saluda', 124, -14.4, 90], ['saluda', 156, 14, -90], ['saluda', 159, 15, -90], ['saluda', 190, -15, 90], ['saluda', 193, -14, 88],
  ['mira', 90, 31, -90], ['mira', 108, 33, -70], ['mira', 108, -37, 90], ['mira', 118, -36, 70],
];
// LOS QUE VAN Y VIENEN: del camion a la pila con un cajon, y de vuelta sin el · LA FILA que trota al costado con el que la manda
export const ACARREAN = [{ de: [62, 18], a: [53, 16.5], n: 4, v: 1.5 }, { de: [130, -36], a: [118, -42], n: 3, v: 1.6 }, { de: [23, -15], a: [17.5, -13], n: 2, v: 1.3 }];
export const FILAS = [{ de: [230, 20.5], a: [34, 23.5], n: 9, v: 3.1, paso: 2.3 }, { de: [60, 30], a: [330, 31], n: 6, v: 2.9, paso: 2.4 }];
// LOS QUE ANDAN por el camino de tierra del costado, ida y vuelta: [malla, l, desde s, hasta s, m/s, escala]
export const RUEDAN = [['bv_jeep', -30, 20, 520, 11, 1.1], ['bv_camion', -33, 480, -30, 8, 1.1]];
// LA BANDERA de la base: una sola, al frente del edificio (25/12: habia otra suelta al lado del cañon). [s, l, estado (islas_teatro.js), escala]
export const BANDERAS = [[124, -44, 'lavada', 0.72]];

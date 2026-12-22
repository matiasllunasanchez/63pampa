// LOS COPOS NEGROS del fuego del buque (systems/copos.js, render/copos.js). Unidades de mundo y segundos. Solo se ven.
export const COPOS = {
  MAX: 36,                                // cuantos a la vez, como mucho
  CADA_LEJOS: 0.7, CADA_CERCA: 0.14,      // cada cuanto sale un grupo: cuando la pieza recien llega, y encima del buque
  ADELANTE: [90, 300],                    // a que distancia adelante tuyo revienta el grupo
  LADO: [9, 30], LIBRE: 6,                // cuanto al costado de tu linea, y lo que siempre queda libre alrededor de ella
  LEJOS_DEL_CASCO: 90,                    // LAS ISLAS: a menos de esto del centro del buque no revienta ninguno
  PISO: 4,                                // no revientan mas abajo que esto
  VIDA: [2.4, 3.8], R: [1.1, 2.4],        // cuanto cuelgan y su radio al nacer (crece al doble)
  R_MAX: 17,                              // px de pantalla: tope, pegados a la camara no son una pared
  ALFA: 0.9, CUIDA: 15,                  // que tan opacos; y a cuantos px de un misil, una marca o la mira se transparentan
};

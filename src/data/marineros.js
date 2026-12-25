// LOS MARINEROS EN CUBIERTA (24/12/2026, el autor: "soldados y marinos en el barco corriendo y que tambien mueran y/o que disparen desde el buque al avion", "y arreglan").
// En METROS del buque, como data/piezas_buque.js. Los tiros de fusil y ametralladora desde la cubierta estan contados en San Carlos (la Ardent, entre otras).
/** Por malla, los tramos de cubierta A CIELO ABIERTO del costado que se ve, medidos de la malla: [desde x, hasta x, alto, desde y hasta cuanto adentro del borde].
 *  (en las fragatas la casilla del medio llega al borde: ahi se anda por el techo, no contra la pared) */
export const CUBIERTA = {
  t42: [[-33, -28, 7.3, 0.9, 5], [-27, -20, 10, 0.9, 4.4], [-11, -4, 10.1, 0.6, 1.2], [32, 37, 10.1, 0.6, 1.8], [38, 58, 6.1, 1.2, 6]],
  county: [[-27, -20, 10, 0.9, 3.4], [-11, -4, 10.1, 0.6, 1.2], [-2, 24, 10.1, 3, 4.4], [32, 37, 10.1, 0.6, 1.8], [38, 58, 6.1, 1.2, 4.2]],
  t21: [[-3, 14, 9.5, 1.5, 2.1], [31, 54, 5.7, 1.5, 5.8]], t22: [[9, 15, 10.2, 1.8, 5], [38, 61, 6.4, 1.2, 6]],
  t12: [[-25, -11, 9.2, 0.4, 1.2], [13, 24, 9.2, 0.4, 1.8], [29, 52, 5.6, 1.5, 5.4]], lsl: [[-42, 23, 10.8, 0.7, 2], [51, 58, 10.8, 0.7, 6]],
  conveyor: [[-82, -69, 16, 3.4, 9], [-47, -42, 16, 3.4, 6], [-37, -32, 16, 3.4, 6], [-20, -15, 16, 0.6, 6], [-10, -5, 16, 3.4, 6], [0, 5, 16, 3.4, 6], [27, 32, 16, 3.4, 6], [86, 98, 16, 0.8, 8]],
  cv: [[-63, 98, 14.7, 0.6, 3]], hermes: [[-70, 106, 14.8, 0.9, 2.4]],
};
export const MARINEROS = {
  N: 14, N_GRANDE: 20,          // cuantos (los de mas de 200 m, mas)
  TIRAN: 0.4, ARREGLAN: 0.35,   // que parte tira y que parte es de la cuadrilla de averias; el resto corre a su puesto
  LEJOS: [12, 18], TALLER: 1.6,  // a cuantos metros del fuego se planta la manguera, y a cuantos de una pieza rota el que suelda
  ALTO: 2.5,                    // lo que miden dibujados, en m (de verdad 1,8: un poco mas para que se lean, como los soldados de tierra)
  CORRE: 5, HUYE: 7,            // m/s, y despues del impacto
  MIRA_Z: 420, TIRO_Z: [34, 380],   // desde que distancia se mueven, y entre cuales tiran
  RAFAGA: 5, CADA: 0.085, PAUSA: [0.7, 1.9], VUELA: 300,   // tiros por rafaga, s entre tiros, descanso, y a que velocidad viaja (u/s)
  // POCOS TIROS Y POCO DAÑO (24/12, el autor): apuntan a donde estas al tirar, con ese error (u); si al llegar seguis ahi, la rafaga roza y saca DAÑO.
  // Moverse alcanza para que erren, y nunca derriban (systems/damage.js golpeLeve)
  ERRA: [0.5, 6], PEGA: 1.7, DAÑO: 3,
  MATA: { bomba: 15, exocet: 24, avion: 11, seca: 2.4, bala: 1.3 },   // m
};

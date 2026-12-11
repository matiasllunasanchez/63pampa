// LA CARA DE LA OLA (11/12, el autor, con capturas y videos de un juego de surf en pixel art: "necesito que revises las
// olas y las mejores, quiero que se vean asi"). Lo que se tomo, como TECNICA (no el dibujo): la cara en franjas de un
// teal hondo abajo a uno claro y translucido arriba, que toma la luz del cielo; rayitas horizontales de viento que se
// aprietan hacia el labio; lineas de espuma verticales punteadas que bajan por la cara; el labio con un filo de luz; el
// rocio que se vuela hacia arriba y se apaga; destellos de cuatro puntas; y la espuma rota llena de huecos, no un bloque.
// El dibujo: render/ola_cara.js (lo llama world.js `crestas`, una columna por vez).
export const OLA_CARA = {
  // LAS FRANJAS de la cara, del labio al pie: fraccion del alto donde termina cada una y su tono en la rampa del agua del
  // tema (0 = base0, el mar hondo; 1/3 = base2, el mar de siempre; 2/3 = deep; 1 = mid). La cara parte del tono del MAR
  // y se aclara recien arriba — con deep/mid solos la ola salia mucho mas clara que el agua de alrededor, como hielo.
  // `cielo` = cuanto de la luz del cielo toma esa franja: el labio translucido.
  // (11/12, el autor: "el color de las olas cambia en profundidad: en el centro son mas oscuras que abajo y arriba, imagino
  // por la cantidad de agua"): arriba el labio fino y translucido, en el medio la masa de agua (lo mas oscuro) y abajo,
  // donde la cara se junta con el mar, se aclara de nuevo
  FRANJAS: [
    { hasta: 0.08, tono: 0.95, cielo: 0.30 },
    { hasta: 0.20, tono: 0.62, cielo: 0.12 },
    { hasta: 0.38, tono: 0.28, cielo: 0.03 },
    { hasta: 0.62, tono: 0.06, cielo: 0 },
    { hasta: 0.82, tono: 0.20, cielo: 0 },
    { hasta: 1.00, tono: 0.40, cielo: 0 },
  ],
  // LAS RAYITAS de viento: cuantas filas por cara (con tope) y que tan seguido sale una rayita en cada fila
  RAYAS_PX: 3.2, RAYAS_MAX: 7, RAYA_P: 0.30, RAYA_A: 0.42, RAYA_LARGO: 3,   // (LARGO: columnas que comparte una rayita)
  // LAS LINEAS DE ESPUMA que bajan por la cara (punteadas, se mueven hacia abajo despacio)
  LINEA_P: 0.10, LINEA_HASTA: 0.75, LINEA_PASO: 2, LINEA_A: 0.55, LINEA_VEL: 6,
  // EL FILO DE LUZ bajo la espuma del labio (el sol atravesando el agua fina)
  FILO_A: 0.55,
  // EL ROCIO que se vuela del labio: cuantas columnas lo tiran, cuanto sube (px por px de alto de ola, con tope) y su ciclo
  ROCIO_P: 0.55, ROCIO_ALTO: 0.7, ROCIO_TOPE: 12, ROCIO_T: 0.9, ROCIO_A: 0.8, ROCIO_N: 4,   // (N: puntos por columna)
  // LOS DESTELLOS de cuatro puntas, sueltos en la mitad de arriba (por columna y por cuarto de segundo)
  DESTELLO_P: 0.012, DESTELLO_A: 0.9,
  // LA ESPUMA ROTA (la rompiente al reventar): cuanto se agujerea hacia abajo
  ROTA_HUECOS: 0.28, ROTA_ABAJO: 0.55,
  // EL MAR DE PUNTOS (world.js drawSeaDots): de que fraccion de la altura de la ola para arriba el punto es CRESTA (espuma
  // clara). Era 0,6 y una ola alta quedaba entera color cresta, como hielo; ahora solo el labio
  LABIO: 0.9,
};

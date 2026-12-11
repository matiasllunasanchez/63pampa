// EL ATARDECER (10/12, el autor, con una captura: "me gustaria que el atardecer tenga este estilo ... que tenga medio
// sepia"; 11/12, con otra captura: "quiero un atardecer asi" — cielo naranja encendido, mar oscuro y frio). Los numeros
// del virado; el dibujo: render/atardecer.js. Todo va partido en el HORIZONTE del mundo: arriba el cielo, abajo el mar.
export const ATARDECER = {
  // EL CIELO: naranja encendido (overlay: satura y calienta sin aplastar las nubes ni el sol)
  CIELO: '#ff6a10', CIELO_A: 0.55,
  // EL MAR (y la tierra, lo que esta bajo el horizonte): se le va el color y se oscurece hacia un gris frio
  MAR_GRIS_A: 0.65,                 // cuanto color pierde (0 = nada, 1 = gris del todo)
  MAR_OSCURO: '#3c414c', MAR_OSCURO_A: 0.55,   // multiply: el carbon azulado de la captura
  // EL RESPLANDOR del horizonte: la franja donde el sol pega en el agua (screen, en px del mundo)
  BRILLO: '#ff8a2a', BRILLO_A: 0.35, BRILLO_ALTO: 14,
};

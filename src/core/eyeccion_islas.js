// LA CAMARA SE QUEDA CON EL QUE SALTO (20/12, el autor via DEMO: "Eyección en ISLAS no se ve al piloto"). En LAS ISLAS el avion
// vacio sigue volando hasta que choca, y la camara se iba con el: el paracaidas quedaba atras del ojo a los 0,26 s, antes de
// abrirse. Ahora la camara frena con el piloto y el avion se aleja adelante, cayendo (y revienta alla, donde toca). Pasado un
// rato, si todavia vuela, la camara lo alcanza. Solo cuentas: lo aplica game.js (`verEyeccion`) y entra al dibujo por
// `cam.atras`, los metros que la camara quedo detras de su lugar (core/fx.js proj, systems/islas/camara.js framePasillo).
export const EYEC_VISTA = {
  ATRAS: 48,      // m que se aleja el avion (a esa distancia todavia se lee como avion)
  FRENA: 1.3,     // s en alejarse
  MIRA: 3.2,      // s hasta que la camara vuelve con el avion
  VUELVE: 1.2,    // s en alcanzarlo
  MINIMO: 3.1,    // s que se lo ve aunque el avion ya haya chocado: el fundido de la muerte espera
  Z: 19, LADO: 2.6, ALTO: 2.2,   // donde cuelga en el cuadro: m delante de la camara, al costado del avion, y la camara arriba suyo
};
const suave = u => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };

/** `desde`: a que costado de la camara estaba el avion al saltar (en un viraje no va en el medio). */
export const nuevaVista = (desde = 0) => ({ t: 0, atras: 0, u: 0, z: EYEC_VISTA.Z, desde, lado: desde, fin: false });

/** Un cuadro. `spd`: la marcha del avion (la camara frena, nunca va para atras). `vuela`: el avion todavia no choco. */
export function pasoVista(v, dt, spd, vuela) {
  const E = EYEC_VISTA;
  // (chocado el avion, la camara se queda: no hay a quien alcanzar)
  if (!vuela && v.t >= E.MIRA - 0.05 && !v.u) return v;
  v.t += dt;
  v.u = suave((v.t - E.MIRA) / E.VUELVE);
  if (v.u > 0) { v.tope = v.tope ?? v.atras; v.atras = v.tope * (1 - v.u); }
  else v.atras = Math.min(E.ATRAS * suave(v.t / E.FRENA), v.atras + Math.max(0, spd) * 0.9 * dt);
  v.z = E.Z - 60 * v.u;                       // al volver, la camara lo pasa y queda atras
  v.lado = v.desde + (E.LADO - v.desde) * suave(v.t / 0.7);
  v.fin = v.t >= E.MIRA + E.VUELVE;
  return v;
}
/** Lo que tiene que esperar el fundido de la muerte para que se lo haya visto MINIMO s. */
export const faltaVer = v => (v ? Math.max(0, EYEC_VISTA.MINIMO - v.t) : 0);

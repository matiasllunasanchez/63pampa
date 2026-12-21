// LO QUE JUAN NO CUENTA (18/12, el autor via DEMO): Juan dice todas las notas historicas, y SOLO historia real. En estas
// estampitas el texto es del juego, o dice como es la maquina y no que hizo en la guerra: van sin su cara (render/menus.js).
// Los textos no cambian. Si a una se le escribe historia, se la saca de aca.
export const SIN_JUAN = new Set([
  // cartas: "Invento del juego", "Licencia del juego" y las que dicen que la carta o la maniobra es del juego
  'canon', 'escudo1', 'escudo2', 'destrabar', 'momentum1', 'momentum2', 'momentum3', 'metralla3', 'potencia2', 'potencia3',
  // piruetas (EN EL AIRE): explican tecnica de vuelo, no 1982 (18/12, decidido por DEMO, a confirmar por el autor). popup y salto SI las cuenta: citan el 4 y el 9 de mayo
  'mask', 'splits', 'breakt', 'loyo', 'sturn', 'hiyo', 'jink', 'spin', 'climb', 'climbmax', 'barrel',
  // aviones: la ficha es una descripcion
  'avion:citation', 'avion:merlin', 'avion:mu2', 'avion:aerostar', 'avion:commander', 'avion:guarani', 'avion:chinook_faa',
  'avion:chinook_ej', 'avion:bell212', 'avion:puma_ej', 'avion:puma_pna', 'avion:skyvan',
]);
// (21/12, el autor: "mismas fuentes todo" / "aplica a todo el album de estampitas por favor"): las estampitas de TODOS los tipos
// (tambien misiones y fauna) llevan la segunda seccion en el lapiz de Juan y con su cara... salvo las de SIN_JUAN (el autor, 21/12:
// "no inventos no cosas reales": Juan solo cuenta lo real).
/** ¿La historia de esta estampita la cuenta Juan? */
export const cuentaJuan = e => !!e && !SIN_JUAN.has(e.id);

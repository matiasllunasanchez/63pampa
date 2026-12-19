// EL DESCENSO CON LA MANO QUE APUNTA (19/12, el autor via DEMO: "Sí, arreglalas"). En el teclado ↓ —y en el joystick sin REGULADOR
// el stick derecho abajo— es LA MIRA DE LA BOMBA, no una mirada: el DESCENSO y DEBAJO DEL RADAR nunca se armaban. El combo es
// el mismo (mirar abajo y dos toques de ABAJO), pero con la mira puesta picar es corregir la bomba, asi que aca los toques
// valen recien al SOLTARLA, tienen que ser seguidos, y si en esa mira salio algo, nada queda armado.
// Puro: no conoce el avion ni las teclas. El ASCENSO y la mirada con REGULADOR en el joystick siguen en game.js.
const SOSTEN = 0.6;     // s de mira sostenida que arman (el MIRA_HOLD del ascensor)
const VENTANA = 1.2;    // s para dar los dos toques despues de soltarla (el MIRA_VENT)
const SEGUIDOS = 0.35;  // s maximo entre un toque y el otro: dos correcciones sueltas de altura no son el combo

export function crearMiraBaja() {
  let sosten = 0, tiro = false, vent = 0, toque = 0;   // `toque`: cuanto hace que fue el primero (0 = ninguno)
  return {
    /** Un cuadro. `mira` la mira puesta · `tira` solto algo · `baja` / `sube` un toque NUEVO de la izquierda. Devuelve true si sale. */
    step(dt, { mira, tira, baja, sube }) {
      if (mira) {
        sosten += dt; tiro = tiro || !!tira; vent = 0; toque = 0;
        return false;
      }
      if (sosten) { vent = sosten >= SOSTEN && !tiro ? VENTANA : 0; sosten = 0; tiro = false; }
      if (!vent) return false;
      vent = Math.max(0, vent - dt);
      if (toque) { toque += dt; if (toque > SEGUIDOS) toque = 0; }
      if (sube) { vent = 0; toque = 0; return false; }
      if (!baja) return false;
      if (!toque) { toque = 1e-6; return false; }
      vent = 0; toque = 0;
      return true;
    },
    limpia() { sosten = 0; tiro = false; vent = 0; toque = 0; },
  };
}

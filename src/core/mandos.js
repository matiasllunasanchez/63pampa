// PIEZAS DE LOS MANDOS (24/12, docs/sistemas/CONTROLES_ANALISIS.md): lo que hay que poder probar en Node sin mando ni teclado.
// No escuchan nada: core/input.js les dice que esta apretado y cuando, y ellas dicen que significa.

/** Con el REGULADOR, cuanto dura un TOQUE de potencia (s): menos es «a la zona que sigue», mas es «mantener». */
export const TOQUE_GAS_S = 0.22;
const ZONA = 0.25;

/** LA POTENCIA EN LA CRUCETA (▲ ▼). El pulgar que la aprieta es el que vuela: tiene que poder volver al stick enseguida. Mantener la mueve de corrido, como siempre (queda donde se suelta, 74 o 76);
 *  un toque corto la lleva al borde de la zona que sigue (25, 50, 75, 100). Arranca a moverse en el acto: no espera a saber cual es.
 *  `lee(sube, baja, gas, t)` → { sube, baja, salto }: `salto` es la fraccion de palanca que falta (0 salvo al soltar un toque). */
export function crearToqueGas() {
  let dir = 0, t0 = 0, meta = 0;
  return {
    lee(sube, baja, gas, t) {
      const d = (sube ? 1 : 0) - (baja ? 1 : 0); let salto = 0;
      if (d !== dir) {
        // (solo al soltar: pasar de ▲ a ▼ sin soltar corrige, no salta)
        if (dir && !d && t - t0 < TOQUE_GAS_S) { const falta = meta - gas; if (falta * dir > 0) salto = falta; }
        // el borde que sigue, contado desde donde estaba al apretar (parado casi en un borde, el de mas alla)
        if (d) { t0 = t; meta = Math.max(0, Math.min(1, d > 0 ? (Math.floor(gas / ZONA + 0.08) + 1) * ZONA : (Math.ceil(gas / ZONA - 0.08) - 1) * ZONA)); }
        dir = d;
      }
      return { sube: d > 0, baja: d < 0, salto };
    },
    limpia() { dir = 0; },
  };
}

/** Los dos hombros juntos son la EYECCION, pero uno se mantiene (la poscombustion) y el otro se toca (la concentracion): solo cuentan
 *  como pareja si se apretaron A LA VEZ (JUNTOS_S) o si los dos quedan apretados un rato (SOSTENIDO_S). */
export const PAREJA = { JUNTOS_S: 0.25, SOSTENIDO_S: 0.6 };
export function crearPareja() {
  let ta = null, tb = null;
  return (a, b, t) => {
    ta = a ? ta ?? t : null; tb = b ? tb ?? t : null;
    if (ta === null || tb === null) return false;
    return Math.abs(ta - tb) <= PAREJA.JUNTOS_S || t - Math.max(ta, tb) >= PAREJA.SOSTENIDO_S;
  };
}

/** Un boton con DOS trabajos: toque corto (sale al soltar) y mantenido (sale al llegar a `s`). */
export function crearTocaOMantiene(s = 0.5) {
  let t0 = null, hecho = false;
  return (on, t) => {
    if (on) { if (t0 === null) { t0 = t; hecho = false; } if (!hecho && t - t0 >= s) hecho = true; return { toque: false, mantiene: hecho }; }
    const toque = t0 !== null && !hecho; t0 = null; hecho = false; return { toque, mantiene: false };
  };
}

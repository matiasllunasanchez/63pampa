// VER A UN ANIMAL DE VERDAD (19/12, el autor via DEMO: "ni lo vi al delfin que supuestamente aparecio"; "durante el despelote, es
// decir durante radar o escapando no cuenta ninguna estampita del estilo fauna"). Puro: lo alimenta game.js con lo que hay en pantalla.
import { FAUNA } from '../data/fauna.js';

/** LO LEJANO SE LEE (5/12, data/fauna.js LEJOS_LEE): cuanto se agranda el DIBUJO a esta distancia (1 de cerca). */
export function agrandaLejos(z) {
  const L = FAUNA.LEJOS_LEE, u = Math.max(0, Math.min(1, (z - L.DESDE) / (L.HASTA - L.DESDE)));
  return 1 + (L.MAX - 1) * u * (2 - u);
}

/** ¿Es un momento TRANQUILO, en el que una estampita de fauna cuenta? Despacio, y sin radar, escape, alarma, misiles ni caza encima. */
export const tranquilo = ({ lento, radar, escapa, alarma, misiles, caza }) =>
  !!lento && !radar && !escapa && !(alarma > 0) && !(misiles > 0) && !caza;

/** El reloj de lo visto: una especie cuenta recien cuando estuvo `seg` s a la vista. `hueco`: lo que puede taparse o hundirse (el
 *  delfin entra y sale del agua) sin volver a empezar; lo tapado no suma. */
export function crearMirador(seg, hueco) {
  const v = new Map();
  return {
    /** Un cuadro: `especies` es lo que se ve ahora. Devuelve las que acaban de completar el tiempo. */
    paso(dt, especies) {
      const ya = [];
      for (const sp of especies) if (!v.has(sp)) v.set(sp, { t: 0, sin: 0 });
      for (const [sp, e] of v) {
        if (especies.has(sp)) { const antes = e.t; e.t += dt; e.sin = 0; if (antes < seg && e.t >= seg) ya.push(sp); }
        else if ((e.sin += dt) > hueco) v.delete(sp);
      }
      return ya;
    },
    limpia() { v.clear(); },
  };
}

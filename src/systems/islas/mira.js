// LA MIRA DE LA BOMBA EN LAS ISLAS (25/12, el autor: "deberia ir la misma mira en islas con los objetivos tipo bases o buques"): la cuenta.
// PURO, sin dibujo: con el camino de la bomba ya puesto en el mapa dice si, soltada AHORA, rompe algo, y si no, cuanto falta para que lo rompa.
//
// LAS MISMAS REGLAS QUE LA BOMBA DE VERDAD, en el mismo orden (objetivo.js `paso`, teatro.js `impacto` y su vuelta de pmissiles): la planta de la
// base, el casco de un buque, y la tierra con la onda sobre las piezas. Si una cambia, cambia aca: un verde que no rompe nada es peor que ninguna mira.
//
// NO DICE DE QUIEN ES: marca igual lo britanico y lo nuestro (el autor, 21/11: "quiero que el jugador se confunda").

const ONDA = 22;              // m: lo que suma la onda al radio de una pieza (teatro.js `impacto`)
export const COSTADO = 40;    // m: hasta cuanto al costado del camino se marca un blanco

/** ¿(x, z) cae en la caja de medio ancho `ma` y medio largo `ml`, girada `rot`? */
const enCaja = (b, x, z) => {
  const ex = x - b.x, ez = z - b.z, c = Math.cos(b.rot), s = Math.sin(b.rot);
  return Math.abs(ex * c + ez * s) <= b.ma && Math.abs(-ex * s + ez * c) <= b.ml;
};

/** `blancos`: [{ tipo: 'base' | 'buque' | 'pieza', x, z, rot, ma, ml, techo, y, h }] (`techo` = altura absoluta desde la que la bomba ya lo toca;
 *  en una pieza `ma` es su radio). `camino`: [{ x, z, alto }] desde el avion; `yaw` el rumbo; `piso` = la altura absoluta a la que la bomba
 *  revienta sola aunque abajo no haya nada; `previa` = m antes de la ventana en que se avisa.
 *  → { est: 2 soltá | 1 preparate | 0 todavia no, blanco, falta (m; negativo = te pasaste) }; `blanco` null si no hay nada adelante que pueda romper. */
export function medir({ camino, yaw, piso, previa, blancos, sueloH }) {
  const nada = { est: 0, blanco: null, falta: 0 };
  if (!camino || camino.length < 2 || !blancos.length) return nada;
  const dx = Math.sin(yaw), dz = -Math.cos(yaw);
  let fin = camino[camino.length - 1];
  // EL CAMINO, de a tramos cortos: la primera cosa que toca
  busca: for (let i = 1; i < camino.length; i++) {
    const a = camino[i - 1], b = camino[i];
    for (let k = 1; k <= 3; k++) {
      const u = k / 3, x = a.x + (b.x - a.x) * u, z = a.z + (b.z - a.z) * u, alto = a.alto + (b.alto - a.alto) * u;
      for (const q of blancos) if (q.tipo !== 'pieza' && alto <= q.techo && enCaja(q, x, z)) return { est: 2, blanco: q, falta: 0 };
      const g = sueloH(x, z);
      if (g > 0.3 && alto <= g + 0.3) {
        let m = null, md = 1e9;
        for (const q of blancos) if (q.tipo === 'pieza') { const d = Math.hypot(q.x - x, q.z - z); if (d < q.ma + ONDA && d < md) { md = d; m = q; } }
        if (m) return { est: 2, blanco: m, falta: 0 };
        fin = { x, z, alto }; break busca;
      }
    }
  }
  // NO PEGA: el blanco mas cercano al punto de caida, sobre el rumbo
  let mejor = null, falta = 1e9;
  for (const q of blancos) {
    // DESDE ACA NO LO ALCANZA NUNCA: la bomba revienta mas arriba que el blanco (soltada desde un suelo mas alto). Sin marca
    if (piso > q.techo) continue;
    const ex = q.x - fin.x, ez = q.z - fin.z, d = ex * dx + ez * dz, l = ex * -dz + ez * dx, r = q.rot - yaw, c = Math.abs(Math.cos(r)), s = Math.abs(Math.sin(r));
    const largo = q.tipo === 'pieza' ? q.ma + ONDA : c * q.ml + s * q.ma, ancho = q.tipo === 'pieza' ? q.ma + ONDA : c * q.ma + s * q.ml;
    const lado = Math.max(0, Math.abs(l) - ancho); if (lado > COSTADO) continue;
    const f = Math.max(0, Math.abs(d) - largo) + lado * 2;
    if (f < Math.abs(falta)) { falta = d < 0 ? -f : f; mejor = { q, lado }; }
  }
  if (!mejor) return nada;
  return { est: falta > 0 && falta < previa && !mejor.lado ? 1 : 0, blanco: mejor.q, falta: Math.abs(falta) < 1 ? 1 : falta };
}

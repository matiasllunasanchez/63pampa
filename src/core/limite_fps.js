// EL LIMITE DE FPS (22/12, OPCIONES -> VIDEO; el autor, por la PC de un amigo: "probablemente monitor de 144 o mas, si lo limitamos
// a 60 ?" y sobre la opcion: "Sí, agregalo"). Decide si un cuadro del monitor se juega o se saltea ENTERO (update y draw juntos, game.js
// `frame`): el paso de tiempo es siempre el del cuadro anterior JUGADO, asi que la velocidad del juego no cambia.
//   'no'     todos los cuadros
//   '60'     con un monitor multiplo de 60, uno de cada n, parejos; con los demas (144, 165), 60 de promedio con pasos desparejos
//   'mitad'  uno de cada dos. Solo desde MITAD_HZ: en un monitor de 60 serian 30, y ahi no limita
// EL REFRESCO SE MIDE con los mismos requestAnimationFrame (los salteados tambien cuentan), asi que sigue a la ventana si cambia de
// monitor. Sin vsync los cuadros llegan sin freno y no se puede medir: ahi vale el que informa el sistema (`informado`).
// PURO: sin DOM, para simularlo en Node (tools/unit.js).
export const MITAD_HZ = 96;
const MUESTRAS = 90, MIN = 20, P60 = 1000 / 60;

export function nuevoLimite() {
  const iv = new Float64Array(MUESTRAS);
  let n = 0, i = 0, previo = 0, ult = -1e9, prox = 0, modo = 'no', sinVsync = false, informado = 0, T = 0, jugados = 0;

  function medir(now) {
    const d = now - previo; previo = now;
    if (!(d > 0.2 && d < 100)) return;   // (una pausa del sistema no es un cuadro)
    iv[i] = d; i = (i + 1) % MUESTRAS; if (n < MUESTRAS) n++;
    if (n < MIN || (T && i % 5)) return;
    // los cuadros que tardaron de mas duran 2 o 3 refrescos: el refresco es el grupo de los mas cortos, promediado
    const s = Array.from(iv.subarray(0, n)).sort((a, b) => a - b), base = s[Math.floor(n * 0.1)];
    let suma = 0, c = 0;
    for (const v of s) if (v > base * 0.6 && v < base * 1.5) { suma += v; c++; }
    T = suma / c;
  }
  // sin vsync y mas rapido que el monitor: el ritmo de los cuadros no dice nada del refresco
  const libre = () => sinVsync && !(informado && T > 900 / informado);
  const refresco = () => (libre() ? (informado ? 1000 / informado : 0) : T);   // ms por refresco, 0 = no se sabe
  /** ms entre cuadros jugados, o 0 si no hay nada que limitar. */
  function objetivo() {
    const R = refresco();
    if (modo === 'mitad') return R && 1000 / R >= MITAD_HZ ? R * 2 : 0;
    if (modo === '60') return T && T < P60 * 0.97 ? P60 : 0;
    return 0;
  }
  return {
    fijar: v => { modo = v === '60' || v === 'mitad' ? v : 'no'; prox = 0; },
    entorno: (sin, hz) => { sinVsync = !!sin; informado = hz > 20 ? hz : 0; },
    /** Por cada cuadro del monitor: ¿se juega? */
    toca(now) {
      medir(now);
      const P = objetivo();
      let si = true;
      if (P) {
        const veces = P / T, k = Math.round(veces);
        if (!libre() && Math.abs(veces - k) < 0.025 * k) si = Math.round((now - ult) / T) >= k;   // parejo: uno de cada k
        else {
          if (!prox || now - prox > P) prox = now;   // (al empezar, o si el juego se atraso: no se corre a recuperar)
          si = now >= prox - T / 2;
          if (si) prox += P;
        }
      }
      if (si) { ult = now; jugados++; }
      return si;
    },
    jugados: () => jugados,
    activo: () => objetivo() > 0,
    modo: () => modo,
    hz: () => { const R = refresco(); return R ? 1000 / R : 0; },
    fps: () => { const P = objetivo(); return P ? 1000 / P : 0; },
  };
}
/** El del juego. */
export const limiteFps = nuevoLimite();

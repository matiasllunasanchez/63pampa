// EL ANILLO DE CERCANIA (12/12, el autor: "no se puede calcular bien la profundidad que hay entre el misil que viene de
// frente y el avion en islas, y creo que funciona similar en los otros modos de pasillo"). De frente un misil es un punto
// que crece, y eso no dice cuanto le falta. En sus ultimos ANILLO.DESDE segundos le aparece alrededor un anillo rojo fino
// que se CIERRA hasta tocarlo justo cuando llega: se lee como un reloj, sin numeros y sin tapar nada (el autor, 4/12, los
// indicadores de misil "AL MINIMO"). Lo usan el pasillo (game.js, cada misil guiado) y las islas (render/islas_radar.js).
import { ctx } from './ctx.js';

// A PRUEBA (23/12, el autor: "quita por ahora los circulos cuando vienen misiles de frente, y el cuadrado rojo qe aparece cuando un harrier me marca y
// me lanza un misil, voy a ver si son simplemente faciles de ver sin eso"). Cada marca vuelve sola con su `true`; el juego no cambia, solo el dibujo.
export const VER_CIRCULOS = false;    // el anillo que se cierra sobre el misil de frente (pasillo e islas)
export const VER_CUADROS = false;     // las esquinas rojas del Harrier que te marca (render/aden.js) y su recuadro con la distancia (render/islas_radar.js)

export const ANILLO = { DESDE: 2, R: 20, ALFA: [0.25, 0.85], TITILA: 0.6 };

/** El anillo del misil en (x, y) de pantalla al que le faltan `seg` segundos; `r0` el radio del misil en px. */
export function anilloCercania(x, y, seg, r0 = 1, t = 0) {
  if (!VER_CIRCULOS || !(seg > 0) || seg > ANILLO.DESDE || !Number.isFinite(x + y)) return;
  const u = seg / ANILLO.DESDE, A = ANILLO.ALFA;
  let a = A[0] + (A[1] - A[0]) * (1 - u);
  if (seg < ANILLO.TITILA) a *= 0.6 + 0.4 * Math.sin(t * 40);   // al final titila: ya esta encima
  const r = Math.max(1, r0) + 1.5 + ANILLO.R * u;
  ctx.save();
  ctx.globalAlpha = a; ctx.lineWidth = 1;
  ctx.strokeStyle = '#ff4a36';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

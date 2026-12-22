// EL FONDO ALREDEDOR DEL JUEGO (pedido del autor, 3/10/2026: "rellenar el fondo negro de alguna
// manera"; y despues "dejalo como opcion").
//
// Desde que el juego crece a ESCALA ENTERA (ver `ajustarEscala` en ctx.js), en una ventana que no
// es multiplo exacto del buffer queda un marco alrededor — en la ventana de 1280x720 de Electron,
// el juego ocupa 960x540 y el resto es negro. OPCIONES -> FONDO elige con que se llena:
//
//   negro       el de siempre.
//   resplandor  EL PROPIO JUEGO: una copia chiquita del canvas, estirada a toda la ventana,
//               borroneada y oscurecida por CSS (#ambiente en styles.css). Es el "modo ambiente" de
//               los televisores: el borde toma el color de lo que pasa — azul con el mar, naranja
//               con una explosion, negro en los fundidos.
//   (Hubo un tercero, el FICHIN, el juego adentro de un gabinete de arcade: se saco el 22/12/2026 a pedido del autor.)
//
// EL RESPLANDOR ES BARATO A PROPOSITO. No corre en el bucle del juego: un reloj propio a AMB_HZ
// copia el canvas grande a uno de AMB_W x AMB_H en DOS pasos (achicar 960 -> 32 de un saque con
// suavizado bilineal toma pocas muestras y titila; pasando por uno intermedio promedia de verdad).
// Y no reemplaza la imagen: la MEZCLA con la anterior (AMB_MEZCLA), asi un cambio brusco —un corte
// a negro, un fogonazo— se funde en el borde en vez de parpadear al ritmo del reloj. Con otro fondo
// elegido el reloj no existe.
//
// Sin #ambiente en la pagina (el build web viejo, una herramienta) no hace nada.
import { cv } from './ctx.js';

export const FONDOS = ['negro', 'resplandor'];

// (3/12, el autor: "el resplandor quiza genera sobrecarga grafica y no suma"): el desenfoque, la saturacion y el brillo
// ya no son un `filter` de CSS sobre una capa del tamaño de la ventana —eso lo rehace la GPU sobre toda la pantalla—
// sino un `filter` del canvas 2D al copiar, sobre AMB_W x AMB_H pixeles, 15 veces por segundo. La copia final es
// mas grande que antes (128x72 en vez de 32x18) para que estirada al monitor quede lisa sin el blur de CSS.
const AMB_W = 128, AMB_H = 72;    // la copia final, ya desenfocada: la estira el CSS sin filtro
const AMB_FILTRO = 'blur(2.5px) saturate(1.3) brightness(.65)';
const AMB_BORDE = 10;             // la copia se dibuja mas grande que el canvas: el desenfoque se apaga afuera, no en el borde
const MID_W = 120, MID_H = 68;    // el paso intermedio de la reduccion
const AMB_HZ = 15;                // copias por segundo
const AMB_MEZCLA = 0.3;           // cuanto pesa cada copia nueva sobre la acumulada
let reloj = null;

/** Copia el juego al resplandor, mezclando con lo que ya habia. */
function copiar(g, gm, mid, primera) {
  if (document.hidden) return;
  gm.drawImage(cv, 0, 0, MID_W, MID_H);
  g.globalAlpha = primera ? 1 : AMB_MEZCLA;
  g.filter = AMB_FILTRO;
  g.drawImage(mid, -AMB_BORDE, -AMB_BORDE * AMB_H / AMB_W, AMB_W + 2 * AMB_BORDE, AMB_H + 2 * AMB_BORDE * AMB_H / AMB_W);
  g.filter = 'none';
}

function prenderResplandor() {
  if (reloj) return;
  const c = document.querySelector('#ambiente canvas');
  if (!c || !cv) return;
  c.width = AMB_W; c.height = AMB_H;
  const g = c.getContext('2d');
  const mid = document.createElement('canvas');
  mid.width = MID_W; mid.height = MID_H;
  const gm = mid.getContext('2d');
  g.imageSmoothingEnabled = true; gm.imageSmoothingEnabled = true;
  copiar(g, gm, mid, true);
  reloj = setInterval(() => copiar(g, gm, mid, false), 1000 / AMB_HZ);
}

function apagarResplandor() {
  if (reloj) { clearInterval(reloj); reloj = null; }
}

/** Pone el fondo `modo` (uno de FONDOS; cualquier otro, el resplandor). Lo llaman la fila de OPCIONES y el arranque. */
export function setFondo(modo) {
  if (typeof document === 'undefined' || !document.body) return;
  const fondo = FONDOS.includes(modo) ? modo : 'resplandor';
  for (const m of FONDOS) document.body.classList.toggle('fondo-' + m, m === fondo);
  if (fondo === 'resplandor') prenderResplandor(); else apagarResplandor();   // (solo ahi hay copia y reloj)
}

// EL RADAR PROPIO — la onda azul que sale del avion (pedido del autor 15/10; reglas en
// data/radar_propio.js, estado en core/radarPropio.js).
//
// La onda va EN PANTALLA y achatada como el mundo (el horizonte es ancho): un aro que nace en el avion
// y se abre hasta pasar los bordes, apagandose. Al ras, sin ver el blanco, sale tenue y corta — el
// horizonte se la come; arriba y con el blanco a tiro, entera. La marca del blanco la dibuja la cuña
// del objetivo (render/world.js `drawObjectiveMarker`), que en estos aviones solo aparece con eco.
import { ctx } from './ctx.js';
import { PZ, HOR } from './ctx.js';
import { plane } from '../core/state.js';
import { proj } from '../core/fx.js';
import { radarP } from '../core/radarPropio.js';
// las reglas del avion de esta corrida (el Neptune: onda mas grande); antes de la primera corrida, las de base
const R = new Proxy({}, { get: (_, k) => (k in radarP.p ? radarP.p[k] : RADAR_PROPIO[k]) });
import { obstacles } from '../core/world.js';
import { RADAR_PROPIO, buqueRadar } from '../data/radar_propio.js';

// LA BURBUJA (15/10, el autor: "una onda expansiva que arranca en el centro de la cabina y sale hacia
// adelante y alrededor, como una burbuja creciendo desde la cabina, con el mismo efecto de velo del radar
// verde pero azul"). Es el VELO del radar enemigo (render/world.js drawRadarTinte: mezcla 'color' + las
// lineas del tubo) metido adentro de una elipse que crece: tenue en el medio, fuerte en el borde, y el
// centro se va corriendo hacia el horizonte — hacia adelante — mientras se abre.
const VELO = 0.85;        // la mezcla del borde (el radar verde entra a 0,35-0,6; sobre el mar oscuro hace falta mas)
const LUZ = 0.27;         // y un poco de luz azul SUMADA: sin ella, de noche o en la bruma el velo no se ve
export function drawRadarOndas() {
  if (!radarP.tiene || !radarP.ondas.length) return;
  const s = proj(plane.x, plane.y, PZ);
  const x0 = s.x, y0 = s.y - 3;                      // la cabina, apenas arriba del centro del sprite
  const [r, g, b] = R.COLOR;
  for (const o of radarP.ondas) {
    const u = o.t / R.ONDA_VIDA;
    if (u <= 0 || u >= 1) continue;
    const e = 1 - (1 - u) * (1 - u);                 // sale rapido y frena
    const alcance = radarP.ve ? 1 : 0.55;            // al ras el horizonte se la come
    const rad = 6 + e * R.ONDA_R * alcance;
    const cy = y0 + (HOR - y0) * e * 0.55 * alcance; // hacia adelante: el centro sube al horizonte
    const k = 0.55;                                  // achatada como el mundo
    const a = (1 - u) * (radarP.ve ? 1 : 0.6);
    ctx.save();
    ctx.translate(x0, cy); ctx.scale(1, k);
    // EL VELO: mezcla de color, casi nada adentro y entero en el canto de la burbuja
    const gr = ctx.createRadialGradient(0, 0, 0, 0, 0, rad);
    gr.addColorStop(0, `rgba(${r},${g},${b},0.08)`);
    gr.addColorStop(0.7, `rgba(${r},${g},${b},0.3)`);
    gr.addColorStop(0.94, `rgba(${r},${g},${b},1)`);
    gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.globalCompositeOperation = 'color';
    ctx.globalAlpha = a * VELO;
    ctx.fillStyle = gr;
    ctx.beginPath(); ctx.arc(0, 0, rad, 0, Math.PI * 2); ctx.fill();
    // …y la luz: la misma burbuja, sumada, para que se vea tambien sobre lo oscuro
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = a * LUZ;
    ctx.fill();
    ctx.restore();
    // EL CANTO (23/12/2026, el autor: "[mejorá] … y el que lanza el superetendard"): antes, una elipse de un solo trazo. Ahora el frente tiene cuerpo —el
    // resplandor, el azul y el filo casi blanco— y atras le sigue un segundo pulso, mas chico y flojo. Fuerte adelante, donde esta el blanco
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const frente = ctx.createLinearGradient(0, cy - rad * k, 0, cy + rad * k);
    for (const [t, al] of [[0, 1], [0.45, 0.75], [1, 0.12]]) frente.addColorStop(t, `rgba(${r},${g},${b},${al})`);
    const claro = ctx.createLinearGradient(0, cy - rad * k, 0, cy + rad * k); claro.addColorStop(0, 'rgba(226,243,255,1)'); claro.addColorStop(0.5, 'rgba(180,222,255,0.5)'); claro.addColorStop(1, 'rgba(180,222,255,0)');
    const trazo = (q, w, al, c) => { ctx.globalAlpha = a * al; ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(x0, cy, rad * q, rad * q * k, 0, 0, Math.PI * 2); ctx.stroke(); };
    trazo(1, 8, 0.2, frente); trazo(1, 3.4, 0.45, frente); trazo(1, 1, 0.9, claro); if (u > 0.12) trazo(0.84, 1.4, 0.22, frente);
    ctx.restore();
    ondaMar(e, a, alcance, r, g, b);
  }
}

/** LA MISMA ONDA SOBRE EL AGUA (23/12): un anillo en el mundo, que se va del avion hacia el horizonte con su estela. Es lo que la hace salir
 *  HACIA ADELANTE y no quedarse como un circulo pegado a la pantalla. */
const MAR_R = 330, MAR_N = 26, MAR_ESTELA = 7;
function ondaMar(e, a, alcance, r, g, b) {
  const R1 = 6 + Math.pow(e, 1.5) * MAR_R * alcance, borde = R2 => { const L = []; for (let i = 0; i <= MAR_N; i++) { const th = -1.45 + 2.9 * i / MAR_N, p = proj(plane.x + Math.sin(th) * R2, 0, PZ + Math.cos(th) * R2); L.push(p.x, p.y); } return L; };
  const ancho = 5 + R1 * 0.16; let ant = borde(R1);
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = `rgb(${r},${g},${b})`;
  const filo = ant;
  for (let n = 1; n <= MAR_ESTELA; n++) {
    const q = borde(Math.max(1, R1 - ancho * n / MAR_ESTELA * 2));
    ctx.globalAlpha = a * 0.6 * Math.pow(1 - (n - 1) / MAR_ESTELA, 1.6); ctx.beginPath(); ctx.moveTo(ant[0], ant[1]);
    for (let i = 2; i < ant.length; i += 2) ctx.lineTo(ant[i], ant[i + 1]);
    for (let i = q.length - 2; i >= 0; i -= 2) ctx.lineTo(q[i], q[i + 1]);
    ctx.closePath(); ctx.fill(); ant = q;
  }
  ctx.strokeStyle = '#d6ecff'; ctx.lineWidth = 0.8; ctx.globalAlpha = a * 0.75; ctx.beginPath(); ctx.moveTo(filo[0], filo[1]); for (let i = 2; i < filo.length; i += 2) ctx.lineTo(filo[i], filo[i + 1]); ctx.stroke();
  ctx.restore();
}

/** LOS HARRIER EN EL RADAR (15/10): la misma flechita azul de la marca del blanco, encima de cada caza que
 *  tenes adelante, con SEA HARRIER arriba. `cazas` es el snapshot de la flota que pasa el orquestador
 *  (el render no importa sistemas): x, y, z en el marco de la camara de persecucion (`zv`, como
 *  render/caza.js), y `enCola` para los que ya te pasaron. */
const AZ = '#5ab4ff', AZ_CLARO = '#d6ecff', AZ_BORDE = '#08162b';
export function drawRadarCazas(cazas, zv) {
  if (!radarP.tiene || radarP.aereoT <= 0 || !cazas || !cazas.length) return;
  const a = Math.min(1, radarP.aereoT / 2);
  const late = Math.floor(performance.now() / 300) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = a; ctx.lineJoin = 'round'; ctx.textAlign = 'center';
  for (const h of cazas) {
    if (h.enCola || h.z <= PZ + 2) continue;
    const s = proj(h.x, h.y, zv(h.z));
    if (!(s.k > 0)) continue;
    const x = Math.round(s.x), punta = Math.round(s.y - Math.max(6, 4 * s.k) - 3), e = R.ECO.harrier;
    flecha(x, punta, e);
    ctx.strokeStyle = AZ_BORDE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = late ? AZ : '#3f8fe0'; ctx.fill();
    ctx.font = 'bold 6px monospace'; ctx.lineWidth = 2.5;
    ctx.strokeText('SEA HARRIER', x, punta - 9 * e - 2); ctx.fillStyle = AZ_CLARO; ctx.fillText('SEA HARRIER', x, punta - 9 * e - 2);
  }
  ctx.restore();
}

/** LOS OTROS BUQUES EN EL RADAR (15/10): solo la flechita azul, SIN TEXTO — "son puntos nomas". Encima de
 *  cada fragata y barcaza viva que tenes adelante, a la altura de su mastil. */
export function drawRadarBuques() {
  if (!radarP.tiene || radarP.buquesT <= 0) return;
  const a = Math.min(1, radarP.buquesT / 2);
  const late = Math.floor(performance.now() / 300) % 2 === 0;
  ctx.save();
  ctx.globalAlpha = a; ctx.lineJoin = 'round';
  for (const o of obstacles) {
    if (!buqueRadar(o, PZ)) continue;
    const s = proj(o.x, (o.y || 0) + (o.h || 4) + 1, o.z);
    if (!(s.k > 0)) continue;
    const x = Math.round(s.x), punta = Math.round(s.y - 2), e = R.ECO[o.type] || 0.8;
    flecha(x, punta, e);
    ctx.strokeStyle = AZ_BORDE; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = late ? AZ : '#3f8fe0'; ctx.fill();
  }
  ctx.restore();
}

/** LA FLECHITA de un contacto, apuntando abajo con la punta en (x, punta). `e` = el tamaño del eco
 *  (R.ECO): 1 es la del blanco final. Deja el trazo armado; quien llama la rellena. */
function flecha(x, punta, e) {
  const w = 5 * e, h = 9 * e, c = Math.max(1, 2 * e);   // c: medio ancho del tallo
  ctx.beginPath(); ctx.moveTo(x, punta); ctx.lineTo(x - w, punta - h * 0.55); ctx.lineTo(x - c, punta - h * 0.55);
  ctx.lineTo(x - c, punta - h); ctx.lineTo(x + c, punta - h); ctx.lineTo(x + c, punta - h * 0.55); ctx.lineTo(x + w, punta - h * 0.55); ctx.closePath();
}

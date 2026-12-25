// LA SUELTA SOBRE EL BUQUE — el dibujo (docs en data/blanco.js).
//
// Dos piezas: el BUQUE, que es mundo (va en el pase del mundo, con la proyeccion de todo lo demas
// y la MISMA hoja horneada que el buque de la aproximacion), y el HUD de la suelta, que es cabina
// (va nivelado, sobre el avion). Ninguna de las dos decide nada: el HUD recibe su foto ya
// calculada por systems/blanco.js (convencion 4 — el render no importa sistemas).
import { drawMarineros, hayMarineros, cuerposEnCubierta } from './marineros.js';
import { ctx, px, W, PZ, SC } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { cfg } from '../core/state.js';
import { blanco, altoEn, zVista, cajaSistema } from '../core/blanco.js';
import { drawColumna } from './columna.js';
import { nombresQueEntran } from '../core/hueco.js';
import { etiqueta, corchete, medida } from './marcas.js';
import { SISTEMAS, SIS_MARCAS_Z, SIS_ORDEN, ESCOLTA } from '../data/sistemas_buque.js';
import { BL } from '../data/blanco.js';
import { P } from '../data/palette.js';
import { drawCascoDelBuque, drawCuerpoBuque } from './world.js';
import { estructura } from '../data/estructuras.js';
import { PERFIL } from '../data/blanco.js';
import { mez } from './paredes.js';
import { flechaIn, flechaLado } from './rotulo.js';
import { T, tx, buqueTx } from '../core/i18n.js';
import * as enemyArt from './enemies.js';
import { drawMira, drawMiraBrillo, miraEsquinas, VERDE_LOCK } from './miras.js';
import * as fuego from './fuego.js';
import { miraBombaNueva, reglaBuque, SOLTA } from './mira_bombardeo.js';
import { DAL, DAL_COL } from '../core/daltonico.js';
import { flechasSolta } from './daltonico.js';
import { nocheDe, luzNoche } from './noche.js';
import { reflejoLuz, nucleoLuz } from './luces_enemigos.js';
import { detras } from './oclusion.js';
import { buqueConMalla, drawBuqueNuevo, puntoDelBuque, palosDelBuque, altoDelBuque } from './buques_nuevos.js';
import { banderaNaval } from './banderas.js';
import { incendio, balazos, perforado, pedazos } from './incendio.js';
import { piezasDe } from '../core/piezas_buque.js';
import { explosionNueva } from './explosion_nueva.js';
// EL VERDE DE LA SUELTA, el mismo que titila en el tablero (SUELTA_COL de render/hud.js).
// (27/11, el autor: "cuando esta para disparar NO VERDE, sino amarillo como la mira del avion"): el acento de la mira
const VERDE_SUELTA = '#e8a33d';
/** EL MOMENTO PERFECTO DE LA BOMBA (19/12, el autor via DEMO: "la mira del tiro de bomba PERFECTO no se distingue del amarillo, deberia
 *  ser ROJA CON GLOW y parpadeante"): la mira y las marcas de al lado, en rojo. TITILA: veces por segundo; BAJA: cuanto queda en el
 *  momento apagado (nunca se va del todo: el punto no se pierde). */
// (23/12, el autor, con la mira tapada por los avisos de los tiros: "el rojo se pierde me parece"): de rojo a VERDE, con UPGRADE y sin el
const PERFECTO = { COL: SOLTA.col, NUCLEO: SOLTA.nucleo, TITILA: 6, BAJA: 0.5 };
const perfectoLate = () => Math.floor(performance.now() / 1000 * PERFECTO.TITILA * 2) % 2 === 0;

/** El buque, en el mundo. Va ANTES de los obstaculos del pasillo: casi siempre es lo mas lejano. */
/** EL BLANCO, RECORTADO POR LO QUE TIENE DELANTE (13/11): se dibuja DESPUES del terreno (game.js), asi lo que
 *  esta mas lejos queda detras de el, y lo que esta mas cerca —una isla, una ladera, una loma, una ola— lo
 *  tapa con su propio filo (render/oclusion.js). */
const CUERPO_N = 4, CUERPO_MAX = 36, CUERPO_MANGA = 0.12;   // las capas del cuerpo del buque, y su manga (ancho) como fraccion de la eslora
let conMalla = false;
/** Un punto del casco en pantalla: el buque con cuerpo va terciado de lejos. */
const enCasco = (x, y, z) => (conMalla ? puntoDelBuque(blanco.nombre, x, y, blanco.z, z) : proj(x, y, z));
/** Lo macizo en esa columna: de la malla si esta, del perfil si no. */
const altoVisto = x => (conMalla ? (blanco.rotas.length ? Math.min(altoDelBuque(blanco.nombre, x), altoEn(x)) : altoDelBuque(blanco.nombre, x)) : altoEn(x));
export function drawBlanco() {
  if (!blanco.on) return;
  if (blanco.z > BL.VISIBLE_Z || blanco.z < PZ * 0.5) return;
  const z = zVista(blanco.z), s = proj(BL.X, blanco.base, z), m = BL.LEN * s.k * 0.7 + 8;
  conMalla = blanco.tipo === 'buque' && buqueConMalla(blanco.nombre);   // (23/12: con UPGRADE, el buque con cuerpo: render/buques_nuevos.js)
  if (blanco.impacto && blanco.impacto.pasa) detras(s.x - m, s.x + m, s.y - BL.LEN * s.k * 0.6 - 8, s.y + 4, z, () => columnaDelOtroLado(z));
  detras(s.x - m, s.x + m, s.y - BL.LEN * s.k * 0.6 - 8, s.y + (conMalla ? BL.LEN * s.k * 0.4 : 4), z, dibujarBlanco);
  if (blanco.impacto) detras(s.x - m, s.x + m, s.y - BL.LEN * s.k * 0.6 - 24, s.y + 4, z, () => drawBombaClavada(z));   // (19/12: un cerro adelante tambien la tapa)
}
/** LA BOMBA CLAVADA (17/12, el autor via DEMO: "si le pega y no explota no se ve nada"): la que toco el casco sin estallar
 *  queda a la vista donde entro —la cola con sus cuatro aletas afuera, inclinada como venia— y humea CLAVADA_T s. La que
 *  estalla TARDE tambien, hasta que estalla (ahi la tapa el fuego). Lee `blanco.impacto` (systems/blanco.js). */
const CLAVADA_T = 4.5;
/** LA QUE LO ATRAVESO (19/12): la columna de agua del otro lado, ANTES que el buque, asi el casco la tapa y asoma por arriba. En
 *  segundos del mundo, que en ese momento corre a un tercio (BL.LENTO): sale con el cartel ATRAVESÓ EL OBJETIVO. */
const SALIDA = { DESDE: 0.22, DURA: 1.5, ALTO: 30 };
function columnaDelOtroLado(z) {
  const im = blanco.impacto;
  if (!im || !im.pasa) return;
  const t = run.t - im.t - SALIDA.DESDE;
  if (t < 0 || t > SALIDA.DURA) return;
  drawColumna(proj(im.x, blanco.base, z * 1.04), { t, vida: SALIDA.DURA, x: im.x + im.n }, SALIDA.ALTO, { ancho: 4, gotasN: 44, subeT: 0.16, caeT: 0.7 });
}
function drawBombaClavada(z) {
  const im = blanco.impacto;
  if (!im) return;
  const edad = run.t - im.t;
  if (!(edad >= 0 && edad < CLAVADA_T) || (im.k === 'tarde' && !(blanco.tardeT > 0))) return;
  const s = proj(im.x, im.y, z), k = s.k;
  const r = Math.max(2.2, 0.3 * k);           // el radio de la cola (una MK-17 tiene ~0,4 m; un poco mas, que se lea de lejos)
  const a = Math.min(1, edad * 8) * Math.min(1, (CLAVADA_T - edad) / 0.6);
  ctx.save(); ctx.globalAlpha *= a;
  // (23/12: con UPGRADE el agujero es de la chapa —render/buques_nuevos.js— y el polvo, de incendio.js `perforado`: aca queda la cola)
  const nueva = conMalla && explosionNueva(); if (nueva && im.pasa) { ctx.restore(); return; }
  // EL HUMO: bocanadas grises que suben y se abren, cada una con su fase
  for (let i = 0; i < (nueva ? 0 : 6); i++) {
    const u = ((edad * 0.9 + i / 6) % 1), sube = u * (3.2 * k + 16), ab = r * (1.2 + u * 3.2);
    ctx.globalAlpha = a * (1 - u) * 0.55;
    ctx.fillStyle = i % 2 ? '#8a8f93' : '#5f6468';
    ctx.beginPath(); ctx.arc(s.x + Math.sin(edad * 2 + i) * r * 0.8 + u * r * 1.5, s.y - r - sube, ab, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = a;
  // EL DESTELLO DEL GOLPE (las primeras decimas): un aro blanco que se abre — el ojo va ahi antes que al rotulo
  if (edad < 0.45 && !nueva) { const u = edad / 0.45; ctx.globalAlpha = a * (1 - u); ctx.strokeStyle = '#fff4d0'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(s.x, s.y, r * (1.5 + u * 6), 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = a; }
  if (im.pasa) {   // la que lo atraveso no deja la cola afuera: el agujero, y el humo de antes
    ctx.fillStyle = '#0b0d0e'; ctx.beginPath(); ctx.ellipse(s.x, s.y, r * 1.3, r * 0.9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore(); return;
  }
  // LA COLA: el cono de atras, de canto (viene de arriba y de frente: la vemos inclinada hacia la camara)
  ctx.translate(s.x, s.y); ctx.rotate(-0.35);
  // el agujero de la chapa, negro, alrededor de donde entro
  if (!nueva) ctx.fillStyle = '#0b0d0e'; ctx.beginPath(); if (!nueva) ctx.ellipse(0, 0, r * 1.5, r * 0.7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2b2f1c'; ctx.fillRect(-r, -r * 2.2, r * 2, r * 2.2);
  ctx.fillStyle = '#525c30'; ctx.fillRect(-r * 0.6, -r * 2.2, r * 1.2, r * 2.2);
  // las cuatro aletas en cruz, en la punta de afuera
  ctx.fillStyle = '#3b4322';
  ctx.fillRect(-r * 2.1, -r * 2.6, r * 4.2, Math.max(1, r * 0.45));
  ctx.fillRect(-Math.max(0.5, r * 0.22), -r * 4.0, Math.max(1, r * 0.45), r * 3);
  ctx.restore();
}
function dibujarBlanco() {
  const z = zVista(blanco.z);   // se DIBUJA a la profundidad comprimida (ver zVista)
  const s = proj(BL.X, blanco.base, z), k = s.k;
  const len = BL.LEN * k;
  const uh = Math.max(0.5, BL.LEN * 0.03 * k), hullH = uh * 1.5;
  // NO SE HUNDE EN CUADRO (pedido del autor, 23/9: "no tiene que verse hundirse, tiene que empezar a
  // prenderse fuego nomas"). El negro llega antes; lo que se ve es el buque herido, a flote.
  // EL APARECER (pedido del autor, 26/9): "el barco no se ve en el horizonte; se empieza a ver con
  // fade in, y quiza niebla que va desapareciendo mientras aparece a lo lejos". Antes estaba o no
  // estaba: cruzaba VISIBLE_Z y aparecia entero de un cuadro al otro. Ahora `ap` va de 0 a 1 entre
  // VISIBLE_Z y APARECE_Z, y hace DOS cosas a la vez, que es lo que lo vuelve niebla y no un
  // fundido de pantalla: el alfa sube, y la bruma que lo cubre se levanta.
  const ap = Math.max(0, Math.min(1, (BL.VISIBLE_Z - blanco.z) / (BL.VISIBLE_Z - BL.APARECE_Z)));
  if (ap <= 0) return;
  const apE = ap * ap * (3 - 2 * ap);   // entra suave y termina suave: sin escalon en ninguna punta
  // LA BRUMA de lejos, con el mismo mecanismo que la aproximacion: oscurece conservando la forma.
  // Mientras aparece es MUCHO mas espesa — la niebla del pedido— y cae hasta la de siempre.
  const haze = Math.max(Math.max(0, Math.min(0.35, (blanco.z - 600) / BL.VISIBLE_Z)), 0.8 * (1 - apE));
  drawEscolta(apE, haze);
  if (conMalla) {
    drawBuqueNuevo(blanco.nombre, BL.X, blanco.base, blanco.z, z, apE, 0.8 * (1 - apE), blanco.marcas, blanco.sistemas.filter(q => q.estado === 'fuera').map(cajaSistema), blanco.balazos, blanco.huecos, blanco.rotas, explosionNueva() ? cuerposEnCubierta(k) : null);
    if (!banderaCaida()) banderaDelNuevo(blanco.nombre, BL.X, blanco.z, z, apE);
  }
  ctx.save();
  ctx.globalAlpha = apE;
  ctx.beginPath(); ctx.rect(-80, -200, W + 160, s.y + 1 + 200); ctx.clip();
  // UNA ESTRUCTURA (data/estructuras.js) se pinta desde su PERFIL: lo que se ve es lo que la bomba
  // encuentra, columna por columna. Un buque, con su hoja horneada de siempre.
  const est = blanco.tipo === 'estructura' ? estructura(blanco.nombre) : null;
  // (HORNEADA si la estructura trae `hoja` y la hoja esta cargada — como los buques; si no, desde el
  // perfil. El dia que se hornee, el perfil se re-mide de la hoja: ver data/estructuras.js)
  if (est && est.hoja && enemyArt.ready(est.hoja)) {
    enemyArt.drawFrame(ctx, est.hoja, 0, 0, s.x, { bottomY: s.y }, len, false, false);
    if (haze > 0.01) { ctx.globalAlpha = apE * haze; enemyArt.drawFrame(ctx, est.hoja, 0, 0, s.x, { bottomY: s.y }, len, false, true); ctx.globalAlpha = apE; }
  } else if (est) drawEstructura(est, s.x, len, s.y, k, haze);
  else if (!conMalla) {
    // EL CUERPO (21/11, el autor: "veo que el barco es una plancha 2D, ¿no podemos agregarle algo de cuerpo?"): el mismo
    // casco repetido hacia atras —CUERPO_N capas hasta la manga del buque, cada una mas lejos y mas oscura— se lee como
    // la cubierta y el costado del otro lado. Despues, el casco de siempre adelante
    // (4/12, el autor: "el buque de pasada en 3D en realidad son varios buques uno al lado del otro, hacelo bien"): eran
    // CUERPO_N copias enteras —con su espuma y su detalle— que al pasarle encima se separaban y se leian como cuatro buques
    // en fila. Ahora el cuerpo es UNA extrusion: capas pegadas (a menos de un pixel una de otra, las que hagan falta) en
    // sombra casi plena, sin espuma; se lee como el costado y la cubierta en penumbra, y adelante el casco de siempre
    const manga = BL.LEN * CUERPO_MANGA;
    const sAtras = proj(BL.X, blanco.base, zVista(blanco.z + manga));
    const sep = Math.hypot(sAtras.x - s.x, sAtras.y - s.y) + Math.abs(BL.LEN * (sAtras.k - k)) * 0.5;
    const n = Math.max(CUERPO_N, Math.min(CUERPO_MAX, Math.ceil(sep / 0.8)));
    for (let i = n; i >= 1; i--) {
      const zc = zVista(blanco.z + manga * i / n), sc = proj(BL.X, blanco.base, zc);
      drawCuerpoBuque(blanco.nombre, sc.x, BL.LEN * sc.k, sc.y, Math.min(1, 0.62 + 0.3 * i / n + haze * 0.3));
    }
    drawCascoDelBuque(blanco.nombre, s.x, len, s.y - hullH, uh, hullH, haze, { hoja: true });
  }
  // LA PERSPECTIVA AEREA: de lejos un buque se ve MAS CLARO, tirado al color del cielo — no mas
  // oscuro. La hoja es gris acero y el mar del pasillo es casi negro, asi que a 1 km el casco era
  // una mancha oscura sobre oscuro y solo se leia la espuma de proa. La misma silueta en blanco,
  // encima y con un alfa que se apaga al acercarse, es lo que lo separa del agua.
  const claro = Math.max(0, Math.min(0.55, (blanco.z - 350) / 1600));
  const hoja = 'buque_' + blanco.clase;
  if (!est && !conMalla && claro > 0.01 && enemyArt.ready(hoja)) {
    ctx.globalAlpha = claro * apE;
    enemyArt.drawFrame(ctx, hoja, 0, 0, s.x, { bottomY: s.y }, len, false, true);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // DE NOCHE, CON LUCES (autor, 4/10: "crear luces en la barcaza final o base objetivo en noche")
  if (nocheDe(cfg.sky)) lucesNoche(z, k, apE, !!est);

  // EL FUEGO donde pegaron, y QUE SE PROPAGA: cada impacto arranca con un foco y con los segundos
  // (de mundo: en la camara lenta, despacio) se le suman llamas a los costados sobre la cubierta.
  // Nucleo que titila y humo negro que sube. Dibujado, no particulas: el render no escribe en los
  // stores del mundo.
  const u = Math.max(1.5, Math.min(6, k * 2));   // tope: encima del buque el humo era una mancha que tapaba el cuadro
  const nuevo = conMalla && explosionNueva();
  if (nuevo) { const P = (x, y) => enCasco(x, y, z); balazos(P, apE, z); perforado(P, apE); blanco.marcas.forEach((m, i) => incendio(m, i, P, altoVisto, apE)); if (blanco.rotas.length) pedazos(z, apE); }
  for (let i = 0; !nuevo && i < blanco.marcas.length; i++) {
    const m = blanco.marcas[i], tt = Math.max(0, run.t - m.t);
    const focos = 1 + Math.min(FUEGO_MAX, Math.floor(tt / FUEGO_CADA));
    for (let j = 0; j < focos; j++) {
      // alternan a un lado y al otro del impacto, cada uno un poco mas lejos; montados en la cubierta
      const lado = j === 0 ? 0 : (j % 2 ? 1 : -1) * Math.ceil(j / 2);
      const fxw = m.x + lado * BL.LEN * 0.045;
      const h = altoVisto(fxw);
      if (h < 0) continue;
      const fy = j === 0 ? m.y : blanco.base + Math.min(h, BL.LEN * 0.09);
      llama(enCasco(fxw, fy, z), u * (j === 0 ? 1 : 0.8), i * 7 + j);
    }
  }
  // LOS MARINEROS: puntitos que corren por la cubierta, lejos del fuego, desde el primer impacto.
  // Solo cuando el buque ya esta cerca — de lejos serian ruido.
  if (nuevo && hayMarineros()) drawMarineros(enCasco, z, apE);
  else if (blanco.marcas.length && k > 0.5 && !(nuevo && blanco.nombre === 'CASCO DE PRÁCTICA')) {
    const t0 = blanco.marcas[0].t, huye = blanco.marcas[0].x < BL.X ? 1 : -1;
    for (let i = 0; i < MARINEROS; i++) {
      const base = ((i * 0.618) % 1) - 0.5;                       // repartidos por la eslora
      const corre = (run.t - t0) * (0.05 + (i % 3) * 0.02) * huye;
      const xw = BL.X + Math.max(-0.47, Math.min(0.47, base + corre)) * BL.LEN;
      const h = altoVisto(xw);
      if (h < 0) continue;
      const pie = enCasco(xw, blanco.base + Math.min(h, BL.LEN * 0.07), z);
      const alto = Math.max(2, k * 1.8), ancho = Math.max(1, k * 0.6);
      const paso = Math.sin(run.t * 18 + i) > 0 ? 1 : 0;           // el trote: sube y baja un pixel
      px(pie.x - ancho / 2, pie.y - alto - paso, ancho, alto, '#1c2226');
      px(pie.x - ancho / 2, pie.y - alto - paso, ancho, Math.max(1, ancho), '#c9a27a');   // la cara
    }
  }
  drawSistemas(z, apE);
}

/** LA ESCOLTA (decision D5 del autor, 20/10: se VE). El buque que cubria al blanco —la Brilliant con
 *  la Glasgow, el Broadsword con la Coventry— a un costado del pasillo y un poco detras: de ahi salen
 *  sus Sea Wolf (systems/seawolf.js). Va antes del blanco porque esta mas lejos. No se cañonea. */
/** La bandera de atras, en el palo de la malla (solo los HMS: ver render/banderas.js). */
/** El palo que lleva la bandera ya no esta parado (24/12). */
const banderaCaida = () => { const D = piezasDe(blanco.nombre, blanco.clase); return blanco.rotas.some(r => D.piezas[r.i].bandera); };
function banderaDelNuevo(nombre, x, z, zd, a) {
  if (!nombre.startsWith('HMS ')) return; const q = palosDelBuque(nombre, blanco.base, z, zd, x); if (!q || a < 0.5) return;
  banderaNaval(q.palo.x, q.palo.y, q.alto * q.palo.k, 135 / q.palo.k, 1, x);
}
function drawEscolta(apE, haze) {
  const e = blanco.escolta;
  if (!e || blanco.z + ESCOLTA.DZ < PZ * 2) return;
  const z = zVista(blanco.z + ESCOLTA.DZ);
  const xe = BL.X + e.lado * ESCOLTA.X;
  if (buqueConMalla(e.nombre)) { drawBuqueNuevo(e.nombre, xe, blanco.base, blanco.z + ESCOLTA.DZ, z, apE, 0.8 * (1 - apE) + 0.08); banderaDelNuevo(e.nombre, xe, blanco.z + ESCOLTA.DZ, z, apE); return; }
  const s = proj(xe, blanco.base, z), k = s.k;
  const len = BL.LEN * k, uh = Math.max(0.5, BL.LEN * 0.03 * k), hullH = uh * 1.5;
  ctx.save();
  ctx.globalAlpha = apE;
  drawCascoDelBuque(e.nombre, s.x, len, s.y - hullH, uh, hullH, Math.min(1, haze + 0.15), { hoja: true });
  ctx.restore();
}

// ---------- LOS SISTEMAS DEL BUQUE (docs/sistemas/PLAN_DEFENSAS_BUQUE.md, F1/F4) ----------
// Cada pieza del armamento real lleva su estado A LA VISTA, en el mundo y no en el tablero (memoria
// del proyecto: el HUD cargado es intencional; lo nuevo va al mundo):
//   VIVO    corchete ROJO con el nombre (SEA CAT, 909, 4.5…), solo de cerca (SIS_MARCAS_Z)
//   DAÑADO  corchete AMBAR, humo fino gris y alguna chispa
//   FUERA   corchete GRIS un instante y se apaga; humo negro que sube
// D4 del autor (20/10): los corchetes van SIEMPRE en el libro de vuelo. En campaña esta por decidir
// (candidata a mejora del Pichon); hoy la campaña esta bloqueada y se ven igual.
const SIS_COL = { vivo: '#e0503a', danado: '#e8a33d', fuera: '#7d878c' };
const SIS_ENTRA_Z = 50;                      // en cuantas unidades terminan de aparecer desde SIS_MARCAS_Z
const SIS_GRIS_T = 1.2;                      // cuanto queda el corchete gris despues de sacarlo

let nombresPuestos = new Set();              // los nombres que se leian el cuadro anterior (indices de blanco.sistemas)
const ordenSis = t => { const i = SIS_ORDEN.indexOf(t); return i < 0 ? SIS_ORDEN.length : i; };

function drawSistemas(z, apE) {
  if (!blanco.sistemas.length || blanco.tipo !== 'buque') return;
  const conCorchetes = !blanco.hundido && !blanco.escapando && blanco.z < SIS_MARCAS_Z && blanco.z > PZ * 2, entra = Math.min(1, (SIS_MARCAS_Z - blanco.z) / SIS_ENTRA_Z);
  const late = 0.6 + 0.4 * Math.abs(Math.sin(run.t * 5));
  const nombres = [];
  for (let i = 0; i < blanco.sistemas.length; i++) {
    const sis = blanco.sistemas[i];
    if (SISTEMAS[sis.tipo].eterno) continue;
    const c = cajaSistema(sis);
    const p = enCasco(c.x, c.y, z), k = p.k;
    const hw = Math.max(2, c.hx * k), hh = Math.max(2, c.hy * k);
    ctx.globalAlpha = apE;
    // EL HUMO: dibujado, no particulas (el render no escribe en los stores del mundo)
    if (sis.estado !== 'vivo') {
      const negro = sis.estado === 'fuera';
      const n = negro ? 5 : 3;
      for (let j = 0; j < n; j++) {
        const ph = ((run.t * (negro ? 0.55 : 0.8) + j / n + i * 0.37) % 1);
        const r = Math.max(1, (negro ? 1.4 : 0.9) * k * (0.6 + ph));
        const hx = p.x + Math.sin(ph * 6 + i) * r * 0.6 - ph * r * 1.5;   // la estela del buque lo tira para atras
        ctx.globalAlpha = apE * (1 - ph) * (negro ? 0.75 : 0.45);
        px(hx - r / 2, p.y - hh - ph * 7 * k * 0.6 - r / 2, r, r, negro ? '#16191b' : '#8f9599');
      }
      if (!negro && Math.sin(run.t * 23 + i * 5) > 0.93) { ctx.globalAlpha = apE; px(p.x - 1, p.y - 1, 2, 2, '#ffd27a'); }
    }
    // EL IMPACTO: un destello sobre la pieza mientras la cañonean
    if (run.t - sis.hitT < 0.07) { ctx.globalAlpha = apE * 0.8; px(p.x - hw * 0.6, p.y - hh * 0.6, hw * 1.2, hh * 1.2, '#fff3c4'); }
    // EL CORCHETE
    const gris = sis.estado === 'fuera' && run.t - sis.cambioT < SIS_GRIS_T;
    if (conCorchetes && (sis.estado !== 'fuera' || gris)) {
      const col = SIS_COL[sis.estado];
      const xl = p.x - hw - 1, xr = p.x + hw + 1, yt = p.y - hh - 1, yb = p.y + hh + 1;
      ctx.globalAlpha = apE * entra * (sis.estado === 'vivo' ? late : gris ? 1 - (run.t - sis.cambioT) / SIS_GRIS_T : 0.9);
      corchete(xl, yt, xr, yb, col, { g: k > 1.5 ? 0.75 : 0.5 });
      // el nombre, chico, arriba del corchete: solo cuando ya se lo puede leer
      if (k > 0.55 && !run.seLock) {   // (22/12: con el buque FIJADO para el Exocet, solo el nombre del buque)
        const txt = tx(sis.nombre), [w, h] = medida(txt);
        nombres.push({ id: i, orden: ordenSis(sis.tipo), x: p.x - w / 2, y: yt - 1.5 - h, w, h, cx: p.x, yt: yt - 1.5, txt, col, a: ctx.globalAlpha });
      }
    }
  }
  // LOS NOMBRES, SOLO LOS QUE ENTRAN (19/12, SIS_ORDEN): de lejos uno o dos; de cerca van apareciendo los demas
  nombres.sort((a, b) => a.orden - b.orden || a.id - b.id);
  nombresPuestos = nombresQueEntran(nombres, nombresPuestos);
  ctx.globalAlpha = 1; for (const n of nombres) if (nombresPuestos.has(n.id)) etiqueta(n.txt, n.cx, n.yt, n.col, { alfa: n.a });
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1;
}

// LAS LUCES DEL BLANCO DE NOCHE (autor, 4/10). Lo que hace que un buque o una base se lean en lo negro
// antes de la silueta, como de verdad: una fila calida de ojos de buey / ventanas (algunas apagadas,
// fijas por indice para que no titilen al azar), la luz de TOPE en lo mas alto del perfil y, en el
// buque, las de NAVEGACION en las puntas — roja y verde. En la base el tope es la BALIZA roja de la
// antena, que titila. Cada una derrama su luz (`luzNoche`): abre la oscuridad a su alrededor.
// Van montadas en el PERFIL (`altoEn`), el mismo que usa la bomba: estan donde esta la chapa.
// (22/11, el autor: "las de los barcos tambien: pocas, mas tenues, y no siempre rojas y verdes, combinalas; los
// barcos tienen una roja arriba, creo, variaban"): menos ventanas prendidas y mas tenues, en tonos mezclados
// (ambar, blanco calido, alguna fria); arriba la de TOPE ROJA, fija o titilando lento segun el barco; y a los costados
// no siempre roja y verde: cada barco trae su par. Todo sorteado por el NOMBRE del buque: fijo, no titila al azar.
const PALETA_BUQUE = {
  ambar: ['#ffd890', [255, 200, 120]], calida: ['#fff0d0', [255, 236, 200]], fria: ['#e4f0ff', [220, 234, 255]],
  roja: ['#ff4a3a', [255, 70, 50]], verde: ['#4aff7a', [70, 255, 120]],
};
const PARES_BUQUE = [['roja', 'verde'], ['roja', 'calida'], ['ambar', 'verde'], ['calida', 'calida'], ['roja', 'ambar']];
const semDe = t => { let h = 7; for (const c of String(t || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
function lucesNoche(z, k, ap, esBase) {
  let alto = 0, xAlto = BL.X;
  for (let i = 0; i < 24; i++) {
    const xw = BL.X + (i / 23 - 0.5) * BL.LEN * 0.96, h = altoEn(xw);
    if (h > alto) { alto = h; xAlto = xw; }
  }
  const r = Math.max(1, k * 0.45), N = 9, sem = semDe(blanco.nombre), dado = i => ((sem >> (i % 24)) ^ (i * 2654435761)) >>> 0;
  const TENUE = 0.6;   // todo el buque, mas tenue que antes
  ctx.save();
  ctx.globalAlpha = ap;
  for (let i = 0; i < N; i++) {
    if (dado(i) % 5 < 2 || (i * 7) % 5 === 0) continue;             // las apagadas (mas que antes: pocas prendidas)
    const xw = BL.X + ((i + 0.5) / N - 0.5) * BL.LEN * 0.86, h = altoEn(xw);
    if (h < 0) continue;
    const [hex, rgb] = PALETA_BUQUE[['ambar', 'ambar', 'calida', 'fria'][dado(i + 11) % 4]];
    const p = enCasco(xw, blanco.base + Math.min(h, BL.LEN * 0.05) * 0.45, z);
    nucleoLuz(p.x, p.y, r * 0.42, rgb, 0.6 * TENUE * ap);
    luzNoche(ctx, p.x, p.y, 2 + k * 0.5, rgb, 0.12 * TENUE * ap);   // (22/11: halos chicos)
    // (y el buque las refleja en el agua — 22/10, "que reboten bien"; la base esta en tierra: no)
    if (!esBase) reflejoLuz(p.x, p.y, proj(xw, blanco.base, z).y, k, hex, rgb, 0.25 * TENUE * ap);
  }
  // EL TOPE: roja arriba de todo. En la base titila rapido (la baliza de la antena); en el buque, segun el barco,
  // fija o latiendo lento
  const late = esBase ? Math.sin(run.t * 4) > 0 : dado(3) % 2 ? true : Math.sin(run.t * 1.6 + sem) > -0.2;
  // LA ANTENA (22/11, el autor: "a los barcos crearles una antena larga, alta, con luz roja chiquita"): un palo fino
  // que sale de lo mas alto del perfil, y la roja arriba de todo, chiquita
  // (23/11: cortita y desde el perfil — en los buques chicos el minimo de BL.LEN la dejaba flotando)
  const tope = !esBase && conMalla ? palosDelBuque(blanco.nombre, blanco.base, blanco.z, z) : null;   // (el buque con cuerpo ya trae su palo)
  const ant = esBase || tope ? 0 : Math.max(0.8, alto * 0.3);
  if (ant > 0) {
    const pb = proj(xAlto, blanco.base + alto, z), pa = proj(xAlto, blanco.base + alto + ant, z);
    ctx.save(); ctx.strokeStyle = '#46525a'; ctx.lineWidth = Math.max(0.5, k * 0.1);
    ctx.beginPath(); ctx.moveTo(pb.x, pb.y); ctx.lineTo(pa.x, pa.y); ctx.stroke(); ctx.restore();
  }
  if (late) {
    const pt = tope ? tope.tope : proj(xAlto, blanco.base + alto + (ant || BL.LEN * 0.01), z), rgb = PALETA_BUQUE.roja[1];
    nucleoLuz(pt.x, pt.y - r / 2, r * (esBase ? 0.5 : 0.35), rgb, (esBase ? 1 : 0.8 * TENUE) * ap);
    luzNoche(ctx, pt.x, pt.y, 2.5 + k * 0.6, rgb, (esBase ? 0.4 : 0.2 * TENUE) * ap);
    if (!esBase) reflejoLuz(pt.x, pt.y, proj(xAlto, blanco.base, z).y, k, PALETA_BUQUE.roja[0], rgb, 0.35 * TENUE * ap);
  }
  if (!esBase) {
    const par = PARES_BUQUE[sem % PARES_BUQUE.length];
    [-0.46, 0.46].forEach((f, j) => {
      const xw = BL.X + f * BL.LEN, h = altoEn(xw);
      if (h < 0) return;
      const [c, rgb] = PALETA_BUQUE[par[j]];
      const p = enCasco(xw, blanco.base + Math.min(h, BL.LEN * 0.06), z);
      nucleoLuz(p.x, p.y, r * 0.42, rgb, 0.7 * TENUE * ap);
      luzNoche(ctx, p.x, p.y, 2 + k * 0.5, rgb, 0.15 * TENUE * ap);
      reflejoLuz(p.x, p.y, proj(xw, blanco.base, z).y, k, c, rgb, 0.35 * TENUE * ap);
    });
  }
  ctx.restore();
}

// LA PINTA DE LAS ESTRUCTURAS: hormigon y chapa militar. No sale del tema a proposito — una base no
// cambia de color con el clima como el pasto; lo que la acerca al cielo es la bruma (`haze`).
const EST = {
  cuerpo: '#6c6856', sombra: '#4a473b', techo: '#4f5a45', techoL: '#65705a',
  oscuro: '#26281f', luz: '#cfd6a2', tanque: '#8b8a7c', tanqueL: '#a9a898', bruma: '#8f999c',
};

/** UNA ESTRUCTURA en el mundo, parada sobre su piso (`baseY`, pantalla). Cada pieza ocupa sus columnas
 *  del perfil y mide lo que el perfil dice que mide ahi (el maximo de sus columnas): la altura que ve
 *  el jugador es la altura contra la que la bomba pega o pasa larga. */
function drawEstructura(est, cx, len, baseY, k, haze) {
  const p = PERFIL[est.clase];
  const n = p.length, col = len / n;
  const c = x => mez(x, EST.bruma, haze);
  for (const pz of est.piezas) {
    const x0 = cx - len / 2 + pz.de * col, w = (pz.a - pz.de + 1) * col;
    let hmax = 0;
    for (let i = pz.de; i <= pz.a; i++) hmax = Math.max(hmax, p[i]);
    const h = hmax * BL.LEN * k;
    const top = baseY - h;
    const u = Math.max(1, k * 0.5);
    switch (pz.tipo) {
      case 'cerco':   // postes y alambre, bajitos
        px(x0, baseY - h * 0.15, w, Math.max(1, u * 0.5), c(EST.oscuro));
        for (let x = x0; x < x0 + w; x += Math.max(2, col * 0.5)) px(x, top, Math.max(1, u * 0.4), h, c(EST.oscuro));
        break;
      case 'tanque': {  // cilindros de combustible
        const n2 = Math.max(1, pz.a - pz.de + 1), tw = w / n2;
        for (let j = 0; j < n2; j++) {
          const tx = x0 + j * tw + tw * 0.08;
          px(tx, top, tw * 0.84, h, c(EST.tanque));
          px(tx, top, tw * 0.84, Math.max(1, h * 0.14), c(EST.tanqueL));
          px(tx + tw * 0.6, top, tw * 0.24, h, c(EST.sombra));
        }
        break;
      }
      case 'barraca':   // cuerpo bajo y techo a dos aguas
      case 'deposito': {
        const cuerpo = pz.tipo === 'barraca' ? h * 0.62 : h * 0.8;
        px(x0 + col * 0.05, baseY - cuerpo, w - col * 0.1, cuerpo, c(EST.cuerpo));
        ctx.fillStyle = c(EST.techo);
        ctx.beginPath(); ctx.moveTo(x0, baseY - cuerpo); ctx.lineTo(x0 + w / 2, top); ctx.lineTo(x0 + w, baseY - cuerpo); ctx.closePath(); ctx.fill();
        if (pz.tipo === 'deposito') px(x0 + w * 0.35, baseY - cuerpo * 0.7, w * 0.3, cuerpo * 0.7, c(EST.oscuro));
        else for (let x = x0 + col * 0.3; x < x0 + w - col * 0.3; x += col * 0.7) px(x, baseY - cuerpo * 0.65, Math.max(1, col * 0.22), Math.max(1, cuerpo * 0.2), c(EST.luz));
        break;
      }
      case 'hangar': {  // la boveda: paredes bajas y el techo curvo
        const pared = h * 0.45;
        px(x0, baseY - pared, w, pared, c(EST.cuerpo));
        ctx.fillStyle = c(EST.techo);
        ctx.beginPath(); ctx.moveTo(x0, baseY - pared);
        ctx.quadraticCurveTo(x0 + w / 2, top - (h - pared) * 0.9, x0 + w, baseY - pared); ctx.closePath(); ctx.fill();
        px(x0 + w * 0.12, baseY - pared * 0.85, w * 0.76, pared * 0.85, c(EST.oscuro));   // el porton abierto
        break;
      }
      case 'torre': {   // la torre de control: fuste y la cabina vidriada arriba
        const fw = w * 0.45, fx = x0 + (w - fw) / 2, cab = Math.max(2, h * 0.2);
        px(fx, top + cab, fw, h - cab, c(EST.cuerpo));
        px(fx + fw * 0.7, top + cab, fw * 0.3, h - cab, c(EST.sombra));
        px(x0 + w * 0.08, top, w * 0.84, cab, c(EST.techoL));
        px(x0 + w * 0.14, top + cab * 0.3, w * 0.72, Math.max(1, cab * 0.45), c(EST.luz));
        break;
      }
      case 'antena': {  // el mastil del radar con sus travesaños
        const mx = x0 + w / 2;
        px(mx - u * 0.3, top, Math.max(1, u * 0.6), h, c(EST.oscuro));
        for (let j = 1; j <= 3; j++) px(mx - w * 0.25 * (1 - j * 0.2), top + h * j * 0.18, w * 0.5 * (1 - j * 0.2), Math.max(1, u * 0.4), c(EST.oscuro));
        break;
      }
    }
  }
  // la sombra del conjunto sobre la explanada: lo apoya en el piso
  const a0 = ctx.globalAlpha;
  ctx.globalAlpha = a0 * 0.35;
  px(cx - len / 2, baseY - 1, len, Math.max(1, k * 0.6), '#11140f');
  ctx.globalAlpha = a0;
}

const FUEGO_CADA = 0.35;   // segundos de mundo entre un foco nuevo y el siguiente
const FUEGO_MAX = 6;       // focos extra por impacto
const MARINEROS = 9;

/** Una llama con su columna de humo, en el punto de pantalla `f`. */
function llama(f, u, semilla) {
  const fl = 0.6 + 0.4 * Math.sin(run.t * 23 + semilla * 5);
  for (let j = 0; j < 5; j++) {
    const sube = ((run.t * 0.9 + j / 5 + semilla * 0.13) % 1);
    ctx.globalAlpha = (1 - sube) * 0.55;
    const r = u * (1.2 + sube * 3);
    const hx = f.x + Math.sin(run.t * 2 + j + semilla) * u, hy = f.y - u * 2 - sube * u * 14;
    // la BOCANADA horneada (render/fuego.js); el cuadrado de siempre si la hoja no esta
    if (!fuego.humo(hx, hy, r * 1.5, semilla * 3 + j)) px(hx - r / 2, hy, r, r, '#1b1a18');
  }
  ctx.globalAlpha = 1;
  // LA LLAMA horneada; los dos rectangulos de siempre si la hoja no esta
  if (fuego.llama(f.x, f.y, u * 3.6, run.t, semilla)) return;
  px(f.x - u * 1.4, f.y - u * 1.6 * fl, u * 2.8, u * 1.6 * fl, '#e8842a');
  px(f.x - u * 0.6, f.y - u * fl, u * 1.2, u * fl, '#ffd479');
}

/** EL BLANCO MARCADO: dos corchetes sobre la zona de maquinas — el "objetivo claro" del pedido.
 *
 *  VA EN LA CAPA DE CABINA, ENCIMA DEL AVION, y no en el mundo con el casco. Para embocarla hay que
 *  estar ALINEADO con el buque, y alineado quiere decir que el buque queda exactamente detras de tu
 *  propio avion en pantalla: medido en la primera prueba, a la distancia de suelta el sprite tapaba
 *  el casco entero. Es una mira de bombardeo, no un pedazo del buque: se pinta arriba de todo. */
// LOS CORCHETES Y LA FLECHA ENTRAN APENAS EL BUQUE ASOMA (pedido del autor, 26/9: "apenas aparece
// el barco en pantalla debe mostrar los indicadores de altura y de objetivo, para entender que
// tengo que ajustar la altura"). Primero los habia puesto al TERMINAR de aparecer, y era tarde:
// todo el aparecer —quince segundos a crucero— era tiempo perdido para acomodar la altura, que es
// justo lo que la flecha viene a pedir. Era 700 al principio, peor todavia.
// Entran CON el buque y no antes: siguen el mismo fundido pero tres veces mas rapido (ver
// `corchetes`), asi que ya estan enteros cuando el buque todavia es niebla — dicen "ahi" sin
// marcar un pedazo de cielo vacio.
const CORCHETES_Z = BL.VISIBLE_Z;
// EL SUPER ETENDARD CON EL BLANCO LOCKEADO (5/12, el autor: "cuando el objetivo con el radar queda LOCKEADO hay que pasar
// todo a azul, el texto de en la mira cambia al nombre del buque o sino directamente 'objetivo fijado' y la mira que es
// amarilla pasa a azul por ser superetendard, usemos otra mira diferente fisicamente mas cuadrada"): `run.seLock` (game.js)
// (22/12, el autor: "cambiar el color de la mira del superetendard a verde y lamitad mas chica"): VERDE —el de la pantalla de su
// tablero, render/tablero_su.js VF.cl— y de 22 a 11. Que esta FIJADO ya no lo dice el color: lo dicen la forma (la cuadrada sale solo
// asi; sin fijar hay corchetes y nada adentro), el latido y el nombre del buque en lugar de EN LA MIRA.
export { VERDE_LOCK };
const LOCK_LADO = 11;
/** LA MIRA DEL BLANCO FIJADO: las cuatro esquinas y las cuatro chicas de adentro (la 3 de assets/ui/miras), dibujada (render/miras.js) A ESTE tamaño y
 *  clavada al pixel de pantalla —achicar la hoja dejaba los trazos desparejos—, con un filo oscuro para la espuma, la niebla y el cielo. */
function miraLock(cx, cy, alfa) { miraEsquinas(cx, cy, LOCK_LADO, alfa, true); }
const CORCHETE_VERDE = '#5fd35f';   // (el verde del EXCELENTE: el mismo de los avisos verdes del tablero)

function corchetes(listo, alt, previa, lado, vis) {
  if (blanco.z > BL.VISIBLE_Z || blanco.z < PZ) return;
  const z = zVista(blanco.z);
  const s = proj(BL.X, blanco.base, z);
  // CON TAMAÑO MINIMO: a la distancia de suelta la zona real mide 14 x 4 px y los corchetes se
  // confundian con las marcas de la mira. Nunca mas chicos que 20 x 8: de lejos dicen "ahi", de
  // cerca abrazan la zona exacta.
  // (27/11, el autor: "corchete mas finito y mas espaciado a los costados horizontales"): un 40% mas abierto
  const cx = s.x, mw = Math.max(14, (proj(BL.X + BL.LEN * BL.CENTRO, blanco.base, z).x - cx) * 1.4);
  const xl = cx - mw, xr = cx + mw;
  const bot = s.y + 1, top = Math.min(bot - 8, proj(BL.X, blanco.base + altoEn(BL.X) * 0.55, z).y);
  // MAS GRUESOS (pedido del autor, 26/9). Eran k*0.35 con piso de 1 px, o sea una linea de un
  // pixel casi siempre: al lado de la mira verde no se leian como un marco sino como ruido.
  // (22/12: esquinas finas con filo oscuro, las mismas de todas las marcas: render/marcas.js)
  // EN DISTANCIA DE SOLTAR, verde y titilando con el latido del tablero (render/hud.js):
  // corchetes y mira dicen "ahora" junto con la cinta, el altimetro y el estante.
  // …y ANTES, en la PREVIA (8/10): verde FIJO —llegando a la zona, corregi—; titila recien cuando es ya
  const verde = !!listo && Math.floor(performance.now() / 160) % 2 === 0;
  // (21/11, el autor: "el borde corchete verde CONFUNDE"): los corchetes ya no se ponen verdes — dicen "ahi esta el
  // blanco" y nada mas. CUANDO soltar lo dice el SEMAFORO de arriba (`semaforo`)
  void verde;
  // (27/11, el autor: "cuando la flecha te dice BAJA… la palabra pasa a decir EXCELENTE en verde, y el corchete pasa a
  // verde al mismo momento, se mantiene en verde mientras vos estes bien de altura"): a buena altura, corchete VERDE fijo
  // (en TIERRA, ademas, encima de la zona marcada: `lado`)
  const bienAlto = !alt && !lado;
  const lock = !!run.seLock;
  // EL EXOCET SIN UBICAR (25/12, el autor: "no queda claro que significa EN LA MIRA del super etendard… no me deja tirar ahi, ¿entonces?"): la altura no tiene
  // nada que ver con ese misil. Mientras el radar no lo ubico, el corchete va blanco y dice lo que falta
  const sinUbicar = !lock && !!run.soloExocet;
  const COL = lock ? VERDE_LOCK : bienAlto && !sinUbicar ? CORCHETE_VERDE : '#e8eef0';
  // EL MISMO APARECER DEL BUQUE (drawBlanco), tres veces mas rapido: enteros al primer tercio
  const apM = vis * Math.min(1, 3 * Math.max(0, (BL.VISIBLE_Z - blanco.z) / (BL.VISIBLE_Z - BL.APARECE_Z)));
  if (apM <= 0) return;
  ctx.globalAlpha = apM * (listo || previa ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(run.t * 4)));
  // DE LEJOS, SOLO LA FLECHA: el buque es una mota en el horizonte, justo donde cae la mira, y los
  // corchetes encima lo tapaban entero (playtest 23/9: "aparece cuando ya estas demasiado cerca").
  // Los corchetes entran cuando ya hay casco que abrazar.
  const cerca = blanco.z < CORCHETES_Z;
  if (cerca) corchete(xl, top, xr, bot, COL, { g: 0.6 });
  ctx.globalAlpha = 1;
  // …Y LA FLECHA, QUE CAMBIO DE OFICIO (pedido del autor, 26/9). Era un "IN ▼" clavado arriba del
  // buque que decia "ahi esta" — algo que el buque ya dice solo— y ahora dice lo UNICO que el
  // jugador no puede deducir mirando: que le falta para poder soltar.
  //   viene DE ARRIBA, apuntando abajo  ->  estas alto, BAJA
  //   viene DE ABAJO, apuntando arriba  ->  estas bajo, SUBI
  // Y se van las dos cuando la ventana se abre: ahi ya no hay nada que corregir, y lo que queda
  // es el corchete en verde y la mira. Que desaparezcan ES la señal.
  if (!cerca) return;
  if (lock) {
    // LOCKEADO: el nombre del buque (o OBJETIVO FIJADO) donde iba EN LA MIRA, y la mira cuadrada adentro (22/12: todo en verde)
    ctx.globalAlpha = apM;
    etiqueta(buqueTx(blanco.nombre) || T('obj_fijado'), cx, top - 2, VERDE_LOCK);
    const late = Math.floor(performance.now() / 160) % 2 === 0;
    miraLock(cx, Math.round((top + bot) / 2), late ? 1 : 0.75);
    ctx.globalAlpha = 1;
    return;
  }
  if (sinUbicar) {
    ctx.globalAlpha = apM;
    if (!run.exoGastado) etiqueta(T('bl_faltaRadar'), cx, top - 2, '#e8eef0', { fuerte: true });
    ctx.globalAlpha = 1;
    return;
  }
  if (bienAlto) {
    // EN LA MIRA (era EXCELENTE) donde estaba la palabra de la flecha (arriba del corchete), en verde, mientras la altura este bien
    ctx.globalAlpha = apM;
    // (28/11, el autor: "EN LA MIRA, mas chico y mas cerca del barco"): 4 px, pegado arriba del corchete
    etiqueta(T('bl_excelente'), cx, top - 2, CORCHETE_VERDE, { fuerte: true });
    ctx.globalAlpha = 1;
    return;
  }
  // EL COSTADO (solo en tierra): la flecha acostada al lado del corchete, apuntando hacia donde hay que ir, con la palabra
  if (lado) {
    const lt = Math.round(Math.abs(Math.sin(run.t * 5)));
    ctx.globalAlpha = apM;
    const xp = lado > 0 ? xl - 3 + lt : xr + 3 - lt, ym = (top + bot) / 2;
    flechaLado(xp, ym, 1, 'blanco', lado);
    etiqueta(T(lado > 0 ? 'bl_der' : 'bl_izq'), lado > 0 ? xp - 25 : xp + 25, ym + 3.5, '#e8eef0');
    ctx.globalAlpha = 1;
  }
  // (9/12, el autor: "lo que antes decia BAJA con flechita no lo pongamos mas, ahora usamos la mira de la caida para
  // apuntar"): la flecha BAJÁ / SUBÍ queda solo para el lock del Exocet
  if (listo || !alt || !lock) return;
  // late HACIA donde hay que ir: la flecha de bajar cabecea para abajo y la de subir para arriba.
  const late = Math.round(Math.abs(Math.sin(run.t * 5)));
  ctx.globalAlpha = apM;
  if (alt < 0) flechaIn(cx, top - 3 + late, 1, 'blanco', 1);   // (27/11: blanca, como el corchete)     // arriba del buque, apuntando abajo
  else flechaIn(cx, bot + 3 - late, 1, 'blanco', -1);            // debajo del buque, apuntando arriba
  // (27/11, el autor: "la flecha blanca que te indica bajar deberia tener arriba texto que diga BAJA"): la palabra, del lado
  // de la cola de la flecha — BAJÁ arriba de la que apunta abajo, SUBÍ abajo de la que apunta arriba
  ctx.font = 'bold 5px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const yTxt = alt < 0 ? top - 3 + late - 13 : bot + 3 - late + 13;
  ctx.fillStyle = '#0a0e11'; ctx.fillText(T(alt < 0 ? 'bl_baja' : 'bl_subi'), cx + 0.6, yTxt + 0.6);
  ctx.fillStyle = '#ffffff'; ctx.fillText(T(alt < 0 ? 'bl_baja' : 'bl_subi'), cx, yTxt);
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = 1;
}


/** EL HUD DE LA SUELTA. `h` es la foto de systems/blanco.js `hud()`, o null. Coordenadas de mundo
 *  (480x270), sin el giro del horizonte.
 *
 *  QUEDO SOLO LA MARCA DEL BLANCO (playtest 23/9: "el texto de arriba, con metros y pasada y que se
 *  yo, quitalo"). La distancia, las bombas y la luz de SOLTA se fueron: el momento de soltar lo
 *  dicen Puma por radio y el tablero titilando en verde (render/hud.js), y la altura el altimetro. */
// `forzar`: el tutorial lo esta nombrando (foco 'semaforo'): el semaforo sale aunque el buque no este a tiro todavia
export function drawBlancoHud(h, forzar) {
  // (el paso del tutorial que lo nombra llega antes de que el buque se arme: sin foto, el semaforo en LEJOS)
  // (25/11, el autor: "el recorrido de bomba esta raro… sacalo"): el SEMAFORO ya no se dibuja — el momento de soltar lo
  // dice la barra de arriba (render/hud.js: la pestaña del buque se llena de verde y titila). La funcion queda por si vuelve
  const v = miraFundido();   // (se cuenta siempre, asi al volver el buque no arranca a mitad de un fundido viejo)
  if (!h || !h.enAtaque) return;
  // SOLO CON LA MIRA LEVANTADA (19/12, el autor via DEMO: la mira de la bomba con sus barritas, solo mientras se mantiene el
  // boton de apuntar; suelto, nada encima del buque). El Exocet y su lock tienen otro mando: siguen como estaban
  const exo = !!(h.rack && h.rack.bomba === 'exocet'), vis = exo ? 1 : v;
  if (vis <= 0) return;
  // LOS EJES DE LA SUELTA (9/12) reemplazan corchetes y flechas para la bomba; el Exocet y el lock del Etendard, como antes
  if (h.ejeD != null && h.ejeY != null && !run.seLock) ejesSuelta(h, vis);
  // (9/12, el autor: "corchetes blancos y flecha baja tampoco van ya"): para la bomba manda la mira de la caida; corchetes
  // y flecha quedan para el Exocet y el lock del Etendard
  else if (run.seLock || exo) corchetes(h.listo, h.alt, h.previa, h.lado, vis);
  // LA MIRA SOLO EN VERDE: en la ventana de distancia Y a buena altura. Antes adentro de los
  // corchetes iba tambien una cuenta atras en numeros; el autor los saco el 26/9 ("quitemos los
  // numeros dentro"), asi que lo que queda es binario y se lee de un golpe: o hay mira, o no hay.
  if (h.listo && !(exo && run.soloExocet && !run.seLock)) mira(vis, !exo);
}
/** Cuanto se ve la mira de la bomba, 0..1: `run.apuntaBomba` (el mismo dato que la curva de la caida) con un fundido corto. */
const MIRA_FUNDE_S = 0.1;
let miraV = 0, miraT = 0;
function miraFundido() {
  const t = performance.now(), dt = Math.min(0.05, Math.max(0, (t - miraT) / 1000)); miraT = t;
  miraV = Math.max(0, Math.min(1, miraV + (run.apuntaBomba ? dt : -dt) / MIRA_FUNDE_S));
  return miraV;
}

/** LA BARRA DE DISTANCIA DE LA SUELTA (9/12). Primero eran dos ejes (el autor: "una linea leve horizontal gris y otra
 *  vertical… sobre los ejes 2 barritas en cada eje"); despues (el autor: "ocultar el eje vertical con sus barritas, dejar el
 *  horizontal y solo cuando este bastante cerca, entrando a la zona de disparo; marcar la zona de posible bombardeo en la
 *  barra de distancia con icono de bomba y una zona amarilla como la del radar"). Queda el eje horizontal sobre el barco con
 *  la ZONA de suelta en amarillo (franja tenue con bordes, como las zonas de la cinta de arriba) y la bombita encima. Las
 *  dos barritas ambar dicen la DISTANCIA (systems/blanco.js `ejes`): vienen de afuera y entran a la zona cuando una suelta
 *  ahora pega. Ahi sale la mira. La altura la sigue diciendo el altimetro (y las barritas no entran si no alcanza). */
const EJES = {
  LARGO: 70,     // medio largo del eje (px de mundo)
  ZONA: 9,       // media zona amarilla
  ABRE: 60,      // lo mas lejos que se van las barritas…
  K: 120,        // …y cuanta distancia (unidades de mundo) es ~63% de eso
  BARRA: 4,      // medio alto de cada barrita
  ASOMA: 260,    // aparece con la ventana a menos de esto (unidades de mundo): "solo cuando este bastante cerca"
};
const ZONA_COL = '#ffd23a';
function bombita(x, y, col) {
  // cuerpo de 7x3 con la punta redonda y las aletas atras (mira a la derecha, como cae)
  px(x - 3, y - 1, 6, 3, col); px(x + 3, y, 1, 1, col);
  px(x - 5, y - 2, 1, 5, col); px(x - 4, y, 1, 1, col);
}
/** EL DIBUJO DE LA REGLA, suelto del buque (23/12): lo usan el juego y la lamina de la bomba del tutorial (render/mando.js), asi no se
 *  vuelven a separar. `ejeD` = la distancia que falta para la ventana; `armado` = soltar ahora pega; `previa` = ya casi. */
export function reglaSuelta(cx, cy, armado, ejeD, previa, apM) {
  const { LARGO, ZONA, BARRA } = EJES, zonaCol = armado ? PERFECTO.COL : ZONA_COL;   // (19/12: armada, roja como la mira)
  // (armado manda: en el borde de la ventana las dos cuentas pueden diferir un cuadro, y la zona no puede mentir)
  const off = Math.round(armado ? ZONA - 2 : ZONA + EJES.ABRE * (1 - Math.exp(-Math.abs(ejeD) / EJES.K)));
  const nueva = miraBombaNueva(); if (nueva) reglaBuque(cx, cy, { largo: LARGO, zona: armado ? 15 : ZONA + 4, off: armado ? 18 : off + 5, alto: armado ? 11 : BARRA + 1, est: armado ? 2 : previa ? 1 : 0, alfa: apM });   // (23/12, UPGRADE)
  if (!nueva) {
  ctx.save();
  // el eje, leve y gris
  ctx.globalAlpha = apM * 0.35;
  px(cx - LARGO, cy, LARGO * 2 + 1, 1, '#c8d2d6');
  // LA ZONA amarilla: franja tenue y bordes enteros (late armada)
  ctx.globalAlpha = apM * (armado ? (perfectoLate() ? 0.2 : 0.08) : 0.28);
  ctx.fillStyle = zonaCol; ctx.fillRect(cx - ZONA, cy - BARRA - 1, ZONA * 2 + 1, BARRA * 2 + 3);
  ctx.globalAlpha = apM * 0.9;
  px(cx - ZONA, cy - BARRA - 1, 1, BARRA * 2 + 3, zonaCol); px(cx + ZONA, cy - BARRA - 1, 1, BARRA * 2 + 3, zonaCol);
  // la bombita arriba de la zona
  ctx.globalAlpha = apM;
  bombita(cx, cy - BARRA - 6, '#0a0e11'); bombita(cx, cy - BARRA - 7, zonaCol);
  // las barritas de la distancia, ambar con su sombra
  for (const sg of [-1, 1]) {
    const bx = cx + sg * off - (sg < 0 ? 1 : 0);
    px(bx + 1, cy - BARRA + 1, 1, BARRA * 2 + 1, '#0a0e11');
    px(bx, cy - BARRA, 1, BARRA * 2 + 1, armado ? PERFECTO.COL : P.accent);
  }
  ctx.restore();
  }
}
/** …y LA MIRA DE SOLTÁ, la verde que titila: la misma en los dos lados. */
export function miraSuelta(cx, cy, a) {
  // (25/12, el modo daltonico) celeste, y con dibujo: cuatro flechas que se cierran sobre el blanco
  if (DAL.on) { const r = drawMiraBrillo(cfg.mira, cx, cy, 22, (perfectoLate() ? 1 : 0.75) * a, DAL_COL.solta, DAL_COL.soltaNucleo); flechasSolta(cx, cy, 12, a, performance.now() / 1000); return r; }
  return drawMiraBrillo(cfg.mira, cx, cy, 22, (perfectoLate() ? 1 : PERFECTO.BAJA) * a, PERFECTO.COL, PERFECTO.NUCLEO);
}
/** LA MISMA REGLA Y LA MISMA MIRA SOBRE UN BLANCO DE LAS ISLAS (25/12): `m` = islas.js `miraBomba()`, (x, y) = el blanco en pantalla. Aparece a la
 *  misma distancia que la del pasillo. */
export function drawMiraIslas(m, x, y) {
  const armado = m.est === 2, a = armado ? 1 : Math.max(0, Math.min(1, (EJES.ASOMA - Math.abs(m.falta)) / 60)); if (a <= 0) return;
  const cx = Math.round(x), cy = Math.round(y);
  reglaSuelta(cx, cy, armado, m.falta, m.est === 1, a);
  if (armado) miraSuelta(cx, cy, a);
}
function ejesSuelta(h, vis) {
  if (blanco.z > BL.VISIBLE_Z || blanco.z < PZ) return;
  const armado = !!h.listo;
  // (solo cerca: desde ASOMA antes de la ventana, con fundido; si te pasaste de cerca se va igual)
  const fd = armado ? 1 : h.ejeD > 0 ? Math.max(0, Math.min(1, (EJES.ASOMA - h.ejeD) / 60)) : Math.max(0, Math.min(1, (EJES.ASOMA + h.ejeD) / 60));
  const apM = vis * fd * Math.min(1, 3 * Math.max(0, (BL.VISIBLE_Z - blanco.z) / (BL.VISIBLE_Z - BL.APARECE_Z)));
  if (apM <= 0) return;
  const z = zVista(blanco.z);
  const s = proj(BL.X, blanco.base, z);
  const bot = s.y + 1, top = Math.min(bot - 8, proj(BL.X, blanco.base + altoEn(BL.X) * 0.55, z).y);
  const cx = Math.round(s.x), cy = Math.round((top + bot) / 2);   // (el mismo centro que la mira)
  reglaSuelta(cx, cy, armado, h.ejeD, h.previa, apM);
  // EN TIERRA, el costado sigue con su flecha (el casco del buque cruza el pasillo entero; la explanada no)
  if (h.lado) {
    const { LARGO } = EJES; ctx.save(); ctx.globalAlpha = apM;
    flechaLado(h.lado > 0 ? cx - LARGO - 4 : cx + LARGO + 4, cy, 1, 'blanco', h.lado);
    ctx.restore();
  }
}

/** EL SEMAFORO DE LA SUELTA (21/11, el autor: "no queda claro cuando y como es el momento en donde hay que lanzar la
 *  bomba"; "el borde corchete verde confunde"; "no tenes forma de medir segundos"). Arriba al medio, con su titulo:
 *  RECORRIDO DE BOMBA y tres luces. Lo que dice cada una no pide medir nada:
 *    ROJO      lejos todavia (o fuera de altura: la palabra dice SUBI o BAJA)
 *    AMARILLO  ya llega: preparate (la PREVIA, BL.PREVIA_S antes de la ventana)
 *    VERDE     ¡SOLTA! — soltar AHORA pega armada (`listo`, el mismo dato que la mira y el tablero)
 *  y si la ventana se fue sin soltar, ROJO con TARDE. */
// (a la derecha y debajo del horizonte: arriba al medio lo pisaban los carteles — OTRA PASADA, TOMA DISTANCIA)
export const SEMAFORO = { x: W - 84, y: 108, w: 64, h: 30 };   // (en coordenadas de mundo; el foco del tutorial)
function semaforo(h, forzar) {
  if (!forzar && blanco.z < PZ) return;
  const est = h.listo ? 2 : h.tarde ? -1 : h.alt ? 0 : h.previa ? 1 : 0;
  const txt = h.listo ? T('semSolta') : h.tarde ? T('semTarde') : h.alt < 0 ? T('semBaja') : h.alt > 0 ? T('semSubi')
    : h.previa ? T('semPrepara') : T('semLejos');
  const late = Math.floor(performance.now() / 160) % 2 === 0;
  const cx = SEMAFORO.x + SEMAFORO.w / 2, y = SEMAFORO.y, LW = SEMAFORO.w, LH = SEMAFORO.h;
  ctx.save();
  ctx.globalAlpha = 0.9; ctx.fillStyle = '#070b0f'; ctx.fillRect(cx - LW / 2, y, LW, LH);
  ctx.globalAlpha = 1; ctx.strokeStyle = est === 2 ? VERDE_SUELTA : '#5d6a71'; ctx.lineWidth = 1;
  ctx.strokeRect(cx - LW / 2 + 0.5, y + 0.5, LW - 1, LH - 1);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 6px monospace'; ctx.fillStyle = P.dim;
  ctx.fillText(T('semTitulo'), cx, y + 6);
  // las tres luces: apagadas oscuras, la del estado prendida (la verde late con el tablero)
  const luces = [['#ff4a3a', '#3a1512'], ['#ffcf3a', '#3a3112'], [VERDE_SUELTA, '#123a18']];
  luces.forEach(([on, off], i) => {
    const prende = i === Math.max(0, est) && !(i === 2 && !late);
    ctx.fillStyle = prende ? on : off;
    ctx.beginPath(); ctx.arc(cx - 14 + i * 14, y + 15, 4, 0, Math.PI * 2); ctx.fill();
  });
  ctx.font = 'bold 7px monospace';
  ctx.fillStyle = est === 2 ? VERDE_SUELTA : est === 1 ? '#ffcf3a' : '#ff6a5a';
  ctx.fillText(txt, cx, y + 25);
  ctx.restore();
}

/** LA MIRA SOBRE EL BUQUE: la MISMA que usa el avion — la que cada uno eligio en OPCIONES
 *  (`cfg.mira`)— un poco mas grande y en verde. Decirlo con la mira y no con una palabra es
 *  decirlo en el idioma que el jugador viene leyendo todo el vuelo: la mira encima de algo
 *  significa "esto es el blanco, ahora". */
function mira(vis, perfecto) {
  if (blanco.z > BL.VISIBLE_Z || blanco.z < PZ) return;
  const z = zVista(blanco.z);
  const s = proj(BL.X, blanco.base, z);
  // la MISMA caja que `corchetes` — misma proyeccion, mismo top, mismo bot— en vez de a ojo: el
  // dia que los corchetes se muevan, la mira se muda con ellos.
  const bot = s.y + 1, top = Math.min(bot - 8, proj(BL.X, blanco.base + altoEn(BL.X) * 0.55, z).y);
  // EL LATIDO DEL TABLERO, el mismo reloj que los corchetes, el altimetro y el estante: o el
  // rincon se lee como tres avisos distintos. Va en el ALFA y no en el color porque la mira es un
  // dibujo tenido de un solo tono: apagarla a medias late igual y no la despinta.
  const late = Math.floor(performance.now() / 160) % 2 === 0;
  // MIRA_SIZE del avion es 17: 22 es "un poco mas grande" sin taparle el casco que hay que ver.
  if (perfecto && !run.seLock) { miraSuelta(s.x, Math.round((top + bot) / 2), vis); return; }
  if (!run.seLock) drawMira(cfg.mira, s.x, Math.round((top + bot) / 2), 22, (late ? 1 : 0.55) * vis, VERDE_SUELTA);   // (lockeado la pone `corchetes`)
}


/** LA CUENTA ATRAS, ENCIMA DEL BUQUE (pedido del autor, 26/9/2026). `c` son los segundos que faltan
 *  para que la ventana se abra, y 0 es que YA esta abierta. Ver BL.VENTANA en data/blanco.js para
 *  que es y, sobre todo, para que NO es: la ventana no se agranda, lo que se estira es el aviso.
 *
 *  VA DONDE MIRAS Y NO EN UN RINCON. El momento de soltar se decide mirando el buque —no el
 *  tablero—, asi que el numero se dibuja pegado a la flecha que ya apunta ahi. Es la misma razon
 *  por la que los corchetes abrazan el casco en vez de vivir en la cabina.
 *
 *  3, 2, 1 — y despues YA. Se redondea HACIA ARRIBA para que el ultimo numero visible sea el 1 y
 *  no un 0 que se lee como "ya fue": mientras veas un numero, todavia es temprano. */
function cuentaAtras(c) {
  if (blanco.z > BL.VISIBLE_Z || blanco.z < PZ) return;
  const z = zVista(blanco.z);
  const s = proj(BL.X, blanco.base, z);
  // ADENTRO DE LOS CORCHETES (pedido del autor, 26/9), y por eso la caja se calcula IGUAL que en
  // `corchetes` — misma proyeccion, mismo `top`, mismo `bot`— en vez de a ojo: el dia que los
  // corchetes se muevan, el numero se muda con ellos.
  const bot = s.y + 1, top = Math.min(bot - 8, proj(BL.X, blanco.base + altoEn(BL.X) * 0.55, z).y);
  const y = Math.round((top + bot) / 2);
  // EL LATIDO DEL TABLERO, el mismo reloj: la cuenta, los corchetes, el altimetro y el estante
  // titilan JUNTOS o el rincon se lee como cuatro avisos distintos (ver `corchetes`).
  const late = Math.floor(performance.now() / 160) % 2 === 0;
  // LA MIRA, TODO EL CONTEO (pedido del autor, 26/9): "el conteo permite disparar, asi que durante
  // el conteo la mira debe estar; cuando termina el conteo ya paso". Es la MISMA que usa el avion
  // —la que cada uno eligio en OPCIONES, `cfg.mira`— un poco mas grande y en verde. Decirlo con la
  // mira y no con una palabra es decirlo en el idioma que el jugador viene leyendo todo el vuelo:
  // la mira encima de algo significa "esto es el blanco, ahora".
  // MIRA_SIZE del avion es 17: 22 es "un poco mas grande" sin taparle el casco que hay que ver. El
  // latido va en el ALFA y no en el color porque la mira es un dibujo tenido de un solo tono:
  // apagarla a medias late igual y no la despinta.
  if (run.seLock) miraLock(s.x, y, late ? 1 : 0.75);
  else drawMira(cfg.mira, s.x, y, 22, late ? 1 : 0.55, VERDE_SUELTA);
  // …Y EL NUMERO ADENTRO. El cuerpo sale de la caja, asi que crece con el buque igual que los
  // corchetes que lo contienen: piso de 7 para que de lejos se siga leyendo —ahi la caja mide 8 px
  // de alto— y techo de 13 para no tapar el casco.
  const cuerpo = Math.max(7, Math.min(13, Math.round((bot - top) * 0.9)));
  ctx.font = 'bold ' + cuerpo + 'px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const txt = String(Math.max(1, Math.ceil(c)));
  // sombra dura de un pixel: el numero cae sobre el casco, que es gris acero, y sin esto se pierde
  // justo cuando mas se lo mira
  ctx.fillStyle = '#0a0e11';
  ctx.fillText(txt, s.x + 1, y + 1);
  ctx.fillStyle = late ? '#b6ffb0' : VERDE_SUELTA;
  ctx.fillText(txt, s.x, y);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}


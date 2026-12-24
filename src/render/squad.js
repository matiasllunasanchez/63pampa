// RENDER DEL ESCUADRON: la formacion del despegue (y su salida de plano) y la sobreimpresion
// de la cinematica del relevo. La logica vive en systems/squad.js; los puestos de la formacion
// y los tiempos, en core/squad.js.
//
// OJO con los dos espacios de coordenadas (ver render/ctx.js): drawFormation dibuja EN EL MUNDO
// (480x270, la llaman junto a drawPlane) y drawRelevo en la GRILLA DE DISEÑO (320x180, la llaman
// dentro del ctx.scale(U) de las pantallas). Por eso los alias DW/DH de abajo.

import { dibujaHoja } from './cuadro.js';
import { bocaNueva } from './aviones_nuevos.js';
import { ctx, px, DW, DH, PZ, U } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { proj } from '../core/fx.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { PLANES, SHEET_FW, SHEET_FH, SHEET_NF } from '../data/planes.js';
import { tobera, llama, PLANE_SCALE, drawGear, drawTren, drawShadow, navLuces } from './plane.js';
import { drawBorde } from './borde.js';
import { ANCLAS } from '../data/anclas.js';
import { drawSquadPips, cajaAviso } from './hud.js';
import { formationSlots, detras, RELEVO_WRECK, RELEVO_DUR, puestoFormacion } from '../core/squad.js';
import { pilotName, planeName, rosterActive, fallenPos } from '../systems/squad.js';
import { skinOf } from '../data/skins.js';
import { apellidoDe } from '../data/apellidos.js';
import { mezclaHd, encimaHd } from './hojaHd.js';
import { iconoEn } from './iconos.js';
import { SENAS } from '../data/blanco.js';
import { SALIDA, GESTO_T } from '../data/senales.js';
import { pose } from '../core/senales.js';
import { motorPista, salidaAire } from '../data/fallas_momento.js';
import { drawCasco } from './piezas_avion.js';
import { avionRoto } from './avion_roto.js';   // (23/12, UPGRADE: el que choca se parte por donde pego)
import { fuegoPegado, copo, explosionNueva } from './explosion_nueva.js';

/** La formacion detras del lider. `exit` = null durante el despegue; 0..1 durante la salida de
 *  plano (al CONTROL LIBRE: aceleran, crecen y pasan al costado de la camara — "te siguen ahi
 *  atras aunque no los veas"). Fuera de esos dos momentos NO se dibuja nunca: en vuelo seria
 *  un costo de render que no aporta y taparia el juego. */
/** La hoja de sprite que le toca al numeral `idx`: con roster (campaña y pruebas) y en el A-4, la
 *  SKIN de ese Fiel; si no, la VARIANTE de escuadron de ese numeral (data/planes.js, `variantes`: el
 *  numeral 0 vuela la de siempre). Devolver la generica no es un caso de error — el build web puede descartar las
 *  skins y las variantes por el limite de tamaño. */
function hojaDe(pl, idx) {
  const sk = rosterActive() ? skinOf(pilotName(idx), pl) : null;
  if (sk) return sk.sheetImg;
  const v = !sk && idx > 0 && pl.variantes ? pl.variantes[(idx - 1) % pl.variantes.length] : null;
  if (v && v.complete && v.naturalWidth) return v;
  return pl.sheetOk ? pl.sheetImg : null;
}

/** UN AVION EN VUELO, suelto (25/11: los A-4C que pasan detras del Exocet en EL INVINCIBLE, render/pulso.js): el avion
 *  `key` en (x, y, z) del mundo, alabeado `bank` (-1..1), con su tobera. Sin tren ni luces. */
/** `pose` (13/12, el autor: los A-4C de la escolta "muy rectos o estaticos, quiero que se muevan como mi propio avion"):
 *  `{ bank, pitch }` CON LA CONVENCION DEL JUGADOR (render/plane.js: bank +1 = ala derecha abajo, pitch 0,7 = 14° de
 *  trompa arriba) y con la HOJA FINA del jugador (13 alabeos x 9 cabeceos). Sin `pose`, como siempre: la base nivelada y
 *  `bank` con su signo de antes (el que usan el Super Etendard, el Learjet y los Dagger). */
const FINO_NF_V = 13, FINO_GRADOS_V = [14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14];
/** EL TONEL DE LOS COMPAÑEROS (13/12, el autor: "no giran sobre su eje como con el stick derecho"): cada tanto, cada uno da
 *  una vuelta entera sobre su eje a la velocidad del rolido libre del jugador (core/horizon.js FREE_ROLL_V: ~1,1 s la
 *  vuelta), para un lado o para el otro. Puro del reloj `t` y del puesto `i` (nunca dos a la vez ni al mismo ritmo).
 *  Devuelve los grados de giro a sumar (0 fuera del tonel). */
export const TONEL_COMPA = { DUR: 1.1, CADA: 5.5, PASO: 1.7, DESDE: 2.5 };
export function tonelCompa(t, i) {
  const T0 = TONEL_COMPA, per = T0.CADA + i * T0.PASO, tt = t - T0.DESDE - i * 1.9;
  if (tt < 0) return 0;
  const ciclo = Math.floor(tt / per), u = (tt - ciclo * per) / T0.DUR;
  if (u >= 1) return 0;
  const dir = (ciclo + i) % 2 ? 1 : -1;
  return dir * 360 * u * u * (3 - 2 * u);
}
export function drawAvionVuelo(key, x, y, z, bank = 0, pose = null) {
  const pl = PLANES.find(p => p.key === key);
  if (!pl || !pl.sheetOk || z < 3.8) return;
  const kRef = proj(0, 0, PZ).k, s = proj(x, y, z);
  if (!(s.k > 0)) return;
  const f = s.k / kRef, k2 = pl.px || 1;
  const fina = !!(pose && pl.sheet5Ok && ANCLAS.fino);
  // EN EL TONEL, LA HOJA 8 DEL JUGADOR (la vuelta entera cada 10°, con los nueve cabeceos de la fina): grados + = ala
  // derecha abajo, como el alabeo del jugador
  const h8 = pose && pose.giro && pl.sheet8Ok && pl.sheet8Img.naturalWidth >= 36 * SHEET_FW * k2 && pl.sheet8Img.naturalHeight >= 9 * SHEET_FH * k2;
  let col, row, img = pl.sheetImg, AN = ANCLAS.base;
  if (h8) {
    const ang = Math.max(-1, Math.min(1, pose.bank || 0)) * 60 + pose.giro, g = 14 * Math.max(-1, Math.min(1, (pose.pitch || 0) / 0.7));
    col = ((Math.round(ang / 10) % 36) + 36) % 36;
    row = FINO_GRADOS_V.reduce((m, v, i) => Math.abs(v - g) < Math.abs(FINO_GRADOS_V[m] - g) ? i : m, 0);
    const sx = col * SHEET_FW * k2, sy = row * SHEET_FH * k2, sw = SHEET_FW * k2, sh = SHEET_FH * k2;
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    if (!Number.isFinite(s.x + s.y + w + h)) return;
    const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
    dibujaHoja(ctx, pl.sheet8Img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
    encimaHd(pl.sheet8Img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h, mezclaHd(w, k2));
    drawBorde(ctx, pl.sheet8Img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
    if (!pl.sinTobera && bocaNueva(ctx)) tobera(0, 0, llama(), w / 84 * 2.4, true);   // UPGRADE
    ctx.imageSmoothingEnabled = smooth;
    return;   // (sin tobera, como el tonel del jugador)
  }
  if (fina) {
    const b = Math.max(-1, Math.min(1, pose.bank || 0)), g = 14 * Math.max(-1, Math.min(1, (pose.pitch || 0) / 0.7));
    col = Math.round((1 - b) / 2 * (FINO_NF_V - 1));
    row = FINO_GRADOS_V.reduce((m, v, i) => Math.abs(v - g) < Math.abs(FINO_GRADOS_V[m] - g) ? i : m, 0);
    img = pl.sheet5Img; AN = ANCLAS.fino;
  } else {
    if (pose) bank = -(pose.bank || 0);
    col = Math.max(0, Math.min(SHEET_NF - 1, Math.round((SHEET_NF - 1) / 2 * (1 + bank)))); row = 1;
  }
  const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
  if (!Number.isFinite(s.x + s.y + w + h)) return;
  const sx = col * SHEET_FW * k2, sy = row * SHEET_FH * k2, sw = SHEET_FW * k2, sh = SHEET_FH * k2;
  const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  dibujaHoja(ctx, img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
  encimaHd(img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h, mezclaHd(w, k2));
  drawBorde(ctx, img, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
  const tb = AN.tob[row] && AN.tob[row][col];
  if (tb && !pl.sinTobera) { ctx.save(); ctx.translate(s.x, s.y); tobera(tb[0] * w, tb[1] * h, llama(), w / 84 * 2.4); ctx.restore(); }
  ctx.imageSmoothingEnabled = smooth;
}

/** EL COMPAÑERO EN LA OTRA MANGUERA (systems/chancha.js `compaCarga`, 25/11): entra desde atras —detras de la camara,
 *  abajo y abierto hacia su lado— hasta la canasta de la Chancha que no usas, y al soltarte vuelve para atras por el
 *  mismo camino. Es el numeral que te sigue en la fila, con su pintura; nivelado, con la tobera como la tuya. */
/** EL BAMBOLEO DEL COMPAÑERO EN LA CANASTA (13/12): metros de vaiven de costado y de alto (chicos: la sonda no sale de la
 *  canasta), alabeo y cabeceo del vaiven (en la escala de la pose: 1 = a fondo), la sacudida de la turbulencia y cuanto
 *  se inclina al entrar o salir de costado. */
export const COMPA_BAMBOLEO = { X: 0.12, Y: 0.08, BANK: 0.1, PITCH: 0.08, TURB: 0.05, ENTRA: 0.35 };
export function drawCompaChancha(selPlane, c) {
  const pl = PLANES[selPlane];
  if (!c || !pl) return;
  const u = c.k * c.k * (3 - 2 * c.k);                        // suave en las dos puntas
  // (13/12, el autor: "el compañero en la otra manguera esta completamente quieto y rigido; deberia moverse como mi avion
  // y bambolearse un poco"): un vaiven chico —lo justo para no salirse de la canasta—, la sacudida de la turbulencia y,
  // al entrar y al salir, el alabeo hacia donde se mueve (la pose con la convencion del jugador, como la escolta)
  const t = performance.now() / 1000, CB = COMPA_BAMBOLEO;
  const dx = Math.sin(t * 0.9) * CB.X + Math.sin(t * 2.3 + 1) * CB.X * 0.4, dy = Math.sin(t * 1.3 + 2) * CB.Y;
  const du = 6 * c.k * (1 - c.k);                             // cuanto se esta moviendo (0 quieto en la canasta)
  const bank = Math.max(-1, Math.min(1, -c.lado * du * CB.ENTRA + Math.cos(t * 0.9) * CB.BANK
    + Math.sin(t * 6.1) * CB.TURB + Math.sin(t * 3.7 + 0.5) * CB.TURB * 0.6));
  const pitch = Math.cos(t * 1.3 + 2) * CB.PITCH + Math.sin(t * 5.3) * CB.TURB * 0.5 + du * 0.15;
  const x = c.x + c.lado * 7 * (1 - u) + dx * u, y = c.y - 3 * (1 - u) + dy * u, z = c.z - (c.z - 1.5) * (1 - u);
  if (z < 3.8) return;                                        // todavia (o ya) detras de la camara
  const kRef = proj(0, 0, PZ).k, s = proj(x, y, z), f = s.k / kRef;
  let hoja = hojaDe(pl, detras(run, 1));
  if (!hoja) return;
  // con la pintura de siempre, la HOJA FINA del jugador (13 alabeos x 9 cabeceos); con skin o variante, la base (9 x 3)
  const fina = hoja === pl.sheetImg && pl.sheet5Ok && ANCLAS.fino;
  let col, row, AN = ANCLAS.base;
  if (fina) {
    const g = 14 * Math.max(-1, Math.min(1, pitch / 0.7));
    col = Math.round((1 - bank) / 2 * (FINO_NF_V - 1));
    row = FINO_GRADOS_V.reduce((m, v, i) => Math.abs(v - g) < Math.abs(FINO_GRADOS_V[m] - g) ? i : m, 0);
    hoja = pl.sheet5Img; AN = ANCLAS.fino;
  } else {
    col = Math.max(0, Math.min(SHEET_NF - 1, Math.round((SHEET_NF - 1) / 2 * (1 - bank)))); row = 1;
  }
  const k2 = pl.px || 1;
  const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
  const smooth = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  const sx = col * SHEET_FW * k2, sy = row * SHEET_FH * k2, sw = SHEET_FW * k2, sh = SHEET_FH * k2;
  drawShadow(x, y, z, f, { pk: pl.key, img: hoja, sx, sy, sw, sh, w, h });
  dibujaHoja(ctx, hoja, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
  encimaHd(hoja, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h, mezclaHd(w, k2));
  drawBorde(ctx, hoja, sx, sy, sw, sh, s.x - w / 2, s.y - h / 2, w, h);
  const tb = AN.tob[row] && AN.tob[row][col];
  if (tb && !pl.sinTobera) { ctx.save(); ctx.translate(s.x, s.y); tobera(tb[0] * w, tb[1] * h, llama(), w / 84 * 2.4); ctx.restore(); }
  ctx.imageSmoothingEnabled = smooth;
}

/** UN AVION ESTACIONADO al costado de la pista del despegue (23/11, el autor: "aviones estacionados alrededor nomas…
 *  en pasillo solo de relleno"): el avion `key` en (x, y, z) del mundo (z desde la camara), quieto, nivelado y con el
 *  tren abajo — el mismo sprite, tren y sombra que la formacion, sin tobera ni luces (esta apagado). */
export function drawEstacionado(key, x, y, z) {
  const pl = PLANES.find(p => p.key === key);
  if (!pl || z < 3.8) return;
  const s = proj(x, y, z), f = s.k / proj(0, 0, PZ).k;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  const hoja = pl.sheetOk ? pl.sheetImg : null, col = (SHEET_NF - 1) / 2, row = 1;
  const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
  drawShadow(x, y, z, f, hoja && { pk: pl.key, img: hoja, sx: col * SHEET_FW * (pl.px || 1), sy: row * SHEET_FH * (pl.px || 1), sw: SHEET_FW * (pl.px || 1), sh: SHEET_FH * (pl.px || 1), w, h });
  if (!drawTren(pl, 1, col, row, s.x - w / 2, s.y - h / 2, w, h)) { ctx.save(); ctx.translate(s.x, s.y); drawGear(1, U * f); ctx.restore(); }
  if (hoja) dibujaHoja(ctx, hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), s.x - w / 2, s.y - h / 2, w, h, 0);   // (0: el motor apagado)
  ctx.imageSmoothingEnabled = smooth;
}

/** LOS QUE DESPEGAN CON VOS, EN EL AIRE (13/12): desde que altura (m) empiezan a moverse y en cuantos m llegan a todo;
 *  vaiven (m), alabeo y cabeceo (escala de la pose, 1 = a fondo) y la sacudida de la turbulencia. */
export const DESP_POSE = { DESDE: 2, RAMPA: 6, X: 0.5, Y: 0.25, BANK: 0.22, PITCH: 0.1, TURB: 0.06 };
/** ¿La formacion acompaña tu cabeceo? Solo rodando de verdad o ya en el aire (13/12, el autor via DEMO: "parado en la
 *  pista, si toco ARRIBA los de al lado tambien levantan la trompa" — solo mira arriba el tuyo). `RODANDO` en las unidades
 *  de run.spd (parado = 0). */
export const CABECEO_FILA = { RODANDO: 30, ALTO: 1.5 };
const cabeceaFila = () => plane.pitch > 0.33 && ((run.spd || 0) > CABECEO_FILA.RODANDO || plane.y > CABECEO_FILA.ALTO);
/** UNA BOCANADA del motor que se ahoga (23/12): gris claro con su sombra abajo, en pixeles enteros, que crece y se deshace. */
export function humoMotor(q, alfa = 1) {
  const s = proj(q.x, q.y, q.z), u = q.chunkT / q.vida, R = Math.min(26, (q.r0 + (q.r1 - q.r0) * Math.sqrt(u)) * s.k);
  if (!(s.k > 0) || R < 0.5) return;
  const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alfa * 0.8 * (1 - u * u) * Math.min(1, Math.max(0, (q.z - 2.5) / 3));
  // EL HUMO DE LAS EXPLOSIONES NUEVAS (23/12, el autor: "y el humo mas real, usa la tecnica de las explosiones de hoy"): las bocanadas simuladas en
  // Blender, con la luz de este cielo (render/explosion_nueva.js copo). Sin la hoja, los discos de siempre
  if (explosionNueva()) {
    ctx.save(); copo(s.x, s.y, R * 2.7, 1, Math.floor(q.ph * 1000), Math.min(1, ctx.globalAlpha * 1.15), false); ctx.restore();
    ctx.globalAlpha = a0; return;
  }
  // DE NOCHE (23/12): mas claro y mas lleno, que se vea contra la pista; es humo iluminado por la pista, sin brillo propio
  const nz = (run.lucesK || 0) > 0.3, C = nz ? ['#b4bcc2', '#e2e7ea', '#ffffff'] : ['#777d82', '#a9afb2', '#c9cdcd'];
  if (nz) ctx.globalAlpha = Math.min(1, ctx.globalAlpha * 1.2);
  const disco = (cx, cy, r, c) => { ctx.fillStyle = c; for (let j = -Math.ceil(r); j <= r; j++) { const w = Math.sqrt(Math.max(0, r * r - j * j)); if (w > 0.3) ctx.fillRect(Math.round(cx - w), Math.round(cy + j), Math.round(w * 2), 1); } };
  const dx = Math.cos(q.ph) * R * 0.45, dy = Math.sin(q.ph) * R * 0.3;
  disco(s.x, s.y, R, C[0]); disco(s.x + dx, s.y + dy - R * 0.2, R * 0.75, C[0]);
  disco(s.x - R * 0.12, s.y - R * 0.22, R * 0.72, C[1]); disco(s.x + dx - R * 0.1, s.y + dy - R * 0.45, R * 0.45, C[2]);
  ctx.globalAlpha = a0;
}
export function drawFormation({ selPlane, exit, extras }) {
  const pl = PLANES[selPlane];
  const slots = formationSlots(run.squad);
  // los puestos son los que SIGUEN EN LA FILA (core/squad.js): con cambio de piloto no tienen por
  // que ser los numerales de al lado del que vuela
  const kRef = proj(0, 0, PZ).k;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  // los puestos vienen ordenados de mas lejano (rank 1, z mayor) a mas cercano: pintor correcto
  for (let i = 0; i < slots.length; i++) {
    // el puesto sale de core/squad.js: el polvo del carreteo (game.js) usa el MISMO, o el dibujo
    // y lo que levanta se separan el dia que alguien mueva la formacion.
    const pu = puestoFormacion(slots, i, plane.x, plane.y, run.t);
    let z = PZ + pu.dz;
    let x = pu.x;
    let y = pu.y;
    // LOS QUE NO DESPEGAN (23/12, data/fallas_momento.js; run.tierra lo arma game.js): prenden, tosen, se apagan y quedan en la pista,
    // y el mundo se los lleva hacia atras. Sin nadie en tierra, todo como siempre
    const tz = run.tierra && run.tierra.orden ? run.tierra : null, num = tz ? tz.orden[1 + i] : detras(run, 1 + i), falla = !!tz && tz.ns.includes(num);
    const u = falla ? tz.u[num] : null, quieto = !!u;   // (desde que tose o se queda: antes rueda como los demas)
    const motor = tz ? motorPista(tz, num) : null, mal = falla && tz.marcas[num] !== undefined, aire = quieto && u.aire;
    let alabeo = 0;
    if (aire) {   // SE VUELVE EN VUELO: humea en su puesto, se abre para su lado y sale de cuadro. Nunca hacia el medio
      const v = salidaAire(u.tau), lado = Math.sign(slots[i].dx || 1);
      if (v.fin) { for (const q of tz.humo) if (q.n === num) humoMotor(q); continue; }
      x += lado * v.x; y += v.y; alabeo = lado * v.alabeo;
    } else if (quieto) {
      const p0 = u.p || (u.p = { x, y: Math.max(0.8, y), dz: pu.dz });   // (su linea queda fija: frena derecho; si ya se habia despegado, apoya)
      p0.y = Math.max(0.8, p0.y - 0.03);
      x = p0.x; y = p0.y; z = PZ + p0.dz - u.atras;
      tz.pos[num] = { x, y, z };
      if (z < 3.8) { for (const q of tz.humo) if (q.n === num) humoMotor(q); continue; }
    } else if (falla && tz.forma[num] === 'aire' && exit !== null && exit !== undefined) {   // (todavia sano: aguanta en su puesto)
    } else if (exit !== null && exit !== undefined) {
      z -= exit * exit * 11;               // se vienen encima (crecen): pasan el plano de camara
      y += exit * 2.4;                     // levantan un poco al pasar
      x += Math.sign(slots[i].dx || 1) * exit * 5;   // se abren: nadie atraviesa al jugador
      if (z < 3.8) continue;               // ya quedo detras de la camara
    }
    if (tz) tz.pos[num] = { x, y, z };
    const s = proj(x, y, z);
    const f = s.k / kRef;
    // LA SOMBRA, LA MISMA QUE LA TUYA. Es el dibujo de render/plane.js llamado con la escala de
    // ESTE companero, por el mismo motivo que el tren de abajo. Antes era una sombra propia —una
    // sola barra, alfa fijo y APAGADA por encima de y=6— asi que los companeros la perdian justo
    // al levantar mientras el lider seguia con la suya: cinco aviones despegando y uno solo
    // atado al suelo.
    // EL TREN, EL MISMO QUE EL TUYO. Despegan con vos: si vos tenes las ruedas afuera, ellos
    // tambien, y se recogen a la par. Es el dibujo de render/plane.js llamado con la escala de
    // ESTE companero (U * f, porque aca se dibuja en pixeles de mundo y cada uno esta a otra
    // distancia), no una copia — dos rutinas de rueda serian un escuadron con dos aviones
    // distintos, y la que no se mira se pudre.
    //
    // Va ANTES del sprite por la misma razon que en el lider: la pata nace adentro del ala y
    // solo tiene que verse lo que asoma por debajo.
    // El TREN HORNEADO (drawTren, 9/10) con el mismo cuadro y rectangulo que el sprite; sin la capa,
    // el dibujado de siempre.
    const hoja = hojaDe(pl, num);
    const col = Math.round((SHEET_NF - 1) / 2 * (1 - alabeo * 0.75));   // nivelados: la formacion no banquea (salvo el que se vuelve)
    const row = !quieto && cabeceaFila() ? 0 : 1;        // pero acompañan el cabeceo del lider (rodando o en el aire)
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    // (la sombra, con la silueta de ESTE compañero — 11/12, data/sombra.js)
    drawShadow(x, y, z, f, hoja && { pk: pl.key, img: hoja, sx: col * SHEET_FW * (pl.px || 1), sy: row * SHEET_FH * (pl.px || 1), sw: SHEET_FW * (pl.px || 1), sh: SHEET_FH * (pl.px || 1), w, h });
    const tren = quieto && !aire ? 1 : run.gear;
    if (!drawTren(pl, tren, col, row, s.x - w / 2, s.y - h / 2, w, h)) {
      ctx.save();
      ctx.translate(s.x, s.y);
      drawGear(tren, U * f);
      ctx.restore();
    }
    if (hoja) {
      dibujaHoja(ctx, hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1),
        s.x - w / 2, s.y - h / 2, w, h);
      // la hoja de cerca fundida encima, como el lider (render/hojaHd.js)
      encimaHd(hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1),
        s.x - w / 2, s.y - h / 2, w, h, mezclaHd(w, pl.px));
      // LOS MISMOS BRILLOS QUE EL TUYO (autor, 3/10): la luz de borde del contraluz y la tobera al
      // rojo. Son las funciones del lider, no copias — con la escala de ESTE compañero y con la
      // intensidad de tu tobera, porque despegan a la par. Se van con la formacion al CONTROL LIBRE.
      drawBorde(ctx, hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), s.x - w / 2, s.y - h / 2, w, h);
      const tb = ANCLAS.base.tob[row] && ANCLAS.base.tob[row][col];
      if (tb && !pl.sinTobera) { ctx.save(); ctx.translate(s.x, s.y); tobera(tb[0] * w, tb[1] * h, mal ? motor.luz : motor ? Math.max(llama(), motor.luz) : llama(), w / 84 * 2.4); ctx.restore(); }
      // LAS LUCES DE TODA LA ESCUADRILLA EN EL DESPEGUE, SI ES DE NOCHE (13/11, el autor: "que las luces se
      // muestren en todo el escuadron durante el despegue, siempre que sea de noche"): las mismas del lider
      // (render/plane.js navLuces), en las puntas medidas de esta pose y a la escala de este compañero
      const tp = ANCLAS.base.tips[row] && ANCLAS.base.tips[row][col];
      // (EN la punta, sin el TIP_OUT de la estela: ese la saca afuera del ala a proposito)
      if ((run.lucesK || 0) > 0.02 && tp && !(mal && motor.apagado)) navLuces(s.x + tp[0] * w, s.y + tp[1] * h, s.x + tp[2] * w, s.y + tp[3] * h,
        s.x, s.y, run.lucesK, x, z, f, i * 1.9 + 0.7, [plane.x, PZ]);
    } else if (pl.ready) {
      const w = 76 * PLANE_SCALE * f, h = w * pl.h / pl.w;
      ctx.drawImage(pl.img, s.x - w / 2, s.y - h / 2, w, h);
    }
    if (tz) for (const q of tz.humo) if (q.n === num) humoMotor(q);
  }
  // LOS QUE DESPEGAN CON VOS (`extras`, 23/11): las filas de ATRAS de la formacion, con su propio avion (la hoja base,
  // sin pinturas), al ritmo del resto: el mismo puesto, el mismo tren y la misma salida de plano
  if (extras && extras.length) {
    const lista = [];
    for (const e of extras) { const p2 = PLANES.find(p => p.key === e.plane); if (p2) for (let k = 0; k < e.n; k++) lista.push(p2); }
    const todos = formationSlots(Math.max(1, run.squad) + lista.length), base = Math.max(0, run.squad - 1);
    const pz0 = (slots.length ? Math.min(...slots.map(q => q.dz)) : 0);
    for (let j = 0; j < lista.length; j++) {
      const p2 = lista[j], i = base + j;
      // (una fila mas atras que la ultima de los tuyos, y no encima del lente)
      const sl = { ...todos[i], dz: Math.max(-8.5, pz0 - 1.8 - 1.7 * Math.floor(j / 2)) };
      const pu = puestoFormacion([sl], 0, plane.x, plane.y - 0.4 * (1 + Math.floor(j / 2)), run.t, { fase: j, fila: Math.ceil(Math.max(1, run.squad) / 2) + 1 + Math.floor(j / 2) });
      let z = PZ + pu.dz, x = pu.x, y = pu.y;
      if (exit !== null && exit !== undefined) {
        z -= exit * exit * 11; y += exit * 2.4; x += Math.sign(sl.dx || 1) * exit * 5;
        if (z < 3.8) continue;
      }
      // EN EL AIRE SE MUEVEN COMO VOS (13/12, el autor via DEMO: "que no esten estaticos"): ya levantados, cada uno con su
      // vaiven, el alabeo y el cabeceo que salen de el y la sacudida de la turbulencia, en la hoja fina — como la escolta
      // (render/persec.js). En la pista, nivelados como siempre
      const vuela = Math.max(0, Math.min(1, (plane.y - DESP_POSE.DESDE) / DESP_POSE.RAMPA));
      if (vuela > 0) {
        const t = run.t, ph = j * 2.1;
        x += Math.sin(t * 0.8 + ph) * DESP_POSE.X * vuela; y += Math.sin(t * 1.1 + ph) * DESP_POSE.Y * vuela;
        const bank = (Math.cos(t * 0.8 + ph) * DESP_POSE.BANK + Math.sin(t * 6.3 + ph) * DESP_POSE.TURB) * vuela;
        const pitch = plane.pitch * 0.7 + (Math.cos(t * 1.1 + ph) * DESP_POSE.PITCH + Math.sin(t * 4.9 + ph) * DESP_POSE.TURB * 0.6) * vuela;
        if (p2.sheet5Ok && ANCLAS.fino) {
          const sAir = proj(x, y, z), fA = sAir.k / kRef;
          const wA = SHEET_FW * PLANE_SCALE * fA * (p2.escala || 1), hA = SHEET_FH * PLANE_SCALE * fA * (p2.escala || 1);
          const k2 = p2.px || 1, g = 14 * Math.max(-1, Math.min(1, pitch / 0.7));
          const c5 = Math.round((1 - Math.max(-1, Math.min(1, bank))) / 2 * (FINO_NF_V - 1));
          const r5 = FINO_GRADOS_V.reduce((m, v, i) => Math.abs(v - g) < Math.abs(FINO_GRADOS_V[m] - g) ? i : m, 0);
          const sx = c5 * SHEET_FW * k2, sy = r5 * SHEET_FH * k2, sw = SHEET_FW * k2, sh = SHEET_FH * k2, img = p2.sheet5Img;
          drawShadow(x, y, z, fA, { pk: p2.key, img, sx, sy, sw, sh, w: wA, h: hA });
          if (run.gear > 0.05 && !drawTren(p2, run.gear, (SHEET_NF - 1) / 2, 1, sAir.x - wA / 2, sAir.y - hA / 2, wA, hA)) { ctx.save(); ctx.translate(sAir.x, sAir.y); drawGear(run.gear, U * fA); ctx.restore(); }
          dibujaHoja(ctx, img, sx, sy, sw, sh, sAir.x - wA / 2, sAir.y - hA / 2, wA, hA);
          encimaHd(img, sx, sy, sw, sh, sAir.x - wA / 2, sAir.y - hA / 2, wA, hA, mezclaHd(wA, k2));
          drawBorde(ctx, img, sx, sy, sw, sh, sAir.x - wA / 2, sAir.y - hA / 2, wA, hA);
          const tb = ANCLAS.fino.tob[r5] && ANCLAS.fino.tob[r5][c5];
          if (tb && !p2.sinTobera) { ctx.save(); ctx.translate(sAir.x, sAir.y); tobera(tb[0] * wA, tb[1] * hA, llama(), wA / 84 * 2.4); ctx.restore(); }
          // (17/12: LOS DE ATRAS TAMBIEN, con las puntas de la hoja fina de esta pose — no tenian luces)
          const tpA = ANCLAS.fino.tips && ANCLAS.fino.tips[r5] && ANCLAS.fino.tips[r5][c5];
          if ((run.lucesK || 0) > 0.02 && tpA) navLuces(sAir.x + tpA[0] * wA, sAir.y + tpA[1] * hA, sAir.x + tpA[2] * wA, sAir.y + tpA[3] * hA,
            sAir.x, sAir.y, run.lucesK, x, z, fA, (base + j) * 1.9 + 0.7, [plane.x, PZ]);
          continue;
        }
      }
      const s = proj(x, y, z), f = s.k / kRef;
      const hoja = p2.sheetOk ? p2.sheetImg : null, col = (SHEET_NF - 1) / 2, row = cabeceaFila() ? 0 : 1;
      const w = SHEET_FW * PLANE_SCALE * f * (p2.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (p2.escala || 1);
      drawShadow(x, y, z, f, hoja && { pk: p2.key, img: hoja, sx: col * SHEET_FW * (p2.px || 1), sy: row * SHEET_FH * (p2.px || 1), sw: SHEET_FW * (p2.px || 1), sh: SHEET_FH * (p2.px || 1), w, h });
      if (!drawTren(p2, run.gear, col, row, s.x - w / 2, s.y - h / 2, w, h)) { ctx.save(); ctx.translate(s.x, s.y); drawGear(run.gear, U * f); ctx.restore(); }
      if (!hoja) continue;
      const k2 = p2.px || 1;
      dibujaHoja(ctx, hoja, col * SHEET_FW * k2, row * SHEET_FH * k2, SHEET_FW * k2, SHEET_FH * k2, s.x - w / 2, s.y - h / 2, w, h);
      encimaHd(hoja, col * SHEET_FW * k2, row * SHEET_FH * k2, SHEET_FW * k2, SHEET_FH * k2, s.x - w / 2, s.y - h / 2, w, h, mezclaHd(w, k2));
      drawBorde(ctx, hoja, col * SHEET_FW * k2, row * SHEET_FH * k2, SHEET_FW * k2, SHEET_FH * k2, s.x - w / 2, s.y - h / 2, w, h);
      const tb = ANCLAS.base.tob[row] && ANCLAS.base.tob[row][col];
      if (tb && !p2.sinTobera) { ctx.save(); ctx.translate(s.x, s.y); tobera(tb[0] * w, tb[1] * h, llama(), w / 84 * 2.4); ctx.restore(); }
      // (17/12) las luces de los de atras, en la pista: las mismas puntas medidas que los tuyos
      const tpE = ANCLAS.base.tips[row] && ANCLAS.base.tips[row][col];
      if ((run.lucesK || 0) > 0.02 && tpE) navLuces(s.x + tpE[0] * w, s.y + tpE[1] * h, s.x + tpE[2] * w, s.y + tpE[3] * h,
        s.x, s.y, run.lucesK, x, z, f, (base + j) * 1.9 + 0.7, [plane.x, PZ]);
    }
  }
  ctx.imageSmoothingEnabled = smooth;
}

/** El AVERIADO yendose (campaña, capa de MUNDO): banqueado, cada vez mas chico, rumbo al
 *  horizonte. Verse ir es la mitad de la norma "nadie muere" — sin esto el avion desaparecia
 *  de golpe y el relevo se seguia leyendo como una destruccion (playtest 4/8). */
export function drawFallen({ selPlane, rv }) {
  const pl = PLANES[selPlane];
  const p0 = fallenPos(rv);
  if (p0.z < 3.8) return;   // ya paso el plano de camara: quedo atras, sobrepasado
  const s = proj(p0.x, p0.y, p0.z);
  const f = s.k / proj(0, 0, PZ).k;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  // el que se va es EL QUE CAYO, que el relevo anota (con cambio de piloto no tiene por que ser el
  // numeral anterior al que vuela ahora)
  const hoja = hojaDe(pl, rv.fallen);
  if (hoja) {
    // TAMBALEA: el alabeo oscila alrededor del banqueo de salida y el sprite tirita 1 px —
    // el avion esta ROTO y tiene que verse (playtest 4/8: "mostrar que esta roto")
    // …SALVO EN UN CAMBIO DE PILOTO (rv.cambio): ahi el avion esta sano, y va NIVELADO con un banqueo
    // quieto hacia donde se abre — sin tambaleo ni temblor. Es la diferencia entre "se cae" y "cede
    // el puesto", y es justo lo que el autor no queria ver en cada cambio.
    const mid = (SHEET_NF - 1) / 2;
    const wob = rv.cambio ? 0 : Math.round(Math.sin(rv.t * 10) * Math.min(1.9, 0.6 + rv.t));
    // en el CAMBIO va NIVELADO: frena y queda atras, no vira (un banqueo se leia como un viraje)
    const col = rv.cambio ? mid : Math.max(0, Math.min(SHEET_NF - 1, mid - rv.side * 2 + wob));
    const jx = rv.cambio ? 0 : Math.sin(rv.t * 31) * f * 0.7, jy = rv.cambio ? 0 : Math.cos(rv.t * 27) * f * 0.6;
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    dibujaHoja(ctx, hoja, col * SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), s.x - w / 2 + jx, s.y - h / 2 + jy, w, h);
    // LA LUZ DE BORDE, como cualquier avion en este cielo (autor, 3/10). La tobera NO: solo brilla con
    // poscombustion (regla del 18/8), y el que se retira —roto o cediendo el puesto— no la lleva.
    drawBorde(ctx, hoja, col * SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), s.x - w / 2 + jx, s.y - h / 2 + jy, w, h);
  } else if (pl.ready) {
    const w = 76 * PLANE_SCALE * f, h = w * pl.h / pl.w;
    ctx.drawImage(pl.img, s.x - w / 2, s.y - h / 2, w, h);
  }
  ctx.imageSmoothingEnabled = smooth;
}

/** EL AVION QUE SE PIERDE (core/fx.js `derribar`, 16/10): fuera de la campaña, el tuyo cae en
 *  llamas rolando hasta que revienta. La hoja es la que se venia viendo en vuelo (`look`: el avion
 *  elegido y, con roster, la skin del piloto), nivelada y girada por `roll`. Lo llama el dibujo de los
 *  pedazos (render/world.js): es un pedazo mas del mundo, con su profundidad. */
export function drawDerribado(o) {
  const L = o.look || {};
  const pl = PLANES[L.sel] || PLANES[0];
  if (!pl) return;
  const s = proj(o.x, o.y, o.z);
  const f = Math.min(4, s.k / proj(0, 0, PZ).k);   // (tope: pegado a la camara no tapa la pantalla)
  // LOS RESTOS (8/12, core/fx.js stepArrastre): reventado, el casco queda quemado; en el mar se hunde y lo que queda abajo
  // de la linea del agua no se ve
  const resto = !!o.fin;
  if (!o.seco && drawCasco(o)) { if (!resto && !o.arrastre) fuegoPegado(s.x, s.y, 4 * f, o.t || 0, 3); return; }   // (23/12, UPGRADE: en 3D, con lo que le falta)
  const sk = rosterActive() && L.idx != null ? skinOf(pilotName(L.idx), pl) : null;
  const hoja = sk ? sk.sheetImg : pl.sheetOk ? pl.sheetImg : null;
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.save();
  if (resto) {
    ctx.filter = 'brightness(0.38) saturate(0.4)';
    if (o.hunde) { const agua = proj(o.x, 0, o.z).y; ctx.beginPath(); ctx.rect(s.x - 400, agua - 800, 800, 800); ctx.clip(); }
  }
  ctx.translate(s.x, s.y);
  ctx.rotate(o.roll);
  if (o.roto && hoja) L.hoja = hoja;   // (los pedazos comparten `look`: salen de la misma hoja)
  if (avionRoto(o, f)) { /* dibujado, con lo que le falta */ }
  else if (hoja) {
    const col = (SHEET_NF - 1) / 2;
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    dibujaHoja(ctx, hoja, col * SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), -w / 2, -h / 2, w, h);
  } else if (pl.ready) {
    const w = 76 * PLANE_SCALE * f, h = w * pl.h / pl.w;
    ctx.drawImage(pl.img, -w / 2, -h / 2, w, h);
  }
  ctx.restore();
  ctx.imageSmoothingEnabled = smooth;
  if (!resto && !o.seco && !o.arrastre) fuegoPegado(s.x, s.y, 5.5 * f, o.t || 0, 3);   // (23/12, UPGRADE: cae con el fuego nuevo encima)
}

/** ¿Es un relevo de AVERIADO con chapa? (campaña: nadie muere, el avion vuelve a la base). Ahi el titular
 *  no va arriba en rojo: es el ROTULO del nombre del avion con el aviso en blanco (game.js). */
/** ¿Es un DERRIBO? (el titular de antes era 'X DERRIBADO'). Desde el 6/12 no hay titular: cruza la pantalla el nombre
 *  del que toma el mando, como el cambio de avion de la campaña, con "Proximo piloto toma el mando…" abajo (game.js). */
export const relevoDerribo = rv => !!(rv && !rv.solo && !rv.cambio && !rv.spent && !(rosterActive() && !rv.perdido));
export const relevoAveriado = rv => !!(rv && !rv.solo && !rv.cambio && !rv.spent && !rv.perdido && rosterActive() && planeName(rv.fallen));

/** Sobreimpresion de la cinematica del relevo (grilla de diseño). El texto vive ACA y no en
 *  popups: es informacion de escena, fija mientras dura — un popup se iria flotando. */
export function drawRelevo(rv) {
  // LETTERBOX: dos barras — el lenguaje universal de "esto es cinematica, no perdiste el
  // control por un bug". Finas a proposito: el mundo (los restos, el companero) ES la escena.
  ctx.fillStyle = '#05070add';
  ctx.fillRect(0, 0, DW, 16); ctx.fillRect(0, DH - 16, DW, 16);
  ctx.textAlign = 'center';
  ctx.font = 'bold 8px monospace';
  // en un CAMBIO no hay alarma: el titular va quieto y en acento, no titilando en rojo
  ctx.fillStyle = rv.cambio ? P.accent : Math.sin(rv.t * 12) > 0 ? P.warn : '#7d2f1e';
  // campaña (roster): nadie muere — el avion queda AVERIADO y vuelve a la base (norma 3/8)
  // TRES titulares, no dos: derribado (arcade), averiado (campaña) y — desde RF-15 — SALE DE LA
  // CORRIDA, que es lo que pasa cuando gastaste tu pasada sin que nadie te tocara.
  // TRAS ERRAR LA SUELTA (`solo`) el tuyo ya no esta en escena: el titular es del que toma la pasada
  // EN CAMPAÑA EL CARTEL NOMBRA AL AVION, NO AL PILOTO (pedido del autor 27/9): arriba, chico, el
  // que sale ("GAMBETA PASA ATRAS"); el que ENTRA no va aca abajo sino como ROTULO que cruza la
  // pantalla en letras de fuego, igual que RASANTE (lo dibuja game.js en coordenadas de mundo).
  // Sin comillas (autor: "sacale los piquitos"). Fuera de campaña no hay chapa con nombre y
  // queda el indicativo de siempre, abajo, como antes.
  const nom = i => planeName(i) || apellidoDe(pilotName(i));
  // EL AVERIADO YA NO VA ARRIBA EN ROJO (autor, 4/10): con chapa, su NOMBRE cruza la pantalla como el
  // rotulo del que entra, con "AVERIADO, vuelve a base" en blanco abajo (game.js, `relevoAveriado`)
  if (relevoAveriado(rv)) { /* lo dibuja el rotulo */ }
  // (6/12, el autor: "El cartel de NOMBRE DERRIBADO debe dejar de aparecer; en su lugar poner el nombre del próximo piloto")
  else if (relevoDerribo(rv)) { /* lo dibuja el rotulo: el nombre del que entra */ }
  else if (rv.solo) ctx.fillText(T('pasada_turn', { c: apellidoDe(pilotName(rv.next)) }), DW / 2, 10);
  else {
    // (el SECO que se ve caer —fuera de la campaña— no vuelve a la base: se quedo sin nafta, 16/10)
    const txt = T(rv.cambio ? 'sq_atras' : rv.spent === 'seco' ? (rv.perdido ? 'sq_seco_cae' : 'sq_seco') : rv.spent ? 'sq_spent' : rosterActive() && !rv.perdido ? 'sq_dmg' : 'sq_down', { c: nom(rv.fallen) });
    // QUE NO SE PISE CON LA PLACA DEL ESCUADRON (16/10: con 8 aviones la placa llega al medio): si el
    // titular centrado la tocaria, se corre a la derecha hasta despegarse
    const placa = 0;   // (13/12: la placa del escuadron ya no esta arriba: bajo a la columna del piloto)
    const tw = ctx.measureText(txt).width;
    ctx.fillText(txt, Math.min(DW - 4 - tw / 2, Math.max(DW / 2, placa + tw / 2)), 10);
  }
  // LA CAUSA NO SE DICE ACA (12/9). Estaba en rv.cause y se imprimia debajo del titular, pero
  // sobre el juego en marcha es una linea de texto mas que leer mientras el companero entra: el
  // jugador acaba de VER como se cayo. La pantalla de derribado sigue nombrandola (drawDead).
  // …SALVO FUERA DE LA CAMPAÑA, MIENTRAS CAE (3/12, el autor jugando POR LA PATRIA: "NO SE ENTIENDE que te mata"): con
  // todo el mar lleno, el que cayo no siempre vio que lo bajo. Una linea chica, solo mientras cae el avion, y se va.
  // (16/12, el autor via DEMO: "arriba a la derecha, en rojo, la causa corta: CHOQUE CON HELICÓPTERO, MISIL, AL AGUA") — en
  // toda perdida de un avion (no el cambio de piloto, la pasada gastada ni la suelta errada), y se va al tomar el mando
  // (17/12: la caja la dibuja game.js —`cajaM`—, que la deja en pantalla aunque el relevo 'atras' termine antes)
  if (rv.t > RELEVO_WRECK && !rv.solo) {
    ctx.font = '7px monospace'; ctx.fillStyle = P.accent;
    if (!planeName(rv.next) && !relevoDerribo(rv)) ctx.fillText(T('sq_take', { c: apellidoDe(pilotName(rv.next)) }), DW / 2, DH - 10);
    // cuenta hasta devolver el control: la barra se VACIA — mismo lenguaje que el conteo del
    // despegue (algo termina), no que una carga (algo se acumula)
    const rem = Math.max(0, 1 - (rv.t - RELEVO_WRECK) / (RELEVO_DUR - RELEVO_WRECK));
    px(DW / 2 - 24, DH - 6, Math.round(48 * rem), 2, P.accent);
  }
  // el tablero del escuadron, con el caido recien tachado: el costo se ve en el momento
  drawSquadPips();
}

/** UN COMPAÑERO TE HACE SEÑAS. Nacio con "MIRAME LA PANZA" (PLAN_VUELTA_REAL V4) y ahora es la
 *  pieza de todas las señas de compañero (data/senales.js SENAS_COMP). `sn` es la foto que arma
 *  game.js: { t, idx, items: [{ icono, texto, gesto, alerta }], sale, lado }.
 *  Dibuja EN EL MUNDO (va con drawPlane). Entra desde abajo y atras a su puesto, a tu `lado`; por
 *  cada item hace su GESTO y muestra su globo; y se va segun `sale` (SALIDA). */
export function drawSenas(sn, selPlane) {
  if (!sn || sn.t < 0) return;
  const total = SENAS.ENTRA + SENAS.CADA * sn.items.length + SENAS.SALE;
  if (sn.t > total) return;
  const entra = Math.min(1, sn.t / SENAS.ENTRA), sale = Math.max(0, (sn.t - (total - SENAS.SALE)) / SENAS.SALE);
  const e = 1 - (1 - entra) * (1 - entra), e2 = sale * sale;
  const lado = sn.lado || 1, sal = SALIDA[sn.sale] || SALIDA.abajo;
  // la posicion: arranca abajo y atras (fuera de cuadro), se acomoda en su puesto, y se va
  const x = plane.x + lado * (SENAS.DX * (0.4 + 0.6 * e) + sal.x * e2);
  const y = plane.y + SENAS.DY - (1 - e) * 6 + sal.y * e2;
  const z = PZ + SENAS.DZ - (1 - e) * 6 + sal.z * e2;
  if (z < 4) return;   // ya te paso: esta detras de la camara
  const s = proj(x, y, z), f = s.k / proj(0, 0, PZ).k;
  // LA POSE: el gesto del item en curso, y al irse la de la salida (se inclina hacia el costado,
  // pica hacia abajo, o se abre apenas al quedarse atras)
  const dentro = sn.t - SENAS.ENTRA;
  const i = Math.max(0, Math.min(sn.items.length - 1, Math.floor(dentro / SENAS.CADA)));
  const it = sn.items[i];
  let p = { bank: 0, pitch: 0, rot: 0 };
  if (sale > 0) {
    const m = Math.min(1, sale * 3);
    if (sn.sale === 'costado') p.bank = lado * 0.8 * m;
    else if (sn.sale === 'atras') p.bank = lado * 0.4 * m;
    else p.pitch = -m;
  } else if (dentro >= 0 && it.gesto && GESTO_T[it.gesto]) {
    const u = (dentro - i * SENAS.CADA) / GESTO_T[it.gesto];
    if (u < 1) p = pose(it.gesto, u, lado);
  }
  const pl = PLANES[selPlane], hoja = hojaDe(pl, sn.idx);
  const smooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  if (hoja) {
    const col = Math.round((1 - Math.max(-1, Math.min(1, p.bank))) / 2 * (SHEET_NF - 1));
    const row = p.pitch > 0.33 ? 0 : p.pitch < -0.33 ? 2 : 1;
    const w = SHEET_FW * PLANE_SCALE * f * (pl.escala || 1), h = SHEET_FH * PLANE_SCALE * f * (pl.escala || 1);
    ctx.save(); ctx.translate(s.x, s.y); if (p.rot) ctx.rotate(p.rot);
    dibujaHoja(ctx, hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), -w / 2, -h / 2, w, h);
    // la luz de borde tambien aca: va adentro del giro, asi que el filo encendido sigue mirando al
    // cielo cuando el compañero se inclina para irse
    drawBorde(ctx, hoja, col * SHEET_FW * (pl.px || 1), row * SHEET_FH * (pl.px || 1), SHEET_FW * (pl.px || 1), SHEET_FH * (pl.px || 1), -w / 2, -h / 2, w, h);
    ctx.restore();
  }
  ctx.imageSmoothingEnabled = smooth;
  // LA SEÑA: un globo al costado de su cabina con el pictograma y, abajo, lo que quiere decir
  if (dentro < 0 || sale > 0) return;
  const bx = Math.round(s.x + 22 * f), by = Math.round(s.y - 20 * f);
  const pop = Math.max(0, 1 - (dentro - i * SENAS.CADA) / 0.15);   // un golpecito al cambiar de seña
  globo(bx, by, it.icono, T(it.texto), !!it.alerta, pop);
}

/** EL GLOBO DE UNA SEÑA: cuadro con el pictograma, la colita hacia el avion y, abajo, lo que
 *  quiere decir. `pop` (0..1) lo agranda un poco: el golpecito de cuando aparece o cambia. Lo usan
 *  las señas de los compañeros y las tuyas. */
function globo(bx, by, icono, texto, alerta, pop) {
  const L = Math.round(15 + (pop || 0) * 3);
  ctx.fillStyle = '#0d1216d8'; ctx.fillRect(bx - L / 2, by - L / 2, L, L);
  ctx.fillStyle = '#e9edf0';
  ctx.fillRect(bx - L / 2, by - L / 2, L, 1); ctx.fillRect(bx - L / 2, by + L / 2 - 1, L, 1);
  ctx.fillRect(bx - L / 2, by - L / 2, 1, L); ctx.fillRect(bx + L / 2 - 1, by - L / 2, 1, L);
  // la colita del globo, hacia el avion
  px(bx - L / 2 - 2, by + 2, 2, 1, '#e9edf0'); px(bx - L / 2 - 4, by + 3, 2, 1, '#e9edf0');
  const col = alerta ? '#ffd479' : '#7fe07a';
  iconoEn(bx, by, icono, col);
  ctx.font = 'bold 6px monospace'; ctx.textAlign = 'center'; ctx.fillStyle = col;
  ctx.fillText(texto, bx, by + L / 2 + 7);
  ctx.textAlign = 'left';
}

/** TU SEÑA (data/senales.js): el globo sobre TU avion, con el pictograma y lo que dijiste. `g` es
 *  { sn, t, dir } — la seña, los segundos desde la tecla y el lado del gesto. */
export function drawSenalPropia(g) {
  if (!g) return;
  const s = proj(plane.x, plane.y, PZ);
  const bx = Math.round(s.x + 22), by = Math.round(s.y - 20);
  const icono = g.sn.icono === 'senal_rompo' ? (g.dir < 0 ? 'senal_rompo_i' : 'senal_rompo_d') : g.sn.icono;
  globo(bx, by, icono, T('senal_' + g.sn.id), !!g.sn.alerta, Math.max(0, 1 - g.t / 0.15));
}

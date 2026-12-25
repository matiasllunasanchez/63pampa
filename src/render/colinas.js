// LAS LOMADAS — la tierra de afuera del carril, que no es un plano (30/9/2026).
//
// "Me gustaria que los terrenos no sean completamente planos, que tengan variables, como las partes
// donde estan los acantilados… el terreno de Malvinas era irregular, no eran super montañas pero
// tampoco todo era plano." El raster del suelo pinta filas planas: una loma de la turba se lee por
// su sombra, pero nada sale nunca del piso. Estas SI salen: se dibujan como las islas y las laderas
// —por REBANADAS a lo largo de z, de lejos a cerca, cada una con el perfil de alturas de su
// profundidad (`colinaH`, core/tierra.js)— y la de adelante tapa la base de la de atras. Lo que queda
// asomando es la silueta de las lomadas contra el horizonte.
//
// SOLO AFUERA DEL CARRIL (desde COLINA_X0 = 50): adentro el suelo es el de siempre y volar a ras no
// cambia. Y SOLO DONDE HAY TIERRA: en una costa, del lado de tierra y lejos de la orilla; en el mar,
// nada; donde el zigzag ya puso un acantilado o hay una isla, tampoco — ahi el relieve ya es otro.
import { ctx, px, W, H, HOR, F } from './ctx.js';
import { cam } from '../core/state.js';
import { run } from '../core/run.js';
import { proj, projEn } from '../core/fx.js';
const PQ = { x: 0, y: 0, k: 0 };   // (21/12) el punto proyectado de las lomas, reusado
import { bendW, paredH } from '../core/zigzag.js';
import { colinaH, ruido } from '../core/tierra.js';
import { esTierraEn, rampaTierra, islaEn, sueloEn, orillaS, ladoEn } from '../core/geografia.js';
import { lomas } from '../core/suelo_tiro.js';
import { theme } from './theme.js';
import { caraLadera, tierraArriba, mez } from './paredes.js';
import * as veg from './vegetacion.js';
import { COLINA_X0, COLINA_Z, COLINA_ORILLA, COLINA_PLAYA } from '../data/tuning.js';

// LA GRILLA EN X ES FIJA EN EL MUNDO (y mas densa cerca del carril): la misma x en todas las
// rebanadas, asi la franja entre dos rebanadas es un pedazo de suelo de verdad y su pendiente se puede
// medir — que es lo que la hace VISIBLE. Pintada de un solo color, cada rebanada era del color del
// pasto y la lomada se camuflaba contra la tierra plana de atras (primera version, 30/9).
// (6/12) MAS FINA JUNTO AL CARRIL: ahi la loma se funde con el suelo del pasillo (ver `funde`), y con las caras de
// antes (50, 59, 70, 84 m…) el fundido salia en escalones paralelos al eje — otra vez la franja de una ruta
const N = 34, X_MAX = 2600;
const LUZ = new Float32Array(64), CARA = new Float32Array(64);
const RAYAS_LOMA = ['#c9b266', '#3a3024', '#6b3a2c', '#8f8a58'];   // pasto seco, turba, murtilla, pasto palido   // la luz por vertice (ver colinasHasta)
const N_BORDE = 12, X_BORDE = 110;                   // las primeras 12 columnas, parejas hasta 110 m
const AX = Array.from({ length: N }, (_, i) => i < N_BORDE ? COLINA_X0 + (X_BORDE - COLINA_X0) * i / N_BORDE
  : X_BORDE * Math.pow(X_MAX / X_BORDE, (i - N_BORDE) / (N - 1 - N_BORDE)));
// LOS COSTADOS COMO EL PASILLO (6/12, el autor: "visualmente no me gusta que se marque tanto esto asi, el pasillo, de
// hecho deberia ser mas irregular" y "mejorala, la de los costados, la del pasillo esta perfecta"). Dos cosas:
//  · EL COLOR: junto al carril la loma toma el MISMO tono que el suelo del pasillo a esa profundidad (el degradado de
//    world.js groundCol, con su bruma) y el de loma —con su luz— entra de a poco tierra adentro. El ancho del fundido
//    cambia con un ruido del mundo: el borde serpentea en manchas, no corre paralelo al eje.
//  · EL PASTO: el mismo del pasillo (world.js mataCampo, misma grilla y mismo sorteo por celda), sobre la loma.
const FUNDE_X = 26, FUNDE_ANCHO = 48, FUNDE_RUIDO = 34;
const funde = (ax, wz, lado) => suave((ax - COLINA_X0 - FUNDE_X * ruido(wz / 38, lado * 3.1, 431) - FUNDE_RUIDO * (ruido(ax / 23, wz / 17, 977) - 0.5)) / FUNDE_ANCHO);
/** El tono del suelo del pasillo a la profundidad de pantalla `f` (0 horizonte, 1 abajo): world.js groundCol + groundHaze.
 *  En una COSTA el campo es el arenoso (theme.cland), como en el raster. */
function sueloCol(f, costa) {
  const t = costa ? theme.cland : theme.land;
  const c = f < 0.5 ? mez(t.far, t.mid, f / 0.5) : mez(t.mid, t.near, (f - 0.5) / 0.5);
  return f < 0.45 ? mez(c, theme.sky.horizon, (0.45 - f) * 0.75) : c;
}
// EL PASTO DE LAS LOMAS: la misma grilla que el del pasillo (world.js drawLand: SPX = SPZ = 2,8, hasta 190 m) y quien lo
// pinta (`setMataLoma`, lo pone world.js: asi la mata es la del pasillo y este modulo no importa al que lo importa)
const PASTO_PASO = 2.8, PASTO_Z = 190;
let mataLoma = null;
export const setMataLoma = fn => { mataLoma = fn; };
const NIEBLA_Z0 = 220, NIEBLA_MAX = 0.8;              // se funde con la lejania, sin borrarse del todo
const MATA_PASO = 7, MATA_Z = 130;

/** CUANTA LOMADA hay en este punto, de 0 a 1. En una COSTA es un fundido por la distancia a la
 *  orilla: nada pegado al agua, y subiendo de a poco tierra adentro (COLINA_ORILLA + COLINA_PLAYA).
 *  Ese borde ademas SERPENTEA a lo largo de z — con un si/no de "hay tierra" la lomada terminaba en
 *  una pared vertical contra el mar y se leia como un bloque (30/9). En el resto, tierra o no. */
const suave = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
export function tierraAdentro(x, wz, costa) {
  if (costa) {
    const d = orillaS(wz) - ladoEn(wz) * x;          // metros tierra adentro desde la orilla
    // siempre >= 0: el borde se aleja de la orilla, nunca se mete en el agua
    const vaiven = COLINA_PLAYA * 0.6 * (0.75 + 0.45 * Math.sin(wz * 0.011 + x * 0.004) + 0.3 * Math.sin(wz * 0.031 - 1.7));
    return suave((d - COLINA_ORILLA - vaiven) / COLINA_PLAYA);
  }
  return esTierraEn(x, wz) ? 1 : 0;
}

// LA ALTURA DE LA LOMADA EN UN PUNTO, para los tiros (24/12, core/suelo_tiro.js): la misma cuenta de `techoColinasCol`
lomas.alto = (x, wz) => {
  const rampa = rampaTierra(wz); if (rampa <= 0.01 || islaEn(wz) || paredH(wz, x < 0 ? -1 : 1) > 0) return 0;
  const t = tierraAdentro(x, wz, sueloEn(wz) === 'coast'); return t > 0 ? colinaH(x, wz) * rampa * t : 0;
};

// EL CUADRO SE PINTA POR TRAMOS DE PROFUNDIDAD (30/9). Las lomadas van despues del suelo, pero las
// ISLAS (render/islas.js) se dibujan mas tarde, despues del buque: una isla a un kilometro pintaba su
// silueta ENCIMA de la lomada que esta a cien metros — una raya del horizonte cruzando el cerro. Asi
// que el recorrido de rebanadas (de lejos a cerca, los dos costados juntos) se puede cortar: el
// suelo pinta lo que esta mas lejos que la isla mas lejana, y `drawIslas` sigue, isla por isla,
// pintando las lomadas que quedan entre una y otra antes de cada una. Las rebanadas son las mismas:
// cortar no cambia el dibujo, solo el orden.
const POR_LADO = [-1, 1].map(lado => ({
  lado, hay: false, zPrev: 0, izPrev: null, ipPrev: null,
  HS: new Float64Array(N), PX: new Float64Array(N), PY: new Float64Array(N),
  HP: new Float64Array(N), QX: new Float64Array(N), QY: new Float64Array(N),   // la rebanada anterior
}));
const cuadro = { activo: false, camZ: 0, pintadas: 0, T: null, L: null, lejos: '', ms: 0, n: 0, ultimas: 0 };

/** Arranca las lomadas del cuadro. Va despues del suelo (raster + matas) y antes de todo lo que se
 *  levanta; pinta hasta `zCorte` (lo que queda mas cerca lo pinta `colinasHasta`). */
/** (22/12) LA TIERRA NUEVA (render/tierra_nueva.js) ya pinto las lomas: aca queda solo la cuenta, para lo que se recorta contra ellas. */
export function colinasPintadas(si) { cuadro.activo = false; cuadro.hubo = si; cuadro.pintadas = 0; colinasHasta(0); }
export function drawColinas(zCorte) {
  const t0 = performance.now();
  cuadro.activo = false; cuadro.hubo = false; cuadro.pintadas = 0;
  const dv = run.dist;
  // ¿hay tierra en algun lado de lo que se ve? Barato y primero: el mapa de mar no paga nada.
  if (!(sueloEn(dv + 60) === 'sea' && sueloEn(dv + 400) === 'sea' && sueloEn(dv + COLINA_Z) === 'sea')) {
    cuadro.activo = true; cuadro.hubo = true; cuadro.camZ = COLINA_Z;
    cuadro.T = tierraArriba(); cuadro.L = caraLadera();
    cuadro.lejos = sueloEn(dv + COLINA_Z) === 'land' ? theme.land.far : theme.water.base0;
    for (const S of POR_LADO) { S.hay = false; S.zPrev = 0; S.izPrev = null; S.ipPrev = null; }
  }
  cuadro.ms += performance.now() - t0; cuadro.n++;
  colinasHasta(zCorte || 0);
}

/** ¿UNA LOMADA TAPA ESTE PUNTO DEL HORIZONTE? (las luces lejanas de la noche, render/noche.js — 22/10, el
 *  autor: "las luces del horizonte se siguen viendo por delante de las montañas que estan cerca"). El arreglo
 *  del 18/10 miraba solo las laderas del callejon (`tapaHorizonte` de paredes.js); las lomas de la TIERRA son
 *  otra cosa y no las sabia. Se recorre la columna de pantalla `sx` de cerca a lejos: en cada profundidad, la
 *  x de mundo que cae ahi, la altura de la loma con la MISMA cuenta con la que se dibuja, y si su cresta queda
 *  por encima de `sy`, la tapa. Barato: sin tierra a la vista no hace nada. */
export function tapaColinas(sx, sy) {
  const t = techoColinasCol(sx, Infinity);
  return t !== null && t <= sy;
}
/** ¿Hay lomadas en este cuadro? (render/oclusion.js) */
// (`hubo` y no `activo`: `activo` se apaga cuando el recorrido termina de pintar, y estas preguntas se hacen
// DESPUES — con `activo` contestaban siempre que no, y las luces de la noche y el recorte no veian las lomas)
export const hayColinas = () => !!cuadro.hubo;
/** EL FILO DE LAS LOMADAS por delante de `camZ` en la columna `sx`: la `y` de pantalla mas alta, o null.
 *  La misma cuenta que el dibujo (render/oclusion.js la junta con las laderas, las islas y las olas). */
export function techoColinasCol(sx, camZ) {
  if (!cuadro.hubo) return null;
  const dv = run.dist;
  let techo = null;
  for (let z = 6; z < Math.min(COLINA_Z, camZ); z += Math.max(3, z * 0.035)) {
    const wz = dv + z, rampa = rampaTierra(wz);
    if (rampa <= 0.01 || islaEn(wz)) continue;
    const k = F / z, x = (sx - W / 2) / k + cam.x - bendW(z);
    if (Math.abs(x) < COLINA_X0) continue;                       // adentro del carril no hay loma
    const lado = x < 0 ? -1 : 1;
    if (paredH(wz, lado) > 0) continue;                           // ahi manda la ladera (paredes.js)
    const t = tierraAdentro(x, wz, sueloEn(wz) === 'coast');
    if (t <= 0) continue;
    const h = colinaH(x, wz) * rampa * t;
    if (h > 0.05) { const y = proj(x, h, z).y; if (techo === null || y < techo) techo = y; }
  }
  return techo;
}

/** Sigue pintando las lomadas del cuadro, de donde quedaron, hasta `zCorte` (camZ). */
// LO QUE VA ENTRE LAS REBANADAS (11/12, el autor: "la ola aparece DETRAS de la montaña y pasa por encima tuyo pasando
// por detras de la montaña"): la ola gigante se pintaba con el mar, antes que toda loma, y cualquier cerro la tapaba
// aunque estuviera mas cerca. Ahora world.js engancha aca su dibujo: antes de cada rebanada, lo que esta mas lejos que ella
// LOS COLORES DE LAS CARAS EN ENTEROS (13/12, perfil de CPU: `mez` era el 6 % del cuadro sobre tierra — ~60 mil
// mezclas por cuadro, cada una parseando dos "#rrggbb" y armando otro). La MISMA cuenta que paredes.js `mez` (trunca en
// cada paso, igual), sobre enteros; el string se arma una vez por cara y se recuerda. Mismos colores, al bit.
const HEXI = new Map(), STRI = new Map();
const hexI = c => { let v = HEXI.get(c); if (v === undefined) { v = parseInt(c.slice(1), 16); if (HEXI.size > 512) HEXI.clear(); HEXI.set(c, v); } return v; };
const strI = v => { let c = STRI.get(v); if (c === undefined) { c = '#' + ((1 << 24) + v).toString(16).slice(1); if (STRI.size > 8192) STRI.clear(); STRI.set(v, c); } return c; };
function mixI(pa, pb, k) {
  k = Math.max(0, Math.min(1, k)) || 0;
  const r = (((pa >> 16) & 255) + (((pb >> 16) & 255) - ((pa >> 16) & 255)) * k) | 0;
  const g = (((pa >> 8) & 255) + (((pb >> 8) & 255) - ((pa >> 8) & 255)) * k) | 0;
  const bl = ((pa & 255) + ((pb & 255) - (pa & 255)) * k) | 0;
  return (r << 16) + (g << 8) + bl;
}
let antesRebanada = null;
export const setAntesRebanada = f => { antesRebanada = f; };
export function colinasHasta(zCorte) {
  if (!cuadro.activo) { if (antesRebanada) antesRebanada(zCorte || 0); return; }
  const t0 = performance.now();
  const dv = run.dist, T = cuadro.T, L = cuadro.L, lejos = cuadro.lejos;
  let camZ = cuadro.camZ;
  // REBANADAS MAS FINAS A LO LEJOS (el autor, 4/10: "las colinas estan ESCALONADAS"): a 300 m el paso
  // del 2,8 % eran 8 m por rebanada, y cada una dejaba un escalon horizontal en la silueta. Con 1,4 %
  // el perfil se lee continuo; cerca el piso de 2 m ya alcanzaba.
  for (; camZ >= 6 && camZ >= zCorte; camZ -= Math.max(2.0, camZ * 0.014)) {
    if (antesRebanada) antesRebanada(camZ);
    const wz = dv + camZ;
    const rampa = rampaTierra(wz);
    const isla = rampa > 0.01 && islaEn(wz);
    const costa = sueloEn(wz) === 'coast';
    for (const S of POR_LADO) {
      const lado = S.lado, HS = S.HS, PX = S.PX, PY = S.PY, HP = S.HP, QX = S.QX, QY = S.QY;
      if (rampa <= 0.01 || isla || paredH(wz, lado) > 0) { S.hay = false; continue; }
      let hMax = 0;
      for (let i = 0; i < N; i++) {
        const x = lado * AX[i];
        const t = tierraAdentro(x, wz, costa);
        HS[i] = t > 0 ? colinaH(x, wz) * rampa * t : 0;
        if (HS[i] > hMax) hMax = HS[i];
        const p = projEn(PQ, x, HS[i], camZ);   // (21/12: sin un objeto por vertice)
        PX[i] = p.x; PY[i] = p.y;
      }
      if (S.hay && hMax > 0.05) {
        // LA NIEBLA de la distancia, por rebanada: se funde con la lejania sin borrarse del todo
        const niebla = Math.max(0, Math.min(1, (camZ - NIEBLA_Z0) / (COLINA_Z - NIEBLA_Z0))) * NIEBLA_MAX;
        const base = mez(T.cerca, T.lejos, (camZ - 110) / 160);   // fundido: un corte por distancia es una raya quieta en pantalla
        const suelo = sueloCol(Math.min(1, Math.max(0, (proj(cam.x, 0, camZ).y - HOR) / (H - HOR))), costa);   // el pasillo, a esta fila
        const dz = S.zPrev - camZ;
        const baseI = hexI(base), sueloI = hexI(suelo), lejosI = hexI(lejos), luzI = hexI(L.luz), coronaI = hexI(T.corona), somI = hexI(L.som), cuerpoI = hexI(L.cuerpo);
        // LA LUZ POR VERTICE, no por cara (el autor, 4/10: "no quiero que se vea cuadrado"): cada punto de
        // la grilla promedia la pendiente con sus vecinos, y cada cara toma el promedio de sus dos
        // esquinas — el tono FLUYE de una cara a la otra en vez de saltar en un damero. Y con menos
        // contraste que antes: la loma se lee por el volumen, no por el corte entre caras.
        for (let i = 0; i < N; i++) {
          const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1);
          const cara = (HP[i] - HS[i]) / dz;
          const lat = lado * (HS[b] - HS[a]) / (AX[b] - AX[a] || 1);
          LUZ[i] = cara * 1.25 + lat * 0.95;
          CARA[i] = cara;
        }
        for (let i = 0; i < N - 1; i++) {
          // fuera de cuadro (o todo al ras): nada que pintar
          if (Math.min(PX[i], PX[i + 1], QX[i], QX[i + 1]) > W + 40 || Math.max(PX[i], PX[i + 1], QX[i], QX[i + 1]) < -40) continue;
          if (HS[i] + HS[i + 1] + HP[i] + HP[i + 1] < 0.2) continue;
          // LA LUZ: la cara que SUBE alejandose te mira (se ilumina, y si es empinada se ve la tierra
          // de costado); la que baja queda en sombra. Y de costado, la ladera que mira al carril se
          // aclara y la de afuera se oscurece: el volumen se lee en los dos ejes.
          const cara = (CARA[i] + CARA[i + 1]) / 2;
          // (contraste de ladera, no de pasto: con los tonos del suelo la lomada se camuflaba)
          const luz = (LUZ[i] + LUZ[i + 1]) / 2;
          let col = luz > 0 ? mixI(baseI, luz > 0.3 ? luzI : coronaI, Math.min(0.6, 0.18 + luz * 1.1))
            : mixI(baseI, somI, Math.min(0.6, 0.15 - luz * 1.6));
          if (cara > 0.25) col = mixI(col, cuerpoI, Math.min(0.55, (cara - 0.25) * 1.4));   // la cara empinada: tierra
          col = mixI(sueloI, col, funde((AX[i] + AX[i + 1]) / 2, wz, lado));   // junto al carril, el suelo del pasillo
          ctx.fillStyle = strI(mixI(col, lejosI, niebla));
          ctx.beginPath();
          ctx.moveTo(QX[i], QY[i]); ctx.lineTo(QX[i + 1], QY[i + 1]);
          ctx.lineTo(PX[i + 1], PY[i + 1] + 0.6); ctx.lineTo(PX[i], PY[i] + 0.6);
          ctx.closePath(); ctx.fill();
          // LAS RAYAS de la loma (el autor, 4/10): vetas de pasto seco, turba y murtilla que corren
          // LOMA ARRIBA, alejandose — cada columna de la grilla puede llevar una, que ondula de lado a
          // lado de la cara y se afina en las puntas. Fijas en el mundo: no titilan.
          if (camZ < 220) {
            const largo = 22 + (i % 3) * 7, tramo = Math.floor((wz + i * 13) / largo), u = (wz + i * 13) / largo - tramo;
            const hr = hash2(tramo * 3 + (lado > 0 ? 1 : 0), i * 41);
            if (hr > 0.5) {
              const c0 = 0.5 + 0.38 * Math.sin(wz * 0.05 + i * 1.3 + hr * 5);
              const an = (0.10 + hr * 0.14) * Math.sin(Math.PI * u);
              const a0 = Math.max(0, c0 - an), a1 = Math.min(1, c0 + an);
              const lx = (x0, x1, t) => x0 + (x1 - x0) * t;
              ctx.globalAlpha = 0.22 * Math.sin(Math.PI * u) * (1 - niebla);
              ctx.fillStyle = RAYAS_LOMA[(hash2(tramo, i * 7 + 3) * RAYAS_LOMA.length) | 0];
              ctx.beginPath();
              ctx.moveTo(lx(QX[i], QX[i + 1], a0), lx(QY[i], QY[i + 1], a0));
              ctx.lineTo(lx(QX[i], QX[i + 1], a1), lx(QY[i], QY[i + 1], a1));
              ctx.lineTo(lx(PX[i], PX[i + 1], a1), lx(PY[i], PY[i + 1], a1) + 0.6);
              ctx.lineTo(lx(PX[i], PX[i + 1], a0), lx(PY[i], PY[i + 1], a0) + 0.6);
              ctx.closePath(); ctx.fill();
              ctx.globalAlpha = 1;
            }
          }
          // EL GRANO, como el del mar: un par de motas por cara, apenas mas claras u oscuras, fijas
          // en el MUNDO (hash de la celda) — no titilan y le sacan al plano liso su cara de poligono
          if (camZ < 160) {
            const g1 = hash2(i * 31 + (lado > 0 ? 7 : 0), Math.floor(wz * 0.7));
            if (g1 > 0.45) {
              const u = hash2(i * 17, Math.floor(wz * 0.7) + 3);
              const gx = QX[i] + (QX[i + 1] - QX[i]) * u, gy = (QY[i] + PY[i]) / 2;
              ctx.globalAlpha = 0.18;
              px(gx, gy, Math.max(1, 90 / camZ), 1, g1 > 0.75 ? '#f4eede' : '#0a0c08');
              ctx.globalAlpha = 1;
            }
          }
        }
        cuadro.pintadas++;
        // LAS MATAS de cerca, cuando la rebanada cruza una fila de la grilla de mundo
        const iz = Math.floor(wz / MATA_PASO);
        if (camZ < MATA_Z && iz !== S.izPrev) matas(lado, iz, camZ, rampa, T, costa);
        S.izPrev = iz;
        // EL PASTO DEL PASILLO, las filas de su grilla que quedaron entre la rebanada anterior y esta
        const ip = Math.floor(wz / PASTO_PASO);
        if (mataLoma && camZ < PASTO_Z && S.ipPrev !== null) for (let r = S.ipPrev; r > ip; r--) pastoLoma(lado, r, rampa, costa);
        S.ipPrev = ip;
      }
      for (let i = 0; i < N; i++) { HP[i] = HS[i]; QX[i] = PX[i]; QY[i] = PY[i]; }
      S.hay = true; S.zPrev = camZ;
    }
  }
  cuadro.camZ = camZ;
  if (antesRebanada) antesRebanada(zCorte || 0);
  if (camZ < 6) { cuadro.activo = false; cuadro.ultimas = cuadro.pintadas; }
  cuadro.ms += performance.now() - t0;
}

// ---------- SONDA: lo que cuestan (son miles de preguntas al terreno por cuadro) ----------
if (typeof window !== 'undefined') window.__colinas = () => {
  const r = { msPorCuadro: +(cuadro.ms / Math.max(1, cuadro.n)).toFixed(3), cuadros: cuadro.n, rebanadas: cuadro.ultimas };
  cuadro.ms = 0; cuadro.n = 0;
  return JSON.stringify(r);
};

/** Una fila de matas sobre las lomadas de un costado. Deterministas por celda: no titilan. */
function matas(lado, iz, camZ, rampa, T, costa) {
  const k = F / camZ, wz = iz * MATA_PASO;
  const borde = Math.abs(cam.x - bendW(camZ)) + (W / 2 + 20) / k;
  for (let ia = Math.ceil(COLINA_X0 / MATA_PASO); ia * MATA_PASO <= borde; ia++) {
    const h1 = hash2(ia * lado, iz);
    if (h1 < 0.6) continue;
    const h2 = hash2(ia * lado + 911, iz - 307);
    const x = lado * (ia * MATA_PASO + (h2 - 0.5) * MATA_PASO);
    const t = tierraAdentro(x, wz, costa);
    if (t <= 0) continue;
    const gy = colinaH(x, wz) * rampa * t;
    if (gy < 0.6) continue;
    const s = proj(x, gy, camZ);
    // la MATA HORNEADA (render/vegetacion.js); los rectangulos de siempre si la hoja no esta
    if (veg.mata(s.x, s.y, k * 2.3, h2, T.mata)) continue;
    const w = Math.max(1, k * 0.8), hh = Math.max(1, k * (0.6 + h2 * 0.8));
    px(s.x - w / 2, s.y - hh, w, hh, T.corona);
    px(s.x - w / 2, s.y - hh, w, Math.max(1, hh * 0.45), T.mata);
  }
}

/** UNA FILA DEL PASTO DEL PASILLO sobre la loma de un costado: misma celda, mismo sorteo y mismo corrimiento que
 *  world.js drawLand (por eso la mata de un lado y otro del borde es la misma clase de mata). Solo donde la loma ya
 *  levanta: al ras la tapa no se pinta y el pasto que se ve es el del pasillo. */
function pastoLoma(lado, iz, rampa, costa) {
  const dv = run.dist, wzF = iz * PASTO_PASO, zF = wzF - dv;
  if (zF < 2) return;
  const borde = Math.abs(cam.x - bendW(zF)) + (W / 2 + 20) * zF / F;
  for (let ix = Math.ceil(COLINA_X0 / PASTO_PASO); ix * PASTO_PASO <= borde; ix++) {
    const ixs = ix * lado, h1 = hash2(ixs, iz);
    if (h1 < 0.5) continue;
    const h2 = hash2(ixs + 1013, iz - 271), h3 = hash2(ixs - 577, iz + 977);
    const jx = ixs * PASTO_PASO + (h2 - 0.5) * PASTO_PASO * 1.7, jz = wzF + (h3 - 0.5) * PASTO_PASO * 1.7;
    if (Math.abs(jx) < COLINA_X0) continue;
    const t = tierraAdentro(jx, jz, costa);
    if (t <= 0) continue;
    const gy = colinaH(jx, jz) * rampa * t;
    if (gy < 0.1) continue;
    const camZ = jz - dv;
    if (camZ < 2) continue;
    const fade = pastoFade(camZ);
    if (fade <= 0.03) continue;
    const s = proj(jx, gy, camZ);
    if (s.x < -4 || s.x > W + 4 || s.y < HOR) continue;
    mataLoma(s, F / camZ, fade, h1, h2, h3, jx, jz, costa);
  }
}
/** Cuanto se ve una mata a `camZ` (world.js drawLand usa la misma): de cerca entra, a lo lejos se va del todo. */
export function pastoFade(camZ) {
  const u = camZ / PASTO_Z;
  return Math.min(1, (camZ - 3) / 9) * (1 - u * 0.8) * (u > 0.65 ? Math.max(0, (1 - u) / 0.35) : 1);
}

/** hash entero → [0,1). Copia local, como en render/paredes.js e islas.js. */
function hash2(a, b) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

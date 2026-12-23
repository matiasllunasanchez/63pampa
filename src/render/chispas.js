// LAS CHISPAS EN LA CHAPA (17/12, el autor via DEMO: "cada vez que MI avion recibe daño, una chispa en el metal, en el punto
// del golpe; varias variantes simples al azar, del tamaño del daño, dibujadas sobre el avion —cualquier hoja, la 10 tambien—;
// por ahora solo el tuyo").
//
// QUIEN LAS PIDE: core/fx.js danoAlReloj (todo golpe que saca vida pasa por ahi) deja en `chispasPedidas` el daño. ACA, en el
// cuadro siguiente, cada pedido se ubica: un punto OPACO del cuadro de la hoja que se esta dibujando (plane.js siluetaAvion),
// sorteado contra su alfa —leido en un lienzo APARTE de 48 px, nunca el del juego (memoria: canvas sin getImageData)—, y
// guardado en coordenadas del CUADRO (u, v de 0 a 1). Cada cuadro se dibuja con la transformacion del avion de ese cuadro: la
// chispa viaja pegada a la chapa aunque el avion role o cambie de hoja.
//
// LAS VARIANTES (una al azar por golpe; el tamaño crece con el daño, `k`):
//   0 ESTALLIDO  rayitas cortas en abanico que se encogen
//   1 ESTRELLA   un destello de cuatro puntas con el centro blanco, cortito
//   2 REGUERO    3 a 5 chispas sueltas que salen despedidas y caen
//   3 REBOTE     una raya larga que sale para un lado (el rebote de la bala) con su estela
//   4 BRASA      2 o 3 gotas naranjas que caen despacio, titilando
import { ctx } from './ctx.js';
import { siluetaAvion } from './plane.js';
import { chispasPedidas } from '../core/fx.js';
import { fuegoNuevo, chispazoEn, halo, SUYA } from './fuego_nuevo.js';

const NUEVA_T = 1.0;   // (23/12, UPGRADE: el chispazo con rebotes, su bocanada y la brasa que queda en el agujero)
function chispaNueva(c, t, e) {
  const r = 9 * c.k * e, v = 1 - t / NUEVA_T; chispazoEn(c.x, c.y, r, t, c.sem, { n: 6 + Math.round(c.k * 7), dura: 0.45, humo: 0.55, fino: 0.5 });
  halo(c.x, c.y, r * 0.34, SUYA.rgb, v * v * (0.7 + 0.3 * Math.sin(t * 50 + c.sem))); ctx.fillStyle = '#ffd9a0'; ctx.globalAlpha = v * v; ctx.beginPath(); ctx.arc(c.x, c.y, 0.35 * c.k * e, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
}
const VIDA = [0.28, 0.16, 0.5, 0.32, 0.9];
const vivas = [];
const lienzo = typeof document !== 'undefined' ? document.createElement('canvas') : null;
const L = 48;
if (lienzo) lienzo.width = lienzo.height = L;
const lctx = lienzo && lienzo.getContext('2d', { willReadFrequently: true });

/** Un punto opaco del cuadro (u, v en 0..1), o el centro si no se pudo leer. */
function puntoEnChapa(s) {
  if (!lctx) return [0.5, 0.5];
  try {
    lctx.clearRect(0, 0, L, L);
    lctx.drawImage(s.img, s.sx, s.sy, s.sw, s.sh, 0, 0, L, L);
    const d = lctx.getImageData(0, 0, L, L).data;
    for (let i = 0; i < 60; i++) {
      // (sesgado al medio: el fuselaje y las raices recibe mas que la punta del ala)
      const u = 0.5 + (Math.random() - 0.5) * (i < 30 ? 0.6 : 1), v = 0.5 + (Math.random() - 0.5) * (i < 30 ? 0.6 : 1);
      const x = Math.min(L - 1, u * L | 0), y = Math.min(L - 1, v * L | 0);
      if (d[(y * L + x) * 4 + 3] > 200) return [u, v];
    }
  } catch (e) { /* imagen de otro origen o sin cargar: al centro */ }
  return [0.5, 0.5];
}

const COL = ['#ffffff', '#fff2a8', '#ffc84a', '#ff8a2a'];

/** La pantalla vive en unidades de diseño; dentro de la transformacion del avion, 1 = un pixel del cuadro dibujado.
 *  `e` lleva la escala del avion (dw / 84, el tamaño del caza de referencia). */
function dibujar(c, t, e) {
  const p = t / VIDA[c.var], k = c.k * e;
  ctx.save(); ctx.translate(c.x, c.y);
  ctx.globalCompositeOperation = 'lighter';
  if (c.var === 0) {   // ESTALLIDO
    ctx.lineCap = 'round';
    for (const r of c.rayos) {
      const l = (1 - p) * r.l * k, a = r.a;
      ctx.globalAlpha = 1 - p; ctx.strokeStyle = p < 0.3 ? COL[1] : COL[2]; ctx.lineWidth = 0.6 * k;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * l * 0.3, Math.sin(a) * l * 0.3); ctx.lineTo(Math.cos(a) * l, Math.sin(a) * l); ctx.stroke();
    }
    ctx.globalAlpha = 1 - p; ctx.fillStyle = COL[0]; ctx.fillRect(-0.6 * k, -0.6 * k, 1.2 * k, 1.2 * k);
  } else if (c.var === 1) {   // ESTRELLA
    const r = (2.4 + 2 * Math.sin(p * Math.PI)) * k, w = 0.5 * k;
    ctx.globalAlpha = 1 - p * p; ctx.fillStyle = COL[1];
    ctx.rotate(c.giro);
    ctx.beginPath(); ctx.moveTo(-r, 0); ctx.lineTo(0, -w); ctx.lineTo(r, 0); ctx.lineTo(0, w); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -r * 0.7); ctx.lineTo(w, 0); ctx.lineTo(0, r * 0.7); ctx.lineTo(-w, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = COL[0]; ctx.beginPath(); ctx.arc(0, 0, 0.9 * k * (1 - p * 0.5), 0, Math.PI * 2); ctx.fill();
  } else if (c.var === 2) {   // REGUERO
    for (const g of c.gotas) {
      const x = g.vx * t * k, y = (g.vy * t + 30 * t * t) * k;
      ctx.globalAlpha = Math.max(0, 1 - p); ctx.fillStyle = p < 0.4 ? COL[1] : COL[2 + (g.c & 1)];
      ctx.fillRect(x - 0.4 * k, y - 0.4 * k, 0.8 * k, 0.8 * k);
    }
  } else if (c.var === 3) {   // REBOTE
    const d = 26 * t * k, l = Math.min(d, 5 * k);
    ctx.rotate(c.giro); ctx.lineCap = 'round';
    ctx.globalAlpha = 1 - p; ctx.strokeStyle = COL[2]; ctx.lineWidth = 0.5 * k;
    ctx.beginPath(); ctx.moveTo(d - l, 0); ctx.lineTo(d, 0); ctx.stroke();
    ctx.strokeStyle = COL[0]; ctx.lineWidth = 0.35 * k;
    ctx.beginPath(); ctx.moveTo(d - l * 0.35, 0); ctx.lineTo(d, 0); ctx.stroke();
    if (p < 0.35) { ctx.globalAlpha = 1 - p / 0.35; ctx.fillStyle = COL[1]; ctx.fillRect(-0.7 * k, -0.7 * k, 1.4 * k, 1.4 * k); }
  } else {   // BRASA
    for (const g of c.gotas) {
      const y = (g.vy * t + 6 * t * t) * k, x = g.vx * t * k;
      ctx.globalAlpha = Math.max(0, (1 - p) * (0.6 + 0.4 * Math.sin(t * 40 + g.c))); ctx.fillStyle = COL[2 + (g.c & 1)];
      ctx.fillRect(x - 0.35 * k, y - 0.35 * k, 0.7 * k, 0.7 * k);
    }
    if (p < 0.15) { ctx.globalAlpha = 1 - p / 0.15; ctx.fillStyle = COL[1]; ctx.fillRect(-0.6 * k, -0.6 * k, 1.2 * k, 1.2 * k); }
  }
  ctx.restore();
}

/** Despues de dibujar el avion (game.js, junto a drawPlane). `dt` en segundos (0 en pausa). */
export function drawChispasAvion(dt) {
  const s = siluetaAvion();
  while (chispasPedidas.length) {
    const n = chispasPedidas.shift();
    if (!s) continue;
    const [u, v] = puntoEnChapa(s), va = Math.floor(Math.random() * 5);
    // el tamaño con el daño: un roce (1) chico, un golpe de 10 entero, de 25 para arriba casi el doble
    const k = Math.max(0.55, Math.min(1.8, 0.45 + Math.sqrt(n) * 0.3));
    const c = { u, v, var: va, k, t: 0, giro: Math.random() * Math.PI * 2 }; c.sem = Math.round(c.giro * 9973) + 1;
    if (va === 0) c.rayos = Array.from({ length: 5 + (Math.random() * 3 | 0) }, () => ({ a: Math.random() * Math.PI * 2, l: 2.5 + Math.random() * 2.5 }));
    if (va === 2) c.gotas = Array.from({ length: 3 + (Math.random() * 3 | 0) }, (_, i) => ({ vx: (Math.random() - 0.5) * 30, vy: -8 - Math.random() * 14, c: i }));
    if (va === 4) c.gotas = Array.from({ length: 2 + (Math.random() * 2 | 0) }, (_, i) => ({ vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, c: i }));
    vivas.push(c);
    if (vivas.length > 12) vivas.shift();
  }
  if (!vivas.length) return;
  for (let i = vivas.length - 1; i >= 0; i--) { vivas[i].t += dt; if (vivas[i].t >= (fuegoNuevo() ? NUEVA_T : VIDA[vivas[i].var])) vivas.splice(i, 1); }
  if (!s) return;
  ctx.save();
  ctx.setTransform(s.m);
  const e = Math.max(0.5, Math.abs(s.dw) / 84) * 1.8;   // (1,8: a 1 se perdian en la chapa — medido en la pista)
  for (const c of vivas) { c.x = s.dx + c.u * s.dw; c.y = s.dy + c.v * s.dh; if (fuegoNuevo()) chispaNueva(c, c.t, e); else dibujar(c, c.t, e); }
  ctx.restore();
}
// SONDA (17/12): `__chispa(n)` pide una chispa de daño n sin recibir el golpe — QUITAR al cerrar
if (typeof window !== 'undefined') window.__chispa = (n = 10) => { chispasPedidas.push(+n); return chispasPedidas.length; };

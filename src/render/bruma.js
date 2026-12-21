// LA BRUMA DEL MAR (20/12, el autor, de un juego de surf: "BRuma o vapor o no se bien como se dice cuando algo pasa por ella
// quizas cuando el avion la atraviesa"). Bancos bajos de bruma salina sobre el agua, de vez en cuando: rara, para que sea
// algo. Al atravesarla el avion LA ABRE —los copos se corren a los costados girando, queda un canal detras y una estela de
// jirones— y despues se asienta despacio. Rozando el agua adentro del banco, rocio blanco. Es SOLO DIBUJO: no tapa la mira,
// no frena, no moja el vidrio ni carga sal.
// COSTO (los FPS en Windows): los copos son 3 sprites horneados una vez (sin gradientes ni filtros por cuadro); un banco son
// BRUMA.COPOS drawImage, la estela hasta BRUMA.JIRONES, y un solo banco vivo. De noche la oscurece el velo de siempre (drawNoche).
// Las perillas: BRUMA en data/tuning.js. Quien decide si puede haber: game.js (`brumaPuede`).
import { ctx, W, H, SC, PZ } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { plane } from '../core/state.js';
import { sueloEn } from '../core/geografia.js';
import { BRUMA, FLY_X } from '../data/tuning.js';
import { rocio } from './rocio.js';

const hash = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
let sprites = null;
// EL COPO: un ovalo blanco que se desarma en pixeles sueltos hacia el borde (pixel art, no un degradado liso). 3 formas
function hornear() {
  sprites = [];
  for (let v = 0; v < 3; v++) {
    const w = 48, h = 24, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const nx = (x + 0.5 - w / 2) / (w / 2), ny = (y + 0.5 - h * 0.58) / (h * 0.5);
      const bulto = 0.18 * Math.sin(nx * 3.1 + v * 2.1) + 0.12 * Math.sin(nx * 7.3 + v);   // la copa despareja
      const r = Math.sqrt(nx * nx + (ny < 0 ? ny / (1 + bulto) : ny * 1.4) ** 2);
      const n = hash(x + v * 97, y * 3 + v), dentro = 1 - r;
      if (dentro <= 0) continue;
      // tupido en el medio, PIXELES SUELTOS en el borde (el umbral con ruido hace el borde de grano)
      const a = dentro > 0.35 ? 0.55 + 0.25 * dentro : n < dentro / 0.35 * 0.8 ? 0.35 + 0.3 * n : 0;
      if (!a) continue;
      const i = (y * w + x) * 4, sombra = ny > 0.25 ? 0.9 : 1;   // abajo, apenas mas gris
      d[i] = 236 * sombra; d[i + 1] = 243 * sombra; d[i + 2] = 247 * sombra; d[i + 3] = 255 * Math.min(1, a);
    }
    g.putImageData(im, 0, 0); sprites.push(c);
  }
}

let banco = null, proximo = null, distUlt = null, tUlt = 0, sonda = null;
const jirones = [];
/** Arma un banco a `z` m adelante, centrado en `x`. */
function armarBanco(z, x) {
  const B = BRUMA, ancho = B.ANCHO[0] + Math.random() * (B.ANCHO[1] - B.ANCHO[0]), largo = B.LARGO[0] + Math.random() * (B.LARGO[1] - B.LARGO[0]);
  const alto = B.ALTO[0] + Math.random() * (B.ALTO[1] - B.ALTO[0]), copos = [];
  for (let i = 0; i < B.COPOS; i++) {
    const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random());
    const s = B.COPO[0] + Math.random() * (B.COPO[1] - B.COPO[0]);
    copos.push({ ox: Math.cos(a) * r * ancho / 2, oz: Math.sin(a) * r * largo / 2, y: alto * (0.25 + Math.random() * 0.35), s, v: i % 3,
      borde: r, vx: 0, vy: 0, abre: 0, gira: 0 });
  }
  copos.sort((p, q) => q.oz - p.oz);   // de atras para adelante
  return { x, z, ancho, largo, alto, copos, nace: 0 };
}
/** Una vez por cuadro (lo llama game.js antes de dibujar): avanza con el mundo, siembra y lo abre el avion.
 *  `puede`: si aca y ahora puede haber bruma (el modo, el clima, el suelo); `cada`: [min, max] m entre banco y banco. */
export function brumaPaso(puede, cada = BRUMA.CADA_M) {
  const ahora = performance.now() / 1000, dt = tUlt ? Math.min(0.05, ahora - tUlt) : 0; tUlt = ahora;
  const dist = run.dist || 0, dz = distUlt === null || dist < distUlt ? 0 : dist - distUlt; distUlt = dist;
  if (!puede && !sonda) { if (banco && banco.z < -50) banco = null; if (!banco) { jirones.length = 0; proximo = null; } }
  if (proximo === null || proximo < dist - 1e5) proximo = dist + cada[0] + Math.random() * (cada[1] - cada[0]);
  if (sonda !== null) { banco = armarBanco(sonda, plane.x); sonda = null; }
  else if (puede && !banco && dist >= proximo) {
    proximo = dist + cada[0] + Math.random() * (cada[1] - cada[0]);
    const z = BRUMA.NACE_Z, x = (Math.random() - 0.5) * FLY_X;
    // solo sobre el mar: el banco entero (las dos puntas y el medio)
    if ([-0.5, 0, 0.5].every(f => sueloEn(dist + z + f * 160) === 'sea')) banco = armarBanco(z, x);
  }
  for (const j of jirones) j.z -= dz;
  if (!banco) { pasoJirones(dt); return; }
  banco.z -= dz; banco.nace = Math.min(1, banco.nace + dt / BRUMA.APARECE_S);
  if (banco.z + banco.largo / 2 < -10) { banco = null; pasoJirones(dt); return; }
  // EL AVION LA ABRE: cada copo que toca se corre hacia afuera, girando, y se aclara; despues vuelve despacio
  const adentro = Math.abs(PZ - banco.z) < banco.largo / 2 && Math.abs(plane.x - banco.x) < banco.ancho / 2 && plane.y < banco.alto + BRUMA.ROZA_M;
  for (const c of banco.copos) {
    const cz = banco.z + c.oz, cx = banco.x + c.ox, dzp = cz - PZ, dxp = cx - plane.x, alcance = c.s * 0.55 + BRUMA.ABRE_M;
    if (Math.abs(dzp) < c.s * 0.5 && Math.abs(dxp) < alcance && plane.y < c.y + c.s * 0.35 + BRUMA.ROZA_M) {
      const k = 1 - Math.abs(dxp) / alcance, lado = dxp === 0 ? (c.v ? 1 : -1) : Math.sign(dxp);
      c.vx += lado * BRUMA.EMPUJE * k * dt * 8; c.vy += BRUMA.EMPUJE * 0.12 * k * dt * 8; c.gira += lado * k * dt * 6;
      c.abre = Math.min(1, c.abre + k * dt * 6);
    }
    c.ox += c.vx * dt; c.y = Math.max(0.3, c.y + c.vy * dt);
    const fr = Math.exp(-BRUMA.FRENA * dt); c.vx *= fr; c.vy *= fr; c.gira *= fr;
    c.abre = Math.max(0, c.abre - dt / BRUMA.ASIENTA_S);
  }
  // LA ESTELA: jirones que deja el avion adentro del banco (nacen donde esta y se quedan con el mundo: quedan atras)
  if (adentro && dt > 0) {
    banco.lleva = (banco.lleva || 0) + dt * BRUMA.JIRON_S;
    while (banco.lleva >= 1 && jirones.length < BRUMA.JIRONES) {
      banco.lleva -= 1;
      const lado = Math.random() < 0.5 ? -1 : 1;
      jirones.push({ x: plane.x + lado * (1 + Math.random() * 2), y: Math.max(0.4, plane.y - 0.5 + Math.random()), z: PZ - 1, s: 3 + Math.random() * 3,
        vx: lado * (2 + Math.random() * 4), vy: 0.6 + Math.random(), t: 0, v: (Math.random() * 3) | 0, gira: lado });
    }
  }
  banco.adentro = adentro;
  pasoJirones(dt);
}
function pasoJirones(dt) {
  for (let i = jirones.length - 1; i >= 0; i--) {
    const j = jirones[i]; j.t += dt; j.x += j.vx * dt; j.y += j.vy * dt; j.vx *= Math.exp(-1.5 * dt); j.vy *= Math.exp(-1.2 * dt);
    if (j.t > BRUMA.JIRON_VIDA || j.z < 0.6) jirones.splice(i, 1);
  }
}
function copo(cx, y, z, s, v, a, gira = 0) {
  if (!(a > 0.02) || z < 0.6) return;
  const p = proj(cx, y, z); let w = s * p.k;
  // DE CERCA NO ES UN BLOQUE: el copo tiene techo de tamaño en pantalla (despues se apaga), y pasado el doble de su
  // tamaño horneado se dibuja suave — escalado sin suavizar quedaban escalones de 6 pixeles
  if (w > BRUMA.TECHO_PX) w = BRUMA.TECHO_PX;
  const h = w * 0.5;
  if (w < 1 || p.x + w < 0 || p.x - w > W || p.y - h > H || p.y + h < 0) return;
  ctx.imageSmoothingEnabled = w > 96;
  // lo que se viene encima de la camara se apaga (nunca una pantalla blanca)
  const cerca = Math.min(1, Math.max(0, (z - BRUMA.CERCA[0]) / (BRUMA.CERCA[1] - BRUMA.CERCA[0])));
  const lejos = Math.min(1, Math.max(0, (BRUMA.NACE_Z - z) / 60));
  ctx.globalAlpha = a * cerca * lejos;
  if (gira) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.max(-0.5, Math.min(0.5, gira))); ctx.drawImage(sprites[v], -w / 2, -h * 0.6, w, h); ctx.restore(); }
  else ctx.drawImage(sprites[v], p.x - w / 2, p.y - h * 0.6, w, h);
}
/** `cerca`: false = lo de mas alla del avion (va con el agua, antes de lo que vuela); true = lo de este lado (despues del avion). */
export function drawBruma(cerca) {
  if (!banco && !jirones.length) return;
  if (!sprites) hornear();
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false; ctx.save();
  const lado = z => (z >= PZ + 0.5) !== cerca;
  if (banco) for (const c of banco.copos) {
    const z = banco.z + c.oz; if (!lado(z)) continue;
    // mas tenue en el borde del banco; abierta, casi transparente
    const a = BRUMA.ALFA * banco.nace * (1 - 0.55 * c.borde * c.borde) * (1 - 0.75 * c.abre);
    copo(banco.x + c.ox, c.y, z, c.s * (1 + 0.25 * c.abre), c.v, a, c.gira);
  }
  for (const j of jirones) {
    if (!lado(j.z)) continue;
    const u = j.t / BRUMA.JIRON_VIDA;
    copo(j.x, j.y, j.z, j.s * (1 + u * 1.2), j.v, BRUMA.ALFA * 0.8 * (u < 0.15 ? u / 0.15 : 1 - (u - 0.15) / 0.85), j.gira * u * 0.6);
  }
  // EL ROCIO: rozando el agua adentro del banco, una nube de pixeles blancos detras del avion
  if (cerca && banco && banco.adentro && plane.y < BRUMA.ROCIO_M) {
    const p = proj(plane.x, 0.4, PZ - 0.5), k = 1 - plane.y / BRUMA.ROCIO_M, t = performance.now();
    rocio(ctx, p.x, p.y, p.k * 2.6, p.k * 0.9, 34 * k, (t / 70) | 0, '#ffffff', 0.85 * k, p.k * 1.2);
    rocio(ctx, p.x, p.y - p.k * 0.4, p.k * 4, p.k * 1.4, 22 * k, ((t / 90) | 0) + 7, '#dff1f7', 0.5 * k, p.k * 2);
  }
  ctx.restore(); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = sm;
}
/** En PRIMERA PERSONA, metido en el banco: un blanqueo leve de toda la vista (un solo fillRect). */
export function brumaVelo() {
  if (!banco || !banco.adentro) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = BRUMA.VELO * banco.nace; ctx.fillStyle = '#e8f0f3'; ctx.fillRect(0, 0, W * SC, H * SC); ctx.restore();
}
export const brumaHay = () => !!banco;
/** SONDA (QUITAR): un banco a `z` m adelante, ya. */
export function brumaSonda(z = 200) { sonda = z; }
export function brumaReset() { banco = null; jirones.length = 0; proximo = null; distUlt = null; }

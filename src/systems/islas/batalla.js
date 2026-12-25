// LAS BATALLAS EN TIERRA DE LAS ISLAS (25/12). Datos y porque: data/islas_batallas.js. La arma y la mueve teatro.js; la dibuja batalla3d.js.
//
// ELLOS son muchos y avanzan por grupos: medio frente corre mientras la otra mitad tira, pero CADA UNO por su cuenta (cuando sale, hasta
// donde, a que velocidad, y si para de rodillas, parado o cuerpo a tierra). Los acompañan dos blindados. LOS NUESTROS son pocos, en pozos
// separados: unos apuntan, otros tiran alto y desparejo, otros casi no asoman; se cruzan de pozo a pozo, acarrean municion, y el jefe los
// recorre. Cuando los tienen encima se repliegan de a uno a la segunda linea. LOS MORTEROS y el 105 tiran de verdad: la granada sale, vuela y
// cae. EL QUE CAE queda en el suelo, y si es un herido lo van a buscar los camilleros. TU PASADA clava a los que tenes abajo un rato.
//
// APARTE DEL TEATRO A PROPOSITO: con azar propio (el resto de las islas se arma igual que siempre) y sin eventos de puntos.
import { BATALLAS, COSAS, TEMPLE, BANDERA_POZOS, PELEA as P } from '../../data/islas_batallas.js';
import * as mundo from './mundo.js';

const ASOMA = 1.9, ABAJO = 4.4, ZANCADA = 1.7;   // (los de soldados.js: cuanto se hunde en el pozo, y los metros por ciclo de carrera)
const HUMOS_MAX = 14;
let semilla = 2105;
const rnd = () => ((semilla = (semilla * 16807) % 2147483647) / 2147483647);
const entre = (a, b) => a + rnd() * (b - a);
const uno = l => l[(rnd() * l.length) | 0];
const alto = (x, z) => Math.max(0, mundo.sueloH(x, z));
const nada = () => {};

export function crear() {
  semilla = 2105;
  return BATALLAS.map(D => {
    const [x0, z0] = mundo.lonLatLocal(D.lon, D.lat), r = D.rumbo * Math.PI / 180;
    const B = { D, x: x0 + D.corre[0], z: z0 + D.corre[1], fx: Math.sin(r), fz: -Math.cos(r), gente: [], grupos: [], pozos: [], trincheras: [], banderas: [], cosas: [], camillas: [],
      tiros: [], caen: [], linea: 0, estado: 'ataca', t: 0, turno: 0, turnoT: 0, encimaT: 0, caidos: { gb: 0, arg: 0 }, piqueT: 0, muereT: 4, cruceT: 3, dist: 1e9, humos: [], boom: nada, suena: nada };
    // s = hacia donde atacan, l = a lo ancho
    B.en = (s, l) => [B.x + B.fx * s - B.fz * l, B.z + B.fz * s + B.fx * l];
    B.yaw = Math.atan2(B.fz, B.fx);
    const pone = (o, s, l) => { o.s = s; o.l = l; [o.x, o.z] = B.en(s, l); o.g = alto(o.x, o.z); return o; };
    const nuevo = (bando, rol, s, l, mas) => { const yaw = B.yaw + (bando === 'arg' ? Math.PI : 0), o = pone({ yaw, yaw0: yaw, bando, rol, hombres: 1, vivo: true, v: 0, anim: rnd() * 3, hund: 0, cd: rnd() * 4, rafaga: 0, vel: entre(...P.CORRE), post: 'tierra', t: rnd() * 3, ...mas }, s, l); B.gente.push(o); return o; };
    const seco = alto(B.x, B.z) >= 1;   // (sin el mapa cargado —las pruebas— todo da 0)
    // ---- LAS COSAS: vehiculos y estructuras (al agua no) ----
    for (const [que, s, l, giro] of D.cosas) {
      const c = pone({ que, C: COSAS[que], yaw: B.yaw + giro * Math.PI / 180, vivo: true, cd: entre(2, 6), rafaga: 0 }, s, l);
      if (c.g < 1 && seco) continue;
      c.vida = c.C.vida; c.s0 = s; inclina(c); B.cosas.push(c);
      if (c.C.humo) B.humos.push({ x: c.x, z: c.z, g: c.g, k: c.C.humo });
    }
    // ---- LOS POZOS: trincheras cortas, quebradas, con el parapeto para el lado de ellos ----
    D.pozos.forEach((n, k) => {
      for (let i = 0; i < n; i++) {
        const l = ((i + 0.5) / n - 0.5) * D.ancho * (k ? 0.8 : 1) + entre(-6, 6), s = D.lineas[k] + entre(-9, 9), q = entre(1, 3);
        // (de este a oeste mirando al ataque: asi el parapeto alto, que va a la izquierda del recorrido, queda adelante)
        const pts = [B.en(s + q, l - 7), B.en(s - q, l), B.en(s + q, l + 7)];
        B.pozos.push({ s, l, k }); B.trincheras.push({ pts });
        // (25/12, el autor: "no puede haber banderas super impecables en cualquier lado": una cada BANDERA_POZOS pozos, contando desde el del medio, y gastada)
        const [x, z] = B.en(s + 5, l + 9), fase = rnd() * 6.283, m = i - (n >> 1);
        if (m % BANDERA_POZOS === 0) B.banderas.push({ x, z, g: alto(x, z), bando: 'arg', esc: m ? 0.42 : 0.8, fase, estado: ['rota', 'jirones', 'agujereada'][(k + B.banderas.length) % 3], sem: 20 + k * 10 + i });
      }
    });
    // ---- LOS NUESTROS: los del mortero, los del 105, las ametralladoras en su nido, el jefe, el de la radio, los que acarrean, y los pozos ----
    const L0 = D.lineas[0], L1 = D.lineas[1], arg = (rol, a, b, mas) => nuevo('arg', rol, ...a, { linea: 0, casas: [a, b], demora: entre(0, 15), ...mas });
    arg('mort', [L0 + 62, 34], [L1 + 34, 30], { hombres: 2, cd: 4 }); arg('csr', [L0 + 14, -22], [L1 + 14, -30], { hombres: 2, cd: 9 });
    const nidos = B.cosas.filter(c => c.que === 'nido'), adel = nidos.filter(c => c.s < L0 + 40), atras = nidos.find(c => c.s > L0 + 40);
    for (const c of adel) arg('mag', [c.s + 2, c.l], atras ? [atras.s + 2, atras.l + (B.gente.length % 2 ? 2 : -2)] : [L1, c.l], { temple: 'firme' });
    arg('jefe', [L0 + 13, 8], [L1 + 13, 0]); arg('radio', [L0 + 17, 14], [L1 + 17, 6]);
    const caja = B.cosas.filter(c => c.que === 'cajones');
    for (let i = 0; i < 3; i++) arg('acarrea', [L0 + 20 + i * 3, 16 + i * 4], [L1 + 20 + i * 3, -36 + i * 4], { ida: i % 2 === 0, cajas: caja });
    for (let i = 0, n = D.arg - B.gente.reduce((a, o) => a + o.hombres, 0); i < n; i++) {
      const u = rnd(), a = lugar(B, 0, i), temple = u < TEMPLE.firme ? 'firme' : u < TEMPLE.firme + TEMPLE.alto ? 'alto' : 'guarda';
      arg('fusil', a, lugar(B, 1, i), { hund: ASOMA, temple, abajo: false, pozo: true });
    }
    // ---- ELLOS: en cada grupo un jefe o un radio, una ametralladora, a veces el del tubo, y fusileros ----
    for (let j = 0; j < D.grupos; j++) {
      const l = ((j + 0.5) / D.grupos - 0.5) * D.ancho * 1.15, s = D.salida + entre(-22, 14), G = { s, l, s0: s, clavado: 0, roto: false, turno: j % 2, gente: [] };
      for (let i = 0; i < D.porGrupo; i++) {
        const rol = i === 0 ? (j % 3 === 1 ? 'radio' : 'jefe') : i === 2 ? 'mag' : i === 5 && j % 4 === 2 ? 'tubo' : 'fusil', l0 = l + (i - (D.porGrupo - 1) / 2) * 3.6 + entre(-1.6, 1.6);
        G.gente.push(nuevo('gb', rol, s + entre(-9, 7), l0, { G, l0, fondo: entre(-20, 7) - (rol === 'jefe' ? 8 : 0) }));
      }
      B.grupos.push(G); B.banderas.push({ G, x: 0, z: 0, g: 0, bando: 'ru', esc: 0.36, fase: rnd() * 6.283 });   // (su banderin va con el grupo)
    }
    // (cuando llegas ya venian peleando: hay tres en el suelo)
    for (const j of [2, 5, 9]) { const o = B.grupos[j % B.grupos.length].gente[6]; caeSolo(B, o); if (!o.vivo) { pone(o, D.salida + 45 + j * 5, o.l0); o.cae = 1; } }
    nuevo('gb', 'mort', D.salida - 34, -20, { hombres: 2, cd: 2 });
    { const [x, z] = B.en(D.salida - 45, 0); B.banderas.push({ x, z, g: alto(x, z), bando: 'ru', esc: 0.9, fase: 1 }); }
    // LOS CAMILLEROS, dos por lado, atras
    for (const [bando, s, ll] of [['gb', D.salida - 60, 70], ['arg', L1 + 44, 24]]) B.camillas.push(pone({ bando, s0: s, l0: ll, est: 'base', yaw: B.yaw, v: 0, anim: 0, t: 0, h: null }, s, ll));
    // EL HUMO que se ve de lejos: tres focos, uno grande atras de la linea nuestra
    for (const [s, l, k] of [[L0 + 45, -D.ancho * 0.33, 2], [L0 - 40, D.ancho * 0.38, 1.3], [D.salida + 60, -D.ancho * 0.1, 0.9]]) { const [x, z] = B.en(s, l); B.humos.push({ x, z, g: alto(x, z), k }); }
    return B;
  });
}
/** El lugar del soldado `j` en los pozos de la linea `k`. */
function lugar(B, k, j) { const lista = B.pozos.filter(p => p.k === k), p = lista[j % lista.length]; return [p.s, p.l + ((Math.floor(j / lista.length) % 5) - 2) * 2.9 + entre(-0.5, 0.5)]; }
/** Como apoya en la loma: la pendiente a lo largo y a lo ancho. */
function inclina(c) { const d = 4; c.px = (alto(c.x + d, c.z) - alto(c.x - d, c.z)) / (2 * d); c.pz = (alto(c.x, c.z + d) - alto(c.x, c.z - d)) / (2 * d); }

/** Va hacia (s, l) a `v` m/s; true al llegar. */
function hacia(B, o, s, l, v, dt) {
  const ds = s - o.s, dl = l - o.l, d = Math.hypot(ds, dl);
  if (d < 0.8) { o.v = 0; return true; }
  const k = Math.min(1, v * dt / d), x = o.x, z = o.z;
  o.s += ds * k; o.l += dl * k; [o.x, o.z] = B.en(o.s, o.l); o.v = v; o.yaw = Math.atan2(o.z - z, o.x - x); o.g = alto(o.x, o.z); o.anim += dt * v / ZANCADA * 3;
  return false;
}
/** Un tiro de `o` hacia (x, y, z), con su error en radianes de costado y de altura. */
function tira(B, o, x, y, z, lado, arriba) {
  if (B.tiros.length >= P.TIROS) return;
  const y0 = o.g + (o.boca || (o.post === 'tierra' || o.rol === 'mag' ? 1 : 3.4) - (o.pozo && !o.v ? 1.4 : 0)), dx = x - o.x, dz = z - o.z, d = Math.hypot(dx, dz) || 1, a = Math.atan2(dz, dx) + lado, e = Math.atan2(y - y0, d) + arriba;
  const c = Math.cos(e) * P.BALA_V;
  B.tiros.push({ x: o.x + Math.cos(a) * 2, y: y0, z: o.z + Math.sin(a) * 2, vx: Math.cos(a) * c, vy: Math.sin(e) * P.BALA_V, vz: Math.sin(a) * c, t: 0, vida: arriba > 0.03 ? entre(1.4, 2.2) : Math.min(2, d / P.BALA_V * 1.35), arg: o.bando === 'arg' });
}
const alAzar = (lista, cond) => { for (let i = 0; i < 8; i++) { const o = lista[(rnd() * lista.length) | 0]; if (o && cond(o)) return o; } return null; };
/** Uno cae. `golpe`: lo levanta la explosion. Los de una pieza (mortero, 105) caen los dos. */
function cae(B, o, golpe) {
  if (!o.vivo) return;
  o.vivo = false; o.v = 0; o.cae = 0; o.salto = golpe ? entre(2, 5) : 0; o.herido = o.hombres === 1 && rnd() < P.HERIDO; o.t = 0;
  if (o.hund) o.hund = 0.8;
}
/** Uno cae SOLO, sin vos: hasta el tope del dato. */
function caeSolo(B, o, golpe) { const k = o.bando === 'gb' ? 0 : 1; if (!o.vivo || o.hombres > 1 || B.caidos[o.bando] >= B.D.caidos[k]) return false; B.caidos[o.bando]++; cae(B, o, golpe); return true; }
function rompe(B, c) {
  if (!c.vivo || !c.C.rompe) return false;
  c.vivo = false; c.rotoT = B.t; B.boom(c.x, c.g + 2, c.z, c.que.startsWith('cajones') ? 0.6 : 1, c.C.rompe);
  if (B.dist < 3500) B.suena('exHeavyDist', 0.6 * (1 - B.dist / 3500));
  if (B.humos.length < HUMOS_MAX && !c.que.startsWith('cajones')) B.humos.push({ x: c.x, z: c.z, g: c.g, k: 0.5 });
  return true;
}
/** Una granada que cae en (s, l) dentro de `T` segundos. `lista`: a los que alcanza. */
const granada = (B, s, l, T, bando, esc) => B.caen.push({ s, l, t: T, bando, esc });

/** Un cuadro. `A` = el avion ({ x, z, alto }); `boom` = islas.js `estallido`; `suena(cual, volumen)`. */
export function paso(L, dt, A, boom, suena = nada) {
  for (const B of L) {
    B.dist = Math.hypot(B.x - A.x, B.z - A.z); B.boom = boom; B.suena = suena;
    if (B.dist > P.VIVE) { B.tiros.length = 0; continue; }
    B.t += dt; B.muereT -= dt;
    avanzan(B, dt, A); defienden(B, dt); piezas(B, dt); cosas(B, dt); camilleros(B, dt); tiros(B, dt);
    for (const o of B.gente) if (!o.vivo) { o.cae = Math.min(1, o.cae + dt * 2.4); o.t += dt; }
    for (const f of B.banderas) if (f.G) { const [x, z] = B.en(f.G.s - 3, f.G.l); f.x = x; f.z = z; f.g = alto(x, z); }
  }
}

function avanzan(B, dt, A) {
  const D = B.D, tope = D.lineas[B.linea] - P.FRENA;
  if ((B.turnoT -= dt) <= 0) { B.turno = 1 - B.turno; B.turnoT = P.TURNO; }
  let llegaron = 0, rotos = 0;
  for (const G of B.grupos) {
    G.clavado = Math.max(0, G.clavado - dt);
    // (el grupo es donde esta su gente)
    let n = 0, s = 0, l = 0;
    for (const o of G.gente) if (o.vivo) { n++; s += o.s; l += o.l; }
    if (n) { G.s += (s / n - G.s) * Math.min(1, dt * 2); G.l += (l / n - G.l) * Math.min(1, dt * 2); }
    if (!G.roto && n <= D.porGrupo / 2) G.roto = true;
    if (G.roto) rotos++;
    const [gx, gz] = B.en(G.s, G.l);
    // TU PASADA: los que tenes abajo, al suelo
    if (Math.hypot(gx - A.x, gz - A.z) < P.PASADA.R && A.alto - alto(gx, gz) < P.PASADA.ALTO) G.clavado = Math.max(G.clavado, entre(...P.PASADA.T));
    const vuelve = G.roto || B.estado === 'cortado';
    if (!G.roto && G.s > tope - 24) llegaron++;
    for (const o of G.gente) {
      if (!o.vivo) continue;
      // al suelo: cada uno tarda lo suyo en reaccionar
      if (G.clavado) { if ((o.susto = (o.susto ?? rnd() * 0.7) - dt) <= 0) { asusta(o); } if (o.meta && hacia(B, o, ...o.meta, o.vel, dt)) { o.meta = null; o.yaw = o.yaw0; } continue; }
      o.susto = undefined; o.asustado = false;
      const fin = vuelve ? G.s0 : tope + o.fondo;
      if (o.meta) { if (hacia(B, o, ...o.meta, o.vel * (vuelve ? 1.15 : 1), dt)) para(B, o, vuelve); continue; }
      o.v = 0;
      // SALE CUANDO QUIERE: se le termino la espera, a su medio frente le toca avanzar, y todavia tiene adonde
      if ((o.t -= dt) <= 0 && (vuelve || G.turno === B.turno) && Math.abs(fin - o.s) > 3) {
        const d = entre(...P.TRAMO) * (vuelve ? 1.6 : 1), falta = fin - o.s;
        o.meta = [o.s + Math.sign(falta) * Math.min(Math.abs(falta), d), o.l0 + entre(-7, 7)]; continue;
      }
      dispara(B, o, dt);
    }
  }
  if (B.estado !== 'ataca') return;
  if (rotos >= B.grupos.length * 0.6) { B.estado = 'cortado'; return; }
  B.encimaT = llegaron >= (B.grupos.length - rotos) * 0.6 ? B.encimaT + dt : 0;
  if (B.encimaT > P.AGUANTA && B.linea < D.lineas.length - 1) { B.linea++; B.encimaT = 0; B.replT = 0; }
}
/** Con el avion encima, cada uno hace lo suyo: se tira, se agacha, o corre unos metros a cubrirse. */
function asusta(o) {
  if (o.asustado) { if (!o.meta) o.v = 0; return; }
  o.asustado = true; o.v = 0; o.t = entre(0.2, 2.5);
  const u = rnd(); o.post = u < 0.4 ? 'tierra' : 'rod'; o.meta = u > 0.75 ? [o.s - entre(4, 14), o.l + entre(-12, 12)] : null;
}
function para(B, o, vuelve) {
  o.meta = null; o.yaw = o.yaw0 + entre(-0.25, 0.25); o.t = vuelve ? entre(0.2, 1.2) : entre(...P.PARA);
  const u = rnd(); o.post = u < 0.5 ? 'rod' : u < 0.72 ? 'tierra' : 'apunta';
}
function dispara(B, o, dt) {
  if (o.rol === 'jefe' || o.rol === 'radio' || (o.cd -= dt) > 0) return;
  const mag = o.rol === 'mag', q = o.blanco = o.rafaga > 0 && o.blanco && o.blanco.vivo ? o.blanco : alAzar(B.gente, e => e.vivo && e.bando === 'arg');
  if (!q) return;
  // EL DEL TUBO: un cohete cada tanto, que revienta en el parapeto
  if (o.rol === 'tubo') { o.cd = entre(9, 16); B.boom(o.x, o.g + 3, o.z, 0.16, 'humea'); const d = Math.hypot(q.s - o.s, q.l - o.l); if (d < 230) granada(B, q.s - entre(2, 9), q.l + entre(-6, 6), d / 190, 'gb', 0.3); return; }
  if (o.rafaga <= 0) o.rafaga = mag ? 5 + ((rnd() * 6) | 0) : 1 + ((rnd() * 3) | 0);
  o.cd = --o.rafaga > 0 ? (mag ? 0.09 : 0.2) : mag ? entre(1.8, 4) : entre(2.4, 6);
  tira(B, o, q.x, q.g + 1.5, q.z, entre(-0.02, 0.02), entre(-0.008, 0.012));
}

function defienden(B, dt) {
  if (B.replT !== undefined) B.replT += dt;
  // SE CRUZAN DE UN POZO A OTRO: de a uno, cada tanto
  if ((B.cruceT -= dt) <= 0) { B.cruceT = entre(2.5, 6); const o = alAzar(B.gente, e => e.pozo && e.vivo && !e.meta && e.linea === B.linea); if (o) o.meta = lugar(B, B.linea, (rnd() * 40) | 0); }
  for (const o of B.gente) {
    if (o.bando !== 'arg' || !o.vivo) continue;
    // EL REPLIEGUE: cada uno cuando puede; los ultimos cubren
    if (o.linea < B.linea) {
      if (B.replT > o.demora) { o.linea = B.linea; o.meta = o.casas[B.linea].slice(); o.apurado = true; }
    }
    if (o.meta) {
      o.hund += (0 - o.hund) * Math.min(1, dt * 6);
      if (!hacia(B, o, ...o.meta, o.hombres > 1 ? 2.6 : o.vel * (o.rol === 'jefe' && !o.apurado ? 0.6 : o.caja ? 0.75 : 1.1), dt)) continue;
      o.meta = null; o.apurado = false; o.yaw = o.yaw0; o.t = entre(1, 4); o.caja = false;
    }
    o.v = 0;
    if (o.hombres > 1) continue;                                     // (el mortero y el 105: `piezas`)
    if (o.rol === 'jefe') { if ((o.t -= dt) <= 0) o.meta = [B.D.lineas[o.linea] + entre(9, 17), entre(-0.4, 0.4) * B.D.ancho]; continue; }
    if (o.rol === 'radio') continue;
    if (o.rol === 'acarrea') {
      if ((o.t -= dt) > 0) continue;
      const c = o.cajas.find(q => q.vivo && Math.abs(q.s - B.D.lineas[o.linea]) < 60);
      if (o.ida && c) { o.meta = [c.s + 4, c.l + entre(-3, 3)]; o.ida = false; } else { const q = lugar(B, o.linea, (rnd() * 40) | 0); o.meta = [q[0] + 5, q[1]]; o.caja = !!c; o.ida = true; }
      continue;
    }
    if ((o.t -= dt) <= 0) {
      o.abajo = !o.abajo;
      const [a, b] = o.temple === 'guarda' ? (o.abajo ? [5, 11] : [0.8, 1.8]) : o.temple === 'alto' ? (o.abajo ? [1.5, 4] : [2.5, 5]) : (o.abajo ? [0.8, 1.8] : [5, 10]);
      o.t = entre(a, b);
    }
    const h = !o.pozo ? 0 : o.abajo ? ABAJO : ASOMA;
    o.hund += (h - o.hund) * Math.min(1, dt * (h > o.hund ? 9 : 3));
    if (o.abajo || (o.cd -= dt) > 0) continue;
    // (el que apunta elige al que corre)
    const q = o.temple === 'firme' && alAzar(B.gente, e => e.vivo && e.bando === 'gb' && e.v > 0) || alAzar(B.gente, e => e.vivo && e.bando === 'gb');
    if (!q) continue;
    o.yaw = Math.atan2(q.z - o.z, q.x - o.x);
    const mag = o.rol === 'mag';
    if (o.temple === 'firme') {
      if (mag) { if (o.rafaga <= 0) o.rafaga = 6 + ((rnd() * 5) | 0); o.cd = --o.rafaga > 0 ? 0.09 : entre(1.6, 3.4); } else o.cd = entre(1.1, 2.4);
      tira(B, o, q.x, q.g + 1.5, q.z, entre(-0.015, 0.015), entre(-0.004, 0.008));
      if (B.muereT <= 0 && q.v > 0 && caeSolo(B, q)) B.muereT = entre(9, 18);
    } else { if (o.rafaga <= 0) o.rafaga = 4 + ((rnd() * 5) | 0); o.cd = --o.rafaga > 0 ? entre(0.08, 0.2) : entre(1.5, 4); tira(B, o, q.x, q.g + 2, q.z, entre(-0.12, 0.12), entre(0.03, 0.2)); }
  }
}

/** LOS MORTEROS Y EL 105: el fogonazo, el vuelo y la caida. */
function piezas(B, dt) {
  for (const o of B.gente) {
    if (o.hombres < 2 || !o.vivo || o.v || (o.cd -= dt) > 0) continue;
    if (o.rol === 'csr') {
      // el 105 le tira al vehiculo de ellos mas expuesto: al Land Rover le pega; al blindado, solo cerca
      o.cd = entre(9, 14);
      const c = B.cosas.find(q => q.vivo && q.que === 'landrover') || B.cosas.find(q => q.vivo && q.que === 'scimitar');
      if (!c) continue;
      o.yaw = Math.atan2(c.z - o.z, c.x - o.x);
      const atras = 3; B.boom(o.x - Math.cos(o.yaw) * atras, o.g + 2, o.z - Math.sin(o.yaw) * atras, 0.3, 'fuego');
      const da = c.que === 'landrover' && (o.tiros = (o.tiros || 0) + 1) % 3 === 0;
      B.caen.push({ s: c.s + (da ? 0 : entre(9, 16)), l: c.l + (da ? 0 : entre(-12, 12)), t: Math.hypot(c.s - o.s, c.l - o.l) / 380, bando: 'arg', esc: 0.4, cosa: da ? c : null });
      continue;
    }
    o.cd = entre(...P.MORTERO[o.bando]);
    B.boom(o.x, o.g + 4, o.z, 0.14, 'fuego');
    if (o.bando === 'gb') granada(B, B.D.lineas[B.linea] + entre(-30, 26), entre(-0.55, 0.55) * B.D.ancho, P.MORTERO.T, 'gb', 0.32);
    else { const q = alAzar(B.gente, e => e.vivo && e.bando === 'gb' && e.G); if (q) granada(B, q.s + entre(-10, 14), q.l + entre(-10, 10), P.MORTERO.T, 'arg', 0.32); }
  }
  let n = 0;
  for (const q of B.caen) {
    if ((q.t -= dt) > 0) { B.caen[n++] = q; continue; }
    const [x, z] = B.en(q.s, q.l), g = alto(x, z);
    if (B.dist < 5000) B.boom(x, g, z, q.esc, 'fuego');
    if (B.dist < 2600) B.suena('exHeavyDist', 0.3 * (1 - B.dist / 2600));
    if (q.cosa) rompe(B, q.cosa);
    let cayo = 0;
    for (const o of B.gente) {
      if (!o.vivo || o.bando === q.bando || Math.hypot(o.s - q.s, o.l - q.l) > P.MORTERO.R) continue;
      if (o.pozo && !o.meta) { o.abajo = true; o.t = entre(2, 5); }                       // (en el pozo: se agachan)
      else if (B.muereT <= 0 && cayo < 2 && Math.hypot(o.s - q.s, o.l - q.l) < P.MORTERO.R * 0.5 && caeSolo(B, o, true)) cayo++;
      else if (o.G && !o.G.clavado) { o.meta = null; o.post = 'tierra'; o.v = 0; o.t = entre(1.5, 4); }
    }
    if (cayo) B.muereT = entre(9, 18);
  }
  B.caen.length = n;
}

/** LOS BLINDADOS: van despacio atras de su gente y tiran rafagas del 30. */
function cosas(B, dt) {
  let s = 0; for (const G of B.grupos) s += G.s / B.grupos.length;
  for (const c of B.cosas) {
    c.v = 0;
    if (!c.vivo || c.que !== 'scimitar') continue;
    const meta = B.estado === 'cortado' ? c.s0 : Math.min(s - 34, B.D.lineas[0] - 120), d = meta - c.s;
    if (Math.abs(d) > 6 || (c.anda && Math.abs(d) > 1)) { c.anda = true; c.v = 2.4; c.s += Math.sign(d) * Math.min(Math.abs(d), 2.4 * dt); [c.x, c.z] = B.en(c.s, c.l); c.g = alto(c.x, c.z); inclina(c); } else c.anda = false;
    if ((c.cd -= dt) > 0) continue;
    const q = c.rafaga > 0 && c.q || alAzar(B.gente, e => e.vivo && e.bando === 'arg');
    if (!q) continue;
    if (c.rafaga <= 0) c.rafaga = 5; c.q = q; c.cd = --c.rafaga > 0 ? 0.22 : entre(4, 8); c.boca = 3.4; c.bando = 'gb';
    tira(B, c, q.x, q.g + 1, q.z, entre(-0.02, 0.02), entre(-0.004, 0.012));
  }
}

/** LOS CAMILLEROS: van a buscar al herido, lo cargan y lo llevan atras. */
function camilleros(B, dt) {
  for (const c of B.camillas) {
    c.v = 0;
    if (c.est === 'base') { c.h = B.gente.find(o => !o.vivo && o.herido && !o.ido && !o.van && o.bando === c.bando && o.t > P.CAMILLA) || null; if (c.h) { c.h.van = true; c.est = 'va'; } }
    else if (c.est === 'va') { if (hacia(B, c, c.h.s, c.h.l, 5, dt)) { c.est = 'carga'; c.t = 2.2; } }
    else if (c.est === 'carga') { if ((c.t -= dt) <= 0) { c.h.ido = true; c.est = 'lleva'; } }
    else if (hacia(B, c, c.s0, c.l0, 3.4, dt)) c.est = 'base';
  }
}

function tiros(B, dt) {
  B.piqueT -= dt;
  let n = 0;
  for (const q of B.tiros) {
    q.t += dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt;
    if (q.t >= q.vida) continue;
    if (q.y < alto(q.x, q.z)) { if (B.piqueT <= 0 && B.dist < P.CERCA) { B.piqueT = 0.22; B.boom(q.x, alto(q.x, q.z) + 0.2, q.z, 0.45, 'terrones'); } continue; }
    B.tiros[n++] = q;
  }
  B.tiros.length = n;
}

/** Tu bala en (x, z) a la altura `y`: true si le dio a algo. `amigo` se llama si era nuestro. */
export function bala(L, x, z, y, amigo) {
  for (const B of L) {
    if (Math.hypot(x - B.x, z - B.z) > 600) continue;
    for (const G of B.grupos) { const [gx, gz] = B.en(G.s, G.l); if (Math.hypot(gx - x, gz - z) < P.BALA && y < alto(gx, gz) + 25) G.clavado = Math.max(G.clavado, entre(...P.PASADA.T)); }
    for (const c of B.cosas) {
      if (!c.vivo || !c.C.rompe || Math.abs(c.x - x) > c.C.r || Math.abs(c.z - z) > c.C.r || y > c.g + c.C.h) continue;
      if (rnd() < 0.5) B.boom(x, Math.max(y, c.g + 1), z, 0.5, 'astillas');
      if (--c.vida <= 0) { rompe(B, c); if (deLosNuestros(c)) amigo(B.D.n); }
      return true;
    }
    for (const o of B.gente) {
      if (!o.vivo || Math.abs(o.x - x) > 2.5 || Math.abs(o.z - z) > 2.5 || y > o.g + 4 || (o.pozo && o.abajo && !o.meta)) continue;
      cae(B, o); if (o.bando === 'arg') amigo(B.D.n);
      return true;
    }
  }
  return false;
}
const deLosNuestros = c => c.C.bando === 'arg' || (c.que === 'carpa' && c.s > 0);
/** Tu bomba en (x, z). */
export function bomba(L, x, z, amigo) {
  for (const B of L) {
    if (Math.hypot(x - B.x, z - B.z) > 800) continue;
    let nuestro = false;
    for (const c of B.cosas) if (c.C.rompe && Math.hypot(c.x - x, c.z - z) < P.BOMBA_MATA + c.C.r && rompe(B, c)) nuestro = nuestro || deLosNuestros(c);
    for (const o of B.gente) if (o.vivo && Math.hypot(o.x - x, o.z - z) < P.BOMBA_MATA) { cae(B, o, true); nuestro = nuestro || o.bando === 'arg'; }
    for (const G of B.grupos) { const [gx, gz] = B.en(G.s, G.l); if (Math.hypot(gx - x, gz - z) < P.BOMBA) G.clavado = Math.max(G.clavado, 1.6 * entre(...P.PASADA.T)); }
    for (const o of B.gente) if (o.bando === 'arg' && Math.hypot(o.x - x, o.z - z) < P.BOMBA / 2) { o.abajo = true; o.t = entre(3, 6); }
    if (nuestro) amigo(B.D.n);
  }
}

/** Que malla lleva ahora (assets/mallas), o null si no se dibuja. */
export function pose(o) {
  const b = o.bando === 'arg' ? 'arg' : 'brit', f = '024'[Math.floor(o.anim) % 3];
  if (!o.vivo) return o.ido ? null : o.cae < 1 && o.hombres === 1 ? `isl_corre_${b}_2` : 'bt_caido_' + b;
  if (o.hombres > 1) return o.v ? `isl_carga_${b}_${f}` : `bt_${o.rol}_${b}`;
  if (o.v > 0) return `isl_${o.caja ? 'carga' : 'corre'}_${b}_${f}`;
  if (o.rol === 'mag' || o.rol === 'jefe' || o.rol === 'radio') return o.asustado && o.rol !== 'mag' ? (o.post === 'tierra' ? 'isl_tierra_' : 'bt_rod_') + b : `bt_${o.rol}_${b}`;
  if (b === 'arg') return o.pozo && o.abajo ? 'isl_corre_arg_0' : o.pozo ? 'bt_apunta_arg' : 'bt_rod_arg';
  return o.post === 'tierra' ? 'isl_tierra_brit' : o.rol === 'tubo' ? 'bt_tubo_brit' : `bt_${o.post}_brit`;
}

/** (sonda) como va cada una */
const cuenta = (B, b) => B.gente.reduce((a, o) => a + (o.bando === b && o.vivo ? o.hombres : 0), 0);
export const informe = L => L.map(B => ({ n: B.D.n, x: Math.round(B.x), z: Math.round(B.z), estado: B.estado, linea: B.linea, t: Math.round(B.t), dist: Math.round(B.dist), tiros: B.tiros.length,
  arg: cuenta(B, 'arg'), gb: cuenta(B, 'gb'), clavados: B.grupos.filter(G => G.clavado > 0).length, corren: B.gente.filter(o => o.vivo && o.v > 0).length, llevados: B.gente.filter(o => o.ido).length,
  rotas: B.cosas.filter(c => !c.vivo).map(c => c.que).join(), frente: Math.round(Math.max(...B.grupos.map(G => G.s))) }));

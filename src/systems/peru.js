// EL REGALO DEL PERU, VOLADO (17/12, el autor via DEMO). La carta de uso trae dos Mirage 5P que:
//   1. VUELAN como el jugador: cada uno con su posicion y su velocidad, acelera de a poco, se inclina con lo que corre de
//      costado, cabecea con lo que sube o baja, rola entero para esquivar (y alguno de lujo), baja a rasante cuando no hay
//      nada adelante y trepa o rodea lo que se le cruza. Nada de recorrido fijo.
//   2. TE DEFIENDEN: le tiran a lo que esta en TU camino derecho (AA, manpad, Harrier de frente, helicoptero, radar…) y a
//      los misiles que vienen hacia vos, de a rafagas, con el cañon del Mirage (data/canones.js `defa30`, ⚠ sin fuente).
//      Los misiles guiados se van contra ellos (el `cebo` aliado de siempre, systems/collision.js) — y ahora les pegan.
//   3. SON MORTALES: 100 de salud y la MISMA tabla de daño que el jugador (core/damage.js DMG: misil 45, rafaga 22…;
//      lo que no esta en la tabla —chocar— mata). Esquivan algunas cosas (PERU.ESQ, con un tonel). Si caen, caen.
// Duran PERU.DUR segundos; despues los que quedan se van trepando y abriendose. Si caen los dos, la carta termina.
// Todo esto es logica pura sobre `run.peru` + lo que el juego le pasa (`mundo`): se mide en Node (tools/unit.js).
import { DMG, isFatal } from '../core/damage.js';
import { hitbox } from '../core/hitbox.js';
import { CANONES } from '../data/canones.js';

/** Los numeros de la carta.
 *  DUR / ENTRA / SE_VA  s de defensa, de entrada (desde atras de la camara) y de salida
 *  SLOT    donde va cada uno sin nada que hacer: de costado (x), arriba tuyo (y), adelante (z, el jugador esta en PZ 14)
 *  CEBOS   cuantos misiles se puede llevar cada uno · SALUD  la de cada avion · ESQ  chance de esquivar un tiro
 *  V       velocidad maxima de costado / vertical / de profundidad · K / AMORT  el resorte de la direccion
 *  MIRA    desde/hasta donde busca blancos (z adelante suyo: mas cerca que Z0 rompe el ataque y trepa), y cuan lejos de tu
 *          carril (x) · ALINEA  cuan cerca para tirar
 *  EVITA   cuanto adelante mira para no chocar · CAJA  su caja (media ala, media altura)
 *  RAS     la bajada a rasante: cada cuanto, cuanto dura, a que altura · TONEL  s de la vuelta entera
 *  LUJO    cada cuanto un tonel de lujo (sin esquivar nada) · CAE  s de la caida antes del pique */
export const PERU = {
  DUR: 30, ENTRA: 3, SE_VA: 4,
  SLOT: { X: [-8, 8], Y: 3, Z: [22, 25] },
  CEBOS: 4, SALUD: 100, ESQ: 0.45,
  V: { X: 24, Y: 18, Z: 26 }, K: 3.2, AMORT: 2.4,
  MIRA: { Z0: 35, Z1: 150, CARRIL: 16 }, ALINEA: { X: 2.6, Y: 2.2 },
  EVITA: { Z: 80, MARGEN_X: 2.4, MARGEN_Y: 1.8 }, CAJA: { W: 1.8, H: 0.9 },
  RAS: { CADA: [5, 9], DURA: [2.5, 4.5], ALTO: 1.4 }, PISO: 0.6,
  TONEL: 0.75, LUJO: [3.5, 7], CAE: 2.2,
  // EL VAIVEN (18/12, el autor via DEMO: "se ven super quietos, como figuritas"): nunca vuelan derechos. Cada uno, con su
  // fase, serpentea de costado (X, m), sube y baja (Y) y se adelanta y se atrasa respecto de vos (Z); P son los periodos (s).
  // Las inclinaciones salen de la velocidad: BANK y PITCH dicen cuanto de la pose da una velocidad a tope.
  VAIVEN: { X: 3.4, Y: 1.4, Z: 7, P: [3.6, 5.5, 13] }, BANK: 2.4, PITCH: 2.6, ATAQUE_Z: 8,
  // VOS (18/12, el autor via DEMO: "que NO choquen conmigo — cuando estan cerca se adelantan o se atrasan y te esquivan con
  // piruetas"): nunca te chocan (no hay choque contra el jugador). Su lugar nunca baja de Z + MIN; si igual te quedan CERCA
  // (de costado, de alto y de fondo), se adelantan ADELANTE, se abren de costado y tiran un tonel (uno cada TONEL_CD s)
  JUGADOR: { Z: 14, MIN: 6, CERCA: { X: 7, Y: 4.5, Z: 9 }, ADELANTE: 14, ABRE: 6, TONEL_CD: 2.5 },
  ESQUIVA_A: 40, APURO: 3, CHOQUE_PISO: 0.2, AVES: 6, SEPARA: { X: 9, Y: 4, EMPUJA: 7 },
  RAFAGA: { DURA: [0.25, 0.5], PAUSA: [0.3, 0.7], CAÑO: 0.8 },
};
const ARMA = CANONES.defa30;
const azar = (a, b, rnd) => a + rnd() * (b - a);
const lim = (v, m) => Math.max(-m, Math.min(m, v));

/** Arma la carta: dos Mirage abajo y atras de la camara, sanos. `cebo` es el señuelo de collision.js (aliado: no se consume),
 *  con dos ganchos: `esquiva(m)` (¿este misil pasa de largo?) y `golpe(m, causa)` (le pego). */
export function crearPeru(plane, rnd = Math.random) {
  const r = { t: 0, mir: [] };
  r.mir = PERU.SLOT.X.map((lx, i) => {
    const a = {
      i, x: plane.x + lx * 0.6, y: Math.max(PERU.PISO + 1, plane.y - 3), z: 2, vx: 0, vy: 0, vz: 0,
      bank: 0, pitch: 0, giro: 0, tonel: 0, tonelDir: 1, hp: PERU.SALUD, vivo: true, cae: null, fuera: false,
      ph: rnd() * 6.283, blanco: null, rasT: azar(PERU.RAS.CADA[0], PERU.RAS.CADA[1], rnd), rasHasta: 0, lujoT: azar(PERU.LUJO[0], PERU.LUJO[1], rnd),
      raf: { dura: 0, pausa: rnd() * 0.3, fireT: 0, lado: 1 }, golpeT: -9, disparo: false,
    };
    a.cebo = { x: a.x, y: a.y, z: a.z, aliado: true, n: 0, peru: a };
    return a;
  });
  return r;
}

export const peruVivos = r => !!r && r.mir.some(a => a.vivo);
/** ¿Esta defendiendo? (adentro de los DUR s y con alguno vivo) */
export const peruDefiende = r => !!r && r.t < PERU.DUR && peruVivos(r);
/** ¿Terminó del todo? (los vivos ya se fueron y los caidos ya cayeron) */
export const peruTermino = r => !r || r.mir.every(a => a.fuera || (!a.vivo && !a.cae));

function empezarTonel(a, dir) { if (a.tonel <= 0) { a.tonel = PERU.TONEL; a.tonelDir = dir || (Math.random() < 0.5 ? -1 : 1); } }

/** Le pegaron. `causa` como la del jugador; devuelve true si lo voltearon. */
export function golpear(r, a, causa, mundo) {
  if (!a.vivo) return false;
  a.hp = isFatal(causa) ? 0 : a.hp - DMG[causa];
  a.golpeT = r.t;
  if (a.hp > 0) { if (mundo && mundo.chispa) mundo.chispa(a.x, a.y, a.z); return false; }
  a.hp = 0; a.vivo = false; a.blanco = null;
  a.cae = { t: 0, vy: a.vy * 0.3, causa };
  a.cebo.z = 9999;   // collision.js suelta a los misiles que iban contra el
  if (mundo && mundo.explota) mundo.explota(a.x, a.y, a.z, causa);
  return true;
}

/** La causa que le corresponde a un misil o trazadora (la misma que arma collision.js para el jugador). */
export const causaDe = m => m.tracer ? 'death_gunfire' : m.tipo === 'wolf' ? (m.def === 'cat' ? 'death_seacat' : 'death_seawolf') : m.tipo === 'dart' ? 'death_seadart' : 'death_missile';

/** Lo que tiene adelante y en TU camino: el blanco que le conviene. Prioridad: el misil que va hacia vos, despues lo que
 *  tira (AA, manpad, aatruck), despues los aviones y lo demas con vida. Lo mas cercano de cada clase. */
function elegirBlanco(a, mundo, otros) {
  const { plane, obstacles, missiles } = mundo;
  let mejor = null, pMejor = -1, zMejor = 1e9;
  const tomado = o => otros.some(b => b !== a && b.vivo && b.blanco === o);
  const mira = (o, y, p) => {
    if (o.z < a.z + PERU.MIRA.Z0 || o.z > a.z + PERU.MIRA.Z1) return;
    if (Math.abs(o.x - plane.x) > PERU.MIRA.CARRIL) return;
    if (tomado(o)) p -= 0.5;   // si el otro ya le tira, mejor otra cosa
    if (p > pMejor || (p === pMejor && o.z < zMejor)) { mejor = o; pMejor = p; zMejor = o.z; }
  };
  for (const m of missiles) {
    if (m.done || m.tracer || m.cebo || m.senuelo || m.sinBlanco || m.tipo === 'aden' || m.aviso > 0) continue;
    mira(m, m.y, 3);
  }
  for (const o of obstacles) {
    if (o.hp === undefined || o.hp <= 0 || o.done || o.adorno) continue;
    const t = o.type;
    mira(o, o.y, t === 'aa' || t === 'manpad' || t === 'aatruck' ? 2 : t === 'jet' || t === 'helo' ? 1.5 : 1);
  }
  return mejor;
}

/** ¿Que se le cruza adelante? Devuelve { x, y } a donde ir para no chocar, o null. */
function evitar(a, dx, dy, mundo) {
  let res = null, zMin = 1e9;
  for (const o of mundo.obstacles) {
    if (o.done || o.adorno || o.type === 'fuel' || o.type === 'boom' || o.type === 'birds' || o.disp) continue;
    if (o.z < a.z || o.z > a.z + PERU.EVITA.Z || o.z > zMin) continue;
    const { hw, hh, oy } = hitbox(o);
    const mx = hw + PERU.CAJA.W + PERU.EVITA.MARGEN_X, my = hh + PERU.CAJA.H + PERU.EVITA.MARGEN_Y;
    // toca si toca donde QUIERE ir o donde VA A ESTAR cuando lo cruce (con la velocidad que lleva): sin lo segundo, apuntar
    // al costado de un mastil no lo sacaba de adentro si ya venia derecho hacia el
    const tc = Math.max(0, (o.z - a.z) / Math.max(1, mundo.spd + (a.vz || 0)));
    const px = a.x + a.vx * tc, py = a.y + a.vy * tc;
    if ((Math.abs(dx - o.x) > mx || Math.abs(dy - oy) > my) && (Math.abs(px - o.x) > mx || Math.abs(py - oy) > my)) continue;
    zMin = o.z;
    const arriba = oy + my;
    // lo bajo se salta por arriba; lo alto (mastiles, acantilados) se rodea por el lado mas cerca
    res = arriba < 16 ? { x: dx, y: arriba + 0.3 } : { x: o.x + (dx >= o.x ? 1 : -1) * (mx + 0.5), y: dy };
  }
  return res;
}

/** La rafaga (las mismas balas de los compañeros: game.js rafagaCompa), con el cañon del Mirage. */
function rafaga(a, dt, o, mundo, rnd) {
  const r = a.raf;
  if (!o) { r.dura = 0; r.pausa = Math.max(0, r.pausa - dt); return false; }
  if (r.dura <= 0) {
    r.pausa -= dt;
    if (r.pausa > 0) return false;
    r.dura = azar(PERU.RAFAGA.DURA[0], PERU.RAFAGA.DURA[1], rnd); r.fireT = 0;
  }
  r.dura -= dt;
  if (r.dura <= 0) r.pausa = azar(PERU.RAFAGA.PAUSA[0], PERU.RAFAGA.PAUSA[1], rnd);
  r.fireT -= dt;
  let tiro = false;
  while (r.fireT <= 0) {
    r.fireT += 1 / ARMA.cad; r.lado = -r.lado;
    const bx = a.x + r.lado * PERU.RAFAGA.CAÑO, z0 = a.z + 2;
    mundo.bullets.push({ x: bx, y: a.y, z: z0, x0: bx, y0: a.y, z0, tx: o.x, ty: o.y === undefined ? a.y : o.y, zt: Math.max(z0 + 5, o.z),
      path: true, compa: true, peru: true, dano: ARMA.dano });
    tiro = true;
  }
  return tiro;
}

/** Un cuadro. `mundo`: { plane, obstacles, missiles, bullets, spd, piso(x, z), explota(x,y,z,causa), chispa(x,y,z),
 *  pique(x,z), humo(x,y,z) }. Devuelve cuantos tiros salieron (para el sonido). */
export function pasoPeru(r, dt, mundo, rnd = Math.random) {
  if (!r) return 0;
  r.t += dt;
  const { plane, missiles, obstacles } = mundo;
  const defiende = r.t < PERU.DUR;
  let tiros = 0;
  // LOS MISILES: los guiados que vienen se van contra el Mirage vivo mas cerca (hasta CEBOS cada uno), como antes
  if (defiende && r.t > PERU.ENTRA * 0.5) for (const m of missiles) {
    if (m.done || m.cebo || m.senuelo || m.sinBlanco || m.tracer || m.tipo === 'aden' || m.fase === 'perdido' || m.fase === 'estallido') continue;
    let mejor = null, dMin = 1e9;
    for (const a of r.mir) { if (!a.vivo || a.cebo.n >= PERU.CEBOS) continue; const d = Math.abs(a.x - m.x) + Math.abs(a.y - m.y); if (d < dMin) { dMin = d; mejor = a; } }
    if (mejor) { m.cebo = mejor.cebo; mejor.cebo.n++; m.peruEsq = rnd() < PERU.ESQ; }
  }
  for (const a of r.mir) {
    if (a.fuera) continue;
    a.disparo = false;
    const piso = mundo.piso ? mundo.piso(a.x, a.z) : 0;
    // CAYENDO: sin mando, rolando y echando humo hasta el agua
    if (a.cae) {
      const c = a.cae; c.t += dt; c.vy -= 9 * dt;
      a.y += c.vy * dt; a.x += a.vx * dt; a.vx *= 1 - 0.5 * dt; a.z -= mundo.spd * 0.15 * dt;
      a.giro += 420 * a.tonelDir * dt; a.pitch = Math.max(-0.7, a.pitch - 0.8 * dt);
      if (mundo.humo) mundo.humo(a.x, a.y, a.z);
      if (a.y <= piso || c.t > PERU.CAE) { if (mundo.pique) mundo.pique(a.x, a.z); a.cae = null; }
      continue;
    }
    if (!a.vivo) continue;
    // A DONDE QUIERE IR
    const slotX = plane.x + PERU.SLOT.X[a.i], slotZ = PERU.SLOT.Z[a.i] ?? 22;
    const V = PERU.VAIVEN, wt = r.t * 2 * Math.PI;
    let dx = slotX + Math.sin(wt / V.P[0] + a.ph) * V.X, dy = Math.max(plane.y + PERU.SLOT.Y, piso + 2.5) + Math.sin(wt / V.P[1] + a.ph * 1.3) * V.Y,
      dz = slotZ + Math.sin(wt / V.P[2] + a.ph) * V.Z;
    if (!defiende) {
      // SE VAN: trepando, abriendose y adelantandose
      const v = r.t - PERU.DUR;
      dx = plane.x + Math.sign(PERU.SLOT.X[a.i]) * (14 + v * 18); dy = plane.y + 6 + v * 9; dz = slotZ + v * 30;
      if (v > PERU.SE_VA) { a.fuera = true; a.cebo.z = 9999; continue; }
    } else {
      // EL BLANCO: se elige de nuevo cada cuadro (es barato) y se sostiene mientras siga ahi
      a.blanco = elegirBlanco(a, mundo, r.mir);
      const o = a.blanco;
      if (o) { dx = o.x + Math.sin(wt / V.P[0] + a.ph) * 0.8; dy = Math.max(piso + PERU.RAS.ALTO, o.y ?? dy); dz += PERU.ATAQUE_Z; }   // (se adelanta a tirar)
      else {
        // A RASANTE cuando no hay nada: baja un rato al agua y vuelve
        a.rasT -= dt;
        if (a.rasT <= 0 && a.rasHasta <= r.t) { a.rasHasta = r.t + azar(PERU.RAS.DURA[0], PERU.RAS.DURA[1], rnd); a.rasT = azar(PERU.RAS.CADA[0], PERU.RAS.CADA[1], rnd); }
        if (a.rasHasta > r.t) dy = piso + PERU.RAS.ALTO + Math.max(0, Math.sin(wt / V.P[1] + a.ph)) * 0.6;
        // EL TONEL DE LUJO
        a.lujoT -= dt;
        if (a.lujoT <= 0) { empezarTonel(a); a.lujoT = azar(PERU.LUJO[0], PERU.LUJO[1], rnd); }
      }
      // no se va lejos de tu carril
      dx = Math.max(plane.x - PERU.MIRA.CARRIL - 2, Math.min(plane.x + PERU.MIRA.CARRIL + 2, dx));
      // VOS: no se te meten encima. Lejos, su lugar no baja de Z + MIN; cerca, se adelantan, se abren y rolan
      { const J = PERU.JUGADOR;
        dz = Math.max(dz, J.Z + J.MIN);
        if (Math.abs(a.z - J.Z) < J.CERCA.Z && Math.abs(a.x - plane.x) < J.CERCA.X && Math.abs(a.y - plane.y) < J.CERCA.Y) {
          const lado = a.x >= plane.x ? 1 : -1;
          dz = Math.max(dz, J.Z + J.ADELANTE); dx = a.x + lado * J.ABRE;
          if (r.t - (a.tonelJ ?? -9) > J.TONEL_CD) { empezarTonel(a, lado); a.tonelJ = r.t; }
        } }
      // NO SE PISAN entre ellos (pero si se cruzan igual, chocan: abajo)
      for (const b of r.mir) if (b !== a && b.vivo && Math.abs(b.x - a.x) < PERU.SEPARA.X && Math.abs(b.y - a.y) < PERU.SEPARA.Y && Math.abs(b.z - a.z) < 12) {
        dx += (a.x >= b.x ? 1 : -1) * PERU.SEPARA.EMPUJA;
      }
      dy = Math.max(dy, piso + PERU.RAS.ALTO);   // (nada lo manda mas abajo que el rasante)
      // ESQUIVA: el misil que viene contra el, ya cerca, le hace tirar un tonel y un volantazo
      for (const m of missiles) {
        if (m.done || m.cebo !== a.cebo) continue;
        const gap = Math.hypot(m.x - a.x, m.y - a.y, m.z - a.z);
        if (gap < PERU.ESQUIVA_A) { empezarTonel(a, m.x >= a.x ? -1 : 1); if (gap < 16) dx = a.x + (m.x >= a.x ? -9 : 9); }
      }
      // LO QUE SE LE CRUZA: trepa o rodea — lo ULTIMO, que manda sobre todo lo de arriba (chocar es peor que todo)
      const ev = evitar(a, dx, dy, mundo);
      if (ev) { dx = ev.x; dy = ev.y; }
      a.apuro = ev ? PERU.APURO : 1;
    }
    // EL RESORTE: acelera hacia donde quiere, con su tope (se ve que maniobra, no que se teletransporta)
    const ap = a.apuro || 1;   // (esquivando un obstaculo tira mas fuerte de la palanca)
    a.vx = lim(a.vx + ((dx - a.x) * PERU.K * ap - a.vx * PERU.AMORT * Math.sqrt(ap)) * dt, PERU.V.X);
    a.vy = lim(a.vy + ((dy - a.y) * PERU.K * ap - a.vy * PERU.AMORT * Math.sqrt(ap)) * dt, PERU.V.Y * (ap > 1 ? 1.4 : 1));
    a.vz = lim(a.vz + ((dz - a.z) * PERU.K * 0.6 - a.vz * PERU.AMORT) * dt, PERU.V.Z);
    a.x += a.vx * dt; a.y += a.vy * dt; a.z += a.vz * dt;
    a.bank = lim(a.vx / PERU.V.X * PERU.BANK, 1); a.pitch = lim(a.vy / PERU.V.Y * PERU.PITCH, 0.7);
    // EL PISO MATA (no hay tope): el resorte lo lleva a rasante y casi siempre llega; si se pasa, se estrella
    if (a.y < piso + PERU.CHOQUE_PISO) { a.choque = 'piso'; golpear(r, a, 'death_choque_peru', mundo); continue; }
    if (a.tonel > 0) { a.tonel -= dt; a.giro += 360 / PERU.TONEL * a.tonelDir * dt; if (a.tonel <= 0) a.giro = 0; }
    Object.assign(a.cebo, { x: a.x, y: a.y, z: a.z });
    // TIRA si esta alineado con el blanco
    if (defiende && a.blanco) {
      const o = a.blanco, alin = Math.abs(o.x - a.x) < PERU.ALINEA.X && Math.abs((o.y ?? a.y) - a.y) < PERU.ALINEA.Y;
      if (rafaga(a, dt, alin ? o : null, mundo, rnd)) { tiros++; a.disparo = true; }
    } else rafaga(a, dt, null, mundo, rnd);
    // CHOCA: lo que le cruza la caja en este cuadro (la caja del obstaculo + la suya), o el piso
    const paso = mundo.spd * dt + 0.6;
    for (const o of obstacles) {
      if (o.done || o.adorno || o.type === 'fuel' || o.type === 'boom' || o.disp) continue;
      if (Math.abs(o.z - a.z) > paso) continue;
      // LA BANDADA: como al jugador, daña y no derriba (collision.js GOLPE_LEVE: 6), una vez por bandada
      if (o.type === 'birds') {
        if (Math.abs(o.x - a.x) < 4.5 && Math.abs(o.y - a.y) < 2.6 && !(o.peruToco && o.peruToco[a.i])) {
          (o.peruToco = o.peruToco || {})[a.i] = true;
          a.hp -= PERU.AVES; a.golpeT = r.t; if (a.hp <= 0) { a.hp = 1; a.choque = 'aves'; golpear(r, a, 'death_choque_peru', mundo); }
        }
        continue;
      }
      const { hw, hh, oy } = hitbox(o);
      if (Math.abs(o.x - a.x) < hw + PERU.CAJA.W && Math.abs(oy - a.y) < hh + PERU.CAJA.H) { a.choque = o.type; golpear(r, a, 'death_choque_peru', mundo); break; }
    }
    if (!a.vivo) continue;
    // ENTRE ELLOS: si las cajas se tocan, caen los dos
    for (const b of r.mir) if (b !== a && b.vivo && Math.abs(b.x - a.x) < PERU.CAJA.W && Math.abs(b.y - a.y) < PERU.CAJA.H * 1.5 && Math.abs(b.z - a.z) < 1.2) {
      a.choque = b.choque = 'entre'; golpear(r, a, 'death_choque_peru', mundo); golpear(r, b, 'death_choque_peru', mundo);
    }
    if (!a.vivo) continue;
    // LAS TRAZADORAS (del buque, del AA) que le pasan por la caja
    for (const m of missiles) {
      if (m.done || !m.tracer) continue;
      if (Math.abs(m.z - a.z) > (mundo.spd + 150) * dt + 1) continue;
      if (Math.abs(m.x - a.x) < PERU.CAJA.W && Math.abs(m.y - a.y) < PERU.CAJA.H + 0.3) {
        m.done = true; m.z = -99;   // la que le pega a el no te pega a vos
        if (rnd() >= PERU.ESQ) golpear(r, a, causaDe(m), mundo); else empezarTonel(a);
        if (!a.vivo) break;
      }
    }
  }
  // SI CAEN LOS DOS, la carta termina
  if (r.t < PERU.DUR && !peruVivos(r)) r.t = PERU.DUR;
  return tiros;
}

/** Los ganchos del cebo (los llama systems/collision.js cuando el misil llega al Mirage). */
export function esquivaCebo(c, m) { return !!(c.peru && m.peruEsq); }
export function golpeCebo(r, c, m, mundo) { if (c.peru) golpear(r, c.peru, causaDe(m), mundo); }

/** Lo que se dibuja: los vivos y los que caen, de atras para adelante. */
export function peruPoses(r) {
  if (!r) return [];
  return r.mir.filter(a => !a.fuera && (a.vivo || a.cae)).map(a => ({ x: a.x, y: a.y, z: a.z, bank: a.bank * 0.9,
    pose: { bank: a.bank, giro: a.giro, pitch: a.pitch }, cae: !!a.cae, golpe: r.t - a.golpeT < 0.25 })).sort((p, q) => q.z - p.z);
}

/** Lo que el HUD necesita: salud, si vive, y el tiempo que queda (0..1). */
export function peruHud(r) {
  if (!r) return null;
  return { queda: Math.max(0, 1 - r.t / PERU.DUR), mir: r.mir.map(a => ({ hp: a.hp / PERU.SALUD, vivo: a.vivo, golpe: r.t - a.golpeT < 0.4 })) };
}

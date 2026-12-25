// LOS TESTS DE REGRESION (5/12/2026, el autor: "Me desespera volver a errores viejos… hagamos un coverage como la gente").
//   npm run regresion
//
// QUE ES: el juego ENTERO corriendo en Node (tools/shim_dom.mjs le da un navegador de carton), con el reloj a mano
// (`cuadros(n)`) y las teclas a mano (`tecla('keydown', 'KeyQ')`). Nada se pilotea: cada test pone al juego en el
// estado que quiere con las sondas `window.__*` de game.js y mira lo que el juego hace. Corre en ~10 s.
//
// QUE CUIDA: las reglas de diseño que ya se rompieron alguna vez (memoria del proyecto y git log "otra vez / de vuelta"):
//   · SIN NAFTA = CAE PLANEANDO, nunca explota (5/12)                         · ERRAR LA BOMBA NO ROMPE AL AVION (27/9)
//   · DERRIBO POR CAUSA: misil revienta, bala/AA cae en llamas, choque se arrastra (12/10, 4/12)
//   · LA EYECCION Q+E en el arrastre (5/12)                                    · LA FILA DEL TABLERO: brujula entre gas y cañon (27/11)
//   · EL TUTORIAL: solo la etapa 4 mata (26/11), sin la cuenta 3-2-1 ni su beep (5/12); la cuenta SI en los modos
// Un test nuevo por cada regla que se rompa de nuevo: el bug arreglado no vuelve.
import './shim_dom.mjs';
import { cuadros, tecla } from './shim_dom.mjs';
import { LOOK as LOOK_UNA } from '../src/render/unaImagen.js';
import { test } from './partes.mjs';
import assert from 'node:assert/strict';
import { MODOS_NODE } from '../src/data/cuarentena.js';

// (el juego avisa por consola lo que no encuentra en Node —el mundo de LAS ISLAS sin Worker, imagenes—: se calla)
const errOrig = console.error, warnOrig = console.warn, logOrig = console.log;
console.error = console.warn = console.log = () => {};
// UPGRADE (23/12) viene prendido, y asi corre todo. Con el dibujo de antes: UPGRADE=no npm run regresion
const { UPGRADE } = await import('../src/core/upgrade.js'), CON_UPGRADE = process.env.UPGRADE !== 'no';
localStorage.setItem('rasante_upgrade', '"no"');   // (la clave vieja: un NO de cuando era de prueba no tiene que contar)
await import('../src/game.js');
const DE_FABRICA = { on: UPGRADE.on, pedido: UPGRADE.pedido };
UPGRADE.on = UPGRADE.pedido = CON_UPGRADE;
const hud = await import('../src/render/hud.js');
const { cfg } = await import('../src/core/state.js');
const ARRANQUE = cfg.start;   // ('runway': `__ciclo` lo deja en 'air' y VIENTOS ya no tendria carrera)
console.error = errOrig; console.warn = warnOrig; console.log = logOrig;

const w = globalThis;
const desp = () => JSON.parse(w.__despdbg());
const estado = () => desp().st;
const altura = () => JSON.parse(w.__exo()).y;
/** Corre cuadros hasta que `f()` sea cierto (o `max` cuadros). Devuelve cuantos tardo, o -1. */
function hasta(f, max = 3600, cada) {
  for (let i = 0; i < max; i++) { if (f()) return i; if (cada && i % 20 === 0) cada(); cuadros(1); }
  return -1;
}
const pulsar = c => { tecla('keydown', c); cuadros(2); tecla('keyup', c); };
/** Arranca un modo suelto (POR LA PATRIA = 'survival', CICLO = 'cycle') y espera a que el avion este volando. */
function volar(modo, avion = 'sky') {
  w.__ciclo(avion, modo);
  assert.notEqual(hasta(() => estado() === 'play'), -1, `${modo}: nunca llego a volar`);
  cuadros(20);
}
/** El despegue JUGABLE (VIENTOS, el tutorial): el gas es W (+ SHIFT en SUAVE) y los dialogos se aceptan con ENTER. */
/** VIENTOS DEL ATLANTICO (PAZ), desde la pista como lo arranca el jugador. */
function vientos() {
  cfg.start = ARRANQUE;
  w.__rapido('vientos_paz');
  assert.notEqual(despegarJugable(), -1, 'VIENTOS: nunca llego a volar');
}
function despegarJugable() {
  assert.notEqual(hasta(() => estado() === 'takeoff', 600), -1, 'nunca llego a la cabecera');   // (el modo anterior sigue en 'play' un rato)
  tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft');
  const n = hasta(() => estado() === 'play', 3600, () => pulsar('Enter'));
  tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft');
  return n;
}
/** Abre una etapa del tutorial (0 = la etapa 1) y la deja volando. */
function tutorial(k) {
  cfg.start = ARRANQUE; w.__beeps0(); w.__tutorial(k, 0);
  assert.notEqual(despegarJugable(), -1, `tutorial etapa ${k + 1}: nunca llego a volar`);
}

// ─── VIENTOS DEL ATLANTICO (va PRIMERO) ─────────────────────────────────────────────────────────────────────────
// (va antes de cualquier `__ciclo`: el modo suelto deja `startCiclo` pendiente en game.js reset y la mision siguiente
// arrancaria EN VUELO —ver el aviso del 5/12 en el informe—)
test('VIENTOS DEL ATLANTICO: la cuenta 3-2-1, la fila del tablero y sin nafta cae planeando', () => {
  w.__beeps0(); vientos();
  assert.ok(desp().beeps >= 3, `VIENTOS sin cuenta (${desp().beeps} beeps)`);
  cuadros(20); filaFija('VIENTOS');
  caePlaneando('VIENTOS');
});

// ─── LOS AROS DORADOS DE DESTREZA ───────────────────────────────────────────────────────────────────────────────
// (5/12, el autor: "cada 5 aros seguidos sin errar ni morir, el 6to es un circulo amarillo con las malvinas adentro… x5…
// El proximo aro vale x6 x7 y asi en secuencia sin errar, si erro uno tengo que reiniciar nuevamente todo")
test('aros de DESTREZA: 5 verdes de 100, el 6to x6, el 7mo x7; errar vuelve al primer verde y morir cierra la partida', async () => {
  const aros = await import('../src/systems/aros.js');
  const { plane } = await import('../src/core/state.js');
  const PZ = 14;
  w.__trailerInmortal = true;
  try {
    cfg.start = ARRANQUE; w.__rapido('destreza_ambas');
    assert.notEqual(despegarJugable(), -1, 'DESTREZA: nunca llego a volar');
  } finally { w.__trailerInmortal = false; }
  assert.equal(JSON.parse(w.__aros()).on, true, 'DESTREZA sin aros');
  aros.reset();
  // LA LINEA SUAVE (23/12, de un amigo que lo probo: "se va muy arriba, muy abajo, y se pierden puntos porque no se llega"): de un
  // aro al siguiente nunca mas que la pendiente tope, sin quiebres, y nunca dos seguidos que se muevan para arriba y abajo
  {
    const { run } = await import('../src/core/run.js'), { AROS } = await import('../src/data/vientos.js');
    const d0 = run.dist, v0 = run.spd, vistos = [], ya = new Set(); run.spd = 100;
    for (let i = 0; i < 60 * 1500; i++) { run.dist += 100 / 60; aros.step(1 / 60, true, -1e9);
      for (const o of aros.visibles()) if (!ya.has(o)) { ya.add(o); vistos.push(o.mov ? { ...o, y: o.mov.y0 } : { ...o }); } }
    run.dist = d0; run.spd = v0; aros.reset();
    assert.ok(vistos.length > 300, `sembro ${vistos.length} aros en 150 km`);
    let techo = 0;
    for (let i = 1; i < vistos.length; i++) {
      const a = vistos[i - 1], b = vistos[i], m = Math.min(b.wz - a.wz, AROS.VE_M), dy = b.y - a.y; techo = Math.max(techo, b.y);
      if (b.y - b.g > b.r + 0.31) assert.ok(dy <= AROS.PEND_SUBE * m + 0.1 && dy >= -AROS.PEND_BAJA * m - 0.1, `salto de ${dy.toFixed(1)} m en ${m.toFixed(0)} m`);
      const v = o => o.mov && o.mov.forma !== 'horiz'; assert.ok(!(v(a) && v(b)), 'dos aros seguidos que suben y bajan');
    }
    assert.ok(techo > 60, `la linea quedo chata (${techo.toFixed(0)} m)`);
  }
  // un aro justo en la profundidad del avion: centrado (lo agarra) o corrido 20 m (lo erra); devuelve lo que pago
  const aro = agarra => {
    aros.visibles().length = 0;
    aros.visibles().push({ type: 'aro', x: plane.x + (agarra ? 0 : 20), y: plane.y, g: 0, z: PZ - 0.01, r: 4.5, paso: null, t: 0 });   // (un pelo antes: el ancla al odometro redondea)
    const p0 = aros.estado().pts; aros.step(1e-4, false, PZ); return aros.estado().pts - p0;
  };
  /** el proximo aro que viene, lejos: ¿con que multiplicador se dibuja? */
  const viene = () => { aros.visibles().length = 0; aros.visibles().push({ type: 'aro', x: 0, y: 8, g: 0, z: 300, r: 4.5, paso: null, t: 0 });
    aros.step(1e-4, false, PZ); const m = aros.visibles()[0].mult; aros.visibles().length = 0; return m; };
  for (let i = 1; i <= 5; i++) { assert.equal(viene(), 0, `el aro ${i} no es verde`); assert.equal(aro(true), 100, `el aro verde ${i} no paga 100`); }
  assert.equal(viene(), 6, 'el 6to no viene dorado x6');
  assert.equal(aro(true), 600, 'el 6to no paga x6');
  assert.equal(aro(true), 700, 'el 7mo no paga x7');
  assert.equal(aro(true), 800, 'el 8vo no paga x8');
  // ERRAR: vuelve al primer verde
  assert.equal(aro(false), 0);
  assert.equal(viene(), 0, 'despues de errar, el proximo no es verde');
  assert.equal(aro(true), 100, 'despues de errar no vuelve a 100');
  // ANCLADOS AL MUNDO (5/12, el autor: "colisione o choque, la camara siguio… pero el aro se mantuvo pegado en la pantalla y
  // se arrastro con el avion"): el mundo avanza sin que corra `step` (el arrastre del choque) y el aro se queda donde estaba
  {
    const { run } = await import('../src/core/run.js');
    aros.visibles().length = 0;
    aros.visibles().push({ type: 'aro', x: 0, y: 8, g: 0, z: 100, r: 4.5, paso: null, t: 0 });
    aros.visibles();   // (lo ancla donde esta, como al sembrarlo)
    const d0 = run.dist; run.dist += 60;
    const z = aros.visibles()[0].z; run.dist = d0; aros.visibles().length = 0;
    assert.ok(Math.abs(z - 40) < 1e-6, `el aro no quedo anclado al mundo (z ${z}, tenia que ser 40)`);
  }
  // LOS TRES TIPOS (5/12): el DISPARABLE atravesado es errado y baleado se cobra; el ATRAVESABLE no se cobra a balazos
  {
    const { bullets } = await import('../src/core/world.js');
    const racha0 = () => aros.estado().racha;
    aros.reset();
    aros.visibles().push({ tipo: 'tiro', type: 'aro', x: plane.x, y: plane.y, g: 0, z: PZ - 0.01, r: 4.5, paso: null, t: 0 });
    aros.step(1e-4, false, PZ);
    assert.equal(aros.estado().pasados, 0, 'el disparable atravesado se cobro');
    aros.visibles().length = 0;
    const balazo = tipo => {
      aros.visibles().push({ tipo, type: 'aro', x: 3, y: 9, g: 0, z: 80, r: 4.5, paso: null, t: 0 });
      bullets.length = 0; bullets.push({ x: 3.5, y: 9.2, z: 80, path: false });
      const p0 = aros.estado().pts; aros.step(1e-4, false, PZ); aros.visibles().length = 0; bullets.length = 0;
      return aros.estado().pts - p0;
    };
    assert.equal(balazo('tiro'), 100, 'el disparable baleado no se cobro');
    assert.equal(balazo('ambos'), 100, 'el AMBOS baleado no se cobro');
    assert.equal(balazo('pasa'), 0, 'el atravesable se cobro a balazos');
    assert.equal(racha0(), 2);
    aros.reset();
  }
  // MORIR: cierra la partida con lo juntado (y la racha queda cortada)
  for (let i = 0; i < 5; i++) aro(true);   // (de cero: 5 seguidos)
  assert.equal(viene(), 6, 'la segunda vuelta: el 6to no viene dorado x6');
  w.__morir('death_aa');
  assert.equal(JSON.parse(w.__aros()).racha, 0, 'morir no corto la racha');
  assert.equal(estado(), 'dead', 'en DESTREZA morir no cerro la partida');
});

// ─── LOS TENDIDOS: SE PASA POR DEBAJO Y ROZANDO ─────────────────────────────────────────────────────────────────
// (5/12, el autor: "debo poder pasar por debajo de los tendidos electricos y demas, ajustemos los margenes de colision para
// poder pasar rozando"): los postes se chocan por sus partes (core/hitbox.js `partes`) — debajo del cable y al lado del
// palo se pasa (y al lado suma roce); el cable y el palo matan
// LOS PEDAZOS DEL ARO NO QUEDAN CLAVADOS AL MORIR (6/12, el autor: "Cuando me muero, si exploté un aro, el resto de
// partículas del aro queda FIJA EN EL AIRE mientras los restos del avión van cayendo"): fuera del vuelo `step` no
// corre, asi que la muerte y el relevo los mueven con `stepJirones`; con el mundo quieto igual caen y se apagan.
test('aros: los jirones siguen moviendose y se apagan fuera del vuelo (muerte / relevo)', async () => {
  const aros = await import('../src/systems/aros.js');
  const { ARO_TELA } = await import('../src/data/vientos.js');
  for (const spd of [0, 180]) {
    aros.reset();
    aros.desgarrar({ x: 0, y: 40, z: 60, r: 4.5 });
    const j = aros.jironesVivos()[0];
    assert.ok(j, 'el aro se raja');
    const p = j.recortes[0], y0 = p.y, z0 = p.z;
    aros.stepJirones(1 / 60, spd);
    assert.ok(p.y !== y0 || p.z !== z0, `spd ${spd}: el pedazo se mueve`);
    for (let t = 0; t < ARO_TELA.VIDA + 0.5; t += 1 / 60) aros.stepJirones(1 / 60, spd);
    assert.equal(aros.jironesVivos().length, 0, `spd ${spd}: se apagan`);
  }
  const g = (await import('node:fs')).readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  const i0 = g.indexOf("} else if (S.state === 'dead') {"), i1 = g.indexOf("} else if (S.state === 'relevo') {");
  assert.match(g.slice(i0, i1), /arosSys\.stepJirones\(/, 'la muerte mueve los jirones');
  assert.match(g.slice(i1, i1 + 9000), /arosSys\.stepJirones\(/, 'el relevo mueve los jirones');
});
test('VIENTOS: debajo del cable y al lado del palo se pasa (con roce); el cable mata', async () => {
  const { obstacles } = await import('../src/core/world.js');
  const { plane, stats } = await import('../src/core/state.js');
  const { POSTE } = await import('../src/core/hitbox.js');
  const PZ = 14;
  vientos();
  const pasada = (dx, y) => {
    obstacles.length = 0; w.__derribolog(true);
    w.__alt(y); w.__czalto(y);
    obstacles.push({ type: 'poles', x: plane.x - dx, h: 10, gy: 0, z: PZ + 30, done: false, ph: 0 });
    const g0 = stats.grazes || 0;
    cuadros(45);
    w.__czalto(null);
    return { vivo: estado() === 'play', roce: (stats.grazes || 0) - g0 };
  };
  let r = pasada(0, 5);   // al medio, por debajo de la panza del cable (10 - 2,7 = 7,3; el avion llega a 6)
  assert.ok(r.vivo, 'por debajo del cable choco');
  // al lado del palo de afuera: el ala a 0,5 m del palo
  r = pasada(POSTE.SEP + POSTE.PALO + 2.1 + 0.5, 5);
  assert.ok(r.vivo, 'al lado del palo choco');
  assert.ok(r.roce > 0, 'al lado del palo no sumo roce');
  r = pasada(0, 8.8);     // en la banda de los cables
  assert.equal(r.vivo, false, 'el cable no mato');
});

// ─── SIN NAFTA = CAE PLANEANDO ──────────────────────────────────────────────────────────────────────────────────
// (memoria rasante-sin-nafta-cae, 5/12: "nafta 0 nunca explota; el avion cae planeando, en todos los modos")
function caePlaneando(nombre) {
  w.__alt(80); w.__fuelset(0); w.__derribolog(true);
  const ys = [];
  for (let i = 0; i < 6; i++) { cuadros(30); assert.equal(estado(), 'play', `${nombre}: sin nafta dejo de volar (${estado()})`); ys.push(altura()); }
  for (let i = 1; i < ys.length; i++) assert.ok(ys[i] < ys[i - 1], `${nombre}: sin nafta no baja (${ys.join(' ')})`);
  assert.ok(ys.at(-1) > 5, `${nombre}: cae a pique, no planea (${ys.join(' ')})`);
  assert.deepEqual(w.__derribolog(true), [], `${nombre}: sin nafta revento`);
  // …y SIN NAFTA EL GAS NO SUBE (JUEGO RAPIDO, 5/12): con W (y SHIFT) apretadas sigue cayendo
  w.__alt(60); w.__fuelset(0); tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft');
  const y0 = altura(); cuadros(60); const y1 = altura();
  tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft');
  assert.equal(estado(), 'play', `${nombre}: sin nafta y con gas dejo de volar`);
  assert.ok(y1 < y0, `${nombre}: sin nafta, apretando el gas subio (${y0} → ${y1})`);
}
test('sin nafta: POR LA PATRIA cae planeando, no explota', () => { volar('survival'); caePlaneando('PATRIA'); });
test('sin nafta: CICLO cae planeando, no explota', () => { volar('cycle'); caePlaneando('CICLO'); });

// ─── DERRIBO POR CAUSA ──────────────────────────────────────────────────────────────────────────────────────────
// (data/derrotas.js tipoDerribo + game.js onDeath: el misil revienta, la bala y el antiaereo prenden fuego, el choque
// se arrastra; fuera de la campaña el misil y la bala caen "al azar" con `derribar`, pero del TIPO de su causa)
const POR_CAUSA = [
  ['death_sidewinder', 'derribo:misil'], ['death_seadart', 'derribo:misil'], ['death_missile', 'derribo:misil'],
  ['death_aa', 'derribo:bala'], ['death_gunfire', 'derribo:bala'], ['death_caza', 'derribo:bala'],
  ['death_mast', 'arrastre'], ['death_sea', 'arrastre'],
];
for (const modo of ['survival', 'cycle']) for (const vidas of [1, 3]) {
  test(`derribo por causa (${modo}, ${vidas === 1 ? 'el ultimo avion' : 'con relevo'})`, () => {
    for (const [causa, esperado] of POR_CAUSA) {
      volar(modo); w.__alt(40); w.__vidas(vidas); w.__derribolog(true);
      w.__morir(causa); cuadros(3);
      assert.deepEqual(w.__derribolog(true), [esperado], `${causa} tenia que ser ${esperado}`);
    }
  });
}

// ─── EL CICLO: MORIR CERCA DEL BUQUE NO CAMBIA EL MAPA ──────────────────────────────────────────────────────────────
// (12/12, el autor probandolo: "la camara volvio, cambio el mapa y el buque desaparecio"): el que entra encara el MISMO
// buque desde la fila — antes siguienteBlanco sorteaba otra salida —, y sin rebobinar la camara. tools/sonda_ciclo_relevo.mjs
// barre mas distancias
for (const d of [5000, 600, 30, -100]) {
  test(`CICLO: morir a ${d} m del buque deja el mismo mapa y el mismo buque`, () => {
    volar('cycle'); w.__vidas(3); w.__alt(40);
    const a = JSON.parse(w.__cicloRelevo(d)); cuadros(1);
    assert.equal(w.__morir('death_sidewinder'), 'relevo');
    // (12/12, el autor via DEMO: "No puede aparecer el avion apenas me matan el anterior y LUEGO hacer irse la camara hacia
    // atras"). 17/12, el autor via DEMO: la camara SI vuelve hasta el que venia atras (RELEVO_CORTE 'atras') — lo que no
    // puede pasar es que el que entra se vea mientras la camara va para atras
    // (asoma recien en la segunda mitad del viaje para atras: nunca en el lugar de la muerte)
    // (con el buque ya cruzado, d <= 0, no hay vuelta para atras: el odometro nunca retrocede en el relevo)
    let distMax = -1e9, vistoMax = -1e9, prev = null, atras = 0;
    assert.notEqual(hasta(() => { const c = JSON.parse(w.__cicloRelevo()); if (c.st === 'relevo') { distMax = Math.max(distMax, c.dist); if (c.entra) vistoMax = Math.max(vistoMax, c.dist); if (prev !== null && c.dist < prev) atras += prev - c.dist; prev = c.dist; } return c.st === 'play'; }, 600), -1, 'el relevo no termino');
    const fin = JSON.parse(w.__cicloRelevo()).dist;
    if (d <= 0) assert.equal(atras, 0, `la camara volvio para atras ${atras.toFixed(0)} m`);
    else assert.ok(vistoMax <= fin + (distMax - fin) * 0.5 + 30, `el que entra se vio cerca de donde murio el otro (visto a ${vistoMax}, murio hasta ${distMax}, arranca en ${fin})`);
    const b = JSON.parse(w.__cicloRelevo());
    assert.deepEqual([b.ship, b.obj, b.km], [a.ship, a.obj, a.km], 'cambio la salida (otro mapa u otro buque)');
    assert.ok(b.bz > 0, `el buque quedo detras de la camara (${b.bz} m)`);
  });
}

// (24/12, el autor: en CICLO, si chocas el buque, el que sigue vuelve "al mismo"): el casco como quedo, el choque a la vista, un avion menos y
// lugar para apuntar; el que choca varias veces no junta puntos por el choque; y el que lo pasa sigue yendo a otro limpio (3/12)
test('CICLO: chocar el buque deja el mismo buque, con el agujero, para el que sigue', async t => {
  const { blanco: b } = await import('../src/core/blanco.js'), { run } = await import('../src/core/run.js');
  volar('cycle'); w.__vidas(4);
  t.after(() => { w.__trailerInmortal = false; });
  const a = JSON.parse(w.__cicloRelevo(400)), lugar = () => JSON.parse(w.__cicloRelevo());
  for (const n of [1, 2]) {
    const v = run.lives;
    assert.notEqual(hasta(() => { const l = lugar(); w.__trailerInmortal = l.bz > 40; if (l.st === 'relevo') return true; w.__alt(4); }, 1200), -1, 'no choco');   // (hasta el buque no lo baja nadie: aca se mira el choque)
    assert.ok(run.lives < v, 'el choque no costo el avion'); assert.notEqual(hasta(() => lugar().st === 'play', 1200), -1, 'no entro el siguiente');
    const c = lugar(); assert.deepEqual([c.ship, c.obj, c.km], [a.ship, a.obj, a.km], 'cambio el buque'); assert.ok(c.bz > 1500, `sin lugar para apuntar: ${c.bz} m`);
    assert.equal(b.marcas.filter(m => m.avion).length, n, 'el choque no quedo en el casco'); assert.ok(b.huecos.length > 0); assert.equal(b.cumplido, false); assert.ok(!b.escapando);
    w.__cicloRelevo(400);
    if (b.huecos.some(h => h.k === 3)) break;   // (el segundo lo abrio de lado a lado: por ahi ya se pasa)
  }
});

// ─── ERRAR LA BOMBA NO ES UN DERRIBO ────────────────────────────────────────────────────────────────────────────
// (memoria rasante-errar-no-es-derribo: pasa el siguiente de la fila o se pierde la mision; nunca se rompe el avion)
for (const vidas of [1, 3]) {
  test(`errar la bomba no rompe al avion (${vidas === 1 ? 'el ultimo: se pierde la mision' : 'pasa el siguiente'})`, () => {
    for (const causa of ['death_fallo_blanco', 'death_suelta']) {
      volar('survival'); w.__alt(40); w.__vidas(vidas); w.__derribolog(true);
      const st = w.__morir(causa); cuadros(3);
      assert.equal(st, vidas === 1 ? 'dead' : 'relevo', causa);
      assert.deepEqual(w.__derribolog(true), [], `${causa}: el avion que erro se rompio`);
      if (vidas > 1) assert.equal(JSON.parse(w.__relevodbg()).perdido, false, `${causa}: el que erro quedo perdido`);
    }
  });
}

// ─── LA EYECCION EN EL ARRASTRE ─────────────────────────────────────────────────────────────────────────────────
// (memoria rasante-derribo-por-causa: Q+E / L1+R1 sostenidas en la caida; suma puntos y sale el paracaidas)
test('eyeccion Q+E mientras el avion se arrastra', () => {
  volar('survival'); w.__vidas(3);
  w.__morir('death_mast');
  tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); cuadros(60);
  tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE');
  const e = JSON.parse(w.__eyecArr());
  assert.equal(e.eyecto, true, 'Q+E no eyecto'); assert.equal(e.n, 1); assert.ok(e.pts > 0);
});
test('una sola tecla (Q) no eyecta', () => {
  volar('survival'); w.__vidas(3);
  const antes = JSON.parse(w.__eyecArr()).n;
  w.__morir('death_mast');
  tecla('keydown', 'KeyQ'); cuadros(60); tecla('keyup', 'KeyQ');
  assert.equal(JSON.parse(w.__eyecArr()).eyecto, false); assert.equal(JSON.parse(w.__eyecArr()).n, antes);
});

// ─── LA EYECCION A PEDIDO EN PAZ ────────────────────────────────────────────────────────────────────────────────
// (24/12, el autor: "quise eyectar en paz y no me deja" → "Si, en PAZ"): sostenida 0,6 s con combustible, sale el piloto y el avion vacio
// cae hasta tocar. Y despues: "replicalo a los otros modos de puntos, si eyectas sacas un extra de puntos qe si te estrellas"
// → DESTREZA, POR LA PATRIA y CICLO. CONTRARRELOJ no (es una apuesta)
const eyecSt = () => JSON.parse(w.__eyec());
const sostener = (par, n) => { for (const k of par) tecla('keydown', k); cuadros(n); for (const k of par) tecla('keyup', k); };
const Q_E = ['KeyQ', 'KeyE'], FLECHAS = ['ArrowLeft', 'ArrowRight'];
test('PAZ: la eyeccion a pedido, con combustible: sale el piloto, el avion vacio cae y recien al tocar se termina', async () => {
  const { run } = await import('../src/core/run.js'), { plane } = await import('../src/core/state.js'), { obstacles } = await import('../src/core/world.js'), { flags } = await import('../src/core/input.js');
  const rk = await import('../src/systems/puntosVientos.js');
  // (Q+E rolan volando con el REGULADOR o con el mouse; sin mouse, en los otros GAS MODO, la pareja son las flechas: core/input.js)
  const vert0 = cfg.vert, aim0 = cfg.aim;
  try { for (const [como, vert, aim] of [['Q+E', 'reg', 0], ['Q+E', 'reg', 1], ['Q+E', 'gas', 1], ['← + →', 'reg', 0], ['← + →', 'gas', 0], ['L1+R1', 'reg', 0]]) {
    vientos(); cfg.vert = vert; cfg.aim = aim; w.__alt(60); cuadros(5);
    const pide = n => { if (como === 'L1+R1') { flags.padEyect = true; cuadros(n); flags.padEyect = false; } else sostener(como === 'Q+E' ? Q_E : FLECHAS, n); };
    const pilotos = () => obstacles.filter(o => o.paraca && o.arg).length;
    pide(20); assert.equal(eyecSt().eyecto, false, `${como}: un toque de 1/3 s eyecto`);
    cuadros(20); assert.ok(run.fuel > 50, 'sin combustible: la prueba no mira nada');
    w.__alt(60); pide(45); assert.equal(eyecSt().eyecto, true, `${como} sostenidas no eyectaron`);
    assert.equal(estado(), 'play', 'el avion no siguio cayendo'); assert.equal(pilotos(), 1);
    w.__derribolog(true);
    const pts = run.score, y0 = plane.y, seg = rk.desglose().seg;
    for (const k of Q_E) tecla('keydown', k);   // (seguir apretando no saca otro piloto)
    let baja = plane.y, sube = 0;
    const n = hasta(() => { sube = Math.max(sube, plane.y - baja); baja = Math.min(baja, plane.y); if (estado() === 'play') { assert.deepEqual(w.__derribolog(), [], 'el avion revento en el aire'); run.fuel = 100; } return estado() === 'dead'; }, 60 * 40);
    assert.ok(n > 60, `${como}: tardo ${n} cuadros en caer desde ${y0.toFixed(0)} m`); assert.ok(baja < 6, `termino a ${baja.toFixed(1)} m de altura`);
    assert.ok(sube < 3, 'el avion vacio trepo: ' + sube.toFixed(1));
    assert.ok(pilotos() <= 1, 'hay mas de un piloto'); assert.deepEqual(w.__derribolog(), ['arrastre']);
    cuadros(60); for (const k of Q_E) tecla('keyup', k); cuadros(60 * 4);
    assert.ok(Math.abs(rk.desglose().seg - seg) < 0.05, 'el avion vacio siguio sumando tiempo'); assert.equal(run.eyecArr, 1, 'se pago mas de una eyeccion');
    assert.ok(pts >= 2500 && Math.abs(run.score - pts) < 1, `el avion vacio movio los puntos: ${pts} → ${run.score}`); assert.match(w.__deathdbg(), /^death_eyecto_salvo_(mar|tierra)$/);
    assert.equal(estado(), 'dead');
    cfg.vert = vert0; cfg.aim = aim0;
  } } finally { cfg.vert = vert0; cfg.aim = aim0; }
});
test('la eyeccion a pedido en DESTREZA, PATRIA y CICLO: paga mas que estrellarse y saltar arrastrandose, una sola vez', async () => {
  const { run } = await import('../src/core/run.js'), { EYECCION_PUNTOS, ARRASTRE } = await import('../src/data/tuning.js'), vert0 = cfg.vert;
  const arma = m => { cfg.vert = vert0; if (m === 'destreza') { cfg.start = ARRANQUE; w.__rapido('destreza_ambas'); assert.notEqual(despegarJugable(), -1); } else volar(m); cfg.vert = 'reg'; w.__alt(60); cuadros(5); };
  const premio = g => Math.round(ARRASTRE.EYEC_PTS + g * EYECCION_PUNTOS.PARTE);
  try { for (const m of ['destreza', 'survival', 'cycle']) {
    // el ultimo avion: cae vacio y termina con el piloto rescatado
    arma(m); if (m !== 'destreza') w.__vidas(1); run.score = 20000; run.eyecBase = 0;
    let antes = 0; for (const k of Q_E) tecla('keydown', k); assert.notEqual(hasta(() => { if (!eyecSt().eyecto) antes = run.score; w.__chacalma(); return eyecSt().eyecto; }, 60), -1, m + ': no eyecto');
    const queda = run.score; assert.ok(Math.abs(queda - antes - premio(antes)) < 400, `${m}: el premio ${antes} → ${queda}`);
    assert.notEqual(hasta(() => estado() === 'dead', 60 * 30), -1, m + ': no termino'); cuadros(120); for (const k of Q_E) tecla('keyup', k);
    assert.equal(run.eyecArr, 1, m); assert.ok(Math.abs(run.score - queda) < 1, `${m}: ${queda} → ${run.score}`); assert.match(w.__deathdbg(), /^death_eyecto_salvo_/);
    if (m === 'destreza') continue;
    // con otro en la fila: entra el siguiente, y seguir apretando no lo tira tambien
    // (24/12: sin fallas pendientes: a veces otro de la fila se iba al taller justo ahi y descontaba uno, que esta bien pero no es lo que se prueba)
    arma(m); for (const n of run.orden || []) w.__fallasPend([], n); w.__vidas(3); run.score = 20000; run.eyecBase = 10000; for (const k of Q_E) tecla('keydown', k);
    assert.notEqual(hasta(() => estado() === 'relevo', 60), -1, m + ': no hubo relevo'); assert.equal(run.eyecArr, 1); assert.ok(run.score >= 20000 + premio(10000) - 1 && run.score < 20000 + premio(10000) + 400, `${m}: ${run.score}`);
    const vidas = run.lives; assert.equal(vidas, 2); assert.notEqual(hasta(() => estado() === 'play', 60 * 15), -1); w.__trailerInmortal = true; try { cuadros(90); } finally { w.__trailerInmortal = false; }
    assert.equal(estado(), 'play'); assert.equal(eyecSt().eyecto, false, m + ': tiro tambien al siguiente'); assert.equal(run.lives, vidas); assert.equal(run.eyecArr, 1);
    for (const k of Q_E) tecla('keyup', k); cuadros(5);
  } } finally { cfg.vert = vert0; for (const k of Q_E) tecla('keyup', k); }
});
test('la eyeccion a pedido no existe en CONTRARRELOJ ni en el libro', async () => {
  const cr = await import('../src/systems/contrarreloj.js'), vert0 = cfg.vert;
  // (con el REGULADOR rolan las dos parejas de teclas)
  const nada = que => { cfg.vert = 'reg'; w.__alt(60); w.__trailerInmortal = true; try { for (const par of [Q_E, FLECHAS]) { sostener(par, 90); assert.equal(eyecSt().eyecto, false, que); assert.equal(estado(), 'play', que); } } finally { cfg.vert = vert0; w.__trailerInmortal = false; } };
  cfg.start = ARRANQUE; w.__rapido('destreza_ambas'); assert.notEqual(despegarJugable(), -1);
  cr.elegir({ seg: 180, nivel: 'extrema' }); cr.apostar(100000); try { assert.ok(cr.corre()); nada('CONTRARRELOJ'); } finally { cr.soltar(); }
  w.__libroVolar('r1', 0); assert.notEqual(hasta(() => estado() === 'play', 4000, () => { tecla('keydown', 'Enter'); tecla('keyup', 'Enter'); }), -1); nada('LIBRO');
});

// ─── LA FILA DEL TABLERO ────────────────────────────────────────────────────────────────────────────────────────
// (memoria rasante-ui-fija; 6/12, el autor: "NO PUEDE HABER UN INDICADOR ARRIBA DE OTRO… en ningun modo de nada de nada",
// "la UI es asi como esta") Cada reloj tiene SU lugar (hud.js zonaHud) y es el mismo en todos los aviones y modos: el que
// no aplica al avion deja el hueco, pero nadie se corre. El RADAR va en el lugar de la brujula; la BRUJULA, chica, en la
// esquina de la SALUD. Afuera de la cabina (la cabina tiene su tablero, es otro tema). Exige, cuadro por cuadro:
//   1. NADA ARRIBA: ninguna caja del tablero (que no sea un cartel) arriba de la fila, fuera de la columna del piloto
//   2. UN SOLO RENGLON: todo lo de la fila arranca en la misma y, en uno de los lugares fijos, y nada se pisa
//   3. EL GAS siempre; el RADAR, si el avion lo lleva, en el lugar de la brujula y la BRUJULA chica adentro de la SALUD;
//      sin radar, la BRUJULA grande en su lugar (6/12: "la version chica en los aviones donde no tienen espacio")
const BANDA = 60;   // de la fila para arriba, lo que cuenta como "arriba de otro" (la cinta y el radar de arriba quedan lejos)
function filaFija(nombre) {
  const z = id => hud.zonaHud(id);
  const gas = z('gas'), salud = z('salud'), paso = z('nafta').x - z('salud').x, lugarRadar = gas.x + paso;
  assert.equal(z('canon').x, gas.x + 2 * paso, 'el cañon ya no esta dos lugares despues del gas');
  const lugares = new Set([...['salud', 'nafta', 'mach', 'vel', 'horizonte', 'alt', 'gas', 'canon', 'rack'].map(id => z(id).x), lugarRadar]);
  const pil = Math.min(...['salud', 'nafta'].map(id => z(id).x));   // lo de la izquierda de la SALUD es la columna del piloto
  const p = JSON.parse(w.__placasHud()).filter(c => !c.cartel);
  const fila = p.filter(c => c.y >= gas.y && c.x >= pil);
  const txt = c => JSON.stringify(c);
  for (const c of p) {
    if (c.x + c.w <= pil || c.y >= gas.y) continue;
    assert.ok(c.y + c.h <= gas.y - BANDA, `${nombre}: un indicador ARRIBA de la fila ${txt(c)} — tiene que ir en la fila`);
  }
  for (const c of fila) {
    if (c.y > gas.y) continue;   // (el estante de la carga tiene su pie abajo, dentro de su lugar)
    assert.ok(lugares.has(c.x), `${nombre}: un reloj fuera de su lugar en x=${c.x} (${fila.map(f => f.x).join(',')})`);
    assert.ok(c.y + c.h <= gas.y + gas.h + 0.5, `${nombre}: un reloj que se sale del renglon ${txt(c)}`);
  }
  for (let i = 0; i < fila.length; i++) for (let k = i + 1; k < fila.length; k++) {
    const a = fila[i], b = fila[k];
    const s = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    // (sin excepcion para cajas identicas: dos relojes en el mismo lugar son dos relojes encimados)
    assert.ok(s <= 1, `${nombre}: dos relojes encimados ${txt(a)} y ${txt(b)}`);
  }
  assert.ok(fila.some(c => c.x === gas.x && c.y === gas.y), `${nombre}: falta el GAS en la fila`);
  const rp = z('radarP');
  if (rp) assert.ok(rp.x === lugarRadar && rp.y === gas.y, `${nombre}: el RADAR no esta en su lugar de la fila (${txt(rp)})`);
  // UNA SOLA BRUJULA (6/12): con radar, la chica adentro de la SALUD; sin radar, la GRANDE en su lugar de la fila
  const br = z('brujula');
  // (6/12, "NEPTUNE CON RADAR TIENE ESPACIO"): grande en el lugar libre de la fila; chica en la SALUD solo con la fila llena
  if (br && !br.grande) assert.ok(rp && br.x >= salud.x && br.y >= salud.y && br.x + br.w <= salud.x + salud.w && br.y + br.h <= salud.y + salud.h,
    `${nombre}: la BRUJULA chica va adentro de la SALUD y solo con radar (${txt(br)})`);
  if (br && br.grande) {
    assert.ok(lugares.has(br.x) && br.y === gas.y, `${nombre}: la BRUJULA grande fuera de un lugar de la fila (${txt(br)})`);
    assert.ok(!rp || rp.x !== br.x, `${nombre}: la BRUJULA grande encima del radar`);
    if (!rp) assert.equal(br.x, lugarRadar, `${nombre}: sin radar, la BRUJULA grande va en su lugar (entre gas y cañon)`);
  }
  const ocupado = x => fila.some(c => c.x === x && c.y === gas.y && (!br || !br.grande || br.x !== x));
  return { radar: !!rp, brujula: !!br, chica: !!br && !br.grande, machOcupado: ocupado(z('mach').x) };
}
/** Todos los aviones (una vez cada uno), en el orden del selector. */
function aviones() {
  const vistos = [];
  for (let i = 0; ; i++) { const k = w.__avion(i); if (vistos.includes(k)) break; vistos.push(k); }
  return vistos;
}
const RADAR = ['supere', 'neptune', 'dagger', 'mirage'];   // data/radar_propio.js AVIONES
const { PLANES } = await import('../src/data/planes.js');
/** Vuela unos cuadros y mira la fila en varios: hay relojes que aparecen y se van. */
function mirarFila(nombre, av, conBrujula = true) {
  let vio = { radar: false, brujula: false };
  for (let k = 0; k < 3; k++) {
    cuadros(4); const r = filaFija(nombre); vio = { radar: vio.radar || r.radar, brujula: vio.brujula || r.brujula };
    // LA CHICA SOLO CON LA FILA LLENA: el lugar del termometro tomado y un cañon en el suyo
    if (r.chica && av) {
      assert.ok(r.machOcupado, `${nombre}: brujula chica con el lugar del termometro libre — va grande ahi`);
      assert.ok(!(PLANES.find(p => p.key === av) || {}).sinCanon, `${nombre}: brujula chica con el lugar del cañon libre — va grande ahi`);
    }
  }
  if (conBrujula) assert.ok(vio.brujula, `${nombre}: sin BRUJULA (la chica con radar, la grande sin radar)`);
  if (av) assert.equal(vio.radar, RADAR.includes(av), `${nombre}: radar ${vio.radar ? 'dibujado' : 'ausente'} y el avion ${RADAR.includes(av) ? 'lo lleva' : 'no lo lleva'}`);
  return vio;
}
for (const [modo, rotulo] of MODOS_NODE) {   // (18/12: solo lo jugable — data/cuarentena.js; LAS ISLAS no carga en Node, ver abajo)
  test(`la fila del tablero: todos los aviones en ${rotulo}`, () => {
    const avs = aviones(); assert.ok(avs.length >= 20, `solo ${avs.length} aviones`);
    for (const key of avs) {
      w.__ciclo(key, modo);
      assert.notEqual(hasta(() => estado() === 'play', 900), -1, `${rotulo} ${key}: nunca llego a volar`);
      mirarFila(`${rotulo} ${key}`, key);
    }
  });
}
// (LAS ISLAS no carga en Node —el mundo sale de un Worker—: las cubre `npm run tablero` en Electron. El caso cargado
// —termometro + radar + cañon + carga— igual se mira aca: en POR LA PATRIA el Dagger y el Mirage llevan termometro)
test('la fila del tablero: el LIBRO DE VUELO, cada salida con cada avion', () => {
  const lib = w.__libroSalidas();
  assert.ok(lib.length >= 5, `solo ${lib.length} salidas`);
  for (const s of lib) s.aviones.forEach((av, i) => {
    w.__libroVolar(s.id, i);
    assert.notEqual(hasta(() => estado() === 'play', 3600), -1, `LIBRO ${s.id} ${av}: nunca llego a volar`);
    mirarFila(`LIBRO ${s.id} ${av}`, av);
  });
});
test('la fila del tablero: el tutorial (las cuatro etapas)', () => {
  for (const k of [0, 1, 2, 3]) {
    cfg.start = ARRANQUE; w.__beeps0(); w.__tutorial(k, 0);
    if (k < 3) assert.notEqual(despegarJugable(), -1, `tutorial etapa ${k + 1}: nunca llego a volar`);
    else assert.notEqual(hasta(() => estado() === 'play', 900), -1, 'tutorial etapa 4: nunca llego a volar');
    mirarFila(`TUTORIAL ${k + 1}`, undefined, k < 3);   // (la etapa 4 es LAS ISLAS: su brujula sale del mundo, que en Node no carga)
  }
});

// ─── EL TUTORIAL ────────────────────────────────────────────────────────────────────────────────────────────────
// (memoria rasante-tutorial-corto: "solo la etapa 4 mata"; 5/12: la cuenta 3-2-1 en los modos, en el tutorial no)
for (const k of [0, 1, 2]) {
  test(`tutorial etapa ${k + 1}: sin cuenta 3-2-1 y no se muere`, () => {
    tutorial(k);
    assert.equal(desp().beeps, 0, 'sono la cuenta del despegue en el tutorial');
    for (const causa of ['death_sidewinder', 'death_aa', 'death_sea', 'death_mast', 'death_buque']) {
      w.__morir(causa); cuadros(3);
      assert.equal(estado(), 'play', `${causa} mato en la etapa ${k + 1}`);
    }
  });
}
test('tutorial etapa 4 (LAS ISLAS): ahi si se muere', () => {
  w.__tutorial(3, 0); hasta(() => estado() === 'play', 600); cuadros(10);
  w.__morir('death_sidewinder'); cuadros(3);
  assert.equal(estado(), 'dead');
});
test('la cuenta 3-2-1 SI suena en POR LA PATRIA', () => {
  w.__beeps0(); volar('survival');
  assert.ok(desp().beeps >= 3, `PATRIA sin cuenta (${desp().beeps} beeps)`);
});

// ─── DE UN MODO A OTRO ──────────────────────────────────────────────────────────────────────────────────────────
// (5/12, JUEGO RAPIDO: el `startCiclo` pendiente de POR LA PATRIA se colaba en la mision siguiente y VIENTOS arrancaba
// EN VUELO a 9 m, sin carrera, y se clavaba en el mar. La mision manda su propio arranque: VIENTOS sale de la pista)
test('VIENTOS despues de POR LA PATRIA (OPCIONES: EN VUELO) sale de la pista', () => {
  // (inmortal mientras tanto: si el de PATRIA cae al azar antes del cambio, el 'dead' no es de VIENTOS — 5/12)
  w.__trailerInmortal = true;
  try {
    volar('survival');   // (`__ciclo` deja OPCIONES en EN VUELO, como un jugador que lo eligio)
    w.__rapido('vientos_paz');
    assert.notEqual(hasta(() => estado() !== 'play', 120), -1, 'VIENTOS no arranco');
  } finally { w.__trailerInmortal = false; }
  assert.equal(estado(), 'takeoff', 'VIENTOS arranco en vuelo, sin la carrera');
  assert.ok(altura() < 2, `VIENTOS no esta en la pista (y=${altura()})`);
  assert.notEqual(despegarJugable(), -1, 'VIENTOS no despego');
  volar('survival');   // …y POR LA PATRIA sigue arrancando despues
});

// ─── EL EXOCET DEL SUPER ETENDARD ───────────────────────────────────────────────────────────────────────────────
/** EL INVINCIBLE (libro r5) con el SE, hasta el Pulso completo: devuelve con el misil recien soltado (el traspaso por
 *  empezar). Es mar puro (`soloMar`): en el CICLO el suelo y las paredes se sortean, y chocarlos SI revienta al misil. */
function exocetDelSE() {
  w.__libroVolar('r5', 0);
  assert.notEqual(hasta(() => estado() === 'play', 4000, () => pulsar('Enter')), -1, 'r5 con el SE no arranco');
  const d0 = JSON.parse(w.__escoltaDbg());
  w.__trailerInmortal = true;
  try {
    w.__dist(Math.round(d0.obj * 0.6142) + 50); cuadros(10);
    w.__exoLanza();
    assert.notEqual(hasta(() => estado() === 'pulso', 200), -1, 'no entro al Pulso');
    w.__pulsoTodo();
  } finally { w.__trailerInmortal = false; }
}
const exo = () => JSON.parse(w.__exo());
// (23/12, el autor: "si estoy muy lejos la configuracion es mas dificil, si estoy demasiado cerca es mas facil")
const pulsoSys = await import('../src/systems/pulso.js');
for (const [id, lejos, cerca] of [['r5', 0.6142, 0.925], ['r1', 0.24, 0.93]]) test(`Exocet del SE en ${id}: de lejos la configuracion es mas larga que de cerca, y cada lanzamiento trae la suya`, () => {
  const largo = f => {
    w.__libroVolar(id, 0); assert.notEqual(hasta(() => estado() === 'play', 4000, () => pulsar('Enter')), -1, `${id} no arranco`);
    const d0 = JSON.parse(w.__escoltaDbg()); w.__trailerInmortal = true;
    try { w.__dist(Math.round(d0.obj * f)); cuadros(2); w.__exoLanza(); assert.notEqual(hasta(() => estado() === 'pulso', 200), -1, `no entro al Pulso a ${f}`);
      const q = pulsoSys.state(); return { n: q.bars.slice(0, 3).reduce((a, b) => a + b.toks.length, 0), k: q.lanza.k, km: q.lanza.km }; } finally { w.__trailerInmortal = false; }
  };
  const a = largo(lejos), b = largo(cerca), c = largo(lejos);
  assert.ok(a.k > b.k && a.km > b.km && c.k > b.k, JSON.stringify([a, b, c]));
  assert.ok(a.n > b.n + 2 && c.n > b.n + 2, `lejos ${a.n} y ${c.n} flechas, cerca ${b.n}`);
});
const BLANCO_DATA = await import('../src/data/blanco.js');
// (lo que se cruza al azar —pajaros, ballenas— revienta al misil y vuelve flaky la cuenta: se saca todo menos las olas,
// que son justo lo que el agua tiene que perdonar)
const { obstacles, missiles, bullets } = await import('../src/core/world.js');
const { visibles: fauna } = await import('../src/systems/fauna.js');   // (la ballena tambien: mata al misil)
const calma = () => { for (let i = obstacles.length - 1; i >= 0; i--) if (obstacles[i].type !== 'ola') obstacles.splice(i, 1); missiles.length = 0; fauna().length = 0; return false; };
// (5/12, el autor: "la camara pasa de estar detras del avion al misil como un intercambio normal entre otro piloto pero el
// misil no viene del costado sino que se lanza desde mi propio avion"): despues del Pulso, ni cinematica ni negro — el
// misil sale de la panza, y la camara lo alcanza con el SE a la vista; en menos de 3 s es tuyo
test('Exocet del SE: tras el pulso, el traspaso a la vista (sin cinematica ni negro) y en < 3 s es tuyo', () => {
  exocetDelSE();
  let cine = false;
  const n = hasta(() => { calma(); const e = exo().exo; if (e && e.cine) cine = true; return !!e; }, 180);
  assert.notEqual(n, -1, 'el misil no llego a las manos en 3 s');
  assert.equal(cine, false, 'paso la cinematica');
  assert.equal(estado(), 'play');
  const e0 = exo();
  assert.ok(e0.exo.tras > 5 && e0.exo.se, `el misil no arranco adelante con el SE a la vista (${JSON.stringify(e0.exo)})`);
  let negro = 0;
  hasta(() => { calma(); const e = exo(); negro = Math.max(negro, e.fade); return !e.exo || !e.exo.se; }, 120);
  assert.ok(negro < 0.1, `el traspaso paso por negro (fade ${negro})`);
  assert.equal(exo().exo.tras, 0, 'la camara no alcanzo al misil');
});
// (5/12, el autor, EL INVINCIBLE: "el exocet chocó contra el agua; cuando yo lo lanzo debe ser indestructible y RASANTE
// marcar el agua… voy a pasar a jugar con el exocet… y de ahi manejo yo y debo apuntar y pegarle"): con el stick abajo a
// fondo TODO el vuelo, el misil se apoya en el agua, llega al portaaviones, pega y la mision cierra
test('Exocet del SE en r5: stick abajo todo el vuelo, el agua no lo revienta, pega y la mision cierra', () => {
  exocetDelSE();
  assert.notEqual(hasta(() => calma() || !!exo().exo, 180), -1, 'el misil no llego a las manos');
  assert.ok(exo().on, 'no hay portaaviones adelante');
  let fin = null, ymin = 99;
  tecla('keydown', 'KeyS');
  try {
    hasta(() => { calma(); const e = exo(); if (e.exo) ymin = Math.min(ymin, e.y); if (e.fin) fin = e.fin; return estado() !== 'play'; }, 3000);   // (el tramo es mas largo, con la pasada de los A-4: EXO_R5)
  } finally { tecla('keyup', 'KeyS'); }
  assert.equal(fin, 'pego', `el misil no pego (${fin})`);
  assert.ok(ymin > 0.3, `se hundio (y ${ymin})`);
  assert.equal(estado(), 'results', 'la mision no cerro');
});
// (24/12, el autor: "los textos de LE DIERON AL EXOCET NO VAN, directamente le hacemos efectos o chispas y daños fisicos al misil y lanzamos alarma abajo
// a la derecha de salud"): aguanta lo mismo (cuatro golpes, el quinto lo revienta), el golpe no detiene nada y al terminar no queda nada prendido
test('Exocet del SE: cuatro golpes quedan marcados en el misil, el quinto lo revienta y no queda daño para el siguiente', async () => {
  exocetDelSE(); assert.notEqual(hasta(() => calma() || !!exo().exo, 180), -1, 'el misil no llego a las manos');
  const { run: R } = await import('../src/core/run.js'); assert.equal(R.exoGolpes, 0);
  for (let i = 1; i <= 4; i++) { assert.equal(w.__exoGolpe(), i); assert.ok(R.t - R.exoGolpeT < 0.01); for (let k = 0; k < 12; k++) { calma(); w.__exoPos(0, 9); cuadros(1); } assert.ok(exo().exo, `se perdio con ${i}`); assert.equal(estado(), 'play'); }
  w.__exoGolpe(); assert.equal(R.exoGolpes, 0); assert.equal(R.exoPil, false); assert.match(String(R.exoFin), /^choque/);
});
// (6/12, el autor, EL INVINCIBLE: "una vez que estalla termina la mision, actualmente esta pasando al Super Etendard y no es
// asi"): despues del impacto no vuelve el SE — ni se dibuja ni se maneja (la camara queda sola sobre el estallido) y cierra
test('Exocet del SE en r5: al pegar no vuelve el Super Etendard — camara sola hasta el recuento', () => {
  exocetDelSE();
  w.__primeraPersona(true);   // (6/12: tambien en la cabina — no queda la del SE)
  assert.notEqual(hasta(() => calma() || !!exo().exo, 180), -1, 'el misil no llego a las manos');
  tecla('keydown', 'KeyS');
  let pegoN = -1;
  try { pegoN = hasta(() => { calma(); return !exo().exo || estado() !== 'play'; }, 3000); } finally { tecla('keyup', 'KeyS'); }   // (run.exoFin queda del test anterior: se espera que el misil termine)
  assert.notEqual(pegoN, -1, 'el misil no termino');
  assert.equal(exo().fin, 'pego', `el misil no pego (${exo().fin})`);
  const x0 = exo().x;
  let vuelveSE = 0, mueve = 0, cuadrosMira = 0;
  tecla('keydown', 'KeyD'); tecla('keydown', 'KeyW');
  try {
    hasta(() => { const e = exo(); if (estado() !== 'play') return true;
      cuadrosMira++; if (!e.mira || e.exo || e.cabina) vuelveSE++; if (Math.abs(e.x - x0) > 0.01) mueve++; return false; }, 600);
  } finally { tecla('keyup', 'KeyD'); tecla('keyup', 'KeyW'); }
  assert.ok(cuadrosMira > 60, `no se vio el estallido (${cuadrosMira} cuadros)`);
  assert.equal(vuelveSE, 0, 'despues del impacto volvio el avion');
  assert.equal(mueve, 0, 'despues del impacto el jugador mueve algo');
  assert.equal(estado(), 'results', 'la mision no cerro');
  w.__primeraPersona(false);
});
// (5/12, el autor, el Exocet del SE: "debo tener al costado si miro los skyhawks volando ayudándome a eliminar enemigos de
// frente … algunos deben morir, exclusivamente 2 durante el trayecto, otros dos siguen y cuando explotan debo ver pasando los
// otros dos a salvo y ahí termina"): tramo largo, los A-4 bajan lo que viene, caen dos justos, y los dos que quedan pasan
test('Exocet del SE en r5: cuatro Skyhawk lo escoltan, bajan lo que viene, caen dos justos y los otros dos pasan', () => {
  // (azar con semilla: los grupos que vienen —6/12— dependen de el, y en la suite entera el azar que dejaba el test anterior a
  // veces mandaba un helicoptero que los Skyhawk no alcanzaban a bajar)
  conSemilla(11, () => {
    exocetDelSE();
    // (sin lo que se cruza al azar —ballenas, pajaros—: quedan las olas, lo que traen los Skyhawk y los derribados)
    const tranqui = () => { for (let i = obstacles.length - 1; i >= 0; i--) { const o = obstacles[i]; if (o.type !== 'ola' && !o.exoSky && !o.derribado && o.type !== 'chunk') obstacles.splice(i, 1); } missiles.length = 0; fauna().length = 0; return false; };
    assert.notEqual(hasta(() => tranqui() || !!exo().exo, 180), -1, 'el misil no llego a las manos');
    const sky = () => JSON.parse(w.__exoSky());
    assert.equal(sky().sky.filter(s => s.vivo).length, 4, 'no salen cuatro Skyhawk');
    let fin = null, n0 = -1, n1 = -1, k = null, maxVivos = 4;
    const raf = medirRafagas(bullets);
    tecla('keydown', 'KeyS');
    try {
      const n = hasta(() => { tranqui(); raf.paso(); const e = exo(); if (e.fin) fin = e.fin; if (e.exo && n0 < 0) n0 = 0;
        if (fin && n1 < 0) { n1 = 0; tecla('keyup', 'KeyS'); }
        const kk = sky(); if (kk) { k = kk; if (!e.exo && fin) maxVivos = Math.min(maxVivos, kk.sky.filter(s => s.vivo).length); }
        return estado() !== 'play'; }, 3000);
      assert.ok(n > 18 * 60, `el tramo es corto (${(n / 60).toFixed(1)} s, ${estado()}, ${fin}, ${JSON.stringify(k)})`);
    } finally { tecla('keyup', 'KeyS'); }
    assert.equal(fin, 'pego', `el misil no pego (${fin})`);
    assert.equal(estado(), 'results', 'la mision no cerro');
    assert.equal(k.cayeron, 2, 'no cayeron dos');
    assert.equal(k.sky.filter(s => s.vivo).length, 2, 'no quedan dos');
    assert.ok(k.bajados >= 3, `los Skyhawk bajaron pocos (${k.bajados})`);
    // (6/12, el autor: "que no disparen UN SOLO TIRO sino que disparen como dispara mi avion", "de a rafagas")
    assert.ok(raf.forma, 'las balas de los Skyhawk no son como las del jugador');
    assert.ok(raf.rafagas.length >= 3 && Math.max(...raf.rafagas) >= 3, `los Skyhawk no tiran rafagas (${JSON.stringify(raf.rafagas)})`);
    assert.ok(k.pasa >= 2.5 && k.sky.filter(s => s.vivo).every(s => s.z > 100), `no se vio la pasada (${JSON.stringify(k)})`);
  });
});
// (5/12, el autor, la escolta del A-4C: "lo que yo debo hacer de manera clara es destruir todo lo que venga en frente para
// despejar el camino al exocet, y servir como carnada"): lo que viene va al misil; si te le pones en el camino, te sigue a vos
// (6/12, el autor, EL INVINCIBLE con el A-4C: "la animacion del Super Etendard y el Exocet es medio rara, hay como un corte,
// … en el fondo se ve nubes con el barco gigante y al lanzar el Exocet desaparece"): el Exocet nace donde iba el SE y entra a
// su banda sin saltar; y con el A-4C el buque del horizonte no se dibuja nunca (ni antes ni despues del disparo)
test('escolta (A-4C, r5): el Exocet sale del SE sin corte y no hay buque gigante en el horizonte', () => {
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const esc = () => JSON.parse(w.__escoltaDbg());
  const d0 = esc();
  w.__trailerInmortal = true; w.__escSin(1);
  try {
    w.__dist(Math.round(d0.obj * 0.6142) - 1500);
    let horiz = 0, salto = 0, primera = null, prev = null, n = 0, vioSE = false;
    assert.notEqual(hasta(() => { w.__alt(10); const d = esc(); if (d.horiz) horiz++; if (d.se) vioSE = true;
      const p = d.persec;
      if (p && d.tramo === 'escolta') { if (primera === null) primera = p.d; if (prev !== null) salto = Math.max(salto, Math.abs(p.d - prev)); prev = p.d; n++; }
      return n > 150; }, 60 * 40), -1, 'no salio el Exocet');
    assert.ok(vioSE, 'no paso el Super Etendard');
    assert.equal(horiz, 0, `el buque del horizonte se dibujo ${horiz} cuadros con el A-4C`);
    assert.ok(primera > 45, `el Exocet no nacio donde iba el SE (d ${primera})`);
    assert.ok(salto < 2.5, `el Exocet salto ${salto.toFixed(1)} u en un cuadro`);
    assert.ok(prev <= 40.5, `no entro a su banda (d ${prev})`);
  } finally { w.__trailerInmortal = false; w.__escSin(0); }
});
// (6/12, el autor, la escolta del A-4C: "no tengo mira. La mira esta fijada en el barco"): el portaaviones esta en el mar
// toda la escolta, pero la mira del cañon no se guarda por el (la del buque es para la bomba)
test('escolta (A-4C, r5): la mira del cañon queda aunque el portaaviones este adelante', async () => {
  const { miraPorBuque } = await import('../src/render/plane.js');
  const { blanco } = await import('../src/core/blanco.js');
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const d0 = JSON.parse(w.__escoltaDbg());
  w.__trailerInmortal = true; w.__escSin(1);
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => JSON.parse(w.__escoltaDbg()).tramo === 'escolta', 3000), -1, 'no empezo la escolta');
    let n = 0, guarda = 0;
    for (let i = 0; i < 240; i++) { w.__alt(12); cuadros(1); if (estado() !== 'play' || !(blanco.on && blanco.z > 0)) continue; n++; if (miraPorBuque(false)) guarda++; }
    assert.ok(n > 100, `el portaaviones no estaba en el mar adelante (${n} cuadros)`);
    assert.equal(guarda, 0, 'la mira del cañon se guarda por el buque en la escolta');
  } finally { w.__trailerInmortal = false; w.__escSin(0); }
});
test('escolta (A-4C, r5): las amenazas van al misil, y la carnada se las lleva', async () => {
  const ps = await import('../src/systems/persec.js');
  const sp = await import('../src/systems/spawn.js');
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const d0 = JSON.parse(w.__escoltaDbg());
  w.__trailerInmortal = true; w.__escSin(1);
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => JSON.parse(w.__escoltaDbg()).tramo === 'escolta', 3000), -1, 'no empezo la escolta');
    for (let i = 0; i < 200; i++) { w.__alt(12); cuadros(1); }
    let s = ps.snapshot();
    sp.sembrarAmenaza(s.x + 14, s.y + 5, false);
    const a = obstacles[obstacles.length - 1];
    for (let i = 0; i < 60; i++) { w.__alt(12); cuadros(1); }
    s = ps.snapshot();
    assert.ok(Math.abs(a.x - s.x) < 11 && !a.cebo, `la amenaza no fue al misil (dx ${(a.x - s.x).toFixed(1)})`);
    assert.ok(ps.amenazasExocet(900).some(q => q.o === a && !q.cebo), 'el medidor no la cuenta');
    sp.sembrarAmenaza(s.x, s.y, false);
    const b = obstacles[obstacles.length - 1];
    w.__exoPos(b.x + 3, b.y + 2); cuadros(42);
    assert.ok(b.cebo, 'ponerse en su camino no la hizo seguirte');
    assert.ok(Math.abs(b.x - JSON.parse(w.__exo()).x) < 3, 'la carnada no la arrastro hacia vos');
  } finally { w.__trailerInmortal = false; w.__escSin(0); }
});
// …y el que no manejas (el A-4C de r5 escolta al misil de la maquina). (5/12, el autor: "el exocet cuando voy con el skyhawk
// se choca con las olas, eso NO PUEDE PASAR, debe volar por encima de las olas"): iba a 4 m fijos y las olas de r5 pasan
// los 7 — ahora va por encima de la CRESTA que tiene abajo, nunca adentro del agua
test('Exocet de la escolta (A-4C, r5): vuela por encima de las crestas, nunca adentro de una ola', async () => {
  const ps = await import('../src/systems/persec.js');
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const d0 = JSON.parse(w.__escoltaDbg());
  w.__trailerInmortal = true; w.__escSin(1);
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => JSON.parse(w.__escoltaDbg()).tramo === 'escolta', 3000), -1, 'no empezo la escolta');
    let margen = 99, conOla = 0;
    for (let i = 0; i < 1500; i++) {
      w.__alt(12); cuadros(1);   // (el A-4C sin piloto se iria al agua: el cuadro cortado congela al misil y falsea la cuenta)
      const d = JSON.parse(w.__escoltaDbg());
      assert.equal(d.st, 'play', `la escolta se corto (${d.st})`);
      const s = ps.snapshot();
      if (!s || i < 240) continue;
      margen = Math.min(margen, s.y - ps.crestaExocet(s.x, s.z, 0));
      if (obstacles.some(o => o.type === 'ola' && !o.done && Math.abs(o.z - s.z) < 15)) conOla++;
    }
    assert.ok(conOla > 0, 'no paso ninguna ola: la prueba no prueba nada');
    assert.ok(margen >= 1, `el Exocet se metio en el agua (margen ${margen.toFixed(2)} m sobre la cresta)`);
  } finally { w.__trailerInmortal = false; w.__escSin(0); }
});
// (5/12, el autor: "cuando el exocet llega el juego se rompe…") + (6/12, el autor: "permitir lanzar bomba de pasada además de
// ver explotar el Exocet y el escape común de siempre"): el Exocet pega en el casco y se lo ve estallar —el buque queda,
// nada te tira, no se pierde ningun avion—; despues la pasada de siempre con las 3 bombas del A-4C (la suelta de blanco.js,
// el buque ardiendo adelante) y al cruzarlo EL ESCAPE, el viraje y el recuento
test('escolta (A-4C, r5): el Exocet pega en el casco, despues la pasada con 3 bombas y el escape hasta el recuento', () => {
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const d0 = JSON.parse(w.__escoltaDbg());
  const esc = () => JSON.parse(w.__escoltaDbg());
  w.__escSin(1); w.__trailerInmortal = true;   // (7/12: las olas ya matan y el piloto de la prueba va clavado a 6 m)
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => { w.__alt(6); return esc().tramo === 'escolta'; }, 3000), -1, 'no empezo la escolta');
    assert.ok(esc().bl && exo().on && exo().bz > 3000, `el portaaviones horneado no esta adelante (${JSON.stringify(exo())})`);
    // 1) EL IMPACTO, y se lo mira
    let pego = null, f = 0, asoma = -1;
    const { BL: { VISIBLE_Z } } = BLANCO_DATA;
    assert.notEqual(hasta(() => { const d = esc(); f++; if (asoma < 0 && exo().on && exo().bz <= VISIBLE_Z) asoma = f;
      if ((d.fin && d.fin.pego) || d.pas) { pego = { bz: exo().bz, vidas: d.lives }; return true; } calma(); w.__alt(6); return d.st !== 'play'; }, 60 * 80), -1, 'la escolta no termino');
    assert.ok(pego, `el Exocet no pego en el casco (${JSON.stringify(exo())}, ${JSON.stringify(esc())})`);
    // (6/12, el autor: "que nunca aparezca y solo aparezca por cercania"): sale de la bruma en el ultimo tramo, no antes
    assert.ok(asoma > f * 0.7, `el portaaviones asomo temprano (cuadro ${asoma} de ${f})`);
    assert.ok(pego.bz > 60, `pego encima del avion (bz ${pego.bz})`);
    // (13/12, el autor: "hay un fundido negro y el avion sigue volando como si se hubiera movido para atras, viendo el buque
    // de lejos. No deberia ser asi"): la pasada SIGUE desde el impacto — sin negro y sin que el buque vuelva para atras
    let sinBuque = 0, misiles = 0;
    assert.notEqual(hasta(() => { const d = esc(); if (!exo().on) sinBuque++; misiles = Math.max(misiles, missiles.filter(m => !m.done).length);
      return d.pas || d.st !== 'play'; }, 60 * 10), -1, 'no arranco la pasada de las bombas');
    assert.equal(sinBuque, 0, 'el portaaviones desaparecio despues del impacto');
    assert.equal(misiles, 0, `quedo un misil en el aire despues del impacto (${misiles})`);
    assert.equal(esc().lives, pego.vidas, 'se perdio un avion despues del impacto');
    // 2) LA PASADA: el buque adelante, ardiendo, donde estaba, y las tres bombas del A-4C
    const p0 = esc();
    assert.equal(p0.msl, 3, `el A-4C no tiene sus 3 bombas para la pasada (${p0.msl})`);
    assert.ok(exo().on && exo().bz > 400, `el buque no esta adelante para la pasada (${exo().bz})`);
    assert.ok(exo().bz <= pego.bz + 5, `el buque volvio para atras despues del impacto (${pego.bz} → ${exo().bz})`);
    let bzMax = exo().bz, negro = 0;
    w.__trailerInmortal = true;   // (la artilleria del buque tira de verdad: aca se mira el camino, no la punteria)
    let soltadas = 0;
    assert.notEqual(hasta(() => { const x = exo(), su = JSON.parse(w.__suelta());
      if (!esc().esc && !w.__caida()) { if (x.bz > bzMax + 5) negro++;   // (25/12: mientras la camara va y vuelve con la bomba, `bz` es de la camara; al volver, el buque esta donde lo dejaste)
        bzMax = Math.min(bzMax, x.bz); }
      if (x.bz > 150) { w.__alt(12); if (su.listo && su.msl > 0) { w.__bomba(); } } else w.__alt(45);
      soltadas = 3 - su.msl; return esc().esc || estado() !== 'play'; }, 60 * 40), -1, 'el cruce no abrio el escape');
    assert.ok(esc().esc, `al cruzarlo no arranco el escape (${estado()}, ${JSON.stringify(esc())})`);
    assert.equal(negro, 0, 'el buque salto para atras durante la pasada');
    assert.ok(soltadas >= 1, 'no salio ninguna bomba en la pasada');
    // 3) EL ESCAPE de siempre: perdidas las estrellas, el viraje y el recuento (el video del viraje se saltea con una tecla:
    // en Node no termina solo)
    assert.notEqual(hasta(() => { if (estado() === 'play') { w.__estset(0); w.__alt(6); } else if (estado() === 'viraje') pulsar('Enter'); return estado() === 'results'; }, 60 * 30), -1, `el escape no cerro con el recuento (${estado()})`);
  } finally { w.__escSin(0); w.__trailerInmortal = false; }
});

// (6/12, el autor, EL INVINCIBLE con el A-4C: "DEBE QUEDAR 1 SOLO mas el jugador con vida como sucedio en la vida real"; desde
// el 13/12 volas con UNA vida y los otros tres son compañeros, no vidas: caen dos y vuelve uno con vos; "si pega la bomba o no, no pasa nada… le pegue, pase por arriba y el juego
// medio que se reinicio volviendome desde atras y viendo el portaaviones con fuego"): en la pasada tras el Exocet no soltar
// (o rozar los palos) no trae al de atras a encarar de nuevo — el cruce abre el escape y cierra con el recuento
test('escolta (A-4C, r5): sin soltar y rozando el buque, el cruce va al escape y al recuento — sin volver a encarar; queda uno con vos', () => {
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const esc = () => JSON.parse(w.__escoltaDbg());
  const d0 = esc();
  w.__escSin(1); w.__trailerInmortal = true;   // (7/12: las olas ya matan y el piloto de la prueba va clavado a 6 m)
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => { w.__alt(6); return esc().tramo === 'escolta'; }, 3000), -1, 'no empezo la escolta');
    assert.notEqual(hasta(() => { calma(); w.__alt(6); const d = esc(); return d.pas || d.st !== 'play'; }, 60 * 90), -1, 'no llego la pasada');
    assert.ok(esc().pas, `no arranco la pasada (${JSON.stringify(esc())})`);
    assert.equal(esc().lives, 1, `el jugador no sigue con su vida (${esc().lives})`);
    assert.equal(esc().cay, 2, `no cayeron dos de los tres compañeros (${esc().cay})`);
    w.__trailerInmortal = true;   // (la artilleria del buque: aca se mira el camino)
    let estados = new Set(), bzMin = 1e9, volvio = 0;
    assert.notEqual(hasta(() => { const x = exo(); w.__alt(3); estados.add(estado());
      if (x.on) { if (x.bz < bzMin) bzMin = x.bz; else if (bzMin < 200 && x.bz > bzMin + 500) volvio++; }
      return esc().esc || (estado() !== 'play' && estado() !== 'relevo'); }, 60 * 40), -1, 'el cruce no abrio el escape');
    assert.ok(esc().esc, `al cruzar no arranco el escape (${estado()}, ${JSON.stringify(esc())})`);
    assert.ok(!estados.has('relevo'), 'vino un relevo a encarar de nuevo');
    assert.equal(volvio, 0, 'el portaaviones volvio a aparecer adelante');
    assert.equal(esc().msl, 3, 'se solto alguna bomba (el test no suelta)');
    assert.notEqual(hasta(() => { if (estado() === 'play') { w.__estset(0); w.__alt(6); } else if (estado() === 'viraje') pulsar('Enter'); return estado() === 'results'; }, 60 * 30), -1, `el escape no cerro con el recuento (${estado()})`);
  } finally { w.__escSin(0); w.__trailerInmortal = false; }
});
test('escolta (A-4C, r5): una sola vida — caen dos compañeros sin tocar tus vidas, y caido el jugador se pierde', () => {
  w.__libroVolar('r5', 1);
  assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
  const esc = () => JSON.parse(w.__escoltaDbg());
  const d0 = esc();
  w.__escSin(1); w.__trailerInmortal = true;
  try {
    w.__dist(Math.round(d0.obj * 0.62) - 200);
    assert.notEqual(hasta(() => { w.__alt(6); return esc().tramo === 'escolta'; }, 3000), -1, 'no empezo la escolta');
    assert.notEqual(hasta(() => { calma(); w.__alt(6); return esc().cay === 2 || esc().st !== 'play'; }, 60 * 60), -1, 'no cayeron los dos');
    cuadros(60);
    assert.equal(esc().cay, 2, `cayeron de mas (${esc().cay})`);
    assert.equal(esc().lives, 1, `las caidas tocaron tus vidas (${esc().lives})`);
  } catch (e) { w.__escSin(0); throw e; } finally { w.__trailerInmortal = false; }
  try {
    w.__morir('death_sidewinder');
    assert.notEqual(hasta(() => estado() === 'dead' || estado() === 'relevo', 60 * 8), -1, `no paso nada al caer (${estado()})`);
    assert.equal(estado(), 'dead', 'el sobreviviente tomo el mando como relevo');
  } finally { w.__escSin(0); }
});
// (6/12, el autor: "Los enemigos que se acercan al Exocet pueden ser varios, no de a uno, y no siempre de frente, pueden venir
// mas arriba o abajo. Mis Skyhawks tambien disparan, y que no disparen UN SOLO TIRO sino que disparen como dispara mi avion",
// "de a rafagas"; y del portaaviones: "Quiza lo mejor es que nunca aparezca y solo aparezca por cercania")
/** Corre `f` con un azar fijo (mulberry32): lo que se mide depende de grupos al azar y asi no es flaky. */
function conSemilla(semilla, f) {
  const r0 = Math.random; let a = semilla >>> 0;
  Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  try { return f(); } finally { Math.random = r0; }
}
/** Mide el fuego de los compañeros: balas como las del jugador, agrupadas en rafagas (mas de 20 cuadros sin tiro = otra). */
function medirRafagas(bullets) {
  const vistas = new WeakSet(), r = { rafagas: [], ultimo: -99, f: 0, forma: true };
  r.paso = () => {
    r.f++;
    for (const b of bullets) {
      if (!b.compa || vistas.has(b)) continue;
      vistas.add(b);
      if (!(b.path && 'x0' in b && 'tx' in b)) r.forma = false;
      if (r.f - r.ultimo > 20) r.rafagas.push(0);
      r.rafagas[r.rafagas.length - 1]++; r.ultimo = r.f;
    }
  };
  return r;
}
/** Mide las amenazas nuevas: cuantas nacen juntas y cuan abiertas de costado y de alto respecto de `ref()`. */
function medirGrupos(es, ref) {
  const vistas = new WeakSet(), g = { juntas: [], dx: [], dy: [] };
  g.paso = () => {
    const nuevas = obstacles.filter(o => es(o) && !vistas.has(o));
    if (!nuevas.length) return;
    const c = ref();
    nuevas.forEach(o => { vistas.add(o); g.dx.push(o.x - c.x); g.dy.push(o.y - c.y); });
    g.juntas.push(nuevas.length);
  };
  return g;
}
test('escolta (A-4C, r5): amenazas en grupo y de distintos angulos, los compañeros tiran rafagas, el portaaviones sale de la bruma ya cerca', async () => {
  const ps = await import('../src/systems/persec.js');
  const { BL: { VISIBLE_Z } } = BLANCO_DATA;
  // TRES ESCOLTAS JUNTAS (21/12, el autor: "Ok"): la musica, la lluvia y el polvo sortean del mismo Math.random que las amenazas, asi
  // que lo que deja la partida anterior cambia la escolta aun con la misma semilla, y una floja sola fallaba 1 de cada 5
  const raf = medirRafagas(bullets), gr = medirGrupos(o => o.amenaza && !o.done, () => ps.snapshot() || { x: 0, y: 0 });
  for (const semilla of [7, 8, 9]) conSemilla(semilla, () => {
    w.__libroVolar('r5', 1);
    assert.notEqual(hasta(() => estado() === 'play', 600), -1, 'r5 con el A-4C no arranco');
    const esc = () => JSON.parse(w.__escoltaDbg());
    const d0 = esc();
    w.__trailerInmortal = true;
    try {
      w.__dist(Math.round(d0.obj * 0.62) - 200);
      assert.notEqual(hasta(() => { w.__alt(12); return esc().tramo === 'escolta'; }, 3000), -1, 'no empezo la escolta');
      // (sin el cañon del jugador el misil a veces cae —limpiar el camino es SU trabajo—: el test hace de jugador y saca lo
      // que los compañeros dejan llegar a 12 u del misil)
      const deJugador = () => { const m = ps.snapshot(); if (m) for (const o of obstacles) if (o.amenaza && !o.done && o.z - m.z < 12) o.done = true; };
      let f = 0, temprano = 0, visto = 0;
      hasta(() => { w.__alt(12); deJugador(); raf.paso(); gr.paso(); f++;
        const d = esc(), x = exo();
        if (f < 60 * 18) { visto++; if (x.on && x.bz <= VISIBLE_Z) temprano++; }
        return d.fin || d.st !== 'play'; }, 60 * 90);
      assert.ok(f > 60 * 20, `la escolta duro poco para medir (${(f / 60).toFixed(1)} s, ${JSON.stringify(esc())})`);
      // el portaaviones: el primer 60% de la escolta, mas alla de la bruma (no se dibuja) — 18 de 30 s (20/12; antes 27 de 45)
      assert.ok(visto > 60 * 12 && temprano === 0, `el portaaviones se vio temprano (${temprano} de ${visto} cuadros)`);
    } finally { w.__trailerInmortal = false; }
  });
  // las amenazas: de a varias, abiertas de costado y de alto
  assert.ok(gr.juntas.filter(n => n >= 2).length >= 2, `casi nunca vinieron de a varias en tres escoltas (${JSON.stringify(gr.juntas)})`);
  assert.ok(gr.dx.some(v => Math.abs(v) >= 5), `todas vinieron de frente (dx ${gr.dx.map(v => v.toFixed(1))})`);
  assert.ok(Math.max(...gr.dy) - Math.min(...gr.dy) >= 4, `todas a la misma altura (dy ${gr.dy.map(v => v.toFixed(1))})`);
  // los compañeros: rafagas de varias balas, como el cañon del jugador
  assert.ok(raf.forma, 'las balas de los compañeros no son como las del jugador');
  assert.ok(raf.rafagas.length >= 6, `los compañeros casi no tiraron en tres escoltas (${JSON.stringify(raf.rafagas)})`);
  assert.ok(raf.rafagas.filter(n => n >= 2).length >= raf.rafagas.length * 0.6, `tiran de a un tiro (${JSON.stringify(raf.rafagas)})`);
  assert.ok(Math.max(...raf.rafagas) >= 3, `rafagas muy cortas (${JSON.stringify(raf.rafagas)})`);
});

// ─── LAS OPCIONES DE LA PAUSA ──────────────────────────────────────────────────────────────────────────────────────
// (6/12, el autor: "mejoremos este panel mas completo como las opciones del menu inicial… invertir ejes por ejemplo y otra
// cosa que consideres"): la pausa usa las MISMAS filas de OPCIONES (sin las que piden reiniciar o arman la mision), con el
// bloque CONTROL: EJE Y, EJE X, ZONA MUERTA, VIBRACION, TEMBLOR y CONTROLES; y el EJE X invertido da vuelta A/D
test('pausa: OPCIONES con las filas del menu y el bloque CONTROL; el EJE X invertido da vuelta izquierda y derecha', async () => {
  const { T } = await import('../src/core/i18n.js');
  const { inp } = await import('../src/core/input.js');
  const pd = () => JSON.parse(w.__pausedbg());
  volar('survival');
  const invX0 = cfg.invX;
  try {
    pulsar('Escape');
    assert.ok(pd().paused, 'no se pauso');
    const i = pd().pausaFilas.indexOf('opciones');
    assert.ok(i >= 0, `la pausa no tiene OPCIONES (${pd().pausaFilas})`);
    for (let k = 0; k < i; k++) pulsar('ArrowDown');
    pulsar('Enter');
    assert.equal(pd().view, 'opciones', 'no entro a OPCIONES');
    // (13/12) la pausa muestra solo las SECCIONES; cada una se entra con ENTER y se sale con ESC
    const secs = pd().pausaFilas;
    for (const k of ['optSecGeneral', 'optSecPantalla', 'optSecSonido', 'optSecControl']) assert.ok(secs.includes(T(k)), `falta la seccion ${T(k)} (${secs})`);
    const f = [];
    for (let s = 0; s < secs.length; s++) {
      pulsar('Enter');
      assert.ok(pd().pauSec, `ENTER no abrio la seccion ${secs[s]}`);
      f.push(...pd().pausaFilas);
      pulsar('Escape');
      assert.ok(!pd().pauSec && pd().view === 'opciones', `ESC no volvio a la lista desde ${secs[s]}`);
      pulsar('ArrowDown');
    }
    for (const k of ['optInvY', 'optInvX', 'optZonaM', 'optVibra', 'optTemblor', 'optSecCtrl', 'optSonidoTodo', 'optVol_musica'])
      assert.ok(f.includes(T(k)), `falta la fila ${T(k)}`);
    for (const k of ['optVsync', 'optPantalla', 'optSquad', 'optRain', 'optMejoras']) assert.ok(!f.includes(T(k)), `en la pausa no va ${T(k)}`);
    pulsar('Escape'); pulsar('Escape');
    assert.ok(!pd().paused, 'no volvio al vuelo');
    cfg.invX = 1;
    tecla('keydown', 'KeyA'); cuadros(1);
    assert.ok(inp.r && !inp.l, `con el EJE X invertido A no va a la derecha (l ${inp.l}, r ${inp.r})`);
    tecla('keyup', 'KeyA'); cfg.invX = 0;
    tecla('keydown', 'KeyA'); cuadros(1);
    assert.ok(inp.l && !inp.r, 'sin invertir A no va a la izquierda');
    tecla('keyup', 'KeyA');
  } finally { cfg.invX = invX0; }
});

// (13/12, el autor via DEMO: "es dificil encontrar las cosas") OPCIONES muestra solo las SECCIONES: ENTER / ► abre una con
// sus filas (arriba su titulo), ESC vuelve a la lista sobre la misma seccion, y ESC en la lista sale de OPCIONES
test('OPCIONES: la lista son las secciones; se entra a una y se vuelve con ESC', async () => {
  const pd = () => JSON.parse(w.__pausedbg());
  w.__opciones();
  assert.equal(pd().opcion, 'secc:optSecGeneral', `OPCIONES no abre en la lista de secciones (${pd().opcion})`);
  pulsar('ArrowDown');
  const sec = pd().opcion;
  assert.ok(sec && sec.startsWith('secc:') && sec !== 'secc:optSecGeneral', `la flecha no paso a la segunda seccion (${sec})`);
  pulsar('ArrowRight');
  assert.equal('secc:' + pd().optSec, sec, '► no entro a la seccion');
  assert.ok(!String(pd().opcion).startsWith('secc:'), 'adentro de la seccion el cursor sigue en una seccion');
  pulsar('Escape');
  assert.equal(pd().optSec, null, 'ESC no volvio a la lista');
  assert.equal(pd().opcion, sec, 'al volver, el cursor no quedo sobre la seccion de la que salio');
  pulsar('Escape');
  assert.notEqual(pd().state, 'options', 'ESC en la lista no salio de OPCIONES');
});

// (6/12, el autor: "quiero poder cortar 'tirabuzón al cielo'" y "lo mismo para la otra pirueta hacia abajo")
test('TIRABUZON AL CIELO y BARRENA se cortan con la mano contraria: nivelan donde estan, sin salto', async () => {
  const { run } = await import('../src/core/run.js');
  const { plane } = await import('../src/core/state.js');
  const { MOVES } = await import('../src/data/moves.js');
  for (const [id, corta, nota] of [['cielo', 'KeyS', 'sube'], ['barrena', 'KeyW', 'baja']]) {
    volar('survival');
    w.__alt(id === 'cielo' ? 20 : 60);
    const r = JSON.parse(w.__mv(id, 1, 0));
    assert.ok(r.ok && run.mv === id, `no arranco ${id}`);
    cuadros(60);
    const y0 = plane.y;
    assert.ok(run.mv === id && run.mvT < MOVES[id].dur * 0.8, `${id} ya termino antes del corte`);
    pulsar(corta);
    const yC = plane.y;
    let salto = 0, prev = yC;
    for (let k = 0; k < 120 && run.mv; k++) { cuadros(1); salto = Math.max(salto, Math.abs(plane.y - prev)); prev = plane.y; }
    assert.ok(!run.mv, `${id}: el corte no la termino (mv ${run.mv})`);
    assert.ok(Math.abs(plane.y - yC) < 3, `${id}: despues del corte se fue de altura (${yC.toFixed(1)} → ${plane.y.toFixed(1)}; ${nota} desde ${y0.toFixed(1)})`);
    assert.ok(salto < 1.5, `${id}: salto de ${salto.toFixed(2)} en un cuadro al cortar`);
  }
});

// (6/12, el autor: "deben avisarme con diálogo IN GAME cuando tengo un Sidewinder persiguiéndome, alguien de mi escuadrón,
// quien sea (diferente al que tengo seleccionado)")
test('Sidewinder en la cola: lo avisa un compañero vivo, nunca el que va al mando; uno por misil y con espera', async () => {
  const { run } = await import('../src/core/run.js');
  const { radio, callar } = await import('../src/core/radioVN.js');
  const { alMando } = await import('../src/core/squad.js');
  const { pilotName } = await import('../src/systems/squad.js');
  const { caraDe } = await import('../src/core/voz.js');
  volar('survival');
  assert.ok(run.lives >= 2, `sin escuadron (vidas ${run.lives})`);
  const yo = pilotName(alMando(run));
  callar(); cuadros(30);
  w.__cola(-8); cuadros(2);
  assert.ok(radio.activa && radio.personaje, 'nadie aviso el Sidewinder');
  assert.notEqual(radio.personaje, yo, 'lo aviso el que va al mando');
  assert.ok(caraDe(radio.personaje), `${radio.personaje} habla sin cara`);
  const dijo = radio.personaje;
  callar(); cuadros(2);
  w.__cola(-8); cuadros(2);
  assert.ok(!radio.activa, `${dijo} aviso y al segundo misil, en la espera, ${radio.personaje} volvio a avisar`);
});

// (6/12, el autor: "El cartel de NOMBRE DERRIBADO debe dejar de aparecer; en su lugar poner el nombre del próximo piloto…"
// y "que explote el avion muerto en la barra de arriba a la izquierda con el sonido que te acabo de dejar en sfx")
test('derribo con escuadron: sin titular DERRIBADO, el nombre del que entra con su linea, y el caido explota en la placa', async () => {
  const { run } = await import('../src/core/run.js');
  const squad = await import('../src/systems/squad.js');
  const sqR = await import('../src/render/squad.js');
  const { T } = await import('../src/core/i18n.js');
  const { SFX_DEF } = await import('../src/data/sfx.js');
  const { BUS_DE } = await import('../src/data/mezcla.js');
  const fs = await import('node:fs');
  assert.ok(SFX_DEF.deathPlane && fs.existsSync(new URL('../assets/sfx/' + SFX_DEF.deathPlane.f[0], import.meta.url)), 'falta el sonido deathPlane');
  assert.equal(BUS_DE.deathPlane, 'enemigo');
  volar('survival');
  assert.ok(run.lives >= 2, 'sin escuadron');
  run.pipBoom = null;
  w.__morir('death_sidewinder');
  assert.ok(hasta(() => estado() === 'relevo') !== -1, 'no hubo relevo');
  const rv = squad.relevo();
  assert.ok(sqR.relevoDerribo(rv), 'el derribo de PATRIA no cuenta como derribo');
  assert.ok(run.pipBoom && run.pipBoom.n === rv.fallen, 'el caido no exploto en la placa');
  assert.ok(T('sq_proximo').startsWith('Próximo piloto'), 'falta la linea');
  cuadros(90);   // (dibuja el rotulo y la placa: que no reviente)
});

// ─── LA CAJA DE LA MUERTE SALE UNA VEZ ──────────────────────────────────────────────────────────────────────────
// (22/12, el autor: "me estrelle con el terreno, el cartel desaparecio, hubo cambio de avion, y cuando aparecio mi relevo y ya empece
// a jugar volvio a aparecer el cartel"): un relevo mas largo que la caja la volvia a crear al vencer, y seguia en el vuelo
test('la caja de la muerte: una vez por relevo, no vuelve con el que entra, y la muerte siguiente la muestra', () => {
  /** Mata al que vuela y mira la caja hasta un segundo despues de volver a volar (la que volvia nacia antes, en el final del relevo). */
  const caida = (que, { eyecta = false, pausa = false } = {}) => {
    let veces = 0, antes = false, enVuelo = 0, relevo = 0, n = 0;
    const mira = () => { const c = w.__cajaMuerte(); if (c && !antes) { veces++; assert.equal(c.causa, 'death_terrain', que + ': otra causa'); } antes = !!c; };
    const paso = () => { cuadros(1); mira(); };
    // (inmortal salvo en el golpe: que otra muerte del vuelo no traiga su propia caja)
    w.__trailerInmortal = false; w.__alt(60); w.__morir('death_terrain'); w.__trailerInmortal = true; mira();
    if (eyecta) { tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); }
    for (; n < 60 * 25 && enVuelo < 60; n++) {
      if (eyecta && n === 60) { tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE'); }
      paso();
      if (estado() === 'relevo') relevo++;
      // (durante el relevo no se puede pausar: se pausa ni bien entra el compañero)
      if (pausa && enVuelo === 10) { pausa = false; pulsar('Escape'); mira(); assert.ok(JSON.parse(w.__pausedbg()).paused, que + ': no se pauso'); for (let i = 0; i < 60 * 3; i++) paso(); pulsar('Escape'); mira(); }
      if (estado() === 'play') { w.__alt(60); enVuelo++; }
    }
    assert.ok(relevo > 60, `${que}: no hubo relevo (${relevo} cuadros)`);
    assert.equal(veces, 1, `${que}: la caja salio ${veces} veces (relevo de ${(relevo / 60).toFixed(1)} s)`);
    return relevo / 60;
  };
  let largo = 0;
  try {
    for (const modo of ['survival', 'cycle']) {
      volar(modo); w.__vidas(6);
      largo = Math.max(largo, caida(modo + ' · choque'), caida(modo + ' · con eyeccion', { eyecta: true }));
      if (modo === 'survival') { caida('otra vez la misma causa'); caida('con una pausa', { pausa: true }); }
    }
    assert.ok(largo > 2.8, `ningun relevo duro mas que la caja (${largo.toFixed(1)} s): la prueba no mira nada`);
    // EL ULTIMO AVION: la caja de la muerte final sale igual
    w.__trailerInmortal = false; w.__vidas(1); w.__morir('death_terrain'); cuadros(3);
    assert.equal(estado(), 'dead'); assert.ok((w.__cajaMuerte() || {}).dead, 'el ultimo avion no muestra la caja');
  } finally { w.__trailerInmortal = false; }
});

// ─── LAS ALARMAS DEL RADAR NO SE AMONTONAN ──────────────────────────────────────────────────────────────────────────────
// (5/12, el autor: "las alarmas del radar en general suben muy rapido, entre la 1 y la 2 hubo 2 segundos; entre alarma y
// alarma debe haber por lo menos 4 misiles lanzados desde lejos y esquivados")
test('alarmas del radar: la 2da no se enciende hasta esquivar 4 Sea Dart del radar', async () => {
  const { run } = await import('../src/core/run.js');
  const { EST_SUBE_ESQ } = await import('../src/data/tuning.js');
  volar('survival');
  w.__trailerInmortal = true;
  try {
    // arriba del techo del radar todo el rato: la barra se llena una y otra vez y tira Sea Dart
    let antes = run.estrellas, esqAntes = run.dartsEsq, subidas = 0;
    for (let i = 0; i < 60 * 25; i++) {
      w.__alt(60); cuadros(1);
      if (run.estrellas > antes && antes >= 1) {
        assert.ok(esqAntes >= EST_SUBE_ESQ, `la alarma ${run.estrellas} subio con ${esqAntes} Sea Dart esquivados`);
        subidas++;
      }
      antes = run.estrellas; esqAntes = run.dartsEsq;
    }
    assert.ok(run.estrellas >= 1, 'la primera alarma no se encendio nunca');
    // y con los esquivados hechos, la proxima barra llena SI la sube
    const n0 = run.estrellas;
    if (n0 < 4) {
      run.dartsEsq = EST_SUBE_ESQ;
      assert.notEqual(hasta(() => { w.__alt(60); return run.estrellas > n0; }, 60 * 8), -1, 'con 4 esquivados la alarma no subio');
    }
  } finally { w.__trailerInmortal = false; }
});

// (5/12, el autor: "es super facil ganar alarmas pero es super dificil y lento quitarlas. Emparejar"): bajar una cuesta
// EST_PERDER_S escondido, lo mismo que tarda en subir la siguiente
test('alarmas del radar: escondido al ras, una baja en EST_PERDER_S (10 s), no en 20', async () => {
  const { run } = await import('../src/core/run.js');
  const { EST_PERDER_S } = await import('../src/data/tuning.js');
  assert.ok(EST_PERDER_S <= 12, `bajar una alarma pide ${EST_PERDER_S} s escondido`);
  volar('survival');
  w.__trailerInmortal = true;
  try {
    assert.notEqual(hasta(() => { w.__alt(60); return run.estrellas >= 1; }, 60 * 40), -1, 'la primera alarma no se encendio');
    const n0 = run.estrellas;
    const f = hasta(() => { w.__alt(3); return run.estrellas < n0; }, 60 * 30);
    assert.notEqual(f, -1, 'escondido, la alarma no bajo nunca');
    assert.ok(f / 60 <= EST_PERDER_S + 2, `tardo ${(f / 60).toFixed(1)} s en bajar`);
  } finally { w.__trailerInmortal = false; }
});

// (5/12, el autor: "cada vez que el chaff o chafitas desvian un misil tengo un bajon de fps"): no era el desvio, era la
// NUBE — 120 tiras y 30 tubos pasaban cada uno por drawBorde, que con la tira girando hacia un getImageData por tira y
// por cuadro (8 ms → 55-60 ms el cuadro). Las chafitas usan el filo HORNEADO (drawBordeLiviano): girar no lee pixeles
// ni hornea mas de una vez por direccion de luz
test('chafitas: el filo de las tiras no lee el lienzo y se hornea una vez por direccion (sin bajon de fps)', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../src/render/chafita.js', import.meta.url), 'utf8');
  assert.ok(!/\bdrawBorde\(/.test(src), 'render/chafita.js volvio a usar drawBorde (el filo pesado) en tiras y tubos');
  const { drawBordeLiviano, filosHorneados, setNiebla } = await import('../src/render/borde.js');
  // EL CIELO LO FIJA EL TEST: el filo depende de cfg.sky, cfg.borde y la niebla que dejo el test anterior
  // (con niebla o un cielo apagado no dibuja nada y el test fallaba 1 de cada ~15 corridas)
  const antes = { sky: cfg.sky, borde: cfg.borde };
  cfg.sky = 'dusk'; cfg.borde = 'on'; setNiebla(0);
  try {
  let lecturas = 0, dibujos = 0, tr = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };
  const ctx = { globalCompositeOperation: 'source-over', globalAlpha: 1, getTransform: () => tr,
    drawImage: () => { dibujos++; }, getImageData: () => { lecturas++; return { data: [] }; } };
  const img = { width: 96, height: 64, naturalWidth: 96 };
  const h0 = filosHorneados();
  for (let i = 0; i < 2000; i++) {   // una tira girando, 2000 cuadros
    const an = i * 0.37, c = Math.cos(an), s = Math.sin(an);
    tr = { a: c, b: s, c: -s, d: c, e: 0, f: 0 };
    drawBordeLiviano(ctx, img, 16, 0, 16, 16, -4, -4, 8, 8);
  }
  assert.equal(lecturas, 0, 'el filo liviano leyo pixeles del lienzo');
  assert.ok(dibujos >= 2000, 'el filo liviano no dibujo');
  assert.ok(filosHorneados() - h0 <= 16, `horneo ${filosHorneados() - h0} filos para un solo cuadro de hoja`);
  assert.equal(ctx.globalCompositeOperation, 'source-over', 'dejo el contexto en lighter');
  } finally { cfg.sky = antes.sky; cfg.borde = antes.borde; }
});

// ─── DE DESTREZA A POR LA PATRIA ────────────────────────────────────────────────────────────────────────────────
// (6/12, el autor: "acabo de salir de destreza, entrar a POR LA PATRIA y aparecio el coso de racha rompiendose"): POR LA
// PATRIA no carga mision y `curLevel` quedaba en VIENTOS — arrancaba con aros, puntos de VIENTOS, el panel y la racha
test('DESTREZA y despues POR LA PATRIA: sin aros, sin panel, sin cartel de la racha ni sus pedazos, sin popups viejos', async () => {
  const { run } = await import('../src/core/run.js');
  const { popups } = await import('../src/core/world.js');
  w.__trailerInmortal = true;
  try {
    cfg.start = ARRANQUE; w.__rapido('destreza_ambas');
    assert.notEqual(despegarJugable(), -1, 'DESTREZA: nunca llego a volar');
  } finally { w.__trailerInmortal = false; }
  assert.equal(JSON.parse(w.__aros()).on, true, 'DESTREZA sin aros');
  // lo que deja una racha que se rompio: el cartel afuera y sus pedazos cayendo, y un popup en el aire
  const R = hud.rachaUI();
  R.pos = 1; R.n = 4; R.raja = 0.2; R.pedazos.push({ poli: [[0, 0], [1, 0], [1, 1]], c: {}, x0: 0, y0: 0, ox: 0, oy: 0, x: 0, y: 0, vx: 0, vy: 0, rot: 0, vr: 0, t: 0 });
  popups.push({ x: 300, y: 100, txt: 'VIEJO', c: '#fff', life: 9, vy: 0 });
  // a POR LA PATRIA como el jugador: JUEGO RAPIDO, POR LA PATRIA, el selector y ENTER
  w.__pantalla('quickmenu'); w.__rapido('survival');
  assert.notEqual(hasta(() => estado() === 'takeoff', 600, () => pulsar('Enter')), -1, 'POR LA PATRIA: nunca llego a la cabecera');
  assert.equal(JSON.parse(w.__aros()).on, false, 'POR LA PATRIA arranco con los aros de DESTREZA');
  assert.equal(!!run.puntosVientos, false, 'POR LA PATRIA arranco con los puntos de VIENTOS');
  assert.equal(R.pos, 0, 'el cartel de la racha paso a POR LA PATRIA');
  assert.equal(R.raja, -1, 'la racha rota paso a POR LA PATRIA');
  assert.equal(R.pedazos.length, 0, 'los pedazos de la racha pasaron a POR LA PATRIA');
  assert.ok(!popups.some(p => p.txt === 'VIEJO'), 'un popup de DESTREZA paso a POR LA PATRIA');
});

test('la vida de las cosas: oculta hasta el golpe, 2 s y se funde', async () => {
  const { alfaVida, VIDA_VE, VIDA_FUNDE } = await import('../src/core/vidaBarra.js');
  assert.equal(alfaVida(undefined, 10), 0, 'sin golpe se ve la barra');
  assert.equal(alfaVida(10, 10), 1, 'recien golpeado no se ve entera');
  assert.equal(alfaVida(10, 10 + VIDA_VE - 0.01), 1, 'se apaga antes de los 2 s');
  const m = alfaVida(10, 10 + VIDA_VE + VIDA_FUNDE / 2);
  assert.ok(m > 0 && m < 1, 'no se funde: ' + m);
  assert.equal(alfaVida(10, 10 + VIDA_VE + VIDA_FUNDE + 0.01), 0, 'sigue despues de fundirse');
  assert.equal(alfaVida(10, 5), 0, 'un golpe de otro run (reloj en cero) la muestra');
});

test('lo del agua no queda en tierra: olas y fauna de mar miran el suelo DONDE ESTAN (mar → tierra adelante)', async () => {
  const { setGeografia, esTierraEn } = await import('../src/core/geografia.js');
  const { obstacles } = await import('../src/core/world.js');
  const { run } = await import('../src/core/run.js');
  const { SPAWN_Z } = await import('../src/data/tuning.js');
  volar('survival');
  w.__trailerInmortal = true;   // (en la tormenta las olas lo bajarian, y muerto no corre ni la fauna)
  w.__czalto(30);               // (y alto: sobre la tierra, a ras, el choque con el suelo corta el cuadro antes de la fauna)
  w.__seaclima('storm'); cfg.mar = 'variado';
  // el avion sobre el mar; la tierra empieza 110 m adelante (la orilla se come unos metros) y sigue hasta mas alla de todo lo que se ve
  const arma = () => { const obj = run.dist + 200000; setGeografia([{ hasta: (run.dist + 110) / obj, suelo: 'mar' }, { hasta: 1, suelo: 'tierra' }], obj, obj); };
  arma();
  assert.ok(!esTierraEn(0, run.dist + 20) && esTierraEn(0, run.dist + 400), 'la geografia de la prueba no quedo armada');
  // una ola ya viva DETRAS de la orilla (sobre tierra) se va; una en el agua sigue
  obstacles.length = 0;
  w.__ola('marejada'); const enTierra = obstacles[obstacles.length - 1]; enTierra.z = 300;
  w.__ola('marejada'); const enAgua = obstacles[obstacles.length - 1]; enAgua.z = 60;
  cuadros(2);
  assert.ok(!obstacles.includes(enTierra), 'la ola sobre tierra sigue viva');
  assert.ok(obstacles.includes(enAgua), 'la ola del agua se fue sin tocar tierra');
  // y en el vuelo, nunca una ola sobre tierra (las de lejos nacen mas alla de SPAWN_Z: alla ya es tierra)
  let mal = null;
  for (let i = 0; i < 1500 && !mal; i++) {
    if (i % 120 === 0) arma();   // (la tierra siempre 110 m adelante: el avion no la alcanza)
    cuadros(1);
    const o = obstacles.find(q => q.type === 'ola' && q.z > 2 && esTierraEn(q.x || 0, run.dist + q.z));
    if (o) mal = `${o.kind} a z ${Math.round(o.z)}`;
  }
  assert.equal(mal, null, 'una ola sobre tierra: ' + mal);
  // la fauna de mar: un grupo de delfines puesto sobre tierra se va; en el agua se queda
  const mar = () => JSON.parse(w.__fauna()).b.filter(b => b[1] !== 'tierra' && b[1] !== 'vuela').length;
  arma();
  assert.ok(esTierraEn(0, run.dist + SPAWN_Z * 0.6 - 2), 'la prueba supone delfines detras de la orilla');
  w.__fauna('delfines'); cuadros(2);   // (los pone a SPAWN_Z*0,6: sobre la tierra)
  assert.equal(mar(), 0, 'quedaron delfines sobre tierra');
  // (mar explicito: sin geografia manda cfg.terrain, que el survival rota al azar — a veces es tierra)
  { const obj = run.dist + 200000; setGeografia([{ hasta: 1, suelo: 'mar' }], obj, obj); }
  w.__fauna('delfines'); cuadros(2);
  assert.ok(mar() > 0, 'sin tierra los delfines no aparecieron (la prueba no prueba nada)');
  assert.equal(estado(), 'play', 'el avion no siguio volando: la prueba no corrio entera');
  w.__trailerInmortal = false; w.__czalto(null); cfg.mar = undefined; setGeografia(null, 0, 0);
});

test('los mensajes van a los carteles de arriba, no flotan en el mundo (volando); la arena y las islas siguen con los suyos', async () => {
  const { popup } = await import('../src/core/fx.js');
  const { popups } = await import('../src/core/world.js');
  const { carteles } = await import('../src/core/cartel.js');
  volar('survival');
  assert.equal(estado(), 'play', 'no quedo volando');
  popups.length = 0; carteles.vivos.length = 0;
  popup(300, 120, 'TE PEGO UNA OLA', '#f00');                  // (en el mundo, sobre el avion)
  popup(400, 50, 'ESQUIVO');                                    // (fijo arriba al medio)
  assert.equal(popups.length, 0, 'un mensaje quedo flotando en el mundo: ' + popups.map(p => p.txt).join(', '));
  const txts = carteles.vivos.map(c => c.txt);
  assert.ok(txts.includes('TE PEGO UNA OLA') && txts.includes('ESQUIVO'), 'los mensajes no llegaron a los carteles: ' + txts.join(', '));
  assert.equal(carteles.vivos.find(c => c.txt === 'TE PEGO UNA OLA').col, '#f00', 'el cartel perdio el color del mensaje');
  popup(300, 120, 'LA BAHIA', '#fff', true, true);             // (LAS ISLAS / la cinematica: se queda donde esta)
  assert.equal(popups.length, 1, 'el rotulo `enMundo` no quedo en su lugar');
  popups.length = 0; carteles.vivos.length = 0;
});

// (7/12, el autor: "mantengamos la altura del avion; usemos la mecanica de GAS con el mismo boton para regular la velocidad,
// de 0 a 100 %, y el afterburner solo se activa si esta en 100"; "a 0 pierde sustentacion y baja")
test('MODO REGULADOR: la palanca se queda donde la dejas, manda la velocidad, la altura se sostiene, en 0 frena y entra en perdida, la poscombustion es de la zona 4', async () => {
  const { run } = await import('../src/core/run.js');
  const { plane } = await import('../src/core/state.js');
  const { REGULADOR } = await import('../src/data/tuning.js');
  const vert0 = cfg.vert;
  try {
    // (7/12: con el REGULADOR el despegue es la carrera a mano — quieto con la palanca en 0 —; se arranca en el modo de
    // siempre y se pasa al REGULADOR ya en el aire)
    const volarReg = () => { cfg.vert = vert0; volar('survival'); cfg.vert = 'reg'; };
    // EL DESPEGUE DEL REGULADOR: con la palanca en 0 el avion no avanza
    cfg.vert = 'reg'; w.__ciclo('sky', 'survival'); hasta(() => estado() === 'takeoff'); cuadros(240);
    assert.equal(estado(), 'takeoff', 'REGULADOR: sin gas despego solo');
    assert.ok(run.spd < 0.5, `REGULADOR: con la palanca en 0 avanza en la pista (${run.spd.toFixed(1)})`);
    volarReg();
    w.__alt(30);
    run.throttle = 1; cuadros(30);
    // (12/12) LA PALANCA ES CONTINUA: un toque corto de [F] (24/12; antes SHIFT + ↓) la baja un poco (no salta a la zona de abajo); mantenida baja
    tecla('keydown', 'KeyF'); cuadros(3); tecla('keyup', 'KeyF'); cuadros(10);
    assert.ok(run.throttle > 0.85 && run.throttle < 0.99, `un toque de F no la bajo un poco (${run.throttle.toFixed(2)})`);
    run.throttle = 0.5; cuadros(30);
    const mitad = run.throttle;
    assert.ok(Math.abs(mitad - 0.5) < 1e-6, `la palanca en 50 no se quedo en 50 (${mitad.toFixed(2)})`);
    cuadros(120);
    assert.ok(Math.abs(run.throttle - mitad) < 1e-6, `la palanca no se quedo (${mitad.toFixed(2)} → ${run.throttle.toFixed(2)})`);
    // la altura se sostiene sin tocar nada
    const y0 = plane.y; cuadros(300);
    assert.ok(Math.abs(plane.y - y0) < 3, `con gas a medias se fue de altura (${y0.toFixed(1)} → ${plane.y.toFixed(1)})`);
    // la velocidad sigue a la palanca: a fondo mas rapido que a medias
    const vMedia = run.spd;
    tecla('keydown', 'ArrowUp'); cuadros(60); tecla('keyup', 'ArrowUp'); assert.ok(Math.abs(run.throttle - mitad) < 1e-6, '↑ (mirar) movio la palanca');
    tecla('keydown', 'KeyR'); cuadros(90); tecla('keyup', 'KeyR');
    assert.ok(run.throttle >= 0.999, `R no la llevo a 100 (${run.throttle.toFixed(2)})`);
    // LA RUEDITA (22/12): lo que junta core/input.js en `gasRueda` corre la palanca una vez, y se gasta
    { const { inp } = await import('../src/core/input.js'); inp.gasRueda = -0.05; cuadros(20);
      assert.ok(Math.abs(run.throttle - 0.95) < 1e-6 && inp.gasRueda === 0, `la ruedita no la bajo 5 (${run.throttle.toFixed(3)})`); }
    run.throttle = 1; cuadros(240);
    const vFondo = run.spd;
    assert.ok(vFondo > vMedia * 1.1, `a fondo no va mas rapido (${vMedia.toFixed(0)} → ${vFondo.toFixed(0)})`);
    // (12/12, GAS_ZONAS) EL TURBO EN LAS DOS ULTIMAS ZONAS: en 50 no prende; en 60 si; en 100 prende y acelera, y no recarga
    // (13/12: todo el tramo del turbo con el cielo limpio — a un avion caido no le prende: el relevo deja la palanca en 0.85)
    const limpio = n => { for (let i = 0; i < n; i++) { missiles.length = 0; obstacles.length = 0; w.__czfin(); run.fuel = Math.max(run.fuel, 50); w.__alt(40); cuadros(1); } };
    run.throttle = 0.5; run.abCarga = 1; run.abVacio = false; limpio(240);
    tecla('keydown', 'ShiftLeft'); limpio(30);
    assert.ok(!run.boost, 'con la palanca en 50 la poscombustion prendio');
    tecla('keyup', 'ShiftLeft'); w.__alt(40); run.throttle = 0.6; run.abCarga = 1; run.abVacio = false; limpio(30);
    tecla('keydown', 'ShiftLeft'); limpio(30);
    assert.ok(run.boost, `con la palanca en 60 (zona 3) la poscombustion no prendio (${estado()} ${JSON.parse(w.__seawolf()).causa || ''}, gas ${run.throttle.toFixed(2)})`);
    // (la zona 4 recalienta a los 6 s: se arranca frio y se mide dentro de esos 6 s)
    // (13/12: a veces un misil o un obstaculo lo bajaba en la espera — estado relevo — y el turbo no prendia: el cielo despejado)
    // (13/12 bis: tambien los Harrier de la cola y la nafta — en la suite entera seguia cayendo de a ratos, gas 0.85 = el relevo)
    tecla('keyup', 'ShiftLeft'); w.__alt(40); run.throttle = 1; run.regCalor = 0; run.abCarga = 1; run.abVacio = false; limpio(150);
    const vSin = run.spd;
    tecla('keydown', 'ShiftLeft'); limpio(90);
    assert.ok(run.boost, `con la palanca en 100 la poscombustion no prendio (${estado()} ${JSON.parse(w.__seawolf()).causa || ''}, gas ${run.throttle.toFixed(2)}, carga ${run.abCarga.toFixed(2)}, vacio ${run.abVacio}, corte ${run.regCorte}, mv ${run.mv && run.mv.id})`);
    assert.ok(run.spd > vSin * 1.15, `la poscombustion no acelero (${vSin.toFixed(0)} → ${run.spd.toFixed(0)})`);
    tecla('keyup', 'ShiftLeft'); const cg = run.abCarga; cuadros(30);
    assert.ok(Math.abs(run.abCarga - cg) < 1e-6, `en la zona 4 el turbo recargo (${cg.toFixed(2)} → ${run.abCarga.toFixed(2)})`);
    tecla('keyup', 'ShiftLeft'); cuadros(10);
    // (alto, y sin mirar la palanca al final: si toca el agua, el relevo entra con la palanca arriba)
    run.throttle = 0; w.__alt(80); cuadros(10);
    const yA = plane.y, vA = run.spd; cuadros(240);
    assert.ok(run.spd < vA * 0.75, `en 0 no freno (${vA.toFixed(0)} → ${run.spd.toFixed(0)})`);
    assert.ok(plane.y < yA - 3, `en 0 no entro en perdida (${yA.toFixed(1)} → ${plane.y.toFixed(1)})`);
    // el recalentamiento: a fondo demasiado tiempo, el motor se corta y no sube hasta enfriarse (7/12)
    volarReg();   // (la perdida de arriba puede haber terminado en el agua)
    run.regCorte = false; run.regCalor = 0.98; run.throttle = 1; w.__alt(80); cuadros(60);
    assert.ok(run.regCorte && run.throttle === 0, `a fondo no se recalento (calor ${run.regCalor.toFixed(2)}, gas ${run.throttle})`);
    tecla('keydown', 'KeyR'); cuadros(30); tecla('keyup', 'KeyR');
    assert.equal(run.throttle, 0, 'recalentado, la palanca subio');
  } finally { cfg.vert = vert0; for (const k of ['ArrowUp', 'KeyR', 'KeyF', 'ShiftLeft']) tecla('keyup', k); }
});

// EL INGLES NO SE CAE (17/12, el autor via DEMO: "que todos los textos del juego sigan bien traducidos ES/EN"). Lo que se
// escribe en castellano y no trae su ingles se ve en castellano en la version en ingles, sin aviso: esto lo frena.
test('ES/EN: toda clave de strings.js tiene ingles, el guion tambien, y render/ no escribe texto suelto', async () => {
  const { STRINGS } = await import('../src/data/strings.js');
  const { SCENES, SECUENCIAS } = await import('../src/data/story.js');
  const { EN } = await import('../src/data/en/index.js');
  // EL GUION VIEJO de respaldo (PANTALLAS {title, paras}): ya no se muestra — game.js initStory toma primero
  // data/story.js SECUENCIAS, que trae su `en` linea por linea. storyC2Intro es de la campaña 2, apagada.
  const LEGADO = new Set(['storyC2Intro', ...Array.from({ length: 12 }, (_, i) => ['storyM' + (i + 1), 'epiM' + (i + 1)]).flat()]);
  const falta = Object.keys(STRINGS.es).filter(k => !(k in STRINGS.en) && !LEGADO.has(k));
  assert.deepEqual(falta, [], 'claves sin ingles en data/strings.js: ' + falta.join(', '));
  const legadoVivo = [...LEGADO].filter(k => k !== 'storyC2Intro' && !SECUENCIAS[k]);
  assert.deepEqual(legadoVivo, [], 'estas secuencias ya no estan en story.js y caerian al guion viejo sin ingles: ' + legadoVivo.join(', '));
  // el guion: cada linea con su `en`, cada titulo en data/en/
  const sinEn = [], sinTit = [];
  for (const [id, sc] of Object.entries(SCENES)) {
    if (sc.titulo && sc.titulo !== id && EN[sc.titulo] == null && EN[String(sc.titulo).trim()] == null) sinTit.push(id + ': ' + sc.titulo);
    for (const ln of sc.lineas || []) if (ln.es && !ln.en) sinEn.push(id + ' ' + (ln.id || ''));
  }
  assert.deepEqual(sinEn, [], 'lineas del guion sin `en` (data/story.js): ' + sinEn.join(', '));
  assert.deepEqual(sinTit, [], 'titulos del guion sin ingles en data/en/historia.js: ' + sinTit.join(' | '));
  // TEXTO SUELTO: fillText/strokeText/cartel/popup con un literal que no pasa por T()/tx(). Los permitidos son nombres
  // propios o iguales en los dos idiomas (y la camara libre, que es de desarrollo).
  const fs = await import('node:fs'), path = await import('node:path');
  const PERMITIDOS = /^(SEA HARRIER|ALT |OK|CAM LIBRE|ESCUADRÓN FÉNIX|ZOOM |CAM )/;
  const dirs = ['src/render', 'src/systems', 'src/systems/islas', 'src/core'];
  const archivos = dirs.flatMap(d => fs.readdirSync(d).filter(f => f.endsWith('.js')).map(f => path.join(d, f))).concat(['src/game.js']);
  const sueltos = [];
  for (const f of archivos) {
    fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => {
      const sinCom = l.replace(/\/\/.*$/, '');
      for (const m of sinCom.matchAll(/\b(?:fillText|strokeText|cartel|popup)\(\s*(['"`])([^'"`]*[A-Za-zÁÉÍÓÚÑáéíóúñ]{3}[^'"`]*)\1/g))
        if (!PERMITIDOS.test(m[2])) sueltos.push(`${f}:${i + 1} ${m[2]}`);
    });
  }
  assert.deepEqual(sueltos, [], 'texto visible sin traducir (pasalo por T() con su clave en es y en): ' + sueltos.join(' | '));
  // LOS LUGARES DE LAS ISLAS QUEDAN EN CASTELLANO TAMBIEN EN INGLES (18/12, el autor via DEMO): PUERTO ARGENTINO, BAHÍA SAN
  // CARLOS… es una decision, no un olvido. Que nadie les ponga ingles (ni en data/en/ ni con un { es, en }).
  const lugares = [...fs.readFileSync('src/systems/islas/islas.js', 'utf8').matchAll(/\{ n: '([^']+)', lon:/g)].map(m => m[1]);
  assert.ok(lugares.length > 10, 'no encontre la lista de lugares de LAS ISLAS (src/systems/islas/islas.js)');
  const traducidos = lugares.filter(n => EN[n] != null && EN[n] !== n);
  assert.deepEqual(traducidos, [], 'los lugares de LAS ISLAS van en castellano tambien en ingles: ' + traducidos.join(', '));
});

// LA FILA DEL TABLERO ES UNA SOLA (18/12, el autor via DEMO: "RESPETÁ LA UI EN AMBOS MODOS" — en POR LA PATRIA, sin la carta de
// chafitas, la caja de abajo del SECUNDARIA desaparecia y en LAS ISLAS estaba): los mismos relojes, en el mismo lugar y del
// mismo tamaño, en todos los modos y con o sin armas / chafitas. (LAS ISLAS no carga en Node: la vigila la captura.)
test('la fila del tablero: las mismas cajas en PATRIA y CICLO, con y sin armas ni chafitas', () => {
  const fila = () => hud.placasHud().filter(c => c.y >= 140 && c.h <= 26)
    .map(c => [c.x, c.y, c.w, c.h].map(v => +v.toFixed(1)).join(',')).sort().join(' | ');
  let ref = null;
  for (const [modo] of MODOS_NODE) {   // (18/12: lo jugable que corre en Node — data/cuarentena.js)
    volar(modo); cuadros(60);
    const normal = fila();
    hud.hudForzar.run = { chapitas: 0, chapitasMax: 0, msl: 0, sinBombas: true }; cuadros(3);
    const sinNada = fila(); hud.hudForzar.run = null;
    ref = ref || normal;
    assert.equal(normal, ref, `${modo}: la fila del tablero no es la de POR LA PATRIA`);
    // (21/12) UNA SOLA IMAGEN (OPCIONES > VIDEO) pinta encima: apagada y prendida, las mismas cajas en el mismo lugar
    const unaAntes = LOOK_UNA.una;
    try { for (const una of [false, true]) { LOOK_UNA.una = una; cuadros(3); assert.equal(fila(), ref, `${modo}: con UNA SOLA IMAGEN ${una ? 'prendida' : 'apagada'} la fila cambia`); } }
    finally { LOOK_UNA.una = unaAntes; }
    assert.equal(sinNada, ref, `${modo}: sin armas ni chafitas la fila cambia de forma (el SECUNDARIA y su caja de chafitas van siempre)`);
  }
  // (21/12, el autor: "EXCELENTE lo del arma secundaria"): el SECUNDARIA es UN selector con luces de 22 x 26 —tanques, bomba y chafitas en
  // sus renglones— en vez de dos cajas; tiene que estar siempre, el mismo
  assert.ok(ref.includes('294,150,22,26'), 'falta el selector del SECUNDARIA: ' + ref);
});

// EL HERCULES SIN CAÑON (18/12, el autor: "se le saca el cañón"): no lo trae, no lo gana y no se le rompe
test('el Hercules no lleva cañon: ni de fabrica, ni por carta, ni en las fallas', async () => {
  const { ofertaSuelta, CARTAS } = await import('../src/data/banco_suelto.js');
  const { capacidadesDe } = await import('../src/data/perfiles.js');
  const { tirarFallas, esquirla } = await import('../src/data/fallas.js');
  const h = PLANES.find(p => p.key === 'herc');
  assert.ok(h.sinCanon && h.nuncaCanon && !h.canon && !h.sinArmas, 'sin cañon, con bombas');
  const deCanon = new Set(CARTAS.filter(c => c.id === 'canon' || c.necesita === 'canon').map(c => c.id));
  assert.ok(deCanon.size >= 6);
  for (const tiene of [[], ['canon'], ['canon', 'metralla2', 'potencia2']]) for (let k = 0; k < 300; k++) {
    const { cartas } = ofertaSuelta(tiene, { avion: h, puede: {} });
    assert.equal(cartas.length, 3, 'le quedan cartas que ofrecer');
    for (const c of cartas) assert.ok(!deCanon.has(c.id), c.id + ' ofrecida al Hercules');
  }
  assert.equal(capacidadesDe(h).find(c => c.icono === 'canon').r, 'Sin cañón');
  for (let k = 0; k < 400; k++) {
    assert.ok(!tirarFallas({}, Math.random, 5, ['canon']).canon);
    assert.ok(!esquirla({}, Math.random, ['canon']).fallas.canon);
  }
  assert.ok(Array.from({ length: 400 }, () => tirarFallas({}, Math.random, 5)).some(f => f.canon), 'los demas, como siempre');
});

// CICLO: EL QUE ESPERA CON FALLAS LO DICE AL PASAR DE BLANCO (19/12, el autor via DEMO: "Sí, que salga"): CON FALLAS sale de la
// fila de cada avion que espera fallado —el dado de verdad, en cada blanco nuevo—, solo en esas, sin EN REPARACION detras, y se va
test('CICLO: al pasar de blanco, CON FALLAS en los que esperan fallados y en nadie mas', async () => {
  const { run } = await import('../src/core/run.js');
  const { alMando } = await import('../src/core/squad.js');
  const { estadoAvion } = await import('../src/data/fallas.js');
  const { FALLA_ALERTA, duraFallaAlerta } = await import('../src/data/tuning.js');
  const tags = () => hud.cajasHud().filter(c => c.id === 'tag').length;
  const nuevoBlanco = () => {
    // (23/12) lo que sale del dado queda escondido hasta su momento (data/fallas_momento.js): los que esperan fallados ya lo estaban
    run.fallasFlota = [0, 1, 2, 3, 4].map(i => (i && Math.random() < 0.3 ? { canon: 1 } : {})); run.enBase = []; run.tagsAvion = []; run.derribadoTag = null;
    run.squad = 5; run.lives = 5; run.orden = [0, 1, 2, 3, 4];
    w.__cartaExo();   // (cumple el objetivo: en CICLO, otro blanco — siguienteBlanco tira el dado — y sus cartas)
    // LAS CARTAS PRIMERO: con el banco abierto no sale ninguna (run.t corre igual: se consumian atras de las cartas)
    assert.notEqual(hasta(() => { w.__alt(40); return estado() === 'banco'; }, 900), -1, 'no se abrieron las cartas');
    cuadros(30); assert.ok(!(run.fallasAlerta || []).length, 'CON FALLAS salio atras de las cartas');
    assert.notEqual(hasta(() => { w.__alt(40); return estado() === 'play'; }, 900, () => pulsar('Enter')), -1, 'no se cerraron las cartas');
    run.squad = 5; run.lives = 5; run.enBase = []; run.orden = [0, 1, 2, 3, 4]; cuadros(2);
    return run.orden.filter(n => n !== alMando(run) && estadoAvion(run.fallasFlota[n]) !== 'bien');
  };
  volar('cycle'); w.__alt(40);
  let con = 0, sin = 0;
  for (let k = 0; k < 40 && !(con >= 2 && sin >= 2); k++) {
    const esperan = nuevoBlanco();
    assert.deepEqual((run.fallasAlerta || []).map(a => a.n), esperan, 'las lenguetas no son las de los que esperan con fallas');
    assert.ok((run.fallasAlerta || []).every(a => a.solo && a.son), 'sin EN REPARACION detras y sin sonido');
    esperan.length ? con++ : sin++;
  }
  assert.ok(con >= 2 && sin >= 2, `el dado no dio los dos casos (${con} con, ${sin} sin)`);
  // …Y EN LA PANTALLA: dos que esperan con fallas, dos lenguetas; al rato, ninguna
  let esperan; for (let k = 0; k < 60; k++) if ((esperan = nuevoBlanco()).length === 2) break;
  assert.equal(esperan.length, 2, 'el dado no dio dos fallados esperando');
  const a = run.fallasAlerta.slice(), fin = Math.max(...a.map(q => q.t + duraFallaAlerta(q)));
  let maximo = 0;
  const vuela = () => { w.__alt(40); run.tagsAvion = []; if (run.t < fin) maximo = Math.max(maximo, tags()); };
  assert.notEqual(hasta(() => { vuela(); return run.t >= fin + 0.3 && estado() === 'play'; }, 1800), -1, 'nunca paso el tiempo de la lengueta');
  assert.equal(maximo, 2, 'una lengueta por avion fallado que espera');
  cuadros(5); assert.equal(tags(), 0, 'la lengueta no se guardo'); assert.ok(!run.fallasAlerta);
  assert.ok(fin - Math.max(...a.map(q => q.t)) < FALLA_ALERTA.TAG1 + 1, 'dura lo de CON FALLAS y no sigue con EN REPARACION');
  // SI SE VA AL TALLER (SHIFT+R) la lengueta se guarda: en su fila habla VUELVE A LA BASE
  run.fallasAlerta = [{ n: 3, t: run.t, son: true, solo: true }]; run.fallasFlota = [{}, {}, {}, { canon: 2 }, {}]; run.enBase = [];
  run.squad = 5; run.lives = 5; run.orden = [0, 1, 2, 3, 4]; cuadros(3); assert.ok(run.fallasAlerta, 'mientras espera, sigue');
  run.orden = [0, 1, 2, 4]; run.lives = 4; run.enBase = [{ n: 3, t: 45 }]; cuadros(3);
  assert.ok(!(run.fallasAlerta || []).length, 'en el taller ya no es CON FALLAS sola');
});

test('HOJAS PEGADAS: cada una fija por su id, sin cinta en los lugares vedados y nunca igual a la vecina (21/12)', async () => {
  const { rasgosHoja } = await import('../src/render/papel.js'), { PLANES } = await import('../src/data/planes.js');
  const formas = new Set();
  for (const p of PLANES) for (const f of ['faa', 'armada', 'fenix']) {
    const sin = ['bl', 'br', 'b', 'l'], franja = rasgosHoja('fuerza|' + f, { sin: ['r'] });
    const op = { sin, evita: ['fuerza|' + f, ['r']], dobla: false }, a = rasgosHoja('avion|' + p.key, op);
    assert.deepEqual(a, rasgosHoja('avion|' + p.key, op), `${p.key}: la hoja cambia de un cuadro a otro`);
    assert.ok(a.lugares.length && !a.lugares.some(q => sin.includes(q)), `${p.key}: cinta en un lugar vedado (${a.lugares})`);
    assert.notEqual(a.lugares.join(), franja.lugares.join(), `${p.key}: las cintas, iguales a las de la franja de al lado`);
    assert.ok(!a.punta || !['bl', 'br'].includes(a.punta.q), `${p.key}: la punta de abajo pisa los iconos`);
    formas.add(JSON.stringify([a.cintas, a.punta, a.canto, a.giro]));
  }
  assert.ok(formas.size >= PLANES.length, 'dos aviones con la misma hoja');
});

// LAS ESTAMPITAS SE GANAN VOLANDO (21/12/2026, data/album_lista.js, systems/album_hechos.js): cada hecho, sobre el juego de verdad
test('album: lo que pasa en el vuelo destapa su estampita; elegir una carta, no', async () => {
  const { run } = await import('../src/core/run.js');
  const { missiles } = await import('../src/core/world.js');
  const blancoSys = await import('../src/systems/blanco.js');
  const naftaSys = await import('../src/systems/nafta.js');
  volar('cycle');
  const tiene = id => (JSON.parse(localStorage.getItem('rasante_album')) || []).includes(id);
  const alto = (y, n = 4) => { for (let i = 0; i < n; i++) { w.__alt(y); run.integ = 100; cuadros(1); } };
  // (con la suite entera, otra prueba pudo ganarla antes: el album es uno solo)
  const gana = (id, f, n) => { if (tiene(id)) return; f(); alto(12, n); assert.ok(tiene(id), 'no se gano ' + id); };
  const itbAntes = tiene('est:itb'); w.__albumDar('itb'); w.__albumDar('escudo1');
  assert.ok(tiene('itb') && tiene('escudo1') && tiene('est:itb') === itbAntes, 'la carta se anota para los logros, sin dar la estampita');
  alto(12);
  gana('est:metralla', () => { run.heat = 1; run.overheat = true; run.trabado = false; });
  gana('est:colt', () => { run.heat = 1; run.overheat = true; run.trabado = true; });
  run.heat = 0; run.overheat = run.trabado = false;
  run.chapitasMax = 2; run.chapitas = 2; alto(12); run.chapitas = 1; alto(12);
  gana('est:chafitas', () => { run.chapitas = 0; });
  // (el CICLO arranca con el radar apagado: se sube hasta que la alarma casi se llena, y se baja al ras)
  // (y se repite si en el medio paso algo que no es esto: un relevo, el blanco siguiente)
  for (let q = 0; q < 4 && !tiene('est:guerraElec'); q++) {
    for (let i = 0; i < 2400 && run.detection < 0.7; i++) alto(60, 1);
    alto(12, 120);
  }
  assert.ok(tiene('est:guerraElec'), 'te vieron y los perdiste: no se gano est:guerraElec');
  const { inp } = await import('../src/core/input.js');
  run.tanque = { ...run.tanque, tanques: [100, 100], pilones: ['ala', 'ala'] };   // (como los cuelga la carta TANQUES DE ALA o la salida del 12 de mayo)
  assert.ok(naftaSys.quedaParaSoltar());
  gana('est:tanques', () => { inp.apunta = true; alto(12, 2); tecla('keydown', 'KeyB'); alto(12, 3); tecla('keyup', 'KeyB'); inp.apunta = false; });   // (sin la mira levantada no se suelta nada)
  const bl = blancoSys.estado(), antes = { hundido: bl.hundido, bomba: bl.bomba, itb: bl.golpeItb };
  gana('est:brp', () => { bl.hundido = false; alto(12, 2); bl.bomba = 'brp'; bl.golpeItb = false; bl.hundido = true; }, 1);
  Object.assign(bl, { hundido: antes.hundido, bomba: antes.bomba, golpeItb: antes.itb });
  missiles.length = 0;
});

// (22/12, el autor: "es un feature en construccion y no quiero qe haya indicio en ningubn lado y qe sea una tecla rara del teclado
// nomas"): la cabina de LAS ISLAS entra solo con [F9]; ningun control ni texto la nombra, y en las misiones no existe
test('la cabina en construccion: ninguna pantalla la nombra y la tecla de camara no la abre', async () => {
  const { STRINGS } = await import('../src/data/strings.js');
  const { CTRL_CATEGORIAS } = await import('../src/data/controles.js');
  const { siguiente, CABINA } = await import('../src/systems/islas/camara.js');
  const fs = await import('node:fs');
  for (const l of ['es', 'en']) {
    for (const [k, v] of Object.entries(STRINGS[l])) {
      if (typeof v !== 'string' || /^arena_v/.test(k)) continue;   // (arena_v*: el ARENA viejo, solo en MODO DEV)
      if (k === 'optVistaIslas_cabina') { assert.ok(!/\bF9\b/i.test(v)); continue; }   // (24/12, el autor: "en opciones directamente, medio escondido": la unica que la nombra, y sin la tecla)
      assert.ok(!/primera persona|first.person|\bF9\b/i.test(v), `${l}.${k} la nombra: ${v.slice(0, 80)}`);
      if (/^(ctrl|cam[A-Z]|opt|pageFooter)/.test(k)) assert.ok(!/cabina|cockpit/i.test(v), `${l}.${k} la nombra: ${v.slice(0, 80)}`);
    }
  }
  assert.ok(!CTRL_CATEGORIAS.some(c => (c.filas || []).includes('Cam')), 'CONTROLES ofrece cambiar de camara y hay una sola');
  for (let i = 0; i < 4; i++) assert.notEqual(siguiente(), CABINA, 'la tecla de camara abre la cabina');
  assert.ok(/e\.code === 'F9'/.test(fs.readFileSync('src/core/input.js', 'utf8')), 'se perdio la tecla oculta');
});

// EL LIMITE DE FPS (22/12, OPCIONES -> VIDEO): saltea cuadros enteros y el juego va a la misma velocidad; el mando no pierde toques
test('LIMITE DE FPS: la misma distancia en el mismo tiempo, y el mando no pierde un toque en un cuadro salteado', async () => {
  const { limiteFps } = await import('../src/core/limite_fps.js');
  const { run } = await import('../src/core/run.js');
  volar('survival');
  const vuela = (hz, modo) => {
    limiteFps.fijar(modo); cuadros(100, 1 / hz);   // (mide el monitor)
    run.fuel = 100; const j0 = limiteFps.jugados(), t0 = run.t; calma();
    let d = 0, prev = run.dist;
    for (let i = 0; i < hz * 2; i++) { run.spd = 40; cuadros(1, 1 / hz); d += Math.max(0, run.dist - prev); prev = run.dist; if (i % 30 === 0) calma(); }
    return { fps: (limiteFps.jugados() - j0) / 2, t: run.t - t0, d };
  };
  w.__trailerInmortal = true;
  const filas = [];
  try {
    for (const [hz, modos] of [[60, ['no', 'mitad']], [120, ['60']], [144, ['no', '60', 'mitad']], [165, ['60', 'mitad']], [240, ['60']]]) for (const modo of modos) filas.push({ hz, modo, ...vuela(hz, modo) });
    if (process.env.VER) console.log(filas.map(f => `${f.hz} ${f.modo}: ${f.fps} fps, reloj ${f.t.toFixed(3)} s, ${f.d.toFixed(1)} m`).join('\n'));
    for (const f of filas) assert.ok(Math.abs(f.t - 2) < 0.03, `${f.hz} Hz ${f.modo}: en 2 s el juego corrio ${f.t.toFixed(2)} s`);
    // EL MANDO: START apretado UN solo refresco, caiga donde caiga
    const nav = globalThis.navigator, antes = nav.getGamepads;
    const boton = { on: false }, gp = { index: 0, connected: true, id: 'prueba', mapping: 'standard', axes: [0, 0, 0, 0],
      get buttons() { return Array.from({ length: 17 }, (_, i) => ({ pressed: i === 9 && boton.on, value: 0 })); } };
    nav.getGamepads = () => [gp];
    try {
      limiteFps.fijar('mitad'); cuadros(200, 1 / 144);
      let pausa = JSON.parse(w.__pausedbg()).paused;
      for (let k = 0; k < 6; k++) {
        cuadros(10 + k, 1 / 144); boton.on = true; cuadros(1, 1 / 144); boton.on = false; cuadros(8, 1 / 144);
        const p = JSON.parse(w.__pausedbg()).paused; assert.notEqual(p, pausa, `se perdio el toque ${k + 1}`); pausa = p;
      }
    } finally { nav.getGamepads = antes; }
  } finally { limiteFps.fijar('no'); w.__trailerInmortal = false; cuadros(120); }
});

// VOLAR CON EL STICK NO HACE PIRUETAS (23/12): el mando de verdad, contra el juego entero (core/toque_stick.js y core/input.js)
test('mando: corregir el rumbo con cualquiera de los dos sticks no hace toneles; el doble golpe si, y el vuelo sigue desde la zona muerta', async () => {
  const { inp } = await import('../src/core/input.js'), { run } = await import('../src/core/run.js');
  const nav = globalThis.navigator, antes = nav.getGamepads, axes = [0, 0, 0, 0];
  const gp = { index: 0, connected: true, id: 'prueba', mapping: 'standard', axes, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  w.__trailerInmortal = true;
  try {
    volar('survival'); nav.getGamepads = () => [gp];
    const vuela = (seg, f) => { let n = 0, ant = run.mv; for (let i = 0; i < seg * 60; i++) { f(i / 60); run.fuel = 100; cuadros(1); if (run.mv && run.mv !== ant) n++; ant = run.mv; } axes.fill(0); cuadros(90); return n; };
    const golpe = (t, t0) => Math.max(0, Math.min(1, (t - t0) / 0.04, (t0 + 0.15 - t) / 0.04));
    for (const e of [0, 2]) {
      assert.equal(vuela(3, t => { axes[e] = 0.35 + 0.25 * Math.sin(t * 31.4); }), 0, `eje ${e}: corregir hizo una pirueta`);
      assert.equal(vuela(1, t => { axes[e] = golpe(t, 0.1) + golpe(t, 0.3); }), 1, `eje ${e}: el doble golpe no hizo el tonel`);
    }
    axes[0] = 0.4; axes[1] = -0.4; cuadros(2);
    assert.ok(inp.r && inp.u && inp.flojoU, 'el stick a 0,4 tiene que volar igual que siempre');
  } finally { axes.fill(0); cuadros(2); nav.getGamepads = antes; w.__trailerInmortal = false; cuadros(120); }
});

// LA MIRA DEL SUPER ETENDARD (22/12, el autor: "el super etendard en mision de libro de vuelo tiene mira de skyhawk")
test('la mira del Super Etendard es la suya en todos los modos, y los demas llevan la de OPCIONES', async () => {
  const { miraVuelo } = await import('../src/render/miras.js');
  assert.equal(miraVuelo('supere', 1, 100, 100, 17, 1), true, 'la del Super Etendard se dibuja con codigo');
  for (const k of ['sky', 'a4q', 'a4c', 'dagger', undefined]) assert.equal(miraVuelo(k, 1, 100, 100, 17, 1), false, `${k}: la de la hoja (aca no hay imagenes: no se dibuja)`);
  const { readFileSync } = await import('node:fs');
  for (const f of ['game.js', 'render/plane.js', 'render/arena.js', 'render/pasada.js']) {
    const s = readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
    assert.ok(s.includes('miraVuelo(') && !/\bdrawMira\(/.test(s), `${f}: la mira de vuelo va por miraVuelo`);
  }
});

// ---- LA SALPICADURA SE VA CON EL AVION (22/12, el autor: "si muero en el aire cerca del agua, el efecto de salpicadura del avion se
// mantiene cuando el avion desaparecio")
test('la estela del agua no queda quieta donde desaparecio el avion', async () => {
  const { wake } = await import('../src/core/world.js');
  volar('survival');
  for (let i = 0; i < 12; i++) wake.push({ x: 0, z: 9 + i * 0.5, i: 1, seed: i, d: 0 });   // (puesta a mano: el suelo de la corrida se sortea)
  w.__morir('death_sidewinder'); cuadros(90);
  assert.notEqual(estado(), 'play'); assert.equal(wake.length, 0, 'la estela sigue ahi sin avion');
});

// ---- UPGRADE VIENE PRENDIDO (23/12, el autor: "Que venga prendido UPGRADE siempre"), tambien para el que habia guardado NO mientras era de prueba
test('UPGRADE: prendido de fabrica, y el NO guardado en la clave vieja no cuenta', () => {
  assert.deepEqual(DE_FABRICA, { on: true, pedido: true }, 'no viene prendido (o gano el NO de la clave vieja)');
});

// ---- UPGRADE SE DECIDE AL ARRANCAR (22/12, el autor: "que sea activable desde opciones antes de arrancar a cualquier mision, si requiere
// reiniciar debe avisar un modal"; "el mar debe ser uno solo durante toda la partida")
test('UPGRADE: en OPCIONES va en el acto; en la pausa avisa y no cambia el mundo hasta reiniciar', async () => {
  const { T } = await import('../src/core/i18n.js');
  const pd = () => JSON.parse(w.__pausedbg()), u = () => w.__upg();
  /** Baja hasta la fila de UPGRADE en la pantalla abierta y le cambia el valor (ENTER, ►, ENTER). */
  const cambiar = () => { for (let i = 0; i < 40 && w.__filaOpc() !== 'rasante_upgrade2'; i++) pulsar('ArrowDown'); assert.equal(w.__filaOpc(), 'rasante_upgrade2', 'no esta la fila UPGRADE'); pulsar('Enter'); pulsar('ArrowRight'); pulsar('Enter'); };
  const guardar = () => { assert.ok(!u().aviso, 'aviso antes de guardar'); pulsar('Escape'); assert.ok(w.__guarda().aviso, 'no pregunto si guardar'); pulsar('Enter'); };   // (24/12) core/guardado.js
  const enPausa = () => { pulsar('Escape'); assert.ok(pd().paused, 'no se pauso'); for (let k = pd().pausaFilas.indexOf('opciones'); k > 0; k--) pulsar('ArrowDown'); pulsar('Enter');
    for (let k = pd().pausaFilas.indexOf(T('optSecPantalla')); k > 0; k--) pulsar('ArrowDown'); pulsar('Enter'); cambiar(); };
  UPGRADE.on = UPGRADE.pedido = false;
  try {
    w.__opciones('optSecPantalla'); cambiar();
    assert.deepEqual(u(), { on: true, pedido: true, aviso: null }, 'desde OPCIONES no se prendio en el acto');
    pulsar('Escape'); assert.ok(w.__guarda().aviso, 'no pregunto si guardar'); pulsar('Enter'); pulsar('Escape');   // (24/12) GUARDAR, y a los menus
    volar('survival'); assert.equal(UPGRADE.on, true, 'la mision no arranco con UPGRADE');
    enPausa(); guardar();
    assert.ok(u().aviso, 'la pausa no aviso que hay que reiniciar'); assert.equal(u().on, true, 'cambio el mundo a mitad de vuelo');
    pulsar('Enter');   // SEGUIR ASI, marcado de entrada
    assert.deepEqual(u(), { on: true, pedido: false, aviso: null });
    for (let k = 0; k < 4 && pd().paused; k++) pulsar('Escape');
    assert.ok(!pd().paused && !u().aviso, 'el aviso volvio a salir'); assert.equal(u().on, true);
    volar('survival'); assert.equal(u().on, false, 'la mision siguiente no tomo lo elegido');
    enPausa(); guardar(); assert.ok(u().aviso); pulsar('ArrowLeft'); pulsar('Enter');   // REINICIAR MISION
    assert.ok(!pd().paused, 'no reinicio'); assert.deepEqual(u(), { on: true, pedido: true, aviso: null });
  } finally { UPGRADE.on = UPGRADE.pedido = CON_UPGRADE; try { localStorage.removeItem('rasante_upgrade2'); } catch (e) { } }
});
// ---- LAS EXPLOSIONES NUEVAS (23/12, el autor: "quiero mejorar muchisimo las explosiones … de todo lo que explote"): van con UPGRADE, y apagado queda lo de antes
// (aca no hay imagenes: que se VEA bien se mira en el juego; esto cuida que ningun tipo rompa el cuadro y que apagado no entre nada nuevo)
test('EXPLOSIONES: ningun tipo rompe con UPGRADE ni sin el; apagado no se usa ninguna nueva', () => {
  const dib = () => w.__explo().dibujos;
  try {
    for (const on of [true, false]) {
      UPGRADE.on = UPGRADE.pedido = on; volar('survival'); const antes = dib();
      for (const q of ['grande', 'chica', 'bomba', 'avion', 'choque', 'columna']) { w.__explota(q, 0, 6, 70, 90); cuadros(45); }
      if (!on) assert.equal(dib(), antes, 'apagado dibujo una explosion nueva');
    }
  } finally { UPGRADE.on = UPGRADE.pedido = CON_UPGRADE; }
});
// ---- EL FUEGO NUEVO (23/12, el autor: "las balas con sus colores y sus impactos"): los impactos se anotan solo con UPGRADE, y no cambian lo que se juega
test('FUEGO: con UPGRADE cada golpe deja su chispazo y se apaga solo; sin el no se anota ninguno', async () => {
  const { impacta, impactos } = await import('../src/core/impactos.js'), { arrastrar } = await import('../src/core/fx.js'), { run } = await import('../src/core/run.js');
  try {
    for (const on of [true, false]) {
      UPGRADE.on = UPGRADE.pedido = on; volar('survival'); impactos.length = 0;
      for (const c of ['metal', 'tierra', 'choque']) impacta(0, 6, 60, c);
      arrastrar({ x: 0, y: 8, vx: 0, vy: 0, roll: 0 }, 0, false, null);
      assert.equal(impactos.length, on ? 4 : 0); cuadros(120);
      assert.ok(impactos.every(o => run.t - o.t0 < 1.3), 'quedo un chispazo viejo');   // (el avion que se arrastra sigue sacando nuevos)
    }
  } finally { UPGRADE.on = UPGRADE.pedido = CON_UPGRADE; }
});
// ---- LA EYECCION NUEVA (23/12, el autor: "mejora la parte visual de la eyeccion, el piloto eyectandose con el paracaidas y todo")
test('EYECCION: con UPGRADE el piloto que toca el piso se queda ahi; sin UPGRADE, el rebote de siempre', async () => {
  const { stepChunk } = await import('../src/core/fx.js'), mundo = await import('../src/core/run.js');   // (`run` se lee del modulo: `volar` pone otro)
  try {
    for (const on of [true, false]) {
      UPGRADE.on = UPGRADE.pedido = on; volar('survival');
      const o = { type: 'chunk', chunkT: 2, paraca: true, soltoAsiento: true, x: 0, y: 1, z: 30, vx: 0, vy: -4, vz: 0, spin: 0, vspin: 0, size: .95, grav: .1, vida: 3, ph: 0, parte: null, arg: true };
      let alto = 0; for (let i = 0; i < 90; i++) { const y = o.y; stepChunk(o, 1 / 60); if (o.y > y) alto++; }
      if (!on) { assert.equal(o.toco, undefined, 'apagado cambio el toque'); continue; }
      assert.ok(o.toco > 2, 'no toco'); assert.equal(alto, 0, 'reboto'); assert.ok(o.vida >= o.toco + 3, 'se va antes de verse'); assert.ok(Math.abs(o.wz - mundo.run.dist - o.z) < 1e-6, 'no quedo clavado al mundo');
    }
  } finally { UPGRADE.on = UPGRADE.pedido = CON_UPGRADE; }
});
// ---- SE ROMPE POR DONDE PEGO (23/12, el autor: "si colisiona un ala, romper esa ala, y asi")
test('ROTURA: el ala que pega es la que se rompe y para ese lado rola; sin UPGRADE, el avion entero de siempre', async () => {
  const { parteDelGolpe, anotaGolpe } = await import('../src/core/rotura.js'), { arrastrar } = await import('../src/core/fx.js'), { obstacles } = await import('../src/core/world.js');
  const caja = (x, hw, oy = 9, hh = 9) => ({ x, hw, oy, hh }), que = q => { const g = parteDelGolpe(0, 9, q, 2.1, 1); return g.parte + g.lado; };
  assert.deepEqual([caja(2.4, 1), caja(-2.4, 1), caja(0, 3), caja(0, 3, 10.6, 1), caja(0, 3, 7.4, 1), caja(5, 1)].map(que), ['ala1', 'ala-1', 'trompa0', 'cola0', 'panza0', 'ala1']);
  try {
    for (const on of [true, false]) for (const l of [1, -1]) {
      UPGRADE.on = UPGRADE.pedido = on; volar('survival'); anotaGolpe(0, 9, caja(l * 2.4, 1), 2.1, 1);
      const o = arrastrar({ x: 0, y: 9, vx: 0, vy: 0, roll: 0 }, { sel: 0 }, false, null), t = obstacles.filter(q => q.trozo);
      if (!on) { assert.ok(!o.roto && !t.length, 'apagado se rompio'); continue; }
      assert.ok(o.roto[l > 0 ? 'der' : 'izq'] && !o.roto[l > 0 ? 'izq' : 'der']); assert.equal(t.length, 1); assert.equal(t[0].trozo, l); cuadros(12); assert.ok(o.roll * l > 0, 'rolo para el otro lado');
    }
  } finally { UPGRADE.on = UPGRADE.pedido = CON_UPGRADE; }
});

// ---- LA CARA DEL QUE VUELA, SERIA EN ACCION (23/12, el autor: "si estan disparando la cara es SERIA, y si ponen turbo o estan
// apuntando la bomba o estan esquivando tambien"): data/gestos.js enAccion, dibujada por render/hud.js drawPiloto
test('CARA DEL PILOTO: seria tirando, con turbo, apuntando y esquivando, aunque haya festejo', async () => {
  const mundo = await import('../src/core/run.js'), gesto = () => (hud.pilotoCaja() || {}).gesto;
  const casos = { tirando: 'Space', turbo: 'KeyC', apuntando: 'ArrowDown', esquivando: null };
  for (const [n, k] of Object.entries(casos)) {
    volar('survival'); const r = () => mundo.run;
    assert.notEqual(hasta(() => gesto() && gesto() !== 'serio', 400), -1, n + ': sin hacer nada queda ' + gesto() + ' ' + JSON.stringify({ g: r().gatilloAntes, b: r().boost, a: r().apuntaBomba, m: r().misilD, e: r().esquivoT, t: r().t }));
    if (n === 'turbo') { r().throttle = 1; r().abCarga = 1; }
    r().score += 1000;   // (un derribo: antes la sonrisa le ganaba)
    if (k) tecla('keydown', k);
    const vio = hasta(() => { if (!k) r().esquivoT = r().t; return gesto() === 'serio'; }, 30);
    if (k) tecla('keyup', k);
    assert.notEqual(vio, -1, n + ': ' + gesto());
  }
});

// ---- CAMBIAR DE PILOTO VOLANDO ALTO (23/12, el autor: "jugando por la patria se desaparecio el avion"): el que entraba caia a 11 m en 2 s y la
// camara no llegaba. Alto se queda a tu altura; bajo, se acomoda en el pasillo como siempre
test('CAMBIO DE PILOTO: alto o bajo, el avion que entra no se sale de cuadro', async () => {
  const { plane, S, cam } = await import('../src/core/state.js'), mundo = await import('../src/core/run.js');
  for (const h of [12, 40, 150, 600]) {
    volar('survival'); assert.ok(mundo.run.lives > 1, 'sin escuadrilla no hay cambio');
    w.__alto(h); cuadros(2); w.__cambiar(); assert.equal(S.state, 'relevo', h + ' m: no cambio');
    let peor = 0; assert.notEqual(hasta(() => { peor = Math.max(peor, cam.y - plane.y); return S.state === 'play'; }, 300), -1, h + ' m: no volvio al vuelo');
    assert.ok(peor < 25, h + ' m: la camara quedo ' + Math.round(peor) + ' m arriba'); assert.ok(h < 100 ? plane.y < 14 : Math.abs(plane.y - h) < 15, h + ' m: quedo a ' + Math.round(plane.y));
  }
});
// …Y EN MEDIO DE UNA PIRUETA ("al entrar el relevo… por un toquesito"): el que entra no hereda la maniobra ni su acercamiento de camara
test('RELEVO: en medio de una pirueta, el que entra arranca limpio y no pegado al lente', async () => {
  const { cobraDz } = await import('../src/systems/moves.js'), mundo = await import('../src/core/run.js');
  for (const mv of ['cobra', 'mortal', 'derrape']) for (const como of ['cae', 'cambia']) {
    volar('survival'); w.__alt(30); w.__mv(mv, 1); assert.notEqual(hasta(() => cobraDz() < -1, 120), -1, mv + ': no se acerco');
    if (como === 'cae') w.__morir('death_sidewinder'); else w.__cambiar();
    assert.equal(estado(), 'relevo', mv + ' ' + como); assert.equal(cobraDz(), 0, `${mv}, ${como}: quedo a ${cobraDz().toFixed(1)}`); assert.equal(mundo.run.mv, null, mv + ' ' + como);
  }
});
// EL HORIZONTE NO SALTA EN LAS MANIOBRAS (23/12, el autor, con un video): entrando ladeado y con el stick yendo y viniendo, el mundo nunca gira
// de golpe. Se descuenta el giro propio de la pirueta (mvRoll). JINK, BREAK TURN y el derrape rolan a su ritmo, mas brusco. Antes, en las que trepan o bajan eran 33° en un cuadro
test('HORIZONTE: en ninguna maniobra el mundo pega un salto', async () => {
  const { MOVES } = await import('../src/data/moves.js'), { hzWorld } = await import('../src/core/horizon.js'), { run } = await import('../src/core/run.js'), { soltarManiobra } = await import('../src/systems/moves.js'), { cfg } = await import('../src/core/state.js');
  const dif = (a, b) => { const d = Math.abs(a - b) * 180 / Math.PI % 360; return Math.min(d, 360 - d); };
  const lado = d => { tecla('keyup', d > 0 ? 'KeyA' : 'KeyD'); tecla('keydown', d > 0 ? 'KeyD' : 'KeyA'); };
  const m0 = cfg.moves; volar('survival'); cfg.moves = true;
  try {
    for (const mv of Object.keys(MOVES)) {
      volar('survival'); cfg.moves = true;   // (un vuelo por maniobra: a los 25 s aparecen el banco y el relevo)
      soltarManiobra(); run.rollCd = 99; w.__alt(40); lado(1); cuadros(20); w.__alt(40); run.rollCd = 0; run.mareoN = 0; run.fuel = 100; w.__mv(mv, 1);
      assert.equal(run.mv, mv, mv + ': no arranco');
      let a = hzWorld();
      for (let i = 0; i < 70; i++) {
        if (i % 12 === 0) lado(i / 12 % 2 ? 1 : -1);
        obstacles.length = missiles.length = 0;   // (un choque al azar pasa al relevo, que es otra escena: no es un salto)
        const r = run.mvRoll || 0; run.integ = 100; cuadros(1); assert.equal(estado(), 'play', mv + ': se corto el vuelo');
        const b = hzWorld(), s = dif(a, b) - dif(run.mvRoll || 0, r); a = b;
        assert.ok(s < (['jink', 'breakt', 'derrape'].includes(mv) ? 8 : 5), `${mv}, cuadro ${i}: el mundo salto ${s.toFixed(1)}°`);
      }
    }
  } finally { cfg.moves = m0; soltarManiobra(); tecla('keyup', 'KeyA'); tecla('keyup', 'KeyD'); }
});
// LOS BAJONES CON MUCHOS ENEMIGOS (23/12): la luz de cada barco o helicoptero va en capas, y ninguna puede volver a escribir un lienzo que ya se
// puso en ese cuadro — el navegador lo copia entero cada vez, y con ocho camiones eran 16 ms por cuadro
test('LUZ DE LOS ENEMIGOS: cada capa en su lienzo, sin reescribir uno ya puesto', async () => {
  const { ilumina } = await import('../src/render/luz_elementos.js'), { solAhora } = await import('../src/render/mar_nuevo.js'), { clima } = await import('../src/render/climas_nuevos.js');
  const f0 = solAhora.f, x0 = solAhora.x, puestos = []; solAhora.f = 1; solAhora.x = 240;
  const g = new Proxy({ globalAlpha: 1 }, { get: (o, k) => k in o ? o[k] : k === 'drawImage' ? im => { if (puestos[puestos.length - 1] !== im) puestos.push(im); } : () => {}, set: (o, k, v) => { o[k] = v; return true; } });
  const im = document.createElement('canvas'), r = { im, filo: im, lista: [50, 10, 52, 10], w: 100, h: 60, y0: 5, y1: 55 };
  try { for (let i = 0; i < 4; i++) ilumina(g, 'fragata', r, -50, 80, 100, 60, 240, false, 2, clima(), .9); } finally { solAhora.f = f0; solAhora.x = x0; }
  assert.ok(puestos.length >= 12, 'capas puestas: ' + puestos.length); assert.equal(new Set(puestos).size, puestos.length, 'un lienzo se reescribio');
});
// EL CHOQUE (23/12, "CUANDO CHOCAS a veces bajan los FPS"): las hojas del que sigue se decodifican del ARCHIVO. Pedirle el bitmap a un <img> las vuelve a
// decodificar en el hilo del juego: hasta 200 ms por hoja, justo al caer. La imagen queda solo de respaldo
test('HOJAS DE LOS AVIONES: se leen del archivo, no de la imagen', async () => {
  const fs = await import('node:fs'), s = fs.readFileSync(new URL('../src/render/aviones_nuevos.js', import.meta.url), 'utf8');
  assert.match(s, /fetch\(src\)\.then\(r => r\.blob\(\)\)\.then\(b => createImageBitmap\(b, CRUDA\)\)/);
});
test('CHOCAR EL ULTIMO AVION: las piezas se dibujan en pasos chicos y la foto de derrota se lee de antes', async () => {
  const fs = await import('node:fs'), lee = f => fs.readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
  const s = lee('render/piezas_avion.js'), i = s.indexOf('function arte('), arte = s.slice(i, s.indexOf('\n}\n', i));
  assert.ok(i > 0 && /triangulo\(/.test(arte) && /renglon\(/.test(arte), 'arte reparte el trabajo');
  assert.ok(!/for \(let x/.test(arte), 'arte no recorre pixeles: una vuelta larga adentro termina interpretada (300 a 460 ms)');
  assert.match(lee('game.js'), /deadBg = [^;]+; screens\.preparaLose\(deadBg\);/);
});
// LA BALA SIN ALTURA (23/12, el registro de Windows de la 0.32.1): la torre y la bandera tienen vida pero no `y` (se paran en el suelo con su `h`). La
// punteria automatica les copiaba la altura: la bala iba a ninguna parte y, de noche, el cuadro se cortaba antes de dibujar el avion y el tablero
test('CAÑON: con una torre o una bandera enfrente, de noche, las balas tienen altura y el cuadro se dibuja entero', async () => {
  const { bullets, obstacles } = await import('../src/core/world.js'), { plane } = await import('../src/core/state.js'), { inp } = await import('../src/core/input.js'), sky = cfg.sky;
  volar('survival'); cfg.sky = 'night';
  try {
    for (const type of ['tower', 'flag']) {
      obstacles.length = 0; bullets.length = 0;
      obstacles.push({ type, x: plane.x, h: 18, z: 150, hp: 3, hpMax: 3, done: false, ph: 0 });
      inp.fire = true; let vistas = 0;
      for (let i = 0; i < 20; i++) { cuadros(1); for (const b of bullets) { vistas++; assert.ok(Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.ty), type + ': bala sin posicion, ty ' + b.ty); } }
      inp.fire = false; assert.ok(vistas > 0, type + ': no tiro');
    }
  } finally { inp.fire = false; cfg.sky = sky; bullets.length = 0; obstacles.length = 0; }
});
test('CUADRO: algo roto en el mundo se saltea y se anota una vez; lo demas se dibuja igual', async () => {
  const { pintaCapas } = await import('../src/render/capas.js'), hechas = [], avisos = [], g = { getTransform: () => 'T', setTransform: t => hechas.push(t) };
  const capas = [{ z: 1, f: () => hechas.push('cerca') }, { z: 5, que: 'bala', f: () => { throw new TypeError('non-finite'); } }, { z: 9, f: () => hechas.push('lejos') }];
  pintaCapas(g, capas, (...a) => avisos.push(a)); pintaCapas(g, capas, (...a) => avisos.push(a));
  assert.deepEqual(hechas, ['lejos', 'T', 'cerca', 'lejos', 'T', 'cerca']); assert.equal(avisos.length, 1); assert.match(String(avisos[0]), /bala/);
});
// EL INFORME DE RENDIMIENTO (23/12, primeros datos de Windows): los peores tirones con lo que paso antes, y la cuenta de toda la sesion
test('rendimiento: 20 tirones separados 1 s, con lo que paso antes; la cuenta es de toda la sesion y la ventana tapada no suma', async () => {
  const { marca } = await import('../src/core/marcas.js'), R = await import('../src/render/rendimiento.js?limpio'), p0 = performance.now;   // (una copia aparte: sin los cuadros de los demas tests)
  let t = 1e9, llamadas = 0; performance.now = () => t; Object.defineProperty(document, 'hidden', { value: false, configurable: true, writable: true });
  const cuadro = iv => { t += iv; R.cuadro(t, 5, 'tutorial etapa 3', false, () => { llamadas++; return 'play · a4c'; }); };
  try {
    for (let i = 0; i < 4000; i++) cuadro(16.7);
    assert.equal(llamadas, 0, 'sin tirones no arma ningun texto');
    marca('explosion grande'); cuadro(90); cuadro(60);   // (pegados: es uno solo, el de 90)
    for (let k = 0; k < 30; k++) { for (let i = 0; i < 70; i++) cuadro(16.7); cuadro(34 + k); }
    document.hidden = true; cuadro(800); document.hidden = false;
    const L = R.informe().split('\n'), T = L.filter(l => /^#\d+ \d\d:/.test(l)), ms = T.map(l => +l.match(/· ([\d.]+) ms entre/)[1]);
    assert.deepEqual(ms, [90, ...Array.from({ length: 19 }, (_, k) => 63 - k)]);
    assert.match(T[0], /5\.0 de trabajo · tutorial etapa 3 · play · a4c · explosion grande/);
    assert.match(L.find(l => l.startsWith('tutorial etapa 3')), / 32 \/ 32 \/ 15$/);
  } finally { performance.now = p0; document.hidden = false; }
});

// CON R3 EL STICK DERECHO ES SOLO LA POTENCIA (24/12, el autor: "mientras presionas R3 el eje qe funciona en R es solo arriba y abajo, y no los laterales")
test('mando, REGULADOR: con R3 la diagonal mueve la potencia y no rola ni pide piruetas; al soltarlo espera al centro; sin R3 rola como siempre', async t => {
  const { inp, padInfo } = await import('../src/core/input.js'), { run } = await import('../src/core/run.js'), { cfg } = await import('../src/core/state.js');
  const conf0 = padInfo.conf; padInfo.conf = 'clasica'; t.after(() => { padInfo.conf = conf0; });   // (24/12: en la nueva, R3 elige el arma — tools/controles.mjs)
  const nav = globalThis.navigator, antes = nav.getGamepads, vert0 = cfg.vert, axes = [0, 0, 0, 0];
  const gp = { index: 0, connected: true, id: 'prueba', mapping: 'standard', axes, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })) };
  const r3 = si => { gp.buttons[11].pressed = si; }, pon = (x, y) => { axes[2] = x; axes[3] = y; run.fuel = 100; cuadros(1); };
  // el doble golpe al costado: el que sin R3 es un tonel
  const doble = () => { let n = 0, ant = run.mv; for (let i = 0; i < 60; i++) { pon((i > 5 && i < 14) || (i > 17 && i < 26) ? 1 : 0, 0); if (run.mv && run.mv !== ant) n++; ant = run.mv; } for (let i = 0; i < 90; i++) pon(0, 0); return n; };
  w.__trailerInmortal = true;
  try {
    volar('survival'); cfg.vert = 'reg'; nav.getGamepads = () => [gp]; pon(0, 0);
    for (const x of [-0.95, 0.95]) {
      r3(true); pon(x, 0.5); assert.equal(inp.gasAx, -0.5, 'en diagonal no baja la potencia'); assert.equal(inp.rollAx, 0, 'con R3 rola');
      const g = run.throttle; for (let i = 0; i < 20; i++) pon(x, -0.7); assert.equal(inp.gasAx, 0.7); assert.ok(run.throttle > g, 'la potencia no subio'); assert.equal(inp.rollAx, 0);
      pon(x, 0); assert.ok(!inp.gasAx, 'el costado solo mueve la potencia');
      r3(false); for (let i = 0; i < 30; i++) { pon(x, -0.7); assert.equal(inp.rollAx, 0, 'al soltar R3 rola antes de volver al centro'); assert.ok(!run.mv, 'al soltar R3 hizo una pirueta'); }
      pon(0, 0); pon(x, 0); assert.ok(Math.abs(inp.rollAx) > 0.9, 'despues del centro no rola'); for (let i = 0; i < 90; i++) pon(0, 0);
    }
    r3(true); assert.equal(doble(), 0, 'con R3 el doble golpe hizo un tonel'); r3(false); pon(0, 0);
    assert.equal(doble(), 1, 'sin R3 el doble golpe no hizo el tonel');
    pon(0.9, -0.5); assert.ok(inp.rollAx && !inp.gasAx, 'sin R3 cambio el rolido');
  } finally { r3(false); axes.fill(0); cuadros(2); nav.getGamepads = antes; cfg.vert = vert0; w.__trailerInmortal = false; cuadros(120); }
});

// ---- LA BARRA DE RASANTE ES JUSTA (25/12, el autor: "es dificil y a veces estoy pegandle en los extremos casi en RASAN y le erra siempre") ----
// Lo que se ve tocando la zona dorada es acierto, igual a 60, 75 y 144 Hz; una pasada paga una vez; machacar pierde.
const AG = await import('../src/core/aguante.js'), AGS = await import('../src/systems/aguante.js');
const { run: runAg } = await import('../src/core/run.js'), { plane: planeAg } = await import('../src/core/state.js'), { inp: inpAg } = await import('../src/core/input.js');
/** Con el estado recien abierto y la zona en el medio, corre `f` y deja todo como estaba. */
function enBarra(hz, f) {
  const guarda = { ...runAg }, y0 = planeAg.y, i0 = { u: inpAg.u, d: inpAg.d, ras: inpAg.ras };
  try {
    AGS.resetAguante(); inpAg.u = inpAg.d = 0; inpAg.ras = false; planeAg.y = 3; runAg.t = 0; runAg.streak = AG.AGU.CARGA; runAg.aguAncho = 1; runAg.tutRasAuto = false;
    const paso = (toque = false) => { inpAg.ras = toque; runAg.t += 1 / hz; return AGS.tickAguante(1 / hz, true); };
    assert.equal(paso(), 'entra'); runAg.aguSec = 0.3; runAg.aguF = 0; runAg.aguGra = 0;
    f(paso);
  } finally { AGS.resetAguante(); Object.assign(runAg, guarda); planeAg.y = y0; Object.assign(inpAg, i0); }
}
const centroAg = () => AG.pos(runAg.aguF), finAg = () => 0.3 + AG.ancho(0);
for (const hz of [60, 75, 144]) test(`rasante: a ${hz} Hz, tocar la zona con la aguja en el borde es acierto, y lejos no`, () => {
  enBarra(hz, paso => {   // entrando: la cabeza ya toca y el centro todavia no
    while (!AG.toca(runAg.aguF, 0.3, AG.ancho(0))) paso();
    assert.ok(centroAg() < 0.3, `el centro ya estaba adentro: ${centroAg()}`); assert.equal(paso(true), 'acierta');
  });
  enBarra(hz, paso => {   // saliendo: el centro ya se fue, y un toque que llega 15 ms tarde
    while (centroAg() <= finAg()) paso();
    assert.ok(AG.toca(runAg.aguF, 0.3, AG.ancho(0))); while (AG.toca(runAg.aguF, 0.3, AG.ancho(0))) paso();
    for (let t = 1 / hz; t < 0.015; t += 1 / hz) paso();
    assert.equal(paso(true), 'acierta');
  });
  enBarra(hz, paso => { while (centroAg() <= finAg() + 0.25) paso(); assert.equal(paso(true), 'castigo', 'lejos de la zona tiene que costar'); });
  enBarra(hz, paso => { while (centroAg() < 0.15) paso(); assert.equal(paso(true), 'castigo', 'antes de la zona tiene que costar'); });
});
test('rasante: una pasada paga una sola vez, y machacar no completa la palabra', () => {
  enBarra(60, paso => { while (centroAg() < 0.45) paso(); assert.equal(paso(true), 'acierta'); paso(); assert.notEqual(paso(true), 'acierta'); assert.equal(runAg.aguN, 1); });
  for (const cada of [4, 6, 8, 10, 12, 15]) for (let k = 0; k < 25; k++) enBarra(60, paso => {
    for (let i = 0; i < 3600 && AGS.activo(); i++) { paso((i + k) % cada < 2); assert.ok(runAg.aguN < AG.AGU.CONC_MIN, `un toque cada ${cada} cuadros completo la palabra`); }
    assert.ok(!AGS.activo(), `un toque cada ${cada} cuadros sostuvo el estado un minuto`);
  });
});
test('rasante: hasta completar la palabra la zona casi no se achica y la aguja no se apura', () => {
  assert.ok(AG.ancho(AG.AGU.CONC_MIN) > 0.29 && AG.ancho(5) > 0.31); assert.equal(AG.vel(AG.AGU.CONC_MIN), AG.vel(0)); assert.ok(AG.ancho(15) < 0.25);
});
// (25/12, el autor: "estoy acertando en los lugares de los extremos, pero no me lo está tomando"): despues de un acierto la zona nueva
// caia a veces encima de la aguja, y ahi el toque no contaba
test('rasante: la zona nueva nunca nace sobre la aguja, y un toque adentro de la zona siempre paga (en las puntas y en el rebote)', () => {
  for (const hz of [60, 75, 144]) for (let k = 0; k < 400; k++) enBarra(hz, paso => {
    const n = k % 12, w0 = AG.ancho(n); runAg.aguN = n; runAg.aguSec = k % 3 === 0 ? 0 : k % 3 === 1 ? 1 - w0 : (k * 0.137 % 1) * (1 - w0); runAg.aguF = runAg.aguSec + w0 / 2 < 0.5 ? 1 : 0;   // punta, punta, cualquiera
    const dentro = () => AG.toca(runAg.aguF, runAg.aguSec, AG.ancho(runAg.aguN));
    while (!dentro()) paso(); for (let i = Math.floor((k * 0.71 % 1) * 0.1 * hz); i > 0 && dentro(); i--) paso();   // …en cualquier punto de la zona
    if (!dentro()) return; const antes = runAg.aguSec; assert.equal(paso(true), 'acierta');
    assert.ok(!dentro(), `nacio sobre la aguja: zona ${runAg.aguSec}, aguja ${centroAg()}`); assert.notEqual(runAg.aguSec, antes);
    runAg.aguVen = 9; let i = 0; while (!dentro()) { paso(); assert.ok(++i < 2 * hz, 'la aguja nunca llego'); }
    const p0 = centroAg(); for (let j = Math.floor((k * 0.37 % 1) * 0.12 * hz); j > 0; j--) paso();                 // …entrando, por el medio o ya de rebote
    if (dentro()) assert.equal(paso(true), 'acierta', `adentro y no lo tomo: zona ${runAg.aguSec}, aguja ${p0} → ${centroAg()}`);
  });
});
test('rasante: con la zona ensanchada por una carta tambien paga siempre', () => {
  for (let k = 0; k < 400; k++) enBarra(60, paso => {
    runAg.aguAncho = 1.4; const dentro = () => AG.toca(runAg.aguF, runAg.aguSec, AG.ancho(runAg.aguN) * 1.4);
    for (let v = 0; v < 4; v++) { while (!dentro()) paso(); for (let i = 0; i < 22; i++) paso(); while (!dentro()) paso(); assert.equal(paso(true), 'acierta'); }
  });
});
test('rasante: un toque que entra y sale entre dos cuadros no se pierde ([5], en el juego)', () => {
  const n = inpAg.rasN; volar('survival'); AGS.resetAguante(); planeAg.y = 3; runAg.streak = AG.AGU.CARGA; cuadros(1);
  tecla('keydown', 'Digit5'); tecla('keyup', 'Digit5'); assert.equal(inpAg.ras, false); assert.equal(inpAg.rasN, n + 1);
  enBarra(60, paso => { while (centroAg() < 0.45) paso(); inpAg.rasN++; assert.equal(paso(false), 'acierta'); assert.equal(paso(false), null); });
});

// (25/12, el autor: "Sí, que no corte"): hasta completar la palabra, bajar no cierra la barra ni pierde letras; el avion baja igual
test('rasante: bajar no corta hasta completar la palabra, el avion baja para esquivar, no toca el mar ni una loma y al soltar vuelve', async () => {
  const { obstacles } = await import('../src/core/world.js'), { esTierraEn, alturaSuelo, setGeografia } = await import('../src/core/geografia.js'), { PZ } = await import('../src/render/ctx.js');
  const suelo = () => esTierraEn(planeAg.x, runAg.dist + PZ) ? alturaSuelo(planeAg.x, runAg.dist + PZ) : 0;
  // un vuelo de 150 cuadros con la barra abierta y la palabra a medias; `abajo` = hasta que cuadro se aprieta ↓. Los margenes son por el aire
  const vuela = (y0, yaBajando, abajo, tierra) => {
    const o = []; let sem = 7; Math.random = () => (sem = sem * 16807 % 2147483647) / 2147483647;   // (el mismo mundo con y sin ↓)
    volar('survival'); setGeografia(tierra ? [{ hasta: 1, suelo: 'tierra' }] : null, 1e5); AGS.resetAguante(); planeAg.x = 0; planeAg.y = y0; planeAg.vy = yaBajando ? -14 : 0; runAg.streak = AG.AGU.CARGA; inpAg.d = yaBajando ? 1 : 0;
    obstacles.length = 0; cuadros(1); assert.ok(AGS.activo(), `no abrio a ${y0} m`); runAg.aguN = 4;
    for (let i = 0; i < 150 && AGS.activo(); i++) { inpAg.d = i < abajo ? 1 : 0; runAg.aguVen = 3; obstacles.length = 0; cuadros(1); o.push({ y: planeAg.y, s: suelo(), n: runAg.aguN, clavo: runAg.aguY, roce: runAg.scrapeT, picada: runAg.picada }); }
    return o;
  };
  const azar = Math.random;
  try {
    for (const [y0, tierra] of [[2.6], [3.5], [4.4], [3.5, true], [4.4, true]]) for (const yaBajando of tierra ? [false] : [false, true]) {
      const sin = vuela(y0, false, 0, tierra), con = vuela(y0, yaBajando, 90, tierra), de = `${y0} m, ${tierra ? 'tierra' : 'mar'}, ${yaBajando ? 'ya bajando' : 'nivelado'}`;
      assert.ok(con.length >= sin.length, `${de}: bajar corto la barra en el cuadro ${con.length} (sin tocar, ${sin.length})`);
      const tr = con.slice(0, sin.length - 1);
      assert.ok(tr.every(q => q.n === 4), `${de}: perdio letras`); assert.ok(tr.every(q => !q.roce && !q.picada), `${de}: rozo o quedo en pose de picada`);
      if (tierra) assert.ok(tr.some(q => q.s > 1), `${de}: no habia lomas`);
      assert.ok(tr.every(q => q.y - q.s > (q.s ? 0.6 : 1.9)), `${de}: se hundio a ${Math.min(...tr.map(q => q.y - q.s))}`);
      const q = tr[25]; if (q) assert.ok(q.y < Math.max(2.4, Math.min(q.clavo, q.s + 2.4)) + 0.4, `${de}: con ↓ no bajo, ${q.y}`);
      const z = con[149]; if (z) assert.ok(Math.abs(z.y - z.clavo) < 0.4, `${de}: al soltar no volvio, ${z.y} y era ${z.clavo}`);
    }
    // UNA OLA DE FRENTE que clavado se pasa por arriba: con ↓ apretado tampoco se la come
    const ola = (k, abajo) => {
      let sem = 11 + k; Math.random = () => (sem = sem * 16807 % 2147483647) / 2147483647; volar('survival'); setGeografia(null, 0); AGS.resetAguante(); runAg.t += k * 0.7; planeAg.x = 0; planeAg.y = 4.4; planeAg.vy = 0;
      runAg.streak = AG.AGU.CARGA; inpAg.d = 0; obstacles.length = 0; cuadros(1); runAg.aguN = 3;
      const o = { type: 'ola', kind: 'marejada', h: 2.5, x: 0, z: PZ + runAg.spd * 1.2, done: false, ph: 0 };
      for (let i = 0; i < 110; i++) { obstacles.length = 0; if (!o.done && o.z > -10) obstacles.push(o); inpAg.d = abajo; runAg.aguVen = 3; cuadros(1); if (estado() !== 'play' || !AGS.activo()) return false; }
      return true;
    };
    let pasan = 0; for (let k = 0; k < 6; k++) if (ola(k, 0)) { pasan++; assert.ok(ola(k, 1), `ola ${k}: con ↓ se la comio`); } assert.ok(pasan >= 3, `solo ${pasan} olas se pasaban por arriba`);
  } finally { Math.random = azar; setGeografia(null, 0); inpAg.d = 0; AGS.resetAguante(); }
  enBarra(60, paso => { runAg.aguN = AG.AGU.CONC_MIN - 1; inpAg.d = 1; assert.notEqual(paso(), 'sale'); runAg.aguN = AG.AGU.CONC_MIN; assert.equal(paso(), 'sale', 'con la palabra completa bajar cierra, como siempre'); });
});

// ─── LA CONCENTRACION: EL AVION VUELA NORMAL, EL MUNDO VA LENTO ──────────────────────────────
// (25/12, el autor: "cuando hago el derrape en concentracion, el avion se vuelve incontrolable… patinando como si estuviese en
// hielo"): la pirueta corria con el reloj del mundo y la posicion con el de verdad, y la camara lo perseguia en lento
async function enConcentracion(nivel, haz) {
  const { run } = await import('../src/core/run.js'), { plane, cam } = await import('../src/core/state.js');
  const tempo = await import('../src/systems/tempo.js');
  const viento = cfg.wind, nafta = cfg.fuelOn; cfg.wind = false; cfg.fuelOn = false; w.__trailerInmortal = true;
  try {
    tempo.resetTempo(); cuadros(1); w.__mvreset(30, 78); run.miraX = null; cam.x = 0; cuadros(30);
    w.__mvreset(30, 78); run.miraX = null; cam.x = 0;
    if (nivel) { tempo.llenar(2); tempo.toggle(10); if (nivel === 2) tempo.toggle(10); }
    cuadros(1);
    return haz({ run, plane, cam, tempo });
  } finally { tempo.resetTempo(); w.__mvreset(30, 78); w.__trailerInmortal = false; cfg.wind = viento; cfg.fuelOn = nafta; cuadros(1); }
}
test('concentracion: cada pirueta recorre y tarda lo mismo que sin ella, y la camara la sigue igual', async () => {
  const { MOVES } = await import('../src/data/moves.js');
  // (el azar fijo: el clima de la corrida se sortea, y con viento el avion se sacude distinto cada vez, con o sin concentracion)
  const azar = Math.random; let sem = 7; Math.random = () => (sem = sem * 16807 % 2147483647) / 2147483647;
  try {
  volar('survival');
  const corre = (id, nivel) => enConcentracion(nivel, ({ run, plane, cam }) => {
    w.__mv(id, 1); assert.equal(run.mv, id, `${id}: no arranco`); run.mvSeed = 4;
    const o = []; let dura = 0;
    for (let i = 0; i < Math.ceil(MOVES[id].dur * 60) + 20; i++) { cuadros(1); if (run.mv) dura = i + 1; o.push([plane.x, plane.y, plane.x - cam.x]); }
    return { o, dura };
  });
  for (const id of ['derrape', 'tonel', 'barrel', 'jink', 'breakt', 'sturn', 'splits', 'spin', 'gsost', 'cobra', 'mortal', 'salto']) {
    const a = await corre(id, 0);
    for (const n of [1, 2]) {
      const b = await corre(id, n), dif = k => Math.max(...a.o.map((q, i) => Math.abs(q[k] - b.o[i][k])));
      assert.ok(Math.abs(a.dura - b.dura) <= 1, `${id}, nivel ${n}: tarda ${b.dura} cuadros y no ${a.dura}`);
      assert.ok(dif(0) < 4, `${id}, nivel ${n}: se corre ${dif(0).toFixed(1)} m de mas`);
      assert.ok(dif(1) < 4, `${id}, nivel ${n}: ${dif(1).toFixed(1)} m de altura de mas`);
      assert.ok(dif(2) < 2, `${id}, nivel ${n}: la camara queda ${dif(2).toFixed(1)} m atras`);
    }
  }
  } finally { Math.random = azar; }
});
test('concentracion: el mando responde apenas antes, con el mismo tope, y frena en menos lugar', async () => {
  volar('survival');
  const ctrl = cfg.control, vuela = n => enConcentracion(n, ({ plane }) => {
    let tope = 0, medio = 0; tecla('keydown', 'KeyD');
    for (let i = 1; i <= 60; i++) { cuadros(1); tope = Math.max(tope, plane.vx); if (i === 6) medio = plane.vx; }
    tecla('keyup', 'KeyD'); const x0 = plane.x; cuadros(60); return { tope, medio, patina: plane.x - x0 };
  });
  cfg.control = 0;   // (la palanca directa; con LA MIRA MANDA el freno lo pone la mira)
  try {
    const a = await vuela(0), b = await vuela(1), c = await vuela(2);
    assert.ok(b.medio > a.medio && c.medio > b.medio && c.medio < a.medio * 1.35, `respuesta ${a.medio} / ${b.medio} / ${c.medio}`);
    for (const q of [b, c]) { assert.ok(Math.abs(q.tope - a.tope) < 0.5, `el tope cambio: ${q.tope} contra ${a.tope}`); assert.ok(q.patina <= a.patina + 0.1, `patina ${q.patina} contra ${a.patina}`); }
  } finally { cfg.control = ctrl; }
});
test('concentracion: mover los dos sticks a un lado y al otro no arma un derrape (el acorde se cuenta en segundos de verdad)', async () => {
  const { inp } = await import('../src/core/input.js');
  volar('survival');
  for (const nivel of [0, 1, 2]) for (const [espera, sale] of [[60, false], [12, true]]) {
    cuadros(60);   // (que se desarme lo de la vuelta anterior)
    const mv = await enConcentracion(nivel, ({ run }) => {
      const cruza = (rol, lado, n) => { inp[rol] = 1; tecla('keydown', lado); cuadros(n); const m = run.mv; inp[rol] = 0; tecla('keyup', lado); return m; };
      cruza('rollL', 'KeyD', 4); cuadros(espera); return cruza('rollR', 'KeyA', 2);
    });
    assert.equal(mv === 'derrape', sale, `nivel ${nivel}, ${espera} cuadros entre los dos: ${mv}`);
  }
});
// (25/12, el autor: "los misiles que te tiran durante la concentracion te 'miran' y deberian detenerse en el tiempo"): el de la cola
// estaba atado a tu posicion y te copiaba en segundos de verdad
test('concentracion: el misil de la cola te sigue con el reloj del mundo, y sin ella igual que siempre', async () => {
  const { lanzarCola, pasoAim9 } = await import('../src/core/aim9.js'), { AIM9 } = await import('../src/data/tuning.js');
  const corre = rel => { const b = { x: 0, y: 10, vx: 30, vy: 0, spd: 80, pz: 12, rel }, m = lanzarCola({ x: 0, y: 10, z: 4 }, b); m.u = 0.95; let max = 0;
    pasoAim9(m, 1 / 60 / rel, b);
    for (let i = 0; i < 12; i++) { const x0 = m.x; b.x += 0.5; pasoAim9(m, 1 / 60 / rel, b); max = Math.max(max, Math.abs(m.x - x0)); if (m.fase !== 'guia') break; } return { max, m, b }; };
  const lento = corre(10); assert.ok(lento.max < 0.2, `con el mundo a 1/10 se corrio ${lento.max.toFixed(2)} m en un cuadro`);
  assert.equal(corre(1).m.ofx || 0, 0, 'sin concentracion no hay atraso');
  assert.ok(AIM9.COLA_ALCANZA > 0);
});
test('concentracion: en LAS ISLAS el misil queda en su lugar del mapa aunque vires, y despues te vuelve a buscar', async () => {
  const { girar, endereza, correr } = await import('../src/core/carril_lento.js');
  const enMapa = (o, yaw, pz) => { const d = o.z - pz; return [Math.sin(yaw) * d + Math.cos(yaw) * o.x, -Math.cos(yaw) * d + Math.sin(yaw) * o.x]; };
  const m = { x: 20, y: 5, z: 412, lat: 25, tipo: 'dart' }, cola = { tipo: 'aim9', modo: 'cola', fase: 'guia', x: 3, z: 5 }, a = enMapa(m, 0.3, 12);
  girar([m, cola], 0.5, { x: 0, pz: 12, lat: dx => Math.abs(dx) });
  const b = enMapa(m, 0.8, 12); assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6, `se corrio ${Math.hypot(a[0] - b[0], a[1] - b[1])} m`);
  assert.deepEqual([cola.x, cola.z], [3, 5]); assert.ok(m.lat > 100, 'no puede volver a buscarte'); assert.ok(m.desv);
  for (let i = 0; i < 60; i++) endereza([m], 1 / 60); assert.equal(m.desv, 0);
  const x = m.x; correr([m], 14); assert.equal(m.x, x - 14);
});

// (25/12, la niebla toma el color de cada cielo) SOLO el tono: con otro brillo taparia distinto y el tablero se leeria peor
test('NIEBLA: teñida con cualquier cielo conserva el brillo de cada gris', async () => {
  const { tinteNiebla, NIEBLA } = await import('../src/render/world.js'), { clima } = await import('../src/render/climas_nuevos.js'), { cfg } = await import('../src/core/state.js');
  const lin = v => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, lum = c => lin(c[0]) * 0.2126 + lin(c[1]) * 0.7152 + lin(c[2]) * 0.0722, era = cfg.sky;
  try {
    for (const sky of ['dusk', 'dawn', 'clear', 'sun', 'cloudy', 'storm', 'night', 'moon']) { cfg.sky = sky;
      for (const g of [[125, 141, 150], [107, 122, 131], [88, 103, 113]]) {
        const t = tinteNiebla(g, clima().b2, NIEBLA.tinte), d = Math.abs(lum(t) / lum(g) - 1);
        assert.ok(d < 0.015, `${sky}: ${g} → ${t} cambia el brillo ${(d * 100).toFixed(1)} %`); assert.notDeepEqual(t, g, sky + ': no tomo el color del cielo');
      } }
  } finally { cfg.sky = era; }
});

// (25/12, el autor: "el superetendard tenia vision del objetivo… pero al quererlo alcanzar con el minijuego dice que la distancia no es correcta hasta
// que realmente estuve a la distancia normal") LA CARTA DEL NEPTUNE ubica el blanco desde el arranque del tramo, no recien en la zona azul
test('CICLO, Super Etendard: con EL NEPTUNE el Exocet sale desde el arranque del tramo; sin la carta, recien ubicado; una carta, un blanco', () => {
  const busca = () => JSON.parse(w.__busca()), exo = () => JSON.parse(w.__exo());
  const tramo = (carta, f) => {
    w.__ciclo('supere', 'cycle'); hasta(() => estado() === 'play'); cuadros(20); w.__vidas(3); w.__alt(20);
    if (carta) w.__bancoDar('neptune');
    w.__dist(f * JSON.parse(w.__dist(1)).obj); cuadros(4);
    assert.ok(JSON.parse(w.__cicloRelevo()).dist < busca().z[0], 'la prueba va antes de la zona azul');
    const ub = busca().ub; tecla('keydown', 'KeyZ'); cuadros(4); tecla('keyup', 'KeyZ'); cuadros(4);
    return ub;
  };
  for (const f of [0.06, 0.15, 0.27]) {
    assert.equal(tramo(false, f), false, `sin la carta, al ${f * 100} % no esta ubicado`); assert.equal(estado(), 'play', 'sin la carta no se lanza');
    assert.equal(tramo(true, f), true, `con la carta, al ${f * 100} % ya esta ubicado`); assert.equal(estado(), 'pulso', `con la carta, al ${f * 100} % lanza`);
  }
  // …y desde ahi el misil llega: la combinacion, y volarlo derecho hasta el casco
  w.__pulsoTodo(); hasta(() => !!exo().exo, 300); assert.ok(exo().exo, 'el misil quedo en tus manos');
  hasta(() => { w.__exoPos(0, 5); return !exo().exo; }, 3600);
  assert.equal(exo().res, 'casco', 'el misil llega al buque desde el arranque del tramo');
  // UNA CARTA, UN BLANCO: el tramo que sigue vuelve a buscarse con el radar
  w.__ciclo('supere', 'cycle'); hasta(() => estado() === 'play'); w.__bancoDar('neptune'); cuadros(5); assert.ok(busca().ub);
  w.__blancoYa(); hasta(() => { if (estado() === 'banco') { w.__bancoAbrir(['vuelta']); cuadros(90); w.__bancoElegir(0); } return estado() === 'play'; }, 1200); cuadros(30);
  assert.equal(busca().ub, false, 'la carta ya se gasto en el blanco anterior');
});
// EL RASANTE COMO MINIJUEGO (25/12, RAS_JUEGO en data/tuning.js; en prueba)
test('rasante minijuego: errar lo termina, tres centros congelan, la aguja da vuelta en el lugar y sin tocar se termina solo', async () => {
  const L = await import('../src/core/ras_letras.js'), A = await import('../src/core/aguante.js'), { RAS_JUEGO: J } = await import('../src/data/tuning.js');
  const corre = (decide, tope = 60) => { const j = L.crea(7, 0.5), sig = []; let t = 0; while (t < tope) { const s = L.paso(j, 1 / 60, decide(j, t), 0.37); t += 1 / 60; if (s) sig.push(s); if (s === 'fin') break; } return { j, t, sig }; };
  const nadie = corre(() => false); assert.ok(nadie.sig.at(-1) === 'fin' && nadie.t > 6 && nadie.t < 13, `sin tocar dura ${nadie.t}`);
  const mal = corre(j => j.gracia <= 0 && !A.toca(j.f, j.sec, L.zona(j.ac)) && Math.round(j.t * 60) % 6 === 0); assert.ok(mal.t < 3, `errando siempre dura ${mal.t}`);
  const bien = corre(j => Math.abs(A.posAguja(j.f) - j.sec - L.zona(j.ac) / 2) < 0.04, 6); assert.ok(bien.sig.includes('congela'), 'tres centros no congelaron'); assert.equal(bien.j.n, J.LETRAS);
  const h = L.crea(7, 0.5); h.gracia = 0; h.hielo = 1; h.f = h.sec > 0.4 ? 0.02 : 0.98; h.fuera = 9; assert.equal(L.paso(h, 1 / 60, true, 0.5), 'erra'); assert.equal(h.n, J.LETRAS, 'congelada, errar no cuesta');
  const v = L.crea(7, 0.9); v.f = 0.2; v.sec = 0.6; const p0 = A.pos(v.f); L.daVuelta(v); L.paso(v, 1 / 60, false); assert.ok(A.pos(v.f) < p0 && p0 - A.pos(v.f) < 0.05, 'dio vuelta y no salto');
});
test('rasante minijuego: el avion vuela solo sin tocar una fragata, nada lo daña, y sin letras devuelve el mando subiendo', async () => {
  const ras = await import('../src/systems/rasante.js'), { run } = await import('../src/core/run.js'), { plane } = await import('../src/core/state.js'), { obstacles } = await import('../src/core/world.js'), { PZ } = await import('../src/render/ctx.js'), { MAST_CASCO } = await import('../src/systems/rasCorrida.js');
  volar('patria'); cuadros(30); const integ = run.integ; w.__rasLanzar(7); cuadros(1); assert.ok(ras.juego() && run.rj, 'no arranco el minijuego');
  let toco = 0, i = 0; const vistos = new Set();
  for (; i < 60 * 14 && ras.active(); i++) { cuadros(1); for (const o of obstacles) if (o.type === 'mast' && !vistos.has(o) && o.z <= PZ + 1.5) { vistos.add(o); if (o.z > PZ - 20 && plane.y < 6.5 && Math.abs(plane.x - o.x) < MAST_CASCO) toco++; } }
  assert.ok(!ras.active(), 'sin tocar la aguja no se termino'); assert.equal(estado(), 'play'); assert.equal(toco, 0); assert.ok(run.integ >= integ, 'lo dañaron');
  const y0 = plane.y; cuadros(35); assert.ok(plane.y > y0 + 3, `no subio al devolver el mando: ${y0} → ${plane.y}`); assert.equal(run.rj, null);
});
// (25/12, el autor, por la ola gigante en el RASANTE: "También la salta solo")
test('rasante minijuego: la ola gigante la salta solo, sin tocarla', async () => {
  const ras = await import('../src/systems/rasante.js'), { run } = await import('../src/core/run.js'), { plane } = await import('../src/core/state.js'), { PZ } = await import('../src/render/ctx.js'), { obstacles } = await import('../src/core/world.js'), { olaBump } = await import('../src/core/sea.js');
  for (const vel of [45, 75, 105]) {
  volar('patria'); cuadros(30); w.__rasLanzar(7); cuadros(1); assert.ok(ras.juego() && run.rj, 'no arranco el minijuego');
  obstacles.length = 0; w.__olaGigante(PZ + 520); const o = obstacles.find(q => q.kind === 'gigante'); let alto = 0, margen = 99;
  for (let i = 0; i < 60 * 16 && o.z > PZ - 30; i++) { run.rj && (run.rj.n = Math.max(run.rj.n, 6), run.rj.fuera = 0); run.spd = vel; cuadros(1); assert.equal(estado(), 'play', `lo trago a z ${o.z.toFixed(0)} con y ${plane.y.toFixed(1)}`);
    alto = Math.max(alto, plane.y); if (Math.abs(o.z - PZ) < 3) margen = Math.min(margen, plane.y - olaBump(o, plane.x - o.x, 0)); }
  assert.ok(o.z <= PZ, 'la ola no llego'); assert.ok(alto > o.h * 0.9 && margen > 1.2, `alto ${alto.toFixed(1)}, ola ${o.h.toFixed(1)}, margen ${margen.toFixed(1)}`);
  assert.ok(ras.active(), 'se corto el minijuego antes de la ola'); console.log('GIG', vel, alto.toFixed(1), o.h.toFixed(1), margen.toFixed(1));
  }
});

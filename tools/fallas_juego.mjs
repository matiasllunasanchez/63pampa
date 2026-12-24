// LAS FALLAS A LO LARGO DEL VUELO, EN EL JUEGO (23/12/2026): el juego entero en Node, como tools/regresion.mjs. Los dados y los momentos, puros, en
// tools/fallas_momento.mjs.   node --test tools/fallas_juego.mjs   (LARGO=1: ademas vuela de corrido y mide cuando aparecen)
import './shim_dom.mjs';
import { cuadros, tecla } from './shim_dom.mjs';
import { test } from 'node:test';
import assert from 'node:assert/strict';
const w = globalThis, callar = ['error', 'warn', 'log'].map(k => [k, console[k]]);
for (const [k] of callar) console[k] = () => {};
await import('../src/game.js');
for (const [k, f] of callar) console[k] = f;
const { plane } = await import('../src/core/state.js'), { run } = await import('../src/core/run.js'), { cfg } = await import('../src/core/state.js'), { missiles } = await import('../src/core/world.js');
const { alMando } = await import('../src/core/squad.js'), { MOMENTO } = await import('../src/data/fallas_momento.js'), chancha = await import('../src/systems/chancha.js');
const { estadoAvion } = await import('../src/data/fallas.js');
const ARRANQUE = cfg.start, estado = () => JSON.parse(w.__despdbg()).st, F = () => JSON.parse(w.__fallasPend());
const hasta = (f, max = 3600, cada) => { for (let i = 0; i < max; i++) { if (f()) return i; if (cada) cada(i); cuadros(1); } return -1; };
const sano = (y = 60) => { w.__alt(y); run.integ = 100; run.fuel = 100; run.escudo = 1; };
const volar = (n = 5) => { w.__ciclo('sky', 'survival'); assert.notEqual(hasta(() => estado() === 'play'), -1); cuadros(5); assert.notEqual(hasta(() => !run.tierra, 900, () => sano()), -1, 'la escena del despegue no termino'); cuadros(2);
  run.squad = run.lives = n; run.orden = [...Array(n).keys()]; run.enBase = []; run.tierra = null; run.fallasFlota = Array.from({ length: n }, () => ({})); run.fallasAlerta = null; for (let i = 0; i < 8; i++) w.__fallasPend([], i); };
const cartas = i => { if (i % 20 === 0 && estado() === 'banco') { tecla('keydown', 'Enter'); cuadros(1); tecla('keyup', 'Enter'); } };
const calma = (max, f) => hasta(f, max, i => { sano(); missiles.length = 0; cartas(i); });
const pone = (n, id, g, cuando = 'vuelo', en = 0) => w.__fallasPend([{ id, g, cuando, t: F().reloj + en }], n);

test('el que espera y falla: avisa, se va solo al taller y el que vuela sigue', () => {
  volar(); pone(2, 'canon', 2);
  assert.notEqual(calma(1200, () => (run.enBase || []).some(b => b.n === 2)), -1, 'nunca se fue');
  assert.deepEqual(run.fallasFlota[2], { canon: 2 }); assert.deepEqual(run.orden, [0, 1, 3, 4]); assert.equal(run.lives, 4); assert.equal(alMando(run), 0);
  assert.equal(run.fallasAlerta[0].n, 2); assert.ok(!run.fallasAlerta[0].solo); assert.ok(run.fallasAlerta[0].son, 'sin su sonido');
});
test('nunca dos avisos juntos: dos fallas a la vez salen separadas', () => {
  volar(); pone(1, 'canon', 1); pone(3, 'bombas', 1);
  const base = () => (run.enBase || []).length; assert.notEqual(calma(1200, () => base() === 1), -1); const a = F().reloj;
  assert.notEqual(calma(2400, () => base() === 2), -1); assert.ok(F().reloj - a >= MOMENTO.SEPARA - 0.2, `a los ${F().reloj - a} s`);
});
test('el que vuela: la falla aparece y sigue volando; con un misil en el aire, espera', () => {
  volar(); pone(0, 'altimetro', 2);
  hasta(() => false, 120, () => { sano(); if (!missiles.length) missiles.push({ x: 300, y: 200, z: 400, vx: 0, vy: 0, vz: 0, t: 0, tipo: 'prueba', done: false }); missiles[0].z = 400; });
  assert.deepEqual(run.fallasFlota[0], {}, 'aparecio con un misil en el aire');
  assert.notEqual(calma(1200, () => run.fallasFlota[0].altimetro), -1); assert.equal(run.fallasFlota[0].altimetro, 2); assert.equal(run.lives, 5); assert.equal(alMando(run), 0);
});
test('el ultimo avion: la SONDA ROTA queda en CARGA LENTA; y el unico que cubre a uno muy roto no se va', () => {
  volar(1); pone(0, 'reabast', 3); assert.notEqual(calma(1200, () => run.fallasFlota[0].reabast), -1); assert.equal(run.fallasFlota[0].reabast, 1);
  volar(2); run.fallasFlota[0] = { reabast: 3 }; pone(1, 'bombas', 3); assert.notEqual(calma(1200, () => run.fallasFlota[1].bombas), -1);
  assert.equal(run.fallasFlota[1].bombas, 1); assert.equal(run.lives, 2); assert.deepEqual(run.orden, [0, 1]);
});
test('la sonda: al que vuela, al cargar; a los que esperan, cuando la Chancha se va', () => {
  const antes = () => assert.deepEqual([run.fallasFlota[0], run.fallasFlota[3]], [{}, {}], 'antes de cargar');
  const vuela = () => { missiles.length = 0; run.integ = 100; run.fuel = Math.min(run.fuel, 60); run.spd = Math.min(run.spd, 60); const s = chancha.snapshot(); if (s && s.fase === 'cita') w.__chaput(s.bx, s.by); else w.__alt(60); };
  // (si la linea del radar toca cerca, la Chancha se despide antes de llegar: sin carga no hay falla, y se prueba con otro vuelo)
  let cita = false;
  for (let v = 0; v < 15 && !cita; v++) {
    volar(); pone(0, 'reabast', 2, 'chancha', 900); pone(3, 'reabast', 3, 'chancha', 900); hasta(() => false, 300, () => sano()); antes();
    chancha.resetChancha(); chancha.cargar(); w.__chaput(0, 60);
    assert.equal(chancha.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 99, minT: 0, siempre: true, kmh: 300 }), 'ok');
    hasta(() => { const s = chancha.snapshot(); antes(); return !s || s.fase !== 'eta'; }, 1500, vuela);
    cita = (chancha.snapshot() || {}).fase === 'cita';
  }
  assert.ok(cita, 'la Chancha no llego nunca');
  assert.notEqual(hasta(() => { if (run.fallasFlota[0].reabast) return true; antes(); return false; }, 1500, vuela), -1, 'cargando no se le rompio');
  assert.ok(chancha.activa(), 'tenia que ser en la cita'); assert.deepEqual(run.fallasFlota[3], {}, 'el que espera, despues');
  assert.notEqual(calma(3600, () => run.fallasFlota[3].reabast === 3), -1, 'el que espera no fallo nunca'); assert.ok(!chancha.activa());
});
test('el que cae no guarda la falla para el que vuelve; el reparado vuelve sin nada escondido', () => {
  volar(); pone(4, 'canon', 3, 'vuelo', 500); run.orden = [0, 1, 2, 3]; run.lives = 4; calma(30, () => false); assert.deepEqual(F().pend[4], []);
  pone(3, 'canon', 3, 'vuelo', 900); run.orden = [0, 1, 2]; run.lives = 3; run.enBase = [{ n: 3, t: 0.2 }]; calma(60, () => run.orden.includes(3)); assert.ok(run.orden.includes(3)); assert.deepEqual(F().pend[3], []);
});
test('EL DESPEGUE: cada falla con su humo y su marca en el mismo cuadro; nadie se cruza; la cuenta cierra', () => {
  const vistas = {}; let con = 0, varios = 0; const H = [];
  for (let k = 0; k < 500 && (con < 6 || varios < 2 || ['quieta', 'rueda', 'alto', 'aire'].some(f => !(vistas[f] >= 2))); k++) {
    cfg.start = ARRANQUE; w.__ciclo('sky', 'survival', true); assert.notEqual(hasta(() => estado() === 'takeoff', 600), -1); cuadros(2);
    const z = F().tierra; if (!z) continue; if (con >= 6 && !(varios < 2 && z.ns.length > 1) && !Object.values(z.forma).some(f => !(vistas[f] >= 2))) continue;
    con++; if (z.ns.length > 1) varios++; for (const n of z.ns) vistas[z.forma[n]] = (vistas[z.forma[n]] || 0) + 1;
    const n0 = run.squad, marco = {}, dx0 = {}, falla0 = run.fallasFlota.map(f => Object.values(f).some(g => g > 0)); assert.ok(!z.ns.includes(0));
    for (const n of z.ns) assert.ok(falla0[n], 'el que humea no es el fallado');
    let fin = 0, cuadro = 0; const enPlay = [];
    const mira = () => {
      cuadro++; const q = F().tierra, al = run.fallasAlerta || [];
      if (estado() === 'takeoff') assert.ok(al.every(a => z.ns.includes(a.n)), 'se marco uno que no humea');
      if (!q) return; if (estado() === 'play') enPlay.push(1);
      for (const n of q.ns) {
        // LA MARCA Y LA BOCANADA: o las dos o ninguna, y con el mismo reloj; y la marca ya se ve (t <= run.t)
        assert.equal(q.marcas[n] === undefined, q.bocanadas[n] === undefined, `cuadro ${cuadro}: una sin la otra`);
        if (q.marcas[n] === undefined) { assert.ok(!al.some(a => a.n === n)); assert.ok(run.orden.includes(n)); continue; }
        assert.equal(q.marcas[n], q.bocanadas[n]);
        if (marco[n] === undefined) { marco[n] = estado() + (run.dist > 0.01 ? '' : ' quieto'); const a = al.find(x => x.n === n); assert.ok(a && a.t <= run.t && a.t === q.marcas[n], 'la barra no lo muestra ya'); assert.ok(run.enBase.some(b => b.n === n)); assert.ok(!run.orden.includes(n)); }
        const p = q.pos[n], d = p.x - plane.x; if (dx0[n] !== undefined) assert.ok(Math.abs(d) >= Math.abs(dx0[n]) - 0.6 && Math.sign(d) === Math.sign(dx0[n]), 'fue para el medio'); dx0[n] = d; assert.ok(p.y >= 0.75, 'se cayo');
      }
      const N = q.orden.slice(1).filter(n => q.pos[n]);
      for (const a of q.ns) for (const b of N) if (b !== a && q.pos[a].z > 3.8 && q.pos[b].z > 3.8 && Math.abs(q.pos[a].x - q.pos[b].x) < 4 && Math.abs(q.pos[a].y - q.pos[b].y) < 2.5) { const adel = q.orden.indexOf(b) < q.orden.indexOf(a); assert.ok((q.pos[b].z - q.pos[a].z) * (adel ? 1 : -1) > 0, `se cruzaron ${a} (${q.forma[a]}) y ${b}`); }
      assert.equal(run.lives + (run.enBase || []).length, n0); assert.equal(run.orden.length, run.lives); assert.equal(alMando(run), 0);
    };
    hasta(() => false, 175, mira); tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft');
    const i = hasta(() => estado() === 'play', 3600, mira); tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft'); assert.notEqual(i, -1);
    hasta(() => !F().tierra, 400, () => { sano(); mira(); }); mira();
    assert.equal(F().tierra, null, 'la escena no termino');
    for (const n of z.ns) { const f = z.forma[n]; assert.ok(marco[n], 'no se marco'); assert.equal(marco[n], f === 'quieta' ? 'takeoff quieto' : f === 'aire' ? 'play' : 'takeoff', f); }
    assert.deepEqual((run.enBase || []).map(b => b.n).sort(), z.ns.slice().sort()); H.push(z.ns.map(n => z.forma[n]).join('+'));
  }
  console.log('DESPEGUES', H.join(' | '), JSON.stringify(vistas)); for (const f of ['quieta', 'rueda', 'alto', 'aire']) assert.ok(vistas[f] >= 2, 'no salio ' + f);
});
test('en el TUTORIAL no hay nada escondido', () => { w.__tutorial(0, 0); cuadros(60); assert.ok(!F().pend.some(p => p && p.length)); assert.equal(F().tierra, null); });

if (process.env.LARGO) test('volando de corrido: cuando aparecen', () => {
  w.__trailerInmortal = true; let caidos = 0; const T = [], esp = []; let total = 0, puestas = 0;
  for (let v = 0; v < +process.env.LARGO; v++) {
    do { w.__ciclo('sky', 'survival'); assert.notEqual(hasta(() => estado() === 'play'), -1); cuadros(2); } while (F().pend.flat().length < 3);
    let prev = F(); const p0 = prev.pend.flatMap((p, n) => (p || []).map(q => ({ ...q, n }))); puestas += p0.length; const dado = new Map(p0.map(q => [q.n + q.id, q.t]));
    for (let i = 0; i < 60 * 330; i++) { if (i % 6 === 0) sano(); cartas(i);
      cuadros(1); if (i % 15) continue; const a = F();
      for (const [k, t] of dado) if (!a.pend[+k[0]]?.some(q => q.id === k.slice(1))) { dado.delete(k); if (!run.fallasFlota[+k[0]]?.[k.slice(1)]) { caidos++; continue; } T.push(a.reloj); esp.push(a.reloj - t); total++; } if (!dado.size) break; }
  }
  T.sort((a, b) => a - b); esp.sort((a, b) => a - b); const h = [0, 35, 60, 120, 180, 240, 300, 999];
  console.log('escondidas', puestas, 'aparecieron', total, 'perdidas con su avion', caidos, '|', h.slice(1).map((b, i) => `${h[i]}-${b}s: ${T.filter(t => t >= h[i] && t < b).length}`).join(' · '), '| demora por esperar calma: mediana', esp[esp.length >> 1]?.toFixed(1), 'peor', esp[esp.length - 1]?.toFixed(1), '| al final', estado(), F().reloj, JSON.stringify(F().pend));
});

test('FALLA EL QUE VOLAS: la bocanada y la lengüeta de SU reloj, en el mismo cuadro; no pisa a nadie y se va', async () => {
  const hud = await import('../src/render/hud.js');
  for (const [id, reloj] of [['reabast', 'nafta'], ['bombas', 'rack'], ['canon', 'canon'], ['altimetro', 'alt']]) {
    volar(); pone(0, id, 2); let antes = 0;
    assert.notEqual(calma(1200, () => { if (run.humoMio) return true; antes += hud.cajasHud().some(b => b.id === 'fallaReloj') ? 1 : 0; return false; }), -1, id + ': sin humo');
    assert.equal(run.fallasFlota[0][id], 2); assert.equal(antes, 0, 'la lengüeta salio antes que el humo');
    let vista = 0, ultimo = 0;
    for (let i = 0; i < 330; i++) { sano(60 - (i < 60 ? i * 0.7 : 42)); missiles.length = 0;
      const c = hud.cajasHud().filter(b => b.w > 0 && b.h > 0), l = c.find(b => b.id === 'fallaReloj');
      if (run.humoMio) for (const q of run.humoMio.p) assert.ok(q.z > 8 && q.y < plane.y + 0.5, 'humo encima de la mira o del lente');
      if (l) { vista++; ultimo = i; const z = hud.zonaHud(reloj); assert.equal(Math.round(l.x), Math.round(z.x), id + ': en otro reloj'); assert.ok(l.x + l.w <= 320.5);
        for (const b of c) if (b !== l) assert.ok(Math.min(b.x + b.w, l.x + l.w) - Math.max(b.x, l.x) <= 1 || Math.min(b.y + b.h, l.y + l.h) - Math.max(b.y, l.y) <= 1, `${id}: pisa ${b.id}`); }
      cuadros(1); }
    assert.ok(vista > 90, `${id}: se vio ${vista} cuadros`); assert.ok(ultimo < 329, 'no se fue'); assert.equal(run.humoMio, null, 'el humo no termino');
  }
});

// LAS FALLAS A LO LARGO DEL VUELO (23/12/2026): tests y medicion en Node. `node --test tools/fallas_momento.mjs` · con MEDIR=1 imprime las tablas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { tirarFallas, FALLAS_K, estadoAvion, MAX_FALLAS } from '../src/data/fallas.js';
import { MOMENTO as M, repartirSalida, tirarSalida, juntas, toca, aparece, FALLAS_DOS } from '../src/data/fallas_momento.js';

export const azar = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** LO DE ANTES, copiado de game.js tirarFlota + acotarFlota (0.32.1), para comparar contra lo mismo. */
function deAntes(F0, n, rnd, k) {
  const F = F0.map(f => ({ ...f })), antes = F0.map(f => ({ ...f }));
  for (let i = 0; i < n; i++) F[i] = tirarFallas(F[i] || {}, rnd, k);
  if (n > 3) return F;
  const nueva = i => Object.keys(F[i] || {}).some(id => (F[i][id] || 0) > ((antes[i] || {})[id] || 0));
  if (n === 1) { if (!nueva(0)) return F; const f = F[0], id = Object.keys(f).find(q => (f[q] || 0) > ((antes[0] || {})[q] || 0)); F[0] = { ...(antes[0] || {}) }; if (!F[0][id]) F[0][id] = 1; return F; }
  const tope = rnd() < FALLAS_DOS ? 2 : 1; let c = 0;
  for (let i = 0; i < n; i++) if (nueva(i) && ++c > tope) F[i] = { ...(antes[i] || {}) };
  return F;
}
const K = { comun: FALLAS_K.ESCALA, a4: Math.min(FALLAS_K.TOPE_K, 1.3 * FALLAS_K.ESCALA) };

test('los dados son los de antes: misma semilla, mismas fallas, con 1 a 8 aviones y con lo que ya traian', () => {
  for (let n = 1; n <= 8; n++) for (let s = 1; s <= 1500; s++) {
    const traia = Array.from({ length: n }, (_, i) => ((s + i) % 7 === 0 ? { canon: 1 } : (s + i) % 11 === 0 ? { bombas: 2, reabast: 1 } : {}));
    assert.deepEqual(tirarSalida(traia, n, { rnd: azar(s), k: K.a4 }), deAntes(traia, n, azar(s), K.a4));
  }
});
test('juntando lo que se ve y lo escondido da exactamente la tirada; nada se pierde ni se agrega', () => {
  for (let n = 1; n <= 8; n++) for (let s = 1; s <= 1500; s++) {
    const r = repartirSalida([], [], n, { rnd: azar(s), k: K.a4, inicio: true }), f = tirarSalida([], n, { rnd: azar(s), k: K.a4 });
    for (let i = 0; i < n; i++) assert.deepEqual(Object.fromEntries(Object.entries(juntas(r.vis[i], r.pend[i])).sort()), Object.fromEntries(Object.entries(f[i]).sort()));
  }
});
test('el que vuela nunca queda en la pista, y sin arranque no queda nadie', () => {
  let alguno = 0;
  for (let s = 1; s <= 4000; s++) {
    const a = repartirSalida([], [], 5, { rnd: azar(s), k: K.a4, inicio: true, lider: 2 }); assert.ok(!a.pista.includes(2)); alguno += a.pista.length;
    assert.deepEqual(repartirSalida([], [], 5, { rnd: azar(s), k: K.a4 }).pista, []);
    for (const i of a.pista) assert.ok(estadoAvion(a.vis[i]) !== 'bien' && !a.pend[i].length);
    a.vis.forEach((v, i) => { if (!a.pista.includes(i)) assert.equal(estadoAvion(v), 'bien', 'escondida hasta su momento'); });
  }
  assert.ok(alguno > 500);
});
test('la sonda, al cargar; las otras, por reloj; y si no cargo nunca, en CHANCHA_T', () => {
  const pend = [[{ id: 'reabast', g: 2, cuando: 'chancha', t: 300 }], [{ id: 'canon', g: 1, cuando: 'vuelo', t: 50 }], []];
  assert.equal(toca(pend, 49), null);
  assert.equal(toca(pend, 50).n, 1);
  assert.equal(toca(pend, 50, { vuela: 0, carga: n => n === 0 }).n, 0, 'primero el que vuela');
  assert.equal(toca(pend, 20, { carga: n => n === 1 }), null, 'cargar no apura al cañon');
  assert.equal(toca(pend, 300, { valen: [0] }).p.id, 'reabast');
  assert.equal(toca(pend, 60, { valen: [0, 2] }), null, 'el que no esta en la fila, no');
});
test('el ultimo avion: solo una menor, sin bajar lo que ya tenia; nunca mas de dos', () => {
  assert.deepEqual(aparece({}, { id: 'reabast', g: 3 }, true), { reabast: 1 });
  assert.deepEqual(aparece({ canon: 2 }, { id: 'canon', g: 3 }, true), { canon: 2 });
  assert.deepEqual(aparece({}, { id: 'reabast', g: 3 }), { reabast: 3 });
  assert.equal(Object.keys(aparece({ canon: 2, bombas: 1 }, { id: 'reabast', g: 3 })).length, MAX_FALLAS);
});
test('blanco nuevo del CICLO: lo escondido sigue con su momento y no se repite', () => {
  for (let s = 1; s <= 3000; s++) {
    const a = repartirSalida([], [], 5, { rnd: azar(s), k: K.a4 }), b = repartirSalida(a.vis, a.pend, 5, { rnd: azar(s + 9999), k: K.a4, reloj: 100 });
    for (let i = 0; i < 5; i++) { for (const p of b.pend[i]) { const o = a.pend[i].find(q => q.id === p.id); if (o) assert.equal(p.t, o.t); else assert.ok(p.t >= 100 + M.PRONTO_T[0]); }
      assert.equal(new Set(b.pend[i].map(p => p.id)).size, b.pend[i].length); assert.ok(Object.keys(juntas(b.vis[i], b.pend[i])).length <= MAX_FALLAS); }
  }
});

if (process.env.MEDIR) {
  const N = 200000, linea = a => console.log(a.join(' | '));
  linea(['escuadrilla', 'avion', 'fallados por vuelo ANTES', 'DESPUES', 'vuelos con 0/1/2/3+ antes', 'despues']);
  for (const [av, k] of Object.entries(K)) for (const n of [1, 3, 5, 8]) {
    const c = [0, 0], h = [[0, 0, 0, 0], [0, 0, 0, 0]], ra = azar(11), rd = azar(77);
    for (let s = 0; s < N; s++) { const A = deAntes(Array.from({ length: n }, () => ({})), n, ra, k), r = repartirSalida([], [], n, { rnd: rd, k, inicio: true });
      [A, r.vis.map((v, i) => juntas(v, r.pend[i]))].forEach((F, q) => { const m = F.filter(f => estadoAvion(f) !== 'bien').length; c[q] += m; h[q][Math.min(3, m)]++; }); }
    linea([n, av, (c[0] / N).toFixed(3), (c[1] / N).toFixed(3), h[0].map(x => (100 * x / N).toFixed(1)).join('/'), h[1].map(x => (100 * x / N).toFixed(1)).join('/')]);
  }
  // CUANDO aparece cada falla: vuelo de 5 A-4, cargando a los 120 s o sin cargar
  for (const [t, ch] of [['carga a los 120 s', 120], ['no carga nunca', 1e9]]) {
    const b = {}, orden = ['en la pista', '12-35 s', '35-60 s', '60-120 s', '120-180 s', '180-240 s', '240-300 s']; let tot = 0; const r0 = azar(5);
    for (let s = 0; s < 60000; s++) { const r = repartirSalida([], [], 5, { rnd: r0, k: K.a4, inicio: true });
      r.pista.forEach(i => { const m = Object.keys(r.vis[i]).length; b['en la pista'] = (b['en la pista'] || 0) + m; tot += m; });
      r.pend.flat().forEach(p => { const x = p.cuando === 'chancha' ? Math.min(ch, p.t) : p.t, q = p.cuando === 'chancha' && ch < 1e9 ? 'al cargar' : x < 35 ? orden[1] : x < 60 ? orden[2] : x < 120 ? orden[3] : x < 180 ? orden[4] : x <= 240 ? orden[5] : orden[6]; b[q] = (b[q] || 0) + 1; tot++; }); }
    console.log(t + ': ' + Object.entries(b).sort((x, y) => orden.indexOf(x[0]) - orden.indexOf(y[0])).map(([q, v]) => q + ' ' + (100 * v / tot).toFixed(0) + '%').join(' · '));
  }
}

test('LA PISTA: el que tose rodando pierde contra los demas, no se adelanta y termina parado', async () => {
  const { pasoSeQueda, desfaseTos, ordenPista, EN_TIERRA } = await import('../src/data/fallas_momento.js');
  assert.deepEqual(ordenPista([0, 1, 2, 3, 4], [1, 4]), [0, 2, 3, 4, 1]); assert.deepEqual(ordenPista([0, 1, 2, 3, 4], [1, 4], { 1: 'quieta', 4: 'aire' }), [0, 4, 2, 3, 1]);
  assert.ok(desfaseTos(6, 7) <= EN_TIERRA.DESFASE_MAX + 1e-9);
  for (const suelta of [false, true]) {   // (suelta: el jugador deja el gas despues)
    const u = { v: 14, atras: 0, tau: 0 }; let spd = 14, ant = 0;
    for (let i = 0; i < 60 * 8; i++) { const acc = suelta && i > 30 ? -3 : spd < 78 ? 37 : 0; spd = Math.max(6, spd + acc / 60); pasoSeQueda(u, 1 / 60, spd, acc); assert.ok(u.atras >= ant); ant = u.atras; }
    assert.equal(u.v, 0); assert.ok(u.atras > 20);
  }
});

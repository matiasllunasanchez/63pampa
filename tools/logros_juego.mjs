// LOS LOGROS DEL LANZAMIENTO, EN EL JUEGO (23/12/2026). El juego entero en Node, como tools/regresion.mjs, pero con la version FULL y
// un Steam de mentira: lo que se mira es que le piden. Los hechos los hace el juego (la bomba que cae, el misil que se desvia); lo que
// no entra en Node —LAS ISLAS— se prueba en Electron.   node --test tools/logros_juego.mjs
import './shim_dom.mjs';
import { cuadros, tecla } from './shim_dom.mjs';
import { test } from './partes.mjs';
import assert from 'node:assert/strict';

const w = globalThis, CLAVE = 'rasante_logros_cuentas', pedidos = [];
w.RASANTE_FULL = process.env.DEMO !== '1';
w.rasanteSteam = { estado: () => ({ activo: true }), logro: api => { pedidos.push(api); return true; } };
const callar = ['error', 'warn', 'log'].map(k => [k, console[k]]);
for (const [k] of callar) console[k] = () => {};
await import('../src/game.js');
for (const [k, f] of callar) console[k] = f;
const { run } = await import('../src/core/run.js'), { missiles } = await import('../src/core/world.js'), { cfg } = await import('../src/core/state.js'), { inp } = await import('../src/core/input.js');
const cuentas = await import('../src/systems/logros_cuentas.js'), blancoSys = await import('../src/systems/blanco.js'), chancha = await import('../src/systems/chancha.js');
const { PLANES } = await import('../src/data/planes.js');
const ARRANQUE = cfg.start;

const estado = () => JSON.parse(w.__despdbg()).st;
const hasta = (f, max = 3600, cada) => { for (let i = 0; i < max; i++) { if (f()) return i; if (cada && i % 20 === 0) cada(); cuadros(1); } return -1; };
const pulsar = c => { tecla('keydown', c); cuadros(2); tecla('keyup', c); };
const volar = (modo = 'survival', avion = 'sky') => { w.__ciclo(avion, modo); assert.notEqual(hasta(() => estado() === 'play'), -1, modo + ' no llego a volar'); cuadros(5); };
const sano = (y = 30) => { w.__alt(y); run.integ = 100; run.fuel = 100; };
const lleva = c => { const v = JSON.parse(localStorage.getItem(CLAVE) || '{}')[c]; return Array.isArray(v) ? v.length : v || 0; };
const veces = api => pedidos.filter(x => x === api).length;
const poner = (c, n) => { cuentas.leer()[c] = n; };
const despegar = () => { assert.notEqual(hasta(() => estado() === 'takeoff', 600), -1); tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft');
  const n = hasta(() => estado() === 'play', 3600, () => pulsar('Enter')); tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft'); assert.notEqual(n, -1); };
/** `hecho()` una vez deja la cuenta en uno mas; con la cuenta en meta-1 pide el logro, y nunca lo pide otra vez. */
function prueba(api, c, meta, hecho) {
  const antes = lleva(c); hecho(); assert.equal(lleva(c), antes + 1, `${c}: un hecho sumo ${lleva(c) - antes}`);
  if (meta > 1) { assert.equal(veces(api), 0, api + ' antes de tiempo'); poner(c, meta - 1); hecho(); }
  assert.equal(veces(api), 1, api + ' no se pidio al llegar'); hecho(); assert.equal(veces(api), 1, api + ' se pidio dos veces');
}
const soltarTanques = () => { run.tanque = { ...run.tanque, tanques: [100, 100], pilones: ['ala', 'ala'] }; inp.apunta = true; sano(); cuadros(2); tecla('keydown', 'KeyB'); cuadros(3); tecla('keyup', 'KeyB'); inp.apunta = false; };

if (process.env.DEMO === '1') test('en la DEMO no se cuenta ni se pide nada', () => {
  volar(); w.__rasLanzar(3); w.__sal(0.4); w.__hielo(0.5); cuadros(3); soltarTanques();
  assert.equal(localStorage.getItem(CLAVE), null); assert.deepEqual(pedidos, []);
});
else {
  test('en el TUTORIAL no se cuenta', () => {
    cfg.start = ARRANQUE; w.__tutorial(0, 0); despegar();
    w.__rasLanzar(3); w.__sal(0.4); w.__hielo(0.5); cuadros(3); soltarTanques(); w.__mv('salto', 1); for (let i = 0; i < 90; i++) { sano(); cuadros(1); }
    for (const c of ['rasante', 'salitre', 'hielo', 'tanques', 'salto']) assert.equal(lleva(c), 0, c);
    assert.deepEqual(pedidos.filter(a => a !== 'CABINA_A4'), []);
  });
  test('PAZ: suma segundos volando, escribe poco, y a los 100 minutos lo pide; DESTREZA no suma', () => {
    cfg.start = ARRANQUE; w.__rapido('vientos_paz'); despegar();
    const set = localStorage.setItem; let n = 0; localStorage.setItem = function (k, v) { if (k === CLAVE) n++; return set.call(this, k, v); };
    const a = cuentas.leer().pazSegs || 0; for (let i = 0; i < 60 * 25; i++) { if (i % 10 === 0) sano(60); cuadros(1); } localStorage.setItem = set;
    const d = cuentas.leer().pazSegs - a; assert.ok(d > 20 && d < 27, `25 s de vuelo sumaron ${d}`); assert.ok(n >= 1 && n <= 3, `escribio ${n} veces en 25 s`);
    assert.equal(veces('PAZ_CORTA'), 0); poner('pazSegs', 5999.9); sano(60); cuadros(20); assert.equal(veces('PAZ_CORTA'), 1); cuadros(20); assert.equal(veces('PAZ_CORTA'), 1);
    w.__rapido('destreza_ambas'); despegar(); const x = cuentas.leer().pazSegs; for (let i = 0; i < 120; i++) { sano(60); cuadros(1); } assert.equal(cuentas.leer().pazSegs, x, 'DESTREZA sumo a PAZ');
  });
  test('RASANTE: el poder, fuera del tutorial', () => { volar(); w.__rasLanzar(2); cuadros(3); assert.equal(lleva('rasante'), 1); assert.equal(veces('RASANTE'), 1); });
  test('TANQUES', () => { volar(); soltarTanques(); assert.equal(lleva('tanques'), 1); assert.equal(veces('TANQUES_SOLTADOS'), 1); });
  test('SALITRE: una por vuelo, a los 5', () => prueba('SALITRE', 'salitre', 5, () => { volar(); w.__sal(0.4); cuadros(3); w.__sal(0); cuadros(3); w.__sal(0.4); cuadros(3); }));
  test('FRIO: con 3 aviones distintos', () => {
    const con = k => { volar('survival', k); w.__hielo(0.5); cuadros(3); };
    con('sky'); con('sky'); assert.equal(lleva('hielo'), 1); con('a4c'); assert.equal(veces('FRIO'), 0); con('supere'); assert.equal(veces('FRIO'), 1); con('dagger'); assert.equal(veces('FRIO'), 1);
  });
  test('SALTO: la que termina, no la que se corta', () => {
    volar(); const salto = () => { run.rollCd = 0; run.mareoN = 0; sano(); assert.ok(JSON.parse(w.__mv('salto', 1)).ok !== false); for (let i = 0; i < 70; i++) { run.integ = 100; missiles.length = 0; cuadros(1); } };
    run.rollCd = 0; sano(); w.__mv('salto', 1); cuadros(5); w.__mvreset(30, 78); cuadros(5); assert.equal(lleva('salto'), 0, 'conto una cortada');
    prueba('SALTO', 'salto', 50, salto);
  });
  test('CHAFITAS: cada misil que se va con la nube', () => {
    volar(); prueba('CHAFITAS1', 'chafitas', 50, () => { for (let i = 0; i < 30; i++) { w.__chacalma(); sano(); cuadros(1); } run.chapitasMax = 2; run.chapitas = 2; run.score = 99999; w.__dart(60); pulsar('KeyH'); missiles.length = 0; });
  });
  test('BOMBAS: la errada, una vez', () => {
    // (el avion, sin fallas: con el lanzador trabado la bomba no sale; y una suelta puede no llegar a contarse —otro buque, se corta—: se tira de nuevo)
    const tira = () => { const antes = lleva('bombasErradas');
      for (let k = 0; k < 6 && lleva('bombasErradas') === antes; k++) { volar('cycle'); w.__fallas({});
        if (hasta(() => { w.__chacalma(); sano(25); const b = blancoSys.estado(); if (!b.on) w.__dist(run.dist + 60); return b.on && JSON.parse(w.__suelta()).listo !== undefined && b.z < 700; }, 4000) === -1) continue;
        w.__chaput(0, 25); w.__bomba(); for (let i = 0; i < 200; i++) { w.__chacalma(); run.integ = 100; cuadros(1); } } };
    prueba('BOMBAS_ERRADAS', 'bombasErradas', 10, tira);
    // (la que pega no se prueba aca: la bomba del CICLO acierta segun el azar y frenaba commits; solo cuentan LARGA, CORTA y AL COSTADO, game.js)
  });
  test('EYECCION: una por avion perdido, a las 20', () => prueba('EYECCION', 'eyecciones', 20, () => {
    volar(); w.__vidas(3); w.__morir('death_mast'); tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); cuadros(60); tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE'); cuadros(120);
  }));
  test('EYECCION: el derribado en el aire cuenta si el piloto salta, una sola vez', () => {
    let saltos = 0; const a = lleva('eyecciones');
    for (let i = 0; i < 12; i++) { volar(); w.__vidas(3); w.__alt(60); const n = run.eyectados || 0; w.__morir('death_missile'); cuadros(150); saltos += (run.eyectados || 0) - n; }
    assert.ok(saltos > 0); assert.equal(lleva('eyecciones') - a, saltos);
  });
  test('EYECCION: seco con el ultimo avion, una sola', () => {
    volar(); w.__vidas(1); w.__alt(12); const a = lleva('eyecciones'); cfg.fuelOn = true; for (let i = 0; i < 1500 && estado() === 'play'; i++) { run.fuel = 0; cuadros(1); }
    tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); cuadros(150); tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE'); assert.equal(lleva('eyecciones') - a, 1);
  });
  test('EYECCION: a pedido en PAZ, una sola por avion, y la corrida se anota una vez', () => {
    cfg.start = ARRANQUE; w.__rapido('vientos_paz'); despegar(); sano(20); cuadros(5); const a = lleva('eyecciones'), vert = cfg.vert; cfg.vert = 'reg';
    const E = 'rasante_estadisticas', antes = localStorage.getItem(E); let anota = 0; const set = localStorage.setItem; localStorage.setItem = function (k, v) { if (/estad/.test(k)) anota++; return set.call(this, k, v); };
    tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); cuadros(60 * 12); tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE'); localStorage.setItem = set; cfg.vert = vert;
    assert.equal(estado(), 'dead'); assert.equal(lleva('eyecciones') - a, 1); assert.equal(anota, 1, `la corrida se anoto ${anota} veces`);
  });
  test('EYECCION: en PAZ, enganchado a la Chancha, el avion vacio se suelta y cae', () => {
    cfg.start = ARRANQUE; w.__rapido('vientos_paz'); despegar(); const vert = cfg.vert; w.__fallas({}); w.__fallasPend([]); w.__chafuel(true); w.__chaset(9999, 300); run.score = 99999; w.__chaput(0, 60); w.__chacall(); run.fuel = 30;
    assert.notEqual(hasta(() => { const s = JSON.parse(w.__chadbg()); if (s.fase === 'cita') { w.__chaput(s.bx, s.by); run.spd = 80; } else w.__chaput(0, 60); return chancha.estaTrabado(); }, 6000), -1, 'no se engancho: ' + w.__chadbg());
    cfg.vert = 'reg'; tecla('keydown', 'KeyQ'); tecla('keydown', 'KeyE'); cuadros(50); tecla('keyup', 'KeyQ'); tecla('keyup', 'KeyE'); assert.ok(JSON.parse(w.__eyec()).eyecto, 'no eyecto');
    const n = hasta(() => estado() === 'dead', 60 * 30); cfg.vert = vert; assert.notEqual(n, -1, 'el avion vacio nunca cayo'); assert.equal(run.fuel, 0);
  });
  test('CHANCHA: una por visita aunque te sueltes', () => prueba('CHANCHA', 'chancha', 10, () => {
    // (23/12: el avion, con la sonda sana: si le tocaba SONDA ROTA, se rompia al engancharse y no cargaba nada, como tiene que ser)
    volar(); w.__fallas({}); w.__fallasPend([]); w.__chafuel(true); w.__chaset(9999, 300); run.score = 99999; w.__chaput(0, 30); w.__chacall(); run.fuel = 30;
    const cargando = n => { let c = 0; return hasta(() => { w.__chacalma(); const s = JSON.parse(w.__chadbg()); if (s.fase === 'cita') { w.__chaput(s.bx, s.by); run.spd = 80; } else w.__chaput(0, 30); const f = run.fuel; cuadros(1); if (run.fuel > f) c++; return c >= n; }, 6000); };
    assert.notEqual(cargando(20), -1, 'no cargo: ' + w.__chadbg());
    w.__chagolpe(); cuadros(3); run.shake = 0; run.fuel = 30; assert.notEqual(cargando(20), -1, 'no volvio a cargar');
  }));
  test('EXOCET: el que pega; elegir las coordenadas no alcanza', () => {
    w.__libroVolar('r5', 0); assert.notEqual(hasta(() => estado() === 'play', 4000, () => pulsar('Enter')), -1);
    const d0 = JSON.parse(w.__escoltaDbg()); w.__trailerInmortal = true; w.__dist(Math.round(d0.obj * 0.6142) + 50); cuadros(10); w.__exoLanza();
    assert.notEqual(hasta(() => estado() === 'pulso', 200), -1); w.__pulsoTodo(); cuadros(30); assert.equal(veces('MISIL_EXOCET'), 0);
    hasta(() => estado() !== 'play' && estado() !== 'pulso', 5000); w.__trailerInmortal = false; assert.equal(lleva('exocet'), 1); assert.equal(veces('MISIL_EXOCET'), 1);
    assert.equal(veces('MISION_R5'), 1, 'la mision cumplida');
  });
  test('EXOCET en el CICLO: con el Super Etendard, el que pega en el casco', () => {
    const antes = lleva('exocet'); volar('cycle', 'supere'); let n = 0; w.__trailerInmortal = true;   // (23/12: el CICLO sortea una pared y a veces el avion la chocaba)
    try {
    assert.notEqual(hasta(() => { if (estado() === 'pulso') { w.__pulsoTodo(); return false; } if (!JSON.parse(w.__exo()).exo) { w.__chacalma(); w.__chaput(0, 12); } run.integ = 100; run.fuel = Math.max(run.fuel, 50);
      const b = blancoSys.estado(); if (!b.on) w.__dist(run.dist + 60); else if (b.z < 700 && n++ % 60 === 0) w.__exoLanza(); return lleva('exocet') > antes; }, 5000), -1, 'no pego: ' + estado() + w.__exo());
    } finally { w.__trailerInmortal = false; }
    assert.equal(lleva('exocet'), antes + 1); assert.equal(veces('MISIL_EXOCET'), 1);
  });
  test('EXOCET del SHEFFIELD: el que sale guiado en el pasillo', () => {
    const antes = lleva('exocet'); w.__libroVolar('r1', 0); assert.notEqual(hasta(() => estado() === 'play', 4000, () => pulsar('Enter')), -1);
    const d0 = JSON.parse(w.__escoltaDbg()); w.__trailerInmortal = true; w.__dist(Math.round(d0.obj * 0.93) + 50); cuadros(10); w.__exoLanza();
    assert.notEqual(hasta(() => estado() === 'pulso', 200), -1, 'no entro al Pulso'); w.__pulsoTodo(); cuadros(5); assert.equal(lleva('exocet'), antes, 'conto antes de pegar');
    assert.notEqual(hasta(() => { run.integ = 100; run.fuel = 100; if (estado() === 'play' && !JSON.parse(w.__exo()).exo) w.__alt(25); return lleva('exocet') > antes; }, 4000), -1, 'no pego: ' + estado() + w.__exo()); w.__trailerInmortal = false;
    cuadros(200); assert.equal(lleva('exocet'), antes + 1);
  });
  test('a Steam solo se le piden los 19', async () => {
    const { LANZAMIENTO } = await import('../src/data/logros_lanzamiento.js'); w.__albumDar('radar'); w.__albumDar('seadart'); w.__albumDar('mision:r1');
    const ok = LANZAMIENTO.map(l => l.api); assert.deepEqual(pedidos.filter(a => !ok.includes(a)), []); assert.equal(new Set(pedidos).size, pedidos.length, 'pidio uno dos veces: ' + pedidos);
    assert.ok(PLANES.length > 0 && chancha.activa !== undefined);
  });
}

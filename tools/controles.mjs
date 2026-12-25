// LOS CONTROLES DEL 24/12 CONTRA EL JUEGO ENTERO (docs/sistemas/CONTROLES_ANALISIS.md): teclado, mouse, mando y HOTAS, volando con el REGULADOR.
//   node --test tools/controles.mjs
import { cuadros, tecla } from './shim_dom.mjs';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
const w = globalThis;
// el lienzo que ESCUCHA: el del shim ignora los oyentes, y el mouse entra por el lienzo
const oy = {}, crear = document.getElementById;
document.getElementById = id => { const e = crear(id); e.addEventListener = (t, f) => { (oy[t] = oy[t] || []).push(f); }; e.focus = e.setPointerCapture = e.releasePointerCapture = () => {}; return e; };
const raton = (type, o = {}) => { const e = { type, pointerType: 'mouse', pointerId: 1, button: -1, buttons: 0, clientX: 240, clientY: 120, movementX: 0, movementY: 0, deltaY: 0, preventDefault() {}, stopPropagation() {}, getModifierState: () => false, ...o }; for (const f of [...(oy[type] || [])]) f(e); };
const cons = [console.error, console.warn, console.log]; console.error = console.warn = console.log = () => {};
await import('../src/game.js');
const { cfg, S } = await import('../src/core/state.js'), { inp, flags, mouse, padInfo, padTexto } = await import('../src/core/input.js'), { run } = await import('../src/core/run.js');
const BL = await import('../src/core/blanco.js');
const { MANDO_NUEVO } = await import('../src/data/tuning.js'), { comboDe } = await import('../src/data/moves.js');
const { missiles, obstacles } = await import('../src/core/world.js');
[console.error, console.warn, console.log] = cons;
const vert0 = cfg.vert; w.__trailerInmortal = true;
const fabrica = padInfo.conf; padInfo.conf = 'nueva';   // (estos tests vuelan la 1; de fabrica viene la 2)

let axes, bt; const limpiaPad = (n = 17, ax = 4) => { axes = Array(ax).fill(0); bt = Array.from({ length: n }, () => ({ pressed: false, value: 0 })); };
const pon = (i, v) => { bt[i].pressed = !!v; bt[i].value = v ? 1 : 0; };
let pads = []; navigator.getGamepads = () => pads;
const MANDO = 'Xbox 360 Controller (STANDARD GAMEPAD)', HOTAS = 'T.Flight Hotas X (Vendor: 044f Product: b108)';
const conecta = id => { const h = id === HOTAS; limpiaPad(h ? 12 : 17, h ? 10 : 4); if (h) { axes[2] = 0; axes[9] = 3.28; } pads = [{ index: 0, connected: true, id, mapping: h ? '' : 'standard', get axes() { return axes; }, get buttons() { return bt; } }]; cuadros(3); };
const calma = () => { missiles.length = 0; obstacles.length = 0; w.__czfin(); run.fuel = 100; run.integ = 100; };
const corre = n => { for (let i = 0; i < n; i++) { calma(); cuadros(1); } };
function volar() {
  pads = []; cfg.vert = vert0; cfg.invX = 0; w.__ciclo('sky', 'survival');
  for (let i = 0; i < 4000 && S.state !== 'play'; i++) cuadros(1);
  assert.equal(S.state, 'play'); cfg.vert = 'reg'; w.__alt(50); w.__fallas({}); run.throttle = 0.6; run.sinBombas = false; run.mslMax = 6; run.secundaria = 'bomba'; run.msl = 6; run.mslCd = 0; run.abCarga = 1; run.abVacio = false; corre(20); w.__alt(50);
}
const con = (c, f) => { tecla('keydown', c); corre(4); f && f(); tecla('keyup', c); corre(3); };
// (en CICLO y POR LA PATRIA las bombas salen del ESTANTE de core/blanco.js, que manda sobre run.msl)
const bombas = f => { run.mslCd = 0; Object.assign(BL.blanco, { ala: 'bomba', alaN: 6, trabada: false }); run.msl = 6 + BL.blanco.centroN; const a = run.msl; f(); return a - run.msl; };
beforeEach(() => { tecla('blur', ''); volar(); });

test('teclado: ESPACIO es el cañon; con ↓ mantenida suelta UNA bomba y no tira', () => {
  con('Space', () => assert.ok(inp.fire)); assert.ok(!inp.fire);
  tecla('keydown', 'ArrowDown'); corre(4); assert.ok(inp.apunta, '↓ no apunta');
  assert.equal(bombas(() => { tecla('keydown', 'Space'); corre(3); assert.ok(!inp.fire, 'apuntando, tiro el cañon'); for (let i = 0; i < 10; i++) { tecla('keydown', 'Space', { repeat: true }); corre(2); } tecla('keyup', 'ArrowDown'); corre(10); assert.ok(!inp.fire, 'al sacar la mira arranco el cañon'); tecla('keyup', 'Space'); corre(5); }), 1);
});
test('teclado: ESPACIO sin apuntar nunca suelta', () => { assert.equal(bombas(() => con('Space', () => corre(30))), 0); });
test('teclado: R y F mueven la potencia de corrido y se queda; SHIFT es la poscombustion', () => {
  const g = run.throttle; tecla('keydown', 'KeyR'); corre(6); tecla('keyup', 'KeyR'); corre(5); const g1 = run.throttle; assert.ok(g1 > g && g1 < 0.95, `${g} → ${g1}`);
  corre(20); assert.ok(Math.abs(run.throttle - g1) < 1e-6);
  tecla('keydown', 'KeyF'); corre(12); tecla('keyup', 'KeyF'); corre(5); assert.ok(run.throttle < g1);
  run.throttle = 0.7; con('ShiftLeft', () => { corre(20); assert.ok(run.boost, 'SHIFT no prendio la poscombustion'); }); assert.ok(!inp.turbo);
});
test('teclado: concentracion, chafitas y freno no cortan el cañon', () => {
  tecla('keydown', 'Space'); corre(3); for (const c of ['KeyX', 'KeyC', 'KeyZ']) { con(c); assert.ok(inp.fire, `${c} corto el cañon`); } tecla('keyup', 'Space'); corre(3); assert.ok(!inp.fire);
  con('KeyZ', () => assert.ok(inp.brake)); assert.ok(!inp.brake);
});
test('teclado: el EJE X invertido no deja el rolido trabado', () => {
  for (const inv of [0, 1]) { cfg.invX = inv; for (const c of ['ArrowLeft', 'ArrowRight', 'KeyQ', 'KeyE', 'KeyA', 'KeyD']) { const antes = JSON.stringify([inp.l, inp.r, inp.rl, inp.rr]); con(c); assert.equal(JSON.stringify([inp.l, inp.r, inp.rl, inp.rr]), antes, `${c} con invX ${inv}`); const u = Object.entries(inp).filter(([k, v]) => ['l', 'r', 'u', 'd', 'rollL', 'rollR', 'camL', 'camR'].includes(k) && v); assert.deepEqual(u, [], `${c} invX ${inv}`); } }
  cfg.invX = 0;
});
test('mouse: izquierdo cañon; con el derecho mantenido, el izquierdo suelta una bomba; la ruedita es la potencia', () => {
  raton('pointermove', { movementX: 9, clientX: 250 }); corre(2);
  raton('pointerdown', { button: 0, buttons: 1 }); corre(2); assert.ok(inp.fire, 'clic izquierdo'); raton('pointerup', { button: 0, buttons: 0 }); corre(2); assert.ok(!inp.fire);
  raton('pointerdown', { button: 2, buttons: 2 }); corre(3); assert.ok(inp.apunta, 'clic derecho no apunta');
  assert.equal(bombas(() => { raton('pointermove', { button: 0, buttons: 3 }); corre(3); assert.ok(!inp.fire); raton('pointermove', { button: 0, buttons: 2 }); corre(3); }), 1, 'derecho + izquierdo no solto');
  assert.ok(inp.apunta); raton('pointerup', { button: 2, buttons: 0 }); corre(3); assert.ok(!inp.apunta);
  const g = run.throttle; raton('wheel', { deltaY: 100, deltaMode: 0 }); corre(8); assert.ok(run.throttle < g, `ruedita ${g} → ${run.throttle}`);
  const s = run.secundaria; raton('pointerdown', { button: 1, buttons: 4 }); corre(2); raton('pointerup', { button: 1, buttons: 0 }); corre(5); assert.notEqual(run.secundaria, s, 'el clic de la ruedita no eligio otra arma');
});
for (const id of [MANDO, 'DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)']) test('mando, distribucion nueva: ' + id, { skip: !MANDO_NUEVO }, () => {
  conecta(id); const ap = (i, f) => { pon(i, 1); corre(4); f && f(); pon(i, 0); corre(4); };
  for (const b of [7, 0]) { ap(b, () => assert.ok(inp.fire, `${b} no tira`)); assert.ok(!inp.fire); }
  pon(6, 1); corre(4); assert.ok(inp.apunta, 'LT no apunta');
  for (const b of [7, 0]) assert.equal(bombas(() => ap(b, () => assert.ok(!inp.fire))), 0, `apuntando, ${b} solto la bomba`);
  assert.equal(bombas(() => ap(2, () => assert.ok(!inp.brake))), 1, 'LT + X'); pon(6, 0); corre(4);
  pon(7, 1); corre(3); assert.equal(bombas(() => { pon(6, 1); corre(6); pon(6, 0); corre(4); }), 0, 'ametrallando, levantar la mira solto la bomba'); assert.ok(inp.fire, 'al bajar la mira no siguio el cañon'); pon(7, 0); corre(3);
  assert.equal(bombas(() => ap(2, () => assert.ok(!inp.brake))), 0, 'X sin la mira solto (regla del 12/12)');
  ap(10, () => assert.ok(inp.brake && !inp.fire, 'L3 no frena')); assert.ok(!inp.brake);
  corre(60); run.throttle = 0.6; ap(12); corre(8); assert.ok(Math.abs(run.throttle - 0.75) < 0.02, `toque ▲: ${run.throttle}`); ap(13); corre(8); assert.ok(Math.abs(run.throttle - 0.5) < 0.02, `toque ▼: ${run.throttle}`);
  pon(12, 1); corre(25); const g = run.throttle; pon(12, 0); corre(6); assert.ok(g > 0.6 && Math.abs(run.throttle - g) < 0.05, `mantener ▲: ${g} → ${run.throttle}`);
  pon(4, 1); corre(30); assert.ok(inp.turbo, 'LB'); pon(5, 1); corre(3); assert.ok(!flags.padEyect, 'LB mantenido + toque de RB preparo la eyeccion'); pon(5, 0); pon(4, 0); corre(5);
  pon(4, 1); pon(5, 1); corre(3); assert.ok(flags.padEyect, 'LB y RB a la vez no cuentan'); assert.equal(S.state, 'play'); pon(4, 0); pon(5, 0); corre(3);
  const s = run.secundaria; ap(11); assert.equal(run.secundaria, s, 'el toque de R3 cambio el arma'); run.secundaria = 'bomba';
  const g3 = run.throttle; pon(11, 1); corre(2); axes[3] = 1; corre(12); assert.ok(!inp.rollAx && !inp.camAx && !inp.gasAx, 'con la rueda abierta el stick der. vuela'); pon(11, 0); corre(3); assert.ok(!inp.camAx && !inp.rollAx, 'al soltar R3 se fue la vista'); axes[3] = 0; corre(3);
  assert.notEqual(run.secundaria, 'bomba', 'la rueda no eligio'); assert.ok(Math.abs(run.throttle - g3) < 1e-6, 'R3 movio la potencia'); run.secundaria = 'bomba';
  pon(12, 1); corre(2); ap(15); pon(12, 0); corre(2); assert.equal(S.state, 'play', '► viniendo de ▲ cambio de piloto');
  corre(120); ap(15); assert.equal(S.state, 'relevo', '► no cambia de piloto');
  assert.equal(padTexto('{suelta}'), id === MANDO ? 'X' : '□'); assert.ok(comboDe('cobra', true, true, false).includes('L3'));
});
test('HOTAS X: gatillo, mira y suelta en dedos distintos; la palanca manda; tirar hacia atras sube', () => {
  conecta(HOTAS); assert.ok(padInfo.hotas); corre(40);
  const ap = (i, f) => { pon(i, 1); corre(4); f && f(); pon(i, 0); corre(4); };
  ap(0, () => assert.ok(inp.fire, 'gatillo')); pon(3, 1); corre(3); assert.ok(inp.apunta, 'L3 no apunta');
  assert.equal(bombas(() => ap(0, () => assert.ok(!inp.fire))), 1, 'L3 + gatillo'); assert.equal(bombas(() => ap(1)), 1, 'L3 + L1'); pon(3, 0); corre(3);
  ap(6, () => assert.ok(inp.turbo, '○')); ap(4, () => assert.ok(inp.brake, '□')); corre(60);
  axes[2] = -1; corre(120); assert.ok(run.throttle > 0.98, `palanca adelante ${run.throttle}`); axes[2] = 0.4; corre(120); assert.ok(Math.abs(run.throttle - 0.29) < 0.05, `palanca ${run.throttle}`);
  for (const inv of [false, true]) { const v = cfg.invY; cfg.invY = inv; axes[1] = 0.9; corre(3); assert.ok(inp.u && !inp.d, `atras no sube (invY ${inv})`); axes[1] = 0; corre(3); cfg.invY = v; }
  assert.equal(padTexto('LT + RT'), 'L3 + GATILLO'); assert.equal(padTexto('cruceta ►'), 'L2'); assert.equal(padTexto('□'), '□');
});
test('los otros GAS MODO siguen como estaban', () => {   // ([R] ahi sigue siendo volver a la base)
  cfg.vert = vert0; corre(5); con('KeyG', () => assert.ok(inp.brake, 'G')); con('KeyC', () => assert.ok(inp.turbo, 'C'));
  conecta(MANDO); pon(7, 1); corre(3); assert.deepEqual([inp.turbo, inp.fire], [true, false], 'RT = poscombustion'); pon(7, 0); corre(3);
});
test('mando, configuracion clasica', t => {
  padInfo.conf = 'clasica'; t.after(() => { padInfo.conf = 'nueva'; });
  conecta(MANDO); corre(5); const ap = (i, f) => { pon(i, 1); corre(4); f && f(); pon(i, 0); corre(4); };
  ap(4, () => assert.ok(inp.fire, 'LB es el cañon')); assert.ok(!inp.fire);
  ap(7, () => assert.deepEqual([!!inp.turbo, !!inp.fire], [true, false], 'RT es la poscombustion'));
  pon(6, 1); corre(4); assert.ok(inp.apunta, 'LT no apunta'); assert.equal(bombas(() => ap(2)), 1, 'LT + X'); assert.equal(bombas(() => ap(7)), 0, 'RT no suelta'); pon(6, 0); corre(4);
  ap(10, () => assert.ok(inp.brake, 'L3 no frena')); corre(90);
  const g = run.throttle; ap(12); corre(8); assert.ok(Math.abs(run.throttle - g) < 0.02, '▲ movio la potencia');
  pon(11, 1); axes[3] = -1; corre(15); assert.ok(run.throttle > g + 0.02, 'R3 + stick no movio la potencia'); pon(11, 0); axes[3] = 0; corre(5);
  const s = run.secundaria; ap(13); assert.equal(run.secundaria, s, 'el toque de ▼ cambio el arma'); ap(15); assert.equal(S.state, 'play', '► cambio de piloto');
  assert.equal(padTexto('LT + {suelta}'), 'LT + X'); assert.equal(comboDe('cobra', true, true, false).includes('□'), false);
});
test('SOLO TECLADO: el mouse no apunta, no tira ni mueve la potencia; con TECLADO + MOUSE, si', () => {
  const antes = padInfo.raton; try {
    padInfo.raton = false; cfg.aim = false; const g = run.throttle;
    raton('pointermove', { movementX: 60, clientX: 300 }); raton('pointerdown', { button: 0, buttons: 1 }); corre(3); assert.ok(!inp.fire && !cfg.aim, 'el mouse volo');
    raton('pointerup', { button: 0, buttons: 0 }); raton('wheel', { deltaY: 100, deltaMode: 0 }); corre(8); assert.ok(Math.abs(run.throttle - g) < 1e-6, 'la ruedita movio la potencia');
    padInfo.raton = true; raton('pointerdown', { button: 0, buttons: 1 }); corre(3); assert.ok(inp.fire && cfg.aim); raton('pointerup', { button: 0, buttons: 0 }); corre(3); assert.ok(!inp.fire);
  } finally { padInfo.raton = antes; cfg.aim = false; mouse.on = false; }   // (la vigia de la mira corre mientras `mouse.on`: sin esto el proceso no termina)
});
// (24/12) LA EYECCION A PEDIDO EN PAZ, con el mando: ◄ prepara y ▲ salta, o LB + RB sostenidos. El toque de RB con LB apretado, no. En PATRIA, LB + RB si y ◄ ▲ no (◄ manda a la base)
const vientos = id => { pads = []; cfg.vert = vert0; cfg.start = 'runway'; w.__rapido(id); tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft'); for (let i = 0; i < 4000 && (i < 60 || S.state !== 'play'); i++) { cuadros(1); if (i % 20 === 0) { tecla('keydown', 'Enter'); cuadros(2); tecla('keyup', 'Enter'); } } tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft'); assert.equal(S.state, 'play'); cfg.vert = 'reg'; w.__alt(80); conecta(MANDO); corre(10); w.__alt(80); };
const salto = () => JSON.parse(w.__eyec()).eyecto;
test('PAZ, mando: ◄ y ▲, o LB + RB sostenidos, eyectan; un toque no; en PATRIA, solo LB + RB', () => {
  const cruz = i => { pon(i, 1); corre(3); pon(i, 0); corre(3); };
  vientos('vientos_paz'); cruz(12); assert.ok(!salto(), '▲ sin preparar eyecto'); cruz(14); assert.ok(JSON.parse(w.__eyec()).arma > 0, '◄ no la preparo'); assert.ok(!salto()); cruz(14); assert.equal(JSON.parse(w.__eyec()).arma, 0, '◄ otra vez no la cancelo'); cruz(14); cruz(12); assert.ok(salto(), '◄ ▲ no eyectaron');
  vientos('vientos_paz'); pon(4, 1); corre(40); pon(5, 1); corre(12); pon(5, 0); corre(10); assert.ok(!salto(), 'LB mantenido + toque de RB eyecto'); pon(4, 0); corre(5);
  pon(4, 1); pon(5, 1); corre(15); assert.ok(!salto(), 'LB + RB un toque eyecto'); corre(35); assert.ok(salto(), 'LB + RB sostenidos no eyectaron'); pon(4, 0); pon(5, 0);
  pads = []; cfg.vert = vert0; w.__ciclo('sky', 'survival'); for (let i = 0; i < 900 && (i < 20 || S.state !== 'play'); i++) corre(1); assert.equal(S.state, 'play'); cfg.vert = 'reg'; w.__vidas(1); w.__alt(60); conecta(MANDO); corre(5); cruz(14); assert.equal(JSON.parse(w.__eyec()).arma, 0, '◄ preparo en PATRIA'); cruz(12); assert.ok(!salto()); w.__alt(60); pon(4, 1); pon(5, 1); corre(50); assert.ok(salto(), 'PATRIA: LB + RB no eyectaron'); pon(4, 0); pon(5, 0); corre(3); w.__ciclo('sky', 'survival');
});
test('el joystick cambia de configuracion en vuelo y los carteles lo siguen; el HOTAS no se entera', { skip: !MANDO_NUEVO }, async t => {
  const { mandoConfCambiar, setMandoConf } = await import('../src/core/input.js'), { T } = await import('../src/core/i18n.js'), uso = padInfo.uso; t.after(() => { setMandoConf('nueva'); padInfo.uso = uso; });
  conecta(MANDO); pon(4, 1); corre(3); assert.deepEqual([!!inp.fire, !!inp.turbo], [false, true], 'nueva: LB'); assert.match(T('ctrlGunP'), /RT/); assert.match(T('ctrlSecundP'), /R3/);
  mandoConfCambiar(1); corre(3); assert.deepEqual([!!inp.fire, !!inp.turbo], [true, false], 'clasica: LB'); assert.match(T('ctrlGunP'), /LB/); assert.match(T('ctrlMantP'), /R3/); assert.equal(padInfo.conf, 'clasica');
  pon(4, 0); corre(3); assert.ok(!inp.fire);
  conecta(HOTAS); corre(5); pon(0, 1); corre(3); assert.ok(inp.fire, 'el gatillo del HOTAS'); pon(0, 0); corre(3); assert.equal(padTexto('{suelta}'), 'GATILLO');
  mandoConfCambiar(1); assert.equal(padInfo.conf, 'mia'); mandoConfCambiar(1); assert.equal(padInfo.conf, 'nueva');
});

test('MI CONFIGURACION: de fabrica es la 1; con botones y combinaciones propias, vuela y los carteles los nombran', { skip: !MANDO_NUEVO }, async t => {
  const { setMandoConf, mioTexto } = await import('../src/core/input.js'), { T } = await import('../src/core/i18n.js'), { mio, bMio, asigna } = await import('../src/core/mando_mio.js'), uso = padInfo.uso;
  t.after(() => { bMio.reinicia(); setMandoConf('nueva'); padInfo.uso = uso; });
  bMio.reinicia(); setMandoConf('mia'); conecta(MANDO); corre(5);
  const ap = (is, f, n = 9) => { for (const i of is) pon(i, 1); corre(n); f && f(); for (const i of is) pon(i, 0); corre(4); };
  ap([7], () => assert.ok(inp.fire, 'RT')); ap([0], () => assert.ok(inp.fire, 'A')); ap([10], () => assert.ok(inp.brake, 'L3')); ap([4], () => assert.ok(inp.turbo, 'LB'));
  pon(6, 1); corre(4); assert.ok(inp.apunta); assert.equal(bombas(() => ap([2])), 1, 'LT + X'); pon(6, 0); corre(4);
  assert.equal(T('ctrlGunP'), '✕  ·  RT'); assert.equal(T('ctrlMslP'), 'LT + □'); assert.match(T('ctrlSecundP'), /^R3 \+ /);
  // la bomba en una combinacion con la mira (LT + B); X queda para las chafitas, que era lo de B
  asigna('Chapitas', [2]); asigna('Msl', [6, 1]);
  pon(6, 1); corre(4); assert.equal(bombas(() => ap([1], () => assert.ok(inp.apunta, 'la mira se cayo'))), 1, 'LT + B'); pon(6, 0); corre(4);
  assert.equal(T('ctrlMslP'), 'LT + ◯'); assert.equal(padTexto(mioTexto('mantené LT y soltá con {suelta}')), 'mantené LT y soltá con B');
  // tres botones juntos: la poscombustion; los sueltos (LB, A) no salen
  asigna('Brake', [4]); asigna('Boost', [4, 5, 0]);
  ap([4, 5, 0], () => { assert.ok(inp.turbo, 'LB + RB + A'); assert.ok(!inp.brake && !inp.fire, 'salio uno suelto'); });
  ap([4], () => { assert.ok(inp.brake, 'LB solo'); assert.ok(!inp.turbo); });
  // en la pausa mandan los botones de siempre
  pon(9, 1); corre(3); pon(9, 0); corre(3); pon(1, 1); corre(3); pon(1, 0); corre(3); assert.equal(S.state, 'play');
});
test('teclado PERSONALIZADO: vuela con las teclas propias, las viejas no hacen nada y al soltar no queda nada pegado (24/12)', async t => {
  const { tecConfCambiar } = await import('../src/core/input.js'), { T } = await import('../src/core/i18n.js'), { bTec, asignaTec } = await import('../src/core/tec_mio.js');
  t.after(() => { bTec.reinicia(); padInfo.confTec = 'nueva'; }); bTec.reinicia(); padInfo.confTec = 'nueva'; tecConfCambiar();
  asignaTec('Gun', 'KeyL'); asignaTec('RolIzq', 'KeyO'); asignaTec('Boost', 'KeyA');
  con('KeyL', () => assert.ok(inp.fire, 'L no dispara')); assert.ok(!inp.fire); con('Space', () => assert.ok(!inp.fire, 'ESPACIO sigue disparando'));
  con('KeyO', () => assert.ok(inp.rollL)); assert.ok(!inp.rollL); con('KeyQ', () => assert.ok(!inp.rollL));
  con('KeyA', () => { assert.ok(inp.turbo); assert.ok(!inp.l); }); assert.ok(!inp.turbo); con('ShiftLeft', () => assert.ok(inp.l && !inp.turbo)); assert.ok(!inp.l);
  tecla('keydown', 'ArrowDown'); corre(4); assert.equal(bombas(() => con('KeyL')), 1, 'con la mira, L no suelta la bomba'); tecla('keyup', 'ArrowDown');
  assert.match(T('ctrlGunK'), /^L/); tecla('keydown', 'KeyO'); tecla('keydown', 'KeyE'); assert.ok(flags.tecEyect, 'O + E no eyecta'); tecla('keyup', 'KeyO'); tecla('keyup', 'KeyE'); assert.ok(!flags.tecEyect);
});
test('PERSONALIZADA: desde CONTROLES no se sale con una accion sin boton, por ningun lado (24/12)', async t => {
  const { setMandoConf } = await import('../src/core/input.js'), { mio, bMio, asigna } = await import('../src/core/mando_mio.js'), { tec, bTec } = await import('../src/core/tec_mio.js'), menus = await import('../src/render/menus.js');
  const k = c => { tecla('keydown', c); tecla('keyup', c); cuadros(2); }; t.after(() => { padInfo.fijo = null; padInfo.confTec = 'nueva'; bMio.reinicia(); bTec.reinicia(); setMandoConf('nueva'); });
  setMandoConf('mia'); conecta(MANDO); padInfo.fijo = 'pad'; assert.ok(w.__controles, 'falta la sonda'); w.__controles(0); cuadros(2); k('ArrowDown'); k('Enter'); assert.equal(w.__edita(), 'joy');
  asigna('Rasante', [1]); mio.sel = 'guardar'; k('Enter'); assert.equal(w.__edita(), 'joy', 'GUARDAR salio'); assert.equal(mio.sel, 'Chapitas');
  for (let i = 0; i < 6; i++) { k('Escape'); mio.sel = 'guardar'; k('Enter'); assert.equal(w.__edita(), 'joy', 'se salio con ESC'); }
  asigna('Chapitas', [0, 1]); mio.sel = 'guardar'; k('Enter'); assert.equal(w.__edita(), null); assert.deepEqual(mio.mapa.Rasante, [1]);
  padInfo.fijo = 'teclado'; padInfo.confTec = 'mia'; k('Enter'); assert.equal(w.__edita(), 'tec'); tec.sel = 'Chapitas'; k('Enter'); assert.ok(tec.graba); k('KeyM'); assert.ok(tec.graba && tec.aviso.fija); k('KeyV');
  assert.deepEqual([tec.graba, tec.mapa.Chapitas, tec.mapa.Rasante], [false, ['KeyV'], ['KeyC']]); tec.sel = 'guardar'; k('Enter'); assert.equal(w.__edita(), null);
});
test('joystick: quien nunca eligio arranca con la 2, la de hoy; al que ya eligio se le respeta (24/12)', async () => {
  assert.equal(fabrica, 'clasica'); const ls = globalThis.localStorage;
  try { for (const [g, v] of [[null, 'clasica'], ['nueva', 'nueva'], ['clasica', 'clasica'], ['mia', 'mia'], ['otra', 'clasica']]) {
    globalThis.localStorage = { getItem: k => k === 'rasante_mando_conf' ? g : null, setItem() {}, removeItem() {} };
    assert.equal((await import('../src/core/input.js?conf=' + g)).padInfo.conf, v, String(g));
  } } finally { globalThis.localStorage = ls; }
});
// (25/12, el autor: "el R3 debe permitir abrir el circulo de selector unicamente; que permita presionarlo y soltarlo rapido y switchear de arma confunde")
test('un toque del selector abre el circulo y lo cierra sin cambiar el arma; mantenido y señalando, elige (mando y HOTAS)', { skip: !MANDO_NUEVO }, () => {
  for (const [id, b] of [[MANDO, 11], [HOTAS, 9]]) {
    conecta(id); corre(20); run.secundaria = 'bomba';
    pon(b, 1); corre(3); assert.ok(w.__ruedaK() > 0, id + ': no se abrio'); pon(b, 0); corre(3); assert.equal(run.secundaria, 'bomba', id + ': el toque cambio el arma');
    if (id === MANDO) { axes[2] = -1; pon(b, 1); corre(3); pon(b, 0); axes[2] = 0; corre(3); assert.equal(run.secundaria, 'bomba', 'el toque con el stick corrido cambio el arma'); }
    pon(b, 1); corre(40); pon(b, 0); corre(3); assert.equal(run.secundaria, 'bomba', id + ': mantenido sin señalar cambio el arma');
    const lado = v => { if (id === MANDO) axes[3] = v; else axes[9] = v ? 0.143 : 3.28; };
    pon(b, 1); corre(30); lado(1); corre(5); lado(0); pon(b, 0); corre(5); assert.notEqual(run.secundaria, 'bomba', id + ': señalando no eligio');
    run.secundaria = 'bomba';
  }
});

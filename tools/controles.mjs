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
  ap(7, () => assert.ok(inp.fire, 'RT no tira')); assert.ok(!inp.fire);
  pon(6, 1); corre(4); assert.ok(inp.apunta, 'LT no apunta');
  assert.equal(bombas(() => ap(7, () => assert.ok(!inp.fire))), 1, 'LT + RT'); assert.equal(bombas(() => ap(2, () => assert.ok(!inp.brake))), 1, 'LT + X'); pon(6, 0); corre(4);
  ap(2, () => assert.ok(inp.brake, 'X no frena')); assert.ok(!inp.brake);
  corre(60); run.throttle = 0.6; ap(12); corre(8); assert.ok(Math.abs(run.throttle - 0.75) < 0.02, `toque ▲: ${run.throttle}`); ap(13); corre(8); assert.ok(Math.abs(run.throttle - 0.5) < 0.02, `toque ▼: ${run.throttle}`);
  pon(12, 1); corre(25); const g = run.throttle; pon(12, 0); corre(6); assert.ok(g > 0.6 && Math.abs(run.throttle - g) < 0.05, `mantener ▲: ${g} → ${run.throttle}`);
  pon(4, 1); corre(30); assert.ok(inp.turbo, 'LB'); pon(5, 1); corre(3); assert.ok(!flags.padEyect, 'LB mantenido + toque de RB preparo la eyeccion'); pon(5, 0); pon(4, 0); corre(5);
  pon(4, 1); pon(5, 1); corre(3); assert.ok(flags.padEyect, 'LB y RB a la vez no cuentan'); assert.equal(S.state, 'play'); pon(4, 0); pon(5, 0); corre(3);
  ap(10, () => assert.ok(!inp.brake && !inp.fire, 'L3 solo hace algo')); const s = run.secundaria; ap(15); assert.notEqual(run.secundaria, s, '► no cambio el arma');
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
test('mando con la distribucion de siempre (MANDO_NUEVO en false)', { skip: MANDO_NUEVO }, () => {
  conecta(MANDO); corre(5); const ap = (i, f) => { pon(i, 1); corre(4); f && f(); pon(i, 0); corre(4); };
  ap(4, () => assert.ok(inp.fire, 'LB es el cañon')); assert.ok(!inp.fire);
  ap(7, () => assert.deepEqual([!!inp.turbo, !!inp.fire], [true, false], 'RT es la poscombustion'));
  pon(6, 1); corre(4); assert.ok(inp.apunta, 'LT no apunta'); assert.equal(bombas(() => ap(2)), 1, 'LT + X'); assert.equal(bombas(() => ap(7)), 0, 'RT no suelta'); pon(6, 0); corre(4);
  const g = run.throttle; ap(12); corre(8); assert.ok(Math.abs(run.throttle - g) < 0.02, '▲ movio la potencia');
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

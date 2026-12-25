// GUARDAR O DESCARTAR EN TODAS LAS OPCIONES (24/12, core/guardado.js), contra el juego entero: por seccion, desde el menu y desde la pausa, con teclado,
// mouse, joystick y HOTAS.   node --test tools/opciones.mjs
import { cuadros, tecla } from './shim_dom.mjs';
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
const w = globalThis;
const oy = {}, crear = document.getElementById;
document.getElementById = id => { const e = crear(id); e.addEventListener = (t, f) => { (oy[t] = oy[t] || []).push(f); }; e.focus = () => {}; return e; };
const cons = [console.error, console.warn, console.log]; console.error = console.warn = console.log = () => {};
// lo que pantalla.json escribiria (electron/main.js): `disco` cambia solo sin `prueba`
const ventana = { disco: { modo: 'completa', vsync: true }, vivo: 'completa' };
w.rasanteVentana = { modo: (m, prueba) => { ventana.vivo = m; if (!prueba) ventana.disco.modo = m; return m === 'sinbordes'; }, tamano() {}, vsync: v => { ventana.disco.vsync = v; }, vsyncGuardado: true, reiniciar() { ventana.reinicio = true; }, refresco: async () => 60, escala: () => 1, pantallaCompleta() {} };
w.rasanteMusica = { original: () => ['instrumental/a.mp3', 'vocales/b.mp3'], soundtrack: () => ['c.mp3'], chill: () => [], destreza: () => [] };
await import('../src/game.js');
const { S, cfg } = await import('../src/core/state.js'), { padInfo } = await import('../src/core/input.js'), { mio, asigna } = await import('../src/core/mando_mio.js');
const { T, getLang } = await import('../src/core/i18n.js'), menus = await import('../src/render/menus.js'), audio = await import('../src/systems/audio.js'), G = await import('../src/core/guardado.js');
[console.error, console.warn, console.log] = cons;
const vert0 = cfg.vert;
const SECC = ['optSecGeneral', 'optSecPantalla', 'optSecSonido', 'optSecControl'];
const k = (...cs) => { for (const c of cs) { tecla('keydown', c); tecla('keyup', c); cuadros(2); } };
const g = () => w.__guarda(), pd = () => JSON.parse(w.__pausedbg()), disco = () => { const o = {}; for (const q of CLAVES) { const v = localStorage.getItem(q); if (v !== null) o[q] = v; } return JSON.stringify([o, ventana.disco]); };
const CLAVES = ['rasante_lang', 'rasante_muted', 'rasante_mando2', 'rasante_raton', 'rasante_mando_conf', 'rasante_tec_conf', 'rasante_mando_mio', 'rasante_tec_mio', 'rasante_tema_fijo'];
{ const pone = localStorage.setItem.bind(localStorage); localStorage.setItem = (q, v) => { if (/^rasante_/.test(q) && !CLAVES.includes(q)) CLAVES.push(q); pone(q, v); }; }
let bt, ax, pads = []; navigator.getGamepads = () => pads;
const conecta = id => { const h = /Hotas/.test(id); ax = Array(h ? 10 : 4).fill(0); if (h) ax[9] = 3.28; bt = Array.from({ length: h ? 12 : 17 }, () => ({ pressed: false, value: 0 })); pads = [{ index: 0, connected: true, id, mapping: h ? '' : 'standard', get axes() { return ax; }, get buttons() { return bt; } }]; cuadros(3); };
const pad = (...is) => { for (const i of is) { bt[i].pressed = true; bt[i].value = 1; cuadros(2); bt[i].pressed = false; bt[i].value = 0; cuadros(2); } };
const mouse = (type, x, y, o = {}) => { const e = { type, pointerType: 'mouse', pointerId: 1, button: 0, buttons: type === 'pointerdown' ? 1 : 0, clientX: x, clientY: y, movementX: 0, movementY: 0, preventDefault() {}, stopPropagation() {}, getModifierState: () => false, ...o }; for (const f of [...(oy[type] || [])]) f(e); cuadros(2); };
const XBOX = 'Xbox 360 Controller (STANDARD GAMEPAD)', HOTAS = 'T.Flight Hotas X (Vendor: 044f Product: b108)';
/** Todas las filas de la seccion abierta que se pueden cambiar: las cambia y devuelve cuantas. */
function cambiaTodas() {
  const vistas = new Set(); let n = 0;
  for (let i = 0; i < 60; i++) {
    const f = g().fila, id = f && (f.id || f.open); if (vistas.has(id)) break; vistas.add(id);
    if (f && f.puede && !f.open && f.id !== 'optdLang') { k('Enter', 'ArrowRight'); if (g().fila.val === f.val) k('ArrowLeft'); if (g().fila.val !== f.val) n++; k('Enter'); }
    k('ArrowDown');
  }
  return n;
}
/** CONTROLES abierta de cero, en DISPOSICION, con ese aparato. */
const controles = que => { S.state = 'modeselect'; cuadros(2); cfg.vert = 'reg'; padInfo.fijo = que; w.__controles(0); cuadros(2); };
/** Aprieta `c` hasta que se cumpla (con tope: una fila que no esta es una falla, no un cuelgue). */
const hasta = (f, c) => { for (let i = 0; i < 40; i++) { if (f()) return; k(c); } assert.fail('no se llego: ' + f); };
const valores = () => { const o = {}, vistas = new Set(); for (let i = 0; i < 60; i++) { const f = g().fila, id = f && (f.id || f.open); if (vistas.has(id)) break; vistas.add(id); o[id] = f.val; k('ArrowDown'); } return o; };
function pausaEn(sec) {
  S.test = false; w.__ciclo('sky', 'survival'); for (let i = 0; i < 4000 && S.state !== 'play'; i++) cuadros(1); assert.equal(S.state, 'play'); w.__trailerInmortal = true;
  k('Escape'); assert.ok(pd().paused); for (let i = 0; i < 12 && pd().pausaFilas[pd().sel] !== 'opciones'; i++) k('ArrowDown'); k('Enter'); assert.equal(pd().view, 'opciones');
  if (sec) { for (let i = pd().pausaFilas.indexOf(T(sec)); i > 0; i--) k('ArrowDown'); k('Enter'); assert.equal(pd().pauSec, sec); }
}
beforeEach(() => { pads = []; padInfo.fijo = null; padInfo.uso = 'teclado'; padInfo.conectado = false; for (let i = 0; i < 9 && (pd().paused || S.state === 'options'); i++) { if (g().aviso) k('ArrowRight', 'Enter'); else k('Escape'); } S.state = 'modeselect'; cuadros(2); cfg.vert = vert0; });

test('sin cambios no pregunta, en ninguna seccion; tampoco si se vuelve al valor de antes', () => {
  for (const s of SECC) { w.__opciones(s); cuadros(2); k('Escape'); assert.equal(g().aviso, null, s); assert.equal(pd().optSec, null, s); }
  w.__opciones('optSecSonido'); cuadros(2); k('ArrowDown', 'Enter', 'ArrowLeft', 'ArrowRight', 'Enter', 'Escape'); assert.equal(g().aviso, null); assert.equal(pd().optSec, null);
  k('Escape'); assert.equal(S.state, 'modeselect'); assert.equal(g().abierto, false);
});
for (const donde of ['menu', 'pausa']) for (const s of SECC) test(`${donde}, ${s}: DESCARTAR devuelve todo y no toca el disco; GUARDAR lo deja`, () => {
  const abre = () => { if (donde === 'menu') { w.__opciones(s); cuadros(2); } else pausaEn(s); };
  abre(); const v0 = valores(), d0 = disco(), n = cambiaTodas();
  if (s === 'optSecGeneral') { assert.equal(n, 0); const l0 = getLang(); hasta(() => g().fila.id === 'optdLang', 'ArrowDown'); k('Enter', 'ArrowRight', 'Enter'); assert.notEqual(getLang(), l0, 'el idioma no se aplico en vivo'); } else assert.ok(n >= 3, `cambio ${n} filas`);
  assert.equal(disco(), d0, 'escribio antes de GUARDAR');
  k('Escape'); const a = g().aviso; assert.ok(a && a.sel === 0 && a.que.length, 'no pregunto');
  k('Escape'); assert.equal(g().aviso, null); assert.ok(g().cambios.length, 'ESC en la pregunta perdio los cambios'); assert.equal(donde === 'menu' ? pd().optSec : pd().pauSec, s, 'ESC en la pregunta salio');
  k('Escape', 'ArrowRight', 'Enter'); assert.equal(donde === 'menu' ? pd().optSec : pd().pauSec, null, 'DESCARTAR no salio'); assert.deepEqual(g().cambios, []); assert.equal(disco(), d0, 'DESCARTAR escribio');
  if (donde === 'menu') w.__opciones(s); else k('Enter'); cuadros(2); assert.deepEqual(valores(), v0, 'no volvio como estaba');
  // …y ahora se guarda
  const n2 = s === 'optSecGeneral' ? (() => { hasta(() => g().fila.id === 'optdLang', 'ArrowDown'); k('Enter', 'ArrowRight', 'Enter'); return 1; })() : cambiaTodas(); assert.ok(n2); const v1 = valores();
  k('Escape', 'Enter'); assert.equal(g().aviso, null); assert.notEqual(disco(), d0, 'GUARDAR no escribio'); if (w.__upg().aviso) k('Enter');
  if (donde === 'menu') w.__opciones(s); else k('Enter'); cuadros(2); assert.deepEqual(valores(), v1); assert.deepEqual(g().cambios, []);
  // se deja como estaba
  if (s === 'optSecGeneral') { hasta(() => g().fila.id === 'optdLang', 'ArrowDown'); for (let i = 0; i < 5 && getLang() !== v0.optdLang; i++) k('Enter', 'ArrowRight', 'Enter'); k('Escape', 'Enter'); }
});
test('RESTAURAR VALORES pregunta lo suyo y queda en el borrador: DESCARTAR lo deshace', () => {
  w.__opciones('optSecSonido'); cuadros(2); hasta(() => g().fila.id === 'rasante_vol_ambiente', 'ArrowDown'); k('Enter', 'ArrowLeft'); k('Enter', 'Escape', 'Enter'); const d0 = disco();
  w.__opciones('optSecGeneral'); cuadros(2); hasta(() => g().fila.open === 'restaurar', 'ArrowDown'); k('Enter', 'ArrowLeft', 'Enter');
  assert.ok(g().cambios.length, 'no cambio nada'); assert.equal(disco(), d0); k('Escape', 'ArrowRight', 'Enter'); assert.equal(disco(), d0); assert.deepEqual(g().cambios, []);
});
test('EL TEMA de la placa: DESCARTAR vuelve al que estaba', () => {
  w.__opciones(); cuadros(2); const t0 = audio.temaMenuSrc(), d0 = disco(), h = menus.OPT_TEMA_HIT; cuadros(2); mouse('pointerdown', (h.der[0] + h.der[1]) / 2, (h.a + h.b) / 2);
  assert.notEqual(audio.temaMenuSrc(), t0, '► no cambio el tema'); assert.equal(disco(), d0); k('Escape'); assert.ok(g().aviso); k('ArrowRight', 'Enter'); assert.equal(audio.temaMenuSrc(), t0); assert.equal(disco(), d0); assert.equal(S.state, 'modeselect');
});
test('SIN BORDES: se prueba sin escribir pantalla.json; al GUARDAR y salir, el aviso de reinicio', () => {
  const pon = v => { w.__opciones('optSecPantalla'); cuadros(2); hasta(() => g().fila.id === 'rasante_pantalla', 'ArrowDown'); k('Enter'); for (let i = 0; i < 4 && g().fila.val !== v; i++) k('ArrowRight'); k('Enter'); };
  pon('completa'); if (g().cambios.length) k('Escape', 'Enter'); const d0 = disco();
  pon('sinbordes'); assert.equal(ventana.vivo, 'sinbordes'); assert.equal(disco(), d0); k('Escape', 'ArrowRight', 'Enter'); assert.equal(ventana.vivo, 'completa'); assert.equal(disco(), d0);
  pon('sinbordes'); k('Escape', 'Enter'); assert.equal(ventana.disco.modo, 'sinbordes'); k('Escape'); assert.equal(S.state, 'options', 'no aviso del reinicio'); k('ArrowRight', 'Enter'); assert.equal(S.state, 'modeselect');
  pon('completa'); k('Escape', 'Enter', 'Escape');
});
test('CONFIGURACION: mirar otra no la activa; ENTER la usa y la guarda; salir mirando otra, pregunta', () => {
  conecta(XBOX); controles('pad'); k('ArrowDown'); const uso = g().enUso, d0 = disco(); assert.equal(g().mira, uso);
  k('ArrowRight'); if (g().mira === 'mia') k('ArrowRight'); const otra = g().mira; assert.notEqual(otra, uso); assert.equal(g().enUso, uso, 'mirar la activo'); assert.equal(disco(), d0);
  k('Escape'); assert.deepEqual(g().aviso.que, [T('optMandoConf')]); k('ArrowRight', 'Enter'); assert.equal(padInfo.conf, uso); assert.equal(disco(), d0);
  controles('pad'); k('ArrowDown'); hasta(() => g().mira === otra, 'ArrowRight'); k('Enter'); assert.equal(g().enUso, otra); assert.equal(localStorage.getItem('rasante_mando_conf'), otra); k('Escape'); assert.equal(g().aviso, null, 'pregunto dos veces');
});
test('PERSONALIZADA: su GUARDAR la deja en uso y no vuelve a preguntar; CANCELAR deja la que estaba', () => {
  conecta(XBOX); const entra = () => { controles('pad'); k('ArrowDown'); hasta(() => g().mira === 'mia', 'ArrowRight'); k('Enter'); assert.equal(w.__edita(), 'joy'); };
  controles('pad'); k('ArrowDown'); hasta(() => g().mira === 'nueva', 'ArrowRight'); if (g().enUso !== 'nueva') k('Enter'); const m0 = JSON.stringify(mio.mapa);
  entra(); asigna('Msl', [6, 1]); mio.sel = 'cancelar'; k('Enter'); assert.deepEqual([w.__edita(), g().mira, g().enUso, JSON.stringify(mio.mapa)], [null, 'nueva', 'nueva', m0]); k('Escape'); assert.equal(g().aviso, null);
  entra(); asigna('Msl', [6, 1]); mio.sel = 'guardar'; k('Enter'); assert.deepEqual([w.__edita(), g().enUso, localStorage.getItem('rasante_mando_conf')], [null, 'mia', 'mia']); assert.deepEqual(JSON.parse(localStorage.getItem('rasante_mando_mio')).Msl, [6, 1]); k('Escape'); assert.equal(g().aviso, null, 'pregunto dos veces');
});
test('TECLADO: la configuracion se mira y se usa igual', () => {
  controles('teclado'); k('ArrowDown'); const uso = g().enUso; k('ArrowRight'); assert.notEqual(g().mira, uso); assert.equal(g().enUso, uso); k('Escape'); assert.deepEqual(g().aviso.que, [T('optTecConf')]); k('ArrowRight', 'Enter'); assert.equal(padInfo.confTec, uso);
});
for (const [id, nom] of [[XBOX, 'joystick'], [HOTAS, 'HOTAS']]) test(`${nom}: la pregunta se contesta con sus botones, y START en la pausa tambien pregunta`, () => {
  pausaEn('optSecSonido'); conecta(id); const B = id === HOTAS ? { ok: 5, atras: 6, start: 11 } : { ok: 0, atras: 1, start: 9 }, der = () => { if (id === HOTAS) { ax[9] = -1 + 2 * 2 / 7; cuadros(2); ax[9] = 3.28; cuadros(2); } else pad(15); };
  const v0 = g().fila.val; pad(B.ok); der(); pad(B.ok); assert.notEqual(g().fila.val, v0, 'no cambio el valor');
  pad(B.start); assert.ok(g().aviso && pd().paused, 'START se fue sin preguntar'); pad(B.atras); assert.equal(g().aviso, null); assert.ok(pd().paused);
  pad(B.atras); assert.ok(g().aviso); der(); pad(B.ok); assert.equal(pd().pauSec, null); assert.deepEqual(g().cambios, []);
  pad(B.start); assert.ok(!pd().paused, 'sin cambios START no volvio al vuelo'); cuadros(2); assert.equal(g().abierto, false);
});
test('mouse: la pregunta y el selector de la configuracion', () => {
  const clic = h => { const x = h.x + h.w / 2, y = h.y + h.h / 2; mouse('pointermove', x, y); mouse('pointerdown', x, y); };
  controles('teclado'); const otra = () => menus.CONF_HIT.find(q => q.id !== g().enUso), uso = g().enUso; assert.equal(menus.CONF_HIT.length, 2);
  clic(otra()); assert.notEqual(g().mira, uso, 'el clic no la muestra'); assert.equal(g().enUso, uso); k('Escape'); assert.ok(g().aviso); clic(menus.AVISO_TUT_HIT[1]); assert.equal(g().aviso, null); assert.equal(padInfo.confTec, uso);
});
test('irse por otro camino sin contestar es descartar', () => {
  w.__opciones('optSecSonido'); cuadros(2); const d0 = disco(); k('ArrowDown'); const v0 = g().fila.val; k('Enter', 'ArrowLeft'); assert.notEqual(g().fila.val, v0); S.state = 'modeselect'; cuadros(2);
  assert.equal(g().abierto, false); w.__opciones('optSecSonido'); k('ArrowDown'); assert.equal(g().fila.val, v0); assert.equal(disco(), d0); assert.equal(G.abierto(), true);
});

// TESTS UNITARIOS de la fisica de vuelo (node:test, que viene con Node — sin dependencias).
//   npm run unit
//
// A diferencia de feeltest.js, que simula corridas completas y reporta la SENSACION, esto prueba
// las funciones sueltas en sus casos de borde: los que en el juego son dificiles de provocar y
// justo donde suelen romperse las cosas.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import {
  pitchTarget, applyEnergy, applyDrag, scrapeLimit, speedTarget, windFactor, clamp, clamp01,
  PITCH_DELAY, PITCH_RAMP, ENERGY_MAX, SPD_MIN, SCRAPE_BASE, SCRAPE_MIN,
} from '../src/core/physics.js';

import { PRUEBAS, momentos } from '../src/data/pruebas.js';
import { oleadaDe, RAMPA, OLEADA, DIRECTOR } from '../src/data/modos_sueltos.js';
import * as director from '../src/systems/director.js';
import { perfilDe, puedeManiobra, ESQUIVE, ESQUIVE_NIVEL, COMPLEJIDAD, NIVEL_NOMBRE } from '../src/data/perfiles.js';
import { chanceEsquive, esDisparo } from '../src/core/esquive.js';
import { tirarFallas as tirarFallasP } from '../src/data/fallas.js';
import { motivoRota as motivoRotaP, cartaDe as cartaDeP } from '../src/data/banco_suelto.js';

// UPGRADE (23/12) viene prendido, y asi corre todo. Con el dibujo de antes: UPGRADE=no npm run unit
import { UPGRADE } from '../src/core/upgrade.js';
if (process.env.UPGRADE === 'no') UPGRADE.on = UPGRADE.pedido = false;

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} != ${b}`);

test('cabeceo: la zona muerta ignora los toques cortos', () => {
  // Es el motivo de existir de PITCH_DELAY: puntear el gas no debe mover la trompa.
  near(pitchTarget(1, 0, 0), 0);
  near(pitchTarget(1, PITCH_DELAY * 0.99, 0), 0);
  assert.ok(pitchTarget(1, PITCH_DELAY + 0.01, 0) > 0, 'pasada la zona muerta tiene que empezar a subir');
});

test('cabeceo: la rampa llega al maximo y no lo pasa', () => {
  const full = pitchTarget(1, PITCH_DELAY + PITCH_RAMP, 0);
  near(full, 0.9, 1e-9);                                    // 0.9 es el tope del termino de tecla
  assert.ok(pitchTarget(1, 99, 0) <= 1, 'nunca puede pasar de 1');
  assert.ok(pitchTarget(-1, 99, 0) >= -1, 'nunca puede bajar de -1');
});

test('cabeceo: sin tecla, la velocidad vertical igual inclina la trompa', () => {
  // Al soltar el gas y caer, el avion tiene que verse picando aunque no toques nada.
  assert.ok(pitchTarget(0, 0, -40) < 0, 'cayendo deberia picar');
  assert.ok(pitchTarget(0, 0, +40) > 0, 'subiendo deberia trepar');
});

test('cabeceo: es simetrico entre trepar y picar', () => {
  near(pitchTarget(1, 0.5, 0), -pitchTarget(-1, 0.5, 0));
});

test('energia: picar suma velocidad y trepar la resta', () => {
  const base = applyEnergy(100, 150, 0, 1 / 60);
  assert.ok(applyEnergy(100, 150, -30, 1 / 60) > base, 'picando (vy<0) tiene que ir mas rapido');
  assert.ok(applyEnergy(100, 150, +30, 1 / 60) < base, 'trepando (vy>0) tiene que ir mas lento');
});

test('energia: hay techo y hay piso', () => {
  // Una picada larguisima no puede disparar la velocidad al infinito.
  let s = 100;
  for (let i = 0; i < 600; i++) s = applyEnergy(s, 150, -50, 1 / 60);
  assert.ok(s <= 150 * ENERGY_MAX + 1e-9, `se paso del techo: ${s}`);
  // Ni una trepada eterna puede dejarlo en cero.
  let u = 100;
  for (let i = 0; i < 600; i++) u = applyEnergy(u, 150, +50, 1 / 60);
  assert.ok(u >= SPD_MIN, `quedo por debajo del piso: ${u}`);
});

test('energia: conserva mas impulso que el arrastre clasico', () => {
  // Es el punto del cambio: con el arrastre viejo lo ganado picando se evaporaba enseguida.
  let a = 200, b = 200;
  for (let i = 0; i < 30; i++) { a = applyEnergy(a, 100, 0, 1 / 60); b = applyDrag(b, 100, 1 / 60); }
  assert.ok(a > b, 'applyEnergy deberia soltar la velocidad mas despacio que applyDrag');
});

test('roce: el margen se achica con la velocidad y con el turbo', () => {
  near(scrapeLimit(90, false), SCRAPE_BASE);
  near(scrapeLimit(280, false), SCRAPE_MIN);
  assert.ok(scrapeLimit(200, true) < scrapeLimit(200, false), 'con turbo tiene que perdonar menos');
  // fuera de rango no debe devolver disparates
  assert.ok(scrapeLimit(0, false) <= SCRAPE_BASE + 1e-9, 'a velocidad cero no puede dar mas que el maximo');
  assert.ok(scrapeLimit(9999, false) >= SCRAPE_MIN - 1e-9, 'a velocidad absurda no puede dar negativo');
});

test('velocidad objetivo: la racha, el turbo y el afterburner aceleran; el viento frena', () => {
  const base = { t: 30, rasLevel: 0, mult: 1, windF: 1, boost: false, afterTier: 0 };
  const v = speedTarget(base);
  assert.ok(speedTarget({ ...base, boost: true }) > v, 'el turbo acelera');
  assert.ok(speedTarget({ ...base, rasLevel: 4 }) > v, 'la racha rasante acelera');
  assert.ok(speedTarget({ ...base, afterTier: 3 }) > v, 'el afterburner acelera');
  assert.ok(speedTarget({ ...base, windF: 0.7 }) < v, 'el viento en contra frena');
});

test('velocidad objetivo: tiene tope, incluso a tiempo infinito', () => {
  const maxed = speedTarget({ t: 1e6, rasLevel: 4, mult: 10, windF: 1, boost: true, afterTier: 5 });
  assert.ok(maxed <= 280 + 5 * 42, `se paso del tope: ${maxed}`);
});

test('viento: sin viento no frena; con viento frena hasta -35%', () => {
  near(windFactor(99, false), 1);
  near(windFactor(0, true), 1);                       // recien empieza a pegar despues de 0.8s
  assert.ok(windFactor(99, true) >= 0.65 - 1e-9, 'el freno no puede pasar de -35%');
});

test('clamp: casos de borde', () => {
  near(clamp(5, 0, 10), 5); near(clamp(-5, 0, 10), 0); near(clamp(15, 0, 10), 10);
  near(clamp01(0.5), 0.5); near(clamp01(-1), 0); near(clamp01(2), 1);
});

// ---------- ESCUADRON (core/squad.js): las vidas como formacion ----------
// La cinematica y el autopiloto no se prueban aca (tocan stores y canvas); esto cubre la
// logica que decide VIDAS y TIEMPOS — donde un off-by-one significa morir gratis.
import { canRelevo, pilotIdx, callsign, relevoPhase, formationSlots,
  RELEVO_WRECK, RELEVO_GRACE, RELEVO_DUR, naftaCompanero,
  alMando, detras, filaOk, filaDeVidas } from '../src/core/squad.js';

test('relevo: el compañero venia ahorrando — entra con MAS que el lider, nunca lleno', () => {
  assert.equal(naftaCompanero(0), 40, 'el que se seco deja un compañero con 40 %');
  assert.equal(naftaCompanero(100), 100);
  for (const f of [0, 10, 50, 90]) assert.ok(naftaCompanero(f) > f && naftaCompanero(f) < 100);
});

test('escuadron: con un solo avion NO hay relevo — morir es morir, como siempre', () => {
  assert.equal(canRelevo(1), false);
  assert.equal(canRelevo(0), false);   // borde: nunca puede relevar "en negativo"
  assert.equal(canRelevo(2), true);
});

test('escuadron: el descuento de vidas nombra al piloto correcto', () => {
  // escuadron de 4: arranca el lider (PATRIA 1); cae uno → asume PATRIA 2; con la ultima
  // vida vuela PATRIA 4. pilotIdx nunca puede pasarse del escuadron.
  assert.equal(pilotIdx(4, 4), 0);
  assert.equal(pilotIdx(4, 3), 1);
  assert.equal(pilotIdx(4, 1), 3);
  assert.equal(pilotIdx(4, 0), 4);     // ya no queda nadie: el "siguiente" no existe
  assert.equal(callsign(0), 'HALCÓN 1');
  assert.equal(callsign(3), 'HALCÓN 4');
});

test('relevo: la ventana de gracia cubre TODA la cinematica y expira al final', () => {
  near(RELEVO_DUR, RELEVO_WRECK + RELEVO_GRACE);       // un solo reloj, sin desfasajes posibles
  assert.equal(relevoPhase(0).beat, 'wreck');
  assert.equal(relevoPhase(RELEVO_WRECK + 0.01).beat, 'handoff');
  assert.ok(relevoPhase(0).invuln, 'invulnerable desde el primer frame');
  assert.ok(relevoPhase(RELEVO_DUR - 0.01).invuln, 'invulnerable hasta el ultimo frame');
  assert.ok(!relevoPhase(RELEVO_DUR - 0.01).done);
  assert.ok(relevoPhase(RELEVO_DUR).done, 'al cumplirse el tiempo devuelve el control');
});

test('formacion: N aviones son N-1 puestos, alternando lados y sin encimarse', () => {
  assert.equal(formationSlots(1).length, 0);           // solo: no hay formacion que dibujar
  const s = formationSlots(8);
  assert.equal(s.length, 7);
  assert.ok(s[0].dx < 0 && s[1].dx > 0, 'el primer par escolta uno por cada lado');
  const seen = new Set(s.map(p => p.dx + '/' + p.dz));
  assert.equal(seen.size, 7, 'dos numerales no pueden volar en el mismo punto');
  for (const p of s) assert.ok(p.dz < 0, 'detras del lider = mas cerca de la camara (z menor)');
});

test('formacion: con 8 aviones (FACIL) toda la escuadrilla entra en la pista, lejos del lente', () => {
  const s = formationSlots(8);
  for (const p of s) assert.ok(p.dz >= -9.5 - 1e-9, `un puesto en dz ${p.dz} queda pegado a la camara`);
  assert.deepEqual(formationSlots(5).map(p => +p.dz.toFixed(2)), [-1.6, -1.6, -6.08, -6.08], 'con dos filas, la de siempre');
});

// ---------- HORIZONTE GIRATORIO (core/horizon.js): cuanto se inclina el mundo ----------
// Lo que se prueba es la REGLA, no el dibujo: que FIJO no mueva nada, que el mundo gire al reves
// que el avion (camara pegada al avion) y que la pirueta le gane al alabeo continuo.
import { horizonRoll, HZ_FIX, HZ_MOVES, HZ_ALL, HZ_FREE, BANK_TILT } from '../src/core/horizon.js';

test('horizonte FIJO: nada lo inclina, ni pirueta ni alabeo', () => {
  assert.equal(horizonRoll(HZ_FIX, Math.PI, 1), 0);
  assert.equal(horizonRoll(HZ_FIX, 0, -1), 0);
});

test('horizonte: el mundo gira al REVES que el avion (la camara rola con el)', () => {
  near(horizonRoll(HZ_MOVES, 1.2, 0), -1.2);
  near(horizonRoll(HZ_ALL, -0.7, 0), 0.7);
});

test('horizonte EN PIRUETAS: el alabeo continuo no lo mueve; TOTAL si', () => {
  assert.equal(horizonRoll(HZ_MOVES, 0, 1), 0, 'sin pirueta, PIRUETAS deja el horizonte quieto');
  near(horizonRoll(HZ_ALL, 0, 1), -BANK_TILT);
  near(horizonRoll(HZ_ALL, 0, -0.5), BANK_TILT * 0.5);
});

test('horizonte: la pirueta y el alabeo se suman (sin salto al entrar), y el alabeo esta acotado', () => {
  near(horizonRoll(HZ_ALL, 2, 1), -2 - BANK_TILT);   // (23/12: borrarlo de golpe al entrar hacia saltar el mundo; la maniobra lo lleva a 0 de a poco)
  near(horizonRoll(HZ_ALL, 2, 0), -2);
  near(horizonRoll(HZ_ALL, 0, 9), -BANK_TILT);  // un bank fuera de rango no puede volcar el mundo
});

// El INSTRUMENTO (horizonte artificial del HUD) no lee lo mismo que el fondo, y es a proposito.
import { attitude, BANK_FULL } from '../src/core/horizon.js';
import { plane } from '../src/core/state.js';
import { run } from '../src/core/run.js';

test('actitud: el instrumento lee el alabeo REAL, no el amortiguado del fondo', () => {
  run.rollT = 0; run.mvRoll = 0;
  plane.bank = 1;
  near(attitude(), BANK_FULL);            // bank ±1 son los ±60 grados del sprite horneado
  // El fondo tiene que quedar por DEBAJO DE LA MITAD de la actitud real. El limite se escribe
  // contra las constantes y no contra un numero fijo a proposito: BANK_TILT es una perilla de
  // sensacion y ya se movio una vez (0.22 → 0.44). Lo que no puede cambiar es la RELACION —
  // el instrumento dice la verdad, la camara amortigua— y eso es lo que se prueba aca.
  near(Math.abs(horizonRoll(HZ_ALL, 0, 1)), BANK_TILT);
  assert.ok(BANK_TILT < BANK_FULL / 2,
    'el fondo se inclina MUCHO menos que la actitud real: el instrumento no miente, la camara si');
  plane.bank = 0; run.mvRoll = 1.4;
  near(attitude(), 1.4);                  // durante la pirueta manda la pirueta
  run.mvRoll = 0;
});

// EL GIRO LIBRE ([Q]/[E]) YA NO GIRA EL MUNDO (autor, 4/10: "que solo gire el avion"): lo rola el dibujo
// del avion (render/plane.js) y `horizonRoll` no lo cuenta en ningun modo.
test('horizonte: el giro libre NO gira el mundo, en ningun modo', () => {
  assert.equal(horizonRoll(HZ_MOVES, 0, 0, 4), 0);
  assert.equal(horizonRoll(HZ_ALL, 0, 0, 4), 0);
  assert.equal(horizonRoll(HZ_FREE, 0, 0, Math.PI), 0, 'boca abajo a voluntad: el mundo sigue derecho');
  near(horizonRoll(HZ_FREE, 1, 0, 2), -1);                     // la pirueta si, el giro libre no
});

test('horizonte: en LIBRE el banqueo sigue sumando, tambien en pirueta', () => {
  near(horizonRoll(HZ_FREE, 0, 1, Math.PI), -BANK_TILT);
  near(horizonRoll(HZ_FREE, 0.5, 1, Math.PI), -0.5 - BANK_TILT);
});

// La RED DE RADAR se funde cuando el mundo se inclina (render/world.js la consulta). El borde que
// importa es el de ABAJO: el modo TOTAL inclina de a poco TODO el tiempo y no debe apagarla nunca.
import { tiltFade, TILT_FADE0, TILT_FADE1 } from '../src/core/horizon.js';

test('inclinacion: la red se apaga RAPIDO — con el mundo torcido no queda nada', () => {
  assert.equal(tiltFade(0), 1);
  assert.equal(tiltFade(TILT_FADE1), 0);
  assert.ok(TILT_FADE1 <= 0.27, `a ${(TILT_FADE1 * 57.3).toFixed(0)} grados todavia se veria`);
  assert.equal(tiltFade(0.35), 0, 'a 20 grados de tonel la red ya no esta');
  assert.equal(tiltFade(Math.PI), 0, 'boca abajo, apagada');
  assert.equal(tiltFade(-Math.PI), 0, 'y da lo mismo para que lado rolaste');
  near(tiltFade((TILT_FADE0 + TILT_FADE1) / 2), 0.5);
});

test('inclinacion: el BANQUEO tambien la funde — es la inclinacion que se VE, no de donde viene', () => {
  // Esto afirma lo CONTRARIO de lo que afirmaba la version anterior de este test, y a proposito.
  // Antes el banqueo estaba excluido del fundido "por construccion", para poder ser agresivo sin
  // apagar la red al doblar en modo TOTAL. Pero con CONTROL POR ALABEO el avion banquea todo el
  // tiempo: la red se quedaba entera justo mientras el mundo estaba torcido. El jugador no ve
  // "una maniobra" ni "un banqueo" — ve el mundo inclinado.
  assert.equal(tiltFade(BANK_TILT), 0,
    `banqueando a fondo en TOTAL (${(BANK_TILT * 57.3).toFixed(0)}°) la red tiene que estar APAGADA, no tenue`);
  assert.ok(TILT_FADE1 < BANK_TILT, 'si el fundido terminara despues del tope de banqueo, quedaria un fantasma');
  assert.equal(tiltFade(0.04), 1, 'pero volando derecho, con el bamboleo normal, sigue entera');
});
// ---------- CONTROL POR ALABEO (core/physics.js) ----------
// Lo que hay que garantizar no es que "se sienta bien" sino que el TECHO no se mueva: es una
// opcion de acople, no de dificultad. Si el tope lateral cambiara, seria otro juego.
import { bankStep, bankVx, BANK_RATE, BANK_MAX, BANK_TURN_V } from '../src/core/physics.js';

test('alabeo: el tope lateral es el MISMO que el del control directo (~30)', () => {
  const top = Math.abs(bankVx(BANK_MAX));
  assert.ok(top > 29 && top < 31, `el tope quedo en ${top}, y el directo esta clavado en 30`);
  assert.equal(bankVx(0), 0, 'con las alas a nivel no hay deriva: vx es cero por definicion');
});

test('alabeo: la respuesta satura de a poco — el ultimo cuarto rinde ~39% menos que el primero', () => {
  const q = [0, 0.25, 0.5, 0.75, 1].map(f => bankVx(BANK_MAX * f));
  for (let i = 1; i < 4; i++)
    assert.ok(q[i + 1] - q[i] < q[i] - q[i - 1], 'cada cuarto tiene que rendir menos que el anterior');
  const primero = q[1] - q[0], ultimo = q[4] - q[3];
  assert.ok(ultimo > primero * 0.5 && ultimo < primero * 0.7,
    `saturacion SUAVE: ni plana ni un muro (ultimo ${ultimo.toFixed(2)} vs primero ${primero.toFixed(2)})`);
  for (let a = -Math.PI; a <= Math.PI; a += 0.05) assert.ok(Math.abs(bankVx(a)) <= BANK_TURN_V + 1e-9);
});

test('alabeo: rolar a fondo llega al tope en ~0.3 s y no lo pasa', () => {
  let b = 0;
  for (let i = 0; i < 18; i++) b = bankStep(b, 1, 1 / 60);   // 0.30 s a fondo
  near(b, BANK_MAX, 0.02);
  for (let i = 0; i < 600; i++) b = bankStep(b, 1, 1 / 60);  // insistir no lo pone de espaldas
  assert.equal(b, BANK_MAX);
  assert.equal(bankStep(0, -1, 99), -BANK_MAX, 'un dt absurdo tampoco lo desborda');
});

test('alabeo: el banqueo SE SOSTIENE — soltar no nivela las alas de golpe', () => {
  // Es LA diferencia con el control directo, y estuvo rota: con BANK_BACK = 4.5 las alas volvian
  // solas en 0.2 s, soltar cortaba el viraje igual que siempre y los dos esquemas se sentian
  // identicos. Este test es el que no deja que vuelva a pasar.
  const tras = s2 => { let b = BANK_MAX; for (let i = 0; i < 60 * s2; i++) b = bankStep(b, 0, 1 / 60); return b; };
  assert.ok(tras(0.5) > BANK_MAX * 0.4, `medio segundo despues de soltar tenes que seguir banqueado (${tras(0.5)})`);
  assert.ok(tras(2) < BANK_MAX * 0.12, 'pero a los 2 s ya tiene que estar practicamente a nivel');
  // CONTRA-ROLAR tiene que ser bastante mas rapido que esperar: es lo que premia volar activo
  let b = BANK_MAX, n = 0;
  while (b > 0 && n < 600) { b = bankStep(b, -1, 1 / 60); n++; }
  assert.ok(n / 60 < 0.35, `contra-rolar deberia cortar en menos de 0.35 s, tardo ${(n / 60).toFixed(2)}`);
});

test('alabeo: es simetrico entre los dos lados', () => {
  near(bankStep(0.4, 1, 0.1), -bankStep(-0.4, -1, 0.1));
  near(bankStep(0.4, 0, 0.1), -bankStep(-0.4, 0, 0.1));
});

// ---------- MOTOR DE LINEAS del modo historia (core/dialogue.js, SPEC_MODO_HISTORIA F1) ----------
// Se prueba aca y no a ojo porque lo que tiene que ser EXACTO es el tiempo: el `hold` de 4 s
// despues de "El Vasco tenia quince años" es la escena entera. Un motor que lo respeta "casi"
// no se nota mirando y arruina la unica actuacion que tiene un juego sin voces.
const dlgMod = await import('../src/core/dialogue.js');
const { dlg, startSeq, stepDialogue, pressDialogue, canAdvance, holdLeft, txtOf, line, scene,
        sceneFromScreen, splitSpeaker, seqFromScreens, autoSecs, TYPE_CPS, HOLD_MAX } = dlgMod;
const { SCENES } = await import('../src/data/story.js');

/** Corre el motor `s` segundos a 60 fps (como el juego). */
const run60 = s => { for (let i = 0; i < Math.round(s * 60); i++) stepDialogue(1 / 60); };
const locker = () => startSeq([SCENES.M07_LOCKER], 'es');

test('historia: el fixture del locker esta completo y con sus holds', () => {
  const sc = SCENES.M07_LOCKER;
  assert.equal(sc.lineas.length, 6);
  assert.deepEqual(sc.lineas.map(l => l.hold), [2.0, 1.0, 2.5, 1.5, 4.0, 2.0]);
  // IDs estables, de 10 en 10 y sin repetir (regla D1 — lo que habilita voces y traduccion)
  assert.deepEqual(sc.lineas.map(l => l.id), [
    'M07_LOCKER_010', 'M07_LOCKER_020', 'M07_LOCKER_030',
    'M07_LOCKER_040', 'M07_LOCKER_050', 'M07_LOCKER_060']);
  assert.equal(new Set(sc.lineas.map(l => l.id)).size, 6);
});

test('historia: tipea letra por letra y termina a los caracteres/CPS', () => {
  locker();
  const n = txtOf(line()).length;
  assert.equal(dlg.typed, 0);
  run60(0.5);
  assert.ok(dlg.typed > 0 && dlg.typed < n, `a mitad de camino, no de golpe (${dlg.typed}/${n})`);
  assert.equal(dlg.done, false);
  run60(n / TYPE_CPS + 0.1);
  assert.equal(dlg.typed, n);
  assert.equal(dlg.done, true);
});

test('historia: un toque COMPLETA la linea, no la saltea (RF-02)', () => {
  locker();
  run60(0.2);
  assert.equal(pressDialogue(), 'complete');
  assert.equal(dlg.typed, txtOf(line()).length, 'el texto queda entero en pantalla');
  assert.equal(dlg.li, 0, 'y seguimos en la MISMA linea');
});

test('historia: el hold no se puede saltear, y dura lo que dice hasta el techo (RF-07)', () => {
  // La linea 010 pide 2.0 s y el techo (HOLD_MAX) los recorta: lo que NO cambia es que mientras
  // corre el silencio el toque se ignora, que es la regla que RF-07 protege.
  locker();
  const espera = Math.min(2.0, HOLD_MAX);
  pressDialogue();                                   // completa la linea 010 (hold 2.0)
  assert.equal(canAdvance(), false, 'apenas termina de tipearse ya esta en silencio');
  near(holdLeft(), espera, 1e-9);
  run60(espera - 0.1);
  assert.equal(pressDialogue(), null, 'el toque se IGNORA mientras corre el hold');
  assert.equal(dlg.li, 0);
  assert.ok(holdLeft() > 0);
  run60(0.12);                                       // pasado el silencio
  assert.equal(holdLeft(), 0);
  assert.equal(canAdvance(), true);
  assert.equal(pressDialogue(), 'next');
  assert.equal(dlg.li, 1);
});

test('historia: el silencio del Vasco lo recorta el TECHO, y el guion lo sigue pidiendo entero', () => {
  // Este test cambio a proposito (19/8/2026). Antes exigia los 4.0 s clavados del spec §6 — "el
  // silencio ES la escena" —; jugado, esa espera se sentia muerta y el autor puso techo de
  // HOLD_MAX. Lo que se prueba ahora son las DOS mitades de esa decision: que en pantalla se
  // respeta el techo, y que el DATO del guion sigue diciendo 4.0 (la intencion del director no se
  // borro — subir HOLD_MAX la devuelve intacta).
  const linea = SCENES.M07_LOCKER.lineas[4];
  assert.equal(linea.hold, 4.0, 'el guion tiene que seguir pidiendo sus 4 segundos');
  locker();
  for (let i = 0; i < 4; i++) { pressDialogue(); dlg.t += 99; stepDialogue(0); pressDialogue(); }
  assert.equal(dlg.li, 4, 'estamos en la linea del Vasco');
  assert.equal(txtOf(line()), 'El Vasco tenía quince años.');
  pressDialogue();                                   // completar el tipeo
  let s = 0;
  while (pressDialogue() === null && s < 10) { stepDialogue(1 / 60); s += 1 / 60; }
  assert.ok(Math.abs(s - HOLD_MAX) < 1 / 30, `el silencio duro ${s.toFixed(3)} s, el techo es ${HOLD_MAX}`);
});

test('historia: la secuencia se termina y avisa UNA vez (no se pasa de largo)', () => {
  locker();
  let guard = 0;
  for (;;) {
    const r = pressDialogue();
    if (r === 'end') break;
    if (r === null) dlg.t += 99;                     // esperar el hold de turno
    stepDialogue(0);
    assert.ok(++guard < 200, 'la escena no termina nunca');
  }
  assert.equal(dlg.li, 5, 'termina en la ULTIMA linea, no en una vacia');
});

test('historia: sin ningun asset la escena igual corre entera (P2)', () => {
  // El motor no mira imagenes ni sonidos: placa/retrato/ambiente son nombres que el render
  // resuelve o descarta. Si algun dia esto deja de ser cierto, la campaña se cuelga sin assets.
  const sc = SCENES.M07_LOCKER;
  assert.ok(sc.placa && sc.ambiente, 'la escena los DECLARA...');
  locker();
  for (const l of sc.lineas) { assert.ok(txtOf(line()).length > 0); pressDialogue(); dlg.t += 99; stepDialogue(0); pressDialogue(); }
  assert.equal(scene().id, 'M07_LOCKER');
});

test('historia: una linea puede cambiar de registro sin cortar la escena', () => {
  // el dorso de la foto (030) es un CUADRO adentro de una escena VN — la mezcla es por linea
  const l = SCENES.M07_LOCKER.lineas[2];
  assert.equal(l.tipo, 'CUADRO');
  assert.equal(l.img, 'M7_FOTO_DORSO');
  assert.equal(SCENES.M07_LOCKER.tipo, 'VN');
});

test('historia: el adaptador entiende quien habla en el guion viejo', () => {
  assert.deepEqual(splitSpeaker('PUMA: pegado al agua'), { personaje: 'PUMA', txt: 'pegado al agua' });
  assert.deepEqual(splitSpeaker('EL TURCO: la estrellita'), { personaje: 'EL TURCO', txt: 'la estrellita' });
  assert.deepEqual(splitSpeaker('CÓNDOR: autorizada pista dos'), { personaje: 'CÓNDOR', txt: 'autorizada pista dos' });
  // el cuaderno de Mateo NO es un hablante: "Viejo:" no esta en mayusculas, es narracion
  assert.equal(splitSpeaker('Viejo: llegamos.').personaje, null);
  assert.equal(splitSpeaker('La pava empieza a chiflar.').personaje, null);
});

test('historia: el adaptador convierte una pantalla vieja en escena', () => {
  const s = sceneFromScreen({ img: 'M1_3', title: 'LA LÍNEA DE VUELO',
    paras: ['PUMA: regla numero uno.', 'El Vasco se persigna.'] }, 'STORYM1_9');
  assert.equal(s.tipo, 'VN');
  assert.equal(s.titulo, 'LA LÍNEA DE VUELO');
  assert.equal(s.lineas.length, 2);
  assert.deepEqual(s.lineas.map(l => l.id), ['STORYM1_9_010', 'STORYM1_9_020']);
  assert.equal(s.lineas[0].personaje, 'PUMA');
  assert.equal(s.lineas[1].personaje, null);
  assert.equal(s.lineas[0].hold, 0, 'el guion viejo no tiene holds: caen a 0, no se inventan');
  // los registros del cuaderno y de la carta se conservan
  assert.equal(sceneFromScreen({ style: 'tierra', paras: ['a'] }, 'X').tipo, 'TIERRA');
  assert.equal(sceneFromScreen({ style: 'carta', paras: ['a'] }, 'X').tipo, 'CARTA');
  // la tarjeta previa al nivel: el titulo es el nombre de la mision, el objetivo es la linea
  const card = sceneFromScreen({ level: 'MISIÓN 1', obj: 'Objetivo: volar bajo' }, 'X');
  assert.equal(card.tipo, 'TARJETA');
  assert.equal(card.titulo, 'MISIÓN 1');
  assert.equal(card.lineas.length, 1);
});

test('historia: una escena sin lineas no cuelga la secuencia', () => {
  startSeq(seqFromScreens([{ level: 'MISIÓN 1' }, { paras: ['unica linea'] }], 'x'), 'es');
  assert.equal(dlg.done, true, 'sin texto que tipear ya esta lista');
  assert.equal(pressDialogue(), 'scene');
  assert.equal(dlg.si, 1);
});

test('historia: el auto-avance usa la formula del sistema de dialogo (RF-03)', () => {
  near(autoSecs(12, 0), 1.6, 1e-9);                  // el minimo protege las lineas cortas
  near(autoSecs(120, 0), 10, 1e-9);                  // 12 caracteres por segundo
  near(autoSecs(120, 2.5), 12.5, 1e-9);              // y el hold se suma SIEMPRE
  locker();
  assert.equal(dlg.auto, false, 'apagado por defecto');
  dlg.auto = true;
  const n = txtOf(line()).length;
  run60(autoSecs(n, 2.0) - 0.1);
  assert.equal(dlg.li, 0);
  const before = dlg.li;
  let fired = null;
  for (let i = 0; i < 20 && !fired; i++) fired = stepDialogue(1 / 60);
  assert.equal(fired, 'auto', 'pasado el tiempo pide avanzar solo');
  assert.equal(before, 0);
  dlg.auto = false;
});

import { moveAllowed } from '../src/data/upgrades.js';

// ---------- MEJORAS DEL PICHON: que piruetas SALEN ----------
// La regla no tiene sintoma visible cuando se rompe: la pirueta simplemente deja de salir y se lee
// como que el combo no anda. Por eso se prueba acá y no a mano.
test('mejoras: fuera de campaña salen todas, tengas o no el banco', () => {
  assert.equal(moveAllowed('jink', { campaign: false, owned: [], off: {} }), true);
  assert.equal(moveAllowed('jink', { campaign: false, owned: null, off: null }), true);
});

test('mejoras: en campaña solo salen las GANADAS', () => {
  const owned = ['mask', 'splits'];
  assert.equal(moveAllowed('mask', { campaign: true, owned, off: {} }), true);
  assert.equal(moveAllowed('jink', { campaign: true, owned, off: {} }), false,
    'una pirueta que el guion todavia no invento no puede salir');
});

test('mejoras: apagarla desde el menu la saca aunque la tengas ganada', () => {
  const owned = ['mask'];
  assert.equal(moveAllowed('mask', { campaign: true, owned, off: { mask: 1 } }), false);
  assert.equal(moveAllowed('mask', { campaign: false, owned: [], off: { mask: 1 } }), false,
    'apagada es apagada en todos los modos: es una preferencia, no una regla de campaña');
});

test('mejoras: prenderla de nuevo la devuelve al aire', () => {
  const off = { mask: 1 };
  delete off.mask;                                   // exactamente lo que hace la fila del menu
  assert.equal(moveAllowed('mask', { campaign: true, owned: ['mask'], off }), true);
});

test('mejoras: acepta un Set ademas de un array (owned viaja de las dos formas)', () => {
  assert.equal(moveAllowed('mask', { campaign: true, owned: new Set(['mask']), off: {} }), true);
  assert.equal(moveAllowed('jink', { campaign: true, owned: new Set(['mask']), off: {} }), false);
});

// ---------- INTEGRIDAD / MODELOS DE SALUD (src/core/damage.js) ----------
// La regla que sostiene todo el sistema: te DISPARAN → daño; CHOCAS algo → muerte, en los tres
// modos. Si esto se afloja, el rasante deja de tener consecuencias y el juego cambia de genero.
// (El ROCE con el agua ya no entra en "chocar": desde el 11/9, con chapa, pasa por el ESCUDO —
// ver los tests de escudo, abajo. La cara de una ola, un mastil o una barranca siguen matando.)
import { applyHit, effects, tierOf, isFatal, DMG_MODES, DMG, absorber, dmgRoce, recargar, ESCUDO, SQUAD_GOLPE, agonia } from '../src/core/damage.js';
import { scrapeLimit as limRoce } from '../src/core/physics.js';

test('averias: en el modo ESCUADRON los impactos caen de una, salvo los livianos que comen la salud (13/12)', () => {
  for (const c of Object.keys(DMG)) {
    if (SQUAD_GOLPE[c]) continue;
    assert.equal(applyHit(100, c, 'squad').down, true, c + ' deberia caer en modo escuadron');
  }
  // la rafaga del Harrier: 13 tiros (23/12: daño leve, eran 5); la popa del escape: 3 — y cada uno saca su "-N"
  let h = 100, n = 0; while (!applyHit(h, 'death_aden', 'squad').down) { h = applyHit(h, 'death_aden', 'squad').integ; n++; }
  assert.equal(n + 1, 13, 'la rafaga del Harrier tira al 13er tiro');
  h = 100; n = 0; while (!applyHit(h, 'death_popa', 'squad').down) { h = applyHit(h, 'death_popa', 'squad').integ; n++; }
  assert.equal(n + 1, 3, 'la popa tira al 3er tiro');
  assert.equal(applyHit(100, 'death_aden', 'squad').dmg, SQUAD_GOLPE.death_aden);
  assert.deepEqual(effects(20, 'squad'), effects(100, 'squad'), 'en ESCUADRON el avion vuela igual hasta caer');
  assert.ok(agonia(10, 'squad') > 0, 'en ESCUADRON tambien humea cuando le queda poco');
});

test('averias: chocar MATA en los tres modos (el mar no negocia)', () => {
  for (const m of DMG_MODES) {
    assert.equal(applyHit(100, 'death_sea', m).down, true, 'mar en modo ' + m);
    assert.equal(applyHit(100, 'death_mast', m).down, true, 'mastil en modo ' + m);
    assert.equal(applyHit(100, 'death_cliff', m).down, true, 'barranca en modo ' + m);
  }
  assert.equal(isFatal('death_sea'), true);
  assert.equal(isFatal('death_aa'), false, 'que te tiren no es chocar');
  assert.equal(isFatal('death_aden'), false, '7/12: la rafaga del Harrier daña, no mata de una');
  assert.ok(DMG.death_aden < DMG.death_gunfire, 'como metralleta: un poco');
});

test('averias: por integridad el avion AGUANTA y recien cae al vaciarse', () => {
  let integ = 100, caidas = 0, golpes = 0;
  while (golpes < 10) {
    const r = applyHit(integ, 'death_aa', 'integ');
    integ = r.integ; golpes++;
    if (r.down) { caidas++; break; }
  }
  assert.equal(caidas, 1);
  assert.equal(golpes, 3, 'tres antiaereos (34 c/u) tienen que bajar un avion entero');
});

test('averias: el modo VISUAL cuenta el daño igual pero NO toca el desempeño', () => {
  const r = applyHit(100, 'death_aa', 'visual');
  assert.equal(r.integ, 66, 'la integridad baja lo mismo que en integ');
  assert.equal(r.down, false);
  // ...y sin embargo el avion responde como nuevo: esa es toda la diferencia entre los dos modos
  assert.equal(effects(30, 'visual').turbo, true);
  assert.equal(effects(30, 'visual').spd, 1);
  assert.equal(effects(30, 'integ').turbo, false, 'en integ, a 30% ya no hay turbo');
});

// EL ESCUDO (11/9): la amarilla para todo el daño antes de la chapa, y vuelve sola; la blanca no.
test('escudo: para primero, y a la chapa pasa solo lo que sobra', () => {
  const a = absorber(1, 100, DMG.death_gunfire);
  assert.equal(a.integ, 100, 'una trazadora con el escudo lleno no toca la chapa');
  assert.ok(a.escudo > 0 && a.escudo < 1);
  const b = absorber(a.escudo, a.integ, DMG.death_aa);
  assert.ok(Math.abs(b.aChapa - (DMG.death_aa - (ESCUDO.pts - DMG.death_gunfire))) < 1e-9,
    'lo que no cabe en el escudo va a la chapa: ' + b.aChapa);
  assert.equal(b.escudo, 0);
  assert.equal(absorber(0, 10, DMG.death_missile).down, true, 'sin escudo y con poca chapa, un misil te baja');
});

test('escudo: el agua pega mas que una bala, a cualquier velocidad', () => {
  for (let spd = 60; spd <= 340; spd += 20) for (const boost of [false, true]) {
    const lim = limRoce(spd, boost);
    assert.ok(dmgRoce(1, lim) > DMG.death_gunfire, `un segundo de roce a ${spd} tiene que costar mas que una trazadora`);
    assert.ok(Math.abs(dmgRoce(lim, lim) - ESCUDO.pts) < 1e-9, 'el escudo entero dura justo el margen de roce de siempre');
  }
});

test('escudo: vuelve solo despues de la demora', () => {
  let e = 0, q = ESCUDO.demora, t = 0;
  while (e < 1 && t < 20) { const r = recargar(e, q, 0.05); e = r.escudo; q = r.quieto; t += 0.05; }
  assert.equal(e, 1);
  assert.ok(Math.abs(t - (ESCUDO.demora + ESCUDO.llenar)) < 0.15, 'demora + llenado: ' + t.toFixed(2) + ' s');
});

test('averias: los escalones degradan en orden y el ultimo deja SOLO LO BASICO', () => {
  assert.equal(tierOf(100).id, 'ok');
  assert.equal(tierOf(60).id, 'hit');
  assert.equal(tierOf(30).id, 'dmg');
  assert.equal(tierOf(10).id, 'crit');
  assert.equal(tierOf(0).id, 'crit', 'cero cae en el ultimo escalon, no fuera de la tabla');
  const [ok, hit, dmg, crit] = [100, 60, 30, 10].map(v => effects(v, 'integ'));
  assert.ok(ok.spd > hit.spd && hit.spd > dmg.spd && dmg.spd > crit.spd, 'la punta baja monotona');
  assert.equal(ok.turbo && hit.turbo, true);
  assert.equal(dmg.turbo || crit.turbo, false, 'el turbo se pierde de AVERIADO para abajo');
  assert.equal(crit.moves, false, 'en critico no salen piruetas: solo volar y disparar');
});

// ---------- EL CLIMAX DE CADA MISION (SPEC_MODO_PASADA RF-14) ----------
import { MISSIONS, climaxOf, climaxDeclarado } from '../src/data/missions.js';
import { CLIMAX_EN_CUARENTENA, CLIMAX_SUPLENTE, MODOS_EN_CUARENTENA, climaxEnCuarentena, modoEnCuarentena } from '../src/data/cuarentena.js';

test('climax: es DATO de la mision (RF-14), y eso lo sigue diciendo el DECLARADO', () => {
  // El criterio de aceptacion de RF-14, literal: cambiar el campo cambia el climax sin tocar
  // codigo. Se prueba con misiones inventadas y no solo con las de la campaña.
  // OJO: se prueba contra `climaxDeclarado` y no contra `climaxOf`, porque desde la cuarentena
  // (PLAN_REFACTOR §4b) son dos preguntas distintas — que PIDE la mision, y que se JUEGA hoy.
  assert.equal(climaxDeclarado({ goal: { kind: 'ship' } }), 'pasada', 'sin campo, una mision con buque pide la PASADA');
  assert.equal(climaxDeclarado({ goal: { kind: 'ship' }, climax: 'arena' }), 'arena');
  assert.equal(climaxDeclarado({ goal: { kind: 'distance' } }), null, 'sin buque no hay climax: la cierra el PASILLO');
  assert.equal(climaxDeclarado({ goal: { kind: 'distance' }, climax: 'arena' }), null, 'el campo no le inventa un buque');
  assert.equal(climaxDeclarado({ goal: { kind: 'ship' }, climax: 'pulso' }), 'pulso');
});

test('cuarentena: lo apartado juega el suplente, y el dato del autor queda INTACTO debajo', () => {
  // EL CUSTODIO DE RF-A. La cuarentena tiene que ser reversible con un renglon de dato: si
  // alguien "arregla" esto pisando data/missions.js, la vuelta deja de existir y nadie se
  // acuerda de que misiones pedian que. Estos asserts son los que no lo dejan pasar.
  for (const c of CLIMAX_EN_CUARENTENA) {
    assert.equal(climaxOf({ goal: { kind: 'ship' }, climax: c }), CLIMAX_SUPLENTE, `${c} esta apartado: juega el suplente`);
    assert.equal(climaxDeclarado({ goal: { kind: 'ship' }, climax: c }), c, `${c} SIGUE declarado: la cuarentena no pisa el dato`);
  }
  assert.ok(!climaxEnCuarentena(CLIMAX_SUPLENTE), 'el suplente no puede estar el mismo apartado');
  assert.equal(climaxOf({ goal: { kind: 'distance' }, climax: 'arena' }), null, 'sin buque sigue sin haber climax');
  // el suplente pasa derecho: una mision que ya pedia LA SUELTA no se toca, y EL PULSO declarado (el del Exocet) tampoco
  assert.equal(climaxOf({ goal: { kind: 'ship' }, climax: 'suelta' }), 'suelta');
  assert.equal(climaxOf({ goal: { kind: 'ship' }, climax: 'pulso' }), 'pulso');
});

test('cuarentena: HOY no queda ninguna mision jugando algo apartado', () => {
  const conBuque = MISSIONS.filter(m => m.goal.kind === 'ship');
  assert.ok(conBuque.length > 0, 'la campaña tiene misiones con buque');
  assert.ok(conBuque.every(m => !climaxEnCuarentena(climaxOf(m))), 'ninguna mision entra a un climax apartado');
  assert.equal(MISSIONS.filter(m => m.goal.kind !== 'ship').every(m => climaxOf(m) === null), true);
  // y los modos apartados no pueden ser cualquier cosa: los dos que el plan nombra, y la PERSECUCION
  // desde el 4/10 (autor: "no funciona bien y no queda claro")
  assert.deepEqual([...MODOS_EN_CUARENTENA].sort(), ['arena', 'pasadas', 'persec'], 'los modos apartados son MINUTOS SAGRADOS, PASADAS MORTALES y PERSECUCION');
  assert.ok(modoEnCuarentena('arena') && modoEnCuarentena('pasadas') && !modoEnCuarentena('cycle'));   // APARTADO (guarda)
});

// APARTADO (guarda): este test y el de arriba nombran los modos apartados a proposito — custodian la cuarentena
test('cuarentena: ningun script recorre ni entra a un modo apartado fuera de una guarda rotulada', async () => {
  // (18/12, el autor via DEMO: la matriz del HUD y el test de los relojes recorrian la PERSECUCION apartada y se decidio
  // con eso). La lista de modos de cualquier recorrido sale de data/cuarentena.js MODOS_JUGABLES / MODOS_NODE; lo que
  // custodia el codigo apartado (npm run pasada, persec, chancha, smoke…) se rotula `APARTADO (guarda)` en la linea, en
  // la de arriba o en la cabecera del archivo (primeras 20 lineas), y dice que cuida codigo apartado, no el juego.
  const { MODOS_JUGABLES, MODOS_RAPIDOS } = await import('../src/data/cuarentena.js');
  assert.deepEqual(MODOS_JUGABLES.map(m => m.id), MODOS_RAPIDOS.filter(id => !modoEnCuarentena(id)), 'MODOS_JUGABLES = el menu menos la cuarentena');
  const fs = await import('node:fs'), path = await import('node:path');
  const dir = path.dirname(new URL(import.meta.url).pathname);
  const q = MODOS_EN_CUARENTENA.join('|'), jug = MODOS_JUGABLES.map(m => m.id).join('|');
  const ENTRA = new RegExp(`(__ciclo\\([^)]*|__chamodo\\(|__prb\\(|gameMode\\s*===?\\s*)['"](${q})['"]`);
  const QUOTA = new RegExp(`['"](${q})['"]`), JUGQ = new RegExp(`['"](${jug})['"]`);
  const malos = [];
  const archivos = [];
  (function recorrer(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      if (e.name === 'node_modules' || e.name.startsWith('.')) continue;
      const f = path.join(d, e.name);
      if (e.isDirectory()) recorrer(f); else if (/\.(m?js)$/.test(e.name)) archivos.push(f);
    }
  })(dir);
  for (const f of archivos) {
    const ls = fs.readFileSync(f, 'utf8').split('\n');
    if (ls.slice(0, 20).some(l => l.includes('APARTADO (guarda)'))) continue;
    ls.forEach((l, i) => {
      if (/^\s*\/\//.test(l)) return;
      const recorre = QUOTA.test(l) && JUGQ.test(l), entra = ENTRA.test(l);
      if (!recorre && !entra) return;
      if (l.includes('APARTADO (guarda)') || (i && ls[i - 1].includes('APARTADO (guarda)'))) return;
      malos.push(`${path.relative(dir, f)}:${i + 1}: ${l.trim().slice(0, 100)}`);
    });
  }
  assert.deepEqual(malos, [], 'modos apartados en un recorrido o una entrada sin `APARTADO (guarda)`; los jugables salen de data/cuarentena.js MODOS_JUGABLES');
});

test('climax: la campaña respeta la regla del autor — la mayoria PASADA, el ARENA ocasional', () => {
  // Se mide sobre lo DECLARADO: la cuarentena aparta el climax, no borra el diseño. El dia que
  // se levante, la campaña tiene que volver exactamente a esto sin que nadie reconstruya nada.
  const conBuque = MISSIONS.filter(m => m.goal.kind === 'ship');
  const arena = conBuque.filter(m => climaxDeclarado(m) === 'arena');
  assert.ok(conBuque.every(m => ['pasada', 'arena', 'pulso'].includes(climaxDeclarado(m))), 'ningun climax desconocido');
  assert.ok(arena.length * 2 < conBuque.length, 'el ARENA tiene que ser la excepcion, no la regla');
  // m5 y m14 desde el guion 3.0: el callejon de San Carlos y el final. Eran m4 y m12 con las
  // doce misiones viejas — el renumerado los corrio un lugar cada uno, no cambio la decision.
  assert.deepEqual(arena.map(m => m.id), ['m5', 'm14'], 'el callejon de San Carlos y el final');
});

// ---------- EL CARRIL CUBRE LA ZONA DE VUELO (bug del 16/8: la punta era refugio) ----------
import { FLY_X, SPAWN_X, SPAWN_EDGE, SPAWN_X0, SPAWN_DENS } from '../src/data/tuning.js';
import { hitbox, planeBox } from '../src/core/hitbox.js';

test('carril: no existe una punta del pasillo donde no te pueda tocar nada', () => {
  // EL BUG, reportado jugando: "si me pongo BIEN EN LA PUNTA del pasillo, paso todo sin
  // colisionar". Era exacto — FLY_X 38 contra SPAWN_X 33 dejaba 5 unidades a cada lado donde no
  // nacia nada, y un obstaculo del carril mas externo no llegaba a tocarte. Medido en el juego:
  // en el centro morias a los 15-18 s sin esquivar; en la punta sobrevivias indefinidamente.
  //
  // Esta prueba es PURA y por eso vale mas que volar 26 segundos: la geometria no tiene varianza.
  // El obstaculo mas ANGOSTO es el que manda — si ese llega, llegan todos.
  const { pw } = planeBox(false);
  const angosto = Math.min(
    hitbox({ type: 'helo', y: 8 }).hw,     // aereo
    hitbox({ type: 'mast', h: 6 }).hw,     // de superficie
  );
  const alcance = angosto + pw;
  assert.ok(SPAWN_X >= FLY_X,
    `el carril (${SPAWN_X}) tiene que llegar al menos hasta el limite de vuelo (${FLY_X})`);
  // y con margen: si el carril terminara JUSTO en FLY_X, el borde veria la mitad de obstaculos que
  // el centro (de un lado no hay de donde vengan) y volar pegado a la pared seguiria siendo barato
  assert.ok(SPAWN_EDGE >= alcance - 1,
    `el margen del carril (${SPAWN_EDGE}) tiene que cubrir el alcance del obstaculo mas angosto (${alcance})`);
});

test('carril: ensancharlo NO cambia la dificultad del medio', () => {
  // El caudal de obstaculos se mide por DISTANCIA, no por ancho: repartir los mismos en un carril
  // mas ancho baja la densidad que el jugador siente. Arreglar un exploit no puede volver el juego
  // mas facil de rebote, asi que la cadencia se compensa en la MISMA proporcion.
  assert.ok(Math.abs(SPAWN_DENS - SPAWN_X0 / SPAWN_X) < 1e-9, 'la compensacion sale de la geometria, no de un numero a ojo');
  assert.ok(SPAWN_DENS < 1, 'el carril se ensancho, asi que se siembra mas seguido');
});

// ---------------- EL PULSO: la escalada de la prueba (core/pulso.js) ----------------
// Es la unica perilla de dificultad del climax, y si se rompe no da error: simplemente la prueba
// queda regalada o imposible, y eso solo se descubre jugando la campaña entera.
import { beatFor, barsFor, errFor, poolFor, armar,
  parSecsFor, sellosDe, puntosDe, sellosN, exoCombos } from '../src/core/pulso.js';
import { EXO_DIF, PULSO, PULSO_PREMIO, PULSO_CLASE, COMPASES, PULSO_IMPACTO, POOL_BASICO } from '../src/data/pulso.js';

test('pulso: el margen se achica con el nivel y con el flak', () => {
  assert.ok(beatFor(0, 0) > beatFor(1, 0), 'la ultima mision tiene que apretar mas que la primera');
  near(beatFor(0, 0), PULSO.T_BEAT[0]);
  near(beatFor(1, 0), PULSO.T_BEAT[1]);
  assert.ok(beatFor(0.5, 2) < beatFor(0.5, 0), 'cada grado de flak tiene que costar aire');
  // fuera de rango no puede devolver basura: el t01 lo calcula game.js y un off-by-one no puede
  // convertirse en un margen negativo (la prueba fallaria sola en el primer cuadro)
  assert.ok(beatFor(-3, 0) > 0 && beatFor(9, 9) > 0);
});

test('pulso: la secuencia crece con el nivel y la zona brava pide una mas', () => {
  assert.ok(barsFor(1, 0) > barsFor(0, 0), 'la campaña tiene que ir pidiendo mas');
  assert.equal(barsFor(0.5, 1) - barsFor(0.5, -1), 2, 'polvorin pide dos compases mas que el radar');
  assert.ok(barsFor(0, -1) >= 0, 'la zona facil del primer nivel no puede pedir compases negativos');
  // el techo del plan: la prueba entera no pasa de ~10 s (§6.3). Peor caso = ultima mision,
  // zona brava, margen minimo.
  const peor = (barsFor(1, 1) + 1) * beatFor(1, 0);
  assert.ok(peor <= 10, `la prueba mas larga da ${peor.toFixed(1)} s y no puede pasar de 10`);
});

test('pulso: el perdon existe al principio y se termina', () => {
  assert.equal(errFor(0), 1, 'en las primeras misiones se perdona un error');
  assert.equal(errFor(1), 0, 'al final no se perdona nada');
});

test('pulso: en campaña el examen SOLO toma lo aprendido (regla 1)', () => {
  // sin libreta no hay piruetas que pedir: la secuencia queda en el remate, que es exactamente
  // lo unico que el juego enseño hasta la primera mision. No es un pool vacio por error.
  assert.equal(poolFor({ campaign: true, owned: [] }).length, 0);
  assert.deepEqual(armar([], 3), ['Z'], 'sin pool aprendido la secuencia es solo la suelta');
  // con una aprendida, esa y nada mas
  const p = poolFor({ campaign: true, owned: ['breakt'] });
  assert.ok(p.length > 0 && p.every(c => c.move === 'breakt'));
  // y una apagada a mano no puede colarse en el examen
  assert.equal(poolFor({ campaign: true, owned: ['breakt'], off: { breakt: 1 } }).length, 0);
});

test('pulso: fuera de campaña rige el pool basico', () => {
  const p = poolFor({ campaign: false });
  assert.ok(p.length === POOL_BASICO.length && p.every(c => POOL_BASICO.includes(c.seq)));
});

test('pulso: la secuencia no repite maniobra seguida y termina soltando', () => {
  const pool = poolFor({ campaign: false });
  for (let i = 0; i < 40; i++) {
    const s = armar(pool, 4, () => (i * 0.137 + 0.01) % 1);
    assert.equal(s[s.length - 1], 'Z', 'toda secuencia termina en el remate');
    for (let k = 1; k < s.length - 1; k++) {
      const a = COMPASES.find(c => c.seq === s[k - 1]), b = COMPASES.find(c => c.seq === s[k]);
      assert.notEqual(a.move, b.move, 'dos compases seguidos no pueden ser la misma maniobra');
    }
  }
});

// EL TEST DE LAS TRES ZONAS SE BORRO (15/9). Medía que cada zona arrancara con una tecla distinta
// —porque el primer toque elegia el carril— y la zona se fue del juego entera: no hay carriles ni
// eleccion. La secuencia es una sola y la arma `armar`, que sigue probado arriba.

// ---------------- EL PULSO: el premio (Q3) ----------------
// Mismo motivo que la escalada: un premio desbalanceado no da error, solo paga de mas o de menos,
// y eso se descubre recien mirando el recuento de diez misiones.

test('pulso: el par de velocidad sale del margen vigente, no de un numero fijo', () => {
  // asi el sello es igual de alcanzable en la primera mision (margen holgado) que en la ultima
  const facil = parSecsFor(3, beatFor(0, 0)), duro = parSecsFor(3, beatFor(1, 0));
  assert.ok(facil > duro, 'con menos margen, el par tiene que ser mas corto');
  near(facil / (3 * beatFor(0, 0)), PULSO_PREMIO.PAR);
  assert.equal(parSecsFor(0, 2), 0);
  assert.ok(parSecsFor(-2, -2) >= 0, 'no puede haber un par negativo');
});

test('pulso: los dos sellos miden dos cosas distintas', () => {
  // ERAN TRES: el tercero premiaba haber elegido la zona brava, y se fue con la zona (15/9) — no
  // se puede premiar una decision que el jugador ya no toma. Quedan los dos que miden LA MANO.
  const s = sellosDe({ errs: 0, secs: 1, par: 3 });
  assert.deepEqual(s, { limpio: true, rapido: true });
  assert.equal(sellosN(s), 2);
  // un error se lleva SOLO el sello limpio: el otro se gano y no se pierde
  assert.deepEqual(sellosDe({ errs: 1, secs: 1, par: 3 }), { limpio: false, rapido: true });
  // llegar justo en el par cuenta como rapido; pasarse, no
  assert.equal(sellosDe({ errs: 0, secs: 3, par: 3 }).rapido, true);
  assert.equal(sellosDe({ errs: 0, secs: 3.01, par: 3 }).rapido, false);
  // sin datos no puede inventar sellos que no se ganaron (salvo `limpio`, que es no haber errado)
  assert.deepEqual(sellosDe({}), { limpio: true, rapido: false });
});

test('pulso: el premio paga una base y la suman los sellos', () => {
  const base = PULSO_IMPACTO.pts;
  const nada = { limpio: false, rapido: false };
  assert.equal(puntosDe(base, nada), base, 'sin sellos se paga la base y nada mas');
  const todo = { limpio: true, rapido: true };
  near(puntosDe(base, todo) / base, 1 + PULSO_PREMIO.LIMPIO + PULSO_PREMIO.RAPIDO);
  assert.ok(puntosDe(base, todo) > puntosDe(base, nada), 'los sellos tienen que pagar');
  assert.equal(puntosDe(0, todo), 0, 'sin base no hay premio (y no puede reventar)');
  assert.equal(puntosDe(null, todo), 0);
});

test('pulso: cada clase de buque se muere distinto', () => {
  // El criterio de cierre de Q3 pide que dos cinematicas no se confundan. Media tambien que las
  // TRES ZONAS dieran tres muertes distintas; la zona se fue el 15/9 y la variedad se mudo a la
  // ranura MUERTE del catalogo de remates. Lo que queda aca es la clase del buque, que sigue
  // decidiendo cuanto arde, cuanto tarda y con que frase se muere.
  const cl = Object.values(PULSO_CLASE);
  assert.equal(new Set(cl.map(c => c.sink + '/' + c.humo)).size, cl.length);
  assert.equal(new Set(cl.map(c => c.str)).size, cl.length, 'cada clase tiene su propia linea');
  // …y el impacto es UNO SOLO, con sus numeros puestos: si alguno se fuera a cero, la cinematica
  // se quedaria sin fuego y sin estallido sin dar un solo error.
  assert.ok(PULSO_IMPACTO.blast > 0 && PULSO_IMPACTO.humo > 0 && PULSO_IMPACTO.pts > 0);
});

// ---------- EL CATALOGO DEL MODO PRUEBAS (COMO_PROBAR §4, PR0) ----------
// El catalogo se lee como DATA, y eso hay que poder afirmarlo sin abrir una ventana: si una
// entrada perdiera su `setup` o dos compartieran `id`, el menu se rompe recien al elegir la fila
// — que es justo el momento en el que uno esta probando OTRA cosa.
test('pruebas: el catalogo es data bien formada', () => {
  const ids = momentos().map(m => m.id);
  assert.ok(ids.length >= 15, 'el catalogo tiene que cubrir la lista de momentos dificiles del §3');
  assert.equal(new Set(ids).size, ids.length, 'ids repetidos: el fixture no podria nombrar el momento');
  for (const m of momentos()) {
    assert.equal(typeof m.setup, 'function', `${m.id} sin setup`);
    assert.ok(m.titulo && m.desc, `${m.id} sin titulo o descripcion`);
    // sin acentos ni Ñ: la tipografia del menu no los tiene (misma regla que el resto de la UI)
    assert.ok(!/[áéíóúÁÉÍÓÚñÑ]/.test(m.titulo + m.desc), `${m.id} tiene acentos`);
  }
  // ATRAS es la ultima fila y NO es un momento: una lista sin salida a la vista parece un callejon
  assert.ok(PRUEBAS[PRUEBAS.length - 1].back);
  assert.ok(PRUEBAS.some(r => r.head), 'el catalogo va por secciones');
});

// El `setup` de cada momento NO puede hacer nada por su cuenta: solo llamar verbos de la api. Se
// corre con una api espia, que es la unica forma de comprobar la REGLA DE ORO (§4, "PRUEBAS es una
// interfaz sobre las sondas") sin arrancar el juego. Si alguien mete logica de juego en un setup,
// se cae aca y no tres semanas despues cuando el catalogo diverja del juego real.
test('pruebas: ningun momento tiene logica propia — todos llaman a la capa de sondas', () => {
  // `avion` (19/11, LAS ISLAS) abre el selector y corre su funcion al elegir: el espia la corre de una
  const VERBOS = ['mision', 'patria', 'persec', 'arena', 'pasada', 'pulso', 'escena', 'recarga', 'luego', 'sonda', 'cfg', 'avion'];
  for (const m of momentos()) {
    const llamadas = [];
    const espia = {};
    for (const v of VERBOS) espia[v] = (...a) => { llamadas.push(v); if (v === 'luego') a[1](espia); if (v === 'avion') a[0](); };
    m.setup(espia);
    assert.ok(llamadas.length, `${m.id}: el setup no llamo a la api`);
    // todo momento tiene que ARRANCAR algo: una sonda suelta sin destino no lleva a ningun lado
    assert.ok(llamadas.some(v => ['mision', 'patria', 'persec', 'arena', 'pasada', 'pulso', 'escena', 'recarga'].includes(v)),
      `${m.id}: el setup no abre ninguna puerta (mision/climax/escena)`);
  }
});

// ---------- TRAMOS: el guion de spawn por mision (SPEC_TRAMOS RF-01) ----------
// La resolucion es PURA y por eso se prueba aca, en node pelado y sin abrir una ventana: es la
// unica capa donde se puede afirmar que las FRACCIONES caen donde tienen que caer. Todo lo demas
// del item (sembrado, radio) depende de que esta tabla de bordes este bien.
import { tramoAt, validarTramos, CLAVES } from '../src/core/tramos.js';

const T3 = [
  { hasta: 0.3, obstacles: 0.3, caza: 0, radio: 'r1' },
  { hasta: 0.85, obstacles: 1.2, caza: 1 },
  { hasta: 1, obstacles: 1.8, favor: ['radar'] },
];

test('tramos: sin tramos, sin objetivo o pasado el ultimo hasta devuelve null (= cfg plano)', () => {
  // null NO es un error: es "aca manda el cfg de siempre", que es como se cumple RF-04 (una
  // mision sin tramos se comporta exactamente igual que hoy).
  assert.equal(tramoAt(500, 2600, undefined), null, 'mision sin tramos');
  assert.equal(tramoAt(500, 2600, []), null, 'lista vacia');
  assert.equal(tramoAt(500, 0, T3), null, 'sin objetivo (POR LA PATRIA) no hay tramos');
  // una lista que no llega a 1: el resto del vuelo es cfg plano, y es deliberado (§2)
  assert.equal(tramoAt(2000, 2600, [{ hasta: 0.5 }]), null, 'pasado el ultimo hasta');
});

test('tramos: los bordes — dist 0, el limite entre dos, y dist = objetivo', () => {
  assert.equal(tramoAt(0, 2600, T3).idx, 0, 'a distancia 0 manda el primero');
  assert.equal(tramoAt(-50, 2600, T3).idx, 0, 'una distancia negativa no puede caerse de la lista');
  // `hasta` es el FINAL del tramo y es EXCLUSIVO: justo en el limite ya manda el siguiente
  assert.equal(tramoAt(2600 * 0.3 - 1, 2600, T3).idx, 0);
  assert.equal(tramoAt(2600 * 0.3, 2600, T3).idx, 1, 'la fraccion exacta del limite es del siguiente');
  assert.equal(tramoAt(2600 * 0.9, 2600, T3).idx, 2);
  // …salvo en el ULTIMO, donde es inclusivo: llegar exacto al objetivo no puede dejar la mision
  // sin tramo en su ultimo cuadro
  assert.equal(tramoAt(2600, 2600, T3).idx, 2, 'dist = objetivo sigue adentro del ultimo tramo');
  assert.equal(tramoAt(2601, 2600, T3), null, 'pasado el objetivo ya no hay tramo');
});

test('tramos: val() lee la clave del tramo y cae al fallback cuando no la trae', () => {
  const t = tramoAt(100, 2600, T3);
  assert.equal(t.val('obstacles', 1.7), 0.3, 'la clave del tramo pisa al cfg');
  assert.equal(t.val('caza', 2), 0, 'un 0 explicito es un valor, no una ausencia');
  assert.equal(t.val('bombs', 1.5), 1.5, 'clave ausente = el cfg de la mision');
  assert.deepEqual(tramoAt(2500, 2600, T3).val('favor', null), ['radar']);
  assert.equal(tramoAt(2500, 2600, T3).val('radio', null), null, 'el ultimo tramo no declara radio');
});

test('tramos: un solo tramo cubre la mision entera', () => {
  const uno = [{ hasta: 1, obstacles: 0.5 }];
  assert.equal(tramoAt(0, 2600, uno).idx, 0);
  assert.equal(tramoAt(2600, 2600, uno).idx, 0);
  assert.equal(tramoAt(1300, 2600, uno).val('obstacles', 9), 0.5);
});

test('tramos: ?qa comprime la mision a metros y las fracciones sobreviven', () => {
  // 2600 m con ?qa son 156. El tramo del transito queda en 47 m — pocos metros, pero SIGUE
  // siendo el tramo 0, que es toda la razon por la que esto se mide en fracciones y no en metros.
  const qa = 2600 * 0.06;
  assert.equal(tramoAt(0, qa, T3).idx, 0);
  assert.equal(tramoAt(qa * 0.29, qa, T3).idx, 0);
  assert.equal(tramoAt(qa * 0.5, qa, T3).idx, 1);
  assert.equal(tramoAt(qa, qa, T3).idx, 2);
});

test('tramos: el validador rechaza lo que no avisaria solo', () => {
  assert.deepEqual(validarTramos(undefined), [], 'una mision sin tramos es valida');
  assert.deepEqual(validarTramos(T3), []);
  // una clave mal escrita no hace NADA y no avisa: es la peor forma de fallar, y por eso el
  // validador la trata como error de datos
  assert.equal(validarTramos([{ hasta: 1, obstaculos: 2 }]).length, 1, 'clave desconocida');
  assert.ok(validarTramos([{ hasta: 0.5 }, { hasta: 0.5 }]).length, 'hasta repetido');
  assert.ok(validarTramos([{ hasta: 0.8 }, { hasta: 0.4 }]).length, 'hasta que retrocede');
  assert.ok(validarTramos([{ hasta: 0 }]).length, 'hasta 0 deja un tramo que no existe');
  assert.ok(validarTramos([{ hasta: 1.4 }]).length, 'hasta mayor que 1');
  assert.ok(validarTramos([{}]).length, 'sin hasta no hay tramo');
  assert.ok(validarTramos([]).length, 'lista vacia: sacala y listo');
  assert.ok(validarTramos([{ hasta: 1, bidones: 'no' }]).length, 'bidones es booleano');
  assert.ok(validarTramos([{ hasta: 1, favor: 'radar' }]).length, 'favor es una lista');
  assert.ok(validarTramos([{ hasta: 1, obstacles: -1 }]).length, 'densidad negativa');
  assert.ok(validarTramos([{ hasta: 1, radio: '' }]).length, 'una radio vacia es una radio muda');
});

test('tramos: TODAS las misiones de la campaña tienen tramos validos', () => {
  // El validador corriendo contra los datos de verdad (RF-01). Es la red que hace que agregar
  // tramos a una mision no pueda salir mal en silencio: se cae aca, en un test de medio segundo,
  // y no volando la mision para descubrir que el tramo del medio nunca se ejecuta.
  for (const m of MISSIONS) {
    const e = validarTramos(m.tramos);
    assert.deepEqual(e, [], `${m.id}: ${e.join(' · ')}`);
  }
  assert.ok(CLAVES.includes('hasta') && CLAVES.includes('radio'));
});

// LO QUE EL DESPEGUE SE COME. `run.dist` acredita durante `'takeoff'`, asi que al llegar a `'play'`
// el odometro ya marca ~155 m: un tramo que TERMINA antes de eso empieza y termina adentro de la
// carrera y nunca llega a ser vigente. Si trae `charla:` o `radio:`, esa linea no se dice — y no
// falla nada: la mision se juega sin ella y nadie se entera. Le pasaba a M01_OBJETIVO (132 m),
// M04_OBJETIVO (104 m) y M05_OBJETIVO (130 m). Ver SPEC_TRAMOS §8 divergencia 14.
//
// EL NUMERO ES MEDIDO, no deducido: 153-154 m en las catorce misiones (la carrera dura 3 s y la
// velocidad la fija `spdBase0` en game.js). Se guarda con margen — lo que se quiere atajar es un
// tramo que cae ADENTRO, no uno que roza el borde.
const DESPEGUE_M = 155;
test('tramos: ningun tramo que hable termina adentro de la carrera de despegue', () => {
  for (const m of MISSIONS) {
    const obj = m.goal.kind === 'ship' ? m.goal.dist : m.goal.meters;
    for (const t of m.tramos || []) {
      if (!t.charla && !t.radio) continue;
      const fin = t.hasta * obj;
      assert.ok(fin > DESPEGUE_M,
        `${m.id}: el tramo de '${t.charla || t.radio}' termina a los ${Math.round(fin)} m y el `
        + `despegue llega a ${DESPEGUE_M} — esa linea no se dice nunca`);
      break;                      // solo el primero puede caer adentro: los `hasta` van creciendo
    }
  }
});

// ---------- FASES: la forma de una mision entera (PLAN_MISION_CINCO_FASES §11) ----------
// Misma razon que los tramos para probarse aca: la resolucion es PURA, y es la unica capa donde se
// puede afirmar que las fracciones caen donde tienen que caer. Lo que este archivo agrega sobre
// aquel es la HERENCIA DEL TIPO — el escalon del medio entre lo que la fase declara y el cfg — y
// las fracciones MAYORES QUE 1, que son toda la razon por la que las fases existen aparte.
import { faseAt, validarFases, CLAVES as CLAVES_F } from '../src/core/fases.js';
import { TIPOS, TIPOS_VALIDOS } from '../src/data/fases.js';
import { FILO_RADAR, RADAR_ALT as RADAR_ALT_U } from '../src/data/tuning.js';

// la ida sigilosa y la vuelta guerra, en su forma minima: respirar / apretar / atacar / pelear
const F5 = [
  { tipo: 'transito', hasta: 0.25, radio: 'f1' },
  { tipo: 'filo', hasta: 0.45 },
  { tipo: 'rasante', hasta: 0.74 },
  { tipo: 'blanco', hasta: 1 },
  { tipo: 'vuelta', hasta: 1.9 },
];

test('fases: sin fases, sin objetivo o pasada la ultima devuelve null (= cfg plano)', () => {
  // null NO es un error: es "aca manda el cfg de siempre". Es como se cumple la regla suprema —
  // una mision sin `fases` (o sea: las catorce de la campaña) se comporta EXACTAMENTE igual que hoy.
  assert.equal(faseAt(500, 2600, undefined), null, 'mision sin fases');
  assert.equal(faseAt(500, 2600, []), null, 'lista vacia');
  assert.equal(faseAt(500, 0, F5), null, 'sin objetivo (POR LA PATRIA) no hay fases');
  assert.equal(faseAt(2600 * 2, 2600, F5), null, 'pasada la ultima fase: ya aterrizaste');
});

test('fases: LA VUELTA vive pasado el objetivo, que es lo que un tramo no puede hacer', () => {
  // ESTA es la diferencia con los tramos, y la razon de que el item exista aparte: `hasta` pasa
  // de 1. En 1.0 justo todavia manda 'blanco' (el limite es exclusivo); un metro despues del
  // buque ya es la vuelta, y sigue siendolo a lo largo de casi otra mision entera.
  assert.equal(faseAt(2599, 2600, F5).tipo, 'blanco', 'hasta el buque, la corrida final');
  // EN EL OBJETIVO EXACTO YA ES 'vuelta', y no es un borde mal puesto: `hasta` es exclusivo salvo
  // en la ultima fase (la regla de los tramos, sin cambiarla), asi que 'blanco' cubre [0.74, 1) —
  // que es toda la aproximacion — y el instante 1.0 es de la vuelta. Cae justo bien: 1.0 es
  // EXACTAMENTE donde flight.js dispara el climax, y el climax es un estado aparte que no lee
  // fases. Cuando el jugador vuelve al pasillo, ya esta parado en la vuelta sin ningun flanco extra.
  assert.equal(faseAt(2600, 2600, F5).tipo, 'vuelta', 'el objetivo exacto es donde arranca la vuelta');
  assert.equal(faseAt(2600 * 1.5, 2600, F5).tipo, 'vuelta');
  assert.equal(faseAt(2600 * 1.9, 2600, F5).tipo, 'vuelta', 'el ultimo hasta es inclusivo');
});

test('fases: los bordes — dist 0, el limite entre dos, y una distancia negativa', () => {
  assert.equal(faseAt(0, 2600, F5).idx, 0, 'a distancia 0 manda la primera');
  assert.equal(faseAt(-50, 2600, F5).idx, 0, 'una distancia negativa no puede caerse de la lista');
  assert.equal(faseAt(2600 * 0.25 - 1, 2600, F5).tipo, 'transito');
  assert.equal(faseAt(2600 * 0.25, 2600, F5).tipo, 'filo', 'la fraccion exacta del limite es de la siguiente');
});

test('fases: val() lee en TRES escalones — la fase, su tipo, y recien ahi el cfg', () => {
  // el escalon del medio es todo el aporte de este archivo sobre el de tramos: una fase declara
  // `{ tipo: 'filo', hasta: X }` y ya viene con el techo, el silencio y la nafta del filo puestos.
  const filo = faseAt(2600 * 0.3, 2600, F5);
  assert.equal(filo.val('radar', RADAR_ALT_U), FILO_RADAR, 'el default del TIPO pisa al de tuning');
  assert.equal(filo.val('obstacles', 1.7), 0, 'un 0 heredado del tipo es un valor, no una ausencia');
  assert.equal(filo.val('nafta', 1), 2, 'el filo cuesta el doble: es el regimen rasante');

  // …y lo que el tipo NO declara cae hasta el cfg. Es lo que deja que 'rasante' sea literalmente
  // el pasillo de hoy sin repetir la densidad de cada mision que lo use.
  const ras = faseAt(2600 * 0.6, 2600, F5);
  assert.equal(ras.val('obstacles', 1.7), 1.7, 'el rasante no opina de la siembra: manda el cfg');
  assert.equal(ras.val('voces', true), false, 'pero si opina del silencio');

  // y lo que la fase declara explicitamente gana sobre su propio tipo
  const propio = faseAt(10, 2600, [{ tipo: 'filo', hasta: 1, radar: 3.5 }]);
  assert.equal(propio.val('radar', RADAR_ALT_U), 3.5, 'la fase pisa a su tipo');
});

test('fases: ?qa comprime la mision a metros y las fracciones sobreviven', () => {
  // 2600 m con ?qa son 156, y la vuelta cae en 296. Sigue siendo la vuelta, que es toda la razon
  // por la que esto se mide en fracciones y no en metros.
  const qa = 2600 * 0.06;
  assert.equal(faseAt(0, qa, F5).tipo, 'transito');
  assert.equal(faseAt(qa * 0.3, qa, F5).tipo, 'filo');
  assert.equal(faseAt(qa * 1.5, qa, F5).tipo, 'vuelta');
});

test('fases: el validador rechaza lo que no avisaria solo', () => {
  assert.deepEqual(validarFases(undefined), [], 'una mision sin fases es valida');
  assert.deepEqual(validarFases(F5), []);
  // una clave o un tipo mal escritos no hacen NADA y no avisan: es la peor forma de fallar
  assert.ok(validarFases([{ tipo: 'filos', hasta: 1 }]).length, 'tipo desconocido');
  assert.ok(validarFases([{ hasta: 1 }]).length, 'sin tipo no hay de quien heredar');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 1, radares: 4 }]).length, 'clave desconocida');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 0.5 }, { tipo: 'vuelta', hasta: 0.5 }]).length, 'hasta repetido');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 0.8 }, { tipo: 'vuelta', hasta: 0.4 }]).length, 'hasta que retrocede');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 0 }]).length, 'hasta 0 deja una fase que no existe');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 40 }]).length, 'hasta fuera del tope');
  assert.ok(validarFases([]).length, 'lista vacia: sacala y listo');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 1, radar: 0 }]).length, 'un techo en 0 no es un filo: es no poder volar');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 1, voces: 'no' }]).length, 'voces es booleano');
  assert.ok(validarFases([{ tipo: 'filo', hasta: 1, pinta: 'explota' }]).length, 'pinta solo acepta cap|muerte');
  // …y una lista con la vuelta pasando de 1 tiene que ser VALIDA: es el caso de uso del item
  assert.deepEqual(validarFases([{ tipo: 'blanco', hasta: 1 }, { tipo: 'vuelta', hasta: 1.9 }]), []);
});

// LA LISTA DE LAS QUE SI. Era «ninguna mision de campaña declara fases», y funciono como red
// mientras el sistema se construia contra el banco de pruebas. Desde M1_CAMBIOS 5 el tutorial tiene
// IDA Y VUELTA, o sea que la regla no puede ser «ninguna» — pero tampoco «las que sea»: se escribe
// CUALES, y cualquier otra que aparezca sin pasar por aca falla. La red sigue siendo la misma.
const CON_FASES = ['m1'];

test('fases: solo las misiones declaradas las tienen, y todas las listas son validas', () => {
  for (const m of MISSIONS) {
    const declara = m.fases !== undefined;
    assert.equal(declara, CON_FASES.includes(m.id), `${m.id}: fases inesperadas (o faltantes)`);
    const e = validarFases(m.fases);
    assert.deepEqual(e, [], `${m.id}: ${e.join(' · ')}`);
  }
});

test('fases: la mision que las declara tiene VUELTA — si no, no hacia falta la lista', () => {
  for (const id of CON_FASES) {
    const m = MISSIONS.find(x => x.id === id);
    assert.ok(m, `${id} no existe`);
    assert.ok(m.fases[m.fases.length - 1].hasta > 1, `${id}: la ultima fase tiene que pasar de 1`);
  }
});

// ---------- EL BANCO DE PRUEBAS: t15 IDA Y VUELTA (PLAN_MISION_CINCO_FASES §5) ----------
const { MISIONES_PRUEBA } = await import('../src/data/pruebas_misiones.js');
const { SHIPS: SHIPS_T15, CAMPAIGN_CFG } = await import('../src/data/missions.js');
const { STRINGS } = await import('../src/data/strings.js');

test('t15: la mision del banco es valida y NO se coló en la campaña', () => {
  // LA SEPARACION ES LA MITAD DEL ITEM. `MISSIONS` es la campaña: su largo decide cuando termina
  // el juego y es el pool del CICLO DE MUERTE. Si t15 entrara ahi, aparecería sorteada a mitad de
  // una partida de verdad y corrreria el final un renglon.
  assert.equal(MISSIONS.findIndex(m => m.id === 't15'), -1, 't15 no puede estar en la campaña');
  // …y lo mismo para TODO el banco (t16 · LA SUELTA se sumo el 23/9): ninguna de laboratorio en la campaña.
  for (const m of MISIONES_PRUEBA) assert.equal(MISSIONS.findIndex(c => c.id === m.id), -1, m.id + ' no puede estar en la campaña');
  const t15 = MISIONES_PRUEBA.find(m => m.id === 't15');
  assert.ok(t15, 't15 tiene que seguir en el banco');
  const e = validarFases(t15.fases);
  assert.deepEqual(e, [], `t15: ${e.join(' · ')}`);
  // el buque tiene que ser uno de la lista: `useShip` saca de ahi el layout de zonas del climax
  assert.ok(SHIPS_T15.includes(t15.goal.ship), 't15 apunta a un buque que no existe');
});

test('t15: declara las cinco fases del plan, en orden, y la vuelta pasa del buque', () => {
  const t15 = MISIONES_PRUEBA[0];
  const tipos = t15.fases.map(f => f.tipo);
  // LA FORMA, sin ser fragil con las repeticiones: los tramos largos estan PARTIDOS en varias
  // fases del mismo tipo para que Condor tenga donde hablar (una fase suena una sola vez), asi
  // que lo que se afirma es la SECUENCIA DE ETAPAS, colapsando consecutivas iguales.
  const etapas = tipos.filter((t, i) => t !== tipos[i - 1]);
  // (el primer filo se fue el 23/9: con la ruta caia fuera del horizonte de radar)
  assert.deepEqual(etapas, ['transito', 'descenso', 'rasante', 'filo', 'blanco', 'vuelta']);
  // CADA ETAPA MARCADA POR UN DIALOGO. Es la regla que fijo el autor mirando el mapa —"que se
  // marquen las etapas del mapa con dialogos, seguramente sera asi todo"—, y sin esta red una
  // fase nueva se cuela muda y el jugador la cruza sin enterarse de que cambio algo.
  for (const f of t15.fases) assert.ok(f.radio, `la fase '${f.tipo}' (hasta ${f.hasta}) no dice nada`);
  // …Y EL REPARTO DE VOCES ES LA MECANICA DEL SILENCIO. Del descenso al blanco tiene que hablar
  // SOLO Condor: si un dia alguien le pone una linea de PUMA a una fase muda, el efecto entero
  // —que las voces vuelvan en la vuelta— deja de existir, y no lo agarraria ninguna otra prueba.
  // EL DESCENSO QUEDA AFUERA a proposito, y la prueba misma lo enseño: su linea es PUMA
  // DESPIDIENDOSE ("BAJAMOS. DE ACA EN ADELANTE NO SE HABLA"). Es el cierre de la radio del
  // escuadron, no una violacion del silencio — la fase donde empieza es justo la que lo anuncia.
  const mudas = ['rasante', 'blanco'];
  for (const f of t15.fases) {
    if (!mudas.includes(f.tipo)) continue;
    assert.ok(STRINGS.es[f.radio].startsWith('CONDOR'),
      `la fase muda '${f.tipo}' la dice alguien que no es Condor: ${STRINGS.es[f.radio]}`);
  }
  // …y la vuelta las devuelve: su primera linea es del ESCUADRON, no de tierra. Ese contraste es
  // el "pase de lista gratis" del §2 del plan.
  assert.ok(STRINGS.es[t15.fases.find(f => f.tipo === 'vuelta').radio].startsWith('PUMA'),
    'la vuelta tiene que devolver la voz del escuadron');
  // …Y LA VUELTA MIDE LO MISMO QUE LA IDA: es la decision del autor sobre la forma de la mision.
  const vuelta = t15.fases[t15.fases.length - 1];
  assert.equal(vuelta.hasta, 2, 'la vuelta tiene que medir lo mismo que la ida (hasta 2.0)');
  assert.ok(t15.fases[t15.fases.length - 1].hasta > 1, 'la vuelta tiene que vivir pasado el objetivo');
  // EL FILO QUE QUEDA APRIETA MAS QUE EL TIPO: el primero (que enseñaba la banda) se fue el 23/9
  // —con la ruta caia fuera de radar—, y el de la llegada tiene que seguir siendo el mas angosto.
  const filos = t15.fases.filter(f => f.tipo === 'filo');
  const techo = f => faseAt(0, 1, [{ ...f, hasta: 1 }]).val('radar', RADAR_ALT_U);
  assert.equal(filos.length, 1, 'queda un solo filo, pegado al blanco');
  assert.ok(techo(filos[0]) < techo({ tipo: 'filo' }), 'el filo de la llegada tiene que ser mas angosto que el del tipo');
});

test('t15: es una herramienta — sin guion, sin cartas y sin roster de campaña', () => {
  const t15 = MISIONES_PRUEBA[0];
  for (const k of ['story', 'brief', 'epi', 'roster', 'date'])
    assert.equal(t15[k], undefined, `t15 no deberia traer '${k}': es un banco, no un nivel del guion`);
  // el cfg tiene que estar COMPLETO: es un Object.assign sobre un objeto compartido, asi que una
  // clave ausente no queda en su default — queda pegada de la mision anterior
  for (const k of Object.keys(CAMPAIGN_CFG))
    assert.ok(k in t15.cfg, `al cfg de t15 le falta '${k}' (se pegaria el de la mision anterior)`);
  assert.equal(t15.cfg.fuelOn, true, 'la nafta es media prueba: el plan la pide mostrada siempre');
});

test('epilogo: TODAS las misiones de campaña tienen epi, y por eso el banco puede no tenerlo', () => {
  // `irAlEpilogo()` manda a `advanceCampaign()` a la mision sin `epi`. Eso esta bien para la
  // campaña y seria un desastre para una prueba —termina en la pantalla de VICTORIA—, y por eso
  // el camino sin epilogo esta guardado por `S.test`. Esta red sostiene la otra mitad: que no
  // exista una mision de campaña sin epilogo que caiga en esa misma rama sin querer.
  for (const m of MISSIONS) assert.ok(m.epi, `${m.id} no tiene epilogo`);
});

test('fases: el catalogo de tipos cubre las cinco del plan mas el filo', () => {
  for (const t of ['transito', 'filo', 'descenso', 'rasante', 'blanco', 'vuelta'])
    assert.ok(TIPOS_VALIDOS.includes(t), `falta el tipo ${t}`);
  // los defaults de un tipo solo pueden declarar claves VALIDAS: un default con una clave mal
  // escrita seria invisible — no lo agarra el validador de fases, porque nadie lo escribio en data
  for (const [t, d] of Object.entries(TIPOS))
    for (const k of Object.keys(d))
      assert.ok(CLAVES_F.includes(k), `el tipo ${t} declara una clave desconocida: ${k}`);
  // el transito es el unico que promete CERO enemigos, y es la mitad de la escena
  assert.equal(TIPOS.transito.obstacles, 0);
  assert.equal(TIPOS.transito.caza, 0);
  assert.equal(TIPOS.transito.bombs, 0);
  // el filo estrangula de verdad: su techo tiene que estar MUY por debajo del radar de siempre
  assert.ok(TIPOS.filo.radar < RADAR_ALT_U / 2, 'un filo que no estrangula no es un filo');
});

// ---------- ESTRELLAS DE BUSQUEDA (PLAN_ESTRELLAS_BUSQUEDA §3-§5) ----------
// La matematica es PURA y por eso se prueba aca. Lo que se afirma no son numeros sino las tres
// reglas que hacen que el item no rompa lo que ya existe: el piso SUBE y nunca afloja, la lista
// blanca se UNE y no se reemplaza, y el reloj del escondite es CONTINUO pero perdona el bob.
import { acotar, nivelDe, piso, listaCon, pasoEscondite } from '../src/core/estrellas.js';
import { NIVELES } from '../src/data/estrellas.js';
import { EST_MAX, EST_PERDER_S, EST_GRACIA_S } from '../src/data/tuning.js';

test('estrellas: el contador se acota, y fuera de rango no hay agujeros en la tabla', () => {
  assert.equal(acotar(-3), 0);
  assert.equal(acotar(99), EST_MAX);
  assert.equal(acotar(2.7), 2, 'se trunca: el indice de una tabla no puede ser fraccionario');
  // nunca undefined: un nivel fuera de rango seria un `undefined` silencioso al leerle una clave
  for (const n of [-1, 0, EST_MAX, EST_MAX + 5]) assert.ok(nivelDe(n), `nivel ${n} sin entrada`);
  assert.equal(NIVELES.length, EST_MAX + 1, 'la tabla tiene que cubrir de 0 al tope');
});

test('estrellas: el piso SUBE y nunca afloja lo que la fase ya decidio', () => {
  // …porque este eje decide QUIEN TE BUSCA, no que hay. Una mision que ya bombardea fuerte no se
  // ablanda porque el jugador tenga cero estrellas: eso seria el eje pisando al otro.
  assert.equal(piso('bombs', 1, 0), 1, 'a cero estrellas, lo del cfg manda');
  assert.equal(piso('bombs', 0, 0), 0, 'la ida limpia ES el estado de cero estrellas');
  assert.ok(piso('bombs', 0, 2) > 0, 'con estrellas, la ida deja de estar limpia');
  assert.equal(piso('caza', 2, 1), 2, 'una mision con la cola a fondo no baja por tener una sola');
  // y es monotono: mas estrellas nunca puede significar menos presion
  for (let n = 1; n <= EST_MAX; n++) {
    assert.ok(piso('bombs', 0, n) >= piso('bombs', 0, n - 1), `bombs bajo de ${n-1} a ${n}`);
    assert.ok(piso('caza', 0, n) >= piso('caza', 0, n - 1), `caza bajo de ${n-1} a ${n}`);
  }
});

test('estrellas: la lista blanca se UNE, y por eso un globo no aparece en mar abierto', () => {
  const MAR = ['ola', 'birds'];
  assert.deepEqual(listaCon(MAR, 0), MAR, 'a cero, la lista de la fase intacta');
  const tres = listaCon(MAR, 3);
  assert.ok(MAR.every(t => tres.includes(t)), 'lo que la fase permitia sigue permitido');
  assert.ok(tres.includes('helo') && tres.includes('jet'), 'a ★3 te mandan a buscar');
  // LA REGLA DEL §2: el nivel agrega lo que TE BUSCA, nunca lo que la DISTANCIA pone en el mundo.
  // Si un globo entrara por aca, subir de altura lo haria aparecer en medio del oceano.
  for (let n = 0; n <= EST_MAX; n++)
    assert.ok(!listaCon(MAR, n).includes('balloon'), `★${n} metio un globo: los ejes se mezclaron`);
  // sin lista blanca no hay nada que unir: el sembrador sigue sin recortar
  assert.equal(listaCon(null, 4), null);
  assert.deepEqual(MAR, ['ola', 'birds'], 'y no se muta la lista de la fase');
});

test('estrellas: el escondite es CONTINUO — asomarse de verdad reinicia el reloj', () => {
  const paso = (st, bajo, dt = 1) => pasoEscondite(dt, st, bajo, EST_PERDER_S, EST_GRACIA_S);
  let st = { reloj: 0, fuera: 0 };
  for (let i = 0; i < 5; i++) st = paso(st, true);
  assert.ok(st.reloj >= 5 && !st.baja, 'cinco segundos abajo, todavia no baja');
  // asomarse MAS que la gracia lo borra: esconderse es un compromiso, no algo que se junte de a ratos
  st = paso(st, false, EST_GRACIA_S + 0.5);
  assert.equal(st.reloj, 0, 'asomarse de verdad reinicia');
});

test('estrellas: …pero un bob no te delata (la gracia)', () => {
  // sin esta gracia el oleaje y el cabeceo hacen imposible sostener el rasante limpio, y la
  // mecanica deja de ser una decision para ser una moneda al aire.
  let st = { reloj: 8, fuera: 0 };
  st = pasoEscondite(EST_GRACIA_S * 0.5, st, false, EST_PERDER_S, EST_GRACIA_S);
  assert.equal(st.reloj, 8, 'un toque afuera no borra lo acumulado');
  st = pasoEscondite(0.2, st, true, EST_PERDER_S, EST_GRACIA_S);
  assert.equal(st.fuera, 0, 'y al volver abajo la gracia se repone');
});

test('estrellas: completar el ciclo baja una, y el sobrante no se tira', () => {
  const st = pasoEscondite(2, { reloj: EST_PERDER_S - 0.5, fuera: 0 }, true, EST_PERDER_S, EST_GRACIA_S);
  assert.equal(st.baja, true, 'llegado el tope, baja una estrella');
  near(st.reloj, 1.5);   // el sobrante arranca el ciclo siguiente: no se regala medio segundo
});

// ---------- LAS CHARLAS EN VUELO (SPEC_CHARLAS_VUELO) ----------
// El validador de `core/tramos.js` solo puede comprobar que `charla:` sea TEXTO: core/ no importa
// contenido, asi que desde alla un id inventado pasa. Aca si se ven las dos mitades, y esta es la
// unica red que existe — un id mal escrito en un tramo no da error en el juego: la charla
// simplemente no se arma, y la mision se juega sin la escena sin que nadie se entere.
const { SCENES: SC_VUELO } = await import('../src/data/story.js');
const { CHV_MAX_S } = await import('../src/data/tuning.js');
const { AUTO_MIN, AUTO_CPS } = await import('../src/core/dialogue.js');

/** Cuanto dura una escena 'VUELO' con auto-avance, que es el unico modo que tiene (RF-04). Es la
 *  formula del motor, importada y no copiada: el dia que el tipeo cambie de ritmo, este techo se
 *  mueve con el. */
const duracionCharla = sc => (sc.lineas || []).reduce(
  (t, ln) => t + Math.max(AUTO_MIN, (ln.es || ln.txt || '').length / AUTO_CPS) + (ln.hold || 0), 0);

test('charlas: toda `charla:` de un tramo apunta a una escena VUELO que existe', () => {
  for (const m of MISSIONS) {
    for (const t of m.tramos || []) {
      if (!t.charla) continue;
      const sc = SC_VUELO[t.charla];
      assert.ok(sc, `${m.id}: el tramo pide la charla '${t.charla}' y no existe en story.js`);
      assert.equal(sc.tipo, 'VUELO', `${m.id}: '${t.charla}' no es una escena de tipo VUELO`);
    }
  }
});

test('charlas: ninguna escena VUELO se pasa del tope duro (CHV_MAX_S)', () => {
  // §6.4: "no matar la charla por diseño". Una escena que no entra NO se recorta sola — se parte
  // en dos y se cuelga de dos tramos seguidos. Sin este test eso se descubre volando, y se
  // descubre mal: la charla se corta a mitad de frase y parece un bug del motor.
  const vuelo = Object.values(SC_VUELO).filter(sc => sc.tipo === 'VUELO');
  assert.ok(vuelo.length, 'no hay una sola escena VUELO: el tipo esta declarado y sin usar');
  for (const sc of vuelo) {
    const d = duracionCharla(sc);
    assert.ok(d <= CHV_MAX_S, `${sc.id} dura ${d.toFixed(1)} s y el tope es ${CHV_MAX_S}`);
  }
});

test('charlas: una escena VUELO no lleva placa — el fondo es el juego', () => {
  for (const sc of Object.values(SC_VUELO)) {
    if (sc.tipo !== 'VUELO') continue;
    assert.equal(sc.placa, undefined, `${sc.id} trae placa y el fondo de una charla es el vuelo`);
    assert.ok((sc.lineas || []).length, `${sc.id} no tiene lineas`);
  }
});

// ---------- EL LOADOUT DE REFERENCIA (data/upgrades.js, el selector "real real") ----------
// Con que piruetas se vuela una mision suelta. Se prueba aca y no a ojo porque si la cuenta se
// corre en uno, el selector mide OTRO avion que el de la campaña — y eso no da error: da una
// pirueta que sale (o no) cuando no debia, que es justo lo que las notas de playtest van a acusar.
const { loadoutAt: loadAt, UPGRADES: UPS, BANCO, CHAFITAS: CHAF, METRALLA: METR, CINTA, chafitasDe, metrallaDe, cintaDe, nextUpgrades: nextUps, ofertaTrasMision: ofertaTras, SIN_ENTREGA } = await import('../src/data/upgrades.js');
const { MISSIONS: MIS } = await import('../src/data/missions.js');
const { SECUENCIAS } = await import('../src/data/story.js');

// ---------- LA RADIO EN VUELO (core/radioVN.js) ----------
const RV = await import('../src/core/radioVN.js');

test('radio: el texto del guion ya dice quien habla', () => {
  // Las claves de tramo vienen como 'CONDOR: ...' — el mismo formato del guion viejo. De ahi
  // salen el nombre y el retrato sin tocar una linea de datos, y eso es lo que hace que agregar
  // una linea de radio sea escribir una linea de texto y nada mas.
  assert.deepEqual(RV.partirHablante('CONDOR: ANOTO POSICIONES.'),
    { personaje: 'CONDOR', txt: 'ANOTO POSICIONES.' });
  assert.deepEqual(RV.partirHablante('EL TURCO: DE LA RONDA NO SE VA NADIE.'),
    { personaje: 'EL TURCO', txt: 'DE LA RONDA NO SE VA NADIE.' });
  // sin prefijo es una acotacion: caja sin nombre y sin busto
  assert.equal(RV.partirHablante('...').personaje, null);
});

test('radio: una linea larga dura mas que una corta, y ninguna es eterna', () => {
  // El jugador esta VOLANDO. Si la linea se va antes de poder leerla no cuenta nada, y si se
  // queda para siempre tapa el horizonte. Las dos puntas estan acotadas a proposito.
  RV.decir('PUMA: COPIADO.', () => null);
  const corta = RV.radio.dur;
  RV.decir('CONDOR: SETENTA METROS. TIRA LA RED, LA LEVANTA, LA VUELVE A TIRAR. Y MIENTRAS TANTO ANOTA TODO LO QUE LE PASA AL LADO.', () => null);
  const larga = RV.radio.dur;
  assert.ok(larga > corta, 'la linea larga tiene que durar mas');
  // (27/11: las de UN renglon van al doble de rapido — el autor, "mensajes cortos y largos": el piso es la mitad)
  assert.ok(corta >= 1.25, 'ninguna linea puede irse antes de poder leerla');
  assert.ok(larga <= 9, 'ninguna linea puede quedarse para siempre');
});

test('radio: se va sola, y la barrita cuenta el tiempo que le queda', () => {
  // NO SE AVANZA APRETANDO: pedirle un boton a alguien que esta a treinta metros del agua es
  // pedirle que elija entre leer y volar. La barrita es la unica forma honesta de avisar.
  RV.decir('CONDOR: PLATA FIEL, POSICIONES.', () => null);
  assert.equal(RV.restante(), 1, 'recien dicha, la barra esta llena');
  RV.tickRadio(RV.radio.dur / 2);
  assert.ok(Math.abs(RV.restante() - 0.5) < 0.05, 'a mitad de camino, media barra');
  RV.tickRadio(RV.radio.dur);
  assert.equal(RV.radio.activa, false, 'se apaga sola sin que nadie apriete nada');
  assert.equal(RV.restante(), 0);
});

test('radio: callar() MUTA el store, no lo reemplaza', () => {
  // La invariante de state.js §1: quien tenga una referencia al array de renglones tiene que
  // seguir viendo el mismo objeto. Reasignarlo no rompe nada visible y por eso es peligroso.
  RV.decir('GITANO: ¿UN PESQUERO?', () => null);
  const wrapAntes = RV.radio.wrap;
  RV.callar();
  assert.equal(RV.radio.wrap, wrapAntes, 'el array de renglones es el mismo objeto');
  assert.equal(RV.radio.wrap.length, 0, 'pero quedo vacio');
  assert.equal(RV.visible(), false);
});

test('campaña: la tarjeta de nivel dice el numero de mision que le toca', () => {
  // EL NUMERO ESTA ESCRITO DOS VECES: la posicion en MISSIONS, y el campo `capitulo` de la
  // tarjeta. Un dato escrito dos veces se desincroniza, y este ya lo hizo: al pasar de 12 a 14
  // misiones las tarjetas siguieron diciendo el numero viejo, y en pantalla no se ve raro — se ve
  // como una mision que se llama distinto de lo que el menu dijo.
  //
  // El titulo YA NO lleva el numero en el texto (pedido de Matias, 30/8): la pantalla lo pinta
  // aparte, chico, arriba del nombre ("CAPÍTULO n"). Por eso el chequeo pasa a mirar `capitulo`.
  //
  // El ID de la escena NO se revisa a proposito: es inmutable (SISTEMA_DIALOGO D1) y su numero
  // es historia, no posicion. Lo que tiene que estar al dia es `capitulo`.
  MIS.forEach((mi, i) => {
    const ids = SECUENCIAS[mi.story] || [];
    const tarjeta = ids.map(id => SCENES[id]).find(sc => sc && sc.tipo === 'TARJETA');
    if (!tarjeta) return;                      // no toda mision tiene tarjeta, y esta bien
    assert.ok(tarjeta.capitulo != null, `${mi.id}: la tarjeta tiene que traer "capitulo"`);
    assert.equal(tarjeta.capitulo, i + 1, `${mi.id} es la mision ${i + 1} pero su tarjeta dice capitulo ${tarjeta.capitulo}`);
  });
});

test('libreta: la primera mision se vuela SIN mejoras', () => {
  // El tutorial es el avion de fabrica: el guion no le regalo nada todavia.
  assert.deepEqual(loadAt(0), []);
});

test('libreta: LA RAMPA DE ENTRADA — el tutorial no entrega, la segunda sirve una sin elegir', () => {
  // Pedido de Matias (23/8). La primera decision del juego —cual de dos piruetas aprender— caia
  // justo despues del TUTORIAL, cuando el jugador todavia no sabe que es una pirueta. Ahora la
  // campaña enseña el mecanismo antes de pedir que se use.
  assert.equal(ofertaTras(0), 0, 'el epilogo del tutorial no puede abrir el banco');
  assert.equal(ofertaTras(1), 1, 'la segunda entrega UNA, servida: no hay nada que elegir');
  // Y con el guion 3.0 hay una SEGUNDA ventana cerrada: m10 LOS PRIMOS, la primera mision
  // despues de la muerte del Pichon. Que el banco no se abra esa noche dice algo — el que
  // inventaba las mejoras no esta. Se prueba que sea EXACTAMENTE esa y no otra.
  assert.equal(ofertaTras(SIN_ENTREGA), 0, 'la noche sin el Pichon no abre el banco');
  for (let i = 2; i <= MIS.length; i++) {
    if (i === SIN_ENTREGA) continue;
    assert.equal(ofertaTras(i), 2, `m${i + 1} tiene que ofrecer dos`);
  }
});

test('libreta: se gana UNA por ventana, en el orden del BANCO', () => {
  assert.deepEqual(loadAt(1), [], 'entrando a m2 todavia no hay nada: el tutorial no entrego');
  assert.deepEqual(loadAt(2), [BANCO[0].id], 'entrando a m3, la que sirvio m2');
  assert.deepEqual(loadAt(4), [BANCO[0].id, BANCO[1].id, BANCO[2].id]);
  // la cuenta se DERIVA de la misma regla que usa la campaña, no de una tabla aparte
  for (let i = 0; i <= MIS.length; i++) {
    let n = 0;
    for (let j = 0; j < i; j++) if (ofertaTras(j) > 0) n++;
    assert.equal(loadAt(i).length, Math.min(n, BANCO.length), `loadout de i=${i}`);
  }
});

test('libreta: 12 ventanas y 20 cartas — con CHAFITAS, METRALLA y CINTA quedan ocho sin aprender, y nunca falta carta', () => {
  // LA CUENTA CAMBIO CINCO VECES Y ESTA PRUEBA ES LA QUE SE ENTERA. Con 12 misiones sobraban dos
  // mejoras; con las 14 del guion 3.0 la segunda ventana cerrada (m10) hizo empatar 12 y 12. El
  // 8/10 entraron las cuatro cartas de CHAFITAS (decision del autor): 16 cartas para 12 ventanas. El
  // 9/10, dos de METRALLA y dos de CINTA: 20 para 12.
  let ventanas = 0;
  for (let i = 0; i < MIS.length; i++) if (ofertaTras(i) > 0) ventanas++;
  assert.equal(ventanas, 12, 'las ventanas no cambiaron');
  // El 10/10, la BRP-250: 21 para 12.
  // El 17/11, el SILICONADO M-60: 22 para 12. El 25/11, el SALTO DE OLA (una pirueta mas): 23 para 12.
  assert.equal(BANCO.length, UPS.length + 10, 'trece piruetas, cuatro chafitas, dos metrallas, dos cintas, la BRP y el siliconado');
  assert.equal(BANCO.length - ventanas, 11, 'quedan once sin aprender por partida');
  // y ninguna ventana puede quedar sin cartas para ofrecer
  for (let i = 0; i < MIS.length; i++) {
    const o = ofertaTras(i);
    if (o > 0) assert.ok(loadAt(i).length < BANCO.length, `la ventana de i=${i} tiene algo que ofrecer`);
  }
});

test('libreta: nunca desborda ni devuelve basura', () => {
  assert.deepEqual(loadAt(-5), []);
  assert.equal(loadAt(999).length, BANCO.length);
  for (const id of loadAt(999)) assert.ok(BANCO.some(u => u.id === id), `id desconocido: ${id}`);
  assert.ok(BANCO.every(Boolean), 'el ORDEN no nombra nada que no exista');
  assert.equal(new Set(BANCO.map(u => u.id)).size, BANCO.length, 'sin repetidas');
  for (const u of UPS) assert.ok(BANCO.includes(u), `${u.id}: toda pirueta esta en el banco`);
});

test('libreta: es un ARRAY NUEVO cada vez (nadie puede ensuciar el catalogo)', () => {
  // `pichon` se muta al elegir en el banco: si loadoutAt devolviera una vista del catalogo, una
  // partida le agregaria mejoras a UPGRADES y la siguiente arrancaria con ellas.
  const a = loadAt(4); a.push('intruso');
  assert.equal(loadAt(4).length, 3);
  assert.equal(UPS.length, 13);   // (25/11: + el SALTO DE OLA)
});

test('chafitas en el banco: la primera desde M3 «El invento», y cada MAS CHAFITAS pide la anterior', () => {
  // tras M2 se sirve la primera pirueta; la oferta de M3 (indice 2) trae CHAFITAS
  assert.equal(nextUps([], 1)[0].id, 'mask', 'M2 sirve TERRAIN MASKING');
  assert.ok(nextUps(['mask'], 2).some(u => u.id === 'chafitas1'), 'tras M3 se ofrece CHAFITAS');
  // si no se elige, queda esperando
  assert.ok(nextUps(['mask', 'splits'], 2).some(u => u.id === 'chafitas1'), 'la no elegida queda esperando');
  // sin la primera, las MAS CHAFITAS no salen nunca
  const sinChaf = [...UPS, ...METR, ...CINTA].map(u => u.id).concat('brp', 'siliconado');
  assert.ok(!nextUps(sinChaf, 4).some(u => u.id === 'chafitas2'), 'MAS CHAFITAS pide CHAFITAS');
  assert.deepEqual(nextUps(sinChaf, 4).map(u => u.id), ['chafitas1'], 'sin la primera, solo queda la primera');
  // las cargas son las cartas que se tienen, de 0 a 4
  assert.equal(chafitasDe([]), 0);
  assert.equal(chafitasDe(['mask', 'chafitas1']), 1);
  assert.equal(chafitasDe(new Set(CHAF.map(c => c.id))), 4);
  // las cartas tienen todo lo que dibuja la tarjeta (nombre, que hace, tecla, la voz)
  for (const c of CHAF) for (const k of ['name', 'desc', 'tecla', 'quote']) assert.ok(c[k], `${c.id}: falta ${k}`);
  assert.ok(/chaff/i.test(CHAF[0].quote) && /chafitas/i.test(CHAF[0].quote), 'chaff los yanquis, chafitas el Pichon');
  assert.ok(!/invent/i.test(CHAF.map(c => c.desc + c.quote).join(' ')), 'nadie dice que invento nada (ni el Pichon ni los yanquis)');
});

test('metralla y cinta en el banco: de fabrica la comun y la corta, y cada carta pide la anterior', () => {
  assert.equal(metrallaDe([]), 1, 'de fabrica, la COMUN');
  assert.equal(metrallaDe(['metralla2']), 2, 'PLATA');
  assert.equal(metrallaDe(new Set(['metralla2', 'metralla3'])), 3, 'ORO');
  assert.equal(cintaDe([]), 1);
  assert.equal(cintaDe(['cinta2', 'cinta3']), 3);
  // el ORO no sale sin la PLATA, ni la CINTA ENTERA sin la LARGA
  const todo = BANCO.map(u => u.id).filter(id => id !== 'metralla2' && id !== 'metralla3' && id !== 'cinta2' && id !== 'cinta3');
  assert.deepEqual(nextUps(todo, 4).map(u => u.id), ['metralla2', 'cinta2'], 'solo salen las primeras de cada escalera');
  for (const c of [...METR, ...CINTA]) for (const k of ['name', 'desc', 'tecla', 'quote']) assert.ok(c[k], `${c.id}: falta ${k}`);
  assert.ok(!/invent/i.test([...METR, ...CINTA].map(c => c.desc + c.quote).join(' ')), 'el Pichon no dice que invento nada');
});

test('la BRP es una carta: sin ella MK-17, con ella BRP; y se la tiene entrando a M7', async () => {
  const { bombaDeLibreta, BOMBA_BRP } = await import('../src/data/upgrades.js');
  const { DESDE_BRP } = await import('../src/data/bombas.js');
  assert.equal(bombaDeLibreta([]), 'mk17');
  assert.equal(bombaDeLibreta(['brp']), 'brp');
  assert.equal(bombaDeLibreta(new Set(['brp'])), 'brp');
  assert.equal(bombaDeLibreta(['brp'], { brp: 1 }), 'mk17', 'apagada en MEJORAS DEL PICHON: MK-17 aunque se tenga');
  assert.equal(bombaDeLibreta(['brp'], {}), 'brp');
  assert.ok(BANCO.includes(BOMBA_BRP), 'esta en el banco');
  assert.equal(bombaDeLibreta(loadAt(DESDE_BRP - 1)), 'mk17', 'entrando a M6, todavia la MK-17');
  assert.equal(bombaDeLibreta(loadAt(DESDE_BRP)), 'brp', 'entrando a M7, la BRP (donde antes llegaba por la fecha)');
  // TIENE FECHA: ninguna ventana anterior a la de M6 la ofrece, aunque le toque por orden
  const casiTodo = BANCO.map(u => u.id).filter(id => id !== 'brp');
  for (let i = 0; i < DESDE_BRP - 1; i++) assert.ok(!nextUps(casiTodo, 4, i).some(u => u.id === 'brp'), `la ventana de i=${i} no la ofrece`);
  assert.ok(nextUps(casiTodo, 4, DESDE_BRP - 1).some(u => u.id === 'brp'), 'la de despues de M6 si');
  for (const k of ['name', 'desc', 'tecla', 'quote']) assert.ok(BOMBA_BRP[k], `falta ${k}`);
  assert.ok(!/invent/i.test(BOMBA_BRP.desc + BOMBA_BRP.quote), 'el Pichon no dice que invento nada');
});

test('las tres metrallas: la rafaga dura lo que dice la CINTA con cualquier cadencia', async () => {
  const { METRALLAS, CINTAS, calorTiro, GUN_HEAT_SHOT, GUN_COOL_FIRE } = await import('../src/data/tuning.js');
  assert.ok(Math.abs(calorTiro(1, 1) - GUN_HEAT_SHOT) < 1e-12, 'la comun con la cinta corta es la de siempre');
  for (let m = 1; m <= 3; m++) for (let c = 1; c <= 3; c++) {
    const dura = 1 / (calorTiro(m, c) * METRALLAS[m].cad - GUN_COOL_FIRE);
    assert.ok(Math.abs(dura - CINTAS[c]) < 1e-9, `metralla ${m}, cinta ${c}: ${dura.toFixed(2)} s`);
  }
  assert.equal(METRALLAS[3].cad / METRALLAS[1].cad, 3.5, 'la de oro: x3,5 de la comun');
});

// ---------------- EL DIRECTOR: el calendario de una cinematica (core/cine.js) ----------------
// Es la mitad PURA del director (docs/sistemas/PLAN_DIRECTOR_CINEMATICAS.md C0): que beat cae en
// que segundo. Si esto se corre medio segundo, la cinematica no da error — solo se ve mal, y eso
// se descubre mirando. Aca se descubre en un segundo.
// `armar` ya es el de core/pulso.js (arma una secuencia de compases): el del director se importa
// con otro nombre en vez de renombrar ninguno de los dos — cada uno se llama bien en su archivo.
import { lig, armar as armarCine, enVentana, finDe, parteEn, fParte, rampa } from '../src/core/cine.js';


test('cine: las ligaduras resuelven lo que solo se sabe jugando', () => {
  assert.equal(lig('$x', { x: 7 }), 7);
  assert.equal(lig(7, {}), 7, 'lo que no es ligadura pasa tal cual');
  assert.equal(lig('negro', {}), 'negro', 'un string comun no es una ligadura');
  assert.equal(lig('$x', {}), undefined, 'sin atar, no inventa un valor');
  assert.equal(lig('$x', undefined), undefined);
});

test('cine: un beat sin instante NO ocurre (asi se escribe "esto pasa a veces")', () => {
  const tl = { beats: [{ t: 0, parte: 'a' }, { t: '$tSec', marca: 'sec' }, { t: 2, fin: true }] };
  assert.equal(armarCine(tl, {}).length, 2, 'sin ligar, el beat opcional no se agenda');
  assert.equal(armarCine(tl, { tSec: 1 }).length, 3, 'ligado, ocurre');
  // …y queda ORDENADO por instante aunque se haya escrito al final (que es lo legible en data)
  assert.deepEqual(armarCine(tl, { tSec: 1 }).map(b => b.t), [0, 1, 2]);
  // basura no se cuela como instante
  assert.equal(armarCine({ beats: [{ t: 'ya' }, { t: NaN }, { t: Infinity }] }, {}).length, 0);
});

test('cine: la ventana de disparo no repite ni pierde beats', () => {
  const b = armarCine({ beats: [{ t: 0 }, { t: 0.5 }, { t: 1 }, { t: 2 }] }, {});
  // (t0, t1]: abierta abajo, cerrada arriba
  assert.equal(enVentana(b, -1e-6, 0).length, 1, 'el beat en cero dispara en el primer cuadro');
  assert.equal(enVentana(b, 0, 0.5).length, 1);
  assert.equal(enVentana(b, 0.5, 0.5).length, 0, 'un cuadro sin avance no re-dispara');
  // un dt grande (una pestaña que vuelve del fondo) trae varios juntos: la cinematica se pone al
  // dia en vez de saltearse beats
  assert.equal(enVentana(b, 0, 2).length, 3);
  // ningun beat se dispara dos veces recorriendo la timeline en pasos chicos. Las ventanas van
  // PEGADAS (el t0 de una es el t1 de la anterior, sin holgura): con cualquier solapamiento, un
  // beat que cae justo en el borde suena dos veces — que en una cinematica es un eco.
  let n = 0, prev = -1e-6;
  for (let t = 0; t <= 3; t += 1 / 60) { n += enVentana(b, prev, t).length; prev = t; }
  assert.equal(n, 4, `cada beat una sola vez (dispararon ${n} de 4)`);
});

test('cine: partes, avance y fin', () => {
  const b = armarCine({ beats: [{ t: 0, parte: 'a' }, { t: 1, parte: 'b' }, { t: 3, fin: true }] }, {});
  assert.equal(finDe(b), 3);
  assert.equal(parteEn(b, 0.5).id, 'a');
  assert.equal(parteEn(b, 1).id, 'b', 'la parte cambia EN su instante, no despues');
  assert.equal(parteEn(b, -1), null, 'antes de la primera parte no hay parte');
  // el avance de la ultima parte se mide contra el FIN de la timeline
  assert.equal(fParte(parteEn(b, 2), 2), 0.5);
  assert.equal(fParte(parteEn(b, 9), 9), 1, 'pasado el fin no se pasa de 1');
  assert.equal(fParte(null, 1), 0);
  // sin beat `fin`, el fin es el ultimo beat que haya
  assert.equal(finDe(armarCine({ beats: [{ t: 0 }, { t: 4 }] }, {})), 4);
  assert.equal(finDe([]), 0);
});

test('cine: las rampas entran y salen donde deben', () => {
  assert.equal(rampa(0, 1, 2, 0), 0);
  assert.equal(rampa(0, 1, 2, 1), 0.5);
  assert.equal(rampa(0, 1, 2, 5), 1, 'pasada la duracion se queda en el destino');
  assert.equal(rampa(0, 1, 0, 0), 1, 'sin duracion es un corte, no una rampa');
});

test('cine: las curvas de las rampas entran y salen distinto', () => {
  // 'lineal' es el default y NO cambia nada de lo que ya estaba escrito en data — esa es la
  // condicion para poder agregar curvas sin repasar las timelines existentes
  assert.equal(rampa(0, 1, 2, 1), 0.5);
  assert.equal(rampa(0, 1, 2, 1, 'lineal'), 0.5);
  assert.equal(rampa(0, 1, 2, 1, 'suave'), 0.5, 'la mitad es la mitad en todas: cambia el CAMINO');
  assert.ok(rampa(0, 1, 2, 0.5, 'entra') < 0.25, 'entra: arranca despacio');
  assert.ok(rampa(0, 1, 2, 0.5, 'sale') > 0.25, 'sale: arranca rapido y se asienta');
  assert.ok(rampa(0, 1, 2, 0.2, 'suave') < rampa(0, 1, 2, 0.2, 'lineal'), 'suave sale de cero sin golpe');
  // los extremos son sagrados: una curva no puede pasarse ni quedarse corta
  for (const e of ['lineal', 'suave', 'entra', 'sale']) {
    assert.equal(rampa(0, 1, 2, 0, e), 0);
    assert.equal(rampa(0, 1, 2, 2, e), 1);
    assert.equal(rampa(0, 1, 2, 9, e), 1);
  }
  assert.equal(rampa(0, 1, 2, 1, 'noexiste'), 0.5, 'una curva que no existe cae a lineal, no rompe');
});

// ---------------- LO TRANSONICO: la vara del vapor y el cono (core/mach.js) ----------------
// Es la unica cuenta del efecto, y si se corre el efecto deja de significar lo que dice: el cono
// tiene que ser la recompensa de SOSTENER el turbo, no algo que aparece volando de crucero.
import { machNow, vaporAmt, conoAmt, cruzo } from '../src/core/mach.js';
import { M_VAPOR, M_CONO, M_CONO_FULL, A_MAR, KMH_U, M_BOOM } from '../src/data/tuning.js';
import { AFTER_MAX, AFTER_CAP } from '../src/core/physics.js';

test('mach: el numero es el del HUD dividido la velocidad del sonido en el mar', () => {
  near(machNow(A_MAR / KMH_U), 1, 1e-9);            // por definicion
  near(machNow(0), 0);
  // el techo REAL del juego (physics.js): con todos los escalones de afterburner
  const techo = machNow(280 + AFTER_MAX * AFTER_CAP);
  assert.ok(techo > 1.6 && techo < 1.8, `el techo del juego da M ${techo.toFixed(2)}`);
});

test('mach: el cono pide TURBO y el vapor no', () => {
  // crucero con racha y sin turbo ronda las 240 unidades (base 150 x racha 1.6)
  assert.equal(conoAmt(240), 0, 'volando de crucero no puede haber cono');
  assert.ok(vaporAmt(240, 1) > 0, 'pero virando fuerte SI tiene que haber vapor de ala');
  // turbo sostenido sin escalones: 280
  assert.ok(conoAmt(280) > 0, 'con turbo sostenido tiene que empezar a haber cono');
  assert.equal(conoAmt(A_MAR * M_CONO_FULL / KMH_U), 1, 'y llenarse en M_CONO_FULL');
});

test('mach: el vapor sale de la CARGA, no de la velocidad sola', () => {
  const rapido = 300;
  assert.equal(vaporAmt(rapido, 0), 0, 'derecho y sin G no hay vapor por rapido que vayas');
  assert.ok(vaporAmt(rapido, 0.5) < vaporAmt(rapido, 1), 'mas G, mas vapor');
  assert.equal(vaporAmt(A_MAR * (M_VAPOR - 0.01) / KMH_U, 1), 0, 'por debajo del umbral, nada');
});

test('mach: el CRUCE es un evento, no un nivel', () => {
  const bajo = A_MAR * (M_BOOM - 0.02) / KMH_U, alto = A_MAR * (M_BOOM + 0.02) / KMH_U;   // (15/12: el cruce es Mach 1)
  assert.ok(cruzo(bajo, alto), 'de abajo hacia arriba, cruza');
  assert.ok(!cruzo(alto, alto), 'quedarse adentro NO es cruzar (si no, dispara cada cuadro)');
  assert.ok(!cruzo(alto, bajo), 'salir tampoco');
});

// ================= EL HORNO (PLAN_HORNEADO B0) =================
// Las cajas de las hojas de sprites ya no se cuentan a ojo: las mide el horneador escaneando el
// alfa y las escribe en DOS lugares — el JSON al lado de las hojas y el modulo ES que importa
// render/enemies.js. Salen de la misma medicion, asi que no pueden divergir... salvo que alguien
// edite uno de los dos a mano, que es exactamente lo que estas tres pruebas no dejan pasar.
test('horno: el JSON de cajas y el modulo generado dicen lo mismo', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  const json = JSON.parse(readFileSync(new URL('../assets/world/enemies/cajas.json', import.meta.url), 'utf8'));
  assert.deepEqual(Object.keys(CAJAS).sort(), Object.keys(json).sort(),
    'alguien agrego o saco una hoja en uno solo de los dos');
  for (const k in json) {
    assert.deepEqual(CAJAS[k].box, json[k].box, `la caja de '${k}' difiere entre el JSON y el modulo`);
    assert.equal(CAJAS[k].fw, json[k].fw, `el fw de '${k}' difiere`);
    assert.equal(CAJAS[k].cols, json[k].cols, `las columnas de '${k}' difieren`);
  }
});

test('horno: toda hoja horneada tiene su perilla de tamaño y su archivo', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  const src = readFileSync(new URL('../src/render/enemies.js', import.meta.url), 'utf8');
  for (const k in CAJAS) {
    // `wu` no se puede medir (dice que tan grande se VE el bicho, no que tan grande es el dibujo)
    // y por eso queda a mano en ARTE. Una hoja nueva sin su wu se dibujaria del tamaño de un pixel.
    // sin anclar a principio de linea: las hojas de una misma familia se declaran de a varias por
    // renglon cuando son perillas de un solo campo (los nueve buques de B2)
    assert.ok(new RegExp(`\\b${k}: \\{[^}]*wu:`).test(src), `la hoja '${k}' no tiene wu en ARTE`);
    assert.ok(src.includes(`${k}: '../assets/world/enemies/${k}.png'`), `la hoja '${k}' no tiene archivo en FILES`);
  }
});

test('horno: el contenido entra en la celda con aire (regla 5 del plan)', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  // 2 px de margen es la leccion de explosions_front, que se cortaba sola al escalar. Se mide
  // sobre la UNION de las poses: si el helo se sale de la celda al girar el rotor, salta aca.
  for (const k in CAJAS) {
    const c = CAJAS[k];
    assert.ok(c.box.x1 < c.fw && c.box.y1 < c.fh, `'${k}' se sale de su propia celda`);
    assert.ok(c.margen >= 2, `'${k}' queda a ${c.margen} px del borde y el plan pide 2`);
  }
});

// ================= LOS RESTOS (PLAN_HORNEADO B1) =================
test('restos: toda receta que promete carcasa tiene la hoja horneada', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  const { DESPIECE } = await import('../src/data/despiece.js');
  const conResto = Object.keys(DESPIECE).filter(t => DESPIECE[t].resto);
  assert.ok(conResto.length >= 10, `solo ${conResto.length} tipos declaran resto`);
  for (const t of conResto) {
    // Sin la hoja, `morir()` planta un obstaculo que `drawObstacle` no dibuja: una muerte que
    // promete carcasa y no la deja. No hay error en runtime que lo delate — salta aca o no salta.
    assert.ok(CAJAS[DESPIECE[t].resto], `'${t}' promete '${DESPIECE[t].resto}' y esa hoja no existe`);
  }
});

test('restos: cada tipo deja el SUYO, ninguno comparte carcasa', async () => {
  const { DESPIECE } = await import('../src/data/despiece.js');
  // Es la misma regla que D2 le puso a las muertes: si el camion volcado y el deposito quemado son
  // el mismo sprite, el pasillo no cuenta nada. Una carcasa generica seria mas facil de hacer y
  // seria exactamente el error que el plan prohibe.
  const hojas = Object.keys(DESPIECE).map(t => DESPIECE[t].resto).filter(Boolean);
  assert.equal(new Set(hojas).size, hojas.length, 'hay dos tipos compartiendo carcasa');
});

test('restos: lo que se desintegra NO deja carcasa (la ausencia dice algo)', async () => {
  const { DESPIECE } = await import('../src/data/despiece.js');
  // Un avion que revienta a 200 m no deja un fuselaje prolijo en el suelo, deja pedazos. Que
  // `plane` no tenga resto es una decision, no un olvido — igual que la carpa que no tiene bola
  // de fuego. Si algun dia todos tuvieran carcasa, la carcasa dejaria de significar.
  assert.ok(!DESPIECE.plane.resto, 'el avion del jugador no puede dejar carcasa: se desintegra');
  const sin = Object.keys(DESPIECE).filter(t => !DESPIECE[t].resto);
  assert.ok(sin.length >= 3, `solo ${sin.length} tipos sin carcasa: la ausencia dejo de ser una eleccion`);
});

// ================= LOS BUQUES (PLAN_HORNEADO B2) =================
test('buques: cada clase del juego tiene sus tres vistas horneadas', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  const { SHIP_CLASS } = await import('../src/data/ships.js');
  const clases = [...new Set(Object.values(SHIP_CLASS))];
  assert.deepEqual(clases.sort(), ['cv', 'log', 't21', 't42'], 'aparecio una clase de buque nueva');
  for (const c of clases) {
    // Si falta una, el buque de esa clase cae al casco generico y se vuelve indistinguible de los
    // otros dos — que es exactamente el problema que B2 vino a arreglar, y en silencio.
    for (const v of ['buque_', 'proa_', 'hundido_']) {
      assert.ok(CAJAS[v + c], `falta la hoja '${v + c}'`);
    }
  }
});

test('buques: todos los buques del juego tienen clase declarada', async () => {
  const { SHIPS } = await import('../src/data/missions.js');
  const { SHIP_CLASS } = await import('../src/data/ships.js');
  // Un buque sin clase navega de destructor (`|| 't42'` en render/world.js) y eso es un respaldo,
  // no un plan: el SIR TRISTRAM dibujado como Tipo 42 seria un buque de carga con radomos.
  for (const n of SHIPS) assert.ok(SHIP_CLASS[n], `'${n}' no declara clase en SHIP_CLASS`);
});

test('buques: la hoja de costado NO se hornea bajo la flotacion', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  // El horno recorta en y=0 (`clipY`), asi que el borde de abajo del contenido ES la linea de
  // agua — y de ahi sale el anclaje. Si alguien sacara el recorte, la obra viva entraria en la
  // hoja y el buque se dibujaria FLOTANDO por encima del mar, sin ningun error que lo delate.
  // La firma de que el recorte esta puesto: el contenido llega cerca del borde de abajo pero no
  // lo toca (2 px de margen), y la caja de las tres clases termina en la misma fila.
  const filas = ['t42', 't21', 'log'].map(c => CAJAS['buque_' + c].box.y1);
  assert.equal(new Set(filas).size, 1,
    `las tres clases no comparten linea de flotacion: ${filas.join(' ')}`);
});

// ================= EL HARRIER (PLAN_HORNEADO B3) =================
test('harrier: las tres poses de LA COLA existen y son suyas', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  // (25/11: la de FRENTE tiene 25 alabeos x 5 cabeceos —"los Harriers de frente se ven duros"—; la de atras, 5)
  // (13/12, paso D: el viraje pasa a 13 cuadros, de a 15°; render/caza.js lee las columnas de la hoja)
  for (const [k, cols] of [['harrier', 25], ['harrier_rear', 5], ['harrier_turn', 13]]) {
    assert.ok(CAJAS[k], `falta la hoja '${k}'`);
    assert.equal(CAJAS[k].cols, cols, `'${k}' tiene que tener ${cols} columnas`);
  }
  // Y EL JET GENERICO SIGUE SIENDO SUYO: son dos aviones distintos que pueden estar en el mismo
  // cuadro. Si algun dia vuelven a ser el mismo modelo, esto no lo agarra — pero que las hojas
  // esten separadas es la condicion previa.
  assert.ok(CAJAS.jet, 'el caza generico del pasillo no puede desaparecer');
  assert.ok(!CAJAS.jet_rear && !CAJAS.jet_turn,
    'jet_rear/jet_turn quedaron sin consumidor al llegar el Harrier: no deben re-hornearse');
});

test('harrier: la hoja del viraje SE DIBUJA (no se hornea al vacio)', () => {
  // ESTA PRUEBA EXISTE POR UN CASO REAL. `jet_turn` se horneaba en cada pasada del horno y NINGUN
  // archivo de src/ la nombraba: pasaron meses con una hoja muerta —y ademas mal horneada, con el
  // avion encabritado— sin que nada avisara. El doc del plan afirmaba que el render la usaba.
  // La regla que sale de ahi: una hoja que se hornea tiene que tener consumidor en el juego.
  const caza = readFileSync(new URL('../src/render/caza.js', import.meta.url), 'utf8');
  assert.ok(caza.includes("'harrier_turn'"), 'nadie dibuja harrier_turn: volvio a ser arte muerto');
  assert.ok(caza.includes("H.fase === 'recola'"), 'el viraje ya no se ata a la recola');
});

test('horno: toda hoja horneada tiene consumidor en el juego', async () => {
  const { CAJAS } = await import('../src/data/cajas.js');
  // La generalizacion de la prueba de arriba. `FILES` de render/enemies.js es la lista de lo que
  // el juego SABE cargar; una hoja horneada que no este ahi es arte que nadie va a ver nunca.
  const src = readFileSync(new URL('../src/render/enemies.js', import.meta.url), 'utf8');
  for (const k in CAJAS) {
    assert.ok(src.includes(`${k}: '../assets/world/enemies/${k}.png'`),
      `la hoja '${k}' se hornea y el juego no la carga: arte muerto`);
  }
});

// ================= LAS PARTES v2 (PLAN_HORNEADO B5) =================
test('partes: el orden de la hoja y el del modelo son el mismo', async () => {
  const { PARTES_HOJA } = await import('../src/data/despiece.js');
  // ESTA PRUEBA REEMPLAZA A UN "OJO" EN LA CONSOLA. El runner del horneado imprime el orden de las
  // filas al terminar, con la nota "tiene que coincidir con PARTES" — o sea que la única custodia
  // era que alguien mirara esa salida y se acordara. Si una pieza se mete en el MEDIO, todo el
  // escombro pasa a ser otra cosa: el ala del avion se dibuja como una deriva, el rotor como un
  // tanque, y no hay error en runtime que lo delate.
  const src = readFileSync(new URL('../tools/models/partes.js', import.meta.url), 'utf8');
  const cuerpo = src.slice(src.indexOf('const PIEZAS = {'));
  const enModelo = [...cuerpo.matchAll(/^ {4}([a-zA-Z]+)\(g[,)]/gm)].map(m => m[1]);
  assert.deepEqual(enModelo, PARTES_HOJA,
    'el orden de tools/models/partes.js dejo de coincidir con PARTES_HOJA de data/despiece.js');
});

test('partes: toda firma que una receta promete tiene modelo', async () => {
  const { DESPIECE, PARTES_HOJA, piezaHorneada } = await import('../src/data/despiece.js');
  // `pieza` es LA parte de un tipo — la que sale entera y girando. Una que no esté en la hoja no
  // rompe nada (cae al bulto a mano) pero pierde justo lo que la hacía la firma. Hasta B5 NINGUNA
  // estaba horneada; que esto pase es la medida de la etapa.
  const firmas = [...new Set(Object.keys(DESPIECE).map(t => DESPIECE[t].pieza).filter(Boolean))];
  assert.ok(firmas.length >= 8, `solo ${firmas.length} tipos declaran firma`);
  for (const f of firmas) assert.ok(piezaHorneada(f), `la firma '${f}' no tiene modelo horneado`);
  // y toda pieza de `partes` tambien: son las que se reparten por indice
  for (const t in DESPIECE) {
    for (const p of DESPIECE[t].partes || []) {
      if (p) assert.ok(PARTES_HOJA.includes(p), `'${t}' pide la pieza '${p}', que no existe`);
    }
  }
});

test('partes: dos tipos no comparten firma', async () => {
  const { DESPIECE } = await import('../src/data/despiece.js');
  // Es la regla de D2 llevada a las piezas: si el camion AA y el nido AA largan lo mismo, la firma
  // deja de firmar. Pasó — los dos decían `cabina` y `canon` respectivamente por accidente, y el
  // deposito declaraba `tanque`, que es una pieza de AVION.
  const firmas = Object.keys(DESPIECE).map(t => DESPIECE[t].pieza).filter(Boolean);
  assert.equal(new Set(firmas).size, firmas.length,
    'hay dos tipos con la misma firma: ' + firmas.join(' '));
});

// ---------------------------------------------------------------------------------------------
// EL CONTRATO DE LOS CUATRO GANCHOS DE MOTOR (docs/historia/PLAN_4_PENDIENTES.md, fase 0).
//
// POR QUE ESTOS TESTS EXISTEN. Los cuatro pendientes de motor se escriben en paralelo, en archivos
// distintos, y recien despues se cuelgan de game.js. Lo unico compartido entre las cuatro vias son
// estas firmas. Si una via las cambia sobre la marcha, las otras tres se enteran cuando ya no se
// puede: en el merge. Esto lo convierte en un fallo de test, que es donde tiene que doler.
//
// NO prueban comportamiento — todavia no hay comportamiento que probar. Prueban que la costura
// existe y tiene la forma acordada.
// ---------------------------------------------------------------------------------------------

test('ganchos: desgaste acumula, escala 0..1 y se resetea MUTANDO', async () => {
  const m = await import('../src/core/desgaste.js');
  const ref = m.desgaste;                       // identidad estable: el store se comparte
  assert.equal(m.nivel(), 0, 'celula nueva arranca en 0');
  m.tickDesgaste(5); m.misionCumplida();
  assert.ok(m.nivel() > 0 && m.nivel() < 1, 'el nivel vive en 0..1');
  m.tickDesgaste(1000);
  assert.equal(m.nivel(), 1, 'satura en 1, no se pasa');
  m.resetDesgaste();
  assert.equal(m.nivel(), 0);
  assert.equal(m.desgaste, ref, 'resetDesgaste REASIGNO el store en vez de mutarlo');
});

test('saves: la cicatriz viaja con la partida, y las DOS mitades siguen ahi (G-04)', async () => {
  // POR QUE ESTE TEST EXISTE. Si el desgaste no se guarda, el avion SE CURA SOLO al cargar una
  // partida — y no rompe nada: no hay error, no hay warning, simplemente la campaña vuelve a
  // empezar con la chapa sana. Es de los fallos que no se descubren jugando porque no se ven; se
  // descubren meses despues, cuando ya nadie se acuerda de que el avion tenia que acumular.
  //
  // Y SON DOS MITADES EN PUNTAS OPUESTAS DEL ARCHIVO: `doSave` mete la cicatriz en el payload y
  // `loadSave` la vuelve a poner en el store. Cualquiera de las dos se puede tocar sin la otra
  // —son 400 lineas de distancia— y el sintoma de que una se fue es el mismo silencio. Por eso se
  // revisan LAS DOS, y contra el game.js que corre, no contra una copia de lo que decia.

  // 1. EL ALMACEN: un registro con `desg` sobrevive el viaje de ida y vuelta por localStorage.
  const mem = new Map();
  globalThis.localStorage = {
    getItem: k => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
  };
  const saves = await import('../src/systems/saves.js');
  const rec = saves.saveGame({ camp: 0, level: 3, score: 120, lives: 2, ups: [], desg: { i: 7, m: 2 } });
  const leido = saves.listSaves().find(r => r.id === rec.id);
  assert.deepEqual(leido.desg, { i: 7, m: 2 }, 'la cicatriz no sobrevivio el guardado');
  const tras = saves.overwriteSave(rec.id, { camp: 0, level: 4, score: 200, lives: 1, ups: [], desg: { i: 9, m: 3 } });
  assert.deepEqual(tras.desg, { i: 9, m: 3 }, 'sobrescribir un slot perdio la cicatriz');
  delete globalThis.localStorage;

  // 2. LAS DOS MITADES, en el game.js que corre.
  const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  const cuerpo = (nombre) => {
    const i = src.indexOf('function ' + nombre + '(');
    assert.ok(i > 0, `no existe ${nombre}() — si se renombro, hay que actualizar este test`);
    return src.slice(i, i + 1200);
  };
  const guarda = cuerpo('doSave');
  assert.ok(/desg\s*:/.test(guarda), 'doSave() dejo de meter `desg` en el payload: el avion se cura al cargar');
  assert.ok(/desgaste\.impactos/.test(guarda) && /desgaste\.misiones/.test(guarda),
    'doSave() guarda un `desg` que ya no sale del store de desgaste');
  const carga = cuerpo('loadSave');
  assert.ok(/rec\.desg/.test(carga), 'loadSave() dejo de leer `desg`: lo guardado no vuelve al avion');
  assert.ok(/desgaste\.impactos\s*=/.test(carga) && /desgaste\.misiones\s*=/.test(carga),
    'loadSave() lee `desg` pero ya no lo escribe en el store');
  assert.ok(/resetDesgaste\(\)/.test(carga),
    'loadSave() tiene que RESETEAR antes de aplicar: una partida vieja sin `desg` heredaria la chapa de la anterior');
});

test('ganchos: los barks respetan la curva del tono', async () => {
  const { BARKS, barkDe, barksVivos } = await import('../src/data/barks.js');
  assert.ok(BARKS.length >= 1, 'tiene que existir al menos HEAVY MACHINE GUN');
  for (const b of BARKS) {
    assert.ok(b.id && b.texto && b.cuando, `bark incompleto: ${JSON.stringify(b)}`);
    // §9c: el banco se achica en M9-M13 y en M14 NO HAY NI UNO. Es la regla que hace que el
    // jugador sienta que el juego se quedo callado sin poder nombrarlo.
    assert.ok(b.hasta <= 13, `el bark '${b.id}' puede sonar en M14, y en M14 no suena ninguno`);
  }
  assert.equal(barkDe('__no_existe__'), null);
  assert.equal(barksVivos(14, new Set()).length, 0, 'M14 tiene que quedar muda');
  const usados = new Set(BARKS.map(b => b.id));
  assert.equal(barksVivos(1, usados).length, 0, 'un bark usado no vuelve a sonar en la campaña');
});

test('ganchos: interstitial() y drawBark() existen con la firma acordada', () => {
  // LOS MODULOS DE RENDER NO SE PUEDEN IMPORTAR ACA: `render/ctx.js` toca `document` al cargar, y
  // en node no hay canvas. Se leen como texto, que es lo que ya hace el resto de los tests que
  // miran fuentes. Alcanza: lo que se esta fijando es la FIRMA, no el dibujo.
  const scr = readFileSync(new URL('../src/render/screens.js', import.meta.url), 'utf8');
  const brk = readFileSync(new URL('../src/render/bark.js', import.meta.url), 'utf8');
  assert.match(scr, /export function interstitial\(txt, p, t\)/,
    'falta interstitial(txt, p, t) en render/screens.js');
  assert.match(brk, /export function drawBark\(txt, p\)/,
    'falta drawBark(txt, p) en render/bark.js');
  assert.match(brk, /export const BARK_S = [\d.]+/,
    'BARK_S es cuanto dura el cartel en pantalla');
});

// ---------------------------------------------------------------------------------------------
// EL PASILLO EN ZIGZAG (docs/sistemas/PLAN_PASILLO_ZIGZAG.md, fase Z0)
// ---------------------------------------------------------------------------------------------

test('zigzag: APAGADO devuelve CERO EXACTO — la garantia de que nada cambia', async () => {
  const z = await import('../src/core/zigzag.js');
  z.reset();
  // Object.is y no ==: -0 tambien seria "igual a 0" con ==, y lo que se esta afirmando es que
  // el termino sumado es el cero que deja `x + 0 === x` bit a bit. Esta es LA prueba del item:
  // si esto vale, un mapa sin zigzag se dibuja igual que antes de que el modulo existiera.
  for (const zz of [0, 0.5, 1, 14, 100, 320, 400, 999, -5, NaN]) {
    assert.ok(Object.is(z.bendW(zz), 0), `bendW(${zz}) tiene que ser 0 exacto y es ${z.bendW(zz)}`);
  }
  for (const spd of [0, 62, 74, 150, 300]) {
    assert.ok(Object.is(z.deriva(spd), 0), `deriva(${spd}) tiene que ser 0 exacto`);
  }
  assert.equal(z.zz.on, false);
  assert.equal(z.zz.curv, 0);
});

test('zigzag: apagar() deja el store en cero, no solo el interruptor', async () => {
  const z = await import('../src/core/zigzag.js');
  z.reset();
  z.rebuild(500, { amp: 1, largo: 600, seed: 5 }, 0);
  assert.notEqual(z.zz.curv, 0, 'la curva tiene que estar doblando para que la prueba valga');
  z.apagar();
  // sin esto, la curvatura vieja quedaria empujando la deriva despues de entrar al climax
  assert.ok(Object.is(z.zz.curv, 0), 'apagar() tiene que borrar la curvatura');
  assert.ok(Object.is(z.deriva(150), 0));
  assert.ok(Object.is(z.bendW(320), 0));
});

test('zigzag: la recta no dobla y la curva dobla lo que dice la geometria', async () => {
  const z = await import('../src/core/zigzag.js');
  const { ZZ_CURV_MAX } = await import('../src/data/tuning.js');
  const trazado = [[400, 0], [800, 1], [400, 0]];
  z.reset();
  // EN LA RECTA: cero, aunque el zigzag este PRENDIDO. Es lo que hace que el transito del
  // Narwal (m5, primer tercio) siga siendo el tramo recto de siempre con el callejon declarado.
  z.rebuild(0, { trazado }, 0);
  assert.ok(Math.abs(z.bendW(320)) < 0.001, `en la recta bendW debe ser ~0 y es ${z.bendW(320)}`);
  // ADENTRO DE LA CURVA: bend(z) = curv * z^2 / 2. Con curvatura plena y z=320 son 85,3 m.
  // Se compara contra la GEOMETRIA y no contra un numero grabado: si alguien cambia el paso de
  // integracion o ZZ_CURV_MAX, este test sigue diciendo la verdad.
  z.rebuild(400 + 800 / 2, { trazado }, 0);
  const teorico = ZZ_CURV_MAX * 320 * 320 / 2;
  assert.ok(Math.abs(z.bendW(320) - teorico) / teorico < 0.05,
    `bendW(320) deberia ser ~${teorico.toFixed(1)} m y es ${z.bendW(320).toFixed(1)}`);
});

test('zigzag: el trazado es DETERMINISTA — la misma mision dobla siempre igual', async () => {
  const z = await import('../src/core/zigzag.js');
  const spec = { amp: 0.8, largo: 550, seed: 7 };
  const leer = () => { z.rebuild(1234, spec, 0); return z.bendW(300); };
  const a = leer(), b = leer();
  assert.equal(a, b, 'dos reconstrucciones iguales tienen que dar el mismo trazado');
  // y otra semilla tiene que dar OTRO camino: si no, la semilla no sirve para nada
  z.rebuild(1234, { amp: 0.8, largo: 550, seed: 8 }, 0);
  assert.notEqual(z.bendW(300), a, 'cambiar la semilla tiene que cambiar el trazado');
});

test('zigzag: la curvatura no salta — el empalme la hace continua', async () => {
  const z = await import('../src/core/zigzag.js');
  const { ZZ_EMPALME, ZZ_CURV_MAX } = await import('../src/data/tuning.js');
  // un salto de recta a curva plena: sin empalme el horizonte daria un tiron
  const spec = { trazado: [[400, 0], [800, 1]] };
  let maxSalto = 0, prev = z.curvAt(0, spec, 0);
  for (let d = 1; d < 1200; d++) {
    const c = z.curvAt(d, spec, 0);
    maxSalto = Math.max(maxSalto, Math.abs(c - prev));
    prev = c;
  }
  // el techo teorico de una rampa suave de ZZ_EMPALME metros es 1.5*ZZ_CURV_MAX/ZZ_EMPALME
  const techo = 1.5 * ZZ_CURV_MAX / ZZ_EMPALME;
  assert.ok(maxSalto <= techo * 1.05,
    `la curvatura salta ${maxSalto.toExponential(2)} por metro, techo ${techo.toExponential(2)}`);
});

test('zigzag: la ventana desde/hasta se resuelve por FRACCION y sobrevive a ?qa', async () => {
  const z = await import('../src/core/zigzag.js');
  const spec = { amp: 1, largo: 600, seed: 1, desde: 0.35, hasta: 0.9 };
  // la MISMA fraccion en dos misiones de largo muy distinto tiene que dar la misma ventana:
  // es lo que hace que `?qa` (que comprime al 6%) no rompa el guion del trazado.
  for (const obj of [2600, 156]) {
    assert.ok(z.ventana(obj * 0.1, spec, obj) === 0, 'antes de `desde` la ventana esta cerrada');
    assert.ok(z.ventana(obj * 0.62, spec, obj) > 0.99, 'en el medio esta abierta');
    assert.ok(z.ventana(obj * 0.99, spec, obj) < 0.5, 'sobre `hasta` se esta cerrando');
  }
  // SIN OBJETIVO (POR LA PATRIA, infinito) la ventana es entera: no hay fraccion de algo que
  // no termina, y el modo tiene que poder usar el zigzag igual.
  assert.equal(z.ventana(50000, spec, 0), 1);
});

test('zigzag: la deriva tira hacia AFUERA y esta topada', async () => {
  const z = await import('../src/core/zigzag.js');
  const { ZZ_DERIVA_MAX } = await import('../src/data/tuning.js');
  z.reset();
  z.rebuild(0, { trazado: [[400, 1]] }, 0);   // curva a la DERECHA, plena desde el metro 0
  z.rebuild(300, { trazado: [[400, 1]] }, 0);
  assert.ok(z.zz.curv > 0, 'la curva tiene que estar doblando a la derecha');
  assert.ok(z.deriva(74) < 0, 'doblando a la derecha, la centrifuga tira a la IZQUIERDA');
  // el tope existe para que entrar con turbo sea un RIESGO y no una muerte sin salida:
  // 37,5 m/s crudos contra 30 de palanca no se sostienen ni yendo a fondo.
  assert.ok(Math.abs(z.deriva(400)) <= ZZ_DERIVA_MAX + 1e-9, 'la deriva tiene que estar topada');
});

test('zigzag: el validador rechaza la data que no avisa sola', async () => {
  const z = await import('../src/core/zigzag.js');
  const { ZZ_LARGO_MIN } = await import('../src/data/tuning.js');
  assert.deepEqual(z.validarZigzag(undefined), [], 'sin zigzag es valido: casi ninguna mision lo lleva');
  assert.deepEqual(z.validarZigzag({ amp: 0.7, largo: 600, seed: 3 }), []);
  assert.deepEqual(z.validarZigzag({ trazado: [[400, 0], [600, -0.8]] }), []);
  const casos = [
    [{ amp: 1, trazado: [[400, 0]] }, 'las dos formas a la vez'],
    [{ largo: 600 }, 'procedural sin amp'],
    [{ amp: 2 }, 'amp fuera de rango'],
    [{ amp: 1, largo: ZZ_LARGO_MIN - 1 }, 'una curva mas corta que el minimo'],
    [{ amp: 1, desde: 0.9, hasta: 0.3 }, 'la ventana al reves'],
    [{ amp: 1, amplitud: 3 }, 'una clave mal escrita'],
    [{ trazado: [[400, 3]] }, 'curvatura fuera de [-1,1]'],
    [{ amp: 1, paredes: { alto: 2 } }, 'pared con alto invalido'],
    [{ amp: 1, paredes: { altura: 1 } }, 'pared con clave mal escrita'],
  ];
  for (const [data, por] of casos) {
    assert.ok(z.validarZigzag(data).length > 0, `tendria que rechazar ${por}: ${JSON.stringify(data)}`);
  }
});

test('zigzag: TODAS las misiones de la campaña traen data sana', async () => {
  const z = await import('../src/core/zigzag.js');
  const { MISSIONS } = await import('../src/data/missions.js');
  for (const m of MISSIONS) {
    const e = z.validarZigzag(m.zigzag);
    assert.equal(e.length, 0, `la mision ${m.id} tiene el zigzag mal: ${e.join(' · ')}`);
  }
});

// ================= LOS SOLDADOS HORNEADOS (PLAN_HORNEADO B7) =================
// El soldado dejo de venir de una lamina generada por IA y sale del horno, con la misma luz que
// todo lo demas. Lo que estas pruebas cuidan NO es el arte —eso se mira— sino el ENCUADRE: la hoja
// se ancla por la CELDA (todas las poses comparten camara y linea de suelo) en vez de por trece
// cajas medidas a mano, y ese contrato esta escrito en DOS archivos que nadie obliga a coincidir.

const numDe = (src, nombre) => {
  const m = src.match(new RegExp(`${nombre}\\s*=\\s*(-?[0-9.]+)`));
  assert.ok(m, `no se encontro '${nombre}'`);
  return parseFloat(m[1]);
};

test('soldados: el encuadre del horno y el del render son EL MISMO', () => {
  // SI ESTOS NUMEROS DIVERGEN NO HAY ERROR DE RUNTIME: el soldado simplemente queda flotando sobre
  // el pasto o enterrado hasta las rodillas, y eso se descubre mirando una captura meses despues.
  // Es el mismo tipo de bug que el autobox de B0 vino a matar para los enemigos; aca la hoja no
  // lleva cajas, asi que lo que hay que custodiar es el acuerdo entre el horneador y el dibujante.
  const horno = readFileSync(new URL('../tools/bake_soldiers.html', import.meta.url), 'utf8');
  const render = readFileSync(new URL('../src/render/soldiers.js', import.meta.url), 'utf8');
  for (const n of ['FW', 'FH', 'WU', 'PASOS']) {
    assert.equal(numDe(render, n), numDe(horno, n), `'${n}' no coincide entre el horno y el render`);
  }
  // el suelo se declara derivado en el horno (FH - 3) y literal en el render: se compara el valor
  assert.equal(numDe(render, 'SUELO'), numDe(horno, 'FH') - 4, 'la linea de suelo dejo de coincidir');
});

test('soldados: la hoja horneada tiene la grilla que el render espera', () => {
  // Lee el IHDR del PNG (ancho y alto, big endian en los bytes 16..24) sin decodificar la imagen.
  // Si alguien re-hornea con otra grilla —una pose mas, otro tamaño de celda— el render seguiria
  // recortando en las coordenadas viejas y sacaria medio soldado de cada celda.
  // El modulo NO se importa: crea un `Image()`, que en node no existe. Se leen sus constantes del
  // texto, que es lo mismo que hace la prueba de arriba y no obliga a meter un DOM falso.
  const render = readFileSync(new URL('../src/render/soldiers.js', import.meta.url), 'utf8');
  const FW = numDe(render, 'FW'), FH = numDe(render, 'FH');
  const PASOS = numDe(render, 'PASOS'), ARG = numDe(render, 'FILA_ARGENTINO');
  // la de Blender va a RES_BLENDER veces la grilla de diseño (la de three.js, la de soldats/three/, a 1)
  const R = numDe(render, 'RES_BLENDER');
  const png = readFileSync(new URL('../assets/world/soldats/soldados.png', import.meta.url));
  const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
  // (27/11) dos columnas quietas despues del cuerpo a tierra: guardia y rodilla (COL_GUARDIA, COL_RODILLA)
  assert.equal(w, (PASOS + 3) * FW * R, 'la hoja no tiene las columnas que el render recorta');
  assert.equal(h, (ARG + 1) * FH * R, 'la hoja no tiene las tres filas (guarnicion, desembarco, conscripto)');
});

test('soldados: el que desembarca lleva bergen y el de guarnicion no', () => {
  // La fila de la hoja la elige `sd.bergen`, que pone systems/spawn.js. Si el dato deja de nacer,
  // el juego dibuja siempre la fila 0 y las dos filas horneadas se vuelven una sola — arte muerto
  // a medias, que es peor que arte muerto entero porque nadie lo nota.
  const spawn = readFileSync(new URL('../src/systems/spawn.js', import.meta.url), 'utf8');
  assert.ok(/bergen:\s*!!coast/.test(spawn), 'los soldados dejaron de declarar su equipo');
  const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  assert.ok(game.includes('sd.bergen'), 'el render de soldados dejo de mirar el equipo');
});

import { rebuild as zzRebuild, reset as zzReset, paredH as zzH, paredXAt as zzX,
  paredEntra as zzEntra, ladoActivo } from '../src/core/zigzag.js';

test('callejon: una COSTA deja el otro lado abierto de punta a punta', () => {
  // El pedido: poder tener tierra de UN solo lado (costa o acantilado) en vez de callejon. La
  // prueba no mira una muestra: barre kilometros, porque lo que se afirma es que del lado abierto
  // NUNCA hay roca — no que casi nunca.
  for (const [lado, dentro, fuera] of [['izq', -1, 1], ['der', 1, -1]]) {
    zzReset();
    zzRebuild(0, { amp: 0, largo: 800, seed: 3, paredes: { alto: 1, x: 46, lado } }, 0, 0);
    let hay = 0;
    for (let wz = 50; wz < 4000; wz += 7) {
      assert.equal(zzH(wz, fuera), 0, `${lado}: hay cerro del lado abierto en ${wz}`);
      assert.equal(zzEntra(wz, fuera), 0, `${lado}: hay punta del lado abierto en ${wz}`);
      if (zzH(wz, dentro) > 0) hay++;
    }
    assert.ok(hay > 400, `${lado}: casi no hay tierra del lado que si va (${hay})`);
    // ...y el lado abierto no puede topar nada: si `paredXAt` devolviera el borde de siempre,
    // el carril seguro y el tope de los que se mueven creerian que hay un muro invisible en 46.
    assert.ok(zzX(1000, fuera) > 200, 'el lado abierto tiene que quedar fuera de todo tope');
    assert.equal(ladoActivo(fuera), false);
    assert.equal(ladoActivo(dentro), true);
  }
  zzReset();
});

import { barreraDe, enBarrera } from '../src/core/zigzag.js';

test('barreras: el puente de madera deja pasar por abajo y mata en el tablero', () => {
  // Reemplaza al test del ARCO DE ROCA, que se saco junto con la piel: se dibujaba como una placa
  // a una sola profundidad y se leia como una figurita pegada delante del pasillo (ver
  // ZZ_BARR_MADERA en data/tuning.js). Lo que se afirma acá es lo mismo que se afirmaba de aquel:
  // que el hueco por el que hay que pasar EXISTE y que el macizo cierra.
  zzReset();
  zzRebuild(0, { amp: 0, largo: 800, seed: 3, paredes: { alto: 1, x: 46, mata: true, barreras: 'madera' } }, 0, 0, 2);
  let b = null;
  for (let wz = 100; wz < 4000 && !b; wz += 2) b = barreraDe(wz);
  assert.ok(b && b.tipo === 'madera', 'no aparecio ningun puente de madera');
  const wz = (b.z0 + b.z1) / 2;
  assert.ok(enBarrera(0, (b.y0 + b.y1) / 2, wz), 'el tablero no mata');
  assert.equal(enBarrera(0, b.y0 - 3, wz), null, 'no se puede pasar por abajo del tablero');
  assert.equal(enBarrera(0, b.y1 + 3, wz), null, 'no se puede pasar por encima');
  // y el hueco de abajo tiene que entrar un avion: si el tablero cuelga a cinco metros, no es una
  // barrera, es una pared con un chiste adentro
  assert.ok(b.y0 >= 10, `el tablero cuelga a ${b.y0} m: no entra el avion`);
  zzReset();
});

test('barreras: la perilla manda — NINGUNA no trae ni una, y una COSTA sola tampoco', () => {
  // Son las dos mitades que hacen que la perilla sea una perilla. Sin la primera, apagarlas seria
  // imposible; sin la segunda, una barrera cerraria un pasillo que no existe y el jugador la
  // rodearia por el mar abierto sin enterarse de que era una barrera.
  const spec = { amp: 0, largo: 800, seed: 3, paredes: { alto: 1, x: 46, mata: true, barreras: 'mezcla' } };
  const contar = (sp, dens) => {
    zzReset(); zzRebuild(0, sp, 0, 0, dens);
    let n = 0;
    for (let wz = 100; wz < 9000; wz += 11) if (barreraDe(wz)) n++;
    return n;
  };
  assert.equal(contar(spec, 0), 0, 'con NINGUNA sigue habiendo barreras');
  const pocas = contar(spec, 1), muchas = contar(spec, 2);
  assert.ok(pocas > 0, 'con POCAS no hay ninguna');
  assert.ok(muchas > pocas * 1.4, `MUCHAS (${muchas}) tiene que ser bastante mas que POCAS (${pocas})`);
  const costa = { ...spec, paredes: { ...spec.paredes, lado: 'izq' } };
  assert.equal(contar(costa, 2), 0, 'con una costa sola aparecen barreras');
  zzReset();
});

test('barreras: el manojo de cables MATA (el margen no puede comerse la franja)', () => {
  // Con el margen fijo en 1.2 a cada lado, una franja de 4.5 m quedaba con el hueco invertido y
  // no mataba NUNCA: la barrera mas fina del juego era la unica que no existia.
  zzReset();
  zzRebuild(0, { amp: 0, largo: 800, seed: 3, paredes: { alto: 1, x: 46, mata: true, barreras: 'cables' } }, 0, 0, 2);
  let b = null;
  for (let wz = 100; wz < 4000 && !b; wz += 2) b = barreraDe(wz);
  assert.ok(b && b.tipo === 'cables', 'no aparecio ningun tendido');
  const wz = (b.z0 + b.z1) / 2;
  assert.ok(enBarrera(0, (b.y0 + b.y1) / 2, wz), 'el manojo de cables no mata');
  assert.equal(enBarrera(0, b.y0 - 3, wz), null, 'no se puede pasar por debajo del cable');
  assert.equal(enBarrera(0, b.y1 + 3, wz), null, 'no se puede pasar por encima del cable');
  zzReset();
});

test('callejon: `ambos` es EXACTAMENTE el callejon de siempre', () => {
  // La garantia de la extension: la data que ya existe no cambia ni un metro. Se compara el
  // trazado sin `lado` contra el mismo con `lado: ambos`, muestra por muestra y con `Object.is`.
  const base = { amp: 0, largo: 800, seed: 9, paredes: { alto: 1, x: 46 } };
  const conLado = { amp: 0, largo: 800, seed: 9, paredes: { alto: 1, x: 46, lado: 'ambos' } };
  const leer = spec => {
    zzReset(); zzRebuild(0, spec, 0, 0);
    const o = [];
    for (let wz = 50; wz < 3000; wz += 11) for (const l of [-1, 1]) o.push(zzH(wz, l), zzX(wz, l));
    return o;
  };
  const a = leer(base), b = leer(conLado);
  for (let i = 0; i < a.length; i++) assert.ok(Object.is(a[i], b[i]), `difieren en ${i}: ${a[i]} vs ${b[i]}`);
  zzReset();
});

import { alfaCielo } from '../src/systems/fog.js';

test('niebla: sin callejon, el cielo es EXACTAMENTE el de siempre', () => {
  // La garantia del arreglo del canon: sobre mar abierto no cambia un solo pixel. Se compara con
  // `Object.is` y no con una tolerancia — lo que se afirma es que es la MISMA cuenta, no una
  // parecida (misma regla que el cero exacto del zigzag).
  for (let i = 0; i <= 10; i++) {
    const u = i / 10;
    for (const t of [0, 0.3, 1]) {
      assert.ok(Object.is(alfaCielo(u, t, 0), 0.55 + 0.4 * u * u),
        `u=${u} t=${t}: ${alfaCielo(u, t, 0)}`);
    }
  }
});

test('niebla: adentro del callejon la bruma SE ABRE hacia arriba', () => {
  // Es el bug entero: con la cuenta del cielo, arriba del horizonte quedaba una chapa plana y
  // cerrada que borraba la ladera. Adentro del canon tiene que ser lo contrario — cerrada contra
  // el horizonte, abriendose con la altura — y ademas MONOTONA, para que no aparezca una banda.
  let prev = Infinity;
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const a = alfaCielo(1 - t, t, 1);
    assert.ok(a < prev, `no se abre en t=${t}: ${a} >= ${prev}`);
    prev = a;
  }
  // pegada al horizonte es casi opaca: ahi se mira a lo largo de kilometros de banco
  assert.ok(alfaCielo(1, 0, 1) > 0.9, 'el horizonte tiene que quedar cerrado');
  // y arriba del todo no queda nada: por ahi se sale del banco
  assert.ok(alfaCielo(0, 1, 1) < 0.02, 'arriba tiene que abrirse del todo');
});

test('niebla: el canon MEZCLA, no conmuta', () => {
  // `cn` sale de cuanta roca asoma sobre el horizonte, y esa cantidad crece y decrece sola con la
  // ventana del trazado y con la altura del avion. Si el perfil saltara de una cuenta a la otra,
  // el cielo cambiaria de golpe en pleno vuelo — que es la clase de parpadeo que este item ya
  // se comio dos veces.
  const a0 = alfaCielo(0.8, 0.2, 0), a1 = alfaCielo(0.8, 0.2, 1);
  const medio = alfaCielo(0.8, 0.2, 0.5);
  assert.ok(Math.abs(medio - (a0 + a1) / 2) < 1e-9, `la mezcla no es lineal: ${medio}`);
});

// ================= LA CHANCHA (PLAN_HORNEADO B7b) =================
test('chancha: la hoja trae las seis anclas que el render dibuja encima', async () => {
  // Las helices y la manguera NO se hornean —un disco quieto se ve muerto, y la manguera se mueve—
  // asi que se pintan por codigo sobre el sprite. Donde van lo mide el horno proyectando puntos
  // del modelo con la misma camara con la que horneo. Si el modelo mueve un motor y la hoja no se
  // re-hornea, o si alguien saca un ancla, las helices quedan flotando al lado de sus gondolas y
  // la manguera vuelve a nacer en la panza — dos cosas que ningun error de runtime delata.
  const { CAJAS } = await import('../src/data/cajas.js');
  const p = CAJAS.chancha.puntos;
  assert.ok(Array.isArray(p) && p.length === 6,
    'la Chancha tiene que declarar 4 helices + la boca de los dos pods');
  // las cuatro helices estan a la MISMA altura y simetricas respecto del centro del frame
  const cx = CAJAS.chancha.fw / 2;
  assert.equal(p[0][1], p[3][1], 'las helices dejaron de estar a la misma altura');
  assert.ok(Math.abs((p[0][0] + p[3][0]) / 2 - cx) < 1.5, 'las helices externas no son simetricas');
  assert.ok(Math.abs((p[1][0] + p[2][0]) / 2 - cx) < 1.5, 'las helices internas no son simetricas');
  // el pod 4 es el de ESTRIBOR (+x, a la derecha del centro) y el 5 su espejo de babor
  assert.ok(p[4][0] > cx, 'la boca del pod dejo de estar en el ala de estribor');
  assert.ok(Math.abs((p[4][0] + p[5][0]) / 2 - cx) < 1.5 && p[4][1] === p[5][1], 'los dos pods no son simetricos');
  // y van AFUERA del motor externo, como en el KC-130 (8/10): la boca, mas lejos del eje que la helice
  assert.ok(p[4][0] > p[3][0], 'el pod de estribor volvio adentro del motor externo');
  // LA CANASTA SALE DEL POD: CH_HOSE_X (metros de mundo) es la x de la boca en la hoja. Si se mueve
  // el pod en el modelo y no esto, la manguera cruza en diagonal por abajo del ala
  const { CH_HOSE_X } = await import('../src/data/tuning.js');
  // el ancho de mundo de la hoja (`chancha: { wu }` de render/enemies.js), leido del fuente: el
  // modulo carga imagenes y no se importa en node
  const wu = +readFileSync(new URL('../src/render/enemies.js', import.meta.url), 'utf8').match(/chancha: \{ wu: ([\d.]+) \}/)[1];
  const b = CAJAS.chancha.box, cw = b.x1 - b.x0 + 1;
  const podX = (p[4][0] - (b.x0 + cw / 2)) * wu / cw;
  assert.ok(Math.abs(podX - CH_HOSE_X) < 0.4, `CH_HOSE_X ${CH_HOSE_X} y la boca del pod (${podX.toFixed(2)} m) no coinciden`);
});

test('chancha: el render usa las anclas y no fracciones a ojo', () => {
  const r = readFileSync(new URL('../src/render/chancha.js', import.meta.url), 'utf8');
  assert.ok(r.includes("anclaje('chancha'"), 'el render volvio a poner las helices a ojo');
  assert.ok(/anclaje\('chancha', 4,/.test(r), 'la manguera dejo de salir del pod');
  // y el alabeo sale de la MISMA formula que la deriva de systems/chancha.js, no de un seno nuevo
  assert.ok(r.includes('CH_DERIVA_V'), 'el alabeo de la Chancha dejo de atarse a su deriva');
});

// ---- EL AGUANTE: el estado RASANTE (core/aguante.js) -----------------------------------------
// Lo que se prueba no son las constantes —esas se tunean— sino las tres propiedades que hacen que
// la mecanica sea jugable: que la dificultad SUBA siempre, que el margen para acertar nunca se
// vuelva imposible, y que el sector nuevo de verdad se corra del anterior.

test('aguante: la dificultad sube con cada acierto y no se pasa de los topes', async () => {
  const { AGU, ancho, vel, mult, nivel, margen } = await import('../src/core/aguante.js');
  for (let n = 0; n < 40; n++) {
    assert.ok(ancho(n + 1) <= ancho(n), `el sector crecio entre ${n} y ${n + 1}`);
    assert.ok(vel(n + 1) >= vel(n), `el indicador se frenó entre ${n} y ${n + 1}`);
    assert.ok(mult(n + 1) >= mult(n), `el multiplicador bajo entre ${n} y ${n + 1}`);
    assert.ok(ancho(n) >= AGU.SEC_MIN - 1e-9, `el sector se fue abajo del piso en ${n}`);
    assert.ok(vel(n) <= AGU.VEL_MAX + 1e-9, `el indicador se paso del tope en ${n}`);
    assert.ok(mult(n) <= AGU.MULT_TOPE + 1e-9, `el multiplicador se paso del tope en ${n}`);
    assert.ok(nivel(n) <= AGU.NIVEL_TOPE, `el escalon se paso de 4 en ${n}`);
  }
  assert.equal(mult(0), AGU.MULT, 'recien entrado tiene que pagar el x10 de la banda');
  assert.equal(nivel(0), 0, 'recien entrado el escalon de la fisica es cero');
  // EL MARGEN para acertar es la dificultad de verdad, y tiene que bajar pero no desaparecer: dos
  // cuadros a 60 fps son 33 ms, y abajo de eso el juego pasa a ser de suerte.
  assert.ok(margen(0) > margen(20), 'el margen no se cerro con los aciertos');
  assert.ok(margen(999) > 0.05, `el margen quedo imposible: ${margen(999)} s`);
});

test('aguante: la ventana se cierra, pero siempre deja saltear al menos una pasada', async () => {
  const { AGU, ventana, pasadasSalteables } = await import('../src/core/aguante.js');
  for (let n = 0; n < 40; n++) {
    assert.ok(ventana(n + 1) <= ventana(n), `la ventana crecio entre ${n} y ${n + 1}`);
    assert.ok(ventana(n) >= AGU.VEN_MIN - 1e-9, `la ventana se fue abajo del piso en ${n}`);
  }
  assert.equal(ventana(0), AGU.VEN0, 'recien entrado la ventana tiene que estar entera');
  // LA ESCALADA SE MIDE EN PASADAS SALTEABLES y no en segundos: al acelerar el indicador las
  // pasadas llegan mas seguido, asi que una ventana fija dejaria saltear cada vez MAS. Esto es lo
  // que se rompe si alguien toca VEN_K sin mirar VEL_K, y es justo el error que no se ve jugando.
  assert.ok(pasadasSalteables(0) > pasadasSalteables(20),
    'la ventana dejo de apretar: con los aciertos se pueden saltear MAS pasadas que al principio');
  // …y nunca tan poco como tener que acertar todas: eso seria volver al machaque que se saco.
  for (let n = 0; n < 40; n++)
    assert.ok(pasadasSalteables(n) > 1, `en ${n} aciertos hay que acertar todas las pasadas`);
});

test('aguante: errar quema reloj, y tres errores seguidos vacian la ventana', async () => {
  const { AGU, ventana, castigo, toquesMalos } = await import('../src/core/aguante.js');
  for (let n = 0; n < 40; n++) {
    assert.ok(castigo(n) > 0, `en ${n} aciertos errar no cuesta nada`);
    assert.ok(castigo(n) < ventana(n), `en ${n} aciertos un solo error vacia la ventana entera`);
    // EL MACHAQUE TIENE QUE MORIR: si errar sale casi gratis, apretar el gas sin parar acierta de
    // casualidad cada tanto y el estado se sostiene solo. Tres errores seguidos = afuera.
    assert.ok(toquesMalos(n) <= 3, `en ${n} aciertos hacen falta ${toquesMalos(n)} errores: machacar sale gratis`);
    // …y tampoco puede matar de uno: el pedido era justamente que un toque nervioso no borre todo.
    assert.ok(toquesMalos(n) >= 2, `en ${n} aciertos un solo error mata`);
  }
  // el castigo es FRACCION de la ventana, asi que pesa lo mismo al entrar que en la meseta
  const p0 = castigo(0) / ventana(0), p9 = castigo(30) / ventana(30);
  assert.ok(Math.abs(p0 - p9) < 1e-9, 'el castigo dejo de ser proporcional a la ventana');
  assert.ok(AGU.GRACIA > 0.2, 'la gracia de la entrada tiene que alcanzar para un reflejo (>200 ms)');
});

test('aguante: el indicador va y vuelve sin saltos, y a velocidad constante', async () => {
  const { pos } = await import('../src/core/aguante.js');
  assert.ok(Math.abs(pos(0) - 0) < 1e-9, 'la fase 0 tiene que arrancar en una punta');
  assert.ok(Math.abs(pos(1) - 1) < 1e-9, 'media vuelta tiene que llegar a la otra punta');
  assert.ok(Math.abs(pos(2) - 0) < 1e-9, 'la vuelta entera tiene que volver al arranque');
  assert.ok(Math.abs(pos(-0.25) - 0.25) < 1e-9, 'una fase negativa tiene que seguir dando 0..1');
  // TRIANGULAR y no seno: pasos iguales de fase = pasos iguales de posicion. Es lo que hace que
  // la ventana dure lo mismo en cualquier sector, y por eso el sector se puede sortear.
  const d = [];
  for (let i = 0; i < 10; i++) d.push(pos((i + 1) * 0.1) - pos(i * 0.1));
  for (const x of d) assert.ok(Math.abs(x - d[0]) < 1e-9, 'el indicador dejo de ir a velocidad constante');
  for (let f = 0; f < 6; f += 0.013) {
    const p = pos(f);
    assert.ok(p >= 0 && p <= 1, `el indicador se salio de la barra en la fase ${f}: ${p}`);
  }
});

test('aguante: el sector nuevo se corre del anterior y nunca se sale de la barra', async () => {
  const { AGU, ancho, sector, dentro } = await import('../src/core/aguante.js');
  for (let n = 0; n < 20; n++) {
    const w = ancho(n);
    let prev = -1;
    for (let k = 0; k < 200; k++) {
      const s = sector(w, (k * 0.0137 + n * 0.031) % 1, prev);
      assert.ok(s >= 0 && s + w <= 1 + 1e-9, `el sector se salio de la barra: ${s}+${w}`);
      if (prev >= 0) {
        const sep = Math.min(AGU.SEP, (1 - w) / 2);
        assert.ok(Math.abs(s - prev) >= sep - 1e-9,
          `el sector nuevo quedo encima del anterior (n=${n}): ${prev} -> ${s}`);
      }
      prev = s;
    }
  }
  // y `dentro` es el mismo criterio que usa el sistema para armar y para acertar
  assert.ok(dentro(0.5, 0.4, 0.2), 'el medio del sector tiene que contar como adentro');
  assert.ok(!dentro(0.39, 0.4, 0.2), 'justo antes del sector no puede contar');
  assert.ok(!dentro(0.61, 0.4, 0.2), 'justo despues del sector no puede contar');
});

// ================= LAS ANCLAS DE LAS HOJAS DE AVIONES =================
// Las puntas de ala y la boca del escape dejaron de ser tablas a mano en render/plane.js y pasan a
// medirse en el horneado (src/data/anclas.js). Lo que sigue cuida el contrato: la forma del dato,
// que las dos hojas lo tengan, y que nadie vuelva a pegar una tabla a mano al lado.

test('anclas: las hojas traen la grilla entera medida', async () => {
  const { ANCLAS } = await import('../src/data/anclas.js');
  // la base: 9 alabeos x 3 cabeceos; el poder (desde el 25/11, "muchas poses") 25 x 5; la FINA, 13 x 9 (25/11)
  for (const [hoja, filas, cols] of [['base', 3, 9], ['ras', 5, 25], ['fino', 9, 13]]) {
    const A = ANCLAS[hoja];
    assert.ok(A, `falta la hoja '${hoja}'`);
    for (const campo of ['tips', 'tob', 'box']) {
      assert.equal(A[campo].length, filas, `'${hoja}.${campo}' tiene que tener ${filas} filas de cabeceo`);
      for (const fila of A[campo]) assert.equal(fila.length, cols, `'${hoja}.${campo}' tiene que tener ${cols} alabeos`);
    }
    assert.ok(A.alto > 0.05 && A.alto < 0.95, `'${hoja}.alto' fuera de rango: ${A.alto}`);
    // la caja tiene que estar ordenada: arriba antes que abajo, o el tope de los parches se da vuelta
    for (const fila of A.box) for (const b of fila) assert.ok(b[0] < b[1], `caja al reves en '${hoja}': ${b}`);
  }
});

test('anclas: la punta de ala esta DONDE TERMINA EL ALA, no en el borde del frame', () => {
  // Una tabla de puntas que diera el borde del frame no seria una medicion: seria un rectangulo.
  // El aire que el frame deja alrededor es justamente lo que permite alabear sin cortarse.
  return import('../src/data/anclas.js').then(({ ANCLAS }) => {
    for (const hoja of ['base', 'ras']) {
      for (const fila of ANCLAS[hoja].tips) for (const t of fila) {
        assert.ok(t[0] > -0.5 && t[2] < 0.5, `punta fuera del frame en '${hoja}': ${t}`);
      }
      // LA ENVERGADURA SOLO SE EXIGE EN LA POSE NIVELADA, y la primera version de esta prueba se
      // equivoco pidiendola en las 27. Alabeado 60° el ala se ve DE CANTO —y en la hoja del poder,
      // ademas, escorzada por el yaw— asi que su ancho proyectado se cae a 0.13 con todo derecho.
      // Exigir 0.2 en todas era pedirle a la medicion que mintiera justo donde el ala se para.
      const N = ANCLAS[hoja].tips[1][4];
      assert.ok(N[2] - N[0] > 0.2, `el ala nivelada de '${hoja}' salio demasiado angosta: ${N}`);
    }
  });
});

test('anclas: el render las USA y no volvio a una tabla a mano', () => {
  // ESTA PRUEBA EXISTE POR LA NOTA QUE TENIA LA TABLA VIEJA: "si se re-hornea la hoja con otra
  // geometria de ala, hay que volver a medir esta tabla". Esa nota describe un dato que se pudre
  // solo. Si alguien vuelve a pegar los numeros aca, esto lo dice.
  const src = readFileSync(new URL('../src/render/plane.js', import.meta.url), 'utf8');
  // (desde el 16/10 entra con alias: las del A-4 son la tabla de los cazas, y un avion de otro tamaño —el
  // Hercules bombardero— trae las suyas, medidas igual, en data/anclas_aviones.js)
  assert.ok(/import \{ ANCLAS( as ANCLAS_A4)? \} from '\.\.\/data\/anclas\.js'/.test(src), 'plane.js dejo de leer las anclas medidas');
  assert.ok(src.includes("import { ANCLAS_AVION } from '../data/anclas_aviones.js'"), 'plane.js dejo de leer las anclas propias');
  assert.ok(src.includes('const TIPS = ANCLAS.base.tips'), 'volvio a haber una tabla de puntas a mano');
  assert.ok(/AN\.tob\[rowPose\]\[colPose\]/.test(src), 'la tobera volvio a un ancla fija');
  // y el TOPE de los parches, que es lo que impide que una chapa quede flotando en el cielo.
  // Se recorta contra la SILUETA (`perfil`) y no contra la caja: adentro de un rectangulo todavia
  // hay cielo, y ahi fue donde quedaron flotando tres de los doce en la primera version.
  assert.ok(/AN\.perfil\[/.test(src), 'los parches perdieron su tope contra la silueta');
});

// ================= EL RUMBO DE LAS BANDADAS =================
test('aves: hay bandadas quietas, pero no todas', async () => {
  // El pedido fue literal: "algunos si estaticos pero no todos y no siempre". Eso es una
  // PROPORCION, no un booleano, y lo que hay que cuidar es que no se vaya a ninguno de los dos
  // extremos: un cielo donde todo se mueve cansa igual que uno donde nada se mueve.
  const { rumboAve, AVES_QUIETAS } = await import('../src/data/tuning.js');
  let quietas = 0;
  const N = 4000;
  for (let i = 0; i < N; i++) {
    const r = rumboAve();
    if (!r.bvx && !r.bvy && !r.bvz) quietas++;
  }
  const p = quietas / N;
  assert.ok(p > 0.05, `casi ninguna bandada queda quieta (${(p * 100).toFixed(1)}%)`);
  assert.ok(p < 0.6, `demasiadas bandadas quietas (${(p * 100).toFixed(1)}%)`);
  assert.ok(Math.abs(p - AVES_QUIETAS) < 0.06, `la proporcion no sigue a AVES_QUIETAS (${p.toFixed(3)} vs ${AVES_QUIETAS})`);
});

test('aves: vuelan en los TRES ejes, y en diagonal', async () => {
  // La version anterior solo tenia deriva lateral, asi que todas las aves del juego hacian lo
  // mismo en el mismo eje. Lo que esta prueba cuida no es un numero: es que los tres ejes existan
  // y que se COMBINEN — una bandada con dos ejes cruza en diagonal sin que nadie escriba el caso.
  const { rumboAve, AVES_VX, AVES_VY, AVES_VZ } = await import('../src/data/tuning.js');
  let ejes = { x: 0, y: 0, z: 0 }, diagonales = 0, tresEjes = 0;
  for (let i = 0; i < 4000; i++) {
    const r = rumboAve();
    if (r.bvx) ejes.x++; if (r.bvy) ejes.y++; if (r.bvz) ejes.z++;
    const n = (r.bvx ? 1 : 0) + (r.bvy ? 1 : 0) + (r.bvz ? 1 : 0);
    if (n >= 2) diagonales++;
    if (n === 3) tresEjes++;
    assert.ok(Math.abs(r.bvx) <= AVES_VX && Math.abs(r.bvy) <= AVES_VY && Math.abs(r.bvz) <= AVES_VZ,
      `una bandada salio mas rapida que su tope: ${JSON.stringify(r)}`);
  }
  for (const e of ['x', 'y', 'z']) assert.ok(ejes[e] > 400, `el eje ${e} casi no se usa (${ejes[e]}/4000)`);
  assert.ok(diagonales > 800, `casi no hay bandadas en diagonal (${diagonales}/4000)`);
  assert.ok(tresEjes > 100, `nunca se combinan los tres ejes (${tresEjes}/4000)`);
});

test('aves: no bajan a la banda del x10 — eso es diseño, no un numero suelto', async () => {
  // El piso de las aves es el techo de la racha rasante. Volar pegado al agua es de donde sale el
  // puntaje Y la carga del poder RASANTE: poblar esa banda de obstaculos seria castigar
  // exactamente lo que el juego pide que hagas. Si alguien baja el piso, esto lo dice.
  // Medía contra CAZA_RAS_ALT, que da 4,5 de casualidad: la banda de verdad es BANDA_ALT.
  const { SPAWN_Y, AVES_PISO, AVES_TECHO, BANDA_ALT } = await import('../src/data/tuning.js');
  assert.ok(SPAWN_Y.birds[0] >= BANDA_ALT, `las aves nacen dentro de la banda del x10 (${SPAWN_Y.birds[0]} < ${BANDA_ALT})`);
  assert.ok(AVES_PISO >= BANDA_ALT, `el piso de las aves entro en la banda del x10 (${AVES_PISO})`);
  // y la banda de nacimiento tiene que ser ANCHA: el problema original era que todas aparecian a
  // la misma altura porque nacian en cinco metros de franja
  assert.ok(SPAWN_Y.birds[1] - SPAWN_Y.birds[0] > 12, 'las aves volvieron a nacer todas a la misma altura');
  assert.ok(AVES_TECHO >= SPAWN_Y.birds[1], 'el techo de vuelo de las aves es mas bajo que su altura de nacimiento');
});

test('la banda del x10 es UN solo numero', async () => {
  // El techo de la banda estuvo escrito a mano en nueve lugares —puntaje, carga del poder, estado
  // del aguante, cortinas, rocio, sonido y HUD— y coincidian de memoria, no por construccion.
  const { BANDA_ALT, CORTINA_ALT, CAZA_RAS_ALT, RAS_ALT } = await import('../src/data/tuning.js');
  const { multOf } = await import('../src/core/util.js');
  assert.equal(multOf(BANDA_ALT), 10, 'el techo de la banda no paga x10');
  assert.equal(multOf(BANDA_ALT + 0.01), 5, 'un centimetro arriba del techo sigue pagando x10');
  assert.equal(CORTINA_ALT, BANDA_ALT, 'las cortinas dejaron de marcar la banda: son su instrumento');
  // "una sola banda, dos premios": a ras te paga el x10 Y el Harrier pierde la punteria. Si alguien
  // los separa que sea a proposito —escribiendo un numero en CAZA_RAS_ALT— y no por descuido.
  assert.equal(CAZA_RAS_ALT, BANDA_ALT, 'el santuario del Harrier se separo de la banda del x10');
  // Y EL CASO HISTORICO, al reves: RAS_ALT (la altura a la que el PODER asienta el avion) tiene que
  // quedar ADENTRO de la banda. Si sube por encima, el poder te saca del x10 mientras lo usas.
  assert.ok(RAS_ALT < BANDA_ALT, `el asiento del poder quedo FUERA de la banda (${RAS_ALT} >= ${BANDA_ALT})`);
});

test('PERFECTO carga por ENCIMA de la banda, no por debajo', async () => {
  // Los dos techos se separaron el 15/9: el x10 termina en BANDA_ALT y PERFECTO llega a PERF_ALT,
  // mas arriba, para que entrar al estado no dependa de que no pase una ola. Son numeros distintos
  // A PROPOSITO — lo que esta prueba impide es que alguien invierta la relacion, que dejaria una
  // franja de la banda del x10 donde el estado NO se puede cargar: cobrarias el maximo sin poder
  // empezar la unica mecanica que vive ahi.
  const { BANDA_ALT, PERF_ALT, RAS_ALT } = await import('../src/data/tuning.js');
  assert.ok(PERF_ALT >= BANDA_ALT, `PERFECTO no llega al techo del x10 (${PERF_ALT} < ${BANDA_ALT})`);
  assert.ok(RAS_ALT < PERF_ALT, 'el asiento del poder quedo fuera de donde PERFECTO carga');
});

test('nadie vuelve a escribir la banda a mano', () => {
  // EL CENTINELA. Lo de arriba prueba que los numeros de hoy concuerdan; esto impide que mañana
  // aparezca un decimo sitio. Solo mira COMPARACIONES DE ALTURA (`plane.y <= 4.5`, `alt < 4.5`),
  // que es lo que lo vuelve inmune a los ~55 hermanos del 4,5 que hay en el repo y NO son la banda:
  // el calibre del canon de 4,5" de los Tipo 42, el arrastre lateral (`1 - 4.5 * dt`), CAZA_WINDOW
  // en segundos, el alto de un galpon, velocidades verticales negativas.
  const re = /(plane\.y|\.y|\balt)\s*<=?\s*4\.5(?![0-9])/;
  const raiz = new URL('../src/', import.meta.url);
  const malas = [];
  (function ver(dir, rel) {
    for (const e of readdirSync(new URL(dir, raiz), { withFileTypes: true })) {
      if (e.isDirectory()) { if (e.name !== 'vendor') ver(`${dir}${e.name}/`, `${rel}${e.name}/`); continue; }
      if (!e.name.endsWith('.js') || e.name === 'game.bundle.js') continue;
      readFileSync(new URL(`${dir}${e.name}`, raiz), 'utf8').split('\n').forEach((l, i) => {
        // se saltean los comentarios (una prueba que falla por prosa se termina desactivando) y las
        // lineas marcadas a mano: hoy solo el sacudon del rocio, que es cercania al agua y no plata
        if (re.test(l) && !l.trimStart().startsWith('//') && !l.includes('no es la banda'))
          malas.push(`${rel}${e.name}:${i + 1}`);
      });
    }
  })('', '');
  assert.deepEqual(malas, [], `la banda escrita a mano — importa BANDA_ALT de data/tuning.js en: ${malas.join(', ')}`);
});

test('anclas: la perilla de AJUSTES a mano PISA lo que midio el horno', async () => {
  // El horno mide bien, pero no todo lo que se mide se ve bien — este proyecto ya lo aprendio tres
  // veces con la hoja del poder. Por eso la medicion es la base y no la ultima palabra, y Matias
  // pidio explicitamente "dame opcion de elegir manualmente y los ajusto yo en el inclinado a 45".
  // Esta prueba cuida que esa puerta siga abierta: si alguien "simplifica" el merge, el ajuste a
  // mano se pierde en silencio en la proxima horneada y nadie se entera hasta mirar una captura.
  const mano = readFileSync(new URL('../src/data/anclas.js', import.meta.url), 'utf8');
  assert.ok(mano.includes("import { HORNO } from './anclas_horno.js'"), 'anclas.js dejo de leer lo medido');
  assert.ok(/export const AJUSTES/.test(mano), 'se perdio la tabla de ajustes a mano');
  assert.ok(/AJUSTES\[`\$\{hoja\}\/\$\{r\}\/\$\{c\}`\]/.test(mano), 'los ajustes ya no se aplican por celda');
  // y el generado NO puede traer ajustes adentro: se reescribe entero en cada horneada
  const horno = readFileSync(new URL('../src/data/anclas_horno.js', import.meta.url), 'utf8');
  assert.ok(!horno.includes('AJUSTES'), 'el archivo generado se contamino con ajustes a mano');
  assert.ok(horno.includes('GENERADO, NO EDITAR A MANO'), 'el generado perdio su cartel');
});

test('anclas: el perfil de la silueta cubre el ancho y esta ordenado', async () => {
  // Es el tope de los parches. Si una franja viniera al reves (abajo antes que arriba) el recorte
  // se daria vuelta y el parche saldria disparado al borde opuesto.
  const { ANCLAS } = await import('../src/data/anclas.js');
  for (const hoja of ['base', 'ras']) {
    const P = ANCLAS[hoja].perfil;
    assert.ok(P.length >= 9, `'${hoja}' tiene muy pocas franjas de perfil (${P.length})`);
    let conAvion = 0;
    for (const f of P) { if (f[1] > f[0]) conAvion++; }
    assert.ok(conAvion >= P.length * 0.5, `'${hoja}': el avion ocupa muy pocas franjas (${conAvion}/${P.length})`);
  }
});

// LA SUELTA SOBRE EL BUQUE (data/blanco.js, 23/9). La luz de SOLTA simula la bomba con la misma
// integracion que collision.js: si esto se rompe, el HUD miente sobre donde cae.
test('suelta: la altura decide — al ras no arma, a 11 m y a tiro pega en maquinas', async () => {
  const { blanco, resetBlanco, predecir, altoEn, zonaEn } = await import('../src/core/blanco.js');
  const { BL } = await import('../src/data/blanco.js');
  resetBlanco(true, 'HMS ARDENT', 't21');
  assert.equal(altoEn(BL.X + BL.LEN), -1, 'fuera de la eslora no hay casco');
  assert.ok(altoEn(BL.X) > 10, 'el centro de la t21 tiene superestructura');
  assert.equal(zonaEn(BL.X), 'centro');
  assert.equal(zonaEn(BL.X + BL.LEN * 0.4), 'extremo');
  // a crucero (60) y al ras: la bomba no vuela lo suficiente para armarse, en ninguna distancia
  const alRas = [60, 90, 120, 150, 200].map(d => predecir(0, 2.5, 0, 0, 60, 14 + d));
  assert.ok(!alRas.includes('centro') && !alRas.includes('extremo'), 'al ras nunca pega armada: ' + alRas);
  // a 11 m hay UNA ventana: muy cerca llega dormida, muy lejos cae corta, en el medio pega
  const a11 = d => predecir(0, 11, 0, 0, 60, 14 + d);
  assert.equal(a11(60), 'dormida');
  assert.equal(a11(90), 'centro');   // (25/12: la bomba ya no sale empujada como un misil — se suelta mas cerca)
  assert.equal(a11(400), 'corta');
  // corrida al costado: fuera de la eslora
  assert.equal(predecir(BL.LEN, 11, 0, 0, 60, 14 + 90), 'costado');
  blanco.on = false;
});

// LA BOMBA DEL BUQUE (data/cargas.js, 23/9): en las misiones contra un buque todo avion lleva la del
// centro. El ala se respeta; el centro se fuerza a bomba.
test('suelta: la carga siempre trae la bomba del centro, y el ala se respeta', async () => {
  const { conBombaCentral, cargaDe } = await import('../src/data/cargas.js');
  for (const [de, a] of [['tanques', 'tanques_bomba'], ['tres_tanques', 'tanques_bomba'], ['nada', 'bomba'],
    ['tanque', 'bomba'], ['dos_bombas', 'tres_bombas'], ['bombas_tanque', 'tres_bombas'],
    ['tanques_bomba', 'tanques_bomba'], ['tres_bombas', 'tres_bombas']]) {
    assert.equal(conBombaCentral(de), a, de + ' deberia quedar ' + a);
    assert.equal(cargaDe(conBombaCentral(de)).centro, 'bomba');
    assert.equal(cargaDe(conBombaCentral(de)).ala, cargaDe(de).ala, de + ': el ala no se toca');
  }
});

// EL BANCO DE LOS MODOS SUELTOS (data/banco_suelto.js, 17/10): item y mejora, rotas por avion, de uso
test('banco suelto: se arranca sin nada, las mejoras piden su item y lo que el avion no lleva sale roto', async () => {
  const { ofertaSuelta, CARTAS, motivoRota, cartaDe, momentumDe, soporteDe } = await import('../src/data/banco_suelto.js');
  const sky = { key: 'sky' }, supere = { key: 'supere' }, fenix = { key: 'lear', sinCanon: true, sonda: false };
  const ctx = (avion, puede = {}) => ({ avion, puede });
  const ids = o => o.cartas.map(c => c.id);
  // sin repetidas y todas completas
  assert.equal(new Set(CARTAS.map(c => c.id)).size, CARTAS.length, 'ids unicos');
  for (const c of CARTAS) for (const k of ['name', 'desc', 'grupo']) assert.ok(c[k], c.id + ': falta ' + k);
  // ofrece tres, sin repetir, y nunca la mejora sin su item
  for (let k = 0; k < 200; k++) {
    const o = ofertaSuelta([], ctx(sky));
    assert.equal(o.cartas.length, 3);
    assert.equal(new Set(ids(o)).size, 3);
    for (const id of ids(o)) assert.ok(!['chafitas2', 'metralla3', 'cinta3', 'soporte2', 'momentum2'].includes(id), id + ' sin su item');
  }
  // el Exocet: en el A-4B sale ROTO con el motivo; en el Super Etendard, elegible
  assert.match(motivoRota(cartaDe('exocet'), sky), /Exocet/);
  assert.equal(motivoRota(cartaDe('exocet'), supere), null);
  // sin sonda, la Chancha rota; el CAÑON solo para los que no lo traian, y su metralla recien despues
  assert.ok(motivoRota(cartaDe('chancha1'), fenix));
  // 7/12: la que tu avion no puede usar NO se ofrece (ni a la vista como "rota")
  for (let k = 0; k < 200; k++) { const o = ofertaSuelta([], ctx(fenix)); assert.equal(o.rota, null);
    for (const c of o.cartas) assert.equal(motivoRota(c, fenix), null, c.id + ': no se puede usar y se ofrecio'); }
  const vistas = new Set(); for (let k = 0; k < 300; k++) ofertaSuelta([], ctx(fenix)).cartas.forEach(c => vistas.add(c.id));
  assert.ok(vistas.has('canon') && !vistas.has('metralla2'), 'el Fenix: primero el CAÑON');
  const vistasSky = new Set(); for (let k = 0; k < 300; k++) ofertaSuelta([], ctx(sky)).cartas.forEach(c => vistasSky.add(c.id));
  assert.ok(!vistasSky.has('canon') && vistasSky.has('metralla2'), 'el A-4B ya trae cañon');
  // las de uso: solo si hacen algo, y no quedan en la libreta
  assert.ok(!vistasSky.has('reparacion') && !vistasSky.has('amigo'), 'con todo sano no se ofrecen');
  const conDano = new Set(); for (let k = 0; k < 300; k++) ofertaSuelta(['reparacion'], ctx(sky, { reparar: true })).cartas.forEach(c => conDano.add(c.id));
  assert.ok(conDano.has('reparacion'), 'la de uso se puede volver a ofrecer');
  // con la libreta casi llena, ofrece las que quedan
  const casiTodo = CARTAS.filter(c => !c.uso && !['tanques', 'momentum3'].includes(c.id)).map(c => c.id);
  // (las de uso que siempre sirven —MUNICION, BARRIDO DE MIRAGE, ESCUADRON FENIX, 18/10; REGALO DEL PERU, 17/12— tambien quedan)
  { const quedan = ['chancha1', 'momentum3', 'municion', 'tanques', 'mirage', 'fenix', 'peru'], o = ids(ofertaSuelta(casiTodo, ctx(sky)));
    assert.equal(o.length, 3); for (const id of o) assert.ok(quedan.includes(id), id + ': solo las que quedan'); }
  assert.equal(momentumDe(['momentum1', 'momentum2']), 2); assert.equal(soporteDe(['soporte1']), 1);
});

test('banco suelto: la bomba es la ultima elegida, y las espoletas, la potencia y la chapa cuentan niveles', async () => {
  const { bombaSuelta, espoletasDe, potenciaDe, escudoDe, motivoRota, cartaDe } = await import('../src/data/banco_suelto.js');
  const { BOMBAS, chanceDetona } = await import('../src/data/bombas.js');
  assert.equal(bombaSuelta([]), 'mk17', 'de fabrica, la MK-17');
  assert.equal(bombaSuelta(['brp']), 'brp');
  assert.equal(bombaSuelta(['brp', 'jink', 'snakeye']), 'snakeye', 'la ultima que se eligio');
  assert.equal(bombaSuelta(['snakeye', 'brp']), 'brp');
  assert.ok(BOMBAS.snakeye && BOMBAS.snakeye.armaT < BOMBAS.brp.armaT, 'la frenada arma antes');
  assert.ok(chanceDetona('snakeye', 0.3) > chanceDetona('mk17', 0.3));
  assert.equal(espoletasDe(['espoletas1', 'espoletas2']), 2);
  assert.equal(potenciaDe([]), 1); assert.equal(potenciaDe(['potencia2', 'potencia3']), 3);
  assert.equal(escudoDe(['escudo1']), 1);
  assert.ok(motivoRota(cartaDe('radar1'), { key: 'sky' }), 'sin radar, rota');
  assert.equal(motivoRota(cartaDe('radar1'), { key: 'supere' }), null);
});

// LAS FALLAS DEL AVION (data/fallas.js, PLAN_FALLAS): la tirada, el tope de dos, la esquirla y el taller
test('fallas: la tirada respeta las bases, se queda con las dos peores, y el taller repara por grado', async () => {
  const { tirarFallas, SISTEMAS, esquirla, estadoAvion, reparar, recortar, textoFallas, MAX_FALLAS } = await import('../src/data/fallas.js');
  // con el dado fijo: 0 = sale todo, grado LEVE; 0.999 = nada
  assert.deepEqual(tirarFallas({}, () => 0.999), {});
  const todo = tirarFallas({}, () => 0);
  assert.equal(Object.keys(todo).length, MAX_FALLAS, 'nunca mas de dos');
  // la frecuencia del reabastecimiento ronda su base (33%)
  let n = 0, seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 6000; i++) if (tirarFallas({}, rnd).reabast) n++;
  assert.ok(Math.abs(n / 6000 - SISTEMAS.reabast.base) < 0.05, 'reabast ~33%: ' + (n / 6000).toFixed(3));
  // no baja lo que ya traia
  assert.equal(tirarFallas({ canon: 3 }, () => 0.999).canon, 3);
  assert.deepEqual(recortar({ a: 1, b: 3, c: 2 }), { b: 3, c: 2 });
  // la esquirla: sube un grado o daña uno nuevo
  const e = esquirla({ canon: 1 }, (() => { const v = [0, 0.5]; let i = 0; return () => v[i++ % 2]; })());
  assert.ok(e.sistema);
  assert.equal(esquirla({}, () => 0.99).sistema, null, 'con el dado alto no pasa nada');
  assert.equal(estadoAvion({}), 'bien'); assert.equal(estadoAvion({ canon: 1 }), 'fallas');
  assert.equal(estadoAvion({ canon: 3 }), 'muchas'); assert.equal(estadoAvion({ canon: 1, bombas: 1 }), 'muchas');
  assert.deepEqual(reparar({ canon: 1, bombas: 2, reabast: 3 }, 2), { reabast: 3 }, 'el liviano no toca la total');
  assert.deepEqual(reparar({ reabast: 3 }, 3), {});
  assert.match(textoFallas({ reabast: 3, canon: 2 }), /SONDA ROTA.*UN SOLO CAÑÓN/);
});

// LA «CONFIGURACION INDIA» DEL DAGGER (data/cargas.js, 12/10): tres tanques y dos bombas en el ala media
test('india: tres tanques y dos bombas, solo el Dagger, y en la suelta sus bombas son las del buque', async () => {
  const { conBombaCentral, cargaDe, bombasDe, tanquesDe, capasDe, cargaParaAvion, CARGA_BASE, CAPAS_EXTRA } = await import('../src/data/cargas.js');
  const { capacidadKm } = await import('../src/core/nafta.js');
  const { TANQUE_INTERNO_KM, TANQUE_EXTRA_KM } = await import('../src/data/tuning.js');
  assert.equal(tanquesDe('india'), 3); assert.equal(bombasDe('india'), 2);
  assert.equal(capacidadKm('india'), TANQUE_INTERNO_KM + 3 * TANQUE_EXTRA_KM);
  assert.deepEqual(capasDe('india'), ['carga_tanques_ala', 'carga_bombas_ext', 'carga_tanque_centro']);
  assert.ok(CAPAS_EXTRA.dagger.includes('carga_bombas_ext'), 'la capa del ala media se carga para el Dagger');
  assert.equal(conBombaCentral('india'), 'india', 'no se le fuerza la bomba del centro: ya lleva las del buque');
  assert.equal(cargaParaAvion(CARGA_BASE, 'dagger'), 'india', 'el Dagger sale con la suya');
  assert.equal(cargaParaAvion('india', 'sky'), CARGA_BASE, 'otro avion no la puede colgar');
  assert.equal(cargaParaAvion('tres_bombas', 'dagger'), 'tres_bombas', 'si se eligio otra, se respeta');
  assert.equal(cargaParaAvion(CARGA_BASE, 'sky'), CARGA_BASE);
  assert.equal(cargaDe('india').avion, 'dagger');
});

// ---------- LA NAFTA COMO ALCANCE (src/core/nafta.js, PLAN_NAFTA_ALCANCE N0) ----------
test('nafta: la capacidad sale de los tanques de la carga', async () => {
  const { capacidadKm, tanqueInicial, kmQuedan } = await import('../src/core/nafta.js');
  const { TANQUE_INTERNO_KM, TANQUE_EXTRA_KM } = await import('../src/data/tuning.js');
  assert.equal(capacidadKm('tres_bombas'), TANQUE_INTERNO_KM);
  assert.equal(capacidadKm('bomba'), TANQUE_INTERNO_KM);
  assert.equal(capacidadKm('tanques_bomba'), TANQUE_INTERNO_KM + 2 * TANQUE_EXTRA_KM);
  for (const id of ['tres_bombas', 'bomba', 'tanques_bomba', 'tres_tanques'])
    assert.equal(kmQuedan(tanqueInicial(id)), capacidadKm(id), id + ': el tanque lleno es la capacidad');
});

test('nafta: se quema primero lo de afuera, parejo, y despues el interno', async () => {
  const { tanqueInicial, gastar, kmQuedan } = await import('../src/core/nafta.js');
  const t0 = tanqueInicial('tanques_bomba');
  const t1 = gastar(t0, 300);
  near(t1.tanques[0], t1.tanques[1]);                 // los dos de ala chupan juntos
  near(t1.interno, t0.interno);                       // el interno ni se toco
  near(kmQuedan(t1), kmQuedan(t0) - 300);
  assert.equal(t0.tanques[0], 450, 'gastar no muta el tanque que recibe');
  const t2 = gastar(t1, 700);                         // vacia los externos y entra al interno
  assert.deepEqual(t2.tanques, [0, 0]);
  near(t2.interno, t0.interno - 100);
  const seco = gastar(t2, 1e6);                       // nunca por debajo de cero
  assert.equal(kmQuedan(seco), 0);
  // un externo que se seco antes (soltado y vuelto a sumar, o lo que sea) pasa su parte al otro
  const t3 = gastar({ tanques: [50, 400], interno: 1700 }, 200);
  near(t3.tanques[0], 0); near(t3.tanques[1], 250); near(t3.interno, 1700);
});

test('nafta: lleno y vacio se leen por lo que le queda al tanque', async () => {
  const { tanqueLleno } = await import('../src/core/nafta.js');
  const { TANQUE_EXTRA_KM, TANQUE_LLENO_FRAC } = await import('../src/data/tuning.js');
  assert.ok(tanqueLleno(TANQUE_EXTRA_KM));
  assert.ok(tanqueLleno(TANQUE_EXTRA_KM * TANQUE_LLENO_FRAC));
  assert.ok(!tanqueLleno(TANQUE_EXTRA_KM * TANQUE_LLENO_FRAC - 1));
  assert.ok(!tanqueLleno(0));
});

test('nafta: tres zonas de gasto — MAYOR abajo, MEDIO, MENOR arriba de todo', async () => {
  const { zonaGasto, fAltura } = await import('../src/core/nafta.js');
  const { RADAR_ALT, CH_ALT, FLY_TOP, BANDA_ALT } = await import('../src/data/tuning.js');
  assert.equal(zonaGasto(0).id, 'mayor');
  assert.equal(zonaGasto(BANDA_ALT).id, 'mayor');
  assert.equal(zonaGasto(RADAR_ALT - 0.01).id, 'mayor', 'debajo del radar es la zona cara');
  assert.equal(zonaGasto(RADAR_ALT).id, 'medio');
  assert.equal(zonaGasto(CH_ALT).id, 'menor', 'la cita con la Chancha cae en la zona barata');
  assert.equal(zonaGasto(FLY_TOP).id, 'menor');
  assert.ok(fAltura(0) > fAltura(RADAR_ALT) && fAltura(RADAR_ALT) > fAltura(FLY_TOP));
  assert.equal(fAltura(FLY_TOP), 1, 'el crucero alto es la referencia: un km cuesta un km');
  assert.equal(zonaGasto(-5).id, 'mayor', 'por debajo del agua (roce) sigue siendo la cara');
});

test('nafta: el arrastre baja al soltar, y el avion limpio vuela liviano', async () => {
  const { fCarga, colgadoDe } = await import('../src/core/nafta.js');
  const tres = fCarga(colgadoDe('tres_bombas')), base = fCarga(colgadoDe('tanques_bomba'));
  const una = fCarga(colgadoDe('bomba')), limpio = fCarga(colgadoDe('nada'));
  assert.ok(tres > una && una > limpio);
  assert.ok(limpio < 1, 'sin nada colgando la vuelta sale mas barata que el crucero cargado');
  near(fCarga({ bombas: 1, tanques: 0 }), una, 1e-12);   // la base, soltados los dos tanques
  assert.ok(fCarga({ bombas: 1, tanques: 0 }) < base, 'soltar los tanques baja el arrastre');
});

test('nafta: el turbo cuesta en proporcion a lo que acelera', async () => {
  const { fVelocidad, gastoKm, extraTurboPorSeg } = await import('../src/core/nafta.js');
  near(fVelocidad(1), 1);
  near(fVelocidad(1.5), 2.25);                       // el turbo de siempre: x2.25 por km
  assert.ok(fVelocidad(1.8) > fVelocidad(1.5), 'con el after apilado cuesta mas, porque da mas');
  near(fVelocidad(0.7), 1);                          // frenar no abarata
  const c = { bombas: 1, tanques: 2 };
  near(gastoKm(10, 60, c, 1.5), gastoKm(10, 60, c) * 2.25);
  // por SEGUNDO es r³: r² por km, y r veces mas km por segundo
  near(extraTurboPorSeg(3.2, 1), 0);
  near(extraTurboPorSeg(3.2, 1.5), 3.2 * (3.375 - 1));
  near(extraTurboPorSeg(6.4, 1.5), 2 * extraTurboPorSeg(3.2, 1.5), 1e-9);  // sigue a la fase
});

test('nafta: el bingo es el piso optimista — alto, sin turbo, con lo que cuelga', async () => {
  const { bingoKm, gastoKm } = await import('../src/core/nafta.js');
  const { FLY_TOP } = await import('../src/data/tuning.js');
  const c = { bombas: 0, tanques: 2 };
  near(bingoKm(500, c), gastoKm(500, FLY_TOP, c));
  assert.ok(bingoKm(500, c) < gastoKm(500, 0, c), 'volver al ras cuesta mas que el bingo');
});

test('nafta: el trueque de la carga sale solo de los numeros (PLAN §4)', async () => {
  const { perfilMision } = await import('./nafta_perfil.js');
  // dos tanques + bomba: autonomia — vuelve sola, aun con turbo en la corrida final
  assert.ok(perfilMision('tanques_bomba').vuelve > 0);
  assert.ok(perfilMision('tanques_bomba', { turbo: true }).vuelve > 0);
  // tres bombas: llega, y vuelve JUSTA volando de manual (desde el 8/10 el ras quema x1,5 y no x3:
  // "es IMPOSIBLE la cantidad de gasolina"); con mucho menos margen que la base
  assert.ok(perfilMision('tres_bombas').llega > 0);
  assert.ok(perfilMision('tres_bombas').vuelve < perfilMision('tanques_bomba').vuelve / 3);
  // el turbo se paga
  assert.ok(perfilMision('tanques_bomba', { turbo: true }).llega < perfilMision('tanques_bomba').llega);
  // soltar los tanques con nafta adentro la tira: se llega con menos
  assert.ok(perfilMision('tanques_bomba', { turbo: true, sueltaTanques: true }).llega
    < perfilMision('tanques_bomba', { turbo: true }).llega);
});

// ---------- LA RUTA EN KM REALES (src/core/ruta.js, PLAN_NAFTA_ALCANCE N1) ----------
const RUTA_T = { blancoKm: 700, radarKm: 180, niveladoKm: 120, potenciaKm: 50, chanchaIda: [450, 370], chanchaVuelta: [350, 400] };
const FASES_T = [
  { tipo: 'transito', hasta: 0.2 }, { tipo: 'descenso', hasta: 0.3 }, { tipo: 'rasante', hasta: 0.9 },
  { tipo: 'blanco', hasta: 1 }, { tipo: 'vuelta', hasta: 2 },
];

test('ruta: las anclas caen en los bordes de fase, y entre ellas es lineal', async () => {
  const { anclas, posKm } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, FASES_T);
  // la vuelta es ESPEJO de la ida (2/10): cada ancla tiene su gemela del otro lado del blanco
  const r = a.map(x => ({ p: +x.p.toFixed(6), km: x.km }));
  assert.deepEqual(r, [{ p: 0, km: 0 }, { p: 0.2, km: 520 }, { p: 0.3, km: 580 }, { p: 0.9, km: 650 }, { p: 1, km: 700 },
    { p: 1.1, km: 750 }, { p: 1.7, km: 820 }, { p: 1.8, km: 880 }, { p: 2, km: 1400 }]);
  near(posKm(0, a), 0);
  near(posKm(0.1, a), 260);                // la mitad del crucero comprimido
  near(posKm(0.2, a), 520);                // el horizonte de radar: 180 km al blanco
  near(posKm(1, a), 700);
  near(posKm(1.8, a), 880);                // el gemelo del radar: 180 km del blanco, de vuelta
  near(posKm(1.9, a), 1140);               // la mitad del crucero de vuelta, comprimido como el de ida
  near(posKm(9, a), 1400);                 // pasado casa, el odometro no sigue
});

test('ruta: la vuelta es espejo de la ida — despues del blanco se quema lo mismo que antes', async () => {
  const { anclas, kmPorMetro } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, FASES_T), obj = 10000;
  // el metro justo despues del buque vale lo mismo que el justo antes (la corrida final, espejada)
  near(kmPorMetro(1.05, a, obj), kmPorMetro(0.95, a, obj), 1e-9);
  // y el crucero de vuelta se comprime igual que el de ida
  near(kmPorMetro(1.9, a, obj), kmPorMetro(0.1, a, obj), 1e-9);
});

test('ruta: el crucero se comprime y el rasante no', async () => {
  const { anclas, kmPorMetro } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, FASES_T), obj = 10000;
  const crucero = kmPorMetro(0.1, a, obj), rasante = kmPorMetro(0.5, a, obj);
  assert.ok(crucero > 10 * rasante, `un metro de crucero (${crucero}) tiene que valer mucho mas que uno de rasante (${rasante})`);
  near(crucero * 0.2 * obj, 520, 1e-6);    // el tramo entero suma lo que dice la ruta
  assert.equal(kmPorMetro(3, a, obj), 0, 'pasado casa no se recorre nada');
});

test('ruta: sin descenso no hay ancla de radar, y el tramo se estira entre sus vecinos', async () => {
  const { anclas } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, [{ tipo: 'rasante', hasta: 1 }]);
  assert.deepEqual(a.map(x => x.km), [0, 700]);
});

test('ruta: el validador ataja lo que haria km inventados', async () => {
  const { validarRuta } = await import('../src/core/ruta.js');
  assert.deepEqual(validarRuta(undefined, FASES_T), [], 'una mision sin ruta es valida');
  assert.deepEqual(validarRuta(RUTA_T, FASES_T), []);
  assert.ok(validarRuta({ ...RUTA_T, blancoKn: 3 }, FASES_T).length, 'clave desconocida');
  assert.ok(validarRuta({ radarKm: 180 }, FASES_T).length, 'sin blancoKm no hay ruta');
  assert.ok(validarRuta({ ...RUTA_T, niveladoKm: 200 }, FASES_T).length, 'nivelado antes que el radar');
  assert.ok(validarRuta({ ...RUTA_T, chanchaIda: [450, 150] }, FASES_T).length, 'la Chancha adentro del radar');
  assert.ok(validarRuta({ ...RUTA_T, chanchaIda: [800, 400] }, FASES_T).length, 'la Chancha detras de la base');
  assert.ok(validarRuta({ ...RUTA_T, chanchaIda: 400 }, FASES_T).length, 'la zona es [km, km]');
  assert.ok(validarRuta(RUTA_T, undefined).length, 'sin fases no hay a que anclarse');
  assert.ok(validarRuta(RUTA_T, [{ tipo: 'rasante', hasta: 1 }]).length, 'chanchaVuelta sin vuelta');
  // un descenso DESPUES del rasante: la fraccion avanza y los km retroceden
  assert.ok(validarRuta({ blancoKm: 700, radarKm: 180, niveladoKm: 120 },
    [{ tipo: 'transito', hasta: 0.2 }, { tipo: 'rasante', hasta: 0.5 }, { tipo: 'descenso', hasta: 0.7 }, { tipo: 'blanco', hasta: 1 }]).length);
});

test('ruta: toda mision que la declara la tiene sana (campaña y banco de pruebas)', async () => {
  const { validarRuta } = await import('../src/core/ruta.js');
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  for (const m of [...MISSIONS, ...MP]) {
    const e = validarRuta(m.ruta, m.fases);
    assert.deepEqual(e, [], `${m.id}: ${e.join(' · ')}`);
  }
  assert.ok(MP.find(m => m.id === 't15').ruta, 't15 es el banco de la ruta');
});

// ---------- EL RADAR CON ALCANCE (src/core/ruta.js, PLAN_NAFTA_ALCANCE N2) ----------
test('radar: la linea de alcance cae donde la ruta dice, en la ida y en la vuelta', async () => {
  const { anclas, lineasRadar, fraccionDeKm, posKm } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, FASES_T);
  const l = lineasRadar(RUTA_T, a);
  near(l.entra, 0.2);                        // el descenso: 180 km al blanco
  near(posKm(l.sale, a), 700 + 180);         // la vuelta: 180 km pasado el blanco
  for (const km of [100, 520, 650, 1000]) near(posKm(fraccionDeKm(km, a), a), km, 1e-9);
  assert.equal(fraccionDeKm(5000, a), null, 'mas alla de casa no hay fraccion');
  // sin vuelta, el radar sigue hasta el final
  const sinV = [{ tipo: 'descenso', hasta: 0.5 }, { tipo: 'blanco', hasta: 1 }];
  assert.equal(lineasRadar({ blancoKm: 700, radarKm: 180 }, anclas({ blancoKm: 700, radarKm: 180 }, sinV)).sale, null);
  // sin radarKm, el radar existe desde la base como siempre
  assert.deepEqual(lineasRadar({ blancoKm: 700 }, anclas({ blancoKm: 700 }, FASES_T)), { entra: 0, sale: null });
});

test('radar: fuera de alcance no hay techo; entrando baja con rampa; saliendo sube de una', async () => {
  const { techoAlcance } = await import('../src/core/ruta.js');
  const L = { entra: 0.2, sale: 1.25 }, OBJ = 10000, ARRIBA = 68, RAMPA = 900;
  const t = d => techoAlcance(20, d, OBJ, L, ARRIBA, RAMPA);
  assert.equal(t(0), ARRIBA, 'el despegue esta fuera de radar');
  assert.equal(t(1999), ARRIBA);
  assert.equal(t(2000), ARRIBA, 'en la linea misma todavia no muerde');
  near(t(2450), 44);                          // a mitad de la rampa
  assert.equal(t(2900), 20);
  assert.equal(t(9000), 20, 'adentro rige el techo de la fase');
  assert.equal(t(12499), 20);
  assert.equal(t(12500), ARRIBA, 'saliendo en la vuelta, el cielo vuelve de una');
  // el techo de un filo adentro del alcance se respeta
  assert.equal(techoAlcance(9, 5000, OBJ, L, ARRIBA, RAMPA), 9);
});

// EL VIENTO EN CONTRA, POR TRAMO (pedido del autor 23/9): ya no sopla en todo el cielo
test('viento: tramos y fases lo declaran con un booleano, y sin la clave no sopla', async () => {
  const { tramoAt } = await import('../src/core/tramos.js');
  assert.deepEqual(validarTramos([{ hasta: 1, viento: true }]), []);
  assert.ok(validarTramos([{ hasta: 1, viento: 'si' }]).length, 'viento es booleano');
  assert.deepEqual(validarFases([{ tipo: 'transito', hasta: 1, viento: true }]), []);
  assert.ok(validarFases([{ tipo: 'transito', hasta: 1, viento: 1 }]).length, 'viento es booleano');
  assert.equal(tramoAt(10, 100, [{ hasta: 1 }]).val('viento', false), false, 'sin la clave no sopla');
  assert.equal(tramoAt(10, 100, [{ hasta: 1, viento: true }]).val('viento', false), true);
  const { TIPOS } = await import('../src/data/fases.js');
  for (const t of Object.keys(TIPOS)) assert.equal(TIPOS[t].viento, undefined, `el tipo ${t} no puede traer viento de fabrica`);
});

// ---------- EL TANQUE DE LA CORRIDA (systems/nafta.js, PLAN_NAFTA_ALCANCE N3) ----------
test('nafta: cargar llena primero el interno, despues los externos colgados, y no se estira', async () => {
  const { cargar, kmQuedan } = await import('../src/core/nafta.js');
  const t = cargar({ tanques: [100, 100], interno: 1500 }, 300);
  assert.equal(t.interno, 1700);
  near(t.tanques[0], 150); near(t.tanques[1], 150);
  const lleno = cargar({ tanques: [440, 440], interno: 1700 }, 9999);
  assert.equal(kmQuedan(lleno), 2600, 'lo que no entra se pierde');
  assert.equal(cargar({ tanques: [], interno: 1000 }, 900).interno, 1700, 'sin externos, tope en el interno');
});

test('nafta: el % que otro sistema toca se traslada al tanque, y seco avisa', async () => {
  const nafta = await import('../src/systems/nafta.js');
  const { run } = await import('../src/core/run.js');
  nafta.preparar('tanques_bomba');
  assert.equal(run.naftaCap, 2600); assert.equal(run.fuel, 100);
  // la Chancha (o quien sea) no puede cargar arriba de lleno; una pirueta descuenta 10%
  run.fuel -= 10;
  nafta.step(0, 60, { bombas: 1, tanques: 2 }, 1);
  near(nafta.kmRestan(), 2340, 1e-6);
  near(run.fuel, 90, 1e-9);
  // 100 km en la zona menor con dos tanques y una bomba cuestan 100 × 1 × 1.15
  nafta.step(100, 60, { bombas: 1, tanques: 2 }, 1);
  near(nafta.kmRestan(), 2340 - 115, 1e-6);
  // la carga externa entra al tanque
  run.fuel += 5;
  nafta.step(0, 60, { bombas: 1, tanques: 2 }, 1);
  near(nafta.kmRestan(), 2225 + 130, 1e-6);
  assert.equal(nafta.step(1e6, 0, { bombas: 1, tanques: 2 }, 1), 'seco');
  assert.equal(run.fuel, 0);
  nafta.preparar(null);
  assert.equal(nafta.activo(), false, 'sin ruta el tanque se apaga');
});

// ---------- LA CHANCHA EN DOS MITADES (PLAN_NAFTA_ALCANCE N4) ----------
test('chancha: las zonas de la ruta caen donde dicen los km, en la ida y en la vuelta', async () => {
  const { anclas, zonasChancha, posKm } = await import('../src/core/ruta.js');
  const a = anclas(RUTA_T, FASES_T), z = zonasChancha(RUTA_T, a);
  near(posKm(z.ida[0], a), 700 - 450); near(posKm(z.ida[1], a), 700 - 370);
  near(posKm(z.vuelta[0], a), 700 + 350); near(posKm(z.vuelta[1], a), 700 + 400);
  assert.equal(zonasChancha({ blancoKm: 700 }, a).ida, null, 'sin zona declarada no hay zona');
});

test('chancha: con ruta se la llama por tramo, hasta lo que diga la mision, y siempre con barra', async () => {
  const ch = await import('../src/systems/chancha.js');
  const g = m => ({ fuelOn: true, enPasillo: true, viva: true, t: 0, minT: 0, mitad: m.mitad, max: m.max });
  ch.resetChancha();
  assert.equal(ch.pedir(g({ mitad: 'ida', max: 1 })), 'empty', 'sin barra no viene: nunca sola');
  ch.cargar();
  assert.equal(ch.pedir(g({ mitad: 'ida', max: 1 })), 'ok');
  ch.tick(10, { inPlay: false });               // se fue
  ch.cargar();
  assert.equal(ch.pedir(g({ mitad: 'ida', max: 1 })), 'used', 'la ida permite una');
  assert.equal(ch.pedir(g({ mitad: 'vuelta', max: 2 })), 'ok', 'la vuelta tiene las suyas');
  ch.tick(10, { inPlay: false }); ch.cargar();
  assert.equal(ch.pedir(g({ mitad: 'vuelta', max: 2 })), 'ok', 'y en la vuelta, dos');
  ch.tick(10, { inPlay: false }); ch.cargar();
  assert.equal(ch.pedir(g({ mitad: 'vuelta', max: 2 })), 'used');
  assert.equal(ch.pedir(g({ mitad: 'vuelta', max: 0 })), 'used', 'una mision puede no permitir ninguna');
  ch.resetChancha();
  // LA DE LA IDA ESTABA PLANIFICADA: viene sin barra, y la barra que tengas queda para la vuelta
  assert.equal(ch.pedir({ ...g({ mitad: 'ida', max: 1 }), sinBarra: true }), 'ok', 'la de la ida no pide barra');
  ch.tick(10, { inPlay: false }); ch.cargar();
  assert.equal(ch.pedir({ ...g({ mitad: 'ida', max: 1 }), sinBarra: true }), 'used');
  assert.equal(ch.meterVal(), 1, 'y no se lleva la barra ganada');
  ch.resetChancha();
  // sin mitad, el poder clasico de siempre: una vez por corrida
  ch.cargar();
  assert.equal(ch.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 999 }), 'ok');
  ch.tick(10, { inPlay: false }); ch.cargar();
  assert.equal(ch.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 999 }), 'used');
  ch.resetChancha();
});

test('chancha: hay que SOSTENERSE en la caja antes de cargar, y su reserva baja mientras da', async () => {
  const ch = await import('../src/systems/chancha.js');
  const { CH_ENGANCHE, CH_ETA, CH_BAJADA_T } = await import('../src/data/tuning.js');
  ch.resetChancha(); ch.cargar();
  ch.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 0, minT: 0, mitad: 'ida', max: 1 });
  const e = s => ({ inPlay: true, score: 0, planeX: s.bx, planeY: s.by, fuel: 10 });
  const lejos = { inPlay: true, score: 0, planeX: 99, planeY: 0, fuel: 10 };
  ch.tick(CH_ETA + 0.01, lejos);   // llega…
  ch.tick(CH_BAJADA_T + 0.01, lejos);   // …y baja de arriba hasta su altura (la canasta se mueve mientras)
  let s = ch.snapshot(); assert.equal(s.fase, 'cita');
  let o = ch.tick(0.1, e(s)); s = ch.snapshot();
  assert.equal(s.conn, true); assert.equal(s.cargando, false, 'recien entra: naranja');
  assert.equal(o.carga, 0, 'enganchando no pasa nafta');
  o = ch.tick(CH_ENGANCHE, e(s)); s = ch.snapshot();
  assert.equal(s.cargando, true, 'sostenido: verde');
  o = ch.tick(0.5, e(s)); s = ch.snapshot();
  assert.ok(o.carga > 0, 'y ahora si pasa nafta');
  assert.ok(s.reserva < 1, 'y su reserva baja');
  // EL ENGANCHE TRABA (12/10): sostenido, el avion queda colgado de la canasta. Trabado, la posicion
  // ya no lo suelta (el orquestador lo clava ahi) — lo suelta el TOQUE de direccion (`suelta`).
  assert.equal(s.trabado, true, 'la barrita llena traba');
  const { CH_RATE_TRABADO } = await import('../src/data/tuning.js');
  assert.ok(Math.abs(o.carga - CH_RATE_TRABADO * 0.5) < 1e-6, 'trabado pasa nafta al ritmo lento');
  ch.tick(0.1, { inPlay: true, score: 0, planeX: s.bx + 99, planeY: s.by, fuel: 10 }); s = ch.snapshot();
  assert.equal(s.trabado, true, 'trabado, irse de la caja no lo suelta');
  o = ch.tick(0.1, { inPlay: true, score: 0, planeX: s.bx + 99, planeY: s.by, fuel: 10, suelta: true }); s = ch.snapshot();
  assert.equal(o.sig, 'suelta'); assert.equal(s.trabado, false, 'el toque de direccion suelta');
  assert.equal(s.cargando, false, 'y suelto, fuera de la caja, no carga');
  ch.resetChancha();
});

// ---------- SOLTAR LOS TANQUES (PLAN_NAFTA_ALCANCE N5) ----------
test('tanques: cada externo sabe su pilon, y se sueltan el par de ala primero y el centro despues', async () => {
  const { tanqueInicial, soltar, proximoPilon, capacidadDe, kmQuedan } = await import('../src/core/nafta.js');
  const t = tanqueInicial('tres_tanques');
  assert.deepEqual(t.pilones, ['ala', 'ala', 'centro']);
  assert.equal(proximoPilon(t), 'ala');
  const a = soltar(t, 'ala');
  assert.deepEqual(a.soltados, [450, 450], 'se van con lo que tenian adentro');
  assert.deepEqual(a.tanque.pilones, ['centro']);
  assert.equal(capacidadDe(a.tanque), 1700 + 450, 'la capacidad baja con ellos');
  assert.equal(proximoPilon(a.tanque), 'centro');
  const b = soltar(a.tanque, 'centro');
  assert.equal(proximoPilon(b.tanque), null);
  assert.equal(kmQuedan(b.tanque), 1700);
  assert.deepEqual(soltar(b.tanque, 'ala').soltados, [], 'no se suelta lo que no cuelga');
  assert.deepEqual(tanqueInicial('tres_bombas').pilones, [], 'tres bombas no tiene tanques');
  assert.deepEqual(tanqueInicial('bombas_tanque').pilones, ['centro']);
});

test('tanques: soltarlos en la corrida baja la capacidad, conserva lo de adentro y acelera', async () => {
  const nafta = await import('../src/systems/nafta.js');
  const { run } = await import('../src/core/run.js');
  nafta.preparar('tanques_bomba');
  nafta.step(1000, 60, { bombas: 1, tanques: 2 }, 1);           // 1150 km: vacia los externos y 250 del interno
  const quedaban = nafta.kmRestan();
  const r = nafta.soltarTanques();
  assert.equal(r.pilon, 'ala');
  near(r.soltados[0] + r.soltados[1], 0, 1e-6, 'vacios: no se tiro nada');
  near(nafta.kmRestan(), quedaban, 1e-6);
  assert.equal(run.naftaCap, 1700);
  near(run.fuel, quedaban / 1700 * 100, 1e-9);
  assert.equal(nafta.soltarTanques(), null, 'no queda nada que soltar');
  assert.equal(nafta.velCarga({ bombas: 1, tanques: 2 }), 1, 'la carga base es la referencia');
  assert.ok(nafta.velCarga({ bombas: 1, tanques: 0 }) > 1, 'sin tanques va mas rapido');
  assert.ok(nafta.velCarga({ bombas: 0, tanques: 0 }) > nafta.velCarga({ bombas: 1, tanques: 0 }), 'limpio, mas');
  nafta.preparar(null);
  assert.equal(nafta.velCarga({ bombas: 0, tanques: 0 }), 1, 'sin carga la velocidad no cambia');
});

test('peso sin ruta: el tanque existe, el % pasa a los externos primero y soltar no regala nafta (30/9)', async () => {
  const nafta = await import('../src/systems/nafta.js');
  const { run } = await import('../src/core/run.js');
  nafta.preparar('tanques_bomba', false);
  assert.equal(nafta.activo(), false, 'sin ruta no hay cuenta en km (ni su HUD)');
  assert.equal(nafta.hayTanque(), true, 'pero los pilones estan');
  run.fuel -= 20; nafta.sincronizar();                   // el gasto por segundo de siempre
  near(run.fuel, 80, 1e-9, 'el % no cambia por pasar al tanque');
  assert.ok(run.tanque.interno === 1700 && run.tanque.tanques[0] < 450, 'se quemo de los externos');
  const antes = nafta.velCarga(nafta.colgadoAhora(1)); run.fuel -= 20; nafta.sincronizar();
  assert.ok(nafta.velCarga(nafta.colgadoAhora(1)) > antes, 'quemarlos aliviana');
  const km = nafta.kmRestan(); nafta.soltarTanques();
  assert.ok(nafta.escalaGasto() > 1, 'con menos capacidad, cada % vale menos km: se gasta mas % por segundo');
  assert.ok(nafta.kmRestan() <= km && nafta.kmRestan() === run.tanque.interno, 'lo de los externos se fue con ellos');
  nafta.preparar(null);
});

// ---------- LAS CHAPITAS — el chaff (8/10, CHAPITAS en data/tuning.js) ----------
test('chapitas: el aluminio engaña al radar (Sea Dart, Sea Wolf) y la bengala al Sidewinder; no al Sea Cat', async () => {
  const { engaña } = await import('../src/core/chapitas.js');
  assert.equal(engaña({ tipo: 'dart' }), true, 'Sea Dart: radar semiactivo');
  assert.equal(engaña({ tipo: 'wolf', def: 'wolf' }), true, 'Sea Wolf: lo sigue un radar');
  assert.equal(engaña({ tipo: 'wolf', def: 'cat' }), false, 'Sea Cat: un operador a ojo');
  assert.equal(engaña({ tipo: 'aim9', fase: 'guia' }), true, 'Sidewinder: infrarrojo — se lo lleva la BENGALA del tubo');
  assert.equal(engaña({ tipo: 'aim9', fase: 'perdido' }), false, 'el que ya te perdio no cuenta');
  assert.equal(engaña({ tipo: 'aden' }), false);
  assert.equal(engaña({ tracer: true }), false);
  assert.equal(engaña({}), false, 'Rapier y portatiles: opticos');
});

test('chapitas: la nube toma a los que vienen cerca por delante, y se queda atras de a poco', async () => {
  const { tomaNube, nubeNueva, pasoNube } = await import('../src/core/chapitas.js');
  const { CHAPITAS } = await import('../src/data/tuning.js');
  const PZ = 14;
  assert.equal(tomaNube({ tipo: 'dart', z: PZ + 80 }, PZ), true);
  assert.equal(tomaNube({ tipo: 'dart', z: PZ + CHAPITAS.ALCANCE_Z + 1 }, PZ), false, 'muy lejos: ya te tienen de nuevo');
  assert.equal(tomaNube({ tipo: 'dart', z: PZ - 2 }, PZ), false, 'el que ya paso no vuelve');
  assert.equal(tomaNube({ tipo: 'aim9', fase: 'guia', z: PZ - 30 }, PZ), true, 'el Sidewinder de LA COLA, de atras: la bengala queda ahi');
  assert.equal(tomaNube({ tipo: 'dart', z: PZ + 80, done: true }, PZ), false);
  assert.equal(tomaNube({ tipo: 'dart', z: PZ + 80, cebo: {} }, PZ), false, 'el que ya sigue otro cebo, sigue ese');
  // la nube sale con el avion: a crucero (80 u/s) se queda a la vista (z > 2) mas de medio segundo
  let n = nubeNueva(0, 10, PZ), t = 0;
  while (n.z > 2 && t < 5) { n = pasoNube(n, 1 / 60, 80); t += 1 / 60; }
  assert.ok(t > 0.6 && t < 2, `se ve quedar atras ~1 s (fue ${t.toFixed(2)} s)`);
  assert.ok(n.y < 10 && n.vida < CHAPITAS.VIDA, 'cae y se apaga');
});

test('chapitas: el sigilo pide estar visto al soltar Y bajar del radar dentro de la ventana', async () => {
  const { borraAlarmas } = await import('../src/core/chapitas.js');
  const { CHAPITAS } = await import('../src/data/tuning.js');
  assert.equal(borraAlarmas({ vistoAlSoltar: true, bajoTecho: true, desde: 1 }), true);
  assert.equal(borraAlarmas({ vistoAlSoltar: false, bajoTecho: true, desde: 1 }), false, 'nadie te veia: no hay nada que borrar');
  assert.equal(borraAlarmas({ vistoAlSoltar: true, bajoTecho: false, desde: 1 }), false, 'soltar arriba y quedarse no esconde');
  assert.equal(borraAlarmas({ vistoAlSoltar: true, bajoTecho: true, desde: CHAPITAS.VENTANA + 0.1 }), false, 'tarde: ya te reencontraron');
});

test('chapitas: los numeros del autor (8/10): 30 tubos de 16 cm por carga, de 1 a 4 cargas', async () => {
  const { CHAPITAS } = await import('../src/data/tuning.js');
  assert.equal(CHAPITAS.TUBOS, 30, '"cada carga tenia 30 cartuchos, 30 barritas"');
  near(CHAPITAS.TUBO_M, 0.08, 1e-9, '16 cm con 1 u ≈ 2 m (la envergadura del avion)');
  assert.ok(CHAPITAS.CARGAS_MIN === 1 && CHAPITAS.CARGAS_MAX === 4, '"mejorable de 1 a 4 max"');
  assert.ok(CHAPITAS.CARGAS >= CHAPITAS.CARGAS_MIN && CHAPITAS.CARGAS <= CHAPITAS.CARGAS_MAX);
  const sys = await import('../src/systems/chapitas.js');
  sys.reset(); sys.soltar(0, 10, 14, false);
  const n = sys.nubesEnElAire()[0];
  assert.equal(n.tubos.length, 30); assert.equal(n.tiras.length, 30 * CHAPITAS.TIRAS_TUBO, 'la nube: tiras por tubo');
  sys.reset();
});

test('chapitas: el sistema gasta cargas, engancha a los de radar y de calor, y avisa el sigilo', async () => {
  const sys = await import('../src/systems/chapitas.js');
  const { run } = await import('../src/core/run.js');
  const { missiles } = await import('../src/core/world.js');
  const { CHAPITAS } = await import('../src/data/tuning.js');
  missiles.length = 0;
  sys.reset();
  assert.equal(run.chapitas, CHAPITAS.CARGAS);
  const dart = { tipo: 'dart', x: 0, y: 10, z: 100 }, aim = { tipo: 'aim9', fase: 'perdido', x: 0, y: 10, z: 100 };
  const cola = { tipo: 'aim9', fase: 'guia', x: 0, y: 10, z: -20 }, cat = { tipo: 'wolf', def: 'cat', x: 0, y: 10, z: 100 };
  missiles.push(dart, aim, cola, cat);
  sys.azar(() => 0);                                     // revientan (EXPLOTA)
  const r = sys.soltar(0, 10, 14, true);
  assert.deepEqual(r, [dart, cola], 'el de radar (aluminio) y el Sidewinder de la cola (bengala); no el perdido ni el Sea Cat');
  assert.ok(dart.cebo && dart.cebo.chapitas && !aim.cebo && !cat.cebo);
  assert.ok(cola.cebo.esBengala && !dart.cebo.esBengala, 'el de calor revienta en la BENGALA; el de radar, en la nube');
  assert.equal(run.chapitas, CHAPITAS.CARGAS - 1);
  assert.equal(run.chapitasOnda, 1, 'la mancha del radar');
  assert.equal(sys.step(0.1, 80, false), null, 'arriba todavia: nada');
  assert.equal(sys.step(0.1, 80, true), 'sigilo', 'bajo del radar dentro de la ventana');
  assert.equal(sys.step(0.1, 80, true), null, 'una sola vez');
  for (let i = 0; i < CHAPITAS.CARGAS; i++) sys.soltar(0, 10, 14, false);
  assert.equal(run.chapitas, 0);
  assert.equal(sys.soltar(0, 10, 14, false), null, 'sin cargas no sale nada');
  // …y la otra mitad SE DESVIA a un costado de la nube y pasa de largo (no revienta)
  missiles.length = 0; sys.reset(); sys.azar(() => 0.9);
  const otro = { tipo: 'dart', x: 0, y: 10, z: 100 };
  missiles.push(otro); sys.soltar(0, 10, 14, false);
  assert.equal(otro.cebo.pasa, 1, 'va al costado de la nube');
  assert.ok(Math.abs(otro.cebo.dx) >= CHAPITAS.LADO[0], 'a un costado, no al centro');
  sys.step(0.05, 80, true);
  near(otro.cebo.x, sys.nubesEnElAire()[0].x + otro.cebo.dx, 1e-9, 'el costado viaja con la nube');
  sys.azar();
  missiles.length = 0; sys.reset();
});

// ---------- EL HANGAR (PLAN_NAFTA_ALCANCE N7) ----------
test('hangar: las cargas elegibles existen, llevan la bomba del buque y tienen sus textos', async () => {
  const { CARGAS_ELEGIBLES, CARGA_ELEGIBLE_DESDE, CARGA_BASE, cargaDe, CARGAS } = await import('../src/data/cargas.js');
  const { STRINGS } = await import('../src/data/strings.js');
  // (28/11, el autor: "una bomba en el centro, o en un ala o en ambas, o las 3") + ala y centro
  assert.deepEqual(CARGAS_ELEGIBLES, ['tanques_bomba', 'tres_bombas', 'bomba', 'bomba_ala_centro'], 'las del autor');
  assert.equal(CARGAS_ELEGIBLES[0], CARGA_BASE, 'la base primero: es donde arranca el cursor');
  assert.equal(CARGA_ELEGIBLE_DESDE, 2, 'desde M3');
  for (const id of CARGAS_ELEGIBLES) {
    assert.ok(CARGAS.some(c => c.id === id), id + ' no existe');
    assert.equal(cargaDe(id).centro, 'bomba', id + ': la del buque nunca falta');
    for (const l of ['es', 'en']) assert.ok(STRINGS[l]['cargaDesc_' + id], `${l}: falta cargaDesc_${id}`);
  }
  for (const k of ['cargaTitle', 'cargaSub', 'cargaKm', 'cargaBomba1', 'cargaBombas', 'cargaVel', 'cargaSinChancha'])
    for (const l of ['es', 'en']) assert.ok(STRINGS[l][k], `${l}: falta ${k}`);
});

test('hangar: la velocidad relativa es 1 en la base, y mas rapida con menos colgado', async () => {
  const { velRelativa, colgadoDe } = await import('../src/core/nafta.js');
  near(velRelativa(colgadoDe('tanques_bomba')), 1);
  // mismo arrastre (tres piezas) pero tres bombas pesan menos que dos tanques llenos y una bomba
  assert.ok(velRelativa(colgadoDe('tres_bombas')) > 1 && velRelativa(colgadoDe('tres_bombas')) < 1.08);
  assert.ok(velRelativa(colgadoDe('bomba')) > velRelativa(colgadoDe('tres_bombas')));
  assert.ok(velRelativa(colgadoDe('bomba')) > 1.1);
});

test('peso: la nafta de los tanques, las bombas y soltar cambian la velocidad (pedido 30/9)', async () => {
  const { velRelativa, masaDe } = await import('../src/core/nafta.js');
  const { TANQUE_EXTRA_KM, PESO_BOMBA_KG } = await import('../src/data/tuning.js');
  const llenos = { bombas: 1, tanques: 2, nafta: 2 * TANQUE_EXTRA_KM };
  const secos = { ...llenos, nafta: 0 };
  near(velRelativa(llenos), 1, 1e-12, 'la base llena es la referencia');
  assert.ok(velRelativa(secos) > 1.04, 'quemar la nafta de los externos aliviana');
  assert.ok(masaDe(llenos) - masaDe(secos) > 1500, 'dos tanques llenos pesan como tres bombas');
  // soltar: el tanque se va entero, lleno o vacio llegas al mismo avion (lo lleno se perdio al mar)
  const sinTanques = { bombas: 1, tanques: 0, nafta: 0 };
  assert.ok(velRelativa(sinTanques) / velRelativa(llenos) > velRelativa(sinTanques) / velRelativa(secos), 'soltar lleno acelera mas');
  assert.ok(velRelativa(sinTanques) > velRelativa(secos), 'soltar los vacios igual acelera: el arrastre y la chapa');
  // la bomba: tirarla acelera, y la BRP (250 kg) pesa la mitad que la MK-17
  assert.ok(velRelativa({ bombas: 0, tanques: 0, nafta: 0 }) > velRelativa(sinTanques), 'sin la bomba, mas');
  assert.ok(velRelativa({ ...sinTanques, bombaKg: 250 }) > velRelativa({ ...sinTanques, bombaKg: PESO_BOMBA_KG }), 'BRP mas liviana');
  // el techo: limpio del todo no pasa de +25% (es juego, no un cohete)
  assert.ok(velRelativa({ bombas: 0, tanques: 0, nafta: 0 }) < 1.25);
});

// ---------- LOS TANQUES COMO ARMA (PLAN_NAFTA_ALCANCE N6) ----------
test('tanques-arma: lleno mata y enciende lo explosivo; vacio voltea lo que vuela y toca lo demas', async () => {
  const { golpeTanque, buqueTanque, estadoTanque } = await import('../src/core/nafta.js');
  const { ENEMY_HP, TANQUE_EXTRA_KM } = await import('../src/data/tuning.js');
  // lleno: letal contra todo, y explota contra lo explosivo
  for (const t of ['jet', 'helo', 'aa', 'depot', 'bldg']) assert.equal(golpeTanque('lleno', t, ENEMY_HP[t]).mata, true, 'lleno contra ' + t);
  assert.equal(golpeTanque('lleno', 'depot', 3).explota, true);
  assert.equal(golpeTanque('lleno', 'jet', 3).explota, false, 'un avion no es un deposito');
  // vacio: un avion o un helicoptero con uno solo…
  assert.equal(golpeTanque('vacio', 'jet', ENEMY_HP.jet).mata, true);
  assert.equal(golpeTanque('vacio', 'helo', ENEMY_HP.helo).mata, true);
  // …a lo demas, daño medio, y nunca enciende nada
  const aa = golpeTanque('vacio', 'aa', ENEMY_HP.aa);
  assert.equal(aa.mata, false); assert.ok(aa.dano > 0 && aa.dano < ENEMY_HP.aa);
  assert.equal(golpeTanque('vacio', 'depot', 3).explota, false);
  // el buque: lleno = una bomba, vacio = media → el PAR vacio vale lo que un lleno
  assert.equal(buqueTanque('lleno'), 1);
  assert.equal(buqueTanque('vacio') * 2, buqueTanque('lleno'));
  assert.equal(estadoTanque(TANQUE_EXTRA_KM), 'lleno');
  assert.equal(estadoTanque(0), 'vacio');
});

// ---------- LA CALIBRACION (PLAN_NAFTA_ALCANCE N8): t15 volada a la velocidad del juego ----------
// La vara: si alguien mueve un numero de la nafta, de la ruta o de la Chancha y el trueque de la
// carga se rompe en la mision de verdad, esto lo dice. Los numeros exactos los imprime `npm run feel`.
test('calibracion: en t15 el trueque de la carga se sostiene a la velocidad del juego', async () => {
  const { vueloRuta } = await import('./nafta_perfil.js');
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  const t15 = MP.find(m => m.id === 't15');
  // dos tanques + bomba: vuelve sola, aun con turbo en la corrida final
  assert.equal(vueloRuta(t15, 'tanques_bomba').seco, null);
  assert.equal(vueloRuta(t15, 'tanques_bomba', { turboFinal: true }).seco, null);
  // tres bombas: sola se seca; sin la de la ida no llega viva a la zona de la vuelta; con la de la
  // ida vuelve, pero justa
  // (8/10: con el ras a x1,5 tres bombas ya no se seca sola volando el perfil; vuelve con menos que
  // la base, que es el trueque que queda)
  assert.ok(vueloRuta(t15, 'tres_bombas').casa < vueloRuta(t15, 'tanques_bomba').casa, 'tres bombas vuelve con menos');
  const ida = vueloRuta(t15, 'tres_bombas', { chIda: true });
  assert.equal(ida.seco, null, 'con la de la ida, tres bombas vuelve');
  assert.ok(ida.casa < vueloRuta(t15, 'tanques_bomba', { chIda: true }).casa, 'pero con menos que la base');
  // una bomba: sola no vuelve; con cualquiera de las dos Chanchas, si
  // (8/10: con el ras a x1,5 una bomba sola tambien vuelve volando el perfil, pero con menos que la base)
  assert.ok(vueloRuta(t15, 'bomba').casa < vueloRuta(t15, 'tanques_bomba').casa, 'una bomba vuelve con menos');
  assert.equal(vueloRuta(t15, 'bomba', { chIda: true }).seco, null);
  assert.equal(vueloRuta(t15, 'bomba', { chVuelta: true }).seco, null);
  // la zona de la Chancha de la ida dura segundos, no un instante
  assert.ok(vueloRuta(t15, 'tanques_bomba').enZona.ida >= 3, 'la zona de la ida se cruza demasiado rapido');
});

// LA VUELTA REAL V0 (docs/sistemas/PLAN_VUELTA_REAL.md): el escape se apoya en dos piezas chicas —
// una fase puesta a mano que tapa a las de la data, y las estrellas con un reloj propio.
test('vuelta real: la fase del escape tapa a la vuelta y no se anuncia', async () => {
  const fases = await import('../src/systems/fases.js');
  const lista = [{ tipo: 'rasante', hasta: 1, radio: 'r1' }, { tipo: 'vuelta', hasta: 2, radio: 'r2', obstacles: 3 }];
  fases.setFases(lista, 1000);
  run.dist = 1200;                                         // ya en la vuelta
  assert.equal(fases.val('radio', null), 'r2');
  fases.stepFases();                                       // adopta la vigente
  fases.tapar({ tipo: 'vuelta', radio: null });
  assert.equal(fases.tapada(), true);
  assert.equal(fases.val('radio', 'x'), null, 'la tapa manda: sin radio');
  assert.equal(fases.val('obstacles', 7), 7, 'lo que la tapa no dice cae al fallback, no a la fase de abajo');
  assert.equal(fases.stepFases(), null, 'la tapa no se anuncia');
  fases.tapar(null);
  assert.equal(fases.val('radio', null), 'r2');
  fases.setFases(null, 0); run.dist = 0;
});

test('tutorial: correr la meta (rutaX) adelanta la ruta sin tocar el odometro', async () => {
  const fases = await import('../src/systems/fases.js');
  fases.setFases([{ tipo: 'rasante', hasta: 0.85 }, { tipo: 'blanco', hasta: 1 }, { tipo: 'vuelta', hasta: 2 }], 1000);
  run.dist = 600; run.rutaX = 0;
  assert.equal(fases.tipo(), 'rasante'); assert.equal(fases.finVuelta(), 2000);
  run.rutaX = 300;                                         // la charla acerco el buque 300 m
  assert.equal(fases.tipo(), 'blanco'); assert.equal(run.dist, 600); assert.equal(fases.finVuelta(), 1700);
  fases.setFases(null, 0); run.dist = 0; run.rutaX = 0;
});

test('la sal: el baldazo cae una vez por entrada a la nube y se la lleva', async () => {
  const { stepSalitre } = await import('../src/systems/salitre.js');
  const { ALTO } = await import('../src/data/tuning.js');
  const y0 = plane.y, t0 = run.t; let n = 0;
  const vuela = (y, s) => { plane.y = y; for (let i = 0; i < s * 60; i++) { run.t += 1 / 60; if (stepSalitre(1 / 60, false, false) === 'balde') n++; } };
  run.t = 0; run.baldeT = -1; run.nubeAntes = false; run.salAviso = true; run.sal = 0.9;
  vuela(60, 1); assert.equal(n, 0); assert.ok(run.sal > 0.89);
  vuela(ALTO.NUBES, 1.5); assert.equal(n, 1); assert.equal(run.sal, 0);
  vuela(60, 1); vuela(ALTO.NUBES, 1); assert.equal(n, 1, 'con el vidrio limpio no cae');
  plane.y = y0; run.t = t0; run.sal = 0; run.baldeT = -1; run.nubeAntes = false;
});

test('vuelta real: las estrellas se llenan de golpe y bajan con el reloj que se pida', async () => {
  const est = await import('../src/systems/estrellas.js');
  const { EST_MAX, EST_PERDER_S } = await import('../src/data/tuning.js');
  est.resetEstrellas();
  est.llenar(EST_MAX);
  assert.equal(run.estrellas, EST_MAX);
  let bajo = null;
  for (let t = 0; t < 9.05 && !bajo; t += 0.05) bajo = est.step(0.05, true, 9);
  assert.ok(bajo, 'con 9 s por estrella, a los 9 s baja una');
  assert.equal(run.estrellas, EST_MAX - 1);
  est.resetEstrellas();
  est.llenar(1);
  bajo = null;
  for (let t = 0; t < 9.05 && !bajo; t += 0.05) bajo = est.step(0.05, true);
  assert.equal(bajo, null, 'sin reloj propio manda el general (' + EST_PERDER_S + ' s)');
  est.resetEstrellas();
});

// LA LINEA RECTA (PLAN_VUELTA_REAL V2): la trazadora de popa viene casi paralela al vuelo y cae al
// agua adelante; con el origen cerca se iba al cielo, que es lo que esta regla cuida.
test('vuelta real: la trazadora de popa pasa por la mira y pica adelante', async () => {
  const { tiroEn } = await import('../src/core/escape.js');
  const { ESC } = await import('../src/data/blanco.js');
  const tr = { ox: 0, oy: 2.5, ax: 1, ay: 5 };
  const enAvion = tiroEn(tr, 14, ESC.DIST, 14, ESC.G);
  assert.deepEqual([enAvion.x, enAvion.y], [1, 5], 'a la profundidad del avion pasa por la mira');
  const lejos = tiroEn(tr, 250, ESC.DIST, 14, ESC.G);
  assert.ok(lejos.y < 1, 'pasado el avion cae al agua antes de Z_MAX (y=' + lejos.y.toFixed(2) + ')');
  assert.ok(Math.abs(lejos.x - 1) < 2, 'y no se abre de costado');
});

// "LA TRAJO A UPA" (PLAN_VUELTA_REAL V5): con el tanque perforado, llenarlo no termina la cita.
test('vuelta real: con fuga la Chancha no se va al llenar — te lleva a upa', async () => {
  const ch = await import('../src/systems/chancha.js');
  const { CH_ALT, CH_HOSE_X, CH_HOSE_Y, CH_ENGANCHE } = await import('../src/data/tuning.js');
  const vuelo = fuga => {
    ch.resetChancha();
    assert.equal(ch.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 999, minT: 0, mitad: 'vuelta', max: 1, eta: 0.1, sinBarra: true }), 'ok');
    const sigs = [];
    const e = { inPlay: true, score: 0, planeX: CH_HOSE_X, planeY: CH_ALT - CH_HOSE_Y, fuel: 90, golpe: false, fuga };
    for (let i = 0; i < 600; i++) {
      const o = ch.tick(0.05, e);
      if (o.sig) sigs.push(o.sig);
      e.fuel = Math.min(100, e.fuel + o.carga);
      if (i > 20 + CH_ENGANCHE * 20 && ch.activa() === false) break;
    }
    return sigs;
  };
  const sinFuga = vuelo(false), conFuga = vuelo(true);
  assert.ok(sinFuga.includes('lleno'), 'sin fuga: llena y se va (' + sinFuga + ')');
  assert.ok(!conFuga.includes('lleno') && conFuga.includes('upa'), 'con fuga: avisa que te lleva y no se va al llenar (' + conFuga + ')');
  ch.resetChancha();
});

// ---------- LA FILA Y EL CAMBIO DE PILOTO (core/squad.js, 26/9/2026) ----------
// LA GARANTIA DE FONDO: con la mecanica APAGADA la fila nunca se reordena, y entonces tiene que dar
// EXACTAMENTE los mismos pilotos que la cuenta de vidas de siempre. Diecisiete lugares del juego
// dejaron de preguntarle a `pilotIdx` y le preguntan a la fila; si esto se rompe, se rompen todos.
test('fila: apagada, da los mismos pilotos que la cuenta de vidas', () => {
  for (let squad = 1; squad <= 8; squad++) {
    for (let lives = 1; lives <= squad; lives++) {
      const r = { squad, lives, orden: filaDeVidas(squad, lives) };
      assert.equal(alMando(r), pilotIdx(squad, lives), `manda, ${lives}/${squad}`);
      if (lives > 1) assert.equal(detras(r), pilotIdx(squad, lives) + 1, `el de atras, ${lives}/${squad}`);
    }
  }
});

test('fila: caer es sacar al primero, y da lo mismo que descontar una vida', () => {
  const r = { squad: 4, lives: 4, orden: filaDeVidas(4, 4) };
  r.orden.shift(); r.lives--;
  assert.equal(alMando(r), pilotIdx(4, 3));
});

test('fila: cambiar manda al que vuela al fondo y sube el siguiente', () => {
  const r = { squad: 4, lives: 4, orden: [0, 1, 2, 3] };
  r.orden.push(r.orden.shift());
  assert.equal(alMando(r), 1);
  assert.deepEqual(r.orden, [1, 2, 3, 0]);
  // …y dando la vuelta completa vuelve el primero
  for (let i = 0; i < 3; i++) r.orden.push(r.orden.shift());
  assert.equal(alMando(r), 0);
});

test('fila: desincronizada (una sonda toco las vidas), cae a la cuenta de siempre', () => {
  const r = { squad: 4, lives: 2, orden: [0, 1, 2, 3] };
  assert.equal(filaOk(r), false);
  assert.equal(alMando(r), pilotIdx(4, 2));
});


// ---------- POR QUE PERDISTE (data/derrotas.js) ----------
test('derrotas: la bomba errada se explica por su veredicto, y toda clave existe en los dos idiomas', async () => {
  const { derrota, DERROTAS } = await import('../src/data/derrotas.js');
  const { STRINGS } = await import('../src/data/strings.js');
  assert.equal(derrota('death_fallo_blanco', 'dormida').que, 'que_bomba_dormida');
  assert.equal(derrota('death_fallo_blanco', 'dormida').hist, 'hist_bomba_dormida');
  assert.equal(derrota('death_suelta', 'corta').que, 'que_bomba_corta');
  assert.equal(derrota('death_fallo_blanco', '').que, 'que_bomba_nada');
  assert.deepEqual(derrota('death_inventada'), { que: null, hist: null });
  const claves = new Set();
  for (const d of Object.values(DERROTAS)) { if (d.que) claves.add(d.que); if (d.hist) claves.add(d.hist); }
  for (const v of ['dormida', 'corta', 'larga', 'costado', 'averiado', 'nada']) claves.add('que_bomba_' + v);
  for (const k of claves) for (const l of ['es', 'en']) assert.ok(STRINGS[l][k], `falta ${k} en ${l}`);
});

// ---------- EL NOMBRE DE LA POSCOMBUSTION (pedido del autor, 30/9/2026) ----------
test('poscombustion: el jugador no lee "turbo" en ningun idioma', async () => {
  // La mecanica se llama POSCOMBUSTION en castellano y AFTERBURNER en ingles. "Turbo" quedo como
  // nombre INTERNO (run.boost, ESTELA_TURBO, SPD_TURBO...) y esta bien que siga: renombrarlo es un
  // diff mecanico enorme sin efecto para el jugador. Lo que no puede volver es a la PANTALLA.
  //
  // POR QUE UNA PRUEBA Y NO UN RECORDATORIO: el nombre viejo esta en cincuenta lugares del codigo,
  // asi que escribir 'turbo' en un texto nuevo es la equivocacion mas facil del repo. Esta prueba
  // es la unica forma de que no vuelva de contrabando.
  const { STRINGS } = await import('../src/data/strings.js');
  const culpables = [];
  for (const lang of ['es', 'en']) {
    for (const [k, v] of Object.entries(STRINGS[lang])) {
      if (typeof v !== 'string') continue;
      // 'turborreactor' es otra cosa (el motor del Skyhawk) y puede aparecer: se excluye sola.
      const limpio = v.replace(/turborreactor/gi, '');
      // en ingles TAMBIEN se vigila "boost": el renombre dejo tres textos a medias la primera vez
      // (el pie de la pagina, el consejo y el cartel de averia) y ninguna prueba los vio.
      const viejo = lang === 'en' ? /\bturbos?\b|\bboost(s|ing|ed)?\b/i : /\bturbos?\b/i;
      if (viejo.test(limpio)) culpables.push(`${lang}.${k}: ${v.slice(0, 70)}`);
    }
  }
  assert.deepEqual(culpables, [], 'quedo "turbo" a la vista del jugador:\n  ' + culpables.join('\n  '));
});

// ---------------------------------------------------------------------------------------------
// LA GEOGRAFIA DEL PASILLO (docs/sistemas/PLAN_GEOGRAFIA.md, G0)
// ---------------------------------------------------------------------------------------------
import { validarGeografia, setGeografia, geo, sueloEn, esTierraEn, alturaSuelo, escalaRelieve,
  orillaS, ladoEn, playaCerca, playaClase, CLAVES as GEO_CLAVES } from '../src/core/geografia.js';
import { GEOGRAFIAS } from '../src/data/geografias.js';
import { cfg as cfgGeo } from '../src/core/state.js';
import { run as runGeo } from '../src/core/run.js';
import { shoreAt as shoreAtGeo, GEO_PLAYA as GEO_PLAYA_U } from '../src/data/tuning.js';
import { tierraH as tierraHGeo, hayRelieve as hayRelieveGeo } from '../src/core/tierra.js';

test('geografia · LA REGLA SUPREMA: sin dato, todo contesta lo mismo que cfg.terrain', () => {
  // Es la unica prueba que de verdad protege al juego de hoy: cada lector que paso de preguntar
  // `cfg.terrain` a preguntar aca tiene que recibir EXACTAMENTE lo que recibia. Se recorre el
  // camino en los tres mapas, en el eje y a los costados (la costa depende de la x).
  const terr0 = cfgGeo.terrain;
  setGeografia(null, 3000);
  try {
    for (const t of ['sea', 'coast', 'land']) {
      cfgGeo.terrain = t;
      for (let i = 0; i < 200; i++) {
        const wz = i * 37.3, x = ((i * 7) % 60) - 30;
        assert.equal(sueloEn(wz), t, `${t} a ${wz} m`);
        assert.equal(esTierraEn(x, wz), t === 'land' || (t === 'coast' && x < shoreAtGeo(wz)), `${t} tierra en ${x},${wz}`);
        assert.equal(alturaSuelo(x, wz), hayRelieveGeo(cfgGeo) ? tierraHGeo(x, wz) : 0, `${t} altura en ${x},${wz}`);
        assert.equal(orillaS(wz), shoreAtGeo(wz));
        assert.equal(ladoEn(wz), 1);
        assert.equal(playaCerca(wz), null);
      }
    }
  } finally { cfgGeo.terrain = terr0; }
});

test('geografia · el validador acepta lo que funciona y rechaza lo que no existe todavia', () => {
  assert.deepEqual(validarGeografia(undefined), [], 'una mision sin geografia es valida');
  for (const [n, g] of Object.entries(GEOGRAFIAS)) assert.deepEqual(validarGeografia(g), [], `la geografia '${n}'`);
  assert.equal(validarGeografia([{ hasta: 1, suelo: 'mar' }, { hasta: 2.5, suelo: 'mar' }]).length, 1, 'hasta > 2');
  assert.equal(validarGeografia([{ hasta: 0.5, suelo: 'mar' }, { hasta: 0.4, suelo: 'mar' }]).length, 1, 'no creciente');
  assert.equal(validarGeografia([{ hasta: 1, suelo: 'lava' }]).length, 1, 'suelo que no existe');
  // UNA CLAVE QUE NO HACE NADA se rechaza: una clave aceptada que no hace nada es la peor forma de
  // fallar. (Hasta G4 esta lista tenia las claves del plan que todavia no existian — `paredes`,
  // `barrera`, la isla —; ahora existen todas y cada una tiene su test.)
  for (const k of ['forma', 'altura', 'canal']) {
    assert.equal(GEO_CLAVES.indexOf(k), -1, `'${k}' no existe`);
    assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', [k]: 1 }]).length > 0, `rechaza '${k}'`);
  }
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', lado: 'der' }]).length > 0, 'lado fuera de una costa');
  assert.ok(validarGeografia([{ hasta: 0.5, suelo: 'costa', lado: 'izq' }, { hasta: 1, suelo: 'costa', lado: 'der' }]).length > 0,
    'dos costas pegadas de distinto lado');
});

test('geografia · las misiones que la declaran estan sanas', async () => {
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  for (const m of [...MISSIONS, ...Object.values(MP || {})]) {
    if (!m || m.geografia === undefined) continue;
    // con la distancia de la mision: la forma en km se revisa contra ella (que no se desborde)
    assert.deepEqual(validarGeografia(m.geografia, m.goal.dist || m.goal.meters, m.goal.kind), [], `${m.id}`);
  }
});

test('geografia · el suelo cambia donde dice la data, tambien en la vuelta', () => {
  const terr0 = cfgGeo.terrain;
  cfgGeo.terrain = 'sea';
  setGeografia(GEOGRAFIAS.demo, 1000);
  try {
    // el centro de cada tramo tiene su suelo (los bordes son costuras y se prueban aparte)
    const esperado = [[0.10, 'sea'], [0.25, 'coast'], [0.33, 'sea'], [0.41, 'land'], [0.50, 'sea'],
      [0.60, 'coast'], [1.00, 'sea'], [1.18, 'land'], [1.60, 'sea']];
    for (const [f, s] of esperado) assert.equal(sueloEn(f * 1000), s, `a ${f}`);
    // LA COSTA DE LA DERECHA es la de la izquierda en espejo: tierra del lado positivo
    assert.equal(ladoEn(600), -1);
    assert.equal(esTierraEn(60, 600), true, 'costa der: tierra a la derecha');
    assert.equal(esTierraEn(-60, 600), false, 'costa der: agua a la izquierda');
    assert.equal(esTierraEn(-60, 250), true, 'costa izq: tierra a la izquierda');
    // PASADO EL ULTIMO TRAMO manda el cfg plano (deliberado, como en las fases)
    assert.equal(sueloEn(2500), 'sea');
    // sin tierra no hay relieve, y el mar no tiene loma
    assert.equal(alturaSuelo(0, 500), 0);
  } finally { setGeografia(null, 0); cfgGeo.terrain = terr0; }
});

test('geografia · nada aparece de golpe: las costuras', () => {
  const terr0 = cfgGeo.terrain;
  cfgGeo.terrain = 'sea';
  setGeografia(GEOGRAFIAS.demo, 1000);
  try {
    // LA PLAYA QUE CRUZA (mar → tierra en 0.36): alrededor del borde hay arena, espuma y agua segun
    // la columna — el filo esta despeinado, no es una recta. (mar → costa, en 0.54, NO lleva playa
    // cruzada: la costa entra por el costado.)
    const pl = playaCerca(360 + 2);
    assert.ok(pl, 'hay playa cerca del borde mar→tierra de 0.36');
    assert.equal(playaCerca(540 + 2), null, 'mar → costa no lleva playa cruzada');
    const clases = new Set();
    for (let x = -40; x <= 40; x += 2) clases.add(playaClase(x, 360 + 2, pl));
    assert.ok(clases.size >= 2, `el filo de la playa varia con la x (${[...clases]})`);
    // LA ORILLA ENTRA desde el costado: al principio de la costa (viniendo del mar) esta lejos, del
    // lado de la tierra — o sea todo agua —, y a mitad del tramo esta en su lugar.
    assert.ok(orillaS(201) < -300, `la orilla arranca afuera (${orillaS(201)})`);
    assert.ok(Math.abs(orillaS(250) - shoreAtGeo(250)) < 1, 'a mitad de la costa la orilla esta en su lugar');
    // y al salir al mar (0.30) la orilla vuelve a irse del lado de la tierra: todo agua de nuevo
    assert.ok(orillaS(299) < -300, `la costa sale al mar (${orillaS(299)})`);
    // LA LOMA ARRANCA PLANA en la playa y crece tierra adentro
    assert.equal(escalaRelieve(360 + GEO_PLAYA_U * 0.5), 0, 'en la playa no hay loma');
    assert.ok(escalaRelieve(410) > 0.9, 'a mitad del tramo la loma esta entera');
  } finally { setGeografia(null, 0); cfgGeo.terrain = terr0; }
});

test('geografia · sobrevive a ?qa (la mision comprimida al 6%)', () => {
  // Una costura de 220 m en un tramo de 6 m haria que la rampa no llegara nunca a 1: la costa no
  // existiria. El tope contra el largo del tramo es lo que la comprime junto con la mision.
  const terr0 = cfgGeo.terrain;
  cfgGeo.terrain = 'sea';
  setGeografia(GEOGRAFIAS.demo, 1000 * 0.06);
  try {
    const mitadCosta = 0.25 * 60;
    assert.equal(sueloEn(mitadCosta), 'coast');
    assert.ok(Math.abs(orillaS(mitadCosta) - shoreAtGeo(mitadCosta)) < 1, 'comprimida, la orilla igual llega a su lugar');
  } finally { setGeografia(null, 0); cfgGeo.terrain = terr0; }
});

test('geografia · una costa que se cierra en tierra (y una tierra que se abre en costa)', () => {
  const terr0 = cfgGeo.terrain;
  cfgGeo.terrain = 'sea';
  setGeografia([{ hasta: 0.3, suelo: 'costa' }, { hasta: 0.6, suelo: 'tierra' }, { hasta: 1, suelo: 'costa', lado: 'der' }], 1000);
  try {
    // viniendo de tierra la orilla se va del lado del AGUA (todo tierra) y viniendo de tierra se abre
    assert.ok(orillaS(299) > 300, `la costa se cierra en tierra (${orillaS(299)})`);
    assert.ok(orillaS(601) > 300, `la costa de la derecha arranca toda tierra (${orillaS(601)})`);
    assert.equal(esTierraEn(0, 601), true, 'al salir de la tierra, el carril sigue siendo tierra');
    // costa <-> tierra no lleva playa cruzada: la costura es la orilla que se corre
    assert.equal(playaCerca(300 + 2), null);
  } finally { setGeografia(null, 0); cfgGeo.terrain = terr0; }
});

// ---------------------------------------------------------------------------------------------
// G2 · LA NIEBLA PUESTA
// ---------------------------------------------------------------------------------------------
import { bancoNiebla, geo as geoN } from '../src/core/geografia.js';
import { stepFog, inBank, fogFade, fogVis, resetFog } from '../src/systems/fog.js';
import { FOG_FADE as FOG_FADE_U } from '../src/data/tuning.js';

test('geografia G2 · la clave niebla: 1 o 2, sobre cualquier suelo', () => {
  assert.deepEqual(validarGeografia([{ hasta: 1, suelo: 'mar', niebla: 1 }]), []);
  assert.deepEqual(validarGeografia([{ hasta: 1, suelo: 'tierra', niebla: 2 }]), []);
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', niebla: 3 }]).length > 0, 'niebla 3 no existe');
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', niebla: true }]).length > 0, 'niebla es un numero');
});

test('geografia G2 · dos tramos seguidos con niebla son UN banco (el fundido no hace pozo)', () => {
  setGeografia([{ hasta: 0.2, suelo: 'mar' }, { hasta: 0.3, suelo: 'mar', niebla: 1 },
    { hasta: 0.4, suelo: 'costa', niebla: 2 }, { hasta: 0.6, suelo: 'mar' }, { hasta: 0.7, suelo: 'mar', niebla: 1 }], 1000);
  try {
    assert.equal(geoN.nieblas.length, 2, 'dos bancos: 0.2-0.4 (juntado) y 0.6-0.7');
    assert.deepEqual(geoN.nieblas[0], { z0: 200, z1: 400, dens: 2 }, 'el juntado toma la densidad mas cerrada');
    assert.equal(bancoNiebla(100).z0, 200, 'antes del primero, rige el proximo');
    assert.equal(bancoNiebla(500).z0, 600, 'entre los dos, rige el segundo');
    assert.equal(bancoNiebla(900), null, 'pasado el ultimo, ninguno');
    setGeografia([{ hasta: 1, suelo: 'mar' }], 1000);
    assert.equal(geoN.nieblas, null, 'una geografia sin niebla no declara bancos');
  } finally { setGeografia(null, 0); }
});

test('geografia G2 · el SISTEMA de niebla obedece a la data: donde, cuanto, y con fundido', () => {
  // Se prueba systems/fog.js entero —no solo la lista— moviendo el odometro, que es lo unico que el
  // sistema lee. cfg.fog en 0: sin la data no habria ni un banco, asi que todo lo que aparezca es
  // de la geografia. Y despues en 2: la data sigue mandando, el sorteo no suma bancos encima.
  const d0 = runGeo.dist, fog0 = cfgGeo.fog;
  try {
    for (const fogCfg of [0, 2]) {
      cfgGeo.fog = fogCfg;
      setGeografia([{ hasta: 0.3, suelo: 'mar' }, { hasta: 0.5, suelo: 'mar', niebla: 1 }, { hasta: 1, suelo: 'mar' }], 3000);
      resetFog();
      const en = d => { runGeo.dist = d; stepFog(); return { dentro: inBank(), fade: fogFade(), vis: fogVis() }; };
      assert.deepEqual([en(400).dentro, en(400).fade], [false, 0], `lejos del banco: nada (cfg.fog ${fogCfg})`);
      const antes = en(900 - FOG_FADE_U / 2);
      assert.ok(!antes.dentro && antes.fade > 0 && antes.fade < 1, `la bruma se ve VENIR antes del borde (fade ${antes.fade})`);
      const adentro = en(1200);
      assert.ok(adentro.dentro && adentro.fade === 1, 'adentro del banco: niebla entera');
      assert.ok(adentro.vis < 1e8, 'y recorta la vista (densidad 1 de la data)');
      const despues = en(1500 + FOG_FADE_U / 2);
      assert.ok(!despues.dentro && despues.fade > 0 && despues.fade < 1, 'y se va con fundido');
      for (const d of [2000, 2500, 2990]) assert.equal(en(d).dentro, false, `pasado el banco no aparece ninguno mas (a ${d} m, cfg.fog ${fogCfg})`);
    }
  } finally { runGeo.dist = d0; cfgGeo.fog = fog0; setGeografia(null, 0); resetFog(); }
});


// ---------------------------------------------------------------------------------------------
// G3 · ACANTILADOS Y BARRERAS POR TRAMO
// ---------------------------------------------------------------------------------------------
import { zigzagDe, aFracciones } from '../src/core/geografia.js';
import * as zzG3 from '../src/core/zigzag.js';

// Una geografia con los tres lados y una barrera, montada sobre el nucleo del zigzag tal como la
// monta el sistema: `rebuild` con la spec que sale de `zigzagDe`. Sin arranque (0) para que la
// cuenta no dependa de la pista.
const G3_LISTA = [
  { hasta: 0.20, suelo: 'mar' },
  { hasta: 0.40, suelo: 'mar', paredes: 'izq' },
  { hasta: 0.60, suelo: 'mar', paredes: 'ambos', barrera: 'roca' },
  { hasta: 0.80, suelo: 'tierra', paredes: 'der' },
  { hasta: 2.00, suelo: 'mar' },
];
function montarG3(lista, obj) {
  const spec = zigzagDe(lista);
  zzG3.reset();
  zzG3.rebuild(0, spec, obj, 0, 0);
  return spec;
}
// ¿se muere a ras (y 1,5) bien metido en la roca de ese lado? x a 25 m pasado el pie de la pared
const muereDe = (lado, wz) => zzG3.enPared(lado * (zzG3.paredXAt(wz, lado) + 25), 1.5, wz, 0, 1) === lado;

test('geografia G3 · paredes y barrera: el validador y la spec que sale de la data', () => {
  assert.deepEqual(validarGeografia(G3_LISTA), []);
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', paredes: 'arriba' }]).length > 0, 'paredes que no existen');
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', barrera: 'roca' }]).length > 0, 'barrera sin paredes');
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', paredes: 'izq', barrera: 'roca' }]).length > 0,
    'barrera con un lado abierto: se la rodea');
  assert.ok(validarGeografia([{ hasta: 1, suelo: 'mar', paredes: 'ambos', barrera: 'arco' }]).length > 0, 'piel que no existe');
  const spec = zigzagDe(G3_LISTA);
  assert.deepEqual(zzG3.validarZigzag(spec), [], 'la spec que arma la geografia la acepta el zigzag');
  assert.equal(spec.amp, 0, 'el carril no dobla: el pasillo sigue siendo pasillo');
  assert.deepEqual(spec.ventanas.map(v => [v.desde, v.hasta, v.lado]), [[0.2, 0.4, 'izq'], [0.4, 0.6, 'ambos'], [0.6, 0.8, 'der']]);
  assert.equal(zigzagDe([{ hasta: 2, suelo: 'mar' }]), null, 'sin paredes no hay zigzag: todo queda como antes');
  for (const [n, g] of Object.entries(GEOGRAFIAS)) {
    const z = zigzagDe(g);
    if (z) assert.deepEqual(zzG3.validarZigzag(z), [], `la geografia '${n}'`);
  }
  // el zigzag rechaza ventanas mal escritas, igual que el resto de su data
  assert.ok(zzG3.validarZigzag({ amp: 0, ventanas: [{ desde: 0.5, hasta: 0.4, lado: 'izq' }] }).length > 0);
  assert.ok(zzG3.validarZigzag({ amp: 0, desde: 0.1, ventanas: [{ desde: 0.2, hasta: 0.4, lado: 'izq' }] }).length > 0,
    'ventanas y desde/hasta son excluyentes');
  assert.ok(zzG3.validarZigzag({ amp: 0, ventanas: [{ desde: 0.2, hasta: 0.4, lado: 'der', barrera: 'roca' }] }).length > 0);
});

test('geografia G3 · contra la pared de un lado se muere y del otro se pasa; ambos cierra los dos', () => {
  const obj = 5000;
  montarG3(G3_LISTA, obj);
  try {
    const izq = 0.30 * obj, amb = 0.52 * obj, der = 0.70 * obj, mar = 0.10 * obj, vuelta = 1.5 * obj;
    assert.ok(muereDe(-1, izq), 'tramo izq: la pared izquierda mata');
    assert.equal(zzG3.paredH(izq, 1), 0, 'tramo izq: a la derecha no hay roca');
    assert.equal(zzG3.enPared(60, 1.5, izq, 0, 1), 0, 'tramo izq: por la derecha se pasa, bien afuera');
    assert.ok(muereDe(-1, amb) && muereDe(1, amb), 'tramo ambos: matan los dos lados');
    assert.ok(muereDe(1, der), 'tramo der: la pared derecha mata');
    assert.equal(zzG3.paredH(der, -1), 0, 'tramo der: a la izquierda no hay roca');
    assert.equal(zzG3.enPared(-60, 1.5, der, 0, 1), 0, 'tramo der: por la izquierda se pasa');
    for (const d of [mar, vuelta]) {
      assert.equal(zzG3.paredH(d, -1) + zzG3.paredH(d, 1), 0, `sin paredes a ${d} m`);
      assert.equal(zzG3.ladoEn(d), null);
      assert.equal(zzG3.paredesTapan(d), 0, 'el marco vuelve donde no hay acantilado');
    }
    assert.deepEqual([zzG3.ladoEn(izq), zzG3.ladoEn(amb), zzG3.ladoEn(der)], ['izq', 'ambos', 'der']);
    // FUERA DE LOS ACANTILADOS EL CARRIL ESTA ABIERTO: ni muro invisible para la siembra ni tope
    const seg = zzG3.carrilSeguro(mar, 100, 0);
    assert.ok(seg.lo < -100 && seg.hi > 100, `carril abierto en mar libre (${seg.lo}, ${seg.hi})`);
    assert.equal(zzG3.topeCarril(40, mar, 0), 40, 'sin paredes cerca, nadie topa a los que se mueven');
    // sin antiaereos en las lomas (decision 3 del autor)
    for (let d = izq; d < der; d += 37) assert.equal(zzG3.puestoLadera(d, -1), null);
  } finally { zzG3.reset(); }
});

test('geografia G3 · nada aparece de golpe: las paredes entran con fundido y no se hunden en las junturas', () => {
  const obj = 5000;
  montarG3(G3_LISTA, obj);
  try {
    // LA JUNTURA izq -> ambos (0.40): la pared izquierda sigue de largo, a pleno
    for (let d = 0.37 * obj; d <= 0.43 * obj; d += 5) {
      assert.equal(zzG3.ventanaLado(d, -1, zzG3.zz.spec, obj), 1, `la pared izquierda no se hunde en la juntura (${d})`);
    }
    // y la ventana de cada lado sube y baja sin escalones: paso maximo por metro
    for (const lado of [-1, 1]) {
      let prev = 0, salto = 0;
      for (let d = 0; d < obj; d += 1) {
        const v = zzG3.ventanaLado(d, lado, zzG3.zz.spec, obj);
        salto = Math.max(salto, Math.abs(v - prev)); prev = v;
      }
      assert.ok(salto < 0.02, `lado ${lado}: la ventana salta ${salto.toFixed(3)} en un metro`);
    }
  } finally { zzG3.reset(); }
});

test('geografia G3 · la barrera PUESTA: donde dice la data, con las dos laderas arriba, y mata', () => {
  const obj = 5000;
  montarG3(G3_LISTA, obj);
  try {
    const b = zzG3.barreraCerca(0, obj);
    assert.ok(b, 'hay una barrera');
    assert.equal(b.tipo, 'roca');
    assert.ok(b.z0 >= 0.40 * obj && b.z1 <= 0.50 * obj, `cae al principio del tramo (${b.z0 | 0}-${b.z1 | 0})`);
    for (const d of [b.z0, b.z1]) for (const lado of [-1, 1]) {
      assert.ok(zzG3.ventanaLado(d, lado, zzG3.zz.spec, obj) >= 0.95, 'las dos laderas ya estan hechas');
    }
    const c = (b.z0 + b.z1) / 2;
    assert.ok(zzG3.enBarrera(0, 2, c), 'a ras contra la roca se muere');
    assert.equal(zzG3.enBarrera(0, b.y1 + 3, c), null, 'por encima se pasa');
    // UNA sola: el sorteo esta apagado (las pone la data), tambien con la perilla de OPCIONES en MUCHAS
    zzG3.rebuild(0, zzG3.zz.spec, obj, 0, 2);
    let n = 0;
    for (let d = 0; d < 2 * obj; d += 11) if (zzG3.barreraDe(d) && zzG3.barreraDe(d).z0 > (d - 11)) n++;
    assert.equal(n, 1, 'una barrera puesta y ninguna sorteada');
    // cada piel sale igual que la sorteada: la misma pieza
    for (const piel of ['puente', 'madera', 'cables']) {
      montarG3([{ hasta: 0.3, suelo: 'mar' }, { hasta: 0.6, suelo: 'mar', paredes: 'ambos', barrera: piel }, { hasta: 2, suelo: 'mar' }], obj);
      const bp = zzG3.barreraCerca(0, obj);
      assert.equal(bp && bp.tipo, piel);
      assert.ok(bp.y0 > 0, `${piel}: se pasa por abajo`);
    }
  } finally { zzG3.reset(); }
});

test('geografia G3 · sobrevive a ?qa (la mision comprimida al 6%)', () => {
  const obj = 5000 * 0.06;
  montarG3(G3_LISTA, obj);
  try {
    const amb = 0.5 * obj;
    assert.ok(zzG3.paredH(amb, -1) > 0 && zzG3.paredH(amb, 1) > 0, 'el acantilado existe comprimido');
    // la izquierda es UN acantilado de 0.2 a 0.6 (izq + ambos juntados): su centro llega a pleno
    assert.equal(zzG3.ventanaLado(0.4 * obj, -1, zzG3.zz.spec, obj), 1, 'y llega a pleno');
    const b = zzG3.barreraCerca(0, obj);
    assert.ok(b && b.z0 >= 0.4 * obj && b.z1 <= 0.6 * obj, 'la barrera sigue adentro de su tramo');
  } finally { zzG3.reset(); }
});

test('geografia G3 · ninguna mision declara un zigzag: Y acantilados en la geografia', async () => {
  // si las dos estuvieran, gana el `zigzag:` y los acantilados de la geografia no se verian nunca —
  // un mapa escrito que no se juega (PLAN_GEOGRAFIA §20)
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  for (const m of [...MISSIONS, ...Object.values(MP || {})]) {
    if (!m || !m.zigzag) continue;
    assert.equal(zigzagDe(aFracciones(m.geografia, m.goal.dist || m.goal.meters)), null, `${m.id}: zigzag y paredes en la geografia`);
  }
});

test('geografia G3 · la forma CLASICA del zigzag no cambio (m5 y los presets)', async () => {
  // las funciones que ganaron un parametro `wz` o una rama por lado contestan lo mismo que antes
  // con la spec de siempre: `ventanaLado` es `ventana`, `ladoEn` es `paredes.lado`, y el marco se
  // apaga en toda la corrida como siempre
  const { MISSIONS: MS } = await import('../src/data/missions.js');
  const m5 = MS.find(m => m.zigzag);
  assert.ok(m5, 'hay una mision con callejon');
  zzG3.reset();
  zzG3.rebuild(0, m5.zigzag, 2600, 700, 1);
  try {
    for (let d = 0; d < 2600; d += 13) for (const lado of [-1, 1]) {
      assert.equal(zzG3.ventanaLado(d, lado, m5.zigzag, 2600), zzG3.ventana(d, m5.zigzag, 2600));
    }
    assert.equal(zzG3.ladoEn(1500), zzG3.pared().lado);
    assert.equal(zzG3.paredesTapan(10), 1);
    assert.equal(zzG3.pared().puestas, false);
    assert.equal(zzG3.pared().puestos, true, 'los antiaereos de San Carlos siguen en las lomas');
  } finally { zzG3.reset(); }
});

// ---------------------------------------------------------------------------------------------
// G4 · LA ISLA
// ---------------------------------------------------------------------------------------------
import { islaAltura, islaEn } from '../src/core/geografia.js';
import { GEO_ISLA_ALTO as ISLA_ALTO_U, GEO_ISLA_PENDIENTE as ISLA_P_U, GEO_ISLA_IMPACTO as ISLA_IMP_U,
  FLY_X as FLY_X_U } from '../src/data/tuning.js';

// una isla de lado a lado, una parcial con canal a la derecha y una con farallon, separadas por mar
const G4_LISTA = [
  { hasta: 0.20, suelo: 'mar' },
  { hasta: 0.30, suelo: 'isla' },
  { hasta: 0.40, suelo: 'mar' },
  { hasta: 0.48, suelo: 'isla', alto: 12, ancho: 0.6, x: -18 },
  { hasta: 0.60, suelo: 'mar' },
  { hasta: 0.66, suelo: 'isla', alto: 16, borde: 'acantilado' },
  { hasta: 2.00, suelo: 'mar' },
];
const G4_OBJ = 6000;

test('geografia G4 · el validador: la isla, sus claves y el techo del radar', () => {
  assert.deepEqual(validarGeografia(G4_LISTA), []);
  const e = l => validarGeografia(l).length;
  assert.ok(e([{ hasta: 1, suelo: 'mar', alto: 10 }]) > 0, "'alto' fuera de una isla");
  assert.ok(e([{ hasta: 1, suelo: 'isla', alto: 30 }]) > 0, 'una isla por encima del radar, sin decirlo');
  assert.equal(e([{ hasta: 1, suelo: 'isla', alto: 30, expone: true }]), 0, '...salvo que la data lo diga (decision 1)');
  assert.ok(e([{ hasta: 1, suelo: 'isla', ancho: 1.4 }]) > 0, 'ancho > 1');
  assert.ok(e([{ hasta: 1, suelo: 'isla', x: 10 }]) > 0, "'x' sin isla parcial");
  assert.ok(e([{ hasta: 1, suelo: 'isla', ancho: 0.5, x: 60 }]) > 0, "'x' fuera del carril");
  assert.ok(e([{ hasta: 1, suelo: 'isla', borde: 'muro' }]) > 0, 'borde que no existe');
  assert.ok(e([{ hasta: 1, suelo: 'isla', paredes: 'ambos' }]) > 0, 'la isla ES la barrera');
  assert.ok(e([{ hasta: 0.5, suelo: 'tierra' }, { hasta: 1, suelo: 'isla' }]) > 0, 'pegada a tierra no es isla');
  assert.ok(e([{ hasta: 0.5, suelo: 'isla' }, { hasta: 1, suelo: 'costa' }]) > 0, 'y despues tampoco');
});

test('geografia G4 · la isla es mar de base y tierra encima: el suelo, la tierra y el relieve', () => {
  setGeografia(G4_LISTA, G4_OBJ);
  try {
    const c = 0.25 * G4_OBJ;
    assert.equal(sueloEn(c), 'sea', 'el raster y la siembra la ven como mar (la rodean de agua)');
    assert.equal(esTierraEn(0, c), true, 'pero el vuelo sabe que hay tierra');
    assert.equal(esTierraEn(0, 0.1 * G4_OBJ), false);
    const h = alturaSuelo(0, c);
    assert.ok(h > ISLA_ALTO_U * 0.75 && h <= ISLA_ALTO_U * 1.01, `la cumbre de la isla por defecto (${h.toFixed(1)} m)`);
    assert.equal(alturaSuelo(0, 0.2 * G4_OBJ - 1), 0, 'antes de la isla, el agua');
    assert.ok(islaEn(c) && !islaEn(0.35 * G4_OBJ), 'islaEn');
    assert.ok(islaEn(0.2 * G4_OBJ - 30, 40), 'islaEn con margen: la siembra no planta pegado');
    // de lado a lado de verdad: la misma altura a los dos bordes del carril
    assert.ok(alturaSuelo(-FLY_X_U, c) > ISLA_ALTO_U * 0.75 && alturaSuelo(FLY_X_U, c) > ISLA_ALTO_U * 0.75);
  } finally { setGeografia(null, 0); }
});

test('geografia G4 · la parcial deja un canal: por ahi se pasa sin subir', () => {
  setGeografia(G4_LISTA, G4_OBJ);
  try {
    const c = 0.44 * G4_OBJ;
    // tapa de -18-22.8 a -18+22.8: el canal va de ~5 a 38
    // (> la mitad de `alto`: desde el 30/9 el lomo tiene hondonadas y la rampa es mas llana)
    assert.ok(alturaSuelo(-25, c) > 6, `sobre la isla hay cerro (${alturaSuelo(-25, c).toFixed(1)} m)`);
    for (const x of [8, 20, 30, FLY_X_U]) {
      assert.equal(alturaSuelo(x, c), 0, `en el canal (x ${x}) es agua`);
      assert.equal(esTierraEn(x, c), false);
    }
  } finally { setGeografia(null, 0); }
});

test('geografia G4 · la entrada por playa se sigue con el gas; el farallon se choca (medido en Node)', () => {
  setGeografia(G4_LISTA, G4_OBJ);
  try {
    const d0 = 0.20 * G4_OBJ;
    // LA PENDIENTE NUNCA PASA LA DE LA DATA, tampoco en el hombro donde la subida entra a la cumbre
    let pmax = 0;
    for (let z = d0 - 5; z < d0 + 400; z += 0.5) {
      pmax = Math.max(pmax, (alturaSuelo(0, z + 0.5) - alturaSuelo(0, z)) / 0.5);
    }
    assert.ok(pmax <= ISLA_P_U * 1.02, `pendiente maxima de la entrada ${pmax.toFixed(3)} (data ${ISLA_P_U})`);
    // Y SE SIGUE: el avion a ras (2,4 m) que da gas al llegar a la arena no toca el suelo. La misma
    // cuenta vertical del pasillo (flight.js: TH 55, G 22, tope 18 m/s). A crucero, dando gas SOBRE
    // la arena; con turbo, 30 m antes (medido: alcanza con 20, una decima de segundo — la cumbre se
    // ve desde 1400 m) y a fondo con los escalones del turbo sostenido (280), 60 m antes.
    for (const [spd, antes] of [[150, 0], [225, 30], [280, 60]]) {
      const dt = 1 / 60;
      let y = 2.4, vy = 0, z = d0 - antes, roza = 0;
      while (z < d0 + 450) {
        vy = Math.min(18, vy + (55 - 22) * dt);
        y += vy * dt; z += spd * dt;
        if (y < alturaSuelo(0, z) + 0.5) roza++;
        if (y > ISLA_ALTO_U + 3) { vy = 0; y = ISLA_ALTO_U + 3; }   // arriba, se nivela
      }
      assert.equal(roza, 0, `a ${spd} m/s dando gas ${antes} m antes de la arena, cuadros rozando: ${roza}`);
    }
    // CUANTO SUBE EL SUELO EN UN CUADRO (a 30 cuadros por segundo, el peor caso): en la playa nunca
    // llega al choque; contra el farallon si
    const salto = (x, z0, z1, dz) => {
      let m = 0;
      for (let z = z0; z < z1; z += 0.5) m = Math.max(m, alturaSuelo(x, z + dz) - alturaSuelo(x, z));
      return m;
    };
    const dz = 225 / 30;
    assert.ok(salto(0, d0 - 5, d0 + 300, dz) < ISLA_IMP_U, 'la playa se roza, no se choca');
    const a0 = 0.60 * G4_OBJ;
    assert.ok(salto(0, a0 - 5, a0 + 60, 150 / 30) > ISLA_IMP_U, 'el farallon se choca aun a crucero');
    // el FLANCO de la parcial, de costado (30 m/s de palanca): se roza, no se choca de un cuadro
    const c = 0.44 * G4_OBJ;
    let mx = 0;
    for (let x = 10; x > -18; x -= 0.25) mx = Math.max(mx, alturaSuelo(x - 1, c) - alturaSuelo(x, c));
    assert.ok(mx < ISLA_IMP_U, `el flanco sube ${mx.toFixed(2)} m por cuadro de costado`);
  } finally { setGeografia(null, 0); }
});

test('geografia G4 · sobrevive a ?qa (la mision comprimida al 6%)', () => {
  setGeografia(G4_LISTA, G4_OBJ * 0.06);
  try {
    const c = 0.25 * G4_OBJ * 0.06;
    assert.equal(esTierraEn(0, c), true, 'la isla sigue estando');
    const h = alturaSuelo(0, c);
    assert.ok(h >= 0 && h < ISLA_ALTO_U, `y comprimida es mas baja, nunca mas empinada (${h.toFixed(2)} m)`);
  } finally { setGeografia(null, 0); }
});


// ---------------------------------------------------------------------------------------------
// G5 · EN KILOMETROS, ANTES Y DESPUES DEL BLANCO
// ---------------------------------------------------------------------------------------------
test('geografia G5 · la forma en km se traduce a fracciones: tramos, resto, y la vuelta desde el blanco', () => {
  const g = {
    ida: [{ km: 2, suelo: 'mar' }, { km: 1, suelo: 'isla' }, { suelo: 'mar' }],
    vuelta: [{ km: 1.5, suelo: 'tierra' }, { suelo: 'mar' }],
  };
  assert.deepEqual(aFracciones(g, 6000).map(t => [t.suelo, +t.hasta.toFixed(4)]),
    [['mar', 0.3333], ['isla', 0.5], ['mar', 1], ['tierra', 1.25], ['mar', 2]]);
  assert.ok(aFracciones(g, 6000).every(t => t.km === undefined), 'el km no queda en la lista traducida');
  assert.equal(g.ida[0].km, 2, 'la data de la mision no se toca');
  // una ida que no llega al blanco, con vuelta: lo que falta se completa con mar
  const corta = aFracciones({ ida: [{ km: 1, suelo: 'tierra' }], vuelta: [{ suelo: 'costa' }] }, 4000);
  assert.deepEqual(corta.map(t => [t.suelo, t.hasta]), [['tierra', 0.25], ['mar', 1], ['costa', 2]]);
  // la de fracciones pasa tal cual
  assert.equal(aFracciones(GEOGRAFIAS.demo, 6000), GEOGRAFIAS.demo);
});

test('geografia G5 · el validador de la forma en km', () => {
  const ok = { ida: [{ km: 2, suelo: 'mar' }, { suelo: 'mar' }] };
  assert.deepEqual(validarGeografia(ok, 6000), []);
  assert.deepEqual(validarGeografia(ok), [], 'sin distancia se revisa igual (todo menos el desborde)');
  assert.ok(validarGeografia({ ida: [{ km: 5, suelo: 'mar' }, { km: 2, suelo: 'mar' }] }, 6000).length > 0, 'se desborda');
  assert.ok(validarGeografia({ ida: [{ suelo: 'mar' }, { km: 2, suelo: 'mar' }] }, 6000).length > 0, 'solo el ultimo va sin km');
  assert.ok(validarGeografia({ ida: [{ km: 1, hasta: 0.5, suelo: 'mar' }] }, 6000).length > 0, "'hasta' no va en km");
  assert.ok(validarGeografia({ ida: [{ km: -1, suelo: 'mar' }] }, 6000).length > 0, 'km negativo');
  assert.ok(validarGeografia({ idas: [] }, 6000).length > 0, 'clave desconocida');
  assert.ok(validarGeografia({ ida: [{ km: 1, suelo: 'lava' }] }, 6000).length > 0, 'las claves de cada tramo se revisan igual');
  assert.ok(validarGeografia({ ida: [{ km: 1, suelo: 'tierra' }, { suelo: 'isla' }] }, 6000).length > 0,
    'y las reglas entre tramos tambien (isla pegada a tierra)');
  assert.deepEqual(validarGeografia(GEOGRAFIAS.km, 6000), [], 'la geografia con nombre `km`, en t17');
});

test('geografia G5 · se carga contra la distancia DECLARADA: sobrevive a ?qa', () => {
  const g = { ida: [{ km: 3, suelo: 'mar' }, { km: 1, suelo: 'tierra' }, { suelo: 'mar' }] };
  // la mision declara 6 km; con ?qa el run mide el 6%
  setGeografia(g, 6000 * 0.06, 6000);
  try {
    const obj = 6000 * 0.06;
    assert.equal(sueloEn(0.58 * obj), 'land', 'la tierra de 3 a 4 km cae en 0.5-0.67 tambien comprimida');
    assert.equal(sueloEn(0.3 * obj), 'sea');
  } finally { setGeografia(null, 0); }
});

test('geografia G5 · el tramo del BLANCO: centrado en el objetivo, y la ida y la vuelta a sus lados', () => {
  const g = {
    ida: [{ km: 2, suelo: 'mar' }, { suelo: 'mar' }],
    blanco: { km: 1, suelo: 'isla', alto: 8 },
    vuelta: [{ km: 1, suelo: 'mar' }, { suelo: 'mar' }],
  };
  assert.deepEqual(validarGeografia(g, 6000), []);
  const L = aFracciones(g, 6000);
  const isla = L.find(t => t.suelo === 'isla');
  assert.ok(Math.abs(isla.hasta - (1 + 500 / 6000)) < 1e-9, 'termina medio km pasado el objetivo');
  assert.ok(Math.abs(L[L.indexOf(isla) - 1].hasta - (1 - 500 / 6000)) < 1e-9, 'y empieza medio km antes');
  assert.ok(Math.abs(L[L.indexOf(isla) + 1].hasta - (1 + 1500 / 6000)) < 1e-9, 'la vuelta cuenta desde donde termina');
  assert.equal(L[L.length - 1].hasta, 2);
  // la ida ya no tiene 6 km: tiene 5,5
  assert.ok(validarGeografia({ ida: [{ km: 5.8, suelo: 'mar' }], blanco: { km: 1, suelo: 'tierra' } }, 6000).length > 0,
    'la ida se desborda contra el tramo del blanco');
});

test('geografia G5 · lo que hay debajo del blanco: el buque en el agua, la estructura en tierra', () => {
  const conIsla = { ida: [{ suelo: 'mar' }], blanco: { km: 0.8, suelo: 'isla', alto: 8 }, vuelta: [{ suelo: 'mar' }] };
  assert.deepEqual(validarGeografia(conIsla, 6000, 'estructura'), []);
  assert.ok(validarGeografia(conIsla, 6000, 'ship').length > 0, 'un buque sobre una isla');
  assert.ok(validarGeografia({ ida: [{ suelo: 'mar' }] }, 6000, 'estructura').length > 0, 'una estructura en el agua');
  assert.deepEqual(validarGeografia(GEOGRAFIAS.demo, 6000, 'ship'), [], 'la demo deja el buque en el mar');
  assert.deepEqual(validarGeografia(GEOGRAFIAS.km, 6000, 'ship'), []);
  assert.deepEqual(validarGeografia({ ida: [{ suelo: 'mar' }], blanco: { km: 0.6, suelo: 'tierra', lomas: 4 } }, 6000, 'estructura'), []);
});

test('geografia G5 · la EXPLANADA: bajo el blanco el suelo es un piso, y alturaBlanco lo dice', async () => {
  const { alturaBlanco, sueloBlanco } = await import('../src/core/geografia.js');
  const { GEO_EXPLANADA } = await import('../src/data/tuning.js');
  const g = { ida: [{ suelo: 'mar' }], blanco: { km: 1, suelo: 'isla', alto: 10 }, vuelta: [{ suelo: 'mar' }] };
  setGeografia(g, 6000, 6000);
  try {
    assert.equal(sueloBlanco(), 'isla');
    const h = alturaBlanco();
    assert.ok(h > 6, `el piso esta arriba de la isla (${h.toFixed(1)} m)`);
    for (let dz = -GEO_EXPLANADA; dz <= GEO_EXPLANADA; dz += 10) for (const x of [-30, 0, 30]) {
      assert.ok(Math.abs(alturaSuelo(x, 6000 + dz) - h) < 1e-9, `plano en (${x}, ${dz})`);
    }
    setGeografia({ ida: [{ suelo: 'mar' }] }, 6000, 6000);
    assert.equal(alturaBlanco(), 0, 'en el agua el piso es el agua');
    assert.equal(sueloBlanco(), 'mar');
    setGeografia(null, 6000);
    assert.equal(sueloBlanco(), null);
  } finally { setGeografia(null, 0); }
});

// ---------------------------------------------------------------------------------------------
// EL BLANCO ESTRUCTURA (data/estructuras.js, PLAN_GEOGRAFIA §11)
// ---------------------------------------------------------------------------------------------
test('estructura · la tabla: cada una tiene perfil, y sus piezas cubren las 20 columnas sin huecos ni solapes', async () => {
  const { ESTRUCTURAS } = await import('../src/data/estructuras.js');
  const { PERFIL } = await import('../src/data/blanco.js');
  for (const [n, e] of Object.entries(ESTRUCTURAS)) {
    const p = PERFIL[e.clase];
    assert.ok(p && p.length === 20, `${n}: su clase '${e.clase}' tiene perfil de 20 franjas`);
    const cubre = new Array(20).fill(0);
    for (const pz of e.piezas) {
      assert.ok(['cerco', 'tanque', 'barraca', 'deposito', 'hangar', 'torre', 'antena'].includes(pz.tipo), `${n}: tipo '${pz.tipo}'`);
      for (let i = pz.de; i <= pz.a; i++) cubre[i]++;
    }
    assert.deepEqual(cubre, new Array(20).fill(1), `${n}: cada columna del perfil tiene UNA pieza que la dibuja`);
  }
});

test('estructura · la suelta mide contra el PISO del blanco: subir el piso es bajar el avion', async () => {
  const cb = await import('../src/core/blanco.js');
  // el mismo perfil ('base') como buque (piso = agua) y como estructura en tierra LLANA (lomas 0):
  // la tierra detona a 0,3 y el agua a 1, asi que soltar Δ m (−0,7) contra la estructura tiene que
  // dar exactamente lo mismo que contra el buque
  setGeografia({ ida: [{ suelo: 'tierra', lomas: 0 }] }, 6000, 6000);
  try {
    const { alturaBlanco } = await import('../src/core/geografia.js');
    const base = alturaBlanco() + cb.TIERRA;
    const D = base - cb.AGUA;
    for (const [y, zB, spd] of [[10, 160, 100], [14, 200, 120], [8, 140, 76], [18, 260, 140], [3, 90, 100]]) {
      cb.resetBlanco(true, 'X', 'base', 'buque');
      const buque = cb.predecir(0, y, 0, 0, spd, zB, 0);
      cb.resetBlanco(true, 'BASE COSTERA', 'base', 'estructura', base);
      assert.equal(cb.blanco.tipo, 'estructura');
      const est = cb.predecir(0, y + D, 0, 0, spd, zB, 0);
      assert.equal(est, buque, `a ${y} m / ${zB} / ${spd}: buque '${buque}', estructura '${est}'`);
    }
  } finally { setGeografia(null, 0); }
  cb.resetBlanco(false);
  assert.equal(cb.blanco.base, cb.AGUA, 'sin piso, el de siempre: el agua');
  assert.equal(cb.blanco.tipo, 'buque');
});

test('estructura · el climax: una estructura va siempre a la suelta, y t18 la declara bien', async () => {
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  const { climaxDeclarado: cd } = await import('../src/data/missions.js');
  const { estructura } = await import('../src/data/estructuras.js');
  const t18 = MP.find(m => m.id === 't18');
  assert.ok(t18, 't18 existe');
  assert.equal(t18.goal.kind, 'estructura');
  assert.ok(estructura(t18.goal.nombre), `'${t18.goal.nombre}' esta en data/estructuras.js`);
  assert.equal(cd(t18), 'suelta');
  assert.equal(cd({ goal: { kind: 'estructura' }, climax: 'pasada' }), 'suelta', 'aunque pida otro climax: la pasada es de buques');
  // toda mision con estructura nombra una que existe
  for (const m of [...MISSIONS, ...MP]) if (m.goal.kind === 'estructura') assert.ok(estructura(m.goal.nombre), m.id);
});

test('estructura · la cuenta ve las lomas, y en el terreno de t18 igual hay sueltas buenas', async () => {
  // t18: la base en tierra con lomas 2. La cuenta de la suelta pregunta el suelo REAL delante del
  // blanco (`pisoEn`), asi que lo que da por bueno no se come una loma — por construccion. Lo que se
  // cuida aca es el otro lado: que con las lomas la ventana no desaparezca.
  const cb = await import('../src/core/blanco.js');
  const { alturaBlanco } = await import('../src/core/geografia.js');
  const { MISIONES_PRUEBA: MP } = await import('../src/data/pruebas_misiones.js');
  const t18 = MP.find(m => m.id === 't18');
  setGeografia(t18.geografia, 6000, 6000);
  try {
    cb.resetBlanco(true, 'BASE COSTERA', 'base', 'estructura', alturaBlanco() + cb.TIERRA);
    let buenas = 0;
    for (const x of [-20, 0, 12]) for (const y of [9, 12, 16, 19]) for (const spd of [76, 100, 130]) for (let zB = 80; zB < 420; zB += 20) {
      const r = cb.predecir(x, y, 0, 0, spd, zB, 0);
      if (r === 'centro' || r === 'extremo') buenas++;
    }
    assert.ok(buenas > 20, `la cuenta tiene que encontrar sueltas buenas (${buenas})`);
  } finally { setGeografia(null, 0); cb.resetBlanco(false); }
});

// ---------- EL SIDEWINDER (core/aim9.js) ----------
// El pedido del autor (30/9/2026), escrito como reglas y medido contra el vuelo REAL: el alabeo de
// core/physics.js y la duracion de las piruetas de data/moves.js, no numeros copiados. Si alguien
// retoca el tonel, el enfriamiento o la velocidad lateral del avion, esto dice si el misil sigue
// siendo esquivable — que es lo unico que importa de el.
{
  const A9 = await import('../src/core/aim9.js');
  const { AIM9: P9 } = await import('../src/data/tuning.js');
  const { bankStep: bStep, bankVx: bVx } = await import('../src/core/physics.js');
  const { MOVES: MV } = await import('../src/data/moves.js');
  const PZ9 = 14, DT9 = 1 / 60, CD9 = 1.15;   // PZ de render/ctx.js · MV_CD de systems/moves.js

  /** Vuela un misil de LA COLA. `mv` y `t0`: la pirueta que se lanza y cuando (null = ninguna).
   *  `lat` = el avion corriendose de costado a esa velocidad todo el tiempo. */
  function cola(mv, t0, lat = 0) {
    const b = { x: 0, y: 5, vx: lat, vy: 0, spd: 74, pz: PZ9, maniobra: false, tight: false };
    const m = A9.lanzarCola({ x: 15, y: 6.5, z: 10.5 }, b);
    const ev = [];
    let t = 0, mvT = -1;
    for (let i = 0; i < 1200 && m.fase !== 'impacto'; i++) {
      t += DT9; b.x += lat * DT9;
      if (mv && mvT < 0 && t >= t0 && t < t0 + DT9 * 1.5) mvT = 0;
      if (mvT >= 0) { mvT += DT9; if (mvT >= MV[mv].dur) mvT = -2; }
      b.maniobra = mvT >= 0;
      const e = A9.pasoAim9(m, DT9, b);
      if (e) ev.push({ e, t: +t.toFixed(3), z: m.z });
      if (e === 'fin') break;
    }
    return ev;
  }

  test('sidewinder de atras: si no haces nada, te alcanza — y avisa UNA vez antes', () => {
    const ev = cola(null);
    const zona = ev.filter(e => e.e === 'zona'), imp = ev.find(e => e.e === 'impacto');
    assert.ok(imp, 'sin maniobra tiene que pegar');
    assert.ok(Math.abs(imp.t - P9.COLA_T) < 0.05, `pega a los ${imp.t} s y el camino dura ${P9.COLA_T}`);
    assert.equal(zona.length, 1, 'la zona (el momento de quebrar) se avisa una sola vez');
    assert.ok(imp.t - zona[0].t > 0.9, `entre el aviso y el impacto tiene que haber tiempo de reaccionar (${(imp.t - zona[0].t).toFixed(2)} s)`);
  });

  test('sidewinder de atras: NO se lo saca corriendose — copia todo lo que hagas', () => {
    // el avion a fondo de costado (30 u/s, lo maximo que da el alabeo) no lo deja atras
    const ev = cola(null, 0, bVx(Math.PI / 3));
    assert.ok(ev.some(e => e.e === 'impacto'), 'corriendose de costado se escapaba: la maniobra sobraria');
  });

  test('sidewinder de atras: el tonel CERCA lo pierde, y sigue de largo hasta perderse', () => {
    const tZona = P9.COLA_T * P9.COLA_ZONA;
    for (const t0 of [tZona - MV.tonel.dur * 0.5, tZona + 0.2, P9.COLA_T - 0.2]) {
      const ev = cola('tonel', t0);
      assert.ok(ev.some(e => e.e === 'pierde'), `un tonel a los ${t0.toFixed(2)} s (zona desde ${tZona.toFixed(2)}) no lo perdio`);
      assert.ok(!ev.some(e => e.e === 'impacto'), `un tonel a los ${t0.toFixed(2)} s y te pego igual`);
      const fin = ev.find(e => e.e === 'fin');
      assert.ok(fin && fin.z > PZ9, 'perdido tiene que irse ADELANTE tuyo, no quedarse encima');
    }
  });

  test('sidewinder de atras: TODAS las piruetas del catalogo lo pierden en la zona', () => {
    // "si el avion hace UNA de las maniobras predefinidas" — cualquiera, no una lista
    const tZona = P9.COLA_T * P9.COLA_ZONA;
    for (const id of Object.keys(MV)) {
      const ev = cola(id, tZona + 0.1);
      assert.ok(ev.some(e => e.e === 'pierde'), `${id} en la zona no lo perdio`);
    }
  });

  test('sidewinder de atras: la maniobra temprana tambien sirve (COLA_SIEMPRE), y el reintento tras el enfriamiento llega', () => {
    // (26/11, el autor: "cualquier pirueta hecha dentro del margen de los segundos que tarda el misil en darte"): el que
    // tonelea apenas sale el misil tambien lo pierde
    const temprano = cola('tonel', 0.1);
    if (P9.COLA_SIEMPRE) assert.ok(temprano.some(e => e.e === 'pierde'), 'un tonel a los 0,1 s no lo pierde, y COLA_SIEMPRE dice que si');
    else assert.ok(temprano.some(e => e.e === 'impacto'), 'un tonel a los 0,1 s ya lo perdia: la zona no significa nada');
    // …pero si aprieta de nuevo apenas se le enfria la pirueta, todavia llega. Se mide el PEOR
    // caso: el tonel que termina justo en el borde de la zona, y el segundo recien despues del
    // enfriamiento. Si esto falla, apurarse te condena sin segunda oportunidad.
    const tZona = P9.COLA_T * P9.COLA_ZONA;
    const t0 = tZona - MV.tonel.dur - 0.02, t1 = t0 + MV.tonel.dur + CD9 + 0.02;
    assert.ok(t1 < P9.COLA_T, `el reintento (${t1.toFixed(2)} s) llega despues del impacto (${P9.COLA_T} s)`);
    assert.ok(cola('tonel', t1).some(e => e.e === 'pierde'), 'el reintento tras el enfriamiento no lo pierde');
  });

  /** Vuela uno de LA COLA con un piloto: `piloto(t)` dice hacia donde rola (-1/0/+1) y si quema
   *  poscombustion. El avion es el del ALABEO de core/physics.js, igual que el de frente. */
  function colaQuemando(piloto) {
    const b = { x: 0, y: 5, vx: 0, vy: 0, spd: 74, pz: PZ9, maniobra: false, tight: false, boost: false };
    const m = A9.lanzarCola({ x: 15, y: 6.5, z: 10.5 }, b);
    let t = 0, bank = 0;
    for (let i = 0; i < 1200; i++) {
      t += DT9;
      const p = piloto(t);
      bank = bStep(bank, p.dir, DT9); b.vx = bVx(bank); b.x += b.vx * DT9; b.boost = p.boost;
      const e = A9.pasoAim9(m, DT9, b);
      if (e === 'impacto' || e === 'pierde') return { e, t, porque: m.porque };
    }
    return { e: null };
  }
  /** Quebrar de lado a lado cada `per` s, desde `desde`. */
  const zig9 = (desde, per = 0.5) => t => (t < desde ? 0 : Math.floor((t - desde) / per) % 2 ? -1 : 1);

  test('sidewinder de atras: POSCOMBUSTION y quiebres bruscos lo atrasan hasta perderte', () => {
    // "si el avion aplica posquemado y realiza movimientos bruscos, el misil empieza a tener mas
    // delay y puede evitarse tambien" (el autor, 30/9). Empezando en el primer segundo y medio.
    for (const desde of [0, 1, 1.5]) {
      const r = colaQuemando(t => ({ dir: zig9(desde)(t), boost: t >= desde }));
      assert.equal(r.e, 'pierde', `quemando y quebrando desde los ${desde} s no lo saco (${r.e} a los ${r.t && r.t.toFixed(2)} s)`);
      assert.equal(r.porque, 'quemado', 'lo perdio, pero no por la poscombustion');
    }
  });

  test('sidewinder de atras: cada mitad SOLA no lo saca — y tarde, lo que queda es la maniobra', () => {
    const tarde = P9.COLA_T * P9.COLA_ZONA + 0.3;
    const casos = {
      'quemar derecho': () => ({ dir: 0, boost: true }),
      'quebrar sin poscombustion': t => ({ dir: zig9(0)(t), boost: false }),
      'deslizarse parejo quemando': () => ({ dir: 1, boost: true }),
      'una rafaga corta (0,6 s) y soltar': t => ({ dir: t < 0.6 ? zig9(0)(t) : 0, boost: t < 0.6 }),
      'empezar ya en la zona': t => ({ dir: zig9(tarde)(t), boost: t >= tarde }),
    };
    for (const [n, piloto] of Object.entries(casos)) assert.equal(colaQuemando(piloto).e, 'impacto', `${n} lo saco`);
  });

  test('sidewinder: si te alcanza, te ELIMINA en los tres modos (no es daño)', async () => {
    const D9 = await import('../src/core/damage.js');
    assert.ok(D9.isFatal('death_sidewinder'), 'volvio a la tabla de daño: "si el misil me impacta me elimina"');
    for (const modo of D9.DMG_MODES) assert.ok(D9.applyHit(100, 'death_sidewinder', modo).down, `en ${modo} no te elimina`);
  });

  /** Vuela uno DE FRENTE. `tr`: a los cuantos segundos del disparo el avion empieza a rolar. */
  function frente(zL, tr) {
    const b = { x: 0, y: 5, vx: 0, vy: 0, spd: 74, pz: PZ9, maniobra: false, tight: false };
    const m = A9.lanzarFrente({ x: 3, y: 20, z: zL }, b);
    let t = 0, bank = 0, maxC = 0;
    for (let i = 0; i < 600; i++) {
      t += DT9;
      bank = bStep(bank, tr !== null && t >= tr ? 1 : 0, DT9);
      b.vx = bVx(bank); b.x += b.vx * DT9;
      const e = A9.pasoAim9(m, DT9, b);
      maxC = Math.max(maxC, Math.abs(m.cx), Math.abs(m.cy));
      if (e === 'impacto' || e === 'cruza') return { e, t, maxC };
    }
    return { e: null };
  }

  test('sidewinder de frente: quieto te pega; corriendote a tiempo lo esquivas', () => {
    for (const zL of P9.FRENTE_Z) {
      assert.equal(frente(zL, null).e, 'impacto', `lanzado a ${zL}, un avion quieto tiene que recibirlo`);
      assert.equal(frente(zL, 0.3).e, 'cruza', `lanzado a ${zL}, rolar a los 0,3 s tiene que alcanzar`);
    }
  });

  test('sidewinder de frente: te sigue un poco pero NO gira bruscamente', () => {
    const r = frente(P9.FRENTE_Z[1], 0.3);
    assert.ok(r.maxC > 0.5, 'no corrige nada: no te "sigue"');
    assert.ok(r.maxC <= P9.FRENTE_LAT + 1e-9, `corrigio ${r.maxC.toFixed(2)} u/s y el tope es ${P9.FRENTE_LAT}`);
    assert.ok(P9.FRENTE_LAT < bVx(Math.PI / 3) * 0.5, 'si corrige casi tanto como vos te moves, de frente no se esquiva');
  });

  test('sidewinder: uno, o como mucho DOS por Harrier', () => {
    assert.ok(P9.POR_HARRIER >= 1 && P9.POR_HARRIER <= 2, `la cola carga ${P9.POR_HARRIER}`);
    const spawn = readFileSync(new URL('../src/systems/spawn.js', import.meta.url), 'utf8');
    assert.match(spawn, /aim9: rnd\(\) < AIM9\.FRENTE_P2 \? 2 : 1/, 'el caza de frente tiene que cargar 1 o 2');
    // y lo que se fue, no vuelve: ni rafagas que erran en la cola ni trazadoras en el caza de frente
    const caza = readFileSync(new URL('../src/systems/caza.js', import.meta.url), 'utf8');
    assert.ok(!/function rafaga\(/.test(caza), 'volvio la rafaga que erra en la cola');
    assert.ok(!/gun: 2/.test(spawn), 'volvieron las trazadoras del caza de frente');
  });
  // ---- VARIOS SIDEWINDER EN LA COLA (pedido del autor 1/10): las zonas y el choque entre ellos ----
  /** N misiles de cola, cada uno por su zona, avanzados hasta los avances `us` (sin maniobrar). */
  function salva(us) {
    const b = { x: 0, y: 20, vx: 0, vy: 0, spd: 110, pz: PZ9, maniobra: false, tight: false, boost: false };
    const ms = us.map((_, i) => A9.lanzarCola({ x: i % 2 ? 9 : -9, y: 19, z: 6 }, b, P9, { x: P9.ZONAS[i][0], y: P9.ZONAS[i][1] }));
    ms.forEach((m, i) => { for (let k = 0; k < 4000 && m.u < us[i]; k++) A9.pasoAim9(m, DT9, b); });
    return { b, ms };
  }

  test('varios sidewinder: cada uno viene por su zona y cierra hacia el centro', () => {
    const lejos = salva([0.15, 0.15, 0.15, 0.15]), cerca = salva([0.95, 0.95, 0.95, 0.95]);
    const d = (m, b) => Math.hypot(m.x - b.x, m.y - b.y);
    // lejos estan REPARTIDOS: a los dos lados, y arriba y abajo
    assert.ok(lejos.ms[0].x < lejos.b.x - 2 && lejos.ms[1].x > lejos.b.x + 2, 'los dos primeros tienen que venir uno por cada ala');
    assert.ok(lejos.ms[2].y > lejos.b.y + 2 && lejos.ms[3].y < lejos.b.y - 1, 'el tercero por arriba y el cuarto por abajo');
    // ...y cerca, todos encima
    for (let i = 0; i < 4; i++) assert.ok(d(cerca.ms[i], cerca.b) < d(lejos.ms[i], lejos.b) * 0.35,
      `el misil ${i} no cerro hacia el centro: ${d(lejos.ms[i], lejos.b).toFixed(1)} → ${d(cerca.ms[i], cerca.b).toFixed(1)}`);
  });

  test('varios sidewinder: una maniobra hace chocar a los que vienen cerca, detras y lejos del avion', () => {
    const { b, ms } = salva([0.7, 0.5, 0.2]);
    b.maniobra = true;
    const g = A9.quiebreGrupal(ms, b, P9);
    assert.equal(g.length, 2, 'chocan los dos que vienen cerca; el lejano (0.2) sigue viniendo');
    assert.equal(ms[2].fase, 'guia', 'el que venia lejos no entra al choque');
    const ev = [[], []];
    for (let k = 0; k < 400; k++) g.forEach((m, i) => { if (!m.done) { const e = A9.pasoAim9(m, DT9, b); if (e) ev[i].push(e); } });
    assert.deepEqual(ev, [['choca'], ['choca']], 'cada uno tiene que terminar en un choque, y nada mas');
    assert.ok(Math.hypot(g[0].x - g[1].x, g[0].y - g[1].y, g[0].z - g[1].z) < 0.01, 'tienen que encontrarse en el mismo punto');
    assert.ok(g[0].z < PZ9 - 3, 'el estallido tiene que quedar DETRAS del avion, y no pegado');
    assert.ok(Math.abs(g[0].x - b.x) > 5, '...y corrido de costado: no encima tuyo');
    assert.ok(g[0].tc <= P9.CHOQUE_T + DT9 * 1.5, 'tardaron mas que CHOQUE_T en juntarse');
  });

  test('varios sidewinder: sin maniobra, con uno solo cerca o con todos lejos, nadie choca', () => {
    let s1 = salva([0.7, 0.5]);
    assert.equal(A9.quiebreGrupal(s1.ms, s1.b, P9).length, 0, 'sin maniobra no puede haber choque');
    s1 = salva([0.7, 0.2]); s1.b.maniobra = true;
    assert.equal(A9.quiebreGrupal(s1.ms, s1.b, P9).length, 0, 'con UNO solo cerca no hay con quien chocar: ese sigue de largo');
    assert.equal(A9.pasoAim9(s1.ms[0], DT9, s1.b), 'pierde', 'el que estaba en la zona se pierde como siempre');
    s1 = salva([0.3, 0.2]); s1.b.maniobra = true;
    assert.equal(A9.quiebreGrupal(s1.ms, s1.b, P9).length, 0, 'si todos vienen lejos todavia, la maniobra es temprana y no sirve');
    s1 = salva([0.5, 0.45]); s1.b.maniobra = true;
    assert.equal(A9.quiebreGrupal(s1.ms, s1.b, P9).length, 2, 'con varios, el quiebre sirve a media distancia: es lo que deja que estallen lejos');
  });
}

// ---------- EL REPRODUCTOR Y SUS ARCHIVOS (10/10/2026) ----------
// POR QUE EXISTE ESTA PRUEBA. En dos dias el reproductor se quedo mudo DOS VECES sin que nada
// avisara: una porque la pista se llamaba `Zona rasante.m4a` en el codigo y `zona_rasante.m4a` en
// el disco, y otra porque el autor movio `nadie_vuela_solo.m4a` a `opcionales/`. Las dos veces el
// juego arranco igual, sin error: un `new Audio()` con una ruta que no existe falla en silencio y
// recien se nota jugando, cuando toca esa pista y no suena nada.
//
// La musica NO esta en el repo por capricho del autor —entra y sale, se renombra, se reemplaza—
// asi que la unica defensa posible es esta: que la lista del codigo y la carpeta coincidan.
test('reproductor: cada pista de MUSIC_POOL existe en el disco', () => {
  const audio = readFileSync(new URL('../src/systems/audio.js', import.meta.url), 'utf8');
  const pool = audio.slice(audio.indexOf('const MUSIC_POOL = ['), audio.indexOf('const musPool'));
  const rutas = [...pool.matchAll(/'(\.\.\/assets\/[^']+)'/g)].map(m => m[1]);
  assert.ok(rutas.length >= 3, 'no se pudo leer MUSIC_POOL de systems/audio.js (cambio la forma?)');
  for (const r of rutas) {
    const abs = new URL('../src/' + r, import.meta.url);
    assert.ok(existsSync(abs), `el reproductor pide ${r} y ese archivo no esta en el disco`);
  }
});

// LA PISTA QUE PIDE UNA MISION tiene que existir en el reproductor. Si no, `idxDePista` devuelve
// -1, la mision cae a la pista de campaña y nadie se entera de que perdio SU tema — que es
// justamente lo que "obligatorio" venia a garantizar (hoy: ALAMBRE en M3).
test('misiones: la pista que pide una mision esta en el reproductor', () => {
  const audio = readFileSync(new URL('../src/systems/audio.js', import.meta.url), 'utf8');
  const pool = audio.slice(audio.indexOf('const MUSIC_POOL = ['), audio.indexOf('const musPool'));
  const nombres = [...pool.matchAll(/\[\s*'([a-z0-9_]+)'\s*,/g)].map(m => m[1]);
  const mis = readFileSync(new URL('../src/data/missions.js', import.meta.url), 'utf8');
  const pedidas = [...mis.matchAll(/^\s*musica:\s*'([a-z0-9_]+)'/gm)].map(m => m[1]);
  assert.ok(pedidas.includes('alambre'), 'alguna mision tiene que pedir ALAMBRE (es M3, la del invento)');
  for (const p of pedidas) {
    assert.ok(nombres.includes(p), `una mision pide la pista '${p}' y el reproductor no la tiene`);
  }
});

test('la oleada de los modos sueltos: arranca en 1, sube cada OLEADA.km y topa en MAX con el nivel pleno', () => {
  assert.equal(oleadaDe(0).n, 1); assert.equal(oleadaDe(0).max, false);
  assert.equal(oleadaDe(OLEADA.km * 1.5).n, 2); assert.ok(Math.abs(oleadaDe(OLEADA.km * 1.5).frac - 0.5) < 1e-9);
  assert.equal(oleadaDe(RAMPA.kmPleno).max, true); assert.equal(oleadaDe(RAMPA.kmPleno * 3).n, oleadaDe(RAMPA.kmPleno).n);
});

// ---------- LAS DEFENSAS DEL BUQUE (docs/sistemas/PLAN_DEFENSAS_BUQUE.md, F0, 20/10/2026) ----------
// El armamento real por buque: todo buque que el juego sabe dibujar tiene que saber con que se
// defiende, y todo lo que declara tiene que existir en el catalogo.
{
  const { SISTEMAS, estadoDe, topeCanon, calibreDe } = await import('../src/data/sistemas_buque.js');
  const { ARMAMENTO } = await import('../src/data/armamento.js');
  const { SHIP_CLASS } = await import('../src/data/ships.js');
  const { LIBRO_VUELO } = await import('../src/data/libro_vuelo.js');
  const { MISSIONS: MIS_D } = await import('../src/data/missions.js');

  test('defensas: todo buque de SHIP_CLASS, de las misiones y del libro tiene armamento', () => {
    const nombres = new Set(Object.keys(SHIP_CLASS));
    for (const m of [...MIS_D, ...LIBRO_VUELO]) if (m.goal && m.goal.kind === 'ship' && m.goal.ship) nombres.add(m.goal.ship);
    for (const n of nombres) assert.ok(ARMAMENTO[n], `${n} no tiene entrada en data/armamento.js`);
  });

  test('defensas: cada sistema declarado existe en el catalogo y cae sobre la eslora', () => {
    for (const [n, a] of Object.entries(ARMAMENTO)) {
      for (const s of [...a.sistemas, ...(a.escolta ? a.escolta.sistemas : [])]) {
        assert.ok(SISTEMAS[s.tipo], `${n}: tipo de sistema desconocido '${s.tipo}'`);
        assert.ok(s.u >= 0 && s.u <= 1, `${n}: ${s.tipo} con u fuera de la eslora (${s.u})`);
        assert.ok(s.h > 0 && s.h < 0.4, `${n}: ${s.tipo} sin altura medida o fuera del casco (h ${s.h})`);
      }
      if (a.escolta) assert.ok(a.escolta.lado === 1 || a.escolta.lado === -1, `${n}: la escolta necesita lado ±1`);
    }
  });

  test('defensas (F5): los estados iniciales de cada mision nombran sistemas que su buque tiene', () => {
    for (const m of [...MIS_D, ...LIBRO_VUELO]) {
      for (const ini of m.sistemasIniciales || []) {
        const a = ARMAMENTO[m.goal && m.goal.ship];
        assert.ok(a, `${m.id}: sistemasIniciales en una mision sin buque armado`);
        const lista = ini.escolta ? (a.escolta ? a.escolta.sistemas : []) : a.sistemas;
        assert.ok(lista.some(x => x.tipo === ini.tipo), `${m.id}: ${ini.tipo} no esta en ${ini.escolta ? 'la escolta de ' : ''}${m.goal.ship}`);
        assert.ok(ini.estado === 'danado' || ini.estado === 'fuera', `${m.id}: estado inicial '${ini.estado}'`);
      }
    }
  });

  test('defensas: VIVO → DAÑADO → FUERA por daño acumulado; lo eterno no se apaga', () => {
    assert.equal(estadoDe('seacat_lanz', 0), 'vivo');
    assert.equal(estadoDe('seacat_lanz', SISTEMAS.seacat_lanz.hp * SISTEMAS.seacat_lanz.danado), 'danado');
    assert.equal(estadoDe('seacat_lanz', SISTEMAS.seacat_lanz.hp), 'fuera');
    assert.equal(estadoDe('gpmg', 999), 'vivo');
  });

  test('defensas: el 4,5" con cañon no pasa de DAÑADO (D2: FUERA solo con bomba)', () => {
    assert.equal(estadoDe('canon_45', topeCanon('canon_45')), 'danado');
    assert.equal(topeCanon('oerlikon'), SISTEMAS.oerlikon.hp);
  });

  test('defensas: el 30 mm pega mas que el 20 mm', () => {
    assert.ok(calibreDe('dagger') > calibreDe('sky'));
    assert.equal(calibreDe('avion_que_no_existe'), 1);
  });

  test('defensas (D1): todos los sistemas de un buque juntos valen menos que la bomba que lo hunde', async () => {
    const { BL } = await import('../src/data/blanco.js');
    for (const [n, a] of Object.entries(ARMAMENTO)) {
      const tot = a.sistemas.reduce((s, x) => s + SISTEMAS[x.tipo].pts[0] + SISTEMAS[x.tipo].pts[1], 0);
      assert.ok(tot * 2.5 <= BL.PTS_HUNDIDO, `${n}: los sistemas suman ${tot}, demasiado cerca de la bomba (${BL.PTS_HUNDIDO})`);
    }
  });
}

// ---------- LA MUSICA EN CAPAS (docs/produccion/MUSICA_CAPAS.md, 23/10/2026) ----------
{
  const { intensidadCruda, suavizar, nivelCapa, proximoCompas } = await import('../src/core/intensidad.js');
  const { PISTAS_CAPAS, INTENSIDAD } = await import('../src/data/musica_capas.js');

  test('capas: la intensidad sube con lo que pasa y el climax la clava en 1', () => {
    const calma = intensidadCruda({ estrellas: 0, detection: 0 });
    const radar = intensidadCruda({ estrellas: 2, detection: 0.8, misiles: 2 });
    const buque = intensidadCruda({ estrellas: 2, detection: 0.8, misiles: 2, buqueZ: 300, defensas: 2 });
    assert.ok(calma < 0.15, 'en calma: ' + calma);
    assert.ok(radar > calma && buque > radar, `debe crecer: ${calma} < ${radar} < ${buque}`);
    assert.equal(intensidadCruda({ climax: true }), 1);
    assert.ok(intensidadCruda({ escape: true }) >= INTENSIDAD.escape);
  });

  test('capas: el suavizado entra rapido y se va despacio', () => {
    const sube = suavizar(0, 1, 0.3), baja = suavizar(1, 0, 0.3);
    assert.ok(sube > 1 - baja, `subir (${sube}) tiene que ser mas rapido que bajar (${1 - baja})`);
  });

  test('capas: la rampa de cada capa respeta su piso y su tope', () => {
    const c = { desde: 0.25, hasta: 0.6, min: 0.2 };
    assert.equal(nivelCapa(c, 0), 0.2);
    assert.equal(nivelCapa(c, 1), 1);
    assert.equal(nivelCapa({ siempre: true }, 0), 1);
  });

  test('capas: el proximo compas cae en la grilla', () => {
    // 120 BPM, compas de 4 = 2 s; offset 0,5 → bordes en 0,5 · 2,5 · 4,5…
    assert.ok(Math.abs(proximoCompas(1, 120, 0.5, 4) - 2.5) < 1e-9);
    assert.ok(Math.abs(proximoCompas(2.5, 120, 0.5, 4) - 4.5) < 1e-9);
    assert.equal(proximoCompas(0.1, 120, 0.5, 4), 0.5);
  });

  test('capas: cada stem del catalogo existe en el disco', () => {
    for (const [id, p] of Object.entries(PISTAS_CAPAS)) {
      for (const [n, c] of Object.entries(p.capas)) {
        assert.ok(existsSync(new URL('../assets/music/capas/' + c.archivo, import.meta.url)), `${id}/${n}: falta ${c.archivo}`);
      }
      assert.ok(p.bpm > 40 && p.bpm < 240 && p.dur > 0, `${id}: grilla invalida`);
    }
  });
}

test('los perfiles de avion: el Hercules no hace piruetas ni frenos, el Dagger no las de giro largo, el A-4 todo', () => {
  for (const id of ['cobra', 'tonel', 'barrel', 'breakt', 'mortal']) assert.equal(puedeManiobra('herc', id), false, 'herc ' + id);
  assert.ok(puedeManiobra('herc', 'mask'), 'pegarse al piso no es acrobacia');
  for (const id of ['cobra', 'tonel', 'barrel', 'spin', 'mortal']) assert.ok(puedeManiobra('sky', id), 'sky ' + id);
  assert.equal(puedeManiobra('dagger', 'barrel'), false); assert.ok(puedeManiobra('dagger', 'breakt'));
  assert.ok(perfilDe('herc').rolido < perfilDe('sky').rolido && perfilDe('pucara').rolido > perfilDe('sky').rolido);
  assert.equal(perfilDe('desconocido').rolido, 1, 'sin perfil: el de siempre');
  // las cartas de pirueta, rotas segun el perfil
  assert.ok(motivoRotaP(cartaDeP('splits'), { key: 'herc', sinPiruetas: true }));
  assert.ok(motivoRotaP(cartaDeP('barrel'), { key: 'dagger' }));
  assert.equal(motivoRotaP(cartaDeP('breakt'), { key: 'dagger' }), null);
  // las fallas: con k = 0 no sale ninguna; con k alto, mas
  assert.deepEqual(tirarFallasP({}, () => 0.01, 0), {});
});

// EL DESPEGUE JUGABLE (core/despegue.js, tutorial fase 3): con la pista de siempre (cfg.coast 230), gas a
// fondo levanta con margen; soltarlo dos segundos a mitad de la carrera, o darle a toques, te deja sin pista.
test('el despegue jugable: gas a fondo levanta en un tercio de pista, sin gas se queda sin pista', async () => {
  const { nuevaCarrera, pasoCarrera, enControl } = await import('../src/core/despegue.js');
  const corre = gasDe => {
    const c = nuevaCarrera();
    for (let i = 0; i < 3000 && !c.sinPista && !enControl(c); i++) pasoCarrera(c, 1 / 60, gasDe(c.t), 230);
    return c;
  };
  const fondo = corre(() => true);
  assert.ok(enControl(fondo) && !fondo.sinPista, 'a fondo despega');
  // (6/12: un tercio de la carrera de antes, ~153 m → ~50 m al levantar)
  { const c = nuevaCarrera(); while (!c.aire && c.t < 10) pasoCarrera(c, 1 / 60, true, 230);
    assert.ok(c.dist < 60, `a fondo levanta a los ${Math.round(c.dist)} m: un tercio de los ~153 de antes`); }
  assert.ok(corre(t => t > 4).aire, 'dudar 4 s en la cabecera todavia alcanza');
  assert.ok(corre(() => false).sinPista, 'sin gas no levanta y se queda sin pista');
});

// LA LUZ VERDE NO PROMETE LO QUE LA BOMBA NO ALCANZA (19/11): collision.js borra las bombas que pasan SPAWN_Z, asi
// que con mucha holgura (FACIL) un buque a 600 m no puede dar verde. Antes daba, y la bomba se borraba en el camino.
test('la suelta: con la holgura de FACIL, un buque mas alla del corte de la bomba no da verde', async () => {
  const { resetBlanco, holgura } = await import('../src/core/blanco.js');
  const { BL } = await import('../src/data/blanco.js');
  resetBlanco(true, 'CASCO DE PRÁCTICA', 'log');
  const tope = BL.HOLGURA.facil * 1.4;            // FACIL con la BRP
  assert.equal(holgura(0, 11, 0, 0, 157, 14 + 600, tope, 0), null, 'a 600 m no hay envion que alcance antes del corte');
  assert.notEqual(holgura(0, 11, 0, 0, 157, 14 + 260, tope, 0), null, 'a 260 m si');
});

test('esquive: base por avion, la pirueta suma, hay tope y solo se esquivan disparos', () => {
  const ch = (k, mv) => { const p = perfilDe(k); return chanceEsquive(p.esquive, p.maniobras, mv); };
  assert.ok(ch('pampa', null) > ch('sky', null) && ch('sky', null) > ch('herc', null), 'liviano > A-4 > Hercules');
  assert.ok(ch('sky', 'barrel') > ch('sky', null) + 0.3, 'una pirueta sube bastante');
  assert.ok(ch('mirage', 'jink') < ch('sky', 'jink') + perfilDe('mirage').esquive, 'el rigido le saca menos a la pirueta');
  for (const k of Object.keys(ESQUIVE.PIRUETA)) assert.ok(ch('pampa', k) <= (ESQUIVE.TOPE_NIVEL[COMPLEJIDAD[k]] || ESQUIVE.TOPE), 'tope ' + k);
  assert.ok(esDisparo('death_aa') && esDisparo('death_sidewinder'));
  for (const c of ['death_sea', 'death_bomb', 'death_onda', 'death_palos', 'death_mast']) assert.equal(esDisparo(c), false, c);
});

test('el director: aprieta al que viene sobrado, da respiro al que sufre, y el respiro es un ciclo', () => {
  const dt = 1 / 30, corre = (seg, golpeCada) => {
    director.reiniciar(); let integ = 100, m = 1, respiros = 0, antes = 'sube', min = 9;
    for (let i = 0; i < seg / dt; i++) {
      const t = i * dt;
      if (golpeCada && Math.floor(t) % golpeCada === 0 && Math.floor(t) !== Math.floor(t - dt)) integ = Math.max(10, integ - 10);
      else integ = Math.min(100, integ + 0.05);   // (la chapa se repara de a poco: si no, a 10 deja de haber golpes)
      m = director.paso(dt, { integ, roza: false });
      const f = director.estado().fase; if (f === 'respiro' && antes !== 'respiro') respiros++; antes = f; min = Math.min(min, m);
    }
    return { m, respiros, min };
  };
  const sobrado = corre(120, 0);
  assert.ok(sobrado.m > 1.3 && sobrado.m <= DIRECTOR.MAX + 1e-9, 'sin daño aprieta hasta el tope: ' + sobrado.m);
  const sufre = corre(240, 6);
  assert.ok(sufre.respiros >= 2, 'el que sufre tiene respiros: ' + sufre.respiros);
  assert.ok(sufre.respiros <= 240 / (DIRECTOR.RESPIRO_S + DIRECTOR.ENFRIA_S) + 1, 'pero no vive en respiro');
  assert.ok(sufre.min < 0.5, 'el respiro baja la presion');
});

// (30/11) LA CARA DEL TABLERO: todo avion elegible tiene su piloto en los modos sueltos (en las islas los helicopteros,
// el T-34C y el Skyvan volaban sin cara porque faltaban en data/pilotos_avion.js)
test('pilotos: todo avion tiene su cara en POR LA PATRIA, CICLO y las islas', async () => {
  // las keys se leen del archivo: data/planes.js crea Image al importarse y en node no existe
  const keys = [...new Set([...readFileSync(new URL('../src/data/planes.js', import.meta.url), 'utf8').matchAll(/\bkey: '([a-z0-9_]+)'/g)].map(m => m[1]))];
  const { PILOTOS_AVION } = await import('../src/data/pilotos_avion.js');
  assert.ok(keys.length >= 20, 'no se leyeron los aviones de data/planes.js');
  const sin = keys.filter(k => !PILOTOS_AVION[k]);
  assert.deepEqual(sin, [], 'aviones sin cara: ' + sin.join(', '));
});

// (23/12, el autor: "trata de no repetir y darme variedad")
test('pilotos: dos corridas seguidas nunca tocan con el mismo', async () => {
  const { pilotoDelAvion } = await import('../src/data/pilotos_avion.js');
  for (const k of ['sky', 'dagger']) {
    let antes = null; const vistos = new Set();
    for (let i = 0; i < 200; i++) { const p = pilotoDelAvion(k, 0.1); assert.equal(pilotoDelAvion(k, 5), p, 'cambio en plena corrida'); assert.notEqual(p, antes); vistos.add(p.nombre); antes = p; }
    assert.ok(vistos.size >= 3, k);
  }
});

// (23/12, el autor: "si estan disparando la cara es SERIA, y si ponen turbo o estan apuntando la bomba o estan esquivando tambien")
test('pilotos: tirando, con turbo, apuntando o esquivando, la cara es seria', async () => {
  const { enAccion, caraGesto, GESTOS_ORDEN, ESQUIVA } = await import('../src/data/gestos.js');
  const { PILOTOS_TODOS } = await import('../src/data/pilotos_generales.js');
  const quieto = { t: 50, esquivoT: -9, misilD: Infinity };
  assert.ok(!enAccion(quieto) && !enAccion({ t: 0 }), 'volando tranquilo no');
  for (const x of [{ gatilloAntes: true }, { boost: true }, { apuntaBomba: true }, { apuntaTanque: true }, { misilD: ESQUIVA.MISIL - 1 }, { esquivoT: 49.5 }])
    assert.ok(enAccion({ ...quieto, ...x }), JSON.stringify(x));
  const i = g => GESTOS_ORDEN.indexOf(g);
  for (const g of ['sonrisa', 'euforia', 'pirueta', 'mareado', 'preocupado', 'roto', 'neutro']) assert.ok(i('serio') < i(g), 'serio le gana a ' + g);
  assert.ok(i('golpe') < i('serio'));
  for (const p of PILOTOS_TODOS) for (const g of GESTOS_ORDEN) { const c = caraGesto(p.caras, g);
    if (!c) assert.ok(['pirueta', 'mareado', 'euforia'].includes(g), p.nombre + ' sin ' + g);
    else assert.ok(readFileSync(new URL('../assets/portraits/' + c + '.png', import.meta.url)).length, p.nombre + ' ' + g); }
});

// (30/11, el autor: "rolar aumenta la probabilidad de esquivar? DEBERIA")
test('esquive: rolar suma, mas rapido suma mas, y no se apila con la pirueta', () => {
  const b = perfilDe('sky').esquive;
  assert.ok(chanceEsquive(b, 'agil', null, 1) > chanceEsquive(b, 'agil', null, 0), 'rolar a fondo tiene que esquivar mas que volar derecho');
  assert.ok(chanceEsquive(b, 'agil', null, 1) > chanceEsquive(b, 'agil', null, 0.3), 'rolar rapido esquiva mas que rolar lento');
  assert.ok(chanceEsquive(b, 'pesado', null, 1) < chanceEsquive(b, 'agil', null, 1), 'el pesado le saca menos al rolido');
  near(chanceEsquive(b, 'agil', 'jink', 1), chanceEsquive(b, 'agil', 'jink', 0));   // el jink (0,4) ya le gana al rolido (0,3)
});

// (12/12, data/tuning.js GAS_ZONAS) LA PALANCA CONTINUA: las zonas son bandas (25/50/75), no escalones; turbo en la 3 y la 4
test('gas continuo: se queda en 74 o 76, las zonas son bandas y el turbo va en las dos ultimas zonas', async () => {
  const { pasoMuesca, zonaDe, velMuesca, cargaMuesca, turboEn } = await import('../src/core/muescas.js');
  const r = { throttle: 0 }, dt = 1 / 60, corre = (s, o) => { for (let i = 0; i < Math.round(s / dt); i++) pasoMuesca(r, dt, { barreS: 1, ...o }); };
  corre(0.1, { sube: true }); corre(0.5, {});
  near(r.throttle, 0.1, 0.01); assert.ok(Math.abs(r.throttle - 0.25) > 0.1, 'un toque no salta a la zona siguiente');
  r.throttle = 0.74; corre(0.5, {}); near(r.throttle, 0.74); r.throttle = 0.76; corre(0.5, {}); near(r.throttle, 0.76);
  corre(2, { sube: true }); near(r.throttle, 1); corre(2, { baja: true }); near(r.throttle, 0);
  corre(1, { sube: true, sinSubir: true }); near(r.throttle, 0);
  assert.deepEqual([0, 0.1, 0.25, 0.26, 0.5, 0.74, 0.76, 1].map(zonaDe), [0, 1, 1, 2, 2, 3, 4, 4]);
  assert.ok(!turboEn(0.25) && !turboEn(0.5) && turboEn(0.51) && turboEn(0.75) && turboEn(1), 'turbo en las zonas 3 y 4');
  const V = [0, 0.25, 0.5, 0.75, 1].map(velMuesca);
  assert.ok(V[4] / V[3] > V[3] / V[2] && V[4] / V[3] > 1.3, 'la 4 se separa mas que las otras: ' + V.join(' '));
  assert.ok(velMuesca(0.74) < velMuesca(0.76), 'la velocidad sigue a la aguja, sin escalones');
  assert.ok(cargaMuesca(1) > cargaMuesca(2) && cargaMuesca(2) > cargaMuesca(3) && cargaMuesca(3) > 0 && cargaMuesca(4) === 0, 'la carga baja y en la 4 no hay');
});

// (12/12) EL ESQUIVE CON LA VELOCIDAD: proporcional a la velocidad, y la pirueta lo multiplica
test('esquive: crece con la velocidad y la pirueta lo multiplica', () => {
  const b = perfilDe('sky').esquive;
  const z1 = chanceEsquive(b, 'agil', null, 0, 0.5), z4 = chanceEsquive(b, 'agil', null, 0, 1.08);
  near(z4 / z1, 1.08 / 0.5);
  assert.ok(chanceEsquive(b, 'agil', 'mortal', 0, 0.5) > z1 * 1.8, 'la pirueta multiplica');
  assert.ok(chanceEsquive(b, 'agil', 'mortal', 0, 1.6) <= ESQUIVE.TOPE_NIVEL[COMPLEJIDAD.mortal] + 1e-9, 'tope (el de su nivel)');
  // (18/12) LA ESCALA: cada nivel da mas que el anterior (bono, tope y romper la guia) y ninguno llega a invulnerable
  for (let n = 1; n < ESQUIVE_NIVEL.length; n++) {
    assert.ok(ESQUIVE_NIVEL[n] > ESQUIVE_NIVEL[n - 1] && ESQUIVE.TOPE_NIVEL[n] >= ESQUIVE.TOPE_NIVEL[n - 1], 'sube el nivel ' + n);
    assert.ok(ESQUIVE.TOPE_NIVEL[n] < 0.9 && ESQUIVE_NIVEL[n] < 0.7, 'nunca invulnerable, nivel ' + n);
    assert.ok(NIVEL_NOMBRE[n], 'nombre del nivel ' + n);
  }
  for (const [id, n] of Object.entries(COMPLEJIDAD)) assert.ok(n >= 1 && n < ESQUIVE_NIVEL.length && ESQUIVE.PIRUETA[id] === ESQUIVE_NIVEL[n], 'nivel de ' + id);
});

// ---------- LAS RAFAGAS DE COSTADO (13/12, el autor: "el viento es insoportable"; core/rafagas.js) ----------
import { rafagasNuevo as rafNuevoU, rafagasPaso as rafPasoU, rafagaAltura as rafAltU } from '../src/core/rafagas.js';
import { RAFAGAS as RAF_U, MIRA_MANDA as MIRA_RAF_U } from '../src/data/tuning.js';
test('rafagas: episodios sueltos, tope menor que la MIRA y calma al ras', () => {
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const st = rafNuevoU(); let pico = 0, ep = 0, prev = 0, sopla = 0; const dt = 1 / 60, dur = 600;
  for (let i = 0; i < dur / dt; i++) {
    const r = rafPasoU(st, dt, 1, 200, rnd);
    pico = Math.max(pico, Math.abs(r.ax)); const a = r.act > 0.05 ? 1 : 0; if (a && !prev) ep++; prev = a; sopla += a * dt;
  }
  assert.ok(pico <= RAF_U.EMPUJE + 1e-9 && pico < MIRA_RAF_U.ACEL, `pico ${pico}`);
  assert.ok(ep / (dur / 60) >= 3 && ep / (dur / 60) <= 6, `rafagas por minuto ${ep / (dur / 60)}`);
  assert.ok(sopla / dur < 0.25, `sopla ${sopla / dur}`);
  near(rafAltU(5), RAF_U.RAS.K); near(rafAltU(RAF_U.RAS.LLENO), 1); assert.ok(rafAltU(40) > RAF_U.RAS.K && rafAltU(40) < 1);
});

test('el REGALO DEL PERU: los Mirage maniobran, tiran con el DEFA, se mueren con la tabla del jugador y la carta termina', async () => {
  const P = await import('../src/systems/peru.js');
  const { DMG } = await import('../src/core/damage.js');
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const plane = { x: 0, y: 4 }, obstacles = [], missiles = [], bullets = [], muertes = [];
  const mundo = { plane, obstacles, missiles, bullets, spd: 60, piso: () => 0, explota: (x, y, z, c) => muertes.push(c) };
  const r = P.crearPeru(plane, rnd), dt = 1 / 60;
  // un AA en tu carril: alguno se le alinea y le tira (balas del DEFA, daño 1,6)
  obstacles.push({ type: 'aa', x: 3, y: 1.8, h: 4.4, hp: 3, z: 160, done: false });
  let xs = new Set(), tiros = 0, roló = false;
  for (let f = 0; f < 6 * 60; f++) {
    for (const o of obstacles) o.z -= 60 * dt;
    tiros += P.pasoPeru(r, dt, mundo, rnd);
    for (const a of r.mir) { xs.add(Math.round(a.x)); if (a.tonel > 0) roló = true; }
    obstacles.splice(0, obstacles.length, ...obstacles.filter(o => o.z > -20));
  }
  assert.ok(tiros > 0 && bullets.every(b => b.dano === 1.6 && b.compa), 'le tira al AA con el DEFA');
  assert.ok(xs.size > 4, 'no vuela un recorrido fijo: se mueve de costado');
  // la tabla del jugador: tres misiles (45) lo voltean, la cruz llega con el tercero
  const a = r.mir[0];
  P.golpear(r, a, 'death_missile', mundo); P.golpear(r, a, 'death_missile', mundo);
  assert.equal(a.hp, 100 - 2 * DMG.death_missile); assert.ok(a.vivo);
  P.golpear(r, a, 'death_missile', mundo);
  assert.ok(!a.vivo && a.cebo.z === 9999, 'cae y suelta a los misiles que iban contra el');
  // chocar mata de una (no esta en la tabla)
  P.golpear(r, r.mir[1], 'death_choque_peru', mundo);
  assert.equal(muertes.length, 2);
  // caidos los dos, la carta termina: deja de defender y, terminada la caida, se cierra
  P.pasoPeru(r, dt, mundo, rnd);
  assert.ok(!P.peruDefiende(r));
  for (let f = 0; f < 4 * 60; f++) P.pasoPeru(r, dt, mundo, rnd);
  assert.ok(P.peruTermino(r));
});

test('el cañon de cada avion: el A-4 tira lo de siempre y las cartas de la escuadrilla multiplican la base', async () => {
  // (18/12, el autor via DEMO: numeros de juego, solo calor, el 30 mm pega mas tambien contra aviones, cartas por escuadrilla)
  const { CANONES, canonDe } = await import('../src/data/canones.js');
  const { METRALLAS, CINTAS } = await import('../src/data/tuning.js');
  const cad = (k, m) => METRALLAS[m].cad * canonDe(k).cad / METRALLAS[1].cad, cin = (k, c) => CINTAS[c] * canonDe(k).cinta / CINTAS[1];
  for (const k of ['sky', 'a4c', 'a4q']) for (const m of [1, 2, 3]) assert.equal(cad(k, m), METRALLAS[m].cad, `${k}: la metralla ${m} cambio`);
  for (const c of [1, 2, 3]) assert.equal(cin('sky', c), CINTAS[c], `A-4: la cinta ${c} cambio`);
  assert.equal(canonDe('neptune'), CANONES.colt20, 'el que gana el cañon con la carta lleva el generico de siempre');
  for (const k of ['dagger', 'mirage', 'supere', 'mb339', 'pampa']) assert.ok(canonDe(k).dano > 1 && canonDe(k).cal === 30, `${k}: 30 mm que pega mas`);
  assert.ok(cad('dagger', 2) < cad('sky', 2) && cad('dagger', 2) / cad('dagger', 1) === 2, 'la PLATA multiplica: en el Dagger dobla su base');
  for (const t of Object.values(CANONES)) assert.equal(t.municion, null, 'sin municion: el limite es el calor');
});

// LOS LOGROS DE STEAM (18/12/2026, data/logros.js; docs/proyecto/PLAN_LOGROS_STEAM.md)
test('logros: API names unicos y validos, bajo el tope de Steam, y cada estampita ligada existe', async () => {
  const { LOGROS, apiDe, logrosGanados, AVIONES_LOGRO } = await import('../src/data/logros.js');
  assert.ok(LOGROS.length <= 100, 'Steam deja 100 logros a una app nueva: hay ' + LOGROS.length);
  const apis = LOGROS.map(l => l.api);
  assert.equal(new Set(apis).size, apis.length, 'API names repetidos');
  for (const l of LOGROS) {
    assert.match(l.api, /^[A-Z0-9_]+$/, 'API name raro: ' + l.api);
    assert.ok(l.desc && l.desc.es && l.desc.en, 'sin descripcion ES/EN: ' + l.api);
    assert.ok(!!l.estampita !== !!l.regla, 'o estampita o regla: ' + l.api);
    if (l.regla) assert.ok(l.name && l.name.es && l.name.en, 'suelto sin nombre ES/EN: ' + l.api);
    assert.ok(!/\b[A-Z] ?\/|ESPACIO|SPACE|\bL1\b|\bR1\b/.test(l.desc.es + ' ' + l.desc.en), 'la descripcion nombra teclas: ' + l.api);
  }
  // (data/album.js y data/planes.js crean Image al importarse: los ids se leen del archivo)
  const album = readFileSync(new URL('../src/data/album.js', import.meta.url), 'utf8');
  const temas = new Set([...album.slice(0, album.indexOf('export const temaDe')).matchAll(/\{ id: '([a-z0-9_]+)'/g)].map(m => m[1]));
  const planes = new Set([...readFileSync(new URL('../src/data/planes.js', import.meta.url), 'utf8').matchAll(/\bkey: '([a-z0-9_]+)'/g)].map(m => m[1]));
  for (const l of LOGROS.filter(x => x.estampita && !x.estampita.includes(':'))) assert.ok(temas.has(l.estampita), 'no hay tema ' + l.estampita);
  for (const k of AVIONES_LOGRO) assert.ok(planes.has(k), 'no hay avion ' + k);
  assert.equal(apiDe('buque:HMS SHEFFIELD'), 'BUQUE_HMS_SHEFFIELD');
  // las reglas, sobre un album de juguete
  const A = [{ id: 'rasante', cat: 'temas' }, { id: 'fauna:orca', cat: 'fauna' }, { id: 'fauna:lobo', cat: 'fauna' },
    { id: 'splits', cat: 'cartas' }, { id: 'loyo', cat: 'cartas' }, { id: 'canon', cat: 'cartas', nivel: 0 }, { id: 'metralla3', cat: 'cartas', nivel: 2 }];
  const g = v => logrosGanados(new Set(v), A);
  assert.deepEqual(g([]), []);
  assert.ok(g(['rasante']).includes('RASANTE'));
  assert.ok(!g(['fauna:orca']).includes('FAUNA_TODA') && g(['fauna:orca', 'fauna:lobo']).includes('FAUNA_TODA'));
  assert.ok(!g(['splits']).includes('MANIOBRAS_TODAS') && g(['splits', 'loyo']).includes('MANIOBRAS_TODAS'), 'todas las maniobras, no una');
  assert.ok(!g(['canon']).includes('CARTA_ORO') && g(['metralla3']).includes('CARTA_ORO'));
  assert.ok(g(['rasante', 'fauna:orca', 'fauna:lobo', 'splits']).includes('ALBUM_MITAD') && !g(['rasante', 'splits']).includes('ALBUM_MITAD'));
});

// LOS 19 DEL LANZAMIENTO (23/12/2026, data/logros_lanzamiento.js + systems/logros_cuentas.js)
const conGuardado = async f => {
  const d = Object.getOwnPropertyDescriptor(globalThis, 'localStorage'), m = new Map(), ls = { escrito: 0, getItem: k => (m.has(k) ? m.get(k) : null), setItem(k, v) { this.escrito++; m.set(k, String(v)); } };
  Object.defineProperty(globalThis, 'localStorage', { value: ls, configurable: true, writable: true });
  const c = await import('../src/systems/logros_cuentas.js'); c.releer();
  try { await f(c, ls, m); } finally { if (d) Object.defineProperty(globalThis, 'localStorage', d); else delete globalThis.localStorage; }
};
test('logros del lanzamiento: son los 19, cada uno con una sola condicion y los textos cargados en Steamworks', async () => {
  const { LANZAMIENTO } = await import('../src/data/logros_lanzamiento.js'), { SUELTOS } = await import('../src/data/logros.js');
  assert.equal(LANZAMIENTO.length, 19); assert.equal(new Set(LANZAMIENTO.map(l => l.api)).size, 19);
  for (const l of LANZAMIENTO) {
    assert.equal([l.vista, l.regla, l.cuenta].filter(Boolean).length, 1, l.api);
    if (l.regla) assert.ok(SUELTOS.some(s => s.api === l.api), 'sin regla en data/logros.js: ' + l.api);
    if (l.cuenta) assert.ok(l.meta >= 1, l.api);
  }
  assert.deepEqual(LANZAMIENTO.filter(l => l.oculto).map(l => l.api), ['QUE_TOCASTE', 'CABINA_HARRIER', 'EYECCION']);
  const csv = new URL('../steam/logros_lanzamiento/BORRADOR-5176190-achievements-localization.csv', import.meta.url);
  if (!existsSync(csv)) return;
  const filas = readFileSync(csv, 'utf8').trim().split(/\r?\n/).slice(1).map(x => (x.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map(c => c.replace(/,$/, '').replace(/^"|"$/g, '').replace(/""/g, '"')));
  assert.equal(filas.length, 38);
  for (const [api, campo, en, es] of filas) {
    const l = LANZAMIENTO.find(x => x.api === api); assert.ok(l, 'en el CSV y no en el juego: ' + api);
    assert.deepEqual(campo === 'name' ? l.name : l.desc, { es, en }, api + ' ' + campo);
  }
});
test('logros del lanzamiento: uno menos no lo da, el justo si, y avisa una sola vez', async () => {
  const { LANZAMIENTO, ganadosLanzamiento } = await import('../src/data/logros_lanzamiento.js');
  const da = (c, api) => ganadosLanzamiento(c.leer(), new Set(), []).includes(api);
  for (const l of LANZAMIENTO.filter(x => x.cuenta)) await conGuardado(c => {
    const uno = l.cuenta === 'hielo' ? i => c.distinto('hielo', 'avion' + i) : l.cuenta === 'pazSegs' ? () => c.tiempo('pazSegs', 1) : () => c.sumar(l.cuenta);
    for (let i = 1; i < l.meta; i++) assert.equal(uno(i), false, l.api + ' antes de tiempo');
    assert.equal(da(c, l.api), false, l.api + ' con uno menos');
    assert.equal(uno(l.meta), true, l.api + ' al llegar'); assert.ok(da(c, l.api), l.api);
    assert.equal(uno(l.meta + 1), false, l.api + ' avisa dos veces'); assert.ok(da(c, l.api));
    assert.deepEqual(ganadosLanzamiento(c.leer(), new Set(), []), [l.api], 'da otro ademas de ' + l.api);
  });
});
test('logros del lanzamiento: las estampitas no los dan, salvo los que dicen eso', async () => {
  const { ganadosLanzamiento } = await import('../src/data/logros_lanzamiento.js');
  const g = v => ganadosLanzamiento({}, new Set(v), [{ id: 'metralla2', cat: 'cartas', nivel: 1 }, { id: 'metralla3', cat: 'cartas', nivel: 2 }, { id: 'splits', cat: 'cartas' }, { id: 'loyo', cat: 'cartas' },
    { id: 'fauna:orca', cat: 'fauna' }, { id: 'fauna:lobo', cat: 'fauna' }, ...Array.from({ length: 25 }, (_, i) => ({ id: 'c' + i, cat: 'cartas' }))]);
  assert.deepEqual(g(['rasante', 'est:tanques', 'misil_exocet', 'salitre', 'frio', 'chancha', 'eyeccion', 'chafitas1', 'salto', 'mision:r1']), []);
  assert.deepEqual(g(['cabina_a4', 'mision:r5', 'cabina_harrier']), ['CABINA_A4', 'MISION_R5', 'CABINA_HARRIER']);
  assert.deepEqual(g(['metralla2']), []); assert.deepEqual(g(['metralla3']), ['CARTA_ORO']);
  assert.deepEqual(g(['splits']), []); assert.deepEqual(g(['splits', 'loyo']), ['MANIOBRAS_TODAS']);
  assert.deepEqual(g(['fauna:orca']), []); assert.deepEqual(g(['fauna:orca', 'fauna:lobo']), ['FAUNA_TODA']);
  const c = n => Array.from({ length: n }, (_, i) => 'c' + i); assert.deepEqual(g(c(24)), []); assert.deepEqual(g(c(25)), ['CARTAS_25']);
});
test('logros del lanzamiento: queda guardado, lo de antes se toma una vez, y el tiempo no escribe por cuadro', () => conGuardado((c, ls) => {
  c.sembrar({ eyecciones: 19, tanques: 1, pazSegs: 900 }); c.sembrar({ eyecciones: 50 });
  assert.equal(c.leer().eyecciones, 19); assert.equal(c.sumar('eyecciones'), true);
  c.distinto('hielo', 'sky'); let n = ls.escrito; c.distinto('hielo', 'sky'); assert.equal(ls.escrito, n, 'el mismo avion no suma ni escribe');
  for (let i = 0; i < 60 * 25; i++) c.tiempo('pazSegs', 1 / 60);
  assert.ok(ls.escrito - n <= 2, 'escribio ' + (ls.escrito - n) + ' veces en 25 s'); c.guardar(); n = ls.escrito; c.guardar(); assert.equal(ls.escrito, n);
  const e = c.releer(); assert.ok(Math.abs(e.pazSegs - 925) < 0.01); assert.deepEqual(e.hielo, ['sky']); assert.equal(e.eyecciones, 20);
}));

// LAS ESTAMPITAS (21/12/2026, data/album_lista.js + systems/album_hechos.js)
test('album: la lista combinada, sus dibujos y lo que se gana volando', async () => {
  const { NUEVAS, ORDEN_GUERRA, DIBUJO_TEMA, DE_TEMA, MISIONES_ALBUM, DIBUJO_BUQUE } = await import('../src/data/album_lista.js');
  const { LEE } = await import('../src/data/cartas_lee.js');
  const { ICONOS } = await import('../src/data/iconos_cartas.js');
  const fuente = readFileSync(new URL('../src/data/album.js', import.meta.url), 'utf8');
  const temas = [...fuente.slice(0, fuente.indexOf('export const temaDe')).matchAll(/\{ id: '([a-z0-9_]+)'/g)].map(m => m[1]);
  const orden = ORDEN_GUERRA.map(k => k.replace(':', ''));
  assert.equal(new Set(orden).size, orden.length, 'estampitas repetidas');
  assert.deepEqual(ORDEN_GUERRA.filter(k => k[0] === ':').map(k => k.slice(1)).sort(), [...temas].sort(), 'todos los temas de siempre siguen');
  assert.deepEqual(ORDEN_GUERRA.filter(k => k[0] !== ':').sort(), Object.keys(NUEVAS).sort(), 'cada nueva, en el orden');
  assert.equal(MISIONES_ALBUM.length, 18, 'las 18 misiones del libro');
  // el album se tiene que poder llenar: lo que no se puede volar hoy es PRÓXIMAMENTE y no cuenta (el candado del selector y el album, la misma lista)
  const { AVIONES_ABIERTOS, AVIONES_ALBUM } = await import('../src/data/album_lista.js');
  assert.ok(AVIONES_ABIERTOS.every(k => AVIONES_ALBUM.includes(k)), 'un avion abierto sin estampita');
  assert.match(readFileSync(new URL('../src/game.js', import.meta.url), 'utf8'), /FULL_PATRIA_CICLO = AVIONES_ABIERTOS;/);
  for (const [k, n] of Object.entries(NUEVAS)) {
    assert.ok(n.name && (n.que || (LEE[n.lee] || {}).que) && (n.historia || (LEE[n.lee] || {}).historia), 'sin texto: ' + k);
    if (n.lee) assert.ok(LEE[n.lee], 'sin lectura: ' + n.lee);
    if (n.arte) assert.ok(ICONOS.includes(n.arte), 'sin icono: ' + n.arte);
  }
  for (const d of [...Object.values(NUEVAS), ...Object.values(DIBUJO_TEMA), ...Object.values(DIBUJO_BUQUE), ...MISIONES_ALBUM.map(m => m.dibujo)]) {
    const f = d.foto || (d.sprite && d.sprite.src + '.png');
    if (f) assert.ok(existsSync(new URL('../assets/' + f, import.meta.url)), 'falta el dibujo ' + f);
  }
  // una carta vieja no la cuentan dos estampitas
  const de = [...Object.values(NUEVAS).flatMap(n => n.de), ...Object.values(DE_TEMA).flat()];
  assert.equal(new Set(de).size, de.length, 'una carta vieja va a dos estampitas');
  // lo que se gana: un cuadro del vuelo adentro, los ids afuera
  const H = await import('../src/systems/album_hechos.js');
  const p = (o, dt = 0.016) => H.paso({ dist: 0, msl: 3, chapitas: 2, chapitasMax: 2, det: 0, visto: false, conRadar: true, ...o }, dt);
  H.reset(); H.ponerClases([]);
  assert.deepEqual(p({}), [], 'volar derecho no da nada');
  assert.deepEqual(p({ msl: 2 }), []); assert.deepEqual(p({ msl: 1 }), ['est:soporte'], 'dos bombas soltadas');
  H.reset(); p({}); p({ chapitas: 1 }); assert.deepEqual(p({ chapitas: 0 }), ['est:chafitas']);
  H.reset(); const m = { tipo: 'aim9' };
  assert.deepEqual(p({ enganados: [m] }), ['est:bengalas']); assert.deepEqual(p({ enganados: [m] }), [], 'el mismo misil, una vez');
  assert.deepEqual(p({ enganados: [{ tipo: 'dart' }] }), ['est:fideos']);
  assert.deepEqual(p({ overheat: true, trabado: true }), ['est:colt']); assert.deepEqual(p({ overheat: true }), ['est:metralla']);
  H.reset(); p({ det: 0.7 }); assert.deepEqual(p({ det: 0 }), ['est:guerraElec'], 'te vieron y los perdiste');
  H.reset(); assert.deepEqual(p({ hundido: true, bomba: 'brp' }), ['est:brp', 'est:tampoco']); assert.deepEqual(p({ hundido: true, bomba: 'brp' }), []);
  H.reset(); p({ visto: true }); assert.ok(!p({ hundido: true }).includes('est:tampoco'), 'te vieron');
  p({}); assert.ok(p({ hundido: true }).includes('est:tampoco'), 'el buque siguiente es otra llegada');
  H.reset(); assert.ok(!p({ hundido: true, conRadar: false }).includes('est:tampoco'), 'sin radar en la mision no vale');
  assert.deepEqual(p({ hundido: false }), []); assert.deepEqual(p({ hundido: true, itb: true, visto: true }), ['est:itb']);
  H.reset(); p({ visto: true, clase: 't42' }); p({ visto: true, clase: 't21' }); assert.ok(p({ visto: true, clase: 'inv' }).includes('est:tracker'));
  H.reset(); H.ponerClases([]); assert.deepEqual(p({ arriba: true }, 59), []); assert.deepEqual(p({ arriba: true }, 2), ['est:mirage']);
});
// (fin de LAS ESTAMPITAS)

// LOS COMBOS NO SE PISAN (18/12): `npm run maniobras` mira la gramatica de los de una mano; este recorre TOQUE POR TOQUE todos
// —tambien los de CUALQUIER MANO (tonel, barril, G SOSTENIDA), con las dos manos mezcladas— como el detector de
// core/input.js: en cada toque prueba los sufijos del mas largo al mas corto. Nada puede dispararse antes del ultimo toque,
// y el ultimo tiene que dar esa maniobra. `uu` / `dd` quedan afuera: solo valen con el ascenso o el descenso en el aire
test('combos: ninguno se dispara a mitad de camino de otro, con cualquier mano', () => {
  const src = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  const i1 = src.indexOf('switch (seq.toLowerCase())'), i2 = src.indexOf('switch (seq) {', i1), i3 = src.indexOf('launchMissile:', i2);
  assert.ok(i1 > 0 && i2 > i1 && i3 > i2, 'el dispatcher de combos en game.js');
  const leer = t => [...t.matchAll(/case '([lrudLRUD]{2,})'/g)].map(m => m[1]);
  const libres = leer(src.slice(i1, i2)).filter(c => c !== 'uu' && c !== 'dd'), fijos = leer(src.slice(i2, i3));
  const max = +/COMBO_MAX = (\d+)/.exec(readFileSync(new URL('../src/core/input.js', import.meta.url), 'utf8'))[1];
  assert.ok(libres.includes('ururr') && libres.includes('ulull') && libres.includes('rr') && fijos.length >= 12, 'se leyeron los combos');
  const cual = s => libres.includes(s.toLowerCase()) ? s.toLowerCase() : fijos.includes(s) ? s : null;
  const tocar = seq => { for (let k = 2; k <= seq.length; k++) for (let n = Math.min(k, max); n >= 2; n--) { const c = cual(seq.slice(k - n, k)); if (c) return { c, k }; } return null; };
  const manos = s => Array.from({ length: 1 << s.length }, (_, b) => [...s].map((c, i) => b >> i & 1 ? c.toUpperCase() : c).join(''));
  for (const c of libres) for (const s of manos(c)) assert.deepEqual(tocar(s), { c, k: c.length }, `${s} tiene que dar ${c}`);
  for (const c of fijos) assert.deepEqual(tocar(c), { c, k: c.length }, `${c} completo`);
});

// VOLAR CON EL STICK NO PIDE PIRUETAS (23/12, el autor: "el joystick de XBOX tiene MUCHISIMA sensibilidad, moverse con el L a los
// costados hace piruetas casi siempre"): core/toque_stick.js con trazas de los ejes a 60 lecturas por segundo
test('stick: volar, corregir y temblar no dan toques seguidos; el golpe a proposito si', async () => {
  const { crearToqueStick } = await import('../src/core/toque_stick.js');
  const toques = (f, dur, zona) => { const g = crearToqueStick(); let s = ''; for (let i = 0; i < dur * 60; i++) s += g.lee(...f(i / 60), zona).join(''); return s; };
  let sem = 5; const tiembla = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return (sem / 4294967296 - 0.5) * 0.12; };
  const golpe = (t, t0) => Math.max(0, Math.min(1, (t - t0) / 0.04, (t0 + 0.15 - t) / 0.04));   // ida, tope y vuelta en 0,15 s
  for (const zona of [0.2, 0.35, 0.5]) {
    assert.equal(toques(t => [0.65 * Math.sin(t * 12.57), 0.2 * Math.sin(t * 3)], 6, zona), '', `zona ${zona}: el zigzag de volar`);
    assert.equal(toques(t => [0.4 + 0.25 * Math.sin(t * 31.4), 0], 6, zona), '', `zona ${zona}: las correcciones chicas`);
    for (const c of [zona, 0.35]) for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1]])
      assert.equal(toques(() => [x * (c + tiembla()), y * (c + tiembla())], 6, zona), '', `zona ${zona}: el temblor en ${c}`);
    assert.ok(toques(() => [0.8 + tiembla(), 0], 6, zona).length <= 1, `zona ${zona}: temblar afuera es un solo toque`);
    for (const [x, y, d] of [[1, 0, 'r'], [-1, 0, 'l'], [0, 1, 'd'], [0, -1, 'u'], [0.94, 0.34, 'r'], [-0.94, -0.34, 'l']])
      assert.equal(toques(t => { const a = golpe(t, 0.1) + golpe(t, 0.3); return [x * a, y * a]; }, 0.8, zona), d + d, `zona ${zona}: el doble golpe a ${d}`);
    assert.equal(toques(t => { const a = Math.PI / 2 - Math.min(1, t / 0.6) * 1.5 * Math.PI; return [Math.cos(a), Math.sin(a)]; }, 0.7, zona), 'drul', `zona ${zona}: la O del TONEL BARRIL por el borde`);
  }
});

// LAS VOCES DE LOS PILOTOS (19/12): las reglas de core/voces.js, con una partida larga al azar (sorteo con semilla)
test('voces: nunca dos a la vez, 2 a 6 s de descanso, sin repetir, calladas escondido y sin compañero', async () => {
  const { crearVoces, grupoRelevo, cayoAlguien } = await import('../src/core/voces.js');
  const { VOCES, DURA, GRUPOS, PRIORIDAD } = await import('../src/data/voces.js');
  const semilla = s => () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const rnd = semilla(7), v = crearVoces(semilla(3)), dt = 1 / 60, dichas = [];
  for (let n = 0; n < 60 * 60 * 60; n++) {
    const tipos = PRIORIDAD.filter(() => rnd() < 0.02);
    for (const e of tipos) v.evento(e, rnd() < 0.5 ? 'death_seadart' : 'death_sea');
    const k = v.paso(dt, { oculto: false, callado: false, aviones: 4 });
    if (k) dichas.push({ k, t: n * dt, tipos });
  }
  assert.ok(dichas.length > 300);
  const huecos = [];
  for (let i = 1; i < dichas.length; i++) {
    const h = dichas[i].t - (dichas[i - 1].t + DURA[dichas[i - 1].k]); huecos.push(h);
    assert.ok(h >= VOCES.DESCANSO[0] - 0.02, `descanso de ${h}`);
    assert.notEqual(dichas[i].k, dichas[i - 1].k, 'dos veces la misma');
  }
  assert.ok(Math.min(...huecos) < 3 && Math.max(...huecos) > 5, 'el descanso varia');
  for (const d of dichas) if (d.tipos.includes('relevo')) assert.ok(!/woho|bien_pibe|dio_perfecto/.test(d.k), 'con un relevo habla el relevo');
  // sin repetir tampoco dentro del grupo, aunque en el medio hable otro
  const w = dichas.filter(d => /woho/.test(d.k)); for (let i = 1; i < w.length; i++) assert.notEqual(w[i].k, w[i - 1].k);
  const prueba = (tipo, c, causa) => { let n = 0; for (let s = 1; s < 60; s++) { const x = crearVoces(semilla(s)); x.evento(tipo, causa); if (x.paso(dt, { oculto: false, callado: false, aviones: 4, ...c })) n++; assert.equal(x.paso(dt, { oculto: false, callado: false, aviones: 4 }), null, 'la que no salio no espera'); } return n; };
  for (const tipo of PRIORIDAD) {
    assert.equal(prueba(tipo, { oculto: true }, 'death_sea'), 0, `${tipo}: escondido, silencio`);
    assert.equal(prueba(tipo, { callado: true }, 'death_sea'), 0);
  }
  assert.equal(prueba('buque', { aviones: 1 }), 0, 'el ultimo avion no tiene quien lo festeje');
  assert.ok(prueba('buque', { aviones: 2 }) > 0 && prueba('relevo', { aviones: 1 }, 'death_sea') > 0);
  assert.equal(grupoRelevo('death_seadart'), 'misil'); assert.equal(grupoRelevo('death_gunfire'), 'bala');
  assert.equal(grupoRelevo('death_palos'), 'choque'); assert.equal(grupoRelevo('death_seco'), 'fuel');
  assert.ok(cayoAlguien({ cause: 'death_sea' }) && cayoAlguien({ cause: 'death_seco', spent: 'seco' }));
  assert.ok(!cayoAlguien({ cambio: true }) && !cayoAlguien({ cause: 'death_fallo_blanco', spent: 'suelta' }));
  for (const g of Object.values(GRUPOS)) for (const k of Object.keys(g)) assert.ok(DURA[k] && existsSync(new URL(`../assets/sfx/audios/pilots/${k}.wav`, import.meta.url)), k);
});

// EL DIBUJO DE CADA PIRUETA LANZA ESA PIRUETA (19/12, el autor via DEMO: el menu dibujaba todo con la mano derecha y la mayoria sale
// con la izquierda). Se toma lo que dibuja render/glifos.js, se lo pasa por las teclas (core/input.js) o los sticks, y el
// dispatcher de game.js tiene que lanzar la misma — en joystick y en teclado, con la derecha en las flechas y en el mouse
test('piruetas: lo que dibuja el menu es lo que hay que apretar', async () => {
  const { COMBO, MOVES, CUALQUIER_MANO, comboDe } = await import('../src/data/moves.js');
  await import('./shim_dom.mjs'); const { comboGlifos } = await import('../src/render/glifos.js');
  const game = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8'), input = readFileSync(new URL('../src/core/input.js', import.meta.url), 'utf8');
  const i1 = game.indexOf('switch (seq.toLowerCase())'), i2 = game.indexOf('switch (seq) {', i1), i3 = game.indexOf('launchMissile:', i2);
  const leer = t => Object.fromEntries([...t.matchAll(/case '([lrudLRUD]{3,5}|rr|ll)': (?:return )?(?:startRoll|.*?startMove\('(\w+)')/g)].map(m => [m[1], m[2] || 'tonel']));
  const libres = leer(game.slice(i1, i2)), fijos = leer(game.slice(i2, i3)), lanza = s => libres[s.toLowerCase()] || fijos[s] || null;
  const tabla = n => Object.fromEntries([...new RegExp(`const ${n} = \\{([\\s\\S]*?)\\n?\\};`).exec(input)[1].matchAll(/(\w+): '(\w+)'/g)].map(m => [m[1], m[2]]));
  const TOK = tabla('TAPTOK'), FIJAS = tabla('KEYMAP'), FLECHAS = tabla('ARROW_STICK'), QE = tabla('KEYMAP_LIBRE');
  const NOM = { '←': 'ArrowLeft', '→': 'ArrowRight', '↑': 'ArrowUp', '↓': 'ArrowDown' };
  const toque = (g, mouse) => {
    if (g.k === 'stick') { const d = g.dirs[0]; return g.lado === 'L' ? d : d.toUpperCase(); }
    const c = NOM[g.t] || 'Key' + g.t;   // (tocar una flecha devuelve la derecha al teclado: siempre es la mano derecha)
    return TOK[FIJAS[c] || FLECHAS[c] || (mouse && QE[c])];
  };
  const FRENO = { kbreg: 'Z', kb: 'SHIFT+↑', padreg: 'L3' }, hechas = new Set();
  for (const pad of [true, false]) for (const reg of [true, false]) for (const mouse of pad ? [false] : [false, true]) for (const id of Object.keys(MOVES)) {
    const str = comboDe(id, pad, reg), dice = `${id} ${pad ? 'joystick' : 'teclado'}${mouse ? ' con mouse' : ''}${reg ? ' REGULADOR' : ''}`;
    assert.ok(str, `${id}: sin combo en data/moves.js`);
    assert.ok(!/[←→↑↓]/.test(str.replace(/(izq|der|mirar )[←→↑↓]|\[[^\]]*\]/g, '')), `${dice}: una flecha sin mano`);
    for (const alt of str.split('·').map(a => a.trim())) {
      const gl = comboGlifos(alt, pad, mouse).gl, freno = /^\[/.test(alt);
      if (id === 'derrape') { const t = gl.filter(g => g.k !== 'txt').map(g => toque(g, mouse)).join(''); assert.ok(t === 'LrRl' || t === 'RlLr', `${dice}: ${t}`); continue; }
      let toques = gl.filter(g => g.k === 'tecla' || g.k === 'stick');
      if (freno) {
        if (!pad || reg) { const f = gl.find(g => g.k === 'tecla' || g.k === 'hombro' || g.k === 'cara'); assert.equal(f.t, FRENO[(pad ? 'pad' : 'kb') + (reg ? 'reg' : '')], dice); if (f.k === 'tecla') toques = toques.slice(1); }
        else { assert.equal(gl[0].t, 'L2'); toques = toques.filter((g, i) => !(i === 0 && g.lado === 'R')); }
        // (adentro del freno el juego mira `inp.u` / `inp.d`: la mano izquierda)
        assert.equal(toques.map(g => toque(g, mouse)).join(''), { cobra: '', mortal: 'ud', cobrainv: 'd', cielo: 'uuu', barrena: 'ddd' }[id], dice); continue;
      }
      if (/^mirar/.test(alt)) {
        const arriba = id.startsWith('climb'); assert.ok(toques[0].hold, dice);
        assert.equal(toques.map(g => toque(g, mouse)).join(''), arriba ? 'Uuu' : 'Ddd', dice); continue;
      }
      const s = toques.map(g => toque(g, mouse)).join('');
      assert.equal(lanza(s), id, `${dice}: dibuja ${s}`); hechas.add(CUALQUIER_MANO.includes(id) ? s.toLowerCase() : s);
      assert.equal(CUALQUIER_MANO.includes(id), !!libres[s.toLowerCase()], `${id}: cualquier mano`);
    }
  }
  for (const s of [...Object.keys(libres), ...Object.keys(fijos)]) assert.ok(hechas.has(s), `el combo '${s}' (${lanza(s)}) no esta dibujado`);
  assert.deepEqual(Object.keys(COMBO).sort(), Object.keys(MOVES).sort());
});

test('mira baja: el descenso sale al soltar la mira con dos toques seguidos, y nunca por apuntar', async () => {
  const { crearMiraBaja } = await import('../src/core/mirada.js');
  const dt = 1 / 60;
  // guion: [s de mira, s hasta el 1er toque, s entre toques, tira en la mira, picadas con la mira puesta, sube antes]
  const corre = ({ mira = 0.7, espera = 0.1, entre = 0.15, tira = false, pica = false, sube = false, toques = 2 }) => {
    const m = crearMiraBaja(); let sale = 0; const paso = o => { if (m.step(dt, { mira: false, tira: false, baja: false, sube: false, ...o })) sale++; };
    for (let t = 0, i = 0; t < mira; t += dt, i++) paso({ mira: true, baja: pica && i % 8 === 0, tira: tira && i === 20 });
    for (let t = 0; t < espera; t += dt) paso({});
    if (sube) paso({ sube: true });
    for (let k = 0; k < toques; k++) { paso({ baja: true }); for (let t = 0; t < entre; t += dt) paso({}); }
    return sale;
  };
  assert.equal(corre({}), 1, 'mantener, soltar y dos toques');
  assert.equal(corre({ mira: 5, pica: true, toques: 0 }), 0, 'picar mientras se apunta no es el combo');
  assert.equal(corre({ mira: 3, pica: true, toques: 1 }), 0, 'los toques de la mira no cuentan para despues');
  assert.equal(corre({ mira: 0.3 }), 0, 'un toque de mira no arma');
  assert.equal(corre({ tira: true }), 0, 'despues de tirar, picar es picar');
  assert.equal(corre({ entre: 0.5 }), 0, 'dos correcciones sueltas no son el combo');
  assert.equal(corre({ espera: 1.5 }), 0, 'la ventana se cierra');
  assert.equal(corre({ sube: true }), 0, 'subir desarma');
});

test('rayos de la concentracion: viven en segundos, se turnan y no tiemblan por cuadro', async () => {
  const { crearChispazos, brilloRayo, forma, sorteo, RAYO } = await import('../src/core/chispazo.js');
  const p = forma(0, 0, 40, 10, 0.2, sorteo(3));
  assert.equal(p.length, 17); assert.deepEqual(p[0], [0, 0]); assert.deepEqual(p[16], [40, 10]);
  assert.ok(p.every(q => Math.abs(q[1] - q[0] / 4) < 40 * 0.45), 'no se va lejos de la recta');
  assert.equal(brilloRayo(-0.01), 0); assert.ok(brilloRayo(0.03) > 0.9); assert.equal(brilloRayo(RAYO.CAE + RAYO.QUEDA + RAYO.APAGA), 0);
  for (const fps of [30, 60, 120]) {
    const R = crearChispazos({ max: 4, cada: 0.075, cadaGrande: 0.55 }), vistos = new Set(), grandes = new Set();
    for (let i = 0; i < fps * 4; i++) {
      const v = R.paso(i / fps, () => ({ x0: 0, y0: 0, x1: 30, y1: 0, abre: 0.2 }));
      assert.ok(v.length <= 4);
      for (const r of v) { vistos.add(r); if (r.grande) grandes.add(r); }
    }
    assert.ok(vistos.size > 25 && vistos.size < 60, fps + ' fps: ' + vistos.size);
    assert.ok(grandes.size >= 4 && grandes.size <= 9, 'grandes: ' + grandes.size);
  }
});

test('la bomba al buque, en dos mensajes: si le pego o no, y despues que paso', async () => {
  const B = await import('../src/systems/blanco.js'), { blanco, altoEn } = await import('../src/core/blanco.js'), { BL } = await import('../src/data/blanco.js');
  const dicen = (pm, tierra) => {   // cruza el casco y, si no le pego, cae
    B.preparar(true, 'HMS SHEFFIELD', 5000, { PZ: 16, W: 480 }, undefined, { vuelta: true });
    blanco.z = blanco.zPrev = 200; Object.assign(pm, { z: 205, t: 3 });
    if (!B.golpe(pm, 190)) B.corta(pm, tierra);
    return B.resultados().map(r => r.k + (r.tierra ? ':tierra' : '')).join(' ');
  };
  const alto = blanco.base + BL.LEN;
  assert.equal(dicen({ x: 0, y: alto }), 'larga cayo');
  assert.equal(dicen({ x: BL.LEN / 2 + 3, y: 4 }), 'costado cayo');
  assert.equal(dicen({ x: 0, y: alto }, true), 'larga cayo:tierra', 'en tierra no dice agua');
  assert.equal(dicen({ x: 0, y: alto, tanque: 'lleno' }), 'larga', 'un tanque no es una bomba: un solo mensaje');
  B.preparar(true, 'HMS SHEFFIELD', 5000, { PZ: 16, W: 480 }, undefined, { vuelta: true }); blanco.z = blanco.zPrev = 200;
  B.corta({ x: 0, y: 1, z: 150 }, false); assert.equal(B.resultados().map(r => r.k).join(' '), 'corta cayo'); assert.equal(blanco.juzgada, true);
  // la que pega sin armarse: no revienta, y no pide ¡LE ERRASTE!
  const pm = { x: 0, y: blanco.base + altoEn(0) / 2, z: 205, t: 0.1 }; assert.equal(B.golpe(pm, 190), true);
  assert.equal(B.resultados().map(r => r.k).join(' '), 'dormida'); assert.equal(blanco.golpeK, null);
  pm.t = 3; pm.exocet = true; assert.equal(B.golpe(pm, 190), true); assert.equal(blanco.golpeK, 'explota'); assert.equal(B.resultados().length, 0);
  B.preparar(false);
});

test('la estampita y los nombres de las armas no pisan nada (core/hueco.js)', async () => {
  const { seTocan, lugarLibre, nombresQueEntran } = await import('../src/core/hueco.js');
  const M = { x: 234, w: 82, h: 17, yMin: 40, yMax: 124 }, reloj = { x: 265, y: 146, w: 26, h: 26 }, voz = { x: 190, y: 100, w: 126, h: 28 };
  assert.equal(lugarLibre([reloj], M), 124);
  const y = lugarLibre([reloj, voz], M); assert.ok(y + M.h <= voz.y, 'con una voz, arriba de ella');
  assert.equal(lugarLibre([{ x: 200, y: 0, w: 120, h: 180 }], M), null, 'sin lugar, espera');
  // LOS NOMBRES: de lejos gana el primero; al acercarse entran todos, y en el limite no titila
  const it = k => [['a', 0], ['b', 8], ['c', 30]].map(([id, x]) => ({ id, x: x * k, y: 0, w: 20, h: 6 }));
  assert.deepEqual([...nombresQueEntran(it(0.5))], ['a']);
  assert.deepEqual([...nombresQueEntran(it(4))], ['a', 'b', 'c']);
  for (let k = 0.2; k < 5; k += 0.05) { const v = nombresQueEntran(it(k)), q = it(k).filter(i => v.has(i.id)); assert.ok(v.has('a')); for (const m of q) for (const n of q) assert.ok(m === n || !seTocan(m, n)); }
  const par = d => [{ id: 1, x: 0, y: 0, w: 20, h: 6 }, { id: 2, x: 20 + d, y: 0, w: 20, h: 6 }];
  assert.equal(nombresQueEntran(par(2)).size, 1); assert.equal(nombresQueEntran(par(2), new Set([1, 2])).size, 2);
  // todo tipo de arma con nombre tiene su lugar en el orden
  const { SISTEMAS, SIS_ORDEN } = await import('../src/data/sistemas_buque.js');
  for (const [t, d] of Object.entries(SISTEMAS)) assert.ok(d.eterno || SIS_ORDEN.includes(t), t);
});
test('los carteles no pierden las tildes: ninguno las saca, y las que la letra trae vacias se dibujan', async () => {
  const fs = await import('node:fs'), leer = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
  const h = leer('src/render/hud.js').split('\n').filter(l => l.includes("normalize('NFD')"));
  assert.equal(h.length, 1, 'solo sinTilde (comparar nombres) puede sacar tildes: ' + h.join(' | ')); assert.ok(h[0].includes('export const sinTilde ='));
  assert.ok(/AVISO_FUENTE = 'Gomarice'/.test(leer('src/render/ctx.js')));
});

test('letreros del centro: uno por vez, gana el urgente, y nunca dos que se contradicen', async () => {
  const { crearTurno, tipeo, LETRERO } = await import('../src/core/letrero.js');
  const ver = (t, a, hasta, dt = 0.05) => { const v = []; for (let k = a; k <= hasta; k += dt) { const l = t.paso(k); const n = l ? l.txt : '-'; if (v[v.length - 1] !== n) v.push(n); } return v.join(' '); };
  let t = crearTurno(); t.pon({ id: 'momentum', txt: 'UNO', dura: 2 }, 0); t.paso(0.2); t.pon({ id: 'momentum', txt: 'DOS', dura: 2 }, 0.3);
  assert.equal(ver(t, 0.3, 5), 'DOS -', 'del mismo grupo, manda el ultimo');
  t = crearTurno(); t.pon({ id: 'radar', txt: 'RADAR', dura: 2 }, 0); t.paso(0); t.pon({ id: 'escapa', txt: 'ESCAPA', dura: 1.75 }, 0.2);
  assert.equal(ver(t, 0.2, 6), 'ESCAPA RADAR -', 'el urgente corta y el otro vuelve');
  t = crearTurno(); t.pon({ id: 'tiro', txt: 'LARGA', dura: 1.1 }, 0); t.pon({ id: 'tiro', txt: 'FALLASTE', dura: 1.1 }, 0); t.pon({ id: 'escapa', txt: 'ESCAPA', dura: 1.75 }, 0.5);
  assert.equal(ver(t, 0.5, 6), 'LARGA FALLASTE ESCAPA -');
  t = crearTurno(); t.pon({ id: 'escapa', txt: 'ESCAPA', dura: 1.75 }, 0); t.paso(0); t.pon({ id: 'momentum', txt: 'MOM', dura: 1.75 }, 0.1);
  assert.equal(ver(t, 0.1, 5), 'ESCAPA -', 'lo que ya no viene a cuento caduca');
  t = crearTurno(); t.pon({ id: 'escapa', txt: 'ESCAPA', dura: 1.75 }, 0); t.paso(0); t.corre(10);
  assert.ok(t.paso(10.5).t < 0.6, 'la pausa no lo gasta');
  // se lee entero bien antes de irse, sea del largo que sea
  for (const n of [7, 20, 47]) { const d = 1.75 / 1.5; assert.equal(tipeo(n, LETRERO.TIPEA, d).n, n); assert.equal(tipeo(n, d - LETRERO.BORRA - 0.01, d).n, n); assert.equal(tipeo(n, d, d).n, 0); }
});

test('estampitas de fauna: solo en un momento tranquilo', async () => {
  const { tranquilo } = await import('../src/core/avistaje.js');
  const bien = { lento: true, radar: false, escapa: false, alarma: 0, misiles: 0, caza: false };
  assert.equal(tranquilo(bien), true);
  for (const mal of [{ lento: false }, { radar: true }, { escapa: true }, { alarma: 1 }, { misiles: 1 }, { caza: true }])
    assert.equal(tranquilo({ ...bien, ...mal }), false, JSON.stringify(mal));
});

test('estampitas de fauna: hay que verla un rato, y cuenta una sola vez por pasada', async () => {
  const { crearMirador } = await import('../src/core/avistaje.js');
  const { FAUNA_VISTA: F } = await import('../src/data/fauna.js');
  const dt = 1 / 60, del = new Set(['delfin']), nada = new Set();
  const mirar = (m, s, que) => { const v = []; for (let i = 0; i < Math.round(s / dt); i++) v.push(...m.paso(dt, que)); return v; };
  let m = crearMirador(F.SEG, F.HUECO);
  assert.deepEqual(mirar(m, F.SEG * 0.5, del), [], 'un destello no cuenta');
  assert.deepEqual(mirar(m, F.HUECO * 0.5, nada), [], 'lo tapado no suma');
  assert.deepEqual(mirar(m, F.SEG * 3, del), ['delfin'], 'un hueco corto no vuelve a empezar, y avisa una vez');
  m = crearMirador(F.SEG, F.HUECO); mirar(m, F.SEG * 0.8, del); mirar(m, F.HUECO * 1.5, nada);
  assert.deepEqual(mirar(m, F.SEG * 0.5, del), [], 'si se perdio de vista, empieza de nuevo');
  m.limpia(); assert.deepEqual(mirar(m, F.SEG * 0.8, del), [], 'el despelote borra lo visto');
});

test('el golpe a un delfin: solo sangre, sin tierra ni tarjeta; el de un soldado, como siempre', async () => {
  const { bloodBurst } = await import('../src/core/fx.js'), { parts } = await import('../src/core/world.js');
  const rojos = new Set(['#a81b1b', '#7a1212']), colores = solo => { parts.length = 0; bloodBurst(100, 100, 200, solo); const c = new Set(parts.map(p => p.c)); parts.length = 0; return [...c]; };
  assert.ok(colores(true).every(c => rojos.has(c)));
  assert.ok(colores(false).some(c => !rojos.has(c)), 'los soldados conservan la tierra');
  const f = readFileSync(new URL('../src/systems/fauna.js', import.meta.url), 'utf8');
  assert.ok(!/golpe_(tonina|delfin)/.test(f), 'sin tarjeta roja');
});

test('radar: se avisa la entrada y no la salida; el apodo se cambia en OPCIONES, en los dos idiomas', async () => {
  const { AVISA_SALIDA_RADAR } = await import('../src/data/modos_sueltos.js'), { STRINGS: STR } = await import('../src/data/strings.js');
  assert.equal(AVISA_SALIDA_RADAR, false);
  const g = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  for (const k of ['cicloChill', 'radarSale']) for (const l of g.split('\n').filter(x => x.includes(`'${k}'`))) assert.ok(l.includes('AVISA_SALIDA_RADAR'), `${k} sin la llave: ${l.trim().slice(0, 120)}`);
  for (const l of ['es', 'en']) for (const k of ['optApodo', 'optdApodo', 'nombre_volver', 'nombre_pie_cambia', 'nombre_pie_pad_vuelve', 'cicloChill', 'radarSale']) assert.ok(STR[l][k], l + ' ' + k);
});

// 19/12 (via DEMO): una luz del horizonte se veia encima del avion
test('las luces de noche quedan detras: que imagen cae sobre cada luz, con cualquier giro', async () => {
  const { destinoDe, cajaDe, seTocan, girado } = await import('../src/core/cajas.js');
  const im = { width: 10, height: 6 }, cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, a + ' ' + b);
  assert.deepEqual(destinoDe([im, 1, 2]), [1, 2, 10, 6]); assert.deepEqual(destinoDe([im, 1, 2, 3, 4]), [1, 2, 3, 4]);
  assert.deepEqual(destinoDe([im, 0, 0, 5, 5, 7, 8, 9, 10]), [7, 8, 9, 10]);
  const rot = (a, e, f, k = 2) => ({ a: k * Math.cos(a), b: k * Math.sin(a), c: -k * Math.sin(a), d: k * Math.cos(a), e, f });
  const luz = { x0: 98, y0: 98, x1: 102, y1: 102 };
  for (const a of [0, 0.6, Math.PI / 2, Math.PI, -2]) {   // nivelado, alabeado, de filo, invertido
    assert.ok(seTocan(luz, cajaDe(rot(a, 100, 100), -20, -4, 40, 8)), 'encima de la luz, a ' + a);
    assert.ok(!seTocan(luz, cajaDe(rot(a, 300, 100), -20, -4, 40, 8)), 'lejos, a ' + a);
  }
  const c = cajaDe(rot(Math.PI / 2, 0, 0, 1), -20, -4, 40, 8); cerca(c.x0, -4); cerca(c.x1, 4); cerca(c.y0, -20); cerca(c.y1, 20);
  // la luz rola con el horizonte: el mismo giro que el mundo
  const [x, y] = girado(110, 50, { a: Math.PI / 2, cx: 100, cy: 50 }); cerca(x, 100); cerca(y, 60); assert.deepEqual(girado(3, 4, null), [3, 4]);
});

test('carteles del centro: ¡FALLASTE! PRÓXIMO BLANCO sale ultimo; ¡ESCAPA!, ¡FALLASTE!, ¡NO IMPACTÓ! y CONCENTRACIÓN del mismo tamaño', async () => {
  const { crearTurno, LETREROS } = await import('../src/core/letrero.js'), { STRINGS } = await import('../src/data/strings.js');
  const t = crearTurno(), v = [];
  t.pon({ id: 'proximo', txt: 'FALLASTE', dura: 1.75 }, 0); t.pon({ id: 'tiro', txt: 'NO IMPACTO', dura: 1.2 }, 0); t.pon({ id: 'tiro', txt: 'AGUA', dura: 1.3 }, 0); t.pon({ id: 'escapa', txt: 'ESCAPA', dura: 1.75 }, 0);
  for (let k = 0; k < 8; k += 0.05) { const l = t.paso(k), n = l ? l.txt : '-'; if (v[v.length - 1] !== n) v.push(n); }
  assert.equal(v.join(' > '), 'NO IMPACTO > AGUA > ESCAPA > FALLASTE > -', 'espera a los otros tres y no caduca');
  for (const k in LETREROS) if (k !== 'proximo') assert.ok(LETREROS[k].pri > LETREROS.proximo.pri, k);
  const rot = readFileSync(new URL('../src/render/rotulo.js', import.meta.url), 'utf8'), g = readFileSync(new URL('../src/game.js', import.meta.url), 'utf8');
  // (20/12, el autor via DEMO: "No impacto y ESCAPA tienen qe tener el mismo tamaño"; "sí, igualá fallaste y momentum también"): ROTULO_PAR
  assert.ok(/export const ROTULO_PAR = 15;/.test(rot) && /export const ROTULO_PAR_SUB = 12;/.test(rot));
  for (const id of ['escapa', 'proximo']) assert.ok(new RegExp(`id: '${id}', estilo: 'rojo', tam: ROTULO_PAR,`).test(g), id);
  assert.ok(/id: 'momentum', txt: T\('rot_mom1'\), estilo: 'momentum', tam: ROTULO_PAR,/.test(g), 'momentum');
  assert.ok(/subTam: ROTULO_PAR_SUB/.test(g) && /txt === 'rot_noImpacto' \? ROTULO_PAR : ROTULO_ESCAPE/.test(g), 'sub y no impacto');
  for (const l of ['es', 'en']) { assert.ok(STRINGS[l].rot_fallaste && STRINGS[l].rot_proximo, l); assert.ok(!STRINGS[l].cicloErrado, 'nunca los dos'); }
});

test('¡LE ERRASTE! va pegado debajo del avion: nunca encima, no tiembla, y arriba solo si abajo no entra', async () => {
  const { debajoDe, PEGADO } = await import('../src/core/letrero.js');
  const o = { arriba: 13, abajo: 23, techo: 46, centro: 135, piso: 200, libre: () => true }, av = c => ({ y0: c - 15, y1: c + 15 });
  for (let c = 40; c < 240; c++) {
    const y = debajoDe(av(c), null, o); if (y == null) continue;
    assert.ok(y - o.arriba > c + 15 || y + o.abajo < c - 15, 'encima del avion, a ' + c);
    assert.ok(y + o.abajo <= o.piso && y - o.arriba >= o.techo, 'fuera de su franja, a ' + c);
    if (c + 15 + PEGADO.AIRE + 36 <= 200) assert.ok(y > c, 'abajo entra y se fue arriba, a ' + c);
  }
  // elige y se queda: ni el cabeceo ni el avion que trepa y se va por arriba lo mueven; si se le viene encima, baja
  const y0 = debajoDe(av(110), null, o); assert.equal(y0, 110 + 15 + PEGADO.AIRE + 13);
  for (const d of [-130, -60, -10, -4, 3, 5]) assert.equal(debajoDe(av(110 + d), y0, o), y0);
  assert.equal(debajoDe(av(20), null, o), 135, 'con el avion arriba de todo, al centro'); assert.ok(debajoDe(av(120), y0, o) > y0);
  // en el borde no va y viene: arriba se queda hasta que abajo sobra lugar
  let y = debajoDe(av(144), null, o); assert.ok(y < 144); y = debajoDe(av(142), y, o); assert.ok(y < 142); assert.ok(debajoDe(av(120), y, o) > 120);
  // el tablero o el dialogo en el medio: baja hasta el primer lugar libre
  assert.equal(debajoDe(av(90), null, { ...o, libre: q => q > 140 }), 141);
});

test('PERDISTE: Juan, Pichón y el Turco por turnos, cada uno con lo suyo, cada regla solo en su modo, y lo que dicen es lo que hace el juego', async () => {
  const { hablaFin, CONSEJOS, QUIEN_FIN, VOCES_FIN } = await import('../src/data/consejos.js'), { STRINGS } = await import('../src/data/strings.js'), fs = await import('node:fs');
  const { multOf } = await import('../src/core/util.js'), { COSTOS } = await import('../src/data/modos_sueltos.js'), { MODOS_JUGABLES } = await import('../src/data/cuarentena.js');
  const TU = await import('../src/data/tuning.js'), de = id => CONSEJOS.find(q => q.id === id);
  const corre = c => { let ult = {}; return [...Array(36).keys()].map(n => { const h = hablaFin(n, ult, c);
    if (h.voz !== 'juan') { assert.notEqual(h.id, ult[h.voz], 'el mismo dos veces seguidas'); assert.equal(de(h.id).voz, h.voz, 'cada uno con lo suyo'); ult = { ...ult, [h.voz]: h.id }; }
    else { const p = hablaFin(n + 1, ult, c); assert.notEqual(h.id, p.id, 'el de repuesto no es el que viene'); }
    return h; }); };
  const ids = c => [...new Set(corre(c).filter(h => h.voz !== 'juan').map(h => h.id))].sort();
  const sin = MODOS_JUGABLES.map(m => m.id).filter(m => !CONSEJOS.some(q => q.modos.includes(m)));
  assert.ok(sin.length); for (const modo of sin) for (const n of [0, 1, 2]) assert.equal(hablaFin(n, null, { modo, causa: 'death_missile' }), null, modo);
  corre({ modo: 'survival', causa: 'death_missile' }).forEach((h, n) => assert.equal(h.voz, VOCES_FIN[n % 3]));
  // sin nada puntual que decir, salen todos los que van con ese modo
  assert.deepEqual(ids({ modo: 'survival', causa: 'death_mast' }), CONSEJOS.filter(q => q.modos.includes('survival')).map(q => q.id).sort());
  assert.deepEqual(ids({ modo: 'cycle', causa: 'death_mast' }), CONSEJOS.map(q => q.id).sort());
  assert.ok(!ids({ modo: 'survival', causa: 'death_sea' }).includes('ras'), 'al que toco el agua no');
  assert.ok(!ids({ modo: 'cycle', causa: 'death_land', eyecto: true }).includes('eyeccion'), 'al que ya salto no se le dice');
  assert.ok(TU.ARRASTRE.EYEC_PTS > 0 && TU.ARRASTRE.MIN_T > TU.ARRASTRE.EYEC_T, 'alcanza a saltar arrastrandose');
  assert.ok(!ids({ modo: 'survival', causa: 'death_sidewinder' }).includes('turbo'), 'ya lo dice el por que');
  // el de esa muerte, primero
  const M = 'cycle'; for (const [n, c, id] of [[1, { perdio: true, causa: 'death_seacat' }, 'pasada'], [1, { causa: 'death_aden' }, 'harrier'], [1, { causa: 'death_land' }, 'eyeccion'], [1, { causa: 'death_seadart' }, 'turbo'], [2, { causa: 'death_seadart' }, 'alarma'], [2, { causa: 'death_seco' }, 'chancha'], [2, { causa: 'death_mast', fallas: true }, 'base']])
    assert.equal(hablaFin(n, null, { modo: M, ...c }).id, id);
  // los que se volvian por fallas: lo cuenta Juan, y la nota de la causa tambien sale
  const f = corre({ modo: 'cycle', causa: 'death_seco' }).filter(h => h.voz === 'juan').map(h => !!h.hist); assert.ok(f.includes(true) && f.includes(false));
  assert.ok(!corre({ modo: 'cycle', causa: 'death_missile' }).some(h => h.hist));
  const claves = CONSEJOS.flatMap(q => typeof q.txt === 'string' ? [q.txt] : Object.values(q.txt));
  for (const l of ['es', 'en']) for (const k of ['hist_volvian', ...claves]) { const x = STRINGS[l][k]; assert.ok(x && (k === 'hist_volvian' || x.length < 130), l + ' ' + k); assert.ok(!/nafta/i.test(x), k);
    assert.ok(!/⟦|\b(bot[oó]n|tecla|stick|mouse|cruceta|gatillo|button|key|trigger|d-pad|[LR][BT12]|SHIFT|[QWRTSDF])\b/.test(x), k + ' nombra un control'); }
  for (const v in QUIEN_FIN) assert.ok(fs.existsSync(new URL(`../assets/portraits/${QUIEN_FIN[v].cara}.png`, import.meta.url)), v);
  // las cuentas que se dicen
  assert.equal(multOf(4) / multOf(16.5), 10); assert.ok(multOf(5) < 10); assert.ok(COSTOS.chancha > 0 && COSTOS.momentum > 0 && COSTOS.chapitas > 0);
  assert.ok(TU.CH_VEL.MAX_KMH >= 460 && TU.CH_VEL.MAX_KMH < 470); assert.ok(TU.BOOST_PIERDE.P >= 0.5 && TU.BOOST_PIERDE.P < 1);
  assert.ok(TU.alarmaK(1.5, false) > TU.alarmaK(1, false)); assert.ok(['cobra', 'derrape'].every(m => TU.CAZA_MV_FUERZA.includes(m)));
});

test('cartas: ningun texto nombra un boton o una tecla (24/12); el control lo dibuja la carta, aparte', async () => {
  const { LEE } = await import('../src/data/cartas_lee.js'), { EN } = await import('../src/data/en/index.js'), { CARTAS } = await import('../src/data/banco_suelto.js');
  const BOTON = /\((?:[A-Z]|\d)\)|\b(?:ESPACIO|SPACE|ENTER|SHIFT|START|SELECT|[LR][123]|[LR][BT])\b|[□◯✕△]|\b[A-Z] ?[+\/] ?[A-Z□]\b|\b(?:con|with) [A-Z]\b(?!\.)/;
  for (const k in LEE) { const q = LEE[k].que; if (typeof q !== 'string') continue; assert.ok(!BOTON.test(q), k + ': ' + q); assert.ok(EN[q], 'sin ingles: ' + k); assert.ok(!BOTON.test(EN[q]), k + ': ' + EN[q]); }
  assert.equal(CARTAS.find(c => c.id === 'rescate').mando, 'EYECTAR'); assert.equal(CARTAS.find(c => c.id === 'canon').tecla, 'X / ESPACIO');
});

test('carteles del centro: el tiro que acerto va con el verde de la mira (24/12), no con el amarillo del logo', () => {
  const rot = readFileSync(new URL('../src/render/rotulo.js', import.meta.url), 'utf8');
  assert.ok(/import \{ SOLTA \} from '\.\/mira_bombardeo\.js';/.test(rot) && /verde: \{ col: SOLTA\.col,/.test(rot));
});

test('voces: la interferencia es el comodin de todo cambio de avion', async () => {
  const { crearVoces, grupoRelevo, CAMBIO } = await import('../src/core/voces.js'), { GRUPOS } = await import('../src/data/voces.js');
  for (const g of ['misil', 'bala', 'choque', 'fuel']) assert.equal(GRUPOS[g].ruidointerferencia, 2, g);
  assert.equal(grupoRelevo(CAMBIO), 'cambio'); assert.deepEqual(Object.keys(GRUPOS.cambio), ['ruidointerferencia']);
  const c = { oculto: false, callado: false, aviones: 4 };
  let v = crearVoces(() => 0); v.evento('relevo', CAMBIO); assert.equal(v.paso(0.016, c), 'ruidointerferencia');
  v.paso(60, c); v.evento('relevo', CAMBIO); assert.equal(v.paso(0.016, c), null, 'nunca la misma dos veces seguidas');
  v = crearVoces(() => 0); v.evento('relevo', CAMBIO); assert.equal(v.paso(0.016, { ...c, oculto: true }), null);
});

test('eyeccion en LAS ISLAS: la camara se queda con el piloto y despues alcanza al avion', async () => {
  const { nuevaVista, pasoVista, faltaVer, EYEC_VISTA: E } = await import('../src/core/eyeccion_islas.js');
  for (const spd of [20, 70, 150]) {
    const v = nuevaVista(9); let ant = 0, enCuadro = 0;
    assert.equal(v.lado, 9, 'sale de donde estaba el avion');
    for (let t = 0; t < 8 && !v.fin; t += 1 / 60) {
      pasoVista(v, 1 / 60, spd, true);
      assert.ok(v.atras - ant <= spd / 60 + 1e-9, 'la camara frena, nunca va para atras'); ant = v.atras;
      if (v.z > 8) enCuadro += 1 / 60;
    }
    assert.ok(enCuadro > 2.5, `${spd}: ${enCuadro}`); assert.ok(v.fin && v.atras < 1e-6, 'termina detras del avion');
  }
  const c = nuevaVista(); for (let i = 0; i < 600; i++) pasoVista(c, 1 / 60, 70, i < 30);
  assert.ok(c.z === E.Z && !c.fin && c.atras > 0, 'chocado el avion, la camara se queda con el piloto');
  assert.equal(faltaVer(null), 0); assert.equal(faltaVer(nuevaVista()), E.MINIMO); assert.equal(faltaVer(c), 0);
});

// ---------- 20/12: la palanca mas lenta, el RASANTE de LAS ISLAS, la rueda que frena el mundo y la musica que quedaba clavada ----------
test('la palanca del REGULADOR tarda BARRE_S de punta a punta, igual para subir que para bajar', async () => {
  const { pasoMuesca } = await import('../src/core/muescas.js'), { REGULADOR } = await import('../src/data/tuning.js');
  assert.equal(REGULADOR.BARRE_S, 2); assert.equal(REGULADOR.FRENO_VUELVE_S, 1); assert.equal(REGULADOR.FRENO_BAJA_S, 0.6);
  const tarda = (th, e, fin) => { const r = { throttle: th }; let t = 0; while (Math.abs(r.throttle - fin) > 1e-6 && t < 9) { pasoMuesca(r, 1 / 60, { ...e, barreS: REGULADOR.BARRE_S }); t += 1 / 60; } return t; };
  for (const t of [tarda(0, { sube: true }, 1), tarda(1, { baja: true }, 0), tarda(0, { eje: 1 }, 1)]) assert.ok(Math.abs(t - 2) < 0.05, 'tardo ' + t);
});
test('el RASANTE dura 6 s en LAS ISLAS; el pasillo y el tutorial, lo de siempre', async () => {
  const ras = await import('../src/systems/rasante.js');
  assert.deepEqual([ras.topeDe({ islas: true }), ras.topeDe({}), ras.topeDe({ tutorial: true, islas: true })], [6, 45, 15]);
  for (const aciertos of [7, 20]) {   // (mas aciertos dan escudos, nunca mas tiempo)
    ras.tick(0, { inPlay: false }); assert.equal(ras.lanzar(aciertos), 'on');
    const e = { inPlay: true, tope: ras.topeDe({ islas: true }) }; let t = 0, sig = null;
    ras.tick(0, e); assert.equal(ras.duracion(), 6); assert.equal(ras.restante(), 6);
    while (!sig && t < 60) { t += 1 / 60; sig = ras.tick(1 / 60, e).sig; }
    assert.equal(sig, 'end'); assert.ok(Math.abs(t - 6) < 0.05, 'duro ' + t); assert.equal(ras.active(), false);
  }
});
test('la rueda del secundario frena el mundo y cada forma de cerrarla lo devuelve', async () => {
  const R = await import('../src/core/rueda_lento.js'), { RUEDA_LENTO } = await import('../src/data/tuning.js');
  const ab = { rueda: { sel: 'bomba' }, estado: 'play', pausa: false, dialogo: false, foco: true };
  assert.equal(R.frena(ab), true);
  let k = 0, t = 0; while (k < 1) { k = R.paso(k, true, 1 / 60); t += 1 / 60; }
  assert.ok(Math.abs(t - RUEDA_LENTO.SUAVE_S) < 0.03); assert.ok(Math.abs(R.escala(1) - RUEDA_LENTO.ESCALA) < 1e-9); assert.equal(R.velo(1), RUEDA_LENTO.VELO);
  for (const e of [{ rueda: null }, { estado: 'dead' }, { estado: 'relevo' }, { pausa: true }, { dialogo: true }, { foco: false }]) {
    assert.equal(R.frena({ ...ab, ...e }), false, JSON.stringify(e));
    let q = 1; for (let i = 0; i < 12; i++) q = R.paso(q, false, 1 / 60); assert.equal(q, 0);
  }
  assert.equal(R.escala(0), 1); assert.equal(R.velo(0), 0);
});
test('cambiar el tema en la pausa no toca el tema fijo de OPCIONES', () => {
  const a = readFileSync(new URL('../src/systems/audio.js', import.meta.url), 'utf8');
  const f = a.slice(a.indexOf('function saltarMision'), a.indexOf('\n}', a.indexOf('function saltarMision')));
  assert.ok(f.length > 100); assert.ok(!/setItem|temaMenu/.test(f), 'saltarMision vuelve a guardar el tema');
  assert.match(a, /TEMA_KEY = 'rasante_tema_fijo'/); assert.ok(!/etItem\('rasante_tema'/.test(a), 'se sigue usando la clave vieja');
});
test('la rueda del secundario: nombre, dibujo y cada renglon entran en su porcion, con aire (1 a 4 opciones, ES y EN)', async () => {
  const { bloque, holgura, RUEDA } = await import('../src/core/rueda_texto.js'), { STRINGS } = await import('../src/data/strings.js');
  for (const L of ['es', 'en']) {
    const t = STRINGS[L], descs = Object.keys(t).filter(k => k.startsWith('ruedaDesc_')).map(k => k.slice(10));
    assert.ok(descs.length >= 5);
    const nom = { tanque: t.estanteTanques, exocet: 'EXOCET', mk17: 'MK17', snakeye: 'MK82', brp: 'BRP' };
    const ops = [{ k: 'nada', nombre: t.ruedaNada, n: null }, ...descs.map(k => ({ k, nombre: nom[k] || t.estanteBomba, desc: t['ruedaDesc_' + k], n: 2 }))];
    for (let n = 1; n <= 4; n++) for (let i = 0; i < n; i++) for (const o of ops) {
      const b = bloque(n, i, o), q = `${L} ${o.k} en ${i + 1}/${n}`;
      for (const c of b.cajas) { const s = holgura(n, i, c.x, c.y, c.w, c.h); assert.ok(s >= RUEDA.MARGEN - 1e-9, `${q}: queda a ${s.toFixed(2)} del borde (piden ${RUEDA.MARGEN}) — acortar el texto`); }
      assert.ok(b.sobra >= RUEDA.MARGEN - 1e-9, q + ': toca la cantidad');
      assert.equal(b.lineas.map(l => l.t).join(' '), (o.desc || '').replaceAll(' · ', ' '), q + ': se perdio texto');
      for (let j = 1; j < b.cajas.length; j++) assert.ok(b.cajas[j].y - b.cajas[j].h / 2 > b.cajas[j - 1].y + b.cajas[j - 1].h / 2, q + ': renglones encimados');
    }
  }
  assert.ok(holgura(3, 1, 28, 28, 60, 2) < 0, 'un renglon largo tiene que saltar');
});

test('chancha: la altura solo la veda EN ZONA DE RADAR, en todos los modos (20/12, VIENTOS la rechazaba sin tener radar)', async () => {
  const ch = await import('../src/systems/chancha.js'), ruta = await import('../src/systems/ruta.js'), fases = await import('../src/systems/fases.js');
  const { run } = await import('../src/core/run.js').then(m => (m.run ? m : import('../src/core/state.js'))), { VIENTOS } = await import('../src/data/vientos.js');
  const { LIBRO_VUELO } = await import('../src/data/libro_vuelo.js'), { RADAR_ALT } = await import('../src/data/tuning.js');
  const CHILL = +/const CICLO_RITMO = \{ CHILL: ([\d.]+)/.exec(readFileSync(new URL('../src/game.js', import.meta.url), 'utf8'))[1];
  const d0 = run.dist, obj = 10000;
  const arma = (m, o = {}) => { fases.setFases(m ? m.fases || null : null, obj); ruta.setRuta(m ? m.ruta : null, m ? m.fases : null, obj); ruta.setLibre(o.libre || 0); if (o.ciclo) ruta.setCiclo(CHILL); };
  const ve = (modo, dist, y, isla) => { run.dist = dist;
    const e = { alcance: isla ? isla.gb : ruta.enAlcance(), modo, sinArriba: fases.sinRadarArriba(RADAR_ALT), islasSinRadar: !!isla && !isla.radar, islas: !!isla, y, techo: fases.techoRadar(RADAR_ALT) };
    return { zona: ch.zonaRadar(e), veda: ch.vedadaAlto(e), ras: ch.vieneAlRas(e) }; };
  const ALTO = 60, BAJO = 8;
  const pide = (q, modo, dist, zona, isla) => {
    const a = ve(modo, dist, ALTO, isla), b = ve(modo, dist, BAJO, isla);
    assert.equal(a.zona, zona, q + ': zona'); assert.equal(a.veda, zona && !isla, q + ': alto'); assert.equal(b.veda, false, q + ': bajo no se veda nunca');
    assert.equal(b.ras, true, q + ': bajo viene al ras'); if (zona) assert.equal(a.ras, true, q + ': en la zona, al ras');
  };
  try {
    assert.equal(VIENTOS.cfg.radar, 'off', 'VIENTOS vuela sin radar');
    arma(VIENTOS); assert.equal(ruta.enAlcance(), true, 'sin ruta el alcance dice que si: por eso no alcanza con el');
    pide('VIENTOS', VIENTOS.cfg.radar, 5000, false); assert.equal(ve('off', 5000, ALTO).ras, false, 'VIENTOS alto: llega de arriba, como siempre');
    arma(null, { ciclo: true }); pide('CICLO en calma', 'normal', 100, false); pide('CICLO en zona', 'normal', 9000, true);
    arma(null, { libre: 2000 }); pide('PATRIA en la salida', 'normal', 500, false); pide('PATRIA en zona', 'normal', 9000, true);
    const L = LIBRO_VUELO.find(m => m.id === 'r2'); assert.ok(L, 'una del libro con ruta');
    arma(L); const en = []; for (let d = 0; d < obj * 2; d += 50) { run.dist = d; en.push(ruta.enAlcance()); }
    const entra = en.indexOf(true), sale = en.indexOf(false, entra); assert.ok(entra > 0 && sale > entra, 'la ruta tiene antes, zona y despues');
    const veEn = k => ve(L.cfg.radar, k * 50, 60);
    assert.equal(veEn(0).veda, false, 'LIBRO antes'); assert.equal(veEn(sale + 40).veda, false, 'LIBRO despues'); assert.equal(veEn((entra + sale) >> 1).veda, true, 'LIBRO en zona');
    const B = LIBRO_VUELO.find(m => m.cfg.radar === 'off'); arma(B); pide('LIBRO sin radar', 'off', 5000, false);
    arma(null);
    pide('ISLAS en zona', 'normal', 5000, true, { gb: true, radar: true }); pide('ISLAS fuera', 'normal', 5000, false, { gb: false, radar: true }); pide('ISLAS sin radar', 'normal', 5000, false, { gb: true, radar: false });
  } finally { run.dist = d0; fases.setFases(null, 0); ruta.setRuta(null, null, 0); }
});

// LA CORRENTADA AVISA (23/12, el autor: "debe avisarte el juego o se tiene que notar que es viento. En contrarreloj lo sacaria")
test('la correntada avisa antes de empujar, no empuja con un aro en lo mas hondo y en CONTRARRELOJ no existe', async () => {
  const { paso, reset } = await import('../src/systems/vientoAlto.js');
  const { VIENTO_ALTO: { CORR } } = await import('../src/data/tuning.js');
  const vuela = (sinCorr, hayAro) => { reset(); let av = 0, n = 0, antes = 0, min = 9, max = 0;
    for (let i = 0; i < 60 * 600; i++) { const e = paso(1 / 60, 600, 1, Math.random, 0, sinCorr, hayAro);
      if (e.hunde > 0) { if (!antes) { n++; min = Math.min(min, av); max = Math.max(max, av); } antes = 1; av = 0; } else { antes = 0; av = e.avisa > 0 ? av + 1 / 60 : 0; } }
    reset(); return { n, min, max }; };
  const a = vuela(false, null), b = vuela(false, () => true), c = vuela(true, null);
  assert.ok(a.n > 20 && a.min >= CORR.AVISA - 0.05, `${a.n} correntadas, aviso minimo ${a.min.toFixed(2)} s`);
  assert.ok(b.n > 20 && b.min >= CORR.AVISA + CORR.ESPERA - 0.05 && b.max <= CORR.AVISA + CORR.ESPERA + 0.1, `con aros siempre: aviso ${b.min.toFixed(2)}-${b.max.toFixed(2)} s`);
  assert.equal(c.n, 0, 'CONTRARRELOJ con correntadas');
});

// CONTRARRELOJ (21/12, data/contrarreloj.js — los numeros aprobados por el autor): la apuesta es el 10 % de los puntos con
// tope y minimo, paga x0,5 / x1 / x3 / x8 neto, llegar a los aros gana en el acto, el reloj vencido o el derribo pierden lo
// apostado, y la tabla local guarda solo las ganadas, de mayor a menor.
test('CONTRARRELOJ: la apuesta, el reloj, como termina y la tabla local', async () => {
  const cr = await import('../src/systems/contrarreloj.js');
  const { CONTRARRELOJ: C } = await import('../src/data/contrarreloj.js');
  assert.equal(cr.apuestaDe(9999), 0, 'con menos del minimo se apuesta');
  assert.equal(cr.apuestaDe(10000), 1000);
  assert.equal(cr.apuestaDe(123456), 12300, 'el 10 %, redondeado a 100');
  assert.equal(cr.apuestaDe(9e6), C.TOPE, 'sin tope');
  assert.deepEqual(C.NIVELES.map(n => cr.ganaDe(10000, n)), [5000, 10000, 30000, 80000]);
  assert.deepEqual(C.TIEMPOS.map(s => cr.arosDe(s, 'facil')), [15, 40, 65]);
  for (const s of C.TIEMPOS) for (let i = 1; i < 4; i++) assert.ok(C.AROS[s][i] > C.AROS[s][i - 1], `${s} s: los aros no suben con el nivel`);
  // gana al llegar, aunque sobre tiempo; los aros de antes de apostar no cuentan
  cr.elegir({ seg: 60, nivel: 'facil' });
  assert.equal(cr.apostar(5000), null, 'aposto sin puntos');
  let c = cr.apostar(200000);
  assert.equal(cr.paso(1, 7), null);
  for (let i = 1; i < 15; i++) assert.equal(cr.paso(1, 7 + i), null);
  assert.equal(cr.paso(1, 22), 'ganada');
  assert.equal(cr.neto(), 10000);
  // el reloj vencido pierde lo apostado
  cr.elegir({ seg: 60, nivel: 'extrema' });
  c = cr.apostar(200000);
  let fin = null; for (let i = 0; i < 61 * 10 && !fin; i++) fin = cr.paso(0.1, 3);
  assert.equal(fin, 'tiempo'); assert.equal(cr.neto(), -20000); assert.equal(cr.quedan(), 0);
  // el derribo tambien; y una vez terminada no se cambia
  cr.apostar(200000); assert.equal(cr.terminar('derribo'), 'derribo'); assert.equal(cr.terminar('abandono'), null); assert.equal(cr.actual().fin, 'derribo');
  // la tabla: solo las ganadas, de mayor a menor, a lo sumo MEJORES
  let L = [];
  for (const g of [5, 50, 20, 1, 80, 30]) L = cr.anotar(L, { fin: 'ganada', gana: g, aros: 1, seg: 60, nivel: 'facil' }, '21/12').lista;
  assert.deepEqual(L.map(x => x.gana), [80, 50, 30, 20, 5]);
  assert.equal(cr.anotar(L, { fin: 'tiempo', gana: 999 }).puesto, -1, 'una perdida entro en la tabla');
  cr.soltar();
});

// EL LIMITE DE FPS (22/12, OPCIONES -> VIDEO): pasos parejos donde el monitor lo permite y la cuenta justa donde no
test('LIMITE DE FPS: uno de cada n cuadros, parejos, en cada monitor', async () => {
  const { nuevoLimite } = await import('../src/core/limite_fps.js');
  const corre = (hz, modo, o = {}) => {
    const L = o.L || nuevoLimite(), T = 1000 / hz, pasos = []; L.fijar(modo); if (o.sin) L.entorno(true, o.inf);
    let t = o.t || 1000, u = 0;
    for (let i = 0; i < hz * 10; i++) { t += T; const now = t + (i % 3 - 1) * 0.04; if (L.toca(now)) { if (u && i > hz * 2) pasos.push(now - u); u = now; } }
    return { L, t, fps: 1000 * pasos.length / pasos.reduce((a, b) => a + b, 0), salto: Math.max(...pasos) - Math.min(...pasos), T };
  };
  for (const [hz, modo, fps, parejo] of [[60, 'no', 60, 1], [60, '60', 60, 1], [60, 'mitad', 60, 1], [120, '60', 60, 1], [120, 'mitad', 60, 1], [119.88, '60', 59.94, 1],
    [144, 'no', 144, 1], [144, '60', 60, 0], [144, 'mitad', 72, 1], [165, '60', 60, 0], [165, 'mitad', 82.5, 1], [240, '60', 60, 1], [240, 'mitad', 120, 1]]) {
    const r = corre(hz, modo);
    assert.ok(Math.abs(r.fps - fps) < 0.6, `${hz} Hz ${modo}: ${r.fps.toFixed(1)} fps y no ${fps}`);
    assert.ok(r.salto < (parejo ? 0.3 : r.T + 0.3), `${hz} Hz ${modo}: pasos desparejos (${r.salto.toFixed(2)} ms)`);
  }
  assert.ok(Math.abs(corre(900, 'mitad', { sin: true, inf: 144 }).fps - 72) < 0.6, 'sin vsync, la mitad de 144');
  const a = corre(144, 'mitad'), b = corre(60, 'mitad', a), c = corre(144, 'mitad', b);   // la ventana cambia de monitor
  assert.ok(Math.abs(b.fps - 60) < 0.6 && Math.abs(c.fps - 72) < 0.6, `al cambiar de monitor: ${b.fps.toFixed(1)} y ${c.fps.toFixed(1)}`);
});

// LOS AVISOS EN VUELO (23/12, data/avisos.js): la tabla va por la clave del texto; si alguien renombra una, el aviso perderia su tono sin que se note
test('AVISOS: cada clave existe en los dos idiomas, el tono es de los cuatro y lo callado no sale', async () => {
  const { AVISOS, TONOS } = await import('../src/data/avisos.js'), { STRINGS } = await import('../src/data/strings.js'), { avisoDe } = await import('../src/core/aviso.js');
  for (const [k, a] of Object.entries(AVISOS)) {
    for (const l of ['es', 'en']) assert.ok(STRINGS[l][k] !== undefined, `${k} no esta en strings.js (${l})`);
    assert.ok(a.tono === 'calla' || TONOS[a.tono], `${k}: tono desconocido «${a.tono}»`);
    for (const p of ['tit', 'sub']) if (a[p]) assert.ok(a[p].es && a[p].en, `${k}.${p}: falta un idioma`);
  }
  assert.equal(avisoDe(STRINGS.es.fogIn).tono, 'dato', 'el banco de niebla es un dato');
  assert.equal(avisoDe(STRINGS.es.tanques_fuera).tono, 'calla', 'los tanques ya se ven caer');
  assert.equal(avisoDe('UN TEXTO QUE NO ESTÁ EN LA TABLA').tono, 'dato', 'lo desconocido sale igual, como dato');
});

// ---------------- EL EXOCET: la combinacion segun la distancia (23/12) ----------------
const azarFijo = s => () => { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; };
const muestraExo = (k, n = 1500) => { const az = azarFijo(1 + Math.abs(Math.round(k * 1000))); return Array.from({ length: n }, () => exoCombos(k, az)); };
const giros = c => { const t = c.flat(); let g = 0; for (let i = 1; i < t.length; i++) if (t[i] !== t[i - 1]) g++; return g; };
test('exocet: la combinacion respeta los limites y siempre se puede teclear', () => {
  for (const k of [0, 0.25, 0.5, 0.75, 1, -3, 9, NaN, undefined]) for (const c of muestraExo(Number.isFinite(k) ? k : 0.5, 1).concat(Array.from({ length: 300 }, () => exoCombos(k)))) {
    assert.equal(c.length, 3);
    for (const i of c) { assert.ok(i.length >= EXO_DIF.ITEM[0] && i.length <= EXO_DIF.ITEM[1], `una carga de ${i.length}`); for (const t of i) assert.ok('udlr'.includes(t) && t.length === 1, `tecla rara ${t}`); }
    const n = c.flat().length; assert.ok(n >= EXO_DIF.TECLAS[0] && n <= EXO_DIF.TECLAS[1], `${n} teclas`);
  }
});
test('exocet: de mas lejos, mas larga y con mas cambios (en promedio, sin bajar nunca)', () => {
  let l0 = 0, g0 = 0;
  for (let k = 0; k <= 1.001; k += 0.1) {
    const m = muestraExo(Math.min(1, k)), l = m.reduce((a, c) => a + c.flat().length, 0) / m.length, g = m.reduce((a, c) => a + giros(c), 0) / m.length;
    assert.ok(l > l0 && g > g0, `a ${k.toFixed(1)}: ${l.toFixed(2)} teclas y ${g.toFixed(2)} cambios, antes ${l0.toFixed(2)} y ${g0.toFixed(2)}`); l0 = l; g0 = g;
  }
});
test('exocet: dos lanzamientos de la misma distancia no salen iguales, y de lejos no se repite ninguna', () => {
  for (const k of [0, 0.5, 1]) assert.ok(new Set(muestraExo(k, 200).map(c => c.map(i => i.join('')).join('-'))).size > 100, `a ${k} salen casi todas iguales`);
  for (const c of muestraExo(1)) assert.equal(giros(c), c.flat().length - 1, 'de lejos salio una flecha repetida');
});

// EL AGUA DEL VIDRIO (23/12/2026, el autor: "si las gotas se chocan (diferentes velocidades) se unen en una / mas grande" y "a veces parecen
// todas del mismo tamaño, darle mas variabilidad"): render/gotas_vidrio.js
test('gotas del vidrio: dos que se tocan quedan en una sola, mas grande que cualquiera; las que no, siguen siendo dos', async () => {
  const { juntaGotas, GOTA_MAX } = await import('../src/render/gotas_vidrio.js'), g = (x, r, v = 0, t = 1) => ({ x, y: 0, r, v, t });
  const L = [g(0, 1, 90), g(2, 2, 10), g(40, 1), g(0, 1, 0, -0.1)]; juntaGotas(L);
  assert.equal(L.length, 3, 'la de 0 y la de 2 se tocan; la de 40 esta lejos y la ultima todavia no cayo');
  const una = L.find(q => q.r > 1.5); assert.ok(una.r > 2.1, `quedo de ${una.r}`); assert.ok(una.v > 10 && una.v < 50, 'la grande manda en la velocidad'); assert.ok(una.x > 1 && una.x < 2);
  const M = Array.from({ length: 30 }, () => g(0, 3)); juntaGotas(M); assert.equal(M.length, 1); assert.ok(M[0].r <= GOTA_MAX, 'con tope');
});
test('gotas del vidrio: de tamaños bien distintos — muchas minimas, pocas gordas', async () => {
  const { tamanoGota } = await import('../src/render/gotas_vidrio.js'), T = Array.from({ length: 4000 }, () => tamanoGota(1, 2.4)).sort((a, b) => a - b);
  assert.ok(T[2000] < 1, `la del medio mide ${T[2000]}`); assert.ok(T[3800] > T[2000] * 3, 'las gordas, al menos el triple que la del medio'); assert.ok(T[3999] <= 4.8 && T[0] >= 0.35);
});

// LOS BUQUES CON CUERPO (23/12/2026): render/buques_nuevos.js + assets/world/buques/*.bin (tools/blender/buques_malla.py)
test('buques: cada buque del juego tiene su malla entera, con el tamaño y el alto que dice su perfil de choque', async () => {
  const { inflateSync } = await import('node:zlib'), { SHIP_CLASS } = await import('../src/data/ships.js'), { PERFIL } = await import('../src/data/blanco.js');
  const f = readFileSync(new URL('../src/render/buques_nuevos.js', import.meta.url), 'utf8'), archivo = Object.fromEntries([...f.matchAll(/(\w+): '\.\.\/(assets\/world\/buques\/\w+\.bin)'/g)].map(m => [m[1], m[2]])), quien = Object.fromEntries(Object.entries((await import('../src/data/piezas_buque.js')).QUIEN).map(([n, q]) => [n, q[0]]));
  for (const [n, clase] of Object.entries(SHIP_CLASS)) {
    assert.ok(quien[n], `${n} no tiene malla`); const b = inflateSync(readFileSync(new URL('../' + archivo[quien[n]], import.meta.url))), nv = b.readUInt32LE(4), ni = b.readUInt32LE(8), nl = b.readUInt32LE(12), E = b.readFloatLE(16);
    assert.equal(b.toString('latin1', 0, 4), 'RBQ1'); assert.equal(b.length, 48 + nv * 14 + ni * 4 + nl * 14, `${n}: el archivo esta cortado`);
    let x0 = 0, x1 = 0, y1 = 0; for (let i = 0; i < nv; i++) { const o = 48 + i * 14; if (b[o + 9] === 19) continue; const x = b.readInt16LE(o) / 100 / E; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y1 = Math.max(y1, b.readInt16LE(o + 2) / 100 / E); }
    assert.ok(Math.abs(x0 + .5) < .02 && Math.abs(x1 - .5) < .02, `${n}: va de ${x0.toFixed(3)} a ${x1.toFixed(3)}`); const alto = Math.max(...PERFIL[clase]); assert.ok(y1 < alto + .02 && y1 > alto * .6, `${n}: ${y1.toFixed(3)} de alto, el choque dice ${alto}`);
  }
});

test('edificios: cada casa y cada resto tiene su archivo, del tamaño que dice la tabla, y se apoya en el mismo piso que la hoja de siempre', async () => {
  const { CAJAS } = await import('../src/data/cajas.js'), f = readFileSync(new URL('../src/render/edificios_nuevos.js', import.meta.url), 'utf8');
  const H = [...f.matchAll(/(\w+): \['\.\.\/(assets\/world\/enemies\/edificios\/\w+\.png)', (\d+), (\d+), (\d+), (\d+), (\d+)(?:, (\d+))?\]/g)].map(m => [m[1], m[2], ...m.slice(3).map(v => (v ? +v : 5))]);
  assert.equal(H.length, 58);   // el puesto y sus 3 restos; 6 casas y 3 restos de cada una; las demas estructuras, 20, y sus 10 restos
  // (cada resto se ubica con la hoja del edificio entero)
  const DE = { bldg: 'bldg', resto_puesto: 'bldg', resto_casa: 'casa_campo', resto_deposito: 'depot', resto_carpa: 'tent', resto_camion: 'radar', resto_tanque: 'tanque_comb', resto_esquila: 'galpon_esquila', resto_costa: 'galpon_costa', resto_pcampo: 'puesto_campo', resto_faro: 'faro' };
  for (const [k, ruta, , y, w, h, e, giros] of H) {
    const b = readFileSync(new URL('../' + ruta, import.meta.url)); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [w * e * giros, h * e * 2], k);
    const q = k.replace(/_\d+$/, ''), c = CAJAS[DE[q] || q]; assert.ok(c, k); const piso = c.box.y1 + 1; assert.ok(Math.abs(y + h - piso) <= (q === 'muelle' ? 4 : 3), `${k}: termina en ${y + h} y el piso esta en ${piso}`);
  }
});

test('globos del tutorial: cada carita y el liso tienen su archivo, con sus cinco poses, y el dibujo tapa la elipse que choca', async () => {
  const { CAJAS } = await import('../src/data/cajas.js'), { GLOBO } = await import('../src/core/hitbox.js'), f = readFileSync(new URL('../src/render/edificios_nuevos.js', import.meta.url), 'utf8');
  const H = [...f.matchAll(/(globo_\w+): \['\.\.\/(assets\/world\/enemies\/globos\/\w+\.png)', (\d+), (\d+), (\d+), (\d+), (\d+)\]/g)]; assert.equal(H.length, 5);
  const b = CAJAS.balloon.box, m = 5.6 / (b.x1 - b.x0 + 1);   // metros por pixel del cuadro de siempre (render/enemies.js: 5,6 m de ancho)
  for (const [, k, ruta, x, y, w, h, e] of H) {
    const g = readFileSync(new URL('../' + ruta, import.meta.url)); assert.deepEqual([g.readUInt32BE(16), g.readUInt32BE(20)], [w * e * 5, h * e * 2], k);
    assert.ok((24 - x) * m >= GLOBO.A && (+x + +w - 24) * m >= GLOBO.A && ((b.y0 + b.y1 + 1) / 2 - y) * m >= GLOBO.B && (+y + +h - (b.y0 + b.y1 + 1) / 2) * m >= GLOBO.B, k);
  }
});

test('LAS ISLAS: cada estructura fina y su rota tienen su malla, y miden lo mismo que la de antes', async () => {
  const lee = k => { const s = readFileSync(new URL(`../assets/mallas/${k}.js`, import.meta.url), 'utf8'), M = JSON.parse(s.slice(s.indexOf(']=') + 2, s.lastIndexOf(';'))); const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; M.pos.forEach((v, i) => { a[i % 3] = Math.min(a[i % 3], v); b[i % 3] = Math.max(b[i % 3], v); }); assert.equal(M.pos.length, M.tris * 9); assert.equal(M.col.length, M.tris * 3); return b.map((v, i) => v - a[i]); };
  const f = readFileSync(new URL('../src/systems/islas/teatro3d.js', import.meta.url), 'utf8'), F = [...f.matchAll(/(\w+): \['(\w+_fina)', '(\w+_rota)', ([\d.]+)\]/g)];
  assert.equal(F.length, 4);   // (el puesto tiene ademas bolsas y turba alrededor: el cuerpo mide igual, la malla llega un poco mas lejos)
  for (const [, m, fina, rota, largo] of F) { const v = lee(m), n = lee(fina); lee(rota); assert.ok(Math.abs(Math.max(v[0], v[2]) - largo) < .01, m); const q = Math.max(n[0], n[2]) / largo; assert.ok(q > .85 && q < 1.5, `${m}: ${Math.max(n[0], n[2])} contra ${largo}`); }
  const v = lee('base_costera'), n = lee('base_costera_fina'); lee('base_costera_rota'); for (const i of [0, 2]) assert.ok(Math.abs(n[i] / v[i] - 1) < .1, `base ${i}: ${n[i]} contra ${v[i]}`);
});

// OPTIMIZACION (23/12/2026): lo que se saltea no puede cambiar lo que se ve
test('el agua: el tope de una fila y el de una ola nunca quedan por debajo de la altura real', async () => {
  const { seaHFila, seaHConFila, topeFila, topeOla, olaBump } = await import('../src/core/sea.js');
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;   // (sorteo fijo: siempre los mismos casos)
  for (let i = 0; i < 20000; i++) {
    const wz = r() * 5000, t = r() * 300, wx = r() * 600 - 300, cl = ['calm', 'wind', 'storm', undefined][i % 4], f = seaHFila(wz, t);
    assert.ok(seaHConFila(f, wx, wz, t, cl) <= topeFila(f, cl) + 1e-9);
    const o = { h: r() * 14, wz: i % 3 ? 2 + r() * 9 : 0, hw: i % 2 ? 5 + r() * 40 : 0, gapX: r() * 20 - 10, gapW: i % 5 ? 0 : 3 + r() * 9 }, dz = r() * 80 - 40;
    assert.ok(olaBump(o, wx, dz) <= topeOla(o, dz) + 1e-9);
  }
});
test('LAS ISLAS: el hilo aparte pasa a media precision igual que three', async () => {
  const { WORKER_SRC } = await import('../src/systems/islas/mundo.js'), { DataUtils } = await import('three');
  let sale = null; const yo = {}; new Function('self', 'postMessage', WORKER_SRC)(yo, d => { sale = d.u; });
  const f = new Float32Array(200000); for (let i = 0; i < f.length; i++) f[i] = (i % 2 ? -1 : 1) * 2 ** ((i % 4000) / 100 - 28) * (1 + (i % 97) / 97);
  f[0] = 0; f[1] = -0; f[2] = 65504; f[3] = 1; const v = f.map(x => Math.max(-65504, Math.min(65504, x)));
  yo.onmessage({ data: { cmd: 'media', f: v } });
  for (let i = 0; i < v.length; i++) if (sale[i] !== DataUtils.toHalfFloat(v[i])) assert.fail(`${v[i]}: ${sale[i]} != ${DataUtils.toHalfFloat(v[i])}`);
});

// EL TUTORIAL (23/12/2026)
test('tutorial: las chafitas tiradas antes de la explicacion no dan el paso por hecho', async () => {
  const tut = await import('../src/systems/tutorial.js'), dt = 0.1, foto = (q, nube) => ({ alt: 10, misilVivo: true, hud: true, enVuelo: true, chafQ: q, chafitas: nube });
  tut.empezar([{ dice: 'X', chafitas: 3, sigue: [{ chafitas: true, consigna: 'tutC_chafitas' }] }, { dice: 'Y' }]);
  for (let i = 0; i < 30; i++) tut.tick(dt, foto(3, true), {});   // la nube vieja sigue en el aire, sin gastar ninguna
  assert.equal(tut.estado().id, 'X'); assert.equal(tut.consigna().hecho, false);
  tut.tick(dt, foto(2, true), {}); assert.equal(tut.consigna().hecho, true);
});
test('tutorial: el poder RASANTE se explica como es hoy (no te hace invencible) y el cartel pide la altura de verdad', async () => {
  const { RAS_LIBRE, PERF_ALT } = await import('../src/data/tuning.js'), { STRINGS } = await import('../src/data/strings.js'), { AGU } = await import('../src/core/aguante.js');
  const lee = f => readFileSync(new URL(f, import.meta.url), 'utf8');
  if (RAS_LIBRE.ON) for (const t of [lee('../src/data/tutorial.js').replace(/^\s*\/\/.*$/gm, ''), STRINGS.es.demoRas3n, STRINGS.es.demoRas3ok, STRINGS.en.demoRas3n, STRINGS.en.demoRas3ok])
    assert.ok(!/indestruct|invencible|invincible|nadie te toca/i.test(t), t.length < 200 ? t : 'data/tutorial.js');
  assert.ok(STRINGS.es.tutC_perfecto.includes(String(PERF_ALT).replace('.', ',') + ' METROS POR ' + AGU.CARGA), STRINGS.es.tutC_perfecto);
  assert.ok(STRINGS.en.tutC_perfecto.includes(PERF_ALT + ' METERS FOR ' + AGU.CARGA), STRINGS.en.tutC_perfecto);
});
test('tutorial: antes de lanzar el poder RASANTE no hay olas (24/12)', async () => {
  const { TUTORIAL_ETAPAS } = await import('../src/data/tutorial.js'), p = TUTORIAL_ETAPAS[0].pasos, k = p.findIndex(q => q.dice === 'TUT2_RASANTE');
  assert.ok(k > 0); for (const q of p.slice(0, k + 1)) assert.ok(!q.obstacles, q.dice);
  assert.ok(p.find(q => q.libre).obstacles > 0, 'el vuelo libre se quedo sin olas');
});
test('tutorial: el cañon avisa de los toques sueltos, y la poscombustion contra el misil se cuenta DESPUES de la pirueta (24/12)', async () => {
  const { TUTORIAL_ETAPAS, TUT_SCENES } = await import('../src/data/tutorial.js'), e = TUTORIAL_ETAPAS[1], ids = e.pasos.map(p => p.dice);
  for (const [t, re] of [[TUT_SCENES.TUT2_CALOR.lineas[0].es, /de a un tiro/], [TUT_SCENES.TUT2_CALOR.lineas[0].en, /one shot/], [e.consejos.es[0], /de a un tiro/], [e.consejos.en[0], /single shots/]]) assert.match(t, re);
  const dice = id => TUT_SCENES[id].lineas.findIndex(l => /poscombusti/i.test(l.es)), con = ids.filter(id => dice(id) >= 0);
  assert.deepEqual(con, ['TUT2_MOMENTUM']);   // prenderla con el misil atras lo esquiva: antes, le ganaria a la leccion del freno
  assert.ok(ids.indexOf('TUT2_MOMENTUM') > ids.indexOf('TUT2_MISIL_COLA'));
  const l = TUT_SCENES.TUT2_MOMENTUM.lineas[dice('TUT2_MOMENTUM')]; assert.ok(l.ingame && l.en && !/%/.test(l.es));
});
test('tutorial: LAS ISLAS, en vuelo frases cortas y las pausas, las menos (24/12)', async () => {
  // el autor: "no puede leer un textazo A MENOS qe se pause"; "tienen qe ser los menos porqe sino estas todo el tiempo pausando el tutorial"
  const { TUT_SCENES, TUTORIAL_ETAPAS } = await import('../src/data/tutorial.js'), TOPE = { 4: 2 };   // (las etapas 1 a 3 quedan como estaban: "qedo conforme")
  const corta = l => { assert.ok(l.es.length <= 65, l.id + ' ' + l.es.length + ': ' + l.es); assert.ok(l.en.length <= 75, l.id + ' en ' + l.en.length + ': ' + l.en); };
  for (const e of TUTORIAL_ETAPAS.filter(e => TOPE[e.etapa])) {
    let pausas = 0;
    for (const p of e.pasos) {
      for (const id of [p.dice, p.alTrabar, ...(p.charla || []).map(c => c.id)]) for (const l of (TUT_SCENES[id] || {}).lineas || []) { if (l.ingame) corta(l); else pausas++; }
      if (p.remate) corta(TUT_SCENES[p.remate].lineas[0]);
    }
    assert.ok(pausas <= TOPE[e.etapa], `etapa ${e.etapa}: ${pausas} pausas`);
  }
});
test('dialogos: ningun personaje nombra un control, y el boton va en su propio cartel (24/12)', async () => {
  // el autor: "Literalmente ningun chat de dialogo deberia estar atado a los controles"; "Los controles se muestran en mensajes separados"
  const { TUT_SCENES, TUTORIAL_ETAPAS } = await import('../src/data/tutorial.js'), { SCENES: CUENTO } = await import('../src/data/story.js');
  const B0 = '(?<![\\p{L}\\d-])', B1 = '(?![\\p{L}\\d])';
  const re = {
    es: new RegExp(`⟦|\\{suelta\\}|[←→↑↓✕◯□△▲▼]|${B0}(?:stick|joystick|cruceta|gatillos?|bot[oó]n(?:es)?|teclas?|teclado|mouse|rueditas?|clics?|apret(?:á|ás|ar|alo|ala)|presion(?:á|a|ás|ar|ado|alo)|puls(?:á|ar)|dos veces (?:[A-Z]|el)|(?:un|otro) toque y)${B1}`, 'iu'),
    en: new RegExp(`⟦|\\{suelta\\}|[←→↑↓✕◯□△▲▼]|${B0}(?:joystick|(?:the|left|right) stick|d-pad|triggers?|buttons?|keys?|keyboard|gamepad|controller|mouse|click|press(?:ing)?|tap(?:ping)?|(?:one|another) tap)${B1}`, 'iu'),
  };
  const nombre = new RegExp(`${B0}(?:[LR][123BT]|SHIFT|CTRL|ESC|ENTER|ESPACIO|SPACE|START|CONTROLES|CONTROLS|(?:mantené|tocá|hold|hit) [A-Z])${B1}`, 'u');
  const malo = (t, l) => re[l].test(t) || nombre.test(t);
  // la regla misma: lo que habia lo agarra, y los giros de siempre pasan
  for (const t of ['mantené LT para apuntar', 'dos veces A, o dos veces D', 'apretá ⟦PAUSA⟧', 'un toque y el tiempo se pone lento', 'soltala con {suelta}']) assert.ok(malo(t, 'es'), t);
  for (const t of ['hold LT to aim', 'tapping the left stick twice', 'drop it with SPACE', 'one tap and time slows']) assert.ok(malo(t, 'en'), t);
  for (const t of ['subí un toque', 'La flecha roja dice de dónde']) assert.ok(!malo(t, 'es'), t);
  assert.ok(!malo('Pichón, stick to me.', 'en'));
  let n = 0;
  for (const sc of [...Object.values(TUT_SCENES), ...Object.values(CUENTO)]) for (const ln of sc.lineas || []) {
    assert.ok(!ln.kb, ln.id + ': una sola redaccion para todos los aparatos');
    for (const l of ['es', 'en']) if (ln[l]) { n++; assert.ok(!malo(ln[l], l), ln.id + ' ' + l + ': ' + ln[l]); }
  }
  assert.ok(n > 400, 'miro ' + n);
  // y no se pierde ningun control: cada momento lo tiene en su mensaje
  const paso = id => TUTORIAL_ETAPAS.flatMap(e => e.pasos).find(p => p.dice === id);
  const mando = p => [...(p.teclas || []), ...(p.sigue || []).flatMap(c => c.teclas || []), ...(p.cartel || []).slice(1)];
  for (const [id, t] of [['TUT1_PAUSA', 'Pause'], ['TUT2_TONEL', 'Tonel'], ['TUT2_RASANTE', 'Rasante'], ['TUT2_MOMENTUM', 'Tempo'], ['TUT3_BLANCO', 'BombaBuque']]) assert.ok(mando(paso(id)).includes(t), id);
  // el cartel sale con la linea y se va cuando la radio se calla
  const tut = await import('../src/systems/tutorial.js'), tic = radio => tut.tick(0.1, { hud: true, enVuelo: true, alt: 30, radio, inp: {} }, TUT_SCENES);
  tut.empezar([paso('TUT1_PAUSA'), { dice: 'TUT1_PICADA', sigue: [{ altBajo: 1, consigna: 'tutC_baja' }] }]);
  let a = null; for (let i = 0; i < 80 && !a; i++) a = tic(false);
  assert.equal(a.tipo, 'radio'); assert.deepEqual([tut.consigna().clave, tut.consigna().teclas], ['tutC_verMandos', ['Pause']]);
  for (let i = 0; i < 60; i++) tic(true); assert.equal(tut.consigna().clave, 'tutC_verMandos', 'mientras habla');
  tic(false); assert.ok(!tut.consigna() || tut.consigna().clave !== 'tutC_verMandos', 'y se va');
  tut.empezar([paso('TUT4_LIBRE')]); let dijo = false;
  for (let i = 0; i < 200 && !dijo; i++) { const b = tut.tick(0.1, { hud: true, enVuelo: true, alt: 30, radio: false, inp: {}, isla: { roto: true } }, TUT_SCENES); dijo = !!b && b.linea === TUT_SCENES.TUT4_EYECCION.lineas[0]; }
  assert.ok(dijo); assert.deepEqual([tut.consigna().clave, tut.consigna().teclas], ['tutC_eyecta', ['Eyecta']]);
  tut.empezar([]);
});
test('tutorial: LAS ISLAS cuenta cada tema una vez, cuando pasa, sin pisar la radio ni frenar (24/12)', async () => {
  const { TUTORIAL_ETAPAS, TUT_SCENES } = await import('../src/data/tutorial.js'), tut = await import('../src/systems/tutorial.js');
  const pasos = TUTORIAL_ETAPAS[3].pasos, p = pasos.find(q => q.libre), k = pasos.indexOf(p);
  for (const c of p.charla) for (const l of TUT_SCENES[c.id].lineas) { assert.ok(l.ingame && l.en, c.id); assert.ok(!/nafta|⟦|cruceta|[LR]1|%/.test(l.es), l.es); }
  assert.match(TUT_SCENES.TUT4_EYECCION.lineas[1].es, /nuestra zona paga mucho más que en la enemiga/);
  const { EYECCION_PREMIO: E } = await import('../src/data/islas_teatro.js'); assert.ok(E.arg > E.neutral && E.neutral > E.gb);   // lo que la linea promete
  const quien = l => Object.keys(TUT_SCENES).find(id => TUT_SCENES[id].lineas.includes(l));
  const corre = (seg, isla, radio = false) => { const o = []; for (let i = 0; i < seg * 10; i++) { const a = tut.tick(0.1, { hud: true, enVuelo: true, alt: 30, isla, radio }, TUT_SCENES); if (a && a.tipo === 'radio') o.push(quien(a.linea)); } return o; };
  const arranca = d => { tut.empezar(pasos, d); corre(4, {}); assert.ok(tut.libre()); };
  tut.empezar(pasos, 0); arranca(k);
  assert.deepEqual(corre(5, { tierra: true }), [], 'el tema tranquilo espera el silencio');
  assert.deepEqual(corre(30, { tierra: true }), ['TUT4_RELIEVE_CH'], 'una sola vez');
  assert.deepEqual(corre(30, { medioTanque: true, peligro: true }), [], 'con alguien encima no se charla');
  assert.deepEqual(corre(2, { encima: true, vienen: true }, true), [], 'con la radio ocupada, nada');
  assert.deepEqual(corre(1, { encima: true }), ['TUT4_ENCIMA']);
  corre(0.1, { trabada: true }, true); assert.deepEqual(corre(1, {}), ['TUT4_TRABADA'], 'lo de la bomba espera a la radio');
  corre(0.1, { noEstallo: true }, true); corre(9, {}, true); assert.deepEqual(corre(1, {}), [], 'viejo, ya no');
  assert.deepEqual(corre(1, { roto: true }), ['TUT4_EYECCION', 'TUT4_EYECCION']);
  arranca(k); assert.deepEqual(corre(30, { tierra: true, roto: true }), [], 'REINTENTAR no repite');
  tut.empezar(pasos, 0); arranca(k); assert.deepEqual(corre(245, {}), ['TUT4_EYECCION', 'TUT4_EYECCION'], 'a los 4 minutos se cuenta igual');
  tut.empezar([]);
});
test('la bomba errada dice por que, y en el tutorial la radio dice que corregir', async () => {
  const { alSoltar, motivo, corrige } = await import('../src/core/guia_bomba.js'), { STRINGS } = await import('../src/data/strings.js');
  const tut = readFileSync(new URL('../src/data/tutorial.js', import.meta.url), 'utf8'), h = o => ({ enAtaque: true, listo: false, alt: 0, ejeD: 60, ...o });
  // muy bajo gana a muy antes: desde ahi el verde no llega nunca
  for (const [o, ras, k, clave] of [[{ alt: 1, ejeD: 400 }, false, 'corta', 'rot_ibasBajo'], [{ ejeD: 400 }, false, 'corta', 'rot_muyAntes'], [{}, false, 'corta', 'rot_antes'], [{ alt: 1 }, true, 'corta', 'rot_antes'],
    [{ ejeD: -40 }, false, 'larga', 'rot_soltoTarde'], [{ alt: -1 }, false, 'larga', 'rot_ibasAlto'], [{ listo: true }, false, 'corta', 'rot_corta'], [{ ejeD: -40 }, false, 'costado', 'rot_costado']]) {
    const m = motivo(k, alSoltar(h(o), ras)); assert.equal(m, clave);
    for (const l of ['es', 'en']) assert.ok(STRINGS[l][m], l + ' ' + m);
  }
  for (const m of ['rot_ibasBajo', 'rot_ibasAlto', 'rot_muyAntes', 'rot_soltoTarde', 'rot_sinSoltar', 'rot_sinMira', null]) {
    const banco = tut.match(new RegExp(corrige(m) + ": '(\\w+)'")); assert.ok(banco && tut.includes(`banco('${banco[1]}'`), 'sin linea de radio: ' + m);
  }
});
test('tutorial: antes del buque hay una charla de radio que no frena y tiene su ingles', async () => {
  const { TUTORIAL_ETAPAS, TUT_SCENES } = await import('../src/data/tutorial.js'), p = TUTORIAL_ETAPAS[2].pasos, k = p.findIndex(q => q.dice === 'TUT3_CHARLA');
  assert.equal(p[k + 1].dice, 'TUT3_BLANCO'); assert.ok(p[k].acerca > 1 && !p[k].sigue);
  for (const l of TUT_SCENES.TUT3_CHARLA.lineas) { assert.ok(l.ingame, l.es); assert.ok(l.en, l.es); }
});
// LOS SONIDOS QUE SE CORTABAN (23/12/2026, el autor: "cuando exploto la bomba en el tutorial la bomba se corto el sonido")
test('audio: el dialogo deja terminar la explosion, la pausa la frena y la retoma, y una copia libre se usa antes que cortar', async () => {
  const quita = [], pon = (k, v) => { const d = Object.getOwnPropertyDescriptor(globalThis, k); quita.push(() => d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k]); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); };
  const todos = [], fijo = new Proxy(() => fijo, { get: (_, p) => p === Symbol.toPrimitive ? () => 0 : fijo, set: () => true });
  pon('Audio', class { constructor(src) { Object.assign(this, { src, paused: true, ended: false, currentTime: 0, duration: 9, volume: 1 }); todos.push(this); } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } addEventListener() { } });
  pon('document', { getElementById: () => null, addEventListener() { }, createElement: () => fijo, querySelector: () => null });
  pon('window', { addEventListener() { } }); pon('localStorage', { getItem: () => null, setItem() { } }); pon('requestAnimationFrame', () => 0);
  try {
    const a = await import('../src/systems/audio.js?cortes'), boom = () => todos.filter(x => /xheavy/.test(x.src)), suenan = () => boom().filter(x => !x.paused).length;
    assert.equal(a.sfxOne('exXheavy', 1, true), true); a.sfxOne('lv1'); const lv = todos.find(x => /lv1/.test(x.src));
    a.pausarAudio(true, false); assert.equal(suenan(), 1, 'el dialogo corto la bomba'); assert.ok(lv.paused, 'el motor se calla en el dialogo');
    a.pausarAudio(true, true); assert.equal(suenan(), 0, 'la pausa calla todo');
    a.pausarAudio(true, false); assert.equal(suenan(), 1, 'al volver al dialogo la bomba sigue'); assert.ok(lv.paused);
    a.pausarAudio(false); assert.ok(!lv.paused, 'el motor sigue al cerrar el dialogo');
    a.pausarAudio(true); a.pausarAudio(false, false, false); assert.equal(suenan(), 0, 'salir al menu no lo retoma');
    a.sfxOne('exXheavy', 1, true); a.pausarAudio(true); a.cortarSonidos(); a.pausarAudio(false); assert.equal(suenan(), 0, 'reiniciar tampoco');
    const viento = () => todos.filter(x => /wave_fly/.test(x.src) && !x.paused);
    for (let i = 0; i < 30; i++) assert.equal(a.sfxCada('waveFly', 2.5), true); assert.equal(viento().length, 1, 'el roce repite el viento cada cuadro');
    viento()[0].currentTime = 2.6; a.sfxCada('waveFly', 2.5); assert.equal(viento().length, 2, 'si el roce sigue, entra otra rafaga');
    // el motor que se apaga (25/12): una vez, justo cuando la palanca llega a 0; no suena sin palanca, ni al frenar, ni fuera del vuelo
    const apaga = () => todos.filter(x => /apagado/.test(x.src) && !x.paused).length, w = (gas, state = 'play') => a.updateSfx(0.016, { state, gas, plane: { y: 30 }, cfg: {}, soldiers: [], motorK: gas ? 1 : 0 });
    w(0); w(0); assert.equal(apaga(), 0, 'arranca apagado y suena igual'); w(0.25, 'takeoff'); w(0, 'landing'); w(0); assert.equal(apaga(), 0, 'sono fuera del vuelo');
    w(0.25); w(0); assert.equal(apaga(), 1, 'la palanca llego a 0 y no sono'); for (let i = 0; i < 5; i++) w(0); assert.equal(apaga(), 1, 'se repite');
    const v = (paused, t) => ({ paused, ended: false, currentTime: t });
    assert.equal(a.copiaLibre({ i: 0, a: [v(false, 1), v(true, 0), v(false, 2)] }), 1); assert.equal(a.copiaLibre({ i: 0, a: [v(false, 1), v(false, 5), v(false, 2)] }), 1);
  } finally { quita.reverse().forEach(f => f()); }
});

// LA MUSICA PROPIA DEL INVENCIBLE (24/12/2026, el autor: «puestas en secuencia» · «que me permita cambiar entre estas 3 nada mas»)
test('audio: la salida con musica propia arranca cada vez con la que sigue, desde cero, y a mano solo se mueve entre las suyas', async () => {
  const { LIBRO_VUELO } = await import('../src/data/libro_vuelo.js'), lista = LIBRO_VUELO.find(m => m.id === 'r5').musica;
  assert.equal(lista[0], 'invencible/ultima_chance_3.m4a', 'arranca por la que sigue los momentos');
  for (const m of lista) assert.ok(existsSync(new URL('../assets/music/' + m, import.meta.url)), m);
  assert.deepEqual(LIBRO_VUELO.filter(m => m.musica).map(m => m.id), ['r5'], 'las demas salidas, como siempre');
  const quita = [], pon = (k, v) => { const d = Object.getOwnPropertyDescriptor(globalThis, k); quita.push(() => d ? Object.defineProperty(globalThis, k, d) : delete globalThis[k]); Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true }); };
  const fijo = new Proxy(() => fijo, { get: (_, p) => p === Symbol.toPrimitive ? () => 0 : fijo, set: () => true }), todos = [];
  pon('Audio', class { constructor(src) { Object.assign(this, { paused: true, volume: 1, oye: {} }); this.src = src || ''; todos.push(this); } get src() { return this.s; } set src(v) { this.s = v; this.currentTime = 0; /* (como el de verdad: cargar vuelve a cero) */ } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } addEventListener(e, f) { this.oye[e] = f; } cloneNode() { return new globalThis.Audio(this.src); } });
  pon('document', { getElementById: () => null, addEventListener() { }, createElement: () => fijo, querySelector: () => null });
  const CHAMOIDE = '../assets/music/original/instrumental/chamoide.m4a';
  pon('window', { addEventListener() { } }); pon('localStorage', { getItem: k => k === 'rasante_tema_fijo' ? CHAMOIDE : null, setItem() { } }); pon('requestAnimationFrame', () => 0);
  try {
    const a = await import('../src/systems/audio.js?propia');
    assert.equal(a.temaMenuNombre(), 'CHAMOIDE', 'con un tema fijo en OPCIONES');
    a.setRunMusic(false, 0, undefined, false, 'lista:original/instrumental/fenretardo.mp3|original/instrumental/chamoide.m4a', true, false); a.updateMusic('play'); a.updateMusic('campmenu'); a.updateMusic('libroavion', true);   // viene del tutorial y pasa por los menus
    const vuela = l => { a.setRunMusic(false, 0, undefined, false, l && 'propia:' + l.join('|'), true, true); a.updateMusic('takeoff'); return a.currentTrackName(); };
    const tres = ['invencible/ultima_chance_1.m4a', 'invencible/ultima_chance_2.m4a', 'invencible/ultima_chance_3.m4a'], n = i => 'ÚLTIMA CHANCE ' + i;
    assert.deepEqual([1, 2, 3, 4].map(() => vuela(tres)), [n(1), n(2), n(3), n(1)]);
    const suena = todos.find(x => /ultima_chance/.test(x.src)); assert.ok(suena);
    suena.currentTime = 80; vuela(tres); assert.equal(suena.currentTime, 0, 'reiniciar arranca de cero');
    assert.equal(a.musicaFija(), false); assert.equal(a.musicaPropiaElegible(), true);
    a.nextTrack(); assert.equal(a.currentTrackName(), n(3)); a.nextTrack(); assert.equal(a.currentTrackName(), n(1)); a.prevTrack(); assert.equal(a.currentTrackName(), n(3));
    suena.currentTime = 260; suena.oye.ended(); assert.equal(a.currentTrackName(), n(3), 'al terminar se repite la misma'); assert.equal(suena.currentTime, 0);
    const relleno = new Set(Array.from({ length: 40 }, () => vuela(null))); assert.ok(relleno.size > 3, 'sin musica propia, al azar del resto');
    vuela(null); assert.equal(a.musicaPropiaElegible(), false); assert.equal(a.musicaFija(), true); assert.ok(!/CHANCE/.test(a.currentTrackName()), 'otra salida no la hereda');
    // LA MEZCLA DE LA SALIDA CON MUSICA PROPIA (24/12: "la musica se escucha poco"): mas alta que la de relleno, y el radar casi no la baja
    const nivel = l => { vuela(l); a.updateSfx(9, { state: 'results' }); return a.volumenMusicaJuego(); };
    const comun = nivel(null), suya = nivel(tres); assert.ok(suya > comun * 1.2, `${suya} ${comun}`);
    a.detectando(true); a.updateSfx(9, { state: 'results' }); assert.ok(a.volumenMusicaJuego() > suya * 0.85, 'con el radar encima'); a.detectando(false); a.updateSfx(9, { state: 'results' });
    const una = [tres[1]]; assert.equal(vuela(una), n(2)); assert.equal(vuela(una), n(2)); assert.equal(a.musicaFija(), true, 'con una sola no se cambia'); a.nextTrack(); assert.equal(a.currentTrackName(), n(2));
  } finally { quita.reverse().forEach(f => f()); }
});

// LA MUSICA POR MOMENTOS (24/12/2026, a prueba)
test('momentos: la mision avanza en orden, la configuracion fallida vuelve al radar y perder corta todo', async () => {
  const { momentoDe, hastaBorde, ORDEN_MOMENTOS } = await import('../src/core/momentos.js'), { MUSICA_MOMENTOS } = await import('../src/data/musica_momentos.js');
  const corre = fotos => { let m = null; const v = []; for (const f of fotos) { const n = momentoDe(f, m); if (n !== m) v.push(n); m = n; } return v; };
  const se = [{ estado: 'takeoff', alto: true }, { estado: 'play', alto: true }, { estado: 'play', alto: false }, { estado: 'play', alto: true }, { estado: 'pulso' }, { estado: 'play', lanzado: true }, { estado: 'momentum', lanzado: true }, { estado: 'play', lanzado: true, pego: true }, { estado: 'results' }];
  assert.deepEqual(corre(se), ['pista', 'alto', 'radar', 'config', 'lanza', 'impacto']);
  assert.deepEqual(corre([...se.slice(0, 3), { estado: 'play', lanzado: true }, { estado: 'results', lanzado: true }]), ['pista', 'alto', 'radar', 'lanza', 'impacto'], 'el A-4C, sin configuracion');
  assert.deepEqual(corre([...se.slice(0, 5), { estado: 'play' }, { estado: 'pulso' }]), ['pista', 'alto', 'radar', 'config', 'radar', 'config']);
  assert.deepEqual(corre([...se.slice(0, 6), { estado: 'dead', lanzado: true }, { estado: 'play' }]).slice(-2), ['lanza', 'muerte']);
  assert.ok(Math.abs(hastaBorde(1.9, 2) - 0.1) < 1e-9); assert.ok(Math.abs(hastaBorde(1.97, 2) - 2.03) < 1e-9, 'sin aire para agendar: al otro');
  for (const p of Object.values(MUSICA_MOMENTOS)) {
    for (const a of Object.values(p.capas)) assert.ok(existsSync(new URL('../src/' + p.base + a, import.meta.url)), a);
    for (const m of ORDEN_MOMENTOS.slice(0, -1)) {
      const q = p.momentos[m]; if (q.region) assert.ok(p.regiones[q.region], m);
      if (q.sigue) assert.ok(p.regiones[q.sigue].loop, m); else assert.ok(p.regiones[q.region], m);
      assert.deepEqual(Object.keys(q.capas), Object.keys(p.capas), m);
    }
    // LA VOZ DESDE EL ARRANQUE (24/12, el autor: "no escuco el vocal"); solo se calla al configurar el Exocet
    for (const m of ['pista', 'alto', 'radar', 'lanza']) { assert.equal(p.momentos[m].capas.voz, 1, m); assert.ok(!p.sinVoz.includes(p.momentos[m].region), m); }
    assert.ok(p.vozHablando >= 0.5);
  }
});

// LOS BALAZOS EN EL BUQUE (23/12/2026, el autor: "obvio que la vida del buque es infinita con las balas y solo depende de la bomba")
test('buque: las balas dejan marca y nunca lo hunden, tampoco ya hundido por el Exocet, y se borran con el blanco', async () => {
  const { blanco, resetBlanco, armarSistemas, altoEn } = await import('../src/core/blanco.js'), sis = await import('../src/systems/blanco.js'), { run } = await import('../src/core/run.js');
  resetBlanco(true, 'HMS ARDENT', 't21', 'buque'); armarSistemas('HMS ARDENT'); blanco.z = 300; blanco.zPrev = 302;
  const tira = (x, y) => sis.balaBuque({ x, y, z: 301 }, 295, 1);
  for (let i = 0; i < 3000; i++) { const x = -39 + (i * 7.31) % 78; assert.ok(tira(x, blanco.base + Math.max(0, altoEn(x)) * ((i % 10) / 10))); }
  assert.equal(blanco.dano, 0); assert.equal(blanco.hundido, false); assert.ok(blanco.balazos.length > 8 && blanco.balazos.length <= 34, String(blanco.balazos.length));
  for (const b of blanco.balazos) { assert.ok(b.d > 0 && b.d <= 1); assert.ok(b.hoyos.length <= 28 && b.hoyos.every(Number.isFinite)); }
  blanco.hundido = true; const pts = run.score, est = blanco.sistemas.map(q => q.dano).join();
  assert.equal(tira(0, blanco.base + 1), 'visto'); assert.equal(run.score, pts); assert.equal(blanco.sistemas.map(q => q.dano).join(), est);
  assert.equal(tira(0, 200), false); blanco.escapando = true; assert.equal(tira(0, blanco.base + 1), false);
  resetBlanco(true, 'HMS ARDENT', 't21', 'buque'); assert.equal(blanco.balazos.length, 0); resetBlanco(false);
});

// LOS AGUJEROS (23/12/2026, el autor: "si la bomba no explota, impacto sin fuego, solo destruccion" · "si el avion choca con el barco, tambien daño")
test('buque: la bomba que no estalla deja agujero sin fuego, la que estalla los dos, y el choque del avion marca sin sacarle vida', async () => {
  const { blanco, resetBlanco, armarSistemas } = await import('../src/core/blanco.js'), sis = await import('../src/systems/blanco.js'), { obstacles } = await import('../src/core/world.js');
  const arma = () => { resetBlanco(true, 'HMS ARDENT', 't21', 'buque'); armarSistemas('HMS ARDENT'); blanco.z = 100; blanco.zPrev = 102; obstacles.length = 0; };
  arma(); assert.equal(sis.golpe({ x: 4, y: blanco.base + 2, z: 101, t: 0 }, 99), true);   // sin tiempo de armarse: no estalla
  assert.equal(blanco.huecos.length, 1); assert.equal(blanco.huecos[0].k, 0); assert.equal(blanco.marcas.length, 0); assert.ok(!obstacles.some(o => o.type === 'airboom' || o.type === 'sec'));
  arma(); sis.golpe({ x: 4, y: blanco.base + 2, z: 101, t: 9, exocet: true }, 99); assert.equal(blanco.huecos[0].k, 3); assert.equal(blanco.marcas.length, 1);
  arma(); for (let i = 0; i < 20; i++) sis.chocaAvion(-20 + i * 2, blanco.base + 3); assert.equal(blanco.dano, 0); assert.equal(blanco.hundido, false); assert.equal(blanco.huecos.length, 8);
  const n = blanco.marcas.length; sis.chocaAvion(500, 3); assert.equal(blanco.marcas.length, n);
  resetBlanco(true, 'HMS ARDENT', 't21', 'buque'); assert.equal(blanco.huecos.length, 0); resetBlanco(false); obstacles.length = 0;
});

// EL TEXTO BLANCO DE CADA BOMBA (24/12/2026, el autor: "todo tiene que quedar explicado brevemente en el texto blanco")
test('buque: cada resultado de la bomba tiene su explicacion en español y en ingles, y entra en el letrero', async () => {
  const { cuentaGolpe } = await import('../src/core/blanco.js'), txt = (await import('node:fs')).readFileSync(new URL('../src/data/strings.js', import.meta.url), 'utf8');
  for (const k of ['explota', 'estallaTarde', 'atraviesa', 'falla', 'fallacaida', 'dormida']) for (const arde of [true, false]) for (const est of [true, false]) {
    const c = cuentaGolpe(k, arde, est); assert.ok(c.sub, k);
    for (const clave of [c.txt, c.sub]) { const v = [...txt.matchAll(new RegExp('\\b' + clave + ": '((?:[^'\\\\]|\\\\.)*)'", 'g'))]; assert.equal(v.length, 2, clave); assert.ok(v.every(m => m[1].length <= 44), clave); }
  }
  assert.equal(cuentaGolpe('atraviesa', false, false).sub, 'rot_subAtraveso'); assert.equal(cuentaGolpe('falla', false, false).sub, 'rot_subAdentro'); assert.equal(cuentaGolpe('seco'), null);
});

// LO QUE SE ROMPE DEL BUQUE (24/12/2026, el autor: "que varie las zonas donde rompe y si la bomba pega arriba, que rompa mastil y demas")
test('buque: el golpe rompe lo que tiene cerca, no baja la vida, y por donde estaba el palo se pasa', async () => {
  const { blanco, resetBlanco, altoEn, rompeBuque } = await import('../src/core/blanco.js'), { PIEZAS, QUIEN } = await import('../src/data/piezas_buque.js'), { pose, rotaDe } = await import('../src/core/piezas_buque.js'), { BL } = await import('../src/data/blanco.js'), { SHIP_CLASS } = await import('../src/data/ships.js'), { run } = await import('../src/core/run.js');
  const t0 = run.t; run.t = 100;
  for (const nombre of Object.keys(QUIEN)) {
    const D = PIEZAS[QUIEN[nombre][0]]; assert.ok(D.piezas.length <= 12, nombre);
    D.piezas.forEach((q, i) => {
      for (const que of ['bomba', 'exocet', 'avion', 'seca']) {
        run.t = 100; resetBlanco(true, nombre, SHIP_CLASS[nombre] || 't42'); const e = BL.LEN / D.E, x = BL.X + q.x * e, y = blanco.base + (q.corte + q.tope) / 2 * e, antes = altoEn(x);
        rompeBuque(x, y, que); assert.equal(blanco.dano, 0); assert.equal(blanco.hundido, false); if (que !== 'seca') assert.ok(rotaDe(blanco.rotas, D, i), nombre + ' ' + q.tipo + ' ' + que);
        rompeBuque(x, y, que); rompeBuque(x, y, 'exocet'); assert.ok(blanco.rotas.length <= D.piezas.length && new Set(blanco.rotas.map(r => r.i)).size === blanco.rotas.length);
        for (const r of blanco.rotas) if (r.modo === 'vuela' || r.modo === 'mar') { assert.ok(r.agua > 0 && r.agua < 5, nombre + ' cae al agua ' + r.agua); assert.equal(pose(r, D.piezas[r.i], 30), null); }
        run.t = 130; for (let u = 0.01; u < 1; u += 0.02) { const h = altoEn(BL.X + (u - 0.5) * BL.LEN); assert.ok(h >= 0 && Number.isFinite(h)); } if (que !== 'seca' && q.tipo === 'palo') assert.ok(altoEn(x) <= antes + 1e-6);
      }
    });
  }
  // la Ardent sin el palo de proa: a esa altura antes se chocaba y ahora se pasa; el casco sigue estando
  run.t = 100; resetBlanco(true, 'HMS ARDENT', 't21'); const x = BL.X - 12, antes = altoEn(x); blanco.rotas.push({ i: 0, modo: 'vuela', t: 0, s: 1, dir: 1, th: 1, th0: 0, v: [1, 1, 1], w: [0, 0, 0], agua: 1 }, { i: 1, modo: 'vuela', t: 0, s: 1, dir: 1, th: 1, th0: 0, v: [1, 1, 1], w: [0, 0, 0], agua: 1 });
  assert.ok(antes > 25 && altoEn(x) < 13 && altoEn(x) > 8, antes + ' ' + altoEn(x)); resetBlanco(true, 'HMS ARDENT', 't21'); assert.equal(altoEn(x), antes); resetBlanco(false); run.t = t0;
});

// POR DONDE SE PASA (24/12/2026, el autor: "si es un agujero grande y atravesó si, pero tiene que haber agujeros donde si no atravesó no se puede; si entra el
// skyhawk ahi explota y termina de agujerear el buque")
test('buque: se pasa solo por el agujero grande que lo atraveso, y el avion que se mete en uno ciego lo termina de abrir', async () => {
  const { blanco, resetBlanco, altoEn, golpeaCasco, pasoEn, anotaHueco, cuentaGolpe } = await import('../src/core/blanco.js'), { QUIEN } = await import('../src/data/piezas_buque.js'), { BL } = await import('../src/data/blanco.js'), { SHIP_CLASS } = await import('../src/data/ships.js'), { BOMBAS } = await import('../src/data/bombas.js');
  for (const n of Object.keys(QUIEN)) for (const b of Object.values(BOMBAS)) {
    const arma = () => resetBlanco(true, n, SHIP_CLASS[n] || 't42'), V = b.vano, y0 = blanco.base;
    // abierto y grande: arriba de la cubierta, y en la proa a cualquier altura
    arma(); assert.equal(golpeaCasco(0, 12, 'bomba', 0, V), true, n); assert.ok(pasoEn(0, 12) && pasoEn(3, 10) && pasoEn(-3, 14), n); assert.ok(!pasoEn(V * 1.6, 12), n + ' al costado'); assert.ok(!pasoEn(0, 1.5), n + ' por abajo'); assert.equal(blanco.paso, true);
    if (altoEn(0) > 12 + V * 1.2 + 3) assert.ok(!pasoEn(0, 12 + V * 1.2), n + ' por arriba');
    arma(); const px = -BL.LEN * 0.3; assert.equal(golpeaCasco(px, 3, 'bomba', 0, V), true, n + ' proa'); assert.ok(pasoEn(px, 5));
    // ciego: en el medio y abajo no se pasa; el avion que se mete lo abre y el que sigue pasa. La vida no se toca
    arma(); assert.equal(golpeaCasco(0, 4, 'bomba', 0, V), false, n); assert.ok(![2, 4, 6, 9].some(y => pasoEn(0, y)), n + ' ciego'); assert.equal(blanco.paso, false);
    assert.equal(golpeaCasco(1, 6, 'avion', 1), true); assert.ok(pasoEn(0, 6), n + ' lo abrio el avion'); assert.equal(blanco.dano, 0); assert.equal(blanco.hundido, false);
    // chico: la que no estallo, aunque haya atravesado, y el avion contra el casco sano
    arma(); anotaHueco(0, 10, 1, 0); anotaHueco(20, 5, 0, 0); golpeaCasco(-10, 8, 'avion', 0); assert.ok(![[0, 10], [20, 5], [-10, 8]].some(([x, y]) => pasoEn(x, y)), n + ' chico'); assert.equal(blanco.paso, null);
    // el Exocet, siempre; y el agujero abierto no se olvida aunque le sigan pegando
    arma(); assert.equal(golpeaCasco(0, 3, 'exocet', 0), true); for (let i = 0; i < 20; i++) anotaHueco(-20 + i, 4, 0, i); assert.ok(blanco.huecos.length <= 8 && pasoEn(0, 6), n + ' exocet');
    arma(); assert.ok(!pasoEn(0, 12));
  }
  resetBlanco(false);
  assert.equal(cuentaGolpe('explota', true, false, true).sub, 'rot_subArdePaso'); assert.equal(cuentaGolpe('explota', false, false, false).sub, 'rot_subFlotaCiego'); assert.equal(cuentaGolpe('explota', true, true, true).sub, 'rot_subArdeE');
  const txt = (await import('node:fs')).readFileSync(new URL('../src/data/strings.js', import.meta.url), 'utf8');
  for (const c of ['rot_subArdePaso', 'rot_subArdeCiego', 'rot_subFlotaPaso', 'rot_subFlotaCiego']) { const v = [...txt.matchAll(new RegExp('\\b' + c + ": '((?:[^'\\\\]|\\\\.)*)'", 'g'))]; assert.equal(v.length, 2, c); assert.ok(v.every(m => m[1].length <= 44), c); }
});

// LA QUE ROMPE UNA PIEZA Y SIGUE AL MAR (24/12/2026, el autor: "Sí, cambialo")
test('buque: la que rompe un mastil, un radar, la chimenea, la grua o un contenedor sin estallar lo dice con su nombre; la que atraviesa el casco, como siempre', async () => {
  const { blanco, resetBlanco, corteEn, rompeBuque, piezaRota, cuentaGolpe } = await import('../src/core/blanco.js'), { PIEZAS, QUIEN } = await import('../src/data/piezas_buque.js'), { BL } = await import('../src/data/blanco.js'), { SHIP_CLASS } = await import('../src/data/ships.js');
  const SUB = { palo: 'rot_subPalo', radar: 'rot_subRadar', chimenea: 'rot_subChimenea', grua: 'rot_subGrua', carga: 'rot_subCarga' }, vistos = new Set(), txt = (await import('node:fs')).readFileSync(new URL('../src/data/strings.js', import.meta.url), 'utf8');
  for (const n of Object.keys(QUIEN)) { const D = PIEZAS[QUIEN[n][0]];
    for (const q of D.piezas.filter(p => !p.mats)) {
      resetBlanco(true, n, SHIP_CLASS[n] || 't42'); const e = BL.LEN / D.E, x = BL.X + q.x * e, y = blanco.base + (q.corte + (q.tope - q.corte) * 0.75) * e;
      assert.ok(corteEn(x, y) >= 0, n + ' ' + q.tipo); rompeBuque(x, y, 'seca'); assert.equal(piezaRota(x, y), q.tipo, n + ' ' + q.tipo); vistos.add(q.tipo);
      assert.equal(cuentaGolpe('atraviesa', false, false, null, q.tipo).sub, SUB[q.tipo]); assert.equal(cuentaGolpe('atraviesa', false, false, null, q.tipo).txt, 'rot_noEstallo');
    }
    resetBlanco(true, n, SHIP_CLASS[n] || 't42'); assert.equal(piezaRota(BL.X - BL.LEN * 0.45, blanco.base + 3), null);
  }
  assert.deepEqual([...vistos].sort(), Object.keys(SUB).sort()); assert.equal(cuentaGolpe('atraviesa', false, false, null, null).sub, 'rot_subAtraveso'); assert.equal(cuentaGolpe('falla', false, false, null, 'palo').sub, 'rot_subAdentro');
  for (const c of Object.values(SUB)) { const v = [...txt.matchAll(new RegExp('\\b' + c + ": '([^']*)'", 'g'))]; assert.equal(v.length, 2, c); assert.ok(v.every(m => m[1].length <= 44), c); }
  resetBlanco(false);
});

// LOS MARINEROS (24/12/2026, el autor: "soldados y marinos en el barco corriendo y que tambien mueran y/o que disparen desde el buque al avion", "y arreglan")
test('buque: los marineros caminan por la cubierta, tiran, caen y van al fuego; sus tiros rozan al que sigue derecho y erran al que se mueve', async () => {
  const { gente, sinGente, tripula, mueve, alcanza, lugar } = await import('../src/core/marineros.js'), { CUBIERTA, MARINEROS: M } = await import('../src/data/marineros.js'), { PIEZAS, QUIEN, mallaDe } = await import('../src/data/piezas_buque.js'), { SHIP_CLASS } = await import('../src/data/ships.js'), { blanco, resetBlanco } = await import('../src/core/blanco.js');
  let s = 7; const azar = () => (s = (s * 16807) % 2147483647) / 2147483647, anda = (seg, t0, z, g = [], h = [], r = []) => { let t = t0, tiros = 0; for (; t < t0 + seg; t += 1 / 60) { mueve(1 / 60, t, z, g, h, [0, 12], azar, r); tiros += gente.filter(p => p.tiro).length; } return [t, tiros]; };
  for (const k of Object.keys(PIEZAS)) { assert.ok(CUBIERTA[k], k); for (const [a, b, y] of CUBIERTA[k]) assert.ok(b > a && Math.abs(a) < PIEZAS[k].E / 2 && b < PIEZAS[k].E / 2 && y > 3 && y <= PIEZAS[k].cub * 1.5, k); }
  for (const n of Object.keys(QUIEN)) {
    sinGente(); tripula(n, SHIP_CLASS[n] || 't42'); if (n === 'CASCO DE PRÁCTICA') { assert.equal(gente.length, 0); continue; }
    assert.equal(gente.length, PIEZAS[mallaDe(n)].E > 200 ? M.N_GRANDE : M.N, n); const enPie = () => gente.every(p => p.m || p.x >= p.T[0] - 1e-6 && p.x <= p.T[1] + 1e-6 && p.y === p.T[2]);
    const x0 = gente.map(p => p.x); let [t, tiros] = anda(4, 0, 200); assert.ok(tiros > 0, n + ' tiran'); assert.ok(enPie(), n); assert.ok(gente.some((p, i) => Math.abs(p.x - x0[i]) > 3), n + ' corren');
    // la bala baja a uno solo y queda en cubierta; la bomba, a los que tiene cerca, que terminan en el mar. Nadie los reemplaza
    const uno = gente[0]; assert.ok(alcanza(uno.x, uno.y + 1, 'bala', t) >= 1); assert.equal(lugar(uno, t + 9).y, uno.y);
    const c = gente[Math.floor(gente.length / 2)], antes = gente.filter(p => p.m).length, cayeron = alcanza(c.x, c.y, 'bomba', t); assert.ok(cayeron >= 1 && antes + cayeron < gente.length, n + ' quedan vivos'); const bajo = c.m && !c.m.bala ? c : gente.find(p => p.m && !p.m.bala); assert.ok(lugar(bajo, t + 0.3).y > 0); assert.equal(lugar(bajo, t + 6), null);
    const muertos = gente.filter(p => p.m).length; tripula(n, SHIP_CLASS[n] || 't42'); assert.equal(gente.filter(p => p.m).length, muertos);
    // al fuego va la cuadrilla, y nadie queda parado adentro del agujero nuevo
    const h = { x: c.x, y: c.y, r: 8 }; [t] = anda(9, t, 200, [{ x: c.x, y: c.y }], [h]); assert.ok(gente.some(p => p.obra && p.obra.agua) || !gente.some(p => p.arregla && !p.m), n + ' apagan'); assert.ok(enPie(), n);
  }
  // POCOS TIROS Y POCO DAÑO: en una pasada entera (420 a 34, a 105 u/s), derecho roza alguna y nunca pasa de 25 de 100; moviendose, menos de la mitad
  const pasada = mov => { let n = 0; for (let i = 0; i < 30; i++) { sinGente(); tripula('HMS SHEFFIELD', 't42'); let z = 420, t = 0; while (z > 34) { n += mueve(1 / 60, t, z, [], [], [mov ? Math.sin(t * 2) * 9 : 0, 12], azar) ? 1 : 0; t += 1 / 60; z -= 105 / 60; } } return n / 30 * M.DAÑO; };
  const derecho = pasada(false), moviendo = pasada(true); assert.ok(derecho > 1 && derecho < 25 && moviendo < derecho * 0.6, derecho + ' ' + moviendo); if (process.env.VER) console.log('daño por pasada', derecho.toFixed(1), moviendo.toFixed(1));
  resetBlanco(true, 'HMS ARDENT', 't21'); assert.equal(gente.length, 0); tripula('HMS ARDENT', 't21'); alcanza(0, 6, 'exocet', 0); assert.equal(blanco.dano, 0); assert.equal(blanco.marcas.length, 0); resetBlanco(false);
});

// ---- LAS PIEZAS DE LOS MANDOS (24/12, core/mandos.js; docs/sistemas/CONTROLES_ANALISIS.md)
test('mandos: el toque de potencia va a la zona que sigue, mantenida queda donde se suelta, y corregir no salta', async () => {
  const { crearToqueGas, crearPareja, crearTocaOMantiene } = await import('../src/core/mandos.js');
  const toca = (gas, sube, seg) => { const q = crearToqueGas(); q.lee(sube, !sube, gas, 0); return +(gas + q.lee(false, false, gas, seg).salto).toFixed(3); };
  assert.equal(toca(0.6, true, 0.1), 0.75); assert.equal(toca(0.6, false, 0.1), 0.5); assert.equal(toca(0.75, true, 0.1), 1); assert.equal(toca(0.75, false, 0.1), 0.5);
  assert.equal(toca(1, true, 0.1), 1); assert.equal(toca(0, false, 0.1), 0); assert.equal(toca(0.6, true, 0.5), 0.6, 'mantenida no salta');
  const q = crearToqueGas(); q.lee(true, false, 0.6, 0); assert.equal(q.lee(false, true, 0.6, 0.1).salto, 0);
  const p = crearPareja(); assert.ok(!p(true, false, 0)); assert.ok(!p(true, true, 2), 'uno mantenido y el otro recien tocado'); assert.ok(p(true, true, 2.7)); p(false, false, 3); p(true, false, 4); assert.ok(p(true, true, 4.1));
  const m = crearTocaOMantiene(0.5); m(true, 0); assert.ok(m(false, 0.2).toque); m(true, 1); assert.ok(m(true, 1.6).mantiene); assert.ok(!m(false, 1.7).toque);
});
test('glifos: el gatillo del HOTAS no se dibuja como R2 (alla son las chafitas)', async () => {
  const { glifosDe } = await import('../src/render/glifos.js');
  assert.deepEqual(glifosDe('L3 + GATILLO', true).map(g => g.t), ['L3', '+', 'GATILLO']); assert.equal(glifosDe('gatillo', true)[0].t, 'R2');
});
test('sonidos de la bomba: cada uno existe, tiene su grupo, y al pegar manda la explosion', async () => {
  const { TIRO_SON, TIRO_SON_ON } = await import('../src/data/tiro_son.js'), { SFX_DEF } = await import('../src/data/sfx.js'), { BUS_DE, MEZCLA } = await import('../src/data/mezcla.js');
  for (const [k, d] of Object.entries(TIRO_SON)) {
    assert.ok(!k.startsWith('ex'), k + ': las que empiezan con ex cuentan para el tope de explosiones');
    for (const f of d.f) assert.ok(existsSync(new URL('../assets/sfx/' + f, import.meta.url)), 'falta ' + f);
    assert.ok(MEZCLA[d.bus] !== undefined && BUS_DE[k] === d.bus, k + ' sin grupo'); assert.ok(d.v * MEZCLA[d.bus] <= 1, k + ' pasa de 1');
    assert.equal(!!SFX_DEF[k], TIRO_SON_ON, k);
  }
  assert.ok(SFX_DEF.bombaAtascada && SFX_DEF.exXheavy && SFX_DEF.chapa0, 'los de antes siguen, para volver atras');
});
test('Exocet herido: la alarma se apura con cada golpe y no sube de volumen, y el cartel ya no existe', async () => {
  const { EXO_PIL, EXO_ALARMA: A } = await import('../src/data/tuning.js'), { SFX_DEF } = await import('../src/data/sfx.js'), { readFileSync } = await import('node:fs');
  const q = EXO_PIL.VIDA - 1; assert.equal(A.LATE.length, EXO_PIL.VIDA); assert.equal(A.REPITE.length, EXO_PIL.VIDA);
  for (let i = 1; i < q; i++) assert.ok(A.LATE[i] > A.LATE[i + 1], 'titila mas rapido cuanto menos le queda');
  assert.ok(A.REPITE[1] > 0 && A.REPITE[1] < A.REPITE[2] && !A.REPITE[q], 'el ritmo se apura al final y con un golpe no insiste'); assert.ok(A.VOL <= 1 && SFX_DEF.planeFail, 'nunca mas fuerte que las fallas del avion');
  for (const f of ['game.js', 'data/strings.js']) assert.ok(!readFileSync(new URL('../src/' + f, import.meta.url), 'utf8').includes('exo_golpe'), f);
});

// MI CONFIGURACION DEL JOYSTICK (24/12): core/mando_mio.js
test('mando_mio: asignar cambia el boton con la que lo tenia, y nada queda pisado', async () => {
  const { mio, bMio, asigna } = await import('../src/core/mando_mio.js'), m = () => mio.mapa; bMio.reinicia();
  assert.equal(asigna('Gun', [2]), 'Msl'); assert.deepEqual([m().Gun, m().Rasante, m().Msl], [[2], [2], [0]]);   // el rasante sigue al cañon
  bMio.reinicia(); assert.equal(asigna('Rasante', [1]), 'Chapitas'); assert.deepEqual([m().Gun, m().Chapitas], [[0], []]);   // ✕ lo sigue usando el cañon: sin boton
  bMio.reinicia(); assert.equal(asigna('Rasante', [7]), null); assert.equal(asigna('Gun', [9]), null); assert.equal(asigna('Gun', []), null); assert.deepEqual(m().Gun, [0]);
  bMio.reinicia();
});
test('mando_mio: con la combinacion completa no salen los botones sueltos; el toque corto cuenta y lo que ya estaba sigue', async () => {
  const { mio, bMio, asigna, crearTraductor, crearGrabador, ACCIONES: A } = await import('../src/core/mando_mio.js'); bMio.reinicia();
  const tr = crearTraductor(); let t = 0; const lee = (...is) => { const b = []; for (const i of is) b[i] = true; t += 1 / 60; const o = tr.lee(b, t); return Object.keys(A).filter(a => o[A[a]]); };
  asigna('Msl', [6, 2]); asigna('Brake', [2]);
  assert.deepEqual(lee(6), ['MiraB']); assert.deepEqual(lee(6, 2), ['MiraB', 'Msl']); assert.deepEqual(lee(2), []); assert.deepEqual(lee(), []);
  assert.deepEqual(lee(2), []); assert.deepEqual(lee(), ['Brake']); assert.deepEqual(lee(), []);   // menos que la espera: igual sale, una vez
  for (let i = 0; i < 6; i++) lee(2); assert.deepEqual(lee(2), ['Brake']); assert.deepEqual(lee(6, 2), ['MiraB', 'Msl', 'Brake']); lee();
  const g = crearGrabador(), b = (...is) => { const o = []; for (const i of is) o[i] = true; return o; };
  g.empieza(); assert.equal(g.lee(b(0)), null); assert.equal(g.lee(b()), null); g.lee(b(6)); g.lee(b(6, 2)); g.lee(b(6)); assert.deepEqual(g.lee(b()), [6, 2]);
  g.empieza(); g.lee(b()); assert.equal(g.lee(b(9)), 'fijo'); bMio.reinicia();
});
test('mando_mio: en la pantalla PERSONALIZADA todo es borrador: CANCELAR lo devuelve y GUARDAR lo deja', async () => {
  const { mio, bMio, asigna } = await import('../src/core/mando_mio.js'); bMio.reinicia();
  bMio.empieza(); assert.ok(!bMio.cambio()); asigna('Gun', [2]); assert.ok(bMio.cambio()); bMio.termina(false); assert.deepEqual([mio.mapa.Gun, mio.mapa.Msl], [[0], [2]]);
  bMio.empieza(); asigna('Gun', [2]); bMio.termina(true); assert.deepEqual(mio.mapa.Gun, [2]); assert.ok(!bMio.cambio()); bMio.reinicia();
});
test('mando_mio: DESHACER vuelve un cambio por vez, y cuenta lo distinto y lo que falta', async () => {
  const { mio, bMio, asigna } = await import('../src/core/mando_mio.js'); bMio.reinicia(); bMio.empieza();
  assert.ok(!bMio.hayPasos()); asigna('Rasante', [1]); assert.equal(bMio.cuantas(), 2); assert.deepEqual(bMio.faltan(), ['Chapitas']); asigna('Boost', [5]); assert.equal(bMio.cuantas(), 4);
  assert.ok(bMio.deshace()); assert.deepEqual([mio.mapa.Boost, bMio.cuantas()], [[4], 2]); bMio.reinicia(); assert.equal(bMio.cuantas(), 0); bMio.deshace(); bMio.deshace(); assert.equal(bMio.cuantas(), 0); assert.ok(!bMio.deshace()); bMio.termina(false);
});
test('PERSONALIZADA: con una accion sin boton no se guarda ni se cierra; lo guardado de antes incompleto se arregla solo (24/12)', async () => {
  const { mio, bMio, asigna } = await import('../src/core/mando_mio.js'); bMio.reinicia(); bMio.empieza();
  asigna('Rasante', [1]); assert.equal(bMio.termina(true), false); assert.ok(bMio.cambio(), 'se cerro'); assert.deepEqual(mio.mapa.Chapitas, []);
  assert.equal(bMio.termina(false), true); assert.deepEqual(bMio.faltan(), []);
  bMio.empieza(); asigna('Rasante', [1]); asigna('Chapitas', [0, 1]); assert.equal(bMio.termina(true), true); bMio.reinicia();
  const ls = globalThis.localStorage, g = JSON.parse(JSON.stringify(mio.mapa)); g.Rasante = [1]; g.Chapitas = [];
  globalThis.localStorage = { getItem: k => k === 'rasante_mando_mio' ? JSON.stringify(g) : null, setItem() {} };
  try { const v = await import('../src/core/mando_mio.js?viejo'); assert.deepEqual([v.bMio.faltan(), v.mio.mapa.Chapitas, v.mio.mapa.Rasante], [[], [1], [0]]); } finally { globalThis.localStorage = ls; }
});
test('tec_mio: las teclas se intercambian, nunca queda una accion sin tecla, y los textos dicen las propias (24/12)', async () => {
  const { tec, bTec, asignaTec, traduceTec, textoTec, ACC_TEC } = await import('../src/core/tec_mio.js'), { STRINGS } = await import('../src/data/strings.js'); bTec.reinicia(); bTec.empieza();
  for (const a in ACC_TEC) for (const b in ACC_TEC) { asignaTec(a, ACC_TEC[b]); assert.deepEqual(bTec.faltan(), []); assert.equal(new Set(Object.values(tec.mapa).map(x => x[0])).size, Object.keys(ACC_TEC).length); }
  bTec.reinicia(); assert.equal(asignaTec('Chapitas', 'KeyL'), null); assert.deepEqual([traduceTec('KeyL'), traduceTec('KeyC'), traduceTec('ArrowUp')], ['KeyC', '', 'ArrowUp']);
  assert.equal(asignaTec('Gun', 'KeyV'), 'Rasante'); assert.deepEqual([traduceTec('KeyV'), traduceTec('Space')], ['Space', 'KeyV']);
  assert.equal(textoTec('↓ + ESPACIO'), '↓ + V'); assert.equal(textoTec('C'), 'L'); assert.equal(asignaTec('Boost', 'ShiftRight'), null); assert.equal(textoTec('SHIFT izq'), 'SHIFT der');
  for (const c of ['Escape', 'Enter', 'ArrowUp', 'KeyM', 'KeyN', 'F9', 'ControlLeft']) assert.equal(asignaTec('Gun', c), false, c);
  for (const l of ['es', 'en']) for (const a in ACC_TEC) assert.ok(STRINGS[l]['tec_' + a], l + a);
  assert.equal(bTec.termina(false), true); bTec.reinicia();
});
test('guardado: con el borrador abierto nada va al disco hasta GUARDAR; DESCARTAR y cerrar vuelven todo (24/12)', async () => {
  const G = await import('../src/core/guardado.js'), ls = globalThis.localStorage, d = {}; globalThis.localStorage = { getItem: k => d[k] ?? null, setItem(k, v) { d[k] = String(v); }, removeItem(k) { delete d[k]; } };
  try {
    const v = { a: 1, b: 1 }, it = k => ({ id: k, nombre: () => k, get: () => v[k], set: x => { v[k] = x; G.poner(k, String(x)); }, claves: [k] }), pon = (k, x) => it(k).set(x); let otro = 0;
    pon('a', 1); assert.equal(d.a, '1', 'sin borrador escribe en el acto'); G.quitar('a'); assert.equal(d.a, undefined);
    G.abre([it('a'), it('b')]); assert.deepEqual(G.cambios(), []); pon('a', 2); pon('b', 5); G.hace('x', () => otro++); assert.deepEqual([d, otro, G.base('a'), G.distinto('a'), G.cambios().length], [{}, 0, 1, true, 2]);
    G.abre([]); assert.equal(G.cambios().length, 2, 'abrir dos veces perdio el borrador');
    G.guarda(['a']); assert.deepEqual([d, G.distinto('a'), G.distinto('b')], [{ a: '2' }, false, true], 'guardar uno solo');
    G.descarta(); assert.deepEqual([v, d, otro, G.abierto()], [{ a: 2, b: 1 }, { a: '2' }, 0, true]);
    pon('b', 9); G.hace('x', () => otro++); G.guarda(); assert.deepEqual([d, otro, G.cambios().length], [{ a: '2', b: '9' }, 1, 0]);
    pon('b', 3); G.cierra(); assert.deepEqual([v.b, d.b, G.abierto()], [9, '9', false], 'irse sin guardar');
  } finally { globalThis.localStorage = ls; }
});

test('piruetas: cada una tiene su sonido, el golpe cae adentro de la maniobra y el segundo tonel seguido es el doble', async () => {
  const { PIRUETA_SON, SONES, TONEL_DOBLE } = await import('../src/data/piruetas_son.js');
  const { entrada, cual } = await import('../src/systems/piruetas_son.js');
  const { MOVES } = await import('../src/data/moves.js');
  const { SFX_DEF } = await import('../src/data/sfx.js');
  const { BUS_DE } = await import('../src/data/mezcla.js');
  for (const id in MOVES) assert.ok(SONES[PIRUETA_SON[id]], 'sin sonido: ' + id);
  for (const n in SONES) { const s = SONES[n], d = SFX_DEF[s.k]; assert.equal(BUS_DE[s.k], 'vuelo'); assert.ok(existsSync(new URL('../assets/sfx/' + d.f[0], import.meta.url)), n); }
  for (const id in MOVES) { const s = SONES[PIRUETA_SON[id]], e = entrada(s, MOVES[id].dur); assert.ok(e >= s.desde && s.pico - e <= MOVES[id].dur, id); }
  assert.equal(cual({ id: 'tonel' }, 10), PIRUETA_SON.tonel);
  assert.equal(cual({ id: 'tonel' }, 11), TONEL_DOBLE.son);
  assert.equal(cual({ id: 'tonel' }, 20), PIRUETA_SON.tonel);
  assert.equal(cual({ id: 'tonel' }, 1), PIRUETA_SON.tonel, 'otra partida: el reloj vuelve a cero');
});

// ================= EL COMPAÑERO QUE CARGA AL LADO TUYO (24/12) =================
test('chancha: el compañero se mueve colgado como vos, sin saltos, y se va cuando te soltas', async () => {
  const ch = await import('../src/systems/chancha.js'), { colgado, flotar } = await import('../src/core/vaiven.js');
  const DT = 1 / 60, desv = a => { const m = a.reduce((q, v) => q + v, 0) / a.length; return Math.sqrt(a.reduce((q, v) => q + (v - m) ** 2, 0) / a.length); };
  ch.resetChancha(); assert.equal(ch.pedir({ fuelOn: true, enPasillo: true, viva: true, t: 999, siempre: true, eta: 1, kmh: 300 }), 'ok');
  const paso = (suelta, lejos) => { const s = ch.snapshot() || { bx: 0, by: 0 }; ch.tick(DT, { inPlay: true, score: 0, planeX: lejos ? 90 : s.bx, planeY: s.by, fuel: 10, kmh: 300, compa: true, suelta }); return ch.compaCarga(); };
  let c = null, antes = null, salto = 0; const G = [], Y = [], vG = [], vY = [];
  for (let i = 0; i < 60 * 17; i++) {   // (antes de que ella se seque)
    c = paso(false, false); if (!c) continue;
    if (antes) salto = Math.max(salto, Math.abs(c.bank - antes.bank));
    antes = c; if (c.k < 1) continue;
    const s = ch.snapshot(), t = 50 + i * DT, g = colgado(t), f = flotar(t);
    assert.ok(Math.hypot(c.x - s.ox, c.y - s.by, c.z - s.bz) < 1.2, 'enganchado no se va de la canasta');
    G.push(c.bank * 1.05 + c.rol); Y.push(c.y - s.by); vG.push(g.bank * 1.05 + f.rol); vY.push(g.y + f.y / 9.6);
  }
  assert.ok(G.length > 60 * 12, 'llega a la canasta y se queda');
  for (const [a, b, n] of [[G, vG, 'el balanceo'], [Y, vY, 'el sube y baja']]) { const r = desv(a) / desv(b); assert.ok(r > 0.75 && r < 1.7, n + ' del tamaño del tuyo: ' + r.toFixed(2)); }
  assert.ok(salto < 0.12, 'nunca salta de una inclinacion a otra: ' + salto.toFixed(3));
  paso(true, true); for (let i = 0; i < 60 * 5 && c; i++) c = paso(false, true);
  assert.equal(c, null, 'al soltarte se va'); ch.resetChancha();
});

// ================= LA CAMARA Y EL RELEVO (25/12) =================
test('camara: en el pasillo nunca queda bajo la tierra, ni mirando arriba ni con RASANTE; en el mar no cambia nada', async () => {
  const { stepVuelo, pisoTerreno } = await import('../src/systems/vuelo.js'), G = await import('../src/core/geografia.js');
  const { cfg, plane, cam } = await import('../src/core/state.js'), { run } = await import('../src/core/run.js');
  const { GEOGRAFIAS } = await import('../src/data/geografias.js'), { RAS_CAMS } = await import('../src/data/tuning.js');
  const antes = { terrain: cfg.terrain, dist: run.dist, pan: run.camPan, t: run.t, px: plane.x, py: plane.y, vx: plane.vx, vy: plane.vy, cx: cam.x, cy: cam.y }, DT = 1 / 60;
  const suelo = (x, z) => (G.esTierraEn(x, run.dist + z) ? G.alturaSuelo(x, run.dist + z) : 0);
  try {
    cfg.terrain = 'sea'; G.setGeografia(GEOGRAFIAS.km, 9000, 9000);
    let enTierra = 0;
    for (const o of [{}, { pan: -1 }, { ras: RAS_CAMS.cola }, { ras: RAS_CAMS.cola, pan: -1 }, { boost: true }]) for (const x of [-35, 0, 35]) {
      Object.assign(plane, { x, y: 8, vx: 0, vy: 0 }); Object.assign(cam, { x, y: 10 }); run.dist = 0; run.camPan = 0;
      for (let i = 0; run.dist < 9000; i++) {
        run.dist += 130 * DT; run.t = i * DT;
        const quiere = Math.max(suelo(plane.x, 16), suelo(plane.x, 36), suelo(plane.x, 56) - 1) + 1;   // a un metro del pasto
        plane.vy = Math.max(-20, Math.min(26, (quiere - plane.y) * 5)); plane.y = Math.max(plane.y, suelo(plane.x, 16) + 0.5);
        stepVuelo(DT, o);
        const g = suelo(cam.x, 0); if (g <= 0) continue;
        enTierra++; assert.ok(cam.y > g + 0.75, `camara a ${(cam.y - g).toFixed(2)} m del suelo en ${run.dist.toFixed(0)} con ${JSON.stringify(o)}`);
      }
    }
    assert.ok(enTierra > 1000, 'paso por tierra');
    G.setGeografia(null); assert.equal(pisoTerreno(), -Infinity, 'en mar abierto el terreno no manda');
  } finally {
    G.setGeografia(null); cfg.terrain = antes.terrain; run.dist = antes.dist; run.camPan = antes.pan; run.t = antes.t;
    Object.assign(plane, { x: antes.px, y: antes.py, vx: antes.vx, vy: antes.vy }); Object.assign(cam, { x: antes.cx, y: antes.cy });
  }
});

test('relevo: cuando la camara vuelve a buscar al que sigue, el que cae queda donde murio', async () => {
  const { derribar, stepChunk } = await import('../src/core/fx.js'), { obstacles } = await import('../src/core/world.js'), { run } = await import('../src/core/run.js');
  const PA = await import('../src/core/piezas_avion.js'), { PLANES } = await import('../src/data/planes.js'), { FAMILIA } = await import('../src/data/piezas_avion.js');
  const { chunkSeFue } = await import('../src/data/despiece.js'), { upgrade } = await import('../src/core/upgrade.js');
  if (!upgrade('aviones')) return;   // (con el dibujo de antes el que cae no lleva lugar en el mundo)
  const eran = new Map(PA.LISTAS), dist = run.dist, spd = run.spd, azar = Math.random, DT = 1 / 60;
  try {
    for (const k of Object.values(FAMILIA)) PA.LISTAS.set(k, () => null);
    Math.random = () => 0.75; run.spd = 150; run.dist = 5000; obstacles.length = 0;
    const o = derribar({ x: 0, y: 40 }, 'misil', { sel: PLANES.findIndex((_, i) => PA.claveDe({ sel: i })) });
    const paso = v => { run.dist += v * DT; stepChunk(o, DT); };
    for (let i = 0; i < 24; i++) paso(150);
    const murio = o.wz, c0 = run.dist;
    for (let i = 0; i < 42; i++) { paso(-500); assert.ok(o.wz >= murio, 'no retrocede con la camara'); }
    assert.ok(c0 - run.dist > 340 && o.z > 340 && !chunkSeFue(o) && chunkSeFue({ z: o.z }), 'queda lejos, adelante, y no se borra: ' + o.z.toFixed(0));
    assert.ok(o.wz - murio < 110, 'sigue con su inercia, no sale disparado: ' + (o.wz - murio).toFixed(0));
  } finally {
    Math.random = azar; obstacles.length = 0; run.dist = dist; run.spd = spd; PA.LISTAS.clear(); for (const [k, v] of eran) PA.LISTAS.set(k, v);
  }
});

// (25/12) LA BASE VIVA de la cabecera de LAS ISLAS: nada en el camino del avion, los de las calzas se corren antes de que salgas, y todo tiene su malla
test('base viva: la pista queda libre, las calzas salen a tiempo y cada pose tiene malla', async () => {
  const b = await import('../src/systems/islas/base.js'), { SOBREVUELO, PISTA } = await import('../src/data/islas_teatro.js'), { CABECERA, COSAS } = await import('../src/data/islas_base.js');
  const { piso } = await import('../src/systems/islas/pista.js'), suelo = (x, z) => 20 + Math.sin(x / 90) * 2 + Math.cos(z / 70), rot = SOBREVUELO.pista.rumbo * Math.PI / 180, p = { x: 0, z: 0, rot, largo: PISTA.largo, ancho: PISTA.ancho };
  for (let v = -600; v < 600; v += 7) { const x = Math.sin(rot) * v, z = -Math.cos(rot) * v; assert.ok(piso(p, v, suelo) > suelo(x, z) + 0.4, 'el asfalto por arriba del suelo en ' + v); }
  const B = b.crear(p, suelo), v0 = CABECERA - PISTA.largo / 2, lado = o => (o.x * Math.cos(rot) + o.z * Math.sin(rot)), largo = o => (o.x * Math.sin(rot) - o.z * Math.cos(rot)) - v0, vistas = new Set();
  const A = { x: B.x, z: B.z, v: 0 }; let s = 0, v = 0;
  for (let i = 0; i < 60 * 14; i++) {
    const t = i / 60; if (t > 3) v = Math.min(80, v + 18 / 60); s += v / 60; A.v = v; A.x = B.x + Math.sin(rot) * s; A.z = B.z - Math.cos(rot) * s;
    b.paso(B, 1 / 60, A);
    for (const o of B.gente) { const k = b.pose(o, B); if (!k) continue; vistas.add(k); if (v > 3) assert.ok(Math.abs(lado(o)) > 6 || Math.abs(largo(o) - s) > 6, 'nadie en el camino: ' + o.rol + ' a los ' + t.toFixed(1)); }
  }
  assert.ok(B.gente.filter(o => o.rol === 'calza').every(o => o.llego));
  for (const r of B.ruedan) assert.ok(Math.abs(lado(r)) > PISTA.ancho / 2, 'los que andan, fuera del asfalto');
  b.otraVez(B); assert.ok(B.gente.filter(o => o.rol === 'calza').every(o => !o.llego && Math.abs(lado(o)) < 4), 'al reintentar, otra vez en las ruedas');
  b.bomba(B, B.x, B.z); vistas.add(b.pose(B.gente[5], B)); b.paso(B, 7, A); assert.equal(B.susto, 0);
  const faltan = [...new Set([...vistas, ...COSAS.map(c => c[0])])].filter(k => !existsSync(new URL("../assets/mallas/" + k + '.js', import.meta.url)));
  if (faltan.length) console.log('  (base viva: mallas que no estan: ' + faltan.join(', ') + ')');
});

// (25/12) LOS PEÑASCOS DE LOS CERROS: solo en lo alto y en el filo, nunca mas altos de lo que dice (no chocan), y siempre los mismos
test('peñascos: coronan la loma, no salen en el llano ni donde hay algo de la base, y son siempre iguales', async () => {
  const { celda, cresta } = await import('../src/render/riscos_islas.js'), loma = x => 20 + 230 * Math.exp(-((x / 420) ** 2)), nada = () => 0, si = () => true;
  assert.ok(cresta(0, 0, loma).k > 9e-4 && cresta(0, 0, loma).lejos < 1); assert.ok(cresta(2500, 0, loma).k < 1e-4);
  const todas = (H, libre) => { const o = []; for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) o.push(...celda(i, j, H, H, nada, libre)); return o; };
  const L = todas(loma, si); assert.ok(L.length > 40);
  for (const p of L) { assert.ok(p.every(Number.isFinite)); assert.ok(p[4] <= 5.5); assert.equal(p[2], loma(p[1])); assert.ok(Math.abs(p[1]) < 260, 'en el filo'); }
  assert.deepEqual(todas(loma, si), L); assert.equal(todas(() => 60, si).length, 0); assert.equal(todas(loma, () => false).length, 0);
});

// (25/12) LAS BATALLAS EN TIERRA: ellos son mas y avanzan, cada uno por su cuenta; los nuestros se repliegan sin bajas; caen algunos de ellos y
// los camilleros se los llevan; tu pasada los frena; los vehiculos y las estructuras se rompen; nada de esto da puntos
test('batallas: ellos avanzan, los nuestros se repliegan enteros, y tu pasada los clava', async () => {
  const b = await import('../src/systems/islas/batalla.js'), { PELEA, COSAS } = await import('../src/data/islas_batallas.js');
  // (la copia de `npm run check` solo trae los assets que estan en git: sin NINGUNA de las nuevas no se mira; si falta una suelta, avisa)
  const esta = k => existsSync(new URL('../assets/mallas/' + k + '.js', import.meta.url)), alguna = esta('bt_scimitar') || esta('bt_caido_arg'), poses = new Set();
  const hay = k => assert.ok(!alguna || esta(k), 'falta la malla ' + k);
  const correr = (seg, pasa) => {
    const L = b.crear(), B = L[0]; let n = 0, corren = new Set();
    for (let t = 0; t < seg; t += 1 / 30) {
      const cerca = pasa && t % 20 < 1; b.paso(L, 1 / 30, { x: B.x + (cerca ? 0 : 1200), z: B.z - B.fz * -100, alto: cerca ? 40 : 900 }, (x, y, z, e, tipo) => { n++; assert.ok(isFinite(x + y + z + e) && tipo); });
      assert.ok(B.tiros.length <= PELEA.TIROS); for (const o of B.gente) { const k = b.pose(o); if (k) poses.add(k); assert.ok(isFinite(o.x + o.z + o.g)); }
      corren.add(B.grupos[0].gente.filter(o => o.v > 0).length);
    }
    return { L, B, n, corren, i: b.informe(L)[0] };
  };
  const solo = correr(260), con = correr(40, true), sin = correr(40);
  assert.ok(solo.i.arg === 42, 'sin bajas nuestras: ' + solo.i.arg); assert.equal(solo.i.linea, 1, 'se replegaron');
  assert.ok(solo.i.gb >= 88 && solo.i.gb < 98, 'caen algunos, a lo sumo una decena: ' + solo.i.gb); assert.ok(solo.i.llevados > 0, 'los camilleros se llevan heridos');
  assert.ok(solo.B.gente.every(o => o.bando !== 'arg' || o.linea === 1), 'todos llegaron a la segunda linea'); assert.ok(solo.n > 0, 'caen morteros');
  assert.ok(solo.corren.size >= 6, 'no corren todos juntos: ' + [...solo.corren]); assert.ok(solo.i.rotas.includes('landrover'), 'el 105 le da a un Land Rover'); assert.ok(poses.size >= 18, 'poses: ' + poses.size);
  for (const k of poses) hay(k); for (const c of Object.values(COSAS)) { hay(c.malla); if (c.rota) hay(c.rota); } for (const k of ['bt_cam_brit_0', 'bt_cam_brit_3', 'bt_cam_arg_0', 'bt_cam_arg_3', 'bt_caido_arg']) hay(k);
  const s = r => r.B.grupos.reduce((a, G) => a + G.s, 0) / r.B.grupos.length;
  assert.ok(s(con) < s(sin) - 15, `tu pasada los frena: ${s(con).toFixed(0)} contra ${s(sin).toFixed(0)}`);
  // darle a uno de los nuestros avisa; darle a uno de ellos no; y con la mitad caida el grupo corta el ataque
  const L = b.crear(), B = L[0], arg = B.gente.find(o => o.bando === 'arg' && o.pozo), G = B.grupos[0]; let mal = 0;
  assert.ok(b.bala(L, arg.x, arg.z, arg.g + 1, () => mal++) && !arg.vivo); assert.equal(mal, 1);
  for (const o of G.gente.slice(0, 4)) assert.ok(b.bala(L, o.x, o.z, o.g + 1, () => mal++)); assert.equal(mal, 1);
  b.paso(L, 1 / 30, { x: B.x, z: B.z, alto: 900 }, () => {}); assert.ok(G.roto && G.clavado > 0);
  // el blindado aguanta la rafaga corta y no la larga; una bomba rompe la carpa nuestra y avisa
  const c = B.cosas.find(q => q.que === 'scimitar'), tiro = () => b.bala(L, c.x, c.z, c.g + 2, () => mal++);
  for (let i = 0; i < 13; i++) tiro(); assert.ok(c.vivo); tiro(); assert.ok(!c.vivo); assert.equal(mal, 1);
  const q = B.cosas.find(o => o.que === 'carpa' && o.s > 0); b.bomba(L, q.x, q.z, () => mal++); assert.ok(!q.vivo); assert.equal(mal, 2, 'la bomba en los nuestros tambien avisa');
});

test('fechas argentinas: cada dia dice lo suyo, las que se calculan caen bien y sale una vez por dia', async () => {
  const F = await import('../src/data/fechas.js'), d = s => F.leeDia(s), id = (s, todas = true) => { const f = F.fechaDe(d(s), todas); return f && f.id; };
  // lo que se calcula, contra las fechas publicadas
  assert.deepEqual([2024, 2025, 2026, 2027, 2032].map(y => { const p = F.pascua(y); return p.d + '/' + p.m; }), ['31/3', '20/4', '5/4', '28/3', '28/3']);
  assert.deepEqual(['2027-02-07', '2027-02-08', '2027-02-09', '2027-02-10'].map(s => id(s)), [null, 'carnaval', 'carnaval', null]);
  assert.equal(id('2028-02-29'), 'carnaval', 'el 29 de febrero gana el carnaval a los ñoquis'); assert.equal(id('2027-01-29'), 'noquis');
  assert.deepEqual(['2027-10-10', '2027-10-17', '2028-10-15', '2027-10-24'].map(s => id(s)), [null, 'madre', 'madre', null]);
  // prendidas: las que aprobo el autor; el silencio y lo apagado no dicen nada
  assert.deepEqual(F.FECHAS.filter(f => f.activa).map(f => f.id), ['malvinas', 'fin_de_anio', 'anio_nuevo', 'reyes', 'mayo', 'bandera', 'independencia', 'san_martin']);
  assert.deepEqual(['2026-12-30', '2026-12-31', '2027-01-01', '2027-01-03', '2027-01-04', '2027-01-06', '2027-04-02', '2026-12-25'].map(s => id(s, false)),
    [null, 'fin_de_anio', 'anio_nuevo', 'anio_nuevo', null, 'reyes', 'malvinas', null]);
  assert.deepEqual([id('2027-03-24'), id('2027-03-26')], [null, null], 'silencio'); assert.equal(id('2027-04-02'), 'malvinas');
  // una vez por dia, y a la medianoche cambia
  const antes = new Date(2026, 11, 31, 23, 59, 59), r = F.fechaAlEntrar(antes, null); assert.deepEqual([r.f.id, r.dia], ['fin_de_anio', '2026-12-31']);
  assert.equal(F.fechaAlEntrar(antes, r.dia), null, 'ya salio hoy');
  assert.equal(F.fechaAlEntrar(new Date(2027, 0, 1, 0, 0, 0), r.dia).f.id, 'anio_nuevo'); assert.equal(F.fechaAlEntrar(new Date(2027, 0, 2, 9), '2027-01-01').f.id, 'anio_nuevo');
  assert.equal(d('2027-02-30'), null); assert.equal(d('hola'), null); assert.equal(d(null), null);
  // PRENDIDAS CON ALGO PENDIENTE: la del Turco espera la revision tucumana antes de una version (25/12). Al resolverse, sale de la lista
  assert.deepEqual(F.FECHAS.filter(f => f.activa && f.falta).map(f => f.id), ['independencia']);
  // los textos: cortos, en los dos idiomas, sin controles, con su cara en el disco
  for (const f of F.FECHAS.filter(q => !q.silencio)) {
    assert.ok(f.es && f.en && f.quien, f.id); assert.ok(f.es.length <= 95 && f.en.length <= 95, f.id + ': larga');
    assert.ok(!/bot[oó]n|tecla|nafta|button|\bkey\b/i.test(f.es + f.en), f.id);
    assert.ok(existsSync(new URL('../assets/portraits/' + f.cara + '.png', import.meta.url)), 'sin cara: ' + f.cara);
  }
});

test('la mira de la bomba en LAS ISLAS: verde solo si pega, blanco antes de la ventana, nada si no llega', async () => {
  const { medir } = await import('../src/systems/islas/mira.js');
  // el avion va al norte (yaw 0 = -z); la bomba cae de 20 m en 200 m
  const camino = d => Array.from({ length: 21 }, (_, i) => ({ x: 0, z: d - i * 10, alto: 20 - 20 * (i / 20) ** 2 })), mar = () => 0;
  const buque = { tipo: 'buque', x: 0, z: 0, rot: 0, ma: 8, ml: 50, techo: 10, y: 0, h: 10 }, m = (d, o = {}) => medir({ camino: camino(d), yaw: 0, piso: 1, previa: 150, blancos: [buque], sueloH: mar, ...o });
  assert.equal(m(200).est, 2); assert.equal(m(230).est, 2);
  const antes = m(300); assert.equal(antes.est, 1); assert.ok(antes.falta > 40 && antes.falta < 60, 'falta ' + antes.falta);
  assert.equal(m(600).est, 0, 'muy lejos'); const tarde = m(50); assert.ok(tarde.est !== 2 && tarde.falta < 0, 'pasado');
  assert.equal(m(300, { blancos: [{ ...buque, x: 300 }] }).blanco, null, 'al costado no se marca');
  assert.equal(m(300, { piso: 15 }).blanco, null, 'lo que la bomba no alcanza nunca no se marca');
  assert.deepEqual(m(200, { blancos: [] }), { est: 0, blanco: null, falta: 0 });
  // en tierra, la onda sobre una pieza
  const pieza = { tipo: 'pieza', x: 15, z: 0, rot: 0, ma: 4, ml: 4, techo: 6, y: 1, h: 4 };
  assert.equal(m(200, { blancos: [pieza], sueloH: () => 1 }).est, 2); assert.equal(m(200, { blancos: [{ ...pieza, x: 38 }], sueloH: () => 1 }).est, 0);
});

test('misil contra bomba: la bomba sale despacio para abajo y cae cada vez mas rapido; la lamina tiene sus dos nombres', async () => {
  const { STR } = await import('../src/data/strings.js').then(m => ({ STR: m.STRINGS || m.STR || m.default })), s = readFileSync(new URL('../src/render/misil_bomba.js', import.meta.url), 'utf8');
  assert.match(s, /caida = u => u \* u/); if (STR) for (const l of ['es', 'en']) assert.ok(STR[l].demoQueMisil && STR[l].demoQueBomba, l);
});
test('tutorial: NO, ASI NO — al fallar explica de a poco, sin otro misil en el medio, y a la tercera pasa (25/12)', async () => {
  const tut = await import('../src/systems/tutorial.js'), { TUTORIAL_ETAPAS, TUT_SCENES } = await import('../src/data/tutorial.js');
  const p = TUTORIAL_ETAPAS[1].pasos, k = p.findIndex(q => q.dice === 'TUT2_MISIL_FRENTE'), id = l => l.id.replace(/_\d+$/, '');
  assert.equal(p[k].fallo.length, 3); for (const f of p[k].fallo) assert.ok(TUT_SCENES[f].lineas.length === 1 && TUT_SCENES[f].lineas[0].en, f);
  const s = { alt: 20, golpes: 5, misEsq: {}, enVuelo: true, inp: {}, vert: 'reg' };   // (golpes de antes del paso no cuentan)
  const va = (n = 60) => { const r = []; for (let i = 0; i < n; i++) { const a = tut.tick(0.1, s, TUT_SCENES); if (a) r.push(a); } return r; };
  const arranca = () => { s.golpes = 5; s.misEsq = {}; s.radio = false; tut.empezar(p.slice(k, k + 2)); const r = va(); assert.ok(r.every(a => a.tipo !== 'decir'), 'arranca con pausa'); assert.equal(tut.misilPractica(), 'frente'); };
  arranca();
  s.golpes++; s.radio = true; assert.deepEqual(va(5), []); assert.equal(tut.misilPractica(), null);   // la radio ocupada: espera, y sin otro misil
  s.radio = false; let r = va(5); assert.deepEqual(r.map(a => [a.tipo, id(a.linea)]), [['radio', 'TUT2_MISIL_FRENTE_NO1']]); assert.equal(tut.misilPractica(), 'frente');
  s.golpes++; r = va(5); assert.deepEqual(r.map(a => [a.tipo, id(a.linea)]), [['decir', 'TUT2_MISIL_FRENTE_NO2']]);
  s.golpes++; r = va(3); assert.deepEqual(r.map(a => [a.tipo, id(a.linea)]), [['radio', 'TUT2_MISIL_FRENTE_NO3']]); assert.equal(tut.estado().id, 'TUT2_MISIL_COLA');
  arranca(); s.golpes++; va(5); s.misEsq = { frente: 1 }; r = va(30);   // esquivarlo despues de un «no» cierra con el remate de siempre
  assert.equal(id(r[0].linea), 'TUT2_MISIL_FRENTE_OK'); tut.empezar([]);
});
test('tutorial: EL FRENO esquiva el misil de atras y se combina con la vuelta; a la tercera sin combinarlo, se pasa (25/12)', async () => {
  const tut = await import('../src/systems/tutorial.js'), { TUTORIAL_ETAPAS, TUT_SCENES } = await import('../src/data/tutorial.js');
  const p = TUTORIAL_ETAPAS[1].pasos, k = p.findIndex(q => q.dice === 'TUT2_MISIL_COLA'), id = l => l.id.replace(/_\d+$/, '');
  assert.equal(p[k + 1].dice, 'TUT2_MORTAL'); assert.ok(!p.some(q => q.dice === 'TUT2_MOMENTUM_LISTO'), 'la etapa no se alarga');
  const s = { alt: 20, golpes: 0, misEsq: {}, enVuelo: true, inp: {}, vert: 'reg', mv: null };
  const va = (n = 60) => { const r = []; for (let i = 0; i < n; i++) { const a = tut.tick(0.1, s, TUT_SCENES); if (a) r.push(a); } return r; };
  const dichas = r => r.filter(a => a.linea).map(a => [a.tipo, id(a.linea)]);
  tut.empezar(p.slice(k, k + 3)); assert.deepEqual(dichas(va()), [['radio', 'TUT2_MISIL_COLA']]); assert.equal(tut.misilPractica(), 'cola');
  s.mv = 'tonel'; s.misEsq = { cola: 1 }; va(5); s.mv = null; va(5); assert.ok(!tut.consigna().hecho, 'con el tonel no cuenta');
  s.mv = 'cobra'; s.misEsq = { cola: 2 }; va(2); assert.ok(tut.consigna().hecho, 'con el freno, si'); s.mv = null;
  assert.deepEqual(dichas(va(60)), [['radio', 'TUT2_MISIL_COLA_OK'], ['radio', 'TUT2_MORTAL']]); assert.equal(tut.estado().id, 'TUT2_MORTAL');
  const frena = luego => { s.mv = 'cobra'; let r = va(5); assert.deepEqual(tut.consigna().partes.map(q => q.hecha), [true, false, false]); if (luego) { s.mv = luego; r = r.concat(va(5)); } s.mv = null; return r.concat(va(5)); };
  for (const n of [1, 2]) { assert.deepEqual(dichas(frena()), [['radio', 'TUT2_MORTAL_NO' + n]]); assert.equal(tut.misilPractica(), 'cola'); }
  assert.deepEqual(dichas(frena()), [['radio', 'TUT2_MORTAL_NO3']]); assert.equal(tut.estado().id, 'TUT2_CHAFITAS');
  tut.empezar(p.slice(k + 1, k + 3)); va(); frena(); const r = frena('mortal').concat(va(30)); assert.deepEqual(dichas(r), [['radio', 'TUT2_MORTAL_OK']]); tut.empezar([]);
});

test('LAS ISLAS: la bomba soltada desde un cerro revienta en el agua del mapa, no a la altura del cerro', async () => {
  // (25/12: reventaba arriba del blanco, y a 320 m del avion se borraba en el aire)
  const o = await import('../src/systems/islas/objetivo.js'), pm = { x: 0, y: 12, z: 30 };
  o.soltada(pm, 0, 0, 0, 50); o.paso(1 / 60, new Set([pm]), 1);
  assert.equal(pm.piso, -49, 'el agua esta 50 m mas abajo que el suelo de la suelta'); assert.ok(o.seguida(pm)); o.paso(1 / 60, new Set(), 1); assert.ok(!o.seguida(pm));
  const c = readFileSync(new URL('../src/systems/collision.js', import.meta.url), 'utf8');
  assert.match(c, /pm\.y <= \(pm\.piso \?\?/); assert.match(c, /pm\.piso !== undefined \? pm\.z < 9000/, 'la que ya revento (z 9999) se saca');
});

// ---------- EL PECHO DEL PILOTO CONCENTRADO (core/pecho.js, 25/12) ----------
test('enganche: se engancha cerca, le pega al que cruza, salta al siguiente y se suelta', async () => {
  const { engancheNuevo, enganchePaso, engancheTiro, ENGANCHE } = await import('../src/core/enganche.js');
  const st = engancheNuevo(), F = 300, pinta = o => ({ ref: o, x: o.x, y: o.y, z: o.z, sx: 240 + o.x * F / o.z, sy: 135 - (o.y - 12) * F / o.z });
  const lejos = { x: 60, y: 12, z: 150 };
  assert.equal(enganchePaso(st, [pinta(lejos)], { x: 240, y: 135 }, 1 / 60, 1 / 60), false, 'lejos de la mira no se engancha');
  assert.equal(engancheTiro(st, 13, 300), null);
  // dos blancos que cruzan de costado y se acercan, en camara lenta (0,22): cada bala tiene que pasar adentro de la caja de pegar (5,6 x 3)
  for (const lento of [0.22, 0.1]) {
    const s = engancheNuevo(), a = { x: -10, y: 15, z: 190, vx: 22, vy: -3, vz: -75, hp: 3 }, b = { x: 25, y: 9, z: 230, vx: -18, vy: 2, vz: -75, hp: 3 };
    let vivos = [a, b], balas = [], tiros = 0, pegan = 0, orden = [], fire = 0;
    for (let i = 0; i < 60 * 12 && vivos.length; i++) {
      const dt = lento / 60; for (const o of vivos) { o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; }
      enganchePaso(s, vivos.map(pinta), { x: 240, y: 135 }, dt, 1 / 60);
      if (s.ref && orden.at(-1) !== s.ref) orden.push(s.ref);
      fire -= dt; const e = engancheTiro(s, 13, 300);
      if (e && fire <= 0 && i > 20) { fire = 1 / 9; tiros++; balas.push({ z: 13, e }); }
      for (const q of balas) { const z0 = q.z; q.z += 300 * dt; for (const o of vivos) if (!q.ya && o.z >= z0 - 2 && o.z <= q.z + 2) { const f = (q.z - 13) / (q.e.z - 13), x = q.e.x * f, y = 12 + (q.e.y - 12) * f; if (Math.abs(x - o.x) < 5.6 && Math.abs(y - o.y) < 3) { q.ya = true; pegan++; o.hp--; } } }
      vivos = vivos.filter(o => o.hp > 0);
    }
    assert.deepEqual(orden, [a, b], 'primero el de la mira, despues el otro'); assert.equal(vivos.length, 0); assert.ok(pegan >= 6 && tiros - pegan <= 6, tiros + ' tiros, ' + pegan + ' pegan');
  }
  const q = { x: 0, y: 12, z: 150 }; const s = engancheNuevo(); assert.equal(enganchePaso(s, [pinta(q)], { x: 250, y: 135 }, .01, .01), true);
  enganchePaso(s, [pinta(q)], { x: 240 + ENGANCHE.SUELTA + 5, y: 135 }, .01, .01); assert.equal(s.ref, null, 'llevando la mira lejos se suelta');
});
test('pecho: el misil cerca apura el latido y la respiracion, y sin misil queda tranquilo', async () => {
  const { apuro, cadaLatido, cadaResp, cadaTic, capas, PECHO } = await import('../src/core/pecho.js');
  assert.equal(apuro(Infinity), 0, 'sin misil (run.misilD = Infinity)'); assert.equal(apuro(0), 1); assert.equal(apuro(PECHO.LEJOS), 0);
  assert.ok(apuro(50) > apuro(200));
  near(cadaLatido(0), 60 / 78); near(cadaLatido(1), 60 / 158); near(cadaResp(1), 1.9);
  // LA COMUN: reloj solo hasta la mitad de la barra, despues la respiracion de a poco; nunca late
  assert.deepEqual(capas(0.5), { reloj: 1, resp: 0, lat: 0 }); near(capas(0.75).resp, 0.5); assert.equal(capas(1).lat, 0);
  // LA MAXIMA: de la respiracion al latido, sin saltos en ningun punto (ni al entrar con la barra a medias)
  near(capas(0.8).resp, capas(0.8, true, 0).resp); near(capas(0.8).reloj, capas(0.8, true, 0).reloj);
  assert.ok(capas(0, true, 0.35).resp > 0.8 && capas(0, true, 0.35).lat === 0); assert.ok(capas(0, true, 1).lat === 1 && capas(0, true, 1).resp < 0.35);
  for (let h = 0; h < 1; h += 0.01) for (const k of ['reloj', 'resp', 'lat']) assert.ok(Math.abs(capas(0, true, h + 0.01)[k] - capas(0, true, h)[k]) < 0.04, k + ' salta en ' + h);
  assert.ok(cadaTic(0) < cadaTic(3), 'el reloj se frena con el mundo');
  assert.ok(cadaLatido(1) > 0.13 + 0.17, 'el lub-dub entra antes del latido que sigue');
});
test('la brecha: una rafaga sostenida abre la ola, se pasa, y se cierra; la gigante no', async () => {
  const { tiroALaOla, pasoBrecha, porLaBrecha, BRECHA } = await import('../src/core/brecha.js'), { olaBump } = await import('../src/core/sea.js');
  const o = { kind: 'marejada', x: 0, h: 3 }; let abrio = 0, t = 0;
  for (; t < 1.5 && !abrio; t += 1 / 9) if (tiroALaOla(o, 4 + Math.sin(t * 20), t)) abrio = t; assert.ok(abrio > 0.6 && abrio < 1.3, 'abre a los ' + abrio);
  pasoBrecha(o, abrio + 1); assert.ok(olaBump(o, o.gapX, 0) < 0.01 && olaBump(o, o.gapX + 4, 0) < 1 && olaBump(o, o.gapX + 25, 0) > 2.9); assert.ok(porLaBrecha(o, o.gapX + 5) && !porLaBrecha(o, o.gapX + 20));
  pasoBrecha(o, abrio + 4); assert.equal(o.gapW, undefined); assert.ok(olaBump(o, 4, 0) > 2.9, 'se cerro');
  const nat = { kind: 'marejada', x: 0, h: 3, gapX: -20, gapW: 9 }; let tn = 0; for (t = 0; t < 1.5 && !tn; t += 1 / 9) if (tiroALaOla(nat, 4, t)) tn = t;
  pasoBrecha(nat, tn + 1); assert.ok(tn && Math.abs(nat.gapX - 4) < 1 && olaBump(nat, 4, 0) < 0.01, 'la que traia hueco tambien se abre'); pasoBrecha(nat, tn + 5); assert.ok(nat.gapX === -20 && nat.gapW === 9, 'y el suyo vuelve');
  const lento = { kind: 'marejada', x: 0, h: 3 }; for (let i = 0; i < 20; i++) assert.ok(!tiroALaOla(lento, 4, i * 0.5), 'tiros sueltos no la abren');
  const g = { kind: 'gigante', x: 0, h: 27 }; for (let i = 0; i < 40; i++) assert.ok(!tiroALaOla(g, 0, i / 20));
  assert.ok(BRECHA.DURA === 2);
});
test('la bomba es un tiro oblicuo: casi a tu velocidad, cae con angulo, y el envion va en arco', async () => {
  const { trayectoria } = await import('../src/core/balistica.js'), { blanco } = await import('../src/core/blanco.js'), T = await import('../src/data/tuning.js');
  const on = blanco.on; blanco.on = false; const v = 130, tira = e => trayectoria({ x: 0, y: 14, z: 18, vz: v * (1 + T.BOMBA_ENVION) + T.BOMBA_EYECTOR + e, extra: e, vy: T.vyLanza(e), vx: 0 }, v, 1);
  const a = tira(0), b = tira(40), n = a.pts.length, ang = (a.pts[n - 2].y - a.pts[n - 1].y) / (a.pts[n - 1].z - a.pts[n - 2].z); blanco.on = on;
  assert.ok((a.fin.z - 18) / a.t < v * 1.25, 'no se adelanta como un misil'); assert.ok(Math.atan(ang) * 57.3 > 7, 'cae: ' + Math.atan(ang) * 57.3);
  assert.ok(b.fin.z > a.fin.z * 1.25 && Math.max(...b.pts.map(p => p.y)) > 15, 'cargada, sube y llega mas lejos');
});
test('la camara de la bomba: la sigue, mira el resultado y vuelve exactamente al avion', async () => {
  const { crea, paso } = await import('../src/render/caida_bomba.js'), { BOMBA_CAMARA: C } = await import('../src/data/tuning.js');
  for (const [pego, salta, buque] of [[true, 0, 300], [false, 0, 300], [false, 0.4, 300], [true, 0, 60]]) {
    const c = crea(3, 20); let t = 0, k = 1, dMax = 0, ant = 0;
    for (; k >= 0 && t < 20; t += 1 / 60) { const z = 18 + 190 * t, f = (buque - z) / 190;
      k = paso(c, 1 / 60, f > 0 ? { x: 0, y: 12, z, buque, falta: f } : null, pego, salta && t > salta);
      assert.ok(Math.abs(c.d - ant) < 40, 'sin saltos'); ant = c.d; dMax = Math.max(dMax, c.d); assert.ok(c.d <= Math.max(0, buque - C.ANTES) + 1e-6, 'nunca encima del buque'); }
    assert.equal(k, -1); near(c.d, 0); near(c.x, 3); near(c.y, 20); assert.ok(t < C.TOPE + 3); if (buque > 200 && !salta) assert.ok(dMax > 150);
  }
});
test('RASANTE minijuego: dura mientras aciertes, y el primer error lo termina', async () => {
  const L = await import('../src/core/ras_letras.js'), { RAS_JUEGO: J } = await import('../src/data/tuning.js'), A = await import('../src/core/aguante.js');
  const vuela = (seg, toca) => { const j = L.crea(7, 0.3); for (let i = 0; i < seg * 60; i++) { const s = L.paso(j, 1 / 60, toca(j, i), (i * 0.37) % 1); if (s === 'fin') return { s: j.t, j }; } return { s: Infinity, j }; };
  const bien = (j, i) => i % 2 === 0 && Math.abs(A.posAguja(j.f) - j.sec - L.zona(j.ac) / 2) < 0.06;
  const largo = vuela(120, bien); assert.equal(largo.s, Infinity, 'pasa largo los 45 s de antes'); assert.ok(largo.j.ac > 60);
  assert.ok(vuela(30, () => false).s < J.APAGA_S * J.LETRAS + 2, 'sin tocar se vacia');
  const lejos = q => { q.gracia = 0; q.f = [0, 0.25, 0.5, 0.75].find(f => !A.toca(f, q.sec, L.zona(0))); };
  const j = L.crea(7, 0.3); lejos(j); assert.equal(L.paso(j, 0.001, true), 'fin', 'errar termina');
  const r = L.crea(7, 0.3); lejos(r); r.tOk = r.t; assert.notEqual(L.paso(r, 0.001, true), 'fin', 'el doble toque se perdona');
  const h = L.crea(9, 0.3); lejos(h); assert.equal(L.paso(h, 0.001, true), 'erra', 'congelada perdona');
  assert.ok(L.velJ(40) > L.velJ(5) && L.velJ(9999) === J.VEL_TOPE);
});
test('RASANTE minijuego: las piruetas arrancan y terminan derechas, sin saltos', async () => {
  const { giroPir } = await import('../src/systems/rasJuego.js'), { RAS_JUEGO: J } = await import('../src/data/tuning.js');
  for (const id of Object.keys(J.PIR)) { near(giroPir(id, 0), 0); assert.ok(Math.abs(giroPir(id, 1) - Math.round(giroPir(id, 1))) < 1e-9, id);
    const n = Math.round(J.PIR[id].s * 60); for (let i = 0; i < n; i++) assert.ok(Math.abs(giroPir(id, (i + 1) / n) - giroPir(id, i / n)) < 0.08, id + ' salta'); }
});
test('LAS ISLAS: en el mapa se llega a TODOS los lugares, para los dos lados y en ronda', async () => {
  const { lugarSigue } = await import('../src/core/viaje.js'), L = [0.1, 0.2, 0.2, 0.201, 0.5, 0.9].map((u, i) => ({ u, v: 0.3 + i * 1e-4 }));
  for (const dir of [1, -1]) for (let ini = 0; ini < L.length; ini++) { const v = new Set(); let i = ini; for (let k = 0; k < L.length; k++) { i = lugarSigue(L, i, dir); v.add(i); } assert.equal(v.size, L.length); assert.equal(i, ini, 'vuelve al primero'); }
  assert.equal(lugarSigue(L, -1, 1, 0.3), 4); assert.equal(lugarSigue(L, -1, -1, 0.3), 3); assert.equal(lugarSigue(L, -1, 1, 0.95), 0); assert.equal(lugarSigue(L, -1, -1, 0.05), 5); assert.equal(lugarSigue([], -1, 1), -1);
});
test('LAS ISLAS: el viaje rapido llega volando, por encima de los cerros y de los buques', async () => {
  const { llegada, LLEGADA: K } = await import('../src/core/viaje.js');
  const mar = llegada(0, 0, 1, () => -20); assert.deepEqual([mar.yaw, mar.alto], [1, K.ALTO]);
  // un cerro de 300 m adelante (al norte): dobla y no trepa
  const cerro = (x, z) => 20 + 300 * Math.exp(-(x * x + (z + 500) ** 2) / 40000), c = llegada(0, 0, 0, cerro); assert.ok(Math.abs(c.yaw) > 0.3 && c.alto <= cerro(0, 0) + K.COMODO);
  // rodeado: por arriba de lo que tenga adelante
  const pozo = (x, z) => Math.min(250, Math.hypot(x, z) * 0.5), p = llegada(0, 0, 0, pozo); assert.ok(p.alto >= 250 + K.ALTO);
  for (const [f, q] of [[cerro, c], [pozo, p]]) for (let d = 0; d <= K.LEJOS; d += 10) assert.ok(f(Math.sin(q.yaw) * d, -Math.cos(q.yaw) * d) < q.alto - K.ALTO + 2, 'libre a ' + d);
  // un buque alto en la linea, en todos los rumbos
  const b = llegada(0, 0, 0, () => 0, (x, z, a) => Math.hypot(x, z) > 200 && a < 60); assert.ok(b.alto >= 60);
});
test('LA TIENDA: la oferta cambia volando, no por entrar y salir', async () => {
  const { tiendaAlDia, TIENDA_ROTA_KM: KM } = await import('../src/data/banco_suelto.js'); let n = 0; const hacer = () => ['c' + n++];
  let t = tiendaAlDia(null, 500, hacer); assert.deepEqual([t.cartas, t.nueva], [['c0'], false]);
  assert.equal(tiendaAlDia(t, 500, hacer), t); assert.equal(tiendaAlDia(t, 500 + KM * 1000 - 1, hacer), t); assert.equal(n, 1);
  t = tiendaAlDia(t, 500 + KM * 1000, hacer); assert.deepEqual([t.cartas, t.nueva, n], [['c1'], true, 2]);
});
test('LA COLUMNA DE AGUA (25/12): se atraviesa, no lastima; cerca, roza; por arriba o lejos, nada', async () => {
  const art = await import('../src/systems/artilleria.js'), { plane } = await import('../src/core/state.js'), { run } = await import('../src/core/run.js'), { blanco } = await import('../src/core/blanco.js');
  const { ARTILLERIA: { C45 } } = await import('../src/data/sistemas_buque.js');
  const antes = [plane.x, plane.y, plane.vx, run.spd, { ...blanco }];
  // una salva de verdad contra un avion quieto: cada columna que cruza se juzga corriendo el avion de costado
  const cruza = (dx, y) => { art.reset(); Object.assign(blanco, { on: true, hundido: false, escapando: false, tipo: 'buque', z: 400, sistemas: [{ tipo: 'canon_45', nombre: 'MK8', estado: 'ok', x: 0, y: 0 }] });
    Object.assign(plane, { x: 0, y: 6, vx: 0 }); run.spd = 90; const S = new Set(); let tiro = false;
    for (let i = 0; i < 400; i++) { const c = art.snapshot().cols.filter(q => q.z > 14).sort((a, b) => a.z - b.z)[0]; if (c) { plane.x = c.x + dx; plane.y = y; }
      const s = art.step(1 / 60, { pz: 14, activo: !tiro, k: 1 }); if (s === 'salva') tiro = true; if (s) S.add(s.cruza ? 'cruza' : s.golpe ? 'golpe' : s); }
    return S; };
  let S = cruza(1, 5); assert.ok(S.has('cruza') && !S.has('golpe'));
  S = cruza((C45.r + C45.roce) / 2, 5); assert.ok(S.has('roce') && !S.has('golpe'));
  S = cruza(0, C45.alto + 5); assert.ok(!S.has('cruza') && !S.has('golpe'));
  art.reset(); [plane.x, plane.y, plane.vx, run.spd] = antes; Object.assign(blanco, antes[4]);
});
test('LA COLUMNA DE AGUA (25/12): el empujon corre lo mismo a cualquier cuadro por segundo, y termina', async () => {
  const { empujon, pasoEmpujon } = await import('../src/core/cruce.js'), { COLUMNA: C } = await import('../src/data/tuning.js');
  assert.equal(Math.sign(empujon(-2)), -1); assert.equal(Math.sign(empujon(2)), 1); assert.equal(Math.abs(empujon(0, -0.3)), C.EMPUJE);
  for (const fps of [30, 60, 144]) { let v = empujon(1), x = 0, n = 0; while (v && n++ < 999) { const e = pasoEmpujon(v, 1 / fps); x += e.dx; v = e.v; } assert.equal(v, 0); near(x, C.EMPUJE * C.FRENA, 0.05); }
});
test('LA EXPLOSION EN EL CASCO (25/12): su reloj no salta al alejarse, y sin tope de tamaño se aclara', async () => {
  const { correReloj, claro } = await import('../src/render/incendio.js'); const c = { e: 0, t: 0 }; let ant = 0;
  for (let i = 1; i <= 120; i++) { const e = correReloj(c, i / 60, i > 20 && i < 60, 1); assert.ok(e >= ant && e - ant < 5.01 / 60 + 1e-9); ant = e; }   // (cerca y despues lejos: nunca vuelve atras)
  assert.equal(claro(20, 30), 1); assert.ok(claro(60, 30) < claro(40, 30) && claro(40, 30) < 1);
});

// (25/12, el autor: "si los costados no aplican, no deberian tener color. Si aplican, tienen color") la zona pintada y la que vale son la misma
test('rasante minijuego: toda la zona pintada vale, y un paso afuera no', async () => {
  const L = await import('../src/core/ras_letras.js'), A = await import('../src/core/aguante.js');
  for (const k of [1, 1.35]) for (const ac of [0, 6, 20]) for (const lado of [0, 0.02, 0.25, 0.5, 0.75, 0.98, 1, -1, 2]) {
    const j = L.crea(7, 0.5, k), w = L.zona(ac, k);
    j.ac = ac; j.sec = 0.3; j.gracia = 0; j.armado = true; j.t = 5;
    const px = 3 / A.AGU.BARRA, meta = lado === -1 ? 0.3 - px : lado === 2 ? 0.3 + w + px : 0.3 + w * lado;
    j.f = 0; for (let f = 0; f < 1; f += 0.0005) if (Math.abs(A.posAguja(f) - meta) < Math.abs(A.posAguja(j.f) - meta)) j.f = f;
    const vio = j.f, sig = L.paso(j, 1 / 60, true, 0.5, k);
    assert.equal(j.fVio, vio);
    if (lado >= 0 && lado <= 1) assert.ok(sig === 'acierta' || sig === 'centro', `adentro ${lado} k${k} ac${ac}: ${sig}`);
    else assert.equal(sig, 'fin', `afuera ${lado} k${k} ac${ac}`);
  }
});
test('rasante y concentracion: elegir una carta no los toca, y pasar de buque los devuelve igual', async () => {
  const R = await import('../src/systems/rasante.js'), C = await import('../src/systems/tempo.js');
  const e = { inPlay: true, juego: true };
  R.resetRasante(); R.tick(0.016, e); R.lanzar(7); R.tick(1, e);
  const antes = R.foto(10); assert.ok(R.juego());
  for (let i = 0; i < 200; i++) R.tick(0.016, { inPlay: false, quieto: true, juego: true });
  assert.deepEqual(R.foto(10), antes);
  R.resetRasante(); assert.ok(!R.active()); R.repon(antes, 0); assert.deepEqual(R.foto(0).on, true); assert.equal(R.tiempo(), antes.t);
  R.tick(0.016, { inPlay: false }); assert.ok(!R.active()); R.resetRasante();   // (morir si lo apaga)
  C.resetTempo(); C.llenar(2); C.toggle(2); C.tick(0.2, true, 0);
  const c = C.foto(); for (let i = 0; i < 200; i++) C.tick(0.016, false, 0, 1, true);
  assert.deepEqual(C.foto(), c); C.resetTempo(); C.repon(c); assert.deepEqual(C.foto(), c); C.resetTempo();
});
test('EL FONDO AL DOBLAR (25/12): igual hasta el 60% del tope, sin salto ni vuelta atras, y nunca lo pasa', async () => {
  const { giroFondo, GIRO_TOPE } = await import('../src/core/fondo.js');
  for (const tope of Object.values(GIRO_TOPE)) {
    assert.equal(giroFondo(0, tope), 0); assert.equal(giroFondo(tope * 0.5, tope), tope * 0.5); let ant = 0;
    for (let x = 1; x < 900; x++) { const y = giroFondo(x, tope); assert.ok(y >= ant && y - ant <= 1 + 1e-9 && y <= tope); assert.equal(giroFondo(-x, tope), -y); ant = y; }
  }
});
test('EL HAZ DEL RADAR (25/12): de adelante hasta pasar el buque, de atras despues, y hundido no hay', async () => {
  const { origenHaz, pasoHaz, HAZ, haz } = await import('../src/core/haz_radar.js'), PZ_ = 16, b = (z, hundido, on = true) => ({ on, z, zPrev: z, hundido });
  assert.equal(origenHaz(b(0, false), PZ_), 'adelante');          // sin poner todavia (o sin buque): la flota, al fondo
  assert.equal(origenHaz(b(900, false), PZ_), 'adelante'); assert.equal(origenHaz(b(PZ_, false), PZ_), 'adelante');
  assert.equal(origenHaz(b(15.9, false), PZ_), 'atras'); assert.equal(origenHaz(b(-400, false, false), PZ_), 'atras');   // (terminado el escape, sigue atras)
  assert.equal(origenHaz(b(300, true), PZ_), ''); assert.equal(origenHaz(b(-20, true), PZ_), '');
  // en pantalla, los dos se abren al alejarse de la antena
  const ancho = (V, z) => Math.tan(V.ang) * Math.abs(V.zc - z) / z;
  assert.ok(ancho(HAZ.adelante, 20) > ancho(HAZ.adelante, 200)); assert.ok(ancho(HAZ.atras, 200) > ancho(HAZ.atras, 20));
  assert.ok(HAZ.atras.zc < PZ_ && HAZ.atras.z0 > HAZ.atras.zc);
  // el cambio: se apaga uno y recien ahi entra el otro; un salto de reloj lo pone de una
  pasoHaz('adelante', 100); assert.equal(haz.k, 1); let t = 100, minimo = 1;
  for (let i = 0; i < 60; i++) { t += 1 / 60; const h = pasoHaz('atras', t); minimo = Math.min(minimo, h.k); if (h.de === 'adelante') assert.ok(h.k < 1); }
  assert.ok(haz.de === 'atras' && haz.k === 1 && minimo < 0.06);
  for (let i = 0; i < 60; i++) pasoHaz('', t += 1 / 60); assert.ok(haz.de === '' && haz.k === 0);
  pasoHaz('adelante', 2); assert.ok(haz.de === 'adelante' && haz.k === 1);
});

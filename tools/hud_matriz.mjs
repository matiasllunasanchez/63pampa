// LA MATRIZ DEL HUD (17/12/2026, el autor via DEMO: "en todos los modos, en todos los aviones y con todas las variantes.
// Revisar a fondo. Hacer tests acordes"). La regla: posiciones fijas, nada encima de nada, nada que se achique con carga.
//
//   npm run hud:matriz          todo (modos × aviones × variantes, ES y EN) — pesada, fuera del pre-commit
//   HUD_RAPIDA=1 node --test tools/hud_matriz.mjs   la version corta (la corre la regresion del pre-commit)
//
// COMO: el juego entero en Node (tools/shim_dom.mjs), como tools/regresion.mjs. Para cada modo y avion arranca la salida,
// FUERZA el peor caso con `hud.hudForzar` (snapshot y corrida: alarma a tope, la pestaña del radar con su bajada, el radar
// enganchado, el SEA CAT, AMENAZA al maximo, la pirueta con ESQUIVADO, la escuadrilla de N con cada lengueta de estado, los
// Mirage del Peru) y lee `hud.cajasHud()`: cada caja con su ZONA. Falla si
//   · dos cajas de ZONAS DISTINTAS se pisan (mas de 1 px²), o
//   · la escuadrilla se apreto (`hud.squadPaso()`: el paso de las filas no es el de diseño).
// (LAS ISLAS no carga en Node —el mundo sale de un Worker—; la cabina tiene su tablero: van aparte.)
globalThis.__shimMide = true;   // (el lienzo de carton mide el texto: las cajas con letra tienen su ancho)
await import('./shim_dom.mjs');
const { cuadros, tecla } = await import('./shim_dom.mjs');
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MODOS_NODE } from '../src/data/cuarentena.js';
import { FALLA_ALERTA } from '../src/data/tuning.js';

const errOrig = console.error, warnOrig = console.warn, logOrig = console.log;
console.error = console.warn = console.log = () => {};
await import('../src/game.js');
const hud = await import('../src/render/hud.js');
const { run } = await import('../src/core/run.js');
const { cartel } = await import('../src/core/cartel.js');
const i18n = await import('../src/core/i18n.js');
console.error = errOrig; console.warn = warnOrig; console.log = logOrig;

const w = globalThis;
const RAPIDA = !!process.env.HUD_RAPIDA;
const estado = () => JSON.parse(w.__despdbg()).st;
function hasta(f, max = 3600) { for (let i = 0; i < max; i++) { if (f()) return i; cuadros(1); } return -1; }
function aviones() {
  const vistos = [];
  for (let i = 0; ; i++) { const k = w.__avion(i); if (vistos.includes(k)) break; vistos.push(k); }
  return vistos;
}

/** El peor caso de la escuadrilla de `sq`: el ultimo derribado (BAJA), el 2 CON FALLAS, el 3 al taller (EN REPARACION), el 4 en
 *  cola, el 5 con un aviso (VUELVE A LA BASE…); todas las lenguetas a la vez, en filas vecinas. */
function escuadrilla(sq) {
  if (sq <= 1) { run.squad = 1; return; }
  w.__golpeFalla([1, 2, 3].filter(n => n < sq), sq, true);
  run.fallasAlerta = (run.fallasAlerta || []).map((a, i) => ({ ...a, t: run.t - (i ? 0.4 : FALLA_ALERTA.BEAT + FALLA_ALERTA.TAG1 + FALLA_ALERTA.SALE + 0.4) }));   // (ya afuera: la lengueta entera; el primero, EN REPARACION y con su martillito)
  // el ULTIMO, derribado (no el que vuela: bajarlo abre el relevo y el HUD no se dibuja)
  if (sq > 2) run.orden = run.orden.filter(n => n !== sq - 1);
  const ahora = performance.now() / 1000;
  run.derribadoTag = sq > 2 ? { n: sq - 1, t: ahora, nombre: 'HALCON ' + sq } : null;
  run.tagsAvion = sq > 4 ? [{ n: 4, txt: 'VUELVE A LA BASE', col: '#e8a33d', t: ahora }] : [];
}
const PERU = { mir: [{ vivo: true, hp: 1 }, { vivo: true, hp: 0.2 }], queda: 0.5 };

/** Fuerza el peor caso y deja correr unos cuadros (las cosas entran deslizando). */
let cajasAntes = [[], []], sinHud = 0;
let tapadas = new Set();   // (las balizas tapadas en ALGUN cuadro: el cuadro del x4 las pisaba solo mientras se deslizaba)
function peorCaso(sq, conPeru) {
  tapadas = new Set();
  hud.hudForzar.h = {
    estrellas: 4, busqueda: true, seawolf: { dentro: true, fase: 'salva', tipo: 'cat', nombre: 'SEA CAT', u: 1 },
    oleada: { nivel: 1, n: 9, frac: 1, max: true }, suelto: true, enPista: false,
  };
  hud.hudForzar.run = { detection: 0.8, peruHud: conPeru ? PERU : null, radarWave: 7 };
  cartel('ZONA RADAR', null, 'CON BAJADA DE DOS RENGLONES', { pestana: 'radar' });
  cartel('TE DETECTÓ EL RADAR', '#e0503a', 'TE DISPARAN DESDE EL BUQUE', { pestana: 'alarmas' });   // (19/12: debajo de los dos misiles)
  run.amenazaSube = { t: performance.now() / 1000, max: true };
  escuadrilla(sq);
  for (let i = 0; i < 24; i++) {
    if (i === 14) hud.hudForzar.run.radarWave = 10;   // (19/12: la oleada SUBE a x4 con las cuatro alarmas prendidas — ver balizasTapadas)
    if (i === 12) cajasAntes = [hud.cajasHud()];
    if (i === 18) cajasAntes.push(hud.cajasHud());
    run.pirueta = { txt: 'MORTAL', salvo: true, t: run.t - 1 };
    if (run.derribadoTag) run.derribadoTag.t = performance.now() / 1000 - 0.5;
    for (const q of run.tagsAvion || []) q.t = performance.now() / 1000 - 0.5;
    cuadros(1);
    for (const b of hud.balizasTapadas()) tapadas.add(caja(b));
  }
}
function soltar() { hud.hudForzar.h = null; hud.hudForzar.run = null; run.pirueta = null; run.derribadoTag = null; run.tagsAvion = []; }

/** Las cajas que se pisan entre zonas distintas. */
function choques() {
  const c = hud.cajasHud().filter(b => b.w > 0 && b.h > 0);
  const mal = [];
  for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) {
    const a = c[i], b = c[k];
    if (a.id === b.id) continue;
    const sx = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)), sy = Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    if (sx > 1 && sy > 1)   // (un pixel de canto compartido —el radar enganchado a la alerta— no es pisarse)
    mal.push(`${a.id}${caja(a)} × ${b.id}${caja(b)}`);
  }
  return [...new Set(mal)];
}
const caja = b => `[${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.w)}×${Math.round(b.h)}]`;

function mirar(nombre) {
  // sin HUD este cuadro (el relevo dibuja su propia pantalla): nada que mirar
  const n0 = hud.hudDibujado(); cuadros(1);
  if (hud.hudDibujado() === n0) { sinHud++; if (process.env.HUD_VER) logOrig('sin HUD', nombre, estado(), JSON.stringify(run.orden)); return []; }
  const fallas = choques().map(m => `${nombre}: se pisan ${m}`);
  // (19/12, el autor via DEMO: el cuadro del x4 tapaba la cuarta alarma, y aca no se veia: era de la misma zona) NADA SOBRE LAS BALIZAS
  for (const b of tapadas) fallas.push(`${nombre}: una placa tapa la alarma ${b}`);
  const p = hud.squadPaso();
  if (run.squad > 1 && p.paso !== p.lleno) fallas.push(`${nombre}: la escuadrilla se apreto (paso ${p.paso} de ${p.lleno})`);
  // (18/12, el autor: un medio circulo cortado en el borde izquierdo) NADA AFUERA: ninguna caja se sale de la pantalla (320×180)
  // (lo que ENTRA o SALE deslizando desde el borde se mueve: cuenta solo lo que esta quieto, igual hace 6 y hace 12 cuadros, y que se ve)
  const igual = b => a => a.id === b.id && a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h;
  const quieta = b => cajasAntes.every(l => l.some(igual(b)));
  const seVe = b => b.x < 320 && b.y < 180 && b.x + b.w > 0 && b.y + b.h > 0;
  for (const b of hud.cajasHud()) if (b.w > 0 && b.h > 0 && seVe(b) && quieta(b) && (b.x < -0.5 || b.y < -0.5 || b.x + b.w > 320.5 || b.y + b.h > 180.5))
    fallas.push(`${nombre}: se sale de la pantalla ${b.id}${caja(b)}`);
  // LA PLACA DEL RADAR, SIEMPRE EN LA ESQUINA (19/12): pegada al margen izquierdo, sin hueco
  const cajas = hud.cajasHud(), al = cajas.filter(b => b.id === 'alerta');
  if (al.length && Math.abs(Math.min(...al.map(b => b.x)) - 4) > 1) fallas.push(`${nombre}: hueco a la izquierda del radar (x ${Math.min(...al.map(b => b.x))})`);
  // (18/12, el autor via DEMO: "las barras de UI BASE tienen que estar si o si en los extremos de la pantalla, no flotando")
  // LA BASE NO FLOTA: cada placa base (radar, alarmas, SEA CAT, cinta, PTS, AMENAZA, odometro, contador, cara, relojes) toca un
  // borde de la pantalla (el margen de 4) o se apoya —a lo sumo el aire de 3 de por medio— en otra base que llega a un borde
  const BASE = new Set(['rumbo', 'alerta', 'radar', 'seawolf', 'odo', 'pts', 'contador', 'cinta', 'ptsChico', 'amenaza', 'piloto', 'fila']);
  const bs = cajas.filter(b => BASE.has(b.id) && b.w > 0 && b.h > 0 && seVe(b) && quieta(b));
  const borde = b => b.x <= 4.5 || b.y <= 4.5 || b.x + b.w >= 315.5 || b.y + b.h >= 175.5;
  const roza = (a, b) => {
    const gx = Math.max(a.x, b.x) - Math.min(a.x + a.w, b.x + b.w), gy = Math.max(a.y, b.y) - Math.min(a.y + a.h, b.y + b.h);
    return (gx <= 4.5 && gy < 0) || (gy <= 4.5 && gx < 0) || (gx <= 0 && gy <= 0);
  };
  const ok = new Set(bs.filter(borde));
  for (let sigue = true; sigue;) { sigue = false; for (const b of bs) if (!ok.has(b) && [...ok].some(o => roza(o, b))) { ok.add(b); sigue = true; } }
  for (const b of bs) if (!ok.has(b)) fallas.push(`${nombre}: flota ${b.id}${caja(b)}, sin borde ni base al lado`);
  return fallas;
}

// (17/12, DEMO: ARENA esta deprecado y PASADAS no se alcanza jugando: fuera de la matriz, no suman ruido)
const MODOS = process.env.HUD_MODO ? [[process.env.HUD_MODO, process.env.HUD_MODO]] : RAPIDA ? [['cycle', 'CICLO']] : MODOS_NODE;   // (18/12: solo lo jugable — data/cuarentena.js)
const ESCUADRILLAS = RAPIDA ? [8] : [1, 2, 3, 4, 5, 6, 7, 8];
const IDIOMAS = RAPIDA ? ['es'] : ['es', 'en'];
const informe = [];

for (const [modo, rotulo] of MODOS) {
  test(`el HUD sin pisarse: ${rotulo}`, () => {
    const avs = process.env.HUD_AVION ? [process.env.HUD_AVION] : RAPIDA ? ['sky', 'dagger'] : aviones();
    for (const lang of IDIOMAS) {
      i18n.setLang(lang);
      for (const key of avs) {
        for (const sq of ESCUADRILLAS) for (const peru of [false, true]) {
          // un vuelo nuevo por caso: el peor caso baja y manda al taller aviones, y arrastrado de un caso al otro la corrida
          // se termina (estado 'dead') y no queda HUD que mirar
          w.__ciclo(key, modo);
          assert.notEqual(hasta(() => estado() === 'play', 900), -1, `${rotulo} ${key}: nunca llego a volar`);
          peorCaso(sq, peru);
          informe.push(...mirar(`${rotulo} ${key} ${lang} ×${sq}${peru ? ' +PERU' : ''}`));
          soltar();
        }
      }
    }
    i18n.setLang('es');
  });
}
test('el HUD sin pisarse: el LIBRO DE VUELO', { skip: RAPIDA }, () => {
  for (const s of w.__libroSalidas()) s.aviones.forEach((av, i) => {
    w.__libroVolar(s.id, i);
    assert.notEqual(hasta(() => estado() === 'play', 3600), -1, `LIBRO ${s.id} ${av}: nunca llego a volar`);
    peorCaso(run.squad || 1, false);
    informe.push(...mirar(`LIBRO ${s.id} ${av}`));
    soltar();
  });
});
// LA CABINA TIENE SU TABLERO (22/12, el autor: "los indicadores esten DENTRO del avion"; reemplaza al "igualalas" del 19/12, que las
// queria en el mismo lugar que afuera): alarmas, los dos misiles y el aviso del radar ESTAN, cada una adentro de su ventana, en cada
// avion; y en la cabina tampoco se pisa nada
const COMUNES = ['alerta', 'radar', 'seawolf', 'avisoAlarmas'];
test('la cabina: las placas de afuera, adentro del tablero', () => {
  const adentro = b => b.ventana && b.x >= b.ventana.x - 0.5 && b.y >= b.ventana.y - 0.5
    && b.x + b.w <= b.ventana.x + b.ventana.w + 0.5 && b.y + b.h <= b.ventana.y + b.ventana.h + 0.5;
  const mira = (nombre, sq, peru) => {
    peorCaso(sq, peru);
    for (const id of COMUNES) assert.ok(hud.cajasHud().some(b => b.id === id), `${nombre}: falta ${id}`);
    w.__primeraPersona(true);
    try {
      cuadros(15);   // (23/12: lo que tardan las lenguetas en correrse para el martillito, FALLA_ALERTA.SALE; con un cuadro solo se miraba a mitad de camino)
      for (const id of COMUNES) {
        const suyas = hud.cajasHud().filter(b => b.id === id);
        assert.ok(suyas.length, `${nombre} ×${sq}: en la cabina falta ${id}`);
        assert.deepEqual(suyas.filter(b => !adentro(b)).map(caja), [], `${nombre} ×${sq}: ${id} se sale de su ventana`);
      }
      assert.deepEqual(choques(), [], `${nombre} ×${sq}: se pisan en la cabina`);
      const p = hud.squadPaso(); assert.equal(p.paso, p.lleno, `${nombre} ×${sq}: la escuadrilla se aprieta en la cabina`);
    } finally { w.__primeraPersona(false); soltar(); }
  };
  const solo = process.env.HUD_MODO, avs = process.env.HUD_AVION ? [process.env.HUD_AVION] : RAPIDA ? ['sky', 'dagger'] : aviones();
  for (const modo of solo === 'libro' ? [] : solo ? [solo] : ['cycle', 'survival']) for (const key of avs) for (const [sq, peru] of [[1, false], [8, true]]) {
    w.__ciclo(key, modo);
    assert.notEqual(hasta(() => estado() === 'play', 900), -1, `cabina ${modo} ${key}: nunca llego a volar`);
    mira(`${modo} ${key}`, sq, peru);
  }
  if (!RAPIDA && (!solo || solo === 'libro')) for (const s of w.__libroSalidas()) s.aviones.forEach((av, i) => {
    w.__libroVolar(s.id, i);
    assert.notEqual(hasta(() => estado() === 'play', 3600), -1, `cabina LIBRO ${s.id} ${av}: nunca llego a volar`);
    mira(`LIBRO ${s.id} ${av}`, run.squad || 1, false);
  });
});
// EL TUTORIAL (etapas 1 a 3; la 4 es LAS ISLAS, que no carga en Node): se despega a mano como lo hace el jugador
test('el HUD sin pisarse: el tutorial', { skip: RAPIDA }, () => {
  const pulsar = c => { tecla('keydown', c); cuadros(2); tecla('keyup', c); };
  for (const k of [0, 1, 2]) {
    w.__tutorial(k, 0);
    assert.notEqual(hasta(() => estado() === 'takeoff', 600), -1, `tutorial ${k + 1}: nunca llego a la cabecera`);
    tecla('keydown', 'KeyW'); tecla('keydown', 'ShiftLeft');
    let n = -1; for (let i = 0; i < 3600; i++) { if (estado() === 'play') { n = i; break; } if (i % 20 === 0) pulsar('Enter'); cuadros(1); }
    tecla('keyup', 'KeyW'); tecla('keyup', 'ShiftLeft');
    assert.notEqual(n, -1, `tutorial ${k + 1}: nunca llego a volar`);
    for (const sq of [1, 8]) { peorCaso(sq, false); informe.push(...mirar(`TUTORIAL ${k + 1} ×${sq}`)); soltar(); }
  }
});
test('el informe', () => {
  // un renglon por choque distinto (sin el nombre del caso), con cuantos casos lo tienen y el primero
  const por = new Map();
  for (const f of informe) { const k = f.replace(/^[^:]*: /, '').replace(/\[[^\]]*\]/g, ''); const v = por.get(k) || { n: 0, ej: f }; v.n++; por.set(k, v); }
  if (process.env.HUD_INFORME) logOrig(`casos sin HUD (relevo), salteados: ${sinHud}`);
  if (process.env.HUD_INFORME) for (const [k, v] of por) logOrig(`${String(v.n).padStart(5)}  ${k}\n       ej: ${v.ej}`);
  assert.equal(informe.length, 0, `${informe.length} casos con el HUD pisado, ${por.size} distintos:\n` + [...por].slice(0, 25).map(([k, v]) => `  ${v.n}× ${k} — ${v.ej}`).join('\n'));
});

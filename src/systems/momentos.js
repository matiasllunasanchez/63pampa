// LA MUSICA POR MOMENTOS — el reproductor (24/12/2026, a prueba; datos en data/musica_momentos.js, el momento en core/momentos.js).
//
// Las capas se decodifican enteras ANTES de despegar (preparar) y cada region arranca con todas sus capas en el mismo
// instante del reloj de WebAudio. Un cambio de momento se agenda en el proximo tiempo o compas: la region nueva empieza
// ahi, desde su primer compas, y la vieja se apaga en el mismo borde. En la PAUSA se guarda por donde iba y se retoma.
// El volumen (OPCIONES, mute, explosiones, RASANTE) es de systems/audio.js, como en systems/capas.js.
import { contextoAudio, volumenMusicaJuego, capasSonando } from './audio.js';
import { MUSICA_MOMENTOS } from '../data/musica_momentos.js';
import { hastaBorde } from '../core/momentos.js';

let buffers = null, bufId = null, cargando = null, fallo = null;   // las capas decodificadas de una cancion (~200 MB: se sueltan al salir del libro)
let id = null, P = null, master = null, capa = null;               // lo que suena: la cancion, el volumen y el nivel de cada capa
let act = null, pend = null;                                       // la region en curso y la agendada: { reg, t0, nodos }
let mom = null, muereT = -1, quieto = null, historia = [];          // quieto: { reg, pos } mientras esta en pausa

const beat = () => 60 / P.bpm, compas = () => beat() * P.compas;
const largo = reg => P.regiones[reg].n * compas();

/** Baja y decodifica las capas (en otro hilo). Se llama al abrir la salida, para que despegar no espere. */
export function preparar(cual) {
  if (!MUSICA_MOMENTOS[cual] || bufId === cual || (cargando && cargando.cual === cual)) return;
  const AC = contextoAudio(), p = MUSICA_MOMENTOS[cual], pedido = { cual }; if (!AC) return;
  buffers = null; bufId = null; cargando = pedido;
  Promise.all(Object.entries(p.capas).map(async ([n, arch]) => [n, await AC.decodeAudioData(await (await fetch(p.base + arch)).arrayBuffer())]))
    .then(l => { if (cargando !== pedido) return; buffers = Object.fromEntries(l); bufId = cual; cargando = null; })
    .catch(e => { if (cargando !== pedido) return; cargando = null; fallo = cual; capasSonando(false); console.warn('MOMENTOS: suena la cancion corrida,', e && e.message); });
}
/** Sale del libro: se corta y se libera la memoria. */
export function soltar() { parar(); buffers = null; bufId = null; cargando = null; }

function sonar(reg, cuando, pos) {
  const AC = contextoAudio(), r = P.regiones[reg], nodos = [];
  for (const n in P.capas) {
    if (n === 'voz' && (P.sinVoz || []).includes(reg)) continue;
    const s = AC.createBufferSource(), e = AC.createGain(), a = r.c0 * compas(), L = largo(reg);
    s.buffer = buffers[n]; s.connect(e); e.connect(capa[n]);
    if (r.loop) { s.loop = true; s.loopStart = a; s.loopEnd = a + L; s.start(cuando, a + pos); } else s.start(cuando, a + pos, Math.max(0.01, L - pos));
    nodos.push({ s, e });
  }
  return { reg, t0: cuando - pos, nodos };
}
const cortar = (x, ya) => { if (x) for (const { s, e } of x.nodos) { try { s.stop(ya); } catch (err) { } setTimeout(() => { try { e.disconnect(); } catch (err) { } }, 400); } };
const posDe = (x, ahora) => { const p = Math.max(0, ahora - x.t0), L = largo(x.reg); return P.regiones[x.reg].loop ? p % L : p; };

function cancelarPend(ahora) {
  if (!pend) return;
  cortar(pend); pend = null;
  if (act) for (const { e } of act.nodos) { e.gain.cancelScheduledValues(ahora); e.gain.setValueAtTime(1, ahora); }
}
/** Agenda la region para el instante `cuando`; la que suena se apaga justo ahi. */
function agendar(reg, cuando, ahora) {
  cancelarPend(ahora);
  pend = sonar(reg, cuando, 0);
  if (act) for (const { e } of act.nodos) { e.gain.setValueAtTime(1, cuando); e.gain.linearRampToValueAtTime(0, cuando + 0.012); }
}
function niveles(m, cuando, deCero) {
  for (const n in capa) {
    const g = capa[n].gain, v = m.capas[n] ?? 1, v0 = m.arranca && m.arranca[n];
    g.cancelScheduledValues(cuando);
    if (deCero) g.setValueAtTime(v0 ?? v, cuando);
    if (!deCero || v0 !== undefined) g.setTargetAtTime(v, cuando, Math.max(0.005, m.s / 3));
  }
}
/** La region de un momento: la suya; si la corrida ya se termino, la que la sigue; sin region, la que venia sonando. */
function regionDe(m) {
  if (!act) return m.region || Object.keys(P.regiones)[0];
  const viene = pend ? pend.reg : act.reg;
  if (!m.region) return viene;
  return m.sigue && viene !== m.region ? m.sigue : m.region;
}
function entrar(m, ahora) {
  const cual = regionDe(m), reg = P.regiones[cual];
  if (!act) { act = sonar(cual, ahora + 0.06, 0); niveles(m, ahora, true); return ahora + 0.06; }
  const cuando = ahora + hastaBorde(Math.max(0, ahora - act.t0), m.entra === 'tiempo' ? beat() : compas());
  const misma = pend ? pend.reg === cual : act.reg === cual && (reg.loop || posDe(act, ahora) < largo(act.reg));
  if (!misma) agendar(cual, cuando, ahora);
  niveles(m, cuando, !misma);
  return cuando;
}

/** Corta todo ya (otra cancion, otra corrida, un menu). */
export function parar() {
  if (master) {
    const AC = contextoAudio(), m = master;
    m.gain.cancelScheduledValues(AC.currentTime); m.gain.setTargetAtTime(0, AC.currentTime, 0.01);
    cortar(act, AC.currentTime + 0.06); cortar(pend, AC.currentTime + 0.06);
    setTimeout(() => { try { m.disconnect(); } catch (e) { } }, 300);
  }
  master = capa = act = pend = mom = quieto = P = id = null; muereT = -1; historia = [];
}

/** Un cuadro. `momento` de core/momentos.js; `pausa`: el juego en pausa; `hablando`: suena la radio. */
export function actualizar(cual, momento, { pausa = false, hablando = false } = {}) {
  const AC = contextoAudio();
  if (fallo === cual) { capasSonando(false); return; }   // (no se pudo decodificar: suena el archivo de siempre)
  if (!AC || !MUSICA_MOMENTOS[cual]) return;
  preparar(cual);
  if (bufId !== cual) return;                       // (todavia decodificando: arranca apenas este)
  if (id !== cual) {
    if (pausa || momento === 'muerte') return;
    parar(); id = cual; P = MUSICA_MOMENTOS[cual];
    master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination); capa = {};
    for (const n in P.capas) { capa[n] = AC.createGain(); capa[n].connect(master); }
    P.capas.voz && (capa.voz.disconnect(), capa.voz.duck = AC.createGain(), capa.voz.connect(capa.voz.duck), capa.voz.duck.connect(master));
  }
  const ahora = AC.currentTime;
  if (pend && ahora >= pend.t0) { cortar(act); act = pend; pend = null; }
  // LA PAUSA: se guarda la region y por donde iba (lo agendado se rehace al volver)
  if (pausa) {
    if (!quieto && act) { quieto = pend ? { reg: pend.reg, pos: 0 } : { reg: act.reg, pos: posDe(act, ahora) }; cortar(pend); cortar(act); act = pend = null; }
    return;
  }
  if (quieto) { if (quieto.pos < largo(quieto.reg)) act = sonar(quieto.reg, ahora + 0.03, quieto.pos); quieto = null; }
  if (momento !== mom) {
    mom = momento;
    if (momento === 'muerte') { muereT = ahora; historia.push({ m: momento, t: +ahora.toFixed(2) }); }
    else historia.push({ m: momento, t: +ahora.toFixed(2), entra: +entrar(P.momentos[momento], ahora).toFixed(2) });
  } else if (act && !pend && P.momentos[mom] && P.momentos[mom].sigue && !P.regiones[act.reg].loop && largo(act.reg) - posDe(act, ahora) < 1) agendar(P.momentos[mom].sigue, Math.max(ahora, act.t0 + largo(act.reg)), ahora);
  const k = muereT < 0 ? 1 : Math.max(0, 1 - (ahora - muereT) / P.muerteS);
  master.gain.setTargetAtTime(volumenMusicaJuego() * P.nivel * k, ahora, 0.05);
  if (capa.voz) capa.voz.duck.gain.setTargetAtTime(hablando ? P.vozHablando : 1, ahora, 0.12);
  if (k === 0 && (act || pend)) { cortar(act); cortar(pend); act = pend = null; }
}

export const enMemoria = () => !!(buffers || cargando);
export const cualSuena = () => id;
export const momentoActual = () => (id ? mom : null);
/** La foto para la sonda. */
export function snapshot() {
  const AC = contextoAudio();
  return { id, listo: !!bufId, fallo, mom, region: act && act.reg, pend: pend && pend.reg, pos: act && P ? +posDe(act, AC.currentTime).toFixed(2) : null,
    vol: master ? +master.gain.value.toFixed(3) : 0, capas: capa ? Object.fromEntries(Object.entries(capa).map(([n, g]) => [n, +g.gain.value.toFixed(2)])) : {},
    voz: capa && capa.voz ? +capa.voz.duck.gain.value.toFixed(2) : null, quieto: !!quieto, historia: historia.slice(),
    mb: buffers ? Math.round(Object.values(buffers).reduce((a, b) => a + b.length * b.numberOfChannels * 4, 0) / 1048576) : 0 };
}

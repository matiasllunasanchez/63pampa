// LA SUELTA SOBRE EL BUQUE — el sistema (docs en data/blanco.js).
//
// Corre DENTRO del estado 'play': no hay `enter()`, no hay fundido, no hay escena. El buque
// aparece en el horizonte del mismo pasillo que venias volando y se viene encima como cualquier
// obstaculo. Lo unico que cambia es que al final del pasillo hay algo que embocar.
//
// MISMA REGLA DEL LIMITE que todos los sistemas: `step()` devuelve señal —'hundido', 'reencare' o
// { fallo }— y game.js decide. `golpe()` y `corta()` los llama collision.js, que es quien ya mueve
// las bombas: aca solo se juzga lo que la bomba hizo.
import { plane, cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { upgrade } from '../core/upgrade.js';
import { impacta } from '../core/impactos.js';
import { pmissiles, missiles, obstacles } from '../core/world.js';
import { popup, explodeAt, columnaBomba, proj, onda, estallido, piqueAgua } from '../core/fx.js';
import { T, tx } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { BL } from '../data/blanco.js';
import { BOMBA_PANZA, BOMBA_DERIVA, TURBO_K } from '../data/tuning.js';
import { blanco, resetBlanco, altoEn, zonaEn, predecir, holgura, vyAlRas, AGUA, TIERRA, cajaSistema, sistemasATiro, cascoATiro, anotaBalazo, anotaHueco, rompeBuque, corteEn, piezaRota, golpeaCasco, pasoEn, zVista, armarSistemas } from '../core/blanco.js';
import { gente, tripula, mueve, alcanza } from '../core/marineros.js';
import { MARINEROS } from '../data/marineros.js';
import { golpeLeve } from './damage.js';
import { piezasDe } from '../core/piezas_buque.js';
import { SISTEMAS, estadoDe, topeCanon } from '../data/sistemas_buque.js';
import { parts } from '../core/world.js';
import { active as rasanteActivo, libre as rasanteLibre } from './rasante.js';
import { SHIP_CLASS } from '../data/ships.js';
import { estructura } from '../data/estructuras.js';
import { cargaDe } from '../data/cargas.js';
import { bombaInfo, chanceDetona } from '../data/bombas.js';
import { buqueTanque } from '../core/nafta.js';
import { beep, boom, sfxOne, cargarTiros } from './audio.js';
import { TIRO_SON_ON } from '../data/tiro_son.js';
/** LA BOMBA QUE PEGA (21/11, el autor: "la explosion de la bomba suena HORRIBLE: usar los sonidos grandes de bombas
 *  grandes, dos"): era un ruido blanco filtrado de 0,2 s. Ahora la extra pesada y, un pelito despues, la pesada encima
 *  — `forzar`: no la saltea el tope de explosiones simultaneas. El ruido de antes queda de cuerpo, por debajo. */
// (24/12, a prueba: data/tiro_son.js) esperan al cartel: si sale con SU explosion, estas dos no van encima. El cartel de la bomba sale el cuadro
// SIGUIENTE al del golpe (game.js lo lee antes de mover las bombas): por eso el margen, de tres cuadros
const EXPLOTA_ESPERA = 3;   // cuadros (y no ms: con el reloj, el azar de las pruebas con semilla cambiaba segun la maquina)
let explotaPend = 0, explotaN = 0;
/** Lo pide game.js cuando ya salieron los carteles del cuadro; `yaSono`: el del resultado puso el suyo; `ya`: no va a haber cartel, sin esperar. */
export function explotaResuelve(yaSono, ya) {
  if (!explotaPend || (!yaSono && !ya && ++explotaN < EXPLOTA_ESPERA)) return;
  const k = explotaPend; explotaPend = 0; if (!yaSono) explotaSuena(k);
}
function explotaBomba(k = 1) { if (TIRO_SON_ON) { if (!explotaPend) explotaN = 0; explotaPend = Math.max(explotaPend, k); boom(0.08); } else { explotaSuena(k); boom(0.08); } }
function explotaSuena(k) {
  sfxOne('exXheavy', k, true);
  setTimeout(() => sfxOne('exHeavy', 0.85 * k, true), 160);
}
import { dado } from '../core/azar.js';
const rnd = dado('blanco');   // el azar FIJO del libro de vuelo (core/azar.js)

let objetivo = 0;   // objectiveDist de la corrida: el buque pasa por el avion cuando dist llega ahi
let mslAntes = 0;   // para notar la suelta: la bomba que falta desde el cuadro anterior
// LA GEOMETRIA DE LA CAMARA (la profundidad del avion y el ancho del mundo). Llega por parametro
// porque vive en render/ctx.js y un sistema nuevo no puede importar render (`npm run lint:layers`).
let PZ = 14, W = 480;

/** Prepara (o apaga) el buque para esta corrida. Lo llama game.js donde se define el objetivo.
 *  `opts.piso` es la altura del suelo debajo del blanco (`alturaBlanco()` de la geografia): solo la
 *  usa una ESTRUCTURA (data/estructuras.js) — un buque flota, y su piso es siempre el agua. */
export function preparar(on, nombre, objectiveDist, geo, carga, opts) {
  const o = opts || {};
  const est = estructura(nombre);
  if (est) resetBlanco(on, nombre, est.clase, 'estructura', (o.piso || 0) + TIERRA);
  else {
    resetBlanco(on, nombre, SHIP_CLASS[nombre]);
    if (on) armarSistemas(nombre, o.sistemasIniciales);
  }
  blanco.pasadas = o.pasadas > 0 ? o.pasadas : BL.PASADAS;
  // UN GOLPE LO HUNDE (`unGolpe` de la mision, hoy el tutorial — 21/11, el autor: "le erre, me pedia volver, marco
  // vuelta pero reinicio y tengo que volver a darle"): una bomba en el EXTREMO lo dejaba AVERIADO, el tutorial ya
  // decia "le diste, escapa" y el buque pedia otra pasada. Con esto, la que pega, hunde
  blanco.unGolpe = !!o.unGolpe;
  // LA DIFICULTAD LA PONE LA MISION, no el jugador (decision del autor, 26/9): el campo
  // `dificultad:` de su renglon en data/missions.js. Una mision sabe si es la primera del juego o
  // la ultima, y el aviso de la suelta es parte de como esta escrita — no una preferencia que se
  // elige en OPCIONES. Sin campo, NORMAL.
  holguraMax = BL.HOLGURA[o.dificultad] === undefined ? BL.HOLGURA.normal : BL.HOLGURA[o.dificultad];
  // LA BOMBA DE LA MISION (data/bombas.js): su espoleta y su parte de la holgura. La MK-17 achica la
  // ventana (se emboca de milagro); la BRP la agranda y arma antes.
  const bi = bombaInfo(o.bomba);
  blanco.bomba = o.bomba && bombaInfo(o.bomba) === bi ? o.bomba : 'brp';
  // LAS ESPOLETAS (la carta del banco suelto, `o.espoletas` 0..2): arma antes y detona mas seguido
  espoletas = o.espoletas | 0;
  blanco.armaT = bi.armaT * (1 - 0.3 * espoletas);
  fallidas = 0;   // corrida nueva: la racha arranca de cero
  holguraMax *= bi.holgura;
  spdPrev = -1; spdRate = 0;   // corrida nueva: el acelerador de la anterior no cuenta
  blanco.conVuelta = !!o.vuelta;
  blanco.ciclo = !!o.ciclo;   // (CICLO: puntos por pasar cerca y por pasarlo limpio — ver PTS_CERCA)
  blanco.cercaCobrada = false; blanco.vidasAsoma = -1;
  enJuego = 0; cobrado = false; blanco.cobroBomba = 0;
  if (geo) { PZ = geo.PZ; W = geo.W; }
  objetivo = objectiveDist;
  cargaId = carga;
  sinArmas = !!o.sinArmas;
  if (on) { armar(); cargarTiros(); }
}

// ---------- LOS SISTEMAS DEL BUQUE (docs/sistemas/PLAN_DEFENSAS_BUQUE.md) ----------

/** OTRO BUQUE en el mismo blanco (el catalogo de BUQUES cambia el nombre al arrancar): su armamento,
 *  no el del anterior. */
export function rearmar(nombre) {
  blanco.sistemas.length = 0; blanco.escolta = null;
  if (blanco.on && blanco.tipo === 'buque') armarSistemas(nombre);
}

/** Suma daño a un sistema. `via` 'canon' respeta el tope de `soloBomba` (D2: el 4,5" con cañon no
 *  pasa de DAÑADO); 'bomba' no tiene tope. Al cambiar de estado cobra, avisa y lo anota. */
function dañar(sis, d, via) {
  const S = SISTEMAS[sis.tipo];
  if (S.eterno) return;
  const antes = sis.estado;
  sis.dano = Math.min(via === 'bomba' ? S.hp : topeCanon(sis.tipo), sis.dano + d);
  sis.estado = estadoDe(sis.tipo, sis.dano);
  if (sis.estado === antes) return;
  sis.cambioT = run.t; sis.quien = blanco.pasada;
  // de VIVO a FUERA de un saque (una bomba) cobra los dos escalones
  const pts = (antes === 'vivo' ? S.pts[0] : 0) + (sis.estado === 'fuera' ? S.pts[1] : 0);
  sumar(pts);
  const c = cajaSistema(sis), p = proj(c.x, c.y + c.hy, zVista(blanco.z));
  popup(Math.max(40, Math.min(W - 40, p.x)), p.y - 10, tx(sis.nombre) + ' ' + T('sis_' + sis.estado), sis.estado === 'fuera' ? P.accent : P.warn);
  if (pts) popup(Math.max(40, Math.min(W - 40, p.x)), p.y - 20, '+' + pts, P.accent);
  if (sis.estado === 'fuera') { boom(0.1); run.shake = Math.min(6, run.shake + 1.2); beep(220, 0.18, 'sawtooth', 0.05, -120); revientaPieza(c, p); }
  else { beep(520, 0.07, 'square', 0.045, -200); explodeAt(c.x, c.y + c.hy, blanco.z, false, true, true); }
  sisEventos.push({ tipo: sis.tipo, nombre: sis.nombre, estado: sis.estado });
}
/** LA PIEZA QUE REVIENTA SE VE (3/12, el autor: "reutilicemos las partes destruibles para ganar puntos y explotar partes
 *  del buque"): la bola de fuego en la pieza, dos o tres secundarias pegadas, y los pedazos que saltan y caen.
 *  Todo viaja con el buque (obstaculos del mundo); los pedazos son particulas de pantalla con gravedad. */
function revientaPieza(c, p) {
  const y = c.y + c.hy;
  obstacles.push({ type: 'airboom', x: c.x, y, z: blanco.z, boomT: 0, scale: 0.7, done: true });
  for (let i = 0; i < 3; i++) obstacles.push({
    type: 'sec', done: true, x: c.x + (Math.random() - 0.5) * c.hx * 3, y: y + Math.random() * 3, z: blanco.z,
    t: 0.12 + i * 0.16 + Math.random() * 0.08, grande: i === 0,
  });
  const k = Math.max(1, p.k);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2, v = (40 + Math.random() * 60) * Math.min(1.6, k / 3 + 0.4);
    parts.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.8 + Math.random() * 0.6,
      c: i % 3 ? '#23272a' : '#ffb347', r: Math.max(1.5, k * (i % 3 ? 0.7 : 0.4)) });
  }
}

/** COMO QUEDARON LAS DEFENSAS: los nombres FUERA y los DAÑADOS, agrupados ('20 MM x2'). Lo leen la
 *  placa del relevo y la pantalla de derrota (D3 del autor: "ERRASTE, PERO LA DEJASTE SIN SEA CAT"). */
export function resumenSistemas() {
  const cuenta = est => {
    const n = {};
    for (const x of blanco.sistemas) if (x.estado === est && !SISTEMAS[x.tipo].eterno) n[x.nombre] = (n[x.nombre] || 0) + 1;
    return Object.entries(n).map(([k, v]) => v > 1 ? k + ' x' + v : k);
  };
  return { fuera: cuenta('fuera'), danado: cuenta('danado') };
}

/** SONDA (QUITAR al cerrar PLAN_DEFENSAS_BUQUE): pone la pieza `i` en `estado` sin cobrar ni avisar. */
export function sisForzar(i, estado) {
  const sis = blanco.sistemas[i];
  if (!sis) return false;
  const S = SISTEMAS[sis.tipo];
  sis.dano = estado === 'fuera' ? S.hp : estado === 'danado' ? S.hp * S.danado : 0;
  sis.estado = estadoDe(sis.tipo, sis.dano);
  return true;
}

/** LO QUE PASO CON LOS SISTEMAS este cuadro, para la radio (game.js lo vacia). */
const sisEventos = [];
export const eventosSistemas = () => sisEventos.splice(0);

/** Chispas contra la chapa: en espacio de pantalla (como todas las `parts`), donde se DIBUJA el buque. */
function chispas(x, y, n, col) {
  if (upgrade('fuego')) { impacta(x, y, blanco.z, 'metal', col ? 1.25 : n > 1 ? 1.7 : 1.25, 'buque'); return; }   // (23/12)
  const p = proj(x, y, zVista(blanco.z));
  for (let i = 0; i < n; i++) parts.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 40, vy: -Math.random() * 30,
    life: 0.25 + Math.random() * 0.2, c: col || '#ffd27a', r: 1 });
}

/** UNA BALA DEL CAÑON contra el buque. `b` se movio este cuadro desde `z0`; `d` es su daño en golpes de
 *  20 mm (calibre y municion ya aplicados). Si cruzo el casco, pega en un sistema o en la chapa y
 *  devuelve true (collision.js la da por terminada). El cruce se mide igual que el de la bomba. */
export function balaBuque(b, z0, d) {
  if (!cascoATiro()) return false;
  if (!(z0 < blanco.zPrev && b.z >= blanco.z)) return false;
  caen(b.x, b.y, 'bala');   // (la bala sigue: al marinero lo pasa, y pega en lo de atras)
  // YA HUNDIDO (el Exocet pego primero): la bala pega y se ve, pero no cuenta ni rompe nada
  if (!sistemasATiro()) { const h = altoEn(b.x); if (h < 0 || b.y > blanco.base + h) return false; anotaBalazo(b.x, b.y, d, run.t); chispas(b.x, b.y, 1, '#c9c2a8'); return 'visto'; }
  for (const sis of blanco.sistemas) {
    if (SISTEMAS[sis.tipo].eterno) continue;
    const c = cajaSistema(sis);
    if (Math.abs(b.x - c.x) > c.hx || Math.abs(b.y - c.y) > c.hy) continue;
    sis.hitT = run.t;
    if (sis.estado !== 'fuera') dañar(sis, d, 'canon');
    chispas(b.x, b.y, sis.estado === 'fuera' ? 1 : 3); anotaBalazo(b.x, b.y, d, run.t);
    return true;
  }
  const h = altoEn(b.x);
  if (h >= 0 && b.y <= blanco.base + h) { chispas(b.x, b.y, 1, '#c9c2a8'); anotaBalazo(b.x, b.y, d, run.t); return true; }   // la chapa: rebota
  return false;
}

/** LO QUE UNA BOMBA LE HACE A LOS SISTEMAS: la que revienta saca FUERA lo que este en el boquete; la
 *  que entra sin detonar (MK-17) deja DAÑADO lo que atraviesa. */
function bombaSistemas(x, r, explota) {
  for (const sis of blanco.sistemas) {
    const c = cajaSistema(sis), S = SISTEMAS[sis.tipo];
    if (Math.abs(c.x - x) > r + c.hx) continue;
    dañar(sis, explota ? S.hp : S.hp * S.danado, 'bomba');
  }
}

let cargaId = null;
// EL QUE NO LLEVA ARMAS (`opts.sinArmas`, hoy el Learjet guia de la Plymouth: volaba de guia y no bombardeaba) no
// cuelga ni la bomba del buque: estante vacio
let sinArmas = false;
// EL PRESUPUESTO DE ENVION de esta mision (ver BL.HOLGURA). Se resuelve UNA vez al preparar y no
// cada cuadro: el nombre de la dificultad no cambia a mitad de un vuelo.
let holguraMax = BL.HOLGURA.normal;
// A QUE RITMO VIENE CAMBIANDO LA VELOCIDAD (unidades/s²), suavizado. Lo lee la prediccion: sin
// esto la luz verde suponia velocidad constante y mentia cuando el jugador venia acelerando (ver
// la nota de la aceleracion en core/blanco.js). Suavizado porque `run.spd` se mueve a saltos de un
// cuadro y una derivada cruda haria parpadear la ventana sin que pase nada.
let spdPrev = -1, spdRate = 0;
const SPD_SUAVE = 0.12;   // segundos de la media movil: corto, para que meter turbo se note ya
/** Cuelga la carga entera: la del centro (siempre, es la del buque) y la del ala. `run.msl` sigue
 *  siendo el total, que es lo que el resto del juego sabe leer. */
function armar() {
  const c = cargaDe(cargaId);
  // (LA INDIA del Dagger, 12/10: el centro lleva un tanque y las del buque son las DOS del ala media —
  // se cuentan aca, como del centro: salen solo cerca del buque)
  blanco.ala = c.ala || (c.der === 'bomba' ? 'bomba' : null); blanco.alaN = c.ala === 'bomba' ? 2 : c.der === 'bomba' ? 1 : 0; blanco.centroN = c.ext === 'bomba' ? 2 : 1;   // (28/11: `der`, una bomba en un ala sola)
  // (EL HERCULES BOMBARDERO, 16/10: sus racks cuentan `buqueN` como del centro y el resto como del ala)
  if (c.bombasN) { blanco.ala = 'bomba'; blanco.alaN = c.bombasN - c.buqueN; blanco.centroN = c.buqueN; }
  if (c.centroN) blanco.centroN = c.centroN;   // (el A-4C del 30 de mayo: tres en el centro — data/cargas.js)
  blanco.tuvoVentana = false;   // pasada nueva: la ventana de la anterior no cuenta
  blanco.juzgada = false;
  blanco.perdidaT = -1;
  blanco.trabada = false;       // avion nuevo, pilon nuevo
  if (sinArmas) { blanco.ala = null; blanco.alaN = 0; blanco.centroN = 0; }
  run.msl = mslAntes = blanco.alaN + blanco.centroN;
}

/** El buque esta a tiro: a la vista, entero o no, y el ataque todavia no termino. Es lo que
 *  DESBLOQUEA la bomba del centro. */
// (HUNDIDO TAMBIEN, 29/9: si el que lo hundio se estrello en el cruce, el siguiente de la fila
// vuelve a encarar el mismo buque —ardiendo— y cada bomba que le pega suma puntos)
// lo que el Exocet le saca de ventaja al avion, en promedio, hasta el buque (systems/collision.js EXOCET)
const EXOCET_REL = 120;
// (EL SHEFFIELD, 26/11) desde que distancia frena el mundo cuando el Exocet guiado ya le pego de lejos
const LENTO_EXO = 260;
const aTiro = () => blanco.on && blanco.z > PZ && blanco.z < BL.VISIBLE_Z && blanco.negroT < 0
  && blanco.perdidaT < 0 && !blanco.escapando;

/** AL RAS (8/10, el autor: "la altura del poder RASANTE debe permitirme tirar, si no me bloquea y
 *  termina siendo un bug"): con el poder RASANTE o el estado RASANTE puesto, y por debajo de la banda
 *  de soltar, la altura CUENTA COMO PERFECTA — la bomba sale lanzada (`vyAlRas`, core/blanco.js)
 *  como si cayera desde el medio de la banda. Por encima de la banda, la suelta de siempre. */
const alRas = () => (rasanteActivo() || run.aguante === 1) && plane.y < altIdeal()[0];
const yIdeal = () => (altIdeal()[0] + altIdeal()[1]) / 2 - BOMBA_PANZA;
/** La vy con la que sale la bomba si se suelta AHORA: la del avion, o la lanzada al ras. La usan la
 *  prediccion de aca y `bombaSale()` de game.js — una sola cuenta, o la mira mentiria. */
export function vySuelta() {
  // (16/12, RAS_LIBRE.BUQUE) CON LA CORRIDA PUESTA, CUALQUIER ALTURA: arriba de la banda tambien sale como desde la perfecta
  if (aTiro() && rasanteActivo() && rasanteLibre()) return vyAlRas(plane.y - BOMBA_PANZA, yIdeal(), blanco.base, true);
  return aTiro() && alRas() ? vyAlRas(plane.y - BOMBA_PANZA, yIdeal(), blanco.base) : plane.vy;
}

/** LA SUELTA pide una bomba (tecla de soltar). Con el buque a tiro sale la del CENTRO primero —la
 *  del buque—; si no, una del ala. La del centro NUNCA sale lejos del buque: esta bloqueada para
 *  eso y nada mas. Devuelve false si no hay nada que soltar (vacio o solo queda la bloqueada). */
export function tomarBomba() {
  if (aTiro() && blanco.centroN > 0) {
    // LA BOMBA TRABADA (autor, 8/10): ya trabada no sale; y al soltarla puede trabarse (data/bombas.js,
    // `traba`; la sonda `?traba=1` la traba siempre). game.js pregunta `trabada()` para decirlo.
    if (blanco.trabada) return false;
    let q = null; try { q = new URLSearchParams(location.search).get('traba'); } catch (e) { }
    if (q === '1' || rnd() < (bombaInfo(blanco.bomba).traba || 0)) {
      blanco.trabada = true;
      seña('trabada');
      return false;
    }
    blanco.centroN--;
  }
  else if (blanco.alaN > 0) blanco.alaN--;
  else return false;
  run.msl = blanco.alaN + blanco.centroN;
  return true;
}
/** EL EXOCET DEL PULSO (EL SHEFFIELD, 26/11): con el buque a tiro y el misil todavia colgado, se puede entrar al Pulso.
 *  No se traba ni cae: si la secuencia sale bien, game.js lo suelta con `tomarBomba` y se guia solo (collision.js). */
export const exocetATiro = () => aTiro() && blanco.centroN > 0 && !blanco.cumplido;
/** …y UBICADO CON EL RADAR, desde la zona azul (26/11, el autor: "estoy en zona, me marca todo, quiero lanzar el Exocet y
 *  me tira sin blanco"): el buque todavia no asomo (mas alla de VISIBLE_Z), pero el misil ya sabe donde esta. */
export const exocetUbicable = () => blanco.on && blanco.z > PZ && blanco.negroT < 0 && blanco.perdidaT < 0
  && blanco.preNegroT < 0 && !blanco.escapando && blanco.centroN > 0 && !blanco.cumplido;
/** EL EXOCET DEL PULSO SALE (EL SHEFFIELD): del estante, sin el sorteo de la traba — eso es de la bomba que cae. */
export function tomarExocet() {
  if (blanco.centroN <= 0) return false;
  blanco.centroN--; run.msl = blanco.alaN + blanco.centroN;
  return true;
}
/** La bomba del buque se trabo en esta pasada. */
export const trabada = () => blanco.on && blanco.trabada && blanco.centroN > 0;
/** LA DESTRABA (3/12, el autor: "hasta que agarre alguna mejora que desatasque la bomba"): la REPARACION del banco. */
export function desatascar() { blanco.trabada = false; }
/** Solo queda la bomba del buque, y el buque no esta a tiro. */
export const bloqueada = () => blanco.on && blanco.alaN === 0 && blanco.centroN > 0 && !aTiro();

/** RF-01 de la PASADA, reusado: el ultimo tramo se vacia y lo unico adelante es el blanco. */
/** ¿El buque ya ASOMO en el horizonte? (lo que el ojo ve: VISIBLE_Z). En el tutorial prende la cinta de la distancia
 *  apenas aparece (21/11, el autor: "apenas aparece debe aparecer la barra de distancia arriba"). */
export const asomado = () => blanco.on && !blanco.escapando && blanco.z - PZ < BL.VISIBLE_Z;
export const spawnsCut = dist => blanco.on && !blanco.escapando && dist >= objetivo - BL.VISIBLE_Z * 0.6;
// (…y NO en el escape: ahi lo que siembran las estrellas es justamente lo que hay que esquivar)

/** Una seña para Puma, una sola vez por pasada. */
const seña = c => { if (!blanco.dicho[c]) { blanco.dicho[c] = 1; blanco.cues.push(c); } };

/** Las señas pendientes, y se vacian (game.js las pasa a la radio). */
export const cues = () => blanco.cues.splice(0);

/** EL GOLPE QUE NO REVIENTA (17/12, el autor via DEMO: "cuando la bomba le pega y no explota no se entiende nada"): lo que
 *  le paso a la bomba que toco el casco sin estallar —'falla', 'fallacaida', 'dormida' o 'tarde'— y donde. Lo leen game.js
 *  (el ruido y el temblor) y render/blanco.js (la bomba clavada que humea; con `pasa`, el agujero y la columna del otro lado). */
let impactoN = 0;
/** LO QUE SE ROMPE (24/12): solo con el buque de piezas a la vista; sin UPGRADE el dibujo es una hoja entera y tiene que chocarse entera. */
const conPiezas = () => blanco.tipo === 'buque' && upgrade('explosiones') && upgrade('elementos');
/** LOS MARINEROS (24/12, core/marineros.js): se mueven, tiran y caen; los que salen volando levantan su agua. No suman puntos; sus tiros rozan. */
const alMetro = () => { const D = piezasDe(blanco.nombre, blanco.clase), e = BL.LEN / D.E; return [e, (x, y) => [(x - BL.X) / e, (y - blanco.base) / e]]; };
const caen = (x, y, que) => { if (conPiezas() && gente.length) { const [, m] = alMetro(); alcanza(...m(x, y), que, run.t); } };
function marineros(dt) {
  if (!conPiezas() || blanco.z > 460) return;
  tripula(blanco.nombre, blanco.clase); if (!gente.length) return;
  const [e, m] = alMetro(), en = o => { const [x, y] = m(o.x, o.y); return { x, y, r: (o.r || 0) / e }; }, antes = gente.filter(p => p.m && p.m.mar);
  const rozan = mueve(dt, run.t, blanco.z, blanco.marcas.map(en), blanco.huecos.filter(h => h.k > 1).map(en), [plane.x, plane.y], Math.random, blanco.sistemas.filter(q => q.estado === 'fuera').map(q => en(cajaSistema(q))));
  if (rozan) golpeLeve('fusil', MARINEROS.DAÑO);
  if (blanco.z > PZ) for (const p of gente) if (p.m && p.m.mar && !antes.includes(p)) piqueAgua(BL.X + (p.x + p.m.vx * (run.t - p.m.t)) * e, blanco.base, blanco.z - 1, true);
}
const rompeCosas = (x, y, que) => { caen(x, y, que); if (conPiezas() && rompeBuque(x, y, que) && (que === 'avion' || !TIRO_SON_ON)) sfxOne('chapa' + ((Math.random() * 4) | 0), 0.7, true); };
const impacto = (k, pm, pasa) => {
  // (24/12) en un palo, un radar o la chimenea no se queda clavada: lo rompe y sigue al mar; la que estalla despues cae a la cubierta
  const c = conPiezas() ? corteEn(pm.x, pm.y) : -1; if (c >= 0) { if (k === 'tarde') { rompeCosas(pm.x, pm.y, 'seca'); pm.y = blanco.tardeY = c; } else pasa = true; }
  blanco.impacto = { k, x: pm.x, y: Math.max(blanco.base + 1, pm.y), t: run.t, n: ++impactoN, pasa: !!pasa };
  if (blanco.tipo !== 'estructura') { anotaHueco(pm.x, Math.max(blanco.base + 1, pm.y), pasa ? 1 : 0, run.t); rompeCosas(pm.x, pm.y, 'seca'); }   // (23/12: sin fuego — el agujero; la chapa que se perfora suena en game.js `golpeSinEstallar`)
  resultado(pasa ? 'atraviesa' : k, pm, false, pasa && c >= 0 ? piezaRota(pm.x, pm.y) : null); };
/** COMO SALIO, para los dos carteles del centro (19/12; game.js `tiroDice`). `k`: 'dormida' | 'falla' | 'fallacaida' | 'tarde' |
 *  'atraviesa' (pego sin estallar) · 'larga' | 'corta' | 'costado' (no le pego) · 'cayo' (la que no le pego, donde termino) ·
 *  'estallaTarde'. La que revienta no pasa por aca: la dice la camara lenta (`golpeK`). */
function resultado(k, pm, tierra, pieza = null) {
  if (k !== 'cayo' && k !== 'estallaTarde') blanco.juzgada = true;
  blanco.resultados.push({ k, pm, tierra: !!tierra, pieza });
}
/** Lo que falta decir, y se vacia. */
export const resultados = () => blanco.resultados.splice(0);

const veredicto = (clave, x, y, z, col, mudo) => {
  blanco.res = clave; blanco.resT = run.t;
  seña(clave);
  // ¡HUNDIDO! NO SE ESCRIBE (pedido del autor, 23/9: "el texto hundido quitalo"): lo cuentan la
  // explosion, la camara lenta y Puma. Los demas veredictos si, porque dicen para donde corregir.
  if (clave === 'hundido') return;
  // …NI LA LARGA (autor, 7/10), NI LA CORTA SOBRE EL BUQUE, NI LA QUE ESTALLA TARDE (19/12, `mudo`): las cuentan los carteles del
  // centro, ¡NO IMPACTÓ! y ¡ESTALLÓ! (game.js `tiroDice`)
  if (clave === 'larga' || mudo) return;
  // …NI LA QUE NO ESTALLA (17/12, el autor via DEMO: "sacar la tarjeta repetida de arriba a la derecha"): la cuenta el
  // rotulo del centro, ¡IMPACTÓ! ¡NO ESTALLÓ! (game.js `tiroDice`)
  if (clave === 'falla' || clave === 'fallacaida' || clave === 'dormida') return;
  const s = proj(x, y, z);
  popup(Math.max(40, Math.min(W - 40, s.x)), s.y - 14, T('bl_' + clave), col);
};

/** Cuantas veces se cobro cada premio del CICLO en esta sesion (lo leen las sondas, `__pts`). */
export const cuentaCiclo = { cerca: 0, pasada: 0, cercaZ: null, cobrado: 0, perdido: 0 };
/** CICLO: lo que la pasada tiene en juego (lo lee la sonda `__pts`). */
export const enJuegoCiclo = () => enJuego;

/** CICLO: LOS PUNTOS SE COBRAN PASANDO CON VIDA (9/12, el autor: "si moris no ganas puntos; si pasas con vida ganas
 *  poco; por cada parte que destruyas ganas un poco mas si pasas con vida, los puntos se canjean cuando pasas con vida con
 *  al menos un avion; si la bomba cae y explota ganas bastantes puntos"). Todo lo que la pasada junta —piezas del buque,
 *  la bomba, la que paso cerca— queda EN JUEGO (`enJuego`) y se cobra al cruzarlo vivo, junto con PTS_PASADA. Si el avion
 *  cae antes, se pierde (`step`). Ya cobrada la pasada, lo que llegue despues (la MK-17 que detona tarde) va directo.
 *  Fuera del CICLO, como siempre: cada cosa se cobra en el acto. */
let enJuego = 0, cobrado = false;
function sumar(pts) {
  if (!pts) return;
  if (!blanco.ciclo || cobrado) { run.score += pts; return; }
  // (12/12) lo EN JUEGO se multiplica al ganarlo (turbo / concentracion: core/run.js puntosK) y se cobra derecho al pasar
  pts = Math.round(pts * (run.puntosK ?? 1));   // (9/12: lo hecho con turbo vale mas — el resto lo cobra game.js `stepTurboPts`)
  enJuego += pts;
}
/** CICLO: LO PASASTE CON VIDA — cobra lo que estaba en juego mas PTS_PASADA. Una vez por pasada: el cruce o el momento perdido. */
function pasadaLimpia() {
  if (!blanco.ciclo || cobrado) return;
  cobrado = true;
  const total = BL.PTS_PASADA + enJuego;
  enJuego = 0;
  { const k = run.puntosK; run.puntosK = 1; run.score += total; run.puntosK = k; }   // (ya multiplicado al ganarlo)
  run.ptsSinTurbo = (run.ptsSinTurbo || 0) + total; cuentaCiclo.pasada++; cuentaCiclo.cobrado += total;
  const s = proj(plane.x, plane.y, PZ + 20);
  popup(Math.max(40, Math.min(W - 40, s.x)), s.y - 30, T('bl_pasada') + ' +' + total, P.accent);
}
/** CICLO: el avion cayo con puntos en juego — se pierden. Lo llama game.js `onDeath` (no se mira la cuenta de vidas:
 *  el relevo y los blancos del ciclo la mueven por su lado). */
export function perdidos() {
  if (!blanco.ciclo || cobrado) return;
  if (enJuego > 0) {
    cuentaCiclo.perdido += enJuego;
    const s = proj(plane.x, plane.y, PZ + 20);
    popup(Math.max(40, Math.min(W - 40, s.x)), s.y - 30, T('bl_perdidos') + ' -' + enJuego, P.dim);
  }
  enJuego = 0;
}

/** CICLO: LA QUE PASO CERCA paga, una vez por buque y solo si no le pegaste (ver PTS_CERCA). */
function cerca(x, y, z) {
  if (!blanco.ciclo || blanco.cercaCobrada || blanco.cumplido) return;
  blanco.cercaCobrada = true;
  sumar(BL.PTS_CERCA); cuentaCiclo.cerca++;
  const s = proj(x, y, zVista(z));
  popup(Math.max(40, Math.min(W - 40, s.x)), s.y - 26, T('bl_cerca') + ' +' + BL.PTS_CERCA, P.warn);
  beep(880, 0.08, 'square', 0.045, 300);
}

/** La bomba `pm` se movio este cuadro desde `z0`. Si cruzo el casco, la juzga y devuelve true
 *  (collision.js la da por terminada). */
export function golpe(pm, z0) {
  if (!blanco.on || blanco.escapando) return false;
  // EL CRUCE se mide contra el buque de cada cuadro: la bomba venia MAS CERCA que el casco y
  // termino MAS LEJOS. Con la bomba a ~420/s de cierre y una manga de 8, medir "esta adentro"
  // se la saltaria entera en un cuadro.
  if (!(z0 < blanco.zPrev && pm.z >= blanco.z)) return false;
  const h = altoEn(pm.x);
  if (h < 0) {                                               // cruzo por fuera de la eslora
    if (!pm.costado && Math.abs(pm.x - BL.X) <= BL.LEN / 2 + 12) { pm.costado = true; resultado('costado', pm); }
    return false;
  }
  if (pm.y > blanco.base + h) {                              // por encima: se la lleva el mar de atras
    if (!pm.larga) { pm.larga = true; veredicto('larga', pm.x, pm.y, blanco.z, P.dim); resultado('larga', pm); if (pm.y - (blanco.base + h) <= BL.CERCA_Y) cerca(pm.x, pm.y, blanco.z); }
    return false;
  }
  const zn = zonaEn(pm.x);
  // UN TANQUE SOLTADO (PLAN_NAFTA_ALCANCE N6) no tiene espoleta que despertar: pega por lo que pesa y
  // por lo que lleva. Lleno vale una bomba y revienta; vacio vale media y no enciende nada — el PAR
  // vacio al centro es lo que lo hunde.
  const f = pm.tanque ? buqueTanque(pm.tanque) : 1;
  if (!pm.tanque && !pm.exocet && (pm.t || 0) < blanco.armaT) {   // (el Exocet llega armado)
    // LA BOMBA QUE NO DESPERTO: pega, rebota en la chapa y no pasa nada. Chispas y un golpe seco —
    // el sonido de haber hecho todo bien menos la altura.
    veredicto('dormida', pm.x, pm.y, blanco.z, P.warn);
    impacto('dormida', pm);
    cerca(pm.x, pm.y, blanco.z);
    explodeAt(pm.x, pm.y, blanco.z, false, true, true);
    if (blanco.tipo === 'estructura') beep(1400, 0.05, 'square', 0.05, -600);
    return true;
  }
  const bi = bombaInfo(blanco.bomba);
  // LA MK-17 ARMADA TAMPOCO ES SEGURA — detona segun lo que cayo (30/9, `pDet`; 29/9: "generalmente no explotan, y las que
  // embocaban no detonaban o detonaban luego"). Se sortea al pegar: estalla, estalla DESPUES, o se
  // queda adentro del casco sin detonar. Las dos ultimas CUENTAN como ataque cumplido — el piloto
  // hizo todo bien; fallo la bomba, como en la guerra — y no hunden en el acto.
  if (!pm.tanque && !pm.exocet && !blanco.hundido) {   // (el Exocet no se sortea: revienta siempre — ver `exocetGrande`)
    const r = sorteo(pm.t || 0);
    if (r !== 'explota') {
      explodeAt(pm.x, pm.y, blanco.z, false, true, true);   // chispas contra la chapa, nada mas
      if (blanco.tipo === 'estructura') beep(900, 0.06, 'square', 0.05, -500);   // (contra un buque suena la chapa: `impacto`)
      // (ver `lento` abajo: de atras no frena; y el Exocet guiado que pega LEJOS espera a LENTO_EXO, como el que estalla — 3/12)
      if (blanco.z >= PZ && pm.guia && blanco.z - PZ > LENTO_EXO) blanco.lentoPend = true;
      else if (blanco.z >= PZ) blanco.lento = true;
      blanco.cumplido = true;
      // (CICLO, 9/12, el autor: "si no estalla no pasa nada, ganas mas que si no hubieses embocado pero nada mas")
      blanco.cobroBomba = blanco.ciclo ? BL.PTS_FALLA : BL.PTS_AVERIA;
      sumar(blanco.cobroBomba);
      bombaSistemas(pm.x, 3, false);   // la que no detona igual atraviesa: lo que toca queda DAÑADO
      if (r === 'tarde') {
        const [a, b] = bi.tardeT;
        blanco.tardeT = a + rnd() * (b - a);
        blanco.tardeX = pm.x; blanco.tardeY = Math.max(blanco.base + 1, pm.y);
      }
      // DOS FALLAS DISTINTAS para Puma: si cayo lo que tenia que caer, "fue la bomba" (la
      // frustracion, sin consejo que dar); si cayo poco, que la suelte mas alto y mas temprano.
      const bien = (pm.t || 0) >= bi.pDet[2];
      veredicto(bien ? 'falla' : 'fallacaida', pm.x, pm.y, blanco.z, P.warn);
      // EN LAS PUNTAS DEL CASCO LO ATRAVIESA (19/12, el autor via DEMO: "ATRAVESÓ EL OBJETIVO y CAYO AL AGUA"): sale por el otro
      // lado y levanta agua; en el centro queda adentro. SOLO SE VE: el daño, los puntos y el sorteo son los mismos
      impacto(r === 'tarde' ? 'tarde' : bien ? 'falla' : 'fallacaida', pm, r !== 'tarde' && zn === 'extremo' && blanco.tipo !== 'estructura');
      blanco.golpeK = null;
      return true;
    }
  }
  blanco.golpeK = pm.tanque === 'vacio' ? 'seco' : 'explota'; blanco.juzgada = true;
  blanco.golpeExo = !!pm.exocet;   // (24/12: para su sonido, con el cartel)
  blanco.golpeItb = !!pm.itb;   // (20/12: el Exocet de tierra se canta en el cuadro del impacto, sin esperar la camara lenta — game.js)
  if (pm.tanque === 'vacio') explodeAt(pm.x, pm.y, blanco.z, false, true, true);   // chapa contra chapa
  else estalla(pm.x, pm.y, !pm.tanque && (bi.grande || pm.exocet));
  if (pm.exocet) exocetGrande(pm.x, pm.y);
  // MOMENTUM OBLIGADO: de aca al cruce, el mundo a BL.LENTO — SOLO si el cruce todavia no paso. Lo
  // apaga el cruce y nada mas, asi que una bomba soltada pasando por encima que le pega DESPUES del
  // cruce lo dejaba prendido para siempre (autor, 8/10: "le pegue, se activo el momentum y nunca se fue").
  // (EL EXOCET GUIADO pega LEJOS: la camara lenta espera a que el buque este tan cerca como con la bomba — `LENTO_EXO`)
  if (blanco.z >= PZ && pm.guia && blanco.z - PZ > LENTO_EXO) blanco.lentoPend = true;
  else if (blanco.z >= PZ) blanco.lento = true;
  blanco.cumplido = true;
  blanco.marcas.push({ x: pm.x, y: Math.max(blanco.base + 1, pm.y), t: run.t, exo: !!pm.exocet });
  if (blanco.tipo !== 'estructura') { const yy = Math.max(blanco.base + 1, pm.y); if (conPiezas() && pm.tanque !== 'vacio') golpeaCasco(pm.x, yy, pm.exocet ? 'exocet' : 'bomba', run.t, bi.vano); else anotaHueco(pm.x, yy, 2, run.t, pm.exocet ? 1.5 * Math.sqrt(BL.LEN / BL.LEN_BASE) : 1); }
  rompeCosas(pm.x, pm.y, pm.tanque === 'vacio' ? 'seca' : pm.exocet ? 'exocet' : 'bomba');
  // YA HUNDIDO (lo pego otro de la fila antes): el impacto suma puntos y fuego, nada mas
  if (blanco.hundido) {
    sumar(BL.PTS_AVERIA);
    explotaBomba(0.8); run.shake = Math.min(8, run.shake + 2);
    return true;
  }
  const dano = pm.tanque ? (zn === 'centro' ? BL.DANO_CENTRO : BL.DANO_EXTREMO) : bi.dano[zn];
  blanco.dano += blanco.unGolpe || pm.itb ? 100 : dano * f;   // (LA ITB, 13/12: el Exocet de tierra lo destroza entero)
  // LA BOMBA RASANTE PAGA MAS (16/12, RAS_LIBRE.BUQUE.BONO — game.js le pone `rasK` al soltarla con la corrida puesta)
  const rk = pm.rasK || 1;
  if (rk > 1) { const s = proj(pm.x, pm.y, blanco.z); popup(Math.max(40, Math.min(W - 40, s.x)), s.y - 26, T('ras_bono', { k: String(rk).replace('.', ',') }), '#7fe07a'); }
  if (blanco.dano >= 100) {
    blanco.hundido = true; blanco.sinkT = 0;
    sumar(Math.round(BL.PTS_HUNDIDO * rk));
    veredicto('hundido', pm.x, pm.y, blanco.z, P.accent);
    explotaBomba(); run.shake = Math.min(8, run.shake + 3);
  } else {
    sumar(Math.round(BL.PTS_AVERIA * rk));
    veredicto('averiado', pm.x, pm.y, blanco.z, P.accent);
  }
  return true;
}

/** QUE HACE LA ESPOLETA de una bomba que pego armada tras caer `t` segundos: 'explota', 'tarde' o
 *  'falla'. La sonda `?espoleta=explota|tarde|falla` lo fija (para probar cada caso sin sortear).
 *
 *  UN DADO DE VERDAD (30/9, el autor: "la idea es transmitir la frustracion — aunque hagas todo
 *  bien, la bomba no detonaba"): la chance sale de lo que cayo (`chanceDetona`) y las rachas malas
 *  son parte del diseño. El unico tope es `racha` (data/bombas.js): tantas armadas seguidas sin
 *  detonar, y la siguiente detona. Un segundo dado dice cual de las que detonan lo hace TARDE. */
function sorteo(t) {
  let q = null; try { q = new URLSearchParams(location.search).get('espoleta'); } catch (e) { }
  if (q === 'explota' || q === 'tarde' || q === 'falla') return q;
  const bi = bombaInfo(blanco.bomba);
  const topo = bi.racha > 0 && fallidas >= bi.racha;
  if (!topo && rnd() >= Math.min(1, chanceDetona(blanco.bomba, t) + 0.2 * espoletas)) { fallidas++; return 'falla'; }
  fallidas = 0;
  return rnd() < bi.tarde ? 'tarde' : 'explota';
}
let fallidas = 0;   // armadas seguidas que no detonaron (ver `racha` en data/bombas.js)
let espoletas = 0;  // el nivel de ESPOLETAS de la corrida (ver preparar)

/** LA BOMBA QUE REVIENTA EN EL CASCO. `grande` es la de la BRP (pedido del autor 29/9: "EXPLOSION
 *  VISIBLE en el barco, con sonido explosivo y todo"): la bola, la onda y una cadena de secundarias
 *  que viajan con el buque — las mismas del derribo (core/fx.js), que ya saben ir con el mundo. */
function estalla(x, y, grande) {
  // (la columna es de AGUA contra un buque y de TIERRA contra una estructura: el ultimo parametro)
  const B = blanco.base, agua = blanco.tipo !== 'estructura';
  explodeAt(x, y, blanco.z, true); columnaBomba(x, B, blanco.z, agua);
  // LA ZONA Y EL BOQUETE (pedido del autor 30/9): lo que revento se puede atravesar — pero no recien
  // reventado (la zona, ESTALLIDO en data/tuning.js) — y esa franja del casco deja de ser palos
  const bi = bombaInfo(blanco.bomba);
  estallido(x, Math.max(B + 1, y), blanco.z, bi.onda);
  blanco.boquetes.push({ x, r: bi.boquete });
  bombaSistemas(x, bi.boquete, true);
  // CONCENTRADO DONDE PEGO, Y MAS GRANDE (23/12, el autor: "concentrar la parte de fuego impacto y destruccion donde pega la bomba o el
  // exocet (mas grande el impacto)"): con UPGRADE las secundarias revientan encima del impacto y no a lo largo de la eslora
  const junto = agua && upgrade('explosiones');
  if (!grande) { if (junto) obstacles.push({ type: 'airboom', x, y: Math.max(B + 3, y + 3), z: blanco.z, boomT: 0, scale: 1.9, done: true }); return; }
  onda(x, Math.max(B + 1, y), blanco.z);
  // LA BOLA GRANDE, bien por encima de la de siempre: a 130 de distancia la comun es un punto
  obstacles.push({ type: 'airboom', x, y: Math.max(B + 3, y + 4), z: blanco.z, boomT: 0, scale: junto ? 3.3 : 2.4, done: true });
  // …y las secundarias corriendo por la eslora, cada vez mas lejos del impacto
  // (24/12: de cerca, pocas y enseguida: despues hay que ver si quedo paso)
  const pronto = junto && blanco.z < 200;
  for (let i = 0; i < (pronto ? 4 : 7); i++) obstacles.push({
    type: 'sec', done: true,
    x: x + (i % 2 ? 1 : -1) * (junto ? 1 + i * 1.1 + rnd() * 2 : 4 + i * 4 + rnd() * 4), y: B + 2 + rnd() * 10, z: blanco.z,
    t: pronto ? 0.03 + i * 0.05 : 0.1 + i * 0.13 + rnd() * 0.08, grande: i < 4,
  });
  obstacles.push({ type: 'humo', done: true, x, y: B - AGUA, z: blanco.z, humoT: 0, humoMax: 40 });   // (25/12, el autor: "el humo se hizo grande y en unos segundos desaparecio")
  explotaBomba(); run.shake = Math.min(9, run.shake + 5);
}

/** EL EXOCET QUE PEGA (5/12, el autor: "la explosion debe ser grande SOBRE EL BARCO y luego mi avion pasa por encima pero
 *  la explosion y el hongo es grande"): encima de la explosion grande de la bomba, una bola de fuego mas grande y EL HONGO
 *  (render/boom.js) a EXO_HONGO veces su alto, plantado en el casco — sin daño (`done`): el avion lo cruza por encima. */
const EXO_HONGO = 2.6, EXO_BOLA = 4;
function exocetGrande(x, y) {
  const B = blanco.base;
  obstacles.push({ type: 'boom', x, y: B, z: blanco.z, boomT: 0, escala: EXO_HONGO, done: true });
  obstacles.push({ type: 'airboom', x, y: Math.max(B + 6, y + 8), z: blanco.z, boomT: 0, scale: EXO_BOLA, done: true });
  run.shake = Math.min(10, run.shake + 3);
}

/** EL AVION QUE SE ESTRELLA CONTRA EL BUQUE (23/12, el autor: "si el avion choca con el barco, tambien daño"): el boquete y el combustible
 *  ardiendo donde pego, para el que viene atras. SOLO SE VE: la vida del buque la decide la bomba. */
export function chocaAvion(x, y) {
  if (!blanco.on || blanco.tipo === 'estructura') return;
  const h = altoEn(x); if (h < 0) return;
  const yy = Math.max(blanco.base + 1, Math.min(blanco.base + h, y));
  blanco.marcas.push({ x, y: yy, t: run.t, avion: true }); if (conPiezas()) golpeaCasco(x, yy, 'avion', run.t); else anotaHueco(x, yy, 2, run.t, 0.85); rompeCosas(x, yy, 'avion');
}

/** LA MK-17 QUE DETONA DESPUES: corre su reloj y, al cumplirse, revienta donde pego y lo hunde —
 *  este o no el buque todavia a la vista. */
function tarde(dt) {
  if (blanco.tardeT < 0) return;
  blanco.tardeT -= dt;
  if (blanco.tardeT > 0) return;
  blanco.tardeT = -1;
  if (blanco.hundido) return;
  if (blanco.z > PZ) { estalla(blanco.tardeX, blanco.tardeY, false); blanco.marcas.push({ x: blanco.tardeX, y: blanco.tardeY, t: run.t }); if (conPiezas()) golpeaCasco(blanco.tardeX, blanco.tardeY, 'bomba', run.t, bombaInfo(blanco.bomba).vano); else if (blanco.tipo !== 'estructura') anotaHueco(blanco.tardeX, blanco.tardeY, 2, run.t); rompeCosas(blanco.tardeX, blanco.tardeY, 'bomba'); }
  blanco.dano = Math.max(blanco.dano, 100);
  blanco.hundido = true; blanco.sinkT = 0;
  sumar(BL.PTS_HUNDIDO - (blanco.cobroBomba || BL.PTS_AVERIA));   // lo de la falla ya lo habia cobrado al pegar
  // a la vista, el cartelito sobre el buque; ya cruzado, solo lo canta Puma
  if (blanco.z > PZ) { veredicto('tarde', blanco.tardeX, blanco.tardeY, blanco.z, P.accent, true); resultado('estallaTarde', null); }
  else { blanco.res = 'tarde'; blanco.resT = run.t; seña('tarde'); }
  explotaBomba(); run.shake = Math.min(8, run.shake + 3);
}

/** ¿Se pasa por ahi? (24/12) Contra un buque, solo por un agujero grande que lo ATRAVESO, y por adentro del agujero (core/blanco.js `pasoEn`). Una
 *  estructura, o el buque sin el dibujo nuevo —donde no se ve el agujero—, como antes: la franja que volo la explosion (ver `estalla`). */
const enBoquete = (x, y) => conPiezas() ? pasoEn(x, y) : blanco.boquetes.some(b => Math.abs(x - b.x) <= b.r);

/** La bomba `pm` toco el agua. Si fue ANTES del buque, se lo dice: "corta" es la mitad de la
 *  lectura — sin esto errar por corto y errar por largo se ven igual. */
export function corta(pm, tierra) {
  if (pm.larga || pm.costado) { if (blanco.on && !pm.tanque) resultado('cayo', pm, tierra); return; }   // la que paso: donde termino
  if (!blanco.on || blanco.escapando || pm.z >= blanco.z) return;
  if (Math.abs(pm.x - BL.X) > BL.LEN / 2 + 12) return;
  // EL CARTEL DEL CENTRO solo si era para el buque: con el a tiro (un tanque, que se suelta por peso, recien de cerca). De mas lejos
  // —una bomba del ala para algo del camino— queda el CORTA chico de siempre
  const alCentro = !blanco.cumplido && (pm.tanque ? aTiro() && blanco.z - PZ < 900 : aTiro());
  veredicto('corta', pm.x, blanco.base, pm.z, P.dim, alCentro);
  if (alCentro) { resultado('corta', pm); if (!pm.tanque) resultado('cayo', pm, tierra); }
  cuentaCiclo.cercaZ = Math.round(blanco.z - pm.z);
  if (blanco.z - pm.z <= BL.CERCA_Z) cerca(pm.x, blanco.base, pm.z);
}

/** EL QUE LA SOLTO YA MURIO (25/12): el buque sigue su suerte mientras la bomba cae —se hunde, revienta la que tarda—, sin cruce ni camara lenta. */
export function sinPiloto(dt) {
  blanco.zPrev = blanco.z;
  if (blanco.hundido) blanco.sinkT += dt;
  tarde(dt); blanco.lento = blanco.lentoPend = false;
  return blanco.tardeT >= 0;
}
/** LA CAMARA QUE SIGUE A LA BOMBA (25/12, game.js pasoCamBomba): el buque corrido lo que la camara se adelanto; y al volver al avion, si le pegaste, la
 *  camara lenta del cruce espera a que el buque este cerca (`LENTO_EXO`), en vez de correr todo el camino. */
export function correr(dz) { blanco.z -= dz; blanco.zPrev -= dz; }
export function trasCamara() { if (blanco.cumplido && blanco.z >= PZ) blanco.lentoPend = true; }
/** …y con el ULTIMO avion no queda quien cruce a cobrar: lo que hizo esa bomba se paga al resolverse. */
export function cobrarPostuma() { if (blanco.ciclo && !cobrado && enJuego > 0) { const k = run.puntosK; run.puntosK = 1; run.score += enJuego; run.puntosK = k; cuentaCiclo.cobrado += enJuego; enJuego = 0; } }

/** Un cuadro. Devuelve 'hundido' (el ataque termino y lo hundiste), 'reencare' (termino sin
 *  hundirlo y arranca otra pasada) o { fallo } (se acabaron las pasadas). Las tres llegan DESPUES
 *  del negro sostenido: el cruce no resuelve nada en el acto, primero se deja leer a Puma. */
export function step(dt) {
  if (!blanco.on) return null;
  // DONDE DEBERIA ESTAR segun el odometro. El buque se mueve como el mundo (a `run.spd`), pero si
  // el odometro SALTA —una sonda, un relevo— se resincroniza: sin esto, un salto al final de la
  // mision dejaba el buque a veintinueve kilometros.
  const segunOdo = PZ + objetivo - run.dist;
  if ((blanco.z === 0 && blanco.zPrev === 0) || Math.abs(blanco.z - segunOdo) > 60) {
    // …SIN SALTEARSE EL CRUCE (8/10, el autor: "no le di, pase por arriba, justo hubo relevo, segui y
    // termino la mision"): si el salto deja al buque detras del avion —el cruce cayo durante el relevo,
    // cuando esto no corre— el cruce se juzga igual, ahora: el buque se pone en el avion y el paso de
    // abajo lo hace cruzar. Sin esto no habia veredicto y la mision seguia como si nada.
    const cruzo = blanco.z >= PZ && segunOdo < PZ && !blanco.escapando && blanco.negroT < 0 && blanco.preNegroT < 0;
    blanco.z = blanco.zPrev = cruzo ? PZ : segunOdo;
  }
  blanco.zPrev = blanco.z;
  blanco.z -= run.spd * dt;
  marineros(dt);
  // (CICLO: los aviones que habia cuando asomo — la PASADA LIMPIA es pasarlo sin perder ninguno)
  if (blanco.ciclo && blanco.vidasAsoma === -1 && blanco.z - PZ < BL.VISIBLE_Z) blanco.vidasAsoma = run.lives;
  // RED DE SEGURIDAD de la camara lenta obligada: con el buque ya detras del avion no hay cruce que la
  // apague (un relevo o un salto de odometro pueden pasarlo por encima del cuadro del cruce).
  if (blanco.lento && blanco.zPrev < PZ) blanco.lento = false;
  if (blanco.lentoPend && blanco.z - PZ <= LENTO_EXO) { blanco.lentoPend = false; if (blanco.z >= PZ) blanco.lento = true; }
  if (blanco.hundido) blanco.sinkT += dt;
  tarde(dt);
  // EL NEGRO ES TREGUA: lo que no se ve no puede matarte. Saltar el buque puede dejarte arriba del
  // techo del radar, y un misil lanzado ahi pegaba en pleno negro (medido: derribo sin ver nada).
  // Mientras dura el negro —y su apertura— no hay misiles en vuelo y el radar no carga.
  // (…y el ¡LE ERRASTE! antes del negro tambien es tregua — 8/10, el autor: "si le erre no debe
  // aparecer mi relevo ni detenerse la camara: velo negro y la camara va hacia atras al siguiente")
  if (blanco.negroT >= 0 || blanco.salidaT >= 0 || blanco.perdidaT >= 0 || blanco.preNegroT >= 0) { missiles.length = 0; run.detection = 0; }
  // EN EL NEGRO, UN PISO: sin ver nada nadie maneja, y sin piso el avion se iba solo al agua en pleno
  // negro (medido). Va ANTES del negro sostenido, que sale temprano. Fuera del negro no hay piso: el
  // salto es del jugador.
  // EL MOMENTO PERDIDO: fundido a negro con el avion en piloto automatico, subiendo solo. El
  // piloto automatico ES el piso de siempre, que en vez de quedarse quieto sube: el avion no puede
  // estar por debajo, asi que se lo lleva para arriba sin tocar flight.js. Y no se evalua nada mas
  // —ni cruce, ni prediccion, ni señas—: la pasada ya se decidio, esto es solo su salida.
  if (blanco.perdidaT >= 0) {
    blanco.perdidaT += dt;
    blanco.altPiso = Math.max(blanco.altPiso, plane.y) + BL.PERDIDA_SUBE * dt;
    plane.y = Math.max(plane.y, blanco.altPiso);
    plane.vy = Math.max(plane.vy, BL.PERDIDA_SUBE);   // que el sprite cabecee para arriba, no solo que suba
    // …y cuando el fundido llega a negro, sigue el negro sostenido de siempre, con su `pendiente`
    // ya armado: game.js decide el relevo o la derrota como con cualquier pasada errada.
    if (blanco.perdidaT >= BL.PERDIDA_T) { blanco.perdidaT = -1; blanco.negroT = 0; }
    return null;
  }
  if (blanco.altPiso >= 0) plane.y = Math.max(plane.y, blanco.altPiso);
  // EL FUNDIDO DE SALIDA de una pasada nueva: corre solo, el juego ya sigue.
  if (blanco.salidaT >= 0) { blanco.salidaT += dt; if (blanco.salidaT >= BL.SALIDA_T) blanco.salidaT = -1; }
  // ¡LE ERRASTE!: el avion sigue volando ERRADO_T segundos despues del cruce y recien ahi el fundido
  if (blanco.preNegroT >= 0) {
    blanco.preNegroT -= dt;
    if (blanco.preNegroT < 0) { blanco.preNegroT = -1; blanco.negroT = 0; }
    return null;
  }
  // EL NEGRO SOSTENIDO: el cruce ya paso; se espera NEGRO_T con Puma encima y recien ahi se resuelve.
  if (blanco.negroT >= 0) {
    blanco.negroT += dt;
    if (blanco.negroT < BL.NEGRO_T) return null;
    blanco.negroT = -1;
    const r = blanco.pendiente; blanco.pendiente = null;
    blanco.altPiso = -1;   // vuelve el control: la pasada nueva arranca con el negro abriendose
    if (r === 'reencare') otraPasada();
    return r;
  }
  // EL CRUCE: el buque llega a tu profundidad y el ataque TERMINA. Se pasa A TRAVES del casco —no
  // hay choque— porque en Malvinas se le pasaba por encima, rozando los palos (ver "¿SE LE PASABA
  // POR ENCIMA AL BUQUE?" en docs/historia/PREGUNTAS_HISTORICAS.md). El negro tapa el cruce.
  if (blanco.zPrev >= PZ && blanco.z < PZ) {
    blanco.lento = false;
    // …SALVO QUE LO HAYAS HUNDIDO EN UNA MISION CON VUELTA (PLAN_VUELTA_REAL V0): ahi no hay negro.
    // Pasaste a traves y el pasillo sigue: arranca EL ESCAPE. game.js te pone en todas las
    // estrellas y el viraje llega cuando las pierdas. El salto se sigue cobrando igual (abajo).
    // (CUMPLIDO y no HUNDIDO: una MK-17 que pego y no detono tambien cuenta — el ataque se hizo)
    // (CICLO, 9/12, el autor: "la pantalla negra luego de disparar en ciclo de muerte no va, es directamente escapa y sigue;
    // solo se pone transicion negra cuando termina partida"): en el CICLO errar tambien abre el escape — sin negro
    const escape = (blanco.cumplido || blanco.trasExocet || blanco.ciclo) && blanco.conVuelta;   // (trasExocet: la escolta del A-4C, 6/12)
    // HUNDIDO = SIN NEGRO (pedido del autor, 4/10: "si le erre hace fade out, pero si no le erre que
    // no pase nada y me deje seguir"). El negro es para cuando la pasada se perdio; si le pegaste, se
    // resuelve en el acto y la vuelta arranca de corrido. Va despues del salto (abajo): `acierto`.
    let acierto = false;
    if (escape) blanco.escapando = true;
    else if (blanco.cumplido) acierto = true;
    else {
      // (el negro no arranca en el acto: primero ¡LE ERRASTE! — ver `preNegroT`)
      blanco.preNegroT = BL.ERRADO_T; seña('errado');
      {
        blanco.pasada++;
        // EN UNA MISION (una pasada por avion): errar no decide aca —decide game.js si queda un
        // avion en la fila (`enFila`) o si es la derrota. Con varias pasadas (la prueba t16), la de
        // siempre: el re-encare, hasta que se acaben.
        blanco.pendiente = blanco.pasadas === 1 ? 'errado'
          : blanco.pasada >= blanco.pasadas ? { fallo: 'death_suelta' } : 'reencare';
      }
    }
    // EL SALTO (lo hace el jugador, 23/9): por debajo de la silueta del buque chocas con el buque.
    // DESDE EL 29/9 MATA (el autor: "si me choco, que explote el avion"): se pasa A TRAVES del humo y
    // del fuego, pero no de las COSAS FISICAS — la silueta medida de la hoja (`altoEn`), de proa a
    // popa: por encima de lo que hay en esa franja, o por la proa o la popa, limpio. game.js lo
    // resuelve (explota; el siguiente de la fila vuelve a encarar, o se pierde).
    // (…salvo por un BOQUETE: donde revento una bomba se pasa entre el humo y el fuego)
    const yCruce = plane.y;   // (24/12: donde pego de verdad — mas abajo el choque lo levanta hasta el borde)
    const h = altoEn(plane.x), roce = h >= 0 && plane.y < blanco.base + h && !enBoquete(plane.x, plane.y)
    // …y el piso del negro: donde quedaste, y si rozaste, del otro lado de los palos (en el escape
    // no hay negro ni piso: el avion es tuyo desde el primer cuadro)
    // (…y si le pegaste pero te comiste los palos, vuelve el camino de siempre: negro y 'hundido'
    // pendiente, que es lo que el relevo de game.js espera para cerrar del otro lado)
    if (acierto && roce) { blanco.negroT = 0; blanco.pendiente = 'hundido'; }
    const conNegro = !escape && (!acierto || roce);
    if (conNegro) blanco.altPiso = Math.max(plane.y, 6 + blanco.base - AGUA, roce ? blanco.base + h + 1 : 0);
    else if (roce) plane.y = Math.max(plane.y, blanco.base + h + 1);
    // (21/11, el autor: "me tengo que poder estrellar contra el buque"): antes, si ERRABAS, el piso del negro te pasaba
    // por encima de los palos y no habia choque. Ahora por debajo de la silueta SIEMPRE es choque, le hayas pegado o no
    if (roce) { seña('roce'); return { roce: 'death_palos', escape, y: yCruce }; }
    // CICLO: LO PASASTE LIMPIO (3/12, el autor: "si esquivamos va bien") — por encima de los palos y sin bajas desde que asomo
    pasadaLimpia();
    return escape ? 'escape' : acierto ? 'hundido' : null;
  }
  // LA PREDICCION, una vez por cuadro: la leen las señas de Puma y el HUD (lo que titila en verde).
  // el ritmo del acelerador, antes de cualquier prediccion de este cuadro
  if (spdPrev < 0 || dt <= 0) { spdPrev = run.spd; spdRate = 0; }
  else {
    const k = Math.min(1, dt / SPD_SUAVE);
    spdRate += ((run.spd - spdPrev) / dt - spdRate) * k;
    spdPrev = run.spd;
  }
  // (con la del buque TRABADA y sin bombas de ala no hay nada que soltar: ni luz verde ni cuenta)
  const puede = aTiro() && !blanco.lento && run.msl > 0 && !(blanco.trabada && blanco.alaN === 0);
  const hit = r => r === 'centro' || r === 'extremo';
  const vxB = plane.vx * BOMBA_DERIVA;
  // LA VENTANA ES DE DISTANCIA, NO DE TU ALTURA (26/9/2026). La primera version la definia con la
  // prediccion REAL —tu altura y tu trepada de este cuadro—, y el autor la jugo asi: "volando sin
  // turbo aparecio UN SEGUNDO la mira y al toque me tiro pantallazo negro". Entraste medio fuera
  // de altura, la ventana abrio un instante, cerro, y eso ya contaba como "se te paso".
  //
  // Ahora se pregunta con una REFERENCIA ESTABLE: tu altura llevada a la banda ideal, y sin
  // trepada. Asi la ventana depende de DONDE ESTA EL BUQUE y de tu velocidad — lo que el autor
  // llama "la ventana de distancia ideal"— y no parpadea por un tiron del morro. Tu altura queda
  // para lo suyo: decidir si esa ventana esta VERDE o sigue ROJA con la flecha.
  const [a0, a1] = altIdeal();
  const yRef = alRas() ? yIdeal() : Math.max(a0, Math.min(a1, plane.y)) - BOMBA_PANZA;
  const pRef = puede ? predecir(plane.x, yRef, 0, vxB, run.spd, blanco.z, spdRate) : null;
  blanco.enDist = puede && (hit(pRef) || holgura(plane.x, yRef, 0, vxB, run.spd, blanco.z, holguraMax, spdRate) !== null);
  // LA PREVIA (8/10, el autor: "cuando empiezo a estar cerca de la zona de tirar, el corchete en verde, para
  // corregir antes de lanzar"): la ventana de distancia se abre dentro de BL.PREVIA_S segundos. Se pregunta
  // lo mismo que `enDist` pero con el buque donde va a estar entonces.
  const zF = blanco.z - run.spd * BL.PREVIA_S;
  blanco.previa = puede && !blanco.enDist && zF > PZ
    && (hit(predecir(plane.x, yRef, 0, vxB, run.spd, zF, spdRate)) || holgura(plane.x, yRef, 0, vxB, run.spd, zF, holguraMax, spdRate) !== null);
  blanco.buenaAlt = (plane.y >= a0 && plane.y <= a1) || alRas();
  // LO REAL, con tu altura y tu trepada: es lo que decide el envion que se le cuelga a la bomba, y
  // lo que leen las señas de Puma. Verde exige que TAMBIEN esto pegue — si no, la mira prometeria
  // una bomba que despues se queda corta.
  const vyS = vySuelta();
  blanco.pred = puede
    ? predecir(plane.x, plane.y - BOMBA_PANZA, vyS, vxB, run.spd, blanco.z, spdRate) : null;
  blanco.extra = puede && !hit(blanco.pred)
    ? holgura(plane.x, plane.y - BOMBA_PANZA, vyS, vxB, run.spd, blanco.z, holguraMax, spdRate)
    : 0;
  // VERDE = en la ventana de distancia, a buena altura, y una suelta ahora pega de verdad
  blanco.listo = blanco.enDist && blanco.buenaAlt && blanco.extra !== null;
  ejes(puede, hit, vyS, vxB, a0, a1, yRef);
  // EL EXOCET (14/10) no cae: prende el motor y va rozando el agua DERECHO al buque, asi que la altura no
  // cuenta y la ventana es de LINEA, no de distancia: verde si el misil, con la deriva que hereda,
  // cruza el casco dentro de su eslora; la previa, desde que el buque esta a la vista y el avion no.
  if (cargaDe(cfg.carga).exocet && blanco.centroN > 0) {
    const llega = (blanco.z - PZ) / EXOCET_REL;
    const enLinea = puede && altoEn(plane.x + vxB * llega) >= 0;
    blanco.enDist = enLinea; blanco.buenaAlt = true; blanco.extra = 0;
    blanco.previa = puede && !enLinea;
    blanco.listo = enLinea;
  }
  if (blanco.enDist) blanco.tuvoVentana = true;
  // TE ACERCASTE DEMASIADO (pedido del autor, 26/9): "si la ventana verde se pierde porque me
  // acerque demasiado, se mete FADE, se quita la UI y queda solo el avion volando". Es la unica
  // forma de perder la pasada sin soltar, y se mide con la MISMA referencia estable: la ventana de
  // distancia se cerro, y del lado CERCANO — soltar ahi a la altura ideal ya pasaria por arriba del
  // casco ('larga') o llegaria sin armar ('dormida'). Del lado lejano (todavia 'corta') no pasa nada:
  // eso es que la ventana no llego, no que se fue.
  //
  // Y la bomba del centro SIGUE COLGADA: si la soltaste, el desenlace lo decide ella, aunque
  // termine en el agua.
  const cerca = puede && !blanco.enDist && (pRef === 'larga' || pRef === 'dormida');
  // (con el buque ya hundido no hay pasada que perder: la mision ya esta cumplida, y este avion solo
  // suma si le pega)
  // (…salvo en la pasada tras el Exocet: la mision ya la gano el misil, y no soltar no es errar — 6/12, el autor: "si pega la
  // bomba o no, no pasa nada"; el 'errado' traia al de atras a encarar de nuevo, rebobinando hasta el buque en llamas)
  // (CICLO, 9/12: sin el fundido — el cruce abre el escape y se sigue)
  if (blanco.tuvoVentana && cerca && blanco.centroN > 0 && !blanco.cumplido && !blanco.trasExocet && !blanco.ciclo) {
    blanco.perdidaT = 0;
    seña('errado');   // el momento perdido tambien es un ¡LE ERRASTE!
    pasadaLimpia();   // (CICLO: no soltar y pasar tambien es esquivarlo)
    blanco.altPiso = plane.y;
    blanco.pasada++;
    // EL MISMO `pendiente` que el cruce: game.js no se entera de que el desenlace llego antes
    blanco.pendiente = blanco.pasadas === 1 ? 'errado'
      : blanco.pasada >= blanco.pasadas ? { fallo: 'death_suelta' } : 'reencare';
    return null;
  }
  if (!blanco.lento) señas();
  return null;
}

/** LOS EJES DE LA SUELTA (9/12, el autor: "una linea leve horizontal gris y otra vertical, en el medio del barco un
 *  cuadrado leve; sobre los ejes 2 barritas en cada eje que se van acercando… el objetivo es que las barritas, tanto
 *  horizontal (distancia exacta) como vertical (altura exacta), esten justo en la zona del cuadrado"; "hay un MARGEN DE
 *  COMBINACION DISTANCIA ALTURA donde la bomba DEBE ENTRAR y los indicadores deben justamente mostrarlo").
 *
 *  Cuanto le falta a cada eje, con la MISMA prediccion que decide `listo` (predecir + holgura), asi la combinacion sale
 *  de la fisica y no de una tabla:
 *    ejeD  distancia (unidades de mundo): + estas LEJOS, - estas CERCA, 0 a esta distancia una suelta ahora pega.
 *          Se mide a TU altura y con tu trepada: mas alto (o trepando) la bomba vuela mas, y la ventana se abre antes.
 *    ejeY  altura (m): + estas ALTO, - estas BAJO, 0 adentro. El techo es la banda (ALT_IDEAL: arriba el radar te ve);
 *          el piso es lo mas bajo que a ESTA distancia todavia pega — acercandote baja, porque la bomba necesita menos.
 *  Medido (normal, spd 90): la ventana arranca a ~164 (la espoleta: mas cerca pega dormida) a cualquier altura, y llega
 *  hasta ~336 a 8 m y ~444 a 18 m. */
function ejes(puede, hit, vyS, vxB, a0, a1, yRef) {
  if (!puede || cargaDe(cargaId).exocet) { blanco.ejeD = null; blanco.ejeY = null; return; }
  const zB = blanco.z;
  const pega = (y, vy, z) => hit(predecir(plane.x, y, vy, vxB, run.spd, z, spdRate))
    || holgura(plane.x, y, vy, vxB, run.spd, z, holguraMax, spdRate) !== null;
  // LA DISTANCIA, a tu altura real; si a tu altura no pega a ninguna distancia (muy bajo), a la altura de referencia
  const ventana = (y, vy) => {
    if (pega(y, vy, zB)) return 0;
    const r = predecir(plane.x, y, vy, vxB, run.spd, zB, spdRate);
    const lejos = r === 'corta';
    const PASO = 16, dir = lejos ? -1 : 1;
    let bien = null, mal = zB;
    for (let i = 1; i <= 40; i++) {
      const z = zB + dir * PASO * i;
      if (z <= PZ + 4) break;
      if (pega(y, vy, z)) { bien = z; break; }
      mal = z;
    }
    if (bien === null) return null;
    for (let i = 0; i < 5; i++) { const m = (bien + mal) / 2; if (pega(y, vy, m)) bien = m; else mal = m; }
    return zB - bien;
  };
  let d = ventana(plane.y - BOMBA_PANZA, vyS);
  if (d === null) d = ventana(yRef, 0);
  blanco.ejeD = d === null ? (blanco.pred === 'corta' ? 999 : -999) : d;
  // LA ALTURA: el techo es la banda; el piso, lo mas bajo de la banda que a esta distancia pega (con tu trepada)
  // (lejos para cualquier altura de la banda: el piso es el techo — subir es lo unico que acerca la suelta, y asi las
  // barritas de la altura se cierran parejo con las de la distancia en vez de saltar cuando la banda empieza a alcanzar)
  let piso = a0;
  if (!pega(a0 - BOMBA_PANZA, vyS, zB)) {
    if (pega(a1 - BOMBA_PANZA, vyS, zB)) {
      let lo = a0, hi = a1;
      for (let i = 0; i < 6; i++) { const m = (lo + hi) / 2; if (pega(m - BOMBA_PANZA, vyS, zB)) hi = m; else lo = m; }
      piso = hi;
    } else if (blanco.ejeD > 0) piso = a1;
  }
  blanco.ejeY = alRas() ? 0 : plane.y > a1 ? plane.y - a1 : plane.y < piso ? plane.y - piso : 0;
}

/** EL ENVION que le corresponde a una bomba soltada en ESTE cuadro (ver `holgura`). game.js se lo
 *  suma al `vz` de la bomba al descolgarla, y de ahi en mas no la toca nadie: es una correccion en
 *  el gancho, no un guiado en el aire. 0 cuando la balistica pura ya pegaba o cuando no hay suelta. */
// SOLO CON VERDE: en rojo la bomba sale como siempre, balistica pura. Si no, una suelta en rojo
// podia pegar gracias a la holgura, y el color del corchete dejaria de significar algo.
export const envion = () => (blanco.on && blanco.listo && blanco.extra > 0 ? blanco.extra : 0);

/** El MOMENTO PERDIDO esta corriendo: fundido y piloto automatico (game.js apaga el HUD entero). */
export const perdida = () => blanco.on && blanco.perdidaT >= 0;

/** EL SIGUIENTE EN LA FILA toma la pasada: el buque queda a `BL.FILA_M` —el de atras venia a
 *  segundos— y el avion trae su carga entera. El relevo (game.js) cuenta el cambio de mando. */
export function enFila(dM = BL.FILA_M) {
  // (tambien despues de un choque en el cruce: el escape y el negro que ese cruce habia armado se
  // desarman — el que viene encara de nuevo)
  blanco.escapando = false; blanco.lento = false; blanco.negroT = -1; blanco.salidaT = -1; blanco.preNegroT = -1;
  blanco.pendiente = null; blanco.altPiso = -1;
  run.dist = objetivo - dM;   // (`dM`, 17/12: los modos sueltos lo ponen mas cerca — game.js RELEVO_ATRAS)
  blanco.z = blanco.zPrev = PZ + dM;
  armar();
  pmissiles.length = 0;
  for (const k in blanco.dicho) delete blanco.dicho[k];
  blanco.dicho.asoma = 1;   // el buque ya esta encima: no hay "ahi esta"
  blanco.res = '';
}

/** CICLO: EL QUE ENTRA DESPUES DE UN CHOQUE ataca de nuevo el buque averiado —con su mira y su Exocet—, no solo lo cruza. El HUNDIDO no: queda
 *  ardiendo, hay que pasarlo y escapar. */
export function ataqueNuevo() { blanco.golpeK = null; blanco.lentoPend = false; if (!blanco.hundido) blanco.cumplido = false; }

/** El buque, donde el odometro dice (lo usa el REBOBINADO del relevo, que mueve `run.dist` a mano). */
export function alOdometro() { blanco.z = blanco.zPrev = PZ + objetivo - run.dist; }
/** LO ACERCA (la escolta del A-4C, game.js ESC_FIN): si el buque esta a mas de `falta` u del avion, lo trae a `falta`.
 *  Nunca lo aleja. El paso de step() lo sigue de corrido (sin salto: lo que se acerca por cuadro es poco). */
export function acercar(falta) { if (objetivo - run.dist > falta) objetivo = run.dist + falta; }
/** …y LO PONE a `falta` u del avion, cerca o lejos (la escolta, mientras el buque esta detras de la bruma: su reloj es el
 *  de la escolta y no el odometro). Se llama cada cuadro con una `falta` que cambia poco: step() no salta. */
export function ponerFalta(falta) { objetivo = run.dist + falta; }
/** LA PASADA DESPUES DEL EXOCET (la escolta del A-4C, 6/12 — game.js escPas): el negro de siempre y, del otro lado,
 *  OTRA PASADA (el buque como quedo, a REENCARE_M, con la carga entera). El cruce abre EL ESCAPE: el Exocet ya lo cumplio. */
export function pasadaTrasExocet() {
  // (la pasada es de VERDAD: la ventana, el verde y el LE DISTE como siempre — `cumplido` vuelve a cero; `trasExocet` dice
  // que el ataque ya se hizo, asi que errar no pide otra pasada: el cruce abre el escape igual)
  blanco.conVuelta = true; blanco.cumplido = false; blanco.trasExocet = true; blanco.lento = false; blanco.lentoPend = false;
  blanco.preNegroT = -1; blanco.negroT = 0; blanco.pendiente = 'reencare';
  blanco.altPiso = Math.max(plane.y, 6 + blanco.base - AGUA);
}

/** LA PASADA SEGUIDA (13/12, el autor: despues del Exocet "hay un fundido negro y el avion sigue volando como si se
 *  hubiera movido para atras, viendo el buque de lejos. No deberia ser asi"): lo mismo que pasadaTrasExocet pero SIN
 *  negro y SIN mover el buque — seguis volando desde donde estas hacia el portaaviones que el Exocet acaba de pegar, con
 *  la carga entera, y la pasada es de verdad (ventana, verde, LE DISTE). Al cruzarlo, el escape (`trasExocet`). */
export function pasadaSeguida() {
  blanco.conVuelta = true; blanco.cumplido = false; blanco.trasExocet = true; blanco.lento = false; blanco.lentoPend = false;
  blanco.preNegroT = -1; blanco.negroT = -1; blanco.pendiente = null; blanco.altPiso = -1; blanco.perdidaT = -1;
  armar();
  pmissiles.length = 0;
  for (const k in blanco.dicho) delete blanco.dicho[k];
  blanco.dicho.asoma = 1;   // (ya se lo esta viendo arder: sin el "ahi esta")
}

/** OTRA PASADA, armada detras del negro: el buque vuelve al horizonte con su daño encima. */
function otraPasada() {
  run.dist = objetivo - BL.REENCARE_M;
  blanco.z = blanco.zPrev = PZ + BL.REENCARE_M;
  armar();   // el avion siguiente del escuadron, con su carga entera
  pmissiles.length = 0;
  for (const k in blanco.dicho) delete blanco.dicho[k];
  blanco.dicho.asoma = 1;   // "sigue a flote, otra pasada" ya lo dice: no pisarla con "ahi esta"
  blanco.cues.push('reencare');
  blanco.salidaT = 0;
}

/** Estamos en EL ESCAPE (PLAN_VUELTA_REAL V0): el buque quedo atras hundido, y el pasillo sigue
 *  hasta que pierdas las estrellas. */
export const escapando = () => blanco.on && blanco.escapando;
/** Del golpe al fin del escape (en las que tienen escape): nada nuevo tapa el tablero — el aviso de estampita espera (game.js). */
export const enLaHuida = () => blanco.on && (blanco.escapando || (blanco.conVuelta && blanco.cumplido));

/** EL VIRAJE: se termino el escape. El buque sale de escena del todo —ni dibujo, ni alarma, ni
 *  HUD—: lo que sigue es la vuelta. */
export function terminarEscape() { blanco.escapando = false; blanco.on = false; }

/** El factor del reloj del mundo: BL.LENTO desde el impacto armado hasta el cruce, 1 si no. */
export const slow = () => blanco.on && blanco.lento ? BL.LENTO : 1;
/** YA LE PEGASTE con una armada (el tutorial lo mira para el paso siguiente). Hasta el 19/12 era tambien la alarma. */
export const alarma = () => blanco.on && blanco.dano > 0;
/** LA ALARMA DEL BUQUE, 0..1 por distancia (el loop `alarm` de data/sfx.js): BL.ALARMA_ANTES / ALARMA_DESPUES. */
export function alarmaVol() {
  if (!blanco.on || !(blanco.z || blanco.zPrev)) return 0;   // (0 y 0: recien armado, todavia sin lugar)
  const d = blanco.z - PZ;
  return Math.max(0, 1 - Math.abs(d) / (d >= 0 ? BL.ALARMA_ANTES : BL.ALARMA_DESPUES));
}

/** Hay camara lenta obligada ahora (para el marco del MOMENTUM, que se dibuja igual). */
export const lento = () => blanco.on && blanco.lento;

/** Cuanto negro va encima del mundo y del HUD (0..1), DEBAJO de la radio: se funde al acercarse
 *  el cruce, se sostiene despues, y se abre al volver a una pasada nueva. */
export function negro() {
  if (!blanco.on) return 0;
  // el momento perdido se FUNDE, no se corta: fue la queja ("pantallazo negro")
  if (blanco.perdidaT >= 0) return Math.min(1, blanco.perdidaT / BL.PERDIDA_T);
  // EL NEGRO DEL CRUCE ENTRA DESPUES DE PASAR (29/9, el autor: "la pantalla negra aparece mucho
  // antes de llegar al limite del barco; deberia dejarme pasar por encima y despues meter el negro").
  // Antes se fundia a negro ANTES del cruce —y con la camara lenta, bastante antes—, asi que el salto
  // sobre el buque se jugaba a ciegas. Ahora el cruce se ve entero y el fundido arranca del otro lado.
  if (blanco.negroT >= 0) return Math.min(1, blanco.negroT / BL.FUNDIDO_T);
  if (blanco.salidaT >= 0) return 1 - blanco.salidaT / BL.SALIDA_T;
  return 0;
}

/** LO QUE CANTA PUMA (pedido del autor, 23/9: "que lo cante Puma por radio"). Cada seña sale UNA
 *  vez por pasada y en el orden en que la aproximacion las pide: asoma el buque, alinearse, subir a
 *  la altura de soltar, esperar, ¡soltar!, y salir. Las lineas estan en data/story.js (AV_T16_*) y
 *  la mision las enchufa por `avisos` — sin ese campo, el sistema señala y nadie habla. */
function señas() {
  const d = blanco.z - PZ;
  const solto = run.msl < mslAntes;
  mslAntes = run.msl;
  // "¡por encima de los palos!" solo si la que salio fue CONTRA EL BUQUE: una de ala soltada a cuatro
  // kilometros no tiene palos que pasar (se vio: Puma lo gritaba al principio de la mision).
  if (solto && d < 900) seña('sali');
  if (blanco.dicho.sali) return;
  if (d < BL.VISIBLE_Z * 0.85) seña('asoma');
  if (d < 1500 && Math.abs(plane.x - BL.X) > BL.LEN * BL.CENTRO) seña('alinea');
  const [a0, a1] = altIdeal();
  if (d < 900) {
    if (plane.y < a0) seña('sube');
    else if (plane.y > a1) seña('baja');
  }
  if (d < 700) {
    if (blanco.listo) seña('solta');
    else if (blanco.pred === 'corta' && plane.y >= a0) seña('espera');
  }
}

/** El estado crudo, para la sonda `__suelta` (solo lectura). */
export const estado = () => blanco;

// SONDA `__bombas()`: las bombas en vuelo —donde estan respecto del blanco y del suelo—. Sin esto,
// "solte en verde y no paso nada" no se puede seguir: la bomba se va de cuadro y no deja rastro.
if (typeof window !== 'undefined') window.__bombas = () => JSON.stringify(pmissiles.map(p => ({
  x: +p.x.toFixed(1), y: +p.y.toFixed(1), z: Math.round(p.z), t: +(p.t || 0).toFixed(2),
  alBlanco: Math.round(blanco.z - p.z), larga: !!p.larga,
})));

/** Lo que el HUD necesita, ya calculado (el render no puede llamar a este modulo): si es el momento
 *  de soltar (todo lo que titila en verde) y el ESTANTE — que hay en cada pilon. */
export function hud() {
  if (!blanco.on) return null;
  const vivo = !blanco.cumplido && !blanco.lento && blanco.negroT < 0 && blanco.perdidaT < 0;
  return {
    listo: vivo && blanco.listo,
    // en verde ANTES de la ventana (PREVIA_S) o ya en ella aunque la altura no de: hay que corregir
    previa: vivo && !blanco.listo && (blanco.previa || blanco.enDist),
    // QUE CORREGIR DE LA ALTURA: -1 hay que BAJAR, 1 hay que SUBIR, 0 estas en la banda.
    // La flecha del buque cambio de oficio (pedido del autor, 26/9): era un "ahi esta" que no
    // decia nada que el buque no dijera solo, y ahora es la unica pista de COMO llegar a poder
    // soltar. Sale de BL.ALT_IDEAL, que es la banda que el altimetro ya pinta de verde: por
    // debajo la bomba no alcanza a armarse (la espoleta), por encima el radar te ve.
    alt: vivo && aTiro()
      ? (plane.y > altIdeal()[1] ? -1 : plane.y < altIdeal()[0] ? 1 : 0) : 0,
    // EL COSTADO, SOLO EN TIERRA (27/11, el autor: "en la isla deberia funcionar similar pero teniendo en cuenta los
    // laterales tambien"): -1 hay que ir a la IZQUIERDA, 1 a la DERECHA, 0 estas sobre la zona marcada (BL.CENTRO). En
    // el buque no se pide: el casco cruza el pasillo entero y desde cualquier lado le pegas
    lado: vivo && aTiro() && blanco.tipo === 'estructura'
      ? (plane.x < BL.X - BL.LEN * BL.CENTRO ? 1 : plane.x > BL.X + BL.LEN * BL.CENTRO ? -1 : 0) : 0,
    enAtaque: vivo && aTiro(),
    // LOS EJES DE LA SUELTA (9/12, ver `ejes`): cuanto le falta a la distancia y a la altura; null sin bomba que soltar
    ejeD: vivo && aTiro() ? (blanco.ejeD ?? null) : null,
    ejeY: vivo && aTiro() ? (blanco.ejeY ?? null) : null,
    // SE PASO LA VENTANA: la tuvo y ya no (el semaforo dice TARDE — render/blanco.js `semaforo`, 21/11)
    tarde: vivo && aTiro() && !!blanco.tuvoVentana && !blanco.enDist && !blanco.listo,
    // (el que no lleva armas no tiene estante: sin rack, el tablero no dibuja la caja de la bomba vacia)
    rack: sinArmas ? null : { ala: blanco.ala, alaN: blanco.alaN, centroN: blanco.centroN, bloqueada: !aTiro(), bomba: cargaDe(cargaId).exocet ? 'exocet' : blanco.bomba, trabada: blanco.trabada },
    // LA ALTURA DEL SALTO: desde que soltaste hasta el cruce, cuanto mide el buque justo debajo de
    // tu linea — por encima de eso pasas limpio. La marca amarilla del altimetro.
    salto: blanco.negroT < 0 && blanco.z > PZ && (blanco.dicho.sali || blanco.lento)
      ? blanco.base + Math.max(0, altoEn(plane.x)) : null,
    // la banda de soltar, en ALTURA DE AVION (el altimetro la pinta de verde): contra una estructura
    // en alto se corre con el piso
    altIdeal: altIdeal(),
  };
}

/** LA BANDA DE SOLTAR contra ESTE blanco. BL.ALT_IDEAL esta medida sobre el agua; una estructura
 *  en una explanada a cuatro metros la corre cuatro metros para arriba — lo que importa es cuanto
 *  cae la bomba hasta el blanco (la espoleta), no la altura sobre el mar. */
export const altIdeal = () => [BL.ALT_IDEAL[0] + blanco.base - AGUA, BL.ALT_IDEAL[1] + blanco.base - AGUA];

// VUELO: el sistema mas grande del motor y el INTEGRADOR del frame de juego.
//
// Corre el movimiento del avion (gas, intercambio de energia, alabeo/cabeceo), el roce con la
// superficie, el combustible, el radar y el canon. Es lo ultimo que se modularizo porque toca a
// casi todos: por eso recibe lo que todavia no es un modulo propio en un `deps` chico, y avisa
// las transiciones con una SEÑAL en vez de llamar hacia arriba.
//
//   deps.viewMouse()      resuelve la mira segun la camara (camara y armas siguen en game.js)
//   deps.launchMissile()  dispara el misil del jugador
//   deps.objectiveDist    distancia del objetivo del run (0 = sin objetivo)
//   deps.needsMomentum    si el objetivo culmina en el climax (momentum) o con solo llegar
//   deps.climax           'pasada' | 'arena': QUE climax juega esta mision (SPEC_MODO_PASADA RF-14)
//
// Devuelve: 'momentum' · 'pasada' · 'arena' (ya entro al climax) · 'objective' (llego a la meta
//           sin climax) ·
//           { death } (se estrello) · undefined (segui volando). El orquestador actua sobre eso.

// LAS ISLAS REALES (prototipo I0): su llave de radar y su aviso. Fuera de las islas no cambia nada.
import { sinRadar as islasSinRadar, enPasillo as islasEnPasillo, radarZonaGb as islasZonaGb, esTutorial as islasTutorial } from './islas/islas.js';
import { plane, cfg, cam, stats, CTRL_BANK, CTRL_MIRA } from '../core/state.js';
import { ALABEO_DIRECTO } from '../core/horizon.js';
import { run } from '../core/run.js';
import { cartel } from '../core/cartel.js';
import { inp, mouse, pointer } from '../core/input.js';
import { obstacles, bullets, missiles, wake, gusts, streaks, parts, prune } from '../core/world.js';
import { proj, popup } from '../core/fx.js';
import { T } from '../core/i18n.js';
import { P } from '../data/palette.js';
import { W, H, HOR, F, PZ } from '../render/ctx.js';
import { pasoMuesca, muescaDe, velMuesca, cargaMuesca, turboEn } from '../core/muescas.js';
import { RAS_CORRIDA, RAS_LIBRE, RAS_JUEGO } from '../data/tuning.js';
import { ESQ_CAB, TURBO, ALTO, RAS_ASIST, ISLAS_BOMBA_RECARGA, SIN_PREP_S, STICK_FONDO, MIRA_MANDA, GAS_TOPE, RADAR_DART, EXO_PIL, REGULADOR, CAM_REG, RAFAGAS, CH_MODO } from '../data/tuning.js';
import { rafagasNuevo, rafagasPaso } from '../core/rafagas.js';
import { hitbox } from '../core/hitbox.js';
import { CANON_LIMITE, CANON_TRABA } from '../data/frio.js';
// LO ALTO (14/11, data/tuning.js ALTO): arriba del carril (FLY_TOP) la trepada y la picada se van soltando
// a lo largo de ALTO.RAMPA metros, de los 18/20 m/s de siempre a los de arriba. Abajo, identico.
const kAlto = y => Math.max(0, Math.min(1, (y - FLY_TOP) / ALTO.RAMPA));
const topeSube = y => 18 + (ALTO.VY_SUBE - 18) * kAlto(y);
const topeBaja = y => -(20 + (ALTO.VY_BAJA - 20) * kAlto(y));
import { MSL_MAX, MSL_REGEN_HERC, FLY_X, FLY_TOP, ZZ_PARED_TALUD, ZZ_PARED_LIBRE, GEO_ISLA_IMPACTO,
         METRALLAS, CINTAS, calorTiro, GUN_COOL_FIRE, GUN_COOL_IDLE, GUN_RESET, TIRO_SUELTO, shoreAt, RADAR_ALT,
         FUEL_RATE, NAFTA_DURA, VERT_FIJA, VERT_PLANEO, VERT_LATERAL, VERT_STICK, VERT_SOSTEN, AB_CARGA, BANDA_ALT, PERF_ALT, CHV_FUEL_FREEZE, RAS_GASTO_F, COBRA } from '../data/tuning.js';
// LAS FASES (PLAN_MISION_CINCO_FASES §11). Se LEEN, nunca se escriben, igual que los tramos en el
// sembrador: `fsVal` contesta lo que rige a esta altura del vuelo y cae al valor de siempre cuando
// la mision no declara fases — que es como se cumple la regla suprema (sin fases, este archivo se
// comporta exactamente igual que ayer, y lo custodia `npm run feel`).
import { val as fsVal, techoRadar, sinRadarArriba } from './fases.js';
import { val as trVal } from './tramos.js';
import * as naftaSys from './nafta.js';
import { kmPorM } from './ruta.js';
import { extraTurboPorSeg } from '../core/nafta.js';
import { bombasDe } from '../data/cargas.js';
import { bombaInfo } from '../data/bombas.js';
import { blanco, sistemasATiro, cajaSistema, zVista, radarBuque } from '../core/blanco.js';
import { BL } from '../data/blanco.js';
import { SISTEMAS } from '../data/sistemas_buque.js';

/** CONTRA EL BUQUE (PLAN_DEFENSAS_BUQUE): donde se CRUZAN una bala de velocidad `vel` y el casco, que
 *  viene a `run.spd`. Ahi converge la rafaga, en vez de a 110: a 600 la recta que pasaba por la mira a
 *  110 erraba la pieza apuntada por la paralaje entre la camara y el cañon. */
/** EL EMPUJE DE COSTADO de la ayuda del RASANTE: por cada obstaculo adelante (hasta RAS_ASIST.LEJOS m) que te
 *  va a pasar por encima del ala, hacia el lado libre; mas cuanto mas cerca y mas centrado lo tenes. */
function asistRasante() {
  let a = 0;
  for (const o of obstacles) {
    const dz = o.z - PZ;
    if (dz < 0 || dz > RAS_ASIST.LEJOS || o.dead || o.hit) continue;
    const hb = hitbox(o);
    if (plane.y > hb.oy + hb.hh + 1.5) continue;            // lo pasas por arriba: no hace falta
    const dx = plane.x - o.x, lim = hb.hw + RAS_ASIST.MARGEN;
    if (Math.abs(dx) >= lim) continue;
    a += (dx >= 0 ? 1 : -1) * RAS_ASIST.FUERZA * (1 - dz / RAS_ASIST.LEJOS) * (0.4 + 0.6 * (1 - Math.abs(dx) / lim));
  }
  return a;
}
/** EL MINIJUEGO DEL RASANTE (25/12, RAS_JUEGO): la aguja, y lo que se oye y se siente. */
function finJuego() {
  const j = run.rj;
  if (j) run.rjFin = { s: Math.round(j.t), n: j.ac, pts: j.pts || 0, t: run.t };
  run.tironT = RAS_JUEGO.FIN_TIRON_S; run.shake = Math.min(8, run.shake + 4); run.rj = null;
  rasante.terminaJuego(run.t, RAS_JUEGO.FIN_GRACIA);
}
function pasoJuego(dt) {
  if (!run.rj) rasJuego.entrar(rasante.juntado());
  // SE ROMPIO: la aguja queda clavada donde erro y el avion acusa el golpe; recien despues se va el poder
  if (run.rj.roto >= 0) {
    run.rj.roto += dt; run.shake = Math.max(run.shake, 3.2 * (1 - run.rj.roto / RAS_JUEGO.ROTO.AVISA));
    if (run.rj.roto >= RAS_JUEGO.ROTO.AVISA) finJuego();
    return;
  }
  const j = run.rj, z0 = { sec: j.sec, w: rasJuego.anchoZona() }, sig = rasJuego.tick(dt); run.rasLevel = nivelAgu(Math.round(j.n * 4 / RAS_JUEGO.LETRAS));   // (con mas letras, mas rapido)
  const bien = sig === 'acierta' || sig === 'centro' || sig === 'congela';
  if (bien) {
    run.rasLuz = { t: run.t, ok: true, n: sig === 'congela' ? 3 : sig === 'centro' ? 2 : 1, f: j.fVio, ...z0 }; rasJuego.festeja(sig);
    const tono = Math.min(7, 1 + j.ac % 8);   // (la palabra queda llena: el tono sube con la seguidilla)
    beep(420 + tono * 110, 0.12, 'square', 0.055, 700 + tono * 110);
    const pts = RAS_JUEGO.PUNTOS * (sig !== 'acierta' || j.hielo > 0 ? 2 : 1), sp = proj(plane.x, plane.y, PZ);
    run.score += pts; j.pts = (j.pts || 0) + pts; popup(sp.x + 60, sp.y - 26, '+' + pts, sig === 'acierta' ? P.foam : P.accent);
    if (sig === 'congela') { cartel(T('ras_hielo'), '#bfeaff'); beep(1500, 0.3, 'sine', 0.06, 900); }
  } else if (sig) {
    run.rasLuz = { t: run.t, ok: false, f: j.fVio, ...z0 };
    if (sig === 'erra') beep(190, 0.06, 'square', 0.05, 150);
    else if (sig === 'apaga') beep(260, 0.1, 'square', 0.04, 190);
    run.shake = Math.min(6, run.shake + 0.8);
  }
  if (rasJuego.tomarPirueta()) sfxOne('waveFly');
  // AL BORDE: tiembla, suena la alarma y la panza salpica
  const b = rasJuego.borde(), g = proj(plane.x, 0, PZ);
  if (b > 0) {
    run.shake = Math.max(run.shake, 0.7 + 1.8 * b);
    run.rjAlarma = (run.rjAlarma || 0) - dt; if (run.rjAlarma <= 0) { run.rjAlarma = 0.75 - 0.45 * b; beep(880, 0.07, 'square', 0.03 + 0.02 * b, 660); }
    if (run.sobreAgua && Math.random() < b * dt * 40) parts.push({ x: g.x + (Math.random() - 0.5) * 16, y: g.y, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 70 * b, life: 0.35, c: P.crest, r: 1.4 });
  }
  if (sig === 'fin') {
    if (run.sobreAgua) { for (let i = 0; i < 26; i++) parts.push({ x: g.x + (Math.random() - 0.5) * 26, y: g.y, vx: (Math.random() - 0.5) * 150, vy: -50 - Math.random() * 120, life: 0.5, c: P.crest, r: 1.6 }); sfxOne('waterNear'); }
    j.roto = 0; run.rjRoto = { t: run.t, f: j.fVio, sec: j.sec, w: rasJuego.anchoZona(), erro: j.tMal === j.t };
    run.shake = Math.min(8, run.shake + 4); rasJuego.suelta();
    beep(150, 0.32, 'sawtooth', 0.07, 60); if (!sfxOne('chapa0')) beep(1900, 0.09, 'square', 0.04, 500);
  }
}
/** ¿Hay algo para tirarle adelante? (la ULTI dispara sola) */
function algoAdelante() {
  for (const o of obstacles) {
    const dz = o.z - PZ;
    if (o.rasCorrida || o.type === 'ola' || o.type === 'mast' && rasante.libre()) continue;   // (16/12: lo de la corrida se esquiva, no se tira)
    if (dz > 2 && dz < RAS_ASIST.TIRO_Z && !o.dead && Math.abs(o.x - plane.x) < RAS_ASIST.TIRO_X) return true;
  }
  return false;
}
const zEncuentro = vel => { const z0 = PZ + 3; return z0 + vel * (blanco.z - z0) / (vel + Math.max(1, run.spd)); };
import * as est from './estrellas.js';
import { PORT_H } from '../data/runways.js';
// EL SUELO TIENE ALTURA (T3): la misma funcion que levanta el pasto y las estructuras es la que
// decide donde te matas. Si fueran dos, una loma se veria en un lado y mataria en el otro.
import { tierraH, hayRelieve } from '../core/tierra.js';
// LA GEOGRAFIA (G1): que hay BAJO EL AVION, tramo por tramo. Sin ella, esTierraEn y alturaSuelo
// reproducen exactamente la formula de antes (lo cuida el unit test de la regla suprema).
import { esTierraEn, alturaSuelo, geoActiva, islaEn, geoExterna } from '../core/geografia.js';
// LA CHANCHA: conectado a la canasta se vuela EN FORMACION, o sea que el mundo avanza menos.
// Se toca el AVANCE y no `run.spd` a proposito: la velocidad del avion es fisica.
import { avance as chAvance } from '../systems/chancha.js';
// LA CHARLA EN VUELO: mientras se habla el mundo sigue igual pero el KILOMETRAJE no acredita
// (SPEC_CHARLAS_VUELO RF-02, "una pausa sin pausa"). Es el hermano de `chAvance`, y por eso entra
// por la misma puerta: la velocidad del avion es fisica y no se toca — lo que cambia es cuanto de
// esa velocidad se ANOTA en el odometro.
import { avance as cvAvance } from '../systems/charla.js';
import * as rasante from '../systems/rasante.js';
import { radarP } from '../core/radarPropio.js';
import { RADAR_PROPIO } from '../data/radar_propio.js';
import * as agu from './aguante.js';
import { AGU, ancho, mult as multAgu, nivel as nivelAgu } from '../core/aguante.js';
import * as rasJuego from './rasJuego.js';
// BOOST_LIFT y CAM_PAN se mudaron a systems/vuelo.js con la camara que los usa.
import { multOf } from '../core/util.js';
import { movesSystem, mvAllowsFire, mvAllowsTurbo, mvTurboForzado, mvSigueTurbo, mvLegado, derrapeLead } from './moves.js';
import { stepVuelo, estelaVuelo } from './vuelo.js';
import { paso as vaPaso, climaK } from './vientoAlto.js';
import { aroEntre } from './aros.js';
import { corre as crCorre } from './contrarreloj.js';
import * as zigzag from './zigzag.js';
import { enPared, enBarrera, paredCara, pared as paredCfg } from '../core/zigzag.js';
import * as momentum from '../legacy/momentum.js';
import * as arena from './arena.js';
import * as pasada from './pasada.js';
import * as pulso from './pulso.js';
import { engineFly, sfxOne, sfxCada, sfxSrc, beep, boom } from './audio.js';
import * as dmg from './damage.js';
import { vibraAgua, vibraCanon } from '../core/vibra.js';   // (26/11: el mando — el agua y el cañon)
import { applyEnergy, applyDrag, ENERGY_DRAG, ENERGY_K, ENERGY_MAX, SPD_MIN, speedTarget, windFactor, pitchTarget, scrapeLimit,
         bankStep, bankVx, BANK_MAX,
         PITCH_LERP, AFTER_STEP, AFTER_MAX, SCRAPE_RECOVER, SCRAPE_LIFT } from '../core/physics.js';
import { CANONES } from '../data/canones.js';   // (18/12: el cañon de cada avion — run.arma lo pone game.js)
import { techoVel } from '../core/mach.js';   // (15/12: el techo de velocidad de cada avion)

// altura de la ola bajo el avion (marejada): decide el nivel del mar para el roce. Solo el vuelo
// la usa (el render del mar tiene su propio campo de olas, seaH).
function waveNow() { return 1.1 + Math.sin(run.t * 1.1) * 0.5 + Math.sin(run.t * 2.3) * 0.3; }

/** EL RESORTE AL RAS (SPEC_PODER_RASANTE RF-01) — el corazon del poder, y son doce lineas.
 *
 *  LA INVERSION: sin el poder, soltar el gas es CAER (la gravedad gana y el avion se va al agua);
 *  con el poder, soltar el gas es ASENTARSE. El default vertical se da vuelta — el reposo es la
 *  gloria y no el castigo — y eso es todo lo que hace este bloque. La tesis del juego ("los
 *  valientes vuelan abajo") por doce segundos convertida en la fisica misma del avion.
 *
 *  NO ES AUTOPILOTO (§6.1), y la diferencia esta en las dos ramas de abajo: con ↑ apretado manda
 *  el EMPUJE DE SIEMPRE (`TH`, el mismo numero) y el resorte no existe; recien al soltar aparece.
 *  El avion nunca deja de responder — lo que cambia es a donde vuelve cuando lo dejas en paz. Si
 *  en el playtest se siente riel, lo que se ablanda es `RAS_SPRING`; no se agrega asistencia.
 *
 *  EL RESORTE ES DE PRIMER ORDEN A PROPOSITO: la velocidad vertical DESEADA es proporcional al
 *  error de altura, y la real persigue a esa deseada. Un resorte de segundo orden (fuerza
 *  proporcional al error) oscila —el avion pasaria de largo el ras y rebotaria— y el criterio de
 *  cierre pide "sin rebote feo". Este no puede pasarse: se frena solo al llegar.
 *
 *  EL TECHO ES BLANDO: el empuje se apaga en los ultimos 3 m antes de `RAS_CEIL`, asi que llegar
 *  arriba se SIENTE como quedarse sin aire y no como chocar un vidrio. El clamp final es la
 *  garantia dura de que no se cruza; la rampa es la que hace que no se note.
 */
/** LA VERTICAL SIN PODER, segun `cfg.vert` — el GAS MODO de OPCIONES (22/11, VERT_MODOS en data/tuning.js).
 *  'gas' (NORMAL) es la de siempre. 'fija' (ESTABLE) clava la altura al soltar (primer orden, como el resorte del
 *  poder). 'planeo' (SUAVE): soltar el gas se sostiene un rato antes de caer, y el empuje sube manso. */
let sinGasT = 0;
/** LA CAMARA SOLA DEL REGULADOR (7/12, el autor: "a 10 metros o menos… si estoy por encima… en picada o subiendo… cuando
 *  llego al limite y el avion queda estatico comienza a subir la camara levemente haciendo que el dibujo del avion descienda,
 *  y lo mismo al reves"). Devuelve el paneo (-1..1, + = la camara sube): lo automatico con resorte, mas la mano encima
 *  (el stick derecho sigue paneando como siempre). Numeros en data/tuning.js CAM_REG. */
const REG_TOPE_K = 1.5;   // (7/12) que tan rapido la trepada baja a su tope en el REGULADOR (ver LOS SALTITOS)
function panRegulador(dt, mano) {
  const C = CAM_REG, dir = (inp.u ? 1 : 0) - (inp.d ? 1 : 0);
  const bajo = Math.max(0, Math.min(1, (C.BAJO_M + C.BAJO_RAMPA - plane.y) / C.BAJO_RAMPA));   // 1 a BAJO_M o menos
  const mira = Math.max(-1, Math.min(1, -plane.vy / C.MIRA_VY)) * C.MIRA_K * (1 - bajo);
  // contra el limite: empujando y quieto, se corre de a poco hacia el lado del empuje (abajo → la camara sube); si no, vuelve
  // (quieto por lo que se MOVIO, no por plane.vy: en el agua el stick sigue empujando vy y el piso lo borra despues)
  const vyReal = run.camYAnt == null || dt <= 0 ? 0 : (plane.y - run.camYAnt) / dt; run.camYAnt = plane.y;
  run.camVyR = (run.camVyR || 0) + (vyReal - (run.camVyR || 0)) * Math.min(1, dt * 8);
  const trabado = dir && (run.vertHold || 0) > 0.4 && Math.abs(run.camVyR) < C.QUIETO_VY && !run.mv;
  const lim0 = run.camLim || 0, limTgt = trabado ? -dir * C.LIM_MAX : 0;
  run.camLim = lim0 + Math.sign(limTgt - lim0) * Math.min(Math.abs(limTgt - lim0), dt * C.LIM_MAX / C.LIM_S);
  const auto = -bajo + mira + run.camLim;
  run.camAuto = (run.camAuto ?? auto) + (auto - (run.camAuto ?? auto)) * Math.min(1, dt * C.RESP);
  return Math.max(-1, Math.min(1, run.camAuto + (mano || 0)));
}
function vertLibre(dt, G, TH, DIVE) {
  const gas = inp.u && run.fuel > 0;
  sinGasT = gas ? 0 : sinGasT + dt;
  // SIN NAFTA EL MOTOR ESTA MUERTO (4/12, el autor: "me quede sin nafta y el avion exploto. Mil veces te dije que eso no
  // debe pasar, debe ir cayendo"): en TODOS los modos y GAS MODO, el tanque seco no sostiene ni sube — ni MANTENER, ni
  // el stick arriba, ni el sosten de ESTABLE. El avion planea hacia abajo (la caida de SUAVE sin sosten) hasta tocar el
  // agua o el suelo; ↓ / S lo pica mas rapido. El choque lo cobra game.js (`secoCayendo`).
  const seco = !!cfg.fuelOn && run.fuel <= 0;
  // MANTENER (LT/L2, 22/11): sin ↑ ni ↓, la altura se queda donde esta — como ESTABLE mientras se aprieta
  const mant = inp.mant && !gas && !inp.d && !seco;
  // ESTABLE Y SUAVE (23/11): ↑ ↓ como ← → — acelera parejo, al soltar frena y se queda. En SUAVE, ademas, sin SOSTEN
  // (la flechita que carga LT) el avion se va asentando hacia abajo
  // EL MODO REGULADOR (7/12, 'reg'): la altura como ESTABLE; el sosten es la VELOCIDAD — por debajo de la de perdida
  // (run.regPerdida, flightSystem) pierde sustentacion y planea abajo
  if (cfg.vert === 'fija' || cfg.vert === 'planeo' || cfg.vert === 'planeo_m' || cfg.vert === 'reg') {
    const L = VERT_LATERAL, S0 = VERT_SOSTEN, dir = (inp.u && !seco ? 1 : 0) - (inp.d ? 1 : 0);
    // LOS DOS STICKS (REGULADOR, 7/12, data/tuning.js CAM_REG): el der en el mismo sentido que el izq estira empuje y tope
    const dos = cfg.vert === 'reg' && dir && -(inp.camAx || 0) * dir > CAM_REG.DOS_DESDE ? CAM_REG.DOS_VEL : 1;
    let sosten = cfg.vert === 'reg' ? (run.regPerdida ? 0 : 1) : 1;
    // EL SOSTEN SE CARGA CON EL GAS A FONDO (23/11): LT sube la aguja del gas; recien a 100 se llena la barra (CARGA) o
    // sostiene (MANTENER). Lo dibuja el reloj del gas (render/hud.js)
    // (23/11, el autor: "cada presionada de mantener frena, retrasa o carga de a poco el casteo"; "no tiene que llegar al
    // 100 especificamente"): esperar la aguja a 95 costaba medio segundo por toque, y en ese rato la barra seguia
    // vaciandose. Ahora carga APENAS se aprieta LT, a ritmo pleno; la aguja del gas queda como el dibujo de eso
    // (…y despues, 23/11: "la aguja en concordancia con la barra": la AGUJA sube pareja mientras se mantiene LT y baja al
    // soltar (flightSystem, mas abajo); la barra se sigue gastando mientras la aguja no la alcanza, y recien cuando la
    // alcanza sube CON ella. Toques cortos no llegan: no hay recarga infinita apretando como loco)
    // (en las dos SUAVE igual: lo que las distinguia —la carga en LLENA_S o de golpe— ya lo marca la aguja)
    if (cfg.vert === 'planeo' || cfg.vert === 'planeo_m') {
      let sv = Math.max(0, (run.sosten ?? 1) - dt / S0.DURA_S);
      // (26/11, el autor: "mantengo gas, carga desde 1% LENTO aunque tenga la barra ahi, y recien luego de cargar puedo
      // controlar el avion"): al apretar, la aguja arranca DESDE LA BARRA — sostiene en el acto y la sigue subiendo
      // (28/11, el autor: "eso pasaba en ISLA solamente"): el salto queda solo en las islas; en el resto la aguja sube pareja
      if (islasEnPasillo() && inp.mant && run.fuel > 0 && (run.throttle || 0) < sv) run.throttle = sv;
      const aguja = run.throttle || 0;
      if (inp.mant && run.fuel > 0 && aguja >= sv - S0.ALCANZA) sv = Math.max(sv, Math.min(1, aguja));
      run.sosten = sv;
      sosten = run.sosten;
    }
    // (6/12, "un metro de agua y gas a pleno pero en 0"): seco, la barra dibujada (run.sosten) tambien va a 0 — antes solo la
    // local, y el HUD mostraba la barra llena mientras el avion caia
    if (seco) { sosten = 0; run.sosten = 0; }   // (ESTABLE tambien: sin motor no hay altura que clavar)
    if (dir) {
      // EL ARRANQUE (VERT_STICK): empieza a acelerar de a poco y se suelta a medida que se mantiene el stick
      run.vertHold = (run.vertDir === dir ? run.vertHold || 0 : 0) + dt; run.vertDir = dir;
      const u = Math.min(1, run.vertHold / VERT_STICK.RAMPA), k = u * u * (3 - 2 * u);
      plane.vy += dir * (VERT_STICK.ACEL0 + (VERT_STICK.ACEL1 - VERT_STICK.ACEL0) * k) * reac * (run.tutVertK || 1) * dos * dt;
      sinGasT = 0;
    }
    else {
      plane.vy *= Math.max(0, 1 - L.FRENO * reac * dt);
      if (sosten <= 0) {
        // sin sosten: la caida llega de a poco (DEMORA) y se topea en CAIDA
        // …y pasado el planeo (PLANEA_S), casi en picada (PICADA)
        const pica = Math.max(0, Math.min(1, (sinGasT - S0.PLANEA_S) / S0.PICA_RAMPA)), pk = pica * pica * (3 - 2 * pica);
        const quiere = -(S0.CAIDA + (S0.PICADA - S0.CAIDA) * pk) * Math.min(1, sinGasT / S0.DEMORA);
        if (plane.vy > quiere) plane.vy += (quiere - plane.vy) * Math.min(1, dt * 3);
      } else sinGasT = 0;
    }
    if (!dir) { run.vertHold = 0; run.vertDir = 0; }
    // EL GAS A FONDO SUBE (2/12, data/tuning.js GAS_TOPE): un segundo con la aguja al tope y el avion se levanta solo
    if (cfg.vert === 'planeo' || cfg.vert === 'planeo_m') {
      const GT = GAS_TOPE;
      run.gasTopeT = inp.mant && run.fuel > 0 && (run.throttle || 0) >= GT.UMBRAL ? (run.gasTopeT || 0) + dt : 0;
      // (3/12) COMO EL STICK ARRIBA: el mismo arranque (ACEL0 → ACEL1 en RAMPA) y el mismo tope; el stick manda si se usa
      run.gasSube = run.gasTopeT > GT.S && !dir;
      if (run.gasSube) {
        const u = Math.min(1, (run.gasTopeT - GT.S) / GT.RAMPA), k = u * u * (3 - 2 * u);
        const quiere = topeSube(plane.y) * VERT_STICK.TOPE * GT.SUBE * (run.tutVertK || 1);
        const acel = (VERT_STICK.ACEL0 + (VERT_STICK.ACEL1 - VERT_STICK.ACEL0) * k) * reac * (run.tutVertK || 1);
        if (plane.vy < quiere) plane.vy += Math.min(quiere - plane.vy, acel * dt);
      }
    }
    // (6/12: afuera del bloque — pasar a NORMAL desde la pausa con la sobrecarga prendida la dejaba trabada)
    if (cfg.vert !== 'planeo' && cfg.vert !== 'planeo_m') { run.gasSube = false; run.gasTopeT = 0; }
    // LA MITAD DEL TOPE de siempre (VERT_STICK.TOPE): solo frena lo que el stick empuja, no una caida que ya venia
    // SIN SOSTEN ESTA PLANEANDO (23/11): el stick arriba casi no lo levanta (solo en SUAVE: en ESTABLE sosten es siempre 1)
    // (1/12: `run.tutVertK`, solo el paso del tutorial que lo pide — la subida a las nubes del salitre, mas corta)
    // (2/12, STICK_FONDO: al fondo, el tope de subir o bajar se estira)
    const vK = (run.tutVertK || 1) * (1 + STICK_FONDO.VEL * Math.abs(inp.fondoY || 0)) * (cfg.vert === 'reg' ? run.regAut || 1 : 1) * dos;
    let tS = sosten <= 0 ? Math.min(S0.SUBE_SIN, topeSube(plane.y) * VERT_STICK.TOPE) : topeSube(plane.y) * VERT_STICK.TOPE * vK;
    // LOS SALTITOS (7/12, el autor: "mantengo los dos sticks hacia arriba en el limite superior mientras sube lo maximo el
    // avion"): trepando a fondo la velocidad cae a la de perdida y el tope pasaba de ~30 a SUBE_SIN en UN cuadro — el avion se
    // clavaba, recuperaba y volvia a trepar cada ~0,9 s. En el REGULADOR el tope pasa de uno a otro de a poco (REG_TOPE_K /s)
    if (cfg.vert === 'reg' && !seco) {
      run.regSostK = (run.regSostK ?? 1) + ((run.regPerdida ? 0 : 1) - (run.regSostK ?? 1)) * Math.min(1, dt * REG_TOPE_K);
      const lleno = topeSube(plane.y) * VERT_STICK.TOPE * vK, sin = Math.min(S0.SUBE_SIN, topeSube(plane.y) * VERT_STICK.TOPE);
      tS = sin + (lleno - sin) * run.regSostK;
    }
    const tB = topeBaja(plane.y) * VERT_STICK.TOPE_BAJA * vK;   // (2/12: la picada a mano, un 30 % mas)
        if (dir > 0 && plane.vy > tS) plane.vy = tS;
    if (dir < 0 && plane.vy < tB) plane.vy = tB;
    plane.vy = Math.max(-30, Math.min(30, plane.vy));
  } else if (mant) {
    const tgt = (gas ? VERT_FIJA.SUBE : 0) - (inp.d ? VERT_FIJA.BAJA : 0);
    plane.vy += (tgt * reac - plane.vy) * Math.min(1, dt * VERT_FIJA.RESP);
    if (mant) sinGasT = 0;   // al soltarlo, SUAVE arranca su planeo de nuevo (no cae de golpe)
  } else {
    const r = reac / (run.tempoMano || 1); plane.vy += ((gas ? TH * r : 0) - G - (inp.d ? DIVE * r : 0)) * dt;
  }
  // (2/12, STICK_FONDO: con el stick al fondo el tope general tambien se estira, o cortaria el extra a ras del mar)
  const kF = 1 + STICK_FONDO.VEL * Math.abs(inp.fondoY || 0);
  plane.vy = Math.max(topeBaja(plane.y) * (run.tutVertK || 1) * kF, Math.min(topeSube(plane.y) * (run.tutVertK || 1) * kF, plane.vy));   // (LO ALTO: mas rapido arriba del carril)
}

function vertRasante(dt, inp, G, TH, DIVE) {
  // LA ALTURA DEL PODER ES SOBRE EL SUELO QUE TENES DEBAJO (8/10, el autor: "estoy sobre la tierra y no
  // puedo levantar vuelo"): el asiento (2,4) y el techo (17) eran sobre el NIVEL DEL MAR, y sobre una
  // loma o una isla quedaban adentro de la tierra — el poder te apretaba contra el suelo hasta el roce.
  const suelo = esTierraEn(plane.x, run.dist + PZ) ? alturaSuelo(plane.x, run.dist + PZ) : 0;
  const yr = suelo + rasante.alt(), techo = suelo + rasante.ceil(), k = rasante.spring();
  // LA ULTI SOSTIENE SOLA (25/11, el autor: "rasante deberia mantener el gas para que no caiga mientras esta usandose el
  // poder"): el gas, la picada y el viento no la mueven — va clavada al ras, que es "hacer todo perfecto"
  if (rasante.active() && !rasante.libre()) {   // (RAS_LIBRE: en la corrida ↑ trepa y al soltar el resorte te baja, RF-01)
    const tgt = Math.max(-20, Math.min(18, (yr - plane.y) * k));
    plane.vy += (tgt - plane.vy) * Math.min(1, dt * k);
    return;
  }
  if (inp.u && run.fuel > 0) {
    const suave = Math.max(0, Math.min(1, (techo - plane.y) / 3));
    plane.vy += (TH * suave - G) * dt;
  } else {
    // la vertical DESEADA: proporcional al error, con los topes de siempre — el poder no
    // inventa velocidades nuevas, solo cambia hacia donde apunta la que ya habia
    // (16/12, la corrida: resorte mas blando y sin rebote — RAS_LIBRE.MANEJO)
    const RM = rasante.libre() ? RAS_LIBRE.MANEJO : null, kp = RM ? RM.RESORTE : k, kv = RM ? RM.AMORT : k;
    const tgt = Math.max(-20, Math.min(18, (yr - plane.y) * kp));
    plane.vy += (tgt - plane.vy) * Math.min(1, dt * kv);
  }
  if (inp.d) plane.vy -= DIVE * dt;                 // picar sigue siendo picar: el control no se toca
  plane.vy = Math.max(-20, Math.min(18, plane.vy));
  if (plane.y >= techo && plane.vy > 0) plane.vy = 0;   // el techo, duro por debajo de lo blando
}

// CAÑONES: separacion de cada boca respecto del eje del avion, en unidades de MUNDO. El 0.9 no es
// arbitrario — es lo que hace falta para que la trazadora nazca justo donde ya se dibuja el
// fogonazo (raiz del ala, ±5 px de diseño en render/plane.js). Si se mueven los fogonazos, mover
// esto: ver salir la bala de un lado y el fuego del otro se nota al instante.
const GUN_X = 0.9;
let gunSide = 1;   // de que cañon sale el proximo tiro; se turnan

let rafSt = rafagasNuevo(), vientoTanda = 2;   // (vientoTanda: segundos para la proxima tanda de rafagas en pantalla)   // el reloj de las rafagas de costado (`rafagas`)
let abQuisoAntes = false, abNiegaT = -1e9;   // (16/12: el turbo apretado sin carga — ver AB_NIEGA)
const AB_NIEGA = { VOL: 0.3, CADA: 0.6 };   // el error del Exocet al 30 %; no mas de uno cada CADA s aunque se aporree
let reac = 1, reacT = 1;   // la reaccion de los controles: 1 sin turbo, TURBO.REACCION con (ver abajo); reacT sin el REGULADOR
export function flightSystem(dt, deps) {
  // PIRUETA activa: systems/moves.js toma el control del avion este frame (escribe vx/vy/bank/
  // pitch); mas abajo el bloque de control normal se saltea. Todo lo demas — energia, roce,
  // estela, racha, puntaje, colisiones — sigue corriendo igual: la maniobra vive DENTRO del
  // mundo, no lo pausa.
  movesSystem(dt, inp);
  // EL RELOJ DEL AVION (30/11, el autor: "completo control de avion y velocidad como si volara normalmente"; 25/12, entero): segundos de
  // VERDAD con la CONCENTRACION (`run.tempoRel` = 1/escala, game.js). Todo lo que hace el AVION va con el —mando, piruetas y su
  // descanso, camara—; lo que hace el mundo, con `dt`
  const dtL = dt * (run.tempoRel || 1);
  // (el descanso de las piruetas —el mareo— tambien: sus marcas se cuentan en `run.t`, que es del mundo)
  if (dtL > dt) { run.mareoFin = (run.mareoFin ?? -99) - (dtL - dt); run.mareoBloq = (run.mareoBloq ?? -99) - (dtL - dt); }
  // velocidad — el multiplicador y la racha rasante aceleran el avión
  // AVERIAS (core/damage.js): el escalon de daño puede sacarte el turbo y bajar la punta. En el
  // modo de siempre ('squad') y en el visual, `av` es nominal y esto no cambia nada.
  const av = dmg.fx();
  // (el DASH del break turn la prende solo: moves.mvTurboForzado)
  // (28/11) LA CARGA DE LA POSCOMBUSTION (AB_CARGA): el turbo del jugador la gasta; vacia, espera a VUELVE
  // (REGULADOR, 7/12): la poscombustion anda siempre y multiplica la velocidad del gas de ese momento (regK, abajo)
  const regV = cfg.vert === 'reg';
  // (25/12, el autor: "deberia mantenerse el turbo si estoy en turbo y nunca lo suelto"): el que ya venia prendido sigue en toda pirueta; prenderlo EN el
  // medio sigue siendo de las que lo permiten. La cobra lo corta (es el freno)
  const abQuiere = inp.turbo && (mvAllowsTurbo() || (run.boost && mvSigueTurbo()));
  // (16/12, el autor via DEMO: "tengo carga y no prende; no hace falta que este llena: con cualquier carga tiene que prender y
  // durar menos"): vaciada, se vuelve a prender con SOLTAR y APRETAR otra vez si hay algo de carga (mantenido no tartamudea)
  if (run.abVacio && (run.abCarga >= AB_CARGA.VUELVE || (!inp.turbo && run.abCarga > 0))) run.abVacio = false;
  // (28/11, el autor: "el poder rasante puede ir en postcombustion sin gastar barra"): con el poder, libre y gratis
  const abGratis = rasante.active();
  // (12/12, GAS_ZONAS, el autor: "en la cuarta zona… solo aqui se puede usar el turbo PERO NUNCA RECARGA"): en el REGULADOR
  // el turbo es de las zonas 3 y 4 —GAS_ZONAS.TURBO_ZONA, pasando el 50 %— y cada zona recarga distinto (cargaMuesca: la 1 lo de siempre, la 2 la mitad, la 3 muy
  // poco, la 4 nada)
  const muesca = regV ? muescaDe(run) : 4, cargaK = regV ? cargaMuesca(muesca) : 1;
  const abPuede = (!regV || turboEn(run.throttle)) && (abGratis || (!run.abVacio && run.abCarga > 0));
  run.boost = ((abQuiere && abPuede) || mvTurboForzado()) && run.fuel > 0 && av.turbo;
  // POSCOMBUSTION SIN CARGA (16/12, el autor via DEMO: "cuando aprieto el turbo y no tiene carga, que me avise"): al APRETAR
  // (el flanco, no mantenido) con la barra vacia —no fuera de la zona del REGULADOR, ni sin nafta, ni con el turbo roto— suena
  // el error del Exocet bajito y sale POSCOMBUSTION SIN CARGA de atras del velocimetro (render/hud.js, run.abNiega)
  // (16/12, el autor via DEMO: tambien SIN NAFTA y con la POSCOMBUSTION ROTA por la averia, cada uno con su texto; no con el
  // REGULADOR debajo del 50 %, que no lo pidio). El orden: sin nafta, rota, sin carga
  // (16/12, despues: con el REGULADOR debajo de la zona del turbo, FALTA POTENCIA en ambar; SIN CARGA solo con la barra vacia de verdad)
  const abNo = run.fuel <= 0 ? 'nafta' : !av.turbo ? 'rota' : regV && !turboEn(run.throttle) ? 'potencia'
    : !abGratis && run.abCarga <= 0.001 ? 'carga' : null;
  if (abQuiere && !abQuisoAntes && abNo
    && !mvTurboForzado() && performance.now() - abNiegaT > AB_NIEGA.CADA * 1000) {
    abNiegaT = run.abNiega = performance.now(); run.abNiegaK = abNo;   // (un sello, no un contador: sobrevive al reset de la corrida)
    const d = sfxSrc('errorExocet'); sfxOne('errorExocet', d ? d.v * AB_NIEGA.VOL : undefined);
  }
  abQuisoAntes = abQuiere;
  if (run.boost && abQuiere && !mvTurboForzado() && !abGratis) {
    run.abCarga = Math.max(0, run.abCarga - dt / (run.abDuraS || AB_CARGA.DURA_S));
    if (run.abCarga <= 0) run.abVacio = true;
  } else if (!run.boost || abGratis) run.abCarga = Math.min(1, run.abCarga + cargaK * dt / (run.abEsperaS || AB_CARGA.RECARGA_S));   // (las cartas: banco_suelto)
  // viento en contra: cuanto más tiempo arriba, más resistencia (hasta -35%)
  // SOLO DONDE UN TRAMO O UNA FASE LO DECLARA (`viento: true`, pedido del autor 23/9). Soplaba en
  // todo el cielo, y con la nafta como alcance (PLAN_NAFTA_ALCANCE) el crucero ALTO pasa a ser el
  // regimen barato: un viento que castiga toda altura castigaba justo lo que conviene hacer. Ahora
  // es un accidente del mapa, no una regla del cielo. `cfg.wind` (VIENTO: NO del menu) sigue
  // apagandolo todo; el viento que peina el pasto y el mar es otra cosa y no se toca.
  const vientoAca = cfg.wind && trVal('viento', fsVal('viento', false));
  if (vientoAca && plane.y > 16) run.windT = Math.min(6, run.windT + dt);
  else run.windT = Math.max(0, run.windT - dt * 2);
  run.windF = windFactor(run.windT, vientoAca);
  // EL VIENTO DE ALTURA (systems/vientoAlto.js, data/tuning.js VIENTO_ALTO): frente, costado, correntadas y turbulencia
  // que crecen con la altura, en TODO el pasillo. Abajo del carril vale nada y el vuelo es el de siempre.
  const va = vaPaso(dt, plane.y, climaK(cfg, fsVal('vientoAlto', null)), Math.random, cfg.sky === 'storm' ? 1 : 0, crCorre(), (a, b) => aroEntre(PZ, a, b));   // (23/12: CONTRARRELOJ, sin correntadas)
  if (va.altiFalla && run.t >= va.altiHasta) va.altiFalla = 0;   // el altimetro que quemo un rayo vuelve solo (systems/tormenta.js)
  // AFTERBURNER SOSTENIDO: aguantar BOOST + RASANTE acumula tiempo; cada AFTER_STEP s sube un
  // escalón (hasta AFTER_MAX). Cada escalón multiplica la velocidad (AFTER_GAIN) y levanta el
  // techo (AFTER_CAP) para que el aumento se SIENTA. Soltar turbo o trepar lo corta (con gracia).
  const rasNow = plane.y <= BANDA_ALT;
  if (run.boost && rasNow) { run.afterT += dt; run.afterGrace = 0.4; }
  else if (run.afterGrace > 0) run.afterGrace -= dt;   // bob corto no rompe la racha
  else run.afterT = 0;
  const prevTier = run.afterTier;
  run.afterTier = Math.min(AFTER_MAX, Math.floor(run.afterT / AFTER_STEP));
  if (run.afterTier > prevTier) {                   // subió de escalón: feedback
    const s = proj(plane.x, plane.y, PZ);
    // (27/11, el autor: "el texto de postcombustion no hace falta ponerlo"): queda el sonido, el sacudon y las chispas
    beep(360 + run.afterTier * 130, 0.16, 'sawtooth', 0.06, 220 + run.afterTier * 90);
    run.shake = Math.min(6, run.shake + 1.1);
    for (let i = 0; i < 10 + run.afterTier * 3; i++) {
      const a = Math.random() * 6.283;
      streaks.push({ a, r: 20 + Math.random() * 18, v: 320 + Math.random() * 220, life: 0.5 });
    }
  }
  // LO QUE CUELGA DE LOS PILONES (PLAN_NAFTA_ALCANCE): pesa en la VELOCIDAD — soltar tanques o
  // bombas, o quemar la nafta de los externos, deja el avion mas rapido (velRelativa, 30/9: arrastre y
  // kg, con la nafta que le queda a cada tanque y la bomba de la mision). EN TODAS LAS MISIONES Y
  // MODOS, con o sin ruta; en la nafta pesa solo con ruta (la cuenta en km). null sin carga: x1.
  const colgado = naftaSys.colgadoAhora(deps.climax === 'suelta' ? run.msl : bombasDe(cfg.carga),
    bombaInfo(blanco.bomba).kg);
  const velC = colgado && !(run.vuelo && run.vuelo.carga === false) ? naftaSys.velCarga(colgado) : 1;
  // EL AVION (data/planes.js `vuelo`, el Hercules bombardero): su velocidad y lo que le queda del turbo
  const avV = run.vuelo ? run.vuelo.vel : 1, avT = run.vuelo ? run.vuelo.turbo : 1;
  // LA COBRA (el freno, systems/moves.js) tambien baja el OBJETIVO mientras la panza esta plantada:
  // el freno de la maniobra solo era una fuerza, y con el arrastre rapido (sin ENERGIA) el crucero se
  // la comia en el acto — medido, frenaba 13%. Con el objetivo abajo frena igual con los dos modelos.
  // (y EL DERRAPE, el freno de costado: cada maniobra de freno escribe `mvFreno` ya con su corte)
  const cobraF = run.mv ? 1 - run.mvFreno : 1;
  const spdLleno = speedTarget({ t: run.t, rasLevel: run.rasLevel, mult: run.mult, windF: run.windF, boost: run.boost, afterTier: run.afterTier });
  const spdSin = avT === 1 ? spdLleno : speedTarget({ t: run.t, rasLevel: run.rasLevel, mult: run.mult, windF: run.windF, boost: false, afterTier: 0 });
  // (5/12: el EXOCET pilotable vuela al doble del avion, con turbo y sin — game.js `run.exoVelX`, data/tuning.js EXO_PIL)
  // (REGULADOR, 7/12): la palanca manda la velocidad — en 0, VEL0 de la de siempre; en 100, la de siempre
  // (12/12) por muesca: GAS_ZONAS.VEL (core/muescas.js velMuesca), la 4 de un salto
  const regK = regV ? velMuesca(run.throttle) : 1;
  // EL TECHO DEL AVION (15/12, data/perfiles.js machMax): el Mach real a nivel del mar; con la poscombustion entera, machAfter
  // (Mirage/Dagger). El Exocet pilotable no tiene techo de avion
  const techo = run.exoPil ? null : techoVel(run.machMax, run.machAfter, run.afterTier || 0, AFTER_MAX);
  const spdTarget = Math.min(techo || Infinity, (spdSin + (spdLleno - spdSin) * avT) * avV * av.spd * velC * cobraF * va.frenoVel * (run.exoPil && run.exoVelX || 1) * regK);
  // lo que la carga y las averias le sacan a tu velocidad, a la vista de la PERSECUCION: el lider
  // vuela en el mismo cielo con la misma carga, y sin esto con bombas colgadas lo perdias siempre
  run.factorVel = av.spd * velC * avV;
  // CUANTO ACELERA EL TURBO (PLAN_NAFTA_ALCANCE §3.2): la velocidad con turbo contra la misma sin
  // turbo ni after. Es lo que la nafta cobra — 1.5 el turbo de siempre, mas con el after apilado —
  // y solo eso: la velocidad que sube sola con la racha no se paga.
  const turboR = run.boost
    ? spdTarget / Math.max(1e-6, speedTarget({ t: run.t, rasLevel: run.rasLevel, mult: run.mult, windF: run.windF, boost: false, afterTier: 0 }) * av.spd * velC * avV * regK)
    : 1;
  // INTERCAMBIO DE ENERGIA (cfg.energy): la ALTURA es energia almacenada — picar la convierte
  // en velocidad, trepar la gasta. Es lo que arma el pendulo (bajar rapido → rasar → trepar).
  // El arrastre hacia spdTarget se AFLOJA (3 → ENERGY_DRAG) porque con el lerp rapido de antes
  // lo que ganabas picando se evaporaba en medio segundo y no se acumulaba nada.
  // EL MORTAL NO CAMBIA ALTURA POR VELOCIDAD: su vuelta sube y baja lo mismo, y es un FRENO. Medido
  // con el intercambio puesto, la trepada se comia contra el piso de SPD_MIN y la bajada devolvia de
  // mas: salia a 120 de una maniobra de freno.
  const vyEnergia = run.mv === 'mortal' || run.mv === 'cobrainv' ? 0 : plane.vy;
  // (el Hercules LLEGA mas despacio a su velocidad: `vuelo.acel` frena el arrastre hacia el objetivo)
  // (30/11) con el momentum la velocidad responde en segundos de verdad (`run.tempoRel`): el avion vuela normal
  const dtA = (run.vuelo ? dt * run.vuelo.acel : dt) * (run.tempoRel || 1);
  // (REGULADOR, 7/12): sin motor FRENA (FRENA veces lo que acelera), de a poco — el tope de ENERGIA (objetivo x ENERGY_MAX)
  // lo bajaba de golpe al cortar el gas —, y por debajo de la de PERDIDA no sostiene
  if (regV) {
    const k = (cfg.energy ? ENERGY_DRAG : 3) * (run.spd > spdTarget ? REGULADOR.FRENA : 1);
    const s = run.spd + (spdTarget - run.spd) * Math.min(1, dtA * k) + (cfg.energy ? -vyEnergia * ENERGY_K * dtA : 0);
    run.spd = Math.max(SPD_MIN, Math.min(Math.max(run.spd, spdTarget * ENERGY_MAX), s));
  } else run.spd = cfg.energy ? applyEnergy(run.spd, spdTarget, vyEnergia, dtA) : applyDrag(run.spd, spdTarget, dtA);
  // (15/12) ni picando pasa su techo: el A-4 no rompe la barrera ni en picada (no hay fuente que lo diga)
  if (techo) run.spd = Math.min(run.spd, techo);
  // LA VELOCIDAD SOBRE LA DE SIEMPRE (12/12): con ella sube el ESQUIVE (core/esquive.js) — 1 la de siempre, 1,08 la zona 4,
  // ~1,6 con turbo — y la lee la estampita de la fauna de tierra (game.js: pasar despacio)
  { const vS = speedTarget({ t: run.t, rasLevel: run.rasLevel, mult: run.mult, windF: run.windF, boost: false, afterTier: 0 }) * av.spd * velC * avV;
    run.velU = run.spd / Math.max(1, vS); }
  if (regV) {
    const v100 = speedTarget({ t: run.t, rasLevel: run.rasLevel, mult: run.mult, windF: run.windF, boost: false, afterTier: 0 }) * av.spd * velC * avV;
    run.regPerdida = run.spd < v100 * REGULADOR.PERDIDA;
    const R = REGULADOR, u = (run.spd / Math.max(1, v100) - R.PERDIDA) / (R.AUT_LLENO - R.PERDIDA);
    run.regAut = u >= 1 ? Math.min(R.AUT_MAX, 1 + (u - 1) * (1 - R.PERDIDA)) : R.AUT_MIN + (1 - R.AUT_MIN) * Math.max(0, u);
  } else { run.regPerdida = false; run.regAut = 1; }
  // turbulencia: el viento sacude el avión
  let windRock = 0;   // con CONTROL POR ALABEO la rafaga va a las ALAS, no a vx (ver mas abajo)
  if (run.windF < 0.97) {
    if (cfg.control === CTRL_BANK) windRock = (Math.random() - 0.5) * 2.6 * (1 - run.windF) * dt * 4;
    else plane.vx += (Math.random() - 0.5) * 95 * (1 - run.windF) * dt * 4;
    plane.vy += (Math.random() - 0.5) * 70 * (1 - run.windF) * dt * 4;
    run.shake = Math.max(run.shake, (1 - run.windF) * 3.5);
    if (Math.random() < 0.02) boom(0.03, true);
  }
  // LAS RAFAGAS DE COSTADO (`rafagas` de la fase, 23/11 — EL INVINCIBLE: "viento que nos mueva y nos complique el control
  // del avion"): a cualquier altura, un empuje lateral que va y viene (dos senos que se cruzan) y un poco de sube y baja;
  // en los picos, el sacudon
  // EL VIENTO DE COSTADO QUE SE VE (5/12, el autor: "el avion se mueve solo… hay que graficar algun vientito sobre el
  // avion para entender que sucede y que no es un error"): `run.vientoLado` junta lo que te empuja de costado —las
  // rafagas de la fase y el viento de altura—, con su signo (+ hacia la derecha). Lo dibuja render/vientoAvion.js
  let vientoLado = va.k * va.lado;
  // (13/12, el autor: "el viento es insoportable"): EPISODIOS sueltos con calma en el medio, un tope que el control puede y
  // CALMA AL RAS (core/rafagas.js, data/tuning.js RAFAGAS). `run.rafagas` lo lee el altimetro (la franja donde sopla)
  { const raf = fsVal('rafagas', 0);
    if (raf > 0) {
      const r = rafagasPaso(rafSt, dt, raf, plane.y);
      if (cfg.control !== CTRL_BANK) plane.vx += r.ax * dt;
      vientoLado += r.g * 1.3;
      plane.vy += r.ay * dt;
      if (Math.abs(r.g) > RAFAGAS.SACUDE) run.shake = Math.max(run.shake, raf * 1.4 * Math.abs(r.g));
      run.rafagas = { act: r.act, k: r.k, desde: RAFAGAS.RAS.CALMA, lleno: RAFAGAS.RAS.LLENO };
    } else run.rafagas = null; }
  run.vientoLado = vientoLado;
  // (5/12, el autor: "el efecto de viento debe aparecer cuando el avion se mueve sin que yo lo toque, no siempre"): ¿el
  // jugador esta llevando el avion de costado? Con la mano en el costado la deriva es suya y las lineas no salen
  run.vientoManos = Math.abs(inp.stickX || (inp.r - inp.l) || 0) > 0.15;
  // …Y QUE HAY VIENTO, EN TODA LA PANTALLA Y CADA TANTO ("a nivel general en la pantalla cada tanto, combinado con la
  // lluvia y demas temporal"): con empuje de costado, una TANDA de rafagas cruza la pantalla entera para donde sopla
  // (las mismas `gusts` del cielo, pero de arriba abajo); la lluvia se acuesta con el mismo signo (render/rain.js)
  { const f = Math.min(1.3, Math.abs(vientoLado));
    vientoTanda -= dt;
    if (f > 0.5 && vientoTanda <= 0) {
      vientoTanda = 4 + Math.random() * 5;
      const der = vientoLado > 0, n = Math.round(6 + 10 * f);
      for (let i = 0; i < n; i++) gusts.push({ x: der ? -10 - Math.random() * 20 : W + 10 + Math.random() * 20,
        y: 6 + Math.random() * (H * 0.72), v: (der ? -1 : 1) * (240 + Math.random() * 180) * (0.8 + 0.3 * f),
        len: 12 + Math.random() * 20 * f, life: 2.4 });
    } else if (f <= 0.5) vientoTanda = Math.min(vientoTanda, 1.5);
  }
  // …el de altura: sacude (mas en la correntada) y, con CONTROL POR ALABEO, le mueve las alas
  if (va.k > 0.02 || va.shake > 0.05) {
    run.shake = Math.max(run.shake, va.shake);
    if (cfg.control === CTRL_BANK) windRock += (Math.random() - 0.5) * 1.6 * (va.k + va.tormenta * 0.3 + va.pulso) * dt * 4;
  }
  // ráfagas visibles cruzando el cielo
  if (run.windT > 0.8 && Math.random() < (run.windT / 6) * 0.9)
    gusts.push({ x: W + 10, y: 4 + Math.random() * (HOR + 26), v: 260 + Math.random() * 170, len: 10 + Math.random() * 18, life: 2 });
  // (las del viento de altura van PARA DONDE SOPLA: se ve de que lado te empuja; con la correntada callan, que ahi el aire
  // CAE y lo dibuja render/viento.js — 23/12)
  if (va.k > 0.1 && !va.avisa && Math.random() < va.k * 0.7) {
    const der = va.lado >= 0;
    gusts.push({ x: der ? -10 : W + 10, y: 4 + Math.random() * (HOR + 26), v: (der ? -1 : 1) * (200 + Math.random() * 160),
      len: 10 + Math.random() * 18, life: 2 });
  }
  gusts.forEach(g => { g.x -= g.v * dt; if (g.vy) g.y += g.vy * dt; g.life -= dt; });
  prune(gusts, g => g.x > -32 && g.x < W + 32 && g.life > 0);
  // LOS DOS ODOMETROS SE CONGELAN JUNTOS, y el segundo no es un detalle: `run.fuelDist` es lo que
  // decide cuando nace un bidon (spawn.js), asi que dejarlo corriendo haria aparecer uno apenas
  // termina la charla, pagado con metros que el jugador no volo (SPEC_CHARLAS_VUELO §7
  // divergencia 10). El factor de la charla multiplica a los dos.
  //
  // ESTABA ESCRITO EN EL SPEC Y NO EN EL CODIGO. `charla.avance()` existia, resolvia bien y no lo
  // consumia nadie: el fixture miraba el VALOR del gate y nunca su EFECTO, asi que el cable estuvo
  // cortado sin que nada se quejara. Lo que rompia: en M4 el transito del Narwal son seis tramos
  // seguidos con `charla:`, y sin congelar, la primera escena se comia los seis —el odometro cruza
  // los 913 m mientras habla— y las otras cinco no se armaban nunca, porque `charla.armar()` se
  // ignora si ya hay una corriendo. De seis lineas se escuchaba una. Ver §7 divergencia 12.
  // CADA ODOMETRO CON LO QUE LE CORRESPONDE. `run.dist` lleva los dos factores —LA CHANCHA vuela
  // en formacion y el mundo avanza menos; la charla lo congela del todo—, pero `run.fuelDist` solo
  // el de la charla: la divergencia 10 del §7 pide que el odometro del bidon se congele HABLANDO,
  // y nunca dijo nada de la canasta. Meterle `chAvance()` seria cambiarle el ritmo de los bidones
  // a LA CHANCHA de arriba, que no es de este item.
  // (RAS_LIBRE, 15/12) LA CORRIDA RINDE: lo volado con el poder puesto cuenta KM_K hacia el objetivo (y la ruta)
  run.dist += run.spd * dt * chAvance() * cvAvance() * (rasante.corrida() ? RAS_CORRIDA.KM_K : 1);
  run.fuelDist += run.spd * dt * cvAvance();

  // OBJETIVO cumplido. Segun el tipo de meta (ver GOALS):
  //   - con climax (ship): al acercarse al blanco arranca el asalto por pasadas (MOMENTUM)
  //   - sin climax (distance): llegar a la distancia YA cierra la mision
  // EL CLIMAX SE JUEGA UNA SOLA VEZ POR CORRIDA (PLAN_MISION_CINCO_FASES §11: la VUELTA).
  // Los tres `readyToEnter` son `dist >= objetivo`, y `pulso.available()` es literalmente `true`,
  // asi que en una mision que SIGUE volando pasado el buque la condicion nunca se apaga: al
  // volver al pasillo se re-entraba al climax en el mismo cuadro, para siempre. `run.climaxHecho`
  // lo marca al salir, y vale 0 en toda mision que termina en el objetivo — o sea todas las de
  // hoy, que entran por aca exactamente como entraban.
  if (deps.objectiveDist > 0 && !run.climaxHecho) {
    if (deps.needsMomentum) {
      // CLIMAX: con 3D disponible, el asalto VOLADO (arena) — una sola entrada al 100%.
      // Sin three/WebGL o con ?no3d (build web), el momentum clasico de pasadas queda
      // como fallback intacto (decision 4 de PROMPT_MOMENTUM_3D.md).
      // PASADA (SPEC_MODO_PASADA RF-01/RF-14): cual de los dos climax juega la mision es DATO, y
      // llega por `deps.climax`. La transicion no tiene corte — se entra desde acá, en el mismo
      // frame, sin fade y sin pantalla, y el avion se lleva puesta su altura y su velocidad.
      // Igual que el arena, la PASADA necesita three.js: sin 3D queda el momentum de siempre.
      // EL PULSO: el climax de menor costo y el unico SIN 3D — no hay escena que cargar ni
      // transicion que empalmar, porque la prueba pasa delante del buque que ya venias viendo.
      // LA SUELTA (systems/blanco.js): el climax se juega ADENTRO del pasillo — no hay a donde
      // entrar. El buque es un objeto del mundo y quien cierra la mision es su propio sistema.
      if (deps.climax === 'suelta') { /* nada: ver systems/blanco.js */ }
      else if (deps.climax === 'pulso' && pulso.available()) {
        // `climaxDist`: donde se entra, si no es el blanco (el Exocet del Invincible se lanza lejos)
        if (pulso.readyToEnter(run.dist, deps.climaxDist || deps.objectiveDist)) { pulso.enter(true); return 'pulso'; }
      } else if (deps.climax === 'pasada' && pasada.available()) {
        if (pasada.readyToEnter(run.dist, deps.objectiveDist)) { pasada.enter(true); return 'pasada'; }
      } else if (arena.available()) {
        if (arena.readyToEnter(run.dist, deps.objectiveDist)) { arena.enter(); return 'arena'; }
      } else if (momentum.readyToEnter(run.dist, deps.objectiveDist)) { momentum.enter(); return 'momentum'; }
    } else if (run.dist >= deps.objectiveDist) return 'objective';
  }

  // maniobra (control normal — durante una PIRUETA el dueño es movesSystem)
  //
  // EL TONEL es la excepcion y siempre lo fue: mientras rola, el gas SIGUE RESPONDIENDO. Vivia
  // fuera del catalogo, en un bloque propio que corria DESPUES del control y solo pisaba `vx`.
  // Mudado al catalogo (data/moves.js), `mvLegado()` es lo que conserva esa forma: se guarda la
  // rafaga lateral que escribio la maniobra, se vuela el avion como siempre, y se devuelve la
  // rafaga al final. Sin esto, tirar un tonel apagaria el motor durante medio segundo.
  const rollVx = mvLegado() ? plane.vx : null;
  // EL TURBO SACRIFICA REACCION (8/10, TURBO en data/tuning.js): con la poscombustion prendida la
  // respuesta de costado y vertical cae a TURBO.REACCION — cuesta mas arrancar, frenar y cambiar de
  // altura. Entra y sale suave (REAC_RATE); los topes de velocidad no cambian.
  reacT += ((run.boost ? TURBO.REACCION : 1) - reacT) * Math.min(1, dtL * TURBO.REAC_RATE);
  // (REGULADOR, 7/12): los mandos muerden con la velocidad (run.regAut, arriba) — la aceleracion aca, los topes abajo
  // (25/12) con la CONCENTRACION el mando responde un poco antes (TEMPO_MANO); los topes de velocidad no cambian. En GAS NORMAL
  // la vertical queda como siempre (vertLibre): alli el empuje pelea contra la gravedad y no es respuesta sino mas motor
  reac = reacT * (run.regAut || 1) * (run.tempoMano || 1);
  // LA MIRA SE ADELANTA CON EL STICK AL FONDO (2/12, STICK_FONDO): va y vuelve suave; suelto, vuelve al centro.
  // La leen el dibujo de la mira (render/plane.js) y el cañon (abajo)
  { const kM = Math.min(1, dtL * STICK_FONDO.RESP);
    // (9/12, HOTAS: el hat del stick la corre un poco mientras se lo mantiene — core/input.js hatX/hatY)
    run.miraFX = (run.miraFX || 0) + ((inp.fondoX || 0) * STICK_FONDO.MIRA_X + (inp.hatX || 0) * STICK_FONDO.HAT_X - (run.miraFX || 0)) * kM;
    run.miraFY = (run.miraFY || 0) + ((inp.fondoY || 0) * STICK_FONDO.MIRA_Y + (inp.hatY || 0) * STICK_FONDO.HAT_Y - (run.miraFY || 0)) * kM; }
  // LOS DOS STICKS DE COSTADO (REGULADOR, 7/12, el autor: "la logica de los sticks sumados para subir y bajar aplicalo para
  // la derecha e izquierda"): el der (el rolido) en el mismo sentido que el izq estira empuje y tope, como en la altura
  const dirX = Math.sign(inp.stickX || (inp.r - inp.l) || 0);
  const dosX = cfg.vert === 'reg' && dirX && (inp.rollAx || 0) * dirX > CAM_REG.DOS_DESDE ? CAM_REG.DOS_VEL : 1;
  if (run.mv && rollVx === null) { /* la pirueta ya escribio vx/vy */ } else if (pointer.steer) {
    const wx = (pointer.steer.x - W / 2) / (F / PZ) + cam.x;
    const wy = cam.y - (pointer.steer.y - HOR) / (F / PZ);
    plane.vx = Math.max(-30, Math.min(30, (wx - plane.x) * 5 * reac));
    plane.vy = Math.max(-24, Math.min(24, (wy - plane.y) * 5 * reac));
  } else if (cfg.control === CTRL_BANK) {
    // CONTROL POR ALABEO: ←/→ ROLAN y el desplazamiento lateral sale del banqueo (core/physics.js).
    // El viento entra por el mismo lado: en vez de empujar el avion de costado le SACUDE LAS ALAS,
    // que es lo que despues lo mueve. Si no, la rafaga escribia vx y la linea de abajo la borraba.
    run.bankA = bankStep(run.bankA, inp.r - inp.l, dtL * reac) + windRock;
    run.bankA = Math.max(-BANK_MAX, Math.min(BANK_MAX, run.bankA));
    plane.vx = bankVx(run.bankA);
    const G = 22, TH = 55, DIVE = 30;
    // EL ORDEN: el poder manda sobre el aguante. Los dos clavan la altura, pero el poder es una
    // decision explicita del jugador (tecla 6) y ademas le deja el gas para trepar; el aguante,
    // mientras dure, usa el gas de metronomo (ver systems/aguante.js, vertClavado).
    if (rasante.active()) vertRasante(dtL, inp, G, TH, DIVE);
    else if (agu.activo()) agu.vertClavado(dtL, PZ);
    else {
      vertLibre(dtL, G, TH, DIVE);
    }
  } else if (cfg.control === CTRL_MIRA && !geoExterna.on) {
    // LA MIRA MANDA (3/12, data/tuning.js MIRA_MANDA): el stick mueve la MIRA de costado —de a poco a medias, rapido a
    // fondo— y queda donde la dejaste; el avion vira hacia ella con su propia aceleracion. La mira se dibuja y apunta el
    // cañon por run.miraFX (render/plane.js, abajo). La altura, como siempre.
    const RM = rasante.active() && rasante.libre() ? RAS_LIBRE.MANEJO : null;   // (16/12: la corrida, mas suelta)
    const M = RM ? { ...MIRA_MANDA, VEL: RM.MIRA_VEL, TOPE: RM.MIRA_TOPE, ACEL: RM.MIRA_ACEL } : MIRA_MANDA, s = inp.stickX || (inp.r - inp.l);
    if (run.miraX == null) run.miraX = plane.x;
    run.miraX += Math.sign(s) * Math.pow(Math.abs(s), M.CURVA) * M.VEL * dosX * dtL;
    run.miraX = Math.max(plane.x - M.LEJOS * dosX, Math.min(plane.x + M.LEJOS * dosX, run.miraX));
    const quiere = Math.max(-M.TOPE * dosX, Math.min(M.TOPE * dosX, (run.miraX - plane.x) * M.SIGUE));
    const dv = M.ACEL * dosX * reac * (run.latK || 1) * dtL;   // (15/12: run.latK, lo agil de costado de cada avion)
    plane.vx += Math.max(-dv, Math.min(dv, quiere - plane.vx));
    run.miraFX = run.miraX - plane.x;
    const G = 22, TH = 55, DIVE = 30;
    if (rasante.active()) vertRasante(dtL, inp, G, TH, DIVE);
    else if (agu.activo()) agu.vertClavado(dtL, PZ);
    else vertLibre(dtL, G, TH, DIVE);
  } else {
    // (2/12, STICK_FONDO) el stick al fondo empuja un poco mas y deja ir un poco mas rapido de costado
    // (15/12: `run.latK`, data/perfiles.js `lateral` — el A-4B se corre mas rapido de costado)
    const RM = rasante.active() && rasante.libre() ? RAS_LIBRE.MANEJO : null;   // (16/12: la corrida, mas suelta)
    const fx = inp.fondoX || 0, latK = run.latK || 1, topeX = 30 * (RM ? RM.DIR_TOPE : 1) * (1 + STICK_FONDO.VEL * Math.abs(fx)) * (run.regAut || 1) * dosX * latK;
    plane.vx += ((inp.r - inp.l) * 115 * (RM ? RM.DIR_ACEL : 1) + fx * STICK_FONDO.ACEL) * reac * dosX * latK * dtL;
    if (!inp.r && !inp.l) plane.vx *= Math.max(0, 1 - (RM ? RM.DIR_FRENO : 4.5) * reac * dtL);
    plane.vx = Math.max(-topeX, Math.min(topeX, plane.vx));
    // gas: mantener ARRIBA empuja hacia arriba; al soltar, la gravedad gana y el avión cae
    const G = 22, TH = 55, DIVE = 30;
    // EL ORDEN: el poder manda sobre el aguante. Los dos clavan la altura, pero el poder es una
    // decision explicita del jugador (tecla 6) y ademas le deja el gas para trepar; el aguante,
    // mientras dure, usa el gas de metronomo (ver systems/aguante.js, vertClavado).
    if (rasante.active()) vertRasante(dtL, inp, G, TH, DIVE);
    else if (agu.activo()) agu.vertClavado(dtL, PZ);
    else {
      vertLibre(dtL, G, TH, DIVE);
    }
  }
  // LA RAFAGA DEL TONEL, devuelta despues del control (ver `rollVx` arriba). La curva y las
  // estelas de viento viven ahora en `systems/moves.js` como las de cualquier otra pirueta; lo
  // unico que queda aca es el orden: la rafaga manda sobre el vx que acaba de escribir el control.
  // El perfil de colision se sigue encogiendo mientras rola — eso lo dice `tight` en el catalogo.
  run.rollCd = Math.max(0, run.rollCd - dtL);
  // CAYENDO SIN SOSTEN (1/12, el autor: "cuando se le acaba el sosten y empieza a bajar no te das cuenta que estas bajando"):
  // 0..1, cuanto se nota la caida — la leen el dibujo (la trompa abajo y el viento que sube, render/plane.js) y el silbido
  // (systems/audio.js silbidoCaida). Solo en SUAVE (en ESTABLE el sosten es siempre 1) y con nafta: sin nafta es SECO_CAE
  const suaveV = cfg.vert === 'planeo' || cfg.vert === 'planeo_m';
  run.caeSin = (suaveV && (run.sosten ?? 1) <= 0 || cfg.vert === 'reg' && run.regPerdida) && run.fuel > 0 && plane.vy < -0.3 && !run.mv && !rasante.active() && !agu.activo()
    ? Math.min(1, 0.3 + -plane.vy / 12) : 0;
  if (rollVx !== null) plane.vx = rollVx;
  // EL TIRON DE LA BOMBA RASANTE (16/12, RAS_LIBRE.BUQUE): soltada con el poder, el avion trepa solo por encima del buque
  if (run.tironT > 0) {
    run.tironT -= dtL;
    if (plane.y >= RAS_LIBRE.BUQUE.TIRON_ALT) run.tironT = 0;
    else plane.vy += (RAS_LIBRE.BUQUE.TIRON_VY - plane.vy) * Math.min(1, dtL * 8);
  }
  // LA AYUDA DEL RASANTE (25/11, RAS_ASIST): con el poder, lo que se te viene encima te corre de costado
  if (rasante.juego()) { if (!run.rj) rasJuego.entrar(rasante.juntado()); rasJuego.vuela(dt, PZ); }   // (25/12, RAS_JUEGO: el minijuego — vuela solo)
  else if (rasJuego.enPirueta()) rasJuego.gira(dt);   // (la que quedo a medias, hasta quedar derecho)
  else if (rasante.active() && !rasante.libre() && !run.mv) plane.vx = Math.max(-34, Math.min(34, plane.vx + asistRasante() * dt));
  // throttle (palanca de gas): sube al dar gas, baja al soltar — solo indicador visual
  // (23/11, el autor: "usar la de GAS y mostrar el casteo ahi: cuando llega a 100 de gas esa barra se carga"): en SUAVE la
  // palanca la mueve LT (mantener), no ↑ — ↑ ↓ ya son subir y bajar como los costados
  const suave = cfg.vert === 'planeo' || cfg.vert === 'planeo_m';
  const reg = cfg.vert === 'reg';
  const gasOn = run.fuel > 0 && (reg ? !!inp.gasUp : suave ? !!inp.mant : (inp.u || (pointer.steer && plane.vy > 0.5)));
  // (27/11, el autor: "en isla el gas a veces se traba y no se lanza, mantengo apretado y no carga y queda en cero" — era
  // el tanque vacio): pedir gas sin nafta no hace nada, y ahora se avisa — SIN NAFTA sale de atras del reloj del gas (hud.js)
  run.gasSeco = run.fuel <= 0 && !!(reg ? inp.gasUp : suave ? inp.mant : inp.u);
  // (REGULADOR, 7/12): la palanca se queda donde la dejas; RB / SHIFT la suben, LB / TAB la bajan (BARRE_S de punta a punta)
  // (y el stick der. vertical, analogico: `gasAx`; sin nafta no sube)
  if (reg) { const R = REGULADOR, ax = inp.gasAx || 0, axN = ax > 0 && run.fuel <= 0 ? 0 : ax;
    // EL FRENO BAJA EL GAS (7/12, el autor: "cuando hago el freno, el gas deberia bajar automaticamente y una vez que retoma
    // velocidad volver a subir solo hasta donde estaba antes"): frenando, la palanca baja sola hasta FRENO_GAS y se acuerda de
    // donde estaba; al soltar vuelve sola. Sin nafta no sube; con el motor cortado (recalentado), tampoco
    // (12/12, pedido del autor via DEMO: sin escalones fijos, que pueda quedar en 74 o 76): CONTINUA otra vez, como el 7/12;
    // las cuatro zonas de GAS_ZONAS son bandas (velocidad, recarga, turbo desde la TURBO_ZONA), no muescas
    const salto = run.fuel > 0 ? inp.gasRueda || 0 : Math.min(0, inp.gasRueda || 0); inp.gasRueda = 0;   // (22/12: la ruedita)
    pasoMuesca(run, dtL, { sube: gasOn, baja: !!inp.gasDn, eje: axN, salto, barreS: R.BARRE_S, sinSubir: !!run.regCorte });
    const mano = (gasOn ? 1 : 0) - (inp.gasDn ? 1 : 0) + axN + salto;
    if (inp.brake) {
      if (run.regFrenoG == null) run.regFrenoG = run.throttle;
      if (run.throttle > R.FRENO_GAS) run.throttle = Math.max(R.FRENO_GAS, run.throttle - dtL / R.FRENO_BAJA_S);
    } else if (run.regFrenoG != null) {
      if (mano) run.regFrenoG = null;
      else { run.throttle = Math.min(run.regFrenoG, run.throttle + dtL / R.FRENO_VUELVE_S); if (run.throttle >= run.regFrenoG - 1e-4) run.regFrenoG = null; }
    }
    // EL RECALENTAMIENTO (REGULADOR.CALIENTA_S): a fondo calienta, abajo enfria; al tope el motor se corta hasta REARMA
    const fondo = run.throttle >= R.CALIENTA_DESDE;   // (9/12, el autor: "que recaliente desde 90 para arriba")
    run.regCalor = Math.max(0, Math.min(1, (run.regCalor || 0) + (fondo ? dtL / R.CALIENTA_S : -dtL / R.ENFRIA_S)));
    if (run.regCalor >= 1 && !run.regCorte) { run.regCorte = true; beep(140, 0.35, 'sawtooth', 0.07, 60); }
    if (run.regCorte) { run.throttle = 0; if (run.regCalor <= R.REARMA) { run.regCorte = false; beep(660, 0.12, 'square', 0.05); } }
    // (7/12, el autor: "horripilante como informas… debe aparecer en el indicador de gas como cartel que sale desde abajo y el
    // contador no hace falta, que sea como funciona el recalentar de la metralleta pero con mas tiempo"): el aviso lo saca la
    // caja del gas (render/hud.js drawAvisosCaja), como el CAÑON TRABADO
  } else if (suave) run.throttle = Math.max(0, Math.min(1, run.throttle + (gasOn ? dtL / VERT_SOSTEN.AGUJA_SUBE : -dtL / VERT_SOSTEN.AGUJA_BAJA)));   // (pareja: la aguja ES el tiempo que mantenes)
  else run.throttle += ((gasOn ? 1 : 0) - run.throttle) * Math.min(1, dtL * 7);
  if (!reg) { run.regCalor = 0; run.regCorte = false; }
  // COMBUSTIBLE: NO (menú [M]) = tanque infinito, para pruebas.
  // EL MULTIPLICADOR ES DE LA FASE (§3 del plan): crucero x1, rasante y filo x2, descenso x1.3, y
  // la vuelta x0.85 — venis liviano, soltaste las bombas, y el regreso sale mas barato que la ida.
  // Sin fases devuelve 1 y la cuenta es LA MISMA de siempre, hasta el ultimo decimal.
  //
  // EL TURBO AHORA SI SIGUE A LA FASE (23/9): su extra es proporcional al consumo base, asi que en
  // rasante cuesta el doble que en crucero. Antes era un numero fijo "porque el posquemador quema
  // lo suyo"; con el turbo proporcional que pidio el autor, lo que se paga es la resistencia, y
  // abajo el aire es mas denso.
  // …Y LA ESCALA DE LA MISION (`cfg.fuelScale`, 1 = la de siempre). El modelo de nafta esta
  // calibrado contra pasillos de MEDIO MINUTO: 100 de tanque a 3.2 %/s son 31 segundos de vuelo.
  // Una mision de cinco minutos (las cinco fases) se queda seca en el primer tramo, y eso no es
  // dificultad — es una unidad que no escala. La escala corre el RELOJ, no la dramaturgia: los
  // multiplicadores de fase siguen diciendo lo mismo (el rasante cuesta el doble que el crucero),
  // solo que medidos contra un vuelo que dura diez veces mas.
  //
  // …Y LA CHARLA LA CONGELA (`CHV_FUEL_FREEZE`, SPEC_CHARLAS_VUELO). La perilla estaba declarada y
  // no la leia nadie — el mismo cable cortado que tuvieron los odometros de arriba. Medido en M1
  // con COMBUSTIBLE: SI: las tres charlas del arranque duran ~45 s y el tanque son 31, asi que el
  // avion se secaba a los 265 m sin haber volado nada.
  //
  // EL TURBO CUESTA LO QUE ACELERA (PLAN_NAFTA_ALCANCE §6.6, en TODAS las misiones). Era un +4.2 %/s
  // fijo, diera lo que diera; ahora el extra es el consumo de la fase por (r³ − 1): r² porque cada
  // km sale mas caro, y otra r porque se recorren mas km por segundo. Con el turbo de siempre
  // (r 1.5) son ~+7.6 %/s en crucero, y mas con el after apilado — porque da mas.
  //
  // CON `ruta` LA NAFTA ES OTRA CUENTA (systems/nafta.js): km de tanque segun la carga, gastados por
  // km recorrido segun la zona de altura, lo que cuelga y el turbo. Los km de este cuadro son los
  // metros del odometro por lo que vale un metro aca (el crucero comprimido vale mucho mas). Que
  // pasa cuando se seca lo decide game.js (`sinCombustible`): relevo o eyeccion.
  //
  // …Y SOSTENER EL RASANTE TE COBRA EL VUELO NORMAL (RAS_GASTO_F, 26/9): el estado o su poder. En
  // las dos cuentas: con ruta baja el factor de altura, sin ruta baja el multiplicador de la fase.
  const ras = run.aguante === 1 || rasante.active();
  // (REGULADOR, 7/12, el autor: "mas nivel de gas puesto, mas combustible; y turbo multiplica gasto"): el gasto va con la
  // palanca (GASTO0 en ralenti, entero a fondo); el turbo ya lo multiplica (turboR)
  const gasK = cfg.vert === 'reg' ? REGULADOR.GASTO0 + (1 - REGULADOR.GASTO0) * Math.max(0, Math.min(1, run.throttle || 0)) : 1;
  if (naftaSys.activo()) {
    if (cfg.fuelOn) {
      const km = run.spd * dt * chAvance() * cvAvance() * kmPorM() * (run.gastoK || 1) * gasK;   // (gastoK: la Chancha al rojo)
      naftaSys.step(km / NAFTA_DURA, plane.y, colgado, turboR, ras);   // (2/12: dura el doble)
    }
  } else if (cfg.fuelOn) {
    const fase = fsVal('nafta', 1);
    const base = FUEL_RATE * (ras ? Math.min(fase, RAS_GASTO_F) : fase) * gasK;
    // (28/11, el autor: "el triple de hoy"): en el tutorial el extra del turbo se multiplica por `cfg.turboGastoX` (game.js)
    const extraT = run.boost ? extraTurboPorSeg(base, turboR) * (cfg.turboGastoX || 1) : 0;
    run.fuel -= (base + extraT) * (cfg.fuelScale || 1) * dt / NAFTA_DURA   // (2/12: dura el doble)
      * (CHV_FUEL_FREEZE ? cvAvance() : 1) * naftaSys.escalaGasto();
    // LA NAFTA IDEAL de los numerales (16/12, CICLO, el relevo la hereda — game.js relevoDesde): crucero normal —el gas del
    // despegue, REGULADOR.ARRANCA, sin turbo ni el alivio del rasante—, con la misma fase y escalas que la del lider
    if (run.fuelIdeal != null) {
      const gasI = cfg.vert === 'reg' ? REGULADOR.GASTO0 + (1 - REGULADOR.GASTO0) * REGULADOR.ARRANCA : 1;
      // (16/12, "siempre llegan"): un tramo ideal gasta a lo sumo CH_MODO.CICLO_IDEAL_TRAMO —el escape largo o la ida lenta del
      // lider no cuentan— y nunca baja de 1 %: el numeral ideal llega siempre a la chancha que toca
      const d = Math.min(FUEL_RATE * fase * gasI * (cfg.fuelScale || 1) * dt / NAFTA_DURA * (CHV_FUEL_FREEZE ? cvAvance() : 1),   // (sin escalaGasto: no solto sus tanques)
        Math.max(0, CH_MODO.CICLO_IDEAL_TRAMO - (run.idealTramo || 0)));
      run.idealTramo = (run.idealTramo || 0) + d;
      run.fuelIdeal = Math.max(1, run.fuelIdeal - d);
    }
    // …y el % pasa al tanque (externos primero): asi quemarlos aliviana, como con ruta (30/9)
    naftaSys.sincronizar();
  }
  if (run.fuel <= 0) run.fuel = 0;
  // LA NAFTA DECORATIVA (26/11, el autor, el Rescate del Belgrano: "el combustible debe alcanzar y sobrar para toda la
  // mision, es meramente decorativo"): con `cfg.naftaPiso` la aguja baja, pero nunca por debajo del piso
  // (…salvo EN LA BUSQUEDA del mar abierto, donde la nafta se acaba —es el reloj— y en la vuelta, que queda con lo que
  // sobro: `run.naftaVuelta`, game.js terminarBusqueda)
  { const piso = run.bengalaHumo ? 0 : run.naftaVuelta != null ? Math.min(cfg.naftaPiso || 0, run.naftaVuelta) : cfg.naftaPiso;
    if (piso && run.fuel < piso) run.fuel = piso; }
  // ---- LA CAMA DE VUELO (systems/vuelo.js): integrar, topes, camara y actitudes con peso. Estas
  // lineas VIVIAN ACA; se mudaron enteras para poder correrlas tambien en una cinematica, donde el
  // avion se quedaba quieto y la camara clavada (PLAN_CINE_PESO §0). El pasillo no cambia: es la
  // misma cuenta, en el mismo orden, con los mismos numeros — lo custodia `npm run feel`.
  //
  // La INTENCION sigue siendo de aca: el alabeo mezcla la palanca con la velocidad real (anticipa
  // y asienta) y el cabeceo pide que la tecla se mantenga un instante, para que los toques rapidos
  // de gas no sacudan la trompa. Lo que la cama aporta es el PESO con que se llega a eso.
  let bankTgt = 0, pitchTgt = 0;
  if (!run.mv) {
    // Con CONTROL POR ALABEO no hay nada que inferir: el angulo ES el estado del avion, y el
    // sprite tiene que mostrar ESE y no una mezcla de intencion y velocidad. Se normaliza contra
    // BANK_MAX, que es justo el alabeo pleno de la hoja horneada (±60°), asi que bank ±1 = tope.
    const steerV = cfg.control === CTRL_BANK ? run.bankA / BANK_MAX
      : pointer.steer || cfg.control === CTRL_MIRA ? plane.vx / 26
        : ((inp.r - inp.l) * 0.9 + (plane.vx / 30) * 0.35);
    // con CONTROL DIRECTO el alabeo es solo la pose: topa en ALABEO_DIRECTO (el del jink, core/horizon.js)
    bankTgt = Math.max(-1, Math.min(1, steerV)) * (cfg.control === CTRL_BANK ? 1 : ALABEO_DIRECTO);
    const vin = inp.u - (agu.enPiso(PZ) ? 0 : inp.d) || (run.gasSube ? 1 : 0);   // -1 pica / 0 / +1 trepa (3/12: el gas a fondo trepa como ↑)
    run.pitchHold = vin !== 0 ? run.pitchHold + dtL : 0;
    // (en ESTABLE y SUAVE la trompa sigue el ARRANQUE del stick: VERT_STICK.POSE_*)
    pitchTgt = cfg.vert !== 'gas' ? pitchTarget(vin, run.pitchHold, plane.vy, VERT_STICK.POSE_DEMORA, VERT_STICK.POSE_RAMPA)
      : pitchTarget(vin, run.pitchHold, plane.vy);
  }
  const panMano = inp.camAx || (inp.camD + inp.rise) - (inp.camU + (inp.apunta ? 0 : inp.sink));   // [F] apuntando no mueve la camara
  stepVuelo(dt, {
    bank: bankTgt, pitch: pitchTgt, boost: run.boost,
    pan: cfg.vert === 'reg' ? panRegulador(dtL, panMano) : panMano,
    // LA CAMARA DEL PODER RASANTE (RF-04). `cam()` devuelve null cuando el poder no esta puesto,
    // y ahi la cama de vuelo usa el encuadre de siempre — que es lo que hace que `feel` de
    // identico con el poder apagado.
    ras: rasante.cam(),
    // EL ZIGZAG (PLAN_PASILLO_ZIGZAG Z2). Los dos valen 0 con el pasillo recto, que es lo que
    // hace que `npm run feel` de identico — la misma mecanica que `ras`, que devuelve null.
    // (26/11, "en ISLA se me trabo el avion girando en circulos"): en las islas lo de costado se vuelve RUMBO
    // (islas.js `pide`), asi que el empuje lateral sostenido del viento de altura lo hacia virar sin fin — alla no corre
    deriva: zigzag.derivaZigzag() + (geoExterna.on ? 0 : va.deriva + va.temX),
    // …y la vertical del viento de altura: la correntada que hunde y el temblor (0 abajo del carril)
    vyViento: va.temY - va.hunde,
    // …y EL DERRAPE afloja el seguimiento lateral para que el cruce se vea (systems/moves.js)
    lead: zigzag.leadZigzag() + derrapeLead() + (geoExterna.on ? (run.islasLead || 0) : 0),   // (2/12: en las islas, el viraje corre al avion)
    // EL CALLEJON CORRE EL TOPE hasta la roca: sin esto el avion se frena en FLY_X, que esta
    // MAS ADENTRO que la cara de la ladera, y la pared no se puede chocar (medido: el avion
    // clavado en 38 con la roca empezando en 42). Null sin paredes.
    limX: (paredCfg() ? paredCfg().x : 0) || undefined,
  });

  // PUNTAJE POR ALTITUD Y EL AGUANTE (12/9). La escalera de cuatro escalones que subia sola —un
  // x5 mas cada dos segundos, sin hacer nada mas que no trepar— se fue: ahora `run.streak` es la
  // CARGA de PERFECTO y al llenarse abre el estado RASANTE, que hay que sostener a pulso de gas
  // (core/aguante.js). El escalon que ve la fisica sale de los aciertos, asi que `speedTarget`
  // sigue recibiendo un 0..4 y su curva no se toca.
  const alt = plane.y;
  run.mult = multOf(alt);
  // EL X10 TERMINA EN `BANDA_ALT` PERO PERFECTO LLEGA MAS ARRIBA (15/9, pedido del autor): son dos
  // techos distintos y esta es la primera vez que no coinciden. `run.mult` ya salio de la banda,
  // arriba; lo que sigue —la carga y el sosten del estado— usa el suyo.
  const enPerfecto = alt <= PERF_ALT || agu.saltando();   // (25/12: la ola que se salta sola no corta la racha)
  // …PERO LA BANDA SOLO CUENTA SI LA ESTAS VOLANDO VOS (13/9). Con el flow puesto el avion se
  // queda al ras SOLO —el resorte lo asienta en 2,4—, asi que `enBanda` seria verdadero gratis:
  // medido, el PERFECTO se cargaba entero y el estado se abria a los seis segundos CON EL PODER
  // TODAVIA CORRIENDO. O sea las dos cosas a la vez, que es justo lo que no puede pasar, y encima
  // pagando una racha que el jugador no volo. Es el mismo "darse cuerda a si mismo" que el poder ya
  // tenia prohibido para si mismo, en otro lugar.
  // SIN PODERES (`cfg.poderes === false`, hoy el tutorial) la racha no se carga nunca: sin carga no
  // hay estado RASANTE, sin estado no hay flow. Se corta en el origen y todo lo de abajo cae solo.
  // (11/12: encarando el buque no — BL_BLANCO.VEDA_RAS_M; `deps.vedaRas` lo mide game.js)
  const veda = !!deps.vedaRas;
  run.vedaRas = veda;   // (17/12: el cartelito de PERFECTO dice POR QUE no carga — render/hud.js)
  // (16/12, RAS_LIBRE.BUQUE, el autor via DEMO aprobo la propuesta (b)): la CORRIDA ya puesta NO se apaga encarando el buque —
  // te lleva hasta la suelta y el tiron te saca por encima (game.js); la veda sigue sin dejar CARGAR el poder ahi
  if (veda && rasante.juego()) finJuego();   // (el minijuego devuelve el mando antes del buque)
  else if (veda && rasante.active() && !rasante.libre()) rasante.toggle();
  const bandaAMano = cfg.poderes !== false && enPerfecto && !rasante.active() && !run.exoPil && !veda;   // (5/12: el Exocet no carga RASANTE)
  if (bandaAMano) { run.streak = Math.min(AGU.CARGA, run.streak + dt); run.graceT = 0.45; }
  else if (run.graceT > 0 && enPerfecto) run.graceT -= dt;
  else { run.streak = 0; run.rasLevel = 0; }
  const zAntes = { f: run.aguF, sec: run.aguSec, w: ancho(run.aguN) * (run.aguAncho || 1) };   // (la zona que se toco, antes de que se corra)
  const sigAgu = agu.tickAguante(dt, bandaAMano);
  // (2/12) la luz del toque: verde el acierto, rojo el error (la dibuja game.js)
  if (sigAgu === 'entra' || sigAgu === 'acierta') run.rasLuz = { t: run.t, ok: true, n: sigAgu === 'entra' ? 0 : 1, ...zAntes };
  else if (sigAgu === 'castigo' || sigAgu === 'falla') run.rasLuz = { t: run.t, ok: false, ...zAntes };
  if (sigAgu === 'entra' || sigAgu === 'acierta') {
    run.rasLevel = agu.nivelAguante();
    stats.bestRas = Math.max(stats.bestRas, run.rasLevel);   // mejor escalon alcanzado
    // EL SONIDO SUBE CON EL ESCALON, como antes; el cartel del centro no vuelve — la palabra
    // RASANTE al lado del avion ES el anuncio, y el playtest ya saco tres carteles de ahi.
    beep(500 + run.rasLevel * 180, 0.14, 'square', 0.06, 750 + run.rasLevel * 180);
    // UN ACIERTO NO ES UN EVENTO: son tres o cuatro por segundo. El festejo de antes —sacudon de
    // 0,5 y cinco lineas de velocidad— estaba calibrado para un escalon cada DOS segundos, y
    // repetido a este ritmo el juego convulsiona. Queda un roce, y la oleada se reserva para la
    // ENTRADA, que sigue pasando una sola vez.
    run.shake = Math.min(6, run.shake + (sigAgu === 'entra' ? 1.4 : 0.12));
    // "+1s": EL ACIERTO DICE QUE COMPRO. La barra de concentracion se llena de a poco y a 24 px no
    // se ve avanzar un doceavo; el numero, en cambio, dice exactamente lo que acabas de ganar. Va
    // pegado al cartelito —25 px de diseño a la derecha del avion, o sea 25·U en mundo— porque el
    // premio tiene que estar donde esta la cosa que crecio, no en el tablero. Mismo criterio que el
    // "+75" del esquive, que sale donde casi te toca.
    // (27/11, el autor: "llenemos la palabra RASANTE como antes y que sean esa cantidad de segundos"): el +1s vuelve a
    // decir la verdad — cada acierto prende una letra y es un segundo de poder (ver el lanzar, abajo)
    // (…y el +1s sale recien con la palabra completa: antes, cada acierto prende su letra)
    if (sigAgu === 'acierta' && (run.aguN | 0) > AGU.CONC_MIN) {
      const pp = proj(plane.x, plane.y, PZ);
      popup(pp.x + 25 * 1.5, pp.y - 26, '+1s', P.foam);
    }
    if (sigAgu === 'entra') for (let i = 0; i < 14; i++) {
      const a = Math.random() * 6.283;
      streaks.push({ a, r: 24 + Math.random() * 16, v: 280 + Math.random() * 180, life: 0.5 });
    }
  } else if (sigAgu === 'castigo') {
    // TOCO AFUERA DEL AZUL: no se cae, pero se le quemo reloj. Un chasquido corto y seco, bien
    // distinto del grave de la falla: tiene que decir "erraste" sin sonar a final.
    beep(190, 0.06, 'square', 0.05, 150);
    run.shake = Math.min(6, run.shake + 0.12);
  } else if (sigAgu === 'falla') {
    run.rasLevel = 0;
    beep(240, 0.16, 'square', 0.05, 90);                     // grave y hacia abajo: se cayo
    run.shake = Math.min(6, run.shake + 1.1);
  } else if (sigAgu === 'sale' || sigAgu === 'lleno') {
    run.rasLevel = 0;
    beep(420, 0.09, 'square', 0.04, 300);
  }
  // EL FLOW SE DISPARA SOLO, con los segundos que la racha junto. Al flow no se entra por decision:
  // te concentras lo suficiente y te agarra. Por eso esto no mira ninguna tecla — mira la bandeja
  // que el estado dejo servida al cerrarse, y la bandeja se llena igual si te caiste, si te fuiste
  // o si llegaste al tope. Perder la precision deja de ser solo castigo: es tambien la puerta.
  const flowSeg = veda ? (agu.tomarFlow(), 0) : agu.tomarFlow();   // (en la veda el estado se corta sin servir el poder)
  // (sin PODERES —la etapa 1 del tutorial— el flow no se dispara: "active RASANTE y no se entendio que era", 18/11)
  // (25/11: la ULTI dura RAS_ASIST.DUR fijos — "que dure menos"; antes, SEG_ACIERTO s por acierto)
  // (27/11: dura los SEGUNDOS JUNTADOS —un acierto, un segundo, las letras de RASANTE— y no RAS_ASIST.DUR fijos)
  if (flowSeg > 0 && cfg.poderes !== false && !run.exoPil) rasante.lanzar(flowSeg);
  if (rasante.juego()) pasoJuego(dt);
  else if (run.rj) finJuego();   // (se corto a mano, o llego al tope)
  run.multShow = agu.activo() ? agu.multAguante() : run.rj ? Math.max(run.mult, multAgu(run.rj.ac)) : run.mult;
  // (en VIENTOS DEL ATLANTICO no: sus puntos los lleva systems/puntosVientos.js, rubro por rubro — `run.puntosVientos`)
  const pasivo = run.puntosVientos ? 0 : (run.boost ? 2 : 1) * 12 * run.multShow * dt;
  run.ptsPasivo = (run.ptsPasivo || 0) + pasivo;   // (9/12: el bono de TURBO de game.js no lo cuenta)
  run.score += pasivo;
  // superficie LETAL: tocar el suelo (o el agua) = explotar. Sobre tierra hay que volar en la banda
  // baja y arriesgada (arriba del suelo, pero bajo para clipear/matar soldados con el pase rasante).
  const overRunway = cfg.start !== 'air' && run.dist + PZ < cfg.coast;
  let groundY, deathMsg;
  // en COSTA el suelo depende del LADO: tierra a la izquierda de SHORE_X, mar a la derecha
  const onDirt = esTierraEn(plane.x, run.dist + PZ);
  // 0.5 sigue siendo el margen de siempre sobre la superficie; lo que cambio es que la superficie
  // ya no es una constante. Se muestrea BAJO EL AVION (su x, su profundidad de juego) — no bajo la
  // camara: la loma tiene lados, y de eso se trata.
  if (onDirt) { groundY = alturaSuelo(plane.x, run.dist + PZ) + 0.5; deathMsg = 'death_land'; }
  else if (overRunway) { groundY = (cfg.cliff ? PORT_H : 0) + 0.9; deathMsg = 'death_land'; }
  else { groundY = waveNow(); deathMsg = 'death_sea'; }
  // TOCAR LA SUPERFICIE: ya no es muerte instantanea. El avion ROZA y tambalea (perdes control:
  // sacudon, guiñada, chispas) y tenes que sacarlo. El reloj de gracia se agota MUCHO mas rapido
  // cuanto mas rapido vas — a fondo con turbo casi no hay margen. Si se agota, ahi si morís.
  // HISTERESIS: se ENTRA al roce tocando la superficie (y <= groundY), pero una vez adentro el
  // avion se sostiene un poco mas arriba (SCRAPE_LIFT) y sigue rozando hasta que trepás y salís
  // de la banda. Sin esto, sostenerlo mas alto hacia que la condicion fallara al frame siguiente
  // y el roce se cancelaba solo.
  const scrapeY = groundY + SCRAPE_LIFT;
  // EL COLCHON (SPEC_PODER_RASANTE RF-02): con el poder puesto, el AGUA PLANA deja de castigar —
  // `run.scrapeT` no crece y el roce no mata. Es perdon por MICRO-ERROR DE ALTURA, que es
  // exactamente el impuesto que el resto del juego te cobra por volar donde el poder te invita a
  // volar; sin esto, el poder te llevaria al ras y el ras te mataria.
  //
  // Y NO ES INVULNERABILIDAD (§6.2). Lo que sigue matando igual, y no pasa por aca:
  //   · LA CARA DE UNA OLA — vive en systems/collision.js, que este bloque no toca. Rozar la
  //     cresta tambien sigue costando margen alla: el poder perdona la altura, no clipear olas.
  //   · todo obstaculo y todo fuego enemigo — sus propias colisiones, intactas.
  //   · EL SUELO. El colchon es del AGUA y solo del agua: sobre tierra el roce es el de siempre.
  //     El spec dice "el agua plana" y no menciona la tierra, y ampliarlo por simetria seria
  //     inventar alcance — anotado en §8.
  // LA LADERA DEL CALLEJON (zigzag Z3). Se evalua con la MISMA funcion que la dibuja
  // (core/zigzag.js), que es la regla del repo desde el mar y la turba: lo que ves es lo que te
  // mata. El PIE cobra antes que la cara —la roca no es un vidrio vertical— y por encima de la
  // cresta se pasa: trepar para saltar el cerro es una salida legitima, y cara, porque arriba te
  // carga el radar.
  //
  // `mata: false` la vuelve un TOPE duro en vez de una muerte: el avion no puede pasar y roza.
  // Es lo que usa el preset SUAVE del menu, para poder mirar el carril sin morirse.
  // LA BARRERA (zigzag Z8): el callejon cerrado de lado a lado. La `x` no entra en la cuenta — de
  // eso se trata. Va ANTES de la ladera porque es mas fuerte: adentro de una barrera no importa
  // donde estes de costado, ya chocaste.
  if (enBarrera(plane.x, plane.y, run.dist + PZ)) return { death: 'death_barrera' };
  // LA CARA DE UNA ISLA (PLAN_GEOGRAFIA G4). El roce de abajo LEVANTA al avion al piso y lo deja
  // rozando — que es lo justo contra una loma que sube despacio, y absurdo contra un farallon: el
  // avion treparia la pared de catorce metros en un cuadro y seguiria rozando arriba. Si el suelo
  // quedo mas de GEO_ISLA_IMPACTO por ENCIMA del avion, no es un roce: se choco la roca. Solo sobre
  // una isla — ninguna loma de la turba sube eso en un cuadro, y sin geografia ni se pregunta.
  if (onDirt && geoActiva() && plane.y < groundY - GEO_ISLA_IMPACTO && islaEn(run.dist + PZ)) return { death: 'death_land' };
  const golpePared = enPared(plane.x, plane.y, run.dist + PZ, ZZ_PARED_TALUD, ZZ_PARED_LIBRE);
  if (golpePared) {
    const p = paredCfg();
    if (p && p.mata) return { death: 'death_pared' };
    // TOPE: se lo frena contra el borde, como el tope del carril de siempre (FLY_X).
    //
    // Y EL BORDE ES LA CARA REAL, no la base constante. Antes se DETECTABA con `paredCara` —la
    // cara de verdad, con su punta, su ondulacion y su retiro por altura— y se REPOSICIONABA con
    // `p.x - TALUD`, una constante que esta siempre igual o MAS AFUERA. O sea que al topar se
    // empujaba al avion de vuelta ADENTRO de la roca, `enPared` volvia a cobrar al cuadro
    // siguiente, y el lazo se cerraba: plane.x pisado cada cuadro (control lateral perdido) con la
    // vibracion y el sacudon prendidos, hasta que la geometria retrocedia sola.
    //
    // Medido con el preset SUAVE —que es una fila normal del menu, no una sonda—: el borde real
    // baja hasta 14.7 contra el 48 de la constante, y en el 21.9% del recorrido la posicion de
    // rebote seguia estando adentro de la roca. Ni siquiera hace falta una punta: la ondulacion
    // sola ya alcanza.
    //
    // El epsilon existe porque `enPared` compara con `>=`: hay que quedar ESTRICTAMENTE afuera o
    // el cuadro siguiente vuelve a cobrar. 0.05 no se ve.
    const borde = paredCara(run.dist + PZ, golpePared, plane.y) - ZZ_PARED_TALUD;
    plane.x = golpePared * (borde - 0.05);
    if (golpePared > 0 ? plane.vx > 0 : plane.vx < 0) plane.vx = 0;
    run.scrapeVib = 1;
    run.shake = Math.min(7, run.shake + 18 * dt);
  }

  // (…y el estado RASANTE tambien, 8/10: mantener rasante no te puede ahogar por las olas del agua)
  const colchon = (rasante.active() || run.aguante === 1) && deathMsg === 'death_sea';
  // LAS ISLAS NO TIENEN ROCE (core/geografia.js `geoExterna.sinRoce`): el piso que sostiene al avion lo subia y
  // lo bajaba solo con las olas y el relieve. Alla tocar la superficie es chocar. (Fuera de las islas, nada cambia.)
  // …SOLO EN TIERRA (20/11, el autor: "el daño de tocar el agua que sea el mismo que pasillo, apenas toco explota"):
  // en el agua de las islas rige el roce del pasillo de siempre, con su margen y su daño.
  if (geoExterna.on && geoExterna.sinRoce && !colchon && deathMsg !== 'death_sea' && plane.y <= groundY) return { death: deathMsg };
  // EL EXOCET ES ROZAOLAS (5/12, el autor: "el exocet cuando yo lo lanzo debe ser indestructible y RASANTE marcar el
  // agua"): volandolo vos (`run.exoPil`), el agua no lo choca ni lo frena — es su piso. Se apoya EXO_PIL.PISO arriba de
  // la superficie, sin roce ni sacudon, y la estela de abajo (estelaVuelo) lo marca en el agua. La tierra sigue chocandolo
  // (el roce que traia el SE al soltar tambien se borra: con su histeresis, el misil seguia "rozando" y muriendo cada cuadro)
  if (run.exoPil && deathMsg === 'death_sea') {
    run.scrapeT = 0; run.scrapeVib = 0;
    if (plane.y <= groundY + EXO_PIL.PISO) { plane.y = groundY + EXO_PIL.PISO; if (plane.vy < 0) plane.vy = 0; }
  } else if (!colchon && plane.y <= (run.scrapeT > 0 ? scrapeY + 0.2 : groundY)) {
    // EL AGUA PERDONA MAS EN UN FILO (§11.1). El tramo es de SIGILO: lo que tiene que matarte es
    // que te vean, no un panzazo. Sin esto el agua se comia casi todas las muertes del filo —el
    // playtest no llego nunca a descubrir para que era el tramo— porque a 150 m/s el margen son
    // 0.64 s y el techo te empuja justo ahi. Fuera de un filo el multiplicador es 1 y la cuenta es
    // exactamente la de siempre, que es lo que `npm run feel` custodia.
    // (CONOCER EL TERRENO, 18/10: sobre tierra el margen dura mas — `run.terrenoK`, modos sueltos)
    const lim = scrapeLimit(run.spd, run.boost) * fsVal('agua', 1) * (deathMsg === 'death_land' ? run.terrenoK || 1 : 1);
    run.scrapeT += dt;
    vibraAgua(0, lim > 0 ? run.scrapeT / lim : 1);   // EL MANDO: pulsos, mas fuertes cuanto mas gastado el margen
    // CON CHAPA (INTEGRIDAD / VISUAL, desde el 11/9) agotar el margen ya no mata: el roce gasta el
    // ESCUDO y despues la chapa (systems/damage.js, `roce`), y se cae recien sin chapa. El reloj se
    // topa en el margen y queda para lo otro que hace: la histeresis de la banda, dos lineas arriba.
    // En ESCUADRON, la cuenta de siempre, que es la que custodia `npm run feel`.
    if (dmg.shown()) {
      run.scrapeT = Math.min(run.scrapeT, lim);
      if (dmg.roce(dt, lim)) return { death: deathMsg };
    } else if (run.scrapeT >= lim) return { death: deathMsg };          // se agoto el margen
    // PISO, no altura fija: no se hunde, no salta solo, pero SI podes trepar dando gas.
    // (con "plane.y = scrapeY" quedaba clavado: vy acumulaba empuje sin mover el avion y
    //  salias catapultado un segundo despues, o te morias antes de lograrlo)
    if (plane.y < scrapeY) plane.y = scrapeY;
    if (plane.vy < 0) plane.vy = 0;
    plane.vy += (Math.random() - 0.5) * 26 * dt;                       // tambaleo vertical
    run.scrapeVib = 1;                                                     // el AVION vibra (ver drawPlaneSprite)
    plane.vx += (Math.random() - 0.5) * 140 * dt;                      // guiñada erratica
    run.spd = Math.max(34, run.spd - run.spd * 1.1 * dt);                          // el roce FRENA
    run.shake = Math.min(7, run.shake + 26 * dt);
    run.streak = 0; run.rasLevel = 0; run.afterT = 0; run.afterTier = 0;               // se corta la racha
    agu.resetAguante();                                                                // …y el aguante: rozar es fallar
    // chispas / rocio del roce
    const sp = proj(plane.x, groundY, PZ);
    for (let i = 0; i < 3; i++) parts.push({
      x: sp.x + (Math.random() - 0.5) * 14, y: sp.y, vx: (Math.random() - 0.5) * 90,
      vy: -30 - Math.random() * 70, life: 0.35,
      c: (geoActiva() || geoExterna.on ? onDirt : cfg.terrain === 'land') ? P.accent : P.crest, r: 1.4
    });
    // (23/12, el autor: una rafaga entera y no una por cuadro: volvia a empezar ~30 veces en un tercio de segundo)
    if (!sfxCada('waveFly', 2.5)) beep(90 + Math.random() * 60, 0.05, 'sawtooth', 0.05);
    // (el aviso "! SUBI !" lo dibuja el HUD mientras run.scrapeVib este alto: es un estado
    //  persistente, no un evento — antes se disparaba como popup ~30 veces por segundo)
  } else {
    // Con el COLCHON puesto se cae siempre por aca, y esta bien que asi sea: el margen de roce se
    // RECUPERA durante el poder al ritmo de siempre. No se regala entero de golpe — el poder no
    // cura, deja de cobrar.
    run.scrapeT = Math.max(0, run.scrapeT - dt * SCRAPE_RECOVER);   // salir descuenta, pero no borra
    run.scrapeVib = Math.max(0, run.scrapeVib - dt * 6);            // la vibracion se apaga al salir
    if (!colchon) vibraAgua(plane.y - groundY, -1);                // EL MANDO: el zumbido del rasante, al bajar crece
  }

  // EL AGUA QUE LEVANTAS (estela + rocio): vive en la cama de vuelo desde que una cinematica
  // necesito lo mismo — volar rasante sin agua que reaccione no se lee como rasante. Es el MISMO
  // codigo en el MISMO lugar del cuadro; lo custodia `npm run feel`.
  // `ras` para que el rocio sepa inclinar el eje: con el poder puesto el avion se dibuja con otra
  // hoja, que lo muestra desde el costado, y el agua tiene que acompanar esa figura.
  estelaVuelo(dt, { alt, pista: overRunway, tierra: onDirt, ras: rasante.active() });
  run.sobreAgua = !overRunway && !onDirt;   // (la sal del parabrisas: systems/salitre.js, lo pasa game.js)

  // radar
  // EL TECHO LO PONE LA FASE (EL FILO, §11.1), y sin fases es RADAR_ALT como siempre. Esta linea
  // ES la mecanica entera del tramo de concentracion: no hay codigo nuevo, hay un umbral que se
  // acerca al agua. Entre el mar —que ya cobra con SCRAPE_*— y este techo queda una banda que hay
  // que SOSTENER con el bob, el viento y el oleaje encima. Es la RENDIJA que tuning.js viene
  // describiendo desde la niebla, con la perilla que le faltaba (ROADMAP #27).
  //
  // EL RADAR POR VOZ (`cfg.radar === 'voz'`, hoy el tutorial): no carga la barra y no dispara nada.
  // Lo unico que hace es ANOTAR si el avion esta donde lo verian; quien habla es el orquestador,
  // que es el que sabe de personajes (los sistemas no llaman hacia arriba).
  // (LAS ISLAS: solo adentro de la zona de un radar britanico — data/islas_teatro.js RADARES; afuera no te ve nadie)
  run.radarVisto = alt > techoRadar(RADAR_ALT) && !sinRadarArriba(RADAR_ALT) && !islasSinRadar() && (!islasEnPasillo() || islasZonaGb()) && !(blanco.on && blanco.hundido);   // (las islas sin radar: nadie te avisa)
  // (LAS ISLAS con el radar apagado: lo mismo que el radar por voz, no carga nada — systems/islas)
  // (y SIN RADAR, `cfg.radar === 'off'`: el tablero ya lo escondia, pero la barra cargaba igual — EL RESCATE DEL BELGRANO)
  if (cfg.radar === 'voz' || cfg.radar === 'off' || islasSinRadar()) run.detection = 0;
  else {
    // (en los modos sueltos la barra tarda lo que diga la dificultad de la corrida: `cfg.detCargaS`, game.js)
    // (GUERRA ELECTRONICA: carga mas lento, `run.detK`; EL TRACKER: al ras se vacia mas rapido, `run.trackerK`)
    // (EL 909 DEL BUQUE, PLAN_DEFENSAS_BUQUE: cerca de un buque con su Sea Dart apagado, no carga — `radarBuque`)
    // (LA CHANCHA FRENA EL MUNDO, 29/11 — CH_SIEMPRE.FRENA, game.js `run.chanchaFrena`: mientras viene y en la cita la barra
    // no carga, y no sale ninguna oleada nueva de Sea Dart)
    // (RAS_LIBRE, 15/12) EN LA CORRIDA EL RADAR NO TE VE: la barra solo baja (tu propio radar prendido te sigue delatando)
    if (rasante.corrida()) run.detection -= dt / 0.9;
    else if (run.radarVisto && !run.chanchaFrena) run.detection += dt / ((cfg.detCargaS || 1.4) * (run.detK || 1)) * radarBuque(); else if (!run.chanchaFrena) run.detection -= dt / 0.9 * (run.trackerK || 1);
    // EL RADAR PROPIO TE DELATA (15/10): prendido, los buques escuchan la emision — aunque vueles al ras
    // (26/11: FUERA DEL ALCANCE de su radar —la ruta, antes de la linea— no hay nadie que escuche: no delata. EL SHEFFIELD
    // busca ahi, alto y lejos)
    if (radarP.on && !sinRadarArriba(RADAR_ALT) && !run.chanchaFrena) run.detection += dt * ((radarP.p.DELATA ?? RADAR_PROPIO.DELATA) + (run.radarVisto ? 0 : (run.delataBajoK || 1) / 0.9));
    run.detection = Math.max(0, Math.min(1, run.detection));
  }
  // TE PINTARON (§11.3). Solo puede pasar en una mision con fases: sin ellas `pinta` no existe y
  // nada de esto corre — el radar sigue siendo la oleada de misiles de siempre y nada mas.
  //
  // 'muerte' es la version seca que pidio el autor. 'cap' es el default, y la razon es DONDE cae
  // el castigo: el primer filo esta en el minuto uno de una mision de seis, asi que morir ahi no
  // cobra dificultad — cobra REJUGAR la parte tranquila. Con 'cap' no perdes la corrida, perdes
  // el silencio: `run.pintado` es un trinquete que sube una vez y de ahi en adelante el mundo te
  // espera armado (se suma a la intensidad de LA COLA en game.js).
  // TE PINTARON: la barra se completo. Con `pinta: 'muerte'` es el final seco que el autor pidio
  // como opcion; con 'cap' —el default— SUMA UNA ESTRELLA (PLAN_ESTRELLAS_BUSQUEDA §3). Antes esto
  // encendia `run.pintado`, un trinquete de una sola direccion; ahora deja un numero que se puede
  // bajar escondiendose, que es todo el punto del item.
  //
  // NO SE ANUNCIA ACA. El orquestador MIRA `run.estrellas` cambiar y decide que decir: es un
  // numero del store, o sea que no hace falta inventarle una señal nueva al contrato de retorno
  // de este sistema — que ya devuelve climax, objetivo y muerte, y no quiere una cuarta cosa.
  // EL ESCUADRON FENIX (18/10): un Learjet hace de eco falso — la barra llena se va detras de el (ni
  // estrella ni oleada) y vuelve a la mitad
  if (run.detection >= 1 && run.fenix > 0) {
    run.fenix--; run.detection = 0.35;
    cartel('ESCUADRÓN FÉNIX', P.accent, T('fenixSub'));   // (el nombre de la unidad es propio: no se traduce)
  }
  if (run.detection >= 1) {
    // (16/10: los modos sueltos no tienen fases, y ahi la alarma corre igual: `cfg.pintaSuelto`)
    const pinta = fsVal('pinta', cfg.pintaSuelto || null);
    if (pinta === 'muerte') return { death: 'death_pintado' };
    if (pinta === 'cap' && est.radarPuedeSubir()) est.sumar();   // (5/12: entre alarma y alarma, 4 Sea Dart esquivados)
  }
  if (run.detection >= 1) {
    // OLEADAS QUE CRECEN SIN TECHO. Cada vez que el radar completa la carga dispara una tanda
    // mas grande que la anterior: 1, 1, 2, 2, 3, 3... y ademas RECARGA MAS RAPIDO (el residual
    // sube con cada oleada). Quedarse arriba deja de ser "un misil cada tanto" y se vuelve
    // insostenible por diseño — el castigo por volar alto no tiene tope, igual que el premio
    // por volar a ras no lo tiene.
    run.radarWave++;
    // CADA 3 OLEADAS se suma un misil. La cantidad no tiene techo, pero la cadencia SI: el
    // residual de la barra corta en 0.55, o sea ~0.6 s entre tandas como piso. Sin ese tope, la
    // cantidad y el ritmo crecian a la vez y a los 8 segundos habia 42 misiles en pantalla — eso
    // no es una escalada, es un muro (y ademas se come el frame). Con el tope, la presion sigue
    // creciendo sin fin pero de forma legible: siempre hay un hueco por donde salir.
    const n = Math.min(cfg.oleadaMax || Infinity, 1 + Math.floor((run.radarWave - 1) / 3));   // (el TUTORIAL: de a uno — game.js)
    run.detection = Math.min(0.55, 0.35 + (run.radarWave - 1) * 0.03);
    // TECHO DE OBJETOS EN VUELO, no de la oleada. El tamaño de la tanda sigue creciendo sin fin
    // (que es la idea), pero por encima de ~48 misiles simultaneos el frame se cae y cada uno
    // ademas siembra particulas de estela. A esa altura el jugador ya esta muerto: el tope no
    // cambia el desenlace, solo evita que el juego se arrastre mientras pasa.
    // (3/12, RADAR_DART.TOPE): ademas del techo de objetos, un tope de Sea Dart del radar vivos a la vez
    const darts = missiles.filter(m => m.tipo === 'dart' && !m.done).length;
    const room = Math.max(0, Math.min(48 - missiles.length, RADAR_DART.TOPE - darts));
    // LOS MODOS SUELTOS (3/12, el autor: "perfecto que como mucho salgan de a pares; esta bien que aumenten segun el tiempo
    // por encima del radar y las alarmas, en cantidades, pero que no vengan tan ordenaditos, que sea mas real"): de a DOS
    // como mucho por tanda —la cantidad sube por la cadencia y el tope de vivos—, y cada uno con su carril, su distancia
    // y su encendido al azar, sin abanico parejo
    const suelto = !!cfg.siembraSuelta;
    const nT = suelto ? Math.min(n, RADAR_DART.PAR) : n;
    for (let i = 0; i < Math.min(nT, room); i++) {
      if (suelto) {
        const lado = i === 0 ? (Math.random() < 0.5 ? -1 : 1) : -Math.sign(missiles[missiles.length - 1].x - plane.x || 1);
        const spread = lado * (4 + Math.random() * 20), av = RADAR_DART.AVISO + Math.random() * RADAR_DART.AZAR;
        missiles.push({ tipo: 'dart', radar: true, x: plane.x + spread, y: plane.y + 2 + Math.random() * 6, z: 210 + Math.random() * 60, done: false, aviso: av, avisoT: av });
        continue;
      }
      // se abren en abanico: con varios misiles a la vez, salir del carril no alcanza
      const spread = n === 1 ? (Math.random() * 24 - 12) : (i / (n - 1) - 0.5) * (18 + n * 7);
      // el del RADAR es el SEA DART (28/9): el de largo alcance, el que castiga subir
      missiles.push({ tipo: 'dart', radar: true, x: plane.x + spread, y: plane.y + 4, z: 230 + i * 6, done: false, aviso: RADAR_DART.AVISO + i * RADAR_DART.PASO, avisoT: RADAR_DART.AVISO + i * RADAR_DART.PASO });
    }
    // AVISO. La primera vez, el mensaje completo — el jugador tiene que entender POR QUE lo
    // atacan. De ahi en mas, solo el tamaño de la oleada, que es el dato que cambia.
    if (!run.radarSeen) {
      run.radarSeen = true;
      // (en LAS ISLAS no hay buque: el aviso no lo nombra)
      cartel(T('radarLock'), P.warn, T(islasEnPasillo() ? 'radarLockIslas' : 'radarLock2'), { pestana: 'alarmas' });   // (19/12: al pie de las alarmas, render/hud.js drawAvisoAlarmas)
    }
    // (el cartel OLEADA xN se fue el 8/10: el tamaño de la oleada lo dice la ultima baliza encendida, `x2`,
    // `x3`… — render/hud.js, balizasAlerta)
    run.shake = Math.min(7, run.shake + 1 + n * 0.5);
    beep(880, 0.12, 'square', 0.06); setTimeout(() => beep(880, 0.12, 'square', 0.06), 160);
    sfxOne('lanzaMisil');   // el buque dispara: uno de los dos lanzamientos, bajito (16/10)
  }

  // cañón
  // EL CABECEO DE LA CORRIDA (17/12, el autor via DEMO: "los cañones fijos tiran adonde apunta la trompa"): el mismo que
  // dibuja la hoja 10 (render/plane.js `poseEsquive`, ESQ_CAB). `rasCabTiro`: el que cuenta para el tiro y la mira —solo
  // con el poder, sin maniobra, y desde que la pose cabeceada se dibuja (ENTRA); nivelado es 0 y todo queda como siempre
  if (rasante.active()) {
    const C = ESQ_CAB, obj = Math.abs(plane.vy || 0) < C.MUERTO ? 0 : Math.max(-C.TOPE, Math.min(C.TOPE, (plane.vy || 0) * C.K));
    run.rasCab = (run.rasCab || 0) + (obj - (run.rasCab || 0)) * Math.min(1, dt * C.VEL);
    run.rasCabTiro = !run.mv && Math.abs(run.rasCab) > C.ENTRA ? run.rasCab : 0;
  } else { run.rasCab = undefined; run.rasCabTiro = 0; }
  // (EL FRIO en las islas: el neumatico del cañon del A-4B recarga lento — systems/islas/islas.js `run.frioCanon`)
  const conc = (run.tempoRel || 1) > 1.001, dtB = dt * (run.balaRel || 1);   // (25/12) el reloj de tus balas: en la concentracion, algo mas rapido que el mundo
  run.fireT -= dtB * (1 - 0.5 * (run.frioCanon || 0));
  run.tiroT += dt;
  // CON LA MIRA DE LA BOMBA PUESTA el gatillo es de la bomba, no del cañon (ver abajo)
  // (sin cañon —`sinCanon` en data/planes.js, los aviones que no tenian armas— el gatillo no dispara)
  // (…ni con los CAÑONES MUDOS, la falla TOTAL de data/fallas.js: `run.falCanon` 3)
  // (25/11) LA ULTI DISPARA SOLA y no recalienta (RAS_ASIST): tira cuando hay algo adelante
  const ulti = rasante.active() && (!rasante.libre() || RAS_LIBRE.AUTO_TIRO.ON);   // (RAS_LIBRE: el cañon tira solo, 16/12 — AUTO_TIRO; el gatillo sigue)
  if (ulti) { run.heat = 0; run.overheat = false; }
  const gatillo = (inp.fire || (ulti && algoAdelante())) && !inp.apunta && !run.sinCanon && !(run.falCanon >= 3);
  const met = METRALLAS[run.metralla] || METRALLAS[1];   // comun, plata u oro (data/tuning.js)
  run.heat -= dtB * (gatillo ? GUN_COOL_FIRE : GUN_COOL_IDLE);
  if (run.heat < 0) run.heat = 0;
  if (run.overheat && run.heat < GUN_RESET) { run.overheat = false; run.trabado = false; }
  // LA DE ORO CALIENTA (autor, 9/10): con el gatillo apretado los caños giran `calienta` s antes del
  // primer tiro — lo mismo que tarda su sonido en empezar a disparar. Soltar o recalentar los para, y
  // el sonido vuelve a arrancar del giro (systems/audio.js).
  run.giro = gatillo && !run.overheat ? run.giro + dt : 0;
  // CONCENTRADO, EL TIRO SALE EN EL CUADRO DEL CLIC (25/12, el autor: "deberia poder dispararlas apenas cliqueo yo"): sin lo que falte de la cadencia ni el giro
  // de la de ORO, y el tiro suelto no se traba (elegir cada tiro es la idea)
  if (conc && gatillo && !run.gatilloAntes) run.fireT = Math.min(run.fireT, 0);
  // EL TIRO SUELTO SE TRABA (12/12, TIRO_SUELTO): al soltar despues de una rafaga cortita, a veces se traba
  { const TS = TIRO_SUELTO;
    if (!gatillo && run.gatilloAntes && !ulti && !run.overheat && (run.rafagaN | 0) >= 1) {
      if (run.rafagaN <= TS.MAX) {
        run.sueltos = conc ? 0 : (run.sueltos | 0) + 1;
        if (!conc && Math.random() < Math.min(TS.TOPE, TS.BASE + TS.PASO * (run.sueltos - 1)) * (run.arma || CANONES.colt20).traba) {   // (18/12: el DEFA, a gas, se traba menos)
          run.overheat = true; run.trabado = true; run.heat = Math.max(run.heat, 1); run.sueltos = 0; beep(140, 0.3, 'sawtooth', 0.05);   // (13/12: TRABADO, no recalentado — el HUD lo dice)
        }
      } else run.sueltos = 0;
    }
    if (!gatillo) run.rafagaN = 0;
    if (run.tiroT > TS.OLVIDA) run.sueltos = 0;
    run.gatilloAntes = gatillo; }
  // EL SONIDO DE LA METRALLA LEE ESTO (23/11, el autor: "se traban los tiros pero sigue el sonido o viceversa"): la MISMA
  // condicion que deja tirar abajo (sin la cadencia ni el giro de la de ORO, que suenan), no una copia aparte en game.js
  run.gunVivo = gatillo && !run.overheat && mvAllowsFire();
  // EL CAÑON DEL AVION (data/planes.js `canon`, el Hercules): uno solo, desde el centro, lento y potente
  const cn = run.canon;
  // EL CAÑON DE CADA AVION (18/12, data/canones.js): su cadencia y su cinta son la BASE; las cartas de la escuadrilla
  // (METRALLA, CINTA) la MULTIPLICAN — en el A-4 (colt20) da exactamente lo de siempre: 9 → 18 → 31,5 y 3,125 → 4,7 → 6,25
  const arma = run.arma || CANONES.colt20, M1 = METRALLAS[1];
  const cadArma = met.cad * arma.cad / M1.cad, cintaArma = (CINTAS[run.cinta] || CINTAS[1]) * arma.cinta / CINTAS[1];
  // UN SOLO CAÑON (la falla MEDIA): la mitad de los tiros, todos del mismo lado
  const cad = (cn ? cn.cad : cadArma) * (run.falCanon === 2 ? 0.5 : 1);
  if (gatillo && !run.overheat && run.giro >= (cn || conc ? 0 : met.calienta) && run.fireT <= 0 && mvAllowsFire()) {
    // la cadencia ARRASTRA el resto, de a lo sumo un cuadro: con `fireT = 1 / cad` cada tiro esperaba
    // el cuadro entero que sobraba, y a 60 fps la de 18 tiros/s tiraba 15
    run.fireT = Math.max(run.fireT, -dtB) + 1 / cad; run.tiroT = 0; run.rafagaN = (run.rafagaN | 0) + 1;
    stats.shots++;   // denominador de la PRECISION del recuento
    const vm = deps.viewMouse();
    // DOS CAÑONES, uno por lado, TURNANDOSE. Antes salia todo de un punto en el centro del avion.
    // Se alterna en vez de disparar los dos juntos a proposito: asi la cadencia, el daño y la
    // PRECISION del recuento (hits/shots) quedan exactamente iguales que antes — lo unico que
    // cambia es de donde sale cada trazadora. Con cualquier metralla se ven los dos chorros.
    gunSide = run.falCanon === 2 ? 1 : -gunSide;
    const bx = cn ? plane.x : plane.x + gunSide * GUN_X;
    // Las dos lineas CONVERGEN en el punto apuntado, como un armamento reglado de verdad: salen
    // separadas del avion y se juntan alla adelante.
    let tx, ty, zt = 0;
    const eng = deps.enganche ? deps.enganche(PZ + 3, (cn ? cn.vel : arma.vel) * (run.balaRel || 1)) : null;   // (25/12: la concentracion engancho la mira — core/enganche.js)
    if (eng) { tx = eng.x; ty = eng.y; zt = eng.z; } else if (vm.on) {
      // MIRA CON MOUSE (PC): desproyecta el cursor al mundo a z=110. La bala SALE DEL CAÑON
      // y vuela en linea RECTA 3D que pasa por el punto apuntado (trayectoria balistica,
      // no lerp: se ve nacer en el avion y viajar hacia la mira)
      const k = F / 110;
      tx = Math.max(-40, Math.min(40, (vm.x - W / 2) / k + cam.x));
      ty = Math.max(0, cam.y - (vm.y - HOR) / k);
      // EL CURSOR SOBRE EL BUQUE: se desproyecta a la profundidad a la que el buque se DIBUJA (zVista) y
      // la bala va a ese punto del casco, convergiendo donde se cruzan.
      if (sistemasATiro()) {
        const kb = F / zVista(blanco.z);
        const wx = (vm.x - W / 2) / kb + cam.x, wy = cam.y - (vm.y - HOR) / kb;
        if (Math.abs(wx - BL.X) <= BL.LEN / 2 + 3 && wy >= blanco.base - 2 && wy <= blanco.base + BL.LEN * 0.4) {
          tx = wx; ty = wy; zt = zEncuentro((cn ? cn.vel : 300) * (run.balaRel || 1));
        }
      }
    } else {
      // tactil/legacy: apuntado vertical automatico al blanco aereo mas cercano del carril
      // (2/12: con el stick al fondo, la mira —y las balas— un poco mas alla, run.miraFX/FY)
      // (la mira se dibuja a z 70 y la bala apunta a z 110: el corrimiento se estira para que pase por la mira)
      const kF = (110 - PZ - 3) / (70 - PZ - 3);
      tx = plane.x + (run.miraFX || 0) * kF; ty = plane.y + (run.miraFY || 0) * kF;
      let td = 5.6;
      for (const o of obstacles) {
        if (o.hp === undefined || o.y === undefined || o.z <= PZ + 3 || o.z > 210) continue;   // (sin `y`: la torre y la bandera, que el cañon no toca — la bala quedaba sin altura)
        const d = Math.abs(o.x - tx);
        if (d < td) { td = d; ty = o.y; }
      }
      // …y la pieza del buque que tenes enfrente (PLAN_DEFENSAS_BUQUE): con la mira fija se apunta de
      // COSTADO —ponerse sobre el lanzador— y la altura la corrige el cañon, como con un avion
      if (sistemasATiro()) {
        let bd = 99, c0 = null;
        for (const sis of blanco.sistemas) {
          if (sis.estado === 'fuera' || SISTEMAS[sis.tipo].eterno) continue;
          const c = cajaSistema(sis), d = Math.abs(c.x - plane.x);
          if (d < c.hx + 2.5 && d < bd) { bd = d; c0 = c; }
        }
        if (c0) { ty = c0.y; zt = zEncuentro((cn ? cn.vel : 300) * (run.balaRel || 1)); }
      }
    }
    // (17/12) CON EL PODER, LA TROMPA MANDA: la bala sale por la recta del cabeceo dibujado (picando, al agua de adelante; la
    // misma recta que la mira). Con la mira del mouse apunta el mouse, como siempre
    if (run.rasCabTiro && !vm.on && !eng) ty = plane.y + Math.tan(run.rasCabTiro * Math.PI / 180) * ((zt || 110) - PZ - 3);
    // LA DISPERSION del arma (18/12, data/canones.js `disp`): el Pucara y los pods abren la rafaga alrededor de la mira
    if (!cn && arma.disp) { tx += (Math.random() - 0.5) * 8 * arma.disp; ty = Math.max(0, ty + (Math.random() - 0.5) * 8 * arma.disp); }
    const bala = { x: bx, y: plane.y, z: PZ + 3, x0: bx, y0: plane.y, z0: PZ + 3, tx, ty, path: true, lado: cn ? 0 : gunSide };   // (`lado`: de que boca sale, render/ammo.js)
    if (zt) bala.zt = zt;
    if (cn) Object.assign(bala, { dano: cn.dano, vel: cn.vel, gordo: cn.gordo });
    // EL ARMA PEGA LO SUYO contra aviones y obstaculos (18/12: el 30 mm mas que el 20); contra el buque manda el calibre
    // (data/sistemas_buque.js CALIBRE_AVION) como siempre: `danoBuque` no lleva el del arma, para no contarlo dos veces
    if (!cn) { if (arma.dano !== 1) bala.dano = arma.dano; if (arma.vel !== 300) bala.vel = arma.vel; bala.danoBuque = 1; }
    if (run.potencia > 1) { bala.dano = (bala.dano || 1) * run.potencia; if (bala.danoBuque) bala.danoBuque = run.potencia; }   // BALA PERFORANTE (el banco suelto)
    bullets.push(bala);
    vibraCanon();   // EL MANDO: apenitas, por tiro
    // (el cañon lento calienta lo mismo POR SEGUNDO que la metralla: cada tiro pesa lo que pesan los que no tira)
    run.heat += (cn ? calorTiro(run.metralla, run.cinta) * met.cad / cn.cad : (1 / cintaArma + GUN_COOL_FIRE) / cadArma) * (run.potencia > 1 ? 1 + (run.potencia - 1) * 0.15 : 1)   // (su precio: recalienta)
      * (run.falCanon === 1 ? 1.5 : 1);   // RECALIENTA (la falla LEVE)
    // EL CAÑONAZO del Hercules (16/10, el autor): una explosion chica por tiro; sin samples (web), el beep grave
    if (cn && !sfxOne('herCanon')) beep(150 + Math.random() * 30, 0.09, 'sawtooth', 0.05);   // la CINTA dice cuanto aguanta la rafaga
    // EL FRIO (systems/frio.js `run.frioCanon`): el neumatico del cañon pierde presion — se traba antes (el limite baja)
    // y a veces se traba solo. Con 0 (el aire templado de siempre) es la cuenta de siempre
    const fc = run.frioCanon || 0;
    // (13/12, el autor via DEMO) EL CARTEL DICE LA CAUSA: el calor de la rafaga larga es RECALENTADO; la traba al azar de la
    // falla del cañon (como el tiro suelto de arriba) es CAÑON TRABADO
    const calor = run.heat >= 1 - (1 - CANON_LIMITE) * fc;
    if (calor || (fc > 0 && Math.random() < CANON_TRABA * fc)) { run.overheat = true; run.trabado = !calor; run.heat = Math.max(run.heat, 1); beep(140, 0.3, 'sawtooth', 0.05); }
    else if (!sfxSrc(met.sfx)) beep(1100 + Math.random() * 300, 0.04, 'square', 0.028);   // web: beep; escritorio: loop de metralla
  }

  // misiles del jugador: cooldown, recarga lenta y lanzamiento (tecla Z / botón táctil)
  run.mslCd -= dt;
  // …salvo en LA SUELTA: ahi las bombas son POR PASADA (data/blanco.js) y las repone el re-encare.
  // Con la recarga de siempre aparecia una tercera bomba a mitad de la aproximacion.
  // (EL HERCULES, 16/10: "en los ciclos bombas a rolete" — su bodega es la carga entera, `run.mslMax`, y
  // se repone de a una cada MSL_REGEN_HERC s)
  // (LAS ISLAS, 29/11, el autor: "la forma de recargar por ahora es un casteo/temporizador largo": ISLAS_BOMBA_RECARGA s por
  // bomba sobre el mapa, el triple de rapido en el tutorial. `run.bombaRecarga` 0..1 es el progreso, para el tablero)
  const casteo = islasEnPasillo() ? (islasTutorial() ? ISLAS_BOMBA_RECARGA.TUT : ISLAS_BOMBA_RECARGA.S) : 0;
  const mslTope = run.mslMax || MSL_MAX, mslCada = casteo || run.mslCada || (run.mslMax ? MSL_REGEN_HERC : 7);   // (mslCada: los modos sueltos)
  const recarga = run.msl < mslTope && deps.climax !== 'suelta' && !run.sinBombas;
  if (recarga) { run.mslRegen += dt; if (run.mslRegen >= mslCada) { run.mslRegen = 0; run.msl++; } }
  run.bombaRecarga = recarga && run.msl < mslTope ? Math.min(1, run.mslRegen / mslCada) : 0;
  // MANTENER APUNTA, SOLTAR TIRA (27/9): con la tecla apretada se ve la trayectoria (la mira de
  // render/trayectoria.js) y la bomba sale al LEVANTARLA. Antes salia al apretar, y mantenida
  // repetia cada medio segundo.
  //
  // …Y LA MIRA CON GATILLO (27/9, el autor: "se lanza con el espacio, manteniendo el click derecho
  // o la F"): con [F] o el clic derecho mantenido se ve la caida, y la bomba sale al APRETAR el
  // gatillo (ESPACIO). Soltar la mira sin apretar no tira nada. [Z] sigue siendo
  // mantener-y-soltar, y el mando (L1) tambien.
  // SIN NADA QUE SOLTAR NO HAY MIRA (25/11, el autor: "quitar al Neptune la mira de bomba porque no lanza nada"): los
  // que no llevan armas (`sinArmas`) y no ganaron bombas ni llevan el Exocet no apuntan
  // (…salvo la BENGALA DEL HUMO de la busqueda del Belgrano, `run.bengalaHumo`: esa se apunta y se suelta como una bomba)
  // (NADA elegido en el selector, 7/12: el seguro puesto — ni mira ni suelta)
  if (run.sinPrep > 0) run.sinPrep = Math.max(0, run.sinPrep - dt);   // (el cartel SIN PREPARAR del estante, render/hud.js)
  if ((run.sinBombas && !run.mslMax && !run.soloExocet && !run.bengalaHumo) || run.secundaria === 'nada') { run.apuntaBomba = false; run.miraAntes = false; run.fuegoAntes = !!inp.fire; run.mslAntes = !!inp.msl; return false; }
  const mira = !!inp.apunta, exo = run.secundaria === 'exocet' || !!run.soloExocet;
  // (9/12, el autor: "RB solo mira; □ / X suelta el arma secundaria"): con la mira puesta, el boton de SOLTAR tambien la
  // tira en el acto (no solo el gatillo); `mslHecho` evita que, si se suelta la mira antes que el boton, salga otra
  if (mira) {
    run.apuntaBomba = true;
    if (inp.fire && !run.fuegoAntes) deps.launchMissile();
    if (inp.msl && !run.mslAntes) { deps.launchMissile(); run.mslHecho = true; }
  } else if (exo) {   // (el Exocet sigue como antes: mantener apunta, soltar lo lanza)
    if (inp.msl) run.apuntaBomba = true;
    else if (run.apuntaBomba) { run.apuntaBomba = false; if (!run.miraAntes && !run.mslHecho) deps.launchMissile(); }
  } else {
    // SIN LA MIRA NO SALE NADA (12/12, el autor: "el boton de bomba / soltar carga no suelta si no esta la mira levantada;
    // si se aprieta sin preparar, no sale y arriba de la bomba dice SIN PREPARAR"): el boton solo, sin RB / ↓ / clic derecho
    run.apuntaBomba = false;
    if (inp.msl && !run.mslAntes) run.sinPrep = SIN_PREP_S;
  }
  if (!inp.msl) run.mslHecho = false;
  run.miraAntes = mira; run.fuegoAntes = !!inp.fire; run.mslAntes = !!inp.msl;

  return false;
}

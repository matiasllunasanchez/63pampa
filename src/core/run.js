// LA CORRIDA: los numeros que describen el vuelo en curso.
//
// Es el tercer objeto compartido, junto a `plane` (donde esta el avion) y los arrays de
// core/world.js (que hay en el campo). Aca va COMO va el vuelo: velocidad, nafta, calor del
// canon, puntaje, rachas.
//
// Estan juntos porque los escriben varios sistemas y los lee el HUD entero. Ejemplo tipico:
// `shake` lo suben el roce, las explosiones, el afterburner y las colisiones, y lo baja el
// propio update; ningun sistema puede ser su dueño.
//
// Misma regla que los otros stores: se MUTA, nunca se reasigna (lo vigila tools/lint_state.js).
// Lo que NO entra aca: los relojes de las PANTALLAS (deathT, briefT, resT, toT, levelT). Esos
// son de la maquina de estados, no del vuelo, y viven con ella.

import { MSL_MAX, REGULADOR } from '../data/tuning.js';
import { cfg } from './state.js';

export const run = {
  // --- avance ---
  t: 0,            // segundos de vuelo (mueve la dificultad, las olas y las animaciones)
  dist: 0,         // metros recorridos: el reloj del objetivo
  spd: 62,         // velocidad actual (ver core/physics.js)
  fuelDist: 0,     // distancia desde el ultimo bidon: decide cuando aparece el proximo

  // --- estado del avion ---
  // INTEGRIDAD del avion (0..100) — ver core/damage.js. En el modo 'squad' (el de siempre) no se
  // usa: cualquier impacto cae directo. La escribe UN SOLO sistema, systems/damage.js.
  integ: 100,
  // EL ESCUDO delante de la chapa (0..1, ver ESCUDO en core/damage.js): la aguja amarilla de SALUD
  // en los modos con chapa. `escudoT` es lo que falta para que empiece a llenarse. Mismo dueño.
  escudo: 1,
  escudoT: 0,
  hurtT: 0,        // fogonazo rojo al aguantar un impacto (lo lee el HUD)
  fuel: 100,       // COMBUSTIBLE: el reloj real del run
  // LA NAFTA COMO ALCANCE (systems/nafta.js, solo con `ruta`): el tanque en km —{ tanques, interno }—
  // y su capacidad. `fuel` pasa a ser su reflejo en %, y `fuelSync` el % que escribio la nafta el
  // cuadro anterior: lo que otro le cambie al % (Chancha, piruetas, golpes) se traslada al tanque.
  tanque: null,
  naftaCap: 0,
  fuelSync: 100,
  // …y desde el 30/9 el tanque (con sus pilones) existe TAMBIEN sin ruta, porque lo que cuelga pesa y
  // se suelta en todas las misiones. `naftaKm` dice si la cuenta es en km (con ruta) o el % por
  // segundo de siempre, trasladado al tanque. `naftaCap0` es la capacidad al despegar.
  naftaKm: false,
  naftaCap0: 0,
  // LA CHANCHA AL ROJO (EL INVINCIBLE, 23/11): cuanto mas cuesta cada km del transito, hasta que te llena la de la
  // ida (game.js `gastoAlRojo`). 1 = el gasto de siempre.
  gastoK: 1,
  // LAS CHAPITAS (systems/chapitas.js, CHAPITAS en data/tuning.js): las que le quedan al avion que
  // vuela, cuantas trae cada uno, y la mancha en el radar (1 recien soltadas → 0). Las leen el HUD,
  // la ficha del relevo y las sondas.
  chapitas: 0,
  chapitasMax: 0,
  chapitasOnda: 0,
  // EL SECUNDARIO ELEGIDO (9/10): lo que suelta [Z] en el pasillo — 'tanque', 'bomba' o 'chafitas'.
  // Lo eligen 1/2/3 y la ruedita (core/input.js → game.js); el estante lo marca (render/hud.js).
  secundaria: 'bomba',
  heat: 0,         // calor del canon (0..1)
  overheat: false, // canon bloqueado hasta enfriar a 0.3
  detection: 0,    // carga del radar enemigo (0..1); al llegar a 1 dispara una OLEADA de misiles
  radarVisto: false,  // ¿el avion esta por encima del techo del radar? (lo usa el radar POR VOZ)
  radarWave: 0,    // oleadas disparadas en esta corrida: cada una es MAS grande que la anterior
  radarSeen: false,// ¿ya se aviso "te detecto el radar"? (el aviso largo va una sola vez)
  // CUANTOS TE ESTAN BUSCANDO (PLAN_ESTRELLAS_BUSQUEDA.md). Sube al completarse la barra del
  // radar y BAJA si te escondes a ras — a diferencia del `pintado` que reemplaza, que era este
  // mismo trinquete sin niveles y sin vuelta atras. Decide QUIEN TE BUSCA; que HAY en el mundo lo
  // sigue decidiendo la distancia. Vale 0 en toda mision que no lo use.
  estrellas: 0,
  // LOS SEA DART DEL RADAR ESQUIVADOS desde la ultima alarma (5/12, el autor: "entre alarma y alarma debe haber por lo menos
  // 4 misiles lanzados desde lejos y esquivados"): la proxima alarma del radar no sube hasta EST_SUBE_ESQ (data/tuning.js).
  // Lo suma systems/collision.js; lo vuelve a cero systems/estrellas.js al subir una.
  dartsEsq: 0,
  // EL CLIMAX YA SE JUGO. Solo lo enciende una mision con VUELTA, que es la unica que sigue
  // volando pasado el buque; sin el, los `readyToEnter` —que son todos `dist >= objetivo`— la
  // devolverian al climax en el cuadro siguiente, sin fin.
  climaxHecho: 0,
  boost: false,    // turbo apretado y con nafta
  abCarga: 1,      // la carga de la poscombustion (AB_CARGA, 28/11): baja con el turbo, sube sin el
  abVacio: false,  // se vacio: espera a AB_CARGA.VUELVE para prender otra vez
  abDuraS: null,   // las cartas de la poscombustion (banco_suelto abDuraDe / abEsperaDe); null = AB_CARGA
  abEsperaS: null,
  throttle: 0,     // palanca de gas: SOLO indicador visual
  gasVis: 0,       // (21/12) la luz de la turbina en el despegue AUTOMATICO, 0..1: solo la vista (render/plane.js stepFlame)

  // --- puntaje y rachas ---
  score: 0,
  puntosK: 1,   // (12/12) el multiplicador de los puntos que se ganan: turbo arriba, concentracion abajo
  mult: 1,         // multiplicador por altitud
  multShow: 1,     // el que se muestra en el HUD (incluye el bonus de racha rasante)
  streak: 0,       // segundos acumulados volando a ras
  rasLevel: 0,     // nivel de racha rasante (0..4)
  graceT: 0,       // gracia al despegarse: un bob corto no corta la racha
  // CUANDO se rechazo el PODER RASANTE por altura (segundos de `run.t`; -9 = nunca). Lo escribe
  // game.js al negar el lanzamiento y lo lee el HUD para sacar la lengueta del aviso. Es un
  // INSTANTE y no una bandera: asi el cartel se apaga solo y nadie tiene que acordarse de bajarla.
  rasAlto: -9,

  // --- EL AGUANTE: el estado RASANTE (core/aguante.js + systems/aguante.js) -------------------
  // `streak` de arriba es la CARGA (4 s de PERFECTO) y estos siete son el estado ya puesto.
  aguante: 0,      // 1 = el estado RASANTE esta corriendo
  aguN: 0,         // aciertos acumulados: de aca salen dificultad, multiplicador y escalon
  aguSec: 0,       // donde arranca el sector azul (0..1 de la barra); se sortea en cada acierto
  aguF: 0,         // fase del indicador, en vueltas (una vuelta = ida y vuelta)
  aguHold: 0,      // s con el gas apretado, para la salida a proposito
  aguY: 0,         // la altura a la que quedo clavado el avion
  aguGolpe: -9,    // `run.t` del ultimo acierto: el HUD lo usa para el destello
  aguErr: -9,      // …y el del ultimo toque AFUERA del azul: el HUD titila el indicador con el
  aguVen: 0,       // SEGUNDOS que le quedan a la ventana. Se vacia sola; acertar la rellena.
  aguGra: 0,       // s de gracia al entrar: el toque reflejo del gas no cuenta ni bien ni mal
  rj: null,        // el RASANTE como minijuego (core/ras_letras.js); null = no esta puesto
  rjFin: null, rjRoto: null,     // …lo que dejo al terminar ({ s, n }): el cartel
  rjAlarma: 0,     // …y s hasta el proximo pitido de la alarma

  // DONDE QUEDARON LAS PUNTAS DE ALA en la pantalla, en pixeles de MUNDO, este cuadro.
  //
  // LO ESCRIBE EL RENDER (render/plane.js) y no un sistema, que es al reves de lo normal — y es la
  // unica forma: la punta sale de la tabla medida para ESTA pose (data/anclas.js) mas el centro,
  // el tamaño y el giro con los que se acaba de dibujar el sprite, y eso solo lo sabe quien lo
  // dibujo. Reconstruirlo afuera seria copiar la transformacion entera y que se separen.
  //
  // LO LEE EL ROCIO (systems/vuelo.js) para que el agua nazca EN la punta y no a un ancho fijo del
  // centro: con el avion banqueado y la camara del poder al costado, el ancho fijo dejaba la punta
  // izquierda a 25 px de donde nacia el agua.
  //
  // VA UN CUADRO ATRASADO a proposito: los sistemas corren antes que el dibujo, asi que lo que se
  // lee es lo del cuadro anterior. A 60 fps son 16 ms y no se ve; reordenar el bucle por esto
  // costaria mucho mas de lo que arregla. `alaT` dice CUANDO se escribio: si el avion no se dibujo
  // (cinematica, pausa, otro modo) el dato esta viejo y quien lo lee tiene que caer a su plan B.
  alaLx: 0, alaLy: 0, alaRx: 0, alaRy: 0, alaT: -9, alaGiro: 0,
  rasGolpeT: -9, rasGolpeTipo: '', rasEscudos: 0,   // (23/12) el golpe que paro el escudo de la corrida: cuando, cual y cuantos quedan (render/hud.js restaEscudo)

  // --- afterburner sostenido (ver AFTER_* en core/physics.js) ---
  afterT: 0, afterTier: 0, afterGrace: 0,

  // --- roce con la superficie (ver SCRAPE_* en core/physics.js) ---
  scrapeT: 0,      // reloj de gracia rozando: si llega al limite, muerte (con chapa: ver ESCUDO)
  scrapeVib: 0,    // 1 mientras roza: hace VIBRAR el sprite; decae al salir

  // --- viento ---
  windT: 0,        // tiempo acumulado volando alto
  windF: 1,        // factor de resistencia resultante (1 = sin viento)

  // --- armas ---
  fireT: 0,        // cadencia del canon
  tiroT: 9,        // segundos desde el ultimo tiro (el fogonazo se ve mientras es chico)
  giro: 0,         // segundos que llevan girando los caños con el gatillo apretado (la de ORO calienta)
  metralla: 1,     // 1 comun, 2 plata, 3 oro (METRALLAS en data/tuning.js; la pone game.js al preparar)
  cinta: 1,        // 1 a 3: cuanto aguanta la rafaga (CINTAS)
  msl: MSL_MAX,    // misiles disponibles
  mslCd: 0,        // cooldown entre lanzamientos
  mslRegen: 0,     // temporizador de recarga lenta

  // --- escuadron (vidas) — ver systems/squad.js ---
  squad: 1,        // tamaño de la formacion de esta corrida (reset() lo copia de cfg.squad)
  lives: 1,        // aviones que quedan, INCLUIDO el que volas; cada relevo descuenta uno
  // LA FILA Y EL CAMBIO DE PILOTO (core/squad.js, `alMando`). `orden`: los numerales vivos, el
  // primero vuela. `flota[i]`: la FICHA del avion `i` mientras NO vuela — su nafta, su daño y sus
  // bombas; la del que vuela vive en los campos de siempre de `run`. `cambioCd`: la espera hasta el
  // proximo cambio.
  orden: [], flota: [], cambioCd: 0,
  gastoLider: 0,   // % de nafta que gasto el que manda desde el despegue (los de atras gastan una fraccion)

  // --- tren de aterrizaje ---
  gear: 1,         // 1 = bajado (en pista) · 0 = recogido. Lo anima el despegue; ver render/plane.js

  // --- maniobra ---
  rollCd: 0,       // cooldown COMPARTIDO de todas las piruetas
  rollDir: 1,      // hacia que lado rola
  // PIRUETAS de combate (data/moves.js). mv = id activo o null; las ejecuta systems/moves.js.
  mvEsq: null,     // la pirueta de las islas que cuenta para el esquive (systems/damage.js), con su `mvEsqT`
  mvEsqT: -9,
  esquiveBase: 0.08, esquiveClase: 'agil',   // EL ESQUIVE del avion (data/perfiles.js; lo pone el arranque)
  esquivoT: -9,    // cuando fue el ultimo esquive (para el que lo quiera mostrar)
  mv: null,        // 'splits' | 'breakt' | 'hiyo' | 'salto' | 'loyo' | 'jink' | 'sturn' | 'mask' | 'popup'
  mvT: 0,          // tiempo transcurrido de la maniobra
  mvDir: 1,        // sentido elegido (donde aplica)
  mvY0: 0,         // altura al entrar (los yo-yos vuelven a ella)
  mvX0: 0,         // donde estaba de costado al entrar (el derrape cruza el pasillo desde ahi)
  mvRoll: 0,       // rotacion EXTRA del sprite en pantalla (split-s invierte, break turn exagera)
  mvSteep: 0,      // pose empinada: 1 trepada fuerte / -1 picada fuerte / 0 normal (usa sheet2)
  mvFase: '',      // el derrape: 'carva' (acelera al borde) | 'derrapa' (patina de costado) | 'fin'
  mvCanto: 0,      // el derrape: cuantos patinazos lleva
  mvPose: 0,       // el derrape: cuanto de la pose de costado (0..1), suavizada
  mvLado: 0,       // el derrape: contra que borde esta la pose (±1)
  derrapeAgua: 0,  // el derrape: cuanta agua levanta ahora (0..1) — la estela la marca como patinazo
  mvGiro: 0,       // giro SOLO DEL DIBUJO del avion (rad): el horizonte giratorio no lo toma — la diagonal del derrape
  mvMortal: 0,     // EL MORTAL: cuanto va de la vuelta hacia atras, en grados (0 = nada, 360 = la cerro; usa sheet4)
  mvCobra: 0,      // LA COBRA: cuanto se levanto la trompa, 0 nivel → 1 pasada la vertical (usa sheet4)
  // EL TONEL EN VERTICAL (hoja 6): null = no; un numero = cuanto giro sobre su eje, en grados, con la trompa
  // al cielo (0 = la cara de la fila de 100° de la cobra, + = el sentido de [E]). Rota el dibujo SOLO run.mvGiro.
  mvTonelV: null,
  mvVert: 0,       // el TIRABUZON AL CIELO sube (1) y la BARRENA baja (-1) vertical (systems/moves.js); el dibujo lo lee solo con esas
  mvVertG: 0,      // …y lo que gira sobre su eje con Q/E (rad)
  exoGastado: false,   // LAS ISLAS: el Exocet de la salida ya se tiro contra los portaaviones (game.js lanzarExocet)
  mvFreno: 0,      // cuanto esta frenando la maniobra ahora (0..1): lo leen el vuelo (objetivo) y la camara-dron
  mvSeed: 0,       // semilla del jink (sus quiebres son aleatorios pero estables por ejecucion)
  mvTgt: 0,        // altura OBJETIVO de las maniobras que trepan a un techo (ASCENSO / SOBRE EL RADAR)
  // PANEO DE CAMARA (stick derecho vertical · [R]/[F]): unidades de mundo que se le suman al
  // `camLift` de la camara. Es estado SUAVIZADO, no el input crudo: el eje entra y sale con peso
  // para que mirar abajo sea un movimiento de camara y no un salto.
  camPan: 0,
  camLim: 0, camAuto: null, camYAnt: null, camVyR: 0, regFrenoG: null,   // (REGULADOR, 7/12: la camara sola — systems/flight.js panRegulador)
  // GIRO LIBRE del horizonte ([Q]/[E], solo con HORIZONTE en LIBRE). Es un angulo ACUMULADO sin
  // tope: pasa de 2*PI y sigue, para que dar tres vueltas sea dar tres vueltas. Es SOLO dibujo —
  // el avion vuela igual boca abajo. Ver core/horizon.js.
  // alabeo VIVO del control por ALABEO (cfg.control = 1), en radianes. Es el estado del avion:
  // plane.vx sale de aca, no al reves. Ver core/physics.js.
  bankA: 0,
  freeRoll: 0,
  freeRollV: 0,    // velocidad angular, con peso: el giro entra y sale, no es un interruptor
  // LA SEÑA EN CURSO (data/senales.js): cual, cuanto le queda, para que lado, y la pose que
  // manda dibujar mientras dura (core/senales.js). Es solo dibujo: el avion vuela igual.
  senal: null,     // la entrada de SENALES, o null
  // LA MIRA DE BOMBARDEO (27/9): la tecla de la bomba / de los tanques APRETADA — se apunta
  // mientras se mantiene y se suelta al soltarla (flight.js la bomba, game.js los tanques)
  apuntaBomba: false, apuntaTanque: false,
  miraAntes: false, fuegoAntes: false, tanqAntes: false, tanqHecho: false,   // el cuadro anterior de la mira y del gatillo (flancos)
  cargaBomba: 0, cargaTanque: 0,   // la CARGA de la granada (0..1): cuanto mas se mantiene, mas lejos
  senalT: 0,       // segundos que le quedan al gesto (0 = ninguno)
  senalDir: 0,
  senalBank: 0, senalPitch: 0, senalRot: 0,
  pitchHold: 0,    // segundos manteniendo ↑/↓: filtra los toques rapidos de gas

  // --- spawn ---
  nextSpawn: 320,  // distancia hasta el proximo obstaculo
  nextSoldier: 0,  // distancia hasta el proximo grupo de soldados
  nextBomb: 260,   // distancia hasta la proxima bomba cayendo (cfg.bombs la regula)

  // --- enemigos aereos pasados ---
  jets: 0,           // jets de frente que cruzaron al jugador: gate del director de LA COLA

  // --- feedback ---
  shake: 0,        // sacudon de camara: lo suben roce, explosiones, afterburner y colisiones
  // FOGONAZO de una explosion grande CERCA (PLAN_DESTRUCCION D3): destello de un instante sobre
  // todo el cuadro. Vive en `run` y no en un modulo de fx porque lo escribe el efecto y lo lee el
  // dibujo, que son dos lados distintos — igual que `shake`.
  flash: 0,
  // dt de PARED del cuadro. Lo escribe game.js y lo leen los efectos cuyo reloj NO se dilata con
  // el MOMENTUM ni con EL PULSO — el cruce transonico es una cosa que le pasa a la camara, no al
  // mundo, asi que si se frenara con el mundo dejaria de ser un golpe.
  dtReal: 0.016,
  bloodSplat: 0,   // mancha de sangre sobre el sprite (se desvanece en ~3 s)
};

/** Deja la corrida como al empezar. Los valores son los del arranque salvo `spd`, que arranca
 *  casi en cero porque el avion esta detenido en la pista (el despegue lo acelera). */
// LOS PUNTOS GANADOS SE MULTIPLICAN (12/12, el autor: "hacer todo durante turbo da mas puntos… el turbo en si mismo seria
// un multiplicador, la concentracion lo contrario, hacer las cosas en concentracion no generan plus y quiza restan"): todo
// lo que SUMA a `run.score` (hay decenas de `run.score += n` en el juego) pasa por aca y se multiplica por `run.puntosK`
// (game.js lo arma cada cuadro con PUNTOS_K de data/tuning.js). Lo que resta, y lo que se escribe entero (cargar, pasar
// de nivel), va derecho: solo se multiplica una SUBA mientras se juega con el factor puesto
{
  let sc = run.score || 0;
  Object.defineProperty(run, 'score', {
    enumerable: true, configurable: true,
    get: () => sc,
    set: v => { const d = v - sc, k = run.puntosK ?? 1; sc = d > 0 && k !== 1 && Number.isFinite(d) ? sc + d * k : v; },
  });
}
export function resetRun() {
  Object.assign(run, {
    puntosK: 1,   // (12/12: el multiplicador de turbo / concentracion va antes que `score`, que lo lee)
    t: 0, dist: 0, rutaX: 0, baldeT: -1, nubeAntes: false, spd: 6, fuelDist: 0, sosten: 1,   // (sosten: la flechita de LT de SUAVE, 23/11 — arranca llena)
    integ: 100, escudo: 1, escudoT: 0, hurtT: 0,
    fuel: 100, abCarga: 1, abVacio: false, tanque: null, naftaCap: 0, fuelSync: 100, naftaKm: false, naftaCap0: 0, gastoK: 1, chapitas: 0, chapitasMax: 0, chapitasOnda: 0, secundaria: 'bomba', secFija: false, heat: 0, overheat: false, detection: 0, radarVisto: false, radarWave: 0, radarSeen: false, estrellas: 0, dartsEsq: 0, climaxHecho: 0, boost: false, gasVis: 0, throttle: cfg.vert === 'reg' ? REGULADOR.ARRANCA : 0, regCalor: 0, regCorte: false,   // (REGULADOR, 7/12: la palanca arriba; el despegue la pisa)
   
    eyecArr: 0, eyecArrPts: 0, eyecBase: 0,   // (la eyeccion del ARRASTRE, 5/12: cuantos pilotos salvaste y lo que sumaron)
    score: 0, mult: 1, multShow: 1, streak: 0, rasLevel: 0, graceT: 0, rasAlto: -9,
    aguante: 0, aguN: 0, aguSec: 0, aguF: 0, aguHold: 0, aguY: 0, aguGolpe: -9, aguErr: -9, aguVen: 0, aguGra: 0, rj: null, rjFin: null, rjRoto: null, rjAlarma: 0,
    alaLx: 0, alaLy: 0, alaRx: 0, alaRy: 0, alaT: -9, alaGiro: 0,
    rasGolpeT: -9, rasGolpeTipo: '', rasEscudos: 0,
    // (2/12) la mira corrida por el stick al fondo, los esquives al empezar la pirueta y el rotulo MISIL (una vez por corrida)
    miraFX: 0, miraFY: 0, miraX: null, mvDodge0: 0, misilRotulo: null, islasLead: 0, gasTopeT: 0, gasSube: false, enTutorial: false, rasLuz: null,
    afterT: 0, afterTier: 0, afterGrace: 0,
    scrapeT: 0, scrapeVib: 0,
    squad: 1, lives: 1,
    orden: [], flota: [], cambioCd: 0, gastoLider: 0,
    gear: 1,
    windT: 0, windF: 1,
    fireT: 0, tiroT: 9, giro: 0, gunVivo: false, msl: MSL_MAX, mslCd: 0, mslRegen: 0,
    soloExocet: false, exoUbicado: false, soloMar: false,   // (23/11) el Exocet como unica arma, su blanco ubicado por el radar, y su tramo de mar
    rollCd: 0,
    mv: null, mvEsq: null, mvEsqT: -9, esquivoT: -9, velU: null, regMuesca: 0, regTh: null, regDir: 0, regRep: 0, mvT: 0, mvY0: 0, mvX0: 0, mvFase: '', mvCanto: 0, mvPose: 0, mvLado: 0, derrapeAgua: 0, mvRoll: 0, mvGiro: 0, mvSteep: 0, mvCobra: 0, mvMortal: 0, mvPicada: false, mvBajaYa: false, mvTonelV: null, mvVert: 0, mvVertG: 0, exoGastado: false, mvFreno: 0, mvSeed: 0, mvTgt: 0, camPan: 0, camLim: 0, camAuto: null, camYAnt: null, camVyR: 0, regFrenoG: null,
    // alabeo VIVO del control por ALABEO (cfg.control = 1), en radianes. Es el estado del avion:
  // plane.vx sale de aca, no al reves. Ver core/physics.js.
  bankA: 0,
  freeRoll: 0, freeRollV: 0, apuntaBomba: false, apuntaTanque: false, cargaBomba: 0, cargaTanque: 0, miraAntes: false, fuegoAntes: false, tanqAntes: false, tanqHecho: false, senal: null, senalT: 0, senalDir: 0, senalBank: 0, senalPitch: 0, senalRot: 0,
    jets: 0,
    nextSpawn: 320, nextSoldier: 60, nextBomb: 260,
    shake: 0, flash: 0, dtReal: 0.016, bloodSplat: 0,
  });
}

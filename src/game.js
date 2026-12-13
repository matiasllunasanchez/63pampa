// RASANTE — entry point. Los modulos de datos se bundlean con esbuild (npm run build:game);
// hace falta bundlear porque Electron carga por file://, donde Chromium bloquea los ES modules.
import './core/webp.js';   // (27/11) PRIMERO: las imagenes piden su webp sin perdida — ver tools/webp.js
import { STRINGS } from './data/strings.js';
import { P, SKY_PRESETS } from './data/palette.js';
import { MOM_LAYOUTS, SHIP_CLASS } from './data/ships.js';
import { SHIPS, MISSIONS, SHIP_MISSIONS, climaxOf, CFG_SIN_MISION, PREFS_QUE_PISA_UNA_MISION } from './data/missions.js';
import * as director from './systems/director.js';
import { DIFICULTADES, DIF_DEFAULT, RAMPA, ALARMA, DETECCION, nivelCorrida, PERILLAS, ENTORNO, COSTOS, NAFTA_ESCALA, NAFTA_ISLAS, MAPA, CLIMA, ARRANQUE, oleadaDe } from './data/modos_sueltos.js';
import { MISIONES_PRUEBA } from './data/pruebas_misiones.js';
import { PLANES_PROXIMOS } from './data/planes_proximos.js';
import { LIBRO_VUELO, LIBRO_PROXIMAS, LIBRO_SCENES, CAMPANA_BLOQUEADA, LIBRO_ABIERTAS, LIBRO_ABIERTAS_DEMO } from './data/libro_vuelo.js';
import { TUTORIAL_ETAPAS, TUT_SCENES, GLOBOS_ALTO } from './data/tutorial.js';
import { VIENTOS, CLIMA_VIENTOS } from './data/vientos.js';
import { CTRL_CATEGORIAS } from './data/controles.js';
import * as tutSys from './systems/tutorial.js';
import { nuevaCarrera, pasoCarrera, pasoCarreraReg, enControl, cabeceoCarrera, cuentaCarrera, cuestaSubir, intentoSubir } from './core/despegue.js';
import { etapaHecha, marcarEtapa, tutorialHecho } from './core/tutorial_hecho.js';
import { SELLOS_MAX as PULSO_SELLOS_MAX } from './core/pulso.js';   // (6/12: el recuento decia /3 con dos sellos)
import { modoEnCuarentena } from './data/cuarentena.js';
import { UPGRADES, nextUpgrades, moveAllowed, loadoutAt, ofertaTrasMision, chafitasDe, metrallaDe, cintaDe, bombaDeLibreta, APAGABLES, siliconadoDe } from './data/upgrades.js';
import { stepSalitre } from './systems/salitre.js';
import { drawSalitre, drawLavado } from './render/salitre.js';
import { tirarFallas, esquirla as tirarEsquirla, estadoAvion, reparar as repararFallas, textoFallas, BASE_T, FALLAS_K } from './data/fallas.js';
import { ofertaSuelta, precioDe, TIENDA_N, CARTAS as CARTAS_SUELTAS, BANCO_KM, momentumDe, soporteDe, espoletasDe, potenciaDe, escudoDe, bombaSuelta, abDuraDe, abEsperaDe } from './data/banco_suelto.js';
import { leeDe } from './data/cartas_lee.js';
import { ALBUM, ALBUM_KEY, ALBUM_CATS, ALBUM_AVION_S } from './data/album.js';
import { FAUNA_VISTA } from './data/fauna.js';
import { pasoMuesca, muescaDe } from './core/muescas.js';
import { descPlano } from './data/desc_iconos.js';
import { tx as txDato } from './core/i18n.js';   // (el ingles de las cartas al elegirlas: data/en/cartas.js)
import { perfilDe, puedeManiobra, capacidadesDe, frenaAlRas } from './data/perfiles.js';
import * as frio from './systems/frio.js';
import { ALTO, VERT_MODOS, SALITRE, FALLA_ALERTA, PENA_MUERTE, TEMPO_MANO, motorSon, REGULADOR, TURBO_K, GAS_ZONAS, PUNTOS_K } from './data/tuning.js';
import { BUSQ } from './data/busqueda.js';
import { DMG_MODES } from './core/damage.js';
import { L, T, getLang, setLang, applyChrome, txEscenas, setCtrlReg } from './core/i18n.js';
setCtrlReg(() => cfg.vert === 'reg');   // (9/12: la tabla de CONTROLES dice los mandos del REGULADOR cuando esta puesto)
import { multOf } from './core/util.js';
import { pos as aguPos, ancho as aguAncho, margen as aguMargen, ventana as aguVentana } from './core/aguante.js';
import { armadoDbg as aguArmado, activo as aguActivo } from './systems/aguante.js';
import * as dialogue from './core/dialogue.js';
import { dlg, seqFromScreens, TYPE_CPS } from './core/dialogue.js';
import { SCENES, SECUENCIAS } from './data/story.js';
// lo que dicen el Turco y el Pichon en el TUTORIAL vive en su archivo, y se resuelve como cualquier escena
Object.assign(SCENES, TUT_SCENES);
// (5/12) las lineas del tutorial que nombran un mando eligen su variante por el aparato activo (core/dialogue.js txtOf)
dialogue.usarMando(padActivo, padTextoIn);
dialogue.usarIdioma(getLang);   // (8/12, revision de Steam: las lineas en el idioma activo, tambien las del tutorial)
import { S, setState, cfg, cam, plane, stats, resetPlane, resetStats, CTRL_DIRECT, CTRL_BANK, CTRL_MIRA } from './core/state.js';
import { hzWorld, stepHorizon } from './core/horizon.js';
import { cabina, enCabina, CABINA } from './core/cabina.js';
import { obstacles, soldiers, bullets, missiles, pmissiles, parts, popups, streaks, wake, gusts, estallidos,
         prune, clearWorld } from './core/world.js';
import { run, resetRun } from './core/run.js';
import { piqueAgua, puntosArriba, columnaBomba } from './core/fx.js';
import { proj, popup, explodeAt, polvoSuelo, bloodBurst, despiece, morir, actaDe, stepDestruccion, capParts, MUERTES, derribar, arrastrar, onda } from './core/fx.js';
import { ULTIMA_VARIANTE } from './core/fx.js';   // QUITAR con las sondas de v2
import { CHUNK_LIFE, CHUNKS_MAX, ONDA_T, FLASH_T,
  forzarVariante, variantesDe, recetaDe, MORIBUNDO_MAX, DESPIECE } from './data/despiece.js';
import { machNow, conoAmt, cruzo } from './core/mach.js';
import * as momentum from './legacy/momentum.js';
import * as tempo from './systems/tempo.js';
import * as rasante from './systems/rasante.js';
import * as radarSys from './systems/radarPropio.js';   // el radar propio del Super Etendard (15/10)
import { radarP } from './core/radarPropio.js';
import { RADAR_PROPIO, buqueRadar } from './data/radar_propio.js';
import { drawRadarOndas, drawRadarCazas, drawRadarBuques } from './render/radarPropio.js';
import * as chancha from './systems/chancha.js';
import { desgaste, misionCumplida, resetDesgaste } from './core/desgaste.js';
// ---- GANCHOS DE MOTOR (docs/historia/PLAN_4_PENDIENTES.md) ----------------------------------
// Las cuatro piezas que faltan se escriben en archivos propios y se cuelgan ACA, en la fase 2.
// Los imports estan puestos y las firmas cerradas y testeadas (tools/unit.js, «ganchos:») para que
// las cuatro vias puedan trabajar en paralelo sin inventar cada una su forma de engancharse.
//
// DONDE VA CADA UNA, y esto es el contrato:
//   G-09  interstitial(txt, p, t)      → la cadena de posmision, cerca de `S.state === 'epilogue'`.
//                                        Hoy: results → epilogue → upgrade. Tiene que quedar
//                                        results → upgrade → epilogue → «DIA SIGUIENTE» → brief.
//   G-04  tickDesgaste(n) / nivel()    → donde ya se cuentan los impactos del jugador. Y el
//                                        acumulado ENTRA AL PAYLOAD de systems/saves.js: si no se
//                                        guarda, el avion se cura solo al cargar una partida.
//   G-02  barksVivos() / drawBark()    → el bucle de vuelo. La condicion del arma sostenida sale de
//                                        systems/flight.js, que ya lleva el estado del canon.
//
// Estan importados y todavia sin llamar a proposito: la fase 0 fija la costura, no el cableado.
import * as saves from './systems/saves.js';
import { CAMPAIGNS } from './data/campaigns.js';
import { PRUEBAS } from './data/pruebas.js';
import { cinematicas, MV_FILM } from './data/cines.js';
import * as arena from './systems/arena.js';
import * as damage from './systems/damage.js';
import * as arena3D from './systems/three-arena.js';
// LAS ISLAS REALES (prototipo I0, docs/proyecto/ANALISIS_ISLAS_REALES.md): el pasillo entero volado sobre
// el mapa real. Solo desde PRUEBAS; `islas.enPasillo()` es falso en todo el resto del juego.
import * as islas from './systems/islas/islas.js';
import * as arenaRender from './render/arena.js';
// PASADA: el otro climax (docs/sistemas/SPEC_MODO_PASADA.md). Comparte la escena 3D con el arena.
import * as pasada from './systems/pasada.js';
import * as pasadaRender from './render/pasada.js';
import * as pulso from './systems/pulso.js';
import * as pulsoRender from './render/pulso.js';
import * as machRender from './render/mach.js';
import * as cine from './systems/cine.js';
import { drawCine } from './render/cine.js';
import { fichinEntero, acercarFichin, setFondo, FONDOS, setZoomFichin, ZOOMS, zoomDePantalla, salirDelFichin } from './render/ambiente.js';
import { arrancar, arranqueActivo } from './render/arranque.js';
import * as muni from './render/municion.js';
import * as blancoSys from './systems/blanco.js';
import * as rankingSys from './systems/ranking.js';
import * as seawolfSys from './systems/seawolf.js';
import * as artilleria from './systems/artilleria.js';
import * as capas from './systems/capas.js';
import { intensidadCruda, suavizar } from './core/intensidad.js';
import { PISTAS_CAPAS, CAPAS_PRUEBA } from './data/musica_capas.js';
import { drawArtilleria } from './render/artilleria.js';
import { drawZonaSW, drawEngancheSW, drawMisilSW, drawHumoSW } from './render/seawolf.js';
import { va as vientoAltoEst } from './core/vientoAlto.js';
import { drawAim9 } from './render/aim9.js';   // el Sidewinder de los Harrier
import { drawAden, drawAvisoAden } from './render/aden.js';   // la rafaga de los Harrier
import * as escapeSys from './systems/escape.js';
import { drawTirosPopa, capasTirosPopa, drawCap } from './render/escape.js';
import { stepRecibe } from './systems/recibe.js';
import { resetRecibe } from './core/recibe.js';
import { drawRecibe } from './render/recibe.js';
import { BL as BL_BLANCO, FASE_ESCAPE, SENAS, CIELO_VUELTA, CAP } from './data/blanco.js';
import { esDisparo } from './core/esquive.js';   // (5/12: la vida del Exocet pilotable)
import { EYEC_KM_CASA, EYEC_KM_ISLA, PARTS_FONDO_A, CAIDA, OLA_GIGANTE, ARRASTRE, EXO_PIL } from './data/tuning.js';
import { conBombaCentral, bombasDe, bombasTope, tanquesDe, COLGADO_MAX, cargaDe, CARGAS_ELEGIBLES, CARGA_ELEGIBLE_DESDE, CARGA_BASE, cargaParaAvion, EXOCET_ALCANCE_KM, capasDe, capasAvion } from './data/cargas.js';
import { AUDIO_BLOQUEADO } from './data/sonido.js';
import { bingoKm, gastoKm, capacidadKm, colgadoDe, velRelativa, estadoTanque, proximoPilon, kmALitrosTanque } from './core/nafta.js';
import { trayectoria } from './core/balistica.js';
import { blanco, balaTope, cajaSistema, sistemasATiro, altoEn, zVista } from './core/blanco.js';
import { drawTrayectoria, drawLineaExocet } from './render/trayectoria.js';
const BL_ALT_IDEAL = BL_BLANCO.ALT_IDEAL;
import { drawBlanco, drawBlancoHud, SEMAFORO } from './render/blanco.js';
import { drawRotuloVuelo, drawRotuloSobrecarga, ROTULO, ROTULO_T, ROTULO_NOMBRE, ROTULO_ESCAPE, ROTULO_FALLO } from './render/rotulo.js';
import { tarjetaPiloto, TARJETA_LADO, tarjetaLugar, NUMEROS } from './render/hud.js';
import { pilotoDelAvion } from './data/pilotos_avion.js';
import { PULSO, EXO_INTRO } from './data/pulso.js';
import { spawnSystem, sembrarAmenaza, modoGigante, pedirOlaGigante, sembrarPractica, sembrarEscape } from './systems/spawn.js';
import { collisionSystem } from './systems/collision.js';
import * as caza from './systems/caza.js';
import * as persec from './systems/persec.js';
import { drawCaza, zv as zvCaza, setLucesCaza } from './render/caza.js';
import { sombraVolador } from './render/sombras.js';
import { anilloCercania } from './render/cercania.js';
import { DEFENSAS } from './data/defensas.js';
import { drawPersec, drawCinta, cintaRect, drawAmenazasExo } from './render/persec.js';
import { drawChancha } from './render/chancha.js';
import { inp, mouse, pointer, puntero, flags, padInfo, padActivo, mandoCambiar, setMandoModo, mandoModo, initInput , padTexto as padTextoIn } from './core/input.js';
import { flightSystem } from './systems/flight.js';
import { drawPlane, anguloPose, acercaRas9 } from './render/plane.js';
import { solSombra } from './render/sombras.js';
import { drawVientoAvion, resetVientoAvion, vientoAvionEstado } from './render/vientoAvion.js';
import { drawExocet, drawZonaExo, drawExocetVuelo } from './render/exocet.js';   // (5/12: el Exocet pilotable)
import { drawRadarSE } from './render/radarSE.js';   // (5/12: el radar del Super Etendard marca todo)
// LA INCLINACION DEL VIENTO (tangente del angulo de la pose, suavizada con su propio reloj): ver "ráfagas de viento" en draw
let vientoTan = 0, vientoT = -1;
const centroViento = { x: 0, y: 0 };
// (23/11, el autor: "quiza hay que inclinarlas mas, y mover el centro hacia donde va el avion; deben tener de centro el
// avion"): INCLINA multiplica la inclinacion de la pose; CORRE es cuantos px por unidad de tangente se corre el centro
// de las lineas hacia donde va la trompa (arriba si sube)
const VIENTO = { INCLINA: 2.2, CORRE: 70, VY_K: 60, VY_TOPE: 0.4 };   // (7/12: VY_K m/s por unidad de tangente, hasta VY_TOPE)
const vientoY = (x, cx = W / 2) => Math.abs(x - cx) * vientoTan * VIENTO.INCLINA;
function vientoPaso() {
  const t = performance.now() / 1000, d = vientoT < 0 ? 0 : Math.min(0.05, t - vientoT); vientoT = t;
  // (7/12, el autor: "agregarle los palitos de velocidad inclinados detras" — manteniendo arriba): la pose se ASIENTA a 7°
  // trepando sostenido y las lineas quedaban casi derechas; ahora manda la que mas incline, la pose o la trepada de verdad
  const tPose = Math.tan(anguloPose() * Math.PI / 180), tVy = Math.max(-VIENTO.VY_TOPE, Math.min(VIENTO.VY_TOPE, (plane.vy || 0) / VIENTO.VY_K));
  const tQuiere = Math.abs(tVy) > Math.abs(tPose) && Math.sign(tVy) === Math.sign(tPose || tVy) ? tVy : tPose;
  vientoTan += (tQuiere - vientoTan) * Math.min(1, d * 8);
}
import { drawBullet } from './render/ammo.js';
import * as hud from './render/hud.js';
import * as world from './render/world.js';
import { drawMarco } from './render/marco.js';
import * as soldierArt from './render/soldiers.js';
import { theme, applyTheme, pasoTema } from './render/theme.js';
import { temaMenuNombre, temaMenuPaso, temaMenuAjustar, setFiltroVoz, misilCerca, setNivel, currentTrackName, retenerMusica, sonidoTubo, sonidoFicha, arranquePc, zumbido, sonidoCarga, zonaRadar, pausarAudio, sortearPista, detectando, salpicon as salpiconSfx, silbidoCaida } from './systems/audio.js';
import { drawCarga, CARGA, CARGA_T } from './render/carga.js';
import { audio, beep, boom, sfxOne, sfxSrc, setMuted, isMuted, updateSfx, updateMusic, engineFly,
         engineOff, engineRumble, duck, tickDuck, setRunMusic, prevTrack, nextTrack,
         setRasante, sfxStop, cortarSonidos, cortarLoop } from './systems/audio.js';
import * as world3D from './legacy/three-world.js';
import { cv, ctx, W, H, DW, DH, HOR, F, PZ, SC, px, panel, U, pxFino, avisoFont, labelFont, probarFuente, setPZ, titleFont, setEscalaModo } from './render/ctx.js';
import * as screens from './render/screens.js';
import { drawMando, drawDemoRasante, drawDemoBomba, BOMBA_ALTO } from './render/mando.js';
import { decir as decirRadio, apuntar as apuntarRadio, callar as callarRadio, tickRadio, radio as radioBox, restante as radioRest, visible as radioVis, log as radioLog, retener as retenerRadio, ocupada as radioOcupada } from './core/radioVN.js';
import { PLANES, SHEET_FW, SHEET_FH, SHEET_NF, SHEET_ROWS, cargarHojas } from './data/planes.js';
import { TIP_DBG } from './render/plane.js';   // QUITAR con __tipdbg
import { drawDesenfoque, BLUR_DBG } from './render/desenfoque.js';   // BLUR_DBG: QUITAR con __blurdbg
import { drawBrillo, inicioLuz, luz } from './render/brillo.js';
import { lucesEnemigo } from './render/luces_enemigos.js';
import { drawNubesAltas, nubesAltas } from './render/nubes_altas.js';
import { drawSierras } from './render/sierras.js';
import { drawNubesCielo } from './render/nubes_cielo.js';   // las nubes y la vida del cielo de fondo (21/11)
import { setFrente, sortearFrente, resetFrente, hayFrente, frenteManda, stepFrente } from './systems/frente.js';
import { drawFrenteMuro, drawFrenteNiebla, solTapado } from './render/frente.js';
import { drawRayos } from './render/rayos.js';
import { stepTormenta, resetTormenta, fogonazoTormenta, rayosVivos, rayoCerca } from './systems/tormenta.js';
import { nocheDe, drawNoche, tableroNoche, luzNoche, drawReflejoLuna } from './render/noche.js';
import { drawAtardecer } from './render/atardecer.js';   // (10-11/12: el atardecer, cielo naranja y mar carbon)
import { NOCHE } from './data/noche.js';
import { drawAureola, AURA_NORMAL, AURA_DBG } from './render/aureola.js';   // AURA_DBG: QUITAR con __auradbg
import * as menus from './render/menus.js';
import { drawMapaIslas, marco as marcoMapa } from './render/islas_mapa.js';
import { drawRedIslas, drawAmenazas } from './render/islas_radar.js';
import { stepRain, stepSpray, drawRain, RAIN_N, modoNieve, lluviaRapida } from './render/rain.js';
import { stepFog, resetFog, inBank, bankLeft, tookEntry, takeExit, fogFade, fogVis } from './systems/fog.js';
import { FOG_MOTOR } from './data/tuning.js';
import { setNiebla, luzDelCielo } from './render/borde.js';
import * as chafita from './render/chafita.js';
import { lanzarCola, lanzarFrente } from './core/aim9.js';
import { humo as humoHorneado } from './render/fuego.js';
import { MIRA_IDS } from './render/miras.js';
import * as momRender from './legacy/momentum_render.js';
import { drawMira } from './render/miras.js';
import { drawCabina } from './render/cabina.js';
import { glifosDe } from './render/glifos.js';
import { pitchTarget, applyEnergy, applyDrag, scrapeLimit, speedTarget, windFactor,
         PITCH_LERP, SCRAPE_RECOVER, SCRAPE_LIFT, AFTER_STEP, AFTER_MAX } from './core/physics.js';
import { BOMBA_CARGA_T, BOMBA_CARGA_VZ, CH_VAIVEN, CH_AJUSTE, CH_IMAN } from './data/tuning.js';
import { BOMBA_EYECTOR, BOMBA_ENVION, BOMBA_PANZA, BOMBA_DERIVA, SPAWN_Z as BOMBA_Z_TOPE, TQ_ALA_X, CH_ETA_RUTA, CH_ROJO, NAFTA_DURA, CH_ROJO_EN, RADAR_TRAS_CHANCHA, CH_ALT, CH_ETA, CHAPITAS, BORDE_DESTELLO, CH_SIEMPRE } from './data/tuning.js';
import { LAND_APPROACH_M, LAND_ALT0, LAND_SPD_MIN, LAND_SPD_MAX, LAND_SPD_OK, LAND_REG,
         LAND_VY_SUAVE, LAND_VY_DURO, LAND_PITCH_OK, LAND_GEAR_DRAG, LAND_GEAR_MIN_T,
         LAND_COSTO_CHAPA, LAND_PTS, FUGA_Y } from './data/tuning.js';
import { MSL_MAX, GEAR_T, RADAR_ALT, FLY_TOP, FLY_X, VEIL_IN, VEIL_FULL, VEIL_OUT,
  RAS_DUR, RAS_LAT_HZ, ZZ_FONDO_K, BANDA_ALT } from './data/tuning.js';
// ¿"cerca" del techo del radar? Es la ventana donde '↑ arriba + ↑↑' deja de ofrecerte llegar al
// borde y pasa a ofrecerte cruzarlo. 4 unidades: lo justo para que salga del ASCENSO anterior y
// repetir el combo, sin que se dispare desde una altura donde todavia tenias margen.
const CLIMB_NEAR = 4;
// DONDE DEJA EL DESCENSO: adentro de la banda del x10 (multOf: alt <= 4.5) pero sin pegarse al
// agua — ahi abajo esta el roce y la maniobra no deberia matarte por llegar. Es el espejo de
// RADAR_ALT: el BORDE de la banda a la que te lleva, no el fondo.
const DIVE_RAS = 4;
import { MV_HI, MV_LO, maniobras, MV_VISTAS, MOVES, WINGMV } from './data/moves.js';
import * as moves from './systems/moves.js';
import * as squad from './systems/squad.js';
// TRAMOS (docs/sistemas/SPEC_TRAMOS.md): el guion de spawn por mision. El orquestador le pasa
// la lista al empezar la corrida y despacha su radio; el sembrador y LA COLA la leen.
import * as tramos from './systems/tramos.js';
import * as fases from './systems/fases.js';
import * as geografia from './systems/geografia.js';
import { alturaBlanco, alturaSuelo, esTierraEn } from './core/geografia.js';   // el piso de una estructura (PLAN_GEOGRAFIA G5)   // PLAN_GEOGRAFIA: el terreno por tramos
import * as rutaSys from './systems/ruta.js';
import * as naftaSys from './systems/nafta.js';
import * as estrellas from './systems/estrellas.js';
import * as chapitasSys from './systems/chapitas.js';
import { piso as pisoEstrella } from './core/estrellas.js';
import { EST_MAX, METRALLAS, ROTA_AUTO, SIN_PREP_S } from './data/tuning.js';
import { SENALES, SENAL_GLOBO_T, SENAL_ARMADA_T, SENAS_COMP } from './data/senales.js';
import { cartel, cartelSostenido, tickCarteles, limpiarCarteles, carteles } from './core/cartel.js';
import { CARA_DE_RADIO, decirLinea, setVozLibro } from './core/voz.js';
import { tickAvisoAim9, resetAvisoAim9 } from './systems/avisoAim9.js';   // (6/12) un compañero avisa el Sidewinder en la cola
import { derrota, esChoque, tipoDerribo } from './data/derrotas.js';
import { SOBREVUELO, EYECCION_PREMIO, ISLAS_BOMBAS } from './data/islas_teatro.js';
import { DEV, FULL, TODO } from './core/dev.js';
import { defensaDe } from './data/defensas.js';
import { calibreDe, ARTILLERIA } from './data/sistemas_buque.js';
import * as faunaSys from './systems/fauna.js';
import * as puntosV from './systems/puntosVientos.js';   // (4/12: los puntos de VIENTOS, PAZ y DESTREZA)
import * as fauna3d from './systems/islas/fauna3d.js';   // (5/12: lo que se vio en LAS ISLAS, para las estampitas de fauna)
import { cineExocetSonido } from './render/cine_exocet.js';   // (5/12: la cinematica del Exocet — window.cineExocet(onEnd), la llama el control del misil)
cineExocetSonido({ motor: () => sfxOne('exocetSale'), callar: () => sfxStop('exocetSale', 0.3) });   // (5/12: el motor del misil en la cinematica)
import * as arosSys from './systems/aros.js';   // (4/12: los aros de VIENTOS DEL ATLANTICO · DESTREZA)
import * as arcoirisSys from './systems/arcoiris.js';   // (6/12: el arcoiris de DESTREZA — render/arcoiris.js lo dibuja)
import { drawArcoiris } from './render/arcoiris.js';
import { BOMBAS, bombaDe, bombaInfo } from './data/bombas.js';
import { paresDe } from './data/patrullas.js';
import { pose as poseSenal } from './core/senales.js';
import * as zigzag from './systems/zigzag.js';
import * as zigzagCore from './core/zigzag.js';
import { drawParedes, drawBarreras, techoLadera } from './render/paredes.js';
import { techoCol } from './render/oclusion.js';
import { drawIslas } from './render/islas.js';   // PLAN_GEOGRAFIA G4: la tierra que cruza el carril y se levanta
// LAS CHARLAS EN VUELO (docs/sistemas/SPEC_CHARLAS_VUELO.md): dialogo durante la mision jugable.
// El sistema es dueño de la FASE y nada mas; el que arranca el motor de lineas, el que apaga el
// HUD y el que corta en la muerte es este archivo — el sistema devuelve señales.
import * as charla from './systems/charla.js';
import { FIELES } from './data/pilots.js';
import * as squadRender from './render/squad.js';
import { turboDz } from './systems/vuelo.js';
// LAS PIRUETAS DE ACTOR (PLAN_MANIOBRAS_FASES M1): un Fiel entra, vuela una maniobra y se va. Es
// puesta en escena — no dispara, no choca y no toca al jugador (regla §3.7 del plan).
import * as wingmv from './systems/wingmv.js';
import { drawActores } from './render/wingmv.js';
import * as teatro from './systems/teatro.js';
import { drawTiros } from './render/teatro.js';
import { canRelevo, pilotIdx, formationSlots, puestoFormacion, naftaCompanero, alMando, detras, RELEVO_WRECK, RELEVO_DUR } from './core/squad.js';
import { RUNWAYS, AIR_START_Y, PORT_H } from './data/runways.js';
import { sembrarAzar, hashTexto } from './core/azar.js';
import { pilotosDe } from './data/pilotos_generales.js';
import { apodoAvion } from './data/apodos_aviones.js';
import { vibraSuelta, vibraChoque, vibraMotor } from './core/vibra.js';   // (26/11: el mando — las sueltas y el derribo)

  (() => {
    'use strict';
    // ?qa acorta las distancias de mision para que las pruebas automatizadas puedan llegar al
    // MOMENTUM en segundos (tools/smoke.js). Sin el flag no cambia nada: QA_DIST vale 1.
    // Misma idea que el ?no3d de abajo: una costura de prueba, explicita y sin efecto en el juego.
    const QA_DIST = /\bqa\b/.test(location.search) ? 0.06 : 1;

    // EL FONDO alrededor del juego (render/ambiente.js), con el de fabrica; si hay uno guardado lo
    // pone loadOpts() al leer la fila de OPCIONES
    // el acercamiento de fabrica sale del monitor (render/ambiente.js); si hay uno elegido en OPCIONES,
    // loadOpts() lo pone despues
    cfg.fichinZoom = zoomDePantalla();
    setZoomFichin(cfg.fichinZoom);
    // EL JUEGO ARRANCA SIEMPRE EN EL FICHIN ENTERO (21/10, el autor: "el inicio SIEMPRE tiene que arrancar con
    // fichin, luego convertir a pantalla completa o con resplandor o la configuracion que tenga"). Mientras dura
    // el arranque el fondo es el gabinete, diga lo que diga OPCIONES —loadOpts corre despues y lo pisaba—; al
    // terminar, el acercamiento y recien ahi el fondo elegido (ver `alTerminar`).
    let fondoEnArranque = true;
    setFondo('fichin');
    // EL ARRANQUE DEL FICHIN (render/arranque.js): negro, el gabinete, el tubo que se prende, el
    // BIOS, INSERTE FICHA, la ficha y PRESIONE CUALQUIER TECLA.
    // La musica de la portada espera a que el jugador "continue".
    retenerMusica(true);
    // …y el GABINETE ENTERO hasta la ficha: al echarla, la camara se acerca a como se juega
    // (render/ambiente.js). Tambien al terminar, por si el arranque se salteo (pruebas, sin ?intro).
    fichinEntero();
    arrancar({ alEmpezar: () => arranquePc('alto'), alFinBios: () => arranquePc('bajo'),
      alPrender: sonidoTubo, alCargado: () => sfxOne('insertCoin'),
      alFicha: () => { sonidoFicha(); acercarFichin(); },
      alTerminar: () => { arranquePc(false); retenerMusica(false);
        // EL FICHIN, Y DESPUES LO ELEGIDO. Con el arranque entero la ficha ya empezo el acercamiento; sin
        // arranque (MODO DEV) el gabinete se ve un momento entero y recien ahi se acerca. Terminado el
        // acercamiento (ACERCA_T de render/ambiente.js), el fondo de OPCIONES. En las pruebas (sin el
        // preload de Electron) no hay espera: el fondo elegido de una.
        const app = typeof window !== 'undefined' && window.RASANTE_APP;
        // EL CAMBIO, POR NEGRO (22/10, el autor: "el efecto que acerca y cambia al resplandor tiene que ser
        // menos violento, hoy cambia de un segundo a otro"): se funde a negro medio segundo, recien ahi cambia
        // el fondo (y con el el tamaño y el lugar del juego, que es lo que saltaba), y vuelve del negro con
        // el fundido largo del arranque (#arranque y `fondo-cambio` en styles.css).
        // (22/10: y no por negro — ACERCANDO: el juego crece hasta su lugar y el gabinete de atras se
        // agranda, se desenfoca y se va; render/ambiente.js `salirDelFichin`)
        const aplicar = () => {
          fondoEnArranque = false;
          if (cfg.fondo !== 'fichin') salirDelFichin(cfg.fondo);
        };
        if (!app) { acercarFichin(); fondoEnArranque = false; if (cfg.fondo !== 'fichin') setFondo(cfg.fondo); }
        else if (window.RASANTE_DEV) setTimeout(() => { acercarFichin(); setTimeout(aplicar, 1500); }, 900);
        else { acercarFichin(); setTimeout(aplicar, 900); }
        // EN MODO DEV, DIRECTO AL MENU (8/10, core/dev.js): sin portada que pida una tecla
        if (typeof window !== 'undefined' && window.RASANTE_DEV && S.state === 'title') setState('modeselect');
      } });

    // three.js vive ahora en systems/three-world.js (resuelve window.THREE y el guard ?no3d por
    // su cuenta). Aca ya no hace falta saber nada de WebGL: el 3D entra por world3D.frame().
    // el canvas, su contexto y las medidas del mundo viven en render/ctx.js (ver el import)
    // la longitud de tierra firme (pista de Puerto Argentino) antes del mar es cfg.coast (ver config)

    // ---------- paleta ----------


    const LANGS = Object.keys(STRINGS);   // idiomas disponibles: los ofrece la fila IDIOMA

    // ====================== CONFIGURACIÓN DE MAPA / NIVELES / MODOS ======================
    // Estilos de agua (malla de puntos). 'sea' = tono Atlántico; 'violet' = neón tipo boostivity.

    // Presets de cielo/fondo.


    // cfg = características ACTIVAS del mapa (las lee el juego). Se editan en vivo con el menú [M]
    // o se cargan desde un nivel de campaña. Base para prototipar niveles.
    // fuelOn: el combustible es el RELOJ del run (mantener la secuencia agarrando bidones).
    // Se puede apagar en el menú [M] (COMBUSTIBLE: NO) para pruebas / vuelo libre.
    // paleta de tierra (turba malvinense). Se vuela A RAS del suelo para atropellar soldados (no es letal).

    function applyCfg(dur) { applyTheme(cfg, dur); if (!(dur > 0)) nocheSuave = 0; }
    // EL CIELO PAULATINO (23/11, el autor: "a la tarde y se vuelve de noche de una… debe ser paulatino, con opacidad"):
    // cuando lo cambia el FRENTE DE TORMENTA, la paleta se mezcla (render/theme.js) y la capa de la noche entra o sale
    // con su opacidad en CIELO_FUNDIDO segundos, en vez de aparecer en el cuadro del cambio
    const CIELO_FUNDIDO = 4;
    let nocheSuave = 0, nocheK = 0, nocheUlt = null, nocheReloj = 0;
    // EL RADAR POR TOQUES (7/12): hasta cuando queda prendido por lo que sumaron los toques, y si la tecla ya se solto
    let radarHasta = 0, radarSuelto = true;
    const apagarRadar = () => { if (radarSys.toggle() === 'off') { sfxStop('radarAzul', 0.3); sfxStop('radarDetecta', 0.2); beep(520, 0.06, 'sine', 0.04, -150); } };
    /** La noche de este cuadro, con su opacidad fundida si viene de un cambio suave. */
    function nocheFundida(n) {
      const ahora = performance.now() / 1000, dt = nocheReloj ? Math.min(0.1, ahora - nocheReloj) : 0;
      nocheReloj = ahora;
      if (n) nocheUlt = n;
      if (nocheSuave > 0) { nocheSuave = Math.max(0, nocheSuave - dt); nocheK = Math.max(0, Math.min(1, nocheK + (n ? 1 : -1) * dt / CIELO_FUNDIDO)); }
      else nocheK = n ? 1 : 0;
      if (nocheK <= 0 || !nocheUlt) return null;
      return nocheK >= 1 && n ? n : { ...nocheUlt, a: nocheUlt.a * nocheK };
    }

    // fija el layout de zonas del MOMENTUM segun la clase del buque
    // (MOM_LAYOUTS/SHIP_CLASS se definen mas abajo; esto solo corre al armar un run)
    function useShip(s) { momentum.setLayout(s); arena.setShip(s); pasada.setShip(s); return s; }
    function randomShip() { return useShip(SHIPS[Math.floor(Math.random() * SHIPS.length)]); }
    // randomiza el mapa. No toca meters (se setea aparte, para pruebas).
    // SIN USO HOY: el ciclo de muerte pasó a jugar las MISSIONS, que traen su propia cfg. Se deja
    // porque sirve para prototipar mapas y para darle variedad de clima al ciclo si se quiere.
    function randomizeCfg() {
      const skies = Object.keys(SKY_PRESETS), obs = [0.5, 1, 1, 1.7];
      cfg.sky = skies[Math.floor(Math.random() * skies.length)];
      cfg.water = Math.random() < 0.25 ? 'violet' : 'sea';
      cfg.wind = Math.random() < 0.7;
      cfg.obstacles = obs[Math.floor(Math.random() * obs.length)];
      cfg.terrain = Math.random() < 0.4 ? 'land' : 'sea';
      applyCfg();
    }

    // ---------- MODOS ----------
    // 'survival' = el modo actual (infinito, juntar puntos hasta morir).
    // 'campaign' = modo historia: recorre MISSIONS en orden. 'cycle' juega las mismas al azar.
    let gameMode = 'survival';
    // ---------- LOS MODOS SUELTOS: POR LA PATRIA y CICLO DE MUERTE (data/modos_sueltos.js, 16/10) ----------
    // Los dos son la misma corrida infinita —mundo al azar, presion que crece con los km y con la alarma,
    // el escuadron de la dificultad como vidas, usar cosas cuesta puntos—; el ciclo le suma BLANCOS que se
    // encadenan. No cuentan las herramientas (S.test) ni el libro de vuelo.
    // `?fijo` (sonda): POR LA PATRIA con el mundo de siempre — lo usan los fixtures que MIDEN volando en el
    // pasillo infinito (maniobras): un mundo al azar con la presion subiendo no es una vara.
    const FIJO = typeof location !== 'undefined' && /[?&]fijo\b/.test(location.search);
    const suelto = () => (gameMode === 'survival' || gameMode === 'cycle') && !S.test && !libro && !FIJO;
    // arranca en FACIL cada vez que se abre el juego (autor, 16/10): no se guarda la ultima elegida
    let dificultad = DIF_DEFAULT;
    // la pantalla de la DIFICULTAD (despues del avion): el cursor recorre las cuatro y ATRAS
    let difSel = DIF_DEFAULT;
    // LOS INDICADORES DE AYUDA (data/modos_sueltos.js `ayudas`): las marcas de los Harriers y del objetivo
    const ayudas = () => DIFICULTADES[dificultad].ayudas !== false;
    let fichaScroll = 0;   // cuantos renglones bajo la ficha del avion (las flechas arriba/abajo)
    function difNav(dir) {
      const n = DIFICULTADES.length + 1;
      difSel = (difSel + dir + n) % n;
      beep(520, 0.05, 'square', 0.04);
    }
    /** Arranca la corrida de un modo suelto (o de la mision del ciclo) desde el menu. */
    function arrancarSuelto() {
      reset(); setRunObjective(); conAuto = true;
      // los dos modos sueltos salen derecho al despegue: el CICLO es POR LA PATRIA con blancos
      // (16/10), y la tarjeta del blanco la dice la cinta de arriba
      setState(afterBrief()); sfxOne('lv1'); beep(600, 0.08, 'square', 0.05);
    }
    let swooshDz = 0, swooshVel = 0, swooshT = 0;   // el SWOOSH del avion que se acerca a la camara
    const SWOOSH_V = 6;                              // m/s de acercamiento (lo dibujado) para que suene
    let autoAire = false;     // …y arranco en vuelo: el piloto automatico cuenta (sin despegue no hay otra cuenta)
    let conAuto = false;      // la corrida suelta que arranca lleva el PILOTO AUTOMATICO despues del despegue (ARRANQUE)
    let oleadaVista = 0;      // la ultima oleada anunciada (modos sueltos): al subir sale el cartel
    let kmPrevios = 0;        // CICLO: los km de los blancos anteriores de esta corrida (la rampa los cuenta)
    let startCiclo = null;    // CICLO: el arranque elegido en OPCIONES, mientras los blancos encadenados salen en vuelo
    let cfgPersec = null;     // lo que el mundo al azar piso de la cfg, para devolverselo a PERSECUCION (que usa la cfg cruda)
    const pesado = lista => { const tot = lista.reduce((a, [, p]) => a + p, 0); let r = Math.random() * tot;
      for (const [v, p] of lista) { if ((r -= p) < 0) return v; } return lista[0][0]; };
    /** EL MUNDO AL AZAR: cielo (y con el, la hora), terreno, lluvia, niebla y viento. */
    let climaLleva = null;   // CICLO: el clima del blanco vencido, que el siguiente conserva (siguienteBlanco)
    function sortearEntorno() {
      // EL CLIMA NO CAMBIA AL PASAR EL BUQUE (28/11, el autor: "el clima NO DEBE CAMBIAR TAN REPENTINAMENTE AL PASAR POR EL
      // BARCO BOMBARDEADO"): el blanco encadenado sigue con el cielo, el mar, el terreno, la lluvia, la niebla y el viento
      // de antes — la lluvia y el viento igual se re-sortean de a poco con los km (CLIMA.cadaKm)
      if (encadena && climaLleva) {
        Object.assign(cfg, climaLleva); climaLleva = null; gigNivel = false;
        for (const k in PERILLAS) cfg[k] = PERILLAS[k].base * DIFICULTADES[dificultad].k;
        climaKm = CLIMA.cadaKm[0] + Math.random() * (CLIMA.cadaKm[1] - CLIMA.cadaKm[0]);
        applyCfg();
        return;
      }
      if (!cfgPersec) cfgPersec = { sky: cfg.sky, water: cfg.water, terrain: cfg.terrain, wind: cfg.wind, rain: cfg.rain,
        fog: cfg.fog, obstacles: cfg.obstacles, bombs: cfg.bombs, caza: cfg.caza };
      const cielo = pesado(ENTORNO.cielos);
      cfg.sky = SKY_PRESETS[cielo] ? cielo : 'dusk';
      cfg.water = 'auto';
      cfg.terrain = pesado(ENTORNO.terrenos);
      // LA OLA GIGANTE arranca el nivel (16/11, OLA_GIGANTE.SUELTO): a veces la corrida —o el blanco nuevo del
      // CICLO— sale de noche y tormenta, con mar adelante, y la gigante viene en el arranque, sin enemigos
      // (SONDA: `window.__gigForzar = true/false` fija el sorteo — para probarla sin esperar el 30%)
      const gf = typeof window !== 'undefined' ? window.__gigForzar : undefined;
      gigNivel = gf !== undefined ? !!gf : Math.random() < OLA_GIGANTE.SUELTO.P;
      if (gigNivel) { cfg.sky = 'storm'; cfg.terrain = 'sea'; }
      cfg.rain = cfg.sky === 'storm' || Math.random() < ENTORNO.lluvia ? 1 : 0;
      cfg.fog = Math.random() < ENTORNO.niebla ? 1 : 0;
      cfg.wind = Math.random() < ENTORNO.viento;
      for (const k in PERILLAS) cfg[k] = PERILLAS[k].base * DIFICULTADES[dificultad].k;
      climaKm = CLIMA.cadaKm[0] + Math.random() * (CLIMA.cadaKm[1] - CLIMA.cadaKm[0]);
      applyCfg();
    }
    /** EL MAPA AL AZAR (16/10): una geografia sorteada (data/modos_sueltos.js MAPA) que va cambiando el
     *  suelo y los accidentes mientras se vuela — mar, costas, tierra con lomas, islas, acantilados, bancos
     *  de niebla. `objM`: los metros contra los que se escribe (el blanco del ciclo, o el largo de POR LA
     *  PATRIA); `buque`: con un buque de blanco, alrededor del objetivo siempre hay mar (lo exige el validador).
     *  El primer tramo es el terreno del arranque, asi el despegue no cambia. */
    function sortearGeografia(objM, buque) {
      const largo = objM > 0 ? objM : MAPA.largoKm * 1000, az = ([a, b]) => a + Math.random() * (b - a);
      const lista = [], finMar = buque ? 0.86 : 1;
      let d = 0, prev = null, lado = 'izq';
      while (d / largo < finMar) {
        // (CICLO: agua, buque, agua — MAPA.suelosCiclo; el blanco encadenado ya arranca en vuelo, sobre el mar)
        const ciclo = gameMode === 'cycle';
        let suelo = prev === null ? (ciclo && encadena ? 'mar' : cfg.terrain === 'land' ? 'tierra' : cfg.terrain === 'coast' ? 'costa' : 'mar') : pesado(ciclo ? MAPA.suelosCiclo : MAPA.suelos);
        if (suelo === 'isla' && prev !== 'mar') suelo = 'mar';            // una isla va entre mar
        if (prev === 'isla') suelo = 'mar';
        const t = { suelo };
        if (suelo === 'costa') { if (prev !== 'costa') lado = Math.random() < 0.5 ? 'izq' : 'der'; t.lado = lado; }
        if (suelo === 'tierra') t.lomas = Math.round(az(MAPA.lomas));
        if (suelo === 'mar' && prev !== null && Math.random() < MAPA.paredes) t.paredes = ['izq', 'der', 'ambos'][(Math.random() * 3) | 0];
        if (prev !== null && Math.random() < MAPA.niebla) t.niebla = 1;
        d += (suelo === 'isla' ? 0.5 : az(MAPA.tramoKm)) * 1000;
        if (prev === null && gigNivel && suelo === 'mar') d = Math.max(d, OLA_GIGANTE.SUELTO.MAR_M + 1500);   // (el mar de la gigante)
        t.hasta = Math.min(finMar, d / largo);
        if (lista.length && t.hasta <= lista[lista.length - 1].hasta) break;
        lista.push(t); prev = suelo;
      }
      // el cierre: mar hasta el final (el buque, o lo que quede del camino)
      if (!lista.length || lista[lista.length - 1].hasta < 2) {
        if (prev === 'mar' && lista.length) lista[lista.length - 1].hasta = 2;
        else lista.push({ suelo: 'mar', hasta: 2 });
      }
      return { lista, obj: largo };
    }
    let climaKm = Infinity;   // el km en que se vuelve a sortear el clima (lluvia y viento)
    let navF = 1, navT = 0;   // las luces de navegacion propias: 1 prendidas, 0 apagadas (zona de radar)
    let gigNivel = false;     // este nivel (la corrida de POR LA PATRIA, el blanco del CICLO) arranca con la OLA GIGANTE
    /** LA PRESION, cuadro a cuadro: dificultad × rampa de km × alarma, sobre la base de cada perilla. */
    function aplicarPresion(dt) {
      const km = kmPrevios + Math.max(0, run.dist) / 1000, est = run.estrellas | 0;
      // EL CLIMA CAMBIA mientras se vuela (16/10): lluvia y viento, re-sorteados cada tantos km. El cielo no.
      if (km >= climaKm && !frenteManda()) {   // (con un frente encima, el clima lo maneja el frente)
        cfg.rain = cfg.sky === 'storm' || Math.random() < CLIMA.lluvia ? 1 : 0;
        cfg.wind = Math.random() < CLIMA.viento;
        climaKm = km + CLIMA.cadaKm[0] + Math.random() * (CLIMA.cadaKm[1] - CLIMA.cadaKm[0]);
      }
      // EL NIVEL DE LA CORRIDA (data/modos_sueltos.js `nivelCorrida`): crece con los km y de el sale todo
      const niv = nivelCorrida(km);
      // LA OLEADA QUE SUBE se anuncia (el HUD la muestra siempre: drawOleada en render/hud.js)
      const ol = oleadaDe(km);
      if (ol.n > oleadaVista) {
        if (oleadaVista > 0 && S.state === 'play') cartel(ol.max ? T('hud_oleadaTope') : T('hud_oleadaSube', { n: ol.n }), P.warn);
        // (POR LA PATRIA: la oleada nueva es el nivel que arranca — con tormenta, a veces trae la gigante)
        if (oleadaVista > 0 && gameMode !== 'cycle' && cfg.sky === 'storm' && Math.random() < OLA_GIGANTE.SUELTO.P_OLEADA) pedirOlaGigante();
        oleadaVista = ol.n;
      }
      const golpe = ALARMA.golpe[0] + (ALARMA.golpe[1] - ALARMA.golpe[0]) * niv;
      const alarma = est > 0 ? golpe * (1 + ALARMA.porEstrella * (est - 1)) : 1;
      // …la barra del radar: lenta al arrancar, la de siempre recien con el nivel pleno (flight.js)
      cfg.detCargaS = DETECCION.cargaS[0] + (DETECCION.cargaS[1] - DETECCION.cargaS[0]) * niv;
      // …y LOS BIDONES: solo si este avion no puede llamar a la Chancha, y solo sobre tierra (spawn.js)
      cfg.bidonSolo = chanchaViva() ? 'nunca' : 'tierra';
      cfg.siembraSuelta = true;   // (3/12: formaciones, pocas fragatas chicas y la tierra poblada — systems/spawn.js)
      cfg.raleo = gameMode === 'cycle' ? 0.35 : 0;   // (3/12: el ciclo todo mar siembra en todo el tramo — ver spawn.js)
      // (3/12, el autor: en CICLO "estan en FILA… injugable" y en PATRIA "fila de helicopteros con un hueco, ¿que tan real es
      // eso? es ridiculo"): las FORMACIONES quedan apagadas en los dos modos (el codigo sigue en spawn.js, sin uso)
      cfg.formaciones = false;
      // LA OLA DEL CICLO (PLAN_ROGUELIKE_SUELTOS §4): la presion no sube pareja — es baja al dejar un objetivo
      // (el escape, con las alarmas bajando) y crece a medida que te acercas al siguiente, hasta el ataque
      const uO = Math.max(0, Math.min(1, run.dist / Math.max(1, objectiveDist)));
      // (EL NEPTUNE: el blanco ya esta ubicado — la primera parte de la aproximacion es mas tranquila)
      // (3/12, el autor: "al inicio del escape varios enemigos dispersos… y luego reducir la cantidad a medida que se escapa"):
      // en el tramo encadenado (`run.escapeCiclo`), del ESCAPE_CICLO.ALTO al salir, bajando hasta el BAJO en la primera
      // parte del tramo; despues vuelve a crecer hacia el buque siguiente como siempre
      const E = ESCAPE_CICLO, uE = Math.min(1, uO / E.HASTA);
      const olaBase = run.neptune ? 0.5 + 0.75 * uO * uO : 0.65 + 0.6 * uO;
      // (9/12, el autor: "ciclo de muerte deberia tener espacios mas chill: ESPACIO CHILL + RECARGA > LUEGO APARECE RADAR >
      // LUEGO BOMBA DE BARCO PASA > LUEGO ESCAPA PIERDE ALARMAS > LUEGO CHILL y asi"): el escape ya se juega ANTES del blanco
      // siguiente (blanco.js abre el escape al cruzar), asi que cada tramo arranca CALMO —casi sin enemigos y el radar apagado—
      // hasta CICLO_RITMO.CHILL, y desde ahi entra la ZONA DE RADAR y la presion crece hasta el buque
      const enChill = gameMode === 'cycle' && suelto() && objectiveDist > 0 && uO < CICLO_RITMO.CHILL;
      const uR = Math.max(0, (uO - CICLO_RITMO.CHILL) / (1 - CICLO_RITMO.CHILL));
      const ola = gameMode === 'cycle' && objectiveDist > 0 ? (enChill ? CICLO_RITMO.OLA_CHILL : E.BAJO + (olaBase - E.BAJO) * uR) : 1;
      if (enChill && S.state === 'play') run.detection = 0;
      if (gameMode === 'cycle' && suelto() && S.state === 'play' && objectiveDist > 0) {
        const fase = enChill ? 'chill' : 'radar';
        if (fase !== cicloFase) {
          if (fase === 'chill') cartel(T('cicloChill'), '#7fe07a', T('cicloChillSub'));
          else if (cicloFase === 'chill') { cartel(T('cicloRadar'), '#ff6a50', T('cicloRadarSub'), { alerta: true }); beep(520, 0.12, 'square', 0.05, 780); }
          cicloFase = fase;
        }
      }
      // EL DIRECTOR (22/11, systems/director.js): corre la presion segun como te va — aprieta si venis sobrado, da un
      // respiro si te estan matando. Solo volando (en el despegue no mira); OPCIONES lo apaga (`cfg.director`)
      const dirK = cfg.director && S.state === 'play' && !islas.enPasillo() ? director.paso(dt || 0, { integ: run.integ, roza: run.scrapeVib > 0.6 }) : 1;
      const p = DIFICULTADES[dificultad].k * (1 + (RAMPA.max - 1) * niv) * alarma * ola * dirK;
      for (const k in PERILLAS) cfg[k] = Math.min(PERILLAS[k].techo, PERILLAS[k].base * p);
      // CANTIDADES REALES EN EL CICLO (9/12, el autor: "el escape tiene demasiados globos y demasiados enemigos en el agua… que
      // la dificultad este mas en los tiros, Harriers y Sidewinders, quiza algunos barcos chicos con antiaereos o algun que
      // otro helicoptero"; "dejemos la cantidad exagerada para POR LA PATRIA"): el pasillo del CICLO siembra menos (con techo
      // propio) y de lo que sale, globos, helicopteros y fragatitas se ralean; los Harriers (cfg.caza) y el resto, igual
      if (gameMode === 'cycle') { cfg.obstacles = Math.min(CICLO_RITMO.OBST_TECHO, cfg.obstacles * CICLO_RITMO.OBST); cfg.ralear = CICLO_RITMO.RALEAR; }
      else cfg.ralear = null;
    }
    // ---------- EL BANCO DE LOS MODOS SUELTOS (data/banco_suelto.js) ----------
    /** La carga que da la libreta: sin tanques hasta la carta TANQUES; el Dagger con ella vuela la India; el
     *  Super Etendard con el Exocet si tiene la carta; el Hercules, su bodega (es un bombardero). */
    function cargaSuelta() {
      const k = PLANES[selPlane] && PLANES[selPlane].key, tq = pichon.includes('tanques');
      if (k === 'herc') return 'herc_250';
      // (3/12, el autor: jugo el CICLO con el Super Etendard y "nunca aparecio la zona para activar radar" — sin la carta salia
      // con bomba): en el CICLO lo lleva SIEMPRE; la carta queda para POR LA PATRIA
      if (k === 'supere' && (gameMode === 'cycle' || pichon.includes('exocet'))) return 'exocet';
      if (k === 'dagger' && tq) return 'india';
      return tq ? 'tanques_bomba' : 'bomba';
    }
    /** EL TOPE DE LO COLGADO (4/12, data/cargas.js COLGADO_MAX): tanques y bombas, tres como mucho. Las bombas de la tecla
     *  (`run.mslMax`, o MSL_MAX si nadie lo puso) se recortan a lo que dejan los tanques de la carga — antes salia el estante
     *  con 2 tanques y 3 bombas (el pasillo con la carga base, o POR LA PATRIA con TANQUES y el SOPORTE MULTIPLE).
     *  Con 3 tanques no queda lugar: sin bombas. */
    function topeColgado() {
      const tope = bombasTope(cfg.carga);
      if (tope == null || run.sinBombas || run.soloExocet) return;
      if (tanquesDe(cfg.carga) + bombasDe(cfg.carga) > COLGADO_MAX) return;   // (LA INDIA del Dagger, 3 + 2: excepcion historica que el autor mantiene, 4/12 — docs/historia/PREGUNTAS_HISTORICAS.md)
      if (tope === 0) { run.sinBombas = true; run.mslMax = 0; run.msl = 0; return; }
      if (!run.mslMax) run.mslCada = run.mslCada || 7;   // (la reposicion de siempre: mslMax prendido no la pasa a la del Hercules)
      run.mslMax = Math.min(run.mslMax || MSL_MAX, tope);
    }
    /** Lo que el banco le pregunta al juego para no ofrecer una carta de uso que no haria nada. */
    const bancoCtx = () => ({ avion: PLANES[selPlane], puede: {
      reparar: run.integ < 100, atascada: blancoSys.trabada(),
      amigo: run.lives + (run.enBase || []).length < run.squad,
      tallerLiv: hayFallas(2), tallerPes: hayTotal(), vuelta: (run.enBase || []).length > 0,
      ciclo: gameMode === 'cycle', noCiclo: gameMode !== 'cycle',
      // (el SOPORTE MULTIPLE suma una bomba solo si los tanques le dejan lugar: COLGADO_MAX)
      masBombas: bombasTope(cfg.carga) == null || bombasTope(cfg.carga) > 1 + soporteDe(pichon),
    } });
    /** ¿ES UN MOMENTO SEGURO para pausar y abrir el banco? "La oferta no aparece en medio de una esquivada"
     *  (PLAN_ROGUELIKE_SUELTOS §2.3): nada guiado viniendo, nada sin resolver adelante y cerca, sin pirueta
     *  a medias, sin la Chancha enganchada y fuera del ataque. */
    function bancoSeguro() {
      if (S.state !== 'play' || paused || dlgPausa || charla.hablando() || run.mv) return false;
      if (missiles.some(m => !m.done)) return false;
      if (obstacles.some(o => !o.done && o.z > PZ && o.z < PZ + 70)) return false;
      if (chancha.activa() || blancoSys.escapando() || caza.active()) return false;
      if (exoPil) return false;   // (5/12: no en pleno vuelo del Exocet)
      if (runClimax() === 'suelta' && blanco.on && blanco.z < 400) return false;
      return true;
    }
    function abrirBanco() {
      const o = ofertaSuelta(pichon, bancoCtx());
      if (!o.cartas.length) { bancoPend = 0; return; }   // la libreta esta llena: no hay nada que ofrecer
      bancoOffer = o; bancoSel = 0; bancoT = 0; bancoVista = -1.2; bancoLeer = bancoLeerV = 0; bancoSacude = 0;
      // EL REGALO DEL CICLO (PLAN_FALLAS §5): al abrir el banco, el que vuela recarga bombas y chafitas
      if (run.mslMax) run.msl = run.mslMax;
      run.chapitas = run.chapitasMax;
      setState('banco'); engineOff();
      bancoGas = run.throttle;   // (13/12) la palanca, para devolverla tal cual al elegir (bancoConfirm)
      beep(660, 0.1, 'square', 0.05, 220);
    }
    // EL CARRUSEL (18/10): izquierda / derecha pasan de carta (la ROTA va al final: se lee, no se elige);
    // arriba / abajo bajan y suben por lo que se lee de la elegida (data/cartas_lee.js)
    const bancoTotal = () => bancoOffer ? bancoOffer.cartas.length + (bancoOffer.rota ? 1 : 0) : 0;
    function bancoNav(dir) {
      const n = bancoTotal();
      if (n < 2) return;
      const s2 = Math.max(0, Math.min(n - 1, bancoSel + dir));
      if (s2 === bancoSel) return;
      bancoSel = s2; bancoLeer = 0;
      beep(520, 0.05, 'square', 0.04);
    }
    function bancoLeerMas(dir) {
      if (!bancoOffer) return;
      const antes = bancoLeer;
      bancoLeer = Math.max(0, Math.min(bancoLeerMax, bancoLeer + dir * 30));
      if (bancoLeer !== antes) beep(dir > 0 ? 300 : 360, 0.03, 'square', 0.02);
    }
    // ---------- LA TIENDA DEL SOBREVUELO (23/11) ----------
    // El autor: "para comprar mejoras tenes que estar en Puerto Argentino, aterrizar en la pista, y una vez aterrizado
    // vamos a una pantalla con las cartas, y cada carta tendra precios de puntos (para reutilizar lo del roguelike)".
    // ES EL BANCO SUELTO con `tienda`: TIENDA_N cartas con su precio (data/banco_suelto.js precioDe), se compran las que
    // alcancen con los puntos (run.score) y se sale despegando. Aterrizar tambien carga la nafta y las bombas.
    function abrirTienda() {
      const o = ofertaSuelta(pichon, bancoCtx(), TIENDA_N);
      run.fuel = 100; if (run.mslMax) run.msl = run.mslMax; run.chapitas = run.chapitasMax;
      bancoOffer = { ...o, tienda: true }; bancoSel = 0; bancoT = 0; bancoVista = -1.2; bancoLeer = bancoLeerV = 0; bancoSacude = 0;
      setState('banco'); engineOff();
      beep(660, 0.1, 'square', 0.05, 220);
    }
    /** Salir de la tienda: de vuelta al aire, sobre la cabecera de la pista. */
    function salirTienda() {
      bancoOffer = null;
      setState('play');
      const p = SOBREVUELO.pista;
      islas.irA({ lon: p.lon, lat: p.lat, alt: 45, rumbo: p.rumbo });
      plane.vy = 0; fadeT = 1.4;
      beep(880, 0.12, 'square', 0.06);
    }
    function bancoSalir() { if (bancoOffer && bancoOffer.tienda && bancoT > 0.4) salirTienda(); }
    function bancoConfirm() {
      if (!bancoOffer || bancoT < 0.4) return;   // gracia: la tecla que venia apretada no elige sola
      const c = bancoOffer.cartas[bancoSel];
      // EN LA TIENDA se paga: si alcanza, se compra y se sigue comprando; si no, avisa cuanto falta
      if (bancoOffer.tienda) {
        if (!c) { bancoSacude = 0.35; beep(140, 0.12, 'square', 0.05); return; }
        const precio = precioDe(c);
        if (run.score < precio) { bancoSacude = 0.35; beep(140, 0.12, 'square', 0.05); cartel(T('tiendaFalta', { n: precio - Math.floor(run.score) }), P.warn); return; }
        run.score -= precio;
        if (!c.uso) pichon.push(c.id);
        albumDescubrir(c.id); cartasRun.push(c.id); aplicarCarta(c);
        bancoOffer.cartas.splice(bancoSel, 1);
        bancoSel = Math.max(0, Math.min(bancoSel, bancoTotal() - 1));
        beep(880, 0.12, 'square', 0.06);
        cartel(txDato(c.name), P.accent, T('tiendaComprada', { n: precio }));
        if (!bancoOffer.cartas.length) salirTienda();
        return;
      }
      if (!c) { bancoSacude = 0.35; beep(140, 0.12, 'square', 0.05); return; }   // la ROTA: no se elige
      if (!c.uso) pichon.push(c.id);
      const nuevaAlbum = albumDescubrir(c.id);   // (el ALBUM: la carta elegida queda destapada)
      cartasRun.push(c.id);   // (las de uso no quedan en la libreta: VER CARTAS las lleva igual)
      aplicarCarta(c);
      bancoOffer = null; bancoPend = Math.max(0, bancoPend - 1);
      // EL GAS SE QUEDA DONDE ESTABA (13/12, el autor via DEMO: en el CICLO, con el mando, "al elegir una carta el gas bajo a
      // cero"): la palanca vuelve con el valor de antes del banco y sin lo que el mando haya dejado apretado de gas o freno
      if (bancoGas != null) { run.throttle = bancoGas; bancoGas = null; }
      run.regFrenoG = null; inp.gasUp = inp.gasDn = inp.gasAx = 0;
      setState('play');
      beep(880, 0.12, 'square', 0.06);
      cartel(txDato(c.name), P.accent, descPlano(txDato(c.desc), txDato));   // (la estampita nueva sale en su aviso de abajo a la derecha)
      void nuevaAlbum;
    }
    /** LO QUE LA CARTA HACE EN EL ACTO. Las que leen la libreta (piruetas, MOMENTUM, BRP…) no necesitan nada:
     *  ya miran `pichon`. Las demas tocan la corrida. */
    function aplicarCarta(c) {
      const id = c.id;
      if (id.startsWith('metralla')) run.metralla = metrallaDe(pichon);
      else if (id.startsWith('cinta')) run.cinta = cintaDe(pichon);
      else if (id.startsWith('chafitas')) chapitasSys.reset(chafitasDe(pichon));
      else if (id === 'canon') run.sinCanon = false;
      else if (id.startsWith('soporte')) { run.mslMax = 1 + soporteDe(pichon); topeColgado(); run.msl = run.mslMax; }
      else if (id === 'tanques' || id === 'exocet') {
        cfg.carga = cargaParaAvion(cargaSuelta(), PLANES[selPlane] && PLANES[selPlane].key);
        naftaSys.preparar(cfg.carga, rutaSys.hay());   // (los tanques llegan llenos)
        topeColgado(); run.msl = Math.min(run.msl, run.mslMax || run.msl);
        pulso.setExocet(exocetLanzable());
      }
      else if (id === 'reparacion') { run.integ = 100; run.escudo = 1; }
      else if (id === 'destrabar') blancoSys.desatascar();
      else if (id === 'amigo') squad.sumarAvion();
      else if (id === 'chancha1') run.chanchaGratis = (run.chanchaGratis || 0) + 1;
      // EL TALLER: el liviano arregla las LEVES y MEDIAS de hasta 3 aviones; el pesado, la TOTAL de uno
      else if (id === 'tallerLiv') {
        let k = 0;
        (run.fallasFlota || []).forEach((f, n) => { if (k < 3 && Object.values(f || {}).some(g => g > 0 && g <= 2)) { run.fallasFlota[n] = repararFallas(f, 2); k++; } });
      }
      else if (id === 'tallerPes') {
        const n = (run.fallasFlota || []).findIndex(f => Object.values(f || {}).some(g => g >= 3));
        if (n >= 0) run.fallasFlota[n] = repararFallas(run.fallasFlota[n], 3);
      }
      else if (id === 'vuelta') for (const b of run.enBase || []) b.t = 0;
      // LAS DE LA HISTORIA (18/10) que actuan en el acto
      else if (id === 'mirage') run.mirageHasta = kmCorrida() + 5;
      else if (id === 'fenix') run.fenix = (run.fenix || 0) + 1;
      else if (id === 'itb' && blanco.on) seawolfSys.poner(null);   // el blanco que ya esta: sin defensa
      else if (id === 'municion') { run.msl = run.mslMax || run.msl; run.chapitas = run.chapitasMax;
        for (const f of run.flota || []) if (f) { f.msl = run.mslMax || f.msl; f.chapitas = run.chapitasMax; } }
      libretaEnRun();
    }
    /** LO QUE LA LIBRETA LE PONE A LA CORRIDA, recalculado entero (al armar la corrida y despues de cada
     *  carta): resetRun no conoce estos campos, y fuera de los modos sueltos valen lo de siempre. */
    function libretaEnRun() {
      const s = suelto(), t = id => s && pichon.includes(id);
      run.potencia = s ? potenciaDe(pichon) : 1;
      run.escudoK = 1 + (s ? escudoDe(pichon) : 0);
      run.abDuraS = s ? abDuraDe(pichon) : null;       // (28/11) la poscombustion: cuanto dura y cuanto tarda en volver
      run.abEsperaS = s ? abEsperaDe(pichon) : null;
      run.aguAncho = t('rasante1') ? 1.4 : 1;
      run.relevoK = t('veterano') ? 2 : 1;
      run.chafRecarga = t('chafRecarga') ? 25 : 0;
      run.chafK = t('chafPotencia') ? 1.5 : 1;
      run.radarGratis = t('radar1');
      radarP.recargaK = t('radar1') ? 2 : 1;
      // LAS DE LA HISTORIA (18/10): factores que leen flight.js, collision.js, chancha y el pulso
      run.radarMalv = t('radarMalvinas');
      run.neptune = t('neptune');
      run.trackerK = t('tracker') ? 2 : 1;       // la barra de alarma se vacia mas rapido (flight.js)
      run.detK = t('guerraElec') ? 1.5 : 1;      // …y se carga mas lento
      run.defK = t('coordinado') ? 0.6 : 1;      // antiaereos y defensas del buque tiran mas lento
      run.terrenoK = t('terreno') ? 1.8 : 1;     // el margen de roce sobre tierra (flight.js)
      run.itb = t('itb');
      run.kc130 = t('kc130');
      run.rescate = t('rescate');
    }
    /** Los km de la corrida (en CICLO, los de todos los blancos). */
    const kmCorrida = () => kmPrevios + Math.max(0, run.dist) / 1000;
    // EL RADAR MALVINAS avisa la pareja que entra; EL KIT DE SUPERVIVENCIA devuelve al eyectado (18/10)
    let cazaAntes = false, eyectVistos = 0;
    const rescates = [];
    function stepHistoria(dt) {
      const cz = caza.active();
      // (23/11, el autor: "si Puerto Argentino me avisa de los Harriers tiene que ser como Condor, solo que en vez de Condor
      // debe decir PUERTO ARGENTINO, y usar el icono de radio"): por la radio, no un cartel
      if (cz && !cazaAntes && run.radarMalv) { beep(430, 0.06, 'square', 0.04); decirLinea('PUERTO ARGENTINO: ' + T('radarMalv_harrier')); }
      cazaAntes = cz;
      const ey = run.eyectados || 0;
      if (ey > eyectVistos) { if (run.rescate) for (let i = eyectVistos; i < ey; i++) rescates.push(40); eyectVistos = ey; }
      for (let i = rescates.length - 1; i >= 0; i--) {
        rescates[i] -= dt;
        if (rescates[i] > 0) continue;
        rescates.splice(i, 1);
        if (run.lives + (run.enBase || []).length < run.squad) { squad.sumarAvion(); cartel(T('kitSuperv'), P.accent, T('kitSupervSub')); }
      }
    }
    let chafRepuestoT = 0;
    /** Una vez por cuadro de vuelo: cobra los umbrales de puntos y abre el banco si se debe uno y es seguro. */
    /** EL BONO DE TURBO (data/tuning.js TURBO_K): lo que entro al puntaje en este cuadro con la poscombustion prendida —menos
     *  lo pasivo del vuelo y lo que el CICLO cobra al pasar (ya multiplicado al ganarlo)— vale TURBO_K veces. */
    // (9/12, el autor: "la idea es poner el puntaje y un multiplicador al lado mientras estas en turbo"): sin cartel; el x1,5
    // va pegado al puntaje (render/hud.js drawPuntos)
    let turboPrev = null;
    function stepTurboPts(dt) {
      if (turboPrev === null || run.score < turboPrev - 1) turboPrev = run.score;
      const ev = run.score - turboPrev - (run.ptsPasivo || 0) - (run.ptsSinTurbo || 0);
      run.ptsPasivo = 0; run.ptsSinTurbo = 0;
      // (12/12, el autor: "el turbo podria ser un multiplicador general a los puntos"): ya no suma aca — TODO lo que se
      // gana con turbo se multiplica al sumarse (core/run.js puntosK, que arma game.js con TURBO_K)
      void ev;
      turboPrev = run.score;
    }
    function stepBanco(dt) {
      if (!suelto()) return;
      // CHAFITAS DE REPUESTO: una carga cada run.chafRecarga s, hasta el tope del avion
      if (run.chafRecarga && run.chapitas < run.chapitasMax) {
        chafRepuestoT += dt;
        if (chafRepuestoT >= run.chafRecarga) { chafRepuestoT = 0; run.chapitas++; beep(760, 0.05, 'square', 0.03, 120); }
      } else chafRepuestoT = 0;
      // los KILOMETROS de la corrida (los del ciclo se suman de blanco a blanco en kmPrevios)
      stepHistoria(dt);
      const km = kmPrevios + Math.max(0, run.dist) / 1000;
      if (gameMode !== 'cycle') while (km >= bancoProx) { bancoPend++; bancoProx += bancoKm(); }   // (CICLO: las da cada buque — siguienteBlanco)
      if (bancoPend > 0 && bancoSeguro()) abrirBanco();
    }

    // ---------- LAS FALLAS DEL AVION (data/fallas.js, docs/sistemas/PLAN_FALLAS.md) ----------
    // `run.fallasFlota[n]` = { sistema: grado } del numeral n (0 sano … 3 TOTAL). `run.enBase` = los que
    // volvieron a la base: { n, t } (t = lo que les falta para volver reparados).
    const fallasDe = n => (run.fallasFlota && run.fallasFlota[n]) || {};
    /** El grado de la falla `id` del avion que vuela (0 fuera de los modos sueltos). */
    const falla = id => (suelto() || islas.enPasillo() ? fallasDe(alMando(run))[id] || 0 : 0);   // (y en LAS ISLAS: el arranque en frio)
    /** UNA SALIDA NUEVA: cada avion tira su dado (suma a lo que ya traia; los de la base vuelven sanos). */
    function tirarFlota() {
      if (!run.fallasFlota) run.fallasFlota = [];
      // (…y EL FRIO EN LA BASE las hace mas probables — data/frio.js ARRANQUE: los fluidos y los retenes)
      const fk = perfilDe(PLANES[selPlane] && PLANES[selPlane].key).fallasK * frio.arranqueK(frio.tempPasillo(cfg, 0));   // el A-4 falla mas, el Super Etendard menos
      const antes = run.fallasFlota.map(f => ({ ...(f || {}) }));
      const kT = Math.min(FALLAS_K.TOPE_K, fk * FALLAS_K.ESCALA);   // (23/11: 1 de cada 4, a lo sumo 1 de cada 3 — data/fallas.js)
      for (let i = 0; i < run.squad; i++) run.fallasFlota[i] = tirarFallas(run.fallasFlota[i] || {}, Math.random, kT);
      if (run.squad <= 3) acotarFlota(antes);
    }
    /** LAS FALLAS EN LAS ESCUADRILLAS CHICAS (21/11, el autor: "en 3 puede haber fallas en 1 o a veces 2, pero en 1 no,
     *  o una falla menor curable con tarjeta"). Solo lo NUEVO de esta salida: lo que ya traia (las esquirlas del
     *  CICLO) queda. Con 3: falla nueva en uno, y con FALLAS_DOS en dos — nunca en los tres. Con 1: ninguna, o una
     *  sola MENOR (grado 1: la arregla el TALLER del banco). */
    const FALLAS_DOS = 0.2;
    function acotarFlota(antes) {
      const F = run.fallasFlota, nueva = i => Object.keys(F[i] || {}).some(id => (F[i][id] || 0) > ((antes[i] || {})[id] || 0));
      if (run.squad === 1) {
        if (!nueva(0)) return;
        const f = F[0], id = Object.keys(f).find(k => (f[k] || 0) > ((antes[0] || {})[k] || 0));
        F[0] = { ...(antes[0] || {}) };
        if (!F[0][id]) F[0][id] = 1;
        return;
      }
      const tope = Math.random() < FALLAS_DOS ? 2 : 1;
      let n = 0;
      for (let i = 0; i < run.squad; i++) if (nueva(i) && ++n > tope) F[i] = { ...(antes[i] || {}) };
    }
    /** El cartel con las fallas del numeral `n` (al cambiar de avion, al arrancar). */
    function avisarFallas(n) {
      const t = textoFallas(fallasDe(n), getLang());
      if (t) cartel(squad.pilotName(n) || T('falla_avion'), P.warn, t);
    }
    /** Para el banco: ¿hay algo que el TALLER pueda arreglar? */
    const hayFallas = hasta => (run.fallasFlota || []).some(f => Object.values(f || {}).some(g => g > 0 && g <= hasta));
    const hayTotal = () => (run.fallasFlota || []).some(f => Object.values(f || {}).some(g => g >= 3));
    /** VOLVER A LA BASE [R]: el que vuela se retira (la cinematica del cambio) y entra el siguiente; el que se
     *  fue vuelve REPARADO Y LLENO a los BASE_T segundos. Mientras tanto no es vida: si cae el ultimo, se
     *  pierde. El ultimo no se puede mandar. */
    function aLaBase() {
      if (!suelto() || S.state !== 'play') return;
      if (run.lives < 2) { beep(140, 0.09, 'square', 0.05); cartel(T('base_ultimo'), P.warn); return; }
      const n = alMando(run);
      pedirCambio();
      if (S.state !== 'relevo') return;            // el cambio no salio (trabado): tampoco se va
      // el que salio quedo al fondo de la fila: se lo saca de ahi y va a la base
      const i = run.orden.lastIndexOf(n);
      if (i >= 0) run.orden.splice(i, 1);
      run.lives--;
      (run.enBase = run.enBase || []).push({ n, t: BASE_T });
      cartel(T('base_va', { n: squad.pilotName(n) || '' }), '#9fb3c0', T('base_va_sub', { s: BASE_T }));
    }
    /** LOS FALLADOS QUE ESPERAN, en la fila (no el que vuela): los que [SHIFT+R] manda juntos al taller. */
    const falladosEnFila = () => (run.orden || []).filter(n => n !== alMando(run) && estadoAvion(fallasDe(n)) !== 'bien');
    /** TODOS LOS FALLADOS AL TALLER (18/10, el autor: "mandar a todos los aviones con fallas a reparar"): los que
     *  esperan en la fila se van sin cambio de piloto; si el que vuela tambien tiene fallas y queda alguien
     *  sano, se va el ultimo (con su relevo, como [R]). Nunca se queda la escuadrilla sin nadie en el aire. */
    function aLaBaseTodos() {
      if (!suelto() || S.state !== 'play') return;
      const fila = falladosEnFila();
      let mandados = 0;
      for (const n of fila) {
        if (run.lives < 2) break;
        run.orden.splice(run.orden.indexOf(n), 1);
        run.lives--; mandados++;
        (run.enBase = run.enBase || []).push({ n, t: BASE_T });
      }
      const yoFallado = estadoAvion(fallasDe(alMando(run))) !== 'bien';
      if (yoFallado && run.lives >= 2) { aLaBase(); mandados++; }
      if (!mandados) { beep(140, 0.09, 'square', 0.05); cartel(T(run.lives < 2 ? 'base_ultimo' : 'base_nadie'), P.warn); return; }
      if (!(yoFallado && mandados === 1 && !fila.length))
        cartel(T('base_todos', { n: mandados }), '#9fb3c0', T('base_va_sub', { s: BASE_T }));
      beep(520, 0.08, 'square', 0.05, -120);
    }
    /** LOS FALLADOS NO DESPEGAN (18/10, el autor: "apenas despegamos te tiene que decir: arrancaste con X
     *  aviones con fallas, volvieron a base a reparaciones — que directamente vayan"). Al empezar la corrida,
     *  los que salieron con alguna falla van solos al taller y la escuadrilla despega con los sanos. Siempre
     *  queda uno en el aire: si todos salieron fallados, despega el que tiene menos. Las fallas que aparezcan
     *  DESPUES (esquirlas, el blanco siguiente del CICLO) ya no se mandan solas: las avisa SHIFT+R en el HUD. */
    let tallerMsg = 0;   // cuantos se fueron al despegar: el cartel sale al tomar el mando (stepFallas)
    let tallerVan = [];  // QUIENES se fueron: la placa de la escuadrilla los marca de a uno (run.fallasAlerta)
    function tallerAlDespegar() {
      const grav = n => Object.values(fallasDe(n)).reduce((a, g) => a + g, 0);
      const fila = (run.orden || []).slice();
      const sanos = fila.filter(n => grav(n) === 0), fallados = fila.filter(n => grav(n) > 0);
      if (!fallados.length) { tallerMsg = 0; return; }
      const queda = sanos.length ? null : fallados.slice().sort((a, b) => grav(a) - grav(b))[0];
      const van = fallados.filter(n => n !== queda);
      run.orden = queda !== null ? [queda] : sanos;
      for (const n of van) { run.lives--; (run.enBase = run.enBase || []).push({ n, t: BASE_T }); }
      tallerMsg = van.length;
      tallerVan = van.slice();
      if (queda !== null) avisarFallas(queda);
    }
    let esquirlasVistas = 0;
    /** Una vez por cuadro de vuelo: los de la base, las esquirlas y lo que la falla del cañon le dice al vuelo. */
    function stepFallas(dt) {
      if (!suelto()) { run.falCanon = 0; return; }
      run.falCanon = falla('canon');
      // (23/11, el autor: "dejar solo ESCUADRILLA CON FALLAS, y que visualmente te muestre arriba a la izquierda de a uno
      // cuantos fallaron, con una forma visual de color de un solo momento, y un sonido de roto; que no sea texto ni toast"):
      // el cartel queda corto, y cada avion que se fue recibe en la placa de la escuadrilla un GOLPE (render/hud.js
      // drawSquadPips) escalonado FALLA_ALERTA.PASO s, cada uno con su chapa que cruje
      if (tallerMsg) {
        cartel(T('base_despegue'), '#e0a83a', null, { ico: 'engranaje' });
        run.fallasAlerta = tallerVan.map((n, k) => ({ n, t: run.t + FALLA_ALERTA.ANTES + k * FALLA_ALERTA.PASO, son: false }));
        tallerMsg = 0;
      }
      for (const a of (run.fallasAlerta || [])) if (!a.son && run.t >= a.t) { a.son = true; sfxOne(FALLA_ALERTA.SFX); }
      if (run.fallasAlerta && run.fallasAlerta.every(a => run.t > a.t + FALLA_ALERTA.DURA)) run.fallasAlerta = null;
      for (const b of (run.enBase || []).slice()) {
        b.t -= dt;
        if (b.t > 0) continue;
        run.enBase.splice(run.enBase.indexOf(b), 1);
        run.fallasFlota[b.n] = {};
        (run.flota = run.flota || [])[b.n] = { fuel: 100, tanque: null, integ: 100, escudo: 1, escudoT: 0, msl: run.mslMax || 1,
          chapitas: run.chapitasMax, gastoRef: run.gastoLider };
        run.lives++; run.orden.push(b.n);
        beep(780, 0.1, 'square', 0.05, 160);
        cartel(T('base_vuelve', { n: squad.pilotName(b.n) || '' }), P.accent, T('base_vuelve_sub'));
      }
      // LA ESQUIRLA: collision cuenta las explosiones cerca (run.esquirlas); cada una tira el dado
      while (esquirlasVistas < (run.esquirlas || 0)) {
        esquirlasVistas++;
        const n = alMando(run), r = tirarEsquirla(fallasDe(n));
        if (!r.sistema) continue;
        run.fallasFlota[n] = r.fallas;
        beep(160, 0.12, 'sawtooth', 0.05, -60);
        cartel(T('falla_esquirla'), P.warn, textoFallas({ [r.sistema]: r.fallas[r.sistema] || 3 }, getLang()));
      }
    }

    /** USAR CUESTA: ¿alcanza el puntaje para `accion`? Si no, lo avisa y devuelve false. Fuera de los
     *  modos sueltos todo es gratis. */
    function alcanza(accion) {
      if (accion === 'chancha' && run.chanchaGratis > 0) return true;   // la carta +1 CHANCHA
      if (accion === 'radar' && run.radarGratis) return true;            // la carta RADAR DE GUARDIA
      if (!suelto() || !COSTOS[accion] || run.score >= COSTOS[accion]) return true;
      beep(150, 0.09, 'square', 0.05); cartel(T('sinPuntos'), P.warn, T('sinPuntos_sub', { n: COSTOS[accion] }));
      return false;
    }
    /** …y lo cobra, con el numero subiendo desde el avion. */
    function cobrar(accion) {
      if (accion === 'chancha' && run.chanchaGratis > 0) { run.chanchaGratis--; return; }
      if (accion === 'radar' && run.radarGratis) return;
      if (!suelto() || !COSTOS[accion]) return;
      run.score = Math.max(0, run.score - COSTOS[accion]);
      // LO GASTADO SE VE ARRIBA DE LO QUE SE USO (17/10, el autor: "debe aparecer arriba de cada cosa la
      // cantidad de puntos gastados, con el color del poder usado"): el HUD lo dibuja (render/hud.js drawCostos)
      (run.costos = run.costos || []).push({ accion, n: COSTOS[accion], t0: performance.now() });
    }
    let curLevel = 0;
    let modeSel = 1;                 // pantalla inicial (se corrige con modeInicial al salir de la portada)
    let quickSel = 0;                // cursor del submenu JUEGO RAPIDO
    let prbSel = 0;                  // cursor del catalogo de PRUEBAS
    let sobrevuelo = false;          // EL SOBREVUELO DE LAS ISLAS (JUEGO RAPIDO): despega de Puerto Argentino (SOBREVUELO)
    let prbTrasAvion = null;         // PRUEBAS que piden avion (verbo `avion`): lo que arranca al elegirlo
    let cinSel = 0;                  // cursor del catalogo de CINEMATICAS
    let mvSel = 0, mvVarSel = 0, mvPick = null;   // MANIOBRAS: cursor de la lista, de las variantes, y la elegida
    // A DONDE VUELVE una corrida de herramienta (PRUEBAS o el SELECTOR DE MISIONES) cuando se
    // termina o se sale. Es UNA variable y no dos caminos copiados porque las dos pantallas son
    // la misma idea —elegir algo, jugarlo, volver a elegir— y lo unico que cambia es el catalogo.
    let testBack = 'modeselect';
    // MODO CINEMATICAS del selector: la mision NO se vuela — el guion encadena directo al epilogo
    // y de ahi al catalogo. Es un flag de la CORRIDA y no del menu (el menu ya eligio) para que la
    // rama del estado 'story' no tenga que saber de que pantalla vino.
    let testCine = false;
    // MODO DIALOGOS del selector: recorrer las charlas EN VUELO de la mision (las `radio:` de los
    // tramos) sin tener que volarla. Se apoya entero en el MODO CAMARA (cfg.devcam), que ya
    // congela el mundo, hace inmortal al avion y ya tickea la caja de radio: lo unico que agrega
    // es saltar de una linea a la otra y ponerse en el punto del mapa donde cada una suena — que
    // es la mitad de la pregunta ("que dicen Y EN QUE MOMENTO").
    let testRadio = false, radioBeat = 0;
    let misSel = 0;                  // cursor del SELECTOR DE MISIONES
    // …y si esa mision se vuela CON su guion. Es una perilla de la PANTALLA (no de la corrida) y
    // vive fuera del selector a proposito: se elige una vez y queda puesta para las que sigan.
    // COMO se abre la mision elegida. Son TRES cosas distintas de probar y por eso son tres modos
    // y no un si/no: el vuelo (¿como se siente?), las pantallas (¿como se lee el guion?) y la
    // pasada completa (¿como encajan una con otra?). Ciclan con [H].
    //   0 · MISION      — derecho al despegue, sin una pantalla (lo que mas se usa al ajustar)
    //   1 · CINEMATICAS — el guion y el epilogo SIN volar: se leen las dos puntas de la mision
    //   2 · CINE+MISION — la mision entera, como la vive un jugador de campaña
    const MIS_MODOS = ['juego', 'cine', 'ambas', 'radio'];
    let misModo = 0;
    // el orden DEBE coincidir con `opts` en menus.drawModeSelect: el click traduce la fila tocada
    // a este indice. 'options' = pantalla de ajustes (idioma); 'quit' = fila SALIR.
    //
    // 'quick' es un SUBMENU, no un modo: adentro viven los cuatro que se juegan sin guion (ciclo,
    // patria, minutos sagrados, pasadas mortales). El menu principal quedo con la unica decision
    // que de verdad hay que tomar al abrir el juego — historia o partida suelta — en vez de seis
    // filas donde cuatro eran variantes de lo mismo.
    // PRUEBAS va DEBAJO de JUEGO RAPIDO y no al final: es la tercera puerta al juego (historia,
    // partida suelta, momento suelto), no un ajuste. OJO — mover una fila de aca corre los indices
    // que tools/smoke.js navega a ciegas con flechas; ya pasó al agregar PERSECUCION.
    // CINEMATICAS va JUSTO DEBAJO de PRUEBAS porque es la misma herramienta con otro catalogo:
    // una lista de cosas para mirar sin jugar hasta ellas. Separarlas con MISIONES en el medio
    // hubiera roto la lectura de "las dos puertas de autor, juntas".
    // MODO DEV (autor, 3/10): PRUEBAS, CINEMATICAS, MANIOBRAS y MISIONES —las herramientas de autor—
    // se mudaron a un submenu propio, al nivel de HISTORIA y JUEGO RAPIDO. Ver `subMenu`.
    // (el MODO DEV solo aparece en dev — `yarn start`; con `--prod` no: core/dev.js)
    // TUTORIAL ARRIBA DE TODO (17/11, el autor: "un modo mas arriba de historia que sea solo una mision de
    // tutorial"). docs/sistemas/PLAN_TUTORIAL.md
    const MODES = ['tutorial', 'campaign', 'quick', 'dev', 'album', 'ranking', 'options', 'quit'].filter(m => m !== 'dev' || DEV);
    /** DONDE ARRANCA EL CURSOR del menu de modos: en TUTORIAL mientras no se haya terminado (en prod), y
     *  despues en HISTORIA. En DEV siempre en HISTORIA: los fixtures navegan desde ahi con flechas. */
    const modeInicial = () => MODES.indexOf(!DEV && !tutorialHecho(TUTORIAL_ETAPAS.length) ? 'tutorial' : 'campaign');
    // Los modos de adentro de JUEGO RAPIDO. `arena` y `pasadas` son los dos BANCOS DE PRUEBAS del
    // climax: entran DIRECTO al buque, sin cruzar el pasillo, y existen para poder tunear cada
    // fase sin jugar una mision entera cada vez.
    // `back` es la fila ATRAS: la salida de la pantalla, VISIBLE. ESC y el boton B ya volvian, pero
    // eso hay que saberlo — una lista sin salida a la vista parece un callejon.
    // LA CUARENTENA FILTRA ACA (PLAN_REFACTOR §4b): las filas de MINUTOS SAGRADOS y PASADAS
    // MORTALES siguen escritas —no se borro nada— pero data/cuarentena.js las saca de la lista.
    // Se filtra en vez de comentarlas para que la vuelta sea un renglon de DATO y no un diff.
    // EL SUBMENU DE FILAS ES UNO SOLO Y SIRVE A DOS PUERTAS: JUEGO RAPIDO y MODO DEV. Misma pantalla,
    // mismo cursor, mismo teclado/mando/mouse (estado 'quickmenu'); lo que cambia es la lista, que
    // sale de `subMenu`. Asi el MODO DEV no tuvo que cablear un estado nuevo en cada entrada.
    let subMenu = 'quick';
    // SMALL CON MUSICA (23/10, el autor): la t17 con la MUSICA EN CAPAS siguiendo la intensidad
    // (docs/produccion/MUSICA_CAPAS.md) — el banco para escuchar si la musica acompaña al juego.
    const DEV_ROWS = [{ id: 'pruebas' }, { id: 'cines' }, { id: 'maniobras' }, { id: 'misiones' }, { id: 'smallmusica' }];
    // VIENTOS DEL ATLANTICO pregunta antes de arrancar (4/12, el autor: "que antes de arrancar el modo te pregunte que modo
    // queres: PAZ / DESTREZA"): PAZ = el vuelo chill, sin aros; DESTREZA = los aros con puntos y ranking (systems/aros.js)
    const VIENTOS_ROWS = [{ id: 'vientos_paz' }, { id: 'vientos_destreza' }];
    let vientosModo = 'paz';
    // …y DESTREZA pregunta que aros (5/12, el autor: "una pregunta antes de arrancar destreza que te permita contestar si
    // queres solo atravesar, solo disparos o ambas"; "ahi agregamos la explicacion de que hacer"): la pantalla de la
    // pregunta explica los colores (render/menus.js drawDestrezaMenu). Cada eleccion tiene su ranking (`tablaDestreza`)
    const DESTREZA_ROWS = [{ id: 'destreza_pasa' }, { id: 'destreza_tiro' }, { id: 'destreza_ambas' }];
    let destrezaTipo = 'ambas';   // 'pasa' | 'tiro' | 'ambas'
    /** La tabla del ranking de DESTREZA: AMBAS sigue en la de siempre ('vientos'); las otras dos, aparte. */
    const tablaDestreza = () => (destrezaTipo === 'ambas' ? 'vientos' : 'vientos_' + destrezaTipo);
    const quickRows = () => (subMenu === 'dev' ? DEV_ROWS : subMenu === 'vientos' ? VIENTOS_ROWS : subMenu === 'destreza' ? DESTREZA_ROWS
      : [{ id: 'cycle' }, { id: 'survival' }, { id: 'persec' }, { id: 'islas' }, { id: 'vientos' }, { id: 'arena' }, { id: 'pasadas' }]
        .filter(r => !modoEnCuarentena(r.id)))
      .concat([{ id: 'back', back: true }]);
    /** Vuelve de una herramienta del MODO DEV a su submenu, con el cursor en ella. */
    function volverADev(id) {
      subMenu = 'dev'; quickSel = Math.max(0, DEV_ROWS.findIndex(r => r.id === id));
      setState('quickmenu'); beep(400, 0.06, 'square', 0.05);
    }

    // ---------- PAUSA ----------
    // NO es un estado de S: es una BANDERA ortogonal. Con `paused` el frame() saltea update()
    // entero — el mundo queda congelado tal cual se ve (particulas, relojes, barra de MOMENTUM,
    // todo) — y draw() sigue dibujando lo mismo, con el menu como overlay encima. Asi pausar
    // funciona igual en PASILLO, despegue, climax y ARENA sin tocar ningun camino de dibujo.
    let paused = false;
    let pauseView = 'menu';          // 'menu' · 'controls' · 'save'
    // CONTROLES POR CATEGORIAS (17/11, menus.drawControles): la pestaña que se ve, compartida por la PAUSA y
    // OPCIONES; `optCtrl` = OPCIONES tiene la pantalla de controles abierta encima
    let ctrlTab = 0, optCtrl = false;
    function ctrlTabMover(dir) {
      if (ctrlFoco === 'switch') { mandoCambiar(); beep(640, 0.06, 'square', 0.05); return; }   // en el switch, ◄ ► lo cambian
      ctrlTab = (ctrlTab + dir + menus.CTRL_N) % menus.CTRL_N; ctrlScroll = 0; beep(520, 0.05, 'square', 0.04);
    }
    // EL SWITCH ES UNA OPCION QUE SE ELIGE Y SE ACCIONA (21/11, el autor: "cambiar de teclado a joystick puede ser con
    // otra cosa, o con un selector de opcion y un accionable"): ▲ sube el cursor al switch (se ilumina), ◄ ► o ENTER lo
    // cambian, ▼ vuelve a la lista. Asi ▲▼ en PIRUETAS recorren sin pisarse con el switch.
    let ctrlFoco = 'lista';
    /** ENTER en CONTROLES: con el cursor en el switch, lo cambia (true); si no, false (y sigue lo de siempre). */
    function ctrlEnter() { if (ctrlFoco !== 'switch') return false; mandoCambiar(); beep(640, 0.06, 'square', 0.05); return true; }
    // PIRUETAS ES UNA LISTA CON SCROLL (21/11, el autor: "un listado, mas espacio a cada una en una linea sola, con
    // scroll vertical"): ahi ▲▼ (y la ruedita) recorren la lista; en las otras pestañas ▲▼ es el switch TECLADO/JOYSTICK
    let ctrlScroll = 0;
    function ctrlNav(dir) {
      if (ctrlFoco === 'switch') { if (dir > 0) { ctrlFoco = 'lista'; beep(500, 0.04, 'square', 0.03); } return; }
      if (CTRL_CATEGORIAS[ctrlTab] && CTRL_CATEGORIAS[ctrlTab].piruetas && !(dir < 0 && ctrlScroll === 0)) {
        const n = Math.max(0, Math.min(menus.pirScrollMax(), ctrlScroll + dir));
        if (n !== ctrlScroll) { ctrlScroll = n; beep(520, 0.04, 'square', 0.03); }
        return;
      }
      if (dir < 0) { ctrlFoco = 'switch'; beep(560, 0.05, 'square', 0.04); }
    }
    let ctrlRuedaAcum = 0;
    let pauseSel = 0, saveSel = 0;   // cursor del menu y de la lista de guardado
    let pauseT = 0;                  // reloj propio (run.t esta congelado): parpadeos del overlay
    let pauseMsgT = -9;              // cuando se guardo por ultima vez (flash "PARTIDA GUARDADA")

    // ---------- PAUSA DE DIALOGO (ensayo 13/9) ----------
    // HERMANA de `paused`, por la misma licencia del comentario de arriba: una BANDERA ortogonal y
    // no un estado de S — S.state sigue siendo 'play', que es justamente lo que mantiene viva la
    // caja de radio en draw(). Lo que la separa de `paused` son tres cosas, y ninguna es de gusto:
    //   · NO DIBUJA MENU. `drawPause` arranca con un velo a pantalla completa que taparia
    //     exactamente la caja que este ensayo existe para mirar.
    //   · TICKEA LA RADIO CON EL RELOJ DE PARED. El unico `tickRadio` del vuelo vive adentro de
    //     update(), asi que una congelada al estilo `paused` la dejaria sin entrar (ease en 0) y
    //     sin vencerse nunca: fondo negro sin una letra, para siempre. Ver la rama en frame().
    //   · Y NO DEPENDE de PAUSABLE() ni de cfg.devcam: no la abre el jugador, la abre la DATA.
    let dlgPausa = false;
    // EL TIPEO DEL DIALOGO CONGELADO (autor, 4/10: "si aprieto una tecla se tiene que escribir completo,
    // si presiono de nuevo continua, como en los dialogos fuera del juego"). Caracteres escritos de la
    // linea, a TYPE_CPS como la historia (core/dialogue.js). Infinity = entera (fuera de la congelada).
    let dlgTyped = Infinity;
    const dlgTotal = () => radioBox.wrap.reduce((s, l) => s + l.length + 1, 0);
    let dlgT = 0;                    // reloj propio de PARED (run.t y pauseT estan congelados)
    // El de la CHARLA EN VUELO congelada. No reemplaza a `run.t`: lo EXTIENDE. Las cajas de voz
    // (render/screens.js) miden su entrada con un reloj que tiene que seguir corriendo con el mundo
    // quieto, o la caja se queda en ease 0 y no se dibuja nunca. Nunca se reinicia —es monotono— y
    // por eso `run.t + chvT` sirve de reloj de UI en cualquier momento del vuelo.
    let chvT = 0;
    // LA LECCION EN CURSO (M1_CAMBIOS 8): que zonas enfoca la pausa y que teclas muestra. null en
    // cualquier otra pausa de dialogo, que se sigue viendo exactamente como antes.
    let lecFoco = null;
    let lecIdx = 0;                  // la proxima leccion de la lista de la mision

    /** Los nombres de botones de la tabla de CONTROLES estan en nomenclatura PlayStation; con un
     *  mando de Xbox se traducen al vuelo. Ver la nota de NOMBRES DE LOS BOTONES en draw(). */
    // (26/11: vive en core/input.js — las hojas del libro tambien la usan)
    const padTexto = padTextoIn;
    /** Una zona de foco por nombre. Casi todas son del HUD; la cinta de SEGUIR es de la persecucion. */
    // (el SEMAFORO de la suelta vive en coordenadas de mundo: se pasa a las de diseño — 21/11)
    const zonaLeccion = id => id === 'seguir' ? cintaRect()
      : id === 'semaforo' ? { x: SEMAFORO.x / U, y: SEMAFORO.y / U, w: SEMAFORO.w / U, h: SEMAFORO.h / U } : hud.zonaHud(id);
    // EL NEGRO DE UN DIALOGO QUE PARA EL MUNDO. Lo usan los DOS: la pausa de dialogo (que ademas le
    // hace agujeros para el foco de una leccion) y la charla en vuelo. Un solo numero: el dia que
    // el velo cambie, cambia en los dos o se ven distintos el mismo negro.
    // EL VELO DEL DIALOGO (charla en vuelo y lecciones que pausan). Era '#070a0dd2' —negro al 82 %—
    // y el mundo congelado de atras quedaba en 53/255 de maximo: la escena desaparecia y cada
    // arranque de mision se veia como una pantalla negra con texto. Al 61 % el dialogo sigue
    // mandando —el texto y los agujeros de la leccion se leen igual— pero el mundo queda AHI,
    // quieto, que es lo que dice "el juego esta pausado" y no "se apago". (3/10/2026)
    const VELO_DLG = '#070a0d9c';
    const DLG_GRACIA = 0.6;          // no se acepta antes: se entra con el gatillo ya apretado
    const DLG_TOPE = 14;             // SALIDA DE EMERGENCIA: nadie se puede quedar colgado

    /** Congela el mundo y dice la linea, en ese orden y en el mismo cuadro: el pedido es que la
     *  pausa enganche ANTES de que el dialogo arranque, no a mitad. */
    function dlgFreeze(key) {
      if (suelto()) return;   // SIN DIALOGOS en los modos sueltos (autor, 16/10: "al menos por ahora")
      radioTramo(key);
      dlgPausa = true; retenerRadio(true); dlgT = 0; dlgTyped = 0;
      engineOff();                   // igual que pauseToggle: el motor no ruge con el mundo quieto
    }
    /** El jugador leyo y sigue. La linea NO se calla: termina su reloj en vuelo y se funde sola,
     *  como cualquier radio del pasillo. */
    function dlgAceptar() {
      if (!dlgPausa) return;
      // PRIMERO COMPLETA, DESPUES CONTINUA — como la historia (pressDialogue: "completar, nunca
      // saltear"). Completar no pide la gracia entera: solo que no sea la misma tecla que la abrio.
      if (dlgTyped < dlgTotal()) { if (dlgT > 0.12) { dlgTyped = Infinity; beep(500, 0.05, 'square', 0.04); } return; }
      // (23/11: ENTER es tambien el R3 —la bomba o el secundario— en vuelo: el ENTER que cierra el dialogo no lo suelta)
      inp.msl = false; if (flags.r3Fire) { flags.r3Fire = false; inp.fire = false; }
      if (dlgT < DLG_GRACIA) return;
      dlgPausa = false;
      // UNA LECCION SE CALLA AL SOLTARLA: ya se leyo con el mundo quieto, y si siguiera sonando en
      // vuelo la proxima de la cadena tendria que esperarla — el corte de Condor, lo de Puma y el
      // final de SEGUIR estan escritos en el mismo punto del camino para salir uno detras del otro.
      if (lecFoco) callarRadio();
      retenerRadio(false);   // lo que pidio hablar durante la pausa sale ahora, de a uno
      lecFoco = null;
      beep(620, 0.06, 'square', 0.05, 80);
    }

    /** ATRAS EN LA LAMINA (29/11, el autor: "avanzar con X y volver atras con B, para poder ver el paso anterior"): en un
     *  paso del tutorial con lamina, cierra la linea a la vista sin aceptarla y el motor vuelve a decir la anterior. */
    function dlgVolver() {
      if (!dlgPausa || !tutSys.volver()) return false;
      dlgPausa = false; callarRadio(); retenerRadio(false); lecFoco = null;
      beep(420, 0.06, 'square', 0.05, -80);
      return true;
    }

    // ---------- MENU DE HISTORIA (campañas + partidas guardadas) ----------
    let curCampaign = 0;             // indice en CAMPAIGNS (rotula las partidas guardadas)
    let campSel = 0;                 // cursor del submenu de historia
    let savesSel = 0;                // cursor de la lista de partidas (pantalla 'saves')
    // EL LIBRO DE VUELO (data/libro_vuelo.js): la salida real que se esta jugando, o null. `k` es su
    // lugar en LIBRO_VUELO y `av` el avion elegido (indice en su `aviones`; null mientras se lee el
    // contexto). Mientras no es null, la corrida es ESA salida: su escuadrilla, su Chancha, y al
    // terminar —salga como salga— lo que pasó, y de vuelta al libro.
    let libro = null;
    /** La salida en curso: una del LIBRO DE VUELO o, con `libro.tut`, una etapa del TUTORIAL. El tutorial
     *  viaja por el mismo camino que el libro (semilla fija, escuadrilla propia, vuelta a su menu). */
    const libroDef = () => libro && (libro.tut ? TUTORIAL_ETAPAS : LIBRO_VUELO)[libro.k];
    // LOS MANDOS VEDADOS DEL TUTORIAL (29/11, el autor: "dejar habilitados solo los botones que se usan ahi… el MOMENTUM no
    // se explica en la etapa 1 y confunde"): la etapa lista en `veda` lo que todavia no se enseño (data/tutorial.js), y
    // las piruetas que si (`piruetasOk`) quedan abiertas aunque las demas esten vedadas
    // (…y VIENTOS DEL ATLANTICO, que sale de la etapa 1 con su misma veda: data/vientos.js)
    const tutVeda = cosa => { const d = libro && libro.tut ? libroDef() : chillDef(); return !!(d && d.veda && d.veda.includes(cosa)) || (cosa === 'chancha' && !!(libro && libro.tut) && tutSys.chanchaEspera()); };   // (5/12: la Chancha, hasta que el paso la pide)
    /** VIENTOS DEL ATLANTICO (data/vientos.js) si es lo que se vuela, o null. */
    // (6/12, el autor: "acabo de salir de destreza, entrar a POR LA PATRIA y aparecio el coso de racha rompiendose"): los
    // modos sueltos no cargan mision y `curLevel` quedaba en VIENTOS — POR LA PATRIA salia con sus aros, sus puntos, su
    // panel y su clima. VIENTOS es VIENTOS solo si el modo es el de la mision (abrirMision: 'cycle' / campaña)
    const MODOS_SIN_MISION = ['survival', 'persec', 'arena', 'pasadas'];
    const chillDef = () => (!libro && !MODOS_SIN_MISION.includes(gameMode) && curMission() && curMission().chill ? curMission() : null);
    const tutPirueta = id => { const d = libro && libro.tut ? libroDef() : null; return !(d && d.veda && d.veda.includes('piruetas') && !(d.piruetasOk || []).includes(id)); };
    // EL TUTORIAL SIN BUQUE NO TIENE FIN (21/11, el autor: "la flechita de objetivo en etapa 1 no va"; "etapa 1 no deberia
    // tener FIN, veo de lejos la espuma o niebla que tapa al barco"): las etapas que se cierran por los pasos (objetivo
    // LEJOS, `distance`) no dibujan ni la cuña del objetivo ni el buque con su banco de niebla en el horizonte
    const sinObjetivoVisible = () => !!(libro && libro.tut && libroDef() && libroDef().goal && libroDef().goal.kind === 'distance') || !!chillDef();
    // EL TUTORIAL: obstaculos que pasaron al costado en esta corrida (la condicion `pasa`) y la cuenta
    // para volver a su menu una vez dicho todo (ver stepTutorial)
    // `tutAterrizo`: las ruedas tocaron en la etapa 3 — el avion rueda hasta parar y el tutorial dice lo ultimo
    let tutPasados = 0, tutRotos = 0, tutEsquivados = 0, tutFinT = -1, tutSiembraT = 0, tutAterrizo = false, tutGolpes = 0, tutRoceT = 0;
    let libroAvSel = 0;              // cursor de la pantalla ELEGI TU AVION ('libroavion')

    // ---------- EL BANCO DEL PICHON (mejoras de campaña, GUION_2 §2c) ----------
    // `pichon` = ids de MOVES aprendidos EN ESTA CAMPAÑA. Entre mision y mision (estado
    // 'upgrade') se ofrecen las dos primeras del pool no aprendidas y se elige UNA. En campaña
    // los combos no aprendidos no disparan (ver mvOk en el dispatcher); los demas modos no
    // cambian. Viaja en la partida guardada (`ups`).
    let pichon = [];                 // ids aprendidos (orden de eleccion)
    /** EL NIVEL DEL MOMENTUM (pedido del autor, 26/9: "mejorar con cada mejora"): una fila de
     *  TEMPO_NIVELES por cada mejora que llevas elegida en el banco del Pichon. Es la unica moneda
     *  de mejoras que tiene el juego — una por mision, elegida entre dos—, asi que cada eleccion ya
     *  pagaba una pirueta y ahora ademas afila el especial. Fuera de campaña `pichon` no crece y el
     *  MOMENTUM queda en el nivel base, que es el mismo juego de siempre. */
    // (EN LOS MODOS SUELTOS, 17/10: el MOMENTUM es una carta con sus mejoras — data/banco_suelto.js — y cada
    // una vale tres filas; arranca en la base)
    const nivelMomentum = () => (suelto() ? momentumDe(pichon) * 3 : pichon.length);
    // EL BANCO DE LOS MODOS SUELTOS (docs/sistemas/PLAN_ROGUELIKE_SUELTOS.md): cada BANCO_KM km —y en
    // el ciclo, al vencer cada objetivo— una carta. `bancoPend` cuenta las que se deben; se abren de a una
    // en un momento SEGURO (ver bancoSeguro), con el mundo en pausa (estado 'banco').
    /** Cada cuantos km se abre el banco con ESTE avion (data/perfiles.js: los livianos mas seguido). */
    const bancoKm = () => perfilDe(PLANES[selPlane] && PLANES[selPlane].key).bancoKm || BANCO_KM;
    let bancoProx = BANCO_KM, bancoPend = 0, bancoOffer = null, bancoSel = 0, bancoT = 0, bancoGas = null;
    let cartasRun = [];   // TODAS las elegidas en la corrida, en orden (las de uso tambien): VER CARTAS de la pausa
    let cartasCrece = 0;   // la grande de VER CARTAS crece desde su mini (0..1)
    let cartasSel = 0, cartasVista = 0, cartasLeer = 0, cartasLeerV = 0, cartasLeerMax = 0, cartasN = 0;
    let bancoVista = 0, bancoLeer = 0, bancoLeerV = 0, bancoLeerMax = 0, bancoSacude = 0;   // el carrusel y la lectura
    let encadena = false;   // siguienteBlanco: el reset de un blanco al siguiente NO es corrida nueva
    /** ¿Rige LA LIBRETA — o sea, solo salen las piruetas aprendidas? En campaña siempre, y en las
     *  HERRAMIENTAS (S.test: el SELECTOR DE MISIONES y PRUEBAS) tambien, porque ahi la mision se
     *  juega COMO EN CAMPAÑA (mismo criterio que el roster y la Chancha — ver reset() y
     *  pedirChancha()). En CICLO / PATRIA / MINUTOS SAGRADOS no: ahi se tienen todas.
     *
     *  El `gameMode === 'cycle'` del test NO es redundante: los MOMENTOS de PRUEBAS que arrancan
     *  POR LA PATRIA o PERSECUCION pasan por la misma puerta con `S.test` puesto, y esos modos se
     *  juegan con todas las piruetas — gatearlos seria probar otro juego que el que van a probar. */
    // …Y EN LOS MODOS SUELTOS (17/10): ahi la libreta es la de la corrida — se arranca sin nada y las
    // cartas del banco suelto la llenan (data/banco_suelto.js).
    const conLibreta = () => gameMode === 'campaign' || (S.test && gameMode === 'cycle') || suelto();
    // ¿EL AVION TIENE SONDA? (data/planes.js, `sonda`). El Dagger no tenia (12/10): sin sonda la Chancha
    // no existe para el, en ningun modo — no es una regla del guion, es el avion.
    const sinSonda = () => !!(PLANES[selPlane] && PLANES[selPlane].sonda === false);
    // ¿LA CHANCHA EXISTE EN ESTA CORRIDA? La rotura del guion (la mision con `chancha: false`, en campaña,
    // el selector y PRUEBAS) o un avion sin sonda. UNA sola regla para el pedido, la ida y el HUD.
    /** ¿La Chancha en camino o en la cita frena la aparicion de enemigos? (29/11, CH_SIEMPRE.FRENA; chancha.js `frenaMundo`) */
    const chanchaFrena = () => CH_SIEMPRE.FRENA && chancha.frenaMundo();
    const chanchaViva = () => !(falla('reabast') >= 3) && !((gameMode === 'campaign' || S.test || libro) && curMission() && curMission().chancha === false) && !sinSonda();
    let upgOffer = [];               // la oferta de la pantalla actual (2 tarjetas)
    let cargaSel = 0, cargaT = 0;    // EL HANGAR (PLAN_NAFTA_ALCANCE N7): la tarjeta marcada y su reloj
    let upgSel = 0, upgT = 0;        // cursor y reloj propio de la pantalla
    // CORDON DE BRUMA (ver VEIL_* en data/tuning.js). Dos densidades, una sola pared:
    //   · en el PASILLO cierra con la distancia al objetivo — se cruza a ciegas;
    //   · al entrar al ARENA se ABRE con reloj propio, que es lo que hace que el climax se lea
    //     como "saliste del banco" y no como un corte de camara.
    let veilOut = 0, veilPrev = '';
    let alcanceAntes = null;         // el horizonte de radar en el cuadro anterior (null = sin adoptar)
    let libreAntes = false;   // la ZONA LIBRE del arranque de los modos sueltos: al salir, se avisa que entra el radar
    let radarScanT = -1;             // run.t del ultimo cruce HACIA ADENTRO del radar (el escaneo), -1 = ninguno
    // EL ALCANCE DEL RADAR ENEMIGO: el del pasillo (la ruta), o en LAS ISLAS la zona de un radar britanico
    let islasArribaAntes = false;
    let fallasFrioHechas = false;   // LAS ISLAS: ya se tiro el dado del arranque en frio en esta corrida
    let climaAntes = null;   // cfg.rain / cfg.sky de antes de entrar a las islas (se devuelven al salir)
    function climaIslas() {
      const c = islas.enPasillo() ? islas.climaAhora() : null;
      if (!c) {
        if (climaAntes) { cfg.rain = climaAntes.rain; if (cfg.sky !== climaAntes.sky) { cfg.sky = climaAntes.sky; applyCfg(); } climaAntes = null; modoNieve(false); lluviaRapida(false); }
        return;
      }
      if (!climaAntes) climaAntes = { rain: cfg.rain, sky: cfg.sky };
      cfg.rain = Math.max(0, Math.min(3, Math.round(c.lluvia)));
      modoNieve(c.nieve > 0.5); lluviaRapida(true);
      // (la tormenta del pasillo: relampagos, truenos y su ambiente; el cielo 2D no se ve en las islas)
      const sky = c.tormenta > 0.5 ? 'storm' : climaAntes.sky === 'storm' ? 'cloudy' : climaAntes.sky;
      if (cfg.sky !== sky) { cfg.sky = sky; applyCfg(); }
    }     // LAS ISLAS: el cuadro anterior estabas arriba del techo del radar (el barrido al cruzarlo)
    const radarAlcance = () => (islas.enPasillo() ? islas.radarZonaGb() : rutaSys.enAlcance());
    let objectiveDist = 0;           // distancia meta puerto→barcaza (0 = sin objetivo / infinito)
    let objectiveShip = '';          // nombre de la barcaza objetivo del run
    // …y de QUE TIPO es ese objetivo ('ship' | 'distance'). El HUD lo necesita para decidir si el
    // rotulo de la ruta es un NOMBRE (un buque, que hay que decir) o una DISTANCIA (que ya la dicen
    // la cuenta regresiva y el total del odometro, y repetirla tres veces no la hace mas clara).
    let objectiveKind = 'ship';
    // EL AVION FIJO DE LA CAMPAÑA. Se busca POR CLAVE y no por indice: el roster de PLANES se
    // reordena (hoy mismo salio el Pampa y el Mirage IIIEA paso a ser 5P), y un 0 escrito a mano
    // seguiria apuntando "al primero" — que el dia que alguien mueva una linea es otro avion.
    // La campaña vuela A-4B y la decision esta escrita: docs/historia/AVIONES_ESCUADRON.md.
    const CAMPAIGN_PLANE = Math.max(0, PLANES.findIndex(p => p.key === 'sky'));
    /** EN PROD, SOLO EL A-4B (17/11, el autor: "en POR LA PATRIA y CICLO DE MUERTE, en modo productivo dejar
     *  solo el Skyhawk A-4B, pero permitir recorrer todos los otros aviones… sin poder seleccionarlos"). Los
     *  demas se ven en el carrusel —en gris, con candado— y ENTER no arranca. En DEV se eligen todos. */
    // (el TRAILER los muestra libres: tools/trailer_preload.js pone `__trailerAviones`; en el juego nadie lo toca)
    // (3/12, el autor: "modo productivo real (el que tiene 2 misiones) dejar skyhawks y superetendard solo en ciclo de muerte y
    // por la patria. El resto de aviones dejarlos visibles pero no seleccionables"): en la FULL, en esos dos modos, se eligen
    // los Skyhawk (A-4B y A-4Q) y el Super Étendard; los demas con candado. Los otros modos de la FULL siguen con todos.
    const FULL_PATRIA_CICLO = ['sky', 'a4q', 'a4c', 'supere'];   // (6/12: + el A-4C, otro Skyhawk)
    const avionBloqueado = i => {
      if (DEV || TODO || (typeof window !== 'undefined' && window.__trailerAviones)) return false;
      // (4/12, el autor: "no hay avion para probar sobrevuelo"): el SOBREVUELO abre el selector con gameMode 'survival'
      // (pruebasApi().avion) y tiene su propio candado (`noEnPuerto`: MB-339 y Pucara) — con este encima no quedaba ninguno
      if (sobrevuelo) return false;
      if (!FULL) return i !== CAMPAIGN_PLANE;
      return (gameMode === 'survival' || gameMode === 'cycle') && !FULL_PATRIA_CICLO.includes(PLANES[i] && PLANES[i].key);
    };
    // EL SOBREVUELO DE LAS ISLAS (23/11, el autor: "poner los aviones que despegaban desde el aeropuerto de la isla, el resto
    // ponerlos bloqueados NO DISPONIBLE"): se recorren todos, pero solo los de Puerto Argentino (SOBREVUELO.aviones) se eligen
    const noEnPuerto = i => sobrevuelo && !SOBREVUELO.aviones.includes(PLANES[i] && PLANES[i].key);
    /** El candado del selector: false, o el rotulo que lleva (NO DISPONIBLE en el sobrevuelo, PROXIMAMENTE en prod). */
    const candadoAvion = i => (noEnPuerto(i) ? T('avionNoDisponible') : avionBloqueado(i) ? T('avionBloqueado') : false);

    // ---------- TIPOS DE OBJETIVO ----------
    // Un objetivo es ENCHUFABLE: agregar un tipo nuevo (base, convoy, escolta...) es agregar
    // una entrada aca. El resto del flujo de mision — recuento, epilogo, encadenado — no se toca.
    //   needsMomentum: true  → el climax de 3 pasadas sobre el blanco (MOMENTUM)
    //   needsMomentum: false → llegar a la distancia YA cumple la mision (sin climax)
    const GOALS = {
      ship: {
        needsMomentum: true,
        dist: g => g.dist,
        label: g => g.ship,
        setup: g => useShip(g.ship),          // fija el layout de zonas segun la clase del buque
      },
      distance: {
        needsMomentum: false,
        dist: g => g.meters,
        label: g => g.meters + ' m',
        setup: () => { },
      },
      // UNA ESTRUCTURA EN TIERRA (data/estructuras.js, pedido del autor 29/9): una base, un edificio.
      // Se juega con LA SUELTA, igual que un buque; no hay layout de zonas que fijar (`useShip` es de
      // los buques y de los climax viejos, que una estructura no usa).
      estructura: {
        needsMomentum: true,
        dist: g => g.dist,
        label: g => g.nombre,
        setup: () => { },
      },
    };
    function goalOf(m) { return GOALS[m.goal.kind] || GOALS.ship; }

    /** TODO LO QUE SE PUEDE CARGAR COMO NIVEL: la campaña, y detras las misiones del banco de
     *  pruebas (data/pruebas_misiones.js). `curLevel` indexa ESTA lista.
     *
     *  LA SEPARACION ES EL PUNTO, y por eso son dos listas y no una: `MISSIONS` sigue siendo LA
     *  CAMPAÑA —su largo decide cuando se termina el juego, su orden es el del guion, y
     *  `SHIP_MISSIONS` la usa de pool para el CICLO DE MUERTE—, asi que todo lo que RECORRE la
     *  campaña (el encadenado, el guardado, el selector de misiones, el ciclo) le sigue
     *  preguntando a `MISSIONS` y no se entera de que hay nada mas. Lo unico que mira `NIVELES` es
     *  RESOLVER: dado un id o un indice, que mision es. Poner las de prueba AL FINAL es lo que
     *  hace que los indices de campaña no se muevan ni un lugar. */
    // (VIENTOS DEL ATLANTICO, 4/12: al final de todo, para no mover ningun indice)
    const NIVELES = MISSIONS.concat(MISIONES_PRUEBA, LIBRO_VUELO, TUTORIAL_ETAPAS, [VIENTOS]);
    /** El indice en NIVELES de la salida `k` del LIBRO DE VUELO (van al final, detras de las pruebas). */
    const nivelLibro = k => MISSIONS.length + MISIONES_PRUEBA.length + k;
    /** …y la etapa `k` del TUTORIAL (data/tutorial.js), detras del libro. */
    const nivelTut = k => nivelLibro(LIBRO_VUELO.length) + k;
    /** Carga la mision `i`. `keepCfg` NO pisa la config de mapa: lo usa MINUTOS SAGRADOS al
     *  cambiar de buque, para no perder el FONDO/AGUA que elegiste para mirarlo. */
    let cieloIda = null;   // el cielo de la ida, mientras la vuelta vuela con otro (V5)
    let capHechas = 0, capPaso = null;   // la CAP: cuantas patrullas cruzaron, y la que cruza ahora
    function loadLevel(i, keepCfg) {
      curLevel = Math.max(0, Math.min(NIVELES.length - 1, i));
      cieloIda = null;
      if (keepCfg) return;
      devolverPrefs();
      // LA MISION PISA OPCIONES DEL JUGADOR (M1 prende el COMBUSTIBLE): se guarda lo que habia, y se
      // devuelve al cargar otra o al salir a un modo sin mision. Sin esto la opcion quedaba cambiada
      // para siempre despues de jugar el tutorial una vez.
      const mc = NIVELES[curLevel].cfg || {};
      const pisa = PREFS_QUE_PISA_UNA_MISION.filter(k => k in mc);
      if (pisa.length) prefsPisadas = Object.fromEntries(pisa.map(k => [k, cfg[k]]));
      Object.assign(cfg, mc);
      if (!('fauna' in mc)) cfg.fauna = null;   // (4/12: la fauna de mas de VIENTOS DEL ATLANTICO no se queda en la mision que sigue)
      if (!('siembraNatural' in mc)) cfg.siembraNatural = null;   // (idem: la tierra con roca y arboles de VIENTOS)
      if (!('frioExtra' in mc)) cfg.frioExtra = 0;   // (idem: la racha de frio de VIENTOS — game.js climaVientos)
      cfg.climaV = chillDef() ? CLIMA_VIENTOS : null;   // (6/12: VIENTOS templado al ras del mar desde la pista — systems/frio.js tempPasillo)
      applyCfg();
    }
    let prefsPisadas = null;
    function devolverPrefs() { if (prefsPisadas) { Object.assign(cfg, prefsPisadas); prefsPisadas = null; } }
    /** Un modo que NO juega una mision arranca sin nada de la ultima: opciones devueltas, y el radar y
     *  los poderes como son fuera de campaña. */
    function soltarMision() { devolverPrefs(); Object.assign(cfg, CFG_SIN_MISION); cfg.fauna = null; cfg.siembraNatural = null; cfg.frioExtra = 0; cfg.climaV = null; }
    function curMission() { return NIVELES[curLevel]; }
    // LOS AVISOS POR RADIO DE UNA MISION (los de M1: radar, agua, vuelta…) son de la CAMPAÑA: curLevel queda en 0
    // fuera de ella y en POR LA PATRIA hablaba Puma de M1 ("Hoy es gratis; mañana no", 21/11)
    const avisosMision = () => (gameMode === 'campaign' && curMission() ? curMission().avisos : null);
    /** Indice de una mision por su id ('m4') o por su numero. -1 si no existe: quien llama decide
     *  que hacer con eso (la sonda contesta null; el selector no puede llegar con un id invalido). */
    const misIdx = id => typeof id === 'number'
      ? (NIVELES[id] ? id : -1)
      : NIVELES.findIndex(m => m.id === String(id));
    /** Una linea de radio de LA CHANCHA: centrada, debajo del HUD de arriba y encima del horizonte.
     *
     *  Los popups se dibujan CENTRADOS en coordenadas de mundo (ctx.textAlign = 'center'), asi que
     *  el x=0 del aviso de la ola deja el texto pegado al borde izquierdo y, con la placa del
     *  escuadron ahi arriba, la linea se leia cortada — y una radio que no se lee no cuenta nada.
     *  Se vio en la captura de la llegada, no en el codigo.
     *
     *  Y va ARRIBA (38) y no en el medio: a media altura tapaba justo al Hercules, que con el
     *  avion enganchado cae cerca de y=49. La franja de arriba, entre la placa del escuadron y el
     *  reproductor, es la unica que esta libre durante la cita. */
    // (28/11, el autor: "sacalos todos"): los textos de radio que pasaban arriba al centro (los gritos del RASANTE, la manguera,
    // la canasta, la sonda, la Chancha que no baja) ya no se muestran; el bip de cada uno queda
    function radioCh(key, args) { void key; void args; }
    /** LA VOZ DE LA CHANCHA (27/9, el autor: "la Chancha no es manejada por Condor, es otro que no
     *  conocemos"). Habla su piloto, por la caja de radio y con el INDICATIVO del avion. Desde el 24/10
     *  tiene CARA: la Chancha es el unico personaje cruzado (campaña y modos sueltos) y en el aire
     *  habla con chancha_cab_radio, la de la cabina del Hercules. Lo que no es de ella —tu pedido, el
     *  cartel del radar, la negativa del guion— sigue en el popup de radioCh. */
    const CHANCHA_VOZ = 'CHANCHA';
    /** LA CARA DEL QUE VUELA EN LOS MODOS SUELTOS (data/pilotos_avion.js): en POR LA PATRIA y CICLO DE
     *  MUERTE, sin Fieles, el piloto sale del avion elegido. null en los demas modos y con roster (ahi
     *  manda el nombre, data/gestos.js), o si ese avion todavia no tiene retratos. */
    const pilotoAvion = () => (gameMode === 'survival' || gameMode === 'cycle') && !squad.rosterActive()
      ? pilotoDelAvion((PLANES[selPlane] || {}).key, run.t) : null;   // (6/12: los de cabina grande se sortean por corrida)
    function chanchaDice(key, args) { decirRadio(CHANCHA_VOZ + ': ' + T(key, args), () => 'chancha_cab_radio'); }

    /** LA RADIO DE UN TRAMO (SPEC_TRAMOS RF-03). Mismo tono que la radio de la Chancha —centrada,
     *  color de cresta, en negrita— porque es la MISMA voz: Condor hablandole al vuelo.
     *
     *  PERO UN RENGLON MAS ABAJO (58 y no 38), y esto se vio en la captura del transito del
     *  Narwal, no en el codigo: en 38 la linea cae ENCIMA del nombre del objetivo y de la barra
     *  de mision, y "CONDOR: DE UN BARCO PESQUERO LLAMADO NARWAL." sobre "HMS SHEFFIELD" no se
     *  lee ninguno de los dos. La Chancha se banca ese renglon porque su cita es corta y el
     *  jugador ya sabe lo que dice; el transito es al reves — es una conversacion de cuatro
     *  lineas y leerla ES la escena. 58 es la franja que ya usa el aviso de la Chancha lista:
     *  debajo del rotulo del objetivo y arriba del horizonte. */
    // ---------- LAS DEFENSAS DEL BUQUE A LA VISTA (PLAN_DEFENSAS_BUQUE F4) ----------
    // LA RADIO: cuando una pieza sale FUERA, el numeral lo canta (en el libro, PATRIA 2 — y solo si queda
    // un amigo en el aire; en los modos sueltos no hay dialogos). Una linea cada SIS_RADIO_CADA s: con
    // una rafaga que saca dos piezas juntas, la segunda no pisa a la primera.
    const SIS_RADIO_CADA = 2.5;
    let sisRadioT = -9, placaDefT = -1;
    function radioSistemas() {
      for (const ev of blancoSys.eventosSistemas()) {
        if (ev.estado !== 'fuera' || suelto() || run.t - sisRadioT < SIS_RADIO_CADA) continue;
        if (libro && run.lives < 2) continue;
        // (5/12: al final del Exocet que volaste —el impacto, los A-4 que pasan, el recuento— «¡El 909 está apagado! ¡Se
        // puede subir!» no tiene a quien decirselo: ni volando el misil ni despues de que termino)
        if (exoPil || exoCerro || (escBl && !escPas)) continue;   // (…ni en la escolta del A-4C: el portaaviones es el blanco del misil)
        const key = ev.tipo === 'seadart_909' ? 'sis_r_909' : /_dir$|_910$/.test(ev.tipo) ? 'sis_r_dir'
          : ev.tipo === 'canon_45' ? 'sis_r_45' : /_lanz$/.test(ev.tipo) ? 'sis_r_lanz' : 'sis_r_aa';
        sisRadioT = run.t;
        beep(430, 0.06, 'square', 0.04);
        decirLinea((libro ? 'HALCÓN 2' : 'PUMA') + ': ' + T(key).replace('{n}', ev.nombre));
      }
    }
    /** LA PLACA DEL SIGUIENTE DE LA FILA: como encuentra el buque. Es el momento en que se entiende que
     *  el anterior sirvio aunque haya errado (D3 del autor). Sale un rato despues del re-encare, cuando
     *  ya se levanto el negro. Sin nada dañado, no sale. */
    function placaDefensas() {
      const r = blancoSys.resumenSistemas();
      if (!r.fuera.length && !r.danado.length) return;
      const partes = [];
      if (r.fuera.length) partes.push(T('sis_placa_fuera').replace('{l}', r.fuera.join(' · ')));
      if (r.danado.length) partes.push(T('sis_placa_danado').replace('{l}', r.danado.join(' · ')));
      cartel(T('sis_placa'), P.accent, partes.join('   '));
    }

    function radioTramo(key) {
      if (suelto()) return;   // SIN DIALOGOS en los modos sueltos (autor, 16/10: "al menos por ahora")
      // EL PILOTO AMIGO (PATRIA 2, el libro de vuelo) habla SOLO SI HAY AMIGO: volando solo —se cayeron
      // los demas— esa voz no existe y la linea se calla (autor, 14/10: "siempre que haya al menos uno").
      if (String(T(key)).startsWith('HALCÓN 2:') && run.lives < 2) return;
      beep(430, 0.06, 'square', 0.04);
      decirLinea(T(key));
    }

    /** QUIEN TIENE CARA EN LA RADIO. El texto de los tramos ya viene como 'CONDOR: ...', asi que
     *  el nombre sale del propio guion; lo unico que falta es el id del retrato.
     *
     *  Vive aca y no en core/radioVN.js a proposito: ese modulo no tiene por que saber quien es
     *  Condor. Los ids validos los lista `python3 tools/hacer_prompts_retratos.py --ids`. */
    // (la tabla de caras vive en core/voz.js: la comparten los sistemas que hablan por radio)

    /** EL PEDIDO (tecla 5). Es una funcion con nombre —y no el cuerpo de la accion— para que la
     *  sonda del fixture apriete EXACTAMENTE lo mismo que aprieta el jugador: si la sonda
     *  llamara a `chancha.pedir()` por su cuenta, se saltearia justo los gates que vive aca (el
     *  estado del juego y la mision) y probaria media mecanica. */
    /** EL LANZAMIENTO (tecla 6). Solo en el PASILLO jugable: nunca en climax ni en los dos bancos
     *  de prueba (§6.6). El feedback va aca y no en el modulo, que es la regla de la casa — el
     *  sistema devuelve la señal y el orquestador pone beep, popup y radio. */
    function lanzarRasante() {
      // EL PASILLO DE VERDAD, y por MODO ademas de por estado: es el mismo agujero que la Chancha
      // documenta — PASADAS MORTALES arranca con setState('play') y ahi el poder quedaria
      // disponible adentro de un climax.
      if (S.state !== 'play' || cfg.devcam || gameMode === 'arena' || gameMode === 'pasadas' || cfg.poderes === false) return;
      // LA OTRA MITAD DE LA REGLA (RF-06): con la CHANCHA en el aire el poder no arranca. El spec
      // solo pide el sentido contrario —que el 5 avise con RASANTE puesto— pero dejar este abierto
      // permitia lanzarlo A MITAD DE LA CITA y tirar al avion al agua con la manguera enganchada.
      // Anotado en §8: es alcance que el spec no pide y que la mecanica sí.
      if (chancha.activa()) { beep(150, 0.09, 'square', 0.05); radioCh('ras_no_cita'); return; }
      // MUY ALTO: el poder no arranca donde no podria haberte sostenido. El limite es su propio
      // techo (`RAS_CEIL`) y no la banda del x10: adentro del techo el resorte te asienta en menos
      // de un segundo y lanzar ahi es legitimo; arriba, el poder ni siquiera alcanza.
      //
      // Y NO CONSUME LA CARGA — misma regla que `chancha.pedir`: si no sale, no se paga. Sin esto
      // apretar [6] a cuarenta metros quemaba los 25 segundos de banda volados a mano para comprar
      // un poder que se iba la mitad en bajar, sin una sola señal que lo explicara.
      //
      // Solo cuando NO esta puesto: con el poder activo [6] lo CORTA, y cortar tiene que andar a
      // cualquier altura (es la salida de emergencia).
      // [6] YA NO LANZA (13/9): el flow lo dispara la RACHA, no el jugador. Lo que queda es la
      // salida de emergencia — cortarlo a mano, que tiene que andar a cualquier altura. Por eso
      // tambien se fue el gate de "estas demasiado alto": no hay lanzamiento que gatear, y el modo
      // de falla dejo de ser la altura para pasar a ser "todavia no juntaste concentracion", que
      // lo dicen las letras apagadas de la palabra.
      const r = rasante.toggle();
      if (r === 'empty') { beep(140, 0.09, 'square', 0.05); return; }
      // EL SUSURRO: el beep de entrada va GRAVE y hacia abajo (-90), al reves de todos los demas
      // poderes del juego, que suben. Es la version en un sonido de lo que el §7 pide — este no
      // grita, y se tiene que notar antes de que el jugador entienda por que.
      if (r === 'on') { beep(220, 0.14, 'square', 0.05, -90); rasanteRadio(); return; }
      beep(520, 0.09, 'square', 0.05, 160);   // (27/11, el autor: "quitar el cartel de rasante fin")
    }

    let islasChanchaT = -1e9;            // LAS ISLAS: cuando se pidio la ultima Chancha (run.t)
    const ISLAS_CHANCHA_CADA = 60;        // s entre una y la otra
    let chUltimo = null;
    function pedirChancha() {
      // LOS DOS PODERES NO CONVIVEN (RF-06), y la razon es de geografia: la canasta esta ARRIBA
      // (CH_ALT 48) y el RASANTE existe para tenerte abajo. Pedirla con el poder puesto seria
      // pedirte que subas cuarenta y cinco metros mientras el avion quiere estar en dos.
      //
      // NO SE CORTA EL PODER EN SILENCIO NI SE COBRA LA BARRA DE LA CHANCHA: se avisa y listo. Es
      // la misma disciplina que los gates de `chancha.pedir` — la tecla contesta, no castiga.
      // …SALVO CON LA CHANCHA SIEMPRE (29/11, el autor: "tiene que venir SIEMPRE cuando la pedis"; CH_SIEMPRE en
      // data/tuning.js): el pedido gana y el poder se corta, como el [6] de emergencia
      const siempre = CH_SIEMPRE.ON;
      if (rasante.active() && siempre) rasante.toggle();
      if (rasante.active()) { beep(150, 0.09, 'square', 0.05); radioCh('ras_no_chancha'); return; }
      // CON RUTA (PLAN_NAFTA_ALCANCE N4, rehecho 24/9 por pedido del autor): la Chancha viene CUANDO
      // LA LLAMAS y con la barra llena — nunca sola. Se puede llamar en la ida y en la vuelta, tantas
      // veces como diga la mision por tramo (`chanchaVeces`), siempre FUERA del radar: adentro no
      // entra. La barra se llena con puntos, y el rasante sostenido es lo que mas rinde.
      const conRuta = rutaSys.hay();
      const mitad = run.dist > objectiveDist ? 'vuelta' : 'ida';
      // ADENTRO DEL RADAR LA CHANCHA NO EXISTE (25/9: "no tiene sentido, el misil del barco
      // destrozaria a la Chancha y al avion"). No es una jugada cara, es una que no hay: la tecla
      // solo lo dice, con un cartel y no por radio — adentro rige el silencio. Antes se la podia
      // "pedir" y te cobraba una estrella por triangularte la radio (V5).
      // …HASTA EL 23/11 (el autor: "y debe aparecer, si estoy en radar debe venir desde el costado en rasante; bajo el
      // radar tambien"): ahora viene igual, AL RAS — entra de costado a la altura del avion (systems/chancha.js `rasa`)
      const alRas = (conRuta && rutaSys.enAlcance()) || plane.y < fases.techoRadar(RADAR_ALT);
      // LAS ISLAS (19/11, el autor: "la dinamica de la chancha y el combustible, pudiendola pedir cada cierto tiempo
      // y recargando en el aire"): sin barra ni costo, y se vuelve a pedir ISLAS_CHANCHA_CADA segundos despues
      // de la anterior. La cita es la del pasillo de siempre: el Hercules arriba, la canasta, la caja.
      const enIslas = islas.enPasillo();
      if (islasChanchaT > run.t) islasChanchaT = -1e9;   // (de una corrida anterior: run.t volvio a cero)
      // EL CARTEL DE LA CHANCHA (23/11, el autor: "debe haber algun feedback al llamar a la Chancha, algo similar a como dice
      // NAFTA BAJA"): sale de arriba de su icono, en verde si viene y en rojo con el por que si no
      // (…y desde el 23/11 arriba de la caja de la NAFTA, donde sale NAFTA BAJA: el verde EN CAMINO lo sostiene el HUD
      // mientras viene; aca quedan los NO. Con una ya en curso no se dice nada: el cartel verde ya esta)
      const avisoCh = (k, ok) => { if (ok || chancha.enCurso()) return; hud.avisoCaja('nafta~ch', T(k), P.warn, 2.2, 'nafta'); };
      if (!siempre && !enIslas && cfg.fuelOn && !chancha.activa() && !alcanza('chancha')) { avisoCh('chAv_noAlcanza'); beep(150, 0.09, 'square', 0.05); return; }   // USAR CUESTA (modos sueltos, 16/10)
      const r = chancha.pedir(enIslas ? { fuelOn: cfg.fuelOn, enPasillo: S.state === 'play' && !cfg.devcam, viva: true, t: run.t,
        minT: islasChanchaT + ISLAS_CHANCHA_CADA, mitad: 'ida', max: 999, sinBarra: true, siempre } : {
        siempre,
        fuelOn: cfg.fuelOn,
        // EL PASILLO DE VERDAD, y por MODO ademas de por estado (RF-07). Mirar solo `S.state`
        // dejaba un agujero: PASADAS MORTALES arranca con setState('play') —es una aproximacion
        // corta, no una zona— y ahi el poder quedaba disponible, justo en el modo donde la nafta
        // ES el reloj del climax. MINUTOS SAGRADOS entra derecho a 'arena' y no tenia el agujero,
        // pero se nombra igual: que la regla se lea, y no que dependa de un detalle de arranque.
        enPasillo: S.state === 'play' && !cfg.devcam
          && gameMode !== 'arena' && gameMode !== 'pasadas',
        // LA ROTURA DEL GUION vuelta mecanica: desde la mision siguiente al epilogo de LA BOMBA
        // QUE NO DESPERTO, la Chancha vuela corto y no baja al sur (missions.js: chancha:false).
        // Fuera de campaña —ciclo, por la patria— siempre esta viva: ahi no hay narrativa.
        // La otra mitad de "como en campaña" (S0): en el SELECTOR y en PRUEBAS la mision trae SU
        // regla, asi que probar M7 sin el poder es probar M7 de verdad.
        viva: chanchaViva(),
        t: run.t,
        // CUANTO HAY QUE ESPERAR, y por que puede no ser CH_MIN_T. Los 240 s por defecto se
        // eligieron contra misiones cuyo pasillo dura MEDIO MINUTO: ahi la espera dice "esto es un
        // recurso de mision larga, no un boton". En una mision de cinco minutos (las cinco fases)
        // ese mismo numero deja el poder afuera justo del tramo donde el plan lo pone — el
        // transito, que es su lugar natural y donde decide si llegas con una bomba o con tres.
        // La mision lo puede correr; el default no se toca.
        minT: conRuta ? 0 : curMission() && curMission().chanchaMinT !== undefined ? curMission().chanchaMinT : undefined,
        // con ruta se cuenta por TRAMO, contra lo que la mision permite en cada uno (1 si no dice)
        mitad: conRuta ? mitad : undefined,
        // (23/11, el autor: "luego de darle al barco la chancha aunque la llamo no aparece": la vuelta de las misiones del
        // libro traia 0 — ahora por lo menos UNA en cada tramo)
        max: conRuta && curMission() && curMission().chanchaVeces ? Math.max(1, curMission().chanchaVeces[mitad] || 0) : 1,
        rasante: alRas,
        eta: conRuta ? CH_ETA_RUTA : undefined,
        // la de la IDA estaba en el plan de vuelo: no pide barra (la de la vuelta si), y ESPERA
        // hasta la linea del radar en vez de irse a los CH_WINDOW segundos
        sinBarra: conRuta && mitad === 'ida',
        espera: conRuta && mitad === 'ida' && !alRas,   // (al ras no espera arriba: viene de costado, ya)
        // LA ZONA DE ESPERA (PLAN_MISION_CINCO_FASES §11). Si la mision declara alguna fase con
        // `chancha: true`, el pedido SOLO vale adentro de esas fases: el Hercules orbita en un
        // punto de la ruta, no te sigue. Es historico y ademas convierte el poder en una decision
        // de RUTA — pasarte de la zona es perderla — en vez de un boton que se aprieta cuando el
        // tanque baja. Una mision que no declara ninguna zona se comporta como siempre.
        conZona: !conRuta && fases.hayZonaChancha(),
        enZona: fases.val('chancha', false) === true,
        // (SEGUNDO KC-130, 18/10: llega en la mitad de tiempo)
        ...(suelto() && run.kc130 ? { eta: CH_ETA * 0.5 } : {}),
      });
      chUltimo = r;   // (sonda __chacall: por que no vino)
      if (r === 'nofuel') return;                                    // sin combustible el poder no existe
      if (r === 'nozone' && chancha.meterVal() < 1) { avisoCh('chAv_noLista'); beep(150, 0.09, 'square', 0.05); return; }   // ni siquiera la tenia lista
      if (r === 'ok' && enIslas) islasChanchaT = run.t;
      // YA VIENE O YA ESTA (7/12, el autor: "la chancha te contesta ya te cargue hoy, no hay mas. Asi no debe ser"): sin
      // radio — el cartel verde vuelve a salir (EN CAMINO, o RECARGANDO COMBUSTIBLE si ya llego) y la cuenta sigue igual
      if (r === 'used' && chancha.enCurso()) { hud.chanchaReaviso(); beep(440, 0.05, 'square', 0.035); return; }
      if (r === 'ok') { cobrar('chancha'); avisoCh('chAv_viene', true); beep(520, 0.07, 'square', 0.05, 120); if (conRuta) chanchaDice('ch_viene'); return; }   // (28/11, el autor: el VENGO SECO que pasa atras, quitarlo)
      // las otras dos lineas del ritual (Condor y la Chancha) las dispara el sistema por dt:
      // ver el bloque 'ack'/'come' de chancha.tick — aca solo suena el pedido.
      beep(150, 0.09, 'square', 0.05);
      avisoCh(r === 'broken' ? 'chAv_noPuede' : r === 'early' ? 'chAv_noLista' : r === 'used' ? 'chAv_usada' : r === 'nozone' ? 'chAv_fueraZona' : 'chAv_noPuede');
      // la negativa del guion no la dice ella; la del Dagger, tampoco: no hay a quien pedirle
      if (r === 'broken') radioCh(sinSonda() ? 'ch_sinsonda' : falla('reabast') >= 3 ? 'ch_sondaRota' : 'ch_broken');
      else chanchaDice(r === 'early' ? 'ch_early' : r === 'used' ? 'ch_used' : 'ch_nozone');
    }

    /** SOLTAR LOS TANQUES ([B], o [Z] con los tanques elegidos; L3. PLAN_NAFTA_ALCANCE N5). En el pasillo de cualquier mision
     *  (con o sin ruta desde el 30/9). Sale el par de ala si sigue colgado, si no el del centro.
     *  Si alguno iba con nafta se avisa cuanta se fue al mar: soltar lleno es una decision cara, y
     *  el jugador tiene que enterarse en el momento. */
    function soltarTanquesAccion() {
      if (S.state !== 'play' || !naftaSys.hayTanque()) return;
      // lo que acelera (el peso y el arrastre que se van, core/nafta.js velRelativa): se avisa en el cartel
      const bombasAhora = runClimax() === 'suelta' ? run.msl : bombasDe(cfg.carga);
      const velAntes = velRelativa(naftaSys.colgadoAhora(bombasAhora));
      const r = naftaSys.soltarTanques();
      if (!r) { beep(150, 0.09, 'square', 0.05); cartel(T('tanques_nada'), P.dim); return; }
      vibraSuelta('tanques');
      // (la carga se usa aca abajo, en tanquesSalen; despues vuelve a cero para el proximo par)
      const tirados = r.soltados.reduce((s, k) => s + k, 0);
      // …Y CAEN (N6): cada uno es un proyectil con la balistica de la bomba, desde su pilon — el par
      // de ala a los dos costados, el del centro en el eje. Sin eyector: se desprenden, no se tiran.
      // Lleno o vacio lo decide lo que tenia adentro, y eso decide cuanto pega (core/nafta.js).
      const salen = tanquesSalen(r.pilon, r.soltados.length);
      r.soltados.forEach((km, i) => pmissiles.push(Object.assign(salen[i], { tanque: estadoTanque(km) })));
      // …Y SON SEÑUELO (8/10, SENUELO_TQ en data/tuning.js): los misiles guiados que vienen se van
      // contra el tanque mas cercano (systems/collision.js resuelve el choque)
      const cebos = salen.slice(0, r.soltados.length);
      for (const m of missiles) {
        if (m.done || m.senuelo || m.tracer || m.tipo === 'aden' || m.fase === 'perdido' || m.fase === 'estallido') continue;
        let mejor = null, dMin = 1e9;
        for (const c of cebos) { const d = Math.abs(c.x - m.x) + Math.abs(c.y - m.y); if (d < dMin) { dMin = d; mejor = c; } }
        if (mejor) m.cebo = mejor;
      }
      run.cargaTanque = 0;
      beep(240, 0.12, 'square', 0.06, 90);
      run.shake = Math.max(run.shake, 1.5);
      const gana = Math.round((velRelativa(naftaSys.colgadoAhora(bombasAhora)) / velAntes - 1) * 100);
      const sub = [gana > 0 ? T('tanques_vel', { v: gana }) : null, tirados >= 1 ? T('tanques_nafta', { l: Math.round(kmALitrosTanque(tirados, (PLANES[selPlane] || {}).key)) }) : null   /* (29/11: en litros, como el reloj) */].filter(Boolean).join('  ·  ');
      cartel(T(r.pilon === 'ala' ? 'tanques_fuera' : 'tanque_fuera'), P.accent, sub || null);
      // y se VE: las rayas de velocidad, como un turbo chico (el empujon llega de a poco, flight.js)
      for (let i = 0; i < 6 + gana; i++) streaks.push({ a: Math.random() * 6.283, r: 20 + Math.random() * 18, v: 260 + Math.random() * 160, life: 0.4 });
    }

    /** LA NUBE DE CHAPITAS en el aire: tiras cortas de aluminio que se abren y giran cada una a su
     *  ritmo. BRILLAN COMO LOS AVIONES, AL DOBLE (autor, 8/10): la misma luz del cielo que enciende el
     *  filo de los aviones (render/borde.js — su color y su fuerza segun el cielo y la niebla), por
     *  CHAPITAS_BRILLO. Cada tira se pinta del color del filo cuanto mas de cara a la luz queda, y
     *  cuando la agarra de lleno DESTELLA: el mismo destello de la chapa —nucleo y halo, latiendo— y
     *  su luz derramada. Al girar, cada una se prende y se apaga: eso es lo que hace titilar la nube. */
    function drawChapitas() {
      const A = luzDelCielo(), D = BORDE_DESTELLO, K = CHAPITAS.BRILLO;
      const fz = Math.min(1, A.fuerza * K);
      // LOS BRILLOS, BLANCOS (8/10, el autor: "los brillos deberian ser quiza blancos"): el aluminio
      // devuelve la luz blanca, no del color del cielo — los destellos del avion son del sol; los de
      // las chapitas, CHAPITAS.BRILLO_NUCLEO / BRILLO_HALO
      const [n0, n1, n2] = CHAPITAS.BRILLO_NUCLEO, [h0, h1, h2] = CHAPITAS.BRILLO_HALO;
      // el destello de la chapa (nucleo + halo, latiendo) y su luz derramada, en (x, y)
      // `derrama`: si ademas suma su LUZ DERRAMADA (render/brillo.js). Cada tira destella COMO LA CHAPA
      // DEL AVION —su destello propio, sin halo grande (autor, 8/10: "dejar ver las chapitas brillantes
      // como la chapa del avion")—; el halo lo ponen solo uno de cada seis tubos, todavia cerrados: con
      // las 150 a la vez, la luz sumada tapaba el avion y las mismas chapitas
      const destella = (x, y, r, a, derrama = true) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(${n0},${n1},${n2},${a})`);
        g.addColorStop(0.45, `rgba(${h0},${h1},${h2},${a * 0.5})`);
        g.addColorStop(1, `rgba(${h0},${h1},${h2},0)`);
        ctx.globalAlpha = 1; ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
        if (derrama) luz(ctx, x, y, r * 2.2, CHAPITAS.BRILLO_HALO, a * 0.5);
      };
      const raya = (s, L, ang, col, wid) => {
        ctx.strokeStyle = col; ctx.lineWidth = wid;
        ctx.beginPath();
        ctx.moveTo(s.x - Math.cos(ang) * L / 2, s.y - Math.sin(ang) * L / 2);
        ctx.lineTo(s.x + Math.cos(ang) * L / 2, s.y + Math.sin(ang) * L / 2);
        ctx.stroke();
      };
      const pulso = i => 0.7 + 0.3 * Math.sin(run.t * D.pulso + i * 1.7);
      // lo que ya paso al lado de la camara se apaga: pegado al lente, la perspectiva lo haria un palo
      const cerca = z => Math.max(0, Math.min(1, (z - 3) / 5));
      for (const n of chapitasSys.nubesEnElAire()) {
        const t = n.t, a0 = Math.min(1, n.vida);
        if (a0 <= 0) continue;
        // DONDE ESTA CADA TUBO: salio escupido y el aire lo frena hasta que revienta (TUBO_ABRE)
        const tv = Math.min(t, CHAPITAS.TUBO_ABRE), sale = CHAPITAS.TUBO_SALE * CHAPITAS.NUBE * tv * (1 - tv / (2 * CHAPITAS.TUBO_ABRE + 0.3));
        const tubo = q => ({ x: n.x + q.vx * sale, y: n.y + q.vy * sale, z: n.z + q.vz * sale });
        if (t < CHAPITAS.TUBO_ABRE) {
          // LOS TUBOS, todavia cerrados: 16 cm de chapa que giran y agarran la luz
          n.tubos.forEach((q, j) => {
            const p = tubo(q);
            if (p.z < 3) return;
            const s = proj(p.x, p.y, p.z), ang = q.a + q.w * t, cara = Math.abs(Math.cos(ang * 2 + j));
            ctx.globalAlpha = a0 * cerca(p.z);
            // EL TUBO HORNEADO (render/chafita.js, la hoja de Blender), tumbandose; sin la hoja, la raya
            const L = Math.max(2, s.k * CHAPITAS.TUBO_M), tumba = Math.abs(Math.sin(q.a * 1.3 + q.w * 0.6 * t));
            if (!chafita.dibujar(tumba, ang, s.x, s.y, L))
              raya(s, L, ang, cara > 0.6 && A.filo ? A.filo : '#c9d6dd', Math.max(1, s.k * 0.04));
            if (cara > CHAPITAS.DESTELLA && fz > 0 && D.alfa > 0)
              destella(s.x, s.y, CHAPITAS.DESTELLO_R * D.radio, Math.min(1, D.alfa * K * Math.min(1, A.fuerza * 1.4) * pulso(j)) * a0 * cerca(p.z), j % 6 === 0);
          });
          continue;
        }
        // …REVENTADOS: cada tubo abre su nubecita de tiras, que se abre, gira y cae
        const te = t - CHAPITAS.TUBO_ABRE, abre = (0.35 + te * 1.6) * CHAPITAS.NUBE;
        // …Y LA BENGALA DEL CARTUCHO (8/10: "un cartucho de chafitas tenia 30 chafitas y UNA bengala
        // dentro"): una sola por carga, colgada de su paracaidas debajo de la nube —donde la pone el
        // sistema, que es tambien donde revienta el misil de calor— dejando un hilo de humo. Primero el
        // humo (queda detras), despues la bengala.
        const B = CHAPITAS.BENGALA, bg = n.bengala;
        // (el ritmo con el reloj de la nube, no por cuadro: a 120 fps no larga el doble de humo; y cada
        // bocanada guarda su lugar RELATIVO a la nube, asi viaja con ella)
        n.humos = n.humos || [];
        if (bg && t - (n.humoUlt === undefined ? -9 : n.humoUlt) >= B.HUMO_CADA && n.vida > 0.5) {
          n.humoUlt = t;
          n.humos.push({ x: bg.x, y: bg.y + 0.05, dz: bg.z - n.z, t, f: n.humos.length });
        }
        n.humos = n.humos.filter(h => t - h.t < B.HUMO_VIDA);
        for (const h of n.humos) {
          const zz = n.z + h.dz;
          if (zz < 3) continue;
          const s = proj(h.x, h.y + (t - h.t) * 0.4, zz), u = (t - h.t) / B.HUMO_VIDA;
          ctx.globalAlpha = 0.5 * (1 - u) * a0 * cerca(zz);
          humoHorneado(s.x, s.y, Math.max(2, s.k * (0.15 + u * 0.45)), h.f, 'gris');
        }
        if (bg && bg.z >= 3 && bg.z < 9999) {
          const s = proj(bg.x, bg.y, bg.z), late = 0.75 + 0.25 * Math.sin(run.t * 31);
          ctx.globalAlpha = a0 * cerca(bg.z);
          if (!chafita.dibujarBengala(Math.floor(run.t * 12), s.x, s.y, s.k * B.ALTO * 32 / 22)) px(s.x - 1, s.y - 1, 2, 2, '#fff7dc');
          // SU LUZ, COMO LA TURBINA DEL AVION (autor, 8/10: "brilla demasiado y no deja ver las chapitas:
          // el halo de luz con transparencia del 20 o 30% maximo, y mas en el centro, como la turbina,
          // un fueguito"). El HALO, sin borde y a lo sumo B.HALO_A; adentro EL FUEGUITO, de un tercio
          // del radio, amarillo que se va a naranja (render/plane.js, el fondo de la turbina). La luz
          // derramada, con el mismo tope: lo que tiene que brillar alrededor son las chapitas.
          const k = late * a0 * cerca(bg.z), R = Math.max(4, s.k * B.LUZ) * late;
          ctx.globalAlpha = 1;
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, R);
          g.addColorStop(0, `rgba(255,170,90,${B.HALO_A * k})`);
          g.addColorStop(0.45, `rgba(224,110,36,${B.HALO_A * 0.6 * k})`);
          g.addColorStop(1, 'rgba(180,70,22,0)');
          ctx.fillStyle = g; ctx.fillRect(s.x - R, s.y - R, R * 2, R * 2);
          const r2 = R * 0.34, g2 = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r2);
          g2.addColorStop(0, `rgba(255,240,150,${0.75 * k})`);
          g2.addColorStop(0.5, `rgba(255,180,60,${0.5 * k})`);
          g2.addColorStop(1, 'rgba(240,120,30,0)');
          ctx.fillStyle = g2; ctx.fillRect(s.x - r2, s.y - r2, r2 * 2, r2 * 2);
          luz(ctx, s.x, s.y, R * 1.6, [255, 170, 90], B.LUZ_A * k);
          luzNoche(ctx, s.x, s.y, R * 1.6, [255, 170, 90], B.NOCHE_A * k);
        }
        n.tiras.forEach((q, i) => {
          const c = tubo(n.tubos[q.tubo]);
          const z = c.z + q.dz * abre;
          if (z < 3) return;
          const s = proj(c.x + q.dx * abre, c.y + q.dy * abre - q.cae * te * te, z);
          const ang = q.a + q.w * te, cara = Math.abs(Math.cos(ang * 2 + i));
          ctx.globalAlpha = a0 * cerca(z);
          // LA CINTA HORNEADA (render/chafita.js: aluminio arrugado, la foto del autor); sin la hoja, la raya
          const L = Math.max(CHAPITAS.TIRA_MIN_PX, s.k * CHAPITAS.LARGO);
          if (!chafita.dibujarTira(i, Math.abs(Math.sin(q.a * 0.9 + q.w * 0.5 * te)), ang, s.x, s.y, L))
            raya(s, L, ang, cara > 0.6 && A.filo ? A.filo : cara > 0.3 ? '#c9d6dd' : '#8fa3ae', Math.max(1, s.k * 0.07));
          if (cara < CHAPITAS.DESTELLA || !(fz > 0) || !(D.alfa > 0)) return;
          const p = pulso(i);
          destella(s.x, s.y, CHAPITAS.DESTELLO_R * D.radio * p,
            Math.min(1, D.alfa * K * Math.min(1, A.fuerza * 1.4) * p) * a0 * cerca(z) * (cara - CHAPITAS.DESTELLA) / (1 - CHAPITAS.DESTELLA), false);
        });
      }
      ctx.globalAlpha = 1;
    }

    // ---------- EL SECUNDARIO (9/10, el autor: "1 tanque, 2 bomba, 3 chafitas", o la ruedita) ----------
    // [Z] suelta lo elegido (core/input.js); el estante del HUD lo marca con su fila. El orden es el del
    // estante: arriba el par de ala (tanques), al medio la bomba, abajo las chafitas.
    // LAS CHAFITAS NO SON SECUNDARIO (18/11, el autor: "arma primaria la metralleta, secundaria las bombas, y elemento
    // de APOYO las chafitas, que se lanzan con su tecla especial"): el estante rota entre tanques y bomba; las chafitas
    // salen siempre con [H] / ◯ (chapitasAccion), se combinan con piruetas y se dibujan aparte en el estante.
    // EL EXOCET ES UN SECUNDARIO (23/11, el autor: "el arma secundaria esta FIJA en el exocet con el dibujo del exocet y se
    // lanza igual que la bomba… la mira con la forma de lanzar depende del arma secundaria que tenga seleccionada"): con el
    // misil colgado entra a la rueda; la MIRA (recta celeste o la caida de la bomba) y lo que hace soltar salen de lo ELEGIDO.
    // Con el Exocet como UNICA arma esta FIJO (`run.secFija`): la flechita del estante va en azul y la rueda no cambia nada
    // (los tanques se sueltan igual con su tecla).
    // SIN ELEGIR (7/12, el autor: "Al selector de bombas agregarle una opcion para no tener seleccionado nada para no tirar sin
    // querer las cargas… es literal no hay flechita"): un paso mas de la rueda donde la flecha no señala nada y arriba no
    // hay rotulo; con eso [Z] / RB / R3 / la mira no sueltan nada (flight.js). Los
    // tanques con su tecla propia y las chafitas con la suya siguen saliendo: esas se aprietan a proposito
    const SECUNDARIOS = ['tanque', 'bomba', 'exocet', 'nada'];
    const exocetCargado = () => !!(cargaDe(cfg.carga) || {}).exocet;
    /** Si el avion TIENE ese secundario ahora (la ruedita saltea los que no). */
    const tieneSecundario = k => (k === 'tanque' ? naftaSys.hayTanque() && !!proximoPilon(run.tanque)
      : k === 'chafitas' ? run.chapitasMax > 0 && run.chapitas > 0
        : k === 'exocet' ? exocetCargado()
          : k === 'bomba' ? !run.soloExocet && !run.sinBombas : true);
    /** ¿Se apunta / suelta el Exocet? (el elegido, y colgado) */
    const exocetElegido = () => run.secundaria === 'exocet' && exocetCargado();
    function elegirSecundaria(k) {
      if (!k) return;
      if (run.secFija && k !== run.secundaria) { beep(200, 0.06, 'square', 0.035); return; }   // FIJO: no se cambia
      run.secundaria = k;
      // con lo que tiene suena alto; elegir algo vacio igual queda marcado, pero suena apagado
      beep(tieneSecundario(k) ? 700 : 260, 0.05, 'square', 0.035);
    }
    // LA RUEDA DEL SECUNDARIO (8/12, core/input.js: ▲ mantenido + stick der.): las opciones que el avion tiene, en circulo
    // desde arriba en el sentido del reloj; el stick señala la mas cercana a su angulo y al soltar ▲ queda esa
    let rueda = null;   // { sel } mientras esta abierta
    const ruedaOpciones = () => SECUNDARIOS.filter(k => k === 'nada' || tieneSecundario(k));
    function ruedaSec(on, x = 0, y = 0, cancela = false) {
      if (!on) {
        if (rueda && !cancela && rueda.sel !== run.secundaria) elegirSecundaria(rueda.sel);
        rueda = null; return;
      }
      if (run.secFija) { if (!rueda) beep(200, 0.06, 'square', 0.035); rueda = rueda || { sel: run.secundaria, fija: true }; return; }
      const ops = ruedaOpciones();
      if (!rueda) { rueda = { sel: ops.includes(run.secundaria) ? run.secundaria : ops[0] }; beep(520, 0.04, 'square', 0.03); }
      if (Math.hypot(x, y) > 0.5) {
        const ang = Math.atan2(y, x), n = ops.length;
        let mejor = rueda.sel, dMin = 9;
        ops.forEach((k, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; const d = Math.abs(Math.atan2(Math.sin(ang - a), Math.cos(ang - a))); if (d < dMin) { dMin = d; mejor = k; } });
        if (mejor !== rueda.sel) { rueda.sel = mejor; beep(tieneSecundario(mejor) || mejor === 'nada' ? 760 : 260, 0.035, 'square', 0.03); }
      }
      rueda.x = x; rueda.y = y;
    }
    /** Lo que dibuja el HUD (render/hud.js drawRuedaSec): cada opcion con su nombre e icono, la señalada y el stick. */
    function ruedaHud() {
      if (!rueda || S.state !== 'play') return null;
      const nomB = b => b === 'mk17' ? 'MK17' : b === 'snakeye' ? 'MK82' : b === 'brp' ? 'BRP' : T('estanteBomba');
      const ops = rueda.fija ? [run.secundaria] : ruedaOpciones();
      return { sel: rueda.sel, x: rueda.x || 0, y: rueda.y || 0, fija: !!rueda.fija,
        ops: ops.map(k => ({ k, nombre: k === 'tanque' ? T('estanteTanques') : k === 'exocet' ? 'EXOCET' : k === 'nada' ? T('ruedaNada') : nomB(islas.activa() ? 'mk17' : blancoSys.estado().bomba),
          n: k === 'bomba' ? run.msl : k === 'exocet' ? (run.exoGastado ? 0 : 1) : k === 'tanque' ? (run.tanque ? (run.tanque.pilones || []).length : 2) : null })) };
    }
    function secundariaPaso(dir) {
      if (run.secFija) { beep(200, 0.06, 'square', 0.035); return; }
      const i0 = SECUNDARIOS.indexOf(run.secundaria);
      for (let d = 1; d <= SECUNDARIOS.length; d++) {
        const k = SECUNDARIOS[(i0 + dir * d + SECUNDARIOS.length * 3) % SECUNDARIOS.length];
        if (tieneSecundario(k)) { elegirSecundaria(k); return; }
      }
    }

    /** LAS CHAPITAS (tecla H / ◯ en vuelo; CHAPITAS en data/tuning.js, systems/chapitas.js). El chaff
     *  de la maquina de fideos: abre el freno —se pierde velocidad, el precio de MEJORAS_PICHON §1—,
     *  deja una nube de aluminio que se lleva a los misiles de radar que vienen, y si te estaban
     *  viendo, bajar del radar enseguida borra las alarmas (el orquestador lo cierra en update). */
    const CHAF_ATRAS = 4;   // a cuantas unidades detras del avion (hacia la camara) revienta el cartucho
    function chapitasAccion() {
      if (S.state !== 'play' || cfg.devcam) return;
      const visto = run.detection > 0.001 || run.estrellas > 0 || run.radarVisto;
      // un avion SIN chafitas (en campaña, antes de ganar la carta): la tecla no existe todavia
      if (!(run.chapitasMax > 0)) { beep(150, 0.06, 'square', 0.03); return; }
      if (!alcanza('chapitas')) return;   // USAR CUESTA (16/10)
      const r = chapitasSys.soltar(plane.x, plane.y, PZ, visto);
      if (!r) { beep(150, 0.09, 'square', 0.05); cartel(T('chapitas_nada'), P.dim); return; }
      cobrar('chapitas'); vibraSuelta('chafitas');
      run.spd = Math.max(34, run.spd * (1 - CHAPITAS.FRENO));          // el freno abierto
      // EL CARTUCHO: sale expulsado hacia atras con un golpe de polvora — un soplo gris de la cola, y
      // recien ahi el viento abre la nube (lo que trajo el autor el 8/10; ver PREGUNTAS_HISTORICAS)
      { const sc = proj(plane.x, plane.y - 0.4, PZ - 0.5);
        for (let i = 0; i < 14; i++) { const an = Math.random() * 6.283, v = 20 + Math.random() * 50;
          parts.push({ x: sc.x, y: sc.y, vx: Math.cos(an) * v, vy: Math.sin(an) * v * 0.6 + 10, life: 0.35 + Math.random() * 0.3,
            c: Math.random() < 0.5 ? '#9aa4a8' : '#d9dfe2', r: Math.max(1, sc.k * 0.25) }); } }
      // (27/11, el autor: "el chaff cuando se lanza debe hacer una explosion fisica y sonido igual que cuando explota el
      // misil o el avion, pero detras del avion a unos metros"; "hoy hace ruido de arena o gas"): la bola de fuego y las
      // chispas de explodeAt unos metros atras y abajo, con la explosion pesada de verdad en vez de los dos pitidos
      explodeAt(plane.x, plane.y - 0.4, PZ - CHAF_ATRAS, false, true, true);
      // la bola PIXEL del derribo (crashFX), mas chica: la que revienta con huecos, no la hoja frontal que taparia el avion
      obstacles.push({ type: 'airboom', pix: true, x: plane.x, y: plane.y - 0.4, z: PZ - CHAF_ATRAS, boomT: 0, scale: 0.4, done: true, vz: 0, vy2: 0, ph: Math.random() * 6 });
      sfxOne('exHeavy', 0.7, true); setTimeout(() => sfxOne('exHeavyDist', 0.5, true), 250);
      run.shake = Math.max(run.shake, 2.5);
      cartel(T('chapitas_fuera'), P.accent, r.length ? T('chapitas_toman', { n: r.length })
        : visto ? T('chapitas_baja') : T('chapitas_quedan', { n: run.chapitas }));
    }

    /** Las señales de LA CHANCHA vueltas cosas que se ven y se oyen. Vive en el orquestador —y no
     *  en el sistema— por la misma regla que el MOMENTUM: el sistema decide, el juego lo cuenta. */
    // LA RADIO DEL PODER RASANTE (RF-05). Una linea al activar, ROTANDO — es la doctrina del
    // escuadron gritada, y uno de los cinco elementos de identidad del §7: es lo que hace que este
    // poder sea de ESTE juego y no una camara baja cualquiera.
    //
    // La rotacion es por USO y no al azar: la primera vez que lo activas escuchas la regla (la de
    // Puma), y recien despues los gritos. Un sorteo podria darte tres veces la misma en la primera
    // corrida, que es justo cuando cada linea todavia tiene algo que decir.
    const RAS_CALLS = ['rasante_call_1', 'rasante_call_2', 'rasante_call_3'];
    let rasCall = 0;
    // LA LECCION DEL SAPITO: la PRIMERA activacion de cada perfil, una vez y nunca mas. Es el
    // prologo hecho poder — la frase con la que el juego explico por que se vuela abajo. Se guarda
    // en localStorage porque el spec dice "de cada perfil": tiene que sobrevivir a la partida.
    const RAS_LECCION_KEY = 'rasante_leccion_sapito';
    function rasanteRadio() {
      const k = RAS_CALLS[rasCall % RAS_CALLS.length];
      rasCall++;
      // EL INDICATIVO DEL QUE VUELA AHORA: el grito del numeral te nombra a VOS, y con el relevo
      // eso cambia. Sale del mismo lugar que lo usa la PASADA — squad es quien sabe quien va.
      radioCh(k, { n: squad.pilotName(alMando(run)) });
      let vista = false;
      try { vista = localStorage.getItem(RAS_LECCION_KEY) === '1'; } catch (e) { }
      // (LA LECCION se fue del cartel, 28/9: "la leccion de rasante no va ahi". Queda la marca de
      // vista por si vuelve en otra forma.)
      if (!vista) { try { localStorage.setItem(RAS_LECCION_KEY, '1'); } catch (e) { } }
    }

    // LA CHANCHA DE LA IDA ya te lleno (la que viene sola y espera, ver el bloque del radar en update)
    let chIdaLlena = false;
    let chLlenaT = -1;    // cuando te lleno la de la ida (run.t): la Chancha al rojo suelta el radar unos segundos despues
    let kRojo = 0;        // LA CHANCHA AL ROJO: cuanto cuesta cada km del transito (0 = sin calcular todavia)
    // el relevo en curso viene de un CHOQUE CON EL BUQUE en el cruce: al terminar, re-encare
    let reencareTrasChoque = false;
    let cicloSigueTrasRelevo = false;   // (CICLO: al terminar el relevo, el blanco siguiente en vez del mismo buque)
    /** El toque que suelta la sonda: un FLANCO de izquierda, derecha o abajo (ver chancha.tick). */
    let tironAntes = false;
    function tironSonda() {
      const ahora = inp.l > 0.5 || inp.r > 0.5 || inp.d > 0.5;
      const tiron = ahora && !tironAntes;
      tironAntes = ahora;
      return tiron;
    }
    const CH_AVISO_CADA = 4;   // s entre un aviso de la Chancha y el siguiente (29/11)
    let chAvisoT = -99;
    function chanchaAvisa(key) {
      const ahora = performance.now() / 1000;
      if (ahora - chAvisoT < CH_AVISO_CADA) return;
      chAvisoT = ahora;
      chanchaDice(key);
    }
    function chanchaRadio(sig) {
      // SIN CARTEL (pedido del autor, 12/9): el reloj de la Chancha se pone VERDE y parpadea lento
      // cuando esta lista (ver hud.js, verdeListo). Queda el beep, que es el aviso para el que no
      // estaba mirando el tablero.
      if (sig === 'ready') { beep(660, 0.1, 'square', 0.05, 140); return; }
      if (sig === 'ack') { beep(480, 0.05, 'square', 0.04); chanchaDice('ch_ack'); return; }
      if (sig === 'come') { beep(430, 0.06, 'square', 0.04); chanchaDice('ch_come'); return; }
      if (sig === 'llega') { beep(300, 0.18, 'sawtooth', 0.05, 60); chanchaDice('ch_arriba'); return; }
      // la que espera, cuando subiste: aparece de arriba (el aviso ya lo dio al pedirse)
      if (sig === 'baja') { beep(300, 0.18, 'sawtooth', 0.05, 60); chanchaDice('ch_aca'); return; }
      if (sig === 'conecta') { beep(720, 0.08, 'square', 0.05, 220); chanchaDice('ch_connect'); return; }
      // TRABADO y SUELTO (12/10): el clac de la sonda que entra y el que sale. Sin linea de radio: la
      // de 'conecta' ya hablo, y soltarse lo decidio uno.
      if (sig === 'traba') { beep(980, 0.07, 'square', 0.05, 160); return; }
      // (29/11, el autor: "No te muevas mientras cargás, que se sale la manguera" cada vez que te movés y te desenganchás;
      // "¡Quedate dentro de la zona de recarga!" cada vez que salís de la zona): con enfriamiento, no en cada cuadro
      if (sig === 'suelta') { beep(420, 0.08, 'square', 0.05, -120); chanchaAvisa('ch_quieto'); return; }
      if (sig === 'corta' || sig === 'golpe') {
        // el CHISPAZO: se ve donde estaba la punta de la sonda, no en el medio de la pantalla — SOLO SI TE GOLPEARON
        // (3/12, el autor: "cuando salgo del cuadrado de la Chancha salen particulas como si me hubiese herido"): salirse
        // de la zona es un desenganche, no un daño; queda el clac y la linea de radio
        beep(110, 0.12, 'sawtooth', 0.06, -60);
        if (sig === 'golpe') explodeAt(plane.x, plane.y, PZ, false, true, true);
        if (sig === 'corta') chanchaAvisa('ch_zona'); else chanchaDice('ch_drop');
        return;
      }
      if (sig === 'lleno') { beep(880, 0.14, 'square', 0.05, 180); chanchaDice('ch_full'); return; }
      if (sig === 'upa') { beep(620, 0.12, 'square', 0.05, 90); chanchaDice('ch_upa'); return; }
      if (sig === 'adios') { beep(260, 0.14, 'square', 0.04, -80); chanchaDice('ch_bye'); }
    }
    // transiciones desde la pantalla inicial de modo
    // EL SELECTOR ARRANCA SIEMPRE EN EL SKYHAWK (23/11, el autor: "arranca con el SKYHAWK excepto en el sobrevuelo de las
    // islas, y siempre se reinicia — no queda el ultimo avion puesto"): cada modo suelto entra con CAMPAIGN_PLANE
    function goSurvival() { gameMode = 'survival'; selPlane = CAMPAIGN_PLANE; selProx = -1; setState('menu'); beep(600, 0.08, 'square', 0.05); }
    // PERSECUCION (PLAN_HARRIERS_PERSECUCION §4, N2): pasillo INFINITO como POR LA PATRIA, pero
    // volando de numeral. El lider lo arma reset(), que es donde ya se decide todo lo de la corrida.
    function goPersec() { gameMode = 'persec'; selPlane = CAMPAIGN_PLANE; selProx = -1; setState('menu'); beep(600, 0.08, 'square', 0.05); }
    // CICLO DE MUERTE: las mismas misiones de la campaña, una al azar, sin el guion largo
    function goCycle() { gameMode = 'cycle'; selPlane = CAMPAIGN_PLANE; selProx = -1; randomMission(); setState('menu'); beep(600, 0.08, 'square', 0.05); }
    // el ARENA y el CICLO solo juegan misiones CON buque: las de distancia no tienen climax.
    // `arenaShip` persiste de sesiones viejas, asi que se sanea al entrar.
    function shipMissionAt(i) { return SHIP_MISSIONS.includes(i) ? i : SHIP_MISSIONS[0]; }
    function randomShipMission() { return SHIP_MISSIONS[Math.floor(Math.random() * SHIP_MISSIONS.length)]; }
    // MINUTOS SAGRADOS: SOLO la batalla contra el buque, en su zona — el modo NO tiene camino.
    // Pasa por el menu (avion + [M], donde se elige el BUQUE) y al arrancar salta DERECHO al
    // asalto. Es un modo propio: nunca encadena a CICLO DE MUERTE ni al despegue.
    function goArena() { gameMode = 'arena'; cfg.arenaShip = shipMissionAt(cfg.arenaShip); loadLevel(cfg.arenaShip); setState('menu'); beep(600, 0.08, 'square', 0.05); }
    /** Arranca UNA batalla de MINUTOS SAGRADOS. Como el vuelo no se juega, `run.dist` nace EN el
     *  objetivo y se entra al asalto directo.
     *  `nextShip` sortea otro buque — es la SIGUIENTE batalla (el modo son batallas aleatorias);
     *  sin el se repite el mismo, que es lo que corresponde al REINTENTAR la que perdiste. */
    function startArenaBattle(nextShip) {
      if (nextShip) { cfg.arenaShip = randomShipMission(); loadLevel(cfg.arenaShip, true); }
      reset(); setRunObjective(true);
      run.dist = objectiveDist;
      arena.enter(); sfxOne('lv1');
    }
    // PASADAS MORTALES: el otro climax (docs/sistemas/SPEC_MODO_PASADA.md) jugado como lo que es —
    // UNA CORRIDA DE ATAQUE, no una zona. Y por eso NO se parece a MINUTOS SAGRADOS, que te suelta
    // adentro del ring: acá el modo es la aproximación y su desenlace.
    function goPasadas() { gameMode = 'pasadas'; cfg.arenaShip = shipMissionAt(cfg.arenaShip); loadLevel(cfg.arenaShip); setState('menu'); beep(600, 0.08, 'square', 0.05); }
    /** Arranca UNA corrida suelta: YA VOLANDO, con el buque asomando en el horizonte, y el ultimo
     *  tramo de mar por delante. Tres decisiones y las tres son el modo:
     *
     *  · se arranca en `BARGE_T0` del camino — el punto EXACTO donde el buque se materializa en el
     *    horizonte (render/world.js). Lo primero que ves es el blanco, lejos;
     *  · se arranca EN EL AIRE y con velocidad de crucero: no hay pista ni cuenta regresiva, venis
     *    entrando (reintentar una corrida no puede costar tres segundos de carreteo);
     *  · NO se entra a la pasada a mano. Entra el vuelo al llegar al objetivo, como en una mision
     *    de verdad — asi cada intento pasa por la transicion sin corte, que es la mitad del modo. */
    function startPasadaBattle(nextShip) {
      if (nextShip) { cfg.arenaShip = randomShipMission(); loadLevel(cfg.arenaShip, true); }
      reset(); setRunObjective(true);
      run.dist = objectiveDist * world.BARGE_T0;
      plane.y = AIR_START_Y; run.gear = 0;
      run.spd = 62;                      // la velocidad con la que el despegue entrega el avion
      setState('play'); sfxOne('lv1');
    }
    // arranca una SECUENCIA del guion por su clave ('storyM1', 'epiM4'…).
    //
    // PRIMERO data/story.js, que es la fuente de verdad: ahi cada escena trae junto su texto, su
    // placa, la cara de cada hablante y su hold. El adaptador del guion viejo (PANTALLAS con
    // {title, paras} en data/strings.js) queda de RESPALDO y no de camino principal: sigue vivo
    // para que una clave que todavia no se haya mudado no rompa la campaña, y para que
    // `seqFromScreens` siga probado. Cuando no quede ninguna, se va con el.
    function initStory(key) {
      const ids = SECUENCIAS[key];
      // las escenas del LIBRO DE VUELO viven en su propio archivo (data/libro_vuelo.js) y son de a una
      const escenas = LIBRO_SCENES[key] ? [LIBRO_SCENES[key]]
                    : ids ? ids.map(id => SCENES[id]).filter(Boolean)
                          : seqFromScreens(L()[key] || STRINGS.es[key] || [], key);
      dialogue.startSeq(txEscenas(escenas), getLang());
    }
    /** Un cuadro del motor de historia. Devuelve la señal de pressDialogue() ('complete', 'next',
     *  'scene', 'end') o null; QUIEN DECIDE A DONDE IR es el que llama, no el motor. */
    function stepStory(dt) {
      const before = dlg.typed, palAntes = dialogue.palabrasVisibles(), scAntes = dialogue.scene();
      const auto = dialogue.stepDialogue(dt);
      // LA TARJETA DE MISION SUENA DISTINTO (autor, 16/10): un beep al azar por PALABRA del titulo y
      // la tecla de verdad (short_key) por cada letra de abajo, sobre el zumbido de la pantalla.
      // Sin samples (build web) cae al tic sintetizado de siempre.
      const enTarjeta = scAntes && scAntes.tipo === 'TARJETA';
      if (enTarjeta && dialogue.scene() === scAntes && dialogue.palabrasVisibles() > palAntes) sfxOne('tituloBeep');
      // tick de maquina de escribir: uno por caracter nuevo (el tic por personaje es F6)
      // UNA TECLA CADA TRES LETRAS (autor, 16/10: "estan demasiado seguidas"; primero de a dos, despues
      // "cada 3 letras a ver"): a 15 letras por segundo la tecla sonaba como una rafaga; de a tres queda
      // en 5 por segundo. La que no suena tampoco cae al tic.
      const TECLA_CADA = 3;
      if (dlg.typed > before && !isMuted()) {
        if (enTarjeta) { if (dlg.typed % TECLA_CADA === 1 && !sfxOne('tecla')) beep(1300 + Math.random() * 1100, 0.014, 'square', 0.013); }
        else beep(1300 + Math.random() * 1100, 0.014, 'square', 0.013);
      }
      // gracia de 0.4 s AL EMPEZAR LA SECUENCIA: la tecla que confirmo CAMPAÑA en el menu no debe
      // saltear el tipeo de la primera linea. Despues el reloj de la secuencia ya la dejo atras.
      // VOLVER ATRAS gana sobre avanzar: la flecha izquierda tambien prende `anyPress`, asi que
      // si no se atendiera primero el mismo evento haria las dos cosas y la tecla no serviria.
      if (flags.backReq) {
        flags.backReq = false; flags.anyPress = false;
        if (dialogue.backDialogue()) beep(380, 0.05, 'square', 0.035);
        return null;
      }
      if (!auto && !(flags.anyPress && dlg.seqT > 0.4)) return null;
      const r = auto ? dialogue.advance() : dialogue.pressDialogue();
      // null = el toque se IGNORO porque corre un `hold`: el silencio no se saltea (RF-07)
      if (r && r !== 'end') beep(500, 0.05, 'square', 0.04);
      return r;
    }

    // ---------- LAS CHARLAS EN VUELO (SPEC_CHARLAS_VUELO) ----------
    // El motor de lineas es EL MISMO de la historia (core/dialogue.js) — el spec pide reusarlo, no
    // reformarlo. Lo unico distinto es quien aprieta: en tierra el jugador, en vuelo el reloj.
    let charlaFin = false;      // el guion de la charla se termino (lo consume charla.tick)
    let autoDeCharla = false;   // el auto-avance lo prendimos NOSOTROS y hay que devolverlo

    /** Un cuadro del dialogo de una charla. Solo corre en la fase 'activa'.
     *
     *  NO PASA POR `stepStory`, y es a proposito: aquella funcion atiende teclas —completar el
     *  tipeo, volver atras, la gracia anti-salteo— y en vuelo NADA DE ESO EXISTE (§6.2: el auto es
     *  el modo, las manos estan volando). Compartir la funcion habria significado meterle un `if`
     *  a cada una de esas ramas; compartir el MOTOR, que es lo que el spec pide, es esto. */
    function stepCharla(dt) {
      if (!charla.hablando()) {
        // devolver el auto-avance apagado importa mas de lo que parece: si una charla se corta de
        // golpe (muerte, relevo) y `dlg.auto` quedara prendido, el guion de la SIGUIENTE pantalla
        // de historia se avanzaria solo — y el sintoma aparece dos pantallas mas tarde, lejos de
        // la causa.
        if (autoDeCharla) { dlg.auto = false; autoDeCharla = false; }
        return;
      }
      if (!autoDeCharla) { dlg.auto = true; autoDeCharla = true; }
      // …Y LO DICHO QUEDA ANOTADO. Pedido del autor: "una vez pasado el texto conviene tenerlo en
      // algun box historico". El historial ya existe —es el que alimenta el modo PANEL de la radio
      // (OPCIONES → RADIO: PANEL, las ultimas cuatro lineas como un chat)—, pero solo lo llenaba
      // `decir()`, o sea las radios. Las charlas pasaban y no dejaban rastro.
      // Se anota AL ENTRAR a cada linea, no al terminarla: asi lo que se lee en el panel es lo
      // mismo que se esta escuchando, y no va un renglon atrasado.
      const liAntes = dlg.li, siAntes = dlg.si;
      if (dialogue.stepDialogue(dt) === 'auto' && dialogue.advance() === 'end') charlaFin = true;
      if (dlg.li !== liAntes || dlg.si !== siAntes) anotarCharla();
    }

    /** LA TECLA EN UNA CHARLA EN VUELO (autor, 4/10). Las charlas frenan el mundo y avanzaban solas,
     *  con el reloj; ahora tambien con la mano, como la historia: el primer toque completa el tipeo y
     *  el segundo pasa a la linea siguiente (`pressDialogue`). El auto-avance sigue: si nadie toca,
     *  la charla se dice sola igual que antes. Devuelve true si la tecla fue de la charla. */
    function charlaTecla() {
      if (!charla.hablando() || dlgPausa || dlg.seqT < 0.3) return charla.hablando();
      const li0 = dlg.li, si0 = dlg.si;
      const r = dialogue.pressDialogue();
      if (r === 'end') charlaFin = true;
      if (r) beep(500, 0.05, 'square', 0.04);
      if (r !== 'end' && (dlg.li !== li0 || dlg.si !== si0)) anotarCharla();   // la linea nueva, al historial
      return true;
    }

    /** UN CUADRO DE LA CHARLA EN VUELO: el motor de dialogo y la maquina de fases, en ese orden.
     *  Salio de frame() a una funcion porque ahora lo llaman DOS caminos —el vuelo normal, con el
     *  dt del MUNDO, y la CONGELADA de abajo, con el reloj de PARED— y dos copias de esta lista de
     *  condiciones era pedir que el dia de mañana se separen.
     *
     *  Va en TODOS los estados y no solo en 'play': correrla solo ahi la dejaria colgada en
     *  'activa' al morir, y es justamente el `inPlay` en false lo que la corta (RF-06). */
    function pasoCharla(cdt) {
      stepCharla(cdt);
      const cv = charla.tick(cdt, {
        inPlay: S.state === 'play' && !cfg.devcam,
        // EL CORREDOR VACIO: lo que decide el drenaje. Se mira lo que HAY, no lo que se sembro —
        // la charla no borra nada, espera a que pase (RF-01).
        limpia: obstacles.length === 0 && soldiers.length === 0 && missiles.length === 0,
        // LO QUE LA CHARLA ESPERA (§6.3). No es lo mismo que "queda algo sembrado": un Harrier en
        // la cola, una ola viva o la niebla ciega no se drenan con el tiempo, asi que estas tres
        // no tienen tope — la charla espera lo que haga falta. Hablar mientras algo de eso pasa no
        // es una escena, es una distraccion.
        amenaza: caza.active() || inBank() || obstacles.some(o => o.type === 'ola'),
        dlgFin: charlaFin,
      });
      if (cv.sig === 'arranca') {
        // EL MOTOR DE SIEMPRE, con la escena que pidio el tramo. `startSeq` deja `dlg` listo; el
        // auto-avance lo prende `stepCharla` en el cuadro siguiente.
        charlaFin = false;
        dialogue.startSeq(txEscenas([SCENES[charla.escena()]]), getLang());
      }
      if (cv.sig === 'fin') charlaFin = false;
    }

    /** Anota en el HISTORIAL de la radio la linea de charla que esta sonando. Es el mismo log que
     *  mira el modo PANEL, asi que una conversacion en vuelo se puede releer igual que un aviso.
     *
     *  Se usa `apuntar` y no `decir` a proposito: `decir` ademas ENCIENDE la caja de radio, y una
     *  charla que dispare el toast de radio en cada linea seria la misma frase dos veces en
     *  pantalla, en dos cajas distintas. */
    /** QUE DICE CONDOR AL SUBIR UNA ESTRELLA. Es una TABLA indexada por nivel y no una cadena de
     *  `if`: la convencion de la casa vale tambien para el texto, y asi agregar un nivel es
     *  agregar un renglon. El indice 0 no existe (subir nunca lleva a cero). */
    const EST_LINEA = [null, 'est_sube1', 'est_sube2', 'est_sube3', 'est_sube4'];
    const estrellaLinea = n => EST_LINEA[Math.max(1, Math.min(EST_LINEA.length - 1, n))];

    function anotarCharla() {
      const ln = dialogue.line();
      if (!ln) return;
      apuntarRadio(ln.personaje || null, ln.cara || null, dialogue.txtOf(ln));
    }

    function startCampaign() {
      libro = null;
      islas.activar(false); S.test = false;   // (las islas que hubieran quedado prendidas no son de la campaña)
      gameMode = 'campaign'; curCampaign = 0; selPlane = CAMPAIGN_PLANE; selProx = -1;
      pichon = [];                       // campaña nueva: el banco del Pichon arranca vacio
      resetDesgaste();                   // ...y celula nueva: sin parches (G-04)
      loadLevel(0); reset();
      setRunObjective(); setState(enterMission());
    }
    /** DESPUES DEL RECUENTO. En campaña va primero EL BANCO DEL PICHON y despues el epilogo, que
     *  es donde esta la carta de Mateo.
     *
     *  POR QUE ESTE ORDEN. Antes la mejora llegaba al final de todo el epilogo — despues del
     *  cuaderno, de la placa historica y de la carta — y para entonces la recompensa de la mision
     *  que acababa de terminar ya no se sentia como recompensa. Ahora se cobra caliente, y la carta
     *  queda de cierre, que es lo que es.
     *
     *  CUANTAS ofrece cada mision lo dice `ofertaTrasMision` (data/upgrades.js): el tutorial no
     *  entrega nada, la segunda sirve UNA sin elegir, y de la tercera en adelante son dos a elegir.
     *  La regla vive en data y no aca para que el selector de misiones la derive en vez de repetirla. */
    function trasResultados() {
      if (gameMode === 'campaign' && !S.test) {
        const nOferta = curLevel + 1 < MISSIONS.length ? ofertaTrasMision(curLevel) : 0;
        upgOffer = nOferta ? nextUpgrades(pichon, nOferta, curLevel) : [];   // (curLevel: las cartas con fecha)
        if (upgOffer.length) { upgSel = 0; upgT = 0; setState('upgrade'); return; }
      }
      irAlEpilogo();
    }
    /** El epilogo de la mision que se acaba de volar. */
    function irAlEpilogo() {
      // EL TUTORIAL no cuenta nada al final: la etapa queda tildada y se vuelve a su menu
      if (libro && libro.tut) { libro.desde = 0; libro.hundio = false; marcarEtapa(libro.k); if (tutorialHecho(TUTORIAL_ETAPAS.length)) albumDescubrir('cabina_a4'); pedirReintento(reintentarLibro, volverAlLibro); return; }   // (…con REINTENTAR, 23/11; terminada, se reintenta de cero)
      // EL LIBRO DE VUELO cuenta lo que pasó SIEMPRE, y lo que pasó es de la salida en curso — no
      // depende de que la corrida haya llegado a armar su recuento.
      if (libro && curMission() && curMission().epi) { initStory(curMission().epi); setState('epilogue'); return; }
      const sinEpi = !lastRun || !lastRun.mission || !lastRun.mission.epi;
      // EN LAS HERRAMIENTAS EL RECUENTO ES EL FINAL. Una mision del banco de pruebas no lleva
      // `epi` a proposito (no hay nada que leer), y sin esta guarda caia en `advanceCampaign()`,
      // que al no tener campaña siguiente terminaba mostrando la pantalla de VICTORIA — el final
      // del juego entero por haber volado una prueba. Volver al catalogo es lo mismo que hace el
      // epilogo cuando termina con `S.test` puesto.
      if (sinEpi && S.test) { salirTest(); return; }
      if (sinEpi && (gameMode === 'arena' || gameMode === 'pasadas')) { finSueltoGanado(); return; }
      if (sinEpi) { advanceCampaign(); return; }
      initStory(lastRun.mission.epi); setState('epilogue');
    }
    /** Siguiente mision de campaña (conservando el puntaje acumulado) o victoria si era la ultima. */
    function advanceCampaign() {
      if (curLevel + 1 < MISSIONS.length) {
        misionCumplida();                // una salida mas encima de la celula (G-04)
        const keep = run.score; loadLevel(curLevel + 1); reset(); run.score = keep;
        setRunObjective(); setState(enterMission());
      } else { setState('victory'); levelT = 0; }
    }
    // EL BANCO DEL PICHON: navegacion y eleccion de la mejora ofrecida (estado 'upgrade')
    function upgNav(dir) {
      if (upgOffer.length < 2) return;
      upgSel = (upgSel + dir + upgOffer.length) % upgOffer.length;
      beep(520, 0.05, 'square', 0.04);
    }
    function upgConfirm() {
      const u = upgOffer[upgSel];
      if (!u || upgT < 0.4) return;      // gracia: la tecla que cerro el epilogo no elige sola
      // LAS MEJORAS (S2): el banco es de la CAMPAÑA. En las herramientas el epilogo ya vuelve al
      // catalogo antes de ofrecer nada, asi que esto es el segundo cerrojo de la misma puerta —
      // el que queda puesto si alguien algun dia hace que una prueba pase por el banco.
      if (sinRastro()) { salirTest(); return; }
      pichon.push(u.id);
      albumDescubrir(u.id);
      beep(880, 0.12, 'square', 0.06);
      irAlEpilogo();        // la carta de Mateo va DESPUES del banco (G-09)
    }
    // ---------- EL ALBUM DE MALVINAS (22/11, data/album.js) ----------
    // Lo descubierto vive en localStorage (`ALBUM_KEY`): las cartas al elegirlas, los temas la primera vez que pasan.
    // En las herramientas (sinRastro) no se escribe nada.
    let albumSel = 0, albumCatI = 0;   // la figurita marcada DENTRO de la seccion, y la seccion
    const albumLista = () => ALBUM.filter(e => e.cat === ALBUM_CATS[albumCatI]);
    const albumLeer = k => { try { return new Set(JSON.parse(localStorage.getItem(k)) || []); } catch (e) { return new Set(); } };
    const albumVistos = albumLeer(ALBUM_KEY);
    const albumTodo = new Set(ALBUM.map(e => e.id));   // (TODO ABIERTO, core/dev.js: el album entero a la vista)
    // LAS NUEVAS (22/11, el autor: "cuando agregamos una entrada nueva habria que avisarle"): lo destapado que todavia no
    // se miro en el album. El menu principal las cuenta en la fila ALBUM y cada figurita lleva su marca hasta que el
    // cursor pasa por ella. En vuelo, un tema nuevo sale con cartel; una carta, en el cartel de la eleccion.
    const albumNuevos = albumLeer(ALBUM_KEY + '_nuevos');
    /** LA COLA DE AVISOS de estampita nueva: se muestran de a una, abajo a la derecha (`albumAviso` la que va). */
    const albumAvisos = []; let albumAviso = null;
    const albumGuardar = () => { try { localStorage.setItem(ALBUM_KEY, JSON.stringify([...albumVistos])); localStorage.setItem(ALBUM_KEY + '_nuevos', JSON.stringify([...albumNuevos])); } catch (e) { } };
    /** Destapa `id`. Devuelve true si era nueva. `rapido`: vale tambien en JUEGO RAPIDO (VIENTOS, el SOBREVUELO DE LAS
     *  ISLAS…), que corre con S.test puesto pero es un modo de juego, no una herramienta (las estampitas de fauna, 5/12) */
    function albumDescubrir(id, rapido) {
      if (!id || albumVistos.has(id) || (sinRastro() && !(rapido && testBack === 'quickmenu')) || !ALBUM.some(e => e.id === id)) return false;
      albumVistos.add(id); albumNuevos.add(id); albumGuardar();
      const e = ALBUM.find(x => x.id === id);
      // (23/11, el autor: "las estampitas que aparezcan abajo a la derecha como los logros de Steam"): toda la que se
      // destapa, en la cola del aviso (menus.drawEstampitaAviso); ya no en el cartel del medio
      if (e) albumAvisos.push(e);
      return true;
    }
    /** La figurita marcada ya se miro: deja de ser nueva. */
    function albumMirada() { const e = albumLista()[albumSel]; if (e && albumNuevos.delete(e.id)) albumGuardar(); }
    function albumCat(dir) {
      albumCatI = (albumCatI + dir + ALBUM_CATS.length) % ALBUM_CATS.length; albumSel = 0;
      const k = albumLista().findIndex(e => albumNuevos.has(e.id)); if (k > 0) albumSel = k;
      albumMirada(); beep(560, 0.05, 'square', 0.04);
    }
    // LOS MINUTOS DE VUELO por avion (22/11, el autor: "o juega una cantidad de minutos aceptable"): al juntar
    // ALBUM_AVION_S segundos volando un avion, su figurita se destapa aunque no haya completado una mision
    const albumSeg = (() => { try { return JSON.parse(localStorage.getItem(ALBUM_KEY + '_seg')) || {}; } catch (e) { return {}; } })();
    let albumSegGuardo = 0;
    function albumVolando(dt) {
      const pl = PLANES[selPlane]; if (!pl || sinRastro() || albumVistos.has('avion:' + pl.key)) return;
      albumSeg[pl.key] = (albumSeg[pl.key] || 0) + dt;
      if (albumSeg[pl.key] >= ALBUM_AVION_S) albumDescubrir('avion:' + pl.key);
      if ((albumSegGuardo += dt) > 10) { albumSegGuardo = 0; try { localStorage.setItem(ALBUM_KEY + '_seg', JSON.stringify(albumSeg)); } catch (e) { } }
    }
    // LAS CABINAS (27/11, el autor: "cuando matamos los primeros harriers (20 total) desbloqueamos la cabina [del Harrier]
    // como estampita"; la del Skyhawk, "luego de pasar el tutorial"). Los Harrier se cuentan por corrida en `stats.harriers`
    // (collision.js, caza.js, islas/harriers.js) y aca se acumulan entre partidas.
    const ALBUM_HARRIERS = 20;
    let albumHar = (() => { try { return +localStorage.getItem(ALBUM_KEY + '_harriers') || 0; } catch (e) { return 0; } })();
    let albumHarPrev = 0;
    let albumA4Visto = false;
    function albumCabinas() {
      // (quien ya termino el tutorial antes de que existiera la estampita, la tiene igual. Va aca y no suelto en el
      // arranque: ahi `sinRastro` todavia no existe y el juego quedaba en gris — 0.6.0)
      if (!albumA4Visto) { albumA4Visto = true; if (tutorialHecho(TUTORIAL_ETAPAS.length)) albumDescubrir('cabina_a4'); }
      if (sinRastro()) { albumHarPrev = stats.harriers; return; }
      const h = stats.harriers || 0;
      if (h > albumHarPrev && !albumVistos.has('cabina_harrier')) {
        albumHar += h - albumHarPrev;
        try { localStorage.setItem(ALBUM_KEY + '_harriers', String(albumHar)); } catch (e) { }
        if (albumHar >= ALBUM_HARRIERS) albumDescubrir('cabina_harrier');
      }
      albumHarPrev = h;   // (al reiniciar la corrida vuelve a 0: se sigue contando desde ahi)
    }
    // LOS PUNTOS DE LA CUENTA (27/11, el autor: "a futuro metemos sistema de puntos… por ahora dejalos acumulados,
    // mantenerlos internamente en la instalacion"): todo lo que sube `run.score` se suma aca, entre partidas, sin mostrarse.
    // Es la plata del sistema que viene (desbloquear aviones). Las herramientas (sinRastro) no suman.
    const PUNTOS_KEY = 'rasante_puntos';
    let puntosCuenta = (() => { try { return +localStorage.getItem(PUNTOS_KEY) || 0; } catch (e) { return 0; } })();
    let puntosPrev = 0;
    function puntosAcumular() {
      const sc = run.score || 0;
      if (sc > puntosPrev && !sinRastro()) {
        puntosCuenta += sc - puntosPrev;
        try { localStorage.setItem(PUNTOS_KEY, String(Math.round(puntosCuenta))); } catch (e) { }
      }
      puntosPrev = sc;   // (al arrancar otra corrida vuelve a 0: se sigue contando desde ahi)
    }
    /** MISION COMPLETADA: el avion con que se volo, y en el libro de vuelo la salida y su buque. */
    function albumMisionCumplida() {
      const pl = PLANES[selPlane]; if (pl) albumDescubrir('avion:' + pl.key);
      const m = libro && !libro.tut ? libroDef() : null;
      if (m) { albumDescubrir('mision:' + m.id); if (m.goal && m.goal.ship) albumDescubrir('buque:' + m.goal.ship); }
    }
    function albumNav(dx, dy) {
      const n = albumLista().length, c = menus.ALBUM_COLS;
      let i = albumSel + dx + dy * c;
      if (dy && (i < 0 || i >= n)) return;
      albumSel = (i + n) % n;
      albumMirada();
      beep(520, 0.05, 'square', 0.04);
    }
    /** EL MOUSE EN EL ALBUM (22/11, el autor: "cuando pasas por encima o lo seleccionas se va"): pasar por encima de una
     *  figurita la marca (y la nueva deja de serlo); el clic en una pestaña cambia de seccion. */
    function albumToque(x, y, clic) {
      const c = menus.ALBUM_HIT.celdas.find(h => x >= h.x && x < h.x + h.s && y >= h.y && y < h.y + h.s);
      if (c && c.i !== albumSel) { albumSel = c.i; albumMirada(); if (clic) beep(520, 0.05, 'square', 0.04); return; }
      if (clic && y >= 36 && y < 47) {
        const t = menus.ALBUM_HIT.tabs.find(h => x >= h.a && x < h.b);
        if (t && t.c !== albumCatI) albumCat(t.c - albumCatI);
      }
    }
    function albumBack() { modeSel = MODES.indexOf('album'); setState('modeselect'); beep(400, 0.06, 'square', 0.05); }
    // EL AVISO DE TUTORIAL PENDIENTE (28/11, el autor: "que el juego avise con algun modal antes de entrar a otro modo que no
    // sea tutorial si el jugador no paso las primeras 3 etapas"): HISTORIA y JUEGO RAPIDO lo piden; IR AL TUTORIAL (de
    // entrada) o JUGAR IGUAL. Salta cada vez que se entra mientras falten — esa es la idea (render/menus.js drawAvisoTut)
    let avisoTut = null;   // { m, sel } mientras esta abierto
    const TUT_BASICO = 3;
    const tutFaltan = () => [...Array(TUT_BASICO).keys()].filter(k => !etapaHecha(k));
    function avisoTutElegir(sel) {
      const a = avisoTut; avisoTut = null; if (!a) return;
      if (sel === 0) { modeSel = MODES.indexOf('tutorial'); confirmMode(); }
      else { modeSel = MODES.indexOf(a.m); confirmMode(true); }
    }
    function confirmMode(igual = false) {
      const m = MODES[modeSel];
      if (!igual && !DEV && (m === 'campaign' || m === 'quick') && tutFaltan().length) { avisoTut = { m, sel: 0 }; beep(300, 0.1, 'square', 0.05); return; }
      // HISTORIA ya no arranca directo: pasa por su submenu (CONTINUAR / campañas)
      if (m === 'tutorial') { campIr('tutorial'); setState('campmenu'); beep(600, 0.08, 'square', 0.05); }
      else if (m === 'campaign') { campIr('raiz'); setState('campmenu'); beep(600, 0.08, 'square', 0.05); }
      else if (m === 'quick' || m === 'dev') { subMenu = m; quickSel = 0; setState('quickmenu'); beep(600, 0.08, 'square', 0.05); }
      else if (m === 'options') { optCtrl = false; optEdit = false; setState('options'); beep(600, 0.06, 'square', 0.05); }
      else if (m === 'album') {
        // abre en la primera NUEVA, si hay (asi el aviso lleva directo a lo que se gano)
        const k = ALBUM.findIndex(e => albumNuevos.has(e.id));
        albumCatI = k >= 0 ? ALBUM_CATS.indexOf(ALBUM[k].cat) : 0;
        albumSel = k >= 0 ? albumLista().indexOf(ALBUM[k]) : 0; albumMirada(); setState('album'); beep(600, 0.06, 'square', 0.05);
      }
      else if (m === 'ranking') { setState('ranking'); beep(600, 0.06, 'square', 0.05); }
      else if (m === 'quit') quitGame();
    }
    // EL RANKING (30/11, systems/ranking.js): tres pestañas —TOTAL, MISION, AVION—. Se navega POR FILAS (30/11, el autor:
    // "primero en la fila de categorias, y abajo se pasa a la de abajo, a derecha o izquierda"): la fila 0 son las
    // pestañas, la 1 la mision y la 2 el avion (solo las que existen en esa pestaña); izq/der cambia lo de la fila marcada
    // (30/11, el autor: "por avion es literal solo por avion; el de por mision tiene solo por mision y si seleccionas algun
    // avion filtras, sino dejas todos los aviones"): POR MISION = misiones + el filtro de avion (`av` 0 = TODOS); POR AVION =
    // solo los aviones (`pa`), con la tabla de ese avion en cualquier mision. Las pestañas: TOTAL, POR AVION y POR JUEGO
    // (30/11, el autor: "pongamos TOTAL, POR AVION y POR JUEGO") — POR JUEGO es la de las misiones
    const rank = { tab: 0, mi: 0, av: 0, pa: 0, fila: 0 };
    const rankFilas = () => (rank.tab === 0 ? 1 : rank.tab === 1 ? 2 : 3);
    function rankTab(d) { rank.tab = (rank.tab + d + 3) % 3; rank.fila = Math.min(rank.fila, rankFilas() - 1); beep(520, 0.05, 'square', 0.04); }
    function rankNav(dx, dy) {
      const ms = rankingSys.misiones();
      if (dy) {
        const f = Math.max(0, Math.min(rankFilas() - 1, rank.fila + dy));
        if (f !== rank.fila) { rank.fila = f; beep(520, 0.05, 'square', 0.04); }
        return;
      }
      if (!dx) return;
      if (rank.fila === 0) rankTab(dx);
      else if (rank.tab === 1) { const n = rankingSys.aviones().length || 1; rank.pa = (rank.pa + dx + n) % n; beep(520, 0.05, 'square', 0.04); }
      else if (rank.fila === 1) { rank.mi = (rank.mi + dx + ms.length) % ms.length; rank.av = 0; beep(520, 0.05, 'square', 0.04); }
      else { const n = (ms[rank.mi].aviones.length || 0) + 1; rank.av = (rank.av + dx + n) % n; beep(520, 0.05, 'square', 0.04); }   // (+1: TODOS)
    }
    function rankBack() { modeSel = MODES.indexOf('ranking'); setState('modeselect'); beep(400, 0.06, 'square', 0.05); }
    /** FIN DE UNA CORRIDA: sube la mision, con su avion, y el total de la cuenta (solo libro de vuelo y modos sueltos). */
    /** EL RECORD LOCAL DE VIENTOS, por tabla (5/12: la pantalla del final lo muestra — NUEVO RECORD o MEJOR n). `vientosBest`
     *  queda con el de ANTES de esta corrida: si se lo supero, la pantalla dice NUEVO RECORD. */
    let vientosBest = 0;
    function vientosRecord(mision) {
      const k = 'rasante_vientos_best_' + mision;
      try { vientosBest = +(localStorage.getItem(k) || 0) || 0; if ((run.score || 0) > vientosBest) localStorage.setItem(k, String(Math.floor(run.score))); } catch (e) { vientosBest = 0; }
    }
    function rankingFin() {
      // VIENTOS · DESTREZA (4/12, el autor: los puntos de los aros al ranking de Steam): corre como mision suelta (S.test), asi
      // que no deja rastro en la cuenta — sube solo su tabla
      // (4/12: PAZ tambien, con su tabla — MISION_VIENTOS_PAZ)
      if (chillDef()) {
        const mision = arosOn() ? tablaDestreza() : 'vientos_paz';
        vientosRecord(mision);
        rankingSys.enviar({ mision, avion: 'sky', puntos: run.score || 0, segs: run.t || 0 }); return;
      }
      if (sinRastro() || (libro && libro.tut)) return;
      const m = libro ? libroDef() : null;
      const mision = m ? m.id : gameMode === 'survival' ? 'patria' : gameMode === 'cycle' ? 'ciclo' : null;
      if (!mision) return;
      puntosAcumular();
      rankingSys.enviar({ mision, avion: PLANES[selPlane] && PLANES[selPlane].key, puntos: run.score || 0, segs: run.t || 0, total: puntosCuenta });
    }
    // ---------- LA MUSICA EN CAPAS (docs/produccion/MUSICA_CAPAS.md) ----------
    // `capasPista`: la pista en capas de la corrida (null = la musica de siempre). `intens`: la
    // intensidad suavizada (core/intensidad.js), que se calcula en update() y se le pasa al reproductor
    // en cada cuadro. La pista es CAPAS_PRUEBA (data/musica_capas.js), o `?capas=<id>`.
    let capasPista = null, intens = 0;
    function smallConMusica() {
      let q = null; try { q = new URLSearchParams(location.search).get('capas'); } catch (e) { }
      capasPista = q && PISTAS_CAPAS[q] ? q : CAPAS_PRUEBA; intens = 0;
      beep(700, 0.08, 'square', 0.05);
      abrirMision(misIdx('t17'), { volver: 'quickmenu' });
      capas.arrancar(capasPista);
    }
    /** LA FOTO DEL JUEGO para la intensidad: lo que pasa ahora, en numeros (core/intensidad.js). */
    function fotoIntensidad() {
      const enJuego = S.state === 'play' || S.state === 'relevo' || S.state === 'takeoff' || S.state === 'landing';
      if (!enJuego) return { estrellas: 0, detection: 0 };
      let misiles = 0, hostiles = 0;
      for (const m of missiles) if (!m.done && !m.senuelo && m.z > PZ && m.z < 420) misiles++;
      for (const o of obstacles) if (o.hp !== undefined && !o.done && o.z > PZ && o.z < 260) hostiles++;
      const buque = blanco.on && !blanco.hundido && !blanco.escapando && blanco.z > PZ;
      const lanz = blanco.sistemas.filter(x => /_lanz$/.test(x.tipo) && x.estado !== 'fuera').length;
      return { estrellas: run.estrellas, detection: run.detection, misiles, hostiles,
        buqueZ: buque ? blanco.z : null, defensas: blanco.sistemas.length ? lanz : 1,
        climax: blanco.on && (blanco.lento || blanco.negroT >= 0) && !blanco.hundido,
        escape: !!blanco.escapando, salud: cfg.dmgMode === 'squad' ? null : run.integ };
    }
    function musicaCapas() { if (capasPista) capas.actualizar(intens); }
    /** [N]/[M] en SMALL CON MUSICA: la pista en capas anterior o siguiente del catalogo, sin salir. */
    function otraPistaCapas(dir) {
      const ids = Object.keys(PISTAS_CAPAS);
      capasPista = ids[(ids.indexOf(capasPista) + dir + ids.length) % ids.length];
      capas.arrancar(capasPista);
      cartel(PISTAS_CAPAS[capasPista].nombre, P.accent, 'MÚSICA EN CAPAS · [N] [M] CAMBIAR');
    }
    /** EL MEDIDOR (solo en SMALL CON MUSICA): la intensidad y cuanto suena cada capa, abajo a la
     *  derecha, para afinar la tabla volando. Es herramienta, no HUD: no va en el juego de verdad. */
    function drawMedidorCapas() {
      const sn = capas.snapshot();
      const nc = Object.keys(sn.capas || {}).length;
      const x = W - 112, w = 104, alto = 22 + 9 * nc, y = Math.min(172, 226 - alto);   // crece hacia arriba con las capas
      ctx.save();
      ctx.globalAlpha = 0.82; px(x - 4, y - 10, w + 8, alto, '#0b1014'); ctx.globalAlpha = 1;
      ctx.font = 'bold 7px monospace'; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = P.accent;
      ctx.fillText(sn.sonando ? sn.nombre + '  C' + sn.compas : sn.cargando ? 'CARGANDO CAPAS…' : 'CAPAS: ' + (sn.id || '-'), x, y - 2);
      const barra = (yy, rot, v, col) => {
        ctx.fillStyle = '#8fa3ab'; ctx.fillText(rot, x, yy + 5);
        px(x + 34, yy, w - 34, 5, '#26323a'); px(x + 34, yy, Math.round((w - 34) * Math.max(0, Math.min(1, v))), 5, col);
      };
      barra(y + 2, 'INTENS', intens, '#e0503a');
      let k = 0;
      for (const n in (sn.capas || {})) barra(y + 11 + 9 * k++, n.slice(0, 7).toUpperCase(), sn.capas[n], '#7fe07a');
      ctx.restore();
    }

    /** Cursor del submenu JUEGO RAPIDO. Sin encabezados: las cuatro filas son elegibles. */
    function quickNav(dir) {
      quickSel = (quickSel + dir + quickRows().length) % quickRows().length;
      beep(520, 0.05, 'square', 0.04);
    }
    /** Del selector PAZ / DESTREZA de vuelta a JUEGO RAPIDO, con el cursor en VIENTOS. */
    function destrezaAtras() {
      subMenu = 'vientos'; quickSel = Math.max(0, VIENTOS_ROWS.findIndex(r => r.id === 'vientos_destreza')); beep(400, 0.06, 'square', 0.05);
    }
    function vientosAtras() {
      subMenu = 'quick'; quickSel = Math.max(0, quickRows().findIndex(r => r.id === 'vientos')); beep(400, 0.06, 'square', 0.05);
    }
    /** ¿Corre VIENTOS DEL ATLANTICO en DESTREZA? (los aros, el puntaje y su ranking) */
    const arosOn = () => { const m = chillDef(); return !!m && m.id === 'vientos' && vientosModo === 'destreza'; };
    function quickConfirm() {
      const id = quickRows()[quickSel].id;
      sobrevuelo = false;
      if (id === 'back' && subMenu === 'vientos') { vientosAtras(); return; }
      if (id === 'back' && subMenu === 'destreza') { destrezaAtras(); return; }
      if (id === 'back') { modeSel = MODES.indexOf(subMenu); setState('modeselect'); beep(400, 0.06, 'square', 0.05); return; }
      if (id === 'vientos') { subMenu = 'vientos'; quickSel = vientosModo === 'destreza' ? 1 : 0; beep(600, 0.08, 'square', 0.05); return; }
      // (21/11, el autor: "puse CORONADO DE GLORIA, despues FACIL, y quedo lockeado en 1 avion"): LAS ISLAS QUEDABAN
      // PRENDIDAS al volver de ellas (el sobrevuelo, la etapa 4 del tutorial, la busqueda del Belgrano a medias) y
      // `reset` dejaba el escuadron en 1 —el de las islas—, con S.test puesto (sin pantalla de dificultad). Los modos
      // del pasillo las apagan al entrar
      if (id !== 'islas' && id !== 'back' && !DEV_ROWS.some(r => r.id === id)) { islas.activar(false); S.test = false; }
      // MODO DEV: cada fila abre su herramienta, como lo hacia antes el menu principal
      if (id === 'pruebas') { prbSel = prbFirstSel(); setState('pruebas'); beep(600, 0.08, 'square', 0.05); }
      else if (id === 'cines') { cinSel = 0; setState('cines'); beep(600, 0.08, 'square', 0.05); }
      else if (id === 'maniobras') { mvSel = 0; setState('maniobras'); beep(600, 0.08, 'square', 0.05); }
      else if (id === 'misiones') { setState('misiones'); beep(600, 0.08, 'square', 0.05); }
      else if (id === 'smallmusica') smallConMusica();
      else if (id === 'cycle') goCycle();
      else if (id === 'arena') goArena();
      // VIENTOS DEL ATLANTICO (4/12): el vuelo libre del final de la etapa 1, al atardecer, con el Skyhawk y musica chill.
      // Se sale desde la PAUSA y vuelve a JUEGO RAPIDO
      else if (id === 'vientos_destreza') {
        subMenu = 'destreza'; quickSel = Math.max(0, DESTREZA_ROWS.findIndex(r => r.id === 'destreza_' + destrezaTipo));
        beep(600, 0.08, 'square', 0.05);
      }
      else if (id === 'vientos_paz' || id.startsWith('destreza_')) {
        vientosModo = id === 'vientos_paz' ? 'paz' : 'destreza';
        if (vientosModo === 'destreza') destrezaTipo = id.slice('destreza_'.length);
        arosSys.fijarTipo(vientosModo === 'destreza' && destrezaTipo !== 'ambas' ? destrezaTipo : null);   // (los aros que se eligieron)
        islas.activar(false); prbTasks.length = 0; prbTrasAvion = null;
        beep(700, 0.08, 'square', 0.05);
        abrirMision(NIVELES.indexOf(VIENTOS), { volver: 'quickmenu', avion: CAMPAIGN_PLANE });
      }
      else if (id === 'pasadas') goPasadas();
      else if (id === 'persec') goPersec();
      // SOBREVUELO DE LAS ISLAS (21/11, el autor: "en juego rapido poner sobrevuelo de las islas, como esta ahora
      // ISLAS PROTOTIPO, con clima y demas aleatorio, y las unidades y las bases de hoy"): el mismo arranque que la
      // fila de PRUEBAS (con el radar de las zonas), y al salir vuelve a JUEGO RAPIDO
      else if (id === 'islas') {
        prbTasks.length = 0; prbTrasAvion = null;
        islas.activar(false); prbNeutro();
        S.test = true; testBack = 'quickmenu';
        beep(700, 0.08, 'square', 0.05);
        // (23/11) DESDE PUERTO ARGENTINO: el selector solo con los aviones que estaban ahi, y con DESPEGUE (la
        // carrera de siempre); al levantar, `llegarAPuerto` pone el avion sobre la pista de la BAM MALVINAS
        sobrevuelo = true;
        islas.modoLibre(true);   // (23/11: sin objetivo unico — puntos y la TIENDA de la BAM Malvinas)
        selPlane = Math.max(0, PLANES.findIndex(p => p.key === SOBREVUELO.aviones[0]));
        const a = pruebasApi();
        // (4/12, el autor: "el despegar de islas tiene un fade y pasa de pasillo a islas, no debe suceder eso, que arranque
        // directamente en islas"): sin la carrera del pasillo — arranca EN LAS ISLAS, recien levantado de la BAM MALVINAS
        // (como la etapa 4 del tutorial: el tren abajo, que se guarda solo), sin fundido
        a.sonda('malvinas', true); a.sonda('malvinas', { radar: true }); a.avion(() => { a.patria({ fuelOn: true }); sobrevueloEnPuerto(); });
      }
      else goSurvival();
    }
    // ---------- LA MISION SUELTA (PLAN_MISIONES_FASES §1, fase S0) ----------
    // Jugar UNA mision AISLADA, sin campaña alrededor: con su cfg, su roster, su climax y su regla
    // de Chancha, pero sin guion encadenado, sin banco del Pichon y sin la mision siguiente. Es la
    // puerta UNICA de las tres herramientas que la piden — la sonda `__mision` / `?mision=<id>`,
    // el SELECTOR DE MISIONES y el verbo `mision` del catalogo de PRUEBAS — porque si cada una
    // armara su propia corrida, "probar la mision" y "jugar la mision" dejarian de ser lo mismo,
    // que es exactamente lo que el selector viene a garantizar.
    //
    // El MODO es 'cycle' a proposito y no uno nuevo: es el que ya juega una mision suelta y la
    // desemboca por el embudo normal (objetivo → recuento → epilogo), y el reintento tras un
    // derribo ya vuelve a la MISMA mision. Lo unico que hace falta agregarle es no encadenar la
    // siguiente — de eso se ocupa `S.test` en el epilogo.
    //
    // `S.test` queda puesto: es el flag de HERRAMIENTA (sello PRUEBA en el HUD, candado de
    // records y saves en S2) y ademas es lo que hace que la mision se juegue CON SU ROSTER y con
    // la regla de Chancha de la campaña — ver `reset()` y `pedirChancha()`.
    //
    // o = { historia, aire, cfg, modo, volver }
    //   historia · pasa por el guion largo de la mision ([H] en el selector). Por defecto NO: el
    //              selector existe para ir derecho al despegue.
    //   aire     · arrancar YA VOLANDO (los MOMENTOS de PRUEBAS; el selector quiere el despegue)
    //   cfg      · pisa el cfg del mapa (clima, combustible)
    //   modo     · gameMode alternativo (POR LA PATRIA / PERSECUCION, que no juegan una mision)
    //   volver   · a que pantalla vuelve al terminar; sin esto conserva la que ya habia
    //   avion    · pisa el avion fijo de campaña (indice en PLANES). Solo para PRUEBAS.
    function abrirMision(i, o) {
      o = o || {};
      libro = null;   // una herramienta nunca es una salida del libro
      // EL ARRANQUE GUARDADO DE LOS SUELTOS (4/12, + GENERAL: tras POR LA PATRIA o CICLO con EN VUELO, VIENTOS salia en el
      // aire a 9 m y se iba al mar): se devuelve a su lugar ANTES de cargar la mision — su cfg manda, no el que quedo
      // pendiente para el proximo reset del modo suelto
      if (startCiclo !== null) { cfg.start = startCiclo; startCiclo = null; }
      gameMode = o.modo || 'cycle';
      // EL AVION DE LA CAMPAÑA NO SE ELIGE. M1-M14 son las misiones de la campaña vengan por la
      // puerta que vengan, y la campaña vuela A-4B ("mismo modelo para todos"). Sin esto, el avion
      // que habia quedado elegido en JUEGO RAPIDO se colaba por el SELECTOR y por los MOMENTOS: se
      // volaba el guion en un Mirage, y encima se median los tramos contra otro avion.
      // Los modos que NO son mision (POR LA PATRIA, PERSECUCION) siguen respetando la eleccion del
      // jugador, y `o.avion` deja pisar la regla a proposito para probar otro avion desde PRUEBAS.
      if (gameMode === 'cycle') selPlane = o.avion == null ? CAMPAIGN_PLANE : o.avion;
      S.test = true;
      testCine = !!o.soloCine;         // modo CINEMATICAS: la mision se lee, no se vuela
      testRadio = !!o.radio;           // modo DIALOGOS: se recorren las charlas, no se vuela
      if (o.volver) testBack = o.volver;
      prbTasks.length = 0;
      // LA LIBRETA DE ESA MISION (el "real real"): la corrida suelta se vuela con las piruetas que
      // un jugador tendria al llegar ahi, no con las doce. Sin esto el selector medía otro juego:
      // en M1 se podia tirar un TONEL BARRIL que el guion recien regala al final de la campaña, y
      // "que agregar o quitar en esta mision" se contestaba sobre un avion que no existe.
      // La regla vive en data/upgrades.js (una sola fuente, ver loadoutAt).
      pichon = loadoutAt(i);
      loadLevel(i);
      if (o.aire || o.cfg) { if (o.cfg) prefsPisadas = null; Object.assign(cfg, o.aire ? { start: 'air' } : {}, o.cfg || {}); applyCfg(); }
      // el recorrido de charlas se hace DENTRO del modo camara: mundo quieto, avion inmortal, y
      // la caja de radio ya tickea sola ahi (ver el bloque de cfg.devcam en update)
      cfg.devcam = testRadio;
      reset(); setRunObjective();
      run.t = 0;
      const m = curMission();
      // MODO DIALOGOS: derecho al mapa, sin despegue ni fundido — no hay mision que empezar, hay
      // charlas que mirar. Se entra en 'play' (el modo camara vive adentro de ese estado) y se
      // arranca parado en la primera.
      if (testRadio) { setState('play'); irACharla(0); return m; }
      if (o.historia && m.story) { initStory(m.story); setState('story'); return m; }
      // el fundido y el `lv1` son la ENTRADA a la mision, y por eso no van en los momentos: un
      // momento no empieza, ya esta pasando.
      if (!o.aire) { fadeT = 1.0; sfxOne('lv1'); }
      setState(afterBrief());
      return m;
    }
    /** Abre el EPILOGO de la mision en curso sin haberla volado (modo CINEMATICAS del selector).
     *  Existe aparte del camino normal —que arranca en 'results' y lee `lastRun`— porque acá no
     *  hubo corrida: no hay recuento que mostrar ni puntaje que contar, solo el guion. */
    function verEpilogo() {
      const m = curMission();
      if (!m || !m.epi) { salirTest(); return; }   // mision sin epilogo: no hay nada que leer
      initStory(m.epi); setState('epilogue');
      beep(500, 0.05, 'square', 0.04);
    }
    // ---------- EL RECORRIDO DE DIALOGOS (modo DIALOGOS del selector) ----------
    // Las charlas en vuelo de una mision son las `radio:` de sus tramos, y su MOMENTO es la
    // fraccion del recorrido en la que suenan. Recorrerlas es entonces: pararse en esa fraccion
    // del mapa y decir la linea. Nada de esto es logica nueva — es la data de los tramos leida en
    // orden y las dos funciones que el juego ya usa para hablar.

    /** Las charlas de la mision en curso, en orden: `{ frac, clave, tipo }`. Vacio si no tiene.
     *
     *  UN TRAMO PUEDE HABLAR DE DOS MANERAS y el recorrido tiene que ver las dos: `radio:` es una
     *  linea suelta de data/strings.js, y `charla:` es una escena entera de data/story.js. Cuando
     *  el Narwal paso de una a la otra, este recorrido se quedo leyendo solo `radio` y los
     *  dialogos de m4 y m5 desaparecieron del selector sin que nada fallara. */
    function charlasDe(m) {
      const out = [];
      let desde = 0;
      for (const t of (m && m.tramos) || []) {
        const frac = (desde + t.hasta) / 2;                                  // el MEDIO del tramo
        if (t.radio) out.push({ frac, clave: t.radio, tipo: 'radio' });
        if (t.charla) out.push({ frac, clave: t.charla, tipo: 'charla' });
        desde = t.hasta;
      }
      return out;
    }
    /** Se para en la charla `n` (con vuelta al principio) y la dice. Mueve `run.dist` para que el
     *  MUNDO sea el de ese momento de la mision: el punto del mapa es la mitad del dato. */
    function irACharla(n) {
      const ch = charlasDe(curMission());
      if (!ch.length) return null;
      radioBeat = ((n % ch.length) + ch.length) % ch.length;
      const c = ch[radioBeat];
      run.dist = Math.max(0, objectiveDist * c.frac);
      // LA MISMA PUERTA QUE USA EL VUELO, la que corresponda: se ve igual que en juego.
      if (c.tipo === 'charla') charla.armar(c.clave);
      else radioTramo(c.clave);
      return c;
    }
    // EL SELECTOR: la campaña listada, una fila por mision. Las filas son la DATA (el indice en
    // MISSIONS) y no una copia de sus textos: agregar una mision la pone en la lista sola, que es
    // la mitad de por que el selector sobrevive al remapeo 12→14.
    const misRows = () => MISSIONS.map((m, i) => ({ id: m.id, i })).concat([{ id: 'back', back: true }]);
    function misNav(dir) {
      const n = misRows().length;
      misSel = (misSel + dir + n) % n;
      beep(520, 0.05, 'square', 0.04);
    }
    function misConfirm() {
      const r = misRows()[misSel];
      if (!r) return;
      if (r.back) { volverADev('misiones'); return; }
      beep(700, 0.08, 'square', 0.05);
      const modo = MIS_MODOS[misModo];
      abrirMision(r.i, {
        historia: modo === 'cine' || modo === 'ambas',
        soloCine: modo === 'cine', radio: modo === 'radio', volver: 'misiones',
      });
    }
    /** [H]: cicla MISION → CINEMATICAS → CINE+MISION. Tres tonos distintos (uno por modo) para no
     *  tener que mirar el pie cada vez que se aprieta. */
    function misToggleHist() {
      misModo = (misModo + 1) % MIS_MODOS.length;
      beep(440 + misModo * 130, 0.06, 'square', 0.05);
    }

    /** LA HIGIENE DE LAS HERRAMIENTAS (PLAN_MISIONES_FASES S2, y la PR3 de COMO_PROBAR: es la
     *  MISMA regla para las dos pantallas). Con `S.test` puesto la corrida NO DEJA RASTRO: ni
     *  record, ni partida guardada, ni mejoras aprendidas. Sin esto el selector es inusable — cada
     *  vez que probas una mision te ensucia el record y te pisa un save.
     *
     *  Lo que SI se sigue escribiendo son las PREFERENCIAS (mira, ejes, idioma, silencio): son las
     *  mismas filas de OPCIONES, el jugador las cambio a proposito, y bloquearlas haria que CAPS
     *  prendiera la mira libre y la perdiera al salir. La higiene es sobre el PROGRESO, no sobre
     *  la configuracion. */
    const sinRastro = () => S.test;

    /** Sale de una corrida de herramienta y vuelve a SU catalogo (PRUEBAS o MISIONES). Apaga las
     *  sondas-interruptor que la corrida pudo dejar puestas: ver PRB_NEUTRO. */
    /** EL SOBREVUELO (y la etapa 4 del tutorial, `desdePuerto`), AL LEVANTAR: el avion pasa al mapa sobre la pista de la
     *  BAM MALVINAS (desde negro, como el relevo de las islas). En el resto no hace nada. */
    /** LA BRUJULA DE POR LA PATRIA (23/11, relleno: "que el usuario se acostumbre a todos los controles"): el pasillo
     *  no tiene rumbo de verdad, asi que va al ESTE —hacia las islas— con lo que el avion se corre de costado y una
     *  deriva lenta con la distancia. Sin objetivo. Solo en POR LA PATRIA y fuera de las islas. */
    /** El avion no lleva termometro en el tablero (data/perfiles.js `frio.termometro: false`, el Super Etendard). */
    const sinTermometro = () => frio.perfilAvion().termometro === false;
    /** El avion lleva la brujula en todos los modos (data/perfiles.js `frio.brujula`: los Skyhawk, 23/11) */
    const conBrujula = () => sinTermometro() || frio.perfilAvion().brujula === true;
    function brujulaPasillo() {
      // (…y en TODOS los modos para el avion sin termometro —y los Skyhawk—: 23/11)
      // (27/11, el autor: "la brujula tiene que estar SIEMPRE EN TODOS LOS AVIONES… y en todos los modos")
      if (islas.enPasillo()) return null;
      if (S.state !== 'play' && S.state !== 'relevo' && S.state !== 'dead' && S.state !== 'takeoff') return null;
      const eje = Math.PI / 2 + 0.22 * Math.sin(run.dist / 1400);   // hacia donde va el pasillo
      // EL BLANCO DEL EXOCET UBICADO (23/11, el autor: "debe marcar el objetivo en rojo ademas en la brujula"): adelante,
      // sobre el eje del pasillo, con los km que faltan
      const exo = run.soloExocet && run.exoUbicado && objectiveDist > 0;
      return { rumbo: eje + Math.max(-0.6, Math.min(0.6, (plane.vx || 0) * 0.012)), obj: exo ? eje : null,
        dist: exo ? kmAlBlanco() * 1000 : null, rojo: exo, titila: false };
    }
    /** EL SOBREVUELO ARRANCA EN PUERTO ARGENTINO, YA EN EL AIRE (4/12): sobre la cabecera de la BAM MALVINAS, a la altura
     *  de salida — sin carrera en el pasillo ni fundido. */
    function sobrevueloEnPuerto() {
      const p = SOBREVUELO.pista;
      islas.irA({ lon: p.lon, lat: p.lat, alt: AIR_START_Y, rumbo: p.rumbo, inicio: true });
      run.gear = 1;
    }
    function llegarAPuerto() {
      const tut = libro && libro.tut && TUTORIAL_ETAPAS[libro.k] && TUTORIAL_ETAPAS[libro.k].desdePuerto;
      if (!(sobrevuelo || tut) || !islas.activa()) return;
      const p = SOBREVUELO.pista;
      islas.irA({ lon: p.lon, lat: p.lat, alt: p.alt, rumbo: p.rumbo });
      fadeT = 1.4;
    }
    function salirTest() {
      if (chillDef() && S.state === 'play') rankingFin();   // (VIENTOS — PAZ y DESTREZA — se termina desde la PAUSA: la corrida sube igual)
      sobrevuelo = false; islas.modoLibre(false);
      S.test = false; prbTasks.length = 0; prbNeutro();
      if (capasPista) { capas.parar(); capasPista = null; }   // la musica en capas es de esa corrida
      // el modo DIALOGOS deja el MODO CAMARA puesto: apagarlo es parte de salir. Sin esto, la
      // mision siguiente arrancaba con el mundo congelado y el avion quieto — y el sintoma
      // ("no puedo volar") no se parece en nada a la causa.
      testRadio = false; cfg.devcam = false;
      setState(testBack);
    }

    // ---------- EL MODO PRUEBAS (docs/proyecto/COMO_PROBAR.md §4) ----------
    // Un catalogo de MOMENTOS: elegis uno y el juego te pone exactamente ahi. Lo que sigue es
    // TODA la logica del modo, y es a proposito que sea tan poca: PRUEBAS es una INTERFAZ sobre
    // la capa de sondas que ya existe (~80 `window.__*`, 8 parametros de URL), no una segunda
    // implementacion del juego. El catalogo vive en data/pruebas.js y cada momento se describe
    // como una llamada a los verbos de `pruebasApi()`.
    const prbRows = () => PRUEBAS;
    /** Mueve el cursor SALTEANDO encabezados (mismo criterio que HISTORIA y OPCIONES). */
    function prbNav(dir) {
      const rows = prbRows();
      let i = prbSel;
      for (let k = 0; k < rows.length; k++) {
        i = (i + dir + rows.length) % rows.length;
        if (!rows[i].head) break;
      }
      prbSel = i;
      beep(520, 0.05, 'square', 0.04);
    }
    function prbFirstSel() { return prbRows().findIndex(r => !r.head); }
    function prbConfirm() {
      const r = prbRows()[prbSel];
      if (!r || r.head) return;
      if (r.back) { S.test = false; volverADev('pruebas'); return; }
      prbTasks.length = 0; prbTrasAvion = null;
      islas.activar(false);                // cada momento arranca SIN las islas: solo las suyas las prenden
      prbNeutro();
      S.test = true;                       // el sello del HUD y el candado de records (S2)
      testBack = 'pruebas';                // el momento vuelve AL CATALOGO, no al menu principal
      beep(700, 0.08, 'square', 0.05);
      r.setup(pruebasApi());
    }

    // ---------- EL MENU CINEMATICAS (PLAN_DIRECTOR_CINEMATICAS §5) ----------
    // La puerta hermana de PRUEBAS, y deliberadamente la MISMA mecanica: un catalogo, titulo y
    // detalle por fila, ENTER reproduce, ESC vuelve al catalogo. Lo unico distinto es de donde
    // sale la lista: no hay catalogo escrito a mano, se deriva de las timelines de data/cines.js
    // (`cinematicas()`), asi que una cinematica nueva aparece en el menu sin tocar nada mas.
    //
    // Reusa TODO lo de PRUEBAS —la api de verbos, las tareas diferidas, el neutro de las sondas
    // pegajosas, la vuelta al catalogo— porque es la misma herramienta: si divergieran, un dia
    // una cinematica se veria distinta segun por que puerta entraste.
    const cinRows = () => cinematicas().concat([{ id: 'back', back: true }]);
    function cinNav(dir) {
      const rows = cinRows();
      cinSel = (cinSel + dir + rows.length) % rows.length;
      beep(520, 0.05, 'square', 0.04);
    }
    function cinConfirm() {
      const r = cinRows()[cinSel];
      if (!r) return;
      if (r.back) { S.test = false; volverADev('cines'); return; }
      // una cinematica sin `ver` esta declarada pero todavia no se puede mirar suelta: se avisa y
      // no pasa nada, en vez de dejar la pantalla en negro sin explicacion
      if (typeof r.ver !== 'function') { console.warn('[cines] la cinematica ' + r.id + ' no declara como mirarse (`ver`)'); beep(200, 0.12, 'square', 0.05); return; }
      prbTasks.length = 0;
      prbNeutro();
      S.test = true;
      testBack = 'cines';                  // la cinematica vuelve AL CATALOGO
      beep(700, 0.08, 'square', 0.05);
      r.ver(pruebasApi());
    }

    // ---------- EL MENU MANIOBRAS (PLAN_MANIOBRAS_FASES) ----------
    // La tercera puerta hermana de PRUEBAS y CINEMATICAS, y la MISMA mecanica otra vez. Lo unico
    // propio es que tiene DOS NIVELES: primero la pirueta, y adentro sus tres presentaciones. Son
    // dos niveles y no un toggle porque la lista de arriba es "que maniobra" y la de adentro es
    // "como la quiero ver": son dos preguntas, y mezclarlas en una fila obligaba a leer el modo en
    // un renglon que ya decia otra cosa.
    //
    // El catalogo se DERIVA de data/moves.js (`maniobras()`), igual que el de CINEMATICAS se
    // deriva de las timelines: una pirueta nueva aparece sola.
    const mvRows = () => maniobras().concat([{ id: 'back', back: true }]);
    // (las de LAS ISLAS se ven de una sola forma: LA LANZO YO)
    const mvVarRows = () => (mvPick && mvPick.islas ? MV_VISTAS.filter(v => v.id === 'yo') : MV_VISTAS).concat([{ id: 'back', back: true, volver: 'mvVarsBack' }]);
    function mvNav(dir) {
      const rows = mvRows();
      mvSel = (mvSel + dir + rows.length) % rows.length;
      beep(520, 0.05, 'square', 0.04);
    }
    function mvConfirm() {
      const r = mvRows()[mvSel];
      if (!r) return;
      if (r.back) { S.test = false; volverADev('maniobras'); return; }
      mvPick = r; mvVarSel = 0; setState('mvvars'); beep(600, 0.08, 'square', 0.05);
    }
    function mvVarNav(dir) {
      const rows = mvVarRows();
      mvVarSel = (mvVarSel + dir + rows.length) % rows.length;
      beep(520, 0.05, 'square', 0.04);
    }
    function mvVarConfirm() {
      const r = mvVarRows()[mvVarSel];
      if (!r || !mvPick) return;
      if (r.back) { setState('maniobras'); beep(400, 0.06, 'square', 0.05); return; }
      // se entra por la MISMA puerta que PRUEBAS y CINEMATICAS —los verbos, las tareas diferidas,
      // el neutro de las sondas pegajosas— porque es la misma herramienta con un catalogo mas.
      prbTasks.length = 0;
      prbNeutro();
      S.test = true;
      testBack = 'mvvars';                 // la maniobra vuelve A SUS VARIANTES, no al catalogo
      beep(700, 0.08, 'square', 0.05);
      r.setup(pruebasApi(), mvPick.id);
    }

    // LAS SONDAS PEGAJOSAS. Varias de las sondas del repo son INTERRUPTORES, no acciones: quedan
    // puestas hasta que alguien las apaga. Desde la consola eso esta bien (las prendiste vos);
    // desde un catalogo donde se saltan momentos de a uno, es veneno — `__czcalma` deja el pasillo
    // vacio BORRANDO obstacles cada cuadro, y el momento siguiente, LA CADENA, aparecia sin un solo
    // pedazo porque el barrido del duelo anterior se los comia. Costo media hora encontrarlo.
    //
    // La regla: entrar y salir de un momento pasa por aca, y aca se apaga TODO lo que un momento
    // pudo dejar prendido — llamando a las MISMAS sondas, nunca tocando la variable por atras.
    const PRB_NEUTRO = [['czcalma', 0], ['czalto', null], ['czspd', null], ['pdef', 1], ['pinv', 0]];
    function prbNeutro() {
      if (typeof window === 'undefined') return;
      for (const [n, v] of PRB_NEUTRO) { const f = window['__' + n]; if (typeof f === 'function') { try { f(v); } catch (e) { } } }
    }

    // TAREAS DIFERIDAS del modo. Casi ninguna sonda del mundo sirve antes de que haya mundo:
    // `__ola` necesita el mar sembrandose, `__czstart` un pasillo andando, `__romper` un avion en
    // el aire. `a.luego(t, fn)` las agenda por tiempo de corrida y esto las cobra. Es lo unico que
    // el modo agrega al bucle, y solo corre con `S.test` puesto.
    const prbTasks = [];
    function prbTick() {
      if (!S.test || !prbTasks.length) return;
      for (let i = prbTasks.length - 1; i >= 0; i--) {
        if (run.t < prbTasks[i].t) continue;
        const f = prbTasks.splice(i, 1)[0].fn;
        // una sonda que revienta no puede llevarse el frame: el catalogo es tambien red de
        // regresion (PR4) y tiene que poder REPORTAR el momento roto en vez de colgarse
        try { f(pruebasApi()); } catch (e) { console.warn('[pruebas] fallo una sonda diferida:', e); }
      }
    }

    /** LOS VERBOS del catalogo. Cada uno es la MISMA puerta que ya usaban las sondas de URL y los
     *  fixtures — `mision` es el camino de ?pasada=<n>&pasillo, `escena` el de ?scene=<ID>,
     *  `sonda` es literalmente window.__*. Si un momento necesitara algo que no esta aca, lo que
     *  hay que agregar es una SONDA (util tambien desde la consola), no un verbo con logica. */
    function pruebasApi() {
      const idx = id => Math.max(0, NIVELES.findIndex(m => m.id === id));
      /** Arranca una mision como corrida suelta: sin guion largo ni tarjeta de briefing — el
       *  camino exacto de ?pasada=<n>&pasillo. `over` pisa el cfg del mapa (clima, combustible). */
      // SIEMPRE se carga la mision, aun en los modos infinitos: es lo que hace el momento
      // REPRODUCIBLE. Sin esto POR LA PATRIA hereda el cfg del momento anterior y la misma fila
      // del menu abre una escena distinta segun lo que hayas mirado antes (pasó: la ola rebelde
      // aparecio sobre un campo verde porque venia el cielo de otra mision).
      // Y SIEMPRE se arranca EN EL AIRE (`aire`). El modo es "ponerme exactamente ahi": ningun
      // momento vale tres segundos de carreteo, y la mitad de las sondas del mundo necesitan estar
      // volando. Un momento que quiera el despegue lo pide con `{ start: 'runway' }`.
      const abrir = (id, over, modo) => abrirMision(idx(id), { aire: true, cfg: over, modo });
      return {
        mision: (id, over) => abrir(id, over),
        patria: over => abrir('m1', over, 'survival'),
        // ELEGIR AVION ANTES (19/11, el autor: "un selector de avion en la mision de prueba de las islas"):
        // abre el selector de siempre (el de JUEGO RAPIDO) y al confirmar corre `fn` con ese avion puesto
        avion: fn => { prbTrasAvion = fn; gameMode = 'survival'; setState('menu'); },
        persec: over => abrir('m1', over, 'persec'),
        arena: id => { gameMode = 'arena'; cfg.arenaShip = idx(id); loadLevel(cfg.arenaShip); startArenaBattle(false); },
        pasada: id => { gameMode = 'cycle'; loadLevel(idx(id)); reset(); setRunObjective(); run.dist = objectiveDist; pasada.enter(false); },
        // LA LIBRETA, igual que en `abrirMision`: EL PULSO arma su examen con las piruetas
        // APRENDIDAS, y estos verbos no pasan por ahi. Sin esto la prueba salia con la libreta
        // vacia —secuencias de un solo `Z`, sin una sola pirueta— y tanto el momento de PRUEBAS
        // como la cinematica del premio mostraban otro juego que el que se juega. Se vio recien al
        // mirar el premio suelto desde el menu CINEMATICAS.
        pulso: id => {
          const i = idx(id);
          gameMode = 'cycle'; pichon = loadoutAt(i);
          loadLevel(i); reset(); setRunObjective(); run.dist = objectiveDist;
          // …Y VOLANDO. `reset()` deja `run.spd` en 6 (el avion quieto en cabecera): quien llega
          // al buque de verdad llega a velocidad de crucero, y desde que la cinematica del premio
          // mueve el mundo con `run.spd` (PLAN_CINE_PESO P2) esa diferencia se VE — el mar no
          // corria. 62 es la misma velocidad con la que el despegue entrega el avion.
          run.spd = 62;
          pulso.enter(false);
        },
        escena: id => { if (SCENES[id]) { dialogue.startSeq(txEscenas([SCENES[id]]), getLang()); setState('story'); } },
        // lo que se resuelve AL CARGAR (has3D con ?no3d, el idioma) no se puede cambiar en vivo:
        // el unico momento honesto es recargar con el parametro puesto.
        recarga: qs => { location.search = qs; },
        luego: (t, fn) => prbTasks.push({ t, fn }),
        sonda: (n, ...args) => {
          const f = typeof window !== 'undefined' && window['__' + n];
          if (typeof f !== 'function') { console.warn('[pruebas] no existe la sonda __' + n); return null; }
          return f(...args);
        },
        // una escritura DELIBERADA del cfg manda sobre lo que la ultima mision guardo para devolver
        cfg: over => { prefsPisadas = null; Object.assign(cfg, over); applyCfg(); },
      };
    }

    /** Cierra el juego. En Electron cierra la ventana (y con ella la app); en el build web
     *  el navegador ignora close() en una pestaña que no abrio un script — por eso vuelve a la
     *  portada, que es lo mas cercano a 'salir' que se puede hacer ahi. */
    function quitGame() {
      beep(300, 0.18, 'square', 0.05, 120);
      // en Electron le pide a la app que se cierre entera (en Mac cerrar la ventana la dejaba viva)
      try { if (window.rasanteVentana && window.rasanteVentana.salir) window.rasanteVentana.salir(); else window.close(); } catch (e) { }
      setTimeout(() => { if (!window.closed) { modeSel = modeInicial(); setState('title'); } }, 250);
    }

    // ---------- PAUSA: logica del menu ----------
    // Filas del menu principal de la pausa. GUARDAR solo tiene sentido en HISTORIA (el progreso
    // es la mision), asi que fuera de ese modo la fila directamente NO APARECE (pedido 9/8:
    // mostrarla deshabilitada solo agregaba una parada muerta al cursor).
    // EL PARLANTE Y EL TEMA, FUERA DEL VUELO (19/11, el autor: "el parlante esta encima de otra UI… quitarlo dentro del
    // juego, y que la musica se pueda mutear o cambiar en la PAUSA"): en vuelo y en la pausa la barra de arriba se
    // esconde (styles.css, body.en-juego); en los menus sigue.
    function barraEnJuego() { document.body.classList.toggle('en-juego', PAUSABLE() || paused || dlgPausa); }
    let musicaAntes = 7;
    const musicaOn = () => volSel.musica > 0;
    function musicaToggle() {
      if (musicaOn()) { musicaAntes = volSel.musica; volSel.musica = 0; } else volSel.musica = musicaAntes || 7;
      setNivel('musica', volSel.musica / 10);
      try { localStorage.setItem('rasante_vol_musica', JSON.stringify(volSel.musica)); } catch (e) { }
      beep(musicaOn() ? 620 : 300, 0.06, 'square', 0.05);
    }
    // EL LADO DE LA MUSICA, en la placa del tema de OPCIONES (9/12, el autor: "tambien poder cambiar solo instrumental,
    // solo vocal, ambas, y desactivar musica"): MIXTO → SOLO INSTRUMENTAL → SOLO VOCAL → SIN MUSICA → MIXTO. Es la misma
    // fila MUSICA EN VUELO y el mismo apagado de la musica (musicaToggle), con un click
    const MUS_MODOS = ['azar', 'instrumental', 'vocal', 'off'];
    const musModo = () => musicaOn() ? (cfg.musicaVuelo || 'azar') : 'off';
    const musModoTxt = () => ({ azar: T('optTemaAzar'), instrumental: T('optTemaInstr'), vocal: T('optTemaVocal'), off: T('optMusSin') })[musModo()];
    /** La placa del tema en la pausa (raiz y OPCIONES): solo donde la musica se puede elegir */
    const temaPausa = () => canPickMusic() ? { nombre: musicaOn() ? currentTrackName() : '', cambia: musicaOn(), modo: musModoTxt(), apagada: !musicaOn() } : null;
    function musModoPaso() {
      const v = MUS_MODOS[(MUS_MODOS.indexOf(musModo()) + 1) % MUS_MODOS.length];
      if (v === 'off') { if (musicaOn()) musicaToggle(); return; }
      if (!musicaOn()) musicaToggle();
      cfg.musicaVuelo = v; setFiltroVoz(v); temaMenuAjustar();
      try { localStorage.setItem('rasante_musica_vuelo', JSON.stringify(v)); } catch (e) { }
    }
    // EL GAS MODO (22/11, playtest): tambien en OPCIONES de la pausa, para probarlo volando (◄ ► o ENTER)
    function gasPaso(dir) {
      const n = VERT_MODOS.length;
      cfg.vert = VERT_MODOS[(VERT_MODOS.indexOf(cfg.vert) + dir + n) % n];
      try { localStorage.setItem('rasante_vert', JSON.stringify(cfg.vert)); } catch (e) { }
      beep(520, 0.05, 'square', 0.04);
    }
    const pauseRows = () => [
      { id: 'resume', label: T('pauseResume') },
      ...(suelto() ? [{ id: 'cartas', label: T('pauseCartas') }] : []),   // VER CARTAS: solo PATRIA y CICLO
      // EL MAPA DE LAS ISLAS (desarrollo, 19/11): arriba de OPCIONES, solo volando las islas
      ...(mapaVale() ? [{ id: 'mapa', label: T('pauseMapa') }] : []),
      // EL CLIMA DE LAS ISLAS (20/11, el autor): ◄ ► (o ENTER) lo cambia en el acto (systems/islas/clima.js)
      // (LA FILA CLIMA, SOLO EN DEV — 21/11, el autor: "quitar la configuracion de clima en la demo, dejarla en dev": desde
      // PRUEBAS y el MODO DEV; no en JUEGO RAPIDO, el libro ni el tutorial)
      ...(islas.enPasillo() && islas.climaAhora() && S.test && testBack !== 'quickmenu' ? [{ id: 'clima', label: T('pauseClima', { n: islas.climaNombre() }) }] : []),
      { id: 'opciones', label: T('optTitle') },
      { id: 'controls', label: T('pauseControls') },
      ...(gameMode === 'campaign' ? [{ id: 'save', label: T('pauseSaveRow') }] : []),
      // LA PRACTICA LIBRE DEL TUTORIAL (21/11): la etapa se termina cuando el jugador quiere
      ...(libro && libro.tut && tutSys.libre() ? [{ id: 'terminar', label: T('pauseTerminar') }] : []),
      // REINICIAR (23/11, el autor: "la PAUSA, en mision o en lo que sea, debe tener la opcion para REINICIAR"):
      // lo mismo que el SI de REINTENTAR tras perder (reintentarMuerte) — mismo modo, misma mision, mismo avion
      { id: 'reiniciar', label: T('pauseReiniciar') },
      { id: 'quit', label: T('pauseQuit'), quit: true },
    ];
    // OPCIONES de la pausa (19/11, el autor: "un menu llamado OPCIONES dentro de PAUSA y ahi adentro la musica
    // y el tema"): prender o callar la musica, y cambiar de tema con ◄ ► donde se puede elegir
    let opcSel = 0;
    // filas de la vista GUARDAR: el slot nuevo (si hay lugar) + los existentes para pisar
    const pauseSaveRows = () => (saves.canSaveNew() ? [{ id: null }] : []).concat(saves.listSaves());
    const PAUSABLE = () => S.state === 'play' || S.state === 'takeoff' || S.state === 'landing' || S.state === 'momentum' || S.state === 'arena' || S.state === 'pasada' || S.state === 'pulso';
    function pauseToggle() {
      // (18/11: TAMBIEN encima de un dialogo congelado — START y ESC pausan siempre; el dialogo espera debajo)
      if (!paused && (!PAUSABLE() || cfg.devcam)) return;
      paused = !paused;
      if (paused) {
        pauseSel = 0; pauseView = 'menu'; pauseMsgT = -9;
        engineOff();                       // el motor no puede quedar rugiendo con el juego quieto
        beep(430, 0.07, 'square', 0.05, -80);
      } else beep(620, 0.06, 'square', 0.05, 80);
    }
    // EL CURSOR DEL MAPA DE LAS ISLAS (u, v: fraccion del mapa); arranca sobre el avion
    let mapaCur = null;
    const MAPA_PASO = 0.012;
    // (27/11, el autor: "lo de marcar lo quitamos, es para el modo dev. Quitemos en produccion poder moverte por el mapa… que
    // lo descubra solo. La realidad es que no tenian"): fuera del modo dev el mapa se abre y se mira, nada mas
    const mapaDev = () => typeof window !== 'undefined' && !!window.RASANTE_DEV;
    // (27/11, el autor: "si pongo el cursor o el selector con el stick me muestra el nombre de lo que es"): MIRAR el mapa con
    // el cursor —mouse, stick, Q/E de punto en punto— vale en produccion; MARCAR y SALTAR siguen siendo del modo dev
    function mapaMover(du, dv) {
      if (!mapaCur) { const d = islas.mapaDatos(null); mapaCur = d ? { u: d.avion.u, v: d.avion.v } : { u: 0.5, v: 0.5 }; }
      mapaCur = { u: Math.max(0, Math.min(1, mapaCur.u + du)), v: Math.max(0, Math.min(1, mapaCur.v + dv)) };
      beep(520, 0.03, 'square', 0.02);
    }
    /** El cursor del mapa en (u, v) (el mouse); fuera del mapa, no se toca. */
    function mapaPoner(u, v) {
      if (u < 0 || u > 1 || v < 0 || v > 1) return false;
      mapaCur = { u, v };
      return true;
    }
    /** Pixel de pantalla (el del puntero, en la grilla del canvas) → (u, v) del mapa, o null. */
    function mapaUVde(px, py) {
      const d = islas.mapaDatos(null);
      if (!d || !d.img) return null;
      const m = marcoMapa(d.img);
      return { u: (px - m.x) / m.w, v: (py - m.y) / m.h };   // (el puntero ya viene en la grilla de 480, la del mapa)
    }
    /** Q/E · L1/R1: salta al punto siguiente (lugar, base, buque, objetivo), de oeste a este. */
    function mapaPunto(dir) {
      const d = islas.mapaDatos(mapaCur);
      if (!d || !d.puntos.length) return;
      const L = d.puntos, c = mapaCur || d.avion;
      let i = d.cursor && d.cursor.punto ? L.findIndex(q => q.n === d.cursor.punto.n && q.u === d.cursor.punto.u) : -1;
      if (i >= 0) i += dir;
      else { const j = L.findIndex(q => q.u > c.u); i = dir > 0 ? (j < 0 ? 0 : j) : (j < 0 ? L.length - 1 : j - 1); }
      i = (i % L.length + L.length) % L.length;
      mapaCur = { u: L[i].u, v: L[i].v };
      beep(560, 0.03, 'square', 0.02);
    }
    /** MARCAR EL OBJETIVO donde esta el cursor (pegado al punto, si hay uno cerca): la brujula y la marca del
     *  pasillo lo señalan y se sigue volando. Sobre la marca que ya estaba, la borra. */
    function mapaMarcar() {
      if (!mapaDev()) return;
      if (!mapaCur) { beep(160, 0.06, 'square', 0.04); return; }
      const d = islas.mapaDatos(mapaCur), c = d && d.cursor;
      if (!c) return;
      if (d.marca && Math.hypot(d.marca.u - mapaCur.u, d.marca.v - mapaCur.v) < 0.006) { mapaBorrar(); return; }
      const p = c.punto, n = p ? p.n : c.lat + ' ' + c.lon;
      islas.marcar(p ? p.u : mapaCur.u, p ? p.v : mapaCur.v, p ? p.n : T('mapaMarcaPunto'));
      mapaCur = null; pauseView = 'menu'; pauseToggle();
      cartel(T('islasMarcado'), P.accent, n);
      beep(760, 0.08, 'square', 0.05);
    }
    function mapaBorrar() {
      if (!mapaDev()) return;
      islas.desmarcar();
      cartel(T('islasMarcaBorrada'), P.dim);
      beep(400, 0.06, 'square', 0.05);
    }
    /** IR AHI (I / △ / click derecho / ruedita): el avion salta al cursor, como antes hacia ENTER. */
    function mapaSaltar() {
      if (!mapaDev()) return;
      if (!mapaCur) { beep(160, 0.06, 'square', 0.04); return; }
      islas.mapaIr(mapaCur.u, mapaCur.v); mapaCur = null; pauseView = 'menu'; pauseToggle();
      beep(600, 0.06, 'square', 0.05);
    }
    function pauseNav(dir) {
      if (pauseView === 'mapa') { mapaMover(0, dir * MAPA_PASO); return; }
      if (pauseView === 'menu') { const n = pauseRows().length; pauseSel = (pauseSel + dir + n) % n; }
      else if (pauseView === 'opciones') { if (optEdit || avisoRestaurar) return; optMouse = false; const f = pausaFilas(), n = f.length; opcSel = Math.min(opcSel, n - 1);
        for (let k = 0; k < n; k++) { opcSel = (opcSel + dir + n) % n; if (!pausaEsHead(f[opcSel])) break; } }
      else if (pauseView === 'cartas') { cartasLeer = Math.max(0, Math.min(cartasLeerMax, cartasLeer + dir * 30)); return; }
      else if (pauseView === 'save') {
        const n = pauseSaveRows().length;
        if (n) saveSel = (saveSel + dir + n) % n;
      } else if (pauseView === 'controls') { ctrlNav(dir); return; }   // ▲▼: el switch TECLADO ↔ JOYSTICK (en PIRUETAS, el scroll)
      else return;
      beep(520, 0.05, 'square', 0.04);
    }
    /** Izquierda / derecha en la pausa: en VER CARTAS, pasar de carta (en el menu no hacen nada). */
    function pauseLado(dir) {
      if (pauseView === 'mapa') { mapaMover(dir * MAPA_PASO * 0.6, 0); return; }
      if (pauseView === 'controls') { ctrlTabMover(dir); return; }
      if (pauseView === 'menu') { const r = pauseRows()[pauseSel]; if (r && r.id === 'clima') { islas.climaPaso(dir); beep(520, 0.05, 'square', 0.04); return; } }
      if (pauseView === 'opciones') {
        if (avisoRestaurarTecla('lado')) return;
        if (!optEdit) { if (dir > 0) pauseConfirm(); return; }   // (8/12) ► sobre la fila = entrar, como en OPCIONES
        const r = pausaFilas()[opcSel]; if (r && !r.open) { rowChange(r, dir); beep(520, 0.04, 'square', 0.03); } return; }
      if (pauseView !== 'cartas' || cartasN < 2) return;
      const s2 = Math.max(0, Math.min(cartasN - 1, cartasSel + dir));
      if (s2 === cartasSel) return;
      cartasSel = s2; cartasLeer = cartasLeerV = 0; cartasCrece = 0;
      beep(520, 0.05, 'square', 0.04);
    }
    function pauseConfirm() {
      if (pauseView === 'opciones') {
        const f = pausaFilas(), r0 = f[Math.min(opcSel, f.length - 1)];
        if (avisoRestaurarTecla('ok')) return;
        if (!optEdit && r0 && r0.open === 'restaurar') { abrirRestaurar(); return; }
        if (!optEdit && r0 && r0.open === 'controles') { pauseView = 'controls'; ctrlFoco = 'lista'; beep(600, 0.06, 'square', 0.05); }
        else if (optEdit || (r0 && !r0.head)) optEditar(r0);   // (8/12) ENTER toma el valor de la fila, o lo suelta
        return;
      }
      if (pauseView === 'controls' && ctrlEnter()) return;
      if (pauseView === 'controls' || pauseView === 'cartas') { ctrlFoco = 'lista'; pauseView = 'menu'; beep(400, 0.06, 'square', 0.05); return; }
      if (pauseView === 'save') { doSave(); return; }
      // ENTER en el mapa: si hay cursor, el avion va ahi y se sigue volando
      // ENTER en el mapa: MARCA EL OBJETIVO ahi (19/11; el salto paso a I / △ / click derecho)
      if (pauseView === 'mapa') { mapaMarcar(); return; }
      const r = pauseRows()[pauseSel];
      if (r.id === 'resume') pauseToggle();
      else if (r.id === 'controls') { pauseView = 'controls'; beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'clima') { islas.climaPaso(1); beep(520, 0.05, 'square', 0.04); }
      else if (r.id === 'mapa') { pauseView = 'mapa'; mapaCur = null; beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'opciones') { pauseView = 'opciones'; optEdit = false; opcSel = Math.max(0, pausaFilas().findIndex(x => !x.head)); beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'cartas') { pauseView = 'cartas'; cartasSel = 0; cartasCrece = 0; cartasLeer = cartasLeerV = 0; beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'save') { pauseView = 'save'; saveSel = 0; beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'terminar') { tutTermina = true; tutFinT = 0; pauseToggle(); }   // (25/11, el autor: "apreté terminar etapa y no me sacó"): sale ya, sin los 4 s de vuelo del final
      else if (r.id === 'reiniciar') {
        paused = false;
        if (dlgPausa) { dlgPausa = false; lecFoco = null; callarRadio(); retenerRadio(false); }
        reintentarMuerte();
        beep(600, 0.09, 'square', 0.05);
      }
      else if (r.id === 'quit') {
        // SALIR: la partida muere aca (sin guardado implicito — guardar es una decision del
        // jugador, no un efecto colateral de irse)
        paused = false;
        if (S.test) salirTest();
        else if (libro) volverAlLibro();
        else { setState('modeselect'); modeSel = modeInicial(); }
        beep(400, 0.09, 'square', 0.05);
      }
    }
    function pauseBack() {
      if (pauseView === 'opciones' && avisoRestaurarTecla('atras')) return;
      if (pauseView === 'opciones' && optEdit) { optEdit = false; beep(420, 0.05, 'square', 0.04); return; }
      if (pauseView !== 'menu') { ctrlFoco = 'lista'; pauseView = 'menu'; beep(400, 0.06, 'square', 0.05); return; }
      pauseToggle();                       // ESC sobre el menu raiz = reanudar
    }
    /** VER CARTAS (18/10, el autor: "ver todas las seleccionadas hasta el momento… separar en dos grupos,
     *  activas y usadas"). Las que quedan en la libreta son activas; las de uso, usadas — salvo las que todavia
     *  esperan: la llamada a la Chancha sin pedir, el barrido de Mirage corriendo, el Learjet sin oleada.
     *  De las que se juntan (dos +1 CHANCHA y una sola llamada pedida), las primeras son las gastadas. */
    function cartasDeLaCorrida() {
      const quedan = { chancha1: run.chanchaGratis || 0, fenix: run.fenix || 0 };
      const total = {};
      for (const id of cartasRun) total[id] = (total[id] || 0) + 1;
      const visto = {}, activas = [], usadas = [];
      for (const id of cartasRun) {
        const c = CARTAS_SUELTAS.find(x => x.id === id);
        if (!c) continue;
        visto[id] = (visto[id] || 0) + 1;
        let viva = !c.uso;
        if (id in quedan) viva = visto[id] > total[id] - quedan[id];
        if (id === 'mirage') viva = (run.mirageHasta || 0) > kmCorrida() && visto[id] === total[id];
        // las repetidas (dos +1 CHANCHA) van en una sola mini, con su cantidad
        const lista = viva ? activas : usadas, ya = lista.find(x => x.id === id);
        if (ya) ya.n++; else lista.push({ ...c, n: 1 });
      }
      return { activas, usadas };
    }
    /** Guarda (slot nuevo o pisando el elegido) y vuelve al menu raiz con el flash de confirmacion. */
    function doSave() {
      // LOS SAVES (S2). Hoy la fila GUARDAR solo existe en campaña y las herramientas corren en
      // otro modo, asi que este candado no deberia poder dispararse — y va igual: es la clase de
      // regla que se rompe sola el dia que alguien haga la fila visible en otro modo, y ahi el
      // sintoma seria una partida de otro pisada por una prueba.
      if (sinRastro()) { beep(140, 0.09, 'square', 0.05); return; }
      // EL DESGASTE VIAJA CON LA PARTIDA. Sin esto el avion se cura solo al cargar: la cicatriz
      // es de la campaña, no de la sesion.
      const d = { camp: curCampaign, level: curLevel, score: Math.floor(run.score), lives: run.lives,
        ups: pichon.slice(), desg: { i: desgaste.impactos, m: desgaste.misiones } };
      const row = pauseSaveRows()[saveSel];
      if (!row) return;
      if (row.id === null) saves.saveGame(d); else saves.overwriteSave(row.id, d);
      pauseMsgT = pauseT; pauseView = 'menu';
      beep(880, 0.12, 'square', 0.06);
    }

    // ---------- MENU DE HISTORIA: filas y carga de partidas ----------
    // El menu va por SECCIONES (encabezado + filas), y CONTINUAR entero DESAPARECE cuando no hay
    // partidas guardadas (pedido 10/8): una seccion vacia no explica nada que el jugador pueda
    // hacer — la primera vez que abris HISTORIA lo unico que hay es empezar.
    // `head` marca encabezado: el cursor no se para ahi (ver campNav).
    // LA DEMO (12/10): con la campaña BLOQUEADA (data/libro_vuelo.js) el menu son dos secciones —
    // CAMPAÑAS, con la de Mateo en gris y su candado, y el LIBRO DE VUELO con las salidas reales—, y
    // CONTINUAR no aparece: no hay partida que retomar de una campaña que no se juega.
    // …Y EN DOS NIVELES (16/10, el autor: "campañas y libro de vuelo son dos puntos de menu que describen
    // lo que son, y DENTRO de estos el listado de cada cosa, no en la misma pantalla"). `campVista`:
    // 'raiz' (las dos puertas), 'campanas' (continuar + las campañas) o 'libro' (las salidas). El ATRAS
    // de adentro vuelve a la raiz, con el cursor sobre la puerta de la que se vino.
    let campVista = 'raiz', campDia = 0;
    // EL LIBRO DE DOS MANERAS (29/11, el autor: "permitir agrupar por fechas o por misiones, y volver a los nombres de
    // las misiones con el detalle dentro"): POR FECHAS (los dias, como desde el 26/11) o POR MISIONES (una fila por
    // salida con su NOMBRE, en orden de fecha; al entrar, su detalle). Se cambia con ◄ ► y queda guardado.
    const LIBRO_ORDEN_KEY = 'rasante_libro_orden';
    let libroOrden = (() => { try { return localStorage.getItem(LIBRO_ORDEN_KEY) === 'misiones' ? 'misiones' : 'fechas'; } catch (e) { return 'fechas'; } })();
    // LOS DIAS DEL LIBRO: las salidas (y las que vienen) agrupadas por fecha, en orden. Cada item es la fila de siempre
    // (`libro` k / `proxima` k). (las que no estan en LIBRO_ABIERTAS, en gris y EN DESARROLLO — 23/11; DEV las abre todas;
    // las que vienen, PROXIMAMENTE tambien en la FULL — 21/11)
    const MESES_LIBRO = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
    const diaDe = f => { const m = /^(\d+).*?DE ([A-ZÁÉÍÓÚ]+) DE (\d{4})/.exec(f || ''); return m ? +m[3] * 10000 + (MESES_LIBRO.indexOf(m[2]) + 1) * 100 + +m[1] : 99999999; };
    let diasCache = null;
    function diasLibro() {
      if (diasCache) return diasCache;
      const items = [
        ...LIBRO_VUELO.map((m, k) => ({ id: 'libro', k, fecha: m.fecha, disabled: !DEV && !TODO && !(FULL ? LIBRO_ABIERTAS : LIBRO_ABIERTAS_DEMO).includes(m.id) })),   // (la demo, NO FULL: una salida por avion)
        ...LIBRO_PROXIMAS.map((m, k) => ({ id: 'proxima', k, fecha: m.fecha ? m.fecha.es : '', disabled: true })),
      ];
      // DISPONIBLES Y PROXIMAMENTE (1/12, el autor: "separame el listado con seccion DISPONIBLES y PROXIMAMENTE"): los dias
      // se arman aparte para las que se juegan y para las que no —un mismo dia puede quedar en las dos secciones—, y van
      // primero los disponibles. `prox` marca el dia de la seccion de abajo.
      const agrupar = (lista, prox) => {
        const dias = [];
        for (const it of lista) { let g = dias.find(d => d.fecha === it.fecha); if (!g) dias.push(g = { fecha: it.fecha, items: [], prox }); g.items.push(it); }
        return dias.sort((a, b) => diaDe(a.fecha) - diaDe(b.fecha));
      };
      return (diasCache = [...agrupar(items.filter(x => !x.disabled), false), ...agrupar(items.filter(x => x.disabled), true)]);
    }
    /** Las filas del libro: las que se juegan arriba, sin encabezado (1/12, el autor: "quitemos la seccion disponibles
     *  porque es obvio"), y abajo, debajo del encabezado PROXIMAMENTE, las que no. */
    const conSecciones = grupos => {
      const disp = grupos.filter(g => !g.prox).flatMap(g => g.filas), prox = grupos.filter(g => g.prox).flatMap(g => g.filas);
      return [...disp, ...(prox.length ? [{ head: 'libroSecProximas' }, ...prox] : [])];
    };
    /** El dia (indice de diasLibro) donde esta la salida `k` del libro. */
    const diaDeSalida = k => diasLibro().findIndex(g => g.items.some(x => x.id === 'libro' && x.k === k));
    const campRows = () => campVista === 'campanas' ? (CAMPANA_BLOQUEADA && !TODO ? [
      { id: 'c1', disabled: true },
      { id: 'back', back: true, sub: true },
    ] : [
      ...(saves.listSaves().length ? [{ head: 'campSecContinue' }, { id: 'continue' }] : []),
      { head: 'campSecNew' },
      { id: 'c1' },
      // { id: 'c2', disabled: !CAMPAIGNS[1].enabled },
      { id: 'back', back: true, sub: true },
    ]) : campVista === 'tutorial' ? [
      // EL TUTORIAL (data/tutorial.js): cada etapa abre la siguiente (en DEV, todas abiertas)
      ...TUTORIAL_ETAPAS.map((m, k) => ({ id: 'tut', k, hecha: etapaHecha(k), disabled: !DEV && !FULL && k > 0 && !etapaHecha(k - 1) })),
      { id: 'back', back: true, tut: true },
    ] : campVista === 'libro' && libroOrden === 'misiones' ? [
      // POR MISIONES (29/11): todas sueltas, con el nombre, en el orden de los dias
      ...conSecciones(diasLibro().map(g => ({ prox: g.prox, filas: g.items.map(x => ({ ...x, porMision: true })) }))),
      { id: 'back', back: true, sub: true },
    ] : campVista === 'libro' ? [
      // POR DIA (26/11, el autor: "metamos los que ocurrieron el mismo dia en un agrupador por dia"): una fila por fecha,
      // en orden; la de un dia con una sola salida ES esa salida, y la de un dia con varias se abre (`dia`) y adentro
      // estan sus salidas con el nombre. Las que vienen (PROXIMAMENTE) se mezclan por fecha con las que se juegan
      ...conSecciones(diasLibro().map((g, i) => ({ prox: g.prox, filas: [g.items.length === 1 ? g.items[0] : { id: 'dia', g: i, fecha: g.fecha, n: g.items.length, juegan: g.items.filter(x => !x.disabled).length, disabled: g.items.every(x => x.disabled) }] }))),
      { id: 'back', back: true, sub: true },
    ] : campVista === 'dia' ? [
      ...((diasLibro()[campDia] || { items: [] }).items.map(x => ({ ...x, enDia: true }))),
      { id: 'back', back: true, dia: true },
    ] : [
      { id: 'secCampanas' },
      { id: 'secLibro' },
      { id: 'back', back: true },      // la salida de la pantalla, a la vista (ver quickRows)
    ];
    /** Cambia de nivel en HISTORIA y deja el cursor sobre `fila` (o en la primera elegible). */
    function campIr(vista, fila) {
      campVista = vista;
      // con la campaña BLOQUEADA (la demo) la raiz arranca sobre el LIBRO DE VUELO: es lo que se juega
      if (!fila && vista === 'raiz' && CAMPANA_BLOQUEADA && !TODO) fila = r => r.id === 'secLibro';
      // al ENTRAR al tutorial, el cursor va SIEMPRE a la primera etapa (19/11, el autor: "apenas entramos al menu de
      // tutorial, seleccionar el primer punto"). Al volver de una etapa se queda sobre la siguiente (volverAlLibro).
      if (!fila && vista === 'tutorial') fila = r => r.id === 'tut' && r.k === 0;
      const rows = campRows(), i = fila ? rows.findIndex(fila) : -1;
      campSel = i >= 0 ? i : campFirstSel();
    }
    /** ◄ ► en el LIBRO DE VUELO (o adentro de un dia): pasa de POR FECHAS a POR MISIONES y vuelta, con el cursor
     *  sobre la misma salida (o el dia que la tiene). */
    function campLado() {
      if (campVista !== 'libro' && campVista !== 'dia') return;
      const r = campRows()[campSel] || {};
      const k = r.id === 'libro' || r.id === 'proxima' ? { id: r.id, k: r.k }
        : r.id === 'dia' ? (diasLibro()[r.g] || { items: [] }).items[0] : null;
      libroOrden = libroOrden === 'fechas' ? 'misiones' : 'fechas';
      try { localStorage.setItem(LIBRO_ORDEN_KEY, libroOrden); } catch (e) { }
      const esa = x => k && x.id === k.id && x.k === k.k;
      if (libroOrden === 'misiones') campIr('libro', r.back ? r2 => r2.back : esa);
      else campIr('libro', r.back ? r2 => r2.back : r2 => esa(r2) || (r2.id === 'dia' && diasLibro()[r2.g].items.some(esa)));
      beep(560, 0.05, 'square', 0.04);
    }
    /** Sube un nivel en HISTORIA (ATRAS o ESC adentro de una seccion). */
    function campAtras() {
      if (campVista === 'tutorial') { modeSel = MODES.indexOf('tutorial'); setState('modeselect'); beep(400, 0.06, 'square', 0.05); return; }
      // de adentro de un DIA se vuelve al libro, sobre ese dia
      if (campVista === 'dia') { const g = campDia; campIr('libro', r => r.id === 'dia' && r.g === g); beep(400, 0.06, 'square', 0.05); return; }
      const de = campVista === 'libro' ? 'secLibro' : 'secCampanas';
      campIr('raiz', r => r.id === de); beep(400, 0.06, 'square', 0.05);
    }
    /** Mueve el cursor SALTEANDO encabezados (mismo criterio que OPCIONES). */
    function campNav(dir) {
      const rows = campRows();
      let i = campSel;
      for (let k = 0; k < rows.length; k++) {
        i = (i + dir + rows.length) % rows.length;
        if (!rows[i].head) break;
      }
      campSel = i;
      beep(520, 0.05, 'square', 0.04);
    }
    function campConfirm() {
      const r = campRows()[campSel];
      if (!r || r.head) return;
      if (r.disabled) { beep(140, 0.09, 'square', 0.05); return; }
      // ATRAS deja el cursor del menu principal SOBRE la fila de la que se vino: volver no puede
      // costar volver a buscar donde estabas.
      // el ATRAS de adentro de una seccion vuelve a la raiz de HISTORIA, sobre la seccion
      if (r.id === 'back' && (r.sub || r.tut || r.dia)) { campAtras(); return; }
      if (r.id === 'dia') { campDia = r.g; campIr('dia'); beep(600, 0.06, 'square', 0.05); return; }
      if (r.id === 'back') { modeSel = MODES.indexOf('campaign'); setState('modeselect'); beep(400, 0.06, 'square', 0.05); return; }
      if (r.id === 'secCampanas') { campIr('campanas'); beep(600, 0.06, 'square', 0.05); return; }
      if (r.id === 'secLibro') { campIr('libro'); beep(600, 0.06, 'square', 0.05); return; }
      if (r.id === 'continue') { savesSel = 0; setState('saves'); beep(600, 0.06, 'square', 0.05); }
      else if (r.id === 'c1') { startCampaign(); beep(700, 0.08, 'square', 0.05); }
      else if (r.id === 'libro') { abrirLibro(r.k); beep(700, 0.08, 'square', 0.05); }
      else if (r.id === 'tut') { abrirTutorial(r.k); beep(700, 0.08, 'square', 0.05); }
    }

    // ---------- EL LIBRO DE VUELO (data/libro_vuelo.js) ----------
    // CONTEXTO → ELEGIR AVION → VOLAR → LO QUE PASÓ → de vuelta al libro. Se vuela como una mision
    // suelta ('cycle': el embudo objetivo → recuento → epilogo ya existe) pero NO es herramienta:
    // `S.test` queda apagado — no hay sello de PRUEBA, y lo que se juega cuenta.
    function abrirLibro(k) {
      if (!prepararLibro(k)) return;
      initStory(LIBRO_VUELO[k].contexto); setState('story');
    }
    /** La salida `k` lista para volar, sin el contexto (lo usa REINTENTAR: la segunda vez no se cuenta de nuevo). */
    function prepararLibro(k) {
      const m = LIBRO_VUELO[k];
      if (!m) return false;
      libro = { k, av: null };
      gameMode = 'cycle'; S.test = false;
      islas.activar(false);   // (la busqueda del mar abierto las prende sola cuando llega a la zona)
      startCiclo = null;   // (lo mismo que el tutorial: el arranque guardado de CICLO no es de esta salida)
      loadLevel(nivelLibro(k));
      // TODA SALIDA DEL LIBRO DESPEGA (21/11, el autor). 28/11: "las misiones TODAS NO DESPEGAN" — el `start` en vuelo que
      // dejaba el tutorial (la etapa 4, el reintentar) o la opcion ARRANQUE se colaba aca y se salia volando
      cfg.start = 'runway';
      return true;
    }
    /** UNA ETAPA DEL TUTORIAL: sin contexto ni eleccion — despega derecho, TERO solo en el A-4B. */
    /** `desde` (25/11, el autor: "si perdes contra un Harrier tenes que empezarlo todo otra vez; deberias empezar por la parte
     *  donde moriste"): el paso desde el que se retoma — ya en el aire, sin repetir el despegue ni lo anterior. */
    function abrirTutorial(k, desde = 0, hundio = false) {
      if (!TUTORIAL_ETAPAS[k]) return;
      // (27/11, el autor: "mori en el escape y al reiniciar no hay enemigos"): lo que viene DESPUES de la suelta (el escape, la
      // nafta, la Chancha) necesita el buque hundido y la fase de escape; la corrida nueva arranca sin eso. Se retoma desde el
      // paso del buque, que ya arranca cerca (ver mas abajo)
      // (28/11, el autor: "si ya bombardee al barco y salio bien, y me matan escapando, que reinicie en escapar, no el
      // bombardeo"): con el buque ya hundido (`hundio`) se retoma donde se murio, del otro lado del buque (mas abajo)
      let trasBuque = 0;
      { const ps = TUTORIAL_ETAPAS[k].pasos || [], kb = ps.findIndex(p => p.cuando && p.cuando.faltan != null);
        if (kb >= 0 && desde > kb) { if (hundio) trasBuque = desde - kb; else desde = kb; } }
      libro = { k, av: null, tut: true, desde };
      gameMode = 'cycle'; S.test = false;
      // LA ETAPA 4 (20/11) se vuela sobre LAS ISLAS; las otras, en el pasillo (y apagan las islas que hubiera dejado PRUEBAS)
      islas.activar(!!TUTORIAL_ETAPAS[k].islas, true);
      // (18/11, "no arranco despegando"): el arranque que CICLO se guarda mientras encadena blancos en vuelo no
      // puede colarse aca — el reset lo devolvia DESPUES de que la etapa pidiera pista, y se arrancaba volando
      startCiclo = null;
      loadLevel(nivelTut(k));
      // (de cero si se entra a la etapa; retomada desde el paso donde se murio, si es un REINTENTAR — 25/11)
      if (desde > 0) cfg.start = 'air';
      libroAvSel = 0;
      libroDespegar();
      // (27/11, el autor: "mori en la etapa de la pasada, y al reintentar tardo muchisimo hasta que el tutorial me dijo que
      // hacer"): si el paso donde se retoma espera el buque (`cuando.faltan`), se arranca casi ahi — no a 9 km de vuelo vacio
      { const pd = (TUTORIAL_ETAPAS[k].pasos || [])[desde], q = pd && pd.cuando;
        if (desde > 0 && q && q.faltan != null && objectiveDist > 0) run.dist = Math.max(run.dist, objectiveDist * (1 - q.faltan) - 250); }
      // …EL BUQUE YA HUNDIDO: la vuelta, pasado el buque, con sus enemigos (la fase `vuelta`). En el escape mismo, recien
      // pasado; si se murio despues (la nafta, la Chancha), ya lejos, en el mar calmo
      if (trasBuque && objectiveDist > 0) {
        blancoSys.terminarEscape(); run.climaxHecho = 1;
        run.dist = trasBuque > 1 ? objectiveDist * 1.36 : objectiveDist + 1;
        run.nextSpawn = 320; run.nextBomb = 260;
      }
      // LA ETAPA 4 SALE DE PUERTO ARGENTINO SIN SECUENCIA (25/11): ya en el aire, a la altura de salida sobre la cabecera de
      // la BAM MALVINAS y con el tren abajo, que se guarda solo — como si recien hubiera levantado. Ahi reaparece tambien
      if (TUTORIAL_ETAPAS[k].desdePuerto && cfg.start === 'air') {
        const p = SOBREVUELO.pista;
        islas.irA({ lon: p.lon, lat: p.lat, alt: AIR_START_Y, rumbo: p.rumbo, inicio: true });
        run.gear = 1;
      }
    }
    /** Termina el contexto: a elegir el avion — SOLO SI HAY QUE ELEGIR (autor, 13/10: "si son todos
     *  iguales no pongas nada; si son iguales pero tienen diferentes configuraciones quiza si; si podes
     *  manejar entre Dagger o Skyhawk, ahi si"). Hay eleccion cuando la salida trae mas de un par
     *  avion + carga distinto; si todos son el mismo avion con la misma carga, despega derecho con el
     *  primero (las chapas siguen yendo al escuadron, ver libroRoster). */
    function libroElegir() {
      libroAvSel = 0; libroCap = { sel: -1, abre: false };
      const m = libroDef();
      // (…o la misma salida a OTRA HORA: EL RESCATE DEL BELGRANO, dos Neptune iguales en dos salidas — 21/11)
      const distintos = new Set(m.aviones.map(a => a.plane + '|' + a.carga + '|' + (a.hora || ''))).size;
      if (distintos > 1) setState('libroavion'); else libroDespegar();
    }
    // LOS ICONOS DEL AVION CON EL TECLADO (23/11, el autor: "si presiono derecha o izquierda voy pasando por encima de los
    // items uno a uno: primero aparece el selector amarillo en un item y al presionar nuevamente se abre el detalle"):
    // ← → recorren la tira de capacidades; el primer toque marca, desde el segundo se ve el detalle del marcado. ↑ ↓
    // vuelven a la lista de aviones (y sueltan el selector). ENTER despega, como siempre.
    let libroCap = { sel: -1, abre: false };
    function libroCapNav(dir) {
      const a = libroDef().aviones[libroAvSel], pl = a && PLANES.find(p => p.key === a.plane);
      const n = pl ? capacidadesDe(pl, getLang()).length : 0;
      if (!n) return;
      if (libroCap.sel < 0) libroCap = { sel: dir > 0 ? 0 : n - 1, abre: false };
      else libroCap = { sel: (libroCap.sel + dir + n) % n, abre: true };
      beep(560, 0.04, 'square', 0.035);
    }
    function libroAvNav(dir) {
      libroCap = { sel: -1, abre: false };
      const n = libroDef().aviones.length;
      libroAvSel = (libroAvSel + dir + n) % n;
      beep(520, 0.05, 'square', 0.04);
    }
    /** Despega con el avion elegido. EL ESCUADRON ES LA ESCUADRILLA REAL: tantos aviones como volaron
     *  (`cfg.squad` de la salida), todos PILOTO, y lo que los distingue es la chapa — la elegida al
     *  mando y las demas detras, en el orden de la lista (ver el roster en `reset`). */
    function libroDespegar() {
      const m = libroDef(), av = m.aviones[libroAvSel];
      if (!av) return;
      // EL TRAMO de una salida con `lanzamiento` (EL INVINCIBLE) sale del ROL del avion elegido: el que
      // lanza arranca en 'super'; el que escolta, en 'sigue' (detras de los Super Etendard)
      libro.av = libroAvSel; libro.escAviso = false;
      libro.tramo = !m.lanzamiento ? null : av.rol === 'escolta' ? 'sigue' : 'super';
      superPasa = null;
      // (5/12, el autor: "si elijo skyhawk ya volar directamente custodiando el misil. Si elijo superetendard volar desde
      // el inicio hasta el lanzamiento del misil"): el A-4C ya no despega ni carga del Hercules — arranca EN VUELO unos
      // segundos antes del punto de lanzamiento, el Super Etendard le pasa y suelta el Exocet (pasoSigue). El Super
      // Etendard despega como siempre y su mision cierra al lanzar (exoSaleT)
      const escoltaAire = !!m.lanzamiento && av.rol === 'escolta';
      if (m.lanzamiento) cfg.start = escoltaAire ? 'air' : 'runway';
      selPlane = Math.max(0, PLANES.findIndex(p => p.key === av.plane));
      cfg.carga = av.carga;
      if (av.squad) cfg.squad = av.squad;   // cada avion trae su escuadrilla (la de la salida si no dice)
      reset(); setRunObjective();
      run.t = 0; fadeT = 1.0; sfxOne('lv1');
      setState(afterBrief());
      if (escoltaAire) {
        run.dist = Math.max(0, objectiveDist * m.lanzamiento - Math.max(55, run.spd) * (SUPER_PASA + ESCOLTA_ANTES_S));
        run.nextSpawn = 320; run.nextBomb = 260;
      }
      if (S.state === 'takeoff') rotLibro = armarRotulo();
      if (m.busqueda) islas.precargar();   // (la busqueda entra al mapa a mitad de vuelo: que ya este cargado)
      beep(880, 0.12, 'square', 0.06);
    }
    /** El roster y las chapas de la salida en curso, con el avion elegido al mando. */
    function libroRoster() {
      const m = libroDef(), n = Math.max(1, cfg.squad | 0);
      // la elegida al mando y despues las demas en el orden de la lista, dando la vuelta si volaron
      // mas aviones que chapas (la PLYMOUTH: cinco Dagger y dos escuadrillas — se alternan, porque no
      // se sabe de cual era el que volvio por el parabrisas)
      // (un avion con `chapas` propias —EL INVINCIBLE: los cuatro A-4C— trae su escuadrilla entera)
      const av = m.aviones[libro.av || 0];
      // (si no, las chapas de los aviones de su mismo TIPO: un Super Etendard no lleva la placa de un A-4C)
      const igual = m.aviones.filter(a => !av || a.plane === av.plane);
      const ch = av && av.chapas ? av.chapas : igual.map(a => a.chapa), i0 = av && av.chapas ? 0 : Math.max(0, igual.indexOf(av));
      const orden = Array.from({ length: n }, (_, i) => ch[(i0 + i) % ch.length]);
      // LOS PILOTOS (17/11, data/pilotos_generales.js): ya no todos PILOTO con la cara de Esteban — cada
      // salida baraja los generales con su id (siempre la misma escuadrilla) y reparte uno por avion
      const pool = pilotosDe(av && av.plane).map(p => p.nombre);   // (6/12: las salidas con A-4 llevan a los de los Skyhawk)
      for (let h = Math.abs(hashTexto(m.id)) || 1, i = pool.length - 1; i > 0; i--) {
        h = (Math.imul(h, 1103515245) + 12345) >>> 0;
        const j = h % (i + 1); [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      // AL MANDO, ESTEBAN (17/11, el autor: "usemos a Esteban como piloto base"); detras, los generales.
      // En el TUTORIAL vuela TERO (18/11, el autor): el Turco y el Pichon le hablan a el
      const jefe = libro && libro.tut ? 'TERO' : 'ESTEBAN';
      return { roster: Array.from({ length: n }, (_, i) => i === 0 ? jefe : pool[(i - 1) % pool.length]), chapas: orden };
    }
    /** LAS VIDAS QUE SE PUEDEN VOLAR (6/12, el autor, EL INVINCIBLE con el A-4C: "DEBE QUEDAR 1 SOLO mas el jugador con vida
     *  como sucedio en la vida real. Asi que uno nunca es jugable ni tampoco puede morir, debe volar y esquivar"): de los 4
     *  A-4C, uno vuelve con vos y no es un relevo — toda la decision del relevo (canRelevo) cuenta sin el. */
    const vidasJugables = () => run.lives - (libroEnTramo() === 'sigue' || libroEnTramo() === 'escolta' ? 1 : 0);
    /** EN QUE TRAMO va una salida con `lanzamiento` (hoy EL INVINCIBLE): 'super' si se eligio el Super
     *  Etendard (hasta el Pulso, que cierra la mision); con el A-4C, 'sigue' detras de los Super Etendard
     *  y 'escolta' desde que sueltan el Exocet. null en las salidas comunes. */
    /** EL BUQUE DE LEJOS en el Pulso del Super Etendard (`pulsoLejos`): el Exocet se suelta a 20-30
     *  millas, y en el parabrisas el blanco tiene que verse chico. */
    // ---------- EL EXOCET (autor, 16/10) ----------
    // La diferencia con la bomba: no se calibra la altura ni te podes pasar. Adentro de las 30 millas
    // (EXOCET_ALCANCE_KM) se lanza cuando uno quiere, y lanzarlo ES entrar al PULSO: la prueba es
    // cargarle las coordenadas. Bien hecha, el misil va recto y siempre pega; mal hecha, se va para
    // otro lado y la mision se pierde (systems/pulso.js `exocetErrado`).
    // (EL INVINCIBLE no entra aca: su lanzamiento esta guionado en un punto de la ida — `lanzamiento`.)
    let exocetAvisado = false, exocetLejos = false;
    // ---------- LA ZONA DE LANZAMIENTO (EL INVINCIBLE, 23/11) ----------
    // El autor: "la llegada a la zona del exocet debe ser anunciada… debo 'prepararme'"; "que el jugador deba activar el
    // PULSO para lanzar el exocet como cuando se lanza una bomba solo que la mira es diferente". Ya no se entra solo en
    // `lanzamiento`: PATRIA 2 avisa EXO_AVISO_S antes, en `lanzamiento` se abre la zona (la mira recta del Exocet y la
    // tecla de soltar lo lanzan → el PULSO de la configuracion) y se cierra en EXO_CIERRE del tramo que queda hasta el
    // buque (~7 s de vuelo; a la distancia, no al reloj: pasado el buque el relevo te mete en el climax); sin lanzar, se pierde.
    const EXO_AVISO_S = 10, EXO_ABRE_S = 4, EXO_CIERRE = 0.85, EXO_APURA_S = 3.5;   // (la zona abre EXO_ABRE_S antes de `lanzamiento`: ~9 s en total)
    const exoZona = { aviso: false, t0: -1, apura: false };
    const zonaLanzamiento = () => libroEnTramo() === 'super' && !!(curMission() && curMission().lanzamiento);
    const lanzaM = () => objectiveDist * ((curMission() && curMission().lanzamiento) || 0);
    /** ¿Estamos ADENTRO de la zona de lanzamiento? (abierta y sin vencer) */
    const cierreM = () => lanzaM() + (objectiveDist - lanzaM()) * EXO_CIERRE;
    const enZonaLanza = () => zonaLanzamiento() && exoZona.t0 >= 0 && run.dist < cierreM();
    /** Un cuadro de la zona: el aviso, la apertura, el apuro y la zona vencida (devuelve true si se perdio). */
    // ---------- LA ZONA DE BUSQUEDA (EL INVINCIBLE, 23/11) ----------
    // El autor: "la zona de busqueda debe estar marcada en la barra de arriba, en azul, donde el jugador debe ir prendiendo
    // el radar; por % de exito por segundo de busqueda, y cuanto mas cerca mas probabilidad — para que no aparezca siempre
    // a la misma distancia". Arranca BUSCA.ANTES del objetivo antes del lanzamiento y termina donde se cierra la zona. Cada
    // segundo ENTERO con el radar prendido adentro se tira el dado: P0 al entrar, P1 al final. Al acertar, el blanco queda
    // ubicado (la flecha roja, el punto rojo del radar y la brujula) y recien ahi el Exocet se puede lanzar.
    // (23/11, el autor: "si sube por encima del radar enemigo la probabilidad aumenta muchisimo, pero tiene que jugar contra
    // el tiempo que tarda el radar enemigo en encontrarlo"): arriba del techo (`run.radarVisto`, que es tambien lo que carga
    // la barra de deteccion) el dado sale ARRIBA veces mas facil, con un piso de ARRIBA_MIN — y mientras tanto te pintan.
    // (23/11, el autor: "no lo encontre nunca"): el radar dura 4 s y recarga en 25, asi que en la zona son 4 tiradas; con
    // P0 0.06 casi nunca salia al entrar. Ahora P0 0.2 → P1 0.65
    // (…y despues, 23/11, el autor: "la idea del radar es encontrarlo ANTES… si llego al limite de la zona azul ya lo encuentro
    // porque literalmente LO VEO"): la chance sube a lo largo de la zona (P0 → 1) y en su FIN queda ubicado solo, con o sin
    // radar. Por eso la zona ya no termina en el cierre del lanzamiento sino a FIN de la ventana: al verlo, todavia se lanza.
    // (25/11, el autor: "las probabilidades de encontrarlo en la zona azul son re bajas… duplica las probabilidades de todo"):
    // cada tirada vale el doble (DOBLE), con tope TOPE. Una pasada de radar al entrar a la zona: ~50% → ~80%.
    // (la zona propia: chance por segundo afuera del radar enemigo [al ras, a ALTO metros o mas], adentro arriba y al ras)
    const BUSCA_PROPIA = { FUERA: [0.15, 0.45], ALTO: 60, ARRIBA: 0.35, ABAJO: 0.08 };
    const BUSCA = { ANTES: 0.07, P0: 0.12, ARRIBA: 4, ARRIBA_MIN: 0.45, FIN: 0.5, DOBLE: 2, TOPE: 0.97 };
    // (EL SHEFFIELD, 26/11: la mision puede traer su propia zona, `buscaZona` [desde, hasta] en fraccion de la ida, sin el
    // lanzamiento lejos — ahi el Exocet se lanza en la pasada sobre el buque)
    // EL SUPER ETENDARD EN EL CICLO (3/12, el autor: "el recorrido hacia el objetivo siguiente tendra una zona de radar…
    // y habra una probabilidad de encontrar el objetivo y tirar el exocet apenas encontramos el enemigo"): cada blanco trae su
    // zona azul (CICLO_BUSCA, fraccion del tramo), el dado de siempre con el radar prendido, y ubicado se lanza ahi mismo
    const cicloExo = () => gameMode === 'cycle' && suelto() && !!run.soloExocet;
    const CICLO_BUSCA = [0.3, 0.85];
    const buscaZona = () => (cicloExo() && objectiveDist > 0 ? CICLO_BUSCA.map(f => f * objectiveDist)
      : curMission() && curMission().buscaZona && objectiveDist > 0 ? curMission().buscaZona.map(f => f * objectiveDist)
      : zonaLanzamiento() && objectiveDist > 0 ? [lanzaM() - BUSCA.ANTES * objectiveDist, lanzaM() + (cierreM() - lanzaM()) * BUSCA.FIN] : null);
    let buscaAcc = 0;
    function pasoBuscaExo(dt) {
      // SI YA SE LEE EL NOMBRE SOBRE EL BUQUE, ESTA UBICADO (25/11, el autor: "si ya visiblemente VEO al invencible… puedo
      // lanzar el exocet, no tengo ni que tirar el radar. Logica")
      if (run.soloExocet && !run.exoUbicado && S.state === 'play' && world.buqueALaVista()) { ubicarExo(); return; }
      const z = buscaZona();
      // AL FINAL DE LA ZONA YA SE VE: ubicado solo, con el radar apagado o sin radar
      if (z && run.soloExocet && !run.exoUbicado && S.state === 'play' && run.dist >= z[1]) { ubicarExo(); return; }
      if (!z || !run.soloExocet || run.exoUbicado || S.state !== 'play' || !radarP.on || run.dist < z[0] || run.dist > z[1]) { buscaAcc = 0; return; }
      buscaAcc += dt;
      while (buscaAcc >= 1) {
        buscaAcc -= 1;
        const u = (run.dist - z[0]) / Math.max(1, z[1] - z[0]);
        let p = BUSCA.P0 + (1 - BUSCA.P0) * u * u;   // sube despacio y al final es seguro
        if (run.radarVisto) p = Math.min(0.95, Math.max(BUSCA.ARRIBA_MIN, p * BUSCA.ARRIBA));
        p = Math.min(BUSCA.TOPE, p * BUSCA.DOBLE);
        // LA ZONA PROPIA (EL SHEFFIELD, 26/11, el autor: "el radar tengo que lanzarlo LEJOS, fuera del radar de ellos,
        // ALTO; y sobre el radar enemigo tengo que poder lanzarlo por debajo con menos probabilidad"): afuera del alcance
        // de su radar la chance crece con la altura; adentro, al ras, es chica (y arriba, la de siempre: te pintan)
        if (curMission() && curMission().buscaZona) {
          const fuera = rutaSys.hay() && !rutaSys.enAlcance();
          p = fuera ? BUSCA_PROPIA.FUERA[0] + (BUSCA_PROPIA.FUERA[1] - BUSCA_PROPIA.FUERA[0]) * Math.min(1, Math.max(0, plane.y / BUSCA_PROPIA.ALTO))
            : run.radarVisto ? BUSCA_PROPIA.ARRIBA : BUSCA_PROPIA.ABAJO;
        }
        if (Math.random() < p) { ubicarExo(); return; }
      }
    }
    // ---------- LAS ZONAS DE BUSQUEDA DEL NEPTUNE (libro r6, EL RESCATE DEL BELGRANO, 25/11) ----------
    // El autor: "subir X metros, usar el radar en diferentes zonas de la barra de arriba de objetivo; quitar la bandera y
    // poner signo de pregunta. El Belgrano puede aparecer en todas las zonas de la barra de manera aleatoria, y el radar
    // tiene un porcentaje de aparicion: cuanto mas alto, mas probabilidad"; "cuando lo encontramos pasamos a ISLA, y ahi
    // los buscamos". Lo que se encuentra es la MANCHA DE ACEITE (el crucero se hundio en una hora la tarde anterior: al
    // otro dia habia mancha, restos y balsas). La mision declara `zonas` (data/libro_vuelo.js): N franjas «?» en la barra,
    // y la mancha en una al azar (Math.random: cada salida distinta, no la semilla del libro). Con el radar PRENDIDO
    // adentro de una zona y por encima de ZONAS.ALT_MIN, cada segundo entero se tira el dado: en la de la mancha, P segun
    // la altura (P_BAJO al minimo → P_TECHO bajo las nubes → P_ARRIBA por encima de la capa); en las otras, VACIA_S
    // segundos de barrido la dan por vacia. Pasada la ultima zona sin contacto, la mision se pierde (death_sin_contacto).
    const ZONAS = { ARRIBA: 30, TREPA: 35, ALT_MIN: 22, P_BAJO: 0.25, P_TECHO: 0.7, P_NUBE: 0.03,   // (26/11, el autor: "la probabilidad parece baja": eran 0.1 y 0.45)
      VACIA_S: 3, IR_S: 2.6, AVISO: 0.05 };
    const zonasDef = () => (libro && !libro.tut ? libroDef().zonas || null : null);
    let zonasM = null;
    function armarZonas() {
      const d = zonasDef(), n = d.n, paso = (d.hasta - d.desde - d.largo) / Math.max(1, n - 1);
      zonasM = { lista: [], blanco: Math.floor(Math.random() * n), hallada: false, acc: 0, irT: -1, avisada: false, bajoDicho: -1, vuelta: false, ultAviso: false };
      for (let i = 0; i < n; i++) zonasM.lista.push({ f0: d.desde + i * paso, f1: d.desde + i * paso + d.largo, estado: '?', barrido: 0 });
    }
    /** La probabilidad por segundo de ver la mancha desde `alt` m (adentro de su zona, con el radar prendido). */
    function pZona(alt) {
      if (alt < ZONAS.ALT_MIN) return 0;
      // LAS NUBES LO EMPASTAN (26/11, el autor: "dale, hacelo asi con las nubes"): rinde mas cuanto mas cerca de la base de
      // las nubes, pero adentro o arriba casi no ve (antes, arriba de las nubes era donde MAS veia: premiaba lo contrario
      // del temporal). Lo mejor es subir hasta casi tocarlas
      const techo = Math.max(ZONAS.ALT_MIN + 1, ALTO.NUBES - ALTO.ESPESOR);
      if (alt > techo) return ZONAS.P_NUBE;
      return ZONAS.P_BAJO + (ZONAS.P_TECHO - ZONAS.P_BAJO) * Math.min(1, (alt - ZONAS.ALT_MIN) / (techo - ZONAS.ALT_MIN));
    }
    /** Un cuadro de las zonas. true = la mision se perdio (o se fue a la busqueda) en este cuadro. */
    function pasoZonas(dt) {
      // (26/11, el autor: "luego de eso, en vez de finalizar la mision, me reinicio"): terminada la busqueda la vuelta arranca
      // un metro antes de la meta, y la zona —todavia 'hallada'— volvia a abrir el mar abierto. Con el climax hecho, nada
      if (!zonasDef() || S.state !== 'play' || islas.enMar() || run.climaxHecho || !(objectiveDist > 0) || run.dist >= objectiveDist) return false;
      if (!zonasM) armarZonas();
      const Z = zonasM;
      // HALLADA: el cartel y, un momento despues, el fundido al mar abierto (las balsas, a ojo)
      if (Z.hallada) {
        Z.irT += dt;
        // (26/11, el autor: "conciso y claro, en verde con el check del tutorial: ENCONTRASTE LA ZONA DEL HUNDIMIENTO, y fade
        // a negro"): el cartel con el ✓ (okF de 1 a 0), y al final el fundido a negro antes del mar abierto
        cartelSostenido('zona', true, T('zona_encontrada'), '#7fe07a', { okF: Math.max(0, 1 - Z.irT / ZONAS.IR_S) });
        if (Z.irT >= ZONAS.IR_S) { cartelSostenido('zona', false); empezarBusqueda(); return true; }
        return false;
      }
      // LA VUELTA ES UNA VUELTA (26/11, el autor: "el avion de la barra debe arrancar desde la bandera y volver, pasando por
      // las zonas descartadas; y restar km arriba"): en el regreso el odometro del pasillo queda quieto (el mundo sigue
      // pasando) y la posicion en la ruta, `Z.reg.f`, BAJA con lo que se vuela — de la bandera hacia el puerto
      if (Z.reg) { Z.reg.f -= Math.max(0, run.dist - Z.reg.d) / objectiveDist; run.dist = Z.reg.d; }
      const f = zonaF(), ult = Z.reg ? Z.lista[0] : Z.lista[Z.lista.length - 1];
      // LA IDA, ARRIBA (26/11, el autor: "en la IDA conviene mantener al Neptune BIEN ARRIBA y jugar entre bajo y encima de
      // las nubes hasta encontrar la zona, no rasante; recien en ISLA baja"): al salir del despegue trepa solo hasta pasar
      // la capa de nubes (ZONAS.ARRIBA m sobre su techo); despues se maneja como siempre
      if (!Z.subio) {
        if (plane.y < ALTO.NUBES + ZONAS.ARRIBA && f < Z.lista[0].f0) plane.vy = Math.max(plane.vy, ZONAS.TREPA);
        else Z.subio = true;
      }
      if (!Z.avisada && f >= Z.lista[0].f0 - ZONAS.AVISO) { Z.avisada = true; beep(660, 0.08, 'sine', 0.05, 200); cartel(T('zona_aviso'), '#5ab4ff', T('zona_aviso_sub'), { alerta: true }); }
      // LA ULTIMA ZONA, AVISADA (26/11, el autor: "no queda claro cuando pierdo")
      if (!Z.ultAviso && (Z.reg ? f <= ult.f1 : f >= ult.f0)) { Z.ultAviso = true; beep(500, 0.1, 'square', 0.05); cartel(T('zona_ultima'), P.warn, T(Z.vuelta ? 'zona_ultima_pierde' : 'zona_ultima_vuelta'), { alerta: true }); }
      // PASASTE TODAS SIN CONTACTO: UNA VUELTA MAS (26/11, el autor: "si me pase una seccion y no encontre nada, el juego
      // deberia permitirme volver por el mismo camino para intentar nuevamente, al menos una vez"). El trayecto vuelve a
      // la primera zona con un fundido; las ya barridas sin contacto quedan apagadas. La segunda vez, se pierde.
      if (Z.reg ? f < ult.f0 - ZONAS.AVISO : f > Math.max(ult.f1, 0.985)) {
        cartelSostenido('zona', false);
        if (Z.vuelta) { die('death_sin_contacto'); return true; }
        // EL GIRO, EN LA BANDERA: desde ahi se vuelve hacia el puerto por las mismas zonas
        // (el mundo queda quieto en un tramo de mar a mitad de ruta —al lado de la meta se oscurecia y asomaba su cartel—,
        // con un fundido corto para que el salto no se vea)
        run.dist = objectiveDist * 0.5; fadeT = 0.7;
        Z.vuelta = true; Z.ultAviso = false; Z.acc = 0; Z.reg = { d: run.dist, f: 1 };
        cartel(T('zona_vuelta'), P.warn, T('zona_vuelta_sub'), { alerta: true });
        return false;
      }
      const i = Z.lista.findIndex(z => f >= z.f0 && f <= z.f1), z = i >= 0 ? Z.lista[i] : null;
      const barre = !!z && z.estado === '?' && radarP.on;
      cartelSostenido('zona', barre, T('zona_barre'), '#5ab4ff', null, T(plane.y < ZONAS.ALT_MIN ? 'zona_barre_bajo' : plane.y > ALTO.NUBES - ALTO.ESPESOR ? 'zona_barre_nube' : 'zona_barre_sub'));
      if (!barre) { Z.acc = 0; return false; }
      if (plane.y < ZONAS.ALT_MIN) { Z.acc = 0; return false; }
      Z.acc += dt;
      while (Z.acc >= 1) {
        Z.acc -= 1;
        // ¿ESTA ACA? (26/11, el autor: "si pase la zona 1, siempre debe haber probabilidades de aparicion en cualquiera de
        // las zonas"): ya no hay una zona fijada de antemano — al empezar a barrer una se decide, con chance 1/n de las que
        // quedan sin descartar (las salteadas siguen contando). La ultima que queda la tiene seguro.
        const nQuedan = Z.lista.filter(x => x.estado === '?').length;
        if (z.tiene == null || nQuedan === 1) z.tiene = nQuedan === 1 || Math.random() < 1 / Math.max(1, nQuedan);
        if (z.tiene) {
          // LA UNICA QUE QUEDA SIN DESCARTAR: si esta, el radar la ve de una (26/11, "no me da el tiempo cuando YA SE que esta")
          const sola = nQuedan === 1;
          if (sola || Math.random() < pZona(plane.y)) {
            Z.hallada = true; Z.irT = 0; z.estado = 'mancha';
            cartelSostenido('zona', false);
            beep(1250, 0.08, 'sine', 0.05, 300); setTimeout(() => beep(1500, 0.1, 'sine', 0.05, 300), 110);
            return false;
          }
        } else if (++z.barrido >= ZONAS.VACIA_S) {
          z.estado = 'vacia'; beep(300, 0.1, 'square', 0.04, -40);
          // DESCARTADAS TODAS MENOS UNA (26/11, el autor: "si ya descarte todas, es obvio que esta en la que queda"): esa
          // es la del contacto — se da por hallada y se va al mar abierto
          const quedan = Z.lista.filter(x => x.estado === '?');
          if (quedan.length === 1) {
            Z.hallada = true; Z.irT = 0; quedan[0].estado = 'mancha';
            cartelSostenido('zona', false);
            beep(1250, 0.08, 'sine', 0.05, 300); setTimeout(() => beep(1500, 0.1, 'sine', 0.05, 300), 110);
            return false;
          }
          cartel(T('zona_vacia'), '#c9ced3', T('zona_vacia_sub'));
          return false;
        }
      }
      return false;
    }
    /** Donde estas en la ruta de las zonas (fraccion): el odometro, o en el regreso la posicion que baja (`Z.reg`). */
    const zonaF = () => (zonasM && zonasM.reg ? zonasM.reg.f : run.dist / objectiveDist);
    /** Lo que la cinta de arriba dibuja de las zonas (null sin zonas). `regreso`: la posicion de vuelta hacia el puerto. */
    const zonasCinta = () => (zonasDef() && zonasM ? { pregunta: !zonasM.hallada, regreso: zonasM.reg && !zonasM.hallada ? zonasM.reg.f : null,
      zonas: zonasM.lista.map((z, i) => ({ f0: z.f0, f1: z.f1, estado: z.estado,
      on: radarP.on && z.estado === '?' && zonaF() >= z.f0 && zonaF() <= z.f1 })) } : null);
    /** BLANCO UBICADO: la flecha roja, el punto del radar, la brujula — y el Exocet ya se puede lanzar */
    function ubicarExo() {
      run.exoUbicado = true; buscaAcc = 0;
      radarP.marcaT = Math.max(radarP.marcaT, 6); radarP.ecoT = 0;
      beep(1250, 0.08, 'sine', 0.05, 300); setTimeout(() => beep(1500, 0.1, 'sine', 0.05, 300), 110);
      cartel(T('exo_ubicado'), '#ff4a3a', T('exo_ubicado_sub', { n: nombreObjetivo() }));
    }
    /** Lo que la cinta de arriba necesita de la busqueda: [desde, hasta] en fraccion del objetivo y si se esta buscando. */
    const buscaCinta = () => { const z = buscaZona(); return z && run.soloExocet && !run.exoUbicado ? { f0: z[0] / objectiveDist, f1: z[1] / objectiveDist, on: radarP.on && run.dist >= z[0] && run.dist <= z[1] } : null; };
    function pasoZonaLanza() {
      if (!zonaLanzamiento() || S.state !== 'play') return false;
      // (el Exocet ya salio: se lo mira irse y la mision cierra — ni la zona ni su vencimiento cuentan)
      if (exoSaleT >= 0) { if (run.t >= exoSaleT) { exoSaleT = -1; finishObjective(); return true; } return false; }
      if (exoR5) return false;   // (5/12: el misil ya salio y lo volas vos — la zona y su vencimiento no cuentan)
      const falta = lanzaM() - run.dist;
      const amigo = (k, sub) => { beep(430, 0.06, 'square', 0.04); if (!decirLinea(T(k))) cartel(T(k).replace(/^HALCÓN 2:\s*/, ''), '#5ab4ff', sub); };
      if (!exoZona.aviso && falta > 0 && falta / Math.max(1, run.spd) <= EXO_AVISO_S) { exoZona.aviso = true; amigo(curMission().exoAviso || 'exo_aviso'); }
      if (exoZona.t0 < 0 && falta / Math.max(1, run.spd) <= EXO_ABRE_S) {
        exoZona.t0 = run.t; exoZona.aviso = true;
        amigo('exo_enrango');
        beep(880, 0.08, 'sine', 0.05, 300);
        cartel(T('exo_zona'), '#5ab4ff', T('exo_zona_sub'));
      }
      if (exoZona.t0 < 0) return false;
      const resta = (cierreM() - run.dist) / Math.max(1, run.spd);   // segundos de vuelo hasta que se cierra
      if (!exoZona.apura && resta <= EXO_APURA_S) { exoZona.apura = true; amigo('exo_apura'); }
      if (resta <= 0) { die('death_exocet_tarde'); return true; }
      return false;
    }
    // EN LAS ISLAS (21/11): el blanco del Exocet son los PORTAAVIONES (contra el borde del mapa, imposibles de alcanzar
    // de otra forma); uno por salida (`islasExo`: el que esta en vuelo; `run.exoGastado`: ya se tiro)
    let islasExo = false;
    const exocetPasada = () => runClimax() === 'suelta' && !!(curMission() && curMission().exocetPulso);
    const EXOCET_ERROR = 'errorExocet';   // data/sfx.js (assets/sfx/ammo/exocet_error.mp3, del autor)
    const exocetLanzable = () => !!(cargaDe(cfg.carga) || {}).exocet && (cicloExo() ? run.exoUbicado && blancoSys.exocetUbicable()
      : islas.enPasillo()
      ? !run.exoGastado && islas.portaavionesKm() != null
      // (25/11, el autor: "el Invincible esta cerca, ya lo veo, pero me tiraba error al querer lanzar el exocet"): UBICADO
      // —visto o con el radar, la marca roja— ya se lanza, aunque PATRIA 2 todavia no haya abierto la ventana
      : zonaLanzamiento() ? enZonaLanza() || (run.exoUbicado && run.dist < cierreM())
        // EL EXOCET EN LA PASADA (EL SHEFFIELD, 26/11): con el buque a tiro, la tecla entra al Pulso
        : exocetPasada() ? blancoSys.exocetATiro() || (run.exoUbicado && blancoSys.exocetUbicable())
        : runClimax() === 'pulso' && !(curMission() && curMission().lanzamiento) && objectiveDist > 0);
    /** Los km que faltan al blanco (con ruta, los reales; sin ruta, los del pasillo; en las islas, al portaaviones). */
    // (5/12: volando el Exocet de EL INVINCIBLE, los km que tenia el SE al lanzar, bajando con lo que falta al portaaviones —
    // la ruta seguia contando el pasillo a la velocidad del misil y llegaba a 0 antes del buque)
    const kmAlBlanco = () => exoR5 && exoPil && exoR5Km > 0 ? exoR5Km * Math.max(0, Math.min(1, (blancoSys.estado().z - PZ) / exoPil.z0)) : islas.enPasillo() ? (islas.portaavionesKm() ?? 999) : rutaSys.hay() ? rutaSys.alBlanco() : Math.max(0, objectiveDist - run.dist) / 1000;
    // (EL SHEFFIELD: en la pasada manda el radar — ubicado en la zona azul ya se lanza, sin la cuenta de las 30 millas)
    const exocetATiro = () => exocetLanzable() && (cicloExo() || zonaLanzamiento() || exocetPasada() || kmAlBlanco() <= EXOCET_ALCANCE_KM);
    /** EL ERROR DEL EXOCET: la tecla apretada sin blanco ubicado. EXOCET_ERROR es el sonido (assets/sfx); mientras no
     *  esta, un doble zumbido grave. */
    function exocetSinBlanco() {
      run.mslCd = 0.6;
      // (25/11, el autor: "sonido de exocet sin blanco reducir a la mitad")
      if (EXOCET_ERROR) sfxOne(EXOCET_ERROR, 0.5, true);
      else { beep(150, 0.09, 'square', 0.025); setTimeout(() => beep(110, 0.14, 'square', 0.025), 120); }
      cartel(T('exocet_sin_blanco'), P.warn, T('exocet_sin_blanco_sub'));
    }
    /** EL EXOCET SALE EN LA PASADA (EL SHEFFIELD): del estante, como la bomba del buque, pero guiado (collision.js `guia`). */
    function salirExocet(directo) {
      if (!blancoSys.tomarExocet()) return;
      // (sale con el MOTOR PRENDIDO y a ras del agua: al ras, la caida de la bomba lo reventaba debajo del avion)
      const b = bombaSale();
      pmissiles.push({ ...b, guia: true, directo: !!directo, t: 1, y: Math.max(2, b.y), vy: 0 });
      if (directo) { cartel(T('exo_ciclo_sale'), '#ff4a3a', nombreObjetivo()); vibraSuelta('bomba'); }
      run.mslCd = 0.5; run.cargaBomba = 0;
      beep(90, 0.12, 'square', 0.05, 55); boom(0.04, true);
    }
    /** EL EXOCET DEL INVINCIBLE sale del avion (29/11): sin guia —no hay buque en pantalla—, derecho a la linea en que se
     *  solto, y vuela lejos (`lejos`: collision.js no lo poda al pasar SPAWN_Z). La mision cierra EXO_SALE_S despues. */
    const EXO_SALE_S = 3.2;
    let exoSaleT = -1;
    function salirExocetRecto() {
      const b = bombaSale();
      pmissiles.push({ ...b, exocet: true, lejos: true, t: 1, y: Math.max(2, b.y), vy: 0 });
      run.msl = Math.max(0, (run.msl || 0) - 1); run.mslCd = 0.5;
      beep(90, 0.12, 'square', 0.05, 55); boom(0.04, true);
      exoSaleT = run.t + EXO_SALE_S;
    }
    // ---------- EL RADAR DEL SUPER ETENDARD (5/12) ----------
    // El autor: "el radar del superetendard me detecta todo … me dice que es cada cosa, los vehiculos son con un color azul,
    // las municiones como misiles son con azul mas fluor". Con el radar prendido, todo lo que esta adelante lleva su marca
    // (render/radarSE.js); el paisaje (arboles, acantilados, olas, postes, pajaros, banderas) no.
    const RADAR_SE_NOMBRE = {
      jet: 'rse_jet', helo: 'rse_helo', lcu: 'rse_lcu', aatruck: 'rse_aatruck', mast: 'rse_mast', aa: 'rse_aa',
      manpad: 'rse_manpad', radar: 'rse_radar', depot: 'rse_depot', fuel: 'rse_fuel', tent: 'rse_tent', bldg: 'rse_bldg',
      trench: 'rse_trench', tower: 'rse_tower', balloon: 'rse_balloon',
    };
    const RADAR_SE_MISIL = { wolf: 'rse_m_wolf', dart: 'rse_m_dart', cat: 'rse_m_cat', aden: 'rse_m_aden' };
    const RADAR_SE_LEJOS = 900;   // (hasta donde marca, en profundidad de pasillo)
    function marcasRadarSE() {
      const out = [];
      for (const o of obstacles) {
        const k = RADAR_SE_NOMBRE[o.type];
        if (!k || o.dead || o.done || o.z <= PZ + 2 || o.z > PZ + RADAR_SE_LEJOS) continue;
        const h = o.h || 4;
        out.push({ x: o.x || 0, y: o.y != null ? o.y : h / 2, z: o.z, w: o.w || 6, h, txt: T(k), mun: false });
      }
      for (const h of caza.snapshot()) {
        if (h.enCola || h.z <= PZ + 2) continue;
        out.push({ x: h.x, y: h.y, z: zvCaza(h.z), w: 8, h: 3, txt: T('rse_jet'), mun: false });
      }
      const b = blancoSys.estado();
      if (b.on && b.z > PZ && b.z < BL_BLANCO.VISIBLE_Z) out.push({ x: BL_BLANCO.X, y: b.base + 5, z: zVista(b.z), w: BL_BLANCO.LEN, h: 10, txt: b.nombre || T('rse_mast'), mun: false });
      for (const m of missiles) {
        if (m.done || m.z <= PZ + 1 || m.z > PZ + RADAR_SE_LEJOS) continue;
        out.push({ x: m.x, y: m.y, z: m.z, w: 1.5, h: 1.5, txt: T(RADAR_SE_MISIL[m.tipo] || RADAR_SE_MISIL[m.def] || 'rse_m'), mun: true });
      }
      return out;
    }
    // ---------- EL EXOCET PILOTABLE (5/12) ----------
    // El autor: "utilizar el modelado del exocet y hacerlo AVION, porque el jugador PODRA MANEJARLO. Debera apuntar a una zona
    // ESPECIFICA del buque … si le emboca gana 100% de los puntos, si emboca al buque pero a otra zona la mitad, y si no emboca
    // pierde". El Super Etendard lanza con el buque del pasillo ubicado: fundido (o la cinematica de VISUALES,
    // window.cineExocet), y el avion PASA A SER el misil — la misma fisica y los mismos controles, sin pirueta compleja, sin
    // armas, sin concentracion ni Chancha; el turbo si. La nafta es roja: lo que falta hasta el buque (sin buque, EXO_PIL.DURA s).
    // Al cruzar el casco lo juzga systems/blanco.js `golpe` (los puntos de siempre); fuera de la zona se descuenta la MEDIA.
    // Despues vuelve el avion, por encima de los palos, y el cruce sigue su camino de siempre (hundido, o la pasada errada).
    let exoPil = null;   // { t, zona, fuel0, spd0, x0, y0, z0, cine, techo }
    let exoPilPend = false;   // (el SE esta en el Pulso: si sale, vuela el misil)
    const esSuper = () => !!(PLANES[selPlane] && PLANES[selPlane].key === 'supere');
    const nombreZonaExo = i => T('exo_z_' + EXO_PIL.ZONAS[i]);
    function empezarExoPil() {
      if (!blancoSys.tomarExocet()) return;
      const bl = blancoSys.estado();
      exoPil = { t: 0, zona: (Math.random() * EXO_PIL.ZONAS.length) | 0, fuel0: run.fuel, spd0: run.spd,
        x0: plane.x, y0: plane.y, z0: Math.max(1, bl.z - PZ), cine: false, techo: false };
      run.exoPil = true; run.mslCd = 0.5; run.cargaBomba = 0;
      exoPil.golpes = 0; exoPil.golpeT = -9;
      run.exoVelX = EXO_PIL.VEL_X; run.spd *= EXO_PIL.VEL_X;   // (sale ya al doble: no tiene que acelerar)
      plane.y = Math.max(2, plane.y); plane.vy = 0;
      beep(90, 0.12, 'square', 0.05, 55); boom(0.04, true);
      const sigue = () => {
        if (!exoPil) return;
        exoPil.cine = false; fadeT = EXO_PIL.FADE;
        // (5/12, el autor: sin la regla de la zona — cualquier parte del casco paga entero)
        cartel(T('exo_pil'), '#ff4a3a', T('exo_pil_sub'));
      };
      // LA CINEMATICA DEL EXOCET, APAGADA (5/12, el autor: "por ahora quitemosle la cinematica al superetendard… comentemos
      // ese bloque de codigo para reemplazar o armar otra cinematica mejor a futuro"). Ahora el misil sale del avion en el
      // mapa con un fundido a negro (`exoSalidaMapa`). Para volver a la cinematica: descomentar y sacar el `sigue()` de abajo
      // (render/cine_exocet.js sigue entero, con su sonido)
      // if (typeof window !== 'undefined' && typeof window.cineExocet === 'function') { exoPil.cine = true; window.cineExocet(sigue); }
      // else sigue();
      sigue();
    }
    /** LA SALIDA DEL EXOCET: EL TRASPASO (5/12, el autor: "voy a pasar a jugar con el exocet una vez lanzado, la camara pasa
     *  de estar detras del avion al misil como un intercambio normal entre otro piloto, pero el misil no viene del costado
     *  sino que se lanza desde mi propio avion. Y de ahi manejo yo"). Antes: fundido a negro (y antes, la cinematica).
     *  1) SUELTA: el SE suelta el misil de la panza a la vista (un adorno: no pega ni cobra) y prende el motor adelante.
     *  2) CAMARA: el jugador ya vuela el misil (empezarExoPil) y la camara lo alcanza —el misil se dibuja donde iba el adorno
     *     y se acerca a su lugar, como el numeral que entra en el relevo (`exoTraspasoDz`)— mientras el SE queda atras,
     *     rompe hacia su lado trepando y sale de cuadro por la camara (`exoSePos`, lo dibuja render/squad.js). */
    const EXO_SALIDA = { SUELTA: 0.6, CAMARA: 0.9, SE_LADO: 9, SE_SUBE: 7 };
    /** EL EXOCET DEL SE EN EL INVINCIBLE (libro r5, 5/12): el portaaviones no esta en el pasillo —queda a 30 millas—, asi
     *  que al salir el Pulso se arma ADELANTE, a EXO_R5.LEJOS, como blanco de la suelta (systems/blanco.js, un golpe lo
     *  cumple) y el misil se vuela con las reglas de siempre (exoPil: casco = 100%, erra = mision perdida). Si pega, la
     *  mision cierra EXO_R5.CIERRA s despues (exoSaleT), con el estallido a la vista. */
    const EXO_R5 = { LEJOS: 6000, CIERRA: 3.2 };   // (5/12: el tramo, mas largo — con los Skyhawk, EXO_SKY)
    let exoR5 = false, exoR5Km = 0;   // (exoR5Km: los km al blanco cuando salio, para la brujula)
    function exoR5Armar() {
      const g = curMission() && curMission().goal;
      if (!g || g.kind !== 'ship') return false;
      exoR5Km = kmAlBlanco();
      exoR5 = true;
      blancoSys.preparar(true, g.ship, run.dist + EXO_R5.LEJOS, { PZ, W }, cfg.carga, { unGolpe: true, sinArmas: false });
      blancoSys.alOdometro(); run.exoUbicado = true;
      if (!blancoSys.estado().on || blancoSys.estado().centroN <= 0) { exoR5 = false; blancoSys.preparar(false, '', 0, { PZ, W }, cfg.carga); return false; }
      return true;
    }
    let exoSalida = null;   // { t, m } mientras se suelta
    let exoTras = null;     // { t, dz0, x, y } mientras la camara alcanza al misil
    function exoSalidaMapa() {
      const b = bombaSale();
      const m = { ...b, exocet: true, lejos: true, directo: true, adornoExo: true, t: 1, y: Math.max(2, b.y), vy: 0 };
      pmissiles.push(m);
      beep(90, 0.12, 'square', 0.05, 55); boom(0.04, true); sfxOne('exocetSale');
      callarRadio();   // (5/12: el «¡En rango! ¡Lanzá el Exocet!» de la zona ya se cumplio — no sigue encima del traspaso)
      exoSalida = { t: 0, m };
    }
    /** Un cuadro de la suelta: el misil se va adelante; a SUELTA s, es tuyo y empieza la camara. */
    function pasoExoSalida(dt) {
      const e = exoSalida; e.t += dt;
      if (e.t < EXO_SALIDA.SUELTA) return;
      const m = e.m, i = pmissiles.indexOf(m); if (i >= 0) pmissiles.splice(i, 1);   // (el adorno no llega a ningun lado)
      exoSalida = null;
      const se = { x: plane.x, y: plane.y };
      empezarExoPil();
      if (!exoPil) return;
      fadeT = 0;   // (sin negro: la camara pasa al misil a la vista)
      plane.x = m.x; plane.y = Math.max(2.2, m.y); plane.vx = 0; plane.vy = 0;
      exoTras = { t: 0, dz0: Math.max(0, Math.min(40, m.z - PZ)), x: se.x, y: se.y };
      if (exoR5) exoSkyArmar();   // (los cuatro A-4 que lo escoltan — EXO_SKY)
    }
    const exoTrasK = () => { if (!exoTras) return 1; const u = Math.min(1, exoTras.t / EXO_SALIDA.CAMARA); return 1 - (1 - u) * (1 - u) * (1 - u); };
    /** Cuanto mas adelante se dibuja el misil mientras la camara lo alcanza (0 al terminar). */
    const exoTraspasoDz = () => (exoTras ? exoTras.dz0 * (1 - exoTrasK()) : 0);
    /** Donde queda el SE que lo solto, visto desde la camara que se va al misil (o null). */
    function exoSePos() {
      if (!exoTras) return null;
      const k = exoTrasK();
      return { x: exoTras.x - EXO_SALIDA.SE_LADO * k * k, y: exoTras.y + EXO_SALIDA.SE_SUBE * k, z: PZ - exoTras.dz0 * k, bank: -0.9 * Math.min(1, k * 2) };
    }
    function pasoExoTras(dt) {
      exoTras.t += dt;
      if (exoTras.t >= EXO_SALIDA.CAMARA || !exoPil) exoTras = null;
    }
    // ---------- LOS SKYHAWK DEL EXOCET (EL INVINCIBLE con el SE, 5/12) ----------
    // El autor: "debo tener al costado si miro los skyhawks volando ayudándome a eliminar enemigos de frente, yo siendo el
    // exocet debo preocuparme por las olas … Los enemigos que aparezcan los eliminan los skyhawks de forma épica alrededor
    // mío y algunos deben morir, exclusivamente 2 durante el trayecto, otros dos siguen y cuando explotan debo ver pasando
    // los otros dos a salvo y ahí termina". Cuatro A-4 en formacion alrededor del misil (`EXO_SKY.PUESTOS`): lo que viene
    // de frente (sembrarAmenaza, cada EXO_SKY.CADA s) lo baja el mas cercano con una rafaga, antes de que llegue al misil;
    // a EXO_SKY.CAEN del tramo cae uno (siempre dos: un puesto de afuera de cada lado); al pegar, los dos que quedan pasan
    // por arriba del estallido (`pasa`) y la mision cierra (EXO_R5.CIERRA).
    // LAS RAFAGAS DE LOS COMPAÑEROS (6/12, el autor: "Mis Skyhawks tambien disparan, y que no disparen UN SOLO TIRO sino que
    // disparen como dispara mi avion … de a rafagas"): las balas del jugador (bullets, la cadencia de TU metralla, un caño por
    // lado turnandose y convergiendo en el blanco), en rafagas cortas con pausas — como un dedo que toca el gatillo. Suenan con
    // la metralla de siempre, mas bajo (audio.js `fuegoCompas`). Lo usan la escolta del A-4C y los Skyhawk del Exocet del SE.
    //   DURA  s de cada rafaga · PAUSA  s entre rafagas · CAÑO  separacion de los dos caños (la del jugador, flight.js GUN_X)
    const RAFAGA_COMPA = { DURA: [0.22, 0.45], PAUSA: [0.35, 0.8], CAÑO: 0.9 };
    let fuegoCompas = false;   // algun compañero tiro en este cuadro (lo lee el sonido)
    const nuevaRafaga = () => ({ dura: 0, pausa: Math.random() * 0.3, fireT: 0, lado: 1 });
    /** Un cuadro de la rafaga de un compañero en `de` contra `o` (null = nada a tiro: termina la rafaga). true si tiro. */
    function rafagaCompa(r, dt, de, o) {
      if (!o) { r.dura = 0; r.pausa = Math.max(0, r.pausa - dt); return false; }
      if (r.dura <= 0) {
        r.pausa -= dt;
        if (r.pausa > 0) return false;
        r.dura = RAFAGA_COMPA.DURA[0] + Math.random() * (RAFAGA_COMPA.DURA[1] - RAFAGA_COMPA.DURA[0]); r.fireT = 0;
      }
      r.dura -= dt;
      if (r.dura <= 0) r.pausa = RAFAGA_COMPA.PAUSA[0] + Math.random() * (RAFAGA_COMPA.PAUSA[1] - RAFAGA_COMPA.PAUSA[0]);
      const cad = (METRALLAS[run.metralla] || METRALLAS[1]).cad;
      r.fireT -= dt;
      while (r.fireT <= 0) {
        r.fireT += 1 / cad; r.lado = -r.lado;
        const bx = de.x + r.lado * RAFAGA_COMPA.CAÑO, z0 = de.z + 2;
        bullets.push({ x: bx, y: de.y, z: z0, x0: bx, y0: de.y, z0, tx: o.x, ty: o.y === undefined ? de.y : o.y, zt: o.z, path: true, compa: true });
      }
      fuegoCompas = true;
      return true;
    }
    /** LO QUE SE LE CRUZA AL EXOCET VIENE EN GRUPO (6/12, el autor: "pueden ser varios, no de a uno, y no siempre de frente,
     *  pueden venir mas arriba o abajo"): de 1 a 3, abiertos de costado y de alto y escalonados en profundidad — despues
     *  se cierran sobre la linea del misil (pasoAmenazasExo) y entran en angulo. Devuelve cuantos. */
    const GRUPO_EXO = { N: [0.45, 0.8], LADO: [5, 13], ALTO: [-3, 10], ESCALON: [25, 60], PISO: 3 };
    function sembrarGrupoExo(cx, cy, z, marca) {
      const u = Math.random(), n = u < GRUPO_EXO.N[0] ? 1 : u < GRUPO_EXO.N[1] ? 2 : 3;
      const lado0 = Math.random() < 0.5 ? -1 : 1;
      for (let i = 0; i < n; i++) {
        const lado = i === 0 ? (Math.random() < 0.5 ? 0 : lado0) : (i % 2 ? lado0 : -lado0);
        const x = cx + lado * (GRUPO_EXO.LADO[0] + Math.random() * (GRUPO_EXO.LADO[1] - GRUPO_EXO.LADO[0])) + (Math.random() - 0.5) * 2;
        const y = Math.max(GRUPO_EXO.PISO, cy + GRUPO_EXO.ALTO[0] + Math.random() * (GRUPO_EXO.ALTO[1] - GRUPO_EXO.ALTO[0]));
        sembrarAmenaza(x, y, false);
        const o = obstacles[obstacles.length - 1];
        if (z !== undefined) o.z = z;
        if (i > 0) o.z += GRUPO_EXO.ESCALON[0] * i + Math.random() * (GRUPO_EXO.ESCALON[1] - GRUPO_EXO.ESCALON[0]);
        if (marca) Object.assign(o, marca);
      }
      return n;
    }
    const EXO_SKY = {
      // (a la altura del misil y abiertos: con la camara a ras del agua, unos metros mas arriba ya los sube al horizonte)
      PUESTOS: [{ dx: -9, dy: 0.8, dz: 7 }, { dx: 17, dy: 1.8, dz: 14 }, { dx: -17, dy: 1.8, dz: 14 }, { dx: 9, dy: 0.8, dz: 7 }],
      CAEN: [[0.38, 2], [0.68, 1]],   // [fraccion del tramo, puesto que cae] — quedan el 0 y el 3
      CADA: [2.4, 3.6], PRIMERA: 2.2, APUNTA: [0.12, 0.3], BALA: 600, SEGURO: 0.7,   // (SEGURO: s despues de que llegan las balas, revienta igual)
      NACE: 720, TIRA: 470,   // (nace lejos y lo bajan antes de que se acerque: el misil va a 300+ m/s)
      PASA_V: 60, PASA_SUBE: 3, PASA_LADO: 6,
    };
    let exoSky = null;   // { t, sigT, cayeron, sky: [{ x, y, z, bank, vivo, ph, apunta, blanco, raf }], pasa }
    const exoSkyIdx = () => Math.max(0, PLANES.findIndex(p => p.key === 'a4c'));   // (6/12: son los A-4C de la escolta)
    function exoSkyArmar() {
      exoSky = { t: 0, sigT: EXO_SKY.PRIMERA, cayeron: 0, bajados: 0, pasa: -1,
        sky: EXO_SKY.PUESTOS.map((p, i) => ({ ...p, x: plane.x + p.dx, y: plane.y + p.dy, z: PZ + p.dz, bank: 0, vivo: true, ph: i * 1.7, blanco: null, apunta: 0, raf: nuevaRafaga() })) };
    }
    /** La fraccion del tramo del misil ya volada (0 al salir, 1 en el casco). */
    const exoTramo = () => { const bl = blancoSys.estado(); return exoPil && bl.on ? Math.max(0, Math.min(1, 1 - (bl.z - PZ) / exoPil.z0)) : 1; };
    function pasoExoSky(dt) {
      const e = exoSky; e.t += dt;
      // LA PASADA: los que quedan pasan por arriba del estallido y se van adelante
      if (e.pasa >= 0) {
        e.pasa += dt;
        e.sky.forEach((s, i) => { if (!s.vivo) return;
          const lado = s.dx < 0 ? -1 : 1;
          s.x += (lado * EXO_SKY.PASA_LADO - s.x) * Math.min(1, dt * 1.5); s.y += EXO_SKY.PASA_SUBE * dt * (1 + i * 0.1);
          s.z += EXO_SKY.PASA_V * dt; s.bank = -lado * 0.25 * Math.sin(e.pasa * 2); });
        return;
      }
      if (!exoPil) return;
      // LA FORMACION: pegados al misil, con su vaiven, siempre arriba de la cresta
      for (const s of e.sky) {
        if (!s.vivo) continue;
        const tx = plane.x + s.dx + Math.sin(e.t * 0.8 + s.ph) * 1.6;
        const ty = Math.max(persec.crestaExocet(tx, PZ + s.dz, 0) + 1.2, plane.y + s.dy + Math.sin(e.t * 1.1 + s.ph) * 0.8);
        s.bank = Math.max(-0.6, Math.min(0.6, (tx - s.x) * 0.25));
        s.x += (tx - s.x) * Math.min(1, dt * 3); s.y += (ty - s.y) * Math.min(1, dt * 3); s.z = PZ + s.dz;
      }
      // LO QUE VIENE DE FRENTE: aparece adelante, en la linea del misil (o cerca)
      const fr = exoTramo();
      e.sigT -= dt;
      if (e.sigT <= 0 && fr < 0.9 && !escoltaSinAmenazas) {
        e.sigT = EXO_SKY.CADA[0] + Math.random() * (EXO_SKY.CADA[1] - EXO_SKY.CADA[0]);
        const n = sembrarGrupoExo(plane.x + (Math.random() - 0.5) * 8, plane.y + 2, EXO_SKY.NACE, { exoSky: true });
        e.sigT += (n - 1) * 1.2;   // (un grupo grande da un respiro mas largo)
        if (!e.avisado) { e.avisado = true; cartel(T('esc_amenaza'), P.warn); }   // (una vez: despues se ve solo)
      }
      // …Y LOS SKYHAWK LO BAJAN: el mas cercano de los que vuelan apunta un instante y tira la rafaga
      for (const o of obstacles) {
        if (!o.exoSky || o.done || o.blancoDe !== undefined || o.z - PZ > EXO_SKY.TIRA) continue;
        let mejor = -1, md = 1e9;
        e.sky.forEach((s, i) => { if (s.vivo && !s.blanco) { const d = Math.abs(s.x - o.x); if (d < md) { md = d; mejor = i; } } });
        if (mejor < 0) e.sky.forEach((s, i) => { if (s.vivo) { const d = Math.abs(s.x - o.x); if (d < md) { md = d; mejor = i; } } });
        if (mejor < 0) continue;
        o.blancoDe = mejor; e.sky[mejor].blanco = o;
        e.sky[mejor].apunta = EXO_SKY.APUNTA[0] + Math.random() * (EXO_SKY.APUNTA[1] - EXO_SKY.APUNTA[0]);
      }
      e.sky.forEach(s => {
        const o = s.blanco;
        const muerto = o && (o.done || (o.hp !== undefined && o.hp <= 0));
        if (!o || muerto || !s.vivo) {
          if (o && muerto && s.vivo) e.bajados++;   // (lo bajaron sus balas — o las de otro)
          if (o && !o.done && !muerto) o.blancoDe = undefined;
          s.blanco = null; rafagaCompa(s.raf, dt, s, null); return;
        }
        s.apunta -= dt;
        if (s.apunta > 0) { rafagaCompa(s.raf, dt, s, null); return; }
        // LA RAFAGA (las balas del jugador, de a rafagas — rafagaCompa); si las balas no lo voltean, SEGURO s despues de que
        // llegan revienta igual: el misil va a 300+ m/s y lo que le cae encima lo mata
        rafagaCompa(s.raf, dt, s, o);
        if (o.matarT === undefined) o.matarT = run.t + (o.z - s.z) / (EXO_SKY.BALA + run.spd) + EXO_SKY.SEGURO;
        if (run.t >= o.matarT) {
          morir(o, { vz: 34 }, 0, 'canon');
          explodeAt(o.x, o.y, o.z, true, false, true);
          if (!sfxOne('exSmall')) boom(0.3, true);
          run.shake = Math.min(5, run.shake + 1.2);
          o.z = -99; o.done = true; s.blanco = null; e.bajados++;
        }
      });
      // LOS DOS QUE CAEN (siempre dos, siempre los mismos puestos): fogonazo, en llamas, y la radio
      while (e.cayeron < EXO_SKY.CAEN.length && fr >= EXO_SKY.CAEN[e.cayeron][0]) {
        const s = e.sky[EXO_SKY.CAEN[e.cayeron][1]];
        e.cayeron++;
        if (!s.vivo) continue;
        s.vivo = false;
        if (s.blanco) { s.blanco.blancoDe = undefined; s.blanco = null; }
        const c = derribar({ x: s.x, y: s.y }, 'misil', { sel: exoSkyIdx() });
        c.z = s.z;
        explodeAt(s.x, s.y, s.z, true, false, true);
        boom(0.6);
        cartel(T('esc_cae'), P.warn);
      }
    }
    /** Lo dibuja el render (antes del avion): las trazadoras y los A-4 que vuelan, del mas lejos al mas cerca. */
    function drawExoSky() {
      const e = exoSky; if (!e || S.state !== 'play') return;
      ctx.save();
      ctx.restore();
      for (const s of e.sky.filter(s => s.vivo).sort((a, b) => b.z - a.z)) squadRender.drawAvionVuelo('a4c', s.x, s.y, s.z, s.bank);
    }
    /** Un cuadro de vuelo del misil (despues de flightSystem): el piso de velocidad, la nafta roja y el techo. */
    function pasoExoPil(dt) {
      const e = exoPil; e.t += dt;
      // NADIE LO PERSIGUE DE ATRAS (el autor: "al exocet no le disparaban sidewinders, solo de frente de ultima esquivar, los
      // que estan atras no"): lo que venia de cola —Sidewinder, ADEN— se apaga; lo del buque, de frente, sigue
      for (const m of missiles) if (!m.done && (m.modo === 'cola' || m.tipo === 'aden')) m.done = true;
      const bl = blancoSys.estado(), conBuque = bl.on && bl.z > PZ;
      run.fuel = 100 * Math.max(0, Math.min(1, conBuque ? (bl.z - PZ) / e.z0 : 1 - e.t / EXO_PIL.DURA));
      // LA ALTURA MAXIMA: arriba de EXO_PIL.TECHO el radar del buque lo ve — no sube mas, y avisa una vez
      if (plane.y > EXO_PIL.TECHO) {
        plane.y = EXO_PIL.TECHO; plane.vy = Math.min(0, plane.vy || 0);
        if (!e.techo) { e.techo = true; cartel(T('exo_techo'), P.warn); }
      }
      if (!conBuque && e.t >= EXO_PIL.DURA) terminarExoPil('seco');
    }
    /** EL CRUCE DEL MISIL: si el buque llega a la profundidad del misil este cuadro, se juzga antes que el cruce del avion. */
    function exoPilCruce(dt) {
      const bl = blancoSys.estado();
      // (5/12, el autor: "la explosion debe ser grande SOBRE EL BARCO y luego mi avion pasa por encima"): se juzga con el
      // buque todavia EXO_PEGA m ADELANTE —el ultimo tramo el misil lo cubre solo—, asi la explosion y el hongo se ven
      // enteros sobre el casco y el avion, que vuelve ahi mismo, los cruza por encima
      const EXO_PEGA = 45;
      if (!bl.on || bl.escapando || !(bl.z >= PZ && bl.z - run.spd * dt < PZ + EXO_PEGA)) return;
      const pego = blancoSys.golpe({ x: plane.x, y: plane.y, z: bl.z, exocet: true, t: 9 }, -1e9);
      const L = BL_BLANCO.LEN, zn = Math.max(0, Math.min(3, Math.floor((plane.x - (BL_BLANCO.X - L / 2)) / (L / 4))));
      if (pego) {
        // (5/12, el autor: "sacala" — la regla de la zona): cualquier parte del casco paga entero; el cartel dice donde pego
        cartel(T('exo_justo'), P.accent, nombreZonaExo(zn));
        run.exoRes = 'casco';
      } else {
        // ERRO: en el CICLO pierde lo que le iba a pagar el hundido; en el libro, la mision (abajo, terminarExoPil)
        if (gameMode === 'cycle') run.score = Math.max(0, run.score - BL_BLANCO.PTS_HUNDIDO);
        cartel(T('exo_erro'), P.warn);
        run.exoRes = 'erro';
      }
      terminarExoPil(pego ? 'pego' : 'erro');
    }
    /** LA VIDA DEL EXOCET (5/12, el autor: "DEBE tener cierta resistencia con la vida, una bala sola no deberia eliminarlo
     *  sino nunca llega y es imposible jugar"): un disparo (bala, AA, misil) le pega pero sigue, hasta EXO_PIL.VIDA; los
     *  que entran en la GRACIA despues de uno no cuentan (una rafaga no es cinco disparos). Chocar algo lo revienta igual.
     *  Devuelve true si aguanto. */
    function exoAguanta(cause) {
      const e = exoPil;
      // (5/12, el autor: "debe ser indestructible y RASANTE marcar el agua"): el agua —la ola, la cresta— no lo revienta;
      // el piso del mar lo pone systems/flight.js (EXO_PIL.PISO)
      // (los que bajan los Skyhawk del SE revientan en su linea: el estallido sacude pero no lo rompe — EXO_SKY)
      if (e && exoR5 && (cause === 'death_estallido' || cause === 'death_onda')) { run.shake = Math.min(7, run.shake + 2); return true; }
      if (e && cause === 'death_sea') { plane.y = Math.max(plane.y, 2.2); if (plane.vy < 0) plane.vy = 0; return true; }
      if (!e || !esDisparo(cause)) return false;
      if (run.t - e.golpeT < EXO_PIL.GRACIA) return true;
      if (++e.golpes >= EXO_PIL.VIDA) return false;
      e.golpeT = run.t;
      run.shake = Math.min(7, run.shake + 2.4); run.hurtT = 0.6;
      if (!sfxOne('exSmall')) boom(0.14);
      const s = proj(plane.x, plane.y, PZ);
      for (let i = 0; i < 10; i++) parts.push({ x: s.x, y: s.y, vx: (Math.random() - 0.5) * 160, vy: (Math.random() - 0.7) * 120,
        life: 0.25 + Math.random() * 0.3, c: i % 2 ? '#ffd27a' : '#ff7a2a', r: 1 + Math.random() });
      popup(W / 2, 50, T('exo_golpe', { n: EXO_PIL.VIDA - e.golpes }), P.warn);
      return true;
    }
    /** El misil termina (pego, erro, se quedo seco o choco): vuelve el avion, por encima del buque si esta encima. */
    let exoCerro = false;   // el Exocet que volaste ya termino (se limpia en reset)
    // (6/12, el autor, EL INVINCIBLE: "una vez que estalla termina la mision, actualmente esta pasando al Super Etendard y no
    // es asi"): el que pega con el SE NO devuelve el avion — la camara queda donde murio el misil, sube por encima del casco
    // y mira el estallido y la pasada de los A-4 hasta el recuento (exoSaleT). Sin avion, sin mando, sin fundido.
    let exoMira = null;   // { x, y } la camara sola, despues del impacto
    function terminarExoPil(motivo, causa) {
      const e = exoPil; if (!e) return;
      exoPil = null; run.exoPil = false; run.exoVelX = 1; run.exoFin = motivo + (causa ? ':' + causa : '');
      exoCerro = true;   // (el final del Exocet: sin radio de defensas — radioSistemas)
      // (el que no llego —derribado, contra el agua o un obstaculo, o seco— es un Exocet errado: mismo castigo)
      if (motivo === 'choque' || motivo === 'seco') {
        if (gameMode === 'cycle' && blancoSys.estado().on) run.score = Math.max(0, run.score - BL_BLANCO.PTS_HUNDIDO);
        cartel(T('exo_erro'), P.warn); run.exoRes = 'erro'; motivo = 'erro';
      }
      if (motivo !== 'pego') explodeAt(plane.x, plane.y, PZ + 2, true);
      boom(0.5);
      const bl = blancoSys.estado();
      if (exoR5 && motivo === 'pego') {
        exoMira = { x: plane.x, y: bl.on ? Math.max(plane.y, bl.base + Math.max(0, altoEn(plane.x)) + 6) : plane.y };
        plane.vx = 0; plane.vy = 0; run.spd = e.spd0; fadeT = 0;
        if (cabina.on) { cabinaVuelve = true; cabina.on = false; }   // (en primera persona tampoco: nada de la cabina del SE — vuelve en la corrida siguiente)
        exoSaleT = run.t + EXO_R5.CIERRA; if (exoSky) exoSky.pasa = 0;   // (EL INVINCIBLE: le pegaste — la mision cierra)
        return;
      }
      run.fuel = Number.isFinite(e.fuel0) ? e.fuel0 : 100; run.spd = e.spd0; plane.x = e.x0; plane.vy = 0;
      // EL AVION VENIA ATRAS: si el misil no llego, el buque ya quedo juzgado —el fundido salta al otro lado del casco
      // (blanco.js resincroniza el odometro y juzga el cruce con el avion por encima de los palos) y lo que estaba en el
      // aire contra el misil se apaga. Sin esto el Super Etendard aparecia delante de los cañones del buque.
      if (motivo !== 'pego' && bl.on && !bl.escapando && bl.z > PZ) {   // (el que pego vuelve ADELANTE del buque: lo cruza)
        run.dist = Math.max(run.dist, objectiveDist + 1);
        missiles.length = 0; run.detection = 0;
      }
      plane.y = bl.on ? Math.max(e.y0, bl.base + Math.max(0, altoEn(e.x0)) + 4) : e.y0;
      fadeT = EXO_PIL.FADE;
      if (motivo === 'erro' && libro && !libro.tut) die('death_exocet_errado');
    }
    /** La tecla con el Exocet colgado: adentro del alcance entra al PULSO; afuera, avisa. */
    function lanzarExocet() {
      // SIN UBICAR CON EL RADAR, NO SALE (23/11, el autor: "no encontro el objetivo con el radar antes"). En las islas el
      // blanco es el portaaviones del borde y no hay eco: alli manda el alcance, como antes.
      if (radarP.tiene && !islas.enPasillo() && !run.exoUbicado && world.buqueALaVista()) ubicarExo();   // a la vista: ubicado
      if (radarP.tiene && !islas.enPasillo() && !run.exoUbicado) {
        exocetSinBlanco(); cartel(T('exocet_sin_blanco'), P.warn, T('exocet_ubica'));
        return;
      }
      // (5/12: EL SUPER ETENDARD VUELA SU MISIL — con el buque del pasillo, fuera de las islas)
      // (5/12, el autor: "antes de lanzarla debo realizar la combinacion de teclas de pulso y LUEGO la cinematica"): primero
      // EL PULSO; si sale, la cinematica y el misil (ver el estado 'pulso', `exoPilPend`)
      if (esSuper() && !islas.enPasillo() && blancoSys.estado().on && exocetATiro()) {
        exoPilPend = true; pulso.setExocet(true); pulso.enter(true); fadeT = 0.4;
        return;
      }
      // (CICLO: ubicado, sale YA del avion —sin el Pulso—, guiado al casco y sin chocar nada en el camino: `directo`)
      if (cicloExo()) { if (exocetATiro()) salirExocet(true); else exocetSinBlanco(); return; }
      if (!exocetATiro()) {
        exocetSinBlanco();
        cartel(T('exocet_lejos'), P.warn, zonaLanzamiento() ? T('exo_espera') : T('exocet_lejos_sub', { km: Math.round(kmAlBlanco()) }));
        return;
      }
      exocetLejos = kmAlBlanco() > 5;   // de lejos el buque se ve chico en el parabrisas (fxLejos)
      islasExo = islas.enPasillo();
      if (islasExo) run.exoGastado = true;
      // (EL SHEFFIELD: bien cargado, sale en el pasillo — 26/11) (…Y EL INVINCIBLE, 29/11, el autor: "no quiero una cinematica
      // nueva, quiero que salga el misil del avion que acabo de terminar de usar": tambien al pasillo — ver exoSaleT)
      pulso.setExocet(true);   // lanzar ES la prueba del Exocet (EL INVINCIBLE la tenia apagada: entraba solo)
      // (EL INVINCIBLE: sale, los A-4C lo siguen y termina — 25/11. EL SHEFFIELD no tiene escolta: el Exocet pega, 26/11)
      pulso.enter(true); fadeT = 0.4;
    }
    /** LO QUE LA RECTA DEL EXOCET MARCA (16/10): el blanco mas cercano adelante y en el carril del avion —
     *  los buques primero, despues cualquier cosa que se pueda derribar—, en pantalla, para encuadrarlo. */
    const MARCABLES = ['mast', 'lcu', 'helo', 'jet', 'aatruck', 'radar', 'depot'];
    function marcaExocet() {
      let mejor = null;
      for (const o of obstacles) {
        if (o.dead || o.done || !MARCABLES.includes(o.type) || o.z <= PZ + 4 || o.z > PZ + 420) continue;
        if (Math.abs((o.x || 0) - plane.x) > 7) continue;
        const pr = (o.type === 'mast' || o.type === 'lcu') ? 0 : 1;
        if (!mejor || pr < mejor.pr || (pr === mejor.pr && o.z < mejor.o.z)) mejor = { o, pr };
      }
      if (!mejor) return null;
      const o = mejor.o, s = proj(o.x || 0, (o.y || 0) + (o.h || 3) * 0.5, o.z);
      return s.k > 0 ? { x: s.x, y: s.y, r: Math.max(5, (o.h || 4) * s.k * 0.8) } : null;
    }
    function fxLejos(fx) {
      const k = (libroEnTramo() === 'super' && curMission().pulsoLejos) || (exocetLejos && (curMission().pulsoLejos || 0.45));
      if (fx && k) fx.lejos = k;
      // (16/10) fuera del premio el sistema no da efecto de buque, pero LEJOS vale igual: durante la prueba
      // y en el Exocet errado el blanco tambien esta a 30 millas
      else if (!fx && k) return { lejos: k };
      return fx;
    }
    // ---------- LA CHANCHA AL ROJO (EL INVINCIBLE, 23/11) ----------
    // El autor: "la Chancha debe aparecer MUCHO DESPUES… la gasolina debe llegar al rojo recien para que la Chancha
    // aparezca, y unos 5 o 10 segundos despues de cargar la zona de radar" — "no tiene sentido recargar si casi no se
    // gasto". La mision lo pide con `chanchaAlRojo` (data/libro_vuelo.js): el transito alto cuesta `kRojo` veces lo de
    // siempre hasta que la de la ida te llena, la Chancha viene al bajar de CH_ROJO %, y la linea del radar (retenida
    // en systems/ruta.js) llega RADAR_TRAS_CHANCHA s despues de llenar — o, si nunca te lleno, al terminar el descenso.
    const alRojo = () => !!(curMission() && curMission().chanchaAlRojo && rutaSys.hay() && cfg.fuelOn);
    /** Donde termina el tramo alto (el comienzo del descenso), en fraccion del objetivo. */
    function finTransito(tipo = 'descenso') {
      const f = (curMission() && curMission().fases) || [], i = f.findIndex(x => x.tipo === tipo);
      return i > 0 ? f[i - 1].hasta : i === 0 ? 0 : 1;
    }
    function gastoAlRojo() {
      if (!alRojo()) { run.gastoK = 1; return; }
      if (!kRojo && naftaSys.activo() && run.naftaCap0 > 0) {
        const km = rutaSys.kmEn(finTransito() * CH_ROJO_EN);
        // (volando ALTO —la cita con la Chancha es arriba— y con lo que cuelga: el gasto de ese km sin `gastoK`)
        const g = km > 0 ? gastoKm(km, CH_ALT + 5, colgadoDe(cfg.carga)) : 0;
        // (7/12: × NAFTA_DURA — desde el 2/12 el vuelo gasta la mitad por km y esta cuenta no lo sabia: la nafta del
        // INVINCIBLE no pasaba del 60 % y la Chancha no venia nunca)
        kRojo = g > 0 ? Math.max(1, (1 - CH_ROJO / 100) * run.naftaCap0 * NAFTA_DURA / g) : 1;
      }
      // (solo hasta el rojo: ya pedida la Chancha se gasta lo de siempre, y mientras carga no se le pelea)
      run.gastoK = !chIdaLlena && !chancha.snapshot() && run.fuel > CH_ROJO && run.dist < objectiveDist && kRojo ? kRojo : 1;
      if (rutaSys.radarRetenido()) {
        const yaLleno = chLlenaT >= 0 && run.t - chLlenaT >= RADAR_TRAS_CHANCHA;
        if (yaLleno || run.dist >= objectiveDist * finTransito('rasante')) rutaSys.soltarRadar();
      }
    }
    /** LA CHANCHA EN LA CINTA DE ARRIBA (23/11, el autor: "si la Chancha en la mision ya tiene aparicion definida, ponerla
     *  arriba en la barra, el iconito con la gotita de nafta"): la fraccion del objetivo donde aparece —el rojo de la nafta
     *  en EL INVINCIBLE, el comienzo de su zona en las misiones que la declaran—, o null si no hay o ya paso. */
    /** LA CINTA DE LA RUTA, POR SECTORES (29/11, el autor: "las barras de kilometros avanzan MUY rapido al inicio y despues
     *  lentisimo; hagamos sectores: cuando empieza a ir lento hacerle zoom y convertir la barra principal en el resto").
     *  La ruta tiene tramos de compresion distinta (el alto vale cientos de km en un rato, el rasante pocos en el resto).
     *  La cinta va en KM —el avion y el numero avanzan juntos— pero solo sobre el SECTOR VIGENTE en adelante: al cruzar un
     *  corte la barra hace zoom y lo que queda (de ese corte al blanco) pasa a ser la barra entera. Todo lo que va sobre la
     *  via (radar, gota de la Chancha, zonas de busqueda) se lleva de fraccion del pasillo a esa misma escala. */
    function cintaRuta(chFr, busca) {
      if (!rutaSys.hay()) return { chanchaFr: chFr, busca, ruta: null };
      const rd = rutaSys.dato(), B = rd.blancoKm, esc = blancoSys.escapando();
      const reg = busca && busca.regreso != null ? busca.regreso : null;
      const pf = esc ? 1 : reg != null ? reg : Math.max(0, run.dist) / objectiveDist;
      const kmAhora = esc ? B : rutaSys.kmEn(Math.min(1, pf));
      const cortes = rutaSys.cortesIda();
      let k0 = 0;
      for (const c of cortes) if (c <= kmAhora + 1e-6 && c < B) k0 = Math.max(k0, c);
      const enKm = km => (km - k0) / Math.max(1e-6, B - k0);
      const deFr = f => (f == null ? null : enKm(rutaSys.kmEn(Math.min(1, Math.max(0, f)))));
      const vis = f => (f != null && f > 0 && f < 1 ? f : null);
      const b2 = busca && {
        ...busca,
        regreso: reg != null ? deFr(reg) : busca.regreso,
        ...(busca.zonas ? { zonas: busca.zonas.map(z => ({ ...z, f0: deFr(z.f0), f1: deFr(z.f1) })).filter(z => z.f1 > 0) } : {}),
        ...(busca.f0 != null ? { f0: deFr(busca.f0), f1: deFr(busca.f1) } : {}),
      };
      return {
        chanchaFr: vis(deFr(chFr)), busca: b2,
        ruta: { pos: esc ? B : rutaSys.pos(), blanco: B, radarKm: rd.radarKm || 0,
          fr: Math.max(0, Math.min(1, enKm(kmAhora))),
          radarFr: rd.radarKm ? vis(enKm(B - rd.radarKm)) : null,
          // la vuelta, como siempre (en fraccion del pasillo: alli manda la distancia a casa)
          casaFr: rutaSys.frDeKm(Math.max(0, 2 * B - rutaSys.pos())),
          zoom: k0 > 0 ? k0 : 0, cortes: cortes.filter(c => c > k0 && c < B).map(enKm) },
      };
    }
    function chanchaEnCinta() {
      if (!cfg.fuelOn || chancha.activa()) return null;
      if (alRojo()) return chIdaLlena ? null : finTransito() * CH_ROJO_EN;
      // (26/11, el autor: "todas las zonas del pasillo donde hay una chancha, al momento de aparecer sola, tiene que marcarse
      // ahi arriba con la gota"): la de la IDA por km de la ruta (`chanchaIda`, la que se pide sola) tambien, donde entra
      const rd = rutaSys.hay() ? rutaSys.dato() : null;
      if (rd && rd.chanchaIda && rd.blancoKm > 0) return chIdaLlena ? null : rutaSys.frDeKm(rd.blancoKm - rd.chanchaIda[0]);   // (28/11: en fraccion del pasillo, como toda la cinta)
      if (fases.hayZonaChancha() && !chancha.gastada()) return fases.zonaChanchaDesde();
      return null;
    }
    function libroEnTramo() {
      return (libro && libro.tramo) || null;
    }
    // EL TRAMO DEL EXOCET ES DE MAR (23/11, el autor: "en la parte del lanzamiento del Exocet no debe haber obstaculos mas
    // que olas o pajaros, cosas no; casi todo el recorrido es en sigilo / rasante, y todavia tiene que haber distancia
    // para que los Skyhawks defiendan el misil, donde si habra enemigos"). La zona de lanzamiento se mete en las fases
    // de la flota (helicopteros, globos, postes): mientras vuela el Super Etendard, todo el tramo es solo olas y bandadas
    // (systems/spawn.js lee `run.soloMar`); la escolta del A-4C, despues del disparo, vuelve a las fases de siempre.
    // (25/11, el autor: "cuando estoy cerca del Invincible no tiene que haber helicopteros ni nada raro cuando juego con el
    // Skyhawk, a menos que el radar haya activado alarmas"): con el A-4C tambien es mar, hasta que el radar te detecta
    // (5/12, el autor: "los obstaculos que aparecen son pajaros… los enemigos que deben aparecer deben ser en general
    // helicopteros, sea harriers, misiles"): en la escolta el fondo es solo olas ('ola'); lo que se le cruza al misil lo
    // siembra la escolta (pasoEscolta)
    const tramoMar = () => { const t = libroEnTramo(); run.soloMar = t === 'escolta' ? 'ola' : t === 'super' || (t === 'sigue' && !run.radarSeen); };
    /** DETRAS DE LOS SUPER ETENDARD (el A-4C de EL INVINCIBLE, autor 13/11): despues de cargar del
     *  Hercules —o al cruzar la linea del radar, si no cargaste— los Super Etendard se ponen adelante y
     *  hay que seguirlos (la PERSECUCION de siempre, con su banda). En `lanzamiento` sueltan el Exocet:
     *  el lider pasa a ser el misil y empieza la escolta. */
    // (23/11, el autor: "sea lo que elijas en la mision del Exocet, los que despegan van todos juntos, los Skyhawk y los
    // Super Etendard; a los Super Etendard los maneja la maquina; al lanzar el misil se adelanta, va adelante y lanza, y
    // los Skyhawk lo siguen y eliminan todo lo que pueda chocar al misil por X tiempo hasta impactar"): el Super Etendard
    // vuela ADELANTE desde el despegue (`acompana`: te espera, no te hace perder), en ESCOLTA_ADELANTA_M antes del punto de
    // lanzamiento se ADELANTA (la banda se abre), y ahi suelta el Exocet. La escolta dura ESCOLTA_DURA segundos
    // (25/11, el autor: "el indicador de cercania del Super Etendard no se para que sirve… mantenelo lejos o ponelo detras, y
    // que aparezca desde atras solo cuando lanza el misil a una cierta distancia y se va"): ya no vuela adelante tuyo ni
    // hay banda. SUPER_PASA segundos antes del punto de lanzamiento entra DE ATRAS de la camara, por un costado y mas
    // alto (no esta en el carril: no se lo puede tirar), te pasa, suelta el Exocet adelante y rompe hacia su lado
    // trepando. Lo dibuja render/squad.js drawAvionVuelo; aca solo el reloj (`superPasa`).
    const SUPER_PASA = 4.5, SUPER_SE_VA = 3.5, SUPER_LADO = 11;
    const ESCOLTA_ANTES_S = 0;   // el A-4C que arranca en vuelo: segundos de vuelo de mas antes de que el Super Etendard le pase (0: entra ya)
    let superPasa = null;   // { t, lanzo } mientras pasa y se va
    function pasoSigue() {
      // (5/12, el autor: "antes de arrancar la mision un mensaje que diga DESPEJÁ EL CAMINO PARA EL EXOCET"): apenas vuela
      if (!libro.escAviso && S.state === 'play') { libro.escAviso = true; cartel(T('esc_rol_t'), '#5ab4ff', null, { alerta: true }); }   // (un renglon: con el ENTRANDO EN RADAR de al lado entran los dos — core/cartel.js RENGLONES)
      const lanzaM = objectiveDist * (curMission().lanzamiento || 0);
      const faltaS = (lanzaM - run.dist) / Math.max(1, run.spd);
      if (!superPasa && faltaS <= SUPER_PASA && S.state === 'play') superPasa = { t: 0, lanzo: false };
      if (superPasa && !superPasa.lanzo && run.dist >= lanzaM) {
        // EL EXOCET SALE DEL SUPER ETENDARD, adelante tuyo y a su costado
        const p = superPos();
        superPasa.lanzo = true; superPasa.tL = superPasa.t;
        empezarEscolta({ x: p.x, y: p.y, d: p.z - PZ });
        explodeAt(p.x, p.y, p.z, false, true, true);   // el fogonazo del disparo (chispas, sin bola)
        sfxOne('misil');
      }
    }
    /** Donde va el Super Etendard que pasa (mundo: x, y, z desde la camara) y su alabeo. */
    function superPos() {
      const sp = superPasa;
      if (!sp) return null;
      if (!sp.lanzo) {
        const u = Math.min(1, sp.t / SUPER_PASA), e = u * u * (3 - 2 * u);
        return { x: cam.x + SUPER_LADO, y: plane.y + 7 - 2 * e, z: 1.5 + e * 70, bank: -0.25 * (1 - e) };
      }
      const v = Math.min(1, (sp.t - sp.tL) / SUPER_SE_VA);
      return { x: cam.x + SUPER_LADO + v * v * 40, y: plane.y + 5 + v * 18, z: 71.5 + v * 60, bank: 0.9 * Math.min(1, v * 3) };
    }
    // EL LEARJET GUIA (r4 LA PLYMOUTH, 26/11; PDF del autor: "guiados por un Learjet del Fenix hasta un punto de quiebre").
    // Con un Dagger: entra de atras, vuela ADELANTE y arriba durante el transito alto, y en el quiebre —el comienzo del
    // ultimo tramo alto, antes del silencio de radio— avisa y se va trepando hacia su lado. Con EL LEARJET (rol 'guia',
    // autor: "jugables tambien, hasta llegar a la zona y irse, y ahi sale satisfactoria la mision"): en el quiebre los
    // Dagger te pasan de atras y pican al ras, y la mision se cumple. Lo dibuja render/squad.js drawAvionVuelo.
    const GUIA_ENTRA = 3, GUIA_SE_VA = 4, GUIA_Z = 46, GUIA_LADO = -4, GUIA_ARRIBA = 6;
    let guia = null, guiaHecha = false;   // guia = { t, va, tV } mientras esta
    const guiaDef = () => (libro && curMission() && curMission().guia) || null;
    const soyGuia = () => !!(libro && libroDef() && libroDef().aviones[libro.av] && libroDef().aviones[libro.av].rol === 'guia');
    /** El punto de quiebre, en fraccion del objetivo: donde empieza el ultimo tramo de transito (el del silencio de radio). */
    function guiaQuiebre() {
      const f = (curMission() && curMission().fases) || [];
      let i = -1; f.forEach((x, j) => { if (x.tipo === 'transito') i = j; });
      // (a mitad del tramo anterior: en el borde mismo entra el silencio de radio de PATRIA 2 y se pisaban las lineas)
      return i > 1 ? (f[i - 2].hasta + f[i - 1].hasta) / 2 : i > 0 ? f[i - 1].hasta : finTransito();
    }
    function pasoGuia(dt) {
      const g = guiaDef();
      if (!g || guiaHecha || S.state !== 'play') return;
      const quiebre = run.dist >= objectiveDist * guiaQuiebre();
      if (!guia) { if (quiebre) { guiaHecha = true; return; } guia = { t: 0, va: false }; }
      guia.t += dt;
      if (!guia.va && quiebre) {
        guia.va = true; guia.tV = guia.t;
        radioTramo(g.radio);
      }
      if (guia.va && soyGuia() && g.radioDagger && !guia.dijo && guia.t - guia.tV > 1.6) { guia.dijo = true; radioTramo(g.radioDagger); }
      if (guia.va && guia.t - guia.tV > GUIA_SE_VA) {
        guia = null; guiaHecha = true;
        if (soyGuia()) { run.climaxHecho = true; finishObjective(); }   // (sin vuelta: tu parte termina en el quiebre)
      }
    }
    /** Donde va el que no manejas: el Learjet adelante (si volas un Dagger) o los Dagger que pican (si volas el Learjet). */
    function guiaPos() {
      const gd = guia;
      if (!gd) return [];
      if (!soyGuia()) {
        const u = Math.min(1, gd.t / GUIA_ENTRA), e = u * u * (3 - 2 * u);
        const sway = Math.sin(gd.t * 0.7) * 1.2, alto = Math.sin(gd.t * 0.45) * 0.8;
        if (!gd.va) return [{ x: cam.x + GUIA_LADO + sway, y: plane.y + GUIA_ARRIBA + alto - 3 * (1 - e), z: 1.5 + e * (GUIA_Z - 1.5), bank: -0.12 * Math.cos(gd.t * 0.7) }];
        const v = Math.min(1, (gd.t - gd.tV) / GUIA_SE_VA);
        return [{ x: cam.x + GUIA_LADO + sway - v * v * 45, y: plane.y + GUIA_ARRIBA + alto + v * 16, z: GUIA_Z + v * 50, bank: -0.9 * Math.min(1, v * 3) }];
      }
      if (!gd.va) return [];
      // LOS DAGGER QUE BAJAN: tres, de atras de la camara, abajo y abiertos; te pasan y pican hacia el agua
      const v = Math.min(1, (gd.t - gd.tV) / GUIA_SE_VA), e = v * v * (3 - 2 * v);
      return [-7, 0, 7].map((dx, i) => {
        const w = Math.max(0, Math.min(1, e * 1.25 - i * 0.12));
        return { x: cam.x + dx * (1 - 0.3 * w), y: Math.max(3, plane.y - 2 - w * w * 22), z: 1.5 + w * 80, bank: 0, i };
      });
    }
    function tickSuper(dt) {
      if (!superPasa) return;
      superPasa.t += dt;
      if (superPasa.lanzo && superPasa.t - superPasa.tL > SUPER_SE_VA) superPasa = null;
    }
    /** EMPIEZA LA ESCOLTA (PLAN_INVINCIBLE I3): el Exocet vuela adelante como lider de PERSECUCION y hay
     *  que llevarlo hasta el portaaviones. `desde` = de donde sale el misil (el Super Etendard lider). */
    function empezarEscolta(desde) {
      libro.tramo = 'escolta';
      // CERCA, a 25-40: el misil va en el medio de la formacion y se tiene que ver la escuadrilla
      // alrededor. A la distancia de la persecucion de siempre (60-140) los compañeros eran puntos.
      persec.startPersec({ nombre: 'EXOCET', tipo: 'exocet', banda: [25, 40], desde });
      escolta.amenazaT = ESCOLTA_GRACIA; escolta.cayeron = 0; escolta.final = 0; escolta.t = 0;
      escolta.fuegoT = 0; escolta.raf = [nuevaRafaga(), nuevaRafaga(), nuevaRafaga()]; escolta.pasa = -1; escolta.fuegoDicho = false;
      escolta.rolDicho = false;
      // EL PORTAAVIONES HORNEADO desde ya (ESC_FIN): lejos, detras de la bruma, y se va acercando hasta el final
      const g = curMission() && curMission().goal;
      escBl = false;
      if (g && g.kind === 'ship') {
        blancoSys.preparar(true, g.ship, run.dist + ESC_FIN.LEJOS + ESCOLTA_DURA * ESC_FIN.VREF, { PZ, W }, cfg.carga, { unGolpe: true, sinArmas: false });
        blancoSys.alOdometro();
        escBl = blancoSys.estado().on;
      }
    }
    // LA CARNADA (5/12, el autor: "destruir todo lo que venga en frente para despejar el camino al exocet, y servir como
    // carnada"): lo que viene va AL MISIL —se corrige hacia su linea—; pero si el A-4C se le pone en el camino (a CEBO.X de
    // costado y CEBO.Y de alto) mientras todavia esta lejos del misil, se olvida del misil y te sigue a vos.
    // (5/12, el autor: "TE SIGUE A VOS quitalo, no tiene sentido"): sin cartel ni pitido — la carnada sigue, callada
    const CEBO = { X: 9, Y: 7, LEJOS: 60, VA_MISIL: 5, VA_VOS: 16 };
    function pasoAmenazasExo(dt, s) {
      for (const a of persec.amenazasExocet(900)) {
        const o = a.o;
        if (!o.amenaza) continue;
        if (!o.cebo && a.d > CEBO.LEJOS && Math.abs(plane.x - o.x) < CEBO.X && (o.y === undefined || Math.abs(plane.y - o.y) < CEBO.Y)) {
          o.cebo = true;
        }
        const tx = o.cebo ? plane.x : s.x, ty = o.cebo ? plane.y : s.y, v = (o.cebo ? CEBO.VA_VOS : CEBO.VA_MISIL) * dt;
        o.x += Math.max(-v, Math.min(v, tx - o.x)); if (o.xa !== undefined) o.xa = o.x;
        if (o.y !== undefined && o.type !== 'birds') o.y += Math.max(-v, Math.min(v, ty - o.y));
      }
    }
    // ---------- LA ESCOLTA DEL EXOCET (PLAN_INVINCIBLE I4-I6) ----------
    // Cada ESCOLTA_AMENAZA segundos algo se le cruza al misil en su linea; si lo toca, el misil cae y la
    // mision se pierde. Los compañeros caen en ESCOLTA_CAIDAS (fracciones de la escolta) hasta que el
    // jugador queda solo con el misil — la licencia de juego del plan: en 1982 cayeron dos de cuatro.
    const ESCOLTA_AMENAZA = [3.5, 5.5];          // segundos entre amenazas (min, max)
    const ESCOLTA_GRACIA = 5;                     // la primera, recien a los cinco segundos del cambio
    // (25/11, el autor: "el barco cuando estamos cerca… deben dañar a 2"): caen dos, y recien cerca del portaaviones,
    // cuando su fuego ya esta encima (ESCOLTA_CERCA)
    const ESCOLTA_CAIDAS = [0.74, 0.82];   // (5/12: antes de que el buque llegue — ESC_FIN lo trae a los ~38 s a velocidad de crucero)
    // LO QUE VIENE CERCA DEL BUQUE (25/11): desde ESCOLTA_CERCA de la escolta el portaaviones TIRA (Sea Cat contra el
    // grupo, cada FUEGO_CADA s); los compañeros le tiran a lo que se le cruza (de a rafagas, rafagaCompa); y despues del
    // impacto, «LISTO, NOS VAMOS» y EL PORTAAVIONES se te viene encima — tan alto como la ola gigante: pasarlo por arriba
    // (BUQUE_ALTO) o por la punta del carril (BUQUE_HW). PASA_T es lo que tarda en llegarte.
    const ESCOLTA_CERCA = 0.72, FUEGO_CADA = [1.4, 2.3];
    const PASA_T = 4.2, BUQUE_ALTO = 40, BUQUE_HW = 26;
    const ESCOLTA_CHOQUE = { x: 4.5, y: 6, z: 7 };   // la caja del misil contra lo que se le cruza
    const ESCOLTA_VUELAN = ['helo', 'jet', 'balloon', 'birds'];
    const ESCOLTA_DART = 0.3;   // (5/12) la fraccion de las amenazas que es un Sea Dart de frente en vez de un helicoptero o un Harrier
    const escolta = { amenazaT: 0, cayeron: 0, final: 0, t: 0, fuegoT: 0, raf: [], pasa: -1, fuegoDicho: false };
    const ESCOLTA_DURA = 45;   // s de escolta hasta que el Exocet impacta (23/11: "por X tiempo hasta impactar")
    const ESCOLTA_FINAL = 1.3;   // segundos que vuela solo el misil hasta estallar en el portaaviones
    let escoltaSinAmenazas = false;   // sonda (__escSin): para recorrer la escolta entera en una captura
    // EL FINAL DE LA ESCOLTA (5/12, el autor: "cuando el exocet llega el juego se rompe: el barco se ve horrible, el exocet
    // explota en cualquier lado, mi avion choca como si fuese de papel contra el barco, luego desaparecio el barco"): el
    // portaaviones HORNEADO de la suelta (systems/blanco.js, el mismo del Exocet del SE) aparece ESC_FIN.LEJOS adelante; el
    // misil se va a el y pega EN EL CASCO, a la linea de flotacion —la explosion y el hongo de blancoSys.golpe—; el buque
    // queda ahi, ardiendo. (6/12: despues, la pasada con las bombas y el escape — ver escPas)
    //   LEJOS   u adelante del avion donde aparece el buque · VER  s que se lo mira estallar antes del negro de la pasada
    //   CERCA   …o antes, si el casco ya esta a esto · SECO  s sin pegar: sigue igual
    //   PISO    altura minima despues del impacto · VREF/BRUMA  como se acerca durante la escolta (ver pasoEscolta)
    const ESC_FIN = { LEJOS: 480, VER: 2, CERCA: 70, SECO: 9, PISO: 4, VREF: 150, LEJOS_X: 3, BRUMA: 1400 };
    let escFin = null;   // { t, pego, cruzo } desde que se cumple el tiempo de la escolta
    let escBl = false;   // el portaaviones horneado ya esta en el mar (desde que empieza la escolta)
    // LA PASADA CON LAS BOMBAS (6/12, el autor: "permitir lanzar bomba de pasada además de ver explotar el Exocet y el
    // escape común de siempre"): el Exocet pega y se lo ve estallar; ESC_FIN.VER s despues (o antes, si el casco ya esta a
    // ESC_FIN.CERCA) el negro y OTRA PASADA de blanco.js —el buque ardiendo a REENCARE_M, las 3 BRP-250 del A-4C y su
    // artilleria—, y al cruzarlo EL ESCAPE de siempre hasta el viraje y el recuento. El Exocet ya cumplio: errar las bombas
    // no rompe nada, el cruce abre el escape igual (blanco.trasExocet)
    let escPas = false;
    /** Un cuadro de la escolta. Devuelve true si el misil cayo (el cuadro se corta: ya se murio). */
    function pasoEscolta(dt) {
      if (escPas) return false;   // (la pasada de las bombas: blanco.js y el escape de siempre)
      if (escFin) return pasoEscFin(dt);
      // EL PORTAAVIONES SE TE VIENE ENCIMA (despues del impacto): por arriba o por la punta, o te lo comes
      if (escolta.pasa >= 0) {
        escolta.pasa += dt;
        if (escolta.pasa >= PASA_T) {
          escolta.pasa = -1;
          if (plane.y < BUQUE_ALTO && Math.abs(plane.x) < BUQUE_HW) { die('death_buque'); return true; }
          finishObjective(); return true;
        }
        return false;
      }
      const s = persec.snapshot();
      if (!s) return false;
      // EL TRAMO FINAL: el misil se fue al buque; cuando estalla, «LISTO, NOS VAMOS» y queda pasar el portaaviones
      if (escolta.final > 0) {
        escolta.final -= dt;
        if (escolta.final <= 0) {
          impactoExocet();
          escolta.pasa = 0;
          beep(430, 0.06, 'square', 0.04);
          const quien = squad.planeName(1) || squad.pilotName(1) || 'ZONDA 2';
          if (!decirLinea(quien + ': ' + T('esc_listo'))) cartel(T('esc_listo'), '#5ab4ff');
          cartel(T('esc_buque'), P.warn, T('esc_buque_sub'), { alerta: true });
        }
        return false;
      }
      // EL FUEGO DEL PORTAAVIONES, ya cerca: Sea Cat contra el grupo (se esquivan con un quiebre temprano)
      if (escolta.t / ESCOLTA_DURA >= ESCOLTA_CERCA) {
        if (!escolta.fuegoDicho) { escolta.fuegoDicho = true; cartel(T('esc_fuego'), P.warn, null, { alerta: true }); }
        escolta.fuegoT -= dt;
        if (escolta.fuegoT <= 0) {
          escolta.fuegoT = FUEGO_CADA[0] + Math.random() * (FUEGO_CADA[1] - FUEGO_CADA[0]);
          missiles.push({ tipo: 'wolf', def: 'cat', x: plane.x + (Math.random() - 0.5) * 30, y: plane.y + 3 + Math.random() * 4,
            z: 230, vx: 0, vy: 0, done: false });
        }
      }
      // LOS COMPAÑEROS LE TIRAN A LO QUE SE LE CRUZA al misil (cada uno con su cadencia)
      persec.puestosEscolta().forEach((p, i) => {
        const r = escolta.raf[i] || (escolta.raf[i] = nuevaRafaga());
        const o = obstacles.find(b => (b.type === 'birds' || b.amenaza) && !b.adorno && !b.disp && !b.done && !(b.hp !== undefined && b.hp <= 0)
          && b.z > p.z + 8 && b.z < p.z + 130 && Math.abs(b.x - p.x) < 10 && (b.y === undefined || Math.abs(b.y - p.y) < 12));
        rafagaCompa(r, dt, p, o || null);
      });
      // EL TIEMPO DE LA ESCOLTA: cumplido, el misil se va solo al portaaviones y estalla
      escolta.t += dt;
      // EL PORTAAVIONES, CON EL RELOJ DE LA ESCOLTA: mientras esta lejos (mas de ESC_FIN.BRUMA, detras de la bruma) se lo
      // pone donde tiene que estar para llegar a LEJOS cuando se cumple el tiempo, viniendo a VREF u/s; de BRUMA para aca
      // viene con el mar, a la velocidad del avion
      if (escBl) {
        // (6/12, el autor: "Quiza lo mejor es que nunca aparezca y solo aparezca por cercania"): hasta que le toca, mas alla de
        // BL.VISIBLE_Z (no se dibuja). `base` es donde estaria viniendo a VREF —la velocidad de un avion—; lejos de la bruma
        // el tramo se comprime LEJOS_X veces: asoma al ~75% de la escolta, termina de salir de la niebla y llega a la bruma
        // ya a velocidad de avion, sin salto
        const base = ESC_FIN.LEJOS + Math.max(0, ESCOLTA_DURA - escolta.t) * ESC_FIN.VREF;
        const falta = Math.min(BL_BLANCO.VISIBLE_Z + 200, base <= ESC_FIN.BRUMA ? base : ESC_FIN.BRUMA + (base - ESC_FIN.BRUMA) * ESC_FIN.LEJOS_X);
        if (blancoSys.estado().z - PZ > ESC_FIN.BRUMA && falta > ESC_FIN.BRUMA) blancoSys.ponerFalta(falta);
      }
      if (escolta.t >= ESCOLTA_DURA || (escBl && blancoSys.estado().z - PZ <= ESC_FIN.LEJOS)) { escFinArmar(); return false; }
      // los compañeros que quedan vuelan alrededor del misil (el jugador no cuenta: vuela solo)
      persec.setEscoltas(Math.min(3, run.lives - 1));
      // EL ROL, dicho una vez al empezar: la radio y el cartel (el medidor de arriba a la derecha lo sostiene despues)
      if (!escolta.rolDicho && escolta.t > 1.2) {
        escolta.rolDicho = true;
        const quien = squad.planeName(1) || squad.pilotName(1) || 'ZONDA 2';
        beep(430, 0.06, 'square', 0.04);
        decirLinea(quien + ': ' + T('esc_rol'));
        cartel(T('esc_rol_t'), '#5ab4ff', T('esc_rol_s'));
      }
      pasoAmenazasExo(dt, s);
      // LAS AMENAZAS, en la linea del misil
      escolta.amenazaT -= dt;
      if (escolta.amenazaT <= 0) {
        escolta.amenazaT = ESCOLTA_AMENAZA[0] + Math.random() * (ESCOLTA_AMENAZA[1] - ESCOLTA_AMENAZA[0]);
        if (!escoltaSinAmenazas) {
          // (5/12, el autor: "los enemigos deben ser en general helicopteros, sea harriers, misiles"): helicoptero o Sea
          // Harrier en la linea del misil (spawn.js), y cada tanto un SEA DART de frente al grupo
          if (Math.random() < ESCOLTA_DART) missiles.push({ tipo: 'dart', x: s.x + (Math.random() - 0.5) * 10, y: s.y + 2 + Math.random() * 4, z: PZ + 340, done: false });
          else escolta.amenazaT += (sembrarGrupoExo(s.x + (Math.random() - 0.5) * 3, s.y) - 1) * 1.2;   // (6/12: en grupo — y un respiro mas largo)
          cartel(T('esc_amenaza'), P.warn);
        }
      }
      // …y si una lo alcanza, el misil cae
      for (const o of obstacles) {
        // LO QUE VUELA es lo que lo puede chocar (la ola y lo de tierra quedan abajo del misil)
        if (o.done || o.disp || o.cebo || (o.hp !== undefined && o.hp <= 0) || !(o.amenaza || ESCOLTA_VUELAN.includes(o.type))) continue;   // (el cebo ya va detras tuyo)   // (la bandada baleada ya no choca: 25/11)
        if (Math.abs(o.z - s.z) > ESCOLTA_CHOQUE.z || Math.abs(o.x - s.x) > ESCOLTA_CHOQUE.x) continue;
        if (o.y !== undefined && Math.abs(o.y - s.y) > ESCOLTA_CHOQUE.y) continue;
        explodeAt(s.x, s.y, s.z, true);
        boom(0.9);
        persec.resetPersec();
        die('death_exocet');
        return true;
      }
      // LOS COMPAÑEROS QUE CAEN: el ultimo puesto de la formacion, con su estallido
      const fr = escolta.t / ESCOLTA_DURA;   // (las caidas de los compañeros, en fracciones del TIEMPO de escolta)
      if (escolta.cayeron < ESCOLTA_CAIDAS.length && fr >= ESCOLTA_CAIDAS[escolta.cayeron] && vidasJugables() > 1) {   // (el que vuelve con vos no cae: vidasJugables)
        const pts = persec.puestosEscolta(), p = pts[pts.length - 1];
        if (p) explodeAt(p.x, p.y, p.z, true);
        boom(0.6);
        cartel(T('esc_cae'), P.warn);
        run.lives -= 1;
        squad.resetFila();
        escolta.cayeron++;
      }
      return false;
    }
    /** EL EXOCET LLEGA AL PORTAAVIONES: el estallido donde va el misil, que es donde esta el buque. */
    function impactoExocet() {
      const s = persec.snapshot();
      if (s) explodeAt(s.x, s.y, s.z, true);
      boom(1);
      persec.resetPersec();
    }
    /** EL FINAL DE LA ESCOLTA (ESC_FIN): el portaaviones horneado adelante y el misil que se va a el. */
    function escFinArmar() {
      const g = curMission() && curMission().goal;
      escFin = { t: 0, pego: false, pegoT: -1, pasada: false };
      if (escBl && blancoSys.estado().on) blancoSys.acercar(ESC_FIN.LEJOS);
      else if (g && g.kind === 'ship') {
        blancoSys.preparar(true, g.ship, run.dist + ESC_FIN.LEJOS, { PZ, W }, cfg.carga, { unGolpe: true, sinArmas: false });
        blancoSys.alOdometro();
      }
      persec.alBlanco();
      // lo que el buque venia tirando se apaga: el final es el Exocet
      for (const m of missiles) m.done = true;
      missiles.length = 0;
    }
    /** Un cuadro del final. Devuelve true si la mision cerro. */
    function pasoEscFin(dt) {
      const e = escFin, bl = blancoSys.estado(), s = persec.snapshot();
      e.t += dt;
      if (!e.pego) {
        // EL MISIL LLEGA AL CASCO: pega a la linea de flotacion, adentro de la eslora (lo apunta al centro, persec.alBlanco)
        if (s && bl.on && s.z >= bl.z - 1) {
          const L = BL_BLANCO.LEN, x = BL_BLANCO.X + Math.max(-L * 0.3, Math.min(L * 0.3, s.x - BL_BLANCO.X));
          blancoSys.golpe({ x, y: bl.base + 1.5, z: bl.z, exocet: true, t: 9 }, -1e9);
          bl.lento = false; bl.lentoPend = false;   // (sin la camara lenta de la suelta: a 300 m tardaba medio minuto en llegar)
          e.pego = true; run.exoRes = 'casco';
          persec.resetPersec();
          beep(430, 0.06, 'square', 0.04);
          const quien = squad.planeName(1) || squad.pilotName(1) || 'ZONDA 2';
          if (!decirLinea(quien + ': ' + T('esc_listo'))) cartel(T('esc_listo'), '#5ab4ff');
        } else if (!bl.on || e.t > ESC_FIN.SECO) { e.pego = true; persec.resetPersec(); }
        if (!e.pego) return false;
      }
      if (e.pegoT < 0) e.pegoT = run.t;
      // (sin buque —no deberia pasar— no hay pasada: cierra)
      if (!bl.on) { escFin = null; finishObjective(); return true; }
      // MIENTRAS SE LO VE ESTALLAR, nada te tira (el Sea Dart del radar que aparecia "que nada que ver") y el agua no voltea
      if (!e.pasada) {
        missiles.length = 0; run.detection = 0;
        if (plane.y < ESC_FIN.PISO) { plane.y = ESC_FIN.PISO; if ((plane.vy || 0) < 0) plane.vy = 0; }
        if (run.t - e.pegoT >= ESC_FIN.VER || bl.z - PZ < ESC_FIN.CERCA) { e.pasada = true; blancoSys.pasadaTrasExocet(); }
        return false;
      }
      // …el negro termina (otraPasada ya puso el buque a REENCARE_M): desde aca manda la suelta de siempre
      if (bl.negroT < 0 && !bl.pendiente) { escFin = null; escPas = true; }
      return false;
    }
    /** Sale del libro y vuelve a su menu, con el cursor sobre la salida que se acaba de volar. */
    function volverAlLibro() {
      const k = libro ? libro.k : 0, tut = !!(libro && libro.tut);
      libro = null; paused = false;
      soltarMision();
      // del TUTORIAL se vuelve a su menu, sobre la etapa recien volada (3/12, el autor: "cada vez que salgo de un tutorial no
      // seleccionar el siguiente, dejar el que estaba" — antes, terminada, saltaba a la siguiente)
      if (tut) {
        campIr('tutorial', r => r.id === 'tut' && r.k === k);
        setState('campmenu');
        return;
      }
      // (de vuelta sobre la misma salida: adentro de su DIA si el dia tiene varias)
      const g = diaDeSalida(k);
      if (libroOrden === 'fechas' && g >= 0 && diasLibro()[g].items.length > 1) { campDia = g; campIr('dia', r => r.id === 'libro' && r.k === k); }
      else campIr('libro', r => r.id === 'libro' && r.k === k);
      setState('campmenu');
    }
    // ---------- REINTENTAR SI / NO (23/11) ----------
    // El autor: "cada vez que se termina un mapa o mision una pantalla que pregunte REINTENTAR SI NO y te lleve a la
    // pantalla principal de la mision". AL PERDER, en todos los modos, es el pie del derribado (estado 'dead'). AL
    // GANAR, solo donde no hay nada que encadenar —MINUTOS SAGRADOS, PASADAS, el libro y el tutorial—, es el estado
    // 'reintentar' sobre el recuento. La campaña ganada sigue como estaba: banco y mision siguiente.
    let retrySel = 0;        // 0 = SI, 1 = NO
    let retryT = 0;          // reloj de 'reintentar' (la tecla que cerro el recuento no contesta sola)
    let reintento = null;    // al ganar: { si, no, fondo }
    function pedirReintento(si, no) {
      // 26/11, el autor: "Cuando las misiones terminan satisfactorias, el REINTENTAR no aparece. Solo aparece si
      // falla el jugador". Al ganar se va derecho a donde iba el NO; el estado 'reintentar' queda sin uso.
      no();
    }
    /** La misma salida del libro (o la misma etapa del tutorial), con el mismo avion, sin volver a contar el contexto. */
    function reintentarLibro() {
      const k = libro.k, av = libro.av, tut = !!libro.tut;
      paused = false; soltarMision();
      if (tut) { abrirTutorial(k, libro.desde || 0, !!libro.hundio); return; }
      if (!prepararLibro(k)) return;
      libroAvSel = av || 0;
      libroDespegar();
    }
    /** NO: de vuelta a la pantalla de donde se vino — el catalogo de la herramienta, el libro o el tutorial, el menu
     *  de HISTORIA (campaña) o el selector de avion del modo suelto. */
    function volverAlOrigen() {
      reintento = null;
      if (S.test) { salirTest(); return; }
      if (libro) { volverAlLibro(); return; }
      paused = false;
      if (gameMode === 'campaign') { soltarMision(); campIr('campanas'); setState('campmenu'); return; }   // (HISTORIA › CAMPAÑAS)
      setState('menu');
    }
    /** SI tras perder: lo que hacia el derribado con cualquier tecla (mismo modo, mismo nivel). */
    function reintentarMuerte() {
      // los dos modos de climax suelto reintentan LO MISMO (mismo buque): no hay despegue al que volver
      if (gameMode === 'arena') startArenaBattle(false);
      else if (gameMode === 'pasadas') startPasadaBattle(false);
      // LIBRO DE VUELO y TUTORIAL: la misma salida (23/11 — antes se volvia al libro sin poder reintentar)
      else if (libro) reintentarLibro();
      else {
        // CICLO: la corrida se termino con la muerte; la que sigue es otra, con otro blanco
        if (gameMode === 'cycle' && suelto()) randomMission();
        reset(); setRunObjective(true); conAuto = true; setState(afterBrief()); sfxOne('lv1');
      }
    }
    const retryListo = () => S.state === 'dead' ? deathT > DEATH_REVEAL + 0.3 : S.state === 'reintentar' && retryT > 0.4;
    function retryNav() { if (!retryListo()) return; retrySel = retrySel ? 0 : 1; beep(520, 0.05, 'square', 0.04); }
    function retryElegir(i) {
      if (!retryListo()) return;
      retrySel = i;
      if (S.state === 'dead') { if (i === 0) reintentarMuerte(); else volverAlOrigen(); }
      else if (reintento) { const r = reintento; reintento = null; (i === 0 ? r.si : r.no)(); }
      beep(i === 0 ? 600 : 400, 0.07, 'square', 0.05);
    }
    /** El mouse en la grilla de diseño: pasar por encima marca, el clic elige. */
    function retryPuntero(x, y, clic) {
      const i = screens.reintentarEn(x, y);
      if (i < 0 || !retryListo()) return;
      if (clic) retryElegir(i); else if (i !== retrySel) { retrySel = i; beep(520, 0.04, 'square', 0.03); }
    }
    /** Al ganar MINUTOS SAGRADOS o PASADAS: SI repite el mismo buque, NO vuelve al selector del modo. */
    function finSueltoGanado() {
      pedirReintento(() => gameMode === 'arena' ? startArenaBattle(false) : startPasadaBattle(false), volverAlOrigen);
    }
    /** Primera fila SELECCIONABLE del menu (la lista arranca con un encabezado). */
    function campFirstSel() { return campRows().findIndex(r => !r.head && !r.disabled); }
    /** Retoma una partida guardada: la mision en curso arranca desde su principio, con el
     *  puntaje y los aviones que habia (el guardado es a nivel MISION, ver systems/saves.js). */
    function loadSave(rec) {
      curCampaign = CAMPAIGNS[rec.camp] && CAMPAIGNS[rec.camp].enabled ? rec.camp : 0;
      gameMode = 'campaign'; selPlane = CAMPAIGN_PLANE; selProx = -1;
      pichon = Array.isArray(rec.ups) ? rec.ups.slice() : [];   // las mejoras viajan con la partida
      // y la chapa con la que se sigue volando. Una partida vieja (sin `desg`) entra con el avion
      // sano: se degrada de nuevo, que es mejor que romper el guardado.
      resetDesgaste();
      if (rec.desg) { desgaste.impactos = rec.desg.i | 0; desgaste.misiones = rec.desg.m | 0; }
      loadLevel(Math.min(rec.level || 0, MISSIONS.length - 1));
      reset();
      run.score = rec.score || 0;
      if (rec.lives) run.lives = Math.min(run.squad, rec.lives);
      squad.resetFila();   // la partida guardada puede arrancar con aviones caidos: la fila sale de ahi
      setRunObjective(); setState(enterMission());
      beep(700, 0.08, 'square', 0.05);
    }
    // arranca la mision actual por la puerta que corresponda: guion largo (campaña, si lo tiene)
    // o tarjeta corta de briefing (ciclo de muerte). Devuelve el estado al que hay que ir.
    // Las misiones de REGRESO empiezan YA VOLANDO: no hay base de la que despegar, asi que el
    // estado 'takeoff' (cuenta regresiva + carrera + rotacion) no aplica y se entra directo a jugar.
    // El TREN va con la puerta de entrada: si el nivel empieza ya volando, viene recogido de fabrica
    // (nunca hubo pista de la que levantarlo); si hay carrera, baja para el despegue.
    function afterBrief() {
      // (27/11, el autor: "debe despegar con ruedas y despues irseles, como siempre"): la etapa 4 del tutorial (y el
      // SOBREVUELO) arranca en el aire RECIEN LEVANTADA de la BAM MALVINAS — el tren abajo, y se guarda solo en vuelo.
      // Aca se lo pisaba a 0 por arrancar en el aire, y el avion salio de la pista sin ruedas
      const recienLevanta = cfg.start === 'air' && islas.activa() && (sobrevuelo || (libro && libro.tut && TUTORIAL_ETAPAS[libro.k] && TUTORIAL_ETAPAS[libro.k].desdePuerto));
      run.gear = cfg.start === 'air' && !recienLevanta ? 0 : 1;
      // UNA CUENTA SOLA (18/10, el autor: "el conteo es doble; si hay despegue es con despegue, y si no hay
      // despegue, 3 segundos antes de darme el control"): con pista, la cuenta es la del despegue y el control
      // llega al despegar; la corrida suelta que arranca EN VUELO entra al despegue ya pasada la carrera (toT 3)
      // y tiene la cuenta del piloto automatico
      autoAire = conAuto && suelto() && cfg.start === 'air' && !sobrevuelo;   // (el sobrevuelo ya sale volando en las islas: sin la cuenta del piloto en el pasillo)
      if (autoAire) { toT = 3; toCount = 4; return 'takeoff'; }
      return cfg.start === 'air' ? 'play' : 'takeoff';
    }
    // ---------- EL INTERSTICIAL (G-09) ----------
    // Negro con una linea y nada mas. No es una pantalla: es un CORTE, el respiro que separa dos
    // cosas para que no se lean como una sola. Lo usa la campaña para dos momentos:
    //   · el TITULO de la mision, antes de que aparezca la escena con su imagen;
    //   · el «DIA SIGUIENTE», entre una mision y la que sigue.
    //
    // ES EXCLUSIVO DE CAMPAÑA. Por el mismo bloque de posmision pasan las herramientas (`S.test`) y
    // los modos arena, pasadas y ciclo: ninguno lo ve, y por eso el gate esta en quien lo arma y no
    // adentro del estado.
    let interTxt = '', interT = 0, interDur = 0, interNext = null;
    const INTER_TIT = 2.2;    // el titulo de la mision
    const INTER_DIA = 1.8;
    const CORTE_FASE_S = 2.6;  // el negro de una FASE con `corte` (la trepada, la bajada): se lee y sigue    // «DIA SIGUIENTE» — mas corto: es un corte, no una portada

    /** Arma el intersticial y devuelve el estado, para poder hacer `setState(armarInter(...))`. */
    function armarInter(txt, seg, next) {
      interTxt = txt || ''; interT = 0; interDur = seg; interNext = next || null;
      return 'inter';
    }

    function enterMission() {
      const m = curMission();
      // EL TITULO EN NEGRO ANTES DE LA ESCENA. Sin esto la primera linea del guion entra encima de
      // la pantalla anterior y las dos misiones se leen como una sola tirada.
      if (gameMode === 'campaign' && m.story) {
        return armarInter(m.name, INTER_TIT, () => { initStory(m.story); setState('story'); });
      }
      briefT = 0; return 'brief';
    }
    // elige una mision al azar para el CICLO DE MUERTE (solo las misiones CON buque)
    function randomMission() { loadLevel(randomShipMission()); }
    /** QUE CLIMAX juega el run: 'pasada' o 'arena' (SPEC_MODO_PASADA RF-14).
     *
     *  ES DATO DE LA MISION, no una rama de codigo: sale del campo `climax` de data/missions.js y
     *  el default —lo que juega una mision con buque que no dice nada— es la PASADA. Cambiar una
     *  mision de climax es cambiar una palabra en ese archivo.
     *
     *  MINUTOS SAGRADOS (gameMode 'arena') y PASADAS MORTALES ('pasadas') son la excepcion, y no
     *  es una inconsistencia: esos dos modos NO juegan la mision, juegan UN climax suelto — el
     *  buque es nada mas el escenario. Por eso mandan ellos y no el campo. */
    function runClimax() {
      if (pulsoProbe) return 'pulso';                      // sonda de EL PULSO (Q1)
      if (exoR5 || escFin || escBl) return 'suelta';                // (5/12: el Exocet de EL INVINCIBLE va al buque — exoR5Armar, escFinArmar)
      if (gameMode === 'pasadas' || pasadaProbe) return 'pasada';
      if (gameMode === 'arena') return 'arena';
      // CICLO DE MUERTE JUEGA LA SUELTA (autor, 21/10: "ciclo de muerte esta metiendo un momentum y no
      // deberia, a menos que tengas un Exocet que requiere configurar; el soltar debe ser como en las
      // pruebas SMALL"). Sus blancos salen de las misiones de la campaña, que declaran 'arena' o 'pasada'
      // —las dos en cuarentena— y caian en el suplente, EL PULSO: subir, prender el radar y cargar el
      // blanco, que es como se lanza un Exocet y no como se suelta una bomba. Ahora la carga decide: con
      // Exocet, el Pulso; con bombas, LA SUELTA de la t17. (Va por `cargaDe` y no por exocetLanzable(),
      // que pregunta por este mismo climax.)
      // (3/12, el autor: el Super Etendard del CICLO busca con el radar en el camino y lanza apenas lo encuentra — el Exocet
      // sale guiado al buque del pasillo, como en EL SHEFFIELD sin el Pulso: tambien LA SUELTA, con su zona azul — cicloExo)
      if (gameMode === 'cycle' && suelto()) return 'suelta';
      return climaxOf(curMission()) || 'pasada';
    }
    // define el objetivo del run según el modo (campaña/ciclo: el goal de la mision; supervivencia: infinito)
    // `keepMusic` solo lo pasa el REINTENTO tras un derribo: ahi la musica sigue sonando.
    /** TODO LO QUE DEPENDE DE LA CARGA, junto: la bomba del buque, el estante de la suelta y el
     *  tanque en km. Sale de `setRunObjective` porque el HANGAR (N7) elige la carga DESPUES del
     *  briefing, y ahi hay que volver a armarlo con la carga nueva. */
    function prepararCarga() {
      const hayBlanco = runClimax() === 'suelta' && objectiveDist > 0;
      // LA DEFENSA CERCANA DEL BUQUE (data/defensas.js): Sea Cat en las primeras misiones de la
      // campaña, Sea Wolf en las ultimas; la mision lo puede decir. `?defensa=cat|wolf` la pisa.
      {
        let q = null; try { q = new URLSearchParams(location.search).get('defensa'); } catch (e) { }
        // (una ESTRUCTURA no trae Sea Cat ni Sea Wolf: son misiles de buque. Si la mision quiere una
        // defensa, la declara con `defensa:`)
        const est = objectiveKind === 'estructura';
        // (LA ITB, 18/10: en CICLO el Exocet de tierra ya le saco la defensa a cada blanco)
        seawolfSys.poner(!hayBlanco || (suelto() && run.itb) ? null : q || (est && curMission().defensa === undefined ? null
          : defensaDe(curMission(), MISSIONS.indexOf(curMission()))));
      }
      if (hayBlanco) cfg.carga = conBombaCentral(cfg.carga);
      // …y la mision dice cuantas pasadas da (una, salvo que pida mas) y si despues del buque hay
      // vuelta: con vuelta, pegarle abre EL ESCAPE en vez del negro (PLAN_VUELTA_REAL V0).
      // el cielo de la vuelta no sobrevive a un reintento: se devuelve el de la ida (loadLevel lo
      // olvida si en cambio se cargo otra mision, que trae el suyo)
      if (cieloIda !== null) { cfg.sky = cieloIda; cieloIda = null; applyCfg(); }
      capHechas = 0; capPaso = null;
      vir = null;   // una secuencia de viraje a medias no sobrevive a una corrida nueva
      escapeSys.terminar();
      escapeSys.resetFuga(); senas = null;
      blancoSys.preparar(hayBlanco, objectiveShip, objectiveDist, { PZ, W }, cfg.carga,
        // (en el TUTORIAL pegarle no abre el escape: sin radar no hay estrellas que perder, y la vuelta arranca de corrido)
        { pasadas: curMission() && curMission().pasadas, vuelta: fases.hayVuelta() || !!(curMission() && curMission().escape) || (gameMode === 'cycle' && suelto()),   /* (CICLO: el ESCAPÁ, 28/11) */ unGolpe: !!(curMission() && curMission().unGolpe),
          dificultad: curMission() && curMission().dificultad, bomba: bombaDeLaMision(),
          ciclo: gameMode === 'cycle' && suelto(),   // (3/12: puntos por pasar cerca y por pasarlo limpio)
          espoletas: suelto() ? espoletasDe(pichon) : 0,   // las del banco suelto
          // EL GUIA NO BOMBARDEA (1/12, el autor: sacarle la BRP al Learjet de la Plymouth): ni la bomba del buque.
          // Solo el rol `guia` del libro; los sin armas de los otros modos siguen como estaban
          sinArmas: soyGuia(),
          // el piso de una ESTRUCTURA: la explanada que la geografia le aplana debajo (0 sin geografia)
          piso: alturaBlanco(),
          // como ENCONTRO la mision al buque (PLAN_DEFENSAS_BUQUE F5): [{ tipo, estado, n? }]
          sistemasIniciales: curMission() && curMission().sistemasIniciales });
      // LA NAFTA COMO ALCANCE (PLAN_NAFTA_ALCANCE N3): el tanque se llena segun la carga YA RESUELTA
      // (la bomba del buque incluida). Va despues de la suelta por eso mismo. EN TODAS LAS MISIONES
      // Y MODOS desde el 30/9 (lo que cuelga pesa y se suelta igual en cualquiera); la cuenta en km,
      // solo con ruta.
      naftaSys.preparar(cfg.carga, rutaSys.hay());
      radarSys.preparar(PLANES[selPlane] && PLANES[selPlane].key);   // el radar propio: solo si el avion lo lleva
      // LAS CHAPITAS (CHAPITAS en data/tuning.js): cargas llenas, nada en el aire. EN CAMPAÑA las cargas
      // son las cartas de CHAFITAS que se ganaron en el banco del Pichon (0 a 4, data/upgrades.js);
      // en los demas modos, CHAPITAS.CARGAS
      chapitasSys.reset(conLibreta() ? chafitasDe(pichon) : CHAPITAS.CARGAS);
    }

    // ---------- EL HANGAR (estado 'carga', PLAN_NAFTA_ALCANCE N7) ----------
    // Despues del briefing y antes de despegar, desde M3 (decision del autor 24/9): se lee el blanco
    // y la distancia, se elige que colgar, y recien ahi se despega. Solo en CAMPAÑA — las
    // herramientas y los modos sueltos siguen saliendo con la carga que traen.
    const pideCarga = () => gameMode === 'campaign' && !S.test && curLevel >= CARGA_ELEGIBLE_DESDE;
    /** Lo que sigue al briefing: el hangar si toca, o el despegue de siempre. */
    function trasBrief(fade) {
      if (pideCarga()) {
        const i = CARGAS_ELEGIBLES.indexOf(cfg.carga);
        cargaSel = i < 0 ? 0 : i; cargaT = 0;
        setState('carga'); beep(600, 0.08, 'square', 0.05);
        return;
      }
      run.t = 0; entrarCargando(fade); setState(afterBrief()); sfxOne('lv1'); beep(600, 0.08, 'square', 0.05);
    }
    function cargaNav(dir) {
      cargaSel = (cargaSel + dir + CARGAS_ELEGIBLES.length) % CARGAS_ELEGIBLES.length;
      beep(520, 0.05, 'square', 0.04);
    }
    function cargaConfirm() {
      if (cargaT < 0.4) return;          // gracia: la tecla que cerro el briefing no elige sola
      cfg.carga = CARGAS_ELEGIBLES[cargaSel];
      prepararCarga();
      beep(880, 0.12, 'square', 0.06);
      run.t = 0; entrarCargando(1.0); setState(afterBrief()); sfxOne('lv1');
    }
    /** LA BOMBA DEL BUQUE de esta mision (data/bombas.js): MK-17 hasta el 25 de mayo, BRP-250 desde
     *  ahi; la mision la puede decir y `?bomba=mk17|brp` la pisa. */
    function bombaDeLaMision() {
      let q = null; try { q = new URLSearchParams(location.search).get('bomba'); } catch (e) { }
      if (BOMBAS[q]) return q;
      const m = curMission();
      // EN CAMPAÑA LA BRP ES UNA CARTA DEL BANCO (10/10, data/upgrades.js): la que trae la mision si la
      // fija, si no la de la libreta; en los demas modos, la regla de siempre (`bombaDe`)
      // (…y apagable en MEJORAS DEL PICHON: apagada, la MK-17 aunque se tenga la carta)
      // (EN LOS MODOS SUELTOS, la ultima que se eligio en el banco: BRP o SNAKEYE; si no, la MK-17)
      if (suelto()) return bombaSuelta(pichon);
      if (m && !m.bomba && conLibreta()) return bombaDeLibreta(pichon, cfg.movesOff);
      return bombaDe(m, MISSIONS.indexOf(m));
    }
    /** El renglon del hangar con la bomba de hoy y su dato curioso (el origen). */
    function fichaBomba() {
      const id = bombaDeLaMision(), b = bombaInfo(id);
      return T('bomba_ficha', { n: b.nombre, kg: b.kg, o: getLang() === 'en' ? b.en : b.es.toUpperCase() });
    }
    /** Las tarjetas del hangar, con los numeros ya hechos: el dibujo no sabe de nafta. */
    function filasCarga() {
      const sinChancha = !!(curMission() && curMission().chancha === false) || sinSonda();
      return CARGAS_ELEGIBLES.map(id => {
        const c = cargaDe(id), b = colgadoDe(id).bombas, v = Math.round((velRelativa(colgadoDe(id)) - 1) * 100);
        return {
          nombre: getLang() === 'en' ? c.en : c.es,
          datos: [T('cargaKm', { km: capacidadKm(id) }), b === 1 ? T('cargaBomba1') : T('cargaBombas', { n: b }),
            T('cargaVel', { v: (v > 0 ? '+' : '') + v + '%' })].join('  ·  '),
          desc: T('cargaDesc_' + id),
          // las que dependen de la Chancha (menos tanque que la base) avisan si en esta mision no viene
          aviso: sinChancha && capacidadKm(id) < capacidadKm(CARGA_BASE) ? T('cargaSinChancha') : null,
        };
      });
    }

    /** EL NOMBRE QUE SE MUESTRA del objetivo: en CICLO DE MUERTE no tiene nombre ("al azar, sin nombre e
     *  infinitos", PLAN_ROGUELIKE_SUELTOS §4); en lo demas, el del buque. (`objectiveShip` sigue siendo la
     *  clave del buque: de ella salen su perfil, su defensa y su Pulso.) */
    const nombreObjetivo = () => (gameMode === 'cycle' && suelto() ? T('ciclo_objetivo') : txDato(objectiveShip));   // (el CASCO DE PRÁCTICA del tutorial: data/en/misiones.js)
    function setRunObjective(keepMusic) {
      if (gameMode === 'campaign' || gameMode === 'cycle' || gameMode === 'arena' || gameMode === 'pasadas') {
        const m = curMission(), g = goalOf(m);
        objectiveDist = g.dist(m.goal) * QA_DIST;
        // CICLO DE MUERTE (PLAN_ROGUELIKE_SUELTOS §4, el autor 17/10: "aprox 3 o 4 km"): un objetivo cada 3 a 4 km
        if (gameMode === 'cycle' && suelto()) objectiveDist = (3000 + Math.random() * 1000 + (gigNivel ? OLA_GIGANTE.SUELTO.MAR_M : 0)) * QA_DIST;
        objectiveShip = g.label(m.goal);
        objectiveKind = m.goal.kind || 'ship';
        g.setup(m.goal);
      }
      else { objectiveDist = 0; objectiveShip = randomShip(); objectiveKind = 'ship'; }
      // LOS TRAMOS de la corrida (SPEC_TRAMOS RF-01). Va ACA y no en `reset()` porque es donde
      // se calcula `objectiveDist`, y las fracciones no significan nada sin su objetivo: atarlos
      // al mismo lugar es lo que garantiza que los dos son SIEMPRE del mismo run. Los modos sin
      // objetivo (POR LA PATRIA) quedan sin tramos, que es el alcance v1 del spec.
      tramos.setTramos(objectiveDist > 0 && curMission() ? curMission().tramos : null, objectiveDist);
      // EL ZIGZAG de la corrida (PLAN_PASILLO_ZIGZAG Z1) va al lado de los tramos y por la misma
      // razon exacta: su ventana `desde`/`hasta` son fracciones, y una fraccion sin su objetivo
      // no significa nada. A diferencia de los tramos, un modo SIN objetivo si puede llevar
      // zigzag (el preset del menu en POR LA PATRIA): ahi la ventana vale entera.
      zigzag.setZigzag(curMission() ? curMission().zigzag : null, objectiveDist);
      // EL FRENTE DE TORMENTA (18/11, systems/frente.js): el de la mision (`frente` en su entrada) o, en POR LA
      // PATRIA y CICLO, al azar con cielo de dia (y nunca en el nivel de la ola gigante, que ya es tormenta)
      {
        const dia = ['dawn', 'clear', 'sun', 'cloudy', 'dusk'].includes(cfg.sky);
        let fdef = suelto() ? (dia && !gigNivel ? sortearFrente(objectiveDist) : null) : (curMission() && curMission().frente) || null;
        // VIENTOS DEL ATLANTICO (4/12, "la niebla, viento, etc"): a veces un frente, como en los sueltos — y siempre despeja
        if (chillDef() && !libro) {
          fdef = sortearFrente(0);
          if (fdef && fdef.hastaM == null) { const [a, b] = CLIMA_VIENTOS.FRENTE_M; fdef.hastaM = fdef.desdeM + a + Math.random() * (b - a); }
        }
        setFrente(fdef, objectiveDist);
        if (hayFrente()) precargarCielo('storm');
      }
      // LAS FASES de la corrida (PLAN_MISION_CINCO_FASES §11), tercer vecino de la misma cuadra y
      // por el mismo motivo: tambien son fracciones de `objectiveDist`. La diferencia con los
      // tramos es el ALCANCE — las fases pasan de 1, porque la VUELTA ocurre despues del buque.
      // Una mision sin `fases` (o sea: todas las de hoy) entra como null y nadie lee nada.
      fases.setFases(objectiveDist > 0 && curMission() ? curMission().fases : null, objectiveDist);
      // `base`: los metros DECLARADOS de la ida (sin `?qa`), contra los que se traduce una geografia
      // escrita en kilometros (PLAN_GEOGRAFIA G5)
      geografia.cargar(objectiveDist > 0 && curMission() ? curMission().geografia : null, objectiveDist,
        objectiveDist > 0 && curMission() ? goalOf(curMission()).dist(curMission().goal) : 0);
      // LOS MODOS SUELTOS: un mapa al azar que cambia mientras se vuela (16/10). Sin blanco (POR LA PATRIA),
      // escrito contra un largo enorme; con blanco (el ciclo), contra el blanco y con mar alrededor del buque.
      if (suelto()) {
        const g = sortearGeografia(objectiveDist, objectiveDist > 0 && objectiveKind !== 'distance');
        geografia.cargar(g.lista, g.obj, g.obj);
      }
      // LA RUTA (PLAN_NAFTA_ALCANCE N1): los km REALES de la mision, anclados a sus fases. Va pegada
      // a las fases porque se ancla a ellas; sin `ruta` (todas las de hoy) queda apagada.
      rutaSys.setRuta(objectiveDist > 0 && curMission() ? curMission().ruta : null,
        curMission() ? curMission().fases : null, objectiveDist);
      if (alRojo()) rutaSys.retenerRadar();   // (la Chancha al rojo: el radar espera a que te llene)
      alcanceAntes = null;
      radarScanT = -1;   // corrida nueva: run.t vuelve a 0 y un reloj viejo se volveria a disparar
      // EL PULSO necesita saber CONTRA QUE buque es la prueba: de su clase sale como se muere en
      // la cinematica del premio. Va aca y no en reset() porque el objetivo se define despues.
      pulso.setShip(objectiveShip);
      // LA SUELTA: el buque del pasillo, prendido solo si la mision lo declara como climax.
      // …y con LA BOMBA DEL BUQUE colgada: en estas misiones todo avion lleva la del centro, sea cual
      // sea la carga elegida (data/cargas.js, conBombaCentral). Se ve en el avion y en el estante.
      //
      // M1 Y M2 SALEN CON LA CARGA BASE (PLAN_NAFTA_ALCANCE N7): el hangar abre en M3, y lo elegido
      // en otra partida no puede colarse en el tutorial.
      if (gameMode === 'campaign' && !S.test && curLevel < CARGA_ELEGIBLE_DESDE) cfg.carga = CARGA_BASE;
      // LA CARGA ES DEL AVION (12/10, data/cargas.js): la India solo la cuelga el Dagger, y el Dagger sale
      // con ella si nadie eligio otra (fuera de la campaña no hay hangar).
      // …Y EN LOS MODOS SUELTOS LA CARGA LA DA LA LIBRETA (17/10): sin tanques hasta la carta TANQUES; el
      // Exocet del Super Etendard, con la suya.
      if (suelto()) cfg.carga = cargaSuelta();
      cfg.carga = cargaParaAvion(cfg.carga, PLANES[selPlane] && PLANES[selPlane].key);
      // LAS ISLAS: UNA BOMBA (29/11, el autor, el Skyhawk en las islas: "la UI muestra 3 bombas y 2 tanques de nafta,
      // imposible"): ahi no hay hangar y la carga venia de lo ultimo elegido; una de mas de ISLAS_BOMBAS bombas vuelve a la
      // BASE (2 tanques + la bomba del centro). Las propias que no son de bombas (el Exocet, la bodega del Hercules) quedan
      if (islas.activa() && !cargaDe(cfg.carga).exocet && !cargaDe(cfg.carga).bombasN && bombasDe(cfg.carga) > ISLAS_BOMBAS)
        cfg.carga = cargaParaAvion(CARGA_BASE, PLANES[selPlane] && PLANES[selPlane].key);
      prepararCarga();
      pulso.setExocet(exocetLanzable());   // la prueba del Exocet: siempre pega o se va para otro lado
      exocetAvisado = false; exocetLejos = false;
      exoZona.aviso = false; exoZona.t0 = -1; exoZona.apura = false; exoSaleT = -1;
      // EL AVION ELEGIDO VUELA DISTINTO (16/10, el Hercules bombardero, data/planes.js): su velocidad, su
      // cañon y su bodega. Se escribe en CADA corrida (resetRun no conoce estos campos): sin avion propio,
      // null y la de siempre. La bodega solo fuera de LA SUELTA, que arma sus bombas por pasada.
      const avSel = PLANES[selPlane];
      run.vuelo = (avSel && avSel.vuelo) || null;
      run.rolidoK = perfilDe(avSel && avSel.key).rolido;   // el giro libre [Q]/[E] de ESTE avion (data/perfiles.js)
      { const pf = perfilDe(avSel && avSel.key); run.esquiveBase = pf.esquive; run.esquiveClase = pf.maniobras; vientoAltoEst.rayoK = pf.rayo; }   // EL ESQUIVE de ESTE avion (data/perfiles.js)
      frio.reiniciar(); frio.avion(perfilDe(avSel && avSel.key).frio);   // EL FRIO de ESTE avion (data/perfiles.js `frio`)
      fallasFrioHechas = false;
      run.canon = (avSel && avSel.canon) || null;
      run.calibre = calibreDe(avSel && avSel.key);   // 20 o 30 mm contra los sistemas del buque (PLAN_DEFENSAS_BUQUE)
      run.sinCanon = !!(avSel && avSel.sinCanon);   // los que no tenian armas (el Fenix, el Neptune): sin cañon
      // …ni bombas ni chafitas (`sinArmas`): arrancan sin nada, y el HUD no muestra lo que no tienen
      run.sinBombas = !!(avSel && avSel.sinArmas);
      if (run.sinBombas) { run.msl = 0; chapitasSys.reset(0); }
      // LA ETAPA 1 DEL TUTORIAL VA SIN BOMBAS (30/11, el autor: "la etapa 1 indica que tengo puesto bombas, no es asi"): la
      // etapa (`sinBombas`, data/tutorial.js) no las cuelga; el estante queda en los TANQUES
      const tutSinBombas = !!(libro && libro.tut && TUTORIAL_ETAPAS[libro.k] && TUTORIAL_ETAPAS[libro.k].sinBombas) || !!(chillDef() && chillDef().sinBombas);
      run.tutRasAuto = false; run.tutVertK = 1;   // (1/12: lo que prende un paso del tutorial no se cuela a otra corrida)
      if (tutSinBombas) { run.sinBombas = true; run.msl = 0; run.secundaria = 'tanque'; }
      run.mslMax = avSel && cargaDe(cfg.carga).bombasN && runClimax() !== 'suelta' ? bombasDe(cfg.carga) : 0;
      run.mslCada = 0;
      // VIENTOS DEL ATLANTICO (4/12, el autor: "solo tiene tanques, no tiene chaffs"): ni bombas que reponer ni chafitas
      if (chillDef()) { run.mslMax = 0; run.msl = 0; chapitasSys.reset(0); }
      // LOS MODOS SUELTOS ARRANCAN CON UNA BOMBA (17/10): una MK-17, para poder atacar siempre — mas las del
      // SOPORTE MULTIPLE —, que se repone como siempre. El CAÑON de la carta se lo devuelve al que no lo traia.
      // CON EL EXOCET NO HAY BOMBAS (23/11, el autor: "al seleccionar el Super Etendard tengo 3 bombas, no se por que"): la
      // carga es el misil y un tanque — el arma es el Exocet y nada mas. El tablero no muestra la fila de la bomba.
      run.soloExocet = !!(cargaDe(cfg.carga) || {}).exocet;
      // (EL SHEFFIELD: el radar propio prendido al ras, adentro del radar enemigo, delata MAS DESPACIO — `radarBajoK`)
      run.delataBajoK = (curMission() && curMission().radarBajoK) || 1;
      run.exoUbicado = false;   // el blanco del Exocet: lo ubica el ECO del radar (abajo, radarSys.tick)
      zonasM = null;   // LAS ZONAS DEL NEPTUNE se arman de nuevo en cada corrida (al azar: ver armarZonas)
      if (run.soloExocet) { run.mslMax = 0; run.msl = 0; run.secundaria = 'exocet'; }
      else if (run.secundaria === 'exocet') run.secundaria = 'bomba';
      if (suelto() && !run.mslMax && !run.sinBombas && !run.soloExocet) { run.mslMax = 1 + soporteDe(pichon); run.mslCada = 7; }
      // …Y EL ESTANTE CUENTA ESA BOMBA (29/11): sin `mslMax` el estante arrancaba con MSL_MAX (3) — las del pasillo de
      // siempre—, que en las islas no cuelgan de ningun lado. Ahi el tope es la carga (ISLAS_BOMBAS, data/islas_teatro.js);
      // la reposicion sigue la de antes (`mslCada` 7 s)
      if (islas.activa() && !suelto() && !run.mslMax && !run.sinBombas && !run.soloExocet) {
        run.mslMax = Math.max(1, Math.min(ISLAS_BOMBAS, bombasDe(cfg.carga))); run.mslCada = 7;
      }
      if (suelto() && run.sinCanon && pichon.includes('canon')) run.sinCanon = false;
      libretaEnRun();
      // LAS FALLAS: corrida nueva, cada avion tira su dado (siguienteBlanco tira la suya despues de traer la flota)
      if (suelto() && !encadena) { tirarFlota(); esquirlasVistas = 0; tallerAlDespegar(); }
      topeColgado();
      if (run.mslMax) run.msl = run.mslMax;
      // MUSICA: campaña usa game.mp3; ciclo y supervivencia mantienen la pista elegida en el
      // reproductor (no la re-sortean). Arranca de cero al empezar el mapa, SALVO al reintentar
      // tras morir: ahi continua donde venia, sin corte.
      // La mision puede pedir SU pista (`musica` en data/missions.js): hoy solo M3, con ALAMBRE.
      // Se pasa el NOMBRE, no un indice: la lista del reproductor crece y se reordena, y un
      // numero acá se volveria mentira sin que nada lo avise.
      // …y una salida del LIBRO DE VUELO suena una de music/original al azar (autor, 13/10: "me
      // referi solo a libro de vuelo"). La CAMPAÑA no: cada mision va a tener su tema y su repertorio.
      // LOS MODOS SUELTOS (16/10): una pista AL AZAR por corrida, de las de las misiones (no la `original`)
      if (suelto() && !keepMusic) sortearPista();
      // …SALVO POR LA PATRIA Y CICLO DE MUERTE (17/10, el autor: "deben reproducir de forma aleatoria la
      // carpeta de music original, y nunca terminar: siempre alguna reproduce"): como el libro de vuelo,
      // una de music/original al azar y, al terminar, otra (systems/audio.js, sortearMision).
      setRunMusic(gameMode === 'campaign', curLevel, keepMusic, !!S.test,
        gameMode === 'campaign' ? (curMission() || {}).musica
          // (el TUTORIAL corre como 'cycle': su tema fijo de music/original llega igual — 21/11, karera2 en la etapa 1)
          : libro && libro.tut && /^(original|lista):/.test((curMission() || {}).musica || '') ? curMission().musica
          // LAS ISLAS LIBRES (22/11, el autor: "misty mountains y todos los temas originales en el mapa de islas libre de
          // forma aleatoria, no en tutorial"): music/original + Misty al azar, y al terminar otra
          : islas.activa() && !libro ? 'azar:original/vocales/misty_malvinas.m4a'
          // VIENTOS DEL ATLANTICO: la musica chill (systems/audio.js)
          : chillDef() ? (arosOn() ? 'destreza' : chillDef().musica)   /* (6/12: DESTREZA con sus temas; PAZ, la chill) */
          : null,   // S.test: PRUEBAS y el selector de misiones → ZONA RASANTE
        !!libro || suelto(),
        gameMode === 'campaign' || (!!libro && !libro.tut));   // musica exclusiva: el tema elegido no la pisa (9/12)
    }

    // ---------- OPCIONES: LA pantalla de configuración ----------
    // Antes esto estaba partido en dos: OPCIONES (idioma y poco más) y el menú [M], que se abría
    // SOLO desde la selección de avión. Eso dejaba a la campaña sin acceso a nada — y varias de
    // las filas de [M] (COMBUSTIBLE, ENERGÍA, PIRUETAS) sí la afectan. Se unificaron acá y [M]
    // dejó de existir. OJO: desde la campaña v0.0.1 cada misión pisa TODO el bloque de mapa y
    // ambiente (sky/water/terrain/wind/obstacles/coast/bombs/rain/fog/squad — ver C() en
    // data/missions.js), así que en campaña esas filas son de solo-mirar.
    //
    // La lista lleva ENCABEZADOS de sección, y los de las filas de prototipado dicen en qué modos
    // sirven: quien juega la campaña tiene que poder ver de un vistazo que el bloque de MAPA no
    // le hace nada.
    //
    // FORMA DE UNA FILA: { label, opts, names, get, set } — `label` y `names` son funciones para
    // que cambiar el IDIOMA (que es una fila de esta misma pantalla) repinte el resto al instante.
    // `save` es la clave de localStorage; `preview` le pide al render que dibuje el valor.
    const yesNo = () => [T('optYes'), T('optNo')];
    // (2/12) OPCIONES -> PANTALLA: los tamaños de ventana, y si el modo elegido pide reiniciar (SIN BORDES)
    // (2/12, autor) 'dispositivo' de fabrica: el tamaño del monitor (su area de trabajo; main.js lo recorta)
    const TAMANOS = ['dispositivo', '960×540', '1280×720', '1600×900', '1920×1080', '2560×1440'];
    let pantallaReinicia = false;
    const tamanoDe = v => v === 'dispositivo' ? [screen.width, screen.height] : v.split('×').map(Number);
    const aplicarTamano = () => { const rv = window.rasanteVentana; if (rv && rv.tamano && cfg.pantalla === 'ventana') { const [a, b] = tamanoDe(cfg.tamano || TAMANOS[0]); rv.tamano(a, b); } };
    // (13/12, el autor via DEMO) de fabrica: MUSICA 70, AMBIENTE 80, UNIDAD 100 — igual que audio.js nivelJugador; RESTAURAR vuelve aca
    const volSel = { musica: 7, ambiente: 8, unidad: 10 };   // OPCIONES → SONIDO, de 0 a 10
    // LAS FILAS DEL MANDO, COMPARTIDAS (6/12, el autor: "invertir ejes por ejemplo y otra cosa que consideres"): OPCIONES →
    // CONTROL (y por ella la pausa) y MEJORAS DEL PICHON usan LOS MISMOS objetos — una sola fila, dos pantallas.
    // LA VIBRACION DEL MANDO (26/11, core/vibra.js): SI, SUAVE (la mitad) o NO
    const FILA_VIBRA = { desc: 'optdVibra', label: () => T('optVibra'), opts: [1, 0.5, 0], names: () => [T('optVibra_si'), T('optVibra_suave'), T('optVibra_no')],
      get: () => cfg.vibra, set: v => cfg.vibra = v, save: 'rasante_vibra',
      card: () => prefCard('Vibra', () => T('optVibra')) };
    // EJE Y — UNA SOLA FILA PARA TODO (teclado y stick, en todos los modos; △ la alterna en vivo). Y NO SE GUARDA a proposito
    // (15/9, pedido del autor): el eje dado vuelta te rompe el vuelo entero y —persistido— tambien la partida siguiente,
    // cuando ya no te acordas de haberlo tocado. Arrancar siempre en el default le ahorra una corrida a quien lo rozo sin querer
    const FILA_INVY = { desc: 'optdInvY', label: () => T('optInvY'), opts: [0, 1], names: () => [T('optInvYNo'), T('optInvYYes')],
      get: () => cfg.invY, set: v => cfg.invY = v,
      card: () => prefCard('InvY', () => T('optInvY')) };
    const FILAS_CONTROL = [
      FILA_INVY,
      // EJE X: izquierda/derecha y el rolido dados vuelta, teclado y stick (core/input.js INV_X). Este SI se guarda: no te
      // deja sin subir ni bajar como el Y — y quien lo quiere invertido lo quiere siempre
      { desc: 'optdInvX', label: () => T('optInvX'), opts: [0, 1], names: () => [T('optInvXNo'), T('optInvXYes')],
        get: () => cfg.invX, set: v => cfg.invX = v, save: 'rasante_inv_x' },
      // ZONA MUERTA del stick: cuanto hay que moverlo para que cuente (era fija en 0,35). Chica = responde con un toque; grande
      // = para un mando gastado que deriva solo
      { desc: 'optdZonaM', label: () => T('optZonaM'), opts: [0.2, 0.35, 0.5], names: () => [T('optZonaM_chica'), T('optZonaM_media'), T('optZonaM_grande')],
        get: () => cfg.zonaMuerta, set: v => cfg.zonaMuerta = v, save: 'rasante_zona_muerta' },
      FILA_VIBRA,
    ];
    // TEMBLOR DE PANTALLA: el sacudon de la camara con los golpes y explosiones (game.js) y el del tablero (render/hud.js).
    // (8/12) Paso de CONTROL a PANTALLA: es como se VE, no como se maneja
    const FILA_TEMBLOR = { desc: 'optdTemblor', label: () => T('optTemblor'), opts: [1, 0.5, 0], names: () => [T('optTemblor_si'), T('optTemblor_suave'), T('optTemblor_no')],
      get: () => cfg.temblor, set: v => cfg.temblor = v, save: 'rasante_temblor' };
    // (8/12, el autor: "OPCIONES esta tirada asi nomas"): REORDENADA por tema — GENERAL, PANTALLA, SONIDO, CONTROLES y
    // VUELO (el puesto de piloto, que antes vivia escondido en MEJORAS DEL PICHON). Las claves de localStorage no cambian.
    // `desc` = la clave de la descripcion que se despliega bajo la fila marcada; `bar` = se dibuja como barra; `off` = la fila
    // no aplica ahora (se ve apagada y no se puede editar). MUSICA SI/NO se fue: volumen de musica en 0 = musica apagada
    // (musicaOn() ya era `volSel.musica > 0`).
    const onOff = () => [T('mejOn'), T('mejOff')];
    const prefCard = (k, label) => ({ name: label(), desc: T('mejd' + k), seq: T('mejk' + k) });
    // PUESTO DE PILOTO: preferencias de la PERSONA que vuela, no del avión ni del mapa. Todas
    // persisten, porque quien invirtió el eje una vez lo quiere invertido siempre.
    const FILAS_VUELO = [
      // ESQUEMA DE CONTROL: la única fila que cambia cómo se JUEGA y no cómo se ve.
      // (8/12, el autor: CONTROL, MIRA y DIFICULTAD ADAPTATIVA "quedan como opciones de dev"): `soloDev` — fuera del DEV no
      // se ven ni se releen, y vale el default de cfg (core/state.js)
      { soloDev: true, desc: 'optdControl', label: () => T('optControl'), opts: [CTRL_DIRECT, CTRL_BANK, CTRL_MIRA],
        names: () => [T('optCtrlDirect'), T('optCtrlBank'), T('optCtrlMira')],
        get: () => cfg.control, set: v => { cfg.control = v; run.bankA = 0; }, save: 'rasante_control2',   // clave '2' (3/12): todos arrancan en MIRA
        card: () => prefCard('Control', () => T('optControl')) },
      // (8/12, el autor: "dejarla default como esta hoy y si no APAGAR, que el horizonte quede fijo"): ACTIVO (TOTAL, el
      // default de cfg) o APAGADO (FIJO). EN PIRUETAS y LIBRE 360° quedan solo en DEV; un valor guardado de esos dos, fuera
      // del DEV, no pasa la validacion de loadOpts y vuelve al default
      { desc: 'optdHorizon', label: () => T('optHorizon'), opts: DEV ? [2, 0, 1, 3] : [2, 0],
        names: () => [T('optHzActivo'), T('optHzApagado'), ...(DEV ? [T('optHzMoves'), T('optHzFree')] : [])],
        get: () => cfg.horizon, set: v => cfg.horizon = v, save: 'rasante_horizonte',
        card: () => prefCard('Horizon', () => T('optHorizon')) },
      // MIRA FIJA o MOVIL. Con mando es siempre fija (no tiene con que moverla); en teclado
      // CAPS LOCK la alterna en vivo y escribe en esta misma clave.
      { soloDev: true, desc: 'optdAim', label: () => T('optAim'), opts: [0, 1], names: () => [T('optAimFixed'), T('optAimFree')],
        get: () => cfg.aim, set: v => { cfg.aim = v; if (!v) mouse.on = false; }, save: 'rasante_mira_modo',
        card: () => prefCard('Aim', () => T('optAim')) },
      // RETICULO: se elige VIÉNDOLO, no leyendo un número — de eso se encarga `preview`.
      { desc: 'optdMira', label: () => T('optMira'), opts: MIRA_IDS, names: () => MIRA_IDS.map(String), preview: 'mira',
        get: () => cfg.mira, set: v => cfg.mira = v, save: 'rasante_mira',
        card: () => prefCard('Mira', () => T('optMira')) },
      // EL DIRECTOR (22/11): la dificultad que se acomoda a como te va, en POR LA PATRIA y CICLO
      { soloDev: true, desc: 'optdDirector', label: () => T('optDirector'), opts: [true, false], names: onOff, sw: true,
        get: () => cfg.director, set: v => cfg.director = v, save: 'rasante_director',
        card: () => prefCard('Director', () => T('optDirector')) },
    ];
    // las de VUELO que son de DEV (el GAS MODO, la ENERGIA, la RED DE RADAR): van al bloque de DEV de OPCIONES
    const FILAS_VUELO_DEV = [
      // EL GAS MODO (22/11, playtest: "la mecanica del gas es demasiado molesta"): NORMAL (la de siempre), ESTABLE
      // (altura fija) y SUAVE (planea, sin subibaja). Ver VERT_MODOS en data/tuning.js.
      // (26/11, el autor: "el modo de gas nunca se cambia; en produccion no lo cambiemos nunca ni demos la opcion, es el que
      // ya esta"): `soloDev` — fuera del MODO DEV la fila no existe y el gas es siempre el default (core/state.js)
      { soloDev: true, label: () => T('optGas'), opts: VERT_MODOS, names: () => VERT_MODOS.map(m => T('optGas_' + m)),
        get: () => cfg.vert, set: v => cfg.vert = v, save: 'rasante_vert',
        card: () => prefCard('Gas', () => T('optGas')) },
      // ENERGIA: altura y velocidad se intercambian. Estaba en PARTIDA, pero es DESEMPEÑO del
      // avión — lo mismo que todo lo demás de esta pantalla.
      // (ENERGIA y RED DE RADAR son de DEV desde el 18/11: tunean el vuelo y el dibujo, no son preferencias del jugador)
      { dev: true, label: () => T('optEnergy'), opts: [true, false], names: onOff, sw: true,
        get: () => cfg.energy, set: v => cfg.energy = v, save: 'rasante_energia',
        card: () => prefCard('Energy', () => T('optEnergy')) },
      { dev: true, label: () => T('optNet'), opts: [0, 1, 2],
        names: () => [T('optNetOff'), T('optNetEnter'), T('optNetAlways')],
        get: () => cfg.radarNet, set: v => cfg.radarNet = v, save: 'rasante_red',
        card: () => prefCard('Net', () => T('optNet')) },
    ];
    const OPT_TODAS = [
      { head: 'optSecGeneral' },
      { desc: 'optdLang', label: () => T('optLang'), opts: LANGS, names: () => LANGS.map(l => STRINGS[l].langName),
        restaura: false,   // (RESTAURAR VALORES no cambia el idioma: quien lo eligio no quiere que se le vaya)
        get: () => getLang(), set: v => { setLang(v); applyChrome(); } },
      // RESTAURAR VALORES (12/12, el autor via DEMO: "un boton para restaurar los valores por defecto"): pide confirmacion
      // (avisoRestaurar) y vuelve cada fila a su valor de fabrica (`def`, ver restaurarOpciones). Esta en GENERAL para que
      // salga tambien en las OPCIONES de la pausa
      { desc: 'optdRestaurar', label: () => T('optRestaurar'), value: () => T('optRestaurarGo'), open: 'restaurar' },

      { head: 'optSecPantalla' },
      // PANTALLA COMPLETA o VENTANA (autor, 4/10). El juego abre a pantalla completa (electron/main.js);
      // si lo guardado es VENTANA, loadOpts() lo pide al cargar. En la web no hay a quien pedirselo.
      // (2/12, feedback de Mario: "full screen, ventana o borderless"): + SIN BORDES (ventana sin marco del tamaño del
      // monitor). Pasar a o desde SIN BORDES cambia el marco y se aplica al reiniciar: la fila lo avisa
      { desc: 'optdPantalla', label: () => T('optPantalla') + (pantallaReinicia ? ' · ' + T('optAlReiniciar') : ''), opts: ['completa', 'ventana', 'sinbordes'],
        names: () => [T('optPantalla_completa'), T('optPantalla_ventana'), T('optPantalla_sinbordes')],
        get: () => cfg.pantalla, save: 'rasante_pantalla', def: 'completa',
        set: v => { cfg.pantalla = v; const rv = window.rasanteVentana; if (!rv) return; if (rv.modo) pantallaReinicia = !!rv.modo(v); else rv.pantallaCompleta(v === 'completa'); aplicarTamano(); } },
      // EL TAMAÑO DE LA VENTANA (2/12): solo en VENTANA — en completa y sin bordes manda el monitor
      // clave '2': la primera se grabo con 1280×720 de fabrica; con la nueva todos arrancan en DISPOSITIVO
      { desc: 'optdTamano', label: () => T('optTamano'), opts: TAMANOS, names: () => TAMANOS.map(t => t === 'dispositivo' ? T('optTamano_disp') + ' ' + screen.width + '×' + screen.height : t),
        get: () => cfg.tamano || TAMANOS[0], save: 'rasante_tamano2', off: () => cfg.pantalla !== 'ventana',
        set: v => { cfg.tamano = v; aplicarTamano(); } },
      // LA ESCALA (2/12, "selector de resolucion"): el juego se dibuja siempre en la misma grilla; esto es como se estira
      { desc: 'optdEscala', label: () => T('optEscala'), opts: ['entera', 'llenar'], names: () => [T('optEscala_entera'), T('optEscala_llenar')],
        get: () => cfg.escala || 'llenar', save: 'rasante_escala2', set: v => { cfg.escala = v; setEscalaModo(v); } },
      // VSYNC (2/12): se aplica al reiniciar (electron/main.js PANT); sin vsync, el tope de FPS_TOPE
      { desc: 'optdVsync', label: () => T('optVsync') + ' · ' + T('optAlReiniciar'), opts: ['si', 'no'], names: yesNo,
        def: 'si', get: () => cfg.vsync || (window.rasanteVentana && window.rasanteVentana.vsyncGuardado === false ? 'no' : 'si'), save: 'rasante_vsync',
        set: v => { cfg.vsync = v; if (window.rasanteVentana && window.rasanteVentana.vsync) window.rasanteVentana.vsync(v === 'si'); } },

      // EL FONDO ALREDEDOR DEL JUEGO (3/10): lo que llena el marco que deja la escala entera en una
      // ventana que no es multiplo del buffer — negro, el resplandor del propio juego o el gabinete.
      { desc: 'optdFondo', label: () => T('optFondo'), opts: FONDOS, names: () => FONDOS.map(f => T('optFondo_' + f)),
        // clave '2': la primera ('rasante_fondo') se grabo con NEGRO de fabrica; con clave nueva todos
        // arrancan en el FICHIN, que paso a ser el default (autor, 3/10)
        get: () => cfg.fondo, set: v => { cfg.fondo = v; if (!fondoEnArranque) setFondo(v); }, save: 'rasante_fondo2' },   // (en el arranque manda el fichin)
      // CUAN CERCA DEL FICHIN (3/10): 1 el gabinete entero, 2 y 3 acercan y el juego crece
      { desc: 'optdZoom', label: () => T('optZoom'), opts: ZOOMS, names: () => ZOOMS.map(String),
        get: () => cfg.fichinZoom, set: v => { cfg.fichinZoom = v; setZoomFichin(v); }, save: 'rasante_fichin_zoom4' },   // la clave cambia con cada default nuevo (3/10 el 2; 4/10 el 3, despues segun el monitor): asi todos arrancan en el nuevo
      // EL EFECTO CRT (22/11): una clase en el body; la capa es CSS (#crt en styles.css)
      // SIN `save` (22/11, el autor: "el efecto CRT debe estar activado siempre desde el inicio"): cada arranque abre
      // con el CRT prendido —la clase ya viene en el HTML— y apagarlo dura hasta cerrar el juego
      { desc: 'optdCrt', label: () => T('optCrt'), opts: ['si', 'no'], names: yesNo, def: 'si',
        get: () => cfg.crt, set: v => { cfg.crt = v; document.body.classList.toggle('crt-si', v === 'si'); } },
      FILA_TEMBLOR,

      // EL SONIDO (18/10): MUSICA, AMBIENTE (el mundo y los enemigos) y UNIDAD (tu avion), data/mezcla.js
      { head: 'optSecSonido' },
      // (23/11, el autor: "que la musica se maneje desde opciones: poder bajar o quitar la musica, dejar los sonidos del
      // juego, o quitar todo, y los volumenes"): el parlante flotante se fue (styles.css .barra); TODO EL SONIDO es el
      // mute de siempre (se guarda en 'rasante_muted') y MUSICA apaga solo la musica (el volumen a 0, recuerda el de antes)
      { desc: 'optdSonidoTodo', label: () => T('optSonidoTodo'), opts: ['si', 'no'], names: yesNo, def: 'si',
        get: () => (isMuted() ? 'no' : 'si'), set: v => setMuted(v === 'no') },
      ...['musica', 'ambiente', 'unidad'].map(p => ({ desc: 'optdVol_' + p, bar: true, label: () => T('optVol_' + p), opts: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
        names: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => n * 10 + '%'),
        get: () => volSel[p], set: v => { volSel[p] = v; setNivel(p, v / 10); }, save: 'rasante_vol_' + p })),

      // LA MUSICA EN VUELO (26/11, el autor: "permitir cambiar musica desde opciones, DENTRO de opciones"): AL AZAR
      // (music/original + music/soundtrack) o un tema, que suena en todo vuelo y se repite. Las etapas del tutorial
      // traen el suyo y mandan igual. En la pausa, OPCIONES → TEMA ◄ ► lo cambia en el momento.
      // (2/12, el autor: "musica en vuelo deberia ser: al azar, instrumental, vocal"): ya no se elige un tema aca — el
      // sorteo de siempre, de todas o solo de un lado (audio.js CON_VOZ). El tema puntual sigue en la pausa (◄ ►)
      { desc: 'optdTemaVuelo', label: () => T('optTemaVuelo'), opts: ['azar', 'instrumental', 'vocal'], names: () => [T('optTemaAzar'), T('optTemaInstr'), T('optTemaVocal')],
        get: () => cfg.musicaVuelo || 'azar', set: v => { cfg.musicaVuelo = v; setFiltroVoz(v); }, save: 'rasante_musica_vuelo' },

      { head: 'optSecControl' },
      // EL MANDO (2/12, el autor: "dejemos claro cual es el boton desde configuracion que ACTIVA el modo joystick y el modo
      // teclado, de forma seleccionable"): AUTOMATICO = lo ultimo que tocaste (tecla o click → teclado; boton o stick →
      // joystick), y si no, lo que elijas. Lo guarda core/input.js (no usa `save`: tiene su clave)
      { desc: 'optdMando', label: () => T('optMando'), opts: ['auto', 'teclado', 'pad'], def: 'auto', names: () => [T('optMando_auto'), T('optMando_teclado'), T('optMando_pad')],
        get: () => mandoModo(), set: v => setMandoModo(v) },
      ...FILAS_CONTROL,
      { desc: 'optdControles', label: () => T('optSecCtrl'), value: () => T('optCtrlVer'), open: 'controles' },

      { head: 'optSecVuelo' },
      ...FILAS_VUELO,
      // (8/12, el autor: "mejoras del Pichon no tiene sentido que este ahi, ocultar de la version full"): solo en DEV.
      // Fuera del DEV tampoco se releen sus interruptores (loadOpts): sin la pantalla, una pirueta o una carga apagada de
      // antes no se podria volver a prender — en el juego publicado van todas prendidas
      { soloDev: true, desc: 'optdMejoras', label: () => T('optMejoras'), value: () => T('optMejorasGo'), open: 'mejoras' },


      { head: 'optSecPartida' },
      ...FILAS_VUELO_DEV,
      // ESCUADRÓN: las VIDAS, contadas como aviones de la formación (ver systems/squad.js).
      { label: () => T('optSquad'), opts: [1, 2, 3, 4, 5, 6, 7, 8],
        names: () => [T('optSquadSolo'), '2', '3', '4', '5', '6', '7', '8'],
        get: () => cfg.squad, set: v => cfg.squad = v, save: 'rasante_escuadron' },
      { label: () => T('optFuel'), opts: [true, false], names: yesNo,
        get: () => cfg.fuelOn, set: v => cfg.fuelOn = v, save: 'rasante_combustible' },
      // MODELO DE SALUD (core/damage.js). Va PEGADO a ESCUADRON porque las dos filas contestan la
      // misma pregunta —cuanto aguanta el jugador— y separarlas obligaba a leerlas dos veces.
      // Vale para TODOS los modos y a futuro es una perilla de la dificultad.
      { label: () => T('optDmg'), opts: DMG_MODES,
        names: () => DMG_MODES.map(m => T('optDmg_' + m)),
        get: () => cfg.dmgMode, set: v => cfg.dmgMode = v, save: 'rasante_averias' },
      // CAMBIO DE PILOTO (26/9): va con las del escuadron porque contesta la misma pregunta — quien
      // vuela y que pasa con los demas. Apagado, el escuadron es el de siempre.
      // [true, false] y no al reves: `yesNo` empareja por POSICION (SI, NO). Con [false, true] la fila
      // decia SI estando apagada — paso: el autor la prendio y la P no hacia nada.
      { label: () => T('optCambio'), opts: [true, false], names: yesNo,
        // LA CLAVE ES OTRA QUE LA PRIMERA ('rasante_cambio_piloto', 26/9) A PROPOSITO: lo que quedo
        // guardado ahi se eligio con la etiqueta invertida, y un "SI" grabado como false no dice lo
        // que el jugador quiso. Con clave nueva, todos arrancan en el default nuevo (prendido).
        get: () => cfg.cambioPiloto, set: v => cfg.cambioPiloto = v, save: 'rasante_cambio_piloto2' },
      // QUE LE PASA AL RELEVADO (RF-15.5). Va pegada a las dos de arriba porque completa la misma
      // pregunta: cuántos aviones tenés, cuánto aguanta cada uno, y qué se ve cuando perdés uno.
      { label: () => T('optRelevo'), opts: ['auto', 'dmg', 'kill'],
        names: () => ['auto', 'dmg', 'kill'].map(m => T('optRelevo_' + m)),
        get: () => cfg.relevoFx, set: v => cfg.relevoFx = v, save: 'rasante_relevo' },
      // RALENTI DE LA PASADA (RF-12): los ultimos metros antes del buque, mas lentos.
      { label: () => T('optPasadaSlow'), opts: [true, false], names: yesNo,
        get: () => cfg.pasadaSlow, set: v => cfg.pasadaSlow = v, save: 'rasante_pasada_lenta' },
      // ENEMIGOS: movimiento propio (globos, helos patrullando, cazas que te buscan, fragatas).
      { label: () => T('optEnemies'), opts: [true, false],
        names: () => [T('optEnemiesOn'), T('optEnemiesOff')],
        get: () => cfg.enemyMove, set: v => cfg.enemyMove = v, save: 'rasante_enemigos' },

      // FONDO y AGUA también pintan el ARENA (three-arena lee theme.sky/theme.water), por eso no
      // están en el bloque de MAPA: ese es solo del PASILLO.
      //
      // Desde la campaña v0.0.1 cada misión pisa TAMBIÉN la lluvia (la rampa de clima del guion),
      // así que la vieja media-verdad del encabezado quedó saldada: en campaña, todo este bloque
      // lo decide la misión.
      { label: () => T('optRadioUI'), opts: ['toast', 'panel'],
        names: () => [T('optRadioToast'), T('optRadioPanel')],
        get: () => cfg.radioUI, set: v => cfg.radioUI = v, save: 'rasante_radioui' },
      // EL TABLERO: completo siempre, o solo lo que tiene algo que decir. Va PEGADA a la radio
      // porque las dos contestan la misma pregunta —cuanta pantalla ocupa la UI mientras volas— y
      // porque las dos son presentacion pura: ninguna cambia un numero del juego.
      { label: () => T('optHudAuto'), opts: ['fijo', 'auto'],
        names: () => [T('optHudFijo'), T('optHudPorDemanda')],
        get: () => cfg.hudAuto, set: v => cfg.hudAuto = v, save: 'rasante_hudauto' },

      { head: 'optSecAmbiente' },
      { note: 'optNoteAmbiente' },
      { label: () => T('optSky'), opts: ['dusk', 'night', 'storm', 'clear', 'cloudy', 'sun', 'moon', 'dawn'],
        names: () => [T('optSkyDusk'), T('optSkyNight'), T('optSkyStorm'), T('optSkyClear'),
                      T('optSkyCloudy'), T('optSkySun'), T('optSkyMoon'), T('optSkyDawn')],
        get: () => cfg.sky, set: v => { cfg.sky = v; applyCfg(); }, save: 'rasante_fondo' },
      // AGUA: AUTO primero (F5) — el mar lo elige el cielo. Los estilos a mano siguen estando y
      // siguen pisando; los cuatro nuevos son de clima (ver WATER_STYLES en data/palette.js).
      { label: () => T('optWater'), opts: ['auto', 'sea', 'violet', 'storm', 'night', 'sun', 'dawn'],
        names: () => [T('optWaterAuto'), T('optWaterSea'), T('optWaterViolet'), T('optWaterStorm'),
                      T('optWaterNight'), T('optWaterSun'), T('optWaterDawn')],
        get: () => cfg.water, set: v => { cfg.water = v; applyCfg(); }, save: 'rasante_agua' },
      // AGUA 3D EN EL PASILLO: la prueba de PLAN_MEJORAS_3D §5b. Va pegada a AGUA porque es la
      // misma pregunta —como se ve el mar— y porque asi se alterna sin salir del vuelo: la fila
      // no reconstruye nada, solo cambia cual de los dos mares esta visible.
      { note: 'optNoteAgua3D' },
      { label: () => T('optAgua3D'), opts: ['2d', '3d'],
        names: () => [T('optAgua3D_2d'), T('optAgua3D_3d')],
        get: () => cfg.agua3d, set: v => cfg.agua3d = v, save: 'rasante_agua3d' },
      // LAS TRES CAPAS DEL 3D (PLAN_MEJORAS_3D P3/P6/P2), en las dos escenas. Van con perilla y no
      // con un default porque son propuestas visuales a la vista: se alternan EN VUELO y se
      // comparan sin salir de la partida, que es la unica forma honesta de elegir un look.
      { note: 'optNote3D' },
      { label: () => T('optDuo3D'), opts: ['on', 'off'],
        names: () => [T('optDuo3D_on'), T('optDuo3D_off')],
        get: () => cfg.duo3d, set: v => cfg.duo3d = v, save: 'rasante_duo3d' },
      { label: () => T('optBruma3D'), opts: ['on', 'off'],
        names: () => [T('optBruma3D_on'), T('optBruma3D_off')],
        get: () => cfg.bruma3d, set: v => cfg.bruma3d = v, save: 'rasante_bruma3d' },
      { label: () => T('optAves3D'), opts: ['on', 'off'],
        names: () => [T('optAves3D_on'), T('optAves3D_off')],
        get: () => cfg.aves3d, set: v => cfg.aves3d = v, save: 'rasante_aves3d' },
      // DESENFOQUE DEL TURBO (render/desenfoque.js). Va en el bloque de AMBIENTE, al lado de la
      // lluvia, porque es exactamente lo mismo que ella: cambia como se VE el vuelo y no como se
      // juega. Se apaga entero desde aca — es el unico efecto del juego que pega un pegado de
      // pantalla completa por cuadro.
      { label: () => T('optBlur'), opts: ['on', 'off'],
        names: () => [T('optBlurOn'), T('optBlurOff')],
        get: () => cfg.desenfoque, set: v => cfg.desenfoque = v, save: 'rasante_desenfoque' },
      // EL RESPLANDOR (render/brillo.js). Va al lado del desenfoque porque son lo mismo de dos
      // maneras: un efecto de LENTE sobre el mundo que no toca el tablero.
      { label: () => T('optBrillo'), opts: ['on', 'off'],
        names: () => [T('optBlurOn'), T('optBlurOff')],
        get: () => cfg.brillo, set: v => cfg.brillo = v, save: 'rasante_brillo' },
      // LA LUZ DE BORDE (render/borde.js): el avion a contraluz, con el filo del lado del sol encendido.
      { label: () => T('optBorde'), opts: ['on', 'off'],
        names: () => [T('optBlurOn'), T('optBlurOff')],
        get: () => cfg.borde, set: v => cfg.borde = v, save: 'rasante_borde' },
      // LLUVIA: ambiente puro (ver cfg.rain en core/state.js y render/rain.js). Va acá y no en el
      // bloque de MAPA justamente porque NO cambia cómo se juega — MAPA es donde vive el VIENTO,
      // que sí te corta la velocidad.
      { label: () => T('optRain'), opts: Array.from({ length: RAIN_N }, (_, i) => i),
        names: () => [T('optRainOff'), T('optRainDrizzle'), T('optRainRain'), T('optRainStorm')],
        get: () => cfg.rain, set: v => cfg.rain = v, save: 'rasante_lluvia' },
      // NIEBLA DE GUERRA (render/marco.js): el velo de los costados. Es la UNICA fila de este
      // bloque que la campaña NO pisa — no es clima de la mision sino como querés ver el juego,
      // igual que el IDIOMA. Por eso persiste y por eso viene prendida.
      { label: () => T('optMarco'), opts: ['off', 'bruma', 'focus'],
        names: () => ['off', 'bruma', 'focus'].map(m => T('optMarco_' + m)),
        get: () => cfg.marco, set: v => cfg.marco = v, save: 'rasante_marco' },
      // LO TRANSONICO (PLAN_TRANSONICO): vapor de ala y cono. Va al lado de la niebla de guerra
      // por la misma razon — es como querés ver el juego, no una regla del mundo. Y tiene el
      // escalon intermedio a proposito: 'vapor' deja SOLO lo que un A-4 hacia de verdad.
      { label: () => T('optMach'), opts: ['off', 'vapor', 'todo'],
        names: () => ['off', 'vapor', 'todo'].map(m => T('optMach_' + m)),
        get: () => cfg.mach, set: v => cfg.mach = v, save: 'rasante_mach' },

      { head: 'optSecMapa' },
      // elegir COSTA trae su clima: día nublado de desembarco (el FONDO se puede cambiar después)
      { label: () => T('optTerrain'), opts: ['sea', 'land', 'coast'],
        names: () => [T('optTerrainSea'), T('optTerrainLand'), T('optTerrainCoast')],
        get: () => cfg.terrain, set: v => { cfg.terrain = v; if (v === 'coast') { cfg.sky = 'cloudy'; applyCfg(); } },
        save: 'rasante_terreno' },
      { label: () => T('optWind'), opts: [true, false], names: yesNo,
        get: () => cfg.wind, set: v => cfg.wind = v, save: 'rasante_viento' },
      // EL PASILLO EN ZIGZAG (PLAN_PASILLO_ZIGZAG). Va en el bloque de MAPA porque es eso: la
      // forma del carril. Es una perilla de PROTOTIPO —una mision de verdad trae su trazado en
      // el campo `zigzag:`, que pisa a esta— y por eso el default es RECTO: con RECTO el juego
      // es, bit a bit, el de antes de que el item existiera.
      // ...y las dos COSTAS: tierra de un solo lado, mar abierto del otro. Van en la misma fila
      // porque son la misma pregunta —que forma tiene el carril— y porque asi se alternan sin
      // salir del vuelo, que es como se compara de verdad.
      { label: () => T('optZigzag'), opts: [0, 1, 2, 3, 4],
        names: () => [T('optZigzag_0'), T('optZigzag_1'), T('optZigzag_2'),
                      T('optZigzag_3'), T('optZigzag_4')],
        get: () => cfg.zigzag | 0, set: v => cfg.zigzag = v, save: 'rasante_zigzag' },
      // LAS BARRERAS, en su propia fila. Es CUANTAS hay, no que forma tiene el pasillo: son dos
      // preguntas distintas y antes vivian pegadas en un preset ("CALLEJON CERRADO"), lo que
      // obligaba a elegir la forma del carril para poder elegir si habia barreras.
      { note: 'optNoteBarreras' },
      { label: () => T('optBarreras'), opts: [0, 1, 2],
        names: () => [T('optBarreras_0'), T('optBarreras_1'), T('optBarreras_2')],
        get: () => cfg.barreras | 0, set: v => cfg.barreras = v, save: 'rasante_barreras' },
      // NIEBLA: va acá, con VIENTO y OBSTÁCULOS, porque CAMBIA CÓMO SE JUEGA — no es ambiente.
      { label: () => T('optFog'), opts: [0, 1, 2],
        names: () => [T('optFogOff'), T('optFogLight'), T('optFogThick')],
        get: () => cfg.fog, set: v => { cfg.fog = v; resetFog(); }, save: 'rasante_niebla' },
      { label: () => T('optFogLen'), opts: [0, 1, 2, 3],
        names: () => [T('optFogLen0'), T('optFogLen1'), T('optFogLen2'), T('optFogLen3')],
        get: () => cfg.fogLen, set: v => { cfg.fogLen = v; resetFog(); }, save: 'rasante_niebla_largo' },
      { label: () => T('optObst'), opts: [0, 0.5, 1, 1.7],
        names: () => [T('optObst0'), T('optObst1'), T('optObst2'), T('optObst3')],
        get: () => cfg.obstacles, set: v => cfg.obstacles = v, save: 'rasante_obstaculos' },
      { label: () => T('optBombs'), opts: [0, 0.5, 1, 2],
        names: () => [T('optBombs0'), T('optBombs1'), T('optBombs2'), T('optBombs3')],
        get: () => cfg.bombs, set: v => cfg.bombs = v, save: 'rasante_bombardeo' },
      { label: () => T('optCoast'), opts: [120, 230, 400],
        names: () => [T('optCoastShort'), T('optCoastMid'), T('optCoastLong')],
        get: () => cfg.coast, set: v => cfg.coast = v, save: 'rasante_costa' },
      { label: () => T('optRunway'), opts: RUNWAYS.map((r, i) => i), names: () => RUNWAYS.map(r => T('pista_' + r.id)),
        get: () => cfg.runway, set: v => cfg.runway = v, save: 'rasante_pista' },
      // ACANTILADO y ARRANQUE cambian dónde NACE el avión, así que hay que recolocarlo.
      { label: () => T('optCliff'), opts: [false, true], names: () => [T('optNo'), T('optYes')],
        get: () => cfg.cliff, set: v => { cfg.cliff = v; resetPlane(); }, save: 'rasante_acantilado' },
      { label: () => T('optStart'), opts: ['runway', 'air'],
        names: () => [T('optStartRunway'), T('optStartAir')],
        get: () => cfg.start, set: v => { cfg.start = v; resetPlane(); }, save: 'rasante_arranque' },

      { head: 'optSecCiclo' },
      { label: () => T('optMeters'), opts: [800, 1500, 3000, 5000, 8000],
        names: () => ['800 m', '1500 m', '3000 m', '5000 m', '8000 m'],
        get: () => cfg.meters, set: v => cfg.meters = v, save: 'rasante_metros' },

      { head: 'optSecArena' },
      // BUQUE: elegir el blanco es lo que permite probar los tres layouts de zonas sin depender
      // del sorteo. `loadLevel` solo si YA estás en arena: fuera de ese modo movería el nivel de
      // campaña/ciclo por debajo, que es lo último que espera alguien tocando OPCIONES.
      // solo misiones CON buque: las de distancia no tienen layout de zonas que atacar
      { label: () => T('optShip'), opts: SHIP_MISSIONS.slice(), names: () => SHIP_MISSIONS.map(i => MISSIONS[i].goal.ship),
        get: () => shipMissionAt(cfg.arenaShip),
        set: v => { cfg.arenaShip = v; if (gameMode === 'arena' || gameMode === 'pasadas') loadLevel(v, true); },
        save: 'rasante_buque' },

      // DEPURACIÓN: lo único que NO persiste, a propósito. MODO CAMARA deja el mundo sin avanzar
      // solo; encontrárselo puesto al abrir el juego se leería como que el juego se rompió.
      { head: 'optSecDebug' },
      { label: () => T('optHitboxes'), opts: [false, true], names: () => [T('optNo'), T('optYes')],
        get: () => cfg.hitboxes, set: v => cfg.hitboxes = v },
      { label: () => T('optDevcam'), opts: [false, true],
        names: () => [T('optDevcamOff'), T('optDevcamOn')],
        get: () => cfg.devcam, set: v => cfg.devcam = v },
    ];
    // LAS OPCIONES DE DESARROLLO, APARTE (18/11, el autor: "hay muchas cosas de OPCIONES que son de DEV… no deberian
    // verse ni cambiarse"). El jugador ve JUEGO, SONIDO y CONTROL; PARTIDA, AMBIENTE, MAPA, CICLO, ARENA y
    // DEPURACION son herramientas para tunear y solo aparecen en DEV, debajo de su propio encabezado.
    // EN PROD NI SIQUIERA SE LEEN: `loadOpts` recorre OPT_ROWS, asi que un valor viejo guardado de una de estas
    // (un ARRANQUE en vuelo, un mapa sin olas) no puede colarse en el juego publicado — manda el default.
    const SECCIONES_DEV = new Set(['optSecPartida', 'optSecAmbiente', 'optSecMapa', 'optSecCiclo', 'optSecArena', 'optSecDebug']);
    { let dev = false; for (const r of OPT_TODAS) { if (r.head) dev = SECCIONES_DEV.has(r.head); r.dev = dev || r.dev === true; } }
    const OPT_ROWS = DEV
      ? (() => { const i = OPT_TODAS.findIndex(r => r.dev); return [...OPT_TODAS.slice(0, i), { head: 'optSecDev', dev: true }, ...OPT_TODAS.slice(i)]; })()
      : OPT_TODAS.filter(r => !r.dev && !r.soloDev);

    // ---------- MEJORAS DEL PICHON ----------
    // Sub-pantalla de OPCIONES con TODO lo que toca al avión. Misma forma de fila que OPT_ROWS
    // ({label, opts, names, get, set, save}), así que las que vinieron de allá se mudaron enteras:
    // conservan su clave de localStorage y nadie pierde su configuración al actualizar.
    //
    // `sw: true` marca las de PRENDER/APAGAR — el render las pinta por color en vez de por palabra.
    // `card` es lo que se lee en la tarjeta de la derecha; las piruetas la sacan de UPGRADES.

    // INTERRUPTOR MAESTRO de las piruetas: apaga las doce de golpe. Vive con el bloque del Pichón
    // aunque no sea suyo, porque es la respuesta a "quiero que ninguna me salga sin querer".
    const MEJ_MASTER = {
      label: () => T('optMoves'), opts: [true, false], names: onOff, sw: true,
      get: () => cfg.moves, set: v => cfg.moves = v, save: 'rasante_piruetas',
      card: () => prefCard('Moves', () => T('optMoves')),
    };
    // (el PUESTO DE PILOTO se mudo a OPCIONES → VUELO el 8/12: FILAS_VUELO, arriba de OPT_TODAS)

    // PIRUETAS APAGADAS: preferencia de la PERSONA (una clave global), no de la partida. Por eso no
    // entra en el formato de guardado: apagar el jink porque te sale sin querer no es progreso.
    // …Y LAS CARTAS DE CARGA APAGADAS (10/10, `APAGABLES` en data/upgrades.js: la BRP), en la misma
    // clave y el mismo conjunto: es el mismo interruptor.
    const MOVES_OFF_KEY = 'rasante_piruetas_off';
    function saveMovesOff() {
      try { localStorage.setItem(MOVES_OFF_KEY, JSON.stringify(Object.keys(cfg.movesOff))); } catch (e) { }
    }
    function loadMovesOff() {
      try {
        const ids = JSON.parse(localStorage.getItem(MOVES_OFF_KEY) || '[]');
        if (!Array.isArray(ids)) return;
        // se valida contra UPGRADES por la misma razon que loadOpts valida contra `opts`: una clave
        // vieja o a mano no puede meter en cfg un id de pirueta que no existe.
        for (const id of ids) if (UPGRADES.some(u => u.id === id) || APAGABLES.some(u => u.id === id)) cfg.movesOff[id] = 1;
      } catch (e) { }
    }

    /** Las piruetas que la pantalla MUESTRA: LAS DOCE, siempre.
     *
     *  Antes filtraba por las ganadas cuando `gameMode` era 'campaign'. Se saco (pedido 9/8: "no
     *  veo en opciones mejoras del Pichon") por dos razones. La primera es que esta pantalla solo
     *  se abre desde el LOBBY —la pausa no tiene fila de OPCIONES—, y ahi `gameMode` es lo que
     *  quedo de la partida anterior: quien probaba la campaña y volvia al menu encontraba la lista
     *  VACIA, sin ninguna partida en curso que lo explicara. La segunda es lo que la pantalla ES:
     *  la referencia de que hace cada pirueta y como se teclea, mas su interruptor. Lo que el
     *  Pichon te dio HASTA AHORA se cuenta en el banco entre misiones, que es su lugar. */
    function mejUpgrades() { return UPGRADES; }
    const mejMoveRow = u => ({
      label: () => txDato(u.name), opts: [true, false], names: onOff, sw: true,
      get: () => !cfg.movesOff[u.id],
      set: v => { if (v) delete cfg.movesOff[u.id]; else cfg.movesOff[u.id] = 1; saveMovesOff(); },
      card: () => u,
    });
    /** Las filas, armadas en vivo: cuáles se ven depende del modo y de lo ganado, y eso no lo puede
     *  saber un array estático. Los índices son estables mientras la pantalla está abierta — no se
     *  gana una pirueta desde un menú. */
    function mejRows() {
      return [
        // el encabezado dice PIRUETAS y no BANCO a proposito: EL BANCO DEL PICHON es la pantalla
        // donde se ELIGE una entre mision y mision. Esta es la lista de las doce, y llamarlas
        // igual hacia esperar aca la eleccion que no esta.
        { head: () => T('mejSecPiruetas') },
        MEJ_MASTER,
        ...mejUpgrades().map(mejMoveRow),
        // LA CARGA (10/10): las cartas de configuracion del avion, con el mismo interruptor. Apagada,
        // la carta no cuenta aunque se tenga (la BRP: se vuela con la MK-17)
        { head: () => T('mejSecCarga') },
        ...APAGABLES.map(mejMoveRow),
      ];
    }
    let mejSel = 1;   // arranca en el maestro: la fila 0 es el encabezado
    // El cursor NO se para en encabezados ni en los rotulos de columna. Si se para en las filas de
    // CONTROLES aunque no se puedan cambiar: son las unicas de solo lectura, y salteandolas la
    // ventana de scroll pasaba de largo por encima de toda la seccion — quedaba una lista que se
    // ve al vuelo pero en la que es imposible detenerse a LEER, que es su unico proposito.
    const isHead = i => { const r = OPT_ROWS[i]; return !!(r.head || r.cols || r.note); };
    let optRow = OPT_ROWS.findIndex(r => !r.head);   // el cursor nunca se para en un encabezado
    // ELEGIR LA FILA ANTES DE CAMBIARLA (8/12, el autor): ▲ ▼ marcan la fila; A / ENTER / ► pasan el foco al valor, que se
    // ajusta con ◄ ► y se suelta con B / ESC (o A / ENTER otra vez). Mientras se ajusta, ▲ ▼ no hacen nada: un stick
    // torcido no te saca de la fila. Lo comparten OPCIONES y las opciones de la pausa (solo una de las dos esta abierta).
    let optEdit = false, optRuedaAcum = 0;
    let optMouse = false;   // la fila la marco el mouse: la lista no se corre (si no, la fila se iria de abajo del puntero)
    // el pie: las teclas que sirven AHORA (en la fila o con el valor tomado), con los botones del mando si es el que se usa
    const optPie = () => padActivo() ? padTextoIn(T(optEdit ? 'optKeysEditPad' : 'optKeysPad')) : T(optEdit ? 'optKeysEdit' : 'optKeys');
    const filaEditable = r => !!(r && (r.opts || r.paso) && !(r.off && r.off()));

    /** Mueve el cursor SALTEANDO encabezados. Sin esto la lista tendría paradas muertas. */
    function optNav(dir) {
      if (optEdit) return;
      optMouse = false;
      let i = optRow;
      for (let n = 0; n < OPT_ROWS.length; n++) {
        i = (i + dir + OPT_ROWS.length) % OPT_ROWS.length;
        if (!isHead(i)) { optRow = i; return; }
      }
    }
    /** Cambia el valor de UNA fila y lo persiste. Lo comparten OPCIONES y MEJORAS DEL PICHON: las
     *  filas tienen la misma forma en las dos pantallas, y duplicar esto era garantizar que un dia
     *  una de las dos dejara de guardar. */
    function rowChange(r, dir) {
      if (r && r.paso) { r.paso(dir); return; }   // (la PISTA de la pausa: no es una lista de valores, es anterior/siguiente)
      if (!r || !r.opts) return;   // encabezados y filas de CONTROLES: se leen, no se cambian
      let i = r.opts.findIndex(o => o === r.get()); if (i < 0) i = 0;
      // (12/12, el autor via DEMO) las BARRAS (volumenes) topan: a 100 ► queda en 100 y a 0 ◄ queda en 0; las listas dan la vuelta
      if (r.bar) { const j = Math.max(0, Math.min(r.opts.length - 1, i + dir)); if (j === i) return; i = j; }
      else i = ((i + dir) % r.opts.length + r.opts.length) % r.opts.length;
      r.set(r.opts[i]);
      if (r.save) { try { localStorage.setItem(r.save, JSON.stringify(r.opts[i])); } catch (e) { } }
    }
    function optChange(dir) { rowChange(OPT_ROWS[optRow], dir); }
    /** Lo que se DIBUJA de una fila de OPCIONES (render/menus.js drawOptions): lo comparten OPCIONES y la pausa. */
    function filaVista(r) {
      if (r.head) return { head: T(r.head), dev: DEV && !!r.dev };
      if (r.cols) return { cols: [T('optColKb'), T('optColPad')] };
      if (r.note) return { note: T(r.note) };
      if (r.ctrl) return { ctrl: T(r.ctrl), kb: T(r.kb), pad: padTexto(T(r.pad)) };
      const desc = r.desc ? T(r.desc) : '';
      const dev = DEV && !!(r.dev || r.soloDev);   // (8/12) las de DEV se pintan en otro color
      if (r.open) return { label: r.label(), value: r.value(), open: true, desc, dev };   // fila que ABRE otra pantalla
      if (r.paso) return { label: r.label(), value: r.value().replace(/^◄ | ►$/g, ''), desc };   // (la pista de la pausa)
      let i = r.opts.findIndex(o => o === r.get()); if (i < 0) i = 0;
      return { label: r.label(), value: r.names()[i], preview: r.preview, raw: r.opts[i], desc,
        bar: r.bar ? { v: i, n: r.opts.length - 1 } : null, off: !!(r.off && r.off()), dev };
    }
    // LAS OPCIONES DE LA PAUSA (6/12, el autor: "mejoremos este panel mas completo como las opciones del menu inicial"): las
    // MISMAS filas de OPT_ROWS —JUEGO, SONIDO, CONTROL y AMBIENTE—, sin las que no se pueden tocar en pleno vuelo: las que
    // piden reiniciar (PANTALLA, VSYNC), las que arman la mision (cielo, agua, lluvia: las pone la mision) y MEJORAS (es
    // otra pantalla). Las reglas de la partida y del mapa tampoco: valen para la proxima. Mas LA PISTA que suena, que es de
    // la pausa.
    const PAUSA_SECC = ['optSecGeneral', 'optSecPantalla', 'optSecSonido', 'optSecControl', 'optSecAmbiente'];
    const PAUSA_NO = ['rasante_fondo', 'rasante_agua', 'rasante_lluvia'];
    const FILA_PISTA = { label: () => T('pausePista'), value: () => '◄ ' + currentTrackName() + ' ►',
      paso: d => { (d < 0 ? prevTrack : nextTrack)(); beep(520, 0.05, 'square', 0.04); } };
    function pausaFilas() {
      const out = []; let sec = null;
      for (const r of OPT_ROWS) {
        if (r.head) { sec = r.head; if (PAUSA_SECC.includes(sec)) out.push(r); continue; }
        if (!PAUSA_SECC.includes(sec) || r.cols || r.note || r.ctrl || r.open === 'mejoras' || PAUSA_NO.includes(r.save)) continue;
        if (r.label && (r.label() === T('optVsync') || r.label() === T('optPantalla'))) continue;
        out.push(r);
        if (r.save === 'rasante_musica_vuelo' && canPickMusic() && musicaOn()) out.push(FILA_PISTA);
      }
      return out;
    }
    const pausaEsHead = r => !!(r && r.head);
    // EL AVISO DE REINICIO (3/12, el autor: "si requiere reinicio que un modal confirme luego del cambio para que aplique
    // y reinicie el juego"): VSYNC y pasar a/desde SIN BORDES se aplican al crear la ventana (electron/main.js). Al SALIR de
    // OPCIONES con alguno de los dos pendiente, REINICIAR AHORA o DESPUES (render/menus.js drawAvisoReinicio). DESPUES no
    // vuelve a preguntar por el mismo cambio.
    let avisoReinicio = null;   // { sel } mientras esta abierto
    let reinicioVisto = '';
    const reinicioPend = () => {
      const rv = window.rasanteVentana;
      if (!rv || !rv.reiniciar) return '';
      const vs = (cfg.vsync || 'si') === 'si';
      const p = [vs !== (rv.vsyncGuardado !== false) ? 'vsync' : '', pantallaReinicia ? 'pantalla:' + cfg.pantalla : ''].filter(Boolean).join('|');
      return p;
    };
    function optSalir() {
      const p = reinicioPend();
      if (p && p !== reinicioVisto) { avisoReinicio = { sel: 0 }; beep(300, 0.1, 'square', 0.05); return; }
      setState('modeselect'); beep(400, 0.06, 'square', 0.05);
    }
    function avisoReinicioElegir(sel) {
      if (!avisoReinicio) return;
      avisoReinicio = null;
      if (sel === 0) { window.rasanteVentana.reiniciar(); return; }
      reinicioVisto = reinicioPend();
      setState('modeselect'); beep(400, 0.06, 'square', 0.05);
    }
    // RESTAURAR VALORES (12/12): el aviso pregunta antes (sel 1 = CANCELAR de entrada: un ENTER de mas no borra nada)
    let avisoRestaurar = null;   // { sel } mientras esta abierto
    function abrirRestaurar() { avisoRestaurar = { sel: 1 }; optEdit = false; beep(300, 0.1, 'square', 0.05); }
    /** Cada fila vuelve a su `def` y se BORRA su clave guardada: asi el proximo arranque tampoco relee nada viejo (la
     *  trampa de 'rasante_vert', que pisaba el default de la app con un gas guardado de antes). El idioma no se toca. */
    function restaurarOpciones() {
      for (const r of [...OPT_TODAS, MEJ_MASTER]) {
        if (!r.opts || !r.set || !('def' in r)) continue;
        try { if (r.get() !== r.def) r.set(r.def); } catch (e) { }
        if (r.save) try { localStorage.removeItem(r.save); } catch (e) { }
      }
      // las que se guardan fuera de `save`: la mira movil (core/input.js) y las piruetas apagadas (DEV)
      try { localStorage.removeItem('rasante_mira_modo'); } catch (e) { }
      for (const k in cfg.movesOff) delete cfg.movesOff[k];
      if (DEV) saveMovesOff();
    }
    function avisoRestaurarElegir(sel) {
      if (!avisoRestaurar) return;
      avisoRestaurar = null;
      if (sel === 0) { restaurarOpciones(); cartel(T('optRestaurado'), P.accent); beep(700, 0.08, 'square', 0.05); }
      else beep(400, 0.06, 'square', 0.05);
    }
    /** Las teclas mientras el aviso esta abierto (OPCIONES y pausa). Devuelve true si se lo comio. */
    function avisoRestaurarTecla(k, dir) {
      if (!avisoRestaurar) return false;
      if (k === 'lado') { avisoRestaurar.sel = 1 - avisoRestaurar.sel; beep(520, 0.05, 'square', 0.04); }
      else if (k === 'ok') avisoRestaurarElegir(avisoRestaurar.sel);
      else if (k === 'atras') avisoRestaurarElegir(1);
      return true;
    }
    /** ENTER en OPCIONES. Hay filas que ABREN una sub-pantalla; el resto sale, como siempre. */
    function optConfirm() {
      if (avisoReinicio) { avisoReinicioElegir(avisoReinicio.sel); return; }
      const r = OPT_ROWS[optRow];
      if (optCtrl && ctrlEnter()) return;
      if (optCtrl) { optCtrl = false; ctrlFoco = 'lista'; beep(400, 0.06, 'square', 0.05); return; }
      if (avisoRestaurarTecla('ok')) return;
      if (r && r.open === 'controles') { optCtrl = true; ctrlFoco = 'lista'; beep(600, 0.06, 'square', 0.05); return; }
      if (r && r.open === 'restaurar') { abrirRestaurar(); return; }
      if (r && r.open === 'mejoras') {
        mejSel = mejRows().findIndex(x => !x.head);
        setState('mejoras'); beep(600, 0.06, 'square', 0.05);
        return;
      }
      // (8/12) ENTER ya no sale de OPCIONES: toma el valor de la fila (o lo suelta). Salir es ESC / B
      optEditar(r);
    }
    /** A / ENTER / ► sobre una fila: si se puede cambiar, el foco pasa al valor; si ya estaba ahi, lo suelta. */
    function optEditar(r) {
      if (optEdit) { optEdit = false; beep(420, 0.05, 'square', 0.04); return; }
      if (!filaEditable(r)) { beep(180, 0.06, 'square', 0.04); return; }
      optEdit = true; beep(640, 0.05, 'square', 0.04);
    }

    /** Mueve el cursor de MEJORAS DEL PICHON salteando encabezados. */
    function mejNav(dir) {
      const rows = mejRows();
      let i = mejSel;
      for (let n = 0; n < rows.length; n++) {
        i = (i + dir + rows.length) % rows.length;
        if (!rows[i].head) { mejSel = i; return; }
      }
    }
    function mejChange(dir) { rowChange(mejRows()[mejSel], dir); }
    function mejBack() { setState('options'); beep(400, 0.06, 'square', 0.05); }

    /** Relee lo guardado. Se valida contra `opts`: un valor viejo o corrupto no puede meter en
     *  `cfg` algo que la fila no ofrece, que es como se cuelan los estados imposibles. */
    function loadOpts() {
      // EJES VIEJOS: `rasante_arena_inv` (eje del arena) y `rasante_pad_y` (eje del stick) eran dos
      // ajustes que podían contradecirse, y de hecho se contradecían — quien tenía el del arena en
      // SÍ volaba la pasada invertida y el pasillo no. No se migran: no hay forma correcta de
      // fusionar dos valores que se pisan, y quien los tenía puestos tenía justamente el problema.
      // Se BORRAN para que no queden claves muertas ocupando el almacenamiento.
      // `rasante_eje_y` se suma a la lista (15/9): el eje Y dejo de guardarse, asi que quien lo
      // tenga puesto de antes tiene que arrancar limpio — si no, el arreglo no lo alcanza nunca.
      try {
        localStorage.removeItem('rasante_arena_inv'); localStorage.removeItem('rasante_pad_y');
        localStorage.removeItem('rasante_eje_y');
      } catch (e) { }
      // Las de MEJORAS DEL PICHON entran acá aunque vivan en otra pantalla: lo que decide si una
      // fila se relee es que tenga `save`, no dónde se dibuja.
      // EL VALOR DE FABRICA de cada fila (`def`, lo usa RESTAURAR VALORES): lo que vale ANTES de releer lo guardado. Las
      // que traen `def` escrito son las que se cargan por otro lado antes de esto (el mute, el mando, la pantalla de Electron)
      for (const r of [...OPT_TODAS, MEJ_MASTER]) {
        if (!r.opts || !r.get || r.restaura === false || 'def' in r) continue;
        try { r.def = r.get(); } catch (e) { }
      }
      for (const r of [...OPT_ROWS, ...(DEV ? [MEJ_MASTER] : [])]) {
        // (7/12: la fila del GAS MODO es `soloDev` — fuera del DEV el gas guardado de antes pisaba el default de la app)
        if (!r.save || (r.soloDev && !DEV)) continue;
        try {
          const raw = localStorage.getItem(r.save);
          if (raw === null) continue;
          const v = JSON.parse(raw);
          if (r.opts.some(o => o === v)) r.set(v);
        } catch (e) { }
      }
      if (DEV) loadMovesOff();   // esta no es una fila: es una lista de ids, con su propia clave (solo DEV: ver la fila MEJORAS)
    }

    // ====================================================================================

    // aviones seleccionables — sprites embebidos como data URI (artifact autocontenido)
    // Cada avion tiene DOS artes: `src` (ilustracion grande, para la pantalla de seleccion) y
    // `sheet` (sprite sheet HORNEADO desde el modelo 3D low-poly: 9 frames de 56x32, alabeo
    // -60..+60 en pasos de 15, frame 4 = nivelado) que es el que VUELA — pixel art coherente
    // con el juego y banking real por frame. Regenerar: npx electron tools/bake_planes_run.js
    let selPlane = CAMPAIGN_PLANE;   // el carrusel abre SIEMPRE en el Skyhawk (ver CAMPAIGN_PLANE)
    // LOS QUE VIENEN (29/11, data/planes_proximos.js): el carrusel los suma detras de PLANES. `selProx` >= 0 = se
    // esta mirando uno de esos (selPlane queda en el ultimo real, que es lo que leen el mundo y las hojas)
    let selProx = -1;



    // ---------- estado ----------
    // DERRIBADO: al morir, primero se ve el avion romperse en pedazos y recien despues sube la
    // pantalla de fin. DEATH_REVEAL es cuanto dura ese show antes de que aparezca "DERRIBADO".
    // 1.5 y no 1.0: los restos siguen de largo con la inercia y rebotan hasta ~1.2 s despues del
    // impacto — cortar en 1.0 dejaba el patinazo a mitad de camino, justo lo que vale la pena ver.
    // (8/10, el autor: "cuando explota mi avion se detiene todo el mundo; el Harrier y demas cosas deben
    // seguir, y meter fade negro"): 2 y no 1.5 — el mundo sigue corriendo y se funde a negro en
    // MUERTE_NEGRO..DEATH_REVEAL; la pantalla de fin sube del negro.
    const DEATH_REVEAL = 2;
    const MUERTE_NEGRO = 1.1;     // cuando empieza el fundido a negro del derribo
    const MUERTE_AVANCE = 0.55;   // a que fraccion de tu velocidad sigue corriendo el mundo sin vos
    // POR LA PATRIA (survival) no tiene par de mision: la corrida entera es el "nivel", asi que las
    // estrellas del derribado se miden contra esto. Es una estimacion — perilla para calibrar jugando.
    const SURVIVAL_PAR = 6000;
    let deathCause, deathT, deadStars = 0, factIdx = 0, best = 0;
    let deathPorque = { que: null, hist: null };
    let ultimaCausa = null;   // POR QUE PERDISTE (data/derrotas.js): claves de strings
    // ilustracion de fin sorteada al terminar (no por cuadro: si no, parpadearia)
    let deadBg = 0, winBg = 0;
    // FONDO GENERAL del lobby/seleccion: arranca SIEMPRE en ppal01.jpg (indice 0) y a los
    // PPAL_ROT segundos empieza a rotar al azar, con un cruce suave de PPAL_FADE. El tiempo lo
    // pregunta por FOTO (screens.ppalSeg): la portada del escuadron dura mas que las demas.
    const PPAL_ROT = 8, PPAL_FADE = 0.9;
    let ppalIdx = 0, ppalPrev = 0, ppalT = 0, ppalFade = 1;
    // OJO: systems/audio.js tiene su propia lista de estados de lobby (para la MUSICA) y tiene que
    // coincidir con esta. Son dos porque responden preguntas distintas —esta decide si rota el
    // fondo del lobby— pero si divergen, se nota: o el fondo se congela o la musica se corta.
    const inLobby = () => S.state === 'title' || S.state === 'modeselect' || S.state === 'menu' || S.state === 'options'
      || S.state === 'mejoras' || S.state === 'campmenu' || S.state === 'quickmenu' || S.state === 'pruebas' || S.state === 'cines'
      || S.state === 'maniobras' || S.state === 'mvvars' || S.state === 'libroavion'
      || S.state === 'misiones' || S.state === 'saves' || S.state === 'dificultad' || S.state === 'album' || S.state === 'ranking';   // (la dificultad: el mismo fondo que el avion, 16/10)

    // ESTRELLAS 1..4 (la 4ª = Malvinas, rango S). Compartido por el recuento de nivel y el
    // derribado de survival: exige el DOBLE del par para las Malvinas, que se sientan merecidas.
    const starsFor = (v, par) => v >= par * 2 ? 4 : v >= par * 1.5 ? 3 : v >= par ? 2 : 1;
    // AFTERBURNER SOSTENIDO: aguantar BOOST + RASANTE (bajo) sube de escalón cada AFTER_STEP s;
    // cada escalón multiplica la velocidad y levanta el techo. Romper el estado (soltar turbo o
    // trepar) lo resetea, con una gracia corta para tolerar bobs cortos. afterT=segundos acumulados.
    let tapL = -9, tapR = -9;   // PIRUETA (tonel): doble-tap ←/→
    // CABECEO (solo VISUAL: plane.pitch no afecta el vuelo, solo el sprite y su inclinacion).
    // Calibrado para que la inclinacion aparezca a los 0.50 s de mantener ↑ o ↓ (igual en ambos).
    // DELAY = zona muerta antes de mover la trompa; RAMP = cuanto tarda en llegar a full;
    // VY = peso de la velocidad vertical real — se mantiene >0 para que al soltar el gas y caer la
    // trompa se incline sola, y es bajo para que picar y trepar tarden lo mismo (picar acelera mas
    // rapido, asi que un VY alto adelantaba la picada).
    // HISTORIA: el estado vive en el store `dlg` (core/dialogue.js). Aca solo queda la costura de
    // prueba: con ?scene=<ID> el juego arranca DENTRO de esa escena y al terminarla vuelve al menu
    // en vez de encadenar una mision. Misma idea que ?qa y ?no3d — explicita y sin efecto en el
    // juego normal (sin el parametro, sceneProbe es null y nada cambia).
    const sceneProbe = (() => {
      try {
        const id = new URLSearchParams(location.search).get('scene');
        return id && SCENES[id] ? SCENES[id] : null;
      } catch (e) { return null; }
    })();
    // SONDA DE LA PASADA (SPEC_MODO_PASADA §7) — QUITAR al cerrar el modo. Dos formas, y la
    // diferencia importa:
    //   ?pasada=<n>            arranca DERECHO en la pasada de la mision n, sin menu ni pasillo.
    //                          Es la que usa el fixture: sirve para medir bandas, ristras y sapitos
    //                          sin volar un nivel entero cada vez.
    //   ?pasada=<n>&pasillo    JUEGA el pasillo de esa mision y lo deja desembocar en la pasada.
    //                          Es la unica forma de ver la TRANSICION SIN CORTE (RF-01) andando —
    //                          con ?qa el pasillo dura segundos. Es un parametro que el spec no
    //                          pide (anotado en §10): sin el, la transicion no se puede observar.
    // Sin el parametro, pasadaProbe es null y nada cambia.
    const pasadaProbe = (() => {
      try {
        const v = new URLSearchParams(location.search).get('pasada');
        if (v === null) return null;
        const n = +v | 0;
        return {
          mission: SHIP_MISSIONS.includes(n) ? n : SHIP_MISSIONS[0],
          viaPasillo: /\bpasillo\b/.test(location.search),
        };
      } catch (e) { return null; }
    })();
    // ?pulso[&pasillo]: EL PULSO por sonda (PLAN_EL_PULSO Q0). `n` es la mision con buque; con
    // &pasillo se vuela el nivel y la prueba llega sola al final — que es la unica forma de ver
    // que NO hay corte (el buque de la prueba es el mismo que venia creciendo en el horizonte).
    // Sin el parametro, pulsoProbe es null y nada cambia.
    const pulsoProbe = (() => {
      try {
        const v = new URLSearchParams(location.search).get('pulso');
        if (v === null) return null;
        const n = +v | 0;
        return {
          mission: SHIP_MISSIONS.includes(n) ? n : SHIP_MISSIONS[0],
          viaPasillo: /\bpasillo\b/.test(location.search),
        };
      } catch (e) { return null; }
    })();
    // ?mision=<id>: LA MISION SUELTA, por URL (PLAN_MISIONES_FASES S0). `<id>` es el de
    // data/missions.js ('m4') o su numero. Con &historia se pasa por el guion largo de la mision;
    // sin el se va derecho al despegue, que es para lo que existe. Con ?qa dura segundos.
    // Es la MISMA puerta que aprieta el selector — no un atajo — asi que si se rompe una, se
    // rompen las dos y el fixture de S3 lo grita. Sin el parametro, misionProbe es null.
    const misionProbe = (() => {
      try {
        const v = new URLSearchParams(location.search).get('mision');
        if (v === null) return null;
        const i = misIdx(/^\d+$/.test(v) ? +v : v);
        return i < 0 ? null : { i, historia: /\bhistoria\b/.test(location.search) };
      } catch (e) { return null; }
    })();
    // SONDA DEL PODER RASANTE (SPEC_PODER_RASANTE §4, fase RA0) — QUITAR al cerrar el plan.
    //   ?rasante   arranca el pasillo con la BARRA LLENA. Sin esto, probar el resorte cuesta
    //              RAS_CHARGE_S segundos pegado al agua en cada corrida del fixture — y pegado al
    //              agua a mano, que es justo lo que el fixture no puede hacer bien.
    // Sin el parametro, rasanteProbe es false y nada cambia: la barra arranca vacia como siempre.
    const rasanteProbe = (() => {
      try { return /\brasante\b/.test(location.search); } catch (e) { return false; }
    })();

    // SONDA DE LAS CHARLAS EN VUELO (SPEC_CHARLAS_VUELO §4, fase C0) — QUITAR al cerrar el plan.
    //   ?charla=<ESCENA_ID>   arranca POR LA PATRIA y arma esa charla a los 300 m de vuelo.
    // POR LA PATRIA y no una mision con tramos: la sonda existe para probar LA BURBUJA, y en un
    // modo infinito no hay objetivo que se cumpla ni climax que interrumpa — la charla se puede
    // mirar entera y despues seguir volando. Los 300 m son para que caiga con el avion ya
    // volando y no arriba de la carrera de despegue.
    // Sin el parametro, charlaProbe es null y nada cambia.
    const charlaProbe = (() => {
      try {
        const id = new URLSearchParams(location.search).get('charla');
        return id && SCENES[id] ? id : null;
      } catch (e) { return null; }
    })();
    let charlaArmed = false;   // la sonda arma UNA sola, no una por cuadro

    // SONDA DE LA COLA (PLAN_HARRIERS_PERSECUCION §3, fase H0) — QUITAR al cerrar el plan.
    //   ?caza          arma UN duelo apenas arranca el pasillo, con aviso por radio.
    //   ?caza=mudo     el mismo duelo SIN aviso por radio (el canon del §2: a veces no llega).
    //   ?caza=manso    el duelo SIN DIENTES: el Harrier no tira su Sidewinder. Estuvo inerte
    //                  mientras el Harrier no disparaba; desde el 30/9 vuelve a apagar el fuego,
    //                  y es con lo que el fixture mide la coreografia (secciones 1-8).
    // Sin el parametro, cazaProbe es null y nada cambia. El duelo TAMBIEN se arma a mano con
    // __czstart() desde la consola, que es lo que usan las capturas.
    const cazaProbe = (() => {
      try {
        const v = new URLSearchParams(location.search).get('caza');
        return v === null ? null : { mudo: /mudo/.test(v), manso: /manso/.test(v) };
      } catch (e) { return null; }
    })();
    // SONDA DE LA PERSECUCION (PLAN B, fase N0) — QUITAR al cerrar el plan. `?persec` arranca la
    // persecucion apenas empieza el pasillo. El modo de menu propio es N2; hasta entonces esta es
    // la unica puerta de entrada, y es a proposito: N0/N1 se juzgan volando, no navegando menus.
    const persecProbe = (() => {
      try { return new URLSearchParams(location.search).has('persec'); } catch (e) { return false; }
    })();
    // SONDA `?zigzag=1|2` (PLAN_PASILLO_ZIGZAG §5) — QUITAR al cerrar el item. Prende el preset
    // del carril curvo al cargar, para poder mirar una curva en POR LA PATRIA sin editar datos.
    // Escribe `cfg.zigzag`, o sea la MISMA causa que la fila del menu: la sonda ejercita el
    // camino del juego y no uno paralelo.
    (() => {
      try {
        const v = new URLSearchParams(location.search).get('zigzag');
        if (v !== null) cfg.zigzag = Math.max(0, Math.min(2, parseInt(v, 10) || 1));
      } catch (e) { /* sin URL (tests): el zigzag queda apagado, que es el default */ }
    })();
    let persecArmed = false;
    let cazaArmed = false;   // la sonda arma UNO solo, no uno por cuadro
    let cazaCalma = false;   // sonda: pasillo vacio para poder mirar el duelo (ver el update)
    let czAlto = null;       // sonda: altura clavada, para medir la regla del ras (ver __czalto)
    let czAltoX = 0;         // sonda: y el rumbo con ella — sin esto la deriva se lee como quiebre
    let czBrk = 0;           // sonda: segundos de quiebre lateral sostenido (ver __czquiebre)
    let czSpd = null;        // sonda: velocidad clavada, para medir la velocidad de cierre (ver __czspd)
    let czMv = null;         // sonda: pirueta inyectada por un cuadro (ver __czmv)
    let machPrev = 0;      // velocidad del cuadro anterior: de aca sale el CRUCE transonico
    let machHold = null;   // sonda de LO TRANSONICO (QUITAR): fija velocidad/alabeo cuadro a cuadro
    let altHold = null;    // sonda de LOS RESTOS (QUITAR): fija la altura cuadro a cuadro
    let fadeT = 0;      // fundido desde negro al entrar al juego (se dibuja al final de draw)
    // LA CARGA DEL PROGRAMA (autor, 16/10): en CAMPAÑA, la entrada a la mision despues de la tarjeta
    // no es un fundido sino la carga de un programa de casete (render/carga.js). Cuenta para atras.
    let cargaProgT = 0;
    /** Reemplaza el fundido de entrada por la carga, si la mision es de campaña. */
    function entrarCargando(fade) {
      if (gameMode !== 'campaign' || S.test) { fadeT = fade; return; }
      fadeT = 0; cargaProgT = CARGA_T; sonidoCarga(CARGA.GUIA, CARGA.DATOS);
    }
    let frenoAntes = false;   // la tecla de freno el cuadro anterior: la COBRA sale en el flanco
    // EL DERRAPE en dos acordes: el primero lo arma por DERRAPE_ACORDE segundos (positivo = [Q]+[D],
    // negativo = [E]+[A]) y el otro lo dispara
    let qdAntes = false, eaAntes = false, derrapeArma = 0;
    const DERRAPE_ACORDE = 0.6;
    // EL MORTAL SE ENCADENA A LA COBRA (autor, 11/11: "G y luego de un segundo, cuando el avion esta
    // cerca, apretar arriba y luego abajo"). Ya no es un acorde que se decide en el instante de la
    // [G]: la COBRA es la toma de impulso —planta la trompa y se viene hacia la camara— y DURANTE
    // esa pose, ARRIBA y despues ABAJO la convierten en la vuelta entera.
    /** ¿ESTA MANIOBRA SE PUEDE? La regla unica de que pirueta sale: junta TENERLA (el banco del
     *  Pichon, en campaña) con QUERERLA (el menu). Vivia adentro del dispatcher de combos; se saco
     *  porque el ASCENSOR ya no es un combo —es mirada sostenida + dos toques, en el update del
     *  vuelo— y las dos vias tienen que preguntar lo MISMO. Duplicarla era la forma segura de que
     *  un dia una maniobra saliera por un camino y no por el otro. */
    // …y que ESTE avion la pueda hacer (data/perfiles.js: el Hercules no rola, el Dagger no hace las de giro largo)
    // (y AL RAS, el ala delta no hace las de giro cerrado — data/perfiles.js `ras`, 23/11 —: avisa una vez cada tanto)
    let rasAvisoT = -9;
    const avionPuede = id => {
      if (!tutPirueta(id)) return false;   // (29/11: las piruetas que la etapa del tutorial todavia no enseña)
      const key = PLANES[selPlane] && PLANES[selPlane].key;
      if (frenaAlRas(key, id, plane.y)) {
        if (run.t - rasAvisoT > 3) { rasAvisoT = run.t; cartel(T('rasDelta'), P.warn, T('rasDeltaSub')); }
        return false;
      }
      return puedeManiobra(key, id, plane.y);
    };
    const mvOk = id => moveAllowed(id, { campaign: conLibreta(), owned: pichon, off: cfg.movesOff }) && avionPuede(id);
    let uAntes = false, dAntes = false;
    let mortalArma = false;   // ya se toco ARRIBA dentro de la cobra: falta el ABAJO
    let cieloToques = 0;      // toques de ARRIBA (mano izquierda) dentro de la cobra: al tercero, EL TIRABUZON AL CIELO
    let barrenaToques = 0;    // …y de ABAJO: al tercero, LA BARRENA (la picada vertical en espiral)
    // EL ASCENSOR, AHORA POR MANTENIDO (autor, 11/11: "cambiala por un mantenido… lo mismo para
    // arriba"). Antes era `↑↑↑↑`: cuatro toques repetidos, y el espejo `↓↓↓↓` encima CHOCABA con el
    // TERRAIN MASKING (⟳↓↓↓), que en minusculas es la misma secuencia.
    //
    // EL MANTENIDO VA EN EL EJE DE **MIRAR**, no en el de volar, y es lo que hace que el gesto
    // exista: sostener ABAJO en la mano que vuela es PICAR. Medido contra el integrador real, con
    // [S] apretada se cae a 20 u/s — desde 30 tocas el suelo a los 1,70 s, asi que un mantenido de
    // dos segundos te mata antes de completarse. El eje de mirar no mueve el avion: se puede
    // sostener lo que haga falta. Y de paso no choca con nada: el masking son cuatro toques
    // rapidos, esto es un mantenido y dos toques.
    //
    // Es ademas el idioma que el ascensor ya tenia escrito: "mira hacia donde vas a ir y empuja dos
    // veces para alla". Sostener la mirada ES comprometerse.
    const MIRA_HOLD = 0.6;    // s de mirada sostenida que ARMAN el ascensor
    const MIRA_VENT = 1.2;    // s que la ventana queda armada despues (alcanza para dos toques)
    let miraArT = 0, miraAbT = 0;     // cuanto se viene sosteniendo cada mirada
    let ascVent = 0, descVent = 0;    // ventana armada, en segundos
    let ascTaps = 0, descTaps = 0;    // toques dados dentro de la ventana
    // LOS ROTULOS GRANDES DEL DESENLACE (¡LE DISTE! ¡ESCAPÁ YA!, ¡MUY LARGA! ¡FALLASTE!, ¡LE ERRASTE!):
    // OCULTOS por ahora (autor, 8/10: "creo que no quedan bien los mensajes grandes, ocultalos y
    // manejemos todo en el cuadrado de arriba"). El codigo queda: `true` los vuelve a mostrar.
    const ROTULOS_SUELTA = false;
    let errarT0 = -1;   // el rotulo ¡LE ERRASTE! antes del negro (performance.now; -1 = no)
    let lentoPrev = false;   // el flanco de la camara lenta de la suelta (para el cartel ¡LE DISTE!)
    let falloT0 = -1;    // el rotulo ¡MUY LARGA! ¡FALLASTE! (performance.now; -1 = no)
    let escapaT0 = -1;   // el rotulo LE DISTE! ESCAPA YA! (cuando arranco, performance.now; -1 = no)
    let momT0 = -1, momNivel = 1;   // el rotulo MOMENTUM NIVEL 1 / 2 (29/11): cuando arranco (performance.now) y cual
    let rotuloT0 = -1, rasPrev = false;   // el rotulo RASANTE: cuando arranco (performance.now) y el flanco
    let toT = 0, toCount = 4, cuentaBeeps = 0;   // (cuentaBeeps: la sonda __despdbg)
    let eyectoPend = null;   // LA EYECCION EN LAS ISLAS, mientras el avion vacio cae: { causa, relevo } (ver `eyectar`)
    // EL DESPEGUE DEL LIBRO DE VUELO (21/11, el autor: "que los despegues sean automaticos, que despegue solo y que la
    // UI no aparezca completamente hasta que no se libera el control del avion… poner ubicacion y hora y dia… efecto
    // de tipeo. Todo esto mientras despega. Esto repetible para todas las misiones de ahora en adelante"). Sin cuenta:
    // la carrera de siempre y LIBRO_AUTO_S de piloto automatico mientras se tipea el rotulo (hud.drawRotuloDespegue);
    // al tomar el control el rotulo se va y el tablero ENTRA con un fundido (`hudEntra`).
    const LIBRO_AUTO_S = 4.5, ROTULO_SALE = 0.8, HUD_ENTRA = 0.9;
    let rotLibro = null, rotSale = 0, hudEntra = 1;
    // EL ROTULO DE LA CARRERA JUGABLE (21/11): se queda mientras dura la primera pausa de dialogo y se va cuando se cierra
    let dspVisto = false, dspSale = 0;
    let fuegoBuqueOn = false;   // el buque de LA SUELTA te esta tirando (la artilleria activa)
    let piqueRafT = 0;   // el proximo pique de la rafaga del buque en el agua
    /** ¿Un despegue del TUTORIAL? (con carrera jugable o el de siempre): ahi el tutorial corre desde la pista */
    const despTut = () => !!(libro && libro.tut);
    /** El encabezado del despegue (hud.drawTakeoff), en la grilla de diseño. */
    function dibujarDespegue() {
      hud.drawTakeoff(toT, (gameMode === 'campaign' || gameMode === 'cycle') && curMission() ? (curMission().despegue ? { ...curMission().despegue, fecha: curMission().date } : null) : null, conAuto && autoAire && suelto() ? ARRANQUE.autoS : 0, suelto(), despTut(), rotLibro, carrera || despTut() ? dspSale : null);
    }
    // EL TECHO DE NUBES DE LA SALIDA (`techoNubes`, m: EL RESCATE DEL BELGRANO, nubes a 150 m): la capa del pasillo
    // (render/nubes_altas.js) baja hasta ahi —su base es NUBES − ESPESOR— y vuelve a la de siempre en otra mision
    const NUBES_BASE = ALTO.NUBES;
    // EL MAPA DE LAS ISLAS (26/11, el autor: "en las misiones del libro de vuelo el mapa nunca deja teletransportar; de
    // hecho, ocultémoslo durante las misiones del libro en islas"): ni en la pausa ni con [M]. El tutorial lo sigue
    // usando (su paso de marcar abre el mapa)
    const mapaVale = () => islas.enPasillo() && !(libro && !libro.tut);
    // LA BUSQUEDA EN EL MAR (libro r6): el humo con el gatillo (flanco) y la espera despues de que el destructor te tomo
    let humoAntes = false, busqFinT = 0, busqNaftaDicha = false, informeFinT = -99;
    const busqDef = () => (libro && !libro.tut ? libroDef().busqueda || null : null);
    /** LLEGASTE A LA ZONA: fundido, y el MAR ABIERTO del motor de las islas (systems/islas/busqueda.js). */
    function empezarBusqueda() {
      const b = busqDef(), av = libroDef().aviones[libro.av || 0] || {};
      clearWorld({ keepFx: false });
      islas.activar(true, false, { lon: b.lon, lat: b.lat, rumbo: b.rumbo, alt: Math.max(40, Math.min(120, plane.y)), clima: b.clima,
        // (la semilla, al azar si hubo ZONAS: cada salida con las bengalas en otro lado — 26/11)
        busqueda: { encuentra: av.encuentra !== false, semilla: zonasM ? (Math.random() * 4294967296) >>> 0 : hashTexto(libroDef().id + '/' + (libro.av || 0)) } });
      busqFinT = 0; humoAntes = true; fadeT = 2.2; run.dist = objectiveDist - 1;
      run.bengalaHumo = true;   // (la tecla de la bomba suelta la bengala del humo: flight.js y tryLaunchMissile)
      run.fuel = BUSQ.NAFTA_INI; run.naftaVuelta = null; busqNaftaDicha = false;   // (la nafta de la busqueda: el reloj)
      cartel(T('busq_entra'), P.accent, T('busq_entra_sub'));
    }
    /** EL DESTRUCTOR TE TOMO (o la zona quedo barrida): de vuelta al pasillo, a casa con la nafta que quede. */
    function terminarBusqueda() {
      run.bengalaHumo = false; run.naftaVuelta = Math.max(5, run.fuel);
      cartelSostenido('busq', false);
      // (26/11, el autor: "la vuelta a base es innecesaria, terminar la mision una vez rescatadas las balsas"): con todas
      // informadas la mision se cumple ahi (el barrido sin balsas, el 2-P-112, tambien termina aca)
      islas.activar(false); clearWorld({ keepFx: false });
      run.climaxHecho = true; finishObjective();
    }
    /** Un cuadro de la busqueda: el humo, los avisos y la consigna de la fase. */
    function pasoBusqueda(dt) {
      if (!islas.enMar()) return;
      // EL PASILLO QUEDA UN METRO ANTES DE LA ZONA mientras se busca: su odometro no corre (si no, la vuelta se cumplia
      // sola y la mision cerraba en medio del mar), y sin llegar a la meta — flight.js corta ahi, antes de los mandos y
      // la nafta, y el avion quedaba clavado
      run.dist = Math.min(run.dist, objectiveDist - 1);
      humoAntes = !!inp.fire;
      // LA NAFTA ES EL RELOJ (26/11, el autor: "el combustible podemos empezar a bajarlo de a poco, lo que nos evita poner un
      // contador de tiempo"): baja sola mientras se busca; sin nafta el avion planea y cae (islas.js) y se pierde
      if (!islas.busquedaHecha() && cfg.fuelOn) {
        run.fuel = Math.max(0, run.fuel - BUSQ.NAFTA_S * dt);
        if (!busqNaftaDicha && run.fuel < BUSQ.NAFTA_AVISO) { busqNaftaDicha = true; beep(300, 0.18, 'square', 0.05); cartel(T('busq_nafta'), P.warn, T('busq_nafta_sub'), { alerta: true }); }
      }
      // INFORMANDO, EL RADAR NO SE VACIA (26/11, el autor: "lanzar radar 3 o 4 segundos y ahi gano"): con la carga a cero se
      // apagaba solo y el informe tardaba el triple
      { const bh = islas.busquedaHud(); if (bh && bh.fase === 'informar' && radarP.on) radarP.carga = Math.max(radarP.carga, 0.3); }
      // EL BARRIDO DE UNA BENGALA (26/11): mientras el radar la barre, el cartel con el avance
      { const bh = islas.busquedaHud(); const b = bh ? bh.barre : 0;
        cartelSostenido('beng', b > 0 && b < 1, T('busq_beng_barre'), '#5ab4ff', null, Math.round(b * 100) + '%'); }
      for (const e of islas.busquedaEventos()) {
        if (e.k === 'grupo') { cartel(T('busq_grupo', { h: e.reloj }), '#7fe07a', T('busq_grupo_sub'), { alerta: true }); beep(880, 0.16, 'square', 0.06); }
        else if (e.k === 'informada' || e.k === 'tomadas') informeFinT = run.t;
        if (e.k === 'informada') { cartel(T('busq_grupo_marcado', { m: e.m, n: e.n }), '#7fe07a', T('busq_grupo_marcado_sub')); beep(980, 0.12, 'square', 0.05, 300); }
        else if (e.k === 'bengalaVacia') { cartel(T('busq_beng_vacia'), '#c9ced3', T('busq_beng_vacia_sub', { n: e.quedan })); beep(300, 0.1, 'square', 0.04, -40); }
        else if (e.k === 'humo') { cartel(T(e.ok ? 'busq_humo_ok' : 'busq_humo_lejos'), e.ok ? '#7fe07a' : '#c9ced3', T('busq_humo_sub', { n: e.quedan })); sfxOne('swoosh'); }
        else if (e.k === 'sinHumo') cartel(T('busq_sin_humo'), P.warn);
        else if (e.k === 'sinHumos') { die('death_sin_humo'); return; }   // (sin bengalas y con balsas sin marcar)
        else if (e.k === 'marcadas') cartel(T('busq_marcadas'), '#7fe07a', T('busq_marcadas_sub'), { alerta: true });
        else if (e.k === 'tomadas') { cartel(T('busq_tomadas'), '#7fe07a', T('busq_tomadas_sub'), { alerta: true }); beep(980, 0.2, 'square', 0.06, 1200); }
        else if (e.k === 'barrido') cartel(T('busq_barrido'), P.accent, T('busq_barrido_sub'), { alerta: true });
        else if (e.k === 'fuera') cartel(T('busq_fuera'), P.warn, T('busq_fuera_sub'));
      }
      // LA CONSIGNA de la fase, arriba mientras dure — con el MANDO dibujado cuando hay que apretar algo (26/11, el autor:
      // "tiene que ser claro como lanzar el humo… durante el juego tambien usar los textos del medio para indicar como")
      const h = islas.busquedaHud(), pad = padActivo();
      const mando = id => glifosDe(pad ? padTexto(T('ctrl' + id + 'P')) : T('ctrl' + id + 'K'), pad);
      let C = null, gl = null;
      if (h && h.fase === 'bengalas') {
        if (h.marcar) { C = ['busq_marcar', 'busq_marcar_sub']; gl = mando('TiraB'); }
        else { C = ['busq_seguir', 'busq_seguir_sub']; gl = mando('Radar'); }
      } else if (h && h.fase === 'informar') {
        // SUBIR EN VERTICAL (↓ ↑ ↑ ↑, se corta con ↓ ↓) hasta pasar los 260 m; arriba y cerca, INFORMANDO POSICION
        // (26/11, el autor: "no hace falta que suba vertical; tiene que subir pero no irse del radio hasta informar")
        if (!h.cerca) C = ['busq_volve_humo', 'busq_volve_humo_sub'];
        else if (h.alto < BUSQ.CIRCULO_ALT) C = ['busq_subi', 'busq_subi_sub'];
        else { C = null; gl = null; }   // (arriba y adentro: el indicador grande de la torta — hud.js drawInforme, 26/11)
      } else if (h && h.fase === 'barrido') C = ['busq_barrer', 'busq_barrer_sub'];
      const n = h ? (h.fase === 'barrido' ? Math.round(h.prog * 8) : h.humos) : 0;
      const conBarra = h && h.fase === 'informar' && C && C[0] === 'busq_informa';
      cartelSostenido('busq', !!C, C ? T(C[0], { p: h && h.prog != null ? Math.round(h.prog * 100) : 0 }) : '', conBarra ? '#5ab4ff' : P.accent,
        gl ? { glifos: gl } : conBarra ? { prog: h.prog || 0 } : null,
        C && C[1] ? T(C[1], { n, m: h.marcadas, t: h.grupos, p: h.prog == null ? 0 : Math.round(h.prog * 100) }) : null);
      if (islas.busquedaHecha()) { busqFinT += dt; if (busqFinT > 4) terminarBusqueda(); }
    }
    /** El rotulo de la salida en curso: el lugar, la zona, el dia y la hora del despegue (la del avion elegido si
     *  la trae: el RESCATE DEL BELGRANO tiene dos salidas). null fuera del libro, en el tutorial o con carrera. */
    function armarRotulo() {
      if (!libro || libro.tut || carrera || cfg.start === 'air') return null;
      const m = libroDef(), av = m.aviones[libro.av || 0] || {}, d = m.despegue || {};
      const hora = av.hora || m.horaDespegue;
      return { t: 0, lineas: hud.lineasRotulo(av.fecha || m.fecha, hora, [d.desde, d.zona].filter(Boolean).map(txDato).join(', ')) };
    }
    // EL DESPEGUE JUGABLE (core/despegue.js): la carrera en curso, o null si el despegue es la animacion
    // de siempre. Lo pide la mision con `despegueJugable: true` (hoy la etapa 1 del tutorial).
    let carrera = null, carreraFallas = 0;
    /** El despegue automatico con las ruedas en la pista (no en el acantilado, ni el tutorial quieto en la cabecera). */
    function ruedasAuto() { return S.state === 'takeoff' && !carrera && !cfg.cliff && plane.y < 1.2 && toT <= 3 && run.spd > 6.5; }
    // EL ATERRIZAJE (§4). Viven con la maquina de estados y no en `run` por la misma regla que los
    // relojes de las pantallas: son de ESTE momento, no del vuelo. `landDown` es el tren MANDADO
    // (lo que apretaste); `run.gear` es el tren REAL, que tarda GEAR_T en llegar — la distancia
    // entre los dos es media mecanica.
    let landT = 0, landDown = false, landGearT = -1;
    const ATERRIZAJE = false;   // la aproximacion final jugable (ver el bloque de `fases.llegaste`), apagada desde el 18/11
    let levelT = 0;   // temporizador de las tarjetas de transición de nivel / victoria (campaña)
    let briefT = 0;   // temporizador de la tarjeta de briefing corto (ciclo de muerte)
    // Los CONTADORES de la corrida viven en core/state.js (`stats`), porque los escriben varios
    // sistemas. Aca queda solo lastRun: la foto POR VALOR que arma freezeRun() al terminar la
    // misión, porque entre niveles de campaña se llama reset() y borraria los contadores.
    let lastRun = null;
    let volvioSalvo = false;   // la mision termino SALIENDO DEL RADAR tras el ataque (8/10): titular VOLVISTE A SALVO
    let resT = 0, resRow = 0;   // recuento: tiempo y cuantas filas ya entraron
    const RANKS = ['rank_cadete', 'rank_piloto', 'rank_as', 'rank_halcon'];
    // fraccion de la velocidad de vuelo que conserva el avion durante el MOMENTUM.
    // Subir = mas sensacion de seguir entrando; bajar = mas quieto/ceremonioso.
    // RE-ATAQUE: si la ventana se agota con blancos vivos NO te matan — virás 180° y volvés a
    // entrar. El daño que ya hiciste a las zonas se conserva. El costo es COMBUSTIBLE, que es el
    // reloj del run: podés insistir, pero cada vuelta te acerca a quedarte sin nafta.
    // ENERGIA: altura <-> velocidad. K = cuanta velocidad da picar; DRAG = que tan rapido vuelve
    // al objetivo (mas bajo = conserva mas impulso); MAX = techo sobre el objetivo al picar.
    // RASANTE LETAL: tocar la superficie ya no mata al instante — el avion TAMBALEA y tenes que
    // salir. SCRAPE_BASE son los segundos de gracia a baja velocidad; a mucha velocidad/turbo se
    // reduce hasta SCRAPE_MIN. Salir de la superficie descuenta el reloj, pero no lo borra.
    try { best = +localStorage.getItem('rasante_frontal_best') || 0; } catch (e) { }
    // TODA la configuracion elegida en OPCIONES sobrevive entre sesiones (menos DEPURACION, ver
    // OPT_ROWS). Antes esto eran tres bloques copiados a mano, cada uno con su propio chequeo de
    // rango — y uno de ellos tenia un bug: `+localStorage.getItem()` sobre una clave AUSENTE da 0,
    // y 0 era un valor valido, asi que el default no sobrevivia al primer arranque. Validar contra
    // `opts` (la misma lista que ofrece la fila) hace que ese error ya no se pueda escribir.
    loadOpts();

    let fogWarned = false;   // el aviso de entrada al banco sale UNA vez por banco
    let faunaSiembra = false;   // (4/12: el pasillo sembro este cuadro — la fauna siembra solo ahi, systems/fauna.js)
    function reset() {
      if (!encadena) cortarSonidos();   // (7/12: partida nueva o reinicio = todos los efectos cortados; el blanco encadenado sigue)
      resetVientoAvion();
      faunaSys.reset();   // (4/12: la fauna del mar)
      arosSys.reset();    // (4/12: los aros de DESTREZA)
      arcoirisSys.reset();
      hud.resetRacha();   // (6/12: el cartel de la racha y sus pedazos no pasan a la corrida que sigue)
      run.puntosVientos = !!chillDef(); puntosV.reset();   // (4/12: los puntos de VIENTOS por rubro — systems/puntosVientos.js)
      guia = null; guiaHecha = false;   // (el Learjet guia vuelve a entrar en cada salida)
      run.escapeCiclo = false; run.bengalaHumo = false; run.naftaVuelta = null;   // (escapeCiclo: lo prende siguienteBlanco, 3/12) (la bengala del humo y la nafta de la vuelta: solo de la busqueda)
      // POSICION INFORMADA SOLO EN EL NEPTUNE (29/11, el autor: "el icono de posicion informada aparecio en la mision del
      // Super Etendard y tapa y choca con los otros controles"): `informeFinT` sobrevivia a la corrida — informada a los
      // 500 s, la mision siguiente arranca con run.t en 0 y `run.t - informeFinT < 2` daba true hasta los 502 s
      informeFinT = -99;
      // EL FRENTE DE TORMENTA devuelve el cielo, la lluvia y el viento que piso — antes de que el mundo al azar
      // de los modos sueltos sortee el nuevo (systems/frente.js)
      if (resetFrente()) applyCfg();
      // EL AZAR FIJO (17/11, core/azar.js): una salida del libro siembra con su id y su avion, asi que
      // cada vez que se vuela es la misma (enemigos, olas, cazas, defensas). Fuera del libro, Math.random.
      sembrarAzar(libro && libro.av !== null ? libroDef().id + '/' + libro.av : null);
      // …y LA RADIO DEL LIBRO (core/voz.js): lo que diria el elenco lo dice el numeral, con su apodo y su cara
      // EL TUTORIAL arranca sus pasos (systems/tutorial.js) con cada corrida
      // (25/11) al reintentar despues de morir, desde el paso donde se cayo — y con lo que los pasos de antes ya prendieron
      const tutDesde = libro && libro.tut ? libro.desde || 0 : 0;
      if (tutDesde) for (const p of libroDef().pasos.slice(0, tutDesde)) if (p.poderes) cfg.poderes = true;
      tutSys.empezar(libro && libro.tut ? libroDef().pasos : null, tutDesde); tutNaftaPrev = null; tutChanchaOK = false; tutPasados = 0; tutRotos = 0; tutEsquivados = 0; tutFinT = -1; tutSiembraT = 0; tutAterrizo = false; tutGolpes = 0; tutRoceT = 0;
      // (…y LOS MODOS SUELTOS igual — 23/11, el autor: "en POR LA PATRIA aparece Puma hablando, no deberia": ahi no
      // vuela nadie de la campaña; lo que gritaba Puma lo dice el que vuela detras, PATRIA 2, 3…)
      setVozLibro((libro && libro.av !== null && !libro.tut) || suelto() ? {
        numeral: () => (run.lives >= 2 ? squad.pilotName(detras(run)) : null),
        piloto: () => squad.pilotName(alMando(run)),
      } : null);
      if (gameMode !== 'campaign' && gameMode !== 'cycle') soltarMision();
      // CORRIDA NUEVA DE UN MODO SUELTO: la libreta vacia (las cartas duran la corrida; y sin esto se heredaba
      // la de la ultima campaña, MOMENTUM incluido). El salto de un blanco al otro del ciclo no cuenta.
      if (suelto() && !encadena) { director.reiniciar(); oleadaVista = 0; pichon = []; cartasRun = []; bancoProx = bancoKm(); bancoPend = 0; bancoOffer = null; run.chanchaGratis = 0; }
      // LAS FALLAS Y LA BASE son de la corrida (resetRun no los conoce: sin esto pasaban a la campaña)
      if (!encadena) { run.fallasFlota = null; run.enBase = null; run.fallasAlerta = null; run.esquirlas = 0; run.esquirlaT = undefined; }
      // LA SAL DEL PARABRISAS es de la salida (systems/salitre.js): el blanco encadenado del CICLO la conserva
      if (!encadena) { run.sal = 0; run.salAviso = false; run.lavaK = 0; }
      resetAvisoAim9();
      // LOS MODOS SUELTOS (16/10): mundo al azar en cada corrida, y la barra del radar SUMA ESTRELLAS
      // (la alarma) como en las misiones con fases. PERSECUCION usa la cfg cruda: se le devuelve lo
      // que el azar piso. Un blanco encadenado del CICLO conserva el arranque en vuelo (siguienteBlanco).
      if (suelto()) sortearEntorno();
      else gigNivel = false;
      modoGigante(suelto() ? 'pedida' : null);
      if (gigNivel) pedirOlaGigante();
      if (!suelto() && cfgPersec && gameMode === 'persec') { Object.assign(cfg, cfgPersec); cfgPersec = null; applyCfg(); }
      cfg.pintaSuelto = suelto() ? 'cap' : null;
      if (!suelto()) { cfg.detCargaS = null; cfg.bidonSolo = null; cfg.siembraSuelta = null; cfg.formaciones = null; cfg.raleo = 0; }   // (los pone aplicarPresion, solo en los modos sueltos)
      // EL TUTORIAL SE PUEDE ESCAPAR (27/11, el autor: "el escape, al menos en el tutorial, es MUY dificil: MUCHOS MISILES,
      // MUCHOS HELICOPTEROS"): el radar tarda 2,2 veces mas en cargar (la oleada llega la mitad de seguido) y cada oleada es UN misil (systems/flight.js)
      if (libro && libro.tut) { cfg.detCargaS = 1.4 * 2.2; cfg.oleadaMax = 1; cfg.turboGastoX = 3; } else cfg.oleadaMax = cfg.turboGastoX = null;   // (28/11: en el tutorial la poscombustion gasta el triple — flight.js)
      // …y CON COMBUSTIBLE (autor, 16/10): la nafta es el reloj, y sin ella la Chancha no existe
      if (suelto()) { cfg.fuelOn = true; cfg.fuelScale = islas.activa() ? NAFTA_ISLAS : NAFTA_ESCALA; }   // (27/11: en las islas, mas)
      kmPrevios = 0;
      if (startCiclo !== null) { cfg.start = startCiclo; startCiclo = null; }
      // …y LOS MODOS SUELTOS SALEN SIEMPRE DE LA PISTA (18/10, el autor: "¿por que no se arranca desde el
      // aeropuerto?"), aunque OPCIONES diga EN VUELO: se devuelve en el proximo reset, como el del ciclo
      // (salvo EL SOBREVUELO DE LAS ISLAS, 4/12: arranca volando sobre la BAM MALVINAS — sobrevueloEnPuerto)
      if (suelto() && !encadena && cfg.start === 'air' && !sobrevuelo) { startCiclo = 'air'; cfg.start = 'runway'; }
      callarRadio();   // una linea de radio a medio decir no puede sobrevivir a la corrida
      resetTormenta();
      dlgPausa = false; retenerRadio(false, true);   // …ni su congelada: morir o salir durante el dialogo dejaria el mundo
                          // quieto sin nadie que lo suelte, y eso no se arregla desde adentro
      lecFoco = null; lecIdx = 0;   // las lecciones de la mision vuelven a empezar con la corrida
      tutTermina = false;
      resetRun();       // toda la corrida (velocidad, nafta, rachas, armas, spawn…) a su estado inicial
      islas.soltarSuelo();   // (el campo del mapa no puede quedar pintado sobre la pista del despegue que sigue)
      // LOS ESTACIONADOS DEL DESPEGUE (render/world.js): en Puerto Argentino, los que estaban ahi; si no, los del avion que sale
      const tutPuerto = libro && libro.tut && TUTORIAL_ETAPAS[libro.k] && TUTORIAL_ETAPAS[libro.k].desdePuerto;
      world.setEstacionados(sobrevuelo || tutPuerto ? SOBREVUELO.aviones.concat(['herc']) : [PLANES[selPlane] && PLANES[selPlane].key]);
      // LA METRALLA Y SU CINTA (data/upgrades.js): en campaña, las cartas que se ganaron en el banco
      // del Pichon; de fabrica —y en los demas modos, decision del autor (9/10: "fuera de campaña
      // metralleta normal")—, la COMUN con la cinta corta.
      // (4/12, el autor: "porque esta mejorada al palo la metralleta en vientos?"): VIENTOS DEL ATLANTICO entra por abrirMision
      // con la libreta del final (loadoutAt) y se llevaba la de ORO; ahi va la COMUN, como en los demas modos
      const libretaArma = conLibreta() && !chillDef();
      run.metralla = libretaArma ? metrallaDe(pichon) : 1;
      run.cinta = libretaArma ? cintaDe(pichon) : 1;
      resetPlane();     // el avion a la posicion de arranque
      resetStats();     // los contadores del recuento final
      clearWorld();     // vacia el campo de obstaculos, balas, particulas…
      wingmv.limpiar();  // …y saca de escena a los actores: una pirueta ajena no sobrevive al reset
      teatro.limpiar();  // …y los tiros de utileria de EL TEATRO AEREO, por el mismo motivo
      momentum.resetMomentum();
      tempo.resetTempo();
      chancha.resetChancha();   // el poder es de la CORRIDA: se pide una vez y sobrevive al relevo
      // JUEGO RAPIDO LA TRAE LISTA (7/12, el autor: "que siempre en todas las misiones de ciclo infinito la chancha aparezca
      // cargada lista para solicitar la primera vez… las misiones a las que me referia son todas las de juego rapido"): la
      // barra arranca llena en los modos sueltos (ciclo, por la patria, persecucion, vientos, islas); la campaña y el libro no
      if (!libro && !S.test && !FIJO && (gameMode === 'cycle' || gameMode === 'survival' || gameMode === 'persec')) chancha.llenarBarra();
      chIdaLlena = false;       // la de la ida (la que viene sola) todavia no te lleno
      chLlenaT = -1; kRojo = 0;
      rasante.resetRasante();   // la barra del RASANTE es de la corrida: se gana volando bajo
      seawolfSys.reset();
      artilleria.reset();
      placaDefT = -1; sisRadioT = -9;
      reencareTrasChoque = false; cicloSigueTrasRelevo = false;
      limpiarCarteles();
      volvioSalvo = false;
      // …y lo mismo, sin parametro, en IDA Y VUELTA: es el banco de pruebas del pasillo largo
      // (pruebas_misiones.js t15) y el poder es una de las cosas que se van a probar ahi. Pedido
      // del autor, 12/9. PROVISORIO — se saca junto con `rasanteProbe` al cerrar el plan.
      if (rasanteProbe || ['t15', 't17', 't18', 't19', 't20', 't21'].includes(curMission().id)) rasante.cargar();   // arranca con la barra llena
      veilOut = 0; veilPrev = '';   // el telon del cordon, cerrado y sin reloj
      arena.resetArena();
      // LAS TRAZADORAS DEL BUQUE de la corrida anterior (systems/recibe.js): las limpia su sistema
      // cuando el blanco se apaga, pero ese sistema solo corre volando — y el render las dibuja desde
      // el despegue. Saliendo de una suelta a mitad de la aproximacion, la corrida siguiente arrancaba
      // dibujando balas contra un buque que no existe (NaN en el canvas, 12/10).
      resetRecibe();
      pasada.resetPasada();
      pulso.resetPulso();
      caza.resetCaza();   // LA COLA: una corrida nueva no hereda el Harrier de la anterior
      charla.resetCharla(); charlaFin = false;   // ni la charla a medio decir de la corrida anterior
      estrellas.resetEstrellas();   // ni las estrellas de la corrida anterior: te buscan por lo que hiciste EN ESTA
      persec.resetPersec();   // PERSECUCION: idem con el lider
      if (cabinaVuelve) { cabinaVuelve = false; if (islas.enPasillo()) islas.vistaCabina(); else cabina.on = true; }   // (la cabina que se dejo al morir)
      caida = null; derribo = null; arrastre = null; exoPil = null; exoCerro = false; exoPilPend = false; exoSalida = null; exoTras = null; exoR5 = false; exoSky = null; exoMira = null; escFin = null; escBl = false; escPas = false; run.exoPil = false;   // LA CAIDA EN LLAMAS (y el avion perdido) del derribo anterior
      // …y en el MODO PERSECUCION se arma de entrada, con el roster de la corrida como pool de
      // lideres. No es una mecanica que aparece: es de lo que se trata la partida.
      // PERSECUCION: se arma por MODO (N2, infinito) o por DATO DE MISION (N3, `persec` en
      // data/missions.js). Es el mismo criterio que `caza`: la aparicion es dato del nivel y no una
      // regla escondida en el sistema.
      // (el ARRANQUE va despues de `squad.setRoster`, mas abajo: el lider toma su nombre del roster)
      // EL PULSO se CONFIGURA acá: el sistema no puede mirar la campaña ni la libreta del Pichón
      // (nadie llama hacia arriba), y quien dispara la entrada es flight.js, que tampoco las
      // conoce. `t01` = avance de campaña normalizado — la única perilla de dificultad que hay.
      pulso.setCfg({
        // ACOTADO A 1: `curLevel` puede apuntar a una mision del BANCO DE PRUEBAS, que vive
        // despues de la campaña y daria una fraccion mayor que uno — o sea EL PULSO mas duro que
        // en la mision final. Un valor normalizado tiene que estar normalizado.
        // …y LA MISION LO PUEDE DECIR (`pulsoT01`): las del LIBRO DE VUELO viven detras de todo y la
        // cuenta de arriba les daba el PULSO de la ultima mision de la campaña.
        t01: curMission() && curMission().pulsoT01 !== undefined ? curMission().pulsoT01
          : MISSIONS.length > 1 ? Math.min(1, curLevel / (MISSIONS.length - 1)) : 0,
        campaign: conLibreta(), owned: pichon, off: cfg.movesOff,
        bombas: curMission() && curMission().pulsoBombas,
      });
      // NORMA DE CAMPAÑA (3/8, GUION_2): con roster, el relevo es un AVERIADO que vuelve a la
      // base (nadie muere por gameplay); sin roster, el relevo arcade de siempre (PATRIA caido).
      // El roster es POR MISION (los Fieles vivos segun el guion); FIELES queda de respaldo.
      // …y en las HERRAMIENTAS (S.test: PRUEBAS y el SELECTOR DE MISIONES) tambien, que es la mitad
      // de "la mision suelta se juega como en campaña" (PLAN_MISIONES_FASES S0): sin el roster, el
      // relevo cambia de tono y probar la mision dejaria de parecerse a jugarla.
      // EL LIBRO DE VUELO trae su escuadrilla: todos PILOTO, distinguidos por la chapa (ver libroRoster)
      if (libro && libro.av !== null) { const lr = libroRoster(); squad.setRoster(lr.roster, lr.chapas); }
      // (LAS ISLAS, 19/11: "un solo piloto por ahora, y el generico" — sin los Fieles de las pruebas)
      else squad.setRoster((gameMode === 'campaign' || S.test) && !islas.activa() ? (curMission().roster || FIELES) : null);
      // EL LIDER, RECIEN AHORA: `startPersec` bautiza al lider con `pilotName(1)`, que lee el roster.
      // Armado antes de `setRoster` (como estaba), el tutorial le decia «PATRIA 2» a Puma — el
      // indicativo del arcade — hasta que algo lo rearmaba.
      if (gameMode === 'persec') persec.startPersec({ infinito: true });
      else if (cfg.persec) persec.startPersec();
      resetFog(); fogWarned = false;   // los bancos de niebla se re-sortean en cada corrida
      // el ESCUADRON de la corrida: cfg.squad aviones y vos de lider. Vive en `run` (no en el
      // sistema) porque lo leen HUD + relevo + este archivo.
      run.squad = run.lives = cfg.squad;
      if (suelto()) run.squad = run.lives = DIFICULTADES[dificultad].aviones;   // la dificultad es el escuadron
      if (islas.activa()) run.squad = run.lives = 1;   // LAS ISLAS: un solo avion, sin relevos (el generico, PILOTOS_AVION)
      squad.resetFila();   // la fila de pilotos, en orden (core/squad.js)
      squad.resetSquad();
      eyectoPend = null;
      toT = 0; toCount = 4; rotLibro = null; rotSale = 0; hudEntra = 1; dspVisto = false; dspSale = 0;
      { const m = curMission(), tut = !!(libro && libro.tut);
        ALTO.NUBES = m && m.techoNubes ? m.techoNubes + ALTO.ESPESOR : tut ? ALTO.NUBES_TUT : NUBES_BASE;
        ALTO.ENTRA_YA = m && m.techoNubes ? ALTO.ENTRA_BAJO : ALTO.ENTRA; }
      // (REGULADOR, 7/12, el autor: "hagamos mas natural el despegue"): con el REGULADOR la carrera es la de siempre en todos
      // los modos — salvo el LIBRO, que tiene su despegue automatico con el rotulo tipeado —, desde parado y con la palanca en 0
      // (9/12, el autor: "en los tutoriales tambien que se tenga que despegar"): todas las etapas, como la 1
      carrera = ((curMission() && curMission().despegueJugable) || (libro && libro.tut) || (cfg.vert === 'reg' && !libro)) && !cfg.cliff && cfg.start !== 'air' ? nuevaCarrera() : null; carreraFallas = 0;
      if (carrera && cfg.vert === 'reg') { carrera.spd = 0; run.throttle = 0; }
      // LA CAMARA ARRANCA DONDE ESTA EL AVION, no en una constante. Con ACANTILADO el avion nace
      // sobre la meseta (`resetPlane`: PORT_H + 1.2 = 16.2 m) y la camara quedaba clavada en 4,
      // o sea ONCE METROS POR DEBAJO del borde — y como el raster del mar decide "esto es pared
      // de acantilado" comparando la altura de camara contra la meseta, la pantalla entera se
      // llenaba de roca y no se veia ni la pista. Es un bug viejo de la opcion ACANTILADO, no del
      // callejon: se reproduce igual con el zigzag apagado.
      cam.x = 0; cam.y = (cfg.cliff ? PORT_H : 0) + 4;
    }

    // (el boton tactil de misil se quito: tapaba la barra de combustible. En tactil el misil
    // queda por el gesto de click derecho / boton del joystick; si hace falta de nuevo, volvera
    // como zona de toque sin chrome encima del HUD.)

    // reproductor de música: visible solo cuando suena una pista del reproductor y se puede cambiar
    // — o sea en juego (no lobby ni historia) y solo en POR LA PATRIA (9/10). Se togglea en el loop.
    const playerEl = document.getElementById('player');
    // LA MUSICA SE ELIGE SOLO EN POR LA PATRIA (9/10, el autor): en la campaña y en los demas modos suena
    // la que corresponde y [N]/[M] (L3/R3 fuera de vuelo) no hacen nada.
    // LA MUSICA SE CAMBIA EN TODO MENOS LA CAMPAÑA (19/11, el autor: tutorial, ciclo, por la patria y el libro de vuelo)
    // (9/12, el autor: "seleccionable para todos los modos excepto libro de vuelo y campaña")
    const canPickMusic = () => gameMode !== 'campaign' && !(libro && !libro.tut)
      && S.state !== 'title' && S.state !== 'modeselect' && S.state !== 'menu' && S.state !== 'options'
      && S.state !== 'mejoras' && S.state !== 'campmenu' && S.state !== 'quickmenu' && S.state !== 'pruebas' && S.state !== 'cines' && S.state !== 'misiones' && S.state !== 'saves' && S.state !== 'story'
      && S.state !== 'epilogue' && S.state !== 'dificultad' && S.state !== 'album' && S.state !== 'ranking';

    // ---------- input ----------
    // CAMARAS (tecla V, cicla): 4 niveles de zoom anclados al sprite del avion.
    // camZ interpola suave; el zoom solo se aplica en vuelo (play/takeoff/dead), nunca en momentum
    // (ahi manda la camara cockpit) ni en menus.
    // CAMARA. El acercamiento (1.5x / 2x / 2.5x) quedo DESACTIVADO: escalaba el raster ya dibujado,
    // y el mar se dibuja UNA FILA DE 1 PX por linea de pantalla — al escalar, unas filas caen en
    // 1 px y otras en 2, y las bandas de agua se parten en rayas. Medido sobre una columna del
    // centro: a 1x hay 202 tramos con bandas gruesas (hasta 31 px); a 2x hay 468, de los cuales
    // 428 son de 1 px — el mar queda hecho tiras. Lo mismo, en menor medida, al alejar.
    // Para acercarse de verdad hay que rehacer la PROYECCION (escalar F/HOR y redibujar el mundo
    // a esa escala), no estirar el resultado. Queda como la vista de CABINA en primera persona
    // (ver ROADMAP): esa es la que reemplaza a esta.
    const CAM_ZOOMS = [1];
    let camMode = 0, camZ = 1;
    // el zoom se aplica tanto ACERCANDO (camaras 1.5x-2.5x) como ALEJANDO (turbo): por eso se
    // mira la distancia a 1 y no si es mayor que 1.
    function camZoomOn() { return Math.abs(camZ - 1) > 0.005 && (S.state === 'play' || S.state === 'takeoff' || S.state === 'dead'); }
    // EL CURSOR, EN DOS COORDENADAS QUE NO SON LA MISMA:
    //
    //   sx, sy  DONDE ESTA EN PANTALLA. Es donde va DIBUJADO el reticulo, y tiene que caer exacto
    //           bajo el cursor fisico o apuntar se vuelve imposible.
    //   x, y    A QUE LE ESTAS APUNTANDO. Es la coordenada que hay que desproyectar para saber que
    //           punto del MUNDO quedo debajo, y de ahi salen las balas y el guiado del misil.
    //
    // Son distintas porque el mundo se dibuja ROTADO (horizonte giratorio) y el reticulo NO: el
    // reticulo se dibuja despues del restore, junto al avion, que hace de cabina. Deshacer el giro
    // sirve para saber que hay abajo del cursor; usar ESA coordenada para dibujar arrastraba el
    // reticulo lejos del mouse — 93 px medidos con el mundo a 25°, o sea imposible de apuntar.
    // El zoom de camara, en cambio, afecta a las dos: el reticulo se dibuja dentro del contexto
    // escalado, asi que hay que des-escalarlo igual.
    function viewMouse() {
      let x = mouse.x, y = mouse.y;
      if (camZoomOn()) {
        const c = proj(plane.x, plane.y, PZ);
        x = c.x + (x - c.x) / camZ; y = c.y + (y - c.y) / camZ;
      }
      const sx = x, sy = y;                      // ← lo que se DIBUJA
      const hz = hzWorld();
      if (hz) {                                  // ← lo que se APUNTA
        const ca = Math.cos(-hz), sa = Math.sin(-hz), dx = x - W / 2, dy = y - H / 2;
        x = W / 2 + dx * ca - dy * sa; y = H / 2 + dx * sa + dy * ca;
      }
      return { x, y, sx, sy, on: mouse.on };
    }

    // ACERCAMIENTO al CONTROL LIBRE: cuando el escuadron sale de plano, la camara "se mete" un
    // poco al avion. NO se escala el raster (eso parte el mar en rayas — ver CAM_ZOOMS): se
    // agranda solo el sprite del jugador, un empujon que sube y vuelve con la salida.
    function squadZoom() {
      const ex = squad.exitState();
      if (ex === null) return 1;
      return 1 + 0.10 * Math.sin(Math.min(1, ex / squad.EXIT_T) * Math.PI);
    }

    // Cablea el input. core/input.js escucha teclado/mouse/tactil y actualiza inp/mouse/pointer;
    // las ACCIONES semanticas (navegar menu, confirmar, tonel, misil, camara) vuelven aca como
    // callbacks — el estado de menu/camara (modeSel, selPlane, optRow, camMode) vive aca,
    // no en el modulo de input.
    // CAMBIO DE PILOTO (tecla P / R3 en vuelo, pedido del autor 26/9): el que vuela pasa al fondo de
    // la fila y sube el siguiente, cada uno con su ficha (systems/squad.js). Solo con la mecanica
    // prendida (OPCIONES) y solo en el PASILLO, y NO cuando:
    //   · no paso la espera (CAMBIO_CD)
    //   · hay una bomba o un misil tuyo en el aire: es de este avion, y el desenlace es suyo
    //   · el buque de LA SUELTA ya asomo, o su negro esta corriendo: el ataque es de UN avion
    //   · el mundo esta quieto (charla hablando, dialogo congelado)
    // Negado: el beep grave de "no se puede", el mismo del MOMENTUM sin cargar. Es una funcion y no
    // una flecha adentro de initInput porque la llaman DOS: la tecla y la sonda `__cambiar`.
    function pedirCambio() {
      if (!cfg.cambioPiloto || S.state !== 'play' || cfg.devcam) return;
      const sh = runClimax() === 'suelta' ? blancoSys.hud() : null;
      // …SALVO CON MISILES SEA WOLF EN EL AIRE (28/9): ahi cambiar de piloto ES la jugada — los
      // misiles se van detras del que se retira y el los esquiva (ver el relevo, abajo)
      const senuelo = seawolfSys.enElAire();
      const trabado = !squad.puedeCambiar() || pmissiles.length > 0
        || (sh && sh.enAtaque && !senuelo) || blancoSys.negro() > 0 || blancoSys.perdida()
        || charla.hablando() || dlgPausa;
      if (trabado) { beep(140, 0.09, 'square', 0.05); return; }
      // LA CINEMATICA DEL CAMBIO (systems/squad.js, startCambio): la del relevo, con el que se va sano
      // y sin descontar nada. El titular y quien asume los dice su propia sobreimpresion.
      if (squad.startCambio()) {
        avisarFallas(alMando(run));   // EL QUE ENTRA, CON SUS FALLAS (PLAN_FALLAS §3)
        // EL SEÑUELO: todo lo guiado que venia hacia vos pasa a perseguir al que se retira
        for (const m of missiles) if (!m.tracer && !m.done) m.senuelo = true;
        setState('relevo');
      }
    }

    // EL EXOCET PILOTABLE (5/12): mientras se vuela el misil, nada de pirueta compleja, armas, tanques, concentracion,
    // Chancha, poder rasante, radar ni cambio de piloto — el tonel simple y el turbo, si
    const EXO_VEDA = ['combo', 'launchMissile', 'tempoToggle', 'chanchaCall', 'soltarTanques', 'chapitas', 'elegirSecundaria',
      'secundariaPaso', 'rasanteToggle', 'senal', 'modePower', 'radarToggle', 'cambioPiloto'];
    const exoVeda = h => { for (const k of EXO_VEDA) { const f = h[k]; if (typeof f === 'function') h[k] = (...a) => (exoPil ? undefined : f(...a)); } return h; };
    initInput(cv, exoVeda({
      bloqueado: arranqueActivo,   // el arranque del fichin se queda con el mando (render/arranque.js)
      modeNav: dir => { if (avisoTut) { avisoTut.sel = 1 - avisoTut.sel; beep(520, 0.05, 'square', 0.04); return; } modeSel = (modeSel + dir + MODES.length) % MODES.length; beep(520, 0.05, 'square', 0.04); },
      albumNav, albumBack, albumCat, albumToque,
      rankNav, rankTab, rankBack,
      confirm: () => (avisoTut ? avisoTutElegir(avisoTut.sel) : confirmMode()),
      modeBack: () => { if (avisoTut) { avisoTut = null; beep(400, 0.06, 'square', 0.05); } },
      // el tap y el menu estan los dos en coordenadas de MUNDO (480x270), asi que no hay
      // conversion. La geometria sale de menus.MODE_ROWS, la misma que usa el dibujo.
      modeSelect: (py, pxT) => {
        if (avisoTut) { const i = menus.AVISO_TUT_HIT.findIndex(b => py >= b.y && py < b.y + b.h && (pxT == null || (pxT >= b.x && pxT < b.x + b.w))); if (i >= 0) avisoTutElegir(i); return; }
        // (16/10: las filas son compactas y la marcada se despliega — el rango de cada una lo anota el dibujo)
        const row = menus.MODE_HIT.findIndex(h => py >= h.a && py < h.b);
        if (row >= 0 && row < MODES.length) { modeSel = row; confirmMode(); }
      },
      // VOLVER: desde la eleccion de avion de un modo suelto se vuelve a JUEGO RAPIDO, que es de
      // donde se vino — mandarlo al selector principal obligaria a bajar el mismo escalon otra vez.
      // Desde cualquier otro lado (historia, submenu de campaña, modo camara) va al selector.
      escToMenu: () => {
        if (avisoTut) { avisoTut = null; beep(400, 0.06, 'square', 0.05); return; }
        // en PRUEBAS la salida es el CATALOGO, no el menu principal: el modo es elegir momento
        // tras momento, y hacerte volver a entrar por la puerta cada vez lo vuelve inutilizable.
        if (S.test) { salirTest(); beep(400, 0.06, 'square', 0.05); return; }
        // del LIBRO DE VUELO (contexto, eleccion de avion, derribado) se vuelve al libro
        if (libro) { volverAlLibro(); beep(400, 0.06, 'square', 0.05); return; }
        // de la DIFICULTAD, ESC vuelve a elegir avion
        if (S.state === 'dificultad') { setState('menu'); beep(400, 0.06, 'square', 0.05); return; }
        // del selector PAZ / DESTREZA, ESC vuelve a JUEGO RAPIDO
        if (S.state === 'quickmenu' && subMenu === 'vientos') { vientosAtras(); return; }
        if (S.state === 'quickmenu' && subMenu === 'destreza') { destrezaAtras(); return; }
        // adentro de una seccion de HISTORIA, ESC sube un nivel (a CAMPAÑAS / LIBRO DE VUELO)
        if (S.state === 'campmenu' && campVista !== 'raiz') { campAtras(); return; }
        // desde una herramienta del MODO DEV, ESC vuelve a su submenu y no al menu principal
        if (DEV_ROWS.some(r => r.id === S.state)) { volverADev(S.state); return; }
        const suelto = gameMode === 'cycle' || gameMode === 'survival' || gameMode === 'arena' || gameMode === 'pasadas';
        setState(S.state === 'menu' && suelto ? 'quickmenu' : 'modeselect');
        beep(400, 0.06, 'square', 0.05);
      },
      prbNav: dir => prbNav(dir),
      prbConfirm: () => prbConfirm(),
      cinNav: dir => cinNav(dir),
      cinConfirm: () => cinConfirm(),
      mvNav: dir => mvNav(dir),
      mvConfirm: () => mvConfirm(),
      mvVarNav: dir => mvVarNav(dir),
      mvVarConfirm: () => mvVarConfirm(),
      mvBack: () => { setState('maniobras'); beep(400, 0.06, 'square', 0.05); },
      misNav: dir => misNav(dir),
      misConfirm: () => misConfirm(),
      misToggleHist: () => misToggleHist(),
      retryNav: () => retryNav(),
      retryConfirm: () => retryElegir(retrySel),
      retryNo: () => retryElegir(1),
      retryPuntero: (x, y, clic) => retryPuntero(x / U, y / U, clic),
      libroAvNav: dir => libroAvNav(dir),
      libroCapNav: dir => libroCapNav(dir),
      libroAvConfirm: () => libroDespegar(),
      // PAUSA (la logica vive arriba; el input solo enruta). isPaused es el predicado que
      // core/input.js usa para desviar el teclado/el mando al menu en vez de al vuelo.
      isPaused: () => paused,
      // PAUSA DE DIALOGO: la tecla se lee en input.js y no por `flags.anyPress`, porque durante la
      // congelada update() no corre — o sea que anyPress no se prende ni se limpia nunca.
      isDlgPausa: () => dlgPausa,
      dlgAceptar: () => dlgAceptar(),
      dlgVolver: () => dlgVolver(),
      dlgPuedeVolver: () => dlgPausa && tutSys.puedeVolver(),
      isCharla: () => charla.hablando() && !dlgPausa,
      charlaTecla: () => charlaTecla(),
      pauseToggle: () => pauseToggle(),
      pauseNav: dir => pauseNav(dir),
      pauseLado: dir => pauseLado(dir),
      pauseConfirm: () => pauseConfirm(),
      // EL MAPA DE LAS ISLAS con mouse y mando (19/11): mover el cursor, saltar de punto, marcar, borrar, ir
      mapaAbierto: () => paused && pauseView === 'mapa',
      mapaStick: (dx, dy) => { if (!mapaCur) mapaMover(0, 0); mapaCur = { u: Math.max(0, Math.min(1, mapaCur.u + dx)), v: Math.max(0, Math.min(1, mapaCur.v + dy)) }; },
      mapaPunto: dir => mapaPunto(dir),
      mapaBorrar: () => mapaBorrar(),
      mapaSaltar: () => mapaSaltar(),
      mapaClick: (x, y, boton) => { const q = mapaUVde(x, y); if (!q || !mapaPoner(q.u, q.v) || !mapaDev()) return; if (boton === 2 || boton === 1) mapaSaltar(); else mapaMarcar(); },   // (la RUEDITA tambien teletransporta: desarrollo, 21/11)
      mapaHover: (x, y) => { const q = mapaUVde(x, y); if (q) mapaPoner(q.u, q.v); },
      pauseBack: () => pauseBack(),
      // submenu de HISTORIA y lista de partidas guardadas
      campNav: dir => campNav(dir),
      campLado: () => campLado(),
      quickNav: dir => quickNav(dir),
      quickConfirm: () => quickConfirm(),
      campConfirm: () => campConfirm(),
      savesNav: dir => {
        const n = saves.listSaves().length;
        if (n) savesSel = (savesSel + dir + n) % n;
        beep(520, 0.05, 'square', 0.04);
      },
      savesConfirm: () => { const r = saves.listSaves()[savesSel]; if (r) loadSave(r); },
      savesBack: () => { setState('campmenu'); beep(400, 0.06, 'square', 0.05); },
      // EL BANCO DEL PICHON (estado 'upgrade'): elegir la mejora entre misiones
      upgNav: dir => upgNav(dir),
      upgConfirm: () => upgConfirm(),
      bancoNav: dir => bancoNav(dir),
      bancoLeer: dir => bancoLeerMas(dir),
      aLaBase: () => aLaBase(),
      aLaBaseTodos: () => aLaBaseTodos(),
      bancoConfirm: () => bancoConfirm(),
      bancoSalir: () => bancoSalir(),
      cargaNav: dir => cargaNav(dir),
      cargaConfirm: () => cargaConfirm(),
      // OPCIONES: por ahora una sola fila (idioma), asi que izquierda/derecha rotan el idioma
      // la RUEDITA en CONTROLES → PIRUETAS: recorre la lista (devuelve true si la uso)
      // EL SCROLL DE LA TARJETA DE MISION (29/11): ↑ ↓ y el stick, desde core/input.js (false = no hay texto que correr)
      tarjScroll: dy => (S.state === 'story' || S.state === 'epilogue') && screens.tarjetaScroll(dy),
      ctrlRueda: dy => {
        // (29/11, el autor: "si el texto no entra, scroll hacia abajo"): en la tarjeta de mision la rueda corre el texto
        if ((S.state === 'story' || S.state === 'epilogue') && screens.tarjetaScroll(dy / 8)) return true;
        const visible = (S.state === 'options' && optCtrl) || (paused && pauseView === 'controls');
        if (!visible || !(CTRL_CATEGORIAS[ctrlTab] && CTRL_CATEGORIAS[ctrlTab].piruetas)) return false;
        ctrlRuedaAcum += dy;
        while (Math.abs(ctrlRuedaAcum) >= 40) { ctrlNav(ctrlRuedaAcum > 0 ? 1 : -1); ctrlRuedaAcum -= 40 * Math.sign(ctrlRuedaAcum); }
        return true;
      },
      optNav: dir => { if (avisoReinicio || avisoRestaurar) return; if (optCtrl) { ctrlNav(dir); return; } if (optEdit) return; optNav(dir); beep(500, 0.04, 'square', 0.03); },
      optChange: dir => { if (avisoReinicio) { avisoReinicio.sel = 1 - avisoReinicio.sel; beep(520, 0.05, 'square', 0.04); return; }
        if (avisoRestaurarTecla('lado')) return;
        if (optCtrl) { ctrlTabMover(dir); return; }
        if (!optEdit) { if (dir > 0) optConfirm(); return; }   // ► sobre la fila = entrar (igual que A / ENTER); ◄ no hace nada
        optChange(dir); beep(560, 0.05, 'square', 0.04); },
      // ESC en OPCIONES: si estan abiertos los CONTROLES, los cierra (devuelve true); si no, sale como siempre —con el aviso
      // de reinicio si hay un cambio que lo pide (ESC sobre el aviso = DESPUES)
      optBack: () => {
        if (avisoReinicio) { avisoReinicioElegir(1); return true; }
        if (avisoRestaurarTecla('atras')) return true;
        if (optCtrl) { optCtrl = false; ctrlFoco = 'lista'; beep(400, 0.06, 'square', 0.05); return true; }
        if (optEdit) { optEdit = false; beep(420, 0.05, 'square', 0.04); return true; }   // B / ESC suelta el valor
        const p = reinicioPend(); if (p && p !== reinicioVisto) { avisoReinicio = { sel: 0 }; beep(300, 0.1, 'square', 0.05); return true; }
        return false;
      },
      optConfirm,
      // EL MOUSE EN OPCIONES (8/12): pasar por encima marca la fila; un click la toma (o abre su pantalla); con el valor
      // tomado, un click en ◄ / ► lo corre y uno en la BARRA lo pone donde se clickeo; un click en otra fila la marca.
      // Devuelve true si el puntero era de las opciones. Vale tambien para las de la pausa (mismo dibujo, menus.OPT_HIT)
      optPuntero: (x, y, click) => {
        // el aviso de RESTAURAR: un click en un boton lo elige; el resto de la pantalla no hace nada mientras esta
        if (avisoRestaurar && (S.state === 'options' || paused)) {
          if (click) { const b = menus.AVISO_TUT_HIT.findIndex(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (b >= 0) avisoRestaurarElegir(b); }
          else { const b = menus.AVISO_TUT_HIT.findIndex(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (b >= 0) avisoRestaurar.sel = b; }
          return true;
        }
        const enOpc = S.state === 'options' && !optCtrl && !avisoReinicio, enPausa = paused && pauseView === 'opciones';
        const enRaiz = paused && pauseView === 'menu' && !dlgPausa;
        if (!enOpc && !enPausa && !enRaiz) return false;
        // LA PLACA DEL TEMA (arriba a la derecha): ◄ ► cambian la musica — en OPCIONES el tema de los menus y del vuelo,
        // en la pausa la pista del vuelo (suena al seguir)
        const th = menus.OPT_TEMA_HIT;
        if (click && th.modo && y >= th.a && y < th.b && x >= th.modo[0] && x < th.modo[1]) { musModoPaso(); beep(520, 0.05, 'square', 0.04); return true; }
        if (click && th.izq && y >= th.a && y < th.b) {
          const d = x >= th.izq[0] && x < th.izq[1] ? -1 : x >= th.der[0] && x < th.der[1] ? 1 : 0;
          if (d) { if (enOpc) temaMenuPaso(d); else (d < 0 ? prevTrack : nextTrack)(); beep(520, 0.05, 'square', 0.04); return true; }
        }
        if (enRaiz) return false;   // (en la raiz de la pausa, lo demas es de sus filas)
        const h = menus.OPT_HIT.find(q => y >= q.a && y < q.b && x >= q.x0 && x < q.x1);
        if (!h) return true;
        const filas = enOpc ? OPT_ROWS : pausaFilas(), r = filas[h.i];
        if (!r || r.head || r.note || r.cols) return true;
        const sel = enOpc ? optRow : opcSel;
        if (!click) { if (!optEdit && h.i !== sel) { optMouse = true; if (enOpc) optRow = h.i; else opcSel = h.i; } return true; }
        if (h.i !== sel) { optEdit = false; optMouse = true; if (enOpc) optRow = h.i; else opcSel = h.i; beep(500, 0.04, 'square', 0.03); }
        if (!optEdit) { if (enOpc) optConfirm(); else pauseConfirm(); return true; }
        if (h.bar && x >= h.bar.x0 - 2 && x < h.bar.x1 + 2 && r.opts) {   // la barra: el valor donde se clickeo
          const k = Math.max(0, Math.min(r.opts.length - 1, Math.round((x - h.bar.x0) / (h.bar.x1 - h.bar.x0) * (r.opts.length - 1))));
          let i = r.opts.findIndex(o => o === r.get()); if (i < 0) i = 0;
          if (k !== i) rowChange(r, k - i); beep(560, 0.05, 'square', 0.04); return true;
        }
        if (h.izq && x >= h.izq[0] && x < h.izq[1]) { rowChange(r, -1); beep(560, 0.05, 'square', 0.04); return true; }
        if (h.der && x >= h.der[0] && x < h.der[1]) { rowChange(r, 1); beep(560, 0.05, 'square', 0.04); return true; }
        optEdit = false; beep(420, 0.05, 'square', 0.04);   // click en el resto de la fila tomada: la suelta
        return true;
      },
      // la RUEDITA en OPCIONES: con el valor tomado lo corre; si no, pasa de fila
      optRueda: dy => {
        if (avisoRestaurar && (S.state === 'options' || paused)) return true;
        const enOpc = S.state === 'options' && !optCtrl && !avisoReinicio, enPausa = paused && pauseView === 'opciones';
        if (!enOpc && !enPausa) return false;
        optRuedaAcum += dy;
        while (Math.abs(optRuedaAcum) >= 40) {
          const d = optRuedaAcum > 0 ? 1 : -1; optRuedaAcum -= 40 * d;
          if (optEdit) { const r = enOpc ? OPT_ROWS[optRow] : pausaFilas()[opcSel]; rowChange(r, -d); beep(560, 0.05, 'square', 0.04); }
          else if (enOpc) { optNav(d); beep(500, 0.04, 'square', 0.03); } else pauseNav(d);
        }
        return true;
      },
      mejNav: dir => { mejNav(dir); beep(500, 0.04, 'square', 0.03); },
      mejChange: dir => { mejChange(dir); beep(560, 0.05, 'square', 0.04); },
      mejBack,
      startTitle: () => { if (S.state !== 'title') return; modeSel = 0; setState('modeselect');   // (3/12, el autor: "apenas entro al juego, seleccionar siempre el primer item del menu")
        beep(620, 0.07, 'square', 0.05); },
      difNav: dir => { if (S.state === 'dificultad') difNav(dir); },
      // ARRIBA/ABAJO en la pantalla del avion: desplazan el texto de la FICHA (16/10)
      fichaNav: dir => { const n = Math.max(0, Math.min(menus.FICHA_INFO.max, fichaScroll + dir)); if (n !== fichaScroll) { fichaScroll = n; beep(500, 0.03, 'square', 0.03); } },
      planeNav: dir => {
        fichaScroll = 0;
        // (en el SOBREVUELO se recorren todos: los que no estaban en Puerto Argentino salen con candado, `candadoAvion`)
        const N = PLANES.length + PLANES_PROXIMOS.length;
        const v = ((selProx >= 0 ? PLANES.length + selProx : selPlane) + dir + N) % N;
        if (v < PLANES.length) { selPlane = v; selProx = -1; } else selProx = v - PLANES.length;
        beep(dir < 0 ? 520 : 600, 0.05, 'square', 0.04);
      },
      roll: dir => startRoll(dir),
      // COMBO: la SECUENCIA llega cruda ('lll', 'drul'...) desde dirTap (core/input.js), que ya
      // probo de la mas larga a la mas corta. Aca se resuelve QUE maniobra es.
      // DEVUELVE true si la consumio — el detector lo usa para saber si limpiar el buffer.
      //
      // NINGUNA MANIOBRA SE HACE CON DOS TOQUES. Antes los 16 pares posibles estaban ocupados, o
      // sea que NO existia forma de tocar dos direcciones seguidas sin ejecutar algo — y como las
      // teclas de combo son las de volar, el avion "se manejaba solo": bombear gas (↑↑) lanzaba un
      // yo-yo, corregir el rumbo (←→) lanzaba un S-turn. Con un minimo de tres toques, el vuelo
      // normal ya no produce secuencias completas.
      //
      // En particular: bombear gas da '↑↑↑↑↑' y NINGUNA maniobra usa repeticion vertical, asi que
      // ese caso —el mas molesto— queda descartado por construccion.
      //
      // LAS SECUENCIAS DIBUJAN LA MANIOBRA:
      //   ↓→↑←  la vuelta completa del tonel barril (es una O)
      //   ↑↓↑   el yo-yo alto sube, pica y vuelve a subir
      //   ↓←←   picar y empujar dos veces al mismo lado: el quiebre
      //
      // CADA MANO TIENE SU FAMILIA. Minusculas = stick IZQUIERDO (o flechas), mayusculas = stick
      // DERECHO (o WASD con la mira fija · Q/E · R/F). Lo que ROLA se pide con la mano que rola;
      // lo que ZIGZAGUEA —break turn, S-turn, jink, los yo-yos— se queda donde estaba, en la mano
      // que esquiva. No es decoracion: son las teclas de VOLAR, asi que poner los rolidos en el
      // stick izquierdo era garantizar que salieran solos esquivando.
      //
      // REGLA QUE SOSTIENE TODO: ninguna secuencia puede ser PREFIJO de otra. Si '↓←' disparara
      // algo, el circulo que empieza con '↓←' nunca llegaria al cuarto toque. La coincidencia por
      // sufijo mas largo (core/input.js) resuelve el caso contrario —que una corta sea el FINAL de
      // una larga, como '←←' dentro de '↓←←'— pero los prefijos hay que evitarlos por diseño.
      combo: seq => {
        // EL ARENA VUELA CON LOS CONTROLES DEL PASILLO (30/9): su MEDIA VUELTA sale con el combo del
        // SPLIT-S del pasillo (↑↓↓, el stick que vuela) — que es exactamente eso, una media vuelta:
        // medio tonel y media rizada. El mismo gesto, la misma maniobra, en los dos mundos.
        if (S.state === 'arena') {
          if (seq === 'udd' && arena.active()) { arena.combatTurn(); return true; }
          return false;
        }
        if (S.state !== 'play') return false;
        // LAS ISLAS: la media vuelta y las verticales (systems/islas/islas.js `maniobra`); el resto sigue abajo
        { const r = islas.maniobra(seq, id => damage.fx().moves && avionPuede(id)); if (r !== null) return r; }
        // EL BANCO DEL PICHON: en campaña solo disparan las piruetas APRENDIDAS (el guion las
        // inventa una por una). El tonel clasico no pasa por aca (startRoll) y queda siempre.
        // Fuera de campaña no cambia nada: rige cfg.moves como siempre.
        //
        // La segunda mitad de la regla es MEJORAS DEL PICHON: apagar una pirueta desde el menu la
        // saca del aire aunque la tengas ganada. Las dos viven juntas en moveAllowed().
        // AVERIAS: en el escalon CRITICO no salen piruetas. El avion queda en "lo basico" —
        // volar y disparar— que es exactamente lo que pidio el modelo de daño progresivo.
        if (!damage.fx().moves) return false;
        // EL HERCULES NO HACE PIRUETAS (16/10, el autor): un transporte de 70 toneladas no rola. Desde el 13/11 lo
        // dice el PERFIL de cada avion (data/perfiles.js), maniobra por maniobra — ver `mvOk` y `avionPuede`
        // CON CUALQUIER MANO (autor, 24/10: "en todas las maniobras las flechitas y WASD es lo mismo"): estas
        // se comparan en minusculas, asi que da igual si el toque vino de WASD, de las flechas o del stick
        // que rola, y como se lea la mira. A PROPOSITO fuera de la gramatica de `npm run maniobras` (3-4
        // toques, ninguno bombeable): el tonel son DOS toques y el ascenso repite el de volar.
        //   →→ / ←←          TONEL
        //   ↓→↑← / ↓←↑→      TONEL BARRIL (la O dibujada)
        //   ↑↑↑↑             ASCENSO (contra el techo del radar, ya lo cruza: SOBRE EL RADAR)
        //   ↑↑↑↑ ↑↑          SOBRE EL RADAR: el ascenso, y dos toques mas mientras sube. El ascenso corta
        //                    los toques al salir, asi que llegan como ↑↑ con el ascenso en el aire.
        switch (seq.toLowerCase()) {
          case 'rr': return startRoll(1);
          case 'll': return startRoll(-1);
          case 'drul': return mvOk('barrel') && moves.startMove('barrel', 1);
          case 'dlur': return mvOk('barrel') && moves.startMove('barrel', -1);
          // EL ASCENSOR YA NO ES UN COMBO (autor, 11/11: "cambiala por un mantenido… para no repetir
          // tanta combinacion"). `↑↑↑↑` y su espejo `↓↓↓↓` se fueron: ahora es MIRADA SOSTENIDA y
          // dos toques, y vive en el update del vuelo (buscar MIRA_HOLD). El espejo encima no
          // entraba aca: `↓↓↓↓` en minusculas ES el TERRAIN MASKING (⟳↓↓↓), que se resuelve en el
          // switch de abajo — el gesto nuevo no lo pisa porque un mantenido no es un toque.
          case 'uu':
            // LA SEGUNDA DECISION, que sigue siendo un combo porque son dos toques y no cuatro:
            // cruzar el radar MIENTRAS trepas. Su espejo, `dd`, hunde el descenso hasta la banda.
            if (run.mv !== 'climb' || !mvOk('climbmax')) return false;
            run.mv = null;
            return moves.startMove('climbmax', 1, FLY_TOP);
          case 'dd':
            if (run.mv !== 'dive' || !mvOk('divemax')) return false;
            run.mv = null;
            return moves.startMove('divemax', 1, DIVE_RAS);
        }
        switch (seq) {
          // ---- STICK DERECHO (mayusculas): LAS QUE ROLAN ----
          // Un avion rola con la muñeca, no con el timon, y en el mando la muñeca que rola es la
          // del stick derecho — el mismo que ya hace el giro libre del horizonte. Estaban en el
          // izquierdo por herencia, y ahi competian con esquivar: '←←←' salia solo tratando de
          // pasar entre dos cosas. Ahora el stick izquierdo NO produce ningun rolido.
          // (el TONEL y el TONEL BARRIL se fueron arriba, con cualquier mano)
          // EL TIRABUZON (autor, 24/10): [Q] [S] [E] o [E] [S] [Q] — rolar, picar y rolar al reves. Gira
          // para el lado del primer rolido.
          case 'LdR': return mvOk('spin') && moves.startMove('spin', -1);
          case 'RdL': return mvOk('spin') && moves.startMove('spin', 1);
          // ---- STICK DERECHO: LOS FRENOS (autor, 4/10: "arma una combinacion de teclas para COBRA,
          // DERRAPE y MORTAL"). Tambien salen con [G]/L2 (sola / + arriba / + abajo); esto es el combo.
          // Van sin `mvOk`: son `legado`, controles como el tonel, no poderes que se aprenden.
          //   ↑↓↑  COBRA: levantar la trompa, plantarla y volver a levantar — se planta
          //   ↑↑↓  MORTAL: arriba, arriba (pasa por encima) y abajo (vuelve a nivel)
          // El DERRAPE ya no tiene combo (autor, 24/10): sale solo de sus acordes, ver LOS FRENOS en el update.
          case 'UDU': return avionPuede('cobra') && moves.startMove('cobra', 1);
          case 'UUD': return avionPuede('mortal') && moves.startMove('mortal', 1);
          case 'DDU': return avionPuede('cobrainv') && moves.startMove('cobrainv', 1);   // ↓↓↑  el MORTAL dado vuelta: la COBRA MORTAL INVERTIDA
          // ---- LOS DOS STICKS: EL ASCENSOR ----
          // Mirar hacia donde vas a ir y despues empujar dos veces para alla. Es el unico gesto del
          // juego que usa las dos manos, y por eso es el que mueve el avion de BANDA de altura en
          // vez de hacerle una figura.
          case 'Ddd': return mvOk('mask') && moves.startMove('mask', 1);       // mirar abajo + picar: pegate al piso
          // (el ASCENSO, ⟳↑ ↑↑, paso a ↑↑↑↑ con cualquier mano: ver arriba)
          // SOLO POR ALTURA, y ya no contextuales (24/10, una forma por maniobra): ↑↓↓ es el SPLIT-S
          // alto —abajo no hay donde tirarse— y ↓↑↑ el POP-UP bajo. Antes, en la otra altura, la misma
          // secuencia hacia el TERRAIN MASKING (que es ⟳↓↓↓) y el HIGH YO-YO (que es ↑↓↑).
          // (12/12, el autor: "la pirueta para ir para abajo en picada… G + arriba abajo abajo, esa hace que vaya para abajo"):
          // el SPLIT-S pica de verdad — arriba del radar hasta su borde, debajo hasta la banda del x10 (como el DESCENSO)
          case 'udd': return plane.y > MV_HI && mvOk('splits') && moves.startMove('splits', 1, plane.y > RADAR_ALT + CLIMB_NEAR ? RADAR_ALT : DIVE_RAS);
          case 'duu': return plane.y < MV_LO && mvOk('popup') && moves.startMove('popup', 1);
          case 'dud': return mvOk('loyo') && moves.startMove('loyo', 1);       // ↓↑↓  pica, sube, pica
          case 'udu': return mvOk('hiyo') && moves.startMove('hiyo', 1);       // ↑↓↑  sube, pica, sube
          case 'udl': return mvOk('salto') && moves.startMove('salto', -1);    // ↑↓←  SALTO DE OLA, cayendo a la izquierda
          case 'udr': return mvOk('salto') && moves.startMove('salto', 1);     // ↑↓→  …y a la derecha
          case 'dll': return mvOk('breakt') && moves.startMove('breakt', -1);  // ↓←←  picar y empujar al lado
          case 'drr': return mvOk('breakt') && moves.startMove('breakt', 1);
          case 'lrl': return mvOk('sturn') && moves.startMove('sturn', -1);    // ←→←  el barrido en S
          case 'rlr': return mvOk('sturn') && moves.startMove('sturn', 1);
          case 'ulr': return mvOk('jink') && moves.startMove('jink', -1);      // ↑←→  sacudida erratica
          case 'url': return mvOk('jink') && moves.startMove('jink', 1);
        }
        return false;
      },
      launchMissile: () => { if (!tutVeda('secundaria')) tryLaunchMissile(); },
      // EL PULSO: los toques de la prueba. Son los MISMOS tokens del detector de combos, asi que
      // el examen se teclea con el vocabulario que el pasillo enseño (plan §2, regla 1).
      pulsoTap: tok => { if (S.state === 'pulso') pulso.tap(tok); },
      pulsoSoloFlechas: () => pulso.soloFlechas(),
      // VIRAJE DE COMBATE: solo existe en el ARENA. En el pasillo la media vuelta no significa
      // nada (es un scroll lateral: no hay para donde darse vuelta), asi que la tecla no hace nada.
      combatTurn: () => { if (S.state === 'arena' && arena.active()) arena.combatTurn(); },
      // REPARTO DE ENERGIA: tambien solo del ARENA. En el pasillo no hay nada que repartir —
      // el turbo sale del combustible y el cañon no calienta distinto segun donde mires.
      cyclePip: () => { if (S.state === 'arena' && arena.active()) arena.cyclePip(); },
      // EL ZOOM DE LA VISTA DE ARRIBA de las islas (systems/islas/camara.js ZOOMS): tres niveles
      zoomCam: dir => {
        if (!islas.enPasillo() || !islas.vistaArriba()) return;
        const z = islas.zoom(dir);
        beep(700 - z * 120, 0.05, 'square', 0.04);
        // (uno solo: el anterior se va, no se apilan)
        carteles.vivos = carteles.vivos.filter(c => !/^ZOOM /.test(c.txt));
        cartel('ZOOM ' + (3 - z) + '/3', P.accent);
      },
      cycleCamera: () => {
        // en el ARENA la misma tecla conmuta cabina ↔ tercera persona (decision del prompt:
        // toggle EN VIVO, no una opcion de menu)
        if (S.state === 'arena') { arena.toggleView(); return; }
        if (S.state === 'pasada') { pasada.toggleView(); return; }
        // EN EL PASILLO, la PRIMERA PERSONA (core/cabina.js, espiga F0 del 14/10): tercera ↔ cabina
        // EN LAS ISLAS, las tres vistas de Dusk Patrol (arriba, atras y la cabina del pasillo)
        if (islas.enPasillo()) {
          const v = islas.cambiarVista();
          beep(520 + v * 120, 0.05, 'square', 0.04);
          cartel(T(['camArriba', 'camAtras', 'camCabina'][v]), P.accent);
          return;
        }
        if (S.state === 'play' || S.state === 'takeoff') {
          // FUERA DE PROD POR AHORA (17/11, el autor: "le falta pulir"): la tecla avisa que viene
          if (!DEV && !FULL) { beep(440, 0.05, 'square', 0.04); cartel(T('cabinaProx'), P.dim); return; }
          cabina.on = !cabina.on;
          beep(cabina.on ? 660 : 440, 0.05, 'square', 0.04);
          cartel(T(cabina.on ? 'camCabina' : 'camTercera'), P.accent);
          return;
        }
        camMode = (camMode + 1) % CAM_ZOOMS.length;
        beep(440 + camMode * 120, 0.05, 'square', 0.04);
        if (S.state === 'play' || S.state === 'takeoff') cartel(camMode ? 'CAM ' + CAM_ZOOMS[camMode] + '×' : 'CAM 1×', P.accent);
      },
      // música: tecla 1 / L3 = anterior, tecla 2 / R3 = siguiente. Solo en los modos donde el
      // reproductor está activo — el motor ignora el cambio en historia/lobby.
      // (con la MUSICA EN CAPAS puesta, N y M cambian de pista en capas — para comparar volando)
      trackPrev: () => { if (capasPista) otraPistaCapas(-1); else if (canPickMusic()) prevTrack(); },
      trackNext: () => { if (S.state === 'options' && musicaOn()) { temaMenuPaso(1); beep(520, 0.05, 'square', 0.04); return; } if (capasPista) otraPistaCapas(1); else if (canPickMusic()) nextTrack(); },
      // [M] = EL MAPA (21/11): en vuelo con mapa (las islas) abre la pausa directo en el mapa; con el mapa abierto, cierra
      mapaTecla: () => {
        if (paused && pauseView === 'mapa') { paused = false; pauseView = 'menu'; beep(400, 0.06, 'square', 0.05); return; }
        if (S.state !== 'play' || paused || dlgPausa || !mapaVale()) return;
        paused = true; pauseSel = 0; pauseView = 'mapa'; mapaCur = null; pauseMsgT = -9;
        engineOff(); beep(600, 0.06, 'square', 0.05);
      },
      // MOMENTUM (tecla 4): LANZA el especial si la barra esta llena, SOLO en el pasillo
      // jugable. El feedback va aca (no en systems/tempo.js) por la misma regla que aimChanged:
      // el sistema devuelve la señal y el orquestador pone beep + popup — barra incompleta,
      // un beep grave y nada mas.
      cambioPiloto: () => pedirCambio(),
      tempoToggle: () => {
        if (S.state !== 'play' || cfg.devcam || (cfg.poderes === false && !cfg.momentum) || tutVeda('momentum')) return;   // (1/12: `cfg.momentum` lo prende solo)
        // con el MOMENTUM OBLIGADO de la suelta corriendo, el tuyo no se suma (8/10: se multiplicaban
        // las dos camaras lentas)
        if (blancoSys.lento()) { beep(140, 0.09, 'square', 0.05); return; }
        if (!tempo.active() && tempo.meterVal() >= 1 && !alcanza('momentum')) return;   // USAR CUESTA (16/10)
        const r = tempo.toggle(nivelMomentum());
        if (r === 'empty') { beep(140, 0.09, 'square', 0.05); return; }
        // el SEGUNDO NIVEL (21/11): mas lento todavia, con lo que queda de barra
        // (29/11, el autor: "MOMENTUM NIVEL 1 y NIVEL 2: marcarlo mas grande, como ESCAPA o RASANTE"): cada nivel cruza la
        // pantalla en el rotulo grande, en el amarillo del momentum
        if (r === 'on' || r === 'mas') { momT0 = performance.now(); momNivel = r === 'mas' ? 2 : 1; }
        // (5/12, el autor: "el cartel cuadrado de concentracion maxima es INNECESARIO si el texto gigante ya aparecio… y con
        // todos los que muestren el texto GRANDE"): CONCENTRACION y CONCENTRACION MAXIMA ya cruzan en grande — sin cartel.
        // El TIEMPO REAL de la salida no tiene rotulo grande: ese sigue en el cartel
        if (r === 'mas') { sfxOne('momSlow'); beep(250, 0.09, 'square', 0.05, -120); return; }
        if (r === 'on') { cobrar('momentum'); sfxOne('momSlow'); }
        beep(r === 'on' ? 330 : 520, 0.09, 'square', 0.05, r === 'on' ? -160 : 160);   // slide abajo = el tiempo cae
        if (r !== 'on') cartel(T('tempoOff'), P.accent);
      },
      // [3]: el poder del modo, como la cruceta ↑ — la CHANCHA en el pasillo, el REPARTO DE ENERGIA
      // en el arena (el 3D vuela con los controles del pasillo, 30/9: la energia dejo la [G])
      chanchaCall: () => { if (S.state === 'arena') { if (arena.active()) arena.cyclePip(); return; } if (!tutVeda('chancha')) pedirChancha(); },
      soltarTanques: () => { if (!tutVeda('secundaria')) soltarTanquesAccion(); },
      chapitas: () => { if (!tutVeda('chafitas')) chapitasAccion(); },
      secundaria: () => run.secundaria,
      elegirSecundaria: n => { if (SECUNDARIOS[n - 1] && !tutVeda('secundaria')) elegirSecundaria(SECUNDARIOS[n - 1]); },
      secundariaPaso: dir => { if (!tutVeda('secundaria')) secundariaPaso(dir); },
      ruedaSec: (on, x, y, cancela) => { if (!on || !tutVeda('secundaria')) ruedaSec(on, x, y, cancela); },
      /** EL PODER RASANTE (tecla 6). Funcion con nombre y no cuerpo de la accion, por el mismo
       *  motivo que `pedirChancha`: la sonda del fixture tiene que apretar EXACTAMENTE lo que
       *  aprieta el jugador. Si llamara a `rasante.toggle()` por su cuenta se saltearia los gates
       *  que viven aca —el estado del juego y el modo— y probaria media mecanica. */
      rasanteToggle: () => lanzarRasante(),
      // LA EYECCION DEL JOYSTICK (solo en las islas, que es donde hay eyeccion a pedido, y cayendo sin nafta)
      // (9/12, el autor: "IZQUIERDA = PREPARAR EYECCION, ARRIBA = EYECTAR; si en 5 s no se eyecta se apaga; apretar
      // PREPARAR de nuevo la cancela"): ◄ arma / desarma, ▲ eyecta. Antes era ◄ dos veces
      eyeccionPad: () => {
        if (S.state !== 'play' || !(islas.enPasillo() || secoAhora())) return;   // (y cayendo sin nafta, en todos los modos)
        if (eyecArmT > 0) { eyecArmT = 0; beep(260, 0.08, 'square', 0.05); return; }   // (cancelada)
        eyecArmT = EYEC_ARMA_S; beep(520, 0.08, 'square', 0.05);   // (la alarma sale del recuadro del piloto: hud.js)
      },
      // (9/12) para el mando: en la carga del RASANTE el toque es ▲ o ✕, y ▲ eyecta si la eyeccion esta preparada
      aguActivo: () => aguActivo(),
      eyecArmada: () => eyecArmT > 0,
      eyectarPad: () => {
        if (S.state !== 'play' || !(eyecArmT > 0)) return false;
        eyecArmT = 0; eyecPadYa = true; return true;
      },
      // EL PACK DE SEÑALES [6..0] (data/senales.js): el gesto arranca para el lado al que estas
      // doblando (A/D; derecho, a la derecha) y lo mueve el paso de update(), al lado del horizonte.
      // Una a la vez: la que esta en curso termina antes de que entre otra.
      senal: tecla => {
        const sn = SENALES.find(x => x.tecla === tecla);
        if (!sn || S.state !== 'play' || cfg.devcam || run.senalT > 0) return;
        const lado = inp.l && !inp.r ? -1 : inp.r && !inp.l ? 1 : 0;
        // LA SEÑA CON SENTIDO (`lado` en data/senales.js) es tecla + direccion: si ya venis
        // doblando sale para ese lado; si no, queda ARMADA hasta que toques A/D (update()).
        if (sn.lado && !lado) { senalArmada = { sn, t: 0 }; return; }
        lanzarSenal(sn, lado || 1);
      },
      // EL PODER DEL RECURSO, uno por mundo: en el ARENA reparte energia, en el PASILLO llama a LA
      // CHANCHA. Comparten UN boton del mando (cruceta ARRIBA) porque son la misma pregunta
      // —administrar lo que te queda— y no coexisten nunca. El teclado los tiene separados ([G] y
      // [5]) porque ahi no falta espacio; lo que importa es que ninguna accion sea de un solo
      // aparato. Se despacha ACA y no en input.js: input no sabe de modos, y llamar a los dos a
      // ciegas hacia que pedir energia en el arena disparara la radio de la Chancha.
      modePower: () => {
        if (S.state === 'arena') { if (arena.active()) arena.cyclePip(); return; }
        if (S.state === 'play' && !tutVeda('chancha')) pedirChancha();   // (5/12: la veda tambien en el boton del mando)
      },
      /** EL TREN [T] — la tercera de las cuatro medidas del aterrizaje (§4).
       *
       *  Solo en la aproximacion: en el pasillo el tren no existe como decision (se recoge solo al
       *  despegar) y darle una tecla ahi seria ofrecer un boton que no hace nada el 95% del vuelo.
       *  `landGearT` anota CUANDO se mando por primera vez, que es lo que despues se califica —
       *  sacarlo encima de la pista cuenta como no haberlo sacado. */
      // EL RADAR PROPIO [Y] (15/10): prender y apagar el de busqueda. Solo en vuelo y en los aviones que lo llevan
      radarToggle: () => {
        if (S.state !== 'play') return;
        radarSuelto = false;
        // (se SOSTIENE desde el 23/11: apretar prende y soltar apaga — radarSoltar). (7/12) Prendido, otro toque le SUMA
        // un TOQUE_S: cinco toques valen lo mismo que cinco segundos apretado (data/radar_propio.js)
        if (radarP.on) { radarHasta = Math.max(radarHasta, run.t) + RADAR_PROPIO.TOQUE_S; return; }
        if (radarP.tiene && !radarP.on && !alcanza('radar')) return;   // USAR CUESTA (16/10)
        const r = radarSys.toggle();
        if (r === 'on') { cobrar('radar'); radarHasta = run.t + RADAR_PROPIO.TOQUE_S; }
        // (16/10: prender suena el radar AZUL; sin samples, el bip de siempre. Apagar corta el azul y la
        // deteccion si estaban sonando)
        // (26/11, el autor: "necesitar cada vez menos los mensajes de texto en medio de la pantalla"): RADAR PRENDIDO ya no es
        // cartel — sale de atras del reloj del radar y se queda mientras este prendido (render/hud.js drawAvisosCaja)
        if (r === 'on') { radarP.fallo = false; if (!sfxOne('radarAzul')) beep(980, 0.07, 'sine', 0.05, 200); }
        else if (r === 'off') { sfxStop('radarAzul', 0.3); sfxStop('radarDetecta', 0.2); beep(520, 0.06, 'sine', 0.04, -150); }
        else if (r === 'vacio') { beep(180, 0.08, 'square', 0.04); hud.avisoCaja('radarP', T('radar_sin'), P.dim, 2); }
      },
      // EL RADAR SE SOSTIENE (23/11): soltar la tecla lo apaga (prendido, la misma tecla lo prende: radarToggle)
      radarSoltar: () => {
        radarSuelto = true;
        if (radarP.on && run.t >= radarHasta) apagarRadar();   // (antes de cumplir lo de los toques lo apaga el cuadro: pasoRadarToque)
      },
      gearToggle: () => {
        if (S.state !== 'landing') return;
        landDown = !landDown;
        if (landDown && landGearT < 0) landGearT = landT;
        beep(landDown ? 330 : 260, 0.1, 'square', 0.05);
        cartel(T(landDown ? 'land_gear_down' : 'land_gear_up'), P.dim);
      },
      // MIRA fija/movil: la alterna CAPS LOCK (teclado) y tambien la fila de OPCIONES. El aviso
      // en pantalla es el mismo por las dos vias — si no, tocar la tecla no daba ninguna señal.
      aimChanged: free => {
        // (23/11, el autor: "el aviso de mira libre es al pedo, quitar": ni cartel ni pitido — la mira misma ya lo muestra)
        try { localStorage.setItem('rasante_mira_modo', cfg.aim); } catch (e) { }
      },
      // △ del mando: DESACTIVADO (pedido del autor, 14/9/2026). Daba vuelta el eje Y de TODO el
      // juego —teclado y stick, los cuatro modos— con un solo boton y sin confirmacion, asi que un
      // dedo perdido dejaba el avion invertido para siempre sin que nadie supiera por que. Es
      // exactamente como se rompio EL PULSO: el eje quedo dado vuelta desde el mando y la prueba
      // pasaba a pedir la tecla contraria a la flecha que mostraba.
      //
      // La perilla NO se borro: sigue en OPCIONES (fila `optInvY`), que es donde se elige a
      // proposito. Lo que se fue es el atajo que la cambiaba sin querer.
      throttleInvert: () => { },
    }));


    // LAS NUBES DEL CIELO: desde el 21/11 en render/nubes_cielo.js (eran racimos de circulos: "parecen globos")
    const isles = Array.from({ length: 4 }, (_, i) => ({ x: i * 90 + Math.random() * 50, w: 40 + Math.random() * 70, h: 5 + Math.random() * 10, seed: (Math.random() * 9999) | 0 }));

    // ---------- FONDOS por clima (assets/world/terrain_back) ----------
    // Cada imagen se ancla por su fila de HORIZONTE: esa linea cae en HOR, y todo lo que la imagen
    // tenga por debajo queda tapado por el mar/terreno que el juego dibuja despues. Reemplazan al
    // degrade+sol procedurales en 2D y en el telon 3D. Vaciar TBACK en el build web
    // (build_web.py) → vuelve el cielo procedural (pesan ~5 MB cada una).
    //
    // `hor` ES POR IMAGEN y no una constante global como antes. Era 0.72 para todas porque las
    // cinco primeras son 2752x1536 del mismo lote; las nuevas no comparten ni proporcion ni
    // encuadre, y forzarlas a 0.72 les mostraba SU PROPIO MAR por encima del horizonte del juego
    // —dos lineas de agua a distinta altura— o les cortaba el sol fuera de cuadro.
    //
    // COMO SE ELIGE `hor`. En pantalla se ve la franja de imagen [hor - 0.28, hor] (sale de
    // HOR / dh con dw = W+140). Asi que tiene que cumplir dos cosas:
    //   1. hor >= la linea de agua propia de la imagen → su mar queda debajo, escondido.
    //   2. hor - 0.28 <= el sol / la luna → el astro entra en cuadro.
    // Los numeros de abajo salieron de medir cada archivo, no de tantear.
    const TBACK = '../assets/world/terrain_back/';
    //
    // `sol` ES DONDE ESTA EL ASTRO dentro de la imagen (fraccion x/y) y `col` su color. Lo usa la
    // AUREOLA del poder rasante (render/aureola.js): el destello tiene que NACER del sol, y como el
    // sol viene dibujado adentro de la foto, cada cielo lo tiene en otro lado.
    //
    // COMO SE MIDIERON, para poder repetirlo al agregar un fondo: se rasteriza SOLO la franja
    // visible [hor-0.28, hor] y se busca el pico de luminancia x CALIDEZ (R-B). La calidez es lo
    // que hace falta — con luminancia sola, las nubes blancas de `day_sun` se llevaban el centroide
    // y la marca caia AL LADO del sol. Despues, centroide de lo que pasa el 55% del pico y solo en
    // un radio del 12% alrededor de el, para que un segundo foco no arrastre el promedio.
    //
    // TRES CIELOS NO TIENEN `sol`, Y ES A PROPOSITO: el nublado lo tiene tapado, la noche muestra
    // auroras y la tormenta, relampagos. El mismo pico los delata solo (0.04-0.10 contra 0.39-0.61
    // de los que si tienen astro). Un destello sin astro del cual salir es una mancha en el vidrio.
    // EL TELON SE CORRE MENOS (25/11, el autor: "el fondo se mueve mucho cuando te moves vos, reducir el paralaje"): era 0,8 de
    // lo que se corre la camara; las sierras y las nubes bajaron en la misma proporcion (render/sierras.js, nubes_cielo.js)
    const FONDO_PAR = 0.5;
    const TBACK_MAP = {
      dusk:    { f: 'sunrise.png',      hor: 0.72, sol: { x: 0.485, y: 0.518 }, col: '255,178,96' },
      // (25/11, el autor: "NOCHE CON LUNA GRANDE, USARLA"): la noche lleva la luna llena entre nubes, como la de LUNA
      // (night.png —auroras, la luna en cuarto fuera de cuadro— queda sin usar)
      night:   { f: 'night_2.jpeg',     hor: 0.62, sol: { x: 0.504, y: 0.505 }, col: '188,214,255' },
      // (25/11: decia 'night_storm.jpg', que NO EXISTE — la tormenta salia sin telon y en su lugar quedaba un cuadrado
      // gris sobre el horizonte. El .jpeg es el que no trae los rayos pintados: los rayos los pone el juego)
      storm:   { f: 'night_storm.jpeg', hor: 0.72 },   // nubarrones, sin astro
      clear:   { f: 'day_argentday.png', hor: 0.72, sol: { x: 0.498, y: 0.484 }, col: '255,236,180' },
      cloudy:  { f: 'day_cloudy.png',   hor: 0.72 },   // dia nublado (desembarco): el sol esta tapado
      // --- los tres marinos nuevos: otra proporcion (menos altos) y el astro mas arriba ---
      sun:     { f: 'day_sun.png',      hor: 0.37, sol: { x: 0.499, y: 0.145 }, col: '255,232,168' },
      moon:    { f: 'night_2.jpeg',     hor: 0.62, sol: { x: 0.504, y: 0.505 }, col: '188,214,255' },
      dawn:    { f: 'sunrise_2.jpeg',   hor: 0.46, sol: { x: 0.488, y: 0.389 }, col: '255,166,92' },
    };
    const tbackImgs = {};
    // EL SOL EN PANTALLA, recalculado cada cuadro donde se ancla el telon y leido mas abajo por la
    // AUREOLA. Vive ACA —al nivel del telon y no adentro del dibujo— porque el que lo calcula y el
    // que lo usa estan en bloques distintos del cuadro, y ademas lo lee la sonda __auradbg.
    let solPant = null;
    /** La entrada del cielo actual, o null. La usan tbackImg() y el anclado del dibujo. */
    function tbackEntry() { return TBACK ? TBACK_MAP[cfg.sky] || null : null; }
    function tbackImg() {
      const e = tbackEntry(); if (!e) return null;
      let im = tbackImgs[e.f];
      if (!im) {
        im = tbackImgs[e.f] = new Image();
        im.src = TBACK + e.f;
        im.onload = () => { world3D.invalidatePalette(); };   // el telon 3D se repinta al cargar
      }
      return (im.complete && im.naturalWidth) ? im : null;
    }
    /** Pide por adelantado el telon de `sky` (el FRENTE DE TORMENTA cambia el cielo a mitad de vuelo). */
    function precargarCielo(sky) {
      const e = TBACK ? TBACK_MAP[sky] : null;
      if (!e || tbackImgs[e.f]) return;
      const im = tbackImgs[e.f] = new Image();
      im.src = TBACK + e.f;
      im.onload = () => { world3D.invalidatePalette(); };
    }
    /** Fila del horizonte de la imagen activa (0..1). Si no hay imagen no se usa. */
    const MARGEN_TELON = 400;   // px de cielo por fuera del telon: con el mundo girado la esquina de la pantalla llega lejos
    function tbackHor() { const e = tbackEntry(); return e ? e.hor : 0.72; }


    // ---------- MOMENTUM: asalto final a la barcaza ----------
    // Al acercarse al objetivo el tiempo se ralentiza y se abre un minijuego de punteria:
    // mantener la mira sobre las zonas criticas (que se mueven con el barco) disparando hasta
    // destruirlas, en varias PASADAS a distinta distancia. La ultima pasada (puente) destruye
    // la barcaza y termina el nivel. Si se acaba el tiempo de una pasada, la defensa te derriba.
    // `at`: fraccion de objectiveDist donde arranca la pasada · `scale`: tamano del barco en pantalla
    // `u`: posicion de la zona a lo largo del barco (-1..1) · `v`: altura sobre cubierta (en bloques)
    // `w`: ancho (fraccion del largo) · `h`: alto (en bloques) · `maxHp`: dificultad de la zona

    // geometria del barco en pantalla (se mueve: balanceo + cabeceo → las zonas se mueven con el)
    // APROXIMACION LENTA: dentro de la pasada el barco crece de 0.82× a 0.98× de su escala
    // (deriva lentisima hacia el blanco); entre pasadas el crecimiento lo continua drawApproachBarge.



    // objetivo cumplido → RECUENTO. Congela aca las estadisticas de la mision: entre niveles de
    // campaña se llama reset(), que las borraria.
    function finishObjective() {
      if (chillDef()) return;   // (VIENTOS DEL ATLANTICO no tiene objetivo al final, 4/12: se vuela hasta salir desde la PAUSA)
      // EL BUQUE DEJA DE SER EL FINAL (PLAN_MISION_CINCO_FASES §11). Si la mision declara una fase
      // MAS ALLA del objetivo, el climax no cierra nada: devuelve al pasillo, y lo que sigue es la
      // VUELTA — el pasillo de siempre, con las voces de vuelta y sin bombas.
      //
      // VA EN EL EMBUDO y no en cada climax: los cinco caminos que terminaban una mision pasaban
      // por aca, asi que esta es la unica linea del juego que hay que cambiar para que el regreso
      // exista. El `!run.climaxHecho` lo hace idempotente — si algo volviera a llamar, cierra.
      if (gameMode === 'cycle' && suelto()) { siguienteBlanco(); return; }
      if (!run.climaxHecho && fases.hayVuelta()) { volverDelBlanco(); return; }
      // EL TUTORIAL no tiene recuento: la etapa se tilda y se vuelve a su menu. Si termino ATERRIZANDO (la
      // etapa 3), el avion rueda y el tutorial dice lo ultimo antes (ver el bloque del aterrizaje)
      if (libro && libro.tut) {
        if (S.state === 'landing' && tutSys.activo()) { tutAterrizo = true; return; }
        freezeRun(); engineOff(); irAlEpilogo(); return;
      }
      albumMisionCumplida();   // (el ALBUM, 22/11: el avion, la salida y su buque)
      rankingFin();            // (el RANKING de Steam, 30/11)
      freezeRun();
      setState('results'); levelT = 0; resT = 0; resRow = 0;
      beep(700, 0.15, 'square', 0.06, 1000);
      engineOff();
    }
    /** CICLO DE MUERTE (16/10): el blanco cayo y ya hay otro. Sin recuento ni briefing: otro buque al
     *  azar, otro mundo al azar, y el pasillo sigue EN VUELO. Lo que se lleva la corrida: el puntaje, las
     *  vidas, las estrellas y los km (la rampa los cuenta todos). */
    /** EL ESCAPE (3/12): la presion al salir de un buque (ALTO), hasta donde baja (BAJO) y en que parte del tramo (HASTA);
     *  N: cuantos de la escolta salen a buscarte apenas lo dejas atras, dispersos (spawn.js `sembrarEscape`). */
    const ESCAPE_CICLO = { ALTO: 1.35, BAJO: 0.6, HASTA: 0.35, N: [3, 5] };
    /** EL RITMO DEL CICLO (9/12): la parte calma del tramo (fraccion del camino al buque) y su presion. */
    const CICLO_RITMO = { CHILL: 0.3, OLA_CHILL: 0.15, OBST: 0.45, OBST_TECHO: 0.9, RALEAR: { balloon: 0.2, helo: 0.45, mast: 0.5 } };   // (RALEAR: la fraccion que queda de cada tipo)
    let cicloFase = null;   // 'chill' | 'radar': para el cartel al cambiar
    function siguienteBlanco(errado = false) {
      const lleva = { score: run.score, lives: run.lives, squad: run.squad, est: run.estrellas,
        km: kmPrevios + Math.max(0, run.dist) / 1000, gratis: run.chanchaGratis || 0,
        // …y la ESCUADRILLA como esta: sus fallas, quien va en la fila y quien esta en la base (PLAN_FALLAS)
        fallas: run.fallasFlota, orden: (run.orden || []).slice(), base: run.enBase };
      const start = startCiclo !== null ? startCiclo : cfg.start;
      climaLleva = { sky: cfg.sky, water: cfg.water, terrain: cfg.terrain, rain: cfg.rain, fog: cfg.fog, wind: cfg.wind };
      randomMission();
      encadena = true; reset(); setRunObjective(true); encadena = false;
      run.chanchaGratis = lleva.gratis;
      run.escapeCiclo = true; cicloFase = null;   // (9/12: sin sembrar el escape — ya se jugo; el tramo arranca calmo)
      // LAS CARTAS DEL CICLO (9/12, el autor: "las cartas deben otorgarse luego de sobrevivir al primer barco"): una por buque
      // que se deja atras CON VIDA (acertado o errado: se llega aca por el fin del escape); morir en la pasada no paga
      if (!errado) bancoPend++;
      if (errado) caza.despejar();   // (al errar, los Harriers que te seguian pasaron el buque con vos: no siguen)
      startCiclo = start; cfg.start = 'air'; resetPlane();
      // EL ESCAPE: del objetivo vencido se sale con la alarma alta, y baja a medida que te escondes
      run.score = lleva.score; run.lives = lleva.lives; run.squad = lleva.squad;
      run.estrellas = lleva.est;   // (28/11: el ESCAPÁ ya se jugo antes —se llega sin estrellas—; antes se arrancaba con 3)
      if (lleva.orden.length === run.lives) run.orden = lleva.orden;
      run.enBase = lleva.base; run.fallasFlota = lleva.fallas;
      tirarFlota(); esquirlasVistas = run.esquirlas || 0;   // salida nueva: cada uno tira de nuevo (suma)
      kmPrevios = lleva.km;
      setState(afterBrief());   // (9/12: sin fundido desde negro — el negro es solo el fin de la partida)
      beep(700, 0.15, 'square', 0.06, 1000);
      cartel(T(errado ? 'cicloErrado' : 'cicloBlanco'), errado ? '#c9ced3' : P.accent, nombreObjetivo());
    }
    /** LLEGASTE A CASA: arranca la aproximacion final (PLAN_MISION_CINCO_FASES §4).
     *
     *  EL MUNDO VUELVE A LA BASE, y esa es la decision de diseño del item. El terreno del juego
     *  tiene UNA costa (`cfg.coast`): la tierra es lo que queda por DEBAJO de esa z, o sea que
     *  hay base cerca y mar lejos — la geometria del despegue. "Mar cerca y pista lejos" no se
     *  puede expresar sin una segunda costa, que seria reescribir el raster del mundo entero.
     *  Asi que el regreso no dibuja una pista acercandose desde el horizonte: te DEJA sobre tu
     *  base, en corta final, y lo que se juega son los ultimos novecientos metros. Se gana todo el
     *  render del puerto —la turba, los estilos de pista, las balizas, la meseta— sin una linea
     *  nueva, y se pierde el plano de la pista creciendo a lo lejos. Es el intercambio honesto:
     *  la MECANICA de las cuatro medidas entera, la pelicula de la aproximacion no.
     *
     *  El tren entra RECOGIDO a proposito: sacarlo es la tercera de las cuatro medidas. */
    function iniciarAterrizaje() {
      landT = 0; landDown = false; landGearT = -1;
      run.dist = -LAND_APPROACH_M;
      plane.y = LAND_ALT0; plane.vy = 0;
      run.gear = 0;
      clearWorld({ keepFx: true });
      setState('landing'); fadeT = 0.55;
      // sin popup de "CORTA FINAL": el encabezado del HUD ya lo dice y queda puesto todo el rato.
      // Con los dos, el titulo salia escrito dos veces, uno encima del otro.
      beep(700, 0.1, 'square', 0.05);
    }
    /** LAS RUEDAS TOCARON: se cobran las cuatro medidas y recien ahi cierra la mision.
     *
     *  NINGUNA DE LAS CUATRO PUEDE MATARTE, y no es una concesion: es la mitigacion que el propio
     *  plan escribe en §8 ("si frustra, arruina la misión ganada"). Volviste — lo que se decide
     *  aca es con que cara. Un aterrizaje roto cuesta chapa y puntaje, y la mision se completa
     *  igual, que es la unica forma de que el cierre no se lea como un peaje.
     *
     *  Se guarda el desglose en `stats.land` para que el RECUENTO pueda mostrar las cuatro por
     *  separado: "llegaste mal" no enseña nada, "llegaste rapido y sin tren" si. */
    function calificarAterrizaje() {
      const spd = run.spd, vy = plane.vy, gear = run.gear;
      // ACTITUD: el cabeceo real del avion al tocar. De trompa te clavas; con la nariz arriba la
      // pata de cola entra primero, que es como se hace.
      const pitch = plane.vy / 22;
      const bien = {
        spd: spd >= LAND_SPD_OK[0] && spd <= LAND_SPD_OK[1],
        vy: vy >= LAND_VY_SUAVE,
        gear: gear >= 0.999 && landGearT >= 0 && landT - landGearT >= LAND_GEAR_MIN_T,
        pitch: pitch >= LAND_PITCH_OK,
      };
      // el cobro es PROPORCIONAL a lo lejos que quedaste, no un interruptor: pasarte por poco de
      // la ventana de velocidad no puede costar lo mismo que llegar al doble.
      const fuera = (v, lo, hi) => v < lo ? (lo - v) / lo : v > hi ? (v - hi) / hi : 0;
      const exceso = {
        spd: Math.min(1, fuera(spd, LAND_SPD_MIN, LAND_SPD_MAX) * 2.2),
        vy: Math.min(1, Math.max(0, (LAND_VY_SUAVE - vy) / (LAND_VY_SUAVE - LAND_VY_DURO))),
        gear: bien.gear ? 0 : (gear >= 0.999 ? 0.4 : 1),
        pitch: Math.min(1, Math.max(0, (LAND_PITCH_OK - pitch) * 3)),
      };
      let chapa = 0, n = 0;
      for (const k of ['spd', 'vy', 'gear', 'pitch']) { chapa += LAND_COSTO_CHAPA[k] * exceso[k]; if (bien[k]) n++; }
      run.integ = Math.max(1, run.integ - chapa);   // NUNCA a 0: el avion llego, aunque llegue roto
      stats.land = { n, bien, spd: Math.round(spd), vy: +vy.toFixed(1), gear: +gear.toFixed(2), chapa: Math.round(chapa) };
      stats.landPts = Math.round(LAND_PTS * (n / 4));
      // el golpe se SIENTE proporcional a lo mal que entro: una toma de manual casi no sacude.
      run.shake = Math.min(8, run.shake + 1 + exceso.vy * 6);
      if (n === 4) { sfxOne('lv1'); beep(880, 0.16, 'square', 0.06, 1200); }
      else { boom(0.05 + exceso.vy * 0.1, false); beep(220, 0.18, 'sawtooth', 0.05, 110); }
      cartel(T(n === 4 ? 'land_perfecto' : n >= 2 ? 'land_ok' : 'land_mal'), n >= 2 ? P.accent : P.warn);
      engineOff();
      // …y recien ahora el recuento. La pantalla de resultado aparece DESPUES de aterrizar, que es
      // el pedido literal del §8: sin esto la mision se sentia ganada en el buque y la vuelta
      // entera quedaba de epilogo.
      finishObjective();
    }
    /** SALIR DEL BLANCO HACIA LA VUELTA: el climax termino y todavia hay que volver a casa.
     *
     *  No hay cartel ni pantalla, y es a proposito: el §11 pide que el cambio de mitad se sienta
     *  en las manos y en el sonido —vuelven las voces, vuelve la siembra— y no que lo anuncie un
     *  rotulo. Lo unico que se ve es el mismo fundido corto de 0.55 s que ya usa el cruce de ida,
     *  porque tambien aca cambia la camara (el climax mira de frente, el pasillo de costado). */
    /** LA EYECCION (PLAN_VUELTA_REAL V6): el ultimo avion se quedo sin combustible. Automatica —el
     *  jugador no hace nada (25/9)—: sale el paracaidas y la mision se pierde. Lo que cambia es si
     *  el piloto vuelve: lo deciden los km a la costa propia o a la Gran Malvina. Mas lejos, el
     *  agua del Atlantico Sur a 2-5 °C. Sin ruta se mide contra la fraccion del camino a casa. */
    const sinMuerteAhora = () => (gameMode === 'campaign' || gameMode === 'cycle') && !!curMission() && !!curMission().sinMuerte;
    // LA EYECCION EN LAS ISLAS ES UNA CAIDA (23/11, el autor: "cuando se eyecta, el avion debe seguir sin nafta cayendo y
    // debe salir el piloto. Si tenia que explotar por una colision que lo haga, pero recien acabo de eyectarme y no solo
    // no eyecto sino que exploto el avion"): sale el piloto, el motor se apaga, y el avion sigue cayendo hasta que toca
    // algo — RECIEN AHI revienta y se cobra la eyeccion (`eyectoPend`, en onDeath): el relevo o el final.
    function eyectar(enTierra, aPedido) {
      if (eyectoPend) return;   // (ya salto: el avion vacio no tiene a quien eyectar)
      albumDescubrir('eyeccion');   // (el ALBUM, 22/11)
      let rescate;
      if (islas.enPasillo()) rescate = !!enTierra;   // (LAS ISLAS: sobre tierra caes entre los tuyos; en el agua, no)
      else if (rutaSys.hay()) {
        const d = rutaSys.dato(), pos = rutaSys.pos();
        const aCosta = pos <= d.blancoKm ? pos : 2 * d.blancoKm - pos;   // ida: lo volado; vuelta: lo que falta
        const aIsla = Math.abs(pos - d.blancoKm);
        rescate = aCosta <= EYEC_KM_CASA || aIsla <= EYEC_KM_ISLA;
      } else {
        const fin = fases.finVuelta() || objectiveDist;
        rescate = fin > 0 && (run.dist / fin > 0.85 || run.dist / fin < 0.15);
      }
      beep(900, 0.08, 'square', 0.05, -300); boom(0.06, true);
      run.eyecArma = 0;
      if (islas.enPasillo()) {
        // el piloto sale (la pieza del paracaidas, como abajo) y el avion queda cayendo, vacio y sin motor
        obstacles.push({ type: 'chunk', done: true, chunkT: 0, paraca: true, x: plane.x, y: plane.y + 0.5, z: PZ + 4,
          vx: 0, vy: 6, vz: 5, spin: 0, vspin: 0, size: 0.95, hot: false, c: '#d8d2c4', c2: '#8f959b', grav: 0.1, vida: 6, ph: 0, parte: null, arg: true });
        run.fuel = 0; run.boost = false;
        const causa = aPedido ? (rescate ? 'death_eyecto_islas_tierra' : 'death_eyecto_islas_mar') : (rescate ? 'death_eyecto_tierra' : 'death_eyecto_mar');
        eyectoPend = { causa, relevo: !!aPedido && canRelevo(vidasJugables()) };
        cartelSostenido('islasSeco', false); cartelSostenido('islasEyecta', false);
        // LOS PUNTOS SEGUN DONDE SALTASTE (data/islas_teatro.js EYECCION_PREMIO): enemiga, se conservan; neutral, algo;
        // la nuestra, mas
        const zona = islas.zonaBando(), premio = EYECCION_PREMIO[zona] || 0;
        run.score += premio;
        cartel(T('islasEyectado'), P.accent, premio > 0 ? T('eyecPremio_' + zona, { n: premio }) : T('eyecPuntosOk'));
        return;
      }
      // SI LA PARTIDA SIGUE, EYECTARSE NO LA CIERRA (23/11, el autor: "si te matan perdes X cantidad de puntos que duela,
      // si te eyectas, los puntos se conservan… siempre que siga la partida"): el avion se pierde (cae apagado y el piloto
      // salta: `derribar` 'seco'), entra el siguiente de la fila y el puntaje queda entero — es la otra cara de PENA_MUERTE
      if (aPedido && canRelevo(vidasJugables())) {
        const caido = derribar(plane, 'seco', avionPropio());
        squad.startRelevo(rescate ? 'death_eyecto_islas_tierra' : 'death_eyecto_islas_mar', undefined, true);
        relevoSuelto(caido);
        setState('relevo');
        popup(W / 2, 50, T('eyecPuntosOk'), P.accent, true);
        return;
      }
      // EL PARACAIDAS: la misma pieza que usan los pilotos enemigos que alcanzan a salir (core/fx.js)
      obstacles.push({
        type: 'chunk', done: true, chunkT: 0, paraca: true,
        // sale PARA ARRIBA pero poco (vy 6, no los 15 del enemigo): el tuyo esta a la altura de la
        // camara, y con 15 se iba del cuadro antes de abrirse
        x: plane.x, y: plane.y + 0.5, z: PZ + 4,
        vx: 0, vy: 6, vz: 5, spin: 0, vspin: 0, size: 0.95, hot: false,
        c: '#d8d2c4', c2: '#8f959b', grav: 0.1, vida: 6, ph: 0, parte: null,
        arg: true,   // el piloto ARGENTINO: la fila 0 de la hoja de la eyeccion (render/world.js)
      });
      // (a pedido, con nafta: el texto no dice que te quedaste seco)
      if (aPedido) { die(rescate ? 'death_eyecto_islas_tierra' : 'death_eyecto_islas_mar'); return; }
      die(islas.enPasillo() && rescate ? 'death_eyecto_tierra' : rescate ? 'death_eyecto_rescate' : 'death_eyecto_mar');
    }
    /** SIN COMBUSTIBLE (25/9: "si alguno del escuadron queda sin nafta dice 'debo volver, me quede
     *  sin nafta'; si es el ultimo, eyecta"). El que se seca no sigue: si queda escuadron vuelve
     *  a casa con la reserva y el compañero asume con lo que ahorro atras (naftaCompanero); si
     *  era el ultimo, eyeccion. No hay decision del jugador. */
    /** LAS ISLAS SIN NAFTA: el aviso y la eyeccion a pedido. Devuelve true si eyecto (la corrida termino). */
    let eyectaT = 0;
    const EYECCION_T = 0.6;
    // la cruceta ◄ ARMA la eyeccion por EYEC_ARMA_S (9/12: 5 s, el autor) y ▲, adentro de ese rato, eyecta
    const EYEC_ARMA_S = 5;
    let eyecArmT = 0, eyecPadYa = false;
    // LOS MANDOS DE LA EYECCION DIBUJADOS (7/12, el autor: "indicadores claros segun teclado o mouse con los respectivos
    // botones dibujados tal como esta en todos lados"): con mando la cruceta ◄ dos veces o LB + RB; con la mano en el mouse
    // Q + E, con la mano en las flechas ← + → (core/input.js: KEYMAP_LIBRE / ARROW_STICK)
    const glifosEyecta = () => padActivo()
      ? [{ k: 'cruceta', dir: 'l' }, { k: 'txt', t: '›' }, { k: 'cruceta', dir: 'u' }, { k: 'sep' }, ...glifosDe('LB + RB', true)]
      : glifosDe(cfg.aim ? 'Q + E' : '← + →', false);
    function islasSeco() {
      cartelSostenido('islasSeco', true, T('islasEyectate'), P.warn, { alerta: true, glifos: glifosEyecta() }, T('islasSinNafta'));
      if (!((inp.rollL && inp.rollR) || flags.padEyect || eyecPadYa)) return false;
      eyecPadYa = false;
      cartelSostenido('islasSeco', false);
      eyectar(islas.sobreTierra());
      return true;
    }
    /** EL TIEMPO DE VIENTOS DEL ATLANTICO (4/12, el autor: "la problematica del hielo o temperatura tambien, la niebla,
     *  viento, etc"): lluvia, viento y niebla re-sorteados cada tantos km (data/vientos.js CLIMA_VIENTOS), como el clima de
     *  los modos sueltos. Arranca despejado; con un frente encima manda el frente. El hielo y el frio salen solos de la
     *  humedad (systems/frio.js). */
    let climaVM = 0, climaVPrev = 0;
    function climaVientos() {
      const C = CLIMA_VIENTOS, km = ([a, b]) => (a + Math.random() * (b - a)) * 1000;
      cfg.climaV = C;   // (6/12: templado al ras del mar, el frio con la altura — systems/frio.js tempPasillo)
      if (run.dist < climaVPrev || climaVM === 0) { climaVM = run.dist + km(C.CADA_KM); cfg.frioExtra = 0; }   // corrida nueva: el primer tramo, el de siempre
      climaVPrev = run.dist;
      if (run.dist < climaVM || frenteManda()) return;
      climaVM = run.dist + km(C.CADA_KM);
      const llovia = cfg.rain | 0;
      cfg.rain = Math.random() < C.LLUVIA ? (Math.random() < C.FUERTE ? 2 : 1) : 0;
      cfg.wind = Math.random() < C.VIENTO;
      cfg.frioExtra = Math.random() < C.FRIO ? -(C.FRIO_C[0] + Math.random() * (C.FRIO_C[1] - C.FRIO_C[0])) : 0;
      const fog = Math.random() < C.NIEBLA ? 1 : 0;
      if (fog !== (cfg.fog | 0)) { cfg.fog = fog; resetFog(); }
      // EL ARCOIRIS (6/12, systems/arcoiris.js): con sol y agua en el aire — una llovizna o recien escampado —, en DESTREZA
      arcoirisSys.sortear(llovia, cfg.rain | 0, arosOn() && !fog && cfg.sky !== 'storm' && !nocheDe(cfg.sky));
    }
    /** ¿El tanque esta seco (con nafta que se gasta)? */
    const secoAhora = () => !!cfg.fuelOn && run.fuel <= 0;
    /** SIN NAFTA, EL AVION CAE (4/12, el autor: "me quede sin nafta y el avion exploto. Mil veces te dije que eso no debe
     *  pasar, debe ir cayendo"). Lo mismo que LAS ISLAS (islasSeco), en el pasillo de TODOS los modos: el motor muerto
     *  (systems/flight.js `seco`: no sostiene ni sube), el cartel SIN NAFTA con la eyeccion, y el avion planeando hasta
     *  tocar el agua o el suelo — RECIEN AHI es un choque, con sus reglas (onDeath: el relevo o el final). La mision que no
     *  deja caer el avion (`sinMuerte`) se cobra al tocar, como antes. Devuelve true si la corrida se corto este cuadro. */
    function secoCayendo() {
      cartelSostenido('islasSeco', true, T('islasEyectate'), P.warn, { alerta: true, glifos: glifosEyecta() }, T('islasSinNafta'));
      const wz = run.dist + PZ, tierra = esTierraEn(plane.x, wz);
      if ((inp.rollL && inp.rollR) || flags.padEyect || eyecPadYa) {
        eyecPadYa = false; cartelSostenido('islasSeco', false); eyectar(tierra, true); return true;
      }
      const piso = tierra ? alturaSuelo(plane.x, wz) + 0.5 : 0;
      if (plane.y > piso + 0.6) return false;
      cartelSostenido('islasSeco', false);
      if (sinMuerteAhora()) { sinCombustible(); return true; }
      onDeath(tierra ? 'death_land' : 'death_sea');
      return true;
    }
    function sinCombustible() {
      // la mision que no deja caer el avion (M1) lo cobra como un golpe y le devuelve tanque: si no,
      // el cero se cobraria cuadro tras cuadro
      if (sinMuerteAhora()) { run.fuel = naftaCompanero(0); onDeath('death_seco'); return; }
      if (canRelevo(vidasJugables())) {
        const seco = alMando(run);   // el que vuela ahora
        beep(430, 0.06, 'square', 0.04);
        decirLinea(T('seco_radio', { c: squad.pilotName(seco) }));
        // FUERA DE LA CAMPAÑA EL SECO SE VE (16/10, el autor: "me desaparece el avion de la nada, sin
        // explosion"): el avion sin nafta no se esfuma — planea apagado, el piloto se eyecta y cae al
        // agua. En campaña sigue siendo el que vuelve a la base en reserva (el guion).
        const seVe = !squad.rosterActive();
        if (seVe) derribar(plane, 'seco', avionPropio());
        squad.startRelevo('death_seco', 'seco', seVe);
        setState('relevo');
      } else eyectar();
    }
    /** EL ESCAPE ARRANCA (PLAN_VUELTA_REAL §2.B): el cruce con el buque hundido. */
    function empezarEscape() {
      // LE DISTE! ESCAPA YA! (autor, 7/10): apenas pasaste sobre el buque que le pegaste, el rotulo
      // cruza la pantalla como RASANTE, en verde
      // (8/10: el rotulo grande queda oculto — ROTULOS_SUELTA — y lo dice el cartel de arriba)
      // (8/10: el ¡LE DISTE! ya salio arriba durante la camara lenta; al salir de ella, GRANDE, ¡ESCAPÁ YA!)
      escapaT0 = performance.now();
      fases.tapar(FASE_ESCAPE);
      estrellas.llenar(libro && libro.tut ? 1 : BL_BLANCO.ESCAPE_EST);   // (8/10: eran todas — el escape era imposible; en el tutorial, una)
      // EL RADAR ENTERO EN ROJO, pero en 0,99 y no en 1: el 1 dispara la oleada de misiles EN EL
      // ACTO, y el avion todavia esta arriba por el salto — medido, un misil lo bajaba medio segundo
      // despues del cruce. La presion la ponen las cuatro estrellas, con su siembra de siempre; la
      // barra llena dice "te vieron" y se vacia sola cuando bajas al agua.
      run.detection = 0.99;
      escapeSys.empezar(PZ);           // la linea recta: el carril y la artilleria de popa (V2)
    }
    /** EL VIRAJE (PLAN_VUELTA_REAL §2.C): perdiste las estrellas, Puma lo dijo, el cuadro se fue a
     *  negro. La media vuelta la cuenta UN VIDEO —el pasillo nunca rota—: la silueta del avion
     *  cruzando el mar, de dia o de noche segun el cielo de la mision (assets/vuelta_*.mp4). */
    let vir = null;              // la secuencia antes del video: { fase: 'perdimos' | 'rumbo', t }
    let virVid = null;           // el video en curso: { el, t }
    const NOCHE = ['night', 'storm', 'moon'];
    const VIRAJE_VID = '../assets/vuelta_';   // el build web la apaga (tools/build_web.py)
    function viraje() {
      vir = null;
      const el = document.createElement('video');
      el.src = VIRAJE_VID + (NOCHE.includes(cfg.sky) ? 'noche' : 'dia') + '.mp4';
      el.muted = AUDIO_BLOQUEADO || isMuted();   // el sonido del video respeta el bloqueo del juego
      el.playsInline = true;
      el.play().catch(() => { });
      virVid = { el, t: 0 };
      setState('viraje');
    }
    /** Termina el video (o se saltea): del otro lado, la vuelta de siempre, desde el buque. */
    function finViraje() {
      if (virVid) { try { virVid.el.pause(); virVid.el.removeAttribute('src'); virVid.el.load(); } catch (e) { } }
      virVid = null;
      escapeSys.terminar();
      fases.tapar(null);
      blancoSys.terminarEscape();
      // VOLVISTE A SALVO (8/10, el autor: "la parte de aterrizaje quitemosla por ahora; una vez que salgo,
      // cinematica y pantalla de finalizacion satisfactoria — VOLVISTE A SALVO"). Con ruta, el video del
      // viraje ES el final: la vuelta y el aterrizaje quedan guardados para cuando vuelvan.
      if (rutaSys.hay()) { volvioSalvo = true; run.climaxHecho = 1; finishObjective(); return; }
      run.dist = objectiveDist + 1;    // la vuelta cuenta desde el buque: lo escapado no es camino a casa
      // del otro lado del negro el avion vuelve con aire abajo: el fundido tapa el primer segundo, y
      // sin esto se iba al agua antes de que el jugador lo viera (medido)
      plane.y = Math.max(plane.y, 10); plane.vy = 0;
      // EL OTRO SECTOR (V5): del otro lado del viraje el cielo es otro — paso la hora y el mar no es
      // el de la ida. Se guarda el de la ida para devolverlo si se reintenta la mision.
      // (EN EL TUTORIAL NO: ahi no hay video del viraje que lo tape, y el cielo pasaba a NOCHE de golpe — 21/11, el autor:
      // "¿que es eso de cambiar el clima abruptamente? horrible")
      const cv = libro && libro.tut ? null : CIELO_VUELTA[cfg.sky];
      if (cv && cv !== cfg.sky) { if (cieloIda === null) cieloIda = cfg.sky; cfg.sky = cv; applyCfg(); }
      volverDelBlanco();
      armarSenas();
    }
    /** "MIRAME LA PANZA" (V4): el compañero que te revisa al volver del viraje. Solo si queda alguien
     *  del escuadron vivo — el que vuelve solo no tiene quien le mire la panza. Las señas se deciden
     *  aca, con el daño y la nafta de este momento: primero QUE TENES, despues A DONDE. */
    /** LA CAP (PLAN_VUELTA_REAL V5): una patrulla de Sea Harrier cruza el pasillo lejos, adelante.
     *  Arriba del techo del radar mientras cruza, te ven: una estrella y LA COLA. Abajo, nada. */
    function stepCap(dt) {
      const lista = curMission() && curMission().cap;
      if (!lista || blancoSys.escapando() || run.dist <= objectiveDist) return;
      if (!capPaso && capHechas < lista.length) {
        const avisa = objectiveDist * lista[capHechas] - run.spd * CAP.AVISO;
        if (run.dist >= avisa && !capAvisada) { capAvisada = true; radioTramo('cap_aviso'); }
        if (run.dist >= objectiveDist * lista[capHechas]) { capPaso = { t: 0, lado: Math.random() < 0.5 ? -1 : 1, vio: false }; capHechas++; capAvisada = false; }
      }
      if (!capPaso) return;
      capPaso.t += dt;
      // la patrulla mira con SUS ojos y su radar: fuera del alcance del radar de la flota el techo
      // que vale es el de siempre (RADAR_ALT), no el cielo libre de la ruta
      const techoCap = rutaSys.enAlcance() ? fases.techoRadar(RADAR_ALT) : RADAR_ALT;
      if (!capPaso.vio && plane.y > techoCap && !chanchaFrena()) {   // (la Chancha en camino: la CAP no ve, 29/11)
        capPaso.vio = true;
        estrellas.sumar(); caza.start({}); radioTramo('cap_vio');
      }
      if (capPaso.t >= CAP.T) capPaso = null;
    }
    let capAvisada = false;
    let senas = null;
    // (solo las que FRENAN la siembra: las de la vuelta, que son largas; las de paso no)
    const senasActivas = () => !!senas && senas.frena && senas.t < SENAS.ENTRA + SENAS.CADA * senas.items.length + SENAS.SALE;
    /** UN COMPAÑERO TE HACE UNA SEÑA (data/senales.js SENAS_COMP): entra, hace su gesto, muestra el
     *  globo y se va. Hace falta un compañero vivo, y no pisa a otro que ya este haciendo señas. */
    // APAGADO POR AHORA (21/11, el autor: "el feature del avion amigo que se acerca a decirme MAS ABAJO, ocultemoslo:
    // no lo hagamos en ningun caso por ahora"): ni la seña del radar ni las de la vuelta. Para volver: true.
    const COMPANERO_SENAS = false;
    function senaCompanero(id, lado) {
      if (!COMPANERO_SENAS) return false;
      const c = SENAS_COMP[id];
      if (!c || !canRelevo(vidasJugables())) return false;
      if (senas && senas.t < SENAS.ENTRA + SENAS.CADA * senas.items.length + SENAS.SALE) return false;
      senas = { t: 0, idx: detras(run), items: [c], sale: c.sale, lado: lado || 1 };
      return true;
    }
    // EL GLOBO DE TU SEÑA (data/senales.js): { sn, t, dir }, o null. Vive mientras dura el gesto y
    // SENAL_GLOBO_T mas; lo dibuja render/squad.js sobre tu avion.
    let senalGlobo = null;
    // LA SEÑA ARMADA: una con sentido esperando la direccion. { sn, t } o null.
    let senalArmada = null;
    function lanzarSenal(sn, dir) {
      senalArmada = null;
      run.senal = sn; run.senalT = sn.t; run.senalDir = dir;
      senalGlobo = { sn, t: 0, dir };   // el globo sobre tu avion (render/squad.js)
    }
    function armarSenas() {
      senas = null;
      if (!COMPANERO_SENAS || !canRelevo(vidasJugables())) return;
      const que = [];
      if (escapeSys.fugaOn()) que.push('sena_fuga');
      if (run.integ < 99) que.push('sena_dano');
      if (!que.length) que.push('sena_ok');
      // ¿llega a casa? Con ruta, contra el bingo en km; sin ruta, con el % del tanque. La fuga
      // cuenta como lo que va a perder de aca a casa. Si la mision no tiene Chancha, a casa igual.
      let llega = true;
      if (cfg.fuelOn) {
        if (naftaSys.activo()) {
          const bingo = bingoKm(rutaSys.aCasa(), { bombas: 0, tanques: run.tanque.tanques.length });
          llega = naftaSys.kmRestan() * (escapeSys.fugaOn() ? 0.6 : 1) >= bingo;
        } else llega = run.fuel * (escapeSys.fugaOn() ? 0.6 : 1) >= 40;
      }
      const hayChancha = !(curMission() && curMission().chancha === false) && !sinSonda();
      que.push(!llega && hayChancha ? 'sena_chancha' : 'sena_casa');
      const alerta = { sena_fuga: 1, sena_dano: 1, sena_chancha: 1 };
      senas = { t: -SENAS.DESDE, idx: detras(run), frena: true, sale: 'abajo', lado: 1,
        items: que.slice(0, 3).map(id => ({ icono: id, texto: id, alerta: !!alerta[id], gesto: null })) };
    }
    function volverDelBlanco() {
      run.climaxHecho = 1;
      // el premio del climax se cobra IGUAL — se gano, aunque la mision siga. Sin esto los puntos
      // del Pulso se perdian por el camino y el recuento del final mentia.
      cobrarPulso();
      // EL CORTE A NEGRO (pedido del autor, 17/9): la pantalla se va a negro, se queda ~0,8 s y
      // vuelve con el avion YA volando para el otro lado. `fadeT` es un fundido DESDE negro con
      // alfa `fadeT / 1.4`: todo lo que pase de 1.4 es el rato en negro pleno.
      // …SALVO DESDE LA SUELTA (4/10, el autor: "si no le erre, que no pase nada y me deje seguir"):
      // ahi el climax se juega en el mismo pasillo, no hubo cambio de camara que tapar, y la vuelta
      // arranca de corrido.
      const deCorrido = runClimax() === 'suelta';
      setState('play'); fadeT = deCorrido ? 0 : 2.2;
      // EL CARTEL DEL ACIERTO tambien cuando la vuelta arranca de corrido sin escape (8/10: "le pegue
      // al barco, pase y no aparecio el cartelito"): el mismo de `empezarEscape`
      if (deCorrido) escapaT0 = performance.now();
      // el mundo lo vacio el `enter()` del climax; se vuelve al pasillo con el contador de siembra
      // recien puesto para que la vuelta no herede el ultimo intervalo de la aproximacion.
      run.nextSpawn = 320; run.nextBomb = 260; run.nextSoldier = 60;
      squad.beginExit();
      beep(560, 0.12, 'square', 0.05);
      // …Y LA VOZ, del otro lado del negro. Va con el retraso del fundido para que la linea empiece
      // cuando hay algo que ver: dicha en el negro, el jugador la lee sin saber donde esta.
      const av = avisosMision();
      if (av && av.vuelta) setTimeout(() => avisar(av, 'vuelta'), deCorrido ? 0 : 1200);
      // …y unos segundos despues, la Chancha NOMBRADA: no se puede pedir en esta mision, pero esta
      // es la parte del vuelo donde algun dia va a hacer falta, y es donde la frase significa algo.
      if (av && av.chancha) setTimeout(() => avisar(av, 'chancha'), 7200);
    }
    // EL PULSO: pasa el premio del climax a las estadisticas de la corrida, para que freezeRun lo
    // encuentre. Va aca y no adentro del sistema porque `stats` es del recuento de la MISION.
    function cobrarPulso() {
      const pr = pulso.premio();
      if (!pr) return;
      stats.pulso = pr.pts;
      stats.pulsoSellos = pr.n;
    }
    // arma lastRun: el desglose de puntos, las estrellas y la calificacion de la mision
    function freezeRun() {
      const m = curMission();
      // el fondo lo puede fijar la mision (`fondoRecuento`); si no, sorteo
      const fijo = m && m.fondoRecuento ? screens.winBgDe(m.fondoRecuento) : -1;
      winBg = fijo >= 0 ? fijo : (Math.random() * screens.WIN_BG_N) | 0;
      const flight = Math.floor(run.score);
      const kills = stats.air + stats.soldiers + stats.zones;
      const acc = stats.shots ? stats.hits / stats.shots : 0;
      const bKills = kills * 120;
      const bAcc = Math.round(acc * 1000);
      const bRas = stats.bestRas * 300;
      const bPulso = stats.pulso;
      const bLand = stats.landPts || 0;   // la toma, que se cobra DESPUES de la vuelta (§4)                     // el premio del climax (0 si no se jugo EL PULSO)
      const total = flight + bKills + bAcc + bRas + bPulso + bLand;
      const par = m.par || 8000;
      // La 4ª estrella son las MALVINAS: el rango "S", el tope (ver starsFor). El rango de texto
      // deriva directo de las estrellas (antes habia un bonus por precision aparte que competia):
      // 4 estrellas = HALCON DEL ATLANTICO, el rango maximo.
      const starN = starsFor(total, par);
      lastRun = {
        mission: m, flight, kills, acc, bKills, bAcc, bRas, total, par, stars: starN,
        // la perilla de la mision (data/missions.js): el recuento se muestra sin numeros
        puntos: m.puntos !== false,
        salvo: volvioSalvo,
        rank: RANKS[Math.min(RANKS.length - 1, starN - 1)],
        rows: [
          { k: 'res_flight', v: flight },
          { k: 'res_kills', v: bKills, n: kills },
          { k: 'res_acc', v: bAcc, n: Math.round(acc * 100) + '%' },
          { k: 'res_ras', v: bRas, n: stats.bestRas },
          // la fila de EL PULSO SOLO aparece si se jugo: en las misiones con otro climax no hay
          // renglon vacio ni un cero que haga dudar de si se perdio algo
          ...(bPulso ? [{ k: 'res_pulso', v: bPulso, n: stats.pulsoSellos + '/' + PULSO_SELLOS_MAX }] : []),
          // …y la del ATERRIZAJE con el mismo criterio: solo en las misiones que se cierran
          // aterrizando. `n/4` es el desglose de las cuatro medidas — decir "llegaste mal" no
          // enseña nada; decir 2/4 te manda a mirar cual de las dos fallaste.
          ...(stats.land ? [{ k: 'res_land', v: stats.landPts || 0, n: stats.land.n + '/4' }] : []),
        ],
      };
    }


    // PIRUETA (tonel / aileron roll): esquive cinematico. Se pide con tres toques del stick DERECHO
    // ('LLL' / 'RRR'); antes eran tres del izquierdo y se disparaba solo esquivando.
    // Devuelve true si el tonel ARRANCO — el detector de combos lo usa para saber si consumio la
    // secuencia. Sin esto, un tonel en cooldown dejaria el buffer sucio.
    //
    // Desde que el tonel se mudo al catalogo (data/moves.js) esto es `startMove('tonel')` y nada
    // mas: la curva, el cooldown y las estelas son las de cualquier pirueta. Lo que sigue viviendo
    // aca es SU FIRMA SONORA, que no es la de las demas — por eso entra `mudo` y los sonidos se
    // tocan abajo, iguales a los de siempre.
    function startRoll(dir) {
      if (S.state !== 'play' || !avionPuede('tonel')) return false;
      if (!moves.startMove('tonel', dir, 0, { mudo: true })) return false;
      run.rollDir = dir;                        // lo lee el horizonte giratorio (core/horizon.js)
      sfxOne('waveFly');                        // rafaga de aire de la pirueta
      // ROCE del aire al girar, A VECES. Siempre seria una firma sonora fija y el tonel pasaria a
      // sonar a animacion; que salga aleatorio lo mantiene vivo. Va mas bajo que el roce de verdad:
      // ese es el PREMIO por pasar cerca de algo y no puede confundirse con este adorno.
      if (Math.random() < 0.5) sfxOne('graze', 0.35);
      beep(480, 0.16, 'triangle', 0.05, 900);   // whoosh ascendente
      return true;
    }

    // lanza un misil del jugador (arma secundaria: limitada, one-shot, con leve guiado)
    /** COMO SALE LA BOMBA si se suelta AHORA. Una sola funcion para el tiro y para la mira
     *  (core/balistica.js): si fueran dos, la mira dibujaria otra bomba que la que cae. */
    function bombaSale() {
      // + LA CARGA de la granada (BOMBA_CARGA_*): lo que la mantuviste apretada, empuje de mas
      const envion = (runClimax() === 'suelta' ? blancoSys.envion() : 0) + run.cargaBomba * BOMBA_CARGA_VZ;
      return {
        x: plane.x, y: plane.y - BOMBA_PANZA, z: PZ + 4,   // colgada de la panza, no del centro del sprite
        // hacia adelante: TU velocidad, un poco mas por venir rapido, y el eyector, que la manda
        // derecho como salia el misil. Frenar despues de soltarla la estira todavia mas.
        vz: run.spd * (1 + BOMBA_ENVION) + BOMBA_EYECTOR + envion,
        // …y su envion viaja CON ella: el techo de `BOMBA_REL_MAX` se corre con el, o el integrador
        // le recortaria justo lo que la holgura le dio (ver la nota en core/blanco.js).
        extra: envion,
        // trepando sale para arriba: vuela mas y llega mas lejos. AL RAS (RASANTE puesto) sale lanzada
        // como desde la altura perfecta — systems/blanco.js `vySuelta`
        vy: runClimax() === 'suelta' ? blancoSys.vySuelta() : plane.vy,
        vx: plane.vx * BOMBA_DERIVA,                     // la inercia de venir cruzado, no un guiado
        // EL EXOCET (14/10, la carga del Super Etendard): cae, prende el motor y se va rozando el agua
        // contra el buque — systems/collision.js; se dibuja como misil, con su llama y su humo
        exocet: !!cargaDe(cfg.carga).exocet,
      };
    }
    /** ¿Saldria una bomba si se soltara ahora? Decide la LUZ de la mira: entera si sale, media si no
     *  (y al soltar, tryLaunchMissile dice por que no salio). */
    function hayBomba() {
      if (S.state !== 'play' || run.mslCd > 0) return false;
      if (runClimax() === 'suelta') return (blanco.ala === 'bomba' && blanco.alaN > 0) || (blanco.centroN > 0 && !blancoSys.bloqueada() && !blancoSys.trabada());
      return run.msl > 0;
    }
    /** COMO SALEN LOS TANQUES del pilon `pilon` (`n` tanques): cada uno desde su pilon, CON LA MISMA
     *  BALISTICA DE LA BOMBA (28/9, el autor: "tiene que haber una sola trayectoria que se reutiliza
     *  para la bomba o para los tanques"). Antes se desprendian sin eyector y caian mas cerca: la mira
     *  dibujaba tres curvas. Ahora caen donde cae la bomba, a TQ_ALA_X de cada lado — adentro del aro. */
    function tanquesSalen(pilon, n) {
      const carga = run.cargaTanque * BOMBA_CARGA_VZ;   // la granada tambien: mantener los estira
      return Array.from({ length: n }, (_, i) => ({
        x: plane.x + (pilon === 'ala' ? (i === 0 ? -TQ_ALA_X : TQ_ALA_X) : 0), y: plane.y - BOMBA_PANZA, z: PZ + 4,
        vz: run.spd * (1 + BOMBA_ENVION) + BOMBA_EYECTOR + carga, extra: carga, vy: plane.vy, vx: plane.vx * BOMBA_DERIVA,
      }));
    }
    function tryLaunchMissile() {
      if (S.state === 'play' && run.secundaria === 'nada') return;   // (NADA elegido: el seguro puesto)
      if (S.state === 'momentum') return momentum.launchMissile(mouse);   // primera persona: misil del momentum
      // el ARENA maneja su misil SOLO (E5): se PINTA manteniendo el boton y la salva sale al
      // soltarlo, y un flanco de tecla no puede expresar cuanto tiempo te quedaste encima
      if (S.state === 'arena') return;
      // la PASADA tambien maneja [Z] sola: alli no es un misil sino LA SUELTA de la ristra, y el
      // flanco lo detecta su propio update (systems/pasada.js) — este embudo es del pasillo.
      if (S.state === 'pasada') return;
      if (S.state !== 'play' || run.mslCd > 0) return;
      // LA BENGALA DEL HUMO (EL RESCATE DEL BELGRANO, 26/11, el autor: "LANZAR la bengala, mismo sistema que la bomba, pero
      // que larga humo verde"): en el mar abierto la tecla de la bomba suelta una bengala con su balistica; donde toca el
      // agua nace el humo (systems/islas/islas.js `bombas`, busqueda.js `humoEn`)
      if (islas.enMar()) {
        if (islas.humosQuedan() <= 0) { beep(150, 0.08, 'square', 0.04); cartel(T('busq_sin_humo'), P.dim); run.mslCd = 0.5; return; }
        const pm = bombaSale(); pm.bengala = true; pm.marco = islas.bengalaSuelta(); pmissiles.push(pm);   // (adentro de la cupula o con el grupo adelante, ya marca)
        vibraSuelta('humo'); beep(520, 0.06, 'square', 0.04, -80); run.mslCd = 0.5;
        return;
      }
      // EL EXOCET ELEGIDO (23/11): la tecla es SOLO del Exocet — no cae a la bomba. Con otro secundario elegido, ni lo mira
      if (exocetElegido()) {
        if (exocetLanzable()) { lanzarExocet(); return; }   // el Exocet no se suelta: se lanza con el PULSO
        // (EL INVINCIBLE, fuera de la zona: el ultimo Exocet no se tira a la marchanta — avisa y espera)
        if (zonaLanzamiento()) { lanzarExocet(); return; }
        // SIN BLANCO UBICADO (23/11, el autor: "si no se encontro la ubicacion que no te deje lanzarlo y reproduzca un sonido
        // de error")
        exocetSinBlanco(); return;
      }
      // EL LANZADOR FALLADO (PLAN_FALLAS: "las bombas no se desprendian"): leve, una de cada cuatro no sale;
      // media, la mitad; TOTAL, ninguna. No se gasta: queda colgada, y el clac del pilon dice por que
      { const g = falla('bombas');
        if (g && (run.msl > 0 || runClimax() === 'suelta') && Math.random() < [0, 0.25, 0.5, 1][g]) {
          cartel(T(g >= 3 ? 'falla_bomba_total' : 'falla_bomba'), P.warn); beep(120, 0.12, 'square', 0.05, -40); run.mslCd = 0.6; return;
        } }
      // LA SUELTA: las bombas salen del ESTANTE (systems/blanco.js) — la del centro es la del buque y
      // no sale lejos de el. Si lo unico que queda es esa, la tecla no suelta y se dice por que.
      if (runClimax() === 'suelta') {
        if (!blancoSys.tomarBomba()) {
          if (blancoSys.bloqueada()) { cartel(T('bl_bloqueada'), P.warn); beep(180, 0.08, 'square', 0.04); run.mslCd = 0.5; }
          // TRABADA (autor, 8/10): la del buque no salio — el clac del pilon y el cartel
          // (3/12, el autor: "hay que reproducir un sonido que acabo de agregar y el mensaje debe ser claro… cada vez que
          // presiona R3 si esta atascada suena eso"): BOMBA ATASCADA en el cartel de arriba (el del ¡LE DISTE!), su sonido en
          // cada intento, y el estante tiembla y echa humo (render/hud.js, `run.atascoT`)
          else if (blancoSys.trabada()) {
            cartel(T('bl_trabada'), P.warn, T('bl_trabadaSub'));
            if (!sfxOne('bombaAtascada')) beep(120, 0.12, 'square', 0.05, -40);
            run.atascoT = run.t; run.shake = Math.max(run.shake, 1.5); run.mslCd = 0.5;
          }
          return;
        }
      } else if (run.msl <= 0) return;
      // LA SUELTA (20/9/2026). Ya no se APUNTA: se tira. La bomba nace con el vector del avion y a
      // partir de ahi no la toca nadie mas que la gravedad — ver el bloque BOMBA_* de data/tuning.js.
      //
      // SE FUE EL ENGANCHE, y es el punto del item: antes esto barria los obstaculos aereos (o leia
      // la mira del mouse) para elegir un carril `tx`, y despues el proyectil se guiaba solo hasta
      // ahi. Un boton que acertaba. Ahora la punteria es COMO VENIS VOLANDO: la altura, la trepada
      // y la velocidad con la que soltas son todo lo que decide donde cae.
      // LA HOLGURA DE LA SUELTA (26/9/2026): en el climax del buque la bomba puede salir con un
      // envion de mas para que soltarla un poco antes siga pegando — ver `holgura` en
      // core/blanco.js, que es donde esta explicado por que y cuanto. Fuera de la suelta es 0 y el
      // tiro oblicuo del 20/9 queda intacto, bit a bit.
      pmissiles.push(bombaSale());
      vibraSuelta('bomba');   // EL MANDO: el toque de la suelta
      if (runClimax() !== 'suelta') run.msl--;   // en la suelta ya lo descontó el estante
      run.mslCd = 0.5;
      run.cargaBomba = 0;   // la proxima, con la mira todavia puesta, se carga de nuevo
      // EL CLUNK del gancho que se abre: una bomba no despega con un silbido de cohete, se CAE.
      beep(90, 0.12, 'square', 0.05, 55); boom(0.04, true);
      // …Y EL SILBIDO DE LA CAIDA (21/11, el autor: "desprender algun sonido; si no veo el numero de la bomba que se
      // descuenta, nunca me doy cuenta que la lance"); en LAS ISLAS, ademas, el cartel
      beep(1500, 1.2, 'sine', 0.03, 420);
      if (islas.enPasillo()) cartel(T('islasBombaFuera'), P.accent);
    }

    // EL ESPECTACULO DEL DERRIBO: bola de fuego pixel, pedazos con inercia, chispas y sonido.
    // Separado del FIN DE PARTIDA (die) a proposito: el RELEVO del escuadron reusa este show
    // TAL CUAL — el companero que asume tiene que ver al lider romperse igual que lo veria el
    // jugador — pero la partida sigue, asi que nada de aca puede tocar la maquina de estados.
    // COMO CAYO EL AVION, para los tests de regresion (tools/regresion.mjs, sonda __derribolog): que se llamo, en orden
    const derriboLog = [];
    const derribarLog = (p, t, a) => { derriboLog.push('derribo:' + t); return derribar(p, t, a); };
    function crashFX(tipo, at) {
      derriboLog.push('crash:' + tipo);
      // `at` (4/12, el ARRASTRE): revienta donde quedo el avion que se arrastro ({x, y, z}) y no donde estaba el tuyo
      const X = at ? at.x : plane.x, Y = at ? at.y : plane.y, Z = at ? at.z : PZ;
      // MI AVION REVIENTA DE VERDAD (21/10, el autor: "la explosion cuando choco es una bombucha de agua
      // explotando; tiene que sentirse como una EXPLOSION en serio, con sonido en serio"). Sonaba `exSmall`
      // por el grupo de combate (0.25 → apenas 0.19), y si ya habia tres explosiones se salteaba. Ahora tres
      // capas que no saltea el tope: la explosion mas grande que tenemos (exXheavy, larga cola), una pesada
      // encima para el cuerpo, el golpe grave sintetico; el retumbe lejano un tercio de segundo despues, la
      // musica agachada y el fogonazo en la cara.
      // (21/10, el autor: "EXCESIVAMENTE ALTO" — con el grupo `enemigo` en 0.3 iba a 1.0 y tres capas encima;
      // ahora ~1,5 veces una explosion pesada comun: 0.36 / 0.21 / 0.24 y el golpe grave a la mitad)
      // (7/12, el autor: "MUY ALTA con respecto al resto"): la extra pesada ahora trae su recorte (data/sfx.js `k`) y queda a
      // ~-21 LUFS —4 dB arriba de una explosion comun, a la altura de la radio—; el golpe sintetico, a la mitad
      sfxOne('exXheavy', 1.2, true); sfxOne('exHeavy', 0.7, true); boom(0.12, false);
      setTimeout(() => sfxOne('exHeavyDist', 0.8, true), 330);
      duck(1.8); run.flash = 1;
      explodeAt(X, Y, Z, true, true);   // noBall: la bola del derribo es la PIXEL de abajo
      // INERCIA DEL DESASTRE. Un avion a 300 km/h no frena y explota en el lugar: revienta Y
      // SIGUE — los restos y la bola de fuego conservan la velocidad que traia y avanzan varios
      // metros alejandose de la camara mientras caen. `vz` es esa inercia (en unidades de mundo,
      // las mismas de run.spd); el bloque de estado 'dead' del update la integra y la va frenando.
      const spd0 = at ? 8 : Math.max(40, run.spd);   // (el que se arrastro ya llega casi quieto)
      // BOLA DE FUEGO del derribo: version PIXEL (pix), por codigo y MAS CHICA que la hoja
      // frontal — la hoja tapaba justo lo que este momento tiene que mostrar: el avion
      // rompiendose en pedazos. La pixel revienta con huecos y viaja con los restos.
      // (EL MISIL revienta mas grande: es la muerte que no deja nada — 12/10, "si es misil, explotar")
      const misil = tipo === 'misil';
      obstacles.push({ type: 'airboom', pix: true, x: X, y: Y, z: Z, boomT: 0, scale: misil ? 0.95 : 0.5, done: true, vz: spd0 * 0.5, vy2: Y > 3 ? -2 : 0, ph: Math.random() * 6 });
      if (misil) { boom(0.3, true); run.shake = 14; }
      else explosionChoque(spd0, X, Y, Z);
      // PEDAZOS GRANDES en el MUNDO ('chunk'): el motor, media ala, la deriva... Vuelan hacia
      // adelante perdiendo velocidad, la gravedad los baja y rebotan cortos al tocar el suelo.
      // Van en coordenadas de mundo (no de pantalla) justamente para poder ALEJARSE: los `parts`
      // de pantalla no tienen z y por eso el destrozo viejo se quedaba clavado donde murio.
      // Desde D0 (PLAN_DESTRUCCION) esto sale de la MISMA función que despieza a todo lo demás:
      // la receta 'plane' de data/despiece.js es este mismo destrozo escrito como fila. Era la
      // única muerte decente del juego y ahora es la referencia de la que salen las otras.
      // el derribo del jugador es el unico despiece() directo (no pasa por morir(): pone su
      // propia bola pixel). Desde v2 arma su acta como todos — `actaDe` deriva el resto.
      // El `killer` va fijo en 'choque' por ahora: `crashFX()` no recibe la causa y la receta
      // 'plane' todavia no declara variantes, asi que el campo esta inerte. Es V5 (el derribo por
      // causa) el que tiene que hacerle llegar la causa real — y ahi el acta ya lo va a esperar.
      const oPlane = { type: 'plane', x: X, y: Y, z: Z };
      despiece(oPlane, actaDe(oPlane, { vz: spd0 }, misil ? 'misil' : 'choque'));
      // la salpicadura del agua, solo si reventaste ABAJO: en el aire (un misil, un Harrier) no hay mar que salte
      const s = proj(X, 0, Z);
      if (Y < 3) for (let i = 0; i < 16; i++) parts.push({ x: s.x + (Math.random() - 0.5) * 24, y: s.y, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 60, life: 0.6, c: P.foam, r: 1.6 });
      // CHISPAS de pantalla del primer impacto: el reventon inmediato alrededor del avion.
      // Menos y mas cortas que antes: el cuerpo del destrozo ahora lo llevan los chunk de mundo.
      const ps = proj(X, Y, Z);
      const CHUNKS = [P.body, P.bodyDark, P.canopy, P.warn, P.dim];
      for (let i = 0; i < 8; i++) {
        const ang = Math.random() * 6.283, sp = 26 + Math.random() * 60;
        parts.push({
          x: ps.x + (Math.random() - 0.5) * 7, y: ps.y + (Math.random() - 0.5) * 5,
          vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 30 - Math.random() * 40,
          life: 0.6 + Math.random() * 0.4, c: CHUNKS[i % CHUNKS.length],
          r: 1.5 + Math.random() * 2.2,
        });
      }
      engineOff();
      beep(180, 0.5, 'sawtooth', 0.06, 40);
    }

    /** EL CHOQUE QUE SE ARRASTRA (4/12, el autor: "la fisica de la colision quiero mejorarla bastante, no me gusta que
     *  desaparezca directamente" → el avion que se arrastra, los pedazos que quedan y el objeto que reacciona). En vez
     *  de cambiar el avion por la bola de fuego en el acto: el GOLPE (chapa, chispas, sacudon) y el avion entero sigue —
     *  rebota, se arrastra rolando y largando pedazos— hasta que frena, y RECIEN ahi la explosion grande de siempre
     *  (crashFX en donde quedo). Contra una pared (acantilado, buque) rebota para atras y cae al pie. Devuelve el
     *  objeto del mundo (core/fx.js `arrastrar`): `fin` dice cuando reventó. En LAS ISLAS sigue la explosion 3D. */
    const ARRASTRE_PARED = /cliff|palos|pared|barrera|ship|buque|roce/;
    let arrastre = null;   // el ultimo avion que se arrastra (la camara lo sigue mientras no reviente)
    /** LA EYECCION MIENTRAS SE ARRASTRA (5/12, el autor: "si al momento que choque, pero esta cayendo el pedazo de avion,
     *  me puedo eyectar —presiono las combinaciones, eyecto—, gano mas puntos al final"): Q+E / L1+R1 sostenidas
     *  ARRASTRE.EYEC_T s antes de que reviente. Sale el paracaidas desde el avion, suma ARRASTRE.EYEC_PTS (la pantalla de
     *  fin los muestra aparte: PILOTOS EYECTADOS) y, si la partida sigue, devuelve la tajada de PENA_MUERTE — la misma
     *  regla de siempre: eyectarse a tiempo salva los puntos. Una vez por avion. Lo corre el 'dead' y el 'relevo'. */
    let eyecArrT = 0;
    function pasoEyecArrastre(dt) {
      const a = arrastre;
      if (!a || a.fin || a.eyecto) { eyecArrT = 0; return; }
      const pide = flags.tecEyect || flags.padEyectTodo;   // (core/input.js: ←+→, Q+E o L1+R1, en cualquier estado)
      eyecArrT = pide ? eyecArrT + dt : 0;
      if (eyecArrT < ARRASTRE.EYEC_T) return;
      eyecArrT = 0; a.eyecto = true;
      albumDescubrir('eyeccion');
      beep(900, 0.08, 'square', 0.05, -300); boom(0.06, true);
      obstacles.push({ type: 'chunk', done: true, chunkT: 0, paraca: true, mundo: true,
        x: a.x, y: a.y + 0.8, z: a.wz - run.dist, wz: a.wz, vx: -a.dir * 2, vy: 12, vz: Math.max(0, a.vw) * 0.5,
        spin: 0, vspin: 0, size: 0.95, hot: false, c: '#d8d2c4', c2: '#8f959b', grav: 0.1, vida: 7, ph: 0, parte: null, arg: true });
      const pts = ARRASTRE.EYEC_PTS + (a.pena || 0);
      run.score += pts; run.eyecArr++; run.eyecArrPts += ARRASTRE.EYEC_PTS;
      cartel(T('islasEyectado'), P.accent, T('eyecArr', { n: pts.toLocaleString('es-AR') }));
    }
    function choqueArrastre(cause) {
      derriboLog.push('arrastre');
      if (islas.activa()) { crashFX('choque'); return null; }
      sfxOne('exSmall', 1, true); boom(0.22, true); duck(0.8);
      run.shake = Math.max(run.shake, 9); run.flash = Math.max(run.flash || 0, 0.35);
      const ps = proj(plane.x, plane.y, PZ);
      for (let i = 0; i < 18; i++) {
        const a = Math.random() * 6.283, v = 40 + Math.random() * 90;
        parts.push({ x: ps.x, y: ps.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 25, life: 0.2 + Math.random() * 0.3,
          c: i % 3 ? '#ffd27a' : '#fff1c8', r: 1 + Math.random() * 1.2 });
      }
      engineOff();
      beep(180, 0.5, 'sawtooth', 0.06, 40);
      arrastre = arrastrar({ x: plane.x, y: plane.y, vx: plane.vx, vy: plane.vy, roll: run.mvRoll || 0 }, avionPropio(),
        ARRASTRE_PARED.test(cause || ''), o => crashFX('choque', o));
      return arrastre;
    }

    /** EL CHOQUE REVIENTA EN GRANDE (autor, 21/10: "explota como un globito, debe ser una EXPLOSION
     *  COPADA, con sonido exactamente igual"). Todo lo de aca es DIBUJO —bolas, fuego, humo, sacudon—
     *  y nada suena: el sonido del choque sigue siendo el de crashFX, tal cual. Por eso no se usa
     *  explodeAt ni las 'sec' (las dos llaman a boom()).
     *    · la bola pixel principal, del doble de la de antes (la de crashFX queda adentro)
     *    · la bola de la hoja detras, grande: el volumen
     *    · tres bolas chicas corridas que salen con distinta inercia: se abre, no es un punto
     *    · fuego y humo de pantalla que suben, y la columna que queda ardiendo */
    function explosionChoque(spd0, X = plane.x, Y = plane.y, Z = PZ) {
      const x = X, y = Math.max(0.6, Y);   // (X, Y, Z: donde quedo el avion — el arrastre, 4/12)
      // (21/10: mas grande — la bola ~60% mas, cinco secundarias que revientan escalonadas, y la ONDA de choque)
      // (8/12, el autor: "choque con una ola y hace PLAF, revienta como un globo"): sin la bola de la hoja grande y sin la ONDA
      // —el globo era eso: una esfera blanda que se inflaba y un aro que reventaba—; la bola pixel un poco mas chica, y en el
      // mar la columna de agua del impacto (en tierra, la de tierra)
      obstacles.push({ type: 'airboom', pix: true, x, y, z: Z + 0.3, boomT: 0, scale: 1.25, done: true, vz: spd0 * 0.45, vy2: Y > 3 ? -2 : 0, ph: Math.random() * 6 });
      if (Y < 4) columnaBomba(x, 0, Z + 0.5, !esTierraEn(x, run.dist + Z));
      for (let i = 0; i < 5; i++) obstacles.push({
        type: 'airboom', pix: true, x: x + (i - 2) * 2.8 + (Math.random() - 0.5) * 1.5, y: y + Math.random() * 3, z: Z + 0.5 + i * 0.7,
        boomT: -i * 0.08, scale: 0.55 + Math.random() * 0.3, done: true, vz: spd0 * (0.3 + Math.random() * 0.35), ph: Math.random() * 6,
      });
      const ps = proj(x, y, Z);
      const FUEGO = ['#fff1c8', '#ffd27a', P.accent, P.warn, '#c0461f'];
      for (let i = 0; i < 60; i++) {
        const ang = Math.random() * 6.283, sp = 40 + Math.random() * 160;
        parts.push({ x: ps.x, y: ps.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp * 0.7 - 25,
          life: 0.35 + Math.random() * 0.55, c: FUEGO[i % FUEGO.length], r: 1.5 + Math.random() * 2.5 });
      }
      for (let i = 0; i < 18; i++) parts.push({ x: ps.x + (Math.random() - 0.5) * 18, y: ps.y + (Math.random() - 0.5) * 8,
        vx: (Math.random() - 0.5) * 30, vy: -20 - Math.random() * 30, life: 1.1 + Math.random() * 0.9,
        c: i % 3 ? '#3a3a36' : '#5a5a54', r: 2.5 + Math.random() * 3 });
      obstacles.push({ type: 'humo', done: true, x, y: 0, z: Z + 2, humoT: 0, humoMax: 7 });
      run.shake = Math.max(run.shake, 14);
    }

    // AVERIADO (campaña): el golpe que en arcade revienta, aca solo SACA DE COMBATE. Nada de
    // bola de fuego ni pedazos — humo gris y negro del motor, el impacto se escucha, y la
    // cinematica del relevo cuenta el resto (el avion vuelve averiado; norma 3/8, GUION_2).
    function dmgFX() {
      // EL GOLPE TIENE QUE PEGAR (playtest 4/8): sin bola de fuego, la pegada la ponen la
      // sacudida de camara a fondo, el trueno seco del impacto y las CHISPAS del metal —
      // recien despues queda el humo, que es el que cuenta "roto pero volando".
      sfxOne('exSmall');
      boom(0.22, true);                        // trueno seco: chapa golpeada, no explosion
      run.shake = 6;
      const ps = proj(plane.x, plane.y, PZ);
      for (let i = 0; i < 10; i++) {           // chispas: cortas, rapidas, calientes
        const ang = Math.random() * 6.283, sp = 60 + Math.random() * 90;
        parts.push({
          x: ps.x, y: ps.y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 20,
          life: 0.16 + Math.random() * 0.2, c: i % 2 ? P.accent : '#ffd9a0', r: 1 + Math.random(),
        });
      }
      const HUMO = ['#5a6068', '#7d858d', '#2e343a'];
      for (let i = 0; i < 22; i++) {
        const ang = Math.random() * 6.283, sp = 10 + Math.random() * 26;
        parts.push({
          x: ps.x + (Math.random() - 0.5) * 8, y: ps.y + (Math.random() - 0.5) * 6,
          vx: Math.cos(ang) * sp - 14, vy: Math.sin(ang) * sp - 46 - Math.random() * 30,
          life: 0.9 + Math.random() * 0.9, c: HUMO[i % HUMO.length],
          r: 1.5 + Math.random() * 2.4,
        });
      }
      engineOff();
      beep(140, 0.6, 'sawtooth', 0.05, -30);   // el motor tosiendo, no la explosion
    }

    // ERRAR LA SUELTA NO ES UN DERRIBO (pedido del autor, 27/9): "no hay que asumir que errar la bomba
    // es eliminar al avion, es perder la partida siempre que no te queden chances". El avion que erro
    // esta sano — si queda otro en la fila toma la pasada (relevo `solo`); si no, se pierde la mision
    // y se reinicia, sin chapa rota, sin explosion y sin DERRIBADO.
    const erroSuelta = c => c === 'death_fallo_blanco' || c === 'death_suelta';

    function die(cause) {
      if (exoPil) { if (!exoAguanta(cause)) terminarExoPil('choque', cause); return; }   // (el misil choco: revienta el misil, no el avion)
      if ((exoR5 && exoSaleT >= 0) || (escFin && escFin.pego)) { plane.y = Math.max(plane.y, 6); if (plane.vy < 0) plane.vy = 0; return; }   // (el Exocet ya pego: la mision esta ganada — se mira la pasada de los A-4, no se muere)
      if (arosOn()) arosSys.cortar();   // (5/12: los aros de DESTREZA vuelven al primer verde)
      if (libro && libro.tut) libro.desde = tutSys.estado().paso;   // (25/11: REINTENTAR retoma el tutorial en este paso)
      // (28/11: …y si el buque ya cayo, el reintento retoma el ESCAPE sin volver a bombardear — ver abrirTutorial)
      if (libro && libro.tut) libro.hundio = !!run.climaxHecho || blancoSys.escapando() || !!blancoSys.estado().hundido;
      if (S.state === 'play' || S.state === 'landing') rankingFin();   // (el RANKING de Steam, 30/11: la corrida que termina)
      setState('dead'); deathCause = cause; deathT = 0; retrySel = 0;   // (REINTENTAR arranca siempre en SI)
      // …y POR QUE: la bomba errada se explica por su ultimo veredicto sobre el buque
      deathPorque = derrota(cause, blancoSys.estado().res, blancoSys.estado().bomba);
      // …Y SI SE ERRO PERO SE DEJO DAÑO (D3 del autor, 20/10): la mision se pierde igual, pero la
      // pantalla no dice solo "erraste" — dice lo que la escuadrilla le saco al buque.
      if (erroSuelta(cause)) {
        const r = blancoSys.resumenSistemas();
        const extra = r.fuera.length ? T('sis_pero').replace('{l}', r.fuera.join(' · '))
          : r.danado.length ? T('sis_pero_danado').replace('{l}', r.danado.join(' · ')) : null;
        if (extra) deathPorque = Object.assign({}, deathPorque, { extra });
      }
      // …la pantalla ya esta en negro (el de la pasada errada): sube directo, sin "show del destrozo"
      // (y el EXOCET perdido —desviado o sin lanzar—, 23/11, el autor: "directamente muestre pantalla de has perdido")
      const exoPerdido = cause === 'death_exocet_errado' || cause === 'death_exocet_tarde' || cause === 'death_sin_contacto';   // (y el Neptune sin contacto, 25/11)
      if (erroSuelta(cause) || exoPerdido) deathT = DEATH_REVEAL;
      // POR LA PATRIA: el derribado ES el fin del "nivel" → estrellas por puntaje. En campaña/ciclo
      // morir es fracaso (no se cumplio el objetivo): sin estrellas.
      deadStars = gameMode === 'survival' ? starsFor(Math.floor(run.score), SURVIVAL_PAR) : 0;
      deadBg = (Math.random() * screens.LOSE_BG_N) | 0;
      factIdx = (factIdx + 1) % L().facts.length;
      // campaña: el ultimo avion tampoco explota — la escuadrilla entera quedo averiada y la
      // mision se pierde (la pantalla de fin lo dice); en arcade, el derribo clasico
      if (erroSuelta(cause) || exoPerdido) { /* sano: nada que romper */ }
      // (…salvo un CHOQUE, que en campaña tambien revienta — 8/10, ver onDeath)
      // EL ULTIMO AVION EXPLOTA (8/10, el autor: "si me queda un solo avion y me da un misil, debo explotar
      // antes de mostrar la pantalla de perder"): el averiado que vuelve a la base es para el que tiene
      // quien lo releve; el ultimo no vuelve — revienta, y recien despues la pantalla.
      // COMO CAE, SEGUN QUE LO BAJO (12/10, el autor): el misil revienta en el acto; la bala y el
      // antiaereo lo PRENDEN FUEGO y cae — a la vista, en llamas, y en la caida te podes eyectar
      // (empezarCaida). El choque revienta donde pego, como siempre.
      // FUERA DE LA CAMPAÑA, AL AZAR (16/10): explota o se prende fuego, el piloto salta 3-4 de cada 5,
      // y despues revienta en el aire o cae en llamas (core/fx.js `derribar`, DERRIBO en data/tuning.js)
      else if (derriboAlAzar(cause)) derribo = derribarLog(plane, tipoDerribo(cause), avionPropio());
      else if (tipoDerribo(cause) === 'bala' && plane.y > 1.5) empezarCaida();
      else if (tipoDerribo(cause) === 'choque') derribo = choqueArrastre(cause);   // (el arrastre, 4/12)
      else crashFX(tipoDerribo(cause));
      // EL RECORD (S2): en las herramientas no se toca ni en memoria — si solo se salteara el
      // localStorage, el HUD mostraria un record que se evapora al cerrar el juego.
      //
      // …y SOLO LO HACE «POR LA PATRIA», que es el unico modo donde el HUD lo muestra (ver el
      // bloque del record en render/hud.js). El numero es uno solo y global: mientras lo escribia
      // cualquier modo, una corrida de CICLO o del ARENA podia inflar el maximo que despues se veia
      // en otro lado. Un record que se hace en un modo y se luce en otro no es un record.
      if (gameMode === 'survival' && !sinRastro() && Math.floor(run.score) > best) { best = Math.floor(run.score); try { localStorage.setItem('rasante_frontal_best', best); } catch (e) { } }
    }

    // ---------------- LA CAIDA EN LLAMAS (12/10) ----------------
    // El autor: "si es bala o antiaereo, prenderse fuego y caer". Hasta aca el avion DESAPARECIA: el
    // estado 'dead' deja de dibujarlo, y solo quedaban los pedazos. Hoy es lo de la CAMPAÑA (que va
    // por el guion); fuera de ella el avion que se pierde es un `derribado` al azar (16/10, ver abajo).
    // La eyeccion a pedido (Q+E / L1+R1, con premio en POR LA PATRIA) se fue el 16/10: el autor la
    // quiere del dado ("de cada 5 aviones 3 o 4 se eyectaban").
    //
    // La caida es parte del 'dead' (el mundo sigue, la colision ya no corre): el avion sigue a la
    // vista, rolando y en llamas, y revienta recien al tocar el agua o el suelo (crashFX). `deathT` se
    // queda en cero mientras cae: el fundido y la pantalla de fin cuentan desde el impacto.
    let caida = null;      // { t, vy, roll, dir } mientras el avion cae en llamas
    let cabinaVuelve = false;   // se murio en la cabina: la camara salio a la de atras y vuelve en la proxima corrida
    // EL AVION QUE SE PIERDE AL AZAR (16/10), fuera de la campaña: lo que no es choque (misil, fuego) y
    // todavia esta en el aire. El objeto vive en el mundo (core/fx.js `derribar`); `derribo` es el del
    // ultimo avion, para que el fundido espere a que termine de caer.
    let derribo = null;
    // (la campaña y el libro de vuelo van por el GUION: ahi no se tira el dado. POR LA PATRIA, el
    // arcade y los modos sueltos, si — aunque tengan escuadrilla con nombre)
    const derriboAlAzar = c => gameMode !== 'campaign' && !libro && !erroSuelta(c) && tipoDerribo(c) !== 'choque' && plane.y > 1.2;
    /** La hoja con la que se dibuja: la del avion que venias volando (con roster, la skin del piloto). */
    const avionPropio = () => ({ sel: selPlane, idx: alMando(run) });
    function empezarCaida() {
      derriboLog.push('caida');
      caida = { t: 0, vy: CAIDA.VY0, roll: 0, dir: Math.random() < 0.5 ? -1 : 1 };
      // EL GOLPE: chapa, chispas y el primer humo — sin bola de fuego, que esa va al pegar abajo
      sfxOne('exSmall'); boom(0.18, true); run.shake = 6;
      const ps = proj(plane.x, plane.y, PZ);
      for (let i = 0; i < 12; i++) {
        const a = Math.random() * 6.283, v = 30 + Math.random() * 60;
        parts.push({ x: ps.x, y: ps.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, life: 0.35 + Math.random() * 0.3,
          c: Math.random() < 0.5 ? '#ffd27a' : '#ff8a3a', r: 1 + Math.random() });
      }
    }
    function stepCaida(dt) {
      caida.t += dt;
      deathT = 0;   // el fundido y la pantalla de fin cuentan desde el IMPACTO, no desde el golpe
      caida.vy = Math.max(CAIDA.VY_MAX, caida.vy - CAIDA.G * dt);
      plane.y += caida.vy * dt;
      plane.x += caida.dir * CAIDA.DERIVA * dt;
      caida.roll += caida.dir * CAIDA.ROLL * dt;
      run.mvRoll = caida.roll; plane.pitch = -1; plane.bank = 0;
      // EL FUEGO Y EL HUMO: llamas cortas pegadas al avion y la columna negra que deja atras
      const ps = proj(plane.x, plane.y, PZ);
      for (let i = 0; i < 3; i++) parts.push({ x: ps.x + (Math.random() - 0.5) * ps.k * 1.2, y: ps.y + (Math.random() - 0.5) * ps.k * 0.6,
        vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 18, life: 0.18 + Math.random() * 0.2,
        c: ['#fff1b0', '#ffc24a', '#ff7a2a'][i], r: Math.max(1, ps.k * (0.35 - i * 0.07)) });
      for (let i = 0; i < 2; i++) parts.push({ x: ps.x + (Math.random() - 0.5) * ps.k, y: ps.y,
        vx: (Math.random() - 0.5) * 10, vy: -14 - Math.random() * 12, life: 0.9 + Math.random() * 0.5,
        c: Math.random() < 0.6 ? '#2b2b28' : '#4a4a42', r: Math.max(1.4, ps.k * 0.5) });
      const wz = run.dist + PZ;
      const suelo = esTierraEn(plane.x, wz) ? alturaSuelo(plane.x, wz) + 0.5 : 1;
      if (plane.y <= suelo || caida.t > CAIDA.MAX_T) {
        plane.y = Math.max(plane.y, suelo);
        caida = null; run.mvRoll = 0;
        crashFX('choque');
        deathT = 0;
      }
    }
    // EL EMBUDO DE LA MUERTE. Todas las señales { death } de los sistemas (colision, roce,
    // combustible, misiles del radar, momentum) caen aca, y aca — en UN solo lugar — se decide
    // si es el fin (ultimo avion → derribado) o un RELEVO (queda escuadron: el companero asume).
    // Tener el embudo unico es lo que hace confiable la ventana de gracia: durante 'relevo' ni
    // flight ni collision corren, asi que no existe camino que pueda matar dos veces seguidas.
    function onDeath(cause) {
      // (el TRAILER: tools/trailer_preload.js, plano a plano; en el juego nadie lo toca)
      if (typeof window !== 'undefined' && window.__trailerInmortal) return;
      if (exoPil) { if (!exoAguanta(cause)) terminarExoPil('choque', cause); return; }   // (5/12: el que choca es el Exocet)
      if ((exoR5 && exoSaleT >= 0) || (escFin && escFin.pego)) { plane.y = Math.max(plane.y, 6); if (plane.vy < 0) plane.vy = 0; return; }   // (el Exocet ya pego: ver die)
      if (arosOn()) arosSys.cortar();   // (5/12: morir corta la racha de los aros — vuelve al primer verde)
      ultimaCausa = cause;   // la sonda __seawolf la muestra (un relevo no pasa por die)
      blancoSys.perdidos();   // (CICLO, 9/12: lo que la pasada tenia en juego se pierde con el avion)
      vibraChoque(cause === 'death_sea');   // EL MANDO: el golpe del derribo (en el agua, con el panzazo)
      // EL AVION VACIO TOCO ALGO (la eyeccion de las islas, `eyectoPend`): ahora si revienta, y lo que se cobra es la
      // eyeccion — el relevo con los puntos enteros, o el final
      if (eyectoPend) {
        const e = eyectoPend; eyectoPend = null;
        missiles.length = 0;
        islas.estallarAvion(tipoDerribo(cause) === 'misil', cause === 'death_sea');
        if (e.relevo && canRelevo(vidasJugables())) {
          squad.startRelevo(e.causa, undefined, true);
          setState('relevo');
        } else die(e.causa);
        return;
      }
      // LA MISION QUE NO DEJA CAER EL AVION (`sinMuerte` de data/missions.js, hoy el tutorial). Solo
      // donde se juega LA mision —campaña o selector—, nunca en POR LA PATRIA ni en los modos sueltos.
      const sm = (gameMode === 'campaign' || gameMode === 'cycle') && curMission() ? curMission().sinMuerte : null;
      if (sm) {
        // PUMA NO SE VA. La persecucion se deshace del lider cuando lo perdes o lo chocas —en el
        // resto de la campaña eso es un derribo y el lider se va con la corrida—, y aca la corrida
        // sigue: sin rearmarlo, M1 se quedaba sin Puma y sin la barra de SEGUIR hasta el final.
        // Perderlo no es un golpe: no te pego nada. Chocarlo si.
        if (cause === 'purs_perdido' || cause === 'purs_choque') persec.startPersec();
        if (cause !== 'purs_perdido') aguantarGolpe(sm, cause);
        return;
      }
      // LOS MISILES EN EL AIRE NO SE QUEDAN COLGADOS (19/10, el autor: "choque con 2 sidewinder, exploto el avion y
      // los sidewinder quedaron colgados ahi, mientras mi piloto se eyectaba"): en el relevo y el derribado nadie
      // los mueve, asi que los que venian cerca revientan en la misma bola y el resto se va
      for (let j = missiles.length - 1; j >= 0; j--) {
        const m = missiles[j];
        if (!m.done && Math.hypot(m.x - plane.x, m.y - plane.y, m.z - PZ) < 40) explodeAt(m.x, m.y, Math.max(m.z, PZ + 0.6), false, false, true);
      }
      missiles.length = 0;
      // SECO ES PERDER (PLAN_NAFTA_ALCANCE §3.8, decision del autor): sin relevo, porque el tanque es
      // de la corrida y el compañero heredaria el mismo cero — caerian uno detras del otro.
      if (cause === 'death_seco') { sinCombustible(); return; }
      // LAS ISLAS: la explosion en 3D (systems/islas/estallido3d.js), que se ve en TODAS las camaras —desde arriba
      // las del pasillo no existian—. En el prototipo revienta con cualquier causa (19/11, el autor)
      islas.estallarAvion(tipoDerribo(cause) === 'misil', cause === 'death_sea');
      // MORIR EN LA CABINA (20/11, el autor: "camara afuera a 3ra persona y explosion"): la camara sale a la de
      // atras para ver estallar el avion, y vuelve a la cabina en la corrida siguiente. No al errar la bomba, ni
      // al eyectarte o quedarte seco (ahi el avion no estalla).
      if (cabina.on && !erroSuelta(cause) && !/eyecto|seco|fuel/.test(cause)) {
        cabinaVuelve = true;
        if (islas.enPasillo()) islas.vistaAtras(); else cabina.on = false;
      }
      // EN CAMPAÑA, UN CHOQUE NO ES UN AVERIADO (8/10, el autor: "si un avion CHOCA fisicamente un
      // objeto, no puede detenerse ahi la camara y que el avion salga averiado — tiene que EXPLOTAR, y
      // si explota se pierde la mision"). Contra el agua, la tierra, un objeto o los palos del buque, el
      // avion revienta y la mision se reinicia: en la campaña nadie muere fuera del guion, asi que un
      // choque no puede costar un Fiel y seguir. Lo que no es choque (misiles, fuego) sigue averiado.
      // EL TUTORIAL NO TIENE RELEVO (25/11): morir es perder la etapa — REINTENTAR la arranca de cero
      // (26/11, el autor: "explota por cualquier cosa el avion… el tutorial debe tener vida infinita, al menos como antes,
      // o bastante resistente"): en el tutorial NADA lo voltea. Todo es un golpe que resta salud (nunca baja del piso) y
      // se sigue volando. Contra lo MACIZO —agua, ola, tierra, buque, lo construido— ademas se lo sube a una altura
      // segura: asi era antes con `sinMuerte` y por eso se sacó (25/11), el avion quedaba trabado golpeando cuadro tras cuadro
      // (lo que no es un golpe —errar la bomba, la nafta, eyectarse— sigue terminando la etapa como siempre)
      // (26/11, el autor: "lo dije en ISLA… en el resto de etapas no"): en LAS ISLAS (etapa 4) se muere, como el 25/11
      if (libro && libro.tut && !(curMission() && curMission().islas) && !erroSuelta(cause) && !/pulso|exocet|sin_|pasada|eyecto|fuel|seco/.test(cause)) {
        aguantarGolpe(TUT_GOLPE, cause);
        if (TUT_MACIZO.test(cause)) {
          const wz = run.dist + PZ;
          const suelo = esTierraEn(plane.x, wz) ? alturaSuelo(plane.x, wz) : 0;
          plane.y = Math.max(plane.y, suelo + (/buque|ship|mast|palos/.test(cause) ? 26 : 12));
          plane.vy = Math.max(0, plane.vy);
        }
        return;
      }
      if (libro && libro.tut) { die(cause); return; }
      // (5/12: va DESPUES del tutorial — antes estaba arriba y en las etapas 1-3 un mastil o los palos del buque mataban,
      //  contra la vida infinita del 27/11. Lo agarro tools/regresion.mjs)
      if (relevoRompe() && esChoque(cause)) { die(cause); return; }
      if (canRelevo(vidasJugables())) {
        // en campaña el lider NO revienta: queda averiado y vuelve (norma 3/8, GUION_2)
        // (fuera de la campaña, lo que no es choque cae al azar —`derribar`, 16/10— y no vuelve averiado)
        const perdido = derriboAlAzar(cause);
        const caido = perdido ? derribarLog(plane, tipoDerribo(cause), avionPropio()) : null;
        // (errar la bomba no rompe nada, 5/12: tampoco si llegara por aca — tools/regresion.mjs)
        if (!perdido && !erroSuelta(cause)) { if (relevoRompe()) dmgFX(); else if (tipoDerribo(cause) === 'choque') choqueArrastre(cause); else crashFX(tipoDerribo(cause)); }
        // LA MUERTE CUESTA PUNTOS (23/11, el autor: "si te matan perdes X cantidad de puntos que duela… siempre que siga
        // la partida"): una tajada del puntaje (PENA_MUERTE, data/tuning.js); eyectarse a tiempo la evita (`eyectar`)
        const pena = Math.round(Math.max(0, run.score) * PENA_MUERTE.PARTE);
        if (arrastre && !arrastre.fin && arrastre.t < 0.1) arrastre.pena = pena;   // (eyectarse en el arrastre la devuelve, 5/12)
        if (pena > 0) { run.score -= pena; popup(W / 2, 50, T('penaMuerte', { n: pena.toLocaleString('es-AR') }), P.warn, true); }
        // QUE TE BAJO (13/12, el autor via DEMO: "en la niebla no se que me mata"): en cada relevo, la causa en un cartel
        // —la misma frase del final (data/strings.js death_*)—, para aprender de que cuidarse sin esperar a perder la corrida
        if (!erroSuelta(cause) && T(cause) !== cause) cartel(T(cause), P.warn);
        squad.startRelevo(cause, undefined, perdido);   // la mision sigue: descuenta y prepara al companero
        relevoSuelto(caido);
        rebobinarSiCerca();
        setState('relevo');
      } else die(cause);
    }

    /** EL RELEVO DE LOS MODOS SUELTOS (17/10, el autor, solo POR LA PATRIA y CICLO DE MUERTE): con el
     *  avion que se pierde (`caido`, el derribado al azar de core/fx.js) la camara ya no se clava igual
     *  siempre —
     *    · SIN EYECCION: el que cae "baja velocidad y el de atras lo supera". La camara no frena: sigue
     *      con el que entra a la velocidad del vuelo, y el caido queda atras con el mundo.
     *    · CON EYECCION: la camara FRENA MAS — se queda mirando el salto del piloto hasta RELEVO_VER_EYEC
     *      despues, mientras el siguiente entra, y recien ahi acelera y sigue con el tuyo.
     *  Todo adentro del relevo (invulnerable): no toca el juego ni choca con nada. Un choque contra un
     *  objeto (sin `caido`) sigue como siempre. */
    function relevoSuelto(caido) {
      const rr = squad.relevo();
      if (!rr || !suelto()) return;
      if (!caido) return;
      // SIN REBOBINAR (12/12, el autor via DEMO: "No puede aparecer el avion apenas me matan el anterior y LUEGO hacer irse
      // la camara hacia atras. ESO NO debe pasar. no es real"): la muerte se ve entera —el primer tiempo del relevo, sin
      // saltearlo— y despues entra el siguiente como en PATRIA (la curva del relevo, de afuera a su puesto), con el mapa de
      // corrido. El CICLO ya no rebobina 160 m (9/12 y 11/12 quedan atras), ni cerca del buque (rebobinarSiCerca)
      if (caido.tEyecta < Infinity) rr.verHasta = caido.tEyecta + RELEVO_VER_EYEC;
      else rr.sigue = true;
    }
    const RELEVO_VER_EYEC = 1.0;   // segundos de camara frenada despues del salto del piloto

    /** MORIR ENCARANDO EL BUQUE TAMBIEN REBOBINA (13/11, el autor: "en CICLO DE MUERTE cuando mi avion muere a
     *  veces aparece otro inmediatamente al lado; tiene que ir la camara hacia atras y continuar con el
     *  siguiente, para darle tiempo de apuntar la bomba — no pasa siempre"). No pasaba siempre porque lejos del
     *  buque daba igual, y CERCA el que entraba lo hacia encima del blanco, sin ventana para soltar (el `sigue`
     *  de relevoSuelto lo pone al lado en el acto). Ahora, si el buque estaba adelante y a menos de la FILA, el
     *  de atras encara desde la fila (`enFila`, lo mismo que tras errar la suelta) y la camara vuelve por el
     *  pasillo: se ve el derribo un momento, y despues el REBOBINADO (el bloque del relevo, `rr.reb`). */
    function rebobinarSiCerca() {
      const rr = squad.relevo();
      if (!rr || !suelto() || runClimax() !== 'suelta' || !blanco.on) return;
      const est = blancoSys.estado(), d = blanco.z - PZ;
      // (…Y SI MURIO EN EL CRUCE MISMO, con el buque ya atras y sin veredicto, tambien — 13/11: si no, el buque
      // quedaba detras de la camara sin cruzarse y el pasillo seguia para siempre, "5.0 / 3.4 km")
      if (blancoSys.escapando() || est.hundido || blanco.negroT >= 0 || !(d > -BL_BLANCO.FILA_M) || d >= BL_BLANCO.FILA_M) return;
      if (d <= 0 && est.res) return;   // ya cruzado CON veredicto: eso lo cierra su propio sistema
      // (CICLO, 3/12: el derribo al lado del buque iba al blanco siguiente — siguienteBlanco sorteaba OTRA salida: otro mapa
      // y otro buque. 12/12, el autor via DEMO, probandolo: "la camara volvio, cambio el mapa y el buque desaparecio"; morir
      // cerca del buque deja el mismo mapa y el mismo buque: el que entra lo encara de nuevo desde la fila, como en PATRIA)
      // (12/12, sin rebobinar): la muerte se ve, el relevo avanza hasta RELEVO_ANTES_BUQUE como mucho, y al terminar el que
      // entra encara el MISMO buque desde la fila con el corte corto de siempre (reencareTrasChoque: enFila y fundido)
      reencareTrasChoque = true;
    }
    const RELEVO_ANTES_BUQUE = 150;   // metros: hasta aca puede llevar el relevo al que entra, nunca encima del buque

    /** El golpe que no mata: chispas y sacudon (el mismo `dmgFX` del avion que vuelve averiado),
     *  chapa que baja hasta el piso, y el margen del roce devuelto para que el agua no vuelva a
     *  cobrar en el cuadro siguiente. Durante la gracia no pasa nada: ni daño ni efecto. */
    let graciaGolpeT = -1;
    // EL TUTORIAL (26/11): que lo mata y como golpea lo demas (ver onDeath)
    const TUT_MACIZO = /^death_(sea|land|cliff|pared|mast|buque|ship|palos|tree|bldg|depot|radar|aagun|lcu|tower)$/;
    const TUT_GOLPE = { golpe: 25, piso: 25, gracia: 1.2 };
    const TUT_NAFTA_PISO = 60, TUT_NAFTA_RESERVA = 5, TUT_NAFTA_MITAD = 50, TUT_NAFTA_SEG = 1, TUT_NAFTA_TURBO = 0.5;   // (SEG: % por segundo que baja en el tutorial)
    let tutNaftaPrev = null, tutChanchaOK = false;   // % de tanque que el tutorial sostiene hasta el paso de la nafta (tutSys.naftaPendiente)
    const TUT_RAFAGA = 7;   // m/s de costado que empuja la rafaga de un globo con viento (sembrarPractica `viento`)
    function aguantarGolpe(sm, cause) {
      run.scrapeT = 0;
      // un reloj de OTRA corrida (run.t vuelve a cero al reintentar) no puede dejar al avion intocable
      if (graciaGolpeT > run.t + sm.gracia) graciaGolpeT = -1;
      if (run.t < graciaGolpeT) return;
      graciaGolpeT = run.t + sm.gracia;
      if (libro && libro.tut) tutGolpes++;   // (las estrellas del final del tutorial)
      dmgFX();
      run.golpeCausa = cause; run.golpeN = (run.golpeN | 0) + 1;   // (el cartel de la caja de SALUD)
      const antes = run.integ;
      run.integ = Math.max(sm.piso, run.integ - sm.golpe);
      run.hurtT = 0.6;
      if (run.integ < antes) popup(W / 2, 50, '-' + Math.round(antes - run.integ) + '%', P.warn);
      const av = curMission().avisos;
      if (!av) return;
      const tipo = antes > sm.piso && run.integ <= sm.piso ? 'piso'
        : cause === 'death_sea' || cause === 'death_land' ? 'agua' : 'choque';
      avisar(av, tipo);
    }

    /** UN AVISO DE UN BANCO (`tipo: 'AVISO'` de data/story.js): una linea al azar, sin repetir la
     *  anterior, por la caja de radio. `piso` salta siempre (pasa una vez por corrida); los otros
     *  respetan `av.cada`. Con una CHARLA en pantalla no se dice: la charla tapa la caja de radio. */
    const avisoUlt = {};
    let avisoT = -1;
    const esCondor = ln => ln.personaje === 'CÓNDOR' || ln.personaje === 'CONDOR';
    /** ¿Estamos lo bastante cerca de la base como para que entre la radio de Condor? Sin la perilla,
     *  llega siempre — que es como se comporto la campaña hasta hoy. */
    function condorLlega() {
      const ca = curMission() && curMission().condorAlcance;
      if (!ca || !(objectiveDist > 0)) return true;
      // EN LA IDA llega solo al principio: el final de la ida es el punto MAS LEJOS de casa. EN LA
      // VUELTA, desde la fraccion `desde` del regreso en adelante — el tramo que se acerca a la base.
      const f = run.dist / objectiveDist;
      if (f <= 1) return f <= ca.hasta;
      const fin = fases.finVuelta() / objectiveDist;
      return fin > 1 && (f - 1) / (fin - 1) >= ca.desde;
    }

    /** LAS LECCIONES DE LA MISION (M1_CAMBIOS 8, campo `lecciones` de data/missions.js). Una por vez
     *  y en orden: cada una espera a que el camino llegue a su `en` Y a que no haya nadie hablando
     *  —ni una charla ni una radio—. Asi el corte de Condor, la explicacion de Puma y el final de lo
     *  de SEGUIR salen encadenados aunque esten escritos en el mismo punto.
     *
     *  Con `foco` o `teclas` se congela el juego (la PAUSA DE DIALOGO de siempre, que ya espera
     *  cualquier tecla); sin ninguna de las dos es una linea de radio mas. Las lecciones NO pasan por
     *  `condorAlcance`: estan puestas a mano en su lugar, y el corte de Condor esta afuera a proposito. */
    /** UN CUADRO DE LA CARRERA (despegue jugable). El gas es la tecla de subir de siempre: apretada, la
     *  palanca sube y el avion acelera; a la velocidad de rotacion con el gas a fondo, levanta. Si se
     *  termina la pista antes, se vuelve a la cabecera con una linea de radio (en el tutorial, del Turco o
     *  del Pichon): no hay choque ni derrota en la pista. */
    function pasoDespegue(dt) {
      toT += dt;
      // (en el tutorial, quieto en la cabecera hasta que le piden el gas: tutSys.despegueEspera, 27/11)
      // LA CUENTA TAMBIEN EN EL DESPEGUE JUGABLE (5/12, el autor: "ponelo en los modos de juego, en etapa si queres no"):
      // fuera del tutorial (VIENTOS DEL ATLANTICO y toda mision con `despegueJugable`), 3-2-1 quieto en la cabecera y el
      // gas recien al ¡YA! — con el mismo beep del despegue automatico
      const enCuenta = !despTut() && toT < 3;
      if (!despTut()) { const cn = toT < 3 ? 3 - Math.floor(toT) : 0; if (cn !== toCount) { toCount = cn; cuentaBeeps++; beep(cn > 0 ? 520 : 980, 0.14, 'square', 0.06); } }
      if (enCuenta || (libro && libro.tut && tutSys.despegueEspera())) { carrera.spd = 0; carrera.dist = 0; carrera.gas = 0; }
      // EL GAS ES EL MISMO BOTON QUE EN VUELO (1/12, el autor: "el gas cuando despega es la L y cuando no despega es el otro?
      // tiene que ser un solo boton… LT es gas"): en SUAVE el gas es LT (SHIFT izq) y el stick arriba (W) es el que hace
      // levantar; en NORMAL/ESTABLE el gas sigue siendo el de subir, y levanta solo
      // (REGULADOR, 7/12): como SUAVE, con el gas de subir la palanca (RB / SHIFT izq)
      else { const suaveD = cfg.vert === 'planeo' || cfg.vert === 'planeo_m' || cfg.vert === 'reg', gasD = cfg.vert === 'reg' ? !!inp.gasUp || (inp.gasAx || 0) > 0.3 : !!inp.mant;   // (REGULADOR con mando: el stick der. arriba)
        if (cfg.vert === 'reg') {
          // (REGULADOR, 7/12): la palanca como en vuelo — se queda donde la dejas (SHIFT / TAB, LB + stick der.)
          // (12/12) continua, como en vuelo (core/muescas.js)
          pasoMuesca(run, dt, { sube: !!inp.gasUp, baja: !!inp.gasDn, eje: inp.gasAx || 0, barreS: REGULADOR.BARRE_S });
          pasoCarreraReg(carrera, dt, run.throttle, cfg.coast, !!inp.u);
        } else pasoCarrera(carrera, dt, suaveD ? gasD : !!inp.u, cfg.coast, suaveD ? !!inp.u : true); }
      // DESPEGANDO (6/12, core/despegue.js cuentaCarrera; 8/12 sin el numero, el autor: "no entiendo que significa el 2"): con la combinacion apretada
      { const suaveD = cfg.vert === 'planeo' || cfg.vert === 'planeo_m' || cfg.vert === 'reg', quietoC = enCuenta || (libro && libro.tut && tutSys.despegueEspera());
        const n = quietoC ? 0 : cuentaCarrera(carrera, suaveD ? !!(cfg.vert === 'reg' ? (run.throttle || 0) > 0.01 : inp.mant) && !!inp.u : !!inp.u);
        cartelSostenido('desp321', n > 0, T('tkDespegando', { n }), P.accent); }
      // APOYADO SOBRE LAS RUEDAS (18/11, "la sombra en la pista esta demasiado adelante"): a 1,2 m, como el despegue
      // automatico (core/state.js resetPlane). A 0 el dibujo quedaba hundido en la pista y la sombra corrida
      const RUEDAS = 1.2;
      run.spd = carrera.spd; run.dist = carrera.dist; plane.y = RUEDAS + carrera.y; run.throttle = carrera.gas;
      if (carrera.gas > 0.01) carrera.oyeGas = true;   // (7/12: desde aca suena EL ARRANQUE hasta que levanta — updateSfx)
      if (!carrera.aire) vibraMotor(carrera.gas);   // (7/12: el mando tiembla con el motor hasta que levanta — core/vibra.js)
      plane.x += (0 - plane.x) * Math.min(1, dt * 3);
      // EL TIRON EN LA CARRERA (5/12, core/despegue.js cabeceoCarrera): con el stick arriba (↑ / W) la trompa se levanta en
      // la pista, como el gas tiene su reloj — quieto en la cabecera o en la cuenta, no
      const quieto = enCuenta || (libro && libro.tut && tutSys.despegueEspera());
      // LE CUESTA SUBIR (9/12, core/despegue.js cuestaSubir; 12/12 intentoSubir, sin saltos de rana): tirando sin potencia
      // suficiente la trompa se queda arriba y el avion se aliviana apenas — "quiere y no puede"
      const intento = intentoSubir(quieto ? 0 : cuestaSubir(carrera, !!inp.u, cfg.vert === 'reg'), toT);
      plane.pitch += (cabeceoCarrera(carrera, !quieto && !!inp.u) + intento.dp - plane.pitch) * Math.min(1, dt * 7);
      plane.y += intento.dy;
      // (REGULADOR, 7/12): sin pista no se vuelve a la cabecera — el avion sigue tal cual, al ras del agua; si no levanta, el
      // roce (o la perdida, sin velocidad) hace lo suyo
      if (carrera.sinPista && cfg.vert === 'reg') {
        carrera = null; setState('play'); squad.beginExit(); llegarAPuerto();
        if (conAuto && suelto()) rutaSys.setLibre(run.dist + ARRANQUE.libreM);
        conAuto = false; autoAire = false;
        return;
      }
      if (carrera.sinPista) {
        const sc = SCENES[(curMission().avisos || {}).pista];
        const ln = sc && sc.lineas[carreraFallas % sc.lineas.length];
        carreraFallas++;
        carrera = nuevaCarrera(); cortarLoop('arranque');   // (7/12: la carrera de nuevo, el arranque de nuevo)
        run.spd = carrera.spd; run.dist = 0; plane.y = RUEDAS; run.throttle = 0; fadeT = 0.8;
        beep(180, 0.15, 'square', 0.05);
        cartel(T('tkSinPista'), P.warn);
        if (ln) decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
      }
      if (carrera.y > 0.5) run.gear = Math.max(0, run.gear - dt / GEAR_T);
      cam.x += (plane.x * 0.86 - cam.x) * Math.min(1, dt * 7);
      cam.y += (plane.y + 2.6 - cam.y) * Math.min(1, dt * 7);
      if (cam.y < 3.4) cam.y = 3.4;
      if (plane.y < 2.5 && run.spd > 12) polvoSuelo(plane.x, PZ, 0.6);
      engineFly(run.spd, false, 0.017 * Math.min(1, 0.3 + carrera.gas));
      // LA RADIO TAMBIEN CORRE EN LA CARRERA (21/11, el autor: "nunca frena y me dice que ejecutar para despegar; y nunca
      // sigue el dialogo in game del Turco"): el unico tickRadio del vuelo vivia en el bloque de 'play', asi que en la
      // cabecera la linea del Turco no se iba nunca — y el tutorial espera a que la radio se calle para explicar
      tickRadio(dt);
      stepTutorial(dt);
      // el rotulo se va cuando se cierra la primera pausa de dialogo (o a los 6 s, si no hubo ninguna)
      if (dlgPausa) dspVisto = true;
      else if (dspVisto || toT > 6) dspSale = Math.min(1, dspSale + dt / 0.6);
      if (enControl(carrera) && S.state === 'takeoff') {
        if (cfg.vert === 'reg' && conAuto && suelto()) rutaSys.setLibre(run.dist + ARRANQUE.libreM);   // (la zona libre de los sueltos)
        if (cfg.vert === 'reg') { conAuto = false; autoAire = false; }
        setState('play'); run.shake = Math.min(6, run.shake + 1);
        squad.beginExit();
        llegarAPuerto();
      }
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt; });
      prune(parts, p => p.life > 0); capParts();
      popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
      prune(popups, p => p.life > 0);
      run.shake = Math.max(0, run.shake - dt * 10);
      flags.anyPress = false; flags.backReq = false;
    }
    // ---------- EL TUTORIAL (systems/tutorial.js, data/tutorial.js) ----------
    /** Un cuadro del tutorial: le da al motor la foto del vuelo y hace lo que pide. Las lineas de un paso
     *  congelan el mundo con la MISMA pausa que las lecciones (velo, foco, teclas); el motor no se llama
     *  mientras el dialogo esta congelado, asi que cada linea sale cuando se acepto la anterior. */
    function stepTutorial(dt) {
      if (!libro || !libro.tut) return;
      if (tutFinT >= 0) { tutFinT -= dt; if (tutFinT < 0) tutFelicitar(); return; }
      if ((S.state !== 'play' && S.state !== 'landing' && !(S.state === 'takeoff' && (carrera || despTut()))) || dlgPausa || !tutSys.activo()) return;
      // LOS DIALOGOS REACCIONAN (18/11, el autor: "si me choco, que me diga 'tene cuidado'"): los golpes ya tienen
      // su banco (`avisos`, via aguantarGolpe); ROZAR EL AGUA sin chocar tambien se comenta, cada tanto
      if (S.state === 'play' && run.scrapeVib > 0.6 && run.t > tutRoceT && !radioVis()) {
        tutRoceT = run.t + 9;
        const sc = SCENES.AV_TUT_ROCE, ln = sc && sc.lineas[(Math.random() * sc.lineas.length) | 0];
        if (ln) decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
      }
      for (const o of obstacles) {
        // LA RAFAGA DEL GLOBO (26/11): pasando cerca de un globo con viento, el avion tambien se va para ese lado
        if (o.viento && !o.done && S.state === 'play' && Math.abs(o.z - PZ) < 22) plane.x += o.viento * TUT_RAFAGA * (0.4 + 0.6 * (o.racha ?? 0.5)) * dt;
        if (o.practica && !o._tutRoto && o.hp <= 0) { o._tutRoto = true; tutRotos++; }
        if (!o._tutPaso && o.z < PZ - 3) {
          o._tutPaso = true;
          if (!(o.hp <= 0) && !o.practica) tutPasados++;
          // ESQUIVADO: un blanco de practica que paso entero y lejos del avion (19/11, el RASANTE con globos)
          // (2/12: y yendo bajo — por encima de GLOBOS_ALTO los globos se pasaban solos)
          else if (o.practica && !(o.hp <= 0) && plane.y <= GLOBOS_ALTO && (Math.abs(o.x - plane.x) > 2.8 || Math.abs((o.y || 0) - plane.y) > 3)) tutEsquivados++;
        }
      }
      // LOS BLANCOS DE PRACTICA (`blancos` del paso): si no queda ninguno adelante, vuelven a salir —
      // errarle a todos no traba el paso
      const bl = tutSys.blancos();
      // (`bajo`, 2/12: los globos salen recien yendo por debajo de esa altura)
      if (bl && !(bl.bajo != null && plane.y >= bl.bajo) && !obstacles.some(o => o.practica && !o.done && o.hp > 0 && o.z > PZ + 4)) {
        tutSiembraT += dt;
        if (tutSiembraT > 1.2) { tutSiembraT = 0; sembrarBlancos(bl); }
      } else tutSiembraT = 0;
      // EL SIDEWINDER DE PRACTICA (`misil` del paso: 'frente' | 'cola', 23/11): uno por vez; cuando se va (esquivado o
      // reventado al lado, sin matar: collision.js `practica`) sale otro a los TUT_MISIL_S s
      // SI LA CONSIGNA DICE «LANZÁ EL MOMENTUM», LA BARRA ESTA (27/11, el autor: "si el tutorial me dice lanza momentum tiene
      // que cargarme la barra automaticamente")
      { const cg = tutSys.consigna(); if (cg && (cg.clave === 'tutC_momentum' || cg.clave === 'tutC_esquivaMom') && !cg.hecho && !tempo.active() && tempo.meterVal() < 1) tempo.llenar(1); }
      // (…y si se gasto sin esquivar lo que pedia —«esquivá con momentum» sigue en pantalla—, la carga vuelve en el acto)
      // LA NAFTA NO SE SECA ANTES DE ENSEÑARLA (27/11): hasta el paso de la nafta, piso de TUT_NAFTA_PISO
      // …y despues tampoco se seca nunca (27/11, el autor: "y explota cuando se queda sin nafta, horrible"): queda en la
      // reserva hasta que venga la Chancha
      // LA NAFTA BAJA EN TODO EL TUTORIAL, MUY LENTO (27/11, el autor: "que la gasolina descienda en todo el tutorial pero
      // MUY MUY LENTO, quiza 1% por segundo"): lo que el vuelo gaste de mas se devuelve —y si no gasta nada (etapas sin
      // COMBUSTIBLE), baja igual—; lo que SUBE (la Chancha) no se toca
      // (27/11, el autor: "la Chancha llego al final y NO pude recargar… esperar a la Chancha para seguir el dialogo y
      // finalizar"): la carga cuenta cuando estuviste ENGANCHADO y el tanque volvio a llenarse
      if (chancha.conectado() && run.fuel >= 85) tutChanchaOK = true;
      const naftaTut = !(curMission() && curMission().islas);   // (27/11: en LAS ISLAS la nafta y la Chancha son las del juego)
      // (27/11, el autor: "la nafta luego de escapar, que en el tutorial baje normal con un limite de 5%, asi justificamos que
      // este en rojo y que llamemos a la Chancha"): pasada la leccion de la nafta, gasta como en el juego (sin freno)
      const naftaLibre = tutSys.ensenaNafta() && !tutSys.naftaPendiente();
      if (naftaTut && !naftaLibre && tutNaftaPrev != null && run.fuel <= tutNaftaPrev && S.state === 'play') run.fuel = Math.max(0, tutNaftaPrev - (tutSys.ensenaNafta() ? TUT_NAFTA_SEG
        // (27/11, el autor: "que solo gaste nafta en poscombustion y despues baje MUY MUY MUY lento, 1% por minuto, en etapa 1 y 2")
        : run.boost ? TUT_NAFTA_TURBO : 1 / 60) * dt);
      // (27/11, el autor: "la nafta debe tener un limite maximo de gasto en el tutorial 1… que no tenga que reiniciar todo si
      // falla ahi"): en las etapas que NO enseñan la nafta, no baja de la mitad; en la 3, el piso de siempre
      const pisoN = !tutSys.ensenaNafta() ? TUT_NAFTA_MITAD : tutSys.naftaPendiente() ? TUT_NAFTA_PISO : TUT_NAFTA_RESERVA;
      if (naftaTut && run.fuel < pisoN) run.fuel = pisoN;
      // (27/11, el autor: "en etapa 1 nunca recargamos con la Chancha, por ende NUNCA deberia bajar nafta"): en las etapas
      // que no enseñan la nafta (sin Chancha), el tanque queda lleno

      tutNaftaPrev = run.fuel;
      // (…y el que llega ANTES de la charla, `misilPrimero`: sale apenas el paso empieza a esperar)
      const ma = tutSys.misilAntes();
      if (ma && S.state === 'play' && !missiles.some(m => m.practica && !m.done && m.z > 0)) tirarMisilPractica(ma);
      const mp = tutSys.misilPractica();
      if (mp && S.state === 'play' && !missiles.some(m => m.practica && !m.done && m.z > 0)) {
        tutMisilT += dt;
        if (tutMisilT > TUT_MISIL_S) { tutMisilT = 0; tirarMisilPractica(mp); }
      } else tutMisilT = 0;
      if ((run.misGolpe || 0) < tutMisGolpe) tutMisGolpe = run.misGolpe || 0;   // (una corrida nueva)
      if (run.misGolpe > tutMisGolpe) { tutMisGolpe = run.misGolpe; decirTut(mp === 'cola' ? 'TUT2_MISIL_COLA_TEDIO' : 'TUT2_MISIL_FRENTE_TEDIO'); }
      const a = tutSys.tick(dt, { alt: plane.y, techo: fases.techoRadar(RADAR_ALT), roza: run.scrapeVib > 0.6,
        misilVivo: missiles.some(m => m.practica && !m.done && m.z > 0 && m.t > 0.8),
        // (el mando rola con el stick derecho, que escribe rollAx y no rollL/rollR: cuenta igual — 18/11, "no puedo
        // pasar de rolar")
        inp: Object.assign({}, inp, { rollL: inp.rollL || inp.rollAx < -0.3, rollR: inp.rollR || inp.rollAx > 0.3 }),
        pasados: tutPasados, rotos: tutRotos, esquivados: tutEsquivados, misEsq: run.misEsq || {}, overheat: !!run.overheat, enVuelo: S.state === 'play',
        mv: run.mv || null, bombasVuelo: pmissiles.filter(p => !p.tanque).length, climaxHecho: !!run.climaxHecho, termina: tutTermina, pego: blancoSys.alarma() || !!run.climaxHecho,
        faltan: objectiveDist > 0 ? (objectiveDist - run.dist) / objectiveDist : 1, aterrizando: S.state === 'landing', tren: landDown, aterrizo: tutAterrizo,
        pausado: paused, secundaria: run.secundaria, secOps: ruedaOpciones(), momentum: tempo.active(), momentumLleno: !tempo.active() && tempo.meterVal() >= 1, chancha: tutChanchaOK, chanchaPedida: chancha.enCurso(),   /* (27/11: el paso se cumple con la carga HECHA, no al llamarla — "esperar a la chancha para seguir") */
        aguante: run.aguante === 1, aguN: run.aguN | 0, rasante: rasante.active(), sal: run.sal || 0, hielo: run.hielo || 0, temp: run.temp,
        chafitas: chapitasSys.nubesEnElAire().length > 0,
        marca: islas.marcado(), objIslas: !!islas.objetivoDe() && !islas.objetivoDe().vivo,
        vert: cfg.vert,   // (el GAS MODO: el paso del sostén es solo de SUAVE)
        radio: radioOcupada(),   // (la que habla y la que espera turno: la pausa no se abre encima de ninguna)
        // (el tablero entero en pantalla: el paso que marca indicadores lo espera — systems/tutorial.js)
        hud: (S.state === 'play' || S.state === 'landing' || (S.state === 'takeoff' && !!carrera)) && hudEntra >= 1 }, SCENES);
      if (!a) return;
      const decirLn = ln => ln && decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
      if (a.tipo === 'decir') {
        beep(430, 0.06, 'square', 0.04);
        decirLn(a.linea);
        lecFoco = { foco: a.foco, teclas: a.teclas, mando: a.mando, demo: a.demo };
        dlgPausa = true; retenerRadio(true); dlgT = 0; dlgTyped = 0;
        engineOff();
      } else if (a.tipo === 'mundo') {
        cfg.obstacles = a.paso.obstacles || 0;
        // lo que quedo de la practica anterior se va: cada paso arranca con sus blancos
        for (const o of obstacles) if (o.practica && !o.done) { o.done = true; o.z = -99; }
        if (a.paso.blancos) sembrarBlancos(a.paso.blancos);
        // lo que el paso necesita listo para enseñarse sin hacer esperar: las barras llenas, el RASANTE puesto
        // (para verlo), la nafta baja (para que la Chancha tenga sentido)
        for (const b of a.paso.llena || []) { if (b === 'momentum') tempo.llenar(); else if (b === 'chancha') chancha.llenarBarra(); }
        // los PODERES se prenden recien en el paso que los enseña (`poderes`): antes, volar bajo en la practica del
        // cañon abria el RASANTE sin que nadie lo explicara
        if (a.paso.poderes) cfg.poderes = true;
        // el vidrio ya salado para enseñar a limpiarlo (sin el cartel de la primera vez: lo explican ellos)
        if (a.paso.sal != null) { run.sal = Math.max(run.sal || 0, a.paso.sal); run.salAviso = true; }
        run.salTutK = a.paso.salRapido || 1;   // la sal que se junta al ras, apurada en el paso que la enseña
        run.tutVertK = a.paso.subeRapido || 1;
        run.tutRasAuto = !!a.paso.rasAuto;   // (1/12) la palabra RASANTE completa lanza el poder sola (systems/aguante.js)   // (1/12) la subida y bajada mas rapidas, en el paso que lo pide (systems/flight.js)
        run.hieloArribaTut = !!a.paso.hieloArriba;   // el paso del HIELO: arriba de las nubes tambien se junta
        if (a.paso.nafta != null && cfg.fuelOn) { run.fuel = Math.min(run.fuel, a.paso.nafta); tutNaftaPrev = run.fuel; }
        if (a.paso.chafitas) chapitasSys.ponerCargas(Math.max(run.chapitas | 0, a.paso.chafitas));   // las chafitas para practicar
        // LA PAUSA GUIADA (`abre`): el juego abre la pausa sola, en CONTROLES y en la pestaña que se explica
        if (a.paso.abre) {
          paused = true; pauseSel = 0; pauseView = 'controls'; pauseMsgT = -9;
          ctrlTab = Math.max(0, CTRL_CATEGORIAS.findIndex(c => c.id === a.paso.abre));
          if (a.paso.abre === 'mapa') { pauseView = 'mapa'; mapaCur = null; }   // LAS ISLAS: el MAPA de la pausa (marcar)
          engineOff(); beep(430, 0.07, 'square', 0.05, -80);
        }
      }
      else if (a.tipo === 'radio') decirLn(a.linea);
      else if (a.tipo === 'fin') {
        decirLn(a.linea);
        cfg.obstacles = 0;
        // (27/11, el autor: "etapa completa, convertir a verde con check como el resto de las cosas que suceden en el tutorial")
        cartel(T('tutEtapaOk'), '#8fd16a', null, { okF: 0 });
        tutFinT = 4;
      }
    }
    // EL SIDEWINDER DE PRACTICA del tutorial (pasos con `misil`, data/tutorial.js)
    const TUT_MISIL_S = 1.6;
    let tutMisilT = 0, tutMisGolpe = 0;
    if (typeof window !== 'undefined') window.__misdbg = () => missiles.filter(m => m.practica).map(m => ({ modo: m.modo, fase: m.fase, z: Math.round(m.z - PZ) })).concat([{ esq: run.misEsq || {}, golpes: run.misGolpe || 0 }]);
    function tirarMisilPractica(modo) {
      const b = { x: plane.x, y: plane.y, vx: plane.vx, vy: plane.vy || 0, spd: run.spd, pz: PZ };
      const m = modo === 'cola'
        ? lanzarCola({ x: plane.x + (Math.random() < 0.5 ? -3 : 3), y: plane.y + 1.5, z: PZ - 6 }, b)
        : lanzarFrente({ x: plane.x + (Math.random() * 4 - 2), y: Math.max(3, plane.y + 1), z: PZ + 260 }, b);
      m.practica = true;
      if (modo === 'cola') { m.rompe = T('tut_rompe'); m.voz = 'PICHÓN'; }
      missiles.push(m);
      sfxOne('lanzaMisil');
    }
    /** Una linea suelta de TUT_SCENES por radio (sin pausa). */
    function decirTut(id) {
      const sc = SCENES[id], ln = sc && sc.lineas[0];
      if (ln && !radioVis()) decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
    }
    /** Siembra los blancos de un paso: `n` en fila hacia adelante, repartidos de costado y a la altura del
     *  rasante (el caza, en tu linea: viene de frente). */
    let tutTermina = false;   // TERMINAR ETAPA, desde la pausa (la practica libre del tutorial)
    const TUT_REENCARE_EXTRA = 1500;   // m de mas en la otra pasada del tutorial (blanco.js REENCARE_M + esto)
    function sembrarBlancos(bl) {
      // EN TANDAS (21/11, el autor: "los globos a esquivar mas separados entre tandas, de 3, 2, 3"): `tandas` = cuantos
      // en cada una; adentro van seguidos (`paso`), y entre tanda y tanda queda `entre` de aire
      if (bl.tandas) {
        let z = BOMBA_Z_TOPE, k = 0;
        bl.tandas.forEach((n, ti) => {
          if (ti) z += (bl.entre || 150) - (bl.paso || 45);
          for (let j = 0; j < n; j++, k++, z += bl.paso || 45) {
            const x = plane.x + [0, -2, 2][j % 3];
            const y = bl.y === 'avion' ? Math.max(2.5, Math.min(14, plane.y)) : bl.y != null ? bl.y : 9;
            sembrarPractica(bl.tipo, x, y, z, !!bl.mueve, { real: bl.real, armado: bl.armado });
          }
        });
        return;
      }
      for (let k = 0; k < (bl.n || 1); k++) {
        // `linea`: en la linea del avion, apenas corridos (para ESQUIVAR, no para tirarles); `y`: a esa altura
        const x = bl.tipo === 'jet' ? plane.x : bl.linea ? plane.x + [0, -2, 2][k % 3] : [-5, 4, -1, 6, -6][k % 5] * (bl.ancho || 1);
        // (`y: 'avion'`: a la altura a la que vas, para esquivarlo de costado — 21/11)
        const y = bl.y === 'avion' ? Math.max(2.5, Math.min(14, plane.y)) : bl.y != null ? bl.y : bl.tipo === 'jet' ? Math.max(8, Math.min(16, plane.y)) : 9 + (k % 3) * 2;
        sembrarPractica(bl.tipo, x, y, BOMBA_Z_TOPE + k * (bl.paso || 45), !!bl.mueve, { real: bl.real, armado: bl.armado });
      }
    }
    /** LAS MARCAS DEL TUTORIAL: una flecha roja que late arriba de cada blanco de practica. Van sobre
     *  el mundo; en la pausa de una linea, encima del velo (lo que se explica no se tapa). */
    const MARCA_TUT = '#ff3b30';
    function marcasTutorial(tReloj) {
      if (!libro || !libro.tut) return;
      for (const o of obstacles) {
        if (!o.practica || o.done || !(o.hp > 0) || o.z <= PZ + 3) continue;
        const s = proj(o.x, o.y || 0, o.z);
        if (!(s.k > 0)) continue;
        // (21/11, el autor: "la mira de los globos u objetivos son demasiado gordos y se pierden con la mira, deben tener
        // otro color"): celeste y fina — la mira es naranja/acento, y el anillo del blanco no puede parecerse
        // (22/11, el autor: "los circulitos de los objetivos quitalos, dejale solo las flechitas rojas"): sin anillo
        const r = Math.max(4, (o.type === 'jet' ? 4.5 : 2.8) * s.k);
        ctx.save();
        ctx.fillStyle = MARCA_TUT; ctx.globalAlpha = 0.95;
        const ya = s.y - r - 2 - 1.5 * Math.abs(Math.sin(tReloj * 4));
        ctx.beginPath(); ctx.moveTo(s.x, ya); ctx.lineTo(s.x - 2.5, ya - 4); ctx.lineTo(s.x + 2.5, ya - 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
    /** LA PANTALLA DE GANASTE DEL TUTORIAL (18/11, el autor: "al finalizar, la pantalla de ganaste, que te felicite,
     *  con estrellas y algunos mensajes recomendados"): el recuento de siempre (screens.drawResults) con un `tut`
     *  adentro — titular, estrellas por los golpes y los consejos de la etapa. La tecla sigue a irAlEpilogo, que
     *  tilda la etapa y vuelve al menu del tutorial. */
    function tutFelicitar() {
      const m = libroDef(), ultima = libro.k === TUTORIAL_ETAPAS.length - 1;
      engineOff();
      // (2/12, el autor: "mi amigo termino la etapa 1, entro, salio y le quedo sin hacer"): la etapa queda HECHA aca, al
      // terminarla — antes recien al salir de los resultados, y salir por otro lado la perdia
      marcarEtapa(libro.k);
      lastRun = { mission: m, rows: [], stars: tutGolpes === 0 ? 3 : tutGolpes <= 2 ? 2 : 1,
        tut: { titulo: ultima ? 'tutFinTodo' : 'tutFinEtapa', golpes: tutGolpes,
          consejos: (m.consejos && (m.consejos[getLang()] || m.consejos.es)) || [],
          // (2/12, feedback de Mario: "PARA LO QUE SIGUE no queda claro"): la proxima etapa va aparte, abajo de los consejos
          proxima: ultima ? null : TUTORIAL_ETAPAS[libro.k + 1] } };
      resT = 0; resRow = 0;
      setState('results');
      sfxOne('lv1'); beep(880, 0.16, 'square', 0.06, 1200);
    }
    function stepLecciones() {
      if (suelto()) return;   // SIN DIALOGOS en los modos sueltos (autor, 16/10: "al menos por ahora")
      const m = curMission(), L = m && m.lecciones;
      if (!L || lecIdx >= L.length || dlgPausa || charla.hablando()) return;
      const lec = L[lecIdx];
      const pausa = !!(lec.pausa || lec.foco || lec.teclas);
      // la que pausa INTERRUMPE a un aviso de radio; la que no, espera a que se calle. La de la
      // APROXIMACION tambien interrumpe: el tramo dura unos segundos, y lo que venga sonando de la
      // vuelta (la Chancha nombrada, que dura nueve) ya no importa con la pista adelante.
      if (!pausa && lec.en !== 'aterrizaje' && radioVis()) return;
      const llego = lec.en === 'aterrizaje' ? S.state === 'landing'
        : S.state === 'play' && objectiveDist > 0 && run.dist / objectiveDist >= lec.en;
      if (!llego) return;
      lecIdx++;
      const sc = SCENES[lec.dice];
      if (!sc || !sc.lineas.length) return;
      const ln = sc.lineas[0];
      beep(430, 0.06, 'square', 0.04);
      decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
      if (pausa) {
        lecFoco = { foco: lec.foco || [], teclas: lec.teclas || [] };
        dlgPausa = true; retenerRadio(true); dlgT = 0; dlgTyped = 0;
        engineOff();
      }
    }
    /** Los que pueden repetirse mientras volas, y por eso respetan `cada`. Los otros —el giro, la
     *  chapa en el piso, la Chancha nombrada— pasan UNA vez por corrida y no hacen cola. */
    const ESPACIADOS = ['agua', 'choque', 'radar'];
    function avisar(av, tipo) {
      if (suelto()) return;   // SIN DIALOGOS en los modos sueltos (autor, 16/10: "al menos por ahora")
      const sc = SCENES[av[tipo]];
      // los diferidos llegan por reloj de pared: si el vuelo ya termino, la linea no tiene donde caer
      if (!sc || !sc.lineas.length || charla.hablando() || S.state !== 'play') return;
      if (avisoT > run.t + av.cada) avisoT = -1;          // reloj de otra corrida
      if (ESPACIADOS.includes(tipo) && run.t < avisoT) return;
      avisoT = run.t + av.cada;
      // HASTA DONDE LLEGA CONDOR (`condorAlcance`): lejos de la base sus lineas salen del banco. Si
      // el banco entero fuera suyo no se dice nada — la radio no llega, y eso es lo que significa.
      const bolsa = sc.lineas.filter(l => !esCondor(l) || condorLlega());
      if (!bolsa.length) return;
      let i = (Math.random() * bolsa.length) | 0;
      if (bolsa.length > 1 && bolsa[i].id === avisoUlt[sc.id]) i = (i + 1) % bolsa.length;
      avisoUlt[sc.id] = bolsa[i].id;
      const ln = bolsa[i];
      beep(430, 0.06, 'square', 0.04);
      decirRadio(ln.personaje + ': ' + dialogue.txtOf(ln), () => ln.cara);
    }

    // RF-15 — LA PASADA GASTADA. El otro camino por el que se pierde un avion, y el que define el
    // clímax: soltaste la ristra (o secaste el tanque buscando la linea) y tu corrida termino. No
    // moriste — por eso NO hay crashFX ni dmgFX acá: no explotó ni lo tocaron, se va con la panza
    // vacía y le toca al siguiente. Pero el avion sale de la partida igual, y esa es toda la
    // economia del modo: el escuadron son los INTENTOS contra el buque.
    //
    // Se apoya en el relevo de siempre (misma cinematica, misma cuenta, misma re-entrada a la
    // pasada con el daño al buque intacto). Sin escuadron que releve, el buque siguio navegando:
    // mision perdida por el embudo de siempre, que reinicia la mision COMPLETA — los aviones que
    // perdiste en el pasillo son intentos que no tuviste al llegar.
    function onPassSpent(sig) {
      if (canRelevo(vidasJugables())) {
        // el numeral que asume: startRelevo descuenta y despues calcula, asi que acá se mira una
        // vida mas adelante para poder NOMBRARLO antes de que empiece la cinematica
        const next = detras(run);
        // (tras errar la suelta lo dice el titular de la cinematica: ver drawRelevo)
        if (sig.spent !== 'suelta') cartel(T('pasada_turn', { c: squad.pilotName(next) }), P.accent);
        squad.startRelevo(sig.spent === 'seca' ? 'death_fuel' : (sig.why || 'pasada_why'), sig.spent);
        setState('relevo');
      } else die(sig.spent === 'seca' ? 'death_fuel' : (sig.dieWhy || 'death_pasada'));
    }

    // ¿El relevado se ROMPE o se MUERE? En campaña vuelve averiado (norma 3/8: los muertos los
    // decide el guion, no el gameplay) y en arcade es el derribo clasico — pero la fila
    // AL PERDER UN AVION de OPCIONES fuerza cualquiera de los dos en cualquier modo (RF-15.5).
    // Es tono, no cuenta: el avion sale de la partida en los dos casos.
    const relevoRompe = () => cfg.relevoFx === 'auto' ? squad.rosterActive() : cfg.relevoFx === 'dmg';

    // ---------- update ----------
    // update() es el ORQUESTADOR del frame: corre el prelude (tiempo, sonido, camara,
    // maquina de estados) y, si estamos jugando, encadena los tres sistemas en orden.
    // Un sistema devuelve true cuando disparo una transicion (objetivo cumplido o muerte):
    // ahi el frame se corta, igual que hacia el `return` suelto de la version monolitica.
    function update(dt) {
      // PRIMERA PERSONA (core/cabina.js): el PZ de la vista vigente, antes de que nada lo lea
      setPZ(enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA);
      // EL PULSO: el mundo corre CASI DETENIDO (PULSO.SLOW) pero el reloj de la prueba es de
      // pared — la mano del jugador compite contra el cronometro, no contra el mundo. Se escala
      // ACA, antes de que `dt` toque nada, para que TODO lo de atras del vidrio (el reloj de las
      // olas, el cabeceo del buque, los popups) quede dilatado en sincronia y sin relojes propios.
      // No se toca systems/tempo.js: el MOMENTUM es otro poder y sigue siendo del pasillo.
      // El factor NO es fijo: en el premio (Q3) el mundo DESHIELA hasta correr normal — la
      // dilatacion se suelta con la bomba. Lo decide el sistema (timeScale), que es el unico que
      // sabe en que compas de la cinematica esta.
      const dtReal = dt;
      run.dtReal = dtReal;   // el reloj de pared, para los efectos que no se dilatan (ver core/run.js)
      if (S.state === 'pulso') dt *= pulso.active() ? pulso.timeScale() : PULSO.SLOW;
      // …y LA CAMARA LENTA DEL DIRECTOR cuando una timeline corre sobre el vuelo normal (verbo
      // `tempo`; hoy, la maniobra filmada del menu MANIOBRAS).
      //
      // VA DESPUES DE `dtReal`, Y ESA ES TODA LA CUESTION. El reloj de una cinematica es de PARED
      // —lo dice el contrato de systems/cine.js— asi que una escena que dilata el mundo no puede
      // dilatarse a si misma. Puesto antes (primer intento, en el calculo del dt del cuadro) el
      // `tempo` se aplicaba TAMBIEN al reloj que mide la timeline: los dos relojes se estiraban
      // juntos, nada cambiaba en relativo, y las bandas negras se levantaban a destiempo. Ojo con
      // el nombre: `dtReal` no es el reloj de pared del sistema, es "el dt antes de los
      // reescalados de escena" — y por eso el orden de estas dos lineas importa.
      else if (S.state === 'play' && cine.active()) dt *= cine.tempo();
      // LAS ISLAS TODAVIA CARGANDO (19/11): si el avion se elige antes de que el mapa termine, el vuelo arrancaba
      // sobre negro y el avion caia. Ahora el cuadro ESPERA (nada corre) y se ve el cartel de carga (render, abajo).
      if (islas.enPasillo() && !islas.listo()) return;
      run.t += dt;
      prbTick();   // MODO PRUEBAS: las sondas agendadas con a.luego() (no hace nada sin S.test)
      // EL ZIGZAG (PLAN_PASILLO_ZIGZAG Z1): rehace la tabla del carril curvo, o la APAGA.
      //
      // VA ACA, SIN NINGUN `if` DELANTE, y esa es toda la decision de diseño: el sistema decide
      // adentro si hay trazado (mira el estado, el cfg y la mision). Puesto detras de una
      // condicion, existiria el camino en el que no se llama y la tabla queda encendida del
      // cuadro anterior — o sea, el mundo doblado adentro del ARENA. Apagar es la mitad
      // importante de este renglon.
      //
      // Lo unico que se paga por estar tan arriba es que la tabla se arma con el `run.dist` del
      // cuadro ANTERIOR (flightSystem lo adelanta mas abajo): 1,2 m a velocidad de crucero, que
      // sobre un radio de curva de 600 m no se ve ni midiendolo.
      zigzag.stepZigzag();
      // rotacion del fondo del lobby (no avanza jugando: solo mientras se elige)
      if (inLobby()) {
        ppalT += dt;
        if (ppalFade < 1) ppalFade = Math.min(1, ppalFade + dt / PPAL_FADE);
        if (ppalT >= screens.ppalSeg(ppalIdx, PPAL_ROT) && screens.PPAL_BG_N > 1) {
          ppalT = 0; ppalPrev = ppalIdx; ppalFade = 0;
          // sortea una DISTINTA a la actual: repetir se leeria como que no cambio
          let k = (Math.random() * (screens.PPAL_BG_N - 1)) | 0;
          ppalIdx = k >= ppalIdx ? k + 1 : k;
        }
      }
      // EL CRUCE TRANSONICO (PLAN_TRANSONICO V3): se compara la velocidad con la del cuadro
      // anterior. Es la unica forma de que sea un EVENTO — mirar `conoAmt` daria "hay cono", que
      // ya es verdad el cuadro siguiente y dispararia para siempre.
      if (S.state === 'play' && cfg.mach === 'todo' && cruzo(machPrev, run.spd)) {
        machRender.cruce();
        run.shake = Math.min(9, run.shake + 5);
        run.flash = Math.min(1, run.flash + 0.25);
        // EL ESTAMPIDO (23/11, el autor: "que realmente parezca que rompe la barrera del sonido"): era un sawtooth que
        // subia — un pitido. Ahora el BOOM doble de la onda N: un golpe seco grave, una explosion lejana encima y el
        // segundo golpe un instante despues; la musica se agacha y la rafaga del aire cierra
        boom(0.3, false); sfxOne('exHeavyDist', 0.9, true); duck(1.2);
        setTimeout(() => boom(0.2, false), 90);
        sfxOne('waveFly');
      }
      machPrev = run.spd;
      tickDuck(dt);                      // el ducking de la musica se recupera solo
      if (capasPista) intens = suavizar(intens, intensidadCruda(fotoIntensidad()), dt);
      fadeT = Math.max(0, fadeT - dt);   // fundido desde negro (se pinta al final de draw)
      cargaProgT = Math.max(0, cargaProgT - dt);   // la carga del programa (render/carga.js)
      if (S.state === 'play' && !exocetAvisado && !zonaLanzamiento() && exocetATiro()) {   // EXOCET A TIRO: una vez, al entrar (la zona del Invincible avisa sola)
        exocetAvisado = true; beep(880, 0.08, 'sine', 0.05, 300); cartel(T('exocet_atiro'), '#5ab4ff', T('exocet_atiro_sub'));
      }
      // el zumbido de la tarjeta de mision: suena mientras se ve, y se va solo al salir (audio.js)
      zumbido(S.state === 'story' && (dialogue.scene() || {}).tipo === 'TARJETA');
      // la zona del radar enemigo: green_radar alto con el barrido verde, bajito mientras sigas adentro
      // `cerca`: 0 a RV_RANGO por debajo del techo, 1 en el techo y por encima (la pantalla en verde)
      // LOS MODOS SUELTOS: la presion del mundo cuadro a cuadro, y el RADAR SIEMPRE (16/10): sin ruta no
      // hay "entrar en alcance", asi que el barrido verde y su sonido salen al empezar a volar
      if (suelto() && (S.state === 'play' || S.state === 'takeoff')) aplicarPresion(dt);
      if (S.state === 'play' && !islas.enPasillo()) { stepTurboPts(dt); stepBanco(dt); stepFallas(dt); }
      // LAS ISLAS: EL ARRANQUE EN FRIO (data/frio.js ARRANQUE) — con la base helada se sale con fallas mas seguido
      // (30/11: NO EN EL TUTORIAL — la etapa 4 es en las islas y salia con el altimetro NO FUNCIONA a mitad de la leccion)
      if (islas.enPasillo() && islas.listo() && !fallasFrioHechas && islas.climaAhora() && !(libro && libro.tut)) {
        fallasFrioHechas = true;
        const t = islas.climaAhora().temp, k = frio.arranqueK(t);
        if (!run.fallasFlota) run.fallasFlota = [];
        const fk = perfilDe(PLANES[selPlane] && PLANES[selPlane].key).fallasK * k;
        run.fallasFlota[alMando(run)] = tirarFallas({}, Math.random, fk);
        const tx = textoFallas(fallasDe(alMando(run)), getLang());
        if (tx) cartel(T(k > 1 ? 'frioArranque' : 'falla_avion'), P.warn, tx);
      }
      if (islas.enPasillo()) run.falCanon = falla('canon');   // el banco suelto: umbrales de puntos y la apertura en un momento seguro
      // (…recien AL SALIR de la zona sin radar del arranque — 18/10, el autor: "en POR LA PATRIA se escucha el
      // radar apenas arranca, en la zona fuera de radar, y no se ve": el sonido salia al empezar a volar y
      // el barrido, con razon, no. Ahora los dos esperan a `enAlcance`, que ya sabe de la zona libre)
      if (suelto() && S.state === 'play' && radarScanT < 0 && !rutaSys.hay() && rutaSys.enAlcance() && !islas.enPasillo()) { radarScanT = run.t; sfxOne('radarVerdeInicio'); }
      // LAS ISLAS (20/11, el autor: "el efecto del radar y demas debe ser igual a pasillo"): entrar a la zona de un
      // radar britanico es entrar al alcance del pasillo —el barrido verde, su sonido, la barra y las oleadas—;
      // salir lo apaga, y la proxima entrada vuelve a barrer
      // …Y CADA VEZ QUE TE VE (20/11, el autor: "el efecto al pasar al radar, que pasa un barrido por la pantalla con
      // el sonido, no esta sucediendo"): adentro de la zona se pasa el techo muchas veces; cada cruce de abajo hacia
      // arriba vuelve a barrer (si el barrido anterior ya termino). Y nunca con el fundido de entrada puesto: ahi no
      // se ve — espera a que se aclare.
      if (islas.enPasillo() && S.state === 'play') {
        const z = islas.radarZonaGb(), arriba = plane.y > fases.techoRadar(RADAR_ALT), claro = fadeT <= 0.05;
        const libre = radarScanT < 0 || run.t - radarScanT > world.ESC_TOTAL + 1;
        if (z && claro && libre && (radarScanT < 0 || (arriba && !islasArribaAntes))) { radarScanT = run.t; sfxOne('radarVerdeInicio'); }
        else if (!z) radarScanT = -1;
        islasArribaAntes = z && arriba;
      }
      // DETECTANDO: en la zona verde (arriba del techo, en alcance) y con la barra subiendo
      // EL MISIL QUE TE VIENE: el mas cercano de los enemigos (no la rafaga del Aden) suena mas fuerte y agudo
      { let dm = Infinity;
        if (S.state === 'play' && !paused) for (const m of missiles) {
          if (m.done || m.tipo === 'aden') continue;
          const d = Math.hypot(m.x - plane.x, m.y - plane.y, m.z - PZ);
          if (d < dm) dm = d;
        }
        misilCerca(dm); }
      // LA TORMENTA: relampagos, rayos y truenos mientras se vuela (systems/tormenta.js)
      // EL FRENTE DE TORMENTA (systems/frente.js): cambia el cielo escondido en su niebla (o en el blanco de la capa)
      if (!paused && (S.state === 'play' || S.state === 'relevo') && stepFrente(nubesAltas().blanco)) { applyCfg(CIELO_FUNDIDO); nocheSuave = CIELO_FUNDIDO + 0.5; }
      pasoTema(Math.min(0.1, dtReal || dt));   // (la mezcla del cielo, si la hay)
      if (cfg.sky === 'storm' && !paused && (S.state === 'play' || S.state === 'takeoff' || S.state === 'relevo' || S.state === 'landing')) stepTormenta(dt, HOR, W);
      run.fgzTormenta = cfg.sky === 'storm' ? fogonazoTormenta() : 0;   // (lo lee la ola gigante: render/world.js)
      detectando(S.state === 'play' && radarAlcance() && cfg.radar !== 'off' && plane.y > fases.techoRadar(RADAR_ALT) && !fases.sinRadarArriba(RADAR_ALT) && (run.detection > 0.01 || !!(libro && libro.tut)));   // (27/11: en el tutorial suena aunque nadie te busque)
      { const techo = fases.techoRadar(RADAR_ALT), RV_RANGO = 14;
        zonaRadar(S.state === 'play' && radarAlcance() && (rutaSys.hay() || suelto() || islas.enPasillo()), radarScanT >= 0 ? run.t - radarScanT : 99,
          (plane.y - (techo - RV_RANGO)) / RV_RANGO, run.detection > 0.001 || !!(libro && libro.tut && plane.y > techo)); }   // (bajito hasta que dice DETECTANDO)
      // FOGONAZO (D3): se apaga solo, rapido. Va acá y no en un sistema porque tiene que correr en
      // TODOS los estados — la explosión que te mató sigue destellando mientras caés.
      run.flash = Math.max(0, run.flash - dt / FLASH_T);
      updateSfx(dt, { state: S.state, cfg, plane, boost: run.boost,
        // (7/12: el motor sigue al gas; y "si el avion esta frenado sin nada de gas el ruido a motor no debe estar": con el
        // freno puesto y sin pedir gas, callado — aunque la palanca quede en FRENO_GAS para volver al soltar)
        arranque: S.state === 'takeoff' && (carrera ? !!carrera.oyeGas && !carrera.aire : ruedasAuto()),   // (8/12: tambien en el despegue automatico)   // (7/12: starting_up, data/sfx.js)
        motorK: cfg.vert === 'reg' ? (inp.brake && !inp.gasUp && !(inp.gasAx > 0) ? 0 : motorSon(run.throttle || 0)) : 1,
        // (23/11: la condicion del cañon misma, systems/flight.js `gunVivo`; con la mira el gatillo LANZA — no suena el cañon)
        // (7/12: cada campo en su renglon — pegados detras de un comentario quedaban comentados y la metralla no sonaba)
        firing: inp.fire && !!run.gunVivo,
        overheat: run.overheat, metralla: run.metralla, canon: !!run.canon, soldiers, alarmaBuque: blancoSys.alarma(),
        // (21/11, el autor: "el sonido de las balas lo reproducis cuando no me estan disparando… tiene que sonar cuando las
        // balas salen desde el barco"): suena mientras dura una RAFAGA recien disparada (systems/artilleria.js `rafaga`,
        // y en las islas teatro.js `fuegoCerca`) — las balas, la chapa y el agua, al azar adentro de esa ventana
        // (3/12, el autor: "cuando me acerco y el avion me dispara no suenan, deberian"): tambien el cañon ADEN del Harrier
        // (systems/caza.js, tipo 'aden') y las trazadoras de tierra mientras vienen hacia vos
        // (5/12, el autor: "debe empezar … luego de casi 1 seg desde el primer disparo desde el buque y que tengo las balas
        // cerca"): el buque de LA SUELTA ya no suena al disparar (`rafaga`) sino cuando sus balas estan cerca —ARTILLERIA.SUENA
        // por delante, ~0,9 s despues del tiro— y sigue mientras van llegando
        fuegoBuque: islas.fuegoBuque() || escapeSys.sonando()
          || missiles.some(m => !m.done && (m.tipo === 'aden' || (m.tracer && m.z > PZ && m.z < PZ + (m.buque ? ARTILLERIA.SUENA : 160)))),   // (27/11: y la de popa del escape)
        fuegoCompas: (() => { const f = fuegoCompas; fuegoCompas = false; return f; })(),   // (6/12: las rafagas de los compañeros)
        tempo: tempo.active(), freno: run.mv === 'cobra' || run.mv === 'cobrainv' });   // loops con fade
      silbidoCaida(S.state === 'play' && !paused ? run.caeSin || 0 : 0);   // (1/12: el silbido de la caida sin sosten)
      // camara CERCA: interpola hacia el objetivo; fuera de vuelo (o al morir) vuelve sola a 1
      // para que cada entrada a play arranque con zoom-in suave y sin saltos entre estados
      const camZt = 1;   // ver CAM_ZOOMS: el zoom por raster quedo desactivado
      camZ += (camZt - camZ) * Math.min(1, dt * 3.5);
      // GIRO LIBRE del horizonte ([Q]/[E]). Va ACA ARRIBA, antes de que la maquina de estados
      // empiece a cortar el cuadro con sus `return`, y no junto al vuelo: en cuanto el estado deja
      // de ser 'play' —relevo, derribado, climax— la funcion lo devuelve a cero SOLA, y eso solo
      // pasa si se la llama. Muriendo a mitad de tonel el angulo quedaba congelado y el mundo
      // pegaba el volantazo al recuperar el control.
      // No devuelve nada: es puro dibujo, no puede matarte, asi que no entra en el embudo de
      // señales del vuelo.
      // el mando manda un eje ANALOGICO (stick derecho) y el teclado un ±1: gana el que este
      // pidiendo algo, asi los dos conviven sin que el que esta quieto pise al otro.
      stepHorizon(dt, inp.rollAx || (inp.rollR ? 1 : 0) - (inp.rollL ? 1 : 0));
      // LA SEÑA ARMADA espera su direccion SENAL_ARMADA_T; sin ella, no sale nada.
      if (senalArmada && S.state === 'play') {
        senalArmada.t += dt;
        const lado = inp.l && !inp.r ? -1 : inp.r && !inp.l ? 1 : 0;
        if (lado && run.senalT <= 0) lanzarSenal(senalArmada.sn, lado);
        else if (senalArmada.t > SENAL_ARMADA_T) senalArmada = null;
      } else senalArmada = null;
      // LA SEÑA EN CURSO: la pose del gesto.
      if (run.senalT > 0 && S.state === 'play') {
        run.senalT = Math.max(0, run.senalT - dt);
        const p = poseSenal(run.senal.gesto, 1 - run.senalT / run.senal.t, run.senalDir);
        run.senalBank = p.bank; run.senalPitch = p.pitch; run.senalRot = p.rot;
        if (run.senalT <= 0) run.senal = null;
      } else { run.senalT = 0; run.senal = null; run.senalBank = 0; run.senalPitch = 0; run.senalRot = 0; }
      // LA MIRA DE LOS TANQUES, como la de la bomba (27/9): con la MIRA puesta ([F] / clic derecho)
      // se ven tambien sus caidas y [B] los TIRA al apretarla — el gatillo de los tanques, como
      // ESPACIO es el de la bomba. Sin la mira, [B] sola sigue siendo mantener-apunta, soltar-tira.
      // Un [B] que ya tiro con la mira no vuelve a tirar al levantarse. La de la bomba vive en
      // flight.js. Fuera del pasillo no se apunta nada, y el que vuelve con la tecla ya levantada
      // no tira solo.
      run.secFija = !!run.soloExocet && exocetCargado();   // (el Exocet como unica arma: fijo, aunque cuelgue un tanque)
      if (S.state === 'play') {
        const b = !!inp.tanq;
        if (inp.apunta) { if (b && !run.tanqAntes) { soltarTanquesAccion(); run.tanqHecho = true; } }
        // (12/12, el autor: sin la mira levantada no se suelta nada — SIN PREPARAR en el estante, como la bomba en flight.js)
        else if (b && !run.tanqAntes) run.sinPrep = SIN_PREP_S;
        if (!b) run.tanqHecho = false;
        run.tanqAntes = b;
        // (sin nada que soltar —el Neptune y los que no llevan armas ni tanques— no hay mira: 25/11)
        run.apuntaTanque = (b || (!!inp.apunta && run.secundaria !== 'nada')) && !(run.sinBombas && !run.mslMax && !run.soloExocet && !naftaSys.hayTanque());
      } else { run.apuntaTanque = false; run.apuntaBomba = false; run.tanqAntes = false; run.tanqHecho = false; }
      // LA CARGA DE LA GRANADA: sube mientras se apunta y vuelve a cero cuando no (el tiro del cuadro
      // en que se solto la tecla ya la uso: flight.js y el bloque de arriba corren antes que esto
      // vuelva a mirarla, en el cuadro siguiente)
      run.cargaBomba = run.apuntaBomba ? Math.min(1, run.cargaBomba + dt / BOMBA_CARGA_T) : 0;
      run.cargaTanque = run.apuntaTanque ? Math.min(1, run.cargaTanque + dt / BOMBA_CARGA_T) : 0;
      if (senas && S.state === 'play') senas.t += dt;   // el compañero que te hace señas
      if (senalGlobo && S.state === 'play') { senalGlobo.t += dt; if (senalGlobo.t > senalGlobo.sn.t + SENAL_GLOBO_T) senalGlobo = null; }
      else senalGlobo = null;
      // EL CLIMA DE LAS ISLAS (systems/islas/clima.js) manda la lluvia, la nieve y la tormenta del pasillo —y con
      // ellas su sonido—; al salir de las islas vuelven las de antes
      climaIslas();
      stepRain(dt);   // igual que el horizonte: arriba de los early-return, o se congela en el relevo
      // stepSpray(dt);  — desactivado: el rebote de gotas no convencia visualmente
      // NIEBLA: los bancos se arman y se consumen con run.dist. Los avisos salen de un pulso de un
      // cuadro, no de mirar el estado — asi no hay forma de que el cartel salga dos veces.
      stepFog();
      // EL ESCUDO se llena solo (ESCUDO en core/damage.js). Arriba de los early-return, como la
      // lluvia: el pasillo y los tres climax cortan el cuadro con `return`, y el escudo es de todos.
      damage.tickEscudo(dt);
      if (S.state === 'play') {
        if (tookEntry() && !fogWarned) { fogWarned = true; cartel(T('fogIn'), P.warn); sfxOne('waveFly'); }
        // (la salida no se anuncia: el jugador ve que la niebla se fue — 28/9)
        if (takeExit()) fogWarned = false;
      }

      // EL DESPEGUE JUGABLE: la carrera con el gas (core/despegue.js) en vez de la animacion
      // (8/12, el autor: "el cartel de despegando no se va mas"): fuera de la carrera se apaga siempre — salir de la pista por
      // cualquier puerta (sin pista, relevo, pausa al menu) lo dejaba sostenido para siempre
      if (!(S.state === 'takeoff' && carrera)) cartelSostenido('desp321', false);
      if (S.state === 'takeoff' && carrera) { pasoDespegue(dt); return; }
      // LAS ETAPAS SIN CARRERA (2 y 3) TAMBIEN ARRANCAN EN PAUSA (21/11, el autor: "en las etapas debe arrancar en pausa con
      // el texto amarillo arriba y el primer dialogo de pausa"): el tutorial corre desde la pista, y el rotulo se va al
      // cerrarse ese primer dialogo
      if (S.state === 'takeoff' && despTut()) { stepTutorial(dt); if (dspVisto || toT > 6) dspSale = Math.min(1, dspSale + dt / 0.6); }
      // despegue automático desde Puerto Argentino: el control llega a los 3 s
      if (S.state === 'takeoff') {
        toT += dt;
        const spdBase0 = Math.min(150, 62 + run.t * 2.8);
        run.spd = 6 + spdBase0 * Math.min(1, toT / 2.0);
        run.dist += run.spd * dt;
        // ACANTILADO: no hay rotacion ni ascenso — el avion ya esta arriba y lo que sigue es el
        // vacio. Sin acantilado, la carrera termina en el clasico tirar de la palanca.
        if (!cfg.cliff && toT > ROTA_AUTO && toT <= 3 && plane.y < 12) plane.y += 7.2 * dt;   // rotación y ascenso (el piloto automatico, despues)
        // TREN ARRIBA apenas despega. La señal es haber dejado el piso; con ACANTILADO no hay
        // rotacion (el avion ya esta en alto y lo que sigue es el vacio), asi que ahi manda el
        // reloj: se recoge al pasar el borde.
        if (cfg.cliff ? toT > 1.7 : plane.y > 1.2) run.gear = Math.max(0, run.gear - dt / GEAR_T);
        // EL MOTOR EN LA PISTA TAMBIEN SIN CARRERA (8/12, el autor: "el joystick cuando se prende el gas y esta despegando debe
        // vibrar, y ejecutar el sonido del motor"): mientras las ruedas ruedan, tiembla y suena el arranque (ruedasAuto)
        if (ruedasAuto()) vibraMotor(Math.min(1, run.spd / 60));
        // EL TIRON TAMBIEN EN EL DESPEGUE DE SIEMPRE (5/12, el autor: "no es solo tutorial, esta en todos los lugares donde
        // despego"): en la pista, el stick arriba (↑ / W) levanta la trompa como en la carrera jugable (core/despegue.js
        // cabeceoCarrera), y la rotacion del piloto automatico tambien se ve trompa arriba; despues, el piloto la nivela
        { const rota = !cfg.cliff && toT > ROTA_AUTO && toT <= 3 && plane.y < 12;
          const enPista = !cfg.cliff && plane.y < 2.5 && toT <= 3;
          const pObj = rota ? 0.55 : enPista && inp.u ? cabeceoCarrera({ aire: false, spd: run.spd }, true) : 0;
          plane.pitch += (pObj - plane.pitch) * Math.min(1, dt * 7); }
        cam.x += (plane.x * 0.86 - cam.x) * Math.min(1, dt * 7);
        cam.y += (plane.y + 2.6 - cam.y) * Math.min(1, dt * 7);
        if (cam.y < 3.4) cam.y = 3.4;
        // POLVO DEL CARRETEO, Y NO SOLO EL TUYO (13/9). Lo levantaba unicamente el lider, asi que
        // despegaban cinco aviones y cuatro pasaban por arriba de la pista sin tocarla. Los puestos
        // salen de `puestoFormacion` —el MISMO que dibuja render/squad.js— para que el polvo caiga
        // donde esta el avion y no donde estaba antes de la ultima vez que se movio la formacion.
        //
        // Cada uno levanta MENOS que el lider (0.45): estan mas lejos, y cinco columnas al mismo
        // volumen tapaban la pista entera. Y cada uno deja de levantar cuando SU rueda se despega,
        // no cuando se despega la tuya — los de atras rotan mas tarde, que es media escalera.
        const polvo = polvoSuelo;   // el emisor vive en core/fx.js, con sus hermanos
        if (plane.y < 2.5) polvo(plane.x, PZ, 0.6);
        if (run.squad > 1) {
          const slots = formationSlots(run.squad);
          for (let i = 0; i < slots.length; i++) {
            const pu = puestoFormacion(slots, i, plane.x, plane.y, run.t);
            if (pu.y < 2.5) polvo(pu.x, PZ + pu.dz, 0.45);
          }
        }
        // EL PILOTO AUTOMATICO de los modos sueltos (data/modos_sueltos.js ARRANQUE): despegado, el avion sigue
        // solo —a la altura de crucero, centrado— con otra cuenta: TOMAS EL CONTROL DEL AVION EN 3, 2, 1
        const auto = conAuto && autoAire && suelto() ? ARRANQUE.autoS : rotLibro ? LIBRO_AUTO_S : 0;
        if (auto && toT > 3) {
          const k = Math.min(1, dt * 1.6);
          plane.y += (AIR_START_Y - plane.y) * k; plane.x += (0 - plane.x) * k;
        }
        const cn = toT < 3 ? 3 - Math.floor(toT) : auto ? 3 - Math.floor((toT - 3) * 3 / auto) + 10 : -1;
        // (EN EL TUTORIAL no hay cuenta a la vista, asi que tampoco suena — 5/12, el autor: "hay sonido que te delata")
        if (cn !== toCount && cn >= 0 && cn !== 10 && !rotLibro && !despTut()) { toCount = cn; cuentaBeeps++; beep(cn % 10 > 0 ? 520 : 980, 0.14, 'square', 0.06); }
        // el TIPEO del rotulo: un tic chico cada dos letras mientras se escribe
        if (rotLibro) {
          const tot = rotLibro.lineas.reduce((a, l) => a + l.length, 0), n0 = Math.floor(rotLibro.t * hud.ROTULO_CPS);
          rotLibro.t += dt;
          const n1 = Math.floor(rotLibro.t * hud.ROTULO_CPS);
          if (n1 > n0 && n1 % 2 === 0 && n1 <= tot + rotLibro.lineas.length * hud.ROTULO_PAUSA * hud.ROTULO_CPS) beep(1900 + (n1 % 5) * 90, 0.012, 'square', 0.012);
        }
        engineFly(run.spd, false, 0.017 * Math.min(1, toT));
        if (toT >= 3 + auto) {
          if (conAuto && suelto()) rutaSys.setLibre(run.dist + ARRANQUE.libreM);   // y adelante, la zona sin radar ni nada
          conAuto = false; autoAire = false;
          // SIN CARTEL (pedido del autor, 12/9): que aparezca el HUD ya dice que el avion es tuyo.
          if (rotLibro) hudEntra = 0;   // (el del libro entra con un fundido)
          setState('play'); run.shake = Math.min(6, run.shake + 1);
          squad.beginExit();   // la formacion sale de plano detras de la camara (render/squad.js)
          llegarAPuerto();
        }
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt; });
        prune(parts, p => p.life > 0); capParts();
        popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
        prune(popups, p => p.life > 0);
        run.shake = Math.max(0, run.shake - dt * 10);
        flags.anyPress = false; flags.backReq = false;
        return;
      }

      // ---------- LA APROXIMACION FINAL (PLAN_MISION_CINCO_FASES §4) ----------
      // El espejo del despegue, y por eso vive al lado: es el otro momento en que el avion y la
      // pista se tocan. La diferencia es quien manda — el despegue es una animacion con cuenta
      // regresiva, y esto lo volas vos.
      // EL VIRAJE: corre el video y nada mas. Se saltea con cualquier tecla pasado el primer segundo,
      // y si el video no arranca (el build web no lo trae, un archivo que falta) se sigue solo: un
      // asset que falta nunca deja al jugador mirando negro.
      if (S.state === 'viraje') {
        if (virVid) {
          virVid.t += dtReal;
          const el = virVid.el;
          if (el.ended || (virVid.t > 1 && flags.anyPress) || (virVid.t > 2.5 && el.readyState < 2) || virVid.t > 40) finViraje();
        } else finViraje();
        flags.anyPress = false; flags.backReq = false;
        return;
      }
      if (S.state === 'landing') {
        // EL TUTORIAL YA ATERRIZO: el avion rueda hasta parar mientras se dice lo ultimo (stepTutorial cierra)
        if (tutAterrizo) {
          run.spd = Math.max(0, run.spd - 30 * dt); run.dist += run.spd * dt; plane.y = 0;
          engineFly(run.spd, false, 0.01);
          stepTutorial(dt);
          flags.anyPress = false; flags.backReq = false;
          return;
        }
        landT += dt;
        stepLecciones();   // la de la aproximacion final (`en: 'aterrizaje'`)
        stepTutorial(dt);
        // GAS Y CABECEO, con la misma cama del pasillo pero simplificada: aca no hay enemigos, no
        // hay racha y no hay viento. Lo unico que existe son las cuatro medidas.
        const gas = inp.u ? 1 : (inp.d ? -1 : 0);
        // (REGULADOR, 7/12, el autor: "con la mecanica del gas, si empiezo a frenar y estoy cerca del suelo el avion deberia
        // poder aterrizar"): la velocidad la manda LA PALANCA, como en vuelo (LAND_REG.SPD0 + SPD_GAS × gas), y el freno la
        // baja; el stick sigue siendo el cabeceo (la vy de abajo)
        if (cfg.vert === 'reg') {
          pasoMuesca(run, dt, { sube: !!inp.gasUp, baja: !!inp.gasDn, eje: inp.gasAx || 0, barreS: REGULADOR.BARRE_S });   // (12/12: continua)
          const tgt = LAND_REG.SPD0 + LAND_REG.SPD_GAS * run.throttle;
          run.spd += Math.max(-LAND_REG.FRENA, Math.min(LAND_REG.ACC, (tgt - run.spd) * 1.5)) * dt;
          if (inp.brake) run.spd -= LAND_REG.FRENO * dt;
        } else run.spd += (gas > 0 ? 34 : gas < 0 ? -30 : -7) * dt;
        // EL TREN FRENA, y ese es su precio (§4): sacarlo temprano te deja corto de velocidad, y
        // sacarlo tarde te deja llegando picado. No es un adorno — es la tercera medida.
        if (landDown) run.spd -= LAND_GEAR_DRAG * dt;
        run.spd = Math.max(18, Math.min(170, run.spd));
        run.gear = landDown ? Math.min(1, run.gear + dt / GEAR_T) : Math.max(0, run.gear - dt / GEAR_T);
        // EL DESCENSO ES UN OBJETIVO, NO UNA ACELERACION, y esto se aprendio mirando: con
        // `vy += fuerzas * dt` la velocidad vertical se desbocaba —el avion tocaba en tres
        // segundos de una aproximacion de doce— y encima el numero del HUD no paraba quieto, o
        // sea que la medida que hay que leer era la menos leible de las tres.
        //
        // Con un objetivo al que se tiende, el modelo dice lo que tiene que decir: la VELOCIDAD
        // decide si te hundis o flotas (lento te caes, rapido no bajas) y el cabeceo es la
        // correccion inmediata. Redondear con gas justo antes de tocar baja la vy: eso es la
        // recogida, y sale sola de esta cuenta sin ser un caso especial.
        const vyTgt = gas * 6 + (run.spd - 58) * 0.14 - 2.6;
        plane.vy += (vyTgt - plane.vy) * Math.min(1, dt * 2.2);
        plane.vy = Math.max(-20, Math.min(10, plane.vy));
        plane.y += plane.vy * dt;
        plane.x += (inp.l ? -1 : inp.r ? 1 : 0) * 22 * dt;
        plane.x = Math.max(-FLY_X, Math.min(FLY_X, plane.x));
        run.dist += run.spd * dt;
        cam.x += (plane.x * 0.86 - cam.x) * Math.min(1, dt * 7);
        cam.y += (plane.y + 2.6 - cam.y) * Math.min(1, dt * 7);
        if (cam.y < 3.4) cam.y = 3.4;
        engineFly(run.spd, false, 0.017);
        // polvo al pasar bajito: EL MISMO del carreteo, y ahora de verdad el mismo — antes era una
        // copia literal de la linea de alla, con todo lo que eso invita a que se separen.
        if (plane.y < 2.5) polvoSuelo(plane.x, PZ, 0.6);
        // TOCASTE. No hay forma de fallar el aterrizaje "del todo": tarde o temprano el avion baja,
        // y cuando baja se califica lo que hiciste. Es la regla del §4 escrita en el control de
        // flujo — no hay ninguna rama de este bloque que lleve a `die()`.
        if (plane.y <= 0) { plane.y = 0; calificarAterrizaje(); return; }
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt; });
        prune(parts, p => p.life > 0); capParts();
        popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
        prune(popups, p => p.life > 0);
        run.shake = Math.max(0, run.shake - dt * 10);
        flags.anyPress = false; flags.backReq = false;
        return;
      }

      if (S.state !== 'play') {
        if (S.state === 'dead') deathT += dt;
        if (S.state === 'victory') levelT += dt;
        parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt; });
        prune(parts, p => p.life > 0); capParts();
        // LAS LINEAS DE VELOCIDAD siguen su camino fuera de 'play' (autor, 4/10: "cuando se hace un relevo
        // se congelan las flechitas del turbo o de la velocidad"): se dibujan en todos los estados pero
        // solo se movian en el vuelo, asi que en el relevo y el derribado quedaban clavadas en pantalla.
        // No nacen nuevas: las que habia salen hacia afuera y se apagan.
        streaks.forEach(s => { s.r += s.v * dt; s.life -= dt; });
        prune(streaks, s => s.life > 0 && s.r < (s.rmax || 260));
        // las explosiones siguen VIVAS fuera de 'play' (su reloj lo lleva collisionSystem, que
        // aca no corre): sin esto la bola de fuego del derribado quedaria congelada en el frame 0
        for (const o of obstacles) {
          if (o.type === 'airboom' || o.type === 'boom' || o.type === 'salpica') o.boomT += dt;
          // INERCIA del derribo (ver die): la bola de fuego viaja hacia adelante frenando
          if (o.vz && o.type !== 'chunk') { o.z += o.vz * dt; o.vz *= Math.max(0, 1 - dt * 1.3); if (o.vy2) o.y = Math.max(0.5, o.y + o.vy2 * dt); }
          // pedazo: sigue de largo (vz), cae, rebota corto y humea. La fisica vive en core/fx.js
          // desde D0 (PLAN_DESTRUCCION): la comparten el mundo detenido de acá y el mundo en vuelo
          // de collision.js, porque ahora tambien hay escombro AJENO cayendo.
          stepDestruccion(o, dt);
        }
        prune(obstacles, o => !((o.type === 'airboom' || o.type === 'boom') && o.boomT > 6) && !(o.type === 'salpica' && o.boomT > o.dur)
          && !(o.type === 'chunk' && (o.chunkT > (o.vida || CHUNK_LIFE) || o.z > 235))
          && !(o.type === 'humo' && o.humoT > o.humoMax)
          && !(o.type === 'onda' && o.ondaT > ONDA_T));
        engineOff();
        if (S.state === 'momentum') {
          run.shake = Math.max(0, run.shake - dt * 10);
          const sig = momentum.update(dt, inp, mouse, objectiveDist);   // señal de salida: no llama hacia arriba
          if (sig === 'objective') finishObjective();
          else if (sig && sig.death) onDeath(sig.death);   // con escuadron, tambien el momentum releva
          flags.startReq = false; flags.anyPress = false;
          return;
        }
        if (S.state === 'arena') {
          // ASALTO VOLADO (climax 3D): misma disciplina de señales que el momentum. Un flak
          // encima devuelve { death } y el embudo decide: relevo del escuadron (y se re-entra
          // al arena con el daño hecho intacto) o derribo final.
          run.shake = Math.max(0, run.shake - dt * 10);
          const sig = arena.update(dt, inp);   // vuela como el PASILLO: solo teclas/pad, sin mouse
          if (sig === 'objective') finishObjective();
          else if (sig && sig.death) onDeath(sig.death);
          flags.startReq = false; flags.anyPress = false;
          return;
        }
        if (S.state === 'pasada') {
          // PASADA (el otro climax): misma disciplina de señales que el arena y el momentum. El
          // sistema no llama hacia arriba — devuelve 'objective', { death } o { spent } (RF-15:
          // gastaste tu pasada sin morir) y el embudo decide.
          run.shake = Math.max(0, run.shake - dt * 10);
          const sig = pasada.update(dt, inp);
          if (sig === 'objective') finishObjective();
          else if (sig && sig.spent) onPassSpent(sig);
          else if (sig && sig.death) onDeath(sig.death);
          flags.startReq = false; flags.anyPress = false;
          return;
        }
        if (S.state === 'pulso') {
          if (cfg.carga === 'exocet') albumDescubrir('misil_exocet');   // (el ALBUM, 22/11: cargarle las coordenadas)
          // EL PULSO (el climax como prueba de destreza): misma disciplina que los otros climax —
          // el sistema devuelve 'objective' o { death } y el embudo decide. El fallo NO llega
          // hasta aca salvo el tercero: los dos primeros los resuelve el propio re-encare.
          run.shake = Math.max(0, run.shake - dtReal * 10);
          const sig = pulso.update(dtReal, dt);
          // EL PREMIO entra al recuento como una fila mas (freezeRun lo suma al total, y de ahi
          // salen las estrellas de la mision): el climax no tiene una moneda propia.
          // EL EXOCET DE LAS ISLAS: bien cargado le pega al portaaviones; mal, se pierde — y en los dos casos se sigue
          // volando (el Pulso no cierra nada sobre el mapa abierto)
          // EL EXOCET PILOTABLE (5/12): la combinacion salio — la cinematica y el misil en manos del jugador
          if (exoPilPend && sig === 'objective') {
            exoPilPend = false; cobrarPulso(); setState('play');
            plane.y = Math.max(plane.y, 3); plane.vy = Math.max(0, plane.vy);
            exoSalidaMapa();   // (5/12: el misil sale del avion en el mapa y la camara pasa a el: el traspaso)
          }
          else if (islasExo && (sig === 'objective' || (sig && (sig.spent || sig.death)))) {
            islasExo = false;
            if (sig === 'objective') { cobrarPulso(); islas.exocetLlego(); }
            else cartel(T('islasExoPerdido'), P.warn, T('islasExoPerdidoSub'));
            setState('play'); fadeT = 0.6;
          }
          // EL EXOCET DE LA PASADA (EL SHEFFIELD, 26/11, el autor: "igual que la pasada de la etapa 3… debo poder pasar
          // por encima… y meter el escapa"): bien cargado, de vuelta al pasillo con el misil suelto y GUIADO al casco; el
          // resto es la pasada de la bomba — le pega, le pasas por encima, y el escape
          // EL EXOCET DEL INVINCIBLE (29/11): de vuelta al pasillo, el misil sale de TU avion, recto hacia el horizonte —el
          // portaaviones queda a 30 millas—, y EXO_SALE_S despues cierra la mision como cerraba la cinematica
          // (5/12, el autor: "como estoy jugando con el superetendard voy a pasar a jugar con el exocet una vez lanzado… y de
          // ahi manejo yo y debo apuntar y pegarle"): con el SE, el misil es TUYO hasta el portaaviones (exoR5Armar); el de
          // la maquina —salirExocetRecto— queda para el que no lo vuela
          else if (sig === 'objective' && zonaLanzamiento() && esSuper() && exoR5Armar()) { cobrarPulso(); setState('play'); plane.y = Math.max(plane.y, 3); plane.vy = Math.max(0, plane.vy); exoSalidaMapa(); }
          else if (sig === 'objective' && zonaLanzamiento()) { cobrarPulso(); setState('play'); fadeT = 0.35; plane.y = Math.max(plane.y, 3); plane.vy = Math.max(0, plane.vy); salirExocetRecto(); }
          else if (sig === 'objective' && exocetPasada()) { cobrarPulso(); setState('play'); fadeT = 0.35; plane.y = Math.max(plane.y, 3); plane.vy = Math.max(0, plane.vy); salirExocet(); }
          // MAL CARGADO: el misil se pierde (gastado) y, como la bomba errada, toma la pasada el de atras de la fila
          else if (sig && sig.death === 'death_exocet_errado' && exocetPasada() && canRelevo(vidasJugables())) {
            blancoSys.tomarExocet(); setState('play');
            blancoSys.enFila(); placaDefT = 2.2; onPassSpent({ spent: 'suelta', why: 'death_exocet_errado' });
            const rr = squad.relevo();
            if (rr && rr.solo) { rr.reb = BL_BLANCO.FILA_M - BL_BLANCO.REBOBINA_Z; rr.off = 0; }
          }
          else if (sig === 'objective') { cobrarPulso(); finishObjective(); }
          // 2º FALLO: cuesta un avion del escuadron (mismo camino que la pasada gastada — no te
          // derribaron, se te fue la pasada). Volando solo no hay avion que cobrar: se sigue.
          else if (sig && sig.spent) { if (canRelevo(vidasJugables())) onPassSpent(sig); else pulso.reencarar(); }
          // 3er FALLO: die() DIRECTO y no onDeath(). Los intentos de la prueba son de la MISIÓN, no
          // del avión: si pasara por el relevo, quedarían tantas pruebas como aviones tenga el
          // escuadrón y el "3 fallos y se pierde" del plan no existiría — se fallaría en bucle.
          else if (sig && sig.death) die(sig.death);
          flags.startReq = false; flags.anyPress = false;
          return;
        }
        if (S.state === 'story') {
          // HISTORIA: el motor tipea la linea y guarda su silencio; aca solo se decide QUE PASA
          // cuando la secuencia se termina — el despegue, con FADE.
          if (stepStory(dt) === 'end') {
            // sonda del fixture (?scene=): la escena suelta no encadena a ninguna mision
            if (sceneProbe) { setState('modeselect'); modeSel = modeInicial(); beep(400, 0.06, 'square', 0.05); }
            // SOLO CINEMATICAS: el briefing empalma con el epilogo y la mision no se vuela. Las dos
            // puntas del guion seguidas es justamente lo que hay que poder leer de una sentada — y
            // el epilogo ya sabe volver al catalogo (ver su rama, `S.test`).
            else if (testCine) { verEpilogo(); }
            // LIBRO DE VUELO: despues del contexto se elige el avion
            else if (libro && libro.av === null) libroElegir();
            else trasBrief(1.4);
          }
        } else if (S.state === 'brief') {
          // tarjeta corta de mision (ciclo de muerte, y campaña sin guion): una tecla despega
          briefT += dt;
          if (briefT > 0.6 && flags.anyPress) trasBrief(1.0);
        } else if (S.state === 'menu') {
          // el menú lo comparten SUPERVIVENCIA y CICLO DE MUERTE
          if (flags.startReq && (selProx >= 0 || candadoAvion(selPlane))) beep(180, 0.12, 'square', 0.05);   // el candado ya lo dice
          else if (flags.startReq) {
            // UNA PRUEBA QUE PIDIO AVION (verbo `avion` de PRUEBAS): sigue con el elegido
            if (S.test && prbTrasAvion) { const f = prbTrasAvion; prbTrasAvion = null; f(); }
            // MINUTOS SAGRADOS / PASADAS MORTALES: derecho al climax, con el buque elegido en OPCIONES
            else if (gameMode === 'arena') startArenaBattle(false);
            else if (gameMode === 'pasadas') startPasadaBattle(false);
            // LOS MODOS SUELTOS pasan antes por la DIFICULTAD, en su propia pantalla (16/10)
            else if ((gameMode === 'survival' || gameMode === 'cycle') && !S.test) {
              difSel = dificultad; setState('dificultad'); beep(600, 0.06, 'square', 0.05);
            }
            else arrancarSuelto();
          }
          flags.startReq = false;
        } else if (S.state === 'dificultad') {
          // LA DIFICULTAD: ENTER arranca con la marcada; la ultima fila (ATRAS) vuelve al avion
          if (flags.startReq) {
            if (difSel >= DIFICULTADES.length) { setState('menu'); beep(400, 0.06, 'square', 0.05); }
            else { dificultad = difSel; arrancarSuelto(); }
          }
          flags.startReq = false;
        } else if (S.state === 'dead') {
          // EL MUNDO NO SE DETIENE CUANDO REVENTAS (8/10, el autor: "se detiene todo el mundo y el Harrier;
          // el Harrier y demas cosas deben seguir, y meter fade negro"). Mismo criterio que el relevo: el
          // mundo corre a MUERTE_AVANCE de tu velocidad, tus restos y tu bola de fuego siguen con su
          // propia inercia (no los arrastra el mundo), los Harriers siguen volando su escena y los
          // misiles siguen de largo. Collision no corre: nada mas puede pasarte. Arriba, el fundido.
          if (caida) stepCaida(dt);
          pasoEyecArrastre(dt);   // (eyectarse mientras se arrastra, 5/12)
          // el avion perdido al azar: el fundido y la pantalla de fin cuentan desde que termina de caer
          const cayendo = !!(derribo && !derribo.fin);
          if (cayendo) deathT = 0;
          let advMuerte = 0;   // (lo que avanza el mundo: los pedazos de los aros siguen con el, 6/12)
          if (!erroSuelta(deathCause) && gameMode !== 'arena' && gameMode !== 'pasadas') {
            // (mientras cae en llamas el avion sigue volando: el mundo no frena hasta el impacto)
            // (el que se ARRASTRA, 4/12: la camara lo acompaña frenando con el, un poco por detras, hasta que revienta)
            // (…y reventado, se queda mirando la explosion: vuelve a la marcha de la muerte de a poco, en ARRASTRE.QUEDA s)
            const arr = derribo && derribo.arrastre && !derribo.fin ? derribo : null;
            const queda = derribo && derribo.arrastre && derribo.fin ? Math.min(1, deathT / ARRASTRE.QUEDA) ** 2 : 1;
            const adv = arr ? Math.max(0, arr.vw) * ARRASTRE.SIGUE * dt : run.spd * (caida || cayendo ? 0.9 : MUERTE_AVANCE) * dt * queda;
            run.dist += adv; advMuerte = adv;
            for (const o of obstacles) if (o.type !== 'chunk' && o.type !== 'airboom') o.z -= adv;
            for (const sd of soldiers) sd.z -= adv;
            faunaSys.alAvanzar(adv);
            if (blanco.on) blancoSys.alOdometro();
            caza.cazaEscena(dt);
            // los que venian de frente pasan de largo hacia atras; los de la cola, hacia adelante
            for (const m of missiles) { m.done = true; m.z += (m.z > PZ ? -1 : 1) * (adv / dt + 150) * dt; }
            for (let i = missiles.length - 1; i >= 0; i--) if (missiles[i].z < -20 || missiles[i].z > 320) missiles.splice(i, 1);
            popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
            prune(popups, p => p.life > 0);
          }
          if (arosOn()) arosSys.stepJirones(dt, dt > 0 ? advMuerte / dt : 0);   // (los pedazos del aro no quedan clavados en el aire)
          // REINTENTAR SI / NO (23/11): ya no reintenta con cualquier tecla — se elige en el pie (input.js →
          // retryNav / retryElegir, ver `reintentarMuerte` y `volverAlOrigen`)
        } else if (S.state === 'relevo') {
          // RELEVO DEL ESCUADRON. Los restos del lider ya los movio el bloque comun de arriba
          // (inercia de chunks y bola de fuego, el mismo camino del derribado). El resto del
          // mundo NO se congela: corre a media maquina para que la escena respire — pero flight
          // y collision no corren, asi que la invulnerabilidad de la ventana es estructural:
          // aca no hay nadie que pueda devolver { death }.
          // EL CHOQUE FRENA LA CAMARA (autor, 4/10: "cuando colisiono con un puente, una base o un barco
          // el terreno sigue avanzando, pero el avion y contra lo que choque se quedan en el lugar — no
          // debe suceder, que FRENE ahi la camara"). Con un CHOQUE (no el cambio de piloto ni la suelta
          // errada, que no rompen nada) el mundo no avanza durante los restos: la camara queda con el
          // avion y con lo que choco. Despues retoma de a poco la media maquina del relevo.
          const rr0 = squad.relevo();
          pasoEyecArrastre(dt);   // (eyectarse mientras se arrastra, 5/12)
          // (modos sueltos, 17/10 — ver relevoSuelto: sin eyeccion el mundo no frena y el caido queda atras;
          // con eyeccion frena hasta `verHasta` y despues acelera)
          const choque = rr0 && !rr0.cambio && !rr0.solo && !rr0.sigue;
          const retoma = !choque ? 1 : (() => {
            const u = Math.max(0, Math.min(1, (rr0.t - Math.max(RELEVO_WRECK, rr0.verHasta || 0)) / (rr0.verHasta ? 0.7 : 0.5)));
            return u * u * (3 - 2 * u);
          })();
          // …Y CUANDO ENTRA EL RELEVO, LA CAMARA SIGUE CON EL (autor, 4/10: "la camara debe detenerse en
          // el choque pero CONTINUAR con el relevo de atras que llega… o dejarlo pasar y seguir al
          // relevo"): tras un choque retoma a la velocidad de VUELO —no a la media maquina— y TODO lo
          // del choque (los restos, la bola de fuego, lo que se choco, el buque) se mueve con el mundo
          // y queda atras. Antes los restos no avanzaban y quedaban clavados mientras el mar corria.
          let adv = run.spd * (choque || (rr0 && rr0.sigue) ? 1 : 0.4) * dt * retoma;
          // EL QUE SE ARRASTRA (4/12): mientras se arrastra, la camara lo acompaña (no se clava en el golpe y lo
          // ve irse); cuando revienta, sigue lo de siempre — queda atras y retoma con el que entra
          if (choque && arrastre && !arrastre.fin) {
            adv = Math.max(adv, Math.max(0, arrastre.vw) * ARRASTRE.SIGUE * dt);
            // (y la camara se queda con el hasta que revienta, como con la eyeccion: `verHasta` corre con el)
            if (rr0) { rr0.wx = arrastre.x; rr0.wy = Math.max(arrastre.y, 1); rr0.verHasta = rr0.t + 0.6; }
            // (CICLO, 11/12: el rebobinado espera a que el arrastre termine — si no, se pisaba con el y no se veia volver la camara)
            if (rr0 && rr0.rebA !== undefined && rr0.reb && rr0.off === rr0.reb) {
              rr0.rebB = Math.min(rr0.verHasta + 0.35 + 1.1, RELEVO_DUR - 0.3); rr0.rebA = Math.min(rr0.verHasta + 0.35, rr0.rebB - 0.6);
            }
          }
          // …PERO NUNCA HASTA EL BUQUE (13/11): si el relevo lo dejara atras de la camara sin cruzarlo, no habria
          // veredicto y el pasillo seguiria para siempre sin barco. El escuadron se frena RELEVO_ANTES_BUQUE antes.
          if (blanco.on && !blancoSys.escapando() && objectiveDist > 0 && run.dist < objectiveDist)
            adv = Math.min(adv, Math.max(0, objectiveDist - RELEVO_ANTES_BUQUE - run.dist));
          run.dist += adv;                     // la mision sigue: el escuadron no deja de volar
          for (const o of obstacles) if (choque || (rr0 && rr0.sigue) || (o.type !== 'chunk' && o.type !== 'airboom')) o.z -= adv;
          // EL BUQUE SIGUE AL ODOMETRO EN TODO RELEVO QUE AVANZA (13/11, el autor: "si moris cerca del barco
          // podes seguir avanzando infinitamente y desaparece el barco"): solo se resincronizaba en el
          // choque, y el relevo que sigue de largo (modos sueltos) corria la distancia con el buque quieto
          if (adv > 0 && blanco.on) blancoSys.alOdometro();
          for (const sd of soldiers) sd.z -= adv;
          faunaSys.alAvanzar(adv);
          if (arosOn()) arosSys.stepJirones(dt, dt > 0 ? adv / dt : 0);   // (los pedazos del aro siguen con el mundo, 6/12)
          popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
          prune(popups, p => p.life > 0);
          run.shake = Math.max(0, run.shake - dt * 8);
          engineFly(run.spd * 0.9, false, 0.015);   // el motor del companero: la escena no queda muda
          // EL REBOBINADO (tras errar la suelta, pedido del autor 27/9): "la camara deberia ir hacia
          // atras" — el de la fila viene lejos. Durante el primer tiempo el odometro se corre de
          // reversa desde REBOBINA_Z hasta donde `enFila` lo dejo: el agua, la costa y el buque
          // corren para atras, el buque se achica en el horizonte, y recien ahi entra el siguiente.
          // Arranca y termina suave (smoothstep): la camara despega, vuela para atras y se asienta.
          const rr = squad.relevo();
          // (…y tras MORIR cerca del buque en los modos sueltos — rebobinarSiCerca, 13/11 —: con su propia
          // ventana `rebA..rebB`, y lo que hay en el mundo (los restos, la bola) se queda atras con el)
          if (rr && rr.reb && (rr.solo || rr.rebA !== undefined)) {
            const a = rr.rebA !== undefined ? rr.rebA : rr.t0, b2 = rr.rebB !== undefined ? rr.rebB : RELEVO_WRECK;
            const u = Math.max(0, Math.min(1, (rr.t - a) / (b2 - a)));
            const off = rr.reb * (1 - u * u * (3 - 2 * u)), dd = off - rr.off;
            // EL HUMO Y LAS BRASAS DEL CHOQUE SE QUEDAN CON EL CHOQUE (27/11, el autor: "al retroceder retrocedio
            // tambien el efecto del suelo ademas del avion"): las `parts` son de PANTALLA, sin profundidad, y
            // quedaban clavadas mientras el mundo corria. Se corren con lo que la proyeccion mueve el lugar del choque.
            if (!rr.solo && dd) {
              const a = proj(rr.wx, 1, PZ + rr.reb - rr.off), b = proj(rr.wx, 1, PZ + rr.reb - off);
              const mx = b.x - a.x, my = b.y - a.y;
              for (const p of parts) { p.x += mx; p.y += my; }
            }
            run.dist += dd; rr.off = off;
            if (!rr.solo && dd) { for (const o of obstacles) o.z -= dd; for (const sd of soldiers) sd.z -= dd; faunaSys.alAvanzar(dd); }
            // …Y LAS MUNICIONES TAMBIEN (28/11, el autor: "me mataron unas municiones del barco y para atras fueron tambien —
            // TODO EL MAPA QUEDA EN SU LUGAR, LA CAMARA VA PARA ATRAS"): las trazadoras y misiles del buque, los tuyos, las
            // balas y las columnas de la artilleria se quedan donde estaban en el mundo
            if (!rr.solo && dd) {
              for (const m of missiles) m.z -= dd;
              for (const m of pmissiles) m.z -= dd;
              for (const bl of bullets) bl.z -= dd;
              artilleria.correr(dd);
            }
            blancoSys.alOdometro();
          }
          // EL SEÑUELO DEL CAMBIO DE PILOTO (28/9): los misiles que venian hacia vos persiguen al que
          // se retira y pasan de largo — el los esquiva. Collision no corre en la cinematica, asi que
          // se mueven aca.
          // …Y EN TODO RELEVO CON UN AVION QUE SE VA (8/10: "los Harriers y los misiles quedan estaticos en
          // el cambio de piloto"): collision no corre, asi que los misiles se quedaban clavados en el
          // aire. Los guiados se van detras del que cae o se retira (señuelo, como en el cambio) y las
          // trazadoras y rafagas siguen de largo. Y los Harriers siguen volando (caza.cazaEscena).
          if (rr && !rr.solo) {
            caza.cazaEscena(dt);
            for (const m of missiles) {
              if (!m.senuelo && !m.tracer && m.tipo !== 'aden') { m.senuelo = true; m.cebo = null; }
              if (!m.senuelo) { m.done = true; m.z -= (run.spd * 0.4 + 150) * dt; }
            }
          }
          if (rr && !rr.solo) {
            const fp = squad.fallenPos(rr);
            for (const m of missiles) if (m.senuelo) {
              m.z -= (run.spd * 0.4 + 160) * dt;
              m.x += (fp.x - m.x) * Math.min(1, dt * 4); m.y += (fp.y - m.y) * Math.min(1, dt * 4);
            }
            for (let i = missiles.length - 1; i >= 0; i--) if (missiles[i].senuelo && missiles[i].z <= 2) missiles.splice(i, 1);
          }
          if (squad.updateRelevo(dt) === 'done') {
            // …el que viene tras un CHOQUE EN EL CRUCE encara de nuevo el mismo buque (ver arriba)
            if (reencareTrasChoque) { reencareTrasChoque = false; blancoSys.enFila(); caza.despejar(); fadeT = 0.55; placaDefT = 1.4; }
            if (cicloSigueTrasRelevo) { cicloSigueTrasRelevo = false; siguienteBlanco(true); return; }
            // lo que cruzo el plano del avion DURANTE la cinematica ya paso de largo: sin esto,
            // collision lo veria "sin resolver" en el primer frame y podria matar en el handoff
            for (const o of obstacles) if (o.z <= PZ + 1.5) o.done = true;
            // EL COMPAÑERO ENTRA CON EL AVION SANO. Es lo que mantiene al escuadron como vidas
            // aunque el modelo sea por integridad: cada avion trae su propia chapa.
            // …SALVO CON CAMBIO DE PILOTO: ahi cada avion es un avion, y el que entra ya subio con SU
            // chapa (systems/squad.js, `fichaDe`) — sana si nunca volo, tocada si lo mandaste atras
            // roto. Repararlo aca borraria justo eso.
            if (!cfg.cambioPiloto) damage.resetDamage();
            escapeSys.resetFuga();          // el avion nuevo no trae el tanque perforado del otro
            // si el companero releva DENTRO del asalto, vuelve AL ASALTO — con el daño ya hecho
            // al buque (las zonas viven en el subsistema, no en la instancia). Pasar por 'play'
            // funcionaba de rebote (flight re-detectaba el objetivo), pero metia un frame del
            // mundo de vuelo en el medio.
            // el que releva DENTRO del climax vuelve AL CLIMAX que se estaba jugando, con el daño
            // ya hecho al buque (las zonas viven en el subsistema, no en la instancia). Entra por
            // la boca de la zona y no heredando el vuelo del anterior: no venia volando el pasillo.
            // EL PULSO: el companero vuelve A LA PRUEBA, con los intentos gastados y el flak ya
            // encima (enter() sin cfg conserva la cuenta). Perder un avion no limpia la pizarra.
            // EL FUNDIDO CORTO TAMBIEN VALE ACA. El cruce al climax desde el RELEVO cambia de
            // camara igual que el del pilo vivo —el pasillo mira de costado, el climax de frente—
            // y sin el parpadeo se lee como un error, que es justo lo que el fundido vino a
            // evitar (ver el bloque gemelo del update). Estaba solo en un lado: el relevo entraba
            // de golpe. Lo agarro el fixture de la PASADA midiendo el fundido con la sonda.
            // …PERO SOLO SI HAY CLIMAX QUE RETOMAR. Con LA SUELTA el climax se juega en el pasillo (no
            // hay escena a la que volver), y con la VUELTA (`climaxHecho`) pasado el buque es la
            // mitad de regreso, no el climax: el relevo que cruzaba el objetivo abria el ARENA viejo
            // (o el MOMENTUM en primera persona sin 3D) en medio de una mision de suelta (25/9).
            const retomaClimax = runClimax() !== 'suelta' && !run.climaxHecho && objectiveDist > 0 && run.dist >= objectiveDist;
            if (retomaClimax && runClimax() === 'pulso' && pulso.available()) {
              pulso.enter(false); fadeT = 0.55;
              if (run.lives === 1) cartel(T('sq_last'), P.warn);
              beep(980, 0.14, 'square', 0.06);
              flags.startReq = false; flags.anyPress = false;
              return;
            }
            if (retomaClimax && runClimax() === 'pasada' && pasada.available()) {
              pasada.enter(false); fadeT = 0.55;
              if (run.lives === 1) cartel(T('sq_last'), P.warn);
              beep(980, 0.14, 'square', 0.06);
              flags.startReq = false; flags.anyPress = false;
              return;
            }
            if (retomaClimax && arena.available()) {
              arena.enter(); fadeT = 0.55;
              if (run.lives === 1) cartel(T('sq_last'), P.warn);
              beep(980, 0.14, 'square', 0.06);
              flags.startReq = false; flags.anyPress = false;
              return;
            }
            setState('play');
            if (islas.enPasillo()) fadeT = 1.4;   // LAS ISLAS: el avion nuevo aparece desde negro (alfa fadeT/1.4)
            // SIN «TENES EL MANDO» (12/9): el HUD que vuelve ya lo dice. El ULTIMO AVION se queda:
            // eso no es obvio, y sube al renglon que dejo libre el otro.
            if (run.lives === 1) cartel(T('sq_last'), P.warn);
            beep(980, 0.14, 'square', 0.06);
            run.shake = Math.min(6, run.shake + 1);
          }
        } else if (S.state === 'results') {
          // RECUENTO: las filas entran de a una; una tecla las completa de golpe, la siguiente pasa al epilogo
          resT += dt;
          const nRows = lastRun ? lastRun.rows.length : 0;
          const want = Math.min(nRows, Math.floor(resT / 0.45));
          if (want > resRow) { resRow = want; beep(760 + resRow * 90, 0.07, 'square', 0.05); }
          const full = resRow >= nRows && resT > nRows * 0.45 + 0.7;
          if (flags.anyPress && resT > 0.5) {
            if (!full) { resT = nRows * 0.45 + 0.8; resRow = nRows; }   // completar de un saque
            else { trasResultados(); beep(500, 0.05, 'square', 0.04); }
          }
        } else if (S.state === 'epilogue') {
          // EPILOGO: el mismo motor de lineas; al terminar la secuencia, encadena segun el modo
          if (stepStory(dt) === 'end') {
            // HERRAMIENTAS (S0): la mision suelta TERMINA acá y se vuelve al catalogo del que se
            // vino. Encadenar la siguiente es lo unico que el selector no puede hacer — para eso
            // esta la campaña.
            if (S.test) { salirTest(); beep(400, 0.06, 'square', 0.05); }
            // LIBRO DE VUELO: lo que pasó ya se conto; se vuelve al libro
            else if (libro) pedirReintento(reintentarLibro, volverAlLibro);   // (REINTENTAR, 23/11)
            else if (gameMode === 'campaign') {
              // EL BANCO YA PASO (va despues del recuento, ver `trasResultados`). Lo que queda es
              // el corte al dia siguiente. La ultima mision no lo lleva: de ahi se va a victoria y
              // un «dia siguiente» antes del final seria una promesa que el juego no cumple.
              if (curLevel + 1 < MISSIONS.length) setState(armarInter(T('inter_dia'), INTER_DIA, advanceCampaign));
              else advanceCampaign();
            } else if (gameMode === 'arena') {
              // MINUTOS SAGRADOS: otra BATALLA al azar. Este modo no tiene camino — encadenarlo
              // al briefing lo mandaba a volar una mision entera de CICLO DE MUERTE, que es
              // OTRO modo.
              // (23/11: ya no sortea otro buque solo — pregunta REINTENTAR: SI el mismo, NO al selector)
              finSueltoGanado();
            } else if (gameMode === 'pasadas') {
              finSueltoGanado();
            } else {
              // ciclo de muerte: otra mision al azar, desde cero
              randomMission(); reset(); setRunObjective(); briefT = 0; setState('brief');
            }
          }
        } else if (S.state === 'inter') {
          // corre solo y se puede saltear con una tecla despues de medio segundo: son un par de
          // segundos de negro, y obligar a mirarlos es castigar al que ya lo vio diez veces.
          interT += dt;
          if (interT >= interDur || (flags.anyPress && interT > 0.5)) {
            const f = interNext; interNext = null; interDur = 0;
            if (f) f();
          }
        } else if (S.state === 'banco') {
          bancoT += dtReal;   // EL BANCO SUELTO: el mundo en pausa; se elige por input.js (bancoNav/bancoConfirm)
          // el carrusel se desliza hacia la elegida y la lectura baja suave (no a los saltos de la tecla)
          const kz = 1 - Math.exp(-dtReal * 12);
          bancoVista += (bancoSel - bancoVista) * kz;
          bancoLeerV += (bancoLeer - bancoLeerV) * kz;
          bancoSacude = Math.max(0, bancoSacude - dtReal);
        } else if (S.state === 'upgrade') {
          // EL BANCO DEL PICHON: reloj propio (run.t queda quieto entre misiones). La eleccion
          // entra por input.js (upgNav/upgConfirm), no por anyPress: hay que ELEGIR, no saltear.
          upgT += dt;
        } else if (S.state === 'carga') {
          // EL HANGAR: mismo trato que el banco — se elige por input.js, no con cualquier tecla
          cargaT += dt;
        } else if (S.state === 'reintentar') {
          retryT += dt;   // (la eleccion entra por input.js, como en el banco)
        } else if (S.state === 'victory') {
          if (levelT > 0.8 && flags.anyPress) { setState('modeselect'); }
        }
        flags.startReq = false; flags.anyPress = false;
        return;
      }
      // MODO DIALOGOS (selector): cualquier tecla pasa a la charla siguiente, y de la ultima vuelve
      // a la primera — la gracia es poder mirar la misma diez veces mientras se ajusta como se ve.
      //
      // VA ACA, PEGADO AL BORRADO DEL FLAG, y no adentro del bloque de `cfg.devcam` que sigue: la
      // linea de abajo apaga `anyPress` para el resto del cuadro, asi que cualquier lector del flag
      // que viva mas abajo lo encuentra siempre en false. (Se perdio media hora con eso: la tecla
      // llegaba, el modo la ignoraba, y no habia error que mirar.)
      if (testRadio && flags.anyPress) irACharla(radioBeat + 1);
      flags.anyPress = false;

      squad.tickExit(dt);   // reloj de la salida de plano de la formacion (solo corre si arranco)

      // el tren termina de plegarse ya en vuelo: el despegue lo empieza pero dura 3 s justos y la
      // maniobra es mas larga, asi que si no se cerrara aca quedaria a medio recoger para siempre
      if (run.gear > 0) run.gear = Math.max(0, run.gear - dt / GEAR_T);

      // ---------- MODO CAMARA (cfg.devcam) ----------
      // El mundo queda QUIETO: no corren vuelo, spawn ni colisiones — solo lo que ya esta en
      // pantalla, congelado. El desarrollador mueve el escenario y la camara:
      //   ↑ / ↓   avanzar / retroceder por el mapa (scroll manual de run.dist)
      //   ← / →   camara de costado          R / F   camara mas arriba / mas abajo
      //   TURBO   todo x4
      // El avion no se mueve (queda como referencia de escala en su carril). Al volver a NORMAL
      // la partida sigue donde estaba — nada se destruyo, solo no avanzo.
      if (cfg.devcam) {
        const f = inp.turbo ? 4 : 1;
        const adv = (inp.u ? 55 * f : 0) - (inp.d ? 55 * f : 0);
        run.dist = Math.max(0, run.dist + adv * dt);
        // El MUNDO corre al paso del desarrollador: spawn y colisiones leen run.spd para acercar
        // lo que ya existe y sembrar lo nuevo — con ↑ sostenido el mapa fluye como en juego, y
        // frenado queda quieto pero VIVO (el AA dispara, las bombas caen, las banderas flamean).
        run.spd = Math.max(0, adv);
        cam.x += (inp.r - inp.l) * 30 * f * dt;
        cam.y = Math.max(1.2, Math.min(90, cam.y + (inp.rise - inp.sink) * 22 * f * dt));
        run.shake = Math.max(0, run.shake - dt * 10);
        spawnSystem(dt, objectiveDist);
        // el mundo entero corre, pero la señal de muerte se DESCARTA: en este modo el avion es
        // inmortal y de la partida solo se sale con ESCAPE (ver core/input.js). El vuelo
        // (flightSystem) NO corre: el avion queda quieto como referencia, no cae ni gasta nafta.
        collisionSystem(dt);
        parts.forEach(p2 => { p2.x += p2.vx * dt; p2.y += p2.vy * dt; p2.vy += 90 * dt; p2.life -= dt; });
        prune(parts, p2 => p2.life > 0); capParts();
        tickRadio(dt);                       // la caja de radio baja sola cuando se le acaba el tiempo
        popups.forEach(p2 => { p2.y -= p2.vy * dt; p2.life -= dt; });
        prune(popups, p2 => p2.life > 0);
        engineOff();
        return;
      }

      // EL RELOJ DE LA CAJA DE RADIO, y su ausencia era un bug de tres sintomas.
      //
      // `tickRadio` estaba llamado UNICAMENTE adentro del bloque del MODO CAMARA, que corta con un
      // `return` unas lineas mas arriba. O sea que en vuelo normal la caja nunca avanzaba, y eso
      // se veia asi:
      //   · `radio.ease` se quedaba en 0 — y el dibujo pinta el FONDO con alfa fijo (0.32) pero el
      //     TEXTO y el borde con `globalAlpha = ease`. Resultado: un rectangulo negro sin una letra.
      //   · `radio.t` nunca llegaba a `dur`, asi que la caja no se iba NUNCA.
      //   · y como con ease 0 la caja se dibuja en su posicion de "entrando desde abajo" (y=137),
      //     quedaba clavada a media pantalla.
      // El playtest lo reporto como tres cosas distintas ("se ve el cuadrado negro", "no vi nunca
      // texto") y era una sola linea en el lugar equivocado.
      //
      // NO ES SOLO DE LAS FASES: la misma caja la usan las radios de TRAMO, asi que el transito del
      // Narwal en la campaña venia mudo por lo mismo. Se vio ahora porque las fases hablan once
      // veces por mision y el sintoma dejo de ser intermitente.
      tickRadio(dt);
      // LA RADIO DEL TRAMO (SPEC_TRAMOS RF-03). El sistema devuelve señal y ACA se decide que se
      // hace con ella: popup y beep, como cualquier otra radio del pasillo. Va adentro del bloque
      // de 'play' —despues del devcam, que corta antes— y esa ubicacion ES la regla "solo en
      // vuelo": en relevo, pausa o climax este renglon no se ejecuta, asi que la linea de un
      // tramo cruzado ahi espera y suena al volver.
      const trs = tramos.stepTramos();
      if (trs && trs.radio) radioTramo(trs.radio);
      // LA CHARLA DEL TRAMO (SPEC_CHARLAS_VUELO RF-01). Llega por el mismo flanco que la radio y
      // se despacha en el mismo renglon por la misma razon: es el orquestador el que decide que se
      // hace con una señal. Armar NO arranca el dialogo — enciende el drenaje, y el sembrador se
      // apaga a partir de este cuadro (spawnSystem, mas abajo, ya lo va a ver apagado).
      // Una escena que no existe en el guion se ignora en silencio a proposito: un id mal escrito
      // en un tramo no puede llevarse la mision puesta.
      if (trs && trs.charla && SCENES[trs.charla] && !suelto()) charla.armar(trs.charla);   // (sin charlas en los modos sueltos)
      // ?charla=<ID> (sonda, QUITAR): la misma puerta, disparada por distancia en vez de por tramo.
      if (charlaProbe && !charlaArmed && run.dist >= 300) { charlaArmed = true; charla.armar(charlaProbe); }
      // LA RADIO DE LA FASE (PLAN_MISION_CINCO_FASES §11), en el mismo renglon y por el mismo
      // flanco que la del tramo. Es lo que AVISA antes de que el corredor se estrangule: sin esto
      // el filo empieza sin decir nada y el jugador descubre el techo nuevo comiendose una oleada
      // de misiles, que es aprender de la peor forma. Lo dice un Fiel, no Condor — el que va
      // adelante ve la costa antes que vos, y esa es la razon de que haya alguien mas volando.
      const fss = fases.stepFases();
      // …Y UNA FASE PUEDE PEDIR QUE SU LINEA PARE EL JUEGO (`pausa`, ensayo 13/9). Lo decide la
      // DATA, no la mision: aca no hay un solo id escrito, y ningun sistema sabe que existen las
      // pausas. Es el flanco exacto que pide el pedido —congelar antes de que el dialogo arranque—
      // y el cuadro en curso termina de correr, que son 16 ms invisibles.
      // EL CRUCERO SE CUENTA, NO SE VUELA (15/10, el autor: "¿deberiamos poder ascender a la altura a la que
      // subian?" — no: a 9.000 m el mar es un plano y no queda nada que jugar). La fase que trae `corte`
      // abre con un negro de una linea —el intersticial de la campaña— y su radio sale al volver.
      const decirFase = f => { if (f && f.radio) { if (f.pausa) dlgFreeze(f.radio); else radioTramo(f.radio); } };
      if (fss && fss.corte && !suelto()) {   // (el corte a negro es narracion: no en los modos sueltos)
        setState(armarInter(T(fss.corte), CORTE_FASE_S, () => { setState('play'); fadeT = 0.55; decirFase(fss); }));
        return;
      }
      decirFase(fss);
      // LAS ESTRELLAS DE BUSQUEDA (PLAN_ESTRELLAS_BUSQUEDA §3). Dos mitades:
      //   · el RELOJ DEL ESCONDITE, contra el techo de la FASE y no contra la constante —
      //     esconderse en un FILO es mucho mas dificil que en mar abierto, y eso es correcto:
      //     en el filo hay alguien mirando de cerca;
      //   · y el FLANCO, que se mira sobre `run.estrellas` en vez de pedirle una señal nueva al
      //     contrato de `flightSystem`. Quien habla es el orquestador, como con todo lo demas.
      // EN EL TUTORIAL NADIE TE BUSCA (18/11, "me aparecio un harrier en la etapa 1"): la etapa pide subir arriba del
      // techo del radar, y eso sumaba estrellas aunque el radar este apagado — y las estrellas traen Harriers
      if (libro && libro.tut) { run.estrellas = 0; run.detection = 0; run.radarWave = 0; run.radarVisto = false; }
      const estAntes = run.estrellas;
      // EN EL ESCAPE (PLAN_VUELTA_REAL V0) las estrellas bajan con su propio reloj —mas corto que el
      // general: es un escape, no un tramo— y NO SE NARRAN: desde el impacto rige el silencio de
      // radio. Lo que dice que vas perdiendolas es el panel de la busqueda.
      const escapando = blancoSys.escapando();
      // LAS CHAPITAS: la nube corre con el mundo, y si soltaste VISTO y bajaste del radar dentro de
      // la ventana, se borran TODAS las alarmas — la barra, las estrellas y la escalada de oleadas.
      // Para el operador fuiste una explosion en su pantalla; vos estas abajo, en sigilo.
      if (chapitasSys.step(dt, run.spd, plane.y <= fases.techoRadar(RADAR_ALT) || fases.sinRadarArriba(RADAR_ALT)) === 'sigilo') {
        run.detection = 0; run.radarWave = 0;
        estrellas.resetEstrellas();
        beep(420, 0.12, 'triangle', 0.05, 180);
        cartel(T('chapitas_sigilo'), P.accent, T('chapitas_sigilo2'));
      }
      const estBaja = estrellas.step(dt, plane.y <= fases.techoRadar(RADAR_ALT) || fases.sinRadarArriba(RADAR_ALT), escapando ? BL_BLANCO.ESCAPE_EST_S : 0);
      if (escapando) { /* silencio */ }
      else if (estBaja) radioTramo(run.estrellas === 0 ? 'est_limpio' : 'est_baja');
      else if (run.estrellas > estAntes) radioTramo(estrellaLinea(run.estrellas));
      // EL HORIZONTE DE RADAR (PLAN_NAFTA_ALCANCE N2): cruzar la linea se ANUNCIA, en los dos
      // sentidos. Es un cartel y no una radio a proposito: en la ida vas en silencio. El primer
      // cuadro solo adopta el estado (despegar ya fuera de alcance no es "salir" de nada), y un
      // salto de sonda cuenta como cruce — es lo que el jugador veria.
      if (rutaSys.libreHasta()) {
        const l = rutaSys.enLibre();
        if (libreAntes && !l) cartel(T('radarEntra'), P.accent);
        libreAntes = l;
      }
      if (rutaSys.hay()) {
        const alc = rutaSys.enAlcance();
        if (alcanceAntes !== null && alc !== alcanceAntes) {
          // (8/10: entrar en NARANJA —es un aviso, el rojo queda para lo que mata— y salir en BLANCO: el
          // verde ya es del radar —su tinte, su placa— y de los mensajes buenos, y no se mezclan)
          cartel(T(alc ? 'radarEntra' : 'radarSale'), alc ? P.accent : P.ink);
          // …y en la IDA un compañero te lo marca con el avion: abajo, y sin radio (SENAS_COMP.radar)
          // (la mision lo puede apagar con `senaRadar: false` — 8/10, las SMALL de prueba)
          if (alc && run.dist < objectiveDist && !(curMission() && curMission().senaRadar === false)) senaCompanero('radar', 1);
          // …y EL ESCANEO: la linea que barre la pantalla y la red que respira (world.ESC_*)
          if (alc) { radarScanT = run.t; sfxOne('radarVerdeInicio'); }   // (16/10: y suena el arranque del radar)
        }
        alcanceAntes = alc;
        // LA CHANCHA DE LA IDA VIENE SOLA Y ESPERA (27/9, el autor: "SIEMPRE debe aparecer a la ida y
        // esperarnos antes de entrar a la zona de radar"). Al entrar a su zona (`chanchaIda` de la
        // ruta, el borde mas lejano) se pide sola —sin tecla, sin barra— y orbita sin reloj hasta que
        // cruzas la linea del radar, donde se despide (adentro no entra). Si se fue sin llenarte
        // (un relevo la despide), vuelve mientras sigas afuera. Llenarte es lo unico que la da por hecha.
        const rd = rutaSys.dato();
        gastoAlRojo(); tramoMar();
        if (cfg.fuelOn && run.dist < objectiveDist && rd.chanchaIda) {
          if (alc) { if (chancha.despedir()) chanchaRadio('adios'); }
          // (LA CHANCHA AL ROJO, 23/11: en EL INVINCIBLE viene cuando la nafta entra al rojo, no por km)
          else if (!chIdaLlena && !chancha.snapshot() && (alRojo() ? run.fuel <= CH_ROJO : rutaSys.alBlanco() <= rd.chanchaIda[0])) {
            const r = chancha.pedir({ fuelOn: true, enPasillo: !cfg.devcam, t: run.t, minT: 0,
              viva: chanchaViva(),
              auto: true, espera: true, eta: CH_ETA_RUTA });
            if (r === 'ok') { beep(520, 0.07, 'square', 0.05, 120); chanchaDice('ch_arriba'); }   // primero el aviso: "suba, soldado"
          }
        }
      }

      // needsMomentum: si el objetivo del run culmina en el climax (barco) o con solo llegar (distancia)
      const needsMomentum = (gameMode === 'campaign' || gameMode === 'cycle') ? goalOf(curMission()).needsMomentum : true;
      // LA FILA: la espera entre cambios, y lo que gasta el que manda — los de atras gastan una
      // fraccion de eso (systems/squad.js). Se mide alrededor del vuelo porque ahi se cobra la nafta.
      squad.tickFila(dt);
      // LA COBRA: EL FRENO DEL PASILLO (4/10). La tecla de freno ([G] / L2) era solo del ARENA y la
      // PASADA; en el pasillo no hacia nada. Ahora planta la trompa y frena (data/moves.js `cobra`).
      // En el FLANCO, no mientras se mantiene: es una maniobra, no un pedal. Las averias criticas la
      // apagan como a toda pirueta.
      // CON [W] es EL MORTAL, el freno con vuelta hacia atras; CON [S], la COBRA MORTAL INVERTIDA.
      // EL FRENO EN TECLADO (23/11): SHIFT izq (mantener altura, el LT) + ↑ (el stick der. ▲) — ademas de ◄ del numpad y [G]
      const frena = inp.brake || (inp.mant && inp.camU > 0.3);
      if (frena && !frenoAntes && damage.fx().moves) {
        // CON [S] sale la COBRA MORTAL INVERTIDA, que sigue siendo un acorde: la vuelta invertida no
        // tiene de donde encadenarse —arranca rolando panza arriba— asi que o se pide al entrar o no
        // se pide. EL MORTAL ya NO esta aca: se encadena a la cobra, mas abajo.
        //
        // Y la [G] SOLA volvio a ser la cobra limpia, aunque vengas con el gas apretado. El acorde
        // [G]+[W] chocaba con el gas A SABIENDAS (autor, 24/10) y el precio era que volando normal
        // —o sea con [W] puesta— la cobra no salia nunca: salia el mortal.
        mortalArma = false; cieloToques = 0; barrenaToques = 0;
        const fr = inp.d > 0.3 ? 'cobrainv' : 'cobra';
        if (avionPuede(fr)) moves.startMove(fr, 1);   // (el Hercules no planta la trompa: data/perfiles.js)
      }
      // …Y LA VUELTA, DENTRO DE LA COBRA. Dos toques en la mano que vuela: ARRIBA arma y ABAJO
      // dispara. Solo mientras la trompa YA esta plantada (`COBRA.SUBE`): antes de eso el avion
      // todavia la esta levantando y convertir ahi daria un salto de pose.
      if (damage.fx().moves) {
        const u = inp.u > 0.3, d = inp.d > 0.3;
        const flU = u && !uAntes, flD = d && !dAntes;
        if (moves.enCobraPlantada()) {
          // (25/11) ARRIBA tres veces y no ARRIBA-ABAJO: EL TIRABUZON AL CIELO (data/moves.js `cielo`)
          // …y ABAJO tres veces (sin haber armado con ARRIBA): LA BARRENA, la picada vertical en espiral
          if (flU) { mortalArma = true; barrenaToques = 0; if (++cieloToques >= 3 && avionPuede('cielo')) { mortalArma = false; cieloToques = 0; moves.cobraAlCielo('cielo'); } }
          else if (flD && mortalArma) { mortalArma = false; cieloToques = 0; if (avionPuede('mortal')) moves.cobraAlMortal(); }
          else if (flD && ++barrenaToques >= 3) { barrenaToques = 0; if (avionPuede('barrena')) moves.cobraAlCielo('barrena'); }
        } else {
          mortalArma = false; cieloToques = 0; barrenaToques = 0;
          // EL CORTE (6/12): la mano contraria a la figura la corta y nivela donde esta — ABAJO al tirabuzon, ARRIBA a la barrena
          if ((run.mv === 'cielo' && flD) || (run.mv === 'barrena' && flU)) moves.cortarCielo();
        }

        // ---- EL ASCENSOR: mirada sostenida y despues dos toques ----
        // MIRAR arriba/abajo son los MISMOS campos que lee el paneo de camara del pasillo: las
        // flechas con mira fija, [R]/[F] y el stick derecho vertical. Se aceptan los tres por el
        // mismo motivo que el resto de las maniobras: "las flechitas y WASD es lo mismo".
        const miraAr = inp.camU > 0.3 || inp.sink > 0.3 || (inp.camAx || 0) < -0.4;
        const miraAb = inp.camD > 0.3 || inp.rise > 0.3 || (inp.camAx || 0) > 0.4;
        miraArT = miraAr ? miraArT + dt : 0;
        miraAbT = miraAb ? miraAbT + dt : 0;
        if (miraArT >= MIRA_HOLD) { ascVent = MIRA_VENT; descVent = 0; descTaps = 0; }
        if (miraAbT >= MIRA_HOLD) { descVent = MIRA_VENT; ascVent = 0; ascTaps = 0; }
        ascVent = Math.max(0, ascVent - dt); descVent = Math.max(0, descVent - dt);
        if (!ascVent) ascTaps = 0;
        if (!descVent) descTaps = 0;
        // UN TOQUE PARA EL OTRO LADO DESARMA. Si mirabas arriba y picas, no querias subir: el
        // gesto se cancela en vez de quedar colgado esperando el segundo toque.
        if (ascVent && flD) { ascVent = 0; ascTaps = 0; }
        if (descVent && flU) { descVent = 0; descTaps = 0; }
        if (ascVent && flU && ++ascTaps >= 2) {
          ascVent = 0; ascTaps = 0;
          // el mismo criterio de siempre: contra el radar lo CRUZA, lejos sube hasta el borde
          if (plane.y >= RADAR_ALT - CLIMB_NEAR) { if (mvOk('climbmax')) moves.startMove('climbmax', 1, FLY_TOP); }
          else if (mvOk('climb')) moves.startMove('climb', 1, RADAR_ALT);
        }
        if (descVent && flD && ++descTaps >= 2) {
          descVent = 0; descTaps = 0;
          // …y el espejo: ya debajo del radar, se va a la banda del x10; arriba, baja hasta el borde
          if (plane.y <= RADAR_ALT + CLIMB_NEAR) { if (mvOk('divemax')) moves.startMove('divemax', 1, DIVE_RAS); }
          else if (mvOk('dive')) moves.startMove('dive', 1, RADAR_ALT);
        }
        uAntes = u; dAntes = d;
      }
      // EL DERRAPE (autor, 24/10: "derrape solo presionar Q + D, y luego E + A"): ya no sale con [G] ni con
      // combo. Dos acordes de mandos CRUZADOS, como se tira de costado una moto de agua: el primero ARMA
      // (y no hace mas que rolar y esquivar, que es lo que ya hacen Q y D) y el otro, si llega a tiempo, lo
      // dispara. [Q]+[D] y despues [E]+[A]: el primer canto va para la [D]; al reves, para la [A].
      if (damage.fx().moves) {
        const rolaIzq = inp.rollL > 0.3 || inp.rollAx < -0.4, rolaDer = inp.rollR > 0.3 || inp.rollAx > 0.4;
        const qd = rolaIzq && !rolaDer && inp.r > 0.3 && !(inp.l > 0.3);
        const ea = rolaDer && !rolaIzq && inp.l > 0.3 && !(inp.r > 0.3);
        if (qd && !qdAntes) {
          if (derrapeArma < 0) { derrapeArma = 0; if (avionPuede('derrape')) moves.startMove('derrape', -1); } else derrapeArma = DERRAPE_ACORDE;
        }
        if (ea && !eaAntes) {
          if (derrapeArma > 0) { derrapeArma = 0; if (avionPuede('derrape')) moves.startMove('derrape', 1); } else derrapeArma = -DERRAPE_ACORDE;
        }
        qdAntes = qd; eaAntes = ea;
      }
      derrapeArma = derrapeArma > 0 ? Math.max(0, derrapeArma - dt) : Math.min(0, derrapeArma + dt);
      moves.stepCobraCam(dt);
      // EL SWOOSH: el avion (lo que se dibuja: el freno, la salida del turbo, el cambio de piloto) se viene
      // hacia la camara rapido → suena una vez, y descansa un momento antes de poder volver a sonar
      { const dz = squad.cambioDz() + moves.cobraDz() + turboDz() + islas.manDz(), v = (dz - swooshDz) / Math.max(dt, 1e-4);
        swooshT = Math.max(0, swooshT - dt);
        if (v < -SWOOSH_V && swooshVel >= -SWOOSH_V && swooshT <= 0) { sfxOne('swoosh'); swooshT = 1.1; }
        swooshDz = dz; swooshVel = v; }
      frenoAntes = !!frena;
      const fuelAntes = run.fuel;
      // EL INVINCIBLE (libro r5): el Super Etendard entra al Pulso en `lanzamiento` y no en el blanco, y
      // en la escolta del A-4C no hay climax — llegar al portaaviones con el misil ES el objetivo.
      const lr = libroEnTramo();
      puntosArriba.on = gameMode === 'survival' || (gameMode === 'cycle' && suelto()) || islas.enPasillo() || (!!chillDef() && !enCabina());   // (los +N van al marcador; 6/12: VIENTOS tambien — PAZ en su cinta, DESTREZA al lado de la placa)
      // (el avion vacio: nadie lo maneja — sin gas, sin poscombustion, sin cañon; cae)
      if (eyectoPend) { inp.u = 0; inp.turbo = false; inp.fire = false; inp.mant = 0; }
      if (exoPil) { inp.fire = false; inp.msl = false; }   // (el Exocet no tira)
      if (exoMira) { inp.u = 0; inp.turbo = false; inp.fire = false; inp.msl = false; inp.mant = 0; }   // (despues del impacto no hay avion)
      if (tutVeda('canon')) inp.fire = false;   // (29/11: el cañon, vedado en la etapa 1 del tutorial — se enseña en la 2)
      run.gunVivo = false;   // (lo prende flightSystem si el cañon puede tirar: un cuadro sin vuelo no deja la metralla sonando)
      // LA CHANCHA FRENA EL MUNDO (29/11, CH_SIEMPRE.FRENA): lo leen la siembra (spawn.js), la barra del radar (flight.js) y
      // las PAC de las islas (islas/teatro.js); las parejas de Harrier nuevas, aca abajo (cazaDirector y la CAP)
      run.chanchaFrena = chanchaFrena();
      const fs = flightSystem(dt, { viewMouse, launchMissile: tryLaunchMissile, objectiveDist,
        needsMomentum: lr === 'escolta' || lr === 'sigue' ? false : needsMomentum, climax: runClimax(),
        // (el Super Etendard ya no entra solo: lo lanza el jugador en la zona — pasoZonaLanza)
        climaxDist: lr === 'super' ? Infinity : objectiveDist,
        // (11/12) el buque de la suelta adelante y cerca: el RASANTE no se arma (BL_BLANCO.VEDA_RAS_M)
        vedaRas: runClimax() === 'suelta' && blanco.on && blanco.z - PZ > -20 && blanco.z - PZ < BL_BLANCO.VEDA_RAS_M });
      squad.gastoLider(fuelAntes - run.fuel);
      if (exoPil) pasoExoPil(dt);
      if (exoSalida) pasoExoSalida(dt);
      if (exoTras) pasoExoTras(dt);
      if (exoSky) pasoExoSky(dt);
      if (exoMira) { plane.x = exoMira.x; plane.y += (exoMira.y - plane.y) * Math.min(1, dt * 2.5); plane.vx = 0; plane.vy = 0; }
      // (6/12, el autor, la escolta del A-4C: "no tengo mira. La mira esta fijada en el barco"): el portaaviones esta en el
      // mar toda la escolta (escBl) y la mira del cañon se guardaba por el buque (render/plane.js miraBuque). Aca tu trabajo
      // es bajar lo que se le cruza al misil: la mira del cañon queda
      run.miraCanon = escBl && !escFin && !escPas;
      run.seLock = esSuper() && !!run.exoUbicado && !exoPil;   // (5/12: el SE con el blanco lockeado — todo en azul, render/blanco.js)
      // EL BUQUE DEL TUTORIAL ESPERA (21/11): hasta que el tutorial llega al paso de la bomba, el odometro no deja que el
      // buque salga de la bruma (queda mas alla de BL.VISIBLE_Z: no se ve, asi que frenarlo no se nota)
      if (libro && libro.tut && objectiveDist > 0 && tutSys.esperaBlanco()) run.dist = Math.min(run.dist, objectiveDist - BL_BLANCO.VISIBLE_Z - 100);
      // (13/12, el autor via DEMO: en la etapa 3 "la bomba nunca llega"): la bomba soltada ANTES del paso del buque (probando la
      // rueda o el boton) vuelve al estante — sin ella el paso de la bomba no se podia cumplir
      if (libro && libro.tut && objectiveDist > 0 && tutSys.esperaBlanco() && run.mslMax && run.msl <= 0 && !pmissiles.some(p => !p.tanque)) run.msl = run.mslMax;
      // LA SAL EN EL PARABRISAS (17/11): pega volando bajo sobre el mar, se va volando alto; el M-60 la evita
      // EL FRIO EN EL PASILLO (systems/frio.js): la temperatura del cielo y la altura, el hielo en las nubes o la
      // lluvia, el cañon que se traba, la turbulencia del frente frio. (Las islas lo hacen con su clima.) EL TUTORIAL TAMBIEN (20/11, el autor: "meter las
      // nuevas mecanicas de clima y frio"): la etapa 1 enseña el hielo que se junta en la nube
      if (chillDef()) climaVientos();
      if (!islas.enPasillo()) {
        const y = plane.y, nub = Math.abs(y - ALTO.NUBES) < ALTO.ESPESOR, seco = y >= ALTO.NUBES + ALTO.ESPESOR;
        const arribaTut = seco && !!(libro && libro.tut && run.hieloArribaTut);
        frio.paso(dt, { temp: frio.tempPasillo(cfg, y), enNube: nub, seco: seco && !arribaTut, rasante: y < 40 && run.sobreAgua,
          humedo: nub || arribaTut || cfg.rain > 0 || (!!cfg.fog && y < 40), sacude: cfg.sky === 'storm' ? 1 : cfg.rain >= 2 ? 0.5 : 0 });
      }
      // (LA SAL, con el aire frio: data/frio.js SAL_T)
      if (stepSalitre(dt * (frio.perfilAvion().sal ?? 1) * (libro && libro.tut ? run.salTutK || 1 : 1), run.sobreAgua && frio.salOk(), siliconadoDe(pichon)) === 'aviso') cartel(T('salitre'), '#d8d2bf', T('salitre_sub'));
      damage.humoAveria(dt);   // el avion roto larga humo (por debajo de AVERIA_HUMO de integridad)
      // EL ROTULO QUE PASA VOLANDO (render/rotulo.js): en el cuadro en que el poder RASANTE se
      // prende —y con el, cambia la camara—, la palabra cruza la pantalla. Reloj de pared.
      { const ra = rasante.active(); if (ra && !rasPrev) rotuloT0 = performance.now(); rasPrev = ra; }
      // EL ALBUM (22/11): los TEMAS se destapan la primera vez que se viven volando
      if (rasante.active()) albumDescubrir('rasante');
      if ((run.sal || 0) >= SALITRE.AVISO) albumDescubrir('salitre');
      if ((run.hielo || 0) > 0.15) albumDescubrir('frio');
      if (chancha.conectado()) albumDescubrir('chancha');
      if (run.radarSeen) albumDescubrir('radar');
      tickAvisoAim9(dt, missiles, !!(libro && libro.tut));
      for (const m of missiles) {
        if (m.done) continue;
        if (m.tipo === 'aim9') albumDescubrir('sidewinder');
        else if (m.tipo === 'wolf') albumDescubrir(m.def === 'cat' ? 'seacat' : 'seawolf');
      }
      if (obstacles.some(o => o.type === 'manpad' && !o.done && o.z > PZ && o.z < 300)) albumDescubrir('antiaereo');
      if (radarP.on) albumDescubrir('radar_sue');
      if (S.state === 'play') albumVolando(dt);
      { const bl = blancoSys.estado(); if (bl.hundido && bl.nombre) albumDescubrir('buque:' + bl.nombre); }
      if (missiles.some(m => m.tipo === 'dart' && !m.done)) albumDescubrir('seadart');
      { const res = blancoSys.estado().res; if (res === 'falla' || res === 'fallacaida' || res === 'dormida') albumDescubrir('espoletas'); }
      if (fs === 'momentum' || fs === 'arena' || fs === 'pasada') {
        // FUNDIDO CORTO AL CRUZAR AL CLIMAX (playtest 16/8). RF-01 pedia CERO corte, y la fase se
        // construyo y se midio asi — pero jugandolo, el autor pidio lo contrario y tiene razon: la
        // camara SI cambia (el pasillo mira de costado, el climax mira adelante desde la cabina) y
        // un cambio de camara sin ningun parpadeo no se lee como continuidad, se lee como un
        // error. "Si cambias de camara MINIMAMENTE fade in - out."
        // Es corto a proposito: avisa que cambio el mundo, no corta la accion.
        fadeT = 0.55;
        return;
      }
      // EL RADAR POR VOZ (M1_CAMBIOS 6): el vuelo anota si te verian, el orquestador lo dice. Mientras
      // sigas arriba te vuelven a hablar — quien espacia los avisos es `cada`, no un gate aparte.
      if (run.radarVisto && avisosMision()) avisar(avisosMision(), 'radar');
      // EL ROTULO DEL LIBRO se va y el tablero entra (ver LIBRO_AUTO_S)
      if (rotLibro) { rotLibro.t += dt; rotSale += dt / ROTULO_SALE; if (rotSale >= 1) rotLibro = null; }
      if (hudEntra < 1) hudEntra = Math.min(1, hudEntra + dt / HUD_ENTRA);
      stepLecciones();
      stepTutorial(dt);
      if (fs === 'objective') {
        // EL EXOCET LLEGA (libro r5): se adelanta solo hasta el portaaviones y estalla alla; la mision se
        // cierra cuando estalla (pasoEscolta), no en este cuadro
        // (con el portaaviones horneado en el mar —escBl— manda su reloj, no la meta del odometro: pasoEscolta)
        if (libroEnTramo() === 'escolta') { if (!escFin && !escBl && persec.active()) escFinArmar(); }
        // EL RESCATE DEL BELGRANO (libro r6): la zona no es un final, es LA BUSQUEDA en mar abierto
        else if (busqDef() && !run.climaxHecho) { if (!islas.enMar()) empezarBusqueda(); }
        else { finishObjective(); return; }
      }
      if (fs && fs.death && !rasante.active()) { onDeath(fs.death); return; }   // (la ULTI: nada te mata, RAS_ASIST)
      // LAS ISLAS: el rumbo y el suelo real, despues del vuelo de siempre (no hace nada fuera de ellas)
      { const mi = islas.pasoPasillo(dt); if (mi === 'aterrizo') { abrirTienda(); return; } if (mi) { onDeath(mi); return; } }
      pasoBusqueda(dt);
      // LAS ISLAS: la base cayo y paso el festejo → la mision termina y se vuelve a PRUEBAS
      // (en el TUTORIAL no: la base rota es un paso, y la etapa la cierra su ultimo paso)
      if (islas.misionCumplida() && !(libro && libro.tut)) { freezeRun(); engineOff(); salirTest(); return; }
      // SECO (V6, rehecho 25/9): relevo con "me quede sin combustible", o eyeccion si era el ultimo
      // LAS ISLAS (19/11, el autor: "se quedo sin nafta y exploto… debe caer y estrellarse y quiza yo como jugador
      // puedo eyectarlo para salvarlo"): sin relevo ni estallido — el motor se apaga, el gas no sube y el avion
      // planea hasta el suelo (o el agua: islas.js lo cobra como choque). Mientras cae, Q+E / L1+R1 eyecta.
      if (eyecArmT > 0) eyecArmT = Math.max(0, eyecArmT - dt);
      run.eyecArma = eyecArmT / EYEC_ARMA_S;   // (lo lee el recuadro del piloto: EYECCION PREPARADA)
      if (!islas.enPasillo() && !secoAhora()) { eyecArmT = 0; eyecPadYa = false; run.eyecArma = 0; }
      if (eyectoPend) cartelSostenido('islasSeco', false);   // (el avion vacio cae: nada que avisar ni a quien eyectar)
      else if (cfg.fuelOn && run.fuel <= 0 && islas.enPasillo()) { if (islasSeco()) return; }
      else if (secoAhora()) { if (secoCayendo()) return; }
      else cartelSostenido('islasSeco', false);
      // LA EYECCION A PEDIDO EN LAS ISLAS (20/11, el autor: "como me eyecto en teclado? agregar tambien"): con nafta
      // tambien —un avion roto, un Harrier encima—, Q+E juntas (L1+R1) SOSTENIDAS EYECCION_T s. Sostenido y no al
      // toque: Q y E son el rolido, y apretarlas juntas un instante no tiene que tirarte del avion.
      if (islas.enPasillo() && !eyectoPend && !(cfg.fuelOn && run.fuel <= 0)) {
        if (eyecPadYa) { eyecPadYa = false; eyectaT = 0; cartelSostenido('islasEyecta', false); eyectar(islas.sobreTierra(), true); return; }
        const pide = (inp.rollL && inp.rollR) || flags.padEyect;
        eyectaT = pide ? eyectaT + dt : 0;
        cartelSostenido('islasEyecta', pide, T('islasEyectando'), P.warn, { alerta: true, glifos: glifosEyecta() });
        if (eyectaT >= EYECCION_T) { eyectaT = 0; cartelSostenido('islasEyecta', false); eyectar(islas.sobreTierra(), true); return; }
      }
      // LLEGASTE A CASA (PLAN_MISION_CINCO_FASES §11): la VUELTA se termino. En una mision sin
      // fases esto es siempre falso y el pasillo cierra donde cerro siempre — en el objetivo.
      // (…no durante el ESCAPE ni su viraje: ahi el final es VOLVISTE A SALVO, no la pista — 8/10)
      // (en el TUTORIAL la vuelta se estira hasta que se practico lo que va en ella: ver tutSys.antesDeAterrizar)
      // EL ATERRIZAJE, APAGADO POR AHORA (18/11, el autor: "la mecanica de aterrizaje quitemosla del tutorial y del juego;
      // despues la mejoramos"): al llegar a casa se cierra la mision como VOLVISTE A SALVO. `ATERRIZAJE` la vuelve a prender.
      // (en el TUTORIAL no se cierra por llegar: la etapa termina con sus pasos)
      if (fases.llegaste() && !blancoSys.escapando() && !vir && !virVid && !(libro && libro.tut)) {
        if (ATERRIZAJE) iniciarAterrizaje(); else { volvioSalvo = true; finishObjective(); }
        return;
      }
      // RF-01: con clímax PASADA, los spawns se cortan ENTRY_CLEAR_M antes del buque. El último
      // tramo del pasillo se vacía y lo único que queda adelante es el blanco — es la mitad de
      // "sin corte": no hay obstáculos que desaparezcan de golpe al abrirse el mundo.
      // En PASADAS MORTALES no hay spawns EN NINGUN momento: el modo entero ES ese último tramo,
      // y meterle obstáculos lo volvería otra vez el PASILLO con un barco al final.
      // LA SUELTA (systems/blanco.js): el buque se mueve y juzga ANTES de las colisiones — las bombas
      // se miden contra el casco de este mismo cuadro.
      if (runClimax() === 'suelta') {
        if (exoPil) exoPilCruce(dt);
        const b = blancoSys.step(dt);
        // ¡LE DISTE! MIENTRAS DURA LA CAMARA LENTA (autor, 8/10): arranca con el impacto armado, en el
        // cartel de arriba; cuando la camara lenta termina (el cruce) sale grande el ¡ESCAPÁ YA!
        { const ln = blancoSys.lento(); if (ln && !lentoPrev) cartel(T('rot_ledi'), '#7fe07a', null, { alerta: true }); lentoPrev = ln; }
        // EL RECIBIMIENTO: las ametralladoras del buque que te erran (decoracion, systems/recibe.js)
        stepRecibe(dt, blancoSys.negro(), PZ);
        // LAS SEÑAS, a la radio: lo que Puma canta de la aproximacion. La de OTRA PASADA espera al
        // otro lado del negro, igual que la linea de la vuelta en volverDelBlanco().
        const av = avisosMision();
        for (const c of blancoSys.cues()) {
          // LA LARGA SE ESCRIBE GRANDE (autor, 7/10): el rotulo gris ¡MUY LARGA! ¡FALLASTE!
          if (c === 'larga') { if (ROTULOS_SUELTA) falloT0 = performance.now(); cartel(T('rot_larga'), '#c9ced3', T('rot_fallaste'), { alerta: true, subCol: '#ff6a50' }); }
          // ¡LE ERRASTE! antes del negro (8/10) — salvo que el ¡MUY LARGA! todavia este en pantalla
          if (c === 'errado' && falloT0 < 0 && blancoSys.estado().res !== 'larga') {
            if (ROTULOS_SUELTA) errarT0 = performance.now();
            cartel(T('rot_erraste'), '#ff6a50', null, { alerta: true });
          }
          // OTRA PASADA del mismo avion (la mision da varias): tambien vuelve a encontrar el buque como lo dejo
          if (c === 'reencare') placaDefT = 1.6;
          // EN EL TUTORIAL errar no cuesta la bomba: la otra pasada vuelve a traer una (el casco espera)
          if (c === 'reencare' && libro && libro.tut) {
            const e = blancoSys.estado(); e.centroN = Math.max(1, e.centroN | 0);
            // (21/11, el autor: "el reinicio esta MUY cerca: darte mas espacio, o activar momentum"): la otra pasada
            // arranca TUT_REENCARE_EXTRA mas lejos, y con la barra del MOMENTUM llena para frenar el tiempo
            run.dist -= TUT_REENCARE_EXTRA; blancoSys.alOdometro();
            tempo.llenar(); cartel(T('tutReencare'), P.accent, T('tutReencareSub'));
          }
          if (av && av['bl_' + c]) avisar(av, 'bl_' + c);
        }
        // EL CRUCE es el fin del ataque: se le pasa por encima al buque y corta a negro. Hundido,
        // cierra por el embudo de siempre (la vuelta si la mision la tiene, si no el recuento).
        // (el negro lo pinta el propio sistema —blancoSys.negro()— debajo de la radio: aca solo se
        // cierra lo que el negro ya tapo)
        if (b === 'hundido') { if (!(exoR5 && exoSaleT >= 0) && !escFin) finishObjective(); return; }   // (el Exocet del SE: cierra exoSaleT, con la pasada de los A-4 a la vista)
        // CICLO DE MUERTE: ERRAR NO SE REPITE (28/11, el autor: "esta bien fallar, no hay que repetir, se sigue al proximo
        // objetivo y asi infinitamente; el que le haya pegado a todos gana mas puntos"). Ni relevo ni derrota: el blanco
        // siguiente, sin los puntos del hundido ni la carta del objetivo vencido. (Las misiones siguen reintentando.)
        if (gameMode === 'cycle' && suelto() && (b === 'errado' || (b && b.fallo))) { siguienteBlanco(true); return; }
        if (b && b.fallo) { die(b.fallo); return; }
        // ERRASTE, EN UNA MISION: el ataque era de la escuadrilla EN FILA. Si queda un avion vivo y
        // sano —y todos llevan la bomba del centro—, el de atras toma la pasada; si no, derrota.
        if (b === 'errado') {
          if (canRelevo(vidasJugables())) {
            blancoSys.enFila(); placaDefT = 2.2; onPassSpent({ spent: 'suelta', why: 'death_fallo_blanco' });
            caza.despejar();   // los Harriers que te seguian pasaron el buque con vos: no se rebobinan (8/10)
            // EL REBOBINADO: `enFila` ya dejo el buque a FILA_M; la cinematica arranca con el pasillo
            // corrido hasta REBOBINA_Z y lo devuelve (ver el bloque del relevo)
            const rr = squad.relevo();
            if (rr && rr.solo) { rr.reb = BL_BLANCO.FILA_M - BL_BLANCO.REBOBINA_Z; rr.off = 0; }
          }
          else die('death_fallo_blanco');
          return;
        }
        // CHOCASTE CON EL BUQUE EN EL CRUCE (29/9): el avion se pierde. Va ANTES del escape, que ese
        // mismo cruce habia abierto: si queda escuadron, el siguiente de la fila vuelve a encarar el
        // mismo buque —con su fuego y su daño— y puede pegarle de nuevo (suma puntos); si no queda
        // nadie, la mision se pierde, aunque lo hayas hundido.
        // EN CAMPAÑA NO MUERE NADIE POR GAMEPLAY (norma 3/8; el autor, 29/9: "solo perdemos aviones
        // segun el guion"): ahi el avion queda AVERIADO y vuelve a la base — `relevoRompe`, el mismo
        // criterio de todo relevo. Fuera de la campaña, explota.
        if (b && b.roce && ((escFin && escFin.pego) || escPas)) {
          // (el final de la escolta: pasa por encima — pasoEscFin; y en la pasada de las bombas tambien: 6/12, el autor: "cuando yo
          // atravieso el barco termina" — sin relevo que vuelva a encarar; el cruce abre el escape, abajo)
        }
        else if (b && b.roce) {
          // (EN EL TUTORIAL el avion no se cae: el choque pega en la chapa, sacude y el buque vuelve a la fila — 21/11)
          if (sinMuerteAhora()) { explodeAt(plane.x, plane.y, PZ + 2, false); run.shake = Math.min(9, run.shake + 6); onDeath(b.roce); return; }
          // (en campaña el choque contra el buque revienta y se pierde la mision — ver onDeath)
          if (relevoRompe()) { die(b.roce); return; }
          choqueArrastre('death_buque');   // (contra el casco: rebota y cae al pie — el arrastre, 4/12)
          if (canRelevo(vidasJugables())) {
            squad.startRelevo(b.roce); setState('relevo');
            reencareTrasChoque = true;   // al terminar la cinematica, el buque vuelve a la fila (abajo)
            // (CICLO, 3/12, el autor: "tire la bomba, no estallo, pase por encima del barco y al horizonte aparece otro
            // prendido fuego: no son instancias separadas, y deberian"): en el CICLO errar no se repite — el que entra va
            // al blanco SIGUIENTE, no al mismo buque como lo dejo el anterior
            if (gameMode === 'cycle' && suelto()) { reencareTrasChoque = false; cicloSigueTrasRelevo = true; relevoSuelto(null); }
          } else die(b.roce);
          return;
        }
        // EL ESCAPE (PLAN_VUELTA_REAL V0): lo hundiste en una mision con vuelta y lo pasaste por
        // encima. No hay negro: en ese cuadro te ven todos —todas las estrellas, el radar en rojo, la
        // alarma que ya sonaba— y el pasillo sigue. La fase del escape tapa a las de la vuelta.
        if (b === 'escape' || (b && b.escape)) empezarEscape();
        // …Y EL VIRAJE: sin estrellas, escapaste. Es la bisagra entre las dos mitades, y el pasillo
        // no la puede mostrar —no rota—, asi que la cuenta un video (ver `viraje`).
        // EL FIN DEL ESCAPE ES SALIR DEL RADAR (8/10, el autor: "el objetivo final es salir del radar luego
        // de haber atacado, con las alarmas prendidas; una vez que salgo, cinematica y pantalla de partida
        // satisfactoria"). Con ruta, la linea es el horizonte de radar de la vuelta; sin ruta, perder las
        // estrellas, como antes.
        // (EL SHEFFIELD, 26/11: escape SIN vuelta — la ruta no tiene linea de salida del radar; se sale perdiendo las estrellas)
        const salio = rutaSys.hay() && fases.hayVuelta() ? !rutaSys.enAlcance() : run.estrellas <= 0;
        // (en el TUTORIAL el escape no lo narra el elenco de la campaña: el video del viraje y listo)
        // CICLO DE MUERTE (28/11, el autor: "tiene que tener la parte de ESCAPA para perder las alarmas y esquivar enemigos"):
        // sin viraje ni video — perdidas las estrellas, el blanco siguiente, en vuelo
        if (blancoSys.escapando() && salio && !vir && gameMode === 'cycle' && suelto()) {
          escapeSys.terminar(); fases.tapar(null); blancoSys.terminarEscape(); missiles.length = 0;
          finishObjective(); return;
        }
        if (blancoSys.escapando() && salio && !vir) { vir = { fase: 'perdimos', t: 0 }; if (!(libro && libro.tut)) radioTramo('vir_perdimos'); missiles.length = 0; }
        // LA LINEA RECTA (V2): la artilleria de popa tira mientras escapas. Un tiro que pega es un
        // golpe de chapa; si el avion no aguanta, entra el siguiente — y el escape sigue.
        const es = blancoSys.escapando() && !vir ? escapeSys.step(dt, !!chancha.snapshot()) : null;   // (27/11: con la Chancha, el buque calla)
        if (es === 'hit') {
          escapeSys.limpiar();
          // EN ESCUADRON (el modo de siempre) UN TIRO DE POPA NO ES UN DERRIBO (8/10, el autor: "me matan
          // todo el tiempo"): ahi cualquier impacto se llevaba el avion, y el artillero —pensado para
          // sacar escudo— bajaba cinco aviones en trece segundos. Ahora es un golpe de chapa, y recien
          // el ESC.GOLPES-esimo de ESTE avion lo baja. Con salud (INTEGRIDAD/VISUAL), la cuenta de siempre.
          // (13/12: el ESCUADRON tiene salud — core/damage.js SQUAD_GOLPE.death_popa, 3 tiros como antes —: el golpe pasa por
          // takeHit en todos los modos, y larga su "-N" al reloj de SALUD)
          if (damage.takeHit('death_popa')) { onDeath('death_popa'); return; }
          escapeSys.perforar();          // aguantaste el tiro: ¿te perforo un tanque? (V4)
        }
        // LA VIBORA (V3): el unico aviso es un cartel y no una radio — rige el silencio. Dice QUE
        // hacer, una vez; como se juega lo cuentan los piques que se van cerrando.
        if (es === 'vibora') cartel(T('esc_vibora'), P.warn);
        // LA FUGA (V4): el tanque perforado pierde por segundo, vueles como vueles
        if (escapeSys.fugaOn() && cfg.fuelOn) run.fuel = Math.max(0, run.fuel - BL_BLANCO.FUGA_PCT_S * dt);
        stepCap(dt);
        if (vir) {
          vir.t += dt;
          if (vir.fase === 'perdimos' && vir.t >= (libro && libro.tut ? 0.6 : BL_BLANCO.VIR_LEER)) { vir = { fase: 'rumbo', t: 0 }; if (!(libro && libro.tut)) radioTramo('vir_casa'); }
          else if (vir.fase === 'rumbo') {
            // bajo el negro nadie maneja: nada puede pegarte ni podes irte al agua sin verlo
            for (const o of obstacles) o.done = true;
            missiles.length = 0; plane.y = Math.max(plane.y, 5);
            // (EN EL TUTORIAL sin el video ni el negro: "sin tanta transicion" — 21/11)
            if (libro && libro.tut) { vir = null; finViraje(); return; }
            if (vir.t >= BL_BLANCO.VIR_NEGRO) { viraje(); return; }
          }
        }
      }
      if (gameMode !== 'pasadas' && !(runClimax() === 'pasada' && pasada.spawnsCut(run.dist, objectiveDist))
        && !(runClimax() === 'suelta' && blancoSys.spawnsCut(run.dist))
        // …y MIENTRAS EL COMPAÑERO TE MIRA LA PANZA (V4): la reunion era fuera del fuego — con la
        // vuelta sembrando desde el primer metro, en la prueba te chocabas en plena seña (medido)
        && !senasActivas()
        // (en LAS ISLAS no se siembra el pasillo 2D: el obstaculo es el terreno)
        && !islas.enPasillo())
        { spawnSystem(dt, objectiveDist); faunaSiembra = true; }  // aparicion de obstaculos y soldados (nunca corta el frame)
      // EL SEA WOLF (systems/seawolf.js): la defensa cercana del buque de la suelta. Fija, tira su
      // salva y recarga mientras estes adentro de su zona. No tira con el negro ni la camara lenta del
      // final, ni en el escape (ahi te busca la artilleria de popa).
      {
        const sws = seawolfSys.step(dt * (run.defK || 1), { pz: PZ, plane,   // (ATAQUE COORDINADO: tiran mas lento)
          activo: runClimax() === 'suelta' && !cfg.devcam && blancoSys.negro() <= 0 && blancoSys.slow() === 1 && !blancoSys.escapando() });
        if (sws === 'fija') { beep(1400, 0.05, 'square', 0.04); setTimeout(() => beep(1400, 0.05, 'square', 0.04), 110); }
        if (sws === 'tira') { beep(980, 0.09, 'sawtooth', 0.05, -300); run.shake = Math.min(6, run.shake + 1); }
      }
      radioSistemas();
      if (placaDefT > 0 && (placaDefT -= dt) <= 0) placaDefensas();
      // LA ARTILLERIA DEL BUQUE (systems/artilleria.js, PLAN_DEFENSAS_BUQUE F3): el 4,5" y los montajes
      // de 20/40 mm, que salen de sus sistemas. Con la defensa del blanco anulada (la carta ITB), callados.
      {
        const artActivo = runClimax() === 'suelta' && !cfg.devcam && blancoSys.negro() <= 0 && blancoSys.slow() === 1
          && !blancoSys.escapando() && !(suelto() && run.itb) && !escFin && !(escBl && !escPas);   // (6/12: en la pasada de las bombas, el buque tira)
        // (21/11: el sonido del fuego del buque — balas cerca y chapa — mientras el buque te tira, systems/audio.js)
        fuegoBuqueOn = artActivo;
        const ar = artilleria.step(dt, { pz: PZ, k: run.defK || 1, activo: artActivo });
        // LOS PIQUES DE LA RAFAGA (21/11): mientras sale una rafaga del buque, las balas pican el agua alrededor tuyo
        if (artilleria.rafaga()) {
          piqueRafT -= dt;
          if (piqueRafT <= 0) {
            piqueRafT = 0.1 + Math.random() * 0.25;
            const dz = 12 + Math.random() * 70, dx = (Math.random() - 0.5) * 40;
            piqueAgua(plane.x + dx, 0, PZ + dz);
            salpiconSfx(1 - Math.min(1, (dz + Math.abs(dx)) / 100));   // (su sonido, mas fuerte cuanto mas cerca)
          }
        } else piqueRafT = 0;
        if (ar === 'salva') { if (!sfxOne('aguaColumna', 0.8 + Math.random() * 0.2)) beep(90, 0.22, 'sawtooth', 0.05, -40); }   // el cañonazo del 4,5" (21/11: la columna de agua)
        else if (ar === 'roce') { run.score += 50; run.shake = Math.min(6, run.shake + 1.4); }
        else if (ar && ar.golpe) {
          run.shake = Math.min(8, run.shake + 3);
          if (damage.takeHit(ar.golpe)) { onDeath(ar.golpe); return; }
        }
      }
      const hit = collisionSystem(dt);   // impactos → devuelve { death } si un choque fue fatal
      if (hit && !rasante.active()) { onDeath(hit.death); return; }   // (la ULTI: inalcanzable, RAS_ASIST)
      // LA FAUNA DEL MAR (4/12, systems/fauna.js): ballenas y delfines; siembra donde siembra el pasillo, salta y choca
      if (arosOn()) arosSys.step(dt, faunaSiembra && !islas.activa(), PZ);
      if (run.puntosVientos) puntosV.step(dt, faunaSys.visibles(), PZ);   // (tiempo, km, rasante, piruetas, fauna)   // (los aros de VIENTOS · DESTREZA, systems/aros.js)
      { const fz = faunaSys.step(dt, faunaSiembra && !islas.activa(), PZ); faunaSiembra = false;
        if (fz && fz.death && !rasante.active()) { onDeath(fz.death); return; } }
      // LAS ESTAMPITAS DE FAUNA (5/12, data/album.js FAUNA_ALBUM): la especie que se ve en pantalla, en el pasillo o en
      // LAS ISLAS (3D) — en cualquier modo menos el TUTORIAL (el autor: "solamente en mapas no en tutorial")
      { const av = fauna3d.avistados();
        // (12/12, el autor: "las estampitas… de tierra deben otorgarse cuando el jugador pasa cerca de una de estas cosas en una
        // velocidad de fase 1"): la fauna de tierra solo cuenta pasando cerca y despacio (FAUNA_VISTA en data/fauna.js)
        const lento = (run.velU ?? 1) <= GAS_ZONAS.VEL[1] + FAUNA_VISTA.MARGEN;
        if (!(libro && libro.tut)) { for (const sp of faunaSys.enPantalla(lento)) albumDescubrir('fauna:' + sp, true); for (const sp of av) if (!FAUNA_VISTA.TIERRA.includes(sp) || lento) albumDescubrir('fauna:' + sp, true); } }
      // LA COLA (PLAN_HARRIERS_PERSECUCION, PLAN A). Corre SOLO acá, en el PASILLO: el §6.6 pide
      // que no aparezca en ARENA, PASADA ni MINUTOS SAGRADOS, y la forma de garantizarlo es que
      // el duelo no tenga ningun otro sitio desde donde correr. Devuelve señal como todos: si te
      // engancha, la muerte entra por el embudo de siempre y el relevo aplica.
      // CALMA (sonda, QUITAR): vacia el pasillo para poder MIRAR el duelo. Es el mismo criterio
      // que `__pdef(0)` en la pasada — la seccion que mide una cosa apaga lo que no esta midiendo.
      // Sin esto, juzgar la coreografia del sobrepaso depende de no comerse un mastil en el medio,
      // y el ciclo entero dura casi un minuto. En el juego normal `cazaCalma` es siempre false.
      // …MENOS EL SIDEWINDER (30/9): desde que el Harrier te tira el suyo, el misil es PARTE del
      // duelo que la calma existe para mirar. Borrarlo con el resto dejaba la cola sin dientes justo
      // en la sonda que la mide.
      if (cazaCalma) {
        obstacles.length = 0; soldiers.length = 0; estallidos.length = 0; run.detection = 0;
        for (let i = missiles.length - 1; i >= 0; i--) if (missiles[i].tipo !== 'aim9') missiles.splice(i, 1);
      }
      if (cazaProbe && !cazaArmed && run.t > 1.5) { cazaArmed = true; caza.start(cazaProbe); }
      // LOS ACTORES: los Fieles que entraron a hacer una pirueta en escena. Corren con el dt del
      // MUNDO —si el tiempo se dilata, la figura se dilata con el— y no devuelven señal: no pueden
      // matar a nadie ni terminar nada. Se limpian solos (tope de vida en data/moves.js).
      if (!islas.enPasillo()) wingmv.update(dt);
      // LOS TIROS DE UTILERIA (EL TEATRO AEREO, TA0). Van con los actores y por la misma razon:
      // corren con el dt del MUNDO y no devuelven señal. **No estan en ninguna de las cinco listas
      // de core/world.js**, asi que la rutina de colision ni siquiera los ve — no hay daño porque
      // no hay codigo de daño (docs/sistemas/PLAN_TEATRO_AEREO.md §2).
      if (!islas.enPasillo()) teatro.update(dt);
      // EL DIRECTOR, tambien en el PASILLO. Hasta ahora solo corria adentro del PULSO (que lo
      // actualiza el mismo): esto es lo que deja mirar una maniobra FILMADA sobre el vuelo normal.
      // Corre con el reloj de PARED —una cinematica no se dilata con el mundo que ella misma
      // dilata— y su señal `done` no tiene a quien avisarle: la timeline se apaga sola.
      if (S.state === 'play') cine.update(dtReal);
      // EL DIRECTOR (H4): decide SI hay duelo, mirando la mision y no el duelo. La intensidad es
      // dato de nivel (cfg.caza, 0..2 — m1 en 0 porque el tutorial no se pelea) y `meta` en 0
      // significa pasillo infinito, donde no hay techo de duelos. Con la sonda `?caza` puesta el
      // director se calla: la sonda ya armo el suyo y dos directores serian dos Harrier (§6.2).
      if (!cazaProbe && !islas.enPasillo()) caza.cazaDirector(dt, {
        // la intensidad sale del TRAMO si la mision los trae (SPEC_TRAMOS RF-02) y del cfg si no:
        // el transito del Narwal es `caza: 0` sin que la mision entera deje de tener Harriers.
        // …y de la FASE si la mision declara fases, con la cadena tramo → fase → cfg (la misma
        // que usa el sembrador). Y `voces` viaja en el mismo paquete: en las fases mudas el duelo
        // arranca sin aviso por radio, que es como el silencio del §11.2 llega a LA COLA sin que
        // caza.js tenga que enterarse de que existen las fases.
        // …y si te PINTARON en un filo, el mundo te espera armado por el resto de la corrida
        // (§11.3). Es el precio de 'cap': no perdes la partida, perdes la sorpresa. `run.pintado`
        // vale 0 en toda mision sin fases, asi que el pasillo de siempre no se entera.
        // …Y LAS ESTRELLAS LE PONEN EL PISO (PLAN_ESTRELLAS_BUSQUEDA §5): a cero la cola es la
        // que la mision quiso, y de ★1 en adelante se habilita aunque la fase la haya apagado.
        // Es un piso y no una suma: sumar hacia arriba desbordaba el rango 0..2 que el director
        // acota igual, y ademas hacia que una mision sin cola pasara a tenerla el doble.
        // (BARRIDO DE MIRAGE, 18/10: por unos km no entra ninguna pareja nueva)
        // (EL TRAMO DEL EXOCET, 23/11: sin cazas de base — solo si te pintan, por las estrellas)
        intensidad: chanchaFrena() ? 0 : suelto() && run.mirageHasta > kmCorrida() ? 0 : pisoEstrella('caza', run.soloMar ? 0 : tramos.val('caza', fases.val('caza', cfg.caza)), run.estrellas),
        voces: fases.val('voces', true),
        dist: run.dist, meta: objectiveDist, ciego: inBank(), jets: run.jets,
        // EL RADAR ENCIMA apura a la pareja siguiente (1/10; desde el 3/10 no trae mas a la vez)
        refuerzo: run.estrellas,
        // DE A PAREJAS (3/10, data/patrullas.js): cuantas a la vez, por mision
        pares: paresDe(curMission()),
      });
      // PERSECUCION (PLAN_HARRIERS_PERSECUCION, PLAN B). Corre en el mismo lugar que LA COLA y por
      // la misma razon: es una variante del PASILLO, y no tenerle otro sitio desde donde correr es
      // mas confiable que un chequeo de estado que alguien se puede olvidar de agregar.
      if (persecProbe && !persecArmed && run.t > 1.5) {
        persecArmed = true;
        persec.startPersec({ infinito: true });
      }
      // N1 le puso la banda: si lo perdes o lo chocas, la muerte entra por el embudo de siempre.
      const ps = persec.persecSystem(dt);
      if (ps && ps.death) { onDeath(ps.death); return; }
      // LA ESCOLTA DEL EXOCET (libro r5): amenazas al misil, compañeros que caen, y el misil derribado
      if (libroEnTramo() === 'escolta' && pasoEscolta(dt)) return;
      if (libroEnTramo() === 'sigue') pasoSigue();
      tickSuper(dt);
      pasoGuia(dt);
      pasoBuscaExo(dt);
      if (pasoZonas(dt)) return;
      if (pasoZonaLanza()) return;
      // EL GUION SE LLEVO AL LIDER (LA REGLA DEL AMIGO, systems/persec.js). No es tu muerte: es la
      // de el, y el pasillo sigue. Se anuncia y nada mas — si el guion quiere que ademas te cueste
      // algo, es el guion el que lo escribe.
      if (ps && ps.guion) { cartel(T(ps.guion), P.warn); duck(0.5); }
      // SONDAS DE LA COLA (QUITAR). Las dos son inertes con el juego normal: `czAlto` en null no
      // toca una linea del vuelo y `czMv` en null deja `run.mv` como estaba. La pirueta se inyecta
      // POR UN CUADRO y se restaura enseguida, para que probar el combo que fuerza el sobrepaso no
      // le mienta al motor de piruetas — que es el dueño de ese campo.
      if (czAlto !== null) {
        if (czBrk > 0) { czBrk -= dt; czAltoX += 45 * dt; }   // el quiebre sostenido de __czquiebre
        plane.y = czAlto; plane.vy = 0;
        plane.x = czAltoX; plane.vx = 0;
      }
      // VELOCIDAD CLAVADA (sonda, QUITAR). Se pisa DESPUES del motor de vuelo y ANTES del duelo,
      // que es el unico orden que sirve: la velocidad de cierre del Harrier se calcula contra
      // `run.spd` de este cuadro, y medirla con el gas de verdad daria un numero distinto cada vez.
      if (czSpd !== null) run.spd = czSpd;
      const mvSave = run.mv;
      if (czMv) { run.mv = czMv; czMv = null; }
      const cz = caza.cazaSystem(dt);
      run.mv = mvSave;
      if (cz && cz.death) { onDeath(cz.death); return; }
      // líneas de velocidad
      // (12/12, GAS_ZONAS.RAYAS, el autor: "la ultima zona debe sentirse mas veloz"): en la muesca 4 del REGULADOR, de mas
      const zona4 = cfg.vert === 'reg' && muescaDe(run) >= GAS_ZONAS.MUESCAS && !run.regCorte;
      if (run.boost || run.rasLevel > 0 || run.spd > 115 || zona4) {
        const n = (run.boost ? 3 : 1) + run.rasLevel + run.afterTier + (zona4 ? GAS_ZONAS.RAYAS : 0);
        for (let i = 0; i < n; i++) {
          const a = Math.random() * 6.283;
          streaks.push({ a, r: 26 + Math.random() * 20, v: 240 + Math.random() * 160, life: 0.5 });
        }
      }
      streaks.forEach(s => { s.r += s.v * dt; s.life -= dt; });
      prune(streaks, s => s.life > 0 && s.r < (s.rmax || 260));

      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; p.life -= dt; });
      prune(parts, p => p.life > 0); capParts();
      popups.forEach(p => { p.y -= p.vy * dt; p.life -= dt; });
      prune(popups, p => p.life > 0);
      run.shake = Math.max(0, run.shake - dt * 10);
      run.bloodSplat = Math.max(0, run.bloodSplat - dt * 0.3);   // la mancha de sangre se desvanece (~3 s)
      if (run.boost) run.shake = Math.max(run.shake, 0.8 + (plane.y < 5 ? 0.7 : 0));

      // MOMENTUM: con el tiempo partido, el motor pasa al latido grave del climax (el mismo
      // engineRumble) y la musica se agacha — duck() por frame la sostiene abajo y tickDuck la
      // recupera solo al soltar. La punteria (mouse) sigue en tiempo real: es por frame.
      if (tempo.active()) { engineRumble(run.t); duck(0.25); }
      else engineFly(run.spd, run.boost, run.boost ? 0.030 : 0.017);
      if (run.fuel <= 0 && Math.random() < 0.05) beep(90, 0.08, 'sawtooth', 0.03);
    }

    // ---------- render ----------

    // ESTADOS QUE LLEVAN MARCO: los del PASILLO, donde hay un carril que enmarcar. El 'takeoff'
    // entra porque el despegue ya es el pasillo (con la formacion delante), y 'dead'/'relevo'
    // porque el mundo sigue en pantalla — apagar el velo justo ahi seria un parpadeo.
    const MARCO_STATES = ['play', 'takeoff', 'landing', 'dead', 'relevo', 'pulso'];

    function draw() {
      setPZ(enCabina() ? CABINA.PZ : CABINA.PZ_AFUERA);
      setNiebla(fogFade());   // el brillo del filo se apaga en la niebla (render/borde.js)
      inicioLuz();   // la capa de luz del resplandor arranca vacia (ver render/brillo.js)
      ctx.setTransform(SC, 0, 0, SC, 0, 0);   // buffer 2×: todo el dibujo sigue en coords 320×180
      // EL SACUDON SALE DEL RELOJ DEL JUEGO, no de Math.random (18/11, "en la pausa a veces el avion queda temblando"):
      // con el mundo quieto (pausa, dialogo congelado) run.t no avanza y la camara queda quieta en vez de vibrar
      const ruidoT = k => { const v = Math.sin(run.t * 91.7 + k * 78.233) * 43758.5453; return v - Math.floor(v) - 0.5; };
      const sx = ruidoT(1) * run.shake * cfg.temblor, sy = ruidoT(2) * run.shake * cfg.temblor;   // (OPCIONES → TEMBLOR, 6/12)
      const cm = momentum.cam();
      ctx.save(); ctx.translate(Math.round(sx) - cm.x, Math.round(sy) - cm.y);   // momentum: el mundo se mueve, la mira no
      // EL BORDE QUE QUEDABA AL DESCUBIERTO (11/12, el autor: "a veces se mueve la pantalla y se ve LLUVIA abajo"): al correr
      // el mundo con el sacudon (o el momentum), el filo opuesto quedaba sin pintar y asomaba lo del cuadro anterior. Se
      // agranda el mundo apenas lo justo para que el corrimiento nunca deje un borde vacio
      // (…SOLO EL MUNDO, 12/12, el autor: "tiembla toda la UI": el HUD se dibuja adentro de esta misma transformacion y se
      // agrandaba y achicaba con cada sacudon — `bordeZ` lo deshace antes del HUD, abajo)
      let bordeZ = null;
      { const ox = Math.abs(Math.round(sx) - cm.x), oy = Math.abs(Math.round(sy) - cm.y);
        if (ox > 0.01 || oy > 0.01) { const z = 1 + Math.max(2 * ox / W, 2 * oy / H) + 0.004, cx = W / 2 - (Math.round(sx) - cm.x), cy = H / 2 - (Math.round(sy) - cm.y);
          ctx.translate(cx, cy); ctx.scale(z, z); ctx.translate(-cx, -cy); bordeZ = { z, cx, cy }; } }
      // R5: ZOOM-PUNCH — el impacto de la bomba empuja la camara hacia adelante un instante. Sin
      // congelar el mundo, sin mover el eje: solo un scale de 1..1.08 que se abre y se cierra. Es lo
      // que separa "pego" de "PEGO".
      const pA = pasada.active();
      if (pA && pA.zoomPunch > 0) {
        const zp = 1 + pA.zoomPunch * 0.08;
        ctx.translate(W / 2, H / 2); ctx.scale(zp, zp); ctx.translate(-W / 2, -H / 2);
      }
      // ALABEO (momentum): el MUNDO ENTERO (horizonte, mar Y BARCO) gira -mom.roll alrededor
      // del centro — el avion rola sobre su eje longitudinal y la cabina queda fija.
      // drawMomentum deshace esta rotacion recien al dibujar cabina/mira/letterbox.
      const momA = momentum.active();
      if (S.state === 'momentum' && momA) {
        const rcx = W / 2 + cm.x, rcy = H / 2 + cm.y;
        ctx.translate(rcx, rcy); ctx.rotate(-momA.roll); ctx.translate(-rcx, -rcy);
      }
      // CAMARA CERCA (V): magnifica el mundo entero (avion incluido) anclado al sprite.
      // Zoom-in siempre muestra un SUBCONJUNTO de la pantalla ya pintada: no descubre bordes.
      // Se deshace antes del HUD (el HUD no se agranda).
      const zoomOn = camZoomOn();
      let turboHecho = false;   // (el barrido del turbo ya se dibujo debajo de la cabina: ver enCabina mas abajo)
      const drawTurbo = () => drawDesenfoque(S.state === 'play' && run.boost && run.fuel > 0 ? 1 : 0,
        S.state === 'play' && (tempo.active() || blancoSys.lento()) ? 1 : 0,   // + el MOMENTUM OBLIGADO de la suelta
        S.state === 'play' && rasante.active() ? 1 : 0);
      if (zoomOn) {
        const zc = proj(plane.x, plane.y, PZ);
        ctx.save();
        ctx.translate(zc.x, zc.y); ctx.scale(camZ, camZ); ctx.translate(-zc.x, -zc.y);
      }
      // HORIZONTE GIRATORIO (cfg.horizon, ver core/horizon.js): el MUNDO se inclina con el avion
      // durante las piruetas. Misma tecnica y MISMO CENTRO que el alabeo del momentum de arriba,
      // y no es casualidad que alcancen los margenes: el cielo y el mar se pintan de -70 a W+140
      // y desde y=-140 justamente para cubrir un giro completo alrededor del centro.
      // Se DESHACE antes de dibujar el avion: el sprite es la "cabina" y queda derecho.
      // …y en EL PULSO lo inclina la PIRUETA DEL PREMIO: la maniobra que se tecleo se vuela de
      // verdad (systems/moves.js) y eso se ve como el horizonte dando la vuelta. REEMPLAZA a
      // hzWorld() en vez de sumarse: desde que 'pulso' esta en la lista de hzMode() (para que la
      // camara de tercera compense el rolido del sprite) las dos cuentas darian el mismo giro y
      // el mundo giraria el doble.
      const hzW = S.state === 'pulso' ? 0 : hzWorld();
      // EN CABINA el CABECEO corre el mundo (el falso horizonte de la espiga, core/cabina.js): trompa
      // arriba = el horizonte baja en el parabrisas
      const hzP = enCabina() ? plane.pitch * CABINA.CABECEO_PX : 0;
      const mundoGira = !!(hzW || hzP);
      if (mundoGira) {
        ctx.save();
        const hcx = W / 2 + cm.x, hcy = H / 2 + cm.y;
        ctx.translate(hcx, hcy); ctx.rotate(hzW); ctx.translate(0, hzP); ctx.translate(-hcx, -hcy);
      }
      // MUNDO 3D (three.js) del fallback: en el ARENA VIEJO (momentum.js) el fondo completo
      // (cielo+mar+BARCO, flag MOM3D.on); en PASILLO sobre mar abierto solo cielo+mar (flag
      // MOM3D.sea). El blit va DENTRO de los transforms (roll/paneo/zoom/shake le pegan al 3D);
      // la capa 2D va encima. Sin THREE/WebGL o con ?no3d, ambas flags quedan false y pinta el
      // 2D de siempre. La fase ARENA (vuelo libre) usa su PROPIA escena — ver mas abajo.
      world3D.frame({ state: S.state, mom: momentum.active(), dist: run.dist, momDrift: momentum.drift(), cfg, cam, t: run.t, SKY: theme.sky, WATER: theme.water, objectiveShip, seaH: world.seaH, momShipGeom: momentum.shipGeom, tbackImg, tbackHor: tbackHor(),
        // las olas SOLO cuando el mar 3D las va a dibujar: con el mar 2D el recorrido de
        // obstaculos ya lo hace drawSeaDots y este seria un segundo barrido por cuadro al pedo.
        olas: cfg.agua3d === '3d' ? world.olasDelCuadro() : null });
      if (world3D.isOn() || world3D.isSea()) {
        const sm = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(world3D.view(), -108, -153, world3D.M3W, world3D.M3H);
        ctx.imageSmoothingEnabled = sm;
      }
      // ARENA: mundo 3D de VUELO LIBRE (escena propia, ver systems/three-arena.js). Se rinde a
      // la grilla del juego y se blitea 1:1 — sin la equivalencia con proj() del momentum, que
      // aca no aplica: la camara va donde va el avion.
      // la ESCENA es la misma para las dos fases del climax 3D: lo que cambia es de que sistema
      // sale el avion que se le pasa (SPEC_MODO_PASADA §3).
      // (LAS ISLAS: la misma escena 3D, con el avion del pasillo puesto sobre el mapa real)
      // (y la MALLA del avion que vuela: el elegido, y en el relevo la VARIANTE de su numeral —como los
      // sprites del pasillo, render/squad.js—: el compañero que entra no es el mismo avion)
      // (LA VISTA PASILLO de las islas: la camara del pasillo misma —`cam`, PZ y el marco del avion en el mapa)
      arena3D.frame({ state: S.state, islas: islas.enPasillo(), vistaPasillo: islas.vistaPasillo(), pasCam: cam, pz: PZ, marco: islas.marco(), avion: islas.enPasillo() ? islas.mallaDe(PLANES[selPlane].key, alMando(run)) : null,
                      // (y LA CARGA que cuelga: las mismas capas que pinta el pasillo, data/cargas.js)
                      cargas: islas.enPasillo() ? capasDe(cfg.carga).filter(n => capasAvion(PLANES[selPlane].key).includes(n)) : null,
                      arena: islas.enPasillo() ? islas.estadoA() : S.state === 'pasada' ? pasada.camState() : arena.active(),
                      view: S.state === 'pasada' ? pasada.view() : arena.view(), cfg, t: run.t,
                      // LAND va con el resto de la paleta: el terreno 3D (P4) se pinta con la
                      // MISMA turba que el pasillo, o la bahia del climax seria de otro juego.
                      SKY: theme.sky, WATER: theme.water, LAND: theme.land,
                      objectiveShip, seaH: world.seaH });
      if (arena3D.isOn()) {
        const sm = ctx.imageSmoothingEnabled;
        ctx.imageSmoothingEnabled = false;
        // (LAS ISLAS: en la vista pasillo el cuadro trae margen y va donde va el mar 3D del pasillo, adentro del
        // giro del mundo; DESDE ARRIBA no hay giro de mundo que valga, asi que se deshace para ese blit)
        const bl = arena3D.blit(), deshace = islas.enPasillo() && !bl.pasillo && mundoGira;
        if (deshace) { ctx.save(); const hcx = W / 2 + cm.x, hcy = H / 2 + cm.y; ctx.translate(hcx, hcy); ctx.translate(0, -hzP); ctx.rotate(-hzW); ctx.translate(-hcx, -hcy); }
        ctx.drawImage(arena3D.view(), bl.x, bl.y, bl.w, bl.h);
        if (deshace) ctx.restore();
        ctx.imageSmoothingEnabled = sm;
        // …y lo que el pasillo pinta SOBRE EL AGUA (la estela, el rocio, los piques): en la vista pasillo cae
        // exacto, porque la camara es la misma
        if (bl.pasillo) { world.drawCampoIslas(); world.drawWake(); world.drawPiques(); }   // (y el PASTO del pasillo sobre la tierra)
        solPant = null;   // sin telon 2D no hay sol que anclar: el destello no puede quedar del cuadro anterior
      }

      // LAS ISLAS TODAVIA CARGANDO (la primera vez, medio segundo): negro, nunca el pasillo 2D de fondo
      if (islas.enPasillo() && !arena3D.isOn()) { ctx.fillStyle = '#000'; ctx.fillRect(-300, -300, W + 600, H + 600); }
      // LAS ISLAS: la red del radar de la zona en la que estas, radial desde su centro (render/islas_radar.js), sobre
      // el mundo 3D y debajo de lo que vuela —como la red del pasillo, que va sobre el mar—
      if (islas.enPasillo() && arena3D.isOn()) drawRedIslas(islas.redRadar(run.t));
      // EL TECHO DE NUBES DE LA BUSQUEDA (libro r6): arriba de BUSQ.TECHO estas adentro de la nube y no se ve el mar
      if (islas.enMar()) {
        // adentro: el blanco entra al pasar la base y se va al salir por arriba (BUSQ.TOPE)
        const entra = Math.max(0, Math.min(1, (plane.y - (BUSQ.TECHO - 20)) / 60));
        const sale = Math.max(0, Math.min(1, (plane.y - BUSQ.TOPE) / 40));
        const a = 0.93 * entra * (1 - sale);
        if (a > 0) { ctx.fillStyle = 'rgba(196,204,210,' + a.toFixed(3) + ')'; ctx.fillRect(-300, -300, W + 600, H + 600); }
        // …y ARRIBA DE LA CAPA, EL PISO DE NUBES: tapa el mar de la mitad de la pantalla para abajo (el cielo queda limpio)
        if (sale > 0) {
          const g = ctx.createLinearGradient(0, H * 0.42, 0, H * 0.6);
          g.addColorStop(0, 'rgba(214,220,226,0)'); g.addColorStop(1, 'rgba(214,220,226,' + (0.96 * sale).toFixed(3) + ')');
          ctx.fillStyle = g; ctx.fillRect(-300, H * 0.42, W + 600, H * 0.58 + 300);
        }
      }
      if (!world3D.isOn() && !arena3D.isOn() && !islas.enPasillo()) {   // ---- mundo 2D: en el climax 3D lo reemplaza el blit de arriba ----
      // cielo y sol 2D: en mar-abierto-3D los pone three (nubes/islas siguen 2D encima)
      // EL FONDO GIRA CON EL RUMBO (zigzag Z2). Es lo mas barato del item y lo que mas vende que
      // doblaste: las sierras y el telon se corren al virar. Sin esto el mundo dobla y el
      // horizonte se queda mirando para el mismo lado — que es la costura que delata el truco
      // del riel curvo. Vale 0 con el pasillo recto.
      const zfx = zigzag.headingZigzag() * ZZ_FONDO_K;
      // EL SOL, EN PANTALLA. Se resuelve ACA porque aca es donde se sabe anclar el telon, y con la
      // MISMA cuenta con la que se lo dibuja — si se copiara la formula, el destello se despegaria
      // del sol el dia que alguien toque el parallax. Se calcula aunque el telon lo pinte three
      // (mar 3D): la imagen es la misma y el astro esta donde esta. Va por parametro al render
      // (convencion 4) porque el render no puede salir a buscar esto.
      const zfxT = Math.max(-60, Math.min(60, zfx));
      solPant = null;
      {
        const e = tbackEntry(), imS = tbackImg();
        if (e && e.sol && imS) {
          const dwS = W + 140, dhS = dwS * imS.naturalHeight / imS.naturalWidth;
          solPant = { x: (-70 - cam.x * FONDO_PAR - zfxT) + e.sol.x * dwS,
                      y: (HOR - e.hor * dhS) + e.sol.y * dhS, col: e.col };
        }
      }
      const tbA = tbackImg();                  // imagen de fondo del clima (si esta cargada)
      const tb2 = world3D.isSea() ? null : tbA;      // en mar-3D la pinta el telon de three
      if (!world3D.isSea()) {
      if (tb2) {
        // FONDO por clima: cover con el horizonte de la imagen clavado en HOR (trae su propio
        // sol) + parallax suave (x0.8) para que el telon tambien respire
        const dw = W + 140, dh = dw * tb2.naturalHeight / tb2.naturalWidth;
        // EL MARGEN SOBRE LA IMAGEN, CON LA IMAGEN (27/11, el autor: "inclinar la pantalla, en el borde superior
        // izquierdo hay un cacho negro — no quiero que se vea el afuera de la pantalla"): era un relleno casi negro, y
        // con el mundo girado la esquina de la pantalla pasaba el borde del telon. Ahora la fila de arriba y las
        // columnas de los costados del telon se estiran hacia afuera, MARGEN_TELON px: se ve cielo, nunca el borde
        {
          const ix = -70 - cam.x * FONDO_PAR - zfxT, iy = HOR - tbackHor() * dh, nw = tb2.naturalWidth, nh = tb2.naturalHeight, M = MARGEN_TELON;
          const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
          ctx.drawImage(tb2, 0, 0, nw, 1, ix, iy - M, dw, M + 1);                 // arriba
          ctx.drawImage(tb2, 0, 0, 1, nh, ix - M, iy, M + 1, dh);                 // izquierda
          ctx.drawImage(tb2, nw - 1, 0, 1, nh, ix + dw - 1, iy, M + 1, dh);       // derecha
          ctx.drawImage(tb2, 0, 0, 1, 1, ix - M, iy - M, M + 1, M + 1);           // las dos esquinas de arriba
          ctx.drawImage(tb2, nw - 1, 0, 1, 1, ix + dw - 1, iy - M, M + 1, M + 1);
          ctx.imageSmoothingEnabled = sm;
        }
        // EL TELON SE CORRE TOPEADO. El resto del fondo (nubes, sierras) da la vuelta con un
        // modulo, asi que puede correrse lo que quiera; el telon es UNA imagen dibujada una vez,
        // con 70 px de margen a cada lado — pasado eso se ve su BORDE, un bloque duro en la
        // esquina. Aparecio en la primera captura de la curva y es el unico artefacto que dejo
        // el item. Se topea en 60 y no se agranda la imagen a proposito: agrandarla la escala
        // tambien en alto y cambiaria el encuadre del cielo en TODAS las misiones, con zigzag o
        // sin el. El costo es que en una curva sostenida y larga el telon deja de acompañar —
        // es lo mas lejano que hay en pantalla, y es lo que menos se nota.
        ctx.drawImage(tb2, -70 - cam.x * FONDO_PAR - zfxT, HOR - tbackHor() * dh, dw, dh);
      } else {
      const g = ctx.createLinearGradient(0, 0, 0, HOR);
      g.addColorStop(0, theme.sky.skyTop); g.addColorStop(0.6, theme.sky.skyMid); g.addColorStop(1, theme.sky.horizon);
      ctx.fillStyle = g; ctx.fillRect(-70 - MARGEN_TELON, -MARGEN_TELON, W + 140 + 2 * MARGEN_TELON, HOR + MARGEN_TELON + 4);   // margenes: paneo + rolls (27/11: los del giro del mundo tambien)
      ctx.globalAlpha = 0.4; px(-70, HOR - 10, W + 140, 10, theme.sky.sunGlow); ctx.globalAlpha = 1;
      // sol bajo
      const sunX = W / 2 - cam.x * 1.4 - zfx;
      px(sunX - 7, HOR - 11, 14, 8, theme.sky.sun);
      ctx.globalAlpha = 0.35; px(sunX - 10, HOR - 13, 20, 12, theme.sky.sunGlow); ctx.globalAlpha = 1;
      }
      }
      // nubes
      solSombra(solPant, run.solTapado || 0);   // (11/12: la sombra de los aviones cae del lado opuesto al sol)
      drawNubesCielo(zfx, solPant);
      // LOS RAYOS DE LA TORMENTA, al fondo: despues del cielo y las nubes, antes de las sierras (render/rayos.js)
      if (cfg.sky === 'storm') drawRayos(rayosVivos());
      drawFrenteMuro();   // la pared del FRENTE DE TORMENTA, con el fondo (render/frente.js)
      // ¿LA PARED TAPA EL SOL? (23/11: "una vez que la nube tapa el sol el reflejo debe dejar de estar"): lo de la pared
      // en pantalla, o la sombra del frente encima. Lo leen la aureola, el camino del sol en el agua y el frio
      run.solTapado = Math.max((run.frente && run.frente.tapaSol) || 0, solTapado(solPant));
      // LAS SIERRAS en el horizonte: SIEMPRE (el parallax de estas montañas es la vida del fondo; la imagen de clima
      // queda detras como relleno). Horneadas en pixel art como las nubes, con laderas al sol, roca, nieve y una
      // cordillera lejana detras (22/11, render/sierras.js). El dibujo viejo era un poligono en dos tonos planos.
      // EL ARCOIRIS (6/12, DESTREZA): del lado contrario al sol, con el telon (se corre con el, como el sol), y los pies detras
      // de las sierras. Se apaga con el sol tapado, arriba de la capa de nubes y si llega la tormenta o la niebla
      { const ar = arosOn() && solPant && cfg.sky !== 'storm' && !cfg.fog ? arcoirisSys.actual() : null;
        if (ar) drawArcoiris(ar, solPant.x + ar.lado * ar.dx, ar.k * (1 - (run.solTapado || 0)) * (1 - nubesAltas().capa)); }
      drawSierras(isles, zfx, solPant);

      // RELLENO BAJO EL MUNDO, cuando rota (alabeo del momentum, u HORIZONTE GIRATORIO): con el
      // mundo girado la esquina de abajo deja de estar tapada por el borde de la pantalla.
      //
      // Va ANTES del mundo y no despues: es un PISO, no un parche. Un color plano no puede acertarle
      // a una fila que es mitad arena y mitad mar (COSTA), asi que taparlo con esto dejaba el corte
      // igual de visible, solo que de otro color. Ahora el mundo se sigue dibujando por debajo del
      // borde (ver UNDER en render/world.js) y pinta ENCIMA de este piso; el piso queda para lo que
      // el raster 2D no cubre — el momentum, y el mar puesto por three.
      if (S.state === 'momentum' || mundoGira) px(-70, H, W + 140, 150, cfg.terrain === 'land' ? theme.land.near : theme.water.base2);
      // EL BUQUE DE LA APROXIMACION va EN EL HORIZONTE: adentro del suelo, antes de las lomadas (13/11 — ver
      // `alHorizonte` en render/world.js drawSea), asi todo lo que se levanta lo tapa
      // (6/12, el autor, EL INVINCIBLE con el A-4C: "en el fondo se ve nubes con el barco gigante y al lanzar el Exocet
      // desaparece"): con el A-4C (los tramos 'sigue' y 'escolta') el buque del horizonte no va — crecia con la fraccion de
      // la mision y se apagaba al empezar la escolta. El portaaviones es el horneado de la suelta, que sale de la bruma
      const barcoHorizonte = runClimax() === 'suelta' || sinObjetivoVisible() || libroEnTramo() === 'sigue' || libroEnTramo() === 'escolta' ? null : () => world.drawApproachBarge(objectiveDist, objectiveShip,
        S.state === 'pulso' ? fxLejos(null)
          : escolta.pasa >= 0 ? { grow: 1 + 7 * Math.pow(Math.min(1, escolta.pasa / PASA_T), 2), tilt: 0, sink: 0 } : null,
        runClimax() === 'pasada' && S.state !== 'pulso', libroEnTramo() === 'sigue' || libroEnTramo() === 'escolta');
      world.setPistaAvion(PLANES[selPlane]);   // la trocha de las rodadas de la pista (render/world.js)
      if (!world3D.isSea()) world.drawSea(barcoHorizonte);   // el mar 2D solo cuando three no lo esta poniendo
      else if (barcoHorizonte) barcoHorizonte();
      // la barcaza objetivo creciendo en el horizonte. El tercer parametro es lo que EL PULSO le
      // esta haciendo en la cinematica del premio (crecer, escorar, hundirse) — null el resto del
      // tiempo: el buque del pasillo es el mismo, y solo el climax lo mata.
      // el cuarto parametro es R3: si el climax de este run es la PASADA, el pasillo dibuja el
      // buque DE PROA y a la distancia real, para que el corte no mueva ni el tamaño ni el rumbo.
      // …y NUNCA de proa adentro de EL PULSO: la prueba crece, escora y hunde el CASCO LATERAL
      // (es el buque sobre el que apunta su cinematica), y con la silueta de proa `drawApproachBarge`
      // sale antes de publicar su geometria — el premio se quedaba sin buque que volar. Pasa solo
      // por las puertas de herramienta, donde se entra al PULSO en una mision cuyo climax declarado
      // es la PASADA; se vio mirando el premio suelto desde el menu CINEMATICAS.
      // …y en EL PULSO se le pasa ademas LA VENTANA de la cabina (donde termina el parabrisas): el
      // buque se encuadra contra el hueco que la cabina deja ver, no contra la pantalla. Lo sabe el
      // render de la cabina, lo decide el sistema, y los junta aca — que es el trabajo de este
      // archivo. Se pide ANTES de dibujar porque el buque va primero: es mundo.
      // LA SUELTA: el buque es MUNDO (render/blanco.js) y reemplaza al de la aproximacion pintada.
      // (el buque de LA SUELTA va despues del terreno, recortado por lo que tiene delante: ver mas abajo)
      // LAS PAREDES DEL CALLEJON (zigzag Z3) van DESPUES del buque de aproximacion, y esto es
      // orden de profundidad, no capricho: el buque objetivo esta a UN KILOMETRO y las laderas
      // dentro de los 260 m, asi que los cerros TAPAN al buque y a los hongos de flak que lo
      // rodean. Dibujadas antes (primera version), las nubes del buque aparecian FLOTANDO POR
      // ENCIMA del terreno — se veia el humo de un antiaereo lejano pintado sobre un cerro que
      // esta mucho mas cerca.
      //
      // Siguen ANTES del marcador de objetivo y de los obstaculos: el marcador es informacion que
      // no se puede tapar, y los obstaculos viven adentro del carril, mas cerca que las paredes.
      // LAS ISLAS (PLAN_GEOGRAFIA G4), por la misma razon: estan mas cerca que el buque y lo tapan
      drawIslas();
      drawParedes();
      if (!world3D.isSea()) world.olasGigantesResto();   // la ola gigante mas cerca que todo el terreno (11/12: va entre las rebanadas)
      drawBarreras();   // cruza el pasillo entero: va DESPUES de las laderas y antes de lo que vuela
      // LA SUELTA: el buque es MUNDO (render/blanco.js). Va DESPUES del terreno (13/11): lo de atras queda
      // detras de el, y lo de adelante lo tapa con su filo (drawBlanco se recorta solo)
      if (runClimax() === 'suelta') { drawBlanco(); drawRecibe(); const sws = seawolfSys.snapshot(PZ); drawHumoSW(sws); drawZonaSW(sws, PZ); drawArtilleria(artilleria.snapshot()); /* (5/12, el autor: "con el exocet la mira naranja sobre el buque NO TIENE SENTIDO"): sin el recuadro de la zona — if (exoPil && !exoPil.cine) drawZonaExo(exoPil.zona, nombreZonaExo(exoPil.zona)); */ }
      // cuña roja en el horizonte: hacia donde vamos. En LA SUELTA no: el buque ya esta en el mundo y
      // lleva su propia flecha de cerca — dos marcas para lo mismo eran "muchas flechas" (23/9).
      // (25/11, el autor: "la mira al final con el Invincible y los Skyhawk NO DEBE VERSE, no sabemos donde vamos… solo
      // perseguimos el misil"): con el A-4C ni marca ni nombre del buque
      const a4cCiego = libroEnTramo() === 'sigue' || libroEnTramo() === 'escolta';
      if (runClimax() !== 'suelta' && !sinObjetivoVisible() && !a4cCiego) world.drawObjectiveMarker(objectiveDist, { nombre: nombreObjetivo(), km: rutaSys.hay() ? Math.round(rutaSys.alBlanco()) : null, exo: run.soloExocet && run.exoUbicado });
      world.drawWake();
      // EL REFLEJO DE LA LUNA, con el agua y debajo de lo que vuela (render/noche.js, 4/10)
      drawReflejoLuna(nocheDe(cfg.sky), solPant);
      // malla del techo de deteccion del radar. NO en EL PULSO: es un instrumento del PASILLO —
      // dice a que altura te ven— y en la cinematica del premio no hay nada que decidir con eso.
      // Aparecio sola cuando la salida paso a trepar de verdad (la trepada cruza RADAR_ALT) y lo
      // que se ve es una reja roja tapando el buque que se hunde.
      // …y FUERA DE ALCANCE no hay red (PLAN_NAFTA_ALCANCE N2): no hay radar que dibujar.
      if (cfg.radarNet && cfg.radar !== 'voz' && cfg.radar !== 'off' && S.state !== 'pulso' && rutaSys.enAlcance() && !fases.sinRadarArriba(RADAR_ALT))
        world.drawRadarNet(fases.techoRadar(RADAR_ALT), world.escaneoRed(radarScanT >= 0 ? run.t - radarScanT : -1));
      if (cfg.hitboxes) world.drawHitboxes();   // depuracion: cajas de colision en verde fluor
      if (cfg.devcam && S.state === 'play') world.drawFlightLane(testRadio);   // modo camara: el carril del avion

      // ráfagas de viento
      // EL VIENTO ACOMPAÑA EL CABECEO (23/11, el autor: "si estoy subiendo, las lineas que vienen de frente deben estar
      // inclinadas desde el centro hacia abajo los mismos grados que el avion; si baja, hacia arriba"): cada punto del
      // viento se corre en vertical lo que dice su distancia al centro por la tangente del angulo de la pose
      vientoPaso();
      ctx.globalAlpha = 0.35;
      for (const g2 of gusts) {
        if (Math.abs(vientoTan) < 0.01) {
          px(g2.x, g2.y, g2.len, 1, P.crest);
          px(g2.x + 3, g2.y + 1, g2.len * 0.5, 1, P.dim);
          continue;
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = P.crest; ctx.beginPath();
        ctx.moveTo(g2.x, g2.y + 0.5 + vientoY(g2.x)); ctx.lineTo(g2.x + g2.len, g2.y + 0.5 + vientoY(g2.x + g2.len)); ctx.stroke();
        ctx.strokeStyle = P.dim; ctx.beginPath();
        ctx.moveTo(g2.x + 3, g2.y + 1.5 + vientoY(g2.x + 3)); ctx.lineTo(g2.x + 3 + g2.len * 0.5, g2.y + 1.5 + vientoY(g2.x + 3 + g2.len * 0.5)); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // soldados en tierra (de lejos a cerca), corriendo — tierra y costa
      if (cfg.terrain === 'land' || cfg.terrain === 'coast') {
        const sold = soldiers.slice().sort((a, b) => b.z - a.z);
        for (const sd of sold) {
          if (sd.z <= 3 || sd.dead) continue;
          const s = proj(sd.x, sd.gy || 0, sd.z);   // T3: parado en SU loma, no en el cero del mundo
          // HOJA de sprites si ya cargo; si no, el soldado dibujado a mano (ver render/soldiers.js)
          if (sd.prone > 0) {
            if (soldierArt.isReady()) soldierArt.drawProne(ctx, s.x, s.y, s.k, sd.dir, sd.bergen);
            else world.drawSoldierProne(s.x, s.y, s.k, sd.dir);
            continue;
          }
          if (soldierArt.isReady()) soldierArt.drawRunBack(ctx, s.x, s.y, s.k, run.t * 11 + sd.ph, sd.dir, sd.bergen);
          else world.drawSoldier(s.x, s.y, s.k, Math.sin(run.t * 12 + sd.ph));
        }
      }

      // obstáculos de lejos a cerca
      // LOS AROS EN LA NUBE (6/12, DESTREZA: "meter en las nubes"): adentro del blanco —o arriba de la alfombra— van despues
      // de la capa (abajo, drawNubesAltas), que si no los tapa; los de lejos, velados por el blanco
      const arosV = arosOn() ? arosSys.visibles() : [], nubA = arosV.length ? nubesAltas() : null;
      const aroEnNube = o => !!nubA && ((nubA.blanco > 0 && o.y > ALTO.NUBES - ALTO.ESPESOR) || (nubA.capa > 0 && o.y >= ALTO.NUBES));
      const all = obstacles.concat(faunaSys.visibles(), arosV.filter(o => !aroEnNube(o)), arosOn() ? arosSys.jironesVivos() : []).sort((a, b) => b.z - a.z);   // (4/12: con la fauna del mar)
      // (de noche o en la niebla, cada enemigo con sus luces: render/luces_enemigos.js)
      const lucesK = Math.max(nocheDe(cfg.sky) ? 1 : 0, Math.min(1, fogFade() * 1.4));
      // LAS LUCES DE LA ESCUADRILLA SE APAGAN EN ZONA DE RADAR (17/11, el autor: "apagar las luces de los aviones
      // en la noche una vez que entran en zona de radar; las de las balas y demas si"): prendidas en el despegue y
      // en la zona libre, y se apagan —en un segundo— al cruzar el horizonte de radar (systems/ruta.js enAlcance;
      // sin ruta, toda la mision es zona de radar). Las del enemigo, los tiros y las explosiones no se tocan.
      { const prender = S.state === 'takeoff' || !rutaSys.enAlcance() ? 1 : 0, d = Math.max(0, Math.min(0.1, run.t - navT));
        navT = run.t; navF += (prender - navF) * Math.min(1, d * 2.5); }
      run.lucesK = lucesK * navF;   // (las luces de MI avion las lee render/plane.js, las de la formacion render/squad.js)
      setLucesCaza(lucesK);
      // (7/12: lo que esta detras de una ola cercana mas alta que tus ojos queda tapado por ella — render/world.js tapaAgua)
      // TODO LO DEL MUNDO EN UNA SOLA PASADA, DE LEJOS A CERCA (12/12, el autor: "acabo de bajar cerca del agua y un misil
      // que venia lejos se superpuso y se puso encima de un helicoptero, regula todas las profundidades de las cosas"): antes
      // iban por capas —todos los obstaculos, despues la cola de los Harrier, despues TODOS los misiles, las balas y las
      // bombas—, asi que un misil a 300 m quedaba encima de un helicoptero a 60. Ahora cada cosa entra con su z y se pinta en
      // orden. Con la capa de nubes de por medio (arriba o adentro) lo que vuela sigue yendo encima de la nube, como antes.
      const PARA_ABRE = 0.12, PARA_T = 0.25;   // el paracaidas de la BRP: cuando se abre y cuanto tarda en inflarse (12/12: ARRIBA del primer pintarBomba — declarada despues, el cuadro moria en la zona muerta)
      const nubeVuelo = (() => { const n = nubesAltas(); return n.capa > 0 || n.blanco > 0; })();
      const capasMundo = [];
      for (const o of all) if (o.z > 3) capasMundo.push({ z: o.z, f: () => world.tapaAgua(o.z, () => { world.drawObstacle(o); if (lucesK > 0) lucesEnemigo(o, lucesK); }) });
      if (!nubeVuelo) {
        drawCaza(true, capasMundo);   // (la cola, primera pasada: los Harrier y sus estelas mas lejos que el avion)
        for (const m of missiles) if (m.z > 3) capasMundo.push({ z: m.z, f: () => pintarMisil(m) });
        for (const b of bullets) capasMundo.push({ z: b.z, f: () => pintarBala(b) });
        for (const pm of pmissiles) capasMundo.push({ z: pm.z, f: () => pintarBomba(pm) });
        // (12/12) las trazadoras de popa que ya te pasaron: con su profundidad, no encima del avion ni de la ola
        if (S.state === 'play' && blancoSys.escapando()) capasTirosPopa(PZ, capasMundo, (sx, sy, z) => { const tg = techoCol(sx, z); return tg !== null && sy > tg; });
      }
      capasMundo.sort((a, b) => b.z - a.z);
      for (const c of capasMundo) c.f();
      // LO ALTO (14/11): la capa de nubes vista desde arriba tapa todo lo de abajo; adentro, el blanco
      // (render/nubes_altas.js). Lo que vuela cerca —cazas, misiles, el avion— va encima
      drawNubesAltas();
      for (const o of arosV.filter(aroEnNube).sort((a, b) => b.z - a.z)) if (o.z > 3) {
        o.vela = 1 - nubA.blanco * 0.6 * Math.min(1, o.z / 320); world.drawObstacle(o); o.vela = 1;
      }
      if (nubeVuelo) {
        drawCaza(true);
        for (const m of missiles) pintarMisil(m);
        for (const b of bullets) pintarBala(b);
        for (const pm of pmissiles) pintarBomba(pm);
        if (S.state === 'play' && blancoSys.escapando()) { const cs = []; capasTirosPopa(PZ, cs); cs.sort((p, q) => q.z - p.z); for (const c of cs) c.f(); }
      }

      // LA COLA, primera pasada: lo que esta MAS LEJOS que el avion (la ventana frontal, la
      // salida, las trazadoras que ya te pasaron). Lo que quedo mas cerca se dibuja despues del
      // avion — ver el segundo llamado, abajo de drawPlane.
      // misiles (y trazadoras del fuego de tierra: mas chicas, amarillas y con cola corta)
      /** EL MOTOR SE VE A TRAVES DE LA NIEBLA (13/12, data/tuning.js FOG_MOTOR): encima del velo, el brillo de lo que viene
       *  de frente —el Sea Dart encendiendose y volando, el Sidewinder de frente— hasta LUZ veces la vision, apagandose hacia
       *  ese borde. Sin esto el fogonazo del lanzamiento quedaba tapado y el misil asomaba 0,65 s antes de pegar */
      function motoresEnNiebla() {
        const fade = fogFade();
        if (fade <= 0.02 || !inBank()) return;
        const vis = fogVis(), luzZ = vis * FOG_MOTOR.LUZ;
        ctx.globalCompositeOperation = 'lighter';
        for (const m of missiles) {
          if (m.done || m.tracer || m.z <= PZ + 2 || m.z > luzZ || (m.tipo !== 'dart' && m.tipo !== 'aim9')) continue;
          { const sm = proj(m.x, m.y, m.z), tg = techoCol(sm.x, m.z); if (tg !== null && sm.y > tg) continue; }
          const s = proj(m.x, m.y, m.z), lejos = Math.max(0, Math.min(1, (luzZ - m.z) / (luzZ - vis)));
          const enc = m.aviso > 0, late = 0.7 + 0.3 * Math.sin(run.t * (enc ? 40 : 18) + m.z);
          const r = Math.max(enc ? 5 : 3.5, s.k * (enc ? 2.4 : 1.6)) * late, a = fade * lejos * (enc ? 0.85 : 0.7);
          const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
          g.addColorStop(0, `rgba(255,214,140,${a})`); g.addColorStop(0.35, `rgba(255,150,70,${a * 0.6})`); g.addColorStop(1, 'rgba(255,120,50,0)');
          ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
        }
        ctx.globalCompositeOperation = 'source-over';
      }
      function pintarMisil(m) {
        if (m.z <= 3) return;
        // detras de la ola gigante no se ve nada (14/11: "nada debe traspasar la ola"); (7/12: ni detras de una ola comun,
        // una isla o una ladera — el mismo filo que recorta a los obstaculos, render/oclusion.js)
        { const sm = proj(m.x, m.y, m.z), tg = techoCol(sm.x, m.z); if (tg !== null && sm.y > tg) return; }
        // CUANTO LE FALTA (12/12, el autor: "no se puede calcular bien la profundidad que hay entre el misil que viene de
        // frente y el avion"): su sombra en el piso —se compara con la tuya— y el anillo que se cierra en sus ultimos
        // segundos (render/cercania.js). Al que todavia se esta encendiendo, no
        if (!(m.aviso > 0) && m.z > PZ) {
          const sm = proj(m.x, m.y, m.z), seg = (m.z - PZ) / Math.max(60, run.spd + (m.tipo === 'wolf' ? ((DEFENSAS[m.def] || DEFENSAS.wolf).vel) : 85));
          sombraVolador(m.x, m.y, m.z, { env: 1.6, fam: 'flecha', haciaCam: true, f: sm.k / proj(0, 0, PZ).k });
          anilloCercania(sm.x, sm.y, seg, 0.75 * sm.k, run.t);
        }
        if (m.tipo === 'wolf') { drawMisilSW(m); return; }   // el Sea Wolf, blanco y celeste (render/seawolf.js)
        // el SIDEWINDER de los Harrier (render/aim9.js): aca solo el que esta mas lejos que vos —
        // el de frente, y el de atras que perdio el blanco y se te adelanto. El que viene de atras
        // va en la segunda pasada, despues del avion.
        if (m.tipo === 'aim9') { if (m.z >= PZ) drawAim9(m); return; }
        if (m.tipo === 'aden') { if (m.z >= PZ) drawAden(m); return; }   // la rafaga del Harrier, ya pasada
        const s = proj(m.x, m.y, m.z), k = s.k;
        // DE NOCHE lo que te tiran ILUMINA (render/noche.js, 4/10): el misil con su motor, la trazadora con su halo
        luzNoche(ctx, s.x, s.y, m.tracer ? 4 + k : 8 + k * 2.2, m.tracer ? [255, 200, 120] : [255, 150, 70], m.tracer ? 0.5 : 0.85);
        // EL SEA DART ENCENDIENDOSE (3/12, RADAR_DART.AVISO): todavia no sale — en su lugar, el fogonazo del motor que se
        // prende y la nube del lanzamiento que se arma alrededor, cada vez mas grande: de ahi va a venir
        if (m.aviso > 0) {
          const u = 1 - m.aviso / (m.avisoT || 1), r = Math.max(3, k * 2.2) * (0.4 + 0.6 * u), late = 0.6 + 0.4 * Math.sin(run.t * 40 + m.z);
          const nube = (x, y, rr, a, c) => { const g = ctx.createRadialGradient(x, y, 0, x, y, rr); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); };
          ctx.globalAlpha = 1;
          for (let i = 0; i < 5; i++) { const a = i * 1.257 + m.z, d = r * 0.5 * u; nube(s.x + Math.cos(a) * d, s.y + Math.sin(a) * d * 0.7, r * (0.6 + 0.4 * u), 0.35, i % 2 ? '200,206,210' : '150,158,162'); }
          ctx.globalCompositeOperation = 'lighter';
          nube(s.x, s.y, Math.max(2.5, k * 1.1) * late * (0.5 + 0.5 * u), 0.9, '255,190,90');
          ctx.globalCompositeOperation = 'source-over';
          return;
        }
        if (m.tracer) {
          // LA TRAZADORA (11/12, el autor: "todo lo que sale del barco mejoralo" — de cerca era un CUADRADO amarillo de k
          // de lado): una raya de fuego que se afina hacia atras, con un halo y la punta al blanco; nada cuadrado
          const s2 = proj(m.x, m.y, m.z + 5), s3 = proj(m.x, m.y, m.z + 1.6);
          ctx.lineCap = 'round';
          ctx.strokeStyle = P.accent; ctx.globalAlpha = 0.35; ctx.lineWidth = Math.max(1, 0.12 * k);
          ctx.beginPath(); ctx.moveTo(s2.x, s2.y); ctx.lineTo(s.x, s.y); ctx.stroke();
          ctx.strokeStyle = '#ffb347'; ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(1.2, 0.34 * k);
          ctx.beginPath(); ctx.moveTo(s3.x, s3.y); ctx.lineTo(s.x, s.y); ctx.stroke();
          ctx.strokeStyle = '#fff2c4'; ctx.globalAlpha = 1; ctx.lineWidth = Math.max(0.8, 0.14 * k);
          ctx.beginPath(); ctx.moveTo(s3.x, s3.y); ctx.lineTo(s.x, s.y); ctx.stroke();
          ctx.lineCap = 'butt'; ctx.lineWidth = 1;
          if (k > 3) {   // de cerca, el halo caliente alrededor de la punta
            const r = 0.45 * k, g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r);
            g.addColorStop(0, 'rgba(255,240,190,0.8)'); g.addColorStop(1, 'rgba(255,170,70,0)');
            ctx.fillStyle = g; ctx.fillRect(s.x - r, s.y - r, r * 2, r * 2);
          }
          ctx.globalAlpha = 1;
        } else {
          // MISIL GUIADO de frente (radar / AA / camion): ojiva oscura con el ESCAPE encarandote
          // — un punto blanco caliente con corona naranja que late — y estela de humo que queda
          // atras abriendose. Antes era un cuadrado blanco con otro naranja abajo: dos pixeles
          // apilados, sin direccion ni amenaza.
          // (23/11, el autor: "de frente los misiles son cuadrados, que tengan mas forma de misil de frente"): REDONDO —
          // el cuerpo es un cilindro que te apunta: un circulo oscuro con su luz arriba a la izquierda y la cupula del
          // buscador en la punta—, las CUATRO ALETAS en cruz que giran despacio, la llama asomando alrededor y el humo
          // en bocanadas redondas
          const disco = (x, y, r, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, Math.max(0.5, r), 0, Math.PI * 2); ctx.fill(); };
          for (let i = 3; i >= 1; i--) {
            const sm = proj(m.x + Math.sin(run.t * 7 + i * 2) * 0.25, m.y + 0.25 + i * 0.14, m.z + i * 2.8);
            ctx.globalAlpha = 0.3 - i * 0.07;
            disco(sm.x, sm.y, sm.k * (0.3 + i * 0.12), '#8d9490');
          }
          const fl = 0.75 + Math.sin(run.t * 30 + m.z) * 0.25;          // la llama late
          ctx.globalAlpha = 0.35; disco(s.x, s.y, 1.05 * k * fl, '#f07c22');   // el resplandor del motor, detras
          ctx.globalAlpha = 0.8; disco(s.x, s.y, 0.75 * k * fl, '#ffb347');
          ctx.globalAlpha = 1;
          // las aletas: una cruz que gira (cada misil con su fase)
          const g = (m.giro ?? (m.giro = Math.random() * Math.PI)) + run.t * 1.5, L = 1.15 * k;
          ctx.strokeStyle = '#3c4448'; ctx.lineWidth = Math.max(0.6, 0.16 * k); ctx.lineCap = 'round';
          ctx.beginPath();
          for (let q = 0; q < 4; q++) { const a = g + q * Math.PI / 2; ctx.moveTo(s.x, s.y); ctx.lineTo(s.x + Math.cos(a) * L, s.y + Math.sin(a) * L); }
          ctx.stroke(); ctx.lineCap = 'butt';
          disco(s.x, s.y, 0.48 * k, '#2e3336');                                          // el cuerpo
          disco(s.x - 0.14 * k, s.y - 0.14 * k, 0.26 * k, '#5a6368');                     // su luz
          disco(s.x, s.y, 0.17 * k, '#c9d2d6');                                           // la cupula del buscador
        }
      }
      // EL ENGANCHE DEL SEA WOLF: la linea del buque a tu avion mientras te fija (render/seawolf.js)
      if (S.state === 'play' && runClimax() === 'suelta') drawEngancheSW(seawolfSys.snapshot(PZ), plane, PZ);
      // balas (trazadoras hacia el horizonte) — ver render/ammo.js
      function pintarBala(b) {
        if (b.z >= balaTope()) return;   // 240; con el buque a tiro, hasta su casco
        drawBullet(b);
      }
      // LA BOMBA DEL JUGADOR (23/9: "que sea mas bomba"). Hasta aca se dibujaba como un Exocet
      // —cuerpo blanco, llama de cohete, reguero de humo— y por mas que cayera en arco se leia
      // como un misil. Una bomba no tiene motor: es un tubo verde oliva que se CAE. Lo que la
      // cuenta es el sprite de la fila BOMBA (que ya estaba horneado y nadie usaba), que se va
      // tumbando nariz abajo a medida que cae, y su SOMBRA sobre la superficie, que es lo que deja
      // leer a ojo cuanto le falta para tocar.
      // VA EN EL PASE DEL MUNDO, ANTES DEL AVION: nace detras de la panza (z = PZ + 4) y de ahi
      // solo se aleja, asi que siempre esta MAS LEJOS que vos. Pintarla despues del avion (23/9)
      // la ponia ENCIMA del sprite justo en la suelta — se veia salir de arriba del avion.
      function pintarBomba(pm) {
        if (pm.z >= BOMBA_Z_TOPE || pm.z <= 3) return;   // mismo corte que el prune: el tiro largo se sigue viendo
        const s = proj(pm.x, pm.y, pm.z), k = s.k;
        const suelo = cfg.terrain === 'land' || cfg.terrain === 'coast' ? 0 : 1;   // el mismo numero con el que detona
        const sh = proj(pm.x, suelo, pm.z);
        // LA SOMBRA: se achica y se oscurece a medida que la bomba baja hacia ella.
        const alto = Math.max(0, pm.y - suelo);
        const sw = Math.max(1, k * (1.4 + alto * 0.06));
        ctx.globalAlpha = Math.max(0.12, 0.5 - alto * 0.025);
        px(sh.x - sw / 2, sh.y - sw * 0.2, sw, Math.max(1, sw * 0.35), '#0b0f10');
        ctx.globalAlpha = 1;
        // UN TANQUE SOLTADO (N6) no tiene hoja propia: una capsula gris con la nariz oscura y la
        // aleta, que se va tumbando igual que la bomba. Lleno o vacio se ven igual — como de verdad.
        if (pm.tanque) {
          const L = Math.max(3, k * 2.6), tw = Math.max(1, k * 0.9);
          const ang = Math.atan2(-pm.vy, Math.max(5, pm.vz - run.spd) * 0.12);
          ctx.save(); ctx.translate(Math.round(s.x), Math.round(s.y)); ctx.rotate(Math.max(0, ang));
          px(-tw / 2, -L / 2, tw, L, '#8a8f82');
          px(-tw / 2, -L / 2, tw, Math.max(1, L * 0.18), '#4a4f45');
          px(-tw, L / 2 - Math.max(1, L * 0.15), tw * 2, Math.max(1, L * 0.15), '#5d6258');
          ctx.restore();
          return;
        }
        // EL EXOCET (14/10): el reguero de humo que deja desde que prende el motor, el misil (la fila
        // MISIL de la hoja de municion, de cola si va derecho) y la llama del motor atras.
        if (pm.exocet) {
          // EL AGUA QUE MARCA (5/12, el autor: "RASANTE marcar el agua"): al ras, cada bocanada de humo deja abajo su
          // rocio en el mar — una mancha blanca que se abre y se apaga
          for (const h of pm.humo || []) {
            const hz = h.wz - run.dist;
            if (hz <= 3 || h.y > 3.2 || esTierraEn(h.x, h.wz)) continue;
            const ws = proj(h.x, 1, hz), u = h.t / 0.9;
            ctx.globalAlpha = 0.55 * (1 - u) * (1 - (h.y - 1.5) / 1.7 * 0.5);
            ctx.fillStyle = '#eef4f2';
            const rw = Math.max(1.5, ws.k * (0.7 + u * 2.2)), rh = Math.max(1, rw * 0.28);
            ctx.beginPath(); ctx.ellipse(ws.x, ws.y, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.globalAlpha = 1;
          // (5/12, VISUALES: el humo con volumen, el misil de la hoja horneada y la llama — render/exocet.js; sin la hoja, un punto)
          if (!drawExocetVuelo(pm, s, k)) px(s.x - Math.max(1, k * 0.35), s.y - Math.max(1, k * 0.35), Math.max(2, k * 0.7), Math.max(2, k * 0.7), '#d9d8cc');
          return;
        }
        // LA VISTA sale de la trayectoria: alejandose derecho se la ve de cola; cayendo, de costado.
        const rel = Math.max(5, pm.vz - run.spd);
        const v = Math.atan2(Math.abs(pm.vy), rel * 0.12) / (Math.PI / 2);
        // LA BOMBA DEL BUQUE (data/bombas.js): la MK-17 de 500 kg es un tercio mas grande que la BRP de 250
        const kBomba = runClimax() === 'suelta' ? (blancoSys.estado().bomba === 'mk17' ? 1.15 : 0.8) : 1;
        const caja = Math.max(6, k * 3.6) * kBomba;   // chica de cerca (es un tercio del avion), legible de lejos
        const bx = Math.round(s.x), by = Math.round(s.y);
        // la hoja la tiene nariz ARRIBA; cayendo de costado va nariz ABAJO
        const vuelta = pm.vy < 0 && v > 0.45;
        ctx.save(); ctx.translate(bx, by); if (vuelta) ctx.scale(1, -1);
        if (!muni.dibujar(muni.BOMBA, v, 0, 0, caja)) {
          // SI LA HOJA NO CARGO: la receta de rectangulos — cuerpo oliva, espoleta, aletas.
          const w = Math.max(1, k * 0.8), L = Math.max(2, caja * 0.55);
          px(-w / 2, -L / 2, w, L, '#4d5236');
          px(-w / 2, -L / 2, w, Math.max(1, L * 0.12), '#b08a2a');
          px(-w, L / 2 - Math.max(1, L * 0.2), w * 2, Math.max(1, L * 0.2), '#2b2e1f');
        }
        ctx.restore();
        // EL PARACAIDAS DE LA BRP (12/10, el autor; BRP = Bomba Retardada por Paracaidas): a poco de
        // soltarla se abre un paracaidas chico de la cola, que es tambien lo que la distingue de la MK-17
        // a la vista. SOLO EL DIBUJO: la caida sigue siendo la de core/balistica.js — si el paracaidas
        // frenara la bomba, la mira tendria que saberlo, y eso es otra cuenta (pendiente, si se quiere).
        if (kBomba < 1 && (pm.t || 0) > PARA_ABRE) {
          const u = Math.min(1, ((pm.t || 0) - PARA_ABRE) / PARA_T), e = 1 - (1 - u) * (1 - u);
          const r = caja * 0.5 * (0.25 + 0.75 * e);              // el casquete se infla
          const cy = by - caja * (0.5 + 0.55 * e);               // y se separa de la cola
          const cola = by - caja * 0.28;
          ctx.save();
          ctx.globalAlpha = 0.75; ctx.strokeStyle = '#2e3128'; ctx.lineWidth = 1;
          ctx.beginPath();
          for (const i of [-1, 0, 1]) { ctx.moveTo(bx + i * r * 0.85, cy); ctx.lineTo(bx, cola); }
          ctx.stroke();
          ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.ellipse(bx, cy, r, r * 0.6, 0, Math.PI, 0); ctx.closePath();
          ctx.fillStyle = '#d8cfb2'; ctx.fill();
          ctx.fillStyle = '#a8442e';                             // la faja del centro
          ctx.fillRect(Math.round(bx - r * 0.18), Math.round(cy - r * 0.6), Math.max(1, Math.round(r * 0.36)), Math.round(r * 0.6));
          ctx.strokeStyle = '#3b3a30'; ctx.stroke();
          ctx.restore();
        }
      }
      // NIEBLA: al final del mundo y ADENTRO del giro. Va acá y no antes porque tiene que tapar
      // los obstáculos — que es lo único que la vuelve una mecánica y no un filtro de color.
      // LOS PIQUES DE LAS MUNICIONES (render/world.js): encima del suelo, sus matas y lo que esta
      // plantado — si iban con el suelo, el pasto los tapaba (3/10) —, y debajo de la niebla
      world.drawPiques();
      // (SONDA, 13/11: `window.__verOclusion = z` dibuja en rojo el filo del terreno que tapa a esa profundidad
      // — render/oclusion.js —, para compararlo contra el terreno pintado)
      if (typeof window !== 'undefined' && window.__verOclusion) {
        ctx.fillStyle = '#ff2a2a';
        for (let sx = 0; sx < W; sx += 2) { const t = techoCol(sx, +window.__verOclusion); if (t !== null && t < H) ctx.fillRect(sx, t, 2, 1); }
      }
      world.drawFog();
      motoresEnNiebla();
      }   // ---- fin mundo 2D ----

      // CORDON DE BRUMA: el telon del final del pasillo. Va afuera del bloque 2D (tiene que tapar
      // igual si el fondo lo pone three) pero ADENTRO del giro: es aire del mundo, rola con el.
      if (!islas.enPasillo()) drawFrenteNiebla();   // la niebla del cruce del FRENTE y su penumbra (render/frente.js)
      if (S.state !== 'arena' && S.state !== 'momentum' && !islas.enPasillo()) world.drawVeil(veilNow());

      // NIEBLA DE GUERRA (cfg.marco, render/marco.js): el velo de los COSTADOS, lo que no es
      // pasillo. Mismo lugar que el cordon —afuera del bloque 2D, adentro del giro— y por la
      // misma razon: tiene que tapar igual con el fondo puesto por three, y es aire del mundo.
      //
      // SOLO EN EL PASILLO, y la lista es explicita: en el ARENA y en la PASADA se vuela libre
      // alrededor del buque, no hay carril, y un marco ahi seria una viñeta mintiendo sobre
      // una zona jugable que no existe.
      // (en LAS ISLAS no hay carril: el marco dibujaba un rectangulo alrededor del avion sobre el mapa)
      if (MARCO_STATES.includes(S.state) && !islas.enPasillo()) drawMarco();

      // EL ATARDECER (10-11/12, render/atardecer.js): cielo naranja encendido, mar carbon.
      // Adentro del giro, para que el corte siga al horizonte. LAS ISLAS no (su clima es el de Dusk Patrol, tal cual)
      if ((S.state === 'play' || S.state === 'takeoff') && cfg.sky === 'dusk' && !islas.enPasillo()) { const R = Math.hypot(W / 2 + Math.abs(cm.x), H / 2 + Math.abs(cm.y)) + 30 + Math.abs(hzP); drawAtardecer(ctx, W / 2 - R, H / 2 - R, W / 2 + R, H / 2 + R); }   // (el circulo que encierra la pantalla: cubre a cualquier giro, sin pintar de mas)

      // fin del HORIZONTE GIRATORIO: de aca en adelante todo va NIVELADO — el avion, su mira, la
      // formacion y los popups son el lado "cabina", igual que en el momentum.
      if (mundoGira) ctx.restore();

      // EL POLVO Y LOS TERRONES (las particulas `fondo`: los piques en tierra y el polvo que levanta el
      // avion al ras) van DETRAS del avion y al 60% (pedido del autor 3/10: "estan POR ENCIMA del
      // avion"). El resto de las particulas sigue encima, mas abajo.
      if (S.state !== 'momentum' && S.state !== 'arena' && S.state !== 'pasada') {
        for (const p of (islas.enPasillo() && !islas.vistaPasillo() ? [] : parts)) if (p.fondo || p.atras) { ctx.globalAlpha = Math.min(1, p.life * 2) * (p.fondo ? PARTS_FONDO_A : 1); pxFino(p.x, p.y, p.r, p.r, p.c); }
        ctx.globalAlpha = 1;
      }

      // LLUVIA: entre vos y el mundo, pero DETRAS de tu propio avion. Va fuera del giro a
      // proposito — lo que rota es la direccion de caida (ver render/rain.js).
      // (arriba del techo de nubes de la busqueda no llueve: es el cielo limpio — 26/11)
      if (!(islas.enMar() && plane.y > BUSQ.TOPE + 20)) drawRain();

      // CAMPAÑA: durante el relevo, el averiado se ve YENDOSE (banqueado, chico, con humo).
      // Va antes que drawPlane: esta mas lejos — pintor correcto respecto del que entra.
      // …y EN UN CAMBIO DE PILOTO SIEMPRE, con o sin roster: ahi el que se va no es un averiado sino tu
      // avion cediendo el puesto, y verlo irse es la mitad de la escena.
      // (salvo tras errar la suelta —`solo`—: el tuyo ya se fue en el fundido, no se lo vuelve a ver)
      if (S.state === 'relevo' && squad.relevo() && !islas.enPasillo() && !squad.relevo().solo && !squad.relevo().perdido && (squad.rosterActive() || squad.relevo().cambio))
        squadRender.drawFallen({ selPlane, rv: squad.relevo() });
      // EL LIDER de la PERSECUCION: siempre esta mas lejos que vos (es la definicion del modo), asi
      // que va antes del avion y no necesita el reparto en dos pasadas que si necesita LA COLA.
      if (!islas.enPasillo()) { drawPersec(selPlane); drawAmenazasExo(); }
      // EL SUPER ETENDARD QUE PASA Y LANZA (EL INVINCIBLE con el A-4C, 25/11: `superPasa`)
      drawExoSky();
      { const sp = exoSePos(); if (sp && S.state === 'play') squadRender.drawAvionVuelo('supere', sp.x, sp.y, sp.z, sp.bank); }   // (el SE que solto el Exocet, 5/12)
      { const sp = superPos(); if (sp && S.state === 'play') { const su = libroDef() && libroDef().aviones.find(a => a.rol === 'lanza');
        squadRender.drawAvionVuelo(su ? su.plane : 'supere', sp.x, sp.y, sp.z, sp.bank); } }
      // EL LEARJET GUIA de la Plymouth (o los Dagger que pican, si volas el Learjet): `guia`
      if (S.state === 'play' && guiaDef()) { const gd = guiaDef(), key = soyGuia() ? gd.bajan : gd.plane;
        for (const p of guiaPos().sort((a, b) => b.z - a.z)) squadRender.drawAvionVuelo(key, p.x, p.y, p.z, p.bank); }
      // LA CHANCHA: siempre esta MAS LEJOS y mas arriba que vos (sostiene formacion adelante), asi
      // que va antes del avion — pintor correcto respecto del que entra a la canasta.
      if (!(islas.enPasillo() && !islas.vistaPasillo())) drawChancha();   // (en las islas, en las vistas del pasillo)
      // EL COMPAÑERO cargando en la otra manguera (25/11): a tu misma profundidad, asi que va con la Chancha, antes que vos
      if (S.state === 'play' && !islas.enPasillo()) squadRender.drawCompaChancha(selPlane, chancha.compaCarga());
      // LAS ISLAS: LA MARCA DEL OBJETIVO en las vistas del pasillo (islas.js `objetivoPasillo`): cuatro
      // esquinas naranjas donde cae la base en el carril y, abajo, el nombre y a cuanto esta
      // (EN EL TUTORIAL no: se sigue la BRUJULA — 21/11, el autor: "la marca en el horizonte no deberia estar")
      // (en el tutorial se sigue la BRUJULA; si el avion tiene termometro la brujula no esta —regla del pasillo— y vuelve la marca)
      // (2/12, el autor: "en la etapa 4 la marca deberia aparecer unicamente si estas cerca, despues de que el tutorial te indique
      // buscar con la brujula"): en el tutorial, recien desde ese paso (tutorial.js `marcaCerca`) y a menos de MARCA_CERCA m
      const MARCA_CERCA = 2500;
      { let ob = ayudas() && !(libro && libro.tut && sinTermometro()) ? islas.objetivoPasillo() : null;   // (un INDICADOR DE AYUDA: segun la dificultad)
        if (ob && libro && libro.tut && !(tutSys.marcaObjetivo() && ob.dist < MARCA_CERCA)) ob = null;
        // LA FLECHA AL COSTADO (26/11: sin la brujula apilada, el rumbo lo da esto): atras o fuera de cuadro, una flecha en el
        // borde del lado por donde girar, con el nombre y la distancia
        const flechaBorde = (lado, n, dist) => {
          const x = lado > 0 ? W - 14 : 14, y = Math.round(H * 0.42), c = P.accent, a = 0.6 + 0.4 * Math.sin(performance.now() / 160);
          ctx.globalAlpha = a; ctx.fillStyle = c;
          for (let i = 0; i < 6; i++) ctx.fillRect(x + (lado > 0 ? -i : i - 1) + (lado > 0 ? 0 : 0), y - i, 1, i * 2 + 1);
          ctx.globalAlpha = 1; ctx.font = '5px monospace'; ctx.textAlign = lado > 0 ? 'right' : 'left';
          ctx.fillText(n + ' ' + (dist / 1000).toFixed(1) + ' km', lado > 0 ? x - 8 : x + 8, y + 2); ctx.textAlign = 'left';
        };
        if (ob && ob.atras) { if (ob.dist > 400) flechaBorde(ob.lado, ob.n, ob.dist); }   // (encima no hace falta)
        else if (ob) {
          const q = proj(ob.x, ob.y, ob.z), k = Math.max(5, Math.min(26, 1200 / ob.z)), c = P.accent;
          if (!(q.x > -20 && q.x < W + 20)) flechaBorde(q.x > W / 2 ? 1 : -1, ob.n, ob.dist);
          else if (q.y > -20 && q.y < H + 20) {
            ctx.fillStyle = c;
            for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
              const ex = Math.round(q.x + sx * k), ey = Math.round(q.y + sy * k * 0.7);
              ctx.fillRect(sx < 0 ? ex : ex - 3, ey, 4, 1); ctx.fillRect(ex, sy < 0 ? ey : ey - 2, 1, 3);
            }
            ctx.font = '5px monospace'; ctx.textAlign = 'center';
            ctx.fillText(ob.n + ' ' + (ob.dist / 1000).toFixed(1) + ' km', Math.round(q.x), Math.round(q.y + k * 0.7 + 7));
            ctx.textAlign = 'left';
          }
        }
      }
      // en el climax (arena, pasada o fallback) el avion lo pone su propio render. EL PULSO se ve
      // DESDE LA CABINA y tampoco lo dibuja —el sprite en tercera quedaba a la vista en cuanto la
      // cinematica baja el canopy: dos camaras del mismo avion— SALVO cuando la cinematica pide
      // expresamente la camara de tercera (`cam: 'chase'`), que es el plano en el que la pirueta
      // del premio se VE salir en vez de leerse como un horizonte que gira.
      const chase = S.state === 'pulso' && cine.cam().modo === 'chase';
      // (7/12) LA CONFIGURACION DEL EXOCET, con el avion volando de fondo como en la pausa (data/pulso.js EXO_INTRO)
      const exoFondo = S.state === 'pulso' && !EXO_INTRO.CABINA && !!pulso.state() && pulso.state().exocet && (pulso.state().fase === 'prueba' || pulso.state().fase === 'rojo');
      // EN LA CABINA DEL PODER RASANTE tampoco se dibuja el sprite, y por la misma razon que en la
      // cabina del PULSO: la camara esta ADENTRO del avion, asi que un avion en tercera en el mismo
      // cuadro serian dos aviones. Con la camara 'cola' si se dibuja — ahi la gracia es justamente
      // verlo siluetado contra el cielo.
      // LOS ACTORES, ANTES del avion del jugador: vuelan MAS LEJOS (z mayor), asi que el pintor
      // correcto los pone atras. Van adentro del giro del horizonte por la misma razon que el
      // resto del mundo — si el mundo se inclina, ellos se inclinan con el.
      if (!islas.enPasillo()) drawActores(selPlane, wingmv.state());
      // "MIRAME LA PANZA" (V4): el compañero va mas lejos que vos (apenas adelante): antes del avion
      if (S.state === 'play' && senas) squadRender.drawSenas(senas, selPlane);
      // LA CAP (V5): la patrulla cruzando a lo lejos
      if (S.state === 'play' && capPaso && !islas.enPasillo()) drawCap(capPaso);
      // …y sus tiros, en el mismo plano y con el mismo criterio de pintor. Se dibujan FRIOS: el
      // naranja es de lo que lastima, y esto no puede lastimar a nadie (ver render/teatro.js).
      if (!islas.enPasillo()) drawTiros(teatro.state());
      // LA MIRA DE BOMBARDEO (27/9), DETRAS DEL AVION (8/10, el autor: "la linea blanca por detras
      // del avion, el png del avion por encima"): con la tecla de la bomba o la de los tanques apretada, el camino
      // hasta donde cae (core/balistica.js). Adentro del giro del horizonte: es mundo.
      // LA ONDA AZUL DEL RADAR PROPIO (15/10), detras del avion: sale de el
      if (S.state === 'play' && !(islas.enPasillo() && !islas.vistaPasillo())) drawRadarOndas();   // (en las islas, en las vistas del pasillo)
      // los blancos de practica del TUTORIAL, marcados (en la pausa de una linea se dibujan encima del velo)
      if (S.state === 'play' && !dlgPausa) marcasTutorial(run.t);
      if (!(S.state === 'play' && run.apuntaBomba) || (run.apuntaBomba && exocetElegido())) islas.aroBomba(null);
      if (S.state === 'play' && (run.apuntaBomba || run.apuntaTanque)) {
        const suelo = cfg.terrain === 'land' || cfg.terrain === 'coast' ? 0.3 : 1.0;
        if (hzW) { ctx.save(); const hcx = W / 2 + cm.x, hcy = H / 2 + cm.y; ctx.translate(hcx, hcy); ctx.rotate(hzW); ctx.translate(-hcx, -hcy); }
        // SIEMPRE que se mantiene la tecla, haya o no bomba para soltar (27/9: "mantener la tecla de
        // bomba debe dibujar la caida"): sirve para calibrar antes de tenerla. A media luz si ahora no
        // saldria —la del buque bloqueada, o sin bombas—; al soltar, tryLaunchMissile dice por que.
        // UNA SOLA CURVA (28/9): la bomba y los tanques caen con la misma balistica, asi que la misma
        // trayectoria sirve para los dos. Con la mira puesta es la de la bomba; con [B] sola, la de
        // los tanques (desde el centro). Entera si algo de eso saldria; a media luz si no.
        const hayTanque = naftaSys.hayTanque() && !!proximoPilon(run.tanque);
        // (en verde cuando el blanco esta en verde: soltar ahora pega — systems/blanco.js `hud().listo`)
        // (2/12, feedback de Mario: "no queda claro cuando tirar la bomba"; el autor: "tiene que coincidir con la mira que aparece
        // en el barco… todo del mismo color"): 2 = soltá (titila, el ambar de la mira del buque), 1 = PREPARATE (el mismo
        // ambar, quieto y mas tenue: la ventana se abre en BL.PREVIA_S), 0 = todavia no / tarde (gris)
        const hB = runClimax() === 'suelta' ? blancoSys.hud() || {} : {};
        const verdeBlanco = hB.listo ? 2 : hB.previa ? 1 : 0;
        // EL EXOCET (16/10): no cae — la mira es una RECTA celeste al ras, y encuadra lo que cruza
        if (run.apuntaBomba && exocetElegido()) drawLineaExocet(plane.x, plane.y, PZ, exocetLanzable() ? exocetATiro() : true, marcaExocet());
        else if (run.apuntaBomba) {
          let trB = trayectoria(bombaSale(), run.spd, suelo);
          // EN LAS ISLAS, EL ARO EN EL SUELO donde cae (27/11), y si cae ARMADA (la espoleta pide `armaT` s de caida)
          // (28/11: sigue el relieve, y la curva de la mira se corta ahi mismo — islas.js)
          if (islas.enPasillo()) trB = islas.aroBomba(trB, blanco.armaT);
          drawTrayectoria(trB, hayBomba() || (run.apuntaTanque && hayTanque), verdeBlanco);
        }
        else if (run.apuntaTanque) drawTrayectoria(trayectoria(Object.assign(tanquesSalen('centro', 1)[0], { x: plane.x }), run.spd, suelo), hayTanque);
        if (hzW) ctx.restore();
      }
      if (!rasante.enCabina() && !enCabina() && !(islas.enPasillo() && !islas.vistaPasillo())
        && !exoMira && (chase || exoFondo || ((S.state !== 'dead' || caida) && S.state !== 'momentum' && S.state !== 'arena' && S.state !== 'pasada' && S.state !== 'pulso'))) (exoPil ? () => drawExocet(squadZoom(), exoTraspasoDz()) : drawPlane)(selPlane, viewMouse, squadZoom() * rasante.zoom(), rasante.active(), squad.cambioDz() + moves.cobraDz() * acercaRas9(selPlane, rasante.active()) + turboDz() + islas.manDz());
      // EL VIENTO DE COSTADO SOBRE EL AVION (5/12, render/vientoAvion.js): lineas que lo cruzan para donde empuja
      if (S.state === 'play' && !rasante.enCabina() && !enCabina()) {
        const sv = proj(plane.x, plane.y, PZ);
        drawVientoAvion(paused ? 0 : Math.min(0.05, run.dtReal || 1 / 60), run.vientoLado || 0, sv.x, sv.y, 1, !!run.vientoManos);
      }
      // LAS TRAZADORAS DE POPA (el escape, V2): vienen de atras, o sea MAS CERCA que el avion, y
      // por eso van despues del sprite. Adentro del giro del horizonte, como el resto del mundo.
      if (S.state === 'play' && blancoSys.escapando()) {
        if (hzW) { ctx.save(); const hcx = W / 2 + cm.x, hcy = H / 2 + cm.y; ctx.translate(hcx, hcy); ctx.rotate(hzW); ctx.translate(-hcx, -hcy); }
        drawTirosPopa(PZ);
        if (hzW) ctx.restore();
      }
      // EL HUD DE LA SUELTA: cabina, nivelado, sobre el avion (la foto la arma el sistema).
      if (S.state === 'play' && runClimax() === 'suelta' && !exoPil) drawBlancoHud(blancoSys.hud(), !!(dlgPausa && lecFoco && lecFoco.foco.includes('semaforo')));
      // EL GLOBO DE TU SEÑA (data/senales.js), encima del avion: el ala de canto tapaba el texto
      if (S.state === 'play' && senalGlobo) squadRender.drawSenalPropia(senalGlobo);
      // LA COLA, segunda pasada: lo que quedo MAS CERCA que el avion — el sobrepaso enorme
      // cruzandote. Va DESPUES del sprite porque efectivamente esta entre vos y la camara:
      // dibujarlo antes lo dejaria por detras del ala.
      drawCaza(false);
      // LOS HARRIER MARCADOS POR EL RADAR PROPIO (15/10): la flechita azul y el nombre, encima de todo el mundo
      if (S.state === 'play') { drawRadarBuques(); drawRadarCazas(caza.snapshot(), zvCaza); }
      if (S.state === 'play' && esSuper() && radarP.on && !exoPil) drawRadarSE(marcasRadarSE());
      // …Y EL SIDEWINDER QUE TE TIRO, por la misma razon: viene de atras, entre la camara y vos,
      // y se te pone en la cola por ENCIMA del avion (render/aim9.js)
      for (const m of missiles) if (m.tipo === 'aim9' && m.z < PZ) drawAim9(m);
      // …Y LAS CHAPITAS: la nube sale del avion y se queda atras, entre vos y la camara
      drawChapitas();
      // …Y LA RAFAGA: el aro del punto fijado y los tiros que todavia vienen de atras (render/aden.js)
      for (const a of caza.avisosAden()) drawAvisoAden(a);
      for (const a of islas.avisosAden()) drawAvisoAden(a);   // (LAS ISLAS: los Harriers del mapa, harriers.js)
      if (islas.enPasillo() && ayudas()) drawAmenazas(islas.amenazas(), run.t);   // (y donde estan: recuadro o flecha en el borde — INDICADOR DE AYUDA, segun la dificultad)
      for (const m of missiles) if (m.tipo === 'aden' && m.z < PZ) drawAden(m);
      // la FORMACION del escuadron: SOLO en el despegue y en su salida de plano al CONTROL
      // LIBRE. Nunca durante el PASILLO en si — es costo de render que no aporta y taparia el juego.
      {
        const ex = squad.exitState();
        // LOS QUE DESPEGAN CON VOS (23/11, el autor: "en la mision del Invincible falta que despeguen detras los Skyhawks,
        // que se vean al menos y desaparezcan como el resto… van a suceder estos despegues compuestos"): el avion elegido
        // del libro declara `despeganCon` ([{ plane, n }]) y van en las filas de atras de la formacion, con su dibujo
        const acomp = (libro && !libro.tut && libroDef() && (libroDef().aviones[libro.av || 0] || {}).despeganCon) || null;
        if ((run.squad > 1 || acomp) && cfg.start !== 'air' && !islas.enPasillo() && (S.state === 'takeoff' || (S.state === 'play' && ex !== null)))
          squadRender.drawFormation({ selPlane, exit: S.state === 'play' ? Math.min(1, ex / squad.EXIT_T) : null, extras: acomp });
      }

      // líneas de velocidad — MAS TENUES (8/10, el autor: "transparencia al 50%; algunas mas fuertes si
      // queres, pero que no tapen tanto, cargan mucho la pantalla"): a la mitad de lo que eran, y una de
      // cada cinco (fija por su angulo, no sorteada por cuadro) un poco mas marcada
      // (en LAS ISLAS solo desde la cabina: afuera y desde arriba no hay punto de fuga del pasillo)
      { // (en CABINA el avion sos vos: el centro es el de siempre, sobre el horizonte, corrido igual hacia donde va)
        const pa = enCabina() ? { x: W / 2, y: HOR - 4 } : proj(plane.x, plane.y, PZ);
        centroViento.x = pa.x; centroViento.y = pa.y - vientoTan * VIENTO.CORRE; }
      for (const s of (islas.enPasillo() && !islas.vistaPasillo() ? [] : streaks)) {
        ctx.globalAlpha = (s.a * 7.31) % 1 < 0.2 ? 0.42 : 0.25;
        // el LARGO del trazo lo trae la linea (9 por omision, lo de siempre). Lo estira quien la
        // creo: en primera persona el punto de fuga esta en tu cara y una raya de nueve pixeles no
        // se lee como velocidad, se lee como caspa.
        const L = s.L || 9;
        // …y DE DONDE SALEN. Por omision, del horizonte: es el punto de fuga cuando la camara mira
        // el mundo desde afuera. Desde la CABINA no: el punto de fuga del aire que te pasa esta
        // donde apunta el morro, bastante mas abajo del horizonte, y con las lineas naciendo
        // arriba parecian venir de atras del riel del canopy en vez de barrerte el vidrio.
        // (desde afuera, 23/11: el centro es EL AVION, corrido hacia donde va — VIENTO.CORRE)
        const cxA = s.dy !== undefined ? W / 2 : centroViento.x;
        const cy = s.dy !== undefined ? HOR - 4 + s.dy : centroViento.y;
        const x1 = cxA + Math.cos(s.a) * s.r, y1 = cy + Math.sin(s.a) * s.r * FUGA_Y;
        const x2 = cxA + Math.cos(s.a) * (s.r + L), y2 = cy + Math.sin(s.a) * (s.r + L) * FUGA_Y;
        ctx.strokeStyle = P.foam;
        ctx.beginPath(); ctx.moveTo(x1, y1 + vientoY(x1, cxA)); ctx.lineTo(x2, y2 + vientoY(x2, cxA)); ctx.stroke();
      }
      ctx.globalAlpha = 1;


      // en momentum/arena, particulas y popups los dibuja su propio render (nivelados, sobre el
      // barco); dibujarlos tambien aca dejaria una copia fantasma
      if (S.state !== 'momentum' && S.state !== 'arena' && S.state !== 'pasada') {
        for (const p of (islas.enPasillo() && !islas.vistaPasillo() ? [] : parts)) { if (p.fondo || p.atras) continue; ctx.globalAlpha = Math.min(1, p.life * 2); pxFino(p.x, p.y, p.r, p.r, p.c); }
        ctx.globalAlpha = 1;
        // (la cabina va DESPUES de las particulas —el rocio es de afuera— y antes de los carteles)
        // LA CABINA (PRIMERA PERSONA — core/cabina.js, render/cabina.js): la horneada en Blender con la
        // proyeccion del juego, clavada a la pantalla (la cabina es el avion; lo que rola y cabecea es el
        // mundo de atras), y la MIRA en el colimador, donde van las balas.
        if (enCabina()) {
          // EL TURBO SE VE AFUERA (17/11, el autor: "al poner turbo, el turbo deberia verse FUERA de la cabina"):
          // en primera persona el barrido va ANTES de la cabina — barre el mundo por el vidrio, no la chapa
          // ni el tablero (encima los dejaba corridos y con pinta de agujereados)
          if (!zoomOn) { drawTurbo(); turboHecho = true; drawSalitre(run.sal); drawLavado(run.lavaK || 0); }
          // LOS ESPEJOS (21/11): en las islas, la camara de atras; en el pasillo, lo que viene de atras puesto a mano —
          // los Harriers de la cola (caza.js, en el marco de la camara de persecucion: el avion va a PZ_AFUERA) y
          // los misiles que te pasaron o te persiguen (z detras del avion)
          const atras = islas.enPasillo() ? arena3D.espejo() : null;
          const contactos = atras ? null : [
            ...caza.snapshot().map(h => ({ l: h.x - plane.x, up: h.y - plane.y, d: CABINA.PZ_AFUERA - h.z, bank: h.bank || 0, tipo: 'caza' })),
            ...missiles.filter(m => !m.done && m.z < PZ).map(m => ({ l: m.x - plane.x, up: (m.y || 0) - plane.y, d: PZ - m.z, tipo: 'misil' })),
          ];
          drawCabina(atras, contactos);
          const apunta = proj(plane.x, plane.y + plane.pitch * 5, 70);   // la mira va SOBRE el vidrio
          drawMira(cfg.mira, W / 2 + cm.x, apunta.y + (hzP || 0) + cm.y, 17, 0.9);
        }

        ctx.textAlign = 'center';
        for (const p of popups) {
          // los `big` son los premios de RIESGO (roce, pirueta): van en negrita y mas grandes
          // para que el numero se lea de reojo, sin apartar la vista de lo que viene
          ctx.font = p.big ? 'bold 10px monospace' : '7px monospace';
          // (EN CABINA bajan a la consola: arriba tapaban el parabrisas — 20/11)
          ctx.globalAlpha = Math.min(1, p.life); ctx.fillStyle = p.c; ctx.fillText(p.txt, p.x, enCabina() ? Math.max(p.y + 105, 215) : p.y);
        }
        ctx.globalAlpha = 1;
      }

      if (zoomOn) ctx.restore();   // el HUD (y la capa momentum) van SIN zoom
      if (bordeZ) { ctx.translate(bordeZ.cx, bordeZ.cy); ctx.scale(1 / bordeZ.z, 1 / bordeZ.z); ctx.translate(-bordeZ.cx, -bordeZ.cy); }   // (ni el agrandado del borde)
      // EL DESENFOQUE DEL TURBO: barrido radial del mundo desde el punto de fuga, con el avion a
      // foco adentro de un hueco. Va sobre el MUNDO y bajo el HUD, en el mismo escalon que el
      // tinte del momentum y por la misma razon: es el AIRE el que cambia, no los instrumentos.
      // La condicion es la MISMA que enciende la llama de la tobera (plane.js): sin nafta no hay
      // turbo, y un mundo barrido sin llama seria el juego contradiciendose a si mismo.
      // EL MOMENTUM TRAE EL MISMO BARRIDO Y OTRO MARCO — mucho mas cerrado (ver desenfoque.js). Va
      // ANTES del tinte frio y la viñeta de aca abajo, que siguen intactos: aquello es el color del
      // tiempo partido, esto es el encierro. Se ven los dos.
      // (LAS ISLAS desde ARRIBA: sin punto de fuga, el barrido radial del turbo era un circulo en el mar)
      if (!turboHecho && !(islas.enPasillo() && !islas.vistaPasillo())) { drawTurbo(); if (S.state !== 'momentum' && S.state !== 'arena' && S.state !== 'pasada') { drawSalitre(run.sal); drawLavado(run.lavaK || 0); } }
      // LA AUREOLA DEL SOL, encima del barrido: el destello vive en la LENTE, o sea despues de
      // todo lo que la lente esta mirando.
      //
      // SIEMPRE PUESTA (pedido de Matias, 13/9/2026). Nacio atada al poder rasante y quedo suelta:
      // una lente no deja de tener sol porque vos no estes usando un poder. Y no hace falta ningun
      // candado de estado para eso — `solPant` vale null en cualquier cuadro donde el telon no se
      // haya anclado, asi que el destello existe exactamente cuando el cielo esta en pantalla y en
      // ningun otro momento. El candado es el dato, no un `if` que haya que mantener al dia.
      // A MEDIA LUZ EN VUELO NORMAL Y ENTERA CON EL PODER: los dos niveles los define el render
      // (AURA_NORMAL); aca solo se dice cual de los dos corresponde. La rampa del modulo hace que
      // el salto entre uno y otro se VEA crecer.
      // EL RESPLANDOR (render/brillo.js): lo que brilla se derrama. ANTES de la aureola —que es
      // el destello propio del sol y se derramaria dos veces— y antes de los tintes y del HUD.
      // LA NOCHE (render/noche.js, 4/10): todo oscuro y la luz de cada fuente lo abre. Va ANTES del
      // resplandor, que de noche se pega mas fuerte: ahi la luz es todo lo que se ve.
      const noche = nocheFundida(islas.enPasillo() ? null : nocheDe(cfg.sky));   // (LAS ISLAS: el temporal es cielo plomo, no noche — la luz la pone su clima; fundida: ver nocheFundida)
      // LA VISION DEL RADAR (ver mas abajo), DE NOCHE VA ANTES DE LA OSCURIDAD (4/10, el autor:
      // "oscurece el tinte verde del radar de noche"): asi la misma noche lo apaga, y queda un verde
      // tenue en vez de una pantalla verde encendida en medio de lo negro.
      const tinteRadar = () => {
        // NO EN EL PULSO, por lo mismo que la red (ver drawRadarNet): con ruta, el blanco siempre esta
        // adentro del radar, y el velo cubria el buque de la cabina con una cupula palida (autor, 12/10:
        // "se ve horrible el barco"). Se le habia sacado la red al Pulso y se le olvido el tinte.
        if (cfg.radarNet && cfg.radar !== 'voz' && cfg.radar !== 'off' && S.state !== 'pulso' && radarAlcance() && !fases.sinRadarArriba(RADAR_ALT)
            && !(islas.enPasillo() && (!islas.vistaPasillo() || islas.sinRadar()))) {   // (islas desde arriba o sin radar: sin tinte)
          world.drawRadarTinte(fases.techoRadar(RADAR_ALT));
          // EL ESCANEO al entrar a la zona: la linea que barre y el velo que deja (world.ESC_*)
          if (radarScanT >= 0) world.drawRadarEscaneo(run.t - radarScanT);
        }
      };
      // (23/11, el autor: "me quitaste todo el velo verde cuando estoy por encima del radar, y confunde porque suena el
      // sonido"): antes iba ANTES de la oscuridad, y desde que la noche es azul y mas cubridora la tapaba entera. Ahora va
      // siempre despues, como de dia (ver `tinteRadar` mas abajo)
      // (con el GIRO del horizonte: la franja clara, las luces lejanas y el reflejo rolan con el mundo)
      // (LA TORMENTA: con cada relampago la noche se abre de golpe — systems/tormenta.js)
      const fgz = cfg.sky === 'storm' ? fogonazoTormenta() : 0;
      drawNoche(noche && fgz > 0 ? { ...noche, a: noche.a * (1 - 0.6 * fgz) } : noche, solPant, hzW ? { a: hzW, cx: W / 2 + cm.x, cy: H / 2 + cm.y } : null);
      // LA OLA GIGANTE DA OSCURIDAD (14/11): mientras se viene encima, el cuadro se apaga (el relampago lo abre)
      { const sg = cfg.sky === 'storm' ? world.sombraGigante() : 0;
        if (sg > 0.01) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 0.72 * sg * (1 - 0.75 * fgz); ctx.fillStyle = '#010204'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore(); } }
      drawBrillo(noche ? NOCHE.BRILLO : undefined, !!noche);
      // (de noche la luna no es el sol: su aureola va apenas — NOCHE.AUREOLA)
      drawAureola(solPant, (rasante.active() ? 1 : AURA_NORMAL) * (noche ? NOCHE.AUREOLA : 1) * (1 - (run.solTapado || 0)));   // (la pared del FRENTE tapa el sol)
      // (EL TOQUE DEL RASANTE ya no tiñe la pantalla — 3/12, el autor: "la pantalla roja o la verde no tiene ningun sentido,
      // dejemos [la pantalla] para los efectos radar y momentum": el acierto y el error se ven SOBRE LA BARRA, render/hud.js)
      // MOMENTUM: tinte frio + viñeta mientras el tiempo esta partido. Va sobre el MUNDO y bajo
      // el HUD: la cabina sigue nitida — es el aire el que cambia, no los instrumentos.
      if (S.state === 'play' && tempo.active()) {
        ctx.fillStyle = 'rgba(120,170,255,0.08)'; ctx.fillRect(0, 0, W, H);
        const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.9);
        vg.addColorStop(0, 'rgba(4,8,18,0)'); vg.addColorStop(1, 'rgba(4,8,18,0.55)');
        ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
        // MOMENTUM X2 (30/11, el autor: "una pequeña sepia en el juego, amarilla"): el mundo virado al sepia amarillo —
        // el color se va a medias hacia el ambar y queda un velo calido encima. Late apenas, como la sobrecarga
        if (tempo.nivelVisual() === 2) {
          ctx.save();
          ctx.globalCompositeOperation = 'color'; ctx.globalAlpha = 0.42; ctx.fillStyle = '#b8902e'; ctx.fillRect(0, 0, W, H);
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.07 + 0.03 * Math.sin(performance.now() / 70);
          ctx.fillStyle = '#ffd24a'; ctx.fillRect(0, 0, W, H);
          ctx.restore();
        }
      }
      // LA VISION DEL RADAR: la escena en verde mientras te ven (ver world.drawRadarTinte). Mismo
      // escalon que el tinte del momentum —sobre el mundo, bajo el HUD— y colgada de la misma opcion
      // que la red: quien apago RED DE RADAR no quiere que el radar le pinte la pantalla.
      // (de noche ya se dibujo, ANTES de la oscuridad — ver `tinteRadar` arriba)
      tinteRadar();
      // HUD en GRILLA DE DISEÑO (320x180): se dibuja con ctx.scale(U). Ver la nota de DW/DH en
      // render/ctx.js — U x SC da 3 exacto, asi que no hay medio pixel ni borroneo.
      // LA CINTA DE FORMACION va ADENTRO del ctx.scale(U): es HUD, o sea grilla de DISEÑO (320x180),
      // no de mundo. Ojo con esto — `drawPersec` (el avion del lider) se dibuja arriba, FUERA del
      // scale, porque eso si es mundo. Los dos espacios de coordenadas del repo, en un solo archivo.
      // QUIEN HABLA EN LA CHARLA: la misma cuenta que hace el dibujo (la linea de la escena actual)
      const charlaQuien = () => {
        if (!charla.hablando() || !dlg.seq) return null;
        const sc = dlg.seq[dlg.si], ln = sc && sc.lineas ? sc.lineas[dlg.li] : null;
        return ln ? ln.personaje : null;
      };
      // (en el DESPEGUE JUGABLE el tablero y la radio ya estan: el gas y la velocidad son la carrera)
      if (S.state === 'play' || (S.state === 'takeoff' && carrera)) {
        const sueltaHud = runClimax() === 'suelta' ? blancoSys.hud() : null;
        // EL MOMENTO PERDIDO SE LLEVA LA UI ENTERA (pedido del autor, 26/9: "se mete FADE, se quita la
        // UI, y queda solo el avion volando"). No solo el marcador del buque: los relojes y la cinta
        // tambien. SE APAGAN ESTAS DOS LLAMADAS Y NADA MAS: en este mismo bloque viven el NEGRO del
        // fundido y la RADIO, y la primera version apagaba el bloque entero — medido, el avion se
        // quedaba volando a pleno color sin un solo cuadro de fundido.
        const perdidaUI = blancoSys.perdida();
        ctx.save(); ctx.scale(U, U); ctx.globalAlpha = hudEntra; if (!perdidaUI) hud.drawHUD({ best, gameMode, curLevel, enPista: S.state === 'takeoff',   /* (6/12: en la pista no se dibuja el RASANTE PERFECTO del avion) */ pilotoAvion: pilotoAvion(), avionNombre: apodoAvion(PLANES[selPlane]), avionKey: (PLANES[selPlane] || {}).key,   /* (29/11: los litros del reloj de nafta) */ aros: run.puntosVientos && !enCabina() ? { score: run.score || 0, destreza: arosOn(), km: Math.max(0, run.dist) / 1000, ...arosSys.estado() } : null, sinCinta: enCabina() || !!chillDef() || (!!libro && !!libro.tut && !(curMission() && curMission().etapa === 1) && !(dlgPausa && lecFoco && lecFoco.foco.includes('ruta')) && !blancoSys.asomado())   /* (5/12, el autor: "la barra de ruta deberia estar fija siempre en toda la primer etapa del tutorial, porque te la explica") */, objectiveDist, objectiveShip: nombreObjetivo(), goalKind: objectiveKind,
        // (y cuanto barrio el ESCANEO desde que entro el radar, 0..1: el altimetro levanta su franja verde con la barra)
        radarScan: radarScanT >= 0 ? Math.min(1, (run.t - radarScanT) / world.ESC_BARRE) : 1,
        radarAlt: fases.techoRadar(RADAR_ALT), sinRadar: cfg.radar === 'off' || islas.sinRadar() || fases.sinRadarArriba(RADAR_ALT), altFija: islas.altFija(), brujula: islas.brujula(), brujulaPasillo: brujulaPasillo(), temp: sinTermometro() ? null : islas.temperatura() || frio.estado() || (islas.enPasillo() ? null : { c: frio.tempPasillo(cfg, plane.y), hielo: 0, canon: 0 }),   // (21/11: en la pista tambien, "debe estar siempre")
        // LA SUELTA: la banda de altura de soltar, para el altimetro (solo mientras hay buque vivo)
        sueltaAlt: S.state === 'play' && sueltaHud && sueltaHud.enAtaque ? BL_ALT_IDEAL : null,
        // …el MOMENTO de soltar (titila en verde: la cinta, su avion, el altimetro y el estante) y
        // el estante con la carga pilon por pilon
        sueltaYa: S.state === 'play' && !!sueltaHud && sueltaHud.listo,
        rack: S.state === 'play' && sueltaHud ? sueltaHud.rack : null,
        // EL NOMBRE DE LA BOMBA EN EL ESTANTE (4/12, el autor: "la palabra BOMBA en arma secundaria no me sirve, tiene que decir
        // el NOMBRE de la bomba"): fuera de la suelta tambien, la de la mision (la que armo blancoSys.preparar)
        bombaId: islas.activa() ? 'mk17' : blancoSys.estado().bomba,   // (4/12, el autor: "MK17 tambien en las islas")
        saltoAlt: S.state === 'play' && sueltaHud ? sueltaHud.salto : null,
        // lo que una leccion esta explicando: el HUD dibuja esos relojes aunque esten escondidos
        foco: lecFoco ? lecFoco.foco : libro && libro.tut ? tutSys.focoPractica() : null,   // (29/11: y el del paso que se practica)
        // una mision donde no se puede morir tiene UNA vida, aunque despegue el escuadron entero
        unaVida: !!((gameMode === 'campaign' || gameMode === 'cycle') && curMission() && curMission().sinMuerte),
        // ¿la Chancha existe en esta mision? La misma regla que el gate de `pedir` (ver `viva`)
        chanchaViva: islas.enPasillo() || chanchaViva(),   // (LAS ISLAS: siempre se pide, como en `pedirChancha`)
        // LAS ISLAS: el reloj de la Chancha mide la espera entre pedidos (render/hud.js)
        chIslas: islas.enPasillo() ? Math.max(0, Math.min(1, (run.t - (islasChanchaT > run.t ? -1e9 : islasChanchaT)) / ISLAS_CHANCHA_CADA)) : null,
        chIslasS: islas.enPasillo() ? Math.max(0, Math.ceil(islasChanchaT + ISLAS_CHANCHA_CADA - run.t)) : 0,
        // LA VUELTA, para la barra de objetivo: cuanto llevas hecho del regreso y cuanto mide. Va
        // por snapshot, como el resto — el HUD no pregunta, recibe.
        // (EN EL ESCAPE todavia no: la cinta se queda sobre el buque hasta el viraje)
        vuelta: fases.hayVuelta() && run.dist > objectiveDist && !blancoSys.escapando()
          ? { hecho: run.dist - objectiveDist, total: Math.max(1, fases.finVuelta() - objectiveDist) }
          : null,
        // …Y LOS KM REALES, si la mision declara `ruta` (PLAN_NAFTA_ALCANCE N1): la barra cuenta
        // 520 / 700 km en vez de los metros del pasillo. null = la barra de siempre.
        ...cintaRuta(chanchaEnCinta(), zonasCinta() || buscaCinta()),
        humosBengala: run.bengalaHumo ? islas.humosQuedan() : null,
        informe: (() => { const bh = run.bengalaHumo ? islas.busquedaHud() : null; if (bh && bh.fase === 'informar' && bh.cerca && bh.alto >= BUSQ.CIRCULO_ALT) return { p: bh.prog || 0, on: radarP.on };
          return run.t >= informeFinT && run.t - informeFinT < 2 ? { p: 1, on: true } : null; })(),   // (completo, en azul, 2 s; 29/11: nunca de una corrida anterior)
        contador: (() => { const bh = run.bengalaHumo ? islas.busquedaHud() : null; return bh && bh.grupos ? { rot: T('busq_contador'), n: bh.marcadas, de: bh.grupos } : null; })(),   // (las bengalas de humo de la busqueda: el estante)
        // (28/11, el autor, la cinta del Sheffield: "la zona azul se hace RAPIDISIMO y desde la naranja al barco tarda MILLONES
        // DE AÑOS… poner consistente"): el avion de la cinta caminaba en KM —el tramo alto vale mil km en un rato, el rasante
        // doscientos en el resto— y la zona azul en metros de pasillo. Ahora TODO va en fraccion del pasillo (`fr`, `radarFr`):
        // la cinta avanza parejo con el tiempo, y los km reales quedan en el numero
        // fuera del horizonte de radar: la placa FUERA DE RADAR y sin marca de techo en el altimetro
        fueraRadar: S.state === 'play' && !radarAlcance(),
        // (islas: en la zona de NUESTRO radar la placa dice ZONA RADAR en azul)
        radarPropio: S.state === 'play' && islas.radarZonaArg(),
        radarBandera: islas.enPasillo() ? (islas.radarZonaArg() ? 'arg' : islas.radarZonaGb() ? 'gb' : null) : null,
        oleada: suelto() ? oleadaDe(kmCorrida()) : null,
        fallados: suelto() ? falladosEnFila().length + (estadoAvion(fallasDe(alMando(run))) !== 'bien' ? 1 : 0) : 0,
        // LA CITA DE IDA DISPONIBLE (planificada, sin barra): el reloj de la Chancha se pone en LISTA
        // en la ida, fuera del radar, mientras quede alguna de las que permite la mision
        // EL SEA WOLF: su placa, debajo de la del radar (solo en la suelta)
        seawolf: runClimax() === 'suelta' && S.state === 'play' ? seawolfSys.snapshot(PZ) : null,
        chIdaLista: rutaSys.hay() && cfg.fuelOn && S.state === 'play' && run.dist <= objectiveDist && !rutaSys.enAlcance()
          && !chancha.snapshot() && chancha.usosDe('ida') < ((curMission() && curMission().chanchaVeces) ? curMission().chanchaVeces.ida || 0 : 1),
        // LA NAFTA EN KM (PLAN_NAFTA_ALCANCE N3), solo con ruta: lo que queda, la capacidad, y el
        // BINGO — lo que hace falta para terminar la mision desde aca volando alto y sin turbo. En la
        // ida incluye llegar al blanco y volver: es lo que dice si vas a necesitar a la Chancha.
        nafta: naftaSys.activo() ? {
          km: naftaSys.kmRestan(), cap: run.naftaCap,
          bingo: bingoKm(rutaSys.aCasa(), naftaSys.colgadoAhora(runClimax() === 'suelta' ? run.msl : bombasDe(cfg.carga))),
        } : null,
        // la zona de gasto a esta altura, para el altimetro (solo con ruta: sin ella la nafta no mira
        // la altura y marcar zonas seria mentir)
        // con el rasante sostenido y abajo es 'rasante', un ahorro (ver `zona` en systems/nafta.js)
        zonaGasto: naftaSys.activo() ? naftaSys.zona(plane.y, run.aguante === 1 || rasante.active()) : null,
        // lo mas alto que ocupa la voz en la banda de abajo (mi caja o la del otro): los avisos de
        // altura se apoyan arriba de eso
        charlaTecho: screens.techoBanda(),
        // QUIEN HABLA EN LA CHARLA este cuadro: el tablero prende el marco de su cara si soy yo
        charlaVoz: charlaQuien(),
        // el contador y su reloj de escondite, por snapshot (convencion 4: el render no importa
        // de systems — lo vigila `npm run lint:layers`)
        estrellas: run.estrellas, escondite: estrellas.progreso(),
        // ¿EN ESTA CORRIDA PUEDE SUBIR? Solo con fases: sin ellas `pinta` no se resuelve y completar
        // la barra del radar dispara la oleada de siempre sin sumar nada. Decide si el panel se ve
        // a nivel cero (apagado, esperando) o no existe.
        // (con el radar APAGADO —el tutorial— no hay busqueda que mostrar: la placa ZONA RADAR no va, 18/11)
        busqueda: cfg.radar !== 'off' && (fases.hayFases() || suelto()), suelto: suelto(),   // (16/10: en los modos sueltos la alarma corre siempre)
          // EL PODER RASANTE va por snapshot (convencion 4): el lint de capas prohibe que el
          // render importe de systems, y la lista de excepciones solo puede achicarse.
          ras: { on: rasante.active(), resta: rasante.restante(), dur: rasante.duracion() } }); if (!perdidaUI) drawCinta();
        // EL TABLERO DE NOCHE: los relojes en ambar, como la cabina de la foto (render/noche.js) — en
        // las cajas EXACTAS de cada instrumento que se dibujo en este cuadro (hud.placasHud), no en
        // bandas: las bandas teñian tambien el mundo entre reloj y reloj.
        tableroNoche(nocheDe(cfg.sky), hud.placasHud());
        // EL FOCO DEL PASO QUE SE PRACTICA (29/11): el resto del tablero apagado y lo que se usa, mas grande (render/hud.js)
        if (libro && libro.tut && !dlgPausa && !perdidaUI) hud.focoPaso(tutSys.focoPractica(), performance.now() / 1000);
        hud.drawRuedaSec(ruedaHud());   // (8/12: la rueda del secundario, ▲ mantenido)
        ctx.restore();
        // LA RADIO EN VUELO va en el espacio de DISEÑO (320x180) y se dibuja al final: es lo
        // ultimo que entra, arriba de todo. QUE FORMA tiene la elige el jugador en OPCIONES —
        // TOAST (una linea que pasa) o PANEL (las ultimas cuatro, como un chat). Las dos respetan
        // la misma banda y ninguna toca la UI (SPEC_CHARLAS_VUELO §0b).
        // EL VELO DE LA CHARLA: el mismo negro de la pausa de dialogo, y en el mismo orden — encima
        // del mundo Y del HUD, debajo de las cajas de voz. Va junto con la congelada de frame(): el
        // mundo quieto sin nada que lo explique se lee como un cuelgue, y el velo es lo que dice
        // "esto es una escena, no se te colgo el juego".
        if (charla.hablando()) { ctx.fillStyle = VELO_DLG; ctx.fillRect(0, 0, W, H); }
        // EL NEGRO DEL FIN DEL ATAQUE (LA SUELTA): en el mismo escalon que el velo de la charla —
        // encima del mundo y del HUD, DEBAJO de la radio—, que es lo que deja leer a Puma sobre el
        // negro. El fundido de mision de siempre (`fadeT`) va al final de todo y taparia la voz.
        // …y el del VIRAJE: "comencemos la vuelta a casa" se lee sobre el negro que se cierra
        // …y el del REBOBINADO, que se abre del negro de la pasada errada en vez de cortar a pleno
        const rrn = S.state === 'relevo' && squad.relevo() && squad.relevo().solo ? squad.relevo() : null;
        { const ng = S.state === 'play' ? Math.max(blancoSys.negro(), vir && vir.fase === 'rumbo' ? Math.min(1, vir.t / BL_BLANCO.VIR_FUNDE) : 0)
            : rrn ? Math.max(0, 1 - (rrn.t - rrn.t0) / 0.2)
            // la derrota por errar sigue en el negro de la pasada: el mundo no vuelve a asomar sin avion
            : S.state === 'dead' && erroSuelta(deathCause) ? 1 : 0;
          if (ng > 0) { ctx.globalAlpha = ng; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; } }
        ctx.save(); ctx.scale(U, U);
        // `charla`: si hay una conversacion en la banda de abajo, la voz de mi avion no puede salir de
        // mi cara (el globo quedaria debajo de la caja de charla) y va arriba con las demas.
        // …SALVO CON EL DIALOGO CONGELADO: ahi la linea se dice en la caja grande de las pantallas
        // (abajo, con el velo), y dejar tambien el toast seria el mismo texto dos veces.
        // (4/12) `window.__trailerSinRadio`: la filmacion del trailer (tools/trailer_guion_steam.js) pide el plano sin la caja de radio
        if (typeof window !== 'undefined' && window.__trailerSinRadio) { /* sin radio en pantalla */ }
        else if (!dlgPausa) { if (cfg.radioUI === 'panel') screens.drawRadioPanel(); else screens.drawRadioVN({ charla: charla.hablando() }); } else screens.vozSinRadio();
        // LA CHARLA EN VUELO, en su propia caja y un escalon arriba del toast. Va DESPUES de la
        // radio para que, si las dos coinciden, la conversacion quede encima del aviso.
        // SIEMPRE, con `dlg` en null cuando no hay charla: la caja del otro se va sola y para eso
        // hay que seguir dibujandola un ratito despues de la ultima linea.
        // `t`: el reloj de la ENTRADA de la caja. Es `run.t` EXTENDIDO con la congelada (ver chvT):
        // con el mundo parado `run.t` no corre, y una caja que mide su entrada con el se queda en
        // ease 0 — o sea, no se dibuja. El render no pregunta la hora, la recibe (convencion 4).
        screens.drawCharla({ dlg: charla.hablando() ? dlg : null, t: run.t + chvT, arriba: !!(libro && libro.tut) });   // (13/12: en el tutorial, fija arriba a la derecha)
        ctx.restore();
      }
      if (S.state === 'momentum' && momentum.active()) momRender.drawMomentum({
        mom: momentum.active(), momPhase: momentum.phase(), phases: momentum.phases(), msl: run.msl, objectiveShip, t: run.t,
        is3D: world3D.isOn(), parts, popups, mouse,
        momCam: momentum.cam, momShipGeom: momentum.shipGeom, momZoneRect: momentum.zoneRect });
      if (S.state === 'arena' && arena.active()) arenaRender.drawArena({
        arena: arena.active(), zones: arena.zonesOf(), view: arena.view(), objectiveShip,
        pip: arena.pipId(), parts, popups, selPlane, t: run.t });
      if (S.state === 'pasada' && pasada.active()) pasadaRender.drawPasada({
        pasada: pasada.active(), zones: pasada.zonesOf(), view: pasada.view(), objectiveShip,
        impact: pasada.impactPoint(), eje: pasada.axisAlign(), oleada: pasada.oleada(),
        parts, popups, selPlane, t: run.t });
      // EL PULSO: la cabina y la autopista de la secuencia, ENCIMA del mundo 2D congelado — el
      // mar, el horizonte y el buque son los del pasillo (no hay escena nueva que dibujar).
      // EL DIRECTOR entra por parametro (convencion 4): el premio del PULSO es una timeline de
      // data/cines.js y su reloj vive alla, no adentro del modo.
      if (S.state === 'pulso' && pulso.active()) pulsoRender.drawPulso({ Q: pulso.state(), cine: cine.state(), toks: pulso.cinta(), exo: pulso.exoItems(), t: run.t });
      ctx.restore();
      // ...y el telon ABRIENDOSE del otro lado: entraste al climax cruzando el banco
      if (veilOut > 0 && (S.state === 'arena' || S.state === 'momentum')) world.drawVeil(veilOut / VEIL_OUT);

      // MENUS Y PANTALLAS: tambien en grilla de diseño (320x180), escaladas por U
      ctx.save(); ctx.scale(U, U);
      if (inLobby()) screens.drawPpalBg(ppalPrev, ppalIdx, ppalFade);   // portada / lobby
      // (en la carrera jugable, no mientras habla el tutorial: chocaba con las teclas del dialogo)
      if (S.state === 'takeoff' && !((carrera || despTut()) && dlgPausa)) dibujarDespegue();
      if (S.state === 'play' && rotLibro) hud.drawRotuloDespegue(rotLibro, rotSale);
      // LA CORTA FINAL: las ventanas se resuelven ACA y no en el HUD, con las mismas constantes que
      // despues CALIFICAN la toma. Si el dibujo tuviera su propia idea de "velocidad correcta", el
      // instrumento y el juez podrian discrepar — y no hay nada peor que un HUD en verde y un
      // resultado en rojo.
      if (S.state === 'landing') hud.drawLanding({
        spd: run.spd, vy: plane.vy, gear: run.gear, alt: plane.y,
        spdOk: run.spd >= LAND_SPD_OK[0] && run.spd <= LAND_SPD_OK[1],
        vyOk: plane.vy >= LAND_VY_SUAVE,
        gearOk: run.gear >= 0.999,
      });
      // EN LAS ISLAS el relevo es un FUNDIDO A NEGRO (autor, 19/11: "no son el mismo avion"): la escena del
      // compañero entrando es del pasillo 2D y sobre el mapa 3D no cierra. Se apaga, y al volver al
      // vuelo el fundido desde negro (`fadeT`) abre con el avion nuevo.
      if (S.state === 'relevo' && squad.relevo() && islas.enPasillo()) {
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = Math.min(1, (squad.relevo().t || 0) / 0.45); ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, cv.width, cv.height); ctx.restore();
      } else if (S.state === 'relevo' && squad.relevo()) squadRender.drawRelevo(squad.relevo());
      if (S.state === 'menu') {
        menus.drawMenu({ selPlane, proximo: selProx >= 0 ? PLANES_PROXIMOS[selProx] : null, bloqueado: selProx >= 0 ? T('libroProximamente') : candadoAvion(selPlane), gameMode, t: run.t, scroll: fichaScroll, mouse: { x: puntero.x / U, y: puntero.y / U, on: performance.now() - puntero.t < 6000 } });
        // ahora se hace aca, antes de dibujar
      }
      // EL DERRIBO SE FUNDE A NEGRO mientras el mundo sigue (8/10, el autor: "meter fade negro"): de
      // MUERTE_NEGRO a DEATH_REVEAL, y la pantalla de fin sube del negro. A pantalla entera, sin la escala.
      if (S.state === 'dead' && !erroSuelta(deathCause) && deathT > MUERTE_NEGRO) {
        const u = Math.min(1, (deathT - MUERTE_NEGRO) / (DEATH_REVEAL - MUERTE_NEGRO));
        ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = u * u * (3 - 2 * u); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
        ctx.restore();
      }
      // DERRIBADO: esperar a que se vea el destrozo; despues la pantalla sube con un fade corto
      if (S.state === 'dead' && deathT > DEATH_REVEAL)
        // `best` en CERO fuera de POR LA PATRIA: es el mismo criterio que ya usa `stars` —lo que no
        // es de este modo llega apagado y el render no tiene que saber en que modo esta.
        screens.drawDead({ eyecArr: run.eyecArr, eyecArrPts: run.eyecArrPts,
          vientos: run.puntosVientos ? { ...puntosV.desglose(), aros: arosOn() ? arosSys.estado() : null } : null, /* (4/12: el desglose de VIENTOS) */ score: run.score, best: gameMode === 'survival' ? best : chillDef() ? vientosBest : 0, deathCause, deathT, factIdx, t: run.t, porque: deathPorque,
          libro: !!libro,
          reveal: Math.min(1, (deathT - DEATH_REVEAL) / 0.35), stars: deadStars, awardT: deathT - DEATH_REVEAL - 0.2, bg: deadBg,
          out: squad.rosterActive() && !run.puntosVientos,   // (4/12: en VIENTOS el titulo es DERRIBADO)   // campaña: la escuadrilla quedo fuera de combate, no "derribado"
          // …y el PULSO tiene su propio titular: no te derribaron, erraste la mano. La mision se
          // reinicia entera con cualquier tecla, que es lo que ya hacia esta pantalla.
          // …y ERRAR LA SUELTA tambien: perdiste la mision, a nadie lo bajaron
          perdido: deathCause === 'death_pulso' || deathCause === 'death_exocet_errado' || deathCause === 'death_exocet_tarde' || deathCause === 'death_sin_contacto' || erroSuelta(deathCause), sel: retrySel });
      // REINTENTAR al ganar: el recuento completo de fondo (o el panel, si no lo hubo) y el pie con SI / NO
      if (S.state === 'reintentar') {
        if (reintento && reintento.fondo && lastRun) screens.drawResults({ lastRun, resRow: lastRun.rows.length, resT: 99, t: run.t, bg: winBg });
        else screens.drawWinBg(winBg);
        screens.drawReintentar({ sel: retrySel, t: run.t });
      }
      if (S.state === 'results') screens.drawResults({ lastRun, resRow, resT, t: run.t, bg: winBg });
      if (S.state === 'brief') screens.drawBrief({ mission: curMission(), goalLabel: goalOf(curMission()).label(curMission().goal), briefT, t: run.t });
      if (S.state === 'victory') screens.drawVictory({ score: run.score, levelT, t: run.t });
      if (S.state === 'epilogue' || S.state === 'story')
        screens.drawStory({ dlg, state: S.state, t: run.t, canAdvance: dialogue.canAdvance() });
      // EL INTERSTICIAL VA ACA ADENTRO, con la historia y no con los menus: dibuja en la grilla de
      // DISEÑO (320x180) y necesita el `scale` puesto. Afuera del restore pintaba un rectangulo de
      // 320x180 en coordenadas nativas y el mundo se veia asomando por los costados.
      if (S.state === 'inter') screens.interstitial(interTxt, interDur ? interT / interDur : 1, run.t);
      ctx.restore();
      // PORTADA y MODOS van en coordenadas NATIVAS (fuera del scale): mas pixeles por letra.
      // El fondo (drawPpalBg) si va escalado — es la grilla de diseño y cubre toda la pantalla.
      if (S.state === 'title') menus.drawTitle({ t: run.t });
      if (S.state === 'modeselect') { menus.drawModeSelect({ modeSel, t: run.t, albumNuevos: albumNuevos.size }); if (avisoTut) menus.drawAvisoTut({ sel: avisoTut.sel, faltan: tutFaltan(), t: performance.now() / 1000 }); }
      if (S.state === 'ranking') {
        const ms = rankingSys.misiones(), mi = ms[rank.mi] || ms[0], avs = rankingSys.aviones();
        const av = rank.av > 0 ? mi.aviones[rank.av - 1] : null, pa = avs[rank.pa] || avs[0];
        const tabla = rank.tab === 0 ? rankingSys.tablaTotal() : rank.tab === 1 ? rankingSys.tablaPorAvion(pa) : (av ? rankingSys.tablaAvion(mi.id, av) : rankingSys.tablaMision(mi.id));
        menus.drawRanking({ tab: rank.tab, fila: rank.fila, misiones: ms, mi: rank.mi, av: rank.av, aviones: avs, pa: rank.pa, datos: rankingSys.ver(tabla), t: run.t, joy: padActivo() });
      }
      if (S.state === 'album') menus.drawAlbum({ entradas: albumLista(), cat: albumCatI, cats: ALBUM_CATS, todas: ALBUM, vistos: TODO ? albumTodo : albumVistos, nuevos: albumNuevos, sel: albumSel, t: run.t, lee: leeDe, planes: PLANES, joy: padActivo(), padTxt: padActivo() ? padTexto : null });
      // submenu de HISTORIA y lista de partidas: nativas como el selector de modos (puro texto)
      if (S.state === 'campmenu') menus.drawCampMenu({ sel: campSel, rows: campRows(), t: run.t, vista: campVista, orden: libroOrden, dT: deathT, rT: retryT, diaFecha: campVista === 'dia' ? (diasLibro()[campDia] || {}).fecha : null });
      if (S.state === 'libroavion' && libro) menus.drawLibroAvion({ m: libroDef(), sel: libroAvSel, cap: libroCap, t: run.t, mouse: { x: puntero.x / U, y: puntero.y / U, on: performance.now() - puntero.t < 6000 } });
      if (S.state === 'dificultad') menus.drawDificultad({ sel: difSel, difs: DIFICULTADES, t: run.t });
      if (S.state === 'quickmenu') (subMenu === 'destreza' ? menus.drawDestrezaMenu : menus.drawQuickMenu)({ sel: quickSel, rows: quickRows(), dev: subMenu === 'dev', titulo: subMenu === 'vientos' ? 'modeVientos' : subMenu === 'destreza' ? 'vientosDestreza' : null, t: run.t });
      if (S.state === 'pruebas') menus.drawPruebasMenu({ sel: prbSel, rows: prbRows(), t: run.t });
      if (S.state === 'cines') menus.drawCinesMenu({ sel: cinSel, rows: cinRows(), t: run.t });
      if (S.state === 'maniobras') menus.drawManiobrasMenu({ sel: mvSel, rows: mvRows(), t: run.t });
      if (S.state === 'mvvars') menus.drawMvVarsMenu({ sel: mvVarSel, rows: mvVarRows(), t: run.t, mv: mvPick });
      if (S.state === 'misiones') menus.drawMisionesMenu({ sel: misSel, rows: misRows(), modo: MIS_MODOS[misModo], t: run.t });
      if (S.state === 'saves') menus.drawSaves({ list: saves.listSaves(), sel: savesSel, t: run.t });
      // EL BANCO DEL PICHON: pantalla de mejora entre misiones. Desde M8 (muerto el Pichon,
      // indice 7) las mejoras salen de su libreta y la pantalla cambia de nombre.
      if (S.state === 'upgrade') menus.drawUpgrade({ offer: upgOffer, sel: upgSel, t: upgT, libreta: curLevel >= 7 });
      if (S.state === 'banco' && bancoOffer) {
        const cSel = bancoOffer.cartas[Math.min(bancoSel, bancoOffer.cartas.length - 1)];
        const r = menus.drawBanco({ tienda: bancoOffer.tienda ? { puntos: Math.floor(run.score), precio: cSel && bancoSel < bancoOffer.cartas.length ? precioDe(cSel) : null } : null,
          offer: bancoOffer.cartas, rota: bancoOffer.rota, sel: bancoSel, vista: bancoVista,
          leer: bancoLeerV, sacude: bancoSacude, lee: leeDe, t: bancoT, libreta: pichon.length, joy: padActivo(), padTxt: padActivo() ? padTexto : null });
        bancoLeerMax = r ? r.leerMax : 0;
      }
      if (S.state === 'carga') menus.drawCarga({ rows: filasCarga(), sel: cargaSel, t: cargaT, bomba: fichaBomba() });
      // EL AVISO DE ESTAMPITA NUEVA, abajo a la derecha (de a una; en el album no: ahi ya la estas viendo)
      if (!albumAviso && albumAvisos.length) albumAviso = { e: albumAvisos.shift(), t0: performance.now() / 1000 };
      if (albumAviso && (S.state === 'album' || !menus.drawEstampitaAviso(albumAviso, performance.now() / 1000, PLANES))) albumAviso = null;
      // PAUSA: overlay en nativas, encima de todo lo del mundo (el fade de historia va despues,
      // pero con el juego pausado nunca conviven)
      // (LAS ISLAS CARGANDO: va aparte de la cadena de abajo — el mapa y el menu de la pausa son uno u otro)
      if (islas.enPasillo() && !islas.listo()) {
        ctx.fillStyle = '#05080a'; ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = P.accent; ctx.font = titleFont(14); ctx.textAlign = 'center';
        ctx.fillText(T('islasCargando'), W / 2, H / 2 - 6);
        ctx.fillStyle = '#2a343a'; ctx.fillRect(W / 2 - 60, H / 2 + 4, 120, 3);
        ctx.fillStyle = P.accent; ctx.fillRect(W / 2 - 60, H / 2 + 4, Math.round(120 * Math.max(0, Math.min(1, islas.progreso()))), 3);
        ctx.textAlign = 'left';
      }
      if (paused && pauseView === 'mapa') drawMapaIslas(islas.mapaDatos(mapaCur), pauseT);
      // (6/12) LAS OPCIONES DE LA PAUSA se dibujan como las del menu (drawOptions), con las filas de pausaFilas
      else if (paused && pauseView === 'opciones') { const f = pausaFilas(); menus.drawOptions({ t: pauseT, sel: Math.min(opcSel, f.length - 1), rows: f.map(filaVista), edit: optEdit, keys: optPie(), quieta: optMouse,
          tema: temaPausa() }); }
      else if (paused) menus.drawPause({
        view: pauseView, titulo: null,
        sel: pauseSel, saveSel, rows: pauseRows(),
        cartas: pauseView === 'cartas' ? cartasDeLaCorrida() : null, lee: leeDe,
        cartasSel, cartasCrece: (cartasCrece = Math.min(1, cartasCrece + 0.12)), cartasLeer: (cartasLeerV += (cartasLeer - cartasLeerV) * 0.22),
        alto: (m, n) => { cartasLeerMax = m; cartasN = n; },
        saveRows: pauseSaveRows(), t: pauseT, msg: pauseT - pauseMsgT, ctrlTab, ctrlScroll, ctrlFoco, padTxt: padActivo() ? padTexto : null, joy: padActivo(),
        tema: pauseView === 'menu' ? temaPausa() : null,   // la placa del tema, arriba a la derecha (9/12)
      });
      // PAUSA DE DIALOGO: velo y CAJA DE LAS PANTALLAS, sin una sola fila de menu. El mundo queda
      // abajo como contexto —igual que en la pausa— y lo unico que se lee es quien habla: busto,
      // nombre en acento y lo dicho, que es como el juego presenta un dialogo en todas partes.
      //
      // EL CURSOR PARPADEANTE ES EL QUE DICE "TE ESTOY ESPERANDO", y es el mismo de las pantallas
      // de guion: un mundo congelado sin nada que lo explique se lee como un cuelgue. Sale recien
      // pasada la gracia, o sea cuando aceptar YA funciona — no puede ofrecer algo que no anda.
      // Parpadea con `dlgT` porque es el unico reloj vivo: `run.t` esta congelado.
      // (con la PAUSA abierta encima, el dialogo no se dibuja: la pausa va arriba de todo — 19/11)
      if (dlgPausa && radioVis() && !paused) {
        // EL FOCO DE UNA LECCION (M1_CAMBIOS 8): el velo de siempre, con un AGUJERO sobre cada zona
        // que se esta explicando. Las zonas vienen en la grilla de DISEÑO y el velo va en la de
        // MUNDO, de ahi el `* U`. Se agujerea con la regla par-impar: el rectangulo de la pantalla
        // y los de las zonas en el mismo trazo, y lo que queda adentro de dos se ve.
        const zonas = lecFoco ? lecFoco.foco.map(zonaLeccion).filter(Boolean) : [];
        const PADZ = 2;
        ctx.fillStyle = VELO_DLG;
        ctx.beginPath(); ctx.rect(0, 0, W, H);
        for (const z of zonas) ctx.rect((z.x - PADZ) * U, (z.y - PADZ) * U, (z.w + 2 * PADZ) * U, (z.h + 2 * PADZ) * U);
        ctx.fill('evenodd');
        marcasTutorial(dlgT);
        // …y un marco que respira alrededor de cada una: el ojo tiene que llegar ahi antes que al texto
        if (zonas.length) {
          ctx.save();
          ctx.globalAlpha = 0.55 + 0.45 * Math.sin(dlgT * 5);
          ctx.strokeStyle = P.accent; ctx.lineWidth = U;
          for (const z of zonas) ctx.strokeRect((z.x - PADZ) * U, (z.y - PADZ) * U, (z.w + 2 * PADZ) * U, (z.h + 2 * PADZ) * U);
          ctx.restore();
        }
        // EL NOMBRE DE CADA RECUADRO (18/11, el autor: "en cada cuadrado un texto que aclare VELOCIDAD, GAS, etc."):
        // arriba de los relojes de abajo, debajo de lo de arriba (la ruta), sobre una placa para que se lea
        if (lecFoco && lecFoco.foco.length) {
          ctx.save(); ctx.scale(U, U);
          ctx.font = 'bold ' + labelFont(3.5); ctx.textAlign = 'center';   // (la mitad y en negrita, 19/11)
          lecFoco.foco.forEach(id => {
            const z = zonaLeccion(id);
            if (!z) return;
            // (21/11, el autor: "dice MACH y ya es brujula"): en las islas ese reloj es la brujula
            const txt = T(id === 'mach' && islas.activa() ? 'foco_brujula' : 'foco_' + id), w = ctx.measureText(txt).width + 3;
            const cx = z.x + z.w / 2, abajo = z.y > DH / 2, y = abajo ? z.y - PADZ - 2 : z.y + z.h + PADZ + 5;
            // (4/12, el autor, con ALTURA pisado por VIENTO FUERTE: "conviene que ALTURA TAPE lo que tiene atras… el ancho
            // total del cuadrado para enmarcarlo"): la placa va opaca, del ancho del marco y pegada a el, tapando la lengueta
            // del aviso que asoma de la caja; el marco se vuelve a trazar encima
            const px0 = z.x - PADZ, pw = z.w + 2 * PADZ, py0 = abajo ? y - 4.5 : z.y + z.h, py1 = abajo ? z.y : y + 1.5;
            ctx.globalAlpha = 1; ctx.fillStyle = '#0a0e11'; ctx.fillRect(px0, py0, pw, py1 - py0);
            ctx.globalAlpha = 0.55 + 0.45 * Math.sin(dlgT * 5); ctx.strokeStyle = P.accent; ctx.lineWidth = 1;
            ctx.strokeRect(px0, abajo ? py0 : z.y - PADZ, pw, abajo ? z.y + z.h + PADZ - py0 : py1 - (z.y - PADZ));
            ctx.globalAlpha = 0.85 + 0.15 * Math.sin(dlgT * 5); ctx.fillStyle = P.accent; ctx.fillText(txt, cx, y);
            ctx.strokeStyle = P.accent; ctx.lineWidth = 0.28; ctx.strokeText(txt, cx, y);   // (mas negrita, 21/11)
            ctx.globalAlpha = 1;
          });
          ctx.restore();
        }
        // LA CAJA NO PUEDE TAPAR LO QUE SE EXPLICA: si alguna zona esta en la mitad de abajo —la fila
        // de relojes—, la caja sube al techo.
        // (13/12, el autor: "se mueve a distintos lugares"): en el TUTORIAL la caja queda FIJA arriba a la derecha (screens.js
        // VOZ_DER) — y con ella las teclas debajo y las laminas (bomba, rasante) en la franja de abajo, como con la caja arriba
        const der = !!(libro && libro.tut), arriba = der || zonas.some(z => z.y > DH / 2);
        ctx.save(); ctx.scale(U, U);
        // EL MANDO DIBUJADO (render/mando.js, 21/11): la lamina del joystick o del teclado, sobre el velo
        if (lecFoco && lecFoco.mando) { ctx.fillStyle = '#05080acc'; ctx.fillRect(0, 0, DW, DH); drawMando({ pad: padActivo(), t: performance.now() / 1000, a: Math.min(1, dlgT / 0.3) }); }
        // LA BARRITA DEL RASANTE EN GRANDE (render/mando.js, 21/11), mientras la explican
        // (27/11: una franja de 56 que no se pisa con la caja —arriba o abajo— ni con las teclas que cuelgan de ella ni con el
        // tablero: con la caja arriba va justo encima de la fila de relojes; con la caja abajo, arriba de todo)
        // LA BOMBA EN GRANDE (27/11): el stick derecho (o la ↓ y ENTER) mientras explican la suelta
        if (lecFoco && lecFoco.demo === 'bomba') { const y0 = arriba ? DH - 42 - BOMBA_ALTO : 30; ctx.fillStyle = '#05080ad0'; ctx.fillRect(0, y0, DW, BOMBA_ALTO); drawDemoBomba({ t: performance.now() / 1000, a: Math.min(1, dlgT / 0.3), y0, pad: padActivo(), padTxt: padTexto }); }
        if (lecFoco && lecFoco.demo === 'rasante') { const y0 = arriba ? DH - 36 - 58 : 8; ctx.fillStyle = '#05080ad0'; ctx.fillRect(0, y0, DW, 50); drawDemoRasante({ t: performance.now() / 1000, a: Math.min(1, dlgT / 0.3), y0, pad: padActivo(), foco: tutSys.lineaIntro(),
          atras: tutSys.puedeVolver() ? glifosDe(padActivo() ? padTexto('◯') : '←', padActivo()) : null,
          toque: glifosDe(padActivo() ? padTexto(T('ctrlRasanteP')) : T('ctrlRasanteK'), padActivo()) }); }   // (2/12: el toque es R1/RB · 5)   // (29/11: ◯ / ← vuelve al paso anterior)
        const caja = screens.cajaVN({
          personaje: radioBox.personaje, cara: radioBox.cara, wrap: radioBox.wrap,
          ease: radioBox.ease, cursor: dlgT > DLG_GRACIA && dlgTyped === Infinity, parpadeo: dlgT, barra: null, arriba, der, continuar: true,
          typed: dlgTyped,
        });
        // LAS TECLAS: las pone el juego, no el personaje. Salen de la tabla de CONTROLES (la misma de
        // OPCIONES → CONTROLES) en su version de teclado o de mando, segun haya uno conectado.
        if (lecFoco && lecFoco.teclas.length && caja) {
          const pad = padActivo();
          const items = lecFoco.teclas.map(id => { if (id === '+') return { mas: true };   // (1/12: los dos juntos)
            const tecla = pad ? padTexto(T('ctrl' + id + 'P')) : T('ctrl' + id + 'K');
            return { rot: T('ctrl' + id), tecla, glifos: glifosDe(tecla, pad) }; });
          screens.teclasLeccion(items, arriba ? caja.by + caja.bh + 4 : caja.by - 15, performance.now() / 1000,
            der ? { x: caja.bx - 4, y: caja.by + caja.bh - 11 } : null);   // (13/12: al costado de la caja fija)
        }
        // EL ROTULO DEL DESPEGUE, ENCIMA DEL VELO (21/11, el autor: "el juego arranca en pausa, te muestra el texto en
        // amarillo sobre el velo, luego el dialogo, y cuando desaparece el dialogo de pausa se va el lugar y la fecha")
        if (S.state === 'takeoff' && (carrera || despTut())) dibujarDespegue();
        ctx.restore();
      }
      // NOMBRES DE LOS BOTONES SEGUN EL MANDO. El juego se escribio con nomenclatura PlayStation
      // (✕ ◯ □ △, L1/R1, gatillo) y los bindings NO cambian: en el mapeo estandar de la Gamepad API
      // el boton 0 es ✕ en PlayStation y A en Xbox, y estan en el MISMO lugar. Lo unico que cambia
      // es el cartel — leer "◯" con un mando que dice "B" es la diferencia entre que se entienda o no.
      // Es una sustitucion sobre el texto ya traducido para no duplicar la tabla `ctrl*` entera en
      // los dos idiomas por cada familia de mando.
      // (la sustitucion vive en `padTexto`, arriba: la comparten esta pantalla y las lecciones.
      // 'cruceta' se deja: vale para las dos familias)
      const padTxt = padTexto;
      if (S.state === 'options') menus.drawOptions({
        t: run.t, sel: optRow,
        rows: OPT_ROWS.map(filaVista), edit: optEdit && !optCtrl, keys: optPie(), quieta: optMouse,
        tema: { nombre: musicaOn() ? temaMenuNombre() : '', cambia: musicaOn(), modo: musModoTxt(), apagada: !musicaOn() },   // la placa del tema, arriba a la derecha (9/12)
      });
      // LOS CONTROLES abiertos desde OPCIONES: encima, con su propio panel
      if (S.state === 'options' && optCtrl) menus.drawControles({ tab: ctrlTab, scroll: ctrlScroll, foco: ctrlFoco, padTxt: padActivo() ? padTxt : null, joy: padActivo(), velo: false });
      if (S.state === 'options' && avisoReinicio) menus.drawAvisoReinicio({ sel: avisoReinicio.sel, t: performance.now() / 1000 });
      if (avisoRestaurar && (S.state === 'options' || (paused && pauseView === 'opciones'))) menus.drawAvisoRestaurar({ sel: avisoRestaurar.sel, t: performance.now() / 1000 });
      // MEJORAS DEL PICHON: mismo snapshot de solo lectura que OPCIONES. `card` se resuelve acá
      // (es una función en la fila) para que el render siga sin tocar nada del juego.
      if (S.state === 'mejoras') menus.drawMejoras({
        t: run.t, sel: mejSel,
        rows: mejRows().map(r => {
          if (r.head) return { head: r.head() };
          let i = r.opts.findIndex(o => o === r.get()); if (i < 0) i = 0;
          // la tarjeta tambien nombra botones (△ del eje Y): misma traduccion que CONTROLES
          const c = r.card();
          return { label: r.label(), value: r.names()[i], preview: r.preview, raw: r.opts[i],
                   sw: !!r.sw, swOn: r.get() === true,
                   // (una carta sin combo —la BRP— dice su tecla en el renglon de COMO SE HACE)
                   card: c && { ...c, seq: padTxt(c.seq || (c.tecla ? T('upgTecla') + ' ' + c.tecla : '')) } };
        }),
      });

      // FOGONAZO de la explosión cercana (D3): un destello corto sobre todo el cuadro. Va casi al
      // final —encima del mundo y del HUD— porque es luz que te da en la cara, no algo del mundo.
      if (run.flash > 0.01) {
        ctx.globalAlpha = Math.min(0.62, run.flash * 0.62);
        ctx.fillStyle = '#ffd9a0';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }

      // EL SELLO DEL MODO PRUEBAS SE FUE (playtest 29/8). Estuvo arriba al medio para distinguir
      // una captura de herramienta de un playtest de verdad, y se mudo dos veces esquivando cosas:
      // primero la esquina derecha (ahi vive el reproductor) y despues el centro, donde terminaba
      // encima del titulo de la PASADA y del nombre del blanco. Un rotulo que no cabe en ningun
      // lado sin tapar algo es un rotulo que el HUD no tiene lugar para tener: quien saca la
      // captura sabe si esta en una prueba, y `S.test` sigue existiendo para todo lo demas.

      // EL DIRECTOR, lo que dibuja el: las bandas negras y su propio fundido. Va antes del fundido
      // de mision porque son dos cosas distintas —uno es de la escena, el otro del cambio de
      // pantalla— y el de mision tiene que poder tapar al de la escena.
      drawCine(cine.state());

      // (la etiqueta DEV de la esquina se saco el 8/10 a pedido del autor)
      // EL ROTULO QUE PASA VOLANDO, arriba de todo menos del fundido de mision
      if (rotuloT0 >= 0) {
        const tr = (performance.now() - rotuloT0) / 1000;
        if (tr > ROTULO_T || (S.state !== 'play' && S.state !== 'relevo')) rotuloT0 = -1;
        else drawRotuloVuelo(T('rot_rasante'), tr);
      }
      // MOMENTUM NIVEL 1 / NIVEL 2 (29/11), como el ¡ESCAPA!: en el amarillo del momentum (render/rotulo.js 'momentum')
      if (momT0 >= 0) {
        const tr = (performance.now() - momT0) / 1000;
        if (tr > ROTULO_T || S.state !== 'play') momT0 = -1;
        // (30/11, el autor: "MOMENTUM esta bien, NIVEL 1 no, quitar… si activamos el doble es MOMENTUM X2" con la sobrecarga)
        else if (momNivel === 2) drawRotuloSobrecarga(T('rot_mom1'), T('rot_momMax'), tr, ROTULO_ESCAPE);   // (2/12) CONCENTRACION MAXIMA
        else drawRotuloVuelo(T('rot_mom1'), tr, 'momentum', null, null, ROTULO_ESCAPE);
      }
      // ¡MUY LARGA! y despues ¡FALLASTE! (autor, 7/10): como el de abajo, en gris y mas chico
      if (falloT0 >= 0) {
        const tr = (performance.now() - falloT0) / 1000;
        // (solo en vuelo: en el relevo cruza el nombre del avion que entra y se pisaban)
        if (tr > 2 * ROTULO_T || S.state !== 'play') falloT0 = -1;
        else if (tr < ROTULO_T) drawRotuloVuelo(T('rot_larga'), tr, 'gris', null, null, ROTULO_FALLO);
        else drawRotuloVuelo(T('rot_fallaste'), tr - ROTULO_T, 'gris', null, null, ROTULO_FALLO);
      }
      // ¡LE ERRASTE! (autor, 8/10): el que cruzo sin pegarle, antes de que el cuadro se vaya a negro
      if (errarT0 >= 0) {
        const tr = (performance.now() - errarT0) / 1000;
        if (tr > ROTULO_T || S.state !== 'play') errarT0 = -1;
        else drawRotuloVuelo(T('rot_erraste'), tr, 'gris', null, null, ROTULO_ESCAPE);
      }
      // ¡LE DISTE! y despues ¡ESCAPÁ YA! (autor, 7/10): DOS rotulos que vuelan uno detras del otro,
      // mas chicos que RASANTE — el primero en verde, la orden en rojo
      if (escapaT0 >= 0) {
        const tr = (performance.now() - escapaT0) / 1000;
        // (8/10: solo el ¡ESCAPÁ YA!, grande y en rojo; el ¡LE DISTE! va en el cartel de arriba)
        if (tr > ROTULO_T || S.state !== 'play') escapaT0 = -1;
        else drawRotuloVuelo(T('rot_escapa'), tr, 'rojo', null, null, ROTULO_ESCAPE);
      }
      // EL NOMBRE DEL AVION QUE ENTRA (27/9): en campaña, cuando el compañero asume, el nombre
      // pintado de su avion cruza la pantalla como RASANTE, en letras de fuego. Arranca con el
      // segundo tiempo del relevo (el que entra), que dura mas que el rotulo. Reloj del relevo.
      if (S.state === 'relevo' && squad.relevo()) {
        const rv = squad.relevo(), nom = squad.planeName(rv.next);
        // EL NOMBRE DEL AVION grande y el PILOTO abajo, centrado y pegado (autor, 27/9) — siempre, no
        // solo bajo la X del Vasco (sola y en fuego parecia una marca de error). El piloto va en
        // minuscula con inicial: es una persona, no una chapa. "Toma el mando" arriba estuvo y el
        // autor lo oculto: el string (rot_toma) y el parametro `sobre` quedan por si vuelve.
        // EL PILOTO YA NO VA ESCRITO (autor, 4/10): su TARJETA —cara y nombre— entra desde la izquierda
        // a SU LUGAR DEL HUD, del mismo tamaño, cuando el nombre del avion llega, y se queda: al volver
        // el HUD, la de drawPiloto la reemplaza en el mismo lugar, sin salto.
        const pil = squad.pilotName(rv.next), tr = rv.t - RELEVO_WRECK;
        // EL AVERIADO, en el mismo rotulo (autor, 4/10: "el texto de averia de arriba en rojo, cambiarlo
        // a usar el texto del nombre del avion — nombre de avion y texto blanco 'AVERIADO, vuelve a
        // base'"). Va en el PRIMER tiempo (los restos): el rotulo entero comprimido a RELEVO_WRECK, asi
        // termina justo cuando entra el nombre del que toma el mando y no se pisan.
        if (squadRender.relevoAveriado(rv) && rv.t < RELEVO_WRECK)
          drawRotuloVuelo(squad.planeName(rv.fallen), rv.t * ROTULO_T / RELEVO_WRECK, 'fuego', T('sq_dmg_sub'), null, ROTULO_NOMBRE);
        // (6/12) EN UN DERRIBO, en todos los modos con escuadron: el nombre del que entra grande —el del avion en campaña,
        // el del piloto donde no hay chapa— y "Proximo piloto toma el mando de la escuadrilla" en la letra chica
        const derribo = squadRender.relevoDerribo(rv), nomR = nom || (derribo ? pil : null);
        if (nomR) {
          drawRotuloVuelo(nomR, tr, 'fuego', derribo ? T('sq_proximo') : null, null, ROTULO_NOMBRE);
          if (tr >= 0) {
            const { ENTRA } = ROTULO, L = tarjetaLugar(), fuera = -TARJETA_LADO - 2;
            const x = tr < ENTRA ? fuera + (L.x - fuera) * (1 - Math.pow(1 - tr / ENTRA, 3)) : L.x;
            // en las coordenadas del HUD (que se dibuja escalado por U): mismo lugar y mismo tamaño
            ctx.save(); ctx.scale(U, U); tarjetaPiloto(pil, x, L.y, pilotoAvion()); ctx.restore();
          }
        }
      }

      // EL VIDEO DEL VIRAJE, a pantalla completa y con bandas si el formato no calza
      if (S.state === 'viraje') {
        ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
        const el = virVid && virVid.el;
        if (el && el.readyState >= 2 && el.videoWidth) {
          const k = Math.min(W / el.videoWidth, H / el.videoHeight), vw = el.videoWidth * k, vh = el.videoHeight * k;
          ctx.drawImage(el, (W - vw) / 2, (H - vh) / 2, vw, vh);
        }
      }

      // la carga del programa (campaña, al entrar a la mision) — tambien al final de todo
      if (cargaProgT > 0) drawCarga(CARGA_T - cargaProgT, 'RASANTE ' + (curLevel + 1));
      if (capasPista) drawMedidorCapas();
      // fundido desde negro (al salir de la historia hacia el despegue) — SIEMPRE al final
      if (fadeT > 0) {
        ctx.globalAlpha = Math.min(1, fadeT / 1.4);
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, W, H);
        ctx.globalAlpha = 1;
      }
    }


    // (la vieja pantalla de "barcaza destruida" la absorbio el RECUENTO: ver drawResults)

    // MOMENTUM — camara 3/4 chase: el avion se ve GRANDE y pegado a camara (abajo-izq),
    // como si la camara volara detras y al costado. Devuelve la punta de la trompa (origen de la trazadora).
    // (Una side-camera pura necesitaria sprite de perfil: anotado en docs/UPDATE_ANIMATIONS.md.)
    // ---- camara DESDE ADENTRO (cockpit) para el MOMENTUM ----
    // Asset configurable: imagen con la MISMA proporcion que la pantalla (320×180; ideal 640×360 para
    // nitidez 2×) con el CENTRO TRANSPARENTE (el vidrio) y pintados los parantes de la cabina y el panel
    // de instrumentos. Embeber como data URI en `src` (igual que los aviones). Mientras este vacio se
    // dibuja un placeholder por codigo. Pedido en docs/UPDATE_ANIMATIONS.md.











    /** Densidad del telon en el PASILLO (0..1). La apertura del climax va por veilOut. */
    function veilNow() {
      if (objectiveDist <= 0) return 0;
      // SIN CORTE (SPEC_MODO_PASADA RF-01): el cordon de bruma es, mirado de frente, un FADE — se
      // cierra a pared sobre el buque y es lo que esconde el salto al 3D del arena. La pasada no
      // lo quiere: ahi el mundo se abre y ya, sin telon. Es la diferencia entera entre los dos
      // climax dicha en una linea.
      if (runClimax() === 'pasada') return 0;
      // …y LA SUELTA tampoco: el buque es un objeto del mundo y hay que verlo venir desde lejos. Con
      // el telon puesto, la pared de bruma lo tapaba hasta los ultimos 300 m (playtest 23/9:
      // "aparece cuando ya estas demasiado cerca").
      if (runClimax() === 'suelta') return 0;
      // …y LA ESCOLTA DEL EXOCET (libro r5) tampoco: no hay corte de escena que tapar, y lo que hay al
      // final es el portaaviones y el estallido — lo que se vino a ver.
      if (libroEnTramo() === 'escolta') return 0;
      if (S.state !== 'play' && S.state !== 'dead' && S.state !== 'relevo') return 0;
      const t = Math.max(0, Math.min(1, (run.dist / objectiveDist - VEIL_IN) / (VEIL_FULL - VEIL_IN)));
      // CUADRATICA: acompaña la disipacion de la niebla desde media aproximacion sin molestar
      // (a mitad de camino apenas se nota) y cierra fuerte sobre el buque (pedido 10/8).
      return t * t;
    }

    // SONDA VISUAL (dev): salta a una fraccion del pasillo y/o prende MODO CAMARA sin pasar por
    // el menu. Es la unica forma de MIRAR la aproximacion al buque desde una captura
    // automatizada: volando de verdad no se llega vivo al tramo final del pasillo.
    // estado de la PAUSA y de la pantalla para las sondas (mismo patron que __wjump).
    // SE LLAMABA __pdbg y se renombro al construir la fase PASADA: el spec de ese modo pide
    // `__pdbg` para SU sonda y el nombre estaba ocupado por esto, que no es la pasada sino la
    // pausa. (__udbg tampoco servia: ya es el del BANCO DEL PICHON, mas abajo.) Lo usa tools/smoke.js.
    // ---------- SONDAS DE LA COLA (QUITAR al cerrar PLAN_HARRIERS_PERSECUCION) ----------
    // El duelo es un evento de menos de un minuto que aparece cada tanto: mirarlo una vez, sin
    // esto, cuesta volar medio nivel y tener suerte.
    //   __czstart([{mudo}])  arma el duelo ya mismo
    //   __czdbg()            el estado: fase, reloj, pasada, solucion de tiro, donde esta
    //   __czfase('sobrepaso') salta a una fase — es lo que permite fotografiar el cruce cercano,
    //                        que dura 1,15 s dentro de un ciclo de casi un minuto
    if (typeof window !== 'undefined') {
      // __lastRun: el RECUENTO congelado de la ultima mision (QUITAR con el resto de las sondas).
      // Sin esto no hay forma de verificar desde afuera que el premio de un climax entro al
      // desglose de puntos — la pantalla de resultados es texto dibujado, no un dato leible.
      window.__lastRun = () => lastRun;
      // el estado de la maquina, para verificar la cadena de posmision (G-09) desde afuera
      // salta el intersticial en curso y dispara lo que venia despues: sirve para recorrer la
      // cadena de posmision sin esperar los segundos de negro.
      window.__interYa = () => { const f = interNext; interNext = null; interDur = 0; if (f) f(); return S.state; };
      // LA LETRA DE UN ROL (FONTS en render/ctx.js), en vivo: __fuente('desc', 'Mayorice'); y una
      // PANTALLA de menu directo, para fotografiarla: __pantalla('campmenu')
      window.__fuente = (rol, fam) => probarFuente(rol, fam);
      // LA MIRA: suelta o fija, y el modo (para la vuelta sola a los 5 s): __miradbg()
      window.__miradbg = () => ({ on: mouse.on, aim: cfg.aim, x: Math.round(mouse.x), y: Math.round(mouse.y), st: S.state, dist: Math.round(run.dist), obj: Math.round(objectiveDist), t: +run.t.toFixed(1), fuel: Math.round(run.fuel || 0) });
      // EL FUEGO DEL BUQUE de la suelta: si la artilleria esta activa, si hay rafaga, cuantas trazadoras y la defensa cercana
      window.__fuegodbg = () => ({ activo: fuegoBuqueOn, rafaga: artilleria.rafaga(), traz: missiles.filter(m => m.tracer && !m.done).length, sw: !!seawolfSys.snapshot(PZ), clima: runClimax(), sis: blancoSys.negro ? blancoSys.negro() : null });
      // EL HIELO a mano (0..1), para mirar la escarcha de los relojes y las alas — y verla derretirse: __hielo(0.9)
      // EL VIENTO DE ALTURA (systems/vientoAlto.js): su estado y donde esta el avion
      window.__rayoCerca = torm => { if (torm) cfg.sky = 'storm'; return JSON.stringify(rayoCerca()); };   // (26/11) un rayo cerca a pedido (con `true` pone el cielo de tormenta): devuelve que quemo
      window.__vientoAlto = () => JSON.stringify({ ...vientoAltoEst, x: +plane.x.toFixed(1), y: +plane.y.toFixed(1), spd: Math.round(run.spd) });
      window.__hielo = n => { if (n != null) run.hielo = +n; return run.hielo; };
      // CONTROLES abiertos en la pestaña `tab`, para fotografiarlos: __controles(0)
      window.__opciones = () => { setState('options'); optCtrl = false; optEdit = false; return S.state; };
      window.__optHit = () => JSON.stringify(menus.OPT_HIT.map(h => ({ ...h, fila: (OPT_ROWS[h.i] || {}).save || null })));   // (8/12) donde quedo cada fila, para probar el mouse   // OPCIONES, para capturas
      window.__controles = tab => { setState('options'); optCtrl = true; ctrlTab = tab | 0; return ctrlTab; };
      window.__pantalla = st => { if (st === 'campmenu') campIr('raiz'); setState(st); return S.state; };
      // LA LETRA DE LOS NUMEROS de los relojes, para comparar candidatas: __fuenteNum('Thernaly')
      window.__fuenteNum = f => { NUMEROS.fam = f; return f; };
      // LAS TRES METRALLAS en la corrida en curso (y la cinta), para capturas: __metralla(3, 2)
      window.__metralla = (m, c) => { run.metralla = m; if (c) run.cinta = c; return JSON.stringify({ metralla: run.metralla, cinta: run.cinta, heat: +run.heat.toFixed(2), giro: +run.giro.toFixed(2), tiros: stats.shots }); };
      // la carga del programa a mano, para mirarla sin volar una campaña (render/carga.js)
      // el blanco cumplido, por la puerta real (finishObjective): en el CICLO encadena el siguiente
      window.__blancoYa = () => { finishObjective(); return JSON.stringify({ st: S.state, ship: objectiveShip, score: Math.floor(run.score), lives: run.lives }); };
      // el pasillo a `m` metros, y lo que dice el Exocet de ahi (alcance de 30 millas)
      window.__dist = m => { run.dist = +m; return JSON.stringify({ dist: run.dist, obj: objectiveDist, km: +kmAlBlanco().toFixed(1), lanzable: exocetLanzable(), atiro: exocetATiro() }); };
      window.__carga = () => { cargaProgT = CARGA_T; sonidoCarga(CARGA.GUIA, CARGA.DATOS); return CARGA_T; };
      window.__estado = () => JSON.stringify({ st: S.state, nivel: curLevel, inter: interTxt, interT: +interT.toFixed(2), interDur, oferta: upgOffer.length, runT: +run.t.toFixed(2) });
      // la dificultad a mano (0 FACIL … 3 GLORIA): en PRUEBAS no se elige, y de ella salen los INDICADORES DE AYUDA
      window.__dificultad = i => { if (i != null) dificultad = Math.max(0, Math.min(DIFICULTADES.length - 1, +i)); return DIFICULTADES[dificultad].id; };
      window.__czstart = o => caza.start(o || {});
      window.__czdbg = () => caza.dbg();
      window.__czfase = f => caza.forceFase(f);
      window.__czcalma = v => { cazaCalma = v !== 0; return cazaCalma; };
      // H2/H3: lo que hace falta para medir la solucion de tiro y el contraataque.
      //   __czalto(y)   CLAVA la altura Y EL RUMBO del avion (null los suelta). Tiene que ser
      //                 sostenido y no un empujon: la regla del ras se mide en segundos de vuelo, y
      //                 con el gas apretado el avion se sale de la banda antes de terminar.
      //                 CLAVA TAMBIEN LA x, y no es un extra: "rumbo predecible" es lo que el
      //                 sistema mide, y el avion a gas pleno deriva de costado lo suficiente como
      //                 para que la solucion se lea como un quiebre permanente y no suba nunca.
      //   __czquiebre() un tiron lateral: es lo que el sistema lee como "quebro" (mide tu propio
      //                 cuadro anterior, no el input, asi que no hay que fingir una tecla)
      //   __czmv(mv)    inyecta una pirueta POR UN CUADRO y la restaura despues, para probar que
      //                 el BREAK/JINK/S-TURN fuerzan el sobrepaso sin tocar el motor de piruetas
      window.__czalto = y => { czAlto = y === null || y === undefined ? null : +y; czAltoX = plane.x; return czAlto; };
      // EL QUIEBRE ES SOSTENIDO, no un empujon. La primera version saltaba la x 14 unidades en un
      // cuadro y la prueba daba en rojo con razon: un teletransporte de un cuadro le saca a la
      // solucion de tiro menos de lo que recupera en el cuarto de segundo siguiente. Un BREAK TURN
      // de verdad son ~45 u/s de desplazamiento lateral durante tres decimas, y eso es lo que esto
      // reproduce — moviendo el ANCLA del pin de rumbo, no la posicion, para que el pin no lo borre.
      //   __czspd(v)    CLAVA run.spd (null lo suelta). Es con lo que se mide que la velocidad
      //                 de cierre sea RELATIVA: mismo Harrier, dos velocidades, dos tiempos.
      window.__czspd = v => { czSpd = v === null || v === undefined ? null : +v; return czSpd; };
      window.__czquiebre = () => { czBrk = 0.35; return true; };
      window.__czmv = mv => { czMv = mv || null; return czMv; };
      window.__czsol = v => { caza.setSol(+v); return true; };
      // el modelo de averias, para poder MEDIR un impacto. En 'squad' un toque te tira y la partida
      // se va a la pantalla de derribado: no queda nada que leer despues del golpe. En 'integ' el
      // mismo impacto se lee como un numero que baja, que es lo que el fixture necesita.
      window.__czmodo = m => { cfg.dmgMode = m; run.integ = 100; return cfg.dmgMode; };
      window.__czinteg = () => run.integ;
      // __golpe: UN impacto de fuego enemigo sobre mi avion, por la misma puerta que usan los sistemas
      // (`damage.takeHit`). Existe para ver la aguja blanca de SALUD bajar sin tener que ir a buscar un
      // antiaereo — `__chocar` no sirve, una colision mata siempre. Solo informa si el avion cae; no
      // dispara el relevo. QUITAR con el resto.
      window.__golpe = causa => { const cae = damage.takeHit(causa || 'death_gunfire'); return JSON.stringify({ cae, integ: +run.integ.toFixed(1), escudo: +run.escudo.toFixed(2) }); };
      // __salud: la chapa y el escudo, sin tocar nada (para mirar el escudo volver). QUITAR con el resto.
      // (4/12) los misiles del carril contra el avion — por que no pegan en las islas
      window.__misIslas = () => JSON.stringify({ px: +plane.x.toFixed(1), py: +plane.y.toFixed(1), integ: +run.integ.toFixed(1), escudo: +run.escudo.toFixed(2), dodges: stats.dodges | 0, golpes: run.golpeN | 0, causa: run.golpeCausa || null,
        m: missiles.filter(m => !m.tracer).map(m => ({ t: m.tipo || '-', x: +m.x.toFixed(1), y: +m.y.toFixed(1), z: Math.round(m.z), sb: !!m.sinBlanco, av: m.aviso > 0, d: !!m.done })) });
      window.__salud = () => JSON.stringify({ integ: +run.integ.toFixed(1), escudo: +run.escudo.toFixed(2) });
      window.__czfinal = f => caza.setFinal(String(f));
      window.__czasoma = () => caza.asomando();
      window.__czpegar = n => caza.pegar(+n);
      window.__czfin = () => { caza.resetCaza(); return true; };
      // H4: el director se prueba PURO — se le pasa el contexto y los segundos de golpe, y la
      // respuesta correcta a cada puerta cerrada es "no armes nada".
      window.__czdir = (o, s) => caza.dirPaso(o, +s);
      window.__czdirN = (o, n) => caza.dirN(o, +n);
      window.__czdirPar = (o, n) => caza.dirPar(o, +n);
      // ---------- SONDAS DE LA PERSECUCION (QUITAR al cerrar PLAN B) ----------
      //   __psdbg()      el estado del lider: distancia, banda, gracia, velocidad suya y tuya
      //   __psdist(d)    lo pone a esa distancia — mirar los extremos de la banda sin volar hasta
      //                  ellos, que es medio minuto de gas por cada extremo
      //   __psobs()      los obstaculos solidos cerca del lider (lo lee el vigilante del fixture)
      //   __pscarril(n)  sortea n carriles y cuenta cuantos caen en el corredor reservado
      window.__psdbg = () => persec.dbgPersec();
      window.__psstart = o => persec.startPersec(o || { infinito: true });
      window.__psdist = d => { persec.setDist(+d); return true; };
      window.__psobs = () => persec.obsCerca();
      window.__pscarril = n => persec.carrilTest(+n);
      window.__psrec = m => { persec.setRec(+m); return true; };
      window.__psinf = v => { persec.setInf(+v !== 0); return true; };
      window.__psfin = () => { persec.resetPersec(); return true; };
      window.__pstiron = f => persec.setTiron(+f);
      window.__psgracia = v => { persec.setFuera(+v); return true; };
      // EL TANQUE. El fixture es minuto y medio de vuelo real y el combustible es el reloj del run:
      // sin esto las ultimas secciones miden un mundo detenido por falta de nafta y culpan al tiron.
      window.__psnafta = () => { run.fuel = 100; return true; };
      // PLAN_VUELTA_REAL V6: secar el tanque a mano (con ruta la nafta lo sincroniza al km) y leer
      // de que se murio la corrida — el rescate de la eyeccion se decide en la causa.
      window.__fuelset = v => { run.fuel = Math.max(0, Math.min(100, +v)); return run.fuel; };
      // PASADAS esta en cuarentena (data/cuarentena.js): la sonda entra igual — `__pasadasYa()` y despues ENTER
      window.__pasadasYa = () => { goPasadas(); return S.state; };
      // SIN NAFTA CAE (4/12): la altura, la vertical y el estado mientras el avion seco planea — `__secodbg()`
      window.__secodbg = () => JSON.stringify({ st: S.state, modo: gameMode, y: +plane.y.toFixed(1), vy: +plane.vy.toFixed(1), fuel: +run.fuel.toFixed(1), lives: run.lives, vert: cfg.vert, pasada: gameMode === 'pasadas' ? pasada.dbgAlt() : undefined, tempo: +tempo.meterVal().toFixed(2), momentum: tempo.active(), mv: run.mv ? run.mv.id || 1 : null, rain: cfg.rain, fog: cfg.fog, wind: cfg.wind, temp: run.temp == null ? null : +run.temp.toFixed(1), hielo: +(run.hielo || 0).toFixed(2), frente: hayFrente(), score: Math.floor(run.score || 0), pv: run.puntosVientos ? puntosV.desglose() : null });
      window.__vidas = v => { if (v !== undefined) run.lives = +v; return run.lives; };   // el ultimo avion: __vidas(1)
      // EL SEA WOLF: la foto del ciclo y los misiles en el aire (x, y, z, si ya son señuelo)
      // LAS CHAPITAS (8/10): la foto del sistema; `__chapitas(n)` pone n cargas. `__dart(dz)` larga un
      // Sea Dart de frente a `dz` (el misil de radar, el que la nube engaña)
      window.__chapitas = n => { if (n !== undefined) run.chapitas = +n; return JSON.stringify(Object.assign(chapitasSys.snapshot(),
        { det: +run.detection.toFixed(2), est: run.estrellas, ola: run.radarWave, spd: Math.round(run.spd), integ: run.integ, st: S.state, y: +plane.y.toFixed(1),
          misiles: missiles.map(m => ({ t: m.tipo || '-', z: Math.round(m.z), done: !!m.done, cebo: !!m.cebo })) })); };
      // …y `__cola(dz)` un Sidewinder de LA COLA, de atras (el de calor: lo que se lleva la BENGALA)
      window.__cola = (dz = -8) => { missiles.push(lanzarCola({ x: plane.x + 2, y: plane.y + 1, z: PZ + dz }, { x: plane.x, y: plane.y, pz: PZ })); return missiles.length; };
      window.__secund = () => run.secundaria;   // el SECUNDARIO elegido (9/10)
      window.__rueda = (on, x, y) => { ruedaSec(on, x, y); return ruedaHud(); };   // (8/12: la rueda del secundario, para capturas)
      window.__lecFoco = () => (lecFoco && lecFoco.demo) || null;   // (9/12: la lamina de la bomba del tutorial, para capturas)
      window.__eyec = () => JSON.stringify({ arma: +(eyecArmT || 0).toFixed(2), ya: eyecPadYa, state: S.state, sec: run.secundaria, msl: run.msl, eyecto: !!eyectoPend, sinPrep: +(run.sinPrep || 0).toFixed(2) });   // (9/12: la eyeccion preparada, para capturas)
      window.__dart = (dz = 90, y = null, sube = null) => { missiles.push({ tipo: 'dart', x: plane.x, y: y == null ? plane.y : y, z: PZ + dz, done: false, ...(sube ? { sube } : {}) }); return missiles.length; };   // (4/12: `y` y `sube`, el de un buque)
      // QUITAR — un misil guiado comun de frente, para probar el SEÑUELO de los tanques (8/10)
      window.__misil = () => { missiles.push({ x: plane.x + 6, y: plane.y + 3, z: PZ + 220 }); return JSON.stringify(missiles.map(m => ({ z: Math.round(m.z), done: !!m.done, cebo: !!m.cebo }))); };
      // (11/12) un Sea Cat / Sea Wolf suelto a `dz` delante del avion, sin guia, para mirarlo de cerca: __seacat(40, 'cat')
      window.__seacat = (dz = 60, def = 'cat', dx = 3, dy = 1.5) => { missiles.push({ tipo: 'wolf', def, id: 900 + missiles.length, x: plane.x + dx, y: plane.y + dy, z: PZ + dz, vx: -0.8, vy: 0.3, sinGuia: true, done: false }); return missiles.length; };
      window.__misiles = () => JSON.stringify({ m: missiles.map(m => ({ z: Math.round(m.z), done: !!m.done, cebo: !!m.cebo })), tq: pmissiles.filter(p => p.tanque).length, cuelga: !!run.tanque, integ: run.integ, dodges: stats.dodges });
      window.__seawolf = () => JSON.stringify(Object.assign(seawolfSys.snapshot(PZ), { causa: ultimaCausa, misiles: missiles.filter(m => m.tipo === 'wolf').map(m => ({ id: m.id, x: +m.x.toFixed(1), y: +m.y.toFixed(1), z: Math.round(m.z), s: !!m.senuelo })) }));
      // UN COMPAÑERO TE HACE SEÑAS (data/senales.js SENAS_COMP): __senacomp('alerta', 'costado', -1)
      window.__senacomp = (id, sale, lado) => { const ok = senaCompanero(id, lado); if (ok && sale) senas.sale = sale; return ok; };
      window.__deathdbg = () => deathCause;
      window.__derribolog = borrar => { const l = derriboLog.slice(); if (borrar) derriboLog.length = 0; return l; };
      // morir por la puerta real con la causa pedida (relevo o fin): para mirar el derribo de cada causa
      window.__morir = c => { onDeath(c || 'death_sidewinder'); return S.state; };
      // EL RELEVO DEL CICLO CERCA DEL BUQUE (12/12, tools/regresion.mjs): `d` pone el buque a d m adelante (negativo: ya
      // cruzado); sin argumento solo lee. `mapa` cambia si se sorteo otra salida (kmPrevios, el objetivo, el cielo)
      window.__cicloRelevo = d => {
        if (d !== undefined) { run.dist = objectiveDist - d; blancoSys.alOdometro(); }
        return JSON.stringify({ st: S.state, ship: objectiveShip, obj: Math.round(objectiveDist), km: +kmPrevios.toFixed(2), sky: cfg.sky,
          dist: Math.round(run.dist), bz: Math.round(blanco.z - PZ), on: !!blanco.on, esc: blancoSys.escapando(), res: blancoSys.estado().res || '' });
      };
      // SONDA del ARRASTRE (4/12): el avion que choco, mientras se arrastra, y cuantos pedazos quedan en el mundo
      window.__eyecArr = () => JSON.stringify({ n: run.eyecArr, pts: run.eyecArrPts, score: Math.floor(run.score), eyecto: !!(arrastre && arrastre.eyecto) });
      window.__alt = y => { plane.y = +y; plane.vy = 0; return plane.y; };
      window.__aterrizar = () => { iniciarAterrizaje(); return S.state; };   // (sonda, 7/12: la corta final ya)
      window.__arrdbg = () => { const a = arrastre || (derribo && derribo.arrastre ? derribo : null); const z = a ? a.wz - run.dist : null;
        return JSON.stringify({ st: S.state, a: a ? { x: +a.x.toFixed(1), y: +a.y.toFixed(2), z: +z.toFixed(1), vw: +a.vw.toFixed(1), toques: a.toques, roll: +a.roll.toFixed(1), fin: a.fin, t: +a.t.toFixed(2) } : null,
          restos: obstacles.filter(o => o.type === 'chunk' && o.mundo).length, humo: obstacles.filter(o => o.type === 'humo').length }); };
      // SONDA del relevo de los modos sueltos (17/10): sigue / verHasta y el reloj
      window.__rvdbg = () => { const r = squad.relevo(); return r ? { t: +r.t.toFixed(2), sigue: !!r.sigue, ver: r.verHasta ? +r.verHasta.toFixed(2) : null, camx: +cam.x.toFixed(1), dist: Math.round(run.dist), st: S.state, modo: gameMode } : { st: S.state, dist: Math.round(run.dist) }; };
      // la causa del ULTIMO relevo (y si quedo averiado/perdido): para saber que tumbo al avion
      // el gas (la palanca) y el estado: para ver con que potencia entra el relevo
      window.__gas = () => JSON.stringify({ st: S.state, gas: +(run.throttle || 0).toFixed(3), spd: Math.round(run.spd || 0), vert: cfg.vert });
      window.__relevodbg = () => { const r = squad.relevo(); return JSON.stringify(r ? { cause: r.cause, spent: r.spent, averiado: r.averiado, perdido: r.perdido } : null); };
      window.__pscaer = m => persec.caerLider(m || undefined);
      window.__psscore = () => Math.floor(run.score);
      // VUELO NIVELADO para el fixture. Es la misma sonda que `__czalto` (clava altura y rumbo) y se
      // expone con otro nombre porque en PERSECUCION resuelve otro problema: sin ella el fixture
      // tiene que sostener una tecla para no caerse al mar, y la unica que sirve (W) es CABECEO —
      // o sea que el avion trepa, y trepar cuesta velocidad, y el lider se le escapa por una razon
      // que no tiene nada que ver con lo que la seccion esta midiendo. Nivelado, run.spd converge
      // a su nominal y la banda se puede medir.
      window.__psnivel = y => window.__czalto(y);
    }
    // SONDA DE LA CHANCHA (QUITAR con el resto): llena la barra y adelanta el reloj de la mision.
    // La mitad del reloj vive aca y no en el sistema porque `run` es del orquestador — y sin esto
    // cada paso del fixture tendria que jugar CH_MIN_T segundos de verdad (cuatro minutos por
    // corrida) para llegar a apretar la tecla.
    if (typeof window !== 'undefined') {
      window.__chaset = (p2, seg) => {
        chancha.cargar(p2 === undefined ? undefined : +p2);
        if (seg !== undefined) run.t = +seg;
        return window.__chadbg();
      };
      window.__chacall = () => { chUltimo = null; pedirChancha(); return JSON.stringify({ r: chUltimo, y: +plane.y.toFixed(1), techo: fases.techoRadar(RADAR_ALT), alc: rutaSys.hay() && rutaSys.enAlcance(), ...JSON.parse(window.__chadbg()) }); };
      // LA SUELTA (systems/blanco.js): el HUD calculado + el veredicto y el daño del buque.
      window.__suelta = () => JSON.stringify(Object.assign({ st: S.state, msl: run.msl, spd: Math.round(run.spd) }, blancoSys.hud() || {}, { res: blancoSys.estado().res, dano: blancoSys.estado().dano, extra: blancoSys.estado().extra, envion: blancoSys.envion(), hundido: blancoSys.estado().hundido, z: Math.round(blancoSys.estado().z), d: blancoSys.estado().z - PZ, pred: blancoSys.estado().pred, alt: plane.y, x: plane.x, vx: plane.vx, esc: blancoSys.escapando(), est: run.estrellas }));
      // CICLO DE MUERTE de verdad (3/12, tools/sondas): la corrida suelta en vuelo, la bomba a mano, y los suelos que sortea
      window.__ciclo = (av, modo) => { libro = null; S.test = false; gameMode = modo || 'cycle'; if (av) selPlane = Math.max(0, PLANES.findIndex(p => p.key === av)); randomMission(); cfg.start = 'air'; arrancarSuelto(); return objectiveShip + ' ' + PLANES[selPlane].key + ' ' + cfg.carga; };
      window.__censo = () => { const c = {}; for (const o of obstacles) if (!o.done && !o.dead) { const k = o.type + (o.forma ? ':' + o.forma : ''); c[k] = (c[k] || 0) + 1; } return JSON.stringify(c); };
      window.__mundo = () => JSON.stringify({ sky: cfg.sky, rain: cfg.rain, fog: cfg.fog, wind: cfg.wind, terr: cfg.terrain, gig: gigNivel, olas: obstacles.filter(o => o.type === 'ola').map(o => o.kind || o.tipo || o.clase || '?'), obs: obstacles.length, parts: parts.length, y: Math.round(plane.y), dist: Math.round(run.dist), frente: typeof frenteManda === 'function' ? frenteManda() : null });
      window.__borde = v => { cfg.borde = v; return cfg.borde; };
      window.__cartaExo = () => { if (!pichon.includes('exocet')) pichon = pichon.concat('exocet'); finishObjective(); return objectiveShip + ' ' + cfg.carga; };
      window.__radarYa = () => { if (!radarP.on) radarSys.toggle(); return radarP.on; };
      window.__pts = () => JSON.stringify({ pts: Math.floor(run.score), vidas: run.lives, buque: objectiveShip, st: S.state, ciclo: blancoSys.estado().ciclo, vAsoma: blancoSys.estado().vidasAsoma, enJuego: blancoSys.enJuegoCiclo(), ...blancoSys.cuentaCiclo });
      window.__bomba = () => { run.mslCd = 0; tryLaunchMissile(); return run.msl; };
      window.__geoCiclo = enc => { const e = encadena; encadena = !!enc; const g = sortearGeografia(3500, true); encadena = e; return g.lista.map(t => t.suelo).join(' '); };
      window.__chaput = (x, y) => { plane.x = +x; plane.y = +y; plane.vy = 0; return JSON.stringify({ x: plane.x, y: plane.y }); };
      // los otros dos gates, puestos desde afuera: el COMBUSTIBLE apagado (donde el poder no
      // existe) y la MISION posterior a la rotura del guion. Se escriben las CAUSAS —cfg.fuelOn y
      // la mision de campaña— para que el fixture ejercite los mismos `if` que el juego.
      window.__chafuel = v => { cfg.fuelOn = !!v; return cfg.fuelOn; };
      // el MODO, que es la otra mitad del gate de zona (RF-07). Se escribe la causa —gameMode— y
      // no el resultado, asi la sonda ejercita el mismo `if` que corre en el juego.
      window.__chamodo = m => { gameMode = String(m); return gameMode; };
      window.__chamis = n => { gameMode = 'campaign'; curLevel = +n; return JSON.stringify({ id: curMission().id, rota: curMission().chancha === false }); };
      // EL PRECIO (RF-05): arriba te ve el radar. No es un sistema nuevo —es el de siempre, que
      // mide altura— y justamente por eso hay que poder comprobar que la cita lo paga.
      window.__charadar = () => JSON.stringify({ det: +run.detection.toFixed(2), seen: !!run.radarSeen, mult: run.multShow });
      // ---------- SONDAS DEL AGUANTE (el estado RASANTE) — QUITAR al cerrar el item ----------
      // Sin esto, medir la ventana de acierto exige mirar la barra en una captura y adivinar.
      // `pos` y `w` son lo que el HUD dibuja; `ven` son los segundos de margen que quedan.
      window.__agudbg = () => JSON.stringify({
        on: run.aguante, n: run.aguN, mult: run.multShow, nivel: run.rasLevel,
        carga: +run.streak.toFixed(2), sec: +run.aguSec.toFixed(3), w: +aguAncho(run.aguN).toFixed(3),
        pos: +aguPos(run.aguF).toFixed(3), margen: +aguMargen(run.aguN).toFixed(3),
        hold: +run.aguHold.toFixed(2), y: +plane.y.toFixed(2), clavo: +run.aguY.toFixed(2),
        ven: +run.aguVen.toFixed(2), venMax: +aguVentana(run.aguN).toFixed(2),
        armado: aguArmado(),
      });
      window.__chanafta = () => +run.fuel.toFixed(2);   // el tanque, que es lo que el poder viene a llenar
      // LA NAFTA COMO ALCANCE (PLAN_NAFTA_ALCANCE N3): el tanque en km, y `pct` lo PONE como lo haria
      // cualquier otro sistema — escribiendo el % —, asi que tambien prueba el traslado al tanque.
      window.__nafta = pct => {
        if (pct !== undefined) run.fuel = +pct;
        return JSON.stringify({ activo: naftaSys.activo(), fuel: +run.fuel.toFixed(3), km: +naftaSys.kmRestan().toFixed(2), cap: run.naftaCap,
          tanque: run.tanque, zona: naftaSys.activo() ? naftaSys.zona(plane.y) : null, st: S.state, muerte: deathCause || null, kmPorM: +rutaSys.kmPorM().toFixed(4) });
      };
      window.__chagolpe = () => { run.shake = 6; return run.shake; };
      // CALMA para poder MIRAR la cita: la cita se vuela ARRIBA, y arriba el radar te ve y te
      // tiran. Es el mismo criterio que `__czcalma` en el duelo — la seccion que mide una cosa
      // apaga lo que no esta midiendo. En el juego normal esto no existe: que arriba te vean es
      // justamente el precio del poder (RF-05), y eso se prueba aparte.
      window.__chacalma = () => {
        obstacles.length = 0; missiles.length = 0; soldiers.length = 0; estallidos.length = 0;
        run.detection = 0; run.integ = 100;
        return true;
      };
    }
    // __librodbg: EL LIBRO DE VUELO por dentro — que salida, que avion, con que escuadrilla y que
    // chapas, y que fila marca el menu. La usa tools/fixture_libro.js.
    // SONDA: arrancar una salida del LIBRO (por id, p. ej. 'r5') con el avion `av` (indice en su `aviones`), sin leer el contexto
    // sonda (30/11, tools/fixture_tablero.js): las salidas del libro y la key de cada avion que se puede elegir
    if (typeof window !== 'undefined') window.__libroSalidas = () => LIBRO_VUELO.map(m => ({ id: m.id, aviones: (m.aviones || []).map(a => a.plane || a.key || a.avion) }));
    if (typeof window !== 'undefined') window.__libroVolar = (id, av = 0) => { const k = LIBRO_VUELO.findIndex(m => m.id === id); if (k < 0) return false;
      abrirLibro(k); libroAvSel = av; libroDespegar(); return JSON.stringify({ st: S.state, tramo: libro && libro.tramo }); };
    if (typeof window !== 'undefined') window.__escoltaDbg = () => JSON.stringify({ tramo: libro && libro.tramo, persec: persec.snapshot() && { d: Math.round(persec.snapshot().d), y: +persec.snapshot().y.toFixed(2) }, esc: { t: +escolta.t.toFixed(1), final: escolta.final }, fin: escFin && { t: +escFin.t.toFixed(2), pego: escFin.pego, pasada: escFin.pasada }, bl: escBl, pas: escPas, msl: run.msl, esc: blancoSys.escapando(), horiz: !(runClimax() === 'suelta' || sinObjetivoVisible() || libroEnTramo() === 'sigue' || libroEnTramo() === 'escolta'), se: !!superPasa, spd: Math.round(run.spd), dist: Math.round(run.dist), obj: Math.round(objectiveDist), st: S.state, lives: run.lives });
    // __escT(t): adelanta el reloj de la escolta (QUITAR — para mirar el final sin volar 45 s)
    if (typeof window !== 'undefined') window.__escT = t => { escolta.t = +t; return JSON.stringify({ t: escolta.t, pasa: escolta.pasa, final: escolta.final }); };
    if (typeof window !== 'undefined') window.__escSin = v => { escoltaSinAmenazas = v !== 0; return escoltaSinAmenazas; };
    // sonda: donde va el tutorial (el fixture la lee para saber que hacer)
    // SONDA (21/11): abrir una etapa del tutorial (0..), como desde el menu
    if (typeof window !== 'undefined') window.__tutFin = () => { tutFelicitar(); return S.state; };   // (5/12: la pantalla del final de etapa, para las sondas)
    if (typeof window !== 'undefined') window.__tutorial = (k, desde, hundio) => { abrirTutorial(k | 0, desde | 0, !!hundio); return S.state; };   // (desde: el paso, 27/11)
    if (typeof window !== 'undefined') window.__tutdbg = () => JSON.stringify(Object.assign({ st: S.state, dlg: dlgPausa,
      alt: +plane.y.toFixed(1), x: +plane.x.toFixed(1), pasados: tutPasados, rotos: tutRotos, over: !!run.overheat,
      blanco: (() => { let b = null; for (const o of obstacles) if (o.practica && !o.done && o.hp > 0 && o.z > PZ + 4 && (!b || o.z < b.z)) b = o;
        return b && { x: +b.x.toFixed(1), y: +(b.y || 0).toFixed(1), z: Math.round(b.z - PZ), tipo: b.type }; })(),
      jets: obstacles.filter(o => o.type === 'jet' && !o.practica && !o.done).length, est: run.estrellas,
      paused, landing: S.state === 'landing', tren: landDown, start: cfg.start, toT: +toT.toFixed(2),
      bl: (() => { const h = blancoSys.hud(); return h && { listo: !!h.listo, alt: h.alt, x: +(blancoSys.estado().x || 0).toFixed(1), z: Math.round(blancoSys.estado().z - PZ) }; })(),
      consigna: tutSys.consigna(), finT: tutFinT,
      carrera: carrera && { gas: +carrera.gas.toFixed(2), spd: Math.round(carrera.spd), dist: Math.round(carrera.dist), aire: carrera.aire }, fallas: carreraFallas }, tutSys.estado()));
    if (typeof window !== 'undefined') window.__librodbg = () => JSON.stringify({
      state: S.state, libro, avSel: libroAvSel, modo: gameMode, test: S.test, vista: campVista, orden: libroOrden,
      dias: diasLibro().map(g => g.items.filter(x => x.id === 'libro').map(x => x.k)),
      fila: (campRows()[campSel] || {}), filas: campRows().map(r => r.head || r.id + (r.k !== undefined ? r.k : '') + (r.disabled ? '-' : '')),
      mision: curMission() && curMission().id, plane: PLANES[selPlane] && PLANES[selPlane].key, carga: cfg.carga,
      squad: run.squad, lives: run.lives, climax: runClimax(), chancha: chanchaViva(),
      pilotos: Array.from({ length: run.squad }, (_, i) => squad.pilotName(i)),
      chapas: Array.from({ length: run.squad }, (_, i) => squad.planeName(i)),
      escena: dialogue.scene() && dialogue.scene().id,
      causa: S.state === 'dead' ? deathCause : null, tramo: libroEnTramo(), cayeron: escolta.cayeron, persec: persec.active() ? JSON.parse(persec.dbgPersec()) : null,
    });
    // LO ALTO (sonda, 14/11): pone el avion (y la camara) a `y` metros, para mirar la capa de nubes
    if (typeof window !== 'undefined') window.__alto = y => { plane.y = y; plane.vy = 0; cam.y = y + 2.6; return y; };
    if (typeof window !== 'undefined') window.__pausedbg = () => JSON.stringify({
      paused, dlg: dlgPausa, dlgT: +dlgT.toFixed(2), view: pauseView, sel: pauseSel, saveSel, state: S.state, planeY: +plane.y.toFixed(1),
      pausaFilas: (pauseView === 'opciones' ? pausaFilas().map(r => r.head || (r.label ? r.label() : '')) : pauseRows().map(r => r.id)),
      // EL CURSOR DE LOS MENUS, para que el smoke deje de navegar a ciegas. Agregar una fila al
      // selector principal corria los indices que tools/smoke.js apretaba de memoria y la prueba
      // entraba a OTRA pantalla, fallando mas abajo con un mensaje que no hablaba de menus. Paso
      // dos veces (PERSECUCION y PRUEBAS): ahora se puede navegar HASTA una fila por nombre.
      modo: MODES[modeSel], quick: (quickRows()[quickSel] || {}).id || null,
      opt: (OPT_ROWS[optRow] || {}).open || null, optCtrl, ctrlTab,
      prueba: (prbRows()[prbSel] || {}).id || null, test: S.test,
      // …y OPCIONES, por la misma razon. Las filas no tienen `id`, pero si un nombre estable: la que
      // abre una sub-pantalla dice cual (`open`) y la que se guarda, su clave (`save`). Paso el
      // 3/10/2026: una fila nueva entre IDIOMA y MEJORAS (FONDO) corrio la flecha que el smoke
      // apretaba de memoria y la prueba fallo lejos, con un mensaje que no hablaba de menus.
      opcion: (OPT_ROWS[optRow] || {}).open || (OPT_ROWS[optRow] || {}).save || null,
      // el reloj de la corrida y las sondas diferidas que faltan disparar: sin esto, un momento
      // que "no hace nada" no se distingue de una sonda que fallo (paso, y costo media hora)
      t: +run.t.toFixed(2), tareas: prbTasks.length,
      // LA MISION EN CURSO y a donde vuelve: sin esto el fixture del selector (S3) no puede decir
      // si la corrida que esta mirando es la que pidio ni si el fin de mision la va a encadenar.
      mision: (curMission() || {}).id || null, climax: climaxOf(curMission() || { goal: {} }), volver: testBack,
      // EL SELECTOR: fila apuntada y COMO se va a abrir (juego / cine / ambas). `cine` es el flag
      // de la corrida en curso, que no es lo mismo que el modo del menu: al volver del catalogo el
      // menu conserva su eleccion y la corrida ya termino.
      mis: (misRows()[misSel] || {}).id || null, misModo: MIS_MODOS[misModo], cine: testCine,
    });
    // LA MISION SUELTA (PLAN_MISIONES_FASES S0): jugar una mision AISLADA por id, que es como la
    // van a recorrer el selector y el fixture de S3. Devuelve la ficha de lo que se armo —climax,
    // roster, distancia— porque una sonda que solo dice "ok" no permite afirmar que la mision se
    // cargo ENTERA, que es justo lo que el criterio de cierre pide.
    //   __mision('m4')                    derecho al despegue
    //   __mision('m4', { historia: 1 })   pasando por el guion largo
    // QUITAR — sonda: elige un avion a mano. Existe para que la prueba del avion de campaña
    // pruebe el CABLEADO y no el mecanismo: si el fixture no ensucia antes la eleccion, "vuela un
    // Skyhawk" sale verde por el default y no afirma nada (la leccion de SPEC_AGUA_OLAS §9.9).
    if (typeof window !== 'undefined') window.__avion = n => {
      if (n != null) selPlane = ((n | 0) % PLANES.length + PLANES.length) % PLANES.length;
      return PLANES[selPlane].key;
    };
    // sonda: POR LA PATRIA ya volando, con el avion elegido (__avion antes). Para mirar un avion en juego
    // sin pasar por los menues: __avion(4); __patria()
    if (typeof window !== 'undefined') window.__patria = (over = {}) => { pruebasApi().patria(over); return PLANES[selPlane].key; };
    // sondas del TABLERO (30/11, tools/fixture_tablero.js): las cajas de cada reloj que se dibujo en el ultimo cuadro, y
    // EL SOBREVUELO DE LAS ISLAS ya volando con el avion elegido (el mismo arranque que la fila ISLAS, sin el selector)
    if (typeof window !== 'undefined') window.__placasHud = () => JSON.stringify(hud.placasHud());
    if (typeof window !== 'undefined') window.__radarP = () => !!hud.zonaHud('radarP');
    // sonda del MOMENTUM (30/11): llena las dos cargas para probar el X2 sin esperar el casteo
    if (typeof window !== 'undefined') window.__momLleno = () => { tempo.llenar(tempo.CARGAS || 2); return tempo.meterVal(); };
    if (typeof window !== 'undefined') window.__momOn = () => tempo.active();
    // sonda (4/12): elige una fila de JUEGO RAPIDO por su id, como ENTER sobre ella ('vientos', 'islas'…)
    // (busca la fila en JUEGO RAPIDO y, si no esta, en el selector de VIENTOS: `__rapido('vientos_destreza')`)
    // SONDA de la cuenta del despegue (5/12): el reloj, la cuenta, cuantos beeps sono y si la carrera esta quieta
    if (typeof window !== 'undefined') window.__despdbg = () => JSON.stringify({ st: S.state, toT: +toT.toFixed(2), cuenta: toCount, beeps: cuentaBeeps, carrera: !!carrera, spd: +run.spd.toFixed(1), tut: despTut() });
    if (typeof window !== 'undefined') window.__beeps0 = () => { cuentaBeeps = 0; };
    if (typeof window !== 'undefined') window.__rapido = id => { for (const sm of ['quick', 'vientos', 'destreza']) { subMenu = sm; const i = quickRows().findIndex(r => r.id === id); if (i >= 0) { quickSel = i; quickConfirm(); return S.state; } } subMenu = 'quick'; return null; };
    // __aros(): los aros, la racha y el puntaje · __aroGuia(): clava el avion (via __czalto) en el centro del proximo aro sin pasar
    if (typeof window !== 'undefined') window.__aroTipo = t => { arosSys.fijarTipo(t); return t || null; };   // (QUITAR) los aros nuevos de un solo tipo
    if (typeof window !== 'undefined') window.__aros = () => JSON.stringify({ on: arosOn(), modo: vientosModo, tipo: destrezaTipo, score: Math.round(run.score || 0), ...arosSys.estado(), sub: subMenu });
    if (typeof window !== 'undefined') window.__arosLista = () => arosSys.visibles().map(o => { if (!o.id) o.id = Math.random().toString(36).slice(2, 7); return { id: o.id, x: +o.x.toFixed(1), y: +o.y.toFixed(1), wz: Math.round(run.dist + o.z), tierra: esTierraEn(o.x, run.dist + o.z), piso: +alturaSuelo(o.x, run.dist + o.z).toFixed(1), cerca: obstacles.filter(b => (b.type === 'cliff' || b.type === 'tree') && Math.abs(b.z - o.z) < 15).map(b => b.type[0] + Math.round(b.x)).join(' ') }; });
    if (typeof window !== 'undefined') window.__aroGuia = (dx = 0) => { const o = arosSys.visibles().filter(a => !a.paso && a.z > 0).sort((a, b) => a.z - b.z)[0]; if (!o) return null; czAlto = o.y; czAltoX = o.x + dx; return JSON.stringify({ x: +o.x.toFixed(1), y: +o.y.toFixed(1), z: Math.round(o.z), tipo: o.tipo }); };
    if (typeof window !== 'undefined') window.__sobrevuelo = n => {
      if (n != null) selPlane = ((n | 0) % PLANES.length + PLANES.length) % PLANES.length;
      prbTasks.length = 0; prbTrasAvion = null; islas.activar(false); prbNeutro();
      S.test = true; testBack = 'quickmenu'; sobrevuelo = true; islas.modoLibre(true);
      const a = pruebasApi(); a.sonda('malvinas', true); a.sonda('malvinas', { radar: true }); a.patria({ fuelOn: true }); sobrevueloEnPuerto();
      return PLANES[selPlane].key;
    };
    if (typeof window !== 'undefined') window.__mision = (id, o) => {
      const i = misIdx(id === undefined ? 0 : id);
      if (i < 0) return null;
      const m = abrirMision(i, o);
      return JSON.stringify({
        id: m.id, i, state: S.state, test: S.test, volver: testBack,
        // el climax que DECLARA la mision (null = la cierra el PASILLO). No `runClimax()`: ese
        // cae a 'pasada' por defecto y solo se consulta cuando el objetivo lo pide, asi que en una
        // mision de distancia mentiria.
        climax: climaxOf(m), obj: Math.round(objectiveDist), buque: objectiveShip,
        // el AVION con el que quedo armada: la mision de campaña se vuela en A-4B venga por donde
        // venga, y sin esto la sonda no permitia afirmarlo (ver CAMPAIGN_PLANE)
        avion: PLANES[selPlane] && PLANES[selPlane].key,
        roster: (m.roster || []).length, vidas: run.lives,
        chancha: m.chancha !== false, story: !!m.story,
      });
    };
    // ---------- SONDAS DE LOS TRAMOS (SPEC_TRAMOS §4) — QUITAR al cerrar el item ----------
    // `__trdbg()` contesta que tramo rige AHORA y con que valores RESUELTOS: es lo unico que
    // permite afirmar desde afuera que el tramo esta gobernando de verdad y no que la mision
    // tiene esa densidad de casualidad. `__trset(lista)` inyecta tramos al run EN CURSO —sin
    // esto, medir una densidad exigiria editar `missions.js`, rebuildear y volver a volar— y
    // devuelve los errores del validador, que es la misma funcion que corre el unit test.
    if (typeof window !== 'undefined') {
      window.__trdbg = () => JSON.stringify(tramos.dbg(cfg));
      window.__trset = t => JSON.stringify(tramos.setTramosProbe(t, objectiveDist));
    }
    // ---------- SONDAS DE LAS FASES (PLAN_MISION_CINCO_FASES §11) — QUITAR al cerrar el item ----
    // Hermanas exactas de las dos de arriba, y por el mismo motivo: `__fsdbg()` contesta que fase
    // rige AHORA y con que valores RESUELTOS —incluido el cfg del que se cae, que es lo que hace
    // comprobable desde afuera la regla suprema: sin fases, lo resuelto ES el cfg— y `__fsset(l)`
    // inyecta fases al run EN CURSO devolviendo los errores del validador, la misma funcion que
    // corre el unit test. Sin ellas, probar un techo de filo exigiria editar data, rebuildear y
    // volver a volar los primeros dos minutos.
    if (typeof window !== 'undefined') {
      window.__fsdbg = () => JSON.stringify(fases.dbg(cfg, RADAR_ALT));
      window.__exoUb = () => String(!!run.exoUbicado);
      // (QUITAR) EL EXOCET PILOTABLE: el estado, y lanzar con el buque ubicado
      window.__exo = () => { const b = blancoSys.estado(); return JSON.stringify({ st: S.state, exo: exoPil && { t: +exoPil.t.toFixed(2), zona: exoPil.zona, cine: exoPil.cine, tras: +exoTraspasoDz().toFixed(1), se: !!exoTras }, sale: !!exoSalida, mira: !!exoMira, cabina: enCabina(), fade: +fadeT.toFixed(2), res: run.exoRes || null, fin: run.exoFin || null, score: Math.floor(run.score), fuel: Math.round(run.fuel), spd: Math.round(run.spd), x: +plane.x.toFixed(1), y: +plane.y.toFixed(1), on: b.on, bz: Math.round(b.z - PZ), cumplido: !!b.cumplido, hundido: !!b.hundido, clima: runClimax(), plane: PLANES[selPlane].key, carga: cfg.carga }); };
      window.__rse = on => { if (on != null && !!on !== radarP.on) radarSys.toggle(); return JSON.stringify({ on: radarP.on, n: marcasRadarSE().map(m => m.txt + (m.mun ? '*' : '')) }); };
      window.__pulsoTodo = () => { { const q = pulso.state(); if (q) q.introT = Math.max(q.introT, q.intro); }   /* (7/12: salta PREPARADOS, LISTOS, YA) */ const c = pulso.cinta(); for (let i = pulso.idxCinta(); i < c.length; i++) pulso.tap(c[i].tok); return S.state + ' ' + c.length; };   // (QUITAR) completa la combinacion
      window.__ubicar = () => { run.exoUbicado = true; return true; };   // (QUITAR)
      window.__exoSky = () => JSON.stringify(exoSky && { t: +exoSky.t.toFixed(1), cayeron: exoSky.cayeron, bajados: exoSky.bajados, pasa: +exoSky.pasa.toFixed(2), tramo: +exoTramo().toFixed(2),
        sky: exoSky.sky.map(s => { const p = proj(s.x, s.y, s.z); return { vivo: s.vivo, x: +s.x.toFixed(1), y: +s.y.toFixed(1), z: Math.round(s.z - PZ), sx: Math.round(p.x), sy: Math.round(p.y), k: +p.k.toFixed(2) }; }), yo: (p => [Math.round(p.x), Math.round(p.y), +p.k.toFixed(2)])(proj(plane.x, plane.y, PZ)), W, PZ,
        vienen: obstacles.filter(o => o.exoSky && !o.done).map(o => ({ z: Math.round(o.z - PZ), x: +o.x.toFixed(1), b: o.blancoDe ?? -1 })) });   // (QUITAR)
      window.__exoLanza = () => { run.exoUbicado = true; lanzarExocet(); return window.__exo(); };
      window.__exoPos = (x, y) => { plane.x = +x; plane.y = +y; plane.vx = 0; plane.vy = 0; return window.__exo(); };   // (QUITAR) el blanco del Exocet ya ubicado
      window.__busca = () => JSON.stringify({ z: buscaZona(), dist: Math.round(run.dist), on: radarP.on, tiene: radarP.tiene, ub: run.exoUbicado, tramo: libroEnTramo(), solo: run.soloExocet, st: S.state, visto: run.radarVisto, carga: cfg.carga });
      // __obsTipos (QUITAR): que hay en el mundo ahora — los obstaculos por tipo, los cazas y los misiles enemigos
      window.__obsTipos = () => { const c = {}; for (const o of obstacles) if (!o.done && !o.adorno) c[o.type] = (c[o.type] || 0) + 1;
        return JSON.stringify({ obs: c, caza: caza.snapshot().length, msl: missiles.filter(m => !m.done).length, dist: Math.round(run.dist), tramo: libroEnTramo() }); };
      window.__fsset = l => JSON.stringify(fases.setFasesProbe(l, objectiveDist));
      // `__vuelta()` deja la corrida COMO SI el climax ya se hubiera jugado, que es la unica forma
      // de pararse en el regreso sin volar la mision entera: sin la marca, cualquier salto pasado
      // el objetivo vuelve a entrar al climax en el mismo cuadro (los tres `readyToEnter` son
      // `dist >= objetivo`). Pone exactamente lo mismo que `volverDelBlanco()`.
      // el contador de busqueda y su reloj de escondite, mas la puerta para ponerlo a mano: sin
      // esto, probar el nivel 3 exige volar alto hasta que el radar cargue tres veces.
      window.__estdbg = () => estrellas.dbg();
      window.__radarWaveSet = n => { run.radarWave = n | 0; return run.radarWave; };   // QUITAR: la oleada para la captura del xN
      window.__estset = n => { run.estrellas = Math.max(0, Math.min(EST_MAX, n | 0)); return estrellas.dbg(); };
      window.__vuelta = () => { run.climaxHecho = 1; return JSON.stringify({ climaxHecho: run.climaxHecho, hayVuelta: fases.hayVuelta() }); };
    }
    // ---------- SONDAS DEL ZIGZAG (PLAN_PASILLO_ZIGZAG §5) — QUITAR al cerrar el item ----------
    // `__zzdbg()` contesta lo RESUELTO de este cuadro (curvatura, deriva, si se sostiene con la
    // palanca, el corrimiento del carril a la profundidad de siembra), que es lo unico que
    // permite afirmar desde afuera que el trazado esta rigiendo. `__zzset(spec)` inyecta un
    // trazado al run EN CURSO y devuelve los errores del validador — la misma funcion que corre
    // el unit test; `__zzset(null)` devuelve el mando a la mision. Y `__zzbend(z)` es el numero
    // con el que el fixture compara EL DIBUJO contra el nucleo: si la pantalla y la tabla no
    // coinciden, el item esta mintiendo en algun lado.
    if (typeof window !== 'undefined') {
      window.__zzdbg = () => JSON.stringify(zigzag.dbg());
      window.__zzset = z => JSON.stringify(zigzag.setZigzagProbe(z));
      window.__zzbend = z => zigzagCore.bendW(+z);
      // CUANTO SE METE LA TIERRA a esa profundidad y de ese lado. Es la sonda del callejon: sin
      // ella, "hay puntas" solo se puede comprobar mirando una captura.
      window.__zzentra = (z, lado) => zigzagCore.paredEntra(+z, +lado);
      // ALTURA de la ladera ahi. Es la sonda que contesta "¿hay callejon en este punto?", que NO
      // es lo mismo que "¿hay una punta?": las puntas son intermitentes por diseño, asi que
      // medirlas en una ventana corta es tirar una moneda. La ladera, en cambio, esta o no esta.
      window.__zzalto = (z, lado) => zigzagCore.paredH(+z, +lado);
      // LA CARA de la ladera a esa altura, y ¿TAPA la ladera este punto? El segundo es el que
      // importa: la oclusion de los antiaereos de la loma no se puede comprobar mirando una
      // captura —hay que saber si el motor cree que se ve o no—. El OJO se puede pasar aparte
      // para poder preguntar "¿y desde arriba?" sin tener que trepar el avion hasta ahi.
      // LA BARRERA que viene: donde esta, de que tipo y entre que alturas. Sin esto, "hay una
      // barrera y se pasa por abajo" solo se puede comprobar mirando una captura y creyendo.
      window.__zzbarr = () => {
        const b = zigzagCore.barreraCerca(run.dist + 4, 1200);
        return b ? JSON.stringify({ tipo: b.tipo, idx: b.idx, cz: +(b.z0 - run.dist).toFixed(0),
          y0: +b.y0.toFixed(1), y1: +b.y1.toFixed(1) }) : '';
      };
      // ...y la de una profundidad de MUNDO cualquiera, para poder censar el callejon entero sin
      // volarlo: son kilometros, y a 150 m/s mirarlos de a uno es media hora de fixture.
      window.__zzbarrAt = (wz) => {
        const b = zigzagCore.barreraDe(+wz);
        return b ? JSON.stringify({ tipo: b.tipo, y0: +b.y0.toFixed(1), y1: +b.y1.toFixed(1) }) : '';
      };
      window.__zzcara = (z, lado, y) => zigzagCore.paredCara(+z, +lado, +y);
      // CUANTO LO RECORTA EL CERRO: 0 se ve entero, 1 asoma cortado, 2 no se ve nada. El OJO y la
      // distancia volada se pueden pisar (`ey`, `dv`) para poder preguntar "¿y desde arriba de las
      // crestas?" o barrer el callejon entero sin tener que volarlo — sin eso, la unica forma de
      // comprobar esto es mirar una captura y creerle.
      window.__zzcorte = (x, gy, alto, z, ey, dv) => {
        const c = techoLadera(+x, +z, undefined, ey === undefined ? undefined : +ey,
          dv === undefined ? undefined : +dv);
        if (c === null) return 0;
        const k = F / +z, base = HOR + ((ey === undefined ? cam.y : +ey) - +gy) * k;
        return c >= base ? 0 : c <= base - +alto * k ? 2 : 1;
      };
      // CENSO DE LOS ANTIAEREOS DE LA LADERA (Z5): cuantos hay arriba y cuantos abajo. Sin esto,
      // "estan en las lomas" solo se puede comprobar mirando una captura y creyendo.
      window.__zzaa = (detalle) => {
        let arriba = 0, agua = 0;
        const lista = [];
        for (const o of obstacles) {
          if (o.done || (o.type !== 'aa' && o.type !== 'aatruck')) continue;
          if (!o.enLadera) { agua++; continue; }
          arriba++;
          if (detalle) lista.push({
            x: +o.x.toFixed(1), gy: +(o.gy || 0).toFixed(1), z: +o.z.toFixed(0),
            // el alto del CERRO donde esta parado, y si el motor lo da por tapado
            h: +zigzagCore.paredH(run.dist + o.z, o.x >= 0 ? 1 : -1).toFixed(1),
            corte: window.__zzcorte(o.x, o.gy || 0, o.h || 3, o.z),
          });
        }
        return JSON.stringify(detalle ? lista : { arriba, agua });
      };
      // CENSO: cuantos obstaculos vivos quedaron DENTRO de la ladera. Tiene que ser 0 siempre —
      // un obstaculo enterrado en la roca es invisible y mata, la peor combinacion que hay.
      window.__zzobs = (detalle) => {
        // los de la LADERA no cuentan: estan PARADOS ARRIBA del cerro, no enterrados adentro.
        const malos = obstacles.filter(o =>
          !o.done && o.z > 0 && !o.enLadera && zigzagCore.enPared(o.x, (o.y || 0) + 0.5, run.dist + o.z, 0, 1));
        if (!detalle) return malos.length;
        return JSON.stringify(malos.map(o => ({ t: o.type, x: +o.x.toFixed(1), z: +o.z.toFixed(0), mv: !!(o.vx || o.mvA || o.home) })));
      };
    }
    // ---------- SONDAS DE LAS CHARLAS EN VUELO (SPEC_CHARLAS_VUELO §4) — QUITAR al cerrar ----------
    // `__cvdbg()` contesta LA FASE y los tres gates RESUELTOS (sembrar / avance / hablando), mas
    // la linea que se esta diciendo. Los gates van resueltos y no como estado interno por la
    // misma razon que en `__trdbg`: lo que hay que poder afirmar desde afuera es lo que los otros
    // modulos van a LEER este cuadro, no lo que este modulo cree.
    //
    // `__cvarm(id)` arma una charla a mano. El §4 solo pedia `?charla=`, pero esa sonda dispara
    // UNA vez por carga de pagina y las dos mitades del RF-06 —cortar y volver a disparar— piden
    // armarla dos veces en la misma corrida. Anotado como divergencia en el §7 del spec.
    if (typeof window !== 'undefined') {
      window.__cvdbg = () => JSON.stringify({
        ...charla.dbg(),
        // LA LINEA, leida del store del motor: es lo que prueba que la charla esta usando el
        // motor de siempre y no una copia.
        li: dlg.li, typed: dlg.typed, auto: dlg.auto,
        txt: dialogue.txtOf(dialogue.line()),
        // el corredor, tal como lo ve el drenaje
        obst: obstacles.length, sold: soldiers.length, msl: missiles.length,
        // LOS DOS ODOMETROS, porque el RF-02 congela los dos y hasta ahora solo se podia mirar uno.
        // `fuelDist` es el que decide cuando nace un bidon: si corriera hablando, aparece uno
        // apenas termina la charla pagado con metros que el jugador no volo (§7 divergencia 10).
        dist: Math.round(run.dist), fuelDist: Math.round(run.fuelDist), fuel: +run.fuel.toFixed(2),
      });
      window.__cvarm = id => JSON.stringify({ ok: !!SCENES[id] && charla.armar(id), fase: charla.faseDe() });
      window.__cvcut = () => JSON.stringify({ cortada: charla.cortar(), fase: charla.faseDe() });
    }
    // LA CAMPAÑA LISTADA, para que el fixture del selector (S3) la recorra sin tener su propia
    // copia de las misiones: agregar una la mete en la red de regresion sola. Es la misma idea
    // que `__prb()` sin argumentos con el catalogo de PRUEBAS.
    if (typeof window !== 'undefined') window.__misiones = () => JSON.stringify(
      MISSIONS.map(m => ({ id: m.id, name: m.name, climax: climaxOf(m),
        // hasta donde llega la VUELTA (0 = no tiene): el fixture la vuela entera antes del recuento
        vuelta: m.fases && m.fases[m.fases.length - 1].hasta > 1 ? m.fases[m.fases.length - 1].hasta : 0 })));
    // MODO PRUEBAS (COMO_PROBAR §4): elegir un momento POR ID, que es como lo va a recorrer el
    // guardian del catalogo (PR4). Es la misma puerta que aprieta el jugador —prbConfirm—, no un
    // atajo: si el menu se rompe, la sonda se rompe con el.
    // SONDA del radar propio (15/10): el store y lo que resolveria el orquestador
    // sonda: LAS ZONAS DEL NEPTUNE (r6) — cual es la de la mancha, el estado de cada una, si se hallo
    if (typeof window !== 'undefined') window.__zonasdbg = () => JSON.stringify(zonasM && { blanco: zonasM.blanco, hallada: zonasM.hallada, irT: +zonasM.irT.toFixed(1),
      lista: zonasM.lista.map(z => [+z.f0.toFixed(2), +z.f1.toFixed(2), z.estado, z.barrido]), f: +zonaF().toFixed(3), reg: !!zonasM.reg, mar: islas.enMar(), busq: window.__busqueda && window.__busqueda() });
    if (typeof window !== 'undefined') window.__rpset = o => { Object.assign(radarP, o || {}); return window.__rpdbg(); };
    if (typeof window !== 'undefined') window.__rpdbg = () => JSON.stringify({ tiene: radarP.tiene, on: radarP.on,
      carga: +radarP.carga.toFixed(2), ve: radarP.ve, marca: +radarP.marcaT.toFixed(1), aereo: +radarP.aereoT.toFixed(1), buques: +radarP.buquesT.toFixed(1), ondas: radarP.ondas.length,
      alt: +plane.y.toFixed(1), km: rutaSys.hay() ? Math.round(rutaSys.alBlanco()) : null, det: +run.detection.toFixed(2), st: S.state, avion: PLANES[selPlane].key });
    if (typeof window !== 'undefined') window.__prb = id => {
      if (id === undefined) return JSON.stringify(prbRows().filter(r => r.id && !r.back).map(r => r.id));
      const i = prbRows().findIndex(r => r.id === id);
      if (i < 0) return null;
      if (S.state !== 'pruebas') { prbSel = prbFirstSel(); setState('pruebas'); }
      prbSel = i; prbConfirm();
      return JSON.stringify({ id, state: S.state, test: S.test });
    };
    // CINEMATICAS: la misma sonda para la puerta hermana. Sin argumento, la lista de ids; con uno,
    // la reproduce por la MISMA puerta que aprieta el jugador (cinConfirm), no por un atajo.
    if (typeof window !== 'undefined') window.__cine = id => {
      if (id === undefined) return JSON.stringify(cinRows().filter(r => r.id && !r.back).map(r => r.id));
      const i = cinRows().findIndex(r => r.id === id);
      if (i < 0) return null;
      if (S.state !== 'cines') { cinSel = 0; setState('cines'); }
      cinSel = i; cinConfirm();
      return JSON.stringify({ id, state: S.state, test: S.test, volver: testBack });
    };
    // __cfgset / __cfgget: una perilla de OPCIONES desde afuera. Existe para poder COMPARAR dos
    // presentaciones de lo mismo en la misma escena — cambiarla a mano obliga a salir del vuelo,
    // y al volver ya no es la misma corrida. QUITAR con el resto.
    // aplica el tema despues de escribir: `sky` y `water` son una ELECCION, y la paleta viva sale
    // de resolverla (render/theme.js). Sin esto, __cfgset('sky','storm') dejaba el cielo del menu
    // pisado pero el mundo pintado con la paleta anterior — media comparacion.
    if (typeof window !== 'undefined') window.__cfgset = (k, v) => { cfg[k] = v; applyCfg(); return String(cfg[k]); };
    // LA FILA DE PILOTOS (sonda del CAMBIO DE PILOTO, 26/9): quien vuela, el orden, las fichas de los
    // que esperan atras y el reloj del cambio. `__cambiar()` aprieta la tecla sin pasar por el teclado
    // (la sonda no puede sostener un keydown en el mismo cuadro que lo lee).
    if (typeof window !== 'undefined') window.__fila = () => JSON.stringify({
      manda: alMando(run), orden: run.orden, lives: run.lives,
      cd: +run.cambioCd.toFixed(2), fuel: +run.fuel.toFixed(1), integ: run.integ, msl: run.msl,
      gastoLider: +run.gastoLider.toFixed(1),
      flota: run.flota.map((f, i) => f ? { i, fuel: +f.fuel.toFixed(1), integ: f.integ, msl: f.msl } : null).filter(Boolean),
    });
    if (typeof window !== 'undefined') window.__cambiar = () => { pedirCambio(); return window.__fila(); };
    if (typeof window !== 'undefined') window.__cfgget = k => String(cfg[k]);
    // __logdbg: el HISTORIAL de la radio (lo que dibuja el PANEL), de lo mas viejo a lo mas nuevo.
    if (typeof window !== 'undefined') window.__logdbg = () => JSON.stringify(
      radioLog.map(e => ({ q: e.personaje, t: +e.t.toFixed(1), txt: e.txt.slice(0, 28) })));
    // __toastbanda: donde vive el toast y donde empieza el HUD. Es la sonda de LA REGLA — "el
    // dialogo no se superpone a la UI" no se puede afirmar mirando una captura, porque el toast
    // aparece y se va. QUITAR con el resto.
    if (typeof window !== 'undefined') window.__toastbanda = () => JSON.stringify(screens.toastBanda());
    // __radiodbg: LA CAJA DE RADIO tal como se ve ahora — quien habla, que dice, y donde estamos
    // parados del recorrido. Sin esto, "las charlas se recorren" solo se puede afirmar mirando
    // capturas de a una. QUITAR con el resto de las sondas.
    // __decir: dispara UNA linea de radio ya, sin esperar al tramo que la trae. Existe para medir
    // donde cuelga la voz (debajo de la cinta, con su ancho) en una captura: el toast aparece y se
    // va, y esperar al tramo de verdad son minutos de vuelo. QUITAR con el resto.
    // SONDA (5/12): el viento de costado — cuanto empuja, si el jugador lleva el avion, las lineas y las rafagas en pantalla
    if (typeof window !== 'undefined') window.__viento = () => JSON.stringify({ lado: +(run.vientoLado || 0).toFixed(2), manos: !!run.vientoManos, ...vientoAvionEstado(), gusts: gusts.length });
    if (typeof window !== 'undefined') window.__decir = raw => { decirLinea(String(raw)); return JSON.stringify(screens.toastBanda()); };
    if (typeof window !== 'undefined') window.__radiodbg = () => JSON.stringify({
      visible: radioVis(), personaje: radioBox.personaje, cara: radioBox.cara,
      txt: radioBox.wrap.join(' '), resta: +radioRest().toFixed(2),
      beat: radioBeat, total: charlasDe(curMission()).length, dist: run.dist | 0,
      frac: objectiveDist ? +(run.dist / objectiveDist).toFixed(3) : 0, radioMode: testRadio,
    });
    // MOTOR DE HISTORIA para el fixture del locker (SPEC_MODO_HISTORIA §6): lo que el jugador
    // tiene en pantalla ahora mismo. Los holds hay que poder MEDIRLOS desde afuera — a ojo, un
    // silencio de 3.6 s y uno de 4.0 s son indistinguibles, y esa diferencia es la actuacion.
    if (typeof window !== 'undefined') window.__sdbg = () => {
      const sc = dialogue.scene() || {}, ln = dialogue.line();
      return JSON.stringify({
        state: S.state, scene: sc.id || null, line: dlg.li, id: ln ? ln.id : null,
        titulo: sc.titulo || null, tipo: (ln && ln.tipo) || sc.tipo || null,
        personaje: ln ? ln.personaje : null, cara: ln ? ln.cara : null, hold: ln ? ln.hold : 0,
        txt: dialogue.txtOf(ln), len: dialogue.txtOf(ln).length,
        typed: dlg.typed, done: dlg.done, holdLeft: +dialogue.holdLeft().toFixed(3),
        canAdvance: dialogue.canAdvance(), seqT: +dlg.seqT.toFixed(2),
        // silencio ya consumido: sin esto no se puede saber si un holdLeft de 3.89 s es el motor
        // pidiendo de menos o la sonda llegando 0.11 s tarde
        sinceDone: dlg.done ? +(dlg.t - dlg.tDone).toFixed(3) : 0,
      });
    };
    // __mvok: QUE PIRUETAS SALDRIAN AHORA MISMO. Le pregunta a `moveAllowed` con el MISMO estado
    // que le pasa el dispatcher (ver mvOk), y no a una copia de la regla: si mañana el gate suma
    // una condicion, esta sonda la contesta sola. Es la unica forma de medir el "real real" del
    // selector — que la libreta de la mision este puesta se ve en `pichon`, pero que ADEMAS
    // gatee de verdad solo se sabe preguntando por acá. QUITAR con el resto de las sondas.
    if (typeof window !== 'undefined') window.__mvok = () => {
      const st = { campaign: conLibreta(), owned: pichon, off: cfg.movesOff };
      const si = [], no = [];
      for (const u of UPGRADES) (moveAllowed(u.id, st) ? si : no).push(u.id);
      return JSON.stringify({ modo: gameMode, test: S.test, libreta: conLibreta(), si, no });
    };
    // estado del BANCO DEL PICHON para las sondas (oferta, cursor y lo ya aprendido) y el de
    // MEJORAS DEL PICHON, que es donde eso mismo se prende y se apaga. Van juntos porque la
    // pregunta que se le hace desde afuera es una sola: que piruetas VAN A SALIR.
    // LA CAMPAÑA A PEDIDO (QUITAR). `__campana(n)` arranca la campaña de verdad —gameMode
    // 'campaign', banco vacio, sin S.test— y salta a la mision `n`. Es lo unico que permite ver EL
    // RITMO DEL BANCO sin volar doce misiones: cuando se abre, con cuantas cartas y cuando no se
    // abre. `__mision` no sirve para esto — entra por la puerta de HERRAMIENTAS, que a proposito
    // NO pasa por el banco (el epilogo vuelve al catalogo).
    if (typeof window !== 'undefined') window.__campana = n => {
      startCampaign();
      const i = Math.max(0, Math.min((n | 0), MISSIONS.length - 1));
      if (i > 0) { pichon = loadoutAt(i); loadLevel(i); reset(); setRunObjective(); setState(enterMission()); }
      return JSON.stringify({ modo: gameMode, level: curLevel, pichon: pichon.slice(), test: S.test });
    };
    // Y EL EPILOGO A PEDIDO: cierra la mision como si la hubieras terminado, que es el unico
    // camino por el que el banco se abre.
    if (typeof window !== 'undefined') window.__finMision = () => {
      // ENTRA POR LA MISMA PUERTA QUE EL JUEGO. Antes esta sonda repetia a mano la cadena de
      // posmision, y cuando la cadena cambio (G-09: el banco pasa a ir ANTES del epilogo) la sonda
      // siguio contando la version vieja. Una sonda que no usa el camino real deja de ser sonda.
      trasResultados();
      return JSON.stringify({ state: S.state, level: curLevel, ofrece: upgOffer.length,
        offer: upgOffer.map(u => u.id), pichon: pichon.slice() });
    };

    // SONDAS DEL BANCO SUELTO: fijar el puntaje y leer la libreta, lo que se debe y lo que se ofrece
    if (typeof window !== 'undefined') {
      window.__puntos = n => { run.score = +n; return run.score; };
      // las fallas: fijar las del avion que vuela (o del numeral n) y leer la escuadrilla
      window.__fallas = (f, n) => { if (!run.fallasFlota) run.fallasFlota = []; run.fallasFlota[n === undefined ? alMando(run) : n] = f || {};
        return JSON.stringify({ flota: run.fallasFlota, base: run.enBase, lives: run.lives, orden: run.orden, manda: alMando(run), falCanon: run.falCanon }); };
      // LA ALERTA DE LA ESCUADRILLA CON FALLAS a mano: el cartel y el golpe sobre los numerales `ns` (sin mandarlos al taller)
      window.__golpeFalla = (ns = [1, 2], sq) => { if (sq) { run.squad = sq; run.lives = sq; run.orden = [...Array(sq).keys()]; }   // (sq: arma una escuadrilla de sq, para verlo donde no la hay)
        cartel(T('base_despegue'), '#e0a83a', null, { ico: 'engranaje' });
        run.fallasAlerta = ns.map((n, k) => ({ n, t: run.t + FALLA_ALERTA.ANTES + k * FALLA_ALERTA.PASO, son: false })); return ns.length; };
      window.__esquirla = () => { run.esquirlas = (run.esquirlas || 0) + 1; return run.esquirlas; };
      window.__banco = () => JSON.stringify({ state: S.state, pend: bancoPend, prox: bancoProx, pichon: pichon.slice(),
        offer: bancoOffer ? bancoOffer.cartas.map(c => c.id) : null, rota: bancoOffer && bancoOffer.rota ? bancoOffer.rota.id : null,
        msl: run.msl, mslMax: run.mslMax, carga: cfg.carga, metralla: run.metralla, chafitas: run.chapitas, sinCanon: run.sinCanon, lives: run.lives });
      // poner un obstaculo quieto delante (para mirar como se ve: las luces de noche, render/luces_enemigos.js)
      // (6/12) `extra` se suma al obstaculo (h, linea, fin, lineaId…); `prevUltimo` lo cuelga del ultimo del mismo tipo (`prev`)
      window.__ponerObs = (type, x, y, z, extra) => {
        const o = { type, x: +x, y: +y, z: +z, hp: 999, hpMax: 999, gy: 0, h: 3, ph: 0, done: false, quieto: true, ...(extra || {}) };
        if (o.prevUltimo) { o.prev = obstacles.filter(b => b.type === type && !b.done).pop() || null; delete o.prevUltimo; }
        obstacles.push(o); return obstacles.length; };
      // abrir el banco YA (para mirarlo): con `ids` se fuerza la oferta, y `rotaId` agrega esa como rota
      window.__bancoAbrir = (ids, rotaId) => {
        abrirBanco();
        if (bancoOffer && ids) bancoOffer.cartas = ids.map(id => CARTAS_SUELTAS.find(x => x.id === id)).filter(Boolean);
        if (bancoOffer && rotaId) { const c = CARTAS_SUELTAS.find(x => x.id === rotaId); bancoOffer.rota = c && { ...c, motivo: c.rota || T('bancoNoLleva') }; }
        return window.__banco();
      };
      // EL ALBUM (22/11): abrirlo ya, en la figurita `i` (para mirarlo)
      window.__album = (i, cat) => { if (cat != null) albumCatI = cat | 0; albumSel = Math.max(0, Math.min(albumLista().length - 1, i | 0)); setState('album'); return albumSel; };
      window.__albumDar = id => albumDescubrir(id);
      window.__bancoElegir = i => { bancoSel = i | 0; bancoT = 1; bancoConfirm(); return window.__banco(); };
      // dar una carta por id (como si se la hubiera elegido), para medir su efecto
      window.__bancoDar = id => { const c = CARTAS_SUELTAS.find(x => x.id === id); if (!c) return null; if (!c.uso) pichon.push(id); cartasRun.push(id); aplicarCarta(c);
        return JSON.stringify({ id, potencia: run.potencia, escudoK: run.escudoK, aguAncho: run.aguAncho, relevoK: run.relevoK, chafRecarga: run.chafRecarga,
          chafK: run.chafK, radarGratis: run.radarGratis, mslMax: run.mslMax, msl: run.msl, carga: cfg.carga, chapitas: run.chapitas, lives: run.lives,
          metralla: run.metralla, cinta: run.cinta, sinCanon: run.sinCanon, gratis: run.chanchaGratis, integ: run.integ, bomba: bombaDeLaMision() }); };
    }
    if (typeof window !== 'undefined') window.__udbg = () => JSON.stringify({
      state: S.state, level: curLevel, offer: upgOffer.map(u => u.id), sel: upgSel, pichon,
      mejSel, mejRows: mejRows().map(r => r.head ? '#' : r.label()),
      movesOff: Object.keys(cfg.movesOff),
    });
    // __fade (QUITAR): el reloj del FUNDIDO. El fundido corto del cruce al climax es un pedido
    // del autor ("si cambias de camara MINIMAMENTE fade in - out") y hasta ahora solo se podia
    // comprobar contando pixeles oscuros — que mide el fundido Y la escena de los dos lados a la
    // vez, y falla cuando el climax es mas brillante que el pasillo (medido: 64 → 83, el fundido
    // pintado y el test diciendo que no habia ninguno).
    if (typeof window !== 'undefined') window.__fade = () => +fadeT.toFixed(3);
    if (typeof window !== 'undefined') window.__wjump = (p, dev) => {
      if (dev !== undefined) cfg.devcam = !!dev;
      if (p !== undefined && objectiveDist > 0) {
        run.dist = Math.max(0, p * objectiveDist);
        // SALTAR ES SALTEAR: las lecciones que quedaron atras del salto no se dicen. Sin esto, saltar
        // al final de M1 disparaba nueve pausas seguidas esperando una tecla que la sonda no aprieta.
        const L = curMission() && curMission().lecciones;
        if (L) while (lecIdx < L.length && typeof L[lecIdx].en === 'number' && L[lecIdx].en <= p) lecIdx++;
        // …Y EL BANCO TAMPOCO COBRA LOS KM SALTEADOS (19/11): en los modos sueltos el banco se abre cada tantos km,
        // y saltar al 98 % lo abria en plena aproximacion — el smoke de la pasada quedaba en 'banco' en vez de entrar
        const km = kmPrevios + Math.max(0, run.dist) / 1000;
        while (km >= bancoProx) bancoProx += bancoKm();
      }
      return JSON.stringify({
        p: objectiveDist ? +(run.dist / objectiveDist).toFixed(3) : 0,
        dist: Math.round(run.dist), obj: Math.round(objectiveDist),
        obs: obstacles.filter(o => o.z > 3 && !o.decor).length,   // lo que queda ADELANTE
        y: +plane.y.toFixed(1), spd: run.spd | 0, vidas: run.lives,
        devcam: cfg.devcam, state: S.state,
      });
    };

    // ---------- SONDA DEL DESPIECE (QUITAR antes de publicar) ----------
    // PLAN_DESTRUCCION D0. Sin esto no hay forma de comparar cómo muere cada tipo: habría que
    // encontrar un depósito y un helo en la misma corrida, matarlos con la misma arma y acordarse
    // de cómo se vio el primero. `__romper('depot')` los pone uno al lado del otro.
    //
    // Devuelve la FOTO del escombro que acaba de nacer (cuántos, tamaños, colores, pieza especial)
    // — es lo que permite afirmar "cada tipo se despieza distinto" con números y no de memoria.
    if (typeof window !== 'undefined') window.__romper = (tipo, imp, d, variante, killer) => {
      forzarVariante(variante || null);   // v2: sin poder forzarla, "las 4 se ven distintas" depende del dado
      // QUIENES ESTABAN ANTES, POR IDENTIDAD Y NO POR INDICE. Esto decia `obstacles.length` y despues
      // `obstacles.slice(antes)`, y esa ventana MIENTE en cuanto entra a jugar el cap de pedazos:
      // `capParts()` saca a los mas viejos SPLICEANDOLOS del array, asi que todo se corre a la
      // izquierda y `slice(antes)` empieza tantos lugares mas adelante como pedazos se hayan
      // sacado — se pierde el pedazo 0, que es justo el que lleva LA FIRMA del tipo.
      //
      // No es teorico: se vio en el fixture de B5. Con el mundo vacio las ocho firmas salian bien y
      // con el mundo lleno seis de ocho aparecian como `null`. Y el error es viejo — venia
      // ensuciando en silencio TODAS las medidas de esta sonda (cuantos pedazos, tamaños, colores)
      // cada vez que una prueba corria con escombro encima, que es la mitad de las veces.
      const antes = new Set(obstacles);
      run.shake = 0; run.flash = 0;   // se mide LO QUE ESTA MUERTE produce, no lo que venia de antes
      // a la ALTURA A LA QUE VAS VOLANDO: plantarlo siempre a ras dejaba el destrozo fuera de
      // cuadro apenas el avion subia un poco, y lo que la sonda tiene que dejar ver es la muerte
      // `d` = a cuantos metros por delante del morro. Es el parametro de D3: la misma muerte a 12 m
      // y a 300 m tiene que dar numeros distintos, y sin poder elegir la distancia eso no se mide.
      const o = { type: tipo, x: plane.x + (Math.random() - 0.5) * 6, y: Math.max(1.5, plane.y), h: 3, z: PZ + (d || 42) };
      // D2: se llama a la MUERTE COMPLETA, no solo al despiece — es lo unico que permite comparar
      // el caracter de cada tipo (bola o no, chispazo, secundarias, columna de humo).
      morir(o, imp || { vz: run.spd * 0.5 }, 0, killer || 'canon');
      // SOLO los pedazos: explodeAt ademas empuja una bola de fuego ('airboom') al mismo array, y
      // contarla arruinaba las tres medidas (n, tamaños y colores) con un objeto que no es escombro
      const todos = obstacles.filter(c => !antes.has(c));
      const nuevos = todos.filter(c => c.type === 'chunk');
      return JSON.stringify({
        tipo, n: nuevos.length,
        colores: [...new Set(nuevos.map(c => c.c))],
        size: [+Math.min(...nuevos.map(c => c.size)).toFixed(2), +Math.max(...nuevos.map(c => c.size)).toFixed(2)],
        hot: nuevos.filter(c => c.hot).length,
        pieza: (nuevos.find(c => c.pieza) || {}).pieza || null,
        // B5: la firma DIBUJADA. `pieza` dice que prometio la receta; esto dice con que se dibuja
        // de verdad — hasta B5 la respuesta era siempre `null` y la firma caia al bulto a mano.
        firma: (nuevos.find(c => c.pieza) || {}).parte || null,
        // y el reparto de piezas horneadas entre TODOS los pedazos, para ver que no se repita
        partes: [...new Set(nuevos.map(c => c.parte).filter(Boolean))],
        // el CARACTER de la muerte (D2), leido de lo que realmente se creo — no de la receta:
        // asi la sonda no puede confirmar una intencion que el codigo no cumplio
        bola: (todos.find(c => c.type === 'airboom') || {}).scale || 0,
        sec: todos.filter(c => c.type === 'sec').length,
        humo: (todos.find(c => c.type === 'humo') || {}).humoMax || 0,
        espiral: nuevos.filter(c => c.espiral).length,
        // EL GOLPE (D3), medido en el instante: cuanto te sacudio y cuanto te encandilo ESTA muerte
        d: Math.round(o.z - PZ),
        shake: +run.shake.toFixed(2), flash: +run.flash.toFixed(2),
        onda: todos.filter(c => c.type === 'onda').length,
        vivos: obstacles.filter(c => c.type === 'chunk').length,
        // v2: QUE VARIANTE salio y con que acta. Leido de lo que el selector realmente devolvio,
        // no de lo que se pidio — si se fuerza una que no existe, esto lo delata.
        variante: ULTIMA_VARIANTE, masa: recetaDe(tipo).masa || null,
        variantes: variantesDe(tipo),
        // LO QUE HACE LEGIBLE A UNA VARIANTE (§1): cuantos PEDAZOS GRANDES quedan y que hacen.
        // Es la unica medida que corresponde con lo que se ve en blanco y negro — el color no
        // aparece aca a proposito, porque una variante que solo cambia de color no existe.
        grandes: nuevos.filter(c => c.size > 1.5).length,
        mayor: +Math.max(...nuevos.map(c => c.size)).toFixed(2),
        moribundo: nuevos.filter(c => c.moribundo).length,
        paraca: nuevos.filter(c => c.paraca).length,
        vidaMax: Math.max(0, ...nuevos.map(c => c.vida || 0)),
        // EL RESTO (B1): que carcasa quedo en el lugar, y con que pose. `null` es una respuesta
        // valida — lo que se desintegra no deja nada, y la sonda tiene que poder decirlo.
        resto: (todos.find(c => c.type === 'resto') || {}).hoja || null,
      });
    };

    // ---------- LOS RESTOS EN FILA (QUITAR) ----------
    // PLAN_HORNEADO B1. La regla del pasillo dice que lo que queda atras tuyo es la historia de tu
    // corrida — pero eso no se puede afirmar rompiendo una cosa, mirando, rompiendo otra y
    // acordandose. `__restosTodos()` planta LA FILA ENTERA de carcasas delante tuyo, una al lado
    // de la otra y a la misma distancia, que es la unica forma de ver si diez naufragios distintos
    // se distinguen entre si de un vistazo.
    //
    // OJO CON EL NOMBRE: `__romperTodas` ya existe y es OTRA COSA — pone en fila las VARIANTES DE
    // MUERTE de un tipo (v2 V0). Esta pone en fila los RESTOS de todos los tipos. Se llamo igual
    // por un rato y la segunda pisaba a la primera sin que nada avisara; el fixture lo agarro.
    //
    // Mata de verdad (pasa por `morir()`), asi que lo que aparece es exactamente lo que aparece
    // jugando: si un resto no sale aca, tampoco sale en la mision.
    if (typeof window !== 'undefined') window.__restosTodos = (d) => {
      const tipos = Object.keys(DESPIECE).filter(t => DESPIECE[t].resto);
      const dist = d || 60, paso = 9;
      const x0 = plane.x - (tipos.length - 1) * paso / 2;
      const puestos = [];
      tipos.forEach((tipo, i) => {
        const o = { type: tipo, x: x0 + i * paso, y: 1.5, h: 3, z: PZ + dist };
        morir(o, { vz: 20 }, 0, 'canon');
        const r = obstacles.filter(c => c.type === 'resto').pop();
        puestos.push({ tipo, resto: r ? r.hoja : null, x: Math.round(o.x) });
      });
      // Y EL CONTRA-EJEMPLO en la misma foto: los tipos que NO dejan resto. Que la lista de abajo
      // no este vacia es parte de lo que hay que ver — una carcasa para todo seria tan falso como
      // ninguna. Un avion que revienta en el aire no deja nada en el suelo.
      const sin = Object.keys(DESPIECE).filter(t => !DESPIECE[t].resto);
      return JSON.stringify({ d: dist, n: puestos.length, puestos, sinResto: sin });
    };

    // QUE HAY EN EL PASILLO AHORA MISMO (QUITAR). La diferencia que trae B1 es que la carcasa dura
    // mas que el humo, y eso solo se puede afirmar contando las dos cosas DESPUES de que pase el
    // tiempo. `conHp` es la otra mitad: un resto con vida seria un obstaculo, y romper cosas te
    // iria cerrando el pasillo — el castigo al reves.
    // EL BUQUE DEL PASILLO, A PEDIDO (QUITAR). PLAN_HORNEADO B2: el criterio es que las tres clases
    // se distingan, y eso no se puede afirmar volando tres misiones distintas y acordandose de como
    // se veia la primera. Cambia el buque objetivo sin recargar; el pasillo sigue igual.
    if (typeof window !== 'undefined') window.__buqueSet = nombre => {
      if (nombre) {
        objectiveShip = nombre; pulso.setShip(nombre);
        // …Y EL DE LA SUELTA (4/10): el catalogo de BUQUES ahora bombardea en la ida y vuelta, y el
        // casco del pasillo toma su clase AL ARRANCAR la mision — sin esto se veia siempre el mismo.
        // Se muta el objeto de core/blanco.js (nunca se reasigna: lint:state).
        const clase = SHIP_CLASS[nombre];
        if (runClimax() === 'suelta' && blanco.on) { blanco.nombre = nombre; if (clase) blanco.clase = clase; blancoSys.rearmar(nombre); }
      }
      return JSON.stringify({ buque: objectiveShip, clase: SHIP_CLASS[objectiveShip] || null,
        dist: Math.round(objectiveDist), p: +(run.dist / Math.max(1, objectiveDist)).toFixed(3) });
    };

    if (typeof window !== 'undefined') window.__restos = () => JSON.stringify({
      restos: obstacles.filter(c => c.type === 'resto').length,
      humos: obstacles.filter(c => c.type === 'humo').length,
      conHp: obstacles.filter(c => c.type === 'resto' && c.hp !== undefined).length,
      hojas: [...new Set(obstacles.filter(c => c.type === 'resto').map(c => c.hoja))],
      t: +run.t.toFixed(1),
    });

    // ---------- LAS VARIANTES EN FILA (QUITAR) ----------
    // PLAN_DESTRUCCION_V2 V0. La regla del §1 es que dos variantes tienen que distinguirse en una
    // captura EN BLANCO Y NEGRO. Eso no se puede afirmar matando una, mirando, matando otra y
    // acordandose: hay que verlas AL MISMO TIEMPO y con el mismo reloj. Esto las pone en fila.
    //
    // Todas nacen a la misma altura, a la misma distancia y en el mismo cuadro: lo unico que
    // cambia entre ellas es la variante, que es justo lo que se quiere comparar.
    // Cuantos "se van muriendo" hay en el aire (QUITAR). El cap de §6.2 es una afirmacion sobre el
    // MUNDO, no sobre una muerte: hay que poder contarlos despues de pedir varias.
    // QUITAR — dispara una PIRUETA a mano. Se tiran con COMBOS de gestos, asi que desde un
    // fixture no hay forma de pedir una sin reproducir el combo entero: sin esto, "la estela sale
    // en la maniobra" no se puede afirmar con un numero.
    if (typeof window !== 'undefined') window.__mv = (id, dir, tgt) => {
      // 'tonel' entra por SU accion (startRoll) y no por startMove directo: la accion es la que
      // toca su firma sonora. De ahi para adentro es una pirueta como las otras — mismo reloj,
      // mismo catalogo—, y es el caso que prueba que la estela acompaña la rotacion del sprite.
      if (id === 'tonel') { const okT = startRoll(dir || 1); return JSON.stringify({ pedido: 'tonel', ok: okT, mv: run.mv || null }); }
      const m = id || 'barrel';
      // EL ASCENSOR NECESITA UN TECHO. `climb`/`climbmax` trepan HASTA `run.mvTgt`, y el combo se
      // lo pasa (ver el dispatcher, mas arriba). Sin el la sonda las lanzaba con techo 0, o sea
      // convertia la maniobra que trepa en una picada al mar — y el fixture habria medido eso.
      // La sonda REPITE la eleccion del dispatcher en vez de inventar una: lo que se prueba tiene
      // que ser lo que se juega.
      const t = tgt !== undefined ? +tgt : m === 'climbmax' ? FLY_TOP : m === 'climb' ? RADAR_ALT : 0;
      const ok = moves.startMove(m, dir || 1, t);
      return JSON.stringify({ pedido: m, ok, tgt: t, mv: run.mv || null });
    };

    // QUITAR — LA MANIOBRA FILMADA: la misma pirueta, pero corrida por EL DIRECTOR sobre el vuelo
    // normal (bandas negras + mundo en camara lenta, ver la timeline `maniobra` en data/cines.js).
    // Es la tercera presentacion del menu MANIOBRAS. Las ligaduras se atan aca porque son lo unico
    // que la timeline no puede saber: cual pirueta y cuanto dura.
    if (typeof window !== 'undefined') window.__mvfilm = (id, dir) => {
      const m = id || 'barrel';
      const M = MOVES[m];
      if (!M) return JSON.stringify({ error: 'no existe la maniobra ' + m });
      // la duracion va convertida a segundos de PARED: la maniobra corre con el reloj del MUNDO,
      // que esta escena pone en camara lenta (ver MV_FILM en data/cines.js).
      const dur = M.dur / MV_FILM.LENTO;
      const ok = cine.start('maniobra', { mv: m, dir: dir === undefined ? 1 : +dir, dur });
      return JSON.stringify({ mv: m, dur: +dur.toFixed(2), ok });
    };

    // QUITAR — EL TEATRO AEREO FILMADO (PLAN_TEATRO_AEREO TA3): la misma escena que `__teatro`,
    // pero montada por EL DIRECTOR desde una timeline (`teatro` en data/cines.js). Es la prueba de
    // que la coreografia es DATO: el beat dice `teatro: {...}` y nadie escribe una linea de logica.
    // Las ligaduras se atan aca porque son lo unico que la timeline no puede saber.
    if (typeof window !== 'undefined') window.__teatrofilm = (id, derriba) => {
      const m = id || 'barrel';
      const M = MOVES[m];
      if (!M) return JSON.stringify({ error: 'no existe la maniobra ' + m });
      // la duracion en segundos de PARED, y con el tiempo que la escena necesita ademas de la
      // figura: el Fiel entra, la vuela, sale y contesta. Con la duracion pelada las bandas se
      // levantaban cuando el blanco todavia no habia terminado de caer.
      wingmv.limpiar(); teatro.limpiar();      // arranca de cero, igual que `__teatro`
      const dur = (WINGMV.ENTRA_ATRAS + M.dur + WINGMV.SALE) / MV_FILM.LENTO;
      const ok = cine.start('teatro', { mv: m, derriba: derriba === undefined ? 1 : +derriba, dur });
      return JSON.stringify({ mv: m, dur: +dur.toFixed(2), ok });
    };

    // QUITAR — la estela de punta de ala: con que fuerza sale y cuantas muestras vivas tiene.
    if (typeof window !== 'undefined') window.__auradbg = () =>
      JSON.stringify({ ...AURA_DBG, cielo: cfg.sky, ras: rasante.active() });
    if (typeof window !== 'undefined') window.__blurdbg = () =>
      JSON.stringify({ ...BLUR_DBG, on: cfg.desenfoque, boost: !!run.boost, mom: tempo.active(), ras: rasante.active() });
    if (typeof window !== 'undefined') window.__tipdbg = () =>
      JSON.stringify({ ...TIP_DBG, bank: +plane.bank.toFixed(2),
        mv: run.mv || null, roll: +(run.mvRoll || 0).toFixed(2), boost: !!run.boost,
        cx: Math.round(proj(plane.x, plane.y, PZ).x), cy: Math.round(proj(plane.x, plane.y, PZ).y) });

    if (typeof window !== 'undefined') window.__moribundos = () =>
      JSON.stringify({ n: obstacles.filter(c => c.moribundo).length, tope: MORIBUNDO_MAX });

    if (typeof window !== 'undefined') window.__romperTodas = (tipo, d) => {
      const ids = variantesDe(tipo);
      if (!ids.length) return JSON.stringify({ tipo, error: 'el tipo no declara variantes' });
      const dist = d || 70;
      const y0 = Math.max(6, plane.y);
      const paso = ids.length > 1 ? 54 / (ids.length - 1) : 0;
      const fila = ids.map((id, i) => {
        const x = ids.length > 1 ? -27 + i * paso : 0;
        forzarVariante(id);
        const o = { type: tipo, x, y: y0, h: 3, z: PZ + dist, ph: i * 1.7 };
        morir(o, { vz: 30 }, 0, 'canon');
        return { id, x: +x.toFixed(1), salio: ULTIMA_VARIANTE };
      });
      forzarVariante(null);
      return JSON.stringify({ tipo, dist, y: +y0.toFixed(1), n: ids.length, fila,
        vivos: obstacles.filter(c => c.type === 'chunk').length });
    };

    // EMBESTIR A PEDIDO (QUITAR). D1 se trata de lo que pasa al CHOCAR, y esperar a que la corrida
    // ponga un depósito justo en tu carril no es una prueba: es suerte. Esto planta el objeto
    // delante del morro y deja que la colisión de siempre lo resuelva — no simula nada, el choque
    // que ocurre es el real.
    // `h` por defecto 7: por encima de SOFT_H (4.8), que es el umbral que separa lo que DERRIBA de
    // lo que solo golpea. Con una carpa de 3 m el avion la arrasa y sigue — que es lo correcto,
    // pero no es el choque que D1 tiene que probar.
    if (typeof window !== 'undefined') window.__chocar = (tipo, h) => {
      // el objeto se estira hasta la altura a la que venis volando en vez de bajarte a vos: forzar
      // el avion a ras lo mataba contra el suelo ANTES de llegar al blanco, y el choque que se
      // queria medir no llegaba a pasar
      const alto = h || Math.max(7, plane.y * 2 + 3);
      // `bvx` y `ph` van SI O NO: la bandada deriva con `o.x += o.bvx * dt` (collision.js) y sin
      // el campo la x se volvia NaN en el primer cuadro, asi que el choque con 'birds' no podia
      // pasar NUNCA y la sonda mentia en silencio. `ph` es la fase del aleteo, que dibuja el render.
      obstacles.push({ type: tipo, x: plane.x, y: 0, h: alto, z: PZ + 8, xa: plane.x, bvx: 0, ph: 0 });
      return JSON.stringify({ ok: true, tipo, h: alto, z: PZ + 8, spd: run.spd | 0 });
    };

    // LA CADENA A PEDIDO (QUITAR). D4 se trata de lo que le pasa a los VECINOS, y esperar a que la
    // corrida ponga un depósito con dos carpas al lado no es una prueba. Esto arma la escena —
    // depósito en el medio, dos carpas a tiro — y le prende fuego al del medio: lo que se propaga
    // después es la cadena de verdad, no una simulación.
    if (typeof window !== 'undefined') window.__cadena = (r) => {
      const rad = r || 10, z = PZ + 60, x = plane.x;
      const dep = { type: 'depot', x, y: 0, h: 7, z, hp: 3, xa: x };
      obstacles.push(dep);
      obstacles.push({ type: 'tent', x: x - rad, y: 0, h: 3, z, hp: 1, xa: x - rad });
      obstacles.push({ type: 'tent', x: x + rad, y: 0, h: 3, z: z + 4, hp: 1, xa: x + rad });
      MUERTES.length = 0;
      morir(dep, { vz: 0 });
      dep.z = -99; dep.done = true;
      return JSON.stringify({ ok: true, rad, z });
    };
    // CENSO DE PARTICULAS para el presupuesto de D5 (QUITAR).
    // EL COLCHON, MEDIDO DESDE EL RUN (QUITAR). `__rsdbg` es del modulo y no ve el mundo; el
    // reloj de roce vive en `run` y es la mitad del RF-02 que hay que poder afirmar: "el agua
    // plana no castiga" se prueba mirando que `scrapeT` NO CREZCA, no que el avion siga vivo —
    // seguir vivo tambien pasa si el margen alcanzo justo.
    if (typeof window !== 'undefined') window.__rsroce = () => JSON.stringify({
      scrapeT: +run.scrapeT.toFixed(3), vib: +run.scrapeVib.toFixed(2),
      y: +plane.y.toFixed(2), vy: +plane.vy.toFixed(2), alt: +plane.y.toFixed(2),
      // EL PUNTAJE, para el RF-07: "una corrida con poder no supera a una igual de habil sin el".
      // Se mide comparando puntos por segundo A LA MISMA ALTURA con y sin poder — el x10 lo da la
      // altura, no el poder, asi que los dos numeros tienen que dar iguales.
      score: Math.round(run.score), mult: run.multShow,
      // EL MULTIPLICADOR CRUDO, el que sale SOLO de la altura. `multShow` le suma el bonus de
      // la racha rasante, que crece sola con los segundos y por lo tanto DERIVA entre dos
      // mediciones seguidas: comparar puntaje con y sin poder usando `multShow` mide la racha,
      // no el poder. Este es el numero del RF-07.
      multRaw: run.mult, racha: +run.streak.toFixed(1), ras: run.rasLevel,
    });

    if (typeof window !== 'undefined') window.__pdbg2 = () => JSON.stringify({
      parts: parts.length, obs: obstacles.length,
      chunks: obstacles.filter(o => o.type === 'chunk').length,
      humo: obstacles.filter(o => o.type === 'humo').length,
      sec: obstacles.filter(o => o.type === 'sec').length,
    });
    // bitácora de muertes: quién murió, cuándo y en qué salto de la cadena. Es la única forma de
    // afirmar "cadena de 3 con retardos legibles" — a ojo, tres explosiones en medio segundo son
    // una sola explosión con ruido.
    if (typeof window !== 'undefined') window.__muertes = () => JSON.stringify(MUERTES);

    // LO TRANSONICO A PEDIDO (QUITAR). Llegar a Mach 1,4 volando lleva diez segundos de turbo
    // sostenido y cinco escalones de afterburner: para COMPARAR el efecto a dos velocidades hay que
    // poder plantarse en cada una. `__mset(spd, bank)` fija las dos cosas cuadro a cuadro (si no,
    // speedTarget se la lleva de vuelta al cuadro siguiente); `__mset(0)` la suelta.
    if (typeof window !== 'undefined') window.__mset = (spd, bank, boost) => {
      machHold = spd ? { spd, bank: bank || 0, boost: !!boost } : null;
      return JSON.stringify({ hold: machHold });
    };
    // EL AVION QUIETO EN EL AIRE (QUITAR). Sin gas el avion cae, y cae rapido: cualquier prueba que
    // necesite MIRAR el pasillo unos segundos —los restos de B1 tardan 4 s en salir de abajo de su
    // propia bola de fuego— termina con "chocaste el terreno" en vez de con la foto. Va entre
    // update y draw por el mismo motivo que `__mset`: puesto antes, la fisica se lo lleva por
    // delante en el mismo cuadro. `__nivel(null)` lo suelta.
    // LOS SISTEMAS DEL BUQUE (PLAN_DEFENSAS_BUQUE) — QUITAR al cerrar el plan. `__sis()` da el estado de cada
    // pieza; `__sis(i)` ademas pone el avion ENFRENTE de la pieza i (su x, y la altura clavada a la de la
    // pieza): es lo que deja medir "la rafaga la pasa a DAÑADO y despues a FUERA" sin pilotear a ojo.
    // LA MUSICA EN CAPAS (MUSICA_CAPAS.md) — QUITAR al cerrar la prueba: la intensidad, lo que suena y la foto
    if (typeof window !== 'undefined') window.__capas = () => JSON.stringify(Object.assign({ intens: +intens.toFixed(2), pista: capasPista },
      capas.snapshot(), { foto: fotoIntensidad() }));
    if (typeof window !== 'undefined') window.__sisset = (i, e) => blancoSys.sisForzar(i, e);
    if (typeof window !== 'undefined') window.__sis = i => {
      if (i !== undefined && blanco.sistemas[i]) {
        const c = cajaSistema(blanco.sistemas[i]);
        plane.x = c.x; altHold = Math.max(1, c.y);
      }
      return JSON.stringify({ z: Math.round(blanco.z), atiro: sistemasATiro(), escolta: blanco.escolta && blanco.escolta.nombre,
        sis: blanco.sistemas.map(x => ({ n: x.nombre, t: x.tipo, e: x.estado, d: +x.dano.toFixed(1), q: x.quien })) });
    };
    if (typeof window !== 'undefined') window.__nivel = y => {
      altHold = y === null || y === undefined ? null : Math.max(1, y);
      return JSON.stringify({ hold: altHold, y: +plane.y.toFixed(1) });
    };
    if (typeof window !== 'undefined') window.__mdbg = () => JSON.stringify({
      spd: Math.round(run.spd), kmh: Math.round(run.spd * 4.2),
      mach: +machNow(run.spd).toFixed(2),
      cono: +conoAmt(run.spd).toFixed(2),
      bank: +plane.bank.toFixed(2), boost: !!run.boost, tier: run.afterTier, state: S.state,
    });

    // CENSO DEL ESCOMBRO (QUITAR). Lo que el plan llama "los restos QUEDAN" y "el cap manda" son
    // dos afirmaciones sobre una población de pedazos: hay que poder contarla desde afuera.
    if (typeof window !== 'undefined') window.__chdbg = () => {
      const ch = obstacles.filter(o => o.type === 'chunk');
      return JSON.stringify({
        n: ch.length, max: CHUNKS_MAX,
        suelo: ch.filter(o => o.y <= 0.05).length,          // los que ya se posaron
        hot: ch.filter(o => o.hot).length,
        colores: [...new Set(ch.map(o => o.c))],            // de cuántas cosas distintas hay restos
        viejo: +Math.max(0, ...ch.map(o => o.chunkT)).toFixed(2),
        // la velocidad mas alta del escombro: es como se ve, desde afuera, que la onda EMPUJO
        vmax: +Math.max(0, ...ch.map(o => Math.hypot(o.vx, o.vz))).toFixed(1),
      });
    };

    // ---------- loop ----------
    let last = performance.now();
    const DT_TOPE = 0.1, DT_PASO = 1 / 30;   // (7/12: ver `raw` abajo)
    function frameCuerpo(now) {
      // (28/11, PLAN_OPTIMIZACION P2) las hojas del avion elegido, apenas se elige: en vuelo ya estan (una vez; despues no hace nada)
      cargarHojas(PLANES[selPlane]);
      // el telon del cordon: se arma al entrar al climax y se abre solo (raw: es cinematica, no
      // la toca la camara lenta del MOMENTUM)
      // EL PISO EN CERO NO ES ADORNO: `last` se siembra con performance.now() y el `now` del PRIMER
      // requestAnimationFrame es el instante en que ARRANCO ese cuadro, que puede ser ANTERIOR —
      // medido, -9.6 ms. Un dt negativo hace que todo interpolador corra al reves, y el primero que
      // se rompe es el volumen del motor (audio.js): sale negativo, el <audio> tira IndexSizeError y,
      // como es adentro del rAF, se lleva puesto el loop entero. Nadie lo veia porque en la portada
      // no suena el motor; aparecio al entrar DERECHO al pasillo con la sonda de la PASADA.
      // LA VELOCIDAD NO DEPENDE DE LOS FPS (7/12, "desbloquear la velocidad del juego de los FPS"; el autor: "efectos de
      // clima relentizan juego"): el cuadro se recortaba a 0,033 s, asi que por debajo de 30 FPS el juego entero iba en
      // camara lenta —con lluvia o tormenta, que es lo que mas cuesta dibujar, se notaba—. Ahora el tope es 0,1 s (un
      // tiron de 10 FPS) y el mundo avanza en PASOS de a lo sumo 1/30 (abajo, `update`): la fisica ve los mismos pasos
      // de siempre y el tiempo de juego es el de verdad
      const raw = Math.max(0, Math.min(DT_TOPE, (now - last) / 1000)); last = now;
      // EL PELIGRO DEL ROCE, arriba en la pila y titilando mientras dure (8/10, el autor: "PELIGRO deberia
      // mostrarse en el cuadro de arriba, parpadeando"). Antes era texto suelto sobre los relojes.
      // (8/10: PELIGRO en rojo y debajo, en blanco, BAJA ALTURA)
      // LA CONSIGNA DEL TUTORIAL (systems/tutorial.js): lo que hay que hacer ahora, con la cuenta debajo; cumplida,
      // en verde con BIEN un segundo antes de la que sigue
      { const tc = libro && libro.tut ? tutSys.consigna() : null;
        // (sin cuenta, la TECLA del paso — teclado o joystick, segun lo conectado: 19/11, "el tutorial nunca dice con
        // que tecla se tira el MOMENTUM")
        // (21/11, el autor: "repeti el texto con el movimiento del stick, y no uses la palabra STICK: mostra una perilla
        // igual a la del joystick, o en teclado dibuja una tecla"): la consigna lleva SIEMPRE los mandos del paso,
        // DIBUJADOS (render/glifos.js), y abajo la cuenta si la hay — los segundos, con SEGS)
        const pad = padActivo();
        // (21/11, el autor: "el icono va a la IZQUIERDA del texto, se pone VERDE y despues es un CHECK cuando cumplo"):
        // cumplida, la primera mitad del tilde los mandos en verde; la segunda, el check
        // (…"un poco mas transicional, no tan duro": `okF` 1→0 a lo largo del tilde, y hud.js funde mando → verde → check)
        const okF = tc && tc.hecho ? tc.ok : null;
        // (28/11: la espera de la Chancha va con RELOJITO y el borde cargando, sin mandos — render/hud.js)
        const espera = !!tc && tc.clave === 'tutC_chanchaEspera';
        // (30/11) YA ADENTRO DEL RASANTE: la caja con el relojito y MANTENÉ LA ALTURA, todo en AMARILLO (el verde es solo de
        // COMPLETO, 30/11, el autor); la cuenta de segundos sigue en blanco y verde
        const mant = !!tc && !!tc.mantener;
        // (1/12, el autor: "esperá que llegue la Chancha: cambiaría a verde cuando llega, y debería decir ubicate en la posición
        // de carga y quedate quieto hasta llenar combustible, con el relojito"): ya en la cita, el texto pasa a la carga y en verde
        const chS = espera && !(tc && tc.hecho) ? chancha.snapshot() : null, chLlego = !!chS && chS.fase === 'cita';
        const gl = tc && tc.teclas && tc.teclas.length
          // (1/12, el autor: "el tutorial me dice LT o ARRIBA y no es asi, es ambos"): un '+' en `teclas` junta los dos mandos
          // (se aprietan a la vez); sin el, van separados — son alternativas
          ? tc.teclas.flatMap((id, k) => id === '+' ? [{ k: 'txt', t: '+' }]
            : [...(k && tc.teclas[k - 1] !== '+' ? [{ k: 'sep' }] : []), ...glifosDe(pad ? padTexto(T('ctrl' + id + 'P')) : T('ctrl' + id + 'K'), pad)
              // (5/12, el autor) en la CARRERA, el W / stick arriba se PRENDE mientras se sostiene — como el reloj del gas
              .map(g => id === 'Gas' && S.state === 'takeoff' && inp.u && g.k !== 'sep' && g.k !== 'txt' ? { ...g, vivo: true } : g)]) : null;
        // (21/11, el autor: "el texto BIEN es innecesario: un icono de CHECK a la izquierda del texto")
        // (30/11: cumplida tambien se ve, n / n en verde — render/hud.js CUENTA_VERDE)
        // (1/12, el autor: "nada que sea 1/1 tiene sentido mostrarlo"): con UNA sola vez no hay cuenta — alcanza el texto y su check
        const sub = !tc || tc.prog == null || (tc.n | 0) <= 1 ? null
          : (tc.hecho ? tc.n : Math.min(tc.n, Math.floor(tc.prog))) + ' / ' + tc.n + (tc.segs ? ' ' + T('tutSegs') : '');
        // (21/11, el autor: "el cartel de PRACTICA LIBRE no tiene que quedar para siempre: se va a los 5 s")
        cartelSostenido('tut', !!tc && !(tutSys.libre() && tc.tp > 5) && (S.state === 'play' || S.state === 'landing' || (S.state === 'takeoff' && !!carrera)) && !dlgPausa && !paused, tc ? T(mant ? 'tutC_mantene' : chLlego ? 'tutC_chanchaCarga' : tc.clave, { n: tc.n }) : '', tc && tc.hecho || chLlego ? '#8fd16a' : mant ? '#f2c230' : P.accent, { glifos: espera || mant ? null : gl, okF, espera: espera || mant }, sub); }
      // ¡PELIGRO! BAJA ALTURA ARRIBA, APAGADO PARA PROBAR (19/11, el autor: "por ahora quitemos el cartel de peligro
      // baja altura arriba y dejemos solo el que sale de cada control (comentemoslo, no lo borremos)"). Queda el del
      // altimetro (render/hud.js `avisoSostenido('alt', …)`). Para volver: descomentar la linea de abajo.
      // cartelSostenido('peligro', S.state === 'play' && run.scrapeVib > 0.6, T('scrape'), P.warn, { alerta: true, subCol: P.ink }, T('scrapeSub'));
      tickCarteles(now / 1000);   // los carteles del pasillo (core/cartel.js): reloj de pared
      albumCabinas();   // (el ALBUM: la cabina del Sea Harrier, a los 20 Harrier bajados)
      puntosAcumular();   // (los puntos de la cuenta: se juntan para el sistema de desbloqueos que viene)
      // PAUSA: se saltea update() ENTERO (y el reloj del momentum, y el del telon) — el mundo
      // queda clavado tal cual se ve. draw() sigue corriendo: dibuja el frame congelado y el
      // menu encima. pauseT es el unico reloj vivo (parpadeos del overlay).
      // NADIE QUEDA COLGADO (8/10, el autor: "aprieto escape al momento de perder y se tilda"): la pausa
      // vive solo en un estado pausable, y la de dialogo solo en el vuelo (o la corta final) y con su
      // caja a la vista. Si el estado cambio por debajo, o la radio ya no se ve, se sueltan: un mundo
      // congelado sin menu ni caja que lo explique ES un cuelgue, aunque el codigo este esperando.
      // (SONDA, 13/11: `window.__congelado` frena el mundo sin menu, para comparar dibujos cuadro contra cuadro)
      if (typeof window !== 'undefined' && window.__congelado) { draw(); requestAnimationFrame(frame); return; }
      if (paused && !PAUSABLE()) paused = false;
      if (dlgPausa && ((S.state !== 'play' && S.state !== 'landing' && !(S.state === 'takeoff' && (carrera || despTut()))) || (dlgT > 1 && !radioVis()))) { dlgPausa = false; lecFoco = null; retenerRadio(false); }
      // …Y EL DIALOGO CONGELADO TAMBIEN (19/11, el autor: "mientras esta en pausa TODO, incluso la musica, debe pausarse"):
      // el mundo quieto del tutorial y las lecciones calla musica y motor igual que la pausa; al seguir, retoma
      pausarAudio(paused || dlgPausa, paused);   // la pausa calla todo; el dialogo calla los efectos pero deja la musica (systems/audio.js)
      if (paused) {
        pauseT += raw;
        draw(); updateMusic(S.state, !!libro && !libro.tut); musicaCapas();
        if (playerEl) playerEl.classList.toggle('on', canPickMusic());
        barraEnJuego();
        requestAnimationFrame(frame);
        return;
      }
      // LA CINEMATICA DEL EXOCET (render/cine_exocet.js) no pausa sola: el mundo espera mientras corre
      if (exoPil && exoPil.cine) { draw(); requestAnimationFrame(frame); return; }
      // PAUSA DE DIALOGO: igual que la pausa —saltea update() entero y sigue dibujando— salvo por
      // UN RENGLON, que es el que hace que esto funcione: `tickRadio(raw, true)`. El unico
      // tickRadio del vuelo vive adentro de update(), asi que sin esto la caja se quedaria con
      // ease en 0 (fondo negro sin letras, el bug de tres sintomas de 3163) y ademas no se
      // vencerian nunca. `raw` y no `dt`: es reloj de PARED, igual que pauseT, porque el del mundo
      // vale cero aca.
      if (dlgPausa) {
        dlgT += raw;
        // EL FUNDIDO DESDE NEGRO SIGUE AUNQUE EL MUNDO ESTE QUIETO (21/11, el autor: "el velo inicial tapa TODO, no debe
        // tapar el dialogo ni los textos de lugar"): `fadeT` baja en update(), que con el dialogo congelado no corre —
        // el tutorial arranca en pausa y el negro de entrada quedaba clavado encima de la caja y del rotulo
        fadeT = Math.max(0, fadeT - raw);
        if (S.state === 'takeoff') dspVisto = true;   // (el rotulo del despegue se va cuando se cierre este dialogo)
        // el tipeo, con el mismo tic de las letras que la historia
        const antes = Math.floor(dlgTyped);
        dlgTyped += raw * TYPE_CPS;   // (Infinity + algo sigue siendo Infinity: la linea ya esta entera)
        if (dlgTyped !== Infinity && dlgTyped >= dlgTotal()) dlgTyped = Infinity;
        if (dlgTyped !== Infinity && Math.floor(dlgTyped) > antes && !isMuted()) beep(1300 + Math.random() * 1100, 0.014, 'square', 0.013);
        tickRadio(raw, true);
        // salida de emergencia: sin foco, sin teclado, sin nada — MENOS EN EL TUTORIAL (21/11, el autor: "en el tutorial los
        // dialogos de pausa no se pasan solos"): ahi la linea espera la tecla, que dice PRESIONA CUALQUIER TECLA
        if (dlgT > DLG_TOPE && !(libro && libro.tut)) dlgAceptar();
        draw(); updateMusic(S.state, !!libro && !libro.tut); musicaCapas();
        if (playerEl) playerEl.classList.toggle('on', canPickMusic());
        barraEnJuego();
        requestAnimationFrame(frame);
        return;
      }
      // CHARLA EN VUELO: EL MUNDO SE PARA. Pedido del autor (21/9) despues de jugar la M1: "el avion
      // esta en pausa flotando, debe estar con el velo negro, TODO pausado, clima, agua". Hasta hoy
      // la charla era "una pausa sin pausa" —solo se congelaba el odometro (`cvAvance`), y el mar,
      // la lluvia y el avion seguian corriendo detras de la caja—, y eso es exactamente lo que se
      // lee como un cuelgue: un avion que no avanza en un mundo que si. Ahora es LA MISMA PAUSA DEL
      // DIALOGO: update() entero salteado, velo negro, y lo unico vivo es la conversacion.
      //
      // SOLO MIENTRAS SE HABLA ('activa'), y las otras dos fases quedan como estaban a proposito:
      //   armada    el DRENAJE necesita que el mundo corra — se espera a que lo ya sembrado pase de
      //             largo, y con el mundo quieto no pasa nunca (se colgaria hasta CHV_DRAIN_S).
      //   saliendo  el fundido del letterbox es presentacion; devolver el mundo ahi es lo que hace
      //             que el vuelo se reanude con la caja todavia yendose, y no de un salto.
      //
      // RELOJ DE PARED, como la pausa de dialogo y por el mismo motivo: `run.t` esta congelado, asi
      // que el tipeo, el auto-avance y el tope duro de la charla tienen que correr con `raw`.
      if (charla.hablando()) {
        chvT += raw;
        engineOff();            // igual que la pausa: el motor no ruge con el mundo quieto
        tickRadio(raw, true);   // ver la nota de arriba: el unico tickRadio del vuelo vive en update()
        pasoCharla(raw);
        draw(); updateMusic(S.state, !!libro && !libro.tut); musicaCapas();
        if (playerEl) playerEl.classList.toggle('on', canPickMusic());
        barraEnJuego();
        requestAnimationFrame(frame);
        return;
      }
      // MOMENTUM: la barra se carga con TIEMPO DE CASTEO (26/9; antes con el score) y el drenaje
      // corre con el dt CRUDO (tiempo real); el mundo recibe el escalado. Este multiplicador es TODO el poder: como nada usa
      // reloj de pared, achicar el dt frena spawns, flak, particulas y lluvia en sincronia
      // perfecta sin tocar ningun sistema. tick() ademas corta el poder al salir del pasillo
      // (muerte, relevo, climax, devcam) y avisa 'ready' UNA vez cuando la barra se llena.
      // el aviso de que se cargo YA NO ES UN CARTEL EN EL CENTRO (12/9): lo dice la lengueta
      // LISTO que sale de atras de su propia barra (render/hud.js, tabListo). El beep queda.
      // (27/11, el autor: "si estamos probando el momentum debe cargarse mas rapido de lo normal para poder reusarlo si no
      // salio el esquive"): en el tutorial, x4
      if (tempo.tick(raw, S.state === 'play' && !cfg.devcam && (cfg.poderes !== false || !!cfg.momentum), nivelMomentum(), libro && libro.tut ? 4 : 1) === 'ready') beep(660, 0.1, 'square', 0.05, 140);
      if (S.state !== veilPrev) {
        // (1/12, el autor: "termine la etapa 1 del tutorial, sali al menu y seguia escuchando el motor del avion, hasta que
        // finalizo la reproduccion"): el DESPEGUE (`lv1`, 8,8 s, que tambien festeja el fin de etapa) se corta con un
        // fundido al dejar el vuelo y sus pantallas — en un menu no hay motor
        if (!['play', 'takeoff', 'results', 'landing', 'relevo', 'brief', 'story'].includes(S.state)) sfxStop('lv1', 0.4);
        if (S.state === 'arena' || S.state === 'momentum') veilOut = VEIL_OUT;
        veilPrev = S.state;
      }
      if (veilOut > 0) veilOut = Math.max(0, veilOut - raw);
      // RF-12: el ralenti de la ventana de suelta MULTIPLICA al del MOMENTUM, no lo reemplaza —
      // los dos son escalas del mismo dt, asi que componerlos es multiplicar y nada mas. Como
      // nada en el juego usa reloj de pared, esto frena bombas, particulas y defensa en sincronia.
      // …y LA SUELTA: el MOMENTUM OBLIGADO desde que la bomba revienta en el casco hasta el cruce
      // (BL.LENTO, systems/blanco.js). Tambien compone multiplicando.
      const dt = raw * tempo.scale() * (S.state === 'pasada' ? pasada.slow() : 1) * (S.state === 'play' ? blancoSys.slow() : 1);
      // EL AVION GANA AL TIEMPO (27/11): con el momentum puesto, su movimiento de costado va (1/escala)^0.6 —2× en el
      // suave— para que esquivar en camara lenta sea mas facil y no igual (systems/vuelo.js)
      // (27/11, el autor: "el momentum nivel 2 debe dejarme mover igual de veloz al avion que el momentum 1… pero el
      // tiempo es el doble de lento"): en el LENTO el avion va, en segundos de verdad, IGUAL que en el suave — la
      // velocidad de costado Y la respuesta al mando (`tempoRel`, systems/flight.js). Antes iba al ~80 % (2,8× con tope 3)
      // (30/11, el autor: "en el momentum tengo que tener completo control de avion y velocidad como si volara normalmente,
      // solo que el tiempo esta lento"): el MANDO entero —costado, altura, gas y velocidad— corre en segundos de VERDAD
      run.tempoRel = tempo.active() ? 1 / tempo.scale() : 1;
      // (28/11): y de COSTADO va MAS RAPIDO que sin momentum —TEMPO_MANO por nivel, en segundos de verdad— y mas en el 2
      run.tempoNivel = tempo.nivelFase();
      // (12/12) los puntos que se ganan: el turbo los multiplica TODOS (TURBO_K), la concentracion los achica (PUNTOS_K)
      run.puntosK = S.state !== 'play' ? 1 : (run.boost ? TURBO_K : 1) * (tempo.active() ? PUNTOS_K.CONC[tempo.nivelVisual() === 2 ? 1 : 0] : 1);   // (12/12: el turbo, multiplicador GENERAL — tambien lo pasivo)
      run.enTutorial = !!(libro && libro.tut);   // (3/12: la palabra MISIL sobre el de frente, solo en el tutorial — render/aim9.js)
      run.tempoVisual = tempo.nivelVisual();   // (2/12) la estela y la sobrecarga de CONCENTRACION MAXIMA
      run.tempoMano = tempo.active() ? TEMPO_MANO[run.tempoNivel] / tempo.scale() : 1;
      // LA CHANCHA (SPEC_PODER_CHANCHA) va ACA y no adentro de update(): con el dt del MUNDO —el
      // ETA es tiempo de mision, asi que pedirla en camara lenta tiene que tardar lo mismo en
      // tiempo de juego— y en TODOS los estados, que es lo que le permite despedirse sola cuando
      // el pasillo se termina (muerte, relevo, climax, devcam). El sistema devuelve señales y el
      // % de tanque del cuadro; escribir `run.fuel` es del orquestador, como corresponde.
      // LAS ISLAS: la canasta en el eje del avion (systems/chancha.js); y EN EL TUTORIAL tambien (21/11, el autor: "nunca
      // aparecio el Hercules: tiene que bajar hasta el avion y estar visible"): a 48 m quedaba fuera de cuadro
      chancha.centrar(islas.enPasillo() || (!!libro && !!libro.tut));
      const ch = chancha.tick(dt, {
        rateK: suelto() && run.kc130 ? 1.6 : 1,   // (SEGUNDO KC-130: carga mas rapido)
        inPlay: S.state === 'play' && !cfg.devcam,
        score: run.score, planeX: plane.x, planeY: plane.y, fuel: run.fuel,
        // un golpe corta la transferencia: la manguera no aguanta un avion sacudido
        golpe: run.scrapeVib > 0.1 || run.shake > 3,
        fuga: escapeSys.fugaOn(),   // con el tanque perforado la cita se vuelve remolque (V5)
        // SOLTARSE (12/10): un toque NUEVO de izquierda, derecha o abajo. El gas no, que se viene
        // apretando para llegar; y un toque, no tenerla apretada, para que la tecla con la que uno se
        // acomodo en la caja no lo suelte apenas se traba.
        suelta: tironSonda(),
        compa: !!(run.orden && run.orden.length > 1),   // hay otro en la fila: carga a la par en la otra manguera
      });
      // LA CHARLA EN VUELO va al lado de la CHANCHA y por lo mismo: con el dt del MUNDO. Mientras
      // SE HABLA no llega aca — la atiende la CONGELADA de arriba, con el reloj de pared.
      pasoCharla(dt);
      // EL PODER RASANTE (SPEC_PODER_RASANTE) va al lado de sus dos hermanos y con el dt del
      // MUNDO por el mismo motivo que el ETA de la Chancha: lanzado en camara lenta tiene que
      // durar lo mismo en tiempo de juego. La BANDA la resuelve aca el orquestador —es la misma
      // altura del x10 que mide flight.js— y no adentro del modulo: si el modulo la recalculara,
      // el dia que la banda se mueva habria dos verdades.
      const rs = rasante.tick(dt, {
        inPlay: S.state === 'play' && !cfg.devcam && !exoPil   // (5/12: en el Exocet no hay RASANTE)
          && gameMode !== 'arena' && gameMode !== 'pasadas',
      });
      if (rs.sig === 'end') beep(300, 0.12, 'square', 0.05, 90);   // (sin el cartel RASANTE — FIN, 27/11)
      // EL LATIDO (RF-05): grave, corto y por debajo de todo. El modulo dice CUANDO —lleva el
      // reloj del poder— y el orquestador pone el sonido, como con cualquier otra señal.
      if (rs.latido) beep(RAS_LAT_HZ, 0.09, 'sine', 0.075, -14);
      // EL SILENCIO: se le avisa al audio una vez por cuadro. Va aca y no adentro de `updateMusic`
      // porque las DOS mitades del audio lo necesitan (la musica y las capas de ambiente) y
      // pasarlo dos veces era pedir que se desincronicen.
      setRasante(rasante.active());
      // EL RADAR PROPIO (15/10, data/radar_propio.js): "a tiro" lo resuelve el orquestador —con la ruta en
      // km o con los metros de pasillo— y los avisos los pone el, como con cualquier otra señal
      if (radarP.on && radarSuelto && run.t >= radarHasta) apagarRadar();   // (7/12: se cumplio lo que sumaron los toques)
      { const rp = radarSys.tick(dt, { enVuelo: S.state === 'play' && !cfg.devcam, alt: plane.y,
          aereos: caza.snapshot().filter(h => !h.enCola && h.z > PZ + 2).length,
          buques: obstacles.filter(o => buqueRadar(o, PZ)).length,
          // (r6: no hay buque que marcar — lo que el radar encuentra lo resuelven LAS ZONAS, `pasoZonas`)
          aTiro: objectiveDist > 0 && run.dist < objectiveDist && !zonasDef()
            && (rutaSys.hay() ? rutaSys.alBlanco() <= (radarP.p.ALCANCE_KM ?? RADAR_PROPIO.ALCANCE_KM) : objectiveDist - run.dist <= (radarP.p.ALCANCE_M ?? RADAR_PROPIO.ALCANCE_M)) });
        // LA DETECCION (16/10): detecting suena desde que empieza hasta que quedan marcadas las flechitas
        if (rp.det === 'empieza') sfxOne('radarDetecta');
        else if (rp.det === 'termina') sfxStop('radarDetecta', 0.25);
        // (23/11, el autor: "si ya aparece el nombre es porque lo encontre"): el ECO del radar —el que marca el nombre del
        // buque— UBICA el blanco del Exocet siempre, tambien en la zona de busqueda (antes ahi solo valia el dado)
        if (rp.sig === 'eco' && run.soloExocet && !run.exoUbicado && buscaZona()) ubicarExo();   // (con su cartel de BLANCO UBICADO)
        else if (rp.sig === 'eco') {
          if (run.soloExocet) run.exoUbicado = true; beep(1250, 0.08, 'sine', 0.05, 300); cartel(T('radar_eco'), '#5ab4ff', null, { alerta: true }); }
        else if (rp.sig === 'ecoAereo') { beep(1100, 0.08, 'sine', 0.05, 250); cartel(T('radar_eco_aereo'), '#5ab4ff', null, { alerta: true }); }
        else if (rp.sig === 'sinCarga') { beep(220, 0.1, 'square', 0.04, -60); hud.avisoCaja('radarP', T('radar_sin'), P.dim, 2); }
        else if (rp.sig === 'falla') beep(160, 0.18, 'sawtooth', 0.05, -90);   // (26/11: la falla la dice el reloj del radar, no un cartel)
        else if (rp.sig === 'bajo') cartel(T('radar_bajo'), '#5ab4ff', T('radar_bajo_sub')); }
      // (LA SONDA FLOJA, PLAN_FALLAS: carga mas lento — leve al 60%, media al 35%)
      if (ch.carga > 0) run.fuel = Math.min(100, run.fuel + ch.carga * [1, 0.6, 0.35, 0][falla('reabast')]);
      if (ch.rum) beep(58, 0.3, 'sawtooth', 0.028);                    // los motores del Hercules
      if (ch.bomba) beep(190, 0.05, 'square', 0.03, 40);               // la bomba de transferencia
      if (ch.sig) chanchaRadio(ch.sig);
      if (ch.sig === 'lleno' && run.dist < objectiveDist) { chIdaLlena = true; if (chLlenaT < 0) chLlenaT = run.t; }   // la de la ida ya cumplio
      { const pasos = Math.max(1, Math.ceil(raw / DT_PASO - 1e-6)); for (let i = 0; i < pasos; i++) update(dt / pasos); }
      // TRABADO A LA CANASTA: despues del vuelo, el avion vuelve a donde esta el embudo. Se puede soltar
      // el control — va colgado, cargando — hasta que un toque de direccion lo suelta (chancha.js).
      const trabadoAhora = chancha.estaTrabado() && S.state === 'play';
      // LA CAJA TE ACOMODA (CH_IMAN, data/tuning.js): mientras se llena la barrita del enganche, sin tocar nada, el avion se
      // va solo al centro de la canasta; cualquier direccion manda sobre esto
      if (!trabadoAhora && S.state === 'play') {
        const cs = chancha.snapshot();
        if (cs && cs.conn && !inp.l && !inp.r && !inp.u && !inp.d && !inp.rise && !inp.sink) {
          const k = Math.min(1, CH_IMAN.K * dt);
          plane.x += (cs.bx - plane.x) * k; plane.y += (cs.by - plane.y) * k;
        }
      }
      if (trabadoAhora && !trabaPrev) { trabaDe = { x: plane.x, y: plane.y, bank: plane.bank, pitch: plane.pitch }; trabaK = 0; }
      trabaPrev = trabadoAhora;
      if (trabadoAhora) {
        const cs = chancha.snapshot();
        if (cs) {
          // …Y COLGADO SE MUEVE (CH_VAIVEN, data/tuning.js): no queda clavado como una foto
          const V = CH_VAIVEN, t = run.t;
          const sx = Math.sin(t * 1.3) * 0.55 + Math.sin(t * 2.9 + 1.1) * 0.3 + Math.sin(t * 6.1 + 2.3) * 0.15;
          const sy = Math.sin(t * 1.7 + 0.4) * 0.5 + Math.sin(t * 3.7 + 2.0) * 0.32 + Math.sin(t * 7.3) * 0.18;
          const fase = (t % V.TIRON_CADA) / V.TIRON_CADA;            // el tiron de la manguera: un golpe que se apaga
          const tiron = fase < 0.12 ? Math.sin(fase / 0.12 * Math.PI) : 0;
          plane.x = cs.bx + sx * V.X; plane.y = cs.by + sy * V.Y - tiron * V.TIRON * 0.4;
          plane.vx = 0; plane.vy = 0;
          plane.bank = (Math.sin(t * 1.9 + 0.7) * 0.6 + Math.sin(t * 4.3) * 0.4) * V.BANK + sx * V.BANK * 0.5;
          plane.pitch = (Math.sin(t * 2.3 + 1.5) * 0.7 + Math.sin(t * 5.2) * 0.3) * V.PITCH - tiron * V.PITCH;
          // EL AJUSTE (CH_AJUSTE): no aparece en el embudo — va hasta ahi, rapido y frenando, inclinado hacia donde se corre
          if (trabaK < 1 && trabaDe) {
            const A = CH_AJUSTE;
            trabaK = Math.min(1, trabaK + dt / A.T);
            const u = trabaK - 1, e = 1 + (A.PASA + 1) * u * u * u + A.PASA * u * u;   // sale rapido, se pasa apenas y asienta
            const dx = plane.x - trabaDe.x, dy = plane.y - trabaDe.y, arco = Math.sin(trabaK * Math.PI);
            plane.x = trabaDe.x + dx * e; plane.y = trabaDe.y + dy * e;
            const m = 1 - trabaK;   // lo que traia se apaga
            plane.bank = trabaDe.bank * m + plane.bank * trabaK + Math.sign(dx) * Math.min(1, Math.abs(dx) / 2.5) * A.LEAN * arco;
            plane.pitch = trabaDe.pitch * m + plane.pitch * trabaK + Math.sign(dy) * Math.min(1, Math.abs(dy) / 2) * A.NOSE * arco;
          }
        }
      }
      // SONDA DE LO TRANSONICO (QUITAR): va ENTRE update y draw a proposito. Puesta antes, la
      // fisica se la lleva por delante en el mismo cuadro (speedTarget devuelve la velocidad
      // verdadera y `run.spd` vuelve sola) — medido: pedia 240 y el HUD marcaba 118.
      if (machHold) { run.spd = machHold.spd; plane.bank = machHold.bank; run.boost = machHold.boost; }
      if (altHold !== null) { plane.y = altHold; plane.vy = 0; }
      draw(); updateMusic(S.state, !!libro && !libro.tut); musicaCapas();
      if (playerEl) playerEl.classList.toggle('on', canPickMusic());   // reproductor: solo donde hay pista cambiable
      barraEnJuego();
      requestAnimationFrame(frame);
    }
    // EL LOOP NO SE MUERE (9/10: "se termina tildando despues de terminar o perder algunos niveles").
    // `frameCuerpo` pide el cuadro siguiente RECIEN AL FINAL: una excepcion en cualquier update o
    // draw cortaba la cadena para siempre — la pantalla quedaba clavada en el ultimo cuadro y la
    // musica seguia. Ahora el cuadro que falla se pierde, el error queda anotado (consola, y
    // `window.__errores` con su pila: la consola de Electron la escribe en el log, ver
    // electron/main.js) y el juego sigue. No es la causa: es para que no se cuelgue y se pueda
    // encontrar la causa.
    let trabaPrev = false, trabaDe = null, trabaK = 1;   // el ajuste a la canasta (CH_AJUSTE)
    let erroresCuadro = 0;
    // SIN VSYNC, UN TOPE (2/12, OPCIONES -> PANTALLA VSYNC NO): Chromium deja de esperar al monitor y el cuadro correria sin
    // freno, calentando la GPU. Se salta el cuadro que llega antes de 1/FPS_TOPE (con vsync, ni se mira)
    const FPS_TOPE = 240, SIN_VSYNC = typeof window !== 'undefined' && !!window.rasanteVentana && window.rasanteVentana.vsyncGuardado === false;
    let ultCuadro = -1e9;
    function frame(now) {
      if (SIN_VSYNC && now - ultCuadro < 1000 / FPS_TOPE - 0.5) { requestAnimationFrame(frame); return; }
      ultCuadro = now;
      try { frameCuerpo(now); }
      catch (e) {
        erroresCuadro++;
        const nota = { t: Date.now(), estado: S.state, msg: String(e && e.message), pila: String(e && e.stack).slice(0, 2000) };
        if (typeof window !== 'undefined') { const l = window.__errores || (window.__errores = []); l.push(nota); if (l.length > 50) l.shift(); }
        if (erroresCuadro <= 5 || erroresCuadro % 600 === 0) console.error('[RASANTE] error en el cuadro #' + erroresCuadro + ' (estado ' + S.state + '; el juego sigue): ' + nota.pila);
        requestAnimationFrame(frame);
      }
    }
    applyChrome();
    reset();
    // ?scene=<ID>: arranca DENTRO de esa escena, sin pasar por el menu ni por una mision. Es como
    // se corre el fixture de aceptacion del locker (SPEC_MODO_HISTORIA §6).
    if (sceneProbe) { dialogue.startSeq(txEscenas([sceneProbe]), getLang()); setState('story'); }
    // ?pasada=<n>: el climax PASADA, por sonda. Con &pasillo se vuela el nivel y la pasada llega
    // sola al final (RF-01); sin el, se entra derecho a la zona. El modo es CICLO DE MUERTE porque
    // es el que juega una mision suelta y encadena por el embudo normal (results → epilogo).
    if (pulsoProbe) {
      gameMode = 'cycle';
      loadLevel(pulsoProbe.mission);
      reset(); setRunObjective();
      if (pulsoProbe.viaPasillo) { run.t = 0; setState(afterBrief()); }
      else { run.dist = objectiveDist; pulso.enter(false); }
    }
    // ?mision=<id>: la mision suelta arranca sola, sin pasar por el menu. Vuelve AL MENU al
    // terminar (no hay selector del que se haya venido).
    if (misionProbe) abrirMision(misionProbe.i, { historia: misionProbe.historia, volver: 'modeselect' });
    // ?charla=<ID>: POR LA PATRIA, en el aire, con la charla esperando a los 300 m. Entra por el
    // MISMO verbo que el catalogo de PRUEBAS (`patria`), que a su vez es `abrirMision` — la sonda
    // no se abre una puerta propia, que es como una sonda deja de probar el juego que se juega.
    // `persec: 0` NO es comodidad: m1 —la mision con la que POR LA PATRIA arma su mapa— trae
    // `persec: 1`, y volar de numeral tiene BANDA: si te quedas o te adelantas, se muere. Con el
    // avion clavado por sonda para poder medir, eso se convierte en una muerte a los treinta
    // segundos, y la burbuja se acaba antes de que se pueda mirar. Es el mismo criterio que
    // `cazaCalma`: la seccion que mide una cosa apaga lo que no esta midiendo.
    if (charlaProbe) pruebasApi().patria({ persec: 0 });
    if (pasadaProbe) {
      gameMode = 'cycle';
      loadLevel(pasadaProbe.mission);
      reset(); setRunObjective();
      if (pasadaProbe.viaPasillo) { run.t = 0; setState(afterBrief()); }
      else { run.dist = objectiveDist; pasada.enter(false); }
    }
    requestAnimationFrame(frame);
  })();

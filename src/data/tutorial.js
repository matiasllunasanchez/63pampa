// EL TUTORIAL — la fila de arriba de todo del menu de modos (docs/sistemas/PLAN_TUTORIAL.md).
//
// Tres ETAPAS, cada una una salida que se vuela como las del LIBRO DE VUELO (game.js las lleva con el
// mismo `libro`, marcado `tut`): semilla fija, Esteban solo en el A-4B, sin contexto ni "lo que pasó" —
// al terminar se vuelve al menu del tutorial con la etapa tildada.
//
// LOS PASOS (fase 2 del plan). Cada etapa es una lista de `pasos`, que corre systems/tutorial.js:
//   dice     escena de TUT_SCENES (abajo): sus lineas se dicen UNA POR UNA con el mundo congelado
//            (la pausa de las lecciones de M1: velo, foco y teclas). Maximo tres por paso.
//   foco     zonas del HUD que quedan sin velo mientras se dicen (render/hud.js `zonaHud`) — y, mientras se practica, las
//            que quedan al 100 % y mas grandes con el resto del tablero apagado (29/11, render/hud.js `focoPaso`;
//            `focoPract` si la practica mira otra cosa)
//   veda / piruetasOk  (de la ETAPA) los mandos que todavia no se enseñaron, apagados (game.js `tutVeda`, 29/11)
//   teclas   filas de la tabla de CONTROLES (`ctrl<Nombre>`) que se muestran debajo
//   sigue    lo que el jugador tiene que HACER despues, en orden; cada una con su `consigna` (el
//            cartelito de arriba). Sin `sigue`, el paso es solo lo que se dice.
//              despega: true terminar la carrera y quedar en el aire (el despegue jugable)
//              altSobre: m   pasar por arriba de esa altura
//              altBajo: m    bajar de esa altura
//              bajoTecho: s  tantos segundos abajo del techo del radar sin rozar el agua (rozar los
//                            pausa, como irse arriba, y el cartel pide subir — 9/12)
//              usa: [...]    tocar todos esos mandos (campos de `inp`, core/input.js), en cualquier orden
//              pasa: n       que te pasen al costado n obstaculos
//              rompe: n      romper n blancos de practica (los de `blancos`)
//              calienta: true trabar el cañon de tanto tirar, y esperar a que se enfrie
//              maniobra: id  hacer esa pirueta entera (data/moves.js; el tonel es 'tonel'); `desde`: la que se combina para que salga
//              misil: 'frente' | 'cola'  esquivar el misil de practica; `con`: id = solo vale con esa pirueta (el freno es 'cobra')
//              suelta / hunde  soltar una bomba / pegarle al buque (la etapa 3)
//              tren / aterriza  bajar el tren / tocar la pista (la aproximacion final)
//              cierra: true  cerrar la pausa guiada (ver `abre`)
//   cuando   el MOMENTO del paso: su intro espera { faltan: f } (falta menos de esa FRACCION del camino al
//            buque: en fraccion y no en metros porque los fixtures acortan las distancias), { vuelta }
//            (despues de pegarle, ya volviendo) o { aterrizando } (la aproximacion final)
//   abre     una pestaña de CONTROLES (data/controles.js): el juego abre la pausa sola ahi al practicar
//   fallo    [escena, …] NO, ASI NO: una por intento fallado (que te pegue el misil de practica, o que `desde` termine sin combinarse); con la ultima, se pasa igual
//   remate   escena de una linea que se dice por radio, sin pausa, al cumplir
//   obstacles  la densidad de olas y pajaros durante la practica (0 si no dice: cielo limpio)
//   blancos  { tipo, n, mueve, paso }: blancos de PRACTICA que game.js siembra al empezar la practica, con
//            un anillo encima (systems/spawn.js `sembrarPractica`). Globos quietos o paseados por el viento
//            (`mueve`), o un Harrier que viene derecho y desarmado. Si no queda ninguno adelante, vuelven.
//
// LA PROSA ES BORRADOR: espera el OK del autor. El tono sale del canon (docs/historia/GUION_3.md): el
// Turco es el mecanico jefe, tucumano y seco; el Pichon, el pibe que se leyo el manual. El Pichon explica
// lo de piloto y el Turco lo de la maquina y los mandos. NINGUNO NOMBRA UNA TECLA: las pone el juego.
// (las 7 letras de RASANTE = CONC_MIN de core/aguante.js: data no importa de core, asi que va el numero; si cambia
// alla, cambia aca)
const CONC_MIN = 7;
const CARGA_PERF = 4;   // = AGU.CARGA (core/aguante.js): los segundos de PERFECTO (va como numero por el lint de capas)
import { CAMPAIGN_CFG } from './missions.js';
import { NAFTA_ISLAS } from './modos_sueltos.js';   // (27/11: la nafta de la etapa 4, en las islas)
import { EN_MISIONES } from './en/misiones.js';      // (el ingles de cada linea: core/dialogue.js elige `es` o `en` al decirla)

// sin nafta, sin globos, sin cazas, sin bombas y SIN RADAR (subir arriba del techo es un ejercicio, no
// tiene que traer a nadie), Esteban solo
// …y SIEMPRE DESDE LA PISTA (18/11): ARRANQUE, ACANTILADO y el largo de la costa son preferencias de OPCIONES que
// la mision no pisaba, y con ARRANQUE en "en vuelo" la etapa 1 empezaba en el aire, sin la carrera del despegue.
const P = over => ({ ...CAMPAIGN_CFG, fuelOn: false, globos: false, caza: 0, bombs: 0, squad: 1, radar: 'off', obstacles: 0,
  start: 'runway', cliff: false, coast: 230,
  // SIN PODERES (18/11, el autor: "en la etapa 1 active RASANTE y no se entendio que era"): ni RASANTE ni MOMENTUM
  poderes: false,
  // (1/12, el autor: "el momentum no esta en la etapa 3 ni en las islas del tutorial, ¿por que?"): el MOMENTUM se separa del
  // RASANTE — `momentum: true` lo deja andar aunque los poderes esten apagados (las etapas 3 y 4, despues de la 2 que lo enseña)
  momentum: false, ...over });

const MAR = ['ola', 'birds'];

// UNA SOLA FASE, SIN DENSIDAD: la siembra la manda cada paso (`obstacles`, que game.js escribe en cfg).
const FASES = [{ tipo: 'rasante', hasta: 1, solo: MAR, bombs: 0, bidones: false }];

// TERO SOLO EN EL A-4B (autor, 17/11; era Esteban hasta el 18/11). `squad: 1`: sin escuadrilla, sin relevo.
const AVION = [{ chapa: 'TERO', plane: 'sky', carga: 'tanques', cargaTxt: '', squad: 1 }];

// EL OBJETIVO NO CIERRA LA ETAPA: la cierran los pasos. Por eso es lejisimo — nunca se llega volando.
const LEJOS = { kind: 'distance', meters: 400000 };

const base = {
  // (la hora es inventada — 21/11, el autor: "inventemos una hora": temprano, con el sol bajo del amanecer)
  despegue: { desde: 'BASE AÉREA MILITAR RÍO GALLEGOS', rumbo: 'vuelo de instrucción', hora: '07:40' },
  chancha: false, par: 3000, aviones: AVION, escuadrilla: '', goal: LEJOS, fases: FASES,
  // (26/11: eso lo dijo en LAS ISLAS — solo la etapa 4 (`islas`) mata; las otras tienen vida infinita, game.js onDeath)
  // (25/11, el autor: "en tutorial debe poder morir. Muero y reinicio completamente el tutorial. Acabo de chocar y no
  // muero pero se trabo"): ya no lleva `sinMuerte` —el avion que no se caia quedaba metido en el cerro o el buque,
  // golpeando cuadro tras cuadro—. Chocar revienta y sale REINTENTAR; SI vuelve a empezar la etapa de cero (game.js
  // onDeath / reintentarLibro).
  avisos: { agua: 'AV_TUT_AGUA', choque: 'AV_TUT_CHOQUE', piso: 'AV_TUT_PISO', pista: 'AV_TUT_PISTA', bl_errado: 'AV_TUT_ERRO',
    // LA BOMBA, PASO A PASO (24/12, el autor: nada de textos flotantes, "deberia ser el dialogo de los personajes qe te ayudan"): core/guia_bomba.js
    bl_sube: 'AV_TUT_SUBE', bl_baja: 'AV_TUT_BAJA', bl_espera: 'AV_TUT_ESPERA', bl_solta: 'AV_TUT_SOLTA',
    bl_errBajo: 'AV_TUT_ERR_BAJO', bl_errAlto: 'AV_TUT_ERR_ALTO', bl_errAntes: 'AV_TUT_ERR_ANTES', bl_errTarde: 'AV_TUT_ERR_TARDE', bl_errMira: 'AV_TUT_ERR_MIRA', cada: 5 },
};

const ETAPA1 = [
  { dice: 'TUT1_HOLA' },
  // EL MANDO DIBUJADO (21/11, el autor: "antes de arrancar, mostrar el joystick para indicar cual es todo. O teclado"):
  // la lamina de render/mando.js encima del velo mientras se dice (`mando`), con el joystick o el teclado segun haya uno
  // (29/11, el autor: "el joystick debe ir al FINAL de la etapa 1, no al inicio"): se mudo abajo, antes de TUT1_FIN, con su
  // propia linea (TUT1_MANDOS: la de TUT1_MANDO decia "antes de salir")
  // EL DESPEGUE (fase 3): en la cabecera, la carrera con el gas (core/despegue.js)
  { dice: 'TUT1_DESPEGUE', foco: ['gas', 'vel'], teclas: ['Mant', '+', 'Gas'],   // (1/12: LT es el gas — a fondo — y el stick arriba levanta: LOS DOS, '+')
    sigue: [{ despega: true, consigna: 'tutC_despega', partes: [['Mant', 'tutP_mas60', { gasMin: 0.6 }], ['Gas', 'tutP_despega', { vuelo: true }]] }], remate: 'TUT1_DESPEGUE_OK' },
  // (21/11, el autor: "el tutorial nunca me explica como despegar" y "Pichon dice hola despues de que ya hablo y
  // despegue, se desordeno todo"): el saludo iba por radio ANTES del despegue con el mundo corriendo, y uno ya habia
  // despegado cuando llegaba la explicacion. Ahora el juego ARRANCA EN PAUSA: los dos saludan, y enseguida el despegue
  // (26/11, el autor: "El avión planea, en esta indicacion dice gas pero en realidad no usa gas… ya arrancamos con la
  // explicacion del gas"): en SUAVE soltar NO deja el avion quieto —planea y baja—, asi que "Soltá y se queda" mentia.
  // Con SUAVE, despues del despegue va directo el SOSTEN; el "Arriba subís…" queda solo para NORMAL y ESTABLE
  // EL SOSTEN (23/11): solo si se juega en GAS MODO SUAVE (`vert`: el paso se saltea con los otros modos)
  { dice: 'TUT1_SOSTEN', vert: ['planeo', 'planeo_m'], foco: ['gas'], teclas: ['Mant'],
    sigue: [{ usa: ['mant'], consigna: 'tutC_sosten' }], remate: 'TUT1_SOSTEN_OK' },
  // LA POTENCIA DEL REGULADOR (9/12, el autor: "el tutorial debe indicar estos valores al inicio y dejar de sugerir que el
  // jugador AUMENTE la potencia… explicar al inicio que si aumenta la potencia el avion va mas rapido y si la baja va mas
  // lento, si la apaga el avion cae"): los numeros salen de data/tuning.js REGULADOR — la palanca da la velocidad
  // (VEL0 + (1 - VEL0)·p), por debajo de PERDIDA (0,45 de la de 100) no sostiene: p < 21 %; y los mandos muerden enteros
  // desde AUT_LLENO (0,85): p ≥ 78,6 %. El reloj REDONDEA (render/hud.js gasArco): en 21 % o menos cae (salvo 21,4–21,5) — (14/12) con las zonas (GAS_ZONAS.VEL, velMuesca) la perdida es p < 18,75 %: en 18 % o menos —, en 80 % o mas
  // sube con todo — los numeros de las lineas son los que se LEEN en el reloj (9/12, el autor: "si el indicador dice 20%, informá 20%") Si se tocan esos numeros, cambiar las lineas de TUT1_POTENCIA
  { dice: 'TUT1_POTENCIA', vert: ['reg'], foco: ['gas', 'vel'], teclas: ['Mant', 'MantBaja'] },
  { dice: 'TUT1_GAS', vert: ['gas', 'fija', 'reg'],   // (9/12: en el REGULADOR la altura tambien se queda al soltar)
    foco: ['gas', 'alt'], teclas: ['Gas'],
    sigue: [{ altSobre: 30, consigna: 'tutC_subi' }], remate: 'TUT1_GAS_OK' },
  // (27/11, el autor: "el rolar puede estar MUCHO ANTES, al inicio casi del tutorial, en los primeros movimientos")
  { dice: 'TUT1_ROLAR', foco: ['horizonte'], teclas: ['Roll'],
    // (25/12, el autor via DEMO: "sostene el rolido medio qe no se entiende"): un lado por vez, y la consigna dice cual
    sigue: [{ usa: ['rollL'], consigna: 'tutC_rolarIzq', lado: 'l' }, { usa: ['rollR'], consigna: 'tutC_rolarDer', lado: 'r' }], remate: 'TUT1_ROLAR_OK' },
  // (27/11, el autor: "poscombustion lo mismo, ademas se va a usar para subir a las nubes")
  { dice: 'TUT1_TURBO', vert: ['gas', 'fija', 'planeo', 'planeo_m'], foco: ['vel'], teclas: ['Boost'],
    sigue: [{ usa: ['turbo'], consigna: 'tutC_turbo' }], remate: 'TUT1_TURBO_OK' },
  // LA POSCOMBUSTION DEL REGULADOR (14/12, el autor via DEMO: "el turbo hay que cargarlo con el motor bajo"): prende solo pasando
  // el 50 % (core/muescas.js turboEn, GAS_ZONAS.TURBO_ZONA) y carga segun la zona (GAS_ZONAS.CARGA: hasta 25 % a full, hasta 50 la
  // mitad, hasta 75 muy poco, arriba nada). La 1ra consigna pide el turbo PRENDIDO (`boost`, no la tecla: abajo del 50 % no
  // prende); la 2da, la potencia en 25 % o menos (`gasBajo`, lo que se LEE en el reloj) un segundo
  // (22/12, el autor via DEMO: que se entienda que con la potencia baja se recarga, y que con la alta se usa pero no recarga): ahora
  // se HACE con la carga a la vista —foco en VELOCIDAD y POTENCIA—: gastarla hasta `cargaBajo` y, con 50 % o menos, verla volver
  // hasta `cargaSobre`. El 50 y no el 25: con 18 o menos el avion cae. `llena: turbo` arranca con la carga entera
  { dice: 'TUT1_TURBO_REG', vert: ['reg'], foco: ['vel', 'gas'], teclas: ['Mant', '+', 'Boost'], llena: ['turbo'],
    sigue: [{ boost: true, cargaBajo: 0.6, consigna: 'tutC_turboReg', partes: [['Mant', 'tutP_mas50', { gasMin: 0.5 }], ['Boost', 'tutP_turbo', { boost: true }]] }, { cargaSobre: 0.8, consigna: 'tutC_cargaTurbo', teclas: ['MantBaja'], partes: [['MantBaja', 'tutP_menos50', { gasMax: 0.5 }]] }], remate: 'TUT1_TURBO_REG_OK' },
  // (27/11, el autor: "poder rasante y tablero al final"): la pausa guiada sube a los primeros movimientos
  // LA PAUSA GUIADA: el juego abre la pausa en CONTROLES, y para seguir hay que cerrarla
  // (2/12, feedback de Mario: "quitemos el momento donde se abre la pausa… que mencione que apretando START se ven los
  // controles, y listo"): ya no abre la pausa ni frena — una linea por radio
  { dice: 'TUT1_PAUSA', cartel: ['tutC_verMandos', 'Pause'] },   // (24/12: el boton va en su cartel, mientras el Turco habla)
  { dice: 'TUT1_PICADA', foco: ['alt'], teclas: ['Dive'],
    sigue: [{ altBajo: 12, consigna: 'tutC_baja' }], remate: 'TUT1_PICADA_OK' },
  // (SIN RADAR en la etapa 1, 18/11: el autor, "el tutorial no tiene que mostrar todo el potencial del juego". El
  // paso es volar bajito sin tocar el agua; el techo del radar se aprende en la campaña)
  // (23/11, el autor: "el tutorial debe explicar que es rasante: 'vola a 5 metros del agua por 8 segundos' y luego que
  // aclaren ESO SE LLAMA VUELO RASANTE"): la consigna dice la altura concreta (`techo`: 5 m, no el del radar) y el
  // remate le pone el nombre
  // (26/11, el autor: "La parte de las olas podemos ponerlas antes, en la parte de vuelo rasante mientras mantengo"):
  // las olas ya vienen mientras se sostiene el rasante, y el paso de las olas va pegado detras
  // (27/11, el autor: "llenalo vos entre las olas PRE rasante y DURANTE rasante"): la sal se va juntando sola, apurada
  { dice: 'TUT1_RASANTE', foco: ['alt'], teclas: ['Dive'],   // (1/12: arriba de la altura, solo PICADA; ya en ella, MANTENÉ LA ALTURA sin mandos — "es DEMASIADO")
    // (24/12, el autor: "mientras se esta tratando de embocar a rasante las olas molestan mucho… quitar las olas y que aparezcan una vez ya
    // active el poder"): sin `obstacles` hasta lanzar RASANTE; las olas las trae la corrida del poder (systems/spawn.js `corridaRasante`)
    salRapido: 6,
    sigue: [{ bajoTecho: 8, techo: 5, consigna: 'tutC_rasante' }], remate: 'TUT1_RASANTE_OK' },
  // LA SAL EN EL PARABRISAS (19/11, el autor: "explicar la mecanica del vidrio empañado con sal, y que para mejorarlo
  // tiene que subir un poco"; despues, "que la limpie la nube"): el paso arranca con el vidrio salado (`sal`) y se lava
  // adentro de la nube (systems/salitre.js)
  // (22/11, el autor: "el salitre no debe aparecer magicamente, el tutorial te debe obligar a bajar primero, mantenerte
  // abajo, y luego llenarte de sal, tal cual el juego"): primero se JUNTA volando al ras (la misma cuenta de
  // systems/salitre.js, solo que `salRapido` la apura para no esperar minutos), y recien despues se lava en la nube
  // (26/11, el autor: "Luego de pasar las olas rasante que pase 3 olas cerca y que se llene el vidrio de salitre, y ahi
  // el turco en vez de decirte que vueles un rato te dice para, mira el vidrio, se te lleno de salitre"): va pegado a
  // las olas y SIN charla antes —se sigue volando al ras con olas—; el aviso del Turco abre el paso siguiente
  // (27/11, el autor: "la parte de VIENEN OLAS no hace falta… una vez finalizado el poder rasante, llename la pantalla
  // de salitre"): sin el paso de las olas; apenas se apaga el poder (`cuando.rasanteFin`) el vidrio se llena de golpe
  // (27/11, el autor: "el salitre debe venir antes del poder rasante, porque ya me llene de salitre"): va pegado al vuelo
  // rasante con olas —ahi se junto— y el poder viene despues de lavar el vidrio
  // (6/12, el autor: "VOLÁ RASANTE HASTA QUE SE LLENE EL VIDRIO no tiene sentido, quitá esa indicacion"): sin el paso
  // TUT1_SAL_JUNTA; el vidrio se llena de golpe al abrir TUT1_SAL (`sal`), con el aviso del Turco
  // (29/11, el autor: "la parte de la sal es confusa: quitá lo del gas y la postcombustion… armá una pirueta de SUBIR
  // VERTICAL y luego BAJAR VERTICAL y enseñala ahi"): ya no se trepa a 480 m con el gas y el turbo — la pirueta lo
  // hace. SUBIR VERTICAL es el TIRABUZON AL CIELO (data/moves.js `cielo`, desde la cobra) y cruza la nube; BAJAR
  // VERTICAL, la BARRENA, que vuelve al mar. La nube lava mas rapido en el paso (`salRapido` apura la cuenta de
  // systems/salitre.js), asi una pasada alcanza para dejar el vidrio limpio
  // (1/12, el autor: "es un completo desastre la explicacion de Pichon para subir vertical… hagamos como antes, que no suba
  // por maniobra, que suba normal pero que tarde menos en llegar"): de vuelta la trepada con el gas y el stick, con la
  // vertical apurada en el paso (`subeRapido`, systems/flight.js run.tutVertK). Sin la bajada vertical: el paso que sigue
  // (el poder RASANTE) ya pide volver al ras
  { dice: 'TUT1_SAL', sal: 0.7, foco: ['alt'], teclas: ['Mant', '+', 'Gas'], teclasReg: ['Gas'],   // (9/12: en el REGULADOR no se pide subir la potencia)
    salRapido: 8, subeRapido: 3,
    sigue: [{ salBajo: 0.05, consigna: 'tutC_sal', partes: [['Gas', 'tutP_mas200', { altSobre: 200 }]] }] },
  // BAJAR ANTES DEL RASANTE (16/12, el autor via DEMO: "despues del salitre salta directo al rasante perfecto y seguis arriba"):
  // el vidrio limpio deja al avion alto; primero se baja a una altura normal y recien despues se pide el rasante. La linea del
  // Pichon (TUT1_SAL_OK, "volvé a rasante") era el remate del salitre: ahora abre este paso
  { dice: 'TUT1_SAL_OK', foco: ['alt'], teclas: ['Dive'],
    sigue: [{ altBajo: 30, consigna: 'tutC_bajaRas' }] },
  // (26/11, el autor: "la parte de la mecanica de rasante no se entiende y quiza deberia ser explicada en la etapa 1
  // cuando se vuela rasante"): vino de la etapa 2, pegado al vuelo rasante; sin el esquive con globos de despues
  // LOS PODERES (18/11, el autor: "falta explicar rasante, falta explicar momentum"): el RASANTE se muestra
  // prendiendolo (aparece solo, por la racha de vuelo bajo) y el MOMENTUM se usa, con la barra ya llena
  // (19/11, el autor: "me carga el poder de una, eso no sirve; tiene que enseñarme como funciona: como pegarle, que es
  // la barrita, cuando aparece, como mantenerla" y "mientras va rasante tiene que haber obstaculos para esquivar"):
  // se gana de verdad, en cuatro pasos — PERFECTO 4 s, la barrita (acertar el azul), soltarlo, y esquivar con el poder
  // (todo se explica ANTES de bajar: con el estado abierto, cada linea congelaba el juego y lo cortaba. Despues, las
  // tres consignas seguidas: entrar, acertar el azul, soltarlo)
  // (`demo`: la barrita dibujada en grande mientras se explica — 21/11, el autor: "que MUESTREN la barrita")
  // (1/12, el autor: "SOLTALO, PICÁ O MANTENÉ EL GAS no tiene ningun sentido, y tampoco contar los aciertos: el jugador
  // tiene que activar rasante, no importan los intentos"): dos consignas, sin cuenta — la palabra completa lo lanza sola
  // (`rasAuto`, systems/aguante.js), como dice el Pichon
  // (1/12, el autor: "que es esto de SUBIR y PICADA?"): sin los recuadros de mandos — la lamina ya muestra el stick; la
  // consigna de ARRIBA EN EL AZUL trae el suyo
  { dice: 'TUT2_RASANTE', foco: ['alt'], poderes: true, demo: 'rasante', rasAuto: true,
    sigue: [{ aguante: true, consigna: 'tutC_perfecto' }, { rasante: true, consigna: 'tutC_activaRas', teclas: ['Rasante'] }], remate: 'TUT2_RASANTE_OK' },
  // (27/11, el autor: "dice volá rasante para derretir el hielo pero nunca se congeló nada, así que ni lo pongamos en el
  // tutorial"): sin el paso del HIELO — las escenas TUT1_HIELO quedan sin usar
  { dice: 'TUT1_TABLERO', foco: ['vel', 'horizonte', 'alt', 'gas'] },
  { dice: 'TUT1_MANDOS', mando: true },   // (29/11: el mando dibujado, al final — ver arriba)
  // (27/11, el autor: "esquivar olas o pajaros y deslizarte para los lados ya es al pedo: el jugador ya se deslizo, es
  // instinto"): sin el paso de ESQUIVAR — las escenas TUT1_ESQUIVAR quedan sin usar
  { dice: 'TUT1_FIN', foco: ['ruta'] },   // (27/11: sin el remate TUT1_FIN_OK — el Turco lo dice todo junto)
  // LA PRACTICA LIBRE (21/11, el autor: "etapa 1: decision del usuario de terminar el nivel, para darle tiempo a que
  // juegue o siga probando"): las olas siguen y se vuela lo que se quiera; se termina desde la PAUSA (TERMINAR ETAPA)
  { dice: 'TUT1_LIBRE', teclas: ['Pause'], libre: true, obstacles: 0.9,
    sigue: [{ termina: true, consigna: 'tutC_libre' }] },
];

// LA ETAPA 2 (fase 4): el cañon, sobre el mar (la costa trae el desembarco, con soldados: no es para una practica). El A-4B no lleva misiles aire-aire y la media vuelta es del
// 3D, asi que no entran (el plan los nombraba): cañon, calor, blancos que se mueven y un Harrier de practica.
// LOS GLOBOS, ABAJO (2/12): primero hay que bajar de GLOBOS_BAJO m; despues se siembran y el esquive cuenta hasta GLOBOS_ALTO (salen topeados
// en 14: por encima de eso se pasaban solos). game.js usa GLOBOS_ALTO al contar
export const GLOBOS_BAJO = 10, GLOBOS_ALTO = 14;
const ETAPA2 = [
  { dice: 'TUT2_HOLA' },
  // DESPEGAR PRIMERO (25/12, el autor via DEMO: "Etapa 2 primero obligar a despegar al jugador"): el avion espera en la cabecera
  // mientras saludan y nada mas arranca hasta que esta en el aire. Sin escena: ya se explico en la etapa 1, alcanza la consigna
  // (25/12, el autor: "en la etapa 2 hice rasante y no vi ningun modo"): RASANTE ya se enseño en la 1, asi que aca anda desde el despegue
  { dice: 'TUT2_DESPEGUE', poderes: true, foco: ['gas', 'vel'], teclas: ['Mant', '+', 'Gas'],
    sigue: [{ despega: true, consigna: 'tutC_despega', partes: [['Mant', 'tutP_mas60', { gasMin: 0.6 }], ['Gas', 'tutP_despega', { vuelo: true }]] }] },
  // (25/11, el autor: "dice rompe los globos y te permite esquivarlos con el stick izquierdo, eso no va… solo A"): solo el cañon
  // (26/11, el autor: "lo del viento es al pedo una seccion adicional… quitarlo"): UN solo tramo de globos —los 10 en
  // grupos de a 3, quietos, en tu linea; rotos o esquivados cuentan igual— y el CALOR adentro, por radio, si se traba
  { dice: 'TUT2_CANON', foco: ['canon'], teclas: ['Gun', 'Fly'], alTrabar: 'TUT2_CALOR',
    blancos: { tipo: 'balloon', tandas: [3, 3, 3, 3], linea: true, y: 'avion', mueve: true, paso: 70, entre: 300 },
    sigue: [{ despeja: 10, consigna: 'tutC_despeja' }], remate: 'TUT2_CANON_OK' },
  // HARRIERS DE VERDAD (21/11, el autor: "el Harrier de practica no, poner Harriers"): tejen, te buscan el carril y
  // alguno puede venir armado (systems/spawn.js `sembrarPractica` con `real`)
  { dice: 'TUT2_HARRIER', teclas: ['Gun', 'Fly'], blancos: { tipo: 'jet', n: 2, real: true, paso: 70 },
    sigue: [{ rompe: 2, consigna: 'tutC_harrier' }], remate: 'TUT2_HARRIER_OK' },
  // EL TONEL, ACA (21/11, el autor: "¿por que metemos el tonel en la etapa 3?"): estaba en la vuelta de la etapa 3
  // para llenar el tramo vacio. Su lugar es donde hay algo que esquivar: Harriers ARMADOS, y el tonel con el
  // Sidewinder cerca hace que se pase de largo (core/aim9.js)
  { dice: 'TUT2_TONEL', teclas: ['Tonel'], blancos: { tipo: 'jet', n: 2, real: true, armado: true, paso: 80 },
    sigue: [{ maniobra: 'tonel', consigna: 'tutC_tonel' }], remate: 'TUT2_TONEL_OK' },
  // EL MISIL, DE LAS DOS FORMAS (23/11, el autor: "el tutorial debe explicarme como esquivar un misil de frente con
  // piruetas, o desde atras; tiene que tener ambas cosas"): un Sidewinder de PRACTICA por vez (`misil`, game.js
  // tirarMisilPractica) — si te pega no te mata, revienta al lado y sale otro. DE FRENTE se esquiva corriendose o con
  // una pirueta cuando esta encima; DE ATRAS lo pierde cualquier pirueta: se enseña con el freno
  // (25/12, el autor via DEMO: "quieren pocas palabras y probar a mano"): una frase por radio, sin pausa, y se explica solo si falla
  { dice: 'TUT2_MISIL_FRENTE', teclas: ['Fly', 'Tonel'], misil: 'frente', fallo: ['TUT2_MISIL_FRENTE_NO1', 'TUT2_MISIL_FRENTE_NO2', 'TUT2_MISIL_FRENTE_NO3'],
    sigue: [{ misil: 'frente', n: 1, consigna: 'tutC_misFrente' }]   /* (26/11, el autor: "con un esquive es suficiente") */, remate: 'TUT2_MISIL_FRENTE_OK' },
  // EL FRENO (25/12, el autor via DEMO: "El tutorial nunca te presenta el freno, qiuza podria ir como forma de esquive y qe te enseñe a
  // combinarlo"): el de atras se pierde FRENANDO (la cobra; `con`: otra pirueta lo esquiva igual, pero no cuenta y sale otro), y
  // despues el freno COMBINADO: frenar y dar la vuelta, el mortal. Paso nuevo, con su «no, asi no»: a la tercera se pasa igual
  { dice: 'TUT2_MISIL_COLA', teclas: ['Brake'], misil: 'cola',
    sigue: [{ misil: 'cola', con: 'cobra', consigna: 'tutC_misCola' }], remate: 'TUT2_MISIL_COLA_OK' },
  { dice: 'TUT2_MORTAL', teclas: ['Brake', 'Gas', 'Dive'], misil: 'cola', fallo: ['TUT2_MORTAL_NO1', 'TUT2_MORTAL_NO2', 'TUT2_MORTAL_NO3'],
    sigue: [{ maniobra: 'mortal', desde: 'cobra', consigna: 'tutC_mortal',
      partes: [['Brake', 'tutP_frena', { mv: ['cobra', 'mortal'] }], ['Gas', 'tutP_subi', { mv: ['mortal'] }], ['Dive', 'tutP_baja', { mv: ['mortal'] }]] }], remate: 'TUT2_MORTAL_OK' },
  // LAS CHAFITAS (21/11, el autor: "chafitas no se explican en el tutorial"): con los mismos Harriers armados, la otra
  // forma de sacarse un misil de encima. `chafitas` = las cargas que el paso deja puestas para practicar
  // (26/11, el autor: "inmediatamente de esquivar el primer misil trasero, viene otro y a ese le lanzamos chafitas; para
  // explicar, pausa y el Turco dice…"): sin Harriers — el misil de atras sale primero (`misilPrimero`) y la pausa llega
  // con el misil ya en la cola
  { dice: 'TUT2_CHAFITAS', foco: ['rack'], teclas: ['Chapitas'], chafitas: 3, misil: 'cola', misilPrimero: true, cuando: { misil: true },
    sigue: [{ chafitas: true, consigna: 'tutC_chafitas' }], remate: 'TUT2_CHAFITAS_OK' },
  // EL MOMENTUM, PROBADO (21/11): lanzarlo y esquivar globos con el tiempo lento. (25/12: la segunda vuelta —esperar la recarga y
  // lanzarlo de nuevo— salio para que entre el freno sin alargar la etapa)
  // (26/11: el paso del RASANTE, que prendia los poderes, se mudo a la etapa 1 — ahora los prende este)
  // (2/12, feedback de Mario: "si estás muy alto los esquivás sin hacer nada"): primero BAJAR; los globos salen recien abajo
  // de `bajo` (game.js sembrarBlancos) y el esquive solo cuenta yendo bajo — si subís, la consigna vuelve a pedir bajar (`alto`)
  { dice: 'TUT2_MOMENTUM', poderes: true, teclas: ['Tempo'], llena: ['momentum'], blancos: { tipo: 'balloon', n: 4, linea: true, y: 'avion', paso: 140, bajo: GLOBOS_ALTO },
    sigue: [{ altBajo: GLOBOS_BAJO, consigna: 'tutC_baja', teclas: ['Dive'] }, { momentum: true, consigna: 'tutC_momentum' }, { esquiva: 2, alto: GLOBOS_ALTO, consigna: 'tutC_esquivaMom' }], remate: 'TUT2_MOMENTUM_OK' },
  { dice: 'TUT2_DANO', foco: ['salud', 'nafta'] },
  { dice: 'TUT2_FIN', remate: 'TUT2_FIN_OK' },
];

// LA ETAPA 3 (fase 5): un buque viejo de practica, una pasada con bomba (todas las que hagan falta), la
// vuelta y el aterrizaje. La Chancha no entra: sin nafta en el tutorial no hay nada que cargar.
const ETAPA3 = [
  { dice: 'TUT3_HOLA' },
  // DESPEGAR, TAMBIEN ACA (25/12, el autor: "etapa 3 no le digo de despegar tampoco"): igual que en la 2, solo la consigna
  { dice: 'TUT3_DESPEGUE', foco: ['gas', 'vel'], teclas: ['Mant', '+', 'Gas'],
    sigue: [{ despega: true, consigna: 'tutC_despega', partes: [['Mant', 'tutP_mas60', { gasMin: 0.6 }], ['Gas', 'tutP_despega', { vuelo: true }]] }] },
  // EL RADAR, RECIEN ACA (18/11, el autor: "subir y que aparezca el radar al INICIO del tutorial no tiene sentido;
  // tiene que aparecer DESPUES, cuando explican el concepto"). En las etapas 1 y 2 esta apagado y no se dibuja nada
  // de el; aca se prende: la raya roja, la red, la barra. Nadie sale a buscarte (game.js limpia las estrellas).
  { dice: 'TUT3_RADAR', foco: ['alt'], teclas: ['Gas', 'Dive'],
    // (1/12, el autor: "si tengo que BAJAR, por que dice ARRIBA o ABAJO"): cada consigna con SU mando — `teclas` de la
    // condicion gana sobre la del paso (systems/tutorial.js consigna)
    sigue: [{ altSobre: 24, consigna: 'tutC_radarSube', teclas: ['Gas'] }, { altBajo: 16, consigna: 'tutC_radarBaja', teclas: ['Dive'] }], remate: 'TUT3_RADAR_OK' },
  // EL SECUNDARIO (18/11, "falta explicar cambio de bomba"): el estante, pasar a los tanques y volver a la bomba
  { dice: 'TUT3_SECUND', foco: ['rack', 'nafta'], teclas: ['Secund'],
    sigue: [{ secundaria: 'tanque', consigna: 'tutC_secTanque' }, { secundaria: 'bomba', consigna: 'tutC_secBomba' }], remate: 'TUT3_SECUND_OK' },
  // QUE ES UNA BOMBA (25/12, el autor via FEEDBACK GENTE: "explicacion clara del personaje con GRAFICOS no TEXTO de qe es una bomba y no
  // un misil"): el dibujo lo explica (render/misil_bomba.js). Va aca, recien elegida la bomba y con el buque lejos: pegado a TUT3_BLANCO
  // serian dos pausas seguidas con el buque viniendo
  { dice: 'TUT3_QUE_ES', demo: 'misil_bomba' },
  // LA CHARLA CAMINO AL BUQUE (23/12, el autor: "tarda mucho hasta llegar a la distancia del buque, poner alguna charla entretenida
  // mientras tanto, o usar algunas de las que estan en otra parte"): eran ~36 s sin nada. Va por la radio, sin frenar ni pedir nada, y
  // mientras tanto el camino se acorta (`acerca`: cuanto mas rapido corre la ruta — game.js). El buque espera a que terminen de hablar
  { dice: 'TUT3_CHARLA', acerca: 2.2 },
  // (21/11, el autor: "para lanzarla, stick derecho para arriba y clic R3: eso tiene que explicar el tutorial")
  // (21/11, el autor: "la marca verde de buque debo mostrarla ahi"; "no tenes forma de medir segundos"): el foco va en
  // el SEMAFORO de la suelta (render/blanco.js), que dice cuando soltar sin contar nada
  // (29/11, el autor: "SOLTÁ LA BOMBA SOBRE EL BUQUE confunde: la bomba se suelta EXCLUSIVAMENTE con la mira"): la consigna
  // es BOMBARDEÁ EL BUQUE con el casco y su mira titilando + el R3 (ctrlBombaBuque, render/glifos.js)
  { dice: 'TUT3_BLANCO', cuando: { faltan: 0.35 }, foco: ['ruta'], teclas: ['BombaBuque'], demo: 'bomba', focoPract: ['alt'],   // (29/11: practicando, el altimetro —ponerse a su altura—, no la cinta)   // (27/11: la lamina del stick derecho)   // (25/11: sin semaforo — el foco, la barra de arriba)
    // (sin el altimetro en el foco: la caja va abajo y no tapa el semaforo)
    sigue: [{ suelta: true, consigna: 'tutC_bombardea' }, { pega: true, consigna: 'tutC_hunde' }] },
  // EL ESCAPE, APENAS PEGA LA BOMBA (21/11, el autor: "la explicacion del escape debe estar apenas entra la bomba: pausa y
  // explica, BIEN, AHORA ESCAPA RAPIDO DE LA ZONA. Sin cambio de clima ni tanta transicion"): game.js, en el tutorial,
  // saltea el video del viraje y escapa con una sola estrella
  // LA VUELTA MAS LARGA Y CON ENEMIGOS (25/11, el autor: "la pasada y la vuelta es muy corta… meter mas complejidad en
  // ESCAPA YA, mas enemigos y demas, hasta estar a una distancia considerable como para estar lejos del radar y llamar a
  // la Chancha"): despues de hundirlo hay que ALEJARSE (`pasado`: 0,35 del camino mas alla del buque) con la fase de
  // escape sembrada (abajo, `fases`); recien ahi la nafta y la Chancha
  { dice: 'TUT3_ESCAPE', sigue: [{ hunde: true, consigna: 'tutC_escapa' }, { pasado: 0.35, consigna: 'tutC_aleja' }], remate: 'TUT3_BLANCO_OK' },
  // LA NAFTA Y LA CHANCHA (18/11, "falta explicar combustible y recarga"): el tanque baja y la Chancha lo llena
  { dice: 'TUT3_NAFTA', foco: ['nafta'], nafta: 15 },
  // (2/12, el autor: "cuando carga la nafta todo esta opaco; deberia marcar con color y zoom el indicador de combustible"):
  // la NAFTA entra al foco con la Chancha — el iconito solo dejaba velado el reloj que se llena
  { dice: 'TUT3_CHANCHA', foco: ['chancha', 'nafta'], teclas: ['Chancha'], llena: ['chancha'],
    // (28/11: pedida, en verde, y AHORA ESPERÁ)
    sigue: [{ chanchaPedida: true, consigna: 'tutC_chancha' }, { chancha: true, consigna: 'tutC_chanchaEspera' }], remate: 'TUT3_CHANCHA_OK' },
  // (21/11, el autor: "las demas piruetas no hace falta que me abras opciones; que las busque en controles y listo"):
  // se nombran y nada mas — sin abrir la pausa ni esperar a que la cierre
  // (27/11, el autor: "Pichon me avisa en la etapa 3 que hay mas piruetas, ya me lo aviso en otro tutorial"): sin TUT3_PIRUETAS
  { dice: 'TUT3_FIN', remate: 'TUT3_FIN_OK' },
];

// LA ETAPA 4 · LAS ISLAS (20/11, el autor: "otra etapa que es cuando llega a la isla y las variantes que haya en la
// isla"; "directo"): arranca ya volando sobre las Malvinas reales (systems/islas/, `islas: true` en la etapa) — la
// llegada desde el pasillo todavia no existe (docs/proyecto/PLAN_ARENA_2.md). Lo que las islas tienen distinto: el
// rumbo y la brujula, la altura desde el suelo, las zonas de radar, los Harriers, el clima y el frio, el MAPA de la
// pausa, la base costera y la eyeccion.
const ETAPA4 = [
  // (27/11, el autor: "en la etapa 4 es solo para presentar la isla. Esto es Malvinas. Usa lo que sabes, busca la base
  // costera, apunta con la caida de la bomba y lanzala!"): la presentacion, la base y el cierre. El rumbo, el relieve, el
  // radar, los Harriers, el mapa y la eyeccion se fueron (sus escenas quedan sin usar)
  { dice: 'TUT4_HOLA' },
  // (27/11, el autor: "explica lo de los radares y las zonas, si; y la parte de Harriers tambien… pero el jugador ya sabe
  // manejarse contra Harriers"): el cartel de ZONA RADAR y que te persiguen, en una pausa corta
  { dice: 'TUT4_RADAR', foco: ['radar', 'alt'] },
  // (2/12, el autor: "la marca deberia aparecer unicamente si estas cerca, despues de que el tutorial te indique buscar en la
  // brujula"): `marcaCerca` — desde este paso, la marca del objetivo en pantalla, y solo a MARCA_CERCA m (game.js)
  { dice: 'TUT4_BLANCO', marcaCerca: true,
    sigue: [{ suelta: true, consigna: 'tutC_sueltaBase' }, { objIslas: true, consigna: 'tutC_baseIslas' }], remate: 'TUT4_BLANCO_OK' },
  { dice: 'TUT4_FIN' },   // (16/12, el autor via DEMO: sin el remate TUT4_FIN_OK —"volvé"—: sigue directo el vuelo libre; la escena queda sin usar)
  // EL VUELO LIBRE DE LAS ISLAS (16/12, el autor via DEMO: "cuando termina, sugerir que puede seguir volando lo que quiera y terminar
  // la etapa cuando quiera"): como TUT1_LIBRE, la etapa no se cierra sola — se termina desde la PAUSA (TERMINAR ETAPA)
  // …Y MIENTRAS TANTO, LA CHARLA (24/12): cada tema una vez, por radio y sin frenar. `si` = lo que tiene que pasar (game.js, la foto `isla`); los
  // primeros son del momento y salen apenas la radio se calla; los `calma` esperan un rato en silencio y sin nadie encima. En orden de urgencia
  { dice: 'TUT4_LIBRE', teclas: ['Pause'], libre: true,
    charla: [{ id: 'TUT4_ENCIMA', si: 'encima' }, { id: 'TUT4_VISTO', si: 'vienen' }, { id: 'TUT4_EYECCION', si: 'roto', o: 240, cartel: ['tutC_eyecta', 'Eyecta'] },
      { id: 'TUT4_SEAWOLF', si: 'wolf' }, { id: 'TUT4_SEACAT', si: 'cat' }, { id: 'TUT4_TRABADA', si: 'trabada', queda: true }, { id: 'TUT4_NO_ESTALLO', si: 'noEstallo', queda: true },
      { id: 'TUT4_CHANCHA', si: 'medioTanque', calma: true }, { id: 'TUT4_PISTA', si: 'pista', calma: true }, { id: 'TUT4_RELIEVE_CH', si: 'tierra', calma: true }],
    sigue: [{ termina: true, consigna: 'tutC_libre' }] },
];

export const TUTORIAL_ETAPAS = [
  // (21/11, el autor: "karera2 en la etapa 1 del tutorial")
  { ...base, id: 'tut1', etapa: 1, name: 'DESPEGAR Y VOLAR', despegueJugable: true, musica: 'original:fiel_de_plata',
    desc: { es: 'Potencia, poscombustión, altura y el agua. Lo justo para no caerse.', en: 'Power, afterburner, altitude and the sea. Just enough not to fall.' },
    // (su propia fase: SOLO OLAS — sin pajaros ni nada mas en la primera etapa)
    fases: [{ tipo: 'rasante', hasta: 1, solo: ['ola'], bombs: 0, bidones: false }],
    cfg: P({ sky: 'dawn', terrain: 'sea' }), pasos: ETAPA1,
    sinBombas: true,   // (30/11, el autor: "la etapa 1 indica que tengo puesto bombas, no es asi": solo los tanques — game.js)
    // LO QUE LA ETAPA 1 NO ENSEÑA, APAGADO (29/11, el autor: "dejar habilitados solo los botones que se usan ahi… el
    // MOMENTUM no se explica en la etapa 1 y confunde"): game.js `tutVeda`. De las piruetas, solo las de la sal
    veda: ['momentum', 'canon', 'secundaria', 'chafitas', 'chancha', 'piruetas'], piruetasOk: [],   // (1/12: la sal ya no va con piruetas)
    // los consejos de la pantalla del final (screens.drawResults); «⟦PAUSA⟧», «⟦Gun⟧»… se dibujan como el boton o la tecla
    // segun el aparato (5/12, el autor: "ajustar los consejos con iconos claros dependiendo si es teclado o joystick")
    consejos: { es: ['Volá a menos de 5 metros del agua, sin tocarla: eso es ir al rasante.', 'La poscombustión se carga con la potencia baja. En rojo, no carga.', 'Con ⟦PAUSA⟧ ves todos los botones, en CONTROLES.'],
      en: ['Fly under 5 meters above the sea without touching it: that is flying rasante.', 'The afterburner recharges at low power. In the red, it does not.', 'Press ⟦PAUSA⟧ to see every button, in CONTROLS.'] } },
  // (las etapas 2 y 3 todavia son el tramo vacio de la fase 1: sus pasos llegan en las fases 4 y 5)
  { ...base, id: 'tut2', etapa: 2, name: 'PELEAR', musica: 'original:tangalfa',   // (21/11, el autor: "tangalfa para la etapa 2")
    desc: { es: 'El cañón, los Harriers, los misiles y la concentración.', en: 'The cannon, the Harriers, the missiles and focus.' },
    cfg: P({ sky: 'clear', terrain: 'sea' }), pasos: ETAPA2,   // (los poderes los prende el paso del MOMENTUM)
    consejos: { es: ['Mantené ⟦Gun⟧ un momento y soltá: de corrido se calienta; de a un tiro, puede trabarse.', 'Ponete en la línea del blanco antes de tirar.', 'Hay más de veinte piruetas: las ves todas en ⟦PAUSA⟧ → CONTROLES → PIRUETAS.'],
      en: ['Hold ⟦Gun⟧ briefly, then release: nonstop fire overheats it, single shots can jam it.', 'Line up with the target before you fire.', 'There are over twenty stunts: see them all in ⟦PAUSA⟧ → CONTROLS → STUNTS.'] } },
  { ...base, id: 'tut3', etapa: 3, name: 'LA PASADA Y LA VUELTA', musica: 'original:malambomb',   // (21/11, el autor: "etapa 3 malambo")
    desc: { es: 'La bomba, la vuelta y el aterrizaje.', en: 'The bomb, the way home and the landing.' },
    // EL BUQUE: un casco viejo, quieto y sin defensa, y todas las pasadas que hagan falta. Con vuelta: al
    // pegarle se vuelve, y al llegar, la aproximacion final de siempre (systems/fases.js `llegaste`)
    goal: { kind: 'ship', ship: 'CASCO DE PRÁCTICA', dist: 9000 }, climax: 'suelta', pasadas: 99, defensa: 'cat', unGolpe: true,   // (21/11: con su zona de corto alcance y sus 20 mm; y la bomba que pega, hunde)
    // la BRP y la ventana mas ancha (18/11, "tiro la bomba bien y no le pega"); con nafta y la Chancha para la vuelta
    bomba: 'brp', dificultad: 'tutorial', chancha: true, chanchaMinT: 0,   // (la ventana mas ancha: data/blanco.js HOLGURA)
    fases: [
      { tipo: 'transito', hasta: 0.2, solo: MAR, bombs: 0, bidones: false },
      { tipo: 'rasante', hasta: 0.85, solo: MAR, bombs: 0, bidones: false },
      { tipo: 'blanco', hasta: 1, solo: MAR, bombs: 0, bidones: false },
      // (25/11) el ESCAPE con enemigos —olas, pajaros y Harriers— hasta 1,35; despues, mar calmo para la Chancha y la llegada
      // (27/11, el autor: "permitamos que el jugador pueda escapar al menos en el tutorial"): menos cosas y sin Harriers
      { tipo: 'vuelta', hasta: 1.35, obstacles: 0.35, caza: 0, bombs: 0, bidones: false },
      { tipo: 'vuelta', hasta: 2, obstacles: 0, caza: 0, bombs: 0, bidones: false },
    ],
    aviones: [{ ...AVION[0], carga: 'tanques_bomba' }],
    cfg: P({ sky: 'dusk', terrain: 'sea', carga: 'tanques_bomba', radar: 'normal', fuelOn: true, fuelScale: 0.2, momentum: true }), pasos: ETAPA3,   // (sin poderes: el RASANTE te clava al ras y no deja subir a soltar la bomba)
    consejos: { es: ['Volá por debajo del nivel del radar: si lo pasás, te ven.', 'Soltá la bomba con ⟦TiraB⟧ cuando la mira titila en verde.', 'Ya podés volar el LIBRO DE VUELO, en HISTORIA.'],
      en: ['Stay under the radar line: cross it and you get burned.', 'Drop the bomb with ⟦TiraB⟧ when the sight blinks green.', 'You can now fly the FLIGHT LOG, in CAMPAIGN.'] } },
  // (21/11, el autor: "etapa de islas: fernetardo + virus rasante + carnavalitox + chamoide"): en ese orden, y vuelve a empezar
  { ...base, id: 'tut4', etapa: 4, name: 'LAS ISLAS', islas: true,
    musica: 'lista:original/instrumental/fenretardo.mp3|original/instrumental/virus_rasante.m4a|original/instrumental/carnavalitox.mp3|original/instrumental/chamoide.m4a',
    desc: { es: 'Aprendé a sobrevolar las islas.', en: 'Learn to fly over the islands.' },
    // DESPEGANDO DE PUERTO ARGENTINO (23/11, el autor: "en la etapa 4 debe aparecer el avion despegando en las islas, para
    // no aparecer directamente en conflicto"): el despegue de siempre y, al levantar, sobre la pista de la BAM MALVINAS,
    // en cobertura nuestra — el mismo arranque que el SOBREVUELO de JUEGO RAPIDO (`desdePuerto`, data/islas_teatro.js
    // SOBREVUELO). Antes arrancaba en vuelo sobre el estrecho de San Carlos. Con bomba y el radar del pasillo; sin nafta
    // (la Chancha ya se enseño). Un solo tramo largo: la etapa la cierran los pasos, como las otras
    bomba: 'brp', dificultad: 'facil', desdePuerto: true,
    aviones: [{ ...AVION[0], carga: 'tanques_bomba' }],
    // (25/11, el autor: "no engancha bien entre el despegue y la isla, despeguemos DIRECTAMENTE en la isla, no secuencia"):
    // ya no hay carrera en la pista del pasillo y salto al mapa — arranca en el aire, recien levantado sobre la cabecera de
    // la BAM MALVINAS, con el tren todavia abajo (game.js `abrirTutorial`)
    // (27/11, el autor: "la etapa 4 ya deberia poder llamarlo… ya funcionaria normal"): nafta y Chancha como en el juego
    chancha: true, chanchaMinT: 0,
    // (27/11, el autor: "en isla dura MUY POCO el combustible, tiene que durar lo suficiente como para poder ir recargando"):
    // sin escala era la del pasillo de medio minuto (FUEL_RATE: ~31 s de tanque). Con NAFTA_ISLAS, ~5 min
    cfg: P({ sky: 'cloudy', terrain: 'sea', start: 'air', carga: 'tanques_bomba', radar: 'normal', fuelOn: true, fuelScale: NAFTA_ISLAS, momentum: true }), pasos: ETAPA4,
    consejos: { es: ['En las islas la altura se mide desde el suelo: el cerro te la come.', 'Con ⟦PAUSA⟧ abrís el MAPA: marcá un punto y seguí la brújula.', 'Escarcha en los relojes: tenés hielo. Bajá, que cerca del mar hace menos frío.'],
      en: ['On the islands altitude is measured from the ground: hills eat it.', 'Press ⟦PAUSA⟧ for the MAP: mark a point and follow the compass.', 'Frost on the gauges means ice. Go lower: it is warmer near the sea.'] } },
];

// ---------------------------------------------------------------------------------------------
// LO QUE DICEN (borrador). Mismo formato que data/story.js; game.js las suma a SCENES.
// POCO TEXTO EN LAS ISLAS (24/12, etapa 4; las otras tres gustaron como estaban; el autor: "esta volando un avion y viendo 400 controles, no puede leer un textazo A MENOS qe se pause"; "los textos qe no se puedan
// reducir, van a pausa"; "pero tienen qe ser los menos"): `B` = en vuelo, una frase corta; `T` = pausa, solo la bienvenida, una lamina o señalar algo
// NINGUNA LINEA NOMBRA UN CONTROL (24/12, el autor: "Literalmente ningun chat de dialogo deberia estar atado a los controles"; "Los controles se
// muestran en mensajes separados"): lo dibuja la consigna (`teclas`), la lamina o el `cartel` del paso. Lo cuida tools/unit.js
const T = (personaje, cara, es) => ({ personaje, cara, hold: 0, es, en: EN_MISIONES[es] || '' });
// LA CHARLA QUE NO ENSEÑA (21/11, el autor: "los dialogos que no son importantes y son solo pelea entre el Turco y el
// Pichon, que sean INGAME"): la linea va por la radio en vuelo, sin frenar el juego (systems/tutorial.js `ingame`)
const B = (personaje, cara, es) => ({ ...T(personaje, cara, es), ingame: true });
const TURCO = 'EL TURCO', PICHON = 'PICHÓN';
const escena = (id, ...lineas) => ({ id, tipo: 'LECCION', titulo: id,
  lineas: lineas.map((l, i) => ({ id: id + '_' + String((i + 1) * 10).padStart(3, '0'), ...l })) });
const banco = (id, ...lineas) => ({ ...escena(id, ...lineas), tipo: 'AVISO' });

// (23/11, el autor: "evitemos tanta charla, frases cortas; cuando debaten entre ellos va en dialogo in game; no debe
// suceder nunca que un dialogo pausa se pise con un in game"): la PAUSA (`T`) es una o dos frases cortas con lo que
// ENSEÑA; la charla entre el Turco y el Pichon va por la radio en vuelo (`B`). El motor no abre una pausa mientras la
// radio hable o tenga algo en cola (systems/tutorial.js + core/radioVN.js `ocupada`).
const LISTA = [
  escena('TUT1_HOLA',
    T(TURCO, 'turco_radio_sonrisa', 'Hola, Tero. Acá Turco. Tas listo pa vola?,vamo a probà tu pajarraco.'),
    B(PICHON, 'pichon_radio_ruborizado', 'Y yo te asisto por radio. Me leí el manual. Dos veces.'),
    B(TURCO, 'turco_radio_ceja', 'Los manuales no vuelan, changuito.')),
  escena('TUT1_MANDO',
    T(PICHON, 'pichon_radio_explicando', 'Mirá los mandos antes de salir. En la pausa están todos.')),
  escena('TUT1_DESPEGUE',
    T(TURCO, 'turco_radio_escucha', 'Para despegar, aumentá la potencia arriba del 60 % y, cuando agarre velocidá, tirá pa\' arriba y mándale mecha.'),
    B(PICHON, 'pichon_radio_explicando', 'Con menos del 60 % de potencia no levanta.')),   // (9/12: REGULADOR — rota a VR_REG con la palanca en GAS_MIN_REG y el stick arriba; no levanta solo)
  escena('TUT1_DESPEGUE_OK', T(PICHON, 'pichon_radio_entusiasmado', 'Despegaste. Como dice el manual.')),
  escena('TUT1_POTENCIA',
    // (22/12: las dos pausas en una, y al dia: recalienta desde REGULADOR.CALIENTA_DESDE, 90 %, y al pasarse el motor se corta)
    T(PICHON, 'pichon_radio_explicando', 'Esta es la potencia del motor: más potencia, más velocidad. En 18 % o menos empezás a caer. Arriba del 90 % por mucho tiempo, el motor recalienta y se corta.')),   // (9/12, el autor, textual la primera; sin la del Turco del 100 %: ya lo dice)
  escena('TUT1_GAS',
    T(TURCO, 'turco_radio_escucha', 'Arriba subí, abajo bajá. Soltá y se queda. Subí un poquito.'),
    B(PICHON, 'pichon_radio_timido', 'Técnicamente es el timón de profundidad…'),
    B(TURCO, 'turco_radio_ojos_cielo', '¿Qué dice? Dale culiao, metele Tero.')),
  escena('TUT1_GAS_OK', T(TURCO, 'turco_radio_aprueba', 'Ahi, ahi. Bien.')),
  escena('TUT1_PICADA',
    T(PICHON, 'pichon_radio_explicando', 'Ahora bajá. Mirá la aguja de la altura: el agua no se toca.')),
  escena('TUT1_PICADA_OK', T(PICHON, 'pichon_radio_nervioso', 'El mar está más cerca de lo que parece.')),
  // (23/11: el GAS MODO SUAVE — solo si se juega con ese modo, `vert`; el dialogo NO nombra el modo, explica como
  // vuela: el autor, "no hablemos de SUAVE… expliquemos tal cual")
  escena('TUT1_SOSTEN',
    T(PICHON, 'pichon_radio_explicando', 'Cada vez que llevás la potencia a 100, el avión toma potencia vertical y se mantiene en su altura lo que dure la barra de potencia.'),
    T(PICHON, 'pichon_radio_explicando', 'Cuando la barra de potencia llega a cero, el avión sigue planeando pero comienza a descender.'),
    // (6/12, el autor: "agregar cuando habla del gas, si se mantiene en 100 mucho tiempo recalienta y sube"; GAS_TOPE)
    T(PICHON, 'pichon_radio_explicando', 'Si lo dejás clavado en 100, el motor recalienta y el avión empieza a subir.')),
  escena('TUT1_SOSTEN_OK', T(TURCO, 'turco_radio_aprueba', 'Eso. Así se vuela sin subi y bajá cada 2 segundos.')),
  escena('TUT1_RASANTE',
    T(PICHON, 'pichon_radio_explicando', 'Ahora bajá hasta casi tocar el agua: a menos de 5 metros.'),
    B(TURCO, 'turco_radio_grito', '¡OJO! Si la tocás a esa velocidá, te hace pingo.')),   // (24/12: el aviso de las olas se mudo a TUT2_RASANTE_OK, que es cuando vienen)
  escena('TUT1_RASANTE_OK',
    T(PICHON, 'pichon_radio_entusiasmado', '¡Eso se llama VUELO RASANTE! Pegado al agua, abajo de todo, donde nadie te espera.'),
    T(TURCO, 'turco_radio_orgullo', 'Rasante, ura. Ha sido así como volamos todos acá.')),
  // (23/11, el autor, textual: "en los bordes de la pantalla vas a ver salitre…")
  escena('TUT1_SAL',
    // (1/12, el autor: "toda la parte de las nubes que te limpian es innecesaria: que diga SUBÍ POR ENCIMA DE LOS 450 METROS
    // y listo"): queda el aviso del Turco; lo que hay que hacer lo dice la consigna
    T(TURCO, 'turco_radio_grito', '¡Pará, ura! Mirá el vidrio: se te ha llenao de salitre.')),
  escena('TUT1_SAL_BAJA',
    T(TURCO, 'turco_radio_aprueba', 'Limpito el vidrio culiao. Ahora bajá vertical, que acá arriba te ven hasta la tanga.'),
    T(PICHON, 'pichon_radio_explicando', 'Igual que para subir, pero al revés: primero la COBRA y, con la trompa parada, en picada.')),
  escena('TUT1_MANDOS',
    T(PICHON, 'pichon_radio_explicando', 'Estos son todos tus mandos. Si te olvidás de alguno, están en la pausa.')),
  escena('TUT1_SAL_OK', T(PICHON, 'pichon_radio_alerta', 'Ahora sí. Volvé a rasante, que a esa altura el radar enemigo ya te vió.')),
  escena('TUT1_HIELO',
    T(TURCO, 'turco_radio_desconfiado', '¿Notás pesado al avión? El frío y las nubes te generan hielo en las alas. Prestá atención a la temperatura cada tanto.'),
    T(PICHON, 'pichon_radio_explicando', 'Si subís por encima de las nubes la temperatura va bajando; cerca del mar es más templada. Volvé a rasante y el hielo se derrite.'),
    B(PICHON, 'pichon_radio_pensativo', 'El clima cambia todo el tiempo. Mirá el cielo antes de salir.')),
  escena('TUT1_HIELO_OK', T(PICHON, 'pichon_radio_sonrisa', 'Se derritió. Por eso volamos rasante.')),
  escena('TUT1_TABLERO',
    T(TURCO, 'turco_radio_escucha', 'Esto es lo importante: velocidá, horizonte, altura y potencia. Lo demás, de reojo: si el marco de un reloj titila en rojo, ahí tenés el problema.'),
    B(TURCO, 'turco_radio_orgullo', 'Los relojes los he calibrao yo. Tamos chelo.')),
  escena('TUT1_ESQUIVAR',
    T(PICHON, 'pichon_radio_explicando', 'Si algo viene de frente, deslizate al costado.'),
    B(TURCO, 'turco_radio_sonrisa_escondida', 'Pa los dos lao, que el avión no es rengo.')),
  escena('TUT1_ESQUIVAR_OK', T(PICHON, 'pichon_radio_risa', '¡Perfecto! Bueno, casi.')),
  escena('TUT1_ROLAR',
    T(PICHON, 'pichon_radio_explicando', 'Rolar: girás sobre tu eje. El horizonte te dice cómo quedaste.'),
    B(TURCO, 'turco_radio_resoplido', 'Y volvé derecho, que wa chuña.')),
  escena('TUT1_ROLAR_OK', T(TURCO, 'turco_radio_sonrisa_escondida', 'Bien. No he chuñao. Te salvaste.')),
  escena('TUT1_OLAS',
    T(TURCO, 'turco_radio_desconfiado', 'Vienen olas: esquivalas o pasales por arriba. Una sola te descuajeringa.')),
  escena('TUT1_OLAS_OK', T(PICHON, 'pichon_radio_sonrisa', 'Ni una pluma, Tero.')),
  escena('TUT1_TURBO',
    T(PICHON, 'pichon_radio_explicando', 'Poscombustión: mucha más velocidad, pero gasta el triple.'),
    // (30/11: la carga de la poscombustion vive en el reloj de la VELOCIDAD — render/hud.js abArco)
    T(TURCO, 'turco_radio_escucha', 'La rayita azul de la velocidad es lo que te queda de poscombustión: se gasta y se carga sola. No es tanta ciencia culiao.'),
    B(TURCO, 'turco_radio_ceno', 'Por eso mirá el combustible carnero. No es de adorno.')),
  escena('TUT1_TURBO_OK', T(TURCO, 'turco_radio_aprueba', 'Bien culiao. Largalo, que te chupa el combustible ura')),
  escena('TUT1_TURBO_REG',
    T(PICHON, 'pichon_radio_explicando', 'Poscombustión: mucha más velocidad, pero gasta el triple. Solo prende con la potencia en amarillo o en rojo, arriba del 50 %.'),
    T(TURCO, 'turco_radio_escucha', 'La rayita azul de la velocidá es la carga. Con la potencia baja se carga ligerito; en amarillo, apenas; en rojo, nada, ura.')),
  escena('TUT1_TURBO_REG_OK', T(TURCO, 'turco_radio_aprueba', 'Eso. Bajás pa\' cargar, subís pa\' meterle mecha. No es tanta ciencia, changuito.')),
  escena('TUT1_PAUSA',
    B(TURCO, 'turco_radio_escucha', 'Si te olvidás de algo, podés pausar. Ahí ta to ordenao.')),
  escena('TUT1_PAUSA_OK', T(TURCO, 'turco_radio_sonrisa', 'Bien. Seguimo.')),
  escena('TUT1_FIN',
    T(TURCO, 'turco_radio_escucha', 'Arriba está la barra de ruta. Te dice cuánto falta y pa dónde. Por hoy, estamo.'),
    B(PICHON, 'pichon_radio_timido', 'Mañana, las armas. Tengo ideas para el cañón…'),
    B(TURCO, 'turco_radio_ojos_cielo', 'Chango tonto, ya ti dicho… eso no se puede… pero… mañana me mostrás.')),   // (27/11: en un solo mensaje)
  escena('TUT1_FIN_OK', T(TURCO, 'turco_radio_sonrisa_escondida', '…Bueno. Mañana me mostrás.')),
  escena('TUT1_LIBRE',
    T(TURCO, 'turco_radio_sonrisa', 'Volá como quierá. Pa terminar: pausa, TERMINAR ETAPA.')),
  escena('TUT2_HOLA',
    T(TURCO, 'turco_radio_ceno', 'Hoy, el cañón. Lo he limpiao anoche, no me lo ensucié.'),
    B(PICHON, 'pichon_radio_ruborizado', 'Pusimos globos de práctica. Les dibujé caritas.'),
    B(TURCO, 'turco_radio_resoplido', 'Esas caritas pingo… tonto grande ya.')),
  escena('TUT2_DESPEGUE'),   // (25/12: sin lineas a proposito — solo la consigna)
  escena('TUT2_CANON',
    T(TURCO, 'turco_radio_escucha', 'Tira pa donde apunta la nariz de tu avión. Ponete de frente a la misma altura y vaciales el cargador.'),
    T(PICHON, 'pichon_radio_explicando', 'Rompelos o esquivalos. Si tirás de corrido, el cañón se calienta y se traba.')),
  escena('TUT2_CANON_OK', T(TURCO, 'turco_radio_carcajada', 'Ahi tan los diez. Vamo lo pibe.')),
  // (por radio, sin frenar, cuando el cañon se traba en TUT2_CANON — systems/tutorial.js `alTrabar`)
  escena('TUT2_CALOR',
    // (24/12: vale para las dos trabas, el calor y el TIRO_SUELTO de data/tuning.js — rafagas de 1 o 2 tiros)
    B(PICHON, 'pichon_radio_explicando', 'Se trabó, ya se destraba solo. Mantené un momento y soltá: ni de corrido ni de a un tiro, Tero.'),
    B(PICHON, 'pichon_radio_pensativo', 'La temperatura afecta al cañón: por ejemplo, el frío lo traba.')),
  escena('TUT2_HARRIER',
    T(TURCO, 'turco_radio_grito', 'Atento ura, Harriers. Vienen de frente, ligero, y van a buscar tu retaguardia.'),
    T(PICHON, 'pichon_radio_alerta', 'Tratá de evitar que pasen detrás tuyo: ponete de frente y tirales antes de que te pasen.')),
  escena('TUT2_HARRIER_OK', T(PICHON, 'pichon_radio_entusiasmado', '¡Los bajaste! Así: de frente, antes de que te pasen.')),
  escena('TUT2_TONEL',
    T(PICHON, 'pichon_radio_explicando', 'Para esquivar los obstáculos de frente podés hacer una pirueta. Probá un tonel: una vuelta entera, para el lado que quieras.')),
  escena('TUT2_TONEL_OK', T(TURCO, 'turco_radio_carcajada', 'Mesejante sabandija.')),
  // (23/11: el misil de frente y el de atras — BORRADOR, espera el OK del autor)
  escena('TUT2_MISIL_FRENTE',
    // (26/11, el autor: "una vez que lo hace y el Turco dice BIEEEN URAA, que Pichon diga…"): el remate es una sola
    // linea, asi que la del Pichon abre el paso siguiente, por radio
    B(PICHON, 'pichon_radio_risa', '¡Eso es un tonel! Hay más de veinte piruetas: las ves todas en la pausa.'),
    B(PICHON, 'pichon_radio_alerta', '¡Misil de frente! Esquivalo.')),
  escena('TUT2_MISIL_FRENTE_OK', T(TURCO, 'turco_radio_aprueba', 'Me cagué todo. Pasó de largo, chango.')),
  escena('TUT2_MISIL_FRENTE_NO1', B(PICHON, 'pichon_radio_preocupado', 'No, así no. Correte al costado.')),
  escena('TUT2_MISIL_FRENTE_NO2', T(PICHON, 'pichon_radio_explicando', 'Así tampoco. Va derecho a donde estabas: correte bien al costado y quedate ahí. O hacé una pirueta cuando lo tengas encima.')),
  escena('TUT2_MISIL_FRENTE_NO3', B(PICHON, 'pichon_radio_sonrisa', 'Dejá, ya te va a salir. Seguimos.')),
  escena('TUT2_MISIL_COLA',
    // (26/11, el autor: "ahi inmediatamente…"): una sola linea, por radio, sin frenar
    B(PICHON, 'pichon_radio_alerta', '¡Sidewinder atrás! Frená de golpe, que se pasa de largo.')),
  escena('TUT2_MISIL_COLA_OK', T(TURCO, 'turco_radio_carcajada', '¡Se fue de largo! Ya está.')),
  escena('TUT2_MISIL_COLA_TEDIO', B(PICHON, 'pichon_radio_explicando', 'Te alcanzó. Frená antes de que llegue. Ahí va otro.')),
  escena('TUT2_MORTAL', B(PICHON, 'pichon_radio_alerta', '¡Viene otro! Ahora combiná: frená, subí y bajá enseguida.')),
  escena('TUT2_MORTAL_OK', T(PICHON, 'pichon_radio_entusiasmado', '¡Eso es un mortal! Las piruetas se combinan.')),
  escena('TUT2_MORTAL_NO1', B(PICHON, 'pichon_radio_preocupado', 'No, así no. Apenas frena, subí y bajá.')),
  escena('TUT2_MORTAL_NO2', B(PICHON, 'pichon_radio_explicando', 'Así tampoco. Más rápido: con la trompa arriba, subí y bajá.')),
  escena('TUT2_MORTAL_NO3', B(PICHON, 'pichon_radio_sonrisa', 'Dejá, ya te va a salir. Seguimos.')),
  escena('TUT2_CHAFITAS',
    T(TURCO, 'turco_radio_grito', 'Lanzá chaff para perderlo. Si la luz azul está prendida, te quedan.'),
    B(PICHON, 'pichon_radio_ruborizado', 'Chafitas, Turco. Les puse de nombre chafitas.')),
  escena('TUT2_CHAFITAS_OK', T(TURCO, 'turco_radio_sonrisa_escondida', 'Que dice? Chafitas…')),
  // (23/12, el autor: "esta diciendo de que es indestructible. Eso lo habiamos cambiado"): lo que hace hoy — RAS_LIBRE, data/tuning.js
  escena('TUT2_RASANTE',
    // (27/11, el autor, textual; los segundos son AGU.CARGA de core/aguante.js —el autor escribio 6, el juego pide 4—; va como numero por el lint de capas)
    T(PICHON, 'pichon_radio_explicando', `Cuando te mantengas en rasante aparecerá una barra naranja: PERFECTO. Si mantenés esa altura por ${CARGA_PERF} segundos, podés armar el RASANTE perfecto.`),
    T(TURCO, 'turco_radio_escucha', 'Luego de los 4 segundos, aparece otra barra con una zona amarilla. Dale justo cuando la aguja pase esa zona. Cada acierto es una carga.'),
    T(PICHON, 'pichon_radio_explicando', 'Cada acierto llena una carga del poder RASANTE. Cuando lo completás, el radar te pierde y el cañón tira solo. Pero esquivá: los golpes duelen igual.')),
  escena('TUT2_RASANTE_OK', T(PICHON, 'pichon_radio_risa', '¡Eso es RASANTE! El radar no te ve. Si viene una ola, esquivala de costado o subí un toque.')),
  escena('TUT2_RAS_ESQUIVA',
    T(TURCO, 'turco_radio_desconfiado', 'No te hace inmortal: esquivá los globos en rasante.')),
  escena('TUT2_RAS_ESQUIVA_OK', T(TURCO, 'turco_radio_aprueba', 'Más aciertos, más rasante. Ese es el negocio.')),
  escena('TUT2_MOMENTUM',
    // (24/12) BOOST_PIERDE: es al PRENDERLA. Va aca y no con el misil atras: ahi prenderla cumplia el paso sin hacer la pirueta
    B(PICHON, 'pichon_radio_explicando', 'Otra forma: con el misil atrás, prendé la poscombustión de golpe y puede que te pierda.'),
    T(PICHON, 'pichon_radio_explicando', 'La concentración: la activás y el tiempo se pone lento, y vos te movés más rápido. Hay dos cargas: se llenan de a una. Con las dos llenas, activala otra vez y te dura el doble.'),
    B(TURCO, 'turco_radio_escucha', 'Como cuando uno se concentra en serio: todo pasa despacito.')),
  escena('TUT2_MOMENTUM_OK', T(PICHON, 'pichon_radio_entusiasmado', 'De película, ¿no?')),
  escena('TUT2_DANO',
    T(TURCO, 'turco_radio_escucha', 'Si te pegan, lo sufre la chapa: ese reloj. Si baja mucho, volvé.'),
    B(PICHON, 'pichon_radio_explicando', 'Y el combustible es lo que te trae de vuelta.'),
    B(TURCO, 'turco_radio_orgullo', 'Lo que te trae de vuelta soy yo, que arreglo los pajarracos mas rotos quel pingo.')),
  escena('TUT2_FIN',
    T(TURCO, 'turco_radio_sonrisa', 'Mañana metemos bombástic.'),
    B(PICHON, 'pichon_radio_timido', 'Tengo una idea para la antiaérea, Turco…'),
    B(TURCO, 'turco_radio_ojos_cielo', 'Basta culiao, so sordo?…')),
  escena('TUT2_FIN_OK', T(PICHON, 'pichon_radio_oops', 'Ya sé, ya sé. Mañana le muestro.')),
  escena('TUT3_HOLA',
    T(TURCO, 'turco_radio_desconfiado', 'Hoy la pasada de verdá. Te he colgao una bomba de práctica. Feliz navidad.')),
  escena('TUT3_DESPEGUE'),   // (sin lineas: solo la consigna, como TUT2_DESPEGUE)
  escena('TUT3_RADAR',
    T(PICHON, 'pichon_radio_explicando', 'El radar inglés te ve arriba de la raya verde. Subí a verlo y bajá rápido.'),
    B(PICHON, 'pichon_radio_sonrisa', 'Abajo del radar no existimos.')),
  escena('TUT3_RADAR_OK', T(TURCO, 'turco_radio_desconfiado', 'El radar avisa y después te tirà. Tenés poco tiempo para bajar. Ma vale que seas rápido.')),
  escena('TUT3_SECUND',
    T(TURCO, 'turco_radio_escucha', 'Abajo a la derecha está lo que podés soltar: la luz amarilla marca lo elegido. Si largás los tanques ganás velocidà, pero perdés combustible y se apagan sus luces verdes.')),
  escena('TUT3_SECUND_OK', T(TURCO, 'turco_radio_desconfiado', 'Bien. No largués los tanques en vez de la bomba. No seas abombao')),
  escena('TUT3_QUE_ES', T(PICHON, 'pichon_radio_explicando', 'Esto no es un misil: es una bomba, y cae.')),
  // (23/12) es LA CHARLA DEL INVENTO de la campaña (data/story.js M03_INVENTO), textual; la segunda, cortada en el primer punto
  escena('TUT3_CHARLA',
    B(TURCO, 'turco_radio_grito', 'Bajate de ahí, chango. Va a hace\' cagada.'),
    B(PICHON, 'pichon_radio_explicando', 'Es que mire... si le corremos la toma dos dedos y le sacamos este peso muerto de acá, en la salida del rasante gana empuje.'),
    B(TURCO, 'turco_radio_resoplido', 'No, changuito... Bajate.'),
    B(PICHON, 'pichon_radio_verguenza', 'Perdón... Ya me bajo...'),
    B(TURCO, 'turco_radio_ceja', 'A ver... mostrame...')),
  escena('TUT3_NAFTA',
    T(PICHON, 'pichon_radio_preocupado', 'Mirá el combustible: queda poco. Lo gastan la poscombustión, la potencia alta y volar al ras.')),
  escena('TUT3_CHANCHA',
    T(TURCO, 'turco_radio_escucha', 'Llamá a la Chancha, el Hércules cisterna. Bajá la potencia y ponete atrás y abajo de la manguera, quietito: si vas muy ligero, te soltás.')),
  escena('TUT3_CHANCHA_OK', T(TURCO, 'turco_radio_risa', 'La Chancha no falla nunca. Bueno, casi.')),
  escena('TUT3_BLANCO',
    // (24/12, un amigo del autor no pasaba de aca; el autor: "aclarar qe es una bomba y tenes qe subir": "probablemente este muy abajo y
    // se cree qe es un misil"). Antes: «Ponete a su altura», que se leia como ir al ras. En vuelo lo repite la radio (`avisos`, bl_sube…)
    // UNA SOLA LINEA EN PAUSA: con dos, un aviso de radio entre medio demora la segunda y el buque se viene encima (medido)
    T(PICHON, 'pichon_radio_alerta', 'Ahí está el buque. Subí a unos 12 metros, apuntá y, sin dejar de apuntar, ¡soltala cuando la mira titile en verde!'),
    B(PICHON, 'pichon_radio_explicando', 'Desde muy abajo toca el agua antes de llegar. Y en blanco todavía no: esperá el verde.'),
    B(PICHON, 'pichon_radio_sonrisa', 'Si errás, otra pasada. El casco no se va.')),
  escena('TUT3_ESCAPE',
    T(TURCO, 'turco_radio_risa', '¡Le diste! Ahora escapá rasante, que te tiran.')),
  escena('TUT3_BLANCO_OK', T(PICHON, 'pichon_radio_sonrisa', 'A casa.')),
  escena('TUT3_PIRUETAS',
    T(PICHON, 'pichon_radio_explicando', 'Hay más piruetas: las ves todas en la pausa.'),
    B(TURCO, 'turco_radio_ceno', 'Volvé entero, no desfigurao.')),
  escena('TUT3_PIRUETAS_OK', T(PICHON, 'pichon_radio_curioso', 'Algún día las probamos todas.')),
  escena('TUT3_APROX',
    T(PICHON, 'pichon_radio_explicando', 'La pista. Llegá despacio y bajá el tren antes de tocar.')),
  escena('TUT3_APROX_OK', T(TURCO, 'turco_radio_sonrisa', 'En casa. Entero, más o menos.')),
  escena('TUT3_FIN',
    T(TURCO, 'turco_radio_orgullo', 'Ya sabés lo básico, Tero. Ya tas pa vola sobre el Cadillal y el San Javier.'),
    B(PICHON, 'pichon_radio_entusiasmado', 'La primera.'),
    B(TURCO, 'turco_radio_sonrisa', 'Ahora… mate y le canto truco amigo. Meta Pichon, vacía culiao.')),
  escena('TUT3_FIN_OK', T(PICHON, 'pichon_radio_sonrisa', 'Dele, don. Yo cebo.')),
  escena('TUT4_HOLA',
    T(TURCO, 'turco_radio_escucha', 'Esto es Malvinas, Tero. Buscá la base costera y largale la bomba. Te quiero mucho.')),
  escena('TUT4_RUMBO',
    T(PICHON, 'pichon_radio_explicando', 'La brújula: tu rumbo y dónde queda el objetivo. Virá a los dos lados.')),
  escena('TUT4_RUMBO_OK', T(TURCO, 'turco_radio_aprueba', 'Ya sabés pa dónde va la nariz.')),
  escena('TUT4_RELIEVE',
    T(TURCO, 'turco_radio_desconfiado', 'Acá la altura es desde el suelo: un cerro te la come.'),
    T(PICHON, 'pichon_radio_explicando', 'Volá rasante, pegado al relieve, abajo de la raya.')),
  escena('TUT4_RELIEVE_OK', T(PICHON, 'pichon_radio_sonrisa', 'El cerro también te tapa del radar.')),
  escena('TUT4_RADAR',
    T(PICHON, 'pichon_radio_explicando', 'Arriba dice en qué radar estás. En el inglés, a más de 20 metros te ven y salen los Harrier.'),
    B(TURCO, 'turco_radio_aprueba', 'Ya sabés: esquivá el misil o bajalos de un hondazo.')),
  escena('TUT4_HARRIER',
    T(TURCO, 'turco_radio_grito', 'Si te ven, salen los Harrier culiaos. La flecha roja dice de dónde. Que no te da la cabeza papà'),
    B(PICHON, 'pichon_radio_explicando', 'Al Sidewinder: pirueta o chafitas.')),
  escena('TUT4_CLIMA',
    T(PICHON, 'pichon_radio_pensativo', 'Acá el tiempo cambia solo. Con frío y humedad, hielo: buscá aire más templado.')),
  escena('TUT4_MAPA',
    T(PICHON, 'pichon_radio_explicando', 'En el mapa marcás un punto y la brújula te lleva. Marcá la base costera.')),
  escena('TUT4_MAPA_OK', T(TURCO, 'turco_radio_aprueba', 'Ahora seguí la brújula.')),
  escena('TUT4_BLANCO',
    B(PICHON, 'pichon_radio_explicando', 'Descubrimos una base enemiga de este lado. Seguí la brújula.')),
  escena('TUT4_BLANCO_OK', T(PICHON, 'pichon_radio_entusiasmado', '¡Le diste a la base!')),
  // LO QUE SE CUENTA EN EL VUELO LIBRE (24/12, el autor: "En ISLAS no estamos metiendo nada de info"): radio en vuelo, cada una cuando pasa lo
  // suyo (ETAPA4, `charla`). Sin botones en el texto.
  escena('TUT4_RELIEVE_CH',
    B(PICHON, 'pichon_radio_explicando', 'Los 20 metros se cuentan desde el suelo.')),
  escena('TUT4_CHANCHA',
    B(PICHON, 'pichon_radio_explicando', 'La Chancha acá es gratis. Llamala a menos de 460.')),
  escena('TUT4_VISTO',
    B(PICHON, 'pichon_radio_alerta', '¡Te vieron! Diez segundos abajo de 20 metros.')),
  escena('TUT4_ENCIMA',
    B(TURCO, 'turco_radio_grito', "¡Pa' Puerto Argentino, vago! En nuestro radar no se meten.")),
  escena('TUT4_SEACAT',
    B(PICHON, 'pichon_radio_alerta', '¡Sea Cat! Las chafitas no sirven: quebrá temprano.')),
  escena('TUT4_SEAWOLF',
    B(PICHON, 'pichon_radio_alerta', '¡Sea Wolf! Quebrá de costado a último momento.')),
  escena('TUT4_TRABADA',
    B(TURCO, 'turco_radio_ceno', 'Se ha trabao. Tirala de nuevo, vago.')),
  escena('TUT4_NO_ESTALLO',
    B(PICHON, 'pichon_radio_preocupado', 'Le diste, pero no estalló: así no se hunde.')),
  escena('TUT4_PISTA',
    B(PICHON, 'pichon_radio_explicando', 'Acá no se aterriza. En ARCADE sí: cargás y mejorás.')),
  escena('TUT4_EYECCION',
    B(TURCO, 'turco_radio_preocupado', 'Si el avión no da más, saltá antes de pegar, vago.'),
    B(PICHON, 'pichon_radio_preocupado', 'En nuestra zona paga mucho más que en la enemiga.')),
  escena('TUT4_FIN',
    B(TURCO, 'turco_radio_sonrisa', 'Ya conocés las islas. Otra estrellita.'),
    B(PICHON, 'pichon_radio_entusiasmado', 'Ahora sí, lo principal lo sabés.')),
  escena('TUT4_FIN_OK', T(TURCO, 'turco_radio_sonrisa_escondida', 'No sea pelotudo y volvè cajeta. Te wa se pingo yo si no.')),
  escena('TUT4_LIBRE',
    B(TURCO, 'turco_radio_sonrisa', 'Las islas son tuya, ura. Volalas como quierá.')),
  // LOS AVISOS: el avion no se cae, pero el golpe se comenta (una al azar, sin repetir la anterior)
  banco('AV_TUT_AGUA',
    T(TURCO, 'turco_radio_grito', '¡El mar, Tero! Pegao, sí. Adentro, no.'),
    T(PICHON, 'pichon_radio_alerta', 'Eso fue agua salada. ¡Arriba, arriba!'),
    T(TURCO, 'turco_radio_ceno', 'Se ha hecho aca la chapa. Dejá, la enderezo yo después. Subí, carnero.')),
  banco('AV_TUT_CHOQUE',
    T(TURCO, 'turco_radio_neutro', 'ha sio el viento. Seguí.'),
    T(PICHON, 'pichon_radio_pregunta', 'No había viento, Turco. Mirá adelante, Tero.'),
    T(TURCO, 'turco_radio_ceno', '¿So boludo papà? Otro golpe así y te cobro la chapa. Que te pensà que cago arreglos?')),
  // LA PISTA SE TERMINO antes de levantar: se dicen en orden, una por intento
  banco('AV_TUT_PISTA',
    T(TURCO, 'turco_radio_grito', '¡Te has quedao sin pista! Va de nuevo. Arriba del 60 % la potencia, carnero.'),
    T(PICHON, 'pichon_radio_explicando', 'Te faltó velocidad, Tero. Aumentá la potencia arriba del 60 % desde el principio.'),
    T(TURCO, 'turco_radio_grito', 'No lo largué. Hasta ashiiiiba.')),
  banco('AV_TUT_ERRO',
    T(TURCO, 'turco_radio_sonrisa', 'Intentemo otra pasada. Ese casco no se va a ningún lao.')),
  banco('AV_TUT_SUBE', T(PICHON, 'pichon_radio_alerta', '¡Más arriba, Tero! A unos 12 metros.')),
  banco('AV_TUT_BAJA', T(PICHON, 'pichon_radio_alerta', 'Muy alto. Bajá a unos 12 metros.')),
  banco('AV_TUT_ESPERA', T(PICHON, 'pichon_radio_explicando', 'Bien esa altura. Esperá el verde…')),
  banco('AV_TUT_SOLTA', T(PICHON, 'pichon_radio_entusiasmado', '¡Verde! ¡Soltala ahora!')),
  banco('AV_TUT_ERR_BAJO', T(PICHON, 'pichon_radio_preocupado', 'Ibas muy bajo: así la bomba no llega. Esta vez subí a unos 12 metros.')),
  banco('AV_TUT_ERR_ALTO', T(PICHON, 'pichon_radio_preocupado', 'Ibas muy alto. Esta vez bajá a unos 12 metros.')),
  banco('AV_TUT_ERR_ANTES', T(PICHON, 'pichon_radio_preocupado', 'La soltaste antes. Esperá a que la mira se ponga verde.')),
  banco('AV_TUT_ERR_TARDE', T(PICHON, 'pichon_radio_preocupado', 'Se te pasó el verde. Soltala apenas titile.')),
  banco('AV_TUT_ERR_MIRA', T(PICHON, 'pichon_radio_explicando', 'No salió: no estabas apuntando. Apuntá y, sin dejar de apuntar, soltala.')),
  // ROZAR EL AGUA (sin chocar): game.js lo comenta cada tanto
  banco('AV_TUT_ROCE',
    T(TURCO, 'turco_radio_grito', '¡Cuidao, cuidao!'),
    T(PICHON, 'pichon_radio_nervioso', 'Estás rozando. Subí un palmo.'),
    T(TURCO, 'turco_radio_ceno', 'Tené cuidao, que la sal se come la chapa.')),
  banco('AV_TUT_PISO',
    T(TURCO, 'turco_radio_grito', '¿Qué hacé vo? Tero, si me hacés pingo al avión te hago aca, pedazo de culiao.')),
];

export const TUT_SCENES = Object.fromEntries(LISTA.map(s => [s.id, s]));

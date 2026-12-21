// ESTADO COMPARTIDO: lo unico que varios sistemas escriben.
//
// Esto NO es una bolsa donde va todo. La regla que lo mantiene chico:
//   si una variable la escribe UN SOLO sistema, no entra aca — se queda con su sistema.
// Por eso `fireT`, `nextSpawn`, `windT`, `rollCd` y compania no estan: tienen un dueño claro y
// viajan al modulo que los escribe cuando ese modulo se extrae.
//
// Hay dos formas distintas de compartir, y la diferencia es a proposito:
//
//   1. OBJETOS DE IDENTIDAD ESTABLE (cfg, cam, plane, stats) — se exportan directo y se importan
//      por nombre. Nunca se reasignan: se MUTAN. Eso es lo que los hace seguros de compartir
//      entre modulos, porque todos apuntan al mismo objeto para siempre. Reasignar `plane` en
//      vez de mutarlo dejaria a los demas modulos mirando un objeto viejo, y el bug seria mudo:
//      el juego seguiria andando, dibujando un avion que ya no es el que vuela. Por eso reset()
//      llama a resetPlane() en lugar de crear uno nuevo.
//
//   2. LA MAQUINA DE ESTADOS (`state`) — es un string, no un objeto, asi que no se puede
//      compartir por referencia. Vive como campo de `S`: se LEE con `S.state` y se ESCRIBE con
//      setState(). Tener un unico punto de escritura es lo que permite rastrear transiciones
//      raras; antes habia 22 asignaciones sueltas y no habia forma de saber quien las hacia.

/** Pantalla / fase activa del juego. Leer `S.state`; escribir con setState(). */
// `test` = EL MODO PRUEBAS esta activo (docs/proyecto/COMO_PROBAR.md §4). Vive en `S` y no en
// `cfg` porque no es una preferencia del jugador que se guarde: es de que LADO del juego estas.
// Lo escribe un solo lugar (game.js, al entrar y al salir del catalogo) y lo leen varios — que es
// exactamente la regla de esta casa. Su trabajo es que un momento de prueba no ensucie records,
// partidas ni desbloqueos (fase PR3).
export const S = { state: 'title', test: false };   // arranca en la PORTADA; los modos vienen despues

// Poner DEBUG_STATE=1 en la consola imprime cada transicion. Barato de dejar puesto y es la
// diferencia entre "se colgo en una pantalla" y saber exactamente desde donde llego.
export function setState(next) {
  if (globalThis.DEBUG_STATE && next !== S.state) console.log(`[state] ${S.state} → ${next}`);
  S.state = next;
  return next;
}

/** cfg = caracteristicas ACTIVAS del mapa (las lee el juego). Se editan en vivo con el menu [M]
 *  o se cargan desde un nivel de campaña. Base para prototipar niveles.
 *  fuelOn: el combustible es el RELOJ del run (mantener la secuencia agarrando bidones).
 *  Se puede apagar en el menu [M] (COMBUSTIBLE: NO) para pruebas / vuelo libre. */
import { PORT_H, AIR_START_Y } from '../data/runways.js';
import { ORILLA_BASE } from '../data/tuning.js';

// (3/12) CTRL_MIRA: el stick mueve la MIRA de costado y el avion la sigue (systems/flight.js, data/tuning.js MIRA_MANDA)
export const CTRL_DIRECT = 0, CTRL_BANK = 1, CTRL_MIRA = 2, CTRL_N = 3;

// el default del GAS MODO: en la app, REGULADOR (7/12, el autor); antes SUAVE · MANTENER (23/11, el autor jugandolo: "dejar por defecto esta configuracion";
// antes ESTABLE, por el playtest: "el gas es demasiado molesto"); en las pruebas (sin preload de Electron) y en Node, la
// vertical vieja ('gas'), que es la que los pilotos automaticos de los fixtures saben volar
const VERT_DEF = typeof window !== 'undefined' && window.RASANTE_APP ? 'reg' : 'gas';
export const cfg = {
  // AGUA EN AUTO (SPEC_AGUA_OLAS F5): el estilo del mar lo elige el CIELO (WATER_AUTO en
  // data/palette.js). Es el default porque en campaña la mision ya decide el cielo, y con el agua
  // clavada en 'sea' un temporal se jugaba sobre el mar celeste del atardecer. Elegir a mano pisa.
  sky: 'dusk', water: 'auto', terrain: 'sea', wind: true,
  // AGUA 3D en el PASILLO: '2d' es el mar de siempre (el default, y lo que define como se ve
  // RASANTE); '3d' pone el agua cartoon de systems/agua3d.js — la misma del climax — en mar
  // abierto pasada la costa. Es una PRUEBA con perilla, no una decision tomada: ver
  // docs/sistemas/PLAN_MEJORAS_3D.md §5b.
  agua3d: '2d',
  // EL GAS MODO (22/11): 'gas' NORMAL | 'fija' ESTABLE | 'planeo' SUAVE — ver VERT_MODOS en data/tuning.js; la fila de
  // OPCIONES lo cambia y lo guarda en 'rasante_vert'. Default: VERT_DEF.
  // EL DIRECTOR DE LA DIFICULTAD (22/11, systems/director.js): prendido salvo que OPCIONES lo apague
  director: true,
  // LA VIBRACION DEL MANDO (26/11, core/vibra.js): 1 SI, 0.5 SUAVE, 0 NO — OPCIONES la cambia y la guarda en 'rasante_vibra'
  // LOS EJES Y EL TEMBLOR (6/12, el autor: "invertir ejes por ejemplo y otra cosa que consideres"): OPCIONES → CONTROL, tambien
  // desde la pausa. invX da vuelta izquierda/derecha (teclado y stick, como invY); zonaMuerta es cuanto hay que mover el stick
  // para que cuente (core/input.js); temblor escala el sacudon de la camara (game.js) y del tablero (render/hud.js)
  invX: 0, zonaMuerta: 0.35, temblor: 1,
  vibra: (() => { try { const v = JSON.parse(localStorage.getItem('rasante_vibra')); return [0, 0.5, 1].includes(v) ? v : 1; } catch (e) { return 1; } })(),
  // (EN PRODUCCION no se lee lo guardado: el gas es SIEMPRE el default — 26/11, el autor: "en produccion no lo cambiemos nunca")
  vert: (() => { try { if (typeof window !== 'undefined' && window.RASANTE_APP && !window.RASANTE_DEV) return VERT_DEF; const v = JSON.parse(localStorage.getItem('rasante_vert')); return ['gas', 'fija', 'planeo', 'planeo_m', 'reg'].includes(v) ? v : VERT_DEF; } catch (e) { return VERT_DEF; } })(),
  // LAS TRES CAPAS DEL CLIMAX 3D, TAMBIEN EN EL PASILLO (PLAN_MEJORAS_3D P3/P6/P2). Nacieron
  // para la escena del climax y valen igual aca, porque el pasillo tiene su propia escena 3D (el
  // buque del final y, con AGUA 3D puesta, el mar). Son PRESENTACION PURA: ninguna toca una
  // colision, un puntaje ni una deteccion, asi que pueden ser preferencia y no dificultad.
  //   duo3d    el buque toma la rampa de dos colores del clima en vez de su gris de chapa
  //   bruma3d  dos bandas translucidas en el horizonte: profundidad que el fog solo no da
  //   aves3d   bandadas de ambiente cruzando el cielo
  // Las tres arrancan APAGADAS: son propuestas a la vista, no decisiones tomadas.
  duo3d: 'off', bruma3d: 'off', aves3d: 'off',
  // DESENFOQUE DEL TURBO (render/desenfoque.js): el barrido radial del mundo al acelerar. Es
  // AMBIENTE PURO —no toca la deteccion ni la velocidad— y por eso puede ser una preferencia y no
  // un handicap. Se puede apagar por dos motivos honestos: es lo unico del juego que pega un
  // pegado de pantalla completa por cuadro, y el movimiento periferico le cae mal a mucha gente.
  desenfoque: 'on',
  // EL RESPLANDOR (render/brillo.js): lo que brilla se derrama. Prendido de fabrica: es parte del
  // look, no una opcion de rendimiento. Se apaga en OPCIONES -> AMBIENTE para comparar.
  brillo: 'on',
  // LA LUZ DE BORDE (render/borde.js): el avion a contraluz. Su propio interruptor para comparar.
  borde: 'on',
  // COMO SE VE LA RADIO EN VUELO (SPEC_CHARLAS_VUELO §0b): 'toast' = una linea que entra y se va ·
  // 'panel' = las ultimas cuatro, como un chat. Las dos viven en la MISMA banda libre y ninguna
  // toca la UI: lo que cambia es si lo dicho se puede releer.
  radioUI: 'toast',
  // TABLERO POR DEMANDA (PLAN_UI D): con 'auto', un instrumento SANO no se dibuja y aparece recien
  // cuando hay algo que hacer al respecto —la nafta cuando baja, el cañon cuando disparaste, el
  // misil cuando gastaste uno—. Es divulgacion progresiva: la APARICION pasa a ser el dato.
  //
  // ARRANCA EN 'fijo', que es el tablero completo de siempre, y no por prudencia: la contra de
  // esta idea es real y esta escrita en el oficio —un instrumento que va y viene no genera memoria
  // muscular, y el que recien empieza no sabe que existe hasta que le falla—. Es una perilla para
  // decidirla jugando, no una decision ya tomada.
  hudAuto: 'fijo',
  // fuelOn ARRANCA APAGADO (tanque infinito) por decision de diseño de julio 2026: el reloj de
  // combustible queda en pausa hasta rebalancearlo (la ruta optima de bidones es ROADMAP #28).
  // Encenderlo sigue siendo una fila del menu [M]; las misiones no lo pisan (CAMPAIGN_CFG no
  // trae fuelOn), asi que este default manda en TODOS los modos.
  obstacles: 1, coast: 230, meters: 3000, fuelOn: false, energy: true, fuelScale: 1,
  bombs: 1,   // BOMBARDEO: densidad de bombas cayendo (0=no, 0.5, 1, 2) — menu [M]
  // LLUVIA: 0 NO · 1 GARUA · 2 LLUVIA · 3 TORMENTA (render/rain.js). Es AMBIENTE PURO — no toca la
  // deteccion, ni la velocidad, ni cuando aparecen los obstaculos. Que sea una fila de OPCIONES es
  // justamente lo que obliga a que no penalice: una opcion que cambia la dificultad no es una
  // preferencia sino un handicap, y el record no guarda con que configuracion se hizo.
  // La version con dos filos (te esconde del radar Y te tapa el mundo) es ROADMAP #29, y va por
  // mision, no por preferencia.
  rain: 0,
  mira: 6,   // RETICULO elegido (1..9 de assets/miras.webp); se cambia en OPCIONES y persiste
  // MIRA FIJA o MOVIL. 0 = fija adelante del avion (default) · 1 = la mueve el mouse.
  // NO ES SOLO LA MIRA: en teclado tambien decide que hacen las FLECHAS (ver core/input.js).
  //   FIJA  → las dos manos en el teclado: WASD es el stick izquierdo y las flechas el DERECHO.
  //   MOVIL → una mano se va al mouse, que pasa a ser el stick derecho, y las flechas vuelven a volar.
  // El default es FIJA porque es el esquema completo — el de dos sticks — y no pide mouse.
  // Con JOYSTICK es SIEMPRE fija por construccion: el mando no tiene con que moverla (el stick
  // derecho es el giro libre del horizonte). CAPS LOCK lo alterna en vivo desde el teclado.
  aim: 0,
  runway: 0,     // estilo de pista (indice en data/runways.js) — menu [M]
  cliff: false,  // la base esta sobre una meseta: se despega EN ALTURA y se sale al vacio
  // ARRANQUE. 'runway' = despegue clasico desde la base. 'air' = la mision empieza YA VOLANDO,
  // sin plataforma: son las misiones de REGRESO, donde el avion vuelve del ataque.
  start: 'runway',
  // ARENA (banco de pruebas del climax): que buque se ataca. Indice de data/missions.js; solo
  // lo usa ese modo — es lo que permite probar los tres layouts de zonas sin depender del sorteo.
  arenaShip: 0,
  // PIRUETAS de combate (data/moves.js): los combos de dos toques (split-s, break turn, jink...).
  // Se pueden apagar si los combos verticales molestan al bombear gas. El tonel clasico
  // (doble-tap lateral) queda SIEMPRE: es la mecanica original del juego, no una pirueta nueva.
  moves: true,
  // PIRUETAS APAGADAS UNA POR UNA: ids de data/moves.js que se desactivaron en MEJORAS DEL PICHON.
  // `moves` de arriba es el interruptor MAESTRO; esto es el corte fino de abajo, y el gate que los
  // junta a los dos vive en UN solo lugar (el dispatcher de combos en game.js).
  //
  // Es un objeto usado como conjunto (`movesOff[id]` presente = apagada) y no un Set ni un array
  // por la regla de identidad estable de este modulo: se MUTAN sus claves y nunca se reasigna. Un
  // `cfg.movesOff = new Set()` dejaria a cualquiera que ya lo hubiera leido mirando el viejo.
  movesOff: {},
  // NIEBLA: bancos de bruma pegados al agua (systems/fog.js). 0 NO · 1 VISIBLE · 2 CASI NULA.
  // NO es ambiente: es la perilla de dificultad mas honesta que tiene el juego — sube el desafio
  // sin agregar un solo objeto, acortando la distancia a la que ves lo que YA estaba. Por eso vive
  // en el bloque de MAPA (con VIENTO y OBSTACULOS) y no en AMBIENTE (con FONDO, AGUA y LLUVIA).
  fog: 0,
  // NIEBLA DE GUERRA (render/marco.js): el velo que tapa los COSTADOS, lo que no es pasillo.
  // 'off' NO · 'bruma' BLANCO · 'focus' NEGRO. Arranca en BRUMA: el carril siempre existio y
  // hasta ahora era invisible — se aprendia muriendo contra un borde que nadie dibujo.
  //
  // ES PREFERENCIA, NO DIFICULTAD, y por eso puede venir prendida de fabrica: el velo no cruza
  // nunca la proyeccion del carril, asi que no puede taparte un obstaculo. La que SI tapa es
  // `fog` de abajo, que es otra cosa aunque el jugador vea la palabra "niebla" en las dos.
  marco: 'bruma',
  // LO TRANSONICO (render/mach.js): el vapor de ala y el cono de Prandtl-Glauert.
  // 'off' NO · 'vapor' SOLO el vapor de ala (lo VERIDICO: un A-4 no rompe la barrera) · 'todo'
  // vapor + cono + el cruce. Arranca en 'todo': la licencia esta asumida y documentada
  // (PLAN_TRANSONICO §1), y esta fila es la salida honesta si en pantalla no convence.
  mach: 'todo',
  // LARGO del banco: 0 CORTO · 1 MEDIO · 2 LARGO · 3 MUY LARGO (ver FOG_LEN en data/tuning.js).
  // Es cuanto tiempo te obliga a volar arriba del radar, o sea el balance entero del item.
  fogLen: 1,
  // LA COLA: cuantos Sea Harrier te toman la cola en el pasillo (PLAN_HARRIERS_PERSECUCION §3, H4).
  // 0 NINGUNO · 1 UNO · 2 DOS (nunca a la vez: uno por vez es el §6.2, esto es cuantos por mision).
  // En campaña sale de la mision (data/missions.js) y es el techo de duelos; en los modos infinitos
  // no hay techo y el numero solo decide cada cuanto vuelve.
  caza: 1,
  // PERSECUCION: ¿esta mision se vuela de NUMERAL? (PLAN_HARRIERS_PERSECUCION §4, N3). 0 NO · 1 SI.
  // Es dato de mision igual que `caza`; el MODO PERSECUCION del menu no lo usa (se arma solo).
  persec: 0,
  // EJE Y — UNO SOLO PARA TODO EL JUEGO. 0 = ARRIBA SUBE (default) · 1 = INVERTIDO.
  // Vale para el TECLADO y el STICK a la vez, y en todos los modos: pasillo, arena, pasada y
  // barcaza. Lo aplica core/input.js al traducir la tecla o el eje a `inp`, asi que ningun modo
  // puede tener el eje al reves de otro — no hay dos ajustes que puedan contradecirse.
  //
  // Antes eran DOS: `arenaInv` (solo arena y pasada) y `padInvY` (solo el stick). Esa division
  // es el bug que reporto el playtest: con `arenaInv` en SI, la pasada volaba invertida y el
  // pasillo no, en la misma partida. Los modos no son esquemas de control distintos.
  invY: 0,
  // MODELO DE SALUD / AVERIAS (ver core/damage.js). Vale para TODOS los modos y a futuro es una
  // de las perillas de la DIFICULTAD:
  //   'squad'  el de siempre: un impacto y caiste; el escuadron es la barra de vida
  //   'integ'  el avion aguanta y se DEGRADA (mas lento, sin turbo, sin piruetas)
  //   'visual' aguanta igual, pero el daño no toca el desempeño: solo se ve
  dmgMode: 'squad',
  // CAMBIO DE PILOTO A DEMANDA (pedido del autor, 26/9/2026): una tecla manda al que vuela al fondo
  // de la fila y trae al siguiente. Cada avion es un avion — se lleva su nafta, su daño y sus
  // bombas—, y los de atras vuelan a crucero economico. PRENDIDO de fabrica desde el 27/9 (pedido
  // del autor). En false el escuadron es, cuadro por cuadro, el de antes de que existiera.
  cambioPiloto: true,
  // EL FONDO ALREDEDOR DEL JUEGO (3/10): 'negro' | 'resplandor' | 'fichin' — ver render/ambiente.js.
  // EL RESPLANDOR DE FABRICA (17/11, el autor: "el modo default debe ser el que agarra casi el 100% de
  // pantalla y desaparece el marco… repliquemos a prod"). Antes era el FICHIN, y una instalacion nueva
  // quedaba con el gabinete de marco. El ARRANQUE sigue siendo en el fichin (game.js, 21/10): al echar la
  // ficha se acerca y pasa a este.
  fondo: 'resplandor',
  // EL EFECTO CRT (22/11): scanlines + fosforo + viñeta en CSS (#crt en styles.css). Prendido de fabrica.
  crt: 'si',
  // …y cuan cerca se lo mira: 1 el gabinete entero, 2 hasta la mitad de las manos, 3 un poco mas.
  // El 2 de fabrica el 3/10; el 3 desde el 4/10 (autor).
  fichinZoom: 3,   // al arrancar lo pisa zoomDePantalla() (render/ambiente.js): notebook 3, 1920 el 2, 4K el 1
  // PANTALLA COMPLETA o VENTANA (4/10): completa de fabrica; la aplica Electron (electron/main.js)
  pantalla: 'completa',
  // (2/12, OPCIONES -> PANTALLA) el tamaño en VENTANA, la ESCALA ('entera' pixel perfecto | 'llenar') y el VSYNC
  tamano: 'dispositivo', escala: 'llenar', vsync: 'si',   // (2/12, autor) de fabrica: el monitor y LLENAR
  // QUE LE PASA AL RELEVADO (SPEC_MODO_PASADA RF-15.5). Es TONO, no cuenta: el avion sale de la
  // partida en los tres casos, y lo unico que cambia es lo que ves y lo que dice la radio.
  //   'auto'  como venia: campaña = averiado que vuelve a la base (norma 3/8 del guion, donde los
  //           muertos los decide la historia y no el gameplay) · el resto = derribo arcade
  //   'dmg'   averiado SIEMPRE, en cualquier modo
  //   'kill'  derribado SIEMPRE — el arcade crudo, tambien en campaña
  relevoFx: 'auto',
  // RALENTI DE LA VENTANA (SPEC_MODO_PASADA RF-12): en la PASADA, los ultimos metros antes del
  // buque corren mas lento para que la suelta se pueda decidir. Se apaga para quien lo sienta
  // pastoso — es una ayuda de lectura, no una regla del modo.
  pasadaSlow: true,
  // RED DE RADAR: la malla que marca la altura a partir de la cual el radar te detecta.
  //   0 = NO · 1 = AL ENTRAR (default) · 2 = SIEMPRE
  // El default es 1 a proposito: volando bajo —que es casi todo el juego— la red seria ruido
  // permanente sobre algo que todavia no te afecta. Aparece cuando cruzas el techo, que es
  // cuando pasa a importar. El modo SIEMPRE queda para aprender donde esta el techo.
  radarNet: 1,
  // EL PASILLO EN ZIGZAG (docs/sistemas/PLAN_PASILLO_ZIGZAG.md): el carril que dobla.
  //   0 = NO (default, el pasillo recto de siempre) · 1 = SUAVE · 2 = CALLEJON
  // Es una perilla de PROTOTIPO, no de contenido: una mision de verdad trae su propio trazado
  // en el campo `zigzag:` de data/missions.js, que pisa a esto. Existe para poder mirar una
  // curva en POR LA PATRIA —que es infinito y no tiene fracciones— sin editar datos.
  // EL DEFAULT ES 0 Y ESO NO ES UN DETALLE: con 0 el juego entero es, bit a bit, el de antes
  // de que el item existiera.
  zigzag: 0,
  // CUANTAS BARRERAS cierran el callejon (0 ninguna, 1 pocas, 2 muchas). Ortogonal al trazado:
  // es CUANTAS hay, no que forma tiene el pasillo. Solo rigen con laderas de los DOS lados.
  barreras: 0,
  // ENEMIGOS MOVILES: los que hoy podian quedarse quietos se mueven — el globo cabecea colgado
  // del cable, el helicoptero patrulla de lado a lado, el caza teje y busca tu carril, los
  // vehiculos ruedan y la fragata del mastil navega. Apagarlo los deja plantados como antes.
  // (Lo que YA se movia — bandada, barcaza entrando, bombas — no depende de esta llave.)
  enemyMove: true,
  // ESCUADRON: cuantos aviones (vidas) salen en la formacion, 1..8. El jugador es el lider;
  // cada derribo lo releva un companero (systems/squad.js) hasta agotar la formacion. Con 1
  // el juego se comporta exactamente como antes de existir la opcion: morir es morir.
  squad: 4,
  // LA CARGA de los aviones (data/cargas.js): que cuelga del par de pilones de ala y del central.
  // Arranca en la base que definio el autor: dos tanques y una bomba.
  carga: 'tanques_bomba',
  // ESQUEMA DE CONTROL de ←/→ (lo ejecuta systems/flight.js con bankStep/bankVx de core/physics.js).
  //   0 DIRECTO (default) = el de siempre: las flechas empujan al avion de costado y el alabeo del
  //     sprite es una animacion que acompaña.
  //   1 ALABEO = las flechas ROLAN, y moverse de costado es la consecuencia de estar banqueado.
  // El tope lateral es el MISMO en los dos (~30): no es un ajuste de dificultad sino de acople —
  // con ALABEO, lo que te desplaza es un angulo que estas viendo en pantalla.
  // Vive en OPCIONES junto al horizonte y persiste: es una preferencia de la persona.
  control: 2,   // (3/12, el autor: "por default dejamos este") CTRL_MIRA de fabrica; DIRECTO y POR ALABEO quedan en MEJORAS
  // HORIZONTE GIRATORIO: cuanto se inclina el MUNDO cuando el avion rola (ver core/horizon.js).
  //   0 = FIJO · 1 = EN PIRUETAS · 2 = TOTAL (default) · 3 = LIBRE 360 ([Q]/[E] · stick derecho)
  // El default es TOTAL: que el mundo se incline al doblar es LA sensacion que da todo esto, y
  // dejarlo en PIRUETAS hacia que la mayoria no lo viera nunca. Quien se maree lo baja a FIJO.
  // No esta en el menu [M] sino en OPCIONES, y PERSISTE en localStorage: no es una propiedad del
  // mapa como las de arriba sino una preferencia de la persona —incluida la de no marearse—, y
  // [M] solo se abre desde la seleccion de avion, a la que la campaña nunca entra.
  horizon: 2,
  // DEPURACION: pinta las cajas de colision en verde fluor. Es para PROBAR — el overlay sale de
  // core/hitbox.js, la misma fuente que decide los choques, asi que lo que ves es lo que golpea.
  hitboxes: false,
  // MODO CAMARA (herramienta de desarrollo): el mundo NO avanza solo — avanza, retrocede y se
  // frena a decision del desarrollador, y la camara se mueve libre en x/altura. Para inspeccionar
  // mapas y encuadres sin que la partida se mueva sola.
  devcam: false,
};
ORILLA_BASE.cfg = cfg;   // (la orilla de COSTA sabe donde termina la base: data/tuning.js shoreAt)

/** Camara del mundo 2D. La comparten el render y el momentum. */
export const cam = { x: 0, y: 14, atras: 0 };   // (`atras`: m que la camara quedo detras de su lugar — la eyeccion de LAS ISLAS, core/eyeccion_islas.js)

/** El avion. bank/pitch son estado VISUAL suavizado (animacion), no afectan el vuelo. */
export const plane = { x: 0, y: 1.2, vx: 0, vy: 0, bank: 0, pitch: 0 };

export function resetPlane() {
  // con ACANTILADO el avion ya nace sobre la meseta: no hay carrera de ascenso, se sale al vacio
  plane.x = 0; plane.y = cfg.start === 'air' ? AIR_START_Y : (cfg.cliff ? PORT_H : 0) + 1.2;
  plane.vx = 0; plane.vy = 0; plane.bank = 0; plane.pitch = 0;
}

/** ESTADISTICAS de la corrida: alimentan el recuento y las estrellas del fin de mision.
 *  Se ceran en reset() y se CONGELAN en freezeRun() dentro de lastRun (por valor), porque entre
 *  niveles de campaña se llama reset() y borraria los contadores. */
export const stats = {
  air: 0, soldiers: 0, zones: 0, shots: 0, hits: 0,
  grazes: 0, fuelPicks: 0, dodges: 0, bestRas: 0, reattacks: 0,
  // EL PULSO: el premio del climax y cuantos sellos se llevo (0..2). Viven aca y no en el sistema
  // porque son del recuento de la MISION — el sistema se resetea al re-encarar, el recuento no.
  pulso: 0, pulsoSellos: 0,
  // EL ATERRIZAJE (PLAN_MISION_CINCO_FASES §4): el desglose de las cuatro medidas y su premio.
  // Declarados ACA aunque casi ninguna mision los use, porque `resetStats` recorre las CLAVES: una
  // que no este declarada no se limpia entre corridas, y la toma de la mision anterior se colaria
  // en el recuento de la siguiente. Arrancan en 0 (falsy) y por eso la fila no aparece sola.
  land: 0, landPts: 0,
  // LOS HARRIER BAJADOS en la corrida (27/11, el autor: "cuando matamos los primeros harriers (20 total) desbloqueamos la
  // cabina como estampita"): los jets del pasillo, la cola y los de las islas. game.js los acumula entre partidas.
  harriers: 0,
};

export function resetStats() {
  for (const k in stats) stats[k] = 0;
}

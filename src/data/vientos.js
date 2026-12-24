// VIENTOS DEL ATLANTICO (4/12, el autor: "un modo de juego que solo sea como el final del tutorial de la etapa 1: solo vuelo y
// obstaculos naturales, de un clima atardecer y musica chill… simplemente para volar chill con el Skyhawk y musica chill, usando
// fiel de plata como base; despues hare una carpeta de musica chill para volar chill").
//
// NO ES UNA COPIA DE LA ETAPA 1: sale de ella (data/tutorial.js TUTORIAL_ETAPAS[0]) y le saca las lecciones. Lo que se cambie
// ahi —la veda de botones, la carga, el despegue— llega solo. Lo propio: sin pasos (el vuelo libre del final, TUT1_LIBRE, de
// entrada), las olas y los pajaros del mar, el mismo cielo de la etapa 1 y la musica chill (systems/audio.js `chill`: la carpeta
// assets/music/chill y, mientras este vacia, fiel_de_plata). Se termina desde la PAUSA; el objetivo no llega nunca (LEJOS).
import { TUTORIAL_ETAPAS } from './tutorial.js';

const e1 = TUTORIAL_ETAPAS[0];

// EL PAISAJE QUE PASA: una vuelta de ~29 km (mar, costas y campo) repetida a lo largo de la corrida (LEJOS = 400 km).
// En fracciones porque el objetivo es una distancia, no un buque con ida y vuelta (core/geografia.js validarGeografia).
// (4/12, el autor: "las montañas que pusiste son horribles… pone postes de luz o torres de electricidad pero sin enemigos,
// o casas"): sin paredes de roca, sin islas, sin barreras y el campo PLANO (`lomas: 0`). Lo que choca en tierra lo
// siembra systems/spawn.js `siembraTierra` con `cfg.siembraNatural`: postes, torres de alta tension, casas y galpones.
const VUELTA = [
  { km: 3, suelo: 'mar' },
  { km: 2.5, suelo: 'costa', lado: 'izq' },
  { km: 2.5, suelo: 'mar' },
  { km: 3, suelo: 'tierra', lomas: 0 },
  { km: 2, suelo: 'mar' },
  { km: 2.5, suelo: 'costa', lado: 'der' },
  { km: 3, suelo: 'mar' },
  { km: 3.5, suelo: 'tierra', lomas: 0 },
  { km: 2, suelo: 'mar' },
  { km: 2, suelo: 'costa', lado: 'izq' },
  { km: 1.5, suelo: 'mar', niebla: 1 },
  { km: 1.5, suelo: 'mar' },
];
const LARGO_KM = 400;
const GEO = (() => {
  const out = []; let d = 0;
  for (let i = 0; d < LARGO_KM - 40; i++) {
    const t = VUELTA[i % VUELTA.length]; d += t.km;
    const { km, ...resto } = t; out.push({ hasta: +(d / LARGO_KM).toFixed(5), ...resto });
  }
  out.push({ hasta: 1, suelo: 'mar' });
  return out;
})();

export const VIENTOS = {
  ...e1, id: 'vientos', etapa: null, name: 'VIENTOS DEL ATLÁNTICO', chill: true,
  pasos: [], consejos: null,
  despegue: null,   // (sin el rotulo de la instruccion: el despegue es de siempre)
  // (4/12, el autor: "la metralleta es la normal, solo tiene tanques, no tiene chaffs"): el cañon suelto; las chafitas siguen
  // vedadas y game.js las deja en cero (y sin bombas: `sinBombas` de la etapa 1)
  // (4/12, el autor: "en vientos del atlantico debo tener piruetas y debo tener momentum"): fuera de la veda tambien
  veda: e1.veda.filter(v => !['canon', 'chancha', 'piruetas', 'momentum'].includes(v)),
  // (4/12, el autor: "la gasolina en ambos modos debe gastarse y la mecanica de la chancha debe existir"): nafta que se gasta
  // (`fuelOn` en cfg) y la Chancha, como en los otros modos
  chancha: true,
  musica: 'chill',
  desc: { es: 'Volar tranquilo con el Skyhawk, sobre el mar.', en: 'Fly easy in the Skyhawk, over the sea.' },
  // las olas del final de la etapa 1 (TUT1_LIBRE, `obstacles: 0.9`) y los pajaros: lo que hay en el mar, nada que tire
  // (4/12, el autor: "que vaya pasando por terrenos que puedan chocarte"; despues: "los arboles… quitar"): en el mar, olas y
  // pajaros; en tierra, lo que siembra `siembraNatural` (abajo: la lista blanca tambien filtra lo de tierra)
  // (4/12, el autor: "demasiados pajaros… modera la aparicion de fauna de la forma mas natural posible"): las bandadas a un
  // quinto (`aves`, systems/spawn.js) — alguna cada tanto, no una tras otra
  // (6/12: `campo` — el decorado de la estancia y de la costa, systems/spawn.js armarEstancia / armarCosta: sin el, la lista
  // blanca borraba el corral o el casco que salian primeros en su siembra)
  fases: [{ tipo: 'rasante', hasta: 1, solo: ['ola', 'birds', 'poles', 'tower', 'bldg', 'depot', 'campo'], bombs: 0, bidones: false, aves: 0.2 }],
  geografia: GEO,
  // (`fauna`: ballenas y delfines de mas — systems/fauna.js. 4/12, "demasiados pajaros… modera": 3,5 → 2; la fauna ademas
  // viene por rachas — tramos con vida y tramos tranquilos, systems/fauna.js `racha`)
  // (4/12, el autor: el fondo de VIENTOS tiene que ser el mismo de la etapa 1): el cielo sale de e1.cfg (`dawn`,
  // sunrise_2.jpeg), sin pisarlo — antes era 'dusk'
  cfg: { ...e1.cfg, obstacles: 0.9, fauna: 2, siembraNatural: true, fuelOn: true, momentum: true },   // (la tierra: postes, torres y casas — systems/spawn.js siembraTierra)
};

// LOS AROS DE DESTREZA (systems/aros.js): vienen en SERIES que trazan una curva suave, como una carrera de drones. Metros
// del mundo; el avion vuela a ~130 m/s.
//   R          radio del aro (el centro del avion tiene que pasar adentro)
//   X          hasta donde va la linea de costado (recortado por las paredes)
//   SERIE      cuantos aros trae una serie (sorteado)
//   CADA       metros entre aro y aro de la misma serie; RESPIRO, entre una serie y la siguiente; PRIMERO, despues de despegar
//   ONDA_X     cuanto se mece la linea de costado (amplitud); la altura y su onda, por nivel (NIVELES, abajo; nunca
//              menos que R + 0,3 sobre el agua o el suelo: el aro entero afuera)
//   PASO       cuanto avanza la onda de un aro al siguiente (radianes): mas = curva mas cerrada
//   PTS        puntos por aro
//   VERDES     LOS DORADOS (5/12, el autor: "cada 5 aros seguidos sin errar ni morir, el 6to es un circulo amarillo con las
//              malvinas adentro, es un multiplicador, x5, asi que ese aro vale lo que los 5 que agarre antes. El proximo aro
//              vale x6 x7 y asi en secuencia sin errar, si erro uno tengo que reiniciar nuevamente todo"): los primeros VERDES
//              de la racha son verdes y pagan PTS; desde el siguiente, dorados con las Malvinas: el n-esimo paga PTS x n (el
//              6to x6, el 7mo x7 — la aclaracion del autor del 5/12). Errar uno vuelve al primero verde (y hay que juntar
//              otros VERDES antes del x6); morir cierra la partida con lo juntado (systems/aros.js `ptsAro`, `multAro`, `cortar`).
// EL TIEMPO QUE CAMBIA (4/12, el autor: "la problematica del hielo o temperatura tambien, la niebla, viento, etc"): como en
// los modos sueltos, el clima se re-sortea cada tantos km (game.js `climaVientos`) — natural, no constante:
//   CADA_KM   cada cuanto se vuelve a sortear;  LLUVIA, VIENTO, NIEBLA: la probabilidad de cada uno en el sorteo
//   FUERTE    de las lluvias, cuantas son fuertes (rain 2: turbulencia si hace frio — systems/frio.js)
//   FRENTE_M  cuanto dura el frente de tormenta si sale (systems/frente.js, sortearFrente; aca siempre despeja)
// El hielo y la temperatura salen solos de ahi (systems/frio.js: humedad + frio, en la nube o con lluvia/niebla).
//   FRIO      la probabilidad de una RACHA DE FRIO en el sorteo; FRIO_C, cuantos °C baja (cfg.frioExtra, systems/frio.js): con
//             el amanecer al nivel del mar hay ~6 °C y el hielo no llegaba nunca — con la racha, en la nube o con lluvia y
//             arriba de 60 m se junta hielo, y bien frio el cañon se traba
//   T_MAR     (6/12, el autor: "la temperatura me afecto bastante y estaba sobre el agua, en -4 grados… y encima es atardecer,
//             no deberia. Quiza si subo pero no aca"): al ras del mar nunca hace menos de T_MAR °C — ni con lluvia, niebla o
//             la racha —; el frio se gana SUBIENDO
//   FRIO_ALTO la racha de frio no esta al ras: arranca a FRIO_ALTO[0] m y pega entera desde FRIO_ALTO[1] m (debajo de la capa
//             de nubes, ALTO.NUBES 480): con la racha y humedad, el hielo empieza entre ~200 m (-9 °C) y ~280 m (-5 °C)
export const CLIMA_VIENTOS = { CADA_KM: [3, 6], LLUVIA: 0.3, FUERTE: 0.3, VIENTO: 0.85, NIEBLA: 0.18, FRENTE_M: [5000, 9000],
  FRIO: 0.35, FRIO_C: [5, 9], T_MAR: 5, FRIO_ALTO: [60, 400] };

// LOS PUNTOS DE PAZ Y DESTREZA (systems/puntosVientos.js; 4/12, el autor: "TIEMPO sin morir suma puntos, esquivar cosas
// cerca tambien, kilometros tambien, etc. LO MISMO para el modo destreza"):
//   TIEMPO    por segundo en el aire;  KM, por kilometro;  RASANTE, por segundo debajo de RAS_ALTO m (agua o suelo)
//   PIRUETA   por pirueta;  FAUNA, por pasar a menos de FAUNA_R m de un bicho que salta o vuela (sin tocarlo)
//   (los ROCES los paga systems/collision.js: 75, o 250 rozando en pirueta)
export const PUNTOS_VIENTOS = { TIEMPO: 5, KM: 100, RASANTE: 12, RAS_ALTO: 6, PIRUETA: 150, FAUNA: 120, FAUNA_R: 8 };

// LAS ALTURAS (6/12, el autor: "variar alturas tambien de los aros. Meter en las nubes y que se yo"): cada serie sortea un
// NIVEL y la linea va a buscarlo — al ras (el de siempre), por las lomas (por debajo del carril, FLY_TOP 68) o ADENTRO DE LA
// CAPA DE NUBES (ALTO.NUBES ± ESPESOR: el blanco, y con la racha de frio el hielo). La linea nunca pide lo imposible: cada
// aro queda a una altura que se alcanza desde el anterior con TREPA_K de lo que el avion sube o baja en esos metros
// (systems/aros.js `alcanzable`, con los topes de systems/flight.js), asi que subir a las nubes es una ESCALERA de aros
// que trepa, y volver al ras otra que baja. Los aros de la escalera no cuentan para el largo de la serie (hasta EXTRA).
//   NIVELES   P: la chance de cada nivel al sortear una serie; ALTO: la altura media (m sobre el agua o el suelo; en `nube`,
//             en espesores de la capa respecto de su centro: -0,6 = la parte de abajo del blanco); ONDA_Y: lo que se mece
//   PRIMERO_NIVEL  la primera serie de la corrida (recien despegado)
//   TREPA_K   que parte de la trepada del avion pide la linea entre aro y aro (el resto es margen: el jugador llega a cada
//             aro frenando y arranca de nuevo — 6/12, medido en Node con el integrador real); BAJA_K, de la picada
//   BAJA_SPD  bajando el avion gana velocidad (cfg.energy): la picada se cuenta a esta parte mas de la velocidad
//   LAT_V, LAT_K  de costado: m/s que el avion se corre (medido: ~15 m en 150 m a 150 m/s) y que parte pide la linea
//   VY_TOPE   el tope de vy de los modos SUAVE (systems/flight.js: ±30 m/s, el default de la app)
//   CADA_ESCALERA  los metros entre aro y aro mientras la linea sube o baja (mas largos: menos aros en la trepada)
//   VE_M      de un aro al siguiente se cuentan a lo sumo estos metros: el aro aparece a SPAWN_Z (320 m) y despues de un
//             respiro el jugador recien empieza a subir o bajar cuando lo ve (y algo tarda en reaccionar)
//   PEND_SUBE, PEND_BAJA, PEND_CAMBIA  LA LINEA SUAVE (23/12, de un amigo que lo probo: "de repente se va muy arriba, muy abajo, y se
//             pierden puntos porque no se llega"). Metros que la linea sube o baja, a lo sumo, por metro de recorrido, y cuanto
//             puede cambiar esa pendiente de un aro al siguiente: empieza y termina de subir de a poco. Medido en Node con el
//             vuelo real: con 23 m por aro (0,09) el REGULADOR trepando perdia velocidad y no llegaba
//   MUEVE_PEND  con la linea mas inclinada que esto, el aro que se mueve va solo de costado (y nunca dos
//             seguidos que suban y bajen: se sumarian)
//   LLEGO     a cuantos m de su nivel la serie ya llego (antes, el aro es de la escalera)
//   SOMBRA_ALTO  mas alto que esto el aro no dibuja la sombra (el hilo hasta el piso va siempre, 6/12)
export const AROS = { R: 4.5, X: 26, SERIE: [5, 8], CADA: [150, 190], RESPIRO: [600, 900], PRIMERO: 500,
  ONDA_X: [6, 14], PASO: [0.5, 0.8], PTS: 100, VERDES: 5,
  NIVELES: {
    // (23/12: la subida a las nubes, mas suave, lleva el doble de aros: sale menos seguido — nube 0,18 → 0,12)
    ras: { P: 0.58, ALTO: [6, 10], ONDA_Y: [1.5, 3.5] },
    loma: { P: 0.3, ALTO: [18, 48], ONDA_Y: [4, 9] },
    nube: { P: 0.12, ALTO: [-0.6, 0.25], ONDA_Y: [6, 14] },
  },
  PRIMERO_NIVEL: 'ras', TREPA_K: 0.4, BAJA_K: 0.35, BAJA_SPD: 1.5, LAT_V: 15, LAT_K: 0.4, VY_TOPE: 30, CADA_ESCALERA: [230, 280], VE_M: 250,
  PEND_SUBE: 0.05, PEND_BAJA: 0.045, PEND_CAMBIA: 0.02, MUEVE_PEND: 0.02, LLEGO: 20, EXTRA: 30, SOMBRA_ALTO: 40 };

// EL ARCOIRIS (6/12, el autor: "metamos ARCOIRIS en el ambiente con las nubes y demas… naturalmente acorde, no tanto en
// cualquier lado"; systems/arcoiris.js, render/arcoiris.js). Solo donde puede haber uno: con sol (de dia, sin tormenta, sin
// niebla y sin el sol tapado) y con agua en el aire — en una llovizna, o justo cuando ESCAMPA. Se sortea con el clima
// (game.js climaVientos) y no siempre sale. Va del lado contrario al sol (que en VIENTOS esta adelante): un arco al costado
// que sale del horizonte, detras de las sierras.
//   LLOVIZNA, ESCAMPA  la chance de que salga con lluvia suave, o al pasar de lluvia a seco (con lluvia fuerte, nunca)
//   DURA_M    cuantos metros dura (sin contar la entrada y la salida); ENTRA_M / SALE_M lo que tarda en aparecer e irse
//   R         radio en px (el arco primario; los ~42° reales con la focal del juego serian ~120 px, y el cielo de la pantalla
//             mide 96: un poco mas chico para que la curva entre); DX, cuanto se corre del sol al costado (px)
//   DY        cuanto queda el centro debajo del horizonte (px: el sol esta bajo, el arco es casi medio circulo)
//   ALFA      la opacidad del arco al maximo (el secundario, ALFA2)
export const ARCOIRIS = { LLOVIZNA: 0.35, ESCAMPA: 0.55, DURA_M: [1800, 3200], ENTRA_M: 500, SALE_M: 700,
  R: [92, 108], DX: [175, 235], DY: [8, 22], ALFA: 0.42, ALFA2: 0.14 };
// LOS TRES TIPOS (5/12, el autor: "que haya circulos de 3 tipos, DISPARABLES, ATRAVESABLES y AMBOS, en general por ahora
// pongamos la mayoria de ambos"; y como se ven: "el disparable que sea una mira, que tenga la forma de una mira ademas de
// color rojo; y los atravesables que sean amarillos y tengan el sol caracteristico argentino"; AMBOS, mitad y mitad; en los
// multiplicadores las Malvinas en vez del sol). TIPOS: la chance de cada uno al sembrar. Un DISPARABLE se cobra pegandole
// con el cañon antes de que llegue; atravesarlo (o dejarlo pasar) es errarlo. ARO_COL: los colores de cada tipo.
//   TIRO_Z    hasta cuantos metros adelante del avion vale el tiro (mas lejos, la bala ni lo ve)
export const ARO_TIPOS = { ambos: 0.6, pasa: 0.2, tiro: 0.2 };
// TAMAÑOS Y MOVIMIENTO (9/12, el autor: "variar tamaños, algunos mas grandes, otros muy grandes, otros mas dificiles de
// disparar mas chicos, y algunos que se muevan verticales, horizontales, en circulos, en S quiza, SE MUEVAN a una velocidad
// jugable"). systems/aros.js `sembrar` sortea las dos cosas por aro.
//   TAM       { nombre: [chance, radio x AROS.R] }. CHICO solo le toca a los DISPARABLES (al atravesable chico no se entra)
//   MUEVE     chance de que el aro se mueva; FORMAS la chance de cada recorrido:
//             vert / horiz = ida y vuelta · circulo · ese = un 8 acostado (de costado una vuelta, de alto dos)
//   AMP       metros que se aleja de su lugar (sorteado)   VEL  tope de m/s del aro en lo mas rapido de su recorrido (el
//             avion se corre de costado ~15 m/s: con 5 se lo sigue sin volantazos); de ahi sale la vuelta: w = VEL / AMP
//   NO_PRIMEROS  los primeros aros de la corrida salen quietos y normales (para entrar en ritmo)
export const ARO_VARIA = {
  TAM: { normal: [0.5, 1], grande: [0.22, 1.45], enorme: [0.12, 2.1], chico: [0.16, 0.6] },
  MUEVE: 0.35, FORMAS: { vert: 0.3, horiz: 0.3, circulo: 0.2, ese: 0.2 },
  AMP: [3, 6], VEL: 5, NO_PRIMEROS: 3,
};
export const ARO_TIRO = { TIRO_Z: 260 };
// LA LONA QUE ESTALLA (6/12, el autor: "me gustaria que los aros se rompan o tengan una fisica como si fuese una tela o lona
// que se desprende o se desgarra cuando paso por adentro. Solo para probar la sensacion, y si no lo quito"; despues, de los
// petalos: "Es una pizza lo que estoy destrozando" / "quiza que se convierta en particulas que se explotan"). PRUEBA: ON en
// false vuelve al estallido de siempre (systems/aros.js `desgarrar`, render/world.js `dibujarJiron`). Al pasarlo, el velo
// revienta en RECORTES de lona que giran y flamean, HILACHAS, y el aro se parte en ARCOS; el avion los arrastra un instante y
// el aire los frena y pasan al costado de la camara.
//   RECORTES, TAM  cuantos recortes (sorteado) y su tamaño (m)    HILOS  cuantas hilachas    ARCOS  en cuantos pedazos el aro
//              (6/12, el autor: "bien, particulas mas chicas y los bordes no hace falta destruirlos": 0 — el aro queda entero
//              y sigue de largo; solo revienta la lona). HILOS 0 ("las particulas contienen lineas blancas como si fuesen
//              bordes chicos, quitar")
//   SALE       m/s hacia afuera (los del borde salen mas rapido que los del medio)
//   CARGA      que parte de la velocidad del avion se llevan; ARRASTRE, cuanto la pierden por segundo (sorteado por pieza:
//              unos se quedan antes y otros despues — la nube se estira en profundidad)
//   ROCE       el freno del aire de costado (1/s)   G  la gravedad que les queda (m/s²)
//   VIDA       segundos (el ultimo cuarto se desvanece)  ALFA  lo que tapa la lona
export const ARO_TELA = { ON: true, RECORTES: [90, 120], TAM: [0.1, 0.3], HILOS: 0, ARCOS: [0, 0], SALE: [4, 13], CARGA: 1,
  ARRASTRE: [0.25, 1.1], ROCE: 1.3, G: 5, VIDA: 1.3, ALFA: 0.85 };
export const ARO_COL = {
  // (6/12, el autor: "el BORDE de estos aros podes hacerlo plateado para q tenga una similitud a la moneda de un peso"; "el velo
  // detras del sol, amarillo con opacidad baja"): el canto de plata, el velo amarillo; `prendido` es el tubo al alinearse
  pasa: { tubo: '#c9ced6', luz: '#f7f9fc', velo: '#ffd84a', prendido: '#eef3f8', sombra: '#353c46', sol: '#f6b54a', solOsc: '#5c3c0c' },   // (6/12: el canto marron oscuro, no rojizo)
  tiro: { tubo: '#ea3a2e', luz: '#ffa08f', velo: '#ff5a4a', sombra: '#2a0604' },
};
// el oro de los aros multiplicadores (systems/aros.js, render/world.js `dibujarAro`)
export const ARO_DORADO = { tubo: '#ffcc33', luz: '#fff1b0', velo: '#ffd860', canto: 'rgba(40,24,0,0.85)', sombra: '#3a2500' };

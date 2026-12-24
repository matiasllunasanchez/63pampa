// PIRUETAS: el catalogo de maniobras de combate. Datos puros — quien las EJECUTA es
// systems/moves.js, y quien las DISPARA es el detector de combos de core/input.js via game.js.
//
// Son "poderes" estilo juego de pelea: una secuencia de dos toques direccionales las lanza, y
// durante la maniobra el avion NO se controla — salvo el eje que cada una deja libre (`steer`).
// El tonel es la pirueta ORIGINAL del juego: durante años vivio fuera de este catalogo, con un
// reloj propio (run.rollT). Ya no — es una entrada mas, y `legado` marca lo unico que conservo.
//
//   dur    duracion en segundos
//   steer  eje que el jugador SIGUE controlando: 'x' (lateral), 'y' (vertical) o null (nada)
//   fire   ¿puede disparar el cañon durante la maniobra?
//   turbo  ¿el turbo funciona durante la maniobra?
//   tight  el perfil de colision se ENCOGE (alas de canto / banqueo fuerte), como en el tonel —
//          tambien habilita el bonus de roce "con estilo" (250 en vez de 75)
//   drift  DESPLAZAMIENTO LATERAL hacia el lado del rolido, en unidades/segundo de pico.
//          Un avion que rola inclina su vector de sustentacion y se VA para ese lado; sin esto,
//          las dos maniobras que rolan 360° —SPLIT-S y TIRABUZON— giraban clavadas en su carril
//          (medido: 0.0 de desplazamiento contra 29.7 del break turn) y se leian como una
//          animacion del sprite en vez de una maniobra. El perfil es una campana: arranca y
//          termina en cero, asi no queda velocidad lateral colgada al salir.
//
// COMBOS: secuencias de 3 o 4 toques direccionales, cada uno a menos de 0.28 s del anterior
// (teclado o joystick — cruceta o flicks del stick). Ver docs/PIRUETAS.md para la tabla completa.
//
// NINGUNA se hace con DOS toques, y es a proposito. Antes los 16 pares posibles estaban ocupados:
// no existia forma de tocar dos direcciones seguidas sin ejecutar algo. Y como las teclas de combo
// son las de VOLAR, el avion parecia manejarse solo — bombear gas (↑↑) lanzaba un yo-yo, corregir
// el rumbo (←→) lanzaba un S-turn. Con un minimo de tres toques el PASILLO ya no produce
// secuencias completas, y NINGUNA maniobra usa repeticion vertical, asi que bombear gas
// ('↑↑↑↑↑') no puede disparar nada.
//
// DOS MANOS, DOS FAMILIAS. Los toques del stick IZQUIERDO (o las flechas) se anotan en minuscula;
// los del stick DERECHO —el que rola— en MAYUSCULA. Todo lo que ROLA se pide con la mano que rola,
// y todo lo que ZIGZAGUEA se queda en la mano que esquiva. Antes los rolidos estaban en el stick
// izquierdo, que es el de volar: '←←←' salia solo tratando de pasar entre dos obstaculos.
// En teclado W/A/S/D es siempre el izquierdo; el "stick derecho" son las FLECHAS (con la mano en el mouse, Q/E rolan).
//
//   STICK DERECHO — las que ROLAN
//     →→ / ←←          TONEL derecha / izquierda   (WASD o flechas, da igual)
//     ↓→↑← / ↓←↑→      TONEL BARRIL (WASD o flechas)
//     ↑→↑→→ / ↑←↑←←    G SOSTENIDA derecha / izquierda (WASD o flechas)
//     ← S →  TIRABUZON izquierda       → S ←  TIRABUZON derecha   (rolar, picar, rolar al reves; con el mouse, Q S E)
//     ⟳↑↓↑   COBRA                     ⟳↑↑↓   MORTAL              ⟳↓↓↑  COBRA MORTAL INVERTIDA   (tambien [G]: sola, + W, + S)
//     [←]+[D] y [→]+[A]  DERRAPE (los mandos cruzados, dos acordes; el primer canto va a la [D];
//                        [E]+[A] y [Q]+[D] es el mismo arrancando para la [A])
//
//   LOS DOS STICKS — el ASCENSOR (mirar hacia donde vas y empujar dos veces)
//     ⟳↓ ↓↓  TERRAIN MASKING           ↑↑↑↑   ASCENSO     ↑↑↑↑↑↑  SOBRE EL RADAR   (WASD o flechas)
//
//   STICK IZQUIERDO — las que ZIGZAGUEAN
//     ↑↓↓    SPLIT-S (solo alto)       ↓↑↑    POP-UP (solo bajo)
//     ↓↑↓    LOW YO-YO                 ↑↓↑    HIGH YO-YO
//     ↓←←    BREAK TURN izquierda      ↓→→    BREAK TURN derecha
//     ←→←    S-TURN izquierda          →←→    S-TURN derecha
//     ↑←→    JINK izquierda            ↑→←    JINK derecha
//
// UNA SOLA FORMA POR MANIOBRA (autor, 24/10). '↑↓↓' y '↓↑↑' eran CONTEXTUALES (segun la altura hacian
// una u otra); ahora cada uno es de una sola maniobra y en la otra altura no hace nada:
//
//   ↑↓↓  solo con el avion ALTO (y > MV_HI) → SPLIT-S   (bajo no hay donde picar; el masking es ⟳↓↓↓)
//   ↓↑↑  solo con el avion BAJO (y < MV_LO) → POP-UP    (alto, el yo-yo es ↑↓↑)
//
// REGLA DE DISEÑO: ninguna secuencia puede ser PREFIJO de otra, o la corta dispararia antes de que
// la larga se complete. El caso inverso (una corta que es el FINAL de una larga, como '←←' dentro
// de '↓←←') lo resuelve la coincidencia por sufijo mas largo en core/input.js.
import { ROLL_DUR } from './tuning.js';

export const MOVES = {
  // EL TONEL (aileron roll): la pirueta ORIGINAL del juego. Vivio años fuera del catalogo, en un
  // camino propio (`run.rollT` en flight.js), y eso estaba bien mientras la unica forma de verla
  // fuera volandola. Dejo de estarlo cuando aparecieron las OTRAS DOS PRESENTACIONES (un actor que
  // la vuela en escena, y la maniobra filmada): las dos preguntan por MOVES, no encontraban al
  // tonel, y la primera fila del menu MANIOBRAS no hacia nada. Ahora es una entrada como las once
  // restantes y las tres presentaciones le salen gratis.
  //
  // `legado` marca lo unico que quedo de su historia: NO lo apaga la perilla de maniobras
  // (`cfg.moves`). El tonel es del juego desde el primer dia, no un poder que alguien aprendio.
  tonel: { dur: ROLL_DUR, name: 'TONEL', steer: null, fire: true, turbo: false, tight: true, legado: true },
  // medio tonel invertido + picada fuerte: la salida vertical hacia ABAJO. Pide altura.
  // DISPARA aunque quede invertido: el cañon sigue montado en las alas y la punteria del juego
  // (mira libre o auto-apuntado) no depende de para donde este la panza. El tonel clasico
  // siempre dejo disparar, asi que bloquearlo aca era una incoherencia entre dos maniobras que
  // el jugador vive como la misma cosa (dar vuelta el avion).
  splits: { dur: 1.15, name: 'SPLIT-S', steer: 'x', fire: true, turbo: false, tight: true, drift: 24 },
  // viraje quebrado: tiron lateral violento sostenido, banqueo a fondo
  // BREAK TURN: 1.0 → 1.4 s (autor, 11/11: "esta bueno pero me gustaria poder mantenerlo mas en
  // horizontal"). Lo que se estira es el DASH —el tramo plano, ver QUIEBRE.DASH—, no el cuchillo
  // ni la salida: el gesto termina igual, pero se vuela de costado el doble de tiempo.
  breakt: { dur: 1.4, name: 'BREAK TURN', steer: 'y', fire: true, turbo: false, tight: true },
  // sube, cuelga y recae: esquive vertical que sangra velocidad
  hiyo: { dur: 1.0, name: 'HIGH YO-YO', steer: 'x', fire: true, turbo: false, tight: false },
  // pica y remonta: convierte altura en VELOCIDAD (el unico combo que acelera)
  loyo: { dur: 1.0, name: 'LOW YO-YO', steer: 'x', fire: true, turbo: true, tight: false },
  // zigzag de esquive: 4 quiebres laterales secos, rumbo impredecible — no se controla nada
  jink: { dur: 1.3, name: 'JINK', steer: null, fire: true, turbo: false, tight: true },
  // barrido en S: se abre a un lado y vuelve — esquiva sin perder el carril
  sturn: { dur: 1.1, name: 'S-TURN', steer: 'y', fire: true, turbo: false, tight: true },
  // pegarse al terreno: clava el avion a ras, congela el roce y DESCARGA el radar enemigo
  mask: { dur: 1.6, name: 'TERRAIN MASKING', steer: 'x', fire: true, turbo: true, tight: false },
  // SALTO DE OLA (25/11/2026, el autor): el saltito por encima de una ola comun y de vuelta al ras. Corto, sin
  // perder velocidad, y se corre un poco hacia el lado del tercer toque (↑↓← / ↑↓→). Numeros: SALTO en tuning.
  salto: { dur: 0.7, name: 'SALTO DE OLA', steer: 'x', fire: true, turbo: true, tight: false },
  // trepada brusca de ataque desde rasante
  popup: { dur: 0.8, name: 'POP-UP', steer: 'x', fire: true, turbo: false, tight: false },
  // ASCENSO: el TERRAIN MASKING dado vuelta. Trepa sostenido hasta un TECHO (run.mvTgt) y se
  // queda ahi — no es un impulso como el pop-up, es "llevame hasta esa altura y sostenela".
  // El techo lo elige el combo segun donde venis (ver `combo` en game.js):
  //   ASCENSO         → el techo del radar: la altura maxima que podes tener sin que te pinten.
  //   SOBRE EL RADAR  → el techo de vuelo, ya expuesto. Solo se ofrece si YA estas contra el radar,
  //                     asi que cruzarlo es una segunda decision y nunca un accidente.
  climb: { dur: 1.2, name: 'ASCENSO', steer: 'x', fire: true, turbo: true, tight: false },
  climbmax: { dur: 2.0, name: 'SOBRE EL RADAR', steer: 'x', fire: true, turbo: true, tight: false },
  // …Y EL ASCENSOR PARA ABAJO (autor, 11/11: "ademas del ascenso hay que hacer el equivalente
  // inverso, el descenso y debajo del radar"). Mismo motor, mismo "llevame y sostenela", al reves:
  //   DESCENSO          → baja hasta el techo del radar y se queda. Es SALIR de lo expuesto.
  //   DEBAJO DEL RADAR  → sigue hasta la banda del x10, donde no te pintan y el multiplicador paga.
  //                       Solo se ofrece si YA venis contra el radar, por el mismo criterio que
  //                       SOBRE EL RADAR: cruzar la linea nunca puede ser un accidente.
  // Duran MENOS que sus espejos (0,9 / 1,6 contra 1,2 / 2,0): bajar es a favor de la gravedad.
  dive: { dur: 0.9, name: 'DESCENSO', steer: 'x', fire: true, turbo: true, tight: false },
  divemax: { dur: 1.6, name: 'DEBAJO DEL RADAR', steer: 'x', fire: true, turbo: true, tight: false },
  // TIRABUZON: rola sobre su propio eje picando. No deja controlar nada (steer null): lo que la
  // define es que el jugador no la corrige, no que el avion no se mueva.
  // OJO: antes tenia `plane.vx = 0` clavado y el comentario decia que NO irse de costado era "el
  // punto" de la maniobra. Se cambio a pedido: rolando 360° sin desplazarse se veia estatica.
  // El drift es la MITAD del split-s, para que siga leyendose mas axial que las demas; ponerlo en
  // 0 devuelve el comportamiento anterior sin tocar nada mas.
  spin: { dur: 1.0, name: 'TIRABUZÓN', steer: null, fire: true, turbo: true, tight: true, drift: 12 },
  // TONEL BARRIL: la O grande — se abre, sube, pasa boca arriba y vuelve. Trayectoria cerrada,
  // asi que tampoco se controla: corregirla la dejaria de cerrar.
  barrel: { dur: 1.4, name: 'TONEL BARRIL', steer: null, fire: true, turbo: false, tight: true },
  // LA COBRA: EL FRENO (pedido del autor 4/10/2026, con la foto de un F-22: "el unico freno que me
  // sirve es tirar la trompa para arriba hasta que quede mirando un poco hacia atras, y prender las
  // turbinas para hacer potencia para el lado contrario"). La trompa pasa la vertical, la panza se
  // planta contra el aire y el avion pierde velocidad de golpe sin perder altura — la Cobra de
  // Pugachev. Un A-4 de verdad no podia (hace falta empuje vectorial): el juego manda (ver
  // docs/historia/PREGUNTAS_HISTORICAS.md). Se pide con la tecla de FRENO ([G] / L2), no con un combo:
  // un freno que hay que tipear no es un freno. `legado`: no la apaga la perilla de maniobras — es un
  // control, como el tonel. Sin disparo (mirando al cielo) ni turbo (el empuje ya va todo al freno).
  // LA G SOSTENIDA (18/12, Ureta): la C — trompa a medio freno, se corre de costado girando hasta la otra punta y vuelve.
  // Es la de esquivar misiles: la mas compleja de la escala (data/perfiles.js COMPLEJIDAD 5). Ver GSOST en data/tuning.js
  gsost: { dur: 2.6, name: 'G SOSTENIDA', steer: null, fire: false, turbo: false, tight: true },
  cobra: { dur: 1.4, name: 'COBRA', steer: null, fire: false, turbo: false, tight: false, legado: true },
  // EL DERRAPE: el freno DE COSTADO (pedido del autor 4/10: "como el zigzag de un esquiador que frena
  // y salpica nieve — lo mismo con agua"). Canto a un lado, canto al otro: en cada canto frena (la
  // mitad que la cobra) y, pegado al agua, levanta un abanico. Se pide con FRENO + una direccion: el
  // primer canto va hacia ese lado. Deja disparar (vas mirando adelante), no el turbo.
  // Desde el 4/10 es LA MOTO DE AGUA: fisica de costado (DERRAPE en data/tuning.js), asi que dura lo que
  // tarda en patinar sus CANTOS (~2,7 s desde el centro) y TERMINA SOLA; `dur` es solo el tope.
  derrape: { dur: 3.4, name: 'DERRAPE', steer: null, fire: true, turbo: false, tight: true, legado: true },
  // EL MORTAL: el freno HACIA ARRIBA (pedido del autor 4/10: "similar a la cobra pero en vez de frenar va
  // hacia arriba y hace un freno con vuelta tipo loop hacia atras — un mortal hacia atras — con freno").
  // Es el Kulbit del Su-27: la cobra que no se detiene en la vertical y sigue de largo la vuelta entera,
  // trepando, pasando boca abajo arriba de todo y bajando a nivel, mientras pierde velocidad. La pose la
  // pone la hoja 4 extendida (11 cabeceos, 40…335°). Se pide con FRENO + mirar ARRIBA ([G]+[↑] / L2 +
  // stick derecho arriba). Sin disparo ni turbo, como la cobra.
  // LA COBRA MORTAL INVERTIDA: rola panza arriba, frena como la cobra con la trompa hacia ABAJO, da la
  // vuelta entera de mortal (pasa de frente a la camara) y sigue invertida un momento antes de volver
  // a derecho (COBRA_INV en data/tuning.js). [G]+[↓] / L2 + stick derecho abajo, o ↓↓↑ con la derecha.
  cobrainv: { dur: 4.6, name: 'COBRA MORTAL INVERTIDA', steer: null, fire: false, turbo: false, tight: false, legado: true },
  mortal: { dur: 1.6, name: 'MORTAL', steer: null, fire: false, turbo: false, tight: false, legado: true },
  // EL TIRABUZON AL CIELO (25/11, el autor: "luego del efecto que frena, si mientras esta en esa apreto stick izquierdo
  // arriba + arriba + arriba, el avion sube en tirabuzon hacia arriba mucha distancia… por encima de las nubes"): la
  // cobra que, en vez de volver a nivel, se va para arriba ROLANDO — una espiral vertical que pasa el techo de nubes
  // (CIELO en data/tuning.js). Se encadena a la cobra plantada como el mortal (systems/moves.js `cobraAlCielo`); no
  // tiene combo suelto. Sin disparo (mirando al cielo); el turbo, si, que es lo que la empuja.
  cielo: { dur: 6, name: 'TIRABUZÓN AL CIELO', steer: null, fire: false, turbo: true, tight: true },
  // …Y SU ESPEJO, LA BARRENA (25/11, el autor: "si apreto abajo abajo abajo (3 veces) baja en picada verticalmente
  // tambien"): desde la cobra plantada, la espiral para ABAJO hasta CIELO.PISO metros, rolando y ganando velocidad.
  barrena: { dur: 3.2, name: 'BARRENA', steer: null, fire: false, turbo: true, tight: true },
};

/** ¿La maniobra activa encoge el perfil de colision? (la consultan collision y el overlay) */
export const mvTight = mv => !!(mv && MOVES[mv] && MOVES[mv].tight);

// UMBRALES DE ALTURA de los pares contextuales (ver el bloque de COMBOS arriba). Son unidades de
// MUNDO — la misma escala de plane.y, donde el techo de vuelo es FLY_TOP = 68.
//
// Son DOS numeros distintos porque responden preguntas distintas: MV_HI pregunta "¿tengo aire
// debajo para tirarme?" y MV_LO, "¿estoy lo bastante bajo como para que trepar sea la jugada?".
// Referencia para calibrarlos: el multiplicador de altitud cambia a los 4.5 (x10), 9 (x5) y
// 16 (x2) — MV_HI queda apenas arriba del ultimo escalon, asi que en la practica "ALTO" coincide
// con el x1 del HUD y "BAJO" con x10/x5.
//
// MV_HI SIGUE EN 18 aunque el techo de radar bajara de 30 a 20 (data/tuning.js), y no es un
// descuido: 18 esta atado a los escalones del multiplicador, que no se movieron. Lo que cambio es
// lo que SIGNIFICA estar ahi — a 18 ya estas a dos metros del radar y adentro de la banda letal
// de los cazas (15-25). Que el SPLIT-S sea justamente el combo que se habilita ahi pasa a ser una
// salida: la maniobra que te tira para abajo es la forma de salir del techo y del trafico de una.
export const MV_HI = 18, MV_LO = 14;

// ---------------- EL MENU MANIOBRAS (PLAN_MANIOBRAS_FASES: la puerta del jugador) ----------------
// El catalogo se DERIVA de MOVES, igual que el de CINEMATICAS se deriva de las timelines: una
// pirueta nueva aparece en el menu sin tocar nada mas, y ninguna lista puede quedar
// desincronizada de la otra porque hay una sola.
//
// EL COMBO DE CADA UNA, CON LA MANO DE CADA TOQUE (19/12, el autor via DEMO: el menu dibujaba TODO con el stick derecho y las
// flechas, y la mayoria sale solo con el izquierdo). `izq↑` es la mano izquierda (stick L · W A S D) y `der↑` la derecha (stick R ·
// flechas; rolar con la mano en el mouse, Q / E). Nunca una flecha suelta: el dispatcher `combo` de game.js distingue las manos
// (minuscula / MAYUSCULA). tools/unit.js dibuja cada combo, lo pasa por el teclado y los sticks y mira que el dispatcher lance ESA
// pirueta: si cambias uno de los dos lados, falla.
// (`⟶` despues · `mirar` mantener esa mirada, con la derecha · `·` la otra forma o el otro lado · entre parentesis, la condicion ·
//  `[FRENO]` lo que frena en ese mando y modo de potencia, ver `comboDe`)
export const COMBO = {
  splits: 'izq↑ izq↓ izq↓ (alto)', popup: 'izq↓ izq↑ izq↑ (bajo)', hiyo: 'izq↑ izq↓ izq↑', loyo: 'izq↓ izq↑ izq↓',
  breakt: 'izq↓ izq← izq← · izq↓ izq→ izq→', salto: 'izq↑ izq↓ izq← · izq↑ izq↓ izq→',
  jink: 'izq↑ izq← izq→ · izq↑ izq→ izq←', sturn: 'izq← izq→ izq← · izq→ izq← izq→',
  mask: 'der↓ izq↓ izq↓', spin: 'der← izq↓ der→ · der→ izq↓ der←',
  dive: 'mirar ↓ ⟶ izq↓ izq↓', divemax: 'mirar ↓ ⟶ izq↓ izq↓ (contra el radar)',
  climb: 'mirar ↑ ⟶ izq↑ izq↑', climbmax: 'mirar ↑ ⟶ izq↑ izq↑ (contra el radar)',
  barrel: 'izq↓ izq→ izq↑ izq← · izq↓ izq← izq↑ izq→', tonel: 'izq→ izq→ · izq← izq←',
  gsost: 'izq↑ izq→ izq↑ izq→ izq→ · izq↑ izq← izq↑ izq← izq←',
  // LOS FRENOS (4/10): el freno solo o seguido de la mano izquierda (el avion lee `inp.u` / `inp.d`), y el combo de la derecha
  cobra: '[FRENO] · der↑ der↓ der↑', mortal: '[FRENO] ⟶ izq↑ izq↓ · der↑ der↑ der↓', cobrainv: '[FRENO]+izq↓ · der↓ der↓ der↑',
  cielo: '[FRENO] ⟶ izq↑ izq↑ izq↑', barrena: '[FRENO] ⟶ izq↓ izq↓ izq↓',
  derrape: 'der←+izq→ y der→+izq← · der→+izq← y der←+izq→',
};
/** Las que salen con CUALQUIER mano (el primer switch del dispatcher): se dibujan con la izquierda y el menu lo dice. */
export const CUALQUIER_MANO = ['tonel', 'barrel', 'gsost'];
/** El combo de `id` para dibujarlo: con el freno de ese mando. `reg`: el modo REGULADOR (SHIFT y el stick son el gas: frena otro boton). */
export const comboDe = (id, pad, reg, nuevo = false) => COMBO[id] && COMBO[id].replace(/\[FRENO\]/g, pad ? (reg ? (nuevo ? '[□]' : '[L3]') : '[L2+der↑]') : reg ? '[Z]' : '[SHIFT+↑]');
/** El mismo, escrito con las teclas (el menu de DEV). */
const WASD = { '↑': 'W', '↓': 'S', '←': 'A', '→': 'D' };
const comboEscrito = id => (comboDe(id, false, true) || '—').replace(/izq([↑↓←→])/g, (_, f) => WASD[f]).replace(/der([↑↓←→])/g, '$1');

/** Las filas del menu MANIOBRAS: la pirueta, con que se pide y que hace.
 *
 *  Sale ENTERA de MOVES —el tonel incluido, desde que se mudo al catalogo— y por eso ninguna fila
 *  del menu puede ofrecer algo que el motor no sepa volar. Cuando el tonel estaba fuera, esta
 *  lista lo agregaba a mano y las tres presentaciones se lo encontraban ausente. */
export const maniobras = () => Object.keys(MOVES).map(id => ({ id, ...MOVES[id] }))
  .map(m => ({
    id: m.id, titulo: m.name,
    desc: comboEscrito(m.id) + '   ·   ' + m.dur + ' s'
      + '   ·   ' + (m.steer ? 'palanca ' + m.steer : 'sin palanca'),
  })).concat(MANIOBRAS_ISLAS);

// LAS DE LAS ISLAS (21/11, el autor: "las maniobras estan todas en DEV MANIOBRAS? las nuevas tambien? las de
// arena?"): no son de MOVES —las vuela systems/islas/islas.js `maniobra` sobre el mapa— asi que se listan aparte y
// se ven de UNA forma: LA LANZO YO, sobre LAS ISLAS (`islas`: el combo que la dispara; el derrape es el del pasillo)
export const MANIOBRAS_ISLAS = [
  { id: 'isl_uud', islas: 'uud', titulo: 'ISLAS · MEDIA VUELTA POR ARRIBA', desc: 'W W S   ·   Immelmann: la cámara espera la trompa y gira a la cola' },
  { id: 'isl_ddu', islas: 'ddu', titulo: 'ISLAS · MEDIA VUELTA POR ABAJO', desc: 'S S W   ·   Split-S: rola, pica y sale al revés, más bajo' },
  { id: 'isl_duuu', islas: 'duuu', titulo: 'ISLAS · VERTICAL ARRIBA', desc: 'S W W W   ·   la trompa al cielo, lejos, hasta S S; Q/E gira sobre su eje' },
  { id: 'isl_uddd', islas: 'uddd', titulo: 'ISLAS · PICADA VERTICAL', desc: 'W S S S   ·   de panza, trompa abajo, hasta W W; saca sola cerca del suelo' },
  { id: 'isl_derrape', islas: 'derrape', titulo: 'ISLAS · DERRAPE', desc: '←+D y después →+A   ·   la moto de agua del pasillo, sobre el mapa' },
];

// LAS TRES PRESENTACIONES (la regla del 16/8: toda maniobra se diseña una vez y se entrega en tres
// formas). Cada una es una llamada a los verbos de `pruebasApi()` — exactamente el mismo patron que
// data/pruebas.js: DATA que describe llamadas a la capa de sondas, sin una linea de logica de juego.
//
// El retardo de 1,4 s no es decorativo: entra volando desde el aire, y lanzar la pirueta en el
// primer cuadro la haria arrancar con el avion todavia acomodandose.
export const MV_VISTAS = [
  {
    id: 'yo', titulo: 'LA LANZO YO',
    desc: 'El poder del jugador: tu avión la vuela, como con el combo',
    setup: (a, mv) => {
      // (LAS DE LAS ISLAS: arranca LAS ISLAS sin radar y la lanza cuando el mapa ya esta puesto; reintenta hasta que sale)
      const isl = MANIOBRAS_ISLAS.find(m => m.id === mv);
      if (isl) {
        a.sonda('malvinas', true); a.sonda('malvinas', { radar: false }); a.patria({ fuelOn: false });
        const prueba = t => g => { if (!g.sonda('maniobraIslas', isl.islas) && t < 30) g.luego(t + 0.5, prueba(t + 0.5)); };
        a.luego(2, prueba(2));
        return;
      }
      a.patria(); a.luego(1.4, g => { g.sonda('pasilloLimpio'); g.sonda('mv', mv); });
    },
  },
  {
    id: 'companero', titulo: 'UN COMPAÑERO',
    desc: 'Un Fiel te sobrepasa por atrás, la vuela en escena y se va',
    // sin lado: entra por donde diga WINGMV.LADO, que es ATRAS (sobrepasando). Poner 'izq'/'der'
    // aca es lo unico que hace falta para verla cruzar el cuadro de costado.
    setup: (a, mv) => { a.patria(); a.luego(1.4, g => { g.sonda('pasilloLimpio'); g.sonda('mvactor', mv); }); },
  },
  {
    id: 'esquiva', titulo: 'ESQUIVANDO',
    desc: 'Le tiran, la usa para esquivar y contesta al salir (EL TEATRO AÉREO)',
    setup: (a, mv) => { a.patria(); a.luego(1.4, g => { g.sonda('pasilloLimpio'); g.sonda('teatro', mv); }); },
  },
  {
    id: 'cine', titulo: 'COMO CINEMÁTICA',
    desc: 'La misma maniobra filmada: bandas negras y el mundo en cámara lenta',
    setup: (a, mv) => { a.patria(); a.luego(1.4, g => { g.sonda('pasilloLimpio'); g.sonda('mvfilm', mv); }); },
  },
];

// ---------------- LAS PIRUETAS DE ACTOR (PLAN_MANIOBRAS_FASES M1) ----------------
// Las perillas de `systems/wingmv.js`: un Fiel que ENTRA en escena, vuela una de estas maniobras y
// se va. Son de PUESTA EN ESCENA, no de juego — ninguna afecta al avion del jugador.
//
// La regla que las ordena: **el actor tiene que entrar volando, hacer la figura ADENTRO del cuadro
// y salirse**. Los tres momentos son de duracion fija y la maniobra dura lo que dure (`dur` del
// catalogo), asi que una escena arma su tiempo total sumando ENTRA + dur + SALE.
export const WINGMV = {
  // DE DONDE VIENE, por omision. Es 'atras' y no un costado a proposito: un companero que aparece
  // de golpe en un borde es un sprite que se prendio: existe recien cuando se lo ve. Uno que TE
  // SOBREPASA —nace atras y abajo, te pasa por un hombro y se va adelantando— ya estaba ahi antes
  // de que lo miraras, que es lo que hace que la escena tenga un mundo y no una entrada.
  //
  // Se cambia por escena: `entra(id, 'izq')` / `'der'` piden el costado, y 'auto' sortea con los
  // pesos de MEZCLA. Los costados siguen sirviendo para lo que son buenos —cruzar el cuadro de
  // lado a lado— y por eso no se van.
  LADO: 'atras',
  // los pesos del sorteo de 'auto': mayormente por atras, y de vez en cuando un costado para que
  // no se vuelva una formula. Son PESOS relativos, no porcentajes: se normalizan solos.
  MEZCLA: { atras: 4, izq: 1, der: 1 },
  ENTRA: 1.0,      // segundos de entrada en escena (interpolados con smoothstep: entra volando)
  // LA ENTRADA DE ATRAS DURA MAS y no es un numero suelto: un sobrepaso hay que VERLO. Con el
  // segundo de los costados, el Fiel aparecia de la nada y ya estaba adelante — el sobrepaso, que
  // es todo el punto de entrar por atras, pasaba en tres cuadros.
  ENTRA_ATRAS: 1.5,
  PASA_X: 10,      // por que hombro pasa: cuanto se corre al costado para no cruzarse por encima
  PASA_DY: 6,      // cuanto MAS BAJO nace, para SUBIR al pasar (el que sobrepasa trepa)
  SALE: 1.4,       // segundos de salida de plano
  // NACE AFUERA DEL CARRIL del jugador (FLY_X = 38) — de eso se trata "entrar de costado". Es
  // tambien la razon por la que `movesSystem` no le aplica los topes: en su primer cuadro lo
  // teletransportarian al borde.
  X0: 66,
  // LAS PROFUNDIDADES, en absoluto y no relativas al avion del jugador (PZ = 14 en render/ctx.js).
  // Son numeros y no un import a proposito: un SISTEMA no puede importar del render (lo vigila
  // `npm run lint:layers`), y ademas la profundidad a la que entra un actor es una decision de
  // puesta en escena — no "donde esta el jugador mas cinco".
  Z: 19,           // z de crucero del actor: MAS LEJOS que el jugador, para no cruzarsele encima
  Z0: 5,           // z de nacimiento de la entrada 'atras': cerca de la camara, para sobrepasar
  Z_MAX: 104,      // se lo considera fuera de escena cuando se aleja mas que esto
  DY: 7,           // cuanto MAS ALTO encara: la figura queda en cielo limpio, no sobre el morro
  // cuanto ADELANTA el punto de arranque hacia el lado opuesto al de entrada: entra por izquierda
  // y vuela la figura hacia la derecha, asi la maniobra cruza el cuadro en vez de salirse por
  // donde entro.
  ENC: 12,
  SPD: 82,
  SAL_VX: 42, SAL_VY: 10, SAL_VZ: 26,   // empuje de la salida (lateral · vertical · alejarse)
  // TOPE DURO DE VIDA. Misma leccion que el director de cinematicas: algo que entra a escena tiene
  // que tener escrito COMO SE TERMINA, o un caso raro lo deja ahi para siempre.
  VIDA: 9,
};

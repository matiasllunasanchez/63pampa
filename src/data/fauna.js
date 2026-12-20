// LA FAUNA DEL MAR — los numeros (4/12, el autor: "agregar tambien como obstaculo adicional natural BALLENAS, cada tanto
// sale una ballena desde abajo a la altura acorde a una ola y podes chocarla mientras venis rasante. No solo en ese modo,
// en todos los modos, solo que en ese modo es mas probable que aparezca una o varias nadando (armar algunas nadando por ahi
// de relleno). Pero solo la que sale con la cola o salta hacia arriba podes pegarle como obstaculo. Agrega delfines
// tambien"). El sistema es systems/fauna.js; el dibujo, render/fauna.js; las hojas, tools/blender/modelos_fauna.py.
//
// EL MULTIPLICADOR POR MODO es `cfg.fauna` (1 por defecto; 0 la apaga). En los demas modos sale poco ("neutral/baja",
// el autor); VIENTOS DEL ATLANTICO lo sube, sin pasarse: mas seguido y variado, no constante. Todo lo de abajo esta a
// multiplicador 1. Los delfines son el delfin austral y la tonina overa, al azar por grupo. (4/12, el autor: "fauna
// tambien aleatoria y variada sin abusar a la parte de tierra o agua"): orcas en el agua, pinguinos, lobos y elefantes
// marinos en la orilla, ovejas en el campo y albatros en el aire — cada cosa con su sorteo, solo donde hay su suelo.
export const FAUNA = {
  // CADA CUANTOS METROS (promedio, sorteo exponencial) sale cada cosa, sobre el mar
  CADA: { salto: 5200, cola: 6800, delfines: 3800, nadan: 3000, costa: 1800, ovejas: 2400, albatros: 4200 },
  // EL SALTO: cuanto dura (s), adonde llega el CENTRO del cuerpo (m sobre el agua) desde donde sale (abajo del agua),
  // y el medio largo del cuerpo en cada pose (vertical / de costado), para la caja de choque
  BALLENA: { DUR: 2.6, C0: -3.8, C1: 2.4, MEDIO: 3.5, ANCHO_V: 1.4, ANCHO_H: 3.3, HONDO: 1.6 },
  // LA COLA ARRIBA: el abanico que asoma y vuelve a entrar (el cuerpo queda abajo)
  COLA: { DUR: 3.2, C0: -3.6, C1: -1.3, MEDIO: 3.5, ANCHO: 1.6, HONDO: 1.2 },
  // LA ORCA (4/12): mas chica y rapida que la ballena. PARTE = la parte de los saltos que son orcas (y chocan) — en 0:
  // el autor, "solo es relleno, probablemente la mayoria no es obstaculo": la orca sale solo nadando de relleno
  ORCA: { DUR: 2.0, C0: -2.6, C1: 1.6, MEDIO: 2.2, ANCHO_V: 0.9, ANCHO_H: 2.0, HONDO: 1.2, PARTE: 0, GRUPO: [1, 3], SEPARA: 0.3 },
  // EL ALBATROS: de adorno. CRUZA = la parte que se te cruza a tu altura y choca — en 0, relleno puro (el autor)
  ALBATROS: { MEDIO: 0.5, ANCHO: 1.4, HONDO: 1.0, CRUZA: 0, ALTO: [3, 9], V: [5, 11], GRUPO: [1, 2] },
  // LO DE TIERRA no choca; solo su medio alto para el dibujo
  TIERRA: { MEDIO: 0.5 },
  // LA ORILLA: hasta donde se busca el filo (m de cada lado), que tan adentro de la tierra, quienes y cuantos
  ORILLA_LEJOS: 150, ORILLA_ANCHO: 5, COSTA: ['pinguino', 'pinguino', 'lobo', 'elefante'],
  GRUPO: { pinguino: [3, 8], lobo: [1, 4], elefante: [1, 3], oveja: [2, 7] },
  // LAS RACHAS (4/12, el autor: "modera la aparicion de fauna de la forma mas natural posible"): la vida no sale pareja —
  // hay tramos de varios km con fauna y tramos tranquilos. El ritmo se multiplica por una ola lenta de la distancia que va
  // de RACHA[0] a RACHA[1] (con periodos de RACHA_KM km que no se repiten juntos)
  RACHA: [0.15, 1.7], RACHA_KM: [3.1, 5.3],
  // EL CAMPO: a que distancia del centro pastan las ovejas
  CAMPO_X: [6, 45],
  DELFIN: { DUR: 1.15, C0: -1.3, C1: 1.5, MEDIO: 1.1, ANCHO: 1.1, HONDO: 0.9, GRUPO: [1, 3], SEPARA: 0.35 },
  // EL AVISO: antes de saltar se la ve nadando (el lomo, la aleta), asi que el salto se anuncia. El salto arranca cuando
  // le faltan (DUR/2 + jitter*DUR) segundos para llegar al avion: la cumbre cae cerca de donde pasas, pero no siempre
  JITTER: [-0.35, 0.55],
  // DONDE: cerca de tu carril (los que chocan) o afuera, de relleno (los que nadan)
  CARRIL: 26, RELLENO_X: [10, 90],
  // EL RELLENO NADANDO: cuantos en el grupo, y a que velocidad cruzan (m/s de costado)
  NADAN_N: [1, 3], NADA_V: [1.5, 4],
  // MAS LEJOS (5/12, el autor: "los animales aparecen demasiado cerca, deben aparecer mas lejos para poder verse… solo
  // llego a ver el agua"): todo nace a LEJOS x SPAWN_Z (eran 0,85-1) — se los ve venir unos segundos. Las frecuencias
  // (CADA) no cambian: es la misma fauna, antes en pantalla
  LEJOS: [1.6, 2.0],
  // EL SOPLO de la ballena nadando: el chorro blanco que se ve de lejos antes que el lomo. Cada CADA s (al azar por
  // ballena), dura DUR s, ALTO m de alto y ANCHO m de ancho arriba; MIN_PX = alto minimo en pantalla (de lejos no se pierde)
  SOPLO: { CADA: [3.5, 6], DUR: 2.2, ALTO: 7, ANCHO: 2.2, MIN_PX: 4 },
  // EL LUCIMIENTO DEL RELLENO: la ballena (y la orca) que cruza de costado salta o muestra la cola UNA vez, con la
  // CUMBRE a MUESTRA m (al azar en el rango; arranca antes segun la velocidad): lejos, de frente, donde se aprecia.
  // Es relleno: NO choca
  MUESTRA: [160, 320],
  // LO LEJANO SE LEE (5/12): a 600-700 km/h todo queda pegado al horizonte hasta el ultimo medio segundo, y una ballena
  // a 300 m son cuatro pixeles. El dibujo de la fauna crece hasta x MAX con la distancia (de DESDE m a HASTA m); de
  // cerca, donde se choca, es el tamaño de verdad. Solo el dibujo: las cajas de choque no cambian
  LEJOS_LEE: { DESDE: 50, HASTA: 320, MAX: 2.2 },
  // EL CABALLO CIMARRON (6/12, el autor: "no son completamente salvajes, asi que no van de a varios, pero puede haber 2 o 3
  // corriendo por ahi en alguna zona particular con alguna casa o rancho cerca"): no tiene sorteo propio — lo llama el
  // sembrado cuando arranca un caserio (systems/spawn.js → systems/fauna.js caballosCerca), con P de probabilidad.
  //   GRUPO     cuantos (2 o 3)          LEJOS   a cuantos m de las casas (de costado)
  //   GALOPE    m/s al galope            CORRE   cuantos s galopan antes de aflojar   DE_ENTRADA  la parte que ya viene galopando
  //   ESPANTA   el avion que pasa a menos de Y m de alto, Z m de profundidad y X m de costado los hace disparar para el otro lado
  // No choca (es de tierra): pasarles por encima solo los espanta.
  CABALLO: { P: 0.35, GRUPO: [2, 3], LEJOS: [8, 20], GALOPE: [8, 12], CORRE: [4, 8], DE_ENTRADA: 0.4,
    ESPANTA: { Y: 14, Z: 45, X: 24 } },
};

/** LA FAUNA DE TIERRA SE VE DE CERCA Y DESPACIO (12/12, el autor: "deban otorgarse cuando el jugador pasa cerca de una de
 *  estas cosas de tierra en una velocidad de fase 1, ahi se considera al elemento visto y se gana la estampita"). TIERRA:
 *  las especies que cuentan asi; CERCA_X / CERCA_Z (m): de costado y hacia adelante del avion, en el pasillo; CERCA_ISLAS
 *  (m): en LAS ISLAS; MARGEN: lo que se tolera por encima de la velocidad de la zona 1 (data/tuning.js GAS_ZONAS.VEL[1]).
 *  (16/12, el autor via DEMO: "a 1500 km/h pasando una oveja no la viste"): TODAS las especies piden pasar despacio (la zona 1
 *  + MARGEN, ~0,58 de la velocidad de siempre) y cerca — las de TIERRA con CERCA_X / CERCA_Z, las del mar y el albatros con
 *  MAR_X / MAR_Z (son mas grandes y se ven de mas lejos); en LAS ISLAS, CERCA_ISLAS para todas.
 *  (19/12, el autor via DEMO: "ni lo vi al delfin"): ademas tiene que estar SEG s a la vista, DIBUJADO de PX px de ancho o mas (pantalla
 *  de 480x270; LARGO: los m de cada dibujo, render/enemies.js — el pinguino y la tonina, un poco mas: van en grupo) y arriba de los relojes. Medido volando
 *  despacio: un delfin que salta cerca se ve asi entre 0,25 y 0,6 s, con 0,6 s no llegaba ninguno. HUECO: los s que puede hundirse o taparse sin volver a empezar. Y solo en calma: core/avistaje.js `tranquilo`. */
export const FAUNA_VISTA = { TIERRA: ['pinguino', 'lobo', 'elefante', 'oveja'], CERCA_X: 70, CERCA_Z: 120, MAR_X: 90, MAR_Z: 200, CERCA_ISLAS: 200, MARGEN: 0.08, SEG: 0.3, HUECO: 0.4, PX: 6,
  LARGO: { delfin: 2.2, tonina: 2.2, orca: 4.6, albatros: 3.6, pinguino: 2, lobo: 3, elefante: 4, oveja: 2, caballo: 3.7 } };

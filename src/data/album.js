// EL ALBUM DE MALVINAS (22/11/2026, el autor: "un album o pokedex de cosas de Malvinas, accesible desde el menu
// principal; si el usuario eligio las chafitas ya se agregan como vistas, y al entrar ve el detalle: como se usaban,
// como se armaron, en un panel DEDICADO. Le da un motivo para elegir todas las cartas y aprender. No solo cartas:
// cuando se enseña o se gana algo con la temperatura, el salitre, el vuelo rasante…").
//
// Dos clases de figuritas:
//   carta  las del banco (data/banco_suelto.js CARTAS). Se destapan al ELEGIRLAS. Su texto largo es el de
//          data/cartas_lee.js (que / dato / historia).
//   tema   lo que el juego te hace vivir: el frio, la sal, el rasante, la Chancha. Se destapan la primera vez que pasa
//          (game.js `albumDescubrir`). Su texto va aca, con la misma forma.
//
// ⚠ LA REGLA DE cartas_lee.js VALE IGUAL: lo que no esta verificado no entra. Lo de los temas sale de
// docs/historia/CLIMA_FRIO_AVIONES.md (el teatro, A-4B, C-130), AVIONES_CATALOGO.md (A-4B, Dagger) y
// AVIONES_ESCUADRON.md, que citan sus fuentes. Sin tildes, como el resto de los textos de datos.

export const TEMAS = [
  { id: 'rasante', arte: 'rasante', name: 'EL VUELO RASANTE', icono: 'rasante', grupo: 'poderes',
    desc: 'Pegado al agua, donde el radar no ve',
    que: 'Volar a pocos metros del mar te esconde del radar del buque: la curvatura y las olas te tapan. Cuanto más bajo, más tarde te ven, y más cerca estás de tocar el agua.',
    dato: 'A 12-15 M SOBRE EL MAR',
    historia: 'Los Skyhawk llegaban pegados al agua hasta el blanco, soltaban a quemarropa y volvían con sal en las alas. El 9 de mayo dos A-4C se estrellaron contra las islas Sebaldes volando al ras del mar con mal tiempo. El TC-68 entró a Puerto Argentino el 6 de mayo a 12-15 m sobre el mar para esquivar los radares.' },
  { id: 'salitre', arte: 'aerosol', name: 'LA SAL EN EL VIDRIO', icono: 'ola', grupo: 'taller',
    desc: 'El rasante se paga con la vista',
    que: 'Volando al ras sobre el mar, el rocio salado (el salitre) se seca contra el parabrisas y deja una costra que tapa la vista de los bordes al centro. Subir no la saca: la lava el agua de una nube o la lluvia.',
    dato: 'UNA COSTRA BLANCA EN LA CABINA',
    historia: 'Los A-4 volvían de los rasantes con una costra de sal en la cabina que hacía difícil aterrizar. No era solo del Skyhawk: el Fokker F-28 de la Armada, que volaba a 15 m de las olas hacia Puerto Argentino, llegaba igual. Es un efecto del vuelo rasante sobre mar grueso.' },
  { id: 'frio', arte: 'a4', name: 'EL FRÍO DEL ATLÁNTICO SUR', icono: 'alt', grupo: 'alcance',
    desc: 'Hielo en las alas, mar helado abajo',
    que: 'Adentro de las nubes, con el aire frío, se junta hielo en las alas: el avión pesa más y responde peor. Se derrite bajando al aire más tibio, pegado al mar.',
    dato: 'MAR A 1-2 °C, OLAS DE 4-5 M',
    historia: 'En mayo y junio el mar estaba a 1-2 °C, con olas de 4-5 m y viento de más de 50 km/h: amarizar era morir. El A-4B tenía antihielo solo en el Pitot, el parabrisas y partes del motor; nada en alas ni cola. El mal tiempo frenó misiones enteras: el 2 de mayo casi nada salió del continente.' },
  { id: 'chancha', arte: 'hercules', name: 'LA CHANCHA', icono: 'chancha', grupo: 'alcance',
    desc: 'El Hercules que te espera a mitad de camino',
    que: 'El KC-130H cisterna te espera en el camino: te acomodás detrás, metés la sonda en la canasta y cargás combustible en vuelo. Sin ella, el alcance no da para ir y volver.',
    dato: 'EL DAGGER NO TENÍA SONDA',
    historia: 'Los A-4B se reabastecían en vuelo del KC-130H. El Dagger no tenía sonda de reabastecimiento: salía del continente, tenía unos minutos sobre el objetivo y se volvía, sin nadie que lo esperara a mitad de camino.' },
  { id: 'espoletas', arte: 'espoleta', name: 'LAS BOMBAS QUE NO EXPLOTABAN', icono: 'bomba', grupo: 'armas',
    desc: 'Bien al ras, la bomba no llega a armarse',
    que: 'La espoleta necesita tiempo de caída para armarse. Si la soltás muy bajo, la bomba pega en el buque y no explota: rebota, lo atraviesa o queda adentro, dormida.',
    dato: 'TRECE BOMBAS SIN ESTALLAR',
    historia: 'Trece bombas dieron en buques británicos sin estallar. Para armarse hacía falta soltar a 50 m o más, y los pilotos tiraban a 10-30 m porque a 50 m te derribaban. Desde el 24 de abril se modificaron espoletas a mano, y para fines de mayo prácticamente todas las bombas de la FAA explotaban.' },
  { id: 'radar', arte: 'radar', name: 'EL RADAR DEL BUQUE', icono: 'senal_alerta', grupo: 'inteligencia',
    desc: 'Si te ve, te tira',
    que: 'Arriba de cierta altura el radar del buque te encuentra, se llena la barra y empiezan a tirarte. Bajando, el mar y la curvatura te tapan y la alarma se vacía.',
    dato: 'SIN ALERTA RADAR A BORDO',
    historia: 'Volar a ras del agua no te hacía invisible: te bajaba el alcance del radar, con detecciones típicas de 20-30 km en mar abierto. Los A-4B no tenían alerta radar: cuando le preguntaron a un piloto qué sentían al activarse, contestó que nada, porque no lo tenían.' },
  { id: 'seadart', buque: 't42', name: 'EL SEA DART', icono: 'misil', grupo: 'defensa',
    desc: 'El misil largo de los destructores Tipo 42',
    que: 'El misil de radar de los destructores: te busca de lejos. Las chafitas lo engañan, y un quiebre fuerte después del lanzamiento lo puede hacer pasar de largo.',
    dato: 'ESPERAR 2 SEGUNDOS Y QUEBRAR',
    historia: 'Lo llevaban los destructores Tipo 42. La mañana del 25 de mayo, el HMS Coventry derribó así dos A-4C antes de ser hundido. Contra él, los Canberra largaban chaff y bengalas improvisados, y la táctica era esperar unos dos segundos tras el lanzamiento y quebrar el rumbo.' },
  { id: 'eyeccion', arte: 'eyeccion', name: 'LA EYECCIÓN', icono: 'avion', grupo: 'defensa',
    desc: 'La última salida',
    que: 'Con el avión perdido y cayendo, todavía te podés eyectar. Sobre el mar no hay mucho tiempo: hay que salir antes de que sea tarde, y después esperar que te vengan a buscar.',
    dato: 'MAR A 1-2 °C',
    historia: 'Amarizar en el Atlántico Sur, con el mar a 1-2 °C, era morir. Los cartuchos del asiento eyectable de los A-4Q estaban vencidos desde diciembre de 1981 y el embargo impidió reponerlos: los pilotos sorteaban avión sin saber en que estado estaba su asiento.' },
  // LOS MISILES Y LAS ARMAS (22/11, el autor: "Sea Dart, Sea Cat, Sea Wolf, Sidewinder, etc."; "nuestras armas, el
  // radar del Super Etendard, el Exocet"). `sprite`: un enemigo horneado (assets/world/enemies), cuadro `fr` de `n`.
  { id: 'seacat', buque: 't21', name: 'EL SEA CAT', grupo: 'defensa',
    desc: 'El misil chico de las fragatas',
    que: 'Lo llevan las fragatas Tipo 21 y Tipo 12. Lo guía un operador a ojo, mientras te ve: es lento, y un quiebre a tiempo lo deja atrás.',
    dato: 'GUIADO A MANO',
    historia: 'En las bahías los aviones aparecían de golpe a 2-5 km, con segundos de aviso. Ahí el fuego era de todo lo que apuntaba a ojo, Sea Cat guiado a mano incluido, y buena parte disparaba mientras pasabas y después, en la salida.' },
  { id: 'seawolf', buque: 't21', name: 'EL SEA WOLF', grupo: 'defensa',
    desc: 'La defensa cercana de los Tipo 22',
    que: 'El misil corto de las fragatas Tipo 22, bueno contra los que vienen bajo. Su punto débil: dos aviones que se cruzan lo confunden.',
    dato: 'LES DIO A DOS A-4B',
    historia: 'El 12 de mayo cayeron tres A-4B de la escuadrilla CUÑA: a dos les dieron los Sea Wolf de la Brilliant, y el tercero tocó el mar al esquivar otro misil. El 25 de mayo, el de la Broadsword no pudo resolver a dos A-4 que se cruzaban y no disparó: ese ataque terminó con el Coventry hundido.' },
  { id: 'sidewinder', sprite: { src: 'ammo/aim9_album', n: 1, fr: 0 }, name: 'EL SIDEWINDER', grupo: 'defensa',
    desc: 'El misil de los Sea Harrier',
    que: 'El misil de calor de los Sea Harrier. El AIM-9L te puede tirar de frente: quemar el turbo o quebrar encima lo hace seguir de largo.',
    dato: 'TODO-ASPECTO: SE DISPARA DE FRENTE',
    historia: 'El AIM-9L británico era todo-aspecto y logró alrededor del 80 % de derribos. El AIM-9B que podía llevar el A-4Q argentino solo enganchaba el caño de escape, y no consta un solo disparo argentino en la guerra. Esa sola diferencia explica buena parte de lo que pasó en el aire.' },
  { id: 'antiaereo', arte: 'rapier', name: 'RAPIER Y BLOWPIPE', grupo: 'defensa',
    desc: 'Desde la costa, a la salida',
    que: 'Los misiles portátiles desde tierra: aparecen en la costa y te tiran cuando pasás. El peligro grande está en la salida, no en la entrada.',
    dato: 'A 2-5 KM: SEGUNDOS DE AVISO',
    historia: 'En San Carlos y las bahías, las lomas tapaban el radar y los aviones aparecían de golpe. Bofors, Oerlikon, ametralladoras, Rapier y Blowpipe desde tierra tiraban a ojo, y buena parte del fuego llegaba cuando ya estabas pasando.' },
  { id: 'misil_exocet', arte: 'exocet', name: 'EL EXOCET', grupo: 'armas',
    desc: 'Se suelta de lejos y llega solo',
    que: 'El misil antibuque: le cargás las coordenadas, lo soltás a 20 o 30 millas y vuela solo, rozando el agua. Mal cargado, se va para otro lado.',
    dato: 'ARGENTINA SÓLO TUVO 5 EN SU PODER',
    historia: 'El Super Etendard de la Armada era el único avión argentino que podía lanzarlo. Argentina sólo tuvo cinco en su poder. El 4 de mayo, uno alcanzó al HMS Sheffield: murieron 20 tripulantes y se hundió seis días después, mientras lo remolcaban.' },
  { id: 'radar_sue', plane: 'supere', name: 'EL RADAR DEL SUPER ETENDARD', grupo: 'inteligencia',
    desc: 'Subir, prenderlo un instante, y abajo',
    que: 'Tu propio radar: te muestra el blanco, pero prenderlo es asomarte. Se sube, se prende unos segundos para apuntar, y se vuelve al ras.',
    dato: 'UNA SOLA VEZ',
    historia: 'El Super Etendard volaba al ras, sin radar, hasta la posición que había pasado el Neptune. Para apuntar subía, encendía el radar unos segundos, disparaba de lejos y se iba: nunca veía el barco.' },
  // LAS CABINAS (27/11, el autor: "agreguemos estas cabinas como estampitas"; la del Harrier, "describiendo
  // la diferencia tecnologica, todo lo que contaba un Harrier en su cabina, algo claro para denotar la diferencia del
  // Skyhawk"; la del Skyhawk, "un despelote de controles analogicos: destacar a los pilotos argentinos leyendo todo eso en
  // pocos segundos mientras esquivan y vuelan en rasante… justificando la UI del juego"). `foto`: la lamina de assets/ui/
  // (render/menus.js albumIcono). La del Harrier sale a los 20 Harrier bajados; la del Skyhawk, al terminar el tutorial. Lo del Sea Harrier: Wikipedia EN
  // (Sea Harrier: cabina elevada con burbuja, radar Ferranti Blue Fox, la palanca de las toberas; Blue Fox: no veia hacia
  // abajo sobre mar grueso); lo del A-4B: docs/historia/ARMAMENTO_1982.md §6 y AVIONES_CATALOGO.md.
  { id: 'cabina_harrier', foto: 'ui/cabina_harrier.webp', name: 'LA CABINA DEL SEA HARRIER', grupo: 'inteligencia',
    desc: 'Lo que tenía el que te perseguía',
    que: 'Cabina alta, con burbuja, para mirar todo alrededor. Adelante, el radar Blue Fox: encontraba buques de lejos y un avión del tamaño de un A-4. Junto al acelerador, la palanca de las toberas que lo dejaba despegar y aterrizar vertical en el portaaviones.',
    dato: 'RADAR Y SIDEWINDER DE FRENTE',
    historia: 'Contra el A-4B la diferencia era de otra época: el Sea Harrier te buscaba con su radar y te tiraba el AIM-9L de frente. El Skyhawk no tenía radar, ni alerta radar, ni un misil para contestar. Su punto débil: el Blue Fox veía mal hacia abajo sobre mar grueso. Por eso se volaba pegado al agua.' },
  { id: 'cabina_a4', foto: 'ui/cabina_a4.webp', name: 'LA CABINA DEL SKYHAWK', grupo: 'taller',
    desc: 'Un despelote de relojes, y el mar adelante',
    que: 'Todo es aguja: altura, velocidad, combustible, horizonte, motor. Ninguna pantalla te muestra al enemigo. Al ras, había que leerlo todo de un vistazo, sin dejar de mirar el agua, mientras se esquivaba la antiaérea y se calculaba a ojo dónde iba a caer la bomba. El tablero del juego es eso mismo.',
    dato: 'SIN RADAR, SIN ALERTA, SIN MISILES',
    historia: 'El A-4B fue a la guerra sin radar de a bordo, sin alerta radar, sin contramedidas y sin misiles aire-aire: bombas y cañón. Le preguntaron al capitán Pablo Carballo qué sentían cuando se activaba el alertador radar. Contestó: "Nada." No tenían. Lo demás lo ponían los pilotos: oficio, sangre fría y coraje.' },
];

export const temaDe = id => TEMAS.find(t => t.id === id) || null;

import { CARTAS } from './banco_suelto.js';
import { LEE } from './cartas_lee.js';
import { NUEVAS, ORDEN_GUERRA, DIBUJO_TEMA, DE_TEMA, AVIONES_ALBUM, AVIONES_ABIERTOS, AVIONES_FENIX, DE_AVION, DIBUJO_BUQUE, BUQUE_SOLO_SALIDA, MISIONES_ALBUM } from './album_lista.js';
import { PLANES } from './planes.js';
import { LIBRO_VUELO, LIBRO_SCENES, PENDIENTE, LIBRO_ABIERTAS, LIBRO_PROXIMAS } from './libro_vuelo.js';
import { ARMAMENTO } from './armamento.js';
import { SHIP_CLASS } from './ships.js';

// LOS AVIONES, LOS BUQUES Y LAS MISIONES (22/11, el autor: "las misiones o los buques pueden ser tambien, buques,
// aviones"; "cuando completa una mision con algun avion, o juega una cantidad de minutos aceptable, desbloquea la
// carta de info"). El texto NO se escribe aca: sale de lo que el juego ya tiene aprobado —la ficha y la linea de la
// guerra de cada avion (data/planes.js), las tarjetas CONTEXTO y LO QUE PASO del libro de vuelo— asi no hay dos
// versiones de la misma historia. Una salida del libro con texto PENDIENTE no entra.
// (29/11, el ingles: el texto va CRUDO —el { es, en } del avion, el castellano del libro, o una lista de trozos— y lo
// traduce render/menus.js con tx() al dibujar, asi el idioma cambia en vivo; ver data/en/cartas.js)
const ARMA = { faa: 'FUERZA AÉREA', armada: 'ARMADA', ejercito: 'EJERCITO', pna: 'PREFECTURA', civil: 'CIVIL' };
// (8/12, revision de Steam: el ingles del album salia en castellano) cada linea va como { es, en } con el ingles de la
// propia escena: tx() la resuelve al dibujar (antes iba solo el castellano y el diccionario no lo tenia)
const lineas = id => ((LIBRO_SCENES[id] && LIBRO_SCENES[id].lineas) || []).filter(l => l.es && l.es !== PENDIENTE).flatMap(l => [l.largo || l, l.luego]).filter(Boolean).map(l => ({ es: l.es, en: l.en || l.es }))   /* (22/12) `largo`: el parrafo entero, cuando la hoja del libro es un esquema con una frase corta; `luego`: lo que Juan agrega despues en el libro (la version britanica) */;
/** Sin la fecha del primer renglon de la hoja («4 DE MAYO DE 1982», parrafo aparte): en la estampita ya va en rojo, arriba. */
const sinFecha = t => String(t).replace(/^\d{1,2} [^\n]*1982\n\n/, '');
const DEF = { canon_45: 'cañón de 4,5"', seadart_lanz: 'Sea Dart', seacat_lanz: 'Sea Cat', seawolf_lanz: 'Sea Wolf', oerlikon: '20 mm' };
const defensas = n => [...new Set(((ARMAMENTO[n] || {}).sistemas || []).map(x => DEF[x.tipo]).filter(Boolean))];
/** Una lista con separadores entre los trozos (cada trozo se traduce aparte). */
const conComas = l => l.flatMap((x, i) => (i ? [', ', x] : [x]));
const conEspacios = l => l.flatMap((x, i) => (i ? [' ', x] : [x]));
const LIBRO_OK = LIBRO_VUELO.filter(m => m.desc && m.desc !== PENDIENTE && lineas(m.id.toUpperCase() + '_LO_QUE_PASO').length);

/** Cuanto hay que volar un avion para destaparlo sin completar una mision con el (segundos acumulados). */
export const ALBUM_AVION_S = 300;

export const AVIONES = PLANES.map(pl => ({
  id: 'avion:' + pl.key, tipo: 'avion', cat: 'aviones', grupo: 'alcance', plane: pl.key,
  name: pl.nombre || pl.name, desc: pl.desc || '',
  que: pl.guerra || pl.desc || '', dato: ARMA[pl.arma] || '', historia: pl.ficha || '',
}));
export const BUQUES = LIBRO_OK.filter(m => m.goal && m.goal.ship).map(m => {
  const n = m.goal.ship, a = ARMAMENTO[n] || {};
  return { id: 'buque:' + n, tipo: 'buque', cat: 'buques', grupo: 'defensa', name: n, buque: SHIP_CLASS[n] || 't21',
    desc: a.clase ? (a.clase === 'Invincible' ? 'Portaaviones clase Invencible' : a.clase) : '',
    // `que` y `historia` van en TROZOS (se traducen de a uno y se juntan al dibujar)
    que: [...(a.clase ? [a.clase === 'Invincible' ? { es: 'Invencible', en: 'Invincible' } : a.clase, '. '] : []), ...(defensas(n).length ? ['Defensas: ', ...conComas(defensas(n)), '.'] : [])],
    dato: m.fecha, historia: conEspacios(lineas(m.id.toUpperCase() + '_LO_QUE_PASO').map(l => ({ es: sinFecha(l.es), en: sinFecha(l.en) }))) };
});
export const MISIONES = LIBRO_OK.map(m => ({
  id: 'mision:' + m.id, tipo: 'mision', cat: 'misiones', grupo: 'inteligencia', name: m.name, plane: m.aviones && m.aviones[0] && m.aviones[0].plane,
  desc: m.fecha, que: m.desc, dato: m.fecha,
  // (la primera linea de CONTEXTO es el dato de la salida —fecha, hora—: ya va en `dato`)
  historia: conEspacios(lineas(m.id.toUpperCase() + '_CONTEXTO').slice(1)),
}));

// LA FAUNA (5/12, el autor: "pone fauna como tab de estampitas adicionales, cuando aparezca una en pantalla le gane
// estampita de fauna para todos los animales que encontramos. Pero solamente en mapas no en tutorial"). Se destapa la
// primera vez que la especie se VE volando —el pasillo (systems/fauna.js enPantalla) o LAS ISLAS (systems/islas/fauna3d.js
// avistados)—, nunca en el tutorial (game.js). El dibujo es PROPIO de la estampita
// (assets/world/album/<k>.png, 96x96; 19/12, el autor: rediseñar las flojas; antes era la hoja horneada, que en grande parecia un pato).
// `que`: lo que hace en el juego (systems/fauna.js). `historia`: lo de las islas, de fuentes consultadas el 5/12/2026 —
// Falklands Conservation, BirdLife, Darwin Initiative ("Dolphins of the Kelp"), IMMA (marinemammalhabitat.org),
// sealionisland.com, National Geographic, Wikipedia (Economy of the Falkland Islands; Commerson's / Peale's dolphin), animaldiversity.org,
// argentina.travel y puertopiramides.gov.ar (Peninsula Valdes), Macquarie Univ. (dieta del papua). Los numeros que las fuentes no
// coinciden (el albatros: 60 a 85 %) van como "la mayor parte".
const FAUNA_ALBUM_DEF = [
  { k: 'ballena', name: 'LA BALLENA FRANCA AUSTRAL',
    desc: 'Salta o saca la cola justo adelante',
    que: 'Primero se ve el lomo nadando; cuando estás por pasar, salta o levanta la cola. Si te la llevás por delante, se terminó el vuelo.',
    dato: 'EUBALAENA AUSTRALIS',
    historia: 'Pasa el invierno al noreste de las islas: en Berkeley Sound la escuchan los hidrófonos todos los días, de fines de mayo a principios de septiembre. En la costa patagónica, Península Valdés tiene una población importante que se reproduce ahí.' },
  { k: 'orca', name: 'LA ORCA',
    desc: 'La aleta alta que asoma y se hunde',
    que: 'Asoma a respirar en grupo, cerca del pasillo o en el mar de las islas. Se la mira y se sigue: no se cruza en el camino.',
    dato: 'ORCINUS ORCA',
    historia: 'Visitan cada año el grupo de Sea Lion Island, al sur de la isla Soledad, de octubre a febrero, a cazar elefantes marinos; una familia se mete en una pileta de marea chiquita para atrapar a las crías. En Península Valdés, en Punta Norte, se varan a propósito en la playa para cazar lobos marinos.' },
  { k: 'delfin', name: 'EL DELFÍN AUSTRAL',
    desc: 'Salta en arcos al costado del avión',
    que: 'Anda en grupos chicos y salta en arcos. Si uno salta justo cuando pasás, te golpea y te frena, como una bandada.',
    dato: 'LAGENORHYNCHUS AUSTRALIS',
    historia: 'Vive en las dos costas del sur de Sudamérica, del Pacífico chileno al Atlántico argentino, hasta pasando el cabo de Hornos. En las islas anda cerca de la costa: en un relevamiento costero, 36 de 169 avistajes fueron delfines australes.' },
  { k: 'tonina', name: 'LA TONINA OVERA',
    desc: 'Blanca y negra, chica y rápida',
    que: 'Más chica que el delfín, y salta igual: en grupo y cuando menos lo esperás. Si la chocás, te frena.',
    dato: 'CEPHALORHYNCHUS COMMERSONII',
    historia: 'Vive en las costas de la Patagonia, Tierra del Fuego, el cabo de Hornos y las islas; hay otra población lejísimos, en las Kerguelen, en el océano Índico. En las islas es de los cetáceos que más se ven: en el mismo relevamiento, 132 de los 169 avistajes.' },
  { k: 'pinguino', name: 'EL PINGÜINO PAPÚA',
    desc: 'En la orilla, caminando y parándose',
    que: 'Lo ves en las costas: camina un trecho, se para, mira, y vuelve a caminar. No choca.',
    dato: 'PYGOSCELIS PAPUA',
    historia: 'Las islas tienen cerca de un tercio de todos los pingüinos papúa del mundo: el censo de 2010 contó unas 132.000 parejas incubando. Hace el nido en la playa o entre las matas de pasto, y entre lo que come está el calamar patagónico.' },
  { k: 'lobo', name: 'EL LOBO MARINO',
    desc: 'Tirado en la costa, y cada tanto se levanta',
    que: 'En las playas, tirado al sol; cada tanto se incorpora y mira. No choca.',
    dato: 'OTARIA FLAVESCENS',
    historia: 'Las islas llegaron a tener una de las poblaciones de lobos marinos más grandes del mundo; hoy tienen una de las más chicas. En Península Valdés, en Punta Norte, comparte una colonia enorme con los elefantes marinos.' },
  { k: 'elefante', name: 'EL ELEFANTE MARINO',
    desc: 'El más grande de la costa',
    que: 'Una mole tirada en la orilla, que respira despacio y a veces levanta la cabeza. No choca.',
    dato: 'MIROUNGA LEONINA',
    historia: 'Sea Lion Island es su lugar de cría más importante en las islas: en octubre, en lo más alto de la temporada, se juntan más de dos mil. En Península Valdés hay colonias en la costa, y en octubre y noviembre las orcas cazan a las crías desde la orilla.' },
  { k: 'oveja', name: 'LA OVEJA',
    desc: 'Pastando en el campo',
    que: 'En el campo, lejos del agua: pastan, caminan un poco y levantan la cabeza. No choca.',
    dato: 'MÁS DE 800.000 A FINES DEL SIGLO XIX',
    historia: 'Desde la década de 1870 hasta 1980, la economía de las islas dependió de las ovejas. A fines del siglo XIX llegaron a ser unas 807.000.' },
  { k: 'albatros', name: 'EL ALBATROS DE CEJA NEGRA',
    desc: 'Planea alto y casi no aletea',
    que: 'Cruza el cielo planeando; cada tanto da unos aletazos y se ladea para doblar. No se te cruza.',
    dato: 'THALASSARCHE MELANOPHRIS',
    historia: 'La mayor parte de los albatros de ceja negra del mundo cría en las islas, y la colonia más grande que se conoce está ahí.' },
];
/** Las especies de la fauna que tienen estampita (las claves de systems/fauna.js y de fauna3d `avistados`). */
export const FAUNA_ESPECIES = FAUNA_ALBUM_DEF.map(f => f.k);
export const FAUNA_ALBUM = FAUNA_ALBUM_DEF.map(({ k, ...t }) => ({
  ...t, id: 'fauna:' + k, tipo: 'fauna', cat: 'fauna', grupo: 'fauna', sprite: { src: 'world/album/' + k, n: 1, fr: 0 } }));

/** EL NIVEL DE UNA MEJORA (25/11/2026, el autor: "en las que son mejoras, cambiar los colores, los bordes, el material:
 *  normal, plata y oro, con mas remaches"): 0 normal, 1 plata, 2 oro. Cuenta los escalones de su escalera —la carta que
 *  `requiere` de la MISMA familia (mismo nombre sin el numero: potencia2 → potencia3; las CHAFITAS DE REPUESTO piden
 *  chafitas1 pero son otra cosa)—, y la METRALLA y la CINTA arrancan un escalon arriba: la comun viene de fabrica. */
const familia = id => id.replace(/\d+$/, '');
function nivelCarta(c) {
  let d = c.metralla || c.cinta ? 1 : 0, k = c;
  while (k && k.requiere && familia(k.requiere) === familia(k.id)) { d++; k = CARTAS.find(x => x.id === k.requiere); }
  return Math.min(2, d);
}
/** EL REGISTRO (21/12/2026): todo lo que el juego ANOTA como hecho o elegido, sea estampita o no. Es lo que se guarda y lo que
 *  miran los logros de Steam (`CARTAS_25` cuenta cartas elegidas). Lo que se VE en el album es `ALBUM`, abajo. */
export const REGISTRO = [
  ...TEMAS.map(t => ({ ...t, tipo: 'tema', cat: 'temas' })),
  ...CARTAS.map(c => ({ ...c, tipo: 'carta', cat: 'cartas', nivel: nivelCarta(c) })),
  ...AVIONES, ...BUQUES, ...MISIONES, ...FAUNA_ALBUM,
];

// ---------- EL ALBUM (21/12/2026, data/album_lista.js): cada estampita, una curiosidad que se gana volando ----------
const deLee = n => { const L = (n.lee && LEE[n.lee]) || {}; return { que: L.que, dato: L.dato, historia: L.historia }; };
export const GUERRA = ORDEN_GUERRA.map(k => {
  if (k[0] === ':') { const t = temaDe(k.slice(1)), d = DIBUJO_TEMA[t.id];
    // (el dibujo nuevo reemplaza al que tenia: albumIcono mira foto, sprite, buque, arte, en ese orden)
    return { ...t, ...(d ? { arte: null, buque: null, sprite: null, ...d } : {}), de: DE_TEMA[t.id] || [], tipo: 'tema', cat: 'temas' }; }
  const n = NUEVAS[k];
  return { ...deLee(n), desc: '', ...n, id: 'est:' + k, marca: n.marca || n.lee, tipo: 'tema', cat: 'temas',
    prox: k === 'fenix' && !AVIONES_FENIX.some(a => AVIONES_ABIERTOS.includes(a)) };   // (se gana volando uno del Fénix)
});
const AVIONES_EST = AVIONES_ALBUM.map(k => ({ ...AVIONES.find(a => a.plane === k), de: DE_AVION[k] || [], prox: !AVIONES_ABIERTOS.includes(k) }));
const abierta = id => LIBRO_ABIERTAS.includes(id);
const BUQUES_EST = BUQUES.map(b => { const m = LIBRO_OK.find(x => x.goal && x.goal.ship === b.id.slice(6));
  // (22/12, el autor: "y pone INVENCIBLE no INVINCIBLE"): en castellano; en ingles y en los ids, como siempre
  return { ...b, ...(b.name === 'HMS INVINCIBLE' ? { name: { es: 'INVENCIBLE', en: 'HMS INVINCIBLE' } } : {}), ...(DIBUJO_BUQUE[b.name] ? { buque: null, ...DIBUJO_BUQUE[b.name] } : {}), prox: BUQUE_SOLO_SALIDA.includes(b.name) && !abierta(m.id) }; });
const MISIONES_EST = MISIONES_ALBUM.map(m => {
  if (m.libro) return { ...MISIONES.find(x => x.id === 'mision:' + m.libro), plane: null, ...m.dibujo, ...(m.resumen ? { historia: m.resumen } : {}), prox: !abierta(m.libro) };
  const p = LIBRO_PROXIMAS.find(x => (m.s ? x.s === m.s : x.es === m.es));
  return { id: 'mision:' + m.k, tipo: 'mision', cat: 'misiones', grupo: 'inteligencia', name: { es: p.es, en: p.en }, desc: p.fecha,
    que: '', dato: p.fecha, historia: '', ...m.dibujo, prox: true };
});
/** Las secciones del album, en orden (cada una es una pestaña). */
export const ALBUM_CATS = ['temas', 'aviones', 'buques', 'misiones', 'fauna'];
/** Las estampitas, en orden de seccion. `prox`: PRÓXIMAMENTE — se ve el lugar, no cuenta en el total. */
export const ALBUM = [...GUERRA, ...AVIONES_EST, ...BUQUES_EST, ...MISIONES_EST, ...FAUNA_ALBUM];
/** Lo que se ve destapado: lo ganado, y lo que una partida de antes ya tenia con otro nombre (`fundidas`). */
export const destapadas = (vistos, fundidas) => new Set(ALBUM.filter(e => vistos.has(e.id) || (fundidas && fundidas.has(e.id))).map(e => e.id));
/** LAS DE UNA PARTIDA DE ANTES (una sola vez): las estampitas nuevas que ya se habian ganado con la vieja. */
export const fundir = vistos => ALBUM.filter(e => !vistos.has(e.id) && (e.de || []).some(x => vistos.has(x))).map(e => e.id);
/** Las que cuentan: las que hoy se pueden ganar, y las PRÓXIMAMENTE que alguien ya tenia. */
export const cuentan = (lista, vistos) => lista.filter(e => !e.prox || vistos.has(e.id));
export const ALBUM_KEY = 'rasante_album';

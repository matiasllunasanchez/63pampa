// LOS LOGROS DE STEAM (18/12/2026, el autor: "van a coincidir varias [estampitas], pero no todas"; plan en
// docs/proyecto/PLAN_LOGROS_STEAM.md). UNA SOLA FUENTE para el juego y para lo que se carga a mano en Steamworks
// (`node tools/logros.mjs` arma steam/logros/LISTA.md y los iconos desde aca).
//
// Dos clases:
//   ligado  `estampita: id` — se activa cuando el album la destapa (game.js albumDescubrir). El nombre y el icono
//           son los de la estampita (data/album.js); aca va solo COMO SE GANA.
//   suelto  `regla` — no tiene estampita propia: una coleccion que se mide sobre lo destapado del album. `icono`: la
//           estampita cuyo dibujo usa (⚠ elegidos a ojo, a confirmar por el autor).
//
// API NAME (lo que se carga en Steamworks y lo que se llama): el id de la estampita en mayusculas, con `_` en lo
// que no sea letra o numero (`avion:sky` → AVION_SKY). Los sueltos lo dan a mano.
// TOPE: Steam deja 100 logros a una app nueva (tools/unit.js lo controla). Las descripciones no nombran teclas
// (videos sin teclas) ni dan datos historicos: esos quedan en la estampita, que ya tiene sus fuentes.
// LA DEMO NO DA LOGROS (Valve recomienda desactivarlos en las demos): game.js solo llama con FULL.
import { MOVES } from './moves.js';

export const apiDe = id => String(id).toUpperCase().replace(/[^A-Z0-9]+/g, '_').replace(/^_|_$/g, '');

const L = (estampita, es, en, oculto) => ({ api: apiDe(estampita), estampita, desc: { es, en }, ...(oculto ? { oculto: true } : {}) });

// LOS AVIONES QUE SON LOGRO: los de combate que estuvieron en la guerra. Los del pack de apoyo (Pampa, Mirage), el
// Escuadron Fenix y los helicopteros quedan solo como estampita. ⚠ A CONFIRMAR por el autor: cuales salen en la v1.
export const AVIONES_LOGRO = ['sky', 'dagger', 'supere', 'a4q', 'a4c', 'herc', 'pucara', 'mb339', 'neptune'];

const M_ES = 'Cumplí esta salida del libro de vuelo.', M_EN = 'Complete this flight-log sortie.';
// (el buque se destapa al cumplir su salida o al dejarlo `hundido` en el juego: game.js albumMisionCumplida / blancoSys)
const B_ES = 'Cumplí el ataque a este buque.', B_EN = 'Complete the attack on this ship.';

export const LOGROS = [
  // ---- LOS TEMAS: lo que el juego te hace vivir ----
  L('rasante', 'Volá pegado al agua por primera vez.', 'Fly skimming the water for the first time.'),
  L('salitre', 'Que la sal del mar te tape el parabrisas.', 'Let the sea salt crust over your windscreen.'),
  L('frio', 'Juntá hielo en las alas adentro de una nube.', 'Pick up ice on your wings inside a cloud.'),
  L('chancha', 'Cargá combustible en vuelo de la Chancha.', 'Refuel in flight from the Chancha.'),
  L('espoletas', 'Que una bomba tuya pegue y no explote.', 'Have one of your bombs hit and not go off.', true),
  L('radar', 'Que te vea el radar de un buque.', 'Get spotted by a ship\'s radar.'),
  L('seadart', 'Que te tiren un Sea Dart.', 'Have a Sea Dart fired at you.'),
  L('eyeccion', 'Eyectate de un avión perdido.', 'Eject from a doomed aircraft.', true),
  L('seacat', 'Que te tiren un Sea Cat.', 'Have a Sea Cat fired at you.'),
  L('seawolf', 'Que te tiren un Sea Wolf.', 'Have a Sea Wolf fired at you.'),
  L('sidewinder', 'Que un Sea Harrier te tire un Sidewinder.', 'Have a Sea Harrier fire a Sidewinder at you.'),
  L('antiaereo', 'Pasá por arriba de la antiaérea de la costa.', 'Fly over the coastal air defences.'),
  L('misil_exocet', 'Cargale las coordenadas a un Exocet.', 'Load the coordinates into an Exocet.'),
  L('radar_sue', 'Prendé el radar del Super Étendard.', 'Switch on the Super Étendard\'s radar.'),
  L('cabina_harrier', 'Derribá 20 Sea Harrier.', 'Shoot down 20 Sea Harriers.', true),
  L('cabina_a4', 'Terminá el tutorial.', 'Finish the tutorial.'),
  // ---- EL LIBRO DE VUELO: las salidas y sus buques ----
  L('mision:r6', M_ES, M_EN),
  L('mision:r1', M_ES, M_EN),
  L('mision:r2', M_ES, M_EN),
  L('mision:r3', M_ES, M_EN),
  L('mision:r5', M_ES, M_EN),
  L('mision:r4', M_ES, M_EN),
  L('buque:HMS SHEFFIELD', B_ES, B_EN),
  L('buque:HMS GLASGOW', B_ES, B_EN),
  L('buque:HMS ARDENT', B_ES, B_EN),
  L('buque:HMS INVINCIBLE', B_ES, B_EN),
  L('buque:HMS PLYMOUTH', B_ES, B_EN),
  // ---- LOS AVIONES ----
  ...AVIONES_LOGRO.map(k => L('avion:' + k, 'Cumplí una misión con este avión, o volalo 5 minutos.', 'Complete a mission with this aircraft, or fly it for 5 minutes.')),
  // ---- LOS SUELTOS: colecciones del album (sin estampita propia) ----
  { api: 'FAUNA_TODA', icono: 'fauna:albatros', regla: { cat: 'fauna', todas: true },
    name: { es: 'EL BESTIARIO DEL SUR', en: 'THE SOUTHERN BESTIARY' },
    desc: { es: 'Avistá todas las especies de la fauna.', en: 'Spot every species of wildlife.' } },
  { api: 'MANIOBRAS_TODAS', icono: 'splits', regla: { cat: 'cartas', maniobras: true, todas: true },
    name: { es: 'TODAS LAS MANIOBRAS', en: 'EVERY MANOEUVRE' },
    desc: { es: 'Elegí alguna vez todas las cartas de maniobra.', en: 'Pick every manoeuvre card at least once.' } },
  { api: 'CARTA_ORO', icono: 'metralla3', regla: { cat: 'cartas', nivel: 2 },
    name: { es: 'DE ORO', en: 'GOLD' },
    desc: { es: 'Conseguí una carta de oro.', en: 'Get a gold card.' } },
  { api: 'CARTAS_25', icono: 'chafitas1', regla: { cat: 'cartas', min: 25 },
    name: { es: 'EL MAZO', en: 'THE DECK' },
    desc: { es: 'Elegí 25 cartas de mejora distintas.', en: 'Pick 25 different upgrade cards.' } },
  { api: 'CARTAS_TODAS', icono: 'exocet', regla: { cat: 'cartas', todas: true },
    name: { es: 'EL MAZO ENTERO', en: 'THE FULL DECK' },
    desc: { es: 'Elegí alguna vez todas las cartas de mejora.', en: 'Pick every upgrade card at least once.' } },
  { api: 'ALBUM_MITAD', icono: 'rasante', regla: { fraccion: 0.5 },
    name: { es: 'MEDIO ÁLBUM', en: 'HALF THE ALBUM' },
    desc: { es: 'Completá la mitad del álbum de estampitas.', en: 'Fill in half of the sticker album.' } },
  { api: 'ALBUM_COMPLETO', icono: 'cabina_a4', regla: { fraccion: 1 },
    name: { es: 'EL ÁLBUM LLENO', en: 'THE FULL ALBUM' },
    desc: { es: 'Completá el álbum de estampitas entero.', en: 'Fill in the whole sticker album.' } },
];

export const LOGRO_DE = new Map(LOGROS.filter(l => l.estampita).map(l => [l.estampita, l.api]));
export const SUELTOS = LOGROS.filter(l => l.regla);

/** ¿Se cumple la regla de un suelto? `vistos`: Set de ids destapados; `album`: data/album.js REGISTRO (todo lo que se anota:
 *  las cartas elegidas cuentan aunque ya no sean estampita). MEDIO ALBUM y EL ALBUM LLENO miran las estampitas que se ven:
 *  `est.lista` (ALBUM) y `est.vistos`; las PRÓXIMAMENTE no cuentan. */
export function cumple(regla, vistos, album, est) {
  if (regla.fraccion && est) { const l = est.lista.filter(e => !e.prox);
    return l.length > 0 && l.filter(e => est.vistos.has(e.id)).length >= Math.ceil(l.length * regla.fraccion); }
  if (regla.fraccion) return album.length > 0 && album.filter(e => vistos.has(e.id)).length >= Math.ceil(album.length * regla.fraccion);
  let pool = album.filter(e => e.cat === regla.cat);
  if (regla.maniobras) pool = pool.filter(e => MOVES[e.id]);
  if (!pool.length) return false;
  const vis = pool.filter(e => vistos.has(e.id));
  if (regla.nivel) return vis.some(e => (e.nivel || 0) >= regla.nivel);
  if (regla.todas) return vis.length === pool.length;
  return vis.length >= (regla.min || 1);
}

/** Todos los API names que corresponden a lo destapado (ligados + sueltos cumplidos). */
export function logrosGanados(vistos, album, est) {
  const out = [];
  for (const [id, api] of LOGRO_DE) if (vistos.has(id)) out.push(api);
  for (const s of SUELTOS) if (cumple(s.regla, vistos, album, est)) out.push(s.api);
  return out;
}

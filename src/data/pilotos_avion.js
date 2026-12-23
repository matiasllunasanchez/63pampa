// EL PILOTO DE CADA AVION en los modos sueltos (POR LA PATRIA y CICLO DE MUERTE), autor 24/10: "un
// piloto para cada avion seleccionable (...) los pilotos random tienen que estar todos dentro de
// aviones". Una clave por avion de data/planes.js; null = sin retratos (el HUD queda sin cara). Los pilotos
// propios de cada avion esperan en docs/historia/chats_hojas/13_… a 27_… (ver 00_INDICE.md).
//
// `caras`: el retrato de assets/portraits para cada gesto del HUD (GESTOS de data/gestos.js). Van
// todas las de ADENTRO DEL AVION: la cara del piloto se ve volando. La Chancha es el unico personaje
// CRUZADO —campaña y modos sueltos— y en vuelo usa sus chancha_cab_* (con la cabina del Hercules).
//
// POR AHORA TODOS SON EL CRIOLLO (autor, 11/11: "todos los de por la patria o ciclo de muerte tienen que
// ser el criollo") menos el Hercules, que es la Chancha. Cuando un avion tenga su piloto, se cambia su fila.
// (6/12, el autor: "mejor 2 pilotos, Tero y Chancha"): en los modos sueltos vuela TERO con el casco puesto
// (retratos pixel de la cabina, tools/retratos_pixel_instalar.py) en vez del Criollo. La constante conserva
// el nombre para no tocar la tabla; el Criollo viejo queda en av_a4b_*.
const CRIOLLO = { nombre: 'TERO', caras: { neutro: 'tero_casco_neutro', sonrisa: 'tero_casco_sonrisa', preocupado: 'tero_casco_preocupado', ceno: 'tero_casco_ceno', roto: 'tero_casco_roto' } };
// LA CHANCHA (6/12) vuela SOLO el Hercules ("la Chancha queda solo Chancha").
const CHANCHA = { nombre: 'LA CHANCHA', caras: { neutro: 'chancha_cab_escucha', sonrisa: 'chancha_cab_sonrisa', preocupado: 'chancha_cab_preocupado', ceno: 'chancha_cab_concentrado', roto: 'chancha_cab_roto' } };
// LOS DE CABINA GRANDE (6/12, el autor: "hacé otros 2 pilotos con cabina grande… los otros dos para el resto, de cara
// aleatoria", "del estilo argentino de la epoca"): transporte y multimotores que no son el Hercules. Retratos pixel en la
// cabina verde de un avion grande (assets/source/retratos/pixel/cab_grande/). Cada CORRIDA sortea uno de los dos.
// (6/12, despues: "estos dos aplicalos en todos de manera aleatoria excepto la Chancha": TODOS los aviones menos el
// Hercules. Tero con casco ya no vuela en los modos sueltos; CRIOLLO queda definido por si se vuelve atras.)
// (6/12, mas tarde: "reutilicemos los pilotos existentes… y generemos 2 mas… de manera aleatoria"): el sorteo es sobre
// TODOS los pilotos generales (data/pilotos_generales.js): el Criollo, el Viejo, el de la Fabrica, el Flaco y el Tano.
import { pilotosDe } from './pilotos_generales.js';

// (6/12: los Skyhawk sortean entre los suyos, PILOTOS_SKYHAWK; el resto, entre los generales)
const elegido = new Map(), ultimo = new Map();   // (23/12, el autor: "trata de no repetir y darme variedad"): `ultimo` = el de la corrida anterior, que no vuelve a salir enseguida
let tAnterior = Infinity;
/** El piloto de ESTA corrida para ese pozo: se sortea cuando el reloj de la corrida vuelve a empezar (`t` baja). */
function sortearGrande(t, pozo) {
  if (!(t >= tAnterior)) elegido.clear();
  tAnterior = t;
  if (!elegido.has(pozo)) {
    const otros = pozo.length > 1 ? pozo.filter(p => p !== ultimo.get(pozo)) : pozo, p = otros[Math.floor(Math.random() * otros.length)];
    elegido.set(pozo, p); ultimo.set(pozo, p);
  }
  return elegido.get(pozo);
}
const GRANDE = 'grande';   // marca: el piloto se sortea (pilotoDelAvion)

/** El piloto de un avion en los modos sueltos (o null). `t` = run.t, para sortear uno por corrida. */
export function pilotoDelAvion(key, t) {
  const p = PILOTOS_AVION[key];
  return p === GRANDE ? sortearGrande(t, pilotosDe(key)) : p || null;
}

export const PILOTOS_AVION = {
  sky: GRANDE,
  dagger: GRANDE,
  supere: GRANDE,
  a4q: GRANDE,
  a4c: GRANDE,
  herc: CHANCHA,
  mirage: GRANDE,
  pampa: GRANDE,
  pucara: GRANDE,
  mb339: GRANDE,
  neptune: GRANDE,
  learjet: GRANDE,
  citation: GRANDE,
  merlin: GRANDE,
  mu2: GRANDE,
  aerostar: GRANDE,
  commander: GRANDE,
  guarani: GRANDE,
  // (30/11: faltaban — los helicopteros, el T-34C y el Skyvan volaban sin cara en el tablero; "todos el criollo", 11/11)
  chinook_faa: GRANDE, chinook_ej: GRANDE, uh1h: GRANDE, bell212: GRANDE, puma_ej: GRANDE, puma_pna: GRANDE,
  a109: GRANDE, t34c: GRANDE, skyvan: GRANDE,
};

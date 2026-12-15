// SKINS DE LOS FIELES DE PLATA: la variante del sprite del A-4 que vuela cada piloto.
//
// POR QUE EXISTE. Todos los Fieles vuelan el mismo modelo (A-4B; ver AVIONES_ESCUADRON.md), y
// hasta ahora el juego los dibujaba a TODOS con la misma hoja: en la formacion de despegue y en
// el relevo eran cinco aviones identicos. Cada skin es la misma celula con UNA marca distinta.
//
// LAS MARCAS VIVEN EN EL ALA, y no es una decision estetica. La camara del sprite mira desde
// atras y 10 grados arriba: a ese angulo la DERIVA se ve de canto (2 px) y el ALA se ve
// escorzada al ~18%. Horneando y midiendo: una franja en la deriva es INVISIBLE, y un dibujo
// sobre el ala se aplasta. Lo unico que sobrevive es la variacion a lo largo de la envergadura.
// Por eso el terito, el anillo rojo del Gitano y el matecito —que en el guion van en el FLANCO
// del fuselaje— no pueden estar aca: ese flanco no aparece en ningun alabeo. Siguen siendo canon
// para el arte dibujado; esto es su traduccion a 84 px. Las marcas se definen en
// tools/bake_planes.html (MARCAS) y se hornean con bake_planes_run.js.
//
// FALLBACK. `skinOf()` devuelve null si la skin no esta lista o no existe, y el que dibuja cae
// a la hoja generica del avion elegido. Eso es lo que hace que esto sea seguro: el build web
// puede descartar estos archivos por el limite de 16 MB y el juego se sigue viendo bien.

// La ruta se arma concatenando, asi que en el bundle sobrevive SOLO esta base — que es lo que
// tools/build_web.py reemplaza por un data: muerto para dejar las skins afuera del build web.
// El prefijo 'skin_' va ACA y no en cada entrada para que esa sustitucion tenga un solo blanco.
const DIR = '../assets/planes/a4-skyhawk/skin_';
// EL HORNO VIEJO (data/horno.js): con `?horno=three` las skins son las de three.js, guardadas en
// a4-skyhawk/three/. Se arma desde DIR (y no con otro literal) por la misma razon de arriba.
import { HORNO_VIEJO } from './horno.js';
const DIR_HOJAS = HORNO_VIEJO ? DIR.replace('skin_', 'three/skin_') : DIR;
// nombre de piloto (el de data/pilots.js FIELES) -> archivo base de su variante
const ARCHIVO = {
  TERO: 'tero', PUMA: 'puma', GITANO: 'gitano',
  VASCO: 'vasco', PICHON: 'pichon',
};

// (28/11, PLAN_OPTIMIZACION P2) las skins se piden la PRIMERA vez que se dibuja ese piloto, no al arrancar
const cache = {};
function cargarSkin(nombre) {
  if (cache[nombre] || !ARCHIVO[nombre]) return;
  const s = { img: new Image(), img2: new Image(), img3: new Image(), img4: new Image(), img5: new Image(), img6: new Image(), img7: new Image(), img8: new Image(), img9: new Image(), img10: new Image() };
  s.img.src = DIR_HOJAS + ARCHIVO[nombre] + '.png';
  s.img2.src = DIR_HOJAS + ARCHIVO[nombre] + '2.png';
  // la 3 es la del PODER RASANTE (otro punto de vista). La skin del piloto tiene que existir
  // tambien ahi: la marca del ala es la unica señal de que ya no estas volando tu avion, y
  // perderla justo durante los 12 s del poder seria perderla cuando mas se ve el avion.
  s.img3.src = DIR_HOJAS + ARCHIVO[nombre] + '3.png';
  if (!HORNO_VIEJO) s.img4.src = DIR_HOJAS + ARCHIVO[nombre] + '4.png';   // LA COBRA (el freno; three no la tiene)
  if (!HORNO_VIEJO) s.img5.src = DIR_HOJAS + ARCHIVO[nombre] + '5.png';   // LA HOJA FINA (14/10: 13 x 5 poses)
  if (!HORNO_VIEJO) s.img6.src = DIR_HOJAS + ARCHIVO[nombre] + '6.png';   // EL TONEL EN VERTICAL (21/11)
  if (!HORNO_VIEJO) s.img7.src = DIR_HOJAS + ARCHIVO[nombre] + '7.png';   // EL TONEL DEL PODER RASANTE (27/11)
  if (!HORNO_VIEJO) s.img8.src = DIR_HOJAS + ARCHIVO[nombre] + '8.png';   // EL TONEL DEL PASILLO (28/11)
  if (!HORNO_VIEJO) s.img9.src = DIR_HOJAS + ARCHIVO[nombre] + '9.png';   // LAS PIRUETAS VERTICALES DEL PODER (9/12)
  if (!HORNO_VIEJO) s.img10.src = DIR_HOJAS + ARCHIVO[nombre] + '10.png';   // LA CORRIDA DE ESQUIVE DEL PODER (15/12)
  cache[nombre] = s;
}

/** ¿Esta imagen sirve para dibujar? Se le PREGUNTA a la imagen en vez de guardar un flag —
 *  misma razon que en render/soldiers.js: un flag depende de que nadie pise `onload`. */
const lista = im => im.complete && im.naturalWidth > 0;

/** La skin de `nombre` (TERO, PUMA…) o null si no hay. `null` es una respuesta valida: el que
 *  dibuja cae a la hoja generica. Nunca tira. Con `pl` (el avion que se esta dibujando), solo si es
 *  el A-4: las skins son de esa celula, y un Dagger de las pruebas no puede volar con chapa de A-4. */
export function skinOf(nombre, pl) {
  if (pl && !/a4-skyhawk\//.test(pl.sheet || '')) return null;
  cargarSkin(nombre);
  const s = cache[nombre];
  if (!s || !lista(s.img)) return null;
  return { sheetImg: s.img, sheet2Img: lista(s.img2) ? s.img2 : null,
           sheet3Img: lista(s.img3) ? s.img3 : null, sheet4Img: lista(s.img4) ? s.img4 : null,
           sheet5Img: lista(s.img5) ? s.img5 : null, sheet6Img: lista(s.img6) ? s.img6 : null, sheet7Img: lista(s.img7) ? s.img7 : null, sheet8Img: lista(s.img8) ? s.img8 : null,
           sheet9Img: lista(s.img9) ? s.img9 : null, sheet10Img: lista(s.img10) ? s.img10 : null };
}

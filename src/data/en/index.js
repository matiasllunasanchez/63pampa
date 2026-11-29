// EL INGLES DE LOS TEXTOS QUE NO VIVEN EN data/strings.js. Datos puros.
//
// Los datos del juego (cartas, album, libro de vuelo, tutorial, perfiles, maniobras...) se escriben
// en castellano en su propio archivo. Su ingles vive aca, como un diccionario { 'texto en castellano':
// 'English text' }, y lo aplica tx() de core/i18n.js al momento de mostrarlo. Asi el dato no cambia
// de forma y, si el castellano se edita, cae al castellano nuevo en vez de mostrar algo viejo.
// Un archivo por area para que se puedan editar por separado.
import { EN_CARTAS } from './cartas.js';
import { EN_MISIONES } from './misiones.js';
import { EN_DATOS } from './datos.js';
import { EN_HISTORIA } from './historia.js';
import { EN_ACCIONES } from './acciones.js';

export const EN = Object.assign({}, EN_HISTORIA, EN_ACCIONES, EN_MISIONES, EN_DATOS, EN_CARTAS);

// CONTRA QUE PEGA UN TIRO EN EL PASILLO (24/12, el autor, de los disparos en las olas: "y lo mismo para la tierra, contra todo lo que sea
// tierra o montaña"). Una bala solo miraba el piso cuando ya estaba a ras: cruzaba la isla, la loma y la ladera sin una marca. Aca no se inventa
// ninguna altura: se pregunta a las MISMAS cuentas que dibujan y que matan (geografia.js, zigzag.js); la de las lomadas de los costados la
// presta render/colinas.js (`lomas.alto`), que es donde vive. Solo contesta donde pego: no cambia daño ni puntos.
import { esTierraEn, alturaSuelo, sueloEn } from './geografia.js';
import { pared, enPared, barreraDe } from './zigzag.js';
import { COLINA_X0, ZZ_PARED_X, ZZ_PUENTE_PILAR } from '../data/tuning.js';
export const lomas = { alto: null };
/** `x` del carril, `y` en metros, `wz` la profundidad de mundo → { y, suelo: 'turba' | 'arena' | 'metal' } de lo que hay ahi, o null si es aire o agua. */
export function sueloDelTiro(x, y, wz) {
  if (esTierraEn(x, wz)) { const h = alturaSuelo(x, wz) + 0.2; if (y <= h) return { y: h, suelo: sueloEn(wz) === 'coast' ? 'arena' : 'turba' }; }
  if (pared()) {
    if (enPared(x, y, wz, 0)) return { y, suelo: 'arena' };   // (la piedra: polvo claro)
    const c = barreraDe(wz), b = c && y >= c.y0 && y <= c.y1 ? c : null;   // (la franja entera, como se ve: el margen de enBarrera es para el avion)
    if (c && !b && c.tipo === 'puente' && y < c.y0 && Math.abs(Math.abs(x) - ZZ_PARED_X + ZZ_PUENTE_PILAR.ADENTRO) < ZZ_PUENTE_PILAR.SEMI) return { y, suelo: 'metal' };   // (la columna: chispas)
    if (c && !b && c.tipo === 'madera' && y < c.y0 && Math.abs(Math.abs(x) - ZZ_PARED_X + ZZ_PUENTE_PILAR.MADERA) < 5) return { y, suelo: 'turba' };   // (el caballete: polvo y astillas)
    if (b && b.tipo !== 'cables') return { y, suelo: b.tipo === 'puente' ? 'metal' : b.tipo === 'roca' ? 'arena' : 'turba' };   // (los cables: la bala pasa entre ellos)
  }
  if (lomas.alto && Math.abs(x) >= COLINA_X0 && y <= lomas.alto(x, wz)) return { y, suelo: 'turba' };
  return null;
}

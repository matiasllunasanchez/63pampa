// LA BOMBA, EXPLICADA (24/12/2026; un amigo del autor no pasaba la etapa: "se pone en verde la mira y todo pero me dice le erraste").
// Medido en la pasada del tutorial: a menos de 8 m la mira nunca se pone verde, y soltando en ambar la bomba se queda corta. Aca vive
// lo que se dice, puro y sin dibujar: POR QUE se erro (el texto blanco debajo de ¡LE ERRASTE!) y, en el tutorial, que corregir (lo dicen Pichón y el Turco por radio: nada de textos flotantes, el autor, 24/12).
// `h` es la foto de systems/blanco.js `hud()`.

/** Desde cuantas unidades de mundo antes de la ventana es «MUCHO antes» (~1 s de vuelo). */
export const MUY_ANTES = 150;

/** COMO VENIA AL SOLTAR: 'verde' | 'bajo' | 'alto' | 'muyAntes' | 'antes' | 'tarde' | null. La altura manda sobre la distancia: desde muy
 *  abajo el verde no llega nunca, asi que decirle «la soltaste antes» lo haria errar de nuevo. `alRas`: el poder RASANTE, que vale a esa altura. */
export function alSoltar(h, alRas = false) {
  if (!h || !h.enAtaque) return null;
  if (h.listo) return 'verde';
  if (h.alt > 0 && !alRas) return 'bajo';
  if (h.alt < 0) return 'alto';
  if (h.ejeD == null || h.ejeD === 0) return null;
  return h.ejeD < 0 ? 'tarde' : h.ejeD > MUY_ANTES ? 'muyAntes' : 'antes';
}
/** EL TEXTO de por que erro (clave de data/strings.js): lo que hizo la bomba (`k` de `tiroDice`) con como venia al soltar. Si no cierran
 *  —soltada en verde y se quedo corta—, se dice lo que hizo la bomba y nada mas. */
export function motivo(k, como) {
  if (k === 'corta') return { bajo: 'rot_ibasBajo', antes: 'rot_antes', muyAntes: 'rot_muyAntes' }[como] || 'rot_corta';
  if (k === 'larga') return { alto: 'rot_ibasAlto', tarde: 'rot_soltoTarde' }[como] || 'rot_larga';
  return 'rot_' + k;
}
/** LO QUE DICE LA RADIO DEL TUTORIAL al errar (clave de `avisos`, data/tutorial.js), segun el motivo: que corregir. Antes era una linea al azar,
 *  y a uno que la solto muy antes le podia tocar «Soltala mas temprano». */
export const corrige = m => ({ rot_ibasBajo: 'bl_errBajo', rot_ibasAlto: 'bl_errAlto', rot_antes: 'bl_errAntes', rot_muyAntes: 'bl_errAntes', rot_soltoTarde: 'bl_errTarde', rot_sinSoltar: 'bl_errTarde', rot_sinMira: 'bl_errMira' }[m] || 'bl_errado');

/** EL TIEMPO SE FRENA con la mira en verde, solo en el tutorial (el autor: "quiza relentizar el tiempo"). `ENTRA`: s que tarda en frenar y en
 *  soltar. `DESDE`: hasta que distancia del buque apretar sin la mira cuenta como querer soltarla (unidades de mundo). */
export const GUIA = { DESDE: 1500, LENTO: 0.4, ENTRA: 0.2 };

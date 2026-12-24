// LAS CAPAS DEL MUNDO, de lejos a cerca. Si dibujar UNA falla se saltea esa sola: antes la excepcion cortaba el cuadro entero y
// se perdia todo lo que viene despues (el avion y el tablero). Cada falla distinta se anota una vez, con que era.
const avisadas = new Set();
/** `capas`: [{ z, f, que? }]. `avisa`: a donde va la nota (la consola, que en Electron termina en rasante.log). */
export function pintaCapas(ctx, capas, avisa = console.error) {
  capas.sort((a, b) => b.z - a.z);
  for (const c of capas) {
    const m = ctx.getTransform();
    try { c.f(); }
    catch (e) {
      ctx.setTransform(m); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      const nota = (c.que || 'algo del mundo') + ' a z ' + c.z + ': ' + (e && e.stack || e), clave = (c.que || '') + (e && e.message);
      if (!avisadas.has(clave)) { avisadas.add(clave); avisa('[RASANTE] no se pudo dibujar ' + nota); }
    }
  }
}

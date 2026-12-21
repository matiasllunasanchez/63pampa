// DONDE VA CADA COSA EN LA RUEDA DEL SECUNDARIO (20/12, el autor: "y esto con le texto no puede pasar debe qedar bien ordenado sino
// acortemos texto"). Puro: dado el numero de opciones y los textos, el BLOQUE de cada porcion —nombre, dibujo y descripcion, uno
// abajo del otro y centrados— entra entero en ella, con MARGEN a las dos rayas, al aro y al cubo. La cantidad va aparte, en el
// borde de adentro (13/12, el autor). Lo dibuja render/hud.js drawRuedaSec; tools/unit.js mide cada renglon contra su porcion.
export const RUEDA = { R: 52, HUB: 12, FONDO: 'rgba(8,12,16,0.78)', MARGEN: 2, AIRE: 3.5, MED: 32, CANT: 4.5, F_NOM: 5, F_DESC: 2.4, PASO: 3,
  // MARGEN lo minimo que pide el test · AIRE lo que se busca (con menos, prueba con un renglon mas) · MED donde va el centro del bloque
  ANCHO: 0.61 };   // ANCHO: lo que mide una letra monoespaciada sobre el cuerpo (Menlo 0,602; Consolas 0,55; Courier New 0,60)
const ICONO = { nada: [14, 9] }, ICONO_BOMBA = [6, 11.6];   // ancho y alto de lo que se dibuja (parado, a 1,2)
const anchoDe = (t, f) => t.length * f * RUEDA.ANCHO;

/** Lo que le sobra a un rectangulo centrado en (x, y) hasta el borde mas cercano de su porcion (negativo = se sale). */
export function holgura(n, i, x, y, w, h) {
  const a = -Math.PI / 2 + i * 2 * Math.PI / n, m = Math.PI / n, x0 = x - w / 2, x1 = x + w / 2, y0 = y - h / 2, y1 = y + h / 2;
  let d = Math.hypot(Math.max(x0, 0, -x1), Math.max(y0, 0, -y1)) - RUEDA.HUB;
  for (const [px, py] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) {
    d = Math.min(d, RUEDA.R - Math.hypot(px, py));
    if (n > 1) for (const s of [-1, 1]) d = Math.min(d, -s * (-Math.sin(a + s * m) * px + Math.cos(a + s * m) * py));   // las dos rayas
  }
  return d;
}

/** Las formas de partir el texto, de menos a mas renglones y parejas. ' · ' separa dos ideas y siempre corta. */
function cortes(desc, tope = 4) {
  const ideas = desc.split(' · ');
  const salida = [];
  const largo = l => Math.max(...l.map(t => t.length));
  const maxL = Math.max(...ideas.map(t => t.length));
  for (let c = maxL; c >= 6; c--) {
    const ls = ideas.flatMap(t => { const r = ['']; for (const p of t.split(' ')) { const u = r[r.length - 1]; if (u && u.length + 1 + p.length > c) r.push(p); else r[r.length - 1] = u ? u + ' ' + p : p; } return r; });
    if (ls.length > tope) break;
    const ya = salida.find(s => s.length === ls.length);
    if (!ya) salida.push(ls); else if (largo(ls) < largo(ya)) salida[salida.indexOf(ya)] = ls;
  }
  return salida;
}

const cache = new Map();
/** El bloque de la porcion `i` de `n`: { x, yNom, yIco, lineas: [{ t, y }], cant: { x, y }, sobra }, desde el centro de la rueda. */
export function bloque(n, i, o) {
  const clave = `${n}|${i}|${o.k}|${o.nombre}|${o.desc || ''}|${o.n != null}`;
  if (cache.has(clave)) return cache.get(clave);
  const a = -Math.PI / 2 + i * 2 * Math.PI / n, ic = ICONO[o.k] || ICONO_BOMBA, cant = { x: Math.cos(a) * (RUEDA.HUB + RUEDA.CANT), y: Math.sin(a) * (RUEDA.HUB + RUEDA.CANT) };
  const hN = RUEDA.F_NOM * 0.75, hD = RUEDA.F_DESC * 0.8;
  let mejor = null;
  for (const ls of o.desc ? cortes(o.desc) : [[]]) {
    // el bloque, de arriba a abajo: [ancho, alto, centro]
    const alto = hN + 1.6 + ic[1] + (ls.length ? 1.6 + (ls.length - 1) * RUEDA.PASO + hD : 0);
    let y = -alto / 2; const cajas = [[anchoDe(o.nombre, RUEDA.F_NOM), hN, y + hN / 2]]; y += hN + 1.6;
    cajas.push([ic[0], ic[1], y + ic[1] / 2]); y += ic[1] + 1.6;
    ls.forEach((t, j) => cajas.push([anchoDe(t, RUEDA.F_DESC), hD, y + j * RUEDA.PASO + hD / 2]));
    let m = null;
    const pr = (x, yy) => {
      let s = 99; for (const [w, h, c] of cajas) {
        s = Math.min(s, holgura(n, i, x, yy + c, w, h));
        if (o.n != null) s = Math.min(s, Math.max(Math.abs(x - cant.x) - w / 2 - 1.7, Math.abs(yy + c - cant.y) - h / 2 - 2));   // sin tocar la cantidad
        if (m && s * 10 <= m.p) return;
      }
      // primero que entre con AIRE; despues, lo mas cerca posible del medio de su porcion
      const p = Math.min(s, RUEDA.AIRE) * 10 - Math.hypot(x - Math.cos(a) * RUEDA.MED, yy - Math.sin(a) * RUEDA.MED);
      if (!m || p > m.p) m = { s, x, yy, p };
    };
    const simple = Math.abs(Math.cos(a)) < 1e-6;   // arriba y abajo: sobre el eje
    for (let yy = -RUEDA.R; yy <= RUEDA.R; yy += 0.25) if (simple) pr(0, yy); else for (let x = -RUEDA.R; x <= RUEDA.R; x += 0.5) pr(x, yy);
    const b = { x: m.x, yNom: m.yy + cajas[0][2], yIco: m.yy + cajas[1][2], lineas: ls.map((t, j) => ({ t, y: m.yy + cajas[2 + j][2] })), cant, sobra: m.s,
      cajas: cajas.map(([w, h, c]) => ({ x: m.x, y: m.yy + c, w, h })) };
    if (!mejor || b.sobra > mejor.sobra + 0.3) mejor = b;
    if (mejor.sobra >= RUEDA.AIRE - 1e-9) break;   // con los menos renglones que entran con aire
  }
  cache.set(clave, mejor);
  return mejor;
}

// EL CUADRO SUELTO: un cuadro de una hoja grande, recortado una vez a su propio lienzo.
// EL CUADRO SUELTO (3/12/2026, medido: en tormenta POR LA PATRIA caia a 5-10 fps y el tiempo se iba en ESTE drawImage).
// Las hojas de cerca son enormes —skin_<x>3_hd es de 8400x1680, ~56 MB de textura— y dibujar un cuadro de una obliga a
// tener la hoja ENTERA en la GPU: con el resto de lo que pesa una tormenta la memoria no alcanza y la sube de nuevo cada
// cuadro. Asi se recorta el cuadro que se usa UNA vez a un lienzo propio (168x168) y se dibuja ese: lo mismo en pantalla.
// Lo usan la hoja de cerca (render/hojaHd.js) y el borde de luz (render/borde.js). Tope CUADROS_MAX (~300 cuadros): pasado, se olvida el mas viejo.
const CUADROS = new Map(), CUADROS_MAX = 300;
export function cuadro(hd, x, y, w, h) {
  let porHoja = CUADROS.get(hd);
  if (!porHoja) { porHoja = new Map(); CUADROS.set(hd, porHoja); }
  const k = x + ',' + y + ',' + w + ',' + h;
  let c = porHoja.get(k);
  if (c) { porHoja.delete(k); porHoja.set(k, c); return c; }   // (al final: el mas usado queda ultimo)
  c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h);
  c.getContext('2d').drawImage(hd, x, y, w, h, 0, 0, w, h);
  porHoja.set(k, c);
  let n = 0; for (const m of CUADROS.values()) n += m.size;
  if (n > CUADROS_MAX) { const viejo = porHoja.keys().next().value; porHoja.delete(viejo); }
  return c;
}

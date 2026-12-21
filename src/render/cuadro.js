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
  c.getContext('2d').drawImage(residente(hd) || hd, x, y, w, h, 0, 0, w, h);   // (21/12: la hoja gigante, desde su bitmap)
  porHoja.set(k, c);
  let n = 0; for (const m of CUADROS.values()) n += m.size;
  if (n > CUADROS_MAX) { const viejo = porHoja.keys().next().value; porHoja.delete(viejo); }
  return c;
}

// LAS HOJAS GIGANTES, DECODIFICADAS UNA SOLA VEZ (21/12, el autor via DEMO: "mi amigo lo tuvo en windows… cuando empieza el
// poder rasante"). La hoja 10 de la corrida del poder (4368x5376, ~94 MB decodificada), su capa de carga del mismo tamaño y las
// de cerca (`sheet3_hd`, 8400x1680) pasan del cupo de imagenes decodificadas del navegador: medido con la CPU frenada 4 veces,
// mientras duraba el poder Chrome las descartaba y las volvia a DECODIFICAR en cada cuadro (~250 ms por cuadro, ~400 con ÷6).
// Pasado HOJA_GIGANTE pixeles se arma una vez un `ImageBitmap` de la hoja ENTERA —fuera del hilo del juego— y se dibuja desde
// ahi: no se descarta. Es la hoja entera y del mismo tamaño, asi que la cuenta de cada pixel es la misma: comparado contra el
// dibujo directo en 60 casos al azar (escala, giro, alfa, con y sin suavizado), 0 valores distintos
// (docs/sistemas/RENDIMIENTO_21-12.md). Mientras el bitmap no esta, se dibuja la imagen como siempre.
export const HOJA_GIGANTE = 12e6;
const RESIDENTES = new WeakMap();   // img -> ImageBitmap | 'pend' | null
export const esGigante = img => !!img && (img.naturalWidth || 0) * (img.naturalHeight || 0) > HOJA_GIGANTE;
/** El bitmap de una hoja gigante, o null (no es gigante, todavia no esta, o el navegador no puede). Lo pide la primera vez. */
export function residente(img) {
  if (!esGigante(img)) return null;
  const b = RESIDENTES.get(img);
  if (b !== undefined) return b === 'pend' ? null : b;
  if (!img.complete || typeof createImageBitmap !== 'function') return null;
  RESIDENTES.set(img, 'pend');
  createImageBitmap(img).then(bm => RESIDENTES.set(img, bm), () => RESIDENTES.set(img, null));
  return null;
}
/** `drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh)` sobre `c`, desde el bitmap si la hoja es gigante y ya esta. */
export function dibujaHoja(c, img, sx, sy, sw, sh, dx, dy, dw, dh) {
  c.drawImage(residente(img) || img, sx, sy, sw, sh, dx, dy, dw, dh);
}

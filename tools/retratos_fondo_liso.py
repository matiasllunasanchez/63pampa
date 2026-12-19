# EL FONDO LISO DE LOS RETRATOS (18/12/2026): RD devuelve el gris manchado o virado al celeste. Rellena desde los bordes de
# arriba y los costados lo que se parece al fondo y lo deja de un solo gris. Sin costo. Nacio para las caras de Juan.
# Uso: python tools/retratos_fondo_liso.py entrada.png salida.png [...]
import _venv; _venv.asegurar()
import sys
from PIL import Image
GRIS = (148, 149, 147)

def liso(im, tol=26):
    im = im.convert('RGB'); px = im.load(); w, h = im.size
    semillas = [(x, 0) for x in range(w)] + [(0, y) for y in range(h // 2)] + [(w - 1, y) for y in range(h // 2)]
    ref = px[2, 2]
    def fondo(c):
        return any(max(abs(a - b) for a, b in zip(c, r)) <= tol for r in (ref, GRIS))
    vistos = set(); pila = [s for s in semillas if fondo(px[s])]
    while pila:
        p = pila.pop()
        if p in vistos: continue
        vistos.add(p); x, y = p
        for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= q[0] < w and 0 <= q[1] < h and q not in vistos and fondo(px[q]): pila.append(q)
    for p in vistos: px[p] = GRIS
    return im

if __name__ == '__main__':
    a = sys.argv[1:]
    for e, s in zip(a[::2], a[1::2]): liso(Image.open(e)).save(s); print('ok', s)

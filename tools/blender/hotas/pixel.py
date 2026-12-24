# DEL HORNO AL PIXEL ART (HOTAS, joysticks y teclado): baja 8 a 1 con una paleta corta por tono, sin pixeles sueltos y con contorno oscuro.
import numpy as np
from PIL import Image
hx = lambda s: np.array([[int(c[i:i + 2], 16) for i in (0, 2, 4)] for c in s.split()], float)
GRIS = hx('0b0d11 16191f 22262e 30353f 414752 545b67 6b7380 88919d a9b2bc'); BLANCO = hx('d3dae0 f6f8fa'); BORDE = np.array([5, 6, 8.]); K = 8
TONOS = [(0, 19, '8c1f1a c8322a f0564a'), (19, 41, 'a8560f e58a1e ffb545'), (41, 75, '9a6a12 dba520 f7d24a'), (75, 170, '1c5a2c 37944a 63c873'), (170, 260, '1d3f86 2f74d0 6aa8f5'), (340, 361, '8c1f1a c8322a f0564a')]
def bajar(archivo, w, h):
    a = np.asarray(Image.open(archivo).convert('RGBA')).astype(float); a = a.reshape(h, K, w, K, 4).transpose(0, 2, 1, 3, 4).reshape(h, w, K * K, 4)
    al = a[..., 3].mean(2) / 255; c = (a[..., :3] * a[..., 3:]).sum(2) / np.maximum(a[..., 3:].sum(2), 1); lleno = al > .5
    R, G, B = c[..., 0], c[..., 1], c[..., 2]; v = np.clip(((c * [.3, .59, .11]).sum(2) / 255 - .04) * 1.45, 0, 1)      # la pantalla es casi negra: la goma, un paso mas clara
    col = GRIS[np.clip((v * 9).astype(int), 0, 8)].copy(); q = v > .93; col[q] = BLANCO[(v[q] > .99).astype(int)]
    mx, mn = c.max(2), c.min(2); d = np.maximum(mx - mn, 1); tono = np.where(mx == R, ((G - B) / d) % 6, np.where(mx == G, (B - R) / d + 2, (R - G) / d + 4)) * 60; vivo = mx - mn > 55; q &= ~vivo
    for t0, t1, r in TONOS: m = vivo & (tono >= t0) & (tono < t1); col[m] = hx(r)[np.clip((mx[m] / 256 * 3).astype(int), 0, 2)]
    for _ in range(2):          # ni un pixel suelto entre grises vecinos
        k = (col * [65536, 256, 1]).sum(2); solo = (sum(np.roll(k, s, x) == k for x, s in ((0, 1), (0, -1), (1, 1), (1, -1))) == 0) & ~vivo & ~q
        for x, s in ((1, 1), (0, 1), (1, -1), (0, -1)): r = solo & np.roll(lleno & ~vivo & ~q, s, x); col[r] = np.roll(col, s, x)[r]; solo &= ~r
    b = lleno & ~(np.roll(lleno, 1, 0) & np.roll(lleno, -1, 0) & np.roll(lleno, 1, 1) & np.roll(lleno, -1, 1)); col[b & ~vivo & ~q] = BORDE
    return np.dstack([np.where(lleno[..., None], col, 0), lleno * 255]).astype(np.uint8)

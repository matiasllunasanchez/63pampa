#!/usr/bin/env python3
"""LA COSTA DEL LIBRO DE VUELO, EN TRAZOS (22/12): src/data/islas_dem.js -> src/data/libro_costa.js.

El plano se dibuja como lo haria Juan: el lapiz recorre el contorno de la Gran Malvina, despues el de la Isla Soledad y despues los
islotes. Es la MISMA costa que assets/libro/plano_costa.png (armar_laminas.py `mapa`: la tierra sin los islotes de menos de 23 km2, y su
mascara desenfocada en 0,5), con un poco mas de suavizado (a ese tamaño, los canales finos del norte de la Gran Malvina se empastaban) y
encadenada en anillos. Escribe SOLO src/data/libro_costa.js.

    .venv-art/bin/python tools/libro_costa.py
"""
import os, sys
import numpy as np
from scipy.ndimage import gaussian_filter, label
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, 'blender'))
from armar_laminas import dem, contornos

SUAVE, PASO, MIN_CELDAS = 8, 4, 1500
MIN_AREA = 9          # px2 de la lamina: lo mas chico queda en un punto
TOL = 0.13            # px de la lamina: lo que se puede apartar la polilinea simplificada
KM_PX, OX, OY = 1.45, 128, 40   # la proyeccion de armar_laminas.mapa

def anillos(Hs):
    ad, vis, out = {}, set(), []
    k = lambda p: (round(float(p[0]), 4), round(float(p[1]), 4))
    for a, b in contornos(Hs, 0.0):
        a, b = k(a), k(b)
        if a != b: ad.setdefault(a, []).append(b); ad.setdefault(b, []).append(a)
    for s in ad:
        if s in vis: continue
        r, c = [s], s; vis.add(s)
        while True:
            n = [q for q in ad[c] if q not in vis]
            if not n: break
            c = n[0]; vis.add(c); r.append(c)
        out.append(np.array(r))
    return out

def area(r):
    x, y = r.T
    return 0.5 * float(np.sum(x * np.roll(y, -1) - np.roll(x, -1) * y))

def simple(p, tol):
    """Douglas-Peucker."""
    if len(p) < 3: return p
    a, b = p[0], p[-1]; d = b - a; L = np.hypot(*d)
    q = p[1:-1] - a
    e = np.hypot(*q.T) if L < 1e-9 else np.abs(d[0] * q[:, 1] - d[1] * q[:, 0]) / L
    i = int(np.argmax(e)) + 1
    return np.array([a, b]) if e[i - 1] <= tol else np.vstack([simple(p[:i + 1], tol)[:-1], simple(p[i:], tol)])

def desde(r, pt):
    """El anillo cerrado, girado para arrancar en lo mas cercano a `pt` y siempre en el mismo sentido (el del reloj)."""
    if area(r) < 0: r = r[::-1]
    i = int(np.argmin(np.hypot(*(r - pt).T)))
    r = np.vstack([r[i:], r[:i + 1]])
    m = len(r) // 2
    return np.vstack([simple(r[:m + 1], TOL)[:-1], simple(r[m:], TOL)])

H, cab = dem()
et, _ = label(H > 0); n = np.bincount(et.ravel()); g = n >= MIN_CELDAS; g[0] = False
Hs = gaussian_filter(g[et].astype(np.float32), SUAVE)[::PASO, ::PASO] - 0.5
e = PASO * cab['cell'] / 1000 / KM_PX
R = sorted(([r[:, 0] * e + OX, r[:, 1] * e + OY] for r in anillos(Hs)), key=lambda r: -abs(area(np.stack(r, 1))))
R = [np.stack(r, 1) for r in R]; R = [r for r in R if abs(area(r)) >= MIN_AREA]
a, b = sorted(R[:2], key=lambda r: r[:, 0].mean())      # la del oeste, primero
# las dos arrancan donde se miran, arriba del estrecho: el lapiz salta poco
i, j = np.unravel_index(np.argmin(np.hypot(*(a[:, None] - b[None])[:, :].transpose(2, 0, 1))), (len(a), len(b)))
orden = [('gran_malvina', desde(a, a[i])), ('soledad', desde(b, b[j]))]
resto = R[2:]; p = orden[-1][1][-1]
while resto:                                            # los islotes: siempre el mas cercano
    k = min(range(len(resto)), key=lambda q: np.hypot(*(resto[q] - p).T).min())
    r = desde(resto.pop(k), p); orden.append(('islote', r)); p = r[-1]
sal = ["// LA COSTA EN TRAZOS (22/12). GENERADO por tools/libro_costa.py desde data/islas_dem.js: NO SE EDITA A MANO.",
       "// Fuente que hay que nombrar donde se vea: data/libro_mapa.js CREDITO_COSTA (Mapzen / Tilezen, SRTM y ETOPO1).",
       "// Cada trazo es un contorno cerrado, en el orden en que lo dibuja Juan: x, y, x, y… en CENTESIMOS de px de la lamina de 480 x 270.",
       "export const COSTA = ["]
for q, r in orden: sal.append("  { id: '%s', p: [%s] }," % (q, ','.join(str(int(round(v * 100))) for v in r.ravel())))
open(os.path.join(AQUI, '..', 'src', 'data', 'libro_costa.js'), 'w').write('\n'.join(sal + ['];', '']))
print([(q, len(r)) for q, r in orden])

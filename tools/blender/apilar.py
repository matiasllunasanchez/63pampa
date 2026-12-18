# SPRITE STACKING, PROTOTIPO (17/12, pedido via DEMO/INVESTIGACION: "cortar el modelo de Blender de un avion en capas
# horizontales, automatico, y dibujarlas apiladas a 1 px girando en el selector, al lado del horneado, para comparar").
#
#   .venv-art/bin/python3 tools/blender/apilar.py sky        → assets/planes/a4-skyhawk/apilado.png
#
# Parte de la MALLA que ya exporta el horno (assets/mallas/<clave>.js, tools/blender/exportar_malla.py: triangulos en
# metros, y arriba, nariz hacia -z, un color por triangulo). Se VOXELIZA: por cada columna vertical de la grilla de
# arriba se tira un rayo, se juntan los cortes con los triangulos y se llenan los tramos entre entrada y salida (paridad;
# si el numero es impar, de la primera a la ultima). Cada voxel lleva el color del triangulo que cierra su tramo por
# arriba, oscurecido con la profundidad debajo de esa cara (los costados leen mas oscuros que el techo). La salida es
# una tira horizontal de N capas (de abajo hacia arriba), cada una de W x H px con alfa.
import json, os, sys, re
import numpy as np
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
# (la carpeta de assets de cada clave: la de armar_seleccion.py — NO se importa, que al importarlo rehornea el selector)
CARPETA = {'sky': 'a4-skyhawk', 'dagger': 'iai-dagger', 'supere': 'super-etendard', 'a4q': 'a4q', 'a4c': 'a4c-skyhawk', 'mirage': 'mirage-5p', 'pampa': 'pampa-63'}

CLAVE = sys.argv[1] if len(sys.argv) > 1 else 'sky'
PASO = float(os.environ.get('PASO', '0.11'))   # metros por voxel (A-4: 8,4 m de envergadura → ~76 px)

txt = open(os.path.join(RAIZ, 'assets', 'mallas', CLAVE + '.js')).read()
m = json.loads(txt[txt.index('{', txt.index('=', txt.index('["' + CLAVE + '"]'))):].rstrip().rstrip(';'))
P = np.array(m['pos'], dtype=np.float64).reshape(-1, 3, 3)
C = np.array(m['col'], dtype=np.float64).reshape(-1, 3)

lo, hi = P.reshape(-1, 3).min(0), P.reshape(-1, 3).max(0)
nx = int(np.ceil((hi[0] - lo[0]) / PASO)) + 2
nz = int(np.ceil((hi[2] - lo[2]) / PASO)) + 2
ny = int(np.ceil((hi[1] - lo[1]) / PASO)) + 1
vox = np.zeros((ny, nz, nx, 4), dtype=np.uint8)

# por cada triangulo, las columnas (x, z) que cubre: el corte en y por baricentricas
cortes = {}
for t in range(len(P)):
    a, b, c = P[t]
    xs, zs = [a[0], b[0], c[0]], [a[2], b[2], c[2]]
    i0, i1 = int((min(xs) - lo[0]) / PASO), int((max(xs) - lo[0]) / PASO) + 1
    k0, k1 = int((min(zs) - lo[2]) / PASO), int((max(zs) - lo[2]) / PASO) + 1
    d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2])
    if abs(d) < 1e-12: continue
    for i in range(i0, i1 + 1):
        x = lo[0] + (i + 0.5) * PASO
        for k in range(k0, k1 + 1):
            z = lo[2] + (k + 0.5) * PASO
            l1 = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d
            l2 = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d
            l3 = 1 - l1 - l2
            if l1 < -1e-6 or l2 < -1e-6 or l3 < -1e-6: continue
            y = l1 * a[1] + l2 * b[1] + l3 * c[1]
            cortes.setdefault((i, k), []).append((y, t))

for (i, k), lst in cortes.items():
    lst.sort()
    ys = [y for y, _ in lst]
    tramos = [(lst[j], lst[j + 1]) for j in range(0, len(lst) - 1, 2)] if len(lst) % 2 == 0 else [(lst[0], lst[-1])]
    if len(lst) == 1: tramos = [(lst[0], lst[0])]
    for (y0, _), (y1, tt) in tramos:
        j0, j1 = int((y0 - lo[1]) / PASO), int((y1 - lo[1]) / PASO)
        col = C[tt]
        for j in range(j0, j1 + 1):
            prof = (j1 - j) * PASO                       # metros debajo del techo de su tramo
            kk = 1.0 if prof < PASO * 0.5 else max(0.55, 0.82 - prof * 0.25)
            r, g, bb = (np.clip(col * kk, 0, 1) * 255).astype(np.uint8)
            vox[j, k, i] = (r, g, bb, 255)

# la tira: capa j (de abajo) en la columna j. En pantalla: x = envergadura, y = largo (nariz arriba: -z arriba)
tira = Image.new('RGBA', (nx * ny, nz), (0, 0, 0, 0))
for j in range(ny):
    tira.paste(Image.fromarray(vox[j], 'RGBA'), (j * nx, 0))
out = os.path.join(RAIZ, 'assets', 'planes', CARPETA[CLAVE], 'apilado.png')
tira.save(out)
print(out, 'capas', ny, 'capa', nx, 'x', nz, 'paso', PASO, 'tris', len(P))

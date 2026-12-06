"""EL BORDE PLUMADO de las hojas de explosion (6/12, el autor: "la explosion cuando se ejecuta el sprite se ven los
bordes recortados").

Las hojas `bomb.png` (el hongo, render/boom.js) y `explosions_front.png` (la bola de frente, render/blast.js) traen el
fuego CORTADO en linea recta: el dibujo llega al borde de su caja con alfa alto (hasta 176/255) y afuera no hay nada,
asi que al dibujarse se ve el canto del cuadro. Esto funde cada cuadro hacia su borde: el alfa baja suave hasta 0 en
el filo de la caja (y la bola, ademas, en una elipse: es redonda). Parte siempre de la hoja original (ORIGEN); las
cajas son las de cada render (FRAMES), leidas del .js.

    .venv-art/bin/python tools/plumar_explosiones.py      (despues: node tools/webp.js)
"""
import re, subprocess, io
from PIL import Image

ORIGEN = 'd20c6b16~1'   # el commit de antes del plumado: las hojas originales
HOJAS = [
    # js, png, plumon (fraccion del lado menor), plumon de abajo (el hongo se apoya en el suelo: casi nada), elipse
    ('src/render/boom.js', 'assets/world/explosions/bomb.png', 0.10, 0.03, False),
    ('src/render/blast.js', 'assets/world/explosions/explosions_front.png', 0.16, 0.16, True),
]

def cajas(js):
    s = open(js).read(); i = s.index('FRAMES = ['); j = s.index('];', i)
    return [tuple(map(int, m)) for m in re.findall(r'F\((\d+), (\d+), (\d+), (\d+)\)', s[i:j])]

def suave(u):
    u = max(0.0, min(1.0, u)); return u * u * (3 - 2 * u)

def original(png):
    # siempre desde la hoja SIN plumar (la de antes de d20c6b16), asi correrlo de nuevo no pluma dos veces
    return Image.open(io.BytesIO(subprocess.check_output(['git', 'show', ORIGEN + ':' + png]))).convert('RGBA')

for js, png, P, PB, elipse in HOJAS:
    im = original(png); a = im.getchannel('A'); A = a.load()
    for (x, y, w, h) in cajas(js):
        p = max(2.0, P * min(w, h)); pb = max(1.5, PB * min(w, h))
        cx, cy = x + w / 2, y + h / 2
        for yy in range(y, y + h):
            dy0, dy1 = yy - y + 0.5, y + h - yy - 0.5
            fy = suave(dy0 / p) * suave(dy1 / pb)
            for xx in range(x, x + w):
                v = A[xx, yy]
                if not v: continue
                f = fy * suave((xx - x + 0.5) / p) * suave((x + w - xx - 0.5) / p)
                if elipse:
                    r = (((xx + 0.5 - cx) / (w * 0.5)) ** 2 + ((yy + 0.5 - cy) / (h * 0.5)) ** 2) ** 0.5
                    f *= suave((1.04 - r) / 0.30)
                A[xx, yy] = int(round(v * f))
    im.putalpha(a)
    im.save(png, optimize=True)
    print('plumada', png, len(cajas(js)), 'cuadros')

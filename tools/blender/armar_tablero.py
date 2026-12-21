# LAS PIEZAS DEL TABLERO -> EL JUEGO (ver hornear_tablero.py): de 12 px por unidad a 1,5 (la grilla nativa), a una paleta
# corta, y la ESFERA de cada boca pintada al pixel: el labio de metal, la cara negra mate, la sombra del borde y el vidrio.
#   .venv-art/bin/python3 tools/blender/armar_tablero.py
import os
from PIL import Image, ImageEnhance
AQUI = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(AQUI, 'out', 'tablero')
DEST = os.path.join(AQUI, '..', '..', 'assets', 'ui', 'tablero'); os.makedirs(DEST, exist_ok=True)
CARA, SOMBRA, VIDRIO, LABIO_L, LABIO_S = (17, 20, 21), (6, 8, 9), (27, 32, 34), (138, 148, 154), (70, 79, 85)
for n, col in (('chapa', 14), ('reloj_redondo', 12), ('reloj_arco', 12), ('estante', 10), ('cara', 10)):
    im = Image.open(os.path.join(OUT, n + '.png')).convert('RGBA')
    im = im.resize((round(im.width / 8), round(im.height / 8)), Image.BOX)
    al = im.getchannel('A'); w, h = im.size
    rgb = ImageEnhance.Contrast(im.convert('RGB')).enhance(1.12).quantize(col, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    sal = rgb.convert('RGBA'); sal.putalpha(al.point(lambda v: 255 if v > 110 else 0))
    if n != 'chapa':
        if n.startswith('reloj'):   # la boca, en pixeles de la pieza (39 x 39): medio punto de radio 17,6; abajo redonda o recta
            R, c0 = 17.6, w / 2
            for x in range(w):
                for y in range(h):
                    dx, dy = x + 0.5 - c0, y + 0.5 - c0
                    recta = n.endswith('arco') and dy > 0 and abs(dx) < R and dy < R and max(0, abs(dx) - R + 2.5) ** 2 + max(0, dy - R + 2.5) ** 2 < 6.25
                    if dx * dx + dy * dy < R * R or recta: al.putpixel((x, y), 0)
        lleno = lambda x, y: 0 <= x < w and 0 <= y < h and al.getpixel((x, y)) > 110
        # el hueco: lo transparente que no toca el borde de la imagen
        fuera, pila = set(), [(x, y) for x in range(w) for y in (0, h - 1) if not lleno(x, y)] + [(x, y) for y in range(h) for x in (0, w - 1) if not lleno(x, y)]
        while pila:
            q = pila.pop()
            if q in fuera or not (0 <= q[0] < w and 0 <= q[1] < h) or lleno(*q): continue
            fuera.add(q); pila += [(q[0] + 1, q[1]), (q[0] - 1, q[1]), (q[0], q[1] + 1), (q[0], q[1] - 1)]
        hueco = {(x, y) for x in range(w) for y in range(h) if not lleno(x, y) and (x, y) not in fuera}
        for x, y in hueco:
            c = CARA
            if (x, y - 1) not in hueco or (x - 1, y) not in hueco or (x, y - 2) not in hueco: c = SOMBRA
            elif n.startswith('reloj') and 11 <= x + y <= 15 and y > 3: c = VIDRIO            # el reflejo del vidrio, arriba a la izquierda
            sal.putpixel((x, y), c + (255,))
        if n.startswith('reloj'):
            for x in range(1, w - 1):
                for y in range(1, h - 1):
                    if not lleno(x, y): continue
                    v = [(dx, dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if (x + dx, y + dy) in hueco]
                    if v: sal.putpixel((x, y), (LABIO_L if sum(dx + dy for dx, dy in v) < 0 else LABIO_S) + (255,))
    sal.save(os.path.join(DEST, n + '.png')); print(n, sal.size)

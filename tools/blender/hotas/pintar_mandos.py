# LOS JOYSTICKS Y EL TECLADO, EL DIBUJO: pintar_mandos.py <carpeta de trabajo>. Deja mando_xbox_px.png, mando_ps_px.png (168 x 124) y teclado.png
# (280 x 160: arriba las teclas apagadas, abajo las mismas prendidas; render/mando.js toma de cada mitad la que va). Las letras del teclado
# las escribe el juego (ESPACIO / SPACE); las de los botones van aca, de 5 pixeles.
import sys, json, numpy as np
from PIL import Image
from pixel import bajar, hx
D = sys.argv[1]
G = dict(Y='101 101 010 010 010', B='110 101 110 101 110', X='101 101 010 101 101', A='010 101 111 101 101')
S = dict(Y='00100 00100 01010 01010 11111', B='01110 10001 10001 10001 01110', X='11111 10001 10001 10001 11111', A='10001 01010 00100 01010 10001')
CG, CS = dict(Y='3a2606', B='3d0806', X='06183d', A='06280f'), dict(Y='4fd6a6', B='ff6a5a', X='f08fd0', A='7fb4ff')
# LA CABEZA DE CADA STICK (24/12, el autor, con un recorte de la L y la R: "esta parte, los circulos se pierden"): amarilla como su linea, con la luz
# arriba, el borde negro y la letra oscura de 5 x 7
STICK = dict(L='11000 11000 11000 11000 11000 11111 11111', R='11110 11011 11011 11110 11110 11011 11011')
def cabeza(a, cx, cy, letra, r=8.4):
    for y in range(int(cy - r - 2), int(cy + r + 3)):
        for x in range(int(cx - r - 2), int(cx + r + 3)):
            d = np.hypot(x + .5 - cx, y + .5 - cy); h = (y + .5 - cy) / r
            if d <= r + 1: a[y, x] = [*hx('07090c' if d > r else ('fff0a0' if h < -.35 else 'd99a1c' if h > .45 else 'ffd23f') if d > r - 1.9 else 'f0b92c' if h < -.5 else 'ffd23f')[0].astype(int), 255]
    for j, f in enumerate(STICK[letra].split()):
        for i, v in enumerate(f):
            if v == '1': a[int(cy - 3.5) + j, int(cx - 2.5) + i] = [20, 16, 6, 255]
for q, letras, col in (('xbox', G, CG), ('ps', S, CS)):
    a = bajar(f'{D}/{q}.png', 168, 168); P = json.load(open(f'{D}/{q}.json'))
    for n, g in letras.items():
        g = [[int(v) for v in f] for f in g.split()]; x0, y0 = int(P[n][0] + .5 - len(g[0]) / 2), int(P[n][1] + .5 - 2.5)
        for j, f in enumerate(g):
            for i, v in enumerate(f):
                if v: a[y0 + j, x0 + i] = [*hx(col[n])[0].astype(int), 255]
    for n in 'LR': cabeza(a, round(P[n][0]) + .5, round(P[n][1]) + .5, n)
    ys = np.nonzero(a[..., 3])[0]; print(q, 'filas', ys.min(), ys.max()); Image.fromarray(a[:124]).save(f'{D}/mando_{q}_px.png', optimize=True)
Image.fromarray(bajar(f'{D}/raton.png', 56, 80)).save(f'{D}/raton_px.png', optimize=True)
t = np.concatenate([bajar(f'{D}/teclas{i}.png', 280, 80) for i in (0, 1)]); Image.fromarray(t).save(f'{D}/teclado.png', optimize=True)
v = Image.new('RGBA', (344, 290), (20, 23, 29, 255))
for f, p in (('mando_xbox_px', (0, 0)), ('mando_ps_px', (172, 0)), ('teclado', (0, 128))): v.alpha_composite(Image.open(f'{D}/{f}.png'), p)
v.resize((344 * 5, 290 * 5), 0).save(f'{D}/vista2.png')

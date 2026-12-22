# LA GENTE DE LA BASE (22/12/2026, el autor: "me gustaria ponerle pilotos interactuando con los aviones o mecanicos, banderas
# argentinas, etc."): las figuras y los objetos que van ENCIMA de la pantalla de DIFICULTAD (assets/photos/base_dificultad.png).
#
#   node tools/rd_generar.mjs tools/lotes/base_gente.json          (los dibujos grandes, en assets/source/fondos/base_gente/)
#   .venv-art/bin/python3 -B tools/blender/armar_gente_base.py [muestra.png]
#
# Mismo trato que los aviones (armar_estacionados.py): cuadricula del fondo, pocos colores, contorno oscuro, luz de antes de
# amanecer y sombra blanda. A 20 px una reduccion comun empasta: aca cada pixel VOTA un solo color, el contorno viejo no vota y
# lo que hace leer la pose (piel, trapo, casco) vota doble. Las banderas se dibujan por codigo: tres franjas iguales y el sol.
# Escribe assets/photos/base_gente/*.png y medidas.json. Con un argumento, ademas arma ahi la muestra a 3x.
import json, math, os, sys
from PIL import Image, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
CRUDO = os.path.join(RAIZ, 'assets', 'source', 'fondos', 'base_gente')
SALE = os.path.join(RAIZ, 'assets', 'photos', 'base_gente')
CW, CH, PISO = 48, 36, 30              # el cuadro; PISO = la fila de abajo de los pies (se apoya en y = piso)
ALTOS = (11, 13, 16)                   # un hombre parado: fila del fondo, del medio y de adelante
SOMBRA, BLANDA = 0.30, 1.1
NOCHE = (0.80, 0.90, 1.06)
OBJ_NOCHE = (0.78, 0.72, 1.00)         # el amarillo y el rojo, mas apagados: si no, gritan

# nombre: (hoja, franja x0..x1 de la hoja, alto en px de un hombre parado en esa hoja, luz)
FIGURAS = {
    'mecanico_rodilla': ('mecanicos_a', 30, 120, 95, NOCHE), 'mecanico_trapo': ('mecanicos_a', 150, 220, 95, NOCHE),
    'mecanico_carro': ('mecanicos_a', 255, 360, 95, NOCHE), 'senalero': ('pilotos_a', 30, 90, 45, NOCHE),
    'piloto_casco': ('pilotos_a', 170, 220, 45, NOCHE), 'piloto_saluda': ('pilotos_a', 305, 355, 45, NOCHE),
    'carro': ('objetos_a', 25, 95, 90, OBJ_NOCHE), 'escalera': None,
    'tambor': ('objetos_a', 255, 315, 100, NOCHE), 'tractor': ('objetos_a', 340, 440, 52, OBJ_NOCHE),
}
VEC4 = ((1, 0), (-1, 0), (0, 1), (0, -1))

def limpiar(im):
    """Sin el contorno de afuera; devuelve la figura y su mascara."""
    w, h = im.size; p = im.load()
    op = [[p[x, y][3] > 127 for x in range(w)] for y in range(h)]
    borde = lambda x, y: any(not (0 <= x + i < w and 0 <= y + j < h) or not op[y + j][x + i] for i, j in VEC4)
    neg = lambda c: max(c[:3]) < 26
    return {(x, y): p[x, y][:3] for y in range(h) for x in range(w) if op[y][x] and not (neg(p[x, y]) and borde(x, y))}

def peso(c):
    r, g, b = c
    if max(c) < 26: return 0.25                         # las lineas de adentro casi no votan
    if r > 150 and r > b * 1.35: return 2.0             # piel, naranja, amarillo
    if min(c) > 150: return 1.8                         # el casco
    return 1.0

def reducir(px, k, umbral=0.42):
    """Cada pixel nuevo toma el color MAS VOTADO de los que le tocan."""
    x0, y1 = min(x for x, _ in px), max(y for _, y in px) + 1
    w = max(1, round((max(x for x, _ in px) + 1 - x0) * k)); h = max(1, round((y1 - min(y for _, y in px)) * k))
    out = {}
    n = 1 / k
    for Y in range(h):
        for X in range(w):
            ax, bx = x0 + X * n, x0 + (X + 1) * n; ay, by = y1 - (h - Y) * n, y1 - (h - Y - 1) * n
            votos, cubre = {}, 0
            for y in range(math.floor(ay), math.ceil(by)):
                for x in range(math.floor(ax), math.ceil(bx)):
                    c = px.get((x, y))
                    if c is None: continue
                    a = (min(bx, x + 1) - max(ax, x)) * (min(by, y + 1) - max(ay, y))
                    if a <= 0: continue
                    cubre += a * (1.3 if peso(c) > 1 else 1); votos[c] = votos.get(c, 0) + a * peso(c)
            if cubre >= umbral * n * n: out[X, Y] = max(votos, key=votos.get)
    return out, w, h, lambda x, y: (math.floor((x - x0) * k), math.floor(h - (y1 - y) * k))

PIEL, GRIS, NARANJA, VISOR = (226, 166, 128), (196, 206, 216), (240, 96, 34), (44, 52, 66)
hoja_de = lambda n: FIGURAS[n][0]
def retocar(nombre, px, en, H, a):
    """Lo que a este tamaño se pierde y es lo que cuenta la pose. `en(x, y)` pasa de la hoja al cuadro chico."""
    if nombre.startswith('mecanico'):                    # la piel vino amarilla palida
        for q, c in px.items():
            if min(c) > 140 and c[0] > c[2]: px[q] = PIEL if c[0] > 215 else luz(PIEL, .84)
    elif hoja_de(nombre) == 'pilotos_a':                 # y la de estos, gris
        for q, c in px.items():
            if c[0] > 150 and 12 < c[0] - c[2] < 150: px[q] = PIEL
    if nombre == 'mecanico_rodilla':                     # la llave para ABAJO, sobre una rueda suelta: apuntando adelante parecia un arma
        for q in [q for q in px if q[0] > en(103 - a, 0)[0]]: del px[q]
        X = max(x for x, _ in px); Y = en(0, 80)[1]; fin = max(y for _, y in px); d = 5 if H < 20 else 7
        for q in [q for q in px if q[0] >= X - 1 and q[1] < Y]: del px[q]
        px[X, Y] = PIEL; X += 1; px[X, Y] = PIEL
        cx, cy = X + d // 2 - 1, fin - d // 2
        for y in range(Y + 1, cy): px[X, y] = GRIS
        for y in range(-(d // 2), d // 2 + 1):
            for x in range(-(d // 2), d // 2 + 1):
                if x * x + y * y <= (d / 2) ** 2 * 1.08: px[cx + x, cy + y] = GRIS if abs(x) + abs(y) <= (H == 20) else (52, 56, 64)
        for x in range(X - 1, X + 1): px[x, cy - d // 2 - 1 if H == 20 else Y + 1] = GRIS
    if nombre == 'mecanico_carro':                       # el mismo amarillo de noche que los objetos
        for q, c in px.items():
            if c[0] > 170 and c[1] > 120 and c[2] < 100: px[q] = (214, 146, 48)
    if nombre == 'senalero':                             # las varas: dos lineas naranjas
        for q in [q for q, c in px.items() if q[1] < en(0, 60)[1]]: del px[q]
        for x in (42, 76):
            X, Y = en(x - a, 63)
            for i in range(-1, 2):
                for j in range(0, 2): px.pop((X + i, Y - 1 - j), None)
            px[X, Y] = PIEL
            for i in range(1, round(H * .22) + 1): px[X, Y - i] = NARANJA
    if nombre == 'piloto_casco':                         # el casco blanco bajo el brazo, con el visor
        X, Y = en((199 if H < 20 else 197) - a, 78); n = 3 if H < 20 else 4
        for j in range(n):
            for i in range(n):
                if n == 3 or (i, j) not in ((0, 0), (n - 1, 0)): px[X + i, Y + j] = (222, 224, 226) if j < n - 2 else (186, 192, 200)
        for i in range(1, n): px[X + i, Y + n - 1] = VISOR
    if nombre == 'carro':                                # los cajones y las ruedas
        am = [q for q, c in px.items() if c[0] > 200 and c[1] > 150]; y0, y1 = min(y for _, y in am), max(y for _, y in am)
        for x, y in am:
            if (y - y0) % 3 == 2 and y < y1: px[x, y] = luz(px[x, y], .62)
    if nombre == 'tambor':                               # la tapa clara y los dos aros
        ys = [y for _, y in px]; top, fin = min(ys), max(ys); w = max(x for x, _ in px)
        for (x, y), c in list(px.items()):
            v = (122, 132, 74) if x < w * .35 else (96, 106, 58) if x < w * .75 else (70, 80, 46)
            if y - top in (1, 2) and H > 13 or y - top == 1: v = (150, 158, 98)
            elif (y - top) in (round((fin - top) * .5), round((fin - top) * .8)): v = luz(v, .62)
            px[x, y] = v
    return px

def escalera(H):
    """La de subir a la cabina: dos largueros y peldaños, apoyada. Por codigo: la generada era de tijera y a 13 px no se leia."""
    n = round(H * 1.05); inc = round(H * .3); W = 4 if H < 20 else 5
    o = Image.new('RGBA', (W + inc + 3, n)); p = o.load(); am, som, osc = (196, 150, 44, 255), (128, 98, 40, 255), (22, 28, 44, 255)
    for y in range(n):
        x = 1 + round(inc * (n - 1 - y) / (n - 1))
        p[x - 1, y] = osc; p[x + W, y] = osc
        if y % 3 == 2 and y < n - 1:
            for i in range(W): p[x + i, y] = som
        p[x, y] = am; p[x + W - 1, y] = am
    return o

def sprite(nombre, H):
    if nombre == 'escalera': return escalera(H)
    hoja, a, b, hombre, tinte = FIGURAS[nombre]; aire = 0.10 if tinte is OBJ_NOCHE else 0   # (un poco del azul del piso)
    im = Image.open(os.path.join(CRUDO, hoja + '.png')).convert('RGBA').crop((a, 0, b, 160))
    # pocos colores antes de votar
    q = im.convert('RGB').quantize(14, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    neg, qq, o = im.load(), q.load(), Image.new('RGBA', im.size)
    for y in range(im.size[1]):
        for x in range(im.size[0]):
            c = neg[x, y]; o.putpixel((x, y), (*((c[:3]) if max(c[:3]) < 26 else qq[x, y]), c[3]))
    px, w, h, en = reducir(limpiar(o), (H - 2) / (hombre - 2))
    px = retocar(nombre, px, en, H, a)
    x0, y0 = min(x for x, _ in px), min(y for _, y in px)
    px = {(x - x0, y - y0): c for (x, y), c in px.items()}; w, h = max(x for x, _ in px) + 1, max(y for _, y in px) + 1
    out = Image.new('RGBA', (w + 2, h + 2)); p = out.load()
    for (x, y), c in px.items(): p[x + 1, y + 1] = (*(min(255, round(v * k * (1 - aire) + q * aire)) for v, k, q in zip(c, tinte, (96, 122, 154))), 255)
    for y in range(h + 2):                               # el contorno, por AFUERA, del color de al lado oscurecido
        for x in range(w + 2):
            if (x - 1, y - 1) in px: continue
            v = [px[x - 1 + i, y - 1 + j] for i, j in VEC4 if (x - 1 + i, y - 1 + j) in px]
            if v: r, g, b = (sum(c[n] for c in v) / len(v) for n in range(3)); p[x, y] = (round(r * .20 + 4), round(g * .22 + 6), round(b * .26 + 16), 255)
    return out

def cuadro(sp):
    c = Image.new('RGBA', (CW, CH), (10, 18, 34, 255)); w, h = sp.size; x = (CW - w) // 2
    sh = max(3, round(h * 0.26)); m = Image.new('L', (CW, CH), 0)
    m.paste(sp.split()[3].resize((w, sh), Image.BOX), (x + 1, PISO - round(sh * 0.7)))
    c.putalpha(m.filter(ImageFilter.GaussianBlur(BLANDA)).point(lambda v: round(v * SOMBRA)))
    c.alpha_composite(sp, (x, PISO - h))
    return c

# ---------- LAS BANDERAS: celeste, blanco, celeste, iguales, y el sol dorado en el medio de la blanca ----------
CEL, BLA, SOL, SOL2 = (104, 160, 214), (226, 232, 240), (236, 178, 52), (190, 128, 40)
def pano(w, alto):
    """La bandera plana, en pixeles: `alto` es multiplo de 3."""
    f = alto // 3; d = {(x, y): (BLA if f <= y < 2 * f else CEL) for y in range(alto) for x in range(w)}
    s = f - 2 if f > 4 else 2; sx, sy = (w - s) // 2, f + (f - s) // 2
    for j in range(s):
        for i in range(s):
            esq = s > 2 and i in (0, s - 1) and j in (0, s - 1)
            d[sx + i, sy + j] = SOL2 if esq else SOL
    return d, (sx, sy, s)
luz = lambda c, k: tuple(max(0, min(255, round(v * k))) for v in c)

MAST = dict(cw=48, ch=80, piso=76, cuadros=6, alto=70, x=8)      # x = la columna del mastil dentro del cuadro
def mastil():
    m = MAST; hoja = Image.new('RGBA', (m['cw'] * m['cuadros'], m['ch'])); W, A = 28, 18; top = m['piso'] - m['alto']
    base, (sx, sy, sl) = pano(W, A)
    for n in range(m['cuadros']):
        c = Image.new('RGBA', (m['cw'], m['ch'])); X = m['x']
        s = Image.new('L', c.size, 0)                              # sombra blanda al pie
        for y in range(m['piso'] - 2, m['piso'] + 1):
            for x in range(X - 3, X + 7): s.putpixel((x, y), 255)
        c = Image.new('RGBA', c.size, (10, 18, 34, 255)); c.putalpha(s.filter(ImageFilter.GaussianBlur(BLANDA)).point(lambda v: round(v * SOMBRA)))
        p = c.load(); osc = (16, 24, 42, 255)
        for y in range(top + 1, m['piso'] - 3):                    # el mastil: luz a la izquierda, contorno a los lados
            p[X - 1, y] = osc; p[X, y] = (166, 180, 196, 255); p[X + 1, y] = (92, 108, 130, 255); p[X + 2, y] = osc
        for x in range(X - 1, X + 3): p[x, top] = osc
        for x, y in ((X, top + 1), (X + 1, top + 1)): p[x, y] = (*luz(SOL, .9), 255)
        for y in range(m['piso'] - 4, m['piso']):                  # la base de cemento
            for x in range(X - 3, X + 5): p[x, y] = osc if y in (m['piso'] - 4, m['piso'] - 1) or x in (X - 3, X + 4) else (112, 126, 146, 255)
        tela = {}; fase = lambda x: 2 * math.pi * (1.15 * x / (W - 1) - n / m['cuadros'])
        dys = [round(2.3 * min(1, x / (W - 1) * 1.6) * math.sin(fase(x)) + 2.2 * x / (W - 1)) for x in range(W)]
        for x in range(1, W - 1):                              # sin picos de una sola columna
            if dys[x - 1] == dys[x + 1]: dys[x] = dys[x - 1]
        dys[-1] = dys[-2]
        for x in range(W):
            k = 0.80 + 0.12 * min(1, x / (W - 1) * 2) * math.cos(fase(x))
            for y in range(A):
                v = base[x, y] if y // (A // 3) != 1 else BLA    # el sol va despues, entero: que la onda no lo parta
                tela[X + 3 + x, top + 4 + y + dys[x]] = luz(v, k)
        for j in range(sl):
            for i in range(sl):
                c2 = base[sx + i, sy + j]
                tela[X + 3 + sx + i, top + 4 + sy + j + dys[sx + sl // 2]] = luz((232, 204, 140) if c2 == SOL2 else c2, .95)
        for (x, y) in list(tela):
            for i, j in VEC4:
                if (x + i, y + j) not in tela and x + i > X + 2: p[x + i, y + j] = osc
        for (x, y), col in tela.items(): p[x, y] = (*col, 255)
        hoja.paste(c, (n * m['cw'], 0))
    return hoja

def en_hangar(fondo):
    """Colgada en el frente, arriba del porton: sigue la caida del frente (1 px en 30) y la ondulacion de la chapa."""
    o = Image.new('RGBA', (480, 270)); p = o.load(); f = fondo.load(); W, A = 30, 12; X, Y = 335, 51
    d, _ = pano(W, A); cub = {}
    for (x, y), c in d.items():
        k = 1 if c == SOL else 0.70 + (0.05 if (x % 5) in (1, 2) else -0.05 if x % 5 == 4 else 0)
        cub[X + x, Y + y + (1 if x >= 20 else 0)] = luz(c, k)
    for (x, y) in list(cub):
        for i, j in VEC4:
            if (x + i, y + j) not in cub: p[x + i, y + j] = (22, 30, 46, 255)
    for q, c in cub.items(): p[q] = (*c, 255)
    return o

def main():
    os.makedirs(SALE, exist_ok=True); med = {}
    for nombre in FIGURAS:
        hoja = Image.new('RGBA', (CW * len(ALTOS), CH)); tam = []
        for n, H in enumerate(ALTOS):
            sp = sprite(nombre, H); tam.append(list(sp.size)); hoja.paste(cuadro(sp), (n * CW, 0))
        hoja.save(os.path.join(SALE, nombre + '.png'))
        med[nombre] = dict(cw=CW, ch=CH, piso=PISO, tamanos=list(ALTOS), figura=tam)
    fondo = Image.open(os.path.join(RAIZ, 'assets', 'photos', 'base_dificultad.png')).convert('RGBA')
    mastil().save(os.path.join(SALE, 'bandera_mastil.png')); m = MAST
    med['bandera_mastil'] = dict(cw=m['cw'], ch=m['ch'], piso=m['piso'], cuadros=m['cuadros'], mastil_x=m['x'], fps=7)
    en_hangar(fondo).save(os.path.join(SALE, 'bandera_hangar.png'))
    med['bandera_hangar'] = dict(cw=480, ch=270, en_posicion=True)
    with open(os.path.join(SALE, 'medidas.json'), 'w') as f: json.dump(med, f, indent=1)
    if len(sys.argv) > 1: muestra(fondo, sys.argv[1])

# donde va cada uno en la muestra: (nombre, x, y del piso, tamaño 0..2, espejado)
LUGARES = [
    ('bandera_mastil', 262, 96, 0, 0),
    ('piloto_saluda', 330, 117, 0, 0), ('mecanico_carro', 420, 128, 0, 0), ('mecanico_trapo', 268, 130, 0, 0),
    ('mecanico_rodilla', 176, 176, 1, 0), ('tambor', 334, 168, 1, 0), ('senalero', 434, 178, 1, 0), ('mecanico_trapo', 321, 221, 2, 0),
    ('escalera', 219, 167, 1, 0), ('piloto_casco', 232, 178, 1, 0),
    ('tractor', 176, 218, 2, 0), ('carro', 226, 252, 2, 0), ('mecanico_rodilla', 246, 254, 2, 0), ('piloto_casco', 311, 253, 2, 1),
]
AVIONES = [[226, 126, 0], [306, 146, 0], [386, 167, 1], [205, 166, 2], [293, 189, 2], [378, 211, 2], [262, 236, 3], [372, 264, 3]]
def muestra(fondo, donde):
    c = fondo.copy(); c.alpha_composite(Image.open(os.path.join(SALE, 'bandera_hangar.png')))
    med = json.load(open(os.path.join(SALE, 'medidas.json')))
    av = Image.open(os.path.join(RAIZ, 'assets', 'planes', 'a4-skyhawk', 'estacionado.png')).convert('RGBA')
    cosas = [(y, av.crop((k * 144, 0, k * 144 + 144, 120)), x - 72, y - 106) for x, y, k in AVIONES]
    for n, x, y, k, esp in LUGARES:
        q = med[n]; im = Image.open(os.path.join(SALE, n + '.png')).crop((k * q['cw'], 0, (k + 1) * q['cw'], q['ch']))
        if esp: im = im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        cosas.append((y, im, x - q.get('mastil_x', q['cw'] // 2), y - q['piso']))
    cosas.append((262, Image.open(os.path.join(RAIZ, 'assets', 'photos', 'base_dificultad_farol.png')).convert('RGBA'), 0, 0))
    for _, im, x, y in sorted(cosas, key=lambda q: q[0]):
        capa = Image.new('RGBA', c.size); capa.paste(im, (x, y)); c.alpha_composite(capa)
    v = Image.new('RGBA', c.size); p = v.load()            # el velo del juego, detras de la lista (menus.js drawBase)
    for x in range(240):
        t = x / 240; al = .84 - .48 * t if t < .5 else .6 * (1 - t) * 2
        for y in range(270): p[x, y] = (10, 13, 15, round(255 * al))
    c.alpha_composite(v)
    c.resize((1440, 810), Image.NEAREST).save(donde)

main()

"""LAS FOTOS DEL LIBRO DE VUELO (21/12/2026, el autor: "reutilicemos estas para poner como estampas o fotos pegadas en la historia").

Toma las escenas ya hechas de assets/source/historieta/invincible/ (no gasta cuota), las recorta a 16:9, les hace los retoques
de abajo y las deja en assets/libro/fotos/<nombre>.png. Las dibuja render/screens.js (drawFotos); que renglon lleva cual, en
data/libro_vuelo.js. Despues: node tools/webp.js y npm run build:game.

Uso: .venv-art/bin/python tools/libro_fotos.py
"""
import os
from PIL import Image, ImageDraw, ImageEnhance

RAIZ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
DE = os.path.join(RAIZ, 'assets/source/historieta/invincible/')
NUEVAS = os.path.join(RAIZ, 'assets/source/album/libro/')   # las del 21/12 (tools/lotes/libro_fotos.json)
A = os.path.join(RAIZ, 'assets/libro/fotos/')


def sheffield(a):
    # la proa se veia dibujada POR DEBAJO del agua: ese pedazo de mar se tapa con el de al lado
    a.paste(a.crop((4, 127, 112, 147)), (118, 127))
    return a


def kc130(a):
    # el que cargaba parecia un caza moderno: se borra con el cielo (y su manguera)
    cielo = a.getpixel((300, 40))
    for y in range(124, 194):
        for x in range(212, 304):
            r, g, b = a.getpixel((x, y))
            if (x > 283 or y > 137) and not (b > 225 and r > 200): a.putpixel((x, y), cielo)
    return a


def recarga(a, avion='a4c_solo_b', alto=0.80, sonda=0):
    # EL HERCULES CARGANDO (21/12, el autor: "el hercules recargando ya tenia recarga, deberia tener"): el A-4C, hecho aparte en el
    # mismo estilo (tools/lotes/libro_fotos2.json), con la sonda en la canasta de la manguera que sale de abajo del ala
    a = kc130(a)
    c = Image.open(NUEVAS + avion + '.png').convert('RGBA'); c = c.crop(c.getbbox())
    c = c.resize((round(c.width * 0.66), round(c.height * 0.66)), Image.LANCZOS)
    c.putalpha(c.getchannel('A').point(lambda v: 255 if v > 110 else 0))
    x, y = 62, 172
    punta = (x + c.width + sonda, y + round(c.height * alto))
    pod = (262, 134)
    d = ImageDraw.Draw(a)
    q = [(pod[0] + (punta[0] - pod[0]) * t / 40, pod[1] + (punta[1] - pod[1]) * (1 - (1 - t / 40) ** 2.2)) for t in range(41)]
    d.line(q, fill=(28, 30, 28), width=2)
    a.paste(c, (x, y), c)
    if sonda: d.line([(x + c.width - 14, punta[1] - 3), (x + c.width - 6, punta[1]), punta], fill=(28, 30, 28), width=1)   # (la sonda del SUE sale de arriba de la nariz)
    d.polygon([(punta[0] - 2, punta[1] - 1), (punta[0] - 2, punta[1] + 1), (punta[0] + 5, punta[1] + 1), (punta[0] + 5, punta[1] - 1)], fill=(28, 30, 28))
    d.polygon([(punta[0] - 3, punta[1] - 5), (punta[0] - 3, punta[1] + 5), (punta[0] + 4, punta[1] + 1), (punta[0] + 4, punta[1] - 1)], fill=(226, 222, 206), outline=(28, 30, 28))
    return a


def recarga_se(a):   # (la del Sheffield: cargan los Super Etendard, no los A-4C)
    return recarga(a, 'se_solo_b', 0.62, 9)


def version_uk(a):
    # el misil, mas arriba sobre la misma estela, para que entre junto con la fragata
    m = a.crop((78, 196, 165, 258))
    # (solo el misil y la espuma: lo que se aparta del color del mar de su renglon; si no, se ve el parche)
    marca = Image.new('L', m.size, 0)
    for y in range(m.height):
        mar = a.getpixel((250, 196 + y))
        for x in range(m.width):
            if max(abs(p - q) for p, q in zip(m.getpixel((x, y)), mar)) > 22: marca.putpixel((x, y), 255)
    a.paste(a.crop((190, 190, 290, 262)), (72, 190))
    a.paste(m, (38, 153), marca)
    return a


def exocet(a):
    return ImageEnhance.Contrast(ImageEnhance.Brightness(a).enhance(1.75)).enhance(1.1)


def conveyor(a):
    # EN BLANCO Y NEGRO: no se encontro una fuente del color del casco en 1982 (busqueda del 21/12), y el rojo era inventado
    return ImageEnhance.Contrast(a.convert('L').convert('RGB')).enhance(1.1)


# nombre: (archivo, izquierda, arriba, ancho del recorte, retoque) — el alto sale de 16:9
FOTOS = {
    'invincible': ('h1_c1_invincible', 14, 0, 483, None),
    'sheffield': ('h1_c2_sheffield', 0, 30, 256, sheffield),
    'conveyor': ('h1_c3_conveyor', 0, 24, 256, conveyor),
    'exocet_ala': ('h1_c4_exocet', 80, 0, 362, exocet),
    'kc130': ('h1_c6_carga', 0, 36, 384, recarga),
    'lanzamiento': ('h1_c7_lanzamiento', 0, 5, 400, None),
    'ataque': ('h2_c2_ataque', 0, 30, 336, None),
    'kc130_se': ('h1_c6_carga', 0, 36, 384, recarga_se),
    'balsas': (NUEVAS + 'balsas_b', 0, 0, 384, None),
    'a4c': (NUEVAS + 'a4c_b', 0, 0, 384, None),
    'version_ar': ('h2_c3_version_ar', 0, 50, 300, None),
    'version_uk': ('h2_c4_version_uk', 0, 46, 300, version_uk),
}

if __name__ == '__main__':
    os.makedirs(A, exist_ok=True)
    for n, (f, x, y, w, retoque) in FOTOS.items():
        a = Image.open(os.path.join(DE, f + '.png')).convert('RGB')
        if retoque: a = retoque(a)
        h = min(round(w * 9 / 16), a.height - y)
        a = a.crop((x, y, x + w, y + h))
        # el revelado de una foto vieja: apenas menos color y un velo calido
        a = Image.blend(ImageEnhance.Color(a).enhance(0.78), Image.new('RGB', a.size, (222, 200, 160)), 0.08)
        a.save(A + n + '.png'); print('ok', n, a.size)

"""LAS FOTOS DEL LIBRO DE VUELO (21/12/2026, el autor: "reutilicemos estas para poner como estampas o fotos pegadas en la historia").

Toma las escenas ya hechas de assets/source/historieta/invincible/ (no gasta cuota), las recorta a 16:9, les hace los retoques
de abajo y las deja en assets/libro/fotos/<nombre>.png. Las dibuja render/screens.js (drawFotos); que renglon lleva cual, en
data/libro_vuelo.js. Despues: node tools/webp.js y npm run build:game.

Uso: .venv-art/bin/python tools/libro_fotos.py
"""
import os
import sys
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


# LAS DE LAS OTRAS CINCO MISIONES (22/12): salen de lo que ya estaba en el juego, sin gastar — las estampitas del album y los
# aviones de la pantalla de eleccion, pegados sobre un cielo liso
EST = os.path.join(RAIZ, 'assets/source/album/estampas/')
AVI = os.path.join(RAIZ, 'assets/planes/')
ALB = os.path.join(RAIZ, 'assets/world/album/est_')   # (las que quedaron en el album: varias se rehicieron despues del original)


def cielo(w=384, h=216, tono=(150, 166, 178)):
    a = Image.new('RGB', (w, h), tono); d = ImageDraw.Draw(a)
    claro, medio = tuple(min(255, c + 22) for c in tono), tuple(min(255, c + 10) for c in tono)
    d.rectangle([0, int(h * 0.62), w, h], fill=medio)
    for x, y, n in [(20, 58, 9), (210, 34, 11), (300, 92, 8), (70, 176, 12), (232, 190, 10)]:
        for i in range(n):   # nubes de escalones, como las de las estampitas
            alto = 3 * (1 + (i * 7 + x) % 4) if 0 < i < n - 1 else 3
            d.rectangle([x + i * 9, y - alto, x + i * 9 + 8, y + 3], fill=claro)
    return a


def pegar(a, im, x, y, w):
    c = im.crop(im.getbbox()); c = c.resize((w, round(c.height * w / c.width)), Image.LANCZOS)
    c.putalpha(c.getchannel('A').point(lambda v: 255 if v > 110 else 0))
    a.paste(c, (x, y), c)
    return a


def avion(nombre, w=330, y=36, tono=(150, 166, 178)):
    return lambda _: pegar(cielo(tono=tono), Image.open(AVI + nombre + '/seleccion_grande.png').convert('RGBA'), (384 - w) // 2, y, w)


def objeto(nombre, w, x, y, tono=(196, 200, 194)):
    # (un objeto suelto, sobre un fondo liso claro: sin nubes)
    return lambda _: pegar(Image.new('RGB', (384, 216), tono), Image.open(EST + nombre + '.png').convert('RGBA').resize((512, 512), Image.NEAREST), x, y, w)


def eyeccion(_):
    return pegar(cielo(), Image.open(EST + 'eyeccion.png').convert('RGBA').resize((512, 512), Image.NEAREST), 98, 4, 186)


def harriers(_):
    h = Image.open(os.path.join(RAIZ, 'assets/world/enemies/harrier_pasa.png')).convert('RGBA'); a = cielo()
    pegar(a, h.crop((168 * 9, 0, 168 * 10, 168)), 196, 24, 138)
    return pegar(a, h.crop((168 * 8, 0, 168 * 9, 168)), 40, 78, 150)


def pradera(a):
    # sin la columna de humo de la izquierda (es de la batalla del 28 de mayo; la Glasgow fue el 12): se tapa con lo de al lado
    a.paste(a.crop((20, 30, 40, 72)), (40, 30))
    return a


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
    # (22/12) dos escenas ya hechas, para las hojas del Invencible: los Super Etendard en la pista y los A-4C detras del misil
    'se_pista': ('h1_c5_despegue', 76, 140, 224, None),
    'a4c_misil': ('h2_c1_misil', 22, 0, 460, None),
    'a4b': (AVI + 'a4-skyhawk/seleccion_grande', 0, 0, 384, avion('a4-skyhawk')),
    'a4q': (AVI + 'a4q/seleccion_grande', 0, 0, 384, avion('a4q', tono=(116, 138, 158))),
    'dagger': (AVI + 'iai-dagger/seleccion_grande', 0, 0, 384, avion('iai-dagger')),
    'neptune': (AVI + 'sp2h-neptune/seleccion_grande', 0, 0, 384, avion('sp2h-neptune', 282, 10, (128, 142, 152))),
    'seawolf': (EST + 'seawolf', 0, 0, 384, objeto('seawolf', 108, 138, 4)),
    'seacat': (EST + 'seacat', 0, 0, 384, objeto('seacat', 150, 117, 14)),
    'eyeccion': (EST + 'eyeccion', 0, 0, 384, eyeccion),
    'harriers': (EST + 'eyeccion', 0, 0, 384, harriers),
    'pradera': (ALB + 'mision_pradera', 0, 32, 130, pradera),
    'glasgow': (ALB + 'buque_glasgow', 0, 5, 192, None),
    'glasgow_bomba': (ALB + 'mision_r2', 0, 28, 192, None),
    'ardent': (ALB + 'buque_ardent', 0, 22, 192, None),
    'ardent_hundida': (ALB + 'mision_r3', 0, 20, 192, None),
    'plymouth': (ALB + 'buque_plymouth', 0, 18, 192, None),
    'plymouth_ataque': (ALB + 'mision_r4', 0, 28, 192, None),
    'sheffield_misil': (ALB + 'mision_r1', 0, 28, 192, None),
    'san_carlos': (ALB + 'mision_sancarlos', 0, 32, 192, None),
    'neptune_balsas': (ALB + 'mision_r6b', 0, 2, 192, None),
    'version_ar': ('h2_c3_version_ar', 0, 50, 300, None),
    'version_uk': ('h2_c4_version_uk', 0, 46, 300, version_uk),
}

def mapa_estrecho():
    # EL MAPA DEL ESTRECHO (22/12): la costa del plano de Juan (src/data/libro_costa.js), a linea, en verde como las demas laminas
    # (render/screens.js laminaImg la pasa a tinta). Recorte: x 214..334, y 62..129.5 del plano de 480 x 270
    import re
    z, x0, y0, k = 480 / 120, 214, 62, 4
    a = Image.new('RGBA', (480 * k, 270 * k), (0, 0, 0, 0)); d = ImageDraw.Draw(a)
    for m in re.finditer(r'p: \[([\d,\s-]+)\]', open(os.path.join(RAIZ, 'src/data/libro_costa.js'), encoding='utf-8').read()):
        q = [int(v) / 100 for v in m.group(1).split(',') if v.strip()]
        pts = [((q[i] - x0) * z * k, (q[i + 1] - y0) * z * k) for i in range(0, len(q) - 1, 2)]
        d.line(pts + pts[:1], fill=(127, 255, 159, 255), width=2 * k, joint='curve')
    a.resize((480, 270), Image.LANCZOS).save(os.path.join(RAIZ, 'assets/libro/mapa_estrecho.png')); print('ok mapa_estrecho')


if __name__ == '__main__':
    os.makedirs(A, exist_ok=True)
    solo = sys.argv[1:]   # (con nombres, hornea solo esas)
    if not solo or 'mapa_estrecho' in solo: mapa_estrecho()
    for n, (f, x, y, w, retoque) in FOTOS.items():
        if solo and n not in solo: continue
        a = Image.open(os.path.join(DE, f + '.png')).convert('RGB')
        if retoque: a = retoque(a)
        h = min(round(w * 9 / 16), a.height - y)
        a = a.crop((x, y, x + w, y + h))
        # el revelado de una foto vieja: apenas menos color y un velo calido
        a = Image.blend(ImageEnhance.Color(a).enhance(0.78), Image.new('RGB', a.size, (222, 200, 160)), 0.08)
        a.save(A + n + '.png'); print('ok', n, a.size)

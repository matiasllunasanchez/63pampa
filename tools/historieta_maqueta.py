# MAQUETAS PARA LA HISTORIETA (13/12/2026): los aviones del juego (assets/planes/<avion>/sheet3 + sus cargas, o seleccion_grande)
# pegados sobre un fondo dibujado a mano, para que Retro Diffusion los redibuje (img2img, tools/rd_generar.mjs `input`)
# sin inventar otro avion. Las vistas de sheet3 son desde atras (la camara del juego): fila 2, columna 12 = casi de perfil.
# Uso: python tools/historieta_maqueta.py   (escribe assets/source/historieta/invincible/maquetas/*.png)
import _venv; _venv.asegurar()
import os
from PIL import Image, ImageDraw
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
P = lambda *a: os.path.join(R, 'assets/planes', *a)
OUT = os.path.join(R, 'assets/source/historieta/invincible/maquetas')


def vista(avion, fila=2, col=12, cargas=(), voltear=False):
    """Una celda de sheet3 (168 px) con sus cargas encima, recortada a lo que tiene."""
    hoja = Image.open(P(avion, 'sheet3.png')).convert('RGBA')
    c = hoja.width // 25; caja = (col * c, fila * c, (col + 1) * c, (fila + 1) * c)   # sheet3: 25 x 5 celdas
    im = hoja.crop(caja)
    for k in cargas:
        im.alpha_composite(Image.open(P(avion, k + '3.png')).convert('RGBA').crop(caja))
    im = sin_tobera(im.crop(im.getbbox()))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if voltear else im


def sin_tobera(im):
    """Apaga el rojo de la tobera de los sprites (el juego lo pinta encendido; el A-4C y el Super Etendard no tienen
    poscombustion y en la historieta se leia como tal)."""
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and r > 120 and r > g * 1.35 and r > b * 1.35:
                px[x, y] = (46, 46, 50, a)
    return im


def grande(avion, voltear=False):
    im = Image.open(P(avion, 'seleccion_grande.png')).convert('RGBA')
    im = im.crop(im.getbbox())
    return im.transpose(Image.FLIP_LEFT_RIGHT) if voltear else im


def pegar(fondo, im, cx, cy, ancho):
    k = ancho / im.width
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    fondo.alpha_composite(im, (round(cx - im.width / 2), round(cy - im.height / 2)))


def degrade(w, h, arriba, abajo, y0=0, y1=None, im=None):
    im = im or Image.new('RGBA', (w, h)); d = ImageDraw.Draw(im); y1 = h if y1 is None else y1
    for y in range(y0, y1):
        t = (y - y0) / max(1, y1 - y0 - 1)
        d.line((0, y, w, y), fill=tuple(round(a + (b - a) * t) for a, b in zip(arriba, abajo)) + (255,))
    return im


def misil(largo, angulo=0):
    """El Exocet de costado, dibujado (el sheet del juego solo lo tiene de atras): cuerpo blanco largo, punta ojival,
    aletas chicas en el medio y en la cola."""
    h = max(4, largo // 11); im = Image.new('RGBA', (largo + 8, h * 3)); d = ImageDraw.Draw(im)
    y = h * 3 // 2; blanco, gris = (238, 236, 228, 255), (196, 194, 186, 255)
    d.rectangle((4, y - h // 2, largo - h * 3, y + h // 2), fill=blanco)
    d.polygon([(largo - h * 3, y - h // 2), (largo - h, y - h // 4), (largo + 4, y), (largo - h, y + h // 4), (largo - h * 3, y + h // 2)], fill=blanco)
    for x, k in ((largo * 0.42, 0.7), (6, 1.0)):
        d.polygon([(x, y - h // 2), (x + h * 2.2 * k, y - h // 2), (x + h * 0.6 * k, y - h * 1.3 * k)], fill=gris)
        d.polygon([(x, y + h // 2), (x + h * 2.2 * k, y + h // 2), (x + h * 0.6 * k, y + h * 1.3 * k)], fill=gris)
    return im.rotate(angulo, expand=True, resample=Image.BICUBIC)


def b3d(nombre, voltear=False):
    """Un avion horneado desde el modelo 3D del juego con la camara que pide el cuadro (refs/blender/, ver
    HISTORIETA_PRUEBA.md): los sprites del juego solo tienen la vista de cola y quedaban como recortes pegados."""
    im = Image.open(os.path.join(os.path.dirname(OUT), 'refs', 'blender', nombre + '.png')).convert('RGBA')
    im = sin_tobera(im.crop(im.getbbox()))
    return im.transpose(Image.FLIP_LEFT_RIGHT) if voltear else im


def olas(im, y0, y1, claro, oscuro, semilla=1, n=420):
    """Mar con oleaje: rayitas claras y oscuras, mas largas y gruesas hacia adelante (abajo)."""
    import random
    R = random.Random(semilla); d = ImageDraw.Draw(im)
    for _ in range(n):
        t = R.random() ** 0.7; y = y0 + 2 + t * (y1 - y0 - 2); largo = 3 + t * 22; x = R.uniform(-20, im.width)
        d.line([(x, y), (x + largo, y)], fill=claro if R.random() < 0.55 else oscuro, width=1 + int(t * 2.2))
    return im


def nubes(im, y0, y1, color, semilla=2, n=26):
    """Bandas de nubes bajas, horizontales."""
    import random
    R = random.Random(semilla); d = ImageDraw.Draw(im)
    for _ in range(n):
        y = R.uniform(y0, y1); x = R.uniform(-60, im.width); w = R.uniform(40, 160); h = R.uniform(3, 9)
        d.ellipse((x, y, x + w, y + h), fill=color)
    return im


def guardar(im, n):
    os.makedirs(OUT, exist_ok=True); im.convert('RGB').save(os.path.join(OUT, n + '.png')); print(n, im.size)


# H1·5 — el despegue en Rio Grande (384x266): pista, estepa, cielo cubierto; todos hacia la derecha
w, h = 384, 266
f = degrade(w, h, (176, 182, 188), (204, 206, 204), 0, 120)
degrade(w, h, (170, 150, 104), (140, 122, 84), 120, h, f)
ImageDraw.Draw(f).polygon([(0, 205), (w, 150), (w, 190), (0, 262)], fill=(92, 92, 96, 255))
for k, (cx, cy, a) in enumerate([(120, 128, 46), (190, 120, 40), (255, 112, 36), (318, 106, 32)]):
    pegar(f, vista('a4c-skyhawk', 2, 12), cx, cy, a)
pegar(f, vista('super-etendard', 2, 12, cargas=('carga_tanque_babor',)), 250, 175, 96)
pegar(f, vista('super-etendard', 2, 12, cargas=('carga_exocet',)), 120, 205, 120)
guardar(f, 'h1_c5_despegue')

# H1·6 — la carga en vuelo (384x266): el Hercules visto desde atras, volando hacia la derecha; UNA manguera sale de la
# capsula bajo el ala cercana y viene hacia atras (hacia nosotros, abajo a la izquierda), donde el Super Etendard esta enchufado
w, h = 384, 266
f = degrade(w, h, (96, 150, 206), (170, 206, 232), 0, 160)
degrade(w, h, (236, 240, 244), (200, 214, 226), 160, h, f)
pegar(f, vista('hercules-bombardero', 2, 12), 170, 86, 250)
d = ImageDraw.Draw(f)
# la capsula cuelga del ala DERECHA, afuera de los motores (en esta vista, el ala que va hacia la derecha); la manguera
# baja hacia atras y el Super Etendard, detras y abajo de esa capsula, apunta para el mismo lado que el Hercules
x0, y0 = 276, 86
d.rectangle((x0 - 7, y0 - 2, x0 + 7, y0 + 3), fill=(70, 80, 60, 255))
d.line([(x0, y0 + 3), (282, 130), (290, 172)], fill=(40, 40, 40, 255), width=2)
d.ellipse((283, 168, 297, 182), outline=(40, 40, 40, 255), width=2)
pegar(f, vista('super-etendard', 2, 12), 236, 196, 120)
guardar(f, 'h1_c6_carga')

# H2·1 — el Exocet al ras, los cuatro A-4C detras (512x195). Los A-4C de perfil desde el modelo 3D (b3d), en
# escalonado y a distintas distancias; mar con oleaje y nubes bajas, para que el servicio los integre en vez de pegarlos
w, h = 512, 195
f = degrade(w, h, (138, 148, 160), (186, 192, 196), 0, 92)
nubes(f, 20, 80, (196, 200, 204, 255), 3)
degrade(w, h, (104, 124, 120), (50, 66, 66), 92, h, f)
olas(f, 92, h, (150, 170, 166, 255), (40, 56, 56, 255), 4)
d = ImageDraw.Draw(f)
d.line([(250, 132), (352, 131)], fill=(206, 208, 204, 255), width=3)                 # la estela del misil
d.ellipse((246, 138, 360, 146), fill=(170, 186, 182, 255))                            # el agua que levanta
pegar(f, misil(170), 420, 132, 170)
for cx, cy, a in [(262, 50, 96), (180, 66, 130), (96, 92, 180), (58, 40, 86)]:         # de lejos a cerca
    pegar(f, b3d('a4c_frente'), cx, cy, a)
guardar(f, 'h2_c1_misil')

# H2·4 — segun los britanicos (300x272): el misil entra de PUNTA al mar adelante; la fragata intacta, un A-4C que se va,
# las columnas de agua de las bombas al lado del casco
w, h = 300, 272
f = degrade(w, h, (196, 202, 206), (214, 218, 220), 0, 120)
degrade(w, h, (120, 140, 136), (84, 104, 102), 120, h, f)
d = ImageDraw.Draw(f)
d.polygon([(150, 128), (282, 128), (270, 140), (160, 140)], fill=(110, 114, 120, 255))          # casco de la fragata
d.rectangle((200, 112, 222, 128), fill=(110, 114, 120, 255)); d.rectangle((210, 98, 214, 112), fill=(110, 114, 120, 255))
for x in (140, 182, 292):
    d.polygon([(x - 5, 140), (x + 5, 140), (x + 2, 104), (x - 2, 104)], fill=(236, 240, 240, 255))  # columnas de agua
pegar(f, vista('a4c-skyhawk', 2, 14), 238, 70, 64)
d.line([(14, 128), (92, 214)], fill=(214, 216, 214, 255), width=2)                               # la estela, de arriba
# el misil: un cilindro blanco que entra de punta (la punta ya bajo el agua), aletas chicas
d.line([(92, 214), (122, 247)], fill=(240, 238, 230, 255), width=7)
d.polygon([(92, 206), (86, 214), (98, 212)], fill=(200, 198, 190, 255)); d.polygon([(100, 214), (104, 222), (96, 220)], fill=(200, 198, 190, 255))
# la salpicadura: una corona de agua donde entra la punta
d.polygon([(104, 252), (110, 226), (116, 246), (122, 220), (128, 246), (134, 224), (140, 252)], fill=(238, 242, 242, 255))
d.ellipse((96, 248, 148, 258), fill=(230, 236, 236, 255))
guardar(f, 'h2_c4_version_uk')

# H2·5 — el regreso (320x272): dos A-4C nivelados, vistos de atras-costado, volando hacia el sol que baja sobre el
# continente; el lugar de los otros dos queda vacio en la formacion
w, h = 320, 272
f = degrade(w, h, (92, 70, 96), (236, 150, 84), 0, 168)
nubes(f, 90, 150, (248, 178, 110, 255), 5, 18)
d = ImageDraw.Draw(f)
d.ellipse((236, 150, 268, 182), fill=(255, 226, 160, 255))                            # el sol, apoyado en el horizonte
degrade(w, h, (70, 70, 84), (24, 34, 48), 168, h, f)
olas(f, 168, h, (200, 130, 80, 255), (16, 24, 36, 255), 6, 300)
d = ImageDraw.Draw(f)
for k in range(10):                                                                    # el reflejo del sol
    y = 172 + k * 9; d.line([(252 - 14 + k, y), (252 + 14 - k, y)], fill=(250, 196, 120, 255), width=2)
pegar(f, b3d('a4c_cola2'), 120, 118, 150)
pegar(f, b3d('a4c_cola2'), 200, 96, 104)
guardar(f, 'h2_c5_regreso')

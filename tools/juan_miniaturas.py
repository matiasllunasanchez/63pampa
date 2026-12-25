# JUAN CON UNA MINIATURA EN LA MANO (18/12/2026, el autor: "como si fuese un señor que te cuenta la historia con el avion
# miniatura en la mano de lo que esta explicando"; "NO SIEMPRE, NO TODAS"). La mano abierta es UNA edicion de RD
# (assets/source/retratos/pixel/juan/mano_palma.png); lo que sostiene sale de los modelos horneados del juego: el avion es el
# correcto y sumar otro no cuesta nada. Escribe assets/portraits/juan_mini_<clave>.png; quien lo usa: src/data/juan_notas.js MINIS.
# Uso: python tools/juan_miniaturas.py   (despues: node tools/webp.js && npm run build:game)
import _venv; _venv.asegurar()
import os
from PIL import Image
from retratos_fondo_liso import liso, GRIS
R = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
A = lambda *p: os.path.join(R, 'assets', *p)
CORRE = 8            # Juan se corre a la derecha: aire para las alas
ALTO_MAX = 22     # (18/12, el autor: "muchos mas chicos los aviones, que se noten pero no tanto": de 60 px de ancho a 36)
PALMA = (33, 92)     # donde apoya (centro, abajo), ya corrido
AVIONES = {'sky': 'a4-skyhawk', 'dagger': 'iai-dagger', 'supere': 'super-etendard', 'a4q': 'a4q', 'a4c': 'a4c-skyhawk',
           'herc': 'hercules-bombardero', 'mirage': 'mirage-5p', 'pampa': 'pampa-63', 'pucara': 'ia58-pucara', 'mb339': 'mb-339a',
           'neptune': 'sp2h-neptune', 'learjet': 'learjet-35a', 'uh1h': 'uh-1h', 'a109': 'a109-hirundo', 't34c': 't34c-turbo-mentor'}
CARTAS = {'brp': 3, 'snakeye': 4, 'exocet': 7}    # celda (128 px, de a 8) de assets/hud/cartas.png
BUQUES = {'t42': 'buque_t42', 't21': 'buque_t21', 'cv': 'buque_cv'}

base = liso(Image.open(A('source/retratos/pixel/juan/mano_palma.png')))
juan = Image.new('RGB', base.size, GRIS); juan.paste(base, (CORRE, 0))

def mini(im, ancho):
    """Achica, corta el alfa en duro y le pone el contorno oscuro de los retratos."""
    im = im.crop(im.getbbox()); im = im.resize((ancho, max(1, round(im.height * ancho / im.width))), Image.LANCZOS)
    out = Image.new('RGBA', (im.width + 2, im.height + 2)); p, q = im.load(), out.load()
    lleno = {(x, y) for x in range(im.width) for y in range(im.height) if p[x, y][3] > 110}
    for x, y in lleno:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            if (x + dx, y + dy) not in lleno: q[x + 1 + dx, y + 1 + dy] = (21, 17, 14, 255)
    for x, y in lleno:
        r, g, b, _ = p[x, y]; q[x + 1, y + 1] = tuple(min(255, round(c * 1.08 + 6)) for c in (r, g, b)) + (255,)
    return out

def poner(clave, im, ancho, hunde=3):
    im = im.crop(im.getbbox()); ancho = min(ancho, round(ALTO_MAX * im.width / im.height))   # (que no le tape la boca)
    m = mini(im, ancho); out = juan.convert('RGBA')
    x = max(1, min(PALMA[0] - m.width // 2, 107 - m.width)); y = PALMA[1] - m.height + hunde
    out.alpha_composite(m, (x, y))
    frente = juan.crop((14, PALMA[1], 56, 108)); out.paste(frente, (14, PALMA[1]))     # el borde de la palma, por delante
    out.convert('RGB').save(A('portraits', 'juan_mini_' + clave + '.png')); print('ok', clave, m.size)

if __name__ == '__main__':
    for k, d in AVIONES.items(): poner(k, Image.open(A('planes', d, 'seleccion.png')).convert('RGBA'), 36)
    at = Image.open(A('hud/cartas.png')).convert('RGBA')
    for k, n in CARTAS.items(): poner(k, at.crop((n % 8 * 128, n // 8 * 128, n % 8 * 128 + 128, n // 8 * 128 + 128)), 28)
    for k, n in BUQUES.items():
        s = Image.open(A('world/enemies', n + '.png')).convert('RGBA')
        f = s.crop((240, 0, 480, 72)) if s.width == 720 else s
        poner(k, f, 38, 2)

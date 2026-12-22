"""LOS DIBUJOS DE CARTAS HECHOS CON RETRO DIFFUSION (22/12/2026). La hoja assets/hud/cartas.png la hornea Blender
(tools/blender/hojas.py, hoja `cartas`); estos cuadros van pegados encima. Correrlo SIEMPRE despues de rehornear esa hoja:
    .venv-art/bin/python tools/cartas_rd.py
Cambia solo los cuadros de RD; el resto de la hoja queda pixel por pixel igual."""
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parent.parent
HOJA, FUENTES = RAIZ / 'assets/hud/cartas.png', RAIZ / 'assets/source/hud/cartas'
FW, COLS = 96, 8
# cuadro (el orden de ICONOS, src/data/iconos_cartas.js): fuente, cuanto baja
RD = {0: ('metralla_e.png', 4),    # canon: el Colt Mk 12 de 20 mm tirando
      11: ('llave_d.png', 0),      # llave: la llave ajustable sobre la chapa remachada
      56: ('../carta_dagger_posc.png', 0)}   # dagger_posc: el Dagger con la llama (ENCENDIDO RÁPIDO); no existe en la hoja de Blender

hoja = Image.open(HOJA).convert('RGBA')
alto = (max(RD) // COLS + 1) * FW   # los cuadros que Blender no hornea van en filas de mas: la hoja crece si hace falta
if hoja.height < alto:
    h = Image.new('RGBA', (hoja.width, alto), (0, 0, 0, 0)); h.paste(hoja, (0, 0)); hoja = h
for n, (f, dy) in RD.items():
    im = Image.open(FUENTES / f).convert('RGBA')
    im.putalpha(im.getchannel('A').point(lambda a: 255 if a > 127 else 0))
    c = Image.new('RGBA', (FW, FW), (0, 0, 0, 0)); c.paste(im, (0, dy))
    hoja.paste(c, (n % COLS * FW, n // COLS * FW))
hoja.save(HOJA, optimize=True)
print('ok', len(RD), 'cuadros')

# LOS AVIONES ESTACIONADOS (22/12/2026, el autor: "armar un aeropuerto [...] y cada vez qe vamos de facil par abajo vamos quitando
# aviones"): cada avion elegible apoyado en sus ruedas, de tres cuartos como en el selector, para la base de la pantalla de
# DIFICULTAD (render/menus.js drawDificultad). Un cuadro cada uno, nivelado.
#
#   for k in sky a4c a4q dagger mirage supere …; do SEL_ROLL=0 SEL_ELEV=25 blender --background --factory-startup --python \
#     tools/blender/hornear.py -- --modelo $k --vista seleccion --con-tren --px 495 --out out/aviones/$k/estacionado; done
#   (el Hercules: --modelo hercules_bombardero --out out/aviones/herc/estacionado)
#   .venv-art/bin/python3 tools/blender/armar_estacionados.py [clave …]
#
# EN LA CUADRICULA DEL FONDO (el autor: "los aviones agregarles un efecto pixelart o mas acorde para unirlo con el fondo" y "la
# sombra no tan fuerte, mas difuminada y con menos opacidad"): el fondo (assets/photos/base_dificultad.png) es de 480 x 270 y el
# avion se achica a esos mismos pixeles, con pocos colores, borde duro, contorno y la luz azul de antes de amanecer. La sombra va
# horneada abajo. Escribe assets/planes/<carpeta>/estacionado.png: una tira de TAMANOS cuadros, con las ruedas a SUELO px del borde.
import os, re, sys
from PIL import Image, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
sys.path.insert(0, AQUI)

# la carpeta de cada clave sale de data/planes.js (el `src` del selector): armar_seleccion.py no se importa, que al importarlo rearma todo
js = open(os.path.join(RAIZ, 'src', 'data', 'planes.js'), encoding='utf8').read()
js = js[js.index('export const PLANES = ['):js.index('export const UNIDADES')]
CHICO, GRANDE = (144, 120), (224, 172)   # el cuadro; las ruedas van SUELO px arriba del borde. El juego sabe cual es por el ancho de la tira
SUELO = 14
TAMANOS = (46, 55, 66, 80)           # ancho de un A-4 en cada fila de la base, de atras para adelante
SOMBRA, BLANDA = 0.30, 2.6           # opacidad y difuminado de la sombra
NOCHE = (0.88, 0.98, 1.10)           # la luz del fondo sobre los colores del avion
COLORES = 22
# TODOS A ESCALA (22/12, el autor: "los hercules son MUCHO mas grandes qe los skyhawks"). Cada modelo se hornea achicado para entrar en su
# cuadro: K son sus unidades por metro (modelos_aviones.py `k_de`, con la envergadura real; el Hercules, 22 unidades x ESCALA para 40,4 m).
# Deshaciendo eso, todos quedan en los mismos px por metro que el A-4: el Hercules da 2,2 veces. A los GIGANTES se les saca un 12 %
# (1,9): enteros, los ocho no entran en la pista sin amontonarse
K_A4, A4_PX, GIGANTES = 0.61, 365, 0.88
K = {'herc': 0.36 * 22 / 40.4, **{c: 7.6 / e for c, e in dict(citation=15.90, merlin=14.10, commander=14.22, guarani=19.53, pucara=14.50, neptune=31.65,
     chinook_faa=25.0, chinook_ej=25.0, uh1h=14.7, bell212=14.7, puma_ej=15.0, puma_pna=15.0, skyvan=19.79).items()}}
def veces(clave, im): return im.size[0] / K.get(clave, K_A4) / (A4_PX / K_A4)

def en_pixeles(im, w):
    h = max(1, round(im.size[1] * w / im.size[0]))
    # (se achica con el color premultiplicado, si no el borde toma el negro de lo transparente)
    ch = im.convert('RGBa').resize((w, h), Image.BOX).convert('RGBA')
    al = ch.split()[3].point(lambda a: 255 if a >= 96 else 0)
    rgb = Image.merge('RGB', [c.point(lambda v, k=k: min(255, round(v * k))) for c, k in zip(ch.split()[:3], NOCHE)])
    rgb = rgb.quantize(COLORES, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = Image.merge('RGBA', (*rgb.split(), al))
    # el contorno: el borde de la silueta, oscurecido con su propio color, como los hangares del fondo
    o, a = out.load(), al.load()
    for y in range(h):
        for x in range(w):
            if a[x, y] and any(not (0 <= x + i < w and 0 <= y + j < h) or not a[x + i, y + j] for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                r, g, b, _ = o[x, y]; o[x, y] = (round(r * 0.36), round(g * 0.38), round(b * 0.46), 255)
    return out

def cuadro(im, w, CW, CH):
    PISO = CH - SUELO
    av = en_pixeles(im, w); h = av.size[1]
    c = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); x = (CW - w) // 2
    sh = max(3, round(h * 0.40)); m = Image.new('L', (CW, CH), 0)
    m.paste(av.split()[3].resize((w, sh), Image.BOX), (x - 2, PISO - round(sh * 0.86)))
    m = m.filter(ImageFilter.GaussianBlur(BLANDA)).point(lambda v: round(v * SOMBRA))
    c.paste(Image.new('RGBA', (CW, CH), (10, 18, 34, 255)), (0, 0)); c.putalpha(m)
    c.alpha_composite(av, (x, PISO - h))
    return c

CARPETA = {}
for trozo in re.split(r'\n  (?=\{ key: )', js)[1:]:
    CARPETA[re.match(r"\{ key: '(\w+)'", trozo).group(1)] = re.search(r"src: '\.\./assets/planes/([^/]+)/", trozo).group(1)

for clave in sys.argv[1:] or CARPETA:
    f = os.path.join(AQUI, 'out', 'aviones', clave, 'estacionado', 'f_0_0.png')
    if not os.path.exists(f):
        print('FALTA', clave); continue
    im = Image.open(f).convert('RGBA')
    im = im.crop(im.getbbox())
    v = veces(clave, im); CW, CH = GRANDE if v > 1.5 else CHICO; v *= GIGANTES if v > 1.5 else 1
    hoja = Image.new('RGBA', (CW * len(TAMANOS), CH), (0, 0, 0, 0))
    for n, w in enumerate(TAMANOS): hoja.paste(cuadro(im, round(w * v), CW, CH), (n * CW, 0))
    hoja.save(os.path.join(RAIZ, 'assets', 'planes', CARPETA[clave], 'estacionado.png'))
    print('OK', clave, round(v, 2))

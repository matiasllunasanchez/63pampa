# ARMA UNA PAGINA DE HISTORIETA (13/12/2026) con cuadros generados (tools/rd_generar.mjs) + globos y recuadros.
# Los globos los dibuja este script, no el modelo: el texto que escribe la IA sale mal, y asi el dialogo queda editable.
# La pagina se describe en un JSON:
#   { "titulo": "...", "ancho": 512, "medianil": 8, "margen": 12, "escala": 2,
#     "filas": [ [ { "img": "ruta.png", "globos": [ {"txt": "...", "x": .5, "y": .1, "cola": [.3, .6]} ],
#                    "recuadro": "texto de narracion" } , ... ], ... ] }
#   x, y = centro del globo en fraccion del cuadro; cola = adonde apunta (fraccion del cuadro), o null sin cola.
# Uso: python tools/historieta_pagina.py pagina.json salida.png
import _venv; _venv.asegurar()
import json, os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
FUENTE = os.path.join(R, 'assets/fonts/JosefinSans-Bold.ttf')
TINTA, PAPEL, NARRA = (18, 16, 20), (250, 247, 238), (238, 214, 140)


def caja_texto(d, txt, f, ancho_max):
    txt = txt.replace('…', '...')   # la fuente no trae el caracter de puntos suspensivos
    lineas = []
    for parr in txt.split('\n'):
        lineas += textwrap.wrap(parr, width=max(8, int(ancho_max / (f.size * 0.5)))) or ['']
    alto_l = f.size + 3
    w = max(d.textlength(l, font=f) for l in lineas)
    return lineas, w, alto_l * len(lineas)


def globo(d, cx, cy, txt, f, ancho_max, cola, s):
    lineas, w, h = caja_texto(d, txt, f, ancho_max)
    px, py = 10 * s, 7 * s
    x0, y0, x1, y1 = cx - w / 2 - px, cy - h / 2 - py, cx + w / 2 + px, cy + h / 2 + py
    if cola:
        tx, ty = cola
        bx = min(max(tx, x0 + 14 * s), x1 - 14 * s)
        by = y1 - 2 if ty > cy else y0 + 2
        pol = [(bx - 7 * s, by), (bx + 7 * s, by), (tx, ty)]
        d.polygon(pol, fill=PAPEL, outline=TINTA, width=2 * s // 2 + 1)
    d.rounded_rectangle((x0, y0, x1, y1), radius=min(h, 18 * s), fill=PAPEL, outline=TINTA, width=2 * s // 2 + 1)
    if cola:  # tapa el trazo de la base de la cola
        d.line((bx - 6 * s + 2, by, bx + 6 * s - 2, by), fill=PAPEL, width=3 * s)
    y = cy - h / 2
    for l in lineas:
        d.text((cx - d.textlength(l, font=f) / 2, y), l, font=f, fill=TINTA)
        y += f.size + 3


def recuadro(d, x, y, txt, f, ancho_max, s):
    lineas, w, h = caja_texto(d, txt, f, ancho_max)
    p = 6 * s
    d.rectangle((x, y, x + w + 2 * p, y + h + 2 * p), fill=NARRA, outline=TINTA, width=s + 1)
    yy = y + p
    for l in lineas:
        d.text((x + p, yy), l, font=f, fill=TINTA)
        yy += f.size + 3


def cubrir(im, w, h, foco=(0.5, 0.5)):
    """La imagen recortada para LLENAR w x h sin deformar (como object-fit: cover), centrada en `foco`."""
    k = max(w / im.width, h / im.height)
    W2, H2 = im.width * k, im.height * k
    x0 = min(max(0, foco[0] * W2 - w / 2), W2 - w)
    y0 = min(max(0, foco[1] * H2 - h / 2), H2 - h)
    return im.resize((round(W2), round(H2)), Image.NEAREST).crop((round(x0), round(y0), round(x0) + w, round(y0) + h))


def main(spec_path, out):
    sp = json.load(open(spec_path)); sp['_out'] = out
    s, M, G, W = sp.get('escala', 2), sp.get('margen', 12), sp.get('medianil', 8), sp.get('ancho', 512)
    if 'cuadros' in sp:   # (13/12) HOJA LIBRE: cada cuadro con su rect [x, y, w, h] en una pagina de tam [W, H] (horizontal)
        geo = [(dict(c, im=Image.open(os.path.join(R, c['img'])).convert('RGB')), *c['rect']) for c in sp['cuadros']]
        PW, PH = sp['tam']
        pag = Image.new('RGB', (PW * s, PH * s), tuple(sp.get('fondo', PAPEL)))
        for c, x, yy, w, h in geo:
            pag.paste(cubrir(c['im'], w * s, h * s, c.get('foco', (0.5, 0.5))), (x * s, yy * s))
        dibujar(pag, sp, geo, s, M)
        return
    filas = [[dict(c, im=Image.open(os.path.join(R, c['img'])).convert('RGB')) for c in fila] for fila in sp['filas']]
    alto_tit = 30 if sp.get('titulo') else 0
    # cada fila: los cuadros se escalan para llenar el ancho manteniendo la altura comun
    geo, y = [], M + alto_tit
    for fila in filas:
        h = min(c['im'].height for c in fila)
        ws = [c['im'].width * h / c['im'].height for c in fila]
        k = (W - G * (len(fila) - 1)) / sum(ws)
        h2, x = round(h * k), M
        for c, w in zip(fila, ws):
            w2 = round(w * k)
            geo.append((c, x, y, w2, h2)); x += w2 + G
        y += h2 + G
    pag = Image.new('RGB', ((W + 2 * M) * s, (y - G + M) * s), PAPEL)
    for c, x, yy, w, h in geo:
        pag.paste(c['im'].resize((w * s, h * s), Image.NEAREST), (x * s, yy * s))
    dibujar(pag, sp, geo, s, M)


def dibujar(pag, sp, geo, s, M):
    d = ImageDraw.Draw(pag)
    f = ImageFont.truetype(FUENTE, sp.get('letra', 11) * s)
    if sp.get('titulo'):
        ft = ImageFont.truetype(FUENTE, 20 * s)
        d.text((M * s, (M - 2) * s), sp['titulo'], font=ft, fill=tuple(sp.get('tinta_titulo', TINTA)))
    for c, x, yy, w, h in geo:
        X, Y, Wd, H = x * s, yy * s, w * s, h * s
        d.rectangle((X, Y, X + Wd - 1, Y + H - 1), outline=tuple(sp.get('borde', TINTA)), width=2 * s)
        if c.get('recuadro'):   # 'recuadro_pos': arriba (defecto) o abajo
            lineas, tw, th = caja_texto(d, c['recuadro'].replace('…', '...'), f, Wd * c.get('recuadro_ancho', 0.7))
            ry = Y + H - th - 18 * s if c.get('recuadro_pos') == 'abajo' else Y + 6 * s
            recuadro(d, X + 6 * s, ry, c['recuadro'], f, Wd * c.get('recuadro_ancho', 0.7), s)
        for g in c.get('globos', []):
            cola = (X + g['cola'][0] * Wd, Y + g['cola'][1] * H) if g.get('cola') else None
            globo(d, X + g['x'] * Wd, Y + g['y'] * H, g['txt'], f, Wd * g.get('ancho', 0.8), cola, s)
    pag.save(sp['_out'])
    print(sp['_out'], pag.size)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])

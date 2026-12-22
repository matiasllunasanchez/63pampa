# LAS CABINAS POR AVION -> EL JUEGO. Arma lo que horneo hornear_cabinas.py (sky, dagger, supere):
#
#   .venv-art/bin/python3 tools/blender/armar_cabinas.py
#
# . assets/planes/cabina_<avion>.png y sus capas (_palanca, _acelerador con 3 poses, _espejo_izq/_der)
# . src/data/cabina_anclas.js   donde va cada reloj, cada ventana y cada capa
import json, os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
OUT = os.environ.get('CABINAS_OUT', os.path.join(AQUI, 'out'))
PLANES = os.path.join(RAIZ, 'assets', 'planes')
ESC = 2
CABEZA = """// LAS CABINAS, UNA POR AVION — GENERADO por tools/blender/armar_cabinas.py, NO EDITAR A MANO.
// En pixeles de mundo (480x270). `anclas`: [x, y, radio] de cada reloj, [x0, y0, x1, y1] de cada ventana (ahi mete su placa
// render/hud.js `enPanel`) y [x, y] del colimador. `capas`: donde va el recorte de lo que se mueve (x, y, w, h) y cuanto mide
// cada cuadro de su hoja (fw x fh, `cols` columnas).
export const CABINAS = """
PIE = """;

/** Que cabina usa cada avion: las variantes del Skyhawk comparten la suya y el Mirage la del Dagger; el Neptune, que lleva radar
 *  propio, la del Super Etendard (la del Skyhawk no tiene donde ponerlo). */
export const cabinaDe = key => (key === 'dagger' || key === 'mirage' ? 'dagger' : key === 'supere' || key === 'neptune' ? 'supere' : 'sky');

// LA QUE ESTA PUESTA: los dos objetos son siempre los mismos y cambian por dentro (los leen render/cabina.js y render/hud.js).
export const CABINA_ANCLAS = { ...CABINAS.sky.anclas };
export const CABINA_CAPAS = { ...CABINAS.sky.capas };
export function ponerCabina(cual) {
  for (const [o, n] of [[CABINA_ANCLAS, CABINAS[cual].anclas], [CABINA_CAPAS, CABINAS[cual].capas]]) {
    for (const k in o) delete o[k];
    Object.assign(o, n);
  }
}
"""

def capa(v, nombres, destino):
    ims = [Image.open(os.path.join(OUT, 'av_' + v, n)).convert('RGBA') for n in nombres]
    caja = None
    for im in ims:
        b = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        if b: caja = b if not caja else (min(caja[0], b[0]), min(caja[1], b[1]), max(caja[2], b[2]), max(caja[3], b[3]))
    w, h = caja[2] - caja[0], caja[3] - caja[1]
    hoja = Image.new('RGBA', (w * len(ims), h), (0, 0, 0, 0))
    for i, im in enumerate(ims): hoja.paste(im.crop(caja), (i * w, 0))
    hoja.save(os.path.join(PLANES, destino))
    return dict(x=caja[0] / ESC, y=caja[1] / ESC, w=w / ESC, h=h / ESC, fw=w, fh=h, cols=len(ims))

if __name__ == '__main__':
    todo = {}
    for v in ('sky', 'dagger', 'supere'):
        Image.open(os.path.join(OUT, 'av_' + v, 'cabina.png')).save(os.path.join(PLANES, 'cabina_%s.png' % v))
        capas = {'palanca': capa(v, ['palanca_1_1.png'], 'cabina_%s_palanca.png' % v),   # (una sola pose: el juego la gira)
                 'acelerador': capa(v, ['acelerador_%d.png' % k for k in range(3)], 'cabina_%s_acelerador.png' % v)}
        for l in ('izq', 'der'): capas['espejo_' + l] = capa(v, ['espejo_%s.png' % l], 'cabina_%s_espejo_%s.png' % (v, l))
        with open(os.path.join(OUT, 'av_' + v, 'anclas.json')) as f: todo[v] = dict(anclas=json.load(f), capas=capas)
    filas = ',\n'.join('  %s: { anclas: %s,\n    capas: %s }' % (v, json.dumps(d['anclas']), json.dumps(d['capas'])) for v, d in todo.items())
    with open(os.path.join(RAIZ, 'src', 'data', 'cabina_anclas.js'), 'w') as f: f.write(CABEZA + '{\n' + filas + ',\n}' + PIE)
    print('ARMADO', ', '.join(todo))

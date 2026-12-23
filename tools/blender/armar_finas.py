# LAS HOJAS FINAS DE UPGRADE (22/12/2026): los barcos, el helicoptero, lo de tierra, la gente y los animales, al doble o al cuadruple de resolucion
# (assets/world/enemies/<hoja>_up.png; las lee src/render/elementos_nuevos.js). Las de siempre no se tocan.
#
#   .venv-art/bin/python3 tools/blender/armar_finas.py [hoja ...]      (sin hojas: todas; hornea y arma. ESCRIBE en assets/world/enemies/)
import os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
sys.path.insert(0, AQUI)
import armar_hoja as A
from hojas import HOJAS

BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender'
OUT = os.path.join(AQUI, 'out', 'finas')
FAUNA = 'ballena orca delfin tonina albatros pinguino caballo lobo_up elefante_up'.split()   # al doble; la oveja, al cuadruple
ESCALA = {'fragata_real': 12, 'helo_seaking': 2, **{k: 2 for k in FAUNA}}               # el resto, 4
# hoja del horno -> archivo (sin eso, <hoja>_up.png)
SALE = {'fragata_real': 'enemies/fragata', 'soldados_up': 'soldats/soldados', 'manpad_up': 'enemies/blowpipe', 'aa_up': 'enemies/rapier',
        'lobo_up': 'enemies/lobo', 'elefante_up': 'enemies/elefante', 'oveja_up': 'enemies/oveja'}
CON_LINEAS = {'pesquero', 'costero', 'lcu', 'helo_seaking'}    # el contorno de pixel de los aviones
HOJAS_FINAS = ['fragata_real'] + sorted(CON_LINEAS) + (
    'tent depot bldg radar aatruck casa_campo galpon_esquila puesto_campo turba corral landrover tractor muelle bote galpon_costa '
    'tambores tanque_comb faro casco_hundido postes postes_tel roca_baja roca_media roca_alta trinchera soldados_up manpad_up aa_up oveja_up').split() + FAUNA

def hornear(k):
    r = subprocess.run([BLENDER, '--background', '--factory-startup', '--python', 'hornear_hoja.py', '--', '--hoja', k,
                        '--escala', str(ESCALA.get(k, 4)), '--out', os.path.join(OUT, k)], cwd=AQUI, capture_output=True, text=True)
    return k, 'HORNEADO' in r.stdout

def armar(k):
    H, e = HOJAS[k], ESCALA.get(k, 4)
    fw, fh, cols, n = H['fw'] * e, H['fh'] * e, H['cols'], len(H['frames'])
    h = Image.new('RGBA', (fw * cols, fh * ((n + cols - 1) // cols)), (0, 0, 0, 0))
    for i in range(n):
        h.paste(Image.open(os.path.join(OUT, k, 'f_%d.png' % i)).convert('RGBA'), ((i % cols) * fw, (i // cols) * fh))
    A.FW, A.FH = fw, fh
    if k in CON_LINEAS: h = A.contorno(h, lineas=True)
    h.save(os.path.join(RAIZ, 'assets', 'world', SALE.get(k, 'enemies/' + k) + '_up.png'), optimize=True)

if __name__ == '__main__':
    pedidas = [a for a in sys.argv[1:] if a in HOJAS_FINAS] or HOJAS_FINAS
    with ThreadPoolExecutor(max_workers=5) as ex:
        for k, ok in ex.map(hornear, pedidas):
            if ok: armar(k)
            print(k, 'ok' if ok else 'FALLA')

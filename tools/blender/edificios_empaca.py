# Junta los giros de cada edificio en un archivo (arriba el color, abajo para donde mira) y escribe la tabla que va en render/edificios_nuevos.js.
#   python3 edificios_empaca.py <carpeta del horno> <carpeta de salida>
import sys, os, re, glob
from PIL import Image
S, D = sys.argv[1:3]
ESC = dict(bldg=8, casa_campo=6, resto_puesto=6, resto_casa=5, depot=7, tent=5, radar=5, tanque_comb=6, galpon_esquila=6, galpon_costa=6, puesto_campo=5, faro=7, muelle=7, corral=6, turba=5, tambores=5,
           resto_deposito=6, resto_carpa=4, resto_camion=5, resto_tanque=5, resto_esquila=5, resto_costa=5, resto_pcampo=4, resto_faro=6)      # pixeles por pixel de la hoja vieja: el tamaño que llega a tener en pantalla
P = {}
for f in glob.glob(S + '/*_c.png'): k, i, j = re.match(r'(.+)_(\d+)_(\d+)_c\.png', os.path.basename(f)).groups(); P.setdefault((k, int(i)), []).append(int(j))
for (k, i), G in sorted(P.items()):
    A = [[Image.open(f'{S}/{k}_{i}_{j}_{p}.png').convert('RGBA') for j in sorted(G)] for p in 'cn']; e = ESC[k]
    B = [a.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for a in A[0]]; x0, y0, x1, y1 = min(b[0] for b in B) // 8, min(b[1] for b in B) // 8, -(-max(b[2] for b in B) // 8), -(-max(b[3] for b in B) // 8)
    w, h = (x1 - x0) * e, (y1 - y0) * e; o = Image.new('RGBA', (w * len(G), h * 2), (0, 0, 0, 0))
    for p in (0, 1):
        for j in range(len(G)):
            im = A[p][j].crop((x0 * 8, y0 * 8, x1 * 8, y1 * 8))
            if p: im.putalpha(255)
            o.paste(im if e == 8 else im.resize((w, h), Image.NEAREST if p else Image.BOX), (j * w, p * h))
    f = k + (f'_{i}' if sum(q[0] == k for q in P) > 1 else ''); o.save(f'{D}/{f}.png', optimize=True); print(f"  {f}: ['../assets/world/enemies/edificios/{f}.png', {x0}, {y0}, {x1 - x0}, {y1 - y0}, {e}{'' if len(G) == 5 else ', ' + str(len(G))}],")

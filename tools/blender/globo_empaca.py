# Junta las cinco poses de cada globo en un archivo (arriba el color, abajo para donde mira) y escribe la tabla que va en render/edificios_nuevos.js.
#   python3 globo_empaca.py <carpeta del horno> <carpeta de salida>
import sys
from PIL import Image
S, D = sys.argv[1:3]; e = 7; N = ('cara_0', 'cara_1', 'cara_2', 'cara_3', 'liso')
A = [[[Image.open(f'{S}/globo_{n}_{j}_{p}.png').convert('RGBA') for j in range(5)] for p in 'cn'] for n in range(5)]
B = [a.getchannel('A').point(lambda v: 255 if v > 40 else 0).getbbox() for n in A for a in n[0]]
x0, y0, x1, y1 = min(b[0] for b in B) // 8, min(b[1] for b in B) // 8, -(-max(b[2] for b in B) // 8), -(-max(b[3] for b in B) // 8); w, h = (x1 - x0) * e, (y1 - y0) * e
for n, q in enumerate(N):
    o = Image.new('RGBA', (w * 5, h * 2), (0, 0, 0, 0))
    for p in (0, 1):
        for j in range(5):
            im = A[n][p][j].crop((x0 * 8, y0 * 8, x1 * 8, y1 * 8)); im = im.resize((w, h), Image.NEAREST if p else Image.BOX)
            if p: im.putalpha(255)
            o.paste(im, (j * w, p * h))
    o.save(f'{D}/{q}.png', optimize=True); print(f"  globo_{q}: ['../assets/world/enemies/globos/{q}.png', {x0}, {y0}, {x1 - x0}, {y1 - y0}, {e}],")

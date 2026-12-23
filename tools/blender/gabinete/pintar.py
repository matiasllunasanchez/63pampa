# EL GABINETE, EL DIBUJO (muestra): de los datos por pixel (geo.py) al pixel art. Paleta corta, planos de color, contorno oscuro.
import numpy as np, zlib, struct, sys
SIN = 'sin' in sys.argv; g = np.load('g0.npz' if SIN else 'g.npz'); L = None if SIN else np.load('letras.npz'); ID, M, N, Z, SO, AO, UV = (g[k] for k in ('id', 'mat', 'nor', 'dep', 'som', 'ao', 'uv')); LUZ = g['luz']
PZ = {n: i + 1 for i, n in enumerate(g['piezas'])}; MT = {n: i for i, n in enumerate(g['mats'])}
H, W = ID.shape; OX, OY = 120, 80; rng = np.random.default_rng(1982)
YY, XX = np.mgrid[0:H, 0:W]; SX = XX - OX; SY = YY - OY
hexa = lambda s: [tuple(int(c[i:i + 2], 16) for i in (0, 2, 4)) for c in s.split()]
R = {'nada': '050f19', 'vidrio': '000000', 'goma': '05050f 0c1520 16222f 233241', 'acero': '14202d 23374b 2d4155 3b5266 4b647a 66859b 8fb0c0',
 'banda': '05050f 0a111c 0f1923 19293a', 'filo': '2b2826 4a4845 6b675e 8f8a7c b8b19c', 'madera': '160c0d 231414 2d1919 3a211c 482a22 5a372a',
 'canto': '3c2416 5f3723 7d4b23 96602b b4793a d09a55', 'pared': '050f19', 'techo': '0a121c 121d2b 1a2a3b 23374b 2d465b', 'tablero': '05050f 0c1520 141f2b 1e2c3a 2a3c4e 375066',
 'chapa': '0f1822 141f2b 1e2c3a 2a3c4e 314659 375066 3e5a72 44657f 4c718c 58829d', 'rojo': '3c0a1e 5f0f23 8c1923 b9232a dc3c3c f58273', 'amarillo': '5a3714 8c5f19 bd8f28 e0b93c f7e07d',
 'verde': '0a3228 145a37 238c41 46b955 96e187', 'azul': '141e46 1e3c73 325fa5 4b87cd 91c3f0', 'metal': '0f1923 2d3741 55626e 8c9ba5 d7e1e6', 'base': '05050f 0f1923 1b2733 2d3a48 465a6b',
 'placa': '161618 232326 2f2f32 3d3c3d 545150', 'piel': '3a1e2c 5f3444 8a5a55 ad7a63 c79470 dcae88 eecdb0', 'puno': '141e23 28322d 414b37 565c44 72745a', 'manga': '141e23 283228 3c4632 515939 676d4c'}
R = {k: hexa(v) for k, v in R.items()}
NIV = np.zeros((H, W), int); COL = np.zeros((H, W, 3), np.uint8); DET = np.zeros((H, W), bool)      # nivel en la rampa, color, y lo dibujado a mano
es = lambda n: M == MT[n]
pza = lambda p: np.isin(ID, [i for n, i in PZ.items() if n.startswith(p)])
kd = np.clip((N * LUZ).sum(2), 0, 1); luz = .06 + .24 * AO + .54 * kd * SO
def ramp(mask, r, v):
    NIV[mask] = np.clip((v[mask] * len(R[r])).astype(int), 0, len(R[r]) - 1)
for m in R:
    if m in MT: ramp(es(m), m, luz)
# el resplandor del tubo en el marco de chapa: parejo por cara, y las esquinas brillan
q = es('acero'); nx, ny = N[..., 0], N[..., 1]
v = np.full((H, W), .5); v[ny > .3] = .62; v[ny < -.3] = .48; v[nx > .3] = .44; v[nx < -.3] = .52; esq = (abs(nx) > .22) & (abs(ny) > .22); v[esq] = .80; NIV[q] = (v[q] * 7).astype(int)
q = es('banda'); NIV[q] = 1
q = es('goma'); NIV[q] = np.where(ny[q] > .3, 3, np.where(ny[q] < -.3, 1, 2))
q = es('filo'); NIV[q] = np.where(ny[q] < -.2, 4, np.where(nx[q] < -.2, 3, np.where(ny[q] > .4, 1, 2)))
# la madera: oscura en los bordes, tibia cerca del marco
q = es('madera'); d = np.hypot((SX - 320) / 250, (SY - 150) / 165); d = d + np.repeat(rng.normal(0, .07, W // 2 + 1), 2)[:W][None, :]; base = np.where(d < 1.0, 3, 2); base[SY < 25] = 1; base[np.roll(np.roll(es('filo'), 4, 0), 3, 1) | np.roll(es('filo'), 5, 0)] = 1; NIV[q] = base[q]
q = es('canto'); ex = q & np.where(SX < 320, np.roll(~q, 4, 1) | np.roll(~q, 2, 1), np.roll(~q, -4, 1) | np.roll(~q, -2, 1)); NIV[q] = np.where(ex[q], 2, 3)
q = es('techo'); NIV[q] = np.clip(3 - (np.hypot((SX[q] - 320) / 260, (19 - SY[q]) / 60) * 2.2).astype(int), 0, 3); NIV[pza('viga')] = 1
# el tablero: la chapa del medio, con el reflejo del tubo en franjas
q = es('tablero'); u, w = UV[..., 0], UV[..., 1]; ch = q & (abs(u) < 140) & (w > 3)
NIV[q] = np.clip(3 - (w[q] / 60).astype(int), 1, 4)
b = 9.4 - (abs(u) / 60) ** 2 * 1.15 - w / 17; NIV[ch] = np.clip(b[ch].astype(int), 2, 9)
sm = q & (SO == 0); NIV[sm] = np.where(ch[sm], np.clip(NIV[sm] - 5, 0, 3), 1)
q = es('placa'); NIV[q] = np.where(N[..., 2][q] > .6, 2, np.where(ny[q] < -.5, 4, 1))
if not SIN: NIV[pza('palancaA_bola')] = np.clip(1.6 + 2.6 * kd + .8 * SO, 0, 5).astype(int)[pza('palancaA_bola')]
for m in R:
    if m in MT: q = es(m); COL[q] = np.array(R[m], np.uint8)[np.clip(NIV[q], 0, len(R[m]) - 1)]
COL[ch] = np.array(R['chapa'], np.uint8)[NIV[ch]]
# --- limpiar: ni un pixel suelto (dos pasadas, solo contra vecinos de la misma pieza)
def limpiar(n):
    global COL
    for _ in range(n):
        C = (COL.astype(int) * [65536, 256, 1]).sum(2); nb = [np.roll(C, s, a) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))]; ib = [np.roll(ID, s, a) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))]
        igual = sum((x == C).astype(int) for x in nb); solo = (igual <= 0)
        for x, y in zip(nb, ib):
            r = solo & (y == ID) & (x != C); COL[r] = np.stack([x[r] >> 16, x[r] >> 8 & 255, x[r] & 255], 1); solo &= ~r
limpiar(3)
def px(x, y, c, m=None):
    x, y = int(x) + OX, int(y) + OY
    if 0 <= x < W and 0 <= y < H and (m is None or m[y, x]): COL[y, x] = c; DET[y, x] = True
hx = lambda s: hexa(s)[0]
def nivel(x, y, mat, d):
    X, Y = int(x) + OX, int(y) + OY
    if 0 <= X < W and 0 <= Y < H and M[Y, X] == MT[mat] and ID[Y, X]: r = R[mat]; COL[Y, X] = r[max(0, min(len(r) - 1, NIV[Y, X] + d))]
# la veta: rayas a lo largo, con un quiebre cada tanto
for _ in range(480):
    x, y, l = rng.integers(48, 592), rng.integers(18, 292), rng.integers(6, 34); d = -1 if rng.random() < .72 else 1; k = (x - 320) / 246 * 20 / 271; f = float(x)
    for t in range(l):
        f += k; nivel(f, y + t, 'madera', d)
        if t == l // 2 and rng.random() < .5: f += rng.choice([-1, 1])
for s in (-1, 1):
    for _ in range(60):
        y, l, o = rng.integers(-80, 440), rng.integers(6, 26), rng.integers(1, 13); d = -1 if rng.random() < .7 else 1
        for t in range(l):
            r = np.where(es('canto')[np.clip(y + t + OY, 0, H - 1), (0 if s < 0 else W // 2):(W // 2 if s < 0 else W)])[0]
            if len(r) > o: nivel((r[o] if s < 0 else r[-1 - o] + W // 2) - OX, y + t, 'canto', d)
ca = es('canto'); bi = ca & ~np.roll(ca, -1, 1) & (SX < 320) | ca & ~np.roll(ca, 1, 1) & (SX > 320); COL[bi] = R['canto'][5]
# los parlantes
for cx in (186, 454):
    e = ((SX - cx) / 31) ** 2 + ((SY - 1) / 10.5) ** 2; q = pza('techo') & (e < 1); COL[q] = np.where((SY[q] % 3 == 0)[:, None], R['techo'][2], R['techo'][0]); COL[pza('techo') & (e >= 1) & (e < 1.16)] = hx('05050f')
# golpes en la chapa del marco: manchitas del nivel de al lado, en racimo
def racimo(cx, cy, n, mat, d, sx=7, sy=3):
    for _ in range(n):
        x, y = rng.normal(cx, sx), rng.normal(cy, sy); l = rng.integers(1, 4)
        for t in range(l): nivel(x + t, y, mat, d)
for a in ((190, 52, 14, -2), (460, 51, 16, 1), (147, 200, 10, -2), (496, 88, 12, 1), (498, 214, 14, -2), (205, 257, 16, -2), (330, 256, 8, 1), (468, 258, 12, -2)): racimo(a[0], a[1], a[2], 'acero', a[3], 6 if a[1] in (52, 51, 257, 256, 258) else 2, 2 if a[1] in (52, 51, 257, 256, 258) else 7)
for a in ((210, 41), (420, 41), (190, 268), (440, 268)): racimo(a[0], a[1], 9, 'banda', 1, 8, 1.5)
for a in ((170, 34), (400, 34), (200, 275), (460, 275), (124, 150), (517, 120)): racimo(a[0], a[1], 7, 'filo', -1, 5, 1)
def raya(pts, c, m=None):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0))) or 1
        for t in range(n + 1): px(round(x0 + (x1 - x0) * t / n), round(y0 + (y1 - y0) * t / n), c, m)
raya([(372, 297), (376, 303), (377, 307)], hx('86b3c6'), ch); raya([(385, 345), (391, 357)], hx('86b3c6'), ch); raya([(548, 344), (566, 338), (580, 337)], hx('375066'), es('tablero')); raya([(540, 300), (552, 304), (560, 311)], hx('375066'), es('tablero'))
# --- las calcomanias: papel roto, con su sombra y algo impreso
def dentro(pts):
    r = np.zeros((H, W), bool)
    for (x0, y0), (x1, y1) in zip(pts, pts[1:] + pts[:1]):
        c = (y0 > SY + .5) != (y1 > SY + .5)
        with np.errstate(all='ignore'): r ^= c & (SX + .5 < (x1 - x0) * (SY + .5 - y0) / ((y1 - y0) or 1e-9) + x0)
    return r
def papel(pts, claro, medio, tinta, dib):
    c = -8 if pts[0][0] < 320 else 9; pts = [(x + c, y) for x, y in pts]; dib = [[(x + c, y) for x, y in p] for p in dib]
    m = dentro(pts) & es('madera'); s = np.roll(np.roll(m, 1, 0), 1, 1) & es('madera') & ~m; COL[s] = R['madera'][0]; COL[m] = claro
    COL[m & (~np.roll(m, -1, 0) | ~np.roll(m, -1, 1))] = medio
    for p in dib: raya(p, tinta, m)

raya([(98, 141), (92, 150), (86, 158)], R['madera'][5], es('madera')); raya([(541, 158), (548, 167), (553, 176)], R['madera'][5], es('madera'))
import os; exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'stickers.py')).read())
# --- la placa: tornillos, cartel, luz y ranura
pl = pza('placa')
def rect(x0, y0, x1, y1, c): 
    m = (SX >= x0) & (SX < x1) & (SY >= y0) & (SY < y1) & pl; COL[m] = c; DET[m] = True
ING = 'en' in sys.argv
if not SIN:
    rect(287, 294, 353, 295, R['placa'][3]); rect(287, 294, 288, 350, R['placa'][3])
    for x, y in ((288, 296), (349, 296), (287, 346), (350, 346)): rect(x, y, x + 3, y + 3, R['placa'][4]); px(x + 1, y + 1, R['placa'][0])
    rect(291, 297, 349, 323, hx('160c0d')); rect(292, 298, 348, 322, hx('3c1e12')); rect(292, 298, 348, 299, hx('542a14'))
    def texto(t, cx, y):
        a = L[t]; x0 = cx - a.shape[1] // 2
        for j in range(a.shape[0]):
            for i in range(a.shape[1]):
                if a[j, i]: px(x0 + i, y + j, hx('ffc85a') if j < 4 else hx('f0a03c'))
    texto('INSERT' if ING else 'INSERTA', 320, 299); texto('COIN' if ING else 'FICHA', 320, 311)
    e = ((SX + .5 - 320) / 14) ** 2 + ((SY + .5 - 329) / 5.2) ** 2
    for lim, c in ((1.35, '4a2412'), (1.0, '8c4a19'), (.68, 'dc821e'), (.42, 'ffb43c'), (.16, 'ffe696')): m = pl & (e < lim); COL[m] = hx(c)
    rect(306, 336, 334, 350, hx('161618')); rect(307, 337, 333, 349, hx('3a3532')); rect(317, 338, 321, 348, hx('000000')); rect(321, 344, 329, 348, hx('000000')); rect(316, 338, 317, 348, hx('8c5a32')); rect(317, 348, 329, 349, hx('8c5a32'))
# --- la tela: canales del puño y manchas de la manga
for nm, ej in (('punoA', (.70, .72)), ('punoB', (.81, -.58))):
    q = pza(nm); t = (SX * ej[0] + SY * ej[1]); r = q & ((t.astype(int) % 6) == 0); COL[r] = R['puno'][0]
    r2 = q & ((t.astype(int) % 6) == 1) & (NIV >= 2); COL[r2] = np.array(R['puno'], np.uint8)[np.clip(NIV[r2] + 1, 0, 4)]
ru = rng.random((H // 5 + 2, W // 7 + 2)); man = pza('manga')
def suave(a, sy, sx):
    y, x = YY / sy, XX / sx; j, i = y.astype(int), x.astype(int); fy, fx = y - j, x - i
    return (a[j, i] * (1 - fx) + a[j, i + 1] * fx) * (1 - fy) + (a[j + 1, i] * (1 - fx) + a[j + 1, i + 1] * fx) * fy
n1 = suave(ru, 5, 7); q = man & (n1 > .62); COL[q] = np.array(hexa('141e19 1e281e 28321f 323c28 3c4632'), np.uint8)[np.clip(NIV[q], 0, 4)]
ru = rng.random((H // 6 + 2, W // 9 + 2)); n2 = suave(ru, 6, 9); q = man & (n2 > .70) & (n1 <= .62); COL[q] = np.array(hexa('231e19 37301f 504128 6b5735 836c44'), np.uint8)[np.clip(NIV[q], 0, 4)]
limpiar(1)
# --- el contorno: donde cambia la pieza, oscuro del lado de atras; y luz fria en el borde de arriba de las manos
FAM = np.zeros((H, W), int); fam = {}
for n, i in PZ.items():
    k = n
    if n.endswith('_dorso'): k = n.split('_')[0]
    fam[n] = i; FAM[ID == i] = {'goma': 900, 'acero': 901}.get(n, i)
NO = {'fondo', 'dentro_izq', 'dentro_der', 'vidrio', 'goma', 'techo'}
no = np.isin(ID, [PZ[n] for n in NO if n in PZ]); OUT = np.zeros((H, W), bool)
mano = es('piel'); do = np.isin(ID, [PZ.get('manoA_dorso', -9), PZ.get('manoB_dorso', -9)]); MA = np.where(pza('manoA'), 1, np.where(pza('manoB'), 2, 0))
for a, s in ((0, 1), (0, -1), (1, 1), (1, -1)):
    f2, z2, n2, m2 = (np.roll(q, s, a) for q in (FAM, Z, no, mano)); dz = Z - z2
    OUT |= (f2 != FAM) & (Z > z2) & ~n2 & ~(mano & m2 & ((dz < .9) | do | np.roll(do, s, a)) & (np.roll(MA, s, a) == MA))
OUT &= ~(es('acero') & sum(np.roll(es('banda'), s, a).astype(int) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))).astype(bool))
OUT |= es('banda') & sum(np.roll(es('acero'), s, a).astype(int) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))).astype(bool)
OUT[0] = OUT[-1] = False; OUT[:, 0] = OUT[:, -1] = False
borde = OUT & ~DET
sk = borde & mano & sum(np.roll(mano, s, a).astype(int) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))) .astype(bool) & mano
COL[borde] = hx('05050f'); COL[sk] = hx('3a1e2c')
arr = np.roll(borde & ~mano, 1, 0) & (es('piel')) & ~borde; COL[arr] = hx('d7d2d2')
# lo que se dibuja a mano: las uñas y los pliegues
S = {'o': hx('3a1e2c'), 's': hx('8a5a55'), 'm': hx('ad7a63'), 'u': hx('e6bfa6'), 'U': hx('f5dcc8')}
def dibujo(x, y, filas):
    for j, f in enumerate(filas):
        for i, c in enumerate(f):
            if c in S: px(x + i, y + j, S[c], mano & ~borde)
dibujo(133, 281, ['..mmm.', '.mUUu.', 'mUuu..', 'muu...'])
dibujo(195, 328, ['.mmmm.', 'mUUuum', 'Uuuus.', '.sss..'])
dibujo(204, 301, ['.mm.', 'mUUs', 'muus', '.ss.'])
dibujo(217, 298, ['..s', '.s.', '.s.']); dibujo(222, 299, ['.m', 'm.', 'm.'])
dibujo(235, 295, ['.ss.', 's..s']); dibujo(236, 299, ['.mm']); dibujo(250, 299, ['.ss.', 's..s']); dibujo(251, 303, ['.mm']); dibujo(266, 310, ['ss.', '..s'])
dibujo(231, 319, ['.mmm.', 'm...m']); dibujo(246, 316, ['.mm.', 'm..m']); dibujo(259, 319, ['.mm.', 'm..m'])
dibujo(247, 324, ['m...', 'm...', '.m..', '.m..', '..m.', '..m.', '...m']); dibujo(239, 327, ['m....', '.m...', '.m...', '..m..', '..m..', '...m.'])
dibujo(94, 311, ['....m', '..mm.', 'mm...']); dibujo(97, 315, ['..m', 'mm.']); dibujo(121, 295, ['.m', 'm.', 'm.']); dibujo(104, 270, ['..mm', '.m..', 'm...'])
for m in ('puno', 'manga'): a2 = np.roll(borde, 1, 0) & es(m) & ~borde; COL[a2] = R[m][4]
def png(n, a):
    h, w = a.shape[:2]; d = b''.join(b'\0' + a[y].tobytes() for y in range(h)); ch = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b))
    open(n, 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(d, 9)) + ch(b'IEND', b''))
s = ('_sin' if SIN else '_con') + ('_en' if ING else ''); png('gab%s.png' % s, COL); png('gab_640%s.png' % s, COL[OY:OY + 360, OX:OX + 640])
print('colores', len(np.unique(COL.reshape(-1, 3), axis=0)))

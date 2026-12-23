# LOS STICKERS: arte del juego (logo, aviones, estampitas, escudos) girado, achicado a la grilla y pasado a pocos colores
import csv
MED = {n: (int(w), int(h)) for n, w, h in csv.reader(open('st/lista.csv'))}
def arte(n, ancho, giro=0, aplasta=1.0, colores=12):
    w, h = MED[n]; a = np.frombuffer(open('st/%s.rgba' % n, 'rb').read(), np.uint8).reshape(h, w, 4).astype(float)
    ys, xs = np.nonzero(a[..., 3] > 40); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = a.shape[:2]
    e = w / ancho; c, s = np.cos(np.radians(giro)), np.sin(np.radians(giro)); hw, hh = ancho / 2, h / e / 2
    W2 = int(np.ceil(abs(hw * c) + abs(hh * s))) + 1; H2 = int(np.ceil((abs(hw * s) + abs(hh * c)) * aplasta)) + 1; K = 5
    y, x = (np.mgrid[0:2 * H2 * K, 0:2 * W2 * K] + .5) / K; x -= W2; y = (y - H2) / aplasta
    u, v = (x * c + y * s) * e + w / 2, (-x * s + y * c) * e + h / 2; ok = (u >= 0) & (u < w) & (v >= 0) & (v < h)
    q = np.zeros(u.shape + (4,)); q[ok] = a[v[ok].astype(int), u[ok].astype(int)]; al = q[..., 3:] / 255; q[..., :3] *= al; q[..., 3:] = al
    q = q.reshape(2 * H2, K, 2 * W2, K, 4).mean((1, 3)); m = q[..., 3] > .5; rgb = q[..., :3] / np.maximum(q[..., 3:], 1e-6)
    p = rgb[m]; cen = p[np.linspace(0, len(p) - 1, colores).astype(int)][np.argsort(p[np.linspace(0, len(p) - 1, colores).astype(int)].sum(1))].copy()
    o = np.argsort(p.sum(1)); cen = p[o[np.linspace(0, len(p) - 1, colores).astype(int)]].copy()
    for _ in range(14):
        k = ((p[:, None] - cen[None]) ** 2).sum(2).argmin(1)
        for i in range(colores):
            if (k == i).any(): cen[i] = p[k == i].mean(0)
    rgb[m] = cen[k]; return rgb, m
TONO = np.array([.80, .82, .86])
def dil(m): return m | np.roll(m, 1, 0) | np.roll(m, -1, 0) | np.roll(m, 1, 1) | np.roll(m, -1, 1)
def pegar(rgb, m, cx, cy, borde='c4c8c4', sobre=('madera',), luz=1.0, sombra=True):
    h, w = m.shape; A_ = np.zeros((H, W), bool); C = np.zeros((H, W, 3)); y0, x0 = int(cy + OY - h // 2), int(cx + OX - w // 2)
    A_[y0:y0 + h, x0:x0 + w] = m; C[y0:y0 + h, x0:x0 + w] = rgb; ok = np.isin(M, [MT[s] for s in sobre])
    todo = dil(A_) if borde else A_
    if sombra: s = (np.roll(np.roll(todo, 1, 0), 1, 1) | np.roll(todo, 1, 0)) & ok & ~todo; COL[s] = (COL[s] * .45).astype(np.uint8)
    if borde: b = todo & ok & ~A_; COL[b] = (np.array(hx(borde)) * TONO * luz).astype(np.uint8)
    q = A_ & ok; COL[q] = np.clip(C[q] * TONO * luz, 0, 255).astype(np.uint8)
def estampita(n, cx, cy, lado, giro, luz=1.0, zoom=1.0):
    """el dibujo en su marco de papel, con el borde dentado de las estampillas"""
    rgb, m = arte(n, lado, giro, 1, 16); L_ = lado / 2 + 3; h, w = m.shape; h2, w2 = h + 8, w + 8
    y, x = np.mgrid[0:h2, 0:w2] + .5; x -= w2 / 2; y -= h2 / 2; c, s = np.cos(np.radians(giro)), np.sin(np.radians(giro)); u, v = x * c + y * s, -x * s + y * c
    al = L_ * MED[n][1] / MED[n][0]; pap = (abs(u) <= L_) & (abs(v) <= al)
    die = ((abs(u) > L_ - 1) & ((np.floor(v + 100) % 4) < 1.6)) | ((abs(v) > al - 1) & ((np.floor(u + 100) % 4) < 1.6)); pap &= ~die
    R_ = np.zeros((h2, w2, 3)); R_[:] = hx('d2cbb4'); R_[4:4 + h, 4:4 + w][m] = rgb[m]; bo = pap & ~np.pad(m, 4) & np.pad(dil(m), 4); R_[bo] = hx('8a8470')
    pegar(R_, pap, cx, cy, None, luz=luz)
SOL = ('....r....', '.rr.r.rr.', '.rrooorr.', '..oOOOo..', 'rroOOOorr', '..oOOOo..', '.rrooorr.', '.rr.r.rr.', '....r....')
def bandera(cx, cy, w=45, h=27):
    """celeste, blanca y celeste con el Sol de Mayo; apenas ondeada, y con la sombra de sus pliegues"""
    C = np.zeros((h + 8, w, 3)); m = np.zeros((h + 8, w), bool)
    for x in range(w):
        o = 4 if 17 <= x <= 27 else 4 + int(round(1.4 * np.sin((x - w / 2) / w * 2 * np.pi)))
        s = .88 if 9 < x < 15 or 32 < x < 38 else 1.0
        for y in range(h): C[o + y, x] = np.array(hx('74acdf') if y // 9 != 1 else hx('f4f6f6')) * s; m[o + y, x] = True
    for j, f in enumerate(SOL):
        for i, c in enumerate(f):
            if c != '.': C[4 + 9 + j, w // 2 - 4 + i] = hx({'r': 'f0b429', 'o': 'd98f18', 'O': 'ffd050'}[c])
    pegar(C, m, cx, cy, 'e4e8e6', luz=1.12)
def islas(cx, cy, ancho=47):
    """las Malvinas (assets/ui/malvinas.webp) en celeste liso, troqueladas en blanco: a este tamaño manda la silueta"""
    rgb, m = arte('malvinas', ancho, 0, 1, 2); n = sum(np.roll(m, s, a).astype(int) for a, s in ((0, 1), (0, -1), (1, 1), (1, -1))); m &= n > 0
    rgb[:] = hx('6fb0e6'); rgb[m & ~np.roll(m, -1, 0) & np.roll(m, 1, 0) & np.roll(m, 2, 0)] = hx('4a86c0'); pegar(rgb, m, cx, cy, 'eef2f0', luz=1.12)
# --- madera izquierda, de arriba para abajo
pegar(*arte('faa', 42, -4), 97, 44, 'b9bdb8')
estampita('e_rasante', 99, 84, 32, 5)
pegar(*arte('a4', 45, -7), 96, 128, luz=1.32)
bandera(95, 180)
pegar(*arte('dagger', 44, 6), 95, 226, luz=1.32)
pegar(*arte('fenix', 17, 6), 84, 262, 'c4c8c4')
q = (SX > 72) & (SX < 97) & (SY > 246) & (SY < 257) & es('madera') & (COL[..., 0].astype(int) > COL[..., 2].astype(int) * 2 + 20) & (COL.max(2) > 66); COL[q] = hx('b9691e')   # (el rotulo del escudo, liso: a este tamaño no se lee)
# --- madera derecha
pegar(*arte('armada', 27, 0), 543, 46, 'b9bdb8')
pegar(*arte('sue', 44, 7), 543, 86, luz=1.32)
estampita('e_mapa', 544, 129, 32, -6)
islas(543, 186)
pegar(*arte('pinguino', 20, -5), 543, 268)
pegar(*arte('pucara', 46, -3), 545, 236, luz=1.32)
# --- el tablero: el logo grande y los que se fueron pegando
# (a este tamaño el logo achicado no se lee: las letras van dibujadas a mano, con la forma ancha del original; las islas si salen de el)
LET = {'R': '######. ####### ##...## ##...## ######. ##.##.. ##..##. ##...##', 'A': '..###.. .#####. .##.##. ##...## ##...## ####### ##...## ##...##', 'S': '.###### ####### ##..... ######. .###### .....## ####### ######.',
       'N': '##...## ###..## ####.## ####### ##.#### ##..### ##...## ##...##', 'T': '####### ####### ..###.. ..###.. ..###.. ..###.. ..###.. ..###..', 'E': '####### ####### ##..... ######. ######. ##..... ####### #######'}
def logo(cx, cy):
    w, h = 63, 23; C = np.zeros((h, w, 3)); C[:] = hx('14100e'); m = np.ones((h, w), bool)
    for y, x in ((0, 0), (0, w - 1), (h - 1, 0), (h - 1, w - 1)): m[y, x] = False
    A_, B_ = hx('ffc441'), hx('e09a28')
    for k, l in enumerate('RASANTE'):
        for j, f in enumerate(LET[l].split()):
            for i, c in enumerate(f):
                if c == '#': C[3 + j, 4 + k * 8 + i] = A_ if j < 5 else B_
    C[16, 4:23] = B_
    for k in range(3):
        for j, f in enumerate(('..#..', '#####', '.###.', '.#.#.')):
            for i, c in enumerate(f):
                if c == '#': C[14 + j, 25 + k * 6 + i] = A_
    for j, f in enumerate(('...##.....###..', '.#####.#.#####.', '####.#..######.', '.###...##.###..', '..#.....#..#...')):
        for i, c in enumerate(f):
            if c == '#': C[14 + j, 44 + i] = A_
    pegar(C, m, cx, cy, 'c4c8c4', ('tablero',), 1.1)
# EL LOGO ACOSTADO EN LA MESA: se dibuja en las medidas del tablero (u a la derecha, v hacia el jugador) y se mira con la misma camara que
# lo demas (geo.py), asi se achata y se abre hacia adelante igual que los botones
_th = np.radians(21); _k0 = (700 - 50) / 700; _T0 = np.array([320., 130 + (290 - 130) * _k0, 50.]); _TV = np.array([0, np.sin(_th), np.cos(_th)]); _TW = np.array([0, -np.cos(_th), np.sin(_th)]); _CAM = np.array([320., 130., 700.])
def tablero(sx, sy):
    d = np.stack([sx - 320., sy - 130., np.full(sx.shape, -700.)], -1); k = ((_T0 - _CAM) @ _TW) / (d @ _TW); q = _CAM + d * k[..., None] - _T0
    return q[..., 0], q @ _TV
def logo_mesa(cx, cy, ancho, alarga):
    """`ancho` del logo en unidades del tablero; `alarga` lo estira hacia el jugador, como las letras pintadas en el asfalto"""
    w, h = MED['logo']; a = np.frombuffer(open('st/logo.rgba', 'rb').read(), np.uint8).reshape(h, w, 4)[..., 3] / 255.
    ys, xs = np.nonzero(a > .2); a = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; h, w = a.shape
    e = w / ancho; al = h / e * alarga; K = 6; uc, vc = tablero(np.array([float(cx)]), np.array([float(cy)])); mx, my = 6, 5 * alarga
    sy, sx = np.mgrid[0:H * K, 150 * K:560 * K] ; sx = (sx + .5) / K - OX; sy = (sy + .5) / K - OY; ok = sy > 289
    u, v = tablero(sx, sy); u = u - uc; v = v - vc
    x, y = (u + ancho / 2) * e, (v + al / 2) * e / alarga; q = ok & (x >= 0) & (x < w) & (y >= 0) & (y < h); t_ = np.zeros(u.shape); t_[q] = a[y[q].astype(int), x[q].astype(int)]
    hu, hv, r = ancho / 2 + mx, al / 2 + my, 7.; du, dv = np.maximum(abs(u) - hu + r, 0), np.maximum(abs(v) - hv + r, 0); p = ok & (np.hypot(du, dv) < r)
    f = lambda z: z.reshape(H, K, -1, K).mean((1, 3)); full = lambda z: np.pad(z, ((0, 0), (150, W - 560)))
    T_, P_ = full(f(t_)) > .46, full(f(p.astype(float))) > .5; t_ok = es('tablero'); P_ &= t_ok; T_ &= P_
    bo = P_ & ~(np.roll(P_, 1, 0) & np.roll(P_, -1, 0) & np.roll(P_, 1, 1) & np.roll(P_, -1, 1))
    # la linea de abajo del logo es mas fina que un pixel: va entera en el renglon donde mas pesa
    ab = full(f(np.where(q & (y > h * .72) & (x < w * .56), t_, 0.))); ren = ab.sum(1).argmax(); xs_ = np.nonzero(ab[ren] > .12)[0]
    if len(xs_): T_[ren, xs_.min():xs_.max() + 1] = True
    # la luz de la mesa le pega tambien a la calcomania: el negro toma el reflejo del tubo, en las mismas franjas
    n = np.clip(NIV, 2, 9)[..., None] / 9.; base = hx('100d0c') + (np.array(hx('4c5f70')) - hx('100d0c')) * np.clip(n - .3, 0, 1) * .62
    COL[P_] = base[P_].astype(np.uint8); COL[bo] = (np.array(hx('8d979c')) * (.62 + .5 * n))[bo].clip(0, 255).astype(np.uint8)
    C1, C2 = hx('ffc441'), hx('e09a2c'); COL[T_] = np.where((full(f(np.where(q, y / h, 1.))) < .50)[..., None], np.array(C1) * .97, np.array(C2) * 1.0)[T_].astype(np.uint8)
    s = np.roll(P_, 1, 0) & t_ok & ~P_; COL[s] = (COL[s] * .5).astype(np.uint8)
    yy, xx = np.nonzero(P_); print('logo x', xx.min() - OX, xx.max() - OX, 'y', yy.min() - OY, yy.max() - OY)
if SIN: logo_mesa(320, 321, 102, 1.40)
else: logo(250, 329)

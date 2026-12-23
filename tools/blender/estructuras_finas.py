# LAS DEMAS ESTRUCTURAS DE LAS ISLAS, FINAS (23/12/2026): deposito, carpa, radar, tanque, galpones, puesto de campo, faro, muelle, corrales, turba, tambores
# y el resto de cada una. Mismo horno, mismos materiales y misma salida que edificios_finos.py (leer ese encabezado). Los cuerpos miden lo mismo que en
# modelos_tierra.py / modelos_campo.py / modelos_costa.py, que son los que fijan el choque; lo verificado de cada cosa esta escrito alla.
#
#   SALIDA=<carpeta> [HOJAS=depot,tent] [TIPO=0,1] Blender -b --python-exit-code 1 -P estructuras_finas.py
import importlib.util, math, os
from mathutils import Matrix, Vector
import bpy
s = importlib.util.spec_from_file_location('edificios_finos', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'edificios_finos.py')); E = importlib.util.module_from_spec(s); s.loader.exec_module(E)
mat, caras, caja, palo, tacho, bolsas, cuerpo, ventana, puerta, media_agua, cristal, R = E.mat, E.caras, E.caja, E.palo, E.tacho, E.bolsas, E.cuerpo, E.ventana, E.puerta, E.media_agua, E.cristal, E.R
dos = lambda f: [f, f[::-1]]
def tambor(x, y, c, z=0, r=.28, h=.8):
    m = mat('tb' + c, c, 'liso', .35, .4, 90); tacho(x, y, z, r, h, m); [tacho(x, y, z + h * k, r + .012, .03, m) for k in (.30, .63, .96)]
def acostado(x, y, z, c, a=0., r=.28, h=.8):
    m = mat('tb' + c, c, 'liso', .35, .4, 90); d = Vector((math.cos(a), math.sin(a), 0)) * h / 2; p = Vector((x, y, z)); palo(p - d, p + d, r, m, 14); palo(p + d, p - d, r, m, 14); [palo(p + d * k, p + d * (k + .06), r + .012, m, 14) for k in (-.4, .34)]
def cajon(x, y, z, w, h, c='#7d7148'): m = mat('cj' + c, c, 'tablas', paso=.11, mugre=.4); caja(x - w / 2, x + w / 2, y - w * .4, y + w * .4, z, z + h, m); [caja(x + s * w * .36 - .03, x + s * w * .36 + .03, y - w * .4 - .02, y + w * .4 + .02, z, z + h + .01, mat('cjl', '#5b5236', mugre=.2)) for s in (-1, 1)]
def manto(f, nu, nv, m, falta=0.):
    fs = []
    for i in range(nu):
        for j in range(nv):
            if falta and R.random() < falta: continue
            fs += dos([f(i / nu, j / nv), f((i + 1) / nu, j / nv), f((i + 1) / nu, (j + 1) / nv), f(i / nu, (j + 1) / nv)])
    return caras('manto', fs, m)
def chapas(n, x0, x1, y0, y1, m, z=(.1, .35), t=1.):     # chapas arrancadas, torcidas, por el piso
    for i in range(n):
        w, l = R.uniform(.5, .9) * t, R.uniform(.8, 1.5) * t; q = Matrix.Translation((R.uniform(x0, x1), R.uniform(y0, y1), R.uniform(*z))) @ Matrix.Rotation(R.uniform(0, 6), 4, 'Z') @ Matrix.Rotation(R.uniform(-.5, .5), 4, 'X') @ Matrix.Rotation(R.uniform(-.4, .4), 4, 'Y')
        manto(lambda u, v: q @ Vector((w * (u - .5), l * (v - .5), .10 * math.sin(u * 4.5 + v * 3))), 3, 3, m)
def escombro(n, a, b, ms):
    for i in range(n):
        r, g, q = R.random() ** .6, R.uniform(0, 6.28), R.uniform(.05, .14); o = caja(-q, q, -q * .5, q * .5, 0, q * .7, ms[i % len(ms)]); o.location = (math.cos(g) * r * a, math.sin(g) * r * b, 0); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3))
def torno(perfil, m, x=0, y=0, seg=32, a0=0., a1=2 * math.pi, dentro=False):
    fs, uv, rm, v = [], [], max(p[0] for p in perfil), 0     # (el dibujo sigue de largo alrededor: si no, cada gajo repite la misma mancha)
    for (r0, z0), (r1, z1) in zip(perfil, perfil[1:]):
        v0, v = v, v + math.hypot(r1 - r0, z1 - z0)
        for i in range(seg):
            a, b = a0 + (a1 - a0) * i / seg, a0 + (a1 - a0) * (i + 1) / seg; f = [(x + r0 * math.cos(a), y + r0 * math.sin(a), z0), (x + r0 * math.cos(b), y + r0 * math.sin(b), z0), (x + r1 * math.cos(b), y + r1 * math.sin(b), z1), (x + r1 * math.cos(a), y + r1 * math.sin(a), z1)]; fs.append(f); q = [(a * rm, v0), (b * rm, v0), (b * rm, v), (a * rm, v)]; uv.append(q)
            if dentro: fs.append(f[::-1]); uv.append(q[::-1])
    return caras('torno', fs, m, uv=uv)
def quemados(): return mat('carbon', '#1d1916', 'tablas', mugre=0, paso=.13), mat('ceniza', '#3a352f', mugre=0), mat('chq', '#4a3a30', 'chapa', 1.1, .3, 90)

# ---------------- EL DEPOSITO: galpon Nissen (R 1.7, largo 4.6, zocalo .30) ----------------
R0, LN, BN = 1.7, 4.6, .30
def arco(y, k, r=R0): a = math.pi * k; return Vector((-r * math.cos(a), y, BN + r * math.sin(a)))
def deposito(_):
    K = E.M(); cha = mat('d_chapa', '#9c9679', 'chapa', .45, .7, 90); fre = mat('d_frente', '#89825f', 'tablas', 0, .7, paso=.16); y0, y1 = -LN / 2, LN / 2; N = 22
    fs = [];  L_ = []
    for i in range(N): fs.append([arco(y0, i / N), arco(y0, (i + 1) / N), arco(y1, (i + 1) / N), arco(y1, i / N)])
    fs = [f[::-1] for f in fs]; caras('boveda', fs, cha); [caras('pie', dos([(s * R0, y0, 0), (s * R0, y1, 0), (s * R0, y1, BN), (s * R0, y0, BN)]), cha) for s in (-1, 1)]
    yf = y0 + .10; caras('frente', dos([(-R0, yf, 0), (R0, yf, 0)] + [arco(yf, 1 - i / N) for i in range(N + 1)]), fre)
    for k, (yy, r) in enumerate(((y0, R0 + .03), (y0 + 1.5, R0 + .02), (y0 + 3.05, R0 + .02))):     # los arcos de fierro de afuera
        for i in range(N): palo(arco(yy, i / N, r), arco(yy, (i + 1) / N, r), .035 if k == 0 else .022, K['canaleta'], 5)
    mp = mat('d_porton', '#4d5640', 'tablas', 0, .6, paso=.15); caja(-.72, .72, yf - .03, yf, 0, 1.34, K['oscuro'])
    caja(-.70, -.02, yf - .08, yf - .03, .04, 1.28, mp); caja(.10, .30, yf - .55, yf - .03, .04, 1.28, mp)      # una hoja cerrada y la otra abierta
    for z in (.30, 1.02): caja(-.70, -.02, yf - .10, yf - .08, z - .04, z + .04, K['fierro'])
    caja(-.80, .80, yf - .07, yf, 1.30, 1.40, K['madera']); [caja(s * .76 - .04, s * .76 + .04, yf - .07, yf, 0, 1.32, K['madera']) for s in (-1, 1)]
    for x in (-1.12, 1.12): ventana(K, x, 1.02, yf, .34, .36, nv=(2, 1))
    caja(-.18, .18, yf - .04, yf, 1.56, 1.74, K['oscuro']); [caja(-.20, .20, yf - .06, yf, 1.56 + i * .055, 1.58 + i * .055, K['canaleta']) for i in range(4)]
    palo((.75, .6, 1.6), (.75, .6, 2.45), .06, K['fierro'], 8); tacho(.75, .6, 2.42, .10, .05, K['fierro'], 10)
    for x, y, c in ((-2.15, -1.1, '#5c643f'), (-2.6, -.6, '#666c48'), (-2.1, -.35, '#5b6638'), (-2.55, .1, '#5e4334')): tambor(x, y, c)
    cajon(2.25, -1.25, 0, .8, .62); cajon(2.2, -1.2, .62, .6, .42, '#8b7d52'); cajon(2.35, -.4, 0, .7, .5, '#6b6a44'); bolsas([(-1.95, y0 - .35), (-.95, y0 - .5)], 3, K['saco']); bolsas([(.95, y0 - .5), (1.95, y0 - .35)], 3, K['saco'])
def resto_depot(_):
    K = E.M(); car, cen, chq = quemados(); y0, y1 = -LN / 2, LN / 2; N = 18; cha = mat('d_chapa2', '#7e7a60', 'chapa', 1.1, .8, 90)
    caras('piso', [((-R0, y0, .05), (R0, y0, .05), (R0, y1, .05), (-R0, y1, .05))], cen)
    for j in range(6):                 # las costillas, algunas vencidas
        y = y0 + LN * j / 5; b = R.uniform(.55, 1.) if j not in (0, 4) else 1.; tope = N if j % 2 == 0 else int(N * R.uniform(.45, .7))
        for i in range(tope):
            p, q = arco(y, i / N), arco(y, (i + 1) / N); p.z = BN + (p.z - BN) * b; q.z = BN + (q.z - BN) * b; palo(p, q, .04, car, 5)
    for j in range(5):                 # las chapas que quedaron, cerca del piso
        for i in range(N):
            k = min(i, N - 1 - i); 
            if R.random() < .12 + k * .17: continue
            a, b = y0 + LN * j / 5, y0 + LN * (j + 1) / 5; z = R.uniform(-.05, .05); caras('ch', dos([arco(a, i / N) + Vector((z, 0, z)), arco(a, (i + 1) / N), arco(b, (i + 1) / N), arco(b, i / N) + Vector((0, 0, z))]), cha if R.random() < .55 else chq)
    chapas(5, -2.2, 2.2, -2.6, .5, cha); escombro(40, 2.4, 2.4, (car, cen, chq)); acostado(-2.3, -1.0, .27, '#4a3226', .4); acostado(1.7, -2.3, .27, '#3b2a20', 1.2); tambor(-2.6, .1, '#4a3226'); cajon(2.3, -1.2, 0, .7, .3, '#2c2620')

# ---------------- LA CARPA (medio ancho 1.15, pared .30, cumbrera 1.30, largo 3.2) ----------------
def carpa(_):
    K = E.M(); lona = mat('lona', '#aaa47a', 'lona', 0, .8); den = mat('lonad', '#4b4a32', 'lona', 0, .3); A, P, C, L = 1.15, .30, 1.30, 3.2
    sag = lambda v: .10 * math.sin(math.pi * v)
    def pano(s): return lambda u, v: Vector((s * A * (1 - u) * (1 - .05 * math.sin(math.pi * u) * (1 + math.sin(v * 19) * .5)), -L / 2 + L * v, P + (C - P - sag(v)) * u - .07 * math.sin(math.pi * u) * abs(math.sin(math.pi * 2 * v))))
    for s in (-1, 1): manto(pano(s), 7, 16, lona); manto(lambda u, v: Vector((s * (A + .10 * (1 - u)), -L / 2 + L * v, P * u)), 1, 8, lona)
    y = -L / 2; E.VN[0] += 1; vi = mat('carpa_boca', '#1b1b12', mugre=0, codigo=136); caras('adentro', [((-.52, y + .02, .0), (.52, y + .02, 0), (0, y + .02, 1.05))], vi)      # lo de adentro: de noche, un farol
    for s in (-1, 1):
        caras('hastial', dos([(s * A, y, 0), (s * .50, y, 0), (0, y, 1.06), (0, y, C), (s * A, y, P)]), lona)
        caras('solapa', dos([(s * .50, y - .02, 0), (s * .78, y - .30, 0), (s * .56, y - .20, .62), (0, y - .02, 1.06)]), den); palo((s * .60, y - .22, .55), (s * .52, y - .02, .60), .02, K['maderav'], 4)
    caras('fondo', dos([(-A, L / 2, 0), (A, L / 2, 0), (A, L / 2, P), (0, L / 2, C), (-A, L / 2, P)]), lona)
    palo((0, y - .03, C - .02), (0, L / 2, C - .02), .025, K['maderav'], 5); [palo((0, q, 0), (0, q, C + .16), .032, K['madera'], 6) for q in (y - .04, L / 2 + .04)]
    so = mat('soga', '#b5ad86', mugre=.2)
    for s in (-1, 1):
        for q in (-1.5, -.5, .5, 1.5): palo((s * A, q, P), (s * (A + .72), q * 1.06, .03), .013, so, 4); palo((s * (A + .74), q * 1.06, 0), (s * (A + .68), q * 1.06, .12), .022, K['maderav'], 4)
    for a, q in ((-.55, y - .95), (.55, y - .95)): palo((0, y - .04, C + .12), (a, q, .03), .013, so, 4)
    cajon(-1.05, y - .30, 0, .46, .30); cajon(1.0, y - .32, 0, .40, .36, '#6b6a44'); tacho(.72, y - .50, 0, .10, .24, mat('bidoncito', '#59613a', mugre=.3, codigo=90), 10); bolsas([(-1.28, -1.3), (-1.28, 1.2)], 2, K['saco'])
def resto_tent(_):
    K = E.M(); car, cen, _q = quemados(); lona = mat('lona2', '#6d6a48', 'lona', 0, 1.); que = mat('lonaq', '#2c261e', 'lona', 0, .3)
    caras('suelo', [[(1.5 * math.cos(i * .524) * (1 + .15 * math.sin(i * 2.1)), 1.7 * math.sin(i * .524), .02) for i in range(12)]], cen)
    def f(u, v): r = 1.45 * (1 + .12 * math.sin(v * 21)); a = v * 6.283; return Vector((r * u * math.cos(a), r * 1.05 * u * math.sin(a), max(.03, .42 * (1 - u) ** .8 * (1 + .5 * math.sin(a * 3 + u * 5)) + .05 * math.sin(a * 9 + u * 11))))
    manto(f, 6, 26, lona, .30); manto(lambda u, v: f(u, v) + Vector((0, 0, -.03)), 6, 26, que, .15); palo((.1, -1.5, 0), (-.35, -1.35, 1.05), .032, car, 6); palo((0, 1.5, 0), (.7, 1.2, .55), .032, car, 6); palo((-.9, -.6, .1), (1.1, .5, .34), .028, car, 5); cajon(-1.0, -1.7, 0, .42, .18, '#3a3022'); escombro(18, 1.6, 1.8, (car, cen, que))

# ---------------- EL RADAR MOVIL: camion con la caja de equipos y el plato, en cuatro posiciones ----------------
def rueda(x, y, m, mg, r=.44, a=.26):
    s = 1 if x > 0 else -1; palo((x - s * a / 2, y, r), (x + s * a / 2, y, r), r, mg, 18); palo((x, y, r), (x + s * (a / 2 + .02), y, r), r * .55, m, 12); palo((x, y, r), (x + s * (a / 2 + .05), y, r), r * .2, mg, 8)
def camion(K, roto=False):
    ve, vo = ('#4a3c30', '#3a3029') if roto else ('#8b8e6d', '#70745a'); v = mat('cam' + ve, ve, 'liso', .9 if roto else .22, .9, 90); v2 = mat('cao' + vo, vo, 'liso', .6 if roto else .1, .6, 90); g = mat('goma', '#1d1e1c', mugre=.7)
    for y in ((-1.95, 1.0, 1.95) if not roto else (1.0, 1.95)): [rueda(s * 1.02, y, v2, g) for s in (-1, 1)]
    if roto: [rueda(s * 1.02, -1.95, v2, g, .30) for s in (-1, 1)]
    caja(-.95, .95, -2.7, 2.5, .62, .80, v2); caja(-1.12, 1.12, -2.95, -1.55, .74, 1.45, v)                       # el bastidor y la cabina
    y = -2.95; caras('para', [((-1.08, y + .05, 1.45), (1.08, y + .05, 1.45), (.98, y + .22, 2.12), (-.98, y + .22, 2.12))], v)
    for s in (-1, 1): caras('lado', dos([(s * 1.12, y + .05, 1.45), (s * 1.12, -1.55, 1.45), (s * 1.0, -1.55, 2.12), (s * .98, y + .22, 2.12)]), v)
    caras('atras', dos([(-1.12, -1.55, 1.45), (1.12, -1.55, 1.45), (1.0, -1.55, 2.12), (-1.0, -1.55, 2.12)]), v); caja(-1.02, 1.02, y + .18, -1.53, 2.10, 2.18, v2)
    vi = K['oscuro'] if roto else mat('parab', '#2a3940', 'vidrio', codigo=136 + 8 * 13)     # (el vidrio 13: refleja; no se prende, ver edificios_nuevos.js)
    for a, b in ((-.98, -.05), (.05, .98)): caras('vid', [((a, y + .04, 1.52), (b, y + .04, 1.52), (b * .93, y + .18, 2.04), (a * .93, y + .18, 2.04))], vi)
    for s in (-1, 1): caras('vl', dos([(s * 1.115, y + .32, 1.52), (s * 1.115, -1.75, 1.52), (s * 1.03, -1.75, 2.02), (s * 1.03, y + .42, 2.02)]), vi); palo((s * 1.12, y + .12, 1.5), (s * 1.34, y + .02, 1.78), .015, K['fierro'], 4); caja(s * 1.34 - .06, s * 1.34 + .06, y - .01, y + .02, 1.66, 1.94, K['fierro'])
    caja(-.55, .55, y - .03, y, .88, 1.32, K['oscuro']); [caja(-.55, .55, y - .05, y - .02, .90 + i * .085, .93 + i * .085, v2) for i in range(6)]
    fa = mat('faro_c', '#c9c4a6', mugre=.3); [palo((s * .82, y + .02, 1.06), (s * .82, y - .05, 1.06), .125, fa if not roto else K['oscuro'], 12) for s in (-1, 1)]; caja(-1.2, 1.2, y - .16, y - .04, .60, .76, v2)
    for s in (-1, 1): caja(s * 1.05 - .16, s * 1.05 + .16, -2.45, -1.42, .90, .96, v2)
    return v, v2
def plato(K, cen_, ang, m, m2, r=1.30, inc=.30):
    """el plato: casquete eliptico con aro, costillas atras y la bocina adelante"""
    q = Matrix.Translation(cen_) @ Matrix.Rotation(ang, 4, 'Z') @ Matrix.Rotation(-inc, 4, 'X'); f = lambda u, v: q @ Vector((r * u * math.cos(v * 6.2832), .10 - .42 * u * u, .70 * r * u * math.sin(v * 6.2832)))
    fs, fb = [], []; NU, NV = 5, 26
    for i in range(NU):
        for j in range(NV): a = [f(i / NU, j / NV), f((i + 1) / NU, j / NV), f((i + 1) / NU, (j + 1) / NV), f(i / NU, (j + 1) / NV)]; fs.append(a); fb.append([p + q.to_3x3() @ Vector((0, .03, 0)) for p in a[::-1]])
    caras('p', fs, m, False); caras('pb', fb, m2)
    for j in range(NV): palo(f(1, j / NV), f(1, (j + 1) / NV), .035, m2, 5)
    for j in range(8): palo(f(.15, j / 8) + q.to_3x3() @ Vector((0, .10, 0)), f(.97, j / 8) + q.to_3x3() @ Vector((0, .05, 0)), .022, m2, 4)
    b = q @ Vector((0, -.95, .02)); [palo(f(.75, v), b, .018, K['fierro'], 4) for v in (.08, .42, .75)]; palo(b, q @ Vector((0, -.70, .02)), .10, K['canaleta'], 8)
def radar(i):
    K = E.M(); v, v2 = camion(K); caja(-1.2, 1.2, -1.42, 2.55, .82, 2.02, v); caja(-1.16, 1.16, -1.38, 2.5, 2.02, 2.09, v2)
    for s in (-1, 1):
        for y in (-1.40, -.42, .56, 1.54, 2.50): caja(s * 1.21 - .025, s * 1.21 + .025, y - .03, y + .03, .82, 2.02, v2)
        caja(s * 1.21 - .015, s * 1.21 + .015, .66, 1.44, .90, 1.88, v2)
        for y in (-1.2, -.25): [caja(s * 1.215 - .012, s * 1.215 + .012, y, y + .62, 1.40 + k * .09, 1.44 + k * .09, K['oscuro']) for k in range(5)]
        for y in (-1.25, 2.4): palo((s * 1.24, y, .95), (s * 1.42, y, .04), .035, K['fierro'], 6); caja(s * 1.42 - .13, s * 1.42 + .13, y - .13, y + .13, 0, .05, K['madera'])
        [caja(s * 1.24, s * 1.40, .82, 1.28, .20 + k * .22, .23 + k * .22, K['fierro']) if s > 0 else caja(-1.40, -1.24, .82, 1.28, .20 + k * .22, .23 + k * .22, K['fierro']) for k in range(3)]
    caja(-.38, .38, .22, .98, 2.09, 2.26, v2); palo((0, .6, 2.2), (0, .6, 2.95), .15, v2, 10); palo((0, .6, 2.6), (0, .6, 2.72), .22, K['fierro'], 12)
    plato(K, (0, .6, 2.98), i * math.pi / 4, mat('plato', '#c9cdc0', 'liso', .12, 0, 90), mat('platob', '#8d9280', 'liso', .2, 0, 90))
    for y in (-1.1, 1.9): palo((-.9, y, 2.09), (-.9, y, 2.9), .012, K['fierro'], 4)
    palo((-1.3, 1.9, .9), (-1.75, 1.6, .05), .025, K['oscuro'], 5); cajon(-1.75, 1.5, 0, .55, .42, '#5c6040')
def resto_radar(_):
    K = E.M(); car, cen, chq = quemados(); v, v2 = camion(K, True); q = mat('caq', '#3b2f27', 'liso', 1., .5, 90); H = [2.0, 1.5, .95, 1.3, 1.75]
    for s in (-1, 1):
        for i in range(4): y0, y1 = -1.42 + i * .99, -1.42 + (i + 1) * .99; h0, h1 = H[i] * (1 if s < 0 else .75), H[i + 1] * (1 if s < 0 else .75); caras('p', dos([(s * 1.2, y0, .82), (s * 1.2, y1, .82), (s * 1.2, y1, h1), (s * 1.2, y0, h0)]), q)
    caras('f', dos([(-1.2, -1.42, .82), (1.2, -1.42, .82), (1.2, -1.42, 1.5), (-1.2, -1.42, 2.0)]), q); [palo((s * 1.15, y, .8), (s * 1.0, y + .1, R.uniform(1.6, 2.2)), .035, car, 5) for s in (-1, 1) for y in (-1.3, .5, 2.3)]
    plato(K, (-1.55, .1, .95), -.5, mat('platoq', '#6e6a5c', 'liso', .8, .3, 90), q, 1.12, -.75); palo((-.6, .6, .9), (-1.5, .3, 1.0), .12, q, 8); chapas(4, -2., 2., -2.6, 1.4, chq, t=.7); escombro(26, 2., 2.9, (car, cen, q))

# ---------------- EL TANQUE DE COMBUSTIBLE (r 1.5, alto 2.8 sobre .25) ----------------
def tanque(_):
    K = E.M(); r, h = 1.5, 2.8; p = mat('t_placa', '#a2a498', 'placas', .42, .6, 90); hor = mat('hormigon', '#8b877a', mugre=.8)
    torno([(r + .28, 0), (r + .25, .25), (r, .25)], hor); torno([(r, .25), (r, h + .25), (r * .84, h + .38), (.2, h + .56), (0, h + .57)], p); [torno([(r, z - .03), (r + .025, z - .03), (r + .025, z + .03), (r, z + .03)], p) for z in (1.18, 2.11, h + .22)]
    for i in range(24): a = i * 2 * math.pi / 24; palo((r * .97 * math.cos(a), r * .97 * math.sin(a), h + .25), (r * .97 * math.cos(a), r * .97 * math.sin(a), h + .62), .016, K['fierro'], 4)
    for z in (h + .44, h + .62): torno([(r * .97 - .015, z), (r * .97 + .015, z), (r * .97 + .015, z + .03)], K['fierro'], seg=24, dentro=True)
    a = -2.25; c, s = math.cos(a), math.sin(a); n = Vector((c, s, 0)); t = Vector((-s, c, 0))          # la escalera con su jaula
    for d in (-.17, .17): palo(n * (r + .14) + t * d, n * (r + .14) + t * d + Vector((0, 0, h + .75)), .022, K['fierro'], 5)
    for i in range(15): z = .3 + i * .22; palo(n * (r + .14) - t * .17 + Vector((0, 0, z)), n * (r + .14) + t * .17 + Vector((0, 0, z)), .014, K['fierro'], 4)
    for z in (1.5, 2.1, 2.7, 3.3):
        P = [n * (r + .14 + .34 * math.sin(k * math.pi / 6)) + t * (.24 * math.cos(k * math.pi / 6)) + Vector((0, 0, z)) for k in range(7)]; [palo(A, B, .014, K['fierro'], 4) for A, B in zip(P, P[1:])]
    roj = mat('valvula', '#8c3a2a', mugre=.2, codigo=90); palo((-.5, -r + .1, .55), (-.5, -r - .55, .55), .085, K['canaleta'], 10); palo((-.5, -r - .5, .55), (-2.35, -r - .5, .30), .075, K['canaleta'], 10); palo((-.5, -r - .28, .55), (-.5, -r - .28, .92), .025, K['fierro'], 6); [palo((-.5 + .16 * math.cos(k), -r - .28 + .16 * math.sin(k), .92), (-.5 + .16 * math.cos(k + .63), -r - .28 + .16 * math.sin(k + .63), .92), .02, roj, 5) for k in [i * .63 for i in range(10)]]
    [caja(x - .08, x + .08, -r - .6, -r - .4, 0, .30, hor) for x in (-1.2, -2.1)]; torno([(.30, h + .50), (.30, h + .66), (.0, h + .68)], p, .4, -.5, 14); tambor(1.95, -.9, '#5b6638'); tambor(2.05, -.3, '#5e4334')
def resto_tanque(_):
    K = E.M(); car, cen, chq = quemados(); r = 1.5; p = mat('t_placaq', '#5d5145', 'placas', 1.1, .6, 90); hor = mat('hormigon', '#8b877a', mugre=.8); neg = mat('t_neg', '#241d18', 'placas', .3, 0, 90)
    torno([(r + .28, 0), (r + .25, .25), (0, .26)], hor); S = 30; alt = [.25 + max(.18, 1.35 + 1.15 * math.sin(i * .42 + 1.2) + R.uniform(-.28, .28)) for i in range(S + 1)]; alt[S] = alt[0]
    for i in range(S):
        a, b = i * 2 * math.pi / S, (i + 1) * 2 * math.pi / S; ab = lambda z, i=i: 1 + .16 * max(0, (z - 1.4)) * (.5 + .5 * math.sin(i * 1.3)); f = lambda g, z: (r * ab(z) * math.cos(g), r * ab(z) * math.sin(g), z); m0, m1 = .25 + (alt[i] - .25) * .6, .25 + (alt[i + 1] - .25) * .6
        caras('b', dos([f(a, .25), f(b, .25), f(b, m1), f(a, m0)]), p); caras('n', dos([f(a, m0), f(b, m1), f(b, alt[i + 1]), f(a, alt[i])]), neg)
    chapas(4, -2.1, 2.1, -2.3, .2, chq, t=.8); escombro(24, 2.2, 2.2, (car, cen, chq, hor)); palo((-.5, -r - .5, .5), (-2.2, -r - .3, .12), .075, chq, 8); acostado(1.9, -1.1, .27, '#3b2a20', .9)

# ---------------- LOS GALPONES ----------------
def corredizo(K, x0, x1, h, y, m, riel):
    """el vano negro, la hoja corrida a la derecha y el riel"""
    caja(x0, x1, y - .012, y, 0, h, K['oscuro']); w = x1 - x0; a = x1 - w * .28; caja(a, a + w * .62, y - .09, y - .03, .04, h + .02, m)
    for z in (.12, h * .5, h - .10): caja(a, a + w * .62, y - .11, y - .09, z - .04, z + .04, K['madera'])
    caja(x0 - .1, riel, y - .12, y, h + .03, h + .11, K['fierro'])
def galpon(_):
    K = E.M(); L, D, H, C = 9., 4.2, 2.6, 1.35; w = mat('g_pared', '#8f958c', 'chapa', .62, .9, 90); t = mat('g_techo', '#7d7f78', 'chapa', .85, .2, 90); cuerpo(K, L, D, H, C, w, t, alero=.22); y = -D / 2; hoja = mat('g_hoja', '#5f6f62', 'tablas', 0, .7, paso=.17)
    corredizo(K, .75, 2.5, 2.0, y, hoja, 4.0); puerta(K, -2.6, y, '#5b4a37', 1.42, .66, False)
    for x in (-4.0, -3.35, -1.65, -.95, -.25, 4.05): ventana(K, x, 2.0, y, .46, .38, nv=(2, 1))
    pen = C / (D / 2)
    for x in (-3.2, -1.1, 1.0, 3.1):            # las chapas claras, para que entre luz
        f = lambda d: (y * (1 - d), H + C * d + .075); a, b = f(.30), f(.78); caras('lucera', [((x - .33, a[0], a[1]), (x + .33, a[0], a[1]), (x + .33, b[0], b[1]), (x - .33, b[0], b[1]))], mat('lucera', '#aeb5a6', 'chapa', .1, 0, 90))
    for x in (-2.4, .4, 2.9): tacho(x, 0, H + C, .13, .24, K['canaleta'], 12); tacho(x, 0, H + C + .26, .20, .07, K['fierro'], 12)
    # la manga de las ovejas contra el costado, y la rampa
    ta = mat('g_tabla', '#8a7a5e', 'tablas', mugre=.6, paso=.12)
    for i in range(6): caja(-L / 2 - .95, -L / 2 - .87, y + .3 + i * .62, y + .38 + i * .62, 0, .95, ta)
    for z in (.28, .54, .80): caja(-L / 2 - .98, -L / 2 - .95, y + .3, y + 3.5, z - .05, z + .05, ta); caja(-L / 2 - .95, -L / 2, y + .28, y + .31, z - .05, z + .05, ta)
    lana = mat('fardo', '#b9b09a', 'lona', 0, .5); [caja(x - .30, x + .30, y - .62, y - .10, z, z + .52, lana) for x, z in ((3.15, 0), (3.82, 0), (3.45, .53))]; tambor(-1.65, y - .4, '#5e4334'); tambor(-1.05, y - .5, '#666c48')
def galpon_costa(_):
    K = E.M(); L, D, H, C = 4.8, 3.4, 2.4, 1.0; w = mat('gc_pared', '#878d88', 'chapa', .75, .9, 90); t = mat('gc_techo', '#8c3f2f', 'chapa', .7, .2, 90); cuerpo(K, L, D, H, C, w, t, alero=.18); y = -D / 2
    corredizo(K, -.35, 1.45, 1.9, y, mat('gc_hoja', '#52605f', 'tablas', 0, .7, paso=.17), 2.35); ventana(K, -1.45, 1.45, y, .56, .48, nv=(3, 1)); ventana(K, .2, 1.45, -L / 2, .5, .46, 'x', -1, nv=(2, 1)); tacho(-1.3, -.5, H + .55, .05, 1.0, K['fierro'], 8)
    boya = mat('boya', '#b4552f', mugre=.4); so = mat('soga', '#b5ad86', mugre=.2)
    for x, z, m in ((-2.15, 1.65, boya), (-2.0, 1.32, mat('boya2', '#c9c4b0', mugre=.4)), (-2.2, 1.0, boya)): tacho(x, y - .12, z, .10, .20, m, 12); palo((x, y - .1, z + .2), (x + .03, y - .03, 1.98), .010, so, 4)
    red = mat('red_p', '#5c5644', 'lona', 0, .3); manto(lambda u, v: Vector((-1.95 + .85 * u, y - .30 - .25 * v, .55 * (1 - v) ** .7 * (.75 + .25 * math.sin(u * 9)) + .02)), 8, 4, red, .1)
    for i in range(7): caja(-.25 + i * .25, -.08 + i * .25, y - 1.1, y - .05, .02, .07, K['madera'])
    tambor(2.0, y - .4, '#565c5e'); palo((2.25, y - .15, 0), (2.05, y - .03, 1.9), .022, K['maderav'], 5); palo((2.36, y - .18, 0), (2.2, y - .03, 1.9), .022, K['maderav'], 5)
def puesto_campo(ab):
    K = E.M(); W, D, H, C = 2.4, 1.9, 1.85, .7; y = -D / 2
    if not ab:
        w = mat('p_pared0', '#b3ad98', 'chapa', .45, .9, 90); t = mat('p_techo0', '#94402f', 'chapa', .55, .2, 90); cuerpo(K, W, D, H, C, w, t); puerta(K, .55, y, '#5b4634', 1.12, .50, False); ventana(K, -.5, 1.15, y, .44, .46, nv=(2, 1)); ventana(K, .1, 1.12, -W / 2, .40, .42, 'x', -1, nv=(2, 1))
        palo((.75, .35, H + .1), (.75, .35, H + C + .5), .055, K['fierro'], 8); tacho(.75, .35, H + C + .46, .09, .05, K['fierro'], 10); E.turba(K, -W / 2 - .45, -.1, .55, .6, 5); return
    w = mat('p_pared1', '#8b6a55', 'chapa', 1.1, 1., 90); t = mat('p_techo1', '#6e4a38', 'chapa', 1.2, .4, 90); a, b = W / 2, D / 2
    caras('fr', dos([(-a, -b, 0), (.28, -b, 0), (.28, -b, 1.15), (.82, -b, 1.15), (.82, -b, 0), (a, -b, 0), (a, -b, H), (-a, -b, H)]), w); caras('at', dos([(a, b, 0), (-a, b, 0), (-a, b, H), (a, b, H * .8)]), w)
    for s in (-1, 1): caras('la', dos([(s * a, b, 0), (s * a, -b, 0), (s * a, -b, H), (s * a, 0, H + C), (s * a, b, H)]), w)
    caras('ad', [((-a, -b, .03), (a, -b, .03), (a, b, .03), (-a, b, .03))], K['turba'])
    for x in (-1.15, -.75, -.35, .05, .45, .85, 1.15):
        for s in (-1, 1): palo((x, s * (b + .1), H - .05), (x, 0, H + C), .030, K['maderav'], 4)
    palo((-a, 0, H + C), (a, 0, H + C), .035, K['maderav'], 5)
    for x, ww, s, z in ((-.95, .55, -1, .03), (.62, .5, -1, .09), (-.3, .9, 1, .03), (.8, .7, 1, .03)): caras('ch', dos([(x - ww / 2, s * (b + .16), H - .1 + z), (x + ww / 2, s * (b + .16), H - .1 + z * 1.6), (x + ww / 2, s * .04, H + C + z * 1.6), (x - ww / 2, s * .04, H + C + z)]), t)
    caja(-.74, -.26, y - .02, y, .92, 1.38, K['oscuro']); [caja(p, q, y - .05, y, r_, s_, K['maderav']) for p, q, r_, s_ in ((-.80, -.74, .86, 1.44), (-.26, -.20, .86, 1.44), (-.80, -.20, .86, .92), (-.80, -.20, 1.38, 1.44), (-.52, -.48, .92, 1.38))]
    caras('caida', dos([(-a - .75, -.8, .02), (-a - .75, .15, .02), (-a - .05, .2, 1.05), (-a - .05, -.75, 1.0)]), t); palo((.75, .35, .5), (.80, .35, H + C + .35), .055, K['fierro'], 8); caras('pu', dos([(.55, -b - .75, .03), (1.05, -b - .6, .03), (.75, -b + .02, .75), (.32, -b - .05, .72)]), K['madera'])
E.RESTOS_MAS.update(esquila=(9., 4.2, 2.6, None, 0, '#8f958c', '#7d7f78', 'chapa'), costa=(4.8, 3.4, 2.4, None, 0, '#878d88', '#8c3f2f', 'chapa'), pcampo=(2.4, 1.9, 1.85, None, 0, '#a8a18c', '#94402f', 'chapa'))
def resto_galpon(q):
    E.roto(q); car, cen, chq = quemados(); W, D, H = E.RESTOS_MAS[q[0]][:3]; C = dict(esquila=1.35, costa=1., pcampo=.7)[q[0]]; n = dict(esquila=6, costa=4, pcampo=3)[q[0]]
    for i in range(n):         # los porticos de la estructura, algunos en pie
        x = -W / 2 + W * i / (n - 1); k = (1., .55, .9, .35, .8, 1.)[i]; f = R.uniform(-.25, .25)
        for s in (-1, 1): palo((x, s * D / 2, 0), (x + f * .5, s * D / 2, H * k), .05, car, 5); k > .7 and palo((x + f * .5, s * D / 2, H * k), (x + f, 0, (H + C) * k), .045, car, 5)

# ---------------- EL FARO: torre de hierro negra con la faja blanca ancha ----------------
def faro(_, roto=False):
    K = E.M(); H = 9.; n = mat('f_negro', '#2a2d31', 'placas', .32, .5, 90); b = mat('f_blanco', '#dcd9cc', 'placas', .30, 0, 90); pi = mat('f_base', '#8b877a', 'ladrillo', mugre=.8)
    torno([(1.52, 0), (1.45, .5), (1.1, .5)], pi, seg=24); rad = lambda z: 1.15 - .29 * (z - .5) / (H * .68 - .5)
    if roto:
        car, cen, chq = quemados(); S = 26; al = [3.6 + 1.1 * math.sin(i * .5) + R.uniform(-.4, .4) for i in range(S + 1)]; al[S] = al[0]
        for i in range(S): p, q = i * 2 * math.pi / S, (i + 1) * 2 * math.pi / S; g = lambda a, z: (rad(z) * math.cos(a), rad(z) * math.sin(a), z); caras('t', dos([g(p, .5), g(q, .5), g(q, al[i + 1]), g(p, al[i])]), n)
        q = Matrix.Translation((.15, -1.75, .52)) @ Matrix.Rotation(.42, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'Y')          # la linterna y la faja, tiradas al pie, abolladas
        for z0, z1, r0, r1, m in ((-1.15, .35, .62, .58, b), (.35, .48, .74, .74, n), (.48, 1.05, .46, .44, n), (1.05, 1.30, .46, .10, n)):
            for i in range(20): a0, a1 = i * math.pi / 10, (i + 1) * math.pi / 10; g = lambda a, z, r: q @ Vector((r * math.cos(a) * (.80 + .1 * math.sin(z * 5)), r * math.sin(a) * (1 + .06 * math.sin(a * 3 + z * 4)), z)); caras('l', dos([g(a0, z0, r0), g(a1, z0, r0), g(a1, z1, r1), g(a0, z1, r1)]), m)
        chapas(3, -1.2, 1.2, -2.2, -.9, chq, t=.6); escombro(26, 1.55, 2.0, (car, cen, chq, pi)); return
    torno([(1.15, .5), (rad(3.0), 3.0), (.86, H * .68)], n); torno([(.875, H * .68), (.81, H * .9)], b); torno([(.8, H * .9), (1.08, H * .9 + .1), (1.08, H * .9 + .18), (0, H * .9 + .2)], n)
    for i in range(10): a = i * 2 * math.pi / 10; palo((.80 * math.cos(a), .80 * math.sin(a), H * .9 - .35), (1.05 * math.cos(a), 1.05 * math.sin(a), H * .9 + .1), .03, n, 5)
    z = H * .9 + .2
    for i in range(16): a = i * 2 * math.pi / 16; palo((1.02 * math.cos(a), 1.02 * math.sin(a), z), (1.02 * math.cos(a), 1.02 * math.sin(a), z + .42), .018, n, 4)
    for q in (z + .22, z + .42): torno([(1.005, q), (1.035, q), (1.035, q + .03)], n, seg=24, dentro=True)
    torno([(.6, z), (.6, z + .3), (.55, z + .3)], n); torno([(.55, z + .3), (.55, z + 1.0)], mat('f_vidrio', '#5a6c6a', 'vidrio', codigo=136 + 8 * 13), seg=20); [palo((.56 * math.cos(a), .56 * math.sin(a), z + .3), (.56 * math.cos(a), .56 * math.sin(a), z + 1.), .022, n, 4) for a in [i * math.pi / 4 for i in range(8)]]; torno([(.565, z + .63), (.58, z + .65), (.565, z + .67)], n, seg=20)
    torno([(.68, z + 1.0), (.66, z + 1.06), (.44, z + 1.28), (.12, z + 1.44), (.12, z + 1.54), (0, z + 1.6)], n, seg=24); palo((0, 0, z + 1.55), (0, 0, z + 1.98), .018, n, 4); palo((-.16, 0, z + 1.84), (.2, 0, z + 1.84), .016, n, 4)
    puerta(K, 0, -1.13, '#5a2d24', 1.45, .5, False)
    for q in (H * .34, H * .56): ventana(K, 0, q, -rad(q) - .01, .24, .40, nv=(1, 1))

# ---------------- EL MUELLE, LOS CORRALES, LA TURBA, LOS TAMBORES (decorado bajo; un solo giro) ----------------
def piedra(x, y, z, r, m): bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=1); o = bpy.context.object; o.scale = (r * R.uniform(1.0, 1.5), r * R.uniform(.8, 1.1), r * R.uniform(.62, .85)); o.location = (x, y, z); o.rotation_euler = (R.uniform(-.3, .3), R.uniform(-.3, .3), R.uniform(0, 3)); (o.data.uv_layers[0] if o.data.uv_layers else o.data.uv_layers.new()).name = 'uv'; o.data.materials.append(m[0]); o.parent = E.RAIZ
GRIS = lambda: [mat('pi%d' % i, c, mugre=.35) for i, c in enumerate(('#87847a', '#6f6d65', '#9a978a', '#62605a', '#7d8069'))]
def muelle(_):
    K = E.M(); L, A, Y = 9., 1.6, .9; ta = [mat('mt%d' % i, c, 'liso', 0, 0) for i, c in enumerate(('#8b7f6c', '#75695a', '#988c78', '#665b4d'))]; pil = mat('pil', '#4e4539', 'liso', 0, .9)
    for i in range(int(L / .22)):
        if R.random() < .03: continue
        x = -L / 2 + .11 + i * .22; e = R.uniform(-.05, .05); caja(x - .095, x + .095, -A / 2 - .05 + e, A / 2 + .05 + e, Y - .04, Y + .035 + R.uniform(-.012, .012), ta[R.randrange(4)])
    for s in (-1, 1):
        caja(-L / 2, L / 2, s * (A / 2 - .08) - .06, s * (A / 2 - .08) + .06, Y - .22, Y - .05, pil)
        for i in range(8): x = L / 2 - .3 - i * (L - .6) / 7; palo((x, s * (A / 2 + .02), -.02), (x, s * (A / 2 + .02), Y + (.42 if i in (3, 7) else .05)), .095, pil, 9)
    for i in range(7): x = L / 2 - .3 - i * (L - .6) / 7; palo((x, -A / 2, .1), (x - .9, A / 2, Y - .1), .03, pil, 4)
    for i in range(10): x = L / 2 - 1. - i * (L - 1.4) / 9; caja(x - .035, x + .035, A / 2 - .09, A / 2 - .02, Y, Y + .60, ta[1])
    for z in (.32, .58): caja(-L / 2 + .3, L / 2 - .9, A / 2 - .10, A / 2 - .06, Y + z - .03, Y + z + .03, ta[2])
    go = mat('goma', '#1d1e1c', mugre=.7)
    for x in (-3.4, -1.2, 1.6): [palo((x + .22 * math.cos(k), -A / 2 - .16, .55 + .22 * math.sin(k)), (x + .22 * math.cos(k + .52), -A / 2 - .16, .55 + .22 * math.sin(k + .52)), .075, go, 6) for k in [i * .52 for i in range(12)]]
    cajon(-L / 2 + .8, .15, Y + .03, .5, .42, '#8b7d52'); cajon(-L / 2 + 1.4, .3, Y + .03, .42, .34); tambor(-L / 2 + .55, -.45, '#565c5e', Y + .03, .2, .56); so = mat('soga', '#b5ad86', mugre=.2)
    for k in range(3): [palo((-L / 2 + 2.1 + (.2 - k * .03) * math.cos(q), -.35 + (.2 - k * .03) * math.sin(q), Y + .06 + k * .04), (-L / 2 + 2.1 + (.2 - k * .03) * math.cos(q + .52), -.35 + (.2 - k * .03) * math.sin(q + .52), Y + .06 + k * .04), .022, so, 4) for q in [i * .52 for i in range(12)]]
    for i in range(26): piedra(L / 2 + .25 + R.uniform(-.45, .5), R.uniform(-1., 1.), R.uniform(.05, .72), R.uniform(.16, .32), GRIS()[i % 5])
def corral(q):
    K = E.M()
    if q == 'madera':
        W, D = 3.6, 2.6; ta = mat('co_t', '#92836a', 'liso', 0, .4); po = mat('co_p', '#6a5c49', 'liso', 0, .7); P = [(-W / 2, -D / 2), (W / 2, -D / 2), (W / 2, D / 2), (-W / 2, D / 2), (-W / 2, -D / 2)]
        for (x0, y0), (x1, y1) in list(zip(P, P[1:])) + [((-.3, -D / 2), (-.3, D / 2))]:
            n = int(math.hypot(x1 - x0, y1 - y0) / .6) + 1
            for i in range(n): u = i / (n - 1); palo((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, 0), (x0 + (x1 - x0) * u + R.uniform(-.03, .03), y0 + (y1 - y0) * u, R.uniform(.92, 1.06)), .052, po, 6)
            for z in (.26, .50, .76):
                if R.random() < .08: continue
                e0, e1 = R.uniform(-.03, .03), R.uniform(-.03, .03); d = Vector((x1 - x0, y1 - y0, 0)).normalized().cross(Vector((0, 0, 1))) * .055; a, b = Vector((x0, y0, z + e0)) + d, Vector((x1, y1, z + e1)) + d; h = Vector((0, 0, .05)); caras('ta', dos([a - h, b - h, b + h, a + h]), ta); palo(a + h, b + h, .014, ta, 4)
        caras('piso', [((-W / 2, -D / 2, .015), (W / 2, -D / 2, .015), (W / 2, D / 2, .015), (-W / 2, D / 2, .015))], mat('barro', '#5a4c38', mugre=0)); return
    g = GRIS()
    for f in range(4):
        if q == 'redondo': n = 44 - f * 2; pts = [(math.sin(2 * math.pi * (i + .5 * f) / n) * 2.4, -math.cos(2 * math.pi * (i + .5 * f) / n) * 2.4, 2 * math.pi * (i + .5 * f) / n) for i in range(n)]; pts = [p for p in pts if abs(math.sin(p[2] / 2 + .15)) >= .09]
        else: S = 2.; n = 15; pts = [q2 for i in range(n) for t in [-S + 2 * S * (i + .5 * (f % 2) + .25) / n] for q2 in ([(t, -S, 0)] if abs(t - .4) >= .45 else []) + [(S, t, 0), (-t, S, 0), (-S, -t, 0)]]
        for x, y, _a in pts:
            if f == 3 and R.random() < .55: continue
            piedra(x + R.uniform(-.06, .06), y + R.uniform(-.06, .06), .10 + f * .175, R.uniform(.135, .20), g[R.randrange(5)])
def turba(q):
    K = E.M(); t = [mat('tu%d' % i, c, mugre=0) for i, c in enumerate(('#46331f', '#37281b', '#55402a', '#2d2118'))]; P = .23
    def pan(x, y, z, a=0., e=(.11, .11, .065), inc=(0, 0)): o = caja(-e[0], e[0], -e[1], e[1], -e[2], e[2], t[R.randrange(4)]); o.location = (x, y, z); o.rotation_euler = (inc[0], inc[1], a)
    if q == 'pila':
        for f in range(7):
            an = 1.3 - f * .17; ny = max(1, round(an / P))
            for i in range(12):
                for j in range(ny): x = -1.3 + (i + .5) * .235 - (f % 2) * .1; pan(x, -an / 2 + (j + .5) * an / ny, .07 + f * .128, R.uniform(-.14, .14), inc=(R.uniform(-.05, .05), R.uniform(-.05, .05)))
        ta = mat('tu_t', '#87775c', 'tablas', mugre=.5, paso=.2); caja(-1.56, -1.52, -.72, .72, 0, .82, ta); [caja(-1.62, -1.52, s * .72 - .04, s * .72 + .04, 0, .98, ta) for s in (-1, 1)]; lo = mat('tu_l', '#5f6a4a', 'lona', 0, .2); manto(lambda u, v: Vector((-.2 + 1.45 * u, -.42 + .84 * v, .98 - .5 * abs(v - .5) + .03 * math.sin(u * 13))), 8, 6, lo); [piedra(x, y, .90, .08, GRIS()[0]) for x, y in ((-.05, -.25), (.6, -.2), (1.1, -.25))]; return
    pa = mat('tu_p', '#56552f', 'lona', 0, 0); caja(-2.1, 2.1, .1, 1.7, 0, .5, pa); caja(-2.1, 2.1, .075, .1, 0, .47, t[1]); caras('fo', [((-2.1, -1., .02), (2.1, -1., .02), (2.1, .1, .02), (-2.1, .1, .02))], t[3])
    for i in range(18): pan(-2. + i * .235, .07, .13, 0, (.108, .05, .11)); pan(-1.95 + i * .235, .08, .36, 0, (.108, .05, .10))
    for i in range(34): x = R.uniform(-2, 2); pan(x, .12 + R.random() * .3, .53 + R.random() * .06, R.uniform(0, 3), inc=(R.uniform(-.5, .5), R.uniform(-.3, .3)))
    for cx, cy in ((-1.55, .7), (-1.0, 1.2), (.3, .8), (1.6, 1.0), (2.2, .6)): [pan(cx + math.cos(k) * .17, cy + math.sin(k) * .17, .66, k, (.05, .09, .15), (0, -.32)) for k in [i * 1.05 for i in range(6)]]; pan(cx, cy, .86, .4)
    palo((.9, -.25, 0), (1.15, .02, 1.05), .022, K['maderav'], 5); caja(.80, .98, -.30, -.27, 0, .26, K['fierro'])
def tambores(red):
    K = E.M(); c = ('#565d40', '#565c5e', '#5e4336', '#676a52', '#6e6a55')
    for z in range(3):
        for x in range(-3, 3):
            if R.random() < .12: continue
            tambor(-(x * .62 + (.31 if z % 2 else 0)), z * .56, c[R.randrange(5)], 0, .29, .88)
    [acostado(1.4 - i * .95, -.85, .29, c[(i + 1) % 5], math.pi / 2 + R.uniform(-.2, .2), .29, .88) for i in range(4)]
    if red:
        m = mat('red', '#5b6338', 'tela', mugre=0); manto(lambda u, v: Vector((-2.3 + 4.6 * u + .15, -.9 + 2.8 * v, max(.02, 1.02 * (1 - max(abs(2 * u - 1), abs(2 * v - 1)) ** 3) + .06 * math.sin(u * 31) * math.sin(v * 23)))), 24, 18, m, .16); [palo((s * 2.3, -.3, 0), (s * 2.2, -.3, 1.05), .035, K['maderav'], 5) for s in (-1, 1)]

c = lambda fw, fh, dist, look, **k: dict(fw=fw, fh=fh, dist=dist, look=look, **k)
QUE = {'depot': (deposito, [0], c(64, 48, 15, 1.0)), 'tent': (carpa, [0], c(48, 48, 12, .6)), 'radar': (radar, [0, 1, 2, 3], c(48, 48, 17, 1.7)), 'tanque_comb': (tanque, [0], c(40, 32, 12.5, 1.6)), 'galpon_esquila': (galpon, [0], c(96, 48, 18, 1.6)),
       'galpon_costa': (galpon_costa, [0], c(48, 40, 15, 1.4)), 'puesto_campo': (puesto_campo, [0, 1], c(48, 40, 11, 1.2)), 'faro': (faro, [0], c(24, 72, 28, 5.2)), 'muelle': (muelle, [0], c(64, 32, 13, .6, elev=-22, giros=(.25,))),
       'corral': (corral, ['redondo', 'cuadrado', 'madera'], c(48, 32, 10.5, .3, elev=-18, giros=(.3,))), 'turba': (turba, ['pila', 'banco'], c(48, 32, 8, .4, elev=-10, giros=(.3,))), 'tambores': (tambores, [0, 1], c(48, 28, 8, .5, elev=-4, giros=(.3,))),
       'resto_deposito': (resto_depot, [0], c(64, 48, 15, 1.0)), 'resto_carpa': (resto_tent, [0], c(48, 48, 12, .6)), 'resto_camion': (resto_radar, [0], c(48, 48, 17, 1.7)), 'resto_tanque': (resto_tanque, [0], c(40, 32, 12.5, 1.6)), 'resto_esquila': (resto_galpon, [('esquila', 0), ('esquila', 1)], c(96, 48, 18, 1.6)),
       'resto_costa': (resto_galpon, [('costa', 0), ('costa', 1)], c(48, 40, 15, 1.4)), 'resto_pcampo': (resto_galpon, [('pcampo', 1)], c(48, 40, 11, 1.2)), 'resto_faro': (lambda _: faro(0, True), [0], c(24, 72, 28, 5.2))}
if __name__ == '__main__': E.hornea(QUE)

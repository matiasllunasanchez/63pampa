# LAS MISMAS ESTRUCTURAS, EN 3D PARA LAS ISLAS (23/12/2026): saca de edificios_finos.py / estructuras_finas.py una malla con un color por cara, con su oxido, su
# barro y la sombra de los rincones, en el formato de assets/mallas. NO pisa las de antes: cada una sale con su nombre nuevo (<x>_fina, <x>_rota).
#   SALIDA=<carpeta> MODELOS=carpa_fina,radar_fina Blender -b --python-exit-code 1 -P exportar_estructuras.py
# LAS VENTANAS van marcadas en el color: (numero de ventana / 16, 0, 2). El juego (systems/islas/avion3d.js) las pinta de vidrio, y de noche prende algunas.
import bpy, bmesh, importlib.util, json, math, os
from mathutils import Matrix, Vector
AQ = os.path.dirname(os.path.abspath(__file__)); s = importlib.util.spec_from_file_location('estructuras_finas', os.path.join(AQ, 'estructuras_finas.py')); X = importlib.util.module_from_spec(s); s.loader.exec_module(X); E = X.E; R = E.R
SALIDA = os.environ['SALIDA']; caras, caja, mat = E.caras, E.caja, E.mat
# mas simple que en las hojas: desde el avion no se ve si un caño tiene seis caras o tres
palo0, tacho0 = E.palo, E.tacho; LEJOS = [False]      # LEJOS: en la base se saltean los hierros finos y las bolsas (de 50 m no llegan a un pixel)
E.palo = X.palo = lambda p, q, r, m, seg=6: None if LEJOS[0] and r <= .025 else palo0(p, q, r, m, 3 if r < .05 else min(seg, 5 if r < .12 else 10 if r < .5 else 14))
E.tacho = X.tacho = lambda x, y, z, r, h, m, seg=14, tapa=True: tacho0(x, y, z, r, h, m, 8 if r < .5 else 14, tapa)
def bolsa(x, y, z, a, m, t=1.):
    if LEJOS[0]: return
    q = Matrix.Translation((x, y, z)) @ Matrix.Rotation(a, 4, 'Z'); w, d, h = .185 * t, .125 * t, .08 * t; P = lambda u, v, k: q @ Vector((w * u, d * v, h * k)); A = [P(u, v, -.9) for u, v in ((-1, -.8), (1, -.8), (1, .8), (-1, .8))]; B = [P(u, v, .9) for u, v in ((-.75, -.55), (.75, -.55), (.75, .55), (-.75, .55))]
    caras('bolsa', [B] + [[A[i], A[(i + 1) % 4], B[(i + 1) % 4], B[i]] for i in range(4)], m)
E.bolsa = bolsa
def en(x, y, z, giro, k, f, *a):
    """pone f(...) en ese lugar, girado y a escala"""
    r = E.RAIZ; e = bpy.data.objects.new('grupo', None); E.sc.collection.objects.link(e); e.parent = r; e.matrix_local = Matrix.Translation((x, y, z)) @ Matrix.Rotation(giro, 4, 'Z') @ Matrix.Diagonal((k, k, k, 1)); E.RAIZ = e; f(*a); E.RAIZ = r

# ---------------- LA BASE DE LA COSTA: unos 55 x 120 m. Mismo tamaño y las mismas piezas que modelos_tierra.base_costera, ahora sin encimarse ----------------
# Se arma en metros: x hacia el fondo, y a lo largo; los frentes miran a -x.
def hangar(roto):
    K = E.M(); W, L, Z = 13., 34., 1.; cha = mat('h_chapa', '#848571', 'chapa', .5, .5, 90); fre = mat('h_frente', '#777a66', 'chapa', .5, .7, 90); car, cen, chq = X.quemados(); N = 18
    P = lambda y, a, r=W: Vector((-r * math.cos(math.pi * a), y, Z + r * .92 * math.sin(math.pi * a))); y0, y1 = -L / 2, L / 2
    caras('piso', [((-W, y0, .3), (W, y0, .3), (W, y1, .3), (-W, y1, .3))], cen if roto else mat('h_piso', '#6f6c62', mugre=0))
    for j in range(8):
        a, b = y0 + L * j / 8, y0 + L * (j + 1) / 8
        for i in range(N):
            if roto and R.random() < .25 + min(i, N - 1 - i) * .09: continue
            caras('b', X.dos([P(a, i / N), P(b, i / N), P(b, (i + 1) / N), P(a, (i + 1) / N)]), chq if roto and R.random() < .5 else cha)
    for j in range(9 if roto else 0): [X.palo(P(y0 + L * j / 8, i / N), P(y0 + L * j / 8, (i + 1) / N), .3, car) for i in range(N if j % 3 else N // 2)]
    for s in (-1, 1): caras('z', X.dos([(s * W, y0, 0), (s * W, y1, 0), (s * W, y1, Z), (s * W, y0, Z)]), fre)
    if roto: X.chapas(9, -12, 12, -22, 10, chq, z=(.4, 2.), t=4.); return
    caras('fondo', X.dos([(-W, y1, 0), (W, y1, 0)] + [P(y1, 1 - i / N) for i in range(N + 1)]), fre); hb = 7.6                     # la boca, con el techo del frente por encima
    caras('hueco', [((-9.4, y0 + 7, .3), (9.4, y0 + 7, .3), (9.4, y0 + 7, hb), (-9.4, y0 + 7, hb))], K['oscuro'])
    for i in range(N):
        p, q = P(y0, i / N), P(y0, (i + 1) / N); zp, zq = (hb if abs(p.x) < 9.5 else 0), (hb if abs(q.x) < 9.5 else 0); z = min(zp, zq) if zp != zq else zp
        if max(p.z, q.z) > z: caras('fr', X.dos([(p.x, y0 + .3, z), (q.x, y0 + .3, z), (q.x, y0 + .3, max(z, q.z)), (p.x, y0 + .3, max(z, p.z))]), fre)
    ho = mat('h_hoja', '#5f6f62', 'chapa', .3, .6, 90); [caja(s * 7.6 - 1.9, s * 7.6 + 1.9, y0 - .5, y0 - .1, .2, hb, ho) for s in (-1, 1)]; caja(-10.4, 10.4, y0 - .7, y0, hb, hb + .5, K['fierro'])
    for y in (-9, 0, 9): X.tacho(0, y, Z + W * .92 - .3, 1., 1.6, K['canaleta'])
def torre(roto):
    K = E.M(); w = mat('to_p', '#c4bfae', mugre=.8); t = mat('to_t', '#7a4a3a', mugre=.2); car, cen, chq = X.quemados()
    if roto: caja(-3.3, 3.3, -3.3, 3.3, 0, 9., mat('to_q', '#6a6257', mugre=1.)); caja(-3.4, .5, -3.4, 1., 9., 12.5, cen); X.chapas(4, -7, 7, -8, 4, chq, z=(.4, 1.5), t=3.); [X.palo((x, y, 8), (x * 1.1, y, 15 - abs(x)), .3, car) for x in (-3, 2) for y in (-3, 3)]; return
    caja(-3.3, 3.3, -3.3, 3.3, 0, 27, w); [caja(-3.4, 3.4, -3.4, 3.4, z, z + .4, K['piedra']) for z in (0, 9, 18)]; caja(-5.6, 5.6, -5.6, 5.6, 26.6, 27.3, K['piedra']); caja(-4.8, 4.8, -4.8, 4.8, 27.3, 28.8, w); caja(-4.6, 4.6, -4.6, 4.6, 28.8, 31.6, E.cristal()[0]); caja(-5.6, 5.6, -5.6, 5.6, 31.6, 32.4, t)
    [caja(a * 4.7 - .2, a * 4.7 + .2, b * 4.7 - .2, b * 4.7 + .2, 28.8, 31.6, K['marco']) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1), (0, -1), (0, 1), (-1, 0), (1, 0))]
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)): X.palo((a * 5.5, b * 5.5, 28.5), (-b * 5.5 if a == b else a * 5.5, a * 5.5 if a == b else -b * 5.5, 28.5), .11, K['fierro']); X.palo((a * 5.5, b * 5.5, 27.2), (a * 5.5, b * 5.5, 28.5), .11, K['fierro'])
    for z in (5, 13.5, 21.5): vi = E.cristal()[0]; caja(-.8, .8, -3.42, -3.3, z, z + 2.2, vi); caja(-1.1, 1.1, -3.38, -3.3, z - .3, z + 2.5, K['marco'])
    caja(-1.0, 1.0, -3.5, -3.3, 0, 3.4, K['madera']); X.palo((2, 2, 32), (2, 2, 40), .16, K['fierro']); X.palo((-2, 1, 32), (-2, 1, 37), .12, K['fierro'])
def antena(roto):
    K = E.M(); f = mat('an', '#8b8d84', 'liso', .5, 0, 90); H = 12. if roto else 32.; w = lambda z: 1.7 * (1 - z / 36.); P = lambda i, z: Vector((w(z) * math.cos(i * 2.094), w(z) * math.sin(i * 2.094), z))
    for i in range(3): X.palo(P(i, 0), P(i, H), .20, f); [(X.palo(P(i, z), P(i + 1, z + 4), .13, f), X.palo(P(i, z), P(i + 1, z), .13, f)) for z in range(0, int(H) - 3, 4)]
    if roto: X.palo((1, -2, 1), (4, -17, .6), .5, f); return
    en(0, -1.6, 24, 0, 1.9, X.plato, K, (0, 0, 0), 0, mat('plato', '#c9cdc0', 'liso', .12, 0, 90), mat('platob', '#8d9280', 'liso', .2, 0, 90)); [X.palo((0, 0, 28), (11 * math.cos(a), 11 * math.sin(a), 0), .07, f) for a in (.5, 2.6, 4.7)]
def radomo(roto):
    K = E.M(); caja(-4.8, 4.8, -4.8, 4.8, 0, 8, mat('ra_b', '#a29d8e', mugre=.8)); r = 6.4; m = mat('ra', '#5a554b' if roto else '#d9d8ce', 'liso', 0, .1); nt = 5; n = 14
    for j in range(nt if not roto else 2):
        for i in range(n): f = lambda i, j: (r * math.cos(-.35 + 1.92 * j / nt) * math.cos(i * 6.2832 / n), r * math.cos(-.35 + 1.92 * j / nt) * math.sin(i * 6.2832 / n), 10.2 + r * math.sin(-.35 + 1.92 * j / nt)); caras('ra', X.dos([f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)]), m)
    if not roto: caja(-1, 1, -4.95, -4.8, 0, 3.2, K['madera'])
def bandera():
    """la que ya estaba en la base (la del Reino Unido), en un paño quieto"""
    K = E.M(); X.palo((0, 0, 0), (0, 0, 23), .2, K['marco']); W, H = 7.2, 3.8; z0 = 18.8; c = lambda h: mat('ban' + h, h, mugre=0); f = lambda u, v, d: (.15 + W * u, .5 * math.sin(u * 5) + d, z0 + H * v)
    def pol(ps, h, d): caras('pa', [[f(u, v, -d) for u, v in ps], [f(u, v, d) for u, v in ps][::-1]], c(h))
    for i in range(6): a, b = i / 6, (i + 1) / 6; pol([(a, 0), (b, 0), (b, 1), (a, 1)], '#1f3f86', .0); [(pol([(a, .5 - t), (b, .5 - t), (b, .5 + t), (a, .5 + t)], h, d)) for t, h, d in ((.17, '#e6e3d8', .06), (.10, '#c02a30', .10))]; [pol([(a, max(0, k(a) - .10)), (b, max(0, k(b) - .10)), (b, min(1, k(b) + .10)), (a, min(1, k(a) + .10))], '#e6e3d8', .03) for k in (lambda u: u, lambda u: 1 - u)]
    pol([(.41, 0), (.5, 0), (.59, 0), (.59, 1), (.5, 1), (.41, 1)], '#e6e3d8', .06); pol([(.445, 0), (.5, 0), (.555, 0), (.555, 1), (.5, 1), (.445, 1)], '#c02a30', .10)
def base(roto):
    ho = mat('losa', '#8f8b7e', mugre=.2); lo = mat('losa2', '#7f7b6f', mugre=.2); Q = -math.pi / 2; K = E.M()
    for i in range(6):
        for j in range(12): caja(-25 + i * 9.1, -25 + (i + 1) * 9.1 - .25, -60 + j * 10, -60 + (j + 1) * 10 - .25, 0, .6 + .05 * ((i + j) % 2), ho if (i * 7 + j * 5) % 3 else lo)
    e = lambda x, y, k, f, *a, g=Q: en(x, y, .6, g, k, f, *a); T = X.resto_tanque if roto else X.tanque; D = X.resto_depot if roto else X.deposito
    e(-8, 50, 2.7, T, 0); e(4, 42, 2.4, T, 0); e(-8, -51, 2.4, T, 0); e(-6, 30, 3.7, D, 0); e(-6, -39, 3.7, D, 0); e(2, 6.5, 1., hangar, roto); e(-12, -13.5, 1., torre, roto)
    if roto: e(-2, -25, 3.4, X.resto_galpon, ('costa', 1)); e(21, 34, 2.5, X.resto_galpon, ('esquila', 1)); e(14, -46, 2.2, X.resto_radar, 0)
    else: e(-2, -25, 3.4, X.galpon_costa, 0); e(21, 34, 2.5, X.galpon, 0); e(14, -46, 2.2, X.radar, 1, g=Q + .3); e(-22, 3 - 20, 1., bandera, g=.4)
    e(19, -28, 1., radomo, roto); e(3, -58 + 1.5, 1., antena, roto)
    if not roto:
        X.palo((-21, -30, .6), (-21, -30, 13), .15, K['fierro']); mg = [mat('mg%d' % i, c, mugre=0) for i, c in enumerate(('#d9692e', '#e6e2d4'))]; [X.palo((-21, -30.2 - i * 1.3, 12.6 - i * .12), (-21, -31.5 - i * 1.3, 12.5 - i * .12), .75 - i * .1, mg[i % 2], 8) for i in range(4)]
    for y0, y1 in ((-60, -52), (-46, -38), (38, 46), (52, 60)): [X.palo((-24, y0 + (y1 - y0) * i / 4, .5), (-24, y0 + (y1 - y0) * i / 4, 3.), .14, K['estaca']) for i in range(5)]; [X.palo((-24, y0, z), (-24, y1, z), .06, K['fierro']) for z in (1.4, 2.7)]

G = lambda f, *a, g=0.: (lambda: en(0, 0, 0, g, 1., f, *a))
QUE = {'carpa_fina': (G(X.carpa, 0), .45, 1.), 'deposito_fina': (G(X.deposito, 0), .5, 1.), 'puesto_fina': (G(E.puesto, 0), .5, 1.), 'radar_fina': (G(X.radar, 1, g=math.pi), .5, 1.), 'carpa_rota': (G(X.resto_tent, 0), .5, 1.), 'deposito_rota': (G(X.resto_depot, 0), .5, 1.), 'puesto_rota': (G(E.roto, ('puesto', 1)), .5, 1.),
       'radar_rota': (G(X.resto_radar, 0, g=math.pi), .5, 1.), 'base_costera_fina': (lambda: base(False), 4., 12.), 'base_costera_rota': (lambda: base(True), 4., 12.)}
def saca(k):
    f, paso, kk = QUE[k]; E.limpia(); E.MATS.clear(); E.VN[0] = 0; R.seed(82); E.RAIZ = bpy.data.objects.new('raiz', None); E.sc.collection.objects.link(E.RAIZ)
    LEJOS[0] = kk > 1
    if kk > 1:                 # la base trae muchas ventanas: los numeros se repiten cada 13
        c0 = E.cristal
        def cr(): i = E.VN[0] % 13; E.VN[0] += 1; return mat('vidrio%d' % i, '#26323a', 'vidrio', codigo=136 + 8 * i), mat('cortina%d' % i, '#8f8a78', mugre=0, codigo=139 + 8 * i)
        E.cristal = X.cristal = cr
    f(); bpy.context.view_layer.update(); cod = {}
    for n, m in E.MATS.items():
        v = round(m[2].node.inputs[0].links[0].from_node.inputs[2].default_value * 255)
        if v >= 136 and (v - 136) % 8 == 0 or n in ('parab', 'f_vidrio'): cod[m[0].name] = min(15, (v - 136) // 8)
    # cada cara, en celdas; y una copia de cada celda achicada hacia su centro, un pelo afuera, para sacarle el color ahi y no en el borde
    celdas, mats = [], []
    for ob in [o for o in E.sc.objects if o.type == 'MESH']:
        M = ob.matrix_world; me = ob.data; uv = me.uv_layers[0].data; mt = me.materials[0]
        if mt not in mats: mats.append(mt)
        for p in me.polygons:
            V = [M @ me.vertices[me.loops[i].vertex_index].co for i in p.loop_indices]; U = [Vector(uv[i].uv) for i in p.loop_indices]
            if len(V) == 4 and mt.name not in cod:
                nu = max(1, min(12, round(max((V[1] - V[0]).length, (V[2] - V[3]).length) / paso))); nv = max(1, min(12, round(max((V[3] - V[0]).length, (V[2] - V[1]).length) / paso))); b = lambda Q, u, v: (Q[0] * (1 - u) + Q[1] * u) * (1 - v) + (Q[3] * (1 - u) + Q[2] * u) * v
                for i in range(nu):
                    for j in range(nv): e = [(i / nu, j / nv), ((i + 1) / nu, j / nv), ((i + 1) / nu, (j + 1) / nv), (i / nu, (j + 1) / nv)]; celdas.append(([b(V, *q) for q in e], [b(U, *q) for q in e], mt))
            else: celdas.append((V, U, mt))
    celdas = [c for c in celdas if sum(((c[0][i] - c[0][0]).cross(c[0][i + 1] - c[0][0])).length for i in range(1, len(c[0]) - 1)) > 1e-5]
    vs, fs, us = [], [], []
    for V, U, mt in celdas:
        c = sum(V, Vector()) / len(V); u = sum(U, Vector((0, 0))) / len(U); n = (V[1] - V[0]).cross(V[2] - V[0]).normalized() * .004 * kk ; fs.append(list(range(len(vs), len(vs) + len(V)))); vs += [c + (v - c) * .55 + n for v in V]; us += [u + (q - u) * .55 for q in U]
    me = bpy.data.meshes.new('toma'); me.from_pydata(vs, [], fs); l = me.uv_layers.new(name='uv'); [me.materials.append(m) for m in mats]
    for i, u in enumerate(us): l.data[i].uv = u
    for i, (_, _, mt) in enumerate(celdas): me.polygons[i].material_index = mats.index(mt)
    me.color_attributes.new('hor', 'FLOAT_COLOR', 'CORNER'); me.color_attributes.active_color = me.color_attributes['hor']; ob = bpy.data.objects.new('toma', me); E.sc.collection.objects.link(ob)
    bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.context.view_layer.objects.active = ob; E.sc.cycles.samples = 8; bpy.ops.object.bake(type='EMIT', target='VERTEX_COLORS'); ca = me.color_attributes['hor'].data
    sr = lambda c: c * 12.92 if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055; pos, col = [], []
    for i, (V, _, mt) in enumerate(celdas):
        li = me.polygons[i].loop_indices; c = [round(sr(max(0., min(1., sum(ca[j].color[q] for j in li) / len(li)))), 3) for q in range(3)]
        if mt.name in cod: c = [round(cod[mt.name] / 16, 3), 0, 2]
        for a in range(1, len(V) - 1): pos += [round(t, 3) for v in (V[0], V[a], V[a + 1]) for t in (v.x, v.z, -v.y)]; col += c
    r = os.path.join(SALIDA, k + '.js'); open(r, 'w').write('window.__MALLAS=window.__MALLAS||{};window.__MALLAS[%s]=%s;\n' % (json.dumps(k), json.dumps(dict(modelo=k, tris=len(col) // 3, pos=pos, col=col, rotores=[]), separators=(',', ':')))); print('MALLA', k, len(col) // 3, os.path.getsize(r) // 1024, 'KB')
for k in os.environ.get('MODELOS', ','.join(QUE)).split(','): saca(k)

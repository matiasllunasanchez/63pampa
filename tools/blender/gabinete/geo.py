# EL GABINETE, BASE 3D (muestra, 22/12/2026). Se modela con Blender y se mira pixel por pixel con rayos: un rayo por pixel de la grilla
# final, sin antialias. Guarda que se ve en cada pixel (pieza, material, normal, luz, sombra); el dibujo lo hace pintar.py.
#   Blender --background --factory-startup --threads 2 --python geo.py -- salida.npz
# COORDENADAS: las de la pantalla de 640x360 (y para abajo) en z=0, que es el plano del vidrio; z crece hacia el jugador.
import bpy, bmesh, math, sys, time, numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT = sys.argv[sys.argv.index('--') + 1]
W, H, OX, OY = 880, 520, 120, 80          # el lienzo, y donde cae el 640x360 adentro
D, VX, VY = 700.0, 320.0, 130.0           # la camara
CAM = Vector((VX, VY, D))
def P(sx, sy, z): k = (D - z) / D; return Vector((VX + (sx - VX) * k, VY + (sy - VY) * k, z))
V, F, FI, SM = [], [], [], []              # vertices, caras, (pieza, material) por cara, normales suaves
NV = []
PIEZAS = {}
def pieza(n): return PIEZAS.setdefault(n, len(PIEZAS) + 1)
MATS = ['nada', 'vidrio', 'goma', 'acero', 'banda', 'filo', 'madera', 'canto', 'pared', 'techo', 'tablero', 'chapa', 'rojo', 'amarillo', 'verde', 'azul', 'metal', 'base', 'placa', 'piel', 'puno', 'manga']
def malla(n, mat, vs, fs, normales=None):
    o = len(V); V.extend(vs); p = pieza(n); m = MATS.index(mat)
    NV.extend(normales if normales is not None else [None] * len(vs))
    for f in fs: F.append([o + i for i in f]); FI.append((p, m)); SM.append(normales is not None)
def loft(n, mat, A, B):
    k = len(A); malla(n, mat, list(A) + list(B), [(i, (i + 1) % k, k + (i + 1) % k, k + i) for i in range(k)])
def rr(tl, tr, br, bl, r, z, n=5):
    """un cuadrilatero de esquinas redondas, en pantalla; z = funcion de (sx, sy)"""
    q = [Vector(p) for p in (tl, tr, br, bl)]; out = []
    for i in range(4):
        c, a, b = q[i], q[i - 1], q[(i + 1) % 4]; da = (a - c).normalized() * r; db = (b - c).normalized() * r
        for j in range(n + 1):
            t = j / n; p = (c + da) * (1 - t) ** 2 + c * 2 * t * (1 - t) + (c + db) * t * t if r else c
            out.append(P(p.x, p.y, z(p.x, p.y)))
    return out
def quad(n, mat, pts): malla(n, mat, [P(*p) for p in pts], [tuple(range(len(pts)))])
# --- el mueble: la tabla se inclina (abajo, mas cerca)
lean = lambda dz: (lambda x, y: 10 + dz + 40 * (y - 19) / 271)
plano = lambda v: (lambda x, y: v)
L0 = rr((160, 66), (480, 66), (480, 246), (160, 246), 0, plano(0))
L1 = rr((156, 62), (484, 62), (485, 250), (155, 250), 3, plano(5))
L2 = rr((155, 61), (485, 61), (486, 251), (154, 251), 4, plano(8))
L3 = rr((140, 46), (500, 46), (505, 265), (135, 265), 7, lean(24))
L4 = rr((131, 37), (509, 37), (515, 273), (125, 273), 11, lean(24))
L5 = rr((127, 33), (513, 33), (519, 277), (121, 277), 13, lean(26))
L6 = rr((126, 32), (514, 32), (520, 278), (120, 278), 13, lean(0))
TOP, BOT = 19, 290
L7 = rr((70, TOP), (570, TOP), (590, BOT), (50, BOT), 0, lean(0))
quad('vidrio', 'vidrio', [(160, 66, 0), (480, 66, 0), (480, 246, 0), (160, 246, 0)])
loft('goma', 'goma', L0, L1); loft('goma', 'goma', L1, L2); loft('acero', 'acero', L2, L3); loft('banda', 'banda', L3, L4); loft('filo', 'filo', L4, L5); loft('filo', 'filo', L5, L6); loft('madera', 'madera', L6, L7)
# --- el tablero, en su plano: origen al medio de atras, u = a la derecha, v = hacia el jugador, w = para arriba
th = math.radians(21); T0 = P(320, BOT, 50); TV = Vector((0, math.sin(th), math.cos(th))); TW = Vector((0, -math.cos(th), math.sin(th))); TU = Vector((1, 0, 0))
def T(u, v, w=0): return T0 + TU * u + TV * v + TW * w
def aT(sx, sy, w=0):
    """el punto del tablero (a `w` de alto) que se ve en ese pixel"""
    d = P(sx, sy, 0) - CAM; o = T0 + TW * w; k = (o - CAM).dot(TW) / d.dot(TW); q = CAM + d * k - T0
    return q.dot(TU), q.dot(TV)
AN = 250
malla('tablero', 'tablero', [T(-AN - 2, -2), T(AN + 2, -2), T(AN + 2, 230), T(-AN - 2, 230)], [(0, 1, 2, 3)])
# --- las paredes de adentro, el canto naranja y lo de afuera
for s, n in ((-1, 'izq'), (1, 'der')):
    m = lambda x: 320 + s * (320 - x)
    borde = [((12, -84), (28, -84)), ((48, 4), (62, 4)), ((63, 44), (75, 44)), ((44, 292), (57, 292)), ((-2, 362), (15, 362)), ((-59, 446), (-37, 446))]
    zz = [120, 120, 120, 150, 215, 300]
    for i in range(5):
        (a, b), (c, d) = borde[i], borde[i + 1]
        quad('canto_' + n, 'canto', [(m(a[0]), a[1], zz[i]), (m(b[0]), b[1], zz[i]), (m(d[0]), d[1], zz[i + 1]), (m(c[0]), c[1], zz[i + 1])])
        quad('dentro_' + n, 'pared', [(m(b[0]), b[1], zz[i]), (m(78), b[1], -30), (m(78), d[1], -30), (m(d[0]), d[1], zz[i + 1])])
quad('fondo', 'pared', [(-400, -200, -60), (1040, -200, -60), (1040, 700, -60), (-400, 700, -60)])
# --- el techo con los parlantes (los parlantes se dibujan)
quad('techo', 'techo', [(70, TOP, 10), (570, TOP, 10), (638, -86, 130), (2, -86, 130)])
quad('viga', 'techo', [(74, TOP, 12), (566, TOP, 12), (569, TOP - 5, 26), (71, TOP - 5, 26)])
# --- cuerpos redondos con el eje para arriba del tablero
def torno(n, mat, u, v, perfil, seg=28):
    vs, fs, k = [], [], len(perfil)
    for r, w in perfil:
        for i in range(seg): a = 2 * math.pi * (i + .5) / seg; vs.append(T(u + r * math.cos(a), v + r * math.sin(a), w))
    for j in range(k - 1):
        for i in range(seg): fs.append((j * seg + i, j * seg + (i + 1) % seg, (j + 1) * seg + (i + 1) % seg, (j + 1) * seg + i))
    fs.append(tuple((k - 1) * seg + i for i in range(seg)))
    malla(n, mat, vs, fs)
# los seis botones del jugador de la derecha; los de la izquierda son los mismos, corridos en la mesa lo que hay de un stick al otro
BOT_ = [('rojo', 470, 318), ('amarillo', 496, 311), ('azul', 523, 311), ('rojo', 477, 338), ('verde', 503, 331), ('azul', 532, 331)]
DU = aT(414, 323)[0] - aT(120, 323)[0]
for i, (c, u, v) in enumerate([(c, aT(x, y)[0] - d, aT(x, y)[1]) for d in (DU, 0) for c, x, y in BOT_]):
    torno('boton%d' % i, c, u, v, [(10.5, 0), (10.5, 3), (9.5, 4.2), (7.6, 4.2)]); torno('tapa%d' % i, c, u, v, [(7.2, 4), (7.2, 7), (6, 8.2)])
def bola(n, mat, c, r):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r); bm.verts.ensure_lookup_table()
    malla(n, mat, [v.co + c for v in bm.verts], [tuple(v.index for v in f.verts) for f in bm.faces], [v.co.normalized() for v in bm.verts]); bm.free()
for n, x, y, alto in (('palancaA', 120, 323, 41), ('palancaB', 414, 323, 41)):
    u, v = aT(x, y); torno(n + '_base', 'base', u, v, [(16, 0), (16, 1.4), (14.5, 2)]); torno(n + '_vastago', 'metal', u, v, [(4.6, 2), (3.4, 5), (3.2, alto - 8)], 16)
    bola(n + '_bola', 'rojo', T(u, v, alto), 11 if n[-1] == 'A' and 'sin' not in sys.argv else 12.4); print(n, 'z', T(u, v, alto).z)
# --- la placa de la ficha: una caja parada, un poco volcada
def caja(n, mat, x0, y0, x1, y1, z0, z1, fondo):
    a = [P(x0, y0, z0), P(x1, y0, z0), P(x1 + 2, y1, z1), P(x0 - 2, y1, z1)]; b = [p + Vector((0, 4, -fondo)) for p in a]
    malla(n, mat, a + b, [(0, 1, 2, 3), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)])
if 'sin' not in sys.argv: caja('placa', 'placa', 285, 292, 355, 353, 112, 156, 60)
# --- las manos: capsulas que Blender funde en una sola piel (remesh + suavizado); la pieza es el dedo mas cercano
def mano(nombre, mat, partes, voxel=1.1, suave=6):
    bm = bmesh.new()
    huesos = []
    for dedo, cad in partes:
        pts = [(P(x, y, z), r) for x, y, z, r in cad]
        for (a, ra), (b, rb) in zip(pts, pts[1:]):
            huesos.append((dedo, a, b, ra, rb)); L = (b - a).length; n = max(2, int(L / 1.6))
            for i in range(n + 1):
                t = i / n; c = a.lerp(b, t); q = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=ra + (rb - ra) * t)['verts']
                bmesh.ops.translate(bm, verts=q, vec=c)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); ob = bpy.data.objects.new(nombre, me); bpy.context.collection.objects.link(ob)
    r = ob.modifiers.new('r', 'REMESH'); r.mode = 'VOXEL'; r.voxel_size = voxel
    s = ob.modifiers.new('s', 'SMOOTH'); s.iterations = suave; s.factor = .5
    ev = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()); m = ev.to_mesh()
    vs = [v.co.copy() for v in m.vertices]; ns = [v.normal.copy() for v in m.vertices]
    def cerca(p):
        mj, q = 1e9, None
        for d, a, b, ra, rb in huesos:
            ab = b - a; t = max(0, min(1, (p - a).dot(ab) / max(1e-6, ab.length_squared))); e = (p - a - ab * t).length - ra - (rb - ra) * t
            if e < mj: mj, q = e, d
        return q
    grupos = {}
    for f in m.polygons: grupos.setdefault(cerca(f.center), []).append(tuple(f.vertices))
    for d, fs in grupos.items():
        us = sorted({i for f in fs for i in f}); ix = {i: k for k, i in enumerate(us)}
        malla(nombre + '_' + d, mat, [vs[i] for i in us], [tuple(ix[i] for i in f) for f in fs], [ns[i] for i in us])
if 'sin' not in sys.argv: exec(open(__file__.replace('geo.py', 'manos.py')).read())
# --- los rayos
t0 = time.time()
tree = BVHTree.FromPolygons(V, F, all_triangles=False)
print('caras', len(F))
FN = []
for f in F:
    a, b, c = V[f[0]], V[f[1]], V[f[2]]; FN.append((b - a).cross(c - a).normalized())
LUZ = Vector((-.30, -.72, .62)).normalized()
idp = np.zeros((H, W), np.int16); mat = np.zeros((H, W), np.int16); nor = np.zeros((H, W, 3), np.float32); dep = np.zeros((H, W), np.float32); som = np.zeros((H, W), np.float32); ao = np.ones((H, W), np.float32); uv = np.zeros((H, W, 2), np.float32)
g = math.pi * (3 - math.sqrt(5)); DIR = []
for i in range(10):
    z = 1 - (i + .5) / 10; r = math.sqrt(1 - z * z); DIR.append((r * math.cos(g * i), r * math.sin(g * i), z))
for j in range(H):
    for i in range(W):
        d = (P(i + .5 - OX, j + .5 - OY, 0) - CAM).normalized(); c, n, k, e = tree.ray_cast(CAM, d)
        if k is None: continue
        if SM[k]:
            f = F[k]; w = [1 / ((V[q] - c).length + 1e-3) for q in f]; n = Vector((0, 0, 0))
            for q, ww in zip(f, w): n += NV[q] * ww
            n.normalize()
        else: n = FN[k].copy()
        if n.dot(d) > 0: n = -n
        idp[j, i], mat[j, i] = FI[k]; nor[j, i] = n; dep[j, i] = e
        q = c - T0; uv[j, i] = (q.dot(TU), q.dot(TV))
        if mat[j, i] in (1, 8): continue
        o = c + n * .35; som[j, i] = 0 if n.dot(LUZ) <= 0 or tree.ray_cast(o, LUZ, 600)[2] is not None else 1
        t = n.cross(Vector((.3, .9, .2))).normalized(); b = n.cross(t); h = 0
        for x, y, z in DIR:
            if tree.ray_cast(o, t * x + b * y + n * z, 26)[2] is not None: h += 1
        ao[j, i] = 1 - h / len(DIR)
np.savez_compressed(OUT, id=idp, mat=mat, nor=nor, dep=dep, som=som, ao=ao, uv=uv, piezas=np.array([k for k in PIEZAS]), mats=np.array(MATS), luz=np.array(LUZ))
print('rayos', round(time.time() - t0, 1), 's')

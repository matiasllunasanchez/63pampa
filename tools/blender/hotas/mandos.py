# LOS JOYSTICKS Y EL TECLADO DE LA LAMINA DE CONTROLES (24/12/2026), de la misma familia que el HOTAS (geo.py): goma oscura, la luz de arriba.
#   blender --background --factory-startup --python tools/blender/hotas/mandos.py -- <carpeta> xbox|ps|teclas0|teclas1
# Los joysticks: el centro es x = 0 y la y baja, en un cuadro de 1008 (168 px del dibujo). Deja <cual>.json: donde cae cada boton, en px.
import bpy, bmesh, json, math, os, sys
import numpy as np
from mathutils import Vector as V, Matrix
OUT, QUE = sys.argv[sys.argv.index('--') + 1:][:2]
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c] + [1]
def mat(n, col, rug=.5, emi=0):
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rug
    if emi: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emi
    return m
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(); s = bpy.context.scene
def obj(vs, fs, m, liso=True, bisel=0):
    me = bpy.data.meshes.new('m'); me.from_pydata([tuple(v) for v in vs], [], fs); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if liso:
        for p in me.polygons: p.use_smooth = True
    if bisel: b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = True
    return o
def prisma(pts, z0, z1, m, bisel=2, enc=1.0):        # pts en (x, y que baja); enc: cuanto se achica arriba
    n = len(pts); cx = sum(p[0] for p in pts) / n; cy = sum(p[1] for p in pts) / n
    vs = [(x, -y, z0) for x, y in pts] + [(cx + (x - cx) * enc, -(cy + (y - cy) * enc), z1) for x, y in pts]
    return obj(vs, [list(range(n)), list(range(n, 2 * n))] + [[i, (i + 1) % n, n + (i + 1) % n, n + i] for i in range(n)], m, False, bisel)
AN = [2 * math.pi * i / 40 for i in range(40)]
def torno(x, y, perfil, m, sy=1):
    vs = [(x + r * math.cos(a), -y + r * sy * math.sin(a), z) for r, z in perfil for a in AN]; n = 40
    return obj(vs, [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(len(perfil) - 1) for i in range(n)] + [list(range(n)), list(range((len(perfil) - 1) * n, len(perfil) * n))], m)
def suave(p, n=8):
    q = []
    for i in range(len(p)):
        a, b, c, d = (p[(i + k) % len(p)] for k in (-1, 0, 1, 2))
        for j in range(n):
            t = j / n; q.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return q
goma = mat('goma', '#17191d', .6); gatillo = mat('gatillo', '#3a3e45', .4)
cuerpo, claro, negro, blanco = mat('cuerpo', '#585c65'), mat('claro', '#747982'), mat('negro', '#0c0d10', .7), mat('blanco', '#f4f6f8', .6, .5)
def camara(w, h, ancho, cx, cy, incl):
    s.render.engine = 'CYCLES'; s.cycles.samples = 32; s.cycles.use_denoising = False; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'
    s.render.resolution_x, s.render.resolution_y, s.render.resolution_percentage = w, h, 100; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'FIXED'; s.render.threads = 4
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(c); s.camera = c; c.data.type = 'ORTHO'; c.data.ortho_scale = ancho; c.data.clip_end = 9000
    a = math.radians(incl); r, u, f = V((1, 0, 0)), V((0, math.cos(a), -math.sin(a))), V((0, math.sin(a), math.cos(a)))      # incl > 0: se ve el canto de arriba
    M = Matrix((r, u, f)).transposed().to_4x4(); M.translation = r * cx - u * cy + f * 3000; c.matrix_world = M
    for d, e, ang in ((V((.45, 0, 0)) - u - f * .75, 3.6, .15), (V((-1, 0, 0)) - u * .2 - f * .2, 1.1, .3)):
        l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); bpy.context.collection.objects.link(l); l.data.energy = e; l.data.angle = ang; l.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; g = s.world.node_tree.nodes['Background']; g.inputs[0].default_value = lin('#c4ccd6'); g.inputs[1].default_value = .7
    return lambda x, y, z=0: (V((x, -y, z)).dot(r) - cx, -(V((x, -y, z)).dot(u)) - cy)
def foto():
    s.render.filepath = os.path.join(OUT, QUE + '.png'); bpy.ops.render.render(write_still=True)

if QUE in ('xbox', 'ps'):
    X = QUE == 'xbox'
    medio = [(0, 222), (90, 219), (150, 184), (230, 150), (310, 160), (370, 215), (412, 310), (447, 430), (456, 520), (430, 596), (380, 618), (320, 600), (240, 555), (160, 531), (0, 528)] if X else \
            [(0, 176), (170, 174), (215, 156), (270, 146), (345, 160), (398, 215), (430, 320), (455, 450), (464, 550), (436, 630), (384, 640), (330, 590), (268, 512), (200, 484), (0, 482)]
    cont = np.array(suave(medio + [(-x, y) for x, y in medio[-2:0:-1]], 6))
    # el cuerpo: un campo de alturas segun la distancia al borde, con las dos manijas mas gordas
    G = 3; gx = np.arange(-480, 481, G); gy = np.arange(130, 661, G); PX, PY = np.meshgrid(gx, gy); a, b = cont, np.roll(cont, -1, 0); dist = np.full(PX.shape, 1e9); dentro = np.zeros(PX.shape, bool)
    for (ax, ay), (bx, by) in zip(a, b):
        dx, dy = bx - ax, by - ay; t = np.clip(((PX - ax) * dx + (PY - ay) * dy) / max(dx * dx + dy * dy, 1e-9), 0, 1); dist = np.minimum(dist, np.hypot(PX - ax - t * dx, PY - ay - t * dy))
        if ay != by: dentro ^= ((ay > PY) != (by > PY)) & (PX < (bx - ax) * (PY - ay) / (by - ay) + ax)
    Zf = lambda d, x, y: 62 * np.sqrt(np.clip(1 - (1 - np.minimum(d / 62, 1)) ** 2, 0, 1)) + 26 * np.exp(-(((np.abs(x) - 370) / 95) ** 2 + ((y - 500) / 130) ** 2)) * np.minimum(d / 60, 1)
    Z = Zf(dist, PX, PY); idx = -np.ones(PX.shape, int); idx[dentro] = np.arange(dentro.sum()); n = dentro.sum()
    vs = [(x, -y, z) for x, y, z in zip(PX[dentro], PY[dentro], Z[dentro])]; vs += [(x, y, -.7 * z) for x, y, z in vs]; fs = []
    ok = dentro[:-1, :-1] & dentro[1:, :-1] & dentro[:-1, 1:] & dentro[1:, 1:]
    for i, j in zip(*np.nonzero(ok)): q = [int(idx[i, j]), int(idx[i + 1, j]), int(idx[i + 1, j + 1]), int(idx[i, j + 1])]; fs += [q, [k + n for k in q]]
    obj(vs, fs, cuerpo); prisma([tuple(p) for p in cont], -14, 20, cuerpo, 5); z = lambda x, y: float(Z[int(round((y - 130) / G)), int(round((x + 480) / G))]); P = {}
    def stick(nom, x, y):
        h = z(x, y); torno(x, y, [(70, h - 14), (70, h + 3), (64, h + 7), (56, h + 5)], claro if X else negro); torno(x, y, [(56, h - 10), (54, h + 6)], negro)
        torno(x, y, [(24, h), (24, h + 34), (45, h + 38), (50, h + 45), (49, h + 52), (44, h + 55), (40, h + 50)], claro); torno(x, y, [(41, h + 49), (41, h + 52), (32, h + 50.5)], goma); P[nom] = (x, y, h + 50)
    def cara(nom, x, y, m):
        h = z(x, y); torno(x, y, [(33, h - 10), (33, h + 3)], negro); torno(x, y, [(29, h), (29, h + 10), (24, h + 16), (10, h + 19)], m); P[nom] = (x, y, h + 18)
    def cruz(x, y, r, w):
        h = z(x, y)
        if X: torno(x, y, [(72, h - 12), (72, h + 3), (66, h + 6), (60, h + 3)], claro); torno(x, y, [(60, h), (60, h + 4)], negro); h += 3
        else: prisma([(x + a * (r + 5), y + b * (r + 5)) for a, b in ((-.42, -1), (.42, -1), (.42, -.42), (1, -.42), (1, .42), (.42, .42), (.42, 1), (-.42, 1), (-.42, .42), (-1, .42), (-1, -.42), (-.42, -.42))], h - 10, h + 3, negro, 1)
        prisma([(x + a, y + b) for a, b in ((-w, -r), (w, -r), (w, -w), (r, -w), (r, w), (w, w), (w, r), (-w, r), (-w, w), (-r, w), (-r, -w), (-w, -w))], h, h + 15, claro, 4)
        for k, (a, b) in dict(u=(0, -1), d=(0, 1), l=(-1, 0), r=(1, 0)).items(): P['c' + k] = (x + a * r * .72, y + b * r * .72, h + 15)
    def menu(nom, x, y, a, b, m): h = z(x, y); torno(x, y, [(a + 3, h - 8), (a + 3, h + 3)], negro, b / a); torno(x, y, [(a, h), (a, h + 6), (a - 3, h + 8)], m, b / a); P[nom] = (x, y, h + 8)
    if X:
        stick('L', -290, 318); stick('R', 134, 458); cruz(-140, 458, 52, 18); menu('BACK', -92, 318, 17, 13, blanco); menu('START', 92, 318, 17, 13, blanco); menu('logo', 0, 268, 30, 30, claro); torno(0, 268, [(20, z(0, 268)), (20, z(0, 268) + 12), (14, z(0, 268) + 13)], blanco)
        cx, cy, d = 290, 312, 68; m = [mat('ama', '#f2c230', .5, .25), mat('roj', '#e23b30', .5, .25), mat('azu', '#2f7fe0', .5, .25), mat('ver', '#3fae4e', .5, .25)]
    else:
        stick('L', -140, 420); stick('R', 140, 420); cruz(-292, 296, 56, 19); menu('BACK', -178, 216, 9, 18, blanco); menu('START', 178, 216, 9, 18, blanco); menu('logo', 0, 408, 16, 12, claro)
        h = z(0, 260); prisma([(-150, 192), (150, 192), (128, 336), (-128, 336)], h - 10, h + 5, claro, 5); az = mat('luz', '#3f8fe8', .5, .6)
        for sg in (-1, 1): prisma([(sg * 153, 200), (sg * 160, 200), (sg * 138, 338), (sg * 131, 338)], h - 10, h + 4, az, 0)
        cx, cy, d = 292, 296, 66; m = [negro] * 4
    for nom, (a, b), mm in zip('YBXA', ((0, -1), (1, 0), (-1, 0), (0, 1)), m): cara(nom, cx + a * d, cy + b * d, mm)
    for sg, l, t in ((-1, 'LB', 'LT'), (1, 'RB', 'RT')):       # los de arriba: el bumper pegado al borde y el gatillo detras
        y0 = 0 if X else -6
        # (24/12, el autor: "los triggers de atras se ven feo"): anchos, siguiendo el hombro, y apenas asoman detras del bumper
        prisma(suave([(sg * x, y + y0) for x, y in ((166, 190), (176, 158), (222, 138), (300, 138), (358, 172), (392, 222), (372, 226), (300, 196), (225, 196))], 5), -30, 12, claro, 9); P[l] = (sg * 285, 152 + y0, 12)
        prisma(suave([(sg * x, y + y0) for x, y in ((170, 200), (182, 146), (220, 116), (292, 114), (350, 142), (390, 212))], 5), -74, -22, gatillo, 16, .94); P[t] = (sg * 262, 120 + y0, -24)
    pr = camara(1344, 1344, 1008, 0, 400, 24)
    json.dump({k: [round((v + 504) / 6, 1) for v in pr(*p)] for k, p in P.items()}, open(os.path.join(OUT, QUE + '.json'), 'w'))
elif QUE == 'raton':
    # EL MOUSE (24/12): 56 x 80 px del dibujo; 1 unidad = 1 px. Negro como el teclado, y claro lo que se usa: los dos botones y la ruedita
    A, B, ALTO = 23.5, 34, 11; piel = mat('piel', '#3c4048', .5); luz = mat('luz', '#b4bbc3', .7); hueco = mat('hueco', '#040405', .9)
    def alto(x, y): return ALTO * max(0, 1 - abs(x / (A - 1.5 * math.cos(y / B * 1.6 + .4))) ** 2.8 - abs(y / B) ** 2.8) ** .5
    def malla(sirve, sube, m):
        N = 4; pt = {}; vs = []; fs = []
        def v(i, j):
            if (i, j) not in pt: pt[i, j] = len(vs); vs.append((i / N, -j / N, alto(i / N, j / N) + sube))
            return pt[i, j]
        for i in range(-A.__int__() * N - 2, A.__int__() * N + 3):
            for j in range(-B * N, B * N):
                x, y = (i + .5) / N, (j + .5) / N
                if alto(x, y) > 0 and sirve(x, y): fs.append([v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)])
        obj(vs, fs, m)
    malla(lambda x, y: True, 0, piel)
    malla(lambda x, y: y < -3 and abs(x) > 4.5 and alto(x, y) > 3.4, .8, luz)
    malla(lambda x, y: y < -2 and abs(x) < 4.5, .3, hueco)
    torno(0, -17, [(3.2, ALTO - 3), (3.2, ALTO + 2), (2.4, ALTO + 3)], luz, 2.1)
    prisma([(-1.6, -44), (1.6, -44), (1.6, -32), (-1.6, -32)], 0, 3, piel, .8)
    camara(56 * 8, 80 * 8, 80, 0, -4, 0)
else:
    # EL TECLADO: 1 unidad = 1 px del dibujo; cada tecla ocupa 13 px de paso (src/render/mando.js COMPLETO: columna, fila, ancho)
    luz = QUE == 'teclas1'; tapa = mat('tapa', '#b4bbc3' if luz else '#1b1d21', .8); lado = mat('lado', '#7d858f' if luz else '#0b0c0e', .8); marco = mat('marco', '#24272c', .7); fondo = mat('fondo', '#040405', .9); K, A = 13, math.radians(24); C, S = math.cos(A), math.sin(A)
    T = [(0, 0, 1)] + [(1.5 + i, 0, 1) for i in range(10)] + [(0, 1, 1.5)] + [(1.5 + i, 1, 1) for i in range(10)] + [(11.5, 1, 1.6), (0, 2, 1.8)] + [(1.8 + i, 2, 1) for i in range(10)] + [(0, 3, 2.3)] + [(2.3 + i, 3, 1) for i in range(7)] + [(9.3, 3, 3.8), (0, 4, 1.5), (1.5, 4, 1.3), (2.8, 4, 6.4), (9.2, 4, 1.3), (10.5, 4, 1.6), (14.6, 3, 1), (13.6, 4, 1), (14.6, 4, 1), (15.6, 4, 1)] + [(17.4 + j, 1 + i, 1) for i in range(3) for j in range(3)] + [(17.4, 4, 2)]
    q = lambda x0, y0, x1, y1: [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]
    for c, f, w in T:                                          # de frente se ve la tapa y el canto de adelante
        x0, x1, y0, y1 = math.floor(c * K + .5) + .5, math.floor((c + w) * K + .5) - .5, (f * K + 2.6) / C, (f * K + 11.6) / C
        prisma(q(x0, y0, x1, y1), 0, 3.4, lado, .8, .97); prisma(q(x0 + .6, y0 + .3, x1 - .6, y1 - 1.6), 3, 4.6, tapa, .7, .96)
    prisma(suave(q(-6, -5 / C, 20.4 * K + 5, (5 * K + 5) / C), 1), -6, -.4, marco, 1.4); prisma(q(-2.5, -1.5 / C, 20.4 * K + 1.5, (5 * K + 1) / C), -1, .1, fondo, .3)
    camara(280 * 8, 80 * 8, 280, 280 / 2 - 8, 80 / 2 - 7, -24)
foto()

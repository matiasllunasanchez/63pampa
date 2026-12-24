# EL HOTAS DE LA LAMINA DE CONTROLES (24/12/2026): la forma y la luz. Los numeros son pixeles de la foto de referencia (768 de lado)
# que paso el autor: `suelo` lleva un punto de la foto a una altura del aparato y `plano` lo pone de cara a la camara. Sin la marca.
#   bash tools/blender/hotas/hotas.sh <carpeta de trabajo>
import bpy, bmesh, math, os, sys
from mathutils import Vector as V, Matrix
OUT = sys.argv[sys.argv.index('--') + 1]; SOLO = sys.argv[sys.argv.index('--') + 2:]
LADO, K = 784, 1344 / 784       # el cuadro (px de la foto) y el horno: 8 px por pixel del dibujo (168)
E, F = math.radians(31), math.radians(30); ce, se, cf, sf = math.cos(E), math.sin(E), math.cos(F), math.sin(F)
R = V((cf, -sf, 0)); FH = V((sf, cf, 0)); U = FH * se + V((0, 0, ce)); FW = FH * ce - V((0, 0, se))
plano = lambda x, y, d=0: R * x - U * y + FW * d
def suelo(x, y, z): return plano(x, y, (-y * ce - z) / se)
prof = lambda x0, y0, y: (suelo(x0, y0, 0)).dot(FW) - (y0 - y) * se / ce      # la hondura de lo que esta parado sobre (x0, y0)
def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c] + [1]
MATS = {}
def mat(n, col, rug=.5, emi=0):
    if n in MATS: return MATS[n]
    m = bpy.data.materials.new(n); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(col); b.inputs['Roughness'].default_value = rug
    if emi: b.inputs['Emission Color'].default_value = lin(col); b.inputs['Emission Strength'].default_value = emi
    MATS[n] = m; return m
def obj(bm, m, grupo, bisel=0, liso=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('o', me); bpy.context.collection.objects.link(o); me.materials.append(m); o['g'] = grupo
    if liso:
        for p in me.polygons: p.use_smooth = True
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 3; b.limit_method = 'ANGLE'; b.harden_normals = True
    return o
def suave(p, n=6):            # la poligonal, redondeada (Catmull-Rom cerrada)
    q = []
    for i in range(len(p)):
        a, b, c, d = (p[(i + k) % len(p)] for k in (-1, 0, 1, 2))
        for j in range(n):
            t = j / n; q.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in (0, 1)))
    return q
def prisma(pts, off, m, g, bisel=0):
    bm = bmesh.new(); a = [bm.verts.new(p) for p in pts]; b = [bm.verts.new(p + off) for p in pts]; n = len(a)
    bm.faces.new(a); bm.faces.new(b)
    for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    return obj(bm, m, g, bisel, False)
def losa(p, z, h, m, g, bisel=5, n=6): return prisma([suelo(x, y, z) for x, y in (suave(p, n * 3) if n else p)], V((0, 0, -h)), m, g, bisel)
def chapa(p, d, h, m, g, bisel=2, n=0): return prisma([plano(x, y, d) for x, y in (suave(p, n) if n else p)], FW * h, m, g, bisel)
def loft(an, m, g):           # an: anillos de puntos
    bm = bmesh.new(); vs = [[bm.verts.new(p) for p in a] for a in an]; n = len(an[0])
    for a, b in zip(vs, vs[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    bm.faces.new(vs[0]); bm.faces.new(vs[-1]); return obj(bm, m, g)
def curva(s, n=5):            # las secciones, interpoladas
    o = []
    for i in range(len(s) - 1):
        a, b, c, d = s[max(i - 1, 0)], s[i], s[i + 1], s[min(i + 2, len(s) - 1)]
        for j in range(n):
            t = j / n; o.append([.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3) for k in range(len(b))])
    return o + [list(s[-1])]
AN = [2 * math.pi * i / 48 for i in range(48)]
def giro(c, perfil, m, g): return loft([[c + V((r * math.cos(a), r * math.sin(a), z)) for a in AN] for r, z in perfil], m, g)
def disco(x, y, d, rx, ry, h, m, g, n=24): return chapa([(x + rx * math.cos(2 * math.pi * i / n), y + ry * math.sin(2 * math.pi * i / n)) for i in range(n)], d, h, m, g, 1)
def raya(x0, y0, x1, y1, w, d, m, g):
    l = math.hypot(x1 - x0, y1 - y0); nx, ny = -(y1 - y0) / l * w / 2, (x1 - x0) / l * w / 2
    return chapa([(x0 + nx, y0 + ny), (x1 + nx, y1 + ny), (x1 - nx, y1 - ny), (x0 - nx, y0 - ny)], d, 6, m, g, 0)

bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()
cuerpo, claro, negro = mat('cuerpo', '#4a4d54', .5), mat('claro', '#6d7178', .5), mat('negro', '#0c0d10', .7)
rojo, naranja, blanco, metal = mat('rojo', '#e8412c', .6, .25), mat('naranja', '#f08a1c', .6, .35), mat('blanco', '#f4f6f8', .6, .5), mat('metal', '#b9bfc6', .4, .15)
# ---- LA BASE
losa([(6, 555), (25, 505), (85, 462), (150, 445), (195, 580), (232, 628), (322, 668), (333, 722), (235, 710), (145, 686), (60, 640), (15, 592)], -48, 40, cuerpo, 'base', 7, 4)
losa([(572, 352), (622, 362), (702, 402), (754, 470), (770, 540), (744, 586), (706, 570), (712, 535), (690, 490), (660, 425), (612, 378)], -58, 30, cuerpo, 'base', 6, 4)
losa([(140, 455), (250, 418), (365, 385), (440, 372), (590, 360), (668, 425), (676, 475), (632, 514), (541, 536), (540, 537), (335, 592), (333, 592), (235, 600), (150, 565), (116, 505)], 0, 88, cuerpo, 'base', 6, 3)
for k in range(3):            # las tres rayas rojas
    x, y = 14 + k * 24, 548 - k * 9; losa([(x, y), (x + 13, y - 4), (x + 25, y + 32), (x + 13, y + 40)], -45, 4, rojo, 'base', 0, 0)
T, S = suelo(250, 520, 0), suelo(515, 450, 0)
giro(T, [(134, -4), (134, 3), (120, 9), (70, 33), (44, 40)], cuerpo, 'base'); giro(S, [(160, -4), (160, 5), (150, 11), (104, 17)], cuerpo, 'base')
giro(S, [(99, 10), (99, 25), (94, 28), (74, 29)], metal, 'base'); giro(S, [(75, 20), (75, 46), (68, 54), (60, 54)], negro, 'base')
for i in range(9):
    a = i * 2 * math.pi / 9 + .3; giro(S + V((86 * math.cos(a), 86 * math.sin(a), 0)), [(5, 20), (5, 31)], negro, 'base')
losa([(262, 452), (288, 466), (292, 500), (228, 500), (222, 482)], 41, 6, negro, 'base', 0, 0)          # la ranura de la palanca
losa([(284, 457), (316, 497), (306, 498)], 38, 14, blanco, 'base', 0, 0); losa([(270, 452), (286, 458), (294, 471), (283, 467)], 41, 14, rojo, 'base', 0, 0)
for x, y, m in ((399, 537, negro), (386, 562, blanco), (434, 546, blanco)): losa([(x + 13 * math.cos(a), y + 7.5 * math.sin(a)) for a in AN[::3]], 6, 9, m, 'base', 1, 0)
# ---- EL STICK
def yo(y): return prof(515, 450, y)
def seccion(cx, y, a, b, sup=2.0):
    c = plano(cx, y, yo(y)); f = lambda v: math.copysign(abs(v) ** (2 / sup), v)
    return [c + R * a * f(math.cos(t)) + FH * b * f(math.sin(t)) for t in AN]
sec = [(y, (l + r) / 2, (r - l) / 2) for y, l, r in ((372, 476, 544), (352, 458, 560), (332, 470, 552), (300, 477, 546), (262, 478, 548), (222, 465, 550), (190, 449, 548), (160, 432, 545), (130, 419, 534), (104, 415, 526), (70, 418, 520))]
loft([seccion(c, y, a, a * .95) for y, c, a in curva(sec)], cuerpo, 'stick'); loft([seccion(510, y, 45, 45) for y in (430, 372)], negro, 'stick')
loft([[plano(530, y, yo(y)) + R * k * (92 if math.cos(t) < 0 else 105) * math.copysign(abs(math.cos(t)) ** e, math.cos(t)) + FH * k * 88 * math.copysign(abs(math.sin(t)) ** e, math.sin(t)) for t in AN for e in [.95 if math.cos(t) < 0 else .62]] for y, k in ((330, .55), (318, .9), (308, 1), (296, .97), (288, .6))], cuerpo, 'stick')
D = yo(70) - 62; cab = [(388, 80), (394, 52), (418, 24), (470, 9), (508, 18), (527, 40), (527, 78), (516, 117), (479, 128), (456, 101), (428, 95)]
chapa(cab, D, 70, cuerpo, 'stick', 6)
for l in ((430, 27, 473, 118), (488, 18, 509, 112)): raya(*l, 3.4, D - 2, negro, 'stick')

disco(437, 53, D - 5, 17, 17, 8, negro, 'stick'); disco(437, 52, D - 13, 11, 11, 10, claro, 'stick')
chapa([(451, 31), (478, 26), (486, 66), (473, 70)], D - 3, 6, negro, 'stick', 0); chapa([(456, 33), (470, 28), (473, 42), (462, 48)], D - 6, 5, naranja, 'stick', 0); chapa([(467, 56), (481, 40), (484, 57), (474, 68)], D - 6, 5, naranja, 'stick', 0)
chapa([(496, 26), (508, 24), (521, 44), (513, 90), (505, 74)], D - 5, 8, claro, 'stick', 2)
disco(486, 88, D - 5, 6.5, 6.5, 6, blanco, 'stick'); disco(511, 53, D - 9, 5.5, 5.5, 6, blanco, 'stick')
chapa([(391, 78), (424, 92), (446, 100), (444, 124), (426, 134), (409, 122)], D + 16, 60, negro, 'stick', 4)                         # el gatillo asoma por adelante
chapa([(525, 56), (533, 62), (531, 86), (522, 92)], D + 8, 24, claro, 'stick', 2)                             # R3, al costado
# ---- LA PALANCA
def yt(y): return prof(250, 520, y)
sp = [(6, 392, 34, 34), (12, 393, 62, 55), (24, 396, 75, 66), (46, 397, 77, 66), (62, 397, 71, 60), (100, 393, 66, 55), (150, 379, 69, 55), (200, 357, 82, 58), (240, 336, 101, 60), (268, 322, 115, 58), (288, 316, 112, 48), (299, 312, 92, 26)]
loft([[plano(x, y, yt(350)) - U * h * math.sin(t) + FW * p * math.cos(t) for t in AN] for x, y, h, p in curva(sp)], cuerpo, 'palanca')
DP = yt(350)
for p in (((68, 345), (72, 398), (78, 448)), ((250, 256), (255, 330), (246, 420))):
    for (a, b), (c, d) in zip(p, p[1:]): raya(a, b, c, d, 3.4, DP - 62, negro, 'palanca')
loft([[plano(x, y, yt(y)) + R * a * math.cos(t) + FH * 20 * math.sin(t) for t in AN] for x, y, a in ((244, 420, 34), (250, 462, 30), (254, 500, 26))], negro, 'palanca')
for x, y in ((301, 268), (303, 285), (299, 302)): disco(x, y, DP - 20, 5, 9, 30, claro, 'palanca')
disco(272, 387, DP - 66, 12, 9, 10, negro, 'palanca'); disco(272, 386, DP - 72, 8.5, 6, 10, blanco, 'palanca')
# ---- EL RECUADRO: la palanca del otro lado, con lo que en la vista grande queda atras. Unidades: el recorte del diagrama (900 de lado)
q = lambda P: [(x * .87, y * .87) for x, y in P]; r = 'recuadro'
loft([[plano(x * .87, y * .87, 0) - U * .87 * h * math.sin(t) + FW * .87 * p * math.cos(t) for t in AN] for x, y, h, p in curva([(262, 440, 352, 60), (330, 455, 335, 120), (430, 495, 270, 150), (500, 495, 235, 160), (580, 485, 245, 170), (660, 480, 225, 160), (730, 470, 160, 120), (772, 465, 60, 50)])], cuerpo, r)
chapa(q([(150, 850), (300, 740), (345, 830), (170, 880)]), -40, 60, cuerpo, r, 8)
chapa(q([(262, 82), (178, 132), (112, 240), (95, 350), (125, 560), (100, 690), (52, 800), (80, 848), (152, 852), (232, 700), (282, 480), (292, 250)]), -150, 90, claro, r, 14, 3)
raya(*[v * .87 for v in (285, 130, 322, 300)], 8, -160, negro, r)
for x, y in ((140, 290), (190, 392), (222, 500), (122, 625)): disco(x * .87, y * .87, -172, 32, 36, 24, negro, r); disco(x * .87, y * .87, -186, 21, 25, 20, blanco, r)
for x, y in ((452, 325), (446, 482)): disco(x * .87, y * .87, -172, 27, 38, 30, negro, r); disco(x * .87, y * .87, -186, 17, 27, 20, blanco, r)
chapa(q([(492, 500), (540, 470), (690, 452), (715, 500), (700, 590), (540, 640), (492, 610)]), -176, 60, negro, r, 6, 3); chapa(q([(508, 520), (560, 500), (566, 610), (512, 612)]), -196, 40, metal, r, 8); chapa(q([(636, 482), (688, 478), (684, 575), (640, 590)]), -196, 40, metal, r, 8)

# ---- LA CAMARA, LA LUZ, LAS POSES
s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 32; s.cycles.use_denoising = False; s.render.film_transparent = True; s.view_settings.view_transform = 'Standard'
s.render.resolution_x = s.render.resolution_y = 1344; s.render.resolution_percentage = 100; s.render.image_settings.color_mode = 'RGBA'; s.render.threads_mode = 'FIXED'; s.render.threads = 4
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); bpy.context.collection.objects.link(cam); s.camera = cam; cam.data.type = 'ORTHO'; cam.data.ortho_scale = LADO * (1.08 if 'r' in SOLO else 1); cam.data.clip_end = 9000
M = Matrix((R, U, -FW)).transposed().to_4x4(); M.translation = plano(LADO / 2 - 4, LADO / 2 - 24, -3000); cam.matrix_world = M
def sol(dx, dy, dz, e, ang):  # hacia donde alumbra, en los ejes de la camara (derecha, arriba, adelante)
    l = bpy.data.objects.new('l', bpy.data.lights.new('l', 'SUN')); bpy.context.collection.objects.link(l); l.data.energy = e; l.data.angle = ang
    l.rotation_euler = (R * dx + U * dy + FW * dz).to_track_quat('-Z', 'Y').to_euler()
sol(.45, -1, .55, 4.2, .15); sol(-1, -.25, .15, 1.6, .3)
s.world = bpy.data.worlds.new('w'); s.world.use_nodes = True; s.world.node_tree.nodes['Background'].inputs[0].default_value = lin('#c4ccd6'); s.world.node_tree.nodes['Background'].inputs[1].default_value = .75
def pose(ver, pal=0, sx=0, sy=0):
    for o in s.objects:
        if 'g' not in o: continue
        o.hide_render = o['g'] not in ver; o.matrix_world = Matrix()
        if o['g'] == 'palanca': o.matrix_world = Matrix.Translation(T) @ Matrix.Rotation(math.radians(-pal), 4, 'X') @ Matrix.Translation(-T)
        if o['g'] == 'stick': P = S + V((0, 0, 30)); o.matrix_world = Matrix.Translation(P) @ Matrix.Rotation(math.radians(sx), 4, 'Y') @ Matrix.Rotation(math.radians(-sy), 4, 'X') @ Matrix.Translation(-P)
def foto(n):
    if SOLO and n not in SOLO: return
    s.render.filepath = os.path.join(OUT, n + '.png'); bpy.ops.render.render(write_still=True)
todo = ('base', 'stick', 'palanca')
for i, a in enumerate((-13, -6.5, 0, 6.5, 13)): pose(todo, pal=a); foto(f'p{i}')
for j, y in enumerate((-5, 0, 5)):          # 0 = el stick tirado hacia atras
    for i, x in enumerate((-5, 0, 5)): pose(todo, sx=x, sy=y); foto(f's{j}{i}')
pose(('recuadro',)); foto('r')

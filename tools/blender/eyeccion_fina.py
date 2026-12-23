# LA EYECCION FINA (23/12/2026, UPGRADE): el piloto, el asiento y el paracaidas para src/render/eyeccion_nueva.js.
#
#   SALIDA=/carpeta blender --background --factory-startup --python tools/blender/eyeccion_fina.py
#
# No hornea luz ni color. Cada pixel: R, G = la normal en el espacio de la camara (x, arriba) · B = material (4 bits altos) y rincones (4 bajos).
# El juego le pone la pintura de cada bando y la ilumina con el clima. Escribe $SALIDA/eyeccion.png y $SALIDA/puntos.json (donde nace cada cuerda
# en el ruedo de la tela), y nada en el proyecto.
#
# EL ASIENTO es el ESCAPAC I de Douglas, el de los A-4B y A-4C (ejectionsite.com/escapacfr.htm y escapac_I.htm): cuba de chapa gris remachada,
# cabezal que sale en cuña, manija de cortina amarilla y negra adelante del cabezal, almohadon de respaldo y cincha. Super Etendard y Dagger
# llevaban Martin-Baker: por ahora, el mismo dibujo. LA TELA: 28 gajos (la C-9 de 28 pies), de a dos por color. SIMPLIFICADO: el diametro inflado
# y el largo de las cuerdas estan achicados respecto del piloto, para que el se vea.
import bpy, bmesh, json, math, os, sys
from mathutils import Matrix, Vector as V
import numpy as np
SAL = os.environ.get('SALIDA') or sys.exit('falta SALIDA'); os.makedirs(SAL, exist_ok=True)
PM = 36                                     # pixeles por metro
TW, TH, PW, PH = 216, 150, 108, 137         # la celda de la tela y la del piloto
TRAJE, PANT, CHALECO, CASCO, VISOR, MASCARA, PIEL, NEGRO, GAJO1, GAJO2, CHAPA, CHAPA2, MANIJA, CINCHA, BOLSO = range(1, 16)
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
raiz = None

MATS = {}
def mat(i):
    if i in MATS: return MATS[i]
    tela = i in (GAJO1, GAJO2)
    m = bpy.data.materials.new('m%d' % i); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); L = m.node_tree.links; m.use_backface_culling = False
    out = n.new('ShaderNodeOutputMaterial'); g = n.new('ShaderNodeNewGeometry'); vt = n.new('ShaderNodeVectorTransform')
    vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'; L.new(g.outputs['Normal'], vt.inputs[0])
    vm = n.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'; vm.inputs[1].default_value = vm.inputs[2].default_value = (.5, .5, .5); L.new(vt.outputs[0], vm.inputs[0])
    se = n.new('ShaderNodeSeparateXYZ'); L.new(vm.outputs[0], se.inputs[0])
    ao = n.new('ShaderNodeAmbientOcclusion'); ao.inputs['Distance'].default_value = .9 if tela else .30; ao.samples = 16
    ocl = ao.outputs['AO']
    if tela:                                # el adentro de la tela, en sombra
        mx = n.new('ShaderNodeMath'); mx.operation = 'MULTIPLY_ADD'; L.new(g.outputs['Backfacing'], mx.inputs[0]); mx.inputs[1].default_value = -.55; mx.inputs[2].default_value = 1
        ml = n.new('ShaderNodeMath'); ml.operation = 'MULTIPLY'; L.new(ao.outputs['AO'], ml.inputs[0]); L.new(mx.outputs[0], ml.inputs[1]); ocl = ml.outputs[0]
    co = n.new('ShaderNodeCombineXYZ'); L.new(se.outputs[0], co.inputs[0]); L.new(se.outputs[1], co.inputs[1]); L.new(ocl, co.inputs[2])
    em = n.new('ShaderNodeEmission'); L.new(co.outputs[0], em.inputs['Color'])
    em2 = n.new('ShaderNodeEmission'); em2.inputs['Color'].default_value = (i / 15,) * 3 + (1,)
    ms = n.new('ShaderNodeMixShader'); val = n.new('ShaderNodeValue'); val.name = 'PASE'; val.outputs[0].default_value = 0
    L.new(val.outputs[0], ms.inputs[0]); L.new(em.outputs[0], ms.inputs[1]); L.new(em2.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], out.inputs[0])
    MATS[i] = m; return m
def pone(bm, ids, liso=True, sub=0, corta=None):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    for i in (ids if isinstance(ids, (list, tuple)) else [ids]): me.materials.append(mat(i))
    if liso:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('o', me); sc.collection.objects.link(o); o.parent = raiz
    if sub: s = o.modifiers.new('s', 'SUBSURF'); s.levels = s.render_levels = sub
    if corta: e = o.modifiers.new('e', 'EDGE_SPLIT'); e.split_angle = math.radians(corta)
    return o
# x = la derecha · y = adelante (se aleja de la camara) · z = arriba
def tubo(i, pts, rad, ancho=1.0, lado=(1, 0, 0), n=12, sub=1):
    P = [V(p) for p in pts]; bm = bmesh.new(); an = []; u = V(lado)
    for k, p in enumerate(P):
        t = (P[min(k + 1, len(P) - 1)] - P[max(k - 1, 0)]).normalized(); u = u - t * u.dot(t); u = u.normalized() if u.length > 1e-5 else t.orthogonal().normalized(); v = t.cross(u)
        an.append([bm.verts.new(p + u * math.cos(a) * rad[k] * ancho + v * math.sin(a) * rad[k]) for a in (2 * math.pi * q / n for q in range(n))])
    for a, b in zip(an, an[1:]):
        for q in range(n): bm.faces.new((a[q], a[(q + 1) % n], b[(q + 1) % n], b[q]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); return pone(bm, i, sub=sub)
def elip(i, c, r, giro=None):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=20, v_segments=12, radius=1); M = Matrix.Translation(c) @ (giro or Matrix.Identity(4)) @ Matrix.Diagonal((*r, 1)); bmesh.ops.transform(bm, matrix=M, verts=bm.verts); return pone(bm, i)
def caja(i, c, d, giro=None, bisel=.0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ (giro or Matrix.Identity(4)) @ Matrix.Diagonal((*d, 1)), verts=bm.verts)
    if bisel: bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bisel, segments=2, affect='EDGES')
    return pone(bm, i, liso=bool(bisel), corta=40 if bisel else None)
def prisma(i, perfil, x0, x1):              # un perfil (y, z) estirado a lo ancho
    bm = bmesh.new(); a = [bm.verts.new((x0, y, z)) for y, z in perfil]; b = [bm.verts.new((x1, y, z)) for y, z in perfil]; n = len(perfil); bm.faces.new(a); bm.faces.new(b[::-1])
    for k in range(n): bm.faces.new((a[k], b[k], b[(k + 1) % n], a[(k + 1) % n]))
    return pone(bm, i, False)
def ik(a, c, l1, l2, polo):
    a, c = V(a), V(c); d = c - a; L = min(d.length, (l1 + l2) * .998); d.normalize(); x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); p = V(polo) - d * V(polo).dot(d); p.normalize(); return a + d * x + p * h, a + d * L
def miembro(i, a, c, l1, l2, polo, ra, rj, rb):
    j, b = ik(a, c, l1, l2, polo); a = V(a); f = lambda p, q, t: p + (q - p) * t
    tubo(i, [a, f(a, j, .45), f(a, j, .85), j, f(j, b, .16), f(j, b, .48), b], [ra, ra * .98, rj, rj * 1.04, rj, (rj + rb) / 2 * 1.12, rb]); return j, b

# ---------------- EL PILOTO: la cadera en el origen, de espaldas a la camara ----------------
def piloto(pose):
    P = dict(manos=[(-.20, .02, 1.02), (.20, .02, 1.02)], codos=[(-1, -.1, -.3), (1, -.1, -.3)], pies=[(-.13, .08, -.90), (.12, .14, -.86)], rod=(0, 1, .2), cab=.12, inc=.0)
    if pose == 'sentado': P.update(manos=[(-.09, .30, .30), (.09, .30, .30)], codos=[(-1, -.3, -.6), (1, -.3, -.6)], pies=[(-.12, .62, -.42), (.12, .62, -.42)], rod=(0, .5, 1), cab=-.05)
    if pose == 'agua': P.update(manos=[(-.52, .16, .30), (.50, .24, .34)], codos=[(-1, -.4, .2), (1, -.4, .2)], pies=[(-.16, .2, -.80), (.16, .3, -.74)], cab=-.10)
    if pose == 'agua2': P.update(manos=[(-.46, .20, .26), (.30, .10, 1.10)], codos=[(-1, -.4, .2), (1, -.2, .1)], pies=[(-.16, .3, -.76), (.16, .2, -.80)], cab=-.12)
    if pose == 'rodilla': P.update(manos=[(-.24, .34, .02), (.30, .22, .12)], codos=[(-1, -.5, -.1), (1, -.5, 0)], pies=[(-.16, .36, -.50), (.15, -.42, -.46)], rodi=[(0, 1, .6), (0, .8, -1)], inc=.30, cab=.35)
    if pose == 'parado': P.update(manos=[(-.30, .24, .30), (.34, .10, .02)], codos=[(-1, -.5, -.2), (1, -.6, -.2)], pies=[(-.17, .04, -.92), (.17, -.02, -.92)], inc=.05, cab=.05)
    s, c = math.sin(P['inc']), math.cos(P['inc']); e = lambda x, y, z: V((x, y * c + z * s, z * c - y * s))   # inclinado hacia adelante
    for k, l in enumerate((-1, 1)):
        rod = P.get('rodi', [P['rod']] * 2)[k]; j, b = miembro(PANT, (l * .105, 0, -.03), P['pies'][k], .46, .44, rod, .100, .072, .054); d = (b - j).normalized()
        ad = V((0, 1, -.25)) - d * V((0, 1, -.25)).dot(d); ad.normalize(); tubo(NEGRO, [b - d * .14, b, b + d * .045], [.066, .062, .058], n=10); tubo(NEGRO, [b + d * .035 - ad * .07, b + d * .045, b + d * .055 + ad * .11, b + d * .06 + ad * .19], [.045, .058, .052, .032], n=10, ancho=1.0)
        tubo(CINCHA, [e(l * .17, 0, .02), e(l * .13, -.10, -.09), e(l * .04, -.02, -.16)], [.026] * 3, n=8, sub=0)   # la cincha de la pierna
    est = [(-.10, .150, .110), (.0, .165, .120), (.13, .150, .108), (.28, .175, .122), (.42, .198, .125), (.52, .175, .105), (.58, .085, .075)]   # (alto, medio ancho, medio hondo)
    bm = bmesh.new(); n = 18; an = [[bm.verts.new(e(math.cos(a) * w, math.sin(a) * h, z)) for a in (2 * math.pi * k / n for k in range(n))] for z, w, h in est]
    for a, b in zip(an, an[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bm.faces.new(an[0]); bm.faces.new(an[-1]); pone(bm, TRAJE, sub=1)
    # EL CHALECO: el flotador al cuello y los dos lobulos de la cintura; en el agua, inflado
    inf = 1.45 if pose.startswith('agua') else 1.0
    tubo(CHALECO, [e(-.12, .12, .22), e(-.155, .125, .38), e(-.13, .06, .55), e(0, -.085 * inf, .60), e(.13, .06, .55), e(.155, .125, .38), e(.12, .12, .22)], [.045 * inf, .058 * inf, .055 * inf, .050 * inf, .055 * inf, .058 * inf, .045 * inf], n=10)
    for l in (-1, 1): elip(CHALECO, e(l * .165, .02, .13), (.055 * inf, .10 * inf, .075 * inf))
    for l in (-1, 1): tubo(CINCHA, [e(l * .10, .125, .0), e(l * .085, .15, .25), e(l * .11, .09, .50), e(l * .12, -.02, .57), e(l * .10, -.115, .45), e(l * .03, -.135, .25), e(-l * .08, -.125, .02)], [.024] * 7, n=8, sub=0, ancho=1.0)
    tubo(CINCHA, [e(-.175, 0, .03), e(-.10, -.125, .03), e(.10, -.125, .03), e(.175, 0, .03)], [.030] * 4, n=8, sub=0)
    if pose != 'sentado': caja(CINCHA, e(0, -.155, .30), (.26, .07, .34), Matrix.Rotation(-P['inc'], 4, 'X'), .025)     # el arnes con la mochila del paracaidas, ya vacia
    # LA CABEZA: casco, visor bajo, mascara y manguera
    h = e(0, .015, .60); G = Matrix.Rotation(-(P['inc'] + P['cab']), 4, 'X'); q = lambda x, y, z: h + G @ V((x, y, z)); tubo(PIEL, [h - V((0, 0, .04)), q(0, .01, .08)], [.060, .062], n=10)
    elip(CASCO, q(0, 0, .185), (.138, .158, .150), G); elip(CASCO, q(0, -.02, .110), (.128, .130, .095), G)
    for l in (-1, 1): elip(CASCO, q(l * .125, .0, .135), (.028, .062, .070), G)
    elip(VISOR, q(0, .062, .180), (.122, .112, .072), G); elip(MASCARA, q(0, .130, .070), (.060, .062, .068), G); elip(PIEL, q(0, .085, .095), (.090, .075, .075), G)
    tubo(MASCARA, [q(0, .18, .04), q(.05, .20, -.08), e(.09, .17, .32)], [.026] * 3, n=8)
    for k, l in enumerate((-1, 1)):
        ho = e(l * .205, 0, .50); j, b = miembro(TRAJE, ho, P['manos'][k], .30, .28, P['codos'][k], .074, .056, .042); elip(TRAJE, ho, (.080, .076, .076)); d = (b - j).normalized(); elip(NEGRO, b + d * .035, (.046, .044, .052))
        # LOS TIRANTES, del hombro al anillo de las cuerdas
        if pose == 'cuelga': tubo(CINCHA, [e(l * .115, -.01, .56), V((l * .17, 0, .82)), V((l * .20, 0, 1.12))], [.020, .017, .017], n=6, sub=0)

# ---------------- EL ESCAPAC ----------------
def asiento(vacio):
    # las dos chapas del costado en un solo perfil: cuba, respaldo que sube angostandose y el cabezal
    perfil = [(-.16, -.30), (.42, -.30), (.46, -.10), (.30, -.04), (.02, .06), (-.02, .50), (-.03, .76), (-.03, 1.06), (-.22, 1.03), (-.25, .80), (-.17, .60)]
    for l in (-1, 1): prisma(CHAPA2, perfil, l * .255 - .014, l * .255 + .014)
    caja(CHAPA, (0, -.135, .22), (.50, .035, 1.0)); caja(CHAPA, (0, .13, -.27), (.50, .56, .05)); caja(CHAPA, (0, .43, -.20), (.50, .03, .16))
    prisma(CHAPA2, [(-.03, .74), (-.03, 1.07), (-.09, 1.10), (-.23, 1.04), (-.26, .80)], -.19, .19)                      # el cabezal en cuña
    for l in (-1, 1): tubo(NEGRO, [(l * .10, .0, .74), (l * .10, .01, 1.0)], [.055, .055], n=10)                        # los almohadones de la cabeza
    # la manija de la cortina: un arco amarillo con franjas negras adelante del cabezal
    arco = [V((.17 * math.sin(a), .04 + .11 * math.cos(a), 1.08)) for a in (-1.5, -1.1, -.7, -.3, .1, .5, .9, 1.3, 1.5)]
    for k, (a, b) in enumerate(zip(arco, arco[1:])): tubo(NEGRO if k % 2 else MANIJA, [a, b], [.026, .026], n=8, sub=0)
    tubo(MANIJA, [(-.06, .42, -.12), (0, .43, -.05), (.06, .42, -.12)], [.022] * 3, n=8, sub=0)                          # la de abajo, entre las piernas
    tubo(CHAPA, [(0, -.20, -.42), (0, -.20, .70)], [.060, .060], n=14, sub=0); tubo(NEGRO, [(0, -.20, -.46), (0, -.20, -.41)], [.072, .066], n=14, sub=0)   # el cohete, atras
    for l in (-1, 1): caja(CHAPA, (l * .20, -.165, .20), (.05, .04, 1.05))                                             # las guias
    for z in (-.15, .1, .35, .6): caja(CHAPA2, (0, -.158, z), (.44, .014, .03))
    if vacio:
        caja(CINCHA, (0, -.085, .30), (.40, .07, .58), None, .03); caja(BOLSO, (0, .13, -.20), (.42, .48, .10), None, .03)
        for l in (-1, 1): tubo(CINCHA, [(l * .10, -.04, .56), (l * .15, .06, .36), (l * .13, .16, .18), (l * .20, .24, -.02)], [.022] * 4, n=8, sub=0)

def cabina():                               # la burbuja del Skyhawk con su marco, entera, cuando vuela por el aire
    n, m = 14, 12; bm = bmesh.new(); g = [[bm.verts.new((.34 * math.cos(math.pi * a / m) * (1 - .55 * abs(2 * b / n - 1) ** 2.4), 1.5 * (b / n - .5), .40 * math.sin(math.pi * a / m) * (1 - .60 * abs(2 * b / n - 1) ** 2.2) - .12)) for a in range(m + 1)] for b in range(n + 1)]
    for p, q in zip(g, g[1:]):
        for a in range(m): bm.faces.new((p[a], p[a + 1], q[a + 1], q[a]))
    borde = [v.co.copy() for v in [f[0] for f in g] + [f[-1] for f in g][::-1]]; arco = [v.co.copy() for v in g[4]]; pone(bm, VISOR)
    tubo(CHAPA2, borde + borde[:1], [.032] * (len(borde) + 1), n=6, sub=0); tubo(CHAPA2, arco, [.030] * len(arco), n=6, sub=0)

# ---------------- LA TELA ----------------
R, CUERDA, ARCO = 2.10, 3.95, 1.62          # radio inflado, largo de cuerda (del anillo al ruedo) y cuanto se cierra abajo
CONFL = 1.12                                # el anillo donde se juntan las cuerdas, sobre la cadera
def tela(f=1.0, resp=0.0, cae=0.0):
    """`f` 0..1: de tira a inflada · `resp`: la respiracion · `cae` 0..1: se desarma en el piso. Devuelve las 28 puntas del ruedo."""
    N, SUB, M = 28, 4, 26; cols = N * SUB; bm = bmesh.new(); r, z = [], []; S = R * 1.50 / M; alto = 0
    for i in range(M + 1):
        u = i / M; th = .055 + u * ARCO; bola = math.sin(th); g = (.085 + .915 * f ** 1.2) * (1 - (1 - f) * .55 * u ** 1.5) * (1 + .035 * resp * u); r.append(R * bola * g)
        if i: alto -= math.sqrt(max((S * .10 if th < 1.5 else -S * .15) ** 2 * (1 if th < 1.5 else -1), S * S - (r[i] - r[i - 1]) ** 2)) * (.86 if f > .9 else 1) if th < 1.52 else S * .55
        z.append(alto)
    rs = r[-1]; ruedo = CONFL + math.sqrt(max(.1, CUERDA ** 2 - rs ** 2)); sube = ruedo - z[-1]; vs, puntas = [], []
    for i in range(M + 1):
        u = i / M; fila = []
        for c in range(cols):
            a = 2 * math.pi * c / cols; w = abs(math.sin(a * N / 2)); arr = (1 - f) * .42 * math.sin(a * 5 + u * 4) * min(1, u * 3) + (1 - f) * .22 * math.sin(a * 11 - u * 7)
            rr = r[i] * (1 + .060 * w * min(1, u * 1.6) + arr) + .02 * resp * u * math.sin(a * 2 + 1) * R; zz = z[i] + sube + (.13 * w * u ** 9 * f)
            p = V((rr * math.cos(a), rr * math.sin(a), zz))
            if cae:                          # vuelca para atras y a la derecha, se aplasta contra el agua y queda arrugada
                k = cae; p.z -= CONFL; fi = (k ** 1.15) * 1.25; p.y, p.z = p.y * math.cos(fi) + p.z * math.sin(fi), p.z * math.cos(fi) - p.y * math.sin(fi)
                arru = .16 * math.sin(p.x * 3.1 + p.y * 1.7) + .11 * math.sin(p.y * 4.3 - p.x * 2.1 + 1) + .06 * math.sin(p.x * 8.3 + p.y * 6.1); p.x = p.x * (1 - .10 * k) + .55 * k; p.z = p.z * (1 - k) ** 1.25 + (CONFL * (1 - k)); p.z = max(.03 + max(0, .16 + arru) * k * (1.5 - .8 * k), p.z + arru * k); p.y *= 1 - .25 * k
            fila.append(bm.verts.new(p))
            if i == M and c % SUB == 0: puntas.append(p.copy())
        vs.append(fila)
    for i in range(M):
        for c in range(cols):
            q = bm.faces.new((vs[i][c], vs[i][(c + 1) % cols], vs[i + 1][(c + 1) % cols], vs[i + 1][c])); q.material_index = (c // SUB // 2) % 2; q.smooth = True
    for q in bm.faces: q.normal_update()
    # (la normal de afuera, a mano: recalc_face_normals se confunde con una tela abierta)
    me = bpy.data.meshes.new('tela'); bm.normal_update(); cen = V((0, 0, sube + z[-1] * .6)); bm.faces.ensure_lookup_table(); mal = sum(1 for q in bm.faces if q.normal.dot(q.calc_center_median() - cen) < 0) if not cae else 0
    if mal > len(bm.faces) / 2 or cae: bmesh.ops.reverse_faces(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free(); me.materials.append(mat(GAJO1)); me.materials.append(mat(GAJO2)); o = bpy.data.objects.new('tela', me); sc.collection.objects.link(o); o.parent = raiz
    return puntas

# ---------------- la camara ----------------
cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam; cam.data.type = 'ORTHO'
r = sc.render; r.engine = 'CYCLES'; sc.cycles.use_denoising = False; r.film_transparent = True; r.resolution_percentage = 100; r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'
sc.world = sc.world or bpy.data.worlds.new('w'); sc.view_settings.view_transform = 'Raw'
def lee(w, h):
    r.filepath = f'{SAL}/_t.png'; bpy.ops.render.render(write_still=True); im = bpy.data.images.load(r.filepath); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'
    a = np.empty(w * h * 4, 'f4'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h, w, 4)[::-1]
def foto(w, h, cz, mira):
    """`cz`: la altura del centro del cuadro · `mira`: grados que la camara mira para ARRIBA. Devuelve la celda y como proyectar."""
    a = math.radians(mira); d = V((0, math.cos(a), math.sin(a))); up = V((0, -math.sin(a), math.cos(a))); c = V((0, 0, cz)); cam.matrix_world = Matrix.Translation(c - d * 20) @ Matrix((V((1, 0, 0)), up, -d)).transposed().to_4x4()
    r.resolution_x, r.resolution_y = w, h; cam.data.ortho_scale = max(w, h) / PM; bpy.context.view_layer.update(); res = []
    for pase in (0, 1):
        for m in MATS.values(): m.node_tree.nodes['PASE'].outputs[0].default_value = pase
        sc.cycles.samples = 1 if pase else 24; r.filter_size = .01 if pase else 1.0; res.append(lee(w, h))
    A, B = res; al = np.maximum(A[..., 3:4], 1e-3); A = np.where(A[..., 3:4] > .02, A[..., :3], (.5, .5, .8)); ide = np.round(B[..., 0] * 15) * (B[..., 3] > .5)
    out = np.zeros((h, w, 4), 'f4'); si = ide > 0; out[..., 0] = np.where(si, A[..., 0], 0); out[..., 1] = np.where(si, A[..., 1], 0)
    out[..., 2] = np.where(si, (ide * 16 + np.clip(np.round(A[..., 2] * 15), 0, 15)) / 255, 0); out[..., 3] = si
    return out, lambda p: ((p - c).dot(V((1, 0, 0))) * PM + w / 2, h / 2 - (p - c).dot(up) * PM)
def limpia():
    global raiz
    for o in [o for o in bpy.data.objects if o is not cam]: bpy.data.objects.remove(o)
    raiz = bpy.data.objects.new('r', None); sc.collection.objects.link(raiz)

hoja = np.zeros((TH * 2 + PH * 2, TW * 8, 4), 'f4'); PUNTOS = []
SOLO = os.environ.get('SOLO')
# 0-5 se abre · 6-9 respira · 10-15 cae
TELAS = [dict(f=q) for q in (0, .10, .28, .52, .78, 1.0)] + [dict(resp=q) for q in (0, 1, 0, -1)] + [dict(cae=q) for q in (.12, .30, .48, .66, .82, .94)]
for k, t in enumerate(TELAS):
    limpia(); pu = tela(**t); zs = [v.co.z for v in raiz.children[0].data.vertices]; cel, pr = foto(TW, TH, (min(zs) + max(zs)) / 2 + (.25 if t.get('cae', 0) > .6 else 0), -13 if 'cae' in t else 7); hoja[(k // 8) * TH:(k // 8 + 1) * TH, (k % 8) * TW:(k % 8 + 1) * TW] = cel
    PUNTOS.append([[round(v, 1) for v in pr(p)] for p in pu] + [[round(v, 1) for v in pr(V((0, 0, 0 if 'cae' in t else CONFL)))]])
# 0-6 colgado, de espaldas a perfil · 7, 8 en el agua · 9 rodilla · 10 parado · 11-15 en el asiento, volcandose para atras · 16-27 el asiento vacio · 28 el bolso · 29-31 la cabina que vuela
CZ = [.05] * 7 + [.25] * 2 + [.35, .25] + [.30] * 17 + [0] * 4
CUADROS = [('cuelga', a * 15) for a in range(7)] + [('agua', 0), ('agua2', 0), ('rodilla', 25), ('parado', 25)] + [('sentado', a) for a in (0, 14, 28, 42, 56)] + [('vacio', a * 30) for a in range(12)] + [('bolso', 0)] + [('cabina', a) for a in (20, 75, 130)]
for k, (q, a) in enumerate(CUADROS):
    limpia()
    if q == 'sentado':
        asiento(False); ya = set(raiz.children); piloto('sentado')
        for o in set(raiz.children) - ya: o.location.y += .16   # (sentado contra el respaldo, con el casco adelante del cabezal)
    elif q == 'vacio': asiento(True)
    elif q == 'bolso': caja(BOLSO, (0, 0, 0), (.42, .30, .26), None, .05); caja(MANIJA, (0, -.155, .03), (.43, .012, .05)); caja(CINCHA, (0, 0, .15), (.06, .32, .02))
    elif q == 'cabina': cabina()
    else: piloto(q)
    cen = Matrix.Translation((0, 0, .30)); g = math.radians(a)
    raiz.matrix_world = cen @ Matrix.Rotation(-.85, 4, 'Z') @ Matrix.Rotation(g, 4, 'X') @ cen.inverted() if q in ('sentado', 'vacio') else Matrix.Rotation(.9, 4, 'Z') @ Matrix.Rotation(g, 4, 'Y') if q == 'cabina' else Matrix.Rotation(-g, 4, 'Z')
    cel, pr = foto(PW, PH, CZ[k], -14 if q in ('agua', 'agua2', 'rodilla', 'parado') else -4); y = TH * 2 + (k // 16) * PH; x = (k % 16) * PW; hoja[y:y + PH, x:x + PW] = cel
im = bpy.data.images.new('h', hoja.shape[1], hoja.shape[0], alpha=True); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'; im.pixels.foreach_set(hoja[::-1].ravel()); im.filepath_raw = f'{SAL}/eyeccion.png'; im.file_format = 'PNG'; im.save()
json.dump(PUNTOS, open(f'{SAL}/puntos.json', 'w')); print('LISTO', hoja.shape)

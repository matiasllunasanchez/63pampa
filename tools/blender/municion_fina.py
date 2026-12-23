# LA MUNICION FINA (23/12/2026, UPGRADE): bombas, tanque y misiles de buque para render/municion_nueva.js.
#
#   SALIDA=/carpeta blender --background --factory-startup --python tools/blender/municion_fina.py
#
# No hornea luz: guarda el COLOR (arriba) y la NORMAL en el espacio de la camara (abajo), y el juego la ilumina con el sol, el
# cielo y el contraluz de cada clima. Filas = municion, columnas = angulo entre el eje y la mirada, de 0 a 90 cada 10:
#   mk17, brp, tanque, paracaidas   vistas DE COLA que se tumban con la nariz para ABAJO (lo que cae alejandose)
#   seacat, seawolf, seadart, misil vistas DE NARIZ que se tumban con la nariz para ARRIBA (lo que viene hacia vos: el juego las gira hacia donde apuntan)
# Escribe $SALIDA/fina.png y nada en el proyecto. Medidas: Sea Cat 1,48 m x 19 cm, 65 cm de ala; Sea Wolf 1,9 m x 18 cm, 45 cm
# (navweaps, Wikipedia). Las de las bombas y las pinturas son las del modelo que ya usaba el juego (modelos_partes.py).
import bpy, bmesh, math, os, sys
from mathutils import Matrix, Vector
import numpy as np
SAL = os.environ.get('SALIDA') or sys.exit('falta SALIDA'); os.makedirs(SAL, exist_ok=True)
F, NV = 96, 10
sc = bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]; return [v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in c]
MATS = {}
def mat(h):
    if h in MATS: return MATS[h]
    m = bpy.data.materials.new(h); m.use_nodes = True; n = m.node_tree.nodes; n.clear(); L = m.node_tree.links
    out = n.new('ShaderNodeOutputMaterial'); em = n.new('ShaderNodeEmission'); ao = n.new('ShaderNodeAmbientOcclusion')
    ao.inputs['Distance'].default_value = .35; ao.inputs['Color'].default_value = (*lin(h), 1)
    mez = n.new('ShaderNodeMix'); mez.data_type = 'RGBA'; mez.inputs[0].default_value = .7
    mez.inputs[6].default_value = (*lin(h), 1); L.new(ao.outputs['Color'], mez.inputs[7]); L.new(mez.outputs[2], em.inputs['Color'])
    em2 = n.new('ShaderNodeEmission'); g = n.new('ShaderNodeNewGeometry'); vt = n.new('ShaderNodeVectorTransform')
    vt.vector_type = 'NORMAL'; vt.convert_from = 'WORLD'; vt.convert_to = 'CAMERA'; L.new(g.outputs['Normal'], vt.inputs[0])
    vm = n.new('ShaderNodeVectorMath'); vm.operation = 'MULTIPLY_ADD'; vm.inputs[1].default_value = vm.inputs[2].default_value = (.5, .5, .5)
    L.new(vt.outputs[0], vm.inputs[0]); L.new(vm.outputs[0], em2.inputs['Color'])
    ms = n.new('ShaderNodeMixShader'); val = n.new('ShaderNodeValue'); val.name = 'PASE'; val.outputs[0].default_value = 0
    L.new(val.outputs[0], ms.inputs[0]); L.new(em.outputs[0], ms.inputs[1]); L.new(em2.outputs[0], ms.inputs[2]); L.new(ms.outputs[0], out.inputs[0])
    MATS[h] = m; return m
def malla(bm, col, liso=True):
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('m'); bm.to_mesh(me); bm.free()
    if liso:
        for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new('o', me); me.materials.append(mat(col)); sc.collection.objects.link(o); return o
# el eje es Z: la nariz en -Z, la cola en +Z (metros)
def torno(col, perfil, seg=32, tapas=True, x0=0, y0=0):
    bm = bmesh.new(); an = [[bm.verts.new((x0 + r * math.cos(a * 2 * math.pi / seg), y0 + r * math.sin(a * 2 * math.pi / seg), z)) for a in range(seg)] for z, r in perfil]
    for p, q in zip(an, an[1:]):
        for i in range(seg): bm.faces.new((p[i], p[(i + 1) % seg], q[(i + 1) % seg], q[i]))
    if tapas: bm.faces.new(an[0]); bm.faces.new(an[-1])
    o = malla(bm, col); md = o.modifiers.new('e', 'EDGE_SPLIT'); md.split_angle = math.radians(40); return o
def placa(col, pts, ang, e=.02):   # pts = [(radio, z)]
    bm = bmesh.new(); c, s = math.cos(ang), math.sin(ang); v = lambda u, z, w: bm.verts.new((c * u - s * w, s * u + c * w, z))
    a = [v(u, z, -e / 2) for u, z in pts]; b = [v(u, z, e / 2) for u, z in pts]; bm.faces.new(a[::-1]); bm.faces.new(b); n = len(pts)
    for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    return malla(bm, col, False)
def caja(col, c, d):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.transform(bm, matrix=Matrix.Translation(c) @ Matrix.Diagonal((*d, 1)), verts=bm.verts); return malla(bm, col, False)
X4 = [math.pi / 4 + i * math.pi / 2 for i in range(4)]; C4 = [i * math.pi / 2 for i in range(4)]

def mk17():
    v, o = '#6f7449', '#4a4e34'
    torno('#b9bbab', [(-1.32, .03), (-1.26, .055), (-1.14, .065)])
    torno(v, [(-1.16, .07), (-1.07, .15), (-.93, .22), (-.76, .272), (-.56, .30), (-.30, .305), (.34, .305), (.55, .285), (.78, .22), (1.0, .15), (1.16, .12)])
    torno('#e0b838', [(-.86, .249), (-.74, .280)], tapas=False); torno('#a8432e', [(-1.02, .185), (-.98, .204)], tapas=False)
    for a in X4: placa(v, [(.12, .62), (.29, .84), (.29, 1.2), (.10, 1.2)], a, .028)
    for z0, z1, c in ((.86, 1.2, v),): torno(c, [(z0, .300), (z1, .300), (z1, .272), (z0, .272), (z0, .300)], tapas=False)   # el aro de la cola
    torno('#2c2f22', [(1.15, .1), (1.17, .06)])
    for z in (-.25, .2): caja(o, (0, .33, z), (.05, .07, .12))
def brp(abierto=False):
    v, o = '#59633f', '#3c412c'
    torno('#a3a596', [(-1.24, .03), (-1.1, .055)])
    torno(v, [(-1.12, .06), (-1.0, .13), (-.82, .19), (-.6, .228), (-.4, .235), (.42, .235), (.6, .225), (1.18, .20)])
    torno('#e0b838', [(-.66, .222), (-.58, .234)], tapas=False)
    torno('#8d9079', [(.60, .232), (.66, .230)], tapas=False); torno('#2b2e20', [(1.17, .19), (1.19, .12)])
    for a in X4: placa(o, [(.2, .74), (.36, .92), (.36, 1.18), (.18, 1.18)], a, .026)
    for z in (-.22, .18): caja(o, (0, .26, z), (.05, .06, .1))
def tanque():
    g = '#a9aea6'
    torno(g, [(-2.1, .02), (-1.95, .10), (-1.6, .22), (-1.1, .315), (-.5, .35), (.4, .35), (1.0, .30), (1.6, .18), (1.95, .07), (2.0, .02)])
    torno('#7c827b', [(-.52, .353), (-.48, .353)], tapas=False); torno('#7c827b', [(.38, .353), (.42, .353)], tapas=False)
    for a in (0, math.pi, -math.pi / 2): placa(g, [(.12, 1.35), (.48, 1.75), (.48, 2.02), (.05, 2.0)], a, .03)
    caja('#6d726c', (0, .36, 0), (.08, .06, .5))
def paracaidas():   # la cruz de tela con sus gajos; la boca mira a la bomba (-Z); el origen es la boca
    seg, an = 48, 7; 
    for g in range(8):
        bm = bmesh.new(); gr = []
        for j in range(an):
            u = j / (an - 1); th = u * 1.42; fila = []
            for i in range(7):
                a = (g + i / 6) * math.pi / 4; inf = 1 + .055 * math.sin(i / 6 * math.pi); r = .95 * math.sin(th + .12) * inf; fila.append(bm.verts.new((r * math.cos(a), r * math.sin(a), .62 * math.cos(th) * inf)))
            gr.append(fila)
        for p, q in zip(gr, gr[1:]):
            for i in range(6): bm.faces.new((p[i], p[i + 1], q[i + 1], q[i]))
        malla(bm, '#b4513a' if g % 4 == 1 else '#d6ccae' if g % 2 else '#c4b998')
    for g in range(8):
        a = g * math.pi / 4; p, q = Vector((.94 * math.cos(a), .94 * math.sin(a), .09)), Vector((0, 0, -1.45)); d = q - p; bm = bmesh.new()
        bmesh.ops.create_cone(bm, segments=5, radius1=.012, radius2=.012, depth=d.length); bmesh.ops.transform(bm, matrix=Matrix.Translation((p + q) / 2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4(), verts=bm.verts); malla(bm, '#5b5a4c')
def seacat():   # gordito, alas grandes en flecha a media eslora y cuatro aletas chicas a 45 grados, con las bengalas de guia en dos
    b, o = '#d5d3c4', '#4b4d49'
    torno(o, [(-.74, .012), (-.66, .05), (-.55, .078)]); torno(b, [(-.55, .078), (-.42, .092), (-.3, .095), (.62, .095), (.74, .082)])
    torno('#8f3a2a', [(-.34, .0965), (-.30, .0975)], tapas=False); torno('#1c1a18', [(.735, .07), (.75, .04)])
    for a in C4: placa(b, [(.09, -.22), (.325, .06), (.325, .18), (.09, .2)], a, .016)
    for a in X4: placa(o, [(.08, .52), (.17, .6), (.17, .74), (.08, .74)], a, .014)
def seawolf():
    b, o = '#e6e9ea', '#565d63'
    torno(o, [(-.95, .01), (-.86, .035), (-.72, .062), (-.6, .078)]); torno(b, [(-.6, .078), (-.45, .09), (.88, .09), (.95, .08)])
    torno('#2f3a44', [(-.2, .0915), (-.15, .0915)], tapas=False); torno('#1c1a18', [(.945, .066), (.96, .04)])
    for a in C4: placa(b, [(.085, -.12), (.225, .16), (.225, .34), (.085, .4)], a, .012)
    for a in C4: placa(o, [(.08, .72), (.17, .82), (.17, .94), (.08, .94)], a, .012)
def seadart():
    b, o = '#dcdcd4', '#53585c'
    torno(o, [(-2.2, .07), (-2.18, .09), (-1.9, .15), (-1.6, .19)]); torno(b, [(-1.6, .19), (-1.3, .21), (1.0, .21), (1.02, .23), (2.1, .23), (2.2, .2)])
    torno('#24282b', [(-2.3, .012), (-2.05, .06)]); torno('#a13b2a', [(-1.2, .213), (-1.1, .213)], tapas=False); torno('#1c1a18', [(2.19, .17), (2.22, .1)])
    for a in X4: placa(b, [(.2, -.9), (.36, -.4), (.36, .5), (.2, .7)], a, .02)
    for a in X4: placa(o, [(.22, 1.6), (.47, 1.8), (.47, 2.15), (.22, 2.15)], a, .02)
def misil():   # el antiaereo de tierra: blanco, fino, cuatro alas chicas
    b, o = '#dfe3e2', '#5d6468'
    torno(o, [(-1.1, .008), (-.95, .04), (-.8, .06)]); torno(b, [(-.8, .06), (-.7, .067), (1.0, .067), (1.08, .058)]); torno('#1c1a18', [(1.075, .05), (1.09, .03)])
    for a in X4: placa(b, [(.06, .1), (.19, .4), (.19, .52), (.06, .55)], a, .012)
    for a in X4: placa(o, [(.06, .86), (.15, .95), (.15, 1.07), (.06, 1.07)], a, .012)
# (modelo, medio cuadro en metros, de cola?)
FILAS = [(mk17, 1.40, True), (brp, 1.40, True), (tanque, 2.2, True), (paracaidas, 1.25, True), (seacat, .80, False), (seawolf, 1.02, False), (seadart, 2.36, False), (misil, 1.16, False)]

cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera = cam
cam.data.type = 'ORTHO'; cam.location = (0, 0, 20)   # mira a -Z, con Y para arriba
r = sc.render; r.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; r.film_transparent = True; r.resolution_x = r.resolution_y = F; r.resolution_percentage = 100
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '8'; sc.view_settings.view_transform = 'Standard'; r.filter_size = 1.0
sc.world = sc.world or bpy.data.worlds.new('w')
def lee(p):
    im = bpy.data.images.load(p); im.colorspace_settings.name = 'Non-Color'; a = np.empty(F * F * 4, 'f4'); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(F, F, 4)[::-1]
hoja = np.zeros((F * len(FILAS) * 2, F * NV, 4), 'f4'); H2 = F * len(FILAS)
for f, (hace, medio, cola) in enumerate(FILAS):
    for o in [o for o in bpy.data.objects if o is not cam]: bpy.data.objects.remove(o)
    hace(); cam.data.ortho_scale = medio * 2; raiz = bpy.data.objects.new('r', None); sc.collection.objects.link(raiz)
    for o in list(bpy.data.objects):
        if o is not cam and o is not raiz: o.parent = raiz
    for c in range(NV):
        a = math.radians(c * 90 / (NV - 1))
        # de cola: la nariz (-Z) se aleja y baja. De nariz: viene de frente y la nariz sube
        raiz.matrix_world = Matrix.Rotation(-a, 4, 'X') if cola else Matrix.Rotation(-a, 4, 'X') @ Matrix.Rotation(math.pi, 4, 'Y')
        for pase in (0, 1):
            for m in MATS.values(): m.node_tree.nodes['PASE'].outputs[0].default_value = pase
            sc.view_settings.view_transform = 'Raw' if pase else 'Standard'
            r.filepath = f'{SAL}/_t.png'; bpy.ops.render.render(write_still=True); hoja[pase * H2 + f * F:pase * H2 + (f + 1) * F, c * F:(c + 1) * F] = lee(r.filepath)
al = hoja[:H2, :, 3:4]; hoja[H2:, :, 3:4] = np.where(al > .02, 1, 0); hoja[H2:, :, :3] = np.where(al > .02, hoja[H2:, :, :3], 0)
im = bpy.data.images.new('h', F * NV, H2 * 2, alpha=True); im.colorspace_settings.name = 'Non-Color'; im.alpha_mode = 'CHANNEL_PACKED'; im.pixels.foreach_set(hoja[::-1].ravel()); im.filepath_raw = f'{SAL}/fina.png'; im.file_format = 'PNG'; im.save()
print('LISTO', hoja.shape)

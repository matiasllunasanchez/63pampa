# LOS EDIFICIOS DE LAS ISLAS, FINOS (23/12/2026). Para render/edificios_nuevos.js (UPGRADE, pieza `elementos`).
#
#   SALIDA=<carpeta> [HOJAS=bldg,casa_campo] Blender -b --python-exit-code 1 -P edificios_finos.py
#
# De cada edificio salen CINCO GIROS (columnas: de frente a bien de costado) y dos hojas: `<k>_c.png` el color con la suciedad y la sombra de los
# rincones, y `<k>_n.png` para donde mira cada pixel (R: derecha, G: arriba) y de que es (B: 0 mate, 90 chapa; la ventana i: 136 + 8i el vidrio, 139 + 8i la cortina, para prenderlas de a una). La luz la pone el juego.
# La camara es la de hornear_hoja.py y los cuerpos miden lo mismo que en modelos_tierra.puesto / modelos_campo.casa: la caja de choque no se entera.
#
# DE VERDAD: casas del campo de madera con chapa ondulada en el techo y tablas o chapa en las paredes, blancas con el techo de color y la carpinteria
# pintada; ventanas chicas de varios vidrios, chimeneas de ladrillo, agregados a media agua, cerco de estacas (Jane Cameron, archivo de las islas; la
# foto de Goring House, 1969). SIMPLIFICADO: los colores de cada una, y como estaba ocupado el puesto (bolsas, red, antena).
import bpy, math, os, random, sys
from mathutils import Matrix, Vector
AQUI = os.path.dirname(os.path.abspath(__file__)); SALIDA = os.environ.get('SALIDA', os.path.join(AQUI, 'out', 'edificios')); os.makedirs(SALIDA, exist_ok=True)
E = 8; GIROS = (.10, .28, .46, .66, .88)
lin = lambda h: tuple((lambda c: c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4)(int(h[i:i + 2], 16) / 255) for i in (1, 3, 5)) + (1,)
R = random.Random(82)
sc = None
def limpia():
    global sc
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.max_bounces = 0; sc.render.film_transparent = True; sc.render.image_settings.color_mode = 'RGBA'; sc.render.image_settings.compression = 60
    sc.world = bpy.data.worlds.new('w')

# ---------------- los materiales: una sola red con todo, y dos salidas (color / para donde mira) ----------------
MATS = {}
def mat(nombre, color, clase='liso', oxido=0., mugre=.5, codigo=0, paso=.105):
    """clase: liso · chapa (ondas a lo largo de v) · tablas (listones cada `paso` de v) · ladrillo · tela · vidrio"""
    if nombre in MATS: return MATS[nombre]
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    def n(t, **k):
        o = N.new(t)
        for a, b in k.items(): setattr(o, a, b)
        return o
    def ma(op, a, b=0., c=0.):
        o = n('ShaderNodeMath', operation=op)
        for i, v in enumerate((a, b, c)):
            if isinstance(v, (int, float)): o.inputs[i].default_value = v
            else: L.new(v, o.inputs[i])
        return o.outputs[0]
    def rampa(v, a, b): o = n('ShaderNodeMapRange', clamp=True); L.new(v, o.inputs[0]); o.inputs[1].default_value = a; o.inputs[2].default_value = b; return o.outputs[0]
    def ruido(su, sv, det=2, sem=0.):
        c = n('ShaderNodeCombineXYZ'); L.new(ma('MULTIPLY', U, su), c.inputs[0]); L.new(ma('MULTIPLY', V, sv), c.inputs[1]); L.new(ma('ADD', azar, sem), c.inputs[2]); o = n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = 1; o.inputs['Detail'].default_value = det; L.new(c.outputs[0], o.inputs['Vector']); return o.outputs[0]
    def mezcla(f, a, b, modo='MIX'):
        o = n('ShaderNodeMix', data_type='RGBA', blend_type=modo); 
        if isinstance(f, (int, float)): o.inputs[0].default_value = f
        else: L.new(f, o.inputs[0])
        for i, v in ((6, a), (7, b)):
            if isinstance(v, tuple): o.inputs[i].default_value = v
            else: L.new(v, o.inputs[i])
        return o.outputs[2]
    uv = n('ShaderNodeUVMap'); uv.uv_map = 'uv'; s = n('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], s.inputs[0]); U, V = s.outputs[0], s.outputs[1]
    inf = n('ShaderNodeObjectInfo'); azar = ma('MULTIPLY', inf.outputs['Random'], 40.)
    pos = n('ShaderNodeNewGeometry'); sp = n('ShaderNodeSeparateXYZ'); L.new(pos.outputs['Position'], sp.inputs[0]); Z = sp.outputs[2]
    c = mezcla(ma('MULTIPLY', rampa(ruido(1.7, 1.7), .35, .68), .30), lin(color), tuple(v * .70 for v in lin(color)[:3]) + (1,)); alto = None
    if clase == 'chapa':
        onda = ma('SINE', ma('MULTIPLY', U, 2 * math.pi / .115)); alto = onda
        c = mezcla(ma('MULTIPLY', rampa(onda, .1, -1.), .42), c, tuple(v * .42 for v in lin(color)[:3]) + (1,))
        sol = ma('FRACT', ma('ADD', ma('DIVIDE', V, 1.13), .22)); c = mezcla(ma('MULTIPLY', ma('LESS_THAN', sol, .035), .55), c, tuple(v * .25 for v in lin(color)[:3]) + (1,))     # el solape de cada fila
        cada = ma('FLOOR', ma('DIVIDE', U, .69)); wn = n('ShaderNodeTexWhiteNoise', noise_dimensions='2D'); q = n('ShaderNodeCombineXYZ'); L.new(cada, q.inputs[0]); L.new(ma('FLOOR', ma('ADD', ma('DIVIDE', V, 1.13), .22)), q.inputs[1]); L.new(q.outputs[0], wn.inputs[0])
        c = mezcla(ma('MULTIPLY', wn.outputs[0], .26), c, tuple(v * .62 for v in lin(color)[:3]) + (1,))     # cada chapa, de su tono
    if clase == 'tablas':
        f = ma('FRACT', ma('DIVIDE', V, paso)); alto = f
        c = mezcla(ma('MULTIPLY', rampa(f, .30, .0), .62), c, tuple(v * .34 for v in lin(color)[:3]) + (1,))
    if clase == 'placas':      # chapas remachadas, trabadas (el tanque, el faro)
        fila = ma('DIVIDE', V, .93); par = ma('MULTIPLY', ma('MODULO', ma('FLOOR', fila), 2.), .5); juntas = ma('MAXIMUM', ma('LESS_THAN', ma('FRACT', fila), .035), ma('LESS_THAN', ma('FRACT', ma('ADD', ma('DIVIDE', U, 1.5), par)), .018))
        c = mezcla(ma('MULTIPLY', juntas, .6), c, tuple(v * .35 for v in lin(color)[:3]) + (1,))
    if clase == 'lona':        # paños cosidos, arrugas y manchas de humedad
        cos = ma('LESS_THAN', ma('FRACT', ma('DIVIDE', U, .8)), .03); c = mezcla(ma('MULTIPLY', cos, .5), c, tuple(v * .35 for v in lin(color)[:3]) + (1,)); alto = ruido(3.5, 1.2, 2, 31.)
        c = mezcla(ma('MULTIPLY', rampa(alto, .42, .60), .40), c, tuple(v * .50 for v in lin(color)[:3]) + (1,)); c = mezcla(ma('MULTIPLY', rampa(ruido(1.3, 1.3, 2, 41.), .55, .7), .30), c, lin('#8d8763'))
    if clase == 'ladrillo':
        o = n('ShaderNodeTexBrick'); o.inputs['Color1'].default_value = lin(color); o.inputs['Color2'].default_value = tuple(v * .6 for v in lin(color)[:3]) + (1,); o.inputs['Mortar'].default_value = lin('#a59a8b'); o.inputs['Scale'].default_value = 1; o.inputs['Brick Width'].default_value = .17; o.inputs['Row Height'].default_value = .075; o.inputs['Mortar Size'].default_value = .011
        L.new(uv.outputs[0], o.inputs['Vector']); c = o.outputs[0]
    if clase == 'tela':
        a = ruido(3.2, 3.2, 1); c = mezcla(ma('GREATER_THAN', a, .52), lin(color), lin('#2f3322')); c = mezcla(ma('GREATER_THAN', ruido(4.1, 4.1, 1, 9.), .60), c, lin('#7b7048'))
    if oxido:
        man = ma('MULTIPLY', ruido(1.5, 1.1, 4, 5.), 1.); cho = ruido(9., .55, 2, 11.); f = ma('MAXIMUM', rampa(man, .70 - .22 * oxido, .80 - .22 * oxido), ma('MULTIPLY', rampa(cho, .66 - .16 * oxido, .80 - .16 * oxido), .8))
        c = mezcla(f, c, mezcla(rampa(ruido(7., 7., 2, 3.), .4, .6), lin('#6b3a20'), lin('#9a5a2e')))
    if mugre and clase != 'vidrio':
        c = mezcla(ma('MULTIPLY', rampa(ma('ADD', Z, ma('MULTIPLY', ruido(5., 1., 2, 7.), -.5)), .22, -.22), mugre), c, lin('#4b4630'))    # el barro que salpica
        c = mezcla(ma('MULTIPLY', rampa(ruido(11., .5, 2, 21.), .56, .74), mugre * .42), c, tuple(v * .45 for v in lin(color)[:3]) + (1,))    # lo que chorrea
    ao = n('ShaderNodeAmbientOcclusion', samples=24); ao.inputs['Distance'].default_value = .55
    osc = ma('ADD', ma('MULTIPLY', ma('POWER', ao.outputs['AO'], 1.35), .76), .24); g = n('ShaderNodeCombineColor')
    for i in range(3): L.new(osc, g.inputs[i])
    em = n('ShaderNodeEmission'); L.new(mezcla(1., c, g.outputs[0], 'MULTIPLY'), em.inputs[0])
    # para donde mira
    geo = n('ShaderNodeNewGeometry'); nor = geo.outputs['Normal']
    if alto is not None: b = n('ShaderNodeBump'); b.inputs['Strength'].default_value = .55 if clase == 'chapa' else .35; b.inputs['Distance'].default_value = .02; L.new(alto, b.inputs['Height']); nor = b.outputs[0]
    sn = n('ShaderNodeSeparateXYZ'); L.new(nor, sn.inputs[0]); cc = n('ShaderNodeCombineColor')
    L.new(ma('MULTIPLY_ADD', sn.outputs[0], .5, .5), cc.inputs[0]); L.new(ma('MULTIPLY_ADD', sn.outputs[2], .5, .5), cc.inputs[1]); cc.inputs[2].default_value = codigo / 255
    e2 = n('ShaderNodeEmission'); L.new(cc.outputs[0], e2.inputs[0]); out = n('ShaderNodeOutputMaterial'); L.new(em.outputs[0], out.inputs[0])
    MATS[nombre] = (m, em.outputs[0], e2.outputs[0], out); return MATS[nombre]
def modo(i):
    for m, a, b, out in MATS.values(): m.node_tree.links.new((a, b)[i], out.inputs[0])

# ---------------- las piezas. X a la derecha, Z arriba, el frente mira a la camara (-Y). Cada cara lleva su UV en unidades ----------------
RAIZ = None
def caras(nombre, fs, m, lisa=False, uv=None):
    vs, F, uvs = [], [], []
    for f in fs:
        f = [Vector(p) for p in f]; n = (f[1] - f[0]).cross(f[2] - f[0]); n = n.normalized() if n.length else Vector((0, 0, 1))
        if abs(n.z) > .97: u, v = Vector((1, 0, 0)), Vector((0, 1, 0))
        else: u = Vector((0, 0, 1)).cross(n).normalized(); v = n.cross(u)
        F.append(range(len(vs), len(vs) + len(f))); vs += f; uvs += [(p.dot(u), p.dot(v)) for p in f]
    me = bpy.data.meshes.new(nombre); me.from_pydata(vs, [], [list(f) for f in F]); l = me.uv_layers.new(name='uv')
    for i, q in enumerate([q for f in uv for q in f] if uv else uvs): l.data[i].uv = q
    me.materials.append(m[0]); o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o); o.parent = RAIZ
    if lisa: me.shade_smooth()
    return o
def caja(x0, x1, y0, y1, z0, z1, m):
    a, b, c, d, e, f, g, h = (x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)
    return caras('caja', [(a, b, f, e), (b, c, g, f), (c, d, h, g), (d, a, e, h), (e, f, g, h), (d, c, b, a)], m)
def palo(p, q, r, m, seg=6):
    p, q = Vector(p), Vector(q); d = (q - p).normalized(); a = d.orthogonal().normalized(); b = d.cross(a); A = [p + (a * math.cos(t) + b * math.sin(t)) * r for t in [i * 2 * math.pi / seg for i in range(seg)]]; B = [v + (q - p) for v in A]
    return caras('palo', [(A[i], A[(i + 1) % seg], B[(i + 1) % seg], B[i]) for i in range(seg)] + [tuple(B)], m)
def tacho(x, y, z, r, h, m, seg=14, tapa=True):
    P = [(math.cos(i * 2 * math.pi / seg) * r, math.sin(i * 2 * math.pi / seg) * r) for i in range(seg)]
    return caras('tacho', [((x + P[i][0], y + P[i][1], z), (x + P[(i + 1) % seg][0], y + P[(i + 1) % seg][1], z), (x + P[(i + 1) % seg][0], y + P[(i + 1) % seg][1], z + h), (x + P[i][0], y + P[i][1], z + h)) for i in range(seg)] + ([tuple((x + a, y + b, z + h) for a, b in P)] if tapa else []), m)
def bolsa(x, y, z, a, m, t=1.):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=1); o = bpy.context.object; o.scale = (.185 * t, .125 * t, .082 * t); o.location = (x, y, z); o.rotation_euler = (R.uniform(-.1, .1), R.uniform(-.1, .1), a); o.data.uv_layers[0].name = 'uv'; o.data.materials.append(m[0]); o.data.shade_smooth(); o.parent = RAIZ
def bolsas(pts, filas, m):
    """una hilera de bolsas por la linea `pts`, trabadas como ladrillos"""
    for f in range(filas):
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L_ = math.hypot(x1 - x0, y1 - y0); n = max(1, round(L_ / .30)); a = math.atan2(y1 - y0, x1 - x0)
            for i in range(n + (f % 2 == 0)):
                u = min(1, max(0, (i + (.0 if f % 2 == 0 else .5)) / n)); bolsa(x0 + (x1 - x0) * u + R.uniform(-.02, .02), y0 + (y1 - y0) * u + R.uniform(-.02, .02), .07 + f * .125, a + R.uniform(-.12, .12), m[(i * 7 + f * 3) % len(m)])

def M():
    return dict(marco=mat('marco', '#e4dfce', mugre=.15), vidrio=mat('vidrio', '#26323a', 'vidrio', codigo=180), cortina=mat('cortina', '#8f8a78', mugre=0), piedra=mat('piedra', '#8c867a', mugre=.7), ladrillo=mat('ladrillo', '#9a4f38', 'ladrillo', mugre=0), hollin=mat('hollin', '#2b2623', mugre=0), madera=mat('madera', '#6d5a43', 'tablas', paso=.16), maderav=mat('maderav', '#83796a', mugre=.4), fierro=mat('fierro', '#3c3f3f', mugre=0, codigo=90), canaleta=mat('canaleta', '#8f938f', mugre=0, codigo=90), oscuro=mat('oscuro', '#16181a', mugre=0), sofito=mat('sofito', '#8b8472', 'tablas', mugre=0, paso=.2),
                saco=[mat('saco%d' % i, c, mugre=.3) for i, c in enumerate(('#cdb98a', '#b8a577', '#dac89c', '#a8966c'))], turba=mat('turba', '#3a2a1e', mugre=0), estaca=mat('estaca', '#d9d6c8', mugre=.5))
def cuerpo(K, W, D, H, C, pared, techo, x0=0., y0=0., eje='x', alero=.16, zocalo=True, cenefa=None):
    """El cuerpo de una casa a dos aguas: la cumbrera a lo largo de `eje`. Paredes, hastiales, faldones con espesor, cumbrera, cenefas y canaletas."""
    a, b = W / 2, D / 2; g = lambda x, y, z: (x0 + x, y0 + y, z) if eje == 'x' else (x0 + y, y0 - x, z)      # (en 'y' el hastial mira al frente)
    A, B = (a, b)
    if zocalo: caras('zocalo', [(g(-A - .03, -B - .03, 0), g(A + .03, -B - .03, 0), g(A + .03, -B - .03, .14), g(-A - .03, -B - .03, .14)), (g(-A - .03, B + .03, 0), g(-A - .03, -B - .03, 0), g(-A - .03, -B - .03, .14), g(-A - .03, B + .03, .14)), (g(A + .03, -B - .03, 0), g(A + .03, B + .03, 0), g(A + .03, B + .03, .14), g(A + .03, -B - .03, .14))], K['piedra'])
    caras('pared', [(g(-A, -B, 0), g(A, -B, 0), g(A, -B, H), g(-A, -B, H)), (g(A, B, 0), g(-A, B, 0), g(-A, B, H), g(A, B, H)), (g(-A, B, 0), g(-A, -B, 0), g(-A, -B, H), g(-A, 0, H + C), g(-A, B, H)), (g(A, -B, 0), g(A, B, 0), g(A, B, H), g(A, 0, H + C), g(A, -B, H))], pared)
    ca = K[cenefa] if cenefa else K['marco']; pen = C / B; e = alero; ax = A + .13; zb = H - pen * e
    for s in (-1, 1):
        f = [g(-ax, s * (B + e), zb), g(ax, s * (B + e), zb), g(ax, 0, H + C), g(-ax, 0, H + C)]; f = f if s < 0 else f[::-1]; t = Vector((0, 0, .055)); caras('faldon', [[Vector(p) + t for p in f]], techo); caras('abajo', [f[::-1]], K['sofito'])
        y = s * (B + e); q = [g(-ax, y, zb - .05), g(ax, y, zb - .05), g(ax, y, zb + .055), g(-ax, y, zb + .055)]; caras('canaleta', [q if s < 0 else q[::-1]], K['canaleta'])
        for sx in (-1, 1):       # la cenefa del hastial
            q = [g(sx * ax, y, zb - .07), g(sx * ax, 0, H + C - .07), g(sx * ax, 0, H + C + .06), g(sx * ax, y, zb + .06)]; caras('cenefa', [q if s * sx > 0 else q[::-1]], ca)
    palo(g(-ax, 0, H + C + .05), g(ax, 0, H + C + .05), .055, K['canaleta'])
    for sx in (-1, 1):
        p = g(sx * (A + .03), -B - .05, 0); palo(p, g(sx * (A + .03), -B - .05, zb - .02), .024, K['canaleta'])
    return pen
VN = [0]
def cristal():
    i = VN[0]; VN[0] += 1; assert i < 14; return mat('vidrio%d' % i, '#26323a', 'vidrio', codigo=136 + 8 * i), mat('cortina%d' % i, '#8f8a78', mugre=0, codigo=139 + 8 * i)
def ventana(K, x, z, y, w, h, eje='y', s=-1, nv=(2, 3), prendida=False, marco='marco'):
    """La guillotina: hueco, dos hojas de varios vidrios, marco con repisa. eje 'y': en el frente; 'x': en el costado (s = -1 el izquierdo)."""
    P = (lambda u, d, v: (x + u, y - d, v)) if eje == 'y' else (lambda u, d, v: (y + s * d, x - s * u * -1 * -1, v))
    def pl(u0, u1, v0, v1, d0, d1, m):
        a, b = P(u0, d0, v0), P(u1, d1, v1); caja(min(a[0], b[0]), max(a[0], b[0]), min(a[1], b[1]), max(a[1], b[1]), v0, v1, m)
    a, z0, z1 = w / 2, z - h / 2, z + h / 2; m = K[marco]
    vi, co = cristal(); pl(-a, a, z0, z1, .0, .008, vi); pl(-a, -a * .62, z0 + .1, z1, .008, .011, co); pl(a * .66, a, z0 + .1, z1, .008, .011, co)
    t = .042; pl(-a - t, -a, z0 - t, z1 + t, 0, .05, m); pl(a, a + t, z0 - t, z1 + t, 0, .05, m); pl(-a - t * 1.3, a + t * 1.3, z1, z1 + t * 1.2, 0, .062, m); pl(-a - t * 1.6, a + t * 1.6, z0 - t * 1.2, z0, 0, .085, m); pl(-a, a, z - .016, z + .016, .01, .036, m)
    for i in range(1, nv[0]): u = -a + w * i / nv[0]; pl(u - .011, u + .011, z0, z1, .01, .026, m)
    for i in range(1, nv[1] + 1):
        v = z0 + h * i / (nv[1] + 1)
        if abs(v - z) > .03: pl(-a, a, v - .010, v + .010, .01, .026, m)
def puerta(K, x, y, color, h=1.0, w=.46, techito=True):
    m = K['marco']; caja(x - w / 2 - .05, x + w / 2 + .05, y - .045, y, 0, h + .06, m); caja(x - w / 2, x + w / 2, y - .06, y - .04, .04, h, mat('puerta' + color, color, 'tablas', paso=.24)); caja(x - w * .30, x + w * .30, y - .066, y - .05, h * .60, h * .88, cristal()[0]); caja(x - .012, x + .012, y - .072, y - .05, h * .60, h * .88, m)
    caja(x + w * .33, x + w * .40, y - .085, y - .06, h * .47, h * .51, K['fierro']); caja(x - w * .75, x + w * .75, y - .34, y, 0, .055, K['piedra'])
    if techito: caras('techito', [((x - w * .85, y - .34, h + .16), (x + w * .85, y - .34, h + .16), (x + w * .85, y, h + .34), (x - w * .85, y, h + .34)), ((x - w * .85, y, h + .33), (x + w * .85, y, h + .33), (x + w * .85, y - .34, h + .15), (x - w * .85, y - .34, h + .15))], K['canaleta'])
def chimenea(K, x, y, z, h=.62, a=.17, caños=2):
    caja(x - a, x + a, y - a * .8, y + a * .8, z, z + h, K['ladrillo']); caja(x - a - .035, x + a + .035, y - a * .8 - .035, y + a * .8 + .035, z + h, z + h + .06, K['piedra'])
    for i in range(caños): u = (i - (caños - 1) / 2) * .16; tacho(x + u, y, z + h + .05, .05, .16, mat('teja', '#b0603c', mugre=0), 10); tacho(x + u, y, z + h + .20, .034, .02, K['hollin'], 8)
def cerco(K, pts, h=.34, paso=.115):
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) / paso)); a = 'x' if abs(x1 - x0) > abs(y1 - y0) else 'y'
        for i in range(n + 1):
            if R.random() < .05: continue
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n; t = h * R.uniform(.92, 1.06); dx, dy = (.030, .010) if a == 'x' else (.010, .030); caja(x - dx, x + dx, y - dy, y + dy, 0, t, K['estaca'])
        for z in (h * .30, h * .74): caja(min(x0, x1) - .008, max(x0, x1) + .008, min(y0, y1) + .004, max(y0, y1) + .022, z - .016, z + .016, K['estaca'])
def alambrado(K, x0, x1, y, n):
    P = [(x0 + (x1 - x0) * i / (n - 1), y + R.uniform(-.03, .03)) for i in range(n)]
    for x, yy in P: palo((x, yy, 0), (x + R.uniform(-.05, .05), yy, .50), .024, K['maderav'])
    for z in (.18, .32, .46):
        for a, b in zip(P, P[1:]): palo((*a, z), (*b, z), .0065, K['fierro'], 4)
def turba(K, x, y, w, d, filas):
    for f in range(filas):
        n = int(w / .15); ny = max(1, int(d / .2)); k = f * .04
        for i in range(n):
            for j in range(ny):
                u, v = x - w / 2 + k + (w - 2 * k) * (i + .5) / n, y - d / 2 + k + (d - 2 * k) * (j + .5) / ny; o = caja(-.075, .075, -.095, .095, 0, .10, K['turba']); o.location = (u, v, f * .098); o.rotation_euler = (0, 0, R.uniform(-.25, .25))
def media_agua(K, x0, x1, y0, y1, h0, h1, techo, eje='x'):
    """un solo faldon: de h0 (en x0 / y0) a h1"""
    q = [(x0, y0, h0), (x1, y0, h1), (x1, y1, h1), (x0, y1, h0)] if eje == 'x' else [(x0, y0, h0), (x1, y0, h0), (x1, y1, h1), (x0, y1, h1)]
    up = Vector((0, 0, .05)); caras('faldon', [[Vector(p) + up for p in q]], techo); caras('abajo', [q[::-1]], K['sofito'])
    a, b = Vector(q[0]), Vector(q[1]); caras('borde', [(a - up * .8, b - up * .8, b + up, a + up)], K['canaleta']); d = Vector(q[3]); caras('borde', [(d - up * .8, a - up * .8, a + up, d + up)], K['canaleta'])

# ---------------- EL PUESTO (hoja `bldg`): una casa del establecimiento tomada, y se nota: bolsas, red, antena ----------------
def puesto(_):
    K = M(); W, D, H, C = 3.0, 2.4, 2.2, .75; pared = mat('p_pared', '#a39d86', 'chapa', .55, .8, 90); techo = mat('p_techo', '#7c3c2c', 'chapa', .75, .2, 90)
    cuerpo(K, W, D, H, C, pared, techo); y = -D / 2
    for x, z in ((-1., 1.65), (1., 1.65), (-1., .75), (1., .75)): ventana(K, x, z, y, .46, .50)
    for z in (1.65, .75): ventana(K, .1, z, -W / 2, .44, .50, 'x', -1); ventana(K, .1, z, W / 2, .44, .50, 'x', 1)
    puerta(K, 0, y, '#4b5a4a', .98); chimenea(K, .85, .28, H + C * .45, .72)
    # las ventanas de abajo, tapadas con bolsas hasta la mitad
    bolsas([(-1.62, y - .40), (-.42, y - .62)], 6, K['saco']); bolsas([(.42, y - .62), (1.62, y - .40)], 6, K['saco']); bolsas([(-1.72, y - .30), (-1.72, .35)], 5, K['saco'])
    for x in (-1.14, -.86, .86, 1.14): bolsa(x, y - .07, 1.42, 0, K['saco'][R.randrange(4)], .8)
    # la red de enmascaramiento: del alero a las estacas, por el costado que se ve
    red = mat('red', '#5b6338', 'tela', mugre=0); n = 9
    def pr(u, v): return (-W / 2 - .12 - 1.15 * v + .03 * math.sin(u * 9), -1.15 + 2.1 * u, 1.92 - 1.62 * v ** .75 + .06 * math.sin(u * 14 + v * 5) - .16 * math.sin(math.pi * u) * math.sin(math.pi * v))
    fs = []
    for i in range(n * 2):
        for j in range(n):
            if R.random() < .16: continue
            a, b, c, d = pr(i / n / 2, j / n), pr((i + 1) / n / 2, j / n), pr((i + 1) / n / 2, (j + 1) / n), pr(i / n / 2, (j + 1) / n); fs += [(a, d, c, b), (a, b, c, d)]
    caras('red', fs, red)
    for u in (0, .5, 1): palo((*pr(u, 1)[:2], 0), pr(u, 1), .022, K['maderav'])
    # la antena con sus riendas, los bidones y los cajones
    xa, ya = -1.15, .75; palo((xa, ya, 1.6), (xa, ya, H + C + .75), .022, K['fierro']); palo((xa, ya, H + C + .74), (xa + .02, ya, H + C + 1.12), .010, K['fierro'], 4)
    for q in ((.6, 0, H + C + .05), (-W / 2 - .1, -1.1, H - .05), (-W / 2 - .1, 1.1, H - .05)): palo((xa, ya, H + C + .70), q, .006, K['fierro'], 4)
    ver = mat('bidon', '#4a5134', mugre=.4, codigo=90)
    for i, (x, yy) in enumerate(((1.86, -.75), (2.0, -.35), (1.80, .05))): tacho(x, yy, 0, .15, .44, ver); [tacho(x, yy, z, .158, .02, ver) for z in (.13, .29)]
    caj = mat('cajon', '#6a6a44', 'tablas', paso=.10); caja(1.62, 1.98, .35, .75, 0, .26, caj); caja(1.66, 1.94, .38, .70, .26, .48, caj)

PINTA = {'baja': ('#d8d4c4', '#94402f', '#5a2d24'), 'altillo': ('#dcd8ca', '#4c6b57', '#2f4a3c'), 'ele': ('#d5d2c4', '#8c918e', '#3c5266'), 'galeria': ('#dad3bc', '#8a4433', '#3f5b46'), 'agregado': ('#d3d1c6', '#54707f', '#2f4250'), 'chica': ('#cfcabb', '#96492f', '#54483a')}
def casa(tipo):
    K = M(); pc, tc, dc = PINTA[tipo]; tab = mat('c_tab', pc, 'tablas', 0, .75); cha = mat('c_cha', pc, 'chapa', .35, .75, 90); techo = mat('c_techo', tc, 'chapa', .5 if tipo != 'ele' else .7, .2, 90); K['pinta'] = mat('pinta', dc, mugre=.2)
    if tipo == 'baja':
        W, D, H, C = 3.4, 2.6, 2.1, .95; cuerpo(K, W, D, H, C, tab, techo, cenefa='pinta'); y = -D / 2
        puerta(K, .2, y, dc); [ventana(K, x, 1.22, y, .46, .62, marco='pinta') for x in (-1.0, 1.15)]; [ventana(K, .1, 1.22, s * W / 2, .46, .62, 'x', s, marco='pinta') for s in (-1, 1)]
        chimenea(K, -.95, .3, H + C * .5, .72); chimenea(K, 1.05, .3, H + C * .5, .72); cerco(K, [(-W / 2 - .35, y - .75), (-.12, y - .75)]); cerco(K, [(.55, y - .75), (W / 2 + .45, y - .75)]); cerco(K, [(-W / 2 - .35, y - .75), (-W / 2 - .35, .6)]); cerco(K, [(W / 2 + .45, y - .75), (W / 2 + .45, .6)])
        caja(-1.5, -.55, y - .42, y - .12, 0, .10, K['turba']); [bolsa(-1.4 + i * .16, y - .27, .16, 0, mat('mata', '#5d6a35', mugre=0), .62) for i in range(6)]
    elif tipo == 'altillo':
        W, D, H, C = 3.2, 3.0, 2.9, 1.55; pen = cuerpo(K, W, D, H, C, cha, techo, cenefa='pinta'); y = -D / 2
        puerta(K, 0, y, dc); [ventana(K, x, 1.18, y, .48, .66, marco='pinta') for x in (-1., 1.)]; [ventana(K, x, 2.32, y, .44, .50, marco='pinta') for x in (-1., 0, 1.)]; [ventana(K, .4, z, s * W / 2, .46, .62, 'x', s, marco='pinta') for s in (-1, 1) for z in (1.18, 2.4)]
        for x in (-.85, .85):          # las buhardillas
            yb, a, z0 = y + .42, .34, H + .42 * pen; caja(x - a, x + a, yb, yb + .9, z0 - .1, z0 + .55, cha); ventana(K, x, z0 + .28, yb, .38, .42, nv=(2, 1))
            for s in (-1, 1): f = [(x + s * (a + .09), yb - .1, z0 + .50), (x, yb - .1, z0 + .80), (x, yb + 1., z0 + .80), (x + s * (a + .09), yb + 1., z0 + .50)]; caras('t', [f if s > 0 else f[::-1]], techo)
            caras('h', [((x - a, yb, z0 + .5), (x + a, yb, z0 + .5), (x, yb, z0 + .78))], cha)
        chimenea(K, 0, .1, H + C - .15, .62, .2)
        t = mat('tanque', '#8f958f', 'chapa', .4, .2, 90); [palo((-W / 2 - .95 + dx, .3 + dy, 0), (-W / 2 - .95 + dx * .8, .3 + dy * .8, 1.4), .035, K['maderav']) for dx in (-.3, .3) for dy in (-.3, .3)]; tacho(-W / 2 - .95, .3, 1.4, .42, .82, t, 18); palo((-W / 2 - .95, -.02, .3), (-W / 2 - .95, -.02, 1.4), .015, K['fierro'])
    elif tipo == 'ele':
        W, D, H, C = 3.6, 2.4, 2.1, .9; cuerpo(K, W, D, H, C, tab, techo, cenefa='pinta'); y = -D / 2; aw, ad = 1.7, 1.7
        xa, ya = -W / 2 + aw / 2, y - ad / 2 + .1; cuerpo(K, ad, aw, H, .8, tab, techo, xa, ya, eje='y', cenefa='pinta'); ya -= ad / 2; ventana(K, xa, 1.2, ya, .60, .70, nv=(3, 3), marco='pinta'); ventana(K, y - .7, 1.2, -W / 2, .46, .62, 'x', -1, marco='pinta')
        puerta(K, .3, y, dc); ventana(K, 1.25, 1.22, y, .46, .62, marco='pinta'); ventana(K, .1, 1.22, W / 2, .46, .62, 'x', 1, marco='pinta'); chimenea(K, 1.1, .25, H + C * .5, .68); turba(K, W / 2 + .75, -.2, 1.0, .7, 6); alambrado(K, -W / 2 - .3, W / 2 + 1.2, ya - .7, 7)
    elif tipo == 'galeria':
        W, D, H, C = 3.6, 2.6, 2.1, .95; cuerpo(K, W, D, H, C, cha, techo, cenefa='pinta'); y = -D / 2; g = 1.1
        media_agua(K, -W / 2 - .1, W / 2 + .1, y - g, y, 1.72, 2.02, techo, 'y'); caja(-W / 2 - .05, W / 2 + .05, y - g + .02, y, 0, .10, K['madera'])
        for i in range(5): x = -W / 2 + .05 + (W - .1) * i / 4; caja(x - .035, x + .035, y - g + .06, y - g + .13, .1, 1.74, K['marco'])
        for i in (0, 1, 3): x0 = -W / 2 + .05 + (W - .1) * i / 4; caja(x0, x0 + (W - .1) / 4, y - g + .08, y - g + .11, .50, .54, K['marco']); [caja(x0 + .09 * j + .05, x0 + .09 * j + .068, y - g + .085, y - g + .105, .1, .5, K['marco']) for j in range(9)]
        puerta(K, .42, y, dc, techito=False); [ventana(K, x, 1.15, y, .48, .66, marco='pinta') for x in (-1.2, -.35, 1.3)]; ventana(K, .1, 1.2, -W / 2, .46, .62, 'x', -1, marco='pinta'); ventana(K, .1, 1.2, W / 2, .46, .62, 'x', 1, marco='pinta'); chimenea(K, -.9, .35, H + C * .45, .70); chimenea(K, 1.0, .35, H + C * .45, .70)
    elif tipo == 'agregado':
        W, D, H, C = 3.0, 2.5, 2.1, .95; cuerpo(K, W, D, H, C, tab, techo, cenefa='pinta'); y = -D / 2; aw = 1.4; x1 = -W / 2; viejo = mat('viejo', '#8d8a7e', 'chapa', .95, .6, 90)
        for f, hh in (((x1 - aw, y + .15), (x1, y + .15)), ((x1 - aw, D / 2 - .15), (x1 - aw, y + .15))), ((1.55, 1.95), (1.55, 1.55)): pass
        caras('ag', [((x1 - aw, y + .15, 0), (x1, y + .15, 0), (x1, y + .15, 1.95), (x1 - aw, y + .15, 1.55)), ((x1 - aw, 1.1, 0), (x1 - aw, y + .15, 0), (x1 - aw, y + .15, 1.55), (x1 - aw, 1.1, 1.55))], cha)
        media_agua(K, x1 - aw - .14, x1 + .02, y + .0, 1.2, 1.55, 2.0, viejo, 'x'); caja(x1 - aw * .72, x1 - aw * .72 + .44, y + .10, y + .16, .02, .98, K['madera']); ventana(K, .1, 1.0, x1 - aw, .40, .40, 'x', -1, nv=(2, 1)); palo((x1 - aw * .6, .3, 1.6), (x1 - aw * .6, .3, 2.75), .05, K['fierro'], 8)
        puerta(K, .55, y, dc); ventana(K, -.7, 1.22, y, .5, .62, marco='pinta'); ventana(K, 1.15, 1.22, y, .34, .62, marco='pinta', nv=(1, 3)); ventana(K, .1, 1.22, W / 2, .46, .62, 'x', 1, marco='pinta'); chimenea(K, .85, .3, H + C * .5, .7); tacho(W / 2 + .5, -.3, 0, .36, .95, mat('tanque', '#8f958f', 'chapa', .4, .2, 90), 18)
    else:
        W, D, H, C = 2.8, 2.3, 1.9, .85; cuerpo(K, W, D, H, C, cha, techo, cenefa='pinta'); y = -D / 2; pi = mat('mamp', '#837c70', 'ladrillo', mugre=.5)
        caja(W / 2, W / 2 + .42, -.30, .30, 0, H + C + .15, pi); caja(W / 2 - .04, W / 2 + .46, -.34, .34, H + C + .15, H + C + .22, K['piedra']); tacho(W / 2 + .2, 0, H + C + .2, .07, .2, mat('teja', '#b0603c', mugre=0), 10)
        puerta(K, -.75, y, dc, .96); ventana(K, .5, 1.12, y, .5, .58, marco='pinta'); ventana(K, .1, 1.1, -W / 2, .44, .54, 'x', -1, marco='pinta'); turba(K, -W / 2 - .6, -.1, .85, .7, 6); alambrado(K, -W / 2 - 1.2, W / 2 + .8, y - 1.0, 6)

RESTOS_MAS = {}     # (los galpones: estructuras_finas.py)
def roto(cual):
    """LO QUE QUEDA de un edificio (hojas `resto_puesto` y `resto_casa`), en tres poses: medio en pie, las paredes a la mitad, y la chimenea sola.
    Las casas de madera y chapa se queman: quedan los montantes negros, las chapas del techo caidas y torcidas, y la chimenea de ladrillo parada."""
    q, n = cual; K = M(); P = dict(puesto=(3.0, 2.4, 2.2, .85, .28, '#a39d86', '#7c3c2c', 'chapa'), baja=(3.4, 2.6, 2.1, -.95, .3, *PINTA['baja'][:2], 'tablas'), altillo=(3.2, 3.0, 2.9, 0, .1, *PINTA['altillo'][:2], 'chapa'), ele=(3.6, 2.4, 2.1, 1.1, .25, *PINTA['ele'][:2], 'tablas'), galeria=(3.6, 2.6, 2.1, -.9, .35, *PINTA['galeria'][:2], 'chapa'), agregado=(3.0, 2.5, 2.1, .85, .3, *PINTA['agregado'][:2], 'tablas'), chica=(2.8, 2.3, 1.9, 1.2, 0, *PINTA['chica'][:2], 'chapa'), **RESTOS_MAS)[q]; W, D, H, cx, cy, pc, tc, cl = P; a, b = W / 2, D / 2
    pared = mat('r_pared', pc, cl, .7, 1., 90 if cl == 'chapa' else 0); techo = mat('r_techo', tc, 'chapa', 1.15, .4, 90); car = mat('carbon', '#1d1916', 'tablas', mugre=0, paso=.13); cen = mat('ceniza', '#3a352f', mugre=0); quem = mat('quemada', '#4a4037', cl, .6, 1.)
    alto = ((1., .95, .8), (.62, .45, .30), (.30, .16, .10))[n]
    def muro(p0, p1, h, seg=11):       # un paño con el borde de arriba comido y negro; se ve de los dos lados
        p0, p1 = Vector((*p0, 0)), Vector((*p1, 0)); hs = [max(.10, H * h * R.uniform(.62, 1.08)) for _ in range(seg + 1)]; fa, fb = [], []
        for i in range(seg):
            A, B = p0.lerp(p1, i / seg), p0.lerp(p1, (i + 1) / seg); z0, z1 = hs[i], hs[i] * .7 + hs[i + 1] * .3; c0, c1 = z0 * .70, z1 * .70; u = Vector((0, 0, 1))
            for lst, s0, s1, e0, e1 in ((fa, 0, 0, c0, c1), (fb, c0, c1, z0, z1)): f = [A + u * s0, B + u * s1, B + u * e1, A + u * e0]; lst += [f, f[::-1]]
        caras('muro', fa, pared); caras('negro', fb, quem)
    caras('piso', [((-a, -b, .05), (a, -b, .05), (a, b, .05), (-a, b, .05))], cen)
    muro((-a, -b), (-.32, -b), alto[0]); muro((.32, -b), (a, -b), alto[1]); muro((-a, b), (-a, -b), alto[0], 9); muro((a, -b), (a, b), alto[1], 9); muro((a, b), (-a, b), alto[2])
    for i in range((9, 7, 5)[n]):      # los montantes
        x, y = (-a + W * i / 8, -b + .05) if i % 2 else (R.uniform(-a, a), R.uniform(-b, b)); h = H * alto[i % 3] * R.uniform(.9, 1.35); palo((x, y, 0), (x + R.uniform(-.12, .12), y + R.uniform(-.08, .08), h), .035, car, 4)
    for i in range((5, 6, 6)[n]):      # las vigas caidas
        x, y, g = R.uniform(-a, a * .6), R.uniform(-b, b * .6), R.uniform(0, 3.1); l = R.uniform(.9, 1.7); palo((x, y, R.uniform(.1, H * alto[1])), (x + math.cos(g) * l, y + math.sin(g) * l * .6, R.uniform(.1, .5)), .042, car, 4)
    if n == 0:                          # medio techo todavia arriba
        zb, C = H * .97, .8; f = [(-a - .1, -b - .12, zb), (.25, -b - .05, zb - .22), (.05, 0, H + C - .25), (-a - .1, 0, H + C)]; caras('t', [f, f[::-1]], techo); f = [(-a - .1, 0, H + C), (.05, 0, H + C - .25), (-.4, b, zb - .3), (-a - .1, b, zb)]; caras('t', [f, f[::-1]], techo)
        caras('h', [((-a, -b, H * .7), (-a, 0, H + C), (-a, b, H * .7)), ((-a, b, H * .7), (-a, 0, H + C), (-a, -b, H * .7))], quem)
    for i in range((3, 5, 6)[n]):      # las chapas del techo, torcidas
        w, l = R.uniform(.5, .9), R.uniform(.8, 1.4); m4 = Matrix.Translation((R.uniform(-a, a * 1.25), R.uniform(-b * 1.35, b * .5), R.uniform(.12, .34))) @ Matrix.Rotation(R.uniform(0, 6), 4, 'Z') @ Matrix.Rotation(R.uniform(-.5, .5), 4, 'X') @ Matrix.Rotation(R.uniform(-.35, .35), 4, 'Y')
        G = [[m4 @ Vector((w * (i2 / 3 - .5), l * (j2 / 3 - .5), .10 * math.sin(i2 * 1.4 + j2 * .9))) for j2 in range(4)] for i2 in range(4)]; fs = []
        for i2 in range(3):
            for j2 in range(3): f = [G[i2][j2], G[i2 + 1][j2], G[i2 + 1][j2 + 1], G[i2][j2 + 1]]; fs += [f, f[::-1]]
        caras('chapa', fs, techo)
    for i in range(46):                 # el escombro
        r = R.random() ** .6; g = R.uniform(0, 6.28); s = R.uniform(.05, .15); o = caja(-s, s, -s * .5, s * .5, 0, s * .6, (car, quem, cen, K['ladrillo'], pared)[i % 5]); o.location = (math.cos(g) * r * a * 1.35, math.sin(g) * r * b * 1.3, 0); o.rotation_euler = (R.uniform(-.4, .4), R.uniform(-.4, .4), R.uniform(0, 3))
    if cx is None: return
    hc = (H + .95, H + .45, H * .80)[n]; caja(cx - .2, cx + .2, cy - .17, cy + .17, 0, hc, K['ladrillo']); caja(cx - .30, cx + .30, cy - .24, cy + .24, 0, .95, K['ladrillo']); caja(cx - .16, cx + .16, cy - .26, cy - .23, .08, .55, K['hollin'])
    if n < 2: caja(cx - .235, cx + .235, cy - .2, cy + .2, hc, hc + .06, K['piedra'])
    if q == 'puesto': bolsas([(-1.62, -b - .40), (-.42, -b - .62)], (4, 3, 2)[n], K['saco']); bolsas([(.55, -b - .60), (1.62, -b - .40)], (3, 2, 1)[n], K['saco'])

QUE = {'resto_puesto': (roto, [('puesto', i) for i in range(3)], dict(fw=64, fh=48, dist=14, look=1.4)), 'resto_casa': (roto, [(c, i) for c in PINTA for i in range(3)], dict(fw=64, fh=48, dist=17, look=1.75)), 'bldg': (puesto, [None], dict(fw=64, fh=48, dist=14, look=1.4)), 'casa_campo': (casa, ['baja', 'altillo', 'ele', 'galeria', 'agregado', 'chica'], dict(fw=64, fh=48, dist=17, look=1.75))}
def hornea(QUE):
    global RAIZ
    for k in os.environ.get('HOJAS', ','.join(QUE)).split(','):
        f, tipos, c = QUE[k]; giros = c.get('giros', GIROS)
        for i, t in enumerate(tipos):
            if os.environ.get('TIPO') and str(i) not in os.environ['TIPO'].split(','): continue
            limpia(); MATS.clear(); VN[0] = 0; R.seed(82 + i); RAIZ = bpy.data.objects.new('raiz', None); sc.collection.objects.link(RAIZ); f(t)
            cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; e0 = math.atan2(2.0 - c['look'], c['dist']) - math.radians(c.get('elev', 0)); dd = math.hypot(c['dist'], 2.0 - c['look']); cam.location = (0, -dd * math.cos(e0), c['look'] + dd * math.sin(e0)); cam.rotation_euler = (Vector((0, 0, c['look'])) - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(24)
            sc.render.resolution_x, sc.render.resolution_y = c['fw'] * E, c['fh'] * E
            for j, g in enumerate(giros):
                RAIZ.rotation_euler = (0, 0, g)          # (se ve el costado izquierdo: el del que pasa por la izquierda; del otro lado, el juego lo espeja)
                for p in (0, 1):
                    modo(p); sc.view_settings.view_transform = 'Raw' if p else 'Standard'; sc.cycles.samples = 1 if p else 24; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = .01 if p else 1.; sc.cycles.use_denoising = False
                    sc.render.filepath = os.path.join(SALIDA, '%s_%d_%d_%s.png' % (k, i, j, 'cn'[p])); bpy.ops.render.render(write_still=True)
            print('EDIFICIO', k, t)
if __name__ == '__main__': hornea(QUE)

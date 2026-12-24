# EL GLOBO CON CARITA DEL TUTORIAL, FINO (23/12/2026, el autor: "los globos de practica en el tutorial parecen un papel. Hay que mejorarlos como
# mejoramos la mayoria de las cosas de forma visual, las estructuras y demas"). Mismo horno y misma salida que edificios_finos.py (leer ese encabezado).
#
#   SALIDA=<carpeta> [TIPO=0,1] Blender -b --python-exit-code 1 -P globo_fino.py       y despues globo_empaca.py
#
# Mide y se para igual que modelos_tierra.globo, que es el que fija el choque (core/hitbox.js GLOBO). Una fila por carita (0..3) y una sin carita (4); de
# cada una, CINCO POSES del vaiven: cabecea, se bandea y colea sobre su cable. SIMPLIFICADO: las tres aletas van una arriba y dos abajo, como en el
# globo de siempre, y las amarras se juntan en un solo punto.
import importlib.util, math, os, random
import numpy as np
from mathutils import Matrix, Vector
import bpy
s = importlib.util.spec_from_file_location('edificios_finos', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'edificios_finos.py')); E = importlib.util.module_from_spec(s); s.loader.exec_module(E)
lin = E.lin; EST = [(-2.05, .05, .05), (-1.85, .55, .46), (-1.30, .90, .75), (-.40, 1.0, .82), (.50, .94, .77), (1.30, .66, .55), (2.05, .32, .28), (2.40, .06, .06)]
GAJOS = 14; CENA = .4                         # cuantos paños a lo redondo; y cuanto esta girada la trompa hacia la derecha
NUDO = Vector((0, -.15, -1.42))               # donde se juntan las amarras: de ahi sale el cable, que lo dibuja el juego

# ---------------- las caritas: aerosol en una imagen (borde blando, polvo alrededor, chorreadas), proyectada de frente sobre la trompa ----------------
NE = '#15130f'; VE = '#1f8a3a'; AM = '#f2c21a'; RO = '#c8362a'
CARAS = [
    [(NE, .062, [[(-.24, .32), (-.24, .15)], [(.24, .32), (.24, .15)], [(-.44, .02), (-.33, -.15), (-.16, -.27), (0, -.30), (.16, -.27), (.33, -.15), (.44, .02)], [(-.49, .04), (-.39, .06)], [(.39, .06), (.49, .04)]])],
    [(NE, .062, [[(-.42, .38), (-.10, .24)], [(.42, .38), (.10, .24)], [(-.24, .13), (-.23, .08)], [(.24, .13), (.23, .08)], [(-.36, -.33), (-.18, -.20), (0, -.16), (.18, -.20), (.36, -.33)]])],
    [(AM, .062, [[(-.38, .18), (-.24, .30), (-.10, .18)], [(.24, .32), (.24, .16)], [(-.42, -.05), (-.20, -.20), (0, -.24), (.22, -.19), (.42, -.07)]]), (RO, .058, [[(.05, -.27), (.07, -.38), (.14, -.42), (.21, -.36), (.20, -.24)], [(.13, -.27), (.13, -.36)]])],
    [(VE, .058, [[(-.34, .31), (-.13, .10)], [(-.13, .31), (-.34, .10)], [(.13, .31), (.34, .10)], [(.34, .31), (.13, .10)], [(-.42, -.21), (-.28, -.12), (-.14, -.25), (0, -.12), (.14, -.25), (.28, -.12), (.42, -.22)]])],
]
def pinta(n, T=768):
    r = random.Random(1982 + n * 7); rg = np.random.default_rng(1982 + n); y, x = np.mgrid[0:T, 0:T]; X = (x + .5) / T * 1.3 - .65; Y = (y + .5) / T * 1.3 - .65; rgb = np.zeros((T, T, 3)); al = np.zeros((T, T))
    X = X + .008 * np.sin(Y * 23 + n); Y = Y + .008 * np.sin(X * 19 + n * 2)                       # (a pulso)
    def seg(a, b): dx, dy = b[0] - a[0], b[1] - a[1]; t = np.clip(((X - a[0]) * dx + (Y - a[1]) * dy) / max(1e-9, dx * dx + dy * dy), 0, 1); return np.hypot(X - a[0] - t * dx, Y - a[1] - t * dy)
    for c, g, tr in CARAS[n]:
        d = np.full((T, T), 9.); ch = np.full((T, T), 9.)
        for p in tr:
            for a, b in zip(p, p[1:]): d = np.minimum(d, seg(a, b))
        for p in tr:
            if r.random() < .75: q = r.choice(p[len(p) // 3:] or p); q = (q[0] + r.uniform(-.02, .02), q[1] - .03); la = r.uniform(.07, .17); ch = np.minimum(ch, seg(q, (q[0], q[1] - la)) - .004); ch = np.minimum(ch, np.hypot(X - q[0], Y - q[1] + la) - .010)
        a = np.clip((g - d) / .020, 0, 1); a = np.maximum(a, np.clip((.013 - ch) / .008, 0, 1)); polvo = np.clip(1 - (d - g) / .085, 0, 1) ** 2 * .55; a = np.maximum(a, np.where(rg.random((T, T)) < polvo * .5, .8, polvo * .28))
        col = np.array(lin(c)[:3]); rgb = np.where(a[..., None] > .02, col, rgb); al = np.maximum(al, a)
    im = bpy.data.images.new('cara%d' % n, T, T, alpha=True, float_buffer=True); im.colorspace_settings.name = 'Non-Color'; im.pixels.foreach_set(np.dstack([rgb, al]).astype(np.float32).ravel()); im.pack(); return im

# ---------------- la tela: paños de distinto tono, costura con puntadas, cintas a lo redondo, lo que chorrea, la panza en sombra con el reflejo del mar ----------------
def tela(nombre, color, cara=None, gajos=GAJOS, cintas=()):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; N.clear(); base = lin(color); osc = lambda k: tuple(v * k for v in base[:3]) + (1,)
    def n(t, **k):
        o = N.new(t); [setattr(o, a, b) for a, b in k.items()]; return o
    def ma(op, *v):
        o = n('ShaderNodeMath', operation=op); [L.new(q, o.inputs[i]) if not isinstance(q, (int, float)) else setattr(o.inputs[i], 'default_value', q) for i, q in enumerate(v)]; return o.outputs[0]
    def ra(v, a, b): o = n('ShaderNodeMapRange', clamp=True); L.new(v, o.inputs[0]); o.inputs[1].default_value = a; o.inputs[2].default_value = b; return o.outputs[0]
    def mez(f, a, b, modo='MIX'):
        o = n('ShaderNodeMix', data_type='RGBA', blend_type=modo)
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, (int, float, tuple)): o.inputs[i].default_value = v
            else: L.new(v, o.inputs[i])
        return o.outputs[2]
    uv = n('ShaderNodeUVMap', uv_map='uv'); q = n('ShaderNodeSeparateXYZ'); L.new(uv.outputs[0], q.inputs[0]); U, V = q.outputs[0], q.outputs[1]
    def ruido(su, sv, w=0., det=3): c = n('ShaderNodeCombineXYZ'); L.new(ma('MULTIPLY', U, su), c.inputs[0]); L.new(ma('MULTIPLY', V, sv), c.inputs[1]); c.inputs[2].default_value = w; o = n('ShaderNodeTexNoise'); o.inputs['Scale'].default_value = 1.; o.inputs['Detail'].default_value = det; L.new(c.outputs[0], o.inputs['Vector']); return o.outputs[0]
    fu = ma('FRACT', U); aj = ma('MINIMUM', fu, ma('SUBTRACT', 1., fu)); wn = n('ShaderNodeTexWhiteNoise', noise_dimensions='2D'); w = n('ShaderNodeCombineXYZ'); L.new(ma('FLOOR', U), w.inputs[0]); L.new(ma('FLOOR', ma('MULTIPLY', V, 1.15)), w.inputs[1]); L.new(w.outputs[0], wn.inputs[0])
    c = mez(ma('MULTIPLY', wn.outputs[0], .30), base, osc(.66)); c = mez(ma('MULTIPLY', ra(ruido(1.3, 2.2), .40, .66), .30), c, osc(.60))
    c = mez(ma('MULTIPLY', ra(ruido(5., .8, 9.), .54, .74), .34), c, lin('#6f7468'))                                                                              # lo que chorreo la lluvia
    c = mez(ma('MULTIPLY', ra(aj, .075, .02), .55), c, osc(1.18)); c = mez(ma('MULTIPLY', ma('LESS_THAN', aj, .022), .80), c, osc(.30))                              # la cinta de la costura y la costura
    c = mez(ma('MULTIPLY', ma('MULTIPLY', ma('LESS_THAN', ma('ABSOLUTE', ma('SUBTRACT', aj, .058)), .010), ma('GREATER_THAN', ma('FRACT', ma('MULTIPLY', V, 15.)), .45)), .55), c, osc(.34))   # las puntadas
    for v in cintas: d = ma('ABSOLUTE', ma('SUBTRACT', V, v)); c = mez(ma('MULTIPLY', ma('LESS_THAN', d, .050), .55), c, osc(.74)); c = mez(ma('MULTIPLY', ma('LESS_THAN', ma('ABSOLUTE', ma('SUBTRACT', d, .050)), .009), .8), c, osc(.32))
    if cara is not None:
        u2 = n('ShaderNodeUVMap', uv_map='cara'); t = n('ShaderNodeTexImage', image=cara, extension='CLIP'); L.new(u2.outputs[0], t.inputs[0]); c = mez(ma('MULTIPLY', t.outputs[1], ma('SUBTRACT', 1., ma('MULTIPLY', ra(ruido(6., 9., 3.), .56, .74), .32))), c, t.outputs[0])
    geo = n('ShaderNodeNewGeometry'); z = n('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], z.inputs[0]); nz = z.outputs[2]
    c = mez(ra(nz, .45, -.62), c, mez(1., c, (.24, .31, .40, 1), 'MULTIPLY')); c = mez(ma('MULTIPLY', ra(nz, -.70, -1.), .35), c, lin('#5f7c8c'))                      # la panza
    ao = n('ShaderNodeAmbientOcclusion', samples=24); ao.inputs['Distance'].default_value = .40; g = n('ShaderNodeCombineColor'); os_ = ma('MULTIPLY_ADD', ma('POWER', ao.outputs['AO'], 1.3), .72, .28); [L.new(os_, g.inputs[i]) for i in range(3)]
    em = n('ShaderNodeEmission'); L.new(mez(1., c, g.outputs[0], 'MULTIPLY'), em.inputs[0])
    b = n('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .035; L.new(ma('MULTIPLY', ruido(2.4, 5.5, 5., 2), ma('MULTIPLY_ADD', ra(aj, .30, .0), .9, .1)), b.inputs['Height'])      # la tela fruncida contra la costura
    sn = n('ShaderNodeSeparateXYZ'); L.new(b.outputs[0], sn.inputs[0]); cc = n('ShaderNodeCombineColor'); L.new(ma('MULTIPLY_ADD', sn.outputs[0], .5, .5), cc.inputs[0]); L.new(ma('MULTIPLY_ADD', sn.outputs[2], .5, .5), cc.inputs[1]); cc.inputs[2].default_value = 90 / 255
    e2 = n('ShaderNodeEmission'); L.new(cc.outputs[0], e2.inputs[0]); out = n('ShaderNodeOutputMaterial'); L.new(em.outputs[0], out.inputs[0]); E.MATS[nombre] = (m, em.outputs[0], e2.outputs[0], out); return E.MATS[nombre]

# ---------------- las formas. La trompa mira a la camara (-Y); Z arriba ----------------
def medio(y):
    """medio ancho y medio alto de la bolsa en `y`, sin quiebres entre las estaciones"""
    ys, a, b = zip(*EST); t = np.clip(y, ys[0], ys[-1]); i = max(0, min(len(ys) - 2, int(np.searchsorted(ys, t) - 1))); h = ys[i + 1] - ys[i]; u = (t - ys[i]) / h
    def q(v): d = lambda k: (v[min(k + 1, len(v) - 1)] - v[max(k - 1, 0)]) / (ys[min(k + 1, len(v) - 1)] - ys[max(k - 1, 0)]); return v[i] * (2 * u ** 3 - 3 * u * u + 1) + d(i) * h * (u ** 3 - 2 * u * u + u) + v[i + 1] * (3 * u * u - 2 * u ** 3) + d(i + 1) * h * (u ** 3 - u * u)
    return max(.02, q(a)), max(.02, q(b))
CINTAS = (-1.05, -.05, .95)
def piel(y, th, fuera=0.):
    a, b = medio(y); g = abs(math.sin(th * GAJOS / 2)); k = 1 - .050 * (1 - g ** .55) - .018 * max(0, 1 - min(abs(y - c) for c in CINTAS) / .10) + fuera
    return Vector((a * k * math.cos(th), y, b * k * math.sin(th)))
def malla(nombre, f, nu, nv, m, uv, cara=None):
    P = [f(i / nu, j / nv) for i in range(nu + 1) for j in range(nv + 1)]; ix = lambda i, j: i * (nv + 1) + j; F = [(ix(i, j), ix(i + 1, j), ix(i + 1, j + 1), ix(i, j + 1)) for i in range(nu) for j in range(nv)]
    me = bpy.data.meshes.new(nombre); me.from_pydata(P, [], F); l = me.uv_layers.new(name='uv'); l2 = me.uv_layers.new(name='cara')
    for p in me.polygons:
        for li in p.loop_indices: v = me.loops[li].vertex_index; l.data[li].uv = uv(v // (nv + 1) / nu, v % (nv + 1) / nv); l2.data[li].uv = cara(P[v]) if cara else (9, 9)
    me.materials.append(m[0]); o = bpy.data.objects.new(nombre, me); E.sc.collection.objects.link(o); o.parent = E.RAIZ; me.shade_smooth(); return o
def globo(n):
    im = pinta(n) if n < 4 else None; bolsa = tela('bolsa', '#98a5ad', im, cintas=CINTAS); al = tela('aleta', '#8d9aa2', gajos=5); cu = E.mat('cuerda', '#6b6455', mugre=0); cu2 = E.mat('cuerda2', '#8f866f', mugre=0); par = E.mat('parche', '#8b979c', mugre=.0); fi = E.mat('herraje', '#4b5358', mugre=0, codigo=90)
    # la carita: de frente a la camara, sobre la trompa
    d = Vector((math.sin(-CENA), -math.cos(-CENA), 0)); de = Vector((math.cos(CENA), -math.sin(CENA), 0)); C = Vector((0, -1.0, .03)) - de * .16; LADO = 1.30
    cara = lambda p: (((p - C).dot(de) / LADO) / 1.3 + .5, ((p - C).z / LADO) / 1.3 + .5) if p.y < .9 else (9, 9)
    y0, y1 = EST[0][0], EST[-1][0]; Y = lambda v: y0 + (y1 - y0) * (.5 - .5 * math.cos(math.pi * v))
    malla('bolsa', lambda u, v: piel(Y(v), -2 * math.pi * u), GAJOS * 12, 110, bolsa, lambda u, v: (u * GAJOS, Y(v)), cara)
    # las tres aletas: almohadones de cuatro costillas, mas gordos contra la bolsa
    for i in range(3):
        an = i * 2 * math.pi / 3 + math.pi / 2; ra = Vector((math.cos(an), 0, math.sin(an))); la = Vector((-math.sin(an), 0, math.cos(an)))
        def f(u, v, ra=ra, la=la):
            sp = .10 + 1.18 * v; cu_ = .80 * (1 - .30 * v ** 2) * math.sqrt(max(0, 1 - max(0, (v - .62) / .38) ** 2)); t = 2 * math.pi * u; k = math.cos(t); y = 1.72 + .10 * v + cu_ * k
            g = .185 * (1 - .35 * v) * math.sqrt(max(0, 1 - max(0, (v - .55) / .45) ** 2)) * abs(math.sin(t)) ** .8 * (.72 + .28 * abs(math.sin((y - 1.0) * math.pi / .36))); return ra * sp + la * (g if math.sin(t) > 0 else -g) + Vector((0, y, 0))
        malla('aleta', f, 72, 30, al, lambda u, v: ((1.72 + .8 * math.cos(2 * math.pi * u) - 1.0) / .36, v * 1.2))
        for v in (.20,): pts = [f(q / 48, v) * 1. for q in range(49)]; [E.palo(a, b, .020, cu2, 5) for a, b in zip(pts, pts[1:]) if (a - b).length > 1e-4]     # el cordon que la ata a la bolsa
        for sg in (-1, 1):                                                                                                                                       # los vientos de la punta a la bolsa
            p = ra * 1.02 + Vector((0, 1.40, 0)); q = piel(.72, an + sg * .62, .01); E.palo(p, q, .0085, cu, 4)
    # la trompa: herraje y anillo; la boca de aire, en la panza
    E.palo((0, -2.02, 0), (0, -2.12, 0), .075, fi, 12); E.palo((0, -2.10, 0), (0, -2.16, 0), .035, fi, 8)
    p = piel(-.62, -math.pi / 2); E.palo(p + Vector((0, .10, .05)), p + Vector((0, -.16, -.17)), .135, al, 14); E.palo(p + Vector((0, -.155, -.166)), p + Vector((0, -.165, -.176)), .105, E.mat('boca', '#23282b', mugre=0), 14)
    # LAS AMARRAS: un parche cosido, su ojal y la cuerda, de cada lado; todas al nudo
    for sg in (-1, 1):
        for y in (-1.42, -.82, -.22, .38, .98):
            th = -math.pi / 2 + sg * (1.02 if abs(y) < 1 else .92); p = piel(y, th, .012); no = Vector((p.x, 0, p.z * 1.4)).normalized(); t1 = Vector((0, 1, 0)); t2 = no.cross(t1); E.caras('parche', [[p + (t1 * math.cos(a) * .10 + t2 * math.sin(a) * .13) + no * .006 for a in [k * math.pi / 5 for k in range(10)]][::-1 if t2.cross(t1).dot(no) > 0 else 1]], par)
            E.palo(p + no * .004, p + no * .035, .030, fi, 8); m = (p + NUDO) / 2 + Vector((0, 0, -.035)); E.palo(p + no * .02, m, .0105, cu, 5); E.palo(m, NUDO, .0105, cu, 5)
    E.palo(NUDO + Vector((0, 0, .05)), NUDO - Vector((0, 0, .06)), .040, fi, 8)
    for x, y, l in ((.42, -1.55, .62), (-.40, -1.50, .48), (.30, 1.55, .5)):                                                                                       # los cabos sueltos, de sujetarlo en tierra
        p = piel(y, math.atan2(-.8, x)); a = p; [(E.palo(a, b := p + Vector((.03 * math.sin(k * 1.7 + x * 9), .05 * k * k / 16, -l * k / 5)), .0095, cu2, 4), a := b) for k in range(1, 6)]

POSES = [(-1, .02), (-.5, -.015), (0, .0), (.5, .015), (1, -.02)]
def hornea():
    sal = E.SALIDA
    for n in [int(v) for v in os.environ.get('TIPO', '0,1,2,3,4').split(',')]:
        E.limpia(); E.MATS.clear(); E.RAIZ = bpy.data.objects.new('raiz', None); E.sc.collection.objects.link(E.RAIZ); globo(n); sc = E.sc
        cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); sc.collection.objects.link(cam); sc.camera = cam; e0 = math.atan2(2., 11.); dd = math.hypot(11., 2.); cam.location = (0, -dd * math.cos(e0), dd * math.sin(e0)); cam.rotation_euler = (-cam.location).to_track_quat('-Z', 'Y').to_euler(); cam.data.sensor_fit = 'VERTICAL'; cam.data.angle = math.radians(24); sc.render.resolution_x = sc.render.resolution_y = 48 * E.E
        for j, (q, c) in enumerate(POSES):
            if os.environ.get('POSE') and str(j) not in os.environ['POSE']: continue
            E.RAIZ.matrix_world = Matrix.Rotation(CENA + .10 * q, 4, 'Z') @ Matrix.Rotation(c * 2, 4, 'X') @ Matrix.Rotation(.12 * q, 4, 'Y')
            for p in (0, 1):
                E.modo(p); sc.view_settings.view_transform = 'Raw' if p else 'Standard'; sc.cycles.samples = 1 if p else 32; sc.cycles.pixel_filter_type = 'BOX'; sc.cycles.filter_width = .01 if p else 1.; sc.cycles.use_denoising = False
                sc.render.filepath = os.path.join(sal, 'globo_%d_%d_%s.png' % (n, j, 'cn'[p])); bpy.ops.render.render(write_still=True)
if __name__ == '__main__': hornea()

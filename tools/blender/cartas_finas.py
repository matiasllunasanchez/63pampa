# LOS DIBUJOS DE LAS CARTAS, FINOS (24/12/2026, el autor: "Actualicemos todas las imagenes de las cartas, las estampitas son las qe tienen los diseños
# nuevos"; "Y las qe no esten rehacelas estilo pixelart"). Las cartas que ya tenian su estampita usan ese dibujo; aca estan las demas. Sobre los modelos de
# modelos_cartas.py, con mas detalle, y las piruetas de nuevo: estela de humo en bocanadas y mar con olas. Los hornea cartas_horno.py; el pixel art, cartas_pixel.py.
import importlib.util, math, os, random
import bpy, bmesh
from mathutils import Vector
_s = importlib.util.spec_from_file_location('mc_f', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'modelos_cartas.py')); C = importlib.util.module_from_spec(_s); _s.loader.exec_module(C)
M = C.M; loft, elipsoide, caja, disco, _obj = C.loft, C.elipsoide, C.caja, C.disco, C._obj
_marco, _vacio, _encuadrar, _mat, _cil, _barra, _avion, _apuntar, _adoptar, _aleta_eje = C._marco, C._vacio, C._encuadrar, C._mat, C._cil, C._barra, C._avion, C._apuntar, C._adoptar, C._aleta_eje

def _encuadrar(raiz, pose, giro=(0, 0, 0), tam=3.0):
    """como el de modelos_cartas, pero mide la malla con sus modificadores (el ala espejada del Mirage quedaba afuera)"""
    pose.rotation_euler = giro; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); inv = raiz.matrix_world.inverted(); xs, ys = [], []
    for o in pose.children_recursive:
        if o.type != 'MESH' or o.hide_render: continue
        e = o.evaluated_get(dg); me = e.to_mesh(); m = inv @ o.matrix_world
        for v in me.vertices: q = m @ v.co; xs.append(q.x); ys.append(q.y)
        e.to_mesh_clear()
    s = tam / max(max(xs) - min(xs), max(ys) - min(ys)); pose.scale = (s, s, s); pose.location = (-(max(xs) + min(xs)) / 2 * s, -(max(ys) + min(ys)) / 2 * s, 0); return raiz

def _tiro(g, K, punta='#59646b', banda=None, s=1.0):
    """un tiro de 20 mm parado: culote con su ranura, vaina, cuello, y la punta con su banda"""
    l, l2 = _mat(K, 'fl', '#d2a544'), _mat(K, 'fl2', '#94702a')
    _cil('culote', g, l, [(-.98, .20), (-.90, .20)]); _cil('ranura', g, l2, [(-.90, .155), (-.83, .155)]); _cil('vaina', g, l, [(-.83, .20), (.16, .185), (.30, .150), (.42, .150)])
    _cil('forro', g, _mat(K, 'fcob', '#b3673a'), [(.42, .153), (.50, .153)]); _cil('punta', g, _mat(K, 'fp' + punta, punta), [(.50, .150), (.66, .145), (.86, .105), (1.00, .055), (1.05, .02)])
    if banda: _cil('banda', g, _mat(K, 'fb' + banda, banda), [(.55, .156), (.66, .150)])

def carta_cinta(T, K):
    raiz, p = _marco(T, 'cinta'); es = _mat(K, 'cie', '#3c4449')
    for i in range(9):
        t = i / 8; g = _vacio(p, 't%d' % i); g.location = (-1.75 + 3.5 * t, .62 * math.cos((t - .5) * math.pi * 1.9), 0); g.rotation_euler = (0, 0, -.30 * math.sin((t - .5) * math.pi * 1.9))
        _tiro(g, K, '#4d5860' if i % 3 else '#c23a2a')
        for y in (-.45, .02): _cil('esl', g, es, [(y - .075, .222), (y + .075, .222)])
        caja('une', (.22, -.22, .03), (.20, .30, .10), g, es)
    return _encuadrar(raiz, p, (.15, -.30, -.10), tam=3.45)

def carta_bala(T, K):
    """la perforante, saliendo de la chapa que atraveso"""
    raiz, p = _marco(T, 'bala'); r = random.Random(4); ch, ch2, ch3 = _mat(K, 'bch', '#77848c'), _mat(K, 'bch2', '#a9b6bd'), _mat(K, 'bch3', '#1c2226')
    bm = bmesh.new(); n = 18; ang = [2 * math.pi * i / n for i in range(n)]; rad = [.40 * r.uniform(.85, 1.2) for _ in ang]                 # la chapa con su agujero
    def borde(a): c, s = math.cos(a), math.sin(a); k = 1.25 / max(abs(c), abs(s)); return (c * k, s * k)
    ang2 = sorted(ang + [math.pi / 4 + k * math.pi / 2 for k in range(4)]); rad = {a: .40 * r.uniform(.85, 1.2) for a in ang2}
    a0 = [bm.verts.new((rad[a] * math.cos(a), rad[a] * math.sin(a), 0)) for a in ang2]; b0 = [bm.verts.new((*borde(a), 0)) for a in ang2]
    for i in range(len(ang2)): j = (i + 1) % len(ang2); bm.faces.new((a0[i], b0[i], b0[j], a0[j]))
    me = bpy.data.meshes.new('chapa'); bm.to_mesh(me); bm.free(); o = _obj('chapa', me, p, ch); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .16; s.offset = 0
    for i in range(len(ang2)):                                                                                                                 # los petalos doblados para afuera
        a, b = ang2[i], ang2[(i + 1) % len(ang2)] + (2 * math.pi if i == len(ang2) - 1 else 0); m = (a + b) / 2; q = r.uniform(.30, .55); pa, pb = rad[a], rad[ang2[(i + 1) % len(ang2)]]
        me = bpy.data.meshes.new('pet'); me.from_pydata([(pa * math.cos(a), pa * math.sin(a), .07), (pb * math.cos(b), pb * math.sin(b), .07), ((pa + .24) * math.cos(m), (pa + .24) * math.sin(m), q)], [], [(0, 1, 2)]); o = _obj('pet', me, p, ch2); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .03
    for x in (-1.08, 1.08):
        for y in (-1.08, -.36, .36, 1.08): elipsoide('rem', (x, y, .09), (.075, .075, .05), p, ch2, seg=10, anillos=5)
    g = _vacio(p, 'tiro'); g.location = (0, 0, 1.0); g.rotation_euler = (math.pi / 2, 0, 0); g.scale = (1.55,) * 3; ac = _mat(K, 'bac', '#c6d0d6')
    _cil('nucleo', g, ac, [(-.95, .17), (-.05, .17), (.25, .150), (.52, .095), (.72, .035), (.78, .0)]); _cil('banda', g, _mat(K, 'bro', '#c8392b'), [(-.22, .178), (-.08, .178)]); _cil('cob', g, _mat(K, 'bco', '#c07a3e'), [(-.62, .180), (-.48, .180)])
    for i in range(7): a = r.uniform(0, 6.28); d = r.uniform(.5, .95); _barra('esq%d' % i, p, _mat(K, 'bes', '#ffce5a'), (d * math.cos(a), d * math.sin(a), .5), (1.35 * d * math.cos(a), 1.35 * d * math.sin(a), .95), .035)
    return _encuadrar(raiz, p, (.42, .92, 0), tam=3.45)

def _bomba(g, K, n, largo, r, cu='#6d7a45', am='#efc02f', co='#4a552f'):
    C._bomba(g, K, n, largo=largo, r=r, cuerpo=cu, anillo=am, cola=co); z0 = -largo / 2
    M.loft(n + 'esp', [(z0 - .11 * largo, r * .10, r * .10, 0), (z0 - .05 * largo, r * .26, r * .26, 0), (z0 + .02 * largo, r * .30, r * .30, 0)], g, _mat(K, 'aesp', '#aeb8bd'), n=10, cerrar=(True, False))
    for z in (-.10, .12): caja(n + 'o', (0, r * 1.05, z * largo), (.05, r * .35, .10), g, _mat(K, 'aore', '#2c3236'))

def carta_brp(T, K):
    raiz, p = _marco(T, 'brp'); _bomba(p, K, 'brp', 2.7, .36)
    bm = bmesh.new(); n, H = 16, 7; R = 1.05; z0 = 2.35
    fi = [[bm.verts.new((R * math.sin(t) * math.cos(2 * math.pi * i / n), R * math.sin(t) * math.sin(2 * math.pi * i / n), z0 + .85 * math.cos(t))) for i in range(n)] for t in [(k + .7) * (math.pi / 2) / (H - .3) for k in range(H)]]
    for a, b in zip(fi, fi[1:]):
        for i in range(n): f = bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i])); f.material_index = (i // 2) % 2; f.smooth = True
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new('cas'); bm.to_mesh(me); bm.free(); o = _obj('cas', me, p, _mat(K, 'cb', '#eeeae0')); me.materials.append(_mat(K, 'cn', '#e2662a')); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .05
    for i in range(0, n, 2): a = 2 * math.pi * i / n; _barra('cu', p, _mat(K, 'ccu', '#e6dfc8'), (0, 0, 1.30), (R * math.cos(a), R * math.sin(a), z0), .030)
    return _encuadrar(raiz, p, (.38, 2.35, .28), tam=3.45)

def carta_snakeye(T, K):
    raiz, p = _marco(T, 'snakeye'); _bomba(p, K, 'snk', 2.7, .36); al, al2 = _mat(K, 'sa', '#98a266'), _mat(K, 'sa2', '#56603a'); _cil('cano', _g(p, (0, 0, 1.2), (math.pi / 2, 0, 0)), al2, [(-.35, .20), (.45, .17)])
    for i in range(4):
        g = _vacio(p, 'g%d' % i); g.location = (0, 0, .95); g.rotation_euler = (0, 0, math.pi / 4 + i * math.pi / 2); h = _vacio(g, 'h'); h.location = (.2, 0, 0); h.rotation_euler = (0, .98, 0)
        caja('hoja', (0, 0, .62), (.05, .46, 1.24), h, al); caja('nervio', (.04, 0, .60), (.05, .09, 1.16), h, al2); caja('punta', (.03, 0, 1.22), (.09, .48, .07), h, al2); _barra('punt', g, al2, (.12, 0, .62), (.62, 0, .52), .06)
    return _encuadrar(raiz, p, (.42, 2.30, .18), tam=3.45)
def _g(p, l, r=(0, 0, 0)): g = _vacio(p, 'g'); g.location = l; g.rotation_euler = r; return g

def carta_ter(T, K):
    raiz, p = _marco(T, 'ter'); v, v2, os_ = _mat(K, 'tv', '#c4cdd1'), _mat(K, 'tv2', '#8e999f'), _mat(K, 'tv3', '#30373b')
    caja('ala', (0, 1.22, .1), (1.9, .12, 1.7), p, _mat(K, 'tala', '#b89e6c')); caja('ala2', (.42, 1.22, .1), (.55, .135, 1.71), p, _mat(K, 'tala2', '#4f5f36')); caja('pilon', (0, .92, .05), (.14, .55, 1.35), p, v)
    caja('viga', (0, .52, 0), (.30, .28, 2.5), p, v2); caja('tapa', (0, .52, -1.27), (.24, .22, .06), p, os_)
    for z in (-.75, 0, .75): caja('ab', (0, .52, z), (.34, .10, .16), p, os_)
    for i, (x, y) in enumerate(((-.47, .16), (.47, .16), (0, -.36))): _bomba(_g(p, (x, y, .12 * (i == 2))), K, 'tb%d' % i, 2.35, .30)
    return _encuadrar(raiz, p, (.22, 2.45, 0), tam=3.45)

def _fuego(nombre, cols=('#f0601a', '#ff9a2e', '#ffd45c', '#fff7da')):
    """el fuego: blanco donde se lo mira de frente, naranja en el canto"""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; N, L = m.node_tree.nodes, m.node_tree.links; N.clear(); m['emite'] = 1; w = N.new('ShaderNodeLayerWeight'); w.inputs[0].default_value = .5; r = N.new('ShaderNodeValToRGB'); r.color_ramp.interpolation = 'CONSTANT'; e = r.color_ramp.elements
    li = lambda h: tuple(((v / 255 + .055) / 1.055) ** 2.4 if v > 10 else v / 255 / 12.92 for v in bytes.fromhex(h[1:])) + (1,)
    e[0].position, e[0].color = 0, li(cols[3]); e[1].position, e[1].color = .30, li(cols[2])
    for q, c in ((.52, cols[1]), (.74, cols[0])): k = e.new(q); k.color = li(c)
    em = N.new('ShaderNodeEmission'); o = N.new('ShaderNodeOutputMaterial'); L.new(w.outputs['Facing'], r.inputs[0]); L.new(r.outputs[0], em.inputs[0]); L.new(em.outputs[0], o.inputs[0]); return m
def _llama(p, K, z0, r, l, cap=None):
    loft('ll', [(z0, r, r, 0), (z0 + l * .10, r * 1.12, r * 1.12, 0), (z0 + l * .35, r * .92, r * .92, 0), (z0 + l * .70, r * .52, r * .52, 0), (z0 + l, .01, .01, 0)], p, _fuego('ll'), n=20, cerrar=(True, True)); return
    for i, c in enumerate(cap):
        k = (1, .68, .36)[i]; m = K['mat_emisivo']('ll%d' % i + str(z0), c); loft('ll%d' % i, [(z0, r * k, r * k, 0), (z0 + l * .18, r * k * 1.12, r * k * 1.12, 0), (z0 + l * .55 * (1.1 - .15 * i), r * k * .66, r * k * .66, 0), (z0 + l * (1 - .22 * i), .01, .01, 0)], p, m, n=12, cerrar=(True, True), x0=0)

def carta_exocet(T, K):
    raiz, p = _marco(T, 'exocet'); g = _vacio(p, 'e'); g.scale = (1.35, 1.35, 1); C._exocet_am39(g, K); _llama(p, K, 2.02, .16, 1.0); r = random.Random(3)
    h = [_mat(K, 'eh%d' % i, c) for i, c in enumerate(('#f2f4f1', '#cfd6d8'))]
    for i in range(16): t = i / 15; q = .12 + .20 * t; elipsoide('h', (r.uniform(-.10, .10) * (1 + t), r.uniform(-.10, .10) * (1 + t), 2.95 + 1.25 * t), (q, q, q), p, h[i % 2], seg=10, anillos=6)
    return _encuadrar(raiz, p, (.50, .85, .12), tam=3.55)

def carta_posc(T, K):
    """la cola del avion con la poscombustion larga"""
    raiz, p = _marco(T, 'posc'); cu, cu2, me_, os_ = _mat(K, 'pc', '#b99f6d'), _mat(K, 'pc2', '#52623a'), _mat(K, 'pm', '#7f8a90'), _mat(K, 'po', '#2a3034')
    loft('fus', [(-1.5, .66, .72, 0), (-.5, .64, .68, 0), (.35, .54, .56, 0)], p, cu, n=22, cerrar=(True, False)); loft('man', [(-1.0, .665, .715, 0), (-.45, .645, .69, 0)], p, cu2, n=22, cerrar=(False, False)); loft('aro', [(.35, .55, .57, 0), (.45, .55, .57, 0)], p, os_, n=22, cerrar=(False, False))
    for i in range(14): a = 2 * math.pi * i / 14; q = _g(p, (0, 0, .45), (0, 0, a)); o = caja('pet', (.49, 0, .24), (.05, .20, .50), q, me_ if i % 2 else _mat(K, 'pm2', '#a9b3b8')); o.rotation_euler = (0, -.16, 0)
    M._subdiv if 0 else None; _aleta_eje('deriva', p, cu2, [(.55, -1.35), (1.75, -.10), (1.75, .38), (.55, .25)], .09, math.pi / 2); _aleta_eje('timon', p, cu, [(.75, .02), (1.70, .16), (1.70, .42), (.75, .32)], .10, math.pi / 2)
    disco('fuego', (0, 0, .70), .44, p, K['mat_emisivo']('pf', '#ffd884'), seg=18); _llama(p, K, .88, .42, 3.7)
    return _encuadrar(raiz, p, (.30, .95, .10), tam=3.55)

def carta_aerosol(T, K): return C.carta_aerosol(T, K)
def carta_bidon(T, K): return C.carta_bidon(T, K)

def carta_reloj(T, K):
    raiz, p = _marco(T, 'reloj'); g = _g(p, (0, 0, 0), (math.pi / 2, 0, 0)); ac, ac2, ne, ro = _mat(K, 'rc', '#b9c4ca'), _mat(K, 'rc2', '#7b878e'), _mat(K, 'rn', '#1f2528'), _mat(K, 'rr', '#cf3527')
    _cil('caja', g, ac2, [(-.30, 1.16), (-.22, 1.25), (.10, 1.25), (.16, 1.25)]); _cil('bisel', g, ac, [(.16, 1.25), (.24, 1.20), (.26, 1.12)]); _cil('esf', g, _mat(K, 're', '#f3eedd'), [(.26, 1.07), (.28, 1.07)])
    _cil('cor', p, ac2, [(1.22, .13), (1.50, .13)]); _cil('cor2', p, ac, [(1.48, .27), (1.72, .27), (1.77, .20)])
    for a in (.72, -.72): q = _g(p, (0, 0, 0), (0, 0, a)); _cil('bot', q, ac, [(1.22, .10), (1.42, .10), (1.42, .16), (1.54, .16)])
    for i in range(60 if 0 else 24): a = i * math.pi / 12; l = .20 if i % 6 == 0 else .12 if i % 2 == 0 else .05; w = .075 if i % 2 == 0 else .045; _barra('m', p, ne, ((.98 - l) * math.cos(a), (.98 - l) * math.sin(a), .30), (.98 * math.cos(a), .98 * math.sin(a), .30), w)
    me = bpy.data.meshes.new('sec'); q = [math.pi / 2 - k * .13 for k in range(9)]; me.from_pydata([(0, 0, .30)] + [(.66 * math.cos(a), .66 * math.sin(a), .30) for a in q], [], [(0, i + 1, i) for i in range(1, 9)]); _obj('sec', me, p, _mat(K, 'rs', '#e9b24a'))      # lo que ya corrio
    _barra('ag', p, ro, (-.10, -.18, .36), (.42, .70, .36), .075); _barra('ag2', p, ne, (0, 0, .35), (0, .56, .35), .09); elipsoide('eje', (0, 0, .40), (.11, .11, .05), p, ro, seg=12, anillos=5)
    for i in range(3): caja('ap%d' % i, (-1.80 + .10 * abs(i - 1), -.50 + i * .5, 0), (.62 - .2 * abs(i - 1), .09, .05), p, _mat(K, 'ra', '#eef2f0'))
    return _encuadrar(raiz, p, (-.12, .30, .12), tam=3.45)

def carta_cajon(T, K):
    """el cajon abierto: bombas adentro y la cinta colgando por afuera"""
    raiz, p = _marco(T, 'cajon'); m, m2, he = _mat(K, 'km', '#7b8552'), _mat(K, 'km2', '#4b5531'), _mat(K, 'kh', '#9aa5aa')
    for z, s in ((.80, 1), (-.80, -1)):
        for y in (-.42, .0, .42): caja('tab', (0, y, z), (3.0, .39, .12), p, m)
    for x in (-1.5, 1.5):
        for y in (-.42, .0, .42): caja('tab', (x, y, 0), (.12, .39, 1.6), p, m)
        for z in (-.80, .80): caja('esq', (x, 0, z), (.26, 1.34, .24), p, m2)
    caja('fondo', (0, -.15, 0), (2.9, .9, 1.5), p, _mat(K, 'kf', '#23291b')); caja('cierre', (-.42, .52, .90), (.34, .30, .10), p, he); C._texto('marca', 'MK 17', .50, _mat(K, 'kt', '#f2c437'), p, (-.42, -.20, .885))
    tp = _g(p, (0, .64, -.84), (-1.95, 0, 0)); [caja('tap', (0, .0, .28 + i * .52), (3.1, .12, .49), tp, m) for i in range(3)]; [caja('tapr', (x, .08, .80), (.2, .08, 1.5), tp, m2) for x in (-1.1, 1.1)]
    for i in range(3): _bomba(_g(p, (-.92 + i * .62, .62 + .08 * (i == 1), .10), (.10, math.pi, 0)), K, 'kb%d' % i, 1.75, .27)
    for i in range(7): g = _g(p, (.98 + .02 * i, .62 - i * .235 + (.0 if i else .05), .98 if i else .80), (0, 0, math.pi / 2)); g.scale = (.52,) * 3; _tiro(g, K, '#4d5860' if i % 3 else '#c23a2a')
    return _encuadrar(raiz, p, (.42, .48, 0), tam=3.5)

def carta_tanques(T, K):
    raiz, p = _marco(T, 'tanques'); b, b2, ra, os_ = _mat(K, 'nb', '#dbe2e4'), _mat(K, 'nb2', '#a3adb2'), _mat(K, 'nr', '#c8392b'), _mat(K, 'no', '#5c676d')
    for x, y, z in ((-.72, -.62, -.2), (.72, .62, .2)):
        g = _g(p, (x, y, z)); r = .46; pr = [(-1.95, .02), (-1.80, .14), (-1.45, .29), (-.95, .41), (-.35, r), (.45, r), (1.05, .37), (1.55, .22), (1.95, .07)]
        M._subdiv(loft('t', [(a, q, q, 0) for a, q in pr], g, b, n=20, expo=2.0, cerrar=(True, True)), 1)
        for a, q, c, w in ((-.95, .418, os_, .035), (.45, r + .008, os_, .035), (-1.52, .272, ra, .10)): loft('j', [(a, q, q, 0), (a + w, q + (.022 if c is ra else 0), q + (.022 if c is ra else 0), 0)], g, c, n=20, expo=2.0, cerrar=(False, False))
        for a in (0, math.pi / 2, math.pi, 3 * math.pi / 2): _aleta_eje('al', g, b2, [(.14, 1.25), (.62, 1.72), (.62, 1.98), (.06, 1.92)], .05, a + math.pi / 4)
        caja('pil', (0, .66, -.10), (.12, .50, 1.25), g, b2); caja('pil2', (0, .92, -.10), (.20, .08, 1.35), g, os_); _cil('tapon', g, os_, [(r - .02, .09), (r + .04, .09)], z=-.75)
    return _encuadrar(raiz, p, (.30, 2.15, .10), tam=3.5)

def _av(T, K, clave, giro, rol=0, tam=3.55):
    raiz, p = _marco(T, clave); av = _adoptar(_avion(T, K, clave), p); av.rotation_euler = (0, 0, rol); return _encuadrar(raiz, p, giro, tam=tam)
def carta_neptune(T, K): return _av(T, K, 'neptune', (-.55, 2.35, -.12))
def carta_mirage(T, K): return _av(T, K, 'mirage', (-.62, 2.45, -.22), -.35)
def carta_peru(T, K):
    raiz, p = _marco(T, 'peru')
    for i, (x, y, z) in enumerate(((-1.1, -.9, 0), (1.3, 1.0, -2.0))): g = _g(p, (x, y, z), (0, 0, 0)); av = _adoptar(_avion(T, K, 'mirage'), g); av.rotation_euler = (0, 0, -.25)
    return _encuadrar(raiz, p, (-.45, 2.25, -.12), tam=3.6)
def carta_learjet(T, K): return _av(T, K, 'learjet', (-.50, 2.45, -.12))

def carta_pinza(T, K):
    """los dos entran a la vez, uno por cada lado"""
    raiz, p = _marco(T, 'pinza'); r = random.Random(9); h = [_mat(K, 'zh%d' % i, c) for i, c in enumerate(('#ffffff', '#e4eaec', '#c3ced3'))]
    for s in (-1, 1):
        g = _vacio(p, 'a'); g.location = (s * 2.55, .5 * s, -.6 * s); d = Vector((-s, -.62, .55)).normalized(); _apuntar(g, d, -s * .55); _adoptar(_avion(T, K, 'sky'), g)
        for i in range(9): q = Vector(g.location) - d * (1.75 + .26 * i); k = .11 + .022 * i; elipsoide('hu', q + Vector([r.uniform(-.05, .05) for _ in range(3)]), (k, k, k), p, h[r.choice((0, 0, 1, 2))], seg=12, anillos=8)
    return _encuadrar(raiz, p, (.18, 0, 0), tam=3.65)

# ---------------- las piruetas ----------------
def _fino(camino, k=10):
    q = [Vector(a) for a in camino]; f = []
    for i in range(len(q) - 1):
        a, b, c, d = q[max(0, i - 1)], q[i], q[i + 1], q[min(len(q) - 1, i + 2)]
        for s in range(k): t = s / k; f.append(.5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3))
    return f + [q[-1]]
def _lomas(p, K, x0, x1, z0, z1, y):
    r = random.Random(8); C_ = ((-2.4, 1.0, 1.7), (-.2, 1.25, 2.9), (1.7, .9, 2.0), (3.5, 1.0, 1.4)); nx, nz = 46, 16; zc = (z0 + z1) / 2
    h = lambda x, z: sum(a * math.exp(-((x - c) / w) ** 2) for c, w, a in C_) * max(0, 1 - (abs(z - zc) / ((z1 - z0) / 2)) ** 2) + .10 * math.sin(x * 5 + z * 3) * math.sin(z * 4 - x * 2)
    V = [(x0 + (x1 - x0) * i / nx, y + max(0, h(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz)), z0 + (z1 - z0) * j / nz) for i in range(nx + 1) for j in range(nz + 1)]; ix = lambda i, j: i * (nz + 1) + j
    me = bpy.data.meshes.new('lom'); me.from_pydata(V, [], [(ix(i, j), ix(i, j + 1), ix(i + 1, j + 1), ix(i + 1, j)) for i in range(nx) for j in range(nz)]); o = _obj('lom', me, p, _mat(K, 'l1', '#7d8347')); [me.materials.append(_mat(K, k, c)) for k, c in (('l2', '#5d6a38'), ('l3', '#a39a63'), ('l4', '#8d9094'))]
    for f in me.polygons: c = f.center; q = c.y - y + r.uniform(-.25, .25); f.material_index = 3 if q > 2.2 else 2 if q > 1.5 else 0 if r.random() < .6 else 1; f.use_smooth = True
def _mar(p, K, x0, x1, z0, z1, y, sem=5, ola=None):
    """una lonja de mar con sus olas: la luz la dan las caras; las crestas, con espuma"""
    r = random.Random(sem); nx, nz = 48, 14; fa = [r.uniform(0, 6) for _ in range(4)]; o_ = lambda x: 0 if not ola else ola[1] * (math.exp(-((x - ola[0]) / .85) ** 2) if x > ola[0] else math.exp(-((x - ola[0]) / .42) ** 2)); h = lambda x, z: o_(x) + .10 * math.sin(x * 2.1 + z * .8 + fa[0]) + .07 * math.sin(x * 3.7 - z * 1.9 + fa[1]) + .05 * math.sin(z * 4.1 + fa[2])
    V = [(x0 + (x1 - x0) * i / nx, y + h(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz), z0 + (z1 - z0) * j / nz) for i in range(nx + 1) for j in range(nz + 1)]; ix = lambda i, j: i * (nz + 1) + j
    F = [(ix(i, j), ix(i, j + 1), ix(i + 1, j + 1), ix(i + 1, j)) for i in range(nx) for j in range(nz)]; n = len(V); fo = [(a, y - .55, c) for a, b, c in V]
    me = bpy.data.meshes.new('mar'); ar = [ix(i, nz) for i in range(nx + 1)]; de = [ix(nx, j) for j in range(nz + 1)]; iz = [ix(0, j) for j in range(nz + 1)]; S = [(a, a + n, b + n, b) for l in (ar, iz) for a, b in zip(l, l[1:])] + [(b, b + n, a + n, a) for a, b in zip(de, de[1:])]
    me.from_pydata(V + fo, [], F + S); o = _obj('mar', me, p, _mat(K, 'm1', '#2f6f92')); [me.materials.append(_mat(K, k, c)) for k, c in (('m2', '#1c4766'), ('m3', '#dfeef2'), ('m4', '#4c93b2'))]
    for i, f in enumerate(me.polygons): c = f.center; k = h(c.x, c.z); f.material_index = (2 if (k > .135 and not ola) or (ola and k > ola[1] * (.80 + .12 * math.sin(c.z * 5 + c.x * 3))) else 3 if ola and k > .45 and int(c.z * 6 + c.x * 2) % 3 == 0 else 2 if ola and .135 < k < .16 and abs(c.x - ola[0]) > 1.4 else 3 if k > .05 else 0 if k > -.05 else 1) if i < len(F) else 1
    return o
def _maniobra(T, K, nombre, camino, giro, rolido=0., mar=None, techo=None, esc=1.0, humo=(.13, .30), extra=None, tam=3.6, avion='sky', ola=None):
    raiz, p = _marco(T, nombre); f = _fino(camino); r = random.Random(len(nombre) * 7 + len(camino)); h = [_mat(K, 'hu%d' % i, c) for i, c in enumerate(('#ffffff', '#e4eaec', '#c3ced3'))]
    L = [0]; [L.append(L[-1] + (b - a).length) for a, b in zip(f, f[1:])]; tot = L[-1]; g = _vacio(p, 'av'); g.location = f[-1]; g.scale = (esc,) * 3; _apuntar(g, f[-1] - f[-4], rolido); _adoptar(_avion(T, K, avion), g); d = 0; i = 0; cola = 1.75 * esc
    while d < tot - cola:                                                                                                                      # las bocanadas, mas gordas cuanto mas viejas
        while L[i + 1] < d: i += 1
        q = f[i].lerp(f[i + 1], (d - L[i]) / max(1e-6, L[i + 1] - L[i])); v = 1 - d / max(.01, tot - cola); R = humo[0] + (humo[1] - humo[0]) * v; j = Vector([r.uniform(-1, 1) for _ in range(3)]) * R * .30; k = R * r.uniform(.85, 1.15); elipsoide('hu', q + j, (k, k, k), p, h[r.choice((0, 0, 1, 1, 2))], seg=12, anillos=8); d += R * .62
    xs, zs, ys = [q.x for q in f], [q.z for q in f], min(q.y for q in f)
    if mar is not None: _mar(p, K, min(xs) - 1.5, max(xs) + .8, min(zs) - 1.3, max(zs) + 1.3, ys - mar, ola=ola)
    if techo is not None:
        ro = K['mat_emisivo']('tec', '#ff4a34'); x = min(xs) - 1.4
        while x < max(xs) + .8: _barra('te', p, ro, (x, techo, .9), (x + .42, techo, .9), .10); x += .72
    if extra: extra(p)
    return _encuadrar(raiz, p, giro, tam=tam)
cos, sin, pi = math.cos, math.sin, math.pi
def carta_pir_mask(T, K): return _maniobra(T, K, 'pir_mask', [(3.9, .95, .6), (2.6, .45, .6), (1.1, .05, .6), (-.8, 0, .6), (-1.9, 0, .6)], (.26, .30, 0), mar=.62, extra=lambda p: _lomas(p, K, -3.6, 4.6, -3.4, -.7, -.80), esc=.82)
def carta_pir_splits(T, K): return _maniobra(T, K, 'pir_splits', [(2.6, 3.3, 0), (.6, 3.3, 0)] + [(-.2 + 1.6 * cos(a), 1.7 + 1.6 * sin(a), 0) for a in [pi / 2 + k * pi / 6 for k in range(1, 6)]] + [(.3, .1, 0), (2.2, .1, 0)], (.18, -.35, 0), esc=.95)
def carta_pir_breakt(T, K): return _maniobra(T, K, 'pir_breakt', [(3.2, 0, 2.2), (1.4, 0, 2.2)] + [(.2 + 2.0 * cos(a), 0, .2 + 2.0 * sin(a)) for a in [pi / 2 + k * .42 for k in range(1, 7)]], (.95, .15, 0), rolido=-1.25)
def carta_pir_loyo(T, K): return _maniobra(T, K, 'pir_loyo', [(3.6, 2.6, 0), (2.2, 2.5, 0), (.9, .9, 0), (-.5, .55, 0), (-1.7, 1.3, 0), (-2.6, 2.3, 0)], (.20, .30, 0), rolido=.35)
def carta_pir_sturn(T, K): return _maniobra(T, K, 'pir_sturn', [(3.4, 0, .4), (2.2, 0, 1.5), (.8, 0, .2), (-.4, 0, -1.3), (-1.7, 0, -.3), (-2.4, 0, .7)], (.95, .10, 0), rolido=.75)
def carta_pir_popup(T, K): return _maniobra(T, K, 'pir_popup', [(3.6, .1, 0), (2.0, .1, 0), (.9, 1.2, 0), (-.2, 2.6, 0), (-1.2, 2.9, 0), (-2.2, 2.0, 0)], (.20, .32, 0), mar=.6)
def carta_pir_hiyo(T, K): return _maniobra(T, K, 'pir_hiyo', [(3.2, .2, 0), (1.9, .5, 0), (1.0, 2.1, 0), (0, 3.1, 0), (-1.2, 2.7, 0), (-2.2, 1.4, 0)], (.20, .32, 0), rolido=-.5)
def carta_pir_jink(T, K): return _maniobra(T, K, 'pir_jink', [(3.6, 0, 0), (2.8, 0, 1.0), (1.8, 0, -1.0), (.8, 0, 1.0), (-.2, 0, -1.0), (-1.4, 0, .3), (-2.2, 0, 1.0)], (1.0, .10, 0), rolido=1.0, esc=.9, humo=(.11, .24))
def carta_pir_spin(T, K): return _maniobra(T, K, 'pir_spin', [(1.25 * cos(a), 5.2 - .42 * a, 1.25 * sin(a)) for a in [k * .5 for k in range(20)]] + [(.2, .2, .3), (-.5, -1.0, .3)], (.25, .20, 0), rolido=1.0, esc=.85, humo=(.10, .26))
def carta_pir_climb(T, K): return _maniobra(T, K, 'pir_climb', [(3.0, .1, 0), (1.6, .15, 0), (.6, .9, 0), (0, 2.1, 0), (-.35, 3.2, 0)], (.16, .32, 0), mar=.55, techo=6.35, esc=.85)
def carta_pir_climbmax(T, K): return _maniobra(T, K, 'pir_climbmax', [(2.8, .1, 0), (1.5, .15, 0), (.6, .9, 0), (.1, 2.2, 0), (-.2, 3.8, 0), (-.4, 4.9, 0)], (.16, .32, 0), mar=.55, techo=2.0, esc=.85)
def carta_pir_barrel(T, K): return _maniobra(T, K, 'pir_barrel', [(4.6 - .36 * k, 1.5 * cos(k * .5 + .6), 1.5 * sin(k * .5 + .6)) for k in range(23)] + [(-4.1, 1.5, -.5), (-5.2, 1.4, .1)], (.18, .42, 0), rolido=.5, esc=.75, humo=(.10, .22))
def carta_pir_salto(T, K): return _maniobra(T, K, 'pir_salto', [(4.4, .1, 0), (3.2, .15, 0), (2.1, 1.3, 0), (1.0, 2.35, 0), (-.2, 2.1, 0), (-1.4, 1.2, 0), (-2.4, .75, 0)], (.20, .30, 0), mar=.75, ola=(1.0, 1.75), esc=.95)

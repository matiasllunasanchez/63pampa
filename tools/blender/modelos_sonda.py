# EL GLOBO SONDA (14/12, el autor: "modelalo en Blender bien hecho antes de ponerlo"): el globo meteorologico que sube con
# la radiosonda. Va en PIEZAS SUELTAS porque el hilo que las une lo dibuja el juego: el globo de latex, el paracaidas
# plegado que cuelga debajo, la caja de la radiosonda con sus antenas, y lo que queda al reventar (jirones de latex, la
# caja dando vueltas). Espacio de three: y arriba, el frente hacia -z. Medidas en "radios de globo" (el globo = 1).
#
#   sonda_globo       la bolsa de latex crema, apenas de pera (mas ancha arriba), con el cuello atado abajo; brillo de latex
#   sonda_paracaidas  el paracaidas naranja PLEGADO (cerrado, con pliegues), colgando de la punta, con sus cordones juntos
#   sonda_caja        la radiosonda: caja de telgopor blanca con la etiqueta, el gancho arriba y dos antenas CORTAS (el
#                brazo del sensor y el alambre de abajo): a tamaño de juego tiene que leerse la caja
#   sonda_jirones     el latex reventado: tiras arrugadas que se retuercen (`n` = variante)
#   sonda_caja_cae    la caja dando vueltas (`n` = paso del giro): la misma caja con el brazo doblado
import importlib.util, math, os
import bpy, bmesh
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
M = _mod('modelos_bl_base_s', 'modelos.py')
T_ = _mod('modelos_bl_tierra_s', 'modelos_tierra.py')
loft, elipsoide, caja_, _subdiv, _obj = M.loft, M.elipsoide, M.caja, M._subdiv, M._obj
vacio, hueso = T_.vacio, T_.hueso

LATEX, LATEX_CUELLO = '#ebe3cb', '#d9cfb2'
PARA, PARA_SOMBRA = '#e0582a', '#b8431f'
TELGOPOR, ETIQUETA, ANTENA = '#eef0ec', '#8fa3ad', '#b9c0c4'
CORDON = '#e8e2d2'

def _malla(nombre, verts, caras, padre, mat, suave=True):
    me = bpy.data.meshes.new(nombre); me.from_pydata(verts, [], caras); me.validate()
    if suave: me.shade_smooth()
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    return _obj(nombre, me, padre, mat)

def _revolucion(nombre, perfil_r, padre, mat, n=24, pliegues=0, hondo=0.0, giro=0.0):
    """Un cuerpo de revolucion alrededor del eje Y: `perfil_r` = [(y, r)] de arriba hacia abajo. Con `pliegues`, el
    radio ondula (las tablas de una tela plegada); `giro` retuerce los pliegues a lo largo."""
    vs, caras = [], []
    for j, (y, r) in enumerate(perfil_r):
        for i in range(n):
            t = 2 * math.pi * i / n + giro * j
            rr = r * (1 - hondo * (0.5 - 0.5 * math.cos(pliegues * t))) if pliegues else r
            vs.append((rr * math.cos(t), y, rr * math.sin(t)))
    for j in range(len(perfil_r) - 1):
        for i in range(n):
            a, b = j * n + i, j * n + (i + 1) % n
            caras.append((a, b, b + n, a + n))
    vs.append((0, perfil_r[0][0], 0)); vs.append((0, perfil_r[-1][0], 0))
    top, bot = len(vs) - 2, len(vs) - 1
    for i in range(n):
        caras.append((top, (i + 1) % n, i))
        k = (len(perfil_r) - 1) * n
        caras.append((bot, k + i, k + (i + 1) % n))
    return _malla(nombre, vs, caras, padre, mat)

# ============================ EL GLOBO ============================
def sonda_globo(T, K, balanceo=0):
    """La bolsa de latex. `balanceo` (-1..1) la deforma apenas, como cuando el viento la empuja: se aplasta de un lado."""
    raiz = vacio(T, 'globo sonda')
    lat = K['mat_cel']('latex', LATEX, True)
    b = float(balanceo)
    # el perfil de PERA: mas ancho arriba (el gas empuja), se angosta hacia el cuello
    perfil = [(1.08, 0.0), (1.04, 0.36), (0.92, 0.68), (0.70, 0.90), (0.40, 1.0), (0.05, 0.99), (-0.30, 0.90),
              (-0.60, 0.72), (-0.82, 0.48), (-0.96, 0.24), (-1.02, 0.10)]
    bolsa = _subdiv(_revolucion('bolsa', perfil, raiz, lat, n=28), 1)
    bolsa.scale = (1 + 0.04 * b, 1 - 0.02 * abs(b), 1 - 0.03 * b)
    bolsa.rotation_euler = (0, 0, 0.06 * b)
    # EL CUELLO: el latex que se junta y se ata, un poco mas oscuro (mas grueso), con el nudo del hilo
    cue = K['mat_cel']('cuello', LATEX_CUELLO)
    _revolucion('cuello', [(-0.98, 0.10), (-1.08, 0.07), (-1.18, 0.055), (-1.24, 0.065), (-1.28, 0.05)], raiz, cue, n=10)
    elipsoide('nudo', (0, -1.30, 0), (0.045, 0.035, 0.045), raiz, cue, seg=8, anillos=6)
    return raiz

# ============================ EL PARACAIDAS PLEGADO ============================
def sonda_paracaidas(T, K, balanceo=0):
    """Cerrado, colgando de la punta: la tela naranja junta en tablas que se abren apenas abajo, y los cordones que salen
    juntos de la boca. Un tercio del globo de largo."""
    raiz = vacio(T, 'paracaidas')
    raiz.rotation_euler = (0, 0, 0.12 * float(balanceo))
    tela = K['mat_cel']('paracaidas', PARA)
    perfil = [(0.0, 0.0), (-0.03, 0.05), (-0.08, 0.085), (-0.16, 0.11), (-0.26, 0.12), (-0.36, 0.115), (-0.44, 0.10), (-0.49, 0.075)]
    _subdiv(_revolucion('tela', perfil, raiz, tela, n=36, pliegues=6, hondo=0.45, giro=0.05), 1)
    # la BANDA de refuerzo de la boca (la tela doblada, mas oscura)
    _revolucion('ruedo', [(-0.47, 0.085), (-0.50, 0.08), (-0.52, 0.06)], raiz, K['mat_cel']('ruedo', PARA_SOMBRA), n=24, pliegues=6, hondo=0.4)
    # el anillo de arriba, donde se ata el hilo que va al globo
    elipsoide('ojal', (0, 0.015, 0), (0.025, 0.025, 0.025), raiz, K['mat_cel']('ojal', '#c9c3b4'), seg=8, anillos=6)
    # LOS CORDONES: salen de la boca y se juntan abajo en el destorcedor
    cor = K['mat_cel']('cordones', CORDON)
    for i in range(6):
        a = 2 * math.pi * (i + 0.5) / 6
        hueso('cordon', raiz, cor, (math.cos(a) * 0.06, -0.50, math.sin(a) * 0.06), (0, -0.70, 0), 0.006, 0.006, seg=4)
    elipsoide('destorcedor', (0, -0.71, 0), (0.018, 0.03, 0.018), raiz, K['mat_cel']('destorcedor', '#8d9499'), seg=8, anillos=6)
    return raiz

# ============================ LA RADIOSONDA ============================
def _sonda(raiz, K, doblado=0.0):
    blanco = K['mat_cel']('telgopor', TELGOPOR)
    # la caja de telgopor: alta y angosta, con las aristas apenas redondeadas (bevel)
    cj = caja_('caja', (0, 0, 0), (0.075, 0.11, 0.05), raiz, blanco)
    bv = cj.modifiers.new('bisel', 'BEVEL'); bv.width = 0.012; bv.segments = 2
    # LA ETIQUETA del frente (gris azulado, con la banda oscura del texto) y la tapa del cable de la bateria
    caja_('etiqueta', (0, 0.01, -0.0505), (0.055, 0.06, 0.002), raiz, K['mat_cel']('etiqueta', ETIQUETA))
    caja_('texto', (0, 0.035, -0.053), (0.045, 0.008, 0.002), raiz, K['mat_cel']('texto', '#3e4a52'))
    caja_('ventana', (0, -0.05, -0.053), (0.02, 0.02, 0.002), raiz, K['mat_cel']('ventana', '#5f6b72'))
    # el GANCHO de arriba, de donde cuelga del hilo
    ant = K['mat_cel']('antena', ANTENA)
    hueso('gancho', raiz, ant, (0, 0.11, 0), (0, 0.15, 0), 0.008, 0.008, seg=4)
    elipsoide('argolla', (0, 0.16, 0), (0.015, 0.012, 0.004), raiz, ant, seg=8, anillos=4)
    # EL BRAZO DEL SENSOR: sale de arriba al costado, en angulo, con la puntita del termistor
    p0 = Vector((0.06, 0.09, 0)); p1 = p0 + Vector((0.07, 0.05 - doblado * 0.08, 0))   # (corto: a tamaño de juego manda la caja)
    hueso('brazo', raiz, ant, p0, p1, 0.009, 0.007, seg=4)
    elipsoide('sensor', tuple(p1), (0.012, 0.012, 0.012), raiz, K['mat_cel']('sensor', '#d8c06a'), seg=6, anillos=4)
    # EL ALAMBRE DE ANTENA: cuelga de abajo, largo y fino, con una curva leve
    a0 = Vector((-0.03, -0.11, 0)); a1 = Vector((-0.035 + doblado * 0.05, -0.17, 0.01)); a2 = Vector((-0.03 + doblado * 0.1, -0.23, 0.02))
    hueso('antena1', raiz, ant, a0, a1, 0.007, 0.007, seg=4)
    hueso('antena2', raiz, ant, a1, a2, 0.007, 0.006, seg=4)
    return raiz

def sonda_caja(T, K, giro=0):
    """La radiosonda colgando, girada `giro` rad sobre el hilo (las vistas de cuando gira en el aire)."""
    raiz = vacio(T, 'radiosonda')                                   # (el horno pisa el giro de la raiz: va en un grupo adentro)
    _sonda(vacio(raiz, 'giro', giro=(0, float(giro), 0)), K)
    return raiz

def sonda_caja_cae(T, K, n=0):
    """La caja suelta, dando vueltas: `n` = paso del giro (0..7); el brazo, doblado por el golpe."""
    n = int(n); a = n / 8 * 2 * math.pi
    raiz = vacio(T, 'radiosonda cae')
    _sonda(vacio(raiz, 'giro', lugar=(0, 0.05, 0), giro=(a * 0.6, a * 0.25, a)), K, doblado=0.6)
    return raiz

# ============================ LOS JIRONES ============================
def sonda_jirones(T, K, n=0):
    """El globo reventado: tiras de latex arrugadas, retorcidas, todavia atadas al cuello. `n` = variante (0..3)."""
    n = int(n)
    raiz = vacio(T, 'jirones')
    lat = K['mat_cel']('latex roto', LATEX, True)
    cue = K['mat_cel']('cuello', LATEX_CUELLO)
    _revolucion('cuello', [(0.0, 0.07), (-0.10, 0.055), (-0.16, 0.065), (-0.20, 0.05)], raiz, cue, n=10)
    tx = bpy.data.textures.new('arrugas latex', 'CLOUDS'); tx.noise_scale = 0.12
    k = 5 + (n % 2)
    for i in range(k):
        a = 2 * math.pi * i / k + n * 0.7
        largo = 0.45 + 0.35 * ((i * 37 + n * 11) % 7) / 7
        ancho = 0.10 + 0.05 * ((i * 13 + n * 5) % 3)
        # la tira: una cinta que sube desde el cuello y se abre, curvandose y retorciendose
        vs, caras, seg = [], [], 8
        for j in range(seg + 1):
            u = j / seg
            r = 0.07 + u * (0.35 + 0.15 * math.sin(i + n))
            yy = u * largo * (1.0 - 0.6 * u) + 0.02
            cx, cz = math.cos(a) * r, math.sin(a) * r
            tw = a + math.pi / 2 + u * (1.4 + 0.4 * ((i + n) % 3))
            w = ancho * (0.4 + 0.6 * math.sin(math.pi * min(1, u * 1.3)))
            dx, dz = math.cos(tw) * w, math.sin(tw) * w
            vs += [(cx - dx, yy - 0.15 * u * u, cz - dz), (cx + dx, yy + 0.04 * u, cz + dz)]
        for j in range(seg):
            caras.append((2 * j, 2 * j + 1, 2 * j + 3, 2 * j + 2))
        ob = _malla('tira', vs, caras, raiz, lat)
        so = ob.modifiers.new('grosor', 'SOLIDIFY'); so.thickness = 0.012
        sub = ob.modifiers.new('sub', 'SUBSURF'); sub.levels = 2; sub.render_levels = 2
        d = ob.modifiers.new('arrugas', 'DISPLACE'); d.texture = tx; d.strength = 0.05
    return raiz

# ============================ LO QUE VA AL JUEGO ============================
# (14/12, el pedido de GENERAL: obstaculo `radiosonda`). En metros del juego el globo mide 3,2 de ancho x 3,6 de alto: el
# globo del modelo (2 x ~2,3 con el cuello) va a ESCALA_M = 1,6 m por unidad. El paracaidas (0,8 m) cuelga pegado abajo.
ESCALA_M = 1.6

def sonda_vuelo(T, K, balanceo=0):
    """El globo y su paracaidas juntos, como vuelan (el hilo y la caja los pone el juego). `balanceo` -1..1."""
    raiz = vacio(T, 'globo sonda en vuelo')
    sonda_globo(raiz, K, balanceo)
    p = sonda_paracaidas(raiz, K, -float(balanceo))
    p.location = (0.03 * float(balanceo), -1.30, 0)
    return raiz


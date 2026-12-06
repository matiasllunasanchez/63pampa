# LA FAUNA DEL MAR (4/12/2026, el autor: "agregar tambien como obstaculo adicional natural BALLENAS… y delfines.
# Hornealos y agregalos como obstaculos naturales"). La ballena franca austral —la del Atlantico sur, la que
# se ve en la costa patagonica y en Malvinas: negra, sin aleta dorsal, la cabeza con callosidades claras, aletas
# pectorales anchas y la cola en abanico— y la tonina overa (el delfin de Commerson, el de las islas: chico,
# blanco y negro). Los usa tools/blender/hojas.py (`bl:ballena`, `bl:delfin`); las poses (nadar, saltar, la cola
# arriba) las dan los cuadros de la hoja, no el modelo.
#
# Espacio de three: y arriba, la trompa hacia -z. La ballena mide 4,4 unidades de punta a cola; el delfin, 2,2.
import importlib.util, math, os
import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('modelos_bl_base_fauna', os.path.join(AQUI, 'modelos.py'))
M = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(M)
loft, elipsoide, superficie, _subdiv, mat_pintura = M.loft, M.elipsoide, M.superficie, M._subdiv, M.mat_pintura

# EL NADO (4/12, el autor: "hace el 1 y el 2" — ciclos horneados de verdad): el cuerpo ONDULA de la mitad para atras (la
# ola crece hacia la cola) y la aleta de la cola BATE arriba y abajo con un cuarto de vuelta de atraso. `fase` 0..1 es el
# momento del ciclo; `amp` cuanto se dobla (el largo del bicho ya esta en las estaciones).
def _ondula(est, fase, amp, z0, largo):
    f = float(fase) * 2 * math.pi
    out = []
    for (z, w, h, y) in est:
        t = max(0.0, (z - z0) / largo)
        out.append((z, w, h, y + amp * t * t * math.sin(f - 2.4 * t)))
    return out

def _dy(fase, amp, z, z0, largo):
    t = max(0.0, (z - z0) / largo)
    return amp * t * t * math.sin(float(fase) * 2 * math.pi - 2.4 * t)

def _pivote(raiz, nombre, z, fase, amp, z0, largo, bate):
    """El empty de la cola: en la base de la aleta, subido con la ola y girado con el batido."""
    p = _raiz(raiz, nombre)
    p.location = (0, _dy(fase, amp, z, z0, largo), z)
    p.rotation_euler = (bate * math.cos(float(fase) * 2 * math.pi - 2.4), 0, 0)
    return p

def _raiz(T, nombre):
    r = bpy.data.objects.new(nombre, None)
    bpy.context.scene.collection.objects.link(r)
    r.parent = T
    return r

# ============================ LA BALLENA FRANCA AUSTRAL ============================
# El cuerpo es UN loft: la cabeza grande y arqueada (un cuarto del largo), el lomo ancho y redondo sin dorsal,
# y el pedunculo que se afina hasta la cola. Las callosidades son manchas claras sobre la cabeza.
BALLENA_EST = [(-2.20, 0.05, 0.05, 0.10), (-2.05, 0.28, 0.30, 0.12), (-1.70, 0.50, 0.52, 0.08), (-1.20, 0.66, 0.64, 0.02),
               (-0.50, 0.72, 0.68, 0.0), (0.30, 0.64, 0.60, 0.0), (1.00, 0.44, 0.42, 0.02), (1.55, 0.22, 0.24, 0.05),
               (1.95, 0.10, 0.13, 0.06), (2.10, 0.06, 0.08, 0.06)]

def ballena(T, K, fase='0', amp='0.30'):
    raiz = _raiz(T, 'Ballena')
    piel = mat_pintura(K, 'ballena', dict(arriba=['#23292d', '#2c3338'], panza='#3a4247'))
    A = float(amp)
    _subdiv(loft('cuerpo', _ondula(BALLENA_EST, fase, A, -0.6, 2.7), raiz, piel, n=22, expo=2.0, cerrar=(True, True)), 2)
    # LA BOCA: la linea arqueada de la mandibula, un filo oscuro a cada lado de la cabeza
    boca = K['mat_cel']('boca', '#14181b')
    for s in (-1, 1):
        elipsoide('boca', (s * 0.52, -0.05, -1.55), (0.06, 0.05, 0.55), raiz, boca, seg=12, anillos=8)
    # LAS CALLOSIDADES: manchas claras y rugosas arriba de la cabeza y sobre el ojo
    cal = K['mat_cel']('callosidad', '#cfc8b8')
    for (x, y, z, r) in ((0.0, 0.36, -1.95, 0.12), (0.10, 0.50, -1.75, 0.09), (-0.12, 0.52, -1.62, 0.08),
                         (0.42, 0.25, -1.40, 0.07), (-0.42, 0.25, -1.40, 0.07)):
        elipsoide('cal', (x, y, z), (r, r * 0.45, r * 1.2), raiz, cal, seg=10, anillos=6)
    # LAS PECTORALES: anchas como paletas, hacia abajo y afuera
    for s in (-1, 1):
        p = elipsoide('pectoral', (0, 0, 0), (0.42, 0.05, 0.20), raiz, piel, seg=14, anillos=8)
        p.location = (s * 0.80, -0.30, -0.95); p.rotation_euler = (0.0, s * 0.25, s * -0.55)
    # LA COLA EN ABANICO: dos lobulos barridos hacia atras, con la muesca al medio
    piv = _pivote(raiz, 'cola_piv', 1.95, fase, A, -0.6, 2.7, 0.55 * A / 0.30)
    superficie('cola', [(0.0, 0.0, 0.42, 0.10, 0.06), (0.35, 0.10, 0.38, 0.09, 0.06), (0.75, 0.30, 0.26, 0.08, 0.06),
                        (1.00, 0.50, 0.12, 0.06, 0.06)], piv, piel, eje='x', espejo=True)
    return raiz

# ============================ LA TONINA OVERA (Commerson) ============================
# (4/12, el autor: "Delfines y toninas" — la tonina es esta; el delfin, el austral de abajo)
# Chica y rechoncha, la cabeza sin pico, la dorsal redondeada. Negra la cabeza, la dorsal y la cola; blanco el
# medio del cuerpo — se pinta con DOS cuerpos (el negro entero y una faja blanca un pelo mas gorda en el medio).
TONINA_EST = [(-1.10, 0.04, 0.04, 0.0), (-1.00, 0.16, 0.16, 0.0), (-0.75, 0.27, 0.28, 0.02), (-0.30, 0.33, 0.34, 0.03),
              (0.15, 0.30, 0.31, 0.03), (0.55, 0.19, 0.21, 0.04), (0.85, 0.09, 0.11, 0.05), (1.00, 0.05, 0.07, 0.05)]

def tonina(T, K, fase='0', amp='0.13'):
    raiz = _raiz(T, 'Tonina')
    negro = mat_pintura(K, 'tonina', dict(arriba=['#16191c'], panza='#262b2f'))
    blanco = K['mat_cel']('tonina_blanco', '#e8ece9')
    A = float(amp)
    est = _ondula(TONINA_EST, fase, A, -0.2, 1.2)
    _subdiv(loft('cuerpo', est, raiz, negro, n=18, expo=2.0, cerrar=(True, True)), 2)
    # la faja blanca del medio (de detras de la cabeza a antes de la dorsal, y la panza)
    faja = [(z, w * 1.025, h * 1.025, y) for (z, w, h, y) in est if -0.62 <= z <= 0.40]
    _subdiv(loft('faja', [(-0.62, 0.30, 0.31, 0.03)] + faja + [(0.40, 0.25, 0.27, 0.035)], raiz, blanco, n=18, expo=2.0,
                 cerrar=(False, False)), 2)
    # la dorsal redondeada, negra
    superficie('dorsal', [(0.28, -0.05, 0.42, 0.10, 0.0), (0.45, 0.02, 0.32, 0.09, 0.0), (0.58, 0.12, 0.16, 0.07, 0.0)],
               raiz, negro, eje='y')
    for s in (-1, 1):
        p = elipsoide('pectoral', (0, 0, 0), (0.20, 0.03, 0.09), raiz, negro, seg=12, anillos=6)
        p.location = (s * 0.30, -0.16, -0.55); p.rotation_euler = (0.0, s * 0.35, s * -0.6)
    piv = _pivote(raiz, 'cola_piv', 0.92, fase, A, -0.2, 1.2, 0.6 * A / 0.13)
    superficie('cola', [(0.0, 0.0, 0.22, 0.10, 0.05), (0.20, 0.06, 0.18, 0.09, 0.05), (0.38, 0.18, 0.09, 0.07, 0.05)],
               piv, negro, eje='x', espejo=True)
    return raiz

# ============================ EL DELFIN AUSTRAL (Peale) ============================
# El delfin de las islas y del canal: mas largo y fino que la tonina, con un pico corto, la dorsal alta y curvada
# hacia atras. Gris oscuro arriba, una mancha gris clara en el flanco (de la cara al medio) y la panza blanca.
DELFIN_EST = [(-1.10, 0.03, 0.04, 0.02), (-1.02, 0.07, 0.08, 0.02), (-0.90, 0.13, 0.15, 0.0), (-0.70, 0.20, 0.23, 0.0),
              (-0.30, 0.25, 0.28, 0.01), (0.15, 0.23, 0.26, 0.02), (0.55, 0.14, 0.17, 0.04), (0.85, 0.07, 0.10, 0.05),
              (1.00, 0.04, 0.06, 0.05)]

def delfin(T, K, fase='0', amp='0.13'):
    raiz = _raiz(T, 'Delfin')
    gris = mat_pintura(K, 'delfin', dict(arriba=['#2a3036', '#323a41'], panza='#dfe4e2'))
    claro = K['mat_cel']('delfin_flanco', '#8a959b')
    A = float(amp)
    _subdiv(loft('cuerpo', _ondula(DELFIN_EST, fase, A, -0.2, 1.2), raiz, gris, n=18, expo=2.0, cerrar=(True, True)), 2)
    # la mancha clara del flanco: una faja un pelo mas gorda, de la cara a la mitad, abierta arriba (se ve de costado)
    for s in (-1, 1):
        elipsoide('flanco', (s * 0.17, -0.04, -0.45), (0.10, 0.12, 0.42), raiz, claro, seg=14, anillos=8)
    # la dorsal alta y falcada
    superficie('dorsal', [(0.18, -0.10, 0.36, 0.10, 0.0), (0.36, 0.0, 0.30, 0.09, 0.0), (0.52, 0.16, 0.18, 0.07, 0.0)],
               raiz, gris, eje='y')
    for s in (-1, 1):
        p = elipsoide('pectoral', (0, 0, 0), (0.18, 0.025, 0.07), raiz, gris, seg=12, anillos=6)
        p.location = (s * 0.22, -0.13, -0.55); p.rotation_euler = (0.0, s * 0.35, s * -0.6)
    piv = _pivote(raiz, 'cola_piv', 0.94, fase, A, -0.2, 1.2, 0.6 * A / 0.13)
    superficie('cola', [(0.0, 0.0, 0.20, 0.09, 0.05), (0.18, 0.06, 0.16, 0.08, 0.05), (0.34, 0.18, 0.08, 0.06, 0.05)],
               piv, gris, eje='x', espejo=True)
    return raiz

# ============================ LA FAUNA DE LAS ISLAS (4/12, el autor: "Agregar fauna tambien aleatoria y variada sin
# abusar a la parte de tierra o agua tanto en islas como en pasillo") ============================
# Las de las islas en 1982: la orca, el pinguino papua (el de pico naranja, el mas comun en las costas), el lobo marino
# de un pelo, el elefante marino, la oveja de los campos y el albatros de ceja negra. En las mismas unidades que la
# ballena (4,4 de punta a cola): cada una a su escala real contra ella, el juego las agranda por su lado (enemies.js ARTE).
def _piza(raiz, nombre, centro, radios, mat, rot=(0, 0, 0), seg=14, anillos=8):
    o = elipsoide(nombre, (0, 0, 0), radios, raiz, mat, seg=seg, anillos=anillos)
    o.location = centro; o.rotation_euler = rot
    return o

# LA ORCA: el cuerpo de la ballena mas fino, negra con la mancha blanca detras del ojo, la panza blanca y la dorsal alta
ORCA_EST = [(-2.20, 0.05, 0.05, 0.02), (-2.05, 0.24, 0.24, 0.02), (-1.70, 0.42, 0.44, 0.0), (-1.10, 0.54, 0.58, 0.0),
            (-0.30, 0.56, 0.60, 0.0), (0.50, 0.44, 0.48, 0.02), (1.20, 0.24, 0.28, 0.04), (1.75, 0.10, 0.14, 0.05),
            (2.05, 0.06, 0.08, 0.05)]

def orca(T, K, fase='0', amp='0.26'):
    raiz = _raiz(T, 'Orca')
    negro = mat_pintura(K, 'orca', dict(arriba=['#111416'], panza='#e9edeb'))
    blanco = K['mat_cel']('orca_blanco', '#eef2f0')
    gris = K['mat_cel']('orca_silla', '#6d767b')
    A = float(amp)
    _subdiv(loft('cuerpo', _ondula(ORCA_EST, fase, A, -0.6, 2.7), raiz, negro, n=20, expo=2.0, cerrar=(True, True)), 2)
    for s in (-1, 1):
        _piza(raiz, 'ojo', (s * 0.40, 0.16, -1.45), (0.07, 0.11, 0.26), blanco)
    _piza(raiz, 'silla', (0, 0.48, 0.05), (0.26, 0.10, 0.34), gris)
    superficie('dorsal', [(0.50, -0.25, 0.70, 0.10, 0.0), (0.95, -0.05, 0.42, 0.09, 0.0), (1.45, 0.20, 0.16, 0.07, 0.0)],
               raiz, negro, eje='y')
    for s in (-1, 1):
        _piza(raiz, 'pectoral', (s * 0.62, -0.32, -0.95), (0.34, 0.05, 0.22), negro, rot=(0.0, s * 0.3, s * -0.6))
    piv = _pivote(raiz, 'cola_piv', 1.85, fase, A, -0.6, 2.7, 0.55 * A / 0.26)
    superficie('cola', [(0.0, 0.0, 0.40, 0.10, 0.05), (0.32, 0.10, 0.32, 0.09, 0.05), (0.62, 0.30, 0.16, 0.06, 0.05)],
               piv, negro, eje='x', espejo=True)
    return raiz

# EL PINGUINO PAPUA: parado, la espalda negra, el pecho blanco, la mancha blanca sobre el ojo, pico y patas naranjas.
# 0,75 m de alto. `paso` inclina el cuerpo (el bamboleo al caminar), `aletas` las abre
def _pinguino(T, K, paso=0.0, aletas=0.25, nombre='Pinguino', pies=(0.0, 0.0)):
    raiz = _raiz(T, nombre)
    negro = K['mat_cel']('ping_negro', '#1a1d20'); blanco = K['mat_cel']('ping_blanco', '#eef0ec')
    naranja = K['mat_cel']('ping_naranja', '#e8742a')
    cuerpo = _raiz(raiz, 'pg_cuerpo'); cuerpo.rotation_euler = (0, 0, paso)
    _piza(cuerpo, 'espalda', (0, 0.34, 0.03), (0.17, 0.30, 0.16), negro, seg=16, anillos=10)
    _piza(cuerpo, 'pecho', (0, 0.32, -0.035), (0.15, 0.27, 0.13), blanco, seg=16, anillos=10)
    _piza(cuerpo, 'cabeza', (0, 0.66, -0.02), (0.09, 0.09, 0.10), negro)
    for s in (-1, 1):
        _piza(cuerpo, 'ceja', (s * 0.07, 0.69, -0.04), (0.025, 0.02, 0.04), blanco, seg=8, anillos=6)
        _piza(cuerpo, 'aleta', (s * 0.17, 0.38, 0.0), (0.03, 0.17, 0.06), negro, rot=(0, 0, s * aletas))
        _piza(raiz, 'pata', (s * 0.07, 0.02 + pies[0 if s < 0 else 1], -0.04), (0.05, 0.02, 0.07), naranja, seg=8, anillos=6)
    _piza(cuerpo, 'pico', (0, 0.65, -0.13), (0.025, 0.022, 0.06), naranja, seg=8, anillos=6)
    return raiz

def pinguino(T, K): return _pinguino(T, K)
def pinguino_ciclo(T, K, fase='0'):
    # EL PASO: el cuerpo se ladea a un lado y al otro, la pata del lado contrario se levanta, las aletas se abren
    f = float(fase) * 2 * math.pi
    return _pinguino(T, K, paso=0.16 * math.sin(f), aletas=0.3 + 0.25 * abs(math.sin(f)), nombre='PinguinoC',
                     pies=(max(0.0, math.sin(f)) * 0.05, max(0.0, -math.sin(f)) * 0.05))
def pinguino_paso(T, K): return _pinguino(T, K, paso=0.14, aletas=0.5, nombre='PinguinoPaso')

# EL LOBO MARINO DE UN PELO: marron, el pecho levantado sobre las aletas de adelante y la cabeza en alto (el macho con
# su melena). 2,3 m. `echado`: tirado de panza en la roca
def _lobo(T, K, echado=False, nombre='Lobo'):
    raiz = _raiz(T, nombre)
    piel = mat_pintura(K, 'lobo', dict(arriba=['#6b4a2e', '#5d3f27'], panza='#8a6a48'))
    melena = K['mat_cel']('lobo_melena', '#7d5a38')
    if echado:
        _subdiv(loft('cuerpo', [(-0.95, 0.05, 0.05, 0.18), (-0.80, 0.14, 0.13, 0.20), (-0.55, 0.22, 0.20, 0.22),
                                 (-0.20, 0.30, 0.24, 0.24), (0.25, 0.28, 0.22, 0.22), (0.65, 0.16, 0.12, 0.14),
                                 (0.90, 0.06, 0.05, 0.10)], raiz, piel, n=16, expo=2.0, cerrar=(True, True)), 2)
    else:
        _piza(raiz, 'cuerpo', (0, 0.26, 0.25), (0.30, 0.24, 0.62), piel, rot=(-0.15, 0, 0), seg=16, anillos=10)
        _piza(raiz, 'pecho', (0, 0.55, -0.35), (0.26, 0.36, 0.26), melena, rot=(0.5, 0, 0), seg=16, anillos=10)
        _piza(raiz, 'cabeza', (0, 0.92, -0.55), (0.14, 0.13, 0.20), piel)
        _piza(raiz, 'hocico', (0, 0.88, -0.74), (0.07, 0.06, 0.08), melena, seg=10, anillos=6)
        for s in (-1, 1):
            _piza(raiz, 'aleta', (s * 0.30, 0.04, -0.38), (0.10, 0.03, 0.24), piel, rot=(0, s * 0.5, 0), seg=10, anillos=6)
    for s in (-1, 1):
        _piza(raiz, 'trasera', (s * 0.14, 0.05, 0.95 if not echado else 0.98), (0.07, 0.03, 0.22), piel, rot=(0, s * 0.4, 0), seg=10, anillos=6)
    return raiz

def lobo(T, K): return _lobo(T, K)
def lobo_ciclo(T, K, fase='0', echado='0'):
    # RESPIRA: el cuerpo se infla un pelo y la cabeza sube y baja
    r = _lobo(T, K, echado=echado == '1', nombre='LoboC')
    f = float(fase) * 2 * math.pi
    r.scale = (1 + 0.025 * math.sin(f), 1 + 0.04 * math.sin(f), 1)
    for o in r.children:
        if o.name.startswith('cabeza') or o.name.startswith('hocico'): o.location.y += 0.05 * math.sin(f)
    return r
def lobo_echado(T, K): return _lobo(T, K, echado=True, nombre='LoboEchado')

# EL ELEFANTE MARINO: la babosa gris parda de 4 m tirada en la playa; el macho levanta la cabeza con su trompa
def _elefante(T, K, alza=False, nombre='Elefante'):
    raiz = _raiz(T, nombre)
    piel = mat_pintura(K, 'elefante', dict(arriba=['#6e665c', '#5f584f'], panza='#8a8174'))
    _subdiv(loft('cuerpo', [(-1.30, 0.06, 0.06, 0.30 if alza else 0.25), (-1.15, 0.24, 0.22, 0.32 if alza else 0.26),
                             (-0.80, 0.44, 0.38, 0.38), (-0.20, 0.56, 0.44, 0.42), (0.50, 0.50, 0.38, 0.36),
                             (1.10, 0.28, 0.20, 0.20), (1.40, 0.10, 0.07, 0.10)], raiz, piel, n=16, expo=2.0,
                 cerrar=(True, True)), 2)
    if alza:
        _piza(raiz, 'cuello', (0, 0.80, -1.15), (0.30, 0.42, 0.28), piel, rot=(0.4, 0, 0), seg=14, anillos=8)
        _piza(raiz, 'cabeza', (0, 1.18, -1.38), (0.20, 0.18, 0.24), piel)
        _piza(raiz, 'trompa', (0, 1.10, -1.60), (0.11, 0.14, 0.10), piel, seg=10, anillos=6)
    for s in (-1, 1):
        _piza(raiz, 'aleta', (s * 0.50, 0.08, -0.55), (0.14, 0.04, 0.22), piel, rot=(0, s * 0.5, 0), seg=10, anillos=6)
        _piza(raiz, 'trasera', (s * 0.12, 0.06, 1.45), (0.10, 0.03, 0.26), piel, rot=(0, s * 0.5, 0), seg=10, anillos=6)
    return raiz

def elefante(T, K): return _elefante(T, K)
def elefante_ciclo(T, K, fase='0', alza='0'):
    r = _elefante(T, K, alza=alza == '1', nombre='ElefanteC')
    f = float(fase) * 2 * math.pi
    r.scale = (1 + 0.03 * math.sin(f), 1 + 0.05 * math.sin(f), 1)
    return r
def elefante_alza(T, K): return _elefante(T, K, alza=True, nombre='ElefanteAlza')

# LA OVEJA: el cuerpo de lana blanca sucia, la cara y las patas oscuras (la Corriedale de los campos). 1,4 m.
# `pasta`: la cabeza abajo, comiendo
def _oveja(T, K, pasta=False, nombre='Oveja', patas=(0, 0, 0, 0), cabeza=None, lomo=0.0):
    raiz = _raiz(T, nombre)
    lana = K['mat_cel']('oveja_lana', '#dcd6c6'); cara = K['mat_cel']('oveja_cara', '#2a2622')
    _piza(raiz, 'lana', (0, 0.56 + lomo, 0.05), (0.30, 0.27, 0.52), lana, seg=16, anillos=10)
    # las patas cuelgan de la cadera (y 0,37): `patas` es el angulo de cada una (adelante +)
    for i, (x, z) in enumerate(((-0.15, -0.30), (0.15, -0.30), (-0.15, 0.38), (0.15, 0.38))):
        cad = _raiz(raiz, 'cadera'); cad.location = (x, 0.37 + lomo, z); cad.rotation_euler = (patas[i], 0, 0)
        _piza(cad, 'pata', (0, -0.19, 0), (0.045, 0.19, 0.05), cara, seg=8, anillos=6)
    if cabeza is not None:
        # la cabeza por su angulo: 0 alta, 1 en el pasto (para el ciclo de pastar)
        c = float(cabeza)
        _piza(raiz, 'cabeza', (0, 0.72 - 0.42 * c, -0.50 - 0.02 * c), (0.10, 0.11 + 0.06 * c, 0.17 - 0.06 * c), cara, rot=(-0.3 + 0.9 * c, 0, 0))
        for s in (-1, 1):
            _piza(raiz, 'oreja', (s * 0.12, 0.76 - 0.36 * c, -0.44), (0.08, 0.02, 0.04), cara, seg=8, anillos=6)
        return raiz
    if pasta:
        _piza(raiz, 'cabeza', (0, 0.30, -0.52), (0.10, 0.17, 0.11), cara, rot=(0.6, 0, 0))
    else:
        _piza(raiz, 'cabeza', (0, 0.72, -0.50), (0.10, 0.11, 0.17), cara, rot=(-0.3, 0, 0))
    for s in (-1, 1):
        _piza(raiz, 'oreja', (s * 0.12, 0.76 if not pasta else 0.40, -0.44), (0.08, 0.02, 0.04), cara, seg=8, anillos=6)
    return raiz

def oveja(T, K): return _oveja(T, K)
def oveja_camina(T, K, fase='0'):
    # EL PASO: las patas en diagonal (adelante izq con atras der), el lomo sube y baja un poco
    f = float(fase) * 2 * math.pi; a = 0.42 * math.sin(f)
    return _oveja(T, K, nombre='OvejaC', patas=(a, -a, -a, a), cabeza=0.1, lomo=0.015 * abs(math.cos(f)))
def oveja_pastar(T, K, fase='0'):
    # PASTANDO: la cabeza abajo, arrancando pasto (tironea)
    f = float(fase) * 2 * math.pi
    return _oveja(T, K, nombre='OvejaP', cabeza=0.85 + 0.15 * math.sin(f))
def oveja_pasta(T, K): return _oveja(T, K, pasta=True, nombre='OvejaPasta')

# EL ALBATROS DE CEJA NEGRA: el cuerpo blanco, las alas largas y finas negras por arriba (blancas por abajo, con borde
# negro), la cola gris y el pico amarillo. 2,3 m de punta a punta. `ala`: el angulo del ala (arriba +, abajo -)
def _albatros(T, K, ala=0.0, nombre='Albatros'):
    raiz = _raiz(T, nombre)
    blanco = K['mat_cel']('alb_blanco', '#f1f2ee')
    alas = mat_pintura(K, 'alb_alas', dict(arriba=['#24272a'], panza='#dfe2de'))
    gris = K['mat_cel']('alb_cola', '#5a5f63'); pico = K['mat_cel']('alb_pico', '#e6b23a')
    _piza(raiz, 'cuerpo', (0, 0, 0), (0.12, 0.12, 0.42), blanco, seg=14, anillos=8)
    _piza(raiz, 'cabeza', (0, 0.05, -0.42), (0.08, 0.08, 0.10), blanco)
    _piza(raiz, 'pico', (0, 0.03, -0.56), (0.025, 0.025, 0.08), pico, seg=8, anillos=6)
    _piza(raiz, 'cola', (0, 0.0, 0.44), (0.08, 0.02, 0.10), gris, seg=8, anillos=6)
    for s in (-1, 1):
        w = _raiz(raiz, 'ala'); w.rotation_euler = (0, 0, s * ala)
        superficie('ala', [(s * 0.08, -0.14, 0.30, 0.10, 0.0), (s * 0.55, -0.10, 0.24, 0.09, 0.02),
                           (s * 0.95, -0.02, 0.16, 0.08, 0.0), (s * 1.15, 0.06, 0.07, 0.06, -0.03)], w, alas, eje='x')
    return raiz

def albatros(T, K): return _albatros(T, K)
def albatros_ala(T, K, ala='0'): return _albatros(T, K, ala=float(ala), nombre='AlbatrosA')
def albatros_arriba(T, K): return _albatros(T, K, ala=0.35, nombre='AlbatrosArriba')
def albatros_abajo(T, K): return _albatros(T, K, ala=-0.3, nombre='AlbatrosAbajo')

# ============================ EL CABALLO CIMARRON (6/12) ============================
# (6/12, el autor: "Agrega tambien (modelados primero) caballos cimarrones. No son completamente salvajes, asi que no van
# de a varios, pero puede haber 2 o 3 corriendo por ahi en alguna zona particular con alguna casa o rancho cerca.")
# El criollo: bajo y fornido (1,45 m a la cruz), cogote grueso, crin y cola tupidas y largas, cascos oscuros. Cuatro
# pelajes, una FILA de la hoja cada uno (hojas.py `caballo`):
#   zaino     cuerpo castaño rojizo, crin, cola y cabos negros
#   gateado   el bayo con la raya de mula y los cabos negros: el pelaje del criollo
#   tordillo  gris claro con la crin mas oscura
#   overo     manchas blancas grandes sobre alazan
# `fase` 0..1: el GALOPE (la mano y la pata de cada lado desfasadas: atras izq, atras der, adelante izq, adelante der, y
# el momento en el aire); `anda` 'galopa' | 'parado' | 'pasta' (la cabeza en el pasto). Trompa hacia -z, como la oveja.
PELAJES = {'zaino': ('#7a4528', '#1d1714', None), 'gateado': ('#b99359', '#2a2118', '#5a4630'),
           'tordillo': ('#bdb9b0', '#5d5a55', None), 'overo': ('#8a5530', '#efe9dc', None)}

def _cono(raiz, nombre, mat, p0, p1, r0, r1, seg=8):
    import bmesh
    v = Vector(p1) - Vector(p0); largo = max(1e-4, v.length)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r0, radius2=r1, depth=largo)
    for vv in bm.verts: vv.co.z += largo / 2
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    me.shade_smooth()
    me.materials.append(mat)
    ob = bpy.data.objects.new(nombre, me); bpy.context.scene.collection.objects.link(ob); ob.parent = raiz
    ob.location = p0
    ob.rotation_mode = 'QUATERNION'; ob.rotation_quaternion = v.to_track_quat('Z', 'Y')
    return ob

def caballo(T, K, pelaje='zaino', fase='0', anda='galopa'):
    raiz = _raiz(T, 'Caballo')
    cuerpo_c, cabos_c, raya_c = PELAJES[pelaje]
    if pelaje == 'overo':
        pelo = mat_pintura(K, 'overo', dict(arriba=['#efe9dc', cuerpo_c], corte=0.52, escala=2.2, panza='#efe9dc'))
        cabos = K['mat_cel']('overo_cabos', '#3a2a20'); crin = K['mat_cel']('overo_crin', '#d9d2c2')
    else:
        pelo = K['mat_cel']('pelo_' + pelaje, cuerpo_c); cabos = K['mat_cel']('cabos_' + pelaje, cabos_c); crin = cabos
    casco = K['mat_cel']('casco', '#1a1714')
    f = float(fase) * 2 * math.pi
    gal = anda == 'galopa'
    # EL CUERPO: cabecea con el galope (la grupa sube cuando apoyan las manos) y sube en el momento en el aire
    cab = 0.07 * math.sin(f + 0.6) if gal else 0.0
    sube = 0.06 * max(0.0, math.sin(f - 1.9)) if gal else 0.0
    tronco = _raiz(raiz, 'tronco'); tronco.location = (0, 1.02 + sube, 0); tronco.rotation_euler = (cab, 0, 0)
    _piza(tronco, 'barril', (0, 0.0, 0.02), (0.29, 0.31, 0.60), pelo, seg=18, anillos=10)
    _piza(tronco, 'pecho', (0, 0.02, -0.46), (0.26, 0.29, 0.28), pelo, seg=14, anillos=8)
    _piza(tronco, 'grupa', (0, 0.05, 0.45), (0.28, 0.30, 0.30), pelo, seg=14, anillos=8)
    if raya_c:                                                           # la raya de mula del gateado
        _piza(tronco, 'raya', (0, 0.30, 0.02), (0.05, 0.035, 0.62), K['mat_cel']('raya', raya_c), seg=8, anillos=6)
    # EL COGOTE y LA CABEZA: estirados al galope, abajo al pastar
    if anda == 'pasta':
        cuello0, cuello1, cabeza, rot_cab = (0, 0.10, -0.55), (0, -0.55, -1.0), (0, -0.70, -1.12), (-1.25, 0, 0)
    elif gal:
        cuello0, cuello1, cabeza, rot_cab = (0, 0.12, -0.55), (0, 0.50, -1.00), (0, 0.42, -1.20), (-0.75 + cab, 0, 0)
    else:
        cuello0, cuello1, cabeza, rot_cab = (0, 0.12, -0.55), (0, 0.62, -0.85), (0, 0.56, -1.04), (-1.0, 0, 0)
    _cono(tronco, 'cogote', pelo, cuello0, cuello1, 0.20, 0.13, seg=10)
    _piza(tronco, 'nuca', cuello1, (0.12, 0.13, 0.13), pelo, seg=10, anillos=6)
    cz = _raiz(tronco, 'cabeza'); cz.location = cabeza; cz.rotation_euler = rot_cab
    _piza(cz, 'craneo', (0, 0, 0), (0.11, 0.13, 0.30), pelo, seg=12, anillos=8)
    _piza(cz, 'hocico', (0, -0.02, -0.26), (0.09, 0.10, 0.10), cabos if pelaje != 'tordillo' else K['mat_cel']('hocico_t', '#4a4744'), seg=10, anillos=6)
    for s in (-1, 1):
        _piza(cz, 'oreja', (s * 0.06, 0.12, 0.20), (0.03, 0.08, 0.03), pelo, rot=(-0.3, 0, 0), seg=6, anillos=4)
    # LA CRIN: tupida sobre el cogote (al galope vuela para atras) y el mechon en la frente
    for i in range(5):
        t = i / 4
        p = Vector(cuello0).lerp(Vector(cuello1), 0.1 + 0.85 * t)
        _piza(tronco, 'crin', (0, p.y + 0.12, p.z + (0.10 if gal else 0.03)), (0.05, 0.12, 0.09), crin, rot=(0.5 if gal else 0.1, 0, 0), seg=8, anillos=5)
    _piza(cz, 'mechon', (0, 0.10, 0.12), (0.04, 0.05, 0.07), crin, seg=6, anillos=4)
    # LA COLA: larga y tupida; al galope flamea para atras
    c0 = Vector((0, 0.15, 0.72))
    c1 = c0 + (Vector((0, -0.25 + 0.08 * math.sin(f), 0.55)) if gal else Vector((0, -0.65, 0.12)))
    _cono(tronco, 'maslo', crin, c0, c0.lerp(c1, 0.35), 0.07, 0.09, seg=8)
    _cono(tronco, 'cola', crin, c0.lerp(c1, 0.3), c1, 0.10, 0.04, seg=8)
    # LAS PATAS: brazo y caña (la rodilla/garron dobla cuando la pata va hacia adelante en el aire) y el casco
    pats = (('mano_i', -0.13, -0.45, 0.35), ('mano_d', 0.13, -0.45, 0.45), ('pata_i', -0.14, 0.45, 0.0), ('pata_d', 0.14, 0.45, 0.10))
    for nombre, x, z, desf in pats:
        a = 0.6 * math.sin(f - desf * 2 * math.pi) if gal else (0.0 if anda == 'parado' else (0.12 if z < 0 else -0.05))
        vuela = (math.cos(f - desf * 2 * math.pi) > 0.2) if gal else False
        dobla = (0.9 if vuela else 0.1) * (1 if z < 0 else -1)
        hombro = _raiz(tronco, 'hombro'); hombro.location = (x, -0.12, z); hombro.rotation_euler = (a, 0, 0)
        _cono(hombro, nombre + '_brazo', pelo, (0, 0.05, 0), (0, -0.42, 0), 0.10, 0.065, seg=8)
        rod = _raiz(hombro, 'rodilla'); rod.location = (0, -0.42, 0); rod.rotation_euler = (dobla, 0, 0)
        _cono(rod, nombre + '_cana', cabos, (0, 0, 0), (0, -0.42, 0), 0.055, 0.045, seg=8)
        _piza(rod, nombre + '_casco', (0, -0.45, -0.02), (0.06, 0.05, 0.07), casco, seg=8, anillos=4)
    return raiz

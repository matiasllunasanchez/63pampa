# LOS TRES DE TIERRA QUE NO AGUANTABAN DE CERCA (22/12/2026, UPGRADE): el lobo marino, el elefante marino y la oveja, modelados de nuevo para las hojas
# finas (*_up). Mismo tamaño, misma camara y mismas columnas que los de modelos_fauna.py, que quedan para las hojas de siempre.
# Miran hacia -z; el piso es y = 0.
import importlib.util, math, os, random
import bpy
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
INF = _mod('modelos_bl_infanteria_fauna', 'modelos_infanteria.py')
tubo, elipsoide, mat_pintura = INF.tubo, INF.elipsoide, INF.mat_pintura
V = Vector

def _raiz(T, nombre):
    r = bpy.data.objects.new(nombre, None); bpy.context.scene.collection.objects.link(r); r.parent = T
    return r

def _bola(raiz, nombre, c, r, mat, rot=(0, 0, 0), seg=14, anillos=9):
    o = elipsoide(nombre, (0, 0, 0), r, raiz, mat, seg=seg, anillos=anillos); o.location = c; o.rotation_euler = rot
    return o

def _aleta(raiz, mat, puntos, radios, ancho):
    return tubo('aleta', raiz, mat, puntos, radios, n=10, sub=1, lado=(0, 0, 1), ancho=ancho)

# ---------------- EL LOBO MARINO: el macho, con la melena; erguido sobre las aletas o echado al sol ----------------
def lobo_up(T, K, fase='0', echado='0'):
    raiz = _raiz(T, 'LoboUp'); f = float(fase) * 2 * math.pi; i = 1 + .045 * math.sin(f)
    piel = mat_pintura(K, 'lobo_up', dict(arriba=['#75502f', '#64432a'], panza='#8d6b46'))
    melena, hocico, negro = K['mat_cel']('lobo_up_melena', '#7f5a35'), K['mat_cel']('lobo_up_hocico', '#9a7650'), K['mat_cel']('lobo_up_negro', '#1d1712')
    if echado == '1':
        tubo('cuerpo', raiz, piel, [(0, .07, 1.02), (0, .13, .82), (0, .20 * i, .48), (0, .25 * i, .06), (0, .26 * i, -.30), (0, .21, -.60), (0, .17, -.82), (0, .14, -.98), (0, .125, -1.08)], [.05, .115, .19 * i, .25 * i, .26 * i, .20, .135, .09, .045], n=18, ancho=1.22, lado=(1, 0, 0))
        tubo('melena', raiz, melena, [(0, .27 * i, -.10), (0, .275 * i, -.32), (0, .235, -.58), (0, .19, -.76)], [.20, .27 * i, .215, .12], n=16, ancho=1.18, lado=(1, 0, 0))
        _bola(raiz, 'hocico', (0, .115, -1.04), (.070, .052, .085), hocico); _bola(raiz, 'nariz', (0, .135, -1.115), (.028, .022, .020), negro, seg=8, anillos=6)
        for s in (-1, 1):
            _aleta(raiz, piel, [(s * .20, .15, -.28), (s * .38, .055, -.20), (s * .56, .030, .02)], [.060, .042, .016], 2.0)
            _bola(raiz, 'oreja', (s * .115, .245, -.80), (.018, .030, .030), piel, seg=8, anillos=6)
    else:
        y = .020 * math.sin(f); x = .035 * math.sin(f + 1.1)
        tubo('cuerpo', raiz, piel, [(0, .08, 1.00), (0, .14, .80), (0, .21, .46), (0, .28, .08), (0, .37, -.20), (0, .53, -.40), (x * .3, .72 + y * .5, -.50), (x * .7, .90 + y, -.56), (x, 1.00 + y, -.60)], [.05, .115, .19, .25 * i, .265 * i, .245 * i, .205, .155, .10], n=18, ancho=1.14, lado=(1, 0, 0))
        tubo('melena', raiz, melena, [(0, .42, -.30), (0, .55, -.415), (x * .3, .72 + y * .5, -.505), (x * .7, .88 + y, -.555), (x, .99 + y, -.575)], [.21, .265 * i, .235, .180, .10], n=16, ancho=1.12, lado=(1, 0, 0))
        _bola(raiz, 'cabeza', (x, 1.015 + y, -.685), (.115, .105, .150), melena); tubo('morro', raiz, hocico, [(x, 1.00 + y, -.76), (x, .985 + y, -.87), (x, .975 + y, -.925)], [.080, .066, .040], n=12, ancho=1.1, lado=(1, 0, 0))
        _bola(raiz, 'nariz', (x, 1.005 + y, -.945), (.030, .022, .020), negro, seg=8, anillos=6)
        for s in (-1, 1):
            _bola(raiz, 'ojo', (x + s * .082, 1.050 + y, -.790), (.016, .016, .014), negro, seg=8, anillos=6); _bola(raiz, 'oreja', (x + s * .118, 1.055 + y, -.660), (.014, .024, .034), piel, seg=8, anillos=6)
            _aleta(raiz, piel, [(s * .20, .36, -.24), (s * .33, .16, -.34), (s * .37, .035, -.42), (s * .50, .022, -.26)], [.085, .060, .046, .018], 1.9)
    for s in (-1, 1): _aleta(raiz, piel, [(s * .04, .07, .94), (s * .13, .045, 1.08), (s * .24, .022, 1.24)], [.050, .040, .016], 1.8)
    return raiz

# ---------------- EL ELEFANTE MARINO: tres toneladas de grasa; el macho levanta el pecho y cuelga la trompa ----------------
def elefante_up(T, K, fase='0', alza='0'):
    raiz = _raiz(T, 'ElefanteUp'); f = float(fase) * 2 * math.pi; i = 1 + .035 * math.sin(f)
    piel = mat_pintura(K, 'elefante_up', dict(arriba=['#7a6e60', '#685d51'], panza='#978a78'))
    claro, negro = K['mat_cel']('elefante_up_claro', '#978a78'), K['mat_cel']('elefante_up_negro', '#1c1815')
    if alza == '1':
        y = .03 * math.sin(f); E = [(0, .08, 1.46), (0, .19, 1.18), (0, .33 * i, .72), (0, .42 * i, .16), (0, .46 * i, -.34), (0, .60, -.74), (0, .84, -1.00), (0, 1.07 + y, -1.13), (0, 1.24 + y, -1.20)]; R = [.06, .17, .31 * i, .41 * i, .45 * i, .42, .345, .265, .16]
        cab = (0, 1.24 + y, -1.30); tro = [(0, 1.27 + y, -1.42), (0, 1.25 + y, -1.55), (0, 1.13 + y, -1.62), (0, 1.02 + y, -1.62)]
    else:
        E = [(0, .08, 1.46), (0, .19, 1.18), (0, .33 * i, .72), (0, .42 * i, .16), (0, .43 * i, -.38), (0, .37 * i, -.82), (0, .28, -1.12), (0, .215, -1.32)]; R = [.06, .17, .31 * i, .41 * i, .43 * i, .37 * i, .265, .16]
        cab = (0, .215, -1.36); tro = [(0, .235, -1.48), (0, .205, -1.58), (0, .13, -1.63), (0, .075, -1.62)]
    tubo('cuerpo', raiz, piel, E, R, n=20, ancho=1.16, lado=(1, 0, 0))
    _bola(raiz, 'cabeza', cab, (.185, .165, .205), piel); tubo('trompa', raiz, piel, tro, [.125, .118, .088, .050], n=12, ancho=1.1, lado=(1, 0, 0))
    _bola(raiz, 'boca', (0, cab[1] - .115, cab[2] - .10), (.115, .055, .115), claro)
    for s in (-1, 1):
        _bola(raiz, 'ojo', (s * .130, cab[1] + .060, cab[2] - .125), (.022, .022, .018), negro, seg=8, anillos=6)
        _aleta(raiz, piel, [(s * .36, .27, -.52), (s * .56, .10, -.50), (s * .70, .035, -.34)], [.105, .078, .026], 1.8)
        _aleta(raiz, piel, [(s * .05, .08, 1.36), (s * .16, .05, 1.54), (s * .30, .026, 1.74)], [.065, .052, .020], 1.8)
    return raiz

# ---------------- LA OVEJA: el vellon hecho de mechones, cara y patas oscuras ----------------
def oveja_up(T, K, anda='parada', fase='0'):
    raiz = _raiz(T, 'OvejaUp'); f = float(fase) * 2 * math.pi
    lana, sombra, cara, claro = K['mat_cel']('oveja_up_lana', '#e4dcc8'), K['mat_cel']('oveja_up_sombra', '#cfc5ae'), K['mat_cel']('oveja_up_cara', '#2e2824'), K['mat_cel']('oveja_up_nariz', '#4a403a')
    lomo = .014 * abs(math.cos(f)) if anda == 'camina' else 0; r = random.Random(7)
    _bola(raiz, 'vellon', (0, .575 + lomo, .06), (.27, .245, .47), lana, seg=18, anillos=12)
    n = 64
    for k in range(n):   # los mechones, repartidos por el lomo y los costados sin formar filas (la panza, mas oscura)
        v = 1 - 2 * (k + .5) / n + .10 * (r.random() - .5); v = max(-.99, min(.99, v)); a = k * 2.39996 + 1.1 * (r.random() - .5); s = math.sqrt(1 - v * v); x, y, z = s * math.cos(a), s * math.sin(a), v
        if y < -.72: continue
        q = .060 + .052 * r.random(); _bola(raiz, 'mechon', (x * .265, .575 + lomo + y * .235, .06 + z * .465), (q, q * .9, q * 1.05), sombra if y < -.18 or r.random() < .16 else lana, seg=8, anillos=6)
    _bola(raiz, 'cola', (0, .60 + lomo, .545), (.05, .09, .05), sombra, seg=8, anillos=6)
    for j, (x, z) in enumerate(((-.135, -.25), (.135, -.25), (-.135, .36), (.135, .36))):
        dz = al = 0
        if anda == 'camina': g = f + (0 if j in (0, 3) else math.pi); dz, al = -.125 * math.sin(g), .055 * max(0, math.cos(g))
        rod = (x, .22 + al * .8, z + dz * .45 + (-.012 if j < 2 else .025)); pie = (x, .045 + al, z + dz)
        tubo('pata', raiz, cara, [(x, .42 + lomo, z), rod, (pie[0], pie[1] + .03, pie[2]), (pie[0], pie[1] - .035, pie[2] - .012)], [.060, .036, .030, .036], n=8, sub=1)
    c = {'parada': 0, 'camina': .12}.get(anda, .86 + .14 * math.sin(f)); g = lambda a, b: a + (b - a) * c   # la cabeza: 0 alta, 1 en el pasto
    nuca, hoc = V((0, g(.80, .44), g(-.50, -.52))), V((0, g(.735, .085), g(-.755, -.655)))
    tubo('cuello', raiz, lana, [(0, .62 + lomo, -.24), (0, g(.74, .52), g(-.40, -.44)), nuca], [.19, .145, .085], n=12)
    tubo('cabeza', raiz, cara, [nuca + (nuca - hoc).normalized() * .03, nuca.lerp(hoc, .30), nuca.lerp(hoc, .72), hoc], [.070, .092, .068, .040], n=12); _bola(raiz, 'nariz', hoc, (.038, .030, .030), claro, seg=8, anillos=6)
    _bola(raiz, 'copete', nuca + V((0, .05, .02)), (.085, .060, .075), lana, seg=10, anillos=7)
    for s in (-1, 1): tubo('oreja', raiz, cara, [nuca + V((s * .06, .010, -.02)), nuca + V((s * .15, .012, .0)), nuca + V((s * .205, -.012, .012))], [.022, .034, .010], n=8, sub=1)
    return raiz

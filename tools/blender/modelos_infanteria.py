# LA INFANTERIA DE UPGRADE (22/12/2026, el autor: "Y los soldados tambien", "de ambos bandos"). Los mismos hombres de modelos_soldados.py —la
# boina verde de los comandos y la bordo de los paracaidistas, el conscripto flaco con el M1 y las antiparras: cabezas y colores aprobados— con
# cuerpo de verdad: ropa con volumen, correaje, manos, botas, y la POSE resuelta por donde apoyan los pies y donde agarran las manos (el codo y
# la rodilla salen de la cuenta). La carrera son ocho cuadros con el pie que pisa quieto en el suelo.
#
# Mira hacia -x, como el rig de siempre; +z es la camara. La cadera a 1,02 y el hombro a 1,60: miden lo mismo que los de antes.
import importlib.util, math, os
import bpy, bmesh
from mathutils import Matrix, Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
SO = _mod('modelos_bl_soldados_inf', 'modelos_soldados.py')
TI, M = SO.TI, SO.M
elipsoide, _subdiv, mat_pintura, _obj = M.elipsoide, M._subdiv, M.mat_pintura, M._obj
vacio, pieza, bloque, hueso = TI.vacio, TI.pieza, TI.bloque, TI.hueso
V = Vector

# ---------------- las formas ----------------
def tubo(nombre, padre, mat, puntos, radios, n=12, sub=1, lado=(0, 0, 1), ancho=1.0):
    """Un tubo que sigue `puntos` con esos radios (`ancho`: cuanto mas ancho que hondo, hacia `lado`), con las puntas cerradas."""
    P = [V(p) for p in puntos]; bm = bmesh.new(); anillos = []; u = V(lado)
    for i, p in enumerate(P):
        t = (P[min(i + 1, len(P) - 1)] - P[max(i - 1, 0)]).normalized()
        u = u - t * u.dot(t); u = u.normalized() if u.length > 1e-5 else t.orthogonal().normalized()
        v = t.cross(u); r = radios[i]
        anillos.append([bm.verts.new(p + u * math.cos(a) * r * ancho + v * math.sin(a) * r) for a in (2 * math.pi * k / n for k in range(n))])
    for a, b in zip(anillos, anillos[1:]):
        for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
    for a in (anillos[0], anillos[-1]): bm.faces.new(a)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); me.shade_smooth()
    ob = _obj(nombre, me, padre, mat)
    return _subdiv(ob, sub) if sub else ob

def ik(a, c, l1, l2, polo):
    """La articulacion del medio entre `a` y `c`, doblada hacia `polo`. Devuelve (codo o rodilla, la punta alcanzada)."""
    a, c = V(a), V(c); d = c - a; L = min(d.length, (l1 + l2) * 0.998); d.normalize()
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0.0, l1 * l1 - x * x))
    p = V(polo) - d * V(polo).dot(d); p.normalize()
    return a + d * x + p * h, a + d * L

def _tramos(a, j, b, ra, rj, rb, medio):
    """Los puntos y radios de un miembro doblado en `j`: con carne en el medio de cada hueso y la articulacion redonda."""
    f = lambda p, q, t: p + (q - p) * t
    return ([a, f(a, j, .45), f(a, j, .84), j, f(j, b, .16), f(j, b, .48), b], [ra, (ra + rj) / 2 * medio[0], rj, rj * 1.02, rj, (rj + rb) / 2 * medio[1], rb])

MUSLO, PIERNA, BRAZO, ANTE = 0.475, 0.445, 0.32, 0.30
# grueso: los miembros · torso: el pecho · alto: la escala (el conscripto, mas petiso)
BANDOS = {'brit': dict(grueso=1.24, torso=1.10, alto=1.0, cabeza=1.12), 'arg': dict(grueso=1.06, torso=1.04, alto=SO.ESC_ARG, cabeza=1.04)}

def _materiales(K, bando):
    m = SO._mats(K, bando)
    if bando == 'arg':
        m['CORREA'] = K['mat_cel']('arg_correa', '#7a7458'); m['CUELLO'] = K['mat_cel']('arg_cuello', '#4a5040'); m['BOLSO'] = K['mat_cel']('arg_bolso', '#6d6a4c')
    else:
        m['CORREA'] = K['mat_cel']('brit_correa', '#8d8a62'); m['CUELLO'] = K['mat_cel']('brit_cuello', '#2e2b22'); m['BOLSO'] = K['mat_cel']('brit_bolso', '#67673f')
        m['UD'] = K['mat_cel']('brit_pantalon', '#454a2e')
    m['MANO'] = K['mat_cel']('mano', '#c0936a')
    return m

def fusil(padre, m, culata, boca, arriba=(0, 1, 0)):
    """EL FAL (el L1A1 britanico es el mismo fusil): culata, cajon, guardamano, caño, el cargador recto y la mira."""
    a, b = V(culata), V(boca); d = b - a; L = d.length; u = d.normalized(); n = V(arriba) - u * V(arriba).dot(u); n.normalize(); g = m['GUN']
    tubo('culata', padre, g, [a - n * .035, a + d * .10 - n * .022, a + d * .24], [.050, .040, .030], n=8, sub=0, ancho=.7)
    tubo('cajon', padre, g, [a + d * .22, a + d * .46], [.040, .040], n=6, sub=0, ancho=.75)
    tubo('guardamano', padre, g, [a + d * .46, a + d * .68], [.037, .030], n=8, sub=0)
    tubo('cano', padre, g, [a + d * .66, b], [.016, .015], n=6, sub=0)
    tubo('cargador', padre, g, [a + d * .40 - n * .02, a + d * .42 - n * .165], [.030, .027], n=6, sub=0, ancho=.6)
    tubo('punio', padre, g, [a + d * .27 - n * .02, a + d * .245 - n * .115], [.024, .020], n=6, sub=0)
    tubo('guion', padre, g, [a + d * .90, a + d * .90 + n * .05], [.010, .007], n=5, sub=0)
    return lambda t, baja=.0: a + d * t - n * baja

def hombre(raiz, K, m, bando, P):
    """Arma un soldado con la pose `P` (ver POSES). Todo en unidades del rig; la escala la pone quien llama."""
    B = BANDOS[bando]; g, ft = B['grueso'], B['torso']; arg = bando == 'arg'
    cad, inc = V(P['cad']), P['inc']; eje = V((-math.sin(inc), math.cos(inc), 0)); frente = V((-math.cos(inc), -math.sin(inc), 0))
    gi = P.get('giro', 0.0); lat = V((0, 0, 1)) * math.cos(gi) + frente * math.sin(gi); fr2 = frente * math.cos(gi) - V((0, 0, 1)) * math.sin(gi)
    # LAS PIERNAS (la de alla primero) y las botas
    for i, lado in enumerate((-1, 1)):
        pie, cab = P['pies'][i]; polo = P.get('rodillas', ((-1, .3, 0),) * 2)[i]; h = cad + V((0, -.03, lado * .098 * ft)); tob = V(pie); tob.z = pie[2] if len(pie) > 2 else lado * .11
        rod, tob = ik(h, tob, MUSLO, PIERNA, polo)
        pts, rad = _tramos(h, rod, tob, .108 * g, .076 * g, .056 * g, (1.06, 1.16)); tubo('pierna', raiz, m['UD'], pts, rad, sub=1)
        punta = V((-math.cos(cab), -math.sin(cab), 0)); sube = V((punta.y, -punta.x, 0)); sube = -sube if sube.dot(rod - tob) < 0 else sube
        tubo('cana', raiz, m['BOOT'], [tob + (rod - tob).normalized() * .15, tob, tob - sube * .035], [.066 * g, .058 * g, .056 * g], n=10, sub=1)
        tubo('bota', raiz, m['BOOT'], [tob - punta * .075 - sube * .045, tob - sube * .040, tob + punta * .09 - sube * .052, tob + punta * .185 - sube * .066], [.050, .058, .050, .030], n=10, sub=1, ancho=1.05)
        if P.get('rodillera') == i: elipsoide('parche', tuple(rod), (.085 * g,) * 3, raiz, m['UD'], seg=10, anillos=8)
    # EL TORSO: anillos a lo largo de la espalda. El faldon de la campera pasa la cadera
    def ropa(nombre, mat, est, n=16, sub=1):
        bm = bmesh.new(); an = []
        for (t, hondo, ancho, sale) in est:
            c = cad + eje * t + fr2 * sale; an.append([bm.verts.new(c + lat * math.cos(a) * ancho + fr2 * math.sin(a) * hondo) for a in (2 * math.pi * k / n for k in range(n))])
        for a, b in zip(an, an[1:]):
            for i in range(n): bm.faces.new((a[i], a[(i + 1) % n], b[(i + 1) % n], b[i]))
        for a in (an[0], an[-1]): bm.faces.new(a)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces); me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free(); me.shade_smooth()
        return _subdiv(_obj(nombre, me, raiz, mat), sub)
    faldon = -.17 if arg else -.12
    ropa('campera', m['U'], [(faldon, .150 * ft, .195 * ft, 0), (-.04, .148 * ft, .190 * ft, 0), (.08, .132 * ft, .172 * ft, 0), (.20, .138 * ft, .178 * ft, .004), (.34, .160 * ft, .204 * ft, .012), (.46, .156 * ft, .212 * ft, .010), (.55, .118 * ft, .176 * ft, 0), (.61, .070, .090, -.004)])
    ropa('cinto', m['CORREA'], [(.055, .140 * ft, .180 * ft, 0), (.060, .148 * ft, .188 * ft, 0), (.115, .148 * ft, .188 * ft, 0), (.120, .140 * ft, .180 * ft, 0)], sub=0)
    en = lambda t, f, l: cad + eje * t + fr2 * f + lat * l
    giro_z = math.atan2(-eje.x, eje.y)
    def caja_en(nombre, mat, t, f, l, tam, bisel=.02):
        q = vacio(raiz, nombre, tuple(en(t, f, l)), (0, -gi, giro_z)); bloque(nombre, q, mat, (0, 0, 0), tam, bisel=bisel)
    for l in (-.095, .095): caja_en('cartuchera', m['BOLSO'], .075, .165 * ft, l, (.075, .135, .105))
    caja_en('cantimplora', m['BOLSO'], .06, -.150 * ft, .10, (.085, .150, .110)); caja_en('bolso', m['BOLSO'], .06, -.150 * ft, -.08, (.085, .140, .120))
    for l in (-1, 1): tubo('tirante', raiz, m['CORREA'], [en(.11, .150 * ft, l * .085), en(.34, .182 * ft, l * .095), en(.50, .150 * ft, l * .110), en(.585, .02, l * .112), en(.50, -.150 * ft, l * .105), en(.30, -.165 * ft, l * .080)], [.016] * 6, n=6, sub=0, ancho=1.5)
    if arg: tubo('capucha', raiz, m['U'], [en(.585, -.02, -.10), en(.575, -.105, -.06), en(.56, -.135, 0), en(.575, -.105, .06), en(.585, -.02, .10)], [.040, .058, .066, .058, .040], n=10, sub=1, lado=tuple(eje))
    tubo('cuello', raiz, m['CUELLO'], [en(.575, .0, 0), en(.65, .012, 0)], [.088, .078], n=12, sub=1)
    # LA CARGA de la espalda: la mochila chica o la bergen del desembarco, con su tapa, los bolsillos y el rollo
    if P.get('carga') == 'bergen':
        caja_en('bergen', m['GEAR'], .30, -.325, 0, (.265, .600, .390), bisel=.06); caja_en('tapa', m['BOLSO'], .605, -.315, 0, (.290, .100, .400), bisel=.04)
        for l in (-.235, .235): caja_en('bolsillo', m['BOLSO'], .20, -.330, l, (.190, .270, .095), bisel=.03)
        caja_en('bolsillo', m['BOLSO'], .20, -.480, 0, (.080, .260, .230), bisel=.03); tubo('rollo', raiz, m['BOLSO'], [en(-.055, -.30, -.21), en(-.055, -.30, .21)], [.075, .075], n=10, sub=0)
    elif P.get('carga'):
        caja_en('mochila', m['GEAR'], .33, -.235 * ft, 0, (.150, .330, .300), bisel=.045); caja_en('tapa', m['BOLSO'], .475, -.235 * ft, 0, (.165, .075, .310), bisel=.03)
    # LA BANDERA en el hombro de este lado, como siempre: dice de quien es
    # LA CABEZA, con lo que lleva puesto
    cz = vacio(raiz, 'cabeza', tuple(en(.585, .012, 0)), (0, P.get('mira', 0.0), P.get('cabeza', inc * .25)), B['cabeza'])
    SO._cabeza(cz, m, -.02, K=K, color=P['gorra']); k = 1.18 if arg else 1.0; dy = .03 if arg else 0
    elipsoide('nariz', (-.02 - .112 * k, .205 + dy, 0), (.026, .030, .018), cz, m['SKIN'], seg=8, anillos=6)
    elipsoide('menton', (-.055 * k, .135 + dy, 0), (.062 * k, .040, .062 * k), cz, m['SKIN'], seg=10, anillos=6)
    elipsoide('pelo', (.030, .235 + dy, 0), (.092 * k, .090, .104 * k), cz, K['mat_cel']('pelo_' + bando, '#2c2219' if arg else '#4a3522'), seg=12, anillos=8)
    # EL ARMA y LOS BRAZOS, que van a donde agarran
    lugar = fusil(raiz, m, *P['arma']) if P.get('arma') else None; manos = list(P.get('manos', (None, None)))
    if lugar: manos = [manos[0] or lugar(.262, .055), manos[1] or lugar(.60, .030)]
    for i, lado in enumerate((-1, 1)):
        h = en(.505, 0, lado * .205 * ft); polo = P.get('codos', ((.35, -1, -.7), (.25, -1, .55)))[i]; mano = V(manos[i])
        codo, mun = ik(h, mano, BRAZO, ANTE, polo); pts, rad = _tramos(h, codo, mun, .080 * g, .060 * g, .044 * g, (1.0, 1.10)); tubo('manga', raiz, m['UL'] if lado < 0 and arg else m['U'], pts, rad, sub=1)
        elipsoide('hombro', tuple(h), (.086 * g, .080 * g, .080 * g), raiz, m['U'], seg=12, anillos=8)
        d = (mun - codo).normalized(); elipsoide('mano', tuple(mun + d * .035), (.044, .042, .040), raiz, m['MANO'], seg=10, anillos=6)
        if lado > 0:
            u = (codo - h).normalized(); q = vacio(raiz, 'parche', tuple(h + u * .11 + V((0, 0, .076 * g))), (0, 0, math.atan2(-u.x, u.y) + math.pi))
            if arg:
                for j, col in enumerate(('#7fb2d8', '#e8eef0', '#7fb2d8')): pieza('bandera', q, K['mat_cel']('bandera%d' % j, col), (.10, .032, .02), (0, .032 - .032 * j, 0))
            else:
                pieza('bandera', q, K['mat_cel']('union_azul', '#2d4a8a'), (.095, .068, .02), (0, 0, 0)); pieza('bandera', q, K['mat_cel']('union_roja', '#c4302a'), (.095, .022, .026), (0, 0, 0)); pieza('bandera', q, K['mat_cel']('union_roja', '#c4302a'), (.026, .068, .026), (0, 0, 0))

# ---------------- las poses ----------------
def _curva(T, u):
    """Catmull-Rom cerrada por (u, x, y, giro)."""
    n = len(T); u %= 1.0
    for i in range(n):
        a, b = T[i], T[(i + 1) % n]; ub = b[0] if i + 1 < n else b[0] + 1.0
        if a[0] <= u <= ub:
            t = (u - a[0]) / (ub - a[0]); p0, p3 = T[i - 1], T[(i + 2) % n]
            return [.5 * (2 * a[k] + (b[k] - p0[k]) * t + (2 * p0[k] - 5 * a[k] + 4 * b[k] - p3[k]) * t * t + (3 * a[k] - p0[k] - 3 * b[k] + p3[k]) * t ** 3) for k in (1, 2, 3)]
# el camino del tobillo en una zancada: apoya adelante, el cuerpo le pasa por encima, despega, el talon sube atras y vuelve
PASO = [(0.0, -.34, .105, -.22), (.12, -.13, .090, .0), (.25, .13, .090, .05), (.37, .40, .165, .75), (.49, .64, .400, 1.35), (.61, .50, .620, 1.45), (.74, .05, .560, .85), (.86, -.36, .400, .15), (.94, -.45, .215, -.25)]
N_PASO = 8

def _corre(i, bergen):
    u = i / N_PASO; s = math.sin(2 * math.pi * u); y = (.965 if bergen else .985) + .035 * math.cos(4 * math.pi * (u - .44)); inc = .34 if bergen else .23
    lejos, cerca = _curva(PASO, u + .5), _curva(PASO, u)
    hx = -.58 * math.sin(inc)
    return dict(cad=(0, y, 0), inc=inc, giro=.13 * s, pies=[((lejos[0], lejos[1], -.10), lejos[2]), ((cerca[0], cerca[1], .10), cerca[2])],
                arma=((hx + .24, y + .17 - .02 * s, -.17), (hx - .66, y + .20 + .05 * s, .01)), cabeza=.04, codos=((.6, -1, -.6), (.3, -1, .5)))

POSES = {
    # DE GUARDIA: el peso en una pierna, el FAL cruzado al pecho
    'guardia': lambda: dict(cad=(.02, 1.030, 0), inc=.03, giro=.10, pies=[((.15, .09, -.13), 0), ((-.12, .09, .13), 0)], arma=((.09, 1.01, -.13), (-.40, 1.75, .02)), cabeza=.0, mira=.0, codos=((.6, -1, -.5), (.1, -1, .6))),
    # EL QUE MIRA PARA OTRO LADO, y el que saluda al avion que sale
    'guardia2': lambda: dict(cad=(-.01, 1.030, 0), inc=.0, giro=-.12, pies=[((.12, .09, -.13), 0), ((-.15, .09, .12), 0)], arma=((.10, .99, -.12), (-.38, 1.75, .04)), cabeza=.02, mira=-.75, codos=((.6, -1, -.5), (.1, -1, .6))),
    'saluda': lambda: dict(cad=(.02, 1.030, 0), inc=-.04, giro=.15, pies=[((.15, .09, -.14), 0), ((-.12, .09, .14), 0)], arma=((.16, .62, -.24), (-.10, 1.44, -.21)), manos=(None, (-.30, 1.98, .30)), cabeza=-.12, codos=((.5, -1, -.3), (-.3, -.4, 1))),
    'saluda2': lambda: dict(cad=(.02, 1.030, 0), inc=-.04, giro=.15, pies=[((.15, .09, -.14), 0), ((-.12, .09, .14), 0)], arma=((.16, .62, -.24), (-.10, 1.44, -.21)), manos=(None, (.12, 2.04, .34)), cabeza=-.12, codos=((.5, -1, -.3), (.1, -.4, 1))),
    # RODILLA EN TIERRA, apuntando
    'rodilla': lambda: dict(cad=(.10, .565, 0), inc=.12, giro=-.25, pies=[((-.47, .09, -.10), 0), ((.50, .115, .12), 1.35)], rodillas=((-1, .8, 0), (-.35, -1, 0)), arma=((.06, 1.075, -.10), (-.98, 1.115, -.10)), cabeza=.10, codos=((.1, -.7, -1), (0, -1, .15))),
    # CUERPO A TIERRA sobre los codos, el fusil adelante
    'tierra': lambda: dict(cad=(.20, .165, 0), inc=1.10, giro=0, pies=[((1.08, .085, -.26), 1.95), ((.86, .085, .42), 1.95)], rodillas=((0, -.2, -1), (-.4, -.1, 1)), arma=((-.40, .560, -.08), (-1.36, .590, -.06)), cabeza=.06, codos=((.10, -1, -.55), (.10, -1, .55))),
}

def _pone(T, K, bando, gorra, carga, P):
    raiz = vacio(T, 'infante', escala=BANDOS[bando]['alto']); m = _materiales(K, bando)
    hombre(raiz, K, m, bando, dict(P, gorra=gorra, carga=carga)); return raiz

GORRA = {'verde': ('brit', 'verde', 'chica'), 'bordo': ('brit', 'bordo', 'bergen'), 'arg': ('arg', 'casco', None)}
def inf_corre(T, K, i='0', quien='verde'):
    b, gorra, carga = GORRA[quien]; return _pone(T, K, b, gorra, carga, _corre(int(i), carga == 'bergen'))
def inf_pose(T, K, pose='guardia', quien='verde'):
    b, gorra, carga = GORRA[quien]; return _pone(T, K, b, gorra, carga, POSES[pose]())

# ---------------- los que atienden las armas, y la trinchera ----------------
POSES.update({
    # EL DEL BLOWPIPE: rodilla en tierra, el tubo sobre el hombro de este lado y la vista en la caja de punteria
    'tubo': lambda: dict(cad=(.10, .565, 0), inc=.06, giro=-.10, pies=[((-.47, .09, -.12), 0), ((.50, .115, .12), 1.35)], rodillas=((-1, .8, 0), (-.35, -1, 0)), manos=((-.44, 1.20, .00), (-.36, 1.16, .24)), cabeza=-.10, codos=((.1, -1, -.5), (.2, -1, .4))),
    # EL QUE BUSCA con los prismaticos
    'prismaticos': lambda: dict(cad=(.10, .565, 0), inc=.04, giro=0, pies=[((-.47, .09, -.12), 0), ((.50, .115, .12), 1.35)], rodillas=((-1, .8, 0), (-.35, -1, 0)), manos=((-.115, 1.345, -.075), (-.115, 1.345, .075)), cabeza=-.08, codos=((-.2, -.9, -1), (-.2, -.9, 1))),
    # EL DE LA TRINCHERA: de pie contra el parapeto, apuntando, y el que recarga agachado
    'apunta': lambda: dict(cad=(.16, .93, 0), inc=.20, giro=-.30, pies=[((-.18, .09, -.14), 0), ((.44, .10, .14), .25)], arma=((-.02, 1.465, -.09), (-1.06, 1.505, -.09)), cabeza=.06, codos=((-.1, -.8, -1), (0, -1, .3))),
    'recarga': lambda: dict(cad=(.10, .72, 0), inc=.34, giro=.20, pies=[((-.30, .09, -.12), 0), ((.38, .12, .13), .6)], rodillas=((-1, .5, 0), (-1, .2, 0)), arma=((.02, .98, -.12), (-.62, 1.40, .06)), cabeza=.22, codos=((.5, -1, -.5), (.2, -1, .7))),
})

def tripulante(padre, K, x, z, ry, pose, quien='verde', y=0.0, escala=1.0):
    b, gorra, carga = GORRA[quien]; m = _materiales(K, b); r = vacio(padre, 'tripulante', (x, y, z), (0, ry, 0), BANDOS[b]['alto'] * escala)
    hombre(r, K, m, b, dict(POSES[pose](), gorra=gorra, carga=carga)); cab = (-.045, 1.36, 0)
    if pose == 'prismaticos':
        g = K['mat_cel']('prismaticos', '#191c12')
        for l in (-.042, .042): tubo('lente', r, g, [(-.135, 1.372, l), (-.215, 1.378, l), (-.285, 1.384, l)], [.030, .034, .044], n=8, sub=0)
        pieza('puente', r, g, (.07, .035, .06), (-.20, 1.378, 0))
    if pose == 'tubo':
        t = vacio(r, 'blowpipe', (.02, 1.255, .165), (0, 0, -.60)); v, neg, cla = K['mat_cel']('bp_tubo', '#3b4230'), K['mat_cel']('bp_boca', '#1a1d15'), K['mat_cel']('bp_banda', '#8b8a5e')
        tubo('tubo', t, v, [(.72, 0, 0), (-.40, 0, 0)], [.078, .078], n=12, sub=0); tubo('cabezal', t, v, [(-.38, 0, 0), (-.44, 0, 0), (-.86, 0, 0)], [.080, .118, .118], n=12, sub=0)
        tubo('tapa', t, neg, [(-.86, 0, 0), (-.90, 0, 0)], [.124, .124], n=12, sub=0); tubo('cola', t, neg, [(.70, 0, 0), (.77, 0, 0)], [.090, .098], n=12, sub=0)
        for x0 in (-.10, .34): tubo('banda', t, cla, [(x0, 0, 0), (x0 + .05, 0, 0)], [.084, .084], n=12, sub=0)
        bloque('punteria', t, K['mat_cel']('bp_caja', '#4a5140'), (-.30, -.155, .0), (.34, .17, .15), bisel=.02); tubo('empunadura', t, neg, [(-.24, -.22, 0), (-.20, -.36, 0)], [.030, .026], n=8, sub=0)
        bloque('visor', t, neg, (-.20, -.02, -.115), (.22, .07, .07), bisel=.01)
    return r

def bolsa(padre, mat, x, y, z, a, largo=.60, cae=0.0):
    """UNA BOLSA DE ARENA: panzona, con las puntas cosidas mas finas."""
    q = vacio(padre, 'bolsa', (x, y, z), (0, a, cae)); L = largo / 2
    tubo('bolsa', q, mat, [(-L, .006, 0), (-L * .86, .010, 0), (-L * .45, .004, 0), (L * .45, .004, 0), (L * .86, .010, 0), (L, .006, 0)], [.045, .098, .118, .118, .098, .045], n=10, sub=1, ancho=1.62)

ARENA = {'brit': ('#7d7552', '#948a63', '#6b6446', '#867a55'), 'arg': ('#8a7c58', '#a4956e', '#7b6e4d', '#958662')}
def muro(padre, K, puntos, bando='brit', filas=2, paso=.56):
    """Hileras de bolsas trabadas a lo largo de `puntos` (x, z), como ladrillos: cada fila corrida media bolsa."""
    mats = [K['mat_cel']('arena_%s%d' % (bando, i), c) for i, c in enumerate(ARENA[bando])]; P = [V((x, 0, z)) for x, z in puntos]; c = 0
    lar = [0.0]
    for a, b in zip(P, P[1:]): lar.append(lar[-1] + (b - a).length)
    def en(s):
        for i in range(len(P) - 1):
            if s <= lar[i + 1] or i == len(P) - 2: t = (s - lar[i]) / (lar[i + 1] - lar[i]); d = P[i + 1] - P[i]; return P[i] + d * t, math.atan2(-d.z, d.x)
    for f in range(filas):
        s = paso * (.5 if f % 2 == 0 else 1.0) + (f // 2) * paso * .5
        while s < lar[-1] - paso * .3 - (f // 2) * paso * .4:
            p, a = en(s); c += 1; bolsa(padre, mats[(c * 7 + f * 3) % 4], p.x, .115 + f * .195 + .012 * math.sin(c * 2.3), p.z, a + .10 * math.sin(c * 1.9), .62, .05 * math.sin(c * 3.1)); s += paso

def matas(padre, K, puntos, alto=.42):
    """EL TUSSOK: penachos de hojas finas."""
    cs = [K['mat_cel']('mata%d' % i, c) for i, c in enumerate(('#6d6a3c', '#565a30', '#857a48'))]
    for n, (x, z, e) in enumerate(puntos):
        for i in range(9):
            a = i * 2.4 + n; r = .05 + .10 * ((i * 5 + n) % 4) / 4; h = alto * e * (.65 + .35 * ((i * 7 + n) % 5) / 4)
            tubo('hoja', padre, cs[(i + n) % 3], [(x + math.cos(a) * .04, 0, z + math.sin(a) * .04), (x + math.cos(a) * r, h * .6, z + math.sin(a) * r), (x + math.cos(a) * r * 2.3, h, z + math.sin(a) * r * 2.3)], [.030 * e, .022 * e, .006], n=5, sub=0)

def _ring(r, a0, a1, n, ax=1.0, az=1.0): return [(math.cos(a0 + (a1 - a0) * i / n) * r * ax, math.sin(a0 + (a1 - a0) * i / n) * r * az) for i in range(n + 1)]

def manpad_up(T, K, ang='0.7'):
    """EL BLOWPIPE en su pozo: el que tira y el que busca, con el parapeto de bolsas. El mismo lugar y el mismo ancho que modelos_tierra.manpad."""
    raiz = vacio(T, 'Blowpipe'); tierra = K['mat_cel']('tierra_pozo', '#4a4230')
    elipsoide('fondo', (0, .0, 0), (1.30, .05, 1.22), raiz, tierra, seg=20, anillos=4)
    muro(raiz, K, _ring(1.24, .10, .10 + 2 * math.pi, 28, 1.0, .96), 'brit', 2)
    eq = vacio(raiz, 'equipo', (0, .0, 0), (0, float(ang), 0))
    tripulante(eq, K, .25, -.1, -math.pi / 2 + .25, 'tubo'); tripulante(eq, K, -.62, .42, -math.pi / 2 - .2, 'prismaticos')
    return raiz

def nido_up(T, K, ang='0.55'):
    """EL RAPIER con los que lo atienden. El lanzador es el de modelos_tierra."""
    raiz = vacio(T, 'Rapier'); muro(raiz, K, _ring(2.1, math.pi * .10, math.pi * .90, 16), 'brit', 3)
    tur = vacio(raiz, 'lanzador', (0, .25, 0), (0, float(ang), 0)); metal = K['mat_cel']('metal', '#3d423b')
    for i in range(4):
        a = math.pi / 4 + i * math.pi / 2; pieza('pata', tur, metal, (1.3, .12, .16), (math.cos(a) * .95, -.12, math.sin(a) * .95), (0, -a, 0)); elipsoide('pie', (math.cos(a) * 1.55, -.20, math.sin(a) * 1.55), (.16, .05, .16), tur, metal, seg=10, anillos=4)
    TI.rapier(tur, K, .9)
    tripulante(raiz, K, -1.55, .9, -math.pi / 2 - .5, 'prismaticos'); tripulante(raiz, K, 1.7, -.9, -math.pi / 2 + .6, 'guardia')
    return raiz

def trinchera(T, K):
    """LA POSICION ARGENTINA de la costa: un pozo largo con el parapeto de bolsas alrededor y la tierra que sacaron; tres conscriptos tirando hacia +x (el mar)."""
    raiz = vacio(T, 'Trinchera'); ti, os_ = K['mat_cel']('tierra_trinchera', '#6a5b42'), K['mat_cel']('fondo_trinchera', '#2e271d')
    for x, z, a, b, h in ((0, 0, 3.75, 1.42, .20), (-2.3, .5, 1.5, .85, .22), (2.2, .55, 1.6, .80, .20), (.2, -.75, 2.4, .7, .26)): elipsoide('tierra', (x, -.04, z), (a, h, b), raiz, ti, seg=26, anillos=8)
    elipsoide('fondo', (0, .16, 0), (2.85, .06, .72), raiz, os_, seg=24, anillos=6)
    oval = [(math.copysign(abs(math.cos(a)) ** .62, math.cos(a)) * 3.0, math.copysign(abs(math.sin(a)) ** .85, math.sin(a)) * .92) for a in (2 * math.pi * i / 40 + 1.2 for i in range(41))]
    muro(raiz, K, oval, 'arg', 3)
    for x, z, ry, pose in ((-1.75, .02, math.pi + .12, 'recarga'), (.15, -.12, math.pi - .05, 'apunta'), (1.85, .06, math.pi + .05, 'apunta')): tripulante(raiz, K, x, z, ry, pose, 'arg', y=-.30)
    bloque('cajon', raiz, K['mat_cel']('cajon_arg', '#6a6142'), (-3.35, .24, .72), (.58, .28, .32), bisel=.02); bloque('cajon', raiz, K['mat_cel']('cajon_arg2', '#7c7350'), (-3.30, .50, .70), (.55, .24, .30), bisel=.02)
    return raiz

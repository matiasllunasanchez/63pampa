# EL CAMPO DE LAS ISLAS, HECHO EN BLENDER (6/12/2026). El autor: "Te doy unas ideas para que empieces a modelar con
# Blender algunas cosas para agregar, sin explotar el terreno de millones de cosas: ponerlas de forma esporadica."
# La ESTANCIA (el "settlement" del camp malvinense, 1982): la casa de madera y chapa con su cerco y, a veces, el
# invernaderito de vidrio; el galpon de esquila; la turba (la pila de la casa y el banco cortado con sus conitos); el
# Land Rover y el tractor con su carro; el puesto aislado del ovejero (uno abandonado); y los corrales — de piedra
# seca (redondo o cuadrado) y el de madera de las ovejas, al lado del galpon.
#
# LO VERIFICADO (fuentes en el informe del 6/12; lo que no se pudo verificar va marcado `(SIN VERIFICAR)`):
#   - casas de madera revestidas de chapa o tablas, techo de chapa ondulada; paredes blancas y techo de color
#   - cada casa con su pila de turba al lado (a veces encajonada con tablas); la turba se cortaba en panes de ~23 cm
#     en el banco, se paraba en conitos ("rickles") a secar y se acarreaba con caballo y despues con tractor y carro
#   - los corrales de piedra: pirca seca, la mayoria REDONDOS
#   - los galpones de esquila: enormes, con los bretes de las ovejas atras/al lado
#   - el puesto ("outside house") del ovejero: de madera, revestido de chapa, techo de chapa, ventanas chicas
#
# Espacio de three (como modelos_tierra.py): y arriba, el frente hacia -z, apoyado en y = 0.
import importlib.util, math, os, random
import bpy, bmesh

AQUI = os.path.dirname(os.path.abspath(__file__))
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
M = _mod('modelos_bl_base_c', 'modelos.py')
B = _mod('modelos_bl_buques_c', 'modelos_buques.py')
TI = _mod('modelos_bl_tierra_c', 'modelos_tierra.py')
elipsoide, caja, _obj = M.elipsoide, M.caja, M._obj
columna, bloque, pieza, poste = B.columna, B.bloque, B.pieza, B.poste
vacio, rueda, hueso = TI.vacio, TI.rueda, TI.hueso

PARED, TABLA, BLANCO = '#d6d0bf', '#c4bca8', '#e2ded2'   # (6/12: blanco hueso, no blanco de juguete)
VANO = '#22272a'
CHAPA, CHAPA2, OXIDO = '#8e928c', '#777b75', '#7d5640'
TURBA, TURBA2, TURBA3 = '#3b2a1e', '#4d3726', '#2a1d15'
PASTO = '#6f7a45'

def _raiz(T, nombre):
    return vacio(T, nombre)

def _techo(raiz, mat, x0, x1, z0, z1, y, cumbre, eje='x'):
    """Techo a dos aguas con la cumbrera a lo largo de `eje`, alero incluido (el rango ya lo trae)."""
    bm = bmesh.new()
    zc = (z0 + z1) / 2; xc = (x0 + x1) / 2
    if eje == 'x':
        c = ((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1), (x0, y + cumbre, zc), (x1, y + cumbre, zc))
    else:
        c = ((x0, y, z0), (x0, y, z1), (x1, y, z1), (x1, y, z0), (xc, y + cumbre, z0), (xc, y + cumbre, z1))
    vs = [bm.verts.new(p) for p in c]
    for f in ((0, 1, 5, 4), (2, 3, 4, 5), (3, 0, 4), (1, 2, 5), (0, 3, 2, 1)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('techo'); bm.to_mesh(me); bm.free()
    return _obj('techo', me, raiz, mat)

def _hastial(raiz, mat, x0, x1, z, y, cumbre):
    """El triangulo de pared bajo el techo, en el frente z (cumbrera a lo largo de z)."""
    bm = bmesh.new()
    vs = [bm.verts.new(p) for p in ((x0, y, z), (x1, y, z), ((x0 + x1) / 2, y + cumbre, z))]
    bm.faces.new(vs)
    me = bpy.data.meshes.new('hastial'); bm.to_mesh(me); bm.free()
    return _obj('hastial', me, raiz, mat)

def _ventana(raiz, K, x, y, z, w, h, eje='z', marco=BLANCO):
    m, v = K['mat_cel']('marco_c', marco), K['mat_cel']('vano_c', VANO)
    if eje == 'z':
        pieza('marco', raiz, m, (w + 0.12, h + 0.12, 0.03), (x, y, z - 0.01))
        pieza('vidrio', raiz, v, (w, h, 0.03), (x, y, z - 0.02))
    else:
        s = 1 if x > 0 else -1
        pieza('marco', raiz, m, (0.03, h + 0.12, w + 0.12), (x + s * 0.01, y, z))
        pieza('vidrio', raiz, v, (0.03, h, w), (x + s * 0.02, y, z))

# ============================ LA CASA DE MADERA Y CHAPA ============================
# (6/12, el autor, de la primera tanda: "Literal son iguales con diferentes colores. Para hacer diferentes HACE diferentes,
# y no exageres con los colores que no son reales"). SEIS CASAS QUE SE DISTINGUEN POR LA FORMA, no por el color:
#   baja      una planta, techo a dos aguas, el cerco de estacas con su jardin
#   altillo   planta y media: mas alta, techo mas parado con dos buhardillas al frente y el tanque de agua en su torre
#   ele       en L: el cuerpo y un ala que avanza hacia el frente con su propio hastial; alambrado y pila de turba
#   galeria   con la galeria (media agua sobre postes) a lo largo del frente y el invernaderito arrimado
#   agregado  con un agregado a media agua al costado (otra chapa, mas vieja) y el tanque de la lluvia
#   chica     la casita: chimenea de piedra afuera, en la punta; puerta corrida; la turba contra la pared
# LOS COLORES, APAGADOS: chapa ondulada comun — gris galvanizado, gris oscuro, galvanizado viejo, un rojo oxido — y paredes
# blancas.
#   VERIFICADO (informe del 6/12): casas de madera revestidas de tablas o chapa, techo de chapa ondulada, paredes claras
#   y techo de color; la pila de turba al lado de cada casa.
#   SIN VERIFICAR (modelado igual, como variedad plausible): las buhardillas, la galeria, el agregado a media agua, la
#   chimenea de piedra exterior, los tanques de agua, el cerco de estacas, el invernaderito, los tonos exactos.
# (…y despues: "quiza podemos usar mamposteria blanca tal como esta ahora pero techo normal"): las paredes blancas quedan
# (se leen sobre el pasto); los techos, chapa comun — gris galvanizado, gris oscuro, el galvanizado viejo y UN rojo oxido
TECHOS = {'oxido': '#74493b', 'oscuro': '#5b5d5b', 'galva': '#8a8e89', 'galva_viejo': '#76736b'}
PUERTAS = {'oxido': '#5b4436', 'oscuro': '#4c574b', 'galva': '#56514a', 'galva_viejo': '#5b4436'}

def _tablas(raiz, K, W, D, H, x0=0.0, z0=0.0):
    """El revestimiento de tablas: listones horizontales en el frente y los dos costados."""
    liston = K['mat_cel']('tabla_c', TABLA)
    for k in range(1, int(H / 0.27) + 1):
        y = H * k / (int(H / 0.27) + 1)
        pieza('tabla', raiz, liston, (W + 0.02, 0.02, 0.02), (x0, y, z0 - D / 2 - 0.005))
        for sg in (-1, 1): pieza('tabla', raiz, liston, (0.02, 0.02, D + 0.02), (x0 + sg * (W / 2 + 0.005), y, z0))

def _media_agua(raiz, mat, x0, x1, z0, z1, h0, h1, eje='z'):
    """Techo de UNA agua: alto `h1` contra la pared y bajo `h0` afuera. eje 'z': baja hacia -z (el frente); 'x': hacia +x."""
    bm = bmesh.new(); e = 0.04
    if eje == 'z':
        c = ((x0, h0, z0), (x1, h0, z0), (x1, h1, z1), (x0, h1, z1), (x0, h0 - e, z0), (x1, h0 - e, z0), (x1, h1 - e, z1), (x0, h1 - e, z1))
    else:
        c = ((x1, h0, z0), (x1, h0, z1), (x0, h1, z1), (x0, h1, z0), (x1, h0 - e, z0), (x1, h0 - e, z1), (x0, h1 - e, z1), (x0, h1 - e, z0))
    vs = [bm.verts.new(p) for p in c]
    for f in ((0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('media_agua'); bm.to_mesh(me); bm.free()
    return _obj('media_agua', me, raiz, mat)

def _chimenea(raiz, K, x, y, z, alto=0.85, piedra=False):
    col = '#7d766a' if piedra else '#8c8273'
    bloque('chimenea', raiz, K['mat_cel']('chimenea_' + ('p' if piedra else 'l'), col), (x, y, z), (0.34, alto, 0.34), bisel=0.02)
    pieza('sombrero', raiz, K['mat_cel']('sombrero_c', '#4a4540'), (0.42, 0.06, 0.42), (x, y + alto / 2 + 0.03, z))

def _puerta(raiz, K, x, z, color, alto=1.04):
    pieza('marco_puerta', raiz, K['mat_cel']('marco_c', BLANCO), (0.72, alto + 0.1, 0.03), (x, (alto + 0.1) / 2, z - 0.01))
    pieza('puerta', raiz, K['mat_cel']('puerta_' + color, color), (0.58, alto, 0.03), (x, alto / 2, z - 0.02))

def _zocalo(raiz, K, W, D, x0=0.0, z0=0.0):
    pieza('zocalo', raiz, K['mat_cel']('zocalo_c', '#79756b'), (W + 0.06, 0.14, D + 0.06), (x0, 0.07, z0))

def _cerco_estacas(raiz, K, W, D, hueco):
    m = K['mat_cel']('cerco_c', BLANCO)
    zf, xa = -D / 2 - 1.25, W / 2 + 0.55
    for x in [v / 10 for v in range(int(-xa * 10), int(xa * 10) + 1, 3)]:
        if abs(x - hueco) < 0.35: continue
        pieza('estaca', raiz, m, (0.05, 0.5, 0.04), (x, 0.25, zf))
    for xa0, xa1 in ((-xa, hueco - 0.35), (hueco + 0.35, xa)):
        for y in (0.15, 0.38):
            pieza('travesano', raiz, m, (xa1 - xa0, 0.04, 0.03), ((xa0 + xa1) / 2, y, zf + 0.03))
    for sg in (-1, 1):
        for zz in [zf + 0.3 * i for i in range(1, 5)]:
            pieza('estaca', raiz, m, (0.04, 0.5, 0.05), (sg * xa, 0.25, zz))
        for y in (0.15, 0.38):
            pieza('travesano', raiz, m, (0.03, 0.04, -D / 2 - zf), (sg * xa, y, (zf - D / 2) / 2))
    pieza('jardin', raiz, K['mat_cel']('jardin_c', '#6a7646'), (2 * xa, 0.02, -D / 2 - zf), (0, 0.01, (zf - D / 2) / 2))

def _alambrado(raiz, K, x0, x1, z, postes=5):
    """Postes de madera gris y dos hilos: el cerco de alambre del camp."""
    pm, hm = K['mat_cel']('poste_alamb', '#6e6558'), K['mat_cel']('hilo_alamb', '#5c5f5c')
    for i in range(postes):
        x = x0 + (x1 - x0) * i / (postes - 1)
        pieza('poste', raiz, pm, (0.07, 0.75, 0.07), (x, 0.375, z))
    for y in (0.35, 0.62):
        pieza('hilo', raiz, hm, (abs(x1 - x0), 0.015, 0.015), ((x0 + x1) / 2, y, z))

def _pila_turba(raiz, K, x, z, w=1.1, d=0.7, capas=4):
    """La turba de la casa: panes oscuros apilados en hiladas, un poco desparejos."""
    cols = [K['mat_cel']('turba_c%d' % i, c) for i, c in enumerate((TURBA, TURBA2, TURBA3))]
    rnd = random.Random(int(x * 10 + z * 7))
    for f in range(capas):
        n = 5 - f // 2
        for i in range(n):
            xx = x - w / 2 + w * (i + 0.5) / n + rnd.uniform(-0.03, 0.03)
            for zz in (z - d / 4, z + d / 4):
                pieza('pan', raiz, cols[rnd.randrange(3)], (w / n * 0.92, 0.2, d / 2 * 0.9), (xx, 0.1 + f * 0.2, zz), giro=(0, rnd.uniform(-0.15, 0.15), 0))

def _tanque(raiz, K, x, z, y0=0.0, r=0.45, alto=0.9, torre=False):
    """El tanque de agua de chapa (cilindro) — en su torre de madera, o en el piso junto a la pared."""
    if torre:
        m = K['mat_cel']('torre_t', '#6e6558')
        for dx in (-0.35, 0.35):
            for dz in (-0.35, 0.35):
                pieza('pata', raiz, m, (0.08, y0, 0.08), (x + dx, y0 / 2, z + dz))
        pieza('tarima', raiz, m, (0.9, 0.08, 0.9), (x, y0, z))
    poste('tanque', raiz, K['mat_cel']('tanque_c', '#7f837e'), x, y0 + 0.04, y0 + 0.04 + alto, z, r, r, seg=12)
    poste('tapa', raiz, K['mat_cel']('tapa_t', '#6d706b'), x, y0 + 0.04 + alto, y0 + 0.14 + alto, z, r, r * 0.3, seg=12)

def _invernadero(raiz, K, xp, d=1.9, h0=1.15, h1=1.65):
    """El invernaderito a media agua contra la pared de la izquierda (x = xp): vidrio claro y la carpinteria blanca."""
    m = K['mat_cel']('cerco_c', BLANCO)
    x0, x1 = xp - 1.15, xp
    vid = K['mat_cel']('vidrio_inv', '#b3c4c2')
    bm = bmesh.new()
    c = ((x0, 0, -d / 2), (x1, 0, -d / 2), (x1, h1, -d / 2), (x0, h0, -d / 2),
         (x0, 0, d / 2), (x1, 0, d / 2), (x1, h1, d / 2), (x0, h0, d / 2))
    vs = [bm.verts.new(p) for p in c]
    for f in ((0, 1, 2, 3), (4, 7, 6, 5), (0, 3, 7, 4), (3, 2, 6, 7), (0, 4, 5, 1)):
        bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new('invernadero'); bm.to_mesh(me); bm.free()
    _obj('invernadero', me, raiz, vid)
    for zz in (-d / 2, -d / 4, 0, d / 4, d / 2):
        pieza('parante', raiz, m, (0.04, h0, 0.04), (x0 - 0.01, h0 / 2, zz))
        hueso('cabio', raiz, m, (x0 - 0.01, h0, zz), (x1, h1, zz), 0.02, 0.02, seg=4)
    for xx in (x0 + 0.38, x0 + 0.76):
        hh = h0 + (h1 - h0) * (xx - x0) / (x1 - x0)
        pieza('parante', raiz, m, (0.04, hh, 0.04), (xx, hh / 2, -d / 2 - 0.01))
    pieza('solera', raiz, m, (x1 - x0, 0.05, 0.04), ((x0 + x1) / 2, 0.55, -d / 2 - 0.015))
    for zz in (-0.5, 0.2):
        elipsoide('planta', (x0 + 0.5, 0.55, zz), (0.3, 0.2, 0.3), raiz, K['mat_cel']('planta_c', '#56703c'), seg=8, anillos=5)

def _cuerpo(raiz, K, W, D, H, cumbre, techo, x0=0.0, z0=0.0, eje='x', alero=0.25):
    """Paredes de tablas, zocalo y techo a dos aguas (cumbrera a lo largo de `eje`); los hastiales si la cumbrera va en z."""
    pared = K['mat_cel']('pared_c', PARED)
    bloque('cuerpo', raiz, pared, (x0, H / 2, z0), (W, H, D), bisel=0.03)
    _tablas(raiz, K, W, D, H, x0, z0)
    _zocalo(raiz, K, W, D, x0, z0)
    tm = K['mat_cel']('techo_' + techo, TECHOS[techo])
    _techo(raiz, tm, x0 - W / 2 - alero, x0 + W / 2 + alero, z0 - D / 2 - alero, z0 + D / 2 + alero, H - 0.04, cumbre, eje=eje)
    if eje == 'z':
        for zz in (z0 - D / 2, z0 + D / 2): _hastial(raiz, pared, x0 - W / 2, x0 + W / 2, zz, H - 0.05, cumbre - 0.06)
    else:
        for sg in (-1, 1):
            bm = bmesh.new()
            vs = [bm.verts.new(q) for q in ((x0 + sg * W / 2, H - 0.05, z0 - D / 2), (x0 + sg * W / 2, H - 0.05, z0 + D / 2), (x0 + sg * W / 2, H + cumbre - 0.1, z0))]
            bm.faces.new(vs); me = bpy.data.meshes.new('hastial'); bm.to_mesh(me); bm.free()
            _obj('hastial', me, raiz, pared)
    return tm

def _buhardilla(raiz, K, x, H, D, cumbre, techo):
    """La buhardilla en el faldon del frente: la cajita con su ventana y su techito a dos aguas."""
    pared = K['mat_cel']('pared_c', PARED)
    zf = -D / 2 + 0.55                                  # donde nace, sobre el faldon
    y0 = H + cumbre * (1 - 2 * abs(zf) / (D + 0.5)) * 0.35
    bloque('buhardilla', raiz, pared, (x, y0 + 0.35, zf - 0.15), (0.7, 0.7, 0.75), bisel=0.02)
    _ventana(raiz, K, x, y0 + 0.38, zf - 0.53, 0.36, 0.4)
    _techo(raiz, K['mat_cel']('techo_' + techo, TECHOS[techo]), x - 0.45, x + 0.45, zf - 0.58, zf + 0.25, y0 + 0.68, 0.32, eje='z')

def casa(T, K, tipo='baja'):
    raiz = _raiz(T, 'Casa')
    if tipo == 'baja':
        W, D, H, C, t = 3.4, 2.6, 2.1, 0.95, 'oxido'
        _cuerpo(raiz, K, W, D, H, C, t)
        _chimenea(raiz, K, 0.95, H + C * 0.85, 0.35)
        _puerta(raiz, K, -0.2, -D / 2, PUERTAS[t])
        for x in (-1.15, 0.85): _ventana(raiz, K, x, 1.25, -D / 2, 0.5, 0.62)
        _ventana(raiz, K, W / 2, 1.25, 0.0, 0.5, 0.62, eje='x')
        _cerco_estacas(raiz, K, W, D, -0.2)
    elif tipo == 'altillo':
        W, D, H, C, t = 3.2, 3.0, 2.9, 1.55, 'oscuro'
        _cuerpo(raiz, K, W, D, H, C, t)
        _chimenea(raiz, K, 0.0, H + C * 0.95, 0.0, alto=0.9)
        _puerta(raiz, K, 0.0, -D / 2, PUERTAS[t])
        for x in (-1.0, 1.0): _ventana(raiz, K, x, 1.2, -D / 2, 0.5, 0.66)
        for x in (-0.85, 0.85): _buhardilla(raiz, K, x, H, D, C, t)
        _ventana(raiz, K, W / 2, 1.2, 0.4, 0.5, 0.66, eje='x')
        _tanque(raiz, K, W / 2 + 0.9, 0.6, y0=1.4, torre=True)
    elif tipo == 'ele':
        W, D, H, C, t = 3.6, 2.4, 2.1, 0.9, 'galva'
        _cuerpo(raiz, K, W, D, H, C, t)
        # EL ALA que avanza hacia el frente, a la derecha, con su hastial mirando a la camara
        aw, ad = 1.7, 1.7
        _cuerpo(raiz, K, aw, ad, H, 0.8, t, x0=W / 2 - aw / 2, z0=-D / 2 - ad / 2 + 0.1, eje='z', alero=0.18)
        _ventana(raiz, K, W / 2 - aw / 2, 1.25, -D / 2 - ad + 0.1, 0.55, 0.66)
        _puerta(raiz, K, -0.2, -D / 2, PUERTAS[t])
        _ventana(raiz, K, -1.2, 1.25, -D / 2, 0.5, 0.62)
        _chimenea(raiz, K, -1.1, H + C * 0.8, 0.25)
        _pila_turba(raiz, K, -W / 2 - 0.85, -0.2)
        _alambrado(raiz, K, -W / 2 - 0.3, W / 2 + 0.3, -D / 2 - ad - 0.9, postes=6)
    elif tipo == 'galeria':
        W, D, H, C, t = 3.6, 2.6, 2.1, 0.95, 'galva_viejo'
        _cuerpo(raiz, K, W, D, H, C, t)
        # LA GALERIA: media agua de la misma chapa sobre cuatro postes, con su piso de tablas
        g = 1.25
        _media_agua(raiz, K['mat_cel']('techo_' + t, TECHOS[t]), -W / 2 - 0.1, W / 2 + 0.1, -D / 2 - g, -D / 2, 1.85, H - 0.15)
        pm = K['mat_cel']('marco_c', BLANCO)
        for x in (-W / 2, -W / 6, W / 6, W / 2):
            pieza('poste_gal', raiz, pm, (0.09, 1.85, 0.09), (x, 0.925, -D / 2 - g + 0.1))
        pieza('piso_gal', raiz, K['mat_cel']('piso_gal', '#8d8170'), (W + 0.2, 0.1, g), (0, 0.05, -D / 2 - g / 2))
        _puerta(raiz, K, 0.3, -D / 2, PUERTAS[t])
        for x in (-1.2, 1.3): _ventana(raiz, K, x, 1.2, -D / 2, 0.5, 0.62)
        _chimenea(raiz, K, -0.9, H + C * 0.85, 0.35)
        _invernadero(raiz, K, -W / 2)
    elif tipo == 'agregado':
        W, D, H, C, t = 3.0, 2.5, 2.1, 0.95, 'oscuro'
        _cuerpo(raiz, K, W, D, H, C, t)
        # EL AGREGADO a media agua al costado derecho: mas bajo, de chapa vieja, con su puerta y el caño de la estufa
        aw = 1.4
        pared = K['mat_cel']('pared_c', PARED)
        bloque('agregado', raiz, pared, (W / 2 + aw / 2, 0.85, 0.1), (aw, 1.7, D - 0.3), bisel=0.02)
        _tablas(raiz, K, aw, D - 0.3, 1.7, W / 2 + aw / 2, 0.1)
        _media_agua(raiz, K['mat_cel']('techo_galva_viejo', TECHOS['galva_viejo']), W / 2 - 0.05, W / 2 + aw + 0.2, -D / 2 - 0.05, D / 2 + 0.2, 1.65, 2.05, eje='x')
        pieza('puerta_ag', raiz, K['mat_cel']('puerta_galva', PUERTAS['galva']), (0.5, 0.95, 0.03), (W / 2 + aw / 2, 0.48, -D / 2 + 0.13))
        poste('cano', raiz, K['mat_cel']('cano_c', '#3f3c38'), W / 2 + aw * 0.7, 1.9, 2.6, 0.5, 0.06, 0.06, seg=6)
        _puerta(raiz, K, -0.6, -D / 2, PUERTAS[t])
        _ventana(raiz, K, 0.7, 1.25, -D / 2, 0.55, 0.62)
        _chimenea(raiz, K, -0.9, H + C * 0.85, 0.3)
        _tanque(raiz, K, -W / 2 - 0.6, -0.3, r=0.42, alto=1.0)
    else:   # 'chica'
        W, D, H, C, t = 2.8, 2.3, 1.9, 0.85, 'galva'
        _cuerpo(raiz, K, W, D, H, C, t)
        # la CHIMENEA DE PIEDRA por afuera, contra la punta de la izquierda
        piedra = K['mat_cel']('chimenea_p', '#7d766a')
        bloque('chimenea_ext', raiz, piedra, (-W / 2 - 0.22, (H + C + 0.5) / 2, 0.0), (0.44, H + C + 0.5, 0.6), bisel=0.03)
        pieza('sombrero', raiz, K['mat_cel']('sombrero_c', '#4a4540'), (0.5, 0.06, 0.66), (-W / 2 - 0.22, H + C + 0.53, 0.0))
        _puerta(raiz, K, 0.75, -D / 2, PUERTAS[t], alto=1.0)
        _ventana(raiz, K, -0.5, 1.15, -D / 2, 0.55, 0.6)
        _pila_turba(raiz, K, W / 2 + 0.6, -0.1, w=0.9, d=0.8, capas=5)
        _alambrado(raiz, K, -W / 2 - 0.6, W / 2 + 1.2, -D / 2 - 1.1, postes=5)
    return raiz

# ============================ EL GALPON DE ESQUILA ============================
# Largo y grande, de chapa galvanizada sin pintar (SIN VERIFICAR el color: lo pidio el autor), con chorreaduras de
# oxido, el porton corredizo y la fila de ventanitas altas; de costado a la camara (el largo es lo que se lee).
def galpon(T, K):
    raiz = _raiz(T, 'Galpon')
    L, D, H, CUMBRE = 9.0, 4.2, 2.6, 1.35
    pared = K['mat_cel']('chapa_g', CHAPA)
    bloque('cuerpo', raiz, pared, (0, H / 2, 0), (L, H, D), bisel=0.02)
    # la ONDA vertical de la chapa: varillas apenas mas oscuras en los dos frentes visibles
    onda = K['mat_cel']('onda_g', CHAPA2)
    for i in range(37):
        x = -L / 2 + 0.12 + (L - 0.24) * i / 36
        pieza('onda', raiz, onda, (0.06, H - 0.05, 0.02), (x, H / 2, -D / 2 - 0.01))
    for sg in (-1, 1):
        for i in range(15):
            z = -D / 2 + 0.12 + (D - 0.24) * i / 14
            pieza('onda', raiz, onda, (0.02, H - 0.05, 0.06), (sg * (L / 2 + 0.01), H / 2, z))
    techo = K['mat_cel']('techo_g', '#83877f')
    _techo(raiz, techo, -L / 2 - 0.25, L / 2 + 0.25, -D / 2 - 0.3, D / 2 + 0.3, H - 0.04, CUMBRE)
    for sg in (-1, 1):                                         # los hastiales de las puntas
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in ((sg * L / 2, H - 0.05, -D / 2), (sg * L / 2, H - 0.05, D / 2), (sg * L / 2, H + CUMBRE - 0.1, 0))]
        bm.faces.new(vs); me = bpy.data.meshes.new('hastial'); bm.to_mesh(me); bm.free()
        _obj('hastial', me, raiz, pared)
    # el OXIDO: chorreaduras bajo el alero
    ox = K['mat_cel']('oxido_g', OXIDO)
    rnd = random.Random(7)
    for i in range(5):
        x = -L / 2 + 0.5 + rnd.random() * (L - 1)
        pieza('chorreadura', raiz, ox, (0.18 + rnd.random() * 0.25, 0.5 + rnd.random() * 0.7, 0.02), (x, H - 0.45, -D / 2 - 0.02))
    # el PORTON corredizo con su riel, y la puerta chica
    oscuro = K['mat_cel']('vano_g', VANO)
    pieza('porton', raiz, oscuro, (1.8, 2.0, 0.03), (-1.6, 1.0, -D / 2 - 0.02))
    pieza('hoja', raiz, K['mat_cel']('hoja_g', '#9a9e97'), (1.0, 2.0, 0.04), (-0.25, 1.0, -D / 2 - 0.04))
    pieza('riel', raiz, K['mat_cel']('riel_g', '#3e403c'), (3.2, 0.06, 0.05), (-1.0, 2.08, -D / 2 - 0.05))
    pieza('puerta', raiz, oscuro, (0.7, 1.4, 0.03), (2.6, 0.7, -D / 2 - 0.02))
    for x in (-3.6, -2.9, 0.9, 1.6, 3.3, 4.0):
        _ventana(raiz, K, x, 2.05, -D / 2 - 0.01, 0.4, 0.3, marco='#c9c6bb')
    pieza('zocalo', raiz, K['mat_cel']('zocalo_g', '#6f6b60'), (L + 0.06, 0.18, D + 0.06), (0, 0.09, 0))
    return raiz

# ============================ LA TURBA ============================
# `pila`: la pila de la casa — panes de turba apilados en hileras, el lomo a dos aguas para que escurra, con un
# cajon de tablas en una punta (las pilas a veces iban encajonadas). `banco`: el banco cortado en el pasto — la
# cara oscura del corte, los panes recien sacados arriba y tres conitos ("rickles") secandose.
def turba(T, K, que='pila'):
    raiz = _raiz(T, 'Turba')
    ms = [K['mat_cel']('turba%d' % i, c) for i, c in enumerate((TURBA, TURBA2, '#33251b'))]
    rnd = random.Random(3 if que == 'pila' else 5)
    P = 0.23                                                    # el pan: 9 pulgadas
    if que == 'pila':
        L, filas = 2.6, 6
        for f in range(filas):
            ancho = 1.3 - f * 0.2
            n_z = max(1, int(round(ancho / P)))
            for i in range(int(L / (P * 1.05))):
                for j in range(n_z):
                    x = -L / 2 + (i + 0.5) * P * 1.05 + (f % 2) * P * 0.5
                    if x > L / 2: continue
                    z = -ancho / 2 + (j + 0.5) * ancho / n_z
                    b = pieza('pan', raiz, ms[(i + j + f) % 3], (P * 0.96, P * 0.6, P * 0.96),
                              (x, P * 0.3 + f * P * 0.6, z), (0, rnd.uniform(-0.15, 0.15), rnd.uniform(-0.06, 0.06)))
        tabla = K['mat_cel']('tabla_t', '#7a6648')
        for y in (0.12, 0.4, 0.68):
            pieza('tabla', raiz, tabla, (0.04, 0.22, 1.4), (L / 2 + 0.2, y, 0))
        for zz in (-0.7, 0.7):
            pieza('poste', raiz, tabla, (0.07, 0.85, 0.07), (L / 2 + 0.22, 0.42, zz))
        return raiz
    # EL BANCO: la cara del corte de frente a la camara, escalon de ~0,5 sobre el piso cortado
    pasto = K['mat_cel']('pasto_t', PASTO)
    pieza('loma', raiz, pasto, (4.2, 0.5, 1.6), (0, 0.25, 0.9))
    pieza('cara', raiz, K['mat_cel']('cara_t', TURBA3), (4.2, 0.5, 0.02), (0, 0.25, 0.09))
    pieza('piso', raiz, K['mat_cel']('piso_t', '#3e3022'), (4.2, 0.03, 1.1), (0, 0.015, -0.45))
    # los cortes de la pala en la cara, de a pan
    for i in range(17):
        pieza('corte', raiz, ms[2], (0.015, 0.5, 0.03), (-2.0 + i * 0.25, 0.25, 0.07))
    pieza('veta', raiz, ms[1], (4.2, 0.03, 0.03), (0, 0.27, 0.07))
    # los panes tirados arriba del banco a orear
    for i in range(12):
        pieza('pan', raiz, ms[i % 3], (P, P * 0.55, P), (-1.8 + rnd.random() * 3.0, 0.5 + P * 0.27, 0.4 + rnd.random() * 0.5),
              (0, rnd.uniform(0, 3), 0))
    # los RICKLES: conitos de panes parados
    for cx, cz in ((1.55, 0.5), (1.95, 1.2), (-2.4, 1.3)):
        y0 = 0.5
        for f, (r, n) in enumerate(((0.28, 6), (0.18, 4), (0.0, 1))):
            for i in range(n):
                a = 2 * math.pi * i / n + f * 0.4
                pieza('pan', raiz, ms[(i + f) % 3], (P * 0.6, P * 1.1, P * 0.9),
                      (cx + math.cos(a) * r, y0 + P * 0.55 + f * P * 0.8, cz + math.sin(a) * r), (0.35 * math.sin(a) if r else 0, -a, 0.35 * math.cos(a) if r else 0))
    return raiz

# ============================ EL LAND ROVER ============================
# Un Series de distancia corta (88"), como los del camp: trompa chata con la parrilla entre los guardabarros, capot
# plano, parabrisas recto, la capota de lona y la rueda de auxilio en el capot. Colores apagados y BARRO abajo.
LR = {'oliva': '#5d6446', 'azul': '#55697d', 'crema': '#cfc6a4'}
def landrover(T, K, color='oliva'):
    raiz = _raiz(T, 'LandRover')
    c = K['mat_cel']('lr_' + color, LR[color])
    barro = K['mat_cel']('barro_lr', '#57483a')
    negro = K['mat_cel']('negro_lr', '#1d1f1c')
    L, Wd = 3.6, 1.6                                            # el largo va a lo largo de x: de costado
    # la CAJA de atras y la cabina, el capot mas bajo adelante (adelante = -x)
    bloque('caja', raiz, c, (0.55, 0.95, 0), (2.4, 0.8, Wd), bisel=0.03)
    bloque('capot', raiz, c, (-1.15, 0.92, 0), (1.25, 0.6, Wd * 0.62), bisel=0.03)
    for sg in (-1, 1):                                          # los guardabarros planos de adelante
        bloque('guardabarro', raiz, c, (-1.15, 0.9, sg * Wd * 0.4), (1.25, 0.12, Wd * 0.22), bisel=0.02)
        pieza('panel', raiz, c, (1.25, 0.4, 0.04), (-1.15, 0.65, sg * Wd * 0.5))
    pieza('parrilla', raiz, K['mat_cel']('parrilla_lr', '#3b3f3a'), (0.04, 0.45, Wd * 0.5), (-1.79, 0.85, 0))
    for sg in (-1, 1):
        elipsoide('faro', (-1.8, 0.95, sg * Wd * 0.38), (0.03, 0.09, 0.09), raiz, K['mat_cel']('faro_lr', '#d9d6c4'), seg=8, anillos=5)
    pieza('paragolpe', raiz, negro, (0.12, 0.14, Wd + 0.1), (-1.85, 0.5, 0))
    # el PARABRISAS recto y la CAPOTA de lona (un tono mas claro)
    pieza('marco_pb', raiz, c, (0.06, 0.55, Wd), (-0.5, 1.6, 0), (0, 0, 0.12))
    pieza('vidrio_pb', raiz, K['mat_cel']('vidrio_lr', '#6f8186'), (0.07, 0.42, Wd * 0.88), (-0.51, 1.6, 0), (0, 0, 0.12))
    lona = K['mat_cel']('lona_lr', '#8a8468' if color != 'crema' else '#e7e1cb')
    bloque('capota', raiz, lona, (0.6, 1.62, 0), (2.25, 0.62, Wd * 0.98), bisel=0.06)
    pieza('ventanilla', raiz, K['mat_cel']('vidrio_lr', '#6f8186'), (0.6, 0.3, 0.03), (-0.1, 1.62, -Wd * 0.5))
    # la RUEDA DE AUXILIO en el capot
    columna('auxilio', raiz, negro, -1.15, 0, [(1.22, 0.3, 0.3), (1.34, 0.3, 0.3)], expo=2.0)
    # las RUEDAS (de costado: cubiertas de cara a la camara) y el BARRO de la panza para abajo
    for x in (-1.15, 1.05):
        for sg in (-1, 1):
            e = vacio(raiz, 'eje', (x, 0, sg * Wd * 0.45), (0, math.pi / 2, 0))
            rueda(e, K, 0.0, 0.4, 0, 0.4, 0.28)
    pieza('barro', raiz, barro, (3.3, 0.22, Wd + 0.04), (-0.25, 0.62, 0))
    for x in (-1.15, 1.05):
        pieza('salpicado', raiz, barro, (0.9, 0.12, Wd * 0.8), (x, 0.85, 0))
    return raiz

# ============================ EL TRACTOR CON SU CARRO ============================
# Un tractor chico de los 60-70 (las ruedas grandes atras, las chicas adelante, el capot angosto, el escape
# parado, el asiento de chapa) tirando un carro de dos ruedas cargado de turba. El rojo: SIN VERIFICAR (no hay
# fuente de que marca o color se usaba en las islas; se eligio por legible).
def tractor(T, K):
    raiz = _raiz(T, 'Tractor')
    rojo = K['mat_cel']('rojo_tr', '#a63b2b')
    gris = K['mat_cel']('gris_tr', '#8b8d86')
    negro = K['mat_cel']('negro_tr', '#1d1f1c')
    # el TRACTOR a la izquierda (adelante = -x)
    bloque('capot', raiz, rojo, (-2.2, 1.05, 0), (1.5, 0.6, 0.55), bisel=0.05)
    pieza('parrilla', raiz, K['mat_cel']('parrilla_tr', '#3b3f3a'), (0.04, 0.5, 0.45), (-2.96, 1.05, 0))
    bloque('motor', raiz, gris, (-2.1, 0.62, 0), (1.3, 0.4, 0.45), bisel=0.03)
    bloque('diferencial', raiz, gris, (-1.15, 0.85, 0), (0.7, 0.7, 0.7), bisel=0.04)
    for sg in (-1, 1):
        bloque('guardabarro', raiz, rojo, (-1.05, 1.42, sg * 0.62), (1.1, 0.08, 0.42), bisel=0.02)
    pieza('asiento', raiz, negro, (0.4, 0.08, 0.4), (-0.95, 1.4, 0))
    pieza('respaldo', raiz, negro, (0.06, 0.35, 0.4), (-0.72, 1.56, 0))
    poste('volante_col', raiz, negro, -1.45, 1.3, 1.75, 0, 0.03, 0.03, seg=5)
    pieza('volante', raiz, negro, (0.3, 0.03, 0.3), (-1.45, 1.76, 0), (0, 0, 0.3))
    poste('escape', raiz, negro, -2.5, 1.3, 2.1, 0.15, 0.04, 0.04, seg=6)
    for sg in (-1, 1):
        e = vacio(raiz, 'trasera', (-1.05, 0, sg * 0.75), (0, math.pi / 2, 0))
        rueda(e, K, 0.0, 0.68, 0, 0.68, 0.38)
        e = vacio(raiz, 'delantera', (-2.6, 0, sg * 0.5), (0, math.pi / 2, 0))
        rueda(e, K, 0.0, 0.36, 0, 0.36, 0.2)
    # la LANZA y el CARRO de dos ruedas, de tablas grises, con la carga de turba asomando
    pieza('lanza', raiz, negro, (0.9, 0.06, 0.06), (-0.2, 0.62, 0))
    tabla = K['mat_cel']('tabla_tr', '#7d7462')
    bloque('piso_carro', raiz, tabla, (1.25, 0.72, 0), (2.0, 0.1, 1.5), bisel=0.02)
    for sg in (-1, 1):
        pieza('baranda', raiz, tabla, (2.0, 0.45, 0.05), (1.25, 1.0, sg * 0.74))
    for x in (0.27, 2.23):
        pieza('baranda', raiz, tabla, (0.05, 0.45, 1.5), (x, 1.0, 0))
    ms = [K['mat_cel']('turba_tr%d' % i, c) for i, c in enumerate((TURBA, TURBA2))]
    rnd = random.Random(11)
    for i in range(18):
        pieza('pan', raiz, ms[i % 2], (0.22, 0.14, 0.22), (0.5 + rnd.random() * 1.5, 1.2 + rnd.random() * 0.15, -0.55 + rnd.random() * 1.1),
              (0, rnd.uniform(0, 3), 0))
    for sg in (-1, 1):
        e = vacio(raiz, 'rueda_carro', (1.25, 0, sg * 0.88), (0, math.pi / 2, 0))
        rueda(e, K, 0.0, 0.42, 0, 0.42, 0.22)
    return raiz

# ============================ EL PUESTO AISLADO ============================
# La casita del ovejero lejos del settlement: de madera revestida de chapa, techo de chapa, una puerta, una ventana
# chica y el caño de la estufa. `aband=1`: abandonada — la chapa del techo arrancada a pedazos (se ve el cabio y el
# oscuro de adentro), sin puerta, la ventana rota, todo comido de oxido.
def puesto_campo(T, K, aband='0'):
    raiz = _raiz(T, 'Puesto aislado')
    W, D, H, CUMBRE = 2.4, 1.9, 1.85, 0.7
    ab = aband == '1'
    pared = K['mat_cel']('pared_p' + aband, '#8f6a52' if ab else '#a9a493')
    bloque('cuerpo', raiz, pared, (0, H / 2, 0), (W, H, D), bisel=0.02)
    onda = K['mat_cel']('onda_p' + aband, '#7a5643' if ab else '#949080')
    for i in range(13):
        x = -W / 2 + 0.1 + (W - 0.2) * i / 12
        pieza('onda', raiz, onda, (0.05, H - 0.04, 0.02), (x, H / 2, -D / 2 - 0.01))
    for i in range(10):
        z = -D / 2 + 0.1 + (D - 0.2) * i / 9
        pieza('onda', raiz, onda, (0.02, H - 0.04, 0.05), (W / 2 + 0.01, H / 2, z))
    oscuro = K['mat_cel']('vano_p', VANO)
    techo_c = '#6e4a38' if ab else '#a33a2c'
    techo = K['mat_cel']('techo_p' + aband, techo_c)
    if not ab:
        _techo(raiz, techo, -W / 2 - 0.18, W / 2 + 0.18, -D / 2 - 0.2, D / 2 + 0.2, H - 0.03, CUMBRE)
        pieza('puerta', raiz, K['mat_cel']('puerta_p', '#5d4a38'), (0.55, 1.15, 0.03), (-0.55, 0.58, -D / 2 - 0.02))
        _ventana(raiz, K, 0.5, 1.15, -D / 2, 0.42, 0.42)
    else:
        # el techo ROTO: el agua de atras entera, la de adelante con dos chapas que quedan y el resto abierto
        _techo(raiz, K['mat_cel']('adentro_p', '#191b18'), -W / 2, W / 2, -D / 2, D / 2, H - 0.06, CUMBRE * 0.95)
        pend = math.atan2(CUMBRE, D / 2 + 0.2); largo = (D / 2 + 0.2) / math.cos(pend)
        for x, w, tuerce in ((-0.95, 0.5, 0.0), (0.55, 0.45, 0.12)):
            pieza('chapa', raiz, techo, (w, 0.03, largo), (x, H - 0.03 + CUMBRE / 2 + 0.02, -(D / 2 + 0.2) / 2), (pend, tuerce, 0))
        for x in (-0.35, 0.05, 0.95):                          # los cabios pelados
            hueso('cabio', raiz, K['mat_cel']('cabio_p', '#5b4a3a'), (x, H, -D / 2 - 0.1), (x, H + CUMBRE, 0), 0.03, 0.03, seg=4)
        pieza('vano_puerta', raiz, oscuro, (0.55, 1.15, 0.03), (-0.55, 0.58, -D / 2 - 0.02))
        pieza('marco_roto', raiz, K['mat_cel']('marco_roto', '#8a8576'), (0.48, 0.48, 0.03), (0.5, 1.15, -D / 2 - 0.01))
        pieza('vidrio_roto', raiz, oscuro, (0.38, 0.38, 0.03), (0.5, 1.15, -D / 2 - 0.02))
        pieza('astilla', raiz, K['mat_cel']('vidrio_r', '#9fb0b0'), (0.14, 0.2, 0.03), (0.38, 1.08, -D / 2 - 0.03), (0, 0, 0.5))
        # una chapa caida al pie, apoyada contra la pared
        pieza('caida', raiz, techo, (0.5, 0.03, 1.1), (W / 2 + 0.35, 0.45, -0.2), (0.0, 0.2, 1.15))
    poste('estufa', raiz, K['mat_cel']('cano_p', '#3e3a36'), -0.75, H - 0.2 + CUMBRE * 0.5, H + CUMBRE + 0.45, 0.35, 0.06, 0.06, seg=6)
    pieza('zocalo', raiz, K['mat_cel']('zocalo_p', '#6f6b60'), (W + 0.05, 0.12, D + 0.05), (0, 0.06, 0))
    return raiz

# ============================ LOS CORRALES ============================
# `redondo` / `cuadrado`: la pirca seca de piedra (verificado: la mayoria redondos; el cuadrado lo pidio el autor),
# baja, de piedras irregulares grises con una abertura. `madera`: el brete de las ovejas, de postes y tablas, el
# que va al lado del galpon de esquila.
def corral(T, K, forma='redondo'):
    raiz = _raiz(T, 'Corral')
    rnd = random.Random({'redondo': 2, 'cuadrado': 4, 'madera': 6}[forma])
    if forma == 'madera':
        poste_m, tabla = K['mat_cel']('poste_cm', '#5f4f3c'), K['mat_cel']('tabla_cm', '#8d7a5b')
        W, D = 3.6, 2.6
        lados = [((-W / 2, -D / 2), (W / 2, -D / 2)), ((W / 2, -D / 2), (W / 2, D / 2)),
                 ((W / 2, D / 2), (-W / 2, D / 2)), ((-W / 2, D / 2), (-W / 2, -D / 2))]
        for (x0, z0), (x1, z1) in lados:
            n = max(2, int(math.hypot(x1 - x0, z1 - z0) / 0.6) + 1)
            for i in range(n):
                t = i / (n - 1)
                pieza('poste', raiz, poste_m, (0.09, 0.95, 0.09), (x0 + (x1 - x0) * t, 0.47, z0 + (z1 - z0) * t))
            for y in (0.3, 0.55, 0.8):
                largo = math.hypot(x1 - x0, z1 - z0)
                pieza('tabla', raiz, tabla, (largo, 0.08, 0.03), ((x0 + x1) / 2, y, (z0 + z1) / 2), (0, -math.atan2(z1 - z0, x1 - x0), 0))
        # una division al medio y el piso pisoteado
        for y in (0.3, 0.55, 0.8):
            pieza('tabla', raiz, tabla, (0.03, 0.08, D), (0.3, y, 0))
        pieza('piso', raiz, K['mat_cel']('piso_cm', '#5d5540'), (W, 0.02, D), (0, 0.01, 0))
        return raiz
    grises = [K['mat_cel']('piedra%d' % i, c) for i, c in enumerate(('#8e8b80', '#77756c', '#a3a095', '#696760'))]
    if forma == 'redondo':
        R = 2.4
        pts = []
        for f in range(3):
            n = 30 - f * 2
            for i in range(n):
                a = 2 * math.pi * (i + 0.5 * f) / n
                if abs(math.sin(a / 2 - 0.15)) < 0.09: continue                  # la ABERTURA (hacia la camara)
                pts.append((math.sin(a) * R, f, -math.cos(a) * R, a))
    else:
        S = 2.0
        pts = []
        for f in range(3):
            for lado in range(4):
                for i in range(12 - f):
                    t = -S + 2 * S * (i + 0.5 + 0.5 * f) / 12
                    if lado == 0 and abs(t + 0.4) < 0.45: continue                  # la abertura del frente
                    x, z = [(t, -S), (S, t), (-t, S), (-S, -t)][lado]
                    pts.append((x, f, z, lado * math.pi / 2))
    for x, f, z, a in pts:
        s = 0.17 + rnd.random() * 0.08
        b = elipsoide('piedra', (0, 0, 0), (s * 1.35, s * 0.8, s), raiz, grises[rnd.randrange(4)], seg=7, anillos=4)
        b.location = (x + rnd.uniform(-0.04, 0.04), 0.12 + f * 0.22, z + rnd.uniform(-0.04, 0.04))
        b.rotation_euler = (rnd.uniform(-0.2, 0.2), -a + rnd.uniform(-0.3, 0.3), rnd.uniform(-0.2, 0.2))
    return raiz

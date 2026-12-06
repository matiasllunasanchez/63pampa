# LA COSTA DE LAS ISLAS, HECHA EN BLENDER (6/12/2026, segunda tanda del campo — modelos_campo.py es la primera). El
# autor aprobo: el MUELLE de madera de una estancia de la costa con su lancha amarrada (o un bote de goma tipo Zodiac),
# el GALPON DE CHAPA junto al muelle, los TAMBORES de 200 l (algunos bajo red de camuflaje), el TANQUE de fuel oil, un
# CASCO ENCALLADO cualquiera (velero o vapor de hierro, oxidado y medio hundido en una bahia: GENERICO, no es ningun
# naufragio real) y el FARO.
#
# LO VERIFICADO (fuentes en el informe del 6/12; lo demas va marcado `(SIN VERIFICAR)`):
#   - el FARO del cabo San Felipe (Cape Pembroke): torre de hierro pintada de NEGRO con una FAJA BLANCA ANCHA (desde
#     la reconstruccion de 1906-07; ~21 m al tope). Que la faja vaya JUSTO bajo la linterna lo dice una sola fuente, y
#     el color de la linterna no lo dice ninguna: van como estan, SIN VERIFICAR
#   - los CASCOS: Puerto Argentino era puerto de arribada de veleros averiados; los que no se podian reparar quedaban
#     como pontones/depositos y muchos siguen como cascos en la bahia (veleros de hierro del siglo XIX)
#   - los settlements de la costa tenian su muelle (el de Fox Bay, de la Falkland Islands Company)
#
# Espacio de three (como modelos_tierra.py): y arriba, el frente hacia -z, apoyado en y = 0 (el agua, en lo que flota).
import importlib.util, math, os, random
import bpy, bmesh

AQUI = os.path.dirname(os.path.abspath(__file__))
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
M = _mod('modelos_bl_base_k', 'modelos.py')
B = _mod('modelos_bl_buques_k', 'modelos_buques.py')
TI = _mod('modelos_bl_tierra_k', 'modelos_tierra.py')
C = _mod('modelos_bl_campo_k', 'modelos_campo.py')
elipsoide, loft, _obj = M.elipsoide, M.loft, M._obj
columna, bloque, pieza, poste = B.columna, B.bloque, B.pieza, B.poste
vacio, hueso = TI.vacio, TI.hueso

MADERA, MADERA2, PILOTE = '#7d6a50', '#6a5944', '#4a3f33'
OXIDO, OXIDO2, OXIDO3 = '#7a4a30', '#5e3624', '#94603e'

# ============================ EL MUELLE ============================
# De tablas sobre pilotes, a lo largo de x: la punta de TIERRA a la izquierda (-x) y la del agua a la derecha. Con el
# horno de `clipY: 0` lo de abajo del agua no se ve. Un poste de amarre y un par de cajones en la punta. Bajo: decorado.
def muelle(T, K):
    raiz = vacio(T, 'Muelle')
    L, A, Y = 9.0, 1.6, 0.9
    tabla = [K['mat_cel']('tabla_m%d' % i, c) for i, c in enumerate((MADERA, MADERA2, '#86735a'))]
    for i in range(int(L / 0.3)):
        x = -L / 2 + 0.15 + i * 0.3
        pieza('tabla', raiz, tabla[i % 3], (0.28, 0.08, A), (x, Y, 0))
    pil = K['mat_cel']('pilote', PILOTE)
    for i in range(7):
        x = -L / 2 + 0.3 + i * (L - 0.6) / 6
        for sg in (-1, 1):
            poste('pilote', raiz, pil, x, -1.0, Y + (0.35 if i == 6 else 0.0), sg * (A / 2 - 0.08), 0.09, 0.08, seg=6)
    for sg in (-1, 1):
        pieza('larguero', raiz, pil, (L, 0.16, 0.12), (0, Y - 0.12, sg * (A / 2 - 0.08)))
    # la BARANDA de un lado, baja
    for i in range(10):
        x = -L / 2 + 1.0 + i * (L - 1.4) / 9
        pieza('parante', raiz, pil, (0.06, 0.55, 0.06), (x, Y + 0.3, A / 2 - 0.05))
    pieza('pasamano', raiz, tabla[1], (L - 1.2, 0.06, 0.06), (0.4, Y + 0.56, A / 2 - 0.05))
    # en la punta: los cajones y un bidon
    bloque('cajon', raiz, K['mat_cel']('cajon_m', '#8a7a5a'), (L / 2 - 0.8, Y + 0.25, -0.2), (0.5, 0.42, 0.5), bisel=0.03)
    bloque('cajon', raiz, K['mat_cel']('cajon_m2', '#7a6b4e'), (L / 2 - 1.35, Y + 0.2, -0.35), (0.4, 0.34, 0.4), bisel=0.03)
    columna('bidon', raiz, K['mat_cel']('bidon_m', '#5f6a44'), L / 2 - 0.7, 0.35, [(Y + 0.04, 0.2, 0.2), (Y + 0.6, 0.2, 0.2)], expo=2.0)
    # el ARRANQUE en tierra: un terraplen de piedras en la punta de la izquierda
    for i in range(9):
        r = random.Random(i)
        elipsoide('piedra', (-L / 2 - 0.3 + r.uniform(-0.4, 0.4), 0.25 + r.random() * 0.4, r.uniform(-0.8, 0.8)),
                  (0.35, 0.3, 0.3), raiz, K['mat_cel']('piedra_m%d' % (i % 2), '#7f7c70' if i % 2 else '#6b695f'), seg=7, anillos=4)
    return raiz

# ============================ LOS BOTES ============================
# `lancha`: la lancha a motor de madera de la estancia (SIN VERIFICAR el modelo: generica) — casco blanco, la borda de
# color, una casetita adelante y el motor fuera de borda. `zodiac`: el bote de goma con sus dos flotadores, el piso, el
# fuera de borda; gris/negro. Los dos a lo largo de x, la proa a la derecha.
def bote(T, K, que='lancha'):
    raiz = vacio(T, 'Bote')
    g = vacio(raiz, 'proa_der', (0, 0, 0), (0, -math.pi / 2, 0))     # el casco de buques mira a -z: girado, a +x
    if que == 'zodiac':
        goma = K['mat_cel']('goma_z', '#3e4247')
        for sg in (-1, 1):
            loft('flotador', [(-1.9, 0.02, 0.02, 0.35), (-1.7, 0.2, 0.2, 0.32), (1.6, 0.24, 0.24, 0.3), (1.75, 0.2, 0.2, 0.3)], g, goma,
                 n=12, cerrar=(True, True), x0=sg * 0.62)
        loft('proa', [(-2.05, 0.06, 0.06, 0.4), (-1.85, 0.55, 0.2, 0.33), (-1.6, 0.62, 0.22, 0.3)], g, goma, n=12, cerrar=(True, True))
        pieza('piso', g, K['mat_cel']('piso_z', '#2a2d30'), (1.05, 0.06, 3.3), (0, 0.15, 0))
        pieza('motor', g, K['mat_cel']('motor_z', '#1c1d1e'), (0.26, 0.5, 0.3), (0, 0.55, 1.85))
        pieza('banco', g, K['mat_cel']('banco_z', '#6b6e70'), (1.1, 0.06, 0.3), (0, 0.42, 0.2))
        return raiz
    B.casco(g, B.pintura_casco(K, gris='#d9d7cc', cubierta='#6a5a44', franco=0.55, faja=0.1), 4.2, 1.5, 0.55, 0.12, 0.02, arrufo=0.25)
    bloque('caseta', g, K['mat_cel']('caseta_l', '#d9d7cc'), (0, 0.85, -0.5), (1.0, 0.5, 1.2), bisel=0.04)
    pieza('techo', g, K['mat_cel']('techo_l', '#2f5a7a'), (1.1, 0.06, 1.35), (0, 1.12, -0.5))
    pieza('ventana', g, K['mat_cel']('vidrio_l', '#2b4552'), (0.8, 0.18, 0.02), (0, 0.92, -1.12))
    for sg in (-1, 1):
        pieza('ventana', g, K['mat_cel']('vidrio_l', '#2b4552'), (0.02, 0.18, 0.7), (sg * 0.51, 0.92, -0.5))
    pieza('borda', g, K['mat_cel']('borda_l', '#2f5a7a'), (1.52, 0.08, 4.0), (0, 0.6, 0.05))
    pieza('motor', g, K['mat_cel']('motor_l', '#2a2b2c'), (0.24, 0.5, 0.3), (0, 0.65, 2.15))
    return raiz

# ============================ EL GALPON DE LA COSTA ============================
# Chico, de chapa, con el porton para las lanchas/la carga mirando a la camara. El techo rojo: SIN VERIFICAR.
def galpon_costa(T, K):
    raiz = vacio(T, 'Galpon costa')
    L, D, H, CUMBRE = 4.8, 3.4, 2.4, 1.0
    pared = K['mat_cel']('chapa_gc', '#8a8e88')
    bloque('cuerpo', raiz, pared, (0, H / 2, 0), (L, H, D), bisel=0.02)
    onda = K['mat_cel']('onda_gc', '#74786f')
    for i in range(21):
        pieza('onda', raiz, onda, (0.05, H - 0.05, 0.02), (-L / 2 + 0.12 + (L - 0.24) * i / 20, H / 2, -D / 2 - 0.01))
    for sg in (-1, 1):
        for i in range(13):
            pieza('onda', raiz, onda, (0.02, H - 0.05, 0.05), (sg * (L / 2 + 0.01), H / 2, -D / 2 + 0.12 + (D - 0.24) * i / 12))
    C._techo(raiz, K['mat_cel']('techo_gc', '#9a3a2c'), -L / 2 - 0.2, L / 2 + 0.2, -D / 2 - 0.25, D / 2 + 0.25, H - 0.04, CUMBRE)
    for sg in (-1, 1):
        bm = bmesh.new()
        vs = [bm.verts.new(p) for p in ((sg * L / 2, H - 0.05, -D / 2), (sg * L / 2, H - 0.05, D / 2), (sg * L / 2, H + CUMBRE - 0.08, 0))]
        bm.faces.new(vs); me = bpy.data.meshes.new('hastial'); bm.to_mesh(me); bm.free()
        _obj('hastial', me, raiz, pared)
    oscuro = K['mat_cel']('vano_gc', '#22272a')
    pieza('porton', raiz, oscuro, (1.9, 1.9, 0.03), (-0.6, 0.95, -D / 2 - 0.02))
    pieza('dintel', raiz, K['mat_cel']('dintel_gc', '#5d5a50'), (2.1, 0.1, 0.05), (-0.6, 1.95, -D / 2 - 0.03))
    C._ventana(raiz, K, 1.4, 1.5, -D / 2 - 0.01, 0.5, 0.4, marco='#c9c6bb')
    ox = K['mat_cel']('oxido_gc', OXIDO)
    for x in (-1.9, 0.9, 2.0):
        pieza('chorreadura', raiz, ox, (0.2, 0.6, 0.02), (x, H - 0.4, -D / 2 - 0.02))
    pieza('zocalo', raiz, K['mat_cel']('zocalo_gc', '#6f6b60'), (L + 0.06, 0.15, D + 0.06), (0, 0.07, 0))
    return raiz

# ============================ LOS TAMBORES ============================
# Tambores de 200 l: parados en grupo y una fila acostada encima. `red=1`: la misma pila bajo una red de camuflaje
# tendida (SIN VERIFICAR como escena de 1982: lo pidio el autor) — se ven los bultos abajo. Colores de tambor SIN
# VERIFICAR: verde oliva, gris y alguno oxidado.
def tambores(T, K, red='0'):
    raiz = vacio(T, 'Tambores')
    cols = [K['mat_cel']('tambor_t%d' % i, c) for i, c in enumerate(('#5d6a44', '#4f6273', '#8a3b2a', '#6f7458'))]
    aro = K['mat_cel']('aro_t', '#3d4430')
    rnd = random.Random(9)
    R, Hh = 0.29, 0.88
    pos = [(x * 0.62 + (0.31 if z % 2 else 0), z * 0.56) for z in range(3) for x in range(-3, 3)]
    for i, (x, z) in enumerate(pos):
        if rnd.random() < 0.12: continue
        m = cols[rnd.randrange(4)]
        columna('tambor', raiz, m, x, z, [(0, R, R), (Hh, R, R)], expo=2.0)
        for y in (Hh * 0.33, Hh * 0.66):
            columna('aro', raiz, aro, x, z, [(y - 0.02, R + 0.012, R + 0.012), (y + 0.02, R + 0.012, R + 0.012)], expo=2.0)
        columna('tapa', raiz, K['mat_cel']('tapa_t', '#454a38'), x, z, [(Hh, R * 0.96, R * 0.96), (Hh + 0.02, R * 0.9, R * 0.9)], expo=2.0)
    # una fila ACOSTADA adelante
    for i in range(4):
        e = vacio(raiz, 'acostado', (-1.4 + i * 0.95, R, -0.85), (0, 0, math.pi / 2))
        columna('tambor', e, cols[(i + 1) % 4], 0, 0, [(-Hh / 2, R, R), (Hh / 2, R, R)], expo=2.0)
    if red == '1':
        # LA RED: una manta irregular que cae sobre la pila, con los bultos de los tambores y los parches de colores
        bm = bmesh.new(); N, W, Dd = 18, 4.6, 2.8
        grid = []
        for j in range(N + 1):
            fila = []
            for i in range(N + 1):
                x = -W / 2 + W * i / N - 0.15; z = -Dd / 2 + Dd * j / N + 0.5
                u, v = abs(x + 0.15) / (W / 2), abs(z - 0.5) / (Dd / 2)
                y = max(0.02, (Hh + 0.12) * (1 - max(u, v) ** 3)) + rnd.uniform(-0.05, 0.05)
                fila.append(bm.verts.new((x, y, z)))
            grid.append(fila)
        for j in range(N):
            for i in range(N):
                bm.faces.new((grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]))
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new('red'); bm.to_mesh(me); bm.free()
        me.shade_smooth()
        red_m = M.mat_pintura(K, 'red_camo', dict(arriba=['#55603a', '#6b6a44', '#4a4a30'], corte=0.5, escala=6.0, panza='#3f4430'))
        _obj('red', me, raiz, red_m)
        for sg in (-1, 1):                                   # los palos que la levantan en las puntas
            poste('palo', raiz, K['mat_cel']('palo_t', '#4a3f33'), sg * 2.3, 0, 1.05, 0.5, 0.04, 0.03, seg=5)
    return raiz

# ============================ EL TANQUE DE FUEL OIL ============================
# Cilindro vertical de chapa sobre su base de hormigon, techo apenas conico, la escalera y el caño de carga. Gris claro
# con chorreaduras de oxido (SIN VERIFICAR el color).
def tanque(T, K):
    raiz = vacio(T, 'Tanque')
    r, alto = 1.5, 2.8
    columna('base', raiz, K['mat_cel']('base_tq', '#8a877c'), 0, 0, [(0, r + 0.25, r + 0.25), (0.25, r + 0.25, r + 0.25)], expo=2.0)
    columna('cuerpo', raiz, K['mat_cel']('cuerpo_tq', '#b3b5ab'), 0, 0,
            [(0.25, r, r), (0.25 + alto, r, r), (0.35 + alto, r * 0.85, r * 0.85), (0.55 + alto, 0.2, 0.2)], expo=2.0)
    for y in (0.25 + alto * 0.33, 0.25 + alto * 0.66):
        columna('junta', raiz, K['mat_cel']('junta_tq', '#9c9e94'), 0, 0, [(y - 0.02, r + 0.01, r + 0.01), (y + 0.02, r + 0.01, r + 0.01)], expo=2.0)
    ox = K['mat_cel']('oxido_tq', OXIDO)
    for a in (-0.4, 0.3):
        e = vacio(raiz, 'chorro', (0, 0, 0), (0, a, 0))
        pieza('chorreadura', e, ox, (0.18, 0.9, 0.03), (0, alto - 0.2, -r - 0.005))
    m = K['mat_cel']('escalera_tq', '#4a4c44')
    for dz in (-0.16, 0.16):
        poste('larguero', raiz, m, r + 0.08, 0.25, alto + 0.45, dz, 0.025, 0.025, seg=4)
    for i in range(9):
        pieza('peldano', raiz, m, (0.03, 0.03, 0.34), (r + 0.08, 0.5 + i * (alto - 0.2) / 8, 0))
    hueso('cano', raiz, K['mat_cel']('cano_tq', '#3e3a36'), (-r, 0.5, -0.4), (-r - 1.0, 0.5, -0.6), 0.07, 0.07, seg=6)
    return raiz

# ============================ EL CASCO ENCALLADO ============================
# GENERICO (no es ningun naufragio real): un casco de hierro oxidado, escorado y con la popa bajo el agua, en una bahia.
# `velero`: el de los veleros de hierro condenados del siglo XIX — tres munones de palo, el botalon roto, la proa de
# cuchilla. `vapor`: un vapor chico — la chimenea comida y la caseta rota. A lo largo de x, la proa a la derecha.
def casco_hundido(T, K, que='velero'):
    raiz = vacio(T, 'Casco encallado')
    g = vacio(raiz, 'escora', (0, -0.15, 0), (0.08, -math.pi / 2, -0.07))   # proa a +x, escorado y la popa abajo
    pint = B.pintura_casco(K, gris=OXIDO, cubierta='#3a2a20', franco=0.9, faja=0.0)
    largo = 11.0 if que == 'velero' else 9.0
    B.casco(g, pint, largo, 2.2, 0.9, 0.10 if que == 'velero' else 0.05, 0.04, arrufo=0.15)
    ox2, ox3 = K['mat_cel']('oxido2_h', OXIDO2), K['mat_cel']('oxido3_h', OXIDO3)
    rnd = random.Random(13 if que == 'velero' else 17)
    # el oxido en manchas por el costado y los AGUJEROS (chapas que faltan: negro)
    for i in range(10):
        z = -largo / 2 + 1 + rnd.random() * (largo - 2)
        pieza('mancha', g, ox3 if i % 2 else ox2, (0.03, 0.3 + rnd.random() * 0.4, 0.5 + rnd.random() * 1.2), (1.06, 0.45 + rnd.random() * 0.3, z))
    for z in (-1.8, 1.2, 2.8):
        pieza('agujero', g, K['mat_cel']('agujero_h', '#151311'), (0.03, 0.35, 0.6), (1.07, 0.55, z))
    # la cubierta podrida: costillas al aire en el medio
    for i in range(9):
        z = -1.5 + i * 0.4
        hueso('cuaderna', g, ox2, (-0.95, 0.85, z), (0, 1.0, z), 0.04, 0.04, seg=4)
        hueso('cuaderna', g, ox2, (0.95, 0.85, z), (0, 1.0, z), 0.04, 0.04, seg=4)
    pieza('hueco', g, K['mat_cel']('hueco_h', '#1e1712'), (1.6, 0.05, 3.6), (0, 0.86, 0.3))
    if que == 'velero':
        for z, h in ((-3.2, 2.6), (0.2, 3.2), (3.2, 1.5)):
            poste('munon', g, ox2, 0, 0.9, 0.9 + h, z, 0.13, 0.09, seg=7)
        hueso('botalon', g, ox2, (0, 1.1, -largo / 2 + 0.3), (0, 1.7, -largo / 2 - 1.3), 0.06, 0.04, seg=5)
    else:
        bloque('caseta', g, ox3, (0, 1.35, 1.2), (1.2, 0.9, 1.6), bisel=0.03)
        pieza('ventanas', g, K['mat_cel']('agujero_h', '#151311'), (1.22, 0.25, 1.2), (0, 1.5, 1.2))
        columna('chimenea', g, ox2, 0, 0.2, [(1.4, 0.32, 0.32), (2.9, 0.3, 0.3)], expo=2.0, inclina=0.08)
        pieza('chimenea_rota', g, K['mat_cel']('agujero_h', '#151311'), (0.4, 0.04, 0.4), (0, 2.91, 0.32))
        poste('palo', g, ox2, 0, 0.9, 2.4, -2.6, 0.08, 0.06, seg=6)
    # las ALGAS en la linea del agua (cachiyuyo): una franja oscura y verdosa
    pieza('algas', raiz, K['mat_cel']('algas_h', '#3b3a22'), (largo * 0.9, 0.2, 2.6), (0, 0.05, 0))
    return raiz

# ============================ EL FARO ============================
# Como el del cabo San Felipe (Cape Pembroke): torre de hierro NEGRA con una faja blanca ANCHA (verificado); la faja
# bajo la linterna, la galeria y la linterna negra con el vidrio (SIN VERIFICAR: una sola fuente / ninguna). Sin las
# casas del farero (no se verifico como eran).
def faro(T, K):
    raiz = vacio(T, 'Faro')
    negro, blanco = K['mat_cel']('negro_f', '#24262a'), K['mat_cel']('blanco_f', '#ecebe4')
    columna('base', raiz, K['mat_cel']('base_f', '#8d8a80'), 0, 0, [(0, 1.5, 1.5), (0.5, 1.45, 1.45)], expo=2.0)
    H = 9.0
    columna('torre', raiz, negro, 0, 0, [(0.5, 1.15, 1.15), (H * 0.68, 0.86, 0.86)], expo=2.0)
    columna('faja', raiz, blanco, 0, 0, [(H * 0.68, 0.86, 0.86), (H * 0.9, 0.8, 0.8)], expo=2.0)
    columna('cornisa', raiz, negro, 0, 0, [(H * 0.9, 0.8, 0.8), (H * 0.9 + 0.1, 1.05, 1.05), (H * 0.9 + 0.2, 1.05, 1.05)], expo=2.0)
    for i in range(14):                                       # la baranda de la galeria
        a = 2 * math.pi * i / 14
        poste('baranda', raiz, negro, math.cos(a) * 1.0, H * 0.9 + 0.2, H * 0.9 + 0.55, math.sin(a) * 1.0, 0.02, 0.02, seg=4)
    columna('pasamano', raiz, negro, 0, 0, [(H * 0.9 + 0.52, 1.0, 1.0), (H * 0.9 + 0.57, 1.0, 1.0)], expo=2.0)
    y0 = H * 0.9 + 0.2
    columna('linterna_base', raiz, negro, 0, 0, [(y0, 0.6, 0.6), (y0 + 0.3, 0.6, 0.6)], expo=2.0)
    columna('vidrio', raiz, K['mat_cel']('vidrio_f', '#c9d6c6'), 0, 0, [(y0 + 0.3, 0.55, 0.55), (y0 + 1.0, 0.55, 0.55)], expo=2.0)
    for i in range(6):
        a = 2 * math.pi * i / 6
        poste('montante', raiz, negro, math.cos(a) * 0.56, y0 + 0.3, y0 + 1.0, math.sin(a) * 0.56, 0.025, 0.025, seg=4)
    columna('cupula', raiz, negro, 0, 0, [(y0 + 1.0, 0.65, 0.65), (y0 + 1.25, 0.45, 0.45), (y0 + 1.45, 0.1, 0.1)], expo=2.0)
    poste('veleta', raiz, negro, 0, y0 + 1.45, y0 + 1.85, 0, 0.02, 0.015, seg=4)
    # la puerta abajo y dos ventanitas a lo alto
    pieza('puerta', raiz, K['mat_cel']('puerta_f', '#3a3c40'), (0.55, 1.0, 0.03), (0, 1.0, -1.15))
    for y in (H * 0.32, H * 0.55):
        rr = 1.15 - 0.29 * (y - 0.5) / (H * 0.68 - 0.5)
        pieza('ventanita', raiz, K['mat_cel']('ventanita_f', '#c8c6b8'), (0.25, 0.4, 0.03), (0, y, -rr - 0.01))
    return raiz

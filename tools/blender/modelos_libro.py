# LOS MODELOS QUE SOLO EXISTEN PARA LAS LAMINAS DEL LIBRO DE VUELO (23/11/2026) — los dibujos de linea
# de las tarjetas de contexto (tools/blender/hornear_laminas.py). No van al juego: no tienen pintura ni
# hoja; solo tienen que dar buenas ARISTAS para el Freestyle.
#
# EL HMS INVINCIBLE (R05), como estaba el 30 de mayo de 1982: 209 m de eslora, la cubierta de vuelo
# corrida y mas ancha que el casco (sobresale a babor), la RAMPA DE SALTO de 7° en la proa a BABOR, el
# lanzador doble del Sea Dart en el castillo de proa a estribor de la rampa, y la ISLA LARGA A ESTRIBOR
# con sus dos chimeneas grandes, el palo de proa con el radar 1022, el palo mayor con el 992 y los domos
# del 909 en las dos puntas.
#
# Espacio de three: y arriba, proa hacia -z, estribor +x. Eslora L = 10 (el origen es la flotacion).
# Sin biseles: las cajas a canto vivo dan una sola linea por arista (el bisel del horno daria tres).
import importlib.util, math, os

AQUI = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('modelos_bl_base_lib', os.path.join(AQUI, 'modelos.py'))
M = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(M)
_specb = importlib.util.spec_from_file_location('modelos_buques_lib', os.path.join(AQUI, 'modelos_buques.py'))
B = importlib.util.module_from_spec(_specb); _specb.loader.exec_module(B)
loft, elipsoide, caja = M.loft, M.elipsoide, M.caja

L = 10.0
K_M = L / 209.0            # unidades por metro


def _cuna(nombre, raiz, mat, x0, x1, z_popa, z_proa, y, alto):
    """La rampa: una cuña que sube de la cubierta (popa, alto 0) a la proa (alto `alto`)."""
    import bpy, bmesh
    bm = bmesh.new()
    v = [bm.verts.new(c) for c in ((x0, y, z_popa), (x1, y, z_popa), (x1, y, z_proa), (x0, y, z_proa),
                                   (x1, y + alto, z_proa), (x0, y + alto, z_proa))]
    bm.faces.new((v[0], v[1], v[2], v[3]))           # abajo
    bm.faces.new((v[0], v[5], v[4], v[1]))           # la rampa
    bm.faces.new((v[3], v[2], v[4], v[5]))           # el frente
    bm.faces.new((v[0], v[3], v[5]))                 # costado babor
    bm.faces.new((v[1], v[4], v[2]))                 # costado estribor
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    return M._obj(nombre, me, raiz, mat)


def m_cubierta():
    """La altura de la cubierta de vuelo del Invincible (la que usa la lamina para posar los Harrier)."""
    return (12.0 + 0.2 + 2.4) * K_M


def invincible(T, K):
    """(29/11/2026, el autor: "hacelo mas fiel"). Rehecho con las MEDIDAS del R05 y por metros desde la proa
    (`b`): la isla era una caja baja con dos tazas encima; el Invincible se reconoce por la ISLA ALTA Y
    ESCALONADA —el puente adelante, las dos chimeneas ANCHAS de tope cortado en bisel, el palo mayor cerrado
    con el 992 entre ellas y el 909 en cada punta—, la cubierta corrida a BABOR que deja a estribor de proa
    el CASTILLO con el Sea Dart en su pozo, la RAMPA de 7° que arranca a 1/5 de la eslora, y la popa con la
    cubierta de vuelo volada sobre el alcazar abierto."""
    raiz = B._raiz(T, 'Invincible')
    mat = K['mat_cel']('gris', '#646e75')
    m = lambda x: x * K_M
    zb = lambda b: m(b - 104.5)                 # metros desde la proa -> z (proa hacia -z)
    franco, manga = m(12.0), m(27.5)
    # EL CASCO: roda lanzada y abanico fuerte en la proa (el castillo es ancho), espejo de popa recto
    B.casco(raiz, mat, L, manga, franco, 0.07, 0.012, arrufo=0.06, fondo=0.0)
    yd = franco + m(0.2)                        # la cubierta del castillo (la del casco)
    ycv = yd + m(2.4)                           # la CUBIERTA DE VUELO: un entrepuente mas arriba
    xc = -m(2.6)                                # corrida a babor
    ancho = m(31.9)
    # la cubierta de vuelo, de la rampa a la popa: VOLADA sobre el espejo (el alcazar queda abajo, abierto)
    b0, b1 = 44.0, 207.0
    caja('cubierta', (xc, ycv - m(1.2), (zb(b0) + zb(b1)) / 2), (ancho, m(2.4), zb(b1) - zb(b0)), raiz, mat)
    # el ALCAZAR: el hueco bajo la cubierta en la popa, un escalon hacia adentro
    caja('alcazar_techo', (xc, ycv - m(2.4) - m(0.3), zb(200.5)), (ancho * 0.86, m(0.6), m(9.0)), raiz, mat)
    # LA RAMPA DE SALTO (7° en 1982): a BABOR, de b 16 a b 44, sobre su base
    xr0, xr1 = xc - ancho / 2, xc - ancho / 2 + m(14.0)
    caja('rampa_base', ((xr0 + xr1) / 2, ycv - m(1.2), (zb(16) + zb(44)) / 2), (xr1 - xr0, m(2.4), zb(44) - zb(16)), raiz, mat)
    _cuna('rampa', raiz, mat, xr0, xr1, zb(44), zb(16), ycv, math.tan(math.radians(7)) * m(28))
    # LA CUBIERTA ANGOSTA que une la rampa con la de vuelo por estribor (el borde del pozo del Sea Dart)
    caja('pozo_borde', (xr1 + m(3.0), ycv - m(1.2), zb(40)), (m(6.0), m(2.4), m(8.0)), raiz, mat)
    # EL SEA DART (GWS 30) en el CASTILLO, a estribor de la rampa: el lanzador doble sobre su pedestal, con
    # los dos brazos apuntando a proa, y la escotilla del pañol detras
    xd, bd = m(6.5), 27.0
    caja('sd_pozo', (xd, yd + m(0.4), zb(bd + 4)), (m(9.0), m(0.8), m(9.0)), raiz, mat)
    caja('sd_pedestal', (xd, yd + m(1.6), zb(bd)), (m(3.4), m(2.4), m(3.4)), raiz, mat)
    caja('sd_torre', (xd, yd + m(3.4), zb(bd)), (m(4.4), m(1.4), m(3.0)), raiz, mat)
    for sg in (-1, 1):
        mi = loft('sea_dart', [(0, m(0.35), m(0.35), 0), (-m(1.2), m(0.42), m(0.42), 0), (-m(5.6), m(0.42), m(0.42), 0),
                               (-m(6.6), m(0.04), m(0.04), 0)], raiz, mat, n=8, cerrar=(True, True))
        mi.rotation_euler = (math.radians(18), 0, 0)
        mi.location = (xd + sg * m(1.3), yd + m(4.6), zb(bd) + m(1.2))
    # LA ISLA, sobre la banda de estribor (b 72 a 148): un zocalo corrido de dos pisos y encima los bloques
    ix, iw = xc + ancho / 2 - m(4.2), m(7.6)
    def bloque(nombre, b_a, b_b, y_a, y_b, w=iw, dx=0.0):
        caja(nombre, (ix + dx, ycv + m((y_a + y_b) / 2), (zb(b_a) + zb(b_b)) / 2), (w, m(y_b - y_a), zb(b_b) - zb(b_a)), raiz, mat)
    bloque('zocalo', 72, 148, 0, 6.0)
    # EL PUENTE: tres pisos mas arriba, con la banda de ventanas (un escalon) y los ALEROS a los costados
    bloque('puente1', 72, 92, 6.0, 10.5)
    bloque('puente2', 73.5, 90, 10.5, 14.0, w=iw * 0.92)
    bloque('ventanas', 73.0, 74.0, 11.6, 13.0, w=iw * 0.94)
    bloque('aleros', 76, 81, 10.5, 11.3, w=iw * 1.55)
    bloque('techo_puente', 75, 88, 14.0, 15.2, w=iw * 0.7)
    # el bloque entre chimeneas (el pie del palo mayor) y el de popa (el 909 de atras)
    bloque('medio', 105, 123, 6.0, 11.0, w=iw * 0.9)
    bloque('popa_isla', 134, 148, 6.0, 10.0, w=iw * 0.85)
    # LAS CHIMENEAS: ANCHAS (casi toda la isla), altas, con el tope CORTADO EN BISEL hacia popa — la de proa
    # mas grande. Cuerpo recto y un sombrerete que cae hacia atras
    for b_c, largo, alto in ((98.0, 12.0, 23.0), (128.5, 10.0, 21.0)):
        zc = zb(b_c)
        B.columna('chimenea', raiz, mat, ix, zc, [(ycv + m(5.5), iw * 0.47, m(largo / 2)), (ycv + m(alto - 2.5), iw * 0.45, m(largo / 2 * 0.95)),
                                                   (ycv + m(alto), iw * 0.43, m(largo / 2 * 0.9))], expo=4.0, inclina=0.0)
        # el bisel: una cuña sobre el tope, alta adelante y que baja hacia popa
        _cuna('bisel', raiz, mat, ix - iw * 0.43, ix + iw * 0.43, zc + m(largo / 2 * 0.9), zc - m(largo / 2 * 0.9), ycv + m(alto), m(2.6))
        caja('boca', (ix, ycv + m(alto) + m(2.6) - m(0.3), zc - m(largo / 2 * 0.9) + m(1.2)), (iw * 0.6, m(0.6), m(2.0)), raiz, mat)
    # EL PALO DE PROA sobre el puente: el trinquete en reticulado (cuatro patas) con el RADAR 1022 de traves
    zp = zb(86.0)
    for dx, dz in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        caja('pata', (ix + dx * m(1.1), ycv + m(19.0), zp + dz * m(1.1)), (m(0.4), m(8.0), m(0.4)), raiz, mat)
    caja('cofa', (ix, ycv + m(23.2), zp), (m(3.4), m(0.5), m(3.4)), raiz, mat)
    caja('radar1022', (ix, ycv + m(25.2), zp), (m(0.6), m(3.4), m(8.5)), raiz, mat)
    # EL PALO MAYOR: una torre CERRADA y afinada entre las chimeneas, con el 992 arriba y su cruceta
    zm = zb(114.0)
    B.columna('palo_mayor', raiz, mat, ix, zm, [(ycv + m(11.0), m(1.9), m(1.9)), (ycv + m(27.0), m(0.9), m(0.9))], expo=4.0)
    caja('cruceta', (ix, ycv + m(24.0), zm), (m(7.5), m(0.5), m(0.7)), raiz, mat)
    caja('radar992', (ix, ycv + m(28.6), zm), (m(0.7), m(2.6), m(5.4)), raiz, mat)
    # LOS DOMOS DEL 909: uno sobre el puente, adelante, y otro al final de la isla
    for b_r, y in ((80.5, 15.2), (142.0, 10.0)):
        caja('base909', (ix, ycv + m(y + 1.0), zb(b_r)), (m(3.0), m(2.0), m(3.0)), raiz, mat)
        elipsoide('radomo909', (ix, ycv + m(y + 3.4), zb(b_r)), (m(2.6), m(2.6), m(2.6)), raiz, mat, seg=16, anillos=10)
    # LOS BOTES de estribor colgados al costado del zocalo (dan escala)
    for b_l in (100.0, 116.0, 132.0):
        caja('bote', (xc + ancho / 2 + m(0.9), ycv - m(1.6), zb(b_l)), (m(1.8), m(1.4), m(8.0)), raiz, mat)
    return raiz


# ============================ EL EXOCET AM39 ============================
# El misil solo, para su lamina (la capa `supere__exocet` del juego lleva las alas como cajas: a este
# tamaño se leen como ladrillos). 4,69 m de largo, 0,348 m de diametro, 1,10 m de envergadura: la ojiva
# del buscador, el cuerpo recto, las CUATRO ALAS en cruz (delta recortada) a media eslora y los CUATRO
# TIMONES de cola alineados con ellas. En metros; proa hacia -z.
def _aleta(nombre, raiz, mat, z_raiz0, z_raiz1, z_punta0, z_punta1, r, envergadura, giro, espesor=0.018):
    """Una aleta plana con planta de trapecio, pegada al cuerpo (radio r) y girada `giro` alrededor del eje."""
    import bpy, bmesh
    bm = bmesh.new()
    pl = [(r * 0.9, z_raiz0), (r * 0.9, z_raiz1), (r + envergadura, z_punta1), (r + envergadura, z_punta0)]
    arriba = [bm.verts.new((x, espesor / 2, z)) for x, z in pl]
    abajo = [bm.verts.new((x, -espesor / 2, z)) for x, z in pl]
    bm.faces.new(arriba); bm.faces.new(list(reversed(abajo)))
    for i in range(4):
        j = (i + 1) % 4
        bm.faces.new((arriba[i], abajo[i], abajo[j], arriba[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    ob = M._obj(nombre, me, raiz, mat)
    ob.rotation_euler = (0, 0, giro)
    return ob

def exocet_am39(T, K):
    raiz = B._raiz(T, 'Exocet AM39')
    mat = K['mat_cel']('exocet', '#d9d8cc')
    Lm, r = 4.69, 0.174
    z0 = -Lm / 2
    perfil = [(0.0, 0.05), (0.04, 0.42), (0.09, 0.70), (0.15, 0.90), (0.22, 1.0), (0.985, 1.0), (1.0, 0.86)]
    M.loft('cuerpo', [(z0 + f * Lm, r * k, r * k, 0) for f, k in perfil], raiz, mat, n=24, expo=2.0, cerrar=(True, True))
    # los anillos de las juntas (buscador / carga / motor): apenas un escalon para que den linea
    for f in (0.22, 0.47):
        M.loft('junta', [(z0 + f * Lm - 0.01, r * 1.035, r * 1.035, 0), (z0 + f * Lm + 0.01, r * 1.035, r * 1.035, 0)],
               raiz, mat, n=24, expo=2.0, cerrar=(True, True))
    for k in range(4):
        g = math.pi / 4 + k * math.pi / 2
        # LAS ALAS: delta recortada, raiz de 0,95 m, punta de 0,22 m
        _aleta('ala', raiz, mat, z0 + 0.52 * Lm, z0 + 0.72 * Lm, z0 + 0.665 * Lm, z0 + 0.715 * Lm, r, 0.38, g)
        # LOS TIMONES de cola
        _aleta('timon', raiz, mat, z0 + 0.885 * Lm, z0 + 0.975 * Lm, z0 + 0.935 * Lm, z0 + 0.975 * Lm, r, 0.24, g)
    return raiz


def exocet_cola(T, K):
    """EL EXOCET PILOTABLE (5/12): el mismo AM39, a escala de juego (x5) para la hoja de cola (tools/blender/hojas.py)."""
    # (la escala va en un HIJO: el horno pisa la matriz de la raiz al posar cada cuadro)
    raiz = B._raiz(T, 'Exocet jugador')
    m = exocet_am39(T, K)
    m.parent = raiz
    # (5/12, el autor: "debe verse bien hecho desde atras"): proporciones REALES —escala pareja, nada achatado— y la cola
    # cerca del origen, que es donde el juego ancla el avion: el cuerpo se va hacia adelante y se lo ve de atras
    # (lejos y mas grande: con la cola encima de la camara la perspectiva lo volvia un bicho de ocho patas)
    m.location = (0, 0, -16.0)
    m.scale = (5.5, 5.5, 5.5)
    # LA TOBERA: el culo del misil, lo que mas se ve de atras — un aro oscuro con la boca negra (la llama la pone el juego)
    mt = K['mat_cel']('exocet_tobera', '#3a3a36')
    mn = K['mat_cel']('exocet_boca', '#121212')
    Lm, r = 4.69, 0.174
    zc = Lm / 2
    M.loft('tobera', [(zc - 0.02, r * 0.86, r * 0.86, 0), (zc + 0.03, r * 0.7, r * 0.7, 0)], m, mt, n=24, expo=2.0, cerrar=(False, False))
    M.loft('boca', [(zc + 0.031, r * 0.55, r * 0.55, 0), (zc + 0.032, r * 0.55, r * 0.55, 0)], m, mn, n=24, expo=2.0, cerrar=(True, True))
    # (5/12, el autor: "el doble o triple de calidad"): lo que se lee de atras y le da escala — el labio interior de la
    # tobera en metal quemado, las DOS FAJAS de la seccion de carga y del motor, y el carenado del umbilical por arriba
    mq = K['mat_cel']('exocet_quemado', '#6a5a4a')
    M.loft('labio', [(zc + 0.03, r * 0.7, r * 0.7, 0), (zc + 0.031, r * 0.56, r * 0.56, 0)], m, mq, n=24, expo=2.0, cerrar=(False, False))
    mf = K['mat_cel']('exocet_faja', '#3f4a44')
    z0 = -Lm / 2
    for f0, f1 in ((0.40, 0.44), (0.80, 0.83)):
        M.loft('faja', [(z0 + f0 * Lm, r * 1.012, r * 1.012, 0), (z0 + f1 * Lm, r * 1.012, r * 1.012, 0)], m, mf, n=24, expo=2.0, cerrar=(False, False))
    M.loft('umbilical', [(z0 + 0.30 * Lm, 0.03, 0.025, r * 1.0), (z0 + 0.34 * Lm, 0.045, 0.045, r * 1.02),
                         (z0 + 0.62 * Lm, 0.045, 0.045, r * 1.02), (z0 + 0.66 * Lm, 0.03, 0.025, r * 1.0)], m, mat_um(K), n=8, expo=2.0, cerrar=(True, True))
    return raiz

def exocet_vuelo(T, K):
    """EL EXOCET PILOTABLE, SEGUNDA VERSION (22/12, el autor: "se siente qe es un papel qe esta apuntando hacia arriba"): el AM39 a la misma
    escala, con la TOBERA EN EL ORIGEN — cabecea y guiña sobre la cola y la llama queda siempre en el mismo punto del cuadro.
    Sin el umbilical: asi es igual cada 90 grados y la hoja lleva solo un cuarto de vuelta (render/exocet.js). Alas y timones
    mas oscuros que el cuerpo: de atras es lo que los separa."""
    raiz = B._raiz(T, 'Exocet en vuelo')
    m = exocet_am39(T, K)
    m.parent = raiz
    Lm, r, e = 4.69, 0.174, 5.5
    zc = Lm / 2
    m.location = (0, 0, -zc * e)
    m.scale = (e, e, e)
    ma, mt = K['mat_cel']('exocet_ala_v', '#bcbfb4'), K['mat_cel']('exocet_timon_v', '#a0a498')
    for o in m.children_recursive:
        if o.type != 'MESH': continue
        if o.name.startswith(('ala', 'timon')): o.scale = (1, 2.2, 1)   # (de canto miden menos de un pixel y se perdian contra el mar)
        if o.name.startswith('ala'): o.data.materials.clear(); o.data.materials.append(ma)
        elif o.name.startswith('timon'): o.data.materials.clear(); o.data.materials.append(mt)
    tob, boca = K['mat_cel']('exocet_tobera', '#3a3a36'), K['mat_cel']('exocet_boca', '#121212')
    quem, faja = K['mat_cel']('exocet_quemado', '#6a5a4a'), K['mat_cel']('exocet_faja', '#3f4a44')
    M.loft('tobera', [(zc - 0.02, r * 0.86, r * 0.86, 0), (zc + 0.03, r * 0.7, r * 0.7, 0)], m, tob, n=24, expo=2.0, cerrar=(False, False))
    M.loft('boca', [(zc + 0.031, r * 0.55, r * 0.55, 0), (zc + 0.032, r * 0.55, r * 0.55, 0)], m, boca, n=24, expo=2.0, cerrar=(True, True))
    M.loft('labio', [(zc + 0.03, r * 0.7, r * 0.7, 0), (zc + 0.031, r * 0.56, r * 0.56, 0)], m, quem, n=24, expo=2.0, cerrar=(False, False))
    z0 = -Lm / 2
    for f0, f1 in ((0.10, 0.22), (0.40, 0.44), (0.80, 0.83)):
        M.loft('faja', [(z0 + f0 * Lm, r * (0.78 if f0 == 0.10 else 1.012), r * (0.78 if f0 == 0.10 else 1.012), 0),
                        (z0 + f1 * Lm, r * 1.012, r * 1.012, 0)], m, faja, n=24, expo=2.0, cerrar=(False, False))
    return raiz

def mat_um(K):
    return K['mat_cel']('exocet_umbilical', '#c4c3b8')

# ============================ EL CRUCERO GENERAL BELGRANO, HUNDIENDOSE ============================
# (25/11/2026, el autor con la foto del hundimiento: "diseñá y horneá un Belgrano con los botes salvavidas naranjas
# alrededor"). Para la lamina del ANTES de r6 (EL RESCATE DEL BELGRANO): la tarde del 2 de mayo de 1982, escorado a
# BABOR, con la proa —la arrancó el torpedo— metida en el agua, y las balsas autoinflables alrededor
# (tools/blender/modelos_rescate.py, la misma que reparte la busqueda en el mar).
# El ex USS Phoenix, clase Brooklyn: 185,4 m de eslora, 21 m de manga. Castillo de proa largo; TRES TORRES triples de
# 152 mm adelante (la B por encima de la A) y DOS atras (la X por encima de la Y); la superestructura en dos bloques con
# el puente alto, DOS CHIMENEAS, el palo trípode de proa con su radar y el de popa; la GRUA de los hidroaviones en el
# espejo. Espacio de three: y arriba, proa hacia -z, estribor +x. Eslora L = 10; el origen es la flotacion.
K_B = L / 185.4

def _torre(raiz, mat, z, y, ang=0.0, rev=False):
    """Una torre triple de 152 mm: la casamata con su frente inclinado y los tres caños."""
    m = lambda x: x * K_B
    caja('torre', (0, y + m(1.6), z), (m(9.0), m(3.2), m(8.5)), raiz, mat)
    caja('torre_techo', (0, y + m(3.4), z + (m(0.8) if not rev else -m(0.8))), (m(7.0), m(0.5), m(6.0)), raiz, mat)
    s = -1 if not rev else 1
    for dx in (-m(2.4), 0, m(2.4)):
        c = caja('cano', (dx, y + m(1.8), z + s * m(4.25 + 5.0)), (m(0.55), m(0.55), m(10.0)), raiz, mat)
        c.rotation_euler = (math.radians(-4 * s), 0, 0)

def _barbeta(raiz, mat, z, y0, y1):
    m = lambda x: x * K_B
    B.columna('barbeta', raiz, mat, 0, z, [(y0, m(4.6), m(4.6)), (y1, m(4.6), m(4.6))], expo=2.0)

def _cortar_agua(raiz, y=0.0):
    """La LINEA DE AGUA: aplica la pose y corta cada malla en el plano del agua (lo de abajo se va). El borde del corte
    es la linea que el Freestyle dibuja donde el buque entra al mar."""
    import bpy, bmesh
    from mathutils import Vector, Matrix
    bpy.context.view_layer.update()
    dg = bpy.context.evaluated_depsgraph_get()
    for ob in [o for o in raiz.children_recursive if o.type == 'MESH']:
        ev = ob.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev)
        me.transform(ob.matrix_world)
        bm = bmesh.new(); bm.from_mesh(me)
        geo = bm.verts[:] + bm.edges[:] + bm.faces[:]
        bmesh.ops.bisect_plane(bm, geom=geo, plane_co=Vector((0, 0, y)), plane_no=Vector((0, 0, 1)), clear_inner=True)
        bm.to_mesh(me); bm.free()
        ob.modifiers.clear()
        ob.data = me
        ob.matrix_world = Matrix.Identity(4)      # (sigue colgado de la raiz: el encuadre la recorre)
        if not len(me.polygons): ob.hide_render = True


def belgrano_hundiendose(T, K, balsas=True):
    import bpy
    raiz = B._raiz(T, 'Belgrano')
    mat = K['mat_cel']('gris', '#6a7378')
    m = lambda x: x * K_B
    franco, manga = m(8.5), m(21.0)
    buque = B._vacio(raiz, 'buque')
    # EL CASCO con su castillo de proa (el arrufo lo levanta adelante) y la obra viva: se hunde, asi que se ve el costado
    B.casco(buque, mat, L, manga, franco, 0.06, 0.02, arrufo=0.10, fondo=-0.35)
    yc = franco
    # LAS TORRES DE PROA: A en cubierta, B por encima (barbeta), C detras a la altura de A
    zA, zB = -L * 0.33, -L * 0.265
    _torre(buque, mat, zA, yc)
    _barbeta(buque, mat, zB, yc, yc + m(3.0)); _torre(buque, mat, zB, yc + m(3.0))
    # LA SUPERESTRUCTURA DE PROA: el bloque del puente, alto, y el puente arriba
    zs = -L * 0.17
    caja('bloque_proa', (0, yc + m(5.0), zs), (m(13.0), m(10.0), m(16.0)), buque, mat)
    caja('puente', (0, yc + m(12.0), zs - m(2.0)), (m(11.0), m(4.0), m(9.0)), buque, mat)
    caja('director', (0, yc + m(16.0), zs - m(1.0)), (m(4.5), m(3.0), m(5.0)), buque, mat)
    # EL PALO TRIPODE de proa con la verga y el radar arriba
    yp = yc + m(17.5)
    caja('palo_proa', (0, yp + m(9.0), zs + m(2.0)), (m(1.0), m(18.0), m(1.0)), buque, mat)
    for sg in (-1, 1):
        p = caja('pata', (sg * m(2.2), yp + m(5.0), zs + m(4.5)), (m(0.6), m(12.0), m(0.6)), buque, mat)
        p.rotation_euler = (math.radians(-18), 0, math.radians(sg * 10))
    caja('verga', (0, yp + m(14.0), zs + m(2.0)), (m(10.0), m(0.5), m(0.6)), buque, mat)
    caja('radar_proa', (0, yp + m(18.8), zs + m(2.0)), (m(5.5), m(2.6), m(0.8)), buque, mat)
    # LAS DOS CHIMENEAS, entre los dos bloques
    for zc in (-L * 0.055, L * 0.03):
        B.columna('chimenea', buque, mat, 0, zc, [(yc + m(6.0), m(3.4), m(4.6)), (yc + m(17.0), m(3.2), m(4.3)), (yc + m(19.0), m(3.0), m(4.0))], inclina=0.04)
    caja('casamata', (0, yc + m(3.0), -L * 0.01), (m(16.0), m(6.0), m(34.0)), buque, mat)
    # EL BLOQUE DE POPA con el palo mayor (con su radar) y los botes
    zp = L * 0.12
    caja('bloque_popa', (0, yc + m(5.0), zp), (m(12.0), m(10.0), m(12.0)), buque, mat)
    caja('palo_popa', (0, yc + m(16.0), zp), (m(1.0), m(14.0), m(1.0)), buque, mat)
    caja('radar_popa', (0, yc + m(22.5), zp), (m(4.0), m(2.4), m(0.7)), buque, mat)
    for sg in (-1, 1):
        for dz in (-m(6.0), m(2.0)):
            elipsoide('bote', (sg * m(7.2), yc + m(7.0), zp + dz), (m(1.3), m(1.0), m(4.0)), buque, mat, seg=10, anillos=5)
    # LAS TORRES DE POPA: X por encima, Y en cubierta (miran a popa)
    zX, zY = L * 0.235, L * 0.30
    _barbeta(buque, mat, zX, yc, yc + m(3.0)); _torre(buque, mat, zX, yc + m(3.0), rev=True)
    _torre(buque, mat, zY, yc, rev=True)
    # LA GRUA del espejo (la de los hidroaviones), echada hacia popa
    g = caja('grua', (0, yc + m(7.0), L * 0.45), (m(0.9), m(14.0), m(0.9)), buque, mat)
    g.rotation_euler = (math.radians(28), 0, 0)
    # LA POSE DEL HUNDIMIENTO: escorado ~22° a babor (sube estribor: +x arriba) y la proa metida (sin la proa que
    # arranco el torpedo), un poco hundido entero
    buque.rotation_euler = (math.radians(-9), 0, math.radians(26))
    buque.location = (0, -m(5.5), 0)
    # LAS BALSAS alrededor, del lado de BABOR (el que baja) y por la popa — exageradas: a esta escala una de 2,8 m es un punto
    if balsas:
        R = importlib.util.spec_from_file_location('modelos_rescate_lib', os.path.join(AQUI, 'modelos_rescate.py'))
        MR = importlib.util.module_from_spec(R); R.loader.exec_module(MR)
        k = K_B * 2.2
        lugares = [(-0.13 * L, 0.20 * L, 30), (-0.19 * L, 0.05 * L, 160), (-0.16 * L, -0.12 * L, 250), (-0.24 * L, 0.30 * L, 80),
                   (-0.09 * L, 0.38 * L, 200), (-0.27 * L, -0.03 * L, 320), (0.02 * L, 0.52 * L, 120), (-0.33 * L, 0.18 * L, 10),
                   (-0.12 * L, -0.30 * L, 290), (0.14 * L, 0.46 * L, 45)]
        for i, (x, z, giro) in enumerate(lugares):
            piv = B._vacio(raiz, 'balsa_%d' % i)
            MR.balsa_salvavidas(piv, K)
            piv.scale = (k, k, k)
            piv.location = (x, -0.05 * k, z)
            piv.rotation_euler = (math.radians(6 * ((i % 3) - 1)), math.radians(giro), math.radians(5 * ((i % 2) * 2 - 1)))
    _cortar_agua(raiz, 0.0)
    return raiz


# LAS BALSAS DEL BELGRANO, DE CERCA (26/11, el autor: "otro diseño de balsas aca" — la hoja LAS BALSAS usaba la misma
# lamina del crucero): cinco balsas salvavidas (modelos_rescate.py, la de carpa con los naufragos asomados) juntas y a
# su tamaño, cada una con su ola (se inclinan distinto), cortadas en la linea del agua.
def balsas_grupo(T, K, humo=False):
    # (26/11, despues: "no parecen balsas, mejorar que parezcan carpas y dibujar un poco el agua"): la carpa mas ALTA (la
    # cupula estirada para arriba se lee como carpa y no como hongo), las bocas abiertas hacia la camara, y el MAR: crestas
    # de ola bajas y largas, cortadas en la linea del agua, que dejan sus curvas alrededor de las balsas
    R = importlib.util.spec_from_file_location('modelos_rescate_lib', os.path.join(AQUI, 'modelos_rescate.py'))
    MR = importlib.util.module_from_spec(R); R.loader.exec_module(MR)
    raiz = B._raiz(T, 'Balsas')
    mat = K['mat_cel']('mar', '#2a4a5a')
    lugares = [(0.0, 0.0, 275, 0.0), (-3.4, 2.2, 250, 0.06), (3.3, 1.6, 300, -0.05), (-0.6, 5.2, 265, 0.1)]
    for i, (x, z, giro, alza) in enumerate(lugares):
        piv = B._vacio(raiz, 'balsa_%d' % i)
        MR.balsa_salvavidas(piv, K)
        piv.scale = (1.0, 1.55, 1.0)
        piv.location = (x, alza - 0.15, z)
        piv.rotation_euler = (math.radians(6 * ((i % 3) - 1)), math.radians(giro), math.radians(5 * ((i % 2) * 2 - 1)))
    # LAS OLAS: cintas finas y onduladas que asoman apenas del agua — de arriba se leen como las lineas de un mar picado
    import bpy, bmesh
    for f, zf in enumerate((-2.6, -1.0, 0.7, 2.4, 4.1, 5.8, 7.4)):
        bm = bmesh.new(); arriba, abajo = [], []
        ph = f * 1.9
        xs = [-6.3 + k * 0.3 for k in range(43)]
        for xx in xs:
            zz = zf + 0.28 * math.sin(xx * 1.1 + ph) + 0.12 * math.sin(xx * 2.7 + ph * 0.5)
            abajo.append(bm.verts.new((xx, -0.02, zz))); arriba.append(bm.verts.new((xx, 0.07, zz)))
        for k in range(len(xs) - 1):
            mx = xs[k]
            if any(abs(mx - x) < 1.7 and abs(zf - z) < 1.9 for x, z, _, _ in lugares): continue   # (detras de una balsa no)
            bm.faces.new((abajo[k], abajo[k + 1], arriba[k + 1], arriba[k]))
        me = bpy.data.meshes.new('ola_%d' % f); bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new('ola_%d' % f, me); bpy.context.collection.objects.link(ob); ob.parent = raiz
        ob.data.materials.append(mat)
    # EL HUMO (26/11, la hoja LAS BALSAS: "como debe quedar el espacio con las balsas y el humo"): el marcador flotando al
    # lado de las balsas y la columna que sube y se abre, tirada por el viento hacia un costado
    if humo:
        mh = K['mat_cel']('humo', '#d8d8d8')
        hx, hz = 1.6, -1.6
        elipsoide('marcador', (hx, 0.05, hz), (0.22, 0.18, 0.22), raiz, mh, seg=10, anillos=5)
        for k in range(12):
            u = k / 11.0
            r = (0.35 + 1.0 * u) * (0.8 + 0.35 * abs(math.sin(k * 2.3)))
            x = hx + 2.8 * u * u + 0.45 * math.sin(k * 2.1) * u
            elipsoide('humo', (x, 0.35 + k * 0.55, hz - 0.5 * u + 0.35 * math.cos(k * 1.7) * u), (r * 1.15, r * 0.75, r), raiz, mh, seg=12, anillos=6)
    _cortar_agua(raiz, 0.0)
    return raiz


# LA GLASGOW Y LA BRILLIANT FRENTE A PUERTO ARGENTINO (29/11, el autor: "dibujar los dos buques britanicos y la bandera,
# Glasgow y Brilliant bombardeando desde el mar Puerto Argentino"): el TIPO 42 del juego (la Glasgow) tirando con su 4,5"
# —el fogonazo y la trayectoria de los proyectiles, de puntos, hasta la costa—, la BRILLIANT (Tipo 22 Batch 1: casco
# largo SIN CAÑON, los cuatro Exocet a proa, los dos Sea Wolf sextuples y la chimenea grande en el medio) un poco mas
# atras, la costa con las lomas, y en la popa de cada una la BANDERA (la White Ensign: la cruz de San Jorge).
# (Historico: el 12/5 la que bombardeaba era la Glasgow; la Brilliant, sin cañon, la escoltaba con el Sea Wolf.)
def _bandera(raiz, mat, x, y, z, k=1.0):
    caja('asta', (x, y + 0.35 * k, z), (0.03 * k, 0.7 * k, 0.03 * k), raiz, mat)
    caja('pano', (x, y + 0.55 * k, z + 0.28 * k), (0.012, 0.32 * k, 0.5 * k), raiz, mat)
    caja('cruz_v', (x + 0.012, y + 0.55 * k, z + 0.28 * k), (0.012, 0.32 * k, 0.07 * k), raiz, mat)
    caja('cruz_h', (x + 0.012, y + 0.55 * k, z + 0.28 * k), (0.012, 0.06 * k, 0.5 * k), raiz, mat)

def t22(T, K, padre):
    """La Brilliant: Tipo 22 Batch 1 (131 m), sin cañon."""
    raiz = padre
    Lb = B.L * 1.05
    franco, manga = 0.66, 1.15
    B.casco(raiz, B.pintura_casco(K, franco=franco), Lb, manga, franco, 0.05, 0.03)
    sup = K['mat_cel']('sup', B.GRIS_SUP)
    # los cuatro EXOCET a proa (las cajas de a pares, abiertas hacia adelante) y el SEA WOLF de proa
    for sg in (-1, 1):
        for k in (0, 1):
            caja('exocet', (sg * 0.16, franco + 0.12 + k * 0.13, -Lb * 0.36), (0.14, 0.12, 0.62), raiz, sup)
    caja('seawolf_proa', (0, franco + 0.22, -Lb * 0.25), (0.42, 0.30, 0.34), raiz, sup)
    # la isla: caseta, puente y el palo de proa
    caja('caseta', (0, franco + 0.22, -Lb * 0.06), (manga * 0.86, 0.44, Lb * 0.28), raiz, sup)
    caja('puente', (0, franco + 0.60, -Lb * 0.13), (manga * 0.62, 0.34, Lb * 0.12), raiz, sup)
    B.ventanal(raiz, K, 0, franco + 0.65, -Lb * 0.192, manga * 0.5)
    B.mastil(raiz, K, 0, franco + 0.78, -Lb * 0.10, 1.2, 'somier')
    # la CHIMENEA grande (Olympus y Tyne), ancha y baja
    B.chimenea(raiz, K, 0, franco + 0.44, Lb * 0.04, manga * 0.34, 0.95, 0.62, inclina=0.05)
    B.mastil(raiz, K, 0, franco + 0.44, Lb * 0.13, 0.95, 'barra')
    # el hangar con el SEA WOLF de popa arriba
    caja('hangar', (0, franco + 0.24, Lb * 0.24), (manga * 0.7, 0.48, Lb * 0.16), raiz, sup)
    caja('seawolf_popa', (0, franco + 0.62, Lb * 0.21), (0.40, 0.28, 0.32), raiz, sup)
    return raiz

def glasgow_brilliant(T, K):
    raiz = B._raiz(T, 'Glasgow y Brilliant')
    mat = K['mat_cel']('gris', '#6a7378')
    # LA COSTA: Puerto Argentino al fondo (hacia -x): las casitas en la orilla y las lomas atras
    XC = -11.0
    for i, (zz, h, w, dx) in enumerate([(-9.5, 1.3, 2.6, 0), (-6.0, 2.2, 3.0, -1.2), (-1.5, 1.6, 2.8, -0.6), (2.5, 2.6, 3.2, -1.6), (6.5, 1.5, 2.6, -0.4)]):
        elipsoide('loma', (XC - 2.4 + dx, -0.3, zz), (2.4, h, w), raiz, mat, seg=18, anillos=8)
    for k in range(9):
        zz = -5.0 + k * 0.9; hh = 0.28 + (k % 3) * 0.08
        caja('casa', (XC + 0.4 + (k % 2) * 0.5, hh / 2, zz), (0.45, hh, 0.55), raiz, mat)
        caja('techo', (XC + 0.4 + (k % 2) * 0.5, hh + 0.06, zz), (0.5, 0.12, 0.6), raiz, mat)
    # LA GLASGOW, adelante (estribor a la camara, la proa hacia -z) y su bandera en la popa
    g = B._vacio(raiz, 'glasgow')
    B.t42(T, K, padre=g)
    _bandera(g, mat, 0, 0.62, B.L * 0.44, 2.2)
    # EL FOGONAZO del 4,5" (la torreta mira a la costa: -x) y LA TRAYECTORIA de los proyectiles, de puntos, en arco
    x0, y0, z0 = -0.6, 0.95, -B.L * 0.33
    elipsoide('fogonazo', (x0 - 0.3, y0, z0), (0.4, 0.2, 0.2), g, mat, seg=10, anillos=6)
    xc, zc = XC + 0.6, -1.0
    for i in range(1, 22):
        u = i / 22.0
        x = x0 + (xc - x0) * u; z = z0 + (zc - z0) * u; y = y0 + 3.6 * 4 * u * (1 - u)
        elipsoide('obus', (x, y, z), (0.07, 0.07, 0.07), g, mat, seg=6, anillos=4)
    for k in range(3):
        elipsoide('impacto', (xc + (k - 1) * 0.4, 0.5 + k * 0.35, zc + (k - 1) * 0.6), (0.35, 0.45 + k * 0.15, 0.35), raiz, mat, seg=10, anillos=6)
    # LA BRILLIANT, mas atras (hacia la costa) y corrida hacia popa: las dos se ven enteras
    b = B._vacio(raiz, 'brilliant')
    t22(T, K, b)
    _bandera(b, mat, 0, 0.66, B.L * 1.05 * 0.44, 2.2)
    b.location = (-4.0, 0, 7.5)
    _cortar_agua(raiz, 0.0)
    return raiz


# EL SEA CAT Y EL SEA WOLF (29/11, el autor: "graficar el Sea Wolf y el Sea Cat y poner la diferencia"): a la izquierda el
# SEA CAT (de los '60: corto y gordo, alas grandes en cruz, sobre su lanzador de cuatro rieles, guiado a mano por un operador)
# y a la derecha el SEA WOLF (1979: largo y fino, aletas chicas, el lanzador de SEIS cajas, guiado solo por radar), uno
# saliendo. A escala entre ellos (1,48 m y 1,9 m)
def _misil(nombre, raiz, mat, x, y, z, largo, r, alas, alas_z, giro=0.0):
    piv = B._vacio(raiz, nombre)
    est = [(-largo / 2, 0.02, 0.02, 0), (-largo / 2 + r * 2.2, r, r, 0), (largo / 2, r, r, 0)]
    loft(nombre + '_cuerpo', est, piv, mat, n=12, expo=2.0, cerrar=(True, True))
    for a in (math.pi / 4, -math.pi / 4):
        for (zc, env, cuerda) in ((alas_z, alas, largo * 0.22), (largo * 0.42, r * 2.6, largo * 0.10)):
            f = caja(nombre + '_ala', (0, 0, 0), (env * 2, 0.012, cuerda), piv, mat)
            f.rotation_euler = (0, 0, a); f.location = (0, 0, zc)
    piv.location = (x, y, z); piv.rotation_euler = (giro, 0, 0)
    return piv

def seawolf_seacat(T, K):
    raiz = B._raiz(T, 'Sea Cat y Sea Wolf')
    mat = K['mat_cel']('gris', '#6a7378')
    k = 1.0
    # EL SEA CAT: el pedestal, la mesa giratoria y los cuatro rieles con sus misiles (de a dos por lado)
    caja('cat_pedestal', (-2.2, 0.35, 0), (0.5, 0.7, 0.5), raiz, mat)
    caja('cat_mesa', (-2.2, 0.75, 0), (1.3, 0.12, 0.5), raiz, mat)
    for sx in (-1, 1):
        for sy in (0, 1):
            _misil('seacat', raiz, mat, -2.2 + sx * 0.42, 0.95 + sy * 0.42, 0, 1.48 * k, 0.095 * k, 0.32 * k, 0.05, giro=0.45)
    # EL SEA WOLF: la caja del lanzador sextuple (2 x 3 celdas) y un misil SALIENDO, mas largo y fino
    caja('wolf_base', (1.8, 0.35, 0), (0.6, 0.7, 0.6), raiz, mat)
    caja('wolf_caja', (1.8, 1.05, -0.1), (1.0, 0.7, 2.0), raiz, mat)
    for cx in (-1, 0, 1):
        for cy in (0, 1):
            caja('wolf_celda', (1.8 + cx * 0.31, 0.86 + cy * 0.36, -1.11), (0.27, 0.3, 0.02), raiz, mat)
    _misil('seawolf', raiz, mat, 1.8, 2.3, -1.9, 1.9 * k, 0.09 * k, 0.15 * k, 0.1, giro=0.6)
    return raiz

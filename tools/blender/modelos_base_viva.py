# LA BASE VIVA (25/12/2026, el autor: "despegar normal, ambientar espacio con cosas y soldados haciendo cosas"): la gente y las cosas que
# rodean la pista de la BAM Malvinas mientras despegas en LAS ISLAS. Las usa systems/islas/base3d.js. Los conscriptos son los de
# modelos_soldados.py en poses nuevas; los mecanicos, el mismo cuerpo con mameluco, gorro de lana y orejeras. Todo mira hacia -x.
#   python3 tools/blender/modelos_base_viva.py [nombre ...]     exporta todas (o esas) a assets/mallas/<nombre>.js
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
GENTE = {'bv_senal_0': 800, 'bv_senal_1': 800, 'bv_senal_2': 800, 'bv_mec_0': 700, 'bv_mec_1': 700, 'bv_mec_corre_0': 700, 'bv_mec_corre_2': 700, 'bv_mec_corre_4': 700,
         'bv_saluda_0': 760, 'bv_saluda_1': 760, 'bv_pala_0': 800, 'bv_pala_1': 800, 'bv_mira': 700}
COSAS = {'bv_cisterna': 1700, 'bv_camion': 1600, 'bv_bombas': 800, 'bv_aa20': 1500, 'bv_torre': 1500, 'bv_tambores': 700, 'bv_pozo': 500, 'bv_jeep': 900}
if __name__ == '__main__':
    import subprocess
    from concurrent.futures import ThreadPoolExecutor
    TODAS = {**GENTE, **COSAS}
    def una(n):
        out = os.path.join(AQUI, '..', '..', 'assets', 'mallas', n + '.js')
        r = subprocess.run(['/Applications/Blender.app/Contents/MacOS/Blender', '--background', '--factory-startup', '--python', os.path.join(AQUI, 'exportar_malla.py'), '--',
                            '--modulo', 'base_viva', '--modelo', n, '--k', '1', '--out', out, '--max-tris', str(TODAS[n])], capture_output=True, text=True)
        ok = 'EXPORTADO' in r.stdout
        return n, ok, next((l for l in r.stdout.splitlines()[::-1] if l.startswith('TRIANGULOS')), ''), '' if ok else (r.stdout + r.stderr)[-900:]
    with ThreadPoolExecutor(max_workers=5) as ex:
        for n, ok, t, e in ex.map(una, sys.argv[1:] or list(TODAS)): print('OK   ' if ok else 'FALLO', n.ljust(20), t, e, flush=True)
    sys.exit()

import importlib.util, math
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
BA = _mod('bv_batalla', 'modelos_batalla.py')
SO, CA, TI, V, YC = BA.SO, BA.CA, BA.TI, BA.V, BA.YC
vacio, pieza, bloque, hueso, elipsoide = SO.vacio, SO.pieza, SO.bloque, SO.hueso, SO.elipsoide
PARADO = [(-.10, 0), (.12, 0)]

# ---------------- los mecanicos: mameluco gris azulado, gorro de lana, orejeras; sin casco ni mochila ----------------
MEC = dict(arg_U='#4d5a6b', arg_UL='#5c6a7c', arg_UD='#3f4a59', arg_GEAR='#33383d')
def _gorro(padre, m, x, y, z=0.0):
    b = SO._K_MEC['mat_cel']; elipsoide('gorro', (x + .02, y + .04, z), (.165, .13, .16), padre, b('gorro', '#7a3b2c'), seg=12, anillos=7)
    for s in (-1, 1): elipsoide('orejera', (x + .02, y - .06, z + s * .165), (.065, .075, .04), padre, b('orejera', '#d8a72c'), seg=10, anillos=5)
def mecanico(f):
    def h(T, K):
        mat = K['mat_cel']; K2 = dict(K); K2['mat_cel'] = lambda n, c, *a: mat(('mec_' + n) if n in MEC else n, MEC.get(n, c), *a)
        SO._K_MEC = K2; cas, blo = SO.casco_m1, SO.bloque
        SO.casco_m1 = _gorro; SO.bloque = lambda n, *a, **k: None if n == 'mochila' else blo(n, *a, **k)
        try: return f(T, K2)
        finally: SO.casco_m1, SO.bloque = cas, blo
    return h
def _paletas(tr, K, manos, afuera):
    for (x, y, z), (dx, dy, dz) in zip(manos, afuera):
        hueso('mango', tr, K['mat_cel']('mango', '#2b2b26'), (x, y, z), (x + dx * .22, y + dy * .22, z + dz * .22), .02, .02, seg=5)
        elipsoide('paleta', (x + dx * .40, y + dy * .40, z + dz * .40), (.05, .20, .20), tr, K['mat_cel']('paleta', '#e2562a'), seg=12, anillos=6)
def _senal(manos, afuera):
    def f(T, K):
        g = BA._g(T, 'arg'); tr, m = BA.hombre(g, K, 'arg', 1.0, -.02, PARADO, manos); _paletas(tr, K, manos, afuera); return g
    return mecanico(f)
bv_senal_0 = _senal([(-.12, YC + .50, -.42), (-.12, YC + .50, .42)], [(0, .9, -.4), (0, .9, .4)])        # los dos brazos arriba
bv_senal_1 = _senal([(-.12, YC + .02, -.80), (-.12, YC + .02, .80)], [(0, .1, -1), (0, .1, 1)])          # abiertos
bv_senal_2 = _senal([(-.70, YC + .02, -.30), (-.05, YC - .55, .34)], [(-1, .05, -.1), (0, -1, .1)])      # ¡dale!: el brazo adelante
bv_mec_0 = mecanico(lambda T, K: (lambda g: (BA.hombre(g, K, 'arg', .96, .34, [(-.22, 0), (.20, 0)], [(-.48, YC - .16, -.12), (-.46, YC - .22, .14)]), g)[1])(BA._g(T, 'arg')))
bv_mec_1 = mecanico(lambda T, K: (lambda g: (BA.hombre(g, K, 'arg', .92, .44, [(-.22, 0), (.20, 0)], [(-.50, YC - .02, -.16), (-.42, YC - .30, .10)]), g)[1])(BA._g(T, 'arg')))
for _p in '024': globals()['bv_mec_corre_' + _p] = mecanico((lambda p: lambda T, K: _calza(T, K, p))(_p))
def _calza(T, K, p):
    # se lleva las calzas de las ruedas
    c = SO.fal; SO.fal = lambda *a, **k: None
    try: g = SO.soldado_corre(T, K, p, '0', 'arg')
    finally: SO.fal = c
    pieza('calza', g, K['mat_cel']('calza', '#d8b12c'), (.34, .16, .20), (-.36, .95, .22), (0, .2, .2)); return g

# ---------------- los conscriptos ----------------
def _saluda(T, K, p):
    # el brazo bien arriba, que va y viene
    z = -.62 if p == '0' else -.16; g = BA._g(T, 'arg'); BA.hombre(g, K, 'arg', 1.0, -.06, PARADO, [(-.08, YC + .58, z), (-.05, YC - .60, .30)]); return g
def _pala(T, K, p):
    ma = [(-.50, YC - .42, -.10), (-.22, YC - .18, .16)] if p == '0' else [(-.52, YC + .02, -.14), (-.20, YC - .12, .18)]
    g = BA._g(T, 'arg'); tr, m = BA.hombre(g, K, 'arg', .90, .50 if p == '0' else .16, [(-.30, 0), (.26, 0)], ma)
    a, b = V(ma[1]), V(ma[0]); d = (b - a).normalized(); f = b + d * .62
    hueso('cabo', tr, K['mat_cel']('cabo', '#8a6a3a'), tuple(a - d * .25), tuple(f), .025, .025, seg=5); elipsoide('hoja', tuple(f + d * .12), (.15, .05, .13), tr, K['mat_cel']('hoja_p', '#6f746e'), seg=8, anillos=5)
    if p == '1': elipsoide('tierra', tuple(f + V((-.05, .10, 0))), (.17, .09, .15), tr, K['mat_cel']('tierra_p', '#5b4630'), seg=8, anillos=5)
    return g
for _p in '01':
    globals()['bv_saluda_' + _p] = BA._casco((lambda p: lambda T, K: _saluda(T, K, p))(_p)); globals()['bv_pala_' + _p] = BA._casco((lambda p: lambda T, K: _pala(T, K, p))(_p))
def _mira(T, K):
    # parado, las manos en los bolsillos de la parka, muerto de frio
    g = BA._g(T, 'arg'); BA.hombre(g, K, 'arg', 1.0, .06, PARADO, [(-.16, YC - .42, -.16), (-.16, YC - .42, .16)]); return g
bv_mira = BA._casco(_mira)

# ---------------- las cosas ----------------
def _mb(T, K, nombre, caja):
    """El camion con trompa (tipo Mercedes 1114 del Ejercito): trompa, cabina, chasis y lo que lleva atras. Mira hacia -x."""
    g = vacio(T, nombre); v = K['mat_cel']('mb', '#5b6247'); v2 = K['mat_cel']('mb2', '#6d7456'); o = K['mat_cel']('mb_n', '#23261f'); vid = K['mat_cel']('vidrio_mb', '#9fb4b8')
    bloque('chasis', g, o, (.3, .72, 0), (6.6, .22, .95), bisel=.02)
    bloque('trompa', g, v2, (-2.75, 1.22, 0), (1.35, .78, 1.45), bisel=.14); pieza('parrilla', g, o, (.05, .48, .95), (-3.44, 1.18, 0)); bloque('paragolpes', g, o, (-3.55, .72, 0), (.16, .24, 2.2), bisel=.02)
    bloque('cabina', g, v, (-1.45, 1.62, 0), (1.45, 1.62, 2.15), bisel=.10); pieza('parabrisas', g, vid, (.05, .58, 1.80), (-2.17, 1.98, 0), (0, 0, -.08))
    for s in (-1, 1):
        elipsoide('faro', (-3.46, 1.18, s * .60), (.05, .13, .13), g, K['mat_cel']('faro', '#e8dfae'), seg=10, anillos=5); pieza('ventanilla', g, vid, (.72, .48, .04), (-1.5, 1.98, s * 1.07))
        bloque('guarda', g, v, (-2.75, 1.16, s * .95), (1.25, .12, .46), bisel=.05)
        for x in (-2.72, 1.55, 2.65):
            e = vacio(g, 'r', (x, 0, 0), (0, math.pi / 2, 0)); TI.rueda(e, K, s * .98, .50, 0, .50, .34)
    caja(g, K, v, v2, o); return g
def _c_cisterna(g, K, v, v2, o):
    hueso('tanque', g, v2, (-.55, 1.75, 0), (3.55, 1.75, 0), .95, .95, seg=16)
    for x in (-.55, 1.5, 3.55): hueso('aro', g, v, (x - .05, 1.75, 0), (x + .05, 1.75, 0), .99, .99, seg=16)
    pieza('pasarela', g, o, (3.6, .05, .5), (1.5, 2.72, 0)); bloque('tapa', g, o, (1.5, 2.78, 0), (.5, .16, .5), bisel=.03)
    for s in (-1, 1): pieza('franja', g, K['mat_cel']('franja_c', '#d2b33c'), (3.2, .16, .02), (1.5, 1.75, s * .965))
    bloque('bomba', g, o, (3.75, 1.0, 0), (.4, .6, 1.2), bisel=.03)
    pts = [(3.9, 1.1, .5), (4.5, .10, .9), (5.6, .06, .2), (6.8, .06, .9)]
    for a, b in zip(pts, pts[1:]): hueso('manguera', g, o, a, b, .06, .06, seg=6)
def _c_lona(g, K, v, v2, o):
    bloque('piso', g, v, (1.55, 1.02, 0), (4.1, .16, 2.3), bisel=.02); l = K['mat_cel']('lona_mb', '#77754f')
    for s in (-1, 1): bloque('baranda', g, v2, (1.55, 1.35, s * 1.12), (4.1, .55, .08), bisel=.01)
    bloque('lona', g, l, (1.45, 2.18, 0), (3.9, 1.35, 2.22), bisel=.28); pieza('boca', g, K['mat_cel']('boca_l', '#1c1b14'), (.04, .95, 1.75), (3.42, 2.05, 0))
bv_cisterna = lambda T, K: _mb(T, K, 'cisterna', _c_cisterna)
bv_camion = lambda T, K: _mb(T, K, 'camion', _c_lona)
def bv_bombas(T, K):
    # el carrito con dos bombas de 250
    g = vacio(T, 'bombas'); o = K['mat_cel']('car', '#c9a02c'); n = K['mat_cel']('car_n', '#23241f'); b = K['mat_cel']('bomba_v', '#59633f')
    for z in (-.42, .42): pieza('larguero', g, o, (2.6, .10, .08), (0, .46, z))
    for x in (-.9, .9):
        pieza('trav', g, o, (.10, .10, 1.0), (x, .46, 0)); e = vacio(g, 'r', (x, 0, 0), (0, math.pi / 2, 0))
        for s in (-1, 1): TI.rueda(e, K, s * .58, .26, 0, .26, .14)
    hueso('lanza', g, o, (-1.3, .46, 0), (-2.3, .22, 0), .04, .04, seg=5)
    for z in (-.30, .30):
        elipsoide('bomba', (-.05, .76, z), (1.0, .22, .22), g, b, seg=14, anillos=9); hueso('cola', g, b, (.70, .76, z), (1.12, .76, z), .13, .17, seg=8)
        hueso('banda', g, K['mat_cel']('banda_b', '#d9b93a'), (-.62, .76, z), (-.54, .76, z), .19, .20, seg=12)
        for a in (0, math.pi / 2): pieza('aleta', g, n, (.30, .50, .03), (1.02, .76, z), (a + .78, 0, 0))
    return g
def _aa20(T, K):
    # el bitubo de 20 mm en su pozo de bolsas, con el que tira y el que alcanza la municion
    g = vacio(T, 'aa'); v = K['mat_cel']('aa_v', '#4c5438'); n = K['mat_cel']('aa_n', '#1c1e18'); TI.arco_bolsas(g, K, 2.7, math.pi * .30, math.pi * 1.70, 18, 3)
    for a in (0, 2.1, 4.2): hueso('pata', g, n, (0, .45, 0), (math.cos(a) * 1.1, .05, math.sin(a) * 1.1), .07, .05, seg=5)
    hueso('pie', g, v, (0, .2, 0), (0, .95, 0), .22, .18, seg=10); bloque('cuna', g, v, (.05, 1.15, 0), (1.0, .34, .62), bisel=.04); bloque('asiento', g, n, (.95, .85, 0), (.36, .10, .42), bisel=.02)
    for z in (-.16, .16): hueso('cano', g, n, (-.35, 1.22, z), (-2.75, 2.05, z), .05, .035, seg=7); hueso('boca', g, n, (-2.75, 2.05, z), (-2.95, 2.12, z), .06, .06, seg=7)
    for s in (-1, 1): bloque('tambor', g, v, (.0, 1.18, s * .50), (.46, .46, .30), bisel=.06)
    h = vacio(g, 'uno', (.95, 0, 0)); BA.hombre(h, K, 'arg', .92, .10, [(-.45, .1), (-.40, .1)], [(-.45, YC - .12, -.20), (-.45, YC - .12, .20)])
    SO.soldado_rodilla(vacio(g, 'dos', (.9, 0, 1.45), (0, .5, 0)), K, 'arg'); return g
bv_aa20 = BA._casco(_aa20)
def bv_torre(T, K):
    # el edificio del aeropuerto: el cuerpo bajo blanco de techo rojo y la torre chata de control encima, con bolsas de arena
    g = vacio(T, 'torre'); w = K['mat_cel']('tw', '#d9d6c8'); w2 = K['mat_cel']('tw2', '#bdb9a8'); r = K['mat_cel']('tr', '#8a4032'); n = K['mat_cel']('tn', '#2a2f31'); vid = K['mat_cel']('tv', '#7fa0a8')
    bloque('cuerpo', g, w, (0, 1.6, 0), (6.5, 3.2, 17), bisel=.04); bloque('techo', g, r, (0, 3.32, 0), (7.1, .28, 17.6), bisel=.05); bloque('zocalo', g, w2, (0, .22, 0), (6.7, .44, 17.2), bisel=.02)
    for i in range(7):
        z = -7.2 + i * 2.4
        if i != 3: pieza('marco', g, w2, (.06, 1.25, 1.55), (-3.27, 1.85, z)); pieza('vidrio', g, vid, (.06, 1.05, 1.35), (-3.31, 1.85, z))
        else: pieza('puerta', g, n, (.06, 2.2, 1.5), (-3.29, 1.25, z))
    bloque('fuste', g, w, (.6, 4.6, 3.2), (3.9, 2.5, 4.2), bisel=.04); bloque('cabina', g, vid, (.6, 6.7, 3.2), (4.3, 1.5, 4.6), bisel=.05)
    for x in (-1.55, 2.75):
        for z in (.9, 3.2, 5.5): pieza('parante', g, w, (.14, 1.55, .14), (x, 6.7, z))
    bloque('tapa', g, r, (.6, 7.6, 3.2), (4.9, .26, 5.2), bisel=.05); hueso('antena', g, n, (1.2, 7.7, 2.4), (1.2, 11.2, 2.4), .05, .02, seg=5); hueso('antena', g, n, (0, 7.7, 4.4), (0, 9.8, 4.4), .04, .02, seg=5)
    TI.bolsas(g, K, [(-3.75, .18 + .30 * j, -6.4 + i * .62 + (j % 2) * .3) for j in range(4) for i in range(9)]) if False else None
    for j in range(4):
        for i in range(8): bloque('bolsa', g, K['mat_cel']('bol%d' % ((i + j) % 2), ('#8a7c58', '#a4956e')[(i + j) % 2]), (-3.85, .16 + .28 * j, -6.6 + i * .66 + (j % 2) * .33), (.42, .27, .64), bisel=.07)
    return g
def bv_tambores(T, K):
    # los tambores de 200 litros: seis parados y dos tirados
    g = vacio(T, 'tb'); c = [K['mat_cel']('tb%d' % i, h) for i, h in enumerate(('#6b3a2a', '#4f5a3c', '#3b5668'))]
    for i, (x, z) in enumerate(((0, 0), (.66, .05), (.32, .62), (-.35, .60), (-.66, .02), (.98, .66))): hueso('t', g, c[i % 3], (x, 0, z), (x, .88, z), .30, .30, seg=12); hueso('a', g, c[(i + 1) % 3], (x, .42, z), (x, .46, z), .315, .315, seg=12)
    for i, (x, z, a) in enumerate(((-1.4, .5, .4), (1.7, -.3, 1.3))): hueso('t', g, c[i], (x, .30, z), (x + math.cos(a) * .88, .30, z + math.sin(a) * .88), .30, .30, seg=12)
    return g
def bv_pozo(T, K):
    # el pozo de bomba que estan tapando: el anillo de tierra y la pila al lado
    g = vacio(T, 'pz'); BA.RE.crater(g, K, 1.9); elipsoide('pila', (2.9, .1, .9), (1.25, .75, 1.0), g, K['mat_cel']('pila_t', '#6a5238'), seg=12, anillos=7); return g
bv_jeep = lambda T, K: CA.landrover(T, K)

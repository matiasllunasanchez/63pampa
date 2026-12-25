# LA GENTE Y LAS COSAS DE LAS BATALLAS EN TIERRA (25/12/2026, el autor: "Mete mas variedad de soldados armas vehiculos destructibles
# estructuras"). Las usa systems/islas/batalla3d.js. Los hombres son los de modelos_soldados.py (cabezas, uniformes y colores aprobados) en
# poses nuevas; la mano y el pie se ponen donde agarran y la articulacion sale de la cuenta. Todo mira hacia -x (el Gazelle, hacia -z).
#   python3 tools/blender/modelos_batalla.py [nombre ...]     exporta todas (o esas) a assets/mallas/<nombre>.js, varias a la vez
# QUE HUBO DE VERDAD (docs/historia/BATALLAS_TIERRA.md): los Gazelle derribados, el cañon sin retroceso de 105 y los morteros de 81. El
# Scimitar estuvo en la guerra; en este combate, no consta. El resto (Land Rover, galpon, corral, turba) es ambiente.
import os, sys
AQUI = os.path.dirname(os.path.abspath(__file__))
SOLDADOS = {**{'bt_%s_%s' % (p, b): 620 for b in ('brit', 'arg') for p in ('apunta', 'rod', 'mag', 'radio', 'jefe', 'caido')},
            **{'bt_cam_%s_%s' % (b, p): 1300 for b in ('brit', 'arg') for p in ('0', '3')}, 'bt_mort_brit': 1500, 'bt_mort_arg': 1500, 'bt_csr_arg': 1700, 'bt_tubo_brit': 700}
COSAS = {'bt_scimitar': 1100, 'bt_scimitar_rota': 1200, 'bt_landrover': 900, 'bt_landrover_rota': 900, 'bt_gazelle_rota': 1300, 'bt_galpon': 1300,
         'bt_galpon_rota': 1000, 'bt_corral': 1400, 'bt_turba': 700, 'bt_cajones': 300, 'bt_nido': 900}
if __name__ == '__main__':
    import subprocess
    from concurrent.futures import ThreadPoolExecutor
    TODAS = {**SOLDADOS, **COSAS}
    def una(n):
        out = os.path.join(AQUI, '..', '..', 'assets', 'mallas', n + '.js')
        r = subprocess.run(['/Applications/Blender.app/Contents/MacOS/Blender', '--background', '--factory-startup', '--python', os.path.join(AQUI, 'exportar_malla.py'), '--',
                            '--modulo', 'batalla', '--modelo', n, '--k', '1', '--out', out, '--max-tris', str(TODAS[n])], capture_output=True, text=True)
        ok = 'EXPORTADO' in r.stdout
        return n, ok, next((l for l in r.stdout.splitlines()[::-1] if l.startswith('TRIANGULOS')), ''), '' if ok else (r.stdout + r.stderr)[-900:]
    with ThreadPoolExecutor(max_workers=6) as ex:
        for n, ok, t, e in ex.map(una, sys.argv[1:] or list(TODAS)): print('OK   ' if ok else 'FALLO', n.ljust(20), t, e, flush=True)
    sys.exit()

import importlib.util, math
from mathutils import Vector
def _mod(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m
SO, CA, HE, RE = (_mod('bt_' + n, 'modelos_%s.py' % n) for n in ('soldados', 'campo', 'helos', 'restos'))
TI = SO.TI
vacio, pieza, bloque, hueso, elipsoide = SO.vacio, SO.pieza, SO.bloque, SO.hueso, SO.elipsoide
YC = SO.Y_HOMBRO - SO.Y_CADERA
V = Vector

def _medio(a, c, l1, l2, polo):
    a, c = V(a), V(c); d = c - a; L = min(d.length, (l1 + l2) * .995); d.normalize()
    x = (l1 * l1 - l2 * l2 + L * L) / (2 * L); h = math.sqrt(max(0, l1 * l1 - x * x)); p = V(polo) - d * V(polo).dot(d); p.normalize()
    return a + d * x + p * h, a + d * L

def hombre(g, K, bando, cadera, inclina, pies, manos, armas=None):
    """Un hombre: `cadera` su altura, `inclina` el tronco hacia adelante, `pies` [(x, y)] y `manos` [(x, y, z)] (del tronco) de cada lado (-z, +z)."""
    m = SO._mats(K, bando); f, ft, yc = SO._cuerpo_parado(bando); e = SO.LEGIBLE
    tr = vacio(g, 'tronco', (0, cadera, 0), (0, 0, inclina)); SO._torso(tr, m, K, bando, f, ft, yc)
    for lado, mano in zip((-1, 1), manos):
        tono = m['UL'] if lado < 0 else m['U']; h = (0, yc - .02, lado * SO.ANCHO * .42 * f)
        codo, fin = _medio(h, mano, SO.BRAZO, SO.ANTEBRAZO, (.3, -1, lado * .5))
        hueso('brazo', tr, tono, h, tuple(codo), .065 * f * e, .055 * f * e); hueso('ante', tr, tono, tuple(codo), tuple(fin), .055 * f * e, .045 * f * e)
        elipsoide('mano', tuple(fin), (.05, .05, .05), tr, m['SKIN'], seg=6, anillos=4)
    for lado, (px, py) in zip((-1, 1), pies):
        c = (0, cadera, lado * SO.ANCHO * .24 * f); rod, fin = _medio(c, (px, py + .06, lado * .15), SO.MUSLO, SO.PIERNA, (-1, -.25, 0))
        hueso('muslo', g, m['UD'], c, tuple(rod), .085 * f * e, .07 * f * e); hueso('pierna', g, m['UD'], tuple(rod), tuple(fin), .07 * f * e, .055 * f * e)
        pieza('bota', g, m['BOOT'], (.24, .10, .13), (fin.x - .04, fin.y - .03, fin.z))
    return tr, m

def _g(T, bando): return vacio(T, 'gente', escala=SO.ESC_ARG if bando == 'arg' else 1.0)
Z = -.13
def _apunta(T, K, b):
    g = _g(T, b); tr, m = hombre(g, K, b, .98, .10, [(-.28, 0), (.24, 0)], [(-.16, YC - .08, Z), (-.50, YC - .06, Z)])
    SO.fal(tr, m, V((.10, YC - .06, Z)), V((-.90, YC + .02, Z))); return g
def _jefe(T, K, b):
    # el que manda: parado, el brazo estirado señalando y el fusil colgando de la otra mano
    g = _g(T, b); tr, m = hombre(g, K, b, 1.0, -.04, [(-.16, 0), (.18, 0)], [(-.62, YC + .16, -.20), (-.05, -.02, .27)])
    SO.fal(tr, m, V((.28, .10, .29)), V((-.55, -.16, .29))); return g
def _radio(T, K, b):
    g = SO.soldado_rodilla(T, K, b); neg = K['mat_cel']('radio_n', '#23261d')
    bloque('radio', g, K['mat_cel']('radio', '#4a5038'), (.34, .98, 0), (.22, .50, .36), bisel=.03)
    hueso('antena', g, neg, (.40, 1.2, .1), (.62, 2.75, .14), .022, .010, seg=4); return g
def _mag(T, K, b):
    # cuerpo a tierra con la ametralladora en su bipode y la cinta
    g = SO.soldado_tierra(T, K, '0', b); n = K['mat_cel']('mag', '#17190f'); br = K['mat_cel']('cinta', '#c09a48'); y = .30
    hueso('cajon', g, n, (-.42, y, Z), (-1.05, y + .02, Z), .07, .06, seg=6); hueso('cano', g, n, (-1.0, y + .02, Z), (-1.75, y + .05, Z), .035, .03, seg=6)
    for z in (-.18, .18): hueso('bipode', g, n, (-1.42, y + .03, Z), (-1.50, 0, Z + z), .02, .02, seg=4)
    bloque('caja', g, K['mat_cel']('caja_mun', '#4c5134'), (-.78, .10, Z - .30), (.26, .20, .16), bisel=.01); hueso('cinta', g, br, (-.76, .20, Z - .28), (-.76, y, Z - .05), .03, .03, seg=4); return g
def _caido(T, K, b, g=None, y=0.0, arma=True):
    # tendido boca arriba, sin sangre: los brazos abiertos y el fusil al lado
    g = g or _g(T, b); m = SO._mats(K, b); Y = .15 + y
    elipsoide('cuerpo', (0, Y, 0), (.46, .13, .23), g, m['U'], seg=14, anillos=8)
    for s, x1, z1 in ((-1, 1.12, -.30), (1, 1.05, .16)): hueso('pierna', g, m['UD'], (.30, Y, s * .10), (x1, Y - .05, z1), .105, .075); pieza('bota', g, m['BOOT'], (.12, .20, .12), (x1 + .03, Y, z1))
    for s, x1, z1 in ((-1, -.42, -.62), (1, .22, .52)): hueso('brazo', g, m['UL'], (-.34, Y, s * .20), (x1, Y - .07, z1 if arma else s * .27), .08, .055)
    elipsoide('cabeza', (-.62, Y + .02, 0), (.12, .11, .10), g, m['SKIN'], seg=10, anillos=6)
    if b == 'arg': SO.casco_m1(g, m, -.72, Y + .06)
    else: SO.boina(g, K, 'verde', -.72, Y + .05)
    if arma: SO.fal(g, m, V((.45, .05, .62)), V((-.45, .05, .80)))
    return g
def _cam(T, K, b, p):
    # dos camilleros al trote y el herido en la camilla
    g = vacio(T, 'camilla')
    for x in (-1.25, 1.25): SO.soldado_corre(vacio(g, 'c', (x, 0, 0)), K, p if x < 0 else str((int(p) + 3) % 6), '0', b)
    for z in (-.30, .30): hueso('vara', g, K['mat_cel']('vara', '#6a5230'), (-1.25, .92, z), (1.25, .92, z), .03, .03, seg=5)
    bloque('lona', g, K['mat_cel']('lona_cam', '#8f8a66'), (0, .92, 0), (1.9, .04, .58), bisel=.01); _caido(T, K, b, vacio(g, 'h'), .82, False); return g
def _tubo(T, K, b):
    g = _g(T, b); tr, m = hombre(g, K, b, .60, .06, [(-.42, 0), (.50, 0)], [(-.20, YC - .12, Z), (-.48, YC - .06, Z)])
    n = K['mat_cel']('tubo', '#3c4229'); hueso('tubo', tr, n, (.62, YC + .02, Z - .05), (-.80, YC + .10, Z - .05), .085, .085, seg=10); hueso('campana', tr, n, (.60, YC + .02, Z - .05), (.80, YC, Z - .05), .08, .14, seg=10); return g
def _mort(T, K, b):
    g = vacio(T, 'mortero'); n = K['mat_cel']('mort', '#2c3022'); c = K['mat_cel']('proy', '#6d6a3e')
    elipsoide('base', (.25, .05, 0), (.34, .05, .34), g, n, seg=12, anillos=4); hueso('tubo', g, n, (.25, .08, 0), (-.45, 1.45, 0), .085, .075, seg=10)
    for z in (-.42, .42): hueso('pata', g, n, (-.28, 1.12, 0), (-.72, 0, z), .035, .03, seg=5)
    h = vacio(g, 'uno', (.10, 0, .85), (0, math.pi / 2 + .5, 0)); hombre(h, K, b, .92, .18, [(-.22, 0), (.28, 0)], [(-.36, YC + .25, -.10), (-.36, YC + .25, .10)]); hueso('granada', h, c, (-.38, 1.55, 0), (-.38, 1.95, 0), .08, .03, seg=8)
    SO.soldado_rodilla(vacio(g, 'dos', (.75, 0, -.95), (0, -.5, 0)), K, b)
    bloque('cajon', g, K['mat_cel']('caja_mun', '#4c5134'), (1.35, .16, .35), (.7, .32, .4), bisel=.02); return g
def bt_csr_arg(T, K):
    # el cañon sin retroceso de 105: el caño larguisimo, la culata con sus toberas, la cureña con dos ruedas, y sus dos hombres
    g = vacio(T, 'csr'); v = K['mat_cel']('csr', '#4d553c'); n = K['mat_cel']('csr_n', '#262a1e'); y = 1.05
    hueso('cano', g, v, (.35, y, 0), (-2.55, y + .16, 0), .085, .070, seg=10); hueso('recamara', g, v, (1.0, y - .03, 0), (.25, y, 0), .15, .13, seg=12); hueso('tobera', g, n, (1.28, y - .05, 0), (1.0, y - .03, 0), .19, .13, seg=12)
    for z in (-.55, .55):
        hueso('eje', g, n, (0, y - .1, 0), (0, .38, z), .05, .05, seg=6); e = vacio(g, 'r', (0, 0, z), (0, math.pi / 2, 0)); TI.rueda(e, K, 0, .36, 0, .36, .16)
        hueso('mastil', g, n, (0, y - .15, 0), (1.35, .03, z * .8), .04, .04, seg=5)
    SO.soldado_rodilla(vacio(g, 'a', (.25, 0, .85)), K, 'arg'); SO.soldado_rodilla(vacio(g, 'c', (1.5, 0, -.95), (0, -.4, 0)), K, 'arg'); return g

def _casco(f):
    def h(T, K):
        SO.CASCO_K[0] = SO.CASCO_ISLAS
        try: return f(T, K)
        finally: SO.CASCO_K[0] = SO.CASCO_PASILLO
    return h
for _b in ('brit', 'arg'):
    for _n, _f in dict(apunta=_apunta, rod=lambda T, K, b: SO.soldado_rodilla(T, K, b), mag=_mag, radio=_radio, jefe=_jefe, caido=_caido, mort=_mort).items():
        globals()['bt_%s_%s' % (_n, _b)] = _casco((lambda f, b: lambda T, K: f(T, K, b))(_f, _b))
    for _p in '03': globals()['bt_cam_%s_%s' % (_b, _p)] = _casco((lambda b, p: lambda T, K: _cam(T, K, b, p))(_b, _p))
bt_tubo_brit = lambda T, K: _tubo(T, K, 'brit')
bt_csr_arg = _casco(bt_csr_arg)

# ---------------- las cosas ----------------
def _scimitar(T, K, roto=False):
    g = vacio(T, 'scimitar')
    c = SO.mat_pintura(K, 'camo_cvrt', dict(arriba=['#4c5836', '#22261b'], corte=.55, escala=1.1, panza='#434e31')); n = K['mat_cel']('oruga', '#1f211b'); l = K['mat_cel']('llanta_o', '#48503a')
    bloque('barcaza', g, c, (.05, .78, 0), (4.5, .52, 1.35), bisel=.05); bloque('faldon', g, c, (.35, 1.12, 0), (3.9, .30, 2.10), bisel=.05)
    pieza('glacis', g, c, (1.15, .10, 2.05), (-1.95, 1.10, 0), (0, 0, .38))
    for s in (-1, 1):
        bloque('oruga', g, n, (.05, .52, s * .86), (4.35, .88, .40), bisel=.20)
        for i in range(5): elipsoide('rueda', (-1.45 + i * .74, .38, s * 1.04), (.31, .31, .07), g, l, seg=12, anillos=5)
        for i in range(3): hueso('fumigeno', g, n, (-.55, 1.70, s * (.62 + .09 * i)), (-.75, 1.80, s * (.70 + .10 * i)), .045, .045, seg=5)
    t = vacio(g, 'torre', (.35, 1.30, 0) if not roto else (.95, 1.12, .75), (0, 0, 0) if not roto else (.42, .7, .20))
    bloque('torre', t, c, (0, .28, 0), (1.75, .52, 1.35), bisel=.12); bloque('mantelete', t, n, (-.92, .28, 0), (.22, .32, .42), bisel=.04)
    hueso('canon', t, n, (-.95, .30, 0), (-2.95, .34 if not roto else .10, 0), .055, .045, seg=8); elipsoide('escotilla', (.25, .56, .28), (.30, .07, .30), t, n, seg=12, anillos=4)
    bloque('bultos', t, K['mat_cel']('bulto', '#7b7350'), (.98, .28, 0), (.30, .36, 1.1), bisel=.08)
    if not roto: hueso('antena', t, n, (.6, .5, -.45), (.95, 2.3, -.5), .02, .01, seg=4)
    return g
bt_scimitar = _scimitar
def bt_scimitar_rota(T, K):
    g = _scimitar(T, RE.quemado(K, .55), True); RE.chapas(g, K, 5, .6, '#2b2a25', .5, 1.2, 0); RE.tiznar(g, 1.6, .50); return g
bt_landrover = lambda T, K: CA.landrover(T, K)
def bt_landrover_rota(T, K):
    g = vacio(T, 'lr'); CA.landrover(vacio(g, 'v', (0, -.12, 0), (.22, 0, .07)), RE.quemado(K, .6)); RE.chapas(g, K, 6, .55, '#2d2b26', .7, 1.3, .3); RE.tiznar(g, 1.8, .48); return g
def bt_gazelle_rota(T, K):
    # caido de costado, la cola partida para arriba, las palas dobladas en el pasto
    HE.rotor = lambda *a, **k: None   # (sin el rotor entero: las palas van sueltas)
    g = vacio(T, 'gz'); HE.gazelle(vacio(g, 'v', (0, .42, 0), (.10, 0, .85)), RE.quemado(K, .42)); p = K['mat_cel']('pala', '#26281f')
    for a, l in ((.4, 1.5), (2.6, 1.1), (4.4, 1.35)): pieza('pala', g, p, (l, .03, .14), (math.cos(a) * l * .6 + .5, .12, math.sin(a) * l * .6), (0, -a, .10))
    RE.chapas(g, K, 5, .4, '#3a3d30', -.5, .1, -.9); RE.tiznar(g, 2.2, .54); return g
bt_galpon = lambda T, K: CA.galpon(T, K)
def bt_galpon_rota(T, K):
    g = vacio(T, 'gr'); q = RE.quemado(K, .5); ch, ch2 = q['mat_cel']('ch', CA.CHAPA), q['mat_cel']('ch2', CA.CHAPA2); L, D = 9.0, 4.2
    for x, h, w in ((-3.7, 1.9, 1.6), (-2.0, 1.1, 1.7), (.6, .7, 1.5), (3.2, 2.3, 2.4)): bloque('pared', g, ch, (x, h / 2, D / 2), (w, h, .12), bisel=.01)
    for x, h, w in ((-3.2, 1.2, 2.4), (1.0, .5, 2.0), (3.7, 1.7, 1.5)): bloque('pared', g, ch2, (x, h / 2, -D / 2), (w, h, .12), bisel=.01)
    bloque('punta', g, ch, (L / 2, 1.2, 0), (.12, 2.4, D), bisel=.01); bloque('punta', g, ch, (-L / 2, .7, .7), (.12, 1.4, 2.6), bisel=.01)
    t = RE.techo_dos_aguas(vacio(g, 't', (1.2, .55, -.2), (.16, .10, -.20)), q['mat_cel']('techo_q', '#83877f'), 5.4, D, 1.0)
    vig = K['mat_cel']('viga', '#1e1a15')
    for i in range(6): hueso('viga', g, vig, (-4 + i * 1.1, .1, -1.6), (-3.2 + i * .9, 1.3 + .3 * (i % 3), .9), .07, .06, seg=5)
    RE.chapas(g, K, 9, .9, '#4a4a44', -1.6, .15, 0); RE.tiznar(g, .9, .50); return g
bt_corral = lambda T, K: CA.corral(T, K, 'redondo')
bt_turba = lambda T, K: CA.turba(T, K, 'pila')
def bt_cajones(T, K):
    g = vacio(T, 'cj'); a, b = K['mat_cel']('cj1', '#6d6b42'), K['mat_cel']('cj2', '#8a6a3a')
    for x, y, z, m, r in ((0, .2, 0, a, .1), (.95, .2, .1, b, -.1), (-.85, .2, .25, b, .3), (.4, .6, .05, a, .2), (-.3, .2, .75, a, 0), (.7, .2, .85, a, .6)): pieza('cajon', g, m, (.85, .38, .5), (x, y, z), (0, r, 0))
    return g
def bt_nido(T, K):
    g = vacio(T, 'nd'); TI.arco_bolsas(g, K, 1.55, math.pi * .45, math.pi * 1.55, 9, 3); return g

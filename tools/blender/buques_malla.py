# LOS BUQUES CON CUERPO (23/12/2026, el autor: "necesito que mejores los buques, hoy en dia se notan demasiado planos y se nota que es un sprite stack. TODOS").
# Cada buque es una malla de verdad, pieza por pieza y en METROS, que render/buques_nuevos.js dibuja con la perspectiva del juego. Aca se arma y se le
# calcula cuanta luz le llega a cada rincon (oclusion). Sale un archivo por buque en SALIDA (por defecto, al lado de este script: NO pisa los del juego).
#   Blender -b -P tools/blender/buques_malla.py            (BUQUES=t42,cv para algunos; SALIDA=carpeta)
# Ejes: x de proa (-) a popa (+) · y arriba, 0 = la linea de flotacion · z: la banda que ve el jugador (babor) es la negativa.
# LA SILUETA respeta PERFIL (src/data/blanco.js), que es contra lo que pega la bomba, y las armas estan donde dice src/data/armamento.js.
import math, os, random, struct, sys, zlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree

CASCO, SUP, CUB, METAL, VIDRIO, RADOMO, BALSA, NEGRO, OJO, MISIL, BOTE, CARGA, CARGA2, RAYA, REJA, MALLA, BLANCO, OSCURO, PUERTA, ESPUMA, AVION, LONA, CABO, TORRE = range(24)
sen, cos, pi = math.sin, math.cos, math.pi

class Buque:
    def __init__(s, nombre, eslora, manga, celda=2.2):
        s.nombre, s.E, s.B, s.celda = nombre, eslora, manga, celda; s.V, s.T, s.L = [], [], []; s.pieza = 0; s.palo = (0, 0, 0); s.tope = (0, 0, 0)
        random.seed(nombre)
    # ---- lo basico
    def otra(s): s.pieza = (s.pieza * 73 + 41) % 251
    def v(s, p, n, m, e=None): s.V.append((p[0], p[1], p[2], n[0], n[1], n[2], m, s.pieza if e is None else e)); return len(s.V) - 1
    def malla(s, P, N, m, e=None):
        """Una grilla de puntos P[i][j] con sus normales."""
        I = [[s.v(P[i][j], N[i][j], m, e) for j in range(len(P[0]))] for i in range(len(P))]
        for i in range(len(P) - 1):
            for j in range(len(P[0]) - 1):
                a, b, c, d = I[i][j], I[i + 1][j], I[i + 1][j + 1], I[i][j + 1]; s.T += [(a, b, c), (a, c, d)]
    def cara(s, a, b, c, d, m, afuera=None, celda=None, e=None):
        """Un cuadrilatero plano, cortado en celdas para que la sombra de los rincones tenga donde caer."""
        a, b, c, d = map(Vector, (a, b, c, d)); n = (c - a).cross(d - b)
        if n.length < 1e-9: return
        n.normalize()
        if afuera is not None and n.dot(Vector(afuera)) < 0: n = -n
        q = celda or s.celda; nu = max(1, min(60, math.ceil(max((b - a).length, (c - d).length) / q))); nv = max(1, min(60, math.ceil(max((d - a).length, (c - b).length) / q)))
        P = [[(a.lerp(b, i / nu)).lerp(d.lerp(c, i / nu), j / nv) for j in range(nv + 1)] for i in range(nu + 1)]; s.malla(P, [[n] * (nv + 1)] * (nu + 1), m, e)
    def prisma(s, pol, y0, y1, m, techo=None, arriba=None, base=False, celda=None):
        """Una planta (x, z) levantada de y0 a y1. `arriba`: la planta del techo si es otra (paredes inclinadas)."""
        s.otra(); q = arriba or pol; n = len(pol); cx = sum(p[0] for p in pol) / n; cz = sum(p[1] for p in pol) / n
        Y0 = y0 if callable(y0) else lambda x: y0; Y1 = y1 if callable(y1) else lambda x: y1
        for i in range(n):
            a, b, c, d = pol[i], pol[(i + 1) % n], q[(i + 1) % n], q[i]
            fu = ((b[1] - a[1]), 0, -(b[0] - a[0])); mx, mz = (a[0] + b[0]) / 2 - cx, (a[1] + b[1]) / 2 - cz
            if fu[0] * mx + fu[2] * mz < 0: fu = (-fu[0], 0, -fu[2])
            s.cara((a[0], Y0(a[0]), a[1]), (b[0], Y0(b[0]), b[1]), (c[0], Y1(c[0]), c[1]), (d[0], Y1(d[0]), d[1]), m, fu, celda)
        s.tapa(q, Y1, techo if techo is not None else m, 1); 
        if base: s.tapa(pol, Y0, m, -1)
    def tapa(s, q, Y, m, sg):
        if len(q) == 4: s.cara(*[(p[0], Y(p[0]), p[1]) for p in q], m, (0, sg, 0)); return
        cx = sum(p[0] for p in q) / len(q); cz = sum(p[1] for p in q) / len(q); c = s.v((cx, Y(cx), cz), (0, sg, 0), m); I = [s.v((p[0], Y(p[0]), p[1]), (0, sg, 0), m) for p in q]
        for i in range(len(q)): s.T.append((c, I[i], I[(i + 1) % len(q)]))
    def caja(s, x0, x1, y0, y1, z0, z1, m, techo=None, base=False, mete=(0, 0, 0, 0), celda=None):
        """`mete`: cuanto entra el techo por proa, popa, babor y estribor."""
        a, b, c, d = mete; s.prisma([(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, m, techo, [(x0 + a, z0 + c), (x1 - b, z0 + c), (x1 - b, z1 - d), (x0 + a, z1 - d)], base, celda)
    def tubo(s, p, q, r0, r1, m, n=8, tapas=True, celda=None):
        s.otra(); p, q = Vector(p), Vector(q); e = (q - p); lg = e.length; e.normalize(); u = e.cross(Vector((0, 1, 0)) if abs(e.y) < .9 else Vector((1, 0, 0))).normalized(); w = e.cross(u)
        k = max(1, min(12, math.ceil(lg / (celda or s.celda * 1.5)))); P, N = [], []
        for i in range(n + 1):
            a = 2 * pi * i / n; d = u * cos(a) + w * sen(a); P.append([p.lerp(q, j / k) + d * (r0 + (r1 - r0) * j / k) for j in range(k + 1)]); N.append([d] * (k + 1))
        s.malla(P, N, m)
        if tapas:
            for c, r, g in ((p, r0, -e), (q, r1, e)):
                o = s.v(c, g, m); I = [s.v(c + (u * cos(2 * pi * i / n) + w * sen(2 * pi * i / n)) * r, g, m) for i in range(n)]
                for i in range(n): s.T.append((o, I[i], I[(i + 1) % n]))
    def cil(s, x, z, y0, y1, r, m, r1=None, n=10): s.tubo((x, y0, z), (x, y1, z), r, r if r1 is None else r1, m, n)
    def bola(s, x, y, z, rx, ry, rz, m, nu=14, nv=8, desde=-1.0):
        s.otra(); P, N = [], []
        for i in range(nu + 1):
            a = 2 * pi * i / nu; f, g = [], []
            for j in range(nv + 1):
                b = math.asin(desde) + (pi / 2 - math.asin(desde)) * j / nv; d = Vector((cos(a) * cos(b), sen(b), sen(a) * cos(b))); f.append((x + d.x * rx, y + d.y * ry, z + d.z * rz)); g.append(Vector((d.x / rx, d.y / ry, d.z / rz)).normalized())
            P.append(f); N.append(g)
        s.malla(P, N, m)
    def linea(s, *ps, m=CABO):
        for a, b in zip(ps, ps[1:]): s.L.append((tuple(a), tuple(b), m))
    # ---- el casco
    def casco(s, cub, lanza=.05, popa=.0, chata=.86, abanico=.16, m=CASCO, mc=CUB, borda=0, fino=.42, llena=.80, techo=True, espejo=.0):
        """`cub(u)`: el alto de la cubierta (u 0 proa, 1 popa) · `lanza`: cuanto se echa la roda para adelante · `chata`: el ancho de la popa."""
        E, B = s.E, s.B; nu, nv = max(48, int(E / 2)), 7; s.cub, s.fino, s.chata, s.llena, s.abanico, s.lanza = cub, fino, chata, llena, abanico, lanza
        def media(u, v):   # v: 0 el agua, 1 la cubierta
            f = fino * (1.18 - .30 * v); w = math.sin(min(1, u / f) * pi / 2) ** (.95 - .30 * v) if u < f else 1.0
            if u > llena: w *= 1 - (1 - chata) * ((u - llena) / (1 - llena)) ** 1.6
            return B / 2 * w * (1 - abanico * (1 - v) * (1.0 if u < f else max(.35, 1 - (u - f) * 1.2)))
        def pto(u, v, sg):
            h = cub(u); y = -1.2 + (h + 1.2) * v; vy = max(0, y / h); x = -E / 2 + E * u + lanza * E * (1 - vy) ** 1.15 * max(0, 1 - u / .22) - espejo * E * (1 - vy) * max(0, (u - .9) / .1); return Vector((x, y, sg * media(u, vy)))
        s.media, s.pto = media, pto
        for sg in (-1, 1):
            s.pieza = 7; U = [(i / nu) ** 1.25 if i / nu < .5 else i / nu + (.5 ** 1.25 - .5) * (1 - i / nu) * 2 for i in range(nu + 1)]
            P = [[pto(u, j / nv, sg) for j in range(nv + 1)] for u in U]; N = []
            for i in range(nu + 1):
                f = []
                for j in range(nv + 1):
                    a, b, c, d = P[max(0, i - 1)][j], P[min(nu, i + 1)][j], P[i][max(0, j - 1)], P[i][min(nv, j + 1)]; n = (b - a).cross(d - c); n = n.normalized() if n.length > 1e-6 else Vector((-1, 0, 0)); f.append(n if n.z * sg >= 0 else -n)
                N.append(f)
            s.malla(P, N, m)
            if borda:   # la amurada: la chapa que sigue para arriba en la proa
                lim = [u for u in U if u <= borda[0]]; Q = [[pto(u, 1, sg) + Vector((0, k * borda[1] * min(1, (borda[0] - u) / borda[0] * 4), 0)) for k in (0, 1)] for u in lim]; s.malla(Q, [N[i][-1:] * 2 for i in range(len(lim))], m)
        a = [pto(1, j / nv, -1) for j in range(nv + 1)]; b = [pto(1, j / nv, 1) for j in range(nv + 1)]; s.otra()
        s.malla([a, [(p + q) / 2 for p, q in zip(a, b)], b], [[Vector((1, -.1, 0)).normalized()] * (nv + 1)] * 3, m)
        if techo:
            s.otra(); k = 5; s.malla([[pto(i / nu, 1, -1).lerp(pto(i / nu, 1, 1), j / k) for j in range(k + 1)] for i in range(nu + 1)], [[Vector((0, 1, 0))] * (k + 1)] * (nu + 1), mc)
        s.agua()
    def agua(s):
        """La espuma: el borde del casco, el bigote de proa y la estela. En `pieza` va que es (1 borde, 2 bigote, 3 estela) y en la luz, cuan lejos del casco."""
        E, B = s.E, s.B; n = 60; s.W = []
        def tira(A, C, k, m=5):
            for i in range(len(A) - 1):
                for j in range(m):
                    q = lambda P, Q, t: tuple(P[c] + (Q[c] - P[c]) * t for c in range(3)); a, b, c, d = q(A[i], C[i], j / m), q(A[i + 1], C[i + 1], j / m), q(A[i + 1], C[i + 1], (j + 1) / m), q(A[i], C[i], (j + 1) / m)
                    I = [len(s.V) + g for g in range(4)]
                    for p, t in ((a, j / m), (b, j / m), (c, (j + 1) / m), (d, (j + 1) / m)): s.W.append((len(s.V), int(t * 255))); s.v(p, (0, 1, 0), ESPUMA, k)
                    s.T += [(I[0], I[1], I[2]), (I[0], I[2], I[3])]
        y0 = 1.2 / (s.cub(.5) + 1.2)
        for sg in (-1, 1):
            U = [i / n for i in range(n + 1)]; A = [s.pto(u, 1.2 / (s.cub(u) + 1.2), sg) for u in U]; A = [(p.x, .06, p.z) for p in A]
            tira(A, [(x, .06, z + sg * (1.0 + .010 * E * min(1, u * 3))) for (x, _, z), u in zip(A, U)], 1)
            A2 = [p for p, u in zip(A, U) if u < .62]; g = lambda i: i / (len(A2) - 1)
            tira([(x, .10 + .012 * E * math.exp(-((g(i) - .06) / .08) ** 2), z + sg * g(i) * .055 * E) for i, (x, _, z) in enumerate(A2)], [(x + .02 * E * g(i), .08, z + sg * (.006 * E + g(i) * .085 * E)) for i, (x, _, z) in enumerate(A2)], 2)
        X = [E / 2 - 1 + E * .75 * i / 40 for i in range(41)]
        for sg in (-1, 1): tira([(x, .07, 0) for x in X], [(x, .07, sg * (B * .42 + (x - E / 2) * .06)) for x in X], 3)
    # ---- piezas que se repiten
    def baranda(s, *ps, h=1.05, paso=2.4, m=CABO):
        for a, b in zip(ps, ps[1:]):
            a, b = Vector(a), Vector(b); n = max(1, round((b - a).length / paso))
            for y in (h, h * .52): s.linea(a + Vector((0, y, 0)), b + Vector((0, y, 0)), m=m)
            for i in range(n + 1): p = a.lerp(b, i / n); s.linea(p, p + Vector((0, h, 0)), m=m)
    def bordabar(s, u0, u1, n=26, mete=.25):
        for sg in (-1, 1): P = [s.pto(u0 + (u1 - u0) * i / n, 1, sg) for i in range(n + 1)]; s.baranda(*[(p.x, p.y, p.z - sg * mete) for p in P], paso=2.6)
    def ojos(s, x0, x1, y, zf, n, m=OJO, w=.42, h=.42, salto=()):
        for sg in (-1, 1):
            for i in range(n):
                if i in salto: continue
                x = x0 + (x1 - x0) * (i + .5) / n; z = sg * ((zf(x) if callable(zf) else zf) + .05); s.pieza = random.randrange(250); s.cara((x - w / 2, y - h / 2, z), (x + w / 2, y - h / 2, z), (x + w / 2, y + h / 2, z), (x - w / 2, y + h / 2, z), m, (0, 0, sg), 9, s.pieza)
    def puertas(s, xs, y, z):
        for x in xs:
            for sg in (-1, 1): s.ojos(x - .5, x + .5, y + 1.05, z, 1, PUERTA, .85, 1.9) if sg < 0 else None
    def vidrios(s, x0, x1, y, z0, z1, h=.95, paso=1.15, pz=.05, frente=True, atras=False, inc=0):
        """La fila de ventanas del puente: adelante y a los dos lados, separadas por sus parantes."""
        def fila(a, b, af):
            a, b = Vector(a), Vector(b); n = max(1, round((b - a).length / paso)); o = Vector(af) * pz
            for i in range(n):
                p, q = a.lerp(b, (i + .13) / n) + o, a.lerp(b, (i + .87) / n) + o; s.pieza = random.randrange(250); t = Vector((0, h, 0)) - Vector(af) * inc * 0; s.cara(p, q, q + t, p + t, VIDRIO, af, 9, s.pieza)
        for z, g in ((z0, -1), (z1, 1)): fila((x0 + .3, y, z), (x1, y, z), (0, 0, g))
        if frente: fila((x0, y, z0 + .2), (x0, y, z1 - .2), (-1, 0, 0))
        if atras: fila((x1, y, z0 + .2), (x1, y, z1 - .2), (1, 0, 0))
    def piso(s, x0, x1, y0, h, w, m=SUP, ojos=0, puertas=(), baranda=True, alero=.35, mete=(0, 0, 0, 0), techo=CUB, wz=None):
        """Una cubierta de la superestructura: paredes, el alero que asoma, ojos de buey, puertas y la baranda arriba."""
        z0, z1 = wz or (-w / 2, w / 2); s.caja(x0, x1, y0, y0 + h, z0, z1, m, techo, mete=mete, celda=1.35); a, b, c, d = mete
        if alero: s.caja(x0 + a - alero, x1 - b + alero, y0 + h, y0 + h + .22, z0 + c - alero, z1 - d + alero, m, techo, base=True)
        if ojos: s.ojos(x0 + .8, x1 - .8, y0 + h * .62, lambda x: w / 2 if not wz else -z0, ojos)
        for x in puertas: s.ojos(x - .5, x + .5, y0 + 1.15, w / 2 if not wz else -z0, 1, PUERTA, .9, 1.9)
        if baranda: X0, X1, Z0, Z1, Y = x0 + a, x1 - b, z0 + c, z1 - d, y0 + h + .22; s.baranda((X0, Y, Z0), (X1, Y, Z0)); s.baranda((X0, Y, Z1), (X1, Y, Z1)); s.baranda((X1, Y, Z0), (X1, Y, Z1))
        return y0 + h + .22 * bool(alero)
    def mk8(s, x, y, alza=.32):
        """El 4,5 pulgadas Mk 8: la torreta facetada y un solo caño."""
        s.cil(x, 0, y, y + .5, 2.3, SUP, 2.2, 14); f = lambda a: [(x - 2.9 * a, -.8 * a), (x - 1.6 * a, -1.75 * a), (x + 2.2 * a, -1.75 * a), (x + 2.6 * a, -1.2 * a), (x + 2.6 * a, 1.2 * a), (x + 2.2 * a, 1.75 * a), (x - 1.6 * a, 1.75 * a), (x - 2.9 * a, .8 * a)]
        s.prisma(f(1), y + .5, y + 2.0, TORRE, TORRE, f(.94)); s.prisma(f(.94), y + 2.0, y + 3.1, TORRE, TORRE, [(p[0] + .45, p[1] * .8) for p in f(.70)])
        p = Vector((x - 2.0, y + 2.1, 0)); d = Vector((-cos(alza), sen(alza), 0)); s.tubo(p, p + d * 1.6, .34, .27, METAL); s.tubo(p + d * 1.6, p + d * 6.4, .15, .12, METAL, 7)
    def mk6(s, x, y, alza=.30, gira=1):
        """El 4,5 doble Mk 6 de los buques mas viejos: casilla grande y dos caños."""
        s.cil(x, 0, y, y + .5, 2.7, SUP, 2.6, 14); g = gira; f = lambda a, dx=0: [(x + dx - 2.8 * a * g, -1.5 * a), (x + dx - 1.6 * a * g, -2.25 * a), (x + dx + 2.8 * a * g, -2.25 * a), (x + dx + 2.8 * a * g, 2.25 * a), (x + dx - 1.6 * a * g, 2.25 * a), (x + dx - 2.8 * a * g, 1.5 * a)]
        s.prisma(f(1), y + .5, y + 2.6, TORRE, TORRE, f(.95)); s.prisma(f(.95), y + 2.6, y + 3.3, TORRE, TORRE, f(.78, .3 * g))
        for z in (-.65, .65): p = Vector((x - 2.2 * g, y + 2.0, z)); d = Vector((-cos(alza) * g, sen(alza), 0)); s.tubo(p, p + d * 1.4, .30, .24, METAL); s.tubo(p + d * 1.4, p + d * 5.6, .14, .11, METAL, 7)
    def domo(s, x, y, r=1.75, z=0):
        """El director 909: la torre con su cupula clara."""
        s.cil(x, z, y, y + 1.1, r * .74, SUP, r * .70, 12); s.bola(x, y + 1.1 + r * .72, z, r, r * .98, r, RADOMO, 16, 9, -.72)
    def seadart(s, x, y, alza=.62):
        s.cil(x, 0, y, y + .45, 2.5, SUP, 2.4, 14); s.cil(x, 0, y + .45, y + 1.9, .95, SUP, .75); s.caja(x - .9, x + .9, y + 1.5, y + 2.7, -.55, .55, SUP); d = Vector((-cos(alza), sen(alza), 0)); n = Vector((sen(alza), cos(alza), 0))
        for z in (-1.15, 1.15):
            c = Vector((x + .5, y + 2.2, z)); s.tubo(c - d * 1.5, c + d * 2.6, .24, .22, METAL, 6); m = c - n * .55; s.tubo(m - d * 1.9, m + d * 1.9, .24, .24, MISIL); s.tubo(m + d * 1.9, m + d * 2.9, .24, .04, MISIL)
            for a in (0, pi / 2, pi, 3 * pi / 2): q = n * cos(a) + Vector((0, 0, sen(a))); s.cara(m - d * 1.7 + q * .2, m - d * .7 + q * .2, m - d * 1.1 + q * .85, m - d * 1.7 + q * .85, MISIL)
    def seacat(s, x, y, z=0, mira=-1, alza=.4):
        s.cil(x, z, y, y + 1.0, .95, SUP, .7); s.caja(x - .5, x + .5, y + .9, y + 2.1, z - .45, z + .45, SUP); d = Vector((mira * cos(alza), sen(alza), 0))
        for w in (-.85, .85):
            for h in (1.25, 1.95): c = Vector((x, y + h, z + w)); s.tubo(c - d * .8, c + d * .9, .13, .13, MISIL, 7); s.tubo(c - d * .7, c + d * .5, .20, .20, METAL, 6)
    def seawolf(s, x, y, mira=-1, alza=.35):
        """El lanzador de seis Sea Wolf: dos racimos de tres cajas a los lados de la columna."""
        s.cil(x, 0, y, y + .5, 2.0, SUP, 1.9, 12); s.cil(x, 0, y + .5, y + 2.0, .8, SUP); s.caja(x - .7, x + .7, y + 1.3, y + 3.0, -.5, .5, SUP); d = Vector((mira * cos(alza), sen(alza), 0))
        for z in (-1.05, 1.05):
            for h in (1.35, 2.05, 2.75): c = Vector((x, y + h, z)); s.tubo(c - d * 1.3, c + d * 1.3, .36, .36, SUP, 4); s.tubo(c + d * 1.3, c + d * 1.36, .26, .26, NEGRO, 4)
    def d910(s, x, y):
        s.cil(x, 0, y, y + 1.0, .9, SUP); s.caja(x - .8, x + .8, y + 1.0, y + 2.6, -.9, .9, SUP); s.tubo((x - .8, y + 1.9, 0), (x - 1.3, y + 1.9, 0), .35, 1.0, RADOMO, 14)
        for z in (-1.15, 1.15): s.tubo((x - .5, y + 2.4, z), (x - .9, y + 2.4, z), .25, .45, RADOMO, 10)
    def exocet(s, x, y, w=.95):
        for sg in (-1, 1):
            for k in (0, 1):
                a = Vector((x + 1.9, y + .7, sg * (.55 + k * 1.2))); d = Vector((-1, .20, sg * .24)).normalized(); s.tubo(a, a + d * 4.9, .56, .56, SUP, 8); s.tubo(a + d * 4.9, a + d * 5.0, .60, .60, METAL, 8); s.tubo(a + d * .1, a + d * .3, .62, .62, METAL, 8)
        s.caja(x - 2.2, x + 2.0, y, y + .7, -1.9, 1.9, METAL)
    def oerlikon(s, x, y, z, mira=-1):
        g = -1 if z < 0 else 1; s.cil(x, z, y, y + .9, .30, METAL, .18, 6); s.caja(x - .45, x + .45, y + .85, y + 1.5, z - .28, z + .28, METAL); s.tubo((x, y + 1.3, z), (x + mira * 1.3, y + 1.9, z + g * 1.5), .07, .05, METAL, 5)
        s.cara((x - .6, y + .8, z + g * .45), (x + .6, y + .8, z + g * .45), (x + .5, y + 1.9, z + g * .3), (x - .5, y + 1.9, z + g * .3), SUP, (0, 0, g)); s.baranda((x - 1.4, y, z + g * 1.0), (x + 1.4, y, z + g * 1.0), paso=1.4)
    def bofors(s, x, y, z=0, mira=-1):
        s.cil(x, z, y, y + .4, 1.9, SUP, 1.9, 14); s.caja(x - .9, x + 1.2, y + .4, y + 1.7, z - .9, z + .9, METAL, mete=(.3, .3, .2, .2)); s.tubo((x, y + 1.5, z), (x + mira * 3.4, y + 2.9, z), .12, .08, METAL, 6)
        s.baranda(*[(x + 2.2 * cos(a), y, z + 2.2 * sen(a)) for a in [i * pi / 4 for i in range(9)]], paso=9)
    def bote(s, x, y, z, lg=7.5, m=BOTE):
        """Un bote en sus pescantes."""
        g = -1 if z < 0 else 1; s.bola(x, y + 1.0, z, lg / 2, 1.0, 1.05, m, 14, 6); s.caja(x - lg * .36, x + lg * .36, y + 1.0, y + 1.5, z - .75, z + .75, LONA, mete=(.5, .5, .3, .3))
        for d in (-lg * .36, lg * .36): s.tubo((x + d, y - .6, z - g * 1.3), (x + d, y + 2.5, z - g * .9), .13, .12, METAL, 6); s.tubo((x + d, y + 2.5, z - g * .9), (x + d, y + 2.7, z + g * .1), .12, .09, METAL, 6); s.linea((x + d, y + 2.7, z + g * .1), (x + d, y + 1.3, z))
    def balsas(s, x0, x1, y, z, n):
        for sg in (-1, 1):
            for i in range(n): x = x0 + (x1 - x0) * i / max(1, n - 1); s.tubo((x - .62, y + .55, sg * z), (x + .62, y + .55, sg * z), .34, .34, BALSA, 8); s.caja(x - .3, x + .3, y, y + .3, sg * z - .3, sg * z + .3, METAL)
    def chimenea(s, x, y, w, d, alto, inclina=.1, humo=2, tope=.88, m=SUP, reja=3, n=16, expo=3.2):
        """Redondeada, echada hacia popa, con su boca negra, los caños de escape y las rejillas de los costados."""
        def aro(k, yy): return [(x + inclina * (yy - y) + k * d / 2 * math.copysign(abs(cos(a)) ** (2 / expo), cos(a)), k * w / 2 * math.copysign(abs(sen(a)) ** (2 / expo), sen(a))) for a in [2 * pi * (i + .5) / n for i in range(n)]]
        def tramo(k0, y0, k1, y1, mt):
            A, B = aro(k0, y0), aro(k1, y1); P, N = [], []
            for i in range(n + 1): a, b = A[i % n], B[i % n]; t = 2 * pi * (i + .5) / n; g = Vector((cos(t) * w, 0, sen(t) * d)).normalized(); K = max(1, round((y1 - y0) / 1.6)); P.append([Vector((a[0], y0, a[1])).lerp(Vector((b[0], y1, b[1])), j / K) for j in range(K + 1)]); N.append([g] * (K + 1))
            s.otra(); s.malla(P, N, mt)
        c = tope; tramo(1, y, (1 + c) / 2 + .02, y + alto * .55, m); tramo((1 + c) / 2 + .02, y + alto * .55, c, y + alto * .86, m); tramo(c * 1.03, y + alto * .86, c * 1.0, y + alto, NEGRO); s.tapa(aro(c, 0), lambda _: y + alto - .25, NEGRO, 1) if False else s.tapa([(p[0] + inclina * (alto), p[1]) for p in aro(c, y)], lambda _: y + alto - .3, NEGRO, 1)
        for i in range(humo): q = x + inclina * alto + d * c * (.5 * (i + .5) / humo * 1.6 - .4); s.tubo((q, y + alto - .4, 0), (q + .3, y + alto + .75, 0), w * .17, w * .15, NEGRO, 10)
        for i in range(reja): xx = x + inclina * alto * .3 + d * (-.30 + .60 * i / max(1, reja - 1)); s.ojos(xx - .9, xx + .9, y + alto * .34, w / 2 * .965, 1, REJA, d * .16, alto * .30)
    def torre(s, x, y, alto, w0, d0, w1, d1, plats=(.35, .6, .82), m=SUP):
        """El palo cerrado de los buques ingleses de los setenta: una torre angosta con sus plataformas."""
        s.caja(x - d0 / 2, x + d0 / 2, y, y + alto, -w0 / 2, w0 / 2, m, METAL, mete=((d0 - d1) / 2, (d0 - d1) / 2, (w0 - w1) / 2, (w0 - w1) / 2))
        for f in plats: d = d0 + (d1 - d0) * f + 1.5; w = w0 + (w1 - w0) * f + 2.0; s.plataforma(x, y + alto * f, d, w)
    def plataforma(s, x, y, d, w): s.caja(x - d / 2, x + d / 2, y, y + .18, -w / 2, w / 2, METAL, METAL, base=True); s.baranda((x - d / 2, y + .18, -w / 2), (x + d / 2, y + .18, -w / 2), (x + d / 2, y + .18, w / 2), (x - d / 2, y + .18, w / 2), (x - d / 2, y + .18, -w / 2), h=.95, paso=1.6)
    def celosia(s, x, y, alto, b0, b1, pisos=5, z=0, r=.16):
        """El palo de reticulado: cuatro patas y sus cruces."""
        c = lambda f, i: Vector((x + (b0 + (b1 - b0) * f) / 2 * (-1 if i in (0, 3) else 1), y + alto * f, z + (b0 + (b1 - b0) * f) / 2 * (-1 if i < 2 else 1)))
        for i in range(4): s.tubo(c(0, i), c(1, i), r, r * .7, METAL, 5)
        for p in range(pisos):
            for i in range(4): j = (i + 1) % 4; s.linea(c(p / pisos, i), c((p + 1) / pisos, j), m=METAL); s.linea(c(p / pisos, j), c((p + 1) / pisos, i), m=METAL); s.linea(c((p + 1) / pisos, i), c((p + 1) / pisos, j), m=METAL)
    def verga(s, x, y, w, z=0): s.tubo((x, y, z - w / 2), (x, y, z + w / 2), .11, .11, METAL, 5); s.tubo((x - w * .28, y, z), (x + w * .28, y, z), .10, .10, METAL, 5)
    def antena(s, x, y, z, h, inc=0): s.linea((x, y, z), (x + inc, y + h, z), m=METAL)
    def somier(s, x, y, w, h, z=0, doble=True):
        """El radar 965, el "somier": el panel de varillas con sus caños, doble en los Tipo 42 (AKE-2)."""
        s.cil(x, z, y - .9, y + .3, .55, METAL, .5, 8)
        for k in range(2 if doble else 1):
            y0 = y + .3 + k * (h + .35)
            s.cara((x - w / 2, y0, z - .6), (x + w / 2, y0, z - .6), (x + w / 2, y0 + h, z - .6), (x - w / 2, y0 + h, z - .6), MALLA, (0, 0, -1)); s.cara((x - w / 2, y0 + .1, z + .5), (x + w / 2, y0 + .1, z + .5), (x + w / 2, y0 + h - .1, z + .5), (x - w / 2, y0 + h - .1, z + .5), MALLA, (0, 0, 1))
            for yy in (y0, y0 + h): s.tubo((x - w / 2, yy, z - .6), (x + w / 2, yy, z - .6), .11, .11, METAL, 5)
            s.tubo((x - w / 2, y0 + h / 2, z + .1), (x + w / 2, y0 + h / 2, z + .1), .16, .16, METAL, 5)
            for i in range(5): xx = x - w / 2 + w * i / 4; s.tubo((xx, y0, z - .6), (xx, y0 + h, z - .6), .09, .09, METAL, 4); s.linea((xx, y0 + h / 2, z - .6), (xx, y0 + h / 2, z + .5), m=METAL)
    def r992(s, x, y, w=5.6, z=0): s.cil(x, z, y - .6, y + .2, .3, METAL); s.caja(x - w / 2, x + w / 2, y + .2, y + 1.3, z - .25, z + .45, METAL, METAL, base=True, mete=(.3, .3, .1, .25))
    def nav(s, x, y, w=2.6, z=0): s.cil(x, z, y - .4, y + .1, .16, METAL, None, 6); s.caja(x - w / 2, x + w / 2, y + .1, y + .42, z - .15, z + .15, BLANCO, base=True)
    def plato(s, x, y, w, h, z=0): 
        """Un radar de reflector curvo (el 1022 de los portaaviones)."""
        s.cil(x, z, y - .8, y + .3, .5, METAL); n = 10; P = [[Vector((x + w * (i / n - .5), y + .3 + h * j, z - .5 + 1.5 * (2 * i / n - 1) ** 2 * .7)) for j in (0, .5, 1)] for i in range(n + 1)]
        s.otra(); s.malla(P, [[Vector((0, 0, -1))] * 3] * (n + 1), MALLA)
        for j in (0, 2): 
            for a, b in zip(P, P[1:]): s.tubo(a[j], b[j], .10, .10, METAL, 4, False)
        s.tubo((x, y + h / 2, z + .4), (x, y + h * .5 + .3, z - 2.0), .10, .10, METAL, 4)
    def cubierta(s, u0, u1):
        """Lo que se ve de cerca en la proa: molinetes, bitas, ventilaciones y la cadena del ancla."""
        for u, z in ((u0, -1.1), (u0, 1.1)): x = s.x(u); y = s.cub(u); s.cil(x, z, y, y + .8, .5, METAL, .4, 9); s.tubo((x, y + .12, z), (s.x(max(.02, u0 - .035)), s.cub(.03) + .1, z * .5), .10, .10, METAL, 4)
        for u in (u0 + .012, u0 + .05, u1): 
            x = s.x(u); w = s.media(u, 1) - .9
            for sg in (-1, 1):
                for d in (0, .9): s.cil(x + d, sg * w, s.cub(u), s.cub(u) + .6, .17, METAL, .2, 6)
    def ancla(s, u, y):
        p = s.pto(u, (y + 1.2) / (s.cub(u) + 1.2), -1)
        for sg in (-1, 1): s.caja(p.x - .35, p.x + .35, y - 1.0, y + .9, sg * abs(p.z) - .28, sg * abs(p.z) + .28, METAL, base=True); s.caja(p.x - 1.0, p.x + 1.0, y - 1.3, y - .8, sg * abs(p.z) - .3, sg * abs(p.z) + .3, METAL, base=True)
    def x(s, u): return -s.E / 2 + s.E * u
    def astas(s): y = s.cub(0); s.linea((s.x(.012), y, 0), (s.x(.008), y + 3.0, 0), m=METAL); s.linea((s.x(.992), s.cub(1), 0), (s.x(.998), s.cub(1) + 2.6, 0), m=METAL)
    def rompeolas(s, u): x = s.x(u); w = s.media(u, 1) - .5; y = s.cub(u); [s.cara((x - 1.8, y, 0), (x, y, sg * w), (x + .3, y + 1.0, sg * w), (x - 1.5, y + 1.0, 0), SUP, (-1, 0, sg)) for sg in (-1, 1)]
    def helipuerto(s, x, y, r=3.6):
        n = 26
        for i in range(n): a, b = 2 * pi * i / n, 2 * pi * (i + 1) / n; s.cara((x + r * cos(a), y + .05, r * sen(a)), (x + r * cos(b), y + .05, r * sen(b)), (x + (r - .35) * cos(b), y + .05, (r - .35) * sen(b)), (x + (r - .35) * cos(a), y + .05, (r - .35) * sen(a)), RAYA, (0, 1, 0), 9)
        s.cara((x - r * 1.7, y + .05, -.17), (x + r * 1.7, y + .05, -.17), (x + r * 1.7, y + .05, .17), (x - r * 1.7, y + .05, .17), RAYA, (0, 1, 0), 9)
    # ---- lo que hay arriba del portaaviones
    def harrier(s, x, y, z, a=0, k=1.0):
        c, t = cos(a) * k, sen(a) * k; g = lambda dx, dy, dz: (x + dx * c - dz * t, y + dy * k, z + dx * t + dz * c); m = AVION
        s.tubo(g(-5.6, 2.0, 0), g(-3.2, 2.15, 0), .12 * k, .62 * k, m); s.tubo(g(-3.2, 2.15, 0), g(1.2, 2.2, 0), .75 * k, .85 * k, m, 9); s.tubo(g(1.2, 2.2, 0), g(6.2, 2.5, 0), .85 * k, .2 * k, m, 9); p = g(-2.7, 2.8, 0); s.bola(p[0], p[1], p[2], 1.05 * k, .5 * k, .5 * k, VIDRIO, 10, 5)
        for sg in (-1, 1): s.cara(g(-1.2, 2.85, sg * .6), g(2.2, 2.85, sg * .6), g(2.7, 2.3, sg * 3.8), g(1.6, 2.3, sg * 3.8), m, (0, 1, 0)); s.cara(g(4.4, 2.6, sg * .2), g(5.8, 2.6, sg * .2), g(6.6, 2.2, sg * 2.1), g(5.8, 2.2, sg * 2.1), m, (0, 1, 0)); s.tubo(g(-.5, 0, sg * .1), g(-.5, 1.5, sg * .1), .1 * k, .1 * k, METAL, 5)
        s.cara(g(3.6, 2.9, 0), g(5.9, 2.7, 0), g(6.7, 4.4, 0), g(5.6, 4.5, 0), m, (0, 0, -1))
    def seaking(s, x, y, z, a=0):
        c, t = cos(a), sen(a); g = lambda dx, dy, dz: (x + dx * c - dz * t, y + dy, z + dx * t + dz * c); m = AVION
        s.bola(x, y + 2.0, z, 5.2, 1.35, 1.15, m, 14, 7); s.tubo(g(3.6, 2.4, 0), g(9.4, 2.9, 0), .8, .3, m); s.cara(g(8.6, 2.8, 0), g(10, 2.9, 0), g(10.7, 4.8, 0), g(9.9, 4.8, 0), m, (0, 0, -1)); s.caja(x - 1.6, x + 1.8, y + 3.1, y + 3.9, z - .6, z + .6, m, mete=(.4, .6, .2, .2)); s.cil(x, z, y + 3.9, y + 4.5, .22, METAL)
        for i in range(5): b = a + (-.16 + .08 * i); s.linea((x, y + 4.45, z), (x + 8.6 * cos(b), y + 4.2, z + 8.6 * sen(b)), m=METAL)
        for sg in (-1, 1): s.tubo(g(-1.2, 0, sg * 1.5), g(-1.2, 1.5, sg * 1.3), .35, .3, METAL, 6)
    # ---- al archivo
    def luz(s, rayos=40, lejos=9.0):
        """Cuanto cielo ve cada vertice."""
        bv = BVHTree.FromPolygons([v[:3] for v in s.V], [t for t in s.T if s.V[t[0]][6] not in (ESPUMA, MALLA)]); D = []; g = pi * (3 - 5 ** .5)
        for i in range(rayos): z = 1 - (i + .5) / rayos; r = math.sqrt(1 - z * z); D.append(Vector((r * cos(g * i), r * sen(g * i), z)))   # (parejo, no por coseno: los rincones pesan mas)
        out = []; memo = {}; espuma = dict(s.W); lejos *= s.E / 125 * .5 + .5
        for i, v in enumerate(s.V):
            if v[6] == ESPUMA: out.append(espuma[i]); continue
            k = (round(v[0], 2), round(v[1], 2), round(v[2], 2), round(v[3], 1), round(v[4], 1), round(v[5], 1))
            if k in memo: out.append(memo[k]); continue
            n = Vector(v[3:6]); u = n.orthogonal().normalized(); w = n.cross(u); p = Vector(v[:3]) + n * .14; t = 0; W = 0
            for d in D:
                q = u * d.x + w * d.y + n * d.z; f = .35 + .65 * d.z; W += f; h = bv.ray_cast(p, q, lejos); t += f * (1 if h[0] is None else min(1, h[3] / lejos) ** .7 * .9)
            memo[k] = int(255 * t / W); out.append(memo[k])
        return out
    def guarda(s, carpeta):
        ao = s.luz(); M = {}; IX = []; B = bytearray(); q = lambda n: max(-127, min(127, round(n * 127)))
        for i, v in enumerate(s.V):
            b = struct.pack('<hhhbbbBBBxx', *[round(c * 100) for c in v[:3]], *[q(c) for c in v[3:6]], v[6], ao[i], v[7] % 256)
            if b not in M: M[b] = len(M); B += b
            IX.append(M[b])
        T = [(IX[a], IX[b], IX[c]) for a, b, c in s.T]; T = [t for t in T if len(set(t)) == 3]; BL = b''.join(struct.pack('<hhhbbbBBBxx', *[round(c * 100) for c in p], 0, 80, -97, m, 235, 0) for a, b, m in s.L for p in (a, b))
        cab = struct.pack('<4sIII8f', b'RBQ1', len(M), len(T) * 3, len(s.L) * 2, s.E, s.B, max(v[1] for v in s.V), *s.palo, *s.tope[:2]); datos = cab + bytes(B) + b''.join(struct.pack('<III', *t) for t in T) + BL
        f = os.path.join(carpeta, s.nombre + '.bin'); z = zlib.compress(datos, 9); open(f, 'wb').write(z)
        # LA SILUETA, para compararla con PERFIL (src/data/blanco.js)
        P = [0] * 20
        for t in s.T:
            if s.V[t[0]][6] in (ESPUMA,): continue
            xs = [s.V[i][0] for i in t]; y = max(s.V[i][1] for i in t)
            for k in range(max(0, int((min(xs) / s.E + .5) * 20 + .2)), min(19, int((max(xs) / s.E + .5) * 20 - .2)) + 1): P[k] = max(P[k], y / s.E)
        print('BUQUE', s.nombre, 'vertices', len(M), 'triangulos', len(T), 'lineas', len(s.L), 'KB', len(z) // 1024, 'perfil', ' '.join('%.3f' % p for p in P))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'buques_clases.py')).read())
if __name__ == '__main__':
    sal = os.environ.get('SALIDA') or os.path.dirname(os.path.abspath(__file__)); os.makedirs(sal, exist_ok=True)
    for n in (os.environ.get('BUQUES') or ','.join(CLASES)).split(','): CLASES[n]().guarda(sal)

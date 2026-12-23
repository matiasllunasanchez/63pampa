# LAS CLASES, para buques_malla.py. Medidas de fuentes publicas: Tipo 42 125 x 14,3 m · Tipo 21 117 x 12,7 · clase Invincible 209 x 36 en la cubierta.
def suave(u, a, b): t = max(0, min(1, (u - a) / (b - a))); return t * t * (3 - 2 * t)

def t42(nombre='t42', county=False):
    s = Buque(nombre, 125, 14.3); s.casco(lambda u: 9.7 - 2.5 * suave(u, 0, .26) - 1.3 * suave(u, .795, .80), lanza=.055, chata=.80, espejo=.012); x = s.x; y0 = 7.2
    s.rompeolas(.185); s.cubierta(.045, .22); s.ancla(.055, 6.2); s.bordabar(.03, .30); s.bordabar(.82, .995); s.astas()
    s.ojos(x(.30), x(.79), 4.6, lambda q: s.media(q / s.E + .5, .68), 34, salto=(5, 6, 13, 21, 22, 29))
    if county: s.mk6(x(.13), s.cub(.13)); s.piso(x(.205), x(.30), s.cub(.25) - .1, 2.4, 9.5, baranda=False); s.exocet(x(.25), 9.6)
    else: s.mk8(x(.13), s.cub(.13), .42)
    # el pañol del Sea Dart, adelante del puente, y el lanzador encima
    a = s.piso(x(.285), x(.36), y0, 2.6, 12.4, ojos=3); (s.caja(x(.30), x(.345), a, a + 1.6, -3.4, 3.4, SUP, CUB) if county else s.seadart(x(.32), a, .72))
    # la caseta corrida de banda a banda, y arriba el bloque del puente
    b = s.piso(x(.36), x(.80), y0, 2.7, 13.0, ojos=22, puertas=(x(.40), x(.505), x(.60), x(.70), x(.785)))
    c = s.piso(x(.35), x(.475), b, 2.7, 11.0, ojos=6, puertas=(x(.465),)); d = s.piso(x(.355), x(.44), c, 2.7, 9.8, mete=(.5, 0, .2, .2)); s.vidrios(x(.355) + .35, x(.415), c + 1.25, -4.78, 4.78, .95)
    for sg in (-1, 1): s.caja(x(.375), x(.405), c, c + 1.2, sg * 5.6 - .9, sg * 5.6 + .9, SUP, CUB, base=True)   # los alerones
    if county: s.domo(x(.37), d, 1.2)
    else: s.domo(x(.375), d, 1.8)
    # el palo de proa y el somier
    xm = x(.425); s.torre(xm, d, 13.2, 3.4, 3.6, 1.5, 1.6); s.verga(xm, d + 10.6, 7.5); s.nav(xm - 2.6, d + 4.9)
    if county: s.celosia(xm, d + 12.8, 3.4, 1.4, .8, 2); s.somier(xm, d + 17.3, 12.0, 3.0, doble=False)
    else: s.somier(xm, 28.9, 12.4, 4.9)
    for z in (-3.6, 3.6): s.antena(xm, d + 10.6, z, 3.6); s.linea((xm, d + 10.6, z), (x(.655), b + 13.2, z * .4)); s.linea((xm, d + 10.6, z * .5), (x(.36), c + 2.8, z))
    s.oerlikon(x(.53), b, -5.6); s.oerlikon(x(.53), b, 5.6); s.oerlikon(x(.66), b, -5.6); s.oerlikon(x(.66), b, 5.6)
    # la chimenea grande, con las casetas al pie, los botes y las balsas
    if county: s.chimenea(x(.505), b, 5.0, 8.5, 10.5, .06, 2); s.chimenea(x(.60), b, 5.0, 8.0, 10.5, .06, 2)
    else:
        s.piso(x(.49), x(.645), b, 2.5, 8.4, ojos=5, puertas=(x(.50),)); s.chimenea(x(.565), b + 2.5, 6.8, 12.5, 11.2, .05, 3)
        for sg in (-1, 1): s.caja(x(.535), x(.565), b + 8.2, b + 11.0, sg * 3.3 - .8, sg * 3.3 + .8, NEGRO, base=True)     # las salidas de costado del Sheffield
    for z in (-5.7, 5.7): s.bote(x(.59), b + .4, z)
    s.balsas(x(.475), x(.505), b, 6.0, 3); s.balsas(x(.69), x(.75), b, 6.0, 5)
    # el palo de popa con el 992
    xp = x(.665); s.torre(xp, b, 9.0, 2.6, 2.8, 1.2, 1.2, (.45, .75)); s.r992(xp, b + 9.6, 5.2); s.verga(xp, b + 6.6, 5.4); s.palo = (xp + 1.8, b + 8.6, 0)
    s.linea((xp, b + 8.6, 0), (xp + 3.4, b + 9.8, 0), m=METAL)
    # el hangar, el 909 de popa y la cubierta de vuelo
    e = s.piso(x(.70), x(.80), b, 1.6 if not county else 2.4, 10.0, baranda=True); s.domo(x(.73), b + .6, 1.55) if not county else s.d910(x(.73), e)
    s.ojos(0, 1, 0, 0, 0); s.cara((x(.80) + .42, y0 - 1.0, -3.6), (x(.80) + .42, y0 - 1.0, 3.6), (x(.80) + .42, y0 + 3.0, 3.6), (x(.80) + .42, y0 + 3.0, -3.6), REJA, (1, 0, 0), 9)
    yf = 5.9
    if county: s.caja(x(.835), x(.885), yf, yf + 1.4, -2.6, 2.6, SUP); [s.linea((x(.83), yf + 1.4 + h, z), (x(.90), yf + 1.6 + h * 1.25, z), m=METAL) for h in (0, 1.0) for z in (-2, -.7, .7, 2)]; s.tubo((x(.82), yf + 2.1, -1.4), (x(.885), yf + 2.6, -1.4), .28, .28, MISIL); s.tubo((x(.82), yf + 2.1, 1.4), (x(.885), yf + 2.6, 1.4), .28, .28, MISIL); s.celosia(x(.86), yf + 1.4, 1.6, 3.6, 3.6, 1)
    else: s.helipuerto(x(.895), yf)
    s.tope = (xm, 39.4, 0); return s

def t21(nombre='t21'):
    s = Buque(nombre, 117, 12.7); s.casco(lambda u: 10.2 - 3.6 * suave(u, 0, .30) - .9 * suave(u, .75, .76), lanza=.085, chata=.74, abanico=.22, fino=.46, espejo=.02); x = s.x; y0 = 6.6
    s.rompeolas(.125); s.cubierta(.04, .15); s.ancla(.06, 7.0); s.bordabar(.03, .21); s.bordabar(.77, .995); s.astas()
    s.ojos(x(.22), x(.75), 4.0, lambda q: s.media(q / s.E + .5, .68), 34, salto=(4, 11, 12, 20, 27))
    s.mk8(x(.08), s.cub(.08) - .3, .34)
    a = s.piso(x(.15), x(.215), s.cub(.2) - .3, 2.0, 8.6, baranda=False); s.exocet(x(.185), a, .8)
    b = s.piso(x(.215), x(.745), y0, 2.7, 12.0, ojos=26, puertas=(x(.24), x(.36), x(.50), x(.62), x(.72)))
    # el puente bajo y ancho, de vidrios corridos: la cara de los Amazon
    c = s.piso(x(.215), x(.365), b, 2.8, 10.8, mete=(1.4, 0, .5, .5), puertas=(x(.35),)); s.vidrios(x(.215) + .85, x(.315), b + 1.3, -5.12, 5.12, 1.0, 1.05); d = s.piso(x(.265), x(.33), c, 2.5, 6.2, ojos=3)
    s.oerlikon(x(.26), b + .1, -5.75); s.oerlikon(x(.26), b + .1, 5.75); s.domo(x(.285), d - .1, 1.25)
    xm = x(.35); s.torre(xm, c, 19.0, 3.4, 3.4, 1.0, 1.2, (.28, .48, .66, .84)); s.r992(xm, c + 20.0, 5.2); s.verga(xm, c + 15.4, 7.0); s.nav(xm - 2.3, c + 5.8); s.antena(xm, c + 21.2, 0, 7.6)
    for z in (-3.4, 3.4): s.antena(xm, c + 15.4, z, 3.0); s.linea((xm, c + 15.4, z), (x(.60), b + 11.5, z * .3)); s.linea((xm, c + 15.4, z * .5), (x(.23), b + 3.2, z))
    s.piso(x(.365), x(.62), b, 2.3, 7.6, ojos=11, puertas=(x(.38), x(.60)))
    # la chimenea larga y echada hacia atras
    s.chimenea(x(.50), b + 2.4, 5.2, 11.0, 14.6, .24, 2, .84)
    for z in (-5.0, 5.0): s.bote(x(.44), b + .3, z, 7.0)
    s.balsas(x(.51), x(.59), b, 5.3, 7); s.oerlikon(x(.485), b, -5.4); s.oerlikon(x(.485), b, 5.4)
    xp = x(.612); s.torre(xp, b, 16.0, 1.8, 2.0, .6, .6, (.42, .64)); s.verga(xp, b + 11.6, 4.8); s.antena(xp, b + 12.2, 0, 4); s.palo = (xp + 1.6, b + 11.2, 0); s.linea((xp, b + 11.2, 0), (xp + 3.2, b + 12.4, 0), m=METAL)
    e = s.piso(x(.635), x(.745), b, 1.2, 9.6); s.cil(x(.64), 0, b, b + 2.7, 1.1, SUP); s.caja(x(.64) - .8, x(.64) + .8, b + 2.6, b + 4.0, -.9, .9, SUP); s.tubo((x(.64) - .8, b + 3.3, 0), (x(.64) - 1.2, b + 3.3, 0), .3, .8, RADOMO, 12); s.seacat(x(.69), e, 0, 1)
    s.cara((x(.745) + .42, y0 - .7, -3.4), (x(.745) + .42, y0 - .7, 3.4), (x(.745) + .42, y0 + 3.0, 3.4), (x(.745) + .42, y0 + 3.0, -3.4), REJA, (1, 0, 0), 9); s.helipuerto(x(.86), 5.7, 3.4)
    s.tope = (xm, c + 28.8, 0); return s

def t22():
    s = Buque('t22', 131, 14.8); s.casco(lambda u: 10.6 - 3.4 * suave(u, 0, .30) - .8 * suave(u, .775, .785), lanza=.075, chata=.82, abanico=.20, fino=.44, espejo=.015); x = s.x; y0 = 7.2
    s.cubierta(.035, .13); s.ancla(.055, 7.2); s.bordabar(.03, .21); s.bordabar(.79, .995); s.astas(); s.ojos(x(.22), x(.77), 4.4, lambda q: s.media(q / s.E + .5, .68), 36, salto=(3, 9, 10, 17, 25, 31))
    s.exocet(x(.05) + 3, s.cub(.07) - .4); a = s.piso(x(.10), x(.215), s.cub(.15) - .3, 2.0, 9.6, baranda=False); s.seawolf(x(.135), a)
    b = s.piso(x(.215), x(.775), y0, 2.8, 13.8, ojos=28, puertas=(x(.24), x(.36), x(.50), x(.62), x(.74)))
    c = s.piso(x(.215), x(.36), b, 2.7, 12.4, ojos=6, puertas=(x(.345),)); d = s.piso(x(.225), x(.31), c, 2.6, 11.0, mete=(.6, 0, .3, .3)); s.vidrios(x(.225) + .4, x(.295), c + 1.2, -5.3, 5.3, .95); s.d910(x(.26), d)
    xm = x(.352); s.torre(xm, b, 27, 4.0, 4.0, 1.4, 1.5, (.4, .58, .76, .9)); s.caja(xm - 2.4, xm + 2.4, b + 27.2, b + 30.6, -.7, .7, METAL, base=True, mete=(.5, .5, .2, .2)); s.verga(xm, b + 22, 7.4); s.nav(xm - 2.4, b + 16); s.antena(xm, b + 30.6, 0, 6)
    for z in (-3.6, 3.6): s.antena(xm, b + 22, z, 3.4); s.linea((xm, b + 22, z), (x(.60), b + 15, z * .3)); s.linea((xm, b + 22, z * .5), (x(.23), c + 2.8, z))
    s.piso(x(.40), x(.56), b, 2.5, 9.0, ojos=6, puertas=(x(.41), x(.55))); s.chimenea(x(.50), b + 2.5, 6.4, 10.5, 14.8, .10, 2)
    for z in (-5.9, 5.9): s.bote(x(.43), b + .4, z)
    s.balsas(x(.52), x(.59), b, 6.1, 7); s.bofors(x(.485), b, -5.6) if False else [s.oerlikon(x(.485), b, z) for z in (-6, 6)]
    xp = x(.612); s.torre(xp, b, 17, 2.8, 3.0, 1.0, 1.1, (.45, .75)); s.verga(xp, b + 11, 5.4); s.bola(xp, b + 18, 0, 1.1, 1.1, 1.1, RADOMO); s.palo = (xp + 1.8, b + 13, 0); s.linea((xp, b + 13, 0), (xp + 3.4, b + 14.2, 0), m=METAL)
    e = s.piso(x(.625), x(.775), b, 1.5, 12.2); s.d910(x(.64), e - .4); s.seawolf(x(.69), e - .6, 1)
    s.cara((x(.775) + .42, y0 - .7, -5), (x(.775) + .42, y0 - .7, 5), (x(.775) + .42, y0 + 3.4, 5), (x(.775) + .42, y0 + 3.4, -5), REJA, (1, 0, 0), 9); s.helipuerto(x(.885), 6.4, 4); s.tope = (xm, b + 36.8, 0); return s

def t12():
    s = Buque('t12', 113, 12.5); s.casco(lambda u: 10.4 - 2.6 * suave(u, 0, .17) - 1.4 * suave(u, .17, .20) - .8 * suave(u, .74, .75), lanza=.06, chata=.70, abanico=.14, fino=.48); x = s.x; y0 = 6.4
    s.cubierta(.035, .14); s.ancla(.05, 7.4); s.bordabar(.03, .21); s.bordabar(.77, .995); s.astas(); s.ojos(x(.10), x(.74), 4.0, lambda q: s.media(q / s.E + .5, .68), 38, salto=(4, 11, 12, 20, 27)); s.mk6(x(.105), s.cub(.105) - .3)
    a = s.piso(x(.185), x(.72), y0, 2.6, 11.4, ojos=26, puertas=(x(.21), x(.36), x(.50), x(.62), x(.70))); b = s.piso(x(.20), x(.345), a, 2.6, 8.8, ojos=5, puertas=(x(.33),)); c = s.piso(x(.215), x(.315), b, 2.6, 7.4, mete=(.4, 0, .2, .2)); s.vidrios(x(.215) + .25, x(.275), b + 1.15, -3.56, 3.56, .9, 1.0)
    s.cil(x(.275), 0, c, c + 1.8, 1.4, SUP); s.caja(x(.275) - 1.7, x(.275) + 1.7, c + 1.8, c + 4.0, -1.5, 1.5, SUP); s.tubo((x(.275) - 1.7, c + 3.0, 0), (x(.275) - 2.2, c + 3.0, 0), .4, 1.0, RADOMO, 12); [s.oerlikon(x(.26), a, z) for z in (-5, 5)]
    xm = x(.35); s.celosia(xm, a, 21, 3.6, 1.2, 7); s.plataforma(xm, a + 12, 4, 4.4); s.plataforma(xm, a + 21, 3, 3.4); s.r992(xm, a + 22.2, 5.2); s.nav(xm - 2.4, a + 12.8); s.verga(xm, a + 17, 7); s.antena(xm, a + 23.4, 0, 8)
    for z in (-3.4, 3.4): s.antena(xm, a + 17, z, 3); s.linea((xm, a + 17, z), (x(.58), a + 13, z * .2)); s.linea((xm, a + 17, z * .5), (x(.21), b + 2.8, z))
    s.piso(x(.40), x(.62), a, 2.3, 7.2, ojos=9, puertas=(x(.41), x(.60))); s.chimenea(x(.485), a + 2.3, 4.2, 6.2, 14.6, .10, 1, .92, expo=2.4)
    for z in (-4.7, 4.7): s.bote(x(.44), a + .3, z, 7.5)
    s.balsas(x(.52), x(.60), a, 5.0, 6); [s.oerlikon(x(.485), a, z) for z in (-5, 5)]; xp = x(.612); s.celosia(xp, a, 16.5, 2.0, .7, 5); s.verga(xp, a + 10, 4.6); s.palo = (xp + 1.6, a + 11, 0); s.linea((xp, a + 11, 0), (xp + 3, a + 12.2, 0), m=METAL)
    e = s.piso(x(.63), x(.72), a, 1.2, 7.6); s.cil(x(.64), 0, e - .6, e + 1.4, .9, SUP); s.tubo((x(.64) - .2, e + 2, 0), (x(.64) + .5, e + 2, 0), .9, .3, RADOMO, 12); s.seacat(x(.69), e - .2, 0, 1); s.helipuerto(x(.80), 5.6, 3.2); s.tope = (xm, a + 31.4, 0); return s

def lsl():
    """Los Sir: proa de puertas, las gruas, la timonera a popa con la chimenea, y atras la cubierta de helicopteros."""
    s = Buque('lsl', 126, 18); s.casco(lambda u: 12.4 - 1.6 * suave(u, 0, .16), lanza=.035, chata=.92, abanico=.06, fino=.26, llena=.9, borda=(.17, 1.3)); x = s.x; y0 = 10.8
    s.cubierta(.05, .14); s.ancla(.075, 8.2); s.bordabar(.17, .995); s.ojos(x(.14), x(.93), 7.4, lambda q: s.media(q / s.E + .5, .75), 44, salto=(3, 9, 10, 17, 25, 31, 38)); s.ojos(x(.62), x(.93), 5.0, lambda q: s.media(q / s.E + .5, .55), 15)
    # las puertas de proa: la junta y las bisagras
    for sg in (-1, 1):
        for u in (.028, .075): A = [s.pto(u, j / 6, sg) for j in range(1, 7)]; s.linea(*[(p.x, p.y, p.z + sg * .1) for p in A], m=NEGRO)
    s.bofors(x(.06), 12.0); s.piso(x(.10), x(.145), 11.2, 2.4, 9, ojos=2)
    def grua(u, alto, largo, gira):
        if gira < 0: pluma(u, alto, largo * .72, 1)
        pluma(u, alto, largo, gira)
    def pluma(u, alto, largo, gira):
        q = x(u); s.cil(q, 0, y0, y0 + 2.2, 1.5, SUP, 1.4, 12); s.torre(q, y0 + 2.2, alto, 2.4, 2.6, 1.5, 1.6, ()); s.caja(q - 1.6, q + 1.6, y0 + alto * .55, y0 + alto * .55 + 2.4, -1.5, 1.5, SUP); p0 = Vector((q + gira * 1.4, y0 + 4.6, 0)); p1 = Vector((q + gira * largo, y0 + alto + 1.2, 0))
        for z in (-.6, .6): s.tubo(p0 + Vector((0, 0, z)), p1 + Vector((0, 0, z * .3)), .22, .14, METAL, 5)
        for i in range(9): a, b = i / 9, (i + 1) / 9; s.linea(p0.lerp(p1, a) + Vector((0, 0, -.6 + .4 * a)), p0.lerp(p1, b) + Vector((0, 0, .6 - .4 * b)), m=METAL)
        t = Vector((q, y0 + alto + 2.2, 0)); s.linea(t, p1, m=METAL); s.linea(t, p0.lerp(p1, .5), m=METAL); s.linea(p1, p1 - Vector((0, 6, 0)), m=METAL); s.cil(p1.x, 0, p1.y - 6.6, p1.y - 6, .25, METAL)
    grua(.155, 17.4, 13, -1); grua(.445, 16.6, 16, -1)
    # la cubierta de vehiculos: camiones bajo lona, cajones y los pontones Mexeflote colgados del costado
    random.seed(5)
    for i, u in enumerate((.205, .25, .295, .345, .39, .49, .535, .585)):
        for z in (-5.4, -1.8, 1.8, 5.4):
            if random.random() < .16: continue
            q = x(u) + random.uniform(-.5, .5); l = random.uniform(5, 6.4); m = random.choice((LONA, CARGA, LONA, CARGA2))
            if random.random() < .6: s.caja(q - l / 2, q - l / 2 + 1.7, y0 + .7, y0 + 2.5, z - 1.1, z + 1.1, CARGA, mete=(.4, 0, .1, .1)); s.caja(q - l / 2 + 1.8, q + l / 2, y0 + .8, y0 + 3.0, z - 1.15, z + 1.15, m, mete=(0, 0, .2, .2)); [s.tubo((q + d, y0 + .5, z - 1.2), (q + d, y0 + .5, z + 1.2), .5, .5, NEGRO, 8) for d in (-l * .33, l * .15, l * .36)]
            else: h = random.choice((1.4, 2.6)); s.caja(q - 1.6, q + 1.6, y0, y0 + h, z - 1.2, z + 1.2, m)
    for sg in (-1, 1): s.caja(x(.30), x(.54), 5.4, 10.2, sg * 9.0 - .1 - .5 * (sg < 0), sg * 9.0 + .1 + .5 * (sg > 0), METAL, base=True); [s.linea((x(.30 + .04 * i), 5.4, sg * 9.68), (x(.30 + .04 * i), 10.2, sg * 9.68), m=NEGRO) for i in range(1, 6)]
    # la superestructura, en cuatro pisos que se achican
    a = s.piso(x(.695), x(.895), y0, 2.7, 17.0, ojos=12, puertas=(x(.705), x(.80), x(.885))); b = s.piso(x(.70), x(.885), a, 2.7, 15.0, ojos=11, puertas=(x(.79), x(.875))); c = s.piso(x(.71), x(.86), b, 2.7, 13.0, ojos=8, puertas=(x(.85),)); d = s.piso(x(.715), x(.80), c, 2.8, 12.6, mete=(.5, 0, .1, .1)); s.vidrios(x(.715) + .3, x(.78), c + 1.3, -6.26, 6.26, 1.0, 1.25)
    for sg in (-1, 1): s.caja(x(.725), x(.75), c, c + 1.2, sg * 7.6 - 1.2, sg * 7.6 + 1.2, SUP, CUB, base=True)
    for z in (-8.0, 8.0): s.bote(x(.755), a + .9, z, 8, BOTE); s.bote(x(.835), a + .9, z, 8, BOTE)
    s.balsas(x(.80), x(.85), c, 6.0, 4); s.oerlikon(x(.79), d - .1, -5.4) if False else None
    s.chimenea(x(.845), c, 6.0, 7.4, 8.6, .14, 2); xm = x(.775); s.torre(xm, d, 11.4, 2.2, 2.4, .8, .9, (.4, .7)); s.verga(xm, d + 8.4, 6.6); s.nav(xm, d + 11.8, 3); s.antena(xm, d + 12, 0, 2.6)
    for z in (-3.2, 3.2): s.linea((xm, d + 8.4, z), (x(.445), y0 + 18, 0)); s.antena(x(.73), d, z, 5)
    s.bofors(x(.87) + 1.2, b - .1, -5.0) if False else s.bofors(x(.875), b, 0, 1); s.helipuerto(x(.95), y0, 4.2); s.palo = (xm + 1.8, d + 9.6, 0); s.tope = (xm, d + 14.4, 0); return s

def conveyor():
    """El portacontenedores requisado: dos paredes de contenedores que hacen de galpon, los helicopteros en el medio y la casilla a popa."""
    s = Buque('conveyor', 212, 28, 3.0); s.casco(lambda u: 19.0 - 3.0 * suave(u, 0, .12), lanza=.045, chata=.94, abanico=.10, fino=.24, llena=.9, m=OSCURO, borda=(.09, 1.6)); x = s.x; y0 = 16.0; s.B = 28
    s.cubierta(.045, .10); s.ancla(.05, 12); s.bordabar(.10, .995); s.ojos(x(.70), x(.93), 12.5, lambda q: s.media(q / s.E + .5, .8), 18, w=.6, h=.6); s.antena(x(.03), 20, 0, 7)
    random.seed(9); M = (CARGA, CARGA2, LONA, SUP, BLANCO, CARGA, OSCURO)
    for z in (-12.2, 12.2):
        for i in range(34):
            u = .165 + i * .0158; q = x(u); 
            if .40 < u < .43: continue
            n = 3 if (i * 7) % 11 < 6 else 2
            for k in range(n): m = random.choice(M); s.caja(q + .06, q + 3.2, y0 + k * 2.62, y0 + 2.56 + k * 2.62, z - 1.25, z + 1.25, m, celda=3.4)
    for z in (-5, 5): s.caja(x(.18), x(.38), y0, y0 + 2.6, z - 2.5, z + 2.5, LONA, celda=5)
    for u, z in ((.25, 0), (.34, -1)): s.seaking(x(u), y0 + 2.6, z, .1)
    s.caja(x(.44), x(.68), y0, y0 + 7.6, -8, 8, LONA, CUB, celda=4); s.caja(x(.44), x(.68), y0 + 7.6, y0 + 9.4, -8, 8, LONA, CUB, mete=(0, 0, 4, 4), celda=4)
    for u, h in ((.075, 34), (.42, 31)): q = x(u); [s.tubo((q, y0, z), (q, y0 + h - 2 if u > .1 else y0 + 20, z * .55), .55, .4, METAL, 7) for z in (-6, 6)]; t = y0 + (h - 2 if u > .1 else 20); s.tubo((q, t, -3.6), (q, t, 3.6), .35, .35, METAL, 6); [s.tubo((q, y0 + 3, z), (q + 17, y0 + h * .66, z * .6), .28, .2, METAL, 5) for z in (-5, 5)]; [s.linea((q, t, z * .6), (q + 17, y0 + h * .66, z * .6), m=METAL) for z in (-5, 5)]
    a = s.piso(x(.70), x(.90), y0, 3.0, 26, BLANCO, 16, (x(.72), x(.86)), alero=.4); b = s.piso(x(.71), x(.89), a, 2.9, 24, BLANCO, 15, (x(.80),)); c = s.piso(x(.715), x(.88), b, 2.9, 22, BLANCO, 14, (x(.79),)); d = s.piso(x(.72), x(.865), c, 2.9, 20, BLANCO, 12); e = s.piso(x(.72), x(.79), d, 3.1, 19, BLANCO, mete=(.6, 0, .1, .1)); s.vidrios(x(.72) + .35, x(.78), d + 1.4, -9.45, 9.45, 1.2, 1.5)
    for sg in (-1, 1): s.caja(x(.73), x(.75), d, d + 1.3, sg * 11.6 - 2.2, sg * 11.6 + 2.2, BLANCO, CUB, base=True); s.bote(x(.80), b + .5, sg * 12.3, 9, BOTE); s.chimenea(x(.84), d, 4.4, 7, 13, .12, 1, m=BLANCO) if sg < 0 else None
    xm = x(.755); s.torre(xm, e, 15, 2.2, 2.4, .9, .9, (.45, .75), BLANCO); s.verga(xm, e + 11, 8); s.nav(xm, e + 15.4, 4); s.antena(xm, e + 15.6, 0, 4); [s.antena(x(.785), e, z, 9) for z in (-7, 7)]; s.palo = (xm + 2, e + 13, 0); s.tope = (xm, e + 19.6, 0); return s

def cv(nombre='cv', hermes=False):
    """Una tabla corrida con el salto en la proa, la isla larga del lado de alla con sus dos chimeneas, y lo que hay estacionado."""
    s = Buque(nombre, 209 if not hermes else 227, 27.5, 3.4); y0 = 14.6; E = s.E
    s.casco(lambda u: 11.0 + 3.4 * suave(u, .075, .10), lanza=.055, chata=.9, abanico=.12, fino=.30, llena=.86); x = s.x; W0, W1 = -15.5, 19.5
    # la cubierta de vuelo: vuela sobre el casco, con su pasillo de servicio, y sube en la proa
    alto = 7.2 if not hermes else 9.4; ya = lambda q: y0 + alto * max(0, min(1, (x(.20) - q) / (E * .125))) ** 1.8
    n = 44; q0 = x(.075); q1 = x(.985); X = [q0 + (q1 - q0) * i / n for i in range(n + 1)]; zs = lambda q: (W0 + 6.0 * suave(-q, -x(.22), -q0) * (1 if hermes else .55) + 2 * suave(q, x(.9), q1), W1 - 9.5 * suave(-q, -x(.26), -q0) - 5 * suave(q, x(.80), x(.84)))
    s.otra(); s.malla([[(q, ya(q), zs(q)[0] + (zs(q)[1] - zs(q)[0]) * j / 8) for j in range(9)] for q in X], [[Vector((0, 1, 0))] * 9] * (n + 1), CUB); s.otra()
    for j, sg in ((0, -1), (1, 1)): s.malla([[(q, ya(q) - k, zs(q)[j]) for k in (0, .9)] for q in X], [[Vector((0, 0, sg))] * 2] * (n + 1), SUP); s.malla([[(q, ya(q) - .9 - 2.6 * k, zs(q)[j] * (1 - k) + k * sg * min(abs(zs(q)[j]), s.media(max(.05, q / E + .5), .95))) for k in (0, .5, 1)] for q in X], [[Vector((0, -.75, sg * .66))] * 3] * (n + 1), CASCO)
    a, b = zs(q0); s.cara((q0, y0 - 3.4, a), (q0, y0 - 3.4, b), (q0, ya(q0), b), (q0, ya(q0), a), SUP, (-1, 0, 0)); a, b = zs(q1); s.cara((q1, y0 - 3.4, a), (q1, y0 - 3.4, b), (q1, y0, b), (q1, y0, a), CASCO, (1, 0, 0))
    s.malla([[(q, ya(q) - (ya(q) - y0 + 3.2) * k, zs(q)[0] + .4 + 1.4 * k) for k in (0, .33, .66, 1)] for q in X if q < x(.21)], [[Vector((0, -.1, -1)).normalized()] * 4] * len([q for q in X if q < x(.21)]), SUP)
    for j, sg in ((0, -1), (1, 1)):   # las galerias al costado, con su baranda y las balsas
        for u0, u1 in ((.22, .36), (.41, .55), (.60, .74), (.79, .95)):
            for i in range(8): pass
            z = zs(x((u0 + u1) / 2))[j]; s.caja(x(u0), x(u1), y0 - 2.5, y0 - 2.3, z - 1.7 * (sg < 0), z + 1.7 * (sg > 0), METAL, CUB, base=True); s.baranda((x(u0), y0 - 2.3, z + sg * 1.6), (x(u1), y0 - 2.3, z + sg * 1.6), h=1.1, paso=2.6); m = round((u1 - u0) * E / 2.6)
            for i in range(m): q = x(u0) + 1 + i * 2.6; s.tubo((q, y0 - 3.1, z + sg * 1.2), (q + 1.5, y0 - 3.1, z + sg * 1.2), .42, .42, BALSA, 8)
    s.ojos(x(.16), x(.95), 8.8, lambda q: s.media(q / E + .5, .78), 58, salto=(3, 9, 10, 17, 25, 31, 38, 44, 51), w=.55, h=.55); s.ojos(x(.20), x(.93), 6.2, lambda q: s.media(q / E + .5, .56), 50, salto=(4, 5, 13, 22, 30, 31, 41), w=.5, h=.5)
    for u in (.30, .52, .77): s.ojos(x(u) - 3, x(u) + 3, 8.0, lambda q: s.media(q / E + .5, .7), 1, PUERTA, 5.0, 4.2)       # los portalones
    s.ancla(.055, 7.4); s.cubierta(.03, .06); s.bordabar(.01, .07, 6); s.astas()
    if hermes: s.seacat(x(.06), 11, -7); s.seacat(x(.9), y0 - 2, -14)
    else: s.seadart(x(.045), 11.0, .8)
    # las marcas: la pista del salto, sus bordes y los numeros de los puestos
    P = lambda q: ya(q) + .08; za = -3.6 if not hermes else -4
    for i in range(46):
        q = x(.085) + E * .87 * i / 46
        if i % 2 == 0: s.cara((q, P(q), za - .25), (q + 2.6, P(q + 2.6), za - .25), (q + 2.6, P(q + 2.6), za + .25), (q, P(q), za + .25), RAYA, (0, 1, 0), 9)
        for z in (za - 6, za + 6): s.cara((q, P(q), z - .13), (q + E * .87 / 46, P(q + E * .87 / 46), z - .13), (q + E * .87 / 46, P(q + E * .87 / 46), z + .13), (q, P(q), z + .13), RAYA, (0, 1, 0), 9)
    # LA ISLA, a estribor: tres pisos, el puente con sus alerones, las dos chimeneas y los palos
    zi = 14.0; iz = lambda w: (zi - w / 2, zi + w / 2)
    def piso(u0, u1, y, h, w, **k): return s.piso(x(u0), x(u1), y, h, w, wz=iz(w), **k)
    if hermes:
        a = piso(.44, .70, y0, 3.1, 9.0, ojos=0); b = piso(.45, .68, a, 3.0, 8.4); c = piso(.46, .62, b, 3.0, 7.8); d = piso(.465, .53, c, 3.0, 7.4, mete=(.5, 0, .1, .1)); s.vidrios(x(.465) + .3, x(.525), c + 1.3, iz(7.4)[0] + .02, iz(7.4)[1], 1.1, 1.3)
        base = [v for v in range(len(s.V))]; k = len(s.V); s.chimenea(x(.60), c, 7.0, 17, 14.5, .04, 3, .86); mueve(s, k, zi); xm = x(.525); s.celosia(xm, d, 19, 4.2, 1.6, 6, zi); s.plataforma(xm, d + 11, 5, 5) if False else None; s.somier(xm, d + 20, 9.5, 3.4, zi, False); s.r992(x(.665), b + 11.6, 6, zi); s.celosia(x(.665), b, 11, 2.4, 1.2, 4, zi); xp = x(.665); yp = b + 11
    else:
        a = piso(.40, .74, y0, 3.1, 9.4); b = piso(.41, .73, a, 3.0, 8.8); c = piso(.455, .665, b, 3.0, 8.0); d = piso(.465, .565, c, 3.0, 7.6, mete=(.5, 0, .1, .1)); s.vidrios(x(.465) + .3, x(.545), c + 1.3, iz(7.6)[0] + .02, iz(7.6)[1], 1.1, 1.3); s.vidrios(x(.62), x(.66), b + 1.2, iz(8.0)[0], iz(8.0)[1], 1.0, 1.3, frente=False)
        for u in (.435, .695): k = len(s.V); s.chimenea(x(u), b, 6.8, 11.0, 13.5, .03, 2, .9); mueve(s, k, zi)
        s.domo(x(.485), d, 1.9, zi); s.domo(x(.735) + 2, a, 1.7, zi); xm = x(.59); s.torre(xm, c, 19, 4.4, 4.8, 1.8, 2.0, (.3, .5, .72)); 
        k0 = None; mueve(s, None, zi, xm); s.bola(xm - 3.0, c + 14.6, zi, 1.9, 1.9, 1.9, RADOMO); s.bola(xm + 3.0, c + 10.6, zi, 1.6, 1.6, 1.6, RADOMO); s.verga(xm, c + 16.6, 8, zi); s.r992(xm, c + 20, 6, zi); s.antena(xm, c + 21, zi, 5)
        s.celosia(x(.475) + 5, d, 8.4, 2.4, 1.6, 3, zi); s.plato(x(.475) + 5, d + 9.2, 9.2, 3.4, zi); xp = x(.655); yp = c + 9; s.torre(xp, c, 9, 1.6, 1.8, .7, .8, (.6,)); mueve(s, None, zi, xp)
    for i in range(24): 
        for j, (yy, w) in enumerate(((y0 + 1.9, 9.0 if hermes else 9.4), (a + 1.9, 8.4 if hermes else 8.8), (b + 1.9, 7.8 if hermes else 8.0))):
            u = (.45, .46, .47)[j] + (.24, .21, .14)[j] * i / 24 if hermes else (.41, .42, .465)[j] + (.32, .30, .19)[j] * i / 24
            if (i * 5 + j * 3) % 7 != 0: q, z = x(u), iz(w)[0] - .06; s.cara((q, yy, z), (q + .55, yy, z), (q + .55, yy + .55, z), (q, yy + .55, z), OJO, (0, 0, -1), 9, random.randrange(250))
    for u in (.43, .55, .66): q, z = x(u), iz(9.0 if hermes else 9.4)[0] - .07; s.cara((q, y0 + .1, z), (q + 1.6, y0 + .1, z), (q + 1.6, y0 + 2.4, z), (q, y0 + 2.4, z), PUERTA, (0, 0, -1), 9)
    s.linea((xp, yp, zi), (xp + 4, yp + 2, zi), m=METAL); s.palo = (xp + 2.2, yp + .4, zi); s.tope = (xm, c + 26, zi)
    for z in (-3, 3): s.linea((xm, c + 16, zi + z), (xp, yp, zi))
    # estacionados: los Sea Harrier en diagonal sobre la banda y los Sea King atras
    for i, u in enumerate((.245, .305, .365)): s.harrier(x(u), y0 + (.2 if i else .5), 9.5 - i * .3, -.75 + i * .06)
    for i, u in enumerate((.80, .87)): s.harrier(x(u), y0, 8.5, -.9)
    s.seaking(x(.775), y0, -9.5, .12); s.caja(x(.40), x(.40) + 4, y0, y0 + 1.7, 5.5, 7.5, BOTE); s.caja(x(.755), x(.755) + 3.4, y0, y0 + 1.6, 4, 6, BOTE)
    return s
def mueve(s, k, z, x=None):
    """Lleva a la banda lo recien hecho en el centro: del vertice `k` en adelante, o lo que este pegado a `x`."""
    if k is None: k = next(i for i in range(len(s.V)) if i >= getattr(s, 'hasta', 0)); 
    s.V[k:] = [(v[0], v[1], v[2] + z, *v[3:]) if (x is None or (abs(v[0] - x) < 6 and abs(v[2]) < 6)) else v for v in s.V[k:]]; L = getattr(s, 'hastaL', 0)
    if x is not None: s.L[L:] = [(tuple((p[0], p[1], p[2] + z)), tuple((q[0], q[1], q[2] + z)), m) if abs(p[0] - x) < 6 and abs(p[2]) < 6 and abs(q[2]) < 6 and p[1] > 20 else (p, q, m) for p, q, m in s.L[L:]]
    s.hasta, s.hastaL = len(s.V), len(s.L)

CLASES = {'t42': t42, 't21': t21, 't22': t22, 't12': t12, 'county': lambda: t42('county', True), 'lsl': lsl, 'conveyor': conveyor, 'cv': cv, 'hermes': lambda: cv('hermes', True)}

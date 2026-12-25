# LAS HOJAS DE ENEMIGOS QUE HORNEA BLENDER — el mismo catalogo que SHEETS de tools/bake_enemies.html,
# numero por numero (el por que de cada encuadre esta explicado alla). Lo lee hornear_hoja.py.
#
# Cada hoja: fw x fh (el cuadro), cols, dist/fov/lookY/elev (la camara), baseYaw/quarter (el volteo
# hacia la camara) y `frames`, una pose por cuadro en el orden de la hoja:
#   modelo  'puente:<archivo>'   el modelo de three.js tal cual (tools/blender/out/puente/, lo vuelca
#                                exportar_run.js)
#           'bl:<funcion>[:arg]' un modelo hecho en Blender (tools/blender/modelos_enemigos.py)
#   yaw, roll  en radianes
#
# FASE 2 (3/10/2026): los aviones enemigos — el helicoptero, los cinco britanicos, la Chancha, el
# caza del pasillo y las tres hojas del Sea Harrier.
# FASE 3 (3/10/2026): los buques — las cuatro clases de costado, de proa y hundiendose (buques.js),
# el casco de la fragata del mastil de mar y la barcaza.
# FASE 4 (3/10/2026): tierra — el Rapier, el equipo de misil al hombro, el camion AA, el radar, el
# deposito, el puesto, la carpa y el globo.
# FASE 5 (4/10/2026): los RESTOS (tools/models/restos.js, con la camara de su version viva), las
# PARTES del despiece (la hoja de piezas, tools/bake_partes.html) y la MUNICION (bomba, misil y el
# Sidewinder, tools/bake_ammo.html). Estas dos ultimas no son de assets/world/enemies: llevan
# `destino` (donde va la hoja) y `cajas=False` (no se miden: su grilla la sabe el render).
import math

R = math.pi / 180

# (25/11, el autor: "los helicopteros enemigos tambien se ven duros, mas poses"): 25 yaws (eran 8 — de frente a perfil
# de a 3,75° en vez de 13°) x 2 fases del rotor
HELO_YAWS = 25
def _helo(fuente):
    """HELO_YAWS yaws (de frente a perfil, cola a la derecha) x 2 fases del rotor."""
    return [dict(modelo=fuente % ph, yaw=i / (HELO_YAWS - 1) * math.pi / 2) for ph in (0, 1) for i in range(HELO_YAWS)]

# LA CHANCHA: los cuatro conos de helice y la boca de los dos pods de manguera, estribor (ancla 4) y
# babor (ancla 5). CH_MOT y CH_POD son los de tools/blender/modelos_enemigos.py
CH_MOT = [2.9, 5.9]
CH_POD = (8.0, 0.80, 1.15)
_conos = sorted(x for mx in CH_MOT for x in (-mx, mx))

# el orden de los cuadros de la hoja `cartas` (src/data/iconos_cartas.js lo repite: si se cambia aca, alla)
ICONOS_CARTAS = ['canon', 'cinta', 'bala', 'brp', 'snakeye', 'espoleta', 'ter', 'exocet',
                 'chafitas', 'chapa', 'casco', 'llave', 'a4', 'caja_herr', 'motor', 'reloj',
                 'cajon', 'tanques', 'hercules', 'arena', 'rasante', 'radar', 'neptune', 'auriculares',
                 'antena', 'mirage', 'learjet', 'pinza', 'terreno', 'itb', 'paracaidas', 'pirueta',
                 'fideos',   # (20/10: la maquina de fideos, la carta de las primeras chafitas)
                 'aerosol',  # (17/11: el siliconado M-60 del parabrisas)
                 'bidon',    # (23/11: el bidon verde de la Chancha)
                 # (25/11: la tanda del album — la eyeccion, el Rapier, las chafitas por carga, cada pirueta)
                 'eyeccion', 'rapier', 'chaf2', 'chaf3', 'chaf4', 'chaf_rec', 'chaf_den',
                 'pir_mask', 'pir_splits', 'pir_breakt', 'pir_loyo', 'pir_sturn', 'pir_popup', 'pir_hiyo', 'pir_jink',
                 'pir_spin', 'pir_climb', 'pir_climbmax', 'pir_barrel', 'pir_salto',
                 'llave_bomba']   # (3/12: DESATASCAR, la bomba con la llave)

# LA FAUNA ANIMADA (4/12): los angulos de vista del mar (de costado, mas de frente, mas de espaldas) y las poses del salto,
# cuadro por cuadro (X = cabeceo, + nariz arriba; Z = rolido). La ballena y la orca salen casi paradas, giran en el aire y
# caen de costado; el delfin y la tonina hacen el arco de punta a punta.
YAWS_MAR = (math.pi / 2 + 0.35, math.pi / 2 + 0.95, math.pi / 2 - 0.35)
SALTO_GRANDE = [[('X', x)] + ([('Z', z)] if z else []) for (x, z) in (
    (1.25, 0), (1.2, 0.15), (1.1, 0.35), (0.95, 0.6), (0.8, 0.9), (0.6, 1.2), (0.4, 1.45), (0.15, 1.6), (-0.1, 1.65), (-0.35, 1.6))]
SALTO_CHICO = [[('X', 0.85 - 1.7 * i / 9)] for i in range(10)]
COLA_ARRIBA = (-0.5, -0.9, -1.3, -1.45, -1.2, -0.8)

HOJAS = {
    # LOS HELICOPTEROS, HECHOS EN BLENDER (4/10/2026, tools/blender/modelos_helos.py): el de siempre
    # es el Sea King HC.4 verde de los comandos
    'helo': dict(fw=64, fh=48, dist=15, lookY=0.15, cols=HELO_YAWS, frames=_helo('bl:seaKingVerde:%d')),
    **{'helo_' + m.lower(): dict(fw=128, fh=96, dist=19, lookY=0.3, cols=HELO_YAWS, frames=_helo('bl:' + m + ':%d'))
       for m in ('seaKing', 'wessex', 'seaLynx', 'gazelle', 'scout')},
    # (23/11, el autor: "rehorneala") AL DOBLE: de cerca, en la cita, ocupa media pantalla y los 160 px se estiraban
    # y NUEVE alabeos en vez de tres (el autor: "debe moverse mas fluido"): render/chancha.js elige el cuadro por la
    # velocidad de la deriva, sin saltos. El del medio (4) es el nivelado.
    'chancha': dict(fw=320, fh=224, dist=40, elev=12, lookY=2.8, baseYaw=0, cols=9, nivelado=4,
                    frames=[dict(modelo='bl:hercules', roll=-0.12 + 0.03 * i) for i in range(9)],
                    puntos=[(x, 1.10, -4.35) for x in _conos] + [(sg * CH_POD[0], CH_POD[1], CH_POD[2]) for sg in (1, -1)]),
    'jet': dict(fw=128, fh=96, dist=16, lookY=0.2, cols=5, nivelado=2,
                frames=[dict(modelo='bl:caza', roll=a * R) for a in (-30, -15, 0, 15, 30)]),
    # (25/11, el autor: "los Harriers de frente tambien se ven duros, mas poses"): 25 alabeos (uno cada 2,5°, el mismo
    # rango de ±30°) x 5 cabeceos (+10…-10 de a 5°: la trompa sube y baja). `nivelado` = el cuadro derecho del medio
    # (13/12, paso D: "como un avion jugable mas") con la CAMARA DE LAS HOJAS DEL JUGADOR y al doble (168 px), el modelo nuevo.
    # Las mismas poses: `rots` es la misma matriz de posar() — Rx(-p) Rz(r) Ry(pi) = Ry(pi) Rx(p) Rz(-r)
    'harrier': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=25, nueva=True, nivelado=2 * 25 + 12,
                    frames=[dict(modelo='bl:harrier', rots=[('Y', math.pi), ('X', p * R), ('Z', -a * R)])
                            for p in (10, 5, 0, -5, -10) for a in [x / 2 for x in range(-60, 61, 5)]]),
    'harrier_rear': dict(fw=128, fh=96, dist=16, lookY=0.2, baseYaw=0, cols=5, nivelado=2,
                         frames=[dict(modelo='bl:harrier:atras', roll=a * R) for a in (-30, -15, 0, 15, 30)]),
    # (13/12, paso D) la VUELTA EN U de a 15° (13 cuadros, eran 5) con la misma camara, al doble; el alabeo de la virada
    # sigue la curva de antes (0 → -35° de costado → 0)
    'harrier_turn': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=13, nueva=True,
                         frames=[dict(modelo='bl:harrier', rots=[('Y', d * R), ('Z', -35 * math.sin(d * R) * R)])
                                 for d in range(0, 181, 15)]),
    # ---------------- FASE 3: LOS BUQUES ----------------
    # (remodelados en Blender el 4/10/2026: tools/blender/modelos_buques.py)
    # El teleobjetivo casi ortografico (2,42° a 90 unidades) y `clipY: 0`: nada bajo la flotacion,
    # asi el borde de abajo del contenido ES la linea de agua (ver bake_enemies.html).
    **{('buque_' + c): dict(fw=240, fh=72, dist=90, fov=2.42, lookY=1.76, clipY=0, baseYaw=0, quarter=math.pi / 2,
                            cols=3, nivelado=1, frames=[dict(modelo='bl:' + c, roll=a) for a in (-0.04, 0, 0.04)])
       for c in ('t42', 't21', 'log', 'cv')},
    # LA BASE COSTERA (12/10/2026, modelos_tierra.py `base_costera`): el blanco en tierra, horneado con
    # el MISMO teleobjetivo de costado que los buques — ocupa la eslora y apoya en el piso (clipY 0).
    # Un solo cuadro: en tierra no se hamaca. Hoja NUEVA (no hubo version de three.js).
    'base_costera': dict(fw=240, fh=72, dist=90, fov=2.42, lookY=1.76, clipY=0, baseYaw=0, quarter=math.pi / 2,
                         cols=1, nueva=True, frames=[dict(modelo='bl:base_costera')]),
    **{('proa_' + c): dict(fw=56, fh=72, dist=90, fov=2.42, lookY=1.64, clipY=0, baseYaw=0, quarter=0,
                           cols=3, nivelado=1, frames=[dict(modelo='bl:' + c, roll=a) for a in (-0.05, 0, 0.05)])
       for c in ('t42', 't21', 'log', 'cv')},
    **{('hundido_' + c): dict(fw=240, fh=72, dist=90, fov=3.15, lookY=2.0, clipY=0, baseYaw=0, quarter=math.pi / 2,
                              cols=2, frames=[dict(modelo='bl:hundido:%s:%d' % (c, n)) for n in (1, 2)])
       for c in ('t42', 't21', 'log', 'cv')},
    # LA FRAGATA DEL MAR ABIERTO (el obstaculo `mast`), DE COSTADO desde el 4/10: cruza el pasillo
    # navegando de lado, y vista casi de proa era un bulto gris ("¿estos barquitos estan horneados bien?"
    # — no). Es el Tipo 21, con la PROA A LA DERECHA (el juego la espeja cuando navega a la izquierda).
    # Y los CIVILES que salen en su lugar cada tanto: el pesquero y el costero de las islas.
    **{k: dict(fw=64, fh=48, dist=16, lookY=1.3, clipY=0, baseYaw=0, quarter=-math.pi / 2, cols=1, frames=[dict(modelo=m)])
       for k, m in (('fragata', 'bl:t21'), ('pesquero', 'bl:pesquero'), ('costero', 'bl:costero'))},
    'fragata_real': dict(fw=64, fh=48, dist=21.0, lookY=1.9, clipY=0, baseYaw=0, quarter=-math.pi / 2, cols=1, frames=[dict(modelo='bl:fragata_real')]),
    'lcu': dict(fw=72, fh=48, dist=17, lookY=0.9, quarter=-0.55, cols=3, nivelado=1,
                frames=[dict(modelo='bl:lcu', roll=a) for a in (-0.09, 0, 0.09)]),
    # ---------------- FASE 4: TIERRA ----------------
    # TODO LO DEL TERRENO VA SIN CONTORNO (el autor, 4/10: "a todo lo del terreno conviene quitarle
    # contorno"): las instalaciones, sus restos y la vegetacion se asientan en el suelo en vez de
    # recortarse encima. Lo que vuela o flota lo conserva.
    # (remodelado en Blender el 4/10/2026: tools/blender/modelos_tierra.py)
    # todos en 3/4 (`quarter`): de frente los caños y los misiles apuntan a la camara y son palitos
    'radar': dict(contorno=False, fw=48, fh=48, dist=17, lookY=1.7, quarter=0.5, cols=4,
                  frames=[dict(modelo='bl:radar:%r' % (i * math.pi / 4)) for i in range(4)]),
    'aatruck': dict(contorno=False, fw=56, fh=48, dist=16, lookY=1.3, quarter=0.5, cols=3,
                    frames=[dict(modelo='bl:camion_aa:%r' % a) for a in (-0.5, 0, 0.5)]),
    'balloon': dict(fw=48, fh=48, dist=11, lookY=0, quarter=0.4, cols=3,
                    frames=[dict(modelo='bl:globo', roll=a) for a in (-0.12, 0, 0.12)]),
    # el globo del TUTORIAL con las caritas pintadas con aerosol (18/11): una FILA por carita (4), las mismas
    # 3 poses de rolido; al doble de pixeles para que la cara se lea. Solo lo dibuja el blanco de practica.
    'balloon_cara': dict(fw=96, fh=96, dist=11, lookY=0, quarter=0.4, cols=3, nueva=True,
                         frames=[dict(modelo='bl:globo:%d' % c, roll=a) for c in range(4) for a in (-0.12, 0, 0.12)]),
    'aa': dict(contorno=False, fw=48, fh=48, dist=14, lookY=1.2, quarter=0.45, cols=2,
               frames=[dict(modelo='bl:nido_rapier:%r' % a) for a in (0.55, 0.8)]),
    'manpad': dict(contorno=False, fw=48, fh=48, dist=9, lookY=0.7, quarter=0.45, cols=2,
                   frames=[dict(modelo='bl:manpad:%r' % a) for a in (0.7, 1.0)]),
    'tent': dict(contorno=False, fw=48, fh=48, dist=12, lookY=0.6, quarter=0.35, cols=1, frames=[dict(modelo='bl:carpa')]),
    'depot': dict(contorno=False, fw=64, fh=48, dist=15, lookY=1.0, quarter=0.4, cols=1, frames=[dict(modelo='bl:deposito')]),
    # EL BIDON que se agarra en POR LA PATRIA y el CICLO (18/10, modelos_tierra.bidon): GAS en amarillo, y cuatro
    # cuadros que lo hacen girar un poco (render/world.js los recorre mientras flota). Nuevo: sin version de three.
    'bidon': dict(contorno=False, fw=72, fh=88, dist=5.0, lookY=0.85, quarter=0.0, cols=4, nueva=True,
                  frames=[dict(modelo='bl:bidon:%r' % a) for a in (-0.35, -0.12, 0.12, 0.35)]),
    # EL POSTE DE LUZ (6/12, modelos_tierra.poste_luz): el VANO que cruza el pasillo (la red de Stanley y de lo militar).
    # Una FILA por variante (madera, hormigon, hormigon con transformador) y dos columnas: la rienda a un lado y al otro
    # (los dos postes del vano, cada uno con la suya hacia afuera). Las anclas son POSTE_ANCLAS (punta, cruceta x2,
    # neutro, pie): de ahi cuelga render/world.js los cables. Sin contorno, como todo lo de tierra.
    'postes': dict(contorno=False, fw=112, fh=128, dist=30, lookY=5.2, quarter=0.35, cols=2, nueva=True,
                   puntos=[(0, 10.30, 0), (0, 9.65, -0.9), (0, 9.65, 0.9), (-0.30, 8.25, 0), (0, 0, 0)],
                   frames=[dict(modelo='bl:poste_luz:%s:%s' % (v, l), yaw=y) for v in ('madera', 'hormigon', 'trafo')
                           for (l, y) in (('1', 0), ('-1', 0))]),
    # EL POSTE DEL TELEFONO DEL CAMPO (6/12, modelos_tierra.poste_tel): la `linea` que corre a lo largo del pasillo —
    # afuera de Stanley no habia red electrica, lo que unia los establecimientos era el telefono del campo, UN hilo con
    # retorno por tierra—. Fila 0 madera, 1 caño galvanizado; columna 0 un poste de la linea, 1 el de la punta (`fin`:
    # la bajada a tierra y la rienda de remate). Anclas = TEL_ANCLAS (el aislador, el pie).
    'postes_tel': dict(contorno=False, fw=48, fh=80, dist=19, lookY=3.2, quarter=0.35, cols=2, nueva=True,
                       puntos=[(0.32, 6.35, 0), (0, 0, 0)],
                       frames=[dict(modelo='bl:poste_tel:%s:%s' % (v, f)) for v in ('madera', 'metal') for f in ('0', '1')]),
    'bldg': dict(contorno=False, fw=64, fh=48, dist=14, lookY=1.4, quarter=0.35, cols=1, frames=[dict(modelo='bl:puesto')]),
    # ---------------- FASE 5: LOS RESTOS ----------------
    # (remodelados en Blender el 4/10/2026: tools/blender/modelos_restos.py, con los modelos nuevos; cuatro
    # con la camara un paso mas atras: el resto desparramado es mas ancho que el vivo, y el `wu` los empareja)
    'resto_aa': dict(contorno=False, fw=48, fh=48, dist=18, lookY=0.8, quarter=0.45, cols=1, frames=[dict(modelo='bl:restoAA')]),
    'resto_manpad': dict(contorno=False, fw=48, fh=48, dist=13, lookY=0.4, quarter=0.45, cols=1, frames=[dict(modelo='bl:restoManpad')]),
    'resto_aatruck': dict(contorno=False, fw=56, fh=48, dist=16, lookY=0.9, quarter=0.5, cols=1, frames=[dict(modelo='bl:restoAATruck')]),
    'resto_radar': dict(contorno=False, fw=48, fh=48, dist=18, lookY=1.0, quarter=0.5, cols=1, frames=[dict(modelo='bl:restoRadar')]),
    'resto_depot': dict(contorno=False, fw=64, fh=48, dist=15, lookY=0.8, quarter=0.4, cols=1, frames=[dict(modelo='bl:restoDepot')]),
    'resto_bldg': dict(contorno=False, fw=64, fh=48, dist=14, lookY=1.0, quarter=0.35, cols=3,
                       frames=[dict(modelo='bl:restoBldg:%d' % n) for n in range(3)]),
    'resto_tent': dict(contorno=False, fw=48, fh=48, dist=12, lookY=0.25, quarter=0.35, cols=1, frames=[dict(modelo='bl:restoTent')]),
    'resto_helo': dict(contorno=False, fw=64, fh=48, dist=16.5, lookY=1.15, quarter=0.4, cols=1, frames=[dict(modelo='bl:restoHelo')]),
    'resto_jet': dict(contorno=False, fw=64, fh=48, dist=19, lookY=0.6, quarter=0.35, cols=1, frames=[dict(modelo='bl:restoJet')]),
    'resto_lcu': dict(fw=72, fh=48, dist=17, lookY=0.5, quarter=-0.55, cols=2,
                      frames=[dict(modelo='bl:restoLcu:%d' % n) for n in range(2)]),
    # EL GLOBO SONDA (14/12, obstaculo `radiosonda`, reemplaza al globo de barrera en el pasillo; modelos_sonda.py): el globo
    # con su paracaidas en 3 balanceos (como `balloon`; el hilo lo dibuja el juego), la radiosonda sola (4 giros colgando +
    # 8 pasos cayendo, para cuando se corta o revienta) y los jirones del latex reventado (4 variantes)
    'radiosonda': dict(fw=48, fh=48, pos=(0, 0.2, 9.0), lookY=-0.45, quarter=0.4, cols=3, nueva=True,
                       frames=[dict(modelo='bl:sonda_vuelo:%r' % b) for b in (-1, 0, 1)]),
    'radiosonda_caja': dict(fw=28, fh=28, pos=(0, -0.02, 2.2), fov=15.2, lookY=-0.02, quarter=0.4, cols=4, nueva=True,
                            frames=[dict(modelo='bl:sonda_caja:%r' % (i * 0.8)) for i in range(4)]
                            + [dict(modelo='bl:sonda_caja_cae:%d' % n) for n in range(8)]),
    'radiosonda_jirones': dict(fw=32, fh=32, pos=(0, 0.3, 4.0), lookY=0.15, quarter=0.4, cols=4, nueva=True,
                               frames=[dict(modelo='bl:sonda_jirones:%d' % n) for n in range(4)]),
    'resto_balloon': dict(fw=48, fh=48, dist=13, lookY=-0.6, quarter=0.4, cols=1, frames=[dict(modelo='bl:restoBalloon')]),
    # ---------------- FASE 5: LAS PARTES DEL DESPIECE ----------------
    # (remodeladas en Blender el 4/10/2026, como la municion: tools/blender/modelos_partes.py)
    # una fila por pieza EN EL ORDEN DE data/despiece.js (PARTES_HOJA), ocho giros por fila; la pieza
    # volcada en 3/4 (x 0.42, z 0.2) y girando adentro — los grupos de bake_partes.html
    'partes': dict(fw=48, fh=48, pos=(0, 1.5, 5.9), fov=26, lookY=0, cols=8, cajas=False,
                   destino='assets/world/explosions/partes.png',
                   frames=[dict(modelo='bl:parte:' + n, rots=[('X', 0.42), ('Z', 0.2), ('Y', y * R)])
                           for n in ('ala', 'deriva', 'estab', 'morro', 'cola', 'fuselaje', 'cabina', 'tanque', 'tren', 'panel',
                                     'rotor', 'botalon', 'plato', 'canon', 'motor', 'tambor', 'rueda', 'rampa', 'funda', 'cable')
                           for y in (0, 45, 90, 135, 180, 225, 270, 315)]),
    # ---------------- FASE 5: LA MUNICION ----------------
    # SIN CONTORNO: a este tamaño el cuerpo es todo borde (ver armar_enemigos.py)
    'municion': dict(fw=16, fh=16, pos=(0, 0.55, 6.4), fov=26, lookY=0, cols=6, cajas=False, contorno=False,
                     destino='assets/ammo/municion.png',
                     frames=[dict(modelo='bl:municion_' + m, rots=[('X', v * R)]) for m in ('bomba', 'misil')
                             for v in (0, 15, 30, 45, 62, 80)]),
    'aim9': dict(fw=32, fh=32, pos=(0, 0.3, 7.4), fov=26, lookY=0, cols=10, cajas=False, contorno=False,
                 destino='assets/ammo/aim9.png',
                 frames=[dict(modelo='bl:municion_aim9', rots=[('X', v * R)]) for v in range(0, 181, 20)]),
    # LA ESTAMPITA DEL ALBUM (25/11/2026, el autor: "tiene que mostrar un misil, el SIDEWINDER"): el mismo
    # modelo, quieto (sin la boca encendida) y grande, en diagonal y en 3/4 como la foto — la nariz abajo a
    # la izquierda, girado sobre su eje para que las aletas no queden de canto (render/menus.js albumIcono)
    'aim9_album': dict(nueva=True, fw=128, fh=128, pos=(0, 0, 13.0), fov=13, lookY=0, cols=1, cajas=False,
                       destino='assets/ammo/aim9_album.png',
                       frames=[dict(modelo='bl:municion_aim9:0:0', rots=[('Z', 135 * R), ('X', 80 * R), ('Z', 25 * R)])]),
    # LAS CHAFITAS (8/10/2026, el autor: "en Blender tienen que estar horneados tambien, son cilindros de
    # 16 cm"): el tubo que larga cada carga, nuevo y solo de Blender. Seis vistas como la municion —de
    # punta (0) a de costado (5)—; el giro en el plano y el destello los pone el juego (game.js
    # drawChapitas, render/chafita.js). Sin contorno: a este tamaño el tubo es todo borde.
    'chafita': dict(nueva=True, fw=16, fh=16, pos=(0, 0.0, 6.4), fov=26, lookY=0, cols=6, cajas=False, contorno=False,
                    destino='assets/ammo/chafita.png',
                    frames=[dict(modelo='bl:municion_chafita', rots=[('X', v * R)]) for v in (0, 18, 36, 54, 72, 90)]),
    # …Y LAS TIRAS que salen de el y forman la nube (la foto del autor, 8/10: cintas de aluminio
    # arrugadas): 4 variantes (filas) x 6 vistas, cada una volteada en dos ejes para que no sean la misma
    # cinta girando
    'tira': dict(nueva=True, fw=16, fh=16, pos=(0, 0.0, 1.7), fov=26, lookY=0, cols=6, cajas=False, contorno=False,
                 destino='assets/ammo/tira.png',
                 frames=[dict(modelo='bl:municion_tira:%d' % v, rots=[('X', a * R), ('Y', a * 0.7 * R)])
                         for v in range(4) for a in (0, 30, 60, 90, 120, 150)]),
    # …Y LA BENGALA del cartucho (el autor, 8/10: "una bengalita marron con fuego y humo saliendo"): el
    # tubito de carton ardiendo por abajo, 8 cuadros de fuego latiendo. Sin volteo: siempre de costado
    'bengala': dict(nueva=True, fw=24, fh=32, pos=(0, 0.05, 2.6), fov=26, lookY=0.05, cols=8, cajas=False, contorno=False,
                    destino='assets/ammo/bengala.png',
                    frames=[dict(modelo='bl:municion_bengala:%d' % f, rots=[]) for f in range(8)]),
    # LOS DIBUJOS DE LAS CARTAS DEL BANCO (18/10/2026, tools/blender/modelos_cartas.py): un cuadro por dibujo, en
    # el orden de ICONOS_CARTAS (el mismo que src/data/iconos_cartas.js). Cada modelo se posa y encuadra solo
    # (`rots` vacio); teleobjetivo de frente para que no se deformen. Con contorno: van sobre la carta.
    # (24/12) EL JUEGO YA NO USA ESTA: la hoja es de 128 y la arma tools/cartas_hoja.py; esta sale aparte para no pisarla
    'cartas': dict(nueva=True, fw=96, fh=96, pos=(0, 0, 12), fov=18, lookY=0, cols=8, cajas=False,
                   destino='assets/source/hud/cartas_blender.png',
                   frames=[dict(modelo='bl:carta_' + k, rots=[]) for k in ICONOS_CARTAS]),
    # ---------------- EL FUEGO Y EL HUMO (4/10/2026, tools/blender/modelos_fuego.py) ----------------
    # HOJAS NUEVAS: hasta hoy el fuego y el humo se dibujaban por codigo con rectangulos. De frente y sin
    # volteo (`rots` vacio), sin contorno (el fuego no tiene borde oscuro) y sin caja (la grilla la sabe
    # render/fuego.js).
    # LA LLAMA: 8 cuadros de parpadeo x 2 variantes (filas), la base al pie del cuadro
    'fuego': dict(nueva=True, fw=32, fh=48, pos=(0, 1.42, 10), fov=18, lookY=1.42, cols=8, cajas=False, contorno=False,
                  destino='assets/world/explosions/fuego.png',
                  frames=[dict(modelo='bl:llama:%d:%d' % (f, v), rots=[]) for v in (0, 1) for f in range(8)]),
    # LAS BOCANADAS DE HUMO: 8 formas x 2 tonos (fila 0 negro de incendio, fila 1 gris). Con luz: si.
    'humo': dict(nueva=True, fw=32, fh=32, pos=(0, 0.1, 10), fov=15, lookY=0.1, cols=8, cajas=False, contorno=False,
                 destino='assets/world/explosions/humo.png',
                 frames=[dict(modelo='bl:bocanada:%d:%s' % (v, t), rots=[]) for t in ('negro', 'gris') for v in range(8)]),
    # ---------------- EL HARRIER, HORNEADO COMO TU AVION (4/10/2026) ----------------
    # Pedido del autor: "hornea a los Harrier de la misma forma que esta horneado mi avion, porque va a
    # verse detras y tiene que tener la misma movilidad". LA MISMA CAMARA que tools/blender/hornear.py
    # usa para las hojas de los aviones jugables (cola, (0, 2.4, 12.5) mirando a 0.15, 24° recalculados
    # para el cuadro cuadrado de 84 → 40.81° verticales), los MISMOS 9 alabeos (-60..+60) y los cabeceos
    # de las dos hojas del jugador en una sola: filas 0-2 = +14, 0, -14 (sheet.png) y 3-4 = +32, -32
    # (sheet2.png, las piruetas). La pose como en hornear.py: cabeceo en X y alabeo en Z, sin volteo.
    # (25/11, el autor: "los Harriers detras se notan muy DUROS sus movimientos"): de 9 alabeos x 3 cabeceos (y dos filas de
    # piruetas que no se usaban) a 25 alabeos (uno cada 5°) x 9 cabeceos (uno cada 3,5°), como la hoja fina del jugador
    # ---------------- EL EXOCET PILOTABLE (5/12/2026, el autor: "utilizar el modelado del exocet y hacerlo AVION") ----------------
    # El AM39 de modelos_libro.py, horneado COMO TU AVION: la misma camara de cola, 9 alabeos (-60..+60) x 3 cabeceos
    # (+14, 0, -14) — la grilla de sheet.png de los jugables, asi el juego lo dibuja con el mismo codigo (render/plane.js).
    # A escala de juego (`exocet_cola`, x5): con sus 4,69 m reales a la distancia del avion era una aguja.
    'exocet_cola': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=9, nueva=True, cajas=False,
                        destino='assets/planes/exocet/sheet.png',
                        frames=[dict(modelo='bl:exocet_cola', rots=[('X', p * R), ('Z', a * R)])
                                for p in (6, 2, -3) for a in range(-60, 61, 15)]),   # (5/12: de atras, apenas desde arriba — como los aviones)
    # (5/12, el autor: "el rol del misil se ve HORRIBLE, deberia verse desde atras, tiene que tener los mismos movimientos
    # que el avion, si lo rolas gira como si fuese un papel"): EL TONEL DEL EXOCET, como la hoja 8 del avion — la vuelta
    # entera sobre su eje cada 10° (36 columnas; columna c = rolido c*10° en el sentido de [E], alabeo NEGATIVO como en
    # hornear.py tonelp) por NUEVE cabeceos (de +6 a -3, los extremos de exocet_cola). Misma camara de cola: el juego
    # (render/exocet.js) elige el cuadro del angulo y la pantalla no gira.
    # (5/12, el autor: "el doble o triple de calidad"): las dos hojas del Exocet al DOBLE (168 px el cuadro), como las _hd
    'exocet_tonel': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=36, nueva=True, cajas=False,
                         destino='assets/planes/exocet/tonel.png',
                         frames=[dict(modelo='bl:exocet_cola', rots=[('X', p * R), ('Z', -t * R)])
                                 for p in (6, 5, 4, 3, 2, 0.75, -0.5, -1.75, -3) for t in range(0, 360, 10)]),
    # (22/12, el autor: "el exocet todavia visualmente no me convence cuando lo estoty manejando, se siente qe es un papel qe
    # esta apuntando hacia arriba"): LA HOJA DE VUELO. La camara va EN EL EJE del misil —nivelado, la trompa queda tapada por la
    # cola, no arriba— y se hornea lo que le faltaba: la GUIÑADA. Cuadro (fila = cabeceo x 9 + guiñada; columna = rolido cada 10
    # grados, un cuarto de vuelta: el misil es igual cada 90). El sol, mas de arriba y de adelante, y la sombra mas honda.
    'exocet_vuelo': dict(fw=120, fh=120, pos=(0, 0, 15.6), fov=29.72, lookY=0, cols=9, nueva=True, cajas=False,
                         sol=(-3.2, 6, 0.6), bandas=[(0.0, (0.34, 0.38, 0.50)), (0.10, (0.66, 0.68, 0.75)), (0.34, (0.88, 0.88, 0.88)), (0.62, (1.08, 1.04, 0.96))],
                         destino='assets/planes/exocet/vuelo.png',
                         frames=[dict(modelo='bl:exocet_vuelo', rots=[('Y', -y * R), ('X', p * R), ('Z', -t * R)])
                                 for p in (17, 14, 11, 8, 5.5, 1.5, -3.5, -8, -13) for y in (-16, -12, -8, -4, 0, 4, 8, 12, 16) for t in range(0, 90, 10)]),
    # (13/12, paso B: "el doble de calidad") al DOBLE, 168 px, con el modelo nuevo: el `wu` del juego no cambia
    'harrier_cola': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=25, nueva=True,
                         frames=[dict(modelo='bl:harrier:atras', rots=[('X', p * R), ('Z', a * R)])
                                 for p in (14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14) for a in range(-60, 61, 5)]),
    # (13/12, el autor: "el Harrier tiene que verse como un avion jugable mas", PASO C) LA PASADA: el Harrier de cola visto
    # CORRIDO — cuando te pasa al lado se le ve el COSTADO. Misma camara que harrier_cola, al DOBLE (168 px: es el que se ve
    # enorme), y el yaw por FUERA de todo: filas = 7 yaws (0..60 de a 10; el lado de enfrente es el espejo) x 3 cabeceos,
    # columnas = 13 alabeos (-60..60 de a 10, el mismo sentido que harrier_cola). render/caza.js elige el yaw del angulo
    # con que la camara lo ve
    'harrier_pasa': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=13, nueva=True,
                         frames=[dict(modelo='bl:harrier:atras', rots=[('Y', y * R), ('X', p * R), ('Z', a * R)])
                                 for y in range(0, 61, 10) for p in (10.5, 0, -10.5) for a in range(-60, 61, 10)]),
    # (22/12, el autor: "el harrier tambien qe tenga buena movilidad... sirve qe este bien horneado") LA VUELTA ENTERA: de cola (0°) a
    # de frente (180°) de a 5°, y en cada una los 25 alabeos de harrier_cola. Con esta el costado y la vuelta en U pasan de a 5° en
    # vez de a 10 y a 15. Solo UPGRADE (`_up.png`), sin hoja vieja: la elige `poseHarrier` (render/aviones_nuevos.js). El otro lado, espejado
    'harrier_giro': dict(fw=168, fh=168, pos=(0, 2.4, 12.5), fov=40.8078, lookY=0.15, cols=25, nueva=True, cajas=False,
                         frames=[dict(modelo='bl:harrier:atras' if y <= 95 else 'bl:harrier', rots=[('Y', y * R), ('Z', a * R)])
                                 for y in range(0, 181, 5) for a in range(-60, 61, 5)]),
    # (22/12) EL GR.3 QUE VIENE DE FRENTE, con la misma camara que `jet`: 25 alabeos (±30° de a 2,5) en vez de 5 de a 15. Solo UPGRADE
    'jet_fino': dict(fw=128, fh=96, dist=16, lookY=0.2, cols=25, nueva=True, cajas=False,
                     frames=[dict(modelo='bl:caza', roll=a * R) for a in [x / 2 for x in range(-60, 61, 5)]]),
    # ---------------- FASE 6: LOS SOLDADOS Y LA EYECCION (4/10/2026, tools/blender/modelos_soldados.py) ----------------
    # LA INFANTERIA: el encuadre de tools/bake_soldiers.html — la celda es una VENTANA FIJA de 2,9 unidades
    # con el suelo en la fila 20 (el juego ancla por la celda, no por una caja), de perfil mirando a la
    # izquierda. 7 columnas (6 del paso + cuerpo a tierra) x 2 filas (guarnicion / desembarco con bergen).
    # Con EL CONTORNO DE DOS TONOS de bake_common.js (claro arriba-izquierda, oscuro abajo-derecha): el
    # soldado tiene que leerse sobre turba, arena y nieve en la misma partida.
    # AL DOBLE (48 px; el autor, 9/10: "los soldados se ven horribles, no parecen soldados"): a 24 px el
    # soldado media 14 px y el contorno claro de dos tonos lo dejaba en esqueleto. Mismo encuadre (la
    # grilla de diseño sigue siendo 24, render/soldiers.js RES), miembros mas gruesos (modelos_soldados
    # LEGIBLE) y el contorno de dos tonos mas SUAVE: sin el, el camuflaje lo perdia sobre la turba.
    # A 96 PX Y CON DOS POSES MAS (27/11, el autor: "mejorar los soldados argentinos visualmente"): en la base del
    # despegue la camara los agarra cerca y la celda de 48 se estiraba al doble, borrosa. Ahora 96 px (RES 4 en
    # render/soldiers.js), el FAL de verdad (modelos_soldados `fal`), el conscripto con el CASCO GRANDE de las islas
    # (`isl_*`), y dos columnas nuevas: 7 DE GUARDIA (parado, el FAL al pecho) y 8 RODILLA EN TIERRA (apuntando afuera).
    'soldados': dict(fw=96, fh=96, pos=(0, 0.9667, 6.8217), fov=24, lookY=0.9667, cols=9, cajas=False,
                     contorno2=('#7f8258', '#14170e'),
                     destino='assets/world/soldats/soldados.png',
                     # fila 2: EL CONSCRIPTO ARGENTINO (casco M1 grande, oliva liso, 90 % de alto), sin bergen
                     frames=[dict(modelo=m, rots=[]) for b, bando in ((0, 'brit'), (1, 'brit'), (0, 'arg'))
                             for m in ['bl:soldado_corre:%d:%d:%s' % (i, b, bando) for i in range(6)]
                             + ['bl:soldado_tierra:%d:%s' % (b, bando), 'bl:soldado_guardia:%s' % bando, 'bl:soldado_rodilla:%s' % bando]]),
    # LOS QUE ATIENDEN LAS ARMAS, con la infanteria nueva (22/12): el mismo encuadre que `manpad` y `aa`. Y la posicion argentina de la costa
    'manpad_up': dict(contorno=False, fw=48, fh=48, pos=(0, 3.8090, 8.5418), lookY=0.7, quarter=0.45, cols=2, frames=[dict(modelo='bl:manpad_up:%r' % a) for a in (0.7, 1.0)]),
    'aa_up': dict(contorno=False, fw=48, fh=48, pos=(0, 5.2991, 13.4074), lookY=1.2, quarter=0.45, cols=2, frames=[dict(modelo='bl:nido_up:%r' % a) for a in (0.55, 0.8)]),
    # los tres de tierra modelados de nuevo (modelos_fauna_fina.py); mismas camaras y columnas que `lobo`, `elefante` y `oveja`
    **{k + '_up': dict(contorno=False, fw=64, fh=64, dist=d, lookY=ly, cols=8, nueva=True,
               frames=[dict(modelo='bl:%s_up:%.3f:%d' % (k, i / 4, alt), rots=[('Y', yaw)]) for yaw in (math.pi / 2 + 0.35, 0.9, math.pi - 0.5) for alt in (0, 1) for i in range(4)])
       for (k, d, ly) in (('lobo', 6.0, 0.45), ('elefante', 8.6, 0.5))},
    'oveja_up': dict(contorno=False, fw=32, fh=32, dist=4.2, lookY=0.45, cols=8, nueva=True,
                  frames=[dict(modelo='bl:oveja_up:' + m, rots=[('Y', yaw + dy)]) for yaw in (math.pi / 2 + 0.35, 0.9, math.pi - 0.5)
                          for (m, dy) in [('camina:%.3f' % (i / 4), 0) for i in range(4)] + [('pasta:%.3f' % (i / 3), 0) for i in range(3)] + [('parada', 0.5)]]),
    'trinchera': dict(contorno=False, fw=88, fh=36, pos=(0, 3.6855, 7.7605), fov=24, lookY=0.55, cols=1, frames=[dict(modelo='bl:trinchera', rots=[])]),
    # LA INFANTERIA DE UPGRADE (22/12, modelos_infanteria.py): el mismo encuadre que `soldados`, 192 px de celda (la hoja es de 48 al cuadruple).
    # Columnas 0-7 la carrera · 8 cuerpo a tierra · 9 y 10 de guardia · 11 rodilla en tierra · 12 y 13 saluda. Filas: boina verde, bordo con bergen, conscripto
    'soldados_up': dict(fw=48, fh=48, pos=(0, 3.2999, 6.4103), fov=24, lookY=0.9667, cols=14, cajas=False,
                        frames=[dict(modelo=m, rots=[]) for q in ('verde', 'bordo', 'arg')
                                for m in ['bl:inf_corre:%d:%s' % (i, q) for i in range(8)] + ['bl:inf_pose:%s:%s' % (p, q) for p in ('tierra', 'guardia', 'guardia2', 'rodilla', 'saluda', 'saluda2')]]),
    # LA EYECCION: el encuadre de bake_enemies.html. Filas 0 (el argentino) y 1 (el britanico): 4 cuadros
    # del asiento dando tumbos y 3 bajo la cupula hamacandose; fila 2, el asiento VACIO cayendo aparte.
    # El punto 0 es EL ARNES (el origen del modelo): el juego ancla los dos actos ahi.
    'eyectado': dict(fw=48, fh=76, dist=22, lookY=1.5, quarter=0.3, cols=7, puntos=[(0, 0, 0)],
                     frames=[f for b in ('arg', 'brit') for f in
                             [dict(modelo='bl:asiento:' + b, roll=n * math.pi / 2) for n in range(4)] +
                             [dict(modelo='bl:cupula:' + b, roll=a) for a in (-0.1, 0, 0.1)]] +
                            [dict(modelo='bl:asientoSolo', roll=n * math.pi / 2) for n in range(4)]),
    # ---------------- LA VEGETACION (4/10/2026, tools/blender/modelos_vegetacion.py) ----------------
    # HOJA NUEVA, sin caja (la grilla la sabe render/vegetacion.js). SIN ARBOLES: en las islas casi no
    # hay (el autor). 32x32 con la camara cerca y el suelo al pie; 6 variantes por fila:
    #   0 el pasto blanco / tussac   1 la murtilla   2 el tojo   — los tres EN GRIS: los tiñe el juego,
    #   entre verdes, amarillos y marrones claros segun el dia y la luz
    #   3 las FLORES del tojo solas (la mata de oclusor), en su amarillo, para dibujar encima sin teñir
    #   4 la cortadera (en gris)     5 las piedras blancas de cuarcita, en su color
    'matas': dict(contorno=False, nueva=True, fw=32, fh=32, pos=(0, 1.7, 8), fov=20, lookY=1.2, cols=6, cajas=False,
                  destino='assets/world/elements/matas.png',
                  frames=[dict(modelo='bl:%s:%d%s' % (m, v, x), rots=[('Y', v * 1.1)])
                          for m, x in (('pasto', ''), ('murtilla', ''), ('tojo', ':0'), ('tojo', ':1'), ('cortadera', ''), ('piedra', ''))
                          for v in range(6)]),
    # EL PASTO DEL SUELO (4/10/2026, brizna() en modelos_vegetacion.py): 8 matojos x 3 estados de viento
    # (fila 0 parado, 1 doblado, 2 acostado), en gris — los tiñe render/world.js con los tonos de pasto
    # del clima. 24x24 con el suelo al pie; la camara apenas por arriba, como se ve el campo volando.
    'pasto': dict(contorno=False, nueva=True, fw=24, fh=24, pos=(0, 0.62, 4), fov=15.6, lookY=0.45, cols=8, cajas=False,
                  destino='assets/world/elements/pasto.png',
                  frames=[dict(modelo='bl:brizna:%d:%d' % (v, w), rots=[]) for w in range(3) for v in range(8)]),
    # ---------------- LOS CRESTONES (4/10/2026, creston() en modelos_vegetacion.py) ----------------
    # El obstaculo `cliff` (se esquiva): tres hojas por FORMA (baja / media / alta: el juego elige por la
    # proporcion del obstaculo), 4 variantes x 2 filas (0 tierra adentro: cuarcita; 1 costa: arenisca).
    # Con caja medida: el juego estira el CONTENIDO al rectangulo de choque, asi que la caja importa.
    # Sin contorno (es terreno). De frente y apenas por arriba.
    **{'roca_' + f: dict(fw=96, fh=64, pos=(0, 3.2, 26), fov=15.5, lookY=2.15, cols=4, contorno=False, nueva=True,
                         frames=[dict(modelo='bl:creston:%s:%d:%d' % (f, v, c), rots=[]) for c in (0, 1) for v in range(4)])
       for f in ('baja', 'media', 'alta')},
    # LA FAUNA (4/12; animada el 4/12, el autor: "hace el 1 y el 2" — ciclos de verdad y 2-3 angulos). FILAS = angulos de
    # vista (el juego elige uno por bicho), COLUMNAS = los cuadros de sus ciclos (tools/blender/modelos_fauna.py `fase`):
    #   ballena / orca   0-7 nado (el cuerpo ondula, la cola bate) · 8-17 el salto entero (sale, gira, cae de costado)
    #                    · 18-23 la cola arriba (sube en abanico y vuelve a entrar)
    #   delfin / tonina  0-7 nado · 8-17 el salto (sale, cumbre, entra de cabeza)
    #   albatros         0-7 un aletazo entero · 8 planeando · 9-10 ladeado a cada lado
    #   pinguino         0-5 el paso · 6 parado · 7 parado mirando al costado
    #   oveja            0-3 camina · 4-6 pastando · 7 parada mirando
    #   lobo / elefante  0-3 respira (lobo erguido / elefante tirado) · 4-7 respira (lobo echado / elefante con la cabeza alta)
    **{k: dict(fw=fw, fh=fw, dist=d, lookY=0.0, cols=24 if cola else 18, nueva=True,
               frames=[dict(modelo='bl:%s:%s' % (k, m), rots=[('Y', yaw)] + r) for yaw in YAWS_MAR for (m, r) in (
                   [('%.3f' % (i / 8), [('X', 0.02)]) for i in range(8)]
                   + [('%.3f' % (i / 10), rr) for i, rr in enumerate(SALTO_GRANDE if cola else SALTO_CHICO)]
                   + ([('0', [('X', x)]) for x in COLA_ARRIBA] if cola else []))])
       for (k, fw, d, cola) in (('ballena', 128, 14, True), ('orca', 128, 11.5, True), ('delfin', 64, 6.5, False), ('tonina', 64, 6.5, False))},
    'albatros': dict(fw=64, fh=64, dist=5.6, lookY=0.0, cols=11, nueva=True,
                     frames=[dict(modelo='bl:albatros_ala:%.3f' % a, rots=[('Y', yaw), ('X', x)] + ([('Z', z)] if z else []))
                             for (yaw, x) in ((math.pi, 1.0), (math.pi / 2 + 0.35, 0.9), (math.pi - 0.7, 0.95))
                             for (a, z) in [(0.45 * math.sin(i / 8 * 2 * math.pi), 0) for i in range(8)] + [(0.05, 0), (0.05, 0.45), (0.05, -0.45)]]),
    'pinguino': dict(fw=48, fh=48, dist=2.3, lookY=0.37, cols=8, nueva=True,
                     frames=[dict(modelo='bl:' + m, rots=[('Y', yaw + dy)]) for yaw in (math.pi / 2 + 0.35, math.pi - 0.6, math.pi - 0.1)
                             for (m, dy) in [('pinguino_ciclo:%.3f' % (i / 6), 0) for i in range(6)] + [('pinguino', 0), ('pinguino', 0.6)]]),
    'oveja': dict(fw=32, fh=32, dist=4.2, lookY=0.45, cols=8, nueva=True,
                  frames=[dict(modelo='bl:' + m, rots=[('Y', yaw + dy)]) for yaw in (math.pi / 2 + 0.35, 0.9, math.pi - 0.5)
                          for (m, dy) in [('oveja_camina:%.3f' % (i / 4), 0) for i in range(4)] + [('oveja_pastar:%.3f' % (i / 3), 0) for i in range(3)] + [('oveja', 0.5)]]),
    # EL CABALLO CIMARRON (6/12, modelos_fauna.caballo): una FILA por pelaje (zaino, gateado, tordillo, overo) y diez
    # columnas: 0-7 el galope · 8 parado · 9 pastando. De costado y un poco de frente, como la oveja; el juego lo espeja.
    'caballo': dict(fw=72, fh=56, dist=6.0, lookY=0.95, cols=10, contorno=False, nueva=True,
                    frames=[dict(modelo='bl:caballo:%s:%s' % (p, m), rots=[('Y', math.pi / 2 + 0.35)])
                            for p in ('zaino', 'gateado', 'tordillo', 'overo')
                            for m in ['%.3f:galopa' % (i / 8) for i in range(8)] + ['0:parado', '0:pasta']]),
    **{k: dict(fw=64, fh=64, dist=d, lookY=ly, cols=8, nueva=True,
               frames=[dict(modelo='bl:%s_ciclo:%.3f:%d' % (k, i / 4, alt), rots=[('Y', yaw)]) for yaw in (math.pi / 2 + 0.35, 0.9, math.pi - 0.5)
                       for alt in (0, 1) for i in range(4)])
       for (k, d, ly) in (('lobo', 6.0, 0.45), ('elefante', 8.6, 0.5))},

    # ---------------- EL CAMPO: LA ESTANCIA (6/12/2026, tools/blender/modelos_campo.py) ----------------
    # El autor: "empeza a modelar con Blender algunas cosas para agregar … de forma esporadica". Hojas NUEVAS, sin
    # contorno (es terreno), con la camara de la `bldg` (de frente, 3/4 con `quarter`). Las arma systems/spawn.js
    # `armarEstancia`; las dibuja render/world.js (las casas como `bldg` con `hoja`, lo bajo como `campo`).
    #   casa_campo     seis casas distintas de FORMA (6/12, "para hacer diferentes HACE diferentes"): baja, altillo, ele
    #                  (fila 0) · galeria, agregado, chica (fila 1) — modelos_campo.casa
    #   galpon_esquila el galpon de esquila, de costado
    #   puesto_campo   el puesto del ovejero, entero y abandonado
    #   turba          la pila de la casa y el banco cortado con sus rickles
    #   corral         pirca redonda, pirca cuadrada y el brete de madera
    #   landrover      oliva, azul y crema, embarrados
    #   tractor        con el carro cargado de turba
    'casa_campo': dict(contorno=False, nueva=True, fw=64, fh=48, dist=17, lookY=1.75, quarter=0.35, cols=3,
                       frames=[dict(modelo='bl:casa:' + t) for t in ('baja', 'altillo', 'ele', 'galeria', 'agregado', 'chica')]),
    'galpon_esquila': dict(contorno=False, nueva=True, fw=96, fh=48, dist=18, lookY=1.6, quarter=0.3, cols=1,
                           frames=[dict(modelo='bl:galpon')]),
    'puesto_campo': dict(contorno=False, nueva=True, fw=48, fh=40, dist=11, lookY=1.2, quarter=0.35, cols=2,
                         frames=[dict(modelo='bl:puesto_campo:%d' % i) for i in (0, 1)]),
    'turba': dict(contorno=False, nueva=True, fw=48, fh=32, dist=8, lookY=0.4, quarter=0.3, elev=-10, cols=2,
                  frames=[dict(modelo='bl:turba:' + q) for q in ('pila', 'banco')]),
    'corral': dict(contorno=False, nueva=True, fw=48, fh=32, dist=10.5, lookY=0.3, quarter=0.3, elev=-18, cols=3,
                   frames=[dict(modelo='bl:corral:' + f) for f in ('redondo', 'cuadrado', 'madera')]),
    'landrover': dict(contorno=False, nueva=True, fw=40, fh=28, dist=7.8, lookY=0.9, quarter=0.45, cols=3,
                      frames=[dict(modelo='bl:landrover:' + c) for c in ('oliva', 'azul', 'crema')]),
    'tractor': dict(contorno=False, nueva=True, fw=64, fh=32, dist=8, lookY=1.0, quarter=0.45, cols=1,
                    frames=[dict(modelo='bl:tractor')]),
    # ---------------- LA COSTA (6/12/2026, segunda tanda, tools/blender/modelos_costa.py) ----------------
    # Lo que flota o pisa el agua (`clipY: 0`): lo de abajo del agua no se hornea, asi el borde de abajo es la flotacion.
    #   muelle       el muelle de tablas, la punta de tierra a la izquierda (el juego lo espeja del otro lado)
    #   bote         la lancha y el bote de goma, proa a la derecha
    #   galpon_costa el galpon de chapa junto al muelle
    #   tambores     la pila de tambores de 200 l, sola y bajo la red de camuflaje
    #   tanque_comb  el tanque de fuel oil
    #   casco_hundido el casco encallado: velero de hierro y vapor (GENERICOS)
    #   faro         el faro (la libreria del de San Felipe: negro con faja blanca)
    'muelle': dict(contorno=False, nueva=True, fw=64, fh=32, dist=13, lookY=0.6, quarter=0.25, elev=-22, clipY=0, cols=1,
                   frames=[dict(modelo='bl:muelle')]),
    'bote': dict(contorno=False, nueva=True, fw=40, fh=24, dist=8.5, lookY=0.5, quarter=0.3, elev=-6, clipY=0, cols=2,
                 frames=[dict(modelo='bl:bote:' + q) for q in ('lancha', 'zodiac')]),
    'galpon_costa': dict(contorno=False, nueva=True, fw=48, fh=40, dist=15, lookY=1.4, quarter=0.35, cols=1,
                         frames=[dict(modelo='bl:galpon_costa')]),
    'tambores': dict(contorno=False, nueva=True, fw=48, fh=28, dist=8, lookY=0.5, quarter=0.3, elev=-4, cols=2,
                     frames=[dict(modelo='bl:tambores:%d' % i) for i in (0, 1)]),
    'tanque_comb': dict(contorno=False, nueva=True, fw=40, fh=32, dist=12.5, lookY=1.6, quarter=0.3, cols=1,
                        frames=[dict(modelo='bl:tanque')]),
    'casco_hundido': dict(contorno=False, nueva=True, fw=80, fh=36, dist=15, lookY=1.2, quarter=0.3, elev=-10, clipY=0, cols=2,
                          frames=[dict(modelo='bl:casco_hundido:' + q) for q in ('velero', 'vapor')]),
    'faro': dict(contorno=False, nueva=True, fw=24, fh=72, dist=28, lookY=5.2, quarter=0.3, cols=1,
                 frames=[dict(modelo='bl:faro')]),
}
# EL PORTAAVIONES DE CERCA (22/12, el autor: "el invencible se siente chico tiene qe ser el doble o el triple"): el mismo buque, la misma
# camara, al DOBLE de pixeles (a cuatro veces perdia el pixel del resto) — con mas eslora, la hoja de 190 px se estiraba doce veces. La usa render/world.js cuando se lo ve grande.
HOJAS['buque_cv_hd'] = {**HOJAS['buque_cv'], 'fw': 480, 'fh': 144, 'nueva': True, 'cajas': False, 'destino': 'assets/world/enemies/buque_cv_hd.png'}

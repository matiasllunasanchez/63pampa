# EXPERIMENTO: HORNEAR LOS AVIONES CON BLENDER (pedido del autor 3/10/2026: "rehornear los aviones
# para ver si cambian y mejoran — formas mas complejas, luz, contorno, pixelado — sin tirar nada").
# La referencia que pidio: Dead Cells / Replaced. De Dead Cells sale el metodo: el modelo 3D se
# renderiza CHICO, sin antialias y con luz en BANDAS (cel shading), cuadro por cuadro.
#
# NO REEMPLAZA NADA. Escribe en tools/blender/out/ y el juego sigue usando las hojas de siempre.
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
#       --python tools/blender/hornear.py -- --modelo out/sky.json --out out/sky_cel
#   ...  -- --modelo a4nuevo --out out/a4nuevo
#
# EL MISMO ENCUADRE QUE tools/bake_planes.html, numero por numero, para que la comparacion sea
# cuadro contra cuadro: 9 alabeos x 3 cabeceos, frames de 84x84, la camara en (0, 2.4, 12.5)
# mirando a (0, 0.15, 0) con 24° verticales recalculados para el frame cuadrado (`ref` 84/48).
#
# TODO SE ARMA EN EL ESPACIO DE THREE.JS (y arriba, nariz hacia -z) adentro de un vacio girado 90°
# en X, que es la conversion a Blender (z arriba). Asi los numeros de los modelos, de la camara y de
# las luces se copian tal cual del horno de three sin traducir nada a mano.
import bpy, bmesh, json, math, os, sys
from mathutils import Matrix, Vector

ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(nombre, defecto=None):
    return ARGS[ARGS.index(nombre) + 1] if nombre in ARGS else defecto

AQUI = os.path.dirname(os.path.abspath(__file__))
# `--guardar ruta.blend`: en vez de hornear, guarda la escena para ABRIRLA EN BLENDER y mirarla
# (pedido del autor 3/10: "probar el A-4 nuevo en Blender y rotarlo, con y sin contorno y con y
# sin luz"). Ahi los materiales leen tres perillas de la escena (luz, bandas, contorno) por
# drivers; horneando, esas perillas no existen y valen 1, asi que la hoja sale identica.
GUARDAR = arg('--guardar')
CONTROLES = bool(GUARDAR)
# `--capa tanques_ala|bombas_ala|tanque_centro|bomba_centro`: hornea UNA CAPA DE CARGA, con el
# avion de OCLUSOR (holdout: tapa pero no pinta) — el mismo truco que bake_planes.html con
# `colorWrite = false`. Asi la capa sale recortada donde el ala la tapa, desde cada camara.
CAPA = arg('--capa')
PIEZAS_CAPA = {'tanques_ala': ('tanques_ala', 'pilon_ala'), 'bombas_ala': ('bombas_ala', 'pilon_ala'),
               'tanque_centro': ('tanque_centro', 'pilon_centro'), 'bomba_centro': ('bomba_centro', 'pilon_centro'),
               # EL ALA MEDIA del Dagger (12/10, «configuracion India»): las bombas al lado de los tanques
               'bombas_ext': ('bombas_ext', 'pilon_ext'),
               # UNA BOMBA EN UN ALA SOLA (28/11): la de estribor con su pilon
               'bomba_ala_der': ('bomba_ala_der', 'pilon_ala_der'),
               # LA CARGA DEL 4 DE MAYO del Super Etendard (14/10): el Exocet a estribor, el tanque a babor
               'exocet': ('exocet', 'pilon_exocet'), 'tanque_babor': ('tanque_babor', 'pilon_babor'),
               # EL TREN (9/10): sin oclusor — el juego lo dibuja DEBAJO del avion y lo sube al recogerlo,
               # asi que tiene que estar entero (el sprite le tapa lo que el ala tapa)
               'tren': ('tren',),
               # EL HERCULES BOMBARDERO (16/10): las 12 de 250 kg o las 6 de 500, en los racks del fuselaje
               'herc_250': ('herc_250',), 'herc_500': ('herc_500',),
               # LAS TRES BOMBAS DE LA PANZA del A-4C (6/12): el estante con las que quedan colgadas
               'ter3': ('pilon_ter', 'ter_b1', 'ter_b2', 'ter_b3'), 'ter2': ('pilon_ter', 'ter_b2', 'ter_b3'),
               'ter1': ('pilon_ter', 'ter_b3')}
# `--sin-sonda`: hornea el avion SIN la sonda de reabastecimiento. La usa armar_juego.py para que la
# columna nivelada se pueda simetrizar sin duplicar la sonda del A-4, que va de UN solo lado (ver ahi).
SIN_SONDA = '--sin-sonda' in ARGS
# `--con-tren` (22/12): el avion CON las ruedas afuera y sin carga, para verlo ESTACIONADO (la base de la pantalla de dificultad;
# lo arma tools/blender/armar_estacionados.py)
CON_TREN = '--con-tren' in ARGS
MODELO = arg('--modelo', 'out/sky.json')
OUT = os.path.join(AQUI, arg('--out', 'out/sky_cel'))
FW = FH = int(arg('--px', '84'))

ANGLES = [-60, -45, -30, -15, 0, 15, 30, 45, 60]
PITCHES = [14, 0, -14]
CAM = dict(fov=24, ref=84 / 48, pos=(0, 2.4, 12.5), lookY=0.15)
# `--vista ras`: LA HOJA 3 (sheet3.png), la del poder RASANTE — la misma camara girada 35,5° al
# costado y 10° por DEBAJO, el frame al doble (168) y las dos compensaciones de pose (cabeceo +20,
# alabeo -8). Todo copiado de tools/bake_planes.html (RAS_*), donde esta explicado por que.
VISTA = arg('--vista', 'base')
RAS_YAW, RAS_ELEV, RAS_PITCH, RAS_ROLL = 35.5, -10, 20, -8
if os.environ.get('RAS_PITCH'): RAS_PITCH = float(os.environ['RAS_PITCH'])   # (para medir un barrido)
if VISTA == 'empinada':
    PITCHES = [32, -32]            # la HOJA 2 (sheet2.png): los cabeceos de las piruetas
# LAS PIRUETAS CON 13 ALABEOS (15/10): la hoja 2 y la 4 (cobra, mortal, derrape), como la fina; y la 3
# (el poder RASANTE), con sus tres cabeceos de siempre
if VISTA in ('empinada', 'cobra', 'ras'):
    ANGLES = list(range(-60, 61, 10))
# (25/11, el autor: "mas poses" para el poder RASANTE): la hoja 3 pasa a los CINCO cabeceos de la fina (±14° de a 7°) —
# con tres el avion saltaba de pose al subir o bajar durante la ULTI
if VISTA == 'ras':
    PITCHES = [14, 7, 0, -7, -14]
    ANGLES = list(range(-60, 61, 5))   # …y 25 alabeos (uno cada 5°): la ULTI esquiva y dispara sola, siempre en movimiento
# `--vista fino` (14/10, el autor: "rehornear mas secuencias del avion para que se vea mas fluido"): la
# hoja base con MAS POSES — un alabeo cada 10° (13 columnas, contra 9 de 15°) y cinco cabeceos en el
# mismo rango (±14° de a 7°, contra tres). Misma camara y mismo cuadro: sheet5.png.
if VISTA == 'fino':
    ANGLES = list(range(-60, 61, 10))
    # (25/11, el autor: "cuando subo… veo DOBLE aviones superpuestos"): con 7° entre cabeceos el salto se fundia y se veian
    # dos poses a la vez; NUEVE cabeceos (uno cada 3,5°) y el cambio es tan chico que va sin fundido
    PITCHES = [14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14]
# `--vista cobra`: LA HOJA 4 (sheet4.png), la de LA COBRA (el freno, pedido del autor 4/10/2026): la
# trompa sube hasta pasar la vertical — 40°, 75° y 100° (un poco hacia atras, como en la foto que
# mando). Vertical, el avion mide su LARGO en el cuadro y no su envergadura, y no entra en 84: el
# cuadro va a 126 (x1,5) con la camara abierta en la misma proporcion, asi que el avion sale con los
# MISMOS pixeles que en la hoja base y el juego lo dibuja x1,5.
# EL MORTAL (4/10, "la cobra pero va hacia arriba y hace una vuelta tipo loop hacia atras, un mortal
# hacia atras, con freno"): la misma hoja sigue de largo la vuelta entera — 130° ya de espaldas, 190°
# boca abajo con la trompa hacia la camara, 280° picando, 335° casi nivelado. Las tres primeras filas
# no cambian, asi que la cobra lee la hoja igual que antes.
COBRA_K = 1.5
if VISTA == 'cobra':
    # …y al FINAL la del DERRAPE (4/10, "no tan hacia arriba la trompa"): 25°, la cobra a medias. Va
    # ultima para no correr las filas que ya leen la cobra y el mortal.
    PITCHES = [40, 75, 100, 130, 160, 190, 220, 250, 280, 310, 335, 25]
    FW = FH = int(arg('--px', str(round(84 * COBRA_K))))
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
# LAS POSES DE EN MEDIO (22/12, el autor: "se estan pisando dos movimientos?"). El juego tiene una pose cada 30° en la cobra y el mortal, y salta
# de ±14° a ±32° en las trepadas; para tapar el salto funde la pose anterior con la nueva, y se ven dos aviones a la vez.
#   `--vista vuelta`: la vuelta entera de trompa a cola cada 5° (72 columnas, UNA fila), sin alabeo, con el cuadro y la camara de la hoja 4
#   `--vista media`: los cabeceos entre la fina y la empinada, con los 13 alabeos de las dos: 26, 20, -20 y -26
if VISTA == 'vuelta':
    PITCHES = [0]
    ANGLES = list(range(0, 360, 5))
    FW = FH = int(arg('--px', str(round(84 * COBRA_K))))
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
if VISTA == 'media':
    PITCHES = [26, 20, -20, -26]
    ANGLES = list(range(-60, 61, 10))
# `--vista tonelv`: LA HOJA 6 (sheet6.png), EL TONEL EN VERTICAL (21/11): el avion con la trompa al cielo
# (cabeceo 90°) girando sobre su eje largo, la vuelta entera cada 15° (24 columnas, UNA fila). Columna 0 =
# la cara de la fila de 100° de la cobra (la que mira a la camara sin girar); columna c = tonel c*15° en el
# sentido de [E] (rolido a la derecha en el pasillo — en la hoja base eso es alabeo NEGATIVO, de ahi el
# signo). Mismo cuadro y camara que la cobra (x1,5): el juego la dibuja con la escala de la hoja 4.
# `--vista rastonel`: LA HOJA 7 (sheet7.png), EL TONEL DEL PODER RASANTE (27/11, el autor: "las piruetas que hagas con el
# stick derecho son HORRIBLES — el avion hace una mortal adelante cuando deberia girar sobre el eje longitudinal"). Con el
# poder la camara mira de tres cuartos (la de la hoja 3), y girar ESE sprite en el plano de la pantalla no lo rola: lo
# da vuelta como una mortal. Esto es la vuelta entera SOBRE SU EJE desde esa misma camara y con las mismas
# compensaciones (RAS_PITCH/RAS_ROLL), cada 15° (24 columnas, una fila). Columna c = rolido c*15° en el sentido de
# [E], como la hoja 6. El juego la dibuja con la escala de la hoja 3.
if VISTA == 'rastonel':
    PITCHES = [0]
    ANGLES = [-t for t in range(0, 360, 15)]
# `--vista tonelp`: LA HOJA 8 (sheet8.png), EL TONEL DEL PASILLO (28/11, el autor: "el avion da vuelta y debajo en el centro
# NO TIENE LA BOMBA"): el tonel del pasillo giraba la imagen en la pantalla, y asi nunca se le ve la panza ni lo que
# cuelga. Es la vuelta entera sobre su eje desde la camara del pasillo (la de la hoja base, sin compensaciones), cada 15°
# (24 columnas, una fila). Columna c = rolido c*15° en el sentido de [E], como las hojas 6 y 7.
# (30/11, el autor: "entre la NO ANIMACION y la animacion hay unos frames que se ven horribles, y el roleo en baja calidad"):
# la grilla de la FINA — la vuelta entera cada 10° (36 columnas; las de ±60° son las de la fina) por sus NUEVE cabeceos —,
# asi el giro empalma con el vuelo recto en cualquier cabeceo y ningun cuadro se rota en pantalla
if VISTA == 'tonelp':
    # (1/12, el autor: "si vas bien arriba, presionas para abajo hasta la ultima posicion y rolas, el rol de ese estado es
    # una mierda"): + los dos cabeceos de la hoja 2, la EMPINADA (±32°: la picada sostenida y las trepadas fuertes), asi
    # el giro libre tambien ahi usa cuadros horneados en vez de rotar en pantalla el de la hoja 2. Filas 9 (+32) y 10 (-32)
    # (8/12, el autor: "cuando hago la pirueta derrape el rol con el stick derecho es raro"): + la fila 11, 25°, la pose del
    # DERRAPE (la ultima fila de la hoja 4): rolando en pleno derrape se dibuja de aca en vez de rotar en pantalla la de la cobra
    PITCHES = [14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14, 32, -32, 25]
    ANGLES = [-t for t in range(0, 360, 10)]
if VISTA == 'tonelv':
    PITCHES = [90]
    # (30/11, el autor: "la pirueta de subida vertical me debe permitir girar sobre mi eje"): cada 10° (36 columnas), como
    # la hoja 8 — el TIRABUZON AL CIELO sube vertical y Q/E lo giran aca
    ANGLES = [-t for t in range(0, 360, 10)]
    FW = FH = int(arg('--px', str(round(84 * COBRA_K))))
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
# `--vista seleccion`: LA ILUSTRACION DEL SELECTOR DE AVION (CICLO DE MUERTE / POR LA PATRIA; pedido del
# autor 4/10: "los aviones del selector, armar nuevos segun lo hecho en Blender, uno para cada variante").
# Una sola pose —de cola, un poco desde arriba— a 130 px: el menu la dibuja a 130 unidades de
# diseño (= 390 px reales), asi que tools/blender/armar_seleccion.py la agranda x3 con vecino mas cercano
# y sale pixel art nitido a la MISMA densidad del juego (el metodo de Dead Cells: renderizar chico).
# DE TRES CUARTOS (14/10, el autor: "que la imagen del avion se vea mejor, mejor diseñada"): de cola
# se veia chato — un ala y una tobera — y a 130 px agrandado x3, en bloques. Ahora la camara gira en
# polares hasta ver el avion de FRENTE y de costado, desde arriba (SEL_YAW, SEL_ELEV), con un leve
# alabeo (SEL_ROLL) que lo pone en vuelo, a 195 px (x2 = los 390 del menu): el doble de detalle y la
# silueta de cada uno — el lomo del A-4, el delta del Dagger, la trompa del Etendard. El sol gira con
# la camara: sigue pegando del lado que se ve.
SEL_YAW, SEL_ELEV, SEL_ROLL, SEL_ZOOM, SEL_Z = (float(os.environ.get(k, d)) for k, d in
                                                (('SEL_YAW', '124'), ('SEL_ELEV', '21'), ('SEL_ROLL', '-12'), ('SEL_ZOOM', '0.93'), ('SEL_Z', '-0.45')))
# (el HERCULES BOMBARDERO, 16/10, abre el doble que un caza: su encuadre se abre en la misma proporcion)
if MODELO in ('herc', 'hercules_bombardero', 'neptune', 'guarani', 'citation', 'commander', 'merlin') and 'SEL_ZOOM' not in os.environ: SEL_ZOOM = 0.86
# EL SELECTOR ANIMADO (16/10, el autor: "mejorar la calidad del avion que vuela en el selector, y agregarle
# movimientos — hornear alabeos y demas con esa camara y una resolucion mayor"). La misma camara, a 336 px
# nativos (render/menus.js lo dibuja a 112 de diseño = 336 reales: 1:1, sin agrandar), en dos hojas:
#   sel_anim   el VAIVEN: alabeos de -35 a +35 cada 5° (columnas) x cabeceos de +8 a -8 cada 4° (filas)
#   sel_tonel  el TONEL: la vuelta entera, cada 15°, nivelado
# tools/blender/armar_seleccion.py las arma y render/menus.js las recorre.
SELECTOR = VISTA in ('seleccion', 'sel_anim', 'sel_tonel')
if SELECTOR:
    ANGLES, PITCHES = [SEL_ROLL], [0]
    if VISTA == 'sel_anim': ANGLES, PITCHES = [SEL_ROLL + a for a in range(-35, 36, 5)], [8, 4, 0, -4, -8]
    if VISTA == 'sel_tonel': ANGLES = [SEL_ROLL + a for a in range(0, 360, 15)]
    FW = FH = int(arg('--px', '195' if VISTA == 'seleccion' else '336'))
    _d = math.hypot(CAM['pos'][1] - CAM['lookY'], CAM['pos'][2])
    _e, _a = math.radians(SEL_ELEV), math.radians(SEL_YAW)
    CAM = dict(CAM, pos=(_d * math.cos(_e) * math.sin(_a), CAM['lookY'] + _d * math.sin(_e), _d * math.cos(_e) * math.cos(_a)),
               ref=CAM['ref'] / SEL_ZOOM, lookZ=SEL_Z)       # mira un poco hacia la trompa: el avion queda centrado
# `--vista rasvert`: LA HOJA 9 (sheet9.png), LAS PIRUETAS VERTICALES DEL PODER RASANTE (9/12, para el video: "que las
# maniobras queden epicas de cine"). Con el poder, la cobra, el mortal, el salto, los yo-yo… cambiaban a la vista de cola
# (hojas 2 y 4) agrandada: se veia otro avion, borroso y de espaldas. Esto es la VUELTA ENTERA DE CABECEO desde la camara
# de la hoja 3 —trompa arriba, de espaldas, boca abajo, picando— cada 10°: 36 poses en una grilla de 6 x 6 (pose
# k = fila * 6 + columna = cabeceo k * 10°). Con las compensaciones de la hoja 3 a nivel (RAS_PITCH/RAS_ROLL), que se
# apagan hacia la vertical (cos θ): a 0° calza con la fila nivelada de la hoja 3. Cuadro x1,5 (vertical el avion mide su
# largo, como la hoja 4) y a la resolucion de la HOJA DE CERCA (sheet3_hd: en el poder el avion siempre se dibuja grande
# y la de cerca va entera): 168 * 2 * 1,5 = 504.
if VISTA == 'rasvert':
    PITCHES = [0, 60, 120, 180, 240, 300]
    ANGLES = [0, 10, 20, 30, 40, 50]
    FW = FH = int(arg('--px', '504'))
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
# LAS DOS VUELTAS QUE FALTABAN DESDE LA CAMARA DEL PODER (22/12, el autor, de la cobra invertida en RASANTE: "ahi esta raro"): saltaba de la vista
# de costado a la de cola, porque ese dibujo no existia. Las dos con el cuadro, la grilla de 6 x 6 y la camara de `rasvert`, una pose cada 10°:
#   `--vista invras`  : panza arriba, la vuelta entera de cabeceo (la COBRA MORTAL INVERTIDA)
#   `--vista vertras` : trompa al cielo, girando sobre su eje (la G SOSTENIDA y el TIRABUZON AL CIELO con Q/E); la pose 0 es la de 90° de `rasvert`
if VISTA in ('invras', 'vertras'):
    PITCHES = [0, 60, 120, 180, 240, 300]
    ANGLES = [0, 10, 20, 30, 40, 50]
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
# EL GIRO SOBRE EL EJE CON LA TROMPA LEVANTADA (22/12, el autor: "que puedas girar sobre tu eje en cualquier pirueta"): la vuelta entera cada 10°
#   `--vista girocola` (r): desde la camara de atras, los cabeceos que la hoja 8 no tiene
#   `--vista giroras`  (p): desde la camara del poder; las compensaciones se apagan hacia la vertical, como en `rasvert`
#   `--vista vueltagiro` (g) y `rasgiro1`..`3` (j, k, q): lo mismo con la trompa en cualquier lado de la vuelta entera, de 45° a 315° cada 13,5°, girado
#   cada 12°; con el cuadro grande de la cobra. La del poder va en tres hojas (arriba, de espaldas, abajo): entera pesa mucho para leerla de una vez
GIRO_VUELTA = [45 + 13.5 * i for i in range(21)]
if VISTA == 'girocola':
    PITCHES = [20, -20, -26]
    ANGLES = [-t for t in range(0, 360, 10)]
if VISTA == 'giroras':
    PITCHES = [0, 7, 14, 20, 25, 32, -7, -14, -20, -26, -32]
    ANGLES = [-t for t in range(0, 360, 10)]
if VISTA == 'vueltagiro' or VISTA.startswith('rasgiro'):
    PITCHES = GIRO_VUELTA if VISTA == 'vueltagiro' else GIRO_VUELTA[7 * (int(VISTA[-1]) - 1):7 * int(VISTA[-1])]
    ANGLES = [-t for t in range(0, 360, 12)]
    CAM = dict(CAM, ref=CAM['ref'] * COBRA_K)
# `--vista rasesq` (15/12, PRUEBA para la corrida de esquive del poder RASANTE): poses sueltas desde la camara de la hoja 3,
# con GUIÑADA. `RASESQ='[[cabeceo, alabeo, guinada], ...]'` (grados); una fila, una columna por pose. La guiñada gira
# sobre el eje vertical del avion antes del cabeceo y el alabeo (+ = trompa a la izquierda de la pantalla... a medir).
RASESQ = json.loads(os.environ.get('RASESQ', '[]')) if VISTA == 'rasesq' else []
if VISTA == 'rasesq':
    PITCHES = [0]
    ANGLES = list(range(len(RASESQ)))
# `--vista esquive`: LA HOJA 10 (sheet10.png), LA CORRIDA DE ESQUIVE DEL PODER RASANTE (15/12, el autor: los movimientos del
# avion en la vista a 45° "bien horneados, para aprovecharlo"). Lo que la hoja 3 no tiene, desde su misma camara y con sus
# compensaciones: la GUIÑADA (el derrape, el paso al costado), el ALABEO DE CANTO (pasados los 60°) y el SALTO de la ola
# (cabeceo fuerte arriba y el asiento abajo). Diez filas de 13 columnas; cada fila es (cabeceo, guiñada, alabeos):
#   0-3  guiñada -20, -10, +10, +20 · cabeceo 0 · alabeo -60..60 cada 10   (la guiñada 0 es la hoja 3)
#   4-12 cabeceo +28, +21, +14, +7, 0, -7, -14, -21, -28 · alabeo -60..60 cada 10   (LA ESCALERA del salto y el asiento:
#        16/12, el autor: "le faltan cuadros subiendo y bajando" — el dibujo funde una fila con la siguiente)
#   13-15 cabeceo +14, 0, -14 · alabeo -90..90 cada 15                        (de canto: las puntas son ±75/±90)
# Guiñada + = la trompa se aleja de la camara (se ve mas de cola); - = se ve mas de costado. Cuadro de 336: la resolucion
# de la hoja de cerca del poder (sheet3_hd), que es como el poder dibuja el avion. Sin simetria.
ESQ_FILAS = ([(0, y, list(range(-60, 61, 10))) for y in (-20, -10, 10, 20)]
             + [(p, 0, list(range(-60, 61, 10))) for p in (28, 21, 14, 7, 0, -7, -14, -21, -28)]
             + [(p, 0, list(range(-90, 91, 15))) for p in (14, 0, -14)])
# `--vista escalera` (22/12): LO QUE FALTABA ENTRE LAS FILAS DE LA 10. El juego fundia una fila con la vecina, a 7° una de otra, y se veian dos aviones
# a la vez (lo mismo que en la vista de cola, 25/11). Son los cabeceos de en medio, +24,5 a -24,5 cada 7°, y las dos medias guiñadas de la deriva
if VISTA == 'escalera':
    ESQ_FILAS = ([(p, 0, list(range(-60, 61, 10))) for p in (24.5, 17.5, 10.5, 3.5, -3.5, -10.5, -17.5, -24.5)]
                 + [(0, y, list(range(-60, 61, 10))) for y in (-5, 5)])
if VISTA in ('esquive', 'escalera'):
    PITCHES = list(range(len(ESQ_FILAS)))
    ANGLES = list(range(13))
if VISTA in ('ras', 'rastonel', 'rasvert', 'rasesq', 'esquive', 'escalera', 'invras', 'vertras', 'giroras', 'rasgiro1', 'rasgiro2', 'rasgiro3'):
    FW = FH = int(arg('--px', '504' if VISTA in ('rasvert', 'invras', 'vertras', 'rasgiro1', 'rasgiro2', 'rasgiro3') else '336' if VISTA in ('esquive', 'escalera') else '168'))
    _d = math.hypot(CAM['pos'][1] - CAM['lookY'], CAM['pos'][2])
    _e, _a = math.radians(RAS_ELEV), math.radians(RAS_YAW)
    CAM = dict(CAM, pos=(_d * math.cos(_e) * math.sin(_a), CAM['lookY'] + _d * math.sin(_e), _d * math.cos(_e) * math.cos(_a)))

# ---------------- utilidades de color ----------------
def lin(hexs):
    """sRGB hex -> lineal (los nodos de Blender trabajan en lineal)."""
    h = hexs.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)

# ---------------- la escena ----------------
def limpiar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'BLENDER_EEVEE'
    sc.render.resolution_x, sc.render.resolution_y = FW, FH
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = True
    # SIN ANTIALIAS: una sola muestra y filtro cero. Es la mitad del metodo de Dead Cells — el
    # borde duro sale del render, no de un retoque.
    sc.render.filter_size = 0.0
    sc.eevee.taa_render_samples = 1
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    # LOS COLORES COMO SE ESCRIBEN: sin curva filmica ni "look" — el color de la paleta tiene que
    # salir tal cual en las zonas de luz plena
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0
    sc.view_settings.gamma = 1
    w = bpy.data.worlds.new('negro'); w.color = (0, 0, 0); sc.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0, 0, 0, 1)
    return sc

def vacio_tres():
    """El espacio de three.js: y arriba. Girarlo +90° en X lleva (x, y, z) de three a (x, -z, y)."""
    e = bpy.data.objects.new('TRES', None)
    bpy.context.scene.collection.objects.link(e)
    e.rotation_euler = (math.radians(90), 0, 0)
    return e

def mirando(pos, target, up=Vector((0, 1, 0))):
    """La matriz de un objeto en `pos` que mira hacia `target` por su -Z, con +Y arriba (la
    convencion de las camaras de three y de Blender, que es la misma)."""
    pos, target = Vector(pos), Vector(target)
    z = (pos - target).normalized()
    x = up.cross(z).normalized()
    y = z.cross(x)
    m = Matrix((x, y, z)).transposed().to_4x4()
    m.translation = pos
    return m

def cam_ras():
    """La camara de la HOJA 3 (poder RASANTE), en polares alrededor del mismo punto de mira."""
    d = math.hypot(CAM['pos'][1] - CAM['lookY'], CAM['pos'][2])
    e, a = math.radians(RAS_ELEV), math.radians(RAS_YAW)
    return dict(CAM, pos=(d * math.cos(e) * math.sin(a), CAM['lookY'] + d * math.sin(e), d * math.cos(e) * math.cos(a)))

def camara(padre, cam=None, nombre='cam', activa=True):
    cam = cam or CAM
    asp = FW / FH
    half = math.tan(math.radians(cam['fov'] / 2)) * cam['ref'] / asp
    fov = 2 * math.atan(half)
    cd = bpy.data.cameras.new(nombre)
    cd.sensor_fit = 'VERTICAL'
    cd.lens_unit = 'FOV'
    cd.angle_y = fov
    cd.clip_start, cd.clip_end = 1, 100
    c = bpy.data.objects.new(nombre, cd)
    bpy.context.scene.collection.objects.link(c)
    c.parent = padre
    c.matrix_basis = mirando(cam['pos'], (0, cam['lookY'], cam.get('lookZ', 0)))
    # `SEL_ORTO=<ancho>` (16/10): camara ORTOGRAFICA de ese ancho, para comparar un modelo con un plano de
    # tres vistas (con SEL_YAW/SEL_ELEV: 90/0 de costado, 0/89 de arriba, 180/0 de frente)
    if os.environ.get('SEL_ORTO'):
        cd.type = 'ORTHO'; cd.ortho_scale = float(os.environ['SEL_ORTO'])
    if activa: bpy.context.scene.camera = c
    return c

# LA LUZ: el sol del horno de siempre — de arriba a la izquierda y desde atras del avion, del
# lado de la camara (-3, 5, 4). Calido. La fuerza es PI para que la difusa blanca de plena cara
# valga 1.0 en el ShaderToRGB, que es la escala en la que se cortan las bandas.
SOL = (-3, 5, 4)
CONTRALUZ = (2, 1, -4)          # el rojizo de atras: ese no es lampara, lo calcula el material
if SELECTOR:                    # el sol y el contraluz giran con la camara del selector (ver SEL_YAW)
    _gira = lambda v: (v[0] * math.cos(math.radians(SEL_YAW)) + v[2] * math.sin(math.radians(SEL_YAW)), v[1],
                       -v[0] * math.sin(math.radians(SEL_YAW)) + v[2] * math.cos(math.radians(SEL_YAW)))
    SOL, CONTRALUZ = _gira(SOL), _gira(CONTRALUZ)

def sol(padre):
    ld = bpy.data.lights.new('sol', 'SUN')
    ld.energy = math.pi
    ld.angle = 0.0                  # sombra dura: es pixel art
    l = bpy.data.objects.new('sol', ld)
    bpy.context.scene.collection.objects.link(l)
    l.parent = padre
    l.matrix_basis = mirando(SOL, (0, 0, 0))
    return l

# ---------------- el material: cel shading ----------------
# Tres bandas cortadas con un ColorRamp CONSTANTE sobre la luz que recibe la cara (ShaderToRGB,
# sombras incluidas): SOMBRA (fria), MEDIO y LUZ (calida). Arriba de eso, un FILO del contraluz
# rojizo en las caras que miran hacia atras — el `rim` del horno de three, ahora en una banda dura.
BANDAS = [(0.00, (0.52, 0.57, 0.70)),     # sombra: el color hundido hacia el azul del cielo
          (0.12, (0.86, 0.87, 0.90)),     # medio
          (0.60, (1.04, 1.00, 0.94))]     # luz: el sol calido, apenas por encima del color base
RIM = (0.85, 0.42, 0.16)                  # el contraluz (P.sunGlow, lineal aprox.)
# LA PRUEBA DE MEJORAS (13/12, el autor: "probá en el A-4B" — oclusion, una banda mas, filo de sol): `MEJORA=1` las
# prende; sin la variable la hoja sale identica. Se eligen con MEJORA=ao,banda,filo (las que se nombran; el filo queda\n# afuera de MEJORA=1: de canto sale punteado).
_MEJ = os.environ.get('MEJORA', '')
MEJORA = set(('ao', 'banda') if _MEJ == '1' else [m for m in _MEJ.split(',') if m])
if 'banda' in MEJORA:   # un medio-claro entre el medio y la luz: el cuerpo se lee redondo y no en dos planos
    BANDAS = BANDAS[:2] + [(0.40, (0.95, 0.95, 0.94))] + BANDAS[2:]
AO_DIST, AO_CORTE, AO_OSC = (float(x) for x in os.environ.get('AO', '0.6,0.75,0.72').split(','))   # oclusion: alcance (unidades del modelo), donde corta y cuanto oscurece
# LUZ=1 (muestra 22/12): el color SIN luz + una hoja de relieve `_n` (R, G = hacia donde mira la cara; B = rincones, 255 = emite)
LUZ = os.environ.get('LUZ') == '1'
if LUZ: MEJORA.add('ao'); AO_OSC = 1.0; BANDAS = [(p_, (1.0, 1.0, 1.0)) for p_, _ in BANDAS]; RIM = (0, 0, 0)
FILO_SOL = (0.30, 0.27, 0.20)                    # el filo del sol: borde de canto del lado iluminado

def dir_blender(v3):
    """Una direccion de three llevada al mundo de Blender (la misma rotacion que el vacio)."""
    x, y, z = v3
    return Vector((x, -z, y)).normalized()

def perilla(nt, prop, defecto=1.0):
    """Un valor que en el .blend LEE una perilla de la escena (driver sin Python: anda aunque
    Blender tenga los scripts bloqueados) y horneando es una constante."""
    v = nt.nodes.new('ShaderNodeValue'); v.outputs[0].default_value = defecto
    if CONTROLES:
        d = v.outputs[0].driver_add('default_value').driver
        d.type = 'AVERAGE'
        var = d.variables.new(); var.name = 'v'; var.type = 'SINGLE_PROP'
        var.targets[0].id_type = 'SCENE'; var.targets[0].id = bpy.context.scene
        var.targets[0].data_path = '["%s"]' % prop
    return v.outputs[0]

def mezcla(N, L, a, b, f):
    """a * (1 - f) + b * f, en vectores (el nodo Mix cambia sus entradas entre versiones)."""
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    L.new(f, inv.inputs[1])
    pa = N.new('ShaderNodeVectorMath'); pa.operation = 'SCALE'; L.new(a, pa.inputs[0]); L.new(inv.outputs[0], pa.inputs['Scale'])
    pb = N.new('ShaderNodeVectorMath'); pb.operation = 'SCALE'; L.new(b, pb.inputs[0]); L.new(f, pb.inputs['Scale'])
    s = N.new('ShaderNodeVectorMath'); s.operation = 'ADD'; L.new(pa.outputs[0], s.inputs[0]); L.new(pb.outputs[0], s.inputs[1])
    return s.outputs[0]

def mat_cel_nodo(nombre, fbase, brillo=False, degrade=False):
    """El material de bandas sobre un COLOR BASE que arma `fbase(node_tree)` (un socket de color
    lineal): un color plano, o el camuflaje. `brillo` agrega el destello duro del vidrio."""
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links
    N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    dif = N.new('ShaderNodeBsdfDiffuse'); dif.inputs['Color'].default_value = (1, 1, 1, 1)
    s2r = N.new('ShaderNodeShaderToRGB')
    L.new(dif.outputs[0], s2r.inputs[0])
    ramp = N.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    el = ramp.color_ramp.elements
    while len(el) < len(BANDAS): el.new(0.5)
    for e, (p, c) in zip(el, BANDAS): e.position = p; e.color = (*c, 1)
    L.new(s2r.outputs['Color'], ramp.inputs['Fac'])
    base = fbase(nt)
    # LA LUZ SUAVE, para comparar contra las bandas: el mismo tinte pero en degrade continuo entre
    # el de sombra y el de luz (perilla `bandas`: 1 bandas, 0 suave)
    vc = N.new('ShaderNodeMath'); vc.operation = 'ADD'; vc.use_clamp = True; vc.inputs[1].default_value = 0.0
    L.new(s2r.outputs['Color'], vc.inputs[0])
    dif_t = N.new('ShaderNodeVectorMath'); dif_t.operation = 'SCALE'
    dif_t.inputs[0].default_value = tuple(l - o for l, o in zip(BANDAS[-1][1], BANDAS[0][1]))
    L.new(vc.outputs[0], dif_t.inputs['Scale'])
    suave = N.new('ShaderNodeVectorMath'); suave.operation = 'ADD'
    suave.inputs[1].default_value = BANDAS[0][1]
    L.new(dif_t.outputs[0], suave.inputs[0])
    # `degrade` (21/11, la cabina: "las manos que no parezcan secciones"): este material va SIEMPRE en degrade, sin
    # bandas — en una superficie curva grande (un guante, una manga) las bandas duras se leen como caras planas
    if degrade:
        fijo = N.new('ShaderNodeValue'); fijo.outputs[0].default_value = 0.0; fb = fijo.outputs[0]
    else:
        # (29/11, el Canberra: "no tiene relieve, sin sombra"): `LUZ_SUAVE=1` hornea con la luz en degrade, sin bandas
        fb = perilla(nt, 'bandas', 0.0 if os.environ.get('LUZ_SUAVE') else 1.0)
    tinte = mezcla(N, L, suave.outputs[0], ramp.outputs['Color'], fb)
    mul = N.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
    L.new(tinte, mul.inputs[0])
    L.new(base, mul.inputs[1])
    # el FILO DEL CONTRALUZ: caras que miran hacia el contraluz (producto escalar alto) Y de canto
    # a la camara (fresnel alto) — un borde, no una cara entera
    geo = N.new('ShaderNodeNewGeometry')
    dot = N.new('ShaderNodeVectorMath'); dot.operation = 'DOT_PRODUCT'
    dot.inputs[1].default_value = dir_blender(CONTRALUZ)
    L.new(geo.outputs['Normal'], dot.inputs[0])
    lw = N.new('ShaderNodeLayerWeight'); lw.inputs['Blend'].default_value = 0.5
    g1 = N.new('ShaderNodeMath'); g1.operation = 'GREATER_THAN'; g1.inputs[1].default_value = 0.45
    L.new(dot.outputs['Value'], g1.inputs[0])
    g2 = N.new('ShaderNodeMath'); g2.operation = 'GREATER_THAN'; g2.inputs[1].default_value = 0.85
    L.new(lw.outputs['Facing'], g2.inputs[0])
    both = N.new('ShaderNodeMath'); both.operation = 'MULTIPLY'
    L.new(g1.outputs[0], both.inputs[0]); L.new(g2.outputs[0], both.inputs[1])
    rimc = N.new('ShaderNodeVectorMath'); rimc.operation = 'SCALE'
    rimc.inputs[0].default_value = tuple(r * 0.30 for r in RIM)
    L.new(both.outputs[0], rimc.inputs['Scale'])
    suma = N.new('ShaderNodeVectorMath'); suma.operation = 'ADD'
    L.new(mul.outputs[0], suma.inputs[0]); L.new(rimc.outputs[0], suma.inputs[1])
    ultimo = suma.outputs[0]
    if 'filo' in MEJORA:
        # EL FILO DEL SOL: como el del contraluz pero del lado del sol — caras de canto que miran al sol
        dsol = N.new('ShaderNodeVectorMath'); dsol.operation = 'DOT_PRODUCT'
        dsol.inputs[1].default_value = dir_blender(SOL)
        L.new(geo.outputs['Normal'], dsol.inputs[0])
        f1 = N.new('ShaderNodeMath'); f1.operation = 'GREATER_THAN'; f1.inputs[1].default_value = 0.35
        L.new(dsol.outputs['Value'], f1.inputs[0])
        f2 = N.new('ShaderNodeMath'); f2.operation = 'GREATER_THAN'; f2.inputs[1].default_value = 0.80
        L.new(lw.outputs['Facing'], f2.inputs[0])
        fb2 = N.new('ShaderNodeMath'); fb2.operation = 'MULTIPLY'
        L.new(f1.outputs[0], fb2.inputs[0]); L.new(f2.outputs[0], fb2.inputs[1])
        fc = N.new('ShaderNodeVectorMath'); fc.operation = 'SCALE'; fc.inputs[0].default_value = FILO_SOL
        L.new(fb2.outputs[0], fc.inputs['Scale'])
        fs = N.new('ShaderNodeVectorMath'); fs.operation = 'ADD'
        L.new(ultimo, fs.inputs[0]); L.new(fc.outputs[0], fs.inputs[1])
        ultimo = fs.outputs[0]
    if 'ao' in MEJORA:
        # LA OCLUSION: los rincones (raiz del ala, tomas, la cola contra el fuselaje) oscurecen — cortada dura, una banda
        # (el nodo AO de EEVEE con una sola muestra sale granulado: la oclusion se calcula antes, por vertice, con rayos
        # — `oclusion_vertices` — y aca se corta. Una pieza sin el atributo vale 0: no oscurece)
        ao = N.new('ShaderNodeAttribute'); ao.attribute_name = 'oclu'
        ac = N.new('ShaderNodeMath'); ac.operation = 'GREATER_THAN'; ac.inputs[1].default_value = 1.0 - AO_CORTE
        L.new(ao.outputs['Fac'], ac.inputs[0])
        am = N.new('ShaderNodeMath'); am.operation = 'MULTIPLY_ADD'
        am.inputs[1].default_value = AO_OSC - 1.0; am.inputs[2].default_value = 1.0
        L.new(ac.outputs[0], am.inputs[0])
        ao_m = N.new('ShaderNodeVectorMath'); ao_m.operation = 'SCALE'
        L.new(ultimo, ao_m.inputs[0]); L.new(am.outputs[0], ao_m.inputs['Scale'])
        ultimo = ao_m.outputs[0]
    if brillo:
        # EL DESTELLO DEL VIDRIO: el especular del sol, cortado en una mancha blanca dura
        gl = N.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.25
        s2 = N.new('ShaderNodeShaderToRGB'); L.new(gl.outputs[0], s2.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.35
        L.new(s2.outputs['Color'], gt.inputs[0])
        bc = N.new('ShaderNodeVectorMath'); bc.operation = 'SCALE'
        bc.inputs[0].default_value = (0.75, 0.75, 0.70)
        L.new(gt.outputs[0], bc.inputs['Scale'])
        s3 = N.new('ShaderNodeVectorMath'); s3.operation = 'ADD'
        L.new(ultimo, s3.inputs[0]); L.new(bc.outputs[0], s3.inputs[1])
        ultimo = s3.outputs[0]
    # SIN LUZ (perilla `luz` en 0): el color plano del modelo, sin bandas, filo ni destello
    ultimo = mezcla(N, L, base, ultimo, perilla(nt, 'luz'))
    em = N.new('ShaderNodeEmission'); em.inputs['Strength'].default_value = 1
    L.new(ultimo, em.inputs['Color'])
    L.new(em.outputs[0], out.inputs['Surface'])
    return m

def mat_cel(nombre, color_hex, brillo=False, degrade=False):
    def base(nt):
        rgb = nt.nodes.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*lin(color_hex), 1)
        return rgb.outputs[0]
    return mat_cel_nodo(nombre, base, brillo, degrade)

def mat_emisivo(nombre, color_hex):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    nt = m.node_tree; N = nt.nodes
    N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    m['emite'] = 1
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*lin(color_hex), 1)
    nt.links.new(em.outputs[0], out.inputs['Surface'])
    return m

# ---------------- el modelo, desde el JSON de three ----------------
def modelo_json(ruta, padre):
    d = json.load(open(ruta if os.path.isabs(ruta) else os.path.join(AQUI, ruta)))
    raiz = bpy.data.objects.new('modelo', None)
    bpy.context.scene.collection.objects.link(raiz)
    raiz.parent = padre
    mats = {}
    for i, p in enumerate(d['piezas']):
        me = bpy.data.meshes.new('p%d' % i)
        me.from_pydata([tuple(v) for v in p['verts']], [], [tuple(t) for t in p['tris']])
        me.validate()
        # las piezas de three vienen con vertices partidos en los bordes duros; se sueldan para que
        # el sombreado suave tenga de donde promediar, y el angulo decide que borde queda duro
        bm = bmesh.new(); bm.from_mesh(me)
        bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-4)
        bm.to_mesh(me); bm.free()
        me.shade_smooth()
        me.set_sharp_from_angle(angle=math.radians(35))
        k = (p['color'], p['emisiva'])
        if k not in mats:
            mats[k] = (mat_emisivo if p['emisiva'] else mat_cel)('m%d' % len(mats), p['color'])
        me.materials.append(mats[k])
        ob = bpy.data.objects.new('p%d' % i, me)
        bpy.context.scene.collection.objects.link(ob)
        ob.parent = raiz
    return raiz

# ---------------- el horneado ----------------
def puntas(raiz):
    """LAS DOS PUNTAS DE ALA del modelo: los vertices de |x| minimo y maximo de toda la geometria
    EVALUADA (con espejo y subdivision), en el espacio del modelo. Mismo criterio que puntasDe() de
    bake_planes.html: la punta es la punta mire la camara desde donde mire."""
    dg = bpy.context.evaluated_depsgraph_get()
    L = R = None
    for ob in raiz.children_recursive:
        if ob.type != 'MESH' or ob.hide_render: continue
        ev = ob.evaluated_get(dg); me = ev.to_mesh()
        for v in me.vertices:
            p = ob.matrix_local @ v.co
            if L is None or p.x < L.x: L = p.copy()
            if R is None or p.x > R.x: R = p.copy()
        ev.to_mesh_clear()
    return L, R

def al_cuadro(p_mundo):
    """Donde cae un punto en el cuadro: fraccion desde el CENTRO, y hacia abajo (como alFrame)."""
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    c = world_to_camera_view(sc, sc.camera, p_mundo)
    return [round(c.x - 0.5, 3), round(0.5 - c.y, 3)]

# LA PROFUNDIDAD de cada pose (14/10, el autor: "hay lineas donde se pierden los contornos de las alas"):
# banqueado, el ala de adelante pasa por delante del fuselaje o de la otra ala, del MISMO color, y el
# borde entre las dos se pierde — el contorno solo rodeaba la silueta. Cada pose se hornea dos veces: la
# de siempre y una en grises con la DISTANCIA a la camara (f_<f>_<c>_z.png, cerca = oscuro). Con eso
# armar_hoja.py traza la linea donde una pieza pasa por delante de otra. No en las capas ni el selector.
PROFUNDIDAD = not CAPA and not SELECTOR and not GUARDAR
Z_CERCA, Z_LEJOS = 6.0, 20.0
def mat_profundidad():
    m = bpy.data.materials.new('profundidad'); m.use_nodes = True
    N, Lk = m.node_tree.nodes, m.node_tree.links
    for n in list(N): N.remove(n)
    cam = N.new('ShaderNodeCameraData')
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = Z_CERCA; mr.inputs['From Max'].default_value = Z_LEJOS
    Lk.new(cam.outputs['View Z Depth'], mr.inputs['Value'])
    em = N.new('ShaderNodeEmission'); Lk.new(mr.outputs['Result'], em.inputs['Color'])
    out = N.new('ShaderNodeOutputMaterial'); Lk.new(em.outputs['Emission'], out.inputs['Surface'])
    return m

def mat_relieve(raiz):
    for ob in raiz.children_recursive:
        if ob.type != 'MESH': continue
        emite = any(m and m.get('emite') for m in ob.data.materials)
        ob.color = (1 if emite else 0, 0, 0, 1)
    m = bpy.data.materials.new('relieve'); m.use_nodes = True
    N, Lk = m.node_tree.nodes, m.node_tree.links
    for n in list(N): N.remove(n)
    geo = N.new('ShaderNodeNewGeometry'); se = N.new('ShaderNodeSeparateXYZ'); Lk.new(geo.outputs['Normal'], se.inputs[0])
    def med(o):
        a = N.new('ShaderNodeMath'); a.operation = 'MULTIPLY_ADD'; Lk.new(o, a.inputs[0]); a.inputs[1].default_value = .5; a.inputs[2].default_value = .5; return a.outputs[0]
    at = N.new('ShaderNodeAttribute'); at.attribute_name = 'oclu'
    es = N.new('ShaderNodeMath'); es.operation = 'MULTIPLY'; Lk.new(at.outputs['Fac'], es.inputs[0]); es.inputs[1].default_value = .8
    oi = N.new('ShaderNodeObjectInfo'); sc_ = N.new('ShaderNodeSeparateColor'); Lk.new(oi.outputs['Color'], sc_.inputs[0])
    mx = N.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; Lk.new(es.outputs[0], mx.inputs[0]); Lk.new(sc_.outputs[0], mx.inputs[1])
    co = N.new('ShaderNodeCombineColor'); Lk.new(med(se.outputs['X']), co.inputs[0]); Lk.new(med(se.outputs['Z']), co.inputs[1]); Lk.new(mx.outputs[0], co.inputs[2])
    em = N.new('ShaderNodeEmission'); Lk.new(co.outputs[0], em.inputs['Color'])
    out = N.new('ShaderNodeOutputMaterial'); Lk.new(em.outputs[0], out.inputs['Surface'])
    return m

def render_relieve(mn, ruta):
    sc = bpy.context.scene; vl = bpy.context.view_layer
    vl.material_override = mn; sc.view_settings.view_transform = 'Raw'; sc.render.filepath = ruta
    bpy.ops.render.render(write_still=True)
    vl.material_override = None; sc.view_settings.view_transform = 'Standard'

SOLO_FILAS = {int(x) for x in os.environ['SOLO_FILAS'].split(',')} if os.environ.get('SOLO_FILAS') else None

# ============================ LAS RAYAS DEL VIDRIO, DIBUJADAS A MANO ============================
# (10/12, el autor: "dibujarlas a mano"). El vidrio de las cabinas con piloto (modelos.py, LA CABINA POR DENTRO) se lee por
# sus brillos: el filo del borde lo pinta el material, pero las DOS RAYAS diagonales de adelante arriba, hechas en shader, se
# rompian en damero al tamaño del sprite. Aca se dibujan sobre cada cuadro ya horneado, pixel a pixel:
#   · donde: centrada en un punto de la burbuja adelante arriba (RAYA_CENTRO, del lado que mira a la camara), cruzada a 45°
#     del eje de la burbuja en el cuadro (de la trompa a la cola), hacia arriba; el angulo se redondea al mas cercano de
#     1:1, 2:1 o 1:2, asi los escalones son parejos
#   · el largo sale del largo de la burbuja en el cuadro (RAYA_LARGO); la segunda, paralela, mas corta y RAYA_SEPARA pixeles
#     hacia atras. Si la burbuja es muy chica (no entra la raya corta), no se dibuja nada
#   · SOLO SOBRE EL VIDRIO: por cada pixel se tira un rayo desde la camara y tiene que pegar primero en la burbuja (`cabina`);
#     si no (la tapa un ala, el marco, o el pixel cae afuera) ese pixel no va. Si se pierde mas de un tercio, la raya no va
#   · el color, el del filo (modelos.FILO_C). Todo determinista: el mismo cuadro sale siempre igual
#   · y de paso, el alfa parcial del vidrio va opaco (ver abajo)
# Solo en el avion (no en las capas de carga ni en la profundidad).
RAYA_LARGO, RAYA_MIN, RAYA_MAX, RAYA_SEPARA = 0.20, 3, 10, 4
RAYA_CENTRO = (-0.08, 0.40)                       # en la burbuja: (u a lo largo, -1 = la trompa; v de alto, 1 = el techo)
RAYA_C = '#e2f6fb'                                # = modelos.FILO_C
# SIN RAYAS (13/12, el autor via DEMO: no le gustan las dos rayitas blancas del reflejo sobre el vidrio de la cabina): se
# apagan. rayas_vidrio sigue corriendo por lo otro que hace —el borde translucido del vidrio queda opaco—; el vidrio, su
# color, el filo y el piloto no cambian. RAYAS = True las vuelve a dibujar.
RAYAS = False
VIDRIOS = None                                    # (las burbujas del modelo: ver __main__)

def _pixel(p_mundo):
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    c = world_to_camera_view(sc, sc.camera, p_mundo)
    return c.x * FW, (1 - c.y) * FH, c.z

def _rayo(px, py):
    """El rayo desde la camara por el centro del pixel (px, py) (y hacia abajo): (origen, direccion) en el mundo."""
    sc = bpy.context.scene; cam = sc.camera
    tr, br, bl, tl = cam.data.view_frame(scene=sc)
    q = tl + (tr - tl) * ((px + 0.5) / FW) + (bl - tl) * ((py + 0.5) / FH)
    o = cam.matrix_world.translation
    return o, (cam.matrix_world @ q - o).normalized()

def _es_vidrio(px, py):
    sc = bpy.context.scene
    o, d = _rayo(px, py)
    hit, _, _, _, ob, _ = sc.ray_cast(bpy.context.evaluated_depsgraph_get(), o, d)
    return bool(hit) and ob is not None and ob.name.split('.')[0] == 'cabina'

def _punto(mw, cab, u, v, lado):
    (cx, cy, cz), (rx, ry, rz) = cab
    w = math.sqrt(max(0.0, 1 - u * u - v * v))
    return mw @ Vector((cx + lado * rx * w, cy + ry * v, cz + rz * u))

def _raya(x0, y0, dx, dy, n):
    """Los n pixeles de una raya limpia desde (x0, y0): pasos 1:1, 2:1 o 1:2 segun la pendiente de (dx, dy)."""
    sx, sy = (1 if dx >= 0 else -1), (1 if dy >= 0 else -1)
    r = abs(dy) / max(1e-6, abs(dx))
    if r < 0.75: paso = lambda i: (i, i // 2)          # 2:1, echada
    elif r <= 1.5: paso = lambda i: (i, i)             # 1:1
    else: paso = lambda i: (i // 2, i)                 # 1:2, parada
    return [(round(x0) + sx * a, round(y0) + sy * b) for a, b in (paso(i) for i in range(n))]

def rayas_vidrio(raiz, vidrios, ruta):
    mw = raiz.matrix_world
    cam = bpy.context.scene.camera.matrix_world.translation
    pix = []
    for cab in (vidrios if RAYAS else ()):
        # el lado de la burbuja que mira a la camara
        lado = min((-1, 1), key=lambda l: (_punto(mw, cab, -0.4, 0.6, l) - cam).length)
        m0 = _pixel(_punto(mw, cab, *RAYA_CENTRO, lado))
        f = _pixel(_punto(mw, cab, -1, 0, 1)); t = _pixel(_punto(mw, cab, 1, 0, 1))
        largo = math.hypot(t[0] - f[0], t[1] - f[1])
        n = min(RAYA_MAX, round(largo * RAYA_LARGO)); n2 = round(n * 0.6)
        if n < RAYA_MIN or n2 < 2: continue
        # la direccion: el eje de la burbuja (hacia la trompa) girado 45° hacia arriba del cuadro: "/" si la trompa va a
        # la derecha
        ax, ay = (f[0] - t[0]) / largo, (f[1] - t[1]) / largo
        px_, py_ = -ay, ax
        if py_ > 0 or (py_ == 0 and px_ < 0): px_, py_ = -px_, -py_
        dx, dy = ax + px_, ay + py_
        k = math.hypot(dx, dy)
        if k < 1e-6: continue
        # la raya larga centrada en m0; la corta paralela, RAYA_SEPARA pixeles hacia la cola (en x, o en y si la burbuja se
        # ve de punta)
        x0, y0 = m0[0] - dx / k * n / 2, m0[1] - dy / k * n / 2
        cola = (t[0] - f[0], t[1] - f[1])
        ox, oy = ((RAYA_SEPARA if cola[0] >= 0 else -RAYA_SEPARA), 0) if abs(cola[0]) >= abs(cola[1]) else (0, (RAYA_SEPARA if cola[1] >= 0 else -RAYA_SEPARA))
        for (xa, ya, m) in ((x0, y0, n), (x0 + ox + dx / k * (n - n2) / 2, y0 + oy + dy / k * (n - n2) / 2, n2)):
            r = [(x, y) for x, y in _raya(xa, ya, dx, dy, m) if 0 <= x < FW and 0 <= y < FH]
            buenos = [(x, y) for x, y in r if _es_vidrio(x, y)]
            if r and len(buenos) >= len(r) * 2 / 3: pix += buenos
    img = bpy.data.images.load(ruta, check_existing=False)
    w, h = img.size
    if not pix and not os.environ.get('LENTO'):    # (22/12: sin rayas, la misma cuenta de abajo en bloque: era la mitad del tiempo de cada pose)
        import numpy as np
        v = np.empty(w * h * 4, np.float32); img.pixels.foreach_get(v); a = v[3::4]; a[(a > 0) & (a < 1)] = 1
        img.pixels.foreach_set(v); img.filepath_raw = ruta; img.file_format = 'PNG'; img.save(); bpy.data.images.remove(img); return
    px = list(img.pixels)
    # EL VIDRIO NO DEJA VER EL FONDO DEL JUEGO: donde la burbuja no tiene nada atras (el borde, fuera del fondo de la
    # cabina) el vidrio translucido salia con alfa parcial y el cielo o el mar se veian a traves. El resto del cuadro es
    # 0 o 1 (sin antialias), asi que todo alfa parcial es vidrio: va opaco, con su color
    for i in range(3, len(px), 4):
        if 0 < px[i] < 1: px[i] = 1.0
    c = [int(RAYA_C[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    for x, y in pix:
        i = ((h - 1 - y) * w + x) * 4
        px[i:i + 4] = c + [1.0]
    img.pixels = px
    img.filepath_raw = ruta; img.file_format = 'PNG'
    img.save()
    bpy.data.images.remove(img)
def hornear(raiz):
    sc = bpy.context.scene
    os.makedirs(OUT, exist_ok=True)
    mz = mat_profundidad() if PROFUNDIDAD else None
    mn = mat_relieve(raiz) if LUZ else None
    L, R = puntas(raiz) if not CAPA else (Vector((0, 0, 0)), Vector((0, 0, 0)))
    tips = []
    # LOS ROTORES de los helicopteros (modelos_aviones._helicoptero): por pose, donde caen el cubo y la punta
    # de una pala a lo ancho (x) y a lo largo (z) — el juego arma con eso la elipse por donde giran las palas
    rots = json.loads(raiz.get('rotores', '[]')); rot = []
    for row, pa in enumerate(PITCHES):
        tips.append([])
        for col, a in enumerate(ANGLES):
            # LA POSE, como en three: rotation.x = cabeceo, rotation.z = alabeo, orden XYZ
            dp, dr = (RAS_PITCH, RAS_ROLL) if VISTA in ('ras', 'rastonel') else (0, 0)
            if VISTA in ('rasesq', 'esquive', 'escalera'):
                if VISTA != 'rasesq': _p, _y, _b = ESQ_FILAS[row][0], ESQ_FILAS[row][1], ESQ_FILAS[row][2][col]
                else: _p, _b, _y = RASESQ[col]
                raiz.matrix_basis = (Matrix.Rotation(math.radians(_y), 4, 'Y') @ Matrix.Rotation(math.radians(_p + RAS_PITCH), 4, 'X')
                                     @ Matrix.Rotation(math.radians(_b + RAS_ROLL), 4, 'Z'))
            elif VISTA == 'vuelta':
                raiz.matrix_basis = Matrix.Rotation(math.radians(a), 4, 'X')      # (la columna es el cabeceo)
            elif VISTA == 'invras':
                th = pa + a; k = math.cos(math.radians(th))
                raiz.matrix_basis = (Matrix.Rotation(math.radians(RAS_PITCH * k), 4, 'X') @ Matrix.Rotation(math.radians(180 + RAS_ROLL * k), 4, 'Z')
                                     @ Matrix.Rotation(math.radians(th), 4, 'X'))
            elif VISTA == 'giroras' or VISTA.startswith('rasgiro'):
                k = math.cos(math.radians(pa))
                raiz.matrix_basis = Matrix.Rotation(math.radians(pa + RAS_PITCH * k), 4, 'X') @ Matrix.Rotation(math.radians(a + RAS_ROLL * k), 4, 'Z')
            elif VISTA == 'vertras':
                raiz.matrix_basis = Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Rotation(math.radians(-(pa + a)), 4, 'Z')
            elif VISTA == 'rasvert':
                # (la hoja 9: la columna suma cabeceo, no alabeo — ver `--vista rasvert`)
                th = pa + a
                raiz.matrix_basis = (Matrix.Rotation(math.radians(th + RAS_PITCH * math.cos(math.radians(th))), 4, 'X')
                                     @ Matrix.Rotation(math.radians(RAS_ROLL * math.cos(math.radians(th))), 4, 'Z'))
            else:
                raiz.matrix_basis = Matrix.Rotation(math.radians(pa + dp), 4, 'X') @ Matrix.Rotation(math.radians(a + dr), 4, 'Z')
            bpy.context.view_layer.update()
            mw = raiz.matrix_world
            tips[-1].append(al_cuadro(mw @ L) + al_cuadro(mw @ R))
            if os.environ.get('EJE') and pa == 0 and a == 0 and VISTA in ('ras', 'rasvert'):
                # `EJE=1` (9/12, para medir `ras_pitch`): el angulo en pantalla del eje del FUSELAJE —de la punta de la cola
                # a la de la trompa— en la pose nivelada (+ = trompa arriba). Sirve tambien sin tobera (las helices)
                fu = next((o for o in bpy.data.objects if o.name.startswith('fuselaje') and o.type == 'MESH'), None)
                if fu:
                    vs = [fu.matrix_world @ v.co for v in fu.data.vertices]
                    zs = [v.co.z for v in fu.data.vertices]; zmin, zmax = min(zs), max(zs)
                    na = [w for w, z in zip(vs, zs) if z < zmin + 0.03]; co = [w for w, z in zip(vs, zs) if z > zmax - 0.03]
                    nz = al_cuadro(sum(na, Vector()) / len(na)); cz = al_cuadro(sum(co, Vector()) / len(co))
                    print('EJE %.1f' % math.degrees(math.atan2(-(nz[1] - cz[1]), nz[0] - cz[0])))
            if rots:
                if col == 0: rot.append([])
                # (las HELICES —eje 'z', 25/11— giran en el plano x-y: el segundo radio va hacia arriba, no a lo largo)
                rot[-1].append([al_cuadro(mw @ Vector((x, y, z))) + al_cuadro(mw @ Vector((x + rr, y, z)))
                                + al_cuadro(mw @ (Vector((x, y + rr, z)) if len(e) > 6 and e[6] == 'z' else Vector((x, y, z + rr))))
                                for e in rots for x, y, z, rr in [e[:4]]])
            # `SOLO_FILAS=11` (8/12): renderiza solo esas filas — las demas ya estan en OUT de la horneada anterior; las anclas
            # (tips) se calculan igual para todas, asi el json sale entero
            if SOLO_FILAS and row not in SOLO_FILAS: continue
            if os.environ.get('SEGUIR') and os.path.exists(os.path.join(OUT, 'f_%d_%d_z.png' % (row, col))): continue   # (retoma una tanda cortada)
            sc.render.filepath = os.path.join(OUT, 'f_%d_%d.png' % (row, col))
            bpy.ops.render.render(write_still=True)
            if VIDRIOS: rayas_vidrio(raiz, VIDRIOS, sc.render.filepath)
            if mn: render_relieve(mn, os.path.join(OUT, 'f_%d_%d_n.png' % (row, col)))
            if mz:
                vl = bpy.context.view_layer
                vl.material_override = mz
                sc.render.filepath = os.path.join(OUT, 'f_%d_%d_z.png' % (row, col))
                bpy.ops.render.render(write_still=True)
                vl.material_override = None
    json.dump(dict({'tips': tips}, **({'rot': rot, 'rotn': [[e[4], e[5] / e[3]] + (['z'] if len(e) > 6 and e[6] == 'z' else []) for e in rots]} if rots else {})),
              open(os.path.join(OUT, 'tips.json'), 'w'))

# ============================ EL .blend PARA MIRARLO ============================
NO_CONTORNO = ('boca', 'fondo', 'medio', 'nucleo', 'sonda')   # discos planos y la lanza: sin casco

def perilla_escena(sc, nombre, valor, descripcion, maximo=1.0):
    sc[nombre] = valor
    sc.id_properties_ui(nombre).update(min=0, max=maximo, soft_min=0, soft_max=maximo, description=descripcion)

def driver_escena(dueno, ruta, prop):
    d = dueno.driver_add(ruta).driver
    d.type = 'AVERAGE'
    var = d.variables.new(); var.name = 'v'; var.type = 'SINGLE_PROP'
    var.targets[0].id_type = 'SCENE'; var.targets[0].id = bpy.context.scene
    var.targets[0].data_path = '["%s"]' % prop

def contorno_casco(raiz):
    """EL CONTORNO EN 3D: el truco del CASCO INVERTIDO. Cada pieza lleva una copia apenas mas
    gruesa (Solidify), con las normales al reves y un material oscuro que descarta las caras que
    miran a la camara: lo unico que queda a la vista es el borde que asoma alrededor de la silueta.
    Se ve en vivo al rotar. (El contorno de las HOJAS es otro: un retoque al pixel en
    armar_hoja.py; este es para mirar el modelo.)"""
    m = bpy.data.materials.new('contorno')
    m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    em = N.new('ShaderNodeEmission'); em.inputs['Color'].default_value = (*lin('#1b1814'), 1)
    tr = N.new('ShaderNodeBsdfTransparent')
    lp = N.new('ShaderNodeLightPath')
    mx = N.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0])       # el casco no hace sombra sobre el avion
    L.new(em.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], out.inputs['Surface'])
    m.use_backface_culling = True
    for ob in [o for o in raiz.children_recursive if o.type == 'MESH']:
        if ob.name.startswith(NO_CONTORNO): continue
        ob.data.materials.append(m)
        sol_ = ob.modifiers.new('contorno', 'SOLIDIFY')
        sol_.thickness = 0.03; sol_.offset = 1.0
        sol_.use_flip_normals = True; sol_.use_rim = False; sol_.use_even_offset = True
        sol_.material_offset = len(ob.data.materials) - 1
        driver_escena(sol_, 'show_viewport', 'contorno')
        driver_escena(sol_, 'show_render', 'contorno')
        driver_escena(sol_, 'thickness', 'grosor_contorno')

def ocultar_si(ob, prop, expr):
    """Oculta `ob` (visor y render) cuando la expresion sobre la perilla `prop` (la variable `v`)
    da verdadero. Expresion SIMPLE (comparaciones): Blender la evalua sin Python, asi que anda
    aunque tenga los scripts bloqueados."""
    for ruta in ('hide_viewport', 'hide_render'):
        d = ob.driver_add(ruta).driver
        d.type = 'SCRIPTED'; d.expression = expr
        var = d.variables.new(); var.name = 'v'; var.type = 'SINGLE_PROP'
        var.targets[0].id_type = 'SCENE'; var.targets[0].id = bpy.context.scene
        var.targets[0].data_path = '["%s"]' % prop

def guardar(T, raiz):
    sc = bpy.context.scene
    perilla_escena(sc, 'luz', 1.0, '1 = con luz (bandas o suave) · 0 = color plano, sin luz')
    perilla_escena(sc, 'bandas', 1.0, '1 = luz en BANDAS (cel shading, lo del horno) · 0 = luz suave')
    perilla_escena(sc, 'contorno', 1, 'con (1) o sin (0) contorno oscuro alrededor de cada pieza', 1)
    perilla_escena(sc, 'grosor_contorno', 0.03, 'grosor del contorno, en unidades del modelo', 0.2)
    perilla_escena(sc, 'carga_ala', 1, 'pilones del ALA: 0 = nada · 1 = dos tanques · 2 = dos bombas', 2)
    perilla_escena(sc, 'carga_centro', 2, 'pilon del CENTRO: 0 = nada · 1 = tanque · 2 = bomba', 2)
    perilla_escena(sc, 'esquema', 0, 'pintura: 0 = camuflaje de la FAA · 1 = gris de la Armada (A-4Q)', 1)
    contorno_casco(raiz)
    # EL GIRO: un vacio entre el espacio de three y el avion, que da una vuelta en 240 cuadros
    # (barra espaciadora). El avion queda libre debajo para posarlo a mano (R para rotar).
    giro = bpy.data.objects.new('giro (barra espaciadora)', None)
    sc.collection.objects.link(giro); giro.parent = T
    raiz.parent = giro
    bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'
    giro.rotation_euler = (0, 0, 0); giro.keyframe_insert('rotation_euler', index=1, frame=1)
    giro.rotation_euler = (0, 2 * math.pi, 0); giro.keyframe_insert('rotation_euler', index=1, frame=241)
    giro.rotation_euler = (0, 0, 0)
    sc.frame_start, sc.frame_end, sc.frame_current = 1, 240, 1
    # LAS DOS CAMARAS DEL HORNO: la de cola (hoja base) y la del poder RASANTE
    cr = camara(T, cam_ras(), 'camara poder RASANTE', activa=False)
    # LAS COMPENSACIONES DE LA HOJA 3 VAN EN LA CAMARA: el horno levanta la nariz +20° y rola -8°
    # el MODELO (ver RAS_PITCH/RAS_ROLL); aca el avion queda quieto para que lo poses vos, asi que
    # se gira la camara al reves alrededor del avion — que es exactamente la misma vista.
    comp = Matrix.Rotation(math.radians(RAS_PITCH), 4, 'X') @ Matrix.Rotation(math.radians(RAS_ROLL), 4, 'Z')
    cr.matrix_basis = comp.inverted() @ cr.matrix_basis
    # EL FONDO: gris del pasillo para la camara, NEGRO para la luz — si el cielo iluminara, las
    # bandas se correrian y no se veria lo mismo que hornea el horno
    sc.render.film_transparent = False
    nt = sc.world.node_tree; N = nt.nodes; N.clear()
    out = N.new('ShaderNodeOutputWorld')
    b0 = N.new('ShaderNodeBackground'); b0.inputs['Color'].default_value = (0, 0, 0, 1)
    b1 = N.new('ShaderNodeBackground'); b1.inputs['Color'].default_value = (*lin('#34404a'), 1)
    lp = N.new('ShaderNodeLightPath'); mx = N.new('ShaderNodeMixShader')
    nt.links.new(lp.outputs['Is Camera Ray'], mx.inputs[0])
    nt.links.new(b0.outputs[0], mx.inputs[1]); nt.links.new(b1.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs['Surface'])
    # 168x168 (el pixel de la hoja del poder): F12 lo renderiza pixelado, como en el juego
    sc.render.resolution_x = sc.render.resolution_y = 168
    sc.eevee.taa_render_samples = 1
    # nombres legibles en el Outliner
    T.name = 'espacio three (no tocar)'; raiz.name = 'A-4 nuevo'
    for o in bpy.data.objects:
        if o.name == 'cam': o.name = 'camara cola (hoja base)'
    # el visor abre RENDERIZADO y mirando por la camara del horno
    for scr in bpy.data.screens:
        for area in scr.areas:
            if area.type != 'VIEW_3D': continue
            sp = area.spaces.active
            sp.shading.type = 'RENDERED'
            sp.region_3d.view_perspective = 'CAMERA'
    # EL BOTON "VER EN EL JUEGO": el script va embebido; en la pestaña Scripting queda abierto
    txt = bpy.data.texts.new('VER EN EL JUEGO.py')
    txt.write(open(os.path.join(AQUI, 'ver_en_el_juego.py')).read())
    for scr in bpy.data.screens:
        for area in scr.areas:
            if area.type == 'TEXT_EDITOR': area.spaces.active.text = txt
    ruta = GUARDAR if os.path.isabs(GUARDAR) else os.path.join(AQUI, GUARDAR)
    bpy.ops.wm.save_as_mainfile(filepath=ruta, compress=True)
    print('GUARDADO', ruta)

def oclusion_vertices(raiz, n=48):
    """La oclusion de cada vertice: que fraccion de `n` rayos (hemisferio sobre la normal, coseno, fijos) pega en el modelo
    antes de AO_DIST. Va al atributo `oclu` (0 libre, 1 encerrado); la subdivision lo interpola y el material lo corta."""
    import time; t0 = time.time()
    dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene
    ga = math.pi * (3 - math.sqrt(5))
    dirs = []
    for i in range(n):                                   # fibonacci en el hemisferio, con peso coseno
        u = (i + 0.5) / n; r = math.sqrt(u); th = ga * i
        dirs.append((r * math.cos(th), r * math.sin(th), math.sqrt(1 - u)))
    tot = 0
    import bmesh
    # LA DENSIDAD: la oclusion se interpola entre vertices, y un ala de cuatro vertices la daba en triangulos. Se hornea sobre
    # la malla YA SUBDIVIDIDA (los modificadores aplicados: la misma geometria que se renderiza) y las caras PLANAS grandes se
    # cortan en lineal (sobre su plano: no cambia ni la forma ni la normal); las curvas no se tocan.
    for ob in [o for o in raiz.children_recursive if o.type == 'MESH' and not o.hide_render]:
        ev = ob.evaluated_get(dg)
        bm = bmesh.new(); bm.from_mesh(ev.to_mesh()); ev.to_mesh_clear()
        for _ in range(4):
            planas = [e for e in bm.edges if e.calc_length() > 0.10 and len(e.link_faces) > 0
                      and all(f.normal.angle(e.link_faces[0].normal, 0) < 0.02 for f in e.link_faces)
                      and all(abs(f.normal.dot(v.normal)) > 0.9995 for f in e.link_faces for v in e.verts)]
            if not planas: break
            bmesh.ops.subdivide_edges(bm, edges=planas, cuts=1, use_grid_fill=True)
        me = bpy.data.meshes.new(ob.data.name + '_ao'); bm.to_mesh(me); bm.free()
        for m in ob.data.materials: me.materials.append(m)
        liso = any(pl.use_smooth for pl in ob.data.polygons)
        ob.modifiers.clear(); ob.data = me
        if liso: me.shade_smooth()
    dg.update()
    for ob in raiz.children_recursive:
        if ob.type != 'MESH' or ob.hide_render: continue
        me = ob.data; mw = ob.matrix_world; mn = mw.to_3x3().inverted().transposed()
        esc = mw.to_3x3().median_scale if hasattr(mw.to_3x3(), 'median_scale') else 1.0
        at = me.attributes.get('oclu') or me.attributes.new('oclu', 'FLOAT', 'POINT')
        for v in me.vertices:
            p = mw @ v.co; nn = (mn @ v.normal).normalized()
            t = nn.orthogonal().normalized(); b = nn.cross(t)
            o = p + nn * 0.004; h = 0
            for dx, dy, dz in dirs:
                d = t * dx + b * dy + nn * dz
                if sc.ray_cast(dg, o, d, distance=AO_DIST)[0]: h += 1
            at.data[v.index].value = h / n
        tot += len(me.vertices)
    print('OCLUSION', tot, 'vertices', round(time.time() - t0, 1), 's')

if __name__ == '__main__':
    limpiar()
    T = vacio_tres()
    camara(T)
    sol(T)
    if MODELO.endswith('.json'):
        raiz = modelo_json(MODELO, T)
    else:
        import importlib.util
        spec = importlib.util.spec_from_file_location('modelos_bl', os.path.join(AQUI, 'modelos.py'))
        mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
        K = dict(mat_cel=mat_cel, mat_cel_nodo=mat_cel_nodo, mat_emisivo=mat_emisivo, lin=lin,
                 perilla=perilla, mezcla=mezcla, ocultar_si=ocultar_si,
                 cargas=bool(GUARDAR or CAPA or CON_TREN), controles=CONTROLES, insignias=SELECTOR, vista=VISTA)
        raiz = mod.construir(MODELO, T, K) if MODELO in getattr(mod, 'FICHAS', {}) else getattr(mod, MODELO)(T, K)
        # LA COMPENSACION DE CABECEO PROPIA de una ficha (`ras_pitch`, 9/12: ver modelos.py A4): el armador la deja en la
        # raiz del modelo (los cazas de modelos.py y los de modelos_aviones.py, que llegan por getattr)
        if raiz.get('ras_pitch') is not None and not os.environ.get('RAS_PITCH'):
            RAS_PITCH = float(raiz['ras_pitch'])
        # LAS BURBUJAS para las rayas dibujadas (rayas_vidrio): solo el avion, no las capas
        if raiz.get('vidrios') and not CAPA: VIDRIOS = json.loads(raiz['vidrios'])
        if CAPA:
            # LA CAPA: solo sus piezas (la carga y su pilon) se pintan; el avion queda de OCLUSOR
            mias = set()
            for grupo in PIEZAS_CAPA[CAPA]: mias.update(o.name for o in K['piezas'][grupo])
            todas = set(o.name for g in K['piezas'].values() for o in g)
            for ob in raiz.children_recursive:
                if ob.type != 'MESH': continue
                if ob.name in mias: continue
                if ob.name in todas: ob.hide_render = True        # las otras cargas: afuera
                elif CAPA == 'tren': ob.hide_render = True        # el tren va entero (ver PIEZAS_CAPA)
                else: ob.is_holdout = True                        # el avion: tapa sin pintar
        if CON_TREN and not CAPA:
            for g, obs in K.get('piezas', {}).items():
                if g != 'tren':
                    for o in obs: o.hide_render = True
    if SIN_SONDA:
        for ob in raiz.children_recursive:
            if ob.name.startswith('sonda'): ob.hide_render = True
    if 'ao' in MEJORA and not GUARDAR: oclusion_vertices(raiz)
    if GUARDAR:
        guardar(T, raiz)
    else:
        hornear(raiz)
        print('HORNEADO', OUT)

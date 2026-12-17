# EL HORNO DE BLENDER -> EL JUEGO (fase 1, 3/10/2026: los aviones). Arma, con lo que horneo
# tools/blender/hornear_todo.py, las hojas que el juego usa — en las MISMAS rutas y con el MISMO
# layout de siempre — y su tabla de anclas.
#
#   .venv-art/bin/python3 tools/blender/armar_juego.py
#
# Escribe, por avion (assets/planes/<carpeta>/): sheet.png, sheet2.png, sheet3.png y las doce capas
# de carga (carga_<capa>{,2,3}.png); las skins de los Fieles van en a4-skyhawk/skin_<nombre>{,2,3}.png.
# Todo con EL CONTORNO DE PIXEL (armar_hoja.py: el borde se oscurece con su propio color).
#
# NO SE TIRA NADA: la primera vez, lo que habia horneado three.js se MUEVE (git mv) a
# assets/planes/<carpeta>/three/, y src/data/anclas_horno.js se guarda como anclas_three.js. El juego
# vuelve a eso con `?horno=three` (data/horno.js; PRUEBAS > EL HORNO).
#
# LAS ANCLAS se miden sobre el A-4 (`sky`), como siempre (la tabla es una sola para el roster): las
# puntas de ala salen del MODELO (hornear.py las proyecta), la tobera del naranja del escape, la
# caja y el perfil del alfa — el mismo metodo que anclasDe() de tools/bake_planes.html.
import json, os, subprocess, sys
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.normpath(os.path.join(AQUI, '..', '..'))
sys.path.insert(0, AQUI)
import armar_hoja as A

OUT = os.path.join(AQUI, 'out', 'aviones')
PLANES = os.path.join(RAIZ, 'assets', 'planes')
# clave -> (carpeta, nombre base de la hoja). La misma tabla que SLUG en tools/bake_planes_run.js.
DESTINO = {
    'sky': ('a4-skyhawk', 'sheet'), 'dagger': ('iai-dagger', 'sheet'), 'supere': ('super-etendard', 'sheet'),
    'a4q': ('a4q', 'sheet'), 'a4c': ('a4c-skyhawk', 'sheet'), 'pampa': ('pampa-63', 'sheet'), 'mirage': ('mirage-5p', 'sheet'),
    'skin_tero': ('a4-skyhawk', 'skin_tero'), 'skin_puma': ('a4-skyhawk', 'skin_puma'),
    'skin_gitano': ('a4-skyhawk', 'skin_gitano'), 'skin_vasco': ('a4-skyhawk', 'skin_vasco'),
    'skin_pichon': ('a4-skyhawk', 'skin_pichon'),
    'herc': ('hercules-bombardero', 'sheet'),     # EL HERCULES BOMBARDERO (16/10): sin variantes
    # LOS DE LAS MISIONES SECUNDARIAS (16/10, modelos_aviones.py): sin variantes
    'learjet': ('learjet-35a', 'sheet'), 'citation': ('cessna-citation', 'sheet'), 'merlin': ('swearingen-merlin', 'sheet'),
    'mu2': ('mitsubishi-mu2', 'sheet'), 'aerostar': ('aerostar-601', 'sheet'), 'commander': ('turbo-commander', 'sheet'),
    'guarani': ('ia50-guarani', 'sheet'), 'pucara': ('ia58-pucara', 'sheet'), 'mb339': ('mb-339a', 'sheet'),
    'neptune': ('sp2h-neptune', 'sheet'),
    # LOS QUE FALTABAN DE LAS ISLAS (18/11): los helicopteros, el T-34C y el Skyvan
    'chinook_faa': ('ch47c-chinook-faa', 'sheet'),
    'chinook_ej': ('ch47c-chinook-ejercito', 'sheet'),
    'uh1h': ('uh-1h', 'sheet'),
    'bell212': ('bell-212', 'sheet'),
    'puma_ej': ('sa330-puma-ejercito', 'sheet'),
    'puma_pna': ('sa330-puma-prefectura', 'sheet'),
    'a109': ('a109-hirundo', 'sheet'),
    't34c': ('t34c-turbo-mentor', 'sheet'),
    'skyvan': ('sc7-skyvan', 'sheet'),
}
CELULAS = ('sky', 'a4q', 'a4c', 'dagger', 'supere', 'pampa', 'mirage')
# LAS VARIANTES DEL ESCUADRON (modelos.py, 8/10): var_<celula>_<n> -> <carpeta>/variante<n>.png. Solo
# la vista base (los numerales se dibujan con esa) y sin capas de carga: la carga es la misma celula.
for _c in CELULAS:
    for _n in range(1, 5):
        DESTINO['var_%s_%d' % (_c, _n)] = (DESTINO[_c][0], 'variante%d' % _n)
SOLO_BASE = lambda clave: clave.startswith('var_')
# `CLAVES=var_sky_1,var_sky_2 .venv-art/bin/python3 armar_juego.py`: arma SOLO esas claves (y mide
# las anclas solo si entre ellas esta `sky`)
if os.environ.get('CLAVES'):
    _q = os.environ['CLAVES'].split(',')
    DESTINO = {k: v for k, v in DESTINO.items() if k in _q}
CAPAS = ('tanques_ala', 'bombas_ala', 'tanque_centro', 'bomba_centro', 'bomba_ala_der')   # + una bomba en un ala sola (28/11)
CAPAS_EXTRA = {'dagger': ('bombas_ext',),   # el ala media de la «configuracion India» (12/10)
               'supere': ('exocet', 'tanque_babor'),   # el Exocet y el tanque del 4 de mayo (14/10)
               'a4c': ('ter3', 'ter2', 'ter1')}   # las 3 bombas de la panza del A-4C (6/12): 3, 2 y 1 colgadas
# las capas de UN SOLO LADO no se simetrizan: la simetria copiaria el Exocet bajo el ala izquierda
ASIMETRICAS = ('exocet', 'tanque_babor', 'bomba_ala_der', 'ter1')   # (ter1: la que queda es la de estribor)
NUEVAS = ('a4c-skyhawk', 'hercules-bombardero', 'learjet-35a', 'cessna-citation', 'swearingen-merlin', 'mitsubishi-mu2', 'aerostar-601',
          'turbo-commander', 'ia50-guarani', 'ia58-pucara', 'mb-339a', 'sp2h-neptune') + ('ch47c-chinook-faa', 'ch47c-chinook-ejercito', 'uh-1h', 'bell-212', 'sa330-puma-ejercito', 'sa330-puma-prefectura', 'a109-hirundo', 't34c-turbo-mentor', 'sc7-skyvan')
PX = {'herc': 2, 'neptune': 2, 'guarani': 2, 'chinook_faa': 2, 'chinook_ej': 2, 'skyvan': 2}   # las claves horneadas al doble de resolucion (hornear_todo.py)   # las que nacieron en Blender: three.js nunca las horneo, no hay que archivar
CAPAS_SOLO = {'herc': ('herc_250', 'herc_500')}   # las cargas propias del Hercules (hornear_todo.py)
for _k in ('learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'neptune') + ('chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109', 't34c', 'skyvan'): CAPAS_SOLO[_k] = ()   # los que no cuelgan nada
CAPAS_ESTANDAR = ('pucara', 'mb339')   # los de las secundarias con las cuatro capas de siempre
VISTAS = {  # vista -> (filas, lado del cuadro, sufijo, simetrizar)
    'base': (3, 84, '', True), 'empinada': (2, 84, '2', True), 'ras': (5, 168, '3', False),
    # LA COBRA (4/10): 40/75/100° de cabeceo, cuadro de 126 (x1,5: vertical, el avion mide su largo);
    # desde el MORTAL sigue la vuelta entera: 130…335° (once filas, ver hornear.py)
    'cobra': (12, 126, '4', True),   # + la fila 11: 25°, la del DERRAPE
    # LA HOJA FINA (14/10, todos los aviones): 13 alabeos x 5 cabeceos (hornear.py --vista fino). Solo
    # se arma donde se horneo: sheet5.png, sus capas de carga, su tren (tren5.png) y sus anclas.
    'fino': (9, 84, '5', True),   # (25/11: nueve cabeceos, uno cada 3,5°)
    # EL TONEL EN VERTICAL (21/11, hornear.py --vista tonelv): una fila, la vuelta entera cada 15° (24
    # columnas), cuadro de 126 como la cobra. NO se simetriza: la columna c y la 24-c son caras opuestas
    # del mismo giro, no espejos alrededor del centro de la fila. Sin anclas propias: el juego no le
    # pega tobera ni estelas en esa pose (render/plane.js). sheet6.png y sus capas de carga.
    'tonelv': (1, 126, '6', False),
    # EL TONEL DEL PODER RASANTE (27/11, hornear.py --vista rastonel): la vuelta entera sobre su eje desde la camara de la
    # hoja 3, cada 15° (24 columnas), cuadro de 168. Sin simetria ni anclas propias, como la hoja 6. sheet7.png
    'rastonel': (1, 168, '7', False),
    # EL TONEL DEL PASILLO (28/11, hornear.py --vista tonelp): la vuelta entera sobre su eje desde la camara del pasillo, cada
    # 15° (24 columnas), cuadro de 84 como la base. Sin simetria. sheet8.png
    'tonelp': (12, 84, '8', False),   # (30/11: 36 columnas, una cada 10°, por los 9 cabeceos de la fina; 1/12 +32/-32; 8/12 + 25°, el derrape)
    # LAS PIRUETAS VERTICALES DEL PODER RASANTE (9/12, hornear.py --vista rasvert): la vuelta entera de cabeceo cada 10°
    # desde la camara de la hoja 3, en una grilla de 6 x 6 (pose k = fila * 6 + columna), cuadro de 504. Sin simetria ni
    # anclas. Los aviones de hornear_todo.py CON_HOJA9 (anclas: data/anclas_ras.js). sheet9.png
    'rasvert': (6, 504, '9', False),
    # LA CORRIDA DE ESQUIVE DEL PODER RASANTE (15/12, hornear.py --vista esquive): guiñada, alabeo de canto y el salto de la
    # ola desde la camara de la hoja 3, 16 filas x 13 columnas, cuadro de 336 (el de sheet3_hd). Sin simetria ni anclas
    # (por ahora). Los aviones de hornear_todo.py CON_HOJA9 y sus pinturas. sheet10.png y sus capas de carga
    'esquive': (16, 336, '10', False),   # (16/12: la escalera de cabeceo, 9 filas en vez de 3)
}
COLS_DE = {'fino': 13, 'empinada': 13, 'cobra': 13, 'ras': 25, 'tonelv': 36, 'rastonel': 24, 'tonelp': 36, 'rasvert': 6, 'esquive': 13}   # (piruetas y poder desde el 15/10); la base: 9
# `VISTAS=cobra .venv-art/bin/python3 armar_juego.py`: arma SOLO esas vistas (las anclas de las otras
# se leen de lo que ya escribio la ultima armada completa — ver escribir_anclas)
if os.environ.get('VISTAS'): VISTAS = {k: v for k, v in VISTAS.items() if k in os.environ['VISTAS'].split(',')}

def hoja(carpeta, filas, fw, sim, cols=9):
    A.FW, A.FILAS, A.COLS = fw, filas, cols
    h = A.hoja(carpeta)
    if not sim: return h
    # LA SONDA DE UN LADO (8/10): si esta vista se horneo tambien SIN sonda (hornear_todo.py,
    # SONDA_LATERAL), se simetriza ESA y se le pegan encima los pixeles en que la de verdad difiere —
    # la sonda y lo que tapa—, que quedan del lado en que van. Si no, la simetria la duplicaba.
    sin = carpeta.rstrip('/') + '_sinsonda'
    if not os.path.isdir(sin): return A.simetriza(h)
    crudo_sin = A.hoja(sin)
    s = crudo_sin.copy()
    s.prof = crudo_sin.prof.copy() if crudo_sin.prof is not None else None    # (copy() no lleva la profundidad)
    s = A.simetriza(s)
    pc, pn, ps = h.load(), crudo_sin.load(), s.load()
    zc, zs = (h.prof.load(), s.prof.load()) if h.prof is not None and s.prof is not None else (None, None)
    for r in range(filas):
        x0, y0 = (cols // 2) * fw, r * fw
        for y in range(fw):
            for x in range(fw):
                c, n = pc[x0 + x, y0 + y], pn[x0 + x, y0 + y]
                if c != n:
                    ps[x0 + x, y0 + y] = c
                    if zc: zs[x0 + x, y0 + y] = zc[x0 + x, y0 + y]
    return s

def con_contorno(h, filas, fw):
    A.FW, A.FILAS = fw, filas
    return A.contorno(h.copy(), lineas=True, prof=getattr(h, 'prof', None))

# ---------------- no se tira nada: lo de three.js a three/ ----------------
def archivar_three():
    """La PRIMERA vez: mueve (git mv) cada hoja y capa horneada por three.js a <carpeta>/three/, y
    guarda las anclas de three como src/data/anclas_three.js. Despues no hace nada."""
    movidos = 0
    for carpeta in sorted(set(d for d, _ in DESTINO.values())):
        base = os.path.join(PLANES, carpeta)
        tres = os.path.join(base, 'three')
        if os.path.isdir(tres) or carpeta in NUEVAS: continue
        os.makedirs(tres)
        for f in sorted(os.listdir(base)):
            if f.endswith('.png') and (f.startswith('sheet') or f.startswith('carga_') or f.startswith('skin_')):
                subprocess.run(['git', 'mv', os.path.join(base, f), os.path.join(tres, f)], cwd=RAIZ, check=True)
                movidos += 1
    vieja = os.path.join(RAIZ, 'src', 'data', 'anclas_three.js')
    if not os.path.exists(vieja):
        src = open(os.path.join(RAIZ, 'src', 'data', 'anclas_horno.js')).read()
        src = src.replace('export const HORNO = {', 'export const HORNO_THREE = {')
        open(vieja, 'w').write(
            '// LAS ANCLAS DEL HORNO DE THREE.JS — las de las hojas que el juego uso hasta el 3/10/2026, guardadas\n'
            '// para comparar (`?horno=three`, data/horno.js). Las de hoy son las de anclas_horno.js (Blender).\n' + src)
    if movidos: print('archivado en three/:', movidos, 'archivos')

# ---------------- las anclas (port de anclasDe, tools/bake_planes.html) ----------------
def anclas(h, fw, filas, tips, cols=9, nivel=1):
    fh = fw
    px = h.load()
    a = lambda x, y: px[x, y][3] > 8
    tob, box = [], []
    f = lambda v: round(v, 3)
    for row in range(filas):
        fo, fb = [], []
        for col in range(cols):
            x0, y0 = col * fw, row * fh
            ox = oy = on = 0
            by0, by1 = 10 ** 9, -1
            for y in range(fh):
                for x in range(fw):
                    r, g, b, al = px[x0 + x, y0 + y]
                    if al <= 8: continue
                    by0 = min(by0, y); by1 = max(by1, y)
                    # (9/12) el naranja EMISIVO de la tobera (240, 122, 34), no la pintura naranja del Pampa (224, 112, 48 con
                    # luz: nunca pasa de r 232 con b debajo de 41)
                    if r > 232 and 90 < g < 190 and b < 41:
                        ox += x; oy += y; on += 1
            fo.append([f((ox / on - fw / 2) / fw), f((oy / on - fh / 2) / fh)] if on else None)
            fb.append([0, 0] if by1 < 0 else [f((by0 - fh / 2) / fh), f((by1 - fh / 2) / fh)])
        tob.append(fo); box.append(fb)
    cx, cy = (cols // 2) * fw, nivel * fh       # la pose NIVELADA: fila 1 (la 2 en la hoja fina)
    y0, y1 = 10 ** 9, -1
    for y in range(fh):
        for x in range(fw):
            if a(cx + x, cy + y): y0 = min(y0, y); y1 = max(y1, y)
    alto = 0 if y1 < 0 else round((y1 - y0 + 1) / fh, 4)
    perfil = []
    for m in range(13):
        xa, xb = m * fw // 13, (m + 1) * fw // 13
        lo, hi = 10 ** 9, -1
        for x in range(xa, xb):
            for y in range(fh):
                if a(cx + x, cy + y): lo = min(lo, y); hi = max(hi, y)
        perfil.append([0, 0] if hi < 0 else [round((lo - fh / 2) / fh, 3), round((hi - fh / 2) / fh, 3)])
    return dict(tips=tips, tob=tob, box=box, perfil=perfil, alto=alto)

def anclas_previas():
    """Las anclas que ya estan escritas, para armar solo algunas vistas sin perder las otras."""
    import re
    src = open(os.path.join(RAIZ, 'src', 'data', 'anclas_horno.js')).read()
    out = {}
    for vista in ('base', 'ras', 'cobra', 'fino'):
        m = re.search(r'\n  %s: *\{ tips: (\[.*?\]), tob: (\[.*?\]), box: (\[.*?\]), perfil: (\[.*?\]), alto: ([0-9.]+) \},' % vista, src, re.S)
        if m:
            j = lambda t: json.loads(re.sub(r',\s*\]', ']', t))
            out[vista] = dict(tips=j(m.group(1)), tob=j(m.group(2)), box=j(m.group(3)), perfil=j(m.group(4)), alto=float(m.group(5)))
    return out

def escribir_anclas(B, R, C=None, Fi=None):
    js = lambda v: json.dumps(v, separators=(',', ':'))
    tabla = lambda t: '[\n' + ''.join('  ' + js(f) + ',\n' for f in t) + ']'
    linea = lambda M: '{ tips: %s, tob: %s, box: %s, perfil: %s, alto: %s }' % (tabla(M['tips']), tabla(M['tob']), tabla(M['box']), js(M['perfil']), M['alto'])
    open(os.path.join(RAIZ, 'src', 'data', 'anclas_horno.js'), 'w').write("""// ANCLAS DE LAS HOJAS DE AVIONES — GENERADO, NO EDITAR A MANO.
// Para retocar un valor a mano NO se toca este archivo: se pone el ajuste en src/data/anclas.js,
// que es el que el juego importa y el unico que sobrevive a la proxima horneada.
// Lo escribe tools/blender/armar_juego.py (EL HORNO DE BLENDER, desde el 3/10/2026) midiendo las
// hojas del A-4 (`sky`): la tabla es UNA para todo el roster. Las del horno de three.js quedaron en
// anclas_three.js, para comparar con `?horno=three`.
//
//   tips[fila][columna] = [ix, iy, dx, dy]   las dos puntas de ala, en fraccion del frame y desde
//                                            su centro. SALEN DE LA GEOMETRIA: el vertice de |x|
//                                            maximo del modelo de Blender, proyectado con la camara.
//   perfil[13]          = [arriba, abajo]    la silueta opaca de la pose nivelada en 13 franjas a
//                                            lo ancho: el tope real de los parches.
//   tob[fila][columna]  = [x, y] | null      el centroide del naranja del escape: donde nace la
//                                            llama del turbo. `null` = en esta pose no se ve.
//   box[fila][columna]  = [arriba, abajo]    hasta donde llega el avion en vertical en esa pose.
//   alto                                     cuanto ocupa el avion en vertical en el frame nivelado.
export const HORNO = {
  base: %s,
  ras:  %s,%s
};
""" % (linea(B), linea(R), (('\n  cobra: %s,' % linea(C)) if C else '') + (('\n  fino: %s,' % linea(Fi)) if Fi else '')))

# LAS ANCLAS PROPIAS (16/10): la tabla de arriba es UNA para todo el roster porque los cazas tienen el
# mismo tamaño en el cuadro. El HERCULES BOMBARDERO no: el ala alta y el doble de envergadura ponen las
# puntas en otro lado, y no tiene tobera. Sus anclas se miden en su hoja y van a anclas_aviones.js.
ANCLAS_PROPIAS = ('herc', 'learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'pucara', 'mb339', 'neptune') + ('chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109', 't34c', 'skyvan')

def escribir_propias(propias):
    ruta = os.path.join(RAIZ, 'src', 'data', 'anclas_aviones.js')
    previas = {}
    if os.path.exists(ruta):
        txt = open(ruta).read()
        previas = json.loads(txt[txt.index('= ') + 2:txt.rindex(';')])
    for k, v in propias.items(): previas.setdefault(k, {}).update(v)
    open(ruta, 'w').write("""// LAS ANCLAS DE LOS AVIONES QUE NO SON DEL TAMAÑO DEL A-4 — GENERADO, NO EDITAR A MANO.
// Lo escribe tools/blender/armar_juego.py (ANCLAS_PROPIAS) midiendo la hoja de cada uno, con el mismo
// formato que anclas_horno.js. render/plane.js las usa en lugar de las del A-4 para ese avion.
export const ANCLAS_AVION = """ + json.dumps(previas, separators=(',', ':')) + ';\n')
    print('ANCLAS PROPIAS -> src/data/anclas_aviones.js', sorted(propias))

# LOS AVIONES CON HOJA 9 (9/12): los que se hornearon con `--vista rasvert` (tools/blender/hornear_todo.py CON_HOJA9). Las
# pinturas (skin_*) y las variantes cuelgan de su celula: sus anclas son las de ella
con_hoja9 = lambda clave: not clave.startswith(('skin_', 'var_')) and os.path.isdir(os.path.join(OUT, clave, 'rasvert'))

def escribir_ras(nuevas):
    ruta = os.path.join(RAIZ, 'src', 'data', 'anclas_ras.js')
    txt = open(ruta).read() if os.path.exists(ruta) else None
    previas = json.loads(txt[txt.index('= ', txt.index('export')) + 2:txt.rindex(';')]) if txt else {}
    for k, v in nuevas.items(): previas.setdefault(k, {}).update(v)
    open(ruta, 'w').write("""// LAS ANCLAS DEL PODER RASANTE DE CADA AVION CON HOJA 9 — GENERADO por tools/blender/armar_juego.py, NO EDITAR.
// ANCLAS_RAS[clave] = { ras, ras9 }:
//   ras   la hoja 3 (y la 7) horneada con la compensacion de cabeceo PROPIA del avion (modelos `ras_pitch`): el mismo
//         formato que `ras` en anclas_horno.js, medido sobre la hoja de ese avion
//   ras9  la hoja 9 (las piruetas verticales del poder): tips[fila][columna] = [ix, iy, dx, dy], las puntas de ala;
//         tob[fila][columna] = [x, y] | null, el centroide del naranja del escape; box[fila][columna] = [arriba, abajo].
//         Pose k = fila * 6 + columna = cabeceo k * 10°. En fraccion del cuadro y desde su centro.
// Un avion con entrada aca carga sheet9.png (data/planes.js); sin entrada, vuela con lo de siempre.
export const ANCLAS_RAS = """ + json.dumps(previas, separators=(',', ':')) + ';\n')
    print('ANCLAS DEL PODER -> src/data/anclas_ras.js', sorted(nuevas))

if __name__ == '__main__':
    archivar_three()
    medidas = anclas_previas()
    propias, ras_propias = {}, {}
    for clave, (carpeta, base) in DESTINO.items():
        dest = os.path.join(PLANES, carpeta)
        for vista, (filas, fw, suf, sim) in VISTAS.items():
            if SOLO_BASE(clave) and vista != 'base': continue
            cols = COLS_DE.get(vista, 9)
            if vista in COLS_DE and not os.path.isdir(os.path.join(OUT, clave, vista)): continue   # no se horneo
            fw = VISTAS[vista][1] * PX.get(clave, 1)     # (el Hercules: hojas al doble, hornear_todo.py PX)
            h = hoja(os.path.join(OUT, clave, vista), filas, fw, sim, cols)
            con_contorno(h, filas, fw).save(os.path.join(dest, '%s%s.png' % (base, suf)))
            if (clave in CELULAS or clave in CAPAS_SOLO or clave in CAPAS_ESTANDAR) and vista in ('base', 'fino') and os.path.isdir(os.path.join(OUT, clave, 'capas', 'tren_' + vista)):
                # EL TREN DE ATERRIZAJE (9/10): la capa que el juego dibuja debajo del avion al despegar
                # y al aterrizar (render/plane.js drawTren)
                t = hoja(os.path.join(OUT, clave, 'capas', 'tren_' + vista), filas, fw, sim, cols)
                con_contorno(t, filas, fw).save(os.path.join(dest, 'tren%s.png' % suf))
            if clave in CELULAS or clave in CAPAS_SOLO or clave in CAPAS_ESTANDAR:
                for capa in CAPAS_SOLO[clave] if clave in CAPAS_SOLO else CAPAS + CAPAS_EXTRA.get(clave, ()):
                    cdir = os.path.join(OUT, clave, 'capas', '%s_%s' % (capa, vista))
                    if vista in COLS_DE and not os.path.isdir(cdir): continue
                    c = hoja(cdir, filas, fw, sim and capa not in ASIMETRICAS, cols)
                    con_contorno(c, filas, fw).save(os.path.join(dest, 'carga_%s%s.png' % (capa, suf)))
            if clave in ANCLAS_PROPIAS and vista in ('base', 'ras', 'cobra', 'fino'):
                tj = json.load(open(os.path.join(OUT, clave, vista, 'tips.json')))
                propias.setdefault(clave, {})[vista] = anclas(h, fw, filas, tj['tips'], cols, nivel=2 if vista == 'fino' else 1)
                if tj.get('rot'):                   # los rotores que gira el juego (helicopteros, 18/11)
                    propias[clave][vista].update(rot=tj['rot'], rotn=tj['rotn'])
            if vista in ('ras', 'rasvert') and con_hoja9(clave):
                # (9/12) LA HOJA 9 Y SU HOJA 3: un avion con la hoja 9 (las piruetas verticales del poder RASANTE) hornea su
                # hoja 3 con SU compensacion de cabeceo (modelos `ras_pitch`, la trompa a nivel), asi que sus anclas del
                # poder van a data/anclas_ras.js, por clave — la tabla del roster (anclas_horno.js) conserva la fila `ras`
                # medida con la compensacion de siempre (anclas_previas), y la llama y las estelas de los demas no se corren.
                # De la hoja 9, solo la boca de la tobera (y la caja y las puntas), pose por pose: la llama de la cobra
                tj = json.load(open(os.path.join(OUT, clave, vista, 'tips.json')))['tips']
                if vista == 'ras':
                    ras_propias.setdefault(clave, {})['ras'] = anclas(h, fw, filas, tj, cols, nivel=1)
                else:
                    M9 = anclas(h, fw, filas, tj, cols, nivel=0)
                    ras_propias.setdefault(clave, {})['ras9'] = {'tips': M9['tips'], 'tob': M9['tob'], 'box': M9['box']}
            if clave == 'sky' and vista in ('base', 'cobra', 'fino'):
                tips = json.load(open(os.path.join(OUT, clave, vista, 'tips.json')))['tips']
                medidas[vista] = anclas(h, fw, filas, tips, cols, nivel=2 if vista == 'fino' else 1)
        print('OK', clave)
    if propias: escribir_propias(propias)
    if ras_propias: escribir_ras(ras_propias)
    if 'sky' not in DESTINO: sys.exit(0)            # no se re-midio nada: las anclas quedan como estan
    if not any(v in VISTAS for v in ('base', 'ras', 'cobra', 'fino')): sys.exit(0)   # (solo la tonelv: idem)
    escribir_anclas(medidas['base'], medidas['ras'], medidas.get('cobra'), medidas.get('fino'))
    print('ANCLAS -> src/data/anclas_horno.js  (base alto %s · ras alto %s)' % (medidas['base']['alto'], medidas['ras']['alto']))

# HORNEA TODOS LOS AVIONES con Blender (fase 1 del horno de Blender, 3/10/2026): las tres hojas de
# cada clave de tools/blender/modelos.py (FICHAS) y las doce capas de carga de cada CELULA.
#
#   python3 tools/blender/hornear_todo.py [clave ...]        (sin claves: todas)
#
# Deja los cuadros en tools/blender/out/aviones/<clave>/<vista>/ y las capas en
# .../<clave>/capas/<capa>_<vista>/. Despues, tools/blender/armar_juego.py los arma para el juego.
# Corre varios Blender a la vez (cada horneada es un proceso aparte, `--background`).
import os, subprocess, sys, time
from concurrent.futures import ThreadPoolExecutor

AQUI = os.path.dirname(os.path.abspath(__file__))
BLENDER = '/Applications/Blender.app/Contents/MacOS/Blender'
VISTAS = ('base', 'empinada', 'ras', 'cobra', 'fino', 'tonelv', 'rastonel', 'tonelp')   # + el TONEL DEL PASILLO (28/11, hoja 8)   # + la FINA (14/10): 13 alabeos x 5 cabeceos
# + EL TONEL EN VERTICAL (21/11, hoja 6): trompa al cielo, la vuelta entera sobre su eje cada 15°
# `VISTAS=cobra python3 hornear_todo.py`: hornea SOLO esas vistas (la cobra se sumo el 4/10 y no hacia
# falta rehornear las otras tres para estrenarla)
if os.environ.get('VISTAS'): VISTAS = tuple(os.environ['VISTAS'].split(','))
# (9/12) LA HOJA 9 —las piruetas verticales del poder RASANTE, `--vista rasvert`— la llevan los que hacen piruetas con el
# poder (data/planes.js sin `sinPiruetas` y data/perfiles.js no 'pesado'): CON_HOJA9, con sus pinturas. Los demas no la
# hornean. Con ella, la ficha lleva su `ras_pitch` (la trompa a nivel en la hoja 3: modelos.py)
CON_HOJA9 = ('sky', 'a4q', 'a4c', 'dagger', 'mirage', 'supere', 'pampa', 'pucara', 'mb339',
             'learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander')
if not os.environ.get('VISTAS'): VISTAS = VISTAS + ('rasvert', 'esquive')
# (15/12) LA HOJA 10 —la corrida de esquive del poder, `--vista esquive`— la llevan los mismos que la hoja 9
CAPAS = ('tanques_ala', 'bombas_ala', 'tanque_centro', 'bomba_centro', 'bomba_ala_der')   # + una bomba en un ala sola (28/11)
CELULAS = ('sky', 'a4q', 'a4c', 'dagger', 'supere', 'pampa', 'mirage')   # las que llevan capas de carga (+ el A-4C, 6/12)
# LAS CAPAS PROPIAS DE UNA CELULA (12/10): el ala media de la «configuracion India», solo el Dagger
CAPAS_EXTRA = {'dagger': ('bombas_ext',), 'supere': ('exocet', 'tanque_babor'),   # + el Exocet (14/10)
               'a4c': ('ter3', 'ter2', 'ter1')}   # + las 3 bombas de la panza del A-4C (6/12): 3, 2 y 1 colgadas
# EL HERCULES BOMBARDERO (16/10) no tiene los pilones de los cazas: sus dos cargas son SUYAS (los racks del
# fuselaje, 12 bombas de 250 kg o 6 de 500) y no lleva variantes ni sonda
CAPAS_SOLO = {'herc': ('herc_250', 'herc_500')}
CELULAS = CELULAS + ('herc',)
# LOS DE LAS MISIONES SECUNDARIAS (16/10, tools/blender/modelos_aviones.py): el Pucara y el MB-339 cuelgan las
# cuatro capas de siempre; los del Fenix y el Neptune no cuelgan nada (solo el tren)
for _k in ('learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'neptune'): CAPAS_SOLO[_k] = ()
CELULAS = CELULAS + ('pucara', 'mb339') + ('learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'neptune')
# …y se hornea al DOBLE de resolucion (el juego lo dibuja al doble que un caza: data/planes.js `escala`/`px`)
# LOS QUE FALTABAN DE LAS ISLAS (18/11): los siete helicopteros, el T-34C y el Skyvan — no cuelgan nada
NUEVOS_1811 = ('chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109', 't34c', 'skyvan')
for _k in NUEVOS_1811: CAPAS_SOLO[_k] = ()
CELULAS = CELULAS + NUEVOS_1811
PX = {'herc': 2, 'neptune': 2, 'guarani': 2, 'chinook_faa': 2, 'chinook_ej': 2, 'skyvan': 2}
PX_VISTA = {'base': 84, 'empinada': 84, 'fino': 84, 'ras': 168, 'cobra': 126, 'tonelv': 126, 'rastonel': 168, 'tonelp': 84, 'rasvert': 504, 'esquive': 336}
capas_de = lambda k: CAPAS_SOLO[k] if k in CAPAS_SOLO else CAPAS + CAPAS_EXTRA.get(k, ())
TODAS = CELULAS + ('skin_tero', 'skin_puma', 'skin_gitano', 'skin_pichon', 'skin_vasco')

# LA SONDA DE UN LADO (autor, 8/10: "el avion tiene DOS varas en la trompa y deberia tener UNA SOLA").
# El A-4 lleva la sonda de reabastecimiento a la DERECHA de la trompa, y las vistas que se simetrizan
# (armar_juego.py) la copiaban al otro lado. Esas claves se hornean ademas SIN sonda: se simetriza la
# version sin sonda y despues se le pega la sonda de la de verdad.
SONDA_LATERAL = lambda k: k in ('sky', 'a4q', 'a4c') or k.startswith(('skin_', 'var_sky_', 'var_a4q_', 'var_a4c_'))
VISTAS_SIM = ('base', 'empinada', 'cobra', 'fino')
SIN = 'sinsonda'

# `SOLO_CAPAS=bomba_centro,bombas_ala`: hornea SOLO esas capas de carga, sin el avion (28/11: la bomba nueva se rehornea
# en todas las vistas sin repetir los aviones, que no cambiaron)
SOLO_CAPAS = tuple(os.environ['SOLO_CAPAS'].split(',')) if os.environ.get('SOLO_CAPAS') else None
# `SIN_CAPAS=1` (13/12): solo los aviones —sin capas de carga ni tren—, para rehornear algo que las capas no tienen (las
# rayas del vidrio: en modo CAPA el avion es solo oclusor)
SIN_CAPAS = bool(os.environ.get('SIN_CAPAS'))
def trabajos(claves):
    for k in claves:
        for v in VISTAS:
            if SOLO_CAPAS:
                if k in CELULAS:
                    for c in capas_de(k):
                        if c in SOLO_CAPAS: yield [k, v, c]
                continue
            if k.startswith('var_') and v != 'base': continue      # las variantes: solo la base
            if v in ('rasvert', 'esquive') and k not in CON_HOJA9 and not k.startswith('skin_'): continue
            yield [k, v, None]
            if SONDA_LATERAL(k) and v in VISTAS_SIM: yield [k, v, SIN]
            if SIN_CAPAS: continue
            if k in CELULAS:
                for c in capas_de(k): yield [k, v, c]
                if v in ('base', 'fino'): yield [k, v, 'tren']     # EL TREN (9/10): la vista base (y la fina)

def hornear(t):
    k, v, c = t
    out = ('out/aviones/%s/%s' % (k, v) if not c else 'out/aviones/%s/%s_%s' % (k, v, SIN) if c == SIN
           else 'out/aviones/%s/capas/%s_%s' % (k, c, v))
    args = [BLENDER, '--background', '--factory-startup', '--python', 'hornear.py', '--', '--modelo', k, '--vista', v, '--out', out]
    if k in PX: args += ['--px', str(PX_VISTA[v] * PX[k])]
    if c == SIN: args += ['--sin-sonda']
    elif c: args += ['--capa', c]
    r = subprocess.run(args, cwd=AQUI, capture_output=True, text=True)
    ok = 'HORNEADO' in r.stdout
    return (out, ok, [l for l in (r.stdout + r.stderr).splitlines() if 'Error' in l or 'Traceback' in l][:3])

if __name__ == '__main__':
    claves = [a for a in sys.argv[1:]] or list(TODAS)
    t0 = time.time(); lista = list(trabajos(claves)); fallas = 0
    with ThreadPoolExecutor(max_workers=4) as ex:
        for out, ok, err in ex.map(hornear, lista):
            if not ok: fallas += 1; print('FALLA', out, err)
    print('%d horneadas, %d fallas, %.0f s' % (len(lista), fallas, time.time() - t0))
    sys.exit(1 if fallas else 0)

# Instala los retratos pixel (assets/source/retratos/pixel/) en assets/portraits/ (6/12/2026, el autor:
# "guardá las imágenes en el juego para poder aplicarlas hoy"). Cada nombre que usa el juego toma la cara
# nueva más cercana de las seis por serie (base, sonrisa, preocupado, enojado, sorpresa, triste).
# Las viejas se copian antes a assets/source/retratos/viejos_2026-12-06/ ("dejalas apartadas para pruebas");
# volver atrás = copiar esa carpeta encima de assets/portraits/.
# Quedan viejas (no hay serie nueva para eso): pichon_cab_*, pichon_masc_*.
# Uso: python tools/retratos_pixel_instalar.py [--seco]
import os, shutil, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SRC = os.path.join(R, 'assets/source/retratos/pixel')
DST = os.path.join(R, 'assets/portraits')
VIEJ = os.path.join(R, 'assets/source/retratos/viejos_2026-12-06')

GESTO = {  # nombre de expresión del juego -> gesto de la serie
 'base': 'neutro escucha hablando explicando pensativo entendido saludo llamando senala concentrado decidido '
         'en_serio de_reojo duda confundido corregido mate',
 'sonrisa': 'sonrisa risa carcajada euforia orgullo aprueba pulgar alivio ternura guino sobrador aguanta_risa '
            'entendiste lengua llanto_alivio',
 'preocupado': 'preocupado miedo panico incomodo nervioso risa_nerviosa frio cansado agotado yikes dolor '
               'impaciente timido verguenza hambre bostezo',
 'enojado': 'ceno furia grito mandibula asco niega enojo desconfiado',
 'sorpresa': 'sorpresa sobresalto shock ojos_blanco alerta',
 'triste': 'roto llanto llanto_fuerte aguanta_llanto sonrisa_triste resignado puchero mirada_perdida',
}
G = {e: g for g, es in GESTO.items() for e in es.split()}

def fuente(pj, serie, g):
    """Archivo de la serie nueva (preferir el _aj ajustado)."""
    if serie == 'radio':
        d, pre = 'radio', pj + '_radio'
    elif serie == 'casco':
        d, pre = 'casco', pj + '_casco'
    else:
        if g == 'base': return os.path.join(SRC, 'bases', pj + '_base.png')
        d, pre = 'gestos_edit', pj
    for suf in ('_aj', ''):
        f = os.path.join(SRC, d, '%s_%s%s.png' % (pre, g, suf))
        if os.path.exists(f): return f
    raise SystemExit('falta ' + f)

# (6/12, tarde) Series a medida de las frases del tutorial y la cabina del Hercules: nombre del juego -> archivo.
#  radio2/: Turco con HANDY en la mano (sin el tubo de telefono enganchado al auricular) y caras nuevas de Pichon.
#  chancha_cab/: la Chancha con auriculares en la cabina del Hercules (interior verde, sin vidrio).
R2 = lambda f: os.path.join(SRC, 'radio2', f + '.png')
CC = lambda g: os.path.join(SRC, 'chancha_cab', 'chancha_cab_%s.png' % g)
R1 = lambda g: fuente('pichon', 'radio', g)
R3 = lambda f: os.path.join(SRC, 'radio3', f + '.png')
R4 = lambda g: os.path.join(SRC, 'radio4', 'pichon_radio_%s.png' % g)
POR_NOMBRE = {
  'turco_radio_neutro': R2('turco_radio_base'), 'turco_radio_impaciente': R2('turco_radio_ceno'),
  **{'turco_radio_' + g: R2('turco_radio_' + g) for g in 'sonrisa risa aprueba escucha desconfiado ceno grito preocupado'.split()},
  **{'pichon_radio_' + g: R2('pichon_radio_' + g) for g in 'explicando risa alerta pensativo orgullo corregido'.split()},
  'pichon_radio_neutro': R1('base'), 'pichon_radio_sonrisa': R1('sonrisa'), 'pichon_radio_alivio': R1('sonrisa'),
  'pichon_radio_preocupado': R1('preocupado'), 'pichon_radio_nervioso': R1('preocupado'), 'pichon_radio_sorpresa': R1('sorpresa'),
  'pichon_radio_enojo': R1('enojado'), 'pichon_radio_confundido': R2('pichon_radio_pensativo'), 'pichon_radio_duda': R2('pichon_radio_pensativo'),
  'chancha_auriculares': CC('base'),
  # (6/12, noche) CARICATURA (el autor: "parece que se llevan mal… la idea es una dinamica graciosa"; "Pichon es un pibe
  #  vergonzoso, no creido, y curioso; Turco es enojon gracioso, no enojon realmente"). radio3/: gestos exagerados;
  #  radio4/: Pichon rehecho desde su base con SUS ojos (iris oscuro), porque las otras le cambiaban los ojos.
  'turco_radio_ceno': R3('turco_radio_refunfuna'), 'turco_radio_desconfiado': R3('turco_radio_ceja'),
  'turco_radio_grito': R3('turco_radio_grito_comico'),
  'pichon_radio_explicando': R3('pichon_radio_explicando'), 'pichon_radio_orgullo': R4('entusiasmado'),
  'pichon_radio_alerta': R4('alerta'), 'pichon_radio_duda': R4('pensativo'), 'pichon_radio_confundido': R4('pensativo'),
  **{'pichon_radio_' + g: R4(g) for g in 'nervioso preocupado sorpresa pensativo corregido'.split()},
  **{'chancha_cab_' + e: CC(g) for e, g in {'escucha': 'base', 'radio': 'base', 'sonrisa': 'sonrisa', 'risa': 'sonrisa', 'alivio': 'sonrisa',
     'preocupado': 'preocupado', 'agotado': 'preocupado', 'incomodo': 'preocupado', 'concentrado': 'concentrado', 'decidido': 'concentrado',
     'furia': 'concentrado', 'roto': 'roto', 'miedo': 'roto', 'panico': 'roto', 'grito': 'roto'}.items()},
}

CARICATURA = {'turco_radio_' + g for g in 'ceja orgullo carcajada ojos_cielo sonrisa_escondida resoplido refunfuna grito_comico'.split()} \
           | {'pichon_radio_' + g for g in 'ruborizado verguenza timido pregunta oops curioso entusiasmado'.split()}
plan = []
for f in sorted(os.listdir(DST)):
    if not f.endswith('.png'): continue
    n = f[:-4]; pj, _, resto = n.partition('_')
    if pj not in ('tero', 'pichon', 'turco', 'chancha'): continue
    if resto.startswith(('masc_', 'casco_')) or (pj == 'pichon' and resto.startswith('cab_')): continue
    if n in POR_NOMBRE: src = POR_NOMBRE[n]
    elif n in CARICATURA: continue   # nuevos de la caricatura: se copian abajo (no tienen vieja que apartar)
    elif n == 'tero_casco': src = fuente('tero', 'casco', 'base')
    elif n == 'pichon_auriculares': src = fuente('pichon', 'radio', 'base')
    elif resto.startswith('radio_'): src = fuente(pj, 'radio', G[resto[6:]])
    elif resto.startswith('hang_'): src = fuente(pj, 'plano', G[resto[5:]])
    else: src = fuente(pj, 'plano', G[resto])
    if resto.endswith('mate') and pj == 'turco': src = os.path.join(SRC, 'bases', 'turco_base.png')  # con mate
    plan.append((n, src))

# Tero en vuelo (6/12, el autor: "usemos a Tero cuando es piloto siempre que se use como piloto"): el cuadro de la
# cara del tablero (data/gestos.js) pide tero_casco_<gesto>; estos archivos son nuevos (no hay vieja que apartar).
CASCO_GESTOS = {'neutro': 'base', 'sonrisa': 'sonrisa', 'preocupado': 'preocupado', 'ceno': 'enojado', 'roto': 'triste',
                'sorpresa': 'sorpresa'}
nuevos = [('tero_casco_' + e, fuente('tero', 'casco', g)) for e, g in CASCO_GESTOS.items()]
# Los dos de CABINA GRANDE (6/12): el Viejo y el de la Fabrica, sorteados por corrida en data/pilotos_avion.js.
CAB_G = {'neutro': 'base', 'sonrisa': 'sonrisa', 'preocupado': 'preocupado', 'ceno': 'concentrado', 'roto': 'roto'}
nuevos += [('piloto_%s_cab_%s' % (n, e), os.path.join(SRC, 'cab_grande', '%s_cab_%s.png' % (n, g)))
           for n in ('viejo', 'fabrica') for e, g in CAB_G.items()]
# Los dos de CABINA DE CAZA (6/12, mas tarde): el Flaco y el Tano, al pozo de data/pilotos_generales.js.
nuevos += [('piloto_%s_cab_%s' % (n, e), os.path.join(SRC, 'cab_caza', '%s_cab_%s.png' % (n, g)))
           for n in ('flaco', 'tano', 'cordobes', 'chaqueno', 'gallego') for e, g in CAB_G.items()]   # (+ los 3 de los Skyhawk)
# (23/12) la neutra seria del Cordobes: su base sonreia volando tranquilo
nuevos += [('piloto_cordobes_cab_calmo', os.path.join(SRC, 'cab_caza', 'cordobes_cab_neutro.png'))]
# (23/12) LA TANDA DE LA VARIEDAD (pilotos4/): nueve pilotos con los ocho gestos
P4 = 'oficial mascara gorro nocturno abuelo pibe mendocino entrerriano polaco'.split()
P4_OTRO = {k: k[1].replace('neutro', 'base') + '_b' for k in [('oficial', 'ceno'), ('mascara', 'sonrisa'), ('gorro', 'ceno'), ('polaco', 'pirueta'),
  ('nocturno', 'pirueta'), ('nocturno', 'mareado'), ('nocturno', 'roto'), ('mendocino', 'neutro'), ('mendocino', 'pirueta'),
  ('mendocino', 'mareado'), ('mendocino', 'roto')]}   # (los corregidos a mano: fondo, bandera y antiparras)
nuevos += [('piloto_%s_cab_%s' % (n, g), os.path.join(SRC, 'pilotos4', '%s_cab_%s.png' % (n, P4_OTRO.get((n, g), 'base' if g == 'neutro' else g))))
           for n in P4 for g in 'neutro sonrisa preocupado ceno roto pirueta euforia mareado'.split()]
# Caricatura (6/12, noche): caras NUEVAS del tutorial y gestos de pirueta de Tero (render/hud.js gestoDeseado).
nuevos += [('turco_radio_' + g, R3('turco_radio_' + g)) for g in
           'ceja orgullo carcajada ojos_cielo sonrisa_escondida resoplido refunfuna grito_comico'.split()]
nuevos += [('pichon_radio_' + g, R3('pichon_radio_' + g)) for g in 'ruborizado verguenza timido pregunta oops'.split()]
nuevos += [('pichon_radio_' + g, R4(g)) for g in 'curioso entusiasmado'.split()]
nuevos += [('tero_casco_' + g, os.path.join(SRC, 'casco', 'tero_casco_%s.png' % g)) for g in 'pirueta euforia mareado'.split()]
# (13/12) ISAAC y URETA, los dos jugables del A-4C en EL INVINCIBLE: casco y cabina, con todos los gestos (cab_r5/)
nuevos += [('%s_casco_%s' % (n, g), os.path.join(SRC, 'cab_r5', '%s_casco_%s.png' % (n, 'base' if g == 'neutro' else g)))
           for n in ('isaac', 'ureta') for g in 'neutro sonrisa preocupado ceno roto pirueta euforia mareado'.split()]
# (14/12) FRANCISCO y COLLAVINO, los dos del Super Etendard en EL INVINCIBLE: igual que ISAAC y URETA (cab_se/). Salen
# de 256: se bajan a 108 mas abajo
nuevos += [('%s_casco_%s' % (n, g), os.path.join(SRC, 'cab_se', '%s_casco_%s.png' % (n, 'base' if g == 'neutro' else g)))
           for n in ('francisco', 'collavino') for g in 'neutro sonrisa preocupado ceno roto pirueta euforia mareado'.split()]
for n, src in plan + nuevos: print('%-26s <- %s' % (n, os.path.relpath(src, SRC)))
print(len(plan), 'retratos')
if '--seco' in sys.argv: sys.exit()
os.makedirs(VIEJ, exist_ok=True)
for n, src in plan:
    v = os.path.join(VIEJ, n + '.png')
    if not os.path.exists(v): shutil.copy2(os.path.join(DST, n + '.png'), v)  # nunca pisar el respaldo
    shutil.copy2(src, os.path.join(DST, n + '.png'))
for n, src in nuevos: shutil.copy2(src, os.path.join(DST, n + '.png'))
# (13/12, el autor: "los indicadores estan dados vuelta… recortemoslas y listo"): a ISAAC y URETA se les saca la franja
# de los relojes de abajo y se agrandan de nuevo a 108 (el centro de 96x96, al vecino mas cercano)
from PIL import Image
for n, src in nuevos:
    # (y el mismo dia, a los tres de los Skyhawk, que salen de la misma base: "si, recortalos")
    if n.startswith(('isaac_casco_', 'ureta_casco_', 'piloto_cordobes_cab_', 'piloto_chaqueno_cab_', 'piloto_gallego_cab_',
                     'piloto_mendocino_cab_', 'piloto_entrerriano_cab_', 'piloto_polaco_cab_')):
        Image.open(src).crop((6, 0, 102, 96)).resize((108, 108), Image.NEAREST).save(os.path.join(DST, n + '.png'))
    elif n.startswith(('francisco_casco_', 'collavino_casco_')):
        Image.open(src).convert('RGB').resize((108, 108), Image.NEAREST).save(os.path.join(DST, n + '.png'))
print('respaldo en', os.path.relpath(VIEJ, R))

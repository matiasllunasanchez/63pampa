#!/usr/bin/env python3
"""Genera dist-web/index.html AUTOCONTENIDO (todo inline) desde src/ + assets/.

Se usa para publicar el Artifact web (demo/playtest): re-embebe CSS, JS y todos los
assets como data URI, produciendo un único archivo sin dependencias externas —
necesario porque el CSP del Artifact bloquea pedidos a archivos externos.

El desarrollo (y Electron) usan src/ con archivos sueltos; esto es solo el build web.

Uso:
    python3 tools/build_web.py        # escribe dist-web/index.html
"""
import base64, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
ASSETS = ROOT / 'assets'
OUT = ROOT / 'dist-web' / 'index.html'

# AVIONES: cada uno vive en assets/planes/<slug>/ con sus archivos siempre igual nombrados
# (preview.webp|png, sheet.png, y cockpit.png el que lo tenga). Antes estaban todos sueltos en
# assets/img/ con el nombre embebido en el archivo, y agregar un avion tocaba tres listas.
# 'pampa' sigue en la lista aunque su entrada este COMENTADA en data/planes.js: los assets
# existen y se hornean igual, y dejarlo aca hace que descomentarlo sea de verdad una sola linea.
PLANE_DIRS = {'sky': 'a4-skyhawk', 'dagger': 'iai-dagger', 'supere': 'super-etendard',
              'a4q': 'a4q', 'pampa': 'pampa-63', 'mirage': 'mirage-5p'}
PLANE_PREVIEW_EXT = {'mirage': 'png'}     # el resto es webp
# LOS QUE NACIERON EN BLENDER (16/10: el Hercules bombardero y los de las misiones secundarias): no tienen
# preview.* — solo la ilustracion del selector y la hoja; la 2 y la 3 se vacian como en los demas
PLANE_DIRS_BLENDER = {'herc': 'hercules-bombardero', 'learjet': 'learjet-35a', 'citation': 'cessna-citation',
                      'merlin': 'swearingen-merlin', 'mu2': 'mitsubishi-mu2', 'aerostar': 'aerostar-601',
                      'commander': 'turbo-commander', 'guarani': 'ia50-guarani', 'pucara': 'ia58-pucara',
                      'mb339': 'mb-339a', 'neptune': 'sp2h-neptune',
                      'chinook_faa': 'ch47c-chinook-faa', 'chinook_ej': 'ch47c-chinook-ejercito', 'uh1h': 'uh-1h', 'bell212': 'bell-212', 'puma_ej': 'sa330-puma-ejercito', 'puma_pna': 'sa330-puma-prefectura', 'a109': 'a109-hirundo', 't34c': 't34c-turbo-mentor', 'skyvan': 'sc7-skyvan'}
# El juego usa mp3 originales; para la web se re-embebe la m4a comprimida de assets/music/web/.
# Las pistas de adrenaline que no entran en el límite de 16 MB se DESCARTAN del build web ('').
WEB_AUDIO = {
    'lobby.mp3': 'lobby.m4a',
    'game.mp3': 'game.m4a',
    'story.mp3': 'story.m4a',
}
WEB_DROP = [
    # EL SOUNDTRACK NO ENTRA EN LA WEB (9/10/2026). Las tres pistas del reproductor pesan ~5 MB
    # cada una y el tope del bundle web es 16 MB: solas se lo comen entero. Es la misma decision
    # que ya se habia tomado con el pool viejo, y la misma prioridad declarada por el autor:
    # Electron primero, la web pierde si hay que elegir (ver docs/PROMPT_ARENA_VUELO_LIBRE.md).
    # En el build web el reproductor queda con TRACK 1 (game) sonando y las otras tres mudas.
    'original/vocales/zona_rasante.m4a',
    'original/vocales/nadie_vuela_solo_short.m4a',
    'original/vocales/misty_malvinas.m4a',
    # ALAMBRE cae con las demas AUNQUE M3 la pida como obligatoria (10/10): en el build web esa
    # mision queda sin musica. Es el precio conocido de esta lista y no cambia la prioridad —
    # Electron primero. Si algun dia la web importa, lo que hay que hacer NO es embeberla (6 MB
    # de 16) sino que audio.js caiga a game.mp3 cuando la pista pedida quedo vacia.
    'original/vocales/alambre.mp3',
    # LAS DE LAS MISIONES (13/10, `music/original`, catorce de 4-6 MB): tampoco entran. En la web la
    # lista de audio.js queda vacia y la mision cae a game.mp3.
    'original/olds/balas_en_bandoneon1.mp3',
    'original/olds/balas_en_bandoneon2.mp3',
    'original/olds/bandoneon_de_acero1.mp3',
    'original/olds/bandoneon_de_acero2.mp3',
    'original/olds/bandoras.mp3',
    'original/instrumental/carnavalitox.mp3',
    'original/instrumental/chamoide.m4a',
    'original/instrumental/fenretardo.mp3',
    'original/instrumental/chaffkarera.m4a',
    'original/instrumental/fiel_de_plata.m4a',
    'original/olds/last_aires1.mp3',
    'original/olds/last_aires2.mp3',
    'original/instrumental/malambomb.m4a',
    'original/vocales/dicen_de_mi.m4a',
    'original/vocales/Pegado%20al%20mar%20inicio.m4a',
    'original/instrumental/tangalfa.m4a',
    'original/instrumental/bandoneon.m4a',
    'original/instrumental/virus_rasante.m4a',
    'original/olds/wardoneon1.mp3',
    'original/olds/wardoneon2.mp3',
]


def uri(path, mime):
    return f'data:{mime};base64,' + base64.b64encode(path.read_bytes()).decode()


def main():
    # Se lee el BUNDLE, no game.js: al modularizar, game.js pasa a ser solo el entry y el codigo
    # real vive en varios modulos. El bundle es lo unico que los tiene a todos.
    # Lo regenera 'prebuild:web' antes de llegar aca. No se minifica, asi que los literales de
    # ruta ('../assets/...') sobreviven intactos y los reemplazos de abajo siguen funcionando.
    bundle = SRC / 'game.bundle.js'
    if not bundle.exists():
        raise SystemExit('ERROR: falta src/game.bundle.js — corre: npm run build:game')
    js = bundle.read_text(encoding='utf-8')
    n = 0

    # Los reemplazos son AGNOSTICOS A COMILLAS: esbuild normaliza '...' a "..." al bundlear,
    # asi que buscar el literal exacto con comilla simple fallaba en silencio.
    def sub_path(js, rel, replacement):
        """Reemplaza un literal de ruta (con cualquier comilla) por otro literal. Devuelve (js, hubo_cambio)."""
        pat = re.compile(r"""(['"])""" + re.escape(rel) + r"""\1""")
        out, k = pat.subn(lambda m: "'" + replacement + "'", js)
        return out, k > 0

    def sub_const(js, name, replacement, why):
        """Vacia una constante de ruta base (SFXB, TBACK). Revienta si ya no existe."""
        # const|var|let: esbuild convierte los const de modulo en var al aplanarlos en el bundle
        pat = re.compile(r"((?:const|var|let)\s+" + name + r"\s*=\s*)(['\"])[^'\"]*\2")
        out, k = pat.subn(lambda m: m.group(1) + "''   // web: " + why, js)
        if not k:
            raise SystemExit(f'ERROR: no encontre la constante {name} en el bundle (2cambio el codigo?)')
        return out

    # AVIONES: preview + hoja de sprites de cada uno, desde su propia carpeta
    for key, d in PLANE_DIRS.items():
        ext = PLANE_PREVIEW_EXT.get(key, 'webp')
        js, ok = sub_path(js, f'../assets/planes/{d}/preview.{ext}',
                          uri(ASSETS / 'planes' / d / f'preview.{ext}', 'image/' + ext)); n += ok
        # LA ILUSTRACION DEL SELECTOR horneada en Blender (4/10): reemplazo de preview.*
        js, ok = sub_path(js, f'../assets/planes/{d}/seleccion.png',
                          uri(ASSETS / 'planes' / d / 'seleccion.png', 'image/png')); n += ok
        js, ok = sub_path(js, f'../assets/planes/{d}/sheet.png',
                          uri(ASSETS / 'planes' / d / 'sheet.png', 'image/png')); n += ok
    for key, d in PLANE_DIRS_BLENDER.items():
        for f in ('seleccion.png', 'sheet.png'):
            js, ok = sub_path(js, f'../assets/planes/{d}/{f}', uri(ASSETS / 'planes' / d / f, 'image/png')); n += ok
        js, _ = sub_path(js, f'../assets/planes/{d}/sheet2.png', '')
        js, _ = sub_path(js, f'../assets/planes/{d}/sheet3.png', '')
    # HOJA 2 (cabeceos empinados de las piruetas): NO entra en la web — son ~120 KB entre las 6 y
    # el render cae solo a las filas normales de la hoja base (ver data/planes.js). Se VACIA la
    # ruta para que `new Image()` no pida un archivo inexistente.
    for key, d in PLANE_DIRS.items():
        js, _ = sub_path(js, f'../assets/planes/{d}/sheet2.png', '')
    # HOJA 3 (el punto de vista del PODER RASANTE): TAMPOCO entra — son ~550 KB entre las 6,
    # porque van a 168 px de frame contra los 84 de la base. En la web el poder se juega igual y
    # el avion se dibuja con la hoja de siempre, que es lo que se venia viendo hasta hoy: el
    # fallback de render/plane.js existe justamente para esto. Se VACIA la ruta igual que la 2.
    for key, d in PLANE_DIRS.items():
        js, _ = sub_path(js, f'../assets/planes/{d}/sheet3.png', '')
    # LA CABINA DE PRIMERA PERSONA (render/cabina.js, 960x540, ~280 KB): TAMPOCO entra. En la web la
    # vista de cabina se juega sin el dibujo del tablero (se ve el mundo y el HUD de siempre).
    for c in ('sky', 'dagger', 'supere'):
        for parte in ('', '_palanca', '_acelerador', '_espejo_izq', '_espejo_der'):
            js, _ = sub_path(js, f'../assets/planes/cabina_{c}{parte}.png', '')
    # CAPAS DE CARGA (tanques y bombas): NO se re-embeben. Su ruta se ARMA en data/planes.js
    # (carpeta de la hoja + nombre de la capa + sufijo), asi que no aparece literal en el bundle y
    # esta pasada no la puede ver. En la web el avion vuela limpio — el fallback de siempre — y el
    # target es Electron, donde las capas son archivos sueltos.
    # CABINA (primera persona): una sola para todo el juego, suelta en assets/planes/.
    #
    # EL NOMBRE SE LEE DEL BUNDLE, no se escribe a mano. Estaba fijo en 'cockpitv2.png' y el dia
    # que el juego paso a 'cockpitv4.png' el build web se cayo entero — con un error que decia
    # "quedaron rutas sin re-embeber" y no de cual se trataba. El archivo lo elige
    # legacy/momentum_render.js; aca solo hay que seguirlo.
    for cab in sorted(set(re.findall(r'\.\./assets/planes/(cockpit[A-Za-z0-9_]*\.png)', js))):
        f = ASSETS / 'planes' / cab
        if not f.is_file():
            raise SystemExit(f'ERROR: el juego pide assets/planes/{cab} y no existe')
        js, ok = sub_path(js, f'../assets/planes/{cab}', uri(f, 'image/png')); n += ok
    # INTERFAZ: emblema de las Malvinas (4a estrella) y hoja de miras (3x3)
    # MUNICION: una sola hoja horneada para bombas y misiles (tools/bake_ammo.html).
    js, ok = sub_path(js, '../assets/ammo/municion.png', uri(ASSETS / 'ammo' / 'municion.png', 'image/png')); n += ok
    # ...y el SIDEWINDER de los Harrier, que tiene su propia hoja (otra grilla: de cola a nariz)
    js, ok = sub_path(js, '../assets/ammo/aim9.png', uri(ASSETS / 'ammo' / 'aim9.png', 'image/png')); n += ok
    js, ok = sub_path(js, '../assets/ammo/chafita.png', uri(ASSETS / 'ammo' / 'chafita.png', 'image/png')); n += ok
    js, ok = sub_path(js, '../assets/ammo/tira.png', uri(ASSETS / 'ammo' / 'tira.png', 'image/png')); n += ok
    js, ok = sub_path(js, '../assets/ammo/bengala.png', uri(ASSETS / 'ammo' / 'bengala.png', 'image/png')); n += ok
    js, ok = sub_path(js, '../assets/hud/cartas.png', uri(ASSETS / 'hud' / 'cartas.png', 'image/png')); n += ok   # los dibujos de las cartas del banco
    js, ok = sub_path(js, '../assets/ui/malvinas.webp', uri(ASSETS / 'ui' / 'malvinas.webp', 'image/webp')); n += ok
    js, ok = sub_path(js, '../assets/ui/miras.webp', uri(ASSETS / 'ui' / 'miras.webp', 'image/webp')); n += ok
    # EL LOGO de la portada y del selector de modo (render/menus.js)
    js, ok = sub_path(js, '../assets/ui/logo_rasante.svg', uri(ASSETS / 'ui' / 'logo_rasante.svg', 'image/svg+xml')); n += ok
    js, ok = sub_path(js, '../assets/ui/escudo_fenix.png', uri(ASSETS / 'ui' / 'escudo_fenix.png', 'image/png')); n += ok   # el escudo del Fenix (render/menus.js)
    js, ok = sub_path(js, '../assets/ui/escudo_faa.png', uri(ASSETS / 'ui' / 'escudo_faa.png', 'image/png')); n += ok
    js, ok = sub_path(js, '../assets/ui/escudo_armada.png', uri(ASSETS / 'ui' / 'escudo_armada.png', 'image/png')); n += ok
    # ILUSTRACIONES de portada y de fin (assets/photos/{ppal,win,lose}/): NO entran en
    # el build web — son ~20 fotos y el Artifact tope 16 MB. Mismo criterio que TBACK. En
    # Electron/Steam si van; aca las pantallas caen al fondo opaco (drawEndBg/drawPpalBg lo
    # contemplan y `load` no pide nada si la ruta quedo vacia).
    # Se BARREN las carpetas en vez de listar nombres: agregar una foto no debe romper el build.
    for sub in ('ppal', 'win', 'lose'):
        d = ASSETS / 'photos' / sub
        if not d.is_dir():
            continue
        for p in sorted(d.iterdir()):
            if p.is_file() and not p.name.startswith('.'):
                js, _ = sub_path(js, f'../assets/photos/{sub}/{p.name}', '')
    # HOJAS DE ENEMIGOS (assets/world/enemies/): SI entran — son ~20 KB entre todas (frames de
    # 48-72 px) y sin ellas los enemigos caen al dibujo a mano. Se barre la carpeta: agregar un
    # enemigo horneado nuevo no debe tocar este script.
    d = ASSETS / 'world' / 'enemies'
    if d.is_dir():
        for p in sorted(d.iterdir()):
            if p.suffix == '.png':
                js, ok = sub_path(js, f'../assets/world/enemies/{p.name}', uri(p, 'image/png')); n += ok
    # NUBES del objetivo (assets/world/elements/fog1.png, ~120 KB): SI entra — es el banco que
    # esconde al buque en la aproximacion de campaña; sin ella caeria al dibujo procedural.
    js, ok = sub_path(js, '../assets/world/elements/fog1.png',
                      uri(ASSETS / 'world' / 'elements' / 'fog1.png', 'image/png')); n += ok
    # SOLDADOS (assets/world/soldats/soldados.png): SI entran, y eso es NUEVO. La lamina generada
    # por IA que estaba antes pesaba ~450 KB y quedaba afuera (estabamos a menos de 200 KB del tope
    # de 16 MB), asi que en la web los soldados caian al dibujo a mano. La hoja horneada de
    # PLAN_HORNEADO B7 pesa 1,8 KB — 250 veces menos, porque un rig low poly a 24 px no tiene que
    # guardar el ruido de una imagen generada. El fallback de render/world.js sigue puesto igual:
    # ahora es de verdad un respaldo y no la unica opcion de una plataforma entera.
    js, ok = sub_path(js, '../assets/world/soldats/soldados.png',
                      uri(ASSETS / 'world' / 'soldats' / 'soldados.png', 'image/png')); n += ok
    js, _ = sub_path(js, '../assets/world/explosions/bomb.png', '')
    js, _ = sub_path(js, '../assets/world/explosions/explosions_front.png', '')
    # PARTES DEL DESPIECE (~54 KB): SI entra. Es lo que hace que un avion se rompa en alas y
    # fuselaje en vez de en cuadrados, y pesa lo mismo que dos hojas de enemigos. Si algun dia el
    # bundle roza los 16 MB, esta es candidata a salir: el fallback por codigo (el rectangulo de
    # siempre, en render/world.js) esta puesto justamente para eso.
    js, ok = sub_path(js, '../assets/world/explosions/partes.png',
                      uri(ASSETS / 'world' / 'explosions' / 'partes.png', 'image/png')); n += ok
    # EL FUEGO Y EL HUMO horneados en Blender (render/fuego.js, 4/10/2026): SI entran — son tres hojas
    # chicas, y sin ellas la web vuelve a los rectangulos naranjas que vinieron a reemplazar
    # LA VEGETACION horneada (render/vegetacion.js): una hoja chica, SI entra
    for hoja in ('matas', 'pasto'):
        js, ok = sub_path(js, f'../assets/world/elements/{hoja}.png',
                          uri(ASSETS / 'world' / 'elements' / f'{hoja}.png', 'image/png')); n += ok
    for hoja in ('fuego', 'humo'):
        js, ok = sub_path(js, f'../assets/world/explosions/{hoja}.png',
                          uri(ASSETS / 'world' / 'explosions' / f'{hoja}.png', 'image/png')); n += ok

    # re-embeber audio: mp3 del juego -> m4a comprimida (o '' para las que no entran en la web)
    for mp3, m4a in WEB_AUDIO.items():
        js, ok = sub_path(js, f'../assets/music/{mp3}', uri(ASSETS / 'music' / 'web' / m4a, 'audio/mp4')); n += ok
    for mp3 in WEB_DROP:
        js, ok = sub_path(js, f'../assets/music/{mp3}', ''); n += ok

    # SFX con samples (assets/sfx/): NO entran en el bundle web — se vacia SFXB y el
    # sistema de sfx del juego se apaga solo (quedan los beeps procedurales de fallback)
    js = sub_const(js, 'SFXB', '', 'sin samples, beeps de fallback')
    # fondos por clima (terrain_back): pesados para el bundle web — se apagan (cielo procedural)
    js = sub_const(js, 'TBACK', '', 'cielo procedural')
    # normal map del agua: solo hace falta si MIRROR_SEA esta activo (hoy: apagado) — no se embebe
    js, _ = sub_path(js, '../assets/world/waternormals.jpg', '')
    # LAMINAS del guion (render/screens.js: '../assets/story/' + cuadro + '.png', aun sin
    # generar): NO entran en el build web — mismo criterio que las fotos de portada, pesarian
    # demasiado. Se rompe la BASE de la ruta con un data: invalido: el onerror del Image las
    # deja ocultas sin pedir archivos a la red. Electron/Steam las carga desde disco normal.
    js, ok = sub_path(js, '../assets/story/', 'data:,story-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base ../assets/story/ en el bundle (cambio screens.js?)')
    # PLACAS y RETRATOS del modo historia (assets/plates/, assets/portraits/): mismo criterio
    # mientras no existan los assets. Cuando se generen, evaluar embeberlos (los retratos son
    # bustos chicos y probablemente entren en el presupuesto de 16 MB).
    # SKINS DE LOS FIELES (data/skins.js): NO entran — son 10 archivos de ~28 KB y el techo del
    # build web son 16 MB. Igual que plates/ y portraits/, la ruta la arma el JS concatenando,
    # asi que en el bundle sobrevive SOLO la base: se reemplaza por un data: muerto. `skinOf()`
    # devuelve null y el que dibuja cae a la hoja generica — en web los cinco Fieles se ven
    # iguales, que es exactamente el fallback para el que se diseño el modulo.
    js, ok = sub_path(js, '../assets/planes/a4-skyhawk/skin_', 'data:,skins-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base de skins en el bundle (cambio data/skins.js?)')
    js, ok = sub_path(js, '../assets/plates/', 'data:,plates-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base ../assets/plates/ en el bundle (cambio screens.js?)')
    js, ok = sub_path(js, '../assets/portraits/', 'data:,portraits-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base ../assets/portraits/ en el bundle (cambio screens.js?)')
    # LA MUSICA EN CAPAS (assets/music/capas/, data/musica_capas.js): stems de ~4 MB cada uno, no entran
    # en el bundle web. Base muerta: en web el fetch falla y el banco SMALL CON MUSICA queda mudo.
    js, ok = sub_path(js, '../assets/music/capas/', 'data:,capas-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base ../assets/music/capas/ en el bundle (cambio data/musica_capas.js?)')
    # ICONOS DEL TABLERO (assets/hud/, tabla en data/iconos.js): la ruta la arma el JS concatenando,
    # igual que retratos y placas, asi que en el bundle sobrevive SOLO la base.
    #
    # HOY NO HAY NINGUNO: la tabla los tiene todos en `png: null` y el HUD dibuja la letra. Se
    # reemplaza la base por un data: muerto para que no quede una ruta viva. CUANDO SE DIBUJEN los
    # iconos —son de 21x21, unos cientos de bytes cada uno— conviene embeberlos de verdad: recorrer
    # assets/hud/*.png y sustituir '../assets/hud/<archivo>' por su data URI, como hacen las hojas
    # de enemigos mas arriba.
    js, ok = sub_path(js, '../assets/hud/', 'data:,hud-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la base ../assets/hud/ en el bundle (cambio render/iconos.js?)')

    # EL VIDEO DEL VIRAJE (PLAN_VUELTA_REAL, assets/vuelta_*.mp4): 13 MB que la web no carga. El
    # juego ya se banca que falte —si el video no arranca, sigue solo a la vuelta—, asi que se
    # apaga como las placas y los retratos.
    js, ok = sub_path(js, '../assets/vuelta_', 'data:,video-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la ruta del video del viraje en el bundle (cambio game.js?)')
    # LAS MALLAS 3D DE LAS ISLAS (assets/mallas/, systems/islas/avion3d.js): ~13 MB que no entran en el
    # techo de 16. Las islas son una prueba de autor (PRUEBAS) y el target es Electron; en la web el mapa
    # se ve pero el avion no se dibuja. Se apagan como el video del viraje.
    js, ok = sub_path(js, '../assets/mallas/', 'data:,mallas-web-off/')
    if not ok:
        raise SystemExit('ERROR: no encontre la ruta de las mallas de las islas en el bundle (cambio systems/islas/avion3d.js?)')
    if '../assets/' in js:
        raise SystemExit('ERROR: quedaron rutas ../assets/ sin re-embeber en game.js')

    css = (SRC / 'styles.css').read_text(encoding='utf-8')
    # TIPOGRAFIAS. En src/ estan declaradas TODAS las candidatas de assets/fonts/ (el banco de
    # pruebas del menu las compara en pantalla), pero al build web solo van las que el juego usa
    # de verdad: cada .ttf suma ~1.3x su peso en base64 y el Artifact tope 16 MB. Mismo criterio
    # que TBACK y las fotos de portada.
    # Las descartadas se BORRAN del CSS: si quedara el @font-face sin embeber, la pagina pediria
    # un archivo que no existe. El juego no se rompe — uiFont() cae al monospace cuando la familia
    # no cargo (ver render/ctx.js), asi que en la web el banco de pruebas simplemente no se ve.
    WEB_FONTS = {'Kirana', 'OtflagSans', 'EmbolismSpark', 'GlimpRThin'}
    def keep_face(m):
        fam = re.search(r"font-family:\s*'([^']+)'", m.group(0))
        return m.group(0) if fam and fam.group(1) in WEB_FONTS else ''
    css = re.sub(r"@font-face\s*\{[^}]*\}\s*", keep_face, css)

    MIME = {'.ttf': 'font/ttf', '.otf': 'font/otf', '.woff2': 'font/woff2', '.woff': 'font/woff'}
    d = ASSETS / 'fonts'
    # rglob: las fuentes estan en subcarpetas por papel (simple/ = las de lectura)
    for p in sorted(d.rglob('*')) if d.is_dir() else []:
        if p.is_file() and p.suffix.lower() in MIME:
            rel = p.relative_to(ASSETS).as_posix()
            css = css.replace(f"url('../assets/{rel}')", "url('" + uri(p, MIME[p.suffix.lower()]) + "')")
    # IMAGENES DEL CSS (3/10/2026). Hasta aca el CSS solo pedia tipografias; el FICHIN —el gabinete
    # de arcade, que es el fondo POR DEFECTO— es la primera imagen, y el build fallaba con "quedaron
    # rutas sin re-embeber". Se embebe cualquier imagen que el CSS pida, en general, en vez de
    # nombrar esta: la proxima que alguien agregue no tiene que acordarse de venir aca. Si el archivo
    # no existe, cae en la red de abajo y el build dice cual.
    IMG = {'.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'}
    for rel in sorted(set(re.findall(r"url\('\.\./assets/([^']+)'\)", css))):
        f = ASSETS / rel
        if f.is_file() and f.suffix.lower() in IMG:
            css = css.replace(f"url('../assets/{rel}')", "url('" + uri(f, IMG[f.suffix.lower()]) + "')")
            print(f'  css: {rel} embebida ({f.stat().st_size // 1024} KB)')
    # misma red de seguridad que el bundle: si aparece un asset nuevo en el CSS y nadie lo
    # embebe, el build FALLA en vez de publicar una pagina que pide un archivo que no existe.
    if '../assets/' in css:
        for rel in sorted(set(re.findall(r"\.\./assets/([^'\")]+)", css))):
            print(f'  falta embeber: assets/{rel}')
        raise SystemExit('ERROR: quedaron rutas ../assets/ sin re-embeber en styles.css')
    three = (SRC / 'vendor' / 'three.global.js').read_text(encoding='utf-8')
    html = (SRC / 'index.html').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="styles.css">', f'<style>\n{css}</style>')
    html = html.replace('<script src="vendor/three.global.js"></script>', f'<script>\n{three}</script>')
    html = html.replace('<script src="game.bundle.js"></script>', f'<script>\n{js}</script>')

    # el Artifact envuelve el contenido en <!doctype><head></head><body>: sacamos esos tags
    for tag in ('<!doctype html>', '<html lang="es">', '</html>', '<head>', '</head>', '<body>', '</body>'):
        html = html.replace(tag, '')
    html = '\n'.join(l for l in html.splitlines() if l.strip() != '') + '\n'

    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(html, encoding='utf-8')
    mb = OUT.stat().st_size / 1024 / 1024
    print(f'OK: {OUT.relative_to(ROOT)} ({mb:.1f} MB) — {n} assets re-embebidos')
    # El techo de 16 MB era del Artifact web. EL TARGET ES ELECTRON + STEAM: no aplica y no
    # falla nada — se informa como referencia por si algun dia se vuelve a publicar en web.
    print(f'   (referencia Artifact web 16 MB: {"entra" if mb < 16 else "no entra — no aplica, el target es Electron"})')


if __name__ == '__main__':
    main()

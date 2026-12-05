# LA CINEMATICA DEL EXOCET (5/12/2026, el autor: "al lanzamiento del misil me gustaria armar una cinematica del misil
# modelado en blender pasando en rasante en el agua: la camara sigue a un Super Etendard, lanza el misil, el misil se
# filma desde el lateral del avion, y luego la camara, desde donde esta el avion, lo enfoca hacia la derecha yendose.
# Puede hacerse en un ambiente controlado, solo para esto, como clip de cinematica").
#
# UN CLIP CERRADO: el Super Etendard del horno (modelos.py 'supere', con la carga del 4 de mayo: el Exocet a estribor y el
# tanque a babor), el mar y el cielo, y tres planos:
#   A  0,0-2,0 s   PERSECUCION: desde atras y arriba, a la derecha, acercandose
#   B  2,0-4,0 s   DE COSTADO: el misil se suelta, cae, prende el motor y se adelanta (sale por la izquierda)
#   C  4,0-FIN     DESDE EL AVION: la camara sobre el avion sigue al misil, que dobla a la derecha y se va al ras del agua
# TODO EN EL MARCO DEL AVION: el avion queda quieto y el mar corre por debajo (la textura se desliza). El humo queda
# "en el mundo": cada bocanada se va para atras despacio. Mismo material de bandas que las hojas del juego (hornear.py).
#
#   /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup \
#       --python tools/blender/cine_exocet.py -- --out <carpeta> [--px 480x270] [--cuadros 1,60,120] [--guardar x.blend]
# Escribe <carpeta>/f0001.png… ; tools/cine_exocet.sh los junta en el video del juego.
import bpy, sys, os, math, importlib.util
from mathutils import Vector

AQUI = os.path.dirname(os.path.abspath(__file__))
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
def arg(n, d=None): return ARGS[ARGS.index(n) + 1] if n in ARGS else d

def _modulo(nombre, archivo):
    spec = importlib.util.spec_from_file_location(nombre, os.path.join(AQUI, archivo))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

H = _modulo('hornear', 'hornear.py')     # la escena, la luz y el material de bandas de siempre
M = _modulo('modelos_bl', 'modelos.py')  # el Super Etendard

FPS = 24
DUR = 7.0                                  # s
T_A, T_B, T_C = 0.0, 2.0, 4.0              # los cortes
T_SUELTA = 2.55                            # se suelta el misil
CAIDA = 0.35                               # s de caida antes de prender el motor
ACEL = 18.0                                # u/s2 que gana sobre el avion (1 u ~ 2 m)
GIRO_DESDE, GIRO_K = 1.5, 20.0             # tau desde que dobla a la derecha, y cuanto (u/s2 de costado)
# (5/12, + GENERAL: el control del misil arranca con la camara de atras y el misil derecho): termina de doblar a GIRO_HASTA
# y sigue DERECHO —la camara del avion lo tiene centrado yendose—, asi el corte al control empalma
GIRO_HASTA = 2.6
AGUA_Y = -3.2                              # el mar, debajo del avion (~6 m: rasante)
RAS_Y = -2.55                              # la altura a la que baja el misil (al ras)
V_AGUA = 40.0                              # u/s que corre el mar por debajo
V_HUMO = 12.0                              # u/s que se va para atras el humo
COL = dict(cielo='#a9b9c6', mar='#2f4a5a', mar2='#3c5b6b', espuma='#8fa6b2', humo='#e2ded6', fuego='#ffcf6a')

def f(t): return int(round(t * FPS)) + 1

def misil(t):
    """Donde esta el misil (espacio three, marco del avion) a los `t` s del clip."""
    x0, y0, z0 = 1.2, -0.33, 0.2
    tau = t - T_SUELTA
    if tau <= 0: return Vector((x0, y0, z0))
    if tau <= CAIDA: return Vector((x0, y0 - 4.9 * tau * tau, z0 + 1.5 * tau * tau))
    u = tau - CAIDA
    yc = y0 - 4.9 * CAIDA * CAIDA
    y = yc + (RAS_Y - yc) * min(1.0, u / 2.5) ** 1.5
    z = z0 + 1.5 * CAIDA * CAIDA - 0.5 * ACEL * u * u
    g = min(max(tau - GIRO_DESDE, 0), GIRO_HASTA - GIRO_DESDE)             # el tramo que dobla
    x = x0 + 0.5 * GIRO_K * g * g + GIRO_K * g * max(tau - GIRO_HASTA, 0)   # despues, de costado a velocidad fija
    return Vector((x, y, z))

def rumbo(t):
    """La direccion en que apunta el misil (para girarlo con la curva)."""
    a, b = misil(t), misil(t + 0.05)
    d = b - a
    return d.normalized() if d.length > 1e-4 else Vector((0, 0, -1))

def mat_simple(nombre, hexs, emite=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    if emite:
        e = nt.nodes.new('ShaderNodeEmission'); e.inputs['Color'].default_value = (*H.lin(hexs), 1); e.inputs['Strength'].default_value = emite
        nt.links.new(e.outputs[0], out.inputs['Surface'])
    else:
        return H.mat_cel(nombre, hexs)
    return m

def mat_mar():
    """El mar: bandas duras sobre un ruido estirado de costado, que corre hacia atras; y al fondo se funde con el cielo."""
    m = bpy.data.materials.new('mar'); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear(); N, L = nt.nodes, nt.links
    out = N.new('ShaderNodeOutputMaterial')
    tc = N.new('ShaderNodeTexCoord')
    mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (0.08, 1, 0.35)
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    # que corra: la posicion se desliza en z (three) a V_AGUA u/s
    for t in (0.0, DUR):
        mp.inputs['Location'].default_value = (0, 0, -V_AGUA * t * 0.35)
        mp.inputs['Location'].keyframe_insert('default_value', frame=f(t))
    for fc in m.node_tree.animation_data.action.fcurves if m.node_tree.animation_data and hasattr(m.node_tree.animation_data.action, 'fcurves') else []:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 1.6; nz.inputs['Detail'].default_value = 3
    L.new(mp.outputs[0], nz.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
    e = cr.color_ramp.elements
    e[0].position, e[0].color = 0.0, (*H.lin(COL['mar']), 1)
    e[1].position, e[1].color = 0.55, (*H.lin(COL['mar2']), 1)
    e3 = e.new(0.68); e3.color = (*H.lin(COL['espuma']), 1)
    L.new(nz.outputs['Fac'], cr.inputs['Fac'])
    # el fondo: con la distancia, hacia el color del cielo (la bruma del horizonte)
    cam = N.new('ShaderNodeCameraData')
    mr = N.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 40; mr.inputs['From Max'].default_value = 900
    L.new(cam.outputs['View Distance'], mr.inputs['Value'])
    mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    L.new(mr.outputs[0], mx.inputs['Factor']); L.new(cr.outputs['Color'], mx.inputs['A']); mx.inputs['B'].default_value = (*H.lin(COL['cielo']), 1)
    em = N.new('ShaderNodeEmission'); L.new(mx.outputs['Result'], em.inputs['Color'])
    L.new(em.outputs[0], out.inputs['Surface'])
    return m

def lineal(ob):
    ad = ob.animation_data
    if not ad or not ad.action: return
    # (Blender 4.4+: las curvas viven en capas/tiras del action; las dos formas)
    curvas = list(getattr(ad.action, 'fcurves', []) or [])
    if not curvas:
        for capa in getattr(ad.action, 'layers', []):
            for tira in capa.strips:
                for cb in tira.channelbags: curvas += list(cb.fcurves)
    for fc in curvas:
        for k in fc.keyframe_points: k.interpolation = 'LINEAR'

def constante(ob):
    ad = ob.animation_data
    curvas = list(getattr(ad.action, 'fcurves', []) or [])
    if not curvas:
        for capa in getattr(ad.action, 'layers', []):
            for tira in capa.strips:
                for cb in tira.channelbags: curvas += list(cb.fcurves)
    for fc in curvas:
        for k in fc.keyframe_points: k.interpolation = 'CONSTANT'

def nuevo(nombre, padre, datos=None):
    o = bpy.data.objects.new(nombre, datos); bpy.context.scene.collection.objects.link(o); o.parent = padre; return o

def esfera(nombre, padre, mat, r=1.0):
    me = bpy.data.meshes.new(nombre)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r); bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    return nuevo(nombre, padre, me)

def armar():
    sc = H.limpiar()
    W, Hh = (int(v) for v in arg('--px', '480x270').split('x'))
    sc.render.resolution_x, sc.render.resolution_y = W, Hh
    sc.render.film_transparent = False
    sc.render.fps = FPS
    sc.frame_start, sc.frame_end = 1, f(DUR) - 1
    sc.world.node_tree.nodes['Background'].inputs['Color'].default_value = (*H.lin(COL['cielo']), 1)
    T = H.vacio_tres(); H.sol(T)
    K = dict(mat_cel=H.mat_cel, mat_cel_nodo=H.mat_cel_nodo, mat_emisivo=H.mat_emisivo, lin=H.lin, perilla=H.perilla,
             mezcla=H.mezcla, ocultar_si=H.ocultar_si, cargas=True, controles=False, insignias=False, vista='base')
    avion = M.construir('supere', T, K)
    # LA CARGA DEL 4 DE MAYO: el Exocet y el tanque; lo demas (otras cargas, el tren) afuera
    deja = {'exocet', 'pilon_exocet', 'tanque_babor', 'pilon_babor'}
    for g, obs in K['piezas'].items():
        if g not in deja:
            for o in obs: o.hide_render = True; o.hide_viewport = True
    bpy.context.view_layer.update()
    # EL MISIL se separa del avion: sus piezas cuelgan de un vacio propio
    E = nuevo('EXOCET', T); E.location = misil(0); E.rotation_mode = 'QUATERNION'
    bpy.context.view_layer.update()
    for o in K['piezas']['exocet']:
        mw = o.matrix_world.copy(); o.parent = E; o.matrix_world = mw
    # el fuego del motor, en la cola (tres)
    fuego = esfera('fuego', E, mat_simple('fuego', COL['fuego'], emite=4.0), r=0.16)
    fuego.location = Vector((0, 0, 1.3)) - misil(0) + Vector((1.2, -0.33, 0.2)) - Vector((1.2, -0.33, 0.2))
    fuego.location = (0, 0, 1.25); fuego.scale = (1, 1, 2.2)
    # la animacion del misil, cuadro por cuadro
    q0 = Vector((0, 0, -1))
    for fr in range(1, f(DUR) + 1):
        t = (fr - 1) / FPS
        E.location = misil(t); E.keyframe_insert('location', frame=fr)
        E.rotation_quaternion = q0.rotation_difference(rumbo(t) if t > T_SUELTA + CAIDA else q0)
        E.keyframe_insert('rotation_quaternion', frame=fr)
        prendido = t > T_SUELTA + CAIDA
        s = (1 + 0.25 * math.sin(fr * 2.1)) if prendido else 0.0
        fuego.scale = (s, s, 2.2 * s); fuego.keyframe_insert('scale', frame=fr)
    lineal(E)
    # el avion se aliviana al soltar: un saltito y vuelve
    for t, dy in ((0, 0), (T_SUELTA, 0), (T_SUELTA + 0.3, 0.18), (T_SUELTA + 1.2, 0.05), (DUR, 0)):
        avion.location = (0, dy, 0); avion.keyframe_insert('location', frame=f(t))
    # EL MAR: un plano grande debajo
    import bmesh
    me = bpy.data.meshes.new('mar'); bm = bmesh.new()
    R = 3000
    vs = [bm.verts.new((x, AGUA_Y, z)) for x, z in ((-R, -R), (R, -R), (R, R), (-R, R))]
    bm.faces.new(vs); bm.to_mesh(me); bm.free(); me.materials.append(mat_mar())
    nuevo('mar', T, me)
    # EL HUMO: bocanadas que salen de la cola y se quedan en el mundo (se van para atras despacio), crecen y se apagan
    humo = H.mat_cel('humo', COL['humo'])
    t = T_SUELTA + CAIDA; i = 0
    while t < DUR:
        p0 = misil(t) + rumbo(t) * -1.25
        b = esfera('humo%d' % i, T, humo, r=0.22)
        vida = 2.6
        for tt in (t - 1 / FPS, t, t + 0.4, t + vida - 0.7, t + vida):
            k = 0 if tt < t or tt >= t + vida else (0.5 if tt == t else 1.4 if tt <= t + 0.4 else 2.0)
            b.scale = (k, k, k); b.keyframe_insert('scale', frame=max(1, f(tt)))
        for tt in (t, t + vida):
            b.location = p0 + Vector((0, 0.15 * (tt - t), V_HUMO * (tt - t))); b.keyframe_insert('location', frame=max(1, f(tt)))
        lineal(b)
        t += 0.05; i += 1
    # LA CAMARA: tres planos, con una mira (vacio) que sigue lo que importa
    cd = bpy.data.cameras.new('cam'); cd.lens_unit = 'FOV'; cd.sensor_fit = 'HORIZONTAL'; cd.angle = math.radians(52)
    cd.clip_start, cd.clip_end = 0.3, 4000
    cam = nuevo('cam', T, cd); sc.camera = cam
    mira = nuevo('mira', T)
    tr = cam.constraints.new('TRACK_TO'); tr.target = mira; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
    for fr in range(1, f(DUR) + 1):
        t = (fr - 1) / FPS
        if t < T_B:      # A: persecucion, desde atras a la derecha, acercandose y temblando apenas
            u = t / T_B
            pos = Vector((3.6 - 0.8 * u, 1.9 - 0.4 * u, 12.5 - 3.5 * u)); mir = Vector((0.2, -0.1, -1.5))
        elif t < T_C:    # B: de costado, del lado del misil
            u = (t - T_B) / (T_C - T_B)
            pos = Vector((11.5, -0.2, -1.0 - 1.2 * u)); mir = Vector((0.8, -0.45, -1.8 - 1.2 * u))
        else:            # C: desde el avion, siguiendo al misil
            pos = Vector((2.6, 1.1, 4.2)); mir = misil(t)
        pos += Vector((0.03 * math.sin(fr * 1.7), 0.03 * math.sin(fr * 2.3), 0))
        cam.location = pos; cam.keyframe_insert('location', frame=fr)
        mira.location = mir; mira.keyframe_insert('location', frame=fr)
    constante(cam); constante(mira)
    return sc

if __name__ == '__main__':
    sc = armar()
    if arg('--guardar'):
        bpy.ops.wm.save_as_mainfile(filepath=arg('--guardar')); print('GUARDADO')
    out = arg('--out', os.path.join(AQUI, 'out', 'cine_exocet'))
    os.makedirs(out, exist_ok=True)
    cuadros = [int(x) for x in arg('--cuadros').split(',')] if arg('--cuadros') else range(sc.frame_start, sc.frame_end + 1)
    for fr in cuadros:
        sc.frame_set(fr)
        sc.render.filepath = os.path.join(out, 'f%04d.png' % fr)
        bpy.ops.render.render(write_still=True)
    print('LISTO', out)

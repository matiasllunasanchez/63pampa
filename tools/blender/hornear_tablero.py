# EL TABLERO DEL HUD (19/12/2026, docs/proyecto/ANALISIS_UI_PARECE_IA.md): la chapa de abajo y las cajas de los relojes.
#
#   blender --background --factory-startup --python tools/blender/hornear_tablero.py
#   .venv-art/bin/python3 tools/blender/armar_tablero.py
#
# Todo en la grilla de DISEÑO del HUD (320x180, render/hud.js): 1 unidad de Blender = 1 unidad de diseño. Camara ortografica
# de frente, el sol de arriba a la izquierda. Se hornea a 12 px por unidad y armar_tablero.py lo baja a 1,5 (la grilla
# nativa, 2 px del buffer) con una paleta corta. Los colores son los de la cabina horneada (hornear_cabina.py).
import bpy, math, os, random
AQUI = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(AQUI, 'out', 'tablero'); os.makedirs(OUT, exist_ok=True)
K = 12
PANEL, BISEL, ESFERA, METAL = '#59636a', '#23282b', '#0b0d0e', '#8e969a'

def lin(h):
    c = [int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    return [v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4 for v in c] + [1]

def mat(nombre, col, rug=0.6, met=0.0, gasta=None, escala=0.25):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = met
    b.inputs['Base Color'].default_value = lin(col)
    if gasta:   # la pintura gastada: manchas apagadas y el metal que asoma
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = escala; n.inputs['Detail'].default_value = 9
        r = nt.nodes.new('ShaderNodeValToRGB'); e = r.color_ramp.elements
        e[0].position, e[0].color = 0.36, lin(gasta[0]); e[1].position, e[1].color = 0.5, lin(col)
        x = e.new(0.70); x.color = lin(col); y = e.new(0.74); y.color = lin(gasta[1])
        g = nt.nodes.new('ShaderNodeNewGeometry')
        nt.links.new(g.outputs['Position'], n.inputs['Vector'])
        nt.links.new(n.outputs['Fac'], r.inputs['Fac']); nt.links.new(r.outputs['Color'], b.inputs['Base Color'])
    return m

def limpia():
    bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete()

def caja(x0, y0, x1, y1, z0, z1, m, bisel=0.3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0 + x1) / 2, -(y0 + y1) / 2, (z0 + z1) / 2))
    o = bpy.context.object; o.scale = (x1 - x0, y1 - y0, z1 - z0); bpy.ops.object.transform_apply(scale=True)
    if bisel:
        b = o.modifiers.new('b', 'BEVEL'); b.width = bisel; b.segments = 2
    o.data.materials.append(m); return o

def cilindro(x, y, r, z0, z1, m, v=64):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=z1 - z0, location=(x, -y, (z0 + z1) / 2))
    o = bpy.context.object; bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o

def tornillo(x, y, r, m, oscuro, giro=0.6, z=0):
    o = cilindro(x, y, r, z, z + 0.45, m, 24); b = o.modifiers.new('b', 'BEVEL'); b.width = r * 0.3; b.segments = 2
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, -y, z + 0.45)); c = bpy.context.object
    c.scale = (r * 1.7, r * 0.42, 0.12); c.rotation_euler[2] = giro; c.data.materials.append(oscuro)

def hornea(nombre, w, h, transp=True):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = 48; s.cycles.use_denoising = False
    s.render.film_transparent = transp; s.view_settings.view_transform = 'Standard'
    s.render.resolution_x, s.render.resolution_y = int(w * K), int(h * K); s.render.resolution_percentage = 100
    bpy.ops.object.camera_add(location=(w / 2, -h / 2, 60)); c = bpy.context.object
    c.data.type = 'ORTHO'; c.data.ortho_scale = max(w, h); c.data.clip_end = 200; s.camera = c
    bpy.ops.object.light_add(type='SUN'); l = bpy.context.object
    l.data.energy = 3.4; l.data.angle = 0.12; l.rotation_euler = (math.radians(-38), math.radians(-34), 0)
    s.world = s.world or bpy.data.worlds.new('w'); s.world.use_nodes = True
    s.world.node_tree.nodes['Background'].inputs[0].default_value = lin('#aebbc4'); s.world.node_tree.nodes['Background'].inputs[1].default_value = 0.45
    s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
    s.render.filepath = os.path.join(OUT, nombre + '.png'); bpy.ops.render.render(write_still=True)

def materiales():
    return dict(panel=mat('panel', PANEL, 0.62, 0.1, ('#525c63', '#737d84'), 0.5), bisel=mat('bisel', BISEL, 0.45, 0.2),
                esfera=mat('esfera', ESFERA, 0.9), metal=mat('metal', METAL, 0.35, 0.7), negro=mat('negro', '#101214', 0.8),
                visera=mat('visera', '#1b1e20', 0.9))

# 1 · LA CHAPA: 320 x 36, con la visera de goma arriba, remaches y la union de los tres paños
limpia(); M = materiales(); random.seed(4)
for x0, x1 in ((-1, 99.2), (99.8, 215.2), (215.8, 321)):
    caja(x0, 2, x1, 37, -3, 0, M['panel'], 0.35)
caja(-2, 0, 322, 2.6, -2, 1.6, M['visera'], 0.8)
caja(-2, 1, 322, 38, -5, -3.2, M['negro'], 0)
for x in (97.2, 101.8, 213.2, 217.8):
    for y in (5, 34): tornillo(x, y, 0.75, M['metal'], M['negro'], random.uniform(0, 3))
hornea('chapa', 320, 36, False)

# 2 · LA CAJA DE UN RELOJ: 26 x 26, marco cuadrado atornillado. Dos bocas —REDONDA (horizonte, brujula, salud) y ARCO (medio
# punto arriba y recta abajo: los de media escala, que llevan el icono y el numero al pie)—: las corta armar_tablero.py, al pixel
for forma in ('redondo', 'arco'):
    limpia(); M = materiales()
    caja(0.15, 0.15, 25.85, 25.85, -2, 0.5, M['bisel'], 0.55)
    for x, y in [(2.3, 2.3), (23.7, 2.3)] + ([(2.3, 23.7), (23.7, 23.7)] if forma == 'redondo' else []): tornillo(x, y, 1.0, M['metal'], M['negro'], 0.5 + x * 0.3 + y, 0.5)
    hornea('reloj_' + forma, 26, 26)

# 3 · EL ESTANTE (22 x 26: la ventana de la carga, 18 de alto, y la de las chafitas, 6) y LA CARA (26 x 35)
def marco(nombre, w, h, huecos):
    limpia(); M = materiales()
    b = caja(0.15, 0.15, w - 0.15, h - 0.15, -2, 0.5, M['bisel'], 0.5)
    for i, q in enumerate(huecos):
        m = b.modifiers.new('h%d' % i, 'BOOLEAN'); f = caja(*q, -6, 6, M['bisel'], 0); f.hide_render = True
        m.object = f; m.operation = 'DIFFERENCE'; m.solver = 'EXACT'; bpy.context.view_layer.objects.active = b
        bpy.ops.object.modifier_move_to_index(modifier='h%d' % i, index=0)
    hornea(nombre, w, h)
marco('estante', 22, 26, [(1.1, 1.1, 20.9, 17), (1.1, 20.9, 20.9, 24.9)])
marco('cara', 26, 35, [(1.5, 1.5, 24.5, 24.5)])

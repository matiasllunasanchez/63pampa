# LUZ=1 Blender -b --factory-startup -P cartas_horno.py -- --hoja cartas --cuales a,b,c   ->  out/finas/<k>.png, _n, _z
import sys, os, runpy, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
s = importlib.util.spec_from_file_location('hh', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hornear_hoja.py')); hh = importlib.util.module_from_spec(s); s.loader.exec_module(hh); H = hh.H
F = hh._cargar('cartas_finas_bl', 'cartas_finas.py') if os.path.exists(os.path.join(hh.AQUI, 'cartas_finas.py')) else None
OUT = os.path.join(hh.AQUI, 'out', 'finas'); os.makedirs(OUT, exist_ok=True); H.Z_CERCA, H.Z_LEJOS = 8.0, 16.0
for k in H.arg('--cuales').split(','):
    H.FW = H.FH = 512; sc = H.limpiar(); T = H.vacio_tres(); hh.camara(T); H.sol(T); cd = sc.camera.data; cd.type = 'ORTHO'; cd.ortho_scale = 3.8
    K = dict(mat_cel=H.mat_cel, mat_cel_nodo=H.mat_cel_nodo, mat_emisivo=H.mat_emisivo, lin=H.lin, perilla=H.perilla, mezcla=H.mezcla, ocultar_si=H.ocultar_si, controles=False, translucido=hh.translucido)
    r = getattr(F, 'carta_' + k)(T, K) if F and hasattr(F, 'carta_' + k) else hh.construir('bl:carta_' + k, T); bpy.context.view_layer.update()
    vl = bpy.context.view_layer; sc.render.filepath = OUT + '/%s.png' % k; bpy.ops.render.render(write_still=True)
    H.render_relieve(H.mat_relieve(r), OUT + '/%s_n.png' % k); vl.material_override = H.mat_profundidad(); sc.render.filepath = OUT + '/%s_z.png' % k; bpy.ops.render.render(write_still=True); vl.material_override = None; print('LISTO', k)

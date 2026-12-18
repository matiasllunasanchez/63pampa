import sys, json, os, inspect
sys.path.insert(0, 'tools/blender')
import armar_laminas as A
src = inspect.getsource(A.mapa)
# la ruta se guarda en vez de dibujarse; sin cruz ni blanco: los dibuja el boceto animado
src = src.replace("punteada(dr, ruta, 7 * S, 5 * S, int(1.6 * S), radio_blanco=14 * S, blanco=blanco)",
  "GUARDA['ruta'] = [(p[0]/S, p[1]/S) for p in ruta]; GUARDA['cruz'] = (cruz[0]/S, cruz[1]/S); GUARDA['blanco'] = (blanco[0]/S, blanco[1]/S)\n    lin = np.asarray(img, np.float32) / 255\n    lin = lin.reshape(H, S, W, S).mean(axis=(1, 3))\n    return fosforo(lin)")
src = src.replace('def mapa(', 'def mapa2(')
g = dict(vars(A)); g['GUARDA'] = {}
exec(src, g)
q = A.MAPAS['mapa_sheffield']
im = g['mapa2'](q['cruz'], q['blanco'], q['rodeo'])
out = sys.argv[1]
im.save(os.path.join(out, 'costa_sheffield.png'))
json.dump(g['GUARDA'], open(os.path.join(out, 'ruta_sheffield.json'), 'w'))
print('ok', len(g['GUARDA']['ruta']))

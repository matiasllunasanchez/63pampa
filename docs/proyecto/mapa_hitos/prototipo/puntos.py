# lon/lat -> px de la lamina 480x270 (la misma proyeccion que armar_laminas.mapa); salida: puntos.json
import sys, json, math
import re, os
# solo la cabecera del DEM (lon0/lat0/px0/pz0), como armar_laminas.dem(): no hace falta numpy
txt = open(os.path.join('src', 'data', 'islas_dem.js')).read()
cab = {k: float(v) for k, v in re.findall(r'(\w+):\s*(-?[\d.]+)', txt.split('data:')[0].split('ISLAS_DEM')[1])}
km_px, ox, oy, R = 1.45, 128, 40, 6371.0
def ll(lon, lat):
    x = math.radians(lon - cab['lon0']) * R * math.cos(math.radians(lat)) * 1000 - cab['px0']
    z = -math.radians(lat - cab['lat0']) * R * 1000 - cab['pz0']
    return [round(ox + x / 1000 / km_px, 1), round(oy + z / 1000 / km_px, 1)]
P = {
  'sheffield': ll(-57.25, -52.75),     # naval-history.net «52¾S, 57¼» (armar_laminas.py)
  'belgrano': ll(-61 - 32/60, -55 - 24/60),   # 55°24'S 61°32'O (libro_vuelo.js r6, PREGUNTAS_HISTORICAS)
  'san_carlos': ll(-59.03, -51.50),     # bahia San Carlos (geografia, zona aprox.)
  'estrecho': ll(-59.35, -51.62),       # estrecho de San Carlos (geografia, zona aprox.)
  'stanley': ll(-57.85, -51.69),        # Puerto Argentino (geografia)
  'lat_rio_grande': ll(-61.0, -53.78)[1], 'lat_rio_gallegos': ll(-61.0, -51.62)[1],
}
json.dump(P, open(sys.argv[1], 'w')); print(P)

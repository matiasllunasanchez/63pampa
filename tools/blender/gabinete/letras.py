import bpy, sys, numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
R='/Users/matymun/personal/games/63pampa/assets/fonts/flexi_ibm_vga/Flexi_IBM_VGA_True.ttf'
f=bpy.data.fonts.load(R); out={}
for t in ('INSERTA','FICHA','INSERT','COIN'):
    c=bpy.data.curves.new(t,'FONT'); c.body=t; c.font=f; c.size=16; o=bpy.data.objects.new(t,c); bpy.context.collection.objects.link(o)
    m=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    vs=[v.co.copy() for v in m.vertices]; xs=[v.x for v in vs]; ys=[v.y for v in vs]; print(t,min(xs),max(xs),min(ys),max(ys))
    tr=BVHTree.FromPolygons(vs,[tuple(p.vertices) for p in m.polygons]); w=round((max(xs)-min(xs))/.79965); h=round(max(ys)-min(ys)); x0,y1=min(xs),max(ys)
    sx=(max(xs)-min(xs))/w; sy=(max(ys)-min(ys))/h
    a=np.array([[tr.ray_cast(Vector((x0+(i+.5)*sx,y1-(j+.5)*sy,5)),Vector((0,0,-1)))[2] is not None for i in range(w)] for j in range(h)])
    out[t]=a; print('\n'.join(''.join('#' if q else '.' for q in r) for r in a))
np.savez('letras.npz',**out)

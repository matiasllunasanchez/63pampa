import bpy, bmesh, math, os, sys, importlib.util, random
import numpy as np
from mathutils import Matrix, Vector, noise
A='/Users/matymun/personal/games/63pampa/tools/blender'; sys.path.insert(0,A)
SAL=os.path.dirname(os.path.abspath(__file__))+'/buf/'
ESC=sys.argv[sys.argv.index('--')+1:]
def mod(n):
    s=importlib.util.spec_from_file_location(n+'_x',os.path.join(A,n+'.py')); m=importlib.util.module_from_spec(s); s.loader.exec_module(m); return m
sc=bpy.context.scene
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def lin(h):
    h=h.lstrip('#') if isinstance(h,str) else '%06x'%h
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple(v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4 for v in c)
REG=[]
def nodo(nombre,fbase,brillo=False,degrade=False,emis=0):
    m=bpy.data.materials.new(nombre); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); N,L=nt.nodes,nt.links
    out=N.new('ShaderNodeOutputMaterial'); E=N.new('ShaderNodeEmission'); D=N.new('ShaderNodeBsdfDiffuse'); D.inputs[0].default_value=(1,1,1,1)
    b=fbase(nt); g=N.new('ShaderNodeNewGeometry')
    v=N.new('ShaderNodeVectorMath'); v.operation='MULTIPLY_ADD'; v.inputs[1].default_value=v.inputs[2].default_value=(.5,.5,.5); L.new(g.outputs['Normal'],v.inputs[0])
    oi=N.new('ShaderNodeObjectInfo'); at=N.new('ShaderNodeAttribute'); at.attribute_name='pid'; ad=N.new('ShaderNodeMath'); L.new(oi.outputs['Object Index'],ad.inputs[0]); L.new(at.outputs['Fac'],ad.inputs[1])
    cb=N.new('ShaderNodeCombineXYZ'); L.new(ad.outputs[0],cb.inputs[0]); cb.inputs[1].default_value=len(REG)+1; cb.inputs[2].default_value=2 if emis else (1 if brillo else 0)
    REG.append((nt,out,E,D,dict(alb=b,nrm=v.outputs[0],pos=g.outputs['Position'],id=cb.outputs[0]))); return m
def cel(nombre,c,brillo=False,degrade=False,emis=0):
    if nombre.startswith('techo_') and ESC[0]=='islas': c='#b4482f'
    if nombre.startswith('pared') and ESC[0]=='islas': c='#ece4cf'
    def f(nt): r=nt.nodes.new('ShaderNodeRGB'); r.outputs[0].default_value=(*lin(c),1); return r.outputs[0]
    return nodo(nombre,f,brillo,degrade,emis)
def pase(p):
    for nt,out,E,D,s in REG:
        if p=='lit': nt.links.new(D.outputs[0],out.inputs[0])
        else: nt.links.new(s[p],E.inputs[0]); nt.links.new(E.outputs[0],out.inputs[0])
def perilla(nt,prop,d=1.0): v=nt.nodes.new('ShaderNodeValue'); v.outputs[0].default_value=d; return v.outputs[0]
def mezcla(N,L,a,b,f):
    m=N.new('ShaderNodeMix'); m.data_type='VECTOR'; L.new(a,m.inputs[4]) if hasattr(a,'links') else None; L.new(b,m.inputs[5]) if hasattr(b,'links') else None
    if hasattr(f,'links'): L.new(f,m.inputs[0])
    else: m.inputs[0].default_value=f
    return m.outputs[1]
K=dict(mat_cel=cel,mat_cel_nodo=nodo,mat_emisivo=lambda n,c:cel(n,c,emis=1),lin=lin,perilla=perilla,mezcla=mezcla,ocultar_si=lambda *a:None,cargas=True,controles=False,insignias=True,vista='base')
T=bpy.data.objects.new('T',None); sc.collection.objects.link(T); T.rotation_euler=(math.radians(90),0,0)
def mirando(p,t,up=Vector((0,1,0))):
    p,t=Vector(p),Vector(t); z=(p-t).normalized(); x=up.cross(z).normalized(); y=z.cross(x); return Matrix(((x.x,y.x,z.x,p.x),(x.y,y.y,z.y,p.y),(x.z,y.z,z.z,p.z),(0,0,0,1)))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); cam.parent=T; sc.camera=cam; cd.clip_end=30000; cd.clip_start=.1
sl=bpy.data.lights.new('s','SUN'); sl.energy=math.pi; sl.angle=0; so=bpy.data.objects.new('s',sl); sc.collection.objects.link(so); so.parent=T
sc.world=sc.world or bpy.data.worlds.new('w'); sc.world.use_nodes=True; sc.world.node_tree.nodes.clear()
r=sc.render; r.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=1; r.filter_size=0.0; r.film_transparent=True; r.resolution_percentage=100; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='32'; r.image_settings.color_mode='RGBA'
def hornea(n,W,H):
    r.resolution_x,r.resolution_y=W,H; i=1
    for o in bpy.data.objects:
        if o.type=='MESH': o.pass_index=i; i+=1
    D={}
    for p in ('alb','nrm','pos','id','lit'):
        pase(p); f=SAL+n+'_'+p+'.exr'; r.filepath=f; bpy.ops.render.render(write_still=True)
        im=bpy.data.images.load(f); im.colorspace_settings.name='Non-Color'; a=np.empty(W*H*4,'f4'); im.pixels.foreach_get(a); bpy.data.images.remove(im); a=a.reshape(H,W,4)[::-1]; os.remove(f)
        D[p]=a[...,:3].astype('f4') if p!='lit' else a[...,0].astype('f4')
        if p=='alb': D['a']=(a[...,3]>.5)
    np.savez(SAL+n,**D); print('HECHO',n,D['a'].mean())
def juego(cx,cy,cz):   # la camara del pasillo: 480x270, foco 135, horizonte en 96
    cd.type='PERSP'; cd.sensor_fit='HORIZONTAL'; cd.sensor_width=36; cd.lens=36*135/480; cd.shift_y=-39/480; cam.matrix_basis=Matrix.Translation((cx,cy,cz))
def malla(nombre,V,F,mats,mi=None,pid=None,N=None):
    me=bpy.data.meshes.new(nombre); me.from_pydata(V,[],F); 
    for m in mats: me.materials.append(m)
    if mi is not None: me.polygons.foreach_set('material_index',mi)
    if pid is not None: at=me.attributes.new('pid','FLOAT','FACE'); at.data.foreach_set('value',pid)
    me.update()
    if N is not None: me.polygons.foreach_set('use_smooth',[True]*len(F)); me.normals_split_custom_set_from_vertices(N)
    o=bpy.data.objects.new(nombre,me); sc.collection.objects.link(o); o.parent=T; return o
if ESC[0]=='avion':
    M=mod('modelos'); M.vidrio_translucido=lambda K:cel('vidrio_t','#5f93ab',brillo=True); raiz=M.construir('sky',T,K)
    for g,obs in K['piezas'].items():
        if g not in ('tanques_ala','pilon_ala','bomba_centro','pilon_centro'):
            for o in obs: o.hide_render=True
    cd.sensor_fit='AUTO'; cd.lens_unit='FOV'; cam.matrix_basis=mirando((0,2.4,12.5),(0,.15,0)); so.matrix_basis=mirando((-4,7,5),(0,0,0))
    cd.angle=2*math.atan(math.tan(math.radians(12))*84/48); base=raiz.matrix_basis.copy()
    for n,p,ro in (('av0',3,0),('avi',6,-16),('avd',4,12)):
        raiz.matrix_basis=base@Matrix.Rotation(math.radians(p),4,'X')@Matrix.Rotation(math.radians(ro),4,'Z'); hornea(n,1800,1800)
if ESC[0]=='buque':
    g=dict(__name__='x',__file__=A+'/buques_malla.py'); exec(open(A+'/buques_malla.py').read(),g); s=g['CLASES']['t21']()
    COL={'CASCO':'#8b949b','SUP':'#9aa3a8','CUB':'#5c6a66','METAL':'#777f85','VIDRIO':'#2b3a44','RADOMO':'#d8d8cf','BALSA':'#e6e4da','NEGRO':'#22262a','OJO':'#2a3239','MISIL':'#d9dbd6','BOTE':'#c9713a','CARGA':'#7d6a4a','CARGA2':'#6a7a5a','RAYA':'#e8e8e0','REJA':'#3a4248','MALLA':'#59626a','BLANCO':'#e8e8e2','OSCURO':'#3c444a','PUERTA':'#7c868c','ESPUMA':'#f4f8fa','AVION':'#4b5a68','LONA':'#7a7a60','CABO':'#444a50','TORRE':'#8b949b'}
    noms=[k for k,v in sorted(((k,g[k]) for k in COL),key=lambda q:q[1])]; ms=[cel(k,COL[k]) for k in noms]
    V=[(v[0],v[1],-v[2]) for v in s.V]; N=[(v[3],v[4],-v[5]) for v in s.V]; F=[(lambda t:(t if (Vector(V[t[1]])-Vector(V[t[0]])).cross(Vector(V[t[2]])-Vector(V[t[0]])).dot(Vector(N[t[0]])+Vector(N[t[1]])+Vector(N[t[2]]))>=0 else t[::-1]))(tuple(t)) for t in s.T]
    malla('buque',V,F,ms,[s.V[t[0]][6] for t in F],[float(s.V[t[0]][7]) for t in F],N)
    # los cabos y antenas, como cañitos finos
    LV,LF=[],[]
    for a,b,m in s.L:
        a,b=Vector((a[0],a[1],-a[2])),Vector((b[0],b[1],-b[2])); d=(b-a); 
        if d.length<1e-6: continue
        u=d.cross(Vector((0,0,1))); u=(u if u.length>1e-5 else Vector((1,0,0))).normalized()*.045; k=len(LV); LV+=[tuple(a-u),tuple(a+u),tuple(b+u),tuple(b-u)]; LF.append((k,k+1,k+2,k+3))
    malla('cabos',LV,LF,[cel('cabo','#3c444a')])
    juego(-3.5,30.5,46); so.matrix_basis=mirando((60,70,-25),(0,0,0)); so.matrix_basis=mirando((-50,60,70),(0,0,0)); hornea('buque',3840,2160)
if ESC[0]=='islas':
    C=mod('modelos_campo'); random.seed(4)
    def alto(x,z):   # z>0 hacia adelante
        h=noise.fractal(Vector((x*.012,z*.012,3.1)),1,2,4)*2.4*min(1,z/60)
        h+=noise.fractal(Vector((x*.0016,z*.0016,8.2)),1,2,5)*46*min(1,max(0,(z-90)/700))
        h+=max(0,(x-60))*.10*min(1,z/200)*(1+.4*noise.noise(Vector((x*.006,z*.006,1)))) if x<900 else 84*min(1,z/200)
        h+=78*math.exp(-((x+900)/700)**2-((z-1700)/600)**2)+120*math.exp(-((x-1500)/900)**2-((z-2400)/700)**2)
        return h-1.0
    zs=[4*1.032**i for i in range(236)]; nx=300; V=[];F=[]
    for z in zs:
        w=z*2.1+30
        for i in range(nx+1): x=(2*i/nx-1)*w; V.append((x,alto(x,z),-z))
    for j in range(len(zs)-1):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    t=malla('tierra',V,F,[cel('pasto','#7f8a4a')])
    for p in t.data.polygons: p.use_smooth=True
    def pon(f,x,z,e,ry,**k):
        v=bpy.data.objects.new('v',None); sc.collection.objects.link(v); v.parent=T; o=f(v,K,**k); o.parent=v; v.location=(x,alto(x,z)-.3,-z); v.scale=(e,e,e); v.rotation_euler=(0,ry,0)
    # (la fachada del modelo mira a -z, o sea para adelante: se da vuelta)
    pon(C.casa,-62,57,3.7,math.pi+.5,tipo='altillo'); pon(C.casa,-46,128,3.6,math.pi-.3,tipo='chica'); pon(C.galpon,-150,190,4.0,math.pi+.4)
    # el tinglado redondo de chapa, cortado por el borde
    q=cel('chapa','#a9b0ac'); n=22; VV,FF=[],[]
    for j in range(13):
        for i in range(n+1): a=math.pi*i/n; VV.append((-66+6.2*math.cos(a),alto(-66,33)+6.2*math.sin(a)*.95,-(27+j*1.0)))
    for j in range(12):
        for i in range(n): a=j*(n+1)+i; FF.append((a,a+1,a+n+2,a+n+1))
    malla('nissen',VV,FF,[q]); malla('tapa',[VV[i] for i in range(n+1)],[tuple(range(n+1))],[cel('tapa','#8c948f')])
    ca=cel('cajon','#8d7448')
    for x,z,e in ((-55,28,1.7),(-52.4,28.6,1.4),(-54.6,30.4,1.7)):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=2*e); me=bpy.data.meshes.new('c'); bm.to_mesh(me); bm.free(); me.materials.append(ca); o=bpy.data.objects.new('caja',me); sc.collection.objects.link(o); o.parent=T; o.location=(x,alto(x,z)+e*.8,-z); o.rotation_euler=(0,random.random(),0)
    pm=cel('poste','#6f5c42')
    for i in range(26):
        x=-34+i*5.2; z=44+i*3.2+3*math.sin(i*.7); bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); me=bpy.data.meshes.new('p'); bm.to_mesh(me); bm.free(); me.materials.append(pm); o=bpy.data.objects.new('poste',me); sc.collection.objects.link(o); o.parent=T; o.scale=(.22,2.6,.22); o.location=(x,alto(x,z)+1.0,-z); o.rotation_euler=(0,0,random.uniform(-.1,.1))
    rm=cel('roca','#8f918c')
    for i in range(130):
        z=random.uniform(16,420)**1.0; x=random.uniform(-1.6,1.6)*z; e=random.uniform(.25,1.1)*(1+z/260); bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=1,radius=e)
        for v in bm.verts: v.co*=random.uniform(.7,1.15)
        me=bpy.data.meshes.new('r'); bm.to_mesh(me); bm.free(); me.materials.append(rm); o=bpy.data.objects.new('roca',me); sc.collection.objects.link(o); o.parent=T; o.scale=(1.3,.65,1); o.location=(x,alto(x,z)+e*.1,-z)
    [setattr(o,'hide_render',True) for o in bpy.data.objects if o.name.startswith(('tabla','junta','chapa_'))]; print('NOMBRES',sorted({o.name.split('.')[0] for o in bpy.data.objects})); juego(0,19,0); so.matrix_basis=mirando((-60,55,-35),(0,0,0)); so.matrix_basis=mirando((-70,50,30),(0,0,0)); hornea('islas',3840,2160)
if ESC[0]=='misil':
    src=open(A+'/municion_fina.py').read(); src=src[:src.index('# (modelo, medio cuadro')]; os.environ['SALIDA']=SAL; g=dict(__name__='x',__file__=A+'/municion_fina.py'); 
    src=src.replace('for o in list(bpy.data.objects): bpy.data.objects.remove(o)',''); exec(src,g); g['mat']=(lambda c:lambda h: c.setdefault(h,None) or c.__setitem__(h,cel(h,h)) or c[h])({})
    antes=set(bpy.data.objects); g['seadart'](); v=bpy.data.objects.new('v',None); sc.collection.objects.link(v); v.parent=T
    for o in set(bpy.data.objects)-antes:
        if o is not v: o.parent=v
    # la nariz va en -Z: darla vuelta para que venga hacia la camara, un poco de abajo y del costado
    v.rotation_euler=(math.radians(180-24),math.radians(26),0); cd.sensor_fit='AUTO'; cd.lens_unit='FOV'; cd.angle=math.radians(46); cam.matrix_basis=mirando((0,0,5.4),(0,0,0)); so.matrix_basis=mirando((-4,7,5),(0,0,0)); hornea('misil',1600,1600)

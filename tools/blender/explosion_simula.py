# EXPLOSIONES NUEVAS (23/12, UPGRADE), paso 1 de 3: simular fuego y humo. NO escribe en el proyecto: todo sale en $SALIDA (o en la carpeta temporal).
#   blender -b --factory-startup -P explosion_simula.py -- tipo semilla resolucion cuadros      (tipo: aire | suelo)
#   en el juego: aire 1, aire 2, suelo 2 y suelo 5
# Paso 2, explosion_luz.py: cuanto sol y cuanto cielo le llega a cada pixel. Paso 3, explosion_empaca.py: la hoja y sus cajas.
import bpy, sys, math, random, os, time
tipo, sem, res, N = sys.argv[sys.argv.index('--')+1:][:4]; sem, res, N = int(sem), int(res), int(N)
random.seed(sem*77+len(tipo)); import tempfile; S = (os.environ.get('SALIDA') or os.path.join(tempfile.gettempdir(),'rasante_explosiones')); os.makedirs(S,exist_ok=True); t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; sc.frame_start=1; sc.frame_end=N; sc.render.fps=24
ALT = 13 if tipo=='suelo' else 11.5
bpy.ops.mesh.primitive_cube_add(size=1, location=(0,0,ALT/2 if tipo=='suelo' else 0)); D=bpy.context.object; D.scale=(ALT,ALT,ALT); bpy.ops.object.transform_apply(location=False,scale=True)
m=D.modifiers.new('F','FLUID'); m.fluid_type='DOMAIN'; d=m.domain_settings; d.domain_type='GAS'; d.resolution_max=res; d.cache_frame_end=N; d.cache_type='ALL'; d.cache_directory=f'{S}/sim_{tipo}_{sem}'
d.alpha=.0 if tipo=='aire' else .3; d.beta=1.6 if tipo=='aire' else 2.6; d.vorticity=.55; d.use_dissolve_smoke=True; d.dissolve_speed=70; d.use_dissolve_smoke_log=True
d.burning_rate=.9; d.flame_smoke=1.6; d.flame_vorticity=.8; d.flame_max_temp=3.2; d.flame_ignition=1.3; d.use_adaptive_domain=False; d.use_noise=False
d.cfl_condition=3; d.use_adaptive_timesteps=True; d.timesteps_max=6; d.time_scale=1.0
for k in ('front','back','left','right','top'): setattr(d,'use_collision_border_'+k,False)
d.use_collision_border_bottom = tipo=='suelo'
def flujo(p, r, v, t1, t2, fuel=2.2):
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r, subdivisions=2, location=p); o=bpy.context.object; f=o.modifiers.new('F','FLUID'); f.fluid_type='FLOW'; q=f.flow_settings
    q.flow_type='BOTH'; q.flow_behavior='INFLOW'; q.fuel_amount=fuel; q.temperature=2; q.density=1; q.use_initial_velocity=True; q.velocity_coord=v; q.velocity_normal=2.5; q.surface_distance=.6; q.subframes=2
    q.use_inflow=False
    for fr,on in ((1,t1<=1),(t1,True),(t2,False)): q.use_inflow=on; q.keyframe_insert('use_inflow',frame=fr)
n = 17 if tipo=='aire' else 14
for i in range(n):
    a=(i+random.random()*.7)*2.399; e=random.uniform(-1,1); h=math.sqrt(1-e*e); u=(math.cos(a)*h, math.sin(a)*h, e)
    if tipo=='aire':
        v=random.uniform(9,26); r=random.uniform(.5,1.05); flujo([c*.95 for c in u], r, [c*v for c in u], 1, random.choice((3,4,5)))
    else:
        u=(u[0],u[1],abs(u[2])*1.5+.25); v=random.uniform(7,19); flujo([u[0]*1.25,u[1]*1.25,.6+u[2]*.5], random.uniform(.6,1.15), [u[0]*v,u[1]*v,u[2]*v*1.1], 1, random.choice((3,4,6)))
bpy.context.view_layer.objects.active=D; D.select_set(True); bpy.ops.wm.save_as_mainfile(filepath=f'{S}/v3_{tipo}_{sem}.blend')
bpy.ops.fluid.bake_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{S}/v3_{tipo}_{sem}.blend'); print('SIM', tipo, sem, res, N, round(time.time()-t0,1),'s', flush=True)

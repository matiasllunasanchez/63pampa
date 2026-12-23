# EXPLOSIONES NUEVAS, paso 2 de 3: de la simulacion a los cuadros sin color [luz del sol, luz del cielo, calor, cuerpo]. Sale $SALIDA/<tipo>_<semilla>.raw
#   RES=<resolucion simulada> blender -b --factory-startup -P explosion_luz.py -- tipo semilla 192 "1 2 3 4 5 6 7 8 9 10 11 12 14 16 18 21 25 29 34 39"
import sys, os, time, numpy as np
tipo, sem, px, lista = sys.argv[sys.argv.index('--')+1:][:4]; px=int(px); lista=[int(q) for q in lista.split()]; import tempfile; S=(os.environ.get('SALIDA') or os.path.join(tempfile.gettempdir(),'rasante_explosiones')); t0=time.time()
import openvdb as vdb
d=f'{S}/sim_{tipo}_{sem}/data'; RES=int(os.environ.get('RES','100')); KD=float(os.environ.get('KD','9')); SO=float(os.environ.get('SO','.75'))
suelo=tipo=='suelo'; lado=RES; M=13. if suelo else 11.5
def lleno(p,nom):
    A=np.zeros((lado,lado,RES),np.float32)
    try: q=vdb.read(p,nom); q.copyToArray(A,ijk=(0,0,0))
    except Exception as e: print(nom,e)
    return A
def agranda(A,n,eje):
    m=A.shape[eje]; x=(np.arange(n)+.5)*m/n-.5; i=np.clip(np.floor(x).astype(int),0,m-2); t=np.clip(x-i,0,1).astype(np.float32); t=t*t*(3-2*t) if n>m*1.5 else t; sh=[1]*A.ndim; sh[eje]=n; t=t.reshape(sh)
    return np.take(A,i,eje)*(1-t)+np.take(A,i+1,eje)*t
def suave(A,k):
    for _ in range(k):
        for e in (0,1,2): A=(np.roll(A,1,e)+np.roll(A,-1,e)+2*A)/4
    return A
# CUANTA sombra: se marcha la luz sobre una grilla chica (la simulada), y se agranda
def marcha(s, dx, dy):
    """luz que baja en z, corriendose (dx,dy) celdas por capa"""
    T=np.zeros_like(s); ac=np.zeros(s.shape[:2],np.float32); X,Y=np.meshgrid(np.arange(s.shape[0]),np.arange(s.shape[1]),indexing='ij'); fx=fy=0.
    for k in range(s.shape[2]-1,-1,-1):
        T[:,:,k]=ac; ac=ac+s[:,:,k]
        fx+=dx; fy+=dy; ix,iy=int(round(fx)),int(round(fy)); fx-=ix; fy-=iy
        if ix or iy: ac=np.roll(ac,(ix,iy),(0,1))
    return T
out=[]; W=round(px*lado/RES); pr=max(40,lado*2//3)
for f in lista:
    p=f'{d}/fluid_data_{f:04d}.vdb'; D=lleno(p,'density'); F=lleno(p,'flame'); paso=M/lado
    s=np.clip(D-.02,0,None)*KD
    Ls=np.exp(-suave(marcha(s,.75,.55),1)*paso*1.25*SO); Lc=np.exp(-suave(marcha(s,0,0),2)*paso*.55*SO)*.75+.25*np.exp(-suave(s,3)*.35)
    H=suave(F,5)
    G=[agranda(agranda(agranda(q,W,0),px,2),pr,1) for q in (s,F,Ls,Lc,H)]; s,F,Ls,Lc,H=G; e=M/pr
    tr=np.ones((W,px),np.float32); L=np.zeros((W,px),np.float32); C=L.copy(); K=L.copy(); AL=L.copy()
    for y in range(pr):
        al=1-np.exp(-(s[:,y]+F[:,y]*2.6)*e); w=tr*al; L+=w*Ls[:,y]; C+=w*Lc[:,y]; K+=w*np.clip(F[:,y]*.95+H[:,y]*.45,0,1.6); AL+=w; tr*=1-al
    q=np.maximum(AL,1e-4); out.append((np.clip(np.stack([L/q,C/q,np.clip(K/q/1.35,0,1),AL],-1).transpose(1,0,2)[::-1],0,1)*255).astype(np.uint8))
A=np.concatenate(out,1); A.tofile(f'{S}/{tipo}_{sem}.raw'); print('LUZ',tipo,sem,A.shape,round(time.time()-t0,1),flush=True)

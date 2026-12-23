# lote.py <n procesos> [filtro regexp]: hornea y arma TODAS las hojas nuevas de aviones. Se puede cortar y seguir: saltea lo que ya tiene ficha.
# Escribe solo en la carpeta de trabajo (tools/blender/out/aviones, o AVIONES_TRABAJO): lote/ y horno/out/.
import sys,os,re,json,subprocess,time
import numpy as np
from PIL import Image
from concurrent.futures import ProcessPoolExecutor
AQUI=os.path.dirname(os.path.abspath(__file__)); S=os.environ.get('AVIONES_TRABAJO') or os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','aviones')); B=os.path.dirname(AQUI)
for d_ in ('/lote/av','/lote/fichas','/lote/log','/horno/out'): os.makedirs(S+d_,exist_ok=True)
# vista: sufijo, filas, columnas, ancho nuevo del cuadro, muestras por pixel
V={'base':('',3,9,143,3),'empinada':('2',2,13,143,3),'ras':('3',5,25,286,2),'cobra':('4',12,13,214,2),'fino':('5',9,13,143,3),'tonelv':('6',1,36,214,2),'rastonel':('7',1,24,286,2),'tonelp':('8',12,36,143,2),'rasvert':('9',6,6,429,2),'esquive':('10',16,13,336,2),'vuelta':('v',1,72,214,2),'media':('m',4,13,143,3),'invras':('w',6,6,429,2),'vertras':('x',6,6,429,2),'escalera':('y',10,13,336,2)}
CAR={'sky':'a4-skyhawk','a4q':'a4q','a4c':'a4c-skyhawk','dagger':'iai-dagger','supere':'super-etendard','pampa':'pampa-63','mirage':'mirage-5p','pucara':'ia58-pucara','mb339':'mb-339a','learjet':'learjet-35a','citation':'cessna-citation','merlin':'swearingen-merlin','mu2':'mitsubishi-mu2','aerostar':'aerostar-601','commander':'turbo-commander','guarani':'ia50-guarani','neptune':'sp2h-neptune','herc':'hercules-bombardero','t34c':'t34c-turbo-mentor','skyvan':'sc7-skyvan'}
ESC=json.load(open(AQUI+'/escalas.json'))
CAPAS=('tanques_ala','bombas_ala','tanque_centro','bomba_centro','bomba_ala_der'); EXTRA={'dagger':('bombas_ext',),'supere':('exocet','tanque_babor'),'a4c':('ter3','ter2','ter1')}
CAZAS=('sky','a4q','a4c','dagger','supere','pampa','mirage','pucara','mb339'); FENIX=('learjet','citation','merlin','mu2','aerostar','commander'); GRANDES=('guarani','neptune','herc','t34c','skyvan')
SKINS=('tero','puma','gitano','pichon','vasco'); COMUN=('bombas_ala','bomba_centro','bomba_ala_der','tren')   # iguales byte a byte en los tres A-4
def trabajos():
    L=[]
    def pon(k,m,v,c=None,nom=None):
        suf=V[v][0]; L.append((CAR[k]+'/'+(nom or ('carga_'+c if c and c!='tren' else c or 'sheet'))+suf,m,v,c,ESC.get(k,1)))
    for k in CAZAS+FENIX+GRANDES:
        for v in V:
            if v in('rasvert','esquive','invras','vertras','escalera') and k in GRANDES: continue
            pon(k,k,v)
            cs=('herc_250','herc_500') if k=='herc' else CAPAS+EXTRA.get(k,()) if k in CAZAS else ()
            for c in cs+(('tren',) if v in('base','fino') else ()):
                if k in('a4q','a4c') and c in COMUN: continue
                pon(k,k,v,c)
    for s in SKINS:
        for v in V: pon('sky','skin_'+s,v,nom='skin_'+s)
    for k in ('sky','a4q','a4c','dagger','mirage','supere','pampa'):
        for n in '1234': L.append((CAR[k]+'/variante'+n,'var_%s_%s'%(k,n),'base',None,1))
    return L
def red(a,k): H,W=a.shape[:2]; return a.reshape(H//k,k,W//k,k,-1).transpose(0,2,1,3,4).reshape(H//k,W//k,k*k,-1)
def cuadro(p,k):
    c=np.array(Image.open(p+'.png').convert('RGBA')).astype(np.float32); n=np.array(Image.open(p+'_n.png').convert('RGB')).astype(np.float32); hz=os.path.exists(p+'_z.png')
    C,N=red(c,k),red(n,k); al=(C[...,3:]>127).astype(np.float32); cnt=al.sum(2); den=cnt[...,0]>=(k*k*.33); m=np.maximum(cnt,1); col=(C[...,:3]*al).sum(2)/m; nor=(N*al).sum(2)/m
    if hz:
        Z=red(np.array(Image.open(p+'_z.png').convert('L')).astype(np.float32),k); zz=np.where(den,np.where(al[...,0]>0,Z[...,0],0).sum(2)/m[...,0],255); ln=np.zeros_like(den)
        for dy,dx in ((0,1),(0,-1),(1,0),(-1,0)):
            v=np.roll(zz,(-dy,-dx),(0,1)); dv=np.roll(den,(-dy,-dx),(0,1)); u=np.roll(zz,(dy,dx),(0,1)); du=np.roll(den,(dy,dx),(0,1)); ln|=den&dv&((v-zz-np.where(du,np.maximum(0,zz-u),0))>7)
        col[ln&~(nor[...,2]>225)]*=.62
    o=np.zeros(den.shape+(4,),np.uint8); o[...,:3]=np.clip(col,0,255); o[...,3]=den*255; o[~den]=0
    q=np.zeros(den.shape+(3,),np.uint8); q[...]=np.clip(nor+.5,0,255); q[~den]=(128,128,0); return o,q
def arma(ident,carp,v,k,colores=120):
    suf,R,K=V[v][:3] if v in V else v; F=[cuadro('%s/f_%d_%d'%(carp,r,c),k) for r in range(R) for c in range(K)]
    al=np.max([f[0][...,3] for f in F],0); ys,xs=np.where(al>0); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1; w,h=x1-x0,y1-y0
    if w*K>=16384: assert K%2==0; R,K=R*2,K//2      # (el webp no pasa de 16383 de ancho: la vuelta de los grandes, en dos filas)
    A=np.zeros((h*R,w*K,4),np.uint8); N=np.zeros((h*R,w*K,3),np.uint8)
    for i,(o,q) in enumerate(F): r,c=divmod(i,K); A[r*h:r*h+h,c*w:c*w+w]=o[y0:y1,x0:x1]; N[r*h:r*h+h,c*w:c*w+w]=q[y0:y1,x0:x1]
    on=A[...,3]>0; px=A[on][:,:3]                                                  # LA PALETA sale solo de lo pintado
    pal=Image.fromarray(px.reshape(1,-1,3)[:, :min(len(px),4000000)]).quantize(colores,method=Image.MEDIANCUT,kmeans=2,dither=0); C=np.array(Image.fromarray(px.reshape(1,-1,3)).quantize(palette=pal,dither=0).convert('RGB'))[0]; A[on,:3]=C
    n=N.astype(np.float32); G=np.zeros_like(N); G[...,:2]=np.round(n[...,:2]/255*14)*18; G[...,2]=np.where(n[...,2]>225,15,np.minimum(12,np.round(n[...,2]/17)))*17; G[~on]=0
    nom=S+'/lote/av/'+ident.replace('/','__'); kw=dict(format='WEBP',lossless=True,quality=80,method=4,exact=False); assert max(A.shape)<16384,(ident,A.shape)
    Image.fromarray(A,'RGBA').save(nom+'.webp',**kw); Image.fromarray(G,'RGB').save(nom+'_n.webp',**kw)
    json.dump(dict(fw=int(al.shape[1]),x=int(x0),y=int(y0),w=int(w),h=int(h),k=K,v=suf),open(S+'/lote/fichas/'+ident.replace('/','__')+'.json','w'))
    return (os.path.getsize(nom+'.webp')+os.path.getsize(nom+'_n.webp'))//1024
def uno(t):
    ident,m,v,c,e=t; f=ident.replace('/','__'); t0=time.time()
    if os.path.exists(S+'/lote/fichas/'+f+'.json') and '--forzar' not in sys.argv: return 'OK ya estaba'
    suf,R,K,fw,k=V[v]; fw=round(fw*(min(e,1.5) if v in('ras','rastonel') else e)); O=S+'/horno/out/L_'+f; log=S+'/lote/log/'+f+'.log'
    try:
        env=dict(os.environ,LUZ='1',DET_LINEA='0.028',DET_OSCURO='0.66',DET_TAPA='0.78'); a=['nice','-n','10','/opt/homebrew/bin/blender','--background','--factory-startup','--python','hornear.py','--','--modelo',m,'--vista',v,'--out',O,'--px',str(fw*k)]
        if c: a+=['--capa',c]
        if not (os.path.exists(log) and 'HORNEADO' in open(log,errors='ignore').read() and len([x for x in os.listdir(O) if x.endswith('_n.png')])>=R*K):   # (ya horneada: solo se arma)
            with open(log,'w') as g: subprocess.run(a,cwd=B,env=env,stdout=g,stderr=subprocess.STDOUT,timeout=1500)
        assert 'HORNEADO' in open(log,errors='ignore').read(),'sin HORNEADO'
        kb=arma(ident,O,v,k); r='OK %s %d KB %.0f s'%(ident,kb,time.time()-t0)
    except Exception as x: r='FALLA %s %r'%(ident,x)
    print(r,flush=True); return r
if __name__=='__main__':
    n=int(sys.argv[1]); f=re.compile(sys.argv[2] if len(sys.argv)>2 else '.'); T=[t for t in trabajos() if f.search(t[0]) and ('--forzar' in sys.argv or not os.path.exists(S+'/lote/fichas/'+t[0].replace('/','__')+'.json'))]
    ORD=['fino','base','ras','empinada','cobra','vuelta','media','rasvert','rastonel','tonelv','tonelp','esquive','invras','vertras','escalera']
    # primero el Skyhawk entero (para mirar todas las piruetas), despues el cuerpo de todos los aviones, despues lo que cuelga, al final las pinturas
    def orden(t):
        i=t[0]; cu='/sheet' in i; return (0 if i.startswith('a4-skyhawk/sheet') else 1 if cu else 2 if i.startswith('a4-skyhawk/carga') else 3 if '/skin_' not in i else 4, ORD.index(t[2]))
    T.sort(key=orden)
    if '--mitad' in sys.argv: T=T[:len(T)//2]
    print(len(T),'trabajos',flush=True)
    if '--lista' in sys.argv: sys.exit()
    with ProcessPoolExecutor(n) as ex: R=list(ex.map(uno,T))
    print('TERMINO',sum(r.startswith('OK') for r in R),'bien',sum(r.startswith('FALLA') for r in R),'fallas')

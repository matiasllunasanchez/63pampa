import numpy as np; from scipy import ndimage as nd; from PIL import Image, ImageDraw
W,H=3840,2160; U=W/480   # U = pixeles por unidad del juego
yy,xx=np.mgrid[0:H,0:W].astype('f4')
R=np.random.default_rng
def s2(a): return np.where(a<=.0031308,a*12.92,1.055*np.maximum(a,1e-9)**(1/2.4)-.055).astype('f4')
def hx(h): h=h.lstrip('#'); return np.array([int(h[i:i+2],16)/255 for i in (0,2,4)],'f4')
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def ruido(px,sem,oct=1):   # ruido de pantalla, 0..1, `px` = tamaño de la mancha
    r=0;t=0
    for o in range(oct):
        p=px/2**o; h,w=int(H/p)+4,int(W/p)+4; g=R(sem+o*17).random((h,w)).astype('f4'); z=nd.zoom(g,((H+2*p)/h/1.0/ (1) if 0 else p,p),order=1 if p<3 else 3)[:H,:W] if p>=1.5 else R(sem+o).random((H,W)).astype('f4')
        r=r+z*.5**o; t+=.5**o
    return np.clip(r/t,0,1)
_G=R(5).random((512,512)).astype('f4'); _G=nd.gaussian_filter(_G,.6,mode='wrap'); _G=(_G-_G.min())/(_G.max()-_G.min())
def nmundo(u,v,of=0): return nd.map_coordinates(_G,[(v+of*37.3)%512,(u+of*91.7)%512],order=1,mode='grid-wrap')
KC,KM,KT,KO,KF,KH,KE=1,2,3,4,5,6,7   # cielo, mar, tierra, objeto, fuego, humo/nube, espuma
class Mundo:
    def __init__(s): 
        s.col=np.zeros((H,W,3),'f4'); s.ton=np.ones((H,W),'f4'); s.kind=np.full((H,W),KC,'u1'); s.oid=np.zeros((H,W),'i4'); s.nrm=np.zeros((H,W,3),'f4'); s.dep=np.full((H,W),1e5,'f4'); s.emi=np.zeros((H,W),'f4'); s.gr=np.ones((H,W),'f4'); s.lin=[]; s.nob=1; s.trazo=np.zeros((H,W),'f4'); s.luz=np.zeros((H,W),'f4')
    # las coordenadas del juego, con el mundo inclinado `rol` grados
    def camara(s,alto,hor=96,rol=0,foco=135): 
        c,k=np.cos(np.radians(rol)),np.sin(np.radians(rol)); X=xx/U-240; Y=yy/U-hor; s.gx=X*c+Y*k; s.gy=-X*k+Y*c; s.alto=alto; s.foco=foco; return s
    def cielo(s,arr,sol=None,rsol=9):
        t=np.clip(-s.gy/110,0,1); q=[hx(c) for c in arr]; n=len(q)-1; f=t*n; i=np.minimum(f.astype(int),n-1); f=(f-i)[...,None]; q=np.stack(q); s.col[:]=q[i]*(1-f)+q[i+1]*f; s.ton[:]=.80+.20*(1-t)
        if sol is not None:
            d=np.hypot(s.gx-sol[0],s.gy-sol[1]); s.luz=np.maximum(s.luz,np.exp(-(d/38)**1.1)); m=d<rsol; s.emi[m]=1; s.col[m]=hx('#fff8dc'); s.ton[m]=1; s.sol=sol
    def bolas(s,C,kind,col,sol=(-.45,-.7,.55),amp=14,mancha=60,sem=1,dep=9e4,osc=None,recorta=None,deforma2=5):
        """Nubes, humo y fuego: bolas con volumen, una adelante de la otra. C = [(x,y,rx,ry)] en unidades del juego, ya inclinadas."""
        Z=np.full((H,W),-1e9,'f4'); N=np.zeros((H,W,3),'f4'); I=np.zeros((H,W),'i4'); Q=np.zeros((H,W),'f4')
        for k,c in enumerate(C):
            x,y,rx,ry=[v*U for v in c[:4]]; pr=(c[4] if len(c)>4 else 0)*U; x0,x1,y0,y1=max(0,int(x-rx)),min(W,int(x+rx)+1),max(0,int(y-ry)),min(H,int(y+ry)+1)
            if x1<=x0 or y1<=y0: continue
            a=(xx[y0:y1,x0:x1]-x)/rx; b=(yy[y0:y1,x0:x1]-y)/ry; r2=a*a+b*b; m=r2<1; z=np.sqrt(np.maximum(0,1-r2)); zz=pr+z*min(rx,ry); g=m&(zz>Z[y0:y1,x0:x1])
            Z[y0:y1,x0:x1][g]=zz[g]; I[y0:y1,x0:x1][g]=k+1; n=np.stack([a,b,z],-1); N[y0:y1,x0:x1][g]=n[g]; Q[y0:y1,x0:x1][g]=(c[5] if len(c)>5 else 0)
        dx=(ruido(mancha*4,sem*3,2)-.5)*2*amp*U/8*3+(ruido(mancha,sem*5+1,3)-.5)*2*deforma2*U/8*3; dy=(ruido(mancha*4,sem*7+2,2)-.5)*2*amp*U/8*3+(ruido(mancha,sem*11+3,3)-.5)*2*deforma2*U/8*3
        q=[np.clip(yy+dy,0,H-1).astype('i4'),np.clip(xx+dx,0,W-1).astype('i4')]; I=I[q[0],q[1]]; N=N[q[0],q[1]]; Z=Z[q[0],q[1]]; Q=Q[q[0],q[1]]
        m=I>0
        if recorta is not None: m&=recorta
        L=np.array(sol)/np.linalg.norm(sol); t=np.clip(.5+.5*(N@L),0,1); t=nd.gaussian_filter(t*m,3)/np.maximum(nd.gaussian_filter(m.astype('f4'),3),.01)
        return m,t,N,Z,I,Q
    def nube(s,C,claro='#ffffff',**k):
        m,t,N,Z,I,Q=s.bolas(C,KH,claro,**k); s.col[m]=hx(claro); s.ton[m]=t[m]*.75+.25; s.kind[m]=KH; s.nob+=1; s.oid[m]=s.nob*10000; s.nrm[m]=0; s.dep[m]=k.get('dep',9e4); s.emi[m]=0; s.gr[m]=.7; s.marca(m,Z,.45); return m
    def humo(s,C,claro='#4a4650',**k):
        m,t,N,Z,I,Q=s.bolas(C,KH,claro,**k); s.col[m]=hx(claro); s.ton[m]=t[m]*.8; s.kind[m]=KH; s.nob+=1; s.oid[m]=s.nob*10000; s.nrm[m]=0; s.dep[m]=k.get('dep',50); s.emi[m]=0; s.gr[m]=.9; s.marca(m,Z,.8); return m
    def fuego(s,C,**k):   # Q = 0 fuego .. 1 humo
        m,t,N,Z,I,Q=s.bolas(C,KF,'#ff8a1e',**k); cal=np.clip(t*1.15-.10-Q*.9+(ruido(90,77,3)-.5)*.45,0,1)
        r=[hx(c) for c in ('#3a2a30','#7a2a1c','#d9481a','#ff8a1e','#ffc53a','#fff2b0')]; B=[.10,.24,.42,.60,.78]; i=np.digitize(cal,B); s.col[m]=np.stack(r)[i][m]; s.ton[m]=np.clip(cal*1.1,0,1)[m]; s.kind[m]=KF; s.emi[m]=(cal>.24)[m]; s.nob+=1; s.oid[m]=s.nob*10000; s.nrm[m]=0; s.dep[m]=k.get('dep',45); s.gr[m]=1; s.marca(m,Z,.6)
        f=nd.gaussian_filter((m&(cal>.42)).astype('f4')[::8,::8],22); s.luz=np.maximum(s.luz,np.clip(nd.zoom(f,8,order=1)[:H,:W]*1.3,0,1)); s.fc=cal; return m
    def marca(s,m,Z,gr):   # los pliegues de adentro de una nube
        e=(np.abs(Z-np.roll(Z,2,0))+np.abs(Z-np.roll(Z,2,1)))>U*1.6; e&=m&nd.binary_erosion(m,iterations=4); s.trazo=np.where(m,0,s.trazo); s.trazo=np.maximum(s.trazo,e*gr)
    def costa(s,alt,sem,col,dep=8e4):   # las islas del horizonte
        n=nmundo(s.gx/26+sem*13,np.full_like(s.gx,sem*7.7))*.6+nmundo(s.gx/7+sem*3,np.full_like(s.gx,sem*3.1+40))*.28+nmundo(s.gx/2.4,np.full_like(s.gx,sem*5.1+90))*.12
        h=alt*np.clip((n-.38)*2.4,0,1); m=(s.gy<=0)&(-s.gy<h); s.col[m]=hx(col); s.ton[m]=(.45+.4*nmundo(s.gx/3+s.gy*.8,s.gy*.5,3))[m]; s.kind[m]=KT; s.nob+=1; s.oid[m]=s.nob*10000; s.dep[m]=dep; s.gr[m]=.7; s.nrm[m]=0; s.trazo[m]=0
    def mar(s,col,esc=1.0,brillo=1.0,sol=True):
        m=s.gy>0; g=np.maximum(s.gy,.15); z=s.alto*s.foco/g; x=s.gx*z/s.foco; k=esc*16/s.alto; u,v=x*k,z*k; pie=z*k/s.foco*(z/s.alto)/1.0   # lo que mide un pixel en profundidad
        t=0;w=0
        for a,b,am,o in ((60,20,1.0,1),(24,8,.9,2),(10,3.2,.75,3),(4.2,1.3,.55,4),(1.8,.6,.35,5)):
            f=np.clip(1.6-pie/(b*.9),0,1); r=1-np.abs(2*nmundo(u/a+.15*v/a,v/b,o)-1); r=r**1.4; t=t+am*f*r; w=w+am*f*.5
        t=np.where(w>.05,t/np.maximum(w,.05)*.5,.5); lej=ss(24,2,s.gy); t=t*(1-lej)+lej*(.40+.42*nmundo(s.gx/70+s.gy*.2,s.gy/1.7,6)); s.ola=t
        if sol and hasattr(s,'sol'): 
            an=np.maximum(3,6+s.gy*.16); q=np.exp(-((s.gx-s.sol[0])/an)**2)*brillo; t=t+q*.42*(.35+1.0*ss(.35,.75,t)); s.reflejo=q
        s.col[m]=hx(col); s.ton[m]=np.clip(t,0,1)[m]; s.kind[m]=KM; s.oid[m]=1; s.nrm[m]=0; s.dep[m]=z[m]; s.emi[m]=0; s.gr[m]=.5; s.trazo[m]=0
    def pega(s,n,cx=None,cy=None,ancho=None,cajax=1040,dep=20,gr=1.0,kind=KO,pos=False,gira=0,fant=0,saca=None):
        """Un modelo de Blender: entero (la escena) o chico (avion, misil), centrado en (cx, cy) y con `ancho` unidades."""
        d=np.load(f'buf/{n}.npz'); D={k:d[k] for k in ('alb','nrm','id','lit','a')}; 
        if pos: D['pos']=d['pos']
        if cx is not None:
            e=cajax/(ancho*U); L=int(1800/e); a=np.radians(gira); j,i=np.mgrid[0:L,0:L]-L/2; ii=(i*np.cos(a)+j*np.sin(a))*e+D['a'].shape[1]/2; jj=(-i*np.sin(a)+j*np.cos(a))*e+D['a'].shape[0]/2; q=(np.clip(jj,0,D['a'].shape[0]-1).astype(int),np.clip(ii,0,D['a'].shape[1]-1).astype(int)); D={k:v[q] for k,v in D.items()}
            x0,y0=int(cx*U-L/2),int(cy*U-L/2); sl=(slice(max(0,y0),min(H,y0+L)),slice(max(0,x0),min(W,x0+L))); ds=(slice(sl[0].start-y0,sl[0].stop-y0),slice(sl[1].start-x0,sl[1].stop-x0)); D={k:v[ds] for k,v in D.items()}
        else: sl=(slice(0,H),slice(0,W))
        m=D['a']; 
        if saca is not None: m=m&saca(D)
        if fant: s.fantasma=getattr(s,'fantasma',np.zeros((H,W),'f4')); q=nd.gaussian_gradient_magnitude(D['a'].astype('f4'),1.5)>.12; s.fantasma[sl]=np.maximum(s.fantasma[sl],np.maximum(q*1.0,D['a']*.35)*fant); return
        s.nob+=1; i=D['id']; o=(s.nob*10000+np.round(i[...,0])*31+np.round(i[...,1])).astype('i4'); emi=i[...,2]>1.5
        for A,v in ((s.col,s2(np.clip(D['alb'],0,1))),(s.ton,np.clip(D['lit'],0,1)),(s.oid,o),(s.nrm,D['nrm']*2-1),(s.emi,emi.astype('f4'))): A[sl][m]=v[m]
        s.kind[sl][m]=kind; s.dep[sl][m]=dep; s.gr[sl][m]=gr; s.trazo[sl][m]=0; s.ult=(sl,m,D); return D,m
    def pinta(s,f,kind=None,col=None,emi=0,gr=.8,dep=30,ton=1.0):
        """Dibuja con PIL (a la mitad de tamaño y suavizado) y lo mete en el mundo."""
        im=Image.new('L',(W,H),0); f(ImageDraw.Draw(im)); m=np.asarray(im)>127; s.col[m]=hx(col); s.ton[m]=ton; s.kind[m]=kind; s.emi[m]=emi; s.nob+=1; s.oid[m]=s.nob*10000; s.nrm[m]=0; s.dep[m]=dep; s.gr[m]=gr; s.trazo[m]=0; return m
    def bordes(s):
        """Distancia de cada pixel al contorno fuerte y a las lineas finas."""
        o=s.oid//10000; f=(o!=np.roll(o,1,0))|(o!=np.roll(o,1,1)); ob=(s.kind==KO)|(s.kind==KT)
        i=(s.oid!=np.roll(s.oid,1,0))|(s.oid!=np.roll(s.oid,1,1)); d1=(s.nrm*np.roll(s.nrm,1,0)).sum(-1); d2=(s.nrm*np.roll(s.nrm,1,1)).sum(-1); q=(np.minimum(d1,d2)<.80)&ob&(np.abs(s.nrm).sum(-1)>0)
        dz=np.maximum(np.abs(s.dep-np.roll(s.dep,1,0)),np.abs(s.dep-np.roll(s.dep,1,1)))>.12*s.dep; f|=dz&(s.kind==KT)&(s.kind==np.roll(s.kind,1,0))
        f[:3]=0; f[:,:3]=0; i[:3]=0; i[:,:3]=0; q[:3]=0;q[:,:3]=0
        s.df=nd.distance_transform_edt(~f).astype('f4'); s.di=nd.distance_transform_edt(~(i|q|(s.trazo>.3))).astype('f4'); return s

import sys; from estilos import *
rg=R(3)
def cumulos(s,x,y,an,al,n,sem):   # un cumulo: base chata, coronado
    r=R(sem); C=[]
    for i in range(n):
        u=r.uniform(-1,1); h=(1-abs(u)**1.7)*r.random()**.8; rr=al*(.16+.24*r.random())*(1.15-.55*h); C.append((x+u*an,y-h*al,rr*1.25,rr,(1-h)*al*.35))
    return C
def buque():
    s=Mundo().camara(30.5); s.cielo(['#ffd79a','#ffab6e','#e98a78','#9a7396','#5c5a8c'],sol=(0,-22),rsol=7)
    for i,(x,y,a,b) in enumerate(((-150,-58,70,7),(120,-50,90,8),(10,-72,110,7),(200,-78,60,9),(-210,-82,60,8),(-60,-34,60,4),(90,-30,50,3.5))): r=R(50+i); s.nube([(240+x+r.uniform(-1,1)*a,96+y+r.uniform(-1,1)*b*.4,r.uniform(.12,.3)*a,r.uniform(.25,.6)*b,r.random()*3) for _ in range(34)],claro='#ffe9d6',sem=60+i,sol=(.0,.75,.5),amp=9,mancha=70)
    s.costa(17,2,'#6d5f7e'); s.mar('#4b5a78',brillo=1.3)
    flak(s,((60,60,9),(92,38,7),(330,52,10),(372,34,7),(300,84,6),(405,74,9),(140,70,5)),dep=300)
    D,m=s.pega('buque',dep=60,gr=.8,saca=lambda D:D['alb'].min(-1)<.80); n=s.nrm; s.ton[m]=np.where((n[...,2]>.45)|(n[...,0]<-.35),.62+.3*(s.ton>.2),.33)[m]; espuma(s)
    pique(s,((150,226,20),(206,238,15),(372,222,17),(66,196,11))); trazas(s,(((196,128),(268,196)),((330,126),(262,205))))
    s.pega('avi',236,113,64,dep=16,gr=1.0); return s
def flak(s,L,dep=70):
    for i,(x,y,r) in enumerate(L): q=R(90+i); s.humo([(x+q.normal()*r*.5,y+q.normal()*r*.4,r*q.uniform(.22,.5),r*q.uniform(.22,.46),q.random()*r*.5) for _ in range(34)],claro='#5a5058',sem=120+i,dep=dep,amp=2,deforma2=1.6,mancha=26)
def espuma(s):
    # la bigotera y la estela, pegadas a la linea de flotacion
    y0=196/1.0; b=(nmundo(xx/U/5,yy/U/1.4,11)*.6+nmundo(xx/U/1.7,yy/U/.6,12)*.4); X=xx/U; Y=yy/U
    ln=np.interp(X,[96,104,120,160,300,420,446,480],[184,187.5,190,194,199,201,198,196]); an=np.interp(X,[96,104,140,300,440,446,480],[.5,4,3.4,2.2,3,9,12]); m=(np.abs(Y-ln)<an*(.25+1.2*b))&(X>97)&(s.kind!=KO); m2=(np.abs(Y-np.interp(X,[104,300,480],[190,216,236]))<np.interp(X,[104,480],[1.6,3.4])*(b*1.9-.35))&(X>104)&(s.kind==KM); m|=m2; s.col[m]=1; s.ton[m]=(b>.35)[m]*1.0; s.kind[m]=KE; s.oid[m]=20000000; s.gr[m]=.3; s.nrm[m]=0
def pique(s,L):
    for i,(x,y,h) in enumerate(L):
        q=R(140+i); s.nube([(x+q.normal()*h*.10*(1+k/11),y-h*k/14,h*.085*(1.3-k/34),h*.10,q.random()*3) for k in np.linspace(0,14,24) for _ in range(4)]+[(x+q.normal()*h*.3,y,h*.2,h*.07,0) for _ in range(6)],claro='#f4fbff',sem=150+i,dep=30,amp=2,deforma2=1.8,mancha=22,sol=(-.5,-.5,.5))
def trazas(s,L):
    for (a,b) in L:
        def f(d,a=a,b=b):
            for k in range(5): t=k/5+.03; u=t+.10; w=2+int(7*t); p=[((a[0]+(b[0]-a[0])*v)*U,(a[1]+(b[1]-a[1])*v)*U) for v in (t,u)]; d.line(p,fill=255,width=w)
        s.pinta(f,KO,'#ffb43a',emi=1,gr=.01)
def conc():
    s=Mundo().camara(16); s.cielo(['#dff0f4','#9fc6dc','#5f92bd','#31588c','#1d3364'],sol=(0,-54),rsol=8)
    for i,(x,y,a,b) in enumerate(((-150,-12,60,34),(150,-10,75,40),(-40,-6,40,14),(60,-6,35,12),(230,-14,40,30),(-235,-12,40,28))): s.nube(cumulos(s,240+x,96+y+8,a,b,70,200+i),sem=210+i,sol=(-x/300,-.75,.5),amp=9)
    s.costa(14,5,'#5f7894'); s.mar('#2b5a78',brillo=1.1)
    for k,(dy,an,f) in enumerate(((62,122,.55),(42,104,.75),(24,88,1.0))): s.pega('av0',240,140+dy,an,fant=f)
    # la estela del misil: humo que viene del horizonte y se abre
    P=[(262,93),(330,88),(398,78),(424,62),(400,54)]; q=R(8); C=[]
    for i in range(120): t=(i/120)**1.25; j=t*4; k=min(3,int(j)); f=j-k; x=P[k][0]*(1-f)+P[k+1][0]*f; y=P[k][1]*(1-f)+P[k+1][1]*f; r=1.0+11*t**1.6; C.append((x+q.normal()*r*.35,y+q.normal()*r*.3,r*q.uniform(.5,.95),r*q.uniform(.45,.85),q.random()*r*.5))
    s.nube(C,claro='#f3eee6',sem=230,dep=40,amp=7,mancha=44)
    s.fuego([(393+.92*g,55-.39*g,(1.05-g/34)*5.2,(1.05-g/34)*4.6,4-g*.1,g/70) for g in np.linspace(0,33,26)],sem=235,dep=30,amp=3,deforma2=2,mancha=30)
    s.pega('misil',356,72,82,cajax=1000,dep=12,gr=1.25,gira=203)
    pique(s,((222,176,9),(259,177,9)))
    s.pega('av0',240,134,84,dep=16,gr=1.1)
    # las lineas de concentracion, desde el avion
    a=np.arctan2(yy/U-122,xx/U-240); d=np.hypot((xx/U-240)/1.75,yy/U-122); n=360; i=((a+np.pi)/(2*np.pi)*n); e=np.floor(i).astype(int)%n; q=R(4); L=q.uniform(58,120,n); w=q.uniform(.05,.55,n)*(q.random(n)<.72); f=np.abs(i-np.floor(i)-.5)*2; s.veloz=((f<w[e]*np.clip((d-L[e])/70,0,1)*1.6)&(d>L[e])&(s.kind!=KO)&(s.kind!=KF)).astype('f4'); return s
def matas(s,D,n,sem):
    q=R(sem); im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im); ma=Image.new('L',(W,H)); dm=ImageDraw.Draw(ma); cols=['#8f9a4c','#a8a653','#6d7c3a','#c2b364','#55662f']; P=[]
    for _ in range(n):
        z=17/q.uniform(.02,1.25)**.8+6; x=q.uniform(-1.8,1.8)*z; P.append((z,x))
    T=D['pos']; m=(np.round(D['id'][...,1])==1)
    # de la posicion real del suelo: elegir pixeles al azar del pasto
    Y=(H*.36+(q.random(n)**.75)*H*.64).astype(int); X=q.integers(0,W,n); o=np.argsort(Y)
    for k in o:
        y,x=Y[k],X[k]
        if y>=H or not m[y,x]: continue
        z=-(-T[y,x,1]) if False else T[y,x,1]; h=min(120,2.0*135*U/max(6,abs(z))*.55*q.uniform(.6,1.3)); c=cols[q.integers(5)]
        if h<4: continue
        for b in range(q.integers(4,8)): a=q.uniform(-.7,.7); w=h*.10+1; bx=x+q.uniform(-.35,.35)*h; tx,ty=bx+a*h*.8,y-h*q.uniform(.55,1); p=[(bx-w/2,y),(bx+w/2,y),(tx,ty)]; d.polygon(p,fill=c); dm.polygon(p,fill=1+int(q.integers(1,250)))
    return np.asarray(im)/255.,np.asarray(ma)
def islas():
    s=Mundo().camara(19); s.cielo(['#e6f0e8','#b9dbe6','#82b9dc','#4f8fc9','#2f68ac'],sol=(-150,-120),rsol=1)
    for i,(x,y,a,b) in enumerate(((-120,-4,80,38),(70,-4,100,50),(210,-10,60,40),(-225,-4,50,52),(-20,-2,50,16))): s.nube(cumulos(s,240+x,96+y+4,a,b,90,300+i),sem=310+i,sol=(-.6,-.65,.5),amp=9)
    for i,(x,y,a,b) in enumerate(((-90,-80,90,6),(150,-86,100,5))): r=R(330+i); s.nube([(240+x+r.uniform(-1,1)*a,96+y+r.uniform(-1,1)*b*.5,r.uniform(.12,.3)*a,r.uniform(.2,.5)*b,r.random()*3) for _ in range(30)],sem=340+i,amp=10)
    D,m=s.pega('islas',pos=True,gr=.9); t=(np.round(D['id'][...,1])==1)&m; z=np.abs(D['pos'][...,1]); X=D['pos'][...,0]; s.dep[m]=z[m]
    p=nmundo(X/26,z/20,1)*.55+nmundo(X/9,z/7,2)*.3+nmundo(X/3.2,z/2.4,3)*.15; q=np.stack([hx(c) for c in ('#5a4630','#6c6238','#7d8a42','#97a04e','#b6ac62')]); i=np.digitize(p+(ruido(30,350,2)-.5)*.05,[.38,.45,.56,.66]); s.col[t]=q[i][t]; s.kind[t]=KT; s.ton[t]=np.clip(s.ton*1.35,0,1)[t]; s.gr[t]=.45; far=m&(z>150); s.gr[far]=.35
    c,a=matas(s,D,15000,6); g=(a>0)&t; s.col[g]=c[g]; ce=g&((a%23)<3.2*np.clip((58-z)/40,0,1)); s.oid[ce]=30000000+a[ce].astype(int)//40; s.ton[g]=.8; s.gr[g]=.30
    q=R(12); s.fuego([(214+q.normal()*4,91+q.normal()*2.5,q.uniform(2,5),q.uniform(2,4),q.random()*3,.0) for _ in range(12)]+[(214+q.normal()*4,84-abs(q.normal())*9,q.uniform(3,5.5),q.uniform(2.5,5),0,.95) for _ in range(16)],sem=360,dep=900,amp=5,mancha=30)
    s.pega('avd',240,152,74,dep=16,gr=1.0); return s
def golpe():
    s=Mundo().camara(14,hor=104,rol=-8); s.cielo(['#eaf4f2','#a9d5e6','#6cb0dc','#3f83c4','#2a5a9e'],sol=(18,-46),rsol=8)
    for i,(x,y,a,b) in enumerate(((-190,30,70,34),(170,-22,90,42),(60,-6,60,20),(235,-36,40,40))): s.nube(cumulos(s,240+x,100+y,a,b,80,400+i),sem=410+i,sol=(-.2,-.75,.5),amp=9)
    s.costa(15,9,'#6a86a0'); s.mar('#2b5a78',brillo=1.2)
    q=R(21); cx,cy=172,96; F=[]
    for _ in range(46): a=q.uniform(0,6.283); d=q.random()**.6; F.append((cx+np.cos(a)*d*46-6,cy-8+np.sin(a)*d*30,q.uniform(10,21),q.uniform(9,18),(1-d)*22+q.random()*5,0.0))
    g_=0
    for _ in range(70): F.append((cx-14+q.normal()*27-g_*.0,cy-34-abs(q.normal())*19,q.uniform(6,14),q.uniform(5,12),q.random()*8-8,.7+q.random()*.35))
    for k in range(9):   # brazos que salen del centro
        a=q.uniform(-3.5,.4); L=q.uniform(56,92)
        for j in range(26): t=.45+.55*j/26; r=7.5*(1.15-t); F.append((cx+np.cos(a)*L*t,cy+np.sin(a)*L*t*.8+12*t*t,r,r,4,.15+.75*(t-.45)))
    s.fuego(F,sem=430,dep=60,amp=7,deforma2=3,mancha=46,sol=(.15,.25,.9))
    pique(s,((150,136,30),(178,138,36),(204,137,26)))
    def f(d):
        for _ in range(70): a=q.uniform(-3.6,.5); r0=q.uniform(50,95); L=q.uniform(4,20); g=q.uniform(2,6); d.line([((cx+np.cos(a)*r)*U,(cy+np.sin(a)*r*.85)*U) for r in (r0,r0+L)],fill=255,width=int(g))
    s.pinta(f,KO,'#ffd36a',emi=1,gr=.01,dep=40)
    s.pega('avi',338,64,86,dep=16,gr=1.1,gira=-14); return s
if __name__=='__main__':
    n=sys.argv[1]; s=globals()[n]().bordes(); est=sys.argv[2:] or ['tinta','anime','lapiz']
    AN=dict(buque=dict(sombra='#7a5f9a',luzc='#ffd9a8',mar=('#2a2f55','#4a4a78','#8a6284','#f0a070','#fff0c0'),nubes=('#a8708e','#e8957e','#ffd9a0'),B=(.44,.60,.74,.93),brilloluz=(1,.75,.45)),islas=dict(bruma=('#bcd8e4',1500)),conc=dict(),golpe=dict())[n]
    AC=dict(buque=dict(mar=('#4b4a62','#77697f','#b08f8c','#e8c49a','#f6ecd6'),nubes='#b58a90'),islas=dict(),conc=dict(),golpe=dict())[n]
    if 'tinta' in est: guarda(tinta(s),f'sal/{n}_tinta.png')
    if 'anime' in est: guarda(anime(s,**AN),f'sal/{n}_anime.png')
    if 'lapiz' in est: guarda(acuarela(s,**AC),f'sal/{n}_lapiz.png')

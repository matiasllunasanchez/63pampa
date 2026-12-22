# UNA CABINA POR AVION (22/12/2026, el autor: "que cada cabina de cada avion sea distinta y los indicadores esten DENTRO del
# avion"). AVION=sky|dagger|supere. Usa las piezas de hornear_cabina.py (manos, palanca, tubos) y el diseño va en pixeles
# de mundo (480x270): `rel` = relojes [x, y, radio], `rec` = ventanas donde render/hud.js mete cada placa.
#
#   AVION=supere Blender --background --factory-startup --python tools/blender/hornear_cabinas.py -- --out out/av_supere
#   .venv-art/bin/python3 tools/blender/armar_cabinas.py
#
# LAS REFERENCIAS: SKYHAWK, la foto de un A-4C de museo (Oregon Air and Space Museum, Wikimedia Commons DSC09733; el A-4B
# tenia OTRO tablero, dice la Skyhawk Association, y no se encontro foto). SUPER ETENDARD, la foto de uno SIN modernizar
# (Flickr, JIM Carlier, 53289801560). DAGGER: propuesta de arte, sin fuente. TRAJES: naranja en el A-4C (relato de Isaac
# sobre el de Ureta), verde oscuro en las fotos de Bedacarratz y Mayora. Los GUANTES no tienen fuente (el marron liso se leia
# como piel: verde oliva y grafito).
import bpy, sys, os, json, math, importlib.util
A=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,A)
s=importlib.util.spec_from_file_location('hc',A+'/hornear_cabina.py'); C=importlib.util.module_from_spec(s); s.loader.exec_module(C)
from mathutils import Vector as V
H=C.H; AV=os.environ['AVION']; Z=C.Z_TABLERO; F=135
def X(px,z=-Z): return (px-240)/F*z
def Y(py,z=-Z): return (96-py)/F*z
D={
'sky':dict(panel='#747d80',otro='#5f686b',marco='#1f2325',consola='#1d2022',acol='#4a4c45',manga='#c4571c',manga_s='#8f3c12',guante='#66694f',cuero='#50523d',puno='#1b1c1d',
  # A-4C de museo (foto): chapa gris clara, horizonte en marco cuadrado a la izquierda del centro, ventana cuadrada al lado, altimetro a la izquierda, motor en racimo a la derecha
  rel=dict(adi=(219,205,16.5),altitud=(177,205,13.5),velocidad=(168,236,12.5),mach=(198,237,12.5),gas=(290,201,12.5),nafta=(318,204,11.5),
           canon=(277,238,11.5),temp=(302,230,11),salud=(327,231,10.5),chancha=(346,191,7.5)),
  rec=dict(avisos=(166,166,314,184),zona=(150,253,214,266),pts=(284,253,338,266),squad=(121,192,145,236),rack=(245,190,271,221),piloto=(367,190,395,234),radio=(344,239,472,267)),
  chapas=[(148,160,342,269),(118,186,148,240),(334,180,358,202)]),
'dagger':dict(panel='#56625a',otro='#46514a',marco='#2b3330',consola='#2a322e',acol='#30352f',manga='#6b6646',manga_s='#555138',guante='#666657',cuero='#45453a',puno='#26251f',
  rel=dict(velocidad=(196,206,16),adi=(240,206,19),altitud=(284,206,16),gas=(206,240,14),mach=(274,240,14),
           nafta=(162,200,11.5),salud=(162,227,11.5),temp=(318,200,11.5),canon=(318,227,11.5),chancha=(306,253,8),radar=(345,197,9)),
  rec=dict(avisos=(166,165,314,183),zona=(130,242,186,254),pts=(130,256,186,268),squad=(120,190,145,238),rack=(334,209,356,238),piloto=(367,194,395,238),radio=(344,242,472,268)),
  chapas=[(114,160,366,269),(328,186,362,241)]),
'supere':dict(panel='#30363a',otro='#22272a',marco='#1a1e21',consola='#1c2023',acol='#26292b',manga='#46503a',manga_s='#323a2b',guante='#4b4d50',cuero='#303235',puno='#15171a',
  # SUE sin modernizar (foto): tablero negro, bola y vuelo a la izquierda, visor al centro con su botonera debajo, motor en columnas chicas, radar grande con capucha a la derecha y el rumbo debajo
  rel=dict(adi=(186,204,16),salud=(154,204,10.5),altitud=(166,236,12.5),velocidad=(197,236,12.5),gas=(225,206,10.5),nafta=(251,206,10.5),canon=(268,237,10.5),
           mach=(294,239,12),chancha=(321,237,8),radar=(303,198,20)),
  rec=dict(avisos=(148,164,262,180),zona=(124,253,186,266),pts=(284,254,338,267),squad=(114,198,139,244),rack=(344,192,364,224),piloto=(374,192,401,234),radio=(346,242,472,268)),
  chapas=[(110,160,342,269),(340,186,370,240)])}[AV]
C.MANGA,C.MANGA_SOMBRA=D['manga'],D['manga_s']; mz=lambda a,b,t:'#'+''.join('%02x'%round(int(a[k:k+2],16)*(1-t)+int(b[k:k+2],16)*t) for k in(1,3,5))
C.GUANTE,C.GUANTE_LUZ,C.GUANTE_SOMBRA=D['guante'],mz(D['guante'],'#ffffff',.05),mz(D['guante'],D['cuero'],.55); C.COSTURA=mz(D['cuero'],'#000000',.55); C.PUÑO=D['puno']
# LAS MANOS DE LAS CABINAS (22/12, el autor: "parecen manos de hueso" y despues "parecen salchichas"). Ni tendones ni tubos: un
# ESQUELETO de verdad (cinematica directa: largo de cada falange, apertura y flexion de cada nudillo) con carne de seccion
# aplanada que se ensancha en la coyuntura y se afina hacia la punta. La luz va por PLANOS (`luz_guante`), como el cuero.
# Referencias: Wikimedia Commons "Throttleq.jpg", "Broomstick Grip.jpg" y "Two pairs of mens leather gloves from Randers Handsker.jpg".
# En el marco de la mano: x hacia el pulgar, y de la muñeca a los dedos, z hacia el dorso; el origen es la muñeca. En metros.
#   (nudillo, largos de las falanges, ancho relativo)
DEDOS=dict(indice=((.0270,.0880,.0010),(.0440,.0270,.0235),1.0),mayor=((.0055,.0925,.0035),(.0490,.0305,.0245),1.03),
           anular=((-.0155,.0870,.0015),(.0450,.0285,.0240),.97),meñique=((-.0345,.0765,-.0035),(.0350,.0215,.0215),.86))
def loft(bm,est,n=18,expo=2.5):
    """Un tubo cerrado de seccion superelipse por `est` = [(centro, u, v, ru, rv)], adentro de un bmesh."""
    an=[]
    for c,u,v,a,b in est:
        f=[]
        for k in range(n):
            t=2*math.pi*k/n; co,si=math.cos(t),math.sin(t)
            f.append(bm.verts.new(c+u*(math.copysign(abs(co)**(2/expo),co)*a)+v*(math.copysign(abs(si)**(2/expo),si)*b)))
        an.append(f)
    nue=[]
    for A,B in zip(an,an[1:]):
        for k in range(n): nue.append(bm.faces.new((A[k],A[(k+1)%n],B[(k+1)%n],B[k])))
    nue+=[bm.faces.new(an[0][::-1]),bm.faces.new(an[-1])]; C.bmesh.ops.recalc_face_normals(bm,faces=nue)
def hueso_blando(bm,J,lado,perfil):
    """La carne de una cadena de coyunturas `J`: `perfil`[k] = (medio ancho, medio alto) en la coyuntura y en el medio de la falange que sigue."""
    est=[]; D=[(b-a).normalized() for a,b in zip(J,J[1:])]
    def anillo(c,d,a,b): u=(lado-d*d.dot(lado)).normalized(); est.append((c,u,d.cross(u).normalized(),a,b))
    for k,d in enumerate(D):
        a,b,L=J[k],J[k+1],(J[k+1]-J[k]).length; (w0,h0),(wm,hm),(w1,h1)=perfil[2*k],perfil[2*k+1],perfil[2*k+2]
        anillo(a,d if k==0 else (D[k-1]+d).normalized(),w0,h0)
        for t,w,h in((.22,w0*.6+wm*.4,h0*.6+hm*.4),(.5,wm,hm),(.80,w1*.7+wm*.3,h1*.7+hm*.3)): anillo(a+d*L*t,d,w,h)
    d=D[-1]; e=J[-1]; w,h=perfil[-1]
    for s,q in((0,1),(.0030,.90),(.0054,.66),(.0066,.34)): anillo(e+d*s,d,w*q,h*q)
    loft(bm,est)
def mano(raiz,O,X,Y,Z,flex,abre,pulgar,atras,nombre):
    O,X,Y,Z=V(O),V(X).normalized(),V(Y).normalized(),V(Z).normalized(); P=lambda x,y,z:O+X*x+Y*y+Z*z; masa=C.Masa(); bm=masa.bm
    for n,((x,y,z),L,g) in DEDOS.items():
        ab=math.radians(abre[n]); f=0; J=[P(x,y,z)]; ad=Y*math.cos(ab)+X*math.sin(ab)
        for l,a in zip(L,flex[n]): f+=math.radians(a); J.append(J[-1]+(ad*math.cos(f)-Z*math.sin(f))*l)
        lado=X*math.cos(ab)-Y*math.sin(ab)
        pf=[(.0108,.0112),(.0094,.0098),(.0101,.0104),(.0088,.0089),(.0091,.0089),(.0082,.0078),(.0066,.0060)]
        hueso_blando(bm,J,lado,[(a*g,b*g) for a,b in pf])
        masa.elip(J[0]+Z*.0010+Y*.001,(.0112*g,.0115*g,.0108*g),(X,Y,Z)); q=J[1]; o=((J[1]-J[0]).normalized()-(J[2]-J[1]).normalized())
        if o.length>.05: masa.elip(q+o.normalized()*.0014,(.0094*g,)*3)                   # la rodilla del dedo
        loft(bm,[(J[0]-Y*s-Z*(.0045+s*.02)-X*(x*s*5),X,Z,w*g,.0095) for s,w in((-.002,.0100),(.012,.0105),(.030,.0110))])   # la raiz, metida en el dorso
    # LA PALMA: una cuña ancha adelante y angosta en la muñeca, casi plana arriba
    loft(bm,[(P(x,y,z),X,Z,w,h) for x,y,z,w,h in((0,-.004,-.004,.0285,.0205),(0,.014,-.004,.0305,.0205),(-.001,.036,-.0055,.0365,.0185),(-.002,.060,-.0065,.0415,.0160),(-.003,.078,-.0080,.0420,.0125),(-.003,.088,-.0090,.0380,.0085))],n=32,expo=2.7)
    masa.elip(P(-.027,.032,-.013),(.0140,.0280,.0135),(X,Y,Z))
    T=[P(*p) for p in pulgar]; d=(T[-1]-T[-2]).normalized(); lado=d.cross((T[1]-T[0]).cross(Z)).normalized() if False else (Z.cross(d)).normalized()
    hueso_blando(bm,T,lado,[(.0165,.0150),(.0150,.0145),(.0122,.0120),(.0104,.0102),(.0114,.0108),(.0104,.0092),(.0076,.0062)])
    loft(bm,[(T[1]*(1-t)+P(.026,.070,-.010)*t,Y,Z,.0120-.003*t,.0085-.002*t) for t in(0,.35,.7,1)])           # la piel entre el pulgar y el indice
    a=V(atras).normalized(); u=(X-a*a.dot(X)).normalized(); v=a.cross(u).normalized()
    loft(bm,[(O+a*s,u,v,w,h) for s,w,h in((-.006,.0285,.0205),(.004,.0300,.0230),(.014,.0325,.0290),(.022,.0325,.0300))],n=32,expo=2.2)   # el puño del guante
    ob=masa.cerrar(nombre,raiz,MATS(),lambda p,n:0,voxel=.0009,suave=5,factor=.5); luz_guante(ob)
TONOS=((.30,.34,.44),(.50,.52,.60),(.74,.75,.79),(1.0,1.0,1.0),(1.24,1.21,1.14),(1.62,1.56,1.44))
def MATS():
    b=[int(D['guante'][k:k+2],16) for k in(1,3,5)]
    return [H.mat_emisivo('guante_%d'%i,'#'+''.join('%02x'%min(255,round(c*q)) for c,q in zip(b,t))) for i,t in enumerate(TONOS)]
LUZ=V((-.30,.86,.42)).normalized()
def luz_guante(ob,vueltas=45):
    """LA LUZ DEL CUERO, en seis tonos cortados: el plano que mira arriba, claro; el de costado, medio; lo hundido respecto de la malla
    alisada (entre dedos, en el pliegue del pulgar), oscuro; y un brillo corto en las coyunturas."""
    import numpy as np
    me=ob.data; n=len(me.vertices); lee=lambda a:(lambda q:(me.vertices.foreach_get(a,q),q.reshape(-1,3))[1])(np.empty(n*3)); p,no=lee('co'),lee('normal')
    e=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',e); e=e.reshape(-1,2); g=np.bincount(e.ravel(),minlength=n)[:,None]
    def alisa(q,v):
        for _ in range(v): a=np.zeros_like(q); np.add.at(a,e[:,0],q[e[:,1]]); np.add.at(a,e[:,1],q[e[:,0]]); q=q*.4+a/g*.6
        return q
    nn=alisa(no,9); nn/=np.linalg.norm(nn,axis=1)[:,None]; h=((alisa(p,vueltas)-p)*no).sum(1); ojo=-p/np.linalg.norm(p,axis=1)[:,None]
    m=ojo+np.array(LUZ); m/=np.linalg.norm(m,axis=1)[:,None]; dif=np.clip((nn*np.array(LUZ)).sum(1),-1,1); br=np.clip((nn*m).sum(1),0,1)
    val=.46+.50*dif-np.clip(h-.00006,0,1)*820+np.clip(-h-.0002,0,.0006)*170; bri=(br>.978)&(h<-.00035)
    for f in me.polygons:
        i=list(f.vertices); v=val[i].mean(); f.material_index=5 if bri[i].mean()>.5 and v>.7 else 0 if v<.14 else 1 if v<.34 else 2 if v<.58 else 3 if v<.86 else 4
def manos(raiz,K,lado):
    mg={n:K['mat_cel']('mano_'+n,c,degrade=True) for n,c in(('guante',C.GUANTE),('costura',C.COSTURA),('manga',C.MANGA),('manga_s',C.MANGA_SOMBRA),('puño',C.PUÑO))}; mg['metal']=K['mat_cel']('mano_metal',C.METAL)
    if lado=='izq':   # apoyada sobre el acelerador, los dedos relajados por encima y el pulgar en el boton
        X=V((.985,0,-.17)); Y=V((.10,.40,-.91)); Y=(Y-X*(X.dot(Y)/X.dot(X))).normalized(); X=X.normalized(); Z=X.cross(Y).normalized(); c=V(C.ACEL_C)
        O=c-Y*.086+Z*.0335-X*.004; E=V((-.30,-.47,.03))
        mano(raiz,O,X,Y,Z,dict(indice=(27,42,26),mayor=(31,44,26),anular=(34,46,26),meñique=(34,48,26)),dict(indice=9,mayor=1,anular=-7,meñique=-16),
             ((.018,.016,-.012),(.043,.040,-.017),(.056,.060,-.012),(.0605,.0745,-.003)),E-O,'mano_i')
        C.antebrazo(raiz,mg,O,E,X,Z,bolsillo=True)
    else:             # el puño cerrado en la palanca, visto desde arriba: el indice abraza y el pulgar cruza al boton
        X=V(C.PALANCA_EJE).normalized(); Y=V((-.30,0,-.95)); Y=(Y-X*X.dot(Y)).normalized(); Z=Y.cross(X).normalized(); c=V(C.PALANCA_C)
        O=c-Y*.078+Z*.036-X*.004; E=V((.36,-.63,-.06))
        mano(raiz,O,X,Y,Z,dict(indice=(48,78,40),mayor=(62,88,45),anular=(64,90,45),meñique=(66,90,45)),dict(indice=3,mayor=0,anular=-2,meñique=-4),
             ((.018,.020,-.016),(.038,.044,-.044),(.049,.067,-.057),(.060,.084,-.051)),E-O,'mano_d')
        C.antebrazo(raiz,mg,O,E,X,Z)
C.manos=manos
C.ACEL_C=(-0.372,-0.268,-0.365); C.PALANCA_C=(0.0,-0.462,-0.415)
def rect(r,px,mat,z=0.0,alto=0.004,bisel=0.002,nom='rec'):
    d=-Z-z; x0,x1=X(px[0],d),X(px[2],d); y0,y1=Y(px[1],d),Y(px[3],d)
    return C.bloque(nom,r,mat,((x0+x1)/2,(y0+y1)/2,-d-alto/2),(x1-x0,y0-y1,alto),bisel=bisel)
PUESTOS=[]
def tornillo_i(r,m,px,py,z=.004,k=1.0):
    # EL TORNILLO DE UN INDICADOR (22/12, el autor: "le faltan tornillos o remaches a los indicadores"): el avellanado oscuro, la
    # cabeza y la ranura, cada una girada distinto. `k` = tamaño. Nunca dos encimados
    if any(math.hypot(px-a,py-b)<4.4 for a,b in PUESTOS): return
    PUESTOS.append((px,py))
    d=-Z-z; x,y,u=X(px,d),Y(py,d),d/F; a=(px*7.3+py*3.1)%math.pi
    C.cilindro_z('torn_h',r,m['hueco'],(x,y,-d),1.75*u*k,.0016,seg=16); C.cilindro_z('torn_c',r,m['cabeza'],(x,y,-d+.0016),1.25*u*k,.0024,seg=16)
    C.placa('torn_s',r,m['hueco'],V((x,y,-d+.0031)),V((math.cos(a),math.sin(a),0)),V((-math.sin(a),math.cos(a),0)),V((0,0,1)),(2.3*u*k,.52*u*k,.0008),bisel=0)
def libre(px,py,yo):
    # que el tornillo caiga en chapa: ni sobre otro reloj ni sobre otra ventana
    en=lambda p,q:p[0]-q<px<p[2]+q and p[1]-q<py<p[3]+q
    return any(en(p,-1.5) for p in D['chapas']) and not any(n!=yo and math.hypot(px-c[0],py-c[1])<c[2]*1.13+1.6 for n,c in D['rel'].items()) and not any(n!=yo and en(p,3.6) for n,p in D['rec'].items())
def reloj(l,r,m,c):
    d=-Z-0.0075; x,y,R=X(c[0],d),Y(c[1],d),c[2]/F*d
    C.cilindro_z('aro',r,m['bisel'],(x,y,Z+.004),R*1.13,.010,seg=36); C.cilindro_z('esfera',r,m['esfera'],(x,y,Z+.0095),R,.002,seg=36)
    for k in range(4):                                   # la brida: cuatro tornillos en cuadro, como en un tablero de verdad
        a=math.pi/4+k*math.pi/2; px,py=c[0]+math.cos(a)*(c[2]*1.13+2.6),c[1]+math.sin(a)*(c[2]*1.13+2.6)
        if libre(px,py,l) and not(l=='radar' and AV=='supere'): tornillo_i(r,m,px,py)   # (el radar los lleva en su marco)
def reloj_pulsera(r,mg,K,W,E):
    d=(E-W).normalized(); p=W+d*0.066+V((0,-1,0))*0.004; u,v=C.ejes_de(d)
    C.tubo_libre('malla',r,mg('goma','#1b1a18'),[(p+d*s,u,v,.0445,.0420) for s in (-.0055,.0055)],n=26,tapas=(False,False))
    n=(-p.normalized()*0.55+v).normalized(); q=p+n*0.043; a,b=C.ejes_de(n)
    C.tubo_libre('caja_r',r,mg('acero','#a9b0b3'),[(q,a,b,.0120,.0120),(q+n*.005,a,b,.0120,.0120)],n=22,sub=0)
    C.tubo_libre('esfera_r',r,K['mat_emisivo']('esf_r','#14181a'),[(q+n*.0052,a,b,.0095,.0095),(q+n*.0058,a,b,.0095,.0095)],n=22,sub=0)
    for x,y in ((.0,.0072),(.005,.002)): C.hueso('ag',r,K['mat_emisivo']('ag_r','#e8e6d6'),q+n*.0062,q+n*.0062+a*x+b*y,.0012,.0009,seg=6)
def cabina(T,K):
    raiz=bpy.data.objects.new('cabina',None); bpy.context.scene.collection.objects.link(raiz); raiz.parent=T
    cel=K['mat_cel']; m={n:cel(n,c) for n,c in dict(panel=D['panel'],otro=D['otro'],visera='#17191b',marco=D['marco'],consola=D['consola'],bisel='#24292b',marca=C.MARCA,metal=C.METAL,goma=C.GOMA,amarillo=C.AMARILLO,rojo=C.ROJO,piso=C.PISO,acolchado=D['acol'],fuelle=C.FUELLE,negro='#1a1d1f',hueco='#0b0d0e',cabeza='#8d9598').items()}
    m['esfera']=K['mat_emisivo']('esfera',C.ESFERA)
    for i,p in enumerate(D['chapas']): 
        rect(raiz,p,m['panel' if i==0 or AV=='sky' else 'otro'],z=-0.004*(i>0),alto=.03,bisel=.007,nom='chapa')
    if AV=='supere':
        rect(raiz,(168,186,204,222),m['otro'],z=.0015,alto=.004,nom='sub'); rect(raiz,(212,193,264,220),m['otro'],z=.0015,alto=.004,nom='sub')
        rect(raiz,(278,173,328,223),m['negro'],z=.004,alto=.016,bisel=.006,nom='marco_radar')
        for a in(281.6,324.4):
            for b in(176.6,219.4): tornillo_i(raiz,m,a,b,z=.021)
        C.bloque('capucha',raiz,m['visera'],(X(303),Y(171),Z+.03),(.105,.014,.075),bisel=.006)
        for k in range(14):
            a=math.pi*(.05+k*.9/13); C.cilindro_z('luz_r',raiz,m['metal'],(X(303)-math.cos(a)*.086,Y(198)+math.sin(a)*.086,Z+.021),.0022,.002,seg=6)
    if AV=='sky':                                        # los dos marcos cuadrados y la placa negra de las estaciones
        rect(raiz,(200,186,238,224),m['bisel'],z=.0015,alto=.006,nom='sub'); rect(raiz,(241,186,275,225),m['bisel'],z=.0015,alto=.004,nom='sub')
        rect(raiz,(216,254,266,268),m['negro'],z=.002,alto=.004,nom='estaciones')
        for k in range(5): C.tecla(raiz,m,X(262-k*3 if k>2 else 222+k*4),Y(258),Z+.006)
    for n,c in D['rel'].items(): reloj(n,raiz,m,c)
    for n,p in D['rec'].items():                          # las ventanas de los indicadores
        if n in('piloto','radio'):                         # en una placa montada sobre la consola derecha, mas cerca
            rect(raiz,(p[0]-4,p[1]-4,p[2]+4,p[3]+4),m['otro'],z=.125,alto=.014,bisel=.004,nom='placa_d')
            rect(raiz,(p[0]-1.5,p[1]-1.5,p[2]+1.5,p[3]+1.5),m['bisel'],z=.128,alto=.004,nom='marco_v'); rect(raiz,p,m['esfera'],z=.131,alto=.003,bisel=.0005,nom='ventana')
            for a in(p[0]-2.7,p[2]+2.7):
                for b in(p[1]-2.7,p[3]+2.7): tornillo_i(raiz,m,a,b,z=.139,k=.72)
            continue
        rect(raiz,(p[0]-2,p[1]-2,p[2]+2,p[3]+2),m['bisel'],z=.003,alto=.005,nom='marco_v'); rect(raiz,p,m['esfera'],z=.005,alto=.003,bisel=0.0005,nom='ventana')
        for a in(p[0]-3.9,p[2]+3.9):
            for b in(p[1]+2.5,p[3]-2.5):
                if libre(a,b,n): tornillo_i(raiz,m,a,b,k=.85)
    for i,p in enumerate(D['chapas']):                    # y los de las chapas, donde quede lugar
        for a in (p[0]+4,p[2]-4):
            for b in (p[1]+(10 if i==0 else 4),p[3]-4):
                if libre(a,b,None): tornillo_i(raiz,m,a,b)
    # llaves: palanquitas (sky), tapas rectangulares (dagger), botonera del visor (supere)
    if AV=='sky':
        for p in (153,159,321,327): C.tecla(raiz,m,X(p),Y(180 if p in(153,327) else 175),Z+.006)
    elif AV=='dagger':
        for k in range(4): rect(raiz,(122+k*7,180,127+k*7,187),m['rojo' if k==0 else 'negro'],z=.008,alto=.012,nom='guarda')
        for k in range(3): rect(raiz,(330+k*8,179,336+k*8,185),m['negro'],z=.008,alto=.012,nom='guarda')
    else:
        for k in range(6): rect(raiz,(210+k*9.4,184,217+k*9.4,190),K['mat_emisivo']('bot%d'%k,('#b9bfb8','#59615f','#59615f','#b58a3a','#59615f','#59615f')[k]),z=.006,alto=.005,nom='boton')
    # LA VISERA
    vz=-.50; p3=lambda px,py,z=vz:(X(px,-z),Y(py,-z),z)
    forma={'sky':[(103,197),(122,176),(160,161),(200,157),(240,156),(280,157),(320,161),(358,176),(377,197)],
           'dagger':[(94,199),(112,184),(146,161),(158,158),(240,158),(322,158),(334,161),(368,184),(386,199)],
           'supere':[(96,199),(110,180),(140,163),(190,157),(240,155),(290,157),(340,163),(370,180),(384,199)]}[AV]
    if AV=='dagger':
        for a,b in zip(forma,forma[1:]):
            P0,P1=V(p3(*a)),V(p3(*b)); d=P1-P0; u=d.normalized(); C.placa('visera',raiz,m['visera'],(P0+P1)/2,u,V((-u.y,u.x,0)),V((0,0,1)),(d.length+.012,.032,.15),bisel=.006)
    elif AV=='sky': C.tubo_curvo('visera',raiz,m['visera'],[p3(*q) for q in forma],ru=.070,rv=lambda t:.015+.016*abs(2*t-1)**3,n=24,expo=3.2,muestras=64)
    else: C.tubo_curvo('visera',raiz,m['visera'],[p3(*q) for q in forma],ru=.070,rv=lambda t:.015+.016*abs(2*t-1)**3,n=24,expo=3.2,muestras=64)
    # LA MIRA de cada uno
    if AV=='sky':
        C.bloque('pie',raiz,m['visera'],(.006,Y(150),vz),(.105,.055,.09),bisel=.012)
        C.cilindro_z('tambor',raiz,m['negro'],(-.052,Y(152),vz+.02),.030,.06,seg=24); C.cilindro_z('tambor_a',raiz,m['metal'],(-.052,Y(152),vz+.051),.022,.004,seg=24); C.cilindro_z('tambor_v',raiz,m['bisel'],(-.052,Y(152),vz+.054),.018,.004,seg=24)
        C.cilindro_z('perilla_m',raiz,m['metal'],(.040,Y(152),vz+.048),.010,.012,seg=12)
        C.tubo_curvo('aro_m',raiz,m['visera'],[(-.045,Y(146),-.50),(-.047,.030,-.52),(-.038,.046,-.52),(.038,.046,-.52),(.047,.030,-.52),(.045,Y(146),-.50)],.0036,n=12,muestras=50)
    elif AV=='dagger':
        C.bloque('pie',raiz,m['visera'],(0,Y(149),vz),(.12,.045,.10),bisel=.006)
        for sg in(-1,1): C.tubo('poste',raiz,m['visera'],[(sg*.058,Y(148),-.50),(sg*.050,.055,-.52)],.0036)
        C.tubo('techo_m',raiz,m['visera'],[(-.050,.055,-.52),(.050,.055,-.52)],.0036)
    else:
        C.bloque('pie',raiz,m['visera'],(0,Y(149),vz),(.17,.05,.12),bisel=.012)
        for sg in(-1,1): C.tubo_curvo('brazo_h',raiz,m['marco'],[(sg*.090,Y(150),-.49),(sg*.094,-.03,-.51),(sg*.090,.070,-.53)],.0042,n=12)
        C.tubo('base_v',raiz,m['marco'],[(-.090,.070,-.53),(.090,.070,-.53)],.0022)
        C.cilindro_z('lente',raiz,m['bisel'],(0,Y(151),vz+.064),.030,.006,seg=24)
    # EL MARCO DEL PARABRISAS, distinto en cada uno
    med={'sky':[(.415,-.30,-.53),(.385,-.10,-.52),(.345,.08,-.47),(.295,.20,-.43),(.215,.27,-.40),(.09,.30,-.39)],
         'dagger':[(.50,-.30,-.53),(.455,-.10,-.52),(.375,.10,-.47),(.265,.29,-.42)],
         'supere':[(.48,-.30,-.53),(.455,-.10,-.52),(.425,.10,-.48),(.375,.25,-.44),(.28,.345,-.41),(.12,.385,-.40)]}[AV]
    gr={'sky':.015,'dagger':.012,'supere':.012}[AV]
    if AV=='dagger':
        for sg in(-1,1):
            q=[(sg*x,y,z) for x,y,z in med]; C.tubo_curvo('parante',raiz,m['marco'],q,gr,n=16,expo=4,muestras=40,arriba=(0,0,1))
        C.tubo('travesano',raiz,m['marco'],[(-.265,.29,-.42),(.265,.29,-.42)],gr)
    else: C.tubo_curvo('parante',raiz,m['marco'],[(-x,y,z) for x,y,z in med]+[(0,med[-1][1]+.004,med[-1][2])]+list(reversed(med)),gr,n=20,expo=2.6,muestras=96,arriba=(0,0,1))
    cie,mar=K['mat_emisivo']('ec','#a7b3bd'),K['mat_emisivo']('em','#4a5860')
    c=[p for p in C.curva(med,480) if .05<=p.y<=(.20 if AV!='supere' else .23)]
    for sg in(-1,1):
        for nom,anc,dz,mat in(('espejo_marco',.026,.030,m['marco']),('espejo_vidrio_'+('izq' if sg<0 else 'der'),.019,.036,cie)):
            q=c if anc>.02 else c[int(len(c)*.05):int(len(c)*.95)]; n=len(q)
            est=[]
            for k,p in enumerate(q):
                d=(q[min(k+1,n-1)]-q[max(k-1,0)]); o=V((d.y,-d.x,0)).normalized(); o.x*=sg; e=min(k,n-1-k)/(n*.10); w=anc*(1 if e>=1 else math.sqrt(max(.05,1-(1-e)**2)))
                est.append((V((sg*(p.x-.030),p.y,p.z+dz)),o,V((0,0,1)),w,.0015))
            C.tubo_libre(nom,raiz,mat,est,n=12,sub=0)
    # LOS COSTADOS
    ab={'sky':.0,'dagger':.045,'supere':.03}[AV]
    for sg in(-1,1):
        C.tubo_curvo('zocalo',raiz,m['marco'],[(sg*(.42+ab),-.215,-.52),(sg*(.46+ab),-.245,-.20),(sg*(.47+ab),-.255,.05)],.036,n=20,expo=2.6 if AV!='dagger' else 5,muestras=32)
        C.bloque('acolchado',raiz,m['acolchado'],(sg*(.45+ab+(.20 if sg>0 else 0)),-.34,-.22),(.05,.14,.55),bisel=.03)
        C.bloque('pared',raiz,m['consola'],(sg*(.50+ab+(.20 if sg>0 else 0)),-.55,-.20),(.05,.60,.80),bisel=.01)
        C.bloque('consola',raiz,m['consola'],(sg*.47,-.50 if sg<0 else -.62,-.24),(.17,.06,.46),bisel=.01)
        for i in range(4): C.cilindro_z('perilla',raiz,m['metal'],(sg*(.42+(i%2)*.05),-.464 if sg<0 else -.584,-.38+i*.07),.009,.014,seg=10)
    pz=C.bloque('fondo',raiz,m['consola'],(.10,-.685,-.56),(1.14,.77,.02),bisel=.004); pz.location.y-=0.0
    if AV!='sky':
        for k in range(3): C.tecla(raiz,m,X(232+k*8),Y(248 if AV=='supere' else 262),Z+.006)
    def grupo(nombre,piv,fn):
        antes={o.name for o in raiz.children}; fn(); nue=[o for o in raiz.children if o.name not in antes]
        e=bpy.data.objects.new(nombre,None); bpy.context.scene.collection.objects.link(e); e.parent=raiz; e.location=piv; bpy.context.view_layer.update()
        for o in nue: w=o.matrix_world.copy(); o.parent=e; o.matrix_world=w
        k=.80 if 'acel' in nombre else .80; c=V(C.ACEL_C if 'acel' in nombre else C.PALANCA_C)
        ch=list(e.children); f=bpy.data.objects.new(nombre+'_k',None); bpy.context.scene.collection.objects.link(f); f.parent=e; f.location=(c-V(piv))*(1-k); f.scale=(k,k,k)
        for o in ch: b=o.matrix_basis.copy(); i=o.matrix_parent_inverse.copy(); o.parent=f; o.matrix_parent_inverse=i; o.matrix_basis=b
        return e
    guarda={}
    def ante(r,mg,w,codo,ancho,grueso,extra=.35,bolsillo=False):
        # el guante termina corto; asoma el puño de goma del traje y arranca la manga, con la tela amontonada
        W,E=V(w),V(codo) if bolsillo else V((.36,-.63,-.06)); guarda['w'],guarda['c']=W,E; d=E-W; largo=d.length*(1+extra); d.normalize()
        u=(V(ancho)-d*d.dot(V(ancho))).normalized(); v=d.cross(u).normalized(); v=-v if v.dot(V(grueso))<0 else v
        ab=V((0,-1,0)); ab=(ab-d*d.dot(ab)).normalized()
        # LA CORREA con su broche: dice GUANTE (sin ella, el cuero marron se leia como piel)
        C.tubo_libre('correa',r,mg['costura'],[(W+d*s,u,v,.0345+k,.0292+k) for s,k in((-.0020,-.0030),(-.0008,.0002),(.0052,.0008),(.0064,-.0020))],n=28,tapas=(False,False))
        o=(V((0,.75,.66)) if bolsillo else V((-.35,.45,.82))); o=(o-d*d.dot(o)).normalized(); q=W+d*.0022; co,si=o.dot(u),o.dot(v); R=1/math.sqrt((co/.0347)**2+(si/.0294)**2)
        C.elipsoide('broche',q+o*R,(.0034,.0034,.0034),r,mg['metal'],seg=12,anillos=8)
        C.tubo_libre('sello',r,mg['puño'],[(W+d*(.012+.0032*k),u,v,.0305+.0011*k+(.0010 if k%2 else 0),.0295+.0011*k+(.0010 if k%2 else 0)) for k in range(6)],n=26,tapas=(False,False))
        est=[]; n=40
        for i in range(n):
            t=i/(n-1); s=.026+(largo-.026)*t; q=min(1,s/d.length); R=.0375+.021*q; est.append((W+d*s+ab*.012*math.sin(math.pi*q),u,v,R*1.06,R*.97))
        def pl(i,t,g):
            j=max(0,1-t*2.6)*min(1,t*12); return 1+.085*j*math.sin(t*2*math.pi*9+1.1*math.sin(g))+.060*math.sin(3*g+t*16)*(.35+.65*(1-t))+.025*math.sin(2*g-t*7)
        C.tubo_libre('manga',r,mg['manga'],est,n=40,forma=pl,tapas=(False,True),sub=2)
        C.tubo_libre('puño_m',r,mg['manga_s'],[(W+d*s,u,v,.0400+k,.0385+k) for s,k in((.0255,-.001),(.0285,.0010),(.0345,.0010),(.037,-.001))],n=28,tapas=(False,False))
        if False:
            ar=V((0,1,0)); ar=(ar-d*d.dot(ar)).normalized(); f=(ar*.75+V((.5,0,.45))).normalized(); f=(f-d*d.dot(f)).normalized(); uu=d.cross(f).normalized(); c=W+d*.175+f*.049
            C.placa('bolsillo',r,mg['manga_s'],c,uu,d,f,(.036,.052,.007),bisel=.002); C.placa('cierre',r,mg['metal'],c+f*.0045,uu,d,f,(.0022,.044,.002))
    C.antebrazo=ante
    def acel():
        C.mango_acelerador(raiz,{**m,'metal':m['goma']})
        c=V(C.ACEL_C); eu,ev=V((0,1,0)),V((0,0,-1))      # la punta de adentro asoma del puño, con su boton
        C.tubo_libre('punta',raiz,m['goma'],[(c+V((x,0,0)),eu,ev,q,q) for x,q in((.044,.019),(.052,.0235),(.068,.0235),(.075,.017))],n=20,sub=1)
        C.elipsoide('boton_p',c+V((.064,.021,-.008)),(.006,.004,.006),raiz,m['rojo'],seg=12,anillos=6)
        C.manos(raiz,K,'izq')
    C.G['acelerador']=grupo('g_acelerador',(-.36,-.42,-.30),acel)
    def pal():
        C.empuñadura(raiz,m); C.manos(raiz,K,'der')
        if AV=='supere':                                # las tres rayas amarillas de la empuñadura francesa (foto)
            c=V(C.PALANCA_C)+V(C.PALANCA_EJE)*.046; eu,ev=C.ejes_de(V(C.PALANCA_EJE))
            for k in range(3): C.tubo_libre('raya',raiz,m['amarillo'],[(c+V(C.PALANCA_EJE)*(k*.0075+h),eu,ev,.0226,.0266) for h in(0,.0036)],n=20,tapas=(False,False),sub=0)
        if AV!='sky':                                   # empuñadura mas ancha, con mas botones en la cabeza
            c=V(C.PALANCA_C)+V(C.PALANCA_EJE)*.058
            C.elipsoide('cabeza',c,(.030,.014,.020) if AV=='dagger' else (.026,.017,.020),raiz,m['goma'],seg=16,anillos=10)
            for k,mt in enumerate(('rojo','metal','amarillo')): C.elipsoide('bt',c+V((-.018+k*.018,.012,.010)),(.0045,.004,.0045),raiz,m[mt],seg=10,anillos=6)
    C.G['palanca']=grupo('g_palanca',(0,-.85,-.35),pal)
if __name__=='__main__':
    OUT=os.path.join(A,'out/av_'+AV); os.makedirs(OUT,exist_ok=True)
    H.FW,H.FH=960,540; sc=H.limpiar(); T=H.vacio_tres(); cd=bpy.data.cameras.new('ojo'); cd.sensor_fit='HORIZONTAL'; cd.lens_unit='FOV'
    cd.angle_x=2*math.atan(240/F); cd.shift_y=-39/480; cd.clip_start,cd.clip_end=.01,20
    cam=bpy.data.objects.new('ojo',cd); sc.collection.objects.link(cam); cam.parent=T; cam.matrix_basis=H.mirando((0,0,0),(0,0,-1)); sc.camera=cam; H.sol(T)
    K=dict(mat_cel=H.mat_cel,mat_cel_nodo=H.mat_cel_nodo,mat_emisivo=H.mat_emisivo,lin=H.lin,perilla=H.perilla,mezcla=H.mezcla,ocultar_si=H.ocultar_si,controles=False)
    cabina(T,K); G=C.G; todos=[o for o in bpy.data.objects if o.type=='MESH']; de=lambda g:{o.name for o in g.children_recursive}
    def foto(n,q):
        if os.environ.get('RAPIDO') and n not in('cabina.png','palanca_1_1.png','acelerador_1.png'): return
        for o in todos:o.hide_render=o.name not in q
        bpy.context.view_layer.update(); sc.render.filepath=os.path.join(OUT,n); bpy.ops.render.render(write_still=True)
    if os.environ.get('MANOS'): foto('palanca_1_1.png',de(G['palanca'])); foto('acelerador_1.png',de(G['acelerador'])); sys.exit()   # (solo las manos, para probar)
    foto('cabina.png',{o.name for o in todos}-de(G['palanca'])-de(G['acelerador']))
    for j in(-1,0,1):
        for i in(-1,0,1): G['palanca'].rotation_euler=(j*.10,0,-i*.15); foto('palanca_%d_%d.png'%(j+1,i+1),de(G['palanca']))
    for k in(-1,0,1): G['acelerador'].rotation_euler=(-k*.25,0,0); foto('acelerador_%d.png'%(k+1),de(G['acelerador']))
    for l in('izq','der'): foto('espejo_%s.png'%l,{o.name for o in todos if o.name.startswith('espejo_vidrio_'+l)})
    a={k:list(v) for k,v in {**D['rel'],**D['rec']}.items()}; a['deco']=[]; a['colimador']=[240,98.6]; json.dump(a,open(OUT+'/anclas.json','w')); print('HORNEADO',AV)

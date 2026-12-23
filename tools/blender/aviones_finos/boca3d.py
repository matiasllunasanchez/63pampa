# LA BOCA DE LA TURBINA EN 3D: de los centros medidos en la hoja fina saca donde esta la boca en el avion (y, z), y comprueba la cuenta contra todas las vistas
import json,os,sys; import numpy as np; from PIL import Image
S=(os.environ.get('AVIONES_TRABAJO') or os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','aviones')))+'/lote/'
RAS={'a4-skyhawk':10,'a4q':10,'a4c-skyhawk':10,'iai-dagger':9,'mirage-5p':9,'super-etendard':9,'pampa-63':9.5,'mb-339a':10.5}
r=np.radians; Rx=lambda a:np.array([[1,0,0],[0,np.cos(r(a)),-np.sin(r(a))],[0,np.sin(r(a)),np.cos(r(a))]]); Rz=lambda a:np.array([[np.cos(r(a)),-np.sin(r(a)),0],[np.sin(r(a)),np.cos(r(a)),0],[0,0,1]]); Ry=lambda a:np.array([[np.cos(r(a)),0,np.sin(r(a))],[0,1,0],[-np.sin(r(a)),0,np.cos(r(a))]])
def cam(ras,K):
    pos=np.array([0,2.4,12.5]); ly=.15
    if ras:
        d=np.hypot(2.4-ly,12.5); e,a=r(-10),r(35.5); pos=np.array([d*np.cos(e)*np.sin(a),ly+d*np.sin(e),d*np.cos(e)*np.cos(a)])
    f=np.array([0,ly,0])-pos; f/=np.linalg.norm(f); x=np.cross(f,[0,1,0]); x/=np.linalg.norm(x); y=np.cross(x,f); return pos,np.array([x,y,-f]),np.tan(r(12))*84/48*K
ESQ=[(0,y,[*range(-60,61,10)]) for y in (-20,-10,10,20)]+[(p,0,[*range(-60,61,10)]) for p in (28,21,14,7,0,-7,-14,-21,-28)]+[(p,0,[*range(-90,91,15)]) for p in (14,0,-14)]
A13=[*range(-60,61,10)]
def poses(v,rp):
    if v=='': return [[Rx(p)@Rz(a) for a in range(-60,61,15)] for p in (14,0,-14)]
    if v=='2': return [[Rx(p)@Rz(a) for a in A13] for p in (32,-32)]
    if v=='m': return [[Rx(p)@Rz(a) for a in A13] for p in (26,20,-20,-26)]
    if v=='3': return [[Rx(p+rp)@Rz(a-8) for a in range(-60,61,5)] for p in (14,7,0,-7,-14)]
    if v=='4': return [[Rx(p)@Rz(a) for a in A13] for p in (40,75,100,130,160,190,220,250,280,310,335,25)]
    if v=='5': return [[Rx(p)@Rz(a) for a in A13] for p in (14,10.5,7,3.5,0,-3.5,-7,-10.5,-14)]
    if v=='6': return [[Rx(90)@Rz(-t) for t in range(0,360,10)]]
    if v=='7': return [[Rx(rp)@Rz(-t-8) for t in range(0,360,15)]]
    if v=='8': return [[Rx(p)@Rz(-t) for t in range(0,360,10)] for p in (14,10.5,7,3.5,0,-3.5,-7,-10.5,-14,32,-32,25)]
    if v=='9': return [[Rx(t+rp*np.cos(r(t)))@Rz(-8*np.cos(r(t))) for t in range(f,f+60,10)] for f in range(0,360,60)]
    if v=='10': return [[Ry(y)@Rx(p+rp)@Rz(b-8) for b in B] for p,y,B in ESQ]
    if v=='v': return [[Rx(a) for a in range(0,360,5)]]
def proy(v,rp,P):
    pos,M,h=cam(v in('3','7','9','10'),1.5 if v in('4','6','v','9') else 1); o=[]
    for f in poses(v,rp):
        l=[]
        for R in f:
            q=M@(R@P-pos); e=R@np.array([0,0,1.]); c=pos-R@P; c/=np.linalg.norm(c); q2=M@(R@(P+np.array([0,0,.3]))-pos)
            x,y=.5+q[0]/-q[2]/h/2,.5-q[1]/-q[2]/h/2; x2,y2=.5+q2[0]/-q2[2]/h/2,.5-q2[1]/-q2[2]/h/2; l.append((x,y,x2-x,y2-y,float(e@c)))
        o.append(l)
    return np.array(o)
def medidas(n):
    F=json.load(open(S+'fichas/'+n+'.json')); A=np.array(Image.open(S+'av/'+n+'.webp').convert('RGBA')).astype(int); N=np.array(Image.open(S+'av/'+n+'_n.webp').convert('RGB')); w,h,K=F['w'],F['h'],F['k']; R=A.shape[0]//h
    e=(N[...,2]>=250)&(A[...,0]>120)&(A[...,0]-A[...,2]>60)&(A[...,3]>0); o=np.full((R,K,3),np.nan); o[...,2]=0
    for a in range(R):
        for b in range(K):
            y,x=np.where(e[a*h:a*h+h,b*w:b*w+w])
            if len(x): o[a,b]=((x.mean()+F['x']+.5)/F['fw'],(y.mean()+F['y']+.5)/F['fw'],len(x)/(F['fw']/143)**2)
    return o
if __name__=='__main__':
    TAB={}
    for c,rp in RAS.items():
        m=medidas(c+'__sheet5'); best=None
        # descenso por grilla: y, z
        Y,Z,p=0.,2.5,1.
        for it in range(9):
            g=[(np.nanmean((proy('5',rp,np.array([0,Y+i*p/4,Z+j*p/2]))[...,:2]-m[...,:2])**2),Y+i*p/4,Z+j*p/2) for i in range(-3,4) for j in range(-3,4)]; e,Y,Z=min(g); p*=.55
        P=np.array([0,Y,Z]); TAB[c]=[round(float(Y),3),round(float(Z),3)]; s='%-15s y=%.3f z=%.3f  error px de cuadro: '%(c,Y,Z)
        for v in ('5','2','4','8','v','m','3','7','9','10'):
            if not os.path.exists(S+'fichas/'+c+'__sheet'+v+'.json'): continue
            M=medidas(c+'__sheet'+v); Q=proy(v,rp,P); fw=json.load(open(S+'fichas/'+c+'__sheet'+v+'.json'))['fw']; ok=M[...,2]>12
            if ok.any(): d=np.hypot(M[...,0]-Q[...,0],M[...,1]-Q[...,1])[ok]*fw; s+=' %s:%.1f/%.1f(%d)'%(v,d.mean(),d.max(),ok.sum())
            # cuanto se ve segun el angulo con la camara
        print(s)
    json.dump(TAB,open(os.path.dirname(os.path.abspath(__file__))+'/boca3d.json','w')); print(TAB)
    M=medidas('a4-skyhawk__sheet4'); Q=proy('4',10,np.array([0,*TAB['a4-skyhawk']])); print('hoja 4, columna 6: angulo, mira a camara, pixeles vistos'); print([(p,round(float(Q[i,6,4]),2),round(float(M[i,6,2]),1)) for i,p in enumerate((40,75,100,130,160,190,220,250,280,310,335,25))])

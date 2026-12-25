from mundo import *
def mez(a,b,t): t=t[...,None] if getattr(t,'ndim',0)==2 else t; return a*(1-t)+b*t
def tramas(s,ang,per,sem,warp=9): 
    a=np.radians(ang); return (xx*np.cos(a)+yy*np.sin(a)+(ruido(170,sem,2)-.5)*warp*6)/per
def raya(u): return np.abs(u-np.floor(u)-.5)*2
def ancho_linea(s,b=1.0): return (.45+1.1*ruido(110,901,2))*b
def tinta(s,color='#e2401f',papel='#f2ecdc'):
    """HISTORIETA DE GUERRA: pincel negro, trama y plenos; el unico color es el fuego."""
    lum=(s.col@np.array([.3,.59,.11],'f4')); D=np.zeros((H,W),'f4'); K=s.kind
    ob=(K==KO); D[ob]=(1-(.30+.70*ss(.05,.75,s.ton))*(.42+.75*lum**.8))[ob]
    t=K==KT; D[t]=(1-(.25+.75*ss(.1,.8,s.ton))*(.22+1.05*lum))[t]
    h=(K==KH); D[h]=np.clip(1-s.ton*1.25*(.25+.80*lum),0,1)[h]
    c=K==KC; D[c]=np.clip((1-lum)*1.0+.05-s.luz*.8,0,.66)[c]
    m=K==KM; D[m]=np.clip(1.60-1.72*s.ton-(.22 if hasattr(s,'veloz') else 0),0,1)[m]; D[K==KE]=0
    f=K==KF; D[f]=np.clip(.55-s.ton*.9,0,1)[f]
    n1=ruido(26,31,2); n2=ruido(9,33,1); br=(n1-.5)*.34
    A=np.zeros((H,W),bool)
    for q,ang,per,cr,pl in ((ob,52,13,-38,.80),(t,-62,15,28,.80),(h,38,17,-50,.86),(c,3,19,None,9),(m,2,17,None,.66),(f,38,14,None,9)):
        if not q.any(): continue
        u=tramas(s,90-ang if False else ang+90,per,41+int(per),4 if q is ob else 14); w=np.clip((D-.30)/.52,0,1)*.80; g=raya(u)<w+br*(w>0)*.8*(w<.8); 
        if cr is not None: u2=tramas(s,cr+90,per*.95,59,5); w2=np.clip((D-.56)/.36,0,1)*.7; g|=raya(u2)<w2+br*(w2>0)*.6
        g|=D>pl+br*.25; A|=g&q
    r=ancho_linea(s); lf=s.df<np.maximum(1.2,5.2*r*s.gr); lf&=~((K==KM)&False); li=(s.di<(1.5*r+.5)*np.clip(70/np.maximum(s.dep,1),0,1))&(ob|h|f)&~((K==KT)&(s.dep>120)); 
    fino=(s.gr<.55)&(K!=KM); L=lf&~((K==KM)&(s.df>2.0))|li
    A|=L
    P=np.where(A[...,None],hx('#14110f'),hx(papel)*(1-.035*ruido(3,71)[...,None]))
    cl=hx(color); rojo=((s.emi>0)|(f&(s.fc>.2) if hasattr(s,'fc') else False))&(K!=KC); blanco=f&(s.fc>.80) if f.any() else np.zeros_like(A); P=np.where((rojo&~A&~blanco)[...,None],cl,P)
    P=np.where((getattr(s,'acento',np.zeros_like(A))&~A)[...,None],cl,P)
    if hasattr(s,'veloz'): v=s.veloz; P=np.where((v>.5)[...,None],hx('#14110f'),P)
    if hasattr(s,'fantasma'): u=raya(tramas(s,90,11,3,3)); P=np.where(((s.fantasma>.4)|((s.fantasma>.1)&(u<.30)))[...,None],hx('#14110f') if False else np.where((D>.66)[...,None],hx(papel),hx('#14110f')),P)
    return P
def anime(s,sombra='#6a78b8',luzc='#fff0d0',mar=('#0d3557','#17567e','#2b86a8','#7cc7d6','#f4fbff'),nubes=('#8ea3cf','#c9d6ee','#ffffff'),B=(.42,.56,.68,.86),bruma=None,brilloluz=(1,.86,.6)):
    """ANIME: color plano en dos o tres tonos, linea fina de color, cielo pintado."""
    K=s.kind; P=s.col.copy(); n=ruido(70,12,2)
    # el cielo pintado: pinceladas anchas y apenas distintas
    c=K==KC; br=(nmundo(s.gx/55,s.gy/6,2)*.6+nmundo(s.gx/20,s.gy/2.4,5)*.4-.5); P=np.where(c[...,None],np.clip(P+br[...,None]*.075,0,1),P)
    g=(s.col@np.array([.3,.59,.11],'f4'))[...,None]; viva=np.clip(g+(s.col-g)*1.45,0,1); viva=np.clip(viva**.78*1.06,0,1)
    ob=(K==KO)|(K==KT); so=viva*mez(np.ones(3,'f4'),hx(sombra)*1.15,.72); lt=np.clip(viva*1.0+.0,0,1)*hx(luzc)**.35; hi=np.clip(viva*1.18+.10,0,1); tt=s.ton+(n-.5)*.06*(K==KT)
    Q=np.where((tt>.34)[...,None],lt,so); Q=np.where((tt>.90)[...,None]&(K==KO)[...,None],hi,Q); Q=np.where((tt<.03)[...,None],so*.86,Q); Q=np.where((s.emi>0)[...,None],np.clip(s.col*1.15,0,1),Q); P=np.where(ob[...,None],Q,P)
    h=K==KH; lum=g[...,0]; nn=[hx(q) for q in nubes]; i=np.digitize(s.ton+(n-.5)*.05,[.56,.76]); nb=np.stack(nn)[i]; os=s.col[...,:]*np.array([.55,.85,1.25],'f4')[i][...,None]+np.array([0,.02,.05],'f4')[i][...,None]; P=np.where(h[...,None],np.where((lum>.75)[...,None],nb,os),P)
    m=K==KM; i=np.digitize(s.ton,B); P=np.where(m[...,None],np.stack([hx(q) for q in mar])[i],P); P=np.where((K==KE)[...,None],np.where((s.ton>.5)[...,None],hx('#ffffff'),hx('#b9d8e8')),P)
    if bruma: b=np.clip(1-np.exp(-np.maximum(0,s.dep-60)/bruma[1]),0,.8)*((K==KT)|(K==KO)|(K==KM)); P=mez(P,hx(bruma[0]),b)
    r=ancho_linea(s,.85); cl=np.clip(P*.30*np.array([1.0,.85,1.05],'f4')+hx('#1a1420')*.5,0,1); linea=((s.df<3.6*r*s.gr)&(K!=KM)&(K!=KC)&~((K==KH)&(lum>.75))&(K!=KF)&(K!=KE))|((s.di<1.5*r)&ob&(K!=KT)); a=linea*np.clip(1.15-s.dep/1400*(K==KT),.25,1)*np.where(K==KT,.8,1)*np.where((s.di<1.5*r)&(s.df>4),np.clip(60/np.maximum(s.dep,1),.25,1),1); P=mez(P,cl,a)
    if hasattr(s,'veloz'): P=mez(P,np.array([1,1,1],'f4'),s.veloz*.85)
    if hasattr(s,'fantasma'): q=s.fantasma>.4; P=mez(P,hx('#eafaff'),np.where(q,.95,np.clip(s.fantasma*1.1,0,.5))); P=mez(P,hx('#1d5f86'),(nd.binary_dilation(q,iterations=2)&~q)*.55)
    # el resplandor
    q=np.clip((P.max(-1)-.86)*7,0,1)*((s.emi>0)|(K==KC)&(s.luz>.4)|(K==KM)&(s.ton>.9)); q=nd.gaussian_filter(q[::8,::8],[9,9])*.55+nd.gaussian_filter(q[::8,::8],[28,28])*.55; q=nd.zoom(q,8,order=1)[:H,:W]; P=1-(1-P)*(1-np.clip(q,0,1)[...,None]*np.array(brilloluz,'f4')*.75); P=1-(1-P)*(1-s.luz[...,None]*np.array(brilloluz,'f4')*.28)
    return np.clip(P,0,1)
def acuarela(s,papel='#f6f1e4',mar=('#38566a','#5d8295','#93b1bb','#d5dfdc','#f6f1e4'),apaga=.55,borde=True,nubes=None):
    """LAPIZ Y ACUARELA: aguada que se corre y se junta en los bordes, lapiz con grano, papel sin pintar en las orillas."""
    K=s.kind; pp=hx(papel); g=(s.col@np.array([.3,.59,.11],'f4'))[...,None]; base=np.clip(g+(s.col-g)*(1.25-apaga*.5),0,1)**.72; T=s.ton
    P=base*(.62+.42*ss(.05,.7,T))[...,None]*mez(np.array([.86,.92,1.06],'f4'),np.ones(3,'f4'),ss(.1,.7,T))
    c=K==KC; ag=nmundo(s.gx/60,s.gy/18,4)*.6+nmundo(s.gx/20,s.gy/9,7)*.4; P=np.where(c[...,None],mez(np.broadcast_to(pp,P.shape),base,np.clip(.20+1.15*ag-s.luz*.9,0,1)),P)
    lum=g[...,0]; h=(K==KH); P=np.where((h&(lum>.75))[...,None],mez(np.broadcast_to(pp,P.shape),hx('#9fb0c4') if nubes is None else hx(nubes),np.clip(1.25-1.7*T,0,.8)),P)
    m=K==KM; x=np.interp(np.clip(T+(ruido(22,205,2)-.5)*.10,0,1),[.2,.42,.56,.70,.86],[0,1,2,3,4]); q=np.stack([hx(v) for v in mar]); i=np.minimum(x.astype(int),3); f=ss(.44,.56,x-i); PM=q[i]*(1-f[...,None])+q[i+1]*f[...,None]; P=np.where(m[...,None],PM,P); P=np.where((K==KE)[...,None],pp,P)
    if hasattr(s,'veloz'): P=mez(P,pp,s.veloz*.85)
    # las capas de aguada: cada una con el pigmento juntado en la orilla
    niv=np.where(m,(i+f)*.8,0)+np.where((K==KO)|(K==KT),(1-ss(.30,.40,T+(ruido(40,207,2)-.5)*.16))*-1.6,0)+np.where(h&(lum>.75),np.where(T>.62,3.,1.6),0)+(K==KF)*np.digitize(T,[.3,.5,.75])
    dx=(ruido(90,201,3)-.5)*17; dy=(ruido(90,203,3)-.5)*17; jj=(np.clip(yy+dy,0,H-1).astype(int),np.clip(xx+dx,0,W-1).astype(int)); chico=(K==KO)|(K==KE)
    P1=np.where(chico[...,None],P,P[jj]); niv=niv[jj]; fl=nd.gaussian_filter(niv,7)-nd.gaussian_filter(niv,1.2); rim=np.clip(fl*1.1,0,.55)
    P2=np.stack([nd.gaussian_filter(P1[...,k],1.6) for k in range(3)],-1); cie=(K==KC); P2=P2*(1-rim*np.where(cie,.55,.75))[...,None]
    gra=(ruido(4,211,2)-.5)*.20+(ruido(300,213,3)-.5)*.42+(ruido(60,215,2)-.5)*.12; P2=1-(1-P2)*(1+gra[...,None]*1.25); P2=np.clip(P2,0,1)*pp
    # el lapiz: contorno repasado dos veces, tramas a mano que se cortan
    grano=ruido(3.2,221)*.6+ruido(8,223)*.4; r=ancho_linea(s,.8); warp=(ruido(75,227,2)-.5)*15
    q=(np.clip(yy+warp,0,H-1).astype(int),np.clip(xx-warp*.8,0,W-1).astype(int)); df,di=s.df[q],s.di[q]; no=(K==KM)|(K==KC); lej=np.clip(60/np.maximum(s.dep,1),.0,1)
    l=np.clip(1.4-s.df/(2.5*r),0,1)*.80*~((K==KM)&(s.df>3))+np.clip(1.2-df/(1.9*r),0,1)*.55*np.minimum(1,s.gr*1.2)*~no+np.clip(1.3-s.di/1.7,0,1)*.60*((K==KO)|(K==KF)|h)*np.where(K==KO,np.maximum(lej,.45),1)
    D=np.clip(.92-T*1.05,0,1)*((K==KO)|(K==KT)|(h&(lum<.75)))+np.clip(.72-T,0,1)*1.2*m+np.clip(.62-T,0,1)*.9*(h&(lum>.75)); fase=(ruido(34,235,2)-.5)*1.1; u=raya(tramas(s,40+90,19,231,14)+fase); u2=raya(tramas(s,118,21,237,14)+fase); um=raya(tramas(s,92,20,233,18)+fase); wd=np.clip((D-.30)*1.0,0,.42)*(ruido(48,239,2)>.34); tr=np.where(m,um<wd,(u<wd)|(u2<wd-.24))
    if hasattr(s,'fantasma'): l=np.maximum(l,np.where(s.fantasma>.4,.75,0)); tr|=(s.fantasma>.1)&(u<.18)
    l=np.clip(np.clip(l,0,1)+tr*.50,0,1)*(.35+1.05*(grano>.40)); P2=mez(P2,hx('#2f2c35'),np.clip(l,0,.90))
    if borde:   # la orilla: pinceladas que terminan, papel limpio
        ex=np.minimum(xx,W-xx)+(ruido(190,242,2)-.5)*190+(ruido(30,243,2)-.5)*34; ey=np.minimum(yy,H-yy)+(ruido(210,246,2)-.5)*150+(ruido(30,245,2)-.5)*34; e=np.minimum(ex,ey); a=ss(66,74,e); P2=P2*(1-.30*ss(100,76,e)*(e>70))[...,None]; P2=mez(np.broadcast_to(pp,P2.shape),P2,a)
    P2=P2*(1-.05*ruido(3,251)[...,None]); return np.clip(P2,0,1)
def guarda(P,f): Image.fromarray((np.clip(P,0,1)*255).astype('u1')).resize((1920,1080),Image.LANCZOS).save(f)

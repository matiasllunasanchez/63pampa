# DE LO HORNEADO A PIXEL ART, con la terminacion de las estampitas: 128 x 128, sombra en cuatro escalones con el tono corrido (la sombra, fria; la luz, calida),
# raya oscura donde una pieza pasa por delante de otra o dobla, contorno negro de un pixel, brillo de canto. Entra <f>.png (color sin luz), _n (relieve), _z (profundidad).
import numpy as np, sys, os
from PIL import Image
K=4; L=np.array([-.50,.72,.48]); L/=np.linalg.norm(L)
def bloques(a): h,w=a.shape[:2]; return a.reshape(h//K,K,w//K,K,-1).transpose(0,2,1,3,4).reshape(h//K,w//K,K*K,-1)
def corre(o,dy,dx):
    r=np.roll(np.roll(o,-dy,0),-dx,1); v=False if o.dtype==bool else 0
    if dy==1: r[-1]=v
    if dy==-1: r[0]=v
    if dx==1: r[:,-1]=v
    if dx==-1: r[:,0]=v
    return r
def vec(o): return [corre(o,dy,dx) for dy,dx in ((0,1),(0,-1),(1,0),(-1,0))]
def arena(c):
    # el marron del Skyhawk del horno, al color arena de las estampitas
    r,g,b=c[...,0],c[...,1],c[...,2]; m=(r>g*1.25)&(g>b*1.15)&(r-b>45)&(r<215); k=np.clip(c.mean(2,keepdims=True)/100,.55,1.25); return np.where(m[...,None],np.array([190,162,112])*k,c)
def pixela(p, sat=1.12, negro=(16,18,20), sky=False):
    c=np.array(Image.open(p+'.png').convert('RGBA')).astype(float); n=np.array(Image.open(p+'_n.png').convert('RGB')).astype(float); z=np.array(Image.open(p+'_z.png').convert('L')).astype(float)
    C,N,Z=bloques(c),bloques(n),bloques(z[...,None]); al=C[...,3]>127; den=al.sum(2)>=K*K*.42; m=np.maximum(al.sum(2),1)[...,None]
    # el color que mas aparece en el cuadrito (no el promedio: el promedio ensucia)
    q=(C[...,:3]//20).astype(int); key=q[...,0]*1024+q[...,1]*32+q[...,2]; key=np.where(al,key,-1); col=np.zeros(den.shape+(3,)); eq=(key[...,None]==key[...,None,:])&al[...,None]; cnt=eq.sum(3); b=cnt.argmax(2); sel=np.take_along_axis(eq,b[...,None,None],2)[:,:,0]
    s=np.maximum(sel.sum(2),1)[...,None]; col=(C[...,:3]*sel[...,None]).sum(2)/s; nn=(N*sel[...,None]).sum(2)/s; zz=np.where(den,(Z[...,0]*sel).sum(2)/s[...,0],255)
    nx,ny=nn[...,0]/255*2-1,nn[...,1]/255*2-1; nz=np.sqrt(np.clip(1-nx**2-ny**2,0,1)); emi=nn[...,2]>225; oc=np.clip(nn[...,2]/204,0,1)
    d=np.clip(nx*L[0]+ny*L[1]+nz*L[2],-1,1); v=d*(1-.55*oc)-.30*oc
    niv=np.digitize(v,[.02,.38,.74,.93]); T=np.array([(.40,.44,.58),(.66,.69,.78),(.95,.95,.95),(1.20,1.17,1.08),(1.5,1.45,1.32)])
    if sky: col=arena(col)
    g=col.mean(2,keepdims=True); col=g+(col-g)*sat; col=np.where((g>185)&~emi[...,None],185+(col-185)*.55,col); out=np.where(emi[...,None],col,col*T[niv]+np.array([(6,7,12),(3,3,5),(0,0,0),(8,8,4),(20,19,14)])[niv])
    # rayas de adentro
    borde=np.zeros_like(den); dob=np.zeros_like(den)
    for vz,vd,vx,vy in zip(vec(zz),vec(den),vec(nx),vec(ny)): borde|=den&vd&(vz-zz< -5); dob|=den&vd&((vx-nx)**2+(vy-ny)**2>.55)&(vy<ny)
    out[dob&~emi]*=.62; out[borde&~emi]=out[borde&~emi]*.28+np.array(negro)*.5
    # filo de luz: el canto de arriba a la izquierda
    arr=den&~corre(den,-1,0); out[arr&~emi&~borde&(ny>.1)]=np.clip(out[arr&~emi&~borde&(ny>.1)]*1.18+10,0,255)
    o=np.zeros(den.shape+(4,),np.uint8); o[...,:3]=np.clip(out,0,255); o[...,3]=den*255
    con=~den&(vec(den)[0]|vec(den)[1]|vec(den)[2]|vec(den)[3]); o[con]=(*negro,255); o[~den&~con]=0
    return Image.fromarray(o)
def paleta(im,n=28):
    a=np.array(im); on=a[...,3]>0; px=Image.fromarray(a[on][:,:3].reshape(1,-1,3)); a[on,:3]=np.array(px.quantize(n,method=Image.MEDIANCUT,kmeans=2,dither=0).convert('RGB'))[0]; return Image.fromarray(a)
def plancha(ims,out,n=8,k=2,nom=None):
    from PIL import ImageDraw
    c=128*k; H=Image.new('RGB',(n*c,((len(ims)+n-1)//n)*(c+12)),(70,86,95)); d=ImageDraw.Draw(H)
    for i,im in enumerate(ims): b=im.resize((c,c),0); x,y=i%n*c,i//n*(c+12); H.paste(b,(x,y),b); d.text((x+3,y+c),nom[i] if nom else str(i),fill='white')
    H.save(out)
if __name__=='__main__':      # .venv-art/bin/python tools/blender/cartas_pixel.py cinta bala ... : de out/finas a assets/source/hud/cartas/finas
    A=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(A,'..','..','assets/source/hud/cartas/finas'); os.makedirs(D,exist_ok=True)
    for k in sys.argv[1:]: paleta(pixela(os.path.join(A,'out/finas',k),sky=k.startswith('pir') or k=='pinza')).save(os.path.join(D,k+'.png'))

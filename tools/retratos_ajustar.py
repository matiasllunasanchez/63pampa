import sys, colorsys
from PIL import Image
import os
P=os.path.join(os.path.dirname(__file__),'..','assets')+'/source/retratos/pixel/'
GEST=['sonrisa','preocupado','enojado','sorpresa','triste']
def hls(p): return colorsys.rgb_to_hls(*(c/255 for c in p))
def rgb(h,l,s): return tuple(int(round(c*255)) for c in colorsys.hls_to_rgb(h,l,s))
SMIN=0.25
def skin(p,y,ymin):
    h,l,s=hls(p); return y>=ymin and 0.02<=h<=0.11 and s>SMIN and 0.2<l<0.85
def stats(im,ymin):
    px=im.load(); L=[];S=[]
    for y in range(108):
        for x in range(108):
            if skin(px[x,y],y,ymin): h,l,s=hls(px[x,y]); L.append(l); S.append(s)
    return sum(L)/len(L), sum(S)/len(S)
def shirt(p,y): # gris del Turco: poca saturación, oscuro-medio, abajo
    h,l,s=hls(p); return y>=72 and s<0.12 and 0.12<l<0.6
def shirt_ref(im):
    px=im.load(); H=[];S=[];L=[]
    for y in range(72,108):
        for x in range(108):
            h,l,s=hls(px[x,y])
            if 0.5<h<0.66 and s>0.08 and 0.2<l<0.65: H.append(h);S.append(s);L.append(l)
    return sum(H)/len(H), sum(S)/len(S)
# juego: (base de piel, carpeta, prefijo, salida, camisa del Turco, saturación mínima de piel, gestos)
SETS={
 'turco_radio':('radio/turco_radio_base.png','radio','turco_radio','%s_%s_aj.png',True,0.25,['base']+GEST),
 'pichon_radio':('radio/pichon_radio_base.png','radio','pichon_radio','%s_%s_aj.png',False,0.25,GEST),
 'tero_casco':('casco/tero_casco_base.png','casco','tero_casco','%s_%s_aj.png',False,0.15,GEST),
}
for name in sys.argv[1:]:
    if name in SETS: bpath,d,pre,out,doshirt,SMIN,gests=SETS[name]
    else: bpath,d,pre,out,doshirt,SMIN,gests='bases/%s_base.png'%name,'gestos_edit',name,'%s_%s_aj.png',name=='turco',0.25,GEST
    ymin = 30 if name.startswith('turco') else 0
    FACE = (38,30,80,82) if name=='tero_casco' else None
    base=Image.open(P+bpath).convert('RGB')
    bL,bS=stats(base,ymin)
    if doshirt: sh,ss=shirt_ref(Image.open(P+'bases/turco_base.png').convert('RGB'))
    for g in gests:
        f=P+'%s/%s_%s.png'%(d,pre,g)
        im=Image.open(f).convert('RGB'); px=im.load()
        bg=set(); st=[(0,y) for y in range(108)]+[(107,y) for y in range(108)]+[(x,0) for x in range(108)]
        b0=px[0,0]
        while st:
            x,y=st.pop()
            if (x,y) in bg or not(0<=x<108 and 0<=y<108): continue
            p=px[x,y]
            if sum(abs(p[i]-b0[i]) for i in range(3))>30: continue
            bg.add((x,y)); st+= [(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
        L,S=stats(im,ymin); k=max(1.0,bL/L)
        for y in range(108):
            for x in range(108):
                p=px[x,y]
                if skin(p,y,ymin):
                    h,l,s=hls(p); px[x,y]=rgb(h,min(0.95,l*k),min(1,s*bS/S))
                elif FACE and FACE[0]<=x<=FACE[2] and FACE[1]<=y<=FACE[3] and (x,y) not in bg:
                    h,l,ss_=hls(p)
                    if 0.02<=h<=0.11 and 0.06<ss_<=SMIN and 0.22<l<0.8: px[x,y]=rgb(h,l,min(SMIN+0.05,ss_*bS/S))
                elif doshirt and shirt(p,y) and (x,y) not in bg:
                    h,l,s=hls(p); px[x,y]=rgb(sh,l,ss)
        im.save(P+d+'/'+out%(pre,g))
        print(name,g,'L %.3f->%.3f'%(L,bL))

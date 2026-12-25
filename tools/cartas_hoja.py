"""LA HOJA DE LAS CARTAS (24/12/2026): arma assets/hud/cartas.png, 128 px por cuadro, 8 columnas, en el orden de ICONOS (src/data/iconos_cartas.js):
    .venv-art/bin/python tools/cartas_hoja.py
Cada cuadro sale de su estampita (assets/world/album, assets/source/album/estampas) o, si no la hay, de assets/source/hud/cartas/finas/*.png:
esas las hornea tools/blender/cartas_horno.py (modelos en cartas_finas.py) y las pasa a pixel art tools/blender/cartas_pixel.py."""
from PIL import Image, ImageDraw
import math, os, re
M=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),''); A=M+'assets/world/album/est_%s.png'; E=M+'assets/source/album/estampas/%s.png'; H=M+'assets/source/hud/cartas/%s.png'; B=M+'assets/source/hud/cartas/finas/%s.png'
src=open(M+'src/data/iconos_cartas.js',encoding='utf8').read(); VIEJOS=re.findall(r"'(\w+)'",re.sub('//.*','',re.search(r'ICONOS = \[(.*?)\];',src,re.S)[1]))
K=VIEJOS
F={'canon':H%'metralla_e','llave':H%'llave_d','dagger_posc':M+'assets/source/hud/carta_dagger_posc.png','espoleta':A%'espoletas','espoleta2':E%'espoletas','chafitas':A%'chafitas','chapa':E%'chapa','chapa2':E%'chapa_entera','casco':A%'concentracion','arena':A%'concentracion','a4':E%'rasante_b',
 'caja_herr':A%'fallas_a4','motor':E%'fallas_c','rasante':A%'rasante','radar':A%'radar_guardia','radar_malv':A%'radar_malvinas','auriculares':A%'tracker','antena':A%'guerra_elec','terreno':A%'terreno','itb':A%'itb','paracaidas':E%'kit','fideos':A%'fideos','eyeccion':A%'eyeccion',
 'llave_bomba':A%'bomba_trabada','colt':A%'colt','metralla':A%'metralla','vuelta':E%'vuelta','pirueta':B%'pir_loyo'}
def dura(im): im=im.convert('RGBA'); im.putalpha(im.getchannel('A').point(lambda a:255 if a>127 else 0)); return im
ch=dura(Image.open(A%'chafitas')); bb=ch.getbbox(); W=ch.width
def bolsa():                       # la bolsa sola, sin el atado de al lado
    b=ch.copy(); d=ImageDraw.Draw(b); d.rectangle((78,87,127,127),fill=(0,0,0,0)); return b.crop(b.getbbox())
bo=bolsa(); at=ch.crop((78,84,112,118)); at=at.crop(at.getbbox())
def pon(L):
    c=Image.new('RGBA',(128,128)); [c.alpha_composite(i,(x,y)) for i,x,y in L]; return c
def chaf(k):
    w,h=bo.size
    if k=='chaf2': return pon([(bo,4,14),(bo,128-w-4,26)])
    if k=='chaf3': return pon([(bo,(128-w)//2,2),(bo,2,30),(bo,126-w,30)])
    if k=='chaf4': return pon([(bo,14,0),(bo,128-w-6,4),(bo,2,34),(bo,128-w-20,36)])
    if k=='chaf_den':
        s=bo.crop((0,0,w,int(h*.42))); q=s.load(); [q.__setitem__((x,y),(0,0,0,0)) for x in range(s.width) for y in range(s.height) if q[x,y][0]-q[x,y][2]>14]; c=pon([(s.transpose(0),max(0,(128-w)//2-14),4),(s,(128-w)//2+16,2),(s.transpose(0),(128-w)//2,0),(bo,(128-w)//2,128-h-6)]); return c
    c=pon([(bo,(128-w)//2,14)]); f=Image.new('RGBA',(128,128)); d=ImageDraw.Draw(f)       # recarga: la flecha que vuelve
    for g,col in ((9,(16,18,20,255)),(6,(240,190,60,255))):
        d.arc((8-(g-6)/2,8-(g-6)/2,120+(g-6)/2,120+(g-6)/2),20,110,fill=col,width=g); d.arc((8-(g-6)/2,8-(g-6)/2,120+(g-6)/2,120+(g-6)/2),200,290,fill=col,width=g)
    for a in (110,290):
        r=math.radians(a); cx,cy=64+53*math.cos(r),64+53*math.sin(r); t=(-math.sin(r),math.cos(r)); n=(math.cos(r),math.sin(r))
        P=lambda k:[(cx+t[0]*13*k,cy+t[1]*13*k),(cx+n[0]*10*k-t[0]*2*(k-1)*3,cy+n[1]*10*k-t[1]*2*(k-1)*3),(cx-n[0]*10*k-t[0]*2*(k-1)*3,cy-n[1]*10*k-t[1]*2*(k-1)*3)]
        d.polygon(P(1.28),fill=(16,18,20,255)); d.polygon(P(1),fill=(240,190,60,255))
    f.alpha_composite(c); return f
def cuadro(k): return chaf(k) if k in ('chaf2','chaf3','chaf4','chaf_rec','chaf_den') else dura(Image.open(F.get(k,B%k)))
if __name__=='__main__':
    hoja=Image.new('RGBA',(1024,128*((len(K)+7)//8))); lados={}
    for i,k in enumerate(K):
        im=cuadro(k); lados[k]=im.width; dy=4 if k=='canon' else 0; hoja.alpha_composite(im.crop((0,0,im.width,im.height-dy)) if dy else im,(i%8*128,i//8*128+dy))
    hoja.save(M+'assets/hud/cartas.png',optimize=True); print(len(K),'cuadros; a 96:',[k for k,v in lados.items() if v!=128])

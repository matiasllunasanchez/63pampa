# EXPLOSIONES NUEVAS, paso 3 de 3: los cuadros crudos -> la hoja (arriba: sol, cielo y calor; abajo: cuerpo) y sus cajas. Con el python de Blender (numpy).
#   python explosion_empaca.py 192 salida.png salida.js aire1=aire_1.raw:20:10 aire2=aire_2.raw:20:11.5 suelo1=suelo_2.raw:20:13 suelo2=suelo_5.raw:20:13
#   la hoja va a assets/world/explosions/fina.png y las cajas a src/data/explosiones.js
import sys,numpy as np,zlib,struct,json
px=int(sys.argv[1]); png,js=sys.argv[2:4]; W=2048; X=Y=H=0;
# deshilacha: lo que llega al borde de la simulacion se deshace en jirones, no se corta recto (abajo, en las de suelo, si apoya)
rng=np.random.default_rng(4); ru=rng.random((px//6+2,px//6+2)); ru=ru.repeat(6,0).repeat(6,1)[:px,:px]; ru=(ru+np.roll(ru,3,0)+np.roll(ru,3,1)+np.roll(ru,5,0))/4
yy,xx=np.mgrid[0:px,0:px]
def deshilacha(c,suelo):
    d=np.minimum(np.minimum(xx,px-1-xx),yy if suelo else np.minimum(yy,px-1-yy)); c[d<4+ru*30]=0
    if suelo: c[px-1-yy<(ru-.3)*46]=0   # el pie, en jirones: cortado recto parecia una caja apoyada
    return c
piezas=[]; info={}
for a in sys.argv[4:]:
    nom,r=a.split('='); f,n,m=r.split(':'); n=int(n); A=np.fromfile(f,np.uint8).reshape(px,px*n,4); info[nom]={'m':float(m),'f':[]}
    for i in range(n):
        c=deshilacha(A[:,i*px:(i+1)*px].copy(),nom.startswith('suelo')); c[c[...,3]<40]=0; ys,xs=np.nonzero(c[...,3]>=40)
        if len(ys)<4: info[nom]['f'].append([0,0,1,1,0,0]); continue
        y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1; piezas.append((nom,i,x0,y0,c[y0:y1,x0:x1])); info[nom]['f'].append(None)
piezas.sort(key=lambda p:-p[4].shape[0]); lugar=[]
for nom,i,x0,y0,c in piezas:
    h,w=c.shape[:2]
    if X+w+2>W: X=0; Y+=H+2; H=0
    lugar.append((X,Y,c)); H=max(H,h); info[nom]['f'][i]=[int(X),int(Y),int(w),int(h),int(x0-px//2),int(y0-(px if nom.startswith('suelo') else px//2))]; X+=w+2
T=Y+H+2; hoja=np.zeros((T*2,W,3),np.uint8)
for x,y,c in lugar: h,w=c.shape[:2]; hoja[y:y+h,x:x+w]=c[...,:3]; hoja[T+y:T+y+h,x:x+w]=c[...,3:4]
ch=lambda t,d: struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)); raw=b''.join(b'\0'+hoja[i].tobytes() for i in range(T*2))
open(png,'wb').write(b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',W,T*2,8,2,0,0,0))+ch(b'IDAT',zlib.compress(raw,9))+ch(b'IEND',b''))
open(js,'w').write('// GENERADO por tools/blender/explosion_empaca.py: las cajas de assets/world/explosions/fina.png. No se edita a mano.\n// Cada cuadro: [x, y, ancho, alto, corrido x, corrido y] en pixeles; `m` = lo que mide el cuadro entero en la simulacion.\nexport const EXPLO_PX = %d, EXPLO_W = %d, EXPLO_H = %d;\nexport const EXPLO = %s;\n'%(px,W,T,json.dumps(info,separators=(',',':'))))
print('hoja',W,T*2,len(piezas))

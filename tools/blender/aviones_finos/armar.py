# armar.py <raiz del juego> [procesos]: pasa lo horneado a <raiz>/assets/…/<hoja>_up.png y _up_n.png (con el armado final) y escribe aviones_hojas.js. PISA lo que haya: probar antes sobre una copia, y con TODAS las hojas en <trabajo>/lote (la lista se rehace entera).
import json,glob,os,sys; from PIL import Image; from multiprocessing import Pool
Image.MAX_IMAGE_PIXELS=None
AQUI=os.path.dirname(os.path.abspath(__file__))+'/'; S=(os.environ.get('AVIONES_TRABAJO') or os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','out','aviones')))+'/'; J=os.path.abspath(sys.argv[1])
def una(t):
    a,b,n=t; im=Image.open(a)
    if n: im.convert('RGB').save(b,optimize=False,compress_level=9)
    else:
        im=im.convert('RGBA'); al=im.getchannel('A'); q=im.convert('RGB').quantize(256,method=Image.MEDIANCUT,dither=0) if len(im.convert('RGB').getcolors(1<<24))>255 else im.convert('RGB').quantize(255,method=Image.MEDIANCUT,dither=0)
        # la paleta exacta: el color 0 es el aire
        c=sorted({v for _,v in im.convert('RGB').getcolors(1<<24)}); 
        if len(c)<=256:
            import numpy as np
            A=np.array(im); k=(A[...,0].astype(np.uint32)<<16)|(A[...,1].astype(np.uint32)<<8)|A[...,2]; on=A[...,3]>0; u=np.unique(k[on]); idx=np.zeros(k.shape,np.uint8); idx[on]=np.searchsorted(u,k[on])+1; assert len(u)<=255
            q=Image.fromarray(idx,'P'); q.putpalette([0,0,0]+[x for v in u.tolist() for x in (v>>16,v>>8&255,v&255)]); q.save(b,transparency=0,optimize=False,compress_level=9); return os.path.getsize(b)
        raise SystemExit('mas de 256 colores '+a)
    return os.path.getsize(b)
if __name__=='__main__':
    USA=[]; D={}; T=[]; import hashlib; H={}; REL={}
    for f in sorted(glob.glob(S+'lote/fichas/*.json')):
        n=os.path.basename(f)[:-5]; k=n.replace('__','/'); D[k]=json.load(open(f)); base=J+'/assets/'+('world/' if k.startswith('enemies/') else 'planes/')+k+'_up'
        if not k.startswith('enemies/'):
            q=hashlib.md5(open(S+'lote/av/'+n+'_n.webp','rb').read()).hexdigest()
            if q in H and all(D[k][z]==D[H[q]][z] for z in 'xywhk'): REL[k]=H[q]      # el relieve ya esta en otra hoja (las pinturas del mismo avion)
            else: H[q]=k
        for x in ('',) if k in REL else ('','_n'):
            a,b=S+'lote/av/'+n+x+'.webp',base+x+'.png'; USA.append((a,b))
            if not os.path.exists(b) or os.path.getmtime(a)>os.path.getmtime(b): T.append((a,b,x))
    with Pool(int(sys.argv[2]) if len(sys.argv)>2 else 3) as p: p.map(una,T,4)
    open(J+'/src/render/aviones_hojas.js','w').write("// GENERADO por tools/blender/aviones_finos/armar.py. Las hojas nuevas de los aviones (`<hoja>_up.png`): [ancho del cuadro, x, y, ancho y alto del recorte, columnas, vista, de que hoja es el relieve si no es propio]\nconst F = {\n"+''.join("  '%s': [%d, %d, %d, %d, %d, %d, '%s'%s],\n"%(k,v['fw'],v['x'],v['y'],v['w'],v['h'],v['k'],v['v'],", '%s'"%REL[k] if k in REL else '') for k,v in D.items())+"};\nexport const FICHAS_AV = Object.fromEntries(Object.entries(F).map(([id, [fw, x, y, w, h, k, v, n]]) => [id, { fw, x, y, w, h, k, v, n }]));\n")
    B3=json.load(open(AQUI+'boca3d.json')); from boca3d import RAS
    open(J+'/src/render/aviones_hojas.js','a').write("// donde esta la boca de la turbina en el modelo (alto y hacia atras), y cuanto se le levanta la trompa en el poder RASANTE (`ras_pitch`)\nexport const BOCA3D = { "+', '.join("'%s': [%g, %g, %g]"%(k,v[0],v[1],RAS[k]) for k,v in B3.items())+" };\n")
    P3=json.load(open(AQUI+'puntas3d.json')); RP=json.load(open(AQUI+'raspitch.json')); from lote import CAR; RC={CAR[k]:v for k,v in RP.items()}
    open(J+'/src/render/aviones_hojas.js','a').write("// la punta del ala derecha en el modelo [x, y, z] y lo que se le levanta la trompa en el poder\nexport const PUNTA3D = { "+', '.join("'%s': [%g, %g, %g, %g]"%(k,*v,RC[k]) for k,v in P3.items())+" };\n")
    tot=sum(os.path.getsize(b) for a,b in USA); print(len(D),'hojas,',len(T),'nuevas,',len(REL),'relieves compartidos,',tot>>20,'MB en PNG,',sum(os.path.getsize(a) for a,b in USA)>>20,'MB en webp')

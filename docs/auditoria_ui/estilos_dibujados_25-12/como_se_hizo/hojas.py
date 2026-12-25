import sys; from PIL import Image, ImageDraw, ImageFont
D=sys.argv[1]+'/'; F=ImageFont.truetype('/Users/matymun/personal/games/63pampa/assets/fonts/JosefinSans-Bold.ttf',30); N=dict(tinta='TINTA',anime='ANIME',lapiz='LÁPIZ Y ACUARELA')
def pon(im,q,xy,t):
    im.paste(q.convert('RGB').resize((1200,675),1),xy); d=ImageDraw.Draw(im); w=d.textlength(t,font=F); d.rectangle([xy[0],xy[1],xy[0]+w+28,xy[1]+44],fill='#14110f'); d.text((xy[0]+14,xy[1]+9),t,font=F,fill='#f6f1e4')
L=dict(buque=('ataque_al_buque',['tinta','anime']),conc=('concentracion',['tinta','anime','lapiz']),islas=('las_islas',['anime']),golpe=('explosion',['tinta','anime','lapiz']))
for i,(k,(n,es)) in enumerate(L.items(),1):
    q=[('HOY',Image.open(f'ref/{k}.png'))]+[(N[e],Image.open(f'sal/{k}_{e}.png')) for e in es]
    for e in es: Image.open(f'sal/{k}_{e}.png').save(f'{D}{i}_{n}_{e}.png')
    f=(len(q)+1)//2; im=Image.new('RGB',(2412,f*687-12),'#14110f')
    for j,(t,a) in enumerate(q): 
        x=606 if len(q)==3 and j==2 else (j%2)*1212; pon(im,a,(x,j//2*687),t)
    im.save(f'{D}hoja_{i}_{n}.jpg',quality=90)
R=[(0,466,1000,563),(12,412,96,563),(12,10,284,62)]; T=dict(buque=[(288,10,712,62),(716,10,990,62)],islas=[(716,10,990,62)])
im=Image.new('RGB',(2412,675),'#14110f')
for j,k in enumerate(('buque','islas')):
    a=Image.open(f'sal/{k}_anime.png').convert('RGB'); h=Image.open(f'ref/{k}.png').convert('RGB')
    for r in R+T[k]: r=tuple(int(v*1.92) for v in r); r=(r[0],r[1],min(1920,r[2]),min(1080,r[3])); a.paste(h.crop(r),r[:2])
    im.paste(a.resize((1200,675),1),(j*1212,0))
im.save(D+'con_el_tablero_de_hoy.jpg',quality=90)

// LAS ISLAS CON UPGRADE (22/12/2026, el autor: "la ISLA esta bastante atras de pasillo a nivel grafico, fijate si podemos aplicar lo mismo a
// ISLAS"). El mapa, la altura y el choque no cambian (systems/islas/mundo.js, terreno3d.js): aca solo cambia COMO SE PINTA, con el pixel
// fino, los colores, la luz y el cielo del pasillo (render/tierra_nueva.js, mar_nuevo.js, cielo_nuevo.js, climas_nuevos.js).
//
// DOS PASADAS. El rayo por el relieve es lo caro: primero se recorre en un cuadro CHICO (un pixel cada cuatro), que solo guarda hasta donde se
// puede avanzar sin tocar nada; despues cada pixel fino arranca desde ahi y le quedan unos pocos pasos.
//
// Lo llama systems/three-arena.js con lo que game.js le pasa (`w.fino`): systems no importa render.
import { RAMPA } from './tierra_nueva.js';
import { clima, climaDeIslas } from './climas_nuevos.js';
import { imagenesDelCielo } from './cielo_nuevo.js';
import { upgrade } from '../core/upgrade.js';
import { oscuridad } from './edificios_nuevos.js';
import * as riscos from './riscos_islas.js';
const THREE = window.THREE || null;

export const FINO = 2, CHICO = 2;   // pixeles por pixel del juego en el cuadro fino; y cuantos del juego por pixel del chico
// EL CLIMA DE LAS ISLAS (data/islas_clima.js) -> la luz del pasillo que le toca (render/climas_nuevos.js)
const LUZ = { cubierto: 'cloudy', llovizna: 'cloudy', chubascos: 'cloudy', temporal: 'storm', nevisca: 'cloudy', niebla: 'cloudy', despejado: 'clear' };
/** Por cuadro (game.js): el clima de las islas manda la luz de todo lo que se dibuja; null: vuelve a mandar el cielo elegido. */
export function luzDeIslas(cl) { climaDeIslas(cl && upgrade('cielo') ? { a: LUZ[cl.id] || 'cloudy', de: LUZ[cl.de] || 'cloudy', k: cl.k == null ? 1 : cl.k } : null); }

const MAXC = 14, MAXB = 5;
const VS = `in vec3 position; void main(){ gl_Position=vec4(position.xy,0.,1.); }`;
// lo comun: el mapa, su altura y las nubes (las mismas cuentas de systems/islas/terreno3d.js)
const comun = DET => `precision highp float; precision highp int;
uniform sampler2D uHeight,uBiome,uCloud,uDetail; uniform vec2 uMap,uOrg,uNF,uPP; uniform vec3 uCam,uCR,uCU,uCF,uSun;
uniform float uFoc,uTime,uTile,uHMax,uMar,uBruma,uNubes,uOscuro,uNieveH,uFlash;
#define CB 700.
#define CT 860.
#define FARD 14000.
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
${DET}
vec2 muv(vec2 xz){ return (xz+uOrg)/uMap; }
float hgt(vec2 xz){ float c=textureLod(uHeight,muv(xz),0.).r; return c+detAmp(c)*textureLod(uDetail,xz/uTile,0.).r; }
float cov(vec2 xz){ vec4 c=textureLod(uCloud,xz/uTile,0.); float k=c.r+uNubes*(.35+.65*vnoise(xz/2600.)); return clamp(k+(c.g-.5)*.6*k,0.,1.); }
float ctopAt(vec2 xz,float c){ float bl=vnoise(xz/90.)*.6+vnoise(xz/30.)*.4; return CB+8.+70.*pow(c,.8)+(bl-.45)*40.*sqrt(c); }
float cbot(float c){ return CB+34.*(1.-c)*(1.-c); }
bool inCloud(vec3 q){ float c=cov(q.xz); return c>.03&&q.y<ctopAt(q.xz,c)&&q.y>cbot(c); }
vec3 rayo(vec2 fc,float foc){ return normalize(uCF+((fc.x-uPP.x)/uFoc)*uCR*foc+((fc.y-uPP.y)/uFoc)*uCU*foc); }
`;
// LO QUE SIGUE AL TERRENO: lo comparten el suelo y el pasto (que no crece en el agua ni en la roca). Va despues de rz
const FORMA = `// LA FORMA DEL TERRENO (25/12, el autor: "suelo y cerros"): del mapa salen el fondo de cada cañadon y el filo de cada loma, y con eso se decide QUE hay
// en cada lugar. Antes lo decidian manchas al azar y el campo parecia una tela camuflada. Devuelve: x metros al fondo del cañadon, y cuanto se
// curva para arriba (1/m), z metros al filo, w cuanto se curva para abajo; hm, la altura media de alrededor
vec4 forma(vec2 q,float h0,out float hm,out vec2 gs){ const float E=110.; vec2 m=muv(q); 
  #define HH(x,y) textureLod(uHeight,m+vec2(x,y)*E/uMap,0.).r
  float e=HH(1.,0.),w=HH(-1.,0.),s=HH(0.,1.),n=HH(0.,-1.),k=HH(1.,1.)+HH(-1.,-1.)-HH(1.,-1.)-HH(-1.,1.); hm=(e+w+s+n)*.25; gs=vec2(e-w,s-n)/(2.*E);
  float a=(e+w-2.*h0)/(E*E),b=k/(4.*E*E),d=(s+n-2.*h0)/(E*E),r=length(vec2((a-d)*.5,b)),l1=(a+d)*.5+r,l2=(a+d)*.5-r,an=.5*atan(2.*b,a-d+1e-9); vec2 v=vec2(cos(an),sin(an));
  return vec4(l1>1e-5?dot(gs,v)/l1:1e4,l1,l2<-1e-5?dot(gs,vec2(-v.y,v.x))/l2:1e4,-l2); }
// EL AGUA DEL CAMPO: x cuanto hay, y la orilla de turba pelada, z la franja verde, w cerca de una laguna. px: metros por pixel
vec4 mojado(vec2 q,float h,vec4 F,float ps,float px,float ga,float gb){
  // EL ARROYO en el fondo del cañadon: mas ancho cuanto mas hondo; ni en una olla cerrada ni cruzando un filo
  float cur=abs(F.x+(rz(q*.021).x-.5)*30.+(rz(q*.085+4.).x-.5)*9.),an=(1.+3.*smoothstep(3e-4,1.6e-3,F.y))*(.7+.6*rz(q*.05).x),fi=smoothstep(2.5e-4,7e-4,F.w)*(1.-smoothstep(20.,80.,abs(F.z))),va=smoothstep(2.4e-4,4.4e-4,F.y)*smoothstep(3.,7.,h)*(1.-smoothstep(130.,185.,h))*(1.-smoothstep(.5,1.,-F.w/mix(7e-4,1.6e-4,smoothstep(70.,150.,h))))*(1.-fi); an*=.25+.75*va;
  float ag=va*(1.-smoothstep(an,an+max(.5,px*1.2),cur))*min(1.,an*1.6/px);
  // LAS LAGUNAS del llano
  float lg=rz(q*.0125+50.).x*.72+rz(q*.047+13.).x*.28-.745,pl=(1.-smoothstep(.03,.075,ps))*(1.-smoothstep(3e-4,8e-4,F.w))*smoothstep(4.,9.,h)*(1.-smoothstep(170.,230.,h)); if(pl<.4) lg=-1.;
  return vec4(max(ag,smoothstep(0.,.006+.0006*px,lg)),va*(1.-smoothstep(an+1.,an+3.5+ga*3.,cur)),va*(1.-smoothstep(8.,34.,cur+(gb-.5)*16.)),smoothstep(-.045,-.012,lg)); }`;
// ------------------------------------------------------------------------------------------------ EL CUADRO CHICO
// r: hasta donde se avanza sin que el suelo entre en el cono del pixel chico · g: donde empieza la nube (o -1)
const FS_CHICO = DET => `${comun(DET)}
out vec4 o; uniform float uK;   // uK: pixeles finos por pixel chico
void main(){ vec3 rd=normalize(uCF+((gl_FragCoord.x*uK-uPP.x)/uFoc)*uCR+((gl_FragCoord.y*uK-uPP.y)/uFoc)*uCU), ro=uCam; float cono=1.5*uK/uFoc;
  float tW=rd.y<-1e-5?ro.y/(-rd.y):1e9, tM=min(FARD,tW), t=0.;
  if(ro.y>uHMax) t=rd.y<-1e-5?(ro.y-uHMax)/(-rd.y):1e9;
  float seg=t; if(t<tM) for(int i=0;i<150;i++){ vec3 p=ro+rd*t; float d=p.y-hgt(p.xz); if(d<t*cono+.15) break; seg=t; if(p.y>uHMax&&rd.y>0.){ seg=1e9; break; } t+=max(d*.42,.35+t*(i<70?.0016:.008)); if(t>tM){ seg=t; break; } }
  float ta,tb,tc=-1.; if(abs(rd.y)<1e-5){ ta=(ro.y>CB&&ro.y<CT)?0.:1e9; tb=FARD; } else { float a=(CB-ro.y)/rd.y,b=(CT-ro.y)/rd.y; ta=max(min(a,b),0.); tb=max(a,b); } tb=min(min(tb,13000.),seg<1e8?max(seg*1.1,tM):13000.);
  if(ta<tb){ float s=ta+6.,sp=ta; for(int i=0;i<64;i++){ if(inCloud(ro+rd*s)){ tc=sp; break; } sp=s; s+=max(16.,s*.018); if(s>tb) break; } }
  o=vec4(seg,tc,0.,1.); }`;

// ------------------------------------------------------------------------------------------------ EL CUADRO FINO
const FS = DET => `${comun(DET)}
uniform highp sampler2D uChico; uniform float uK,uMv,uEst; uniform sampler2D uCi0,uCi1,uCi2,uCj0,uCj1,uCj2; uniform float uCm,uAstro;
uniform vec3 uRef[4],uHondo,uCuerpo,uBrillo,uEsp,uLz,uTope,uTopeT,uB1,uB2,uCh1,uCh2; uniform float uAmb,uSolT;
uniform vec4 uCo[${MAXC}],uBu[${MAXB}]; uniform vec2 uBv[${MAXB}]; uniform int uNc,uNb;   // lo parado en el campo: x, z, radio, alto; los buques: x, z, medio largo, media manga y su rumbo (seno, coseno)
out vec4 o;
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
vec3 rz(vec2 p){ vec2 i=floor(p),f=p-i; vec2 u=f*f*(3.-2.*f),d=6.*f*(1.-f); ivec2 a=ivec2(i);
  float A=h2(a),B=h2(a+ivec2(1,0)),C=h2(a+ivec2(0,1)),D=h2(a+ivec2(1,1)),k=A-B-C+D; return vec3(A+(B-A)*u.x+(C-A)*u.y+k*u.x*u.y,d*(vec2(B-A,C-A)+k*u.yx)); }
vec3 rz(vec2 p,int per){ return rz(p); }   // (el mapa no da la vuelta como el carril: sin periodo)
${RAMPA}
const vec3 SOL=vec3(1.,.66,.33);
vec3 tonos(vec3 c,float n){ float l=max(dot(c,vec3(.30,.55,.15)),.001),e=sqrt(l)*n,q=floor(e+.5)/n; return c*(q*q/l); }
// EL CIELO DEL PASILLO (render/cielo_nuevo.js), envuelto alrededor: 860 px son la vuelta entera, con el astro en su rumbo. Atras de todo, donde
// la imagen termina, se funde con un pedazo de ella misma
vec4 capa(sampler2D s,float x,float y,float al){ return textureLod(s,vec2(x/860.+.5,(y+.0)/al),0.); }
vec3 cieloDe(sampler2D a,sampler2D b,sampler2D c,float x,float y,float dv){
  float yy=clamp(y+6.,.5,329.5), d=x>0.?x-430.:x+430.; vec3 q=capa(a,clamp(x,-429.5,429.5),yy,330.).rgb; if(abs(d)<110.) q=mix(q,capa(a,-190.+d,yy,330.).rgb,smoothstep(110.,20.,abs(d)));
  if(y>=0.&&y<96.){ vec4 u=y<30.?capa(b,mod(x+dv*.35+430.,860.)-430.,y,30.):vec4(0.); q=q*(1.-u.a)+u.rgb*1.; vec4 v=capa(c,mod(x+dv+430.,860.)-430.,y,96.); q=q*(1.-v.a)+v.rgb; } return q; }
float rumbo(vec3 rd){ vec2 h=normalize(rd.xz),s=normalize(uSun.xz); return atan(h.x*s.y-h.y*s.x,dot(h,s))*-136.9; }
vec3 cielo(vec3 rd){ float x=rumbo(rd), y=135.*rd.y/max(length(rd.xz),.02), dv=uTime*.8; vec3 c=cieloDe(uCi0,uCi1,uCi2,x,y,dv); if(uCm<.995) c=mix(cieloDe(uCj0,uCj1,uCj2,x,y,dv),c,uCm); return c; }
vec3 bruma0(vec3 rd){ return cielo(normalize(vec3(rd.x,.012*length(rd.xz),rd.z)))*.5+mix(uB2,uRef[0],.35)*.5; }   // el aire de lejos: el color del horizonte en ese rumbo
vec3 reflejo(float e){ e=clamp(e,0.,1.); return e<.08?mix(uRef[0],uRef[1],e/.08):e<.30?mix(uRef[1],uRef[2],(e-.08)/.22):mix(uRef[2],uRef[3],clamp((e-.30)/.40,0.,1.)); }
float cloudSh(vec3 p){ return 1.-smoothstep(.05,.3,cov(p.xz+uSun.xz*((CB+70.-p.y)/uSun.y)))*.30; }
vec2 campo(vec2 q){ float a=rz(q*.03125).x*.6+rz(q*.109375+31.).x*.4,b=rz(q*.046875+77.).x*.65+rz(q*.15625+5.).x*.35; return vec2(smoothstep(.34,.66,a),smoothstep(.60,.72,b)); }
// LA ORILLA: metros hasta donde el mapa cruza el nivel del mar (positivo tierra adentro) y el punto de la costa que le toca. Sale de la altura y de
// la pendiente suave del mapa
float costa(vec2 p,out vec2 pc,out float pend){ float e=24.,h=textureLod(uHeight,muv(p),0.).r; vec2 g=vec2(textureLod(uHeight,muv(p+vec2(e,0.)),0.).r-textureLod(uHeight,muv(p-vec2(e,0.)),0.).r,textureLod(uHeight,muv(p+vec2(0.,e)),0.).r-textureLod(uHeight,muv(p-vec2(0.,e)),0.).r)/(2.*e);
  pend=max(length(g),.004); float u=clamp(h/pend,-400.,400.); pc=p-g/pend*u; return u; }
// LA LENGUA DE LA RESACA (la de render/tierra_nueva.js): cada ola sube de golpe en lenguas desparejas y vuelve despacio, pareja y fina. Aca la costa
// dobla para cualquier lado: el lugar es el punto de la costa y la fase va por manchones grandes
vec4 resaca(vec2 pc,float an){ float t=uTime*.135+rz(pc*.0085).x*2.6+rz(pc*.031+9.).x*.5,n=floor(t),c=t-n; vec2 id=vec2(mod(n,61.)*7.,3.);
  float a=rz(pc*.0625+id).x,b=rz(pc*.25+id).x,d=rz(pc*.875+id).x,g=rz(pc*2.5+id).x,lo=abs(2.*a-1.),lo2=abs(2.*b-1.),llega=.30+.70*min(1.,lo*1.05+lo2*.40);
  float e=clamp(c+((llega-.68)*.26+(b-.5)*.10)*sin(c*3.1416),0.,1.),sube=e<.36?1.-pow(1.-e/.36,1.8):1.-pow((e-.36)/.64,1.6),av=smoothstep(0.,.05,e)*(1.-smoothstep(.29,.41,e));
  return vec4(an*.62*sube*(llega+av*((lo2-.45)*.42+(d-.5)*.34+(g-.5)*.14)),av,an*.62*llega,e); }
#define ARENA 11.
// LA SOMBRA de lo que esta parado: con sol, larga hacia el otro lado; siempre, la mancha oscura donde apoya
float sombra(vec2 p){ float s=0.; vec2 d=normalize(uSun.xz); for(int i=0;i<uNc;i++){ vec4 c=uCo[i]; vec2 r=p-c.xy; float l=-dot(r,d),a=abs(r.x*d.y-r.y*d.x),L=max(3.,c.w*3.2); s=max(s,.62*(1.-smoothstep(c.z*.55,c.z*1.10+1.,length(r))));
    if(uSolT>.05&&l>-c.z&&l<L) s=max(s,uSolT*1.4*(1.-smoothstep(c.z*.55,c.z*.80+.4+l*.03,a))*(1.-smoothstep(L*.45,L,l))*smoothstep(-c.z,0.,l)); } return min(s,1.); }
vec3 espuma(vec3 c,float e){ return e>.62?vec3(.86,.74,.60)*uEsp:e>.42?vec3(.64,.55,.47)*uEsp:mix(c,vec3(.46,.41,.38)*uEsp,.75); }

${FORMA}
// una huella: la linea donde un ruido grande vale la mitad, en metros
float linea(vec2 q,float f,float s){ vec3 r=rz(q*f+s); return abs(r.x-.5)/max(length(r.yz)*f,f*.35); }

vec3 suelo(vec3 p,float t,vec3 rd,vec2 pie){
  vec2 uv=muv(p.xz),q=p.xz; vec4 hs=textureLod(uHeight,uv,0.),dd=textureLod(uDetail,q/uTile,0.),bio=textureLod(uBiome,uv,0.); float a=detAmp(hs.r),h=hs.r+a*dd.r;
  vec3 cn=vec3(hs.g,sqrt(max(1.-hs.g*hs.g-hs.b*hs.b,1e-4)),hs.b); vec2 g=-cn.xz/cn.y+a*dd.gb; float emp=length(g);
  // el pasto de cerca tiene sus propias lomitas
  float fino=1.-smoothstep(.15,.9,pie.y*.22); if(fino>0.){ vec3 l1=rz(q*.14),l2=rz(q*.37+9.); g+=(l1.yz*.14*1.1+l2.yz*.37*.32)*fino*smoothstep(1.,6.,h); }
  float gr0=max(uMv*.10,0.); vec2 pg=vec2(max(sqrt(pie.x*pie.y),gr0));
  float gA=racimo(q,pg,4.5),gB=racimo(q+57.,pg,15.),mo=motas(q,pg,9.,.42); float gr=.34*(smoothstep(.57,.60,gA)-smoothstep(.43,.40,gA))+.26*(smoothstep(.57,.60,gB)-smoothstep(.43,.40,gB))+mo*.36; gr*=mix(1.,.38,smoothstep(1.2,9.,pie.y));   // (el grano es para de cerca: a media distancia era el camuflado)
  float hv; vec2 gs; vec4 F=forma(q,hs.r,hv,gs); float ps=length(gs),bajo=smoothstep(1.5e-4,9e-4,F.y),filo=smoothstep(1.5e-4,9e-4,F.w)*(1.-smoothstep(25.,95.,abs(F.z))),llano=1.-smoothstep(.035,.085,ps);
  // LO QUE CRECE: el mapa (brezal, tono del pasto, rios de piedra) y encima los manchones del pasillo
  vec2 ca=campo(q); float lejos=smoothstep(.5,4.,pie.y*.11); 
  // (la loma seca y clara, la ladera de pasto, el bajo humedo y oscuro; el manchon al azar queda para de cerca. Los parches grandes, por potrero)
  float gran=rz(q*.0042+3.).x*.65+rz(q*.0105+8.).x*.35, seco=.46+.55*(gran-.5)+(bio.g-.5)*.7+.26*filo-.42*bajo*(1.-smoothstep(30.,120.,abs(F.x)))+.9*(ps-.10); ca.x=clamp(mix(ca.x*.75+(bio.g-.5)*1.1+.20,seco,mix(.62,.90,lejos)),0.,1.); float brezo=smoothstep(.50,.72,bio.r+(gB-.5)*.25);
  int m=1; vec3 turba=vec3(.125,.108,.088),pasto=vec3(.42,.375,.205),verde=vec3(.195,.215,.120),murt=vec3(.235,.135,.100),piedra=vec3(.47,.46,.44);
  vec3 c=mix(mix(turba,verde,smoothstep(0.,.45,ca.x)),pasto,smoothstep(.4,1.,ca.x)); { float bo=(gB-.5)*mix(.35,.16,lejos); m=ca.x+bo>.34?1:2; }
  float mu=max(ca.y*(1.-lejos)*.9,brezo*mix(.55+.45*ca.y,.42,lejos)); c=mix(c,murt,mu*.55); if(mu+(gB-.5)*.45>.62) m=0;
  float fibra=(.35+.65*ca.x)*(1.-.6*mu);
  c=mix(c,turba*1.25,smoothstep(.42,.80,emp)*.6);
  vec4 mj=mojado(q,h,F,ps,pg.x,gA,gB); float ag=mj.x,rib=mj.z; c=mix(c,vec3(.215,.225,.115)*(.85+gr*.4),rib*.70); if(rib>.5) m=2; c=mix(c,turba*.80,max(mj.y*min(1.,3./pg.x),mj.w*.85));
  // LAS HUELLAS: dos surcos de barro que cruzan el campo, solo donde se puede andar
  float hu=linea(q,.0031,21.),sur=abs(hu-.95),hh=smoothstep(.45,.60,rz(q*.0017+70.).x)*(1.-smoothstep(.10,.17,ps))*step(4.,h)*(1.-ag); c=mix(c,turba*1.15,hh*max((1.-smoothstep(.30,.30+pg.x*.8+.12,sur))*min(1.,.7/pg.x),.45*(1.-smoothstep(1.4,2.2+pg.x,hu))*min(1.,3./pg.x)));
  // LA PIEDRA: los rios de piedra del mapa y lo que asoma en las cuestas
  float pe=max(smoothstep(.58,.74,bio.b*.7+rz(q/90.).x*.42+(gA-.5)*.22),smoothstep(.50,.72,emp+(rz(q*.05).x-.5)*.5+(gA-.5)*.2)*smoothstep(20.,60.,h)); float man=rz(q*.019+6.).x*.6+rz(q*.061+2.).x*.4; pe=max(pe,smoothstep(.52,.66,man+.20*filo-.08+(gA-.5)*.14)*filo*smoothstep(90.,200.,h)); pe=max(pe,smoothstep(.56,.70,man+(ps-.36)*1.1+(gA-.5)*.14)*smoothstep(60.,150.,h)*smoothstep(.16,.26,ps)); pe*=1.-max(ag,rib*.8); pe=max(pe,smoothstep(300.,430.,h+(rz(q*.011).x-.5)*150.)*.8);
  if(pe>.05){ float vv=1.-smoothstep(.30,.9,pg.x); vec2 w=q*vec2(1.1,.9)+rz(q*.8).yz*.12; ivec2 b=ivec2(floor(w)); float d1=9.,d2=9.,id=.5; if(vv>0.) for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ ivec2 s=b+ivec2(i,j); float A=h2(s),E=h2(s+ivec2(57,113)); vec2 r=vec2(s)+vec2(A,E)-w; float d=dot(r,r); if(d<d1){d2=d1;d1=d;id=A;}else d2=min(d2,d); }
    float bl=smoothstep(.05,.30,sqrt(d2)-sqrt(d1)); float hc=h+dot(q,vec2(.21,.13))+(rz(q*.03).x-.5)*5.,capa=smoothstep(.62,.74,fract(hc/6.5))*(1.-smoothstep(.88,.98,fract(hc/6.5)))*min(1.,2.6/pg.x); vec3 pc=piedra*.62*(1.-.42*capa)*(1.+.12*filo)*mix(.86+gr*.5,(.46+.52*id)*mix(.25,1.,bl),vv); float en=smoothstep(.30,.60,pe+(mix(gB,id,vv)-.5)*.45); c=mix(c,pc,en); fibra*=1.-en; if(en>.5) m=3; }
  c*=max(.35,1.+gr*.85);
  // LA LUZ. El sol del pasillo cuando lo hay; y con el cielo tapado, la claridad que viene de su lado: es lo que le da bulto a las lomas
  vec2 gl2=-cn.xz/cn.y*1.5+a*dd.gb*1.7+(g-(-cn.xz/cn.y+a*dd.gb))*1.; vec3 N=normalize(vec3(-g.x,1.,-g.y)),Nl=normalize(vec3(-gl2.x,1.,-gl2.y));
  float R2=360.; vec2 mu0=muv(q); float hm=hv*.56; for(int i=0;i<4;i++){ vec2 d=i==0?vec2(1,0):i==1?vec2(-1,0):i==2?vec2(0,1):vec2(0,-1); hm+=textureLod(uHeight,mu0+(d+d.yx*vec2(1,-1))*.707*R2/uMap,0.).r*.11; }
  float cav=clamp((hs.r-hm)/30.,-1.,1.),ao=1.+.16*max(cav,0.)-.36*max(-cav,0.),sh=mix(.55,1.,hs.a)*cloudSh(p);
  float lado=clamp(.5+(dot(Nl,uSun)-uSun.y)*1.5,0.,1.); float lam=max(dot(N,uSun),0.),haciaSol=pow(max(dot(rd,uSun),0.),5.),luz=uSolT*sh;
  vec3 L=vec3(.31,.285,.325)*uAmb*(1.05+.35*N.y)*1.42*mix(.52,1.32,lado)*ao*mix(.72,1.,sh)+SOL*lam*2.9*luz; vec3 b=c*L; b+=c*SOL*haciaSol*fibra*1.05*luz*(1.+gr*.9);
  b*=1.-.55*sombra(q);
  // LA NIEVE en lo alto, y los manchones a reparo
  float nv=smoothstep(uNieveH,uNieveH+60.,h+(rz(q*.013).x-.5)*110.+(gB-.5)*50.)*(1.-smoothstep(.55,.85,emp)),nieve=step(.5,nv+(gA-.5)*.5);
  if(ag>.5){ float br=rz(q*.7+vec2(uTime*.5,0.)).x; b=mix(uCuerpo*.80,reflejo(.10+.30*max(-rd.y,0.)+.10*br),.46)*vec3(.92,.90,.86)*mix(.72,1.,sh); nieve=0.; }
  // LA COSTA: arena seca, mojada, y lo que deja cada ola
  vec2 pc; float pend,u=costa(q,pc,pend); float roca=smoothstep(.22,.42,pend+(rz(pc*.03).x-.5)*.25),an=ARENA,bd=(rz(q*.25+3.).x-.5)*3.+(rz(q*.875+3.).x-.5)*1.4;
  if(u<an+4.&&roca<.5){ if(u+bd<an){ m=4; nieve=0.; float moj=1.-smoothstep(an*.45,an*.62+.6,u); vec3 A=mix(vec3(.53,.47,.375),vec3(.22,.185,.165),moj)*(1.+gr*.30); b=A*L*.92; } }
  else if(u<9.&&roca>=.5){ m=3; b=piedra*(.40+.45*gB)*L*(.45+.55*smoothstep(0.,6.,u)); }
  if(ag<=.5||nieve>.5) b=rampa(b,nieve>.5?3:m); if(nieve>.5){ float l=dot(b,vec3(.30,.55,.15)); float k=clamp((lado-.5)*1.1+.34+(gA-.5)*1.3+(rz(q*vec2(.05,.12)).x-.5)*.6+gr*.34+(ao-1.)*1.6-(1.-sh)*.45,0.,.999); k=floor(k*6.)/5.; b=mix(vec3(.47,.53,.61),vec3(.94,.96,.98),k)*min(1.,.50+.26*uAmb); }
  if(u<an+1.&&roca<.5){ vec4 le=resaca(pc,an); float d=le.x-u,gm=max(.14,pie.y*.6),n=rz(q*1.3).x*.6+rz(q*3.7+5.).x*.4;
    if(d>0.){ vec3 w=mix(uCuerpo*1.1,vec3(.235,.205,.185)*uLz,.55); float sube=(1.-smoothstep(.55*gm*3.,1.35*gm*3.+1.5*n,d))*(.60+.42*n),nl=rz(q*.95+7.).x*.65+rz(q*2.7).x*.35,enc=step(abs(2.*nl-1.)*(1.+.30*d),.30)*step(d,6.)*(d<1.6?.66:.46),baja=(1.-smoothstep(.4*gm*3.,1.1*gm*3.+.2,d))*step(.38,n)*.66;
      float e=max(mix(baja,sube,le.y),le.y*enc); b=e>.22?espuma(w,e):w; }
    else { float hasta=le.z,va=(1.-le.y)*step(.3,le.w); if(u<hasta) b=mix(b,mix(uCh1,uCh2,.6)*.9,va*(1.-smoothstep(.62,.98,le.w))*.42); if(abs(u-hasta)<gm&&n>.44+.3*le.w) b=mix(b,vec3(.80,.72,.62)*uEsp,va*(1.-smoothstep(.7,1.,le.w))*.7); } }
  return b; }

// EL MAR (render/mar_nuevo.js): la misma ola de siempre, el rizado que solo es luz, el cielo reflejado y los colores del clima
float olaAmp(vec2 q){ return smoothstep(.5,8.,max(-hgt(q),0.)); }
float ola(vec2 q){ float tt=uTime*(.8+.25*uMar); return uMar*.55*sin(q.x*.060+q.y*.018-tt*1.40)+uMar*.35*sin(q.x*.110-q.y*.070-tt*2.10+1.3)+uMar*.22*sin(q.x*.023+q.y*.051-tt*.85)+(vnoise(q*.12-vec2(tt*.5,0.))-.5)*.45*uMar; }
vec3 agua(vec3 p,vec3 rd,float t,vec2 pie){
  vec2 q=p.xz; float dep=max(-hgt(q),0.),oa=olaAmp(q),oh=ola(q)*oa,e0=.8,ap=1.-smoothstep(500.,1500.,t); float sh=mix(.6,1.,textureLod(uHeight,muv(q),0.).a)*cloudSh(p);
  vec2 g=ap*oa*vec2(ola(q+vec2(e0,0.))-ola(q-vec2(e0,0.)),ola(q+vec2(0.,e0))-ola(q-vec2(0.,e0)))/(2.*e0);
  // el rizado: seis tamaños; lo que no entra en el pixel, o corre mas rapido que el, pasa a aspereza
  float asp=.0025,mancha=rz(q*.0156).x,fx=.14,am=.17*.75*(.55+.9*mancha)*(.7+.3*uMar),pz=max(pie.y,uMv*.30);
  for(int i=0;i<6;i++){ float v=(1.-smoothstep(.22,.75,pie.x*fx))*(1.-smoothstep(.45,2.2,pz*fx)); if(v>.01) g+=rz(q*fx*vec2(1.,.82)+vec2(uTime*(.35+.2*float(i))*(i%2==0?1.:-1.)*.8,uTime*.25)+float(i)*17.).yz*am*v; asp+=am*am*.10*(1.-v); fx*=2.; am*=.80; }
  float lej=smoothstep(3.,14.,pie.y); g*=1.-.75*lej; asp+=.012*lej;
  vec3 N=normalize(vec3(-g.x,1.,-g.y)),R=reflect(rd,N); R.y=abs(R.y); float fr=min(.03+.97*pow(1.-max(dot(N,-rd),.02),5.),.60);
  vec3 c=mix(uHondo,uCuerpo,smoothstep(-1.1,1.6,oh+(mancha-.5)*.8)); c=mix(c,uCuerpo*vec3(1.05,1.35,1.22),(1.-smoothstep(1.,14.,dep))*.75);
  float kelp=(smoothstep(1.5,4.,dep)-smoothstep(14.,24.,dep))*smoothstep(.60,.66,rz(q/45.).x*.75+rz(q/9.).x*.25); c=mix(c,uHondo*vec3(1.1,.85,.6),kelp*.7);
  c=mix(c,reflejo(R.y+sqrt(asp)*.5),fr*mix(.92,.62,smoothstep(400.,3000.,t))); c*=mix(.80,1.,sh);
  vec3 H=normalize(uSun-rd); float nh=max(dot(N,H),1e-4),t2=(1.-nh*nh)/(nh*nh),m2=asp+.006; c+=uBrillo*min(exp(-t2/m2)*min(1.,.012/m2+.25)*uSolT*1.6,1.)*sh;
  // LAS CRESTAS QUE ROMPEN con mar grueso: el lomo de la ola se deshace en espuma, corta y agujereada
  float cr=smoothstep(.62,1.05,oh/max(uMar*.75,.3)),ro=smoothstep(.75,2.2,uMar); if(cr*ro>.01&&t<1600.){ float n=rz(q*.55-vec2(uTime*1.2,0.)).x*.55+rz(q*1.7).x*.45,s=rz(q*.03+uTime*.05).x; float hb=rz(vec2(dot(q,vec2(.95,.30))*.35-uTime*.5,dot(q,vec2(-.30,.95))*2.2)).x; float e=cr*ro*smoothstep(.50,.68,s)*step(.60,n*.55+hb*.45+cr*.06); if(e>.12) c=espuma(c,.24+.46*e*step(.52,hb)); }
  // LA ORILLA desde el agua: el bajio, la que viene, y el pie de las rocas
  vec2 pc; float pend,u=-costa(q,pc,pend),roca=smoothstep(.22,.42,pend+(rz(pc*.03).x-.5)*.25); if(u<46.){ float n=rz(q*1.3).x*.6+rz(q*3.7+5.).x*.4,gm=max(.42,pie.y*.6);
    if(roca<.5){ c=mix(c,vec3(.17,.175,.155)*uLz,(1.-smoothstep(0.,22.,u))*.5); vec4 le=resaca(pc,ARENA); float r=1.-clamp((le.w-.10)/.90,0.,1.),lo=abs(2.*rz(pc*.0625+vec2(floor(uTime*.135)*7.,3.)).x-1.),bo=u-13.*r+(lo-.4)*3.*(1.-r*.5)-(n-.5)*1.8;
      float viene=exp(-pow(bo/(.55*gm+.30+.35*(1.-r)),2.))*step(.36+.12*r,n)*smoothstep(.10,.32,le.w)*(.50+.46*(1.-r)),d=le.x+u,heb=step(.40,rz(q*5.).x)*step(.62,rz(q*.9).x)*(1.-smoothstep(1.5,8.,d))*(1.-smoothstep(70.,150.,t))*.46*(1.-le.y); float e=max(viene,heb); if(e>.22) c=espuma(c,e); }
    else { float r1=rz(q*.25).x,r2=rz(q*.75).x,r3=rz(q*2.).x,dr=u+(r1-.5)*9.+(r2-.5)*4.; c=mix(c,vec3(.070,.055,.050)*uLz*(1.+.8*step(.62,r2)),(1.-smoothstep(3.,17.,dr))*.75); float ol=pow(.5+.5*sin(uTime*1.3+(pc.x+pc.y)*.06),2.),nn=r2*.55+r3*.45,cu=max(.45,pie.y*.8)+(.5+1.9*ol)*(.35+r1)+(nn-.5)*1.6; float e=u<cu?(u<cu*.5?.8:.5):abs(u-cu-2.-2.4*(1.-ol))<max(.25,pie.y*.5)&&nn>.5?.45:0.; if(e>0.&&nn>.30) c=espuma(c,e); } }
  // LOS BUQUES: su reflejo oscuro delante del casco, el cuello de espuma en la linea de flotacion y el agua revuelta que dejan atras
  for(int i=0;i<uNb;i++){ vec4 B=uBu[i]; vec2 r=q-B.xy; if(dot(r,r)>B.z*B.z*9.) continue; float a=dot(r,vec2(uBv[i].x,-uBv[i].y)),l=dot(r,vec2(uBv[i].y,uBv[i].x)),an=B.w*sqrt(max(1.-pow(min(abs(a)/B.z,1.),3.),.02)),d=max(abs(l)-an,abs(a)-B.z);
    float n=rz(q*.45+uTime*.2).x*.6+rz(q*1.6-uTime*.4).x*.4,ha=dot(normalize(uCam.xz-B.xy),normalize(r+1e-3)); c*=1.-.62*(1.-smoothstep(0.,16.,d+(n-.5)*9.))*smoothstep(-.35,.35,ha);
    float e=d<.6+2.2*n*(.7+.5*sin(uTime*1.1+a*.09))?.5+.4*step(.52,n):0.; if(e>0.&&n>.36) c=espuma(c,e); float at=-a-B.z; if(at>-4.&&at<B.z*1.8&&abs(l)<B.w*.8+at*.10){ float k=(1.-at/(B.z*1.8)); if(n>.72-.22*k) c=espuma(c,.24+.3*k); } }
  return tonos(c,14.); }

vec3 nube(vec3 q,float c){ float e=9.; vec2 ex=vec2(e,0.),ez=vec2(0.,e); float tx=ctopAt(q.xz+ex,cov(q.xz+ex))-ctopAt(q.xz-ex,cov(q.xz-ex)),tz=ctopAt(q.xz+ez,cov(q.xz+ez))-ctopAt(q.xz-ez,cov(q.xz-ez));
  vec3 n=normalize(vec3(-tx/(2.*e),1.,-tz/(2.*e))); float top=ctopAt(q.xz,c),hf=clamp((q.y-CB)/(top-CB+1.),0.,1.); if(q.y<cbot(c)+5.) n=normalize(vec3(n.x*.5,-1.,n.z*.5));
  float k=.2+max(n.y,0.)*.35+dot(n,uSun)*.25+hf*.35; if(inCloud(q+uSun*22.)||inCloud(q+uSun*70.)) k*=.55; k=floor(clamp(k,0.,.999)*5.)/4.; return mix(uB1*1.02,min(uB2*1.34,uTope),k); }
float depthFor(float t,vec3 rd){ float zf=max(t*dot(rd,uCF),1e-3),n=uNF.x,f=uNF.y; return clamp((((f+n)/(n-f)*(-zf)+2.*f*n/(n-f))/zf)*.5+.5,0.,1.); }

void main(){
  vec2 fc=gl_FragCoord.xy; vec3 rd=normalize(uCF+((fc.x-uPP.x)/uFoc)*uCR+((fc.y-uPP.y)/uFoc)*uCU),ro=uCam;
  // de donde arranca: lo mas cerca de los cuatro pixeles chicos que lo rodean
  ivec2 ch=ivec2(floor(fc/uK-.5)),mx=textureSize(uChico,0)-1; float t=1e9,tn=-1.; for(int j=0;j<2;j++)for(int i=0;i<2;i++){ vec4 a=texelFetch(uChico,clamp(ch+ivec2(i,j),ivec2(0),mx),0); t=min(t,a.x); if(a.y>=0.) tn=tn<0.?a.y:min(tn,a.y); }
  float tW=rd.y<-1e-5?ro.y/(-rd.y):1e9,tM=min(FARD,tW),mnr=1e9,tmn=0.; bool tierra=false,corto=true; t*=.985;
  if(t<tM){ float tp=t; for(int i=0;i<200;i++){ vec3 p=ro+rd*t; float d=p.y-hgt(p.xz); if(d<0.){ tierra=true; break; } if(t>40.&&d/t<mnr){ mnr=d/t; tmn=t; } if(p.y>uHMax&&rd.y>0.){ corto=false; break; } tp=t; t+=max(d*.42,.30+t*(i<30?.0014:i<90?.0028:.016)); if(t>tM){ corto=false; break; } }
    if(!tierra&&corto) tierra=(ro.y+rd.y*t-hgt(ro.xz+rd.xz*t))<t*.003;   // (el rayo rasante que se quedo sin pasos: es suelo, no cielo)
    if(tierra){ float a=tp,c=t; for(int k=0;k<6;k++){ float m=.5*(a+c); vec3 p=ro+rd*m; if(p.y<hgt(p.xz)) c=m; else a=m; } t=c; } }
  bool mar=false; if(!tierra){ if(tW<FARD){ mar=true; t=tW; } else t=1e9; }
  float tc=1e9,cc=0.; if(tn>=0.&&tn<t){ float s=tn,sp=tn,fin=min(t,13000.); for(int i=0;i<16;i++){ if(inCloud(ro+rd*s)){ float a=sp,e=s; for(int k=0;k<4;k++){ float m=.5*(a+e); if(inCloud(ro+rd*m)) e=m; else a=m; } tc=e; cc=cov((ro+rd*e).xz); break; } sp=s; s+=max(10.,s*.012); if(s>fin) break; } }
  vec3 c,hp=ro; float tH=1e9,pw=1./uFoc;
  if(tc<1e8){ hp=ro+rd*tc; c=nube(hp,cc); tH=tc; if(rd.y>0.) c=mix(cielo(rd),c,smoothstep(.02,.40,cc)*.85); }
  else if(tierra||mar){ if(mar) for(int k=0;k<4;k++){ vec3 q=ro+rd*t; t=(ro.y-ola(q.xz)*olaAmp(q.xz))/max(-rd.y,1e-4); } hp=ro+rd*t; tH=t;
    vec2 pie=vec2(t*pw,t*pw/max(-rd.y,.02)); if(tierra){ vec3 nn=vec3(textureLod(uHeight,muv(hp.xz),0.).gb,0.); float inc=max(-(rd.x*nn.x+rd.z*nn.y+rd.y*sqrt(max(1.-dot(nn.xy,nn.xy),0.))),.03); pie.y=t*pw/inc; }
    c=tierra?suelo(hp,t,rd,pie):agua(hp,rd,t,pie); }
  else c=cielo(rd);
  if(tH<1e8){ float av=max(.5*(ro.y+hp.y),0.),hf=mix(.40,mix(.60,1.25,clamp((uBruma-.6)/1.2,0.,1.)),exp(-max(hp.y,0.)/200.)),fd=1.-exp(-tH*.00026*uBruma*hf*exp(-av/2200.)); fd=max(fd,smoothstep(8000./max(uBruma,.6),FARD/max(uBruma*.8,.6),tH));
    // EL FILO de una loma contra lo que queda bien atras
    if(tc>1e8&&tmn>0.&&mnr<1.3/uFoc&&tmn<6000.&&(!tierra||t>tmn*1.3+80.)) c*=1.-.35*exp(-tmn*.0004*uBruma);
    vec3 aire=mix(uB1,bruma0(rd),smoothstep(.05,.75,fd))*(mar&&tc>1e8?.84:1.); c=tierra&&tc>1e8?tonos(mix(c,aire,fd),15.):mix(c,aire,fd); c=min(c,max(uTopeT,vec3(.93,.95,.97))); gl_FragDepth=depthFor(tH,rd); } else gl_FragDepth=1.;
  c*=1.-.28*uOscuro; c=mix(c,vec3(.92,.94,1.),uFlash*.55); o=vec4(c,1.); }`;

// ------------------------------------------------------------------------------------------------ EL PASTO
// Las matas del pasillo (render/tierra_nueva.js), una por celda del MAPA: no se corren al virar. Solo cerca del avion
const PASO = 1.2, LADO = 156, Z_PASTO = 104;
const campoG = `vec3 rzv(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 a=ivec2(i); return vec3(mix(mix(h2(a),h2(a+ivec2(1,0)),f.x),mix(h2(a+ivec2(0,1)),h2(a+ivec2(1,1)),f.x),f.y),0.,0.); }
vec2 campo(vec2 q){ float a=rzv(q*.03125).x*.6+rzv(q*.109375+31.).x*.4,b=rzv(q*.046875+77.).x*.65+rzv(q*.15625+5.).x*.35; return vec2(smoothstep(.34,.66,a),smoothstep(.60,.72,b)); }`;
const H2 = `float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }`;
const VS_G = DET => `${comun(DET)} ${H2} ${campoG}
vec3 rz(vec2 p){ return rzv(p); }
${FORMA}
in vec2 aC; uniform mat4 projectionMatrix,viewMatrix; uniform ivec2 uCel; uniform vec4 uPis; uniform vec3 uAvi; uniform float uVie,uK,uPiL; out vec2 vU; flat out vec4 vG; flat out vec4 vS; out vec3 vW;
void main(){ gl_Position=vec4(2.,2.,2.,1.); ivec2 c=uCel+ivec2(aC); float h=h2(c),h_=h2(c+ivec2(1013,-271)),h3=h2(c+ivec2(-577,977)); vec2 q=(vec2(c)+.5+(vec2(h_,h3)-.5)*1.5)*${PASO.toFixed(1)};
  vec3 f=normalize(vec3(uCF.x,0.,uCF.z)); vec2 r=q-uCam.xz; float z=dot(r,f.xz),x=r.x*-f.z+r.y*f.x; if(z<1.8||z>${Z_PASTO.toFixed(1)}||abs(x)>z*2.65+4.) return;
  vec4 hs=textureLod(uHeight,muv(q),0.),bio=textureLod(uBiome,muv(q),0.); if(hs.r<1.6||length(hs.gb)>.52) return; float al=hgt(q);
  vec2 pr=q-uPis.xy; float sy=sin(uPis.z),cy=cos(uPis.z); if(uPis.w>0.&&abs(cy*pr.x+sy*pr.y)<uPis.w&&abs(sy*pr.x-cy*pr.y)<uPiL) return;
  vec2 ca=campo(q); ca.x=clamp(ca.x*.75+(bio.g-.5)*1.1+.20,0.,1.); float br=smoothstep(.50,.72,bio.r); ca.y=max(ca.y,br*.8); if(h>.42+.58*ca.x+.15*ca.y) return; if(bio.b*.7+vnoise(q/90.)*.42>.66+h3*.1) return; if(hs.r>uNieveH+(h3-.5)*80.) return;
  { float hv; vec2 gs; vec4 F=forma(q,hs.r,hv,gs),mj=mojado(q,al,F,length(gs),.1,.5,.5); if(mj.x+mj.y*.7>.35+.3*h3) return; }
  float mu=step(.5,ca.y)*step(h3,.42),alt=(mu>.5?.30+.22*h_:.42+.42*h_+.55*ca.x*h3)*smoothstep(1.6,3.5,hs.r),an=mu>.5?.95:.80+.45*h_; alt*=(1.-smoothstep(${(Z_PASTO * 0.62).toFixed(1)},${Z_PASTO.toFixed(1)},z))*smoothstep(1.8,4.5,z); if(alt<.05) return;
  // el viento, y el avion que lo acuesta al pasar a ras
  float v=uVie*(.35+.65*(.5+.5*sin(q.x*.11+q.y*.07-uTime*2.6))); vec2 da=q-uAvi.xy; float ax=da.x*-f.z+da.y*f.x,az=dot(da,f.xz),pa=uAvi.z*exp(-ax*ax/18.)*smoothstep(1.5,-1.5,az)*smoothstep(-26.,-2.,az);
  int id=gl_VertexID%6; vec2 e=vec2((id==0||id==2||id==3)?-1.:1.,(id==0||id==1||id==3)?0.:1.); if(id==2||id==4) e=vec2(-1.,1.); if(id==3||id==1) e=vec2(1.,0.); if(id==5) e=vec2(1.,1.); if(id==0) e=vec2(-1.,0.);
  float cae=(v+sign(ax+.01)*pa*1.1)*e.y*alt,ho=alt*(1.-.25*v-.62*pa); vec3 R=vec3(-f.z,0.,f.x),w=vec3(q.x,al-.04,q.y)+R*(e.x*an*.5+cae)+vec3(0.,e.y*ho,0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); vU=e; vG=vec4(ca,h_,mu); vS=vec4(alt*uFoc/z,h3,z,hs.a); vW=w; }`;
const FS_G = DET => `${comun(DET)} ${H2} ${campoG}
${RAMPA.replace(/float racimo[\s\S]*$/, '')}
uniform vec3 uB1,uTopeT; uniform float uAmb,uSolT; in vec2 vU; flat in vec4 vG; flat in vec4 vS; in vec3 vW; out vec4 o; const vec3 SOL=vec3(1.,.66,.33);
void main(){ float y=vU.y,on=0.,pt=0.; int sem=int(vG.z*4096.);
  if(vG.w>.5){ float r=length(vec2(vU.x,y*1.15-.1)),n=h2(ivec2(int(vU.x*5.+9.),int(y*5.))+sem); if(r>.72+.28*n) discard; on=1.; pt=smoothstep(.35,.95,y)*(.5+.5*n); }
  else if(vS.x<5.){ if(abs(vU.x)>.75-.45*y) discard; on=1.; pt=y; }
  else for(int i=0;i<7;i++){ float a=h2(ivec2(i,sem)),b=h2(ivec2(i+31,sem)),x0=(a-.5)*.9,ab=(a-.5)*1.5+(b-.5)*.5,al=.55+.45*b,cx=x0+ab*y*y*.75,an=max(.16*(1.-y/al),1.1/vS.x); if(y<al&&abs(vU.x-cx)<an){ on=1.; pt=max(pt,y/al); } }
  if(on<.5) discard; vec3 seco=vec3(.66,.56,.30),verde=vec3(.33,.31,.165),mur=vec3(.40,.27,.17),c=vG.w>.5?mur:mix(verde,seco,clamp(vG.x*.8+(vG.z-.5)*.6,0.,1.));
  vec3 V=normalize(vW-uCam); float hs=pow(max(dot(V,uSun),0.),4.),luz=uSolT*vS.w,p=pt*pt; vec3 b=c*(vec3(.31,.285,.325)*uAmb*1.30*(.42+.75*pt)+SOL*luz*(.20*pt+p*(.38+1.45*hs)));
  b=rampa(b*1.05,vG.w>.5?0:1); float fd=1.-exp(-vS.z*.00026*uBruma*1.25); b=mix(b,uB1,fd); b*=1.-.28*uOscuro; b=mix(b,vec3(.92,.94,1.),uFlash*.55); o=vec4(min(b,uTopeT),1.); }`;

const T = { malla: null, mat: null, chico: null, esc: null, cam: null, matC: null, roto: false, tex: new Map(), co: new Float32Array(MAXC * 4), bu: new Float32Array(MAXB * 4), bv: new Float32Array(MAXB * 2) }, cerca = [];
const tri = mat => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -100; return m; };
function cieloTex(n) {
  if (T.tex.has(n)) return T.tex.get(n);
  const im = imagenesDelCielo(n); if (!im) return null;
  const t = im.map((c, i) => { const q = new THREE.CanvasTexture(c); q.magFilter = q.minFilter = THREE.NearestFilter; q.generateMipmaps = false; q.wrapS = i ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; q.wrapT = THREE.ClampToEdgeWrapping; q.premultiplyAlpha = true; return q; });
  T.tex.set(n, t); return t;
}
/** ¿Van las islas nuevas? */
export const vaFina = () => !T.roto && upgrade('tierra') && upgrade('mar') && upgrade('cielo');
/** La malla fina sobre la escena, con los uniforms del terreno de siempre (compartidos: el mapa, la camara, el clima). */
export function crear(escena, U0, DET, w, h) {
  if (T.malla) return T.malla;
  const luz = { uAmb: { value: 1 }, uSolT: { value: 1 }, uFarol: { value: 0 } }; for (const k of ['uRef', 'uHondo', 'uCuerpo', 'uBrillo', 'uEsp', 'uLz', 'uTope', 'uTopeT', 'uB1', 'uB2', 'uCh1', 'uCh2', 'uRA']) luz[k] = { value: null };
  const mio = { uK: { value: FINO * CHICO }, uMv: { value: 0 }, uEst: { value: 0 }, uCm: { value: 1 }, uAstro: { value: 0 }, uChico: { value: null } }; for (const k of ['uCi0', 'uCi1', 'uCi2', 'uCj0', 'uCj1', 'uCj2']) mio[k] = { value: null };
  T.U = { ...U0, ...luz, ...mio, uCo: { value: T.co }, uBu: { value: T.bu }, uBv: { value: T.bv }, uNc: { value: 0 }, uNb: { value: 0 } };
  const cw = Math.ceil(w / CHICO), chh = Math.ceil(h / CHICO);
  T.chico = new THREE.WebGLRenderTarget(cw, chh, { type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false });
  T.U.uChico.value = T.chico.texture;
  T.matC = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS_CHICO(DET), uniforms: T.U, depthTest: false, depthWrite: false, fog: false });
  T.esc = new THREE.Scene(); T.esc.add(tri(T.matC)); T.cam = new THREE.Camera();
  T.mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS(DET), uniforms: T.U, depthTest: true, depthWrite: true, depthFunc: THREE.AlwaysDepth, fog: false });
  T.malla = tri(T.mat); escena.add(T.malla);
  Object.assign(T.U, { uCel: { value: new THREE.Vector2() }, uPis: { value: new THREE.Vector4() }, uAvi: { value: new THREE.Vector3() }, uVie: { value: 0 }, uPiL: { value: 0 } });
  const g = new THREE.InstancedBufferGeometry(), cel = new Float32Array(LADO * LADO * 2); for (let i = 0; i < LADO * LADO; i++) { cel[i * 2] = i % LADO; cel[i * 2 + 1] = i / LADO | 0; }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(18), 3)); g.setAttribute('aC', new THREE.InstancedBufferAttribute(cel, 2)); g.instanceCount = LADO * LADO;
  T.matP = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS_G(DET), fragmentShader: FS_G(DET), uniforms: T.U, side: THREE.DoubleSide, fog: false });
  T.pasto = new THREE.Mesh(g, T.matP); T.pasto.frustumCulled = false; T.pasto.renderOrder = -90; escena.add(T.pasto);
  riscos.crear(escena, T.U, comun(DET), `${H2}
vec3 rz(vec2 p){ vec2 i=floor(p),f=p-i; vec2 u=f*f*(3.-2.*f); ivec2 a=ivec2(i); return vec3(mix(mix(h2(a),h2(a+ivec2(1,0)),u.x),mix(h2(a+ivec2(0,1)),h2(a+ivec2(1,1)),u.x),u.y),0.,0.); }
vec3 rz(vec2 p,int per){ return rz(p); }
${RAMPA}`);
  return T.malla;
}
/** Un cuadro: la luz del clima, el cielo y la pasada chica. Va despues de que el terreno copio la camara. `mv` = metros por cuadro; `q` = { avion:
 *  {x, z}, ras: 0..1 cuanto acuesta el pasto, viento: m/s, pista: { x, z, rot, ancho } o null }. */
export function frame(r, mv, q) {
  const U = T.U, c = clima(); U.uRef.value = c.ref; U.uHondo.value = c.hondo; U.uCuerpo.value = c.cuerpo; U.uBrillo.value = c.brillo; U.uEsp.value = c.esp; U.uLz.value = c.lz; U.uTope.value = c.tope; U.uTopeT.value = c.topeT;
  U.uB1.value = c.b1; U.uB2.value = c.b2; U.uAmb.value = c.amb; U.uSolT.value = c.sol; U.uFarol.value = oscuridad(c); U.uRA.value = c.rampa; U.uCh1.value = c.ch1; U.uCh2.value = c.ch2; U.uMv.value = mv;
  const a = cieloTex(c.nombre), b = c.antes ? cieloTex(c.antes) : a; if (!a) { T.roto = true; return; }
  for (let i = 0; i < 3; i++) { U['uCi' + i].value = a[i]; U['uCj' + i].value = (b || a)[i]; } U.uCm.value = c.antes ? c.mezcla : 1;
  const p = U.uCam.value, f = U.uCF.value, l = Math.hypot(f.x, f.z) || 1, m = LADO * PASO / 2 - 12; U.uCel.value.set(Math.floor((p.x + f.x / l * m) / PASO) - LADO / 2, Math.floor((p.z + f.z / l * m) / PASO) - LADO / 2);
  U.uVie.value = Math.min(0.9, q.viento * 0.032); U.uAvi.value.set(q.avion.x, q.avion.z, q.ras); if (q.pista) U.uPis.value.set(q.pista.x, q.pista.z, q.pista.rot, q.pista.ancho / 2 + 4), U.uPiL.value = q.pista.largo / 2 + 10; else U.uPis.value.w = 0;
  // lo que apoya cerca: del teatro de las islas, lo mas cercano primero
  const E = q.cosas, co = T.co, bu = T.bu; let nc = 0, nb = 0;
  if (E) {
    cerca.length = 0; for (const e of E.piezas) { const d = (e.x - p.x) ** 2 + (e.z - p.z) ** 2; if (d < 640000) cerca.push([d, e]); } cerca.sort((a, b) => a[0] - b[0]);
    for (const [, e] of cerca) { if (nc >= MAXC) break; co.set([e.x, e.z, e.r * 0.8, e.vivo ? e.h : e.h * 0.35], nc++ * 4); }
    cerca.length = 0; for (const b of E.buques) { const d = (b.x - p.x) ** 2 + (b.z - p.z) ** 2; if (d < 1.6e7 && (b.vivo || (b.hund || 0) < b.h)) cerca.push([d, b]); } cerca.sort((a, b) => a[0] - b[0]);
    for (const [, b] of cerca) { if (nb >= MAXB) break; bu.set([b.x, b.z, b.largo / 2, b.manga / 2], nb * 4); T.bv.set([Math.sin(b.rot), Math.cos(b.rot)], nb++ * 2); }
  }
  U.uNc.value = nc; U.uNb.value = nb;
  riscos.frame(p, q.mundo, E, q.pista);
  const rt = r.getRenderTarget(); r.setRenderTarget(T.chico); r.render(T.esc, T.cam); r.setRenderTarget(rt);
}
/** La luz de este clima para la pista (una imagen pintada a pleno dia). */
export function luzPista() { const c = clima(), k = Math.min(1, 0.52 + c.amb * 0.13 + c.sol * 0.25); return c.lz.map((v, i) => Math.min(1.15, (0.5 + 0.5 * v) * k * [1, 0.99, 0.97][i])); }
export const uniforms = () => T.U;
export function ver(on) { if (T.malla) { T.malla.visible = T.pasto.visible = on; riscos.ver(on); } }

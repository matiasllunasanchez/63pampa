// EL MAR NUEVO (22/12, de prueba; docs/sistemas/INVESTIGACION_TECHO_VISUAL.md, camino 2). APAGADO de fabrica.
//
// LA OLA QUE SE VE ES LA QUE PEGA. La malla se levanta con la MISMA cuenta de core/sea.js (`seaH` + `olaBump`): los cinco
// senos y la gaussiana de cada ola viva, con sus mismos numeros. Aca no se inventa altura: el detalle fino (el rizado) es
// solo luz, nunca mueve la superficie. Las fases se resuelven en JS (doble precision) porque la distancia recorrida no
// entra en un float de la placa.
//
// PIXEL PAREJO: se dibuja en un lienzo de 960x540 y se estira x2 sin suavizar. El giro del mundo, el zoom y el sacudon
// entran como matriz en la malla (no se gira la imagen): los pixeles quedan derechos aunque el avion se incline.
//
// SIN TITILEO: lo que no entra en un pixel se apaga (`pie`) y pasa a ser "aspereza", que abre el reflejo. No hay tramado:
// un tramado fijo a la pantalla se ve como una rejilla quieta sobre el agua que corre.
import { upgrade } from '../core/upgrade.js';
import { clima, climaAlSombreador } from './climas_nuevos.js';
import { ctx, W, H, HOR, F, PZ } from './ctx.js';
import { cam, plane } from '../core/state.js';
import { wake, obstacles } from '../core/world.js';
import { run } from '../core/run.js';
import { OLA_WZ, SEA_WIND_AMP, OLA_CRESTA } from '../data/tuning.js';
import { seaH, olaBump } from '../core/sea.js';
import { esTierraEn, alturaSuelo } from '../core/geografia.js';
import { paredH, paredCara } from '../core/zigzag.js';
import { TIERRA, volando, enLaPista, preparaIslas, islasAlSombreador, armaTierra, tierraLista, pintaTierra, llenaFilas, texFilas, subeFilas, faseResaca, LENGUA_GLSL, ORILLA_GLSL, anchoArena, TX } from './tierra_nueva.js';

const AN = 960, AL = 540, FILAS = 380, COLS = 168, MAX_OLAS = 8, MAX_COSAS = 14, N_EST = 18, MAX_AROS = 10, ABRE0 = 1.5;   // donde nace cada brazo de la estela (m del eje)
export const MAR = { protege: 3, rizo: 0.75, barrido: 0.05, estira: 0, calma: 0.18, plano: 0.3, ms: 0, va: false, pared: { abre: 0.22 } };   // pared: las cortinas de agua (alto en m, en cuantos m suben, cuanto se vuelcan)   // protege: 0 nada · 1 menos reflejo · 2 agua oscura · 3 las dos

// EL AGUA SEGUN LA VELOCIDAD (22/12, el autor: "deberia variar segun la velocidad, alargarse con mas velocidad, achicarse y
// acortarse con menos"). Una sola cuenta para las cortinas, la estela y las gotas (render/salpicadura.js): [lento, crucero, a
// fondo], en las velocidades de `V` (run.spd; por 4,2 son km/h). `largo` y `sube` en m detras del avion, `alto` en m, `abre` en m
// por metro (rapido la V se cierra), `cant` cuanta agua, `veta` cuan estirado sale el dibujo
export const AGUA_VEL = { V: [45, 140, 235], largo: [3.6, 10.5, 25], alto: [0.55, 1.6, 2.7], sube: [1.6, 4, 6], abre: [0.36, 0.28, 0.21], cant: [0.55, 0.95, 1.12], veta: [1.7, 1.1, 0.62] };
export const agua = { v: -1, t: 0, largo: 10.5, alto: 1.6, sube: 4, abre: 0.28, cant: 1, veta: 1.1 };
function aguaSegunVelocidad() {
  const v = run.spd || 0, dt = Math.max(0, Math.min(0.1, run.t - agua.t)); agua.t = run.t;
  agua.v = agua.v < 0 ? v : agua.v + (v - agua.v) * (1 - Math.exp(-dt * 5));      // el agua tarda un instante en acompañar
  const [a, b, c] = AGUA_VEL.V, w = agua.v < b ? Math.max(0, (agua.v - a) / (b - a)) : 1 + Math.min(1, (agua.v - b) / (c - b));
  for (const k of ['largo', 'alto', 'sube', 'abre', 'cant', 'veta']) { const q = AGUA_VEL[k]; agua[k] = w < 1 ? q[0] + (q[1] - q[0]) * w : q[1] + (q[2] - q[1]) * (w - 1); }
}

const VERT = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in float aCol;      // -1..1 a lo ancho
layout(location=1) in float aLado;     // 0 fila lejana, 1 fila cercana
layout(location=2) in vec4 aFila;      // z lejos, corrimiento del carril lejos, z cerca, corrimiento cerca
uniform vec2 uCam; uniform mat3 uM; uniform float uFase[5]; uniform float uViento; uniform int uN;
uniform vec4 uOla[${MAX_OLAS}]; uniform vec4 uOlb[${MAX_OLAS}]; uniform float uPlano;
uniform highp sampler2D uFi; uniform int uTi; out vec4 vA; out float vB; flat out vec4 vPe,vPd; ${ORILLA_GLSL}
out vec2 vP; out vec2 vQ;
float ola(int i, vec2 p){ vec4 a=uOla[i], b=uOlb[i]; float dz=a.y-p.y, x=p.x-a.x; float g=exp(-dz*dz/(2.*a.w*a.w));
  if(b.x>0.) g*=exp(-x*x/(2.*b.x*b.x)); if(b.z>0.) g*=1.-exp(-(x-b.y)*(x-b.y)/(2.*b.z*b.z)); return a.z*g; }
void main(){
  float z=mix(aFila.x,aFila.z,aLado), bend=mix(aFila.y,aFila.w,aLado);
  float wx=uCam.x-bend+aCol*330.*z/${F.toFixed(1)};
  float ap=1.-smoothstep(500.,1300.,z);   // a esa distancia la ola mide menos que un pixel
  float fr=0.,sube=0.; for(int i=0;i<uN;i++){ float b=ola(i,vec2(wx,z)); sube+=b; fr=max(fr,b/max(uOla[i].z,.01)); }
  float h=1.+ap*mix(uPlano,1.,smoothstep(0.,.10,fr))*(sin(z*.035+uFase[0])*.9+sin(z*.22+uFase[1])*.65+sin(z*.09+wx*.15+uFase[2])*.5+sin(wx*.30+z*.05+uFase[3])*.35+sin(wx*.115+z*.165+uFase[4])*uViento);
  vA=vec4(-1000.,0.,0.,0.); vB=0.; vPe=vec4(4000.,4000.,1.,1.); vPd=vec4(1e4,1e4,4000.,4000.); if(uTi>0){ int f=gl_InstanceID+int(aLado); vPe=texelFetch(uFi,ivec2(5,f),0); vPd=texelFetch(uFi,ivec2(6,f),0); vA=texelFetch(uFi,ivec2(1,f),0); vB=texelFetch(uFi,ivec2(2,f),0).x; h*=mix(.12,1.,smoothstep(1.,-9.,adentro(vA,vB,wx,z))); }   // en la orilla el agua baja a la arena
  h+=sube;
  vec3 s=uM*vec3(${(W / 2).toFixed(1)}*z+(wx-uCam.x+bend)*${F.toFixed(1)}, ${HOR.toFixed(1)}*z+(uCam.y-h)*${F.toFixed(1)}, z);   // homogenea: dividir por z es proj()
  gl_Position=vec4(s.x*2.-z, z-s.y*2., z-1.2, z);
  vP=vec2(wx,z); vQ=vec2((wx-uCam.x+bend)*${F.toFixed(1)},(uCam.y-h)*${F.toFixed(1)});
}`;

const FRAG = `#version 300 es
precision highp float; precision highp int;
in vec2 vP; in vec2 vQ; in vec4 vA; in float vB; flat in vec4 vPe,vPd; out vec4 o; uniform float uPlano; uniform int uTi; uniform vec2 uResa; ${ORILLA_GLSL}
// LO QUE HAY QUE VER, en pixeles del mundo desde el centro del horizonte (sin el giro): uOlp = x, y de la cresta, y del pie,
// semiancho (0 = de lado a lado); uCosa = x, y del agua donde apoya (o del centro si vuela), semiancho, alto (negativo = vuela)
uniform vec4 uOlp[${MAX_OLAS}]; uniform float uGig; uniform int uNc; uniform vec4 uCosa[${MAX_COSAS}];
uniform vec2 uCam; uniform float uFase[5]; uniform float uViento; uniform int uN;
uniform vec4 uOla[${MAX_OLAS}]; uniform vec4 uOlb[${MAX_OLAS}];
uniform float uMv,uEst,uCalma,uVel,uDv,uT,uSol,uRizo; uniform vec3 uS; uniform vec4 uAvion;
// LA ESPUMA QUE FLOTA (22/12): la estela, un punto por metro detras del avion (x, fuerza, patinazo, turbo) y la raya de la punta
// de ala (x, fuerza); los anillos de lo que cayo al agua (x, z, radio, fuerza)
uniform vec4 uEst2[${N_EST}]; uniform vec2 uPun[${N_EST}]; uniform int uNa; uniform float uLar,uAb; uniform vec4 uAro[${MAX_AROS}]; uniform int uProt; uniform vec2 uRes;
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
// ruido de valor con su pendiente; periodo entero en z (la distancia va modulo 4096)
vec3 rz(vec2 p,int per){ vec2 i=floor(p),f=p-i; vec2 u=f*f*(3.-2.*f),d=6.*f*(1.-f); ivec2 a=ivec2(i); int y0=((a.y%per)+per)%per,y1=(y0+1)%per;
  float A=h2(ivec2(a.x,y0)),B=h2(ivec2(a.x+1,y0)),C=h2(ivec2(a.x,y1)),D=h2(ivec2(a.x+1,y1)),k=A-B-C+D;
  return vec3(A+(B-A)*u.x+(C-A)*u.y+k*u.x*u.y, d*(vec2(B-A,C-A)+k*u.yx)); }
${LENGUA_GLSL}
// EL CIELO QUE REFLEJA, y toda la luz del clima (render/climas_nuevos.js)
uniform float uEl; uniform vec3 uRef[4],uHondo,uCuerpo,uBrillo,uEsp,uLz,uTope;
vec3 cielo(float e){ e=clamp(e,0.,1.);
  vec3 a=uRef[0],b=uRef[1],c=uRef[2],d=uRef[3];
  return e<.08?mix(a,b,e/.08):e<.30?mix(b,c,(e-.08)/.22):mix(c,d,clamp((e-.30)/.40,0.,1.)); }
void main(){
  vec2 p=vP; float z=p.y, k=${F.toFixed(1)}/z;
  // LA ORILLA: el agua termina donde llega la lengua de la resaca (render/tierra_nueva.js, lengua)
  float ade=-1000.,leng=0.; vec4 le=vec4(0.); if(uTi>0){ ade=adentro(vA,vB,p.x,z); if(ade>-40.){ le=vA.y!=0.?lengua(z,mod(uDv,4096.)+z,uResa):lengua(p.x*1.7,p.x,uResa); leng=${anchoArena}*le.x; } if(ade>leng) discard; }
  float ojo=max(uCam.y-1.,.6);
  vec2 pie=vec2(.5/k, max(.5/k, .5*z*z/(${F.toFixed(1)}*ojo)));     // cuanto mide este pixel en el agua
  // la pendiente de la MISMA superficie que se levanto
  float ap=1.-smoothstep(500.,1300.,z);
  float c0=cos(z*.035+uFase[0]),c1=cos(z*.22+uFase[1]),a2=z*.09+p.x*.15+uFase[2],a3=p.x*.30+z*.05+uFase[3],a4=p.x*.115+z*.165+uFase[4];
  float hB=1.+ap*(sin(z*.035+uFase[0])*.9+sin(z*.22+uFase[1])*.65+sin(a2)*.5+sin(a3)*.35+sin(a4)*uViento);
  vec2 g=ap*vec2(cos(a2)*.075+cos(a3)*.105+cos(a4)*uViento*.115, c0*.0315+c1*.143+cos(a2)*.045+cos(a3)*.0175+cos(a4)*uViento*.165);
  float frMax=0.; for(int i=0;i<uN;i++){ vec4 a=uOla[i],b=uOlb[i]; float dz=a.y-z,x=p.x-a.x,gz=exp(-dz*dz/(2.*a.w*a.w)); if(b.x>0.) gz*=exp(-x*x/(2.*b.x*b.x)); if(b.z>0.) gz*=1.-exp(-(x-b.y)*(x-b.y)/(2.*b.z*b.z)); frMax=max(frMax,gz); }
  float kF=mix(uPlano,1.,smoothstep(0.,.10,frMax)); hB=1.+(hB-1.)*kF; g*=kF;
  float dom=0.,frac=0.,cara=0.; vec4 od=vec4(0.);
  for(int i=0;i<uN;i++){ vec4 a=uOla[i],b=uOlb[i]; float dz=a.y-z,x=p.x-a.x,gz=exp(-dz*dz/(2.*a.w*a.w)),px=1.;
    if(b.x>0.) px=exp(-x*x/(2.*b.x*b.x)); if(b.z>0.) px*=1.-exp(-(x-b.y)*(x-b.y)/(2.*b.z*b.z));
    float v=a.z*gz*px; g.y+=v*dz/(a.w*a.w); if(b.x>0.) g.x-=v*x/(b.x*b.x);
    if(v>dom){ dom=v; frac=gz*px; cara=step(0.,dz); od=a; } }
  // EL RIZADO: solo luz. Tres tamaños, alargados a lo ancho; lo que no entra en el pixel pasa a aspereza
  vec2 q=vec2(p.x+uT*.6, mod(uDv+z,4096.)); float asp=.0025; float mancha=rz(vec2(q.x*.0156,q.y*.015625),64).x;
  // A LA VELOCIDAD (uMv = metros por cuadro): un dibujo mas corto que lo que se avanza en un cuadro no se mueve, TITILA.
  // Cada tamaño se estira a lo largo hasta que su celda mide al menos uMv: es el barrido natural de mirar el agua rapido.
  // El estirado va en escalones de a dos, fundidos entre si: cambiar la escala de corrido haria patinar el dibujo
  float fx=.14,am=.17*uRizo*(.55+.9*mancha), tope=-log2(max(uMv,.05));
  for(int i=0;i<6;i++){ float v=1.-smoothstep(.22,.75,pie.x*fx); float e=min(log2(fx*1.8),max(tope,log2(fx*1.8)-uEst)); float corto=exp2(e-tope); v*=1./(1.+.8*corto*corto); float e0=floor(e),w=e-e0;
    vec2 gi=vec2(0.); float vt=0.;
    for(int n=0;n<2;n++){ float ez=max(e0+float(n),-6.),fz=exp2(ez),pw=(n==0?1.-w:w)*(1.-smoothstep(.22,.75,pie.y*fz)); if(pw*v<.01) continue; vt+=pw;
      gi+=rz(vec2(q.x*fx+uT*(.35+.2*float(i))*(i%2==0?1.:-1.)+float(i)*17.+ez*7., q.y*fz),int(4096.*fz)).yz*pw; }
    g+=gi*am*vec2(.55,1.)*v; asp+=am*am*.10*(1.-v*min(vt,1.)); fx*=2.; am*=.80; }
  // la malla larga tampoco se ve entera de lejos: su pendiente media queda, el resto es aspereza
  float lej=smoothstep(3.,14.,pie.y); g*=1.-.75*lej; asp+=.012*lej;
  vec3 N=normalize(vec3(-g.x,1.,-g.y)), V=normalize(vec3((p.x-uCam.x),hB+dom-uCam.y,z));
  float ndv=max(dot(N,-V),0.02); vec3 R=reflect(V,N); R.y=abs(R.y);
  float fr=.03+.97*pow(1.-ndv,5.); fr=min(fr,.60);
  // EL AVION SE TIENE QUE LEER: una zona blanda alrededor (en pantalla) donde el sol pega menos y el agua es mas oscura
  vec2 sc=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y); vec2 da=(sc-uAvion.xy)/uAvion.zw; float cerca=exp(-dot(da,da));
  float kSol=1.-((uProt==1||uProt==3)?.88*cerca:0.), kAgua=1.-((uProt==2||uProt==3)?.42*cerca:0.);
  vec3 hondo=uHondo, cuerpo=uCuerpo;
  float lomo=smoothstep(.2,3.2,hB);
  vec3 c=mix(hondo,cuerpo,lomo);
  c=mix(c,cielo(R.y/max(length(R),.001)+sqrt(asp)*.5),fr*.92);
  // EL CAMINO DEL SOL: el reflejo del sol en cada cara de agua, abierto por la aspereza
  vec3 Hh=normalize(uS-V); float nh=max(dot(N,Hh),0.0001); float t2=(1.-nh*nh)/(nh*nh); float m2=asp+.006;
  float D=exp(-t2/m2)*min(1.,.012/m2+.25);
  // EL SOL NO LAVA LO QUE HAY QUE VER: alrededor de cada ola y de cada cosa el reflejo se apaga y el agua se oscurece.
  // Delante de lo que apoya en el agua, ademas, su reflejo oscuro: es lo que lo asienta
  vec2 qs=vQ/z; float tapa=0.,sombra=0.;
  for(int i=0;i<uN;i++){ vec4 w=uOlp[i]; float lx=w.w>0.?exp(-(qs.x-w.x)*(qs.x-w.x)/(2.*w.w*w.w)):1.; float bw=uOlb[i].z; if(bw>0.){ float gx=(p.x-uOla[i].x-uOlb[i].y); lx*=1.-.8*exp(-gx*gx/(2.*bw*bw)); }
    float m=8.; float dy=max(max(w.y-qs.y,qs.y-w.z),0.)/m; tapa=max(tapa,lx*exp(-dy*dy)*min(1.,uOla[i].z/1.5));
    float pie=(qs.y-w.z)/max(3.,(w.z-w.y)*.55); if(pie>-.6) sombra=max(sombra,lx*.75*(1.-smoothstep(0.,1.,pie))); }
  for(int i=0;i<uNc;i++){ vec4 w=uCosa[i]; float al=abs(w.w), cy=w.w>0.?w.y-al*.5:w.y; vec2 r=vec2(w.z+7.,al*.5+7.); vec2 d=(qs-vec2(w.x,cy))/r; tapa=max(tapa,exp(-dot(d,d)*.7));
    if(w.w>0.){ float pie=(qs.y-w.y)/max(2.,al*.7); if(pie>-.05) sombra=max(sombra,.8*(1.-smoothstep(.0,1.,pie))*(1.-smoothstep(w.z*.8,w.z*1.15+.5,abs(qs.x-w.x)))); } }
  // la gigante: su sombra sobre el agua de adelante, y el sol apagado bajo la pared
  if(uGig>0.){ float pie=(qs.y-uGig)/14.; sombra=max(sombra,.9*(1.-smoothstep(0.,1.,pie))); tapa=max(tapa,1.-smoothstep(.5,3.,pie)); }
  kSol*=1.-.94*tapa; c*=(1.-.45*tapa)*(1.-(uEl>0.?.48:.8)*sombra);
  float destello=D*uSol*kSol*1.25;
  // CERCA Y RAPIDO el reflejo cambia entero de un cuadro al otro: son fogonazos, y tapan la estela. Se apaga segun cuantos
  // pixeles recorre el agua por cuadro en ese lugar de la pantalla
  float flujo=270.*ojo*uVel/(z*z); destello=min(destello,1.)*mix(1.,uCalma,smoothstep(5.,24.,flujo));
  c+=uBrillo*destello;
  c*=kAgua;
  // LAS OLAS QUE SE CHOCAN: mismos umbrales que el mar de hoy (OLA_CARA): cara oscura al pie, clara arriba, labio de espuma
  if(dom>.12&&uEl>0.){ float f=frac, on=cara*smoothstep(.10,.32,f); float fx=1.-smoothstep(.30,.95,pie.x*4.), rom=0.; for(int i=0;i<uN;i++) if(uOla[i]==od) rom=uOlb[i].w;
    // LA CARA (22/12): hondo al pie, agua en el medio y arriba, donde la ola es fina, la luz del cielo que la atraviesa. Las vetas suben por
    // la cara hacia el labio: es el agua que la ola se va chupando
    float v1=rz(vec2(p.x*1.5+f*1.3,f*3.-uT*.9),4096).x, v2=mix(.5,rz(vec2(p.x*4.6+f*2.,f*6.-uT*1.6),4096).x,fx), ve=v1*.55+v2*.45;
    vec3 cc=mix(uHondo*.75,uCuerpo*1.25,smoothstep(.10,.60,f)); cc=mix(cc,uCuerpo*1.6+uRef[0]*.34,smoothstep(.50,.92,f)); cc*=.80+.22*step(.42,ve)+.26*step(.60,ve);
    vec3 e1=vec3(.93,.90,.84)*uEsp,e2=vec3(.70,.66,.61)*uEsp,e3=vec3(.43,.42,.42)*uEsp;
    // hilos de espuma vieja, cortados
    float hl=rz(vec2(p.x*2.6+7.,f*9.-uT*1.6),4096).x; cc=mix(cc,e3,step(.80,hl)*smoothstep(.30,.75,f)*.55);
    // EL LABIO: el borde de abajo sube y baja, gotea en flecos y, al romper, se derrama por la cara con agujeros
    float n1=rz(vec2(p.x*.7,uT*1.4),4096).x, n2=mix(.5,rz(vec2(p.x*2.9+3.,uT*3.2),4096).x,fx), n3=mix(.5,rz(vec2(p.x*6.1,floor(uT*7.)),4096).x,fx);
    float lb=.955-.10*n1-.07*n2-rom*.42*(.35+.65*n1)-.24*n3*n3*n3*(1.+rom); float ag=rz(vec2(p.x*2.1+uT*.4,f*14.+uT*(1.+3.*rom)),4096).x*.55+rz(vec2(p.x*5.+9.,f*30.+uT*5.),4096).x*.45;
    float d=(f-lb)/max(.02,1.-lb), hay=step(0.,d)*step(.30+.34*(1.-d),ag+.34*d); vec3 es=d>.62&&ag>.34?e1:ag>.56?e1:ag>.42?e2:e3;
    float cerca=smoothstep(20.,11.,z); hay*=mix(1.,step(.44,ag),cerca)*(1.-.35*cerca);
    c=mix(c,mix(cc,es,hay),on*.96);
  } else if(dom>.12){ float f=frac; vec3 pieC=uHondo*.8, arr=min(uCuerpo*1.5+uRef[1]*.22,vec3(.8)); vec3 cc=mix(pieC,arr,smoothstep(.15,.95,f));
    float ray=rz(vec2(p.x*2.2,f*26.+uT*1.2),4096).x; cc*=.90+.24*step(.66,ray)*step(.3,f);
    c=mix(c,cc,cara*smoothstep(.12,.35,f)*.92); 
    float esp=rz(vec2(q.x*1.7,uT*3.),4096).x; 
    // LA QUE YA PASA POR DEBAJO: de cerca el labio seria una plancha lisa que tapa la pantalla. Se abre en red, como la espuma
    // de verdad, y se apaga: de lejos avisa entera, encima ya no tiene nada que avisar
    float cerca=smoothstep(20.,11.,z); float red=rz(vec2(p.x*1.1,(p.y)*.9),4096).x*.6+rz(vec2(p.x*3.1+7.,p.y*2.3),4096).x*.4;
    float trama=mix(1.,step(.40+.16*cerca,red),smoothstep(0.,.35,cerca));
    c=mix(c,mix(vec3(.86,.90,.86),vec3(.42,.56,.56),cerca),step(.90-.10*esp,f)*cara*trama*(1.-.35*cerca)); }
  // LA ESTELA, EN EL AGUA: el centro batido, los dos brazos de la V y la raya del ala que corta. Hebras largas en el sentido en
  // que se vuela (a esta velocidad una espuma redonda titila), con agujeros que se abren al quedar atras
  float espu=0.;
  if(z<${PZ}.2&&z>1.&&dom<.12){ int i0=int(floor(z)); float w=fract(z); int i1=min(i0+1,${N_EST - 1}); vec4 e=mix(uEst2[i0],uEst2[i1],w); vec2 pu=mix(uPun[i0],uPun[i1],w);
    float ed=min(1.,(${PZ}.-z)/uLar), dx=p.x-e.x, ax=abs(dx), ab=(${ABRE0}+(${PZ}.-z)*uAb)*e.w;
    // las hebras corren PEGADAS a cada brazo (se miden desde el), cortadas a lo largo; una segunda malla las agujerea
    float lado=dx>0.?40.:0.; vec2 on=rz(vec2(lado+.5,q.y*.5),4096).xy; float cl=rz(vec2(lado+3.5,q.y*.25),4096).x;
    ab+=(on.x-.5)*(.25+1.1*ed); float da=ax-ab;   // el brazo serpentea y va a bocanadas: agua batida, no una raya pintada
    float hb=rz(vec2(da*6.+lado,q.y*.30),4096).x*.5+rz(vec2(da*13.+lado+7.,q.y*.75),4096).x*.5;
    float hc=rz(vec2(dx*7.+91.,q.y*.35),4096).x*.55+rz(vec2(dx*15.+17.,q.y*.8),4096).x*.45;
    float an=(.20+.75*ed+.35*e.z)*(.6+.8*cl), brazo=exp(-pow(da/(da<0.?an*1.7:an),2.))*(1.-.55*ed)*(.78+.36*cl);   // el filo afuera, deshilachado hacia adentro
    float centro=exp(-pow(ax/(.45+.7*e.z+.9*ed),2.))*(1.-.70*ed);
    float medio=smoothstep(ab,ab*.5,ax)*(.34+.4*e.z)*(1.-.5*ed);
    espu=max(smoothstep(0.,.45,brazo*pow(e.y,.75)-(.12+.82*hb)),smoothstep(0.,.45,max(centro,medio)*e.y-(.08+.80*hc)));
    float ray=exp(-pow((p.x-pu.x)/(.05+.10*ed),2.))*pu.y; espu=max(espu,smoothstep(.25,.6,ray-.55*hc*ed)); espu*=1.-smoothstep(.72,1.,ed); }
  // LOS ANILLOS: lo que cayo al agua deja un redondel de espuma que se abre y se agujerea
  for(int i=0;i<uNa;i++){ vec4 a=uAro[i]; vec2 d=vec2(p.x-a.x,z-a.y); float r=length(d)/a.z; if(r>1.3) continue;
    float an=rz(vec2(p.x*1.6,q.y*1.6),4096).x*.6+rz(vec2(p.x*4.1,q.y*3.7),4096).x*.4, an2=rz(vec2(p.x*3.1+9.,q.y*1.3),4096).x;
r+=(an-.5)*.55; float b=max(.8*exp(-pow((r-.85)/.2,2.)),1.1*(1.-smoothstep(.0,.75,r))); espu=max(espu,smoothstep(.0,.35,b*a.w-(.15+.75*an2))); }
  if(espu>0.){ vec3 fo=mix(vec3(.24,.30,.33),vec3(.74,.67,.57)*uEsp,smoothstep(.25,1.,espu)); c=mix(c,fo,min(1.,espu*1.15)*.88); }
  // LA ORILLA: el bajio, mas claro, y la lamina de agua sobre la arena. Lo que AVANZA es un frente grueso con encaje atras; lo que VUELVE, un hilo cortado
  // y las hebras que se lleva el agua; y atras la que viene, que se arma, corre hacia la playa y es la lengua siguiente
  if(ade>-40.){ float d=leng-ade, w1=vA.y!=0.?q.y:p.x, an=max(.42,vA.y!=0.?pie.x*1.5:pie.y*.6), av=le.y;
    float n=rz(vec2(p.x*1.3,q.y*1.3),4096).x*.6+rz(vec2(p.x*3.7+5.,q.y*3.7),4096).x*.4, nl=rz(vec2(p.x*.95+7.,q.y*.95),4096).x*.65+rz(vec2(p.x*2.7,q.y*2.7),4096).x*.35;
    c=mix(c,vec3(.17,.175,.155)*uLz,(1.-smoothstep(0.,22.,d))*.5); if(ade>0.) c=mix(c,vec3(.235,.205,.185)*uLz,.5);
    float sube=(1.-smoothstep(.55*an,1.35*an+1.5*n,d))*(.60+.42*n), enc=step(abs(2.*nl-1.)*(1.+.30*d),.30)*step(d,6.)*(d<1.6?.66:.46);
    float baja=(1.-smoothstep(.4*an,1.1*an+.2,d))*step(.38,n)*.66, heb=step(.69,rz(vec2(ade*.45+uT*1.1,w1*4.),16384).x)*step(.40,rz(vec2(p.x*5.,q.y*5.),20480).x)*(1.-smoothstep(1.5,8.,d))*(1.-smoothstep(70.,150.,z))*.46;
    float cr=1.-clamp((le.w-.10)/.90,0.,1.), lo=abs(2.*rz(vec2(mod(floor(-((vA.y!=0.?z:p.x*1.7)*${(0.05).toFixed(4)}+uResa.x+1.5708)/6.283185)+1.-uResa.y,61.)*7.+3.,w1*.0625),256).x-1.);
    float bo=-ade-13.*cr+(lo-.4)*3.*(1.-cr*.5)-(n-.5)*1.8, viene=exp(-pow(bo/(.55*an+.30+.35*(1.-cr)),2.))*step(.36+.12*cr,n)*smoothstep(.10,.32,le.w)*(.50+.46*(1.-cr));
    float e=max(max(mix(baja,sube,av),av*enc),max((1.-av)*heb,viene)); if(e>.22) c=e>.62?vec3(.86,.74,.60)*uEsp:e>.42?vec3(.64,.55,.47)*uEsp:mix(c,vec3(.46,.41,.38)*uEsp,.75); }
  // EL PIE DEL ACANTILADO (22/12, el autor: "mejoremos esta union entre agua y tierra"): la sombra y el reflejo de la roca, quebrados por el
  // rizado; el cuello de espuma que sube y baja con el oleaje, y los hilos que suelta hacia afuera
  // …en TODO el contorno (22/12, el autor: "los extremos tienen qe tener olas y costa, no cortados"): la ladera de afuera y las puntas tambien
  float dp=1e4,af=0.,sg=0.; for(int j=0;j<2;j++){ float x=j==0?-p.x:p.x, fu=j==0?vPd.x:vPd.y, ad=(j==0?vPd.z:vPd.w)-x, ae=x-(j==0?vPe.x:vPe.y), ks=j==0?vPe.z:vPe.w; if(fu>50.) continue;
    float dd=max(ad,ae*ks); if(fu>0.) dd=length(vec2(max(dd,0.),fu)); if(dd<dp){ dp=dd; af=fu>0.||ae*ks>ad?1.:0.; sg=fu>0.?1.:af*sqrt(max(0.,1.-ks*ks)); } }
  if(dp<34.&&dp>-3.){ vec2 qe=vec2(p.x,q.y); float r1=rz(vec2(p.x*.5,q.y*.25),1024).x, r2=rz(vec2(p.x*1.5+7.,q.y*.75),3072).x, r3=rz(vec2(p.x*4.+3.,q.y*2.),8192).x; float dr=dp+(r1-.5)*9.+(r2-.5)*4.;
    c=mix(c,vec3(.070,.050,.046)*uLz*(1.+.8*step(.62,r2)),(1.-smoothstep(3.,17.,dr))*.80); float som=1.-smoothstep(0.,4.,dp); c*=1.-.45*som;
    float ol=pow(.5+.5*sin(uT*1.3+q.y*.0859),2.), n=r2*.55+r3*.45, an=max(.45,max(pie.x*1.6,min(14.,pie.y*.8*sg))); float cu=an+(.5+1.9*ol)*(.35+r1)*(1.+.7*af)+(n-.5)*1.6;
    float e=0.; if(dp<cu) e=dp<cu*.45?1.:.62; else { float h=dp-cu-1.2-2.4*(1.-ol)-1.6*r1; if(abs(h)<max(.22,pie.x)&&n>.46) e=.45; float h3=dp-7.5-3.*r1-1.5*ol; if(abs(h3)<max(.18,pie.x)&&n>.58) e=max(e,.28); }
    float hay=rz(vec2(q.y*.125,11.),512).x*.6+rz(vec2(q.y*.5,29.),2048).x*.4; if(hay+.25*ol<.44) e=e>.9?(dp<an*.8?.62:0.):e*.8; if(e>.9&&n<.42) e=.62; if(e>0.&&n>.27+.12*step(e,.5)) c=uEsp*(e>.9?vec3(.86,.74,.60):e>.55?vec3(.62,.53,.46):e>.4?vec3(.47,.41,.38):vec3(.31,.28,.28)); }
  // SIN ESPUMA DE ADORNO (22/12, Matias: el problema son las olas como obstaculos): lo claro sobre el agua es siempre una
  // ola que choca, algo que apoya o la estela
  // la bruma del horizonte
  c=mix(c,cielo(.02)*.72,(1.-exp(-z/1500.))*.62);
  // A TONOS: la luminancia va a escalones (mas juntos en lo oscuro) y el color la sigue. Pixel art, no foto
  float l=max(dot(c,vec3(.30,.55,.15)),.001); float e=sqrt(l)*14.; float lq=floor(e+.5)/14.; lq*=lq; c*=lq/l;
  o=vec4(min(c,uTope),1.);
}`;

// LAS PAREDES DE AGUA (22/12, el autor, con fotos de un ekranoplano: "el agua deberia elevarse"): a ras, el aire que comprime el
// avion arranca el agua y atras quedan dos cortinas que nacen finas bajo las alas, SUBEN y se abren en nubes. Dos hojas por
// lado, paradas sobre los brazos de la estela (siguen el mismo camino). Solo ATRAS del avion: nunca tapan lo que viene.
const PS = 30, PCAPAS = 3, PAR_N = 2 * PCAPAS * PS * 6, PF = 8;
const VERT_P = `#version 300 es
precision highp float; layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; uniform vec2 uCam; uniform mat3 uM; out vec4 vQ;
void main(){ float z=aP.z; vec3 s=uM*vec3(${(W / 2).toFixed(1)}*z+(aP.x-uCam.x+aP.w)*${F.toFixed(1)}, ${HOR.toFixed(1)}*z+(uCam.y-aP.y)*${F.toFixed(1)}, z);
  gl_Position=vec4(s.x*2.-z, z-s.y*2., z-1.2, z); vQ=aQ; }`;
const FRAG_P = `#version 300 es
precision highp float; precision highp int; in vec4 vQ; out vec4 o; uniform float uT,uFa,uLar,uVeta,uCant,uPol; uniform vec3 uEsp,uPolvo;   // vQ: metros atras, altura 0..1, fuerza, hoja (con signo: el lado)
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
float rv(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 a=ivec2(i); return mix(mix(h2(a),h2(a+ivec2(1,0)),f.x),mix(h2(a+ivec2(0,1)),h2(a+ivec2(1,1)),f.x),f.y); }
float nube(vec2 p){ return rv(p)*.52+rv(p*2.1+7.)*.30+rv(p*4.3+19.)*.18; }
void main(){
  float d=vQ.x, v=vQ.y, fz=vQ.z, hoja=vQ.w;
  // la nube corre hacia atras y sube: mas lento que el agua (a la velocidad real seria un parpadeo)
  vec2 q=vec2(d*uVeta-uFa+hoja*31., v*2.3-uT*1.8+d*.16);   // uFa: lo recorrido (corre con el avion, no con el reloj)
  float n=nube(q), m=nube(q+vec2(.20,-.26)), hebra=rv(vec2(d*4.6*uVeta+v*3.4-uFa*3.8+hoja*11., v*3.-uT*3.));   // la hebra: chorros finos volcados hacia atras
  float borde=1.-smoothstep(.12,1.,v+(.5-n)*.85);                                    // denso al pie, ralo arriba
  float den=borde*(.42+.85*n)*(.72+.5*hebra);
  den*=smoothstep(0.,min(1.6,uLar*.25),d)*(1.-smoothstep(uLar*.5,uLar,d))*(.30+.70*fz)*uCant; den-=.20*smoothstep(5.,12.,d)*smoothstep(12.,22.,uLar);   // a fondo, cerca de la camara se ralea: no tapa las esquinas                 // nace fina y de cerca se deshace
  // ROCIO, NO ROCA: la densidad es CUANTAS gotas hay en cada lugar, no cuan opaco es. El sorteo hierve 24 veces por segundo
  float g=h2(ivec2(gl_FragCoord.xy)+ivec2(int(uT*24.)*37,int(uT*24.)*91));
  float a=smoothstep(.20,.62,den)*.62; if(den*1.25-.10>g) a=max(a,.88); if(a<.06) discard;
  // CONTRALUZ: el copo que da al sol y lo ralo de arriba, encendidos; las panzas, en sombra
  float luz=.40+(n-m)*2.3+v*.45+(hebra-.5)*.35+(g-.5)*.22; luz=floor(clamp(luz,0.,.999)*5.);
  vec3 c=luz<1.?vec3(.43,.42,.43):luz<2.?vec3(.60,.56,.53):luz<3.?vec3(.77,.70,.62):luz<4.?vec3(.92,.82,.68):vec3(1.,.94,.82);
  // EL POLVO (uPol): la misma nube sobre el campo, de tierra y pasto seco: mas baja y rala, encendida solo arriba
  if(uPol>.5){ c=luz<1.?vec3(.20,.155,.115):luz<2.?vec3(.31,.235,.16):luz<3.?vec3(.45,.335,.21):luz<4.?vec3(.62,.46,.27):vec3(.82,.62,.36); a=min(1.,a*1.05); }
  c=min(c*(uPol>.5?uPolvo:uEsp),vec3(1.)); o=vec4(c*a,a);
}`;
let prM = null, prP = null, UP = null, vaoP = null, bufP = null;
const pared = new Float32Array(PAR_N * PF);
function armaPared(sh) {
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT_P)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG_P)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('paredes de agua: ' + gl.getProgramInfoLog(p)); return; }
  prP = p; UP = { cam: gl.getUniformLocation(p, 'uCam'), M: gl.getUniformLocation(p, 'uM'), T: gl.getUniformLocation(p, 'uT'), Fa: gl.getUniformLocation(p, 'uFa'), L: gl.getUniformLocation(p, 'uLar'), V: gl.getUniformLocation(p, 'uVeta'), C: gl.getUniformLocation(p, 'uCant'), Po: gl.getUniformLocation(p, 'uPol'), uEsp: gl.getUniformLocation(p, 'uEsp'), uPolvo: gl.getUniformLocation(p, 'uPolvo') };
  vaoP = gl.createVertexArray(); gl.bindVertexArray(vaoP); bufP = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferData(gl.ARRAY_BUFFER, pared.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PF * 4, i * 16); }
}
const enE = (z, k) => { const i = Math.max(0, Math.min(N_EST - 2, Math.floor(z))), u = Math.max(0, Math.min(1, z - i)); return vE[i * 4 + k] * (1 - u) + vE[(i + 1) * 4 + k] * u; };
// LA HUELLA SOBRE EL CAMPO: por donde paso el avion a ras (el agua tiene su estela; la tierra, no)
const huella = [];
function polvoDelCampo(dv) {
  const wz = dv + PZ, tierra = esTierraEn(plane.x, wz), piso = tierra ? alturaSuelo(plane.x, wz) : 0;
  while (huella.length && (huella[0].wz < dv - 2 || huella[huella.length - 1].wz > wz + 1)) huella.shift();
  const u = huella[huella.length - 1]; if (!u || wz - u.wz > 0.4) huella.push({ wz, x: plane.x, p: piso, f: tierra && volando() && !enLaPista(plane.x, PZ) ? Math.max(0, Math.min(1, (5.5 - (plane.y - piso)) / 3.5)) : 0 });
  vE.fill(0); let j = 0;
  for (let i = 0; i < N_EST; i++) { while (j < huella.length - 1 && huella[j + 1].wz - dv <= i) j++; const a = huella[j]; if (!a) continue; vE[i * 4] = a.x + correEstela(i); vE[i * 4 + 1] = a.wz - dv > i + 1.5 ? 0 : a.f; vE[i * 4 + 3] = 1; }
  return piso;
}
function pintaParedes(mat, bendW, campo) {
  if (!prP || !volando()) return;
  if (!campo && Math.abs(run.t - run.rocioRasT) < 0.15) return;   // (23/12) con el poder el agua sale en el eje de su camara: render/rociada_ras.js
  let hay = 0; for (let i = 2; i < PZ; i++) hay = Math.max(hay, vE[i * 4 + 1]); if (hay < 0.08) return;
  const P = MAR.pared; let n = 0;
  const pon = (x, h, z, b, d, v, f, c) => { pared[n++] = x; pared[n++] = h; pared[n++] = z; pared[n++] = b; pared[n++] = d; pared[n++] = v; pared[n++] = f; pared[n++] = c; };
  const y0 = campo ? campo.piso - 0.1 : 0.75;
  const pto = new Float32Array(PS + 1), at = [];
  for (let i = 0; i <= PS; i++) { const z = PZ - 0.3 - Math.min(PZ - 2.6, agua.largo) * i / PS; pto[i] = z; const d = PZ - z, i0 = enE(z, 1), f = Math.min(1, Math.max(0, i0 - 0.12) * 1.25), tb = enE(z, 3), pat = enE(z, 2);
    at.push({ z, d, b: bendW(z), x: enE(z, 0), f, H: agua.alto * (campo ? 0.86 : 1) * (1 - Math.exp(-d / agua.sube)) * (0.35 + 0.65 * f) * tb * (1 + 0.4 * pat), ab: (ABRE0 + d * agua.abre) * tb }); }
  for (let c = 0; c < PCAPAS; c++) for (const sg of [-1, 1]) {
    const cor = (c - 1) * 0.42, hc = c === 1 ? 1 : c === 0 ? 0.72 : 0.8, id = sg * (c + 1);      // la de adentro y la de afuera, mas bajas: es un cuerpo, no un cartel
    for (let i = 0; i < PS; i++) { const A = at[i], B = at[i + 1];
      const xa = A.x + sg * (A.ab + cor * (0.3 + A.d * 0.09)), xb = B.x + sg * (B.ab + cor * (0.3 + B.d * 0.09)), la = sg * P.abre * A.H * hc, lb = sg * P.abre * B.H * hc;
      const a0 = () => pon(xa, y0, A.z, A.b, A.d, 0, A.f, id), a1 = () => pon(xa + la, y0 + A.H * hc, A.z, A.b, A.d, 1, A.f, id), b0 = () => pon(xb, y0, B.z, B.b, B.d, 0, B.f, id), b1 = () => pon(xb + lb, y0 + B.H * hc, B.z, B.b, B.d, 1, B.f, id);
      a0(); a1(); b0(); b0(); a1(); b1(); } }
  gl.useProgram(prP); { const c = clima(); gl.uniform3fv(UP.uEsp, c.esp); gl.uniform3fv(UP.uPolvo, c.polvo); } gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pared);
  gl.uniform2f(UP.cam, cam.x, cam.y); gl.uniformMatrix3fv(UP.M, false, mat); gl.uniform1f(UP.T, run.t % 600); gl.uniform1f(UP.Fa, (run.dist * 0.06) % 4096); gl.uniform1f(UP.L, agua.largo); gl.uniform1f(UP.V, agua.veta); gl.uniform1f(UP.C, agua.cant * (campo ? 1.08 : 1)); gl.uniform1f(UP.Po, campo ? 1 : 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.drawArrays(gl.TRIANGLES, 0, PAR_N);
  gl.depthMask(true); gl.disable(gl.BLEND); gl.useProgram(prM); gl.bindVertexArray(vao);
}
// LA OLA GIGANTE CONTRA EL ACANTILADO: donde la toca, revienta. Una franja de rocio a lo largo del perfil de la roca (`paredCara`, el que choca)
function rompeEnLaRoca(mat, bendW, dv, g) {
  if (!prP || !(g.alto > 0.5)) return; const wz = dv + g.z, z = Math.max(1, g.z - 0.15), b = bendW(z), N = 14; let n = 0;
  const pon = (x, h, v, d, l) => { pared[n++] = x; pared[n++] = h; pared[n++] = z; pared[n++] = b; pared[n++] = d; pared[n++] = v; pared[n++] = 1; pared[n++] = l; };
  for (const l of [-1, 1]) { const H = paredH(wz, l); if (H < 0.5) continue; const top = Math.min(H + 1.5, g.alto), an = 3 + Math.min(8, top * 0.28);
    const P = i => { const u = i / N, y = 0.4 + u * top, gol = 0.75 + 0.25 * Math.sin(run.t * 3.1 + u * 7 + l) + 0.18 * Math.sin(run.t * 5.3 + u * 17); return { x: l * paredCara(wz, l, Math.min(H, y)), y, a: an * gol * (1.25 - 0.55 * u), d: 2 + u * 3 }; };
    for (let i = 0; i < N; i++) { const A = P(i), B = P(i + 1); for (const [s, k, c] of [[-1, 1, 1], [-1, 0.55, 2], [1, 0.6, 3], [1, 0.3, 2]]) {
      const xa = A.x + s * l * A.a * k, xb = B.x + s * l * B.a * k, ya = A.y + A.a * 0.35 * k, yb = B.y + B.a * 0.35 * k, h = l * c;
      pon(A.x, A.y, 0, A.d, h); pon(xa, ya, 1, A.d, h); pon(B.x, B.y, 0, B.d, h); pon(B.x, B.y, 0, B.d, h); pon(xa, ya, 1, A.d, h); pon(xb, yb, 1, B.d, h); } } }
  if (!n) return;
  gl.useProgram(prP); { const c = clima(); gl.uniform3fv(UP.uEsp, c.esp); gl.uniform3fv(UP.uPolvo, c.polvo); } gl.bindVertexArray(vaoP); gl.bindBuffer(gl.ARRAY_BUFFER, bufP); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pared.subarray(0, n));
  gl.uniform2f(UP.cam, cam.x, cam.y); gl.uniformMatrix3fv(UP.M, false, mat); gl.uniform1f(UP.T, run.t % 600); gl.uniform1f(UP.Fa, (run.t * 1.5) % 4096); gl.uniform1f(UP.L, 11); gl.uniform1f(UP.V, 1.2); gl.uniform1f(UP.C, 1.35); gl.uniform1f(UP.Po, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.drawArrays(gl.TRIANGLES, 0, n / PF); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.disable(gl.BLEND);
}
let texM = null; const datM = new Float32Array((FILAS + 1) * TX * 4);
let gl = null, cv = null, U = null, roto = false, vao = null, bufF = null;
const filas = new Float32Array(FILAS * 4), va = new Float32Array(MAX_OLAS * 4), vb = new Float32Array(MAX_OLAS * 4);
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL;
  gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { roto = true; return; }
  cv.addEventListener('webglcontextlost', () => { roto = true; });   // sin placa, el mar de siempre
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error('mar nuevo: ' + gl.getShaderInfoLog(x)); roto = true; } return x; };
  const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(pr);
  if (roto || !gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.error('mar nuevo: ' + gl.getProgramInfoLog(pr)); roto = true; return; }
  gl.useProgram(pr); prM = pr;
  U = new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(pr, n))) });
  const tira = new Float32Array((COLS + 1) * 4);
  for (let i = 0; i <= COLS; i++) { const x = i / COLS * 2 - 1; tira.set([x, 0, x, 1], i * 4); }
  vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, tira, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 8, 0);
  gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 8, 4);
  bufF = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufF); gl.bufferData(gl.ARRAY_BUFFER, filas.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(2, 1);
  armaPared(sh); armaTierra(gl, sh); texM = texFilas(gl); gl.useProgram(pr); gl.bindVertexArray(vao);
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
}

export const marNuevoListo = () => { if (!upgrade('mar') || roto) return false; if (!gl) arma(); return !roto; };

/** Donde esta el astro en pantalla y cuanto alumbra (0 = tapado), segun el ultimo mar pintado: lo lee render/luz_elementos.js. */
export const solAhora = { x: W / 2, y: HOR - 12, f: 0 };
/** Pinta el mar entero en el cuadro. `dv` distancia visual · `clima` · `olas` las vivas · `sol` {x,y} en pantalla o null · `bendW` el zigzag. */
/** Cuanto del oleaje de fondo se dibuja segun la ola que haya ahi (`fr`, 0 a 1): entero donde hay ola que choca (es la cuenta
 *  del choque: mar de fondo + bulto), aplanado donde no hay nada. El de siempre sube hasta 3,8 m sin hacer daño, mas que una
 *  marejada chica que mata: con agua solida las dos se leian igual. */
export const cuantoFondo = fr => { const u = Math.max(0, Math.min(1, fr / 0.10)); return MAR.plano + (1 - MAR.plano) * u * u * (3 - 2 * u); };
/** LA ALTURA DEL MAR NUEVO en un punto (la misma cuenta de la malla). */
export function alturaMarNuevo(wx, wz, t, olas, dv, clima) {
  let s = 0, fr = 0;
  for (let i = 0; i < olas.length; i++) { const o = olas[i], b = olaBump(o, wx - (o.x || 0), dv + o.z - wz); s += b; if (b / o.h > fr) fr = b / o.h; }
  return 1 + (seaH(wx, wz, t, clima) - 1) * cuantoFondo(fr) + s;
}
// LA ESTELA SALE DERECHA DEL AVION (25/12, el autor: "las lineas de atras del avion en el agua estan yendo cada una para cualquier lado"). La camara
// sigue al avion al 86 %: volando a un costado lo mira corrida y la perspectiva abria la estela en diagonal, con un brazo parado y el otro acostado.
// Se corre a `z` lo que falta para verla desde atras del avion; el camino de los virajes queda. Con el poder no: su camara es otra (rociada_ras.js)
export const correEstela = (z, x = plane.x, zP = PZ) => (Math.abs(run.t - run.rocioRasT) < 0.15 ? 0 : (x - cam.x) * (z / zP - 1));
// LA ESPUMA QUE FLOTA: se arma una vez por cuadro de lo que ya existe (la estela, las columnas de agua y los piques)
const vE = new Float32Array(N_EST * 4), vPu = new Float32Array(N_EST * 2), vA = new Float32Array(MAX_AROS * 4);
function espumaQueFlota(piques, dv) {
  vE.fill(0); vPu.fill(0);
  let j = 0; const tb = run.boost ? 1.1 : 1;                       // (la estela viene ordenada: lo mas viejo, mas cerca, primero)
  for (let i = 0; i < N_EST; i++) {
    while (j < wake.length - 1 && wake[j + 1].z <= i) j++;
    const a = wake[j]; if (!a) { vE[i * 4] = plane.x; vE[i * 4 + 3] = 1; continue; }
    const b = wake[Math.min(j + 1, wake.length - 1)], u = b.z > a.z ? Math.max(0, Math.min(1, (i - a.z) / (b.z - a.z))) : 0;
    const hay = i < wake[0].z - 3 ? 0 : i > wake[wake.length - 1].z + 1.5 && i < PZ - 1 ? 0 : 1;
    const cx = correEstela(i); vE[i * 4] = a.x + (b.x - a.x) * u + cx; vE[i * 4 + 1] = Math.min(1, (a.i + (b.i - a.i) * u) * 1.5) * hay; vE[i * 4 + 2] = (a.d || 0) * hay; vE[i * 4 + 3] = tb;
    vPu[i * 2] = (a.tx || 0) + ((b.tx || 0) - (a.tx || 0)) * u + cx; vPu[i * 2 + 1] = (a.ti || 0) * hay;
  }
  let n = 0; const pon = (x, z, r, a) => { if (n < MAX_AROS && z > 2 && z < 300 && a > 0.05) vA.set([x, z, r, a], n++ * 4); };
  for (const o of obstacles) if (o.type === 'salpica' && !o.tierra) { const u = o.boomT / o.dur; if (u >= 0 && u < 1) pon(o.x, o.z, o.ancho * (1.2 + Math.min(2.4, o.boomT * 2.2)), (1 - u * u) * Math.min(1, o.boomT * 12)); }
  for (const p of piques) if (!p.tierra) { const e = run.t - p.t0; if (e >= 0 && e < 0.85) pon(p.x, p.wz - run.dist, 0.7 * p.ancho * (0.8 + e * 2.4) + 0.3, 1 - e / 0.85); }
  return n;
}
const vp = new Float32Array(MAX_OLAS * 4), vc = new Float32Array(MAX_COSAS * 4);

export function pintaMarNuevo(dv, clima, olas, sol, tapado, bendW, cosas, pieGig = 0, piques = [], tierra = null) {
  aguaGva = false;
  const t = run.t, T2 = Math.PI * 2, m = v => ((v % T2) + T2) % T2;
  const amp = clima === 'calm' || !clima ? 0 : SEA_WIND_AMP * (clima === 'storm' ? 1.6 : 1);
  const zN = 0.75, zL = Math.max(6000, cam.y * F / 0.2), r = Math.pow(zL / zN, 1 / FILAS);
  let z = zL, b = bendW(z);
  for (let i = 0; i < FILAS; i++) { const z2 = z / r, b2 = bendW(z2); filas[i * 4] = z; filas[i * 4 + 1] = b; filas[i * 4 + 2] = z2; filas[i * 4 + 3] = b2; z = z2; b = b2; }
  gl.useProgram(prM); gl.bindVertexArray(vao); gl.activeTexture(gl.TEXTURE0);
  if (tierra) preparaIslas(dv);
  if (tierra) { llenaFilas(datM, FILAS + 1, zL, zN, dv, bendW, true); subeFilas(gl, texM, datM, FILAS + 1); }
  gl.uniform1i(U.uFi, 0); islasAlSombreador(gl, U); climaAlSombreador(gl, U); gl.uniform1i(U.uTi, tierra ? 1 : 0); gl.uniform2f(U.uResa, ...faseResaca(dv));
  let n = 0;
  for (const o of olas) {
    if (n >= MAX_OLAS) break;
    const lejos = Math.max(0, Math.min(1, (OLA_CRESTA.Z_MAX - o.z) / OLA_CRESTA.FADE_Z));
    // de cerca, la altura entera SIEMPRE (es la que pega); de lejos crece igual que su cresta
    const ap = o.z < 250 ? 1 : lejos * lejos * (3 - 2 * lejos) * Math.min(1, Math.max(0, t - (o.nace ?? -1e9)) / OLA_CRESTA.FADE_T);
    va.set([o.x || 0, o.z, o.h * ap, o.wz || OLA_WZ], n * 4); vb.set([o.hw || 0, o.gapX || 0, o.gapW || 0, o.breakT ? Math.min(1, Math.max(0, t - o.breakT) / 0.9) : 0], n * 4);
    const ko = F / o.z, bx = seaH(o.x || 0, dv + o.z, t, clima);
    vp.set([((o.x || 0) - cam.x + bendW(o.z)) * ko, (cam.y - bx - o.h * ap) * ko, (cam.y - 1) * F / Math.max(2, o.z - (o.wz || OLA_WZ) * 2), o.hw ? o.hw * 1.3 * ko : 0], n * 4);
    n++;
  }
  let nc = 0;
  for (const c of cosas || []) { if (nc >= MAX_COSAS) break; const kc = F / c.z; vc.set([(c.x - cam.x + bendW(c.z)) * kc, (cam.y - c.y) * kc, c.hw * kc, c.h * kc], nc * 4); nc++; }
  gl.viewport(0, 0, AN, AL); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.bindBuffer(gl.ARRAY_BUFFER, bufF); gl.bufferSubData(gl.ARRAY_BUFFER, 0, filas);
  const M = MAR.M = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height;
  const mat = [M.a / cw, M.b / ch, 0, M.c / cw, M.d / ch, 0, M.e / cw, M.f / ch, 1]; gl.uniformMatrix3fv(U.uM, false, mat);
  gl.uniform2f(U.uCam, cam.x, cam.y); gl.uniform1f(U.uViento, amp); gl.uniform1i(U.uN, n);
  gl.uniform1fv(U['uFase[0]'], [m(dv * 0.035 - t * 1.1), m(dv * 0.22 + t * 2.2), m(dv * 0.09 - t * 1.5), m(dv * 0.05 + t * 1.9), m(dv * 0.165 - t * 2.4)]);
  gl.uniform4fv(U['uOla[0]'], va); gl.uniform4fv(U['uOlb[0]'], vb); gl.uniform4fv(U['uOlp[0]'], vp); gl.uniform1i(U.uNc, nc); gl.uniform1f(U.uGig, pieGig ? cam.y * F / pieGig : 0); gl.uniform4fv(U['uCosa[0]'], vc); gl.uniform1f(U.uPlano, MAR.plano);
  aguaSegunVelocidad(); const na = espumaQueFlota(piques, dv); gl.uniform4fv(U['uEst2[0]'], vE); gl.uniform2fv(U['uPun[0]'], vPu); gl.uniform1i(U.uNa, na); gl.uniform1f(U.uLar, Math.max(5, agua.largo * 1.25)); gl.uniform1f(U.uAb, agua.abre); gl.uniform4fv(U['uAro[0]'], vA);
  gl.uniform1f(U.uDv, dv % 4096); gl.uniform1f(U.uEst, MAR.estira); gl.uniform1f(U.uCalma, MAR.calma); gl.uniform1f(U.uVel, (run.spd || 0) / 60); gl.uniform1f(U.uMv, Math.max(0.05, (run.spd || 0) / 60 * MAR.barrido)); gl.uniform1f(U.uT, t % 3600); gl.uniform1f(U.uRizo, MAR.rizo);
  solAhora.x = sol ? sol.x : W / 2; solAhora.y = sol ? sol.y : HOR - 12; solAhora.f = sol ? 1 - Math.min(1, tapado || 0) : 0;
  const s = sol || { x: W / 2, y: HOR - 12 }, sx = (s.x - W / 2) / F, sy = Math.max(0.05, (HOR - s.y) / F), sl = Math.hypot(sx, sy, 1);
  gl.uniform3f(U.uS, sx / sl, sy / sl, 1 / sl); gl.uniform1f(U.uSol, sol ? 1 - Math.min(1, tapado || 0) : 0);
  const k = F / PZ, ax = W / 2 + (plane.x - cam.x + bendW(PZ)) * k, ay = HOR + (cam.y - plane.y) * k;
  gl.uniform4f(U.uAvion, (M.a * ax + M.c * ay + M.e) / cw * AN, (M.b * ax + M.d * ay + M.f) / ch * AL, 150, 62);
  gl.uniform1i(U.uProt, MAR.protege); gl.uniform1f(U.uEl, upgrade('elementos') ? 1 : 0); gl.uniform2f(U.uRes, AN, AL);
  if (!tierra || tierra.agua) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2, FILAS);
  if (tierra) {
    // LO DEL HORIZONTE (el buque de la aproximacion, la flota) va ENTRE el agua y la tierra: los cerros lo tapan. Se vuelca el
    // agua, se dibuja el, y la tierra se pinta sola (con la profundidad del agua puesta) para el segundo volcado
    if (tierra.agua && tierra.gig) guardaAgua();
    if (tierra.agua && (tierra.entre || tierra.gig)) { vuelca(cw, ch); if (tierra.entre) tierra.entre(); gl.clear(gl.COLOR_BUFFER_BIT); } else if (tierra.entre) tierra.entre();
    const av = [(M.a * ax + M.c * ay + M.e) / cw * AN, (M.b * ax + M.d * ay + M.f) / ch * AL, 130, 56];
    const pinta = (zc, gig) => pintaTierra({ zc, gig, dv, mat, S: [sx / sl, sy / sl, 1 / sl], sol: sol ? 1 - Math.min(1, tapado || 0) : 0, avion: av, AN, AL, bendW, cosas: tierra.cosas, viento: tierra.viento });
    // LA OLA GIGANTE va en su profundidad: la tierra que queda atras, ella, y la tierra que esta mas cerca
    if (tierra.gig) { pinta([tierra.gig.z, 1e9]); vuelca(cw, ch); tierra.gig.pinta(); gl.clear(gl.COLOR_BUFFER_BIT); pinta([0, tierra.gig.z], tierra.gig); rompeEnLaRoca(mat, bendW, dv, tierra.gig); }
    else pinta();
    gl.useProgram(prM); gl.bindVertexArray(vao);
  }
  if (!MAR.prueba) { pintaParedes(mat, bendW); if (tierra) { const piso = polvoDelCampo(dv); if (TIERRA.polvo) pintaParedes(mat, bendW, { piso }); } }
  vuelca(cw, ch);
}
// EL AGUA DE ESTE CUADRO, OTRA VEZ (25/12, el autor: "la ola gigante se superpone a olas chicas mas cercanas"): la gigante se pinta despues del mar, asi
// que las olas de adelante de su pie se vuelven a poner encima (render/world.js `olasDelante`, que recorta por sus crestas). Con tierra a la vista el
// lienzo se limpia en el medio: ahi se guarda una copia, y solo si hay gigante. No lee el lienzo del juego
let aguaG = null, aguaGva = false;
function guardaAgua() { if (!aguaG || aguaG.width !== cv.width) { aguaG = document.createElement('canvas'); aguaG.width = cv.width; aguaG.height = cv.height; } const g = aguaG.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(cv, 0, 0); aguaGva = true; }
export function aguaAdelante() { const c = aguaGva ? aguaG : cv; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(c, 0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }
function vuelca(cw, ch) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, cw, ch); ctx.restore(); }

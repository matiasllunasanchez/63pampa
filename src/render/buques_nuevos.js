// LOS BUQUES CON CUERPO (23/12/2026, el autor: "necesito que mejores los buques, hoy en dia se notan demasiado planos y se nota que es un sprite stack.
// TODOS"), con UPGRADE (la pieza `elementos`). Antes el blanco era una hoja de costado repetida hasta 36 veces para atras. Ahora cada buque es una malla
// pieza por pieza (tools/blender/buques_malla.py → assets/world/buques/*.bin) puesta con LA MISMA perspectiva del pasillo (core/fx.js proj):
//   LA LUZ      el sol del clima (render/climas_nuevos.js) con su sombra propia, el cielo segun para donde mira cada chapa, los rincones, el mar que devuelve
//   EL DIBUJO   al pixel fino, en escalones; el filo de arriba se enciende hacia el sol y lo que queda atras de algo se oscurece un punto
//   EL AGUA     el reflejo, la espuma del casco, el bigote de proa y la estela
//   EL DAÑO     el tizne y la luz de los fuegos de `blanco.marcas`
// NO CAMBIA EL JUEGO: la bomba pega contra PERFIL (data/blanco.js), que es la silueta de estas mallas, y las armas estan donde dice data/armamento.js.
// De lejos el buque va un poco terciado, para que se le vean el frente y los pisos; de cerca queda de costado exacto, que es como se lo choca.
import { ctx, W, H, HOR, F } from './ctx.js';
import { proj } from '../core/fx.js';
import { run } from '../core/run.js';
import { cam } from '../core/state.js';
import { BL } from '../data/blanco.js';
import { SHIP_CLASS } from '../data/ships.js';
import { PIEZAS, QUIEN, mallaDe } from '../data/piezas_buque.js';
import { pose, rotaDe } from '../core/piezas_buque.js';
import { upgrade } from '../core/upgrade.js';
import { clima } from './climas_nuevos.js';
import { solAhora } from './mar_nuevo.js';

const ARCHIVO = {
  t42: '../assets/world/buques/t42.bin', county: '../assets/world/buques/county.bin', t21: '../assets/world/buques/t21.bin', t22: '../assets/world/buques/t22.bin', t12: '../assets/world/buques/t12.bin',
  lsl: '../assets/world/buques/lsl.bin', conveyor: '../assets/world/buques/conveyor.bin', cv: '../assets/world/buques/cv.bin', hermes: '../assets/world/buques/hermes.bin',
};
// numero: donde va (parte de la eslora, y centro y alto en metros)
const NUMERO = { t42: [.225, 4.1, 2.5], county: [.215, 4.2, 2.5], t21: [.20, 3.9, 2.4], t22: [.19, 4.4, 2.5], t12: [.16, 4.2, 2.4], lsl: [.115, 6.6, 2.4], cv: [.125, 7.4, 4.2], hermes: [.125, 7.4, 4.2], conveyor: [0, 0, 0] };
const TERCIA = .23, TERCIA_Z = [130, 430];          // cuanto va terciado de lejos (rad) y entre que distancias se endereza
const TRAMOS = 96, FX = 1920, FY = 1080, AN = 960, AL = 540, NS = 1024;
const lim = (v, a, b) => (v < a ? a : v > b ? b : v), sua = (v, a, b) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

const GENTE_MAX = 400; let tG = null, vG = null, bG = null;
let gl = null, cv = null, roto = false, P = null, fbo = null, tC = null, tX = null, tZ = null;
const MALLAS = new Map(), NUMS = new Map();

const VERT = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aM;
uniform mat4 uPz[12]; uniform mat3 uM; uniform vec4 uPos, uGiro, uReg, uMece; uniform float uEsc, uEspejo; uniform vec3 uCam;
out vec3 vP, vN, vW; flat out int vM; out float vA, vY; out vec3 vS; flat out float vE; flat out int vG;
void main(){ vec3 p=aP*.01, n0=aN; vP=p; vM=int(aM.x+.5); vA=aM.y/255.; vE=aM.z; vG=int(aM.w+.5);
  if(vG>0){ mat4 m=uPz[(vG-1)&15]; if(vG<17){ p=(m*vec4(p,1.)).xyz; n0=mat3(m)*n0; if(m[3][3]<.5) vG=0; } else if(m[3][3]>.5) p=vec3(0.,-9e3,0.); } vS=p; vY=p.y;
  if(vM!=19){ p.y+=p.x*uMece.x+p.z*uMece.y+uMece.z; } if(uEspejo>.5) p.y=-p.y;
  p*=uEsc; vec3 q=vec3(p.x*uGiro.x-p.z*uGiro.y, p.y, p.x*uGiro.y+p.z*uGiro.x), n=n0;
  vN=vec3(n.x*uGiro.x-n.z*uGiro.y, n.y, n.x*uGiro.y+n.z*uGiro.x); vW=q;
  float X=uPos.x+q.x, Y=uPos.y-q.y, Z=uPos.z+q.z;
  vec3 s=uM*vec3(uCam.x*Z+X*uCam.z, uCam.y*Z+Y*uCam.z, Z); vec2 f=(s.xy-uReg.xy*Z)/uReg.zw;
  gl_Position=vec4(f.x*2.-Z, Z-f.y*2., (3001.*Z-6000.)/2999., Z); }`;
const FRAG = `#version 300 es
precision highp float; precision highp int; precision highp sampler2DShadow;
in vec3 vP, vN, vW; flat in int vM, vG; in float vA, vY; in vec3 vS; flat in float vE; layout(location=0) out vec4 oC; layout(location=1) out vec4 oX;
uniform vec3 uS, uL, uElS, uElL, uElA, uEsp, uB2, uRef, uBrillo; uniform float uSol, uT, uEsc, uHaze, uClaro, uEspejo, uLuces, uLado, uViejo, uNoche, uAlto; uniform mat4 uSM; uniform mediump sampler2DShadow uSh; uniform sampler2D uNum; uniform vec4 uNumP;
uniform vec4 uFuego[20]; uniform float uArde[20]; uniform int uNf; uniform vec2 uCasco; uniform vec4 uHueco[8]; uniform vec4 uHuecoT[8]; uniform int uNh;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float no(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y); }
float raya(float v,float cada,float ancho){ float q=abs(fract(v/cada+.5)-.5)*cada, w=fwidth(v); return (1.-smoothstep(ancho*.5,ancho*.5+max(w,.02),q))*clamp(ancho/max(w,.001),0.,1.); }
void main(){
  if(vG>0&&vY<0.) discard;   // la pieza que se hunde
  float mord=9.; if(vM!=0&&vM!=17&&vM!=19) for(int i=0;i<uNh;i++) if(uHueco[i].w>1.5&&uHueco[i].w<2.5&&uHuecoT[i].z>0.){ vec3 d=vec3(vP.xy-uHueco[i].xy,(vP.z-uHuecoT[i].y)*.8); float q=length(d)/uHuecoT[i].z; if(q>1.7) continue; q+=(no(vP.xy*.9+vP.z*.6+float(i)*5.)-.5)*.55+(no(vP.zy*2.6+vP.x*1.9)-.5)*.3; mord=min(mord,q); }
  // EL QUE LO ATRAVESO DE LADO A LADO: un tunel, apenas mas angosto del otro lado. Lo que queda es el borde, y por el medio se ve el mar
  float tun=9.; if(vM!=19) for(int i=0;i<uNh;i++) if(uHueco[i].w>2.5){ vec2 d=vP.xy-uHueco[i].xy; if(d.y<0.) d.y/=.8; float q=length(d)/uHueco[i].z; if(q>1.8) continue; float an=atan(d.y,d.x), fo=clamp(vP.z/uCasco.y+.5,0.,1.);
    q/=1.-.16*fo; q+=(no(vec2(cos(an),sin(an))*2.4+float(i)*7.)-.5)*.26+(abs(fract(an*2.1+float(i)*.3)-.5)-.25)*.20+(no(vP.xy*1.7)-.5)*.08; tun=min(tun,q); }
  if(tun<1.) discard;
  if(mord<1.) discard;   // LO QUE SE LLEVO LA EXPLOSION: un bocado de cubierta y casillas, no una mancha
  int m=vM; vec3 n=normalize(vN), c; float brilla=0., E=uCasco.x, px=length(fwidth(vP.xy)); vec3 em=vec3(0.);
  if(m==19){ // LA ESPUMA: el borde, el bigote y la estela, rotos por el ruido que corre hacia popa
    if(uEspejo>.5) discard; float k=vE, r=no(vec2(vP.x*.55-uT*5.,vP.z*1.1))*.6+no(vec2(vP.x*1.7-uT*8.,vP.z*2.6))*.4, a;
    if(k<1.5) a=1.-vA*1.25; else if(k<2.5) a=(1.-abs(vA*2.-1.))*1.15*(1.-smoothstep(-.42,.14,vP.x/E)); else a=(.55+.45*smoothstep(.45,.95,vA))*(1.-smoothstep(.5,.92,vP.x/E));
    float q=a-r*.85; if(q<.04) discard; c=uEsp*mix(vec3(.60,.64,.68),vec3(.93,.94,.92),smoothstep(.06,.34,q))*mix(.62,1.,uLuces); c=mix(c,uB2,uHaze); oC=vec4(min(c,vec3(1.)),1.); oX=vec4(.5,.5,.5,0.); return; }
  if(m==15){ vec2 g=abs(fract(vP.xy/vec2(.62,.42)+.5)-.5); if(g.x>.17&&g.y>.17) discard; }   // el somier se ve a traves
  float t=vE/255., y=vP.y;
  if(m==0||m==17){ c=m==0?vec3(.475,.520,.560):vec3(.150,.165,.190);
    if(uViejo>.5) c=mix(c,vec3(.44,.38,.33),.25+.3*no(vP.xy*.35));
    float pl=h1(vec2(floor(vP.x/6.1+floor(y/2.6)*.5),floor(y/2.6))); c*=1.+(pl-.5)*.075; c*=1.-.16*raya(y,2.6,.10)-.12*raya(vP.x+floor(y/2.6)*3.05,6.1,.09);
    // el oxido que chorrea de los imbornales, y la marca de agua
    float co=floor(vP.x/.55), hh=h1(vec2(co,3.)), y0=2.+h1(vec2(co,9.))*7.; if(hh>mix(.88,.55,uViejo)){ float ch=smoothstep(y0-3.4,y0,y)*step(y,y0)*(.30+.70*no(vec2(vP.x*5.,y*1.4)))*(1.-smoothstep(.18,.5,abs(fract(vP.x/.55)-.5)+.35*(1.-smoothstep(y0-3.4,y0,y)))); c=mix(c,vec3(.40,.25,.17),ch*.46); }
    c*=mix(.70,1.,smoothstep(.9,2.7,y+no(vec2(vP.x*.6,2.))*.8))*(1.-.10*no(vec2(vP.x*1.6,y*.22))); if(y<.85) c=vec3(.085,.09,.10); if(y<.28) c=vec3(.26,.095,.075);
    if(vN.z<.2&&uNumP.w>0.){ vec2 u=vec2((vP.x-uNumP.x)/(uNumP.z*4.)+.5,.5-(y-uNumP.y)/uNumP.z); if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.) c=mix(c,m==0?vec3(.07,.08,.095):vec3(.85),smoothstep(.35,.65,texture(uNum,u).r)); } }
  else if(m==1||m==23){ c=vec3(.560,.605,.645)*(1.+(t-.5)*.07); vec2 q=abs(vN.z)>.5?vP.xy:vP.zy; if(abs(vN.y)<.6){ c*=1.-.10*raya(q.x,2.9,.08); float co=floor(q.x/.4); if(h1(vec2(co,vE))>.86) c=mix(c,vec3(.43,.33,.27),.30*h1(vec2(co,floor(y*1.7)))); } }
  else if(m==2){ c=vec3(.300,.345,.365)*(1.+(no(vP.xz*.35)-.5)*.16); c*=1.-.10*raya(vP.x,5.2,.09); brilla=.22; }
  else if(m==3||m==22) c=vec3(.205,.230,.255);
  else if(m==4){ float u=h1(vec2(vE,1.)); c=vec3(.10,.135,.165)+uRef*(.16+.20*u); brilla=.5; if(u<uLuces) em=vec3(1.,.70,.36)*(.55+.45*h1(vec2(vE,5.)))*mix(.55,1.,uNoche); }
  else if(m==5) c=vec3(.800,.815,.800); else if(m==6) c=vec3(.840,.850,.830); else if(m==7) c=vec3(.095,.100,.110);
  else if(m==8){ float u=h1(vec2(vE,7.)); c=vec3(.12,.145,.17)+uRef*.10; if(u<uLuces*.8) em=vec3(1.,.74,.42)*(.45+.4*h1(vec2(vE,2.)))*mix(.5,.95,uNoche); }
  else if(m==9) c=vec3(.86,.87,.86); else if(m==10) c=vec3(.66,.68,.67);
  else if(m==11){ c=t<.33?vec3(.40,.35,.26):t<.66?vec3(.29,.37,.43):vec3(.46,.27,.20); c*=1.-.22*raya(vP.x,.62,.24); } else if(m==12){ c=t<.5?vec3(.47,.31,.22):vec3(.34,.40,.34); c*=1.-.22*raya(vP.x,.62,.24); }
  else if(m==13) c=vec3(.74,.75,.72); else if(m==14) c=vec3(.21,.235,.26)*(1.-.45*raya(y,.42,.20)); else if(m==15) c=vec3(.225,.250,.275);
  else if(m==16) c=vec3(.780,.780,.745)*(1.+(t-.5)*.05); else if(m==18) c=vec3(.36,.40,.43); else if(m==20) c=vec3(.250,.285,.325); else c=vec3(.385,.385,.300)*(.92+.16*t);
  // LA LUZ
  float ao=mix(.30,1.,vA*vA*.35+vA*.65), up=n.y*.5+.5, so=1., nl=max(0.,dot(n,uL));
  if(uSol>.01&&nl>0.&&uEspejo<.5){ vec4 q=uSM*vec4(vS+aNormal(n)*0.,1.); vec3 s=q.xyz*.5+.5; s.z-=.0016+.0022*(1.-nl); float d=1./${NS}.; so=0.; for(int i=0;i<4;i++) so+=texture(uSh,vec3(s.xy+vec2(float(i&1)-.5,float(i>>1)-.5)*d*1.2,s.z)); so*=.25; }
  float cie=mix(.50,1.02,up)+.10*n.x*uLado, fre=max(0.,dot(n,normalize(vec3(-.45*sign(uLado+.001),.62,-.64))));
  float claro=mix(.30,.34,uSol)*fre*ao+nl*so*mix(.42,.95,uSol);
  float N=17.; vec3 l=uElS*floor(cie*ao*N+.5)/N*.98+uElL*floor(claro*N+.5)/N;
  l+=uElA*(1.-up)*ao*.55*exp(-max(0.,y)/7.); vec3 o=c*l;
  if(m==0||m==17){ float w=max(1.,px/.10), a=abs(no(vec2(vP.x*.75+uT*.8,y*2.6-uT*.9))-.5), b=abs(no(vec2(vP.x*.95-uT*.9,y*3.1+uT*.6)+7.)-.5), r=1.-smoothstep(.0,.10,min(a,b)); o+=(uRef*.22+uBrillo*uSol*.30)*mix(r,.22,min(1.,(w-1.)*.5))*exp(-max(0.,y-.6)/2.2)*.5; }   // la red de luz del agua
  if(brilla>0.){ vec3 v=normalize(vW+vec3(0.,-6.,60.)); vec3 h=reflect(v,n); o+=uElL*uSol*so*brilla*pow(max(0.,dot(h,uL)),18.)*1.5+uRef*brilla*.12*up*ao; }
  for(int i=0;i<uNf;i++){ vec3 d=uFuego[i].xyz-vP; float R=uFuego[i].w; if(R<0.){ R=-R; d.z*=.12; } float k=length(d)/R; float ti=1.-smoothstep(.25,.95,k+(no(vec2(vP.x*.8+vP.y*.6,vP.y*.8-vP.x*.6)*9./R+float(i)*7.)*.62+no(vP.xy*mat2(.5,.87,-.87,.5)*24./R+3.)*.38-.5)*.75); o*=1.-.72*ti; em*=1.-ti; float a=uArde[i]; if(a>0.) o+=c*vec3(1.,.50,.18)*a*(1.6/(1.+k*k*2.2))*(.45+.55*max(0.,dot(normalize(d+vec3(0,1.5,-1.5)),vN))); }
  if(mord<1.9){ float q=smoothstep(1.02,1.75,mord); o*=mix(.16,1.,q); o+=c*uElS*.55*(1.-smoothstep(1.,1.07,mord)); em*=q; }   // el filo de chapa rota y lo quemado
  if(tun<1.75){ float q=smoothstep(1.03,1.6,tun), atras=step(.15,vN.z)+step(.12,vP.z/uCasco.y)*step(abs(vN.y),.5); o*=mix(.13,1.,q)*(atras>.5?.5:1.); o+=c*uElS*.7*(1.-smoothstep(1.,1.05,tun)); o+=vec3(1.,.40,.08)*(1.-smoothstep(1.04,1.20,tun))*.55*smoothstep(.35,.75,no(vP.xy*1.3+vec2(uT*.7,-uT*1.9))); em*=q; }
  // LOS AGUJEROS: adentro oscuro, con las cubiertas y las cuadernas; el borde, chapa rota y doblada; alrededor, la pintura saltada
  if(vN.z<-.15) for(int i=0;i<uNh;i++){ vec2 d=vP.xy-uHueco[i].xy; float R=uHueco[i].z, K=uHueco[i].w, L=length(d); if(L>R*2.4) continue;
    if(K>2.5) continue; float s=float(i)*13., an=atan(d.y,d.x), pi=no(vec2(cos(an),sin(an))*2.6+s)*.55+abs(fract(an*(K>1.5?1.75:1.27)+s*.31)-.5)*.62, k=L/(R*(.62+.75*pi));
    if(k<1.){ vec3 a=vec3(.030,.034,.040); a+=vec3(.075,.080,.085)*max(step(abs(fract((vP.y+s)/(R*.62))-.5),.07),.7*step(abs(fract(vP.x/(R*.80)+.3)-.5),.05))*(1.-k*.4);
        // LO QUE HAY ADENTRO (25/12, el autor: "se ve hueco: escombros y relleno, con sombra y brillo"): plano, en el mismo pixel. Vigas caidas y la pila de chapa retorcida, con su canto iluminado
        { vec2 e=d/R; float vg=min(abs(fract((e.x*.8+e.y*1.1+s)*1.7)-.5),abs(fract((e.x*1.2-e.y*.7+s*.7)*1.3)-.5)+.03), vv=step(vg,.045)*step(.35,no(e*2.3+s)); a=mix(a,vec3(.12,.085,.065)+vec3(.10,.09,.08)*step(vg,.018),vv*.85);
          float pf=-.42+.55*no(vec2(e.x*2.6+s,s))+.22*no(vec2(e.x*7.+s,3.)), en=pf-e.y; if(en>0.){ float q=no(vec2(e.x*6.,e.y*7.)+s), q2=no(vec2(e.x*6.+.35,e.y*7.+.45)+s); vec3 ch=mix(vec3(.10,.105,.11),mix(vec3(.25,.15,.09),vec3(.23,.24,.25),step(.5,no(e*3.1+s+9.))),smoothstep(.3,.7,q));
            ch*=.45+1.1*clamp(q-q2+.25,0.,.8); ch+=vec3(.17,.155,.135)*(1.-smoothstep(0.,.09,en))*step(.45,q); ch*=mix(1.,.45,smoothstep(.1,.9,en)); a=ch; } }
        if(K>.5&&K<1.5) a=mix(uB2*.70,a,smoothstep(.44,.50,length((d-R*vec2(.10,.04))*vec2(.85,1.25))/R+(no(d*3.4/R+s)-.5)*.42));   // la que lo atraveso: se ve el cielo del otro lado
        if(K>1.5){ float ll=no(vec2(vP.x*2.2/R*2.,vP.y*2./R-uT*2.6)+s); a+=vec3(1.,.36,.07)*(.12+.80*ll*ll)*(1.-smoothstep(-.5,.7,d.y/R))*uHuecoT[i].x; }
        a*=mix(1.,.45,smoothstep(.75,1.,k)*step(0.,d.y)); o=a; em=vec3(0.); }
    else if(k<1.34){ float cr=no(vec2(an*4.6+s,s)); o=mix(o,c*uElS*(K>1.5?.34:1.)*(d.y<0.?1.30:.62)*(.62+.62*cr),.85); em=vec3(0.); }
    else { float q=1.-smoothstep(1.3,2.2,k+(no(vP.xy*7./R+s)-.5)*.9); o*=1.-(K>1.5?.60:.34)*q; } }
  o=mix(o,em,step(.01,em.r)*min(1.,.80+.2*uNoche)); o=mix(o,mix(vec3(.86,.85,.82),uB2,.16)*(.62+.38*smoothstep(.04,.42,dot(o,vec3(.33)))),uClaro); o=mix(o,uB2,uHaze);
  oC=vec4(min(o,vec3(1.)),1.); oX=uEspejo>.5?vec4(clamp(y/uAlto,0.,1.),0.,1.,0.):vec4(n.x*.5+.5,n.y*.5+.5,0.,step(.01,em.r)); }`.replace('+aNormal(n)*0.', '');
// LA GENTE EN CUBIERTA (24/12, el autor: "tiene que estar dentro del buque, no sea un sticker encima"): cada uno es un plano parado en la cubierta de la malla, con
// SU profundidad — las barandas, los botes y el borde lo tapan —, se mece con el buque y recibe el mismo sol, la misma sombra, los mismos fuegos y la misma bruma.
// aA: x, y, cuanto adentro, que es (0 marinero, 1 su sombra en el piso, 2 el agua de la manguera, 3 la manguera) · aB: ancho, alto, giro (o dx, dy, grueso) · aC: cuadro, espejo
const VGEN = `#version 300 es
layout(location=0) in vec4 aA; layout(location=1) in vec4 aB; layout(location=2) in vec4 aC; uniform mat3 uM; uniform vec4 uPos, uGiro, uReg, uMece; uniform float uEsc; uniform vec3 uCam; uniform vec2 uCasco;
out vec2 vU, vT; flat out int vQ; out vec3 vS; out vec3 vP; flat out float vF;
void main(){ vec2 k=vec2(gl_VertexID==1||gl_VertexID==2||gl_VertexID==4?1.:0.,gl_VertexID==2||gl_VertexID==4||gl_VertexID==5?1.:0.); vQ=int(aA.w+.5); vU=k; vF=aC.z; vec3 p=vec3(aA.xy,aA.z-uCasco.y*.5);
  vec2 g=vec2(k.x-.5,k.y); vT=vec2((aC.x+(aC.y>.5?1.-k.x:k.x))/14.,1.-k.y);
  if(vQ==0){ vec2 o=vec2(g.x*aB.x,(g.y-.225)*aB.y); float c=cos(aB.z), s=sin(aB.z); o.y-=aB.y*.27; o=vec2(o.x*c-o.y*s,o.x*s+o.y*c); o.y+=aB.y*.27; p.xy+=o; }
  else if(vQ==1){ p.x+=g.x*aB.x; p.z+=(k.y-.5)*aB.y; p.y+=.05; }
  else { vec2 d=normalize(aB.xy+vec2(1e-4)), n=vec2(-d.y,d.x); p.xy+=aB.xy*k.x+n*(k.y-.5)*aB.z; }
  vP=p; vS=vQ==0?vec3(aA.x,aA.y+1.2,p.z-.3):p; p.y+=p.x*uMece.x+p.z*uMece.y+uMece.z; p*=uEsc; vec3 q=vec3(p.x*uGiro.x-p.z*uGiro.y,p.y,p.x*uGiro.y+p.z*uGiro.x); float X=uPos.x+q.x, Y=uPos.y-q.y, Z=uPos.z+q.z;
  vec3 s=uM*vec3(uCam.x*Z+X*uCam.z,uCam.y*Z+Y*uCam.z,Z); vec2 f=(s.xy-uReg.xy*Z)/uReg.zw; gl_Position=vec4(f.x*2.-Z,Z-f.y*2.,(3001.*Z-6000.)/2999.,Z); }`;
const FGEN = `#version 300 es
precision highp float; precision highp int; in vec2 vU, vT; flat in int vQ; in vec3 vS, vP; flat in float vF; layout(location=0) out vec4 oC; layout(location=1) out vec4 oX; uniform sampler2D uHoja; uniform mediump sampler2DShadow uSh; uniform mat4 uSM;
uniform vec3 uL, uElS, uElL, uB2; uniform float uSol, uHaze, uClaro, uT; uniform vec4 uFuego[20]; uniform float uArde[20]; uniform int uNf;
float h1(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
void main(){ if(vQ==1){ float r=length(vU-.5)*2.; if(r>1.) discard; oC=vec4(vec3(mix(.42,1.,smoothstep(.35,1.,r))),1.); oX=vec4(1.); return; }
  vec3 c, n=vec3(0.,.25,-1.); if(vQ==0){ vec4 a=texture(uHoja,vT); if(a.a<.42) discard; c=a.rgb/a.a; n=normalize(vec3((vU.x-.5)*3.2,.35+(vU.y-.5)*.8,-.8)); }
  else if(vQ==2){ if(h1(floor(vec2(vP.x*7.-uT*60.,vU.y*4.)))<vF) discard; c=vec3(.80,.88,.92); } else c=vec3(.16,.14,.13);
  float so=1., nl=max(0.,dot(n,uL)*.8+.25); if(uSol>.01){ vec3 s=(uSM*vec4(vS,1.)).xyz*.5+.5; s.z-=.004; so=texture(uSh,s); }
  float N=17.; vec3 l=uElS*floor(mix(.50,1.02,n.y*.5+.5)*(vQ==0?mix(.62,1.,smoothstep(.2,.62,vU.y)):1.)*N+.5)/N+uElL*floor(nl*so*mix(.42,.95,uSol)*N+.5)/N, o=c*l;
  for(int i=0;i<uNf;i++){ float R=uFuego[i].w; if(R<0.) continue; float k=length(uFuego[i].xyz-vP)/R, a=uArde[i]; if(a>0.) o+=c*vec3(1.,.50,.18)*a*.9/(1.+k*k*2.2); }
  o=mix(o,mix(vec3(.86,.85,.82),uB2,.16)*(.62+.38*smoothstep(.04,.42,dot(o,vec3(.33)))),uClaro*.8); o=mix(o,uB2,uHaze); oC=vec4(min(o,vec3(1.)),1.); oX=vec4(n.x*.5+.5,n.y*.5+.5,0.,1.); }`;
const VSOM = `#version 300 es
layout(location=0) in vec3 aP; layout(location=2) in vec4 aM; uniform mat4 uSM, uPz[12]; void main(){ vec4 p=vec4(aP*.01,1.); int g=int(aM.w+.5); if(g>0&&g<17){ p=uPz[g-1]*p; p.w=1.; } gl_Position=int(aM.x+.5)==19||g>16?vec4(9.,9.,9.,1.):uSM*p; }`;
const VFIN = `#version 300 es
void main(){ vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*2.; gl_Position=vec4(p*2.-1.,0.,1.); }`;
// EL PIXEL FINO: junta las muestras de cada uno, marca los filos y pone el reflejo
const FFIN = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uC,uX,uZ; uniform ivec2 uTam; uniform int uN; uniform vec4 uOri; uniform vec3 uF, uHondo, uRef; uniform float uFi, uSolX, uSol, uT, uPx, uAguaY; out vec4 o;
float li(float z){ return 6000./(3001.-(z*2.-1.)*2999.); }
float h1(vec2 p){ p=fract(p*vec2(.1031,.1130)); p+=dot(p,p.yx+33.33); return fract((p.x+p.y)*p.x*7.13); }
float zc(ivec2 p){ p=clamp(p,ivec2(0),uTam*uN-1); return texelFetch(uX,p,0).z>.75?1e5:li(texelFetch(uZ,p,0).r); }
void main(){ ivec2 q=ivec2(gl_FragCoord.xy)-ivec2(0,int(uOri.z)), b=q*uN; vec3 s=vec3(0.); float n=0., d=1e5, e=0., esp=0.; vec2 nn=vec2(0.);
  for(int j=0;j<uN;j++) for(int i=0;i<uN;i++){ ivec2 p=b+ivec2(i,j); vec4 c=texelFetch(uC,p,0), x=texelFetch(uX,p,0); if(c.a<.5||x.z>.75) continue; s+=c.rgb; n+=1.; e+=x.w; nn+=x.xy; d=min(d,li(texelFetch(uZ,p,0).r)); if(x.z>.25) esp+=1.; }
  float t=float(uN*uN), cob=n/t; ivec2 m=b+uN/2;
  if(n>0.){ s/=n; nn/=n; float u=.45*uPx*8.+d*.012, arr=zc(m+ivec2(0,uN)), aba=zc(m-ivec2(0,uN)), iz=zc(m-ivec2(uN,0)), de=zc(m+ivec2(uN,0));
    if(esp<n*.5){ float X=uOri.x+float(q.x), k=exp(-pow((X-uSolX)/150.,2.))*uSol; vec3 filo=uF*(.07+.60*k)*uFi;
      float a=smoothstep(u,u*3.,arr-d); if(e<n*.5){ s+=filo*a*(arr>9e4?1.:.55); float w=max(smoothstep(u,u*3.,iz-d)*step(X,uSolX+400.),smoothstep(u,u*3.,de-d)); s+=filo*w*.30*(.25+k); }
      float o1=smoothstep(u,u*4.,d-aba), o2=max(smoothstep(u,u*4.,d-iz),smoothstep(u,u*4.,d-de)); s*=1.-.26*o1-.16*o2*(1.-o1); }
    o=vec4(s,1.)*min(1.,floor(cob*1.7*4.+.5)/4.); return; }
  // EL REFLEJO: la imagen dada vuelta, cortada en tiras que se corren con el agua
  float yy=uAguaY-float(q.y); if(yy<0.) discard; float f=float(q.y), am=1.+yy*.045, z=1./max(1.,yy); float fila=floor(f/(1.+yy*.02)); float dx=(sin(fila*.62+uT*2.3)+sin(fila*.29-uT*1.7))*am*.55; ivec2 p=ivec2((float(q.x)+dx)*float(uN),(f+sin(fila*1.3+uT*2.)*am*.2)*float(uN))+uN/2;
  if(p.x<0||p.y<0||p.x>=uTam.x*uN||p.y>=uTam.y*uN) discard; vec4 c=texelFetch(uC,p,0), x=texelFetch(uX,p,0); if(c.a<.5||x.z<.75) discard; float r=x.x/.55, tira=.5+.5*sin(fila*2.7+float(q.x)*.05+uT*1.4); float al=(1.-smoothstep(.0,.85,r))*(.62+.22*tira); if(h1(vec2(fila,floor(uT*6.)))<r*.6) al*=.45;
  al=floor(al*6.+.5)/6.; if(al<=0.) discard; o=vec4(mix(c.rgb*.86,uHondo,.24),1.)*al; }`;

function programa(v, f) {
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error('buques: ' + gl.getShaderInfoLog(x)); roto = true; } return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); gl.linkProgram(p);
  if (!roto && !gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('buques: ' + gl.getProgramInfoLog(p)); roto = true; }
  return { p, u: new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) }) };
}
function textura(int, w, h, filtro, compara) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, int, w, h);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filtro], [gl.TEXTURE_MAG_FILTER, filtro], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  if (compara) { gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); }
  return t;
}
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL;
  gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl) { roto = true; return; }
  cv.addEventListener('webglcontextlost', () => { roto = true; });   // sin placa, las hojas de siempre
  P = { buque: programa(VERT, FRAG), sombra: programa(VSOM, '#version 300 es\nvoid main(){}'), fin: programa(VFIN, FFIN), gente: programa(VGEN, FGEN) }; if (roto) return;
  vG = gl.createVertexArray(); bG = gl.createBuffer(); gl.bindVertexArray(vG); gl.bindBuffer(gl.ARRAY_BUFFER, bG); gl.bufferData(gl.ARRAY_BUFFER, GENTE_MAX * 48, gl.DYNAMIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); } gl.bindVertexArray(null);
  tC = textura(gl.RGBA8, FX, FY, gl.NEAREST); tX = textura(gl.RGBA8, FX, FY, gl.NEAREST); tZ = textura(gl.DEPTH_COMPONENT24, FX, FY, gl.NEAREST);
  fbo = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, tX, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tZ, 0);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) roto = true;
}
/** Trae la malla (una vez). Mientras no esta, el que llama dibuja la hoja de siempre. */
function malla(k) {
  let m = MALLAS.get(k); if (m !== undefined) return m && m.vao ? m : null;
  MALLAS.set(k, null);
  fetch(ARCHIVO[k]).then(r => new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()).then(b => { MALLAS.set(k, { b }); if (gl && !roto) { sube(k); drawBuqueNuevo(Object.keys(QUIEN).find(n => QUIEN[n][0] === k), BL.X, 1, 300, 240, 0, 0); } }).catch(e => { console.warn('buque sin malla: ' + k, e); });
  return null;
}
/** QUE PIEZA ES CADA TRIANGULO (data/piezas_buque.js): va en el byte libre del vertice, 0 = no se rompe. El corte queda dentado, por triangulos
 *  enteros. En los cables, 17+ = une la pieza con otra cosa: se corta cuando se suelta. */
function reparte(V, I, L, pz) {
  const D = new DataView(V.buffer, V.byteOffset), DL = new DataView(L.buffer), c = (d, i, o) => d.getInt16(i * 14 + o, true) / 100, nv = V.length / 14;
  const cual = (x, y, z, m) => { for (let i = pz.length - 1; i >= 0; i--) { const q = pz[i]; if (y > q.corte && y < q.tope + 9 && Math.abs(x - q.x) < q.ancho && Math.abs(z - q.z) < q.fondo && (q.mats ? q.mats.includes(m) : m !== 0 && m !== 17) && (!q.mats || y < q.tope)) return i + 1; } return 0; };
  const de = new Uint8Array(nv).fill(255), otro = new Map(), mas = [], ind = new Uint32Array(I.length);
  for (let t = 0; t < I.length; t += 3) {
    let x = 0, y = 0, z = 0; for (let j = 0; j < 3; j++) { const i = I[t + j]; x += c(D, i, 0) / 3; y += c(D, i, 2) / 3; z += c(D, i, 4) / 3; } const p = V[I[t] * 14 + 9] === 19 ? 0 : cual(x, y, z, V[I[t] * 14 + 9]);
    for (let j = 0; j < 3; j++) { const i = I[t + j]; if (de[i] === 255) de[i] = p; if (de[i] === p) { ind[t + j] = i; continue; } const k = i * 16 + p; let n = otro.get(k); if (n === undefined) { n = nv + mas.length; mas.push([i, p]); otro.set(k, n); } ind[t + j] = n; }
  }
  const dat = new Uint8Array(V.length + mas.length * 14); dat.set(V); for (let i = 0; i < nv; i++) dat[i * 14 + 12] = de[i] === 255 ? 0 : de[i];
  mas.forEach(([i, p], n) => { dat.set(V.subarray(i * 14, i * 14 + 14), (nv + n) * 14); dat[(nv + n) * 14 + 12] = p; });
  for (let i = 0; i < L.length / 14; i += 2) { const [a, b] = [i, i + 1].map(j => cual(c(DL, j, 0), c(DL, j, 2), c(DL, j, 4), 3)), g = a === b ? a : 16 + (a || b); L[i * 14 + 12] = L[i * 14 + 26] = g; }
  return [dat, new Uint8Array(ind.buffer), L];
}
function sube(k) {
  const m = MALLAS.get(k); if (!m || m.vao || !m.b) return; const d = new DataView(m.b), nv = d.getUint32(4, true), ni = d.getUint32(8, true), nl = d.getUint32(12, true), f = i => d.getFloat32(16 + i * 4, true);
  Object.assign(m, { E: f(0), B: f(1), alto: f(2), palo: [f(3), f(4), f(5)], tope: [f(6), f(7), 0], ni, nl });
  const I = new Uint32Array(m.b.slice(48 + nv * 14, 48 + nv * 14 + ni * 4)), v = (i, o) => d.getInt16(48 + i * 14 + o, true) / 100; m.techo = new Float32Array(TRAMOS);
  for (let q = 0; q < ni; q += 3) { const T = [I[q], I[q + 1], I[q + 2]]; if (![0, 1, 2, 16, 17].includes(d.getUint8(48 + T[0] * 14 + 9)) || Math.min(...T.map(i => v(i, 4))) > m.B * .12) continue; const X = T.map(i => (v(i, 0) / m.E + .5) * TRAMOS), y = Math.min(...T.map(i => v(i, 2))); for (let c = Math.max(0, Math.floor(Math.min(...X))); c <= Math.min(TRAMOS - 1, Math.floor(Math.max(...X))); c++) if (y > m.techo[c]) m.techo[c] = y; }
  const pone = (dat, ind) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, dat, gl.STATIC_DRAW);
    for (const [i, t, n, o] of [[0, gl.SHORT, false, 0], [1, gl.BYTE, true, 6], [2, gl.UNSIGNED_BYTE, false, 9]]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, i === 2 ? 4 : 3, t, n, 14, o); }
    if (ind) { gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, ind, gl.STATIC_DRAW); } return v; };
  const [dat, ind, lin] = reparte(new Uint8Array(m.b, 48, nv * 14), I, new Uint8Array(m.b.slice(48 + nv * 14 + ni * 4, 48 + nv * 14 + ni * 4 + nl * 14)), PIEZAS[k].piezas);
  m.vao = pone(dat, ind); m.vaoL = pone(lin); m.b = null; m.rk = '';
  m.som = textura(gl.DEPTH_COMPONENT24, NS, NS, gl.LINEAR, true); m.fs = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, m.fs); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, m.som, 0); m.L = [9, 9, 9]; m.SM = new Float32Array(16);
}
function numero(t) {
  let n = NUMS.get(t); if (n) return n; const c = document.createElement('canvas'); c.width = 256; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#fff'; x.font = 'bold 74px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 128, 37, 250);
  n = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, n); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  NUMS.set(t, n); return n;
}
/** LA SOMBRA PROPIA: el buque visto desde el sol. Solo se rehace si el sol se corrio. */
function sombra(m, L, rk) {
  if (rk === m.rk && m.L[0] * L[0] + m.L[1] * L[1] + m.L[2] * L[2] > .99985) return; m.L = L; m.rk = rk;
  const l1 = Math.hypot(L[0], L[2]) || 1, a = [L[2] / l1, 0, -L[0] / l1], b = [L[1] * a[2] - L[2] * a[1], L[2] * a[0] - L[0] * a[2], L[0] * a[1] - L[1] * a[0]], y = m.alto * .45, X = m.E * .53, R = m.E * .56;
  const q = (v, k) => Math.abs(v[0]) * X + Math.abs(v[1]) * m.alto * .56 + Math.abs(v[2]) * m.B * .8, ra = q(a), rb = q(b), c = [0, y, 0], dt = v => v[0] * c[0] + v[1] * c[1] + v[2] * c[2];
  m.SM.set([a[0] / ra, b[0] / rb, -L[0] / R, 0, a[1] / ra, b[1] / rb, -L[1] / R, 0, a[2] / ra, b[2] / rb, -L[2] / R, 0, -dt(a) / ra, -dt(b) / rb, dt(L) / R, 1]);
  gl.bindFramebuffer(gl.FRAMEBUFFER, m.fs); gl.viewport(0, 0, NS, NS); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(P.sombra.p); gl.uniformMatrix4fv(P.sombra.u.uSM, false, m.SM); gl.uniformMatrix4fv(P.sombra.u['uPz[0]'], false, PZM); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_INT, 0);
}
const hu = new Float32Array(32), hut = new Float32Array(32), PZM = new Float32Array(192), UNO = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0], fu = new Float32Array(80), ar = new Float32Array(20);
/** Cuanto va terciado a esa distancia; el lado sale del nombre. */
const terciado = (nombre, z) => TERCIA * sua(z, TERCIA_Z[0], TERCIA_Z[1]) * (nombre.length % 3 ? 1 : -1);
/** Las piezas rotas, en matrices (el ultimo numero dice si esta suelta). Devuelve la llave de la sombra: cambia mientras algo se mueve. */
function piezasEnGL(k, rotas, t) {
  const D = PIEZAS[k]; let ll = ''; for (let i = 0; i < 12; i++) PZM.set(UNO, i * 16); if (!rotas.length) return ll;
  D.piezas.forEach((q, i) => { const r = rotaDe(rotas, D, i); if (!r) return; const e = t - r.t, p = pose(r, D.piezas[r.i], e); ll += i + r.modo + (e < 3 ? Math.round(e * 20) : 'q');
    if (!p) { PZM.set([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -9000, 0, 1], i * 16); return; } const m = p.m, o = p.o, d = p.d, f = j => o[j] + d[j] - (m[j * 3] * o[0] + m[j * 3 + 1] * o[1] + m[j * 3 + 2] * o[2]);
    PZM.set([m[0], m[3], m[6], 0, m[1], m[4], m[7], 0, m[2], m[5], m[8], 0, f(0), f(1), f(2), 1], i * 16); });
  return ll;
}
/** La ropa de los marineros, una vez (render/marineros.js arma el lienzo: 14 cuadros en una fila). */
export function ponRopa(lienzo) { if (!gl || roto || tG) return; tG = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tG); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, lienzo); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); }
export const conRopa = () => !!tG;
/** ¿Se dibuja con la malla? (y si todavia no llego, la pide) */
export function buqueConMalla(nombre) {
  if (!upgrade('elementos') || roto || typeof DecompressionStream === 'undefined') return false; if (!gl) { arma(); if (roto) return false; }
  const k = mallaDe(nombre, SHIP_CLASS[nombre]), m = MALLAS.get(k); if (m && m.b) sube(k); return !!malla(k);
}
/** AL ARMAR LA MISION: la placa, la malla y un dibujo invisible, asi el tiron de la primera vez (medido: 280 ms) cae en la carga y no cuando el buque asoma. */
let alCargar = null; export const enLaCarga = f => { alCargar = f; };   // (render/marineros.js: la ropa, tambien ahi)
export function precalentaBuques(...nombres) { for (const n of nombres) if (n && SHIP_CLASS[n]) { buqueConMalla(n); if (gl && !roto && alCargar) alCargar(); } }
/** Un punto del costado que se ve, en pantalla: `x` y `y` del mundo, con el buque a `z` (la de verdad) dibujado a `zd`. */
export function puntoDelBuque(nombre, x, y, z, zd, cx = BL.X) { const g = terciado(nombre, z), d = x - cx; return proj(cx + d * Math.cos(g), y, zd + d * Math.sin(g)); }
/** El alto de lo macizo en esa columna (del mundo, sobre el agua): donde se apoyan las llamas y la gente. -1 si ahi no hay buque. */
export function altoDelBuque(nombre, x, cx = BL.X) { const m = malla(mallaDe(nombre, SHIP_CLASS[nombre])), c = Math.floor(((x - cx) / BL.LEN + .5) * TRAMOS); return !m || c < 0 || c >= TRAMOS ? -1 : m.techo[c] * BL.LEN / m.E; }
/** El palo de la bandera y el tope del palo mayor, en pantalla, o null. */
export function palosDelBuque(nombre, base, z, zd, cx = BL.X) {
  const m = malla(mallaDe(nombre, SHIP_CLASS[nombre])); if (!m) return null; const e = BL.LEN / m.E, g = terciado(nombre, z), c = Math.cos(g), s = Math.sin(g), f = p => { const a = p[0] * e, b = (p[2] + m.B / 2) * e; return proj(cx + a * c - b * s, base + p[1] * e, zd + a * s + b * c); };
  return { palo: f(m.palo), tope: f(m.tope), alto: 2.7 * e };
}
/** EL BUQUE. `x`, `base`: donde flota · `z`: su distancia de verdad, `zd`: a la que se dibuja · `alfa`, `bruma`: el aparecer de lejos · `marcas`: [{x, y, t}] los impactos · `rotos`: [{x, y}] lo que quedo fuera de servicio · `balas`: los balazos (core/blanco.js). */
export function drawBuqueNuevo(nombre, x, base, z, zd, alfa, bruma, marcas = [], rotos = [], balas = [], huecos = [], rotas = [], cuerpos = null) {
  const k = mallaDe(nombre, SHIP_CLASS[nombre]), num = QUIEN[nombre] ? QUIEN[nombre][1] : '', m = malla(k); if (!m) return;
  const s = proj(x, base, zd), zz = F / s.k, e = BL.LEN / m.E, g = terciado(nombre, z), co = Math.cos(g), se = Math.sin(g), bx = (s.x - W / 2) / s.k, by = (s.y - HOR) / s.k, zc = zz + m.B / 2 * e, C = clima(), M = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height, t = run.t;
  const mece = [Math.sin(t * .55) * .0042, Math.sin(t * .71 + 1) * .010, Math.sin(t * .62 + 2) * .16];
  // el recuadro de pantalla que ocupa, en pixeles finos enteros
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; const pone = (px, py, pz) => { const a = px * e, b = pz * e, Z = Math.max(2, zc + a * se + b * co), X = W / 2 + (bx + a * co - b * se) * F / Z, Y = HOR + (by - py * e) * F / Z, u = (M.a * X + M.c * Y + M.e) / cw * AN, v = (M.b * X + M.d * Y + M.f) / ch * AL; x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v); };
  for (const a of [-m.E * .56, m.E * .56]) for (const c of [-m.B * .75, m.B * .75]) { pone(a, m.alto + 11, c); pone(a, -m.alto * .8, c); } for (const c of [-m.B, m.B]) { pone(m.E * .92, 0, c); pone(-m.E * .5, -1, c * 1.4); }
  x0 = lim(Math.floor(x0) - 2, 0, AN); x1 = lim(Math.ceil(x1) + 2, 0, AN); y0 = lim(Math.floor(y0) - 2, 0, AL); y1 = lim(Math.ceil(y1) + 2, 0, AL); const w = x1 - x0, h = y1 - y0; if (w < 2 || h < 2) return;
  const n = Math.max(1, Math.min(4, Math.floor(FX / w), Math.floor(FY / h)));
  // el sol, en los ejes del buque
  const sx = (solAhora.x - W / 2) / F, sy = Math.max(.16, (HOR - solAhora.y) / F), sl = Math.hypot(sx, sy, 1), sol = solAhora.f * (C.astro ? 1 : 0), S = sol > .02 ? [sx / sl, sy / sl, 1 / sl] : [-.2, .93, -.3], Lb = [S[0] * co + S[2] * se, S[1], -S[0] * se + S[2] * co]; const rk = piezasEnGL(k, rotas, t); if (sol > .02) sombra(m, Lb, rk);
  const U = P.buque.u; gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.viewport(0, 0, w * n, h * n); gl.enable(gl.SCISSOR_TEST); gl.scissor(0, 0, w * n, h * n); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 0, 0]); gl.clearBufferfv(gl.DEPTH, 0, [1]); gl.useProgram(P.buque.p);
  gl.uniformMatrix3fv(U.uM, false, [M.a / cw, M.b / ch, 0, M.c / cw, M.d / ch, 0, M.e / cw, M.f / ch, 1]); gl.uniform4f(U.uReg, x0 / AN, y0 / AL, w / AN, h / AL); gl.uniform4f(U.uPos, bx, by, zc, 0); gl.uniform4f(U.uGiro, co, se, 0, 0); gl.uniform4f(U.uMece, ...mece, 0); gl.uniform1f(U.uEsc, e); gl.uniform3f(U.uCam, W / 2, HOR, F);
  gl.uniform3f(U.uL, ...S); gl.uniform1f(U.uSol, sol); gl.uniform1f(U.uLado, lim((solAhora.x - s.x) / 160, -1, 1) || .3); gl.uniform1f(U.uT, t % 900); gl.uniformMatrix4fv(U['uPz[0]'], false, PZM);
  gl.uniform3fv(U.uElS, C.elS); gl.uniform3fv(U.uElL, C.elL); gl.uniform3fv(U.uElA, C.elA); gl.uniform3fv(U.uEsp, C.esp); gl.uniform3fv(U.uB2, C.b2); gl.uniform3fv(U.uBrillo, C.brillo); gl.uniform3f(U.uRef, C.ref[3], C.ref[4], C.ref[5]);
  const noche = C.nombre === 'night' || C.nombre === 'moon' ? 1 : 0; gl.uniform1f(U.uNoche, noche); gl.uniform1f(U.uLuces, noche ? .5 : C.nombre === 'storm' ? .34 : C.nombre === 'dusk' || C.nombre === 'dawn' ? .22 : .0);
  gl.uniform1f(U.uHaze, Math.min(.85, bruma)); gl.uniform1f(U.uClaro, .82 * sua(z, 90, 560));   // (de lejos, claro contra el mar y los cerros: si no, al atardecer no se lo veia venir)
  gl.uniform1f(U.uViejo, nombre === 'CASCO DE PRÁCTICA' ? 1 : 0); gl.uniform1f(U.uAlto, m.alto); gl.uniform2f(U.uCasco, m.E, m.B); gl.uniformMatrix4fv(U.uSM, false, m.SM);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, m.som); gl.uniform1i(U.uSh, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, numero(num || ' ')); gl.uniform1i(U.uNum, 1); const nu = NUMERO[k]; gl.uniform4f(U.uNumP, (nu[0] - .5) * m.E, nu[1], nu[2], num ? 1 : 0);
  let q = 0; for (const f of marcas) if (q < 8) { fu.set([(f.x - x) / e, (f.y - base) / e, -m.B * .36, m.E * (f.exo ? .095 + .06 * lim((t - f.t) / 8, 0, 1) : .095)], q * 4); ar[q++] = Math.min(1.25, (t - f.t) * 1.2) * (.8 + .2 * Math.sin(t * 17 + q * 3) + .12 * Math.sin(t * 31 + q)); } for (const f of rotos) if (q < 8) { fu.set([(f.x - x) / e, (f.y - base) / e, -m.B * .3, m.E * .035], q * 4); ar[q++] = 0; }
  // (los balazos: el tizne alrededor de los agujeros, pegado a la chapa —radio negativo—; los doce mas castigados)
  for (const f of balas.length > 12 ? [...balas].sort((a, b) => b.d - a.d).slice(0, 12) : balas) { fu.set([(f.x - x) / e, (f.y - base) / e, -m.B * .5, -(1.3 + 3 * f.d) / e], q * 4); ar[q++] = Math.max(0, f.d - .4) * (.8 + .3 * Math.sin(t * 19 + q)); }
  huecos.forEach((f, i) => { const ed = t - f.t; hu.set([(f.x - x) / e, (f.y - base) / e, f.r / e * (.35 + .65 * lim(ed / .12, 0, 1)), f.k], i * 4);
    // el bocado en lo que hay arriba del casco: si el golpe fue alto; en el portaaviones, en la isla o en la pista
    const D = PIEZAS[k], yy = (f.y - base) / e, isla = D.isla && yy > D.cub + 1.5; hut.set([lim(ed * 3, 0, 1) * (.8 + .2 * Math.sin(t * 15 + i * 2)), isla ? D.isla - 4.5 : -m.B * .40, f.k === 2 && yy > D.cub * .62 ? Math.min(6.4, f.r / e * .80) * lim(ed / .1, 0, 1) : 0, 0], i * 4); });
  gl.uniform1i(U.uNh, huecos.length); if (huecos.length) { gl.uniform4fv(U['uHueco[0]'], hu); gl.uniform4fv(U['uHuecoT[0]'], hut); }
  gl.uniform1i(U.uNf, q); if (q) { gl.uniform4fv(U['uFuego[0]'], fu); gl.uniform1fv(U['uArde[0]'], ar); }
  const pinta = () => { gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_INT, 0); if (e * s.k * 2 > .55) { gl.bindVertexArray(m.vaoL); gl.drawArrays(gl.LINES, 0, m.nl); } };
  gl.uniform1f(U.uEspejo, 1); gl.bindVertexArray(m.vao); gl.drawElements(gl.TRIANGLES, m.ni, gl.UNSIGNED_INT, 0); gl.uniform1f(U.uEspejo, 0); pinta();
  if (cuerpos && cuerpos.n && tG) {   // primero las sombras (oscurecen lo que hay), despues la gente
    const G = P.gente.u, n0 = Math.min(cuerpos.sombras, GENTE_MAX), n1 = Math.min(cuerpos.n, GENTE_MAX); gl.useProgram(P.gente.p); gl.bindVertexArray(vG); gl.bindBuffer(gl.ARRAY_BUFFER, bG); gl.bufferSubData(gl.ARRAY_BUFFER, 0, cuerpos.dat.subarray(0, n1 * 12));
    gl.uniformMatrix3fv(G.uM, false, [M.a / cw, M.b / ch, 0, M.c / cw, M.d / ch, 0, M.e / cw, M.f / ch, 1]); gl.uniform4f(G.uReg, x0 / AN, y0 / AL, w / AN, h / AL); gl.uniform4f(G.uPos, bx, by, zc, 0); gl.uniform4f(G.uGiro, co, se, 0, 0); gl.uniform4f(G.uMece, ...mece, 0); gl.uniform1f(G.uEsc, e); gl.uniform3f(G.uCam, W / 2, HOR, F); gl.uniform2f(G.uCasco, m.E, m.B);
    gl.uniform3f(G.uL, ...S); gl.uniform1f(G.uSol, sol); gl.uniform3fv(G.uElS, C.elS); gl.uniform3fv(G.uElL, C.elL); gl.uniform3fv(G.uB2, C.b2); gl.uniform1f(G.uHaze, Math.min(.85, bruma)); gl.uniform1f(G.uClaro, .82 * sua(z, 90, 560)); gl.uniform1f(G.uT, t % 900); gl.uniformMatrix4fv(G.uSM, false, m.SM); gl.uniform1i(G.uSh, 0); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, tG); gl.uniform1i(G.uHoja, 2);
    gl.uniform1i(G.uNf, q); if (q) { gl.uniform4fv(G['uFuego[0]'], fu); gl.uniform1fv(G['uArde[0]'], ar); }
    if (n0) { gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); gl.depthMask(false); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n0); gl.depthMask(true); gl.disable(gl.BLEND); }
    if (n1 > n0) { for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16 + n0 * 48); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n1 - n0); for (let i = 0; i < 3; i++) gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); }
  }
  gl.disable(gl.SCISSOR_TEST);
  // al pixel fino
  const V = P.fin.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, AL - h, w, h); gl.disable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(P.fin.p); gl.bindVertexArray(null);
  [tC, tX, tZ].forEach((a, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, a); gl.uniform1i(V[['uC', 'uX', 'uZ'][i]], i); }); gl.uniform2i(V.uTam, w, h); gl.uniform1i(V.uN, n); gl.uniform4f(V.uOri, x0, y0, AL - h, 0);
  gl.uniform3f(V.uF, C.elF[0], C.elF[1], C.elF[2]); gl.uniform3fv(V.uHondo, C.hondo); gl.uniform3f(V.uRef, C.ref[3], C.ref[4], C.ref[5]); gl.uniform1f(V.uSolX, (M.a * solAhora.x + M.c * solAhora.y + M.e) / cw * AN); gl.uniform1f(V.uSol, C.astro ? solAhora.f : 0); gl.uniform1f(V.uT, t % 900); gl.uniform1f(V.uPx, e); gl.uniform1f(V.uFi, .16 + .84 * sua(s.k * e * 2, .9, 4.5)); gl.uniform1f(V.uAguaY, h - ((M.b * s.x + M.d * s.y + M.f) / ch * AL - y0) + 3);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alfa; ctx.globalCompositeOperation = 'source-over'; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, w, h, x0 * cw / AN, y0 * ch / AL, w * cw / AN, h * ch / AL); ctx.restore();
}

// LA OLA GIGANTE (rehecha el 25/12, UPGRADE, pieza `mar`; el autor: "parece una montaña con hielo, es completamente plana. Cuando me levanto muy para
// arriba es como si se achicara… da la sensacion de que se reduce el carton"). Hasta hoy era una pared pintada a una sola distancia, con la altura
// inflada en pantalla. SOLO DIBUJO: donde esta, cuanto mide la que choca y cuando se la descubre lo dice systems/collision.js.
//
// UNA SUPERFICIE, NO UN CARTEL. Una malla de verdad: el pie, la cara hueca que se va poniendo a pique, el labio que se vuelca, el filo y el lomo que cae
// atras. Va con la MISMA camara del mar (render/mar_nuevo.js: proyeccion, giro y zigzag) y en metros, sin ningun truco de altura: al subir se ve el filo
// desde arriba, despues el lomo y el mar de atras, cada parte a su distancia. El filo mide `o.h`, la altura contra la que se choca; ondula a lo largo
// (alto y posicion), y donde va a pasar el avion es exacta.
// LA LUZ sale de la normal, con las cuentas del mar: el cielo reflejado, el agua fina del filo que deja pasar la luz, la espuma en los tonos de las olas
// comunes y la luminancia en los mismos escalones. EL AGUA TREPA por la cara, pasa el filo y baja por el lomo; donde el labio rompe, cae en cascada y
// hierve abajo. EL ROCIO son gotas en el mundo, no una franja: se quedan atras del filo como lo demas.
// NO HAY LINEA DE CORTE: el pie y la cola del lomo terminan a la altura del mar y ahi se deshacen sobre el agua ya pintada.
import { ctx, W, HOR, F } from './ctx.js';
import { cam, plane } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { VS_PLACA, FS_GRANO, TN } from './tormenta_nueva.js';

const AN = 960, AL = 540, COLS = 220, GOTAS = 2600;
// CURVA/ONDULA: cuanto se corre el filo (m) y cuanto cambia su alto (fraccion) a lo largo · CERCA: de donde a donde (m) deja de ondular para ser
// exacta · SUBE: m/s del agua por la cara · ROCIO: cuanto · ms/t: lo que costo y cuando se pinto
export const GIG = { CURVA: 15, ONDULA: 0.13, CERCA: [8, 95], SUBE: 9, ROCIO: 1, ms: 0, t: -1 };
/** ¿Se pinto en este cuadro? (render/noche.js: la franja oscura del horizonte no se le pinta encima) */
export const gigPintada = () => performance.now() - GIG.t < 60;

// EL PERFIL, en metros para una ola de 27 con `wz` 22 (dz: + es lejos). Dos juegos, el labio entero y el labio volcado: cada tramo de la ola esta entre
// los dos. Tramos: la cara, la panza del labio, el labio y el lomo; todos pasan por el filo (0, 27)
const bez = (P, u) => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, c = 3 * v * u * u, d = u * u * u; return [a * P[0] + b * P[2] + c * P[4] + d * P[6], a * P[1] + b * P[3] + c * P[5] + d * P[7]]; };
const TRAMOS = [   // [filas, entero, volcado, w desde, w hasta]
  [44, [-64, 0, -22, 0, -8, 9, -3.4, 23.4], [-64, 0, -17, 0, 2, 5, 1.2, 21.5], 0, 1],
  [9, [-3.4, 23.4, -3.1, 24.2, -2.8, 24.7, -2.4, 25.1], [1.2, 21.5, .4, 25, -5, 25.2, -8.6, 19.6], 1, 1.3],
  [14, [-2.4, 25.1, -1.8, 26, -1, 27, 0, 27], [-8.6, 19.6, -9.6, 22.6, -6, 27, 0, 27], 1.3, 1.6],
  [46, [0, 27, 13, 27, 26, 9, 112, 0], [0, 27, 13, 27, 26, 9, 112, 0], 1.6, 3],
];
const FILAS = TRAMOS.reduce((n, t) => n + t[0], 1);
function perfil() {
  const f = []; let s = 0, ant = null;
  TRAMOS.forEach(([n, A, B, w0, w1], j) => { for (let i = j ? 1 : 0; i <= n; i++) { const u = i / n, a = bez(A, u), b = bez(B, u); if (ant) s += Math.hypot((a[0] + b[0]) / 2 - ant[0], (a[1] + b[1]) / 2 - ant[1]); ant = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; f.push([...a, ...b, w0 + (w1 - w0) * u, s]); } });
  return f;
}

// lo que ondula a lo largo: la misma cuenta aca (el filo que tapa lo de atras) y en la placa
const cerca = (x, z) => { const [a, b] = GIG.CERCA, u = Math.max(0, Math.min(1, (Math.hypot(Math.max(0, z), x - plane.x) - a) / (b - a))); return u * u * (3 - 2 * u); };
// LA QUE YA PASASTE: el choque la da por terminada con el filo en la camara, pero al lomo le faltan cien metros. Queda clavada en el mundo hasta que
// pase entera (solo dibujo). Si la distancia salta (otra mision), se olvida
const COLA = 118; let sigue = null;
/** Las gigantes a dibujar: las vivas y, con `z` negativa y `cola`, la que se esta yendo. */
export function gigantesADibujar(obstacles) {
  const vivas = obstacles.filter(o => o.type === 'ola' && o.kind === 'gigante'), v = vivas.reduce((a, o) => (!a || o.z < a.z ? o : a), null);
  if (sigue && !vivas.includes(sigue.o)) { const z = sigue.wz - run.dist; if (sigue.z > 12 || z > sigue.z + 1 || z < sigue.z - 30 || z < -COLA * sigue.o.wz / 22) sigue = null; else { sigue.z = z; vivas.push({ ...sigue.o, z, cola: true }); } }
  else if (v) sigue = { o: v, z: v.z, wz: run.dist + v.z };
  return vivas;
}
/** EL FILO en `x`: su altura (m) y cuanto se corre para atras (m). */
export function filoGigante(o, x) {
  const c = cerca(x, o.z), p = o.ph, t = run.t;
  return { y: o.h * (1 + c * GIG.ONDULA * (0.62 * Math.sin(x * 0.0121 + p * 1.7 + t * 0.05) + 0.38 * Math.sin(x * 0.031 + p * 3 + t * 0.11))), dz: c * GIG.CURVA * (0.6 * Math.sin(x * 0.0093 + p) + 0.4 * Math.sin(x * 0.0237 + p * 2.1)) };
}
const COMUN = `precision highp float; precision highp int; uniform sampler2D uTex; uniform mat3 uM; uniform vec3 uCam; uniform vec4 uOla,uOnd; uniform float uT;   // uCam: x, y, x del avion · uOla: z, alto, ancho (1 = wz 22), fase · uOnd: curva, ondula, cerca de/a
float cerca(float x){ return smoothstep(uOnd.z,uOnd.w,length(vec2(max(uOla.x,0.),x-uCam.z))); }
float alto(float x){ float p=uOla.w; return uOla.y*(1.+cerca(x)*uOnd.y*(.62*sin(x*.0121+p*1.7+uT*.05)+.38*sin(x*.031+p*3.+uT*.11))); }
float corre(float x){ float p=uOla.w; return cerca(x)*uOnd.x*(.6*sin(x*.0093+p)+.4*sin(x*.0237+p*2.1)); }
float rompe(float x){ float a=textureLod(uTex,vec2(x/760.+uT*.004+uOla.w,.31),2.).g*.62+textureLod(uTex,vec2(x/250.-uT*.008,.77),2.).g*.38; return smoothstep(.47,.61,a); }   // los tramos que se vuelcan, corriendose despacio
vec4 pro(vec3 p){ vec3 s=uM*vec3(${(W / 2).toFixed(1)}*p.z+p.x*${F.toFixed(1)}, ${HOR.toFixed(1)}*p.z+(uCam.y-p.y)*${F.toFixed(1)}, p.z); return vec4(s.x*2.-p.z, p.z-s.y*2., p.z-1.2, p.z); }`;   // homogenea: dividir por z es proj() (p.x ya relativa a la camara y al zigzag)

const VS = `#version 300 es
layout(location=0) in vec3 a; layout(location=1) in vec4 b; layout(location=2) in vec4 c; ${COMUN}
uniform float uBe[${FILAS}]; out vec3 vP; out vec3 vN; out vec2 vS; out vec4 vW; out float vX;   // a: columna, w, s · b: los dos perfiles · c: sus tangentes
vec3 pun(float x){ float k=rompe(x), h=alto(x); vec2 p=mix(b.xy,b.zw,k*(.62+.76*textureLod(uTex,vec2(x/105.,.6+uT*.012),1.).g)); float f=p.y/27.;   // (cada lengua del labio cae distinto)
  float ch=(textureLod(uTex,vec2(x/88.,a.z/70.-uT*.05),1.).g-.5)*mix(1.,2.4,smoothstep(1.6,2.,a.y))*(1.-smoothstep(2.5,3.,a.y))*smoothstep(.25,.7,a.y)*smoothstep(0.,.12,abs(a.y-1.6));   // bultos: ni la cara ni el lomo son lisos
  ch+=(textureLod(uTex,vec2(x/64.+uT*.03,.1+uT*.02),1.).g-.40)*3.2*(.45+.55*k)*exp(-pow((a.y-1.56)/.10,2.));   // la corona de espuma del filo: a borbotones
  return vec3(x, 1.+(h-1.)*f+ch*uOla.y/27., p.x*uOla.z+corre(x)); }
void main(){ int i=int(gl_VertexID)/${COLS + 1}; float be=uBe[i], z0=uOla.x+mix(b.x,b.z,.5)*uOla.z, an=330.*(max(z0,0.)+16.)/${F.toFixed(1)}; float x=uCam.x-be+a.x*an;
  vec3 p=pun(x), q=pun(x+1.5), r=pun(x-1.5); vec2 t=normalize(mix(c.xy,c.zw,rompe(x))*vec2(uOla.z,uOla.y/27.)); vec3 tx=normalize(q-r), ts=vec3(0.,t.y,t.x);
  vN=cross(ts,tx); vS=t; vW=vec4(a.y,a.z,rompe(x),(p.y-1.)/max(1.,alto(x)-1.)); vX=x; vP=vec3(x-uCam.x+be,p.y-uCam.y,uOla.x+p.z); gl_Position=pro(vec3(vP.x,p.y,vP.z)); }`;

const CIELO = `uniform vec3 uRef[4],uHondo,uCuerpo,uBrillo,uEsp,uTope; vec3 cielo(float e){ e=clamp(e,0.,1.); return e<.08?mix(uRef[0],uRef[1],e/.08):e<.30?mix(uRef[1],uRef[2],(e-.08)/.22):mix(uRef[2],uRef[3],clamp((e-.30)/.40,0.,1.)); }
vec3 espuma(float k){ return (k>.62?vec3(.93,.90,.84):k>.34?vec3(.70,.66,.61):vec3(.43,.42,.42))*uEsp; }
vec3 tonos(vec3 c){ float l=max(dot(c,vec3(.30,.55,.15)),.001), q=floor(sqrt(l)*14.+.5)/14.; return min(c*q*q/l,uTope); }`;   // (los tonos de las olas y los escalones: los del mar)
const FS = `#version 300 es
${COMUN} ${CIELO} in vec3 vP; in vec3 vN; in vec2 vS; in vec4 vW; in float vX; out vec4 o; uniform vec4 uS; uniform float uRev,uFg,uVel;   // uS: de donde viene la luz, y cuanto sol
float g(vec2 q){ return texture(uTex,q).g; }
vec2 pend(vec2 q){ const float e=.006; float a=g(q); return vec2(g(q+vec2(e,0.))-a,g(q+vec2(0.,e))-a)/e; }
float hilo(vec2 q){ return 1.-abs(g(q)*2.-1.)*1.; }
void main(){ float w=vW.x, s=vW.y, ro=vW.z, f=clamp(vW.w,0.,1.1), z=vP.z, px=z/270., t=uT, x=vX;
  float lomo=smoothstep(1.52,1.72,w), cara=1.-lomo, up=s-t*uVel;
  // EL RIZADO: la pendiente de tres tamaños, estirada en el sentido en que corre el agua; lo que no entra en el pixel se apaga solo
  vec2 st=mix(vec2(1.,.36),vec2(.62,1.),lomo); vec2 q=vec2(x,up)*st; float torc=(g(vec2(x/260.,s/190.))-.5)*16.*f; q.x+=torc;
  vec2 gr=pend(q/118.)*.050+pend(q/33.+.3)*.046+pend(q/10.+.6)*.034*(1.-smoothstep(.10,.5,px))+pend(q/3.1+.2)*.030*(1.-smoothstep(.03,.12,px)); gr*=st;
  vec3 N0=normalize(vN), Ts=vec3(0.,vS.y,vS.x), N=normalize(N0-vec3(gr.x,0.,0.)-Ts*gr.y), V=normalize(vP);
  if(dot(N,V)>0.) N=normalize(N-V*dot(N,V)*1.05);
  float ndv=max(dot(N,-V),.02); vec3 R=reflect(V,N); float fr=min(.03+.97*pow(1.-ndv,5.),.60);
  // EL AGUA: honda y oscura en la cara, mas fina y verde hacia el filo, donde la luz de atras la atraviesa
  float fino=smoothstep(.55,1.,f)*(1.-smoothstep(1.62,1.95,w)), panza=smoothstep(.93,1.03,w)*(1.-smoothstep(1.18,1.32,w))*ro;
  vec3 c=mix(uHondo*.62,uCuerpo,mix(.10+.55*f,.62,lomo)); float luz=dot(N,uS.xyz);
  c*=1.+.75*clamp(luz,-.75,.8);
  c+=uCuerpo*vec3(.45,1.15,1.0)*fino*fino*(.55+1.6*max(0.,.35-gr.y*1.6))*cara*(1.-.6*panza);
  c=mix(c,cielo(max(R.y,.0)+.03)*mix(.80,1.,lomo),fr*mix(.70,.92,lomo));
  vec3 Hh=normalize(uS.xyz-V); c+=uBrillo*uS.w*pow(max(dot(N,Hh),0.),90.)*.9;
  c*=1.-.62*ro*smoothstep(.58,.84,w)*(1.-smoothstep(1.14,1.30,w));   // la sombra del labio que cuelga
  c*=1.-.34*lomo*smoothstep(1.66,1.95,w)*(1.-smoothstep(2.25,2.8,w));      // …y el lomo, que mira para el otro lado
  c+=uFg*(vec3(.16,.30,.33)*fino*cara*(.5+gr.x)+uCuerpo*.35*max(0.,luz+.3));
  // LA ESPUMA. En la cara, la red de la ola anterior: hilos finos estirados que trepan, a manchones
  float fin=1.-smoothstep(.18,.9,px); vec2 e=vec2(x+torc*.6,up*.30)+(vec2(g(vec2(x,up*.6)/61.),g(vec2(x,up*.6)/61.+.5))-.5)*13.;
  float red=smoothstep(.88,.99,hilo(e/47.))*.62+smoothstep(.86,.985,hilo(e/19.+.37))*.50*fin; red*=smoothstep(.45,.62,g(vec2(x/310.+.2,up/420.)))*smoothstep(.04,.30,f)*(.45+.55*f)*cara*(1.-smoothstep(1.,1.2,w));
  // LOS BORBOTONES: bultos con su lado claro y su sombra. En la cascada caen; en el lomo quedan atras
  vec2 bq=vec2(x*1.15,mix(s*.62+t*13.,s*.8,lomo)); float b1=texture(uTex,bq/52.).r, b2=texture(uTex,bq/17.+.4).r; float bu=b1*.65+b2*.35*fin+.17*(1.-fin);
  float cl=.5+(b1-texture(uTex,bq/52.+vec2(-.011,.018)).r)*2.1+(b2-texture(uTex,bq/17.+.4+vec2(-.013,.02)).r)*1.0*fin;
  // EL LABIO, siempre; y donde rompe, la cascada: lenguas de distinto largo con agua entre medio, y abajo lo que hierve
  float fl=g(vec2(x/38.,s/150.+t*.05))*.6+g(vec2(x/12.,s/46.+t*.17))*.4; float cae=ro*(.26+1.15*max(0.,g(vec2(x/92.,.5+t*.012))-.24));
  float hueco=ro*smoothstep(.60,.80,w)*(1.-smoothstep(1.08,1.26,w)), cort=g(vec2(x/27.+.2,s/170.+t*.09))*.55+g(vec2(x/8.5,s/60.+t*.24))*.45;   // debajo del labio, el hueco: solo hilos que caen
  float casc=cara*smoothstep(.02,.4,ro)*smoothstep(1.02-cae,1.10-cae*.30,w-(.5-fl)*.95*cae)*mix(1.,smoothstep(.47,.60,cort),hueco*.92); float labio=smoothstep(1.36-.12*ro,1.50,w+(fl-.5)*.34)*(1.-smoothstep(1.60,1.68+.16*ro,w+(fl-.5)*.42)); labio*=mix(1.,.55+.45*smoothstep(.40,.56,cort),smoothstep(1.28,1.34,w));
  float hierve=ro*cara*exp(-pow((s-24.-10.*(fl-.5))/7.,2.));
  // EN EL LOMO queda lo que el filo fue soltando: vetas peinadas por el viento que se abren y se apagan
  float dl=(w-1.6)/1.4, vet=1.-abs(g(vec2(x/31.+g(vec2(x/90.,s/90.))*.5,s/150.-t*.03))*2.-1.), vet2=1.-abs(g(vec2(x/12.+.3,s/66.-t*.05))*2.-1.); float atras=lomo*(1.-smoothstep(.20,.86,dl))*(smoothstep(.78,.95,vet)*.85+smoothstep(.82,.97,vet2)*.55*fin+.10*(1.-smoothstep(0.,.25,dl)))*(.60+.6*ro);
  float m=max(max(casc*1.05,labio*.95),max(hierve*.80,max(red,atras))); float hay=smoothstep(.0,.10,m-(1.-bu)*mix(.62,.52,labio)*(1.-step(.001,red)*step(casc+labio+hierve,.05))-.10);
  float borde=smoothstep(1.34,1.50,w)*(1.-smoothstep(1.66,1.80,w)); float ko=clamp((cl-.5)*1.25+.34+.10*borde-.34*hueco*(1.-borde)+(.22*cara+2.9*borde)*(cort-.5)+.20*clamp(luz,-1.,1.)+.12*uFg,0.,1.); ko=mix(ko,min(ko,.55),max(step(m,red+.001),lomo*smoothstep(.02,.12,dl))); vec3 es=espuma(ko)*(.60+.40*smoothstep(.25,.95,f))*(ko<.12?.62:1.)*(1.-.30*hueco*(1.-borde))*(1.+.35*uFg); c=mix(c,es,hay*.95);
  // ANTES DE DESCUBRIRLA, la mole negra; y el aire, el mismo que se come al mar
  c=mix(mix(uHondo*.42,uCuerpo*.35,f*.5)+c*.10,c,uRev); c=mix(c,cielo(.02)*.72,(1.-exp(-z/1500.))*.62);
  // SE DESHACE SOBRE EL MAR: el pie y la cola del lomo, que ya estan a su altura
  float no=(g(vec2(x/47.,s/40.))-.5); float al=smoothstep(.10,.52,w+no*.22)*(1.-smoothstep(2.25,2.85,w+no*.4)); if(al<.02) discard;
  o=vec4(tonos(c)*al,al); }`;

// EL ROCIO: cada gota nace en el filo (una de cada cinco, donde cae la cascada), el viento la tira para atras y cae. Una nubecita de pixeles, a su distancia
const VS_G = `#version 300 es
${COMUN} uniform vec3 uPaso; uniform float uBeZ,uCant; out vec4 vG; out float vA;   // uPaso: metros entre gotas, primera celda, cuantas de las impares (al acercarse el paso se parte al medio: las que habia siguen, las nuevas entran de a poco)
float h(float n){ uint u=uint(int(n)+90000)*374761393u; u=(u^(u>>13))*1274126177u; return float((u^(u>>16))&0xffffffu)/16777215.; }
void main(){ float i0=uPaso.y+float(gl_VertexID), i=i0*uPaso.x*64., a=h(i), b=h(i+7919.), T=1.1+1.5*b, u=uT/T+a, ci=floor(u), v=u-ci; float r=h(i*3.+ci*131.), r2=h(i*5.+ci*71.+3.), r3=h(i*11.+ci*37.+9.); float x=i0*uPaso.x+r*.6, ro=rompe(x), H=alto(x), kk=uOla.y/27., s=v*T;
  bool ab=h(i+177.)<.22; float y,z,m; if(ab){ m=ro; y=1.5+(7.+9.*r2)*s*kk-6.*s*s; z=(-19.+6.*r3)*uOla.z-3.*s; } else { m=.22+.78*ro; y=H-.4+(3.+7.5*r2)*s-3.4*s*s; z=(-3.+3.*r3)+(9.+13.*r)*s; }
  z+=uOla.x+corre(x); float vis=step(h(i*13.+ci*17.),m*uCant)*step(1.2,z)*step(.5,y); float raf=textureLod(uTex,vec2(x/120.+uT*.06,uT*.05),1.).g; vis*=step(h(i*19.+ci*5.),smoothstep(.36,.62,raf))*(mod(i0,2.)<.5?1.:step(h(i+31.),uPaso.z)); float ta=(.22+.75*r3*r3*r3+1.15*v*raf)*mix(1.,1.5,ro)*kk;
  gl_Position=vis>0.?pro(vec3(x-uCam.x+uBeZ,y,z)):vec4(2.,2.,2.,1.); float p=ta*270./max(z,1.); vA=(1.-v)*smoothstep(0.,.08,v)*min(1.,p/1.6)*(1.-smoothstep(12.,30.,p)); gl_PointSize=clamp(p,1.,32.); vG=vec4(r,r2,v,p); }`;
const FS_G = `#version 300 es
${COMUN} ${CIELO} in vec4 vG; in float vA; out vec4 o; uniform float uFg,uRev;
void main(){ vec2 p=gl_PointCoord-.5; float d=length(p)*2., n=texture(uTex,gl_PointCoord*vec2(.34,.22)+vG.xy).g*.6+texture(uTex,gl_PointCoord*vec2(.13,.08)+vG.yx).r*.4; float den=vG.w<3.?1.:smoothstep(.0,.30,(n-.36)*3.4+.50-d*1.15-.40*vG.z); float a=den*vA*uRev; if(a<.12) discard;
  a=floor(min(a,1.)*3.+.7)/3.; vec3 c=espuma(.30+.9*(n-.35)-p.y*.6)*(.70+.4*uFg); a*=.72; o=vec4(min(c,uTope)*a,a); }`;

let cv = null, gl = null, est = 0, pT = null, pS = null, pG = null, US = null, UG = null, vao = null, vaoG = null, NI = 0; const be = new Float32Array(FILAS); let PER = null;
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: true, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) { est = -1; return; }
  cv.addEventListener('webglcontextlost', () => { est = -1; });
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); } gl.linkProgram(p); return p; };
  pT = prog(VS_PLACA, FS_GRANO); pS = prog(VS, FS); pG = prog(VS_G, FS_G); est = 1;
}
function termina() {
  const ext = gl.getExtension('KHR_parallel_shader_compile'), todos = [pT, pS, pG]; if (ext && !todos.every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) return;
  for (const p of todos) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('ola gigante: ' + (gl.getProgramInfoLog(p) || '') + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); est = -1; return; }
  const tex = gl.createTexture(), fb = gl.createFramebuffer(), b0 = gl.createBuffer(), v0 = gl.createVertexArray(), lp = gl.getAttribLocation(pT, 'p');
  gl.bindVertexArray(v0); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(lp); gl.vertexAttribPointer(lp, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, TN, TN, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { est = -1; return; }
  gl.viewport(0, 0, TN, TN); gl.useProgram(pT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
  gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  // la malla: fija en la placa; por cuadro solo cambian los numeros
  PER = perfil(); const V = [], I = new Uint32Array((FILAS - 1) * COLS * 6), n = COLS + 1; NI = I.length;
  PER.forEach((p, i) => { const a = PER[Math.max(0, i - 1)], b = PER[Math.min(FILAS - 1, i + 1)]; for (let c = 0; c <= COLS; c++) V.push(c / COLS * 2 - 1, p[4], p[5], p[0], p[1], p[2], p[3], b[0] - a[0], b[1] - a[1], b[2] - a[2], b[3] - a[3]); });
  for (let i = 0, k = 0; i < FILAS - 1; i++) for (let c = 0; c < COLS; c++) { const a = i * n + c; I[k++] = a; I[k++] = a + 1; I[k++] = a + n; I[k++] = a + n; I[k++] = a + 1; I[k++] = a + n + 1; }
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, I, gl.STATIC_DRAW);
  [[3, 0], [4, 12], [4, 28]].forEach(([k, d], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 44, d); });
  vaoG = gl.createVertexArray();
  const nombres = p => new Proxy({}, { get: (q, k) => (k in q ? q[k] : (q[k] = gl.getUniformLocation(p, k))) }); US = nombres(pS); UG = nombres(pG); est = 2;
}
/** ¿Esta lista? La primera vez la manda a armar (con la ola todavia en el horizonte) y mientras tanto va la de siempre. */
export function gigNueva() { if (est === 0) arma(); else if (est === 1) termina(); return est === 2; }

/** La pinta entera. `rev`: 0 mole negra … 1 descubierta · `fg` el relampago · `sol` {x,y} en pantalla, o null · `bendW` el zigzag. */
export function pintaGigante(o, rev, fg, sol, bendW) {
  const t0 = performance.now(), M = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height, c = clima(), anW = (o.wz || 22) / 22;
  for (let i = 0; i < FILAS; i++) be[i] = bendW(Math.max(0.5, o.z + (PER[i][0] + PER[i][2]) / 2 * anW));
  // la luz: el astro si lo hay; si no, la claridad de atras y de arriba, siempre del mismo lado
  const S = sol ? [(sol.x - W / 2) / F, Math.max(0.25, (HOR - sol.y) / F), 1] : [-0.45, 0.95, 0.6], sl = Math.hypot(...S);
  gl.viewport(0, 0, AN, AL); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  for (const [p, U] of [[pS, US], [pG, UG]]) {
    gl.useProgram(p); gl.uniform1i(U.uTex, 0); gl.uniformMatrix3fv(U.uM, false, [M.a / cw, M.b / ch, 0, M.c / cw, M.d / ch, 0, M.e / cw, M.f / ch, 1]); gl.uniform3f(U.uCam, cam.x, cam.y, plane.x); gl.uniform4f(U.uOla, o.z, o.h, anW, o.ph); gl.uniform4f(U.uOnd, GIG.CURVA, GIG.ONDULA, ...GIG.CERCA); gl.uniform1f(U.uT, run.t % 3600);
    gl.uniform3fv(U['uRef[0]'], c.ref); gl.uniform3fv(U.uHondo, c.hondo); gl.uniform3fv(U.uCuerpo, c.cuerpo); gl.uniform3fv(U.uBrillo, c.brillo); gl.uniform3fv(U.uEsp, c.esp); gl.uniform3fv(U.uTope, c.tope); gl.uniform1f(U.uRev, rev); gl.uniform1f(U.uFg, Math.min(1, fg));
    if (p === pS) { gl.uniform1fv(U['uBe[0]'], be); gl.uniform4f(U.uS, S[0] / sl, S[1] / sl, S[2] / sl, sol ? 1 - Math.min(1, run.solTapado || 0) : 0); gl.uniform1f(U.uVel, GIG.SUBE); gl.bindVertexArray(vao); gl.drawElements(gl.TRIANGLES, NI, gl.UNSIGNED_INT, 0); }
    else { const b = bendW(Math.max(0.5, o.z)), ancho = 520 * Math.max(12, o.z + 14) / F, paso = 2 ** Math.ceil(Math.log2(ancho / GOTAS)); gl.uniform3f(U.uPaso, paso, Math.floor((cam.x - b - GOTAS * paso / 2) / paso), 2 - 2 * ancho / GOTAS / paso); gl.uniform1f(U.uBeZ, b); gl.uniform1f(U.uCant, GIG.ROCIO); gl.bindVertexArray(vaoG); gl.depthMask(false); gl.drawArrays(gl.POINTS, 0, GOTAS); gl.depthMask(true); }
  }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, cw, ch); ctx.restore(); GIG.t = performance.now(); GIG.ms = GIG.t - t0;
}

// EL ATARDECER DEL ATLANTICO SUR (22/12, PRUEBA en una copia aparte; docs/sistemas/INVESTIGACION_TECHO_VISUAL.md §12). Va con el
// mar nuevo: mismo tamaño de pixel (960x540). El naranja encendido es el que pidio el autor el 11/12; lo que se va es el
// paisaje de desierto pintado en el telon.
//
// SE HORNEA UNA VEZ en la placa (tres imagenes: el fondo con el sol y las nubes altas, y dos bancos de nubes que dan la
// vuelta) y por cuadro son unos pocos drawImage. El contexto de la placa se suelta al terminar.
import { upgrade } from '../core/upgrade.js';
import { ctx, W, HOR } from './ctx.js';
import { cfg, cam } from '../core/state.js';
import { run } from '../core/run.js';

const AN = 860, ALTO = 330, SOLX = 430, SOLY = 31;   // medidas del fondo y lugar del sol, en px del mundo (el doble en la imagen)
/** Los bancos: alto de la tira, cuanto se corren con la camara y con el rumbo, y cuanto los lleva el viento (px/s). */
const BANCOS = [{ capa: 1, alto: 30, par: 0.6, giro: 0.5, deriva: 0.35 }, { capa: 2, alto: 96, par: 1.0, giro: 0.8, deriva: 1.0 }];

const FRAG = `#version 300 es
precision highp float; precision highp int; uniform int uCapa; uniform float uAlto; out vec4 o;
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
float rv(vec2 p,int per){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 a=ivec2(i); int x0=((a.x%per)+per)%per,x1=(x0+1)%per; return mix(mix(h2(ivec2(x0,a.y)),h2(ivec2(x1,a.y)),f.x),mix(h2(ivec2(x0,a.y+1)),h2(ivec2(x1,a.y+1)),f.x),f.y); }
float fb(vec2 p,int per){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*rv(p,per); p=p*2.+vec2(0.,13.7); per*=2; a*=.5; } return s/.97; }
float dSol(vec2 p){ return length((p-vec2(${SOLX}.,${SOLY}.))*vec2(.62,1.)); }
vec3 fondo(vec2 p){ float y=p.y; vec3 c;
  vec3 a=vec3(.96,.46,.13),b=vec3(.96,.39,.08),d=vec3(.82,.27,.09),e=vec3(.55,.20,.17),f=vec3(.31,.17,.26),g=vec3(.12,.12,.23);
  c=y<16.?mix(a,b,y/16.):y<42.?mix(b,d,(y-16.)/26.):y<74.?mix(d,e,(y-42.)/32.):y<120.?mix(e,f,(y-74.)/46.):mix(f,g,clamp((y-120.)/130.,0.,1.));
  float s=dSol(p); c=mix(c,vec3(1.,.64,.18),.85*exp(-s/36.)); c=mix(c,vec3(1.,.86,.52),.85*exp(-s*s/330.)); return c; }
// a tonos: la luminancia en escalones, con una trama chica en el paso de uno a otro
vec3 tonos(vec3 c,float n,vec2 px){ ivec2 q=ivec2(px)&3; int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); float t=(float(B[q.y*4+q.x])+.5)/16.-.5;
  float l=max(dot(c,vec3(.30,.55,.15)),.001),k=floor(sqrt(l)*n+.5+t*.55)/n; k*=k; return min(c*k/l,vec3(1.,.95,.78)); }
void main(){ vec2 px=floor(gl_FragCoord.xy); vec2 p=(px+.5)*.5;   // px del mundo; y = alto sobre el horizonte
  if(uCapa==0){ p.y-=6.; vec3 c=fondo(p); float s=dSol(p);
    // EL SOL: un disco, un poco achatado por el aire del horizonte
    float r=length((p-vec2(${SOLX}.,${SOLY}.))*vec2(1.,1.07)); c=mix(c,vec3(1.,.95,.72),1.-smoothstep(12.2,13.,r));
    // LAS NUBES ALTAS: un techo roto visto en perspectiva, que se va juntando hacia el horizonte. La luz viene de abajo
    float ev=max(p.y,0.)/100.+.16; vec2 q=vec2((p.x-430.)/100./ev*1.15+40.,3.1/ev);
    float n=fb(q*vec2(.9,1.5),4096), m=fb((q+vec2(clamp((430.-p.x)/300.,-1.,1.)*.10,.16))*vec2(.9,1.5),4096);
    float den=smoothstep(.50,.72,n+.05*smoothstep(60.,140.,p.y))*smoothstep(30.,58.,p.y), luz=clamp((n-m)*5.+.45,0.,1.);
    vec3 cu=mix(mix(vec3(.27,.20,.27),vec3(.50,.27,.24),exp(-s/90.)), mix(vec3(.86,.36,.22),vec3(1.,.62,.22),exp(-s/80.)), luz*(1.-.55*smoothstep(70.,220.,p.y)));
    c=mix(c,cu,den*.88); if(p.y<0.) c=fondo(vec2(p.x,0.)); o=vec4(tonos(c,26.,px),1.); return; }
  // LOS BANCOS: hileras de cumulos aplastados por el viento, una detras de otra, chicas y juntas cerca del horizonte. Base
  // chata; el sol, que esta mas bajo que ellos, les enciende la panza y el filo
  float per=${AN}.; vec4 sale=vec4(0.); int n0=uCapa==1?0:2, n1=uCapa==1?2:4;
  for(int i=n0;i<n1;i++){ float fi=float(i); float base=i==0?3.:i==1?12.:i==2?26.:56., alto=i==0?9.:i==1?13.:i==2?22.:32., an=i==0?60.:i==1?44.:i==2?30.:18.;
    int pa=int(an); float gr=rv(vec2(p.x*floor(an*.42)/per,1.+fi*7.),int(floor(an*.42)));
    float b=base+(i<2?3.:9.)*(rv(vec2(p.x*7./per,20.+fi*3.),7)-.5), al=alto*smoothstep(.30,.92,gr); if(al<1.5) continue;
    float y=p.y-b, h=y/al; vec2 q=vec2(p.x*an/per,y*1.9/alto+fi*31.);
    float n=fb(q,pa), m=fb(q-vec2(0.,.34),pa), den=1.02-max(h,0.)*.92+(n-.5)*1.5-(h<0.?-y*(i<2?1.1:.62):0.)-.42*(1.-smoothstep(.30,.55,gr));
    if(den<.34+.10*h2(ivec2(px)+i*77)) continue;
    float filo=1.-smoothstep(.36,.56,den), panza=1.-smoothstep(.0,.42,h);
    float luz=clamp(.18+(n-m)*1.9+filo*.75+panza*.34,0.,1.);
    vec3 som=i<2?vec3(.62,.27,.18):i==2?vec3(.46,.20,.19):vec3(.37,.18,.22), cla=i<2?vec3(1.,.60,.22):vec3(1.,.62,.26);
    float a=(i<2?.80:.94)*mix(.6,1.,smoothstep(.36,.60,den)); sale=mix(sale,vec4(tonos(mix(som,cla,luz*luz*.55+luz*.45),17.,px),1.),a); }
  o=sale;
}`;
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

let img = null, roto = false;
function hornea() {
  const cv = document.createElement('canvas'); cv.width = AN * 2; cv.height = ALTO * 2;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
  if (!gl) { roto = true; return; }
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('cielo nuevo: ' + gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { roto = true; return; }
  gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray());
  const saca = (capa, alto) => { gl.viewport(0, 0, AN * 2, ALTO * 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1i(gl.getUniformLocation(p, 'uCapa'), capa); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const k = document.createElement('canvas'); k.width = AN * 2; k.height = alto * 2; k.getContext('2d').drawImage(cv, 0, (ALTO - alto) * 2, AN * 2, alto * 2, 0, 0, AN * 2, alto * 2); return k; };
  img = [saca(0, ALTO), ...BANCOS.map(b => saca(b.capa, b.alto))];
  const l = gl.getExtension('WEBGL_lose_context'); if (l) l.loseContext();
}

/** ¿El cielo de ahora es el nuevo? (la primera vez lo hornea) */
export function cieloNuevo() {
  if (!upgrade('cielo') || cfg.sky !== 'dusk' || roto) return false;
  if (!img) hornea();
  return !!img;
}
/** El color de la bruma de los costados (render/marco.js): polvo de agua con la luz de este cielo, no gris. */
export const BRUMA_NUEVA = '#c4693a';
// EL DESTELLO VA SOBRE EL SOL AUNQUE EL MUNDO SE LADEE: se guarda donde cayo el sol con el giro puesto, y al dibujar el destello
// (que va nivelado) se vuelve a esas coordenadas. Con el sol gigante de antes el corrimiento no se notaba
let mSol = null;
export const marcaSol = () => { mSol = ctx.getTransform(); };
export function solDerecho(s) { if (!s || !mSol) return s; const p = ctx.getTransform().inverse().multiply(mSol).transformPoint({ x: s.x, y: s.y }); return { x: p.x, y: p.y, col: s.col }; }
/** Donde esta el sol en pantalla. `par` y `giro`: lo que se corre el fondo con la camara y con el rumbo (game.js). */
export const solNuevo = (par, giro) => ({ x: W / 2 - cam.x * par - giro, y: HOR - SOLY, col: '255,176,92' });

const enMedio = v => Math.round(v * 2) / 2;   // al pixel de 960x540
/** El fondo: cielo, sol y nubes altas. Hacia afuera se estira el borde: con el mundo girado nunca se ve el final. */
export function drawCieloNuevo(par, giro, M) {
  const im = img[0], x = enMedio(W / 2 - SOLX - cam.x * par - giro), y = HOR + 6 - ALTO, w = im.width, h = im.height, sm = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(im, 0, 0, w, 1, x - M, y - M, AN + 2 * M, M + 1);
  ctx.drawImage(im, 0, 0, 1, h, x - M, y, M + 1, ALTO); ctx.drawImage(im, w - 1, 0, 1, h, x + AN - 1, y, M + 1, ALTO);
  ctx.drawImage(im, x, y, AN, ALTO); ctx.imageSmoothingEnabled = sm;
}
/** Un banco de nubes (0 el lejano, 1 el de cerca): una tira que da la vuelta. */
export function drawBancoNuevo(i, zfx) {
  const b = BANCOS[i], im = img[i + 1], sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = false;
  let x = enMedio((((-cam.x * b.par - run.t * b.deriva - zfx * b.giro) % AN) + AN) % AN) - AN;
  for (; x < W + 90; x += AN) if (x + AN > -90) ctx.drawImage(im, x, HOR + 1 - b.alto, AN, b.alto);
  ctx.imageSmoothingEnabled = sm;
}

// EL CIELO DEL ATLANTICO SUR (22/12, OPCIONES -> Video -> UPGRADE; docs/sistemas/INVESTIGACION_TECHO_VISUAL.md §12). Va con el
// mar nuevo: mismo tamaño de pixel (960x540). El naranja encendido es el que pidio el autor el 11/12; lo que se va es el
// paisaje de desierto pintado en el telon.
//
// SE HORNEA UNA VEZ en la placa (tres imagenes: el fondo con el sol y las nubes altas, y dos bancos de nubes que dan la
// vuelta) y por cuadro son unos pocos drawImage. El contexto de la placa se suelta al terminar.
import { marca } from '../core/marcas.js';
import { upgrade } from '../core/upgrade.js';
import { ctx, W, HOR } from './ctx.js';
import { cfg, cam } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';

const AN = 860, ALTO = 330, SOLX = 430;   // medidas del fondo y lugar del astro a lo ancho, en px del mundo (el doble en la imagen)
// EL CIELO DE CADA CLIMA. g: el degrade, del horizonte para arriba, a las alturas `y` · astro: [alto, radio, halo, 1 = luna] y sus colores
// (el disco, el halo ancho, el de cerca) · altas: el techo de nubes (sombra lejos/cerca del sol, luz lejos/cerca) y `nu` = [desde, hasta,
// cuanto tapa, tamaño de los bancos] · ban: sombra y luz de las hileras de cumulos, de la mas lejana a la mas cercana
const Y0 = [16, 42, 74, 120, 130];
const CIELOS = {
  dusk: { g: [.96,.46,.13, .96,.39,.08, .82,.27,.09, .55,.20,.17, .31,.17,.26, .12,.12,.23], y: Y0, astro: [31, 12.6, 1, 0], as: [1,.95,.72], ha1: [1,.64,.18], ha2: [1,.86,.52], tope: [1,.95,.78],
    altas: [.27,.20,.27, .50,.27,.24, .86,.36,.22, 1,.62,.22], nu: [.50, .72, .88, 1], ban: [.62,.27,.18, .46,.20,.19, .37,.18,.22, 1,.60,.22, 1,.62,.26, 1,.62,.26], estre: 0 },
  dawn: { g: [.98,.70,.44, .95,.60,.38, .80,.52,.42, .56,.47,.49, .36,.42,.50, .22,.29,.37], y: Y0, astro: [27, 10.5, .9, 0], as: [1,.97,.80], ha1: [1,.74,.40], ha2: [1,.90,.66], tope: [1,.98,.90],
    altas: [.27,.32,.38, .44,.40,.42, .66,.56,.54, 1,.76,.52], nu: [.42, .62, .94, 1], ban: [.62,.45,.42, .42,.38,.43, .33,.34,.40, 1,.76,.54, .94,.72,.58, .86,.68,.60], estre: 0 },
  clear: { g: [.88,.86,.78, .74,.80,.82, .56,.70,.82, .42,.58,.75, .30,.46,.65, .20,.34,.54], y: Y0, astro: [54, 11, .75, 0], as: [1,.98,.86], ha1: [1,.92,.70], ha2: [1,.96,.82], tope: [1,1,.97],
    altas: [.52,.58,.66, .66,.67,.68, .90,.92,.94, 1,.97,.89], nu: [.46, .60, .95, 1.1], ban: [.68,.72,.76, .60,.66,.73, .52,.59,.68, .97,.95,.90, .98,.97,.94, .98,.98,.96], estre: 0 },
  sun: { g: [.78,.88,.93, .62,.80,.92, .44,.69,.90, .32,.58,.84, .23,.47,.76, .15,.35,.64], y: Y0, astro: [84, 11, .7, 0], as: [1,1,.90], ha1: [.92,.94,.86], ha2: [1,1,.90], tope: [1,1,1],
    altas: [.62,.74,.86, .76,.82,.86, .95,.97,1, 1,1,.96], nu: [.62, .74, .85, 1.25], ban: [.70,.80,.88, .62,.73,.84, .56,.68,.81, .97,.98,.99, 1,1,1, 1,1,1], estre: 0 },
  cloudy: { g: [.72,.75,.75, .67,.71,.72, .60,.64,.66, .52,.57,.60, .45,.50,.54, .37,.42,.47], y: Y0, astro: [40, 0, 0, 0], as: [0,0,0], ha1: [0,0,0], ha2: [0,0,0], tope: [1,1,1],
    altas: [.42,.47,.51, .46,.51,.54, .70,.74,.76, .76,.79,.80], nu: [.16, .44, .95, 1.1], ban: [.56,.60,.62, .48,.53,.56, .42,.47,.51, .76,.79,.79, .74,.77,.78, .70,.74,.76], estre: 0 },
  storm: { g: [.62,.68,.72, .54,.60,.66, .42,.48,.54, .31,.37,.43, .22,.27,.33, .14,.18,.23], y: Y0, astro: [40, 0, 0, 0], as: [0,0,0], ha1: [0,0,0], ha2: [0,0,0], tope: [1,1,1],
    altas: [.12,.15,.19, .14,.17,.21, .58,.64,.70, .60,.66,.72], nu: [.18, .50, .97, 1.25], ban: [.34,.39,.44, .22,.26,.31, .14,.17,.21, .66,.72,.77, .58,.64,.70, .48,.54,.60], estre: 0 },
  night: { g: [.60,.74,.94, .48,.62,.86, .33,.47,.72, .21,.32,.55, .13,.21,.41, .07,.12,.28], y: Y0, astro: [54, 39, .5, 1], as: [1,.98,.88], ha1: [.62,.76,.96], ha2: [.80,.90,1], tope: [1,1,1],
    altas: [.15,.22,.36, .30,.40,.56, .52,.65,.84, .84,.92,1], nu: [.56, .72, .90, 1], ban: [.28,.38,.55, .18,.26,.42, .13,.19,.33, .72,.84,.98, .64,.76,.93, .56,.68,.86], estre: 1.4 },
};
CIELOS.moon = { ...CIELOS.night, g: [.64,.75,.88, .52,.62,.76, .37,.46,.61, .25,.33,.47, .16,.22,.35, .09,.13,.23] };
const cieloDe = () => CIELOS[cfg.sky] || CIELOS.dusk;
/** Los bancos: alto de la tira, cuanto se corren con la camara (con el rumbo, lo mismo que el cielo: core/fondo.js, 25/12), y cuanto los lleva el viento (px/s). */
const BANCOS = [{ capa: 1, alto: 30, par: 0.22, deriva: 0.35 }, { capa: 2, alto: 96, par: 0.34, deriva: 1.0 }];

const FRAG = `#version 300 es
precision highp float; precision highp int; uniform int uCapa; uniform float uAlto; out vec4 o;
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
float rv(vec2 p,int per){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 a=ivec2(i); int x0=((a.x%per)+per)%per,x1=(x0+1)%per; return mix(mix(h2(ivec2(x0,a.y)),h2(ivec2(x1,a.y)),f.x),mix(h2(ivec2(x0,a.y+1)),h2(ivec2(x1,a.y+1)),f.x),f.y); }
float fb(vec2 p,int per){ float s=0.,a=.5; for(int i=0;i<5;i++){ s+=a*rv(p,per); p=p*2.+vec2(0.,13.7); per*=2; a*=.5; } return s/.97; }
// el degrade: seis colores a sus alturas; el astro lo calienta alrededor
uniform vec3 uG[6]; uniform float uY[5]; uniform vec3 uHa1,uHa2,uAs; uniform vec4 uSolP;   // uSolP: alto del astro, radio, cuanto brilla, 1 = luna
float dSol(vec2 p){ return max(0.,length((p-vec2(${SOLX}.,uSolP.x))*vec2(uSolP.w>.5?1.:.62,1.))-(uSolP.w>.5?uSolP.y:0.)); }
vec3 fondo(vec2 p){ float y=p.y; vec3 c=y<uY[0]?mix(uG[0],uG[1],max(y,0.)/uY[0]):y<uY[1]?mix(uG[1],uG[2],(y-uY[0])/(uY[1]-uY[0])):y<uY[2]?mix(uG[2],uG[3],(y-uY[1])/(uY[2]-uY[1])):y<uY[3]?mix(uG[3],uG[4],(y-uY[2])/(uY[3]-uY[2])):mix(uG[4],uG[5],clamp((y-uY[3])/uY[4],0.,1.));
  float s=dSol(p); c=mix(c,uHa1,uSolP.z*.85*exp(-s/36.)); c=mix(c,uHa2,uSolP.z*.85*exp(-s*s/330.)); return c; }
uniform vec3 uAlt[4],uBan[6]; uniform vec4 uNu; uniform float uEstre;   // las nubes: altas (sombra lejos y cerca del sol, luz lejos y cerca), bancos (sombra y luz de cada hilera); uNu = desde y hasta donde cierran las altas, cuanto tapan, cuanto hay de bancos
// a tonos: la luminancia en escalones, con una trama chica en el paso de uno a otro
uniform vec3 uTo; vec3 tonos(vec3 c,float n,vec2 px){ ivec2 q=ivec2(px)&3; int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); float t=(float(B[q.y*4+q.x])+.5)/16.-.5;
  float l=max(dot(c,vec3(.30,.55,.15)),.001),k=floor(sqrt(l)*n+.5+t*.55)/n; k*=k; return min(c*k/l,uTo); }
void main(){ vec2 px=floor(gl_FragCoord.xy); vec2 p=(px+.5)*.5;   // px del mundo; y = alto sobre el horizonte
  if(uCapa==0){ p.y-=6.; vec3 c=fondo(p); float s=dSol(p);
    if(uEstre>0.){ ivec2 e=ivec2(px)/2; float h=h2(e+ivec2(3,91)); if(h>.9965&&p.y>18.) c+=vec3(.55,.62,.75)*uEstre*smoothstep(18.,90.,p.y)*(.35+.65*h2(e+ivec2(57,3))); }
    // EL ASTRO: el sol es un disco, un poco achatado por el aire del horizonte; la luna, grande y con sus mares
    vec2 as=(p-vec2(${SOLX}.,uSolP.x))*vec2(1.,uSolP.w>.5?1.:1.07); float r=length(as);
    if(uSolP.y>0.){ vec3 ca=uAs; if(uSolP.w>.5){ vec2 q=as/uSolP.y; float m=fb(q*2.1+vec2(11.3,4.7),4096), m2=fb(q*5.+vec2(31.,9.),4096); float mar=smoothstep(.50,.58,m+.10*(m2-.5)); ca*=mix(1.,.76,mar)*(1.-.10*step(.62,m2)); ca*=.80+.26*sqrt(max(0.,1.-dot(q,q)));
        for(int i=0;i<7;i++){ vec2 k=vec2(h2(ivec2(i,5))*1.5-.75,h2(ivec2(i,9))*1.5-.75); float d=length(q-k), R=.05+.07*h2(ivec2(i,13)); if(d<R) ca*=q.y>k.y+.2*R?.86:1.06; else if(d<R*1.35) ca*=1.05; } }
      c=mix(c,ca,1.-smoothstep(uSolP.y-.3,uSolP.y+.5,r)); }
    // LAS NUBES ALTAS: un techo roto visto en perspectiva, que se va juntando hacia el horizonte. La luz viene de abajo
    float ev=max(p.y,0.)/100.+.16; vec2 q=vec2((p.x-430.)/100./ev*1.15+40.,3.1/ev);
    float n=fb(q*vec2(.9,1.5),4096), m=fb((q+vec2(clamp((430.-p.x)/300.,-1.,1.)*.10,.16))*vec2(.9,1.5),4096);
    float den=smoothstep(uNu.x,uNu.y,n+.05*smoothstep(60.,140.,p.y))*(uNu.x<.3?smoothstep(-2.,16.,p.y):smoothstep(30.,58.,p.y)), luz=clamp((n-m)*5.+.45,0.,1.);
    vec3 cu=mix(mix(uAlt[0],uAlt[1],exp(-s/90.)), mix(uAlt[2],uAlt[3],exp(-s/80.)), luz*(1.-.55*smoothstep(70.,220.,p.y)));
    if(uSolP.w>.5) den*=.25+.75*smoothstep(0.,14.,s);   // delante de la luna, ralas
    c=mix(c,cu,den*uNu.z); if(p.y<0.) c=fondo(vec2(p.x,0.)); o=vec4(tonos(c,26.,px),1.); return; }
  // LOS BANCOS: hileras de cumulos aplastados por el viento, una detras de otra, chicas y juntas cerca del horizonte. Base
  // chata; el sol, que esta mas bajo que ellos, les enciende la panza y el filo
  float per=${AN}.; vec4 sale=vec4(0.); int n0=uCapa==1?0:2, n1=uCapa==1?2:4;
  for(int i=n0;i<n1;i++){ float fi=float(i); float base=i==0?3.:i==1?12.:i==2?26.:56., alto=i==0?9.:i==1?13.:i==2?22.:32., an=i==0?60.:i==1?44.:i==2?30.:18.;
    int pa=int(an); float gr=rv(vec2(p.x*floor(an*.42)/per,1.+fi*7.),int(floor(an*.42)));
    float b=base+(i<2?3.:9.)*(rv(vec2(p.x*7./per,20.+fi*3.),7)-.5)+(i<2?0.:1.2*(rv(vec2(p.x*37./per,50.+fi),37)-.5)+2.2*(rv(vec2(p.x*121./per,60.+fi),121)-.5)), al=alto*uNu.w*smoothstep(.30,.92,gr); if(al<1.5) continue;
    float y=p.y-b, h=y/al; vec2 q=vec2(p.x*an/per,y*1.9/alto+fi*31.);
    float n=fb(q,pa), m=fb(q-vec2(0.,.34),pa), den=1.02-max(h,0.)*.92+(n-.5)*1.5-(h<0.?-y*(i<2?1.1:.62):0.)-.42*(1.-smoothstep(.30,.55,gr));
    if(den<.34+.10*h2(ivec2(px)+i*77)) continue;
    float filo=1.-smoothstep(.36,.56,den), panza=1.-smoothstep(.0,.42,h);
    float luz=clamp(.18+(n-m)*1.9+filo*.75+panza*.34,0.,1.);
    vec3 som=i<2?uBan[0]:i==2?uBan[1]:uBan[2], cla=i<2?uBan[3]:i==2?uBan[4]:uBan[5];
    float a=(i<2?.80:.94)*mix(.6,1.,smoothstep(.36,.60,den)); sale=mix(sale,vec4(tonos(mix(som,cla,luz*luz*.55+luz*.45),17.,px),1.),a); }
  o=sale;
}`;
const VERT = `#version 300 es
void main(){ vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(p*2.-1.,0.,1.); }`;

let roto = false; const hechos = new Map();   // cielo -> sus tres imagenes
const PX_MAX = 3;   // cuantos cielos quedan guardados (cada uno, unos 6 MB)
// EL HORNO, UNO SOLO (23/12, OPTIMIZACION punto 9): armar el contexto, compilar y tirarlo costaba mas que pintar el cielo, y el frente de tormenta lo pide en
// pleno vuelo. Queda armado para el proximo
let horno = null;
function armaHorno() {
  const cv = document.createElement('canvas'); cv.width = AN * 2; cv.height = ALTO * 2;
  const gl = cv.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }); if (!gl) return null;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error('cielo nuevo: ' + gl.getShaderInfoLog(x)); return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
  gl.useProgram(p); gl.bindVertexArray(gl.createVertexArray()); return { cv, gl, p };
}
/** Hornea el cielo `n` si falta. El frente de tormenta lo pide por adelantado (game.js `precargarCielo`): no se hornea en pleno cruce. */
export function horneaCielo(n) {
  if (hechos.has(n) || roto) return; const D = CIELOS[n]; if (!D) return;
  if (!horno || horno.gl.isContextLost()) horno = armaHorno();
  if (!horno) { roto = true; return; }
  marca('hornea un cielo');
  const { cv, gl, p } = horno, u = q => gl.getUniformLocation(p, q);
  gl.uniform3fv(u('uG[0]'), D.g); gl.uniform1fv(u('uY[0]'), D.y); gl.uniform3fv(u('uAs'), D.as); gl.uniform3fv(u('uHa1'), D.ha1); gl.uniform3fv(u('uHa2'), D.ha2); gl.uniform4fv(u('uSolP'), D.astro); gl.uniform3fv(u('uTo'), D.tope);
  gl.uniform3fv(u('uAlt[0]'), D.altas); gl.uniform4fv(u('uNu'), D.nu); gl.uniform3fv(u('uBan[0]'), D.ban); gl.uniform1f(u('uEstre'), D.estre);
  const saca = (capa, alto) => { gl.viewport(0, 0, AN * 2, ALTO * 2); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1i(u('uCapa'), capa); gl.drawArrays(gl.TRIANGLES, 0, 3);
    const k = document.createElement('canvas'); k.width = AN * 2; k.height = alto * 2; k.getContext('2d').drawImage(cv, 0, (ALTO - alto) * 2, AN * 2, alto * 2, 0, 0, AN * 2, alto * 2); return k; };
  hechos.set(n, [saca(0, ALTO), ...BANCOS.map(b => saca(b.capa, b.alto))]);
  for (const k of hechos.keys()) if (hechos.size > PX_MAX && k !== n && k !== cfg.sky && k !== clima().antes) hechos.delete(k);
}
/** ¿El cielo es el nuevo? (la primera vez que aparece cada clima, lo hornea) */
export function cieloNuevo() {
  if (!upgrade('cielo') || roto) return false;
  const n = CIELOS[cfg.sky] ? cfg.sky : 'dusk'; if (!hechos.has(n)) horneaCielo(n);
  return hechos.has(n);
}
/** Las imagenes de ahora: [[imagenes, opacidad], ...]. Mientras un cielo se funde en otro van las dos. */
function capasDeAhora() {
  const c = clima(), a = c.antes && c.mezcla < 1 && hechos.get(c.antes), b = hechos.get(c.nombre) || hechos.get(cfg.sky);
  return a ? [[a, 1], [b, c.mezcla]] : [[b, 1]];
}
/** El color de la bruma de los costados (render/marco.js): polvo de agua con la luz de este cielo, no gris. */
export const brumaNueva = () => clima().bruma;
// EL DESTELLO VA SOBRE EL SOL AUNQUE EL MUNDO SE LADEE: se guarda donde cayo el sol con el giro puesto, y al dibujar el destello
// (que va nivelado) se vuelve a esas coordenadas. Con el sol gigante de antes el corrimiento no se notaba
let mSol = null;
export const marcaSol = () => { mSol = ctx.getTransform(); };
export function solDerecho(s) { if (!s || !mSol) return s; const p = ctx.getTransform().inverse().multiply(mSol).transformPoint({ x: s.x, y: s.y }); return { x: p.x, y: p.y, col: s.col }; }
/** Donde esta el sol en pantalla. `par` y `giro`: lo que se corre el fondo con la camara y con el rumbo (game.js). */
export const solNuevo = (par, giro) => { const c = clima(); return c.astro ? { x: W / 2 - cam.x * par - giro, y: HOR - cieloDe().astro[0], col: c.astro } : null; };   // null: tapado

const enMedio = v => Math.round(v * 2) / 2;   // al pixel de 960x540
/** El fondo: cielo, sol y nubes altas. Hacia afuera se estira el borde: con el mundo girado nunca se ve el final. */
export function drawCieloNuevo(par, giro, M) {
  const x = enMedio(W / 2 - SOLX - cam.x * par - giro), y = HOR + 6 - ALTO, sm = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha;
  ctx.imageSmoothingEnabled = false;
  for (const [ims, al] of capasDeAhora()) { const im = ims[0], w = im.width, h = im.height; ctx.globalAlpha = al;
    ctx.drawImage(im, 0, 0, w, 1, x - M, y - M, AN + 2 * M, M + 1);
    ctx.drawImage(im, 0, 0, 1, h, x - M, y, M + 1, ALTO); ctx.drawImage(im, w - 1, 0, 1, h, x + AN - 1, y, M + 1, ALTO);
    ctx.drawImage(im, x, y, AN, ALTO); }
  ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = a0;
}
/** Un banco de nubes (0 el lejano, 1 el de cerca): una tira que da la vuelta. */
export function drawBancoNuevo(i, zfx) {
  const b = BANCOS[i], sm = ctx.imageSmoothingEnabled, a0 = ctx.globalAlpha, caps = capasDeAhora(); ctx.imageSmoothingEnabled = false;
  const x0 = enMedio((((-cam.x * b.par - run.t * b.deriva - zfx) % AN) + AN) % AN) - AN;
  caps.forEach(([ims, al], c) => { ctx.globalAlpha = a0 * (caps.length > 1 && !c ? 1 - caps[1][1] : al); const im = ims[i + 1];
    for (let x = x0; x < W + 90; x += AN) if (x + AN > -90) ctx.drawImage(im, x, HOR + 1 - b.alto, AN, b.alto); });
  ctx.imageSmoothingEnabled = sm; ctx.globalAlpha = a0;
}
/** LAS ISLAS (render/islas_finas.js): las tres imagenes del cielo de un clima, horneadas; null si la placa no puede. */
export function imagenesDelCielo(n) { if (!hechos.has(n)) horneaCielo(n); return hechos.get(n) || null; }
/** Los colores del horizonte y del alto del astro de un clima. */

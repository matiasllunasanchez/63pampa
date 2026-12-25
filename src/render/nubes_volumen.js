// LAS NUBES DE ARRIBA, CON VOLUMEN (23/12, el autor: "las nubes de arriba de todo tambien, usa las mismas que estan en islas para pasillo y si
// crees que pueden mejorar hacelo"). La capa que se cruza al subir (ALTO.NUBES): la misma cobertura, forma y techo que las de LAS ISLAS
// (systems/islas/mundo.js `cloud`, render/islas_finas.js `cov`/`ctopAt`/`cbot`), con la luz del clima. Solo dibujo: donde esta la capa y cuanto
// tapa lo sigue diciendo render/nubes_altas.js.
//
// LO QUE SUMA sobre las de las islas: el borde que se deshilacha, el filo encendido contra el sol, la sombra de un copete sobre el de al lado, y
// al cruzarla jirones que te pasan por al lado en vez de un blanco liso.
//
// DOS PASADAS, como las islas: un cuadro chico (un pixel cada cuatro) busca donde empieza la nube, y cada pixel fino arranca desde ahi.
import { ctx, W, H, HOR, F } from './ctx.js';
import { cam, cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { ALTO } from '../data/tuning.js';

const AN = 960, AL = 540, K = 4, CN = 512;
// cuanto cierra la capa cada cielo (el `nubes` de data/islas_clima.js: negativo abre huecos)
const CIERRA = { clear: -.04, sun: -.12, dusk: .10, dawn: .10, cloudy: .28, storm: .45, night: .06, moon: .04 };
// LA NUBE EN CADA CIELO: la sombra, el cuerpo y lo que da al sol. Los de las nubes pintadas atras (render/cielo_nuevo.js), para que sean del mismo cielo
const TONO = {
  dusk: [.30,.19,.27, .64,.33,.28, 1,.73,.46], dawn: [.34,.35,.43, .68,.58,.57, 1,.87,.72], clear: [.47,.55,.66, .75,.80,.85, 1,.99,.95], sun: [.50,.64,.80, .79,.88,.95, 1,1,1],
  cloudy: [.36,.41,.45, .57,.62,.65, .83,.87,.88], storm: [.13,.17,.21, .30,.35,.40, .60,.66,.71], night: [.09,.14,.26, .25,.34,.51, .66,.78,.95] };
TONO.moon = TONO.night;
const VS = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
// la cobertura, una sola vez: la cuenta de las islas, en la placa (r: cuanta nube, g: el grano)
const FS_CL = `#version 300 es
precision highp float; precision highp int; out vec4 o;
vec2 G(ivec2 q,int s){ int h=q.x*374761393+q.y*668265263+s*1442695041; uint u=uint(h); u=(u^(uint(h>>13)))*1274126177u; u^=uint(int(u)>>16); float a=float(u&255u)*2.399963229728653; return vec2(cos(a),sin(a)); }
float gn(vec2 p,int P,int s){ ivec2 i=ivec2(floor(p)); vec2 f=p-vec2(i); ivec2 a=ivec2((i.x%P+P)%P,(i.y%P+P)%P),b=(a+1)%P; float A=dot(G(a,s),f),B=dot(G(ivec2(b.x,a.y),s),f-vec2(1,0)),C=dot(G(ivec2(a.x,b.y),s),f-vec2(0,1)),D=dot(G(b,s),f-1.);
  vec2 u=f*f*f*(f*(f*6.-15.)+10.); return (A+(B-A)*u.x+(C-A)*u.y+(A-B-C+D)*u.x*u.y)*1.42; }
float fbm(vec2 p,int P,int n,int s){ float a=.5,t=0.,m=0.; int f=P; for(int i=0;i<n;i++){ t+=gn(p*float(f),f,s+i*17)*a; m+=a; a*=.5; f*=2; } return t/m; }
void main(){ vec2 p=gl_FragCoord.xy/${CN}.; float g=fbm(p,3,3,500),q=fbm(p+vec2(g*.04,0.),15,4,501); o=vec4(smoothstep(.03,.40,q*.95+g*.5+.06),fbm(p,52,3,502)*.5+.5,0.,1.); }`;
const comun = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uCloud; uniform vec3 uCam,uSun; uniform vec2 uRes; uniform mat3 uInv; uniform float uNubes,uCB;
float hash12(vec2 p){ vec3 p3=fract(vec3(p.xyx)*.1031); p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z); }
float vnoise(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash12(i),hash12(i+vec2(1,0)),f.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),f.x),f.y); }
float cov(vec2 q){ vec4 c=textureLod(uCloud,q/10240.,0.); float k=c.r+uNubes*(.35+.65*vnoise(q/2600.)); return clamp(k+(c.g-.5)*.6*k,0.,1.); }
// EL TECHO: el de las islas, con copetes redondos de tres tamaños (el ruido doblado al medio: lomos anchos y surcos finos entre uno y otro)
float lomo(vec2 q){ return abs(2.*vnoise(q)-1.); }
float ctopAt(vec2 q,float c){ float b=lomo(q/210.)*.44+lomo(q/82.+7.)*.31+lomo(q/34.+3.)*.19+lomo(q/14.+5.)*.075; return uCB+6.+44.*pow(c,.8)+b*118.*smoothstep(.0,.75,c); }
float cbot(float c){ return uCB+34.*(1.-c)*(1.-c); }
bool inCloud(vec3 q){ float c=cov(q.xz); if(c<.05||q.y<cbot(c)) return false; float t=ctopAt(q.xz,c); return q.y<t&&t>cbot(c)+9.; }   // (una lamina mas fina que eso, de lejos, era un punteado)
#define ALTA 168.
vec3 rayo(vec2 fc){ vec3 s=uInv*vec3(fc.x/uRes.x,1.-fc.y/uRes.y,1.); return normalize(vec3((s.x-${(W / 2).toFixed(1)})/${F.toFixed(1)},(${HOR.toFixed(1)}-s.y)/${F.toFixed(1)},1.)); }
`;
const FS_CH = `${comun}
out vec4 o; void main(){ vec3 rd=rayo(gl_FragCoord.xy*${K}.),ro=uCam; float ta,tb,tc=-1.;
  if(abs(rd.y)<1e-5){ ta=(ro.y>uCB&&ro.y<uCB+ALTA)?0.:1e9; tb=13000.; } else { float a=(uCB-ro.y)/rd.y,b=(uCB+ALTA-ro.y)/rd.y; ta=max(min(a,b),0.); tb=min(max(a,b),13000.); }
  if(ta<tb){ float s=ta+3.,sp=ta; for(int i=0;i<190;i++){ if(inCloud(ro+rd*s)){ tc=sp; break; } sp=s; s+=max(10.,s*.020); if(s>tb) break; } }
  o=vec4(tc,0.,0.,1.); }`;
const FS = `${comun}
uniform highp sampler2D uChico; uniform vec3 uS,uM,uL,uAire,uTope; uniform float uCapa,uBajo,uBl,uSolT,uLejos,uT; out vec4 o;
float ruido(vec2 p){ return vnoise(p)*.55+vnoise(p*2.1+7.)*.3+vnoise(p*4.3+19.)*.15; }
vec3 tono(float k){ return k<.5?mix(uS,uM,k*2.):mix(uM,uL,k*2.-1.); }
vec3 nube(vec3 q,vec3 rd,float c,float t){ float e=max(4.,t*.006); vec2 ex=vec2(e,0.),ez=vec2(0.,e);
  float tx=ctopAt(q.xz+ex,cov(q.xz+ex))-ctopAt(q.xz-ex,cov(q.xz-ex)),tz=ctopAt(q.xz+ez,cov(q.xz+ez))-ctopAt(q.xz-ez,cov(q.xz-ez));
  vec3 n=normalize(vec3(-tx/(2.*e),1.,-tz/(2.*e))); float top=ctopAt(q.xz,c),hf=clamp((q.y-uCB)/(top-uCB+1.),0.,1.),pan=step(q.y,cbot(c)+5.); if(pan>.5) n=normalize(vec3(n.x*.5,-1.,n.z*.5));
  // la luz: lo que mira al sol, lo alto del copete, y la sombra que le hace el de al lado
  float som=0.; for(int i=1;i<5;i++){ float d=float(i)*float(i)*9.; vec3 w=q+n*4.+uSun*d; float cc=cov(w.xz); som+=clamp((ctopAt(w.xz,cc)-w.y)/30.,0.,1.)*(cc>.05?.25:0.); }
  float alt=clamp((q.y-uCB)/120.,0.,1.),k=-.10+.30*max(n.y,0.)+.62*max(dot(n,uSun),0.)+.34*alt; k*=1.-.60*som; if(pan>.5) k=.06+.30*(1.-c)+.16*lomo(q.xz/120.);
  // el filo: finita y contra el sol, la nube deja pasar la luz
  k+=uSolT*pow(max(dot(rd,uSun),0.),3.)*(1.-smoothstep(.05,.42,c))*.5;
  float g=(ruido(q.xz/9.+q.y*.13)-.5)*.10*(1.-smoothstep(300.,1600.,t)); k=clamp(k+g,0.,.999); k=floor(k*10.)/9.; return tono(k); }
void main(){ vec2 fc=gl_FragCoord.xy; vec3 rd=rayo(fc),ro=uCam; ivec2 ch=ivec2(floor(fc/${K}.-.5)),mx=textureSize(uChico,0)-1; float tn=-1.,tm=-1.;
  for(int j=-1;j<3;j++)for(int i=-1;i<3;i++){ float a=texelFetch(uChico,clamp(ch+ivec2(i,j),ivec2(0),mx),0).x; if(a>=0.){ tn=tn<0.?a:min(tn,a); tm=max(tm,a); } }
  vec4 r=vec4(0.); float abajo=step(rd.y,0.),capa=max(uCapa,uBajo);
  if(tn>=0.&&capa>0.){ float s=tn,sp=tn,tc=-1.; float tp=texelFetch(uChico,clamp(ivec2(fc/${K}.),ivec2(0),mx),0).x; for(int v=0;v<3&&tc<0.;v++){ if(v>0){ float w=v==1?tp:tm; if(w<s) continue; s=sp=w; }   // (el que le erro al copete de adelante sigue hasta el de atras: si no, quedaba un escalon negro)
   for(int i=0;i<32;i++){ if(inCloud(ro+rd*s)){ float a=sp,e=s; for(int k=0;k<5;k++){ float m=.5*(a+e); if(inCloud(ro+rd*m)) e=m; else a=m; } tc=e; break; } sp=s; s+=max(5.,s*.010); if(s>13000.) break; } }
    if(tc>=0.){ vec3 q=ro+rd*tc; float c=cov(q.xz),des=ruido(q.xz/14.); vec3 v=nube(q,rd,c,tc); float fd=1.-exp(-tc*.00030); fd=max(fd,smoothstep(5200.,10500.,tc)); v=mix(v,uAire,fd);
      // deshilachado: la nube finita se abre en hebras antes de cortarse
      float al=smoothstep(.03,.20,c+(des-.5)*.24); al=max(al,smoothstep(1500.,4000.,tc)); if(ro.y<uCB) al*=mix(.90,1.,smoothstep(.1,.5,c)); al=floor(al*4.+.5)/4.; al*=smoothstep(2.,26.,tc);
      // DESDE ABAJO, LO DE LEJOS SE ABRE HACIA EL HORIZONTE (25/12, el autor: "subí mucho y en el horizonte se ve como cuadrado, rotito"): al ras del
      // horizonte el rayo roza la capa y la busqueda gruesa la dejaba en escalones; ahi quedan el cielo y las sierras de atras
      if(uBajo>0.) al*=smoothstep(.012,.15,abs(rd.y)); r=vec4(v,1.)*al*capa; } }
  // EL AIRE LEJOS: abajo del horizonte el mar se pierde entre las nubes; arriba, la bruma tapa las sierras cuanto mas alto vas
  if(uCapa>0.){ float a=abajo>.5?smoothstep(4500.,12000.,(ro.y-uCB)/max(-rd.y,1e-4)):uLejos*(1.-smoothstep(.0,.40*max(uLejos,.05),rd.y))*.96; r+=vec4(uAire,1.)*a*uCapa*(1.-r.a); }
  // ADENTRO: gris claro con jirones que se vienen encima
  if(uBl>0.){ vec2 d=rd.xy/rd.z-vec2(0.,.02); float a=atan(d.y,d.x),l=log(length(d)+.05); float n=ruido(vec2(cos(a),sin(a))*2.6+vec2(l*1.3-uT*2.2,l*.7+uT*.4))*.6+ruido(vec2(a*1.9,l*2.4-uT*4.6)+31.)*.4;
    float al=clamp(uBl*1.15+(n-.5)*.5*(1.-uBl)*step(.001,uBl),0.,1.)*mix(.92,.96,uBl); vec3 v=tono(clamp(.60+(n-.5)*.9+rd.y*.25,0.,1.)); v=floor(v*26.+.5)/26.; r=vec4(v,1.)*al+r*(1.-al); }
  o=vec4(min(r.rgb,uTope*r.a),r.a); }`;

let cv = null, gl = null, est = 0, pC = null, pF = null, pS = null, tCl = null, tCh = null, fCh = null, ext = null; const U = {};   // est: 0 sin armar · 1 compilando · 2 listo · -1 la placa no puede
export const VOL = { ms: 0 };
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) { est = -1; return; }
  cv.addEventListener('webglcontextlost', () => { est = -1; });
  ext = gl.getExtension('KHR_parallel_shader_compile');
  const prog = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  pC = prog(FS_CL); pF = prog(FS_CH); pS = prog(FS); est = 1;
}
function termina() {
  if (ext && ![pC, pF, pS].every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) return;
  for (const p of [pC, pF, pS]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('nubes: ' + (gl.getProgramInfoLog(p) || gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' '))); est = -1; return; }
  const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const tex = (w, h, i, f, t, flt, wr) => { const x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.texImage2D(gl.TEXTURE_2D, 0, i, w, h, 0, f, t, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, flt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, flt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, x, 0); return [x, fb]; };
  let fb; [tCl, fb] = tex(CN, CN, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, gl.REPEAT); gl.viewport(0, 0, CN, CN); gl.useProgram(pC); gl.drawArrays(gl.TRIANGLES, 0, 3);
  [tCh, fCh] = tex(AN / K, AL / K, gl.R32F, gl.RED, gl.FLOAT, gl.NEAREST, gl.CLAMP_TO_EDGE);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { est = -1; return; }
  for (const p of [pF, pS]) { const u = {}; for (const k of ['uCloud', 'uChico', 'uCam', 'uSun', 'uRes', 'uInv', 'uNubes', 'uCB', 'uS', 'uM', 'uL', 'uAire', 'uTope', 'uCapa', 'uBajo', 'uBl', 'uSolT', 'uLejos', 'uT']) u[k] = gl.getUniformLocation(p, k); U[p === pF ? 'f' : 's'] = u; }
  est = 2;
}
/** Dibuja la capa. `n` = lo que dice `nubesAltas()`. false: todavia no esta (o la placa no puede), va la de siempre. */
export function nubesVolumen(n) {
  if (est === 0) arma(); if (est === 1) termina(); if (est !== 2) return false;
  if (n.capa <= 0 && n.blanco <= 0 && n.bajo <= 0) return true;
  const t0 = performance.now(), c = clima(), D = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height, I = D.inverse(), inv = [I.a * cw, I.b * cw, 0, I.c * ch, I.d * ch, 0, I.e, I.f, 1];
  const techo = ALTO.ENTRA_YA === ALTO.ENTRA_BAJO, aire = [0, 1, 2].map(i => c.b2[i] * .65 + c.ref[i] * .35), S = [-.55, .42, .55], sl = Math.hypot(...S);
  const B = TONO[c.nombre] || TONO.cloudy, A = c.antes && TONO[c.antes], tn = A && c.mezcla < 1 ? B.map((v, i) => A[i] + (v - A[i]) * c.mezcla) : B;
  const pone = u => { gl.uniform1i(u.uCloud, 0); gl.uniform3f(u.uCam, cam.x, cam.y, run.dist); gl.uniform3f(u.uSun, S[0] / sl, S[1] / sl, S[2] / sl); gl.uniform2f(u.uRes, AN, AL); gl.uniformMatrix3fv(u.uInv, false, inv); gl.uniform1f(u.uNubes, techo ? .45 : CIERRA[cfg.sky] ?? 0); gl.uniform1f(u.uCB, ALTO.NUBES - 60); };
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tCl);
  if (n.capa > 0 || n.bajo > 0) { gl.useProgram(pF); pone(U.f); gl.bindFramebuffer(gl.FRAMEBUFFER, fCh); gl.viewport(0, 0, AN / K, AL / K); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  gl.useProgram(pS); const u = U.s; pone(u); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tCh); gl.uniform1i(u.uChico, 1);
  gl.uniform3fv(u.uS, tn.slice(0, 3)); gl.uniform3fv(u.uM, tn.slice(3, 6)); gl.uniform3fv(u.uL, tn.slice(6)); gl.uniform3fv(u.uAire, aire); gl.uniform3fv(u.uTope, c.topeT); gl.uniform1f(u.uSolT, Math.min(1, c.sol)); gl.uniform1f(u.uCapa, n.capa); gl.uniform1f(u.uBajo, n.bajo); gl.uniform1f(u.uBl, n.blanco);
  gl.uniform1f(u.uLejos, Math.max(0, Math.min(1, (cam.y - ALTO.NUBES) / 260))); gl.uniform1f(u.uT, run.t % 3600);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, AN, AL); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, cw, ch); ctx.restore(); VOL.ms = performance.now() - t0; return true;
}

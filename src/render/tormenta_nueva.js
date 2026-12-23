// LA TORMENTA, CON VOLUMEN (23/12, el autor: "Mejora la tormenta las nubes de tormenta y demas"). Es el dibujo del FRENTE (systems/frente.js
// dice donde esta) y del cielo de cualquier vuelo con tormenta, con UPGRADE prendido; apagado, render/frente.js dibuja lo de siempre.
//
// UNA SOLA NUBE, de lejos a adentro: para cada pixel se busca donde el rayo toca la tormenta. Si pega arriba de la base, es la PARED: tres filas
// de torres, una detras de otra, con el labio oscuro abajo. Si pasa por debajo, da contra el TECHO, que se va en perspectiva hasta el horizonte con
// las cortinas de lluvia colgando. Al acercarse la pared el techo crece y te pasa por encima; no hay cambio de dibujo al cruzar.
//
// SOLO DIBUJO: a que distancia esta, la lluvia, el viento y la niebla del cruce los dicen los de siempre.
import { ctx, W, H, HOR, F } from './ctx.js';
import { cam, cfg } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { FRENTE, ALTO } from '../data/tuning.js';

const AN = 960, AL = 540;
export const TN = 512;
// LAS TORRES: cuanto mas lejos que la pared, cuanto suben sobre la base (m) y donde arranca su perfil
const FILAS = [[1100, 900, 5.3], [480, 600, 2.1], [0, 330, 0]];
// el perfil de arriba, igual aca y en la placa (aca dice si tapa el sol)
const perfil = (x, s) => Math.max(0, 0.5 + 0.27 * Math.sin(x / 610 + s) + 0.17 * Math.sin(x / 271 + s * 2.3) + 0.09 * Math.sin(x / 117 + s * 4.1));
// LA NUBE EN CADA CIELO: la panza, el cuerpo, lo que mira a la luz y el filo contra el sol
const TONO = {
  dusk: [.085,.075,.10, .25,.17,.19, .60,.33,.25, 1,.62,.28], dawn: [.12,.13,.17, .30,.29,.33, .66,.55,.53, 1,.82,.62], clear: [.10,.13,.17, .31,.36,.42, .76,.79,.81, 1,.96,.88],
  sun: [.09,.12,.16, .30,.365,.44, .77,.83,.88, 1,1,.97], cloudy: [.12,.14,.16, .29,.32,.35, .55,.59,.61, .72,.76,.77], storm: [.045,.058,.075, .25,.29,.335, .68,.75,.82, .60,.66,.71],
  night: [.045,.065,.12, .14,.19,.30, .34,.44,.62, .60,.72,.92] };
TONO.moon = TONO.night;

export const VS_PLACA = `#version 300 es
in vec2 p; void main(){ gl_Position=vec4(p,0.,1.); }`;
// el grano, una sola vez: r = copos redondos (coliflor), g = manchas anchas
export const FS_GRANO = `#version 300 es
precision highp float; precision highp int; out vec4 o;
vec2 h22(ivec2 q,int s){ uint n=uint(q.x)*374761393u^uint(q.y)*668265263u^uint(s)*2246822519u; n=(n^(n>>13))*1274126177u; n^=n>>16; return vec2(float(n&65535u),float((n>>16)*40503u&65535u))/65535.; }
float copo(vec2 p,int P,int s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); float d=1.; for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ ivec2 c=ivec2(x,y); vec2 r=vec2(c)+.15+.7*h22(((i+c)%P+P)%P,s)-f; d=min(d,dot(r,r)); } return 1.-min(1.,d*1.25); }
float man(vec2 p,int P,int s){ ivec2 i=ivec2(floor(p)); vec2 f=fract(p); f=f*f*(3.-2.*f); ivec2 a=(i%P+P)%P,b=(a+1)%P; return mix(mix(h22(a,s).x,h22(ivec2(b.x,a.y),s).x,f.x),mix(h22(ivec2(a.x,b.y),s).x,h22(b,s).x,f.x),f.y); }
void main(){ vec2 p=gl_FragCoord.xy/${TN}.; vec2 w=p+.018*vec2(man(p*12.,12,3)-.5,man(p*12.,12,4)-.5);
  float r=copo(w*5.,5,1)*.46+copo(w*11.,11,2)*.27+copo(w*23.,23,5)*.16+copo(w*47.,47,6)*.11, g=man(p*4.,4,7)*.5+man(p*9.,9,8)*.27+man(p*19.,19,9)*.15+man(p*41.,41,10)*.08; o=vec4(r,g,0.,1.); }`;
const FS = `#version 300 es
precision highp float; precision highp int; uniform sampler2D uTex; uniform mat3 uInv; uniform vec2 uCam,uSol; uniform float uD,uAlto,uAl,uT,uSolT,uDist; uniform vec3 uS,uM,uL,uF,uAire,uTope; uniform vec4 uRel[4]; out vec4 o;
vec2 tx(vec2 q){ return texture(uTex,q).rg; }
float perfil(float x,float s){ return max(0.,.5+.27*sin(x/610.+s)+.17*sin(x/271.+s*2.3)+.09*sin(x/117.+s*4.1)); }
vec3 tono(float k){ k=clamp(k,0.,1.); return k<.5?mix(uS,uM,k*2.):mix(uM,uL,k*2.-1.); }
// los copos de la pared: grandes, chicos y los de cerca (que aparecen al acercarse)
float bulto(vec2 q){ return tx(q/1250.).r*.74+tx(q/390.+.37).r*.20+tx(q/105.+.71).r*.06; }
vec3 tonos(vec3 c,float n,vec2 px){ ivec2 q=ivec2(px)&3; int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); float t=(float(B[q.y*4+q.x])+.5)/16.-.5; float l=max(dot(c,vec3(.30,.55,.15)),.001),k=max(floor(sqrt(l)*n+.5+t*.45),1.)/n; k*=k; return min(c*k/l,uTope); }
// EL RELAMPAGO ADENTRO: prende la nube desde un punto, y se cuela por donde es mas fina
float prende(vec2 a,float b){ float s=0.; for(int i=0;i<4;i++){ vec2 d=(a-uRel[i].xy)*vec2(1.,1.5); s+=uRel[i].z*exp(-dot(d,d)/uRel[i].w); } return s*max(.06,(b-.30)*3.2); }
void main(){ vec2 fc=gl_FragCoord.xy; vec3 s=uInv*vec3(fc.x/${AN}.,1.-fc.y/${AL}.,1.); vec2 a=vec2((s.x-${(W / 2).toFixed(1)})/${F.toFixed(1)},(${HOR.toFixed(1)}-s.y)/${F.toFixed(1)});
  if(a.y<-.02) discard; float e=max(a.y,.0012); vec4 r=vec4(0.);
  // LA PARED, de la fila de adelante a la de atras
  if(uD>1.) for(int i=2;i>=0;i--){ float atras=i==2?0.:i==1?480.:1100., sube=i==2?330.:i==1?600.:900., se=i==2?0.:i==1?2.1:5.3; float d=uD+atras, x=uCam.x+a.x*d, y=e*d-uAlto; if(r.a>.99) break;
    float px=d/${(F * 2).toFixed(1)}; vec2 q=vec2(x+se*900.,y-uT*(i==2?5.:2.)); float b=bulto(q), base=(tx(vec2(x/2100.+se,.3)).g-.5)*90.; if(y<base) continue;
    float top=sube*perfil(x,se)+(b-.55)*190., t=top-y; float cu=smoothstep(-px*1.2-3.,px*1.2+5.,t);
    // el velo que se le escapa por arriba: el cielo se ensucia antes de la nube
    float velo=(1.-cu)*.42*exp(-max(-t,0.)/(sube*.30))*smoothstep(.25,.65,tx(vec2(x/2600.,y/900.)+se).g); vec3 vc=mix(uM,uAire,.45);
    float g=max(px*2.,16.); vec2 n=vec2(bulto(q+vec2(g,0.))-bulto(q-vec2(g,0.)),bulto(q+vec2(0.,g))-bulto(q-vec2(0.,g)))/(2.*g)*170.;
    float h=clamp(y/max(top,60.),0.,1.), haciaSol=clamp((uSol.x-a.x)*.8,-1.,1.);
    float su=dot(-n,normalize(vec2(haciaSol,1.1))); float k=.12+.62*h*(1.35-.35*h)+.60*(b-.50)+.50*clamp(su,-.30,.60)*(.40+.60*h); k=mix(k,k*k*(3.-2.*k),.5*step(0.,k));
    // EL LABIO: abajo la nube se enrolla en capas anchas y oscuras, con un hilo de luz en cada escalon
    float lab=1.-smoothstep(25.,120.,y-base), ca=(y-base)/26.+tx(vec2(x/1300.,y/700.)).g*3.; float es=fract(ca); k=mix(k,.03+.24*smoothstep(.55,.95,es)*(1.-smoothstep(.95,1.,es))+.10*tx(vec2(x/800.,y/90.)).g,lab*.85);
    vec3 c=tono(k); c+=uF*uSolT*exp(-max(t,0.)/(14.+px*2.))*cu*(.20+.65*exp(-dot(a-uSol,a-uSol)*2.2))*(1.-lab);
    c+=vec3(.62,.72,.95)*prende(a,b); float aire=1.-exp(-d*.00012); c=mix(c,uAire,aire*(i==2?.55:.80));
    vec4 v=vec4(c,1.)*cu; v+=vec4(vc,1.)*velo*(1.-cu); r+=v*(1.-r.a); }
  // EL TECHO: la panza de la nube, en perspectiva, desde la pared hasta el horizonte
  if(r.a<.99){ float z=uAlto/e, x=uCam.x+a.x*z; float borde=uD>1.?smoothstep(uD-30.-uD*.02,uD+20.,z+(tx(vec2(x/700.,.6)).g-.5)*uD*.5):1.; vec2 p=vec2(x,uDist+z+uT*9.); float px=z/${(F * 2).toFixed(1)}*max(1.,1./(e*6.));
    vec2 q=p*vec2(1.,.72); float g=max(10.,min(px,160.)); vec2 qg=q-vec2(0.,g); float b=tx(q/980.).r*.55+tx(q/330.+.2).r*.30+tx(q/105.+.6).r*.15, b2=tx(qg/980.).r*.55+tx(qg/330.+.2).r*.30+tx(qg/105.+.6).r*.15;
    float an=tx(p/4200.).g; float k=.24+.75*(.52-b)+clamp((b2-b)/g*80.,-.24,.34)+1.5*(an-.48)+.9*(tx(p/1900.+.4).g-.48); vec3 c=tono(k*.90); c+=vec3(.62,.72,.95)*prende(a,1.-b)*.8;
    float le=1.-exp(-z*.00021); vec3 lejos=mix(mix(uS,uM,.9),uAire,.42); c=mix(c,lejos,le);
    // LAS CORTINAS DE LLUVIA: cuelgan de la base, torcidas por el viento; entre una y otra queda la franja clara del horizonte
    float zr=max(uD,0.)+900., xr=uCam.x+a.x*zr, yr=e*zr; float sh=tx(vec2((xr+yr*.35)/2300.+uT*.0016,.13)).g*.65+tx(vec2((xr+yr*.35)/640.-uT*.003,.55)).g*.35; float cor=smoothstep(.43,.62,sh)*(1.-smoothstep(uAlto*.8,uAlto*2.2,yr*.5));
    float hi=tx(vec2((xr+yr*.35)/92.,yr/1500.+uT*.55)).g; c=mix(c,mix(uS,uM,.42+.35*(hi-.5)),cor*mix(.38,.80,smoothstep(.55,.12,e))); c+=vec3(.55,.65,.9)*prende(a,.2)*cor*.35;
    float cl=(1.-smoothstep(0.,.11,e))*(1.-cor*.75); c=mix(c,mix(lejos,uAire*1.12,.65),cl*.55); r+=vec4(c,1.)*borde*(1.-r.a); }
  r*=uAl*smoothstep(-.02,.0,a.y); if(r.a<.004) discard; o=vec4(tonos(r.rgb/r.a,24.,fc)*r.a,r.a); }`;

let cv = null, gl = null, est = 0, pT = null, pS = null, tex = null, ext = null, U = null;   // est: 0 sin armar · 1 compilando · 2 listo · -1 la placa no puede
export const TORM = { ms: 0, activa: false };
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) { est = -1; return; }
  cv.addEventListener('webglcontextlost', () => { est = -1; });
  ext = gl.getExtension('KHR_parallel_shader_compile');
  const prog = f => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, VS_PLACA], [gl.FRAGMENT_SHADER, f]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); } gl.bindAttribLocation(p, 0, 'p'); gl.linkProgram(p); return p; };
  pT = prog(FS_GRANO); pS = prog(FS); est = 1;
}
function termina() {
  if (ext && ![pT, pS].every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) return;
  for (const p of [pT, pS]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('tormenta: ' + (gl.getProgramInfoLog(p) || '') + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); est = -1; return; }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, TN, TN, 0, gl.RGBA, gl.HALF_FLOAT, null);
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { est = -1; return; }
  gl.viewport(0, 0, TN, TN); gl.useProgram(pT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  U = {}; for (const k of ['uTex', 'uInv', 'uCam', 'uSol', 'uD', 'uAlto', 'uAl', 'uT', 'uSolT', 'uDist', 'uS', 'uM', 'uL', 'uF', 'uAire', 'uTope', 'uRel[0]']) U[k] = gl.getUniformLocation(pS, k);
  est = 2;
}
/** Se arma por adelantado cuando el vuelo va a tener tormenta: que no compile con la pared a la vista. */
export function preparaTormenta() { if (est === 0) arma(); else if (est === 1) termina(); }

const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
const rel = [];   // los relampagos de adentro: { x, y (en pantalla, sin giro), t0, rayo }
let techoA = 0, tPrev = -1, dPrev = 1e9, ult = null;
const altoBase = () => 60 + (FRENTE.BASE - 60) * Math.exp(-Math.max(0, cam.y) / 260);   // de la camara a la panza: subiendo se acerca, pero no se atraviesa (eso lo hace la capa de nubes)
/** Un rayo fino que cae de la pared al horizonte. */
function rayoLejos(x, y0) { const p = [[x, y0]]; let cx = x; for (let y = y0; y < HOR - 1;) { y = Math.min(HOR - 1, y + 2 + Math.random() * 4); cx += (Math.random() - 0.5) * 5; p.push([cx, y]); } return p; }

/** Dibuja la tormenta. `rayos`: los que caen ahora (systems/tormenta.js, los pasa game.js).
 *  false: no esta lista o la placa no puede, va la de siempre. */
export function drawTormentaNueva(rayos = [], sol = null) {
  const fr = run.frente, arriba = 1 - suave((cam.y - (ALTO.NUBES - 90)) / 80), dentro = !!(fr && fr.adentro) || (cfg.sky === 'storm' && !(fr && fr.muro != null));
  const t = performance.now() / 1000, dt = tPrev < 0 ? 0 : Math.min(0.1, t - tPrev); tPrev = t;
  if (dentro && (dPrev < 60 || !fr)) techoA = 1; else techoA += ((dentro ? 1 : 0) - techoA) * Math.min(1, dt * 1.5);
  const muro = fr && fr.muro != null ? Math.max(1.5, fr.muro) : null; dPrev = muro === null ? 1e9 : muro;
  const al = (muro !== null ? suave((FRENTE.VISTA - muro) / 900) : techoA) * (muro !== null ? 1 : arriba);
  TORM.activa = false; ult = null; if (est === -1) return false;
  if (al <= 0.01) { if (fr || cfg.sky === 'storm') preparaTormenta(); rel.length = 0; return est === 2; }
  preparaTormenta(); if (est !== 2) return false;
  const t0 = performance.now(), c = clima(), h = altoBase(), D = ctx.getTransform(), I = D.inverse(), cw = ctx.canvas.width, ch = ctx.canvas.height;
  // LOS RELAMPAGOS: mas seguido cuanto mas cerca; uno de cada tres baja al agua por adentro de la lluvia
  const yB = muro === null ? 20 : Math.max(-20, HOR - h * F / muro);
  if (muro !== null && al > 0.15 && rel.length < 3 && Math.random() < dt * (0.3 + 1.1 * al)) { const x = 30 + Math.random() * (W - 60), cae = Math.random() < 0.34 && HOR - yB > 8; rel.push({ x, y: yB - (cae ? 2 : Math.random() * Math.min(60, 420 * F / (muro + 400))), t0: t, r: 0.012 + Math.random() * 0.03 + 30 / (muro + 300), rayo: cae ? rayoLejos(x, yB) : null }); }
  for (let i = rel.length - 1; i >= 0; i--) if (t - rel[i].t0 > 0.55) rel.splice(i, 1);
  const golpe = q => (q < 0.08 ? 1 : q < 0.16 ? 0.25 : q < 0.24 ? 0.85 : Math.max(0, 1 - (q - 0.24) / 0.3)), R = new Float32Array(16).fill(0); for (let i = 0; i < 4; i++) R[i * 4 + 3] = 1;
  let n = 0; const pon = (x, y, a, r) => { if (n < 4) { R.set([(x - W / 2) / F, (HOR - y) / F, a, r], n * 4); n++; } };
  for (const r of rayos) if (r.a > 0.03) pon(r.tronco[0][0], Math.max(4, r.tronco[0][1]), r.a * 0.75, 0.22);
  for (const r of rel) pon(r.x, r.y, golpe(t - r.t0) * 0.6, r.r);
  const B = TONO[c.nombre] || TONO.cloudy, A = c.antes && TONO[c.antes], tn = A && c.mezcla < 1 ? B.map((v, i) => A[i] + (v - A[i]) * c.mezcla) : B;
  gl.viewport(0, 0, AN, AL); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pS); gl.uniform1i(U.uTex, 0); gl.uniformMatrix3fv(U.uInv, false, [I.a * cw, I.b * cw, 0, I.c * ch, I.d * ch, 0, I.e, I.f, 1]);
  gl.uniform2f(U.uCam, cam.x, cam.y); const so = sol ? [(sol.x - W / 2) / F, (HOR - sol.y) / F] : [0, 0.6]; gl.uniform2f(U.uSol, ...so); gl.uniform1f(U.uD, muro === null ? 0 : muro); gl.uniform1f(U.uAlto, h); gl.uniform1f(U.uAl, al); gl.uniform1f(U.uT, run.t % 3600);
  gl.uniform1f(U.uSolT, sol ? Math.min(1, c.sol) : 0); gl.uniform1f(U.uDist, run.dist % 71400);
  gl.uniform3fv(U.uS, tn.slice(0, 3)); gl.uniform3fv(U.uM, tn.slice(3, 6)); gl.uniform3fv(U.uL, tn.slice(6, 9)); gl.uniform3fv(U.uF, tn.slice(9)); gl.uniform3fv(U.uAire, [0, 1, 2].map(i => c.b2[i] * 0.6 + tn[3 + i] * 0.4)); gl.uniform3fv(U.uTope, c.topeT); gl.uniform4fv(U['uRel[0]'], R);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, cw, ch); ctx.restore();
  // los rayos de lejos, finos, con su resplandor
  for (const r of rel) if (r.rayo) { const g = golpe(t - r.t0) * al; if (g < 0.05) continue; ctx.save(); ctx.lineJoin = 'round'; ctx.beginPath(); r.rayo.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#7f9cff'; for (const [w, k] of [[5, 0.10], [2.4, 0.22]]) { ctx.globalAlpha = g * k; ctx.lineWidth = w; ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = g; ctx.strokeStyle = '#eef3ff'; ctx.lineWidth = 0.6; ctx.stroke(); ctx.restore(); }
  ult = { muro, h, al }; TORM.activa = true; TORM.ms = performance.now() - t0; return true;
}
/** ¿La tormenta tapa el sol? 0..1 (render/frente.js `solTapado`). */
export function tapaTormenta(sol) {
  if (!ult || !sol) return 0; if (ult.muro === null) return ult.al;
  const ax = (sol.x - W / 2) / F, e = (HOR - sol.y) / F; let t = 0;
  for (const [atras, sube, s] of FILAS) { const d = ult.muro + atras; t = Math.max(t, suave(((ult.h + sube * perfil(cam.x + ax * d, s) - e * d) * F / d + 3) / 9)); }
  return t * ult.al;
}

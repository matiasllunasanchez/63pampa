// LA OLA GIGANTE (23/12, UPGRADE, pieza `mar`; el autor: "el efecto de la ola gigante es raro, mejorala por favor tiene que ser EPICA, cuando subo
// es como que se agacha o se achica"). SOLO DIBUJO: donde esta, cuanto mide la que choca y cuando se la descubre lo dice systems/collision.js.
//
// LA FORMA. De lejos se la dibuja mas alta que en la perspectiva de verdad (una ola de 27 m a 300 m son diez pixeles). Antes esa altura se
// multiplicaba por "cuanto te falta para pasarla": subias y la ola se encogia. Ahora depende SOLO de lo cerca que esta; al subir se corre un poco
// para abajo, como todo lo que tenes adelante, y recien en los ultimos metros el filo baja al de verdad: la pasas raspando, con ella abajo.
// LA CARA. Agua que trepa en estrias por una pared hueca, vetas de espuma, tramos del labio que ya se derraman, la cresta fina que deja pasar la
// luz (y se prende con el relampago), el rocio que le arranca el viento y la espuma del pie.
import { ctx, H, HOR } from './ctx.js';
import { cam } from '../core/state.js';
import { run } from '../core/run.js';
import { clima } from './climas_nuevos.js';
import { VS_PLACA, FS_GRANO, TN } from './tormenta_nueva.js';

const AN = 960, AL = 540, N = 56;
export const GIG = { PX: 66, NACE: 6, SUBO: 0.42, REAL: 24, FALSA: 150, ALTO_DESDE: 10, ALTO_EN: 60, ms: 0, t: -1 };
/** ¿Se pinto en este cuadro? (render/noche.js: la franja oscura del horizonte no se le pinta encima) */
export const gigPintada = () => performance.now() - GIG.t < 60;
const suave = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
/** El filo en pantalla: `real` (la `y` de la perspectiva de verdad) → la que se dibuja. */
export function filoGigante(real, x, z, o, crece) {
  const alta = 1 - suave((cam.y - o.hMax - GIG.ALTO_DESDE) / GIG.ALTO_EN), c = suave(crece);   // (muy arriba se la ve como es: desde el aire)
  const lomo = 1 + 0.10 * Math.sin(x * 0.0085 + o.ph) + 0.07 * Math.sin(x * 0.023 + o.ph * 2.1 + run.t * 0.10) + 0.03 * Math.sin(x * 0.061 + run.t * 0.5);
  const lejos = HOR - (GIG.NACE + (GIG.PX - GIG.NACE) * c) * lomo + Math.max(0, cam.y - 8) * GIG.SUBO * c;
  return Math.min(real, real + (lejos - real) * suave((z - GIG.REAL) / (GIG.FALSA - GIG.REAL)) * alta);
}

const VS = `#version 300 es
in vec4 a; in vec2 b; out vec4 v; void main(){ gl_Position=vec4(a.xy,0.,1.); v=vec4(a.zw,b); }`;   // v: x del mundo, altura (0 pie · 1 filo · 2 fin del rocio), alto en m, px por m
const FS = `#version 300 es
precision highp float; precision highp int; in vec4 v; uniform sampler2D uTex; uniform float uT,uRev,uFg,uZ,uAl; uniform vec3 uHondo,uCuerpo,uEsp,uAire; out vec4 o;
vec2 tx(vec2 q){ return texture(uTex,q).rg; }
float dith(){ ivec2 q=ivec2(gl_FragCoord.xy)&3; int B[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5); return (float(B[q.y*4+q.x])+.5)/16.; }
void main(){ float x=v.x, h=v.y, Hm=v.z, y=h*Hm, t=uT, d=dith();
  // DONDE EL LABIO YA ROMPE: tramos anchos que se corren despacio
  float ro=smoothstep(.47,.60,tx(vec2(x/900.+t*.006,.31)).g*.7+tx(vec2(x/260.-t*.010,.77)).g*.3);
  if(h>1.){ // EL ROCIO: el viento se lo arranca al filo y lo tira para atras
    float u=h-1., px=1./max(1.,v.w), xw=x-u*55.*(.4+min(1.,40.*px)); float al=pow(clamp((tx(vec2(xw/210.-t*.05,.41)).g-.36)*3.2,0.,1.),1.4)*(.45+.55*ro)+.16*smoothstep(.45,.62,tx(vec2(xw/33.-t*.16,.13)).g);   // cuanto sube cada penacho
    float jir=tx(vec2(xw/44.-t*.10,u*1.3-t*.32)).g*.55+tx(vec2(xw/13.-t*.2,u*3.2-t*.75)).g*.45; float den=smoothstep(al,al*.15,u+(jir-.5)*.55*al)*smoothstep(.34,.58,jir+.18*(1.-u/max(al,.02)));
    den*=mix(.25,1.,uRev); float ce=smoothstep(170.,45.,uZ); den*=mix(1.,smoothstep(.42,.66,tx(vec2(xw/11.-t*.5,u*5.-t*1.3)).g)*.75,ce); float a=smoothstep(.08,.9,den)*mix(.85,.5,ce); if(a<=d*.55) discard; vec3 c=uEsp*(.62+.7*uFg)*(.55+.9*jir); a=min(.92,a)*uAl; o=vec4(min(c,vec3(1.))*a,a); return; }
  float pa=tx(vec2(x/70.,.2+t*.05)).g*.6+tx(vec2(x/19.,.7-t*.12)).g*.4; if(y<(pa-.30)*min(9.,Hm*.10)) discard;   // el pie no es una regla
  float ce=smoothstep(210.,50.,uZ);   // de cerca, el grano fino
  // LA PARED HUECA: abajo tendida, arriba a pique; las estrias trepan y se vuelcan hacia adelante
  float cur=h*h, xs=x+18.*sin(x*.013+h*2.2)*h; vec2 q=vec2(xs/150.,y/520.-t*.085);
  float es=tx(q).g*.55+tx(q*vec2(2.7,1.9)+.3).g*.30+tx(q*vec2(7.,3.3)+.6).g*.15; float es2=tx(q+vec2(.018,.0)).g*.55+tx((q+vec2(.018,0.))*vec2(2.7,1.9)+.3).g*.30+tx((q+vec2(.018,0.))*vec2(7.,3.3)+.6).g*.15;
  es=mix(es,tx(vec2(xs/34.,y/60.-t*.55)).g*.6+tx(vec2(xs/9.,y/21.-t*1.2)).g*.4,ce*.42); es2=mix(es2,tx(vec2(xs/34.+.03,y/60.-t*.55)).g*.6+tx(vec2(xs/9.+.05,y/21.-t*1.2)).g*.4,ce*.42);
  float lomo=tx(vec2(xs/620.,y/900.-t*.02)).g; float luz=(es-es2)*5.5+(lomo-.5)*1.5;
  // EL COLOR: negro al pie, y hacia el filo el agua es cada vez mas fina y deja pasar la luz de atras
  float fino=smoothstep(.34,1.,h+(es-.5)*.35); vec3 c=mix(uHondo*.30,uCuerpo*.70,smoothstep(.0,.80,h)); c+=uCuerpo*vec3(.80,1.55,1.45)*fino*fino*(1.25+1.1*luz); c*=1.+clamp(luz*1.4,-.62,1.);
  c+=vec3(.20,.42,.46)*uFg*fino*(.55+.7*es)+uCuerpo*uFg*.5*h;
  float sombra=smoothstep(.70,.90,h)*(1.-smoothstep(.93,.985,h))*(1.-ro); c*=1.-.45*sombra;                    // debajo del labio que cuelga
  // LAS VETAS DE ESPUMA: la red que queda de la ola anterior, estirada por la pared
  vec2 w=vec2(xs/64.,y/150.-t*.14)+(tx(vec2(xs/210.,y/300.-t*.05)).rg-.5)*.55; float ve=1.-abs(tx(w*.42).g*2.-1.), ve2=1.-abs(tx(w*1.05+.4).g*2.-1.);
  float red=smoothstep(.72,.97,ve)*.80+smoothstep(.80,.98,ve2)*.55; float ve3=1.-abs(tx(vec2(xs/17.,y/24.-t*.40)+(tx(vec2(xs/40.,y/50.-t*.2)).rg-.5)*.5).g*2.-1.); red=max(red,smoothstep(.76,.97,ve3)*ce*.95);
  red*=(.35+.65*smoothstep(.40,.62,tx(vec2(xs/330.,y/420.-t*.03)+.2).g))*(.45+.55*h);
  // LO QUE SE DERRAMA: cascadas que bajan del labio roto, con el borde deshilachado; y el labio, siempre
  float baja=ro*(.20+.62*tx(vec2(xs/120.,.5)).g)+.018; float hil=tx(vec2(xs/38.,y/210.+t*.22)).g*.6+tx(vec2(xs/13.,y/90.+t*.40)).g*.4; hil=mix(hil,tx(vec2(xs/9.,y/40.+t*.9)).g*.6+tx(vec2(xs/3.4,y/17.+t*1.5)).g*.4,ce*.5); float cas=smoothstep(baja*1.25,baja*.15,(1.-h)+(.5-hil)*baja*1.5);
  vec2 gw=vec2(xs,y)+(tx(vec2(xs/60.,y/60.-t*.3)).rg-.5)*14.; float gr=tx(gw/52.+vec2(0.,-t*.22)).r*.6+tx(gw/19.+vec2(.3,-t*.5)).r*.4; float hu=1.-abs(tx(gw/30.+vec2(.1,-t*.3)).g*2.-1.); cas*=mix(1.,smoothstep(.34,.60,gr)*(1.-.75*smoothstep(.80,.97,hu)),ce*smoothstep(1.,.90,h+.06*gr));   // de cerca la espuma es crespa, con agujeros
  cas=max(cas*(.55+.75*hil),smoothstep(1.-max(.030,2.6/max(1.,Hm*v.w)),1.,h)*(.75+.25*ro));
  float pie=(1.-smoothstep(.0,.15,h-(pa-.30)*.10+(hil-.5)*.14))*(.55+.8*es);                                                // hierve al pie
  float e=clamp(max(max(red*.85,cas),pie*.9),0.,1.); float eb=floor(e*5.+.25+.5*d)/5.; vec3 esp=uEsp*(.46+.34*h+.45*(hil-.45)+.75*uFg)*mix(1.,.30+1.35*gr,ce); c=mix(c,esp,eb*.92);
  // LA DISTANCIA, y antes de descubrirla: solo la mole negra
  c=mix(c,uAire,(1.-exp(-uZ*.00060))*.45); c=mix(mix(uHondo*.34,uAire,.10+.06*h)+esp*.35*smoothstep(.985,1.,h),c,uRev);
  float l=max(dot(c,vec3(.3,.55,.15)),.001), k=max(floor(sqrt(l)*30.+.5+(d-.5)*.55),1.)/30.; k*=k; c=min(c*k/l,vec3(1.)); o=vec4(c*uAl,uAl); }`;

let cv = null, gl = null, est = 0, pT = null, pS = null, U = null, buf = null, vao = null; const V = new Float32Array((N * 2) * 6 * 6);
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL; gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) { est = -1; return; }
  cv.addEventListener('webglcontextlost', () => { est = -1; });
  const prog = (vs, fs, at) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); gl.attachShader(p, q); } at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return p; };
  pT = prog(VS_PLACA, FS_GRANO, ['p']); pS = prog(VS, FS, ['a', 'b']); est = 1;
}
function termina() {
  const ext = gl.getExtension('KHR_parallel_shader_compile'); if (ext && ![pT, pS].every(p => gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR))) return;
  for (const p of [pT, pS]) if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn('ola gigante: ' + (gl.getProgramInfoLog(p) || '') + gl.getAttachedShaders(p).map(s => gl.getShaderInfoLog(s)).join(' ')); est = -1; return; }
  const tex = gl.createTexture(), fb = gl.createFramebuffer(), b0 = gl.createBuffer(), v0 = gl.createVertexArray();
  gl.bindVertexArray(v0); gl.bindBuffer(gl.ARRAY_BUFFER, b0); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, TN, TN, 0, gl.RGBA, gl.HALF_FLOAT, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) { est = -1; return; }
  gl.viewport(0, 0, TN, TN); gl.useProgram(pT); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb);
  gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.REPEAT], [gl.TEXTURE_WRAP_T, gl.REPEAT]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, V.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
  U = {}; for (const k of ['uTex', 'uT', 'uRev', 'uFg', 'uZ', 'uAl', 'uHondo', 'uCuerpo', 'uEsp', 'uAire']) U[k] = gl.getUniformLocation(pS, k); est = 2;
}
/** ¿Esta lista? La primera vez la manda a armar (con la ola todavia en el horizonte) y mientras tanto va la de siempre. */
export function gigNueva() { if (est === 0) arma(); else if (est === 1) termina(); return est === 2; }

/** La pinta. `tops`/`bots`: el filo y el pie en pantalla (mismas columnas), con `wx` del mundo; `k`: pixeles por metro; `rev`: 0 mole negra … 1 descubierta. */
export function pintaGigante(tops, bots, z, k, rev, fg) {
  const t0 = performance.now(), T = ctx.getTransform(), cw = ctx.canvas.width, ch = ctx.canvas.height, c = clima(); let n = 0;
  const pon = (x, y, wx, v, Hm) => { const X = (T.a * x + T.c * y + T.e) / cw * 2 - 1, Y = 1 - (T.b * x + T.d * y + T.f) / ch * 2; V[n++] = X; V[n++] = Y; V[n++] = wx; V[n++] = v; V[n++] = Hm; V[n++] = k; };
  const M = Math.min(tops.length - 1, N);
  for (let i = 0; i < M; i++) {
    const a = tops[i], b = tops[i + 1], pa = Math.min(H + 60, bots[i].y), pb = Math.min(H + 60, bots[i + 1].y), ha = Math.max(1, bots[i].y - a.y), hb = Math.max(1, bots[i + 1].y - b.y), Ha = ha / k, Hb = hb / k, va = 1 - (pa - a.y) / ha, vb = 1 - (pb - b.y) / hb, ra = 5 + Math.min(70, ha * 0.42), rb = 5 + Math.min(70, hb * 0.42);
    pon(a.x, pa, a.wx, va, Ha); pon(b.x, pb, b.wx, vb, Hb); pon(a.x, a.y, a.wx, 1, Ha); pon(a.x, a.y, a.wx, 1, Ha); pon(b.x, pb, b.wx, vb, Hb); pon(b.x, b.y, b.wx, 1, Hb);
    pon(a.x, a.y, a.wx, 1.0001, Ha); pon(b.x, b.y, b.wx, 1.0001, Hb); pon(a.x, a.y - ra, a.wx, 2, Ha); pon(a.x, a.y - ra, a.wx, 2, Ha); pon(b.x, b.y, b.wx, 1.0001, Hb); pon(b.x, b.y - rb, b.wx, 2, Hb);
  }
  gl.viewport(0, 0, AN, AL); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(pS); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, V.subarray(0, n));
  gl.uniform1i(U.uTex, 0); gl.uniform1f(U.uT, run.t % 3600); gl.uniform1f(U.uRev, rev); gl.uniform1f(U.uFg, Math.min(1, fg)); gl.uniform1f(U.uZ, z); gl.uniform1f(U.uAl, 1); gl.uniform3fv(U.uHondo, c.hondo); gl.uniform3fv(U.uCuerpo, c.cuerpo); gl.uniform3fv(U.uEsp, c.esp.map(v => v / Math.max(...c.esp))); gl.uniform3fv(U.uAire, c.b2);
  gl.drawArrays(gl.TRIANGLES, 0, n / 6);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, 0, 0, cw, ch); ctx.restore(); GIG.t = performance.now(); GIG.ms = GIG.t - t0;
}

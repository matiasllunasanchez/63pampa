// EL BALDAZO DE LA NUBE (25/12/2026, el autor: "cuando va a las nubes a sacarse el salitre tiene que haber MUCHA agua como casi baldaso a la
// cabina… Hoy hay un par de gotita"). El agua de la nube cae ENTERA sobre el vidrio, una vez: pega de arriba en un instante, corre en cortinas que
// doblan lo que hay atras, el viento la abre desde el centro y se va por los costados llevandose la sal (`run.sal` baja con ella: systems/salitre.js).
//
// ES UN PREMIO, NO UN CASTIGO: tapa mas que las gotas de siempre, pero el centro queda limpio a los ~0,7 s y todo a los ~2,3 s. No toca nada del juego.
// Va en la placa, en un lienzo propio que solo trabaja mientras cae. Sin WebGL2 queda el lavado de siempre (render/salitre.js).
import { ctx, cv as pantalla, W, H } from './ctx.js';
import { run } from '../core/run.js';
import { nocheDe } from './noche.js';
import { cfg } from '../core/state.js';

// (25/12) `uM` = EL AGUA PARTIDA (render/cruce.js): la misma agua, que llena todo de una y se abre del centro a los costados, PARTIDO.RAPIDO veces mas rapido
const PARTIDO = { RAPIDO: 2.6, ESPERA: 0.03 };
const DURA = 2.6, AN = W * 2, AL = H * 2;
const VERT = `#version 300 es
in vec2 aP; out vec2 vP; void main(){ vP=vec2(aP.x*.5+.5,.5-aP.y*.5); gl_Position=vec4(aP,0.,1.); }`;
const FRAG = `#version 300 es
precision highp float; precision highp int; in vec2 vP; out vec4 o; uniform float uT,uLuz,uS,uM; uniform sampler2D uE;
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float((n^(n>>16))&0xffffffu)/16777215.; }
float rv(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); ivec2 a=ivec2(i); return mix(mix(h2(a),h2(a+ivec2(1,0)),f.x),mix(h2(a+ivec2(0,1)),h2(a+ivec2(1,1)),f.x),f.y); }
// cuanta agua hay en un punto del vidrio (0 = seco)
float agua(vec2 p){
  float x=p.x*1.78, lado=p.x-.5, cae=uT*2.4-uT*uT*.32;
  // corre para abajo y el viento la abre hacia los costados
  vec2 q=vec2(x-lado*uT*.55, p.y);
  float tw=rv(vec2(q.x*2.2+uS,q.y*1.3-cae*.8))-.5; q.x+=tw*.16;
  float a=rv(vec2(q.x*7.+uS,q.y*1.5-cae*1.7)), b=rv(vec2(q.x*19.+uS*3.,q.y*2.6-cae*2.9)), c=rv(vec2(q.x*46.,q.y*5.-cae*4.6));
  float chorro=a*.55+b*.30+c*.15;
  // EL FRENTE: baja en un sexto de segundo, con lenguas que se adelantan
  float fr=uT/.17*1.25-.25+uM*2.+(rv(vec2(x*5.+uS,3.))-.5)*.55+(rv(vec2(x*17.,9.+uS))-.5)*.18, m=smoothstep(0.,.10,fr-p.y);
  // SE ABRE desde el centro, con el borde roto por los chorros
  float d=mix(length(vec2(lado/.50,(p.y-.44)/.52)),abs(lado)/.46+(rv(vec2(p.y*5.+uS+step(.5,p.x)*7.3,uT*3.))-.5)*.20+(rv(vec2(p.y*17.+step(.5,p.x)*3.7,uS))-.5)*.08,uM), ab=mix(0.,.35*smoothstep(.02,.4,uT),uM)+.80*smoothstep(.18,.80,uT)+.22*smoothstep(.8,2.4,uT);
  m*=smoothstep(-.08,.18,d-ab+(chorro-.5)*.55*smoothstep(.1,.5,ab));
  // y lo de los costados se escurre: se corta de arriba para abajo y se afina
  float fin=smoothstep(1.0,2.45,uT); m*=smoothstep(-.12,.20,p.y-fin*1.45+.28+(a-.5)*.7);
  return m*(.30+1.05*chorro)-.13-.34*fin;
}
void main(){
  vec2 e=vec2(1./480.,1./270.); float t=agua(vP); if(t<=.004){ o=vec4(0.); return; }
  vec2 g=vec2(agua(vP+vec2(e.x,0.))-t,agua(vP+vec2(0.,e.y))-t); float n=length(g);
  vec3 N=normalize(vec3(-g*17.,1.));
  // LO DE ATRAS, doblado por el agua y un poco mas claro donde es gruesa
  vec2 u=clamp(vP+N.xy*.095+vec2(0.,-.018*t),.002,.998); vec3 c=texture(uE,u).rgb*.5+texture(uE,clamp(u+vec2(.004,.012),.002,.998)).rgb*.3+texture(uE,clamp(u-vec2(.004,.012),.002,.998)).rgb*.2;
  vec3 cielo=vec3(.66,.76,.80)*uLuz; c=mix(c,cielo,.10+.20*smoothstep(.1,.8,t));
  // la luz viene de arriba: los cantos que la miran brillan, los de abajo se oscurecen
  float br=dot(N.xy,normalize(vec2(-.45,-.9))); c*=1.-.58*smoothstep(.06,.75,-br); c+=vec3(.80,.90,.95)*uLuz*smoothstep(.22,.85,br)*.75;
  // LA ESPUMA: blanca al pegar, y despues solo en hebras y en el borde que se rompe
  float cx=vP.x+(rv(vec2(vP.x*9.,vP.y*3.-uT*5.))-.5)*.05, eb=rv(vec2(cx*95.,vP.y*7.-uT*17.))*.5+rv(vec2(cx*210.,vP.y*16.-uT*34.))*.3+rv(vec2(cx*430.,vP.y*60.-uT*90.))*.2;
  float borde=1.-smoothstep(.0,.10,t), golpe=1.-smoothstep(.12,.62,uT);
  float es=max(borde*.8*smoothstep(.38,.62,eb),golpe*smoothstep(.40,.66,eb*.75+t*.28)); es=max(es,smoothstep(.40,.75,t)*smoothstep(.54,.72,eb)*.6);
  c=mix(c,vec3(.93,.97,.98)*uLuz,es*.8);
  float al=smoothstep(.004,.05,t)*(.94-.10*smoothstep(1.2,2.3,uT)); o=vec4(min(c,vec3(1.))*al,al);
}`;
let gl = null, cv = null, U = null, roto = false, esc = null, eg = null, tex = null, t = -1, tAntes = 0, pared = 0, visto = -9, sem = 0, partido = 0;
function arma() {
  cv = document.createElement('canvas'); cv.width = AN; cv.height = AL;
  gl = cv.getContext('webgl2', { alpha: true, antialias: false, depth: false, premultipliedAlpha: true });
  if (!gl) { roto = true; return; }
  cv.addEventListener('webglcontextlost', () => { roto = true; });
  const sh = (k, s) => { const x = gl.createShader(k); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) { console.error('baldazo: ' + gl.getShaderInfoLog(x)); roto = true; } return x; };
  const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG)); gl.linkProgram(p);
  if (roto || !gl.getProgramParameter(p, gl.LINK_STATUS)) { roto = true; return; }
  gl.useProgram(p); U = { T: gl.getUniformLocation(p, 'uT'), L: gl.getUniformLocation(p, 'uLuz'), S: gl.getUniformLocation(p, 'uS'), M: gl.getUniformLocation(p, 'uM') };
  const b = gl.createBuffer(), a = gl.getAttribLocation(p, 'aP'); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  esc = document.createElement('canvas'); esc.width = W; esc.height = H; eg = esc.getContext('2d', { alpha: false });
}
/** Prepararlo antes de que haga falta (hay sal en el vidrio): armar la placa en el cuadro del golpe seria un tiron. */
export function preparaBaldazo() { if (!gl && !roto) arma(); }
export function baldazoSeco() { t = -1; partido = 0; visto = run.baldeT; }
/** EL AVION PARTIO UNA COLUMNA: el vidrio entero de agua un instante, y se abre. Si ya caia el baldazo de la nube, sigue ese. */
export function partirVidrio() { if (t >= 0 && !partido) return; preparaBaldazo(); if (roto) return; t = -PARTIDO.ESPERA; partido = 1; sem = Math.random() * 50; }
/** Lo dibuja, si esta cayendo. El reloj es de pared (la concentracion no lo estira sobre la vista), quieto en la pausa. */
export function drawBaldazo() {
  const ahora = performance.now() / 1000, dt = run.t === tAntes ? 0 : Math.min(0.05, Math.max(0, ahora - pared)); pared = ahora; tAntes = run.t;
  if (run.baldeT !== visto) { visto = run.baldeT; if (run.baldeT >= 0) { t = 0; partido = 0; sem = (run.baldeT * 7.3) % 50; } else if (!partido) t = -1; } else if (t >= 0 || partido) t += dt * (partido ? PARTIDO.RAPIDO : 1);
  if (t < 0) return; if (t > DURA) { t = -1; partido = 0; return; }
  preparaBaldazo(); if (roto) { t = -1; return; }
  eg.imageSmoothingEnabled = true; eg.drawImage(pantalla, 0, 0, pantalla.width, pantalla.height, 0, 0, W, H);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, esc);
  gl.viewport(0, 0, AN, AL); gl.uniform1f(U.T, Math.max(0.02, t)); gl.uniform1f(U.L, nocheDe(cfg.sky) ? 0.42 : 1); gl.uniform1f(U.S, sem); gl.uniform1f(U.M, partido); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const sm = ctx.imageSmoothingEnabled; ctx.imageSmoothingEnabled = true; ctx.drawImage(cv, 0, 0, W, H); ctx.imageSmoothingEnabled = sm;
}

// EL EDIFICIO DE PUERTO ARGENTINO, CON LUZ (25/12). La malla es la de siempre (assets/mallas/bv_terminal.js, no se toca): aca se le agrega
//   · LA SOMBRA PROPIA: una foto de profundidad vista desde el sol, hecha UNA vez (ni el sol ni el edificio se mueven)
//   · EL RINCON: cuanto hay alrededor de cada punto (cubitos borroneados en una textura 3D): aleros, esquinas y el pie se apagan
//   · EL MATERIAL segun su color: revoque sucio, chapa acanalada que brilla, vidrio que refleja el cielo y se prende de noche, bolsas
//   · EL PISO: su sombra larga, la mancha donde apoya y la luz que cae de las ventanas
// y, para todo lo demas de la base, una sombra barata: un solo dibujo para todos. Lo llama base3d.js, solo con UPGRADE.
import * as mundo from './mundo.js';
import { LZ, LUZ_GLSL, SOMBRA, ALARGA } from './luz3d.js';
const THREE = window.THREE || null;
const FOTO = 640, CUBO = 0.3, AIRE = 1.5;        // px de la foto del sol; lado de un cubito y margen, en unidades de la malla
export const VE_SOMBRA = 1500;                   // m: mas lejos, el piso no lleva sombras
const R = { m: null, piso: null, clave: '', cosas: null };
// que es cada color de la malla (tools/blender/modelos_base_viva.py bv_terminal): 1 chapa · 2 vidrio · 3 oscuro · 4 bolsas
const QUE = { '83402f': 1, '6a3428': 1, '6f5a44': 1, '6f9199': 2, 'b9d2d4': 2, '2a2f31': 3, '8a7c58': 4, 'a4956e': 4 };
const hex = (c, i) => [0, 1, 2].map(k => Math.round(c[i + k] * 255).toString(16).padStart(2, '0')).join('');

/** La foto desde el sol: cuanto avanza hacia el lo mas alto de cada punto. `L` = hacia el sol, en los ejes de la malla. */
export function fotoDelSol(pos, L, lado = FOTO) {
  const u = [L[2], 0, -L[0]], lu = Math.hypot(u[0], u[2]) || 1; u[0] /= lu; u[2] /= lu;
  const v = [L[1] * u[2] - L[2] * u[1], L[2] * u[0] - L[0] * u[2], L[0] * u[1] - L[1] * u[0]], n = pos.length / 3, P = new Float32Array(n * 3), punto = (a, i) => a[0] * pos[i * 3] + a[1] * pos[i * 3 + 1] + a[2] * pos[i * 3 + 2];
  let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
  for (let i = 0; i < n; i++) { const a = punto(u, i), b = punto(v, i); P.set([a, b, punto(L, i)], i * 3); a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
  const k = (lado - 4) / Math.max(a1 - a0, b1 - b0), D = new Float32Array(lado * lado).fill(-999), X = i => (P[i * 3] - a0) * k + 2, Y = i => (P[i * 3 + 1] - b0) * k + 2;
  for (let t = 0; t < n; t += 3) {
    const x0 = X(t), y0 = Y(t), x1 = X(t + 1), y1 = Y(t + 1), x2 = X(t + 2), y2 = Y(t + 2), ar = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0); if (Math.abs(ar) < 1e-6) continue;
    for (let y = Math.max(0, Math.floor(Math.min(y0, y1, y2))); y <= Math.min(lado - 1, Math.ceil(Math.max(y0, y1, y2))); y++) for (let x = Math.max(0, Math.floor(Math.min(x0, x1, x2))); x <= Math.min(lado - 1, Math.ceil(Math.max(x0, x1, x2))); x++) {
      const w1 = ((x + 0.5 - x0) * (y2 - y0) - (x2 - x0) * (y + 0.5 - y0)) / ar, w2 = ((x1 - x0) * (y + 0.5 - y0) - (x + 0.5 - x0) * (y1 - y0)) / ar; if (w1 < -0.01 || w2 < -0.01 || w1 + w2 > 1.01) continue;
      const d = P[t * 3 + 2] * (1 - w1 - w2) + P[t * 3 + 5] * w1 + P[t * 3 + 8] * w2; if (d > D[y * lado + x]) D[y * lado + x] = d;
    }
  }
  return { D, u, v, a0, b0, k, lado };
}
/** Los cubitos: 255 adentro del edificio, 0 en el aire, borroneado. */
export function cubos(pos) {
  const mn = [1e9, 0, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < pos.length; i++) { const k = i % 3; if (k !== 1) mn[k] = Math.min(mn[k], pos[i]); mx[k] = Math.max(mx[k], pos[i]); }
  const o = [mn[0] - AIRE, -CUBO, mn[2] - AIRE], N = [0, 1, 2].map(k => Math.ceil((mx[k] + AIRE - o[k]) / CUBO)), [nx, ny, nz] = N, id = (x, y, z) => x + nx * (y + ny * z), V = new Uint8Array(nx * ny * nz);
  for (let t = 0; t < pos.length; t += 9) {
    const e = (a, b) => Math.hypot(pos[t + a] - pos[t + b], pos[t + a + 1] - pos[t + b + 1], pos[t + a + 2] - pos[t + b + 2]), n = Math.ceil(Math.max(e(0, 3), e(0, 6), e(3, 6)) / (CUBO * 0.7));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const a = i / n, b = j / n, c = 1 - a - b, q = [0, 1, 2].map(k => Math.floor((pos[t + k] * c + pos[t + 3 + k] * a + pos[t + 6 + k] * b - o[k]) / CUBO)); if (q[1] >= 0) V[id(...q)] = 1; }
  }
  // lo que el aire no alcanza desde afuera es adentro
  const cola = [id(0, ny - 1, 0)]; V[cola[0]] = 2;
  while (cola.length) { const i = cola.pop(), x = i % nx, y = ((i / nx) | 0) % ny, z = (i / (nx * ny)) | 0; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const p = x + a, q = y + b, r = z + c; if (p < 0 || q < 0 || r < 0 || p >= nx || q >= ny || r >= nz) continue; const j = id(p, q, r); if (!V[j]) { V[j] = 2; cola.push(j); } } }
  let A = Float32Array.from(V, v => (v === 2 ? 0 : 255)), B = new Float32Array(A.length);
  for (let vez = 0; vez < 2; vez++) for (const [paso, largo] of [[1, nx], [nx, ny], [nx * ny, nz]]) {
    for (let i = 0; i < A.length; i++) { const c = ((i / paso) | 0) % largo; let s = 0; for (let d = -2; d <= 2; d++) s += A[i + Math.max(-c, Math.min(largo - 1 - c, d)) * paso]; B[i] = s / 5; }
    [A, B] = [B, A];
  }
  return { V: Uint8Array.from(A), o, N };
}

const COMUN = /* glsl */`precision highp float; precision highp sampler3D;
${LUZ_GLSL}
uniform sampler2D uFoto; uniform sampler3D uCubo; uniform vec3 uFu,uFv,uFl,uCo,uCn; uniform vec4 uFk;   // (la foto: sus ejes, su origen y su escala; los cubitos: origen y tamaño)
float foto(vec3 p,float r){ vec2 q=(vec2(dot(p,uFu),dot(p,uFv))-uFk.xy)*uFk.z+2.; float d=dot(p,uFl)+.10,s=0.; for(int j=0;j<3;j++)for(int i=0;i<3;i++){ vec2 g=(q+vec2(float(i)-1.,float(j)-1.)*r)/uFk.w; if(g.x>0.&&g.y>0.&&g.x<1.&&g.y<1.) s+=step(d,textureLod(uFoto,g,0.).r); } return s/9.; }
float lleno(vec3 p){ return textureLod(uCubo,(p-uCo)/uCn,0.).r; }
`;
const VS = /* glsl */`in vec3 position,normal,color; in float aM; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; out vec3 vW,vN,vL,vNl,vC; flat out float vM;
void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vL=position; vNl=normal; vC=color; vM=aM; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = COMUN + /* glsl */`in vec3 vW,vN,vL,vNl,vC; flat in float vM; uniform float uRota; out vec4 o;
void main(){ vec3 n=normalize(vN),nl=normalize(vNl),V=vW-cameraPosition; float t=length(V); V/=t; if(dot(n,V)>0.){ n=-n; nl=-nl; }
  float px=max(length(dFdx(vL)),length(dFdy(vL))),cerca=1.-smoothstep(.10,.32,px); int m=int(vM+.5); vec3 c=vC,S=solC(),p=vL;
  float so=1.-foto(p+nl*.10,.8),ri=clamp(1.-1.25*max(lleno(p+nl*.55)-.20,0.)-1.05*lleno(p+nl*1.35),.28,1.),pie=1.-smoothstep(0.,1.5,p.y); ri*=1.-.38*pie*pie;
  float a=abs(nl.x)>abs(nl.z)?p.z:p.x,mu=rd2(vec2(a*1.3,p.y*.9)),brilla=0.,ancho=30.,farol=0.;
  if(m==0){ // el revoque: chorreado abajo de cada alero, humedo al pie, descascarado a manchones; las tablas se cuentan de cerca
    float cho=rd2(vec2(a*3.4,p.y*.22+7.)),bar=smoothstep(.55,.8,rd2(vec2(a*.8+3.,p.y*1.1)))*(1.-smoothstep(.5,2.,p.y)); c*=.93+.13*mu; c*=1.-.24*smoothstep(.52,.82,cho); c=mix(c,vec3(.30,.27,.20),(pie*.38+bar*.30)*(.6+.6*cho));
    if(abs(nl.y)<.5) c*=1.-.20*cerca*step(.86,fract(p.y*2.6)); brilla=.05; }
  else if(m==1){ // la chapa: acanalada a lo largo de la caida, oxido en las juntas y el lomo que agarra el sol
    float e=abs(nl.x)>abs(nl.z)?p.z:p.x,on=sin(e*13.),ju=step(.93,fract(e*.55)),ox=smoothstep(.56,.76,rd2(vec2(e*1.1+5.,p.y*1.7))+.10*ju); c*=1.+.16*on*cerca-.25*ju*cerca; c=mix(c,vec3(.33,.17,.09),ox*.55);
    n=normalize(n+(abs(nl.x)>abs(nl.z)?vec3(-n.z,0.,n.x):vec3(n.z,0.,-n.x))*cos(e*13.)*.22*cerca); brilla=.75*(1.-.7*ox); ancho=22.; }
  else if(m==4){ c*=.80+.34*rd2(p.xz*2.3+p.y*5.); }
  else if(m==3){ c*=.9; brilla=.12; }
  vec3 L=cieloC(n)*ri+S*uSolT*max(dot(n,uSun),0.)*so*1.42; vec3 q=c*L;
  float con=pow(max(dot(V,uSun),0.),5.),borde=pow(1.-max(dot(n,-V),0.),3.); q+=S*uSolT*con*borde*so*.55+uB2*borde*max(n.y+.2,0.)*.16;   // (a contraluz, el filo)
  vec3 Rf=reflect(V,n); float nh=max(dot(n,normalize(uSun-V)),0.); q+=S*uSolT*so*brilla*pow(nh,ancho)*1.1+reflejo(abs(Rf.y))*brilla*borde*.30*ri;
  if(m==2){ // el vidrio: el cielo adentro, una faja clara que corre cuando pasas, y el sol que pega de golpe
    float fa=fract((p.y*.8+a*.55)*.42+dot(cameraPosition.xz,vec2(.011,.017))),fr=.34+.66*pow(1.-max(dot(n,-V),0.),3.); vec3 g=vec3(.045,.060,.070)*uLz+reflejo(max(Rf.y,0.))*fr*.85*ri; g*=1.+.45*step(.40,fa)*step(fa,.52)+.25*step(.57,fa)*step(fa,.61);
    g+=S*uSolT*so*(pow(max(dot(Rf,uSun),0.),90.)*2.6+pow(max(dot(Rf,uSun),0.),9.)*.32); q=g;
    float torre=step(5.5,p.y),w=h2(vec2(floor(p.z*.45+9.),3.)); farol=uFarol*mix(step(.30,w)*(.78+.35*w),.42,torre)*(.86+.14*step(.25,fract(p.y*1.8)))*(1.-uRota); }
  q=mix(q,vec3(1.,.66,.27)*(.80+.25*mu),min(farol,1.)*.92);
  q=mix(q,q*vec3(.16,.14,.13),uRota); o=vec4(cierra(q,vW,.93),1.); }`;
// EL PISO: `rgb` se suma (la luz de las ventanas) y `a` multiplica lo que hay abajo (la sombra)
const mezcla = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -30, blending: 5, blendEquation: 100, blendSrc: 201, blendDst: 204, blendSrcAlpha: 200, blendDstAlpha: 201 };
const VS_P = /* glsl */`in vec3 position; uniform mat4 viewMatrix,projectionMatrix; uniform mat4 uAl; out vec3 vW,vL; void main(){ vW=position; vL=(uAl*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`;
const FS_P = COMUN + /* glsl */`in vec3 vW,vL; uniform float uRota; uniform vec3 uVen[4]; out vec4 o;
void main(){ vec3 p=vec3(vL.x,.05,vL.z); float lej=max(0.,-dot(p,normalize(vec3(uFl.x,0.,uFl.z)))),so=foto(p,.8+lej*.10),pi=max(lleno(vec3(p.x,.35,p.z)),lleno(vec3(p.x,.95,p.z))*.8);
  float s=max(so*min(uSolT*1.05,.66)*(1.-.45*smoothstep(14.,36.,lej)),min(pi*1.35,.62)); s*=(1.-.7*uRota)*(1.-velo(vW)); s=floor(s*9.+.5)/9.;
  float g=0.; for(int i=0;i<4;i++){ vec2 r=p.xz-uVen[i].xy; float ad=-r.x; if(ad>0.) g+=uVen[i].z*exp(-ad*.42)*smoothstep(.75+ad*.5,.25+ad*.28,abs(r.y))*smoothstep(0.,.5,ad); }
  g=floor(min(g,1.)*6.+.5)/6.; o=vec4(vec3(1.,.60,.24)*g*.20*uFarol*(1.-uRota)*(1.-.28*uOscuro),1.-s); }`;
// LA SOMBRA BARATA de lo demas: una caja que se estira para el otro lado del sol, y la mancha donde apoya
const VS_C = /* glsl */`in vec3 position; in vec4 aP; in vec3 aS; uniform mat4 viewMatrix,projectionMatrix; uniform vec2 uSo; out vec2 vR; flat out vec4 vP; flat out vec3 vS; out vec3 vW;
void main(){ float r=length(aS.xz)+.6,L=aS.y*${ALARGA.toFixed(1)}; vec2 e=-uSo*mix(-r,r+L,position.x*.5+.5)+vec2(-uSo.y,uSo.x)*position.z*r; vR=e; vP=aP; vS=aS; vW=vec3(aP.x+e.x,aP.y+.10,aP.z+e.y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const FS_C = /* glsl */`precision highp float; ${LUZ_GLSL}
in vec2 vR; flat in vec4 vP; flat in vec3 vS; in vec3 vW; out vec4 o;
void main(){ float c=cos(vP.w),s=sin(vP.w); vec2 q=vec2(c*vR.x-s*vR.y,s*vR.x+c*vR.y),d=vec2(c*uSo.x-s*uSo.y,s*uSo.x+c*uSo.y),b=vS.xz,i=1./(abs(d)+1e-4)*sign(d+1e-6),A=(-b-q)*i,B=(b-q)*i;
  float e=max(min(A.x,B.x),min(A.y,B.y)),f=min(max(A.x,B.x),max(A.y,B.y)),L=vS.y*${ALARGA.toFixed(1)},da=length(max(abs(q)-b*.85,0.)); float so=f>max(e,0.)&&e<L?min(uSolT*1.05,.62)*(1.-.6*max(e,0.)/L)*smoothstep(0.,.25,f-max(e,0.)):0.;
  float z=max(so,.52*(1.-smoothstep(0.,.35+.12*length(b),da)))*(1.-velo(vW)); z=floor(z*8.+.5)/8.; o=vec4(0.,0.,0.,1.-z); }`;

const mat = (vs, fs, U, mas) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: vs, fragmentShader: fs, side: THREE.DoubleSide, fog: false, uniforms: { ...LZ, ...U }, ...mas });
function armar(sc, c, geo) {
  const p = geo.attributes.position, n = p.count, col = geo.attributes.color.array, M = new Float32Array(n); for (let i = 0; i < n; i++) M[i] = QUE[hex(col, i * 3)] || 0;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', p); g.setAttribute('normal', geo.attributes.normal); g.setAttribute('color', geo.attributes.color); g.setAttribute('aM', new THREE.BufferAttribute(M, 1));
  // el sol en los ejes de la malla (la sombra propia y la del piso son la misma cuenta)
  const G = new THREE.Matrix4().makeRotationY(Math.PI - c.yaw), al = 1 / Math.hypot(1, 1 / ALARGA), L = new THREE.Vector3(SOMBRA[0] * al, al / ALARGA, SOMBRA[1] * al).applyMatrix4(G.clone().invert()).toArray();
  const F = fotoDelSol(p.array, L), C = cubos(p.array), tf = new THREE.DataTexture(F.D, F.lado, F.lado, THREE.RedFormat, THREE.FloatType); tf.magFilter = tf.minFilter = THREE.NearestFilter; tf.needsUpdate = true;
  const tc = new THREE.Data3DTexture(C.V, ...C.N); tc.format = THREE.RedFormat; tc.type = THREE.UnsignedByteType; tc.magFilter = tc.minFilter = THREE.LinearFilter; tc.unpackAlignment = 1; tc.needsUpdate = true;
  const v3 = a => ({ value: new THREE.Vector3(...a) }), W = new THREE.Matrix4().compose(new THREE.Vector3(c.x, c.g, c.z), new THREE.Quaternion().setFromRotationMatrix(G), new THREE.Vector3(c.esc, c.esc, c.esc));
  const U = { uFoto: { value: tf }, uCubo: { value: tc }, uFu: v3(F.u), uFv: v3(F.v), uFl: v3(L), uFk: { value: new THREE.Vector4(F.a0, F.b0, F.k, F.lado) }, uCo: v3(C.o), uCn: v3(C.N.map(k => k * CUBO)), uRota: { value: 0 } };
  R.m = new THREE.Mesh(g, mat(VS, FS, U)); R.m.renderOrder = 2; R.m.rotation.y = Math.PI - c.yaw; R.m.position.set(c.x, c.g, c.z); sc.add(R.m);
  // el piso: una tela de 2 m sobre el relieve, corrida para donde cae la sombra (z, x de las ventanas de la malla)
  const a0 = -18, a1 = 52, b = 18, nx = 35, nz = 18, q = new Float32Array((nx + 1) * (nz + 1) * 3), ix = [];
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const s = a0 + (a1 - a0) * i / nx, l = -b + 2 * b * j / nz, x = c.x - SOMBRA[0] * s - SOMBRA[1] * l, z = c.z - SOMBRA[1] * s + SOMBRA[0] * l, k = j * (nx + 1) + i; q.set([x, Math.max(0, mundo.sueloH(x, z)) + 0.12, z], k * 3); if (i < nx && j < nz) ix.push(k, k + 1, k + nx + 2, k, k + nx + 2, k + nx + 1); }
  const gp = new THREE.BufferGeometry(); gp.setAttribute('position', new THREE.BufferAttribute(q, 3)); gp.setIndex(ix);
  R.piso = new THREE.Mesh(gp, mat(VS_P, FS_P, { ...U, uAl: { value: W.clone().invert() }, uVen: { value: [[-3.2, -7.6, 1], [-3.2, -5.3, 1], [-3.2, -0.7, 1], [-3.2, -3, 0.35]].map(w => new THREE.Vector3(...w)) } }, mezcla)); R.piso.renderOrder = 1.5; sc.add(R.piso);
  R.U = U; R.clave = c.x + ',' + c.z;
}
/** El edificio este cuadro. `geo`: la geometria de su malla. false: que lo dibuje como siempre (sin UPGRADE). */
export function poner(sc, c, geo, cam) {
  if (!LZ.uFino.value) return false;
  if (R.clave !== c.x + ',' + c.z) { quitar(); armar(sc, c, geo); }
  const u = c.rota ? Math.min(1, c.cae / 0.9) : 0, k = c.esc; R.m.visible = true; R.m.scale.set(k * (1 + 0.2 * u), k * (1 - 0.8 * u), k); R.U.uRota.value = u;
  R.piso.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) < VE_SOMBRA; return true;
}
function quitar() { for (const m of [R.m, R.piso]) if (m) { if (m.parent) m.parent.remove(m); m.geometry.dispose(); m.material.dispose(); } if (R.U) { R.U.uFoto.value.dispose(); R.U.uCubo.value.dispose(); } R.m = R.piso = null; }
const MAXC = 160;
/** Las sombras de lo demas: `L` = [[x, piso, z, giro de la malla, medio largo x, alto, medio largo z], …] */
export function sombras(sc, L) {
  if (!R.cosas) {
    if (!L.length) return;
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, 0, -1, 1, 0, -1, 1, 0, 1, -1, 0, -1, 1, 0, 1, -1, 0, 1]), 3));
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(MAXC * 4), 4)); g.setAttribute('aS', new THREE.InstancedBufferAttribute(new Float32Array(MAXC * 3), 3));
    R.cosas = new THREE.Mesh(g, mat(VS_C, FS_C, {}, mezcla)); R.cosas.frustumCulled = false; R.cosas.renderOrder = 1.6; sc.add(R.cosas);
  }
  const g = R.cosas.geometry, a = g.attributes.aP, s = g.attributes.aS, n = Math.min(MAXC, L.length); for (let i = 0; i < n; i++) { const q = L[i]; a.setXYZW(i, q[0], q[1], q[2], q[3]); s.setXYZ(i, q[4], q[5], q[6]); }
  g.instanceCount = n; R.cosas.visible = n > 0; a.needsUpdate = s.needsUpdate = true;
}
export function apagar() { for (const m of [R.m, R.piso, R.cosas]) if (m) m.visible = false; }

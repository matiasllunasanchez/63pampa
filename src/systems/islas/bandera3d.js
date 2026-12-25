// LAS BANDERAS DE LAS ISLAS (25/12, el autor: "tienen que estar en lugares logicos… no puede haber 3 banderas super impecables en cualquier lado…
// tiene que tener brillo, sombras. Puede estar rota… esta en la intemperie en medio de una guerra"). UNA sola bandera, con su estado
// (data/islas_teatro.js BANDERA_ESTADO): desteñida, deshilachada, con tajos, agujeros y remiendos, distinta segun su semilla. Siempre se reconoce: el sol y
// las tres franjas no se tocan. La argentina, celeste y blanca con el sol; la de sus bases y buques, la de INGLATERRA (21/11, el autor: "la
// bandera es INGLATERRA, no esa"); en las batallas, la del Reino Unido (22/12).
//
// EL PAÑO se mueve en la placa: dos pliegues encimados en diagonal. La luz sale de la forma (cada ladera se aclara o se apaga), el sol de atras
// la atraviesa, y la sombra del piso es el mismo paño aplastado: flamea con el. El mastil, caño pintado y gastado, con su brillo.
import { BANDERA_ESTADO } from '../../data/islas_teatro.js';
import { LZ, LUZ_GLSL, ALARGA } from './luz3d.js';
import { suelo } from './terreno3d.js';
const THREE = window.THREE || null;
export const BAND = { MASTIL: 18, ANCHO: 9, SEG: 24, FILAS: 6 };
const VE_SOMBRA = 900;   // m
const TEX = {};
const P = { mastil: null, mat: null, so: null };

function dibujo(x, bando) {
  if (bando === 'arg') {
    x.fillStyle = '#68a6de'; x.fillRect(0, 0, 96, 60); x.fillStyle = '#ffffff'; x.fillRect(0, 20, 96, 20);
    x.fillStyle = '#f6b40e'; x.beginPath(); x.arc(48, 30, 5.6, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#f6b40e'; x.lineWidth = 1.3;
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2, o = i % 2 ? 0.16 : 0; x.beginPath(); x.moveTo(48 + Math.cos(a) * 5, 30 + Math.sin(a) * 5); x.lineTo(48 + Math.cos(a + o) * 7.4, 30 + Math.sin(a + o) * 7.4); x.lineTo(48 + Math.cos(a) * 9.2, 30 + Math.sin(a) * 9.2); x.stroke(); }
    x.strokeStyle = '#b9780a'; x.lineWidth = 0.6; x.beginPath(); x.arc(48, 30, 5.6, 0, Math.PI * 2); x.stroke(); x.fillStyle = '#b9780a'; x.fillRect(45.6, 28, 1.4, 1); x.fillRect(49, 28, 1.4, 1); x.fillRect(47.6, 29, 0.8, 2); x.fillRect(46.6, 32, 2.8, 0.9);
  } else if (bando === 'ru') {
    x.fillStyle = '#012169'; x.fillRect(0, 0, 100, 60);
    for (const [col, g] of [['#ffffff', 12], ['#c8102e', 5]]) { x.strokeStyle = col; x.lineWidth = g; x.beginPath(); x.moveTo(0, 0); x.lineTo(100, 60); x.moveTo(100, 0); x.lineTo(0, 60); x.stroke(); }
    x.fillStyle = '#ffffff'; x.fillRect(40, 0, 20, 60); x.fillRect(0, 20, 100, 20); x.fillStyle = '#c8102e'; x.fillRect(44, 0, 12, 60); x.fillRect(0, 24, 100, 12);
  } else { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 100, 60); x.fillStyle = '#ce1124'; x.fillRect(43, 0, 14, 60); x.fillRect(0, 23, 100, 14); }
}
function tela(bando, estado, sem) {
  const k = bando + estado + sem; if (TEX[k]) return TEX[k];
  const E = BANDERA_ESTADO[estado] || BANDERA_ESTADO.usada, cv = document.createElement('canvas'), x = cv.getContext('2d'), W = bando === 'arg' ? 96 : 100, H = 60, q = 2;
  let s = 7 + sem * 7919; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); for (let i = 0; i < 5; i++) rnd();
  cv.width = W * q; cv.height = H * q; x.scale(q, q); dibujo(x, bando);
  // la vaina de lona contra el mastil, las costuras y la trama
  x.fillStyle = '#cec6b0'; x.fillRect(0, 0, 3, H); x.fillStyle = 'rgba(20,24,30,.22)'; x.fillRect(3, 0, 0.8, H); x.fillRect(0, H - 2, W, 0.6); x.fillRect(0, 1.4, W, 0.6); if (bando === 'arg') { x.fillRect(3, 19.7, W, 0.6); x.fillRect(3, 39.7, W, 0.6); }
  for (let i = 0; i < 260; i++) { x.fillStyle = i % 3 ? 'rgba(20,24,30,.07)' : 'rgba(255,255,255,.12)'; x.fillRect(rnd() * W, Math.floor(rnd() * H * 2) / 2, 4 + rnd() * 9, 0.5); }
  // EL SOL Y LA SAL: se lava, mas hacia la punta y a manchones; despues la mugre y el hollin
  const lava = x.createLinearGradient(0, 0, W, 0); lava.addColorStop(0, `rgba(206,212,214,${E.lavada * 0.5})`); lava.addColorStop(1, `rgba(206,212,214,${E.lavada})`); x.fillStyle = lava; x.fillRect(3, 0, W, H);
  for (let i = 0; i < 26 * E.lavada; i++) { x.fillStyle = 'rgba(226,220,204,.10)'; x.beginPath(); x.ellipse(rnd() * W, rnd() * H, 5 + rnd() * 13, 2 + rnd() * 5, rnd() * 3, 0, 7); x.fill(); }
  for (let i = 0; i < 60 * E.mugre; i++) { x.fillStyle = i % 3 ? 'rgba(92,74,48,.06)' : 'rgba(40,36,32,.06)'; x.beginPath(); x.ellipse(rnd() * W, H * (0.3 + 0.75 * rnd()), 2 + rnd() * 10, 1 + rnd() * 3.5, rnd() * 0.8 - 0.4, 0, 7); x.fill(); }
  // los remiendos, cosidos
  for (let i = 0; i < E.parches; i++) { const a = 60 + rnd() * 20, b = rnd() < 0.5 ? 6 + rnd() * 6 : 44 + rnd() * 6, w = 6 + rnd() * 4; x.fillStyle = i % 2 ? '#c9c3b1' : bando === 'arg' ? '#86a9c4' : '#d2ccbc'; x.fillRect(a, b, w, 5); x.fillStyle = 'rgba(30,30,34,.55)'; for (let j = 0; j < w; j += 1.5) { x.fillRect(a + j, b, 0.6, 0.6); x.fillRect(a + j, b + 4.5, 0.6, 0.6); } }
  // LO QUE FALTA. Los agujeros, chamuscados, lejos del sol; la punta comida, y los tajos que entran desde ella
  const blob = (a, b, r) => { x.beginPath(); for (let i = 0; i < 9; i++) { const g = i / 9 * 6.283, d = r * (0.6 + rnd() * 0.6); x.lineTo(a + Math.cos(g) * d * 1.25, b + Math.sin(g) * d); } x.closePath(); x.fill(); }, saca = f => { x.globalCompositeOperation = 'destination-out'; x.fillStyle = '#000'; f(); x.globalCompositeOperation = 'source-over'; };
  for (let i = 0; i < E.agujeros; i++) { let a, b, v = 0; do { a = 9 + rnd() * (W - 20); b = 6 + rnd() * 48; } while (Math.hypot(a - W / 2, b - 30) < 17 && v++ < 40); const r = 1 + rnd() * rnd() * 3.4; x.fillStyle = 'rgba(46,34,24,.55)'; blob(a, b, r + 1); saca(() => blob(a, b, r)); }
  saca(() => {
    const f = [rnd() * 9, rnd() * 9, rnd() * 9]; for (let y = 0; y < H; y += 0.5) { const u = y / H, d = E.punta * (0.45 + 0.35 * Math.sin(u * 9 + f[0]) + 0.3 * Math.sin(u * 23 + f[1]) + 0.35 * rnd() + 0.5 * Math.pow(Math.abs(u - 0.5) * 2, 3)); if (d > 0) x.fillRect(W - d, y, d + 1, 0.5); }
    for (let i = 0; i < E.tajos; i++) { const y = (i + 0.25 + rnd() * 0.5) / E.tajos * H, l = E.punta * 0.6 + 8 + rnd() * E.largo, dy = (rnd() - 0.5) * 5; x.beginPath(); const an = E.punta * 0.32; x.moveTo(W + 1, y - 0.6 - rnd() * an); x.lineTo(W - l * 0.5, y + dy * 0.5 - 0.5); x.lineTo(W - Math.min(l, 28), y + dy); x.lineTo(W - l * 0.5, y + dy * 0.5 + 0.7); x.lineTo(W + 1, y + 0.8 + rnd() * an); x.fill(); }
  });
  // los hilos sueltos de la punta
  for (let i = 0; i < E.punta * 2.2; i++) { const y = rnd() * H; x.fillStyle = 'rgba(206,204,196,1)'; x.fillRect(W - E.punta * (0.9 + rnd() * 0.4), y, E.punta * rnd() * 0.9, 0.5); }
  const t = new THREE.CanvasTexture(cv); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; if ('colorSpace' in t && THREE.SRGBColorSpace) t.colorSpace = THREE.NoColorSpace;
  return (TEX[k] = t);
}

// EL PAÑO: donde esta cada punto (x desde el mastil, y desde la driza)
const PANO = /* glsl */`uniform float uT,uFase,uFu;
vec3 pano(vec2 q){ float k=clamp(q.x/${BAND.ANCHO.toFixed(1)},0.,1.),w=uT*(4.+uFu*.4),p=q.x*.95-w+uFase+q.y*.22,p2=q.x*1.9-w*1.45+uFase*2.-q.y*.3,am=(.35+.08*uFu)*min(1.,k*1.5);
  return vec3(q.x*(1.-.035*am*k)+.25,q.y-k*k*max(0.,1.4-uFu*.12)*1.6+.10*sin(p*.8+1.)*k,(sin(p)+.35*sin(p2)+.10*sin(q.x*4.1+q.y*1.3-w*2.2))*am); }`;
const VS = /* glsl */`in vec3 position; in vec2 uv; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uAl; ${PANO}
out vec2 vU; out vec3 vW,vN; out float vH;
void main(){ vec3 a=pano(position.xy),b=pano(position.xy+vec2(.2,0.)),c=pano(position.xy+vec2(0.,.2)); vN=mat3(modelMatrix)*cross(b-a,c-a); vH=a.z-.5*(pano(position.xy+vec2(1.5,0.)).z+pano(position.xy-vec2(1.5,0.)).z); vU=uv; vec4 w=modelMatrix*vec4(a+vec3(0.,uAl,0.),1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = /* glsl */`precision highp float; ${LUZ_GLSL}
in vec2 vU; in vec3 vW,vN; in float vH; uniform sampler2D uPa; out vec4 o;
void main(){ vec4 t=texture(uPa,vU); if(t.a<.5) discard; vec3 c=t.rgb/max(t.a,.01),n=normalize(vN),V=normalize(vW-cameraPosition); if(dot(n,V)>0.) n=-n;
  float d=dot(n,uSun),ho=clamp(1.+vH*.30*sign(dot(cross(dFdx(vW),dFdy(vW)),vN)),.62,1.12);   // (el fondo del pliegue se apaga)
  if(uFino<.5){ o=vec4(c*clamp(.80+.42*d,.5,1.1)*ho,1.); return; }
  // (el sol de la tarde, a medio teñir: con todo el naranja la celeste se volvia gris y no se reconocia)
  vec3 S=mix(solC(),vec3(1.),.45),q=c*(cieloC(n)*1.45*ho+S*uSolT*(max(d,0.)*.70*ho+max(-d,0.)*.42)+uLz*max(dot(n,normalize(vec3(uSun.x,.6,uSun.z))),0.)*.16);
  q+=c*S*uSolT*pow(max(dot(V,uSun),0.),6.)*.12+(S*uSolT*.12+uB2*.04)*pow(max(dot(n,normalize(uSun-V)),0.),14.);
  q/=max(1.,max(q.r,max(q.g,q.b)));   // 25/12: tope que respeta el tono: al sol la celeste se iba a turquesa
  o=vec4(cierra(q,vW,.93),1.); }`;
// LA SOMBRA en el piso: cada punto baja por la linea del sol hasta el relieve (como la del avion, avion3d.js `materialSombra`)
const CAE = /* glsl */`uniform vec2 uSo; vec3 cae(vec3 w){ vec2 s=w.xz; for(int i=0;i<2;i++) s=w.xz-uSo*max(w.y-max(hgt(s),0.),0.)*${ALARGA.toFixed(1)}; return vec3(s.x,max(hgt(s),0.)+.14,s.y); }`;
const VS_S = (glsl, fijo) => /* glsl */`precision highp float; in vec3 position; ${fijo ? '' : 'in vec2 uv;'} uniform mat4 modelMatrix,viewMatrix,projectionMatrix; uniform float uAl; ${glsl} ${CAE} ${fijo ? '' : PANO}
out vec2 vU; out vec3 vW; void main(){ vec3 p=${fijo ? 'position' : 'pano(position.xy)+vec3(0.,uAl,0.)'}; vU=${fijo ? 'vec2(-1.)' : 'uv'}; vW=cae((modelMatrix*vec4(p,1.)).xyz); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const FS_S = /* glsl */`precision highp float; ${LUZ_GLSL.replace('uniform vec2 uSo;', '')}
in vec2 vU; in vec3 vW; uniform sampler2D uPa; out vec4 o; void main(){ if(vU.x>=0.&&texture(uPa,vU).a<.5) discard; o=vec4(vec3(1.-min(uSolT*.95,.55)*(1.-velo(vW))),1.); }`;
// EL MASTIL: caño blanco gastado, con la raya de luz a lo largo, la driza, la bola y su pie de cemento
const VS_M = /* glsl */`in vec3 position,normal,color; uniform mat4 modelMatrix,viewMatrix,projectionMatrix; out vec3 vW,vN,vL,vC; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; vL=position; vC=color; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS_M = /* glsl */`precision highp float; ${LUZ_GLSL}
in vec3 vW,vN,vL,vC; out vec4 o; void main(){ vec3 n=normalize(vN),V=normalize(vW-cameraPosition),c=vC; if(dot(n,V)>0.) n=-n; float ox=smoothstep(.60,.78,rd2(vec2(vL.y*1.3+3.7,atan(vL.z,vL.x)*1.2))); c=mix(c,vec3(.36,.22,.13),ox*.55*step(vL.y,17.8)); c*=1.-.35*(1.-smoothstep(.3,2.2,vL.y));
  if(uFino<.5){ o=vec4(c*(.78+.3*max(dot(n,uSun),0.)),1.); return; }
  vec3 S=solC(),q=c*(cieloC(n)+S*uSolT*max(dot(n,uSun),0.)*1.35); q+=(S*uSolT*1.1+uB2*.22)*pow(max(dot(n,normalize(normalize(vec3(uSun.x,.25,uSun.z))-V)),0.),40.)*(1.-.7*ox); o=vec4(cierra(q,vW,.93),1.); }`;

function geoMastil() {
  const pos = [], nor = [], col = [], mete = (g, c) => { const q = g.toNonIndexed(), p = q.attributes.position, n = q.attributes.normal; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); nor.push(n.getX(i), n.getY(i), n.getZ(i)); col.push(...c); } g.dispose(); q.dispose(); };
  mete(new THREE.CylinderGeometry(0.13, 0.24, BAND.MASTIL, 10).translate(0, BAND.MASTIL / 2, 0), [0.84, 0.83, 0.78]); mete(new THREE.SphereGeometry(0.30, 8, 6).translate(0, BAND.MASTIL + 0.2, 0), [0.78, 0.60, 0.22]);
  mete(new THREE.CylinderGeometry(0.035, 0.035, BAND.MASTIL - 1.4, 4).translate(0.30, BAND.MASTIL / 2 + 0.5, 0.06), [0.62, 0.58, 0.48]); mete(new THREE.BoxGeometry(1.5, 0.7, 1.5).translate(0, 0.1, 0), [0.50, 0.49, 0.46]); mete(new THREE.BoxGeometry(0.5, 0.16, 0.14).translate(0.2, 1.7, 0), [0.30, 0.30, 0.30]);
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', pos], ['normal', nor], ['color', col]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
}
const sombraMat = (S, U, fijo) => new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS_S(S.glsl, fijo), fragmentShader: FS_S, side: THREE.DoubleSide, fog: false, transparent: true, depthWrite: true, depthFunc: THREE.LessDepth, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -40,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: { ...LZ, ...S.uniforms, ...U } });
/** El grupo de una bandera: `b` = { bando, estado, sem, fase }. */
export function crear(b) {
  const g = new THREE.Group(), alto = BAND.ANCHO * (b.bando === 'arg' ? 0.625 : 0.6), E = BANDERA_ESTADO[b.estado] || BANDERA_ESTADO.usada;
  if (!P.mastil) { P.mastil = geoMastil(); P.mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS_M, fragmentShader: FS_M, side: THREE.DoubleSide, fog: false, uniforms: { ...LZ } }); }
  const m = new THREE.Mesh(P.mastil, P.mat); m.renderOrder = 2; g.add(m);
  const geo = new THREE.PlaneGeometry(BAND.ANCHO, alto, BAND.SEG, BAND.FILAS); geo.translate(BAND.ANCHO / 2, -alto / 2, 0); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(BAND.ANCHO / 2, BAND.MASTIL * 0.7, 0), 9);
  const U = { uT: { value: 0 }, uFase: { value: 0 }, uFu: { value: 6 }, uAl: { value: BAND.MASTIL - 0.3 - (E.baja || 0) }, uPa: { value: tela(b.bando, b.estado || 'usada', b.sem || 0) } };
  const p = new THREE.Mesh(geo, new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS, fragmentShader: FS, side: THREE.DoubleSide, fog: false, uniforms: { ...LZ, ...U } })); p.renderOrder = 2; g.add(p);
  g.userData.U = U; g.userData.pano = p; return g;
}
/** Un cuadro de esa bandera: el tiempo, su fase, el viento (0..12) y a cuantos metros esta. `agua`: va en un buque (sin sombra). */
export function flamea(g, t, fase, fuerza, d = 1e9, agua = false) {
  const D = g.userData, U = D.U; U.uT.value = t; U.uFase.value = fase; U.uFu.value = fuerza;
  const va = !agua && d < VE_SOMBRA && LZ.uFino.value > 0 && LZ.uSolT.value > 0.03;
  if (va && !D.sombra) { const S = suelo(); if (S) { if (!P.so) P.so = sombraMat(S, { uAl: { value: 0 }, uPa: U.uPa }, true); D.sombra = [new THREE.Mesh(D.pano.geometry, sombraMat(S, U, false)), new THREE.Mesh(P.mastil, P.so)]; for (const m of D.sombra) { m.renderOrder = 1.7; m.frustumCulled = false; g.add(m); } } }
  if (D.sombra) D.sombra[0].visible = D.sombra[1].visible = va;
}

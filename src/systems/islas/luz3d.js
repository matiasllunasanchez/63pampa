// LA LUZ DE LO QUE ESTA PLANTADO EN LAS ISLAS (25/12, el autor: "el edificio y la bandera… le falta sombra, le falta brillo, le falta mas
// realidad, como tiene el atardecer, la parte del despegue"). La comparten el edificio (edificio3d.js) y las banderas (bandera3d.js): la misma
// direccion del sol del terreno y los colores del clima (render/islas_finas.js, que llegan por avion3d.js `pintura`). Sin UPGRADE, uFino = 0.
import { SUN } from './mundo.js';
const THREE = window.THREE || null;
const DE = ['uBruma', 'uOscuro', 'uFlash', 'uAmb', 'uSolT', 'uFarol', 'uB1', 'uB2', 'uLz', 'uTopeT', 'uRef', 'uBrillo'];
export const ALARGA = 3;   // metros de sombra por metro de alto (el sol real de esa hora da 5: taparia media base)
const h = Math.hypot(SUN[0], SUN[2]);
export const SOMBRA = [SUN[0] / h, SUN[2] / h];   // (en planta, HACIA el sol: la sombra va para el otro lado)
export const LZ = { uFino: { value: 0 }, uSun: { value: THREE ? new THREE.Vector3(...SUN) : null }, uSo: { value: THREE ? new THREE.Vector2(...SOMBRA) : null } };
for (const k of DE) LZ[k] = { value: /^u(B1|B2|Lz|TopeT|Brillo)$/.test(k) ? [0.6, 0.63, 0.67] : k === 'uRef' ? new Array(12).fill(0.6) : 0 };
/** Un cuadro: la luz del clima (`U`: los uniforms de islas_finas.js), o null sin UPGRADE. */
export function toma(U) { LZ.uFino.value = U ? 1 : 0; if (U) for (const k of DE) if (U[k] && U[k].value != null) LZ[k].value = U[k].value; }

export const LUZ_GLSL = /* glsl */`
uniform vec3 cameraPosition,uSun,uB1,uB2,uLz,uTopeT,uBrillo,uRef[4]; uniform vec2 uSo; uniform float uFino,uBruma,uOscuro,uFlash,uAmb,uSolT,uFarol;
float h2(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float rd2(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y); }
// el color del sol de esta hora (naranja, blanco o de luna) y la claridad del cielo segun para donde mira la cara
vec3 solC(){ return mix(vec3(1.,.80,.52),uBrillo/max(max(uBrillo.r,max(uBrillo.g,uBrillo.b)),.001),step(.01,uBrillo.r)); }
vec3 cieloC(vec3 n){ float lado=dot(n,normalize(vec3(uSun.x,.35,uSun.z))); return uLz*min(1.12,.34+.34*uAmb)*(.76+.24*n.y+.20*lado); }
vec3 reflejo(float e){ e=clamp(e,0.,1.); return e<.08?mix(uRef[0],uRef[1],e/.08):e<.30?mix(uRef[1],uRef[2],(e-.08)/.22):mix(uRef[2],uRef[3],clamp((e-.30)/.40,0.,1.)); }
// el aire, los tonos del pixel art y el relampago: igual que avion3d.js fino()
float velo(vec3 w){ return 1.-exp(-length(w-cameraPosition)*.00026*uBruma*mix(.40,mix(.60,1.25,clamp((uBruma-.6)/1.2,0.,1.)),exp(-max(w.y,0.)/200.))); }
vec3 cierra(vec3 c,vec3 w,float tope){ float fd=velo(w); c=mix(c,mix(uB1,uB2,smoothstep(.05,.75,fd)),fd); float l=max(dot(c,vec3(.30,.55,.15)),.001),q=floor(sqrt(l)*15.+.5)/15.; c*=q*q/l;
  c=min(c,max(uTopeT,vec3(tope)))*(1.-.28*uOscuro); return mix(c,vec3(.92,.94,1.),uFlash*.55); }
`;

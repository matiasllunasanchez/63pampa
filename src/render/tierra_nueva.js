// LA TIERRA NUEVA (22/12, PRUEBA en una copia aparte; el autor: "Mejoremos la tierra", "de la misma forma que mejoramos el mar").
//
// LA LOMA QUE SE VE ES LA QUE PEGA. La malla se levanta con las MISMAS cuentas de core/tierra.js (`tierraH` en el carril,
// `colinaH` a los costados) y core/geografia.js (orillas, playas, explanada): aca no se inventa altura. Lo que cambia por fila de
// profundidad (que suelo hay, donde esta la orilla, cuanta loma) lo resuelve JS y viaja en una textura chica (`filas`); lo que
// cambia por punto lo hace la placa. El suelo de hoy es plano y solo se sombrea.
//
// EL PASTO son matas con volumen, paradas en la misma loma, a contraluz: base oscura y puntas encendidas. No esconden nada: lo
// que se choca se dibuja despues, encima. A ras, el avion las acuesta y levanta polvo (la version de tierra de las cortinas de agua).
//
// Usa el mismo lienzo y la misma profundidad que render/mar_nuevo.js: en una costa el agua y la tierra se tapan solas.
import { upgrade } from '../core/upgrade.js';
import { clima, climaAlSombreador } from './climas_nuevos.js';
import { W, H, HOR, F, PZ } from './ctx.js';
import { cam, plane, S } from '../core/state.js';
import { run } from '../core/run.js';
import { islaAltura, sueloEn, playaCerca, orillaS, ladoEn, rampaTierra, escalaRelieve, islaEn, islaBorde, alturaSuelo, esTierraEn, geo } from '../core/geografia.js';
import { pedreroAt, turbalAt } from '../core/tierra.js';
import { paredH, paredCara, paredXAt } from '../core/zigzag.js';
import { pasoPiezas, llenaPiezas, PIEZAS } from './piezas_nuevas.js';
import { altoDibujo, altoTras, crestaTras, hayParedes } from './paredes.js';
import { TIERRA_AMP, TIERRA_LZ, TIERRA_LZ2, TIERRA_LX, COLINA_X0, COLINA_SUBE, COLINA_H, COLINA_CELDA, COLINA_ORILLA, COLINA_PLAYA,
  GEO_PLAYA, GEO_PLAYA_ONDA, GEO_EXPLANADA, GEO_EXPLANADA_BORDE, SAND_W, RESACA_MAX, RESACA_K, RESACA_V, RESACA_P, PORT_AMP,
  PEDRERO_CADA, PEDRERO_HW, PEDRERO_SERP, ZZ_PARED_Z } from '../data/tuning.js';

/** ¿Hay un avion que levante algo? Muerto, o mientras entra el que sigue, el agua y el polvo no salen de la nada (22/12, el autor: "el efecto de
 *  salpicadura del avion se mantiene cuando el avion desaparecio"). */
export const volando = () => S.state !== 'dead' && S.state !== 'relevo' && S.state !== 'reintentar';
export const TIERRA = { pasto: true, polvo: true, va: false };
const f1 = v => { const s = String(+v); return /[.e]/.test(s) ? s : s + '.'; };
export const NFI = 480, TX = 7;         // filas de la tierra; texeles por fila
const COLS = 200, Z0 = 0.75, ZL = 3200, ANCHO = 300;
const T2 = Math.PI * 2, m2 = v => ((v % T2) + T2) % T2;
const suave = u => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

/** LAS FILAS: todo lo que el mundo dice por profundidad. `zl`..`z0` en pasos parejos de pantalla (razon fija). */
function hash2(a, b) { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
export function llenaFilas(a, n, zl, z0, dv, bendW, conTierra) {
  const r = Math.pow(zl / z0, 1 / (n - 1)); let z = zl, tx0 = 0, tx1 = 0; const con = conTierra && hayParedes() ? contornos(dv) : null;
  for (let i = 0; i < n; i++, z /= r) {
    const wz = dv + z, s = conTierra ? sueloEn(wz) : 'sea', o = i * TX * 4;
    let A = -1000, B = 0, C = 0, p1 = 0, p2 = 0, costa = 0;
    if (s === 'coast') { A = orillaS(wz); B = -ladoEn(wz); costa = 1; }
    else {
      const pl = conTierra ? playaCerca(wz) : null;
      if (pl) { A = pl.dir * (wz - pl.d); C = -pl.dir * GEO_PLAYA_ONDA; p1 = m2(pl.d * 0.013); p2 = m2(-pl.d * 0.021); }
      else if (s === 'land') A = 1000;
    }
    let esc = conTierra ? escalaRelieve(wz) : 0, pad = 0;
    if (geo.pad && esc > 0) { const d = Math.abs(wz - geo.pad.z), w = d <= GEO_EXPLANADA ? 1 : 1 - suave((d - GEO_EXPLANADA) / GEO_EXPLANADA_BORDE); pad = geo.pad.h * w; esc *= 1 - w; }
    if (BASE.hay && z < BASE.fin) esc *= 1 - suave((BASE.fin - z) / 14);   // la base es plana (el suelo que se choca ahi es la pista: systems/flight.js)
    const ra = conTierra && !(s === 'sea' && enLaBase(z)) ? rampaTierra(wz) : 0, isla = ra > 0 && islaEn(wz);
    let pk = 0, pcx = 0, tk = 0, tc = 0;
    if (s === 'land') {
      const bd = Math.floor(wz / PEDRERO_CADA); pcx = (hash2(bd, 8171) * 2 - 1) * 46 + Math.sin(wz * 0.011 + bd) * PEDRERO_SERP; pk = pedreroAt(pcx, wz);
      const t = turbalAt(wz); if (t) { tk = 1; tx0 = t.x0; tx1 = t.x1; tc = t.cara ? 1 : 0; }
    }
    a[o] = z; a[o + 1] = bendW(z); a[o + 2] = esc; a[o + 3] = pad;
    a[o + 4] = A; a[o + 5] = B; a[o + 6] = C; a[o + 7] = p1;
    a[o + 8] = p2; a[o + 9] = costa; a[o + 10] = isla || paredH(wz, -1) > 0 ? 0 : ra; a[o + 11] = isla || paredH(wz, 1) > 0 ? 0 : ra;
    a[o + 12] = pcx; a[o + 13] = pk; a[o + 14] = tk; a[o + 15] = tc;
    a[o + 16] = tx0; a[o + 17] = tx1;
    for (let j = 0; j < 2; j++) { const c = con ? orillaCerro(con[j], z) : LEJOS; a[o + 20 + j] = c[1]; a[o + 22 + j] = c[2]; a[o + 24 + j] = c[3]; a[o + 26 + j] = c[0]; }   // el contorno de cada cerro al nivel del agua: afuera, sesgo, cuanto falta para la punta, adentro
  }
}
/** ¿Se ve tierra en lo que queda adelante? */
export function hayTierraALaVista(dv) { if (BASE.hay) return true; for (let z = 1; z < 2600; z = z * 1.05 + 0.5) { const s = sueloEn(dv + z); if ((s && s !== 'sea') || playaCerca(dv + z) || islaEn(dv + z) || (z < ZZ_PARED_Z && (paredH(dv + z, 1) > 0 || paredH(dv + z, -1) > 0))) return true; } return false; }

// LAS ISLAS QUE CRUZAN EL CARRIL: su relieve (core/geografia.js `islaAltura`, la que se choca) es fijo en el mundo, asi que se
// hornea UNA vez en una textura (altura y metros desde el agua), de a pocas filas por cuadro mientras todavia esta lejos.
// A lo ancho la grilla es mas fina en el carril y se abre hacia afuera
const IX = 256, IPASO = 1.6, IANCHO = 600, IPOT = 1.7, N_ISLAS = 2, horno = new Map();
const isDat = new Float32Array(N_ISLAS * 4); let isVivas = [];
function hornea(r, filas) {
  let b = horno.get(r); if (!b) { const nz = Math.max(8, Math.min(700, Math.ceil((r.d1 - r.d0) / IPASO))); horno.set(r, b = { nz, i: 0, d: new Float32Array(IX * nz * 2), t: null }); }
  for (; filas > 0 && b.i < b.nz; filas--, b.i++) { const wz = r.d0 + (r.d1 - r.d0) * (b.i + 0.5) / b.nz;
    for (let k = 0; k < IX; k++) { const s = (k + 0.5) / IX * 2 - 1, x = Math.sign(s) * Math.pow(Math.abs(s), IPOT) * IANCHO, o = (b.i * IX + k) * 2; b.d[o] = islaAltura(x, wz, r); b.d[o + 1] = Math.max(-60, Math.min(120, islaBorde(x, wz, r))); } }
  if (b.i >= b.nz && !b.t) { b.t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, b.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, IX, b.nz, 0, gl.RG, gl.FLOAT, b.d); b.d = null;
    for (const [p, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, p, v); }
  return b;
}
/** Prepara las islas del cuadro: las dos mas cercanas que quedan adelante. */
export function preparaIslas(dv) {
  isVivas = []; isDat.fill(0); if (!gl) return;
  for (const [r, b] of horno) if (!geo.islas.includes(r) || r.d1 < dv - 50) { if (b.t) gl.deleteTexture(b.t); horno.delete(r); }
  gl.activeTexture(gl.TEXTURE0);
  for (const r of geo.islas) { if (r.d1 < dv + 1 || r.d0 > dv + 3800) continue; if (isVivas.length >= N_ISLAS) break; const b = hornea(r, r.d0 - dv < 500 ? 999 : 8); if (b.t) isVivas.push({ r, b }); }
  isVivas.forEach(({ r, b }, i) => { gl.activeTexture(gl.TEXTURE1 + i); gl.bindTexture(gl.TEXTURE_2D, b.t); isDat.set([r.d0 - dv, r.d1 - dv, 1, r.isla.borde === 'acantilado' ? 1 : 0], i * 4); });
  gl.activeTexture(gl.TEXTURE0);
}
/** ¿Esta isla ya la pinto la placa? (render/islas.js no la repite) */
export const islaPintada = r => TIERRA.va && isVivas.some(v => v.r === r);
export function islasAlSombreador(g, U) { g.uniform4f(U.uBase, BASE.fin, BASE.hw, BASE.hay ? 1 : 0, BASE.alto); g.uniform4fv(U['uIs[0]'], isDat); g.uniform1i(U.uI0, 1); g.uniform1i(U.uI1, 2); }
// LA BASE DE DESPEGUE: es tierra desde el arranque hasta `cfg.coast`, con el filo de `portJut` (data/tuning.js), y plana. `uBase` = a cuantos
// metros termina, medio ancho de la pista, si hay base, y la altura de la meseta (cfg.cliff)
export const BASE = { hay: false, fin: 0, hw: 0, alto: 0 };
export const enLaBase = z => BASE.hay && z < BASE.fin + PORT_AMP;
/** ¿Ahi abajo hay cemento? Del cemento no saltan terrones ni arbustos. */
export const enLaPista = (x, z) => BASE.hay && Math.abs(x) < BASE.hw && z < BASE.fin - BASE.medidas[2] + BASE.medidas[3];
export const ISLA_GLSL = `
uniform vec4 uBase; float base(float x,float z){ return uBase.z>.5?uBase.x+sin(x*.055)*6.+sin(x*.021+1.3)*5.+sin(x*.13+.5)*2.-z:-1000.; }   // metros tierra adentro
uniform highp sampler2D uI0,uI1; uniform vec4 uIs[${N_ISLAS}];
vec2 isTx(float x,float z,vec4 r){ float t=clamp(abs(x)/${f1(IANCHO)},0.,1.); t=pow(t,${f1(1 / IPOT)})*sign(x); return vec2(t*.5+.5,(z-r.x)/(r.y-r.x)); }
vec2 isla(float x,float z){ vec4 a=uIs[0],b=uIs[1]; if(a.z>.5&&z>a.x-60.&&z<a.y+60.){ vec2 v=textureLod(uI0,isTx(x,z,a),0.).xy; float f=max(a.x-z,z-a.y); return f>0.?vec2(0.,min(v.y,0.)-f):v; }
  if(b.z>.5&&z>b.x-60.&&z<b.y+60.){ vec2 v=textureLod(uI1,isTx(x,z,b),0.).xy; float f=max(b.x-z,z-b.y); return f>0.?vec2(0.,min(v.y,0.)-f):v; } return vec2(0.,-1000.); }`;

// ------------------------------------------------------------------------------------------------ lo comun a los dos sombreadores
export const HASH = `
float h2(ivec2 p){ uint n=uint(p.x)*374761393u^uint(p.y)*668265263u; n=(n^(n>>13))*1274126177u; return float(n^(n>>16))/4294967296.; }
vec3 rz(vec2 p,int per){ vec2 i=floor(p),f=p-i; vec2 u=f*f*(3.-2.*f),d=6.*f*(1.-f); ivec2 a=ivec2(i); int y0=((a.y%per)+per)%per,y1=(y0+1)%per;
  float A=h2(ivec2(a.x,y0)),B=h2(ivec2(a.x+1,y0)),C=h2(ivec2(a.x,y1)),D=h2(ivec2(a.x+1,y1)),k=A-B-C+D;
  return vec3(A+(B-A)*u.x+(C-A)*u.y+k*u.x*u.y, d*(vec2(B-A,C-A)+k*u.yx)); }
// el ruido de core/tierra.js, igual, con la distancia partida en celda entera y resto (la recorrida no entra en un float)
vec3 rc(float x,float z,float c,int ci,float cf,int sd){ vec2 p=vec2(x/c,cf+z/c); vec2 i=floor(p),f=p-i; vec2 u=f*f*(3.-2.*f),d=6.*f*(1.-f); ivec2 a=ivec2(i)+ivec2(sd,ci);
  float A=h2(a),B=h2(a+ivec2(1,0)),C=h2(a+ivec2(0,1)),D=h2(a+ivec2(1,1)),k=A-B-C+D;
  return vec3(A+(B-A)*u.x+(C-A)*u.y+k*u.x*u.y, d*(vec2(B-A,C-A)+k*u.yx)/c); }`;
const ALTURA = `
uniform vec2 uCam; uniform mat3 uM; uniform ivec3 uCi; uniform vec3 uCf; uniform vec4 uFt; uniform vec2 uFc; uniform float uDv,uT,uRz0;
${HASH}
${ISLA_GLSL}
float orilla(vec4 a,vec4 b,float x){ return a.x+a.y*x+a.z*(.6*sin(x*.045+a.w)+.4*sin(x*.13+b.x)); }   // metros tierra adentro desde la orilla
float adentro(vec4 a,vec4 b,float x,float z){ return max(max(orilla(a,b,x),isla(x,z).y),base(x,z)); }
// la altura y su pendiente: xyz = h, dh/dx, dh/dz
vec3 altura(float x,float z,vec4 f0,vec4 a,vec4 b){
  float a1=z/${f1(TIERRA_LZ)}+uFt.x,a2=z/${f1(TIERRA_LZ2)}+x/${f1(TIERRA_LX)}+uFt.y, A=${f1(TIERRA_AMP * 0.5)}*f0.z;
  vec3 r=vec3(A*(sin(a1)*.62+sin(a2)*.38+1.)+f0.w, A*cos(a2)*${f1(0.38 / TIERRA_LX)}, A*(cos(a1)*${f1(0.62 / TIERRA_LZ)}+cos(a2)*${f1(0.38 / TIERRA_LZ2)}));
  float lo=x<0.?b.z:b.w, d=abs(x)-${f1(COLINA_X0)};
  if(lo>.01&&d>0.){ float s=x<0.?-1.:1.; float u=min(1.,d/${f1(COLINA_SUBE)}), fa=u*u*(3.-2.*u), dfa=u<1.?6.*u*(1.-u)/${f1(COLINA_SUBE)}*s:0.;
    if(b.y>.5){ float de=a.x+a.y*x, va=${f1(COLINA_PLAYA * 0.6)}*(.75+.45*sin(z*.011+uFc.x+x*.004)+.3*sin(z*.031+uFc.y)); float q=clamp((de-${f1(COLINA_ORILLA)}-va)/${f1(COLINA_PLAYA)},0.,1.); lo*=q*q*(3.-2.*q); }
    int sd=x<0.?1259:7717; vec3 M=rc(x,z,${f1(COLINA_CELDA * 3)},uCi.x,uCf.x,sd+101),L=rc(x,z,${f1(COLINA_CELDA)},uCi.y,uCf.y,sd),Q=rc(x,z,${f1(COLINA_CELDA * 0.3)},uCi.z,uCf.z,sd+55);
    float qf=1.-smoothstep(500.,1100.,z); Q=mix(vec3(.5,0.,0.),Q,qf);   // lejos, lo mas fino mide menos que una fila: su media
    M*=1.05; M.x+=.25; L*=.7; L.x+=.45; Q*=.24; Q.x+=.88;
    float h=${f1(COLINA_H)}*lo*fa*M.x*L.x*Q.x;
    r+=vec3(h, h*(M.yz/M.x+L.yz/L.x+Q.yz/Q.x)+vec2(${f1(COLINA_H)}*lo*dfa*M.x*L.x*Q.x,0.)); }
  if(uBase.w>0.) r.x+=uBase.w*smoothstep(0.,1.5,base(x,z));
  vec2 is=isla(x,z); if(is.y>-3.){ float e=max(.8,z*.006); vec2 l=isla(x-e,z),m=isla(x+e,z),n=isla(x,z-e),o=isla(x,z+e); r+=vec3(is.x,(m.x-l.x)/(2.*e),(o.x-n.x)/(2.*e)); }
  return r; }
vec4 pant(float x,float h,float z,float bend){ vec3 s=uM*vec3(${f1(W / 2)}*z+(x-uCam.x+bend)*${f1(F)}, ${f1(HOR)}*z+(uCam.y-h)*${f1(F)}, z); return vec4(s.x*2.-z, z-s.y*2., z-1.2, z); }
// EL CAMPO POR MANCHONES (las fotos del autor del 4/10): 0 turba y pasto bajo, hacia 1 pasto blanco; y aparte, murtilla rojiza
vec2 campo(vec2 q){ float a=rz(q*.03125,128).x*.6+rz(q*.109375+31.,448).x*.4; float b=rz(q*.046875+77.,192).x*.65+rz(q*.15625+5.,640).x*.35; return vec2(smoothstep(.34,.66,a),smoothstep(.60,.72,b)); }`;
const FILA = `
uniform highp sampler2D uFi; uniform vec3 uZr;   // zl, 1/log(razon), n-1
vec4 tf(int i,int k){ return texelFetch(uFi,ivec2(k,i),0); }`;


// PIXEL ART PROLIJO (22/12, el autor: "qe sea similar a un pixel art prolijo fino pero qe no parezca un juego de playstation 1"): cada
// material tiene OCHO colores elegidos y nada en el medio; la luz elige cual. Y el dibujo se arma con racimos que miden siempre
// los mismos pocos pixeles, esten cerca o lejos (`racimo`): ni manchas estiradas de cerca ni ruido de lejos
export const RAMPA = `
uniform vec3 uRA[40];
const float RL[40]=float[40](0.2748,0.3416,0.4173,0.4899,0.5743,0.6623,0.7620,0.8660,0.2828,0.3657,0.4439,0.5206,0.6024,0.6891,0.7805,0.8702,0.2601,0.3263,0.3906,0.4563,0.5254,0.6016,0.6935,0.7926,0.3000,0.3916,0.4751,0.5664,0.6553,0.7384,0.8148,0.8950,0.3809,0.4759,0.5639,0.6596,0.7490,0.8216,0.8830,0.9342);
vec3 rampa(vec3 b,int m){ float l=sqrt(max(dot(b,vec3(.30,.55,.15)),0.)); int i=0; for(int j=1;j<8;j++) if(l>.5*(RL[m*8+j-1]+RL[m*8+j])) i=j; return uRA[m*8+i]; }
float racimo(vec2 q,vec2 pie,float n){ vec2 e=min(-log2(pie*n),vec2(3.)), e0=floor(e), w=smoothstep(.3,.7,e-e0); float s=0.;
  for(int j=0;j<2;j++)for(int i=0;i<2;i++){ float pw=(i==0?1.-w.x:w.x)*(j==0?1.-w.y:w.y); if(pw<.01) continue; vec2 f=exp2(e0+vec2(i,j)); s+=pw*rz(q*f+vec2(e0.x+float(i),0.)*37.,int(4096.*f.y)).x; } return s; }
// piedras, terrones y motas de unos pocos pixeles: una por celda, con su lado de luz y su lado de sombra
float motas(vec2 q,vec2 pie,float n,float hay){ vec2 e=min(-log2(pie*n),vec2(3.)), e0=floor(e), w=e-e0; vec2 f=exp2(e0), c=q*f; ivec2 i=ivec2(floor(c)); int per=int(4096.*f.y); i.y=((i.y%per)+per)%per; float a=h2(i+ivec2(911,int(e0.x)*7)); if(a>hay) return 0.;
  vec2 r=(fract(c)-vec2(.3+.4*fract(a*57.),.3+.4*fract(a*131.)))/f/pie; float d=length(r*vec2(1.,1.4)), t=.9+1.7*fract(a*311.); if(d>t) return 0.; float v=min(min(w.x,1.-w.x),min(w.y,1.-w.y)); return (r.y>t*.15?1.:-.8)*smoothstep(.02,.12,v); }`;

const VERT = `#version 300 es
precision highp float; precision highp int;
layout(location=0) in float aCol; layout(location=1) in float aLado; ${FILA} ${ALTURA}
out vec3 vP; out vec4 vF,vA,vB,vC,vD;
void main(){ int i=gl_InstanceID+int(aLado); vF=tf(i,0); vA=tf(i,1); vB=tf(i,2); vC=tf(i,3); vD=tf(i,4); float z=vF.x;
  float x=uCam.x-vF.y+aCol*${f1(ANCHO)}*z/${f1(F)}; float u=adentro(vA,vB,x,z);
  float h=altura(x,z,vF,vA,vB).x; if(u<0.) h=max(-3.,u*.06);
  gl_Position=pant(x,h,z,vF.y); vP=vec3(x,h,z); }`;

const MAXC = 16;
// LA LENGUA DE LA RESACA (22/12/2026, el autor: "revisar que el borde de la costa sea irregular: si el agua estaba volviendo esa foto esta bien, pero si
// esta avanzando, esta mal"). Era un seno liso que subia igual que bajaba. Ahora cada ola SUBE de golpe en lenguas desparejas —redondas por delante, con
// un pico entre una y otra— y VUELVE despacio, pareja y fina. `s`: metros a lo largo de la orilla; `w`: los mismos, clavados en el mundo; `fase`: arriba.
// Devuelve, en partes de la arena: x hasta donde llega el agua ahora, y cuanto esta avanzando (0..1), z hasta donde llego esta ola, w su edad (0 nace, 1
// la tapa la que sigue). Va despues de `rz`.
export const LENGUA_GLSL = `vec4 lengua(float s,float w,vec2 fase){ float t=-(s*${f1(RESACA_K)}+fase.x+1.5708)/6.283185, n=floor(t), c=t-n, id=mod(n-fase.y,61.)*7.;
  float a=rz(vec2(id+3.,w*.0625),256).x, b=rz(vec2(id+5.,w*.25),1024).x, d=rz(vec2(id+8.,w*.875),3584).x, g=rz(vec2(id+9.,w*2.5),10240).x;
  float lo=abs(2.*a-1.), lo2=abs(2.*b-1.), llega=.30+.70*min(1.,lo*1.05+lo2*.40);
  float e=clamp(c+((llega-.68)*.26+(b-.5)*.10)*sin(c*3.1416),0.,1.), sube=e<.36?1.-pow(1.-e/.36,1.8):1.-pow((e-.36)/.64,1.6), av=smoothstep(0.,.05,e)*(1.-smoothstep(.29,.41,e));
  return vec4(${f1(RESACA_MAX)}*sube*(llega+av*((lo2-.45)*.42+(d-.5)*.34+(g-.5)*.14)),av,${f1(RESACA_MAX)}*llega,e); }`;
const LUZ = `
uniform vec2 uZc; uniform vec3 uS; uniform float uSol; uniform vec4 uCo[${MAXC}]; uniform int uNc;
uniform vec3 uB1,uB2,uLz,uTopeT,uBrillo,uCh1,uCh2; uniform float uAmb;   // la luz del clima: render/climas_nuevos.js
const vec3 SOL=vec3(1.,.66,.33);
#define CIELO (vec3(.31,.285,.325)*uAmb)
// LA SOMBRA LARGA de lo que esta parado en el campo: el sol esta adelante y bajo, cae hacia nosotros
float sombra(vec2 p){ float s=0.; vec2 d=normalize(uS.xz); for(int i=0;i<uNc;i++){ vec4 c=uCo[i]; vec2 r=p-c.xy; float l=-dot(r,d), a=abs(r.x*d.y-r.y*d.x), L=max(3.,abs(c.w)*3.6);
    if(c.w>0.&&l>-c.z&&l<L) s=max(s,(1.-smoothstep(c.z*.75,c.z*1.25+.25+l*.03,a))*(1.-smoothstep(L*.45,L,l))*smoothstep(-c.z,0.,l)); } return s; }
float halo(vec2 p,float z){ float t=0.; for(int i=0;i<uNc;i++){ vec4 c=uCo[i]; if(c.z<.5) continue; vec2 r=(p-c.xy)/vec2(c.z*1.6+3.,c.z*2.+12.+z*.06); t=max(t,exp(-dot(r,r))); } return t; }
vec3 bruma(vec3 c,float z,float h){ float b=1.-exp(-z/1150.); c=mix(c,uB1,b*.80); return mix(c,uB2,smoothstep(700.,2800.,z)*.55); }
vec3 tonos(vec3 c){ float l=max(dot(c,vec3(.30,.55,.15)),.001), e=sqrt(l)*15., q=floor(e+.5)/15.; return c*(q*q/l); }`;

const FRAG = `#version 300 es
precision highp float; precision highp int; in vec3 vP; in vec4 vF,vA,vB,vC,vD; out vec4 o; ${ALTURA} ${LUZ} ${RAMPA} ${LENGUA_GLSL}
uniform vec4 uAvion; uniform vec2 uRes,uResa; uniform float uMv; uniform vec4 uPasa;
// LA PISTA (los mismos numeros de data/runways.js y render/world.js): uPi = eje (0 nada, 1 amarilla, 2 cortada), bordes, frenadas, umbral; uPt = trocha y ancho
// de la rueda, metros que la pista termina antes de la orilla, largo de la zona de parada
uniform vec4 uPi,uPt; uniform vec3 uPiC;
float tr(float d,float w,float p){ return clamp((w-abs(d))/p+.5,0.,1.); }   // una franja con el borde del ancho del pixel
vec3 pista(vec2 w,vec2 pie,vec3 V,float luz,out float on){ float ax=abs(w.x), hw=uBase.y, d=uBase.x-uPt.z-(w.y-uDv); on=ax<hw&&d>-uPt.w?1.:0.; if(on<.5) return vec3(0.);
  float px=max(pie.x,.02), pz=max(pie.y,uMv*.25), lejos=smoothstep(.5,3.,pz);
  float g=racimo(w,vec2(px,pz),5.), g2=racimo(w+31.,vec2(px,pz),14.), t=.56+.032*(step(.60,g)-step(g,.40))+.034*(step(.63,g2)-step(g2,.37))*(1.-lejos);
  ivec2 lo=ivec2(floor(vec2((w.x+hw)/3.5,w.y/6.))); float pa=h2(lo+ivec2(71,5)); if(pa<.20){ vec2 bo=vec2(fract((w.x+hw)/3.5)*3.5,fract(w.y/6.)*6.); bo=min(bo,vec2(3.5,6.)-bo); t+=(pa<.12?-.042:.034)*(1.-.6*lejos)-.10*max(tr(bo.x-.06,.04,px),tr(bo.y-.06,.05,pz))*(1.-lejos); }                    // los parches
  float ju=fract(w.y/12.); ju=min(ju,1.-ju)*12.; t-=.30*tr(ju,.11,pz)*(1.-.5*lejos); float jl=fract((w.x+hw)/3.5); jl=min(jl,1.-jl)*3.5; t-=.16*tr(jl,.05,px)*(1.-lejos);   // las juntas de las losas
  ivec2 fc=ivec2(floor(w/vec2(2.5,9.))); if(h2(fc+ivec2(9,77))<.18){ vec2 f=fract(w/vec2(2.5,9.)); float cx=.3+.4*h2(fc)+.12*sin(f.y*9.+h2(fc)*6.)+.05*sin(f.y*31.); t-=.22*tr((f.x-cx)*2.5,.03,px)*step(.12,f.y)*step(f.y,.85)*(1.-lejos); }   // las fisuras
  float go=max(exp(-pow((w.x-uPt.x)/.55,2.)),exp(-pow((w.x+uPt.x)/.55,2.))); t-=go*(.10+.10*rz(vec2(w.x*3.,w.y*.12),4096).x);                         // la goma, a la trocha del avion
  if(uPi.z>.5){ float f=mod(w.y,24.); if(f<9.){ float q=1.-f/9.; t-=.34*q*q*max(tr(w.x-uPt.x,uPt.y*.5,px),tr(w.x+uPt.x,uPt.y*.5,px)); } }
  float esp=pow(max(dot(reflect(V,vec3(0.,1.,0.)),uS),0.),7.);   // el sol rebota en el asfalto a angulo rasante
  float col=0.; vec3 pin=vec3(0.); float gas=.70+.30*step(.36,g2);   // la pintura, gastada
  if(uPi.x>.5&&d>0.){ float c=tr(w.x,max(.10,px*.45),px); if(uPi.x>1.5) c*=step(mod(w.y,18.),9.); col=c*.92*gas; pin=vec3(.80,.60,.20); }
  if(uPi.w>.5){ if(d>0.){ float c=tr(d-.4,.4,pz); if(d>2.5&&d<11.5){ float pa2=(hw-1.)/4., f=fract((ax-1.)/pa2); if(ax>1.&&ax<hw) c=max(c,step(.2,f)*step(f,.75)); } if(c>col){ col=c*gas*.9; pin=vec3(.84,.86,.82); } }
    else { t-=.16; float e=mod(-d,3.5); float c=tr(ax-e/3.5*hw,.34,px*1.2)*step(ax,hw-.3); if(c>.05){ col=c*.85*gas; pin=vec3(.78,.60,.22); } } }
  if(uPi.y>.5&&d>0.){ float c=tr(ax-hw+.2,.14,px)*step(mod(w.y,28.),14.); if(c>col){ col=c; pin=vec3(.86,.56,.20); } }
  t=clamp(t,.08,.92); vec3 c=uPiC*floor(t*20.+.5)/20.*2.; c=mix(c,pin,col); vec3 lu=vec3(.64*uAmb)*mix(vec3(1.),uLz,.35)*vec3(1.,.97,.99)+SOL*luz*.42; c*=lu; c+=uBrillo*esp*luz*(.16+.12*t)*(1.-.4*col); return c; }
void main(){
  float x=vP.x,z=vP.z,k=${f1(2 * F)}/z, u=adentro(vA,vB,x,z); if(u<-14.||z<uZc.x||z>uZc.y) discard;
  float ojo=max(uCam.y-vP.y,.6); vec2 pie=vec2(1./k,max(1./k,z*z/(${f1(2 * F)}*ojo))); vec2 q=vec2(x,mod(uDv,4096.)+z);
  vec3 al=altura(x,z,vF,vA,vB); vec2 g=u>0.?al.yz:vec2(0.); float alto=smoothstep(2.5,14.,al.x-(uBase.w>0.&&base(x,z)>0.?uBase.w:0.));
  // LEJOS O DE ALTO los manchones miden menos que un pixel: cada cuadro tocaba otro y titilaba como una tele sin señal (25/12). Cada tamaño se apaga en
  // su media cuando no entra (la mancha mas chica primero); con la pantalla llena de campo de cerca es la cuenta de siempre
  vec2 ca=campo(q); if(pie.y>2.5){ vec4 en=1.-smoothstep(.35,1.,pie.y*vec4(.03125,.109375,.046875,.15625));
    float a=(rz(q*.03125,128).x-.5)*.6*en.x+(rz(q*.109375+31.,448).x-.5)*.4*en.y+.5, b2=(rz(q*.046875+77.,192).x-.5)*.65*en.z+(rz(q*.15625+5.,640).x-.5)*.35*en.w+.5; ca=mix(ca,vec2(smoothstep(.34,.66,a),mix(.18,smoothstep(.60,.72,b2),en.z)),smoothstep(2.5,3.,pie.y)); }
  // EL SUELO: turba oscura, pasto seco, murtilla; el grano se apaga cuando no entra en el pixel o corre mas rapido que el
  vec2 pg=vec2(pie.x,max(pie.y,uMv*.10)); float gA=racimo(q,pg,4.5), gB=racimo(q+57.,pg,15.), mo=motas(q,pg,9.,.42); float gr=.34*(smoothstep(.57,.60,gA)-smoothstep(.43,.40,gA))+.26*(smoothstep(.57,.60,gB)-smoothstep(.43,.40,gB))+mo*.36; /* tres tonos netos: base, luz y sombra (de corrido salian curvas de nivel) */ vec2 gg=vec2(0.); int m=1;
  vec3 turba=vec3(.125,.108,.088), pasto=vec3(.42,.375,.205), verde=vec3(.195,.215,.120), murt=vec3(.235,.135,.100), piedra=vec3(.47,.46,.44);
  vec3 c=mix(mix(turba,verde,smoothstep(.0,.45,ca.x)),pasto,smoothstep(.4,1.,ca.x)); c=mix(c,murt,ca.y*.42); float fibra=.35+.65*ca.x; { float bo=(gB-.5)*.35; m=ca.x+bo>.34?1:2; if(ca.y+bo>.62) m=0; }
  // en la loma la ladera empinada pela a tierra y asoma piedra arriba
  float emp=length(g); c=mix(c,turba*1.25,smoothstep(.38,.75,emp)*.7); if(emp+(gB-.5)*.3>.58) m=2;
  if(alto>0.){ float af=rz(q*.0625+13.,256).x*.6+rz(q*.25+3.,1024).x*.4; float pi=smoothstep(.66,.74,af+alto*.06)*alto*(1.-smoothstep(.2,.8,pie.x*.25)); c=mix(c,piedra*.8,pi*.7); if(pi>.5) m=3; }
  c*=max(.35,1.+gr*.85);
  // EL PEDRERO: el rio de piedra, bloque por bloque
  float pe=vC.y*max(0.,1.-abs(x-vC.x)/${f1(PEDRERO_HW)}), pz=1.;
  if(pe>.02){ vec2 w=q*vec2(1.5,1.15)+(rz(q*1.,4096).yz)*.10; ivec2 b=ivec2(floor(w)); float d1=9.,d2=9.,id=0.; for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){ ivec2 s=b+ivec2(i,j); float a=h2(s),e=h2(s+ivec2(57,113)); vec2 r=vec2(s)+vec2(a,e)-w; float d=dot(r,r); if(d<d1){d2=d1;d1=d;id=a;}else d2=min(d2,d); }
    float vv=1.-smoothstep(.35,1.,max(pie.y*.4,pie.x)); float bl=smoothstep(.05,.30,sqrt(d2)-sqrt(d1))*step(.12,id); vec3 pc=piedra*(.42+.55*id)*mix(.8,mix(.22,1.,bl),vv); float en=smoothstep(.12,.42,pe+(id-.5)*.35); c=mix(c,pc,en); fibra*=1.-en; if(en>.5) m=3; }
  // EL TURBAL: la turba cortada en tablero, con la cara del corte al frente
  if(vC.z>.5){ float com=(rz(q*.25+61.,1024).x-.5)*7.+(rz(q*1.+7.,4096).x-.5)*2.; float in1=smoothstep(0.,.8,x-vD.x+com)*smoothstep(0.,.8,vD.y-x+com); float fr=fract(q.x*.25+.06*sin(q.y*.4)); float rn=smoothstep(.72,.80,fr)*(1.-smoothstep(.1,.6,pie.x)); vec3 tb=mix(turba*.95,vec3(.27,.215,.135),max(rn*.75,vC.w)); c=mix(c,tb*(1.+gr*.5),in1*.55*smoothstep(.25,.6,rz(q*.125+17.,512).x+.12)); fibra*=1.-.8*in1; if(in1>.5) m=2; }
  vec3 N=normalize(vec3(-g.x-gg.x*.10,1.,-g.y-gg.y*.10)), V=normalize(vec3(x-uCam.x,al.x-uCam.y,z));
  // LA LUZ: el sol esta adelante. Lo que baja hacia el se enciende (el lomo de cada loma, un filo); la cara que nos mira queda en
  // sombra con la luz del cielo. Y el pasto a contraluz brilla hacia el lado del sol: es fibra, deja pasar la luz
  float lam=max(dot(N,uS),0.), haciaSol=pow(max(dot(V,uS),0.),5.);
  vec2 da=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uAvion.xy)/uAvion.zw; float cerca=exp(-dot(da,da)), so=sombra(vec2(x,z)), ha=halo(vec2(x,z),z);
  float luz=uSol*(1.-.62*cerca)*(1.-.9*so)*(1.-.55*ha);
  vec3 L=CIELO*(1.05+.35*N.y)*1.25+SOL*lam*2.9*luz;
  vec3 b=c*L; b+=c*SOL*haciaSol*fibra*1.05*luz*(1.+gr*.9);
  float charco=0.; float hondon=vF.z*(1.-smoothstep(.25,1.1,al.x))*(1.-smoothstep(4.,14.,pie.y)); b*=1.-.22*hondon; b*=1.-.42*so; b*=1.-.16*cerca-.18*ha;
  // LOS CHARCOS DEL CAMPO: agua quieta y turbosa en lo bajo. De arriba se ve el fondo oscuro; de lejos, el cielo que refleja. La orilla
  // es barro mojado con el pasto metido adentro (23/12, el autor: la laguna celeste "desentona con el pasto")
  if(hondon>.05&&u>40.){ float ch=rz(q*vec2(.0625,.03125)+41.,128).x*.7+rz(q*.1875+9.,768).x*.3; float w=ch*.9+hondon*.12+((gA-.5)*.030+(gB-.5)*.022)*(1.-smoothstep(.3,1.6,pie.y)); float ba=smoothstep(.655,.712,w);
    b=mix(b,vec3(.098,.078,.060)*L*(1.+gr*.5),ba*.80); if(w>.717){ charco=1.; float ho=smoothstep(.717,.80,w); float re=rz(q*vec2(.55,2.1)+vec2(uT*.25,uT*.6),2048).x*.6+rz(q*vec2(1.7,5.5)-uT*.4,4096).x*.4; float lej=smoothstep(.5,3.,pie.y);
      float fr=.24+.76*pow(1.-clamp(-V.y+(re-.5)*.10*(1.-lej),0.,1.),4.); vec3 fo=mix(vec3(.150,.118,.080),vec3(.050,.052,.050),ho)*L*.62; vec3 ci=mix(uCh1,uCh2,.35+.45*smoothstep(.40,.75,re)); float s=pow(max(dot(reflect(V,normalize(vec3((re-.5)*.12,1.,(re-.5)*.10))),uS),0.),90.);
      b=mix(fo,ci,fr*.86)+uBrillo*(.10+.9*s)*s*luz*.6; b*=1.-.25*cerca; b*=mix(.55,1.,smoothstep(.717,.732,w)); } }
  // LA PLAYA: arena seca, mojada donde ya llego el agua, y el fondo que se adivina
  float an=vA.z!=0.?${f1(GEO_PLAYA)}:${f1(SAND_W)}, bd=(rz(q*.25+3.,1024).x-.5)*3.+(rz(q*.875+3.,3584).x-.5)*1.4;
  if(u<an+3.){ float ar=1.-smoothstep(an-.5,an+1.,u+bd); float moj=1.-smoothstep(an*.45,an*${f1(RESACA_MAX)}+.6,u); vec3 A=mix(vec3(.53,.47,.375),vec3(.22,.185,.165),moj)*(1.+gr*.30);
    float br=moj*pow(max(dot(reflect(V,vec3(0.,1.,0.)),uS),0.),14.); b=mix(b,A*L*.92+vec3(.60,.31,.13)*br*luz*.8,ar); if(u<0.) b*=.8; }
  // lo que deja cada ola: la arena recien mojada, que brilla mientras el agua se va, y el hilo de espuma hasta donde llego
  if(u<an&&u>-1.){ vec4 le=vA.y!=0.?lengua(z,q.y,uResa):lengua(x*1.7,x,uResa); float aa=(vA.z!=0.?7.:${f1(SAND_W)}), hasta=aa*le.z, va=(1.-le.y)*step(.3,le.w);
    float fr=va*(1.-smoothstep(hasta-.35,hasta+.05,u))*(1.-smoothstep(.62,.98,le.w)); b=mix(b,mix(uCh1,uCh2,.6)*.9,fr*.42);
    float ma=abs(u-hasta), gm=max(.11,(vA.y!=0.?pie.x:pie.y)*.55); if(ma<gm&&rz(vec2(x*1.9+7.,q.y*1.9),4096).x>.40+.35*le.w) b=mix(b,vec3(.95,.86,.72)*(.35+.65*luz),va*(1.-smoothstep(.7,1.,le.w))*.8); }
  if(u<an+3.&&u+bd<an) m=4;
  float eb=base(x,z); if(uBase.z>.5&&eb>6.){ float on=0.; vec3 pc=pista(q,pie,V,luz,on); float bq=abs(x)-uBase.y; if(on>.5){ charco=1.; b=pc*(1.-.42*so)*(1.-.16*cerca); }
    else if(bq>0.&&bq<1.1+.9*gA&&uBase.x-uPt.z-z>-uPt.w){ m=2; b*=.72; } }   // la banquina: tierra pisada
  b=tonos(bruma(charco>.5?b:rampa(b,m),z,al.x)); o=vec4(min(b,uTopeT),1.);
}`;

// ------------------------------------------------------------------------------------------------ EL PASTO
const PASO = 1.2, Z_PASTO = 150, MAXP = 42000;
const VERT_G = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec2 aC; ${FILA} ${ALTURA}
uniform int uIz; uniform vec4 uPasa; uniform float uVie; out vec2 vU; flat out vec4 vG; flat out vec2 vS; out vec3 vW;
void main(){ ivec2 c=ivec2(int(aC.x),uIz+int(aC.y)); float h=h2(c),h_=h2(c+ivec2(1013,-271)),h3=h2(c+ivec2(-577,977));
  gl_Position=vec4(2.,2.,2.,1.); 
  float x=(aC.x+(h_-.5)*1.5)*${f1(PASO)}, z=(aC.y+(h3-.5)*1.5)*${f1(PASO)}-uRz0; if(z<1.8||z>${f1(Z_PASTO)}) return;
  float fi=clamp(log(uZr.x/z)*uZr.y,0.,uZr.z-1.); int i=int(fi); float w=fi-float(i); vec4 f0=mix(tf(i,0),tf(i+1,0),w),a=mix(tf(i,1),tf(i+1,1),w),b=mix(tf(i,2),tf(i+1,2),w),cc=mix(tf(i,3),tf(i+1,3),w),d=mix(tf(i,4),tf(i+1,4),w);
  float u=adentro(a,b,x,z), an=a.z!=0.?${f1(GEO_PLAYA)}:${f1(SAND_W)}; if(u<an+1.+h3*3.) return; if(uBase.z>.5&&base(x,z)>-1.&&abs(x)<uBase.y+1.2+h3*1.6) return;
  if(cc.z>.5&&x>d.x&&x<d.y) return; float pe=cc.y*max(0.,1.-abs(x-cc.x)/${f1(PEDRERO_HW)}); if(pe>.1+h3*.3) return;
  vec2 q=vec2(x,mod(uDv,4096.)+z), ca=campo(q); if(h>.40+.60*ca.x+.15*ca.y) return;
  vec3 al=altura(x,z,f0,a,b); float hon=f0.z*(1.-smoothstep(.25,1.1,al.x)); if(hon>.05&&u>40.){ float ch=rz(q*vec2(.0625,.03125)+41.,128).x*.7+rz(q*.1875+9.,768).x*.3; if(ch*.9+hon*.12>.69) return; }
  float mu=step(.5,ca.y)*step(h3,.38), alt=(mu>.5?.30+.22*h_:.42+.42*h_+.55*ca.x*h3), an2=mu>.5?.95:.80+.45*h_;
  alt*=(1.-smoothstep(${f1(Z_PASTO * 0.6)},${f1(Z_PASTO)},z))*smoothstep(1.8,4.5,z); if(alt<.05) return;
  // el viento, y EL AVION: a ras lo acuesta hacia los costados y hacia atras
  float wz=uDv+z, v=uVie*(.35+.65*(.5+.5*sin(x*.11+wz*.07-uT*2.6))); float dx=x-uPasa.x, pa=uPasa.y*exp(-dx*dx/(2.*uPasa.z*uPasa.z))*smoothstep(${f1(PZ + 1.5)},${f1(PZ - 1.5)},z);
  int id=gl_VertexID; vec2 e=vec2((id==0||id==2||id==3)?-1.:1.,(id==0||id==1||id==3)?0.:1.); if(id==3) e=vec2(1.,0.); if(id==4) e=vec2(-1.,1.); if(id==5) e=vec2(1.,1.); if(id==0) e=vec2(-1.,0.); if(id==1) e=vec2(1.,0.); if(id==2) e=vec2(-1.,1.);
  float cae=(v+sign(dx+.01)*pa*1.1)*e.y*alt, ho=alt*(1.-.25*v-.62*pa);
  gl_Position=pant(x+e.x*an2*.5+cae,al.x-.04+e.y*ho,z,f0.y); vU=vec2(e.x,e.y); vG=vec4(ca,h_,mu); vS=vec2(alt*${f1(2 * F)}/z,h3); vW=vec3(x,al.x+e.y*ho,z); }`;
const FRAG_G = `#version 300 es
precision highp float; precision highp int; in vec2 vU; flat in vec4 vG; flat in vec2 vS; in vec3 vW; out vec4 o; ${HASH} ${LUZ} ${RAMPA}
uniform vec2 uCam,uRes; uniform vec4 uAvion;
void main(){ if(vW.z<uZc.x||vW.z>uZc.y) discard; float y=vU.y, on=0., pt=0.; int sem=int(vG.z*4096.);
  if(vG.w>.5){ float r=length(vec2(vU.x,y*1.15-.1)); float n=h2(ivec2(int(vU.x*5.+9.),int(y*5.))+sem); if(r>.72+.28*n) discard; on=1.; pt=smoothstep(.35,.95,y)*(.5+.5*n); }
  else if(vS.x<5.){ if(abs(vU.x)>.75-.45*y) discard; on=1.; pt=y; }
  else for(int i=0;i<7;i++){ float a=h2(ivec2(i,sem)),b=h2(ivec2(i+31,sem)); float x0=(a-.5)*.9, ab=(a-.5)*1.5+(b-.5)*.5, al=.55+.45*b; float cx=x0+ab*y*y*.75, an=max(.16*(1.-y/al),1.1/vS.x); if(y<al&&abs(vU.x-cx)<an){ on=1.; pt=max(pt,y/al); } }
  if(on<.5) discard;
  vec3 seco=vec3(.66,.56,.30), verde=vec3(.33,.31,.165), mur=vec3(.40,.27,.17); vec3 c=vG.w>.5?mur:mix(verde,seco,clamp(vG.x*.8+(vG.z-.5)*.6,0.,1.));
  vec3 V=normalize(vec3(vW.x-uCam.x,vW.y-uCam.y,vW.z)); float hs=pow(max(dot(V,uS),0.),4.);
  vec2 da=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uAvion.xy)/uAvion.zw; float cerca=exp(-dot(da,da)); float so=sombra(vW.xz), luz=uSol*(1.-.72*cerca)*(1.-.9*so)*(1.-.6*halo(vW.xz,vW.z));
  float p=pt*pt; vec3 b=c*(CIELO*1.35*(.42+.75*pt)+SOL*luz*(.20*pt+p*(.38+1.45*hs))); b*=(1.-.35*so)*(1.-.18*cerca);
  o=vec4(tonos(bruma(rampa(b*1.05,vG.w>.5?0:1),vW.z,vW.y)),1.); }`;

// ------------------------------------------------------------------------------------------------ LOS ACANTILADOS
// Los del callejon (core/zigzag.js): el talud va del pie a la cresta por `paredCara`, la misma cuenta que choca. Arriba sigue el campo
// y, atras, el cerro que solo es dibujo (render/paredes.js). Las rebanadas estan clavadas en el mundo: la roca no patina
const PC = 5, PM = 5, PV = 8, MAXR = 260, pared = new Float32Array(MAXR * (PC + PM) * 6 * PV);
const VERT_R = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; ${ALTURA} out vec3 vP; out vec4 vQ;
void main(){ gl_Position=pant(aP.x,aP.y,aP.z,aP.w); vP=aP.xyz; vQ=aQ; }`;
const FRAG_R = `#version 300 es
precision highp float; precision highp int; in vec3 vP; in vec4 vQ; out vec4 o; ${ALTURA} ${LUZ}   // vQ: parte (0..1 cara, 1..2 arriba), alto, lado, cuanto sale el paredon por metro
uniform vec2 uRes; uniform vec4 uAvion; uniform float uMv,uGz,uGh; ${RAMPA}
// LAJAS: piedras de contorno desparejo, mas largas que altas y apenas volcadas, cada una con su cara (un plano que mira para algun lado).
// Devuelve el tono: el de su cara, el filo de arriba encendido y la grieta donde dos piedras se separan de verdad
float lajas(vec2 p,vec2 L,vec2 pie,int sd,float fz){ vec2 w=p/L; w.y+=.45*sin(w.x*.785398+float(sd)); vec2 i=floor(w),r=w-i; int per=int(4096./L.x); float d1=9.,d2=9.; vec2 c1=vec2(0.),c2=vec2(0.); float a1=0.,a2=0.;
  for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){ ivec2 k=ivec2(i)+ivec2(x,y); k.x=((k.x%per)+per)%per; float a=h2(k+ivec2(0,sd*977)),b=h2(k+ivec2(4099,sd*977)); vec2 c=vec2(x,y)+vec2(.12+.76*a,.12+.76*b)-r; float d=abs(c.x)*.55+abs(c.y)+.35*length(c); if(d<d1){ d2=d1; c2=c1; a2=a1; d1=d; c1=c; a1=fract(a*57.3+b); } else if(d<d2){ d2=d; c2=c; a2=fract(a*57.3+b); } }
  vec2 g=(d2-d1)*.5*L/pie; float gr=min(g.x,g.y*1.3); float an=a1*6.283; float t=(a1-.5)*.42+clamp(dot(c1,vec2(cos(an),.7+.3*sin(an))),-.8,.8)*-.30; bool arriba=c2.y>0.&&abs(c2.y)>abs(c2.x)*.6;
  if(abs(a1-a2)>.16){ if(gr<.75) t-=.34; else if(gr<1.9&&arriba) t+=.26; else if(gr<2.&&!arriba) t-=.12; } return t*fz; }
float piedraT(vec2 p,vec2 L,vec2 pie){ float t=lajas(p,L,pie,17,1.); if(L.y*.25/pie.y>2.2) t+=lajas(p+vec2(0.,3.7),L*.25,pie,53,.55); return t; }
void main(){ float z=vP.z; if(z<uZc.x||z>uZc.y) discard; vec2 q=vec2(vP.x,mod(uDv,4096.)+z); float f=vQ.x, k=${f1(2 * F)}/z, y=f*vQ.y; bool mar=abs(vQ.z)>1.5;
  vec3 V=normalize(vec3(vP.x-uCam.x,vP.y-uCam.y,z)); float hs=pow(max(dot(V,uS),0.),4.); vec3 b; int m=0;
  vec2 pw=vec2(max(z/k/max(abs(vP.x-uCam.x),2.),uMv*.16),1./k);   // cuanto mide el pixel en la pared, por cuenta y no por triangulo: sin costuras

  if(f<1.){ // LA CARA: hiladas de piedra apenas inclinadas, con pliegues que bajan, el filo de pasto colgando y el pie gastado
    vec2 p=vec2(q.y+y*.55,y+sin(q.y*.0368155)*2.6+(rz(vec2(q.y*.03125,9.),128).x-.5)*8.+(rz(vec2(q.y*.125,y*.09),512).x-.5)*3.); p.x=mod(p.x,4096.); vec2 e=log2(pw*vec2(20.,19.)), e0=floor(e), w=smoothstep(.35,.65,e-e0); float t=0.; for(int j=0;j<2;j++)for(int i=0;i<2;i++){ float pe=(i==0?1.-w.x:w.x)*(j==0?1.-w.y:w.y); if(pe>.01) t+=pe*piedraT(p,clamp(exp2(e0+vec2(i,j)),vec2(.5,.25),vec2(64.)),pw); }
    float vy=p.y/3.1, vi=floor(vy), vf=(vy-vi)*3.1/pw.y; float veta=h2(ivec2(int(vi),401)); float corta=rz(vec2(q.y*.0625,vi*3.1),256).x; // la capa sale o se mete: repisa con luz arriba y sombra abajo, y no siempre
    if(corta>.45){ if(vf<1.6) t+=.22; else if((1.-(vy-vi))*3.1/pw.y<2.4) t-=.24; } float pl=rz(vec2(q.y*.0625,33.),256).x*.6+rz(vec2(q.y*.1875+.3*y*.1,57.),768).x*.4; float plz=rz(vec2(q.y*.0625,33.),256).z*.0625*.6+rz(vec2(q.y*.1875+.03*y,57.),768).z*.1875*.4;
    float v=.47+t+(veta-.5)*.20*smoothstep(.3,.6,corta)+(pl-.5)*.85; 
    float col=floor(q.y/exp2(ceil(log2(pw.x*2.5)))), jag=h2(ivec2(int(col),77)), on=rz(vec2(q.y*.125,5.),512).x*.6+rz(vec2(q.y*.5,15.),2048).x*.4; float bajo=(1.-f)*vQ.y, cu=.2+.9*jag+7.*max(0.,on-.38)*(1.+.5*jag); bool pasto=bajo<cu;      // el pasto cuelga en flecos
    if(!pasto&&bajo<cu+2.2/k*1.6) v-=.30;
    float sal=clamp(-vQ.w*1.1+plz*7.,-1.,1.); vec3 c=mix(vec3(.085,.068,.060),vec3(.50,.40,.31),clamp(v,0.,1.)); float cla=rz(vec2(q.y*.03125,y*.10+3.),128).x+(t*.25); if(cla>.66) m=3; if(pasto){ m=1; float g=h2(ivec2(int(col)+9,int(floor(bajo*k/3.)))); c=vec3(.42,.365,.19)*(.50+.62*g+(bajo<2.5/k&&on>.35?.35:0.)-.25*bajo/cu); }
    b=c*(CIELO*1.45*(.60+.5*f)*(1.+.45*sal)+SOL*uSol*(.30+1.15*max(0.,sal)+(pasto?.22+hs*1.0:.05)));
    float alt=vP.y;
    if(mar){ // LA MAREA: roca negra y mojada con brillo, una faja de algas, y la espuma que quedo prendida
      float fr=1.9+1.5*rz(vec2(q.y*.125,3.),512).x+.7*rz(vec2(q.y*.5,8.),2048).x+.5*sin(uT*1.3+q.y*.0859); float sube=smoothstep(fr+.9,fr-.1,alt);
      if(alt<fr){ m=3; b*=.40; b+=vec3(.20,.15,.11)*step(.80,h2(ivec2(int(floor(q.y/(pw.x*2.))),int(floor(alt*k/1.5)))))*uSol*.8; } else if(alt<fr+1.1){ m=2; b*=.72; }
      float es=1.15+1.25*pow(.5+.5*sin(uT*1.3+q.y*.0859),2.)*rz(vec2(q.y*.25,14.),1024).x+.5*racimo(vec2(alt,q.y),vec2(1./k,pw.x),4.); if(alt<es){ float n=racimo(vec2(alt,q.y)+uT*.0,vec2(1./k,pw.x),4.); m=4; b=vec3(.42+.50*n)*(.55+.45*uSol)*(alt>es-1.6/k?1.15:.9); } }
    else { float ta=2.2+2.6*rz(vec2(q.y*.125,41.),512).x; if(alt-vQ.y*0.<0.||y<ta){ float g=racimo(vec2(y,q.y),vec2(1./k,pw.x),5.); m=2; b=vec3(.23,.17,.115)*(.45+1.1*g)*(CIELO*1.5+SOL*uSol*.30); } } }
  else { float a=f-1.; vec2 pg=vec2(1./k,max(1./k,z/90.)); vec2 cp=campo(q); float g=racimo(q,pg*vec2(1.6,1.),5.), mo=motas(q,pg*vec2(1.6,1.),9.,.35); vec3 c=mix(vec3(.15,.145,.095),vec3(.40,.355,.195),cp.x)*(.62+.76*g+mo*.22); m=cp.x>.35?1:2;
    if(racimo(q+91.,pg*vec2(1.6,1.),17.)+a*.10>.72){ c=vec3(.33,.30,.27)*(.6+.8*g); m=3; }
    bool costa=false; float alt=vP.y; if(mar&&alt<9.){ vec2 w=vec2(vP.x,q.y); float n1=rz(w*.125,512).x, n2=rz(w*.5+7.,2048).x, n3=rz(w*vec2(1.5,1.)+3.,4096).x; if(alt<.1+.9*n1+.5*n2) discard;
      float r1=2.6+4.2*n1+1.2*n2; if(alt<r1){ costa=true; float t=n2*.5+n3*.5; c=mix(vec3(.10,.082,.07),vec3(.47,.385,.30),clamp(.25+t*.85+(g-.5)*.5,0.,1.)); m=3; if(alt>r1-.5) c*=.6;
        float ol=pow(.5+.5*sin(uT*1.3+q.y*.0859),2.), fr=1.5+1.3*n1+.7*n2+.5*ol; if(alt<fr) c*=.42; else if(alt<fr+.9){ m=2; c*=.72; } } }
    b=c*(CIELO*1.3+SOL*uSol*(.42+hs*.9)*(1.-.35*a)); if(costa) a=0.; }
  vec2 da=(vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uAvion.xy)/uAvion.zw; b*=1.-.16*exp(-dot(da,da));
  if(uGz>0.&&f<1.){ float d=abs(z-uGz); if(vP.y<uGh+1.&&d<7.){ b*=mix(.42,1.,smoothstep(3.,7.,d)); m=3; } }   // la gigante moja la roca que toca
  b=rampa(b,m); if(f>=1.) b=mix(b,uB1,clamp(f-1.35,0.,1.)*.38*(mar?smoothstep(2.,14.,vP.y):1.)); o=vec4(tonos(bruma(b,z,vP.y)),1.); }`;
let pp = null, UR = null, vaoR = null, bufR = null, nPared = 0;
export const paredesPintadas = () => TIERRA.va && nPared > 0;
/** EL CONTORNO DE CADA CERRO (22/12, el autor: "los extremos tienen qe tener olas y costa, no cortados"): las mismas rebanadas las usan la roca y
 *  la espuma del agua, asi la orilla cae justo donde la ladera toca el mar. La de afuera va con caletas, no en linea recta. */
const LEJOS = [4000, 4000, 1, 1e4]; let conDv = null, conAhora = null;
function contornos(dv) {
  if (conDv === dv && conAhora) return conAhora;
  conDv = dv; return conAhora = [-1, 1].map(l => { const v = []; let wz = Math.floor((dv - 6) / 4) * 4, cu = 0;
    while (wz < dv + ZZ_PARED_Z && cu++ < MAXR / 2) {
      const z = Math.max(0.8, wz - dv), st = z < 120 ? 4 : z < 260 ? 8 : z < 560 ? 16 : 32, h = altoDibujo(wz, l, st); let cur = null;
      if (h > 0.05) { const pie = l * paredXAt(wz, l), gy = alturaSuelo(pie, wz), P = [], hr = paredH(wz, l) || h, mj = esTierraEn(l * (Math.abs(pie) - 1), wz) ? 1 : 2;
        for (let i = 0; i <= PC; i++) { const f = i / PC; P.push([l * paredCara(wz, l, hr * f), gy - (i ? 0 : 0.6) + h * f, f * 0.9999]); }
        const cx = P[PC][0], H = Math.max(h * 1.05, altoTras(wz, l) * 2.8 * crestaTras(wz, l)), d = H - h;   // el cerro de atras: solo dibujo
        const cala = mj > 1 ? Math.min(1, H / 30) * (Math.sin(wz * 0.047 + l * 1.7) * 9 + Math.sin(wz * 0.113 + l * 4.1) * 5) : 0;   // las caletas
        P.push([cx + l * 7, gy + h + 0.5, 1.1], [cx + l * (7 + d * 0.62), gy + h + d * 0.42, 1.45], [cx + l * (7 + d * 1.35), gy + h + d * 0.85, 1.8], [cx + l * (7 + d * 1.9), gy + H, 2], [cx + l * (7 + d * 1.9 + H * 2.2 + cala), gy, 2]);
        const T = P[PC + PM - 1], G = P[PC + PM], u = Math.min(0.9, 1 / Math.max(1, H));   // donde la ladera corta el agua (el mar anda por 1 m)
        cur = { z: wz - dv, P, h, mj, s: l * (paredXAt(wz + st, l) - paredXAt(wz - st, l)) / (2 * st) * l, a: Math.abs(paredCara(wz, l, 1)), e: Math.abs(G[0] + (T[0] - G[0]) * u) }; }
      v.push(cur || { z: wz - dv, P: null }); wz = Math.floor(wz / st) * st + st; }
    return v; });
}
/** Para una fila del agua: [pie de adentro, pie de afuera, sesgo de la orilla de afuera (1 = va derecho), metros hasta la punta]. */
const oc = [0, 0, 1, 0];
function orillaCerro(v, z) {
  let a = 0, b = v.length - 1; if (b < 1) return LEJOS; while (b - a > 1) { const m = (a + b) >> 1; if (v[m].z <= z) a = m; else b = m; }
  const A = v[a], B = v[b]; if (A.P && B.P) { if (A.mj < 2 || B.mj < 2) return LEJOS; const u = Math.max(0, Math.min(1, (z - A.z) / (B.z - A.z))), k = (B.e - A.e) / (B.z - A.z);
    oc[0] = A.a + (B.a - A.a) * u; oc[1] = A.e + (B.e - A.e) * u; oc[2] = 1 / Math.sqrt(1 + k * k); oc[3] = 0; return oc; }
  let q = null, d = 60; for (let i = Math.max(0, a - 12); i <= Math.min(v.length - 1, b + 12); i++) if (v[i].P && Math.abs(v[i].z - z) < d) { q = v[i]; d = Math.abs(q.z - z); }
  if (!q || q.mj < 2) return LEJOS; oc[0] = q.a; oc[1] = q.e; oc[2] = 1; oc[3] = d; return oc;
}
function armaPared(dv, bendW) {
  let n = 0; nPared = 0; if (!hayParedes()) return;
  const pon = (p, z, b, h, l, s) => { pared[n++] = p[0]; pared[n++] = p[1]; pared[n++] = z; pared[n++] = b; pared[n++] = p[2]; pared[n++] = h; pared[n++] = l * mj; pared[n++] = s; }; let mj = 1;
  contornos(dv).forEach((v, j) => { const l = j ? 1 : -1; let prev = null, pb = 0;
    for (const cur of v) { const cb = cur.P ? bendW(Math.max(0.8, cur.z)) : 0;
      if (prev && cur.P && cur.z > 0.8) { const A = prev, B = cur, za = Math.max(0.8, A.z); mj = B.mj;
        for (let i = 0; i < PC + PM; i++) { pon(A.P[i], za, pb, A.h, l, A.s); pon(A.P[i + 1], za, pb, A.h, l, A.s); pon(B.P[i], B.z, cb, B.h, l, B.s); pon(B.P[i], B.z, cb, B.h, l, B.s); pon(A.P[i + 1], za, pb, A.h, l, A.s); pon(B.P[i + 1], B.z, cb, B.h, l, B.s); } }
      prev = cur.P ? cur : null; pb = cb; } });
  nPared = n / PV;
}

// ------------------------------------------------------------------------------------------------ LAS PIEZAS SUELTAS (render/piezas_nuevas.js)
const VERT_S = `#version 300 es
precision highp float; precision highp int; layout(location=0) in vec4 aP; layout(location=1) in vec4 aQ; ${ALTURA} out vec2 vU; flat out vec4 vQ; out vec3 vP; flat out float vK;
void main(){ int id=gl_VertexID; vec2 e=vec2((id==0||id==2||id==3)?-1.:1.,(id==0||id==1||id==5)?-1.:1.); if(id==3) e=vec2(-1.,1.); if(id==4) e=vec2(1.,1.); if(id==5) e=vec2(1.,-1.); if(id==2) e=vec2(-1.,1.);
  bool vuela=aQ.z>1.5; float c=cos(aQ.w),s=sin(aQ.w); vec2 r=vuela?vec2(e.x*c-e.y*s,e.x*s+e.y*c)*aQ.x*.5:vec2(e.x*aQ.x*(.75+.35*fract(aQ.y*.37)),(e.y*.5+.5)*aQ.x*.9);
  gl_Position=pant(aP.x+r.x,aP.y+r.y,aP.z,aP.w); vU=e; vQ=aQ; vK=aQ.x*${f1(2 * F)}/aP.z; vP=vec3(aP.x+r.x,aP.y+r.y,aP.z); if(vK<1.2) gl_Position=vec4(2.,2.,2.,1.); }`;
const FRAG_S = `#version 300 es
precision highp float; precision highp int; in vec2 vU; flat in vec4 vQ; in vec3 vP; flat in float vK; out vec4 o; ${HASH} ${LUZ} ${RAMPA}
uniform float uT;
void main(){ if(vP.z<uZc.x||vP.z>uZc.y) discard; int sm=int(vQ.y), t=int(vQ.z+.5); bool arena=sm>=8192; float a=h2(ivec2(sm,1)); vec3 b; int m=0; float px=2./vK;
  if(t<2){ // LA PIEDRA: contorno de pocos lados, caras planas, el filo de arriba encendido
    vec2 u=vec2(vU.x,vU.y*.5+.5); float an=atan(u.y+.08,u.x)*2.2282; float i=floor(an), w=an-i; float R=mix(h2(ivec2(sm,int(i)+11)),h2(ivec2(sm,int(i)+12)),w); float r=length(vec2(u.x,u.y*1.05)), bo=.62+.36*R; if(r>bo) discard;
    float d1=9.,id=0.; for(int j=0;j<6;j++){ vec2 c=vec2(h2(ivec2(j,sm))*1.7-.85,h2(ivec2(j+9,sm))); float d=length(u-c); if(d<d1){ d1=d; id=h2(ivec2(j+31,sm)); } }
    float v=.10+.24*id+.20*u.y; if(bo-r<px*1.6&&u.y>.3) v+=.24*clamp(1.4-px*7.,0.,1.); v=min(v,.56); if(u.y<.22) v-=.14; b=vec3(v)*mix(.75,1.15,uSol); m=3; if(t==0){ if(u.y<.5+.12*sin(uT*1.3+a*9.)) b*=.52; float es=.16+.15*(.5+.5*sin(uT*1.7+a*20.))+.10*h2(ivec2(int(floor(vU.x*vK*.2)),sm)); if(u.y<es){ m=4; b=vec3(.55+.35*id); } } else if(u.y<.14){ m=2; b*=.7; } }
  else if(t==2){ float an=atan(vU.y,vU.x)*1.1141, i=floor(an); float bo=.60+.38*mix(h2(ivec2(sm,int(i)+5)),h2(ivec2(sm,int(i)+6)),an-i), r=length(vU); if(r>bo) discard; float l=dot(vU,normalize(vec2(.35,.9))); b=vec3(l>.25?.52:l>-.25?.27:.10)*(.75+.5*a); m=arena?4:2; }
  else if(t==3){ // UN PEDAZO DE ARBUSTO: el palito y sus hojas
    float on=0.; float e=abs(vU.y-vU.x*.25-.12*sin(vU.x*5.+a*9.)); if(e<max(.07,px*.6)&&abs(vU.x)<.92){ on=1.; b=vec3(.12); m=2; } for(int j=0;j<9;j++){ vec2 c=vec2(h2(ivec2(j,sm+3))*1.7-.85,(h2(ivec2(j+20,sm+3))-.5)*1.15); float R=.16+.17*h2(ivec2(j+40,sm)); vec2 d=vU-c; if(dot(d,d)<R*R){ on=1.; b=vec3(d.y>R*.1?.62:d.y>-R*.5?.30:.13)*(.75+.5*h2(ivec2(j+60,sm))); m=a<.45?0:1; } } if(on<.5) discard; }
  else { float cx=.35*vU.y*vU.y*(a>.5?1.:-1.); if(abs(vU.x-cx)>max(.09*(1.1-vU.y*.8),px*.55)) discard; b=vec3(vU.y>0.?.72:.38); m=1; }
  if(t>1) b*=.62+.55*uSol; o=vec4(tonos(bruma(rampa(b,m),vP.z,vP.y)),1.); }`;
const MAXS = 700, piezas = new Float32Array(MAXS * 8);
let ps = null, US = null, vaoS = null, bufS = null;
function pintaPiezas(dv, mat, S, sol, avion, AN, AL, bendW, nc, zc, fz) {
  pasoPiezas(dv, bendW, TIERRA.polvo ? fz : 0); const n = llenaPiezas(piezas, MAXS, dv, bendW); if (!n) return;
  gl.useProgram(ps); comunes(US, dv, mat, S, sol, avion, AN, AL, nc); gl.uniform2f(US.uZc, zc[0], zc[1]);
  gl.bindVertexArray(vaoS); gl.bindBuffer(gl.ARRAY_BUFFER, bufS); gl.bufferSubData(gl.ARRAY_BUFFER, 0, piezas.subarray(0, n * 8)); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
}

let gl = null, pr = null, pg = null, U = null, UG = null, vao = null, vaoG = null, bufG = null, tex = null, mal = false;
const datos = new Float32Array(NFI * TX * 4), inst = new Float32Array(MAXP * 2), co = new Float32Array(MAXC * 4);
export function armaTierra(g, sh) {
  gl = g; const prog = (a, b) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, a)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, b)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.error('tierra nueva: ' + gl.getProgramInfoLog(p)); mal = true; } return p; };
  const loc = p => new Proxy({}, { get: (o, n) => (n in o ? o[n] : (o[n] = gl.getUniformLocation(p, n))) });
  pr = prog(VERT, FRAG); pg = prog(VERT_G, FRAG_G); pp = prog(VERT_R, FRAG_R); ps = prog(VERT_S, FRAG_S); if (mal) return; U = loc(pr); UG = loc(pg); UR = loc(pp); US = loc(ps);
  const tira = new Float32Array((COLS + 1) * 4); for (let i = 0; i <= COLS; i++) { const x = i / COLS * 2 - 1; tira.set([x, 0, x, 1], i * 4); }
  vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, tira, gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 1, gl.FLOAT, false, 8, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 8, 4);
  vaoG = gl.createVertexArray(); gl.bindVertexArray(vaoG); bufG = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufG); gl.bufferData(gl.ARRAY_BUFFER, inst.byteLength, gl.DYNAMIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0); gl.vertexAttribDivisor(0, 1); gl.bindVertexArray(null);
  vaoR = gl.createVertexArray(); gl.bindVertexArray(vaoR); bufR = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufR); gl.bufferData(gl.ARRAY_BUFFER, pared.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, PV * 4, i * 16); }
  vaoS = gl.createVertexArray(); gl.bindVertexArray(vaoS); bufS = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, bufS); gl.bufferData(gl.ARRAY_BUFFER, piezas.byteLength, gl.DYNAMIC_DRAW);
  for (let i = 0; i < 2; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
  gl.bindVertexArray(null); tex = texFilas(gl);
}
export function texFilas(g) { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); for (const p of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, p, g.NEAREST); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; }
export const subeFilas = (g, t, a, n) => { g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, TX, n, 0, g.RGBA, g.FLOAT, a); };
export const tierraLista = () => upgrade('tierra') && !!pr && !mal;
/** La fase de la resaca y el numero de ola (cada una con su dibujo; la cuenta da la vuelta en 61), para el mar y la arena. */
export const faseResaca = dv => { const c = (dv * RESACA_K - run.t * RESACA_V) / (2 * Math.PI), n = Math.floor(c); return [(c - n) * 2 * Math.PI, ((n % 61) + 61) % 61]; };
export const ORILLA_GLSL = `${ISLA_GLSL}
float adentro(vec4 a,float p2,float x,float z){ return max(a.x+a.y*x+a.z*(.6*sin(x*.045+a.w)+.4*sin(x*.13+p2)),max(isla(x,z).y,base(x,z))); }`;
export const anchoArena = `(vA.z!=0.?7.:${f1(SAND_W)})`;

// HASTA DONDE LLEGA (25/12, el autor: "si subis arriba de los 1500 metros, en el horizonte se empieza a ver todo como tele vieja"). Terminaba siempre a ZL:
// de bajo queda pegado al horizonte, desde 1500 m terminaba 63 filas antes y de ahi para alla no se pintaba nada. Se estira con la altura, como el mar, hasta
// medio pixel del horizonte; y arranca mas lejos (lo de cerca queda debajo de la pantalla), para que las mismas filas alcancen
const lejosZ = () => Math.max(ZL, cam.y * F / 0.5), cercaZ = () => Math.max(Z0, (cam.y - 60) * F / 700);
function comunes(U, dv, mat, S, sol, av, AN, AL, nc) {
  gl.uniform2f(U.uCam, cam.x, cam.y); gl.uniformMatrix3fv(U.uM, false, mat); gl.uniform1i(U.uFi, 0); islasAlSombreador(gl, U); gl.uniform1f(U.uT, run.t % 3600);
  const C = [COLINA_CELDA * 3, COLINA_CELDA, COLINA_CELDA * 0.3], q = C.map(c => dv / c);
  gl.uniform3i(U.uCi, ...q.map(Math.floor)); gl.uniform3f(U.uCf, ...q.map(v => v - Math.floor(v)));
  gl.uniform4f(U.uFt, m2(dv / TIERRA_LZ), m2(dv / TIERRA_LZ2), 0, 0); gl.uniform2f(U.uFc, m2(dv * 0.011), m2(dv * 0.031 - 1.7));
  const zl = lejosZ(); gl.uniform3f(U.uZr, zl, 1 / Math.log(Math.pow(zl / cercaZ(), 1 / (NFI - 1))), NFI - 1);
  gl.uniform3f(U.uS, ...S); gl.uniform1f(U.uSol, sol * clima().sol); climaAlSombreador(gl, U); gl.uniform4f(U.uAvion, ...av); gl.uniform2f(U.uRes, AN, AL); gl.uniform4fv(U['uCo[0]'], co); gl.uniform1i(U.uNc, nc);
}
/** Pinta la tierra en el lienzo del mar (misma profundidad). */
export function pintaTierra({ dv, mat, S, sol, avion, AN, AL, bendW, cosas, viento, zc = [0, 1e9], gig = null }) {
  llenaFilas(datos, NFI, lejosZ(), cercaZ(), dv, bendW, true); gl.activeTexture(gl.TEXTURE0); subeFilas(gl, tex, datos, NFI);
  let nc = 0; for (const c of cosas) { if (nc >= MAXC) break; co.set([c.x, c.z, c.hw, c.h], nc++ * 4); }
  const piso = esTierraEn(plane.x, dv + PZ) ? alturaSuelo(plane.x, dv + PZ) : 0, alt = plane.y - piso, fz = !volando() || enLaPista(plane.x, PZ) ? 0 : Math.max(0, Math.min(1, (6 - alt) / 4)) * Math.min(1, (run.spd || 0) / 120);
  gl.useProgram(pr); comunes(U, dv, mat, S, sol, avion, AN, AL, nc);
  gl.uniform2f(U.uZc, zc[0], zc[1]); gl.uniform1f(U.uDv, dv % 4096); gl.uniform1f(U.uMv, (run.spd || 0) / 60 * 0.4); gl.uniform2f(U.uResa, ...faseResaca(dv));
  if (BASE.hay) { gl.uniform4f(U.uPi, ...BASE.marcas); gl.uniform4f(U.uPt, ...BASE.medidas); gl.uniform3f(U.uPiC, ...BASE.color); }
  gl.bindVertexArray(vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (COLS + 1) * 2, NFI - 1);
  armaPared(dv, bendW);
  if (nPared) { gl.useProgram(pp); comunes(UR, dv, mat, S, sol, avion, AN, AL, nc); gl.uniform2f(UR.uZc, zc[0], zc[1]); gl.uniform1f(UR.uDv, dv % 4096); gl.uniform1f(UR.uMv, (run.spd || 0) / 60 * 0.4); gl.uniform1f(UR.uGz, gig ? gig.z : 0); gl.uniform1f(UR.uGh, gig ? gig.alto || 0 : 0);
    gl.bindVertexArray(vaoR); gl.bindBuffer(gl.ARRAY_BUFFER, bufR); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pared.subarray(0, nPared * PV)); gl.drawArrays(gl.TRIANGLES, 0, nPared); }
  pintaPiezas(dv, mat, S, sol, avion, AN, AL, bendW, nc, zc, fz);
  if (!TIERRA.pasto) return;
  // LAS MATAS del cuadro: una grilla fija en el mundo, solo lo que entra a lo ancho en cada fila
  const iz0 = Math.floor(dv / PASO), filas = Math.ceil(Z_PASTO / PASO); let n = 0;
  const giro = 1 + 0.9 * Math.min(1, Math.abs(mat[1]) * AL / (Math.abs(mat[0]) * AN + 1e-6));   // inclinado entra mas mundo a lo ancho
  for (let j = 1; j <= filas; j++) {
    const z = (iz0 + j) * PASO - dv; if (z < 1.5) continue; if (sueloEn(dv + z) === 'sea' && !enLaBase(z) && !playaCerca(dv + z) && !islaEn(dv + z)) continue;
    const c = cam.x - bendW(z), hw = (W / 2 * giro + 25) * z / F, a = Math.ceil((c - hw) / PASO), b = Math.floor((c + hw) / PASO);
    for (let i = a; i <= b && n < MAXP; i++) { inst[n * 2] = i; inst[n * 2 + 1] = j; n++; }
  }
  if (!n) return;
  gl.useProgram(pg); comunes(UG, dv, mat, S, sol, avion, AN, AL, nc);
  gl.uniform2f(UG.uZc, zc[0], zc[1]); gl.uniform1i(UG.uIz, iz0); gl.uniform1f(UG.uDv, dv % 4096); gl.uniform1f(UG.uRz0, dv - iz0 * PASO); gl.uniform4f(UG.uPasa, plane.x, fz * 0.9, 1.5 + alt * 0.35, 0); gl.uniform1f(UG.uVie, viento);
  gl.bindVertexArray(vaoG); gl.bindBuffer(gl.ARRAY_BUFFER, bufG); gl.bufferSubData(gl.ARRAY_BUFFER, 0, inst.subarray(0, n * 2));
  gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, n);
}

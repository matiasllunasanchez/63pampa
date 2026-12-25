// LOS AVIONES SOBRE EL MUNDO NUEVO (22/12, el autor: "que mejore TODOS los aviones en la misma medida que se estan mejorando los elementos").
// SOLO DIBUJO: mismo lugar, mismo cuadro y mismo tamaño que la hoja de siempre, asi que las anclas (tobera, puntas, bocas, carga) no se mueven.
//
//   1. EL PIXEL. De cada pose se arma una copia del tamaño justo: un pixel del avion mide lo mismo que uno del mar.
//   2. LA LUZ. Cada hoja `x.png` tiene su `x_up.png`, con el color SIN luz, y su `x_up_n.png`, con hacia donde mira cada cara (R y G la normal,
//      B el rincon; 255 = emite). La luz sale de ahi y del cielo de ahora: sol adelante al atardecer, alto de dia, gris con tormenta.
//      Una hoja que todavia no tiene la suya, o que no llego a cargar, se dibuja como siempre.
//   3. EL FILO. Un pixel encendido arriba y uno oscuro abajo, a cualquier distancia: es lo que lo separa del fondo.
//   4. LO QUE CAMBIA CUADRO A CUADRO, como en los barcos (render/luz_elementos.js): el filo se prende hacia donde esta el sol en pantalla y
//      suelta destellos; un relampago o una explosion cerca iluminan la chapa.
//
//   5. LA TURBINA (22/12, el autor: "el temita de prender y apagar las turbinas", "se nota demasiado que es un parche negro"). La hoja trae la
//      boca al rojo; aca se dibuja APAGADA —el caño por dentro, con la luz del cielo— y encima el calor, pixel por pixel, segun la palanca:
//      empieza en el fondo y llega al borde. Con el turbo, azul. En todas las poses, tambien girando.
//
// Entra por render/cuadro.js `dibujaHoja`; render/hojaHd.js y render/borde.js se corren cuando el avion ya salio de aca.
import { upgrade } from '../core/upgrade.js';
import { marca } from '../core/marcas.js';
import { run } from '../core/run.js';
import { estallidos } from '../core/world.js';
import { proj } from '../core/fx.js';
import { geoExterna } from '../core/geografia.js';
import { ctx, SC, PZ } from './ctx.js';
import { clima } from './climas_nuevos.js';
import { MAR, solAhora } from './mar_nuevo.js';
import { luz } from './brillo.js';
import { FICHAS_AV, BOCA3D, PUNTA3D } from './aviones_hojas.js';

// oro, o: cuanto dora el sol el lomo, y de que color
// sol: de donde viene (x derecha, y arriba, z hacia la camara) · s, l: la sombra y la luz · f: el filo y su fuerza · a: lo que rebota del agua
const LUZ = {
  dusk:   { oro: .92, o: [1, .79, .46], sol: [.10, .62, -.78], s: [.50, .43, .55], l: [1.16, .95, .80], f: [1, .77, .46, .85], a: [.34, .20, .13] },
  dawn:   { oro: .80, o: [1, .87, .60], sol: [-.20, .62, -.70], s: [.58, .56, .66], l: [1.24, 1.08, .94], f: [1, .87, .64, .85], a: [.32, .28, .27] },
  clear:  { oro: .62, o: [1, .94, .74], sol: [.38, .86, .10], s: [.52, .61, .74], l: [1.20, 1.18, 1.12], f: [1, .98, .90, .75], a: [.18, .30, .36] },
  sun:    { oro: .62, o: [1, .95, .76], sol: [.38, .86, .10], s: [.54, .65, .80], l: [1.26, 1.24, 1.16], f: [1, .99, .92, .75], a: [.14, .32, .42] },
  cloudy: { oro: 0, o: [1, 1, 1], sol: [0, 1, .10], s: [.62, .67, .72], l: [1.06, 1.09, 1.09], f: [.86, .90, .90, .55], a: [.24, .31, .34] },
  // DE NOCHE Y EN TORMENTA, CON SU COLOR Y NO BLANCOS (25/12, el autor: "muy blancos, como con talco encima"): la luz venia subida para ganarle al velo oscuro
  // (render/noche.js) y con el filo casi blanco se comia la pintura. Se leen por el filo, apagado, y por lo que miran al cielo. (Era l 1,95–2,26 y 1,42–1,96, filo a 1)
  storm:  { oro: 0, o: [1, 1, 1], sol: [0, 1, .10], s: [.66, .76, .86], l: [1.50, 1.60, 1.70], f: [.74, .82, .88, .66], a: [.18, .25, .31] },
  night:  { oro: .20, o: [.62, .74, .92], sol: [-.35, .85, -.25], s: [.50, .60, .78], l: [1.12, 1.24, 1.44], f: [.60, .72, .90, .60], a: [.14, .21, .34] },
  // el temporal de LAS ISLAS: ahi no hay velo oscuro encima, asi que es un nublado mas cerrado
  temporal: { oro: 0, o: [1, 1, 1], sol: [0, 1, .10], s: [.54, .60, .66], l: [.98, 1.03, 1.06], f: [.78, .83, .85, .50], a: [.20, .26, .30] },
};
LUZ.moon = LUZ.night;
// LAS ISLAS son otro mundo: el mapa en 3D, sin el mar nuevo ni su sol, y con su propio clima, casi siempre cubierto
const ISLA = { cloudy: { nombre: 'cloudy', mezcla: 1 }, storm: { nombre: 'temporal', mezcla: 1 }, clear: { nombre: 'clear', mezcla: 1 } };
function cielo() { if (!geoExterna.on) return clima(); const v = geoExterna.clima; return v && v.tormenta > .5 ? ISLA.storm : v && v.id === 'despejado' ? ISLA.clear : ISLA.cloudy; }
// la transformacion con la que se dibujo el mar en este cuadro: la camara la inclina. null = no hay mar nuevo (LAS ISLAS): derecha, y sin sol
const RECTA = { a: SC, b: 0, c: 0, d: SC, e: 0, f: 0 }; let marM = null, marT = -1e9;
function mundo() { if (MAR.M !== marM) { marM = MAR.M; marT = ahora(); } return marM && !geoExterna.on && ahora() - marT < 400 ? marM : null; }
// de cerca y de lomo (el poder RASANTE, la cobra, el tirabuzon) el avion necesita mas luz de relleno. Por vista de la hoja
const RELLENO = { 3: .16, 7: .16, 9: .16, 10: .16, y: .16, p: .16, j: .16, k: .16, q: .16, 4: .14, v: .14, 6: .12, w: .16, x: .16, 2: .06, m: .04, g: .14 };
const PASOS = 6;                                  // la luz en escalones: pixel art, no degrade
const CUALES = /planes\/([a-z0-9-]+)\/((?:sheet|skin_|variante|carga_|tren)[a-z0-9_]*?)\.png|enemies\/(harrier[a-z_]*|jet|chancha|resto_jet)\.png/;
const HELIS = /chinook|uh-1h|bell-212|sa330|a109/;
const FIC = new WeakMap(), POR_ID = new Map();
/** La ficha de una hoja por su nombre (`a4-skyhawk/sheet5`), o null. */
function porId(id) {
  // los tres A-4 comparten las bombas y el tren (sus hojas de siempre son iguales byte a byte): van una sola vez
  if (!FICHAS_AV[id]) id = id.replace(/^(a4q|a4c-skyhawk)\/(carga_bomba|tren)/, 'a4-skyhawk/$2');
  let f = POR_ID.get(id); if (f !== undefined) return f;
  const F = FICHAS_AV[id], av = !id.startsWith('enemies/'); f = null;
  if (F) f = { id, raiz: id.slice(0, id.length - F.v.length), capa: /\/(carga_|tren)/.test(id), perfil: /^(3|7|9|10|w|x|y|p|j|k|q)$/.test(F.v), enemigo: !av, boca: BOCA3D[id.split('/')[0]] || null, oro: !av ? 0 : /^(3|7|9|10|w|x|y|p|j|k|q|4|6|v|g)$/.test(F.v) ? 1 : .45, relleno: RELLENO[F.v] || 0, K: /^(4|6|9|v|w|x|g|j|k|q)$/.test(F.v) ? 1.5 : 1, F, h: null, sal: new Map(), sem: [...id].reduce((a, l) => (a * 31 + l.charCodeAt(0)) | 0, 7) & 1023 };
  POR_ID.set(id, f); return f;
}
/** La ficha de una hoja de avion (null = no es un avion). */
function ficha(img) {
  if (!img || !img.src) return null;
  let f = FIC.get(img); if (f !== undefined) return f;
  const m = CUALES.exec(img.src); f = null;
  if (m && !(m[1] && HELIS.test(m[1])) && !/\/three\//.test(img.src)) {
    let id = m[1] ? m[1] + '/' + m[2] : 'enemies/' + m[3];
    f = porId(id);
  }
  FIC.set(img, f); return f;
}
// LOS PIXELES DE LA HOJA, LEIDOS FUERA DEL HILO DEL JUEGO. Decodificar una hoja grande en el medio de un cuadro cuesta mas de 100 ms (es el
// tiron de docs/sistemas/RENDIMIENTO_21-12.md). La imagen se decodifica aparte y un hilo la pasa a numeros; armar una pose despues es solo
// cuentas sobre esos numeros. Hasta que llegan, el avion se dibuja como siempre.
// De cada pose se guarda solo su recuadro, a 3 bytes por pixel: el color (numero de paleta, 0 = aire), la normal y el rincon.
let obrero = null, pedidos = new Map(), nPed = 0;
const TRABAJO = `const lee=b=>{const c=new OffscreenCanvas(b.width,b.height),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0);const d=x.getImageData(0,0,b.width,b.height).data;b.close();return d;};
onmessage=e=>{const{id,c,n,w,h,fuego,vidrio}=e.data,W=c.width,R=Math.round(c.height/h),K=Math.round(W/w),C=lee(c),N=lee(n),caja=new Int32Array(R*K*5);let tot=0;
for(let r=0;r<R;r++)for(let k=0;k<K;k++){let x0=w,x1=-1,y0=h,y1=-1;for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(C[((r*h+j)*W+k*w+i)*4+3]>127){if(i<x0)x0=i;if(i>x1)x1=i;if(j<y0)y0=j;if(j>y1)y1=j;}
const a=x1<0?0:x1-x0+1,l=x1<0?0:y1-y0+1;caja.set([tot,x0,y0,a,l],(r*K+k)*5);tot+=a*l;}
const d=new Uint8Array(tot*3),pal=new Uint8Array(768),P=new Map();let np=0;for(let q=0;q<R*K;q++){const[o,x0,y0,a,l]=caja.subarray(q*5,q*5+5),r=(q/K)|0,k=q%K;for(let j=0;j<l;j++)for(let i=0;i<a;i++){const z=((r*h+y0+j)*W+k*w+x0+i)*4;if(C[z+3]<128)continue;const p=(o+j*a+i)*3,v=C[z]<<16|C[z+1]<<8|C[z+2];let t=P.get(v);
if(!t){if(np<255){t=++np;pal[t*3]=C[z];pal[t*3+1]=C[z+1];pal[t*3+2]=C[z+2];}else{let m=1e9;for(let g=1;g<256;g++){const u=Math.abs(pal[g*3]-C[z])+Math.abs(pal[g*3+1]-C[z+1])+Math.abs(pal[g*3+2]-C[z+2]);if(u<m){m=u;t=g;}}}P.set(v,t);}
d[p]=t;d[p+1]=Math.round(N[z]/18)|Math.round(N[z+1]/18)<<4;d[p+2]=Math.round(N[z+2]/17);}}
const boca=new Float32Array(R*K*4),vid=new Float32Array(R*K*3),r_=k=>pal[k*3],g_=k=>pal[k*3+1],b_=k=>pal[k*3+2];
for(let q=0;q<R*K;q++){const[o,x0,y0,a,l]=caja.subarray(q*5,q*5+5),V=[],G=[];
if(fuego)for(let j=0;j<l;j++)for(let i=0;i<a;i++){const p=(o+j*a+i)*3,k=d[p];if(k&&d[p+2]===15&&r_(k)>120&&r_(k)-b_(k)>60)G.push(i,j);}
if(G.length){let sx=0,sy=0,m=0;for(let i=0;i<G.length;i+=2){sx+=G[i];sy+=G[i+1];}const n=G.length/2,cx=sx/n,cy=sy/n;for(let i=0;i<G.length;i+=2)m=Math.max(m,Math.hypot(G[i]-cx,G[i+1]-cy));boca.set([cx+x0,cy+y0,m+.5,n],q*4);
for(let i=0;i<G.length;i+=2)for(let v=-1;v<2;v++)for(let u=-1;u<2;u++){const x=G[i]+u,y=G[i+1]+v;if(x<0||y<0||x>=a||y>=l)continue;const p=(o+y*a+x)*3,k=d[p];if(k&&d[p+2]<13&&r_(k)-g_(k)>34&&r_(k)-b_(k)>34)d[p+2]=13;}}
if(vidrio){for(let j=0;j<l;j++)for(let i=0;i<a;i++){const k=d[(o+j*a+i)*3];if(k&&g_(k)-r_(k)>=36&&b_(k)-g_(k)<=18&&b_(k)>=110)V.push([i,j,0]);}
let mejor=null,g=0;for(const s of V){if(s[2])continue;g++;s[2]=g;const pila=[s],M=[];while(pila.length){const e=pila.pop();M.push(e);for(const t of V)if(!t[2]&&Math.abs(t[0]-e[0])<3&&Math.abs(t[1]-e[1])<3){t[2]=g;pila.push(t);}}if(!mejor||M.length>mejor.length)mejor=M;}
if(mejor&&mejor.length>4){let sx=0,sy=0;for(const e of mejor){sx+=e[0];sy+=e[1];}vid.set([sx/mejor.length+x0+.5,sy/mejor.length+y0+.5,mejor.length],q*3);}}}
// (y se guarda por renglon, solo el tramo con avion: el aire era mas de la mitad. ren: de donde sale cada renglon, donde empieza y donde termina)
let nr=0,nt=0;for(let q=0;q<R*K;q++)nr+=caja[q*5+4];const ren=new Int32Array(nr*3);nr=0;for(let q=0;q<R*K;q++){const o=caja[q*5],a=caja[q*5+3],l=caja[q*5+4];caja[q*5]=nr;for(let j=0;j<l;j++){let i0=0,i1=a;while(i0<a&&!d[(o+j*a+i0)*3])i0++;while(i1>i0&&!d[(o+j*a+i1-1)*3])i1--;const b=(o+j*a)*3;d.copyWithin(nt*3,b+i0*3,b+i1*3);ren.set([nt-i0,i0,i1],nr*3);nr++;nt+=i1-i0;}}
const e_=d.slice(0,nt*3);
postMessage({id,d:e_,ren,caja,pal,cols:K,boca,vid},[e_.buffer,ren.buffer,caja.buffer,pal.buffer,boca.buffer,vid.buffer]);};`;
// DEL ARCHIVO, NO DE LA IMAGEN (23/12, el autor: "CUANDO CHOCAS a veces bajan los FPS"): al caer se leen las hojas del que sigue, y pedir el bitmap a un `Image`
// la decodifica de nuevo en el hilo del juego (60 a 200 ms por hoja con la CPU ÷4). Del archivo la decodifica aparte. Mismos pixeles; si no se puede, como antes.
const CRUDA = { premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
const deImagen = src => { const i = new Image(); i.src = src; return i.decode().then(() => createImageBitmap(i, CRUDA)); };
const imagen = src => typeof fetch !== 'function' ? deImagen(src) : fetch(src).then(r => r.blob()).then(b => createImageBitmap(b, CRUDA)).catch(() => deImagen(src));
function leeHoja(id, ok) {
  const nom = '../assets/' + (id.startsWith('enemies/') ? 'world/' : 'planes/') + id + '_up', F = FICHAS_AV[id], t0 = ahora(); marca('lee la hoja ' + id);
  Promise.all([imagen(nom + '.png'), imagen(F.n ? '../assets/planes/' + F.n + '_up_n.png' : nom + '_n.png')]).then(([c, n]) => {
    if (!obrero) { obrero = new Worker(URL.createObjectURL(new Blob([TRABAJO], { type: 'text/javascript' }))); obrero.onmessage = e => { const f = pedidos.get(e.data.id); pedidos.delete(e.data.id); if (f) f(e.data); }; }
    const k = ++nPed; pedidos.set(k, d => { marca('termina de leer la hoja ' + id); medida.leidas.push([id, Math.round(ahora() - t0), +(d.d.length / 1048576).toFixed(1)]); ok(d); }); obrero.postMessage({ id: k, c, n, w: F.w, h: F.h, fuego: !/^enemies|carga_|tren/.test(id), vidrio: !/carga_|tren|neptune|skyvan|chancha|resto/.test(id) }, [c, n]);
  }).catch(e => { console.warn('aviones: no se pudo leer ' + id, e); ok(null); });
}
// (los pixeles se guardan por NOMBRE, no por imagen: asi se pueden pedir antes de que el juego dibuje la hoja por primera vez)
const HOJAS = new Map(), espera = []; let enCurso = 0, peso = 0;
const PESO_MAX = 150 * 1048576, SIN_USO = 20000;   // lo que pueden ocupar las hojas leidas; pasado eso se suelta la que hace mas que no se dibuja
function carga(h) {
  h.pide = true; h.ya = false; enCurso++;
  leeHoja(h.id, d => { enCurso--; h.d = d; h.t = ahora(); if (d) peso += d.d.length; suelta(); sigue(); });
}
function sigue() { while (!enCurso && espera.length) { const h = HOJAS.get(espera.shift()); if (!h.pide) carga(h); } }
function suelta() {
  if (peso <= PESO_MAX) return; const T = ahora();
  for (const h of [...HOJAS.values()].filter(h => h.d && T - h.t > SIN_USO).sort((a, b) => a.t - b.t)) { peso -= h.d.d.length; h.d = null; h.pide = false; if (peso <= PESO_MAX) return; }
}
function hoja(id) { let h = HOJAS.get(id); if (!h) HOJAS.set(id, h = { id, d: null, pide: false, t: 0 }); return h; }
/** Las que van a hacer falta, de a una y sin apuro: que ningun avion cambie de dibujo a la vista. */
function adelanta(ids) { for (const id of ids) if (FICHAS_AV[id] && !hoja(id).pide && !espera.includes(id)) espera.push(id); sigue(); }
const VISTAS = ['', '3', '10', 'y', '2', 'm', 'v', '8', '4', '9', '7', '6', 'w', 'x', 'r', 'g', 'p', 'j', 'k', 'q'], ENEMIGOS = Object.keys(FICHAS_AV).filter(k => k.startsWith('enemies/'));
function lista(f) {
  const h = f.h || (f.h = hoja(f.id)); if (!h.pide) carga(h); if (!h.d) return false;
  h.t = ahora();
  if (!f.vista) { f.vista = true; if (f.F.v === '5') { const b = f.id.slice(0, -1); adelanta(['3', '10', 'y'].map(v => b + v)); if (!f.capa) adelanta(ENEMIGOS); adelanta(VISTAS.map(v => b + v)); } }
  return true;
}
/** EL AVION ELEGIDO, LEIDO ANTES DE VERLO (23/12, UPGRADE prendido de fabrica): si se piden recien al dibujarlo, los primeros cuadros en la pista salen con
 *  el dibujo de antes. La llama game.js en cada cuadro, desde el menu: el avion, sus ruedas y la carga que lleva. `pinta`: la del piloto, si hay.
 *  `sigue`: la del que entraria si cae o si cambias (23/12: al relevo se le veia un cuadro el dibujo de antes, y decodificarlo eran 18 ms). */
export function preparaAvion(pl, cargas, pinta, sigue) {
  const m = upgrade('aviones') && pl && /planes\/([a-z0-9-]+)\/sheet\.png/.exec(pl.sheet || ''); if (!m) return;
  const T = ahora(), b = m[1] + '/', faltan = [], cual = pinta && porId(b + 'skin_' + pinta) ? 'skin_' + pinta : 'sheet';
  // (y los que despegan con el: sus variantes, y TERO, que es la pintura del tutorial)
  for (const n of [cual + '5', cual, ...(sigue ? ['skin_' + sigue + '5', 'skin_' + sigue] : []), 'tren5', 'tren', ...cargas.map(c => 'carga_' + c + '5'), 'variante1', 'variante2', 'variante3', 'variante4', 'skin_tero5', 'skin_tero']) {
    const f = porId(b + n); if (!f) continue; const h = f.h || (f.h = hoja(f.id)); h.t = T; if (!h.pide) faltan.push(f.id); }
  if (faltan.length) adelanta(faltan); else calienta(b, cual, cargas);
}
// EL TIRON AL PRENDER RASANTE (23/12): la primera pose de esa camara tardaba 70 ms y la misma, despues, 1: era codigo que el motor todavia no habia compilado.
// Se ejercita antes, una pose cada 40 ms: chicas con el avion elegido (una de cada dos SIN achicar, que es otro camino: con el avion grande el poder va por ese) y,
// ya en vuelo y con las hojas del poder leidas, ocho de esas, primero chicas y despues al tamaño en que se van a ver. Una vez por pintura.
const TIBIO = { k: 0, e: 0, raiz: '', sig: 0 }, ENTRA = [['10', 9], ['10', 10], ['10', 11], ['10', 8], ['y', 6], ['y', 5], ['y', 4], ['y', 8]], CRECE = 1.985;   // (CRECE: cuanto mas grande se ve en el poder que en vuelo, medido)
/** A que ancho se arma la copia: en dieciseisavos de octava, y entero si casi llega. */
const talla = (quiere, fw) => quiere >= fw * .98 ? fw : Math.max(4, Math.round(fw * 2 ** (Math.round(Math.log2(quiere / fw) * 16) / 16)));
function calienta(b, cual, cargas) {
  const T = ahora(); if (T < TIBIO.sig) return; const hay = L => L.map(porId).filter(f => f && (f.h || (f.h = hoja(f.id))).d);
  if (TIBIO.k < 40) {
    const L = hay([cual, ...cargas.map(c => 'carga_' + c)].map(n => b + n + '5')); if (!L.length) return;
    const k = TIBIO.k++, f = L[(k >> 1) % L.length]; copia(f, (k * 5) % 13, k % 9, k % 2 ? f.F.fw : Math.round(f.F.fw * (.24 + (k % 5) * .02)), k % 4 ? 0 : k % 32);
  } else {
    if (!ULT || T - ULT.t > 100 || ULT.perfil) return; const raiz = ULT.pose[0].raiz, N = ENTRA.length; if (TIBIO.raiz !== raiz) { TIBIO.raiz = raiz; TIBIO.e = 0; } if (TIBIO.e >= N * 2) return;
    const [v, r] = ENTRA[TIBIO.e % N], L = hay([raiz, ...CUELGA.keys()].map(n => n + v)); if (!L.length) return;
    const chica = TIBIO.e++ < N; for (const f of L) copia(f, 6, r, chica ? Math.round(f.F.fw * .3) : talla(ULT.quiere * CRECE, f.F.fw), 0);
  }
  TIBIO.sig = T + 40;
}
/** ¿Este dibujo lo hace la pieza nueva? (lo preguntan `encimaHd` y `drawBorde`) */
export const esAvionNuevo = img => { if (!upgrade('aviones')) return false; const f = ficha(img); return !!f && lista(f); };
/** ¿Hace falta la hoja VIEJA de este dibujo? (render/precalentar.js) 0: si, no hay nueva · 1: la nueva esta en camino · 2: la nueva ya esta. La pasa al
 *  frente de la fila (delante de los enemigos), y mientras se pregunte no se suelta: la del poder RASANTE tiene que estar cuando se prende, aunque lleve rato sin dibujarse. */
export function hojaNueva(img) {
  const f = upgrade('aviones') && ficha(img); if (!f) return 0;
  const h = f.h || (f.h = hoja(f.id)); h.t = ahora(); if (h.d) return 2;
  if (!h.pide && !h.ya) { h.ya = true; const i = espera.indexOf(f.id); if (i >= 0) espera.splice(i, 1); espera.unshift(f.id); sigue(); } return 1;
}

/** Lo opaco de ese cuadro, en fracciones, de la hoja nueva ya leida (render/hud.js `opacoDe` abria la vieja, la gigante, recien al prenderse el
 *  poder: un tiron de medio segundo). null = no hay hoja nueva. */
export function cajaNueva(img, sx, sy, sw, sh) {
  const f = upgrade('aviones') && ficha(img), H = f && f.h && f.h.d; if (!H) return null;
  const q = (Math.round(sy / sh) * H.cols + Math.round(sx / sw)) * 5, [, x, y, w, h] = H.caja.subarray(q, q + 5), F = f.F, fh = F.fw * sh / sw;
  return w ? { l: (F.x + x) / F.fw, t: (F.y + y) / fh, r: (F.x + x + w) / F.fw, b: (F.y + y + h) / fh } : null;
}

const CACHE = new Map(), TOPE = 420;
export const medida = { vistas: new Set(), leidas: [], armados: 0, ms: 0, peor: 0, quieto: () => !enCurso && !espera.length, hay: () => CACHE.size };
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const mz = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
let luzK = '', luzV = null;
function luzDe(C) {
  const k = C.mezcla < 1 && C.antes ? C.antes + '>' + C.nombre + Math.round(C.mezcla * 8) : C.nombre;
  if (k !== luzK) { const B = LUZ[C.nombre] || LUZ.dusk, A = LUZ[C.antes], u = Math.round(C.mezcla * 8) / 8; luzK = k; luzV = C.mezcla < 1 && A ? { oro: A.oro + (B.oro - A.oro) * u, o: mz(A.o, B.o, u), sol: mz(A.sol, B.sol, u), s: mz(A.s, B.s, u), l: mz(A.l, B.l, u), f: mz(A.f, B.f, u), a: mz(A.a, B.a, u) } : B; }
  return luzV;
}
/** La luz de este cuadro y su nombre, para el Exocet que volas (render/exocet_nuevo.js). */
export const luzAhora = () => { const v = luzDe(cielo()); return [v, luzK]; };
const ahora = () => (typeof window !== 'undefined' && window.__p0 ? window.__p0() : performance.now());

// la boca apagada, sin luz: el borde, la pared del caño, el fondo y el cono del escape [r, g, b, cuanto esta metido adentro]
const CANO = [[66, 64, 61, .30], [98, 93, 87, .32], [34, 29, 26, .72], [62, 56, 50, .52]];
// el calor, de frio a blanco: al rojo, y con el turbo azul
const ROJO = [[0, 44, 10, 8], [.2, 92, 22, 14], [.35, 160, 38, 20], [.5, 222, 82, 28], [.65, 249, 140, 44], [.8, 255, 198, 106], [1, 255, 245, 216]];
const AZUL = [[0, 10, 18, 66], [.2, 22, 44, 128], [.35, 42, 88, 206], [.5, 66, 132, 246], [.65, 114, 182, 255], [.8, 182, 220, 255], [1, 247, 251, 255]];
const tono = (R, T, m) => { let i = 1; while (i < R.length - 1 && R[i][0] < T) i++; const a = R[i - 1], b = R[i], u = Math.max(0, Math.min(1, (T - a[0]) / (b[0] - a[0]))); return a[m] + (b[m] - a[m]) * u; };
/** EL MOTOR del jugador y de los que vuelan con el: `f` la palanca (0 apagado .. 1 a fondo), `az` cuanto turbo. Lo dice render/plane.js en cada cuadro. */
const MOTOR = { f: 0, az: 0, t: -1e9, seco: -1 };
export function motor(f, az) {
  MOTOR.t = ahora();
  if (run.fuel > 0) MOTOR.seco = -1; else if (MOTOR.seco < 0 || run.t < MOTOR.seco) MOTOR.seco = run.t;      // sin combustible: una brasa que se enfria en unos segundos
  MOTOR.f = Math.min(1, Math.max(f, MOTOR.seco < 0 ? 0 : .3 * (1 - (run.t - MOTOR.seco) / 2.5))); MOTOR.az = az;
}
/** El calor de una copia a esta fuerza: un lienzo chico con los pixeles de la boca, para poner encima. */
function llama(r, f, az, perfil) {
  if (perfil && f > 0) f = Math.min(1, f + .18);   // de costado se ve la boca de sesgo, sin el centro: mas caliente
  const cal = r[6], k = Math.round(f * 14) * 4 + Math.round(az * 3); if (!cal.length || k < 4) return null;
  let L = r[7].get(k); if (L) return L;
  let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (let i = 0; i < cal.length; i += 4) { x0 = Math.min(x0, cal[i]); x1 = Math.max(x1, cal[i]); y0 = Math.min(y0, cal[i + 1]); y1 = Math.max(y1, cal[i + 1]); }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, [c, x] = lienzo(w, h), D = x.createImageData(w, h), d = D.data, F = Math.pow((k >> 2) / 14, .65), z = (k & 3) / 3, bo = .22 + .46 * F * F;   // (`bo`: cuanto llega al borde; a fondo, casi todo)
  for (let i = 0; i < cal.length; i += 4) { const T = Math.round(F * (bo + (1 - bo) * Math.pow(cal[i + 2], .8)) * 18) / 18, q = ((cal[i + 1] - y0) * w + cal[i] - x0) * 4; for (let m = 0; m < 3; m++) d[q + m] = tono(ROJO, T, m + 1) * (1 - z) + tono(AZUL, T, m + 1) * z; d[q + 3] = 255 * cal[i + 3] * Math.min(1, Math.max(0, (T - .05) / .2)); }
  x.putImageData(D, 0, 0); L = [c, x0, y0, w, h]; r[7].set(k, L); if (r[7].size > 4) r[7].delete(r[7].keys().next().value);
  return L;
}
/** Hacia donde quedo girado el dibujo respecto del mundo, en dieciseisavos de vuelta (+16 = espejado). Un tonel gira la hoja entera: la luz sigue
 *  viniendo de arriba. `m` = la transformacion del avion; `M` = la del mundo (render/mar_nuevo.js), que se inclina con la camara. */
function giro(m, M) {
  const c = M.d * m.c - M.c * m.d, d = M.a * m.d - M.b * m.c, det = (m.a * m.d - m.b * m.c) * (M.a * M.d - M.b * M.c);
  return (Math.round(Math.atan2(-c, d) / Math.PI * 8) + 16) % 16 + (det < 0 ? 16 : 0);
}
/** La copia de un cuadro a `n` pixeles de ancho, con la luz de ahora: [lienzo, x, y, w, h, filo] en pixeles del cuadro de `n`. En la mitad de
 *  abajo del lienzo va el filo solo, al rojo vivo, para prenderlo hacia el sol (`brilla`); `filo` = sus pixeles, de a dos numeros. */
function copia(f, col, row, n, gi) {
  const K = luzDe(cielo()), id = f.id + '|' + col + '|' + row + '|' + n + '|' + gi + '|' + luzK;
  let r = CACHE.get(id); if (r) { CACHE.delete(id); CACHE.set(id, r); return r; }
  medida.vistas.add(f.id); const t0 = ahora(), { fw, x: x0, y: y0, w: w0, h: h0 } = f.F, H = f.h.d, S = H.d, P = H.pal, Z = H.ren, ix = row * (COLS[f.F.v] || H.cols) + col, [o0, fx, fy, wa, ha] = H.caja.subarray(ix * 5, ix * 5 + 5);
  const g = n / fw, X0 = Math.floor(x0 * g), Y0 = Math.floor(y0 * g), w = Math.max(1, Math.ceil((x0 + w0) * g) - X0), h = Math.max(1, Math.ceil((y0 + h0) * g) - Y0), alto = f.capa ? h : h * 2;
  let ci = w, ca = h, cd = -1, cb = -1;
  const [c, x] = lienzo(w, alto), D = x.createImageData(w, alto), d = D.data, q0 = w * h, den = new Uint8Array(q0), nor = new Float32Array(q0 * 3), borde = [];
  const uno = n === fw, inv = fw / n;
  const [bx, by, bR, bN] = H.boca.subarray((row * H.cols + col) * 4, (row * H.cols + col) * 4 + 4), calor = [], an = (gi % 16) * Math.PI / 8, es = gi > 15 ? -1 : 1, co = Math.cos(an), si = Math.sin(an);
  // 1. achicar por promedio, con el borde duro
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let R = 0, G = 0, B = 0, A = 0, T = 0, a1 = 0, a2 = 0, a3 = 0, nf = 0, qf = 0, xa, xb, ya, yb;
    if (uno) { xa = i + X0 - x0; xb = xa + 1; ya = j + Y0 - y0; yb = ya + 1; }
    else { xa = Math.floor((i + X0) * inv) - x0; xb = Math.max(xa + 1, Math.floor((i + X0 + 1) * inv) - x0); ya = Math.floor((j + Y0) * inv) - y0; yb = Math.max(ya + 1, Math.floor((j + Y0 + 1) * inv) - y0); }
    for (let b = ya; b < yb; b++) for (let a = xa; a < xb; a++) { T++; const u = a - fx, v = b - fy; if (v < 0 || v >= ha) continue; const z = (o0 + v) * 3; if (u < Z[z + 1] || u >= Z[z + 2]) continue; const q = (Z[z] + u) * 3, k = S[q] * 3; if (!k) continue;
      if (bN && (S[q + 2] === 13 || (S[q + 2] === 15 && P[k] > 120 && P[k] - P[k + 2] > 60))) {
        // LA BOCA APAGADA: la pared del caño (la de abajo mira al cielo y agarra la luz), el fondo negro y el cono del escape
        const c = S[q + 2] === 13 ? -1 : Math.max(0, Math.min(1, (P[k] * .3 + P[k + 1] * .59 + P[k + 2] * .11 - 86) / 130)), ox = (a - bx) / bR, oy = (b - by) / bR, abajo = es * si * ox + co * oy;
        const p = c < 0 ? CANO[0] : c < .22 ? CANO[1] : c < .72 ? CANO[2] : CANO[3];
        R += p[0]; G += p[1]; B += p[2]; A++; a3 += p[3]; if (c < .22 && c >= 0) { const e = abajo * .95; a1 += es * si * e; a2 += co * e; } else if (c >= .72) { a1 += es * si * -abajo * .5; a2 += .35 - co * abajo * .5; }
        nf += c < 0 ? .45 : 1; qf += Math.max(0, c); continue; }
      R += P[k]; G += P[k + 1]; B += P[k + 2]; A++; a1 += (S[q + 1] & 15) / 7 - 1; a2 += (S[q + 1] >> 4) / 7 - 1; a3 += S[q + 2] / 15; }
    if (A < T * .34) continue;
    const p = j * w + i, q = p * 4; d[q] = R / A; d[q + 1] = G / A; d[q + 2] = B / A; d[q + 3] = f.capa || A > T * .6 ? 255 : 225; den[p] = 1; if (i < ci) ci = i; if (i > cd) cd = i; if (j < ca) ca = j; cb = j;
    nor[p * 3] = a1 / A; nor[p * 3 + 1] = a2 / A; nor[p * 3 + 2] = a3 / A; if (nf) calor.push(i, j, qf / nf, Math.min(1, nf / A));
  }
  // 2. la luz
  const { sol, s: Ls, l: Ll, f: F, a: ag } = K, chico = n < fw * .45;        // de lejos se lee la silueta, no el detalle: mas luz y el filo entero
  const vivo = [0, 1, 2].map(i => F[i] * 255 + (255 - F[i] * 255) * .42);
  // el dibujo girado o espejado: donde queda el cielo en la hoja (`ux`, `uy`) y como se da vuelta la normal
  const ux = Math.round(-es * si), uy = Math.round(-co), recto = gi === 0 || gi === 16;
  const hay = (a, b) => a >= 0 && b >= 0 && a < w && b < h && den[b * w + a] === 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const p = j * w + i; if (!den[p]) continue; const q = p * 4;
    const r0 = d[q], g0 = d[q + 1], b0 = d[q + 2], l = r0 * .3 + g0 * .59 + b0 * .11;
    if (nor[p * 3 + 2] > .9) continue;               // la tobera: su propia luz
    const xs = nor[p * 3] * es, ys = nor[p * 3 + 1], nx = recto ? xs : co * xs + si * ys, ny = recto ? ys : co * ys - si * xs, oc = nor[p * 3 + 2] / .8, nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), dp = nx * sol[0] + ny * sol[1] + nz * sol[2];
    let t = .34 + .30 * ny + .46 * Math.max(0, dp) - .42 * Math.max(0, oc - .25); const reb = ny < -.15 ? Math.min(.34, (-ny - .15) * .5) : 0;
    t += f.perfil && !K.oro ? -.06 : f.relleno;                                                     // (el poder con tormenta, sin relleno: quedaba encendido)
    if (chico) t += .24;
    if (f.capa) t = (t - .34) * .62 + .04;                                                          // lo que cuelga va a la sombra del ala: poco contraste adentro
    t = Math.round(Math.max(0, Math.min(1, t)) * PASOS) / PASOS;
    const anillo = bN && Math.hypot(((i + X0 + .5) * inv - x0 - bx) / bR, ((j + Y0 + .5) * inv - y0 - by) / bR) < 1.75;   // (alrededor de la boca no hay filo: en el labio del caño quedaban puntos blancos sueltos)
    const cielo = !anillo && !hay(i + ux, j + uy), pie = !hay(i - ux, j - uy), lado = !hay(i - uy, j + ux) || !hay(i + uy, j - ux);
    // (en un borde empinado el pixel de arriba no alcanza: salia punteado. El costado que mira al cielo tambien se enciende, mas bajo)
    const cuesta = !cielo && !anillo && lado && ny > .05 && ((!hay(i - uy, j + ux) && !hay(i - uy + ux, j + ux + uy)) || (!hay(i + uy, j - ux) && !hay(i + uy + ux, j - ux + uy)));
    const lejos = chico && f.enemigo ? .20 : 0;                                                     // el enemigo lejano, un toque hacia la luz del filo: que no se pierda
    const filo = f.capa ? 0 : cielo ? F[3] * (chico ? 1 : .86) : cuesta ? F[3] * (chico ? .85 : .42) : 0, osc = !cielo && !cuesta && !chico && (pie || lado) ? .58 : 1;
    // los de pintura clara (Mirage, Pampa, A-4C) no se queman: pasado un tope la luz entra de a menos, y la chapa y las sombras se siguen viendo
    const v = l * (Ls[1] + (Ll[1] - Ls[1]) * t), doma = (v > 140 ? (140 + 95 * (1 - Math.exp((140 - v) / 95))) / v : 1) * (f.perfil && !K.oro ? .74 : 1) * (f.capa ? .84 : 1);
    // EL LOMO DORADO: el sol que resbala por lo que mira arriba y hacia el, y se apaga en unos pixeles. Entero en el poder RASANTE y en las piruetas
    // que muestran el avion grande; en vuelo, apenas
    let oro = 0; if (f.oro && K.oro && !f.capa && !anillo && !chico) { const T = f.oro === 1 ? 7 : 4; let n = 1; while (n < T && hay(i + ux * n, j + uy * n)) n++; const mira = Math.max(0, Math.min(1, .15 + .75 * ny + (f.perfil ? .45 * nx : 0))); oro = K.oro * f.oro * ((n < T ? (1 - (n - 1) / (T - 1)) ** 1.35 * (.30 + .70 * mira) : 0) + .22 * mira * mira) * (oc > .5 ? .5 : 1); }
    for (let m = 0; m < 3; m++) { let z = d[q + m] * .90 + l * .10; z *= (Ls[m] + (Ll[m] - Ls[m]) * t) * osc * doma; z += (ag[m] * 255 - z) * reb * osc; z += (F[m] * 255 - z) * Math.max(filo, lejos * osc) + (K.o[m] * 255 - z) * Math.max(0, oro - filo) + K.o[m] * 70 * oro; d[q + m] = z < 0 ? 0 : z > 255 ? 255 : z; }
    if (!f.capa && (cielo || cuesta || (f.oro === 1 && K.oro && !anillo && !hay(i + ux * 2, j + uy * 2)))) { const e = (p + q0) * 4; d[e] = vivo[0]; d[e + 1] = vivo[1]; d[e + 2] = vivo[2]; d[e + 3] = cielo ? 255 : 130; if (cielo) borde.push(i, j); } }
  x.putImageData(D, 0, 0);
  r = [c, X0, Y0, w, h, borde, calor, new Map(), bN ? [(bx + x0 + .5) / fw, (by + y0 + .5) / fw, bN] : null, cd < 0 ? null : { l: ci / w, t: ca / h, r: (cd + 1) / w, b: (cb + 1) / h }]; CACHE.set(id, r); if (CACHE.size > TOPE) CACHE.delete(CACHE.keys().next().value);
  const ms = ahora() - t0; medida.armados++; medida.ms += ms; if (ms > medida.peor) medida.peor = ms;
  return r;
}

const COLS = { r: 36, p: 36, g: 30, j: 30, k: 30, q: 30 };   // (las hojas anchas de los aviones grandes van en el doble de filas: el cuadro se busca de corrido)
const h1 = (a, b) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
// un lienzo aparte por llamada, de una ronda: reescribir siempre el mismo obliga a vaciar la cola de la placa (render/borde.js)
const RONDA = []; let turno = 0;
const ANCHO_SOL = 62;   // hasta donde llega el sol a lo ancho, en px de mundo: el mismo que en los barcos
/** La luz que se mueve, encima de la copia ya dibujada. `m`: la transformacion del avion; `izq`, `top`, `W`, `H`: donde quedo la copia. */
function brilla(c, f, r, m, mar, izq, top, W, H) {
  const [im, , , w, h, borde] = r, M = mar || RECTA, a0 = c.globalAlpha, px = W / w, py = H / h, em = Math.hypot(m.a, m.b), eM = Math.hypot(M.a, M.b), esc = eM / em, ancho = W / esc; if (ancho < 5 || a0 < .5) return;
  const sol = mar ? solAhora.f : 0, solX = M.a * solAhora.x + M.c * solAhora.y + M.e, R = ANCHO_SOL * 1.1 * eM, cy = top + H / 2, cerca = x => { const u = (m.a * x + m.c * cy + m.e - solX) / R; return Math.max(f.perfil ? .6 : 0, Math.exp(-u * u)); };   // (en el poder RASANTE el sol le da siempre)
  const filo = (a, b, dy, al) => { c.globalAlpha = a0 * al; c.drawImage(im, a, h, b - a, h, izq + a * px, top + dy * py, (b - a) * px, H); };
  if (sol > .05) {
    // EL FILO hacia el sol, en tiras a lo ancho; de cerca, con un halo corrido un pixel
    const N = Math.min(8, Math.max(1, Math.round(w / 12)));
    for (let i = 0; i < N; i++) { const a = Math.round(i * w / N), b = Math.round((i + 1) * w / N), e = cerca(izq + (a + b) / 2 * px) * sol; if (e < .06) continue;
      filo(a, b, 0, e * .8); if (ancho > 30) { c.globalCompositeOperation = 'lighter'; filo(a, b, -1, e * .20); filo(a, b, 1, e * .16); c.globalCompositeOperation = 'source-over'; } }
    // LOS DESTELLOS, de un pixel del mar, que saltan de un lugar a otro del filo
    const n = borde.length / 2, q = Math.floor(run.t * 9);
    if (n > 4) { c.fillStyle = '#fffaf0'; for (let i = 0, t = Math.min(10, 3 + (ancho / 26 | 0)); i < t; i++) { const j = (h1(i + f.sem, 7 + ((q + i * 3) >> 2)) * n) | 0, X = izq + borde[j * 2] * px, Y = top + borde[j * 2 + 1] * py, v = h1(i + 90, q); if (h1(i + 60, q) > cerca(X) * .9) continue;
      c.globalAlpha = a0 * sol * (.6 + .4 * v); c.fillRect(X, Y, px, py);
      if (ancho > 30 && v > .62) { c.globalAlpha *= .55; const l = v > .85 ? 2 : 1; c.fillRect(X - l * px, Y, (l * 2 + 1) * px, py); c.fillRect(X, Y - l * py, px, (l * 2 + 1) * py); } } }
  }
  // EL RELAMPAGO
  const ry = Math.min(1, run.fgzTormenta || 0); if (ry > .03) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = a0 * ry * .5; c.drawImage(im, 0, 0, w, h, izq, top, W, H); c.globalCompositeOperation = 'source-over'; filo(0, w, 0, ry); }
  // LAS EXPLOSIONES de alrededor
  if (mar) for (const e of estallidos) { if (e.t > .5 || e.z < 3 || (!f.enemigo && Math.abs(e.z - PZ) > 45)) continue;
    const p = proj(e.x, e.y, e.z), det = m.a * m.d - m.b * m.c, X = M.a * p.x + M.c * p.y + M.e - m.e, Y = M.b * p.x + M.d * p.y + M.f - m.f, lx = (m.d * X - m.c * Y) / det, ly = (m.a * Y - m.b * X) / det, rad = (e.r || 8) * 2.4 * p.k * esc;
    if (!det || lx < izq - rad || lx > izq + W + rad || ly < top - rad || ly > top + H + rad) continue;
    turno = (turno + 1) % 8; const L = RONDA[turno] || (RONDA[turno] = lienzo(8, 8)), o = L[1]; if (L[0].width < w || L[0].height < h) { L[0].width = Math.max(w, L[0].width); L[0].height = Math.max(h, L[0].height); }
    const g = o.createRadialGradient((lx - izq) / px, (ly - top) / py, 0, (lx - izq) / px, (ly - top) / py, Math.max(2, rad / px)); for (let i = 0; i <= 8; i++) g.addColorStop(i / 8, `rgba(255,168,84,${(.85 * (1 - i / 8) ** 1.9).toFixed(3)})`);
    o.globalCompositeOperation = 'copy'; o.drawImage(im, 0, 0, w, h, 0, 0, w, h); o.globalCompositeOperation = 'source-in'; o.fillStyle = g; o.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = a0 * (1 - e.t / .5); c.drawImage(L[0], 0, 0, w, h, izq, top, W, H); }
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = a0;
}

// DONDE ESTA LA BOCA DEL ESCAPE EN CADA POSE, y hacia donde sopla: la misma cuenta de la camara del horno (tools/blender/hornear.py), asi se sabe
// tambien cuando queda tapada por el avion. De cada vista, [cabeceo, alabeo, guiñada, vuelta antes de alabear] de la fila `r` y la columna `c`; `p` = la trompa a nivel del poder
const G = Math.PI / 180, POSES = {
  '': (r, c) => [14 - r * 14, c * 15 - 60], 5: (r, c) => [14 - r * 3.5, c * 10 - 60], m: (r, c) => [[26, 20, -20, -26][r], c * 10 - 60], 2: (r, c) => [r ? -32 : 32, c * 10 - 60],
  4: (r, c) => [CAB4[r], c * 10 - 60], v: (r, c) => [c * 5, 0], 6: (r, c) => [90, -c * 10], 8: (r, c) => [r < 9 ? 14 - r * 3.5 : [32, -32, 25][r - 9], -c * 10],
  3: (r, c, p) => [14 - r * 7 + p, c * 5 - 68], 7: (r, c, p) => [p, -c * 15 - 8], 9: (r, c, p) => { const t = r * 60 + c * 10, k = Math.cos(t * G); return [t + p * k, -8 * k]; },
  w: (r, c, p) => { const t = r * 60 + c * 10, k = Math.cos(t * G); return [p * k, 180 - 8 * k, 0, t]; }, x: (r, c) => [90, -r * 60 - c * 10], y: (r, c, p) => r < 8 ? [24.5 - r * 7 + p, c * 10 - 68] : [p, c * 10 - 68, r * 10 - 85],
  10: (r, c, p) => r < 4 ? [p, c * 10 - 68, [-20, -10, 10, 20][r]] : r < 13 ? [28 - (r - 4) * 7 + p, c * 10 - 68] : [14 - (r - 13) * 14 + p, c * 15 - 98],
  r: (r, c) => [GIR.r[r], -c * 10], g: (r, c) => [GIR.g[r], -c * 12], p: (r, c, p) => delPoder(GIR.p[r], c * 10, p), j: (r, c, p) => delPoder(GIR.g[r], c * 12, p), k: (r, c, p) => delPoder(GIR.g[r + 7], c * 12, p), q: (r, c, p) => delPoder(GIR.g[r + 14], c * 12, p),
}, GIR = { r: [20, -20, -26], p: [0, 7, 14, 20, 25, 32, -7, -14, -20, -26, -32], g: Array.from({ length: 21 }, (_, i) => 45 + 13.5 * i) }, delPoder = (a, g, p) => { const k = Math.cos(a * G); return [a + p * k, -g - 8 * k]; }, CAB4 = [40, 75, 100, 130, 160, 190, 220, 250, 280, 310, 335, 25];
const camara = (x, y, z) => { const l = Math.hypot(x, .15 - y, z), f = [-x / l, (.15 - y) / l, -z / l], h = Math.hypot(f[0], f[2]), d = [-f[2] / h, 0, f[0] / h], a = [d[1] * f[2] - d[2] * f[1], d[2] * f[0] - d[0] * f[2], d[0] * f[1] - d[1] * f[0]]; return { p: [x, y, z], d, a, f }; };
const LEJOS = Math.hypot(2.25, 12.5), COLA = camara(0, 2.4, 12.5), COSTADO = camara(LEJOS * Math.cos(10 * G) * Math.sin(35.5 * G), .15 - LEJOS * Math.sin(10 * G), LEJOS * Math.cos(10 * G) * Math.cos(35.5 * G));
const por = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
/** Un punto del avion (y otro hacia donde apunta), puesto en la pose de una vista y visto por su camara. */
function mira(v, p, row, col, ra, X, Y, Z) {
  const [a, b, w = 0, t = 0] = POSES[v](row, col, ra), C = p ? COSTADO : COLA, h = Math.tan(12 * G) * 1.75 * (/^[469vwxgjkq]$/.test(v) ? 1.5 : 1), [ca, sa, cb, sb, cw, sw, ct, st] = [Math.cos(a * G), Math.sin(a * G), Math.cos(b * G), Math.sin(b * G), Math.cos(w * G), Math.sin(w * G), Math.cos(t * G), Math.sin(t * G)];
  const gira = (x, y, z) => { [y, z] = [y * ct - z * st, y * st + z * ct]; [x, y] = [x * cb - y * sb, x * sb + y * cb]; [y, z] = [y * ca - z * sa, y * sa + z * ca]; return [x * cw + z * sw, y, z * cw - x * sw]; };
  const P = gira(X, Y, Z), E = gira(0, 0, 1), q = P.map((u, i) => u - C.p[i]), n = por(q, C.f), l = Math.hypot(...q);
  return [.5 + por(q, C.d) / n / h / 2, .5 - por(q, C.a) / n / h / 2, por(E, C.d), -por(E, C.a), -por(E, q) / l];
}
/** [x, y, hacia donde sopla en pantalla (dx, dy), cuanto mira a la camara (1 de frente, 0 de canto, -1 de espaldas)]; x, y en fraccion del cuadro. */
function salida(f, row, col) {
  const k = row * 100 + col; let o = f.sal.get(k); if (!o) f.sal.set(k, o = mira(f.F.v, f.perfil, row, col, f.boca[2], 0, f.boca[0], f.boca[1])); return o;
}
const suave = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
/** LA LUZ DE LA TURBINA CUANDO EL CAÑO NO MIRA A LA CAMARA (22/12, el autor: "las luces de atras estan raras, estan por encima a veces"). Se pinta
 *  ANTES que el avion y corrida hacia donde sopla: asoma por atras de la cola y el avion la tapa. Los mismos colores que `tobera` (render/plane.js). */
function luzAtras(c, x, y, e, u, f, az, k) {
  const fb = Math.min(1, f), R = u * (3.2 + fb * 5 + az * 1.5) * (.92 + .08 * Math.sin(run.t * 30)), a0 = c.globalAlpha, op = c.globalCompositeOperation, s = Math.min(1, Math.hypot(e[2], e[3])), an = Math.atan2(e[3], e[2]);
  // (de canto el chorro se estira hacia atras; siempre nace en la boca: la mitad de adelante queda atras del fuselaje)
  const col = (r, b) => r.map((v, i) => Math.round(v + (b[i] - v) * az)).join(','), disco = (rad, ps, ade) => { const X = rad * ade * s, g = c.createRadialGradient(X, 0, 0, X, 0, rad); for (const [q, t, al] of ps) g.addColorStop(q, `rgba(${t},${Math.max(0, Math.min(1, al)).toFixed(3)})`); c.fillStyle = g; c.beginPath(); c.arc(X, 0, rad, 0, 6.2832); c.fill(); };
  c.save(); c.translate(x, y); c.rotate(an); c.scale(1 + .45 * s, 1 - .12 * s);
  c.globalAlpha = a0 * k; c.globalCompositeOperation = 'lighter'; disco(R * 2.3, [[0, col([255, 150, 70], [110, 170, 255]), .50 * fb], [.35, col([255, 150, 70], [110, 170, 255]), .20 * fb], [1, col([255, 150, 70], [110, 170, 255]), 0]], .10);
  c.globalCompositeOperation = 'source-over'; disco(R * .9, [[0, col([255, 176, 96], [200, 230, 255]), (.45 + .4 * fb) * fb], [.45, col([228, 116, 40], [90, 160, 255]), (.26 + .24 * fb) * fb], [1, col([180, 70, 22], [40, 100, 255]), 0]], .22);
  disco(R * .40, [[0, col([255, 246, 190], [244, 251, 255]), fb], [.5, col([255, 190, 76], [140, 200, 255]), .8 * fb], [1, col([240, 120, 30], [70, 140, 255]), 0]], .30);
  c.restore(); c.globalAlpha = a0; c.globalCompositeOperation = op; luz(c, x + e[2] * R * .5, y + e[3] * R * .5, R * 2.4, az > .5 ? [110, 170, 255] : [255, 150, 70], (cielo().nombre === 'night' ? .34 : .14) * fb * k);
}

// LAS POSES DE EN MEDIO (22/12, el autor: "se estan pisando dos movimientos?"). El juego tiene una pose cada 30° en la cobra y el mortal, y salta de 14° a
// 32° en las trepadas; para tapar el salto funde la pose de antes con la nueva, y se ven dos aviones. Con la vuelta entera cada 5° (la vista `v`) y los
// cabeceos que faltaban con los 13 alabeos (`m`), la trompa pasa por todas y no se funde nada. Solo desde la camara de atras.
const TROMPA = { a: 0, t: -9 }; let PASO = null;
const falta = (a, b) => ((b - a + 540) % 360 + 360) % 360 - 180;
/** La trompa dibujada (grados, + arriba) va hacia `meta` a lo sumo a `vel` grados por segundo. Devuelve cuanto le falta. */
function lleva(meta, vel) {
  const T = performance.now() / 1000, dt = T - TROMPA.t, d = falta(TROMPA.a, meta); TROMPA.t = T;
  TROMPA.a += dt > .15 || dt < 0 ? d : Math.max(-vel * dt, Math.min(vel * dt, d)); TROMPA.a = falta(0, TROMPA.a); return Math.abs(falta(TROMPA.a, meta));
}
const hermanas = img => { const f = upgrade('aviones') && !(run.hielo > .04) ? ficha(img) : null, v = f && porId(f.raiz + 'v'), m = f && porId(f.raiz + 'm'); return v && m && lista(v) && lista(m) ? f : null; };
/** ¿Estan las poses de en medio de este avion? `img`: su hoja de la cobra. */
export const vueltaLista = img => !!img && !!hermanas(img);
/** La trompa todavia no llego a la vertical (`meta`: 90 o -90): que siga por la vuelta en vez de saltar a la hoja del tirabuzon. */
export const enCamino = meta => lleva(meta, 620) > 3;
/** Otra vista muestra al avion con la trompa a `a`: de ahi arranca lo que siga. */
export function trompaEn(a) { TROMPA.a = a; TROMPA.t = performance.now() / 1000; }
/** Antes de dibujar el avion: que muestre la pose que corresponde entre la de antes y `meta`. `col`: el alabeo (0 a 12). `sola`: la maniobra ya mueve la
 *  trompa de a poco (la cobra, el mortal). Devuelve true si no hay que fundir. `finPose()` despues de la carga. */
export function poseSuelta(img, col, meta, sola) {
  PASO = null; const f = meta == null ? null : hermanas(img); if (!f) return false;
  const queda = lleva(meta, sola ? 620 : 320), a = TROMPA.a, A = Math.abs(a); if (!sola && queda < 2) return true;
  let v, r = 0, c = col;
  if (A <= 16) { v = '5'; r = Math.max(0, Math.min(8, Math.round((14 - a) / 3.5))); } else if (col === 6) { v = 'v'; c = ((Math.round(a / 5) % 72) + 72) % 72; }
  else if (A <= 29) { v = 'm'; r = (a > 0 ? 0 : 2) + (A > 23 === a > 0 ? 0 : 1); } else if (A <= 36) { v = '2'; r = a > 0 ? 0 : 1; }
  else { v = '4'; r = CAB4.reduce((m, g, i) => Math.abs(falta(a, g)) < Math.abs(falta(a, CAB4[m])) ? i : m, 0); }
  const g = porId(f.raiz + v); if (!g || !lista(g)) return false; PASO = { v, r, c }; return true;
}
export function finPose() { PASO = null; }
export const girando = () => !!(PASO && PASO.todo);
/** LAS DOS VUELTAS QUE EL JUEGO NO TENIA DESDE LA CAMARA DEL PODER (22/12, el autor, de la cobra invertida: "ahi esta raro"): saltaba a la vista de cola.
 *  `w` = panza arriba, la vuelta de cabeceo; `x` = trompa al cielo, girando sobre su eje. `img`: la hoja con la que se iba a dibujar; `g`: el angulo.
 *  Sin `g`, solo pregunta si esta. Se cierra con `finPose()`. */
export function posePoder(img, v, g) {
  PASO = null; const f = upgrade('aviones') && !(run.hielo > .04) ? ficha(img) : null, q = f && porId(f.raiz + v); if (!q || !lista(q)) return false;
  if (g != null) { const k = ((Math.round(g / 10) % 36) + 36) % 36; PASO = { v, r: (k / 6) | 0, c: k % 6 }; } return true;
}
/** Los cabeceos de en medio del poder (`y`: +24,5 a -24,5 cada 7°, y las dos medias guiñadas): entre dos filas va esta pose, en vez de fundir una con la
 *  otra. `img`: la hoja 3 o la 10. Sin `r`, solo pregunta si esta. */
export function medioPoder(img, r, c) {
  PASO = null; const f = upgrade('aviones') && !(run.hielo > .04) ? ficha(img) : null, q = f && porId(f.raiz + 'y'); if (!q || !lista(q)) return false;
  if (r != null) PASO = { v: 'y', r, c }; return true;
}
// GIRAR SOBRE EL EJE EN CUALQUIER PIRUETA (22/12, el autor: "que puedas girar sobre tu eje en cualquier pirueta y que el avion siempre tenga un movimiento
// logico"). Con la trompa levantada el juego giraba en la pantalla un dibujo solo, como una hoja de papel, y al volver saltaba al de verdad. Ahora hay una
// sola regla para todas: como tiene que estar el avion (la trompa `a`, y `g` cuanto rolo sobre su eje) y, de todas las poses que hay desde esa camara, la que
// mas se parece. No cambia nada del vuelo: solo que dibujo va.
// De cada camara, [vista, fila, columna, trompa, rolido]; `r`, `g`, `p`, `j`, `k`, `q` son las que se hornearon para esto (tools/blender/hornear.py)
const BIB = [[], []], DOS = Math.PI / 360;
{ const pon = (ras, v, R, K, fn) => { for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { const [a, g] = fn(r, c), ca = Math.cos(a * DOS), sa = Math.sin(a * DOS), cg = Math.cos(g * DOS), sg = Math.sin(g * DOS); BIB[ras].push([v, r, c, ca * cg, sa * cg, sa * sg, ca * sg]); } };
  pon(0, '8', 12, 36, (r, c) => [[14, 10.5, 7, 3.5, 0, -3.5, -7, -10.5, -14, 32, -32, 25][r], c * 10]); pon(0, 'r', 3, 36, (r, c) => [GIR.r[r], c * 10]); pon(0, 'g', 21, 30, (r, c) => [GIR.g[r], c * 12]);
  pon(0, 'v', 1, 72, (r, c) => [c * 5, 0]); pon(0, 'm', 4, 13, (r, c) => [[26, 20, -20, -26][r], 60 - c * 10]); pon(0, '6', 1, 36, (r, c) => [90, c * 10]);
  pon(1, 'p', 11, 36, (r, c) => [GIR.p[r], c * 10]); pon(1, 'j', 7, 30, (r, c) => [GIR.g[r], c * 12]); pon(1, 'k', 7, 30, (r, c) => [GIR.g[r + 7], c * 12]); pon(1, 'q', 7, 30, (r, c) => [GIR.g[r + 14], c * 12]);
  pon(1, '3', 5, 25, (r, c) => [14 - r * 7, 60 - c * 5]); pon(1, '9', 6, 6, (r, c) => [r * 60 + c * 10, 0]); pon(1, 'w', 6, 6, (r, c) => [-r * 60 - c * 10, 180]); pon(1, 'x', 6, 6, (r, c) => [90, r * 60 + c * 10]); }
const HACEN_FALTA = [['8', 'r', 'g'], ['p', 'j', 'k', 'q']], DE_PASO = [['v', 'm', '6'], ['3', '9', 'w', 'x']], ACT = { a: 0, g: 0, t: -9, on: false, ras: 0, vuelta: false, inv: false, pose: null }, RAD = 180 / Math.PI;
const arrima = (de, a, tope) => { const d = falta(de, a); return falta(0, de + Math.max(-tope, Math.min(tope, d))); };
// (y lo que lleva colgado, de lo que se dibujo recien: hasta que no esta en todas las poses se dibuja como siempre, que no titile una bomba)
const CUELGA = new Map();
function cuelgaLista(ras) { const T = ahora(); let ok = true; for (const [raiz, t] of CUELGA) { if (T - t > 1000) { CUELGA.delete(raiz); continue; } for (const v of [...HACEN_FALTA[ras], ...DE_PASO[ras]]) { const q = porId(raiz + v); if (q && !lista(q)) ok = false; } } return ok; }
/** Como va el avion en este cuadro. `img`: la hoja del tonel (8, o 7 en el poder). `base`: la trompa que pide el vuelo (grados); `rol`: el alabeo y los giros
 *  del dibujo (radianes, + a la derecha); `libre`: de eso, lo que giro el jugador. Devuelve null si no hay pirueta ni giro (o faltan las poses): el dibujo de
 *  siempre. Si no, { a: la trompa dibujada, rot: lo que ademas se inclina en pantalla }. La pose se pone con `poseActitud`. */
export function actitud(img, ras, base, rol, libre) {
  const f = upgrade('aviones') && !(run.hielo > .04) ? ficha(img) : null, R = run, T = performance.now() / 1000, dt = T - ACT.t, corto = dt >= 0 && dt < .15; ACT.t = T;
  if (!f || !lista(f) || !HACEN_FALTA[ras].every(v => { const q = porId(f.raiz + v); return q && lista(q); }) || !cuelgaLista(ras)) { ACT.on = false; return null; }
  const girado = (R.mvRoll || 0) + (R.mvGiro || 0), vuelta = R.mvMortal > .5, tira = (R.mv === 'cielo' || R.mv === 'barrena') && !!R.mvVert;
  if (vuelta && !ACT.vuelta) ACT.inv = Math.abs(falta(0, girado * RAD)) > 90; ACT.vuelta = vuelta;      // (empezada panza arriba, la vuelta va para el otro lado)
  let a = base, g = rol * RAD, vel = 320, rot = 0;
  if (vuelta) { a = ACT.inv ? -R.mvMortal : R.mvMortal; vel = 1100; }
  else if (tira) { a = R.mvVert > 0 ? 90 : -90; g = (R.mvVertG || 0) * RAD; vel = 620; }
  else if (!R.mv && R.mvCobra > .01) { const baja = Math.abs(R.mvGiro || 0) > .01; a = (baja ? -90 : 90) * R.mvCobra; g = R.mvTonelV != null ? R.mvTonelV - (baja ? 180 : 0) : libre * RAD; vel = 620; }   // (LAS ISLAS: la vertical)
  else if (R.mvTonelV != null) { a = 90; g = R.mvTonelV + libre * RAD; rot = R.mvGiro || 0; vel = 620; }    // (la G sostenida: ademas se acuesta en la pantalla)
  else if (R.mv === 'derrape') { a = base + (25 - base) * R.mvPose; vel = 620; }
  else if (R.mvCobra > .01) { a = Math.max(base, 100 * R.mvCobra); vel = 1100; }
  const pide = !!R.mv || vuelta || R.mvTonelV != null || R.mvCobra > .01 || Math.abs(libre) > .002;
  if (!ACT.on || ACT.ras !== ras || !corto) {
    if (!pide) { ACT.on = false; ACT.a = a; ACT.g = g; return null; }
    if (!corto || ACT.ras !== ras) { ACT.a = a; ACT.g = g; } ACT.pose = null; ACT.on = true; ACT.ras = ras;
  }
  ACT.a = arrima(ACT.a, a, vel * dt); ACT.g = arrima(ACT.g, g, Math.max(1250, (Math.abs(falta(ACT.g, g)) - 120) * 30) * dt);   // (si se atrasa mucho, apura: que no de la vuelta por el otro lado)
  if (!pide && Math.abs(falta(ACT.a, a)) < 2.5 && Math.abs(falta(ACT.g, g)) < 5) { ACT.on = false; return null; }   // ya esta como lo dibuja el vuelo
  return { a: ACT.a, rot };
}
/** Pone la pose de `actitud` para lo que se dibuje ahora (el avion y lo que cuelga). `finPose()` despues de la carga. */
export function poseActitud(img) {
  const f = ficha(img), ca = Math.cos(ACT.a * DOS), sa = Math.sin(ACT.a * DOS), cg = Math.cos(ACT.g * DOS), sg = Math.sin(ACT.g * DOS), q = [ca * cg, sa * cg, sa * sg, ca * sg], hay = {}, cuanto = p => Math.abs(q[0] * p[3] + q[1] * p[4] + q[2] * p[5] + q[3] * p[6]);
  let m = null, d = -1; for (const p of BIB[ACT.ras]) { const v = p[0]; if (hay[v] === undefined) { const h = porId(f.raiz + v); hay[v] = !!h && lista(h); } if (!hay[v]) continue; const u = cuanto(p); if (u > d) { d = u; m = p; } }
  // (la de recien se queda si es casi igual de parecida: en el medio de dos no titila)
  if (ACT.pose && hay[ACT.pose[0]] && Math.acos(Math.min(1, cuanto(ACT.pose))) - Math.acos(Math.min(1, d)) < .008) m = ACT.pose;
  ACT.pose = m; PASO = { v: m[0], r: m[1], c: m[2], todo: true };
}
/** Las puntas de ala del cuerpo recien dibujado, en la pose que sea: [izq x, y, der x, y] desde el centro, en fraccion del cuadro de la hoja base. */
export function puntasNuevas() {
  const P = ULT && ULT.pose && ahora() - ULT.t < 60 && PUNTA3D[ULT.pose[0].id.split('/')[0]]; if (!P) return null; const [f, r, k] = ULT.pose;
  return [-1, 1].flatMap(l => { const o = mira(f.F.v, f.perfil, r, k, P[3], l * P[0], P[1], P[2]); return [(o[0] - .5) * f.K, (o[1] - .5) * f.K]; });
}
/** PINTAR SOBRE LA CHAPA DEL AVION RECIEN DIBUJADO, en la pose que sea (25/12, el autor: "se estan viendo esos cuadrados alrededor del avion que cada vez que
 *  doblo se van moviendo para el lado contrario"): los remiendos caian donde estaba el ala en las hojas de antes. `pinta(x, punto, k)` dibuja en los pixeles
 *  del avion: `punto(u, z)` = donde cae el ala a `u` (-1 izquierda · +1 derecha) y `z` m hacia la trompa; `k` = pixeles por unidad del juego. Lo que no cae
 *  sobre el avion se recorta. Devuelve false si el avion no lo dibujo esta pieza. */
let SOBRE = null;
export function sobreLaChapa(c, pinta) {
  const U = ULT && ahora() - ULT.t < 12 && ULT.pose ? ULT : null, P = U && PUNTA3D[U.pose[0].id.split('/')[0]]; if (!P) return false;
  const [f, r, k] = U.pose, [im, , , w, h] = U.r; if (!SOBRE) SOBRE = document.createElement('canvas'); if (SOBRE.width < w || SOBRE.height < h) { SOBRE.width = Math.max(SOBRE.width, w); SOBRE.height = Math.max(SOBRE.height, h); }
  const x = SOBRE.getContext('2d'), X0 = U.r[1], Y0 = U.r[2], n = U.fw;
  x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, SOBRE.width, SOBRE.height);
  pinta(x, (u, z = 0, y = 0) => { const o = mira(f.F.v, f.perfil, r, k, P[3], u * P[0], P[1] + y, P[2] - z); return [o[0] * n - X0, o[1] * n - Y0]; }, 1 / U.px);
  x.globalAlpha = 1; x.globalCompositeOperation = 'destination-in'; x.beginPath(); x.save(); x.drawImage(im, 0, 0, w, h, 0, 0, w, h); x.restore();
  const m = c.getTransform(), sm = c.imageSmoothingEnabled; c.setTransform(U.m); c.imageSmoothingEnabled = false; c.drawImage(SOBRE, 0, 0, w, h, U.izq, U.top, U.W, U.H); c.setTransform(m); c.imageSmoothingEnabled = sm;
  return true;
}
/** Las puntas de ala panza arriba, como en data/anclas_ras.js: [izq x, y, der x, y] desde el centro del cuadro. */
export function puntasPoder(img, k) {
  const f = ficha(img), P = f && PUNTA3D[f.id.split('/')[0]]; if (!P) return null;
  return [-1, 1].flatMap(l => { const o = mira('w', true, (k / 6) | 0, k % 6, P[3], l * P[0], P[1], P[2]); return [o[0] - .5, o[1] - .5]; });
}
// EL SEA HARRIER, CON LA MISMA IDEA (22/12, el autor: "el harrier tambien qe tenga buena movilidad... sirve qe este bien horneado"): de todas las poses que
// hay de el, la que mas se parece a como esta. `harrier_giro` es la que se horneo para esto: de cola a de frente cada 5 grados, con 25 alabeos. [hoja, fila,
// columna, y el cuaternion]: guiñada (+ = la trompa a la izquierda), cabeceo y alabeo (+ = a la izquierda).
const cuat = (y, p, a) => { const cy = Math.cos(y * DOS), sy = Math.sin(y * DOS), cx = Math.cos(p * DOS), sx = Math.sin(p * DOS), cz = Math.cos(a * DOS), sz = Math.sin(a * DOS); return [cy * cx * cz + sy * sx * sz, cy * sx * cz + sy * cx * sz, sy * cx * cz - cy * sx * sz, cy * cx * sz - sy * sx * cz]; };
const HAR = []; let HPASO = null;
{ const pon = (v, R, K, fn) => { for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) HAR.push(['enemies/' + v, r, c, ...cuat(...fn(r, c))]); };
  pon('harrier_giro', 37, 25, (r, c) => [r * 5, 0, c * 5 - 60]); pon('harrier_cola', 9, 25, (r, c) => [0, 14 - r * 3.5, c * 5 - 60]);
  pon('harrier_pasa', 21, 13, (r, c) => [((r / 3) | 0) * 10, 10.5 - (r % 3) * 10.5, c * 10 - 60]); pon('harrier', 5, 25, (r, c) => [180, 10 - r * 5, 30 - c * 2.5]); }
/** Elige la pose (grados). Devuelve null si las hojas no estan (o UPGRADE esta apagado): el dibujo de siempre. Si no, si va espejada. `finHarrier()` despues. */
export function poseHarrier(y, p, a) {
  HPASO = null; const f = upgrade('aviones') ? porId('enemies/harrier_giro') : null; if (!f || !lista(f)) return null;
  y = falta(0, y); const esp = y < 0, q = esp ? cuat(-y, p, -a) : cuat(y, p, a), hay = {}; let m = null, d = -1;
  for (const e of HAR) { const v = e[0]; if (hay[v] === undefined) { const h = porId(v); hay[v] = h && lista(h) ? h : null; } if (!hay[v]) continue; const u = Math.abs(q[0] * e[3] + q[1] * e[4] + q[2] * e[5] + q[3] * e[6]); if (u > d) { d = u; m = e; } }
  HPASO = [hay[m[0]], m[1], m[2]]; return { espejo: esp };
}
/** El GR.3 que viene de frente: 25 alabeos en vez de 5. `rol` -1..1, + = se corre a la derecha del cuadro (y baja ese lado). false = el dibujo de siempre. */
export function poseJet(rol) {
  HPASO = null; const f = upgrade('aviones') ? porId('enemies/jet_fino') : null; if (!f || !lista(f)) return false;
  HPASO = [f, 0, Math.round((.5 - Math.max(-1, Math.min(1, rol)) * .5) * 24)]; return true;
}
export const finHarrier = () => { HPASO = null; };
/** La ficha y la pose que van de verdad: [ficha, fila, columna]. */
function pasa(f, row, col) { if (HPASO && f.enemigo) return HPASO; const g = PASO && !f.enemigo && (PASO.todo || !f.perfil || PASO.v === 'w' || PASO.v === 'y') ? porId(f.raiz + PASO.v) : null; return g && lista(g) ? [g, PASO.r, PASO.c] : [f, row, col]; }

// EL ULTIMO CUERPO DIBUJADO: donde quedo su boca. Lo usa `tobera` (render/plane.js) para poner el resplandor donde el caño se ve de verdad.
let ULT = null;
/** La boca del ultimo avion dibujado, en las coordenadas de `c` ahora: {x, y, k} (k: cuanto se la ve, 0 a 1). null = ese avion se dibujo como siempre. */
export function bocaNueva(c) {
  if (!ULT || !upgrade('aviones') || ahora() - ULT.t > 60) return null; if (!ULT.k) return { x: 0, y: 0, k: 0 };
  const m = c.getTransform(), det = m.a * m.d - m.b * m.c || 1, X = ULT.X - m.e, Y = ULT.Y - m.f;
  return { x: (m.d * X - m.c * Y) / det, y: (m.a * Y - m.b * X) / det, k: ULT.k };
}
/** El calor otra vez, encima del resplandor: que los pixeles de la boca no se borren abajo de la luz. */
export function bocaEncima(c, f, az) {
  if (!ULT || !ULT.boca) return; const L = llama(ULT.r, Math.min(1, f), az, ULT.perfil); if (!L) return;
  const s = c.imageSmoothingEnabled; c.save(); c.setTransform(ULT.m); c.imageSmoothingEnabled = false; c.globalAlpha = ULT.a; c.drawImage(L[0], ULT.izq + L[1] * ULT.px, ULT.top + L[2] * ULT.py, L[3] * ULT.px, L[4] * ULT.py); c.restore(); c.imageSmoothingEnabled = s;
}
/** La silueta del cuerpo recien dibujado, en lugar de la del cuadro de siempre (la leen la noche, las chispas y el tablero). */
export const cuerpoNuevo = s => { if (!ULT || !PASO || ahora() - ULT.t > 60) return s; const [im, , , w, h] = ULT.r; return { ...s, caja: ULT.r[9], img: im, sx: 0, sy: 0, sw: w, sh: h, dx: ULT.izq, dy: ULT.top, dw: ULT.W, dh: ULT.H, m: ULT.m }; };
/** Donde esta el vidrio de la cabina en este cuadro, en pixeles de la hoja de siempre: [x, y, cuantos] o null (render/borde.js, el destello). */
export function vidrioNuevo(img, sx, sy, sw, sh) {
  const f0 = ficha(img); if (!f0) return null; const [f, r, k] = pasa(f0, Math.round(sy / sh), Math.round(sx / sw)); if (!f.h || !f.h.d) return null;
  const H = f.h.d, q = (r * H.cols + k) * 3, n = H.vid[q + 2], fw = f.F.fw, e = f.K / f0.K, en = v => ((v / fw - .5) * e + .5) * sw - .5;
  return n ? [en(H.vid[q] + f.F.x), en(H.vid[q + 1] + f.F.y), n] : null;
}

/** Dibuja el cuadro con la hoja nueva. Devuelve false si no es un avion (o UPGRADE esta apagado): que siga el dibujo de siempre. */
/** `fuerza`: el motor de ESTE avion, si no es el del jugador (0 = estacionado). */
/** El avion nuevo, ya con su luz, en un lienzo APARTE (render/avion_roto.js lo corta: 23/12). Sin llama ni destellos. false = no hay hoja nueva. */
export function estampaAvion(c, img, sx, sy, sw, sh, W, H) {
  if (!upgrade('aviones')) return false; const f = ficha(img); if (!f || !lista(f)) return false;
  const n = Math.max(4, Math.min(f.F.fw, Math.round(W * f.K))), [im, X, Y, w, h] = copia(f, Math.round(sx / sw), Math.round(sy / sh), n, giro(RECTA, RECTA)), e = f.K, nh = n * sh / sw, dx = W * (1 - e) / 2, dy = H * (1 - e) / 2;
  c.drawImage(im, 0, 0, w, h, dx + X / n * W * e, dy + Y / nh * H * e, w / n * W * e, h / nh * H * e); return true;
}
export function dibujaAvion(c, img, sx, sy, sw, sh, dx, dy, dw, dh, fuerza) {
  if (c !== ctx || !upgrade('aviones')) return false;
  const f0 = ficha(img); if (!f0 || !(dw > 0)) return false;
  if (f0.capa) CUELGA.set(f0.raiz, ahora());
  const [f, row, col] = pasa(f0, Math.round(sy / sh), Math.round(sx / sw)); if (PASO && PASO.todo && f0.capa && f.F.v !== PASO.v) return true;   // (lo que cuelga todavia no llego en esta pose: antes que dibujarlo torcido, no va)
  // LO QUE CUELGA, SIEMPRE EN LA POSE DEL CUERPO RECIEN DIBUJADO (25/12, el autor: "el avion se desengancha… giro a la izquierda y el elemento baja hacia la
  // derecha"): la hoja del cuerpo y la de la carga llegan por separado, y con una sola lista quedaban en dos poses distintas. Sin su pose, no va
  if (f0.capa) { const U = ULT && ahora() - ULT.t < 12 ? ULT.pose : null; if (U ? !lista(f) ? f !== f0 || U[0].F.v !== f0.F.v : U[0].F.v !== f.F.v || U[1] !== row || U[2] !== col : f !== f0) return true; }
  if (!lista(f)) { if (!f.capa) ULT = null; return false; }
  if (f.K !== f0.K) { const e = f.K / f0.K; dx += dw * (1 - e) / 2; dy += dh * (1 - e) / 2; dw *= e; dh *= e; }
  const m = c.getTransform(), fw = f.F.fw;
  // el tamaño justo, en pasos de 1/16 de octava: el turbo o la camara lo achican de a poco y no hay que armar una copia por cuadro
  const quiere = dw * Math.hypot(m.a, m.b) / (SC / 2), n = talla(quiere, fw);
  const mar = mundo(), r = copia(f, col, row, n, giro(m, mar || RECTA)), [im, X, Y, w, h] = r, nh = n * sh / sw, sm = c.imageSmoothingEnabled;
  const izq = dx + X / n * dw, top = dy + Y / nh * dh, W = w / n * dw, H = h / nh * dh, propio = !f.capa && !f.enemigo;
  const vivo = ahora() - MOTOR.t < 300, fu = fuerza != null ? fuerza : vivo ? MOTOR.f : .8, az = fuerza != null || !vivo ? 0 : MOTOR.az, e = propio && f.boca ? salida(f, row, col) : null, k = e ? suave(.30, .85, e[4]) : 0;
  if (e && k < .98 && c.globalAlpha > .9 && c.globalCompositeOperation === 'source-over') {
    const cobra = run.mv === 'cobra' && f.K > 1, F = cobra ? Math.max(fu, 1.6 * (run.mvCobra || 0)) : fu;
    if (F > .02) luzAtras(c, dx + e[0] * dw, dy + e[1] * dh * sw / sh, e, dw / f.K / 84 * (cobra ? 3.2 : 2.4), F, az, 1 - k);
  }
  c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, w, h, izq, top, W, H);
  if (propio) {
    const L = llama(r, fu, az, f.perfil), px = W / w, py = H / h; if (L) c.drawImage(L[0], izq + L[1] * px, top + L[2] * py, L[3] * px, L[4] * py);
    const cor = e ? dw / f.K / 84 * 2.4 * 1.2 * (1 - k) : 0, lx = e ? dx + e[0] * dw + e[2] * cor : 0, ly = e ? dy + e[1] * dh * sw / sh + e[3] * cor : 0, al = c.globalAlpha, cx = m.a * (dx + dw / 2) + m.c * (dy + dh / 2) + m.e, cy = m.b * (dx + dw / 2) + m.d * (dy + dh / 2) + m.f;
    // (una copia transparente encima del mismo avion —un fundido, un fantasma— no cuenta)
    if (!(ULT && al < ULT.a && Math.hypot(cx - ULT.cx, cy - ULT.cy) < 4 && ahora() - ULT.t < 12))
      ULT = { r, m, quiere, perfil: f.perfil, a: al, izq, top, W, H, px, py, X: m.a * lx + m.c * ly + m.e, Y: m.b * lx + m.d * ly + m.f, cx, cy, boca: r[8], k, fw: n, pose: [f, row, col], t: ahora() }; medida.en = ULT;
  }
  if (!f.capa && c.globalCompositeOperation === 'source-over') brilla(c, f, r, m, mar, izq, top, W, H); c.imageSmoothingEnabled = sm;
  return true;
}

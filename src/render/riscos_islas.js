// LOS PEÑASCOS DE LAS ISLAS (25/12, el autor: "suelo y cerros"): las lajas de cuarcita paradas que coronan los cerros de Malvinas, y las piedras
// sueltas de los rios de piedra. SOLO SE VEN: no chocan ni cambian la altura del suelo (systems/islas/mundo.js); por eso nunca pasan de ALTO metros.
// De lejos se dibujan hasta dos veces y media mas grandes, y se achican a su medida al acercarse: si no, el cerro no tiene silueta.
// Las pinta la misma luz y los mismos colores del suelo (render/islas_finas.js, que es quien las crea y las llama por cuadro).
const THREE = (typeof window !== 'undefined' && window.THREE) || null;
const CEL = 34, RADIO = 2600, POR_CUADRO = 420, MAX = 2200, CHICAS = 650, ALTO = 5.5, FORMAS = 3;
const azar = (a, b, s) => { let n = (Math.imul(a, 374761393) ^ Math.imul(b, 668265263) ^ Math.imul(s, 1442695041)) | 0; n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
// el manchon (0..1): los peñascos van en grupos, con cresta pelada entre uno y otro
const grupo = (x, z) => { const a = x / 240, b = z / 240, i = Math.floor(a), j = Math.floor(b), s = v => v * v * (3 - 2 * v), u = s(a - i), w = s(b - j), m = (p, q, k) => p + (q - p) * k; return m(m(azar(i, j, 7), azar(i + 1, j, 7), u), m(azar(i, j + 1, 7), azar(i + 1, j + 1, 7), u), w); };
const R = { mallas: [], n: 0, cx: NaN, cz: NaN, barre: 0, hay: [] };

/** El filo de la loma en (x, z): cuanto se curva para abajo (1/m) y a cuantos metros queda la linea de la cresta. */
export function cresta(x, z, H, e = 110) {
  const c = H(x, z), E = H(x + e, z), W = H(x - e, z), S = H(x, z + e), N = H(x, z - e), k = H(x + e, z + e) + H(x - e, z - e) - H(x + e, z - e) - H(x - e, z + e);
  const gx = (E - W) / (2 * e), gz = (S - N) / (2 * e), a = (E + W - 2 * c) / (e * e), b = k / (4 * e * e), d = (S + N - 2 * c) / (e * e);
  const l = (a + d) / 2 - Math.hypot((a - d) / 2, b), t = 0.5 * Math.atan2(2 * b, a - d) + Math.PI / 2;
  return { h: c, k: -l, lejos: l < -1e-5 ? Math.abs((gx * Math.cos(t) + gz * Math.sin(t)) / l) : 1e9, rumbo: t + Math.PI / 2 };
}
// una forma: lajas inclinadas para el mismo lado, cada una con sus esquinas comidas
function forma(s) {
  const pos = [], nor = [], n = s === 2 ? 1 : 5;
  for (let i = 0; i < n; i++) {
    const r = k => azar(i + 3, k, 77 + s), an = n === 1 ? 0.62 : 0.16 + 0.16 * r(1), la = n === 1 ? 0.8 : 0.35 + 0.45 * r(2), al = n === 1 ? 0.6 : (0.45 + 0.55 * r(3)) * (1 - Math.abs(i - 2) * 0.16), x0 = n === 1 ? 0 : (i - 2) * 0.34 + (r(4) - 0.5) * 0.12, z0 = n === 1 ? 0 : (r(5) - 0.5) * 0.7, ti = n === 1 ? 0.1 : 0.42;
    const v = []; for (const y of [0, 1]) for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = v.length, j = () => (r(20 + q * 3) - 0.5) * 0.3, k = y ? 0.62 + 0.3 * r(9 + q) : 1; v.push([x0 + a * an * k + y * al * ti + j() * an, y ? al * (0.75 + 0.35 * r(40 + q)) : -0.35, z0 + b * la * k + j() * la]); }
    for (const [a, b, c, d] of [[4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]]) for (const t of [[a, b, c], [a, c, d]]) {
      const [p, q, w] = t.map(m => v[m]), u = q.map((e, m) => e - p[m]), o = w.map((e, m) => e - p[m]), N = [u[1] * o[2] - u[2] * o[1], u[2] * o[0] - u[0] * o[2], u[0] * o[1] - u[1] * o[0]], l = Math.hypot(...N) || 1;
      pos.push(...p, ...q, ...w); for (let m = 0; m < 3; m++) nor.push(N[0] / l, N[1] / l, N[2] / l);
    }
  }
  return { pos: new Float32Array(pos), nor: new Float32Array(nor) };
}
const VS = comun => `${comun}
in vec3 position,normal; in vec4 aP; in vec2 aQ; uniform mat4 projectionMatrix,viewMatrix; out vec3 vW,vN; out vec3 vL; flat out float vR;
void main(){ float d=length(aP.xz-uCam.xz),k=aP.w*(aP.w<1.9?1.-smoothstep(${(CHICAS * 0.7).toFixed(1)},${CHICAS.toFixed(1)},d):1.+1.5*smoothstep(260.,1500.,d))*(1.-smoothstep(${(RADIO * 0.72).toFixed(1)},${(RADIO * 0.97).toFixed(1)},d)); if(k<.05){ gl_Position=vec4(2.,2.,2.,1.); return; }
  float c=cos(aQ.x),s=sin(aQ.x); mat3 G=mat3(c,0.,s,0.,1.,0.,-s,0.,c); vN=G*normal; vL=position; vR=aQ.y; vW=aP.xyz+G*position*k; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const FS = (comun, RUIDO) => `${comun}
${RUIDO}
uniform vec3 uB1,uTopeT; uniform float uAmb,uSolT; in vec3 vW,vN; in vec3 vL; flat in float vR; out vec4 o; const vec3 SOL=vec3(1.,.66,.33);
void main(){ vec3 N=normalize(vN),V=vW-uCam; float t=length(V); if(dot(N,V)>0.) N=-N; vec2 q=abs(N.y)>.6?vW.xz:vec2(vW.x+vW.z,vW.y*1.3); float g=racimo(q+vR*91.,vec2(t/uFoc),5.),g2=racimo(q*.7+19.,vec2(t/uFoc),14.);
  // vetas a lo largo de la laja, liquen claro arriba y tierra humeda al pie
  float ve=smoothstep(.80,.92,fract(vL.y*4.5+vL.x*1.7+g2*.35)); vec3 c=vec3(.43,.42,.40)*(.84+.40*vR+(g-.5)*.45)*(1.-.30*ve); c=mix(c,vec3(.56,.55,.43),smoothstep(.60,.72,g2)*.45*smoothstep(-.1,.5,N.y)); c=mix(c,vec3(.150,.125,.095),(1.-smoothstep(-.05,.16,vL.y+(g-.5)*.15))*.8);
  float lado=clamp(.5+(dot(N,uSun)-uSun.y*N.y)*.75,0.,1.),lam=max(dot(N,uSun),0.); vec3 L=vec3(.31,.285,.325)*uAmb*(1.05+.35*N.y)*1.42*mix(.42,1.30,lado)+SOL*lam*1.25*uSolT; vec3 b=rampa(c*L,3);
  if(N.y>.5&&vW.y+(g2-.5)*40.>uNieveH+20.) b=mix(vec3(.47,.53,.61),vec3(.94,.96,.98),floor((.35+.6*lado)*6.)/5.)*min(1.,.50+.26*uAmb);
  float fd=1.-exp(-t*.00026*uBruma*mix(.40,mix(.60,1.25,clamp((uBruma-.6)/1.2,0.,1.)),exp(-max(vW.y,0.)/200.))); b=mix(b,uB1,fd); b*=1.-.28*uOscuro; b=mix(b,vec3(.92,.94,1.),uFlash*.55); o=vec4(min(b,uTopeT),1.); }`;

export function crear(escena, U, comun, RUIDO) {
  if (!THREE || R.mallas.length) return;
  const mat = new THREE.RawShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VS(comun), fragmentShader: FS(comun, RUIDO), uniforms: U, side: THREE.DoubleSide, fog: false });
  for (let s = 0; s < FORMAS; s++) {
    const f = forma(s), g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.nor, 3));
    g.setAttribute('aP', new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4)); g.setAttribute('aQ', new THREE.InstancedBufferAttribute(new Float32Array(MAX * 2), 2)); g.instanceCount = 0;
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = -89; escena.add(m); R.mallas.push(m); R.hay.push(0);
  }
}
/** Las piedras de una celda del mapa: [forma, x, y, z, tamaño, rumbo, tono] cada una. `libre(x, z)`: que ahi no haya nada de la base. */
export function celda(i, j, H, suelo, rios, libre, cerca = true) {
  const x = (i + azar(i, j, 1)) * CEL, z = (j + azar(i, j, 2)) * CEL, h0 = H(x, z), o = []; if (h0 < 25) return o;
  const c = cresta(x, z, H), alto = Math.min(1, Math.max(0, (h0 - 55) / 110)), en = alto * Math.min(1, c.k / 9e-4) * Math.max(0, 1 - c.lejos / 60) * Math.min(1, Math.max(0, (grupo(x, z) - 0.46) / 0.2)), rio = rios(x, z);
  const pon = (f, px, pz, t, r, k) => { if (libre(px, pz)) o.push([f, px, suelo(px, pz), pz, t, r, k]); };
  if (en > 0.18 && azar(i, j, 3) < 0.25 + en * 0.75) {
    const n = 1 + Math.floor(azar(i, j, 4) * 6 * en), sx = Math.cos(c.rumbo), sz = Math.sin(c.rumbo);
    // (a lo largo de la cresta, y todas las lajas acostadas parecido: es la misma capa de roca)
    for (let k = 0; k < n; k++) { const a = (azar(i, j, 10 + k) - 0.5) * CEL * 1.3, b = (azar(i, j, 20 + k) - 0.5) * 14; pon(k % 2, x + sx * a - sz * b, z + sz * a + sx * b, 2 + (ALTO - 2) * (0.35 + 0.65 * en) * Math.pow(azar(i, j, 30 + k), 1.4), -c.rumbo + (azar(i, j, 40 + k) - 0.5) * 0.5, azar(i, j, 50 + k)); }
  }
  if (cerca && rio > 0.45 || cerca && (en > 0.1 && azar(i, j, 5) < 0.6)) for (let k = 0; k < 4; k++) pon(2, x + (azar(i, j, 60 + k) - 0.5) * CEL, z + (azar(i, j, 70 + k) - 0.5) * CEL, 0.5 + 1.3 * azar(i, j, 80 + k) ** 2, azar(i, j, 90 + k) * 6.28, azar(i, j, 95 + k));
  return o;
}
/** Un cuadro (`mundo`: systems/islas/mundo.js, que lo pasa three-arena.js): cuando el ojo se corrio, rehace la lista de a poco (POR_CUADRO celdas) y recien al final la cambia entera. */
export function frame(ojo, mundo, E, pista) {
  if (!R.mallas.length || !mundo || !mundo.listo()) return;
  const og = mundo.org(), ax = ojo.x + og[0], az = ojo.z + og[1], N = Math.ceil(RADIO / CEL), L = 2 * N + 1;
  if (!R.lista && (!(Math.hypot(ax - R.cx, az - R.cz) < 130) || R.ox !== og[0] || R.oz !== og[1])) { R.lista = []; R.barre = 0; R.nx = ax; R.nz = az; R.ox = og[0]; R.oz = og[1]; if (Math.hypot(ax - R.cx, az - R.cz) > 900 || !(R.cx === R.cx)) R.ya = true; }
  if (!R.lista) return;
  if (R.ox !== og[0] || R.oz !== og[1]) { R.lista = null; R.cx = NaN; return; }
  const BIO = mundo.texturas().BIO, rios = (x, z) => { const i = Math.floor(x / mundo.MAP_CELL), j = Math.floor(z / mundo.MAP_CELL); return i < 0 || j < 0 || i >= mundo.MAP_NX || j >= mundo.MAP_NZ ? 0 : BIO[(j * mundo.MAP_NX + i) * 4 + 2] / 255; };
  const suelo = (x, z) => mundo.sueloH(x - og[0], z - og[1]);
  const libre = (x, z) => { const lx = x - og[0], lz = z - og[1]; if (pista && Math.hypot(lx - pista.x, lz - pista.z) < pista.largo * 0.7) return false; if (E) { for (const e of E.piezas) if (Math.abs(e.x - lx) < 24 && Math.abs(e.z - lz) < 24) return false; for (const s of E.soldados) if (Math.abs(s.x - lx) < 9 && Math.abs(s.z - lz) < 9) return false; for (const b of E.batallas || []) if (Math.hypot(b.x - lx, b.z - lz) < 420) return false; } return true; };
  const ci = Math.floor(R.nx / CEL), cj = Math.floor(R.nz / CEL); let n = R.ya ? L * L : POR_CUADRO; R.ya = false;
  for (; n > 0 && R.barre < L * L; n--, R.barre++) { const i = R.barre % L - N, j = Math.floor(R.barre / L) - N; if (i * i + j * j <= N * N) for (const p of celda(ci + i, cj + j, mundo.mapH, suelo, rios, libre, (i * i + j * j) * CEL * CEL < (CHICAS + 130) ** 2)) R.lista.push(p); }
  if (R.barre < L * L) return;
  R.hay.fill(0);
  for (const [f, x, y, z, t, r, k] of R.lista) { if (R.hay[f] >= MAX) continue; const g = R.mallas[f].geometry, u = R.hay[f]++; g.attributes.aP.array.set([x - og[0], y, z - og[1], t], u * 4); g.attributes.aQ.array.set([r, k], u * 2); }
  R.mallas.forEach((m, f) => { const g = m.geometry; g.instanceCount = R.hay[f]; g.attributes.aP.needsUpdate = g.attributes.aQ.needsUpdate = true; });
  R.lista = null; R.cx = R.nx; R.cz = R.nz;
}
export function ver(on) { for (const m of R.mallas) m.visible = on; }
if (typeof window !== 'undefined') window.__riscos = () => JSON.stringify(R.hay);

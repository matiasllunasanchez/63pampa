// LAS BATALLAS EN TIERRA, EN 3D (25/12): dibuja lo que mueve batalla.js. La llama teatro3d.js, que presta sus banderas y sus trincheras.
// SON MUCHOS (142): no va un objeto por soldado como en las bases, va UNA malla repetida por pose (InstancedMesh), asi que toda la gente
// cuesta lo que un puñado de piezas. Las trazadoras son una sola malla de lineas; el humo, otra sola, de cartelitos.
import { instancias, pedir } from './avion3d.js';
import { pose } from './batalla.js';
import { PELEA } from '../../data/islas_batallas.js';
const THREE = window.THREE || null;
const VE = { gente: 2600, cosa: 5000, bandera: 3200, trinchera: 4000, tiros: 6500, humo: 16000 };
const ESC = 4.6 / 2.08, MAX = 110, POR_HUMO = 22, HUMOS = 14;   // (ESC: el soldado exagerado de teatro3d.js)
const R = { poses: {}, m: null, q: null, e: null, v: null, s: null, lineas: null, bocas: null, humo: null };
const ARG = [1, 0.72, 0.3], GB = [1, 0.36, 0.16];

function puntos(sc) {
  const geo = (n, C) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setDrawRange(0, 0); const o = new C(); o.geometry = g; o.frustumCulled = false; o.renderOrder = 5; sc.add(o); return o; };
  R.lineas = geo(PELEA.TIROS * 2, THREE.LineSegments); R.lineas.material = new THREE.LineBasicMaterial({ vertexColors: true, fog: false });
  R.bocas = geo(PELEA.TIROS, THREE.Points); R.bocas.material = new THREE.PointsMaterial({ size: 3, sizeAttenuation: false, vertexColors: true, fog: false });
}
// (el copo de humo: redondo, con el borde comido de a pixeles y mas claro arriba)
function humoTex() {
  const N = 32, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d'), im = g.createImageData(N, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const dx = x - 15.5, dy = y - 15.5, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy) / (11.5 + 1.6 * Math.sin(a * 3 + 1) + 1.3 * Math.sin(a * 5));
    const l = d < 0.55 ? 215 : 180, k = (y * N + x) * 4, trama = ((x * 7 + y * 13) % 5) / 5;
    im.data[k] = im.data[k + 1] = im.data[k + 2] = l - (dy > 3 ? 25 : 0); im.data[k + 3] = d < 0.75 + 0.25 * trama ? (d < 0.7 ? 255 : 150) : 0;
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t;
}
/** Una copia mas de la malla `k`, con la matriz que esta en R.m. */
function copia(sc, k) {
  let G = R.poses[k];
  if (!G) { const M = instancias(k, MAX); if (!M) return; for (const x of M) sc.add(x); G = R.poses[k] = { M, n: 0 }; }
  if (G.n < MAX) G.M[0].setMatrixAt(G.n++, R.m);
}
function pone(sc, k, x, y, z, yaw, vuelco, esc) { R.e.set(0, Math.PI - yaw, vuelco); R.q.setFromEuler(R.e); R.v.set(x, y, z); R.m.compose(R.v, R.q, R.s.setScalar(esc)); copia(sc, k); }
function gente(sc, B) {
  for (const o of B.gente) {
    const k = pose(o); if (!k) continue;
    // (el que cae se va para atras; tirado, la cabeza queda para ese lado)
    const cae = o.vivo ? 0 : o.cae, tirado = k.startsWith('bt_caido');
    pone(sc, k, o.x, o.g - (o.hund || 0) + (o.salto ? Math.sin(cae * Math.PI) * o.salto : 0), o.z, o.yaw + (tirado ? Math.PI + 0.5 : 0), tirado ? 0 : -cae * 1.45, ESC);
    if (tirado && o.hombres > 1) pone(sc, k, o.x + 4, o.g, o.z + 3, o.yaw + 1, 0, ESC);
  }
  for (const c of B.camillas) {
    const b = c.bando === 'arg' ? 'arg' : 'brit', f = Math.floor(c.anim) % 3;
    if (c.est === 'lleva') { pone(sc, `bt_cam_${b}_${f === 1 ? '3' : '0'}`, c.x, c.g, c.z, c.yaw, 0, ESC); continue; }
    const p = c.est === 'carga' ? 'bt_rod_' + b : `isl_corre_${b}_${c.v ? '024'[f] : 0}`, q = `isl_corre_${b}_${c.v ? '240'[f] : 0}`, a = Math.cos(c.yaw) * 2.6, d = Math.sin(c.yaw) * 2.6;
    pone(sc, p, c.x + a, c.g, c.z + d, c.yaw + (c.est === 'carga' ? Math.PI : 0), 0, ESC); pone(sc, c.est === 'carga' ? p : q, c.x - a, c.g, c.z - d, c.yaw, 0, ESC);
  }
}
/** LOS VEHICULOS Y LAS ESTRUCTURAS, apoyados en la pendiente. La rota entra a mitad del reventon, tapada por el fuego. */
function cosas(sc, B) {
  for (const c of B.cosas) {
    const rota = !c.vivo && B.t - c.rotoT > 0.35;
    if (rota && c.C.desaparece) continue;
    R.v.set(-c.px, 1, -c.pz).normalize(); R.q.setFromUnitVectors(R.up, R.v); R.e.set(0, Math.PI - c.yaw, 0); R.q.multiply(R.q2.setFromEuler(R.e));
    R.v.set(c.x, c.g - 0.15, c.z); R.m.compose(R.v, R.q, R.s.setScalar(c.C.k)); copia(sc, rota ? c.C.rota : c.C.malla);
    if (c.vivo && c.C.rota) pedir(c.C.rota);
  }
}
function instala(sc, B, conGente) {
  for (const k in R.poses) R.poses[k].n = 0;
  if (B) { cosas(sc, B); if (conGente) gente(sc, B); }
  for (const k in R.poses) { const G = R.poses[k]; for (const x of G.M) { x.count = G.n; x.visible = G.n > 0; } if (G.n) G.M[0].instanceMatrix.needsUpdate = true; }
}
function trazadoras(B) {
  const L = R.lineas.geometry, p = L.attributes.position, c = L.attributes.color, b = R.bocas.geometry, bp = b.attributes.position, bc = b.attributes.color;
  let n = 0, m = 0;
  for (const q of B.tiros) {
    const C = q.arg ? ARG : GB, k = Math.min(q.t, 0.06);
    p.setXYZ(n * 2, q.x, q.y, q.z); p.setXYZ(n * 2 + 1, q.x - q.vx * k, q.y - q.vy * k, q.z - q.vz * k);
    c.setXYZ(n * 2, ...C); c.setXYZ(n * 2 + 1, C[0] * 0.55, C[1] * 0.45, C[2] * 0.4); n++;
    if (q.t < 0.05) { bp.setXYZ(m, q.x, q.y, q.z); bc.setXYZ(m++, 1, 0.92, 0.6); }
  }
  for (const a of [p, c, bp, bc]) a.needsUpdate = true;
  L.setDrawRange(0, n * 2); b.setDrawRange(0, m);
}
// EL HUMO: todas las columnas en una sola malla de cartelitos que miran a la camara (se rehace en cada cuadro: son 66 cuadrados)
function mallaHumo(sc, n) {
  const g = new THREE.BufferGeometry(), idx = [], uv = [];
  for (let i = 0; i < n; i++) { const a = i * 4, c = Math.cos(i * 1.9) * 0.5, s = Math.sin(i * 1.9) * 0.5; idx.push(a, a + 1, a + 2, a, a + 2, a + 3); for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) uv.push(0.5 + (x * c - y * s) * 0.72, 0.5 + (x * s + y * c) * 0.72); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 12), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 16), 4));
  g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uv), 2)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: humoTex(), vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  m.frustumCulled = false; m.renderOrder = 4; sc.add(m); return m;
}
function humo(sc, L, cam, viento) {
  if (!R.humo) R.humo = mallaHumo(sc, HUMOS * POR_HUMO);
  const p = R.humo.geometry.attributes.position, c = R.humo.geometry.attributes.color, e = cam.matrixWorld.elements;
  let n = 0;
  for (const B of L) {
    if (Math.hypot(B.x - cam.position.x, B.z - cam.position.z) >= VE.humo) continue;
    for (const h of B.humos) for (let i = 0; i < POR_HUMO && n < HUMOS * POR_HUMO; i++) {
      const u = (B.t * 0.04 + i / POR_HUMO) % 1, r = (11 + 34 * u) * (0.8 + 0.4 * ((i * 7) % 5) / 4) * h.k, g = 0.12 + 0.3 * u + (i % 3) * 0.025, al = Math.min(1, u * 9) * Math.pow(1 - u, 0.8) * 0.7;
      const x = h.x + viento[0] * u * u * 9 + Math.sin(i * 2.4) * 15 * h.k * u, y = h.g + 2 + 190 * h.k * u, z = h.z + viento[1] * u * u * 9 + Math.cos(i * 1.7) * 15 * h.k * u;
      // (de cerca se aclara: el humo adorna, no te tapa la vista)
      const ve = al * Math.max(0, Math.min(1, (Math.hypot(x - cam.position.x, y - cam.position.y, z - cam.position.z) - 60) / 240));
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b], q) => { p.setXYZ(n * 4 + q, x + (e[0] * a + e[4] * b) * r, y + (e[1] * a + e[5] * b) * r, z + (e[2] * a + e[6] * b) * r); c.setXYZW(n * 4 + q, g, g * 0.97, g * 0.94, ve); });
      n++;
    }
  }
  p.needsUpdate = c.needsUpdate = true; R.humo.geometry.setDrawRange(0, n * 6); R.humo.visible = n > 0;
}
/** Un cuadro. `H` = lo que presta teatro3d.js: { bandera, flamea, trinchera, viento: [x, z] }. */
export function frame(sc, L, cam, H) {
  if (!THREE || !L) return;
  if (!R.m) { R.m = new THREE.Matrix4(); R.q = new THREE.Quaternion(); R.e = new THREE.Euler(); R.v = new THREE.Vector3(); R.s = new THREE.Vector3(); R.q2 = new THREE.Quaternion(); R.up = new THREE.Vector3(0, 1, 0); puntos(sc); }
  const fuerza = Math.min(12, Math.hypot(...H.viento)), rumbo = -Math.atan2(H.viento[1], H.viento[0]);
  // (una sola se dibuja con gente y tiros: la mas cercana)
  let C = null, dc = 1e9;
  for (const B of L) {
    const d = Math.hypot(B.x - cam.position.x, B.z - cam.position.z);
    if (d < dc) { dc = d; C = B; }
    for (const t of B.trincheras) { if (d < VE.trinchera && !t.__g) { t.__g = H.trinchera(t); sc.add(t.__g); } if (t.__g) t.__g.visible = d < VE.trinchera; }
    for (const b of B.banderas) {
      if (d >= VE.bandera) { if (b.__g) b.__g.visible = false; continue; }
      if (!b.__g) { b.__g = H.bandera(b); b.__g.scale.setScalar(b.esc); sc.add(b.__g); }
      b.__g.visible = true; b.__g.position.set(b.x, b.g, b.z); b.__g.rotation.set(0, rumbo + Math.sin(B.t * 0.5 + b.fase) * 0.15, 0); H.flamea(b.__g, B.t, b.fase, fuerza, d);
    }
  }
  humo(sc, L, cam, H.viento);
  instala(sc, C && dc < VE.cosa ? C : null, dc < VE.gente);
  R.lineas.visible = R.bocas.visible = !!C && dc < VE.tiros;
  if (R.lineas.visible) trazadoras(C);
}
export function apagar(L) {
  for (const k in R.poses) for (const x of R.poses[k].M) x.visible = false;
  if (R.humo) R.humo.visible = false;
  if (R.lineas) R.lineas.visible = R.bocas.visible = false;
  for (const B of L || []) { for (const o of [...B.trincheras, ...B.banderas]) if (o.__g) o.__g.visible = false; }
}

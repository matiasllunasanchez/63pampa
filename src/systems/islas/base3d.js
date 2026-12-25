// LA BASE VIVA EN 3D (25/12): dibuja lo que mueve base.js. Como batalla3d.js, una malla repetida por pose: toda la gente, unas pocas pasadas.
import { instancias } from './avion3d.js';
import { pose } from './base.js';
import { ESCALA } from '../../data/islas_base.js';
const THREE = window.THREE || null;
const VE = { gente: 900, cosa: 5000 }, MAX = 32;
const R = { poses: {}, m: null };
function pone(sc, k, o, esc, medida) {
  let G = R.poses[k];
  if (!G) { const M = instancias(k, MAX); if (!M) return; for (const x of M) sc.add(x); G = R.poses[k] = { M, n: 0 }; }
  if (medida) { if (!G.k) { const g = G.M[0].geometry; g.computeBoundingBox(); const b = g.boundingBox; G.k = medida / Math.max(b.max.x - b.min.x, b.max.z - b.min.z); } esc = G.k; }
  if (G.n >= MAX) return;
  R.e.set(0, Math.PI - o.yaw, 0); R.q.setFromEuler(R.e); R.v.set(o.x, o.g, o.z); R.m.compose(R.v, R.q, R.s.setScalar(esc)); G.M[0].setMatrixAt(G.n++, R.m);
}
export function frame(sc, B, cam) {
  if (!THREE) return;
  if (!R.m) { R.m = new THREE.Matrix4(); R.q = new THREE.Quaternion(); R.e = new THREE.Euler(); R.v = new THREE.Vector3(); R.s = new THREE.Vector3(); }
  for (const k in R.poses) R.poses[k].n = 0;
  const d = B ? Math.hypot(B.x - cam.position.x, B.z - cam.position.z) : 1e9;
  if (d < VE.cosa) { for (const c of B.cosas) pone(sc, c.k, c, c.esc, c.medida); for (const r of B.ruedan) pone(sc, r.k, r, r.esc); }
  if (d < VE.gente) for (const o of B.gente) { const k = pose(o, B); if (k) pone(sc, k, o, ESCALA); }
  for (const k in R.poses) { const G = R.poses[k]; for (const x of G.M) { x.count = G.n; x.visible = G.n > 0; } if (G.n) G.M[0].instanceMatrix.needsUpdate = true; }
}
export function apagar() { for (const k in R.poses) for (const x of R.poses[k].M) x.visible = false; }

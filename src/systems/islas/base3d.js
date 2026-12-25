// LA BASE VIVA EN 3D (25/12): dibuja lo que mueve base.js. Como batalla3d.js, una malla repetida por pose: toda la gente, unas pocas pasadas.
// Con UPGRADE el edificio va aparte, con su sombra y sus vidrios, y todo lo demas apoya su sombra en el piso (edificio3d.js).
import { instancias } from './avion3d.js';
import { pose } from './base.js';
import { ESCALA } from '../../data/islas_base.js';
import * as edificio from './edificio3d.js';
import { LZ } from './luz3d.js';
const THREE = window.THREE || null;
const VE = { gente: 900, cosa: 5000 }, MAX = 32;
const R = { poses: {}, m: null, so: [], edi: null };
const caja = g => { if (!g.boundingBox) g.computeBoundingBox(); return g.boundingBox; };
function pone(sc, k, o, esc, medida) {
  let G = R.poses[k];
  if (!G) { const M = instancias(k, MAX); if (!M) return; for (const x of M) sc.add(x); G = R.poses[k] = { M, n: 0 }; }
  if (medida) { if (!G.k) { const g = G.M[0].geometry; g.computeBoundingBox(); const b = g.boundingBox; G.k = medida / Math.max(b.max.x - b.min.x, b.max.z - b.min.z); } esc = G.k; }
  if (R.conSombra && k !== 'bv_pozo') { const b = caja(G.M[0].geometry), u = o.rota ? 0.25 : 1, m = o.rol ? 0.3 : 99; R.so.push([o.x, o.g, o.z, Math.PI - o.yaw, Math.min(m, (b.max.x - b.min.x) / 2) * esc, b.max.y * esc * u, Math.min(m, (b.max.z - b.min.z) / 2) * esc]); }   // (la gente: el cuerpo, no los brazos abiertos)
  if (G.n >= MAX) return;
  R.e.set(0, Math.PI - o.yaw, 0); R.q.setFromEuler(R.e); R.v.set(o.x, o.g, o.z); R.s.setScalar(esc); if (o.rota) { const u = Math.min(1, o.cae / 0.9); R.s.y *= 1 - 0.8 * u; R.s.x *= 1 + 0.2 * u; }   // (rota: se aplasta)
  R.m.compose(R.v, R.q, R.s); G.M[0].setMatrixAt(G.n++, R.m);
}
// el edificio con luz: hace falta su malla (la misma) y UPGRADE
function conLuz(sc, c, cam) { if (!LZ.uFino.value) return false; if (!R.edi) { const M = instancias(c.k, 1); if (!M) return false; R.edi = M[0].geometry; } return edificio.poner(sc, c, R.edi, cam); }
export function frame(sc, B, cam) {
  if (!THREE) return;
  if (!R.m) { R.m = new THREE.Matrix4(); R.q = new THREE.Quaternion(); R.e = new THREE.Euler(); R.v = new THREE.Vector3(); R.s = new THREE.Vector3(); }
  for (const k in R.poses) R.poses[k].n = 0;
  const d = B ? Math.hypot(B.x - cam.position.x, B.z - cam.position.z) : 1e9;
  R.so.length = 0; R.conSombra = LZ.uFino.value > 0 && d < edificio.VE_SOMBRA; edificio.apagar();
  if (d < VE.cosa) { for (const c of B.cosas) if (c.k !== 'bv_terminal' || !conLuz(sc, c, cam)) pone(sc, c.k, c, c.esc, c.medida); for (const r of B.ruedan) pone(sc, r.k, r, r.esc); }
  if (d < VE.gente) for (const o of B.gente) { const k = pose(o, B); if (k) pone(sc, k, o, ESCALA); }
  for (const k in R.poses) { const G = R.poses[k]; for (const x of G.M) { x.count = G.n; x.visible = G.n > 0; } if (G.n) G.M[0].instanceMatrix.needsUpdate = true; }
  edificio.sombras(sc, R.so);
}
export function apagar() { edificio.apagar(); for (const k in R.poses) for (const x of R.poses[k].M) x.visible = false; }

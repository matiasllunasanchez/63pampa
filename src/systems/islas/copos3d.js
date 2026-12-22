// LAS ISLAS — LOS COPOS NEGROS EN 3D (22/12): los del pasillo (render/copos.js: la misma mancha, el mismo tamaño y la misma vida),
// puestos en la escena. Cada uno es un cartelito que mira a la camara, FIJO en su punto del mapa: un cerro o un buque lo tapan, y se ven
// bien desde cualquier rumbo y desde arriba. Que y cuando, systems/copos.js `pasoMapa`.
//
// NO TAPAN: van ANTES (renderOrder) que los misiles, las bombas, los aros y la mira, que quedan siempre encima; los carteles y el mapa
// son 2D, encima de todo; y cerca de un misil, de un buque o de la mira se transparentan, como en el pasillo.
import { COPOS as C } from '../../data/copos.js';
import { LADO, FORMAS, manchas, radio, alfa, cuidado } from '../../core/copos.js';
import { enMapa } from '../copos.js';
const THREE = window.THREE || null;
const R = { manchas: [], luces: [], mapas: [], v: null };

function texLuz() {
  const c = document.createElement('canvas'); c.width = c.height = 16;
  const g = c.getContext('2d');
  g.fillStyle = '#ffb352'; g.beginPath(); g.arc(8, 8, 7.5, 0, 6.2832); g.fill();
  g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(8, 8, 3.8, 0, 6.2832); g.fill();
  const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; return t;
}
export function crear(escena) {
  if (R.v || !THREE) return;
  R.v = new THREE.Vector3();
  const gs = [];
  for (let f = 0; f < FORMAS; f++) { const c = document.createElement('canvas'); c.width = c.height = LADO; gs.push(c.getContext('2d')); }
  // (de dia siempre: LAS ISLAS no tienen noche, su clima oscurece)
  manchas(false, (x, y, col) => { const g = gs[Math.floor(x / LADO)]; g.fillStyle = col; g.fillRect(x % LADO, y, 1, 1); });
  for (const { canvas: c } of gs) {
    const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; R.mapas.push(t);
  }
  const luz = texLuz(), nuevo = (map, orden) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false }));
    s.visible = false; s.renderOrder = orden; escena.add(s); return s;
  };
  for (let i = 0; i < C.MAX; i++) { R.manchas.push(nuevo(R.mapas[0], 3)); R.luces.push(nuevo(luz, 3)); }
}
export function apagar() { for (const s of R.manchas) s.visible = false; for (const s of R.luces) s.visible = false; }

/** Lo que un copo no puede tapar, en el mapa: los misiles y las bombas, los buques cerca (tres puntos del casco) y a donde apuntas. */
function puntosDe(A, tiros, buques, aro) {
  const P = [{ x: A.pos.x + A.fwd.x * 110, y: A.pos.y + A.fwd.y * 110, z: A.pos.z + A.fwd.z * 110 }];
  if (aro) P.push(aro);
  for (const q of tiros) if (q.k !== 'bala') P.push(q.p);
  for (const b of buques) if (b.vivo && Math.hypot(b.x - A.pos.x, b.z - A.pos.z) < 3000)
    for (const k of [-0.35, 0, 0.35]) P.push({ x: b.x + Math.sin(b.rot) * b.largo * k, y: b.h * 0.5, z: b.z - Math.cos(b.rot) * b.largo * k });
  return P;
}
/** Un cuadro. `res` = { x, y }: el lienzo en px logicos (los topes de data/copos.js estan en esos px). */
export function frame(cam, res, A, tiros, teatro, aro) {
  if (!R.v) return;
  const W = res.x, H = res.y;
  const L = enMapa();
  if (!L.length) { if (R.n) apagar(); R.n = 0; return; }
  R.n = L.length;
  cam.updateMatrixWorld();
  const v = R.v, f = cam.projectionMatrix.elements[5] * H / 2, cuida = [];
  const aPx = p => { v.set(p.x, p.y, p.z).project(cam); return v.z < 1 ? { x: (v.x + 1) * W / 2, y: (1 - v.y) * H / 2 } : null; };
  for (const p of puntosDe(A, tiros, teatro ? teatro.buques : [], aro)) { const q = aPx(p); if (q) cuida.push(q); }
  for (let i = 0; i < R.manchas.length; i++) {
    const s = R.manchas[i], l = R.luces[i], c = L[i];
    s.visible = l.visible = false;
    if (!c || c.t < 0) continue;
    const q = aPx(c);
    if (!q) continue;
    // (la profundidad de la camara, no la distancia: es la que achica en pantalla)
    v.set(c.x, c.y, c.z).applyMatrix4(cam.matrixWorldInverse);
    const z = -v.z, r = Math.min(radio(c), C.R_MAX * z / f), a = alfa(c) * Math.min(1, Math.max(0, (z - 6) / 14)) * cuidado(q.x, q.y, r * f / z, cuida);
    if (a > 0.02) {
      s.visible = true; s.position.set(c.x, c.y, c.z); s.scale.set(r * 2.5, r * 2.5, 1);
      s.material.opacity = a;
      if (s.material.map !== R.mapas[c.forma]) s.material.map = R.mapas[c.forma];
    }
    if (c.t < 0.1) {
      const k = 1 - c.t / 0.1, d = Math.max(1.5 * z / f, c.r * 0.9) * k * 2;
      l.visible = true; l.position.set(c.x, c.y, c.z); l.scale.set(d, d, 1); l.material.opacity = k;
    }
  }
}

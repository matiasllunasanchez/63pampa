// LAS ISLAS REALES — EL OBJETIVO EN 3D (prototipo I0): la BASE COSTERA del pasillo, horneada en Blender
// (assets/mallas/base_costera.js), con el mismo dibujo que el avion (avion3d.js `grupoDe`), apoyada en su
// explanada; y la MARCA: una columna naranja que sube desde ella y se ve de lejos y desde arriba
// (la del pasillo, en 2D, la pone game.js con islas.js `objetivoPasillo`). Destruida, queda aplastada y
// sin columna.
import * as avion3d from './avion3d.js';
import { upgrade } from '../../core/upgrade.js';
const THREE = window.THREE || null;
const R = { grupo: null, base: null, columna: null };
const ALTO_COLUMNA = 700, CAE_S = 1.6, CAMBIA_S = 0.75;   // m · s que tarda en caer · cuando entra la rota, tapada por el fuego
// LA LUZ (25/12, el autor: "marcar la luz hacia arriba, mas ancha y con mas velo"): un plano que mira siempre a la camara, con el
// corazon angosto y el velo a los costados. De lejos se ensancha para que no quede en un pelo
function luz() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64; const x = c.getContext('2d'), im = x.createImageData(64, 64);
  for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const u = Math.abs(i - 31.5) / 31.5, h = 1 - j / 63, q = (j * 64 + i) * 4;
    const v = Math.pow(1 - u, 2) * 0.42 + Math.exp(-u * u * 90) * 0.55; im.data[q] = im.data[q + 1] = im.data[q + 2] = 255; im.data[q + 3] = 255 * v * Math.pow(1 - h, 0.8) * Math.min(1, h * 30 + 0.3); }
  x.putImageData(im, 0, 0); const g = new THREE.PlaneGeometry(1, 1); g.translate(0, 0.5, 0);
  const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(1.0, 0.33, 0.03), transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  m.onBeforeRender = (r, s, cam) => { const p = m.parent.position, dx = cam.position.x - p.x, dz = cam.position.z - p.z; m.rotation.y = Math.atan2(dx, dz); m.scale.set(Math.max(46, Math.hypot(dx, dz) * 0.075), ALTO_COLUMNA, 1); m.updateMatrixWorld(); };
  m.frustumCulled = false; m.renderOrder = 4; return m;
}

export function frame(escena, o) {
  if (!THREE) return;
  if (!R.grupo) {
    R.grupo = new THREE.Group(); escena.add(R.grupo);
    R.columna = luz();   // (en lineal: three la vuelve a sRGB al dibujar — el naranja del acento del juego)
    R.grupo.add(R.columna);
  }
  R.grupo.visible = !!o;
  if (!o) return;
  // CON UPGRADE (23/12, exportar_estructuras.py): la base fina, y al destruirla, la rota. Hasta que llega la suya queda la que estaba
  const fina = upgrade('elementos'), cayo = o.vivo ? 0 : o.cayoT || 0, enPie = o.vivo || cayo < CAMBIA_S, clave = fina ? o.malla + (enPie ? '_fina' : '_rota') : o.malla;
  if (fina && o.vivo) avion3d.pedir(o.malla + '_rota');
  if (R.clave !== clave) { const b = avion3d.grupoDe(clave); if (b) { if (R.base) R.grupo.remove(R.base); R.base = b; R.clave = clave; R.grupo.add(b); } }
  R.grupo.position.set(o.x, o.g, o.z);
  const u = o.vivo ? 0 : Math.min(1, cayo / CAE_S), tiembla = u > 0 && u < 1 ? Math.sin(cayo * 70) * 0.5 : 0;
  if (R.base) {
    R.base.rotation.y = -o.rot;
    // SE DERRUMBA (25/12), no cambia de golpe: tiembla y se hunde, y la rota aparece alta y se asienta
    R.base.scale.set(1, o.vivo ? 1 : R.clave === o.malla + '_rota' ? 1 + 0.5 * (1 - Math.max(0, Math.min(1, (cayo - CAMBIA_S) / (CAE_S - CAMBIA_S)))) : R.clave === o.malla ? 1 - 0.7 * u : 1 - 0.35 * u, 1);
    R.base.position.x = tiembla;
  }
  R.columna.visible = o.vivo;
}

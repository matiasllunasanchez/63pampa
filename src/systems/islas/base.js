// LA BASE VIVA DE LA CABECERA (25/12, data/islas_base.js): el señalero, los mecanicos que sacan las calzas, los que acarrean cajones, los que
// tapan el pozo, la fila que trota, los que te saludan. La arma y la mueve teatro.js; la dibuja base3d.js. No toca la partida.
import { COSAS, GENTE, ACARREAN, FILAS, RUEDAN, CABECERA, HELI } from '../../data/islas_base.js';
import { PISTA } from '../../data/islas_teatro.js';
import { piso } from './pista.js';
const RAD = Math.PI / 180, VIVE = 1600, SUSTO = 220;   // m: mas lejos, esperan quietos; y hasta donde los tira al piso una bomba

/** `pista` { x, z, rot }, `sueloH(x, z)`, `ocupado(x, z, r)`: si ahi ya hay algo de la base. */
export function crear(pista, sueloH, ocupado = () => false) {
  const p = { ...pista, largo: PISTA.largo, ancho: PISTA.ancho }, sy = Math.sin(p.rot), cy = Math.cos(p.rot), v0 = CABECERA - p.largo / 2;
  const B = { t: 0, x: 0, z: 0, susto: 0, cosas: [], gente: [], ruedan: [] };
  // de (s, l) al mapa, con su piso: el asfalto sobre la pista, el suelo afuera
  B.en = (s, l) => { const v = v0 + s, x = p.x + sy * v + cy * l, z = p.z - cy * v + sy * l; return [x, z, Math.abs(l) < p.ancho / 2 && Math.abs(v) < p.largo / 2 ? piso(p, v, sueloH) : Math.max(0, sueloH(x, z))]; };
  B.rumbo = g => p.rot - Math.PI / 2 + g * RAD;   // (0 = para donde despegas; mismo giro que soldados.js: atan2(dz, dx))
  [B.x, B.z] = B.en(0, 0);
  for (const [k, s, l0, giro, esc, r] of COSAS) {
    let l = l0;
    // (si la base ya puso algo ahi, se corre para afuera)
    for (let i = 0; i < 8 && r && ocupado(...B.en(s, l), r); i++) l += Math.sign(l0) * 7;
    const [x, z, g] = B.en(s, l); if (g < 0.5) continue;   // (ni en el agua ni en la playa)
    B.cosas.push({ k, x, z, g, yaw: B.rumbo(giro), esc: esc || 1, medida: esc ? 0 : HELI });
  }
  GENTE.forEach(([rol, s, l, giro, s1, l1], i) => { const o = { rol, s, l, yaw: B.rumbo(giro), f: (i * 0.37) % 1, i, s1, l1, v: 0 }; [o.x, o.z, o.g] = B.en(s, l); if (o.g > 0.5) B.gente.push(o); });
  for (const A of ACARREAN) for (let i = 0; i < A.n; i++) B.gente.push({ rol: 'acarrea', A, u: i / A.n * 2, f: i * 0.3, i, v: A.v });
  for (const F of FILAS) for (let i = 0; i < F.n; i++) B.gente.push({ rol: 'fila', F, u: 0, f: i * 0.41, i, v: F.v });
  for (const [k, l, de, a, v, esc] of RUEDAN) B.ruedan.push({ k, l, de, a, v, esc, d: 0, ida: 1 });
  mover(B, 0);
  return B;
}
function va(B, o, s, l, ds, dl) { [o.x, o.z, o.g] = B.en(s, l); o.yaw = B.rumbo(Math.atan2(dl, ds) / RAD); }
function mover(B, dt) {
  for (const o of B.gente) {
    if (o.rol === 'acarrea') {
      // u: 0..1 yendo con el cajon, 1..2 volviendo
      const { de, a } = o.A, L = Math.hypot(a[0] - de[0], a[1] - de[1]); o.u = (o.u + dt * o.v / L) % 2;
      const ida = o.u < 1, k = ida ? o.u : 2 - o.u, l = (ida ? -0.7 : 0.7); o.caja = ida;
      va(B, o, de[0] + (a[0] - de[0]) * k + l * 0.5, de[1] + (a[1] - de[1]) * k + l, (a[0] - de[0]) * (ida ? 1 : -1), (a[1] - de[1]) * (ida ? 1 : -1));
    } else if (o.rol === 'fila') {
      const { de, a, n, paso } = o.F, L = Math.hypot(a[0] - de[0], a[1] - de[1]), T = L + n * paso; o.u = (o.u + dt * o.v) % T;
      const d = o.u - o.i * paso, k = d / L; o.fuera = d < 0 || d > L;
      // (de a dos, y no todos igual de derechos)
      if (!o.fuera) va(B, o, de[0] + (a[0] - de[0]) * k, de[1] + (a[1] - de[1]) * k + (o.i ? (o.i % 2 ? 0.9 : -0.9) + Math.sin(B.t * 0.7 + o.i * 2) * 0.25 : 2.6), a[0] - de[0], a[1] - de[1]);
    }
  }
  for (const r of B.ruedan) {
    if (r.rota) continue;
    const L = Math.abs(r.a - r.de), q = Math.sign(r.a - r.de) * r.ida; r.d += dt * r.v; if (r.d > L) { r.d = 0; r.ida = -r.ida; }
    const s = r.ida > 0 ? r.de + Math.sign(r.a - r.de) * r.d : r.a - Math.sign(r.a - r.de) * r.d; va(B, r, s, r.l + (r.ida > 0 ? 0 : 5), q, 0);
  }
}
/** Un cuadro. `P` = { x, z, alto (sobre el suelo), v }: el avion. */
export function paso(B, dt, P) {
  if (!B || Math.hypot(P.x - B.x, P.z - B.z) > VIVE) return;
  B.t += dt; B.susto = Math.max(0, B.susto - dt); B.v = P.v;
  for (const c of B.cosas) if (c.rota) c.cae += dt; for (const c of B.ruedan) if (c.rota) c.cae += dt;
  if (B.susto > 0) return;
  mover(B, dt);
  for (const o of B.gente) {
    o.f += dt;
    const cerca = o.x !== undefined ? Math.hypot(P.x - o.x, P.z - o.z) : 1e9;
    if (o.rol === 'saluda') o.sal = cerca < 75 || (o.sal && cerca < 260);
    if (o.rol === 'senal') { o.sal = P.v > 4; if (o.sal && cerca > 9) o.yaw = Math.atan2(P.z - o.z, P.x - o.x); }
    if (o.rol === 'calza' && !o.llego) {
      // salen corriendo con las calzas y se quedan trabajando al lado de los fierros
      if (B.t < 0.5 + o.i * 0.15) continue;
      const ds = o.s1 - o.s, dl = o.l1 - o.l, d = Math.hypot(ds, dl), m = 5.2 * dt; o.v = 5.2;
      if (d <= m) { o.llego = true; o.v = 0; continue; }
      o.s += ds / d * m; o.l += dl / d * m; va(B, o, o.s, o.l, ds, dl);
    }
  }
}
/** Una bomba cerca: todos al piso unos segundos, y lo que estaba ahi se rompe (25/12, el autor: "destruir cualquier estructura del suelo").
 *  Devuelve lo que se rompio, para que teatro.js ponga el estallido y el fuego amigo. */
export function bomba(B, x, z) {
  if (!B || Math.hypot(x - B.x, z - B.z) > SUSTO + 1000) return [];
  if (Math.hypot(x - B.x, z - B.z) < SUSTO + 200) B.susto = 6;
  const rotas = [...B.cosas, ...B.ruedan].filter(c => !c.rota && c.k !== 'bv_pozo' && Math.hypot(c.x - x, c.z - z) < (c.k === 'bv_terminal' ? 14 : 5) + 22);
  for (const c of rotas) { c.rota = true; c.cae = 0; }
  return rotas;
}
/** Lo que queda en pie de la cabecera, para la mira. */
export const enPie = B => (B ? [...B.cosas, ...B.ruedan].filter(c => !c.rota && c.k !== 'bv_pozo') : []);
/** El avion vuelve a la cabecera: los de las calzas, otra vez en su lugar. */
export function otraVez(B) { if (!B) return; B.t = 0; for (const o of B.gente) if (o.rol === 'calza') { const [, s, l] = GENTE[o.i]; o.s = s; o.l = l; o.llego = false; o.v = 0; [o.x, o.z, o.g] = B.en(s, l); } }
/** Que malla lleva cada uno ahora (null = no se ve). */
export function pose(o, B) {
  if (o.fuera || o.x === undefined) return null;
  if (B.susto > 0) return o.rol === 'senal' || o.rol === 'mec' || o.rol === 'calza' ? 'bv_mec_1' : 'isl_tierra_arg';
  const alterna = (s, n = 2) => Math.floor(o.f / s) % n;
  switch (o.rol) {
    case 'senal': return o.sal ? 'bv_senal_2' : 'bv_senal_' + alterna(0.55);
    case 'mec': return 'bv_mec_' + alterna(0.5 + (o.i % 3) * 0.2);
    case 'calza': return o.llego ? 'bv_mec_' + alterna(0.7) : 'bv_mec_corre_' + (o.v ? '024'[alterna(0.11, 3)] : 0);
    case 'pala': return 'bv_pala_' + alterna(0.75 + (o.i % 3) * 0.12);
    case 'saluda': return o.sal ? 'bv_saluda_' + alterna(0.24 + (o.i % 3) * 0.04) : 'bv_mira';
    case 'jefe': return 'bt_jefe_arg';
    case 'radio': return 'bt_radio_arg';
    case 'acarrea': return (o.caja ? 'isl_carga_arg_' : 'isl_corre_arg_') + '024'[alterna(0.2, 3)];
    case 'fila': return 'isl_corre_arg_' + '024'[alterna(0.15, 3)];
    default: return 'bv_mira';
  }
}

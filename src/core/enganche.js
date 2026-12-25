// LA MIRA QUE SE ENGANCHA (25/12, el autor: "la concentracion marca enemigos y si la mira pasa cerca tiene autoapuntar" · "apenas mata uno pasa al
// siguiente cerca"). Solo la CUENTA, sin dibujo ni estado del juego: quien lo llama dice donde estaria la mira LIBRE (la del mouse o la fija, en
// pantalla) y que se le puede tirar, con su lugar en pantalla. Suelta sola: basta con llevar la mira lejos del enganchado.
export const ENGANCHE = {
  CERCA: 30,     // px de mundo (480 de ancho): la mira pasa a esta distancia y se engancha
  SUELTA: 95,    // …y se suelta cuando la mira libre queda asi de lejos. Tambien es hasta donde salta al siguiente
  AVISA: 0.42,   // s de verdad del aviso: la mira se agranda y engrosa, y se cierra sobre el nuevo
  VIAJE: 0.14,   // s de verdad que tarda la mira en ir de uno a otro
};
const nuevo = () => ({ ref: null, sx: 0, sy: 0, k: 0, av: 9, mano: false, mira: null, v: null });
/** `st` es el enganche (de `engancheNuevo`). `cands` = [{ ref, x, y, z, sx, sy }]; `libre` = { x, y } o null (sin mira: suelta). `dt` del MUNDO,
 *  `dtv` de verdad. Devuelve true el cuadro que se engancha a otro. */
export function engancheNuevo() { return nuevo(); }
export function enganchePaso(st, cands, libre, dt, dtv) {
  if (!libre) { Object.assign(st, nuevo()); return false; }
  const d = c => Math.hypot(c.sx - libre.x, c.sy - libre.y);
  let c = st.ref && cands.find(q => q.ref === st.ref), mejor = null, md = 1e9;
  for (const q of cands) { const e = d(q); if (e < md) { md = e; mejor = q; } }
  const cayo = st.ref && !c;                                       // ya no esta: cayo o paso de largo
  if (c && d(c) > ENGANCHE.SUELTA) c = null;                       // te la llevaste lejos
  let va = c;
  if (mejor && (cayo ? md < ENGANCHE.SUELTA : md < ENGANCHE.CERCA && (!c || md < d(c) * 0.5))) va = mejor;
  const cambio = !!va && va.ref !== st.ref; st.av = cambio ? 0 : st.av + dtv;
  if (!va) { st.ref = null; st.v = null; st.k = Math.max(0, st.k - dtv / ENGANCHE.VIAJE); if (st.k > 0) { st.sx += (libre.x - st.sx) * (1 - st.k); st.sy += (libre.y - st.sy) * (1 - st.k); } return false; }
  if (cambio) { if (st.k <= 0) { st.sx = libre.x; st.sy = libre.y; } st.ref = va.ref; st.v = null; st.k = 0.001; }
  // LA VELOCIDAD DEL BLANCO, para tirarle adelante: de cuadro a cuadro, con el reloj del mundo (un salto de lugar no cuenta)
  if (st.mira && !cambio && dt > 1e-4) {
    const n = [va.x - st.mira.x, va.y - st.mira.y, va.z - st.mira.z].map(q => q / dt);
    if (n.every(q => Math.abs(q) < 400)) st.v = st.v ? st.v.map((q, i) => q + (n[i] - q) * 0.25) : n;
  }
  st.mira = { x: va.x, y: va.y, z: va.z };
  st.k = Math.min(1, st.k + dtv / ENGANCHE.VIAJE);
  const r = st.k >= 1 ? 1 : 1 - Math.pow(1 - st.k, 2);
  st.sx += (va.sx - st.sx) * r; st.sy += (va.sy - st.sy) * r;
  return cambio;
}
/** 1 recien enganchado .. 0 ya cerrada: cuanto le falta a la mira para afinarse. */
export const engancheAviso = st => { const u = 1 - Math.min(1, st.av / ENGANCHE.AVISA); return st.ref ? u * u * (3 - 2 * u) : 0; };
/** Adonde tirar para pegarle: el punto donde se cruzan la bala (`vel`, sale de `z0`) y el blanco. null = todavia no esta en la mira. */
export function engancheTiro(st, z0, vel) {
  if (!st.ref || !st.mira || st.mira.z <= z0 + 2) return null;
  const v = st.v || [0, 0, 0], t = (st.mira.z - z0) / Math.max(30, vel - v[2]);
  return { x: st.mira.x + v[0] * t, y: Math.max(0.3, st.mira.y + v[1] * t), z: z0 + vel * t };
}

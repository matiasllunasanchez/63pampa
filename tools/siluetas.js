#!/usr/bin/env node
// LAS SILUETAS DE LA FILA DE ARRIBA Y DE LA ESCUADRILLA, sacadas de las mallas 3D del juego (assets/mallas): los aviones de arriba, los buques de
// costado, la nariz o la proa a la derecha. Escribe src/data/siluetas.js entero. Se corre de nuevo solo si cambia una malla:
//   node tools/siluetas.js [salida]
// El portaaviones no tiene malla en assets/mallas (en el juego sale horneado de tools/models/buques.js). Su contorno se conserva del archivo que
// ya esta; para rehacerlo: Blender --background --factory-startup --python tools/blender/exportar_malla.py -- --modulo buques --modelo cv --k 1
// --max-tris 2600 --out /tmp/cv.js   y despues   CV=/tmp/cv.js node tools/siluetas.js
const fs = require('fs'), path = require('path'); global.window = {};
const RAIZ = path.join(__dirname, '..'), VIEJO = path.join(RAIZ, 'src/data/siluetas.js'), SALIDA = process.argv[2] || VIEJO;
const M = path.join(RAIZ, 'assets/mallas/'), AV = ['sky', 'dagger', 'supere', 'a4q', 'a4c', 'pampa', 'herc', 'mirage', 'pucara', 'mb339', 'neptune', 'learjet', 'citation', 'merlin', 'mu2', 'aerostar', 'commander', 'guarani', 'chinook_faa', 'chinook_ej', 'uh1h', 'bell212', 'puma_ej', 'puma_pna', 'a109', 't34c', 'skyvan'], BU = { buque_t42: 't42', buque_t21: 't21', buque_log: 'log', buque_cv: 'cv' };
const N = 1100;
function silueta(clave, archivo, buque) {
  require(archivo); const m = window.__MALLAS[clave], p = m.pos, T = [];
  for (let i = 0; i < p.length; i += 9) { const t = []; for (let k = 0; k < 9; k += 3) t.push(buque ? [-p[i + k + 2], -p[i + k + 1]] : [-p[i + k + 2], p[i + k]]); T.push(t); if (!buque) T.push(t.map(([x, y]) => [x, -y])); }
  const palas = [];
  if (!buque) for (const r of m.rotores || []) { palas.push(r); }
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const t of T) for (const [x, y] of t) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const lado = Math.max(x1 - x0, y1 - y0), e = N / lado, mg = 24, W = Math.ceil((x1 - x0) * e) + 2 * mg, H = Math.ceil((y1 - y0) * e) + 2 * mg, g = new Uint8Array(W * H);
  for (const t of T) { const q = t.map(([x, y]) => [(x - x0) * e + mg, (y - y0) * e + mg]), a = Math.floor(Math.min(...q.map(v => v[1]))), b = Math.ceil(Math.max(...q.map(v => v[1])));
    for (let j = a; j <= b; j++) { const c = []; for (let i = 0; i < 3; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % 3], yy = j + 0.5; if ((ay <= yy) !== (by <= yy)) c.push(ax + (yy - ay) / (by - ay) * (bx - ax)); } if (c.length === 2) { c.sort((u, v) => u - v); for (let i = Math.floor(c[0]); i <= Math.ceil(c[1]) - 1; i++) g[j * W + i] = 1; } } }
  const d = Math.round(N * (buque ? 0.011 : 0.004)), g2 = new Uint8Array(W * H);   // engordar apenas: los palos y las puntas no se pierden
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (g[j * W + i] && !(g[j * W + i - 1] && g[j * W + i + 1] && g[(j - 1) * W + i] && g[(j + 1) * W + i])) { for (let v = -d; v <= d; v++) for (let u = -d; u <= d; u++) if (u * u + v * v <= d * d) { const jj = j + v, ii = i + u; if (jj >= 0 && jj < H && ii >= 0 && ii < W) g2[jj * W + ii] = 1; } } else if (g[j * W + i]) g2[j * W + i] = 1;
  const q = (i, j) => i >= 0 && j >= 0 && i < W && j < H && g2[j * W + i], sig = new Map(), add = (a, b) => { const k = a.join(); (sig.get(k) || sig.set(k, []).get(k)).push(b); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (q(i, j)) { if (!q(i, j - 1)) add([i, j], [i + 1, j]); if (!q(i + 1, j)) add([i + 1, j], [i + 1, j + 1]); if (!q(i, j + 1)) add([i + 1, j + 1], [i, j + 1]); if (!q(i - 1, j)) add([i, j + 1], [i, j]); }
  const vueltas = []; for (const [k, v] of sig) while (v.length) { const l = [k.split(',').map(Number)]; let c = v.pop(); while (c.join() !== k) { l.push(c); c = sig.get(c.join()).pop(); } vueltas.push(l); }
  const area = l => Math.abs(l.reduce((s, a, i) => { const b = l[(i + 1) % l.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0) / 2);
  const dp = (l, eps) => { if (l.length < 3) return l; const [ax, ay] = l[0], [bx, by] = l[l.length - 1], L = Math.hypot(bx - ax, by - ay) || 1; let mx = 0, k = 0; for (let i = 1; i < l.length - 1; i++) { const h = L < 1.5 ? Math.hypot(l[i][0] - ax, l[i][1] - ay) : Math.abs((bx - ax) * (l[i][1] - ay) - (by - ay) * (l[i][0] - ax)) / L; if (h > mx) { mx = h; k = i; } } return mx <= eps ? [l[0], l[l.length - 1]] : [...dp(l.slice(0, k + 1), eps).slice(0, -1), ...dp(l.slice(k), eps)]; };
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, r3 = v => +v.toFixed(3);
  const loops = vueltas.filter(l => area(l) > N * N * 0.0006).sort((a, b) => area(b) - area(a)).map(l => { const h = l.length >> 1; return [...dp(l.slice(0, h + 1), 2.2).slice(0, -1), ...dp([...l.slice(h), l[0]], 2.2).slice(0, -1)].map(([x, y]) => [r3(((x - mg) / e + x0 - cx) / lado), r3(((y - mg) / e + y0 - cy) / lado)]).flat(); });
  const rot = palas.map(([rx, , rz, R, n]) => { const L = []; for (let i = 0; i < n; i++) { const a = Math.PI / 4 + i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), an = R * 0.045, ox = -rz, oy = rx, R2 = R * 0.86; L.push([[ox - s * an, oy + c * an], [ox + c * R2 - s * an, oy + s * R2 + c * an], [ox + c * R2 + s * an, oy + s * R2 - c * an], [ox + s * an, oy - c * an]].map(([x, y]) => [r3((x - cx) / lado), r3((y - cy) / lado)]).flat()); } return L; }).flat();
  return { ...(rot.length ? { r: rot } : {}), w: r3((x1 - x0) / lado), h: r3((y1 - y0) / lado), l: loops, palas };
}
// DE COSTADO (25/12, la lamina del misil contra la bomba): LADO=a4c,supere__exocet node tools/siluetas.js  las imprime, y no escribe nada
if (process.env.LADO) { for (const k of process.env.LADO.split(',')) { const { w, h, l } = silueta(k, M + k + '.js', true); console.log(`  ${k}: {w:${w},h:${h},l:${JSON.stringify(l)}},`); } process.exit(0); }
const out = {}; for (const k of AV) out[k] = silueta(k, M + k + '.js', false);
for (const k in BU) if (BU[k] !== 'cv') out[k] = silueta(BU[k], M + BU[k] + '.js', true); else if (process.env.CV) out[k] = silueta('cv', path.resolve(process.env.CV), true);
const previo = fs.existsSync(VIEJO) ? fs.readFileSync(VIEJO, 'utf8') : '';
const linea = k => { if (!out[k]) { const l = previo.split('\n').find(q => q.startsWith('  ' + k + ': ')); if (!l) throw new Error('falta la malla de ' + k + ' (ver el encabezado)'); return l; }
  const { w, h, l, r } = out[k]; return `  ${k}: {${r ? 'r:' + JSON.stringify(r) + ',' : ''}w:${w},h:${h},l:${JSON.stringify(l)}},`; };
const CAB = [
  "// LAS SILUETAS DE LA FILA DE ARRIBA Y DE LA ESCUADRILLA (22/12/2026, el autor: \"la silueta debe ser el avion qe tengo y el barco un estilo de barco",
  "// ingles\"): el contorno de cada malla 3D del juego (assets/mallas) — los aviones vistos de arriba, los buques de costado, la nariz o la proa a la",
  "// derecha—. SALE DE tools/siluetas.js: no se edita a mano. El largo mide 1 y el centro es (0, 0); `w` y `h` son lo que ocupa, `l` los contornos",
  "// (x, y, x, y…) y `r` las palas del rotor.",
  "export const SILUETAS = {"
].join('\n') + '\n';
fs.writeFileSync(SALIDA, CAB + [...AV, ...Object.keys(BU)].map(linea).join('\n') + '\n};\n');
console.log(SALIDA, AV.length + Object.keys(BU).length, 'siluetas');

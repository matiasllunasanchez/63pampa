// COVERAGE DEL UNIT (5/12/2026, el autor: "hagamos un coverage como la gente"). Sin dependencias: el coverage nativo de
// Node (`--experimental-test-coverage`, reporter lcov) sobre tools/unit.js y tools/regresion.mjs, y despues la cuenta sobre TODO src/ — los
// archivos que el unit ni importa cuentan con 0 lineas cubiertas (el nativo solo reporta lo que se cargo, y asi daba un 97%
// que no decia nada). Escribe coverage/lcov.info y coverage/resumen.txt e imprime el total y las carpetas.
//   npm run coverage   (tools/coverage.mjs)
import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const RAIZ = new URL('..', import.meta.url).pathname;
const SRC = join(RAIZ, 'src');
mkdirSync(join(RAIZ, 'coverage'), { recursive: true });
const LCOV = join(RAIZ, 'coverage', 'lcov.info');

const r = spawnSync(process.execPath, ['--test', '--experimental-test-coverage', `--test-coverage-include=src/**`,
  '--test-reporter=lcov', `--test-reporter-destination=${LCOV}`, '--test-reporter=spec', '--test-reporter-destination=stdout',
  'tools/unit.js', 'tools/regresion.mjs'], { cwd: RAIZ, encoding: 'utf8' });
const fallo = (r.stdout.match(/ℹ fail (\d+)/) || [])[1];
if (r.status !== 0) { process.stdout.write(r.stdout.slice(-3000)); console.error('UNIT FALLO: coverage sin medir'); process.exit(1); }

// lo que cargo el unit: lineas encontradas (LF) y cubiertas (LH) por archivo
const cub = {};
let f = null;
for (const l of readFileSync(LCOV, 'utf8').split('\n')) {
  if (l.startsWith('SF:')) { f = relative(RAIZ, l.slice(3)); cub[f] = cub[f] || { lf: 0, lh: 0 }; }
  else if (l.startsWith('LF:')) cub[f].lf = +l.slice(3);
  else if (l.startsWith('LH:')) cub[f].lh = +l.slice(3);
}
// TODO src/ (sin el bundle ni lo vendorizado): lo no cargado entra con sus lineas de codigo y 0 cubiertas
const todos = [];
(function rec(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) { if (n !== 'vendor') rec(p); }
    else if (n.endsWith('.js') && !n.endsWith('.bundle.js') && n !== 'webp_lista.js') todos.push(relative(RAIZ, p));
  }
})(SRC);
const lineasCodigo = p => readFileSync(join(RAIZ, p), 'utf8').split('\n').filter(l => { const t = l.trim(); return t && !t.startsWith('//') && !t.startsWith('*') && !t.startsWith('/*'); }).length;
const carpetas = {};
let LF = 0, LH = 0, cargados = 0;
for (const p of todos) {
  const c = cub[p] || { lf: lineasCodigo(p), lh: 0 };
  if (cub[p]) cargados++;
  const k = p.split('/').slice(0, 2).join('/').replace(/\.js$/, '');
  carpetas[k] = carpetas[k] || { lf: 0, lh: 0, n: 0 };
  carpetas[k].lf += c.lf; carpetas[k].lh += c.lh; carpetas[k].n++;
  LF += c.lf; LH += c.lh;
}
const pct = (a, b) => (b ? (100 * a / b).toFixed(1) : '0.0') + '%';
const filas = Object.entries(carpetas).sort((a, b) => b[1].lf - a[1].lf)
  .map(([k, c]) => `${k.padEnd(18)} ${pct(c.lh, c.lf).padStart(6)}  (${c.lh}/${c.lf} lineas, ${c.n} archivos)`);
const sinTocar = todos.filter(p => !cub[p]).map(p => ({ p, n: lineasCodigo(p) })).sort((a, b) => b.n - a.n).slice(0, 15)
  .map(x => `  ${x.p} (${x.n})`);
const txt = [`COVERAGE del unit sobre src/ — ${new Date().toISOString().slice(0, 10)}`,
  `TOTAL ${pct(LH, LF)} de lineas (${LH}/${LF}) · archivos cargados por el unit: ${cargados}/${todos.length} · tests fallados: ${fallo || 0}`, '',
  ...filas, '', 'Los mas grandes que el unit no carga:', ...sinTocar].join('\n');
writeFileSync(join(RAIZ, 'coverage', 'resumen.txt'), txt + '\n');
console.log(txt);

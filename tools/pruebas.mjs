// CORRER LAS PRUEBAS, VARIAS A LA VEZ (25/12/2026, el autor: "de que sirve correr tanto si hay fallas"). Cero fallas conocidas: si una
// falla, no pasa. Cada modo prueba una COPIA de lo que se commitea, no la carpeta: lo que otro chat tiene a medio escribir no molesta ni tapa.
//   node tools/pruebas.mjs rapida      lo del pre-commit en `dev`: el juego arma, unit, capas, HUD corto
//   node tools/pruebas.mjs regresion   la regresion y los logros, partidos
//   node tools/pruebas.mjs revisar     TODO, sobre el ultimo commit. Sin esto en verde, `main` no se mueve (tools/hooks/pre-push)
//   node tools/pruebas.mjs diaria      la regresion con otro azar, de fondo y sin apurar a la Mac (la larga tools/hooks/post-commit)
// Al final se puede decir QUE se prueba: un commit (de fabrica, HEAD), `indice` (lo que esta por commitearse) o `carpeta` (los archivos como estan
// ahora, sin commitear: `npm run check` y `npm run regresion`). Solo un commit revisado habilita `main`.
// Cuantas a la vez: A_LA_VEZ=4. Los registros quedan en la copia, en la carpeta temporal del sistema.
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, symlinkSync, writeFileSync, readFileSync, copyFileSync, existsSync, openSync, closeSync, appendFileSync } from 'node:fs';
import { tmpdir, cpus } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const MODO = process.argv[2], REF = process.argv[3] || (MODO === 'rapida' ? 'indice' : 'HEAD');
if (!['rapida', 'regresion', 'revisar', 'diaria'].includes(MODO)) { console.error('uso: node tools/pruebas.mjs rapida|regresion|revisar|diaria [commit|indice|carpeta]'); process.exit(2); }
const DIARIA = MODO === 'diaria', TODO = MODO === 'revisar';
const A_LA_VEZ = +process.env.A_LA_VEZ || (DIARIA ? 2 : Math.max(2, Math.min(8, cpus().length - 4)));
const VENTANAS = +process.env.VENTANAS || 2;   // (juegos abiertos a la vez, escondidos: con seis la Mac no da y las pruebas mienten)
const SEMILLA = process.env.SEMILLA || (DIARIA ? String(Date.now() % 1e9) : '1982');
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, encoding: 'utf8', maxBuffer: 1e9 }).trim();
const t0 = Date.now(), seg = t => ((Date.now() - t) / 1000).toFixed(0) + ' s';

// ---- LO QUE SE PRUEBA
/** La carpeta como esta, con los archivos nuevos de src/ y tools/, en un indice aparte: el de verdad no se toca. */
function arbolCarpeta() {
  const env = { ...process.env, GIT_INDEX_FILE: join(mkdtempSync(join(tmpdir(), 'rasante-indice-')), 'index') };
  const g = (...a) => execFileSync('git', a, { cwd: RAIZ, env, encoding: 'utf8', maxBuffer: 1e9 }).trim();
  g('read-tree', 'HEAD'); g('add', '-A', '--', 'src', 'electron', 'tools', 'package.json'); return g('write-tree');
}
const commit = REF === 'indice' || REF === 'carpeta' ? null : git('rev-parse', '--verify', REF + '^{commit}');
const arbol = commit ? git('rev-parse', commit + '^{tree}') : REF === 'indice' ? git('write-tree') : arbolCarpeta();
const REGISTRO = join(git('rev-parse', '--path-format=absolute', '--git-common-dir'), 'rasante_pruebas.jsonl');

/** Una carpeta nueva con ese arbol. Los assets son enlaces, uno por archivo que esta en git: si falta commitear uno, se nota. Nunca se borra
 *  nada: la carpeta temporal la limpia el sistema. */
function copiar() {
  const C = mkdtempSync(join(tmpdir(), 'rasante-pruebas-'));
  const lista = git('ls-tree', '-r', '-z', '--name-only', arbol).split('\0').filter(Boolean);
  const van = ['src', 'electron', 'tools', 'package.json', 'CHANGELOG.md', ...lista.filter(f => /^docs\/.*\.(md|json)$/.test(f))];   // (de docs/ los textos: las capturas pesan)
  const tar = spawnSync('git', ['archive', arbol, '--', ...van], { cwd: RAIZ, maxBuffer: 2e9 });
  if (tar.status || spawnSync('tar', ['-x', '-C', C], { input: tar.stdout }).status) throw new Error('no se pudo copiar el arbol: ' + tar.stderr);
  const carpetas = new Set();
  for (const f of lista) if (f.startsWith('assets/') && !f.endsWith('.DS_Store')) {
    const d = dirname(join(C, f)); if (!carpetas.has(d)) { mkdirSync(d, { recursive: true }); carpetas.add(d); }
    symlinkSync(join(RAIZ, f), join(C, f));
  }
  if (existsSync(join(RAIZ, 'assets/webp'))) symlinkSync(join(RAIZ, 'assets/webp'), join(C, 'assets/webp'));
  if (existsSync(join(RAIZ, 'src/data/webp_lista.js'))) copyFileSync(join(RAIZ, 'src/data/webp_lista.js'), join(C, 'src/data/webp_lista.js'));
  else writeFileSync(join(C, 'src/data/webp_lista.js'), 'export const WEBP = [];\n');
  symlinkSync(join(RAIZ, 'node_modules'), join(C, 'node_modules'));
  mkdirSync(join(C, 'registros'));
  return C;
}
const C = copiar(), log = n => join(C, 'registros', n + '.log');

// ---- LAS TAREAS
const tareas = [], informes = {};
const tarea = (n, cmd, args, o = {}) => tareas.push({ n, cmd, args, peso: 10, ...o });
const nodeTest = (n, archivo, o = {}) => tarea(n, 'node', ['--test', ...(o.sale ? ['--test-force-exit'] : []), ...(o.patron ? ['--test-name-pattern', o.patron] : []), archivo], { cuenta: true, ...o });
const enPartes = (n, archivo, N, peso) => { informes[n] = []; for (let i = 1; i <= N; i++) { const inf = log(`${n}_${i}`).replace(/log$/, 'json'); informes[n].push(inf);
  nodeTest(`${n}_${i}`, archivo, { peso, env: { PARTE: `${i}/${N}`, PARTE_INFORME: inf, SEMILLA } }); } };
const ventana = (n, archivo, peso, env = {}) => tarea(n, join(C, 'node_modules/.bin/electron'), [archivo], { ventana: true, peso, env });

if (!DIARIA) {
  tarea('sintaxis', 'python3', ['tools/check_syntax.py']); tarea('estado', 'node', ['tools/lint_state.js']); tarea('capas', 'node', ['tools/lint_layers.js']);
  nodeTest('unit', 'tools/unit.js');
}
if (MODO === 'rapida') nodeTest('hud_corto', 'tools/hud_matriz.mjs', { env: { HUD_RAPIDA: '1' }, salteadas: true });
else { enPartes('regresion', 'tools/regresion.mjs', 6, 60); enPartes('logros', 'tools/logros_juego.mjs', 3, 50); }
if (TODO) {
  nodeTest('opciones', 'tools/opciones.mjs', { sale: true }); nodeTest('controles', 'tools/controles.mjs', { sale: true, peso: 25 }); nodeTest('tutorial_mandos', 'tools/tutorial_mandos.mjs', { sale: true, peso: 100 });
  tarea('manejo', 'node', ['tools/feeltest.js']);
  ventana('arranque', 'tools/smoke.js', 60); ventana('cine', 'tools/fixture_cine.js', 12);
  for (const p of [1, 2, 3]) ventana('libro_' + p, 'tools/fixture_libro.js', 25 + 5 * p, { LIBRO_PARTE: String(p) });
}

// ---- CORRER
const hijos = new Set(), fallas = [];
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { for (const h of hijos) h.kill(); process.exit(130); });
const correr = t => new Promise(listo => {
  const fd = openSync(log(t.n), 'w'), ini = Date.now();
  const h = spawn(t.cmd, t.args, { cwd: C, env: { ...process.env, GIT_INDEX_FILE: undefined, GIT_DIR: undefined, ...(t.env || {}) }, stdio: ['ignore', fd, fd] }); hijos.add(h);
  const tope = setTimeout(() => { t.colgada = true; h.kill('SIGKILL'); }, DIARIA ? 3.6e6 : 6e5);
  const fin = rc => {
    clearTimeout(tope); hijos.delete(h); closeSync(fd); t.seg = (Date.now() - ini) / 1000;
    const txt = readFileSync(log(t.n), 'utf8'), n = k => +(txt.match(new RegExp(`^ℹ ${k} (\\d+)`, 'm')) || [])[1];
    let mal = t.colgada ? 'no termino' : rc !== 0 ? 'salio con ' + rc : null;
    if (!mal && t.cuenta) { t.pasaron = n('pass'); if (!(t.pasaron > 0)) mal = 'no corrio ninguna prueba'; else if (n('fail') || n('cancelled')) mal = 'fallas'; else if (n('skipped') && !t.salteadas) mal = n('skipped') + ' salteadas'; }
    if (mal) { fallas.push(t.n); console.log(`  ✗ ${t.n}: ${mal} (${t.seg.toFixed(0)} s) → ${log(t.n)}`);
      console.log(txt.split('\n').filter(l => /^\s*✖|✗|AssertionError|\[ERROR\]|Error:/.test(l)).slice(0, 8).map(l => '      ' + l.slice(0, 220)).join('\n')); }
    listo();
  };
  h.on('error', () => fin(-1)); h.on('close', fin);
});
async function todas() {
  const cola = tareas.sort((a, b) => b.peso - a.peso); let ventanas = 0;
  const obrero = async () => { for (;;) {
    const i = cola.findIndex(t => !t.ventana || ventanas < VENTANAS); if (i < 0) { if (!cola.length) return; await new Promise(r => setTimeout(r, 250)); continue; }
    const [t] = cola.splice(i, 1); if (t.ventana) ventanas++; await correr(t); if (t.ventana) ventanas--;
  } };
  await Promise.all(Array.from({ length: A_LA_VEZ }, obrero));
}

console.log(`pruebas ${MODO}: ${commit ? commit.slice(0, 8) : REF === 'indice' ? 'lo que se va a commitear' : 'la carpeta, sin commitear'}${DIARIA ? ' · SEMILLA=' + SEMILLA : ''}`);
// primero, que el juego arme: sin eso lo demas no dice nada (y las ventanas abren este armado)
const version = JSON.parse(readFileSync(join(C, 'package.json'), 'utf8')).version;
await correr({ n: 'armado', cmd: join(C, 'node_modules/.bin/esbuild'), args: ['src/game.js', '--bundle', '--format=iife', `--define:__RASANTE_VERSION__="${version}"`, '--outfile=src/game.bundle.js'] });
if (TODO && !fallas.length) {
  // los assets de la copia son los de la carpeta: si alguno que esta en git tiene cambios sin commitear, no se probo lo que se publica
  const sucios = !commit ? [] : git('diff', '--name-only', commit, '--', 'assets').split('\n').filter(f => f && !f.endsWith('.DS_Store'));
  if (sucios.length) { fallas.push('assets'); console.log('  ✗ assets: cambiados sin commitear: ' + sucios.slice(0, 6).join(', ')); }
  // LA MATRIZ DEL HUD completa, un proceso por modo y avion (la lista sale del juego)
  const r = spawnSync('node', ['--input-type=module', '-e', `import './tools/shim_dom.mjs'; const l = console.log; console.log = console.warn = console.error = () => {}; await import('./src/game.js');
    const { MODOS_NODE } = await import('./src/data/cuarentena.js'); const v = []; for (let i = 0; ; i++) { const k = __avion(i); if (v.includes(k)) break; v.push(k); } l(JSON.stringify({ m: MODOS_NODE, v })); process.exit(0);`], { cwd: C, encoding: 'utf8' });
  const { m, v } = JSON.parse(r.stdout.trim().split('\n').pop()), hud = (n, env, patron) => nodeTest('hud_' + n, 'tools/hud_matriz.mjs', { env, patron, peso: 24, minimo: patron.split('|').length });
  for (const [id, rotulo] of m) for (const a of v) hud(`${id}_${a}`, { HUD_MODO: id, HUD_AVION: a }, `pisarse: ${id}|la cabina|el informe`);
  hud('libro', {}, 'LIBRO DE VUELO|el informe'); hud('tutorial', {}, 'el tutorial|el informe'); hud('cabina_libro', { HUD_MODO: 'libro' }, 'la cabina');
}
if (!fallas.length) await todas();

// ---- LA CUENTA: entre todas las partes corrieron todas, y ninguna dos veces
for (const [n, arch] of Object.entries(informes)) {
  if (fallas.some(f => f.startsWith(n) || f === 'armado' || f === 'assets')) continue;
  const p = arch.map(f => JSON.parse(readFileSync(f, 'utf8'))), bien = p.flatMap(x => x.bien), total = p[0].total;
  if (p.some(x => x.total !== total) || bien.length !== total || new Set(bien).size !== total) { fallas.push(n); console.log(`  ✗ ${n}: corrieron ${new Set(bien).size} de ${total}`); }
  else console.log(`  ✓ ${n}: ${total} de ${total}`);
}
for (const t of tareas) if (t.minimo && t.pasaron < t.minimo) { fallas.push(t.n); console.log(`  ✗ ${t.n}: corrieron ${t.pasaron} de ${t.minimo}`); }
const ok = !fallas.length;
if (commit) appendFileSync(REGISTRO, JSON.stringify({ modo: MODO, commit, arbol, ok, fallas, semilla: SEMILLA, seg: Math.round((Date.now() - t0) / 1000), fecha: new Date().toLocaleString('sv'), registros: join(C, 'registros') }) + '\n');
console.log(ok ? `pruebas ${MODO}: TODO BIEN en ${seg(t0)}` : `pruebas ${MODO}: FALLO (${fallas.join(', ')}) en ${seg(t0)} · registros en ${join(C, 'registros')}`);
process.exit(ok ? 0 : 1);

// ¿EL JUEGO SE PUSO MAS PESADO? (24/12/2026, el autor: "Lanza un agente solo dedicado a optimizar el juego" "y mantenerlo optimizado")
//
//   npm run rendimiento                       lo de hoy contra la ultima version con tag
//   npm run rendimiento -- --contra=v0.33.0   contra otra version
//   npm run rendimiento -- --escenas=patria,buque --rondas=5
//   npm run rendimiento -- --mismo            la de referencia contra si misma: tiene que dar "igual" (prueba del propio comando)
//   npm run rendimiento -- --freno            la de referencia contra una copia con el dibujo del buque 0,6 ms mas lento: tiene que acusarlo
//
// CUANDO: antes de cada version y despues de un trabajo pesado (buques, mar, efectos). NUNCA al commitear.
// COMO: arma dos copias en dist/rendimiento/ (la version de referencia, sacada de git, y la carpeta de hoy), las corre escondidas y mudas, INTERCALADAS
// —la Mac cambia de velocidad sola y medir una entera y despues la otra le echa la culpa a la que toco despues— y compara escena por escena.
// Espera si hay otro juego abierto o alguien grabando un video. Si una escena empeoro, la perfila y dice en que funcion y quien toco ese archivo.
// SALIDA: 0 igual o mejor · 1 algo empeoro · 2 no se pudo medir.
// Mide el trabajo del procesador en ESTA maquina: no reemplaza el rendimiento.txt de una PC con Windows, ni ve lo que tarda la placa.
// No borra nada: pisa solo sus copias de dist/rendimiento/.
const fs = require('fs'), path = require('path'), { execFileSync, spawn, spawnSync } = require('child_process');
const RAIZ = path.join(__dirname, '..'), BASE = path.join(RAIZ, 'dist', 'rendimiento');
const arg = (n, def) => { const a = process.argv.find(x => x.startsWith(`--${n}=`)); return a ? a.slice(n.length + 3) : def; };
const NOMBRES = { patria: 'PATRIA', rasante: 'PODER RASANTE', islas: 'LAS ISLAS', ciclo: 'CICLO', buque: 'Buque dañado, de cerca', ataque: 'Ataque, etapa 3' };
const git = (...a) => execFileSync('git', a, { cwd: RAIZ, maxBuffer: 1 << 30 });
const CONTRA = arg('contra', git('describe', '--tags', '--abbrev=0', '--match', 'v*').toString().trim());
const ESCENAS = arg('escenas', Object.keys(NOMBRES).join(',')).split(','), RONDAS = +arg('rondas', 3), MISMO = process.argv.includes('--mismo'), FRENO = process.argv.includes('--freno');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const mal = ESCENAS.filter(e => !NOMBRES[e]);
if (mal.length || !(RONDAS >= 1)) { console.error(`rendimiento: no conozco ${mal.join(', ') || '--rondas'}. Escenas: ${Object.keys(NOMBRES).join(', ')}`); process.exit(2); }

// ── las copias ──
const COPIA = fs.constants.COPYFILE_FICLONE;   // (en APFS es un clon: no ocupa disco)
const copia = (de, a) => fs.cpSync(de, a, { recursive: true, force: true, preserveTimestamps: true, mode: COPIA, filter: f => !f.endsWith('.DS_Store') && !f.endsWith('game.bundle.js') });
const sacar = (dir, rutas) => {   // de git, tal como estaban en la version de referencia
  const t = path.join(BASE, 'ref.tar'); fs.writeFileSync(t, git('archive', '--format=tar', CONTRA, '--', ...rutas)); execFileSync('tar', ['-xf', t, '-C', dir]);
};
function arma(nombre, ref, frenar) {
  const dir = path.join(BASE, nombre); fs.mkdirSync(dir, { recursive: true });
  copia(path.join(RAIZ, 'assets'), path.join(dir, 'assets')); copia(path.join(RAIZ, 'tools', 'webp.js'), path.join(dir, 'tools', 'webp.js'));
  if (ref) {
    sacar(dir, ['src', 'electron', 'package.json']);
    const otros = git('diff', '--name-only', '--no-renames', '--diff-filter=MD', '-z', CONTRA, '--', 'assets').toString().split('\0').filter(Boolean);
    if (otros.length) { sacar(dir, otros); const ya = new Date(); for (const f of otros) fs.utimesSync(path.join(dir, f), ya, ya); }   // (nuevos: que se rehaga su webp)
  } else for (const f of ['src', 'electron', 'package.json']) copia(path.join(RAIZ, f), path.join(dir, f));
  if (frenar) {   // (solo en la copia, y cada corrida la vuelve a sacar de git)
    const f = path.join(dir, 'src', 'render', 'buques_nuevos.js'), s = fs.readFileSync(f, 'utf8'), n = s.replace(/(export function drawBuqueNuevo\([^\n]*?\) \{)/, '$1 for (const t = performance.now(); performance.now() - t < 0.6;);');
    if (n === s) throw Error('no encontre drawBuqueNuevo para frenarlo'); fs.writeFileSync(f, n);
  }
  // la entrada de medicion: el juego tal cual, mas una puerta a sus objetos para clavar el avion en cada escena
  fs.writeFileSync(path.join(dir, 'src', 'medir.js'), "import './game.js';\nimport { plane, cfg } from './core/state.js';\nimport { run } from './core/run.js';\nimport * as blanco from './systems/blanco.js';\nwindow.__MEDIR = { plane, cfg, run, blanco };\n");
  execFileSync(process.execPath, [path.join(dir, 'tools', 'webp.js')], { cwd: dir, stdio: ['ignore', 'ignore', 'inherit'] });
  require('esbuild').buildSync({ absWorkingDir: dir, entryPoints: [path.join(dir, 'src', 'medir.js')], bundle: true, format: 'iife', logLevel: 'error', define: { __RASANTE_VERSION__: '"medicion"' }, outfile: path.join(dir, 'src', 'game.bundle.js') });
  return dir;
}

// ── la espera ──
/** Otro juego abierto (de este repo o empaquetado) o un video grabandose o armandose. */
function ocupada() {
  const r = spawnSync('ps', ['axo', 'pid=,command='], { encoding: 'utf8' }); if (r.status !== 0) return '';
  const l = r.stdout.split('\n').find(x => !x.includes('Helper') && !x.includes('rendimiento_escenas.js') && (/node_modules\/electron\/dist\/|RASANTE[^/]*\.app\/Contents\/MacOS\//.test(x) || /^\s*\d+ (\S*\/)?ffmpeg /.test(x)));
  return l ? (/ffmpeg/.test(l) ? 'se esta grabando o armando un video (ffmpeg)' : 'hay otro juego abierto') : '';
}
/** Sigue en el acto si la maquina esta libre. Si no, espera un MINUTO entero de calma: quien filma o saca fotos abre y cierra ventanas todo el tiempo. */
async function espera(calma) {
  let libre = calma ? 0 : 12; const t0 = Date.now();
  for (let dicho = ''; ;) {
    const o = ocupada(); if (o) libre = 0; else if (++libre > 12) return;
    if (o && o !== dicho) { console.log(`   ${o}: espero a que termine`); dicho = o; }
    if (Date.now() - t0 > 30 * 60000) { console.error('rendimiento: 30 minutos esperando; probá más tarde'); process.exit(2); }
    await sleep(5000);
  }
}

// ── la medicion ──
let vivo = null; for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { if (vivo) vivo.kill(); process.exit(2); });
async function corre(dir, escenas, perfil) {
  for (let intento = 0; intento < 8; intento++) {
    await espera(intento > 0); let txt = '', pisada = '';
    const p = vivo = spawn(require('electron'), [path.join(__dirname, 'rendimiento_escenas.js'), dir, path.join(BASE, 'datos', path.basename(dir)), escenas.join(','), ...(perfil ? ['perfil'] : [])], { stdio: ['ignore', 'pipe', 'ignore'] });
    p.stdout.on('data', d => { txt += d; });
    const v = setInterval(() => { if (!pisada && (pisada = ocupada())) p.kill(); }, 1000); await new Promise(r => p.on('close', r)); clearInterval(v); vivo = null;
    if (pisada) { console.log(`   ${pisada} mientras media: corto esa pasada y la repito`); continue; }
    const M = txt.split('\n').filter(l => l.startsWith('MEDIDA ')).map(l => JSON.parse(l.slice(7))), f = /^FALLO.*/m.exec(txt);
    if (!M.length) { console.error('rendimiento: ' + (f ? f[0] : 'el juego no arranco')); process.exit(2); }
    return Object.fromEntries(M.map(m => [m.n, m]));
  }
  console.error('rendimiento: la maquina no quedo libre en ocho intentos'); process.exit(2);
}
const mediana = a => { const s = a.slice().sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
/** Cambio si la mediana se mueve mas que el ruido Y al menos 9 de cada 10 pares (una pasada de cada version) dan para el mismo lado. */
function compara(ref, hoy, minimo) {
  const a = mediana(ref), b = mediana(hoy), d = b - a, tope = Math.max(minimo, a * 0.15), pares = ref.length * hoy.length;
  const lado = s => ref.reduce((n, x) => n + hoy.filter(y => (y - x) * s > 0).length, 0) >= pares * 0.9;
  return { a, b, v: d > tope && lado(1) ? 'PEOR' : -d > tope && lado(-1) ? 'mejor' : 'igual' };
}
const CUENTAS = [['p50', 0.3], ['p95', 0.6], ['kb', 60]];
const cuentas = (e, R, H) => { const [r, h] = [R, H].map(X => X.map(x => x[e]).filter(x => x && !x.fallo)); return { r, h, C: r.length && h.length ? CUENTAS.map(([k, min]) => compara(r.map(x => x[k]), h.map(x => x[k]), min)) : [] }; };

/** "funcion:linea del bundle" → "archivo funcion", para comparar dos versiones aunque se hayan corrido los renglones. */
function conNombre(dir, fn) {
  let mod = '?'; const de = fs.readFileSync(path.join(dir, 'src', 'game.bundle.js'), 'utf8').split('\n').map(l => { const m = /^ {2}\/\/ (src\/\S+\.js)$/.exec(l); if (m) mod = m[1]; return mod; }), S = {};
  for (const [k, ms] of Object.entries(fn)) { const i = k.lastIndexOf(':'), n = `${de[+k.slice(i + 1)]} ${k.slice(0, i).replace(/\d+$/, '') || '(sin nombre)'}`; S[n] = (S[n] || 0) + ms; }
  return S;
}
async function culpables(e, dRef, dHoy) {
  const r = (await corre(dRef, [e], true))[e], h = (await corre(dHoy, [e], true))[e]; if (!r.fn || !h.fn) return console.log('   (no se pudo perfilar)');
  const R = conNombre(dRef, r.fn), H = conNombre(dHoy, h.fn);
  console.log(`\n${NOMBRES[e]}: lo que más subió, en ms por cuadro (una sola pasada: es una pista, no una prueba)`);
  for (const [k, d] of Object.keys(H).map(k => [k, H[k] - (R[k] || 0)]).sort((x, y) => y[1] - x[1]).slice(0, 6)) {
    if (d < 0.02) break; const [f] = k.split(' '); let quien = '';
    if (f !== '?') { quien = git('log', '-1', '--format=%h %s', `${CONTRA}..HEAD`, '--', f).toString().trim(); if (git('status', '--porcelain', '--', f).toString().trim()) quien += (quien ? ' · ' : '') + 'con cambios sin commitear'; }
    console.log(`   +${d.toFixed(2)} (de ${(R[k] || 0).toFixed(2)} a ${H[k].toFixed(2)})  ${k}${quien ? '  ← ' + quien : ''}`);
  }
}

(async () => {
  const t0 = Date.now(); console.log(`Rendimiento: ${MISMO ? CONTRA + ' contra sí misma' : FRENO ? CONTRA + ' contra una copia frenada a propósito' : 'lo de hoy contra ' + CONTRA} · ${ESCENAS.length} escenas · ${RONDAS} rondas`);
  fs.mkdirSync(BASE, { recursive: true }); const dRef = arma('referencia', true), dHoy = MISMO || FRENO ? arma('referencia_bis', true, FRENO) : arma('hoy', false);
  const R = [], H = [];
  const ronda = async (i, escenas) => { for (const cual of i % 2 ? [H, R] : [R, H]) cual.push(await corre(cual === R ? dRef : dHoy, escenas)); };
  for (let i = 0; i < RONDAS; i++) { await ronda(i, ESCENAS); console.log(`   ronda ${i + 1} de ${RONDAS} lista`); }
  // con tres pasadas por lado, una de cada veinte veces el puro azar las ordena todas igual: lo sospechoso se vuelve a medir antes de acusar a nadie
  const dudas = ESCENAS.filter(e => cuentas(e, R, H).C.some(c => c.v !== 'igual'));
  if (dudas.length) { console.log(`   confirmo ${dudas.map(e => NOMBRES[e]).join(', ')} con otras 4 rondas`); for (let i = 0; i < 4; i++) await ronda(RONDAS + i, dudas); }
  const n = x => x.toFixed(1).replace('.', ',').padStart(5), peor = []; let sinDato = 0;
  console.log(`\n${'Escena'.padEnd(24)}${'Cuadro típico (ms)'.padEnd(27)}${'Cuadro pesado, p95 (ms)'.padEnd(27)}Memoria nueva por cuadro (KB)`);
  for (const e of ESCENAS) {
    const { r, h, C } = cuentas(e, R, H);
    if (r.length < RONDAS || h.length < RONDAS) { sinDato++; console.log(`${NOMBRES[e].padEnd(24)}SIN DATO: ${[...R, ...H].map(x => x[e] ? x[e].fallo : 'no corrió').find(Boolean)}`); continue; }
    if (C.some(c => c.v === 'PEOR')) peor.push(e);
    console.log(NOMBRES[e].padEnd(24) + C.map((c, i) => (i < 2 ? `${n(c.a)} → ${n(c.b)}  ${c.v}` : `${String(Math.round(c.a)).padStart(5)} → ${String(Math.round(c.b)).padStart(5)}  ${c.v}`).padEnd(27)).join('').trimEnd());
    if (h.some(x => x.errores)) console.log('   OJO: el juego de hoy tiró errores en esta escena');
  }
  fs.writeFileSync(path.join(BASE, 'ultimo.json'), JSON.stringify({ fecha: new Date().toISOString(), contra: CONTRA, mismo: MISMO, R, H }, null, 1));
  for (const e of peor) if (!MISMO) await culpables(e, dRef, dHoy);
  console.log(`\n${peor.length ? 'EMPEORÓ: ' + peor.map(e => NOMBRES[e]).join(', ') : 'Nada empeoró de forma medible.'}${sinDato ? ` Sin dato en ${sinDato}.` : ''} (${Math.round((Date.now() - t0) / 1000)} s)`);
  process.exit(peor.length ? 1 : sinDato ? 2 : 0);
})().catch(e => { console.error('rendimiento: ' + (e.stack || e)); process.exit(2); });

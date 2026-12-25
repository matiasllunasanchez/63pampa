// LO QUE LOS HOOKS PREGUNTAN SOBRE LAS CORRIDAS (25/12/2026). tools/pruebas.mjs anota cada una en .git/rasante_pruebas.jsonl.
//   larga            la primera vez de cada dia, corre la regresion de fondo, en los nucleos lentos: no le saca nada a lo que se este usando
//   aviso            si la ultima corrida entera de un commit de `dev` fallo, lo dice (y no frena)
//   revisado <sha>   sale con 1 si ese commit no paso `npm run revisar`
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ACA = dirname(fileURLToPath(import.meta.url)), COMUN = execFileSync('git', ['rev-parse', '--path-format=absolute', '--git-common-dir'], { encoding: 'utf8' }).trim();
const REGISTRO = join(COMUN, 'rasante_pruebas.jsonl'), DIA = join(COMUN, 'rasante_diaria');
const corridas = existsSync(REGISTRO) ? readFileSync(REGISTRO, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const [que, sha] = process.argv.slice(2);

if (que === 'larga') {
  const hoy = new Date().toLocaleDateString('sv');
  if (existsSync(DIA) && readFileSync(DIA, 'utf8').trim() === hoy) process.exit(0);
  writeFileSync(DIA, hoy + '\n');
  const cmd = [process.execPath, join(ACA, 'pruebas.mjs'), 'diaria', execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()];
  if (process.platform === 'darwin') cmd.unshift('taskpolicy', '-b');
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !k.startsWith('GIT_')));
  spawn(cmd[0], cmd.slice(1), { cwd: join(ACA, '..'), env, detached: true, stdio: 'ignore' }).unref();
  console.log('regresion del dia: corriendo de fondo');
} else if (que === 'aviso') {
  const u = corridas.filter(c => c.modo !== 'rapida').pop();
  if (u && !u.ok) console.log(`\nOJO: la ultima corrida entera FALLO (${u.modo}, ${u.fecha}, ${u.commit.slice(0, 8)}): ${u.fallas.join(', ')}\n  para repetirla igual: SEMILLA=${u.semilla} node tools/pruebas.mjs regresion ${u.commit.slice(0, 8)}\n  registros: ${u.registros}\n`);
} else if (que === 'revisado') {
  const u = corridas.filter(c => c.modo === 'revisar' && c.commit === sha).pop();
  if (!u || !u.ok) { console.error(`main no se mueve: ${sha.slice(0, 8)} ${u ? 'FALLO la revision (' + u.fallas.join(', ') + ')' : 'no esta revisado'}. Correr: npm run revisar ${sha.slice(0, 8)}`); process.exit(1); }
} else { console.error('uso: node tools/diaria.mjs larga|aviso|revisado <sha>'); process.exit(2); }

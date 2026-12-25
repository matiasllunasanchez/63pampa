// LAS PRUEBAS EN PARTES (25/12/2026, el autor: "de repente armar una version tarda como 40 minutos"). Un archivo de pruebas que saca su `test`
// de aca, en vez de node:test, se puede repartir entre varios procesos: cada uno corre lo suyo y dice cuantas habia, asi tools/pruebas.mjs
// comprueba que entre todos corrieron TODAS. Sin PARTE corre entero, como siempre.
//   PARTE=2/6      corre la 2, la 8, la 14…
//   SEMILLA=123    el azar del juego. Fijo de fabrica: una prueba que falla vuelve a fallar igual. La corrida diaria lo cambia y lo anota
import { test as deNode } from 'node:test';
import { writeFileSync } from 'node:fs';

const [P, N] = (process.env.PARTE || '1/1').split('/').map(Number);
if (!(P >= 1 && P <= N)) throw new Error('PARTE tiene que ser como 2/6, no ' + process.env.PARTE);
const SEMILLA = +(process.env.SEMILLA || 1982) >>> 0;
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.codePointAt(0), 16777619); return h >>> 0; };
/** Math.random con semilla (mulberry32). Cada prueba arranca con la suya, asi no depende de cuanto sortearon las de antes. */
function sembrar(n) {
  let a = n >>> 0;
  Math.random = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
sembrar(SEMILLA);   // (lo que el juego sortea al cargarse)

let total = 0; const mias = [], bien = [];
export function test(nombre, op, f) {
  if (typeof op === 'function') { f = op; op = {}; }
  const i = total++;
  if (i % N !== P - 1) return;
  mias.push(i);
  return deNode(nombre, op, async t => { sembrar(hash(nombre) ^ SEMILLA); await f(t); bien.push(i); });
}
if (process.env.PARTE_INFORME) process.on('exit', () => writeFileSync(process.env.PARTE_INFORME, JSON.stringify({ total, mias, bien })));

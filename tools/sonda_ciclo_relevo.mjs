// SONDA: morir en el CICLO a distintas distancias del buque (antes, encima, recien cruzado) y ver que pasa con el mapa y el
// buque cuando termina el relevo. node tools/sonda_ciclo_relevo.mjs
import './shim_dom.mjs';
import { cuadros } from './shim_dom.mjs';
const errOrig = console.error, warnOrig = console.warn, logOrig = console.log;
console.error = console.warn = console.log = () => {};
await import('../src/game.js');
console.error = errOrig; console.warn = warnOrig; console.log = logOrig;
const w = globalThis, cr = d => JSON.parse(w.__cicloRelevo(d));
const est = () => JSON.parse(w.__estado()).st;
function hasta(f, max = 3600) { for (let i = 0; i < max; i++) { if (f()) return i; cuadros(1); } return -1; }
const casos = (process.argv[2] || '5000,2500,1500,600,150,30,-20,-100,-300').split(',').map(Number);
for (const d of casos) for (const causa of ['death_sidewinder', 'death_mar']) {
  w.__ciclo('sky', 'cycle'); hasta(() => est() === 'play'); cuadros(20);
  w.__vidas(3); w.__alt(40);
  const a = cr(d); cuadros(1);
  const st = w.__morir(causa);
  let minBz = Infinity, maxBz = -Infinity, saltos = 0, prev = null, atras = 0;
  hasta(() => { const c = cr(); if (c.on) { minBz = Math.min(minBz, c.bz); maxBz = Math.max(maxBz, c.bz); } if (prev && Math.abs(c.dist - prev.dist) > 400) saltos++; if (prev && c.st === 'relevo' && c.dist < prev.dist) atras += prev.dist - c.dist; prev = c; return c.st === 'play'; }, 600);
  cuadros(30);
  const b = cr();
  const mismo = a.ship === b.ship && a.obj === b.obj && a.km === b.km;
  console.log(`d=${String(d).padStart(5)} ${causa.padEnd(16)} ${st} → ${b.st} | ${mismo ? 'MISMO mapa/buque' : 'OTRO MAPA (' + a.ship + ' → ' + b.ship + ')'} | buque a ${b.bz} m (en el relevo ${minBz}..${maxBz}) esc=${b.esc} res=${b.res || '-'} | saltos>400m=${saltos} | camara hacia atras ${atras} m`);
}
process.exit(0);

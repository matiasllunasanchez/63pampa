// EL BOT QUE SOLO ESQUIVA (RAS_LIBRE / RAS_CORRIDA, 15/12). El autor: "idealmente se pasa TODO esquivando". Corre los
// patrones de systems/rasCorrida.js —el mismo generador del juego— contra el vuelo del poder (el lateral de
// systems/flight.js y el resorte de vertRasante, copiados en numeros) y las reglas de choque de `mata()`. Sin disparar.
// Uso: node tools/ras_bot.mjs [corridas=300]  → sale con codigo 1 si algun patron no se pudo pasar.
import { patron, mata, alcance } from '../src/systems/rasCorrida.js';
import { RAS_ALT, RAS_CEIL, SPAWN_Z, OLA_SPD, RAS_CORRIDA, RAS_LIBRE } from '../src/data/tuning.js';
const MJ = RAS_LIBRE.MANEJO;   // (16/12: el manejo de la corrida, el mismo que systems/flight.js)
import { SCRAPE_LIFT } from '../src/core/physics.js';
// EL MAR DE FONDO sube y baja: se sortea por corrida entre el plano (1,1) y el pico (1,9) — el MISMO para el piso y para la ola
let base = 1.1, rozaAgua = 0;   // cuadros con el avion apoyado en el piso del agua (frena, no mata: el COLCHON del poder)

const N = +(process.argv[2] || 300), DT = 1 / 120, DUR = 70;   // s de corrida por prueba
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const fallas = {}, porTipo = {};

function corrida(spd, latK) {
  let x = 0, vx = 0, y = RAS_ALT, vy = 0, t = 0;
  const vivos = [];                  // { it, z, gx, dzFila, nombre }
  let falta = 60, gxUlt = 0;          // u hasta el proximo patron · la ultima linea segura
  const filas = [];                  // filas vivas: { z, gx, salto }
  while (t < DUR) {
    // SIEMBRA, como spawn.js: el patron nace en SPAWN_Z y el siguiente cuando el anterior se corrio su largo
    falta -= spd * DT;
    if (falta <= 0) {
      const p = patron(t, gxUlt, spd, rnd, latK);
      porTipo[p.nombre] = (porTipo[p.nombre] || 0) + 1;
      for (const f of p.filas) {
        filas.push({ z: SPAWN_Z + f.dz, gx: f.gx, salto: f.items.some(i => i.salto), nombre: p.nombre, ola: f.items.some(i => i.type === 'ola') });
        for (const it of f.items) vivos.push({ it, z: SPAWN_Z + f.dz, nombre: p.nombre });
      }
      gxUlt = p.gx; falta = p.largo;
    }
    for (const v of vivos) v.z -= (spd + (v.it.type === 'ola' ? OLA_SPD : 0)) * DT;
    for (const f of filas) f.z -= (spd + (f.ola ? OLA_SPD : 0)) * DT;
    while (filas.length && filas[0].z < -8) filas.shift();
    // EL PILOTO: va a la linea segura de la proxima fila; salta la marejada cuando la tiene cerca
    const prox = filas.find(f => f.z > -2);
    const tx = prox ? prox.gx : x;
    const err = tx - (x + vx * 0.18);
    const r = err > 0.8, l = err < -0.8;
    vx += ((r ? 1 : 0) - (l ? 1 : 0)) * 115 * MJ.DIR_ACEL * latK * DT;
    if (!r && !l) vx *= Math.max(0, 1 - MJ.DIR_FRENO * DT);
    vx = Math.max(-30 * MJ.DIR_TOPE * latK, Math.min(30 * MJ.DIR_TOPE * latK, vx));
    x += vx * DT;
    const salta = filas.some(f => f.salto && f.z > -6 && f.z < (spd + OLA_SPD) * 0.8);   // (↑ unos 0,8 s antes de la ola)
    if (salta) { const suave = Math.max(0, Math.min(1, (RAS_CEIL - y) / 3)); vy += (55 * suave - 22) * DT; }
    else { const tgt = Math.max(-20, Math.min(18, (RAS_ALT - y) * MJ.RESORTE)); vy += (tgt - vy) * Math.min(1, DT * MJ.AMORT); }
    y += vy * DT;
    // EL PISO (systems/flight.js): el avion no se hunde — se apoya a SCRAPE_LIFT sobre el mar
    base = 1.1 + 0.8 * Math.sin(t * 0.9 + seed % 7);
    if (y < base + SCRAPE_LIFT) { y = base + SCRAPE_LIFT; if (vy < 0) vy = 0; rozaAgua++; }
    for (const v of vivos) {
      // UNA SOLA PREGUNTA, al cruzar (systems/collision.js: `o.z <= PZ + 1.5` y `o.done`), con la cresta (dz 0)
      if (v.muerto || v.z > 1.5) continue;
      v.muerto = true;
      if (mata(v.it, x, y, 0, base)) {
        const k = v.nombre + (v.it.type === 'ola' ? '/' + v.it.kind + (v.it.gapW ? '+brecha' : '') + (process.env.DBG ? ' y' + y.toFixed(1) + ' h' + v.it.h.toFixed(1) + ' dx' + (x - (v.it.gapX ?? v.it.x)).toFixed(1) : '') : '/fragata' + (process.env.DBG ? ' dx' + (x - v.it.x).toFixed(1) : ''));
        fallas[k] = (fallas[k] || 0) + 1;
      }
    }
    t += DT;
  }
}

const SPD = [200, 260, 330], LAT = [1, 1.2];
for (let i = 0; i < N; i++) { seed = 1000 + i * 7919; corrida(SPD[i % 3], LAT[(i / 3 | 0) % 2]); }
const tot = Object.values(fallas).reduce((a, b) => a + b, 0);
console.log(`${N} corridas de ${DUR} s (velocidades ${SPD.join('/')}, lateral ${LAT.join('/')}): patrones`, JSON.stringify(porTipo));
console.log(tot ? `CHOQUES ${tot}: ${JSON.stringify(fallas)}` : 'el bot que solo esquiva paso TODO');
console.log(`apoyado en el agua: ${(rozaAgua * DT / N).toFixed(2)} s por corrida`);
console.log(`alcance de costado en 0,4 s: ${alcance(0.4).toFixed(1)} u (ALCANCE usa el ${RAS_CORRIDA.ALCANCE * 100}%)`);
process.exit(tot ? 1 : 0);

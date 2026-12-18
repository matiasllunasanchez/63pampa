// LA PROFUNDIDAD EN LA CORRIDA (16/12, el autor: "con la vista a 45° cuesta medir la profundidad: cuesta esquivar y
// apuntar, mas que con la vista de cola"). Solo dibujo, sobre el agua y debajo de lo que viene:
//   · LA SOMBRA DE PLOMADA: una mancha oscura y fuerte JUSTO DEBAJO del avion (la sombra de siempre va corrida al
//     lado contrario al sol; esta no: dice donde esta el avion sobre el agua);
//   · TU CARRIL: dos hileras de espuma a lo ancho de tus alas, hacia adelante, que corren con el mar — lo que viene
//     entre las dos te va a pegar, lo que viene afuera pasa al lado;
//   · LAS LINEAS DEL MAR: rayas tenues y quietas en el mundo, cada CARRIL.PASO m, que se corren cuando te moves de
//     costado (la paralaje dice cuanto te moviste y a que distancia esta cada cosa).
import { ctx } from './ctx.js';
import { proj } from '../core/fx.js';
import { PZ, F } from './ctx.js';
import { plane } from '../core/state.js';
import { run } from '../core/run.js';
import { ALA_PX } from '../data/tuning.js';

const CARRIL = {
  LARGO: 150,      // m hacia adelante que se dibujan
  RAYA: 5,         // m de cada raya del carril (17/12, el autor: "muchisimo mas tenue y agrandalo un poco": 3,5 → 5)
  CADA: 9,         // m entre rayas
  A_CARRIL: 0.2,   // alfa de tu carril (cerca) (17/12: 0,65 → 0,2)
  ANCHO: 2.2,      // grosor de las rayas del carril (17/12: 1,6 → 2,2)
  PASO: 7,         // m entre las lineas quietas del mar
  N: 5,            // cuantas a cada lado
  A_MAR: 0.18,     // alfa de las lineas del mar
  A_SOMBRA: 0.8,   // alfa de la sombra de plomada (pegado al agua)
};

function raya(x, z0, z1, a, col, w) {
  const p0 = proj(x, 0, z0), p1 = proj(x, 0, z1);
  ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w;
  ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
}

export function drawCarril() {
  const C = CARRIL, semi = ALA_PX * PZ / F, fase = (run.dist || 0) % C.CADA;
  ctx.save(); ctx.lineCap = 'round';
  // las lineas quietas del mar (en x de MUNDO: no siguen al avion)
  const x0 = Math.round(plane.x / C.PASO) * C.PASO;
  for (let i = -C.N; i <= C.N; i++) {
    const x = x0 + i * C.PASO;
    for (let z = PZ + 2; z < PZ + C.LARGO; z += 12) {
      const f = (z - PZ) / C.LARGO;
      raya(x, z, z + 10, C.A_MAR * (1 - f), '#cfe3ea', 0.6);
    }
  }
  // tu carril: rayas de espuma que vienen hacia vos a la velocidad del mar
  for (const lado of [-1, 1]) {
    const x = plane.x + lado * semi;
    for (let z = PZ + 1 - fase; z < PZ + C.LARGO; z += C.CADA) {
      if (z < PZ - 2) continue;
      const f = Math.max(0, (z - PZ) / C.LARGO), a = C.A_CARRIL * (1 - f) * (1 - f);
      raya(x, Math.max(PZ - 2, z), z + C.RAYA, a, '#eef7fb', C.ANCHO);
    }
  }
  // la sombra de plomada: justo debajo, mas chica y mas oscura cuanto mas cerca del agua
  const s = proj(plane.x, 0, PZ), alto = Math.max(0, plane.y);
  const rx = semi * s.k * (1.25 + alto * 0.04), ry = rx * 0.28, a = C.A_SOMBRA * Math.max(0.25, 1 - alto * 0.06);
  ctx.globalAlpha = a;
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);   // (en el origen: se dibuja ya trasladado)
  g.addColorStop(0, 'rgba(2,8,12,1)'); g.addColorStop(0.55, 'rgba(2,8,12,0.75)'); g.addColorStop(1, 'rgba(2,8,12,0)');
  ctx.fillStyle = g; ctx.translate(s.x, s.y); ctx.scale(1, ry / rx); ctx.beginPath(); ctx.arc(0, 0, rx, 0, Math.PI * 2); ctx.fill();
  // el ANILLO del agua aplastada por el aire debajo: en el mar oscuro la sombra sola no se ve; el borde claro si
  ctx.globalAlpha = a * 0.5; ctx.strokeStyle = '#dcecf2'; ctx.lineWidth = 1.2 * rx / ry;
  ctx.beginPath(); ctx.arc(0, 0, rx * 1.02, Math.PI * 0.05, Math.PI * 0.95); ctx.stroke();
  ctx.globalAlpha = a * 0.3; ctx.beginPath(); ctx.arc(0, 0, rx * 1.02, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.restore();
}

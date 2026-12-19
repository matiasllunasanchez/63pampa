// LA PIRUETITA (12/12, el autor: "agregarle un avion haciendo la piruetita de forma simple en cada control / combinacion de
// piruetas en opciones / controles"). Un avioncito visto de atras —alas, fuselaje y deriva, en lineas— que repite en loop
// la figura de cada pirueta de data/moves.js, simplificada: cuanto se corre (dx, dy, en px), cuanto rola (rad) y cuanto
// levanta la trompa (`th`, el CABECEO en rad: 0 nivelado, π/2 trompa al cielo, π boca abajo de vuelta).
//
// FIEL A LA MANIOBRA (13/12, el autor via DEMO: "algunas no son fieles al movimiento real, la cobra por ejemplo"): cada
// figura sigue la curva de systems/moves.js con sus mismas constantes (data/tuning.js) — la cobra levanta la trompa
// PASANDO LA VERTICAL rapido, la sostiene plantada y la baja, sin loop; el mortal da la vuelta entera y vuelve a su
// altura; el tonel barril sube (pasa boca abajo arriba) en vez de bajar; el pop-up se queda arriba; etc.
// Con la trompa arriba la deriva se acorta (apunta a la camara) y pasada la vertical apunta para abajo; la PUNTA de la
// trompa asoma como un puntito arriba del fuselaje — asi la cobra (trompa al cielo) no se confunde con una trepada.
import { ctx } from './ctx.js';
import { COBRA, JINK, QUIEBRE, COBRA_INV, CIELO, MORTAL, GSOST } from '../data/tuning.js';

const PI = Math.PI, GR = PI / 180;
const cl = t => Math.max(0, Math.min(1, t));
const ss = t => { const c = cl(t); return c * c * (3 - 2 * c); };
const s5 = t => { const c = cl(t); return c * c * c * (c * (c * 6 - 15) + 10); };
const bell = t => Math.sin(cl(t) * PI);
// la VUELTA del mortal (la misma Hermite de systems/moves.js vueltaMortal): grados de la vuelta a los `p` de la tabla `K`
function vuelta(p, K) {
  if (p <= K[0][0]) return K[0][1];
  for (let i = 0; i < K.length - 1; i++) {
    const [p0, g0, m0] = K[i], [p1, g1, m1] = K[i + 1];
    if (p > p1 && i < K.length - 2) continue;
    const h = p1 - p0, t = Math.min(1, (p - p0) / h), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * g0 + (t3 - 2 * t2 + t) * h * m0 + (-2 * t3 + 3 * t2) * g1 + (t3 - t2) * h * m1;
  }
  return 360;
}
// la trompa de la cobra (systems/moves.js case 'cobra', mvCobra 0..1): sube rapido y frena, plantada, baja suave
const cobraK = p => p < COBRA.SUBE ? 1 - Math.pow(1 - p / COBRA.SUBE, 2) : p < COBRA.BAJA ? 1 : 1 - ss((p - COBRA.BAJA) / (1 - COBRA.BAJA));
const COBRA_TH = 110 * GR;   // plantada: pasada la vertical (la hoja 4 llega a 100°; la cobra real, 90-120°)
// el cabeceo de las que suben/bajan una altura y se quedan: trompa hacia donde va, nivela al llegar
const sube = (p, a) => a * bell(Math.min(1, p * 1.25));

// cada figura: p 0..1 (la pirueta) → { dx, dy, rol, th }. dy positivo es para abajo (pantalla); rol positivo, horario
const FIG = {
  // EL TONEL (aileron roll): 360° en su eje con la rafaga de costado que decae — se va de costado y no vuelve
  tonel: p => ({ dx: (1.45 * p - p * p / 2) / 0.95 * 7, rol: p * 2 * PI }),
  // EL TONEL BARRIL: una O que se abre de costado y SUBE (pasa boca abajo por arriba) y vuelve al punto de partida
  barrel: p => ({ dx: Math.sin(p * 2 * PI) * 5, dy: -(1 - Math.cos(p * 2 * PI)) * 4, rol: p * 2 * PI }),
  // EL TIRABUZON: una vuelta entera (no una y media) picando, corrido hacia el lado que rola
  spin: p => ({ dx: bell(p) * 3, dy: (p - Math.sin(2 * PI * p) / (2 * PI)) * 4 + p * 2, rol: p * 2 * PI, th: -0.6 }),
  // EL SPLIT-S: medio tonel a boca abajo, la picada panza arriba tirando de la trompa, y completa el tonel
  splits: p => p < 0.28 ? { rol: ss(p / 0.28) * PI } : p < 0.62 ? { rol: PI, dy: ss((p - 0.28) / 0.34) * 8, th: bell((p - 0.28) / 0.34) * 0.9 }
    : { rol: PI + ss((p - 0.62) / 0.38) * PI, dy: 8 },
  // EL BREAK TURN: un dash casi nivelado para un lado y despues A CUCHILLO (la panza hacia donde iba) frenando la deriva
  breakt: p => {
    const Q = QUIEBRE;
    const x = p < Q.DASH ? ss(p / Q.DASH) * 8 : 8 - ss((p - Q.DASH) / (1 - Q.DASH)) * 2;
    const canto = p < Q.DASH ? 0 : p < Q.CANTO ? ss((p - Q.DASH) / 0.08) : 1 - ss((p - Q.CANTO) / (1 - Q.CANTO));
    return { dx: x, rol: p < Q.DASH ? bell(p / Q.DASH) * Q.BANK_DASH : -canto * PI / 2 };
  },
  // EL HIGH YO-YO: sube y recae a la MISMA altura (no por debajo), trompa arriba y despues abajo
  hiyo: p => ({ dy: -Math.sin(p * PI) * 6, th: Math.sin(p * 2 * PI) * 0.6 }),
  // EL LOW YO-YO: pica y remonta a la misma altura
  loyo: p => ({ dy: Math.sin(p * PI) * 6, th: -Math.sin(p * 2 * PI) * 0.6 }),
  // EL JINK: JINK.QUIEBRES quiebres alternados (el primero, medio), el rolido adelante de la corrida
  jink: p => { const n = JINK.QUIEBRES - 0.5, u = cl(p / JINK.FIN) * n * PI;
    return { dx: Math.sin(u) * 6 * (1 - ss((p - JINK.FIN) / (1 - JINK.FIN))), rol: Math.cos(u) * 0.6 * ss(p / 0.12) * (p < JINK.FIN ? 1 : 1 - ss((p - JINK.FIN) / (1 - JINK.FIN))) }; },
  // EL S-TURN: se abre, cruza y VUELVE al carril (una sola salida, como systems/moves.js), alabeado hacia donde va
  sturn: p => ({ dx: (1 - Math.cos(2 * PI * p)) * 4, rol: Math.sin(2 * PI * p) * 0.7 }),
  mask: p => ({ dy: ss(p) * 7, th: -sube(p, 0.5) }),
  dive: p => ({ dy: ss(p) * 7, th: -sube(p, 0.5) }),
  divemax: p => ({ dy: ss(p) * 9, th: -sube(p, 0.75) }),
  climb: p => ({ dy: -ss(p) * 7, th: sube(p, 0.5) }),
  climbmax: p => ({ dy: -ss(p) * 9, th: sube(p, 0.75) }),
  // EL POP-UP: trepada brusca que se agota y SE QUEDA arriba (no vuelve a bajar), trompa arriba hasta asentarse
  popup: p => ({ dy: -(2 * p - p * p) * 7, th: ss(p / 0.15) * (1 - ss((p - 0.75) / 0.25)) * 0.7 }),
  // EL SALTO DE OLA: S arriba hasta la cresta y S abajo hasta donde venia, corrido de costado
  salto: p => ({ dx: ss(p) * 6, dy: -(p < 0.5 ? ss(p * 2) : 1 - ss((p - 0.5) * 2)) * 6, rol: bell(p) * 0.4,
    th: p < 0.45 ? 0.6 * bell(p / 0.45) : p > 0.55 ? -0.6 * bell((p - 0.55) / 0.45) : 0 }),
  // LA COBRA: la trompa pasa la vertical rapido, queda PLANTADA (el freno) y baja a nivel; se sienta apenas, sin loop
  cobra: p => ({ th: cobraK(p) * COBRA_TH, dy: -ss(p / COBRA.BAJA) * 1.5 }),
  // EL MORTAL (Kulbit): la vuelta entera para atras, boca abajo arriba de todo, y de vuelta a la altura de la que salio
  mortal: p => { const g = vuelta(p, MORTAL.VUELTA); return { th: g * GR, dy: -Math.pow((1 - Math.cos(g * GR)) / 2, MORTAL.FORMA) * 7 }; },
  // LA COBRA MORTAL INVERTIDA: rola a boca abajo, da la vuelta tirando (la trompa va hacia el piso), sigue invertida y
  // rola a derecho — los tiempos de COBRA_INV (en segundos), estirados a la vuelta de la piruetita
  cobrainv: p => { const C = COBRA_INV, t = p * C.DUR, g = vuelta(t, C.VUELTA);
    return { rol: (ss(t / C.GIRA) + ss((t - C.VUELVE) / (C.DUR - C.VUELVE))) * PI, th: g > 0.5 && g < 359.5 ? g * GR : 0,
      dy: -(1 - Math.cos(g * GR)) / 2 * 3 }; },
  // EL TIRABUZON AL CIELO: sube DERECHO con la trompa al cielo (sin rolar, como en el juego desde el 30/11) y nivela al final
  cielo: p => ({ dy: -s5(p) * 10, th: (p < 1 - CIELO.NIVELA ? ss(p / 0.1) : cl((1 - p) / CIELO.NIVELA)) * PI / 2 }),
  // LA BARRENA: lo mismo para abajo, trompa al mar
  barrena: p => ({ dy: s5(p) * 10, th: -(p < 1 - CIELO.NIVELA ? ss(p / 0.1) : cl((1 - p) / CIELO.NIVELA)) * PI / 2 }),
  derrape: p => ({ dx: Math.sin(p * 2 * PI) * 8, rol: -Math.sin(p * 2 * PI) * 0.9 }),
  // LA G SOSTENIDA (18/12): trompa arriba, la C al costado girando, la sostiene en la punta y desanda (GSOST, las mismas fases)
  gsost: p => { const G = GSOST, env = Math.min(ss(p / G.ENTRA), 1 - ss((p - G.VUELVE) / (1 - G.VUELVE)));
    const c = p < G.IDA ? ss((p - G.ENTRA) / (G.IDA - G.ENTRA)) : p < G.PUNTA ? 1 : ss(1 - (p - G.PUNTA) / (G.VUELVE - G.PUNTA));
    return { dx: c * 9, dy: -env * 2, rol: c * G.GIRO * GR, th: env * 0.8 }; },
};
const CICLO = 2.2, PAUSA = 0.35;   // s de la vuelta entera y la parte quieta al final

/** El avioncito de la pirueta `id` centrado en (x, y), al tiempo `t` (s). `col`: el color de las lineas. */
export function piruetita(id, x, y, t, col = '#cfe6ff', esc = 1) {
  const f = FIG[id] || FIG.tonel, u = (t % CICLO) / CICLO, p = Math.min(1, u / (1 - PAUSA / CICLO));
  const q = f(p), rol = q.rol || 0, th = q.th || 0, c = Math.cos(th), s = Math.sin(th);
  ctx.save();
  ctx.translate(Math.round(x + (q.dx || 0) * esc), Math.round(y + (q.dy || 0) * esc));
  ctx.rotate(rol); ctx.scale(esc, esc);
  ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 1;
  // las alas (con un pelo de diedro) y el fuselaje
  ctx.beginPath(); ctx.moveTo(-7, 0.6); ctx.lineTo(-1.5, -0.2); ctx.moveTo(1.5, -0.2); ctx.lineTo(7, 0.6); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 1.6, 0, 2 * PI); ctx.fill();
  // la deriva: con la trompa arriba se acorta (apunta a la camara) y pasada la vertical apunta para abajo
  const alto = 4 * c;
  if (Math.abs(alto) > 0.3) { const y0 = alto > 0 ? -1.4 : 1.4; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(0, y0 - alto); ctx.stroke(); }
  // la punta de la trompa: asoma arriba (o abajo) del fuselaje cuanto mas levantada (o caida) esta
  // (el fuselaje parado se lee como una raya larga desde el centro: la cobra plantada es un avion "de pie")
  if (Math.abs(s) > 0.2) { const ny = -s * 6.5; ctx.fillRect(-0.5, Math.min(ny, 0), 1, Math.abs(ny)); ctx.fillRect(-1, ny - (ny < 0 ? 1 : 0), 2, 1); }
  // los planos de cola, chicos: con la trompa arriba la cola baja
  ctx.beginPath(); ctx.moveTo(-2.6, -0.2 + s * 1.5); ctx.lineTo(2.6, -0.2 + s * 1.5); ctx.stroke();
  ctx.restore();
}

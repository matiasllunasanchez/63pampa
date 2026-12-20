/** LAS VOCES DE LOS PILOTOS: quien habla y cuando (19/12, el autor via DEMO). Puro: no toca audio ni pantalla; `paso` devuelve la
 *  grabacion que hay que tocar y systems/audio.js la toca. Los numeros y los grupos, en data/voces.js. Las reglas:
 *    · nunca dos a la vez, y de 2 a 6 s de silencio despues de que termina una
 *    · la que no puede salir se pierde: no espera turno
 *    · nunca la misma dos veces seguidas
 *    · escondido del radar, silencio (tambien el relevo) */
import { VOCES, PRIORIDAD, DURA, GRUPOS } from '../data/voces.js';
import { tipoDerribo } from '../data/derrotas.js';

/** La causa de un relevo en el que no cayo nadie. */
export const CAMBIO = 'cambio';
/** De que grupo habla el que entra, segun que bajo al anterior. */
export function grupoRelevo(causa) {
  if (causa === CAMBIO) return 'cambio';
  const t = tipoDerribo(causa);
  return t !== 'choque' ? t : /fuel|seco|eyecto/.test(causa || '') ? 'fuel' : 'choque';
}
/** ¿Es un relevo con avion perdido? El cambio de piloto y la pasada errada no: ahi no cayo nadie. */
export const cayoAlguien = rv => !!rv && !rv.cambio && (!rv.spent || /fuel|seco/.test(rv.cause || ''));
const GRUPO = { buque: 'buque', esquive: 'woho', derribo: 'woho', pirueta: 'woho' };

export function crearVoces(rnd = Math.random) {
  let t = 0, libre = 0, ultima = null, pend = [];
  const ultDe = {};   // la ultima de cada grupo
  const familia = g => (g === 'woho' || g === 'buque' ? g : 'relevo');
  function sortear(g) {
    const op = Object.entries(GRUPOS[g]).filter(([k]) => k !== ultima && k !== ultDe[familia(g)]);
    let r = rnd() * op.reduce((s, [, w]) => s + w, 0);
    for (const [k, w] of op) { r -= w; if (r < 0) return k; }
    return op.length ? op[op.length - 1][0] : null;
  }
  return {
    /** Paso algo: 'relevo' (con `causa`), 'buque', 'esquive', 'derribo' o 'pirueta'. Se resuelve en el `paso` siguiente. */
    evento(tipo, causa) { pend.push({ tipo, causa }); },
    /** Un cuadro (dt de reloj real, sin la pausa). `c`: { oculto, callado, aviones }. Devuelve la grabacion a tocar, o null. */
    paso(dt, c) {
      t += dt;
      if (!pend.length) return null;
      const ev = pend.filter(e => e.tipo !== 'buque' || c.aviones >= VOCES.MIN_AVIONES)
        .sort((a, b) => PRIORIDAD.indexOf(a.tipo) - PRIORIDAD.indexOf(b.tipo))[0];
      pend = [];
      if (!ev || c.oculto || c.callado || t < libre || rnd() >= VOCES.CHANCE[ev.tipo]) return null;
      const g = ev.tipo === 'relevo' ? grupoRelevo(ev.causa) : GRUPO[ev.tipo], k = sortear(g);
      if (!k) return null;
      const [a, b] = VOCES.DESCANSO;
      ultima = ultDe[familia(g)] = k; libre = t + DURA[k] + a + rnd() * (b - a);
      return k;
    },
    /** Partida nueva: nada pendiente y sin descanso (lo ultimo que sono se recuerda, para no repetirlo). */
    nueva() { pend = []; libre = t; },
  };
}
export const voces = crearVoces();

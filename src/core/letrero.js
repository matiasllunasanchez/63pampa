// LOS CARTELES DEL CENTRO, DE A UNO (19/12, el autor via DEMO). Aca vive el TURNO —cual sale, cual espera, cual se contradice con
// cual— y el tipeo de la ZONA DE RADAR, puro y sin reloj propio; los dibuja render/letrero.js y los alimenta game.js.

/** Los tiempos. TIPEA: s que tarda en escribirse ENTERO, sea corto o largo; BORRA: lo que tarda en irse, letra por letra. */
export const LETRERO = { TIPEA: 0.3, BORRA: 0.2 };
/** QUIEN GANA si coinciden (mas alto, mas urgente), cuanto espera su turno antes de caducar (s) y con cual se CONTRADICE
 *  (`grupo`: dos del mismo nunca quedan en la cola juntos — manda el que llego ultimo). */
export const LETREROS = {
  relevo: { pri: 100, espera: 1, grupo: 'relevo' },    // el nombre del avion
  tiro: { pri: 90, espera: 4 },                        // ¡IMPACTÓ! / ¡NO IMPACTÓ! y lo que sigue, ¡LE ERRASTE!
  escapa: { pri: 80, espera: 4 },
  proximo: { pri: 40, espera: 8 },                     // ¡FALLASTE! / PRÓXIMO BLANCO (CICLO): el ultimo de todos; game.js lo saca si el blanco ya esta cerca
  momentum: { pri: 60, espera: 1.5, grupo: 'momentum' },
  rasante: { pri: 60, espera: 1.5 },
  radar: { pri: 50, espera: 2, grupo: 'radar' },       // ZONA DE RADAR (la ZONA LIBRE y MÁS ENEMIGOS: render/hud.js drawAvisoMedio)
};

/** El turno. `pon` encola ({ id, txt, sub, dura, ... }: `dura` de punta a punta, con el tipeo y el borrado); `paso(ahora)` dice cual
 *  va y cuanto hace que salio. Las reglas: sale el mas urgente; uno mas urgente corta al que esta (y el cortado vuelve a la cola si
 *  casi no se habia leido); los de igual urgencia, en orden. */
export function crearTurno() {
  let cola = [], vivo = null;
  const regla = l => LETREROS[l.id];
  return {
    pon(l, ahora) {
      const r = regla(l);
      if (r.grupo) {
        cola = cola.filter(x => regla(x).grupo !== r.grupo);
        if (vivo && regla(vivo).grupo === r.grupo) vivo = null;
      }
      cola.push({ ...l, llega: ahora, t0: -1 });
    },
    paso(ahora) {
      if (vivo && ahora - vivo.t0 >= vivo.dura) vivo = null;
      cola = cola.filter(l => ahora - l.llega <= regla(l).espera + 0.05);
      let i = -1;
      for (let k = 0; k < cola.length; k++) if (i < 0 || regla(cola[k]).pri > regla(cola[i]).pri) i = k;
      if (i >= 0 && (!vivo || regla(cola[i]).pri > regla(vivo).pri)) {
        const sale = cola.splice(i, 1)[0];
        if (vivo && ahora - vivo.t0 < vivo.dura * 0.5) cola.push({ ...vivo, t0: -1, llega: ahora });
        vivo = sale; vivo.t0 = ahora;
      }
      return vivo && { ...vivo, t: ahora - vivo.t0 };
    },
    /** La pausa: los relojes se corren lo que duro. */
    corre(d) { for (const l of cola) l.llega += d; if (vivo) { vivo.llega += d; vivo.t0 += d; } },
    quita(id) { cola = cola.filter(l => l.id !== id); if (vivo && vivo.id === id) vivo = null; },
    limpia() { cola = []; vivo = null; },
    /** Cual se ve ahora (o null), sin mover nada. */
    ahora: () => vivo,
  };
}

/** El turno del juego (uno solo). */
export const letreros = crearTurno();

/** Cuantas letras de `n` van escritas a los `t` segundos de los `dura`, y si el cursor se ve. */
export function tipeo(n, t, dura) {
  const { TIPEA, BORRA } = LETRERO, baja = t - (dura - BORRA);
  if (baja > 0) return { n: Math.max(0, n - Math.ceil(n * baja / BORRA)), cursor: true };
  if (t < TIPEA) return { n: Math.min(n, Math.ceil(n * t / TIPEA)), cursor: true };
  return { n, cursor: Math.sin((t - TIPEA) * 8) >= 0 };
}

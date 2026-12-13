// LA VIBRACION DEL MANDO (26/11, el autor: "que me vibre el joystick si tiene vibracion, cada vez que se escucha un
// trueno, o por turbulencia"). Gamepad API: `vibrationActuator.playEffect('dual-rumble')` (Chrome/Electron) o el viejo
// `hapticActuators[0].pulse`. Sin mando o sin motor, no hace nada. Un efecto mas fuerte pisa al que esta sonando; uno
// mas flojo espera a que termine (la turbulencia no corta el trueno).
import { cfg } from './state.js';
import { HAPTICA as HA } from '../data/tuning.js';
let hasta = 0, fuerzaAhora = 0;
// EL MANDO SE CLAVABA VIBRANDO (13/12, el autor: "se clavo el vibrador del joystick"): cada efecto tiene su duracion, pero
// algunos mandos/drivers no cortan solos si el ultimo pedido se pierde o el juego deja de mandar (pausa, menu, ventana
// sin foco). VIVO lo decide el cuadro (game.js: solo en vuelo, sin pausa ni dialogo, con la ventana al frente); al
// apagarse se manda el corte explicito (reset) a todos los mandos, y mientras este apagado no sale ningun efecto
// (tampoco los de secuencia, que van por setTimeout)
let vivo = true;
/** Corta ya la vibracion en todos los mandos conectados. */
export function vibraCortar() {
  hasta = 0; fuerzaAhora = 0;
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  for (const gp of navigator.getGamepads()) {
    if (!gp || !gp.connected) continue;
    try {
      const va = gp.vibrationActuator;
      if (va && va.reset) va.reset().catch(() => {});
      else if (va && va.playEffect) va.playEffect('dual-rumble', { startDelay: 0, duration: 1, strongMagnitude: 0, weakMagnitude: 0 }).catch(() => {});
      else if (gp.hapticActuators && gp.hapticActuators[0]) gp.hapticActuators[0].pulse(0, 1);
    } catch (e) { /* sin motor */ }
  }
}
/** Cada cuadro: `si` = el juego puede vibrar ahora. Al pasar a no, corta. */
export function vibraVivo(si) { si = !!si; if (vivo && !si) vibraCortar(); vivo = si; }
if (typeof window !== 'undefined' && window.addEventListener) {
  const apagar = () => vibraVivo(false);
  window.addEventListener('blur', apagar);
  window.addEventListener('pagehide', apagar);
  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (document.hidden) apagar(); });
}
function pad() {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return null;
  const ps = [...navigator.getGamepads()].filter(g => g && g.connected);
  return ps.find(g => g.mapping === 'standard') || ps[0] || null;
}
/** `fuerte` (motor grande) y `debil` (el chico) 0..1, `ms` cuanto dura. */
export function vibrar(fuerte, debil, ms) {
  // OPCIONES -> VIBRACION: SI, SUAVE (la mitad) o NO
  if (!vivo) return false;
  const esc = cfg.vibra == null ? 1 : cfg.vibra;
  if (esc <= 0) return false;
  fuerte *= esc; debil *= esc;
  const ahora = typeof performance !== 'undefined' ? performance.now() : 0;
  const f = Math.max(fuerte, debil);
  if (ahora < hasta && f <= fuerzaAhora) return false;
  const gp = pad();
  if (!gp) return false;
  try {
    const va = gp.vibrationActuator;
    if (va && va.playEffect) va.playEffect('dual-rumble', { startDelay: 0, duration: ms, strongMagnitude: Math.min(1, fuerte), weakMagnitude: Math.min(1, debil) }).catch(() => {});
    else if (gp.hapticActuators && gp.hapticActuators[0]) gp.hapticActuators[0].pulse(f, ms);
    else return false;
  } catch (e) { return false; }
  hasta = ahora + ms; fuerzaAhora = f;
  return true;
}


// ---------- LAS VARIANTES (26/11, el autor: "usemos todo lo que sea posible") — los numeros en data/tuning.js HAPTICA ----------
const ahoraS = () => (typeof performance !== 'undefined' ? performance.now() / 1000 : 0);
const efecto = e => vibrar(e[0], e[1], e[2]);
const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
/** Una secuencia de efectos, uno detras del otro (cada uno arranca cuando termina el anterior). */
function secuencia(lista) {
  let t = 0;
  for (const e of lista) { const ee = e; setTimeout(() => { hasta = 0; efecto(ee); }, t); t += ee[2] + 10; }
}
/** Cada cosa que se suelta: 'bomba' | 'tanques' | 'exocet' | 'misil' | 'chafitas' | 'humo'. */
export function vibraSuelta(que) { const e = HA.SUELTA[que] || HA.SUELTA.bomba; hasta = 0; efecto(e); }
/** Una bala que pega en la chapa. */
export function vibraBala() { efecto(HA.BALA); }
/** Un golpe que saca chapa: `k` 0..1, cuanto saco. */
export function vibraDano(k) { hasta = 0; efecto(mezcla(HA.DANO.MIN, HA.DANO.MAX, Math.max(0, Math.min(1, k)))); }
/** El derribo: el golpe, el rebote (y el panzazo si fue en el agua) y lo que se apaga. */
export function vibraChoque(agua) { secuencia(agua ? [HA.CHOQUE[0], HA.CHOQUE_AGUA, ...HA.CHOQUE.slice(1)] : HA.CHOQUE); }
/** Cada tiro del cañon, apenitas (no mas seguido que CANON_CADA, y nunca pisa algo que este sonando). */
let canonT = 0;
export function vibraCanon() { const t = ahoraS(); if (t - canonT < HA.CANON_CADA) return; canonT = t; efecto(HA.CANON); }
/** EL AGUA, cada cuadro: `alto` m sobre el agua, `roce` 0..1 (lo gastado del margen) o -1 si no esta tocando. */
let aguaT = 0;
export function vibraAgua(alto, roce) {
  const t = ahoraS();
  if (roce >= 0) {
    if (t - aguaT < HA.ROCE.CADA) return;
    aguaT = t; hasta = 0; efecto(mezcla(HA.ROCE.MIN, HA.ROCE.MAX, Math.max(0, Math.min(1, roce))));
  } else if (alto < HA.CERCA.M) {
    if (t - aguaT < HA.CERCA.CADA) return;
    aguaT = t;
    const k = 1 - Math.max(0, alto) / HA.CERCA.M;
    vibrar(0, HA.CERCA.DEBIL[0] + (HA.CERCA.DEBIL[1] - HA.CERCA.DEBIL[0]) * k, HA.CERCA.CADA * 1000 + 20);
  }
}
/** EL MOTOR EN LA CARRERA, cada cuadro: `gas` 0..1 de la palanca con las ruedas en la pista (0 o en el aire: nada). */
let motorT = 0;
export function vibraMotor(gas) {
  if (!(gas > 0.01)) return;
  const t = ahoraS();
  if (t - motorT < HA.MOTOR.CADA) return;
  motorT = t;
  const k = Math.min(1, gas), M = HA.MOTOR;
  vibrar(M.MIN[0] + (M.MAX[0] - M.MIN[0]) * k, M.MIN[1] + (M.MAX[1] - M.MIN[1]) * k, M.CADA * 1000 + 30);
}

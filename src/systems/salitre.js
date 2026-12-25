// LA SAL EN EL PARABRISAS (17/11/2026, el autor: "cuanto mas tiempo el piloto se mantenga en rasante, el vidrio
// se va ensuciando"; SALITRE en data/tuning.js). El estado es un numero, `run.sal` (0 limpio … 1 tapado), que
// sube volando bajo sobre el agua y baja volando alto; lo dibuja render/salitre.js. Con el SILICONADO M-60
// (la carta) no se pega nada.
import { run } from '../core/run.js';
import { SALITRE, ALTO } from '../data/tuning.js';
import { plane, cfg } from '../core/state.js';

/** Un paso. `agua`: si debajo hay mar (sobre la pista o la tierra no salpica); `siliconado`: la carta. */
export function stepSalitre(dt, agua, siliconado) {
  const S = SALITRE, y = plane.y;
  let sal = run.sal || 0;
  const enNube = Math.abs(y - ALTO.NUBES) < ALTO.ESPESOR;
  // EL BALDAZO (25/12, el autor: "tiene que haber MUCHA agua como casi baldaso"): entrar a la nube con sal lo larga, una vez por entrada, y el agua
  // se la lleva mientras corre (BALDE_S) en vez de los NUBE_S de antes. Lo dibuja render/baldazo.js con `run.baldeT`
  const balde = enNube && !run.nubeAntes && !siliconado && sal > S.BALDE_MIN;
  if (balde) run.baldeT = run.t;
  run.nubeAntes = enNube;
  const cayendo = run.baldeT >= 0 && run.t - run.baldeT < S.BALDE_S * 1.2;
  if (siliconado) sal = 0;
  else if (cayendo) sal -= dt / S.BALDE_S;
  else if (agua && y < S.SAL_ALT[1]) sal += dt / S.LLENO_S * (y < S.SAL_ALT[0] ? 1 : (S.SAL_ALT[1] - y) / (S.SAL_ALT[1] - S.SAL_ALT[0]));
  // LA LAVA EL AGUA (19/11): la nube, rapido; la lluvia, de a poco. Subir sin nube no despega nada
  else if (Math.abs(y - ALTO.NUBES) < ALTO.ESPESOR) sal -= dt / S.NUBE_S;
  else if (cfg.rain > 0) sal -= dt / S.LIMPIA_S;
  // EL AGUA QUE CORRE POR EL VIDRIO (render/salitre.js drawLavado): entra mientras la nube lava sal, y se va
  // despacio cuando el vidrio quedo limpio o saliste de la nube
  const lava = !siliconado && (run.sal || 0) > 0.002 && Math.abs(y - ALTO.NUBES) < ALTO.ESPESOR;
  run.lavaK = Math.max(0, Math.min(1, (run.lavaK || 0) + (lava ? dt * 3 : -dt * 0.9)));
  // EL AGUA ANTES QUE LA SAL (16/12, el autor: "primero el vidrio se moja… el agua corre para los costados por la
  // velocidad; cuando se va, queda la sal"): `run.mojaK` 0..1 es cuanto rocio de frente pega ahora (volando bajo sobre el
  // agua, mas cuanto mas bajo), `run.nubeK` cuanta humedad de nube, y `run.siliconado` si el vidrio la repele. Lo dibuja
  // render/salitre.js (drawLavado): solo el dibujo, la sal sigue su cuenta de arriba.
  const rocio = agua && y < S.ALT[1] ? (y < S.ALT[0] ? 1 : (S.ALT[1] - y) / (S.ALT[1] - S.ALT[0])) : 0;
  const m0 = run.mojaK || 0;
  run.mojaK = m0 + (rocio - m0) * Math.min(1, dt * (rocio > m0 ? 4 : 0.8));
  run.nubeK = Math.max(0, Math.min(1, (run.nubeK || 0) + (enNube ? dt * 2.5 : -dt * 0.9)));
  run.siliconado = !!siliconado;
  run.sal = Math.max(0, Math.min(1, sal));
  if (balde) return 'balde';
  // el cartel, una vez por mision (lo lee game.js: `run.salAviso` lo arma reset)
  if (!run.salAviso && run.sal >= S.AVISO) { run.salAviso = true; return 'aviso'; }
  return null;
}
// SONDA: `__sal(v)` fija la sal del vidrio (0..1), para mirarla sin volar dos minutos a ras
if (typeof window !== 'undefined') window.__sal = v => { run.sal = Math.max(0, Math.min(1, +v || 0)); run.salAviso = true; return run.sal; };

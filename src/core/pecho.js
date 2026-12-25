// EL PECHO DEL PILOTO CONCENTRADO (25/12, el autor: "Si, armalos" — la respiracion y el latido). El ritmo y la receta del sonido, solos y PUROS: cuando
// late lo decide systems/audio.js (`pechoPiloto`), que tan cerca viene el misil lo dice game.js. Reciben el contexto de audio, asi se los puede medir
// fuera de la partida (OfflineAudioContext).
export const PECHO = {
  LEJOS: 350,                   // m: de ahi para adentro el misil lo apura
  LAT: [78, 158],               // latidos por minuto: tranquilo / encima tuyo
  RESP: [3, 1.9],               // s de una respiracion entera (entra y sale)
  SUBE: 0.5, BAJA: 1.6,         // s de verdad: se asusta rapido y afloja despacio
  // EL ORDEN (25/12, el autor: "en concentracion comun es reloj y despues de la mitad de la barra respiracion de a poco" · "concentracion maxima pasa de
  // respiracion a latido"): manda la BARRA en la comun y lo que llego de la maxima (tempo.hondura) en la otra
  MITAD: 0.5, RELOJ_CON: 0.55,        // desde que fraccion gastada entra la respiracion; a cuanto queda el reloj con ella
  TIC: [0.24, 0.52], FRENA: 1.8, TIC_MAX: 0.3,   // s entre clic y clac: arranca rapido y se frena con el mundo; lo que se estira de mas en la maxima
  V_RELOJ: 0.6, V_LAT: 0.62, V_RESP: 0.75,    // (25/12: eran 0,3 / 0,3 / 0,36 — "tienen que ser mas altos") cuanto suenan (por la perilla AMBIENTE)
};
/** 0 (nada cerca) .. 1 (encima) segun los m al misil mas cercano. */
export const apuro = m => (m < PECHO.LEJOS ? 1 - Math.max(0, m) / PECHO.LEJOS : 0);
const entre = ([a, b], p) => a + (b - a) * Math.max(0, Math.min(1, p));
/** s hasta el proximo latido / la proxima respiracion. */
export const cadaLatido = p => 60 / entre(PECHO.LAT, p);
export const cadaResp = p => entre(PECHO.RESP, p);

const rampa = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a)));
/** Cuanto pesa cada uno. `g` 0..1: lo gastado de la carga comun (en la maxima, lo que iba gastado al entrar); `h` 0..1: cuanto de la maxima llego. */
export function capas(g, max = false, h = 0) {
  const r = rampa(g, PECHO.MITAD, 1);
  if (!max) return { reloj: 1 - (1 - PECHO.RELOJ_CON) * r, resp: r, lat: 0 };
  const a = Math.max(r, rampa(h, 0, 0.4)), b = rampa(h, 0.35, 1);
  return { reloj: (1 - (1 - PECHO.RELOJ_CON) * a) * (1 - 0.8 * b), resp: a * (1 - 0.7 * b), lat: b };
}
export const cadaTic = (s, h = 0) => entre(PECHO.TIC, s / PECHO.FRENA) + PECHO.TIC_MAX * h;

/** El reloj: CLIC (agudo) y CLAC (mas grave), por turno. Un chasquido de ruido y dos resonancias cortas de metal. */
export function tictac(ac, sale, ruido, t, clac, v) {
  const f = clac ? 1750 : 2350, s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter();
  s.buffer = ruido; fl.type = 'bandpass'; fl.frequency.value = f * 1.3; fl.Q.value = 0.9;
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.022);
  s.connect(fl); fl.connect(g); g.connect(sale); s.start(t, Math.random()); s.stop(t + 0.03);
  for (const [m, a, d] of [[1, 0.5, 0.05], [2.71, 0.22, 0.03], [0.31, 0.45, 0.045]]) {
    const o = ac.createOscillator(), h = ac.createGain(); o.type = 'sine'; o.frequency.value = f * m;
    h.gain.setValueAtTime(v * a, t); h.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(h); h.connect(sale); o.start(t); o.stop(t + d + 0.01);
  }
}
/** Un latido: lub-dub. Dos golpes graves que caen de tono, con su armonico: el grave solo no se oye en un parlante de notebook. */
export function latir(ac, sale, t, p, v) {
  for (const [dt, f, k] of [[0, 62, 1], [0.13 + 0.04 * (1 - p), 78, 0.62]]) for (const [m, a] of [[1, 1], [2.1, 0.42]]) {
    const o = ac.createOscillator(), g = ac.createGain(), t0 = t + dt;
    o.type = 'sine'; o.frequency.setValueAtTime(f * m * 1.35, t0); o.frequency.exponentialRampToValueAtTime(f * m * 0.7, t0 + 0.11);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, v * k * a * (0.8 + 0.2 * p)), t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.17);
    o.connect(g); g.connect(sale); o.start(t0); o.stop(t0 + 0.19);
  }
}
/** Una respiracion adentro de la mascara: entra (mas aguda) y sale (mas grave y mas larga). `ruido`: 2 s de ruido blanco. */
export function respirar(ac, sale, ruido, t, p, v) {
  const T = cadaResp(p);
  for (const [a, dur, f0, f1, k] of [[0, T * 0.36, 1050, 1750, 0.8], [T * 0.42, T * 0.46, 1150, 560, 1]]) {
    const s = ac.createBufferSource(), g = ac.createGain(), fl = ac.createBiquadFilter(), t0 = t + a;
    s.buffer = ruido; s.loop = true; fl.type = 'bandpass'; fl.Q.value = 1.1;
    fl.frequency.setValueAtTime(f0, t0); fl.frequency.linearRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(v * k, t0 + dur * 0.4); g.gain.linearRampToValueAtTime(0, t0 + dur);
    s.connect(fl); fl.connect(g); g.connect(sale); s.start(t0, Math.random()); s.stop(t0 + dur + 0.02);
  }
}

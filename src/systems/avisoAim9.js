// EL AVISO DEL SIDEWINDER EN LA COLA (6/12, el autor: "En juegos donde tengamos escuadrón, deben avisarme con diálogo
// IN GAME cuando tengo un Sidewinder persiguiéndome, alguien de mi escuadrón, quien sea (diferente al que tengo
// seleccionado)").
//
// Mira los misiles una vez por cuadro: cada Sidewinder DE COLA que entra en guia se avisa UNA vez, y entre aviso y aviso
// hay AVISO_AIM9_CD segundos (una pareja de Harrier no grita dos veces seguidas). Lo dice un compañero VIVO al azar
// —nunca el que va al mando—, con su nombre y su cara por la radio de siempre (core/voz.js). Ese compañero queda en el
// misil (`m.voz`) para que el "¡rompé!" de la zona (systems/collision.js) lo diga el mismo.
//
// Sin escuadron, el Harrier del duelo (systems/caza.js, `m.avisoSolo`) sigue con su aviso de Puma de siempre.
// `m.sinAviso` (el duelo mudo) y el tutorial no avisan.
import { run } from '../core/run.js';
import { alMando, detras } from '../core/squad.js';
import { pilotName } from './squad.js';
import { hablar } from '../core/voz.js';
import { T } from '../core/i18n.js';

export const AVISO_AIM9_CD = 6;
const LINEAS = ['aim9_compa_1', 'aim9_compa_2', 'aim9_compa_3', 'aim9_compa_4'];
const LINEAS_TURCO = ['aim9_turco_1', 'aim9_turco_2'];   // docs/historia/VOZ_TURCO.md

let cd = 0;
export function resetAvisoAim9() { cd = 0; }

/** Un compañero vivo al azar, que no es el que va al mando; null sin escuadron. */
export function companeroQueAvisa(rnd = Math.random) {
  const n = run.lives | 0;
  if (n < 2) return null;
  return pilotName(detras(run, 1 + Math.floor(rnd() * (n - 1))));
}

/** `mudo`: el modo no avisa (el tutorial). */
export function tickAvisoAim9(dt, missiles, mudo, rnd = Math.random) {
  cd = Math.max(0, cd - dt);
  for (const m of missiles) {
    if (m.tipo !== 'aim9' || m.modo !== 'cola' || m.fase !== 'guia' || m.done || m.avisado) continue;
    m.avisado = true;
    if (mudo || m.sinAviso || cd > 0) continue;
    const c = pilotName(alMando(run)), quien = companeroQueAvisa(rnd);
    if (quien) {
      const ls = /TURCO/.test(quien) ? LINEAS_TURCO : LINEAS;
      hablar(quien, T(ls[Math.floor(rnd() * ls.length)], { c }));
      m.voz = quien; cd = AVISO_AIM9_CD;
    } else if (m.avisoSolo) {
      hablar('PUMA', T('aim9_tira', { c }));
      cd = AVISO_AIM9_CD;
    }
  }
}

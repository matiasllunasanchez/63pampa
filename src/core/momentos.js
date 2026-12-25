// EL MOMENTO DE LA MISION para la musica (24/12/2026, data/musica_momentos.js). Puro: de la foto del juego sale en que
// parte de la salida del Exocet se esta. Va siempre para adelante; lo unico que vuelve atras es la configuracion que no salio.
export const ORDEN_MOMENTOS = ['pista', 'alto', 'radar', 'config', 'lanza', 'impacto', 'muerte'];
/** `f`: { estado, alto, lanzado, pego } · `antes`: el momento anterior de esta corrida (o null). */
export function momentoDe(f, antes = null) {
  if (antes === 'muerte' || f.estado === 'dead') return 'muerte';
  const m = f.estado === 'results' || f.pego ? 'impacto' : f.lanzado ? 'lanza' : f.estado === 'pulso' ? 'config'
    : f.estado === 'takeoff' ? 'pista' : f.alto ? 'alto' : 'radar';
  const atras = antes && ORDEN_MOMENTOS.indexOf(m) < ORDEN_MOMENTOS.indexOf(antes);
  return atras && !(antes === 'config' && m === 'radar') ? antes : m;
}
/** Segundos desde `pos` hasta el proximo borde de `u` segundos, con al menos `min` de aire para agendarlo. */
export const hastaBorde = (pos, u, min = 0.06) => Math.ceil((pos + min) / u - 1e-6) * u - pos;

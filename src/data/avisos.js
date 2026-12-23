// LOS AVISOS EN VUELO, ORDENADOS (23/12/2026, el autor: "ordenemos los avisos, la mayoria no sirve, pero bueno pueden aparecer desde la
// derecha e irse"). Una sola caja (render/hud.js drawAviso) y cuatro tonos; el tono dice que tan en serio va:
//   dato     crema     algo cambio, no hay que hacer nada
//   propio   celeste   es nuestro, o salio bien
//   cuidado  amarillo  conviene hacer algo
//   peligro  rojo      te estan por matar, y nada mas que eso
//   calla    no se muestra: repite lo que acabas de apretar, o lo que ya dice un reloj, la ruta o un cartel del centro
//
// La llave es la clave del texto (data/strings.js) con que nace el aviso, y si no, la de su segunda linea. El que no esta aca sale con el
// tono que pide su color de siempre (core/aviso.js). `tit` y `sub` cambian lo que dice. Para que uno callado vuelva, se borra su renglon.
export const TONOS = { dato: '#e6e3d6', propio: '#8fc8ec', cuidado: '#ffc441', peligro: '#ea4a32' };

const calla = { tono: 'calla' };
export const AVISOS = {
  // ---- el clima, el radar y el frio
  fogIn: { tono: 'dato', sub: { es: 'Se ve menos', en: 'Low visibility' } },
  islasZonaArg: { tono: 'propio', tit: { es: 'RADAR ARGENTINO', en: 'ARGENTINE RADAR' }, sub: { es: 'Zona propia', en: 'Friendly area' } },
  islasZonaGb: { tono: 'cuidado' },
  islasHielo: { tono: 'cuidado', sub: { es: 'Buscá aire más caliente', en: 'Find warmer air' } },
  ola_gigante: { tono: 'peligro' },
  radarSale: { tono: 'propio' },
  radarLock2: { tono: 'peligro', tit: { es: 'TE DISPARAN', en: 'UNDER FIRE' }, sub: { es: 'Desde el buque', en: 'From the ship' } },
  radarLockIslas: { tono: 'peligro', tit: { es: 'TE DISPARAN', en: 'UNDER FIRE' }, sub: { es: 'Te detectó el radar', en: 'Radar has you' } },
  islasEncima: { tono: 'peligro' },
  // ---- el Exocet y el Neptune: que lo encuentren es buena noticia, no peligro
  exo_ubicado: { tono: 'propio' }, neptune_ubico: { tono: 'propio' }, exo_pil: { tono: 'propio' },
  zona_ultima: { tono: 'cuidado' }, zona_vuelta: { tono: 'cuidado' }, busq_nafta: { tono: 'cuidado' },
  // ---- los que ya no salen
  tanques_fuera: calla, tanque_fuera: calla, tanques_nada: calla,         // los tanques se ven caer, y los cuenta SECUNDARIA
  chapitas_fuera: calla, chapitas_nada: calla,                            // idem las chafitas
  islasBombaFuera: calla, busq_humo_ok: calla,
  land_gear_down: calla, land_gear_up: calla,                             // el tren tiene su luz
  land_perfecto: calla, land_ok: calla, land_mal: calla,                  // enseguida viene el recuento del aterrizaje
  camArriba: calla, camAtras: calla, tempoOff: calla,
  islasMarcado: calla, islasMarcaBorrada: calla,                          // la marca queda en la brujula
  man_vuelta_arriba: calla, man_vuelta_abajo: calla, man_vertical_arriba: calla, man_vertical_abajo: calla,
  exo_ciclo_sale: calla, exo_justo: calla,
  ras_escudos: calla, ras_contactoSub: calla, ras_cuenta: calla,
  pasada_turn: calla, islasClimaSub: calla, bl_perdidos: calla,
};
/** Los que no tienen clave: el zoom y la camara, que se ven solos. */
export const CALLADOS_SUELTOS = [/^ZOOM \d/, /^CAM \d/];
/** Los nombres propios de las segundas lineas, que no se bajan a minuscula. */
export const PROPIOS = ['Exocet', 'Harriers', 'Harrier', 'Neptune', 'HALCÓN 2', 'Río Grande', 'Rio Grande', 'Learjet', 'Malvinas'];

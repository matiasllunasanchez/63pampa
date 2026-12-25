// EL BANCO DE LOS MODOS SUELTOS — POR LA PATRIA y CICLO DE MUERTE como roguelike. Datos puros.
//
// docs/sistemas/PLAN_ROGUELIKE_SUELTOS.md, con las decisiones del autor (16-17/10/2026):
//   - las cartas duran la corrida y se pierden al morir el ultimo avion;
//   - se arranca SIN NADA (metralla comun con la cinta corta, las piruetas de fabrica, el tanque interno y
//     UNA MK-17);
//   - cada BANCO_PTS puntos —y en el ciclo, al vencer cada objetivo— se elige 1 de 3 (o de las que queden);
//   - ITEM y MEJORA DE ITEM: cada cosa tiene una carta que la da y, recien teniendola, sus mejoras
//     (`requiere`). Las de un item que no tenes no aparecen;
//   - lo que tu avion no puede llevar se ve igual, ROTO, con el motivo (`rota`): no se elige.
//
// La libreta es la misma que la de la campaña (`pichon` en game.js: la lista de ids ganados), asi que las
// cartas que ya existian (piruetas, CHAFITAS, METRALLA, CINTA, BRP) entran tal cual y lo que ya las lee
// —moveAllowed, chafitasDe, metrallaDe, cintaDe, bombaDeLibreta— funciona sin cambios. Las nuevas las
// aplica game.js (`efecto` / el id).
//
// CAMPOS: id · name · desc · quote (opcional) · tecla (opcional, la del renglon COMO SE USA)
//   grupo     'armas' | 'defensa' | 'alcance' | 'poderes' | 'piruetas' | 'taller' | 'inteligencia'
//   requiere  id (o lista: alcanza con UNA) que hay que tener antes
//   uso       true: se aplica al elegirla y NO queda en la libreta (se puede volver a ofrecer)
//   pide      clave de `ctx.puede` que tiene que ser true para ofrecerla (una de uso sin nada que hacer
//             no se ofrece: REPARACION con la chapa entera, AVION AMIGO con la escuadrilla completa…)
//   solo      lista de claves de avion que la pueden llevar; en los demas, ROTA con `rota`
//   necesita  'sonda' | 'radar' | 'canon' | 'piruetas' — lo que el avion tiene que tener; si no, ROTA
//   peso      cuanto sale en el sorteo (1 por defecto)
import { UPGRADES, CHAFITAS, METRALLA, CINTA, BOMBA_BRP, SILICONADO } from './upgrades.js';
import { RADAR_PROPIO } from './radar_propio.js';
import { perfilDe, puedeManiobra } from './perfiles.js';

/** CADA CUANTOS KILOMETROS se abre el banco (17/10, el autor: "deberia ser por kilometros": con puntos, gastarlos
 *  en la Chancha bajaba el puntaje y al volver a juntarlos se cobraba el mismo umbral otra vez). Los km volados
 *  no bajan nunca. A ~130 m/s, 6 km son unos 45 s de vuelo. (Antes: cada 5000 puntos.) */
export const BANCO_KM = 6;
/** Cuantas se ofrecen (se elige UNA). */
export const BANCO_N = 3;

const sinCombo = c => ({ ...c, seq: undefined });
// las de siempre, con su grupo y lo que piden
const PIRUETAS = UPGRADES.map(u => ({ ...u, grupo: 'piruetas', necesita: 'piruetas' }));
const CHAF = CHAFITAS.map(c => ({ ...c, grupo: 'defensa' }));
const METR = [...METRALLA, ...CINTA].map(c => ({ ...c, grupo: 'armas', necesita: 'canon' }));

export const CARTAS = [
  // ---------------- ARMAS ----------------
  ...METR,
  { id: 'canon', grupo: 'armas', name: 'CAÑÓN', tecla: 'X / ESPACIO', solo: ['__sinCanon'],
    desc: '+1 {canon}',
    quote: 'Este no traía fierro. Se lo he colgao yo, changuito. De prepo.' },
  { id: 'potencia2', grupo: 'armas', name: 'BALA PERFORANTE', tecla: 'X / ESPACIO', necesita: 'canon',
    desc: '{canon} daño +50 %',
    quote: 'Puntas de acero. Las afilé yo con... no importa con qué.' },
  { id: 'potencia3', grupo: 'armas', name: 'BALA PERFORANTE II', tecla: 'X / ESPACIO', necesita: 'canon', requiere: 'potencia2',
    desc: '{canon} daño ×2', quote: 'El doble de daño. Calienta más, pero el cálculo da. Creo que da.' },
  { ...sinCombo(BOMBA_BRP), grupo: 'armas', desde: undefined },
  { id: 'snakeye', grupo: 'armas', name: 'SNAKEYE (MK-82)', tecla: 'Z / L1',
    desc: '{bomba} al toque. Rompe poco',
    quote: 'Abre las aletas. Frena. Te da tiempo. Andate.' },
  { id: 'espoletas1', grupo: 'armas', name: 'ESPOLETAS', tecla: 'Z / L1',
    desc: '{bomba} arma antes',
    quote: 'Las rehicimos en dos semanas. Ahora hasta la Bombola explota, listo.' },
  { id: 'espoletas2', grupo: 'armas', name: 'ESPOLETAS II', tecla: 'Z / L1', requiere: 'espoletas1',
    desc: '{bomba} arma al soltar', quote: 'Arma apenas la soltás. Ya sé, ya sé: cuidado con la onda.' },
  { id: 'soporte1', grupo: 'armas', name: 'SOPORTE MULTIPLE', tecla: 'Z / L1', pide: 'masBombas',
    desc: '+1 {bomba}. Suma peso',
    quote: 'Tres donde iba una. Despué no me llore que no levanta.' },
  { id: 'soporte2', grupo: 'armas', name: 'SOPORTE MULTIPLE II', tecla: 'Z / L1', requiere: 'soporte1', pide: 'masBombas',
    desc: '+1 {bomba}. Suma peso',
    quote: '¿Otra má? Esto no lo levanta ni Ala, m\'hijo.' },
  { id: 'exocet', grupo: 'armas', name: 'EXOCET AM39', tecla: 'Z / L1', solo: ['supere'], pide: 'noCiclo',   // (en el CICLO ya lo trae: 3/12)
    rota: 'Tu avión no cuenta con sistemas electrónicos para llevar un Exocet',
    desc: '{misil} antibuque, de lejos',
    quote: 'Uno solo. No lo pierdas.' },

  // ---------------- DEFENSA ----------------
  ...CHAF,
  { id: 'chafRecarga', grupo: 'defensa', name: 'CHAFITAS DE REPUESTO', tecla: 'H / círculo', requiere: 'chafitas1',
    desc: '+1 {chapitas} cada 25 s', quote: 'Se recargan solas. No pregunten cómo. Bueno, si quieren...' },
  { id: 'chafPotencia', grupo: 'defensa', name: 'CHAFITAS DENSAS', tecla: 'H / círculo', requiere: 'chafitas1',
    desc: 'Nube de chafitas dura más.', quote: 'Más tiras por cartucho: el misil se marea. Linda palabra.' },
  { id: 'escudo1', grupo: 'defensa', name: 'CHAPA REFORZADA', desc: '{escudo} escudo: recarga ×2',
    quote: 'Le he puesto una plancha atra del asiento. Por las duda, nomá.' },
  { id: 'escudo2', grupo: 'defensa', name: 'CHAPA REFORZADA II', requiere: 'escudo1',
    desc: '{escudo} escudo: recarga ×3', quote: 'Pesa una acá, pero volvé, que es lo que importa.' },
  { id: 'veterano', grupo: 'defensa', name: 'RELEVO VETERANO',
    desc: '{avion} relevo ×2 de rápido', quote: 'Los de atrás ya saben. Entran sin esperar.' },
  { id: 'reparacion', grupo: 'defensa', name: 'REPARACIÓN', uso: true, pide: 'reparar',
    desc: 'Chapa entera',
    quote: 'Remache, cinta y mate. Aguanta otra, changuito.' },
  { id: 'amigo', grupo: 'defensa', name: 'AVIÓN AMIGO', uso: true, pide: 'amigo',
    desc: '+1 {avion}',
    quote: 'Llegó uno de Río Grande. Vuela con ustedes.' },

  // ---------------- EL TALLER (las fallas, data/fallas.js) ----------------
  { ...SILICONADO, grupo: 'taller' },
  { id: 'tallerLiv', grupo: 'taller', name: 'TALLER LIVIANO', uso: true, pide: 'tallerLiv', peso: 2,
    desc: 'Arregla fallas leves de 3', quote: 'Cinta, alambre y una noche sin dormí. Ha quedao joya.' },
  // (3/12, el autor: "si no existe la carta, crearla, con una llave inglesa y la bomba: DESATASCAR TODAS LAS BOMBAS DEL
  // ESCUADRON"): solo se ofrece con una bomba atascada (game.js `puede.atascada`)
  { id: 'destrabar', grupo: 'taller', name: 'DESTRABAR', uso: true, pide: 'atascada', peso: 3,
    desc: 'Destraba las bombas de la escuadrilla', quote: 'Un golpe de llave en el gancho y ha salío. Ahora sí, tirala, ura.' },
  { id: 'tallerPes', grupo: 'taller', name: 'TALLER PESADO', uso: true, pide: 'tallerPes', peso: 2,
    desc: 'Arregla una falla grave', quote: 'La pieza entera, vino en el Hercules. La he cambiao yo solito.' },
  { id: 'vuelta', grupo: 'taller', name: 'VUELTA RÁPIDA', uso: true, pide: 'vuelta',
    desc: 'Los de la base vuelven ya', quote: 'Cargao, revisao y pa\'l aire. Ligero, que no hay tiempo.' },
  { id: 'municion', grupo: 'taller', name: 'MUNICIÓN', uso: true,
    desc: 'Recarga {bomba} y {chapitas}', quote: 'Ha llegao el camión de la armería. Sírvanse, vago.' },

  // ---------------- ALCANCE ----------------
  { id: 'tanques', grupo: 'alcance', name: 'TANQUES DE ALA', tecla: 'B',
    desc: '+2 {tanque}. Más alcance',
    quote: 'Mil cuatrocientos litro de cada lao. Volvé, m\'hijo.' },
  { id: 'chancha1', grupo: 'alcance', name: '+1 CHANCHA', uso: true, necesita: 'sonda', tecla: 'J',
    rota: 'Tu avión no tiene sonda de reabastecimiento',
    desc: '+1 {chancha} gratis',
    quote: 'La Chancha te espera. Una vez nomá, no te mal acostumbre.' },

  // ---------------- PODERES ----------------
  { id: 'momentum1', grupo: 'poderes', name: 'CONCENTRACIÓN', tecla: '4',
    desc: '{momentum} dura más',
    quote: 'El tiempo no se frena. Vos pensás más rápido. Casi lo mismo.' },
  { id: 'momentum2', grupo: 'poderes', name: 'CONCENTRACIÓN II', tecla: '4', requiere: 'momentum1',
    desc: '{momentum} más largo', quote: 'Más lento todavía. O vos más rápido. Sigo sin decidir cuál.' },
  { id: 'momentum3', grupo: 'poderes', name: 'CONCENTRACIÓN III', tecla: '4', requiere: 'momentum2',
    desc: '{momentum} al máximo', quote: 'Como si el mundo te esperara. No lo puedo explicar. Me molesta.' },

  // LA POSCOMBUSTION (28/11, el autor: "tiempo de uso mas largo, llegando a 30 o 40 segs, y esperando 1 segundo nomas" —
  // "si tiene tanto margen quiza convenga cartas separadas"): tres que la alargan y tres que acortan la espera (AB_CARGA)
  { id: 'abLargo1', grupo: 'poderes', name: 'POSCOMBUSTIÓN LARGA', tecla: 'C / RT',
    desc: 'Poscombustión dura 18 s', quote: 'Le he agrandao la tobera. Ahora sopla má, vago.' },
  { id: 'abLargo2', grupo: 'poderes', name: 'POSCOMBUSTIÓN LARGA II', tecla: 'C / RT', requiere: 'abLargo1',
    desc: 'Poscombustión dura 26 s', quote: 'Un tanquecito aparte pa\'l after. Idea mía, ura.' },
  { id: 'abLargo3', grupo: 'poderes', name: 'POSCOMBUSTIÓN LARGA III', tecla: 'C / RT', requiere: 'abLargo2',
    desc: 'Poscombustión dura 35 s', quote: 'Treinta y cinco segundo prendío. Si se funde, no me llamé.' },
  { id: 'abRapido1', grupo: 'poderes', name: 'ENCENDIDO RÁPIDO', tecla: 'C / RT',
    desc: 'Poscombustión vuelve en 6 s', quote: 'Le he limpiao lo inyectore. Prende ligero ahora.' },
  { id: 'abRapido2', grupo: 'poderes', name: 'ENCENDIDO RÁPIDO II', tecla: 'C / RT', requiere: 'abRapido1',
    desc: 'Poscombustión vuelve en 3 s', quote: 'Bujía nueva, vino en el Hercules. No pregunté de quién era.' },
  { id: 'abRapido3', grupo: 'poderes', name: 'ENCENDIDO RÁPIDO III', tecla: 'C / RT', requiere: 'abRapido2',
    desc: 'Poscombustión vuelve en 1 s', quote: 'Prende al toque, changuito. Ni pestañeé.' },
  { id: 'rasante1', grupo: 'poderes', name: 'RASANTE FINO', tecla: '5',
    desc: '{rasante} banda más ancha', quote: 'Ensanché la banda amarilla. No es trampa, es ingeniería. Un poco.' },
  { id: 'radar1', grupo: 'poderes', name: 'RADAR DE GUARDIA', tecla: 'Y', necesita: 'radar',
    rota: 'Tu avión no lleva radar de busqueda',
    desc: 'Radar gratis. Recarga ×2', quote: 'No se apaga nunca. Yo tampoco, desde que lo armé.' },

  // ---------------- INTELIGENCIA Y TACTICA (18/10, de la historia de 1982) ----------------
  // El autor: "segun la historia argentina, ¿no se te ocurren mas?" — y despues "agregalas todas menos la
  // pintura". Los hechos de cada una estan a verificar en docs/historia/PREGUNTAS_HISTORICAS.md (18/10).
  { id: 'radarMalvinas', grupo: 'inteligencia', name: 'RADAR DE PUERTO ARGENTINO',   // (19/10, el autor: "RADAR MALVINAS se llamaria RADAR DE PUERTO ARGENTINO")
    desc: 'Avisa si vienen Harrier',
    quote: 'Del CIC: dos Harrier en la CAP. Atentos.' },
  // (13/12, el autor via DEMO: de un uso, para el proximo blanco, solo con el Super Etendard en el CICLO. desc y que hace:
  // PROPUESTA, esperan el OK del autor)
  { id: 'neptune', grupo: 'inteligencia', name: 'EL NEPTUNE', pide: 'cicloSue', uso: true,
    desc: 'El blanco ya viene ubicado',
    quote: 'El Neptune los ubicó. Vayan derecho.' },
  { id: 'tracker', grupo: 'inteligencia', name: 'EL TRACKER QUE ESCUCHABA',
    desc: 'Al ras, alarma baja ×2',
    quote: 'Dieciocho radares identificados. Sabemos dónde no miran.' },
  { id: 'guerraElec', grupo: 'inteligencia', name: 'GUERRA ELECTRÓNICA',
    desc: 'La alarma sube más lento',
    quote: 'Desde Río Gallegos les ensucian la pantalla. Aprovechen.' },
  { id: 'mirage', grupo: 'inteligencia', name: 'BARRIDO DE MIRAGE', uso: true,
    desc: '5 km sin Harrier nuevos',
    quote: 'Los Mirage salen altos. Que los persigan a ellos.' },
  { id: 'fenix', grupo: 'inteligencia', name: 'ESCUADRÓN FÉNIX', uso: true,
    desc: 'Desvía la próxima oleada',
    quote: 'Un Learjet haciendo de escuadrilla. Más coraje que muchos.' },
  // EL REGALO DEL PERU (17/12, el autor via DEMO: la escolta, variante b): dos Mirage 5P vuelan con vos 30 s —se llevan los
  // misiles y los Harrier se van— y despues se van. Rara (peso 0.5). game.js `pasoPeru`
  { id: 'peru', grupo: 'inteligencia', name: 'REGALO DEL PERÚ', uso: true, peso: 0.5,
    desc: 'Dos Mirage 5P vuelan con vos 30 s',
    quote: 'Hermanos del Perú. Si los ven a ellos, no te ven a vos.' },
  { id: 'coordinado', grupo: 'inteligencia', name: 'ATAQUE COORDINADO',
    desc: 'Las defensas tiran más lento',
    quote: 'Entramos por dos rumbos. No van a saber a quién mirar.' },
  { id: 'terreno', grupo: 'inteligencia', name: 'CONOCER EL TERRENO',
    desc: 'Rozar tierra perdona ×2',
    quote: 'Estudien cada loma. El terreno es nuestro.' },
  { id: 'itb', grupo: 'inteligencia', name: 'ITB - INSTALACIÓN DE TIRO BERRETA', pide: 'ciclo', uso: true,
    desc: 'Lanzamiento de Exocet desde tierra',   // (13/12, via MARKETING: sin el rotulo del modo; la carta ya sale solo en el CICLO, `pide`)
    quote: 'Ellos tienen la máquina. Nosotros tenemos las manos.' },
  { id: 'kc130', grupo: 'alcance', name: 'SEGUNDO KC-130', necesita: 'sonda', tecla: 'J',
    rota: 'Tu avión no tiene sonda de reabastecimiento',
    desc: '{chancha} antes y más rápida',
    quote: 'El segundo Hercules ya despegó. Carguen tranquilos.' },
  { id: 'rescate', grupo: 'defensa', name: 'KIT DE SUPERVIVENCIA', mando: 'EYECTAR',   // (24/12: sin saber eyectarse, la carta no sirve; lo dibuja render/control.js)
    desc: '{avion} el eyectado vuelve',
    quote: 'Al que se eyecta lo vamos a buscar. A todos.' },

  // ---------------- PIRUETAS ----------------
  ...PIRUETAS,
];

export const cartaDe = id => CARTAS.find(c => c.id === id) || null;

const tiene = (owned, id) => !!owned && (owned.includes ? owned.includes(id) : owned.has(id));
const requiereOk = (owned, r) => !r || (Array.isArray(r) ? r.some(x => tiene(owned, x)) : tiene(owned, r));

/** ¿Por que tu avion NO puede llevar esta carta? null si puede. `av` = la ficha del avion (data/planes.js). */
export function motivoRota(c, av) {
  if (!av) return null;
  if (c.solo) {
    const ok = c.solo.some(k => k === av.key || (k === '__sinCanon' && av.sinCanon));
    if (!ok) return c.solo[0] === '__sinCanon' ? null : (c.rota || 'Tu avión no puede llevarla');
  }
  if (c.necesita === 'sonda' && av.sonda === false) return c.rota || 'Tu avión no tiene sonda de reabastecimiento';
  if (c.necesita === 'canon' && av.sinCanon) return null;   // (las de la metralla: piden el CAÑON antes, no se rompen)
  // las piruetas, una por una contra el PERFIL del avion (data/perfiles.js): el Hercules ninguna, el Dagger no las de giro largo
  if (c.necesita === 'piruetas' && !puedeManiobra(av.key, c.id)) return av.sinPiruetas || perfilDe(av.key).maniobras === 'pesado'
    ? 'Tu avión no hace piruetas' : 'Tu avión no puede hacer esta pirueta';
  if (c.necesita === 'radar' && !RADAR_PROPIO.AVIONES.includes(av.key)) return c.rota || 'Tu avión no lleva radar';
  return null;
}
/** ¿Se puede ofrecer AHORA? (sin contar la rotura: esa se decide aparte) */
function ofrecible(c, owned, ctx) {
  if (!c.uso && tiene(owned, c.id)) return false;
  if (!requiereOk(owned, c.requiere)) return false;
  if (c.pide && !(ctx.puede && ctx.puede[c.pide])) return false;
  const av = ctx.avion;
  // el CAÑON solo existe para los que no lo traen; y las de la metralla, en esos, recien con el CAÑON
  if (c.id === 'canon' && !(av && av.sinCanon)) return false;
  if (av && av.nuncaCanon && (c.id === 'canon' || c.necesita === 'canon')) return false;   // (18/12: el HERCULES no lo gana nunca)
  if (c.necesita === 'canon' && av && av.sinCanon && !tiene(owned, 'canon')) return false;
  return true;
}

/** LA OFERTA: hasta `n` cartas elegibles al azar (sin repetir) y, aparte, UNA rota para mostrar (la que tu
 *  avion no puede llevar: se ve, con el motivo, y no se elige). `rnd` = funcion 0..1 (Math.random). */
export function ofertaSuelta(owned, ctx, n = BANCO_N, rnd = Math.random) {
  const buenas = [], rotas = [];
  for (const c of CARTAS) {
    if (!ofrecible(c, owned, ctx)) continue;
    (motivoRota(c, ctx.avion) ? rotas : buenas).push(c);
  }
  // EL SESGO DEL AVION (data/perfiles.js `grupos`): el A-4 ve mas bombas y taller, el Super Etendard inteligencia…
  const sesgo = perfilDe(ctx.avion && ctx.avion.key).grupos;
  const peso = c => (c.peso || 1) * (sesgo[c.grupo] || 1);
  const elegir = (lista, k) => {
    const pool = lista.slice(), out = [];
    while (out.length < k && pool.length) {
      const tot = pool.reduce((s, c) => s + peso(c), 0);
      let x = rnd() * tot, i = 0;
      while (i < pool.length - 1 && (x -= peso(pool[i])) > 0) i++;
      out.push(pool.splice(i, 1)[0]);
    }
    return out;
  };
  // 7/12 el autor: "Si la carta de mejora no se puede usar en el avion actual, el juego no me la tiene que ofrecer."
  // Antes salia UNA rota a la vista (con el motivo, sin poder elegirse); ya no se muestra ninguna.
  return { cartas: elegir(buenas, n), rota: null };
}

/** EL PRECIO EN PUNTOS de una carta en la TIENDA del sobrevuelo (23/11, data/islas_teatro.js): por grupo; la mejora de
 *  un item (`requiere`) sale mas, la de uso (`uso`, se gasta) menos. Redondeado a 100. */
const PRECIO_GRUPO = { armas: 1500, defensa: 1200, alcance: 1300, poderes: 2000, piruetas: 1000, taller: 1000, inteligencia: 1800 };
export function precioDe(c) {
  let p = PRECIO_GRUPO[c.grupo] || 1500;
  if (c.requiere) p *= 1.6;
  if (c.uso) p *= 0.7;
  return Math.round(p / 100) * 100;
}
/** Cuantas cartas muestra la tienda. */
export const TIENDA_N = 5;
/** LA OFERTA CAMBIA VOLANDO (25/12, el autor): cada cuantos km hay cartas nuevas (unos dos minutos). Entrar y salir no la mueve, esperar parado tampoco. */
export const TIENDA_ROTA_KM = 12;
/** La oferta al dia. `t` = la guardada ({ cartas, od, nueva }) o null; `od` = metros volados; `hacer()` = una nueva. */
export function tiendaAlDia(t, od, hacer, km = TIENDA_ROTA_KM) {
  if (t && od - t.od < km * 1000) return t;
  return { cartas: hacer(), od, nueva: !!t };
}

/** El nivel de MOMENTUM que da la libreta (0 a 3): las cartas de MOMENTUM que se tienen. */
export const momentumDe = owned => ['momentum1', 'momentum2', 'momentum3'].filter(id => tiene(owned, id)).length;
/** Cuantos niveles de ESPOLETAS (0 a 2) / de POTENCIA de la metralla (1 a 3) / de CHAPA (0 a 2). */
export const espoletasDe = owned => ['espoletas1', 'espoletas2'].filter(id => tiene(owned, id)).length;
export const potenciaDe = owned => 1 + ['potencia2', 'potencia3'].filter(id => tiene(owned, id)).length;
export const escudoDe = owned => ['escudo1', 'escudo2'].filter(id => tiene(owned, id)).length;
/** LA BOMBA que da la libreta: la ultima de las que se eligieron (BRP o SNAKEYE), o la MK-17 de fabrica. */
export function bombaSuelta(owned) {
  const l = owned ? Array.from(owned) : [];
  for (let i = l.length - 1; i >= 0; i--) if (l[i] === 'brp' || l[i] === 'snakeye') return l[i];
  return 'mk17';
}
/** LA POSCOMBUSTION de la libreta (28/11): cuanto dura llena y cuanto tarda en volver vaciada, en s (null = la de fabrica). */
const AB_DURA = [null, 18, 26, 35], AB_ESPERA = [null, 6, 3, 1];
export const abDuraDe = owned => AB_DURA[['abLargo1', 'abLargo2', 'abLargo3'].filter(id => tiene(owned, id)).length];
export const abEsperaDe = owned => AB_ESPERA[['abRapido1', 'abRapido2', 'abRapido3'].filter(id => tiene(owned, id)).length];
/** Cuantas bombas de mas cuelga el SOPORTE MULTIPLE (0 a 2). */
export const soporteDe = owned => ['soporte1', 'soporte2'].filter(id => tiene(owned, id)).length;

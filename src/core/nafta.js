// LA NAFTA COMO ALCANCE — la cuenta (docs/sistemas/PLAN_NAFTA_ALCANCE.md, fase N0).
//
// QUE ES: el tanque medido en KM DE CRUCERO ALTO y el gasto cobrado por KM RECORRIDO, con tres
// factores que el jugador decide volando:
//
//     km gastados = km recorridos × fAltura(y) × fCarga(colgado) × fVelocidad(r)
//
//   fAltura     la zona de gasto en la que esta el avion: MAYOR abajo, MEDIO, MENOR arriba
//   fCarga      el arrastre de lo que cuelga de los pilones (soltar algo lo baja en el acto)
//   fVelocidad  el TURBO: (v / vSinTurbo)². Cuesta en proporcion a lo que acelera
//
// POR KM Y NO POR SEGUNDO, y es el corazon del plan: el alcance real del A-4 es una distancia, y
// asi el turbo paga solo — ir mas rapido recorre mas km por segundo Y cada km sale mas caro.
//
// ESTE ARCHIVO ES PURO: sin DOM, sin stores, sin cfg. Recibe numeros y devuelve numeros; el estado
// del tanque es un objeto chico que se pasa y se devuelve NUEVO (nunca se muta el que llega). Por
// eso lo importa `npm run unit` y el reporte de `npm run feel`, y por eso el dia que el vuelo lo
// use (N3) lo va a llamar con los mismos numeros que las pruebas.
import {
  TANQUE_INTERNO_KM, TANQUE_EXTRA_KM, TANQUE_LLENO_FRAC, ZONAS_GASTO, RAS_GASTO_F,
  ARRASTRE_LIMPIO, ARRASTRE_BOMBA, ARRASTRE_TANQUE, VEL_ARRASTRE_EXP, VEL_PESO_EXP,
  PESO_AVION_KG, PESO_TANQUE_VACIO_KG, PESO_NAFTA_KG_KM, PESO_BOMBA_KG, TQ_BUQUE, TQ_DANO_VACIO, TQ_AIRE, TQ_EXPLOSIVOS,
  LITROS_INTERNO, LITROS_TANQUE,
} from '../data/tuning.js';
import { tanquesDe, bombasDe, cargaDe, CARGA_BASE } from '../data/cargas.js';

// ---------- EL TANQUE ----------

/** Cuantos km de crucero alto entran con la carga `id`: el interno mas lo de cada tanque. */
export const capacidadKm = id => TANQUE_INTERNO_KM + tanquesDe(id) * TANQUE_EXTRA_KM;

/** El tanque lleno para la carga `id`. `tanques` es la lista de los EXTERNOS que cuelgan (km que le
 *  quedan a cada uno); `interno` el del fuselaje. Por separado porque cada tanque se suelta solo y
 *  pega segun lo que tenga adentro (PLAN §3.7). */
export function tanqueInicial(id) {
  // `pilones` dice de donde cuelga cada externo, en el mismo orden que `tanques`: el PAR de ala
  // primero, el del centro despues. Es lo que decide que se suelta junto (N5: el par de ala sale
  // de a dos, el del centro solo) y que capa deja de dibujarse.
  const c = cargaDe(id);
  // ('babor': el tanque solo bajo el ala izquierda del Super Etendard, data/cargas.js `exocet`)
  const pilones = [].concat(c.ala === 'tanque' ? ['ala', 'ala'] : [], c.babor === 'tanque' ? ['babor'] : [], c.centro === 'tanque' ? ['centro'] : []);
  return { tanques: pilones.map(() => TANQUE_EXTRA_KM), pilones, interno: TANQUE_INTERNO_KM };
}

/** La capacidad de un tanque YA ARMADO: el interno mas los externos que siguen colgados. Baja al
 *  soltar — un tanque que se fue no se vuelve a llenar. */
export const capacidadDe = t => TANQUE_INTERNO_KM + t.tanques.length * TANQUE_EXTRA_KM;

/** SUELTA los externos del pilon `pilon` ('ala' = el par, 'centro' = el solo) y devuelve
 *  `{ tanque, soltados }`: el tanque NUEVO y los km que tenia cada uno de los que cayeron (que se
 *  van con ellos: soltar un tanque lleno es tirar nafta, PLAN §3.7). Si no cuelga nada ahi,
 *  `soltados` sale vacio y el tanque queda igual. */
export function soltar(t, pilon) {
  const pil = t.pilones || [];
  const soltados = t.tanques.filter((k, i) => pil[i] === pilon);
  const tanques = t.tanques.filter((k, i) => pil[i] !== pilon);
  const pilones = pil.filter(p => p !== pilon);
  return { tanque: { ...t, tanques, pilones }, soltados };
}

/** Que se suelta con la proxima pulsada: el par de ala si sigue colgado, si no el del centro, si no
 *  nada (null). El ala primero porque es lo que mas arrastra y lo que primero se vacia parejo. */
export const proximoPilon = t => { const p = t.pilones || []; return p.includes('ala') ? 'ala' : p.includes('babor') ? 'babor' : p.includes('centro') ? 'centro' : null; };

/** Todo lo que queda, externos mas interno, en km de crucero. */
export const kmQuedan = t => t.tanques.reduce((s, k) => s + k, 0) + t.interno;

// LOS LITROS (29/11, el autor: "el reloj de nafta dice 2136km, prefiero litros"): solo para MOSTRAR. Cada tanque se
// convierte por la fraccion que le queda, con la capacidad en litros del avion `key` (data/tuning.js LITROS_*).
/** Los litros del tanque interno y de cada externo del avion `key`. */
export const litrosInterno = key => LITROS_INTERNO[key] || LITROS_INTERNO.def;
export const litrosTanque = key => LITROS_TANQUE[key] || LITROS_TANQUE.def;
/** Los km de un tanque EXTERNO pasados a litros (la nafta que se va al mar al soltarlo). */
export const kmALitrosTanque = (km, key) => km / TANQUE_EXTRA_KM * litrosTanque(key);
/** Todo lo que queda en el tanque `t`, en litros. Sin tanque armado, `fuel` (0-100) contra el interno. */
export function litrosQuedan(t, key, fuel = 100) {
  if (!t) return fuel / 100 * litrosInterno(key);
  return t.interno / TANQUE_INTERNO_KM * litrosInterno(key) + t.tanques.reduce((s, k) => s + kmALitrosTanque(k, key), 0);
}

/** Gasta `km` del tanque y devuelve el tanque NUEVO.
 *
 *  PRIMERO LOS EXTERNOS, como volaban: se quemaba lo de afuera y despues se soltaba el tanque
 *  vacio. Y los externos se vacian PAREJOS entre si — los dos de ala chupan juntos — porque si uno
 *  se secara antes el avion quedaria desbalanceado, y porque asi "lleno" y "vacio" se leen igual
 *  en los dos al momento de soltar. El interno toca recien cuando no queda nada afuera.
 *  Nunca baja de cero: lo que no alcanza, no se gasta (quedarse seco lo decide quien llama). */
export function gastar(t, km) {
  const tanques = t.tanques.slice();
  let resta = Math.max(0, km);
  // de a rondas: se reparte entre los que tienen, y el que se seca pasa su parte a los demas
  while (resta > 1e-9) {
    const vivos = tanques.map((k, i) => (k > 0 ? i : -1)).filter(i => i >= 0);
    if (!vivos.length) break;
    const parte = resta / vivos.length;
    for (const i of vivos) {
      const saca = Math.min(tanques[i], parte);
      tanques[i] -= saca; resta -= saca;
    }
  }
  return { ...t, tanques, interno: Math.max(0, t.interno - resta) };
}

/** Carga `km` en el tanque y devuelve el tanque NUEVO: la Chancha, o cualquier cosa que sume.
 *
 *  PRIMERO EL INTERNO, al reves de como se gasta: el interno es el que no se puede soltar, asi que
 *  es el que hay que asegurar. Despues los externos que SIGAN COLGADOS, parejos. Lo que no entra, se
 *  pierde — un tanque lleno no se estira. */
export function cargar(t, km) {
  let resta = Math.max(0, km);
  const interno = Math.min(TANQUE_INTERNO_KM, t.interno + resta);
  resta -= interno - t.interno;
  const tanques = t.tanques.slice();
  while (resta > 1e-9) {
    const huecos = tanques.map((k, i) => (k < TANQUE_EXTRA_KM ? i : -1)).filter(i => i >= 0);
    if (!huecos.length) break;
    const parte = resta / huecos.length;
    for (const i of huecos) {
      const mete = Math.min(TANQUE_EXTRA_KM - tanques[i], parte);
      tanques[i] += mete; resta -= mete;
    }
  }
  return { ...t, tanques, interno };
}

/** Si un tanque externo con `km` adentro cuenta como LLENO al soltarlo (pega grave y explota) o
 *  como VACIO (pega medio). */
export const tanqueLleno = km => km >= TANQUE_EXTRA_KM * TANQUE_LLENO_FRAC;

// ---------- LOS TRES FACTORES ----------

/** La zona de gasto a la altura de mundo `y`: { id: 'menor'|'medio'|'mayor', desde, f }. */
export const zonaGasto = y => ZONAS_GASTO.find(z => y >= z.desde);

/** El factor de la altura: escalonado, no una curva (el altimetro dice la zona con una palabra). */
export const fAltura = y => zonaGasto(y).f;

/** El arrastre de lo que cuelga. `colgado` = { bombas, tanques } que SIGUEN colgados: la carga
 *  elegida al despegar menos lo que ya se solto. */
export const fCarga = ({ bombas = 0, tanques = 0 } = {}) =>
  ARRASTRE_LIMPIO + bombas * ARRASTRE_BOMBA + tanques * ARRASTRE_TANQUE;

/** Lo que cuelga de la carga `id` recien despegado: los tanques LLENOS y la bomba de referencia.
 *  `nafta` (km en los externos) y `bombaKg` solo los mira el peso; el arrastre cuenta piezas. */
export const colgadoDe = id => ({ bombas: bombasDe(id), tanques: tanquesDe(id), nafta: tanquesDe(id) * TANQUE_EXTRA_KM, bombaKg: PESO_BOMBA_KG });

/** LO QUE PESA EL AVION con `colgado` puesto, en kg. Sin `nafta`, los tanques cuentan llenos; sin
 *  `bombaKg`, la bomba de referencia. */
export const masaDe = ({ bombas = 0, tanques = 0, nafta = tanques * TANQUE_EXTRA_KM, bombaKg = PESO_BOMBA_KG } = {}) =>
  PESO_AVION_KG + bombas * bombaKg + tanques * PESO_TANQUE_VACIO_KG + nafta * PESO_NAFTA_KG_KM;

/** CUANTO MAS RAPIDO VA con `colgado` puesto, relativo a la carga BASE (2 tanques llenos + bomba = 1):
 *  menos arrastre y menos peso (ver VEL_PESO_EXP en data/tuning.js). Lo usan el vuelo (con ruta) y el
 *  hangar. Soltar, quemar la nafta de los externos o tirar una bomba lo sube; la Chancha, al
 *  llenarlos, lo baja un poco — cargado se vuela mas pesado. */
export function velRelativa(colgado) {
  const base = colgadoDe(CARGA_BASE);
  return (fCarga(base) / fCarga(colgado)) ** VEL_ARRASTRE_EXP * (masaDe(base) / masaDe(colgado)) ** VEL_PESO_EXP;
}

/** El TURBO, por km. `r` = velocidad con turbo / velocidad sin turbo (1 sin turbo, 1.5 con el de
 *  siempre, mas con el `after` apilado). La resistencia crece con el cuadrado de la velocidad.
 *  Por debajo de 1 no abarata: frenar no es un turbo al reves, y la velocidad natural (la que sube
 *  sola con la racha) no se cobra — quien llama pasa `r` solo con lo que el turbo suma. */
export const fVelocidad = r => Math.max(1, r) ** 2;

/** LOS KM QUE CUESTA recorrer `km` a la altura `y`, con `colgado` puesto y el turbo a `r`. */
/** El factor de altura que se COBRA: el de la zona, o el del vuelo normal si venis sosteniendo el
 *  rasante (`ras`, ver RAS_GASTO_F). Nunca MAS caro: volando alto con el rasante puesto no se paga
 *  de mas por eso. */
export const fCobrado = (y, ras) => (ras ? Math.min(fAltura(y), RAS_GASTO_F) : fAltura(y));

export const gastoKm = (km, y, colgado, r = 1, ras = false) => km * fCobrado(y, ras) * fCarga(colgado) * fVelocidad(r);

/** EL TURBO EN LAS MISIONES SIN `ruta`, que siguen gastando % por SEGUNDO (PLAN §6.6: el turbo
 *  proporcional va en todas). Por segundo el turbo cuesta r³ y no r²: cada km sale r² mas caro y
 *  ademas se recorren r veces mas km por segundo. Devuelve el EXTRA por encima de `base` (el
 *  consumo sin turbo, ya con su multiplicador de fase), para sumarlo como se sumaba FUEL_BOOST. */
export const extraTurboPorSeg = (base, r) => base * (Math.max(1, r) ** 3 - 1);

// ---------- EL BINGO ----------

/** Cuanto hace falta para volver `kmACasa` volando en la zona de gasto menor, sin turbo, con lo que
 *  sigue colgado. Es la linea del HUD (PLAN §3.8): cuando `kmQuedan` la cruza, se decide. Es el
 *  piso optimista a proposito — si ni volando perfecto alcanza, el aviso tiene que llegar YA. */
export const bingoKm = (kmACasa, colgado) => gastoKm(kmACasa, Infinity, colgado);

// ---------- LOS TANQUES COMO ARMA (PLAN §3.7, N6) ----------

/** QUE LE HACE un tanque soltado (`tanque` = 'lleno' | 'vacio') a un enemigo de tipo `tipo` con
 *  `hp` de vida. Devuelve `{ mata, dano, explota }`: si lo liquida, cuanto le saca, y si la nafta
 *  encendida se lleva a los vecinos (solo lleno contra algo explosivo). */
export function golpeTanque(tanque, tipo, hp) {
  if (tanque === 'lleno') return { mata: true, dano: hp, explota: TQ_EXPLOSIVOS.includes(tipo) };
  if (TQ_AIRE.includes(tipo)) return { mata: true, dano: hp, explota: false };
  return { mata: hp <= TQ_DANO_VACIO, dano: TQ_DANO_VACIO, explota: false };
}

/** Cuanto vale el tanque contra el BUQUE, en fraccion del daño de una bomba (1 = una bomba). */
export const buqueTanque = tanque => TQ_BUQUE[tanque] || 0;

/** Si un tanque externo cuenta como lleno o vacio al caer (lo que decide todo lo de arriba). */
export const estadoTanque = km => (tanqueLleno(km) ? 'lleno' : 'vacio');

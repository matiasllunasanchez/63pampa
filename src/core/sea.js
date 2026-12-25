// EL MAR: la superficie, en un solo lugar.
//
// Todo lo de aca es PURO — entra un numero, sale un numero. Sin canvas, sin stores, sin `run.t`
// implicito: el tiempo entra por parametro. Es la misma disciplina de core/physics.js y por la
// misma razon, que aca ademas es la tesis del plan del agua:
//
//   LA OLA NO ES UN SPRITE PEGADO SOBRE EL MAR: ES EL MISMO CAMPO DE ALTURA.
//
// El render levanta sus puntos con este campo y la colision se resuelve contra ESTE MISMO bulto.
// Una sola fuente de verdad: lo que ves es lo que te mata. Si esto viviera en el render, la
// colision tendria que reimplementarlo, y el dia que uno de los dos cambiara el juego mentiria.
//
// ESCALA: unidades de mundo del PASILLO (las mismas de plane.y y de o.z).

import { OLA_WZ, SEA_WIND_AMP, RESACA_K, RESACA_V, RESACA_MAX, RESACA_P } from '../data/tuning.js';

/** LA SUPERFICIE BASE: cuatro senos superpuestos. Es el mar de siempre, movido tal cual desde
 *  render/world.js sin tocarle un coeficiente — el mar no tiene que cambiar de aspecto porque el
 *  codigo se haya mudado de archivo.
 *
 *  `t` es el reloj de la corrida (run.t). Entra por parametro y no por import a proposito: es lo
 *  que deja probar esta funcion sin levantar el juego. */
/** LA PARTE DE `seaH` QUE SOLO DEPENDE DE LA FILA (28/11, PLAN_OPTIMIZACION P4): los dos senos que corren solo en z.
 *  `seaHConFila(fila, …)` termina la cuenta con EL MISMO ORDEN de sumas que `seaH`, asi que da el mismo numero hasta
 *  el ultimo bit: el mar punteado la calcula una vez por fila en vez de una por punto. */
export function seaHFila(wz, t) {
  return 1.0
    + Math.sin(wz * 0.035 - t * 1.1) * 0.9
    + Math.sin(wz * 0.22 + t * 2.2) * 0.65;
}
export function seaHConFila(fila, wx, wz, t, clima) {
  const base = fila
    + Math.sin(wz * 0.09 - t * 1.5 + wx * 0.15) * 0.5
    + Math.sin(wx * 0.30 + wz * 0.05 + t * 1.9) * 0.35;
  if (!clima || clima === 'calm') return base;
  const amp = SEA_WIND_AMP * (clima === 'storm' ? 1.6 : 1);
  return base + Math.sin(wx * 0.115 + wz * 0.165 - t * 2.4) * amp;
}
/** LO MAS ALTO que puede dar `seaHConFila` en esa fila, en cualquier x (los tres senos que faltan, en su tope), y LO MAS ALTO de una ola a `dzRel` de su
 *  cresta (`olaBump` en su mejor x). Para saltear lo que no puede verse (render/world.js `siluetaAgua`): si se toca un seno de arriba, se toca aca. */
export const topeFila = (fila, clima) => fila + 0.5 + 0.35 + (!clima || clima === 'calm' ? 0 : SEA_WIND_AMP * (clima === 'storm' ? 1.6 : 1));
export const topeOla = (o, dzRel) => { const wz = o.wz || OLA_WZ; return Math.max(0, o.h) * Math.exp(-(dzRel * dzRel) / (2 * wz * wz)); };
export function seaH(wx, wz, t, clima) {
  const base = 1.0
    + Math.sin(wz * 0.035 - t * 1.1) * 0.9           // marejada larga que rueda hacia la camara
    + Math.sin(wz * 0.22 + t * 2.2) * 0.65
    + Math.sin(wz * 0.09 - t * 1.5 + wx * 0.15) * 0.5
    + Math.sin(wx * 0.30 + wz * 0.05 + t * 1.9) * 0.35;
  // EL VIENTO (F2). Un quinto seno, DIAGONAL: los otros cuatro corren casi todos en z (el mar
  // rueda hacia la camara) y este cruza en angulo, que es lo que hace que un mar con viento se
  // vea PEINADO en vez de solo mas agitado.
  //
  // `clima` es OPCIONAL y sin el no suma nada: el mar de m1 —y el de cualquier mision sin
  // viento— queda IDENTICO al de siempre, byte por byte. Esa es la condicion de cierre de la
  // fase, y por eso el termino se agrega y no se mezcla con los coeficientes de arriba.
  if (!clima || clima === 'calm') return base;
  const amp = SEA_WIND_AMP * (clima === 'storm' ? 1.6 : 1);
  return base + Math.sin(wx * 0.115 + wz * 0.165 - t * 2.4) * amp;
}

/** LA LOMA DE UNA OLA-OBSTACULO, evaluada en un punto.
 *
 *  Una gaussiana angosta en z (es una LINEA de agua que viene, no una montaña) y, segun el tipo,
 *  ancha o parcial en x:
 *    · `o.hw`   media anchura: la ola no cruza toda la pantalla (la rompiente)
 *    · `o.gapX` + `o.gapW`  una BRECHA: el hueco por el que se puede pasar sin saltar
 *
 *  `wxRel` es la x del punto relativa al centro de la ola; `dzRel`, la distancia en z entre el
 *  punto y la cresta. Devuelve METROS de sobre-elevacion — se SUMA al mar base. */
export function olaBump(o, wxRel, dzRel) {
  // el espesor es POR OLA (`o.wz`): las altas son tambien mas largas, que es como crece una ola de
  // verdad y lo que evita que una grande se lea como una pared flaca. Sin `o.wz`, el de siempre.
  const wz = o.wz || OLA_WZ;
  const gz = Math.exp(-(dzRel * dzRel) / (2 * wz * wz));
  let px2 = 1;                                        // ancho completo (marejada / rebelde)
  if (o.hw) px2 = Math.exp(-(wxRel * wxRel) / (2 * o.hw * o.hw));                       // parcial
  if (o.gapW) px2 *= 1 - Math.exp(-((wxRel - o.gapX) ** 2) / (2 * o.gapW * o.gapW));    // brecha
  return o.h * gz * px2;
}

/** DONDE ENTRA UN TIRO EN UNA OLA (24/12, el autor: "los disparos sobre las olas no hacen efecto de agua"): el tiro barrio este cuadro de `z0` a `z1` (z de
 *  obstaculo), con x e y en cada punto por `xEn(z)` / `yEn(z)`. Contra el MISMO bulto que se dibuja, en pasos de un metro, y desde BALA_OLA_MIN de alto (menos
 *  que eso es el mar de siempre). La GIGANTE se dibuja como una pared inclinada y no como la gaussiana: ahi va esa rampa. Devuelve la z, o -1. */
const BALA_OLA_MIN = 0.4;
export function entraEnOla(o, z0, z1, xEn, yEn, dv, t, clima) {
  const wz = o.wz || OLA_WZ, gig = o.kind === 'gigante', pie = o.z - wz * (gig ? 1.25 : 3);
  const desde = Math.max(z0, pie), hasta = Math.min(z1, gig ? o.z : o.z + wz * 3);
  for (let z = desde; z <= hasta; z = z < hasta ? Math.min(hasta, z + 1) : Infinity) {
    const x = xEn(z), b = gig ? o.h * (z - pie) / (o.z - pie) : olaBump(o, x - (o.x || 0), o.z - z);
    if (b > BALA_OLA_MIN && yEn(z) <= b + (gig ? 0 : seaH(x, dv + z, t, clima))) return z;
  }
  return -1;
}

/** LA SUPERFICIE COMPLETA: el mar base mas las olas vivas.
 *
 *  `olasVivas` lo arma el LLAMADOR una vez por frame y se lo pasa a todos los puntos. Nunca
 *  filtrar `obstacles` acá adentro: esto corre una vez por punto del oleaje y son miles por
 *  cuadro (regla §6.5 del spec — cero allocations por punto).
 *
 *  `dv` es la distancia recorrida: las olas viven en z de OBSTACULO (o.z, que baja hacia el
 *  avion) y los puntos del mar en z de MUNDO, asi que la cresta esta en `dv + o.z`. */
export function seaHTotal(wx, wz, t, olasVivas, dv, clima) {
  let h = seaH(wx, wz, t, clima);
  if (!olasVivas) return h;
  for (let i = 0; i < olasVivas.length; i++) {
    const o = olasVivas[i];
    h += olaBump(o, wx - (o.x || 0), dv + o.z - wz);
  }
  return h;
}

// LA DIRECCION DEL VIENTO ES FIJA, y no por vagancia: `cfg.wind` del juego es un BOOLEANO — hay
// viento o no hay— y no existe en ningun lado un rumbo del que sacarla. Inventarle un campo a la
// mision para que el mar se peine para otro lado seria data nueva que nadie mira. Se elige una
// diagonal y se documenta (SPEC_AGUA_OLAS §9).

/** EL CLIMA DEL MAR de una mision, resuelto en un solo lugar (SPEC_AGUA_OLAS §2).
 *
 *  Vale para la frecuencia de olas, el umbral de espuma y el termino de viento. Se resuelve UNA
 *  vez —al aplicar el cfg de la mision— y se guarda: derivarlo adentro del loop de puntos seria
 *  pagarlo miles de veces por cuadro para que de siempre lo mismo. */
export function climaDe(cfg) {
  if ((cfg.rain || 0) >= 1 || cfg.sky === 'storm') return 'storm';
  return cfg.wind ? 'breeze' : 'calm';
}

/** LA RESACA (PLAN_TIERRA_COSTA T4): cuanto de la playa tiene el agua encima, en [0, RESACA_MAX].
 *
 *  Va aca —con el mar y no con la tierra— porque es el AGUA subiendo, no la arena moviendose.
 *
 *  La fase depende de la posicion a lo largo de la orilla ademas del tiempo: si dependiera solo
 *  del tiempo, los tres kilometros de playa subirian y bajarian juntos y seria una pileta. Y sube
 *  de golpe pero se retira despacio (la potencia RESACA_P), que es lo que hace el agua de verdad
 *  y lo que separa una lengua de espuma de un seno pintado. */
export function resaca(wz, t) {
  const u = 0.5 + 0.5 * Math.sin(wz * RESACA_K - t * RESACA_V);
  return Math.pow(u, RESACA_P) * RESACA_MAX;
}

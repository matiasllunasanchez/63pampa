// LOS CAÑONES POR TIPO DE ARMA (17/12, PLAN_CANON_POR_AVION.md; construido el 18/12 con las respuestas del autor via DEMO:
// "numeros de juego por ahora, sin investigar"; "solo calor, sin contar municion"; "el 30 mm tambien pega mas contra
// aviones"; "las cartas, por ESCUADRILLA"). Por TIPO y no por avion: el Dagger, el Mirage y el SUE comparten el DEFA.
//   cal    mm (el daño contra el buque sigue saliendo de data/sistemas_buque.js CALIBRE_AVION)
//   cad    tiros/s de todas las bocas, con la METRALLA COMUN (PLATA y ORO la multiplican: data/tuning.js METRALLAS)
//   dano   golpes por bala contra aviones y obstaculos (la BALA PERFORANTE lo multiplica)
//   cinta  s de rafaga hasta recalentar, con la CINTA de fabrica (LARGA y ENTERA la multiplican: tuning.js CINTAS)
//   disp   dispersion: cuanto se abre cada bala alrededor de la mira (0 = los dos chorros convergen justo)
//   vel    velocidad de la bala · traba  multiplica la chance de trabarse el tiro suelto · municion  null = sin tope
// ⚠ TODOS LOS NUMEROS SON DE JUEGO: la cadencia y la dotacion reales solo estan verificadas para el Colt del A-4
// (docs/historia/ARMAMENTO_1982.md §2: 1.000 disparos/min por cañon, 100 tiros cada uno), y el juego no las usa: el
// colt20 es el cañon de siempre, la vara. El DEFA del Mirage 5P y del SUE, el DEFA 553 del MB-339 y del Pampa, y las
// cadencias de todos: ⚠ sin fuente. El HERCULES no esta aca: su cañon central (data/planes.js `canon`) es invento de juego.
export const CANONES = {
  colt20:  { cal: 20, cad: 9, dano: 1, cinta: 3.125, disp: 0, vel: 300, traba: 1, municion: null },
  defa30:  { cal: 30, cad: 7, dano: 1.6, cinta: 2.5, disp: 0, vel: 300, traba: 0.6, municion: null },
  defa553: { cal: 30, cad: 6, dano: 1.6, cinta: 2, disp: 0.15, vel: 300, traba: 0.6, municion: null },
  hs804:   { cal: 20, cad: 14, dano: 0.7, cinta: 4, disp: 0.3, vel: 300, traba: 1, municion: null },
};
/** Que arma lleva cada avion (por la CLAVE del que vuela). El que no esta (los que no tenian cañon y lo ganan con la carta
 *  CAÑON) lleva el colt20 generico, como hoy. VISUALES puede mudar esto a data/planes.js `armas` cuando haga el look. */
export const ARMA_DE = {
  sky: 'colt20', a4c: 'colt20', a4q: 'colt20',                // 2 × Colt Mk 12 (ARMAMENTO_1982 §2) ✅
  dagger: 'defa30', mirage: 'defa30', supere: 'defa30',       // 2 × DEFA 552 (Dagger ✅; Mirage 5P y SUE ⚠)
  mb339: 'defa553', pampa: 'defa553',                         // pods DEFA 553 ⚠ (el Pampa: decision de juego)
  pucara: 'hs804',                                            // 2 × HS.804 + 4 × FN 7,62 (CLIMA_FRIO_AVIONES §7)
};
export const canonDe = key => CANONES[ARMA_DE[key]] || CANONES.colt20;

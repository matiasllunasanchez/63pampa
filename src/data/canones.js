// LOS CAÑONES POR TIPO DE ARMA (17/12, PLAN_CANON_POR_AVION.md §4 — propuesta, esperando el OK del autor). Por TIPO y no
// por avion: el Dagger, el Mirage y el SUE comparten el DEFA. Que arma lleva cada avion lo declara data/planes.js `armas`
// (VISUALES); aca solo los numeros. Hoy lo usa solo EL REGALO DEL PERU (systems/peru.js).
//   cal  mm (daño contra el buque) · cad  tiros/s de todas las bocas · dano  golpes por bala · cinta  s de rafaga
//   disp  dispersion · vel  velocidad de la bala · traba  multiplica la chance de trabarse · municion  null = sin tope
// ⚠ Los numeros son DE JUEGO: la cadencia y la dotacion reales solo estan verificadas para el Colt del A-4
// (docs/historia/ARMAMENTO_1982.md §2: 1.000 disparos/min por cañon, 100 tiros cada uno). El DEFA del Mirage 5P: ⚠ sin fuente.
export const CANONES = {
  colt20: { cal: 20, cad: 9, dano: 1, cinta: 3.125, disp: 0, vel: 300, traba: 1, municion: null },
  defa30: { cal: 30, cad: 7, dano: 1.6, cinta: 2.5, disp: 0, vel: 300, traba: 0.6, municion: null },
};

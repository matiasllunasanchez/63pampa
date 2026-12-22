// CONTRARRELOJ (21/12, el autor: "agregar un modo contrarreloj, qe quiza lo qe podemos hacer es la mecanica de APUESTA,
// elegis la cantidad de aros qe qeres eliminar o atravesar versus el tiempo y qe sea una combinacion interesante acorde, si lo
// haces buenisimo ganas puntos sino perdes puntos actuales y asi"; los numeros, aprobados el 21/12: "Yes, like that").
// Corre sobre VIENTOS DEL ATLANTICO · DESTREZA con los aros mezclados (systems/contrarreloj.js, game.js).
//
// LOS NUMEROS salen de medir en Node el juego entero con el generador real de aros (systems/aros.js) y un piloto modelado
// (no una persona): la oferta tope es ~31 aros/min; un piloto "decente" junta ~25/min (en 60 s, de 11 a 33; en 120 s, de 39
// a 63; en 180 s, de 64 a 80 — p10 a p90). FACIL lo logra casi siempre ese piloto; EXTREMA pide volar casi perfecto.
//   TIEMPOS   segundos de cada apuesta
//   AROS      por tiempo, los aros que hay que cobrar en cada nivel (FACIL, MEDIA, DIFICIL, EXTREMA)
//   PAGA      lo que se GANA (neto) si se llega, en veces lo apostado; si no se llega, se pierde lo apostado
//   PARTE     que parte de los puntos de la cuenta (`rasante_puntos`) se apuesta;  TOPE  la apuesta mas grande
//   MINIMO    los puntos que hay que tener para poder apostar;  REDONDEO  la apuesta se redondea a esto
//   MEJORES   cuantas apuestas ganadas guarda la tabla local (la mejor ganancia primero)
export const CONTRARRELOJ = {
  TIEMPOS: [60, 120, 180],
  AROS: { 60: [15, 25, 30, 34], 120: [40, 50, 58, 64], 180: [65, 72, 80, 92] },
  NIVELES: ['facil', 'media', 'dificil', 'extrema'],
  PAGA: { facil: 0.5, media: 1, dificil: 3, extrema: 8 },
  PARTE: 0.1, TOPE: 50000, MINIMO: 10000, REDONDEO: 100,
  MEJORES: 5,
};

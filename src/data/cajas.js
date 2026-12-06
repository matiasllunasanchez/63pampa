// CAJAS DE LAS HOJAS DE SPRITES — GENERADO, NO EDITAR A MANO.
// Lo escribe `npx electron tools/bake_enemies_run.js` midiendo el alfa de cada hoja recien
// horneada (PLAN_HORNEADO B0, regla 3: "las cajas se miden solas"). La copia legible vive al
// lado de las hojas, en assets/world/enemies/cajas.json.
//
// `puntos` (solo donde hace falta) son ANCLAS: coordenadas del modelo proyectadas con la misma
// camara del horneado, en pixeles de la hoja. Las usa lo que se dibuja por CODIGO encima del
// sprite y tiene que caer en un lugar preciso — hoy, los cuatro discos de helice de la Chancha.
//
// `box` es el rectangulo de CONTENIDO adentro del frame, en la UNION de todas las poses: el
// frame tiene aire alrededor para que el helo pueda girar el rotor sin cortarse, y anclar por el
// borde del FRAME dejaria a los vehiculos flotando. `margen` es el aire mas chico que queda
// hasta el borde de la celda — la regla 5 del plan pide 2 px.
//
// Lo que NO esta aca es deliberado: `wu` (cuantas unidades de mundo mide el bicho) y `href`
// son PERILLAS DE ARTE, no medidas, y viven en src/render/enemies.js. El horno mide hechos; el
// tamaño en pantalla lo decide un humano.
export const CAJAS = {
  aa: { fw: 48, fh: 48, cols: 2, rows: 1, box: { x0: 6, y0: 4, x1: 39, y1: 35 }, margen: 4 },
  aatruck: { fw: 56, fh: 48, cols: 3, rows: 1, box: { x0: 13, y0: 8, x1: 49, y1: 34 }, margen: 6 },
  albatros: { fw: 64, fh: 64, cols: 11, rows: 3, box: { x0: 3, y0: 18, x1: 61, y1: 53 }, margen: 2 },
  ballena: { fw: 128, fh: 128, cols: 24, rows: 3, box: { x0: 18, y0: 9, x1: 121, y1: 122 }, margen: 5 },
  balloon: { fw: 48, fh: 48, cols: 3, rows: 1, box: { x0: 8, y0: 10, x1: 37, y1: 36 }, margen: 8 },
  balloon_cara: { fw: 96, fh: 96, cols: 3, rows: 4, box: { x0: 15, y0: 19, x1: 75, y1: 73 }, margen: 15 },
  base_costera: { fw: 240, fh: 72, cols: 1, rows: 1, box: { x0: 22, y0: 6, x1: 217, y1: 69 }, margen: 2 },
  bidon: { fw: 72, fh: 88, cols: 4, rows: 1, box: { x0: 10, y0: 10, x1: 61, y1: 85 }, margen: 2 },
  bldg: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 16, y0: 9, x1: 49, y1: 36 }, margen: 9 },
  bote: { fw: 40, fh: 24, cols: 2, rows: 1, box: { x0: 7, y0: 7, x1: 33, y1: 16 }, margen: 6 },
  buque_cv: { fw: 240, fh: 72, cols: 3, rows: 1, box: { x0: 25, y0: 5, x1: 215, y1: 69 }, margen: 2 },
  buque_log: { fw: 240, fh: 72, cols: 3, rows: 1, box: { x0: 25, y0: 8, x1: 215, y1: 69 }, margen: 2 },
  buque_t21: { fw: 240, fh: 72, cols: 3, rows: 1, box: { x0: 49, y0: 18, x1: 192, y1: 69 }, margen: 2 },
  buque_t42: { fw: 240, fh: 72, cols: 3, rows: 1, box: { x0: 25, y0: 10, x1: 215, y1: 69 }, margen: 2 },
  caballo: { fw: 72, fh: 56, cols: 10, rows: 4, box: { x0: 3, y0: 8, x1: 60, y1: 50 }, margen: 3 },
  casa_campo: { fw: 64, fh: 48, cols: 3, rows: 2, box: { x0: 10, y0: 3, x1: 58, y1: 38 }, margen: 3 },
  casco_hundido: { fw: 80, fh: 36, cols: 2, rows: 1, box: { x0: 2, y0: 2, x1: 68, y1: 29 }, margen: 2 },
  chancha: { fw: 320, fh: 224, cols: 9, rows: 1, box: { x0: 13, y0: 46, x1: 306, y1: 173 }, margen: 13, puntos: [[89.4, 143.67], [125.3, 143.67], [194.7, 143.67], [230.6, 143.67], [269.18, 135], [50.82, 135]] },
  corral: { fw: 48, fh: 32, cols: 3, rows: 1, box: { x0: 6, y0: 8, x1: 43, y1: 27 }, margen: 4 },
  costero: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 6, y0: 15, x1: 56, y1: 33 }, margen: 6 },
  delfin: { fw: 64, fh: 64, cols: 18, rows: 3, box: { x0: 8, y0: 9, x1: 59, y1: 53 }, margen: 4 },
  depot: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 10, y0: 16, x1: 55, y1: 34 }, margen: 8 },
  elefante: { fw: 64, fh: 64, cols: 8, rows: 3, box: { x0: 2, y0: 16, x1: 58, y1: 44 }, margen: 2 },
  eyectado: { fw: 48, fh: 76, cols: 7, rows: 3, box: { x0: 2, y0: 6, x1: 45, y1: 71 }, margen: 2, puntos: [[24, 50.16]] },
  faro: { fw: 24, fh: 72, cols: 1, rows: 1, box: { x0: 3, y0: 9, x1: 20, y1: 67 }, margen: 3 },
  fragata: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 5, y0: 20, x1: 57, y1: 32 }, margen: 5 },
  galpon_costa: { fw: 48, fh: 40, cols: 1, rows: 1, box: { x0: 6, y0: 7, x1: 44, y1: 30 }, margen: 3 },
  galpon_esquila: { fw: 96, fh: 48, cols: 1, rows: 1, box: { x0: 17, y0: 8, x1: 81, y1: 36 }, margen: 8 },
  harrier: { fw: 128, fh: 96, cols: 25, rows: 5, box: { x0: 32, y0: 18, x1: 95, y1: 69 }, margen: 18 },
  harrier_cola: { fw: 84, fh: 84, cols: 25, rows: 9, box: { x0: 18, y0: 19, x1: 65, y1: 69 }, margen: 14 },
  harrier_rear: { fw: 128, fh: 96, cols: 5, rows: 1, box: { x0: 28, y0: 25, x1: 99, y1: 73 }, margen: 22 },
  harrier_turn: { fw: 128, fh: 96, cols: 5, rows: 1, box: { x0: 18, y0: 27, x1: 115, y1: 65 }, margen: 12 },
  helo: { fw: 64, fh: 48, cols: 25, rows: 2, box: { x0: 2, y0: 12, x1: 53, y1: 32 }, margen: 2 },
  helo_gazelle: { fw: 128, fh: 96, cols: 25, rows: 2, box: { x0: 25, y0: 38, x1: 84, y1: 60 }, margen: 25 },
  helo_scout: { fw: 128, fh: 96, cols: 25, rows: 2, box: { x0: 28, y0: 39, x1: 84, y1: 60 }, margen: 28 },
  helo_seaking: { fw: 128, fh: 96, cols: 25, rows: 2, box: { x0: 9, y0: 27, x1: 107, y1: 64 }, margen: 9 },
  helo_sealynx: { fw: 128, fh: 96, cols: 25, rows: 2, box: { x0: 21, y0: 33, x1: 91, y1: 64 }, margen: 21 },
  helo_wessex: { fw: 128, fh: 96, cols: 25, rows: 2, box: { x0: 12, y0: 28, x1: 99, y1: 71 }, margen: 12 },
  hundido_cv: { fw: 240, fh: 72, cols: 2, rows: 1, box: { x0: 54, y0: 15, x1: 189, y1: 64 }, margen: 7 },
  hundido_log: { fw: 240, fh: 72, cols: 2, rows: 1, box: { x0: 52, y0: 14, x1: 189, y1: 64 }, margen: 7 },
  hundido_t21: { fw: 240, fh: 72, cols: 2, rows: 1, box: { x0: 70, y0: 15, x1: 173, y1: 64 }, margen: 7 },
  hundido_t42: { fw: 240, fh: 72, cols: 2, rows: 1, box: { x0: 53, y0: 15, x1: 189, y1: 64 }, margen: 7 },
  jet: { fw: 128, fh: 96, cols: 5, rows: 1, box: { x0: 32, y0: 25, x1: 95, y1: 66 }, margen: 25 },
  landrover: { fw: 40, fh: 28, cols: 3, rows: 1, box: { x0: 4, y0: 5, x1: 36, y1: 23 }, margen: 3 },
  lcu: { fw: 72, fh: 48, cols: 3, rows: 1, box: { x0: 9, y0: 13, x1: 52, y1: 33 }, margen: 9 },
  lobo: { fw: 64, fh: 64, cols: 8, rows: 3, box: { x0: 10, y0: 15, x1: 58, y1: 48 }, margen: 5 },
  manpad: { fw: 48, fh: 48, cols: 2, rows: 1, box: { x0: 6, y0: 13, x1: 41, y1: 37 }, margen: 6 },
  muelle: { fw: 64, fh: 32, cols: 1, rows: 1, box: { x0: 5, y0: 8, x1: 59, y1: 23 }, margen: 4 },
  orca: { fw: 128, fh: 128, cols: 24, rows: 3, box: { x0: 7, y0: 5, x1: 125, y1: 125 }, margen: 2 },
  oveja: { fw: 32, fh: 32, cols: 8, rows: 3, box: { x0: 5, y0: 9, x1: 25, y1: 25 }, margen: 5 },
  pesquero: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 10, y0: 17, x1: 52, y1: 33 }, margen: 10 },
  pinguino: { fw: 48, fh: 48, cols: 8, rows: 3, box: { x0: 13, y0: 9, x1: 34, y1: 37 }, margen: 9 },
  postes: { fw: 112, fh: 128, cols: 2, rows: 3, box: { x0: 9, y0: 14, x1: 98, y1: 117 }, margen: 9, puntos: [[56, 14.28], [59.12, 18.39], [53.05, 22.54], [58.77, 34.26], [56, 116.56]] },
  postes_tel: { fw: 48, fh: 80, cols: 2, rows: 2, box: { x0: 14, y0: 9, x1: 29, y1: 71 }, margen: 8, puntos: [[21.04, 9], [24, 71.91]] },
  proa_cv: { fw: 56, fh: 72, cols: 3, rows: 1, box: { x0: 4, y0: 2, x1: 52, y1: 68 }, margen: 2 },
  proa_log: { fw: 56, fh: 72, cols: 3, rows: 1, box: { x0: 14, y0: 7, x1: 41, y1: 68 }, margen: 3 },
  proa_t21: { fw: 56, fh: 72, cols: 3, rows: 1, box: { x0: 19, y0: 17, x1: 36, y1: 68 }, margen: 3 },
  proa_t42: { fw: 56, fh: 72, cols: 3, rows: 1, box: { x0: 16, y0: 9, x1: 39, y1: 68 }, margen: 3 },
  puesto_campo: { fw: 48, fh: 40, cols: 2, rows: 1, box: { x0: 9, y0: 5, x1: 38, y1: 31 }, margen: 5 },
  radar: { fw: 48, fh: 48, cols: 4, rows: 1, box: { x0: 11, y0: 9, x1: 44, y1: 36 }, margen: 3 },
  resto_aa: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 8, y0: 12, x1: 44, y1: 31 }, margen: 3 },
  resto_aatruck: { fw: 56, fh: 48, cols: 1, rows: 1, box: { x0: 5, y0: 7, x1: 48, y1: 33 }, margen: 5 },
  resto_balloon: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 4, y0: 15, x1: 38, y1: 20 }, margen: 4 },
  resto_bldg: { fw: 64, fh: 48, cols: 3, rows: 1, box: { x0: 10, y0: 7, x1: 49, y1: 34 }, margen: 7 },
  resto_depot: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 10, y0: 15, x1: 58, y1: 33 }, margen: 5 },
  resto_helo: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 5, y0: 8, x1: 54, y1: 35 }, margen: 5 },
  resto_jet: { fw: 64, fh: 48, cols: 1, rows: 1, box: { x0: 10, y0: 3, x1: 54, y1: 41 }, margen: 3 },
  resto_lcu: { fw: 72, fh: 48, cols: 2, rows: 1, box: { x0: 10, y0: 8, x1: 54, y1: 41 }, margen: 6 },
  resto_manpad: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 4, y0: 19, x1: 39, y1: 30 }, margen: 4 },
  resto_radar: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 6, y0: 13, x1: 42, y1: 31 }, margen: 5 },
  resto_tent: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 9, y0: 21, x1: 40, y1: 29 }, margen: 7 },
  roca_alta: { fw: 96, fh: 64, cols: 4, rows: 2, box: { x0: 22, y0: 14, x1: 70, y1: 58 }, margen: 5 },
  roca_baja: { fw: 96, fh: 64, cols: 4, rows: 2, box: { x0: 12, y0: 33, x1: 83, y1: 55 }, margen: 8 },
  roca_media: { fw: 96, fh: 64, cols: 4, rows: 2, box: { x0: 13, y0: 27, x1: 78, y1: 56 }, margen: 7 },
  tambores: { fw: 48, fh: 28, cols: 2, rows: 1, box: { x0: 4, y0: 8, x1: 43, y1: 21 }, margen: 4 },
  tanque_comb: { fw: 40, fh: 32, cols: 1, rows: 1, box: { x0: 10, y0: 5, x1: 34, y1: 27 }, margen: 4 },
  tent: { fw: 48, fh: 48, cols: 1, rows: 1, box: { x0: 4, y0: 16, x1: 43, y1: 32 }, margen: 4 },
  tonina: { fw: 64, fh: 64, cols: 18, rows: 3, box: { x0: 8, y0: 9, x1: 59, y1: 53 }, margen: 4 },
  tractor: { fw: 64, fh: 32, cols: 1, rows: 1, box: { x0: 9, y0: 8, x1: 55, y1: 28 }, margen: 3 },
  turba: { fw: 48, fh: 32, cols: 2, rows: 1, box: { x0: 2, y0: 6, x1: 44, y1: 25 }, margen: 2 },
};

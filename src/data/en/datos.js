// Ingles de datos (ver data/en/index.js). { 'castellano': 'English' }
// Los datos sueltos con texto visible: maniobras (data/moves.js), aviones (data/planes.js `name`), sistemas del buque (data/sistemas_buque.js), armamento (data/armamento.js), el teatro de las
// islas (data/islas_teatro.js) y las palabras de los iconos (data/desc_iconos.js). Los nombres propios (pilotos,
// apodos, apellidos, buques, lugares de las islas) NO se traducen y no estan aca.
export const EN_DATOS = {
  // ---- LAS PIRUETAS (data/moves.js MOVES[].name) — TONEL ya es BARREL ROLL en data/strings.js (ctrlTonel)
  'TONEL': 'BARREL ROLL',
  'DESCENSO': 'DESCENT',
  'DEBAJO DEL RADAR': 'UNDER THE RADAR',
  'TIRABUZÓN': 'CORKSCREW',
  'TONEL BARRIL': 'WIDE BARREL ROLL',
  'DERRAPE': 'SKID',
  'COBRA MORTAL INVERTIDA': 'INVERTED COBRA FLIP',
  'G SOSTENIDA': 'SUSTAINED G',
  // los niveles de las piruetas (data/perfiles.js NIVEL_NOMBRE)
  'BÁSICA': 'BASIC', 'QUIEBRE': 'BREAK', 'ACROBACIA': 'ACROBATIC', 'MAESTRA': 'MASTER', 'AL LÍMITE': 'TO THE LIMIT',
  'MORTAL': 'FLIP',
  'TIRABUZÓN AL CIELO': 'SKY CORKSCREW',
  'BARRENA': 'SPIN',
  // la condicion entre parentesis de los combos (COMBO: «↑↓↓ (alto)»), que se lee al lado del combo dibujado
  'alto': 'high',
  'bajo': 'low',
  'contra el radar': 'against the radar',

  // ---- LOS AVIONES (data/planes.js `name`, el corto de las listas)
  'HERCULES BOMBARDERO': 'HERCULES BOMBER',
  'CHINOOK EJERCITO': 'CHINOOK ARMY',
  'PUMA EJERCITO': 'PUMA ARMY',
  'PUMA PREFECTURA': 'PUMA COAST GUARD',

  // ---- LOS SISTEMAS DEL BUQUE (data/sistemas_buque.js `nombre`, el rotulo del corchete)
  'CUBIERTA': 'DECK',

  // ---- ARMAMENTO (data/armamento.js `clase`)
  'casco de práctica': 'practice hull',

  // ---- EL TEATRO DE LAS ISLAS (data/islas_teatro.js): las patrullas y la fecha. Los lugares son nombres propios
  'PAC ESTRECHO NORTE': 'CAP NORTH STRAIT',
  'PAC ESTRECHO SUR': 'CAP SOUTH STRAIT',
  'PAC GRAN MALVINA': 'CAP GRAN MALVINA',
  'PAC SOLEDAD NORTE': 'CAP NORTH SOLEDAD',
  'RAPIER (BAHÍA SAN CARLOS ESTE)': 'RAPIER (SAN CARLOS BAY EAST)',
  'RAPIER (BAHÍA SAN CARLOS OESTE)': 'RAPIER (SAN CARLOS BAY WEST)',
  '24 DE MAYO DE 1982': '24 MAY 1982',
  'BASE COSTERA': 'COASTAL BASE',
  'SONDA': 'PROBE',

  // (las palabras de los iconos de data/desc_iconos.js, los «Tipo 42» del armamento y varias piruetas viven en
  // data/en/cartas.js: esas claves pisan a las de aca, asi que no se repiten)
};

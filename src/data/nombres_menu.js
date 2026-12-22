// LOS NOMBRES COMO SE LEEN EN LOS MENUS (21/12, el autor via DEMO: "basta de usar mayuscula en todas las oraciones, cambia
// todo a Mayus - minus en al menos todo lo qe sea menu y opciones"). Los datos (maniobras, misiones, cartas, aviones, temas)
// siguen en mayusculas porque EN VUELO se muestran asi; aca va, escrito a mano, el mismo nombre para los menus.
// La clave es el nombre en mayusculas YA TRADUCIDO, asi que castellano e ingles van en la misma lista. El que falta se
// muestra como esta: no hay conversion automatica. Un nombre nuevo se agrega aca (lo cuida tools/unit.js).
const LISTA = [
  // ---- maniobras (data/moves.js, data/upgrades.js)
  'Tonel', 'Barrel roll', 'Split-S', 'Break turn', 'High yo-yo', 'Low yo-yo', 'Jink', 'S-turn', 'Terrain masking', 'Salto de ola', 'Wave hop',
  'Pop-up', 'Ascenso', 'Climb', 'Sobre el radar', 'Over the radar', 'Descenso', 'Descent', 'Debajo del radar', 'Under the radar',
  'Tirabuzón', 'Corkscrew', 'Tonel barril', 'Wide barrel roll', 'G sostenida', 'Sustained G', 'Cobra', 'Derrape', 'Skid',
  'Cobra mortal invertida', 'Inverted cobra flip', 'Mortal', 'Flip', 'Tirabuzón al cielo', 'Sky corkscrew', 'Barrena', 'Spin',
  'Islas · Media vuelta por arriba', 'Islas · Media vuelta por abajo', 'Islas · Vertical arriba', 'Islas · Picada vertical', 'Islas · Derrape',
  'La lanzo yo', 'Un compañero', 'Esquivando', 'Como cinemática',
  // ---- cartas (data/banco_suelto.js, data/upgrades.js)
  'Metralla de plata', 'Silver gun', 'Metralla de oro', 'Golden gun', 'Cinta larga', 'Long belt', 'Cinta entera', 'Full belt', 'Cañón', 'Cannon',
  'Bala perforante', 'Armour-piercing rounds', 'Snakeye (MK-82)', 'Espoletas', 'Fuzes', 'Multiple rack', 'Exocet AM39',
  'Chafitas', 'Chaff', 'Más chafitas', 'More chaff', 'Chafitas de repuesto', 'Spare chaff', 'Chafitas densas', 'Dense chaff',
  'Chapa reforzada', 'Reinforced plate', 'Relevo veterano', 'Veteran relief', 'Reparación', 'Repair', 'Avión amigo', 'Friendly plane',
  'Silicona en aerosol', 'Taller liviano', 'Light workshop', 'Desatascar', 'Unjam', 'Taller pesado', 'Heavy workshop',
  'Vuelta rápida', 'Quick turnaround', 'Munición', 'Ammo', 'Tanques de ala', 'Wing tanks', '+1 Chancha', '+1 tanker',
  'Concentración', 'Focus', 'Poscombustión larga', 'Long afterburner', 'Encendido rápido', 'Quick ignition', 'Rasante fino', 'Fine rasante',
  'Radar de guardia', 'Standby radar', 'Radar de Puerto Argentino', 'Puerto Argentino radar', 'El Neptune', 'The Neptune',
  'El Tracker que escuchaba', 'The Tracker that listened', 'Guerra electrónica', 'Electronic warfare', 'Barrido de Mirage', 'Mirage sweep',
  'Escuadrón Fénix', 'Fénix Squadron', 'Regalo del Perú', "Peru's gift", 'Ataque coordinado', 'Coordinated attack',
  'Conocer el terreno', 'Know the terrain', 'ITB - Instalación de Tiro Berreta', 'Segundo KC-130', 'Second KC-130', 'Kit de supervivencia', 'Survival kit',
  // ---- la campaña y el tutorial (data/campaigns.js, data/missions.js, data/tutorial.js)
  'El cuaderno de Mateo', "Mateo's notebook", 'Con sal en las alas', 'Salt on the wings', 'El bautismo de fuego', 'Baptism of fire',
  'El invento', 'The invention', 'El día que sangró el mar', 'The day the sea bled', 'El callejón de las bombas', 'Bomb Alley',
  'La bomba que no despertó', "The bomb that didn't wake", 'Pastelitos', 'El batir de las alas', 'The wing waggle', 'El pibe', 'The kid',
  'Los primos', 'The cousins', 'Lo que no se dice', 'What goes unsaid', 'Ángel de Corrientes', 'Angel from Corrientes', 'La cena', 'The supper',
  'El Tero', 'The Tero', 'Despegar y volar', 'Take off and fly', 'Pelear', 'Fight', 'La pasada y la vuelta', 'The pass and the way home',
  'Las islas', 'The islands',
  // ---- los buques
  'HMS Sheffield', 'HMS Coventry', 'HMS Ardent', 'HMS Antelope', 'RFA Sir Galahad', 'RFA Sir Tristram', 'Atlantic Conveyor', 'HMS Broadsword', 'HMS Glamorgan',
  // ---- el libro de vuelo (data/libro_vuelo.js)
  'Rescate al Belgrano', 'Belgrano rescue', 'Ataque HMS Sheffield', 'Attack on HMS Sheffield', 'Ataque HMS Glasgow', 'Attack on HMS Glasgow',
  'Ataque HMS Ardent', 'Attack on HMS Ardent', 'Ataque al Invencible', 'Attack on the Invincible', 'Ataque HMS Plymouth', 'Attack on HMS Plymouth',
  'La mancha de aceite', 'The oil slick', 'Dos Exocet contra la flota', 'Two Exocets against the fleet', 'Oro contra la Glasgow', 'Oro against the Glasgow',
  'Sin Hércules, a San Carlos', 'No tanker, to San Carlos', 'El último Exocet', 'The last Exocet', 'La fragata sola en el estrecho', 'The lone frigate in the strait',
  'Los Mirage contra los Sea Harrier', 'The Mirages against the Sea Harriers', 'Los Canberra del Primero de Mayo', 'The Canberras of the First of May',
  'El Aermacchi del estrecho', 'The Aermacchi over the sound', 'Los dos Pucará', 'The two Pucarás', 'Tres Dagger contra dos Harrier', 'Three Daggers against two Harriers',
  'Colgado del patín', 'Hanging from the skid', 'Desde tierra: Puerto Howard', 'From the ground: Port Howard',
  'Tres Dagger sobre Puerto San Carlos', 'Three Daggers over Port San Carlos', 'El Atlantic Conveyor', 'The Atlantic Conveyor',
  'Sobre Pradera del Ganso', 'Over Goose Green', 'Dos Pucará contra dos helicópteros', 'Two Pucarás against two helicopters',
  'El Escuadrón Fénix', 'The Fénix Squadron', 'El ITB y el Glamorgan', 'The ITB and the Glamorgan', 'Dos Hermanas', 'Two Sisters',
  'El último Canberra', 'The last Canberra', 'Los A-4C sobre San Carlos',
  'Escuadrilla Aeronaval de Exploración', 'Naval Reconnaissance Squadron', '2ª Escuadrilla Aeronaval de Caza y Ataque', '2nd Naval Fighter and Attack Squadron',
  'Escuadrilla Oro · V Brigada Aérea', 'Oro Flight · V Air Brigade', '3ª Escuadrilla Aeronaval de Caza y Ataque', '3rd Naval Fighter and Attack Squadron',
  '2ª Escuadrilla Aeronaval y Grupo 4 de Caza', '2nd Naval Squadron and Fighter Group 4',
  'Escuadrillas Perro y Gato · Grupo 6 de Caza', 'Perro and Gato Flights · Fighter Group 6',
  'Super Étendard · 2ª Escuadrilla Aeronaval', 'Super Étendard · 2nd Naval Squadron', 'Zonda · A-4C Skyhawk', 'Perro · Dagger', 'Gato · Dagger', 'Libra · Learjet',
  'El último Exocet + 1 tanque', 'The last Exocet + 1 tank', '3 bombas + 2 tanques', '3 bombs + 2 tanks',
  '2 bombas de 250 kg + 3 tanques', '2 × 250 kg bombs + 3 tanks', 'Sin armas · Navegación', 'Unarmed · Navigation',
  'Zonda 1', 'Perro', 'Gato', 'Libra',
  // ---- los nombres cortos de los aviones (data/planes.js; el largo de la ficha ya viene en minuscula)
  'A-4 Skyhawk', 'IAI Dagger', 'Hercules bomber', 'Mirage 5P Mara', 'Pampa 63', 'SP-2H Neptune', 'Learjet 35A', 'Citation', 'Merlin', 'Aerostar', 'Commander',
  'Chinook FAA', 'Chinook Army', 'Bell 212', 'Puma Army', 'Puma Prefectura', 'Puma Coast Guard', 'Skyvan',
  // ---- los temas (systems/audio.js: el titulo sale del nombre del archivo)
  'El peso del honor', 'Manto de neblinas', 'Zona radar', 'Nadie vuela solo', 'Pegado al mar', 'Dicen de mí', 'Alambre', 'Tangalfa', 'Virus rasante', 'Carnavalitox',
  'Chaffkarera', 'Chamoide', 'Fenretardo', 'Fiel de plata', 'Malambomb', 'Atardecer atlántico', 'Bombo y brisa', 'Glow del río', 'Guitarra al ras', 'Tango al ocaso',
  'Altura máxima', 'Pies de fuego', 'Pirueta litoral', 'Quiebre al ocaso', 'Violín rasante', 'Bandoras',
];
// los que en mayusculas se escriben distinto (sin tilde en el dato, o con una minuscula en el medio)
const APARTE = {
  'TIRABUZON': 'Tirabuzón', 'SOPORTE MULTIPLE': 'Soporte múltiple', 'THE A-4Cs OVER SAN CARLOS': 'The A-4Cs over San Carlos',
  'SUPER ETENDARD': 'Super Étendard', 'HERCULES BOMBARDERO': 'Hércules bombardero', 'IA-58 PUCARA': 'IA-58 Pucará', 'GUARANI II': 'Guaraní II',
  'CHINOOK EJERCITO': 'Chinook Ejército', 'PUMA EJERCITO': 'Puma Ejército',
  'BANDONEON': 'Bandoneón', 'DICEN DE MI': 'Dicen de mí', 'ATARDECER ATLANTICO': 'Atardecer atlántico',
  'BALAS EN BANDONEON1': 'Balas en bandoneón 1', 'BALAS EN BANDONEON2': 'Balas en bandoneón 2', 'BANDONEON DE ACERO1': 'Bandoneón de acero 1',
  'BANDONEON DE ACERO2': 'Bandoneón de acero 2', 'LAST AIRES1': 'Last Aires 1', 'LAST AIRES2': 'Last Aires 2', 'WARDONEON1': 'Wardoneon 1', 'WARDONEON2': 'Wardoneon 2',
};
export const NOMBRES_MENU = Object.assign(Object.fromEntries(LISTA.map(n => [n.toUpperCase(), n])), APARTE);
/** TITULOS, ITEMS Y PESTAÑAS DE LOS MENUS, EN MAYUSCULAS (22/12, el autor via DEMO: "estas palabras OPCIONES GENERAL VIDEO, etc en
 *  mayuscula, los textos de abajo son los que queria en minus"). Al DIBUJAR, sobre el texto con sus tildes y eñes: las mismas claves
 *  las usan los valores y las descripciones, que siguen en mayuscula y minuscula. */
export const enMayus = s => (typeof s === 'string' ? s.toUpperCase() : s);
/** El nombre para un menu: `s` ya traducido (tx). Las cartas numeradas (CONCENTRACIÓN II) y las pistas (TRACK 3) salen de
 *  su nombre base. Lo que no esta en la lista vuelve igual. */
export function nombreMenu(s) {
  if (typeof s !== 'string') return s;
  const k = s.normalize('NFC');   // (los titulos de los temas salen del disco, y macOS separa las tildes)
  if (NOMBRES_MENU[k]) return NOMBRES_MENU[k];
  const n = /^(.+) (I{2,3})$/.exec(k);
  if (n && NOMBRES_MENU[n[1]]) return NOMBRES_MENU[n[1]] + ' ' + n[2];
  return /^TRACK \d+$/.test(k) ? 'Track' + k.slice(5) : s;
}

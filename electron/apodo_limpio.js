// FILTRO DE APODOS DEL RANKING (revision de Steam, 8/12): el apodo que escribe cada jugador lo ven todos en
// las tablas, asi que uno ofensivo no se sube ni se muestra. Se filtra en los dos lados (steam.js al subir,
// steam_ranking.js al bajar): lo de otros jugadores tambien pasa por aca, aunque venga de una version vieja.
// Un apodo rechazado se reemplaza por nada — la tabla muestra entonces el nombre de Steam de esa cuenta.
//
// Se compara el apodo NORMALIZADO: minusculas, sin acentos, numeros-letra (0→o, 1→i, 3→e, 4→a, 5→s, 7→t,
// @→a, $→s), sin espacios ni signos y sin letras repetidas ("PUUUT0" → "puto"). Las palabras LARGAS se buscan
// dentro del apodo; las CORTAS solo si son el apodo entero, para no pegarle a nombres comunes que las contienen.

const DENTRO = [
  // ingles
  'fuck', 'shit', 'bitch', 'cunt', 'nigger', 'nigga', 'faggot', 'fagot', 'whore', 'slut', 'rapist',
  'pussy', 'dick', 'cock', 'penis', 'vagina', 'asshole', 'bastard', 'retard', 'hitler', 'nazi',
  'motherfuck', 'jizz', 'porn', 'tranny', 'chink', 'kike', 'wetback',
  // castellano
  'puto', 'puta', 'pelotud', 'boludo', 'boluda', 'forro', 'concha', 'conchud', 'verga', 'pija', 'chota',
  'culiad', 'culia', 'mierda', 'garch', 'cogid', 'coger', 'trolo', 'maric', 'marica', 'putit', 'sorete',
  'pendej', 'cabron', 'gilipoll', 'cojon', 'hijodeput', 'hdp', 'violad', 'negrodemierd', 'sudaca',
];
const ENTERO = ['kkk', 'rape', 'spic', 'ass', 'fag', 'gay', 'cum', 'tit', 'tits', 'sex', 'culo', 'ano', 'pito', 'orto', 'teta', 'tetas', 'nabo', 'mogolico', 'mongol'];

const LEET = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', '@': 'a', $: 's', '!': 'i' };
function normal(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[013457@$!]/g, c => LEET[c]).replace(/[^a-z]/g, '').replace(/(.)\1+/g, '$1');
}
const DENTRO_N = DENTRO.map(normal), ENTERO_N = ENTERO.map(normal);   // ('kkk' queda 'k': por eso va ENTERO)

// palabras comunes que contienen una de la lista: se sacan antes de buscar
const SANAS = ['computa', 'disputa', 'reputa', 'imputa', 'amputa', 'diputad', 'scunthorpe', 'cocker', 'dickens'];
/** true si el apodo no se puede mostrar */
function ofensivo(apodo) {
  let n = normal(apodo);
  for (const w of SANAS) n = n.split(normal(w)).join('');
  if (!n) return false;
  return ENTERO_N.includes(n) || DENTRO_N.some(w => n.includes(w));
}
/** el apodo tal cual, o '' si es ofensivo */
const limpio = apodo => (ofensivo(apodo) ? '' : String(apodo || ''));

module.exports = { ofensivo, limpio };

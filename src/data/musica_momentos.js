// LA MUSICA POR MOMENTOS (24/12/2026, A PRUEBA; el autor: "me encantaria coordinar la musica con el juego"). Datos puros.
//
// Una cancion propia de una salida (`musica` en data/libro_vuelo.js) que esta en esta tabla suena por capas (stems), y EL
// MOMENTO DE LA MISION (core/momentos.js) dice que parte y cuanto de cada capa. Los cambios caen en el proximo tiempo o
// compas (systems/momentos.js). Los archivos los arma tools/musica_momentos.py (ahi estan los pasos para sumar otra).
//
// CORRE EN SU ORDEN Y CANTADA (24/12, el autor: "no escucho el vocal del tema de ultima chance 3"): desde la pista la
// cancion va entera, y los momentos solo le cambian el peso; el salto es uno, al lanzar. Antes se repetia una parte calma
// sin voz: cantada, la misma estrofa habria vuelto unas cinco veces.
//
// Sacar una cancion de aca (o la tabla entera) la devuelve a su archivo de siempre, corrido.
export const MUSICA_MOMENTOS = {
  'invencible/ultima_chance_3.m4a': {
    base: '../assets/music/invencible/ultima_chance_3/', bpm: 116, compas: 4,
    nivel: 0.785,   // la suma de los stems da -13,0 LUFS y la mezcla del autor -15,1: con esto suena al mismo volumen que las otras dos
    capas: { ritmo: 'ritmo.ogg', cuerpo: 'cuerpo.ogg', voz: 'voz.ogg' },   // bateria y guitarra · bajo, teclados y coros · la voz
    // LAS PARTES, en compases de la cancion desde 0 (un compas = 2,07 s): `c0` donde empieza, `n` cuantos dura
    regiones: {
      corrida: { c0: 0, n: 103 },             // 0:00 a 3:33, de un tiron
      calma: { c0: 18, n: 4, loop: true },    // si el vuelo dura mas que la corrida: arriba, esta…
      tension: { c0: 75, n: 8, loop: true },  // …y en la zona de radar, esta (las dos sin voz)
      fuerte: { c0: 103, n: 20, loop: true }, // 3:33 a 4:14, el estribillo y el riff
      final: { c0: 123, n: 7 },               // el ultimo golpe y la cola del bajo
    },
    // CADA MOMENTO: la region (sin `region`: la que venia sonando), cuanto suena cada capa (0 a 1), donde entra ('tiempo' o
    // 'compas') y en cuantos segundos llega. `sigue`: que suena si la corrida se termina estando en ese momento
    momentos: {
      pista: { region: 'corrida', sigue: 'calma', entra: 'compas', s: 0.05, capas: { ritmo: 1, cuerpo: 1, voz: 1 } },
      alto: { region: 'corrida', sigue: 'calma', entra: 'compas', s: 2, capas: { ritmo: 0.65, cuerpo: 1, voz: 1 } },
      radar: { region: 'corrida', sigue: 'tension', entra: 'compas', s: 6, capas: { ritmo: 1, cuerpo: 1, voz: 1 } },
      config: { sigue: 'tension', entra: 'tiempo', s: 0.35, capas: { ritmo: 0, cuerpo: 0.3, voz: 0 } },
      lanza: { region: 'fuerte', entra: 'tiempo', s: 0.02, capas: { ritmo: 1, cuerpo: 1, voz: 1 } },
      impacto: { region: 'final', entra: 'tiempo', s: 0.02, capas: { ritmo: 1, cuerpo: 1, voz: 1 } },
    },
    sinVoz: ['calma', 'tension'],   // (repetidas: la misma frase cantada una y otra vez cansa)
    vozHablando: 0.6,   // la voz cantada, mientras habla la radio (era 0,3: la radio habla mucho y la voz desaparecia)
    muerteS: 1.4,       // el fundido al perder
  },
};
/** EL ROTULO del momento en pantalla, para afinar jugando. QUITAR (o false) al cerrar la prueba. */
export const MOMENTO_ROTULO = false;

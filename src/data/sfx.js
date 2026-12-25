// CATALOGO de efectos de sonido: que archivos usa cada accion y a que volumen PROPIO (`v`). Cuanto
// pesa al final lo decide su grupo (data/mezcla.js).
// Datos puros — el motor que los reproduce (sfxOne/sfxLoop) vive aparte.
// OJO: tools/build_web.py VACIA SFXB para el build web (los samples no entran en 16 MB) y
// revienta si no encuentra la constante. Si se renombra, hay que actualizar ese script.
// ---------- SFX con SAMPLES (assets/new_sounds/) ----------
// Capa de sonido REAL sobre el motor procedural: one-shots (sfxOne) y loops con fade
// (updateSfx, por contexto). En el BUILD WEB tools/build_web.py vacia SFXB → sfxSrc da
// null, todo esto se apaga solo y quedan los beeps/osciladores de siempre (fallback).
import { DURA } from './voces.js';
import { TIRO_SON_ON, TIRO_SON } from './tiro_son.js';
export const SFXB = '../assets/sfx/';
export const SFX_DEF = {
  // LA CAMARA LENTA (18/10, el autor: "hay una carpeta slow: slow 3 para la pirueta del freno, slow 1 o slow 2
  // (aleatorio) y el clock encima, mas chico, cuando activo el MOMENTUM")
  momSlow: { f: ['slow/slow_1.mp3', 'slow/slow_2.mp3'], v: 0.6 },        // al prender el MOMENTUM (uno al azar)
  momClock: { f: ['slow/clock.mp3'], v: 0.22, loop: true },             // …y el reloj, debajo, mientras dura
  frenoSlow: { f: ['slow/slow_3.mp3'], v: 0.55, loop: true },           // la COBRA (el freno), mientras dura
  // (18/10, el autor: "cada vez que el avion se acerca a la camara reproducir swoosh.mp3": el freno, la salida
  // del turbo… — game.js lo dispara cuando el avion DIBUJADO se viene hacia la camara rapido)
  swoosh: { f: ['slow/swoosh.mp3'], v: 0.7 },
  // LAS PIRUETAS (24/12, del autor; cual con cada una: data/piruetas_son.js). De Pixabay, segun DEMO: freno = "jet-pass-313229" (49053354), wosh1 =
  // "fast-whoosh-118248" (studiokolomna), wosh2 = "fast-swoosh-06-567195" (universfield), picada = "aircraft-landing-zurich-international-airport-28774"
  // (freesound_community). Los `v`, medidos para que los cuatro queden parejos y debajo de la musica
  pirFreno: { f: ['flying/piruetas/freno.mp3'], v: 1, fi: 0.08 },
  pirWosh1: { f: ['flying/piruetas/wosh1.mp3'], v: 2.4, fi: 0.03 },
  pirWosh2: { f: ['flying/piruetas/wosh2.mp3'], v: 0.9, fi: 0.03, fo: 0.1, fin: 0.72 },
  pirPicada: { f: ['flying/piruetas/picada.mp3'], v: 0.85, fi: 0.12, fo: 1.2, fin: 9.2 },
  // armas
  // LAS TRES METRALLAS (9/10, ver METRALLAS en data/tuning.js): un loop por cada una.
  gun: { f: ['ammo/machinegun_slow.mp3'], v: 1, loop: true, bucle: [0.33, 5.45], entra: 0.33 },   // (17/12, el autor: "apenas se oye al empezar": el archivo trae ~0,33 s casi mudo al principio y 0,07 al final — la rafaga entra y da vueltas por lo que suena)   // (18/10, el autor: metralletas mas bajas, 0.65 → 0.45; y despues, con el grupo de combate mas bajo: "las balas de base un poco mas altas" → 0.62, y "los cañones el doble" → 1)      // COMUN: la de siempre (+30%)
  // PLATA: minigun_ammo2, sacada del .mov que mando el autor (el audio ya era mp3: se copio sin
  // recodificar). Suena ~11 dB mas fuerte que la comun (media -5,4 contra -16,4 dB): por eso 0.2.
  // LOS COMPAÑEROS TIRANDO (6/12, el autor: "que disparen como dispara mi avion … de a rafagas"): la misma metralla, en su
  // propio loop y mas baja (van adelante, no en tu avion) — audio.js `fuegoCompas`
  gunCompa: { f: ['ammo/machinegun_slow.mp3'], v: 0.45, loop: true },
  gunPlata: { f: ['ammo/minigun_ammo2.mp3'], v: 0.28, loop: true },   // (18/10: era 0.2, despues 0.14; "los cañones el doble")
  // ORO: minigun00 trae el GIRO de los caños (0 a 1,0 s), el disparo (1,0 a 4,9 s) y la frenada (de
  // 4,9 al final). Arranca del principio en cada apretada y, mientras se tire, da vueltas por `bucle`
  // —el tramo que dispara—, asi el giro suena una sola vez y la frenada nunca. Al soltar se CORTA y
  // entra la descarga (systems/audio.js). ~13 dB mas fuerte que la comun.
  gunOro: { f: ['ammo/minigun00.mp3'], v: 0.2, loop: true, bucle: [1.0, 4.85], corta: true },
  // LA DESCARGA de la metralla (autor, 4/10): suena cada vez que deja de tirar (soltaste o se
  // recalento) y se corta al volver a apretar — ver systems/audio.js. (ammo/carga.mp3 queda en
  // disco: hubo una carga al apretar y el autor la saco.)
  descarga: { f: ['ammo/descarga2.mp3'], v: 0.55, fo: 0.8 },   // `fo`: se apaga en fundido, no de golpe
  // misiles: +30% de volumen y arranca 1s adentro del sample (offset) para que el impacto suene
  // antes, sin la entrada lenta del archivo.
  msl: { f: ['ammo/misil.mp3', 'ammo/misil2.wav'], v: 0.91, offset: 1 },
  // cañon en MOMENTUM (1a persona): rafaga lenta y pesada, una variante al azar por tiro.
  // Comparte los samples con exXsmall pero es una entrada propia para poder regular su
  // volumen sin tocar el de las explosiones chicas.
  momGun: { f: ['explosions/xsmall_explosion.wav', 'explosions/xsmall_explosion2.wav'], v: 0.55 },
  // cuerpos (atropellar soldados): uno al azar
  // EL FUEGO DEL BUQUE CUANDO ESTAS CERCA (21/11, el autor: "balas pasando cerca mientras estoy cerca del barco que me
  // ataca, y metal crack de manera aleatoria en la misma zona"). Niveles medidos (volumedetect): las balas -16 dB de
  // media → v 0.48 (×0.6 del grupo: ~-27, a la par de la musica — 21/11: "un poco mas fuertes"); los golpes de chapa, cada uno a su v (vienen muy dispares)
  balasCerca: { f: ['ammo/near_gunshot_attack/gunshot_near.mp3'], v: 0.37, loop: true },   // (7/12: era 0.48, -22,8 LUFS en loop, 5 dB arriba de la musica; ahora -25)
  chapa0: { f: ['ammo/near_gunshot_attack/metal_crack/tutmozis-metal-crack-606770.mp3'], v: 0.78 },
  chapa1: { f: ['ammo/near_gunshot_attack/metal_crack/u_ml52e3xzf7-metal-impact-247482.mp3'], v: 1 },
  chapa2: { f: ['ammo/near_gunshot_attack/metal_crack/u_y3wk5ympz8-metal-crunch-263638.mp3'], v: 1 },
  chapa3: { f: ['ammo/near_gunshot_attack/metal_crack/universfield-metal-hit-153323.mp3'], v: 1 },
  // …Y EL AGUA (21/11, "water splashs para la misma zona"): dos salpicones de bala, al azar; y la columna del cañonazo
  // del 4,5" (era un pitido). Medidos igual: el salpicon -28,7/-24,1 dB de media, la columna -9 (viene muy fuerte)
  agua0: { f: ['ammo/near_gunshot_attack/water_splashs/universfield-water-splash-02-352021.mp3'], v: 1 },
  agua1: { f: ['ammo/near_gunshot_attack/water_splashs/universfield-water-splash-199583.mp3'], v: 1.0 },
  // LA BALA PROPIA QUE DA EN EL AGUA (18/12, el autor via DEMO): cuatro golpes cortos (0,5 s) recortados de estos mismos
  // salpicones (highpass y -18 LUFS); systems/audio.js `balaAlAgua` los alterna y les pone tope (BALA_AGUA, data/tuning.js)
  balaAgua: { f: ['ammo/near_gunshot_attack/water_splashs/bala_agua_0.mp3', 'ammo/near_gunshot_attack/water_splashs/bala_agua_1.mp3', 'ammo/near_gunshot_attack/water_splashs/bala_agua_2.mp3', 'ammo/near_gunshot_attack/water_splashs/bala_agua_3.mp3'], v: 0.5, alt: true },
  aguaColumna: { f: ['ammo/near_gunshot_attack/water_splashs/freesound_community-water-explosion-1-87160.mp3'], v: 0.2 },
  // LO QUE CAE AL AGUA (23/12, el autor: "te agrege sonidos de splashes … todo lo que genere splashs"): cuatro golpes de agua que elige
  // systems/audio.js `chapuzon` por el tamaño de la salpicadura. `offset` saltea lo que tarda cada archivo en llegar a su golpe (0,31 / 0,06 /
  // 0,27 / 0,51 s), para que caiga con la columna dibujada; `fin`: el grande trae 8 s y desde los 4 es casi silencio
  splashGrande: { f: ['terrain/splashes/soumages-big-waterspalsh-374842.mp3'], v: 0.9, offset: 0.12, fin: 4, fo: 0.6 },
  splashSeco: { f: ['terrain/splashes/freesound_community-splash-by-blaukreuz-6261.mp3'], v: 0.75 },
  splashA: { f: ['ammo/near_gunshot_attack/water_splashs/universfield-water-splash-02-352021.mp3'], v: 1, offset: 0.12 },   // (los de agua0 y agua1, con su golpe adelantado)
  splashB: { f: ['ammo/near_gunshot_attack/water_splashs/universfield-water-splash-199583.mp3'], v: 0.9, offset: 0.33 },
  body: { f: ['body/body_hit0.wav', 'body/body_hit1.wav', 'body/body_hit2.wav', 'body/body_hit3.wav'], v: 0.75 },
  // explosiones por contexto
  // (7/12, el autor: "el volumen de la explosion del avion esta MUY ALTA con respecto al resto"): los archivos de la extra
  // pesada vienen CALIENTES — -8,6 LUFS contra -18/-21 de las medianas y pesadas—, y quien la pedia con volumen propio
  // (tu avion a 1.2, la bomba que pega, las islas a 1) se salteaba el 0.45 y sonaba a -11/-13, 14 dB arriba de una
  // explosion comun. `k` es el recorte del ARCHIVO y vale siempre, pida el volumen que pida: con 1 queda a -22,6, apenas
  // arriba de la mediana (-25,7) — sigue siendo lo mas fuerte que explota
  exXheavy: { f: ['explosions/xheavy_explosion0.wav', 'explosions/xheavy_explosion1.wav', 'explosions/xheavy_explosion3.wav', 'explosions/xheavy_explosion4.wav'], v: 1, k: 0.33 },
  exHeavy: { f: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => 'explosions/heavy_explosion' + i + '.wav'), v: 0.8 },
  exHeavyDist: { f: [0, 1, 2, 3].map(i => 'explosions/heavy_dist_explosion' + i + '.wav'), v: 0.7 },
  exMedium: { f: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => 'explosions/medium_explosion' + i + '.wav'), v: 0.7 },
  exSmall: { f: [0, 1, 2, 3].map(i => 'explosions/small_explosion' + i + '.wav'), v: 0.75 },
  // EL COPO NEGRO del fuego del buque (22/12, systems/copos.js): el mismo estallido chico y seco, bajito. `./` en la ruta: le da sus propias
  // voces — compartiendo las de exXsmall contaba para el tope de explosiones a la vez y callaba las de verdad
  copo: { f: ['explosions/./xsmall_explosion.wav', 'explosions/./xsmall_explosion2.wav'], v: 0.13, alt: true },
  exXsmall: { f: ['explosions/xsmall_explosion.wav', 'explosions/xsmall_explosion2.wav'], v: 0.6 },
  // EL AVION DEL CAIDO QUE EXPLOTA EN LA PLACA DEL ESCUADRON (6/12, el autor: "que explote el avion muerto en la barra de
  // arriba a la izquierda con el sonido que te acabo de dejar en sfx"). Medido: ~12 dB arriba de las medianas (media
  // -11,5 dB contra -23,5): por eso 0.22 y no 0.7
  deathPlane: { f: ['explosions/death_plane.mp3'], v: 0.22 },
  // motor / vuelo
  lv1: { f: ['flying/motor/lv1.wav'], v: 0.6 },                        // despegue + conteo
  engN: { f: ['flying/motor/normal.wav'], v: 0.32, loop: true },       // crucero (se intercala con engN2)
  engN2: { f: ['flying/motor/normal2.wav'], v: 0.32, loop: true },
  // EL ARRANQUE (7/12, el autor: "el sonido para que ejecutes apenas el jugador presiona el gas y hasta que el avion levanta
  // vuelo… despues intercalas con el otro"): suena desde el primer gas de la carrera hasta que levanta, y ahi se funde con
  // engN/engN2. -19,1 LUFS el archivo contra -15,8 de normal.wav: 0.45 lo deja a la par del crucero. `desde0`: cada carrera
  // lo arranca del principio
  arranque: { f: ['flying/motor/starting_up.mp3'], v: 0.45, loop: true, desde0: true },
  // EL MOTOR QUE SE APAGA (25/12, el autor: "audio de llevando el gas al 0 en avion, usar la parte que se apaga"): suena cuando la palanca llega a 0. Es la
  // turbina cayendo; se usa la caida fuerte, de 4,8 a 9,3 s (termina cortada en seco: por eso el fundido). -11,9 LUFS contra -15,8 de normal.wav: 0.24 lo
  // deja apenas arriba del crucero. De Pixabay, segun el nombre del archivo: "jet-engine-powering-down-101014" (freesound_community).
  // (Para los helicopteros, guardado y todavia sin usar: flying/helicoptero.mp3, 12 s, "helecopter-slowing-down-and-speeding-looped-341996", kalsstockmedia)
  motorApaga: { f: ['flying/motor/apagado.mp3'], v: 0.24, offset: 4.8, fin: 9.3, fi: 0.25, fo: 1.6 },
  turbo: { f: ['flying/motor/turbo.wav'], v: 0.45, loop: true },   // (18/10, el autor, dos veces: "mas bajo el turbo"; era 0.5, despues 0.3 y 0.2 — y con el grupo VUELO a 0.13 dejo de oirse: "el turbo no suena" (19/10) → 0.45)
  // LA POSCOMBUSTION (autor, 16/10), sumada al loop del turbo: al apretar, el ARRANQUE (5,6 s); si se
  // mantiene, el SOSTENIDO en loop, encimado 1 s con el final del arranque. Los maneja postcombustion()
  // en systems/audio.js (necesitan volumen propio y un loop recortado: el sostenido trae 0,86 s de
  // silencio adelante y 0,4 al final).
  abInicio: { f: ['flying/motor/afterburner_start.mp3'], v: 0.5 },   // (18/10: mas bajo, con el turbo; era 0.55 → 0.22; 19/10, con el grupo mas bajo, 0.5)
  abSostenido: { f: ['flying/motor/afterburner_2.mp3'], v: 0.4, desde: 0.86, hasta: 32.8 },
  waterNear: { f: ['flying/water_near_plane.mp3'], v: 0.44, loop: true },   // rasante, volumen bajo (21/11: 0.22 → 0.44, quedaba a -49 LUFS: no se oia el agua)
  waveFly: { f: ['flying/motor/wave_fly1.wav', 'flying/motor/wave_fly2.wav'], v: 0.27 },   // (18/10: la rafaga del esquive, mas baja; era 0.45)  // paso bajo sobre el agua
  // ROCE: pasar cerca de un obstaculo sin chocarlo. Tiene sonido PROPIO (antes compartia el del
  // paso sobre el agua): es la accion que mas puntos da por riesgo y necesita su propio premio
  // sonoro. Dos variantes para que una racha de roces no suene a repeticion.
  // `alt`: las dos variantes salen POR TURNO, no al azar (ver sfxOne en systems/audio.js)
  // `fi`/`fo`: fundido de entrada/salida en segundos. Los dos samples estan cortados en seco —
  // arrancan a amplitud casi plena (0.87 y 0.97 en los primeros 20 ms) y roza1 corta en 0.72 —
  // asi que sin rampa se oye un CLIC en cada punta. Ver playFaded en systems/audio.js.
  graze: { f: ['general/roza1.wav', 'general/roza2.wav'], v: 0.6, alt: true, fi: 0.06, fo: 0.14 },
  // ambiente de terreno (loop por contexto)
  ambRain: { f: ['terrain/rain.mp3'], v: 0.35, loop: true },           // tormenta en tierra
  ambStorm: { f: ['terrain/storm_sea_1.mp3'], v: 0.4, loop: true },    // tormenta en mar
  // LA OLA GIGANTE (13/11): el rugido cuando aparece en el horizonte. Provisorio: el mar de tormenta, fuerte —
  // el autor busca un sonido propio; cuando llegue, va aca (y nada mas cambia)
  olaGigante: { f: ['terrain/storm_sea_1.mp3'], v: 0.9 },
  // LOS TRUENOS DE LA OLA GIGANTE (14/11, los que dejo el autor en terrain/thunder): el rayo que cae detras de la
  // ola suena con uno de estos, elegido y afinado segun lo cerca que este (systems/audio.js `truenoOla`)
  //   doble  el estallido doble, seco y fuerte: la ola ya esta encima
  //   largo  el que crece y RUEDA (con un segundo retumbe a los 11 s): la ola a media distancia
  //   corto  el de lejos, breve
  truenoDoble: { f: ['terrain/thunder/trueno_doble.mp3'], v: 0.5 },   // (21/11: el bus enemigo se duplico; el trueno ya pegaba a -15)
  truenoLargo: { f: ['terrain/thunder/trueno_largo.mp3'], v: 0.5 },   // (21/11: el bus enemigo se duplico; el trueno ya pegaba a -15)
  truenoCorto: { f: ['terrain/thunder/trueno_corto.mp3'], v: 0.5 },   // (21/11: el bus enemigo se duplico; el trueno ya pegaba a -15)
  ambWarFar: { f: ['terrain/war_distant.mp3'], v: 0.32, loop: true },  // tierra, guerra lejana
  ambWarNear: { f: ['terrain/war_near_soldats.mp3'], v: 0.42, loop: true }, // soldados corriendo abajo
  ambWind: { f: ['terrain/terrain_wind.mp3'], v: 0.6, loop: true },   // (21/11: 0.3 → 0.6, quedaba a -49 LUFS)    // tierra vacia (tutorial/pruebas)
  // VOCES DE PILOTO (assets/sfx/audios/pilots). Cual suena y cuando lo deciden data/voces.js y core/voces.js (19/12); aca, el
  // volumen: va por el grupo `voz` (data/mezcla.js), el que mas pesa, y quien la dispara agacha la musica mientras habla.
  pilot: { f: Object.keys(DURA).map(k => `audios/pilots/${k}.wav`), v: 0.95 },
  // general
  alarm: { f: ['general/incoming_alarm.wav'], v: 0.45, loop: true },   // a la par del MOMENTUM
  // el arranque del fichin: suena al terminar la carga del BIOS, cuando aparece INSERTE FICHA
  // (antes de la moneda propia de audio.js, que es la tecla) — pedido del autor, 4/10
  insertCoin: { f: ['general/insert_coin.mp3'], v: 0.5 },
  // LA ESCUADRILLA CON FALLAS (23/11, el autor lo dejo en assets/sfx/general/engine/): suena con cada avion que se marca en
  // la placa (FALLA_ALERTA). Medido -15 dB de media; a la mitad de como sonaba
  motorTose: { f: ['general/engine/engine_fail.mp3'], v: 0.4 },   // (23/12: el que no despega — data/fallas_momento.js EN_TIERRA)
  planeFail: { f: ['general/engine/plane_fail.mp3'], v: 0.5 },   // (sonaba a 1: la mitad)
  // LAS PANTALLAS (autor, 16/10). `booting` es el arranque de la PC antes de que prenda el tubo: el
  // archivo dura dos minutos: fuerte bajo el BIOS, bajito desde INSERTE FICHA y se va con la portada.
  // No pasa por sfxOne: lo maneja arranquePc (systems/audio.js), que le mueve el volumen. Aca solo
  // queda la ruta.
  bootPc: { f: ['screens/booting.mp3'], v: 0.8 },
  // LA TARJETA DE MISION: un beep al azar por cada PALABRA del titulo que aparece (los tres vinieron
  // en .mov con el audio ya en mp3: se remuxaron sin recodificar; los originales en
  // assets/source/sfx/screens/title/). Los tres traen 0,12 s de silencio adelante: `offset` lo saltea
  // para que el beep caiga junto con la palabra.
  tituloBeep: { f: ['screens/title/beep1.mp3', 'screens/title/beep2.mp3', 'screens/title/beep3.mp3'], v: 0.55, offset: 0.12 },
  // ...y una tecla por cada LETRA del texto blanco de abajo. El sample es la tecla (0,18 s) y un
  // segundo de silencio: a 15 letras por segundo se pisan, por eso el pool de 3 del motor alcanza.
  tecla: { f: ['screens/short_key.mp3'], v: 0.32 },
  // LOS RADARES (autor, 16/10). El AZUL suena al prender el radar propio (la onda que sale del Super
  // Etendard); DETECTING suena mientras detecta —desde el segundo de prendido hasta que quedan marcadas las
  // flechitas, ver DETECTA_* en data/radar_propio.js— y se corta ahi (el archivo dura 22 s: se usa el
  // principio). Los dos traen silencio adelante y `offset` lo saltea.
  radarAzul: { f: ['radars/blue_radar.mp3'], v: 0.7, offset: 0.28, fo: 0.4 },
  radarDetecta: { f: ['radars/detecting.mp3'], v: 0.55, offset: 0.2 },
  // El VERDE es el del radar enemigo, en loop mientras estes en su alcance, mas fuerte cuanto mas cerca
  // estes de que te vean. No pasa por sfxOne: lo maneja zonaRadar (systems/audio.js), que le mueve el
  // volumen y lo da vuelta sin el silencio de las puntas.
  radarVerde: { f: ['radars/green_radar.mp3'], v: 0.6 },
  // ...y su ARRANQUE, una vez, cuando la linea verde empieza a barrer la pantalla (4,4 s; 0,18 de silencio)
  // DETECTANDO (autor, 16/10): mientras estas en la zona verde del radar y te estan pintando — o sea arriba
  // del techo, con la barra subiendo. Loop corto (tres bips). Lo maneja detectando() en systems/audio.js.
  radarDetectando: { f: ['radars/detecting_2.mp3'], v: 0.45 },
  // EL BUQUE LANZA (autor, 16/10): cada vez que la barra del radar llega al tope y sale la tanda de Sea
  // Dart, bajito, uno de los dos al azar. Traen ~0,15 s de silencio adelante.
  // EL CAÑON DEL HERCULES (autor, 16/10): cada tiro, una explosion chica (no el loop de la metralla)
  herCanon: { f: ['explosions/small_explosion1.wav'], v: 0.7 },
  // EL EXOCET QUE SALE (autor, 16/10): el motor del misil al lanzarlo, en las dos cinematicas (pega y errado)
  exocetSale: { f: ['ammo/exocet_sound.mp3'], v: 0.75, offset: 0.14, fo: 0.4 },
  // (23/11, el autor) la tecla del Exocet sin blanco ubicado o fuera de zona. NO empieza con 'ex': esas cuentan como explosiones
  errorExocet: { f: ['ammo/exocet_error.mp3'], v: 0.4 },
  // (3/12, el autor: la bomba ATASCADA suena en cada R3 mientras no se destrabe; el archivo viene ~10 dB abajo del error del Exocet)
  bombaAtascada: { f: ['ammo/bomb_stucked.mp3'], v: 0.9 },   // (23/11, el autor: "esta ALTISIMO… la mitad mas bajo": 0.8 → 0.4)
  lanzaMisil: { f: ['ammo/lauching_missil.mp3', 'ammo/lauching_missil_2.mp3'], v: 0.3, offset: 0.14 },
  radarVerdeInicio: { f: ['radars/green_radar_start.mp3'], v: 0.7, offset: 0.18 },
  // LOS INTERRUPTORES (23/12, el autor: "Puse 3 sonidos de switches, cada vez q cambio de arma secundaria debe sonar alguno de esos, usar en casi todos los
  // sonidos qe encienden cosas o luces"). Suenan por `interruptor()` (systems/audio.js), nunca dos veces seguidas el mismo. Uno por entrada: cada archivo trae
  // su silencio adelante (`offset`: el clic cae con la tecla) y su volumen (medido: el primero suena ~2,6 veces mas que los otros; `v` los empareja)
  switch1: { f: ['general/switches/soundreality-light-switch-156813.mp3'], v: 0.9, offset: 0.045 },
  switch2: { f: ['general/switches/dragon-studio-light-switch-on-382714.mp3'], v: 2.4, offset: 0.06 },
  switch3: { f: ['general/switches/dragon-studio-light-switch-382712.mp3'], v: 2.2, offset: 0.132 },
  ...(TIRO_SON_ON ? TIRO_SON : {}),   // como salio la bomba (24/12, a prueba): data/tiro_son.js
};

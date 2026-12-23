// LO QUE SE LEE DE CADA CARTA DEL BANCO — POR LA PATRIA y CICLO DE MUERTE. Datos puros.
//
// Las cartas del banco suelto (data/banco_suelto.js `CARTAS`, con las piruetas, CHAFITAS, METRALLA, CINTA
// y la BRP de data/upgrades.js) son verticales: la cara muestra el nombre, la linea corta (`desc`) y la
// voz (`quote`). Bajando (ABAJO sobre la carta) se lee esto. Lo dibuja render/menus.js `drawBanco`.
//
// El autor: "EXPLICAR Y QUE SE APRENDA con cada carta pero sin ser aburrido". Tres campos por carta:
//   que       QUE HACE EN EL JUEGO: la mecanica en criollo, con el precio y la tecla (~170 caracteres)
//   dato      UN numero o un hecho, en grande y en mayusculas (~38 caracteres)
//   historia  EN 1982 (en las piruetas, EN EL AIRE): lo real detras de la carta (~300 caracteres).
//             Si la carta es invento del juego, lo dice en una linea y cuenta la idea real que evoca.
//
// ⚠ LA REGLA: lo que no esta verificado no entra. Las fuentes son las del repo (docs/historia/
// ARMAMENTO_1982.md, AVIONES_CATALOGO.md, MEJORAS_PICHON.md, PREGUNTAS_HISTORICAS.md, docs/sistemas/
// FALLAS_1982.md y los comentarios de data/bombas.js, upgrades.js, banco_suelto.js). Lo dudoso se escribe
// en general, sin numeros ni nombres ni citas inventadas. Y la regla de atribucion de MEJORAS_PICHON.md:
// ningun personaje del juego invento nada de esto — los nombres reales van a la placa del cierre.
//
// Sin tildes (como el resto de los textos de datos); la Ñ si.

export const LEE = {
  // ---------------- ARMAS ----------------
  metralla2: {
    que: 'Duplica la cadencia del cañón: el doble de tiros por segundo con X o ESPACIO. Ojo que la cinta se gasta igual de rápido: recalienta antes si no soltás el gatillo.',
    dato: 'MIL TIROS POR MINUTO, EL COLT MK 12',
    historia: 'Los A-4 llevaban dos cañones Colt Mk 12 de 20 mm. Tiraban rápido pero eran caprichosos: se cargaban con un sistema neumático y se trababan. Hay un piloto que contó que se le callaron después de dos tiros. El cañón era el último recurso, no el arma del ataque.',
  },
  metralla3: {
    que: 'Tres veces y media la cadencia de fábrica, pero tarda un segundo en girar antes de escupir. Apretá antes de tener el blanco en la mira, no cuando ya lo tenés encima.',
    dato: 'NINGÚN AVIÓN ARGENTINO LA TENÍA',
    historia: 'Licencia del juego. El cañón de caños giratorios existe —el tipo Gatling, que usaban aviones estadounidenses—, pero en 1982 ningún avión argentino lo llevaba. Lo que sí es real es su maña: los caños tienen que tomar vuelta antes de tirar en serio.',
  },
  cinta2: {
    que: 'La ráfaga aguanta una vez y media más antes de recalentar. Mismo cañón, misma cadencia: solo podés mantener apretado más tiempo. Sirve con cualquier metralla.',
    dato: '100 TIROS POR CAÑÓN EN EL A-4',
    historia: 'Cien tiros por cañón, a mil por minuto: unos seis segundos de fuego en toda la salida. No era una barra de balas, eran tres o cuatro ráfagas cortas. El piloto que apretaba de más volvía sin nada para defenderse a la vuelta, que era la parte más peligrosa.',
  },
  cinta3: {
    que: 'El doble de ráfaga que la cinta de fábrica antes de que el cañón recaliente. Junto con la metralla de oro es la que te deja barrer una fila entera sin soltar.',
    dato: 'SEIS SEGUNDOS DE FUEGO, Y SE ACABÓ',
    historia: 'En el A-4 la cinta no se alargaba: lo que entraba en el avión era lo que había. Por eso la cuenta de los pilotos era en segundos, no en balas. Acá la cinta crece porque es un juego; allá se volvía con los cañones vacios o trabados, y nadie los destrababa en vuelo.',
  },
  canon: {
    que: 'A los aviones que no traen cañón (el Neptune, los del Fénix) les monta uno: aparece la metralla con X o ESPACIO, y recién ahí se ofrecen sus mejoras.',
    dato: 'LICENCIA DEL JUEGO',
    historia: 'Invento del juego: el Neptune y los jets civiles del Escuadrón Fénix no llevaban armas. Su guerra era otra: buscar, guiar, engañar. La carta existe para que puedas volarlos igual, pero sabé que en 1982 esos tripulantes iban desarmados adentro de la zona de combate.',
  },
  potencia2: {
    que: 'Cada bala rompe una vez y media. El precio: cada tiro calienta un poco más el cañón, así que la ráfaga se corta antes. Pega menos veces, pero más fuerte.',
    dato: 'MÁS GOLPE, MENOS RÁFAGA',
    historia: 'La munición perforante existe: un núcleo duro que entra antes de romperse. Qué tipo de munición cargaban los cañones argentinos en cada salida no lo tenemos verificado, así que la carta es del juego. La idea es real: no todas las balas son iguales.',
  },
  potencia3: {
    que: 'El doble de daño por tiro que la de fábrica. Recalienta todavía más: con la cinta corta, la ráfaga dura un suspiro. Combinala con CINTA LARGA o ENTERA.',
    dato: 'EL DOBLE POR TIRO',
    historia: 'Licencia del juego, como la anterior. Lo que evoca: el piloto de ataque no iba a pelear con el cañón. Iba a tirar una bomba y volver. Cada bala que gastaba era una bala menos para la vuelta, cuando aparecían los Sea Harrier.',
  },
  brp: {
    que: 'Cambia la MK-17 por la BRP-250 (Z / □): arma rápido y casi siempre explota. El precio: pesa la mitad, así que si pegás en la punta del buque rompe menos.',
    dato: 'DESDE EL 25 DE MAYO, EXPLOTARON',
    historia: 'Bomba española de 250 kg. A las argentinas les rehicieron las espoletas en pocas semanas, con armeros y la Fábrica Militar de Aviones de Córdoba. Desde el 25 de mayo, prácticamente todas las bombas de la Fuerza Aérea explotaron. Ese día se hundió el Coventry.',
  },
  snakeye: {
    que: 'La MK-82 frenada (Z / □): las aletas la frenan, arma enseguida y casi siempre detona. Es la más chica y se queda atrás: hay que soltarla bien encima del blanco.',
    dato: 'LA DEL A-4Q DE LA ARMADA',
    historia: 'La Snakeye trae aletas que se abren al soltarla: la bomba frena y el avión se aleja antes de que explote. Por eso se podía tirar bajo. La usaban los A-4Q de la Armada. El 21 de mayo, con ellas, hundieron a la fragata Ardent.',
  },
  espoletas1: {
    que: 'La bomba que lleves arma antes al caer y detona más seguido. Sirve con la MK-17, la BRP o la Snakeye: menos bombas que pegan y se quedan dormidas.',
    dato: 'TIRAR BAJO DESARMABA LA BOMBA',
    historia: 'La espoleta se arma cayendo: necesita tiempo de caída. Pero subir para darselo era morir, así que se tiraba muy bajo y muchas bombas pegaban sin explotar. Ya en mayo, armeros argentinos tocaban espoletas a mano y bajaban el tiempo de armado.',
  },
  espoletas2: {
    que: 'Arma casi al soltarla: la que pega, explota. Con la MK-17 cambia todo; con la BRP o la Snakeye, ya no se te duerme ninguna.',
    dato: 'DOCE SEGUNDOS DE RETARDO',
    historia: 'Las bombas españolas recibieron espoletas rehechas con un retardo de doce segundos después del golpe. Así se podía soltar bien bajo: la bomba se metía adentro del buque y reventaba cuando el avión ya estaba lejos.',
  },
  soporte1: {
    que: 'Una bomba más colgada (Z / □): dos pasadas antes de quedarte sin nada. El precio es el peso: el avión acelera menos con la carga puesta.',
    dato: 'SIN CHANCHA, UNA SOLA BOMBA',
    historia: 'El A-4 tenía tres puntos para colgar. Sin reabastecer iban dos tanques y una sola bomba. Con el Hercules en el camino se podían llevar tres de 250 kg. Los A-4Q de la Armada colgaban soportes múltiples para las Snakeye. Cada bomba era combustible que no se llevaba.',
  },
  soporte2: {
    que: 'Otra bomba más (Z / □): tres en el estante. El avión se pone pesado y lento para salir del pozo después de cada pasada.',
    dato: 'TRES DE 250 KG POR AVIÓN',
    historia: 'Con reabastecimiento, los A-4 llegaron a salir con tres bombas de 250 kg, como en el ataque del 8 de junio en Bahía Agradable. Más bombas era más peso, y más peso era menos alcance: todo dependía de que el Hercules estuviera donde tenía que estar.',
  },
  exocet: {
    que: 'Solo Super Etendard. Cuelga un Exocet (Z / □): adentro de las 30 millas lo lanzás, cargás las coordenadas en la prueba, y bien hecho siempre pega. Mal hecho, se va al mar.',
    dato: 'CINCO AM39 EN TODA LA GUERRA',
    historia: 'Llegaron cinco Super Etendard y cinco Exocet AM39 antes de que Francia cortara la entrega. Volaban al ras, subían un momento, prendían el radar, y lanzaban. El 4 de mayo uno pegó en el HMS Sheffield; el 25 de mayo hundieron al Atlantic Conveyor.',
  },

  // ---------------- DEFENSA ----------------
  chafitas1: {
    que: 'Una carga (H / círculo): una nube de aluminio que desvía los misiles de radar y una bengala para los de calor. Se suelta abriendo el freno: perdés velocidad.',
    dato: 'HECHAS CON UNA MÁQUINA DE FIDEOS',
    // (20/10, el autor: la carta de las primeras chafitas con la maquina de fideos, "detallando". Lo
    // verificado, de docs/historia/MEJORAS_PICHON.md §1; los nombres de las personas van en la placa del
    // cierre, no aca — la regla de atribucion de ese documento)
    historia: 'Los aviones de la Fuerza Aérea no tenían chaff ni bengalas. Para los Canberra, sacaron del depósito los rollos de aluminio que envolvían sus escapes. Primero los cortaron a tijera unos chicos de escuela, pero no alcanzaba. Un suboficial propuso una máquina de hacer tallarines: la prestó la fábrica de pastas Nápoli, y le dieron a la manivela las 24 horas, durante casi una semana. Las tiras salían de 7 centímetros, la medida que calcularon para el radar que guiaba los misiles británicos. La máquina está hoy en la Sala Histórica de la II Brigada Aérea.',
  },
  chafitas2: {
    que: 'Otro cartucho: dos cargas por avión (H / círculo). Cada carga es una nube y una bengala. Usalas cuando el misil ya salió, no antes.',
    dato: 'EN EL FRENO, CON PAPEL HIGIÉNICO',
    historia: 'En los Mirage y los Dagger, el chaff iba en cartuchos hechos a mano, envueltos en papel higiénico, cerrados con cinta y metidos dentro del freno aerodinámico. La trampa: los pilotos abrían el freno para aflojar y mantener la formación, y el chaff se iba antes de tiempo.',
  },
  chafitas3: {
    que: 'Tres cargas por avión (H / círculo). Con tres podés gastar una contra el Sea Dart al entrar y te quedan para la vuelta, donde esperan los Harrier.',
    dato: 'BENGALA: 500 GRADOS, 15 SEGUNDOS',
    historia: 'Las bengalas también eran caseras: pólvora que ardía a unos 500 grados durante quince segundos, colgada de un paracaidita. Más caliente que el escape del motor, así el Sidewinder se iba detrás de ella. En los Canberra salían de cartuchos de arranque de motor ya usados.',
  },
  chafitas4: {
    que: 'El máximo: cuatro cargas por avión (H / círculo). Más no entran. Sigue costando velocidad cada vez que abrís el freno para soltar una.',
    dato: 'UNA CADA 15 SEGUNDOS, EL 1 DE MAYO',
    historia: 'El 1 de mayo, un piloto argentino esquivó misiles Sidewinder soltando bengalas y chaff cada quince segundos, y es posible que eso le haya salvado la vida. Si sirvieron en general es difícil de medir; los que las fabricaron decían que se notaba.',
  },
  chafRecarga: {
    que: 'Una carga de chafitas se repone sola cada 25 segundos, hasta el tope que tenga tu avión. No suma cargas: rellena las que gastaste.',
    dato: '24 HORAS POR DÍA, CASI UNA SEMANA',
    historia: 'La máquina de tallarines no paraba: le dieron a la manivela las veinticuatro horas, durante casi una semana, para que hubiera chaff en las bases del sur. Hoy esa máquina está en la Sala Histórica de la II Brigada Aérea, en Paraná.',
  },
  chafPotencia: {
    que: 'La nube de chafitas dura una vez y media más y engaña a los misiles desde más lejos. Las mismas cargas, mejor aprovechadas.',
    dato: 'TIRAS DE 7 CM, A LA MEDIDA',
    historia: 'El chaff funciona si las tiras tienen la medida justa para la onda del radar que se quiere engañar. Para el radar que guiaba los misiles británicos calcularon siete centímetros. El ancho lo daba la máquina: era el de un tallarín.',
  },
  escudo1: {
    que: 'El escudo del avión se recarga el doble de rápido después de un golpe. No aguanta más: vuelve antes, así el segundo golpe te encuentra entero.',
    dato: 'LICENCIA DEL JUEGO',
    historia: 'No hay registro de que se blindaran los A-4 a mano: la chapa extra es del juego. Lo real es lo de alrededor: aviones que volvían con agujeros de esquirlas y mecánicos que los dejaban listos para salir otra vez.',
  },
  escudo2: {
    que: 'El escudo se recarga tres veces más rápido que el de fábrica. Entre golpe y golpe, casi siempre llegás cubierto.',
    dato: 'SE VOLVÍA CON AGUJEROS',
    historia: 'Invento del juego, como la primera. Lo que evoca: el A-4 tenía fama de aguantador. Lo que sí es real: aviones que volvían con impactos encima y que, si se podían arreglar, volvían a la fila.',
  },
  veterano: {
    que: 'Cuando cae el avión que vuela, el siguiente de la escuadrilla entra en la mitad de tiempo. No es una vida más: es menos tiempo sin nadie en el aire.',
    dato: 'SECCIONES DE TRES O CUATRO',
    historia: 'Se atacaba en secciones de pocos aviones, uno detrás de otro. Si caía el que iba adelante, el numeral siguiente seguía la corrida: no había tiempo de pensarlo. Volar de numeral, pegado al líder, era leer el terreno un segundo antes que él.',
  },
  reparacion: {
    que: 'La chapa del avión que vuela queda entera otra vez, y el escudo lleno. Solo se ofrece si estás golpeado.',
    dato: 'OCHO A-4Q A RÍO GRANDE',
    historia: 'La Armada llevó a la guerra sus ocho A-4Q. El 9 de mayo pasaron los ocho a la base de Río Grande.',
  },
  destrabar: {
    que: 'La bomba atascada en el soporte se destraba y se puede volver a soltar. Solo se ofrece cuando hay una bomba atascada.',
    dato: 'LA BOMBA QUE NO SALE',
    historia: 'Invento del juego: la bomba que no se desprende del soporte al soltarla y hay que destrabar.',
  },
  amigo: {
    que: 'Vuelve un avión a la escuadrilla, una vida más en la fila. Solo se ofrece si te falta alguno.',
    dato: 'LAS BASES, A MÁS DE 700 KM',
    historia: 'Los aviones salían de bases en el continente, a más de setecientos kilómetros del blanco. Había varias bases y varios escuadrones repartidos por la costa patagónica. Con el embargo no llegaban aviones nuevos: lo que había al empezar era lo que había.',
  },
  rescate: {
    que: 'Si un piloto se eyecta (Q+E / L1+R1, cayendo), al rato su avión vuelve a la escuadrilla. Sin la carta, eyectarse salva la vida pero no el lugar en la fila.',
    dato: 'EN EL AGUA HELADA, MINUTOS',
    historia: 'Eyectarse sobre el Atlántico Sur era otra pelea: en esa agua se aguanta minutos. Sobre tierra había más chances de que alguien te encontrara. Y los asientos eyectables de los A-4Q tenían los cartuchos vencidos y no siempre funcionaban.',
  },

  // ---------------- EL TALLER ----------------
  siliconado: {
    que: 'Convierte el parabrisas del avión en hidrofóbico.',
    dato: 'LA SAL DEL ATLÁNTICO SUR',
    historia: 'Volar rasante tiene sus problemas. El agua del mar se secaba en el vidrio y dejaba salitre, que poco a poco iba tapando la visión. En Río Gallegos, un bioquímico de la Fuerza Aérea reprodujo el problema en su laboratorio con vidrios y agua de mar, y dio con la solución: una silicona en aerosol de 3M, comprada en un negocio de la ciudad. Desde el 21 de mayo, los A-4B salieron con el parabrisas siliconado.',
  },
  tallerLiv: {
    que: 'Arregla las fallas leves y medias (carga lenta, se traba a veces, recalienta…) de hasta tres aviones de la escuadrilla.',
    dato: 'UNO DE CADA TRES SE VOLVÍA',
    historia: 'En los relatos de la guerra, cerca de uno de cada tres aviones que salían se volvía antes de llegar, casi siempre por problemas para cargar combustible en vuelo. No eran los misiles: era el desgaste. Los mecánicos trabajaban de noche para que a la mañana salieran.',
  },
  tallerPes: {
    que: 'Repara la falla grave de un avión (sonda rota, bombas que no se desprenden, cañones mudos, altímetro muerto). Una sola, la peor.',
    dato: 'BOMBAS QUE NO SE DESPRENDÍAN',
    historia: 'En varios ataques, aviones que llegaban hasta el buque no pudieron soltar: las bombas se trababan en el soporte. Hacer toda la ida, pasar adentro de la antiaérea y volver con la bomba colgada. Eso también era la guerra.',
  },
  vuelta: {
    que: 'Los aviones que mandaste a la base con [R] vuelven ya, reparados y llenos, sin esperar los 90 segundos.',
    dato: 'CARGAR, REVISAR Y SALIR',
    historia: 'El avión que volvía sano no descansaba: lo cargaban de combustible y bombas, lo revisaban y volvía a la fila para la salida siguiente. El tiempo en tierra era tan parte de la guerra como el vuelo.',
  },
  municion: {
    que: 'Bombas y chafitas al tope en toda la escuadrilla, la que vuela y la que espera en la fila.',
    dato: 'LLEGÓ EL CAMIÓN DE LA ARMERÍA',
    historia: 'Cada salida empezaba en tierra, con los armeros colgando bombas y revisando espoletas a mano. Muchos de los arreglos que hicieron funcionar a las bombas salieron de ellos, no de una fábrica.',
  },

  // ---------------- ALCANCE ----------------
  tanques: {
    que: 'Dos tanques externos: más combustible, más alcance. Pesan y frenan; los soltás con B. Si los tirás llenos, ese combustible se va al mar.',
    dato: 'DOS TANQUES Y UNA BOMBA',
    historia: 'Sin reabastecer, un A-4 salía con dos tanques en las alas y una sola bomba abajo. Más de setecientos kilómetros hasta el blanco, cinco a diez minutos sobre la zona, y combustible para una sola pasada. La vuelta era la parte más larga.',
  },
  chancha1: {
    que: 'Una llamada al Hercules cisterna (J) sin pagarla con puntos. Subís, te enganchás a la canasta y cargás. Solo aviones con sonda.',
    dato: 'DOS KC-130H EN TODA LA FUERZA',
    historia: 'Había solo dos Hercules cisterna. Los A-4 y los Super Etendard tenían sonda y podían cargar en vuelo; los Dagger, no. La cita se hacía lejos de la flota y alto, donde el radar británico no llegaba, para que los aviones llegaran al blanco y pudieran volver.',
  },
  kc130: {
    que: 'Con la carta, la Chancha (J) llega en la mitad de tiempo y carga más rápido una vez enganchado. Solo aviones con sonda.',
    dato: 'DOS CISTERNAS, Y SE RESERVARON LAS DOS',
    historia: 'Con dos cisternas en toda la guerra, cuántos aviones podían atacar lejos dependía de ellos. Para el ataque al Invencible del 30 de mayo se reservaron los dos. Sin los Hercules, buena parte de los ataques no habrían llegado.',
  },

  // ---------------- PODERES ----------------
  momentum1: {
    que: 'El tiempo partido (4) se carga en 17 segundos en vez de 20 y dura 3,6 en vez de 3. El mundo va a un tercio; vos apuntás a velocidad normal.',
    dato: 'LICENCIA DEL JUEGO',
    historia: 'Invento del juego: nadie frena el tiempo. Lo que evoca es lo que cuentan los pilotos de la corrida final: a ras del agua y a cientos de kilómetros por hora, todo dura un segundo, y en ese segundo se ve todo.',
  },
  momentum2: {
    que: 'El tiempo partido (4) se recarga en 14 segundos y dura 4,2. Más seguido, más largo.',
    dato: '420 NUDOS A 30 METROS',
    historia: 'Licencia del juego. La corrida final real era a unos 420 nudos —casi 780 km/h— a treinta metros del agua o menos. A esa velocidad, el buque pasaba de punto en el horizonte a estar encima en segundos.',
  },
  momentum3: {
    que: 'El máximo: el tiempo partido (4) se recarga en 11 segundos y dura 4,8.',
    dato: 'CINCO A DIEZ MINUTOS SOBRE EL BLANCO',
    historia: 'Licencia del juego. El tiempo real también era corto: horas de vuelo para tener cinco a diez minutos sobre la zona y una sola pasada. Todo se jugaba en esos minutos.',
  },
  rasante1: {
    que: 'La banda amarilla del RASANTE (5) es un 40% más ancha: más fácil de sostener al ras y de cobrar el bonus de volar bajo.',
    dato: 'HAY RELATOS DE PASADAS A 3 METROS',
    historia: 'Para no ser vistos por el radar de los buques, los pilotos argentinos volaban pegados al agua: quince a treinta metros, y hay relatos de pasadas a tres. La costra de sal en el parabrisas, después de horas al ras, dificultaba el aterrizaje.',
  },
  radar1: {
    que: 'Prender el radar propio (Y) no cuesta puntos y se recarga el doble de rápido. Sigue delatándote mientras está prendido. Solo Super Etendard.',
    dato: 'PRENDERLO ERA DELATARSE',
    historia: 'El 4 de mayo los Super Etendard volaron al ras con el radar Agave apagado. Cerca del blanco subieron, lo prendieron unos segundos para encontrar al buque, bajaron y lanzaron. Los buques escuchaban las emisiones: el radar prendido era una bengala.',
  },

  // ---------------- INTELIGENCIA Y TACTICA ----------------
  radarMalvinas: {
    que: 'Cada vez que una pareja de Harrier entra a buscarte, salta el aviso RADAR DE PUERTO ARGENTINO. No los saca: te da el segundo para prepararte.',
    dato: 'UN TPS-43 EN PUERTO ARGENTINO',
    historia: 'La Fuerza Aérea tenía un radar TPS-43 en Puerto Argentino. Desde ahí se seguían los movimientos británicos y se avisaba a los aviones que entraban o salían de las islas. Lo buscaron con misiles antirradar y siguió funcionando hasta el final.',
  },
  neptune: {
    que: 'El Neptune ya pasó por la posición del blanco: llega ubicado y el Exocet se lanza sin subir a prender el radar.',   // (13/12: PROPUESTA, espera el OK del autor)
    dato: 'UN AVIÓN VIEJO BUSCANDO LA FLOTA',
    historia: 'La Armada tenía dos SP-2H Neptune, patrulleros viejos y sin armas. Con el radar bajo la panza buscaban a la flota británica para guiar a los Super Etendard. Gastados y sin repuestos por el embargo, se retiraron a mediados de mayo.',
  },
  tracker: {
    que: 'Bajando al ras, la barra de alarma del radar enemigo se vacía el doble de rápido. Premia lo que el juego ya pide: volar abajo.',
    dato: '18 RADARES BRITÁNICOS IDENTIFICADOS',
    historia: 'Tripulaciones de la Armada adaptaron un Tracker para escuchar las emisiones británicas, volando bajísimo para que no los vieran. Identificaron dieciocho radares, anotaron sus frecuencias y con eso se armaron rutas de aproximación más seguras.',
  },
  guerraElec: {
    que: 'La barra de alarma del radar enemigo se carga más lento: tardan una vez y media más en encontrarte. Se suma con EL TRACKER.',
    dato: 'ESCUCHAR SIN SER ESCUCHADO',
    historia: 'El Ejército montó interceptación y radiolocalización desde Río Gallegos y Puerto Santa Cruz, con procedimientos manuales y operadores entrenados. Saber qué buscaba el enemigo, y dónde, era también una forma de esconderse.',
  },
  mirage: {
    que: 'Por los próximos 5 km no entra ninguna pareja nueva de Harrier. Las que ya están, siguen.',
    dato: 'ALTOS, PARA QUE LOS MIREN A ELLOS',
    historia: 'Después de los combates del 1 de mayo, los Mirage IIIEA casi no bajaron a pelear. Su trabajo pasó a ser otro: volar alto y hacerse ver, para atraer a los Sea Harrier mientras los aviones de ataque entraban por abajo.',
  },
  fenix: {
    que: 'La próxima vez que la barra de alarma se llene, la oleada se va detrás del Learjet y la barra baja. Se gasta una vez.',
    dato: 'JETS CIVILES EN LA ZONA DE GUERRA',
    historia: 'El Escuadrón Fénix sumó aviones civiles y pilotos voluntarios a los Learjet de la Fuerza Aérea. Guiaban a los aviones de ataque como navegantes y hacían de señuelo en las pantallas británicas. El 7 de junio, un Learjet de la Fuerza Aérea cayó derribado por un Sea Dart del HMS Exeter.',
  },
  peru: {
    que: 'Dos Mirage 5P peruanos se suman a tu escuadrilla por 30 segundos: llaman la atención de los misiles y de los Harrier. Después se van.',
    dato: 'LLEGARON CON LA ESCARAPELA PINTADA',
    historia: 'El Perú envió diez Mirage 5P. Llegaron a Tandil el 5 de junio, con la escarapela argentina ya pintada, y la guerra terminó antes de que entraran en combate.',
  },
  coordinado: {
    que: 'Los antiaéreos y las defensas del buque tiran más lento: su recarga corre a un 60%. Todo lo que te dispara desde abajo duda más.',
    dato: 'DOS A LA VEZ, NO SABEN A QUIÉN',
    historia: 'Entrar de a varios y por distintos rumbos dividía las defensas del buque. El 25 de mayo, el sistema Sea Wolf de la Broadsword no pudo resolver a dos A-4 que se cruzaban, y no disparó. Ese ataque terminó con el Coventry hundido.',
  },
  terreno: {
    que: 'Rozar la tierra perdona más: el margen de roce sobre el suelo dura casi el doble (1,8). Sobre el agua sigue igual.',
    dato: 'EL RADAR NO VE DETRÁS DE UNA LOMA',
    historia: 'El radar mira en línea recta. Sobre las islas, los pilotos usaban las lomas y los valles para esconderse: entraban por detrás del terreno y aparecían encima del estrecho sin aviso. Hacía falta conocer cada cerro de memoria.',
  },
  itb: {
    que: 'Un Exocet lanzado desde tierra destroza completamente tu próximo objetivo. Atravesalo y seguí hacia el siguiente.',   // (13/12, el autor via MARKETING, textual; el efecto se cambio a esto: game.js itbLanza)
    dato: 'UN EXOCET DE BARCO, EN UN TRAILER',
    historia: 'Un ingeniero de la Armada y un puñado de técnicos sacaron Exocet MM38 de un destructor, los montaron en un carretón y armaron el control con válvulas, porque no había tiempo de programar nada. El 12 de junio, desde tierra, le pegaron al HMS Glamorgan en la popa.',
  },

  // ---------------- PIRUETAS (EN EL AIRE) ----------------
  mask: {
    que: 'Abajo, abajo-abajo: clava el avión al ras, congela el roce y vacía la barra del radar enemigo. Mientras dura, podés disparar y usar turbo.',
    dato: 'ABAJO DEL HORIZONTE DEL RADAR',
    historia: 'Terrain masking: volar tan bajo que el terreno, o la curva del mar, queda entre vos y el radar. La onda viaja recta y no dobla. Es la base de todo el ataque a ras: el radar del buque te ve recién cuando ya estás cerca.',
  },
  splits: {
    que: 'Arriba, abajo, abajo con el avión alto: medio tonel y picada. Pierde altura y gana velocidad de golpe. Dejas el eje lateral y podés tirar.',
    dato: 'MEDIO TONEL Y MEDIO LOOP',
    historia: 'El Split-S: el avión rola hasta quedar invertido y tira hacia abajo, cerrando medio loop. Sale en sentido contrario, más bajo y más rápido. Es la forma clásica de irse para abajo YA, pero pide altura: hecha bajo, termina en el suelo.',
  },
  breakt: {
    que: 'Abajo, izquierda, izquierda (o derecha): tirón lateral violento, alas de canto. El avión se achica y esquiva de costado. Te deja el eje vertical.',
    dato: 'VIRAR HACIA EL QUE TE TIRA',
    historia: 'El break turn es el viraje de defensa a todo lo que da el avión, cuando te están por disparar. Se tira hacia el atacante para cambiarle el ángulo y arruinarle el tiro. Cuesta velocidad: se sale vivo, pero lento.',
  },
  loyo: {
    que: 'Abajo, arriba, abajo: pica y remonta, convierte altura en velocidad. Es la única pirueta que acelera, y el turbo sigue andando.',
    dato: 'ALTURA ES VELOCIDAD GUARDADA',
    historia: 'El low yo-yo es de combate aéreo: el avión baja la nariz adentro del viraje para ganar velocidad y cortar camino. La regla de los pilotos: la altura es energía guardada, y se gasta bajando.',
  },
  sturn: {
    que: 'Izquierda, derecha, izquierda: se abre a un lado y vuelve. Esquiva sin perder el carril, y te deja corregir la altura mientras dura.',
    dato: 'IR Y VOLVER AL MISMO RUMBO',
    historia: 'Las S son virajes alternados de un lado al otro, sin salirse del rumbo general. Se usan para acomodar la distancia con el de adelante, perder un poco de tiempo o no ser un blanco que va derecho y parejo.',
  },
  popup: {
    que: 'Abajo, arriba, arriba volando bajo: trepada brusca desde el ras. Sirve para pasar por encima de lo que viene y mirar. Arriba te ven.',
    dato: 'SUBIR, VER, Y VOLVER A BAJAR',
    historia: 'El pop-up es el ataque desde el ras: se llega bajo, se sube de golpe para ver el blanco y apuntar, y se vuelve a bajar. Así encontraron los Super Etendard a su blanco el 4 de mayo: subieron, miraron unos segundos con el radar, y bajaron.',
  },
  salto: {
    que: 'Arriba, abajo y al costado: un saltito por encima de la ola y de vuelta al ras, corrido un poco hacia el lado del último toque. No te frena, y si venías más alto te deja abajo.',
    dato: 'LICENCIA DEL JUEGO',
    historia: 'Volando a ras del mar con mal tiempo, las olas grandes eran un peligro real: el 9 de mayo dos A-4C se estrellaron contra las islas Sebaldes volando al ras. El salto, como pirueta con nombre, es del juego.',
  },
  hiyo: {
    que: 'Arriba, abajo, arriba: sube, cuelga y recae. Esquive vertical: lo que venía pasa por abajo. Te cuesta velocidad.',
    dato: 'SUBIR PARA NO PASARSE',
    historia: 'El high yo-yo: el avión sube fuera del viraje para no pasarse de largo de uno más lento, cambia velocidad por altura y después recae sobre él. Colgarse arriba y dejar que el otro pase.',
  },
  jink: {
    que: 'Arriba, izquierda, derecha: cuatro quiebres secos, rumbo imposible de adivinar. No controlás nada mientras dura, pero el avión se achica.',
    dato: 'NUNCA DERECHO DOS SEGUNDOS',
    historia: 'Jinking: cambios bruscos y desparejos de rumbo y altura para que el artillero no pueda calcular dónde vas a estar. Contra el cañón y la antiaérea, lo peor que podés hacer es volar derecho y parejo.',
  },
  spin: {
    que: 'Picar y rolar: rola sobre su eje mientras pica. No se controla nada; el avión se achica y se corre un poco hacia el lado del rolido.',
    dato: 'LICENCIA DEL JUEGO',
    historia: 'Como esta, la maniobra es del juego. Lo que evoca es real: rolar mientras se baja hace difícil seguirte, porque tus alas cambian de lado todo el tiempo. Ojo: no es la barrena, que es perder la sustentación y caer girando.',
  },
  climb: {
    que: 'Mirar arriba y arriba, arriba: trepa sola hasta el techo del radar y lo sostiene. La altura máxima sin que te pinten.',
    dato: 'JUSTO DEBAJO DE LO QUE TE VE',
    historia: 'El radar tiene un horizonte: abajo de cierta altura, a cierta distancia, no ve. Volar justo debajo de esa línea es ganar un poco de vista y de margen sin ser detectado. Pasarse un metro es aparecer en la pantalla del buque.',
  },
  climbmax: {
    que: 'El mismo combo, ya contra el radar: cruza el techo. Expuesto: la alarma se carga. Pero llegás a donde abajo no se pasa.',
    dato: 'IDA ALTA, ATAQUE BAJO',
    historia: 'Volar alto gasta mucho menos combustible que volar al ras. Por eso la ida se hacía alta, y se bajaba recién al acercarse a la flota. Todo el tiempo arriba era tiempo en las pantallas británicas.',
  },
  barrel: {
    que: 'Rolar: abajo, derecha, arriba, izquierda. La O grande: sube, pasa invertido y vuelve al punto exacto. No se controla, y el avión se achica.',
    dato: 'UN ROLIDO ALREDEDOR DE UN PUNTO',
    historia: 'El tonel barril combina un rolido con un loop: el avión dibuja un espiral y termina en la misma línea en la que entró. En combate sirve para frenar en el camino sin perder altura y dejar que el que te persigue se pase de largo.',
  },
};

export const leeDe = id => LEE[id] || null;

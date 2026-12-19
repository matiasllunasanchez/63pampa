// EL GUION, ESCENA POR ESCENA. Contenido puro: aca no hay logica (data/ no importa nada del
// juego, ver ARQUITECTURA). El que las interpreta es core/dialogue.js.
//
// ESTE ARCHIVO ES LA FUENTE DE VERDAD DEL MODO HISTORIA, y esa es toda la idea. Antes, definir una
// escena pedia tocar tres archivos: el texto en data/strings.js, la placa de fondo en
// data/placas.js y la cara de cada hablante en core/dialogue.js. Cambiar una escena era acordarse
// de los tres, y los tres se desincronizaban en silencio — un id de cara que no existe no da
// error, cae al placeholder, y la pantalla se ve igual que si el asset simplemente faltara.
//
// Ahora cada escena trae lo suyo junto: su registro, su placa, su titulo y sus lineas, y cada
// linea su hablante, su cara y su hold. Se edita ACA.
//
// Reglas de datos que NO se negocian (SISTEMA_DIALOGO):
//   - el `id` de linea es inmutable aunque el texto cambie, y no se reutiliza jamas;
//   - se numera de 10 en 10 para poder intercalar sin renumerar;
//   - `en` vacio cae a `es` — el guion todavia es solo castellano;
//   - `hold` son los segundos de SILENCIO despues de la linea. Es actuacion, no delay tecnico:
//     el 4.0 de "El Vasco tenia quince años" ES la escena. El guion migrado viene en 0 porque no
//     se inventan: se ponen escena por escena, y esa es la mejora que habilita este archivo.
//
// TIPOS: 'VN' caja de dialogo con busto · 'TARJETA' la placa de nivel · 'TIERRA' el cuaderno de
// Mateo (birome) · 'CARTA' el block del padre · 'VUELO' la CHARLA EN VUELO
// (SPEC_CHARLAS_VUELO): las mismas lineas, los mismos holds y las mismas caras, pero SIN PLACA —
// el fondo es el juego, que sigue corriendo debajo. Una escena 'VUELO' no se dispara desde una
// secuencia de campaña sino desde un tramo (`charla:` en data/missions.js), y no la avanza el
// jugador: corre en auto. Por eso vale una regla propia — TIENE QUE ENTRAR EN `CHV_MAX_S`
// segundos, y la cuenta es `max(1.6, caracteres/12) + hold` por linea. La escena que no entra no
// se recorta: se parte en dos, y se cuelga de dos tramos seguidos.
//
// 'LECCION' es UNA linea que la mision dice en un punto del camino (campo `lecciones`), con pausa y
// foco sobre el instrumento si la lista lo pide. Nunca nombra una tecla: las pone el juego.
//
// 'AVISO' es un BANCO, no una escena: sus lineas no se leen en orden. Cada vez que pasa lo que el
// aviso escucha (un golpe contra el agua, la chapa en el piso…) se dice UNA al azar, sin repetir la
// anterior, por la caja de radio — no frena nada. Una mision los engancha con su campo `avisos` en
// data/missions.js.

export const SCENES = {
  M05_ESCUCHA: {
    id: 'M05_ESCUCHA', tipo: 'VN', titulo: 'LA ESCUCHA', placa: 'radio',
    lineas: [
      { id: 'M05_ESCUCHA_010', personaje: null, cara: null, hold: 1.5,
        es: 'Esa noche, en la sala de radio, el Pichón estaba con los auriculares puestos, escribiendo en la libreta. Sabe inglés técnico de leer manuales de aviación robados, lo aprendió sólo para entender los planos.', en: 'That night, in the radio room, Pichón sat with his headphones on, writing in his notebook. He knows technical English from reading stolen aviation manuals; he learned it just to understand the schematics.' },
      { id: 'M05_ESCUCHA_020', personaje: 'PICHÓN', cara: 'pichon_radio_sorpresa', hold: 1.0,
        accion: 'Se intercepta una conversación en inglés. Pichón escucha atentamente.',
        es: 'Capitán… están hablando de nosotros.', en: 'Captain… they\'re talking about us.' },
      { id: 'M05_ESCUCHA_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0.6,
        es: '¿Qué dicen?', en: 'What are they saying?' },
      { id: 'M05_ESCUCHA_040', personaje: 'PICHÓN', cara: 'pichon_radio_neutro', hold: 1.5,
        es: 'Dicen... "si estás en guerra... con Argentina... y escuchás el ruido de... de las turbinas de un avión..."', en: 'They say... "if you\'re at war... with Argentina... and you hear the sound of... of a plane\'s engines..."' },
      { id: 'M05_ESCUCHA_050', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.5,
        es: '¿Y?', en: 'And?' },
      // LA UNICA VEZ EN TODO EL JUEGO en que estos tipos se enteran de que no estan perdiendo.
      // Dura una frase. El hold largo es para que el jugador la escuche igual que ellos.
      { id: 'M05_ESCUCHA_060', personaje: 'PICHÓN', cara: 'pichon_radio_preocupado', hold: 4.0,
        es: ' ..."no mires al cielo. Porque la muerte viene a ras del suelo."', en: ' ..."don\'t look at the sky. Because death comes in skimming the ground."' },
      { id: 'M05_ESCUCHA_070', personaje: 'EL TURCO', cara: 'turco_orgullo', hold: 1.5,
        accion: 'Bajito, desde la puerta, sin entrar.',
        es: 'Escribila, changuito. Esa escribila.', en: 'Write that one down, kiddo. That one, write it down.' },
      { id: 'M05_ESCUCHA_080', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 1.2,
        es: 'Al ras del suelo... ¿Escuchaste, Tero? Nos tienen miedo.', en: 'Skimming the ground... You hear that, Tero? They\'re scared of us.' },
      // y a Esteban el orgullo se le va en una silaba: del otro lado del mar les tienen miedo,
      // y del lado de aca hay un chico de dieciocho que escucha lo mismo y no sabe quien pasa
      { id: 'M05_ESCUCHA_090', personaje: 'ESTEBAN', cara: 'tero_preocupado', hold: 3.5,
        es: 'Sí...', en: 'Yeah...' },
      // EL ORGULLO DURA UNA FRASE Y SE TERMINA. Sin este cierre la escena se lee como arenga: es la
      // unica vez en todo el juego que se enteran de que no estan perdiendo, y dura eso.
      { id: 'M05_ESCUCHA_100', personaje: null, cara: null, hold: 3.0,
        es: 'Y ahí se corta. Nadie festeja. El orgullo dura lo que dura una frase.', en: 'And it stops there. Nobody celebrates. The pride lasts as long as a sentence.' },
    ],
  },
  M02_MATE: {
    id: 'M02_MATE', tipo: 'VN', titulo: 'LA RONDA', placa: 'linea_amanecer',
    lineas: [
      { id: 'M02_MATE_010', personaje: null, cara: null, hold: 1.2,
        es: 'Antes de subir, el Turco ceba el mate y arranca la ronda con el Gitano.', en: 'Before boarding, Turco pours the mate and starts the round with Gitano.' },
      // EL GUIÑO GAMER, canal 1 (GUION_3 §9c): la reverencia entera, ridicula, para nadie. En
      // pantalla no se nombra ningun juego ni ninguna marca — es un piloto de veintipico
      // haciendo una payasada antes de volar. El que lo reconoce lo reconoce.
      { id: 'M02_MATE_020', personaje: 'GITANO', cara: 'gitano_thankyou', hold: 1.5,
        accion: 'Toma el mate, lo deja y hace un saludo “como de soldado”.',
        es: 'THANK YOU.', en: 'THANK YOU.' },
      { id: 'M02_MATE_030', personaje: 'PICHÓN', cara: 'pichon_duda', hold: 0.6,
        es: '¿Y por qué en inglés?', en: 'And why in English?' },
      { id: 'M02_MATE_040', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.8,
        es: 'Porque si digo gracias me sacan de la ronda, culiau.', en: 'Because if you say thanks they kick you out of the round, you bastard.' },
      { id: 'M02_MATE_050', personaje: 'EL TURCO', cara: 'turco_mate', hold: 2.0,
        es: 'De la ronda no se va nadie, Ura.', en: 'Nobody leaves the round, pal.' },
      // el Pichon escuchando la chapa: el pibe que oye a los aviones. Se paga en M9.
      { id: 'M02_MATE_060', personaje: null, cara: null, hold: 2.5,
        es: 'Mientras la ronda de mate sigue, el Pichón ya está al lado de su avión con la mano abierta apoyada en la chapa y la cabeza gacha, escuchando. No dice nada. Luego de un momento la saca y se seca la palma en el mameluco.', en: 'While the mate round goes on, Pichón is already by his plane, his open hand resting on the metal skin, head bowed, listening. He says nothing. After a moment he pulls it away and wipes his palm on his coveralls.' },
    ],
  },
  M04_FOTO: {
    id: 'M04_FOTO', tipo: 'VN', titulo: 'LA CASADA · SEGUNDA VEZ', placa: 'm7_foto_frente',
    lineas: [
      // LA SEGUNDA APARICION DE LA FOTO, en silencio y sin comentario. El jugador cree ver a un
      // hombre extrañando a su amante. En M7 se entera de quien es, y esta escena cambia de
      // significado hacia atras — por eso acá nadie dice una palabra.
      { id: 'M04_FOTO_010', personaje: null, cara: null, hold: 4.0,
        es: 'El Vasco abre el locker. Mira la foto dos segundos, se besa la mano y toca el papel. Después cierra la puerta.', en: 'Vasco opens the locker. He looks at the photo for two seconds, kisses his hand and touches the paper. Then he shuts the door.' },
    ],
  },
  // ---------- M10 "LOS PRIMOS" (GUION_3 M10) — la primera con tres ----------
  M10_HUECO: {
    id: 'M10_HUECO', tipo: 'VN', titulo: 'EL LUGAR VACÍO', placa: 'linea_amanecer',
    lineas: [
      { id: 'M10_HUECO_010', personaje: null, cara: null, hold: 2.0,
        es: 'La línea de vuelo, antes del amanecer. Tres aviones listos. Y un cuarto abierto en canal: el del Pichón, los paneles en el piso, el motor a la vista, el Turco metido adentro hasta los hombros. Lo está desarmando.', en: 'The flight line, before dawn. Three planes ready. And a fourth split wide open: Pichón\'s, panels on the ground, engine exposed, Turco buried in it up to his shoulders. He\'s taking it apart.' },
      { id: 'M10_HUECO_020', personaje: 'GITANO', cara: 'gitano_ceno', hold: 0.8,
        es: '…Turco. ¿Qué hacés?', en: '…Turco. What are you doing?' },
      { id: 'M10_HUECO_030', personaje: 'EL TURCO', cara: 'turco_resignado', hold: 0.6,
        es: 'Le saco lo que sirve.', en: 'Taking out what still works.' },
      { id: 'M10_HUECO_040', personaje: 'GITANO', cara: 'gitano_roto', hold: 0.5,
        es: 'Turco—', en: 'Turco—' },
      { id: 'M10_HUECO_050', personaje: 'EL TURCO', cara: 'turco_explicando', hold: 1.5,
        es: 'La bomba de combustible va al tuyo, que viene fallando hace una semana. El equipo de radio al de Tero. Los frenos me los llevo para repuesto. No hay de dónde sacar, cordobés. No baja un tornillo al sur desde hace veinte días. Ni aca.', en: 'The fuel pump goes in yours, it\'s been failing for a week. The radio set goes to Tero\'s. The brakes I keep for spares. There\'s nowhere to get parts, cordobés. Not one screw has come south in twenty days. Not even junk.' },
      // el hold largo es el que convierte una linea de logistica en una linea de duelo
      { id: 'M10_HUECO_060', personaje: 'EL TURCO', cara: 'turco_aguanta_llanto', hold: 3.5,
        es: 'A él ya no le hace falta, m\'hijo. A ustedes sí. Así el changuito sale igual. En los tres.', en: 'He don\'t need it anymore, son. You lot do. That way the kid still flies. In all three.' },
      { id: 'M10_HUECO_070', personaje: 'PUMA', cara: 'puma_neutro', hold: 0.6,
        es: 'Reconocimiento armado sobre las islas. Salimos, miramos, si hay algo lo tocamos, y volvemos.', en: 'Armed reconnaissance over the islands. We go out, we look, if there\'s something we hit it, and we come back.' },
      { id: 'M10_HUECO_080', personaje: 'GITANO', cara: 'gitano_preocupado', hold: 0.5,
        es: '¿Con este tiempo?', en: 'In this weather?' },
      { id: 'M10_HUECO_090', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.0,
        es: 'Con este tiempo. Y hoy el combustible se cuida. La Chancha no baja más al sur. Lo que llevamos es lo que hay.', en: 'In this weather. And today we save fuel. La Chancha doesn\'t come south anymore. What we carry is all there is.' },
      { id: 'M10_HUECO_100', personaje: 'ESTEBAN', cara: 'tero_preocupado', hold: 0.5,
        es: '¿Y si no alcanza?', en: 'And if it\'s not enough?' },
      { id: 'M10_HUECO_110', personaje: 'PUMA', cara: 'puma_ceno', hold: 1.5,
        es: 'Alcanza si volvés cuando te digo que vuelvas. Cuando te digo, Aldao.', en: 'It\'s enough if you turn back when I tell you to turn back. When I tell you, Aldao.' },
      { id: 'M10_HUECO_120', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 2.5,
        es: 'Plata Fiel, aquí Cóndor. Techo bajo, visibilidad nula al sur, frente cerrado sobre las islas. Reconocimiento armado, vuelen bajito y a casa. Buena suerte, muchachos.', en: 'Plata Flight, this is Condor. Low ceiling, zero visibility to the south, front closed over the islands. Armed recon, fly low and come home. Good luck, boys.' },
    ],
  },
  M10_TARJETA: {
    id: 'M10_TARJETA', tipo: 'TARJETA', titulo: 'LOS PRIMOS', capitulo: 10,
    lineas: [
      { id: 'M10_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '5 de junio de 1982 · El enemigo es el clima', en: 'June 5, 1982 · The enemy is the weather' },
      { id: 'M10_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Reconocimiento armado sobre las islas. Salir, mirar, y volver con el combustible que hay.', en: 'OBJECTIVE · Armed reconnaissance over the islands. Go out, look, and come back on the fuel you\'ve got.' },
    ],
  },
  // TANDIL: la segunda y ultima vez que el juego rompe su regla de montaje (la otra es M12).
  // El jugador ve llegar el regalo; la escuadrilla esta a dos mil kilometros, adentro de un frente
  // cerrado. Es la asimetria de siempre — aca, con ternura en lugar de dolor.
  M10_TANDIL: {
    id: 'M10_TANDIL', tipo: 'VN', titulo: 'TANDIL · LA MISMA MADRUGADA', placa: 'tandil',
    lineas: [
      { id: 'M10_TANDIL_010', personaje: null, cara: null, hold: 3.0,
        es: 'Otra parte del país. Amanecer helado, pasto escarchado. Y aterrizan diez Mirage nuevos, uno atrás del otro, prolijos, brillantes, sin una marca de uso.', en: 'Another part of the country. Freezing dawn, frosted grass. And ten new Mirages land, one after another, neat, shining, without a mark of wear.' },
      // el mecanico de Tandil no tiene retrato Y NO LO NECESITA: aparece dos veces en todo el
      // juego y su gracia es que podria ser cualquiera. La caja sin busto ya lo dice.
      { id: 'M10_TANDIL_020', personaje: 'MECÁNICO', cara: null, hold: 1.5,
        es: '…Todavía está tierna.', en: '…The paint\'s still wet.' },
      { id: 'M10_TANDIL_030', personaje: 'PILOTO PERUANO', cara: 'peruano_neutro', hold: 2.5,
        es: 'La pintamos allá, antes de salir. Para que nadie pueda decir nunca que estos aviones fueron de otro. Salieron del Perú siendo de ustedes.', en: 'We painted it back there, before leaving. So no one could ever say these planes belonged to someone else. They left Peru already yours.' },
      { id: 'M10_TANDIL_040', personaje: 'MECÁNICO', cara: null, hold: 0.6,
        es: '…¿Y ustedes cómo se vuelven?', en: '…And how do you get back?' },
      { id: 'M10_TANDIL_050', personaje: 'PILOTO PERUANO', cara: 'peruano_cortes', hold: 1.0,
        es: 'En ése.', en: 'In that one.' },
      { id: 'M10_TANDIL_060', personaje: 'PILOTO PERUANO', cara: 'peruano_cortes', hold: 2.0,
        accion: 'Antes de subir a la rampa se da vuelta, busca al mecánico entre los otros y le hace un saludo corto con dos dedos en la sien.',
        es: 'Cuídenlos, hermano.', en: 'Take care of them, brother.' },
      // el Hercules bate las alas al irse: el MISMO saludo que un padre le hizo a un hijo once
      // dias atras. Nadie lo subraya, y por eso funciona.
      { id: 'M10_TANDIL_070', personaje: null, cara: null, hold: 4.0,
        es: 'El Hércules despega con el amanecer. Y al irse, gordo, lento, torpe, bate las alas: una a la izquierda, una a la derecha.', en: 'The Hercules takes off with the dawn. And as it leaves, fat, slow, clumsy, it rocks its wings: one to the left, one to the right.' },
      { id: 'M10_TANDIL_080', personaje: null, cara: null, hold: 3.0,
        es: 'Los diez Mirage estacionados en fila, las turbinas enfriándose, las cúpulas vacías.', en: 'The ten Mirages parked in a row, engines cooling, canopies empty.' },
    ],
  },
  M10_NOTICIA: {
    id: 'M10_NOTICIA', tipo: 'VN', titulo: 'LA NOTICIA LLEGA DE REBOTE', placa: 'hangar_dia',
    lineas: [
      { id: 'M10_NOTICIA_010', personaje: null, cara: null, hold: 1.5,
        es: 'Vuelven los tres, con la aguja abajo y sin haber disparado un tiro.', en: 'The three come back, needles low, without having fired a shot.' },
      { id: 'M10_NOTICIA_020', personaje: 'EL TURCO', cara: 'turco_hang_explicando', hold: 0.8,
        es: 'Llegaron aviones. En Tandil. Diez.', en: 'Planes arrived. In Tandil. Ten.' },
      { id: 'M10_NOTICIA_030', personaje: 'GITANO', cara: 'gitano_preocupado', hold: 0.5,
        es: '¿Diez? ¿De dónde?', en: 'Ten? From where?' },
      { id: 'M10_NOTICIA_040', personaje: 'EL TURCO', cara: 'turco_hang_escucha', hold: 0.8,
        es: 'Los mandó el Perú.', en: 'Peru sent \'em.' },
      { id: 'M10_NOTICIA_050', personaje: 'GITANO', cara: 'gitano_preocupado', hold: 0.6,
        es: '¿El Perú? ¿Y a ellos qué les va en esto?', en: 'Peru? What\'s this got to do with them?' },
      { id: 'M10_NOTICIA_060', personaje: 'EL TURCO', cara: 'turco_hang_orgullo', hold: 2.0,
        es: 'Nada, m\'hijo. Ésa es la cuestión. Dicen que vinieron con la escarapela nuestra ya pintada. Que se la pintaron ellos, allá, antes de salir. Para que nadie pudiera decir nada.', en: 'Nothing, son. That\'s the thing. They say they came with our roundel already painted on. Painted it themselves, back there, before leaving. So nobody could say a thing.' },
      { id: 'M10_NOTICIA_070', personaje: 'EL TURCO', cara: 'turco_hang_cansado', hold: 3.0,
        es: 'Nadie del otro lado del mundo movió un dedo, m\'hijo. El que movió fue el vecino. Es siempre igual: el que te da una mano es el que también tiene frío.', en: 'Nobody on the other side of the world lifted a finger, son. The one who moved was the neighbor. It\'s always the same: the one who gives you a hand is the one who\'s cold too.' },
      { id: 'M10_NOTICIA_080', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.8,
        es: 'Diez Mirage... y nosotros acá, con lo puesto.', en: 'Ten Mirages... and here we are, with what we\'ve got.' },   // (17/12, el autor: el Mirage es del pack de apoyo — la HISTORIA no promete volarlo)
      { id: 'M10_NOTICIA_090', personaje: 'PUMA', cara: 'puma_neutro', hold: 3.0,
        es: '…Tandil.', en: '…Tandil.' },
    ],
  },
  M10_CUADERNO: {
    id: 'M10_CUADERNO', tipo: 'TIERRA', titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta11_m10',
    lineas: [
      { id: 'M10_CUADERNO_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: corrió una bolilla rarísima hoy: que llegaron aviones nuevos. Que los mandó Perú. Así, de regalo, como quien te presta la cortadora de pasto. El Colorado dice que los correntinos y los peruanos se entienden porque los dos saben lo que es que te miren de arriba.', en: 'Dad: a really weird rumor went around today: that new planes arrived. That Peru sent them. Just like that, as a gift, like someone lending you the lawnmower. Colorado says people from Corrientes and Peruvians get each other because both know what it\'s like to be looked down on.' },
      { id: 'M10_CUADERNO_020', personaje: null, cara: null, hold: 0,
        es: 'Yo no sé si será verdad lo de los aviones. Pero me gustó pensarlo: que en algún lado hay gente que no nos conoce y nos manda ayuda. Como Claribel con su carta, pero en grande.', en: 'I don\'t know if the thing about the planes is true. But I liked thinking it: that somewhere there are people who don\'t know us and send us help. Like Claribel with her letter, but bigger.' },
      { id: 'M10_CUADERNO_030', personaje: null, cara: null, hold: 1.0,
        es: 'Dibujé un avión con un poncho. No me salió. Te lo dejo igual para que te rías. Mateo.', en: 'I drew a plane wearing a poncho. It didn\'t come out right. I\'m leaving it anyway so you can laugh. Mateo.' },
    ],
  },
  M10_MIRAGE: {
    id: 'M10_MIRAGE', tipo: 'TARJETA', titulo: 'MIRAGE 5P «MARA» — EL REGALO DEL PERÚ', placa: 'm10_mirage_fila',
    lineas: [
      { id: 'M10_MIRAGE_010', personaje: null, cara: null, hold: 3.0,
        es: 'Diez llegaron del Perú a Tandil el 5 de junio de 1982, con la escarapela argentina ya pintada. Nunca entraron en combate.', en: 'Ten arrived from Peru at Tandil on June 5, 1982, already wearing the Argentine roundel. They never saw combat.' },
    ],
  },

  // ---------- M3 "EL INVENTO" (GUION_3 M3) — la mision que enseña el sistema de mejoras ----------
  M03_INVENTO: {
    id: 'M03_INVENTO', tipo: 'VN', titulo: 'EL INVENTO', placa: 'hangar_dia',
    lineas: [
      { id: 'M03_INVENTO_010', personaje: null, cara: null, hold: 1.5,
        es: 'El Pichón está trepado a una escalera contra el avión de Esteban, con la manga sucia de grasa hasta el codo. El Turco abajo, con los brazos cruzados y cara de tribunal.', en: 'Pichón is up a ladder against Esteban\'s plane, sleeve greasy up to the elbow. Turco below, arms crossed, with a face like a courtroom.' },
      { id: 'M03_INVENTO_020', personaje: 'EL TURCO', cara: 'turco_hang_furia', hold: 0.8,
        es: 'Bajate de ahí, chango. Va a hace\' cagada.', en: 'Get down from there, kid. You\'re gonna make a mess of it.' },
      { id: 'M03_INVENTO_030', personaje: 'PICHÓN', cara: 'pichon_explicando', hold: 0.5,
        es: 'Es que mire... si le corremos la toma dos dedos y le sacamos este peso muerto de acá, en la salida del rasante gana empuje. Lo vi en la salida de ayer, Tero se quedaba y el del capitán no, y la única diferencia es...', en: 'It\'s just, look... if we move the intake two fingers and take this dead weight off here, it gains thrust coming out of the rasante. I saw it on yesterday\'s sortie, Tero was lagging and the captain\'s wasn\'t, and the only difference is...' },
      { id: 'M03_INVENTO_040', personaje: 'EL TURCO', cara: 'turco_hang_escucha', hold: 1.0,
        es: 'No, changuito... Bajate.', en: 'No, kiddo... Get down.' },
      // la vergüenza del Pichón es su cara propia: se frena a mitad de frase y se le nota
      { id: 'M03_INVENTO_050', personaje: 'PICHÓN', cara: 'pichon_verguenza', hold: 2.0,
        es: 'Perdón... Ya me bajo...', en: 'Sorry... I\'m coming down...' },
      // EL HOLD MAS LARGO DE LA ESCENA, y es el que la hace: el Turco mira el fuselaje, mira al
      // pibe, y recien ahi afloja. Sin el silencio, "mostrame" es una linea mas.
      { id: 'M03_INVENTO_060', personaje: 'EL TURCO', cara: 'turco_hang_concentrado', hold: 3.0,
        accion: 'Mientras Pichón baja, El Turco se queda pensativo mirando el avión.',
        es: 'A ver... mostrame...', en: 'Go on then... show me...' },
      { id: 'M03_INVENTO_070', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.6, 
        accion: 'Mientras ambos murmuran cosas técnicas mirando el avión y unos papeles, Gitano se acerca a Puma.',
        es: 'Una caja de puchos a que el Turco lo manda a cagar antes del mediodía.', en: 'A carton of smokes says Turco tells him to get lost before noon.' },
      { id: 'M03_INVENTO_080', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.2,
        es: 'Dos cajas a que después lo prueba igual.', en: 'Two cartons says he tries it anyway afterwards.' },
    ],
  },
  M03_TARJETA: {
    id: 'M03_TARJETA', tipo: 'TARJETA', titulo: 'EL INVENTO', capitulo: 3,
    lineas: [
      { id: 'M03_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: 'Primeros días de mayo de 1982 · Patrulla costera', en: 'Early May 1982 · Coastal patrol' },
      { id: 'M03_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Patrulla de reconocimiento costero. Probar el invento del Pichón.', en: 'OBJECTIVE · Coastal reconnaissance patrol. Test Pichón\'s invention.' },
    ],
  },
  M03_ARANDELA: {
    id: 'M03_ARANDELA', tipo: 'VN', titulo: 'EL PRIMER FRACASO GLORIOSO', placa: 'hangar_dia',
    lineas: [
      // EL GESTO DEL TURCO (§9d, M3): reconoce los aviones por el ruido, antes de verlos. NADIE LE
      // PREGUNTA COMO SABE, ni aca ni nunca. Es su unica aparicion hasta M13.
      { id: 'M03_ARANDELA_010', personaje: 'EL TURCO', cara: 'turco_hang_preocupado', hold: 4.0,
        accion: 'De espaldas al cielo, con las manos adentro de un motor. Levanta la cabeza. Pasan cuatro segundos largos hasta que el punto aparece sobre el mar.',
        es: 'Ahí viene el capitán.', en: 'Here comes the captain.' },
      { id: 'M03_ARANDELA_020', personaje: null, cara: null, hold: 2.0,
        es: 'Prueban el invento del pibe: algo con una tapa y mucha cinta aislante. Hace un ruido espantoso. Una pieza de metal al rojo vivo sale volando, y se apaga con humo. Le vuela el gorro al Turco y le roza la oreja al Gitano.', en: 'They test the kid\'s invention: something with a cap and a lot of electrical tape. It makes an awful noise. A red-hot piece of metal goes flying and dies out in smoke. It knocks Turco\'s cap off and grazes Gitano\'s ear.' },
      { id: 'M03_ARANDELA_030', personaje: 'EL TURCO', cara: 'turco_hang_cansado', hold: 1.0,
        accion: 'Levanta el gorro del piso y le sopla el polvo, muy tranquilo.',
        es: 'No sirve, changuito. Te dije que no sirve.', en: 'It don\'t work, kiddo. I told you it don\'t work.' },
      { id: 'M03_ARANDELA_040', personaje: 'PICHÓN', cara: 'pichon_pensativo', hold: 1.5,
        es: 'Mmmm... interesante.', en: 'Hmmm... interesting.' },
      { id: 'M03_ARANDELA_050', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 1.0,
        accion: 'Se acerca frotandose la oreja y ríe.',
        es: 'Interesante dice el culiao... Casi me vuela la oreja con una arandela... Ajá... interesante.', en: 'Interesting, says the bastard... Nearly took my ear off with a washer... Uh-huh... interesting.' },
    ],
  },
  // LA BURRADA: el guiño gamer de GUION_3 §9c. La coreografia va EN ESTE ORDEN —vertical, salto,
  // disparo en caida, tirar el caño, reingreso— porque el orden ES el chiste para el que lo
  // reconoce. En pantalla no se nombra ningun juego, ninguna marca y ningun año.
  M03_BURRADA: {
    id: 'M03_BURRADA', tipo: 'VN', titulo: 'LA BURRADA DEL GITANO', placa: 'hangar_dia',
    lineas: [
      { id: 'M03_BURRADA_010', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.5,
        accion: 'El Turco empuja un carrito con un misil hacia el otro avión. El Gitano se le cruza adelante y le apoya la mano encima, como quien apoya la mano en el hombro de un amigo.',
        es: 'Turco, cuchá. Tengo una idea tremenda y quería saber si es posible.', en: 'Turco, listen up. I\'ve got a tremendous idea and I wanted to know if it\'s possible.' },
      { id: 'M03_BURRADA_020', personaje: 'EL TURCO', cara: 'turco_hang_escucha', hold: 1.0,
        es: 'Escucho.', en: 'I\'m listening.' },
      { id: 'M03_BURRADA_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.6,
        es: 'Venís volando, y aparecen dos atrás, ¿sí? Ellos más veloces que nosotros y no son fáciles de perder. Además su armamento es mucho mejor que el nuestro.', en: 'You\'re flying along, and two show up behind you, right? They\'re faster than us and they\'re not easy to lose. Plus their weapons are way better than ours.' },
      { id: 'M03_BURRADA_040', personaje: 'EL TURCO', cara: 'turco_hang_cansado', hold: 1.0,
        es: 'Sí, obvio... ¿y? Mavé.', en: 'Yeah, obviously... and? Go on.' },
      { id: 'M03_BURRADA_050', personaje: 'GITANO', cara: 'gitano_explicando_mira_arriba', hold: 0.5,
        accion: 'El Vasco, que caminaba por ahí, se detiene a escuchar debido al entusiasmo del Gitano.',
        es: 'Entonces, en vez intentar escapar, tirás la trompa hacia arriba. Derechito al cielo, completamente vertical.', en: 'So, instead of trying to escape, you pull the nose up. Straight to the sky, completely vertical.' },
      { id: 'M03_BURRADA_060', personaje: 'PICHÓN', cara: 'pichon_explicando', hold: 0.5,
        es: 'Ahí entrás en pérdida. Estás más expuesto.', en: 'That\'s where you stall. You\'re more exposed.' },
      { id: 'M03_BURRADA_070', personaje: 'GITANO', cara: 'gitano_expectante', hold: 1.0,
        es: 'Perfecto. Y ahí... te... TE BAJÁS.', en: 'Perfect. And right then... you... YOU GET OUT.' },
      { id: 'M03_BURRADA_080', personaje: 'VASCO', cara: 'vasco_sorprendido', hold: 0.8,
        es: '¿Te bajás? ¿Cómo que te bajás?', en: 'You get out? What do you mean you get out?' },
      { id: 'M03_BURRADA_090', personaje: 'GITANO', cara: 'gitano_imaginando', hold: 0.6,
        es: 'Te bajás, Vasco. Abrís la cabina y te tirás. Con paracaídas obviamente, por las dudas. ', en: 'You get out, Vasco. You open the cockpit and you jump. With a parachute obviously, just in case. ' },
      { id: 'M03_BURRADA_100', personaje: 'VASCO', cara: 'vasco_rezo', hold: 1.2,
        es: 'Diosito.', en: 'Dear God.' },
      { id: 'M03_BURRADA_110', personaje: 'GITANO', cara: 'gitano_imaginando', hold: 0.6,
        es: 'Los que te siguen, le siguen yendo al avión, pero vos ya no estás adentro. Y mientras caés… LES DISPARÁS.', en: 'The ones chasing you keep going after the plane, but you\'re not in it anymore. And while you\'re falling… YOU SHOOT THEM.' },
      { id: 'M03_BURRADA_120', personaje: 'PICHÓN', cara: 'pichon_duda', hold: 0.6,
        es: '¿Y con qué?', en: 'With what?' },
      { id: 'M03_BURRADA_130', personaje: 'GITANO', cara: 'gitano_emocionado', hold: 2.0,
        es: 'Con lo que sea que te lleves encima. Un revolver, una ametralladora, un lanzacohetes... lo que sea.', en: 'With whatever you bring along. A revolver, a machine gun, a rocket launcher... whatever.' },
      { id: 'M03_BURRADA_140', personaje: 'VASCO', cara: 'vasco_espalda', hold: 1.2,
        accion: 'El Vasco se da media vuelta y se aleja.',
        es: 'Buenas tardes, muchachos.', en: 'Good afternoon, boys.' },
      { id: 'M03_BURRADA_150', personaje: 'GITANO', cara: 'gitano_emocionado', hold: 2.0,
        accion: 'Gitano sigue completamente emocionado contando. El Puma ve la situación y se acerca.',
        es: 'Vos estás en un estado de locura e inconciencia temporal. ¿Me explico? No le tirás un tiro, porque si le pifiás te comés un garrón de la gran flauta. Les vaciás el cargador, los reventás a balazos.', en: 'You\'re in a state of temporary madness and unconsciousness. Get me? You don\'t fire one shot, because if you miss you\'re in a world of trouble. You empty the magazine, you blow them to pieces.' },
      { id: 'M03_BURRADA_160', personaje: 'GITANO', cara: 'gitano_volando', hold: 2.0,
        es: 'Ya aseguradas las bajas, acomodás el cuerpo en caída libre, y le apuntás a tu propio avión, que viene bajando por el otro lado. Te metés adentro, cerrás la cúpula, y seguís volando como si nada.', en: 'Once the kills are confirmed, you settle your body into freefall and aim for your own plane, coming down on the other side. You climb in, close the canopy, and keep flying like nothing happened.' },
      { id: 'M03_BURRADA_170', personaje: 'PICHÓN', cara: 'pichon_pensativo', hold: 0.6,
        es: '¿Y a qué velocidad estarías vos cuando saltás? ¿Usarías el eyector?', en: 'And how fast would you be going when you jump? Would you use the ejector?' },
      { id: 'M03_BURRADA_180', personaje: 'GITANO', cara: 'gitano_pensativo', hold: 0.8,
        es: 'Y... yo calculo...', en: 'Well... I reckon...' },
      { id: 'M03_BURRADA_190', personaje: 'EL TURCO', cara: 'turco_hang_furia', hold: 1.0,
        accion: 'Le saca el misil de las manos.',
        es: 'A ver, m\'hijo. ¿Vos te pensás que el aire es una vereda? Vos te bajás de ese avión en el aire y a los treinta segundos te junto con pala.', en: 'Listen, son. You think the air\'s a sidewalk? You step off that plane in the air and thirty seconds later I\'m scraping you up with a shovel.' },
      { id: 'M03_BURRADA_200', personaje: 'GITANO', cara: 'gitano_ansioso', hold: 0.8,
        es: 'Pero el paracaídas...', en: 'But the parachute...' },
      { id: 'M03_BURRADA_210', personaje: 'PUMA', cara: 'puma_enojado', hold: 0.4,
        es: 'FACUNDO...', en: 'FACUNDO...' },
      { id: 'M03_BURRADA_220', personaje: 'GITANO', cara: 'gitano_delirante', hold: 0.4,
        es: '¿QUÉ?', en: 'WHAT?' },
      // el remate es una palabra y un silencio. Y el Pichon NO tacha lo que anoto: se paga en M9.
      { id: 'M03_BURRADA_230', personaje: 'PUMA', cara: 'puma_enojado', hold: 2.5,
        es: 'NO.', en: 'NO.' },
    ],
  },
  M03_CUADERNO: {
    id: 'M03_CUADERNO', tipo: 'TIERRA', titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta4_m3',
    lineas: [
      { id: 'M03_CUADERNO_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: hoy el Colorado me regaló una navaja. Así nomás, sin cumpleaños ni nada. Un cortaplumas viejo, con el cabo de asta gastadito de años de mano. "Era de mi abuelo", me dijo. "En el campo, un hombre sin navaja no es nadie, chamigo."', en: 'Dad: today Colorado gave me a knife. Just like that, no birthday or anything. An old pocketknife, the horn handle worn smooth from years in someone\'s hand. "It was my grandpa\'s," he said. "Out in the country, a man without a knife is nobody, chamigo."' },
      { id: 'M03_CUADERNO_020', personaje: null, cara: null, hold: 0,
        es: 'Le dije que no podía aceptarla y me contestó que un regalo rechazado trae mala suerte, y que acá de mala suerte estamos completos.', en: 'I told him I couldn\'t accept it and he said a rejected gift brings bad luck, and that around here we\'re full up on bad luck already.' },
      { id: 'M03_CUADERNO_030', personaje: null, cara: null, hold: 1.0,
        es: 'La llevo en el bolsillo de arriba, con la birome. Mis dos herramientas, pá: una para contar y otra para lo que venga. La dibujé abajo, mirá. Le hice hasta las marquitas del cabo. Mateo.', en: 'I keep it in my top pocket, with the pen. My two tools, Dad: one for telling things and one for whatever comes. I drew it below, look. I even did the little marks on the handle. Mateo.' },
    ],
  },
  // LA NOTICIA DEL BELGRANO. Va al final del epilogo de M3 a proposito: la risa del hangar se
  // corta a la mitad. El juego da los hechos y nada mas — la bronca la ponen los personajes.
  M03_BELGRANO: {
    id: 'M03_BELGRANO', tipo: 'VN', titulo: '2 DE MAYO', placa: 'radio',
    lineas: [
      // VIENE DE LA CARCAJADA DEL HANGAR. El Pichon entra SIN CORRER, y el Gitano todavia tiene
      // media sonrisa puesta: por eso la risa se corta a la mitad en vez de terminarse.
      { id: 'M03_BELGRANO_010', personaje: null, cara: null, hold: 2.0,
        es: 'Todavía se están riendo de la arandela cuando el Pichón entra desde la sala de radio. Sin correr, con la libreta en la mano y la cara de alguien que no sabe cómo decir lo que va a decir.', en: 'They\'re still laughing about the washer when Pichón comes in from the radio room. Not running, notebook in hand, with the face of someone who doesn\'t know how to say what he\'s about to say.' },
      { id: 'M03_BELGRANO_020', personaje: 'PICHÓN', cara: 'pichon_radio_sorpresa', hold: 2.5,
        es: 'Huuuu... hundieron al Belgrano.', en: 'Huuuh... they sank the Belgrano.' },
      { id: 'M03_BELGRANO_030', personaje: 'GITANO', cara: 'gitano_risa_apagada', hold: 1.0,
        es: '¿Al crucero? Pero si el crucero está afuera de la zona, Pichón. Está navegando para el otro lado.', en: 'The cruiser? But the cruiser\'s outside the zone, Pichón. It\'s sailing the other way.' },
      { id: 'M03_BELGRANO_040', personaje: 'PICHÓN', cara: 'pichon_radio_explicando', hold: 1.2,
        es: 'Sí, ya sé... El ataque fue desde un submarino. Dos torpedos.', en: 'Yeah, I know... The attack came from a submarine. Two torpedoes.' },
      { id: 'M03_BELGRANO_050', personaje: 'PUMA', cara: 'puma_ceno', hold: 0.6,
        es: '¿Cuántos?', en: 'How many?' },
      { id: 'M03_BELGRANO_060', personaje: 'PICHÓN', cara: 'pichon_radio_preocupado', hold: 2.5,
        es: 'No se sabe... No se sabe todavía. Se está hundiendo... con la gente adentro. Además hay temporal. Y dicen que hay balsas en el agua desde hace horas.', en: 'Nobody knows... Nobody knows yet. It\'s sinking... with the men inside. And there\'s a storm. And they say there\'ve been life rafts in the water for hours.' },
      // M3-12: EL GORRO. Es el mismo que le volo la arandela dos escenas antes, y por eso ata la
      // risa con el corte sin una sola palabra. Nadie lo comenta.
      { id: 'M03_BELGRANO_070', personaje: null, cara: null, hold: 3.0,
        es: 'Silencio largo. El Turco deja el gorro sobre el banco y no lo levanta más.', en: 'A long silence. Turco sets his cap down on the bench and doesn\'t pick it up again.' },
      { id: 'M03_BELGRANO_080', personaje: 'GITANO', cara: 'gitano_ceno', hold: 1.5,
        es: 'Pero no estaba en la zona... estaba yéndose, Puma.', en: 'But it wasn\'t in the zone... it was leaving, Puma.' },
      { id: 'M03_BELGRANO_090', personaje: 'PUMA', cara: 'puma_roto', hold: 1.5,
        es: 'Sí.', en: 'Yes.' },
      { id: 'M03_BELGRANO_100', personaje: 'GITANO', cara: 'gitano_roto', hold: 0.5,
        es: '¿Y entonces qué carajo...?', en: 'So what the hell...?' },
      { id: 'M03_BELGRANO_110', personaje: 'PUMA', cara: 'puma_roto', hold: 3.0,
        es: 'Y entonces nada, Facundo. Esto es así. Mañana volamos.', en: 'So nothing, Facundo. That\'s how it is. Tomorrow we fly.' },
      // los otros dos gestos: el Vasco reza con la mano y el Turco ordena porque no sabe que otra
      // cosa hacer. Ninguno de los dos se explica — es el §9d otra vez.
      { id: 'M03_BELGRANO_120', personaje: null, cara: null, hold: 3.5,
        es: 'Se va. Nadie se mueve. El Vasco se toca la cruz. El Turco, al rato, junta las herramientas de a una, muy despacio, como si ordenar sirviera para algo.', en: 'He leaves. Nobody moves. Vasco touches his cross. Turco, after a while, gathers his tools one by one, very slowly, as if putting things in order were any use.' },
      { id: 'M03_BELGRANO_130', personaje: null, cara: null, hold: 4.0,
        es: 'El Belgrano se hundió con 323 muertos... Casi la mitad de todos los argentinos caídos en la guerra. En una sola tarde... ', en: 'The Belgrano went down with 323 dead... Almost half of all the Argentines killed in the war. In a single afternoon... ' },
    ],
  },


  M07_LOCKER: {
    id: 'M07_LOCKER',
    tipo: 'VN',
    placa: 'vestuario',            // assets/plates/vestuario.png — TODAVIA NO EXISTE (cae a negro)
    ambiente: 'locker_noche',      // capa de audio de la escena — todavia no existe (silencio)
    lineas: [
      // acotacion: sin personaje, se muestra sin nombre y respeta el hold igual (regla D5)
      { id: 'M07_LOCKER_010', personaje: null, cara: null, hold: 2.0,
        es: 'El Turco junta las cosas del Vasco en una caja.', en: 'Turco gathers Vasco\'s things into a box.' },
      { id: 'M07_LOCKER_020', personaje: 'GITANO', cara: 'gitano_roto', hold: 1.0,
        es: 'La casada… Turco, dejámela ver una última vez.', en: 'The married woman… Turco, let me see her one last time.' },
      // EL DORSO DE LA FOTO: la imagen ES el contenido, asi que esta linea sola cambia de registro
      // a CUADRO sin cortar la escena (decision documentada en el spec §9).
      { id: 'M07_LOCKER_030', personaje: null, cara: null, hold: 2.5,
        tipo: 'CUADRO', img: 'M7_FOTO_DORSO',
        es: 'La da vuelta. Nada más que eso.', en: 'He turns it over. Nothing more than that.' },
      { id: 'M07_LOCKER_040', personaje: 'PUMA', cara: 'puma_roto', hold: 1.5,
        es: 'Sesenta y uno.', en: 'Sixty-one.' },
      // el hold mas largo de la escena: aca no se avanza por 4 segundos, y eso es el juego
      { id: 'M07_LOCKER_050', personaje: 'ESTEBAN', cara: 'tero_roto', hold: 4.0,
        es: 'El Vasco tenía quince años.', en: 'Vasco was fifteen.' },
      { id: 'M07_LOCKER_060', personaje: 'GITANO', cara: 'gitano_roto', hold: 2.0,
        es: 'Tres años le cebé mate a este culiao. Tres años…', en: 'Three years I poured mate for this bastard. Three years…' },
    ],
  },
  P1_2: {
    id: 'P1_2', tipo: 'VN', titulo: 'AÑOS ANTES · UN ARROYO', placa: 'p1a_arroyo',
    // DOS CUADROS EN UNA ESCENA. La 010 planta el lugar —el campo, el Rastrojero, el arroyo— y de
    // la 020 en adelante el padre esta MOSTRANDO el sapito: la piedra picando sobre el agua es
    // otra imagen, y es LA imagen que el juego entero recoge despues ("volar rasante es el
    // sapito"). Con un solo cuadro, la frase que da nombre a todo se dice sobre un plano general.
    // El `img` por linea lo soporta el motor desde siempre (render/screens.js: `ln.img || sc.img`).
    lineas: [
      { id: 'P1_2_010', personaje: null, cara: null, hold: 1.5, tipo: 'NARRADOR',
        es: 'Un campo en la provincia. Un Rastrojero oxidado. Esteban joven revolea una piedra chata: pica una, dos, tres veces. Mateo, ocho años, dibuja el arroyo con el cuaderno en las rodillas.', en: 'A field out in the province. A rusty Rastrojero pickup. Young Esteban skips a flat stone: it bounces once, twice, three times. Mateo, eight years old, draws the creek with his notebook on his knees.' },
      { id: 'P1_2_020', personaje: 'ESTEBAN', cara: 'esteban_joven_calido', hold: 1.0, img: 'P1_2B',
        es: '¿Ves? Sapito. La piedra no se hunde si va rápido y pegada al agua. Con los aviones es igual: abajo de todo, rapidito, donde nadie te espera. Los valientes vuelan abajo, Mateo.', en: 'See? Skipping. The stone doesn\'t sink if it goes fast and close to the water. Planes are the same: right down low, quick, where nobody expects you. The brave fly low, Mateo.' },
      { id: 'P1_2_030', personaje: 'MATEO', cara: 'mateo_nene_asombro', hold: 0.6, img: 'P1_2B',
        es: '¿Y no se caen?', en: 'And they don\'t fall?' },
      // el remate cambio en el guion 3.0: ya no es una advertencia, es el padre mirando el dibujo.
      // Y ahi se planta, sin subrayar, que el pibe dibuja mejor de lo que nadie le dijo nunca.
      { id: 'P1_2_040', personaje: 'ESTEBAN', cara: 'esteban_joven_risa', hold: 2.5, img: 'P1_2B',
        es: 'Se caen los que le tienen miedo a la tierra... Salió mejor el avión que yo, ¿eh?', en: 'The ones who fall are the ones afraid of the ground... Your plane came out better than me, huh?' },
    ],
  },
  P2_3: {
    id: 'P2_3', tipo: 'VN', titulo: 'LA COCINA · 2 DE ABRIL DE 1982', placa: 'p2_cocina',
    lineas: [
      { id: 'P2_3_010', personaje: null, cara: null, hold: 1.5, tipo: 'NARRADOR',
        es: 'Viernes a la tarde. Mateo, 18, rapado de colimba, de franco: llegó hace un rato y el bolso todavía está en la puerta. Esteban y Norma preparando el mate y la merienda.', en: 'Friday afternoon. Mateo, 18, head shaved for conscription, on leave: he got home a little while ago and his bag is still by the door. Esteban and Norma are making mate and the afternoon snack.' },
      { id: 'P2_3_020', personaje: 'MATEO', cara: 'mateo_sonrisa', hold: 0.6,
        es: 'En dos meses se termina la instrucción, pá. Después es puro marchar hasta fin de año. Cuando te quieras dar cuenta ya estoy de vuelta arreglándote el Rastrojero.', en: 'Training ends in two months, Dad. After that it\'s just marching till the end of the year. Before you know it I\'ll be back fixing your Rastrojero.' },
      { id: 'P2_3_030', personaje: 'ESTEBAN', cara: 'tero_sonrisa', hold: 0.8,
        es: 'Vos al rastrojero lo rompés más de lo que lo arreglás.', en: 'You break that Rastrojero more than you fix it.' },
      // EL CHISTE DEL SORTEO. Dura cuatro segundos y NO SE VUELVE A MENCIONAR NUNCA en todo el
      // juego (nota de tratamiento de GUION_3): el jugador se acuerda solo. No se dice ninguna
      // cifra a proposito — los cortes del sorteo variaban año a año.
      { id: 'P2_3_040', personaje: 'MATEO', cara: 'mateo_sonrisa', hold: 0.6,
        es: 'Sabés que en el sorteo de la colimba casi me toca Aeronáutica. Un poco más arriba el número y en vez de al Ejército me mandaban con vos.', en: 'You know, in the conscription draw I almost got the Air Force. A slightly higher number and instead of the Army they\'d have sent me with you.' },
      { id: 'P2_3_050', personaje: 'ESTEBAN', cara: 'tero_sonrisa', hold: 1.5,
        es: 'Te salvaste por poco, entonces.', en: 'That was a close one, then.' },
      // P-04: el unico momento del juego en que la familia esta entera y riendose. Va justo antes
      // del telefono a proposito — el corte no corta nada si no hubo risa.
      { id: 'P2_3_060', personaje: null, cara: null, hold: 1.2, tipo: 'NARRADOR',
        es: 'Se ríen los tres.', en: 'The three of them laugh.' },
      { id: 'P2_3_070', personaje: null, cara: null, hold: 1.0, tipo: 'NARRADOR',
        es: 'Suena el teléfono.', en: 'The phone rings.' },
      { id: 'P2_3_080', personaje: 'NORMA', cara: 'norma_calida', hold: 0.8,
        accion: 'se levanta y atiende',
        es: '¿Para quién?... ¿Tero?... Tomá amor. Es para vos.', en: 'Who\'s calling?... Tero?... Here, love. It\'s for you.' },
      { id: 'P2_3_090', personaje: null, cara: null, hold: 1.0, tipo: 'NARRADOR',
        es: 'Esteban toma el teléfono.', en: 'Esteban takes the phone.' },
      { id: 'P2_3_100', personaje: 'MATEO', cara: 'mateo_neutro', hold: 0.5,
        es: '¿Tero?', en: 'Tero?' },
      // de donde sale el indicativo, dicho por la madre y de pasada: es el nombre del juego
      { id: 'P2_3_110', personaje: 'NORMA', cara: 'norma_calida', hold: 1.2,
        es: 'A tu padre le dicen Tero. Se lo pusieron hace casi veinte años durante la colimba y le quedó para siempre. En el trabajo le dicen así.', en: 'They call your father Tero. They gave it to him almost twenty years ago in his service days and it stuck for good. At work they call him that.' },
      { id: 'P2_3_120', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'Esteban corta el teléfono. Queda pálido y en silencio.', en: 'Esteban hangs up. He goes pale and silent.' },
      { id: 'P2_3_130', personaje: 'MATEO', cara: 'mateo_preocupado', hold: 1.0,
        es: '¿Qué pasa, pá?', en: 'What\'s wrong, Dad?' },
      { id: 'P2_3_140', personaje: null, cara: null, hold: 3.0, tipo: 'NARRADOR',
        es: 'Prende la radio sin responder. «...tropas argentinas desembarcaron esta madrugada en las Islas Malvinas...». Los tres quietos. La pava chifla y nadie la saca del fuego.', en: 'He turns on the radio without answering. «...Argentine troops landed early this morning on the Malvinas Islands...». The three of them stand still. The kettle whistles and nobody takes it off the stove.' },
      { id: 'P2_3_150', personaje: null, cara: null, hold: 3.5,
        tipo: 'NARRADOR',
        es: 'El 2 de abril la Plaza se llenó de gente festejando. En esa cocina, un padre que realmente conocía las consecuencias de una guerra no festejó.', en: 'On April 2 the Plaza filled with people celebrating. In that kitchen, a father who truly knew the consequences of a war did not celebrate.' },
    ],
  },
  P3_4: {
    id: 'P3_4', tipo: 'VN', titulo: 'LO QUE UN PADRE PUEDE Y LO QUE NO', placa: 'p3a_telefono',
    lineas: [
      { id: 'P3_4_010', personaje: null, cara: null, hold: 1.2, tipo: 'NARRADOR',
        es: 'El teléfono de la base, papeles, un despacho, una puerta que se cierra.', en: 'The base telephone, papers, an office, a door closing.' },
      { id: 'P3_4_020', personaje: 'ESTEBAN', cara: 'tero_roto', hold: 2.5,
        es: 'Llamé a todos. A todos mis contactos en Corrientes. Creí que podía sacarlo... No pude.', en: 'I called everyone. All my contacts in Corrientes. I thought I could get him out... I couldn\'t.' },
      // POR TELEFONO, no por radio: el parlante militar es del hangar y de las misiones. Aca
      // Condor es una voz del otro lado de una linea, en una oficina. Falta el asset.
      { id: 'P3_4_030', personaje: 'CÓNDOR', cara: 'condor_telefono', hold: 3.0,
        es: 'Aldao. Su hijo ya está embarcado. Está en las islas. Lo siento.', en: 'Aldao. Your son has already shipped out. He\'s on the islands. I\'m sorry.' },
    ],
  },
  P4_1: {
    id: 'P4_1', tipo: 'TIERRA', titulo: 'LA PRIMERA PÁGINA DEL CUADERNO', placa: 'p1c_cuaderno', img: 'carta1_p4',
    lineas: [
      { id: 'P4_1_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: llegamos. Hace un frío que no tiene nombre. Somos pibes de todo el país. Hay uno de Jujuy que nunca había visto el mar y no puede parar de mirarlo. Hay un porteño que extraña el colectivo, ¿podés creer? Extrañar el 60, pá.', en: 'Dad: we made it. It\'s a cold that has no name. We\'re kids from all over the country. There\'s one from Jujuy who\'d never seen the sea and can\'t stop staring at it. There\'s a guy from Buenos Aires who misses the bus, can you believe it? Missing the 60, Dad.' },
      { id: 'P4_1_020', personaje: null, cara: null, hold: 0,
        es: 'Decidí comenzar a escribirte, para contarte todo con lujo de detalles, y porque creo que me distrae un poco. Cuando vuelva, te lo doy en la mano. Te lo leo y me río con vos. Mientras tanto te sigo contando, como si estuvieras acá.', en: 'I decided to start writing to you, to tell you everything in full detail, and because I think it distracts me a bit. When I\'m back, I\'ll put it in your hand. I\'ll read it to you and laugh with you. In the meantime I\'ll keep telling you, as if you were here.' },
      { id: 'P4_1_030', personaje: null, cara: null, hold: 0,
        es: 'Le estuve enseñando a hacer sapito al jujeño. Me acuerdo lo que me enseñaste... Sé que vos estás arriba. Mientras yo sigo bancándola acá, vos me ves desde arriba, chiquito pero seguro. Contame vos cómo se ve todo desde arriba...', en: 'I\'ve been teaching the kid from Jujuy to skip stones. I remember what you taught me... I know you\'re up there. While I keep holding on down here, you see me from above, small but sure. You tell me what everything looks like from up there...' },
      // LA MENTIRA COMPARTIDA, que es el pacto entre padre e hijo y vuelve en cada carta
      { id: 'P4_1_040', personaje: null, cara: null, hold: 2.0,
        es: 'A mamá, cuando volvamos, le decimos que acá había guiso y pan. Los dos la misma mentira, ¿eh? Que para eso somos los hombres de la casa. Mateo.', en: 'When we get back, we tell Mom there was stew and bread here. Both of us, the same lie, okay? That\'s what we\'re the men of the house for. Mateo.' },
      // NO LO ESCRIBE MATEO. Sin `tipo: NARRADOR` salia con la tinta azul de su birome y se leia
      // como si el pibe lo hubiera predicho.
      { id: 'P4_1_050', personaje: null, cara: null, hold: 3.0, tipo: 'NARRADOR',
        es: 'Esa misma semana, empezaba la guerra.', en: 'That same week, the war began.' },
    ],
  },
  M01_3: {
    id: 'M01_3', tipo: 'VN',
    titulo: 'RÍO GALLEGOS · LA LÍNEA DE VUELO', placa: 'linea_amanecer', img: 'M01_3',
    lineas: [
      { id: 'M01_3_010', personaje: null, cara: null, hold: 3.0, tipo: 'NARRADOR',
        es: 'Esteban llega al nuevo escuadrón al que fue asignado. Uno de los pilotos, de pelo rizado, ceba mates para el resto de la ronda. Uno de ellos, con bigote, se acerca a recibirlo.', en: 'Esteban arrives at the new squadron he\'s been assigned to. One of the pilots, curly-haired, pours mate for the rest of the round. Another, with a mustache, comes over to welcome him.' },
      // TERO Y EL TURCO YA SE CONOCEN (M1_CAMBIOS 4). El apodo tiene de donde venir, Esteban no llega
      // sin conocer a nadie, y el que lo recibe es el mismo que lo acompaña en el final donde vive.
      { id: 'M01_3_012', personaje: 'EL TURCO', cara: 'turco_sonrisa', hold: 0.6,
        es: 'Tero querido, ¿cómo estás? Tanto tiempo. Vení que te presento a la banda.', en: 'Tero, my dear, how are ya? Been a long time. Come on, let me introduce you to the gang.' },
      { id: 'M01_3_016', personaje: 'PUMA', cara: 'puma_neutro', hold: 0.4,
        es: 'Hola, Esteban. Mucho gusto, me dicen Puma. Oí que a vos te dicen Tero. Bienvenido a los Fieles de Plata.', en: 'Hello, Esteban. Pleased to meet you, they call me Puma. I hear they call you Tero. Welcome to Plata Flight.' },
      // el saludo se mudo a la linea de arriba; aca quedan las reglas
      { id: 'M01_3_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Primera regla: siempre pegado al agua, el radar de ellos no te ve. Hay que volar tan bajo que tenés que volver con sal en las alas. Segunda regla: no hay. Con la primera alcanza.', en: 'First rule: always hug the water, their radar can\'t see you. You fly so low you come back with salt on your wings. Second rule: there isn\'t one. The first is enough.' },
      { id: 'M01_3_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: 'Tercera regla: el mate lo cebo yo. Y si no volvés... te lo cebo igual. Pero solo. Cebar solo es tristísimo, así que volvé.', en: 'Third rule: I pour the mate. And if you don\'t come back... I\'ll pour it for you anyway. But alone. Pouring alone is the saddest thing there is, so come back.' },
      { id: 'M01_3_040', personaje: 'PICHÓN', cara: 'pichon_incomodo', hold: 0.6,
        es: '¿Siempre van a hacer estos chistes?', en: 'Are they always gonna make these jokes?' },
      { id: 'M01_3_050', personaje: 'VASCO', cara: 'vasco_neutro', hold: 2.0,
        accion: 'sin levantar la vista',
        es: 'Es la manera que tienen de rezar.', en: 'It\'s their way of praying.' },
    ],
  },
  M01_5B: {
    id: 'M01_5B', tipo: 'VN',
    titulo: 'LA CASADA', placa: 'm7_foto_frente', img: 'M01_5B',
    lineas: [
      // LA ESCENA SE EXPLICA SOLA O NO SE ENTIENDE. Antes el Gitano arrancaba diciendole al
      // Pichon que fuera a ver una foto, sin que nadie hubiera dicho donde estaban, de quien era
      // el locker ni por que habia una foto ahi. El jugador leia un chiste sin el chiste.
      { id: 'M01_5B_010', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'Media hora antes de salir de misión, en el vestuario, el Vasco cierra su locker rápidamente y se aparta. Se alcanza a ver la foto de una mujer.', en: 'Half an hour before the mission, in the locker room, Vasco quickly shuts his locker and steps away. You catch a glimpse of a woman\'s photo.' },
      { id: 'M01_5B_020', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        accion: 'lo ve mirando y le habla desde el otro lado del banco',
        es: 'Andá, mirala, Pichón. Está pegada adentro del locker.', en: 'Go on, look at her, Pichón. She\'s stuck inside the locker.' },
      { id: 'M01_5B_030', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'Una foto blanco y negro denota una bella mujer sonriente. Pichón se queda mirándola.', en: 'A black-and-white photo shows a beautiful smiling woman. Pichón stares at it.' },
      { id: 'M01_5B_040', personaje: 'PICHÓN', cara: 'pichon_ternura', hold: 1.5,
        accion: 'sin sacarle los ojos de encima',
        es: '...es hermosa.', en: '...she\'s beautiful.' },
      { id: 'M01_5B_050', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        es: 'Le decimos “La Casada”. No sabemos quién es, pero es seguro que ese minón tiene dueño.', en: 'We call her "The Married Woman". We don\'t know who she is, but a looker like that is definitely taken.' },
      { id: 'M01_5B_060', personaje: null, cara: null, hold: 2.0, tipo: 'NARRADOR',
        es: 'El Vasco se persigna, sube la escalerilla y no acota nada.', en: 'Vasco crosses himself, climbs the ladder and says nothing.' },
      { id: 'M01_5B_070', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        accion: 'se acerca al locker, junto a Pichón',
        es: 'Creíamos que era la mujer del Vasco. Pero él nunca dice nada… de nada.', en: 'We thought she was Vasco\'s wife. But he never says anything… about anything.' },
      { id: 'M01_5B_080', personaje: 'PICHÓN', cara: 'pichon_timido', hold: 1.5,
        es: '...es hermosa.', en: '...she\'s beautiful.' },
      { id: 'M01_5B_090', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        es: 'Debe ser algún amorío del pasado... Y ya debe estar casada... con alguien de poder. ', en: 'Must be some old flame... And she must be married by now... to someone powerful. ' },
      { id: 'M01_5B_100', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        es: 'Como un político... o un mafioso... o ambas.', en: 'Like a politician... or a mobster... or both.' },
      { id: 'M01_5B_110', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.6,
        es: 'Debe ser por eso que nunca habla. Además, se dice que tiene una historia compleja y tiene un hermano preso.', en: 'That must be why he never talks. Plus, they say he\'s got a complicated past and a brother in prison.' }, 
      { id: 'M01_5B_120', personaje: 'PICHÓN', cara: 'pichon_hablando', hold: 0.6,
        es: 'A mí me dijeron que él estuvo preso.', en: 'I heard he was the one in prison.' },
      { id: 'M01_5B_130', personaje: 'PUMA', cara: 'puma_neutro', hold: 0.6,
        es: 'A mí me dijeron que ustedes dos hablan mucho.', en: 'I heard you two talk a lot.' },
      { id: 'M01_5B_140', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0, 
        accion: 'Shhh, crrr... zkk',
        // M1_CAMBIOS 2 y 3: CORTA EL CHISTE y no autoriza la pista. La autorizacion se mudo a
        // `M01_PISTA`, despues del ritual — antes Condor daba pista aca y todavia venian el terito
        // y los cinco subiendo.
        es: 'Vuelo de adaptación autorizado. Favor de despegar en 15 minutos.', en: 'Familiarization flight authorized. Take off in 15 minutes.' },
    ],
  },
  // EL TERITO (GUION_3, M1). Es la raiz de tres sistemas y por eso no se puede caer: el gesto de
  // Tero de §9d (tocar el terito antes de subir, que se cobra en M14), la mecanica de las
  // estrellitas del Turco, y la referencia del asset del pajaro pintado en el fuselaje. Antes de
  // esta escena el terito aparecia por primera vez en M4, tocado por alguien, sin que nadie lo
  // hubiera nombrado nunca.
  M01_TERITO: {
    id: 'M01_TERITO', tipo: 'VN', titulo: 'SU PÁJARO', placa: 'linea_amanecer',
    lineas: [
      { id: 'M01_TERITO_010', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'En el fuselaje del avión de Esteban, bajo la cabina, hay pintura fresca: un terito chiquito recortado en blanco, de perfil, quieto y alerta. Cuello finito, pecho compacto, y la cresta larga barriendo hacia atrás desde la nuca. Al lado, en letras chicas, todavía húmedas: ESPOLA.', en: 'On the fuselage of Esteban\'s plane, below the cockpit, there\'s fresh paint: a little tero bird cut out in white, in profile, still and alert. Thin neck, compact chest, and the long crest sweeping back from the nape. Beside it, in small letters, still wet: ESPOLA.' },
      { id: 'M01_TERITO_020', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 1.0,
        accion: 'Toca la pintura fresca con un dedo.',
        es: '…¿Y esto?', en: '…And this?' },
      { id: 'M01_TERITO_030', personaje: 'EL TURCO', cara: 'turco_orgullo', hold: 1.5,
        accion: 'Sin darle importancia, acomodando la escalerilla.',
        es: 'Su pájaro, Teniente. Acá los aviones van con nombre.', en: 'Your bird, Lieutenant. Round here the planes carry names.' },
      { id: 'M01_TERITO_040', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0.8,
        accion: 'Mira los otros aviones.',
        es: '…¿Y el resto tienen estrellas?', en: '…And the rest have stars?' },
      { id: 'M01_TERITO_050', personaje: 'EL TURCO', cara: 'turco_explicando', hold: 0.8,
        es: 'Sí. Tengo la costumbre de pintarles una estrella a cada uno por cada vuelta.', en: 'Yep. I got the habit of painting each one a star for every trip back.' },
      // EL NOMBRE DEL VASCO (27/9): su avion se llama X, y la X la pinto EL, nadie mas. Se planta
      // aca, dicho en voz alta, para que el dorso de la foto de M7 ("Perdoname. X") se reconozca.
      // El Turco dice el hecho y no el porque: que la X es un beso no lo dice nadie, nunca (§9d).
      // "Fuera de las estrellas" no es relleno: la estrellita del C-214 que no se pinta en M7.
      { id: 'M01_TERITO_060', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 1.0,
        accion: 'Señala el avión de al lado, el más gastado de la fila.',
        es: '¿Y ése? ¿Una X?', en: 'And that one? An X?' },
      { id: 'M01_TERITO_070', personaje: 'EL TURCO', cara: 'turco_hablando', hold: 2.0,
        es: 'El Vasco nunca me dejó pintarle nada, fuera de las estrellas. La X se la pintó él solo. Y le puso así.', en: 'Vasco never let me paint him nothing, apart from the stars. The X he painted himself. And named it that.' },
      // el gesto del Turco: le habla al avion como a un caballo, y la ultima frase no es sobre el
      // avion. Nadie lo comenta, aca ni despues (§9d, la regla que hace que no sea cursi).
      { id: 'M01_TERITO_080', personaje: 'EL TURCO', cara: 'turco_ternura', hold: 3.0,
        accion: 'Golpea el fuselaje como a un caballo.',
        es: 'Traémela entera, Tero, eh. Y traete vos adentro, que la estrellita la pinto por vos, no por ella.', en: 'Bring her back in one piece, Tero, eh. And bring yourself back inside her, \'cause the little star I paint for you, not for her.' },
    ],
  },
  // EL RITUAL DE LOS CINCO (GUION_3 §3.11). SIN MUSICA Y SIN NARRACION: solo el ruido de la pista.
  // Cinco gestos distintos en diez segundos, y NADIE EXPLICA NINGUNO — ni aca ni despues. El
  // jugador los va a reconocer solo, mision tras mision, y recien en M14 va a entender que los
  // estuvo aprendiendo: alli el ritual vuelve, son tres, y esta roto.
  //
  // La unica voz de la escena es el Gitano, y ese es el chiste: en la escena donde no habla nadie,
  // el habla igual. De paso planta que le pone nombre al avion y se lo cambia en cada mision.
  M01_CINCO: {
    id: 'M01_CINCO', tipo: 'VN', titulo: 'EL RITUAL DE LOS CINCO', placa: 'linea_amanecer',
    lineas: [
      { id: 'M01_CINCO_010', personaje: null, cara: null, hold: 2.0, tipo: 'NARRADOR',
        es: 'Los cinco caminan hacia los aviones. No habla nadie.', en: 'The five walk toward the planes. Nobody speaks.' },
      { id: 'M01_CINCO_020', personaje: null, cara: null, hold: 2.0, tipo: 'NARRADOR',
        es: 'Puma no mira a nadie: da la vuelta al suyo y toca tres cosas, en orden, sin apurarse. Las mismas tres de hace veinte años.', en: 'Puma looks at no one: he walks around his plane and touches three things, in order, unhurried. The same three as twenty years ago.' },
      { id: 'M01_CINCO_030', personaje: null, cara: null, hold: 2.0, tipo: 'NARRADOR',
        es: 'El Vasco apoya la cruz que lleva al cuello contra el fuselaje, la deja dos segundos, se persigna y sube.', en: 'Vasco presses the cross he wears around his neck against the fuselage, holds it there two seconds, crosses himself and climbs in.' },
      { id: 'M01_CINCO_040', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 1.5,
        accion: 'Le señala su avión al Turco con el pulgar, y sube antes de que le contesten.',
        es: 'Turco, a ésta hoy le decimos «el Colectivo». Anotá.', en: 'Turco, today we call this one «the Bus». Write it down.' },
      { id: 'M01_CINCO_050', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'El Pichón no sube todavía: apoya la mano abierta en la chapa, al lado de la toma, con el motor ya girando. Se queda quieto, escuchando. Después mira al Turco y le hace que sí con la cabeza.', en: 'Pichón doesn\'t climb in yet: he rests his open hand on the metal skin, next to the intake, with the engine already turning. He stays still, listening. Then he looks at Turco and nods.' },
      { id: 'M01_CINCO_060', personaje: null, cara: null, hold: 2.0, tipo: 'NARRADOR',
        es: 'Tero se para un segundo delante del suyo. Estira dos dedos y toca el terito recién pintado. No dice nada.', en: 'Tero stops for a second in front of his. He reaches out two fingers and touches the freshly painted little tero. He says nothing.' },
      { id: 'M01_CINCO_070', personaje: null, cara: null, hold: 3.0, tipo: 'NARRADOR',
        es: 'El Turco los mira subir a los cinco desde atrás, con el trapo en el hombro. Cuando el último cierra la cúpula, le dice al avión más cercano algo que no se escucha.', en: 'Turco watches the five of them climb in from behind, rag on his shoulder. When the last one closes his canopy, he says something to the nearest plane that no one can hear.' },
    ],
  },
  // CONDOR CIERRA SIEMPRE (M1_CAMBIOS 3, regla de las catorce): la ultima voz antes de que el
  // jugador tome el control es la suya. Es la segunda mitad de la radio que antes cerraba `M01_5B`.
  M01_PISTA: {
    id: 'M01_PISTA', tipo: 'VN', titulo: 'PISTA DOS', placa: 'linea_amanecer',
    lineas: [
      { id: 'M01_PISTA_010', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0,
        es: 'Autorizada pista dos. Mantenerse rasante. Buen vuelo, muchachos.', en: 'Cleared runway two. Stay rasante. Good flight, boys.' },
    ],
  },
  M01_TARJETA: {
    id: 'M01_TARJETA', tipo: 'TARJETA',
    titulo: 'CON SAL EN LAS ALAS', capitulo: 1,
    lineas: [
      { id: 'M01_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: 'Mar abierto · Vuelo de adaptación', en: 'Open sea · Familiarization flight' },
      { id: 'M01_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Vuelo de adaptación sobre mar abierto. Aprender a volar al ras: cuanto más bajo, mejor.', en: 'OBJECTIVE · Familiarization flight over open sea. Learn to fly at sea level: the lower, the better.' },
    ],
  },
  M01_7: {
    id: 'M01_7', tipo: 'VN',
    titulo: 'TODOS VUELVEN', placa: 'linea_atardecer', img: 'M01_7',
    lineas: [
      { id: 'M01_7_010', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'La escuadrilla aterriza. Vuelven los cinco. El Turco va de avión en avión con un pincel finito y la lengua afuera: cinco estrellitas, una en cada uno.', en: 'The flight lands. All five come back. Turco goes from plane to plane with a fine brush and his tongue sticking out: five little stars, one on each.' },
      { id: 'M01_7_020', personaje: 'EL TURCO', cara: 'turco_ternura', hold: 0,
        es: 'Esta estrellita te pertenece. A vos, no al avión.', en: 'This little star belongs to you. To you, not the plane.' },
      { id: 'M01_7_030', personaje: null, cara: null, hold: 2.5, tipo: 'NARRADOR',
        es: 'Al menos por un ratito, esto parece una aventura.', en: 'For a little while at least, this feels like an adventure.' },
    ],
  },
  M01_9: {
    id: 'M01_9', tipo: 'TIERRA',
    titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta2_m1',
    lineas: [
      // EL CUERO DE OVEJA, no "un cacho de lana": es un objeto y vuelve en M12 tapando a Mateo
      // hasta el final. Tiene que ser reconocible desde aca.
      { id: 'M01_9_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: hoy conocí a un tipo, el cabo Correa. Correntino. Le dicen el Colorado. Me vio tiritando y me tiró un cuero de oveja sin decir nada — de una que carnearon los pibes acá, me dijo, con la lana para adentro. Abriga como estufa.', en: 'Dad: today I met a guy, Corporal Correa. From Corrientes. They call him Colorado. He saw me shivering and tossed me a sheepskin without a word — from one the guys butchered here, he told me, wool side in. It\'s warm as a stove.' },
      { id: 'M01_9_020', personaje: null, cara: null, hold: 0,
        es: 'Parece un poncho de oveja, pá: me lo pongo y quedo hecho un gaucho. Después me enseñó a armar el pozo mirando de dónde viene el viento. Tiene una hermana de mi edad allá en Corrientes y unos mates que te levantan de la tumba.', en: 'It\'s like a sheep poncho, Dad: I put it on and I look like a gaucho. Then he taught me to dig the foxhole by watching where the wind comes from. He\'s got a sister my age back in Corrientes and his mates could raise the dead.' },
      { id: 'M01_9_030', personaje: null, cara: null, hold: 0,
        es: 'No sé por qué, pero con él cerca tengo menos miedo. ¿Vos lo mandaste, no? No me mientas que te conozco, viejo. Gracias.', en: 'I don\'t know why, but with him around I\'m less scared. You sent him, didn\'t you? Don\'t lie to me, I know you, Dad. Thanks.' },
      // LA CAPA ES EL CUERO DE OVEJA. Lo que a Mateo lo abriga es lo que hace heroe al otro, y el
      // pibe lo dibuja sin darse cuenta de lo que esta diciendo. Nadie lo dice nunca.
      { id: 'M01_9_040', personaje: null, cara: null, hold: 0,
        es: 'Lo dibujé con capa, como un superhéroe, y abajo le puse "el Colorado". Te vas a reír cuando lo veas.', en: 'I drew him with a cape, like a superhero, and underneath I wrote "Colorado". You\'ll laugh when you see it.' },
      // DE DONDE SALE EL APODO, contado por la madre y de rebote. Cierra con P2_3_080, donde Norma
      // se lo cuenta a Mateo en la cocina: el pibe lo repite sin saber que el jugador ya lo oyo.
      { id: 'M01_9_050', personaje: null, cara: null, hold: 2.0,
        es: 'Anoche en el pozo los pibes hablaban de los viejos. Conté que el mío vuela y no me creían. Y me acordé de mamá, de cuando era chico y vos no estabas nunca: ella me contaba que en la Fuerza te dicen Tero desde antes de que yo naciera. Mateo.', en: 'Last night in the foxhole the guys were talking about their dads. I said mine flies and they didn\'t believe me. And I remembered Mom, from when I was little and you were never around: she told me that in the Air Force they\'ve called you Tero since before I was born. Mateo.' },
    ],
  },
  M02_1: {
    id: 'M02_1', tipo: 'VN', titulo: 'LA BRECHA', placa: 'linea_amanecer',
    lineas: [
      { id: 'M02_1_010', personaje: null, cara: null, hold: 1.5,
        es: 'Ellos tienen misiles que piensan solos, radares que ven de noche, Sea Harriers de última generación. Los Fieles tienen aviones con más horas que un colectivo del interior, bombas de otra década y coraje.', en: 'They have missiles that think for themselves, radars that see at night, state-of-the-art Sea Harriers. The Fieles have planes with more hours than a country bus, bombs from another decade, and guts.' },
      { id: 'M02_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.0,
        es: 'Ellos tienen la máquina. Nosotros tenemos las manos. Vamos a volar tan bajo que la máquina no va a poder creer que alguien esté tan loco. Esa incredulidad es toda nuestra ventaja.', en: 'They have the machine. We have the hands. We\'re going to fly so low the machine won\'t believe anyone could be that crazy. That disbelief is our whole advantage.' },
      { id: 'M02_1_030', personaje: 'ESTEBAN', cara: 'tero_preocupado', hold: 1.5,
        es: '¿Y alcanza?', en: 'And is that enough?' },
      // la pausa larga antes del "No" es la linea: contestar rapido lo volveria arenga
      { id: 'M02_1_040', personaje: 'PUMA', cara: 'puma_ceno', hold: 2.0,
        es: 'No, pero es lo que hay. Y lo que hay lo volamos con todo. Como en el potrero, si el rival tiene botines y vos estás descalzo, tenés que gambetear más pegado al piso.', en: 'No, but it\'s what we\'ve got. And what we\'ve got, we fly all out. Like on a dirt pitch: if the other side has boots and you\'re barefoot, you dribble closer to the ground.' },
    ],
  },
  M02_TARJETA: {
    id: 'M02_TARJETA', tipo: 'TARJETA',
    titulo: 'EL BAUTISMO DE FUEGO', capitulo: 2,
    lineas: [
      { id: 'M02_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '1 de mayo de 1982 · Costa', en: 'May 1, 1982 · Coast' },
      { id: 'M02_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Primera salida de verdad. Cruzar la costa y volver.', en: 'OBJECTIVE · First real sortie. Cross the coast and come back.' },
    ],
  },
  M02_5: {
    id: 'M02_5', tipo: 'VN',
    titulo: 'RASPADOS', placa: 'hangar_noche', img: 'M02_5',
    lineas: [
      { id: 'M02_5_010', personaje: null, cara: null, hold: 0,
        es: 'Vuelven todos, pero raspados. El Pichón aterriza con el avión agujereado y las manos temblándole.', en: 'They all come back, but scraped up. Pichón lands with his plane full of holes and his hands shaking.' },
      { id: 'M02_5_020', personaje: null, cara: null, hold: 0,
        es: 'El Turco lo abraza sin decir nada y se pasa la noche remendando chapa a la luz de un farol. A la mañana, el avión tiene los agujeros parchados y una estrellita nueva.', en: 'Turco hugs him without a word and spends the night patching metal by lantern light. By morning, the plane has its holes patched and a new little star.' },
      { id: 'M02_5_030', personaje: 'EL TURCO', cara: 'turco_hang_orgullo', hold: 0,
        es: '¿Ves? Esa no es del avión. Es tuya. Te la ganaste, changuito.', en: 'See? That one ain\'t the plane\'s. It\'s yours. You earned it, kiddo.' },
    ],
  },
  M02_8: {
    id: 'M02_8', tipo: 'TIERRA', titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta3_m2',
    lineas: [
      { id: 'M02_8_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: hoy comimos una vez. En todo el día. La comida está —la mandan del continente— pero nunca llega a nosotros. El Colorado me pasó la mitad de su lata, jurando que él ya había comido. Una mentira grande como una casa. Le escuché las tripas toda la noche.', en: 'Dad: today we ate once. All day. The food exists — they send it from the mainland — but it never reaches us. Colorado gave me half his can, swearing he\'d already eaten. A lie as big as a house. I heard his stomach growling all night.' },
      { id: 'M02_8_020', personaje: null, cara: null, hold: 0,
        es: 'Hay un subteniente, Bordón. Tiene su carpa custodiada y llena de cajas. Estamos convencidos de que son las raciones y demás cosas que nos mandan. Pero nadie dice nada acá. El que abre la boca, la pasa mal.', en: 'There\'s a second lieutenant, Bordón. He keeps his tent guarded and full of boxes. We\'re sure it\'s the rations and the other stuff they send us. But nobody says anything here. Whoever opens his mouth pays for it.' },
      { id: 'M02_8_030', personaje: null, cara: null, hold: 0,
        es: 'Igual, te cuento una linda: como prohibieron pasar música en inglés, la radio pasa rock nacional todo el día. Pasamos toda la noche con los pibes cantando en el pozo, pá. Tratábamos de distraernos, pero nos ganaron las ganas de llorar. Igualmente cantábamos.', en: 'Still, here\'s a nice one: since they banned playing music in English, the radio plays Argentine rock all day. We spent the whole night singing in the foxhole with the guys, Dad. We were trying to distract ourselves, but the urge to cry got the better of us. We kept singing anyway.' },
      { id: 'M02_8_040', personaje: null, cara: null, hold: 1.5,
        es: 'Unas ganas de comer el guiso de mamá... Apenas termine esto le pedimos que lo prepare. Anotalo vos también, que yo acá lo tengo escrito. Mateo.', en: 'I\'m dying for Mom\'s stew... As soon as this is over we ask her to make it. Write it down too, I\'ve got it written here. Mateo.' },
    ],
  },
  M04_1: {
    id: 'M04_1', tipo: 'VN', titulo: '4 DE MAYO', placa: 'linea_amanecer',
    lineas: [
      { id: 'M04_1_010', personaje: null, cara: null, hold: 1.5,
        es: 'El 4 de mayo de 1982, el mundo se enteró que la flota más poderosa podía sangrar. Un misil Exocet alcanzó al destructor británico HMS Sheffield.', en: 'On May 4, 1982, the world learned that the most powerful fleet could bleed. An Exocet missile struck the British destroyer HMS Sheffield.' },
      { id: 'M04_1_020', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.8,
        es: '¡Le dimos, muchachos! ¡Le dimos! ¡A la Royal Navy! ¡Que se enteren en Londres que acá abajo hay gente con huevos! ¡Vamos Argentina, CARAJO!', en: 'We got her, boys! We got her! The Royal Navy! Let them hear it in London that down here there are people with balls! Come on, Argentina, DAMN IT!' },
      { id: 'M04_1_030', personaje: 'PUMA', cara: 'puma_ceno', hold: 1.5,
        es: 'Veinte marinos, Gitano.', en: 'Twenty sailors, Gitano.' },
      // la caida de la sonrisa tiene su propia linea Y su propia cara: es el beat que enseña
      // en que registro esta parado el juego, y aplastarlo en la linea de arriba lo borraria
      { id: 'M04_1_040', personaje: 'GITANO', cara: 'gitano_risa_apagada', hold: 2.0,
        es: '...veinte marinos... veinte...', en: '...twenty sailors... twenty...' },
      { id: 'M04_1_050', personaje: 'PUMA', cara: 'puma_ceno', hold: 3.0,
        es: 'Del otro lado hay padres e hijos. Pibes iguales a nosotros que hoy no vuelven. Alegrate de que nosotros sí. Y guardá silencio por los que no.', en: 'On the other side there are fathers and sons. Kids just like us who won\'t come home today. Be glad we do. And keep quiet for the ones who don\'t.' },
    ],
  },
  M04_2: {
    id: 'M04_2', tipo: 'VN', titulo: 'LA GAMBETA', placa: 'linea_amanecer',
    lineas: [
      // LA PROFECIA. Se dice en voz baja y nadie la subraya — es el unico momento del juego que
      // mira mas alla de la guerra, y funciona porque el jugador sabe como termina.
      { id: 'M04_2_010', personaje: 'GITANO', cara: 'gitano_neutro', hold: 1.5,
        es: 'Algún día les vamos a ganar en algo que no mate a nadie. Algún pibe nuestro va a agarrar una pelota y los va a gambetear a todos, Puma. ¡A TODOS! Y ese día va a ser más grande que éste.', en: 'Someday we\'ll beat them at something that doesn\'t kill anybody. Some kid of ours is gonna grab a ball and dribble past every one of them, Puma. EVERY ONE! And that day will be bigger than this one.' },
      { id: 'M04_2_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 2.5,
        es: 'Ojalá la única guerra que nos quede sea esa.', en: 'I hope that\'s the only war we have left.' },
      // el terito: el gesto de Esteban antes de cada salida. No se explica nunca.
      { id: 'M04_2_030', personaje: null, cara: null, hold: 2.0,
        es: 'Camino a los aviones, Esteban se para un segundo delante del suyo, estira dos dedos y toca el terito. Luego sigue caminando.', en: 'On the way to the planes, Esteban stops for a second in front of his, reaches out two fingers and touches the little tero. Then he keeps walking.' },
    ],
  },
  M04_TARJETA: {
    id: 'M04_TARJETA', tipo: 'TARJETA',
    titulo: 'EL DÍA QUE SANGRÓ EL MAR', capitulo: 4,
    lineas: [
      { id: 'M04_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '4 de mayo de 1982 · HMS SHEFFIELD', en: 'May 4, 1982 · HMS SHEFFIELD' },
      { id: 'M04_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Atacar al destructor HMS Sheffield.', en: 'OBJECTIVE · Attack the destroyer HMS Sheffield.' },
    ],
  },
  M04_6: {
    id: 'M04_6', tipo: 'VN',
    titulo: 'PRIMERA GRAN VICTORIA', placa: 'linea_atardecer', img: 'M04_6',
    lineas: [
      { id: 'M04_6_010', personaje: null, cara: null, hold: 0,
        es: 'En la base hay abrazos, alguien descorcha algo. En la radio quedó grabado el pánico inglés: "Low level! Low level! Here they come again!"', en: 'At the base there are hugs, someone pops a cork. The radio recorded the British panic: "Low level! Low level! Here they come again!"' },
      { id: 'M04_6_020', personaje: null, cara: null, hold: 0,
        es: 'Puma se aparta y se queda mirando el mar, sin sonreír. Cuando Puma no sonríe, hay que preocuparse.', en: 'Puma steps away and stands staring at the sea, not smiling. When Puma doesn\'t smile, it\'s time to worry.' },
    ],
  },
  M04_8: {
    id: 'M04_8', tipo: 'TIERRA', titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta5_m4',
    lineas: [
      { id: 'M04_8_010', personaje: null, cara: null, hold: 0,
        es: '¡Viejo! Llegó la noticia del Sheffield y por primera vez vi a los pibes levantar la cabeza. El Colorado me apretó el hombro y me dijo "tu viejo anda ahí arriba, pibe. Seguro anda por ahí".', en: 'Dad! The news about the Sheffield came in and for the first time I saw the guys lift their heads. Colorado squeezed my shoulder and said "your old man\'s up there, kid. He\'s bound to be up there somewhere".' },
      { id: 'M04_8_020', personaje: null, cara: null, hold: 0,
        es: '¿Eras vos? Elijo creer que sí.', en: 'Was it you? I choose to believe it was.' },
      { id: 'M04_8_030', personaje: null, cara: null, hold: 0,
        es: 'Lo dibujé: un avioncito plateado y un barco enorme, y el avioncito gana. Salió medio chueco el barco. Los barcos son difíciles.', en: 'I drew it: a little silver plane and a huge ship, and the little plane wins. The ship came out kind of crooked. Ships are hard.' },
      // EL ANUNCIO. Desde aca, cada vuelo de Esteban es tambien el vuelo que Mateo no va a hacer.
      { id: 'M04_8_040', personaje: null, cara: null, hold: 0,
        es: 'Y te cuento algo que no te dije en la despedida porque me daba no sé qué: cuando salga de acá me anoto en la escuela de aviación, pá. Lo tengo decidido hace rato. Quiero volar con vos. Quiero que un día la escuadrilla sea "Aldao y Aldao" y que el Turco ese nos putee a los dos juntos.', en: 'And here\'s something I didn\'t tell you when we said goodbye because it felt weird: when I get out of here I\'m signing up for flight school, Dad. I decided ages ago. I want to fly with you. I want the flight to be "Aldao and Aldao" one day, and that Turco guy cursing us both out together.' },
      { id: 'M04_8_050', personaje: null, cara: null, hold: 2.0,
        es: 'Cuidate mucho. Volá bajo, como me enseñaste. Yo te espero acá, pegadito a la tierra. Mateo.', en: 'Take good care of yourself. Fly low, like you taught me. I\'ll wait for you here, hugging the ground. Mateo.' },
    ],
  },
  M04_HIST: {
    id: 'M04_HIST', tipo: 'VN',
    titulo: 'HMS SHEFFIELD · 4 MAYO 1982', placa: 'radio', img: 'M04_HIST',
    lineas: [
      { id: 'M04_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'Un Super Etendard de la Armada Argentina lanzó un misil Exocet que impactó el casco del destructor.', en: 'An Argentine Navy Super Etendard launched an Exocet missile that struck the destroyer\'s hull.' },
      { id: 'M04_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 20 tripulantes. El fuego obligó a abandonar el buque.', en: '20 crew members died. The fire forced them to abandon ship.' },
      { id: 'M04_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Fue el primer buque de guerra británico perdido en acción desde la Segunda Guerra Mundial... Y fuimos nosotros.', en: 'It was the first British warship lost in action since World War II... And it was us.' },
    ],
  },
  M05_1: {
    id: 'M05_1', tipo: 'VN',
    titulo: 'SAN CARLOS', placa: 'linea_amanecer', img: 'M05_1',
    lineas: [
      { id: 'M05_1_010', personaje: null, cara: null, hold: 0,
        es: 'Los británicos desembarcan. El estrecho se vuelve una trampa de fuego antiaéreo que los propios pilotos bautizan, con humor de velorio, el Callejón de las Bombas. Hay que entrar ahí. Todos los días.', en: 'The British land. The strait becomes a trap of anti-aircraft fire that the pilots themselves christen, with gallows humor, Bomb Alley. You have to go in there. Every day.' },
      { id: 'M05_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Muchachos... es la boca del lobo. Entramos, soltamos, salimos. Nadie se hace el héroe. Los héroes no llegan al mate de la tarde.', en: 'Boys... this is the wolf\'s mouth. We go in, we drop, we get out. Nobody plays hero. Heroes don\'t make it to afternoon mate.' },
    ],
  },
  M05_2: {
    id: 'M05_2', tipo: 'VN', titulo: 'POR EL HIJO DE ALGUIEN', placa: 'hangar_dia',
    lineas: [
      { id: 'M05_2_010', personaje: 'ESTEBAN', cara: 'tero_preocupado', hold: 1.5,
        es: 'Puma... mi hijo está en tierra. Cerca de ahí.', en: 'Puma... my son is on the ground. Near there.' },
      // LA FRASE QUE MATEO VA A CONTESTAR SIN SABERLO, en su carta de esta misma mision:
      // «el que cayó también era el hijo de alguien». Padre e hijo llegan a la misma frase por
      // caminos opuestos y ninguno se entera. NO SEPARAR ESTAS DOS ESCENAS.
      { id: 'M05_2_020', personaje: 'PUMA', cara: 'puma_ceno', hold: 2.5,
        es: 'Lo sé, Tero. Todos tenemos a alguien abajo. Cada barco que tocamos es una bomba menos cayéndole a los pibes. Todos nosotros volamos por ese hijo de alguien.', en: 'I know, Tero. We\'ve all got someone down there. Every ship we hit is one less bomb falling on the kids. We all fly for that somebody\'s son.' },
      { id: 'M05_2_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.8,
        accion: 'Acomodando la cabina para subirse al avión',
        es: '¿Vieron que hicieron un festival allá en Buenos Aires? Juntaron un montón de cosas para los pibes de las islas. Chocolates, cigarrillos, abrigo…', en: 'You hear they held a festival back in Buenos Aires? They collected a ton of stuff for the kids on the islands. Chocolates, cigarettes, warm clothes…' },
      { id: 'M05_2_040', personaje: 'VASCO', cara: 'vasco_neutro', hold: 0.6,
        es: '¿Y?', en: 'And?' },
      // el remate es lo que NO pasa: juntaron, y no llegó. Se dice cerrando la cupula, sin drama.
      { id: 'M05_2_050', personaje: 'GITANO', cara: 'gitano_ceno', hold: 2.0,
        es: 'Y nada. Eso digo. Juntaron.', en: 'And nothing. That\'s what I\'m saying. They collected.' },
      { id: 'M05_2_060', personaje: null, cara: null, hold: 2.5,
        es: 'Y atrás, sin que lo vea nadie, el Vasco apoya la cruz contra el fuselaje. La deja ahí dos segundos más de lo que la deja siempre.', en: 'And behind them, unseen by anyone, Vasco presses his cross against the fuselage. He leaves it there two seconds longer than he always does.' },
    ],
  },
  M05_TARJETA: {
    id: 'M05_TARJETA', tipo: 'TARJETA',
    titulo: 'EL CALLEJÓN DE LAS BOMBAS', capitulo: 5,
    lineas: [
      { id: 'M05_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '21 de mayo de 1982 · HMS ARDENT', en: 'May 21, 1982 · HMS ARDENT' },
      { id: 'M05_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Entrar al Callejón, soltar sobre la fragata HMS Ardent y salir.', en: 'OBJECTIVE · Enter the Alley, drop on the frigate HMS Ardent and get out.' },
    ],
  },
  M05_EPI: {
    id: 'M05_EPI', tipo: 'VN',
    titulo: 'EL PRECIO', placa: 'linea_atardecer', img: 'M05_EPI',
    lineas: [
      { id: 'M05_EPI_010', personaje: null, cara: null, hold: 0,
        es: 'El Ardent arde. Victoria. Pero el avión del Vasco vuelve rozando el mar, con el tren de aterrizaje colgando como una pata quebrada. Toca pista de milagro.', en: 'The Ardent burns. Victory. But Vasco\'s plane comes back skimming the sea, its landing gear dangling like a broken leg. It touches down by a miracle.' },
      { id: 'M05_EPI_020', personaje: null, cara: null, hold: 0,
        es: 'Esa noche nadie hace chistes. El Turco no pinta la estrellita del Vasco hasta el otro día, porque le temblaba el pulso.', en: 'That night nobody makes jokes. Turco doesn\'t paint Vasco\'s little star until the next day, because his hand was shaking.' },
    ],
  },
  M05_CARTA: {
    id: 'M05_CARTA', tipo: 'TIERRA', titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta6_m5',
    lineas: [
      { id: 'M05_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: hoy vi caer un avión nuestro a lo lejos. Recé para que no fueras vos y después me sentí una basura, porque el que cayó también era el hijo de alguien, el viejo de alguien.', en: 'Dad: today I saw one of our planes go down far away. I prayed it wasn\'t you and then I felt like garbage, because the one who went down was somebody\'s son too, somebody\'s dad.' },
      { id: 'M05_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'El Colorado me encontró llorando y no me dijo "sé hombre" ni ninguna de esas pavadas. Se sentó al lado mío en el barro y esperó que se me pase. Sabe esperar como nadie, debe ser de tanto pescar en el Paraná.', en: 'Colorado found me crying and didn\'t tell me "be a man" or any of that nonsense. He sat next to me in the mud and waited for it to pass. He knows how to wait like nobody else, must be from all that fishing on the Paraná.' },
      { id: 'M05_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'Bordón hizo estaquear a dos pibes por "robar" comida de las cajas. La comida es nuestra, pá. Uno era el jujeño de la radio. ¿Esto es la guerra? ¿O es otra cosa? Porque contra los ingleses todavía no disparé un tiro, pero contra el frío, el hambre y Bordón peleamos todos los días.', en: 'Bordón had two guys staked to the ground for "stealing" food from the boxes. The food is ours, Dad. One of them was the kid from Jujuy with the radio. Is this war? Or is it something else? Because I still haven\'t fired a shot at the English, but against the cold, the hunger and Bordón we fight every day.' },
      // EL HAMBRE EN CRUDO. La carta no pide lastima y por eso pega: lo cuenta como un trabajo.
      { id: 'M05_CARTA_040', personaje: null, cara: null, hold: 0,
        es: 'Anoche carneamos una oveja, pá. A escondidas, con el Colorado y dos más. La comimos hasta los huesos: los partimos con piedras para sacarles el caracú. Yo, que en casa le sacaba la grasa al churrasco. Nadie hizo un chiste ni pidió perdón. Lo hicimos rápido y en silencio, como un trabajo.', en: 'Last night we butchered a sheep, Dad. In secret, with Colorado and two others. We ate it down to the bones: we cracked them with rocks to get the marrow out. Me, who at home used to cut the fat off my steak. Nobody made a joke or said sorry. We did it fast and in silence, like a job.' },
      { id: 'M05_CARTA_050', personaje: null, cara: null, hold: 2.5,
        es: 'No sé qué me da más miedo, pá: el hambre, o en lo que me estoy convirtiendo aguantándola. Mateo.', en: 'I don\'t know what scares me more, Dad: the hunger, or what I\'m turning into putting up with it. Mateo.' },
    ],
  },
  M05_HIST: {
    id: 'M05_HIST', tipo: 'VN',
    titulo: 'HMS ARDENT · 21 MAYO 1982', placa: 'radio', img: 'M05_HIST',
    lineas: [
      { id: 'M05_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'La fragata HMS Ardent fue atacada en oleadas sucesivas mientras cubría el desembarco en San Carlos.', en: 'The frigate HMS Ardent was attacked in successive waves while covering the landing at San Carlos.' },
      { id: 'M05_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 22 tripulantes. Se hundió al día siguiente.', en: '22 crew members died. She sank the following day.' },
      { id: 'M05_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Su comandante fue el último en abandonarla.', en: 'Her commander was the last to leave her.' },
    ],
  },
  M06_1: {
    id: 'M06_1', tipo: 'VN',
    titulo: 'LAS BOMBAS QUE NO DESPIERTAN', placa: 'linea_amanecer', img: 'M06_1',
    lineas: [
      { id: 'M06_1_010', personaje: null, cara: null, hold: 0,
        es: 'Muchas bombas argentinas no explotan: se lanzan TAN bajo que no llegan a armarse en el aire. La espoleta necesita caída, y los pilotos no pueden dársela sin regalarse.', en: 'Many Argentine bombs don\'t explode: they\'re dropped SO low they don\'t have time to arm in the air. The fuze needs a fall, and the pilots can\'t give it one without giving themselves away.' },
      { id: 'M06_1_020', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: '¿A ver si entendí? Le pegó. Le pegó BIEN. En el medio del casco... ¿Y no explota?', en: 'Let me get this straight. It hit. It hit GOOD. Right in the middle of the hull... And it doesn\'t explode?' },
      { id: 'M06_1_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Para que arme la bomba, tenés que soltarla más alto. Y si la soltás más alto, te bajan a vos.', en: 'For the bomb to arm, you have to release it higher. And if you release it higher, they shoot you down.' },
      { id: 'M06_1_040', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        accion: 'Mirando la bomba bajo el ala.',
        es: 'Es como el sapito. La piedra va tan pegada al agua que no se hunde. El problema es que nosotros necesitamos que se hunda.', en: 'It\'s like skipping stones. The stone goes so close to the water it doesn\'t sink. Problem is, we need it to sink.' },
    ],
  },
  M06_2: {
    id: 'M06_2', tipo: 'VN',
    titulo: 'EL CHISTE DE SIEMPRE', placa: 'hangar_dia', img: 'M06_2',
    lineas: [
      { id: 'M06_2_010', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: 'Entonces, elijo pegarle y volver a cebar el mate. Que la bomba haga lo que pueda. Y si no vuelvo... Mandale un saludo a tu casada de mi parte, Vasco.', en: 'Then I choose to hit it and come back to pour the mate. Let the bomb do what it can. And if I don\'t come back... Say hi to your married woman for me, Vasco.' },
      { id: 'M06_2_020', personaje: 'VASCO', cara: 'vasco_neutro', hold: 0,
        accion: 'Sacude la cabeza, por primera vez casi riéndose.',
        es: '...cerrá la boca, cordobés.', en: '...shut your mouth, cordobés.' },
    ],
  },
  M06_TARJETA: {
    id: 'M06_TARJETA', tipo: 'TARJETA',
    titulo: 'LA BOMBA QUE NO DESPERTÓ', capitulo: 6,
    lineas: [
      { id: 'M06_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '23 de mayo de 1982 · HMS ANTELOPE', en: 'May 23, 1982 · HMS ANTELOPE' },
      { id: 'M06_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Pegarle al HMS Antelope sabiendo que la bomba puede no armarse.', en: 'OBJECTIVE · Hit HMS Antelope knowing the bomb might not arm.' },
    ],
  },
  M06_EPI: {
    id: 'M06_EPI', tipo: 'VN',
    titulo: 'EL DE ALLÁ TAMBIÉN', placa: 'linea_atardecer', img: 'M06_EPI',
    lineas: [
      { id: 'M06_EPI_010', personaje: null, cara: null, hold: 0,
        es: 'El barco inglés Antelope, explota durante la noche. Una bomba dormida despierta mientras un artificiero británico intentaba desactivarla.', en: 'The British ship Antelope explodes during the night. A sleeping bomb wakes up while a British bomb disposal expert was trying to defuse it.' },
      { id: 'M06_EPI_020', personaje: null, cara: null, hold: 0,
        es: 'Del otro lado, un hombre murió tratando de salvar a los suyos.', en: 'On the other side, a man died trying to save his own.' },
      { id: 'M06_EPI_030', personaje: 'VASCO', cara: 'vasco_neutro', hold: 0,
        accion: 'Mirando el lejano resplandor, casi murmurando.',
        es: 'Que Dios lo tenga en la gloria. Al de allá también.', en: 'May God keep him in glory. The one over there too.' },
    ],
  },
  M06_CHANCHA: {
    id: 'M06_CHANCHA', tipo: 'VN',
    titulo: 'LA CHANCHA', placa: 'hangar_noche', img: 'M06_CHANCHA',
    lineas: [
      { id: 'M06_CHANCHA_010', personaje: null, cara: null, hold: 0,
        es: 'En el regreso, a Gitano no le cierra la cuenta de combustible. Viento de frente, tanque picado, la aguja bajando.', en: 'On the way back, Gitano\'s fuel math doesn\'t add up. Headwind, a holed tank, the needle dropping.' },
      { id: 'M06_CHANCHA_020', personaje: 'GITANO', cara: 'gitano_panico', hold: 0,
        accion: 'Por primera vez sin humor.',
        es: 'Muchachos... no me da eh... No me da el combustible.', en: 'Boys... it\'s not gonna make it, eh... I don\'t have the fuel.' },
      { id: 'M06_CHANCHA_030', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0,
        es: 'Plata 2, mantenga rumbo. La Chancha va a buscarlo.', en: 'Plata 2, hold your heading. La Chancha is coming for you.' },
      { id: 'M06_CHANCHA_040', personaje: null, cara: null, hold: 0,
        es: 'Y de la nada, de noche y a metros del mar, aparece la Chancha: el Hércules reabastecedor de combustible. La manguera se conecta en el aire al avión del Gitano.', en: 'And out of nowhere, at night and meters above the sea, la Chancha appears: the Hercules tanker. The hose connects in midair to Gitano\'s plane.' },
      { id: 'M06_CHANCHA_050', personaje: 'LA CHANCHA', cara: 'chancha_cab_sonrisa', hold: 0,
        es: 'Tranquilo, cordobés. La Chancha no abandona. Servite.', en: 'Easy, cordobés. La Chancha doesn\'t abandon anyone. Help yourself.' },
      { id: 'M06_CHANCHA_060', personaje: 'GITANO', cara: 'gitano_llorando', hold: 0,
        accion: 'Con los ojos llorosos y la voz quebrada',
        es: 'Cuando volvamos me vuelvo vegetariano en tu honor.', en: 'When we get back I\'m going vegetarian in your honor.' },
      // M6-04: EL SEGUNDO MOVIMIENTO, que es donde pasa lo importante. La Chancha NO SE DESCONECTA:
      // aguanta el antiaereo con la manguera puesta hasta que el Gitano termina de cargar. La
      // maquina hace lo que hace un ser querido — se pone adelante — y por eso se rompe.
      { id: 'M06_CHANCHA_070', personaje: null, cara: null, hold: 1.5,
        es: 'Y entonces, con la manguera todavía conectada, la costa los ilumina: un reflector, y enseguida el fuego antiaéreo.', en: 'And then, with the hose still connected, the coast lights them up: a searchlight, and right after, anti-aircraft fire.' },
      { id: 'M06_CHANCHA_080', personaje: null, cara: null, hold: 3.0,
        es: 'La Chancha no se desconecta. Aguanta, enorme y lenta, hasta que el Gitano termina de cargar. Recién ahí rompe: un impacto le arranca un pedazo de ala. Se va al oeste, tosiendo, escoltada por los insultos de amor del Gitano.', en: 'La Chancha doesn\'t disconnect. She holds on, huge and slow, until Gitano finishes refueling. Only then does she break away: a hit tears off a piece of her wing. She heads west, coughing, escorted by Gitano\'s loving insults.' },
      // M6-05: el epilogo del epilogo. De aca sale `chancha: false` en m7 y m8 (data/missions.js),
      // y de aca sale el «sin Chancha no hay nafta de vuelta» de M13. El Gitano lo sabe mejor que
      // nadie: se rompio por el.
      { id: 'M06_CHANCHA_090', personaje: null, cara: null, hold: 2.5,
        es: 'En la base, la Chancha llegó. Está rota. Los mecánicos la rodean como a un animal herido. El Turco le pasa la mano por el ala agujereada y no dice nada.', en: 'At the base, la Chancha made it. She\'s wrecked. The mechanics surround her like a wounded animal. Turco runs his hand over the holed wing and says nothing.' },
      { id: 'M06_CHANCHA_100', personaje: null, cara: null, hold: 3.0,
        es: 'Desde esta noche vuela corto. Sirve para trabajos cerca. No baja más al sur.', en: 'From tonight on she flies short. Good for jobs nearby. She doesn\'t come south anymore.' },
    ],
  },
  M06_CARTA: {
    id: 'M06_CARTA', tipo: 'TIERRA',
    titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta7_m6',
    lineas: [
      { id: 'M06_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: ¿es verdad que allá hicieron un festival para juntar cosas para nosotros? Porque acá no llegó ni un chocolate. Ah, sí. Llegó una revista que decía "Estamos ganando". ¿Ganando?', en: 'Dad: is it true they held a festival back there to collect things for us? Because not even one chocolate got here. Oh, right. A magazine got here that said "We\'re winning". Winning?' },
      { id: 'M06_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Cambiando de tema, el Colorado me mostró la foto de la hermana, toda gastada de tanto mirarla. "Cuando volvamos, te la presento", me dijo. Me reí, pá. Hacía días que no me reía.', en: 'Changing the subject, Colorado showed me his sister\'s photo, all worn out from looking at it so much. "When we get back, I\'ll introduce you," he said. I laughed, Dad. I hadn\'t laughed in days.' },
      { id: 'M06_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'Le pedí que cuando termine esto venga a casa. Hacemos un asado en el fondo, vos contando las mentiras de aviador, y él contando mentiras de pescador. Tengo un amigo, pá. En el peor lugar del mundo, tengo un amigo. Mateo.', en: 'I asked him to come home with me when this is over. We\'ll have an asado out back, you telling your pilot lies and him telling his fisherman lies. I have a friend, Dad. In the worst place in the world, I have a friend. Mateo.' },
    ],
  },
  M06_HIST: {
    id: 'M06_HIST', tipo: 'VN',
    titulo: 'HMS ANTELOPE · 23 MAYO 1982', placa: 'radio', img: 'M06_HIST',
    lineas: [
      { id: 'M06_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'Dos bombas impactaron la fragata HMS Antelope, pero no detonaron.', en: 'Two bombs struck the frigate HMS Antelope, but did not detonate.' },
      { id: 'M06_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Al intentar desactivar una, la bomba estalló. Murió el artificiero James Prescott.', en: 'While trying to defuse one, the bomb exploded. Bomb disposal expert James Prescott was killed.' },
      { id: 'M06_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'El incendio llegó a la santabárbara y el buque se partió en dos. Su silueta ardiendo se volvió una de las imágenes del conflicto.', en: 'The fire reached the magazine and the ship broke in two. Her burning silhouette became one of the images of the conflict.' },
    ],
  },
  M07_1: {
    id: 'M07_1', tipo: 'VN',
    titulo: 'FIESTA PATRIA', placa: 'linea_amanecer', img: 'M07_1',
    lineas: [
      { id: 'M07_1_010', personaje: null, cara: null, hold: 0,
        es: 'En la base alguien consiguió pastelitos, Dios sabe cómo, y el Turco preparó chocolate caliente en un tacho de aceite lavado. Hoy un barco cae de regalo para un país que allá lejos ni sabe sus nombres.', en: 'At the base someone got hold of pastelitos, God knows how, and Turco made hot chocolate in a washed-out oil drum. Today a ship goes down as a gift for a country that, far away, doesn\'t even know their names.' },
      { id: 'M07_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Hoy es 25, muchachos. Hoy le dedicamos uno a la Patria.', en: 'Today\'s the 25th, boys. Today we dedicate one to the Homeland.' },
      { id: 'M07_1_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: 'A la Patria patria, ¿eh? La de los pibes y los pastelitos. No a la de los despachos, que esos se consigan su propio barco.', en: 'To the real Homeland, eh? The one of the kids and the pastelitos. Not the one in the offices, they can get their own ship.' },
    ],
  },
  // LAS ESPAÑOLAS (pedido del autor 29/9: las BRP "con espoletas modificadas, hay que agregarlo al
  // guion"). Es la bisagra de data/bombas.js: hasta M6 se vuela con MK-17 —inglesas, que casi nunca
  // explotan—; desde hoy, 25 de mayo, con BRP-250 españolas y la espoleta rehecha. Va ANTES del
  // Vasco a proposito: el dia de moral mas alta del juego tambien es el dia en que las bombas andan.
  M07_ESPOLETAS: {
    id: 'M07_ESPOLETAS', tipo: 'VN',
    titulo: 'LAS ESPAÑOLAS', placa: 'hangar_dia',
    lineas: [
      { id: 'M07_ESPOLETAS_010', personaje: null, cara: null, hold: 1.2,
        es: 'En la plataforma hay bombas nuevas. Más chicas que las de siempre, con la punta pintada y una inscripción en el costado que no es de acá.', en: 'There are new bombs on the apron. Smaller than the usual ones, with a painted tip and an inscription on the side that isn\'t from around here.' },
      { id: 'M07_ESPOLETAS_020', personaje: 'EL TURCO', cara: 'turco_hang_explicando', hold: 0.8,
        es: 'BRP, doscientos cincuenta kilos. Españolas. Las espoletas se las rehicieron en dos semanas, chango: arman al segundo y esperan adentro del barco.', en: 'BRP, two hundred fifty kilos. Spanish. They redid the fuzes in two weeks, kid: they arm in a second and wait till they\'re inside the ship.' },
      { id: 'M07_ESPOLETAS_030', personaje: 'PICHÓN', cara: 'pichon_orgullo', hold: 0.6,
        es: 'Ya no importa que la suelten al ras. Pega, entra, y revienta adentro.', en: 'It doesn\'t matter anymore if you drop it right on the deck. It hits, goes in, and blows up inside.' },
      { id: 'M07_ESPOLETAS_040', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.4,
        es: '¿Y las Bombolas? ¿Las MK-17 inglesas?', en: 'And the Bombolas? The British MK-17s?' },
      { id: 'M07_ESPOLETAS_050', personaje: 'EL TURCO', cara: 'turco_hang_cansado', hold: 1.0,
        es: 'Al depósito. Quinientos kilos de fierro inglés que no quiere explotar contra los ingleses.', en: 'To the depot. Five hundred kilos of English iron that won\'t explode against the English.' },
      { id: 'M07_ESPOLETAS_060', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Entonces hoy no hay excusa. Si le pegamos, se hunde.', en: 'Then today there\'s no excuse. If we hit it, it sinks.' },
    ],
  },
  M07_2: {
    id: 'M07_2', tipo: 'VN',
    titulo: 'EL VASCO HABLA', placa: 'vestuario', img: 'M07_2',
    lineas: [
      // SE LO ESCUCHA HABLAR DE MAS, no se cuenta que hablo de mas. Y la anecdota NO SE TERMINA:
      // el «¿vos estas bien?» cae en la mitad de la frase, que es donde se nota.
      { id: 'M07_2_010', personaje: null, cara: null, hold: 1.2,
        es: 'El Vasco habla más que en las cinco misiones anteriores juntas. Del chocolate, del frío, de una anécdota de la escuela de aviación que nadie le pidió.', en: 'Vasco talks more than in the five previous missions put together. About the chocolate, the cold, a flight school story nobody asked for.' },
      { id: 'M07_2_020', personaje: 'VASCO', cara: 'vasco_neutro', hold: 0.4,
        es: '…y el tipo me hace repetir el aterrizaje cuatro veces. Cuatro. Yo tenía diecinueve años y—', en: '…and the guy makes me repeat the landing four times. Four. I was nineteen and—' },
      { id: 'M07_2_030', personaje: 'GITANO', cara: 'gitano_sorprendido', hold: 0,
        accion: 'Escuchando sorprendido.',
        es: ' Vasco. ¿Vos estás bien?', en: ' Vasco. Are you okay?' },
      { id: 'M07_2_040', personaje: 'VASCO', cara: 'vasco_sonrisa', hold: 0,
        accion: 'Se queda pensando la respuesta demasiado tiempo',
        es: 'Sí, ¿por? Se te enfría el chocolate.', en: 'Yeah, why? Your chocolate\'s getting cold.' },
      // EL GESTO DEL VASCO POR ULTIMA VEZ (§9d). Va como CUADRO y no como linea de narrador: la
      // idea es que el jugador MIRE la cruz, no que lea que el Vasco la beso. Mismo recurso que el
      // dorso de la foto. Nadie lo ve dentro de la ficcion, y nadie lo comenta nunca.
      { id: 'M07_2_050', personaje: null, cara: null, hold: 3.5,
        tipo: 'CUADRO', img: 'M7_CRUZ',
        es: 'Camino al avión hace lo de siempre: apoya la cruz en el fuselaje, la deja dos segundos, se persigna. Lo que no ve nadie es que esta vez, antes de guardarla, la besa.', en: 'On the way to the plane he does the usual: presses the cross to the fuselage, holds it two seconds, crosses himself. What nobody sees is that this time, before putting it away, he kisses it.' },
    ],
  },
  M07_TARJETA: {
    id: 'M07_TARJETA', tipo: 'TARJETA',
    titulo: 'PASTELITOS', capitulo: 7,
    lineas: [
      { id: 'M07_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '25 de mayo de 1982 · HMS COVENTRY', en: 'May 25, 1982 · HMS COVENTRY' },
      { id: 'M07_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Hundir el destructor HMS Coventry.', en: 'OBJECTIVE · Sink the destroyer HMS Coventry.' },
    ],
  },
  M07_EPI: {
    id: 'M07_EPI', tipo: 'VN',
    titulo: 'LA SALIDA DEL BLANCO', placa: 'linea_noche', img: 'M07_EPI',
    lineas: [
      { id: 'M07_EPI_010', personaje: null, cara: null, hold: 0,
        es: 'El Coventry cae. En la salida, un Sea Harrier engancha al Vasco. Lo tenés al lado. Lo ves. No podés hacer nada.', en: 'The Coventry goes down. On the way out, a Sea Harrier catches Vasco. He\'s right beside you. You see him. You can\'t do anything.' },
      { id: 'M07_EPI_020', personaje: 'GITANO', cara: 'gitano_piloto_gritando', hold: 0,
        es: '¡Vasco! ¡Eyectate! ¡SALTÁ, VASCO, SALTÁ!', en: 'Vasco! Eject! JUMP, VASCO, JUMP!' },
      { id: 'M07_EPI_030', personaje: 'VASCO', cara: 'vasco_piloto', hold: 0,
        accion: 'Un ruido corto, el sonido de alguien que va a decir algo y no llega. Estática.',
        es: '...', en: '...' },
      { id: 'M07_EPI_040', personaje: null, cara: null, hold: 4.0,
        es: 'Silencio total. Cuatro aviones donde había cinco.', en: 'Total silence. Four planes where there were five.' },
      { id: 'M07_EPI_050', personaje: 'PUMA', cara: 'puma_piloto_triste', hold: 0,
        accion: 'Se le quiebra la voz.',
        es: 'Hm... Plata Fiel... a casa. Volvemos a casa.', en: 'Hm... Plata Flight... home. We\'re going home.' },
      // EL COBRO DE LAS CINCO ESTRELLITAS DE M1. El jugador vio al Turco pintarlas con la lengua
      // afuera; ahora ve el tarrito abierto y a nadie pintando. No se subraya.
      { id: 'M07_EPI_060', personaje: null, cara: null, hold: 4.0,
        es: 'En la base, el Turco agarra el pincel. Lo deja. Hay una estrellita que hoy no se pinta. El tarrito queda abierto toda la noche.', en: 'At the base, Turco picks up the brush. Puts it down. There\'s a little star that doesn\'t get painted today. The paint can stays open all night.' },
    ],
  },
  M07_LOCKER1: {
    id: 'M07_LOCKER1', tipo: 'VN',
    titulo: 'EL LOCKER', placa: 'm13_carta_locker', img: 'M07_LOCKER1',
    lineas: [
      { id: 'M07_LOCKER1_010', personaje: null, cara: null, hold: 0,
        es: 'Esa noche el Turco junta las cosas del Vasco en una caja de cartón. Solo, sin que nadie se lo pida. En la puerta del locker, la foto de siempre: la que vieron mil veces.', en: 'That night Turco gathers Vasco\'s things into a cardboard box. Alone, without anyone asking. On the locker door, the same old photo: the one they\'d seen a thousand times.' },
      { id: 'M07_LOCKER1_020', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        accion: 'Se acerca triste.',
        es: 'La casada... Turco, dejámela ver una última vez.', en: 'The married woman... Turco, let me see her one last time.' },
      { id: 'M07_LOCKER1_030', personaje: null, cara: null, hold: 0,
        es: 'El Turco la despega con un cuidado de cirujano. Y al ir a envolverla en el pañuelo, la da vuelta.', en: 'Turco peels it off with a surgeon\'s care. And as he goes to wrap it in the handkerchief, he turns it over.' },
    ],
  },
  M07_LOCKER2: {
    id: 'M07_LOCKER2', tipo: 'VN',
    titulo: 'EL DORSO', placa: 'm7_foto_dorso', img: 'M07_LOCKER2',
    lineas: [
      { id: 'M07_LOCKER2_010', personaje: null, cara: null, hold: 0,
        es: 'Rosa Elena Arrieta. 1926 – 1961. "Te amo, mamá. Perdoname. X"', en: 'Rosa Elena Arrieta. 1926 – 1961. "I love you, Mom. Forgive me. X"' },
      // EL DORSO DE LA FOTO: la imagen ES el contenido, asi que esta linea sola cambia de registro
      // a CUADRO sin cortar la escena. Venia de M07_LOCKER, el fixture de aceptacion.
      { id: 'M07_LOCKER2_020', personaje: null, cara: null, hold: 2.5,
        tipo: 'CUADRO', img: 'M7_FOTO_DORSO',
        es: 'La da vuelta. Nada más que eso.', en: 'He turns it over. Nothing more than that.' },
      { id: 'M07_LOCKER2_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        accion: 'Mira la foto y murmura', 
        es: 'Sesenta y uno.', en: 'Sixty-one.' },
      { id: 'M07_LOCKER2_040', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        es: 'El Vasco tenía... ¿quince?', en: 'Vasco was... fifteen?' },
      { id: 'M07_LOCKER2_050', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        accion: 'Se le quiebra la voz.',
        es: 'Toda la guerra lo cargamos con la morocha esta. Toda la guerra, Turco. Y resulta que no sólo está muerta, sino que era la vieja... ¡La vieja! Y el tipo nunca dijo nada. Nos dejó reír. Nos regaló el chiste para que tuviéramos de qué reírnos.', en: 'The whole war we teased him about this brunette. The whole war, Turco. And it turns out she\'s not only dead, she was his mom... His mom! And the guy never said a thing. He let us laugh. He gave us the joke so we\'d have something to laugh about.' },
      { id: 'M07_LOCKER2_060', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: '¿Y el "perdoname"? ¿Perdoname de qué?', en: 'And the "forgive me"? Forgive him for what?' },
      { id: 'M07_LOCKER2_070', personaje: null, cara: null, tipo: 'NARRADOR', hold: 0,
        es: 'Todos se mantienen en silencio.', en: 'Everyone stays silent.' },
      { id: 'M07_LOCKER2_080', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: 'Che, Puma. Vos que lo conocías de antes. Lo del puerto, lo del hermano preso… ¿era verdad algo de eso?', en: 'Hey, Puma. You knew him from before. The thing about the port, the brother in prison… was any of that true?' },
      { id: 'M07_LOCKER2_090', personaje: 'PUMA', cara: 'puma_espaldas', hold: 0,
        es: 'No sé, Facundo.', en: 'I don\'t know, Facundo.' },
      { id: 'M07_LOCKER2_100', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: '¿Cómo que no sabés?', en: 'What do you mean you don\'t know?' },
      { id: 'M07_LOCKER2_110', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        accion: 'Mientras mira la foto.',
        es: 'No sé. Nunca se lo pregunté. Un tipo que volaba como él no me tiene que explicar de dónde vino. Y ya nunca lo sabremos.', en: 'I don\'t know. I never asked him. A guy who flew like him doesn\'t have to explain where he came from. And now we\'ll never know.' },
      { id: 'M07_LOCKER2_120', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: 'Tres años le cebé mate a ese culiao. Tres años, desde que éramos unos giles en la escuela de aviación. Y nunca me dijo ni de qué cuadro era. Ni de qué cuadro era, Turco.', en: 'Three years I poured mate for that bastard. Three years, since we were a bunch of idiots at flight school. And he never even told me what team he supported. Not even what team, Turco.' },
     
      { id: 'M07_LOCKER2_130', personaje: 'EL TURCO', cara: 'turco_aguanta_llanto', hold: 0,
        accion: 'Guarda la foto en el bolsillo del mameluco y murmura.',
        es: 'Me la quedo hasta que vuelva donde pertenece. Señora: su hijo fue el mejor de todos nosotros.', en: 'I\'ll keep it till it goes back where it belongs. Ma\'am: your son was the best of all of us.' },
    ],
  },
  M07_CARTA: {
    id: 'M07_CARTA', tipo: 'TIERRA',
    titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta8_m7',
    lineas: [
      { id: 'M07_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: perdí a alguien hoy. Ramírez, el jujeño de la radio. Tenía dieciocho, como yo. Estábamos hablando de lo qué íbamos a comer primero al volver. Yo le dije milanesas, y en la mitad de la palabra "tamales" dejó de existir. Así de rápido, pá. De la nada.', en: 'Dad: I lost someone today. Ramírez, the kid from Jujuy with the radio. He was eighteen, like me. We were talking about what we\'d eat first when we got back. I said milanesas, and halfway through the word "tamales" he stopped existing. That fast, Dad. Out of nowhere.' },
      { id: 'M07_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Nadie nos preparó para esto, viejo. Ni terminamos la etapa de instrucción básica, pá. Aprendí a marchar y a tender la cama. No a que el de al lado se apague en la mitad de una palabra.', en: 'Nobody prepared us for this, Dad. We didn\'t even finish basic training. I learned to march and make my bed. Not for the guy next to me to go out halfway through a word.' },
      { id: 'M07_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'El Colorado me dijo "llorá todo hoy, pibe, que mañana no va a haber tiempo". Lloré todo, viejo.', en: 'Colorado told me "cry it all out today, kid, \'cause tomorrow there won\'t be time". I cried it all out, Dad.' },
      { id: 'M07_CARTA_040', personaje: null, cara: null, hold: 0,
        es: '¿Vos también perdés gente ahí arriba? ¿Cómo se hace? Ya sé que no me vas a contestar. Igual te lo pregunto. A alguien se lo tengo que preguntar.', en: 'Do you lose people up there too? How do you do it? I know you won\'t answer me. I\'m asking anyway. I have to ask someone.' },
      { id: 'M07_CARTA_050', personaje: null, cara: null, hold: 0,
        es: 'En el cuaderno dibujé la radio del jujeño sola en el pozo. No me salió dibujar más nada hoy. Mateo.', en: 'In the notebook I drew the Jujuy kid\'s radio alone in the foxhole. I couldn\'t draw anything else today. Mateo.' },
    ],
  },
  M07_HIST: {
    id: 'M07_HIST', tipo: 'VN',
    titulo: 'HMS COVENTRY · 25 MAYO 1982', placa: 'radio', img: 'M07_HIST',
    lineas: [
      { id: 'M07_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'A-4 Skyhawk de la Fuerza Aérea Argentina atacaron volando tan bajo que el radar no lograba separarlos de la costa.', en: 'Argentine Air Force A-4 Skyhawks attacked flying so low the radar couldn\'t separate them from the coastline.' },
      { id: 'M07_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Tres bombas impactaron sobre la línea de flotación. Murieron 19 tripulantes.', en: 'Three bombs struck along the waterline. 19 crew members died.' },
      { id: 'M07_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'El destructor volcó y se hundió en menos de veinte minutos.', en: 'The destroyer capsized and sank in less than twenty minutes.' },
    ],
  },
  M08_1: {
    id: 'M08_1', tipo: 'VN',
    titulo: 'EL DUELO NO ESPERA', placa: 'linea_amanecer', img: 'M08_1',
    lineas: [
      { id: 'M08_1_010', personaje: null, cara: null, hold: 0,
        es: 'La escuadrilla está de duelo, pero la guerra no espera a que termines de llorar. El Atlantic Conveyor trae los helicópteros pesados que le cambian la logística a los británicos. Hundirlo es obligarlos a cruzar las islas a pie.', en: 'The flight is in mourning, but the war doesn\'t wait for you to finish crying. The Atlantic Conveyor is carrying the heavy helicopters that change the logistics for the British. Sinking it means forcing them to cross the islands on foot.' },
      { id: 'M08_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Por el Vasco. Sin gritos, sin euforia. Lo hacemos y volvemos. Todos. ¿Me oyeron? Todos.', en: 'For Vasco. No shouting, no euphoria. We do it and we come back. All of us. You hear me? All of us.' },
    ],
  },
  M08_2: {
    id: 'M08_2', tipo: 'VN',
    titulo: 'TREINTA SEGUNDOS', placa: 'cabina_dia', img: 'M08_2',
    lineas: [
      { id: 'M08_2_010', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        es: 'Puma... la vuelta pasa cerca de los montes. Del monte de Mateo.', en: 'Puma... the way back passes near the hills. Mateo\'s hill.' },
      { id: 'M08_2_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        accion: 'Lo mira fijamente en silencio. Sabe exactamente lo que le está pidiendo.',
        es: 'Tenés treinta segundos de desvío y ni uno más. Y si me preguntan, yo no vi nada.', en: 'You get thirty seconds of detour and not one more. And if anyone asks, I didn\'t see a thing.' },
      { id: 'M08_2_030', personaje: 'GITANO', cara: 'gitano_serio_triste', hold: 0,
        es: 'Nadie vio nada. Andá a saludar al pibe, Tero.', en: 'Nobody saw a thing. Go say hi to the kid, Tero.' },
      // EL GESTO DE PUMA (§9d, M8). Su cariño es un procedimiento: las mismas tres cosas, en el
      // mismo orden, hace veinte años. Hoy, el dia despues de la muerte del Vasco, las toca DOS
      // VECES CADA UNA. Nadie lo comenta.
      { id: 'M08_2_040', personaje: null, cara: null, hold: 3.0,
        es: 'Y Puma, que no dijo una palabra más, da la vuelta a su avión y toca las tres cosas de siempre. Hoy las toca dos veces cada una.', en: 'And Puma, who didn\'t say another word, walks around his plane and touches the same three things. Today he touches each one twice.' },
    ],
  },
  M08_TARJETA: {
    id: 'M08_TARJETA', tipo: 'TARJETA',
    titulo: 'EL BATIR DE LAS ALAS', capitulo: 8,
    lineas: [
      { id: 'M08_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '25 de mayo de 1982 · ATLANTIC CONVEYOR', en: 'May 25, 1982 · ATLANTIC CONVEYOR' },
      { id: 'M08_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Hundir el Atlantic Conveyor y cortarles los helicópteros pesados.', en: 'OBJECTIVE · Sink the Atlantic Conveyor and cut off their heavy helicopters.' },
    ],
  },
  M08_SOBREVUELO: {
    id: 'M08_SOBREVUELO', tipo: 'VN',
    titulo: 'EL SOBREVUELO', placa: 'linea_atardecer', img: 'M08_SOBREVUELO',
    lineas: [
      { id: 'M08_SOBREVUELO_010', personaje: null, cara: null, hold: 0,
        es: 'En el regreso, Esteban se descuelga de la formación. Baja. Baja más. El monte de Mateo aparece adelante: pozos, casquitos, barro.', en: 'On the way back, Esteban drops out of formation. Goes lower. Lower still. Mateo\'s hill appears ahead: foxholes, conscripts, mud.' },
      { id: 'M08_SOBREVUELO_020', personaje: null, cara: null, hold: 0,
        es: 'Cruza el monte a altura de árbol, tan bajo que los pibes sienten el trueno en el pecho, y bate las alas: una a la izquierda, una a la derecha. El saludo más viejo de la aviación. Te veo. Estoy acá.', en: 'He crosses the hill at treetop height, so low the kids feel the thunder in their chests, and rocks his wings: one to the left, one to the right. Aviation\'s oldest greeting. I see you. I\'m here.' },
      { id: 'M08_SOBREVUELO_030', personaje: null, cara: null, hold: 0,
        es: 'Decenas de casquitos mirando para arriba, brazos en alto, gorros revoleados. Y un pibe flaco, parado sobre el borde del pozo, agitando un cuaderno contra el cielo.', en: 'Dozens of conscripts looking up, arms raised, caps flung in the air. And one skinny kid, standing on the edge of the foxhole, waving a notebook at the sky.' },
      // LA MITAD DE LA ASIMETRIA (nota 8a-bis). Mateo lo reconocio —vio el terito— y el jugador lo
      // sabe por el cuaderno. El que no lo sabe es Tero, y esta linea es la pregunta con la que se
      // queda: en el Final A se muere con ella, en el Final B la respuesta le llega de viejo.
      // LA PRUEBA. La carta de Mateo afirma «le vi EL TERITO, TU pajaro» — y el jugador tiene que
      // haberlo visto una vez. Va como CUADRO: la imagen ES la escena. El asset todavia no existe
      // (ver IMAGENES_PENDIENTES) y hasta entonces cae a la placa.
      { id: 'M08_SOBREVUELO_040', personaje: null, cara: null, hold: 3.0,
        tipo: 'CUADRO', img: 'M8_TERITO',
        es: 'Desde el pozo: el Skyhawk pasando enorme, y en el fuselaje, un segundo apenas, nítido para el que sabe mirar, el terito pintado. Corte a la cara de Mateo: la boca abriéndose. Él sabe.', en: 'From the foxhole: the Skyhawk passing huge, and on the fuselage, for barely a second, sharp to anyone who knows how to look, the painted little tero. Cut to Mateo\'s face: his mouth falling open. He knows.' },
      { id: 'M08_SOBREVUELO_050', personaje: 'ESTEBAN', cara: 'tero_casco', hold: 3.5,
        accion: 'Busca con los ojos, pero el monte es una multitud de casquitos iguales y la velocidad no perdona.',
        es: '¿Estás ahí, Mateo? ¿Alguno de esos sos vos? Tenías que ser vos... Alguno tenías que ser vos...', en: 'Are you there, Mateo? Is one of those you? One of them had to be you... One of them had to be you...' },
      { id: 'M08_SOBREVUELO_060', personaje: 'PUMA', cara: 'puma_piloto_neutro', hold: 0,
        accion: 'Suena radio. Estática.',
        es: 'Vamos, Tero. Vamos a casa.', en: 'Come on, Tero. Let\'s go home.' },
    ],
  },
  // LA FRASE DE LA TESIS, dicha por un personaje y no por una placa. El jugador la vuelve a leer
  // antes de los creditos, firmada por un veterano de verdad — y esta es la unica vez que alguien
  // la dice en pantalla. Va sobre un ENEMIGO que murio siendo bueno, no sobre el Peru: el Peru no
  // es «el otro lado», es el vecino.
  M08_TESIS: {
    id: 'M08_TESIS', tipo: 'VN', titulo: 'EL CAPITÁN DEL BARCO QUE HUNDIMOS', placa: 'hangar_dia',
    lineas: [
      { id: 'M08_TESIS_010', personaje: null, cara: null, hold: 1.5,
        es: 'En la base, cuando llega el dato del Conveyor. El Turco lo escucha con el trapo en la mano.', en: 'At the base, when word about the Conveyor comes in. Turco listens with the rag in his hand.' },
      { id: 'M08_TESIS_020', personaje: 'EL TURCO', cara: 'turco_hang_explicando', hold: 2.0,
        accion: 'Después de un rato. Deja el trapo.',
        es: 'Se quedó sacando a los suyos. Ese hombre, si lo cruzabas en un puerto, te convidaba un cigarrillo.', en: 'He stayed back getting his men off. That man, if you ran into him at a port, he\'d offer you a cigarette.' },
      { id: 'M08_TESIS_030', personaje: 'GITANO', cara: 'gitano_ceno', hold: 0.8,
        es: 'Turco, era el enemigo.', en: 'Turco, he was the enemy.' },
      { id: 'M08_TESIS_040', personaje: 'EL TURCO', cara: 'turco_hang_escucha', hold: 1.5,
        es: 'Era el capitán del barco que hundimos, m\'hijo. El enemigo es otra cosa.', en: 'He was the captain of the ship we sank, son. The enemy\'s something else.' },
      { id: 'M08_TESIS_050', personaje: 'EL TURCO', cara: 'turco_hang_cansado', hold: 4.0,
        es: 'Hay gente buena en todos lados, ¿viste? Lo que pasa es que no nos dejan conocernos.', en: 'There\'s good people everywhere, see? Thing is, they don\'t let us get to know each other.' },
    ],
  },
  M08_CARTA: {
    id: 'M08_CARTA', tipo: 'TIERRA',
    titulo: 'LA PÁGINA DEL CIELO', placa: 'p1c_cuaderno', img: 'carta9_m8',
    lineas: [
      // EL TERITO ES LA PRUEBA. Sin el, «te vi» es una corazonada; con el, Mateo TIENE la certeza
      // que su padre no va a tener nunca. Esta pagina vuelve en M13, en M14 y en el Final B.
      { id: 'M08_CARTA_010', personaje: null, cara: null, hold: 0,
        es: '¡¡PÁ!! TE VI. Hoy pasó un Skyhawk tan bajo que la turba tembló, y vi el TERO, pá. El terito pintado abajo de la cabina, TU pájaro, y batió las alas UNA A CADA LADO, y yo grité tu nombre delante de todos y no me importó nada.', en: 'DAD!! I SAW YOU. Today a Skyhawk flew so low the peat shook, and I saw the TERO, Dad. The little tero painted under the cockpit, YOUR bird, and it rocked its wings ONE TO EACH SIDE, and I yelled your name in front of everyone and I didn\'t care at all.' },
      { id: 'M08_CARTA_020', personaje: null, cara: null, hold: 0,
        es: '"¡Es mi viejo! ¡El del terito es MI VIEJO!", y los pibes saltaban y te saludaban y me abrazaban a mí, y por un minuto entero acá abajo NADIE tuvo frío.', en: '"That\'s my dad! The one with the tero is MY DAD!", and the guys were jumping and waving at you and hugging me, and for one whole minute down here NOBODY was cold.' },
      { id: 'M08_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'El Colorado dice que un avión que bate las alas te está diciendo "te veo". ¿Me viste, pá? Éramos un montón de cascos iguales ahí abajo. No importa. Yo sí te vi. Te vi el pájaro y te vi a vos.', en: 'Colorado says a plane that rocks its wings is telling you "I see you". Did you see me, Dad? We were a bunch of identical helmets down there. Doesn\'t matter. I saw you. I saw your bird and I saw you.' },
      { id: 'M08_CARTA_040', personaje: null, cara: null, hold: 0,
        es: 'Hoy dibujé la mejor página del cuaderno: el monte entero desde arriba, como lo habrás visto vos, todos nosotros chiquitos saludando, y el avión con su terito batiendo las alas. Ésta te la doy en la mano cuando vuelvas. "¿Viste que te reconocí?", te voy a decir. Ya quiero ver la cara que vas a poner.', en: 'Today I drew the best page in the notebook: the whole hill from above, like you must have seen it, all of us tiny and waving, and the plane with its little tero rocking its wings. I\'ll put this one in your hand when you\'re back. "See, I recognized you," I\'ll tell you. I can\'t wait to see the look on your face.' },
      { id: 'M08_CARTA_050', personaje: null, cara: null, hold: 2.0,
        es: 'Volá bajo. TE VI. Mateo.', en: 'Fly low. I SAW YOU. Mateo.' },
    ],
  },
  M08_HIST: {
    id: 'M08_HIST', tipo: 'VN',
    titulo: 'ATLANTIC CONVEYOR · 25 MAYO 1982', placa: 'radio', img: 'M08_HIST',
    lineas: [
      { id: 'M08_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'El carguero fue alcanzado por misiles Exocet lanzados desde Super Etendard.', en: 'The cargo ship was hit by Exocet missiles launched from Super Etendards.' },
      { id: 'M08_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 12 hombres, entre ellos su capitán, Ian North.', en: '12 men died, among them her captain, Ian North.' },
      { id: 'M08_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Con él se perdieron los helicópteros pesados Chinook. Sin ese transporte, la infantería británica cruzó la isla a pie.', en: 'The heavy Chinook helicopters went down with her. Without that transport, the British infantry crossed the island on foot.' },
    ],
  },
  M09_1: {
    id: 'M09_1', tipo: 'VN',
    titulo: 'LA MURALLA', placa: 'linea_amanecer', img: 'M09_1',
    lineas: [
      { id: 'M09_1_010', personaje: null, cara: null, hold: 0,
        es: 'El corazón del desembarco británico: la misión más defendida de la guerra, una muralla de fuego continua. Puma no quiere llevar al Pichón, pero necesitan todos los aviones.', en: 'The heart of the British landing: the most defended mission of the war, a continuous wall of fire. Puma doesn\'t want to take Pichón, but they need every plane.' },
      { id: 'M09_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Pichón, vos pegado a mí. No te separás ni para respirar.', en: 'Pichón, you stick to me. You don\'t break away even to breathe.' },
      { id: 'M09_1_030', personaje: 'PICHÓN', cara: 'pichon_preocupado', hold: 0,
        es: 'Capitán... ¿usted cree que sirvió de algo? Todo esto. ¿Vamos a ganar?', en: 'Captain... do you think it was worth anything? All of this. Are we going to win?' },
    ],
  },
  M09_2: {
    id: 'M09_2', tipo: 'VN',
    titulo: 'POR EL PIBE', placa: 'hangar_dia', img: 'M09_2',
    lineas: [
      { id: 'M09_2_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        accion: 'Suspira profundo.',
        es: 'No sé, Pichón. Pero pensá que cada vez que entramos, allá abajo hay un pibe que respira un día más. Para eso sirve. No para la bandera del mástil: para el pibe. Siempre fue por los pibes.', en: 'I don\'t know, Pichón. But think of it this way: every time we go in, down there some kid gets to breathe one more day. That\'s what it\'s for. Not for the flag on the mast: for the kid. It was always for the kids.' },
      { id: 'M09_2_020', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        accion: 'Continúa pensando en los casquitos agitando los brazos contra el cielo.',
        es: '...por el pibe.', en: '...for the kid.' },
      // EL GESTO DEL PICHON POR ULTIMA VEZ (§9d, M9). Escucha mas de lo que se queda nunca. Y el
      // remate es la unica linea del juego que dice que el gesto NO LO SALVO — sin subrayarlo.
      { id: 'M09_2_030', personaje: null, cara: null, hold: 2.5,
        es: 'El Pichón apoya la mano en la chapa antes de subir, como siempre, y se queda escuchando más de lo que se queda nunca. Después le hace que sí con la cabeza al Turco.', en: 'Pichón rests his hand on the metal before climbing in, like always, and stays listening longer than he ever does. Then he gives Turco a nod.' },
      { id: 'M09_2_040', personaje: null, cara: null, hold: 3.5,
        es: 'El avión estaba bien. El avión estaba perfecto.', en: 'The plane was fine. The plane was perfect.' },
    ],
  },
  M09_TARJETA: {
    id: 'M09_TARJETA', tipo: 'TARJETA',
    titulo: 'EL PIBE', capitulo: 9,
    lineas: [
      { id: 'M09_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: 'Cruzar el fuego de San Carlos · Centro logístico', en: 'Cross the fire of San Carlos · Logistics hub' },
      { id: 'M09_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Cruzar la muralla de fuego de San Carlos hasta el centro logístico.', en: 'OBJECTIVE · Cross the wall of fire at San Carlos to the logistics hub.' },
    ],
  },
  M09_EPI: {
    id: 'M09_EPI', tipo: 'VN',
    titulo: 'LA BISAGRA', placa: 'linea_atardecer', img: 'M09_EPI',
    lineas: [
      { id: 'M09_EPI_010', personaje: null, cara: null, hold: 0,
        es: 'A la salida, con el blanco ya atrás, un misil que venía para Esteban pierde su firma, gira... y engancha al Pichón, que venía justo detrás, cubriéndole la cola.', en: 'On the way out, the target already behind them, a missile meant for Esteban loses its lock, turns... and catches Pichón, who was right behind, covering his tail.' },
      { id: 'M09_EPI_020', personaje: 'PICHÓN', cara: 'pichon_dolor', hold: 0,
        accion: 'Sorprendido, casi como un nene.',
        es: '...ah. Me dieron. ¿Capitán? Me dieron.', en: '...oh. I\'m hit. Captain? I\'m hit.' },
      { id: 'M09_EPI_030', personaje: null, cara: null, hold: 0,
        accion: 'Comienza la estática.',
        es: '..toda..vía.. skk..tda..skkk..quiero, no. Todavksskkk..  ', en: '..not..y..et.. skk..dn\'t..skkk..want to, no. Not yetksskkk..  ' },
      { id: 'M09_EPI_040', personaje: 'GITANO', cara: 'gitano_gritando_llorando_piloto', hold: 0,
        es: '¡Era un pibe, Puma! ¡Lo trajimos a la guerra y era un PIBE!', en: 'He was a kid, Puma! We brought him to the war and he was a KID!' },
      { id: 'M09_EPI_050', personaje: 'ESTEBAN', cara: 'tero_llorando_aterrado', hold: 0,
        es: 'Venía para mí. Ese fierro venía para mí y se lo comió él.', en: 'It was coming for me. That thing was coming for me and he took it.' },
    ],
  },
  M09_LIBRETA: {
    id: 'M09_LIBRETA', tipo: 'VN',
    titulo: 'LA LIBRETA', placa: 'm9_libreta', img: 'M09_LIBRETA',
    lineas: [
      { id: 'M09_LIBRETA_010', personaje: null, cara: null, hold: 0,
        es: 'Esa noche el Turco junta las cosas del Pichón. Debajo del catre, una libreta de tapas de hule: hojas llenas de flechitas y anotaciones, cortes de fuselaje, cálculos al margen, aviones imposibles.', en: 'That night Turco gathers Pichón\'s things. Under the cot, a notebook with oilcloth covers: pages full of little arrows and notes, fuselage cutaways, sums in the margins, impossible airplanes.' },
      { id: 'M09_LIBRETA_020', personaje: null, cara: null, hold: 0,
        es: 'Página tras página de ideas atrevidas y extraordinarias. La guarda en el bolsillo del mameluco. El otro bolsillo.', en: 'Page after page of bold, extraordinary ideas. He tucks it in the pocket of his overalls. The other pocket.' },
      // LA CUENTA QUE NADIE LE PIDIO. Es lo que convierte la libreta de recuerdo en tragedia: el
      // pibe no era un ayudante con ideas, y nadie se dio cuenta a tiempo. Ni el.
      { id: 'M09_LIBRETA_030', personaje: null, cara: null, hold: 3.5,
        es: 'Vuelve una página, la compara con lo que tienen puesto los aviones ahí nomás, y hace la cuenta que nadie le pidió: todo lo que llegaron a probar juntos es un cuarto de lo que hay acá adentro. El pibe no era un ayudante con ideas. Era un ingeniero entero, y nadie se dio cuenta a tiempo. Ni él.', en: 'He turns a page, compares it with what the planes right there are carrying, and does the math nobody asked for: everything they got to try together is a quarter of what\'s in here. The kid wasn\'t a helper with ideas. He was a whole engineer, and nobody noticed in time. Not even him.' },
      // EL COBRO DE LA BURRADA DE M3. El calculo va sobre EL REINGRESO —volver a meterse en el
      // propio avion en el aire—, que es imposible con paracaidas y sin paracaidas. El pibe lo
      // calculo, le dio que no, y lo guardo igual.
      { id: 'M09_LIBRETA_040', personaje: null, cara: null, hold: 3.0,
        es: 'Y en una hoja suelta, casi al final, con la letra más chica y más prolija de todas: un A-4 chiquito con la trompa apuntando al cielo, y debajo un monigote cayendo. Tres flechitas: la subida, la caída, y el reingreso.', en: 'And on a loose sheet, near the end, in the smallest, neatest handwriting of all: a tiny A-4 with its nose pointed at the sky, and below it a stick figure falling. Three little arrows: the climb, the fall, and the re-entry.' },
      { id: 'M09_LIBRETA_050', personaje: null, cara: null, hold: 3.5,
        es: 'Al costado, la cuenta hecha en serio: velocidad de caída, velocidad del avión bajando, segundos en que los dos pasan por el mismo punto. Y abajo de todo, subrayado dos veces: «NO. Se muere.»', en: 'To one side, the math done for real: falling speed, the plane\'s speed coming down, the seconds when both pass through the same point. And at the very bottom, underlined twice: «NO. He dies.»' },
      { id: 'M09_LIBRETA_060', personaje: null, cara: null, hold: 4.0,
        es: 'El Turco se ríe una vez, corto, sin querer. Y esa risa es lo peor de toda la noche.', en: 'Turco laughs once, short, without meaning to. And that laugh is the worst thing of the whole night.' },
      { id: 'M09_LIBRETA_070', personaje: 'EL TURCO', cara: 'turco_ternura', hold: 0,
        accion: 'Mira la libreta, y murmura.',
        es: 'Vos y yo tenemos trabajo, pibe.', en: 'You an\' me got work to do, kiddo.' },
    ],
  },
  M09_CARTA: {
    id: 'M09_CARTA', tipo: 'TIERRA',
    titulo: 'EL CUADERNO · CLARIBEL', placa: 'p1c_cuaderno', img: 'carta10_m9',
    lineas: [
      { id: 'M09_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Pá: repartieron cartas de escuelas, "para un soldado argentino", de pibes que no nos conocen. A mí me tocó la de una nena de nueve años, Claribel, de Villa Mercedes, San Luis.', en: 'Dad: they handed out letters from schools, "for an Argentine soldier", from kids who don\'t know us. I got one from a nine-year-old girl, Claribel, from Villa Mercedes, San Luis.' },
      { id: 'M09_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Me dice: "Querido soldado: no te conozco pero te quiero. Mi seño dice que estás cuidando algo nuestro. Cuidate vos también. Cuando seas viejito contame cómo era el mar de ahí."', en: 'She says: "Dear soldier: I don\'t know you but I love you. My teacher says you\'re looking after something that\'s ours. Look after yourself too. When you\'re old, tell me what the sea was like there."' },
      { id: 'M09_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'Lloré como un tonto, pá. Una nena que no me conoce me pidió que llegue a viejo. Le voy a contestar que sí. Es la única orden que pienso cumplir a rajatabla.', en: 'I cried like a fool, Dad. A little girl who doesn\'t know me asked me to grow old. I\'m going to write back and tell her yes. It\'s the only order I plan to follow to the letter.' },
      { id: 'M09_CARTA_040', personaje: null, cara: null, hold: 0,
        es: 'Tengo miedo, te lo digo por primera vez. Mucho miedo. Pero no del frío ni del hambre: miedo de no verte más. Si pasa algo, quiero que sepas que no te guardo nada. Sé que moviste todo. Un padre no puede más que todo. Mateo.', en: 'I\'m scared, I\'m telling you for the first time. Really scared. But not of the cold or the hunger: scared of never seeing you again. If something happens, I want you to know I don\'t hold anything against you. I know you moved heaven and earth. A father can\'t do more than everything. Mateo.' },
    ],
  },
  // LA PLACA DE M09 — EL PIE DE TRINCHERA (docs/historia/INFANTERIA_BRITANICA_1982.md §3A).
  //
  // POR QUE VA ACA Y NO EN OTRA MISION. Viene inmediatamente despues de la carta de Mateo, que
  // termina diciendo «tengo miedo, pero no del frio ni del hambre». La placa contesta lo que el
  // pibe acaba de nombrar al pasar, y lo contesta con el enemigo: el frio y el barro estaban
  // haciendo lo mismo del otro lado de la linea. El jugador ata el cabo solo — por eso la placa
  // NO nombra a Mateo. Las placas cuentan la guerra; la historia la cuentan las escenas.
  //
  // LO QUE NO DICE, A PROPOSITO. No hay cifra argentina. La del 64% esta medida sobre veteranos
  // BRITANICOS y no se encontro la equivalente de este lado, asi que la ultima linea solo dice
  // que la infanteria argentina estaba en la misma turba — que es geografia, no estadistica. La
  // regla es la de ARMAMENTO_1982: lo verificado se afirma, lo demas no se afirma.
  M09_HIST: {
    id: 'M09_HIST', tipo: 'VN',
    titulo: 'LA TURBA · MAYO Y JUNIO DE 1982', placa: 'radio', img: 'M09_HIST',
    lineas: [
      { id: 'M09_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'Las botas del ejército británico no eran impermeables. Después de semanas de caminar y dormir en la turba mojada, los pies se hinchaban, perdían el color y dejaban de sentir.', en: 'British Army boots were not waterproof. After weeks of marching and sleeping on wet peat, feet swelled, lost their color and went numb.' },
      { id: 'M09_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Se llama pie de trinchera. No aparecía en una guerra desde hacía sesenta y cinco años.', en: 'It\'s called trench foot. It hadn\'t been seen in a war for sixty-five years.' },
      { id: 'M09_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Dos de cada tres soldados de infantería volvieron con alguna lesión por frío. Las botas nuevas se empezaron a entregar en 1984, dos años tarde.', en: 'Two out of three infantrymen came back with some kind of cold injury. The new boots started being issued in 1984, two years late.' },
      { id: 'M09_HIST_040', personaje: null, cara: null, hold: 3.0,
        es: 'En esa misma turba, del otro lado de la línea, estaba la infantería argentina.', en: 'On that same peat, on the other side of the line, was the Argentine infantry.' },
    ],
  },
  M11_1: {
    id: 'M11_1', tipo: 'VN',
    titulo: 'TRES DONDE HUBO CINCO', placa: 'linea_amanecer', img: 'M11_1',
    lineas: [
      { id: 'M11_1_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Pegados, muchachos. Por el Vasco. Por el Pichón. Hoy volvemos todos. TODOS.', en: 'Tight together, boys. For Vasco. For Pichón. Today we all come back. ALL OF US.' },
      { id: 'M11_1_020', personaje: null, cara: null, hold: 0,
        es: 'Silencio en la radio. Gitano tiene el mate en la mano y no lo ceba: se le enfría entero durante todo el briefing y nadie se lo dice.', en: 'Silence on the radio. Gitano holds the mate in his hand and doesn\'t pour it: it goes cold through the whole briefing and nobody tells him.' },
      { id: 'M11_1_030', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        es: 'Puma. ¿Se te fue alguna vez esto de acá? (se toca el pecho)', en: 'Puma. Did this ever go away for you? This, right here. (he touches his chest)' },
      { id: 'M11_1_040', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '(como quien informa el clima) No. Se te suma otro y otro y otro, y un día te das cuenta de que ya no te entra más, y seguís volando igual. Eso es todo el secreto, Tero. No hay más secreto que ese. Simplemente vivís con ese dolor todos los días.', en: '(like someone reading the weather) No. Another one piles on, and another, and another, and one day you realize there\'s no more room, and you keep flying anyway. That\'s the whole secret, Tero. There\'s no other secret. You just live with that pain every day.' },
      // EL GESTO DEL GITANO EN M11 (§9d): el mismo de M6, vaciado de comedia. Le pone nombre al
      // avion igual, pero lo dice para adentro. Y el Turco, que no lo escucho, IGUAL LO ANOTA.
      { id: 'M11_1_050', personaje: null, cara: null, hold: 3.0,
        es: 'Subiendo, el Gitano dice el nombre del día. Pero lo dice para adentro, sin señalarle nada a nadie, y el Turco no llega a escucharlo. Igual lo anota.', en: 'Climbing in, Gitano says the name of the day. But he says it to himself, pointing nothing out to anyone, and Turco doesn\'t catch it. He writes it down anyway.' },
    ],
  },
  M11_TARJETA: {
    id: 'M11_TARJETA', tipo: 'TARJETA',
    titulo: 'LO QUE NO SE DICE', capitulo: 11,
    lineas: [
      { id: 'M11_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '8 de junio de 1982 · RFA SIR GALAHAD', en: 'June 8, 1982 · RFA SIR GALAHAD' },
      { id: 'M11_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Apoyo sobre Fitzroy. Atacar al RFA Sir Galahad.', en: 'OBJECTIVE · Support over Fitzroy. Attack RFA Sir Galahad.' },
    ],
  },
  M11_EPI: {
    id: 'M11_EPI', tipo: 'VN',
    titulo: 'VUELVEN LOS TRES', placa: 'hangar_noche', img: 'M11_EPI',
    lineas: [
      { id: 'M11_EPI_010', personaje: null, cara: null, hold: 0,
        es: 'Cumplís. Volvés. Vuelven los tres. Una victoria limpia justo cuando ya no confiabas en ninguna.', en: 'You get it done. You come back. All three come back. A clean victory just when you\'d stopped trusting any of them.' },
      { id: 'M11_EPI_020', personaje: null, cara: null, hold: 0,
        es: 'El Turco pinta tres estrellitas. Al terminar se queda quieto un segundo y se toca el bolsillo del mameluco — ese gesto que viene haciendo desde la noche del Vasco y que nadie le pregunta.', en: 'Turco paints three little stars. When he\'s done he stands still for a second and touches the pocket of his overalls — that gesture he\'s been making since Vasco\'s night, and nobody asks about.' },
    ],
  },
  M11_CARTA: {
    id: 'M11_CARTA', tipo: 'TIERRA',
    titulo: 'EL CUADERNO', placa: 'p1c_cuaderno', img: 'carta12_m11',
    lineas: [
      { id: 'M11_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: nos mueven a los montes que rodean Puerto Argentino. Dicen que los ingleses vienen por tierra. El Colorado no se me despega: "vos y yo salimos juntos de acá, correntino de adopción".', en: 'Dad: they\'re moving us to the hills around Puerto Argentino. They say the English are coming overland. Colorado won\'t leave my side: "you and me walk out of here together, honorary Correntino".' },
      { id: 'M11_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Anoche me contó todo el plan: llegamos, comemos un asado en tu casa, después nos tomamos el micro a Corrientes y me presenta a la hermana. Lo tiene pensado hasta el detalle del micro, pá.', en: 'Last night he told me the whole plan: we get back, we have an asado at your house, then we take the bus to Corrientes and he introduces me to his sister. He\'s got it worked out down to the bus, Dad.' },
      { id: 'M11_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'Qué manía la de este tipo de planear cosas lindas en el peor lugar del mundo.', en: 'What a habit this guy has, planning lovely things in the worst place in the world.' },
      { id: 'M11_CARTA_040', personaje: null, cara: null, hold: 0,
        es: 'A mamá seguile diciendo que comemos bien. Yo sé que lo hacés. Gracias. Mateo.', en: 'Keep telling Mom we\'re eating well. I know you do. Thanks. Mateo.' },
    ],
  },
  M11_HIST: {
    id: 'M11_HIST', tipo: 'VN',
    titulo: 'RFA SIR GALAHAD · 8 JUNIO 1982', placa: 'radio', img: 'M11_HIST',
    lineas: [
      { id: 'M11_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'Skyhawks argentinos atacaron el buque logístico fondeado en Bahía Agradable, cargado de tropa.', en: 'Argentine Skyhawks attacked the logistics ship anchored at Bahía Agradable, loaded with troops.' },
      { id: 'M11_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 48 personas entre tripulantes y soldados. Fue la mayor pérdida de vidas británicas en una sola acción durante el conflicto.', en: '48 people died, crew and soldiers. It was the greatest loss of British lives in a single action during the conflict.' },
      { id: 'M11_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'El casco fue hundido mar afuera y declarado cementerio de guerra.', en: 'The hull was scuttled out at sea and declared a war grave.' },
    ],
  },
  M12_1: {
    id: 'M12_1', tipo: 'VN',
    titulo: 'SEGUNDA SALIDA', placa: 'pista_lluvia', img: 'M12_1',
    lineas: [
      { id: 'M12_1_010', personaje: null, cara: null, hold: 0,
        es: 'Misma tarde. El segundo buque de Fitzroy. Briefing de treinta segundos: ya no hay nada que decir que no se haya dicho.', en: 'Same afternoon. The second ship at Fitzroy. A thirty-second briefing: there\'s nothing left to say that hasn\'t been said.' },
      { id: 'M12_1_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Otra vez. Ahora.', en: 'Again. Now.' },
      { id: 'M12_1_030', personaje: null, cara: null, hold: 0,
        es: 'Nada más. Se suben.', en: 'Nothing else. They climb in.' },
    ],
  },
  M12_TARJETA: {
    id: 'M12_TARJETA', tipo: 'TARJETA',
    titulo: 'ÁNGEL DE CORRIENTES', capitulo: 12,
    lineas: [
      { id: 'M12_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '8 de junio de 1982 · RFA SIR TRISTRAM', en: 'June 8, 1982 · RFA SIR TRISTRAM' },
      { id: 'M12_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Segunda salida sobre Fitzroy. Atacar al RFA Sir Tristram.', en: 'OBJECTIVE · Second sortie over Fitzroy. Attack RFA Sir Tristram.' },
    ],
  },
  M12_TIERRA: {
    id: 'M12_TIERRA', tipo: 'VN',
    titulo: 'EN EL MONTE, MIENTRAS VOLABAS', placa: 'final_monte', img: 'M12_TIERRA',
    lineas: [
      { id: 'M12_TIERRA_010', personaje: null, cara: null, hold: 0,
        es: 'El monte. Bombardeo naval. Mateo y Correa en el mismo pozo. Un silbido que crece.', en: 'The hill. Naval bombardment. Mateo and Correa in the same foxhole. A whistle that grows.' },
      { id: 'M12_TIERRA_020', personaje: 'CORREA', cara: 'colorado_neutro', hold: 0,
        es: '¡Abajo, Mateo! ¡ABAJO, chamigo!', en: 'Get down, Mateo! GET DOWN, chamigo!' },
      { id: 'M12_TIERRA_030', personaje: null, cara: null, hold: 0,
        es: 'Correa empuja a Mateo al fondo del pozo y le pone el cuerpo encima. Blanco. Humo. Tierra que llueve. Mateo abajo, entero. Correa arriba, no.', en: 'Correa shoves Mateo to the bottom of the foxhole and covers him with his body. White. Smoke. Raining dirt. Mateo underneath, whole. Correa on top, not.' },
      { id: 'M12_TIERRA_040', personaje: 'MATEO', cara: 'mateo_roto', hold: 1.5,
        es: '¡Colorado! ¡No, no, no! ¡Dijiste que salíamos juntos! ¡DIJISTE QUE SALÍAMOS JUNTOS!', en: 'Colorado! No, no, no! You said we\'d get out together! YOU SAID WE\'D GET OUT TOGETHER!' },
      // HABLA DANDO POR HECHO QUE MATEO SOBREVIVE, y eso es lo que parte al medio. Por eso va
      // partida: primero el «vos salis seguro» y el silencio, y recien despues el encargo.
      { id: 'M12_TIERRA_050', personaje: 'CORREA', cara: 'colorado_roto', hold: 3.0,
        accion: 'Apenas, buscándole la mano. Se la aprieta.',
        es: '…Vos salís, chamigo. Vos salís seguro.', en: '…You get out, chamigo. You get out for sure.' },
      { id: 'M12_TIERRA_060', personaje: 'CORREA', cara: 'colorado_roto', hold: 1.5,
        es: 'Escuchame que es importante, pue. Cuando la veas a la Teresa, decile que la quiero. Y llevale jazmines. Le gustan los jazmines. Regalale jazmines la primera vez.', en: 'Listen, this is important, pue. When you see Teresa, tell her I love her. And bring her jasmine. She likes jasmine. Give her jasmine the first time.' },
      { id: 'M12_TIERRA_070', personaje: 'CORREA', cara: 'colorado_roto', hold: 4.0,
        accion: 'Casi sonriendo.',
        es: '…Vas a quedar como un señor, angá. Vos… vos me la vas a cuidar como yo te—', en: '…You\'ll look like a real gentleman, angá. You… you\'ll look after her like I looked after y—' },
      // EL INVENTARIO. Cobra el cuero de oveja de la carta 2, mete la foto de Teresa DENTRO del
      // cuaderno —que es lo que despues llega en la encomienda— y planta la navaja del final.
      { id: 'M12_TIERRA_080', personaje: null, cara: null, hold: 4.0,
        es: 'Un cuadro quieto: la mochila del Colorado volcada. La foto gastada de la hermana. El mate. Todo el inventario de un hombre bueno. Y sobre los hombros de Mateo, el cuero de oveja que le dio en abril, tapándolo hasta el final.', en: 'A still frame: Colorado\'s pack spilled over. His sister\'s worn photo. The mate. The whole inventory of a good man. And over Mateo\'s shoulders, the sheepskin he gave him in April, covering him to the end.' },
      { id: 'M12_TIERRA_090', personaje: null, cara: null, hold: 3.5,
        es: 'Mateo, con la mano que le queda libre, saca la foto de la mochila y se la guarda en el cuaderno. Donde van las cosas que hay que devolver en persona.', en: 'With his one free hand, Mateo takes the photo out of the pack and keeps it in the notebook. Where the things go that have to be returned in person.' },
    ],
  },
  M12_PISTA: {
    id: 'M12_PISTA', tipo: 'VN',
    titulo: 'LO QUE NO SABE', placa: 'pista_lluvia', img: 'M12_PISTA',
    lineas: [
      { id: 'M12_PISTA_010', personaje: null, cara: null, hold: 1.5,
        es: 'Esteban vuelve sin saber nada. En la pista, el Turco le comenta al pasar, sin darle importancia.', en: 'Esteban comes back knowing nothing. On the strip, Turco mentions it in passing, like it\'s nothing.' },
      { id: 'M12_PISTA_020', personaje: 'EL TURCO', cara: 'turco_preocupado', hold: 1.0,
        es: 'Abajo los están moliendo a bombardeo naval, m\'hijo. Los montes. Anoche y hoy.', en: 'Down there they\'re gettin\' pounded by naval guns, son. The hills. Last night an\' today.' },
      // EL MAPA: lo tiene subrayado desde M8 y nadie sabe por que. Esteban no contesta — y esa es
      // toda la escena. Se planta aca y se cobra en M14, cuando la coordenada del parte de Condor
      // es la misma que su dedo esta tocando.
      { id: 'M12_PISTA_030', personaje: null, cara: null, hold: 3.0,
        es: 'Esteban mira el mapa de la pared, el punto que tiene subrayado hace semanas. No dice nada.', en: 'Esteban looks at the map on the wall, the spot he\'s had underlined for weeks. He says nothing.' },
      { id: 'M12_PISTA_040', personaje: null, cara: null, hold: 0,
        es: 'Vos sí sabés por qué. Y no podés avisarle.', en: 'You do know why. And you can\'t warn him.' },
    ],
  },
  M12_CARTA: {
    id: 'M12_CARTA', tipo: 'TIERRA',
    titulo: 'LA QUE CASI NO PUEDE ESCRIBIR', placa: 'p1c_cuaderno', img: 'carta13_m12',
    lineas: [
      { id: 'M12_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: se me murió el Colorado. Me tapó con el cuerpo. Estoy vivo porque él ya no.', en: 'Dad: Colorado died. He covered me with his body. I\'m alive because he isn\'t.' },
      { id: 'M12_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Ahora entiendo algo horrible, pá. Todo este tiempo yo estuve protegido y no lo sabía del todo. El Colorado era mi techo. Acá siempre hubo dos clases de conscripto: los que tienen un ángel y los que no. Yo tuve el mejor. Se me murió el ángel, viejo.', en: 'Now I understand something horrible, Dad. All this time I was protected and didn\'t fully know it. Colorado was my roof. Here there were always two kinds of conscript: the ones with an angel and the ones without. I had the best one. My angel died, Dad.' },
      { id: 'M12_CARTA_030', personaje: null, cara: null, hold: 0,
        es: 'Hoy agarré su navaja —la del abuelo, la que me regaló— y tallé en la viga del pozo, bien grande, para que lo lea cualquiera que caiga en este agujero después de nosotros: VAMOS A VOLVER. LOS PIBES DE MALVINAS.', en: 'Today I took his knife —Grandpa\'s, the one he gave me— and carved it into the foxhole beam, nice and big, so anyone who lands in this hole after us can read it: WE WILL RETURN. THE KIDS OF MALVINAS.' },
      { id: 'M12_CARTA_040', personaje: null, cara: null, hold: 0,
        es: 'Me salió torcido y me importa nada. Lo tallé con la navaja de un correntino que cumplió. Que quede acá clavado aunque nosotros no quedemos.', en: 'It came out crooked and I don\'t care. I carved it with the knife of a Correntino who kept his word. Let it stay nailed here even if we don\'t.' },
      { id: 'M12_CARTA_050', personaje: null, cara: null, hold: 0,
        es: 'Necesito salir de acá, pa. No aguanto más. Estoy solo. Me quiero ir a casa, pa. Me quiero ir a casa. Mateo.', en: 'I need to get out of here, Dad. I can\'t take it anymore. I\'m alone. I want to go home, Dad. I want to go home. Mateo.' },
    ],
  },
  M12_HIST: {
    id: 'M12_HIST', tipo: 'VN',
    titulo: 'RFA SIR TRISTRAM · 8 JUNIO 1982', placa: 'radio', img: 'M12_HIST',
    lineas: [
      { id: 'M12_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'El buque logístico fue alcanzado por bombas en Fitzroy, en el mismo ataque que castigó al Sir Galahad.', en: 'The logistics ship was hit by bombs at Fitzroy, in the same attack that struck Sir Galahad.' },
      { id: 'M12_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 2 tripulantes. El buque quedó fuera de combate.', en: '2 crew died. The ship was put out of action.' },
      { id: 'M12_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Aquel 8 de junio fue uno de los días más duros del conflicto, para los dos lados.', en: 'That June 8 was one of the hardest days of the conflict, for both sides.' },
    ],
  },
  M13_1: {
    id: 'M13_1', tipo: 'VN',
    titulo: 'APOYO A LOS MONTES', placa: 'linea_amanecer', img: 'M13_1',
    lineas: [
      { id: 'M13_1_010', personaje: null, cara: null, hold: 0,
        es: 'La superioridad tecnológica ya inclinó la guerra. De noche, las fragatas se acercan a la costa a martillar las posiciones argentinas antes de cada asalto. Por primera vez, los Fieles van a volar sobre las cabezas de los suyos.', en: 'Technological superiority has already tipped the war. At night, the frigates close on the coast to hammer the Argentine positions before each assault. For the first time, Plata Flight are going to fly over the heads of their own.' },
      { id: 'M13_1_020', personaje: null, cara: null, hold: 0,
        es: 'Y llega el dato que arma el final: el regimiento de Mateo quedó en primera línea, bajo ese bombardeo naval.', en: 'And then comes the news that sets up the ending: Mateo\'s regiment is on the front line, under that naval bombardment.' },
    ],
  },
  M13_2: {
    id: 'M13_2', tipo: 'VN',
    titulo: 'PEDIME QUE LLEGUE', placa: 'cabina_dia', img: 'M13_2',
    lineas: [
      { id: 'M13_2_010', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        es: 'Puma. Mi hijo está en ese monte, y le están tirando desde el mar con todo lo que tienen. Si nadie calla esos cañones esta noche, a la madrugada no hay monte.', en: 'Puma. My son is on that hill, and they\'re shelling it from the sea with everything they\'ve got. If nobody silences those guns tonight, by dawn there\'s no hill.' },
      { id: 'M13_2_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Es un viaje de ida, Tero. Esa flota tiene encima toda la defensa antiaérea que les queda. Y la Chancha está rota desde la noche del cordobés: vuela corto, no llega al sur. Sin Chancha no hay combustible de vuelta. ¿Entendés lo que te digo? No hay vuelta... asegurada.', en: 'It\'s a one-way trip, Tero. That fleet has all the air defense they have left. And the Chancha\'s been broken since the Cordobés\'s night: short legs, can\'t reach the south. No Chancha, no fuel home. You understand what I\'m telling you? There\'s no way back... guaranteed.' },
      { id: 'M13_2_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 2.0,
        es: 'Hay vuelta si sale todo perfecto. Nunca sale todo perfecto.', en: 'There\'s a way back if everything goes perfect. Nothing ever goes perfect.' },
      { id: 'M13_2_040', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        es: 'Entonces no me pidas que vuelva. Pedime que llegue.', en: 'Then don\'t ask me to come back. Ask me to get there.' },
      // POR UNICA VEZ LA TONADA NO TRAE CHISTE, TRAE FUEGO. Y cobra la Chancha de M6: se rompio
      // por el, y el lo sabe mejor que nadie.
      { id: 'M13_2_050', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        accion: 'Se para. Por única vez la tonada no trae chiste.',
        es: '¿Solo? ¿Vos estás en pedo, culiao? Seis veces me trajiste vivo a casa. SEIS. Y la Chancha se rompió por traerme a MÍ. Hoy te toca cobrar. Hoy el cielo te lo abrimos nosotros, aunque haya que empujar los misiles con la mano.', en: 'Alone? Are you out of your mind, you bastard? Six times you brought me home alive. SIX. And the Chancha broke bringing ME back. Today you get paid. Today we open the sky for you, even if we have to push the missiles away by hand.' },
      { id: 'M13_2_060', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        accion: 'Los mira. Mira la foto del Vasco y la gorra del Pichón colgadas en la pared. Sonríe por primera vez en tres misiones.',
        es: '...Plata Fiel completa, entonces. Una vez más.', en: '...Full Plata Flight, then. One more time.' },
    ],
  },
  M13_TARJETA: {
    id: 'M13_TARJETA', tipo: 'TARJETA',
    titulo: 'LA CENA', capitulo: 13,
    lineas: [
      { id: 'M13_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: '11 de junio de 1982 · HMS BROADSWORD', en: 'June 11, 1982 · HMS BROADSWORD' },
      { id: 'M13_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Apoyo a los montes: espantar a las fragatas que los martillan de noche.', en: 'OBJECTIVE · Support the hills: drive off the frigates hammering them at night.' },
    ],
  },
  M13_ASADO1: {
    id: 'M13_ASADO1', tipo: 'VN',
    titulo: 'EL ÚLTIMO ASADO', placa: 'fogon', img: 'M13_ASADO1',
    lineas: [
      // EL GESTO DEL TURCO (§9d, M13). Les habla bajito a los aviones, como a caballos antes de la
      // tormenta. NO LO CUENTA: se va al fuego y no dice nada. Es la ultima vez que los tres estan
      // enteros, y el unico que lo sabe es el.
      { id: 'M13_ASADO1_010', personaje: null, cara: null, hold: 3.0,
        es: 'Antes de sentarse, el Turco pasa por la línea de vuelo. Los tres aviones están cargados y quietos bajo la luna. Les pasa la mano por el ala, de uno en uno, y a cada uno le dice algo bajito. Después se va al fuego y no lo cuenta.', en: 'Before sitting down, Turco walks the flight line. The three planes are loaded and still under the moon. He runs his hand along each wing, one by one, and says something quietly to each. Then he goes to the fire and doesn\'t tell.' },
      { id: 'M13_ASADO1_020', personaje: null, cara: null, hold: 0,
        es: 'Detrás del hangar, un medio tambor con brasas. El Turco consiguió carne, nadie pregunta cómo. Gitano canta bajito una zamba, desafinando con dignidad.', en: 'Behind the hangar, half an oil drum full of embers. Turco got meat, nobody asks how. Gitano softly sings a zamba, off-key with dignity.' },
      { id: 'M13_ASADO1_030', personaje: null, cara: null, hold: 0,
        es: 'Sobre la mesa, contra la damajuana, la foto de la vieja del Vasco. Al lado, la libreta del Pichón. Los que no están en la mesa, en la mesa.', en: 'On the table, propped against the wine jug, the photo of Vasco\'s mother. Next to it, Pichón\'s notebook. Those who aren\'t at the table, at the table.' },
      // LA FECHA IMPORTA: el asado es el 11 y el debut fue el 13. «Mañana» era un error de hecho.
      // Y la linea de Puma en el medio deja respirar el remate.
      { id: 'M13_ASADO1_040', personaje: 'GITANO', cara: 'gitano_neutro', hold: 1.0,
        es: 'Che, ¿saben que pasado mañana debuta Argentina en el Mundial? En España. Contra Bélgica.', en: 'Hey, you know Argentina plays its first World Cup match the day after tomorrow? In Spain. Against Belgium.' },
      { id: 'M13_ASADO1_050', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        accion: 'Mirando el fuego.',
        es: 'Mirá vos. Argentina juega.', en: 'Look at that. Argentina\'s playing.' },
      { id: 'M13_ASADO1_060', personaje: 'GITANO', cara: 'gitano_neutro', hold: 3.0,
        es: 'Acá también juega Argentina. Todos los días. Pero estos partidos no los pasan por la tele.', en: 'Argentina plays here too. Every day. But these matches they don\'t show on TV.' },
      // EL COBRO DE M2. Alla el Gitano dijo THANK YOU y explico por que: «si digo gracias me sacan
      // de la ronda, y yo de la ronda no me voy». Era una promesa. Acá la rompe, en castellano, sin
      // levantarse, la noche antes de la ultima mision.
      //
      // NADIE SE LO HACE NOTAR, y eso es todo el peso de la escena: los tres en esa mesa saben
      // exactamente que acaba de decir, y ninguno tiene ganas de decirlo en voz alta. Es el puente
      // a la unica vez que el Gitano habla en serio, que es la escena siguiente.
      { id: 'M13_ASADO1_070', personaje: null, cara: null, hold: 1.5,
        es: 'El Turco ceba y le alcanza el mate al Gitano.', en: 'Turco pours and hands the mate to Gitano.' },
      { id: 'M13_ASADO1_080', personaje: 'GITANO', cara: 'gitano_neutro', hold: 3.0,
        accion: 'Lo agarra con una sola mano, sin levantarse.',
        es: 'Gracias.', en: 'Thanks.' },
      { id: 'M13_ASADO1_090', personaje: null, cara: null, hold: 4.0,
        es: 'Lo dijo en castellano. El Turco no levanta la vista del fuego. Nadie corrige nada, nadie se lo hace notar. El mate sigue la ronda, y la próxima vez le pasa por al lado y él ni lo mira.', en: 'He said it in Spanish. Turco doesn\'t look up from the fire. Nobody corrects anything, nobody points it out. The mate keeps going round, and the next time it passes him by he doesn\'t even look at it.' },
    ],
  },
  M13_ASADO2: {
    id: 'M13_ASADO2', tipo: 'VN',
    titulo: 'LA ÚNICA VEZ QUE EL GITANO HABLA EN SERIO', placa: 'fogon', img: 'M13_ASADO2',
    lineas: [
      // LA UNICA VEZ QUE EL GITANO HABLA EN SERIO. Va en tres tiempos con el mate en el medio, no
      // en un bloque: el silencio entre una y otra es lo que la hace confesion y no discurso.
      { id: 'M13_ASADO2_010', personaje: 'GITANO', cara: 'gitano_neutro', hold: 2.5,
        es: 'El "perdoname" del Vasco no me lo puedo sacar. Yo sé lo que es tener algo que pedirle perdón a la vieja de uno.', en: 'Vasco\'s "forgive me" — I can\'t shake it. I know what it is to have something to ask your mother\'s forgiveness for.' },
      { id: 'M13_ASADO2_020', personaje: 'GITANO', cara: 'gitano_neutro', hold: 2.0,
        accion: 'Ceba y pasa el mate.',
        es: 'Mi viejo pegaba. Fuerte... Seguido... A todos... Yo me crié adivinando de qué humor venía por cómo sonaba la puerta al llegar.', en: 'My old man hit. Hard... Often... All of us... I grew up guessing what mood he was in by the sound of the door when he got home.' },
      { id: 'M13_ASADO2_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 3.0,
        accion: 'Mira el fuego.',
        es: 'Y un día decidí que yo iba a ser exactamente lo contrario de eso. Todo lo contrario, todo el tiempo, aunque me costara. Así que no, muchachos: no soy gracioso. Soy lo contrario de mi viejo. Es distinto. Cuesta más.', en: 'And one day I decided I was going to be the exact opposite of that. The total opposite, all the time, even if it cost me. So no, boys: I\'m not funny. I\'m the opposite of my old man. It\'s different. It costs more.' },
      { id: 'M13_ASADO2_040', personaje: 'EL TURCO', cara: 'turco_sonrisa', hold: 2.0,
        accion: 'Después de un rato largo.',
        es: 'Te salió bien, cordobés.', en: 'Turned out good, Cordobés.' },
      { id: 'M13_ASADO2_050', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 1.5,
        accion: 'La sonrisa volviendo.',
        es: 'Bueno, basta que me emociono.', en: 'Alright, enough, I\'m getting emotional.' },
      { id: 'M13_ASADO2_060', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 0,
        accion: 'Mirando la foto.',
        es: '¿Me la prestás mañana? La llevo conmigo. Que la vieja vuele una vez con la escuadrilla del hijo.', en: 'Can I borrow it tomorrow? I\'ll take it with me. Let his mother fly once with her son\'s flight.' },
      { id: 'M13_ASADO2_070', personaje: 'EL TURCO', cara: 'turco_sonrisa_triste', hold: 0,
        es: '(alzando el vaso de vino en tetra) Por los que no están en la mesa.', en: '(raising his glass of boxed wine) To the ones who aren\'t at the table.' },
      { id: 'M13_ASADO2_080', personaje: 'TODOS', cara: null, hold: 0,
        es: 'Por los que no están.', en: 'To the ones who aren\'t here.' },
    ],
  },
  M13_CARTA: {
    id: 'M13_CARTA', tipo: 'TIERRA',
    titulo: 'LA ÚLTIMA PÁGINA', placa: 'p1c_cuaderno',
    lineas: [
      { id: 'M13_CARTA_010', personaje: null, cara: null, hold: 0,
        es: 'Viejo: ya casi no queda nada acá. Te escribo igual, porque escribirte es la única costumbre buena que me queda. Aunque nunca lo leas. Aunque te lo lea yo cuando vuelva.', en: 'Dad: there\'s almost nothing left here. I\'m writing anyway, because writing to you is the only good habit I have left. Even if you never read it. Even if I read it to you myself when I get back.' },
      { id: 'M13_CARTA_020', personaje: null, cara: null, hold: 0,
        es: 'Quedamos los pibes solos, cuidándonos entre nosotros. Nos tapamos, nos repartimos, nos aguantamos. En el peor lugar del mundo todavía hay pibes tapando a otros pibes. Eso también es la Patria, pá. Eso, y no los discursos.', en: 'It\'s just us kids now, looking after each other. We cover each other, we share, we hold each other up. In the worst place in the world there are still kids covering other kids. That\'s the Homeland too, Dad. That, and not the speeches.' },
      { id: 'M13_CARTA_030', personaje: null, cara: null, hold: 0,
        es: '¿Sabés qué me sostiene? La página del cuaderno del día que batiste las alas. Cuando pega el miedo la abro y me digo: mi viejo me vio. No estoy solo ni aunque esté solo.', en: 'You know what keeps me going? The notebook page from the day you waggled your wings. When the fear hits I open it and tell myself: my dad saw me. I\'m not alone even when I\'m alone.' },
    ],
  },
  M13_CARTA2: {
    id: 'M13_CARTA2', tipo: 'TIERRA',
    titulo: 'LA ÚLTIMA PÁGINA · II', placa: 'p1c_cuaderno', img: 'carta14_m13',
    lineas: [
      { id: 'M13_CARTA2_010', personaje: null, cara: null, hold: 0,
        es: 'Acá los pibes cantan bajito para no llorar. Ojalá algún día, allá, alguien cante por nosotros. Aunque sea una vez. Aunque sea bajito.', en: 'Here the kids sing quietly so they won\'t cry. I hope someday, back there, someone sings for us. Even just once. Even quietly.' },
      { id: 'M13_CARTA2_020', personaje: null, cara: null, hold: 0,
        es: 'Si no nos vemos: gracias por el cielo. Por el sapito, por el Rastrojero, por enseñarme a mirar para arriba. Voy a estar mirando para arriba hasta el final, buscándote. Si escucho un motor bien bajo, bien rasante, voy a saber que sos vos, y voy a estar tranquilo.', en: 'If we don\'t see each other: thank you for the sky. For the skipping stones, for the Rastrojero, for teaching me to look up. I\'ll be looking up till the end, searching for you. If I hear an engine really low, really rasante, I\'ll know it\'s you, and I\'ll be at peace.' },
      { id: 'M13_CARTA2_030', personaje: null, cara: null, hold: 0,
        es: 'Cuidámela a mamá. Y perdón por las mentiras del guiso, pero decíselas igual.', en: 'Look after Mom for me. And sorry about the stew lies, but tell them to her anyway.' },
      { id: 'M13_CARTA2_040', personaje: null, cara: null, hold: 0,
        es: 'Ser valiente no es no tener miedo, pá. Es escribirte igual, con la mano temblando.', en: 'Being brave isn\'t not being scared, Dad. It\'s writing to you anyway, with your hand shaking.' },
      { id: 'M13_CARTA2_050', personaje: null, cara: null, hold: 0,
        es: 'Te quiero, viejo. Volá bajo. Mateo.', en: 'I love you, Dad. Fly low. Mateo.' },
    ],
  },
  // LA UNICA CARTA DEL JUEGO, y el jugador NO LA PUEDE LEER. Se lo muestra escribir —la letra
  // apretada, los tachones, la lapicera que se frena y sigue— y nada mas. Esa ignorancia es
  // deliberada: es la misma que va a tener Norma durante años con el cuaderno.
  //
  // Se lee entera en EPI_A2, y SOLO en el Final A.
  M13_CARTA_NORMA: {
    id: 'M13_CARTA_NORMA', tipo: 'VN', titulo: 'POR LAS DUDAS', placa: 'm13_carta_locker',
    lineas: [
      { id: 'M13_CARTA_NORMA_010', personaje: null, cara: null, hold: 2.5,
        es: 'Las brasas apagándose. Esteban solo, con una hoja de block militar apoyada en la rodilla.', en: 'The embers dying. Esteban alone, a sheet of military notepaper resting on his knee.' },
      { id: 'M13_CARTA_NORMA_020', personaje: null, cara: null, hold: 3.5,
        es: 'La cámara lo muestra escribir: la letra apretada, los tachones, la lapicera que se frena y sigue. No deja leer ni una línea. Escribe mucho. Tacha más.', en: 'The camera shows him writing: cramped handwriting, crossings-out, the pen that stops and goes on. It won\'t let you read a single line. He writes a lot. Crosses out more.' },
      { id: 'M13_CARTA_NORMA_030', personaje: null, cara: null, hold: 3.0,
        es: 'Al final dobla la hoja en cuatro, despacio, y la mete en el sobre sin cerrar. En el frente escribe un solo nombre: Norma.', en: 'At the end he folds the sheet in four, slowly, and slips it into the envelope without sealing it. On the front he writes a single name: Norma.' },
      { id: 'M13_CARTA_NORMA_040', personaje: null, cara: null, hold: 4.0,
        es: 'La deja en su locker, apoyada contra la pared del fondo, parada, como quien deja algo que espera no necesitar. Cierra el locker. Se va a dormir.', en: 'He leaves it in his locker, propped upright against the back wall, like someone leaving something he hopes he won\'t need. Closes the locker. Goes to sleep.' },
    ],
  },
  // ---------- M14 · EL TERO ----------
  // COMO SE ENTERAN: de rebote, en un parte de rutina. Nadie grita. Y la coordenada que Condor lee
  // es el punto que Tero tiene subrayado en el mapa desde M12.
  M14_RADIO: {
    id: 'M14_RADIO', tipo: 'VN', titulo: 'UN PARTE DE RUTINA', placa: 'radio',
    lineas: [
      { id: 'M14_RADIO_010', personaje: null, cara: null, hold: 2.0,
        es: 'La sala de radio, de noche. Los tres escuchando el tráfico de Cóndor como todas las noches.', en: 'The radio room, at night. The three of them listening to Condor\'s traffic like every night.' },
      { id: 'M14_RADIO_020', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 3.0,
        accion: 'Leyendo, sin dramatismo, en el medio de un parte.',
        es: '…bombardeo naval previsto sobre posiciones del sector, efectivo 06:00. Unidades en el área: elementos del Regimiento… conscriptos clase 63…', en: '…naval bombardment scheduled on positions in the sector, effective 06:00. Units in the area: elements of Regiment… conscripts, class of \'63…' },
      { id: 'M14_RADIO_030', personaje: null, cara: null, hold: 4.0,
        es: 'Tero no escucha el resto. Esa coordenada la tiene subrayada en el mapa hace semanas. Se levanta despacio, va al mapa, apoya el dedo. Puma lo mira. El Gitano deja el mate por la mitad. Nadie grita.', en: 'Tero doesn\'t hear the rest. He\'s had that coordinate underlined on the map for weeks. He gets up slowly, goes to the map, puts his finger on it. Puma watches him. Gitano leaves his mate half-finished. Nobody shouts.' },
    ],
  },
  M14_1: {
    id: 'M14_1', tipo: 'VN',
    titulo: 'DENEGADA', placa: 'radio', img: 'M14_1',
    lineas: [
      { id: 'M14_1_010', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0,
        es: 'Plata Fiel, la misión está DENEGADA. No hay indicativo asignado. Sin reabastecedor no hay margen de combustible para el regreso. Repito: DENEGADA.', en: 'Plata Flight, the mission is DENIED. No call sign assigned. Without a tanker there\'s no fuel margin for the return. I repeat: DENIED.' },
      { id: 'M14_1_020', personaje: null, cara: null, hold: 0,
        es: 'Todas las misiones tuvieron su pájaro de código: Cauquén, Chimango, Hornero, Chajá. Esta noche el comando no asigna ninguno. Esta noche no los manda nadie: vuelan con el nombre propio.', en: 'Every mission had its code bird: Cauquén, Chimango, Hornero, Chajá. Tonight command assigns none. Tonight nobody sends them: they fly under their own names.' },
      { id: 'M14_1_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '(apaga la radio con dos dedos, tranquilo) Que me perdone el abuelo.', en: '(switches off the radio with two fingers, calm) Grandpa, forgive me.' },
    ],
  },
  M14_2: {
    id: 'M14_2', tipo: 'VN',
    titulo: 'EL PAGO DEL APODO', placa: 'linea_amanecer', img: 'M14_2',
    lineas: [
      // LO CONTESTA ESTEBAN. Puma pregunta y el que sabe es el: hace veinte años que vuela con ese
      // pajaro pintado. Que se lo explique Puma lo volveria una clase; que lo conteste el lo
      // vuelve una sentencia sobre si mismo.
      { id: 'M14_2_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        accion: 'Le aprieta el hombro.',
        es: 'Che, Tero. Veinte años con ese pájaro pintado. ¿Alguna vez te preguntaste qué hace el tero cuando el zorro se le acerca al nido?', en: 'Hey, Tero. Twenty years with that bird painted on. Ever wonder what the tero does when the fox gets near its nest?' },
      { id: 'M14_2_020', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 2.0,
        accion: 'La voz baja.',
        es: '…Grita lejos del nido. Se hace el herido.', en: '…It cries out far from the nest. Plays wounded.' },
      { id: 'M14_2_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Da la vida distrayendo, y el nido queda a salvo.', en: 'It gives its life as a decoy, and the nest stays safe.' },
      { id: 'M14_2_040', personaje: 'PUMA', cara: 'puma_ceno', hold: 2.5,
        es: 'Hoy tu nido está en ese mapa. Hoy todos somos teros. Nosotros distraemos: vos entrás y sacás a tu pibe. ¿Escuchaste, Aldao? A tu pibe.', en: 'Today your nest is on that map. Today we\'re all teros. We draw them off: you go in and get your kid out. You hear me, Aldao? Your kid.' },
      { id: 'M14_2_050', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0,
        es: '(la última sonrisa) Escuchame, Tero: llegá. Por el Vasco, por el Pichón, por todos los que no llegamos a nada: LLEGÁ.', en: '(the last smile) Listen, Tero: get there. For Vasco, for Pichón, for all of us who never got anywhere: GET THERE.' },
      { id: 'M14_2_060', personaje: 'EL TURCO', cara: 'turco_entendiste', hold: 0,
        accion: 'Le mete el pincel de las estrellitas en el bolsillo del traje.',
        es: 'Me lo devolvés mañana. ¿Me oíste? Mañana. Me lo trae usted personalmente, Primer Teniente, o lo voy a buscar yo a nado.', en: 'You bring \'im back to me tomorrow. You hear? Tomorrow. You bring \'im back personally, First Lieutenant, or I\'ll go get \'im myself, swimmin\'.' },
      // LOS TRES DESAYUNOS. Es la linea que dice que NADIE SE ESTA DESPIDIENDO: el Turco no despide
      // heroes, espera a tres para el desayuno. Se cobra sola en cualquiera de los dos finales.
      { id: 'M14_2_070', personaje: 'EL TURCO', cara: 'turco_ternura', hold: 3.0,
        accion: 'A los tres, señalándolos con el dedo, uno por uno.',
        es: 'Tres desayunos. Mañana sirvo TRES desayunos. El que falte me arruina la cuenta.', en: 'Three breakfasts. Tomorrow I\'m servin\' THREE breakfasts. Whoever\'s missin\' ruins my count.' },
      // EL RITUAL INVERTIDO — el cobro de M01_CINCO. Ya son tres, y dos de los tres estan rotos.
      // Nadie lo comenta. El jugador los aprendio en M1 sin saber que los estaba aprendiendo.
      { id: 'M14_2_080', personaje: null, cara: null, hold: 2.5,
        es: 'Puma mira la foto pegada en su panel —tres generaciones de uniforme, y él de chico a upa del abuelo— y la toca con dos dedos. Después da la vuelta a su avión y toca las tres cosas de siempre. Toca dos. Se queda. No termina. Se sube así.', en: 'Puma looks at the photo taped to his panel —three generations in uniform, and him as a boy in his grandfather\'s arms— and touches it with two fingers. Then he walks around his plane and touches the three usual things. He touches two. Stops. Doesn\'t finish. Climbs in like that.' },
      { id: 'M14_2_090', personaje: null, cara: null, hold: 2.5,
        es: 'El Gitano no le pone nombre. Camina hasta el suyo, apoya la frente en el fuselaje un segundo, y sube sin decir nada. Es la primera vez en catorce misiones que ese avión sale sin nombre.', en: 'Gitano doesn\'t give his a name. He walks to it, rests his forehead on the fuselage for a second, and climbs in without a word. It\'s the first time in fourteen missions that plane takes off with no name.' },
      { id: 'M14_2_100', personaje: null, cara: null, hold: 3.5,
        es: 'Tero toca el terito. Igual que siempre. Es el único de los tres que hace su gesto entero.', en: 'Tero touches the little tero. Same as always. He\'s the only one of the three who does his whole ritual.' },
    ],
  },
  M14_TARJETA: {
    id: 'M14_TARJETA', tipo: 'TARJETA',
    titulo: 'EL TERO', capitulo: 14,
    lineas: [
      { id: 'M14_TARJETA_010', personaje: null, cara: null, hold: 0,
        es: 'Madrugada del 12 de junio · HMS GLAMORGAN', en: 'Dawn, June 12 · HMS GLAMORGAN' },
      { id: 'M14_TARJETA_020', personaje: null, cara: null, hold: 0,
        es: 'OBJETIVO · Callar los cañones del HMS Glamorgan antes de las 06:00.', en: 'OBJECTIVE · Silence the guns of HMS Glamorgan before 06:00.' },
    ],
  },
  // FASE 1 — EL RELOJ. La UNICA radio de toda la mision, y es la que mata el margen comodo. De
  // aca al final el nivel es una flecha.
  M14_RELOJ: {
    id: 'M14_RELOJ', tipo: 'VN', titulo: 'ADELANTARON EL BOMBARDEO', placa: 'cabina_noche',
    lineas: [
      { id: 'M14_RELOJ_010', personaje: null, cara: null, hold: 2.0,
        es: 'A mitad de camino. El HUD marca la hora sin alarma: llegan con margen.', en: 'Halfway there. The HUD shows the time with no alarm: they\'ll arrive with margin to spare.' },
      { id: 'M14_RELOJ_020', personaje: 'EL TURCO', cara: 'turco_radio_grito', hold: 3.5,
        accion: 'Por handy, lejísimo, entre estática.',
        es: '…me copian… cambió el… ¡ADELANTARON EL BOMBARDEO! ¡No es a las seis, es—!', en: '…you copy… they changed the… THEY MOVED UP THE BOMBARDMENT! It\'s not at six, it\'s—!' },
      { id: 'M14_RELOJ_030', personaje: null, cara: null, hold: 3.0,
        es: 'Estática. Nada más. El margen cómodo acaba de morir.', en: 'Static. Nothing else. The comfortable margin just died.' },
    ],
  },
  M14_GITANO: {
    id: 'M14_GITANO', tipo: 'VN',
    titulo: 'PRIMER TERO', placa: 'cabina_noche', img: 'M14_GITANO',
    lineas: [
      { id: 'M14_GITANO_010', personaje: null, cara: null, hold: 1.5,
        es: 'El corredor de piquetes y la fragata de guardia. El Gitano se abre alto y ruidoso —el señuelo más alegre del Atlántico Sur— para que Tero y Puma pasen pegados al agua.', en: 'The picket corridor and the guard frigate. Gitano breaks off high and loud —the happiest decoy in the South Atlantic— so Tero and Puma can slip through hugging the water.' },
      // SE ABRE CON UNA LINEA SUYA (no se muere callado, que no es el) PERO NO ANUNCIA NADA: se
      // esta haciendo el payaso, como siempre. La muerte llega DESPUES y sin aviso.
      { id: 'M14_GITANO_020', personaje: 'GITANO', cara: 'gitano_neutro', hold: 1.5,
        es: '¡Acá estoy, ingleses! ¡Miren qué lindo brillo cordobés!', en: 'Here I am, English! Look at this pretty Córdoba shine!' },
      { id: 'M14_GITANO_030', personaje: null, cara: null, hold: 2.0,
        es: 'Los misiles suben hacia él. El Gitano quiebra como quiebra siempre, la gambeta cordobesa, y los misiles se desvían.', en: 'The missiles climb toward him. Gitano breaks the way he always breaks, the Cordobés dodge, and the missiles veer off.' },
      // EN ACCION Y SIN ANUNCIO: el ultimo misil, ya vencido, lo alcanza de rebote en el quiebre
      // final. Su ultima linea no habla de el.
      { id: 'M14_GITANO_040', personaje: 'GITANO', cara: 'gitano_neutro', hold: 1.0,
        es: 'Mandale saludos a tu pibe, Tero.', en: 'Say hi to your kid for me, Tero.' },
      { id: 'M14_GITANO_050', personaje: null, cara: null, hold: 3.0,
        es: 'Y el último, ya vencido, lo alcanza de rebote en el quiebre.', en: 'And the last one, already spent, catches him on the rebound in the break.' },
      { id: 'M14_GITANO_060', personaje: 'PUMA', cara: 'puma_roto', hold: 4.0,
        accion: 'Tres segundos después. La voz quebrada exactamente un milímetro.',
        es: 'Plata 3 fuera.', en: 'Plata 3 down.' },
    ],
  },
  M14_PUMA: {
    id: 'M14_PUMA', tipo: 'VN',
    titulo: 'SEGUNDO TERO', placa: 'cabina_noche', img: 'M14_PUMA',
    lineas: [
      { id: 'M14_PUMA_010', personaje: null, cara: null, hold: 1.5,
        es: 'Queda el enjambre de escolta: lo más denso del juego, imposible para dos.', en: 'What\'s left is the escort swarm: the densest thing in the game, impossible for two.' },
      { id: 'M14_PUMA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.0,
        es: 'Tero, voy a encargarme de esto y despejarte el camino. Quedate cerca mío, y apenas veas el espacio te metés y me pasás. No pierdas tiempo, yo me encargo del resto y después me sumo con vos.', en: 'Tero, I\'ll take care of this and clear your way. Stay close to me, and the moment you see a gap you slip in and pass me. Don\'t waste time, I\'ll handle the rest and catch up with you after.' },
      { id: 'M14_PUMA_030', personaje: 'ESTEBAN', cara: 'tero_preocupado', hold: 0.8,
        es: 'Puma, ¿vos estás seguro? Podemos juntos.', en: 'Puma, are you sure? We can do it together.' },
      { id: 'M14_PUMA_040', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.0,
        es: 'No hay tiempo. Tu pibe te necesita.', en: 'No time. Your kid needs you.' },
      { id: 'M14_PUMA_050', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 1.5,
        es: 'Gracias. De corazón.', en: 'Thank you. From the heart.' },
      // LA UNICA VEZ QUE SE LO OYE HUMANO ES ANTES DE MORIR, y es una puteada de cancha.
      { id: 'M14_PUMA_060', personaje: 'PUMA', cara: 'puma_neutro', hold: 2.0,
        accion: 'Riendo.',
        es: 'Qué quilombo, che. Voy a tener que sacar los prohibidos.', en: 'What a mess, huh. Guess I\'ll have to pull out the forbidden ones.' },
      { id: 'M14_PUMA_070', personaje: null, cara: null, hold: 3.0,
        es: 'Puma se mete solo. Dos minutos de maniobras que ningún tutorial enseñó, enemigos cayendo de a pares, y el jugador pasando por el costado y viendo, en el resto de la pantalla, por qué este señor era el capitán.', en: 'Puma goes in alone. Two minutes of maneuvers no tutorial ever taught, enemies falling in pairs, and the player slipping past along the side and seeing, in the rest of the screen, why this man was the captain.' },
      { id: 'M14_PUMA_080', personaje: 'PUMA', cara: 'puma_ceno', hold: 1.5,
        es: '¡MANDALE, TERO!', en: 'GO, TERO!' },
      // Y RECIEN ACA, tranquilo y casi divertido. No anuncia el sacrificio: informa un error.
      { id: 'M14_PUMA_090', personaje: 'PUMA', cara: 'puma_neutro', hold: 2.5,
        accion: 'Tranquilo, casi divertido.',
        es: 'Pifié. Me quedé sin combustible.', en: 'I blew it. I\'m out of fuel.' },
      { id: 'M14_PUMA_100', personaje: null, cara: null, hold: 3.0,
        es: 'Endereza el avión contra el buque de escolta principal y se va entero, con las tres generaciones pegadas al panel. La explosión más grande del juego. Su muerte es la puerta: abre el corredor final.', en: 'He lines his plane up on the main escort ship and goes in whole, with the three generations taped to his panel. The biggest explosion in the game. His death is the door: it opens the final corridor.' },
      { id: 'M14_PUMA_110', personaje: null, cara: null, hold: 3.0,
        es: 'Quedás solo en el cielo negro. Delante, la costa. El Glamorgan escupiendo fuego. Y detrás del fuego, el monte.', en: 'You\'re alone in the black sky. Ahead, the coast. The Glamorgan spitting fire. And behind the fire, the hill.' },
    ],
  },
  M14_TARDE: {
    id: 'M14_TARDE', tipo: 'VN',
    titulo: 'LLEGAR TARDE', placa: 'final_monte', img: 'M14_TARDE',
    lineas: [
      { id: 'M14_TARDE_010', personaje: null, cara: null, hold: 1.5,
        es: 'Nada. Restos, humo, columnas de agua. Sin música: viento, motor, y el pitido suave del reloj. A lo lejos, la silueta del buque de bombardeo en posición de tiro. Y detrás, en la costa, chiquito: el sector de Mateo.', en: 'Nothing. Wreckage, smoke, columns of water. No music: wind, engine, and the soft beep of the clock. In the distance, the silhouette of the bombardment ship in firing position. And behind it, on the coast, tiny: Mateo\'s sector.' },
      { id: 'M14_TARDE_020', personaje: null, cara: null, hold: 1.5,
        es: 'Llegás al alcance justo cuando el reloj muere. Soltás.', en: 'You get in range just as the clock dies. You release.' },
      // LAS TRAYECTORIAS QUE SE CRUZAN. Es el plano del juego entero: la venganza que llega y la
      // desgracia que ya partio, en la misma pantalla y al mismo tiempo.
      { id: 'M14_TARDE_030', personaje: null, cara: null, hold: 2.0,
        es: 'El misil corre bajo, rasante, como todo lo que este juego enseñó. Y cuando le faltan segundos, el buque completa su salva: sus proyectiles ya están en el aire, cruzándose en pantalla con el misil argentino que va a matarlo.', en: 'The missile runs low, rasante, like everything this game has taught. And with seconds to go, the ship completes its salvo: its shells are already in the air, crossing on screen with the Argentine missile that\'s about to kill it.' },
      { id: 'M14_TARDE_040', personaje: null, cara: null, hold: 2.5,
        es: 'El misil impacta. El buque muere. Y a lo lejos, la salva cae sobre el sector de Mateo. Columnas de tierra a contraluz del amanecer.', en: 'The missile hits. The ship dies. And in the distance, the salvo falls on Mateo\'s sector. Columns of earth against the dawn light.' },
      { id: 'M14_TARDE_050', personaje: null, cara: null, hold: 3.0,
        es: 'Plano de la cara de Tero, sin entender lo que acaba de ver. Llegó. Ganó. No alcanzó. Tres segundos. Nada más.', en: 'Close-up of Tero\'s face, not understanding what he just saw. He got there. He won. It wasn\'t enough. Three seconds. Nothing more.' },
      { id: 'M14_TARDE_060', personaje: 'ESTEBAN', cara: 'tero_roto', hold: 4.0,
        accion: 'Un susurro.',
        es: '…Llegué, Mateo. Llegué. Estoy acá arriba, hijo. Por favor, Mateo. Por favor.', en: '…I made it, Mateo. I made it. I\'m up here, son. Please, Mateo. Please.' },
      // EL TONEL BARRIL (M14-11) NO ENTRA, por decision del autor.
      { id: 'M14_TARDE_070', personaje: null, cara: null, hold: 3.0,
        es: 'Ninguna respuesta de tierra. Nunca más una respuesta de tierra.', en: 'No answer from the ground. Never again an answer from the ground.' },
    ],
  },
  M14_FINAL: {
    id: 'M14_FINAL', tipo: 'VN',
    titulo: 'EL COMBUSTIBLE JUSTO', placa: 'linea_noche', img: 'M14_FINAL',
    lineas: [
      { id: 'M14_FINAL_010', personaje: null, cara: null, hold: 2.0,
        es: 'Sobre el sector humeante aparece la última oleada. De frente. El mar abierto queda a la izquierda, y el HUD marca la ruta a casa.', en: 'Over the smoking sector the last wave appears. Head-on. Open sea is to the left, and the HUD marks the route home.' },
      // LA DECISION, SIN MENU (GUION_3 nota 7). No hay cartel, no hay opciones en pantalla y no hay
      // final correcto: lo que el jugador haga con el timon ES la decision. Por eso la escena
      // TERMINA ACA, sin remate: el narrador se calla y no vuelve hasta el epilogo que toque.
    ],
  },
  EPI_MESA1: {
    id: 'EPI_MESA1', tipo: 'VN',
    titulo: 'LOS DOS PLATOS', placa: 'cocina_gris', img: 'EPI_MESA1',
    lineas: [
      { id: 'EPI_MESA1_010', personaje: null, cara: null, hold: 0,
        es: 'La cocina del principio. Golpean la puerta: un uniformado, dos telegramas. Norma los deja sobre la mesa, uno al lado del otro, como dos cubiertos.', en: 'The kitchen from the beginning. A knock at the door: a man in uniform, two telegrams. Norma sets them on the table, side by side, like two place settings.' },
      { id: 'EPI_MESA1_020', personaje: null, cara: null, hold: 0,
        es: 'Pone la pava. Sirve la mesa para dos. Se sienta. Espera. La pava chifla y esta vez tampoco nadie la saca.', en: 'She puts the kettle on. Sets the table for two. Sits. Waits. The kettle whistles and this time, again, nobody takes it off.' },
      { id: 'EPI_MESA1_030', personaje: null, cara: null, hold: 0,
        es: 'El 13 de junio, el país miró el debut de Argentina en el Mundial de España. El 14, la guerra terminó. Los televisores estaban prendidos en otra cosa.', en: 'On June 13, the country watched Argentina\'s debut at the World Cup in Spain. On the 14th, the war ended. The TVs were on something else.' },
    ],
  },
  // ---------- FINAL A · QUEDARSE ----------
  // Esteban vira hacia la oleada y lo bajan sobre el nido. MUERE SIN SABER si Mateo lo vio: el
  // jugador tiene la respuesta —la leyo en el cuaderno, en M8— y no puede darsela. Esa es la
  // asimetria del juego entero, y aca se cobra por ultima vez.
  EPI_A1: {
    id: 'EPI_A1', tipo: 'VN', titulo: 'EL LOCKER DE ESTEBAN', placa: 'm13_carta_locker',
    lineas: [
      { id: 'EPI_A1_010', personaje: null, cara: null, hold: 2.5,
        es: 'La base, vacía. El locker de Esteban abierto, y el Turco con la cara de piedra sacando las cosas de a una.', en: 'The base, empty. Esteban\'s locker open, and Turco, stone-faced, taking things out one at a time.' },
      { id: 'EPI_A1_020', personaje: null, cara: null, hold: 3.0,
        es: 'Contra la pared del fondo, parada, hay una carta. En el frente, escrito con la letra apretada de un tipo que no escribe nunca, un solo nombre: Norma.', en: 'Against the back wall, standing upright, there\'s a letter. On the front, in the cramped hand of a man who never writes, a single name: Norma.' },
    ],
  },
  // LA UNICA CARTA DEL JUEGO. Esteban no le escribe a Mateo nunca — le escribe a Norma, una sola
  // vez, POR LAS DUDAS, la noche del asado y sin saber que al otro dia hay salida. El jugador la
  // ve escribir en M13 y no la puede leer. Recien la lee acá, y solo en este final.
  EPI_A2: {
    id: 'EPI_A2', tipo: 'CARTA', titulo: 'NORMA', placa: 'p3b_papeles',
    lineas: [
      { id: 'EPI_A2_010', personaje: null, cara: null, hold: 1.5,
        es: 'Norma: si estás leyendo esto es porque el Turco cumplió, así que primero: no te enojes con él, que él sólo cumple.', en: 'Norma: if you\'re reading this it\'s because Turco kept his word, so first of all: don\'t be mad at him, he\'s only keeping it.' },
      { id: 'EPI_A2_020', personaje: null, cara: null, hold: 1.5,
        es: 'No pasó nada, quedate tranquila. Te escribo por las dudas, nada más. Acá ya despedimos a varios amigos y aprendí que el momento de uno no avisa.', en: 'Nothing happened, don\'t worry. I\'m writing just in case, that\'s all. We\'ve already said goodbye to several friends here and I\'ve learned your moment doesn\'t give warning.' },
      { id: 'EPI_A2_030', personaje: null, cara: null, hold: 2.0,
        es: 'Hace unos días un pibe de veintidós años se comió un fierro que venía para mí: si estoy escribiendo esta carta, es gracias a él. Y si vos la estás leyendo… quiere decir que a mí también me llegó. Quiero que sepas que la peleé hasta el final para volver.', en: 'A few days ago a twenty-two-year-old kid took a hit that was coming for me: if I\'m writing this letter, it\'s thanks to him. And if you\'re reading it… it means mine came too. I want you to know I fought to the very end to come back.' },
      { id: 'EPI_A2_040', personaje: null, cara: null, hold: 2.0,
        es: 'Al nene no lo pude sacar de esto con mis contactos. Lo cuido desde el aire, que es el único idioma que hablo bien. Vos siempre decís que no sé decir las cosas, que todo lo digo arreglando el Rastrojero o cebando mate. Tenés razón. Por eso esta carta es corta.', en: 'I couldn\'t get the boy out of this with my contacts. I look after him from the air, the only language I speak well. You always say I don\'t know how to say things, that I say everything by fixing the Rastrojero or pouring mate. You\'re right. That\'s why this letter is short.' },
      { id: 'EPI_A2_050', personaje: null, cara: null, hold: 2.5,
        es: 'Te elegí a los veinte y te volvería a elegir ahora mismo, en esta pista helada, con el casco puesto. Al pibe lo hicimos bien, Norma. Lo hicimos tan bien que se puso la patria al hombro sin que nadie le enseñe. Eso es tuyo. Lo mejor de él es gracias a vos.', en: 'I chose you at twenty and I\'d choose you again right now, on this frozen strip, with my helmet on. We raised the boy right, Norma. So right that he shouldered the Homeland without anyone teaching him. That\'s yours. The best of him is thanks to you.' },
      { id: 'EPI_A2_060', personaje: null, cara: null, hold: 3.5,
        es: 'Viví, amor. No vivas en pausa. No te quedes de guardia en esa ventana esperando. Vos me enseñaste todo lo que sé de amar a alguien. Viví por los tres. Y cuando pase un avión volando bajo, miralo con ese orgullo tuyo que asusta. Somos nosotros, yendo a verte. Esteban.', en: 'Live, love. Don\'t live on pause. Don\'t stand guard at that window waiting. You taught me everything I know about loving someone. Live for the three of us. And when a plane flies over low, look at it with that pride of yours that scares people. That\'s us, coming to see you. Esteban.' },
    ],
  },
  // LA MESA. Norma pone los dos papeles enfrentados como dos cubiertos, y abre el cuaderno en la
  // primera pagina: el mismo dibujo con el que abrio el juego. Sostener el plano. Ella es la unica
  // que los lee a los dos — Esteban no leyo el cuaderno, y Mateo no leyo la carta.
  EPI_A3: {
    id: 'EPI_A3', tipo: 'VN', titulo: 'LOS DOS PAPELES', placa: 'mesa_dos_papeles',
    lineas: [
      { id: 'EPI_A3_010', personaje: null, cara: null, hold: 2.5,
        es: 'Años después, golpean una puerta. Una cocina en penumbra. Norma —más canas— firma y recibe un paquete del Ejército, pesado como un chico dormido. Adentro, el cuaderno Rivadavia hinchado de humedad.', en: 'Years later, a knock at a door. A kitchen in half-light. Norma —grayer now— signs for a package from the Army, heavy as a sleeping child. Inside, the Rivadavia notebook, swollen with damp.' },
      { id: 'EPI_A3_020', personaje: null, cara: null, hold: 2.0,
        es: 'Va al aparador y trae la carta, blanda de tanto doblarse, la que llegó hace años. Pone los dos papeles uno frente al otro, derechitos, como dos cubiertos.', en: 'She goes to the sideboard and brings the letter, soft from so much folding, the one that came years ago. She sets the two papers facing each other, nice and straight, like two place settings.' },
      { id: 'EPI_A3_030', personaje: null, cara: null, hold: 4.0,
        es: 'Abre el cuaderno en la primera página: un arroyo, un Rastrojero, un padre y un nene tirando piedritas.', en: 'She opens the notebook to the first page: a creek, a Rastrojero, a father and a boy skipping stones.' },
      // ACA NO VA NINGUNA LINEA MAS. GUION_3: «Sostener el plano. El jugador hace el resto solo».
      // Esteban murio sin saber si el pibe lo vio; la respuesta esta en una de esas hojas y el ya
      // no puede darla vuelta. Decirlo lo arruina.
    ],
  },

  // ---------- FINAL B · VOLVER (el oculto) ----------
  // Esteban vira al mar y llega. Y es el UNICO camino en el que alguna vez se entera: el cuaderno
  // le llega a el, y la respuesta se la da el Turco leyendo en voz alta, decadas tarde.
  EPI_B1: {
    id: 'EPI_B1', tipo: 'VN', titulo: 'LA MISMA COCINA', placa: 'cocina_calida',
    lineas: [
      { id: 'EPI_B1_010', personaje: null, cara: null, hold: 2.5,
        es: 'Años después. La misma cocina. Golpean la puerta con la encomienda y esta vez abre Esteban: más viejo, más flaco, la mano que firma temblando apenas.', en: 'Years later. The same kitchen. A knock at the door with the parcel, and this time Esteban opens: older, thinner, the hand that signs trembling just a little.' },
      { id: 'EPI_B1_020', personaje: null, cara: null, hold: 2.0,
        es: 'La mesa. El cuaderno. Lo abre en la primera página: el arroyo, el Rastrojero, el sapito. Y ahí se queda, con la mano apoyada en la hoja, sin animarse a pasarla.', en: 'The table. The notebook. He opens it to the first page: the creek, the Rastrojero, the skipping stone. And there he stays, his hand resting on the page, not daring to turn it.' },
      { id: 'EPI_B1_030', personaje: 'ESTEBAN', cara: 'tero_roto', hold: 3.0,
        accion: 'Lo cierra despacio.',
        es: '…No sé si estoy preparado hoy para ver esto.', en: '…I don\'t know if I\'m ready to see this today.' },
    ],
  },
  EPI_B2: {
    id: 'EPI_B2', tipo: 'VN', titulo: 'EL MATE', placa: 'cocina_calida',
    lineas: [
      { id: 'EPI_B2_010', personaje: null, cara: null, hold: 2.5,
        es: 'El Turco no contesta. Estira la mano, agarra el cuaderno como quien recibe una pieza delicada, y lo hojea él: el Colorado con capa, el barco chueco, la radio sola en el pozo, el sol de Claribel, la página del monte con el avión batiendo las alas.', en: 'Turco doesn\'t answer. He reaches out, takes the notebook like someone handed a delicate part, and leafs through it himself: Colorado in a cape, the crooked ship, the radio alone in the foxhole, Claribel\'s sun, the hill page with the plane waggling its wings.' },
      { id: 'EPI_B2_020', personaje: null, cara: null, hold: 2.5,
        es: 'Viejo, de civil, la gorra en la rodilla, ceba. Norma les deja la pava llena, apoya un plato de bizcochitos y sale al patio. Se la ve por la ventana, de espaldas, quieta, mirando el jazminero. Ella ya lloró lo suyo. Esto es de ellos.', en: 'Old, in civilian clothes, cap on his knee, he pours the mate. Norma leaves them the kettle full, sets down a plate of biscuits and goes out to the yard. You can see her through the window, back turned, still, looking at the jasmine. She\'s already cried hers. This is theirs.' },
      { id: 'EPI_B2_030', personaje: 'EL TURCO', cara: 'turco_sonrisa_triste', hold: 1.5,
        accion: 'Le alcanza el mate sin dejar de hojear.',
        es: '…El pibe dibujaba bien, ¿eh?', en: '…The kid could draw, eh?' },
      { id: 'EPI_B2_040', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 3.5,
        es: 'Mejor que yo para todo.', en: 'Better than me at everything.' },
      // la pausa larga del guion ES la linea: sin ella, la pregunta suena a conversacion.
      { id: 'EPI_B2_050', personaje: 'ESTEBAN', cara: 'tero_neutro', hold: 3.0,
        es: '¿Sabés que nunca supe si me vio? Ese día. Nunca supe.', en: 'You know I never found out if he saw me? That day. I never knew.' },
      { id: 'EPI_B2_060', personaje: 'EL TURCO', cara: 'turco_mate', hold: 3.0,
        accion: 'Ceba, tranquilo.',
        es: '…¿Y eso qué importa, m\'hijo? Vos lo viste a él. Con eso alcanza para toda una vida.', en: '…An\' what does that matter, son? You saw him. That\'s enough for a whole lifetime.' },
      { id: 'EPI_B2_070', personaje: null, cara: null, hold: 3.0,
        es: 'Esteban asiente. Toma el mate. Afuera, el jazminero. Sobre la mesa, la navaja del Colorado, que vino en la encomienda, apoyada contra la azucarera.', en: 'Esteban nods. Drinks the mate. Outside, the jasmine. On the table, Colorado\'s knife, which came in the parcel, propped against the sugar bowl.' },
    ],
  },
  // EL COBRO DE TODO. La pagina del monte (M8) vuelve por ultima vez, y la contesta el Turco
  // leyendo en voz alta. Es la UNICA vez en los dos finales en que Esteban se entera.
  EPI_B3: {
    id: 'EPI_B3', tipo: 'VN', titulo: 'ACÁ DICE QUE TE VIO', placa: 'cocina_calida',
    lineas: [
      { id: 'EPI_B3_010', personaje: null, cara: null, hold: 3.0,
        es: 'Y entonces el Turco se frena en una página. La lee. La vuelve a leer.', en: 'And then Turco stops on a page. Reads it. Reads it again.' },
      { id: 'EPI_B3_020', personaje: 'EL TURCO', cara: 'turco_aguanta_llanto', hold: 2.5,
        accion: 'La voz cambiada. Da vuelta el cuaderno para que lo vea.',
        es: '…M\'hijo. Acá dice que te vio.', en: '…Son. It says here he saw you.' },
      { id: 'EPI_B3_030', personaje: 'ESTEBAN', cara: 'tero_roto', hold: 3.5,
        accion: 'Se le llenan los ojos.',
        es: '¿Me vio?… ¡Me vio! ¡NORMA! ¡Mateo ese día me vio!', en: 'He saw me?… He saw me! NORMA! Mateo saw me that day!' },
      { id: 'EPI_B3_040', personaje: null, cara: null, hold: 4.0,
        es: 'Sin cartel. El mate quieto, el cuaderno abierto en la página del cielo. El Turco mira a Esteban abrazar a Norma, que entró corriendo secándose las manos. La cámara se aleja.', en: 'No caption. The mate still, the notebook open to the sky page. Turco watches Esteban hug Norma, who ran in drying her hands. The camera pulls away.' },
    ],
  },
  // ---------- CIERRE COMUN · lo corren LOS DOS FINALES ----------
  // Sobre fotografias reales: veteranos, el mar, Darwin, las cruces blancas. El juego da los
  // hechos y no adjetiva. La unica bandera que no saluda es la de los que los mandaron a morir.
  CIERRE_1: {
    id: 'CIERRE_1', tipo: 'VN', titulo: '14 DE JUNIO DE 1982', placa: 'radio',
    lineas: [
      { id: 'CIERRE_1_010', personaje: null, cara: null, hold: 3.0,
        es: 'El 14 de junio de 1982, tras setenta y cuatro días, cesaron los combates.', en: 'On June 14, 1982, after seventy-four days, the fighting ended.' },
      { id: 'CIERRE_1_020', personaje: null, cara: null, hold: 3.0,
        es: 'No volvieron el Vasco, ni el Pichón, ni el Gitano, ni el Puma. No volvió el cabo Aníbal Correa, que murió tapando con su cuerpo a un pibe que conocía hacía dos meses.', en: 'Vasco didn\'t come back, nor Pichón, nor Gitano, nor Puma. Corporal Aníbal Correa didn\'t come back; he died covering with his body a kid he\'d known for two months.' },
      { id: 'CIERRE_1_030', personaje: null, cara: null, hold: 3.0,
        es: 'Del otro lado del mar tampoco volvieron los suyos: pibes iguales a los nuestros, mandados por otros que miraron la guerra desde tierra firme, calientes, lejos.', en: 'On the other side of the sea their own didn\'t come back either: kids just like ours, sent by others who watched the war from solid ground, warm, far away.' },
      { id: 'CIERRE_1_040', personaje: null, cara: null, hold: 3.5,
        es: 'Ninguno de ellos eligió esta guerra.', en: 'None of them chose this war.' },
      { id: 'CIERRE_1_050', personaje: null, cara: null, hold: 3.0,
        es: 'Los mandó una dictadura que ya había hecho todo lo que hizo, y que necesitaba una bandera para taparlo.', en: 'They were sent by a dictatorship that had already done everything it did, and needed a flag to cover it up.' },
      { id: 'CIERRE_1_060', personaje: null, cara: null, hold: 3.0,
        es: 'A los de la clase 63 los habían incorporado en marzo. Los subieron a las islas con menos de seis meses de instrucción. Muchos apenas sabían cargar un arma.', en: 'The class of \'63 had been drafted in March. They were sent to the islands with less than six months of training. Many barely knew how to load a weapon.' },
      { id: 'CIERRE_1_070', personaje: null, cara: null, hold: 3.0,
        es: 'A los de la clase 62, que ya habían dado la baja y tenían el año completo, los llamaron de vuelta. Y hubo hombres más grandes, de otras clases, que no tenían ninguna obligación de ir y se ofrecieron igual.', en: 'The class of \'62, already discharged after their full year, were called back. And there were older men, from other classes, who had no obligation to go and volunteered anyway.' },
      { id: 'CIERRE_1_080', personaje: null, cara: null, hold: 3.5,
        es: 'A todos los mandaron sin abrigo, y los dejaron pasar hambre a doscientos metros de los depósitos. Y cuando volvieron, los escondieron: porque los sobrevivientes eran la prueba.', en: 'All of them were sent without warm clothing, and left to go hungry two hundred meters from the depots. And when they came back, they were hidden away: because the survivors were the proof.' },
      { id: 'CIERRE_1_090', personaje: null, cara: null, hold: 3.5,
        es: 'Del otro lado del mar, un gobierno que venía perdiendo encontró en esta guerra la forma de ganar. Hundió un crucero que navegaba fuera de la zona de exclusión y en dirección contraria, con más de mil hombres a bordo. Trescientos veintitrés se quedaron ahí.', en: 'On the other side of the sea, a government that had been losing found in this war a way to win. It sank a cruiser sailing outside the exclusion zone and heading away from it, with more than a thousand men aboard. Three hundred and twenty-three stayed there.' },
      { id: 'CIERRE_1_100', personaje: null, cara: null, hold: 4.0,
        es: 'Los de arriba, de los dos lados, salieron ganando de una manera o de otra. Los de abajo, de los dos lados, están en Darwin y en el fondo del mar.', en: 'Those at the top, on both sides, came out winning one way or another. Those at the bottom, on both sides, are in Darwin and at the bottom of the sea.' },
    ],
  },
  // EL NARWAL VA ULTIMO Y SOLO. Es el unico parrafo del cierre que el jugador puede atar a algo que
  // JUGO —las charlas de M4 y el silencio de M5—, y en el medio de la lista se leeria como un dato
  // mas. Aca se entera de como termino, igual que se entero la escuadrilla: nunca.
  CIERRE_2: {
    id: 'CIERRE_2', tipo: 'VN', titulo: 'EL NARWAL', placa: 'radio',
    lineas: [
      { id: 'CIERRE_2_010', personaje: null, cara: null, hold: 3.0,
        es: 'Y hubo un barco pesquero llamado Narwal. Setenta metros, tripulación civil, sin un arma a bordo.', en: 'And there was a fishing boat called Narwal. Seventy meters, civilian crew, not a single weapon aboard.' },
      { id: 'CIERRE_2_020', personaje: null, cara: null, hold: 3.0,
        es: 'Pasó tres semanas adentro del bloqueo tirando la red para que le creyeran, y mandando por radio todo lo que veía pasar.', en: 'It spent three weeks inside the blockade casting its net so they\'d believe it, and radioing everything it saw go by.' },
      { id: 'CIERRE_2_030', personaje: null, cara: null, hold: 4.0,
        es: 'El 9 de mayo lo encontraron dos Harriers. Volvieron todos menos uno: Omar Rupp, contramaestre. Su cuerpo no volvió.', en: 'On May 9 two Harriers found it. Everyone came back but one: Omar Rupp, boatswain. His body never came back.' },
      { id: 'CIERRE_2_040', personaje: null, cara: null, hold: 4.5,
        es: 'A los que pelearon —a los de los dos lados— este juego los respeta por igual. La única bandera que no saluda es la de los que los mandaron a morir.', en: 'Those who fought —on both sides— this game respects equally. The only flag it doesn\'t salute is that of the ones who sent them to die.' },
    ],
  },
  // LA CARTELA, LA FRASE Y LA DEDICATORIA.
  // ⚠ LA LISTA DE PAISES ESTA SIN VERIFICAR (GUION_3: «confirmar lista y que aporto cada uno antes
  // de nombrar a nadie»). Hasta que el historiador la cierre va solo el Peru, que si esta
  // verificado — ver PREGUNTAS_HISTORICAS.md. Nombrar de mas seria peor que nombrar de menos.
  CIERRE_3: {
    id: 'CIERRE_3', tipo: 'CARTA', titulo: 'ANTES DE LOS CRÉDITOS', placa: 'p3b_papeles',
    lineas: [
      { id: 'CIERRE_3_010', personaje: null, cara: null, hold: 4.0,
        es: 'A los pueblos que nos tendieron una mano cuando el mundo miraba para otro lado. Al Perú, el primero.', en: 'To the peoples who held out a hand when the world looked the other way. To Peru, the first.' },
      { id: 'CIERRE_3_020', personaje: null, cara: null, hold: 5.0,
        es: '«Allá hay gente tan buena como acá, lo que pasa es que no nos dejan conocernos. Si las naciones dejaran conocer a su gente buena, no viviríamos en este infierno.» — Diego Iorio', en: '«There are people over there as good as here, it\'s just that they don\'t let us get to know each other. If nations let their good people know each other, we wouldn\'t live in this hell.» — Diego Iorio' },
      { id: 'CIERRE_3_030', personaje: null, cara: null, hold: 4.0,
        es: 'Las Islas Malvinas continúan siendo objeto de un reclamo de soberanía por parte de la República Argentina, sostenido por medios diplomáticos y conforme al derecho internacional.', en: 'The Malvinas Islands remain the subject of a sovereignty claim by the Argentine Republic, pursued through diplomatic means and in accordance with international law.' },
      { id: 'CIERRE_3_040', personaje: null, cara: null, hold: 4.5,
        es: 'En homenaje a los caídos, a los veteranos y a sus familias. De los dos lados del mar. Y a los mecánicos, que contaban lo que volvía.', en: 'In tribute to the fallen, to the veterans and to their families. On both sides of the sea. And to the mechanics, who counted what came back.' },
    ],
  },
  // POST-CREDITOS. La seño ES Claribel, la nena de nueve años de Villa Mercedes que en M9 le
  // escribio a Mateo «cuando seas viejito contame como era el mar de ahi». Se cierra con UNA SOLA
  // PALABRA, en boca del pibe, y no se explica nunca. El que leyo esa pagina se da cuenta.
  POSTCRED: {
    id: 'POSTCRED', tipo: 'VN', titulo: 'EL PIBE DE LA 10', placa: 'museo',
    lineas: [
      { id: 'POSTCRED_010', personaje: null, cara: null, hold: 2.5,
        es: 'El museo escolar. La vitrina, con el cuaderno abierto en la página del monte. Un pibe con la 10 de la tercera estrella.', en: 'The school museum. The display case, with the notebook open to the hill page. A kid wearing the 10 with the third star.' },
      { id: 'POSTCRED_020', personaje: 'PIBE', cara: 'pibe_diez_asombro', hold: 1.0,
        es: 'Seño Claribel… ¿y volvieron?', en: 'Miss Claribel… and did they come back?' },
      { id: 'POSTCRED_030', personaje: 'SEÑO', cara: 'claribel_neutro', hold: 1.5,
        es: 'Algunos. Otros se quedaron cuidando las islas.', en: 'Some did. Others stayed behind, watching over the islands.' },
      { id: 'POSTCRED_040', personaje: 'PIBE', cara: 'pibe_diez_timido', hold: 0.8,
        accion: 'Sin despegar los ojos del cuaderno.',
        es: '¿Y ganaron?', en: 'And did they win?' },
      // LA UNICA VEZ EN TODO EL JUEGO que alguien contesta esa pregunta de frente. Va ANTES de la
      // frase a proposito: la frase no celebra un triunfo, viene despues de un no.
      { id: 'POSTCRED_050', personaje: 'SEÑO', cara: 'claribel_neutro', hold: 3.5,
        es: 'No.', en: 'No.' },
      { id: 'POSTCRED_060', personaje: 'PIBE', cara: 'pibe_diez_timido', hold: 2.0,
        es: '…Ah.', en: '…Oh.' },
      { id: 'POSTCRED_070', personaje: 'SEÑO', cara: 'claribel_calida', hold: 1.5,
        accion: 'Se agacha a su altura y le acomoda el cuello de la camiseta. El gesto viene primero, la frase después.',
        es: 'El chico que escribió esto tenía la misma edad que tu hermano. Hasta el último día estuvo escribiendo este cuaderno.', en: 'The boy who wrote this was the same age as your brother. He kept writing this notebook until his very last day.' },
      { id: 'POSTCRED_080', personaje: 'SEÑO', cara: 'claribel_emocionada', hold: 4.0,
        es: 'Lo que importa es que ellos lo dieron todo con el corazón. Nunca, nunca, nunca. Nunca dudes del corazón de un argentino.', en: 'What matters is that they gave everything, with all their heart. Never, never, never. Never doubt the heart of an Argentine.' },
      // G-06: la respuesta de Mateo a Claribel, escrita y nunca enviada, sigue entre esas paginas.
      // Ella esta parada frente a una vitrina que contiene una carta dirigida a ella. NO SE
      // SUBRAYA: es un plano de un segundo de mas y nada mas.
      { id: 'POSTCRED_090', personaje: null, cara: null, hold: 3.0,
        es: 'El pibe apoya la mano en el vidrio. La seño se queda mirando el cuaderno un segundo de más.', en: 'The kid rests his hand on the glass. The teacher keeps looking at the notebook a second too long.' },
      { id: 'POSTCRED_100', personaje: null, cara: null, hold: 5.0,
        es: '«Volveremos. Volveremos otra vez.»', en: '«We will return. We will return once more.»' },
    ],
  },
  M14_HIST: {
    id: 'M14_HIST', tipo: 'VN',
    titulo: 'HMS GLAMORGAN · 12 JUNIO 1982', placa: 'radio', img: 'M14_HIST',
    lineas: [
      { id: 'M14_HIST_010', personaje: null, cara: null, hold: 0,
        es: 'En la madrugada del 12 de junio, mientras daba fuego naval sobre los montes, el Glamorgan fue alcanzado por un Exocet lanzado desde una rampa improvisada en tierra.', en: 'In the early hours of June 12, while giving naval fire on the hills, the Glamorgan was hit by an Exocet launched from a makeshift ramp on land.' },
      { id: 'M14_HIST_020', personaje: null, cara: null, hold: 0,
        es: 'Murieron 14 tripulantes. Fue el último buque británico alcanzado en la guerra.', en: '14 crew died. It was the last British ship hit in the war.' },
      { id: 'M14_HIST_030', personaje: null, cara: null, hold: 0,
        es: 'Al barco que castigaba el monte le pegaron desde tierra y desde el aire a la vez.', en: 'The ship pounding the hill was struck from land and from the air at the same time.' },
      { id: 'M14_HIST_040', personaje: null, cara: null, hold: 0,
        es: 'El 14 de junio de 1982, tras 74 días, cesaron los combates.', en: 'On June 14, 1982, after 74 days, the fighting ended.' },
    ],
  },

  // ---------- CHARLAS EN VUELO (tipo 'VUELO', SPEC_CHARLAS_VUELO RF-05) ----------
  // Se cuelgan de un TRAMO, no de una secuencia: ver el campo `charla:` en data/missions.js.

  // ---------- LA RADIO DEL OBJETIVO (G-08) ----------
  // El jugador tiene que enterarse de a que va la mision MIENTRAS VUELA, no solo leyendo la
  // tarjeta. La tarjeta es para el que lee; esto es para el que ya esta volando, y es como los
  // pilotos lo recibian de verdad.
  //
  // CADA UNA ABRE CON SU INDICATIVO (GUION_3 §4, el aviario): apodos humanos para la gente, aves
  // para la radio. Cauquen, Chimango, Benteveo, Albatros... Se dicen una vez por mision y nadie
  // los explica — y por eso, cuando en M14 Condor dice «no hay indicativo asignado», el jugador
  // sabe exactamente que se rompio aunque no lo pueda nombrar.
  //
  // M14 NO TIENE ESCENA DE OBJETIVO, Y ES A PROPOSITO. Esa noche la mision esta DENEGADA: no hay
  // pajaro, no hay orden y no hay nadie mandandolos. Puma apaga la radio con dos dedos. Ponerle
  // una radio de objetivo seria contradecir la escena que abre la mision.
  //
  // Ninguna llega a los 23 s de CHV_MAX_S.
  M01_OBJETIVO: {
    id: 'M01_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M01_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Cauquén, aquí Cóndor. Adaptación sobre mar abierto, rumbo sudeste.', en: 'Cauquén Flight, Condor here. Open-sea training, heading southeast.' },
      { id: 'M01_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.8,
        es: 'No hay nada que atacar hoy. Hay que aprender a volar abajo: cuanto más pegado al agua, mejor. Buen vuelo.', en: 'Nothing to attack today. Learn to fly low: the closer to the water, the better. Good flight.' },
      // (M01_OBJETIVO_030, Puma «Vení atrás mío…», salio el 18/9: era la entrada al modo SEGUIR)
    ],
  },
  M02_OBJETIVO: {
    id: 'M02_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M02_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Chimango, aquí Cóndor. Cruce de costa autorizado.', en: 'Chimango Flight, Condor here. Coast crossing cleared.' },
      { id: 'M02_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.0,
        es: 'Radar activo en toda la aproximación. Entran, cruzan y vuelven. Nada más. Buen vuelo.', en: 'Radar active the whole approach. In, across, and back. That\'s all. Good flight.' },
      { id: 'M02_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.2,
        es: 'Chimango copia. Pegaditos.', en: 'Chimango copies. Tight.' },
    ],
  },
  M03_OBJETIVO: {
    id: 'M03_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M03_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Benteveo, aquí Cóndor. Patrulla de reconocimiento costero.', en: 'Benteveo Flight, Condor here. Coastal recon patrol.' },
      { id: 'M03_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.0,
        es: 'Blancos de oportunidad nada más: boyas, un radar portátil si aparece. Sin presión. Buen vuelo.', en: 'Targets of opportunity only: buoys, a portable radar if one shows. No pressure. Good flight.' },
      { id: 'M03_OBJETIVO_030', personaje: 'EL TURCO', cara: 'turco_radio_desconfiado', hold: 1.5,
        es: 'Y me lo prueban despacio al invento del changuito, ¿eh? Despacio.', en: 'An\' you test the kiddo\'s invention slow, eh? Slow.' },
    ],
  },
  M04_OBJETIVO: {
    id: 'M04_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M04_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Albatros, aquí Cóndor. Blanco: destructor, clase 42.', en: 'Albatros Flight, Condor here. Target: Type 42 destroyer.' },
      { id: 'M04_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Es el que le da cobertura al resto de la flota. Si cae ése, el resto queda mirando. Buen vuelo.', en: 'She covers the rest of the fleet. If she goes down, the rest are left watching. Good flight.' },
    ],
  },
  M05_OBJETIVO: {
    id: 'M05_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M05_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Aguilucho, aquí Cóndor. Entrada al estrecho de San Carlos.', en: 'Aguilucho Flight, Condor here. Entering San Carlos Strait.' },
      { id: 'M05_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.0,
        es: 'Blanco: fragata en el fondeadero. Entran, sueltan y salen por el norte. Buen vuelo.', en: 'Target: frigate at anchor. In, release, out to the north. Good flight.' },
      { id: 'M05_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Nadie se hace el héroe ahí adentro. Entramos, soltamos, salimos.', en: 'Nobody plays hero in there. In, release, out.' },
    ],
  },
  M06_OBJETIVO: {
    id: 'M06_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M06_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Carancho, aquí Cóndor. Fragata al noroeste del estrecho.', en: 'Carancho Flight, Condor here. Frigate northwest of the strait.' },
      { id: 'M06_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Aviso de armamento: a esta altura la espoleta puede no armarse. Lo saben. Buen vuelo.', en: 'Weapons warning: at this height the fuze may not arm. You know it. Good flight.' },
      { id: 'M06_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Le pegamos igual. Que la bomba haga lo que pueda.', en: 'We hit it anyway. Let the bomb do what it can.' },
    ],
  },
  M07_OBJETIVO: {
    id: 'M07_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M07_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Zorzal, aquí Cóndor. Destructor en el estrecho.', en: 'Zorzal Flight, Condor here. Destroyer in the strait.' },
      { id: 'M07_OBJETIVO_015', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.8,
        es: 'Hoy cuelgan las españolas, con la espoleta nueva. Si pega, explota.', en: 'Today you carry the Spanish ones, new fuze. If it hits, it blows.' },
      { id: 'M07_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Feliz veinticinco, muchachos. A ver si me lo bajan. Buen vuelo.', en: 'Happy twenty-fifth, boys. Bring her down. Good flight.' },
    ],
  },
  M08_OBJETIVO: {
    id: 'M08_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M08_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Hornero, aquí Cóndor. Blanco: carguero grande, mucho porte.', en: 'Hornero Flight, Condor here. Target: big cargo ship, heavy tonnage.' },
      { id: 'M08_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Trae los helicópteros pesados. Si no llega, la infantería cruza la isla a pie. Buen vuelo.', en: 'She\'s bringing the heavy helicopters. If she doesn\'t arrive, the infantry walks. Good flight.' },
    ],
  },
  M09_OBJETIVO: {
    id: 'M09_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M09_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Golondrina, aquí Cóndor. Centro logístico en San Carlos.', en: 'Golondrina Flight, Condor here. Logistics hub at San Carlos.' },
      { id: 'M09_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Es lo más defendido que hay sobre las islas. No tengo mejores noticias. Buen vuelo.', en: 'Most defended spot on the islands. I\'ve got no better news. Good flight.' },
      { id: 'M09_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Pichón, vos pegado a mí. No te separás ni para respirar.', en: 'Pichón, stick to me. Don\'t break away even to breathe.' },
    ],
  },
  M10_OBJETIVO: {
    id: 'M10_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M10_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Chingolo, aquí Cóndor. Reconocimiento armado sobre las islas.', en: 'Chingolo Flight, Condor here. Armed recon over the islands.' },
      { id: 'M10_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Salen, miran, si hay algo lo tocan, y vuelven. El clima está peor que el enemigo. Buen vuelo.', en: 'Go out, look, hit anything there, come back. Weather\'s worse than the enemy. Good flight.' },
      { id: 'M10_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Y hoy el combustible se cuida. Lo que llevamos es lo que hay.', en: 'And today we save fuel. What we carry is all there is.' },
    ],
  },
  M11_OBJETIVO: {
    id: 'M11_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M11_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Calandria, aquí Cóndor. Apoyo sobre Fitzroy.', en: 'Calandria Flight, Condor here. Support over Fitzroy.' },
      { id: 'M11_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Buque de desembarco fondeado, con tropa a bordo. Está descargando. Buen vuelo.', en: 'Landing ship at anchor, troops aboard. She\'s unloading. Good flight.' },
    ],
  },
  M12_OBJETIVO: {
    id: 'M12_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M12_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Chajá, aquí Cóndor. Segunda salida sobre Fitzroy.', en: 'Chajá Flight, Condor here. Second sortie over Fitzroy.' },
      { id: 'M12_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'El otro buque sigue ahí. Mismo fondeadero, misma entrada. Buen vuelo.', en: 'Other ship\'s still there. Same anchorage, same way in. Good flight.' },
      { id: 'M12_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Otra vez. Ahora.', en: 'Again. Now.' },
    ],
  },
  M13_OBJETIVO: {
    id: 'M13_OBJETIVO', tipo: 'VUELO', titulo: 'OBJETIVO',
    lineas: [
      { id: 'M13_OBJETIVO_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Escuadrilla Caburé, aquí Cóndor. Apoyo a las posiciones de los montes.', en: 'Caburé Flight, Condor here. Support for the hill positions.' },
      { id: 'M13_OBJETIVO_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Hay fragatas dando fuego naval sobre nuestra gente. Hay que espantarlas de la costa. Buen vuelo.', en: 'Frigates shelling our people. Drive them off the coast. Good flight.' },
      { id: 'M13_OBJETIVO_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.5,
        es: 'Esta noche volamos sobre las cabezas de los nuestros. Ojo con lo que sueltan.', en: 'Tonight we fly over our own people. Watch what you drop.' },
    ],
  },
  // EL RITUAL DE CONDOR (GUION_3, M1). En el guion escrito esto se decia en tierra, antes de
  // subir; dicho EN VUELO es otra cosa — la voz entra por la radio con el avion ya volando y el
  // mar pasando abajo, que es como los pilotos la escuchaban de verdad. Es la formula que se va
  // a repetir doce veces y que en M14 se corta por la mitad: cuanto mas reconocible sea acá,
  // mas caro sale alla.
  //
  // CONDOR NO TIENE CARA a proposito (`condor_reposo` es el parlante, no un hombre): del otro
  // lado de la radio hay un comando, no un amigo. Es la unica voz de la campaña que se escucha
  // sin saber a quien se le esta escuchando.
  M01_RITUAL: {
    id: 'M01_RITUAL', tipo: 'VUELO', titulo: 'EL RITUAL',
    lineas: [
      { id: 'M01_RITUAL_010', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0.6,
        es: 'Plata Fiel, Plata Fiel. Aquí Cóndor.', en: 'Plata Flight, Plata Flight. Condor here.' },
      { id: 'M01_RITUAL_020', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0.5,
        es: 'Cielo despejado al sur. Viento en la cola.', en: 'Clear skies to the south. Tailwind.' },
      { id: 'M01_RITUAL_030', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 0.8,
        es: 'Reconocimiento de zona: vuelen bajito y a casa.', en: 'Area recon: fly low and come home.' },
      // el hold mas largo de la escena, y es el unico que importa: la formula termina, la radio
      // queda abierta un segundo, y lo unico que hay en pantalla son los aviones volando juntos
      { id: 'M01_RITUAL_040', personaje: 'CÓNDOR', cara: 'condor_reposo', hold: 1.2,
        es: 'Buena suerte, muchachos.', en: 'Good luck, boys.' },
    ],
  },
  // LA CONTESTACION DEL GITANO, y es una ESCENA APARTE por la regla de arriba: las seis lineas
  // juntas dan ~23 s contra un tope de 25, y una charla que roza el tope es una charla que el
  // dia que alguien alargue una linea se va a cortar sola. Partida en dos tramos, cada mitad
  // respira — y ademas el chiste llega DESPUES del silencio, que es donde funciona.
  // EL NARWAL (GUION_3 M4/M5, §3.9) COMO CHARLA EN VUELO. Antes esto vivia en `data/strings.js`
  // como 23 lineas de radio en mayusculas, una por tramo. Como escena de story.js gana tres cosas
  // que la radio no puede dar: HOLDS (los tres segundos de radio abierta de M5 son una linea con
  // su silencio, no un renglon que dice «...»), CARAS por linea, y el texto en el mismo archivo
  // que el resto del guion.
  //
  // Va partida en cinco (M4) y tres (M5) porque una escena VUELO tiene que entrar en CHV_MAX_S:
  // la cuenta es `max(1.6, caracteres/12) + hold` por linea, y ninguna de las ocho pasa de 23 s.
  // Cada pedazo se cuelga de un tramo consecutivo en data/missions.js.
  //
  // LA PLANTACION Y EL COBRO: en m4 los tramos van con `marcas: true` y el HUD marca las unidades
  // que Condor dicta; en m5 van con `marcas: false` y no marca nada. Esa es toda la explicacion
  // que el juego da de que el Narwal no esta mas, y no hace falta ninguna otra.
  M04_NARWAL_A: {
    id: 'M04_NARWAL_A', tipo: 'VUELO', titulo: 'LAS POSICIONES',
    lineas: [
      { id: 'M04_NARWAL_A_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Plata Fiel, anoto posiciones. Dos unidades al noreste, rumbo sur, velocidad diez.', en: 'Plata Flight, logging positions. Two units northeast, heading south, speed ten.' },
      { id: 'M04_NARWAL_A_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.8,
        es: 'Una tercera más atrás, sin confirmar.', en: 'A third further back, unconfirmed.' },
      { id: 'M04_NARWAL_A_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 1.2,
        es: 'Copiado, Cóndor.', en: 'Copy, Condor.' },
    ],
  },
  M04_NARWAL_B: {
    id: 'M04_NARWAL_B', tipo: 'VUELO', titulo: 'DE DÓNDE SALEN',
    lineas: [
      { id: 'M04_NARWAL_B_010', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.4,
        es: 'Cóndor, una pregunta de curioso nomás. ¿De dónde sacás vos todo eso?', en: 'Condor, just a curious question. Where do you get all that?' },
      { id: 'M04_NARWAL_B_020', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.8,
        es: 'Porque nosotros acá no vemos un carajo hasta que lo tenemos encima.', en: '\'Cause out here we can\'t see a damn thing till it\'s on top of us.' },
      { id: 'M04_NARWAL_B_030', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        accion: 'sin ningún énfasis, como quien lee una planilla',
        es: 'De un barco pesquero llamado Narwal.', en: 'From a fishing boat called Narwal.' },
      { id: 'M04_NARWAL_B_040', personaje: 'GITANO', cara: 'gitano_ceno', hold: 1.0,
        es: '…¿Un pesquero?', en: '…A fishing boat?' },
    ],
  },
  M04_NARWAL_C: {
    id: 'M04_NARWAL_C', tipo: 'VUELO', titulo: 'SETENTA METROS',
    lineas: [
      { id: 'M04_NARWAL_C_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.4,
        es: 'Un pesquero. Setenta metros. Tira la red, la levanta, la vuelve a tirar.', en: 'A fishing boat. Seventy meters. Casts the net, hauls it, casts again.' },
      { id: 'M04_NARWAL_C_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.0,
        es: 'Y mientras tanto anota todo lo que le pasa al lado.', en: 'And meanwhile logs everything that goes by.' },
      { id: 'M04_NARWAL_C_030', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.8,
        es: '¡Pará! ¿Me estás diciendo que la flota inglesa le está pasando por adelante a unos tipos que están pescando?', en: 'Hold on! The English fleet\'s sailing right past some guys fishing?' },
    ],
  },
  M04_NARWAL_D: {
    id: 'M04_NARWAL_D', tipo: 'VUELO', titulo: 'TRES SEMANAS',
    lineas: [
      { id: 'M04_NARWAL_D_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.0,
        es: 'Por adelante, por atrás y por arriba. Hace tres semanas.', en: 'Past, behind and over. For three weeks.' },
      { id: 'M04_NARWAL_D_020', personaje: 'GITANO', cara: 'gitano_risa_apagada', hold: 0.8,
        accion: 'la risa se le apaga sola',
        es: '…Tres semanas ahí adentro. ¿Y esos tipos qué son? ¿Marina?', en: '…Three weeks in there. And who are they? Navy?' },
      { id: 'M04_NARWAL_D_030', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.6,
        es: 'Un oficial a bordo. El resto, pescadores.', en: 'One officer aboard. The rest, fishermen.' },
      { id: 'M04_NARWAL_D_040', personaje: 'GITANO', cara: 'gitano_ceno', hold: 0.5,
        es: '¿Pescadores pescadores?', en: 'Fishermen fishermen?' },
      { id: 'M04_NARWAL_D_050', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.5,
        es: 'Pescadores pescadores.', en: 'Fishermen fishermen.' },
    ],
  },
  M04_NARWAL_E: {
    id: 'M04_NARWAL_E', tipo: 'VUELO', titulo: 'SIN NADA PARA TIRAR',
    lineas: [
      { id: 'M04_NARWAL_E_010', personaje: 'VASCO', cara: 'vasco_neutro', hold: 1.0,
        es: 'Sin nada para tirar.', en: 'Nothing to shoot with.' },
      { id: 'M04_NARWAL_E_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 2.0,
        es: 'Sin nada para tirar.', en: 'Nothing to shoot with.' },
      { id: 'M04_NARWAL_E_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 3.0,
        accion: 'casi para sí mismo, y es lo único que dice en todo el tramo',
        es: 'No son militares, Gitano. Y están más adentro que nosotros.', en: 'They\'re not military, Gitano. And they\'re further in than us.' },
    ],
  },
  M05_NARWAL_A: {
    id: 'M05_NARWAL_A', tipo: 'VUELO', titulo: 'POSICIONES',
    lineas: [
      { id: 'M05_NARWAL_A_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.5,
        es: 'Plata Fiel, posiciones.', en: 'Plata Flight, positions.' },
      { id: 'M05_NARWAL_A_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0.8,
        es: 'Actividad en San Carlos. Varias unidades.', en: 'Activity at San Carlos. Several units.' },
      { id: 'M05_NARWAL_A_030', personaje: 'GITANO', cara: 'gitano_neutro', hold: 0.6,
        es: '¿Varias cuántas, Cóndor?', en: 'How many is several, Condor?' },
      { id: 'M05_NARWAL_A_040', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 1.2,
        es: 'Varias. No tengo número.', en: 'Several. No number.' },
    ],
  },
  M05_NARWAL_B: {
    id: 'M05_NARWAL_B', tipo: 'VUELO', titulo: 'PREGUNTALE AL PESQUERO',
    lineas: [
      { id: 'M05_NARWAL_B_010', personaje: 'GITANO', cara: 'gitano_ceno', hold: 1.0,
        es: '¿Cómo que no tenés número? La otra vez me diste hasta la velocidad.', en: 'No number? Last time you gave me the speed.' },
      { id: 'M05_NARWAL_B_020', personaje: 'GITANO', cara: 'gitano_ceno', hold: 0.5,
        es: 'Cóndor. Preguntale al pesquero.', en: 'Condor. Ask the fishing boat.' },
      { id: 'M05_NARWAL_B_030', personaje: null, cara: null, hold: 3.0,
        accion: 'tres segundos de radio abierta: el ruido de fondo y nada más',
        es: '…', en: '…' },
      { id: 'M05_NARWAL_B_040', personaje: 'GITANO', cara: 'gitano_preocupado', hold: 1.0,
        es: 'Cóndor. El pesquero.', en: 'Condor. The boat.' },
      { id: 'M05_NARWAL_B_050', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 3.0,
        es: 'Hace doce días que no transmite.', en: 'No transmission in twelve days.' },
    ],
  },
  M05_NARWAL_C: {
    id: 'M05_NARWAL_C', tipo: 'VUELO', titulo: 'ENTRAMOS',
    lineas: [
      { id: 'M05_NARWAL_C_010', personaje: 'GITANO', cara: 'gitano_roto', hold: 2.5,
        accion: 'sin nada arriba, la voz plana',
        es: '…Copiado.', en: '…Copy.' },
      { id: 'M05_NARWAL_C_020', personaje: 'PUMA', cara: 'puma_ceno', hold: 1.5,
        es: 'Formación cerrada. Entramos.', en: 'Close formation. Going in.' },
    ],
  },
  // LOS AVISOS DE PUMA EN M1 (M1_CAMBIOS 7). En el tutorial el avion no se rompe: el golpe baja la
  // chapa y el que lo dice es Puma. Seco y corto, de jefe que cuida sin decirlo.
  AV_M1_AGUA: {
    id: 'AV_M1_AGUA', tipo: 'AVISO', titulo: 'PUMA · CONTRA EL AGUA',
    lineas: [
      { id: 'AV_M1_AGUA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Tero, eso fue el mar. Pegado, sí. Adentro, no.', en: 'Tero, that was the sea. Close, yes. In it, no.' },
      { id: 'AV_M1_AGUA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Sal en las alas, Tero. No en la cabina.', en: 'Salt on the wings, Tero. Not in the cockpit.' },
      { id: 'AV_M1_AGUA_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Un palmo más arriba. Un palmo nomás.', en: 'A hand higher. Just a hand.' },
    ],
  },
  AV_M1_CHOQUE: {
    id: 'AV_M1_CHOQUE', tipo: 'AVISO', titulo: 'PUMA · CONTRA ALGO',
    lineas: [
      { id: 'AV_M1_CHOQUE_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Te lo llevaste puesto. Mirá adelante, no el agua.', en: 'You ran right into it. Look ahead, not at the water.' },
      { id: 'AV_M1_CHOQUE_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¿Entero? Seguí. Y abrí los ojos.', en: 'In one piece? Keep going. And open your eyes.' },
      { id: 'AV_M1_CHOQUE_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Esa chapa te la va a cobrar el Turco.', en: 'Turco\'s going to charge you for that metal.' },
    ],
  },
  // EL RADAR QUE NO SE VE (M1_CAMBIOS 6): en M1 no hay barra ni misiles — cuando el avion sube por
  // encima del techo, le hablan. Condor solo se elige cerca de la base (`condorAlcance` de la
  // mision): mas lejos, la radio no llega y el banco queda en las dos de Puma.
  AV_M1_RADAR: {
    id: 'AV_M1_RADAR', tipo: 'AVISO', titulo: 'EL RADAR, POR RADIO',
    lineas: [
      { id: 'AV_M1_RADAR_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Numeral de Cauquén, altura excesiva. Descienda.', en: 'Cauquén wingman, altitude too high. Descend.' },
      { id: 'AV_M1_RADAR_020', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Esa altura es peligrosa, visible por el radar. Descienda.', en: 'That altitude is dangerous, radar can see you. Descend.' },
      { id: 'AV_M1_RADAR_030', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Primera regla, Tero. Pegado al agua.', en: 'First rule, Tero. Hug the water.' },
      { id: 'AV_M1_RADAR_040', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Ahí te ve el radar. Hoy es gratis; mañana no.', en: 'Radar sees you there. Today it\'s free; tomorrow it isn\'t.' },
    ],
  },
  // LA MEDIA VUELTA (M1_CAMBIOS 5): lo que se dice cuando la pantalla vuelve del negro y el avion ya
  // esta volando para el otro lado. Una sola linea: el corte ya conto lo que paso.
  AV_M1_VUELTA: {
    id: 'AV_M1_VUELTA', tipo: 'AVISO', titulo: 'PUMA · A CASA',
    lineas: [
      { id: 'AV_M1_VUELTA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Hasta acá llegamos, Tero. Media vuelta y a casa.', en: 'That\'s far enough, Tero. Turn around, head home.' },
    ],
  },
  // LA CHANCHA, NOMBRADA (M1_CAMBIOS 5). En M1 no se puede pedir —la vuelta dura menos que su cita—
  // asi que lo unico que se hace es decir que existe, en el tramo donde algun dia va a hacer falta.
  AV_M1_CHANCHA: {
    id: 'AV_M1_CHANCHA', tipo: 'AVISO', titulo: 'PUMA · LA CHANCHA',
    lineas: [
      { id: 'AV_M1_CHANCHA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Si algún día no te alcanza para volver, se pide la Chancha. Te da de tomar en el aire. Hoy alcanza.', en: 'If someday you\'re short to make it back, you call the Chancha. She feeds you in the air. Today you\'re fine.' },
    ],
  },
  // LA SUELTA, CANTADA POR PUMA (data/blanco.js, prueba t16 — pedido del autor 23/9: "que lo cante
  // Puma por radio, y seguro lo usemos en la mision 2"). Una seña por momento de la aproximacion, en
  // el orden en que se piden; systems/blanco.js decide CUANDO y la mision enchufa QUIEN por `avisos`.
  // Ninguna nombra una tecla: soltar es "soltá", como lo diria un jefe de escuadrilla.
  AV_T16_ASOMA: {
    id: 'AV_T16_ASOMA', tipo: 'AVISO', titulo: 'PUMA · EL BLANCO',
    lineas: [
      { id: 'AV_T16_ASOMA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Ahí está, Tero. Sobre el horizonte. No le saques los ojos de encima.', en: 'There it is, Tero. On the horizon. Don\'t take your eyes off it.' },
      { id: 'AV_T16_ASOMA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Blanco a la vista. Pegado al agua hasta que te diga.', en: 'Target in sight. Stay on the water till I say.' },
    ],
  },
  AV_T16_ALINEA: {
    id: 'AV_T16_ALINEA', tipo: 'AVISO', titulo: 'PUMA · ALINEARSE',
    lineas: [
      { id: 'AV_T16_ALINEA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Ponelo en la nariz. Derechito al medio.', en: 'Put it on your nose. Dead center.' },
      { id: 'AV_T16_ALINEA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Corregí. El blanco al centro, justo adelante.', en: 'Correct. Target centered, right ahead.' },
    ],
  },
  AV_T16_SUBE: {
    id: 'AV_T16_SUBE', tipo: 'AVISO', titulo: 'PUMA · SUBIR A SOLTAR',
    lineas: [
      { id: 'AV_T16_SUBE_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Ahora subí. Diez metros, no más.', en: 'Now climb. Ten meters, no more.' },
      { id: 'AV_T16_SUBE_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Un poco arriba, que desde el agua la bomba no despierta.', en: 'A little higher, from the water the bomb won\'t wake up.' },
    ],
  },
  AV_T16_BAJA: {
    id: 'AV_T16_BAJA', tipo: 'AVISO', titulo: 'PUMA · MUY ALTO',
    lineas: [
      { id: 'AV_T16_BAJA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Muy alto, Tero. Te van a ver. Bajá un poco.', en: 'Too high, Tero. They\'ll see you. Come down a bit.' },
    ],
  },
  AV_T16_ESPERA: {
    id: 'AV_T16_ESPERA', tipo: 'AVISO', titulo: 'PUMA · ESPERAR',
    lineas: [
      { id: 'AV_T16_ESPERA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Esperá… esperá…', en: 'Wait… wait…' },
      { id: 'AV_T16_ESPERA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Todavía no. Aguantá.', en: 'Not yet. Hold it.' },
    ],
  },
  AV_T16_SOLTA: {
    id: 'AV_T16_SOLTA', tipo: 'AVISO', titulo: 'PUMA · ¡AHORA!',
    lineas: [
      { id: 'AV_T16_SOLTA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Ahora! ¡Soltá!', en: 'Now! Release!' },
      { id: 'AV_T16_SOLTA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Soltá, soltá!', en: 'Release, release!' },
    ],
  },
  AV_T16_SALI: {
    id: 'AV_T16_SALI', tipo: 'AVISO', titulo: 'PUMA · LA SALIDA',
    lineas: [
      { id: 'AV_T16_SALI_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Arriba, por encima de los palos!', en: 'Up, over the masts!' },
      { id: 'AV_T16_SALI_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Pasale por arriba y quebrá!', en: 'Go over it and break!' },
    ],
  },
  AV_T16_ROCE: {
    id: 'AV_T16_ROCE', tipo: 'AVISO', titulo: 'PUMA · LOS PALOS',
    lineas: [
      { id: 'AV_T16_ROCE_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Te llevaste una antena puesta! Más arriba el salto, Tero.', en: 'You clipped an antenna! Jump higher, Tero.' },
    ],
  },
  AV_T16_CORTA: {
    id: 'AV_T16_CORTA', tipo: 'AVISO', titulo: 'PUMA · CORTA',
    lineas: [
      { id: 'AV_T16_CORTA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Corta. Soltaste temprano.', en: 'Short. Released early.' },
    ],
  },
  AV_T16_LARGA: {
    id: 'AV_T16_LARGA', tipo: 'AVISO', titulo: 'PUMA · LARGA',
    lineas: [
      { id: 'AV_T16_LARGA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Larga. Soltaste muy alto o muy tarde.', en: 'Long. Released too high or too late.' },
    ],
  },
  AV_T16_DORMIDA: {
    id: 'AV_T16_DORMIDA', tipo: 'AVISO', titulo: 'PUMA · NO DESPERTÓ',
    lineas: [
      { id: 'AV_T16_DORMIDA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Pegó y no despertó. Más alto la próxima.', en: 'Hit and didn\'t wake. Higher next time.' },
    ],
  },
  AV_T16_AVERIADO: {
    id: 'AV_T16_AVERIADO', tipo: 'AVISO', titulo: 'PUMA · TOCADO',
    lineas: [
      { id: 'AV_T16_AVERIADO_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Tocado. Con eso no alcanza.', en: 'Damaged. Not enough.' },
    ],
  },
  // LAS DOS BOMBAS (data/bombas.js): la MK-17 que pega y no explota, y la que explota despues
  AV_T16_FALLA: {
    id: 'AV_T16_FALLA', tipo: 'AVISO', titulo: 'PUMA · NO EXPLOTÓ',
    lineas: [
      { id: 'AV_T16_FALLA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Pegó y no explotó. Hiciste todo bien, Tero: fue la bomba.', en: 'Hit and didn\'t blow. You did it right, Tero: it was the bomb.' },
      { id: 'AV_T16_FALLA_020', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Otra más que no despierta. La tiraste perfecta. Es la bomba, Tero, no vos.', en: 'Another one that won\'t wake. Perfect drop. It\'s the bomb, Tero, not you.' },
      { id: 'AV_T16_FALLA_030', personaje: 'GITANO', cara: 'gitano_ceno', hold: 0,
        es: 'Adentro del casco y nada. Quinientos kilos de fierro inglés durmiendo la siesta.', en: 'Inside the hull and nothing. Five hundred kilos of English iron taking a nap.' },
    ],
  },
  AV_T16_FALLACAIDA: {
    id: 'AV_T16_FALLACAIDA', tipo: 'AVISO', titulo: 'PUMA · NO EXPLOTÓ',
    lineas: [
      { id: 'AV_T16_FALLACAIDA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'No explotó. Cayó poco: más alto y más temprano, que tenga tiempo de caer.', en: 'Didn\'t blow. Short fall: higher and earlier, give it time to drop.' },
    ],
  },
  AV_T16_TARDE: {
    id: 'AV_T16_TARDE', tipo: 'AVISO', titulo: 'PUMA · EXPLOTÓ',
    lineas: [
      { id: 'AV_T16_TARDE_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Explotó! Tarde, pero explotó.', en: 'It blew! Late, but it blew.' },
    ],
  },
  AV_T16_HUNDIDO: {
    id: 'AV_T16_HUNDIDO', tipo: 'AVISO', titulo: 'PUMA · ¡LE DISTE!',
    lineas: [
      { id: 'AV_T16_HUNDIDO_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: '¡Le diste, Tero! ¡Le diste en el medio!', en: 'You got it, Tero! Right in the middle!' },
    ],
  },
  AV_T16_REENCARE: {
    id: 'AV_T16_REENCARE', tipo: 'AVISO', titulo: 'PUMA · OTRA PASADA',
    lineas: [
      { id: 'AV_T16_REENCARE_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Sigue a flote. Damos la vuelta y otra pasada.', en: 'Still afloat. We come around for another pass.' },
    ],
  },
  AV_M1_PISO: {
    id: 'AV_M1_PISO', tipo: 'AVISO', titulo: 'PUMA · LA CHAPA EN EL PISO',
    lineas: [
      { id: 'AV_M1_PISO_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'Ese avión no aguanta otro así, Tero. Suave, detrás mío, y a casa.', en: 'That plane can\'t take another one like that, Tero. Easy, behind me, and home.' },
    ],
  },
  // LAS LECCIONES DE M1 (M1_CAMBIOS 8). Cada personaje explica un instrumento o un control a su
  // manera, y NINGUNO NOMBRA UNA TECLA: las teclas las pone el juego en la pausa, sacadas de la
  // tabla de CONTROLES y segun se juegue con teclado o con joystick. Cuando y con que foco se dice
  // cada una lo decide la lista `lecciones` de la mision (data/missions.js).
  //
  // EL ORDEN ES LA ESCENA: Condor arranca el tutorial, se le corta la radio en medio de una
  // explicacion, y Puma dice por que pasa y la termina. La interferencia esta ESCRITA en el texto.
  LEC_M1_GAS: {
    id: 'LEC_M1_GAS', tipo: 'LECCION', titulo: 'CÓNDOR · POTENCIA Y ALTURA',
    lineas: [
      { id: 'LEC_M1_GAS_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Cauquén, recuerde: sin empuje, el avión cae. Vigile la potencia y la altitud.', en: 'Cauquén, remember: without thrust, the plane falls. Watch your throttle and altitude.' },
    ],
  },
  LEC_M1_RUTA: {
    id: 'LEC_M1_RUTA', tipo: 'LECCION', titulo: 'CÓNDOR · LA RUTA',
    lineas: [
      { id: 'LEC_M1_RUTA_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Arriba podrá observar la ruta con el objetivo y la distancia recorrida y final.', en: 'Up top you\'ll see the route with the target and the distance covered and remaining.' },
    ],
  },
  LEC_M1_CORTE: {
    id: 'LEC_M1_CORTE', tipo: 'LECCION', titulo: 'CÓNDOR · SE CORTA',
    lineas: [
      { id: 'LEC_M1_CORTE_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Recuerde: por debajo de la altura del radar, no lo detectan. Manténgase pegado al ag… zzk… crrr…', en: 'Remember: below radar height, they can\'t detect you. Stay close to the wat… zzk… crrr…' },
    ],
  },
  LEC_M1_INTERFERENCIA: {
    id: 'LEC_M1_INTERFERENCIA', tipo: 'LECCION', titulo: 'PUMA · LA RADIO NO LLEGA',
    lineas: [
      { id: 'LEC_M1_INTERFERENCIA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'A veces pasa. Nuestra tecnología es limitada. No tenemos radar a bordo. Cóndor es nuestra única forma de ver a los enemigos más allá de nuestros ojos.', en: 'It happens. Our technology is limited. We have no onboard radar. Condor is our only way to see enemies beyond our own eyes.' },
    ],
  },
  LEC_M1_TABLERO: {
    id: 'LEC_M1_TABLERO', tipo: 'LECCION', titulo: 'PICHÓN · EL TABLERO',
    lineas: [
      { id: 'LEC_M1_TABLERO_010', personaje: 'PICHÓN', cara: 'pichon_cab_radio', hold: 0,
        es: 'Como en el A-4, Tero: en el medio va lo que cambia rápido. Velocidad, horizonte, altura, potencia. Lo demás se mira de reojo.', en: 'Like in the A-4, Tero: what changes fast goes in the middle. Speed, horizon, altitude, throttle. The rest you check out of the corner of your eye.' },
    ],
  },
  LEC_M1_TURBO: {
    id: 'LEC_M1_TURBO', tipo: 'LECCION', titulo: 'GITANO · LA POSCOMBUSTIÓN',
    lineas: [
      { id: 'LEC_M1_TURBO_010', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0,
        es: '¿Más velocidad? Poscombustión. Pero ojo, que chupa más que el Vasco en un asado. Así que... de a poquito.', en: 'More speed? Afterburner. But careful, it drinks more than Vasco at an asado. So... easy does it.' },
    ],
  },
  LEC_M1_ARMAS: {
    id: 'LEC_M1_ARMAS', tipo: 'LECCION', titulo: 'VASCO · LAS ARMAS',
    lineas: [
      { id: 'LEC_M1_ARMAS_010', personaje: 'VASCO', cara: 'vasco_neutro', hold: 0,
        es: 'Armas. Cañón para lo que se mueve. Bombas para lo que no. Ninguna al agua.', en: 'Weapons. Cannon for what moves. Bombs for what doesn\'t. None in the water.' },
    ],
  },
  // LA ESPOLETA (30/9, el autor: "que se explique en el tutorial, pero que sea dificil"). Dice la
  // regla entera —caer mas de un segundo— y la mala noticia, sin suavizarla: aun asi, falla.
  LEC_M1_ESPOLETA: {
    id: 'LEC_M1_ESPOLETA', tipo: 'LECCION', titulo: 'PUMA · LA ESPOLETA',
    lineas: [
      { id: 'LEC_M1_ESPOLETA_010', personaje: 'PUMA', cara: 'puma_neutro', hold: 0,
        es: 'La bomba tiene que caer para armarse: soltala alta y temprano, que caiga más de un segundo. Y aun haciéndolo perfecto, estas inglesas fallan la mitad de las veces.', en: 'The bomb has to fall to arm: release it high and early, so it falls more than a second. And even done perfectly, these English ones fail half the time.' },
    ],
  },
  LEC_M1_TONEL: {
    id: 'LEC_M1_TONEL', tipo: 'LECCION', titulo: 'PICHÓN · EL TONEL',
    lineas: [
      { id: 'LEC_M1_TONEL_010', personaje: 'PICHÓN', cara: 'pichon_cab_decidido', hold: 0,
        es: 'Hay algunas maniobras que salen fácil con la configuración de estos modelos. Animate a probarlas. Hay una que se llama tonel. La deduje leyendo el manual.', en: 'Some maneuvers come easy with how these models are set up. Go ahead and try them. There\'s one called the barrel roll. I worked it out reading the manual.' },
    ],
  },
  LEC_M1_PISTA: {
    id: 'LEC_M1_PISTA', tipo: 'LECCION', titulo: 'CÓNDOR · LA RADIO VUELVE',
    lineas: [
      { id: 'LEC_M1_PISTA_010', personaje: 'CÓNDOR', cara: 'condor_radio', hold: 0,
        es: 'Cauquén, aquí Cóndor. Los tengo de nuevo. Pista dos libre. No se olvide el tren antes de tocar.', en: 'Cauquén, Condor here. I have you again. Runway two clear. Don\'t forget the gear before touchdown.' },
    ],
  },
  M01_GANSOS: {
    id: 'M01_GANSOS', tipo: 'VUELO', titulo: 'LOS GANSOS',
    lineas: [
      { id: 'M01_GANSOS_010', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.5,
        es: '¿Viste? Para el comando somos gansos.', en: 'See? To command we\'re geese.' },
      { id: 'M01_GANSOS_020', personaje: 'GITANO', cara: 'gitano_sonrisa', hold: 0.8,
        es: 'Por lo menos eligieron uno que vuela.', en: 'At least they picked one that flies.' },
    ],
  },
};

/** QUE ESCENAS, Y EN QUE ORDEN, juega cada momento de la campaña.
 *
 *  Las claves son las mismas de siempre (`storyM1`, `epiM4`…) porque es lo que pide game.js: una
 *  secuencia se arranca por nombre. Separar el ORDEN del CONTENIDO es lo que permite reordenar la
 *  campaña —o intercalar una escena nueva— moviendo un id de lista en vez de cortar y pegar texto.
 */
export const SECUENCIAS = {
  // LA ULTIMA VOZ ANTES DE JUGAR ES CONDOR (M1_CAMBIOS 3). La tarjeta no habla: no rompe la regla.
  storyM1: ['P1_2', 'P2_3', 'P3_4', 'P4_1', 'M01_3', 'M01_5B', 'M01_TERITO', 'M01_CINCO', 'M01_PISTA', 'M01_TARJETA'],
  epiM1: ['M01_7', 'M01_9'],
  storyM2: ['M02_1', 'M02_MATE', 'M02_TARJETA'],
  epiM2: ['M02_5', 'M02_8'],
  storyM3: ['M03_INVENTO', 'M03_TARJETA'],
  epiM3: ['M03_ARANDELA', 'M03_BURRADA', 'M03_CUADERNO', 'M03_BELGRANO'],
  storyM4: ['M04_1', 'M04_2', 'M04_TARJETA'],
  epiM4: ['M04_6', 'M04_FOTO', 'M04_8', 'M04_HIST'],
  storyM5: ['M05_1', 'M05_2', 'M05_TARJETA'],
  epiM5: ['M05_EPI', 'M05_ESCUCHA', 'M05_CARTA', 'M05_HIST'],
  storyM6: ['M06_1', 'M06_2', 'M06_TARJETA'],
  epiM6: ['M06_EPI', 'M06_CHANCHA', 'M06_CARTA', 'M06_HIST'],
  storyM7: ['M07_1', 'M07_ESPOLETAS', 'M07_2', 'M07_TARJETA'],
  epiM7: ['M07_EPI', 'M07_LOCKER1', 'M07_LOCKER2', 'M07_CARTA', 'M07_HIST'],
  storyM8: ['M08_1', 'M08_2', 'M08_TARJETA'],
  epiM8: ['M08_SOBREVUELO', 'M08_TESIS', 'M08_CARTA', 'M08_HIST'],
  storyM9: ['M09_1', 'M09_2', 'M09_TARJETA'],
  epiM9: ['M09_EPI', 'M09_LIBRETA', 'M09_CARTA', 'M09_HIST'],
  storyM10: ['M10_HUECO', 'M10_TARJETA'],
  epiM10: ['M10_TANDIL', 'M10_NOTICIA', 'M10_CUADERNO', 'M10_MIRAGE'],
  storyM11: ['M11_1', 'M11_TARJETA'],
  epiM11: ['M11_EPI', 'M11_CARTA', 'M11_HIST'],
  storyM12: ['M12_1', 'M12_TARJETA'],
  epiM12: ['M12_TIERRA', 'M12_PISTA', 'M12_CARTA', 'M12_HIST'],
  storyM13: ['M13_1', 'M13_2', 'M13_TARJETA'],
  epiM13: ['M13_ASADO1', 'M13_ASADO2', 'M13_CARTA', 'M13_CARTA2', 'M13_CARTA_NORMA'],
  storyM14: ['M14_RADIO', 'M14_1', 'M14_2', 'M14_TARJETA'],
  // EL VUELO Y LA DECISION. Termina en `M14_FINAL`, que ya no remata: el timon es del jugador.
  epiM14: ['M14_RELOJ', 'M14_GITANO', 'M14_PUMA', 'M14_TARDE', 'M14_FINAL'],
  // LOS DOS FINALES (GUION_3 nota 7). No hay final correcto y no hay menu: el jugador viro a la
  // oleada o viro al mar, y eso ES la decision. QUIEN ELIGE CUAL DE LAS DOS SECUENCIAS CORRE
  // TODAVIA NO EXISTE — es trabajo de motor, no de datos (ver PENDIENTES_GUION, M14-12).
  epiM14A: ['EPI_A1', 'EPI_A2', 'EPI_MESA1', 'EPI_A3', 'M14_HIST', 'CIERRE_1', 'CIERRE_2', 'CIERRE_3', 'POSTCRED'],
  epiM14B: ['EPI_B1', 'EPI_B2', 'EPI_B3', 'M14_HIST', 'CIERRE_1', 'CIERRE_2', 'CIERRE_3', 'POSTCRED'],
};

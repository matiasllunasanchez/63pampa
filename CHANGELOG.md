# Versiones de RASANTE

La versión se ve chiquita abajo a la derecha del menú principal y sale del `version` del
`package.json`.

**Cada vez que se sube un build:**

1. Subí la versión en el `package.json`.
2. Anotá acá qué trae.
3. Cuando quede en vivo en Steam, completá el BuildID.

Numeración: semver, **X.Y.Z**. Cuando se pide una versión nueva, se analizan los commits desde la
anterior y se sube el número que corresponde:

- **X (mayor):** un cambio grande de juego o de partidas guardadas que no son compatibles. `1.0.0` es el lanzamiento.
- **Y (menor):** contenido o funciones nuevas (modos, aviones, mecánicas, pantallas).
- **Z (parche):** solo arreglos y ajustes, sin nada nuevo.

## 0.37.0 — 25/12/2026 (Steam BuildID: —)

Para probar en Windows. Se revisó con pruebas automáticas en una Mac. Lo nuevo todavía no se jugó, y no se probó en Windows ni con un joystick de verdad.

- **RASANTE:** la barra toma los toques en los bordes de la zona. Hasta completar la palabra se puede bajar para esquivar sin que se corte, y al soltar el avión vuelve a su altura.
- **Concentración:** el avión se controla como siempre y el mundo va más lento que antes.
- **LAS ISLAS:** batalla en tierra en Puerto San Carlos, con soldados que se mueven cada uno por su cuenta y vehículos y construcciones que se rompen. No da puntos ni te tiran.
- **Supersónico, con UPGRADE:** efectos nuevos: vapor alrededor del avión y sobre las alas, la nube que revienta al cruzar Mach 1 y el golpe que corre por el agua.
- **Niebla, con UPGRADE:** toma el color de cada cielo y el radar del buque la ilumina al pasar. El color, en LAS ISLAS, sigue igual.
- **Explosiones:** las de cerca se ven enteras: la niebla y las nubes ya no las tapan.
- **Relevo:** los restos del avión derribado quedan donde cayó y no siguen a la cámara.
- **Cámara:** en el pasillo ya no queda bajo la tierra.
- **Horizonte:** desde 1500 m, el campo ya no hace ruido de televisor.
- **Falla conocida, de antes:** en LAS ISLAS, una bomba soltada sobre un terreno más alto que el blanco puede no romper nada.

## 0.36.0 — 24/12/2026 (Steam BuildID: 27663945)

Reemplaza a la 0.35.0 y trae todo lo suyo. Probada en una Mac. En Windows y con mandos de verdad, todavía no.

- **Guardar o descartar en OPCIONES:** los cambios se ven y se oyen en el momento, y al salir de una sección el juego pregunta si guardarlos. Si los descartás, todo vuelve a como estaba. Vale desde el menú y desde la pausa.
- **CONTROLES:** la configuración del joystick o del teclado que estás usando dice EN USO. Mirar otra no la cambia: se elige con USAR ESTA.
- **Sonidos de las piruetas, a prueba:** las maniobras de costado, las de subir y bajar, el freno y la picada tienen cada una su sonido. Dos toneles seguidos suenan distinto.
- **Reabastecimiento:** el compañero que carga en la otra manguera se acerca, corrige y emboca la canasta como un avión de verdad. Enganchado se mueve igual que el tuyo.

## 0.35.0 — 24/12/2026 (Steam BuildID: —)

Probada en una Mac. En Windows, todavía no. Los controles nuevos se probaron con mandos simulados: falta un joystick y un HOTAS de verdad.

- **Joystick:** tres configuraciones a elegir en CONTROLES. La 1 es nueva (R3 elige el arma), la 2 es la de siempre y viene puesta, y la PERSONALIZADA se arma botón por botón.
- **Teclado, mouse y HOTAS:** SOLO TECLADO, TECLADO + MOUSE y JOYSTICK / HOTAS, con láminas y botones dibujados de nuevo. El teclado también se puede personalizar.
- **Buques, con UPGRADE:** se rompen donde pega el golpe: palos, radares, chimeneas, grúas. Hay marineros en cubierta que tiran y apagan el fuego. Si la bomba abre un agujero grande que lo atraviesa, se puede pasar por ahí.
- **Bombas:** ¡LE ERRASTE! sale debajo del avión y dice por qué, y cada resultado tiene su explicación y su sonido.
- **Exocet:** cuando le pegan se ve el daño en el misil y suena una alarma, en vez de un cartel.
- **Disparos:** salpican al pegar en una ola y levantan tierra en los cerros. Puentes dibujados de nuevo.
- **Eyección en los modos de puntos:** se puede saltar cuando uno quiera, y saltar a tiempo suma puntos.
- **CICLO:** si chocás contra el buque, el avión que sigue ataca al mismo.
- **PERDISTE:** se turnan Juan, Pichón y el Turco. Las frases del Turco están a prueba.
- **LAS ISLAS:** la vista se elige en OPCIONES: de atrás, primera persona o desde arriba.
- **Tutorial:** textos más cortos, sin olas mientras se aprende a volar rasante, y los controles en carteles aparte. En LAS ISLAS se cuenta cada cosa cuando pasa.
- **Música de ATAQUE AL INVENCIBLE:** ÚLTIMA CHANCE, en tres versiones, a prueba. La 3 acompaña los momentos de la misión.
- **Cartas:** dibujos nuevos.
- **Fallas:** los avisos van en una chapa rota y oxidada.
- **Letras:** Special Gothic y Shadows Into Light Two reemplazan a dos cuya licencia no dejaba claro el uso comercial.
- **Rendimiento:** la etapa 3 del tutorial arma antes lo que hacía al atacar y usa menos memoria. Medido en una Mac.
- **Ícono nuevo.** El arranque muestra la versión real del juego.

## 0.34.1 — 24/12/2026 (Steam BuildID: —)

La 0.34.0 con un solo ajuste. Probado con un mando simulado, no con uno real.

- **Mando, en REGULADOR:** con R3 apretado, el stick derecho solo sube y baja la potencia: el costado no rola ni hace piruetas. Al soltar R3, el rolido espera a que el stick vuelva al centro.

## 0.34.0 — 23/12/2026 (Steam BuildID: —)

Probada en una Mac. En Windows, todavía no.

- **Fallas:** ahora aparecen en distintos momentos: en la pista, al despegar, en vuelo o al cargar combustible, con humo y un aviso en el momento.
- **Corrientes de aire:** las que hunden el avión avisan antes de empujar: se ven caer y se oyen. En CONTRARRELOJ ya no aparecen.
- **Globos del tutorial, con UPGRADE:** dibujados de nuevo: inflados, con costuras, amarras y caritas pintadas con aerosol.
- **Radar:** la luz del costado es un tubito vertical, alineado con la ventana.
- **Sonido:** al rozar el agua o el piso, la ráfaga de viento suena entera en vez de volver a empezar a cada instante.
- **Letras:** dos fuentes que no se usaban, Cochocib y GlimpR, ya no van en el juego. Se sumaron las licencias que faltaban de otras cinco.
- **Informe de rendimiento:** `rendimiento.txt` suma los 20 peores tirones con la hora y lo que pasaba, y guarda las tres sesiones anteriores. No sale de la computadora del jugador.

## 0.33.0 — 23/12/2026 (Steam BuildID: 27639590)

- **Logros:** el juego ya cuenta los 19 del lanzamiento. Todavía no se probaron con Steam de verdad.
- **Isla, con UPGRADE:** puesto británico, casas, depósitos, carpa, radar, galpones, faro, muelle y corrales dibujados de nuevo, con la luz de cada clima. Lo que se destruye deja sus restos, y algunas ventanas se encienden con poca luz. En LAS ISLAS también se rehicieron la carpa, el depósito, el puesto, el radar y la base costera.
- **Tutorial:** la R tira las chafitas, hay una charla por radio mientras te acercás al buque, y la lámina de la bomba muestra la misma mira que el juego.
- **RASANTE en el tutorial:** ya no dice que sos indestructible. Explica lo que hace hoy: el radar te pierde y el cañón tira solo, pero los golpes duelen igual.
- **Carteles del tutorial:** letra más fina, un solo marco para todos y un stick que se ve como un stick.
- **De noche:** el avión y el tablero ya no desaparecen al tirar con una torre o una bandera enfrente. Pasaba en Windows con la 0.32.1.
- **Fallas:** el aviso del arranque explica por qué algunos aviones salen con fallas, y la estampita LAS FALLAS cuenta la historia.
- **CONTRARRELOJ:** los aros suben y bajan de a poco, para que siempre se pueda llegar.
- **Horizonte:** el mundo ya no pega un salto al mover el stick en medio de una maniobra.
- **Mando:** corregir el rumbo con el stick ya no dispara toneles. La pirueta pide mover el stick hasta afuera y volver.
- **Relevo:** el avión que entra ya no desaparece si el anterior cayó en medio de una pirueta.
- **Sonido:** una explosión ya no se corta cuando aparece un diálogo, y al salir de la pausa sigue donde estaba.
- **Rendimiento:** menos tirones con muchos enemigos y al chocar con el último avión. Medido en una Mac; en Windows no se midió.

## 0.32.1 — 23/12/2026 (Steam BuildID: 27631471)

Solo rendimiento: el juego se ve y se juega igual. Medido en una Mac, sin sonido; en Windows no se midió.

- **RASANTE:** se corrigió un tirón que a veces aparecía al prenderse.
- **Animales grandes, helicópteros, soldados y postes:** su dibujo se lee aparte, sin frenar el cuadro. Pueden asomar uno o dos cuadros más tarde, todavía lejos.
- **Misiles y bombas:** el primero en aparecer y los cambios de clima cuestan menos.
- **Relevo:** el avión que entra ya está leído, y no se ve por un instante con el dibujo de antes.

## 0.32.0 — 23/12/2026 (Steam BuildID: 27625408)

- **UPGRADE, prendido de fábrica:** mar, cielo, tierra, aviones, enemigos, buques, explosiones, fuego y lluvia dibujados de nuevo, con la luz de cada clima. Se apaga en OPCIONES → VIDEO.
- **Tormenta:** el frente tiene volumen, hay olas gigantes y gotas en el vidrio.
- **Volar al ras** levanta agua a los costados del avión, y en tierra, polvo y pasto.
- **Piruetas** con más poses, para que el giro sea continuo.
- **Choque y eyección** nuevos, y carga de combustible en vuelo con manguera y canasta.
- **Sonidos** de agua para bombas, disparos y animales, y de las llaves del selector de armas.
- **Nueve pilotos nuevos,** y cara seria cuando estás en acción.
- **RASANTE:** el escudo que gastaste se ve en el reloj de SALUD, y ya no hay un cartel sobre el avión.
- **Avisos en vuelo** en una sola caja, con un color según la gravedad.
- **Miras, radares y selector de armas** rediseñados.
- **Menús:** la misma letra en todos, HISTORIA y el libro de vuelo en papel, y la base con sus aviones en DIFICULTAD.
- **Arranque:** el fichín, rehecho en pixel art.
- **Rendimiento:** menos memoria al cambiar de avión, menús y pausa más livianos, y LAS ISLAS con menos trabajo por cuadro y un tirón más corto al entrar.
- **Arreglos:** las luces de los enemigos ya no se ven a través de la roca; la mira del cañón ya no queda oculta en CICLO desde el despegue.

## 0.31.0 — 22/12/2026 (Steam BuildID: 27599352)

- **Super Étendard:** tablero propio, negro con pantalla verde, y su mira, verde y de esquinas rectas, en todos los modos.
- **Barra de arriba nueva:** radar, distancia al blanco y puntos en placas de metal con tornillos; en el Super Étendard, pantallas verdes. En la distancia se ve la silueta del avión que volás y la de un buque.
- **Misiles y escuadrilla:** cada misil que te apunta y la columna de aviones, en placas del mismo estilo.
- **Agujas** del Skyhawk y los demás tableros de chapa, más nítidas.
- **Color del cielo en el tablero:** el metal toma la luz del momento: cálido al atardecer, azul de noche, gris con tormenta. Se apaga con UNA SOLA IMAGEN.
- **Exocet pilotado**, con estela blanca. Las explosiones de la artillería son copos negros, también en LAS ISLAS. El Invencible, al doble de tamaño.
- **Álbum de 83 estampitas.**
- **Libro de vuelo:** las seis misiones contadas con esquemas, y fotos pegadas en la historia.
- **CONTRARRELOJ:** modo nuevo; se apuestan puntos a juntar aros antes de que se acabe el tiempo.
- **ESTADÍSTICAS:** tus datos por misión, avión y modo, con el RANKING adentro, en papel.
- **Menús:** mayúscula y minúscula en todos los textos; cada hoja y cada tira, pegada distinto.
- **Cartas:** versión con franja y dibujos nuevos.
- **Tablero:** luces por los tanques de afuera, luz de noche del Skyhawk y reloj de SALUD sin la cruz.
- **Potencia con el teclado:** en REGULADOR, SHIFT con las flechas o la ruedita.
- **LÍMITE DE FPS:** OPCIONES → VIDEO: sin límite, 60 o la mitad del monitor.
- **UNA SOLA IMAGEN:** barrido y grano sobre todo el cuadro; se apaga en OPCIONES → VIDEO.
- **Carteles** más nítidos y el RELEVO a la mitad. Tutorial al día.
- **Arreglos:** un zoom de ventana guardado ya no ablanda los textos; la caja de la muerte no vuelve a salir con el que entra; la luz de la turbina se prende en el despegue automático; en el Super Étendard, el aro rojo de COMBUSTIBLE BAJO ya no tapa la gota; el tubo del arranque, en un solo negro.

## 0.30.3 — 21/12/2026

- **Poder RASANTE sin tirón:** al prenderse, el avión cambia a imágenes muy grandes que se cargaban en ese momento y, en equipos flojos, el juego se trababa mientras duraba el poder. Ahora se dejan listas desde el despegue. Medido en Mac con el procesador frenado: el peor cuadro bajó de 0,8–1,3 s a 0,1–0,2 s, y mientras dura, de ~250 a ~30 ms. Esas imágenes ocupan unos 250 MB más de memoria; sin medir en equipos de 8 GB ni en Windows.
- **Nitidez:** con pantallas de 1080 o más de alto, el juego se dibuja al doble de resolución: texto, agujas y marcas salen nítidos. OPCIONES → VIDEO → NITIDEZ BAJA vuelve a la de antes, para equipos flojos (se aplica al reiniciar).
- **FPS:** OPCIONES → VIDEO → FPS muestra los cuadros por segundo arriba a la izquierda, afuera del juego. Apagado de fábrica.
- **rendimiento.txt:** el juego anota cómo anda (cuadros por modo, el arranque del poder RASANTE, la placa de video, el monitor, la nitidez y la memoria) en un archivo para mandarnos si anda lento.
- **Radar y bruma** de LAS ISLAS, un poco más livianos, con el mismo dibujo.
- **Carteles de un renglón**, centrados en vertical.

## 0.30.2 — 21/12/2026 (Steam BuildID: 27578409)

- **Tablero gastado:** tornillos, bisel, juntas, remaches y mugre sobre las placas. Todas las agujas iguales a la de velocidad; la del combustible, más larga y fina. Las marcas de los relojes, con trazo suave.
- **Arma secundaria:** selector de tres renglones con lámparas, VACÍO en amarillo, y el tanque dibujado en corte con el combustible a su nivel real. La rueda usa los mismos dibujos.
- **Testigos:** combustible, velocidad, altura y gas como luces planas de auto viejo, prendidas en su color. Una luz del R3 en POTENCIA.
- **Horizonte y brújula** centrados, también las letras de la brújula; el avioncito del horizonte, en trazo. En ALTURA, POTENCIA y CAÑÓN, la aguja y la escala un poco más arriba.
- **Turbina:** el brillo de la tobera sigue al gas, y el turbo vuelve a ser azul eléctrico.
- **Hielo:** copo nuevo y escarcha en el vidrio; cubre la caja entera, tornillos incluidos, con agujas de hielo rectas.
- **Alarma:** un solo borde, al mismo ritmo que el aviso.
- **DESTREZA:** la leyenda en papel, con los aros en lápiz de color.
- **Piloto y estante:** borde, remaches y foto redondeada. JUAN y el globito de ESTAMPITAS, más chicos.
- **Arreglo:** los números del conteo antes de la misión ya no salen recortados arriba.

## 0.30.1 — 21/12/2026 (Steam BuildID: 27573385)

- **Álbum de estampitas, a nuevo:** título en estencil, la primera sección a máquina y la segunda contada por Juan a lápiz, con su cara.
- **El dato de cada estampita**, marcado en rojo y negrita dentro del propio texto.
- **Las estampitas** van pegadas con cinta, con bordes troquelados, irregulares o rotos, y cada una con su inclinación, también en la grilla.
- **La grilla** marca la elegida con un velo amarillo.
- **Más aire** entre secciones.

## 0.30.0 — 21/12/2026 (Steam BuildID: 27563318)

- **Interfaz nueva de metal y papel:** instrumentos y placas rediseñados, color de acento del amarillo del logo, máquina de escribir en las cintas de papel y en el libro de vuelo, la mano de Juan y la de Mateo con letras propias.
- **Carteles del centro:** todos abajo, los chicos del mismo tamaño. La caja de muerte es un cartel de peligro con franjas rojas; el relevo ya no la pisa.
- **Amenaza:** MÁS ENEMIGOS y AMENAZA MÁXIMA en rojo con brillo; la barra sube sobre el aviso y vuelve a su lugar.
- **Exocet desde tierra:** la carta lo lanza de atrás del avión, te pasa y pega en el blanco; avisa la radio y se ve el impacto.
- **r5, la escolta del A-4C:** 30 segundos, el portaaviones sale de la bruma ya cerca y la pasada de bombas llega después del impacto.
- **Rueda del secundario:** al abrirla el mundo casi se frena, con un velo oscuro.
- **Bruma del mar:** bancos bajos sobre el agua que el avión abre al atravesarlos.
- **Libro de vuelo:** fechas en minúscula, epígrafes a mano, nombres de las islas en el mapa; la ficha del avión sin lo de los modos sueltos.
- **LAS ISLAS:** nueva vista de la eyección.
- **Menús:** subtítulos en mayúscula y minúscula; ajustes de textos de ARCADE, VIENTOS y DESTREZA.
- **Arreglos:** la estampita nueva se despega del fondo del aviso; FUERA DE RADAR centrado en su placa; reparación de la escuadrilla en rojo oscuro; radar amigo más tenue.

## 0.29.0 — 20/12/2026 (Steam BuildID: 27542321)

- **Logros de Steam:** 43 logros atados a las estampitas del álbum. Los que ya te corresponden por lo que tenías destapado se piden al arrancar.
- **Libro de vuelo, el mapa:** antes de cada salida, Juan la cuenta en pocas líneas mientras el plano se dibuja; se puede ir para atrás, para adelante o saltar. También cuenta la historia de las estampitas del álbum. El libro abre por MISIONES.
- **Tablero nuevo:** la fila de arriba es la misma en todos los modos y las placas van pegadas a los bordes. La escuadrilla lleva indicativo dibujado, número y orden fijo, y cada aviso de un avión (CON FALLAS, EN REPARACIÓN, VUELVE A LA BASE, DERRIBADO) sale de su fila. La cinta de km marca en verde la zona de radar y el aviso del radar va junto a las alarmas.
- **Carteles del centro:** salen de a uno, por turno. La bomba lo cuenta en dos mensajes: si impactó y qué pasó después; la que pega y no explota se ve, y puede atravesar el buque. ¡FALLASTE! / PRÓXIMO BLANCO va al centro, ¡ESCAPA! y RUMBO A MALVINAS son más chicos, y la zona de radar se anuncia solo al entrar.
- **Mira de bomba:** el momento perfecto para soltar es rojo, brilla y titila.
- **Piruetas:** nueva G SOSTENIDA, una C que se corre al costado y vuelve. Cada pirueta tiene su nivel: las más difíciles esquivan mejor y pueden hacerle perder la guía a un misil, pero gastan combustible. Encadenar muchas marea al piloto y lo deja unos segundos sin piruetas.
- **Cada avión, su velocidad:** los Skyhawk, el Super Étendard y los demás subsónicos ya no pasan la barrera del sonido; el Dagger sí. La ficha muestra la máxima en Mach. El A-4B es más ágil.
- **Cada avión, su cañón:** la cadencia, el daño y lo que aguanta antes de trabarse dependen del arma de cada uno. El Hércules no lleva cañón. Las trazadoras salen de las bocas de los cañones.
- **Carta nueva, REGALO DEL PERÚ:** dos Mirage 5P vuelan 30 segundos con vos, tiran y se llevan los misiles guiados; los pueden derribar.
- **Poder rasante:** la corrida al ras con dibujos nuevos del avión para subir, bajar, inclinarse y derrapar, rayos en la CONCENTRACIÓN MÁXIMA y piques más grandes, con sonido, de tus balas en el agua.
- **Agua en el vidrio:** volando bajo se mojan los bordes del parabrisas; el centro queda limpio. La estela al ras es más densa.
- **Golpes y derribos:** los golpes leves sacan vida y el reloj de SALUD lo marca; la caja de la muerte dice qué te pegó, con el arma real del buque.
- **Chancha y taller:** en zona de radar la Chancha viene solo si volás al ras. El taller repara de a un avión, en la mitad del tiempo.
- **Fauna:** estampitas de fauna en el álbum; se ganan volando tranquilo, despacio y con el animal a la vista.
- **Voces:** los pilotos hablan por radio cuando le pegan a un buque, esquivan, derriban o cambia el avión al mando.
- **De noche:** las luces del horizonte ya no se ven por encima de los aviones y los buques.
- **Tutorial:** la consigna va en una línea y cada parte se marca en verde al cumplirla; los diálogos ocupan menos.
- **Apodo:** se cambia desde OPCIONES o la pausa. Las marcas ya subidas conservan el apodo anterior hasta que las superes.
- **Arreglos:** un despegue que podía quedar trabado, agua en el vidrio estando en la pista, rótulos encima del menú de pausa y textos en inglés que faltaban.
- **Fuera:** la cámara de cabina en los vuelos del pasillo.

## 0.28.1 — 14/12/2026 (Steam BuildID: 27390801)

- **Pampa, en el pack de apoyo:** el Pampa ya no aparece en el selector de aviones; queda para el pack de apoyo.
- **Escuadrilla, no escuadrón:** tu grupo de aviones se llama escuadrilla (en inglés, flight) en opciones, la arena, la carta DESATASCAR, la primera misión y los textos en inglés; escuadrón queda para la unidad de la base.

## 0.28.0 — 14/12/2026 (Steam BuildID: 27381420)

- **Globo meteorológico con radiosonda:** reemplaza a los globos de barrera en el pasillo. Sale uno cada 40 a 70 s, a tres alturas: bajo (la caja casi en el agua), medio (hay que enhebrar la cuerda) o alto (se pasa por debajo de la caja). Sube despacio y el viento lo corre. La esfera y la caja derriban; cortar la cuerda da SONDA CORTADA y puntos, la esfera se escapa y la caja cae al mar; un tiro lo revienta.
- **Más Harriers:** sin los globos de barrera, en su lugar aparecen cazas (algunos con Sidewinder). Los globos del tutorial siguen igual.
- **La base es toda tierra:** en las salidas con pista y costa (CICLO), la orilla arranca lejos de la base y se acerca en diagonal; ya no hay una franja de agua al terminar la pista.
- **Tutorial con el REGULADOR:** la lección de la poscombustión explica que prende arriba del 50 % y se carga con la potencia baja.

## 0.27.0 — 14/12/2026 (no se subió a Steam: fue directo la 0.28.0)

- **Viento más amable:** las ráfagas de costado llegan sueltas (una cada 9 a 15 s), con la mitad de fuerza y calmas al ras: debajo de 20 m casi no empujan. El altímetro marca con una franja rayada las alturas donde sopla y se aclara cuando pega una.
- **Mortal en picada:** durante el mortal, abajo dos veces y en vez de nivelar sigue en una bajada derecha hasta el ras.
- **Rueda de arma secundaria:** debajo de cada arma, en chico, qué hace (con los textos del autor).
- **Libro de vuelo, ATAQUE AL INVENCIBLE:** los Skyhawk del libro vuelan con una sola vida y el resto de la escuadrilla despega con vos; ISAAC y URETA (A-4C) y FRANCISCO y COLLAVINO (Super Étendard) son los pilotos jugables, sorteados en cada salida, con retratos con casco; las hojas se separan por avión y se despega a mano; el A-4C despega y carga de la Chancha en una sola salida sin cortes; la escolta ya no tiene barra de amenazas: avisa por radio el otro piloto.
- **Compañeros vivos:** los aviones que vuelan con vos se mueven como el tuyo (vaivén, turbulencia y algún tonel) en la escolta, la Chancha y el despegue; parados en la pista ya no levantan la trompa.
- **HUD y menús:** un Skyhawk de perfil en la cinta de km y puntos, y el rótulo de km ya no se sale; en las listas largas entran más filas y aparecen flechitas cuando siguen.
- **Mando:** la vibración ya no se queda clavada; se corta en pausa, menús y al cambiar de ventana.

## 0.26.0 — 13/12/2026 (solo amigos: no se subió a Steam)

- **Explosiones de avión nuevas:** una bola de fuego hecha de masas de bloques que se enfría y queda en el aire, una nube de esquirlas que tumban y frenan, y de 2 a 4 pedazos grandes encendidos con estela de humo. Pasa con tu avión al chocar y con los que derribás.
- **El viento se ve:** ráfagas finas cruzan el cielo hacia el lado al que empuja el viento de costado, desde 0,5 m/s; cuanto más empuja, más ráfagas, más rápidas y más marcadas.
- **Menús más compactos:** la letra un tercio más chica y las filas más juntas en el menú principal, HISTORIA, ARCADE, LIBRO, MISIONES, PRUEBAS y DIFICULTAD.

## 0.25.0 — 13/12/2026 (Steam BuildID 27361748 en RASANTE)

- **Bienvenida del autor:** después del idioma y el apodo (y otra vez en cada versión nueva), Mati saluda con su cara de piloto y los foros de Steam y @malvinas.rasante, con los íconos de Instagram y TikTok.
- **AGRADECIMIENTOS:** pantalla nueva en el menú, antes de OPCIONES.
- **Menú:** JUEGO RÁPIDO pasa a llamarse ARCADE; la "í" de los menús ya no se confunde con una l; el tema del lobby se llama EL PESO DEL HONOR.
- **Despegue a mano** en POR LA PATRIA y CICLO con cualquier modo de gas; el libro de vuelo sigue automático. Toda la escuadrilla despega junta: los que tienen fallas se van al taller recién en el aire.
- **Escuadrilla:** columna vertical arriba de la cara del piloto, con la silueta de un Skyhawk; cada avión marca CON FALLAS y después EN REPARACIÓN.
- **Cartas nuevas:** ITB - INSTALACIÓN DE TIRO BERRETA (un Exocet desde tierra destroza tu próximo blanco del CICLO). Las cartas de un uso llevan marco doble dorado y la faja DE UN USO.
- **Cañón:** las ráfagas cortas seguidas lo traban y dicen CAÑÓN TRABADO; la ráfaga larga sigue diciendo RECALENTADO.
- **Harrier** con más detalle (líneas de panel, escarapelas, pilones, toberas) y su pasada de costado.
- **El buque** ya no tira trazadoras de adorno que no hacían daño: el fuego que se ve es el que pega.
- **Daño:** cada golpe larga un "-N" rojo que nace en el avión y vuela al reloj de SALUD.
- **OPCIONES** por secciones, RESTAURAR VALORES con confirmación y volúmenes de fábrica nuevos.
- **Tutorial:** diálogos corregidos por el autor, la caja fija arriba a la derecha y la etapa 3 jugable con mando.
- **Mando:** los pies de cada pantalla siguen al último dispositivo usado; cada stick dibujado lleva su L o R.
- **Álbum:** el texto de cada estampita entra entero, sin teclas ni usos; caras nuevas de Puma, Vasco y el Gitano.
- **EL NEPTUNE** pasa a ser de un uso, solo en el CICLO con el Super Etendard: el próximo blanco llega ubicado.
- **Cartas reescritas:** CHAFITAS, MÁS CHAFITAS y CHAFITAS DENSAS con frases nuevas; el SILICONADO M-60 pasa a SILICONA EN AEROSOL, con la historia real del parabrisas siliconado.
- **Libro de vuelo:** se juega solo el ATAQUE AL INVENCIBLE; el resto, próximamente. Ahí volás un solo Super Etendard, sin relevo: si te bajan, se pierde la misión (el segundo despega con vos, sin misil).
- **Arreglos:** la bomba ya no sale sin la mira levantada; el paracaídas de la BRP ya no traba el juego; morir en el CICLO cerca del buque deja el mismo buque y la cámara ya no salta.

## 0.24.0 — 12/12/2026 (Steam BuildID 27350807 en RASANTE; 27351022 en el Playtest)

Trae también todo lo de la 0.23.0, que se armó pero nunca se subió a Steam.

- **Potencia en 4 zonas** (modo REGULADOR): la palanca va de muesca en muesca —apagado, 25, 50, 75 y 100— con un toque por muesca. Cada zona va más rápido; la 4 da un salto que se nota y suma líneas de velocidad. Solo en la 4 hay poscombustión y ahí nunca recarga; en las zonas 1 a 3 recarga cada vez más lento. La zona 4 recalienta a los 6 s.
- **Esquive:** la chance de que un disparo pase de largo crece con la velocidad, y las piruetas la multiplican. Despacio te pegan más; rápido, el peligro es chocar.
- **Puntos:** con poscombustión todo lo que ganás vale x2 (antes x1,5). En concentración vale menos: x0,75, y x0,5 en la máxima.
- **Cañón:** disparar de a una bala a veces lo traba (CAÑÓN TRABADO); conviene mantener y soltar.
- **Misiles de frente:** un anillo rojo se cierra alrededor del misil en sus últimos 2 segundos, y en el pasillo se ve su sombra en el agua.
- **LAS ISLAS:** los Sea Dart y los misiles de los buques llegan a tu avión (antes pasaban a cientos de metros); el radar propio se ve a la mitad.
- **SPLIT-S:** pica de verdad, hasta el borde del radar o hasta la banda baja.
- **CONTROLES:** cada pirueta tiene un avioncito que la muestra.
- **Despegue en formación:** los de atrás largan con demora y despegan de a uno, primero los de adelante.
- **Estampitas:** la fauna de tierra (pingüino, lobo, elefante marino, oveja) se gana pasando cerca y despacio.
- **Cabinas:** vidrio transparente con el piloto adentro en todos los aviones que se vuelan.
- **Mar y cielo:** olas con cara, espuma y rocío; la ola gigante con el mismo dibujo; atardecer naranja; sombras de los aviones sobre el agua y el piso; playa y umbral de pista.
- **Profundidad:** misiles, balas, bombas, helicópteros y obstáculos se dibujan en orden de lejos a cerca; las olas ya no asoman detrás de un acantilado.
- **CICLO:** el relevo entra con potencia y la cámara vuelve también cerca del buque.

## 0.23.0 — 09/12/2026 (no se subió)

- **HOTAS:** soporte básico del Thrustmaster T.Flight Hotas X. La palanca es la potencia, el eje Y va invertido como en un avión, el hat corre la mira, y CONTROLES muestra su diagrama solo con el HOTAS conectado.
- **Música:** placa en OPCIONES, arriba a la derecha, con el tema que suena y ◄ ► para cambiarlo.
- **Despegue:** manual en todas las etapas del tutorial; si falta potencia, el avión se hamaca como si le costara levantar.
- **Potencia:** el reloj se divide en tres tramos de color (rojo, amarillo, verde) para saber dónde dejar la aguja para despegar. El motor recalienta desde 90 %.
- **Estante:** muestra solo el arma elegida, más grande y vertical.
- **Mando:** con el REGULADOR, LB dispara y LT apunta la bomba.
- **CICLO:** el escape trae menos globos y menos enemigos en el agua; la dificultad queda en los tiros, Harriers y Sidewinders.
- **DESTREZA:** aros de distintos tamaños (grandes, enormes y chicos para disparar) y algunos que se mueven en vertical, horizontal, en círculo o en S.
- **Piruetas del poder RASANTE:** la cobra, el mortal, el salto y los yo-yo se ven desde la cámara de tres cuartos. Con concentración ya no se pasan de altura ni rompen la pantalla.
- **Rasante:** el foco abarca también el horizonte y el borde derecho.
- **Además:** las explosiones que ocurren detrás del avión ya no se dibujan encima de él.

## 0.22.0 — 09/12/2026

- **CICLO:** cada tramo arranca en ZONA TRANQUILA (recargá y respirá) y después pasa a ZONA DE RADAR. Errar la bomba abre el escape sin pantalla negra; el negro queda solo para el final de la partida. Al morir, la cámara vuelve hacia atrás con el siguiente piloto. Se gana una carta por cada buque superado.
- **Poscombustión:** lo que hacés con ella prendida vale x1,5, y al lado del puntaje aparece el x1,5 mientras dura.
- **Bomba:** barra de distancia con la zona amarilla para soltar. Ya no hay corchetes blancos ni flecha BAJÁ: se apunta con la mira de la caída. El indicador dice el orden: mantener LB, esperar la distancia y soltar.
- **Rasante:** el toque se acierta con la cruceta arriba o con A, y A no dispara durante la carga. Al errar, la aguja se va con la barra.
- **Motor recalentado:** el reloj de potencia se pone rojo, titila, larga humo y muestra los segundos que faltan para enfriar.
- **Despegue automático:** arranca con la potencia en 70 % y no en 100 %.
- **Tutorial:** explica la potencia al principio, con los valores en % como se leen en el reloj, y ya no pide aumentarla. Rozar el agua pausa la cuenta de vuelo bajo en vez de reiniciarla.
- **Controles:** la potencia se dibuja como stick derecho hacia arriba + R3; los gatillos y hombros se nombran según el mando (RT en Xbox, R2 en PlayStation). CONTROLES marca A y la cruceta arriba como ACERTAR RASANTE.
- **Además:** las crestas de las olas lejanas ya no se dibujan encima de las cercanas.

## 0.21.0 — 09/12/2026

- **Arreglos de 0.20.0:** el juego arrancaba en negro; en Mac, con el VSync apagado, la pantalla quedaba negra.
- **Primera vez:** pantalla de IDIOMA y después el APODO, con teclado QWERTY de celular para el joystick.
- **OPCIONES rehecha:** secciones GENERAL / VIDEO / SONIDO / MANDOS / VUELO, volúmenes en barra, descripción corta bajo la fila marcada y mouse. Las opciones de prueba quedan solo en DEV.
- **Mando:** controles nuevos (RB mira, X/cuadrado suelta el secundario, LB concentración, eyección armada y confirmada con la cruceta, alarma) y selector circular del arma secundaria con el stick derecho. El REGULADOR maneja la potencia con R3 mantenido y el stick derecho.
- **Textos:** GAS pasa a POTENCIA en todo el juego. El despegue dice DESPEGANDO, sin números, y el cartel ya no queda pegado.
- **Despegue:** el joystick vibra y el motor suena en la carrera hasta despegar.
- **Choques:** el avión ya no revienta como un globo; en el agua levanta columna y los restos se hunden.
- **Chancha:** mientras carga, el avión se centra solo en el cuadro si no tocás nada.
- **Relevo:** la causa del derribo va en una caja como los demás carteles. Apellidos de la escuadrilla, todos argentinos.
- **Además:** música en vuelo MIXTO / SOLO INSTRUMENTAL / SOLO VOCAL; el hielo en las alas no se va con el freno ni el rolido; las montañas del fondo ya no asoman delante de la ola; el rolido del derrape sale de cuadros horneados.

## 0.20.0 — 08/12/2026

Respuesta a la revisión de Steam del BuildID 27192102:

- **Inglés de verdad:** el tutorial y la radio en vuelo siguen el idioma elegido (antes quedaban en castellano). Se tradujeron las líneas que faltaban, las salidas del álbum y los rótulos del teclado.
- **El apodo con el joystick:** teclado en pantalla. Cruceta o stick mueven, A escribe, B borra, START confirma.
- **Revisión de Steam:** idioma, salir del juego (Cmd+Q / Alt+F4), filtro de apodos y el cartel de INSERT COIN. La música que no suena ya no viaja en el build.

Además:

- **Exocet:** la entrada a la configuración es un fundido como la pausa, con PREPARADOS, LISTOS, YA.
- **La velocidad del juego ya no depende de los FPS.**
- **Profundidad:** volando bajo, las olas tapan lo que está detrás (sierras, buques, pájaros, misiles).
- **Olas:** matan el cuerpo que se ve; solo el poder RASANTE las atraviesa.
- **Harrier:** la ráfaga daña como metralleta y ya no mata de una.
- **Chancha:** CHANCHA EN CAMINO / RECARGANDO COMBUSTIBLE sin diálogo, indicador verde, y en el libro vuelve a venir sola en EL INVENCIBLE.
- **Sonido:** vuelve la metralla; el arranque del motor suena en la carrera; al empezar o reiniciar se cortan todos los efectos; la explosión de tu avión más baja.
- **HUD:** la altura en rojo de 3 m para abajo; eyección con los mandos dibujados.
- **Cámara** un poco más lejos y puntajes +N a la mitad; el avión baja un cuadro la nariz bajo 10 m.
- **Radar:** cinco toques valen lo mismo que cinco segundos apretado.
- **Banco y tienda:** no ofrecen cartas que tu avión no puede usar.
- **Arreglos:** los pedazos del aro y los caballos ya no quedan clavados al morir; hilo al piso en todos los aros.

## 0.19.0 — 06/12/2026 (Steam BuildID 27192102 en RASANTE)

- **Derribo con escuadrón:** ya no aparece el cartel "X DERRIBADO". Cruza la pantalla el nombre del que toma el mando, grande, con "Próximo piloto toma el mando de la escuadrilla" abajo, como en el cambio de piloto de la campaña. En la placa de arriba a la izquierda el avión del caído explota, con su sonido.
- **El Sidewinder en la cola lo avisa un compañero** por la radio, con su cara: uno vivo al azar, nunca el que va al mando, una vez por misil. En todos los modos con escuadrón.
- **Los mensajes del juego van a los carteles de arriba** (los golpes, ESQUIVO, NAFTA, los avisos): ya no flotan en el aire.
- **Pilotos de los Skyhawk:** el Cordobés, el Chaqueño y el Gallego, con caras nuevas; vuelan los A-4 en los modos sueltos y en las salidas del libro con A-4.
- **Estancias:** seis casas distintas de forma, con paredes blancas y techos de chapa.
- **Radio:** las líneas de HALCÓN 2, PERRO 1 y parecidas vuelven a mostrar el nombre y la cara de quien habla.

## 0.18.0 — 06/12/2026

- **OPCIONES en la pausa**, iguales a las del menú: JUEGO, SONIDO, CONTROL y AMBIENTE, y el tema que suena. Bloque **CONTROL** nuevo: EJE Y, EJE X (izquierda/derecha y el rolido, se guarda), ZONA MUERTA DEL STICK, VIBRACIÓN y TEMBLOR DE PANTALLA.
- **TIRABUZÓN AL CIELO y BARRENA se cortan** a mitad de camino con un toque hacia el lado contrario: el avión nivela donde está.
- **Despegue en un tercio de pista**, con el cartel DESPEGANDO 3 2 1.
- **Terreno con sentido:** postes de luz y de teléfono nuevos, con la línea telefónica del campo que termina en la estancia; estancias (casa, galpón de esquila, corral, Land Rover, tractor), costa (muelle, galpón, faro, casco encallado) y caballos cimarrones que pastan y galopan cerca de las casas.
- **Los costados del pasillo en tierra** con el mismo suelo y pasto que el pasillo, el borde irregular, y el pasto que se va de a poco a lo lejos.
- **VIENTOS · DESTREZA:** los aros a distintas alturas, también adentro de las nubes; al atravesarlos la lona revienta en pedazos; arcoíris con sol y llovizna. El cartel de la racha sin la palabra ni la inclinación; el canto del Sol de Mayo marrón oscuro.
- **El puntaje, siempre en el marcador:** los "+N" ya no flotan en el mundo; suben al lado del puntaje, con el mismo estilo y su motivo ("+100 · 12 KM"). En los modos sin puntaje en pantalla no aparecen.
- **La vida de las cosas solo cuando se les pega:** la barra de enemigos, blancos y zonas del buque aparece con el golpe y se va a los 2 s.
- **Pilotos:** dos caras nuevas (el Flaco y el Tano) para las misiones genéricas.
- **Hielo del avión** solo en las alas, desde el borde de ataque, como escarcha.
- **Tutorial:** Pichón avisa que clavado en 100 el motor recalienta y el avión sube.
- **Arreglos:** el gas que quedaba en 0 con la barra llena; las teclas que quedaban apretadas al cambiar de ventana; olas y fauna de mar que aparecían sobre tierra.

## 0.17.0 — 06/12/2026 (Steam BuildID 27179931 en RASANTE)

- **EL INVINCIBLE (30 de mayo) en el libro de vuelo, con dos escuadrillas para elegir:**
  - **Super Étendard:** el Exocet que volás lo escoltan cuatro Skyhawk que bajan lo que viene; caen dos y, al pegar, los otros dos pasan por arriba. Ya no vuelve el Super Étendard: la cámara queda mirando el estallido hasta el recuento.
  - **A-4C (nuevo avión, con su pintura propia):** seguís a los Super Étendard, escoltás al Exocet despejándole el camino (y sirviendo de carnada), y después del impacto hacés la pasada con 3 bombas y el escape de siempre. Gana el Exocet en el casco: la bomba suma, errarla no pierde. De los cuatro A-4C caen dos y uno vuelve con vos (no es un relevo).
  - Lo que se le cruza al Exocet viene en grupos y de distintos ángulos y alturas; los compañeros tiran ráfagas como tu cañón. El portaaviones aparece recién cerca, saliendo de la bruma.
  - Las 3 bombas del A-4C cuelgan bajo la panza, en el pilón del centro, y salen de a una.
  - El Exocet rehecho al doble de detalle, con humo con volumen y llama grande; ya no revienta contra el agua.
- **VIENTOS · DESTREZA:** antes de arrancar se elige SOLO ATRAVESAR (aros amarillos), SOLO DISPAROS (aros rojos, se cobran con el cañón) o AMBAS, cada una con su ranking. Panel de puntos con la racha y la mejor racha (dorada desde x6); al errar, la racha se rompe en pedazos. Música propia: cinco temas nuevos.
- **Retratos en pixel:** el elenco con caras nuevas; en el tutorial, Tero pone cara de pirueta, de euforia después de una y de mareado con dos seguidas.
- **DESTREZA:** los aros del sol parecen la moneda de un peso: el Sol de Mayo de la bandera, canto plateado y velo amarillo.
- **VIENTOS:** al ras del mar nunca menos de 5 °C; el frío fuerte arranca con la altura.
- **Libro de vuelo:** ELEGÍ TU ESCUADRILLA (cada fila es la escuadrilla y su avión, con cuántos vuelan y qué llevan), subtítulos por misión y la salida del 30 de mayo a las 12:30.
- **MISIÓN CUMPLIDA** más corta y clara: estrellas, calificación, TOTAL y la tabla VUELO / COMBATE.
- **Tablero:** la brújula grande en su lugar de la fila; la chica solo en los aviones con la fila llena.
- **Alarmas del radar:** no se amontonan (la siguiente no sube hasta esquivar 4 Sea Dart del radar) y se bajan tan rápido como se ganan.
- **Despegue:** el tirón se ve en el avión, la trompa se levanta en la pista con el stick arriba.
- **Tutorial:** las líneas que nombran un mando hablan del que estás usando (teclado o joystick); los consejos de fin de etapa con el botón dibujado; la etapa 1 sin el paso de llenar el vidrio.
- **Mundo:** el viento de costado se ve sobre el avión y en tandas de ráfagas por la pantalla; la costra de hielo con relieve y carámbanos; la fauna se ve venir de más lejos (y la ballena sopla y salta); explosiones sin bordes recortados; los tendidos eléctricos se chocan como se ven.
- **Radio en minúscula**, como se habla (los carteles del HUD siguen en mayúscula).
- **Arreglos:** las chafitas ya no bajan los fps; POR LA PATRIA después de VIENTOS ya no arranca con los aros; la estela del Exocet pilotado ya no tapa la pantalla; el sonido de las balas del buque arranca cuando llegan.

## 0.16.0 — 05/12/2026 (Steam BuildID 27162570 en RASANTE)

- **VIENTOS DEL ATLÁNTICO · DESTREZA:** después de 5 aros verdes seguidos (100 cada uno), el aro se vuelve dorado con las Malvinas y su multiplicador adentro: el 6.º paga x6 (600), el 7.º x7… con un sonido que sube. Errar uno vuelve al verde y hay que juntar otros 5; morir cierra la partida con lo juntado.

## 0.15.1 — 05/12/2026 (Steam BuildID 27162321 en RASANTE)

(la 0.15.0 no llegó a subirse: esta la reemplaza)

- **El Exocet pilotado:**
  - Después del pulso ya no hay cinemática: el avión suelta el misil en el mapa, fundido a negro, y se vuelve con el misil en la mano.
  - Vuela al doble de la velocidad del avión (con turbo también), aguanta 4 golpes (el 5.º lo baja) y deja estela de humo.
  - Cualquier parte del casco paga entero: ya no hay zona ni recuadro.
  - Rola con la vuelta entera dibujada (sin girar el sprite) y, al pegar, revienta con la bola de fuego y el hongo grandes sobre el buque; el avión vuelve adelante y pasa por encima.
- **VIENTOS DEL ATLÁNTICO:** seis temas chill nuevos, mezclados al azar en PAZ y DESTREZA, que se encadenan solos sin repetir el mismo seguido.
- **Tests:** la regresión cuida también que el Exocet salga sin cinemática (20 reglas), y el fixture de cinemáticas ya no falla al azar.

## 0.15.0 — 05/12/2026

(reemplaza a la 0.14.0, que no llegó a subirse)

- **El Super Étendard con radar:** marca con esquinas azules los vehículos y, titilando, los misiles que vienen; al ubicar el buque, el blanco queda LOCKEADO en azul con su nombre (u OBJETIVO FIJADO) y una mira cuadrada.
- **El Exocet pilotado:** primero el pulso y después la cinemática; rola suave al girar; ya no lo persiguen Sidewinders ni balas de cola, y no aparecen PERFECTO, SUBÍ ni NAFTA BAJA.
- **VIENTOS DEL ATLÁNTICO:** PAZ y DESTREZA suman puntos por tiempo, km, rasante, roces, piruetas y fauna cerca, con el desglose al final y el ranking de PAZ; el clima cambia con rachas de frío y hielo.
- **Sin nafta, el motor está muerto** en todos los modos: el avión cae planeando y no sube con el gas. En PASADAS ya no corta la pasada: el avión cae.
- **La flecha de la Chancha** apunta a donde está de verdad (arriba, abajo o a un costado), más chica, con la altura, el costado y la distancia.
- **Arreglos:** en el tutorial (etapas 1 a 3) chocar un mástil o los palos del buque ya no mata; con EN VUELO en OPCIONES, VIENTOS después de POR LA PATRIA ya no arranca en el aire y se va al mar.
- **Tests de regresión:** el juego entero corre en Node y cuida 19 reglas que ya se rompieron alguna vez (`npm run regresion`); corren en `npm run check` y antes de cada commit.

## 0.14.0 — 05/12/2026

- **El Exocet pilotable:** el Super Étendard lanza con el buque del pasillo ubicado y el jugador vuela el misil.
  - Primero pasa la cinemática del Exocet (se saltea con ESC, ENTER o ESPACIO).
  - Se maneja como el avión, con turbo y tonel simple; sin armas, piruetas complejas, concentración, Chancha, radar ni RASANTE. La nafta va en rojo y marca lo que falta hasta el buque.
  - Hay que embocarle a una zona elegida al azar (PROA, PUENTE, MÁQUINAS o POPA): en la zona paga entero, en otra parte del casco la mitad. Si erra o lo bajan las defensas del buque, en el CICLO pierde lo que pagaba el hundido y en el libro de vuelo se pierde la misión.
- **El choque:** el avión que choca ya no desaparece: se arrastra, pica y suelta pedazos que quedan en el mundo. Eyectarse mientras se arrastra (←+→, Q+E o L1+R1) suma puntos y se cuenta en la pantalla final.
- **La cuenta 3-2-1** antes de arrancar vuelve en los modos de juego; en el tutorial, sin pitido.
- **VIENTOS DEL ATLÁNTICO:** el selector PAZ / DESTREZA, los aros verdes de DESTREZA con su sonido y su ranking, el campo con postes, torres y caseríos sueltos, y la música chill.
- **La fauna de Malvinas** en el pasillo y en LAS ISLAS (ballenas, orcas, delfines, toninas, pingüinos, lobos y elefantes marinos, ovejas y albatros), con su pestaña FAUNA en el álbum.
- **El libro de vuelo:** las misiones pasan a llamarse ATAQUE AL INVENCIBLE y RESCATE AL BELGRANO; en el Invencible, el Skyhawk de escolta arranca en el aire.
- **El tutorial:** los diálogos con el botón dibujado según mando o teclado, láminas del rasante y de la bomba con textos nuevos, y la Chancha de la etapa 3 trabada hasta que el tutorial la pide.
- **Lo visual:**
  - La explosión sin recortes y las tildes y la Ñ en los carteles.
  - El buque de pasada tiene cuerpo de una sola pieza (antes se leían cuatro buques en fila).
  - La pirueta sale como cartel sobre el piloto en vez del texto verde de abajo.
- **El estante y el menú:** la flechita del estante más chica con el número blanco; el atajo del taller pasa a CONTROLES → ESCUADRILLA.
- **Las islas:** el sobrevuelo arranca directo en el aire sobre la BAM MALVINAS.
- La 0.13.1 no llegó a subirse: esta la reemplaza.

## 0.13.1 — 04/12/2026

- **Carga máxima de 3** entre tanques y bombas: 3 tanques, 2 tanques + 1 bomba o 3 bombas. Antes podían salir 2 tanques y 3 bombas (en el pasillo con la carga base, o en POR LA PATRIA y CICLO con TANQUES y SOPORTE MÚLTIPLE).
  - Con tanques, el banco no ofrece SOPORTE MÚLTIPLE si no hay lugar para otra bomba.
  - La **India** del Dagger (3 tanques + 2 bombas) queda como excepción histórica.
- **El estante:**
  - La flecha de lo elegido es más grande y lleva el número adentro.
  - La bomba va centrada en su cuadro, que es del color de la flecha y tiene un velo naranja.
  - Con la India, el estante lleva un marco de chapa con remaches.
- **EL PULSO:** se fue la cinemática que venía después de la combinación de teclas; ahora sigue como el Exocet.
- **Las islas:**
  - Los relieves son más suaves y el mapa pasó de 1/3 a 1/2 de escala.
  - Los misiles de buques y piezas trepan hasta tu altura (antes, volando alto, no pegaban) y salen con fogonazo y humo desde el lanzador.
  - El nombre del misil se ve un segundo y se apaga.
  - En el sobrevuelo, solo Skyhawks.
- **Música:** el juego lee solo los temas instrumentales y vocales; los de la campaña quedan aparte.

## 0.13.0 — 03/12/2026 (Steam BuildID 27127672 en RASANTE)

- **Bomba atascada:**
  - El cartel de arriba dice BOMBA ATASCADA y cada intento de soltarla suena con su propio sonido.
  - El selector tiembla, echa humo y saltan chapas; la cruz queda fija sobre la bomba.
- **Carta nueva, DESATASCAR** (taller): aparece solo con una bomba atascada y la destraba. Trae su dibujo (la bomba con la llave inglesa) y su estampita.
- **Reparar con joystick:** en POR LA PATRIA y CICLO, la cruceta ◄ manda a reparar a los que tienen fallas (lo mismo que SHIFT+R). El aviso lo muestra con mando.
- **CICLO:** si caés en el cruce o al lado del buque, el siguiente va al blanco nuevo en vez de volver al mismo buque.
- **Balas:**
  - El sonido de las balas cerca también suena con el cañón del Harrier y las trazadoras que vienen hacia vos.
  - Las ráfagas que te tiran de atrás al escapar van casi al doble de rápido.

## 0.12.1 — 03/12/2026

- **La mira** se mueve al mismo paso que el avión sube y baja (antes iba muy rápida).
- **Teclado sin atajos del sistema:** CTRL y ALT ya no hacen nada en vuelo, para que no minimicen ni cambien de ventana.
  - Cañón: ESPACIO. Poscombustión: SHIFT der o C. Rolar: Q/E con mouse, ←/→ sin mouse.
- **Los misiles con su nombre:** en el tutorial, SIDEWINDER («EVADÍ AL SIDEWINDER PERSECUTOR»); en el aviso de Halcón 2, EXOCET. Chocar una bomba en el aire dice BOMBA.
- **El chaff:** el misil que te pierde se abre de costado, cae de a poco y pasa de largo con su humo, en vez de desaparecer.

## 0.12.0 — 03/12/2026

- **CONTROL MIRA, el nuevo de fábrica:**
  - El stick izquierdo (o ←/→) mueve la **mira** de costado y el avión la sigue. Con el stick apenas movido va de a poco; a fondo, rápido.
  - Si la soltás, la mira queda donde la dejaste. La altura se maneja como siempre.
  - El control de antes sigue en **MEJORAS → CONTROL** (DIRECTO o POR ALABEO).
- **La mira con teclado** va chica, como con joystick, y crece mientras movés el mouse.
- **CICLO DE MUERTE:**
  - Los enemigos ya no vienen en fila.
  - Al salir del buque hay varios dispersos; van bajando a medida que te alejás y vuelven a subir camino al buque siguiente.
  - El Super Étendard lleva siempre el Exocet.
- **POR LA PATRIA y CICLO:**
  - Sin formaciones: salen de a dos como mucho, cada uno por su lado.
  - La fragata chica ya no aparece.
- **El gas en sobrecarga:** cuando el avión trepa por el gas, el indicador se calienta en rojo, echa humo y tiembla. El cañón recalentado también echa humo.
- **El misil de frente** es blanco y crece a medida que se acerca.
- **El terreno de los costados** se ve liso, sin escalones.
- **El resplandor alrededor del juego** pesa menos para la placa de video.
- **Opciones de pantalla:** si cambiás VSYNC o SIN BORDES, al salir de OPCIONES aparece un aviso para reiniciar ahora o después.
- **Windows (amigos):** se reparte como .zip en vez del .exe portable, que descomprimía todo el juego en cada arranque.

## 0.11.0 — 03/12/2026 (Steam BuildID 27117330 en RASANTE)

- **CICLO DE MUERTE, agua–buque–agua:** entre un buque y el siguiente solo hay mar. No hace falta clavar la bomba: **¡CERCA!** paga +250 y **¡PASASTE!** (pasar el buque sin chocarlo ni perder el avión) paga +300. Las partes del buque revientan a la vista.
- **El Exocet del Super Étendard:** con la carta EXOCET, cuando el radar ubica el buque, el misil sale derecho al casco.
- **POR LA PATRIA:**
  - Aparecen formaciones de helicópteros, cazas y globos.
  - La fragata chica sale mucho menos.
  - La tierra se llena de antiaéreas, camiones, radares y edificios.
  - Mientras caés, una línea dice qué te bajó.
- **En PATRIA y CICLO:** los Sea Dart salen de a pocos y se ven encenderse antes de salir. Los helicópteros aguantan menos. Se pueden elegir el A-4B, el A-4Q y el Super Étendard; los demás aviones aparecen con candado.
- **Rendimiento:** la ola gigante y los dibujos sobre tierra ya no tiran abajo los cuadros por segundo. Además, la ventana ya no se frena cuando el juego cree que está tapada.
- **El tutorial más claro:**
  - El toque del rasante tiene botón propio: R1/RB o 5.
  - El acierto y el error se ven sobre la barra.
  - Hay aviso de cuándo soltar la bomba.
  - Cada pirueta muestra su nombre al terminarla.
  - Las etapas terminadas aparecen en verde y quedan hechas apenas las terminás.
  - Los botones que se muestran son los del mando que estés usando.
- **MOMENTUM ahora se llama CONCENTRACIÓN.** La segunda carga se suma y dura el doble.
- **El vuelo:**
  - Con el stick al fondo, el avión va un poco más rápido.
  - La picada a mano es más rápida.
  - Con el gas a fondo, el avión trepa.
  - La nafta dura el doble.
  - En LAS ISLAS el mapa es más chico y el avión se corre al virar.
- **El misil de frente** ahora es una ojiva con humo y fuego, en lugar del cuadrado rojo.
- **Opciones nuevas:**
  - Modo de pantalla (COMPLETA, VENTANA, SIN BORDES), tamaño de ventana, escala y VSync.
  - Mando: AUTOMÁTICO, TECLADO o JOYSTICK.
  - Música en vuelo.
  - Los volúmenes se pueden cambiar desde la pausa.
- El mouse se esconde cuando lo dejás quieto.

## 0.10.1 — 01/12/2026 (Steam BuildID 27068274 en RASANTE; 27068300 en el Playtest)

- **El libro de vuelo:** por ahora se juegan **ATAQUE HMS INVINCIBLE** y **RESCATE ARA GENERAL BELGRANO**. El resto de las misiones aparecen abajo, en la sección **PRÓXIMAMENTE**.

## 0.10.0 — 01/12/2026 (Steam BuildID 27050860 en RASANTE)

- **Los mandos nuevos:** W o el stick izquierdo arriba es **SUBIR**, y SHIFT izquierdo o LT es el **GAS**. Para despegar: gas a fondo y arriba, los dos juntos.
- **Subir y bajar vertical, derecho:** el avión ya no hace espiral. Subiendo, Q/E y el stick derecho lo giran sobre su eje.
- **El momentum con control completo:** el avión vuela normal, solo que el tiempo va lento, y el rolido va a velocidad normal. Rolar también ayuda a esquivar.
- **La caída sin sostén:** cuando se acaba, un silbido avisa que estás bajando.
- **El tablero:** los relojes crecen y se achican con transición. El turbo sale del reloj del gas, el radar ya no se encima con otros relojes, y se lee MOMENTUM / MOMENTUM X2.
- **El tutorial más claro:** textos más cortos, MANTENÉ LA ALTURA, la Chancha llega en 10 segundos y avisa cuándo ubicarse, y hay momentum en la etapa 3 y en las islas. El motor ya no sigue sonando al volver al menú.
- **Los aviones en alta definición** en todas las vistas: la calidad ya no baja al rolar ni en las islas.
- El Learjet de la Plymouth ya no lleva la BRP.

## 0.9.1 — 30/11/2026 (Steam BuildID 27022774 en RASANTE)

- **El apodo en el arranque:** se sigue pidiendo en la pantalla negra antes del fichín, y ahora el BIOS lo muestra antes de CARGANDO RASANTE: **JUGADOR: tu apodo**, en naranja y con brillo, con la misma letra de la pantalla.

## 0.9.0 — 30/11/2026 (Steam BuildID 27022671 en RASANTE)

- **El RANKING en el menú principal**, con los leaderboards de Steam: pestañas TOTAL, POR AVIÓN y POR JUEGO (por misión, con filtro de avión). Muestra el top 10 mundial y tu fila con los de alrededor. Se navega con flechas, Q/E y el mando.
- **El nombre del piloto:** se pide en la primera partida y es el que aparece en el ranking.
- **Los aviones PRÓXIMAMENTE en el hangar:** Canberra B.62, Mirage IIIEA y A-4C, con candado. Sus cuatro misiones aparecen en gris en el libro de vuelo.
- **La pose fluida entre piruetas** en todos los aviones.
- **El libro de vuelo** se puede ordenar por fechas o por misiones.
- **El Exocet del Invincible:** ya no tiene cinemática y su lámina está rehecha.
- **Ajustes de feedback:** tablero, tutorial, jugabilidad y tarjetas.

## 0.8.0 — 29/11/2026 (Steam BuildID 27006997 en RASANTE)

- **El juego en inglés:** el guion, el tutorial, el libro de vuelo, las cartas, el álbum, el HUD y los menús. Se elige en **OPCIONES → LENGUAJE** (ESPAÑOL / ENGLISH): cambia al momento y queda guardado. Malvinas, nunca Falklands.
- **La caja de diálogo de la historia:** ANTERIOR y SIGUIENTE van en su propia fila y ya no pisan el nombre ni el texto.
- **El reloj de la nafta:** muestra cortes donde termina el tanque interno y entre cada tanque externo.

## 0.7.0 — 28/11/2026 (Steam BuildID 27005831 en RASANTE)

- **El tonel de verdad:** al dar la vuelta se ve la panza del avión con la bomba y los tanques, en los 26 aviones y sus skins. Antes giraba la imagen y siempre se veía el lomo.
- **La bomba nueva:** negra, ojiva roma, banda naranja y aletas en caja. Se ve en todas las vistas, en el 3D de las islas y en el ícono del estante.
- **Carga nueva en el hangar: 2 BOMBAS: ALA Y CENTRO**, con una bomba sola en un ala.

## 0.6.3 — 28/11/2026 (Steam BuildID 27001717 en RASANTE)

- **Más liviano y más fluido, con el mismo dibujo:**
  - En las islas, el 3D ya no se redimensiona dos veces por cuadro. Los cuadros más lentos bajan de ~25 a ~17 ms en una PC lenta.
  - Las hojas de cada avión y las skins se cargan recién cuando se usan: al arrancar se abren 217 archivos en vez de 728, con unos 100 MB menos de memoria.
  - El mar punteado, las agujas y las escalas de los relojes y los íconos del tablero se dibujan con mucho menos trabajo.

## 0.6.2 — 28/11/2026 (Steam BuildID 26988922 en el Playtest; 27001460 en RASANTE)

- **La poscombustión con carga:** dura 10 s y tarda 10 s en recargarse. Se ve con la aguja y el arco azules en el reloj del gas, y es gratis con el poder RASANTE.
- **Seis cartas nuevas del Turco:** POSCOMBUSTIÓN LARGA (hasta 35 s) y ENCENDIDO RÁPIDO (hasta 1 s).
- **CICLO DE MUERTE:** si errás pasás al próximo blanco; si le pegás se abre el ESCAPÁ. El clima ya no cambia al pasar el buque.
- **El libro siempre despega,** y el arranque del tutorial ya no queda pegado.
- **Las columnas de agua nuevas:** en la artillería, en la bomba al agua o a tierra, en los piques y en la rompiente. En las islas son en 3D.
- **El rebobinado:** las municiones quedan en el mundo.
- **Las piruetas del poder** rolan con la hoja 7.
- **En las islas:** el aro y la curva de la mira siguen el relieve, y solo ahí salta la aguja del gas.
- **El tutorial:** en la Chancha dice EN LA MIRA, AHORA ESPERA. Ya no aparecen los textos de radio flotantes y se sacó la consigna del rasante perfecto. La poscombustión dura el triple.
- **El indicativo PATRIA pasa a HALCÓN** (HALCÓN 1, HALCÓN 2…): son los Halcones del Atlántico Sur.
- **La demo de Steam** (versión NO FULL): el libro abre una salida por avión. Los puntos de la cuenta se van acumulando para más adelante.

## 0.6.1 — 27/11/2026 (Steam BuildID 26985670)

- **Arreglo: el juego quedaba en gris al arrancar** si ya habías terminado el tutorial (lo rompía la estampita del Skyhawk de la 0.6.0).
- **La nafta:** pedir gas con el tanque vacío avisa SIN NAFTA, y en las islas el tanque dura unos 5 minutos.
- **El tutorial:** la etapa 4 sale con el tren abajo y Pichón tiene una línea nueva.
- **El escape:** suena el fuego de popa, y se calla cuando entra la Chancha.
- **La pista de las islas:** gastada como la del pasillo, con línea amarilla, pozos tapados y sin peatonal.
- **Lo que se ve de lejos:** el helicóptero se dibuja más grande para verlo venir, y vuelve a su tamaño a los 80 m.
- **El momentum lento** mueve al avión de costado igual que el suave.
- **La puntería:** EXCELENTE en verde y el corchete verde a buena altura del blanco; en tierra también de costado, con flecha DERECHA/IZQUIERDA.
- **El tablero:** el 2 de las chafitas entra en su cajita.
- **El relevo:** el humo y las brasas del choque retroceden con el avión.
- **Más liviano:** las imágenes van en webp sin pérdida; el paquete baja unos 135 MB.

## 0.6.0 — 27/11/2026 (Steam BuildID 26975211)

- **Dos estampitas nuevas en el álbum (TEMAS):**
  - **La cabina del Sea Harrier:** se destapa al bajar 20 Harrier en total, contando entre partidas.
  - **La cabina del Skyhawk:** se destapa al terminar el tutorial. Quien ya lo había terminado la tiene de entrada.

## 0.5.1 — 27/11/2026 (Steam BuildID 26973175)

- **El tutorial, ajustes:**
  - La nafta no baja en la etapa 1. En la 2 solo gasta la poscombustión y después baja muy lento. En las islas funciona como en el juego.
  - Se espera a la Chancha antes de seguir el diálogo.
  - Al reintentar después de morir en el escape o en la pasada, vuelven los enemigos y no hay que esperar.
  - La etapa completa se marca en verde con un check.
- **Los diálogos:** los de un renglón van al doble de rápido.
- **El globo** se choca como se ve.
- **El tablero:**
  - La barra RASANTE se corre para no pisar el avión. La palabra va del ancho de la barra, con RASANTE PERFECTO arriba en chico.
  - Las bombas, los tanques (con la gotita de nafta) y las chafitas, mejor dibujados y sin salirse del cuadro.
  - La flecha de bajar dice BAJA.
  - La mira del buque titila en vez del nombre, y lo que todavía no está listo se ve apagado en lugar de rojo.
- **El chaff** al lanzarse hace una explosión física y suena.
- **Los soldados argentinos:** rehechos más grandes, con dos poses nuevas: de guardia con el FAL y rodilla en tierra.
- **El joystick en CONTROLES:** cada botón con su nombre (LT, RB, STICK R, CRUZ ▲…) delante de su acción.

## 0.5.0 — 27/11/2026 (Steam BuildID 26964631)

- **El tutorial, más corto y más claro:**
  - Vida infinita salvo en las islas, y REINTENTAR aparece solo al perder.
  - La etapa 1 está reordenada: rolido y poscombustión al principio, el salitre en el rasante con olas y el poder RASANTE y el tablero al final.
  - La etapa 2 trae globos para romper o esquivar, algunos con ráfagas de viento.
  - La etapa 4 solo presenta Malvinas: el radar, los Harrier y la base.
  - El avión espera en la cabecera hasta que pidas gas, y la nafta baja de a poco y nunca se seca.
- **El poder RASANTE:** se gana llenando la palabra letra por letra al costado del avión (7 aciertos). Cada acierto de más suma un segundo.
- **El MOMENTUM:** con dos cargas, y el avión se mueve más rápido que el mundo.
- **Los misiles:**
  - El de frente avisa 1,5 s antes y se puede bajar a balazos.
  - Cualquier pirueta pierde al que viene de cola.
  - Las chafitas contra un misil de cola, con pausa.
- **La suelta de la bomba:** en blanco y amarillo, con la caída que titila. En las islas, un aro en el suelo marca dónde cae (rojo si no arma). LB ya no suelta la bomba.
- **Otros:**
  - El estante de cargas en dos placas.
  - La brújula siempre en la fila.
  - El mapa queda solo para mirar fuera del modo dev.
  - Los diálogos del Turco y el Pichón, corregidos.

## 0.4.1 — 26/11/2026 (Steam BuildID 26956472)

- **El Rescate del Belgrano, ajustes:** la cúpula y las bengalas propias pasan a azul (el verde queda para lo británico). El radar muestra su avance con una torta y una barra, y al terminar, el ícono del radar. Pasar cerca de una bengala sola la da por revisada. Las balsas están siempre, y el radar solo las marca más claro. Las bengalas ya revisadas no desaparecen, pero dejan de titilar.

## 0.4.0 — 26/11/2026 (Steam BuildID 26954311)

- **Libro de vuelo:** se abre el Rescate del Belgrano. Se busca en el temporal con el radar del Neptune: zonas en la ida y una vuelta por las mismas, la mancha de aceite, las bengalas, las balsas y la bengala de humo que se lanza como una bomba.
- **Las hojas del libro:** la fecha y el lugar van chicos arriba, los subtítulos (ANTES, EL PLAN, EL TEMPORAL…) en su renglón y el mando dibujado en el cuadro. En el Belgrano, textos nuevos y la lámina de las balsas.
- **El clima:** viento de altura, que crece con la altura y con el temporal. Los rayos cercanos pueden pegarle a la electrónica según el avión. Hay menos pájaros con mal tiempo.
- **La vibración del joystick:** al rozar o tocar el agua, con las balas y el daño, al soltar cada carga, con el cañón y en el derribo. Se elige en OPCIONES → VIBRACIÓN: SÍ, SUAVE o NO.
- **Las verticales de las islas:** ya no se cortan solas. Se cortan con dos toques al revés (↓↓ la de arriba, ↑↑ la picada).
- **El modo de gas:** ya no se elige; queda siempre el de fábrica.
- **Los nombres de los botones:** con un mando de Xbox se muestran A/B/X/Y y LB/RB.

## 0.3.0 — 26/11/2026 (Steam BuildID 26950464)

- **La música en vuelo:** al azar entre `music/original` (instrumentales) y `music/soundtrack`, que incluye Zona Rasante, Nadie vuela solo, Alambre, Misty Malvinas y Dicen de mí 2. El mate y Gambeta 1 y 2 quedan para la campaña.
- **OPCIONES → MÚSICA EN VUELO:** AL AZAR o un tema fijo que se repite. Queda guardado. Las etapas del tutorial siguen con su tema.
- **En la pausa:** OPCIONES → TEMA ◄ ► recorre los temas en orden, y el elegido se repite.

## 0.2.0 — 26/11/2026 (Steam BuildID 26938453)

- **Libro de vuelo:** se juegan cinco salidas: El Sheffield, HMS Glasgow, La Ardent, La Plymouth y El Invincible. El Rescate del Belgrano sigue EN DESARROLLO.
- **El Sheffield:** la búsqueda con la posición que pasa el Neptune, las láminas y la pantalla de GANASTE con el buque ardiendo. Se ajustaron también la Glasgow y la Plymouth.
- **El Invincible:** el Exocet se carga con las flechas o la cruceta, el compañero carga a la par en la otra manguera y los A-4C pasan detrás del misil. Además, la pantalla de GANASTE nueva.
- **La búsqueda en las islas:** bengalas con paracaídas, balsas y la mancha de aceite. El radar propio puede fallar y hay que esperar a que recargue.
- **Una pirueta nueva:** el SALTO DE OLA (↑↓←).
- **Las mejoras del álbum:** con metal normal, plata y oro.
- **Menos pájaros en el pasillo.**
- **La versión:** chiquita, abajo a la derecha del menú principal.

## 0.1.0 — Playtest cerrado (24 y 25/11/2026)

Primera versión en Steam, para amigos y familia con keys. Salieron cinco builds con el mismo
número, cuando todavía no se veía la versión en el juego.

| BuildID | Fecha | Qué trajo |
|---|---|---|
| 26904417 | 24/11 | La primera subida: Steam integrado y la versión completa para Windows y Mac. |
| 26927298 | 25/11 | Sin overlay de Steam (bajaba los FPS). La ULTI del rasante, el tirabuzón y la barrena, el tutorial en el que se puede morir, la noche con luna llena y las tildes en todo el juego. |
| 26927549 | 25/11 | La etiqueta de la eyección sin claves repetidas. |
| 26930405 | 25/11 | Feedback del tutorial (el paso del hielo a -1°), los helicópteros con 25 vistas de giro, el Harrier de frente con 25 × 5 poses y la ULTI que sale al completar RASANTE. |
| 26935426 | 25/11 | SALIR cierra el juego de verdad, el gabinete en alta resolución y monitores ultra anchos (el juego ocupa casi todo el alto). |

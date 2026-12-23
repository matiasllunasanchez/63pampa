# Optimización general, fase 1: solo medir (22/12/2026)

Pedido del autor, vía DEMO (22/12): "que repases todo el juego de punta a punta y optimices todo lo que se pueda optimizar para
que consuma la menor cantidad de recursos posibles sin sacrificar la calidad visual". En esta fase no se tocó código del juego.

## Cómo se midió

- Copia de `main` de las 19:16 del 22/12 (8fb65807 más los cambios sin commitear de los otros chats), con el `electron/main.js`
  real, escondida y muda. Mac del autor, monitor de 120 Hz, lienzo de 1920×1080.
- **Memoria:** repitiendo cada pantalla o modo de 3 a 12 veces y contando heap, lienzos, imágenes, copias residentes, listeners,
  timers, nodos de audio, objetos WebGL y la huella de memoria de los procesos.
- **Tiempos:** 20:06 a 20:20, con la Mac tranquila (carga de 8 a 3) y de a una prueba. Los de antes, con carga de 50 a 125, se
  descartaron. Son una corrida de 6 s por caso (4 s en los menús): una diferencia de menos de 1 ms puede ser ruido.
- "Juego" = CPU del hilo del juego por cuadro. "Placa" = CPU del proceso de Chrome que le habla a la placa, no el tiempo de la GPU.
- `tools/fuga.js` y `tools/perf.js` andan, pero no atienden el canal `pantalla-escala`; en `perf.js` el arranque dio 31 s, contra
  0,8 s con el `main.js` real y la Mac tranquila.

## Lista ordenada

| # | Qué | Costo medido | Causa | Arreglo propuesto | Riesgo visual |
|---|---|---|---|---|---|
| 1 | **Fuga al cambiar de avión** | Huella del juego: 1,0 GB en el menú → 3,7 GB tras 10 aviones. Sin las copias: 1,1 GB | `render/cuadro.js residente`: copia fija de cada hoja gigante (hasta 94 MB cada una) que no se libera. Entró el 21/12 con el arreglo del tirón de RASANTE | Al cambiar de avión, cerrar las copias que no usan el avión actual, los relevos ni la escuadrilla. Las del avión en vuelo quedan | Ninguno en la imagen; hay que cuidar que no vuelva el tirón al prender RASANTE |
| 2 | **ESTADÍSTICAS y CAMPAÑA lentas** | ESTADÍSTICAS 24 fps y 14 ms de placa; CAMPAÑA 87 fps; los otros menús, 120 | `ctx.js tinta`: el título va letra por letra con mezcla `multiply` y sombra, en cada cuadro. Sin `multiply`, ESTADÍSTICAS pasó de ~33 a ~70 fps (con la Mac cargada) | Hornear el título sobre la hoja una sola vez | Bajo: comparar capturas |
| 3 | **Cabina vieja al arrancar** | Lienzo de 79 MB más ~0,2 a 0,5 s de CPU | `legacy/momentum_render.js` carga y lee `cockpitv3` siempre; según el comentario de `render/pulso.js` ya no la pide ninguna misión | Cargarla recién si se usa | Ninguno |
| 4 | **Lista que crece sin tope** | ~2200 entradas por vuelta en el tutorial, ~550 en LAS ISLAS | `screens.js vozZ` suma en cada cuadro con diálogo y solo se vacía en `cajasVoz()` | Sacar las viejas al sumar | Ninguno |
| 5 | **La pausa** | 4,4 ms de juego + 6,0 de placa: lo mismo que volar | Redibuja el mundo quieto en cada cuadro | Guardar el cuadro quieto y dibujar encima solo el menú | Bajo: ver qué sigue animado en la pausa |
| 6 | **La pista en CICLO** | 5,7 + 10,9 ms, el momento más caro para la placa | La formación y sus hojas de cerca (31 % del cuadro) y el pasto de la base (14 %). Con UPGRADE, la luz de los soldados (`ilumina`, 27 %) | Guardar hechas las piezas que no cambian | Bajo |
| 7 | **Mar de siempre** | 47 % del cuadro de vuelo; ~14 000 rectángulos por cuadro en todo el dibujo | `drawSeaDots`, punto por punto | Agrupar puntos del mismo color. El buffer propio puede variar ±1 por canal | Medio: comparar píxel a píxel |
| 8 | **Radar de LAS ISLAS** | 20 a 23 % del cuadro, más 9 a 10 % de la cuenta | ~3000 tramos, cada uno con su trazo | Agrupar por color; no recalcular lo que no se movió | Bajo: las uniones |
| 9 | **Tirones sueltos** | Entrar a LAS ISLAS: 180 a 210 ms. Primer tramo de vuelo: 15 a 60 ms. RASANTE: peor cuadro 14 ms | Texturas y programas 3D la primera vez; hornear el frente de tormenta y el cielo nuevo | Prepararlos durante la carga. El cielo nuevo guarda 3 climas y rehornea los demás | Ninguno |
| 10 | **Memoria del menú** | ~2,1 GB (1,0 del juego + 1,1 a 1,2 de la placa) con 409 megapíxeles de imágenes pedidas | 288 son de 71 hojas del A-4, pedidas en el menú | Pedir cada carga del ala al elegirla. No se midió cuánto baja | Bajo: que no aparezca tarde |
| 11 | **Peso del instalador** | 698 MB de contenido | Ver abajo | Ver abajo | Ninguno en lo listado |

## Fugas: qué quedó plano

Se estabilizan desde la primera o segunda vuelta: POR LA PATRIA (12 vueltas), CICLO (8), r5 y r6 (6), LAS ISLAS (6), muerte y
relevo (6), los 8 climas (3), 18 pantallas de menú (5), pausa (6). Sin timers, listeners ni nodos de audio acumulados.

- **Cambiar de avión es la fuga que importa.** Repetir los mismos 10 no suma más; cada avión nuevo sí. Hay 27 en la lista.
- **UPGRADE:** en 8 vueltas de PATRIA los lienzos chicos siguieron subiendo (819 a 1920), pero suman 0,5 megapíxeles y sus cachés
  tienen tope (420 y 700). La memoria no creció. Falta una corrida más larga para ver el tope.

## Costo por cuadro (ms de CPU: juego + placa)

| Escena | Como viene | Con UPGRADE |
|---|---|---|
| Despejado | 4,4 + 6,0 | 2,3 + 4,2 |
| Amanecer | 4,2 + 5,0 | 2,3 + 4,1 |
| Sol | 4,2 + 5,3 | 2,2 + 3,6 |
| Nublado | 4,0 + 5,6 | 2,0 + 3,3 |
| Atardecer | 4,2 + 6,0 | 3,2 + 4,4 |
| Tormenta con lluvia | 5,0 + 6,3 | 2,6 + 4,0 |
| Noche | 4,7 + 6,2 | 3,3 + 4,6 |
| Luna | 4,3 + 5,7 | 2,8 + 4,5 |
| Libro, r5 | 6,2 + 6,6 | 4,1 + 4,7 |
| Tutorial, etapa 3 | 4,4 + 5,8 | 2,5 + 3,5 |
| LAS ISLAS | 5,0 + 4,0 | 5,0 + 4,0 |
| Poder RASANTE | 6,0 + 5,3 | 5,2 + 4,9 |
| CICLO, en la pista (clima al azar) | 5,7 + 10,9 | 5,2 + 10,4 |

- **UPGRADE es más barato que el dibujo de siempre** en los 8 climas de PATRIA. En LAS ISLAS da igual.
- En vuelo, todos los modos dieron 119 a 120 fps en esta Mac.
- **UNA SOLA IMAGEN** apagada ahorró 0,4 a 1,4 ms entre las dos columnas. **NITIDEZ BAJA**, 1,3 ms en despejado y 2,6 en r5.
- **Reposo:** el menú principal usa cerca de un núcleo entero (0,97) a 120 cuadros por segundo; la pausa, 1,3.
- **Carga:** 0,8 s hasta que la página termina de cargar, con los archivos ya en la memoria del sistema. No es un arranque en frío.

## Un interruptor general

Con estos números **no propongo ninguno todavía**: ningún efecto solo cambia muchísimo el costo, y lo más pesado se puede
abaratar sin tocar la imagen. Ya están NITIDEZ, UPGRADE y el límite de FPS.

## Peso en disco

De los 698 MB: aviones 259, música y capas ~156, efectos ~142. Candidatos a sacar **del paquete**, sin borrarlos del repo:

- `node_modules/three`, 14,5 MB: el juego usa la copia de `src/vendor`.
- Los fuentes de `src` que ya están dentro de `game.bundle.js`, hasta 10 MB.
- 12 MB de archivos repetidos idénticos: hay que apuntar los dos nombres al mismo.
- `sea_waves.mp3`, 13,7 MB, y dos fondos del fichín, 1,3 MB: no encontré quién los use. Confirmar antes.

Son unos 50 MB. Los `.wav` (71 MB) se podrían comprimir, pero eso cambia el sonido: decide el autor, escuchando.

## Lo que no se midió

- **Windows**, en nada. Tampoco pantalla completa, el sonido encendido, ni una sesión de horas.
- CONTRARRELOJ y DESTREZA en vuelo (la prueba no pasó de sus menús), ARENA y PASADA.
- El tiempo real de la GPU, y las pinturas de los aviones.

## Orden para la fase 2

1. Fugas y arranque: 1, 3 y 4. 2. Menús y pausa: 2 y 5. 3. Tirones: 9. 4. Pista, radar y mar: 6, 8 y 7. 5. Memoria del menú y peso: 10 y 11.

En cada paso, captura de antes y después, y se repite la medición.

## Fase 2, primera parte: puntos 1 a 5 (22/12, 22:30 a 23:45, sin commitear)

El autor, vía DEMO: "Sí, que arranque". La Mac estuvo cargada por horneados de otro chat: los tiempos se compararon intercalando lo
viejo y lo nuevo en la misma ventana, o corriendo los dos a la vez. Valen como comparación, no como número suelto.

| # | Qué | Antes | Después |
|---|---|---|---|
| 1 | Huella del juego tras volar 10 aviones | 3716 MB | 1140 MB |
| 1 | Copias de hojas gigantes | 720 megapíxeles, creciendo | 61 al terminar, sin acumular |
| 1 | RASANTE al volver a un avión ya soltado, CPU ÷4: peor cuadro (vuelto a medir el 23/12) | 224 ms | 196 ms |
| 2 | ESTADÍSTICAS (Mac cargada) | 6 fps, 147 ms de placa por cuadro | 48 fps, 21 ms |
| 2 | CAMPAÑA (Mac cargada) | 23 fps | 53 fps |
| 2 | RANKING (Mac cargada) | 25 fps | 48 fps |
| 3 | Carga de la página | 2,1 a 2,3 s | 1,0 a 1,1 s |
| 4 | Lista de voces tras 2 tutoriales | unas 4500 entradas | 12 |
| 5 | Pausa en PATRIA, juego + placa | 1,99 núcleos | 0,54 |
| 5 | Pausa en LAS ISLAS, juego + placa | 1,97 núcleos | 0,54 |

- **La causa del punto 2 no era solo el título:** era toda la tinta sobre papel (`ctx.js tinta`), más los puntos y las estrellas de las
  tablas. Se hornean con `multiplica` la segunda vez que se piden igual.
- **Punto 3:** la cabina la dibujan ARENA, PASADA y EL PULSO sin Exocet, los tres apartados. No se sacó: se carga al dibujarla.
- **Punto 5:** en la pausa seguían andando alarmas, radar y grano debajo del velo. Por eso el mundo se vuelve a dibujar cada 50 ms, y no
  una sola vez.
- **Imagen**, con el reloj clavado, en la vista de siempre, con UPGRADE y con NITIDEZ BAJA: pausa, 0 diferencias en 5 escenas; menús, hasta
  2 niveles de 255, y hasta 6 en menos de 400 píxeles de ESTADÍSTICAS.
- **Llaves para comparar:** `window.__sinHornear` y `window.__sinFotoPausa` vuelven al dibujo viejo.

**Corrección (23/12):** la primera medición de RASANTE de esta tabla (136 → 56 ms) no valía. La sonda `__ciclo` deja el avión en la pista
esperando gas y el poder nunca se prendía. Para volar hay que usar `__patria` y comprobar `__rsdbg().on`. La memoria de los 10 aviones
también se midió con `__ciclo`, o sea en la pista.

## Punto 12: las hojas viejas con UPGRADE prendido (23/12, hecho, sin commitear)

El autor: "Hacelo ahora". Con UPGRADE se seguían preparando las hojas gigantes viejas aunque no se dibujaran.

- `precalentar.js`: si la hoja nueva ya está, la vieja no se prepara. Si está en camino, se espera; si no llega en 8 s o el avión no la
  tiene, se prepara la vieja como siempre. Al cambiar UPGRADE se vuelve a preparar lo que haga falta.
- `aviones_nuevos.js`: `hojaNueva` pone las del avión que se vuela al frente de la fila y evita que se suelten; `cajaNueva` da el
  contorno de una pose.
- `hud.js`: los carteles esquivan al avión midiendo su contorno, y para eso abrían la hoja vieja justo al prenderse el poder. Sin
  prepararla antes, eso era un tirón de 474 ms (1562 con CPU ÷4). En las hojas grandes ahora sale de la nueva: hasta 1,8 % de diferencia
  en la hoja 3 y 0,6 % en la 9 y la 10. En las chicas la diferencia llegaba al 20 %, así que siguen como antes.

Volando en PATRIA con el Skyhawk, con el poder prendido, las dos versiones a la vez:

| Qué | Antes | Después |
|---|---|---|
| Copias de hojas viejas | 143 a 197 MB | 0 |
| Huella del juego | 1609 a 1814 MB | 1072 a 1275 MB |
| Huella de la placa | 982 a 1039 MB | 747 a 799 MB |
| Peor cuadro del poder | 43 y 124 ms | 66 y 109 ms |
| Peor cuadro del poder, CPU ÷4 | 158 ms | 156 ms |
| Huella tras 7 cambios de avión | 1309 MB | 999 MB |

En una cuarta corrida (CPU ÷4) la hoja nueva no llegó a tiempo y se usó la vieja: 184 y 197 ms de peor cuadro, sin ahorro de copias.

## Puntos 6 a 11, con UPGRADE prendido (23/12, 03:50 a 04:25, sin commitear)

Medido sobre `8a1907e9` en la M4 Pro, a 1920 de ancho, con otro chat renderizando video parte del tiempo. Los tiempos se intercalaron viejo y nuevo.

| # | Qué | Antes | Después |
|---|---|---|---|
| 6 | Corte del agua en la pista de CICLO (`siluetaAgua`) | 0,92 ms por cuadro | 0,02 |
| 6 | Lo mismo, volando bajo con olas | 0,55 a 0,68 ms | 0,08 a 0,11 |
| 8 | Cuadro entero en LAS ISLAS, CPU del juego | 4,43 y 4,63 ms | 3,28 y 3,32 |
| 9 | Peor cuadro al entrar a LAS ISLAS | 223 a 356 ms | 177 |
| 9 | Hornear un cielo al cambiar el clima (después del primero) | 11 a 19 ms | menos de 1 |

- **6.** Por fila se calcula lo más alto que puede llegar el agua; si no asoma sobre los ojos, o la columna ya tiene agua más alta, no se mide.
  Comparado número a número con la cuenta vieja en unos 2.900 cortes, a alturas de 1,2 a 14 m y con olas de 3 a 14 m: 0 diferencias.
- **7.** No se tocó: el mar viejo solo corre con UPGRADE apagado.
- **8.** El radar no mide ni dibuja lo que cae fuera del cuadro, y arma el color por número. three rehacía la posición de unas 3.300 piezas
  ocultas por cuadro: ahora solo las 530 que se ven (0 diferencias). El radar, en 24 cuadros: 389 valores distintos entre unos 50 millones, el
  peor por 3 sobre 255.
- **9.** El relieve se convierte a 16 bits en el hilo de carga (mismos bits que three) y el cielo reusa su contexto (mismos píxeles en los seis
  climas). Quedan los programas de la placa al entrar a LAS ISLAS (unos 40 ms) y la primera aparición de cada bicho (15 a 19 ms, una vez).
- **10.** Descartado: sin las hojas de carga del ala la memoria del menú no baja (907 MB con ellas, 934 a 939 sin ellas).
- **11.** Solo lista, nada sacado. Los repetidos idénticos de más de 200 KB ya son 22 MB (eran 12) por las hojas nuevas de los tres Skyhawk.
  `sea_waves.mp3` pesa 14,4 MB y sigue sin que nadie lo nombre.

**Fugas con UPGRADE prendido**, huella del juego en MB del primer al último pase: PATRIA ×7, 1208 a 969; 10 aviones ×3, 1704 a 1401; LAS ISLAS ×4,
1195 a 1193; 8 climas ×3, 1027 a 644; morir y reiniciar ×8, 1378 a 1166 en el séptimo; menús ×4, 981 a 825; tutorial ×3, 1041 a 986; libro ×3, 1208 a 1000.
Nada crece sin parar. Las copias chicas de aviones y elementos se siguen juntando hasta su tope, sin pesar.

Sin probar: Windows, sesiones largas, sonido, pantalla completa, y por separado la eyección y el reabastecimiento.

## Tercera ronda (23/12, 10:00 a 13:30; sale en la 0.32.1)

Medido sobre `1ba4495e` (0.32.0) en la misma Mac, pantalla a 120 cuadros, ventana escondida y muda. "Peor cuadro" es el trabajo del juego en ese cuadro.

| Qué | Antes | Después |
|---|---|---|
| Prender RASANTE en CICLO con Skyhawk, 6 veces | 74, 76 y 77 ms en 3; 11 a 15 en las otras | 10 a 14, y una de 22 |
| Prender RASANTE en CICLO con Dagger, 6 veces | 12 a 16 ms, y una de 25 | 9 a 15 |
| Prender RASANTE en PATRIA, 6 veces | 70, 76 y 77 ms en 3; 13 a 17 en las otras | 9 a 13 |
| Prender RASANTE en el tutorial, 6 veces | 11 a 12 ms, y una de 19 | 11 a 12 |
| Lo mismo en el tutorial, CPU ÷4 | 57, 62 y 321 ms | 39 y 42 |
| Leer la hoja de una ballena, una orca o un Sea King por primera vez | 9 a 15 ms dentro del cuadro | fuera del cuadro |
| Primer misil, y cada paso de un cambio de clima | 8 a 9 ms solo de lectura, más pintar 80 dibujos | se lee al cargar y se pinta el dibujo que se usa |
| Cuadros de más de 12 ms en 45 s de PATRIA, 2 vuelos | 4 y 3 | 1 y 1 |
| Entra el relevo | un cuadro con el avión **viejo**, 18 ms (71 con CPU ÷4), con el perfilador | con el nuevo, leído antes |

- **RASANTE.** No eran las hojas ni la placa. La función que arma la pose (`aviones_nuevos.js copia`) corría sin compilar la primera vez que veía esa
  cámara: la misma pose, 70 ms y después 1. Ahora se ejercita antes, una pose cada 40 ms: 40 con el avión elegido (la mitad sin achicar) y, ya en vuelo, ocho
  de esa cámara, primero chicas y después al tamaño real. Con el perfilador prendido aparecen además 150 ms entre cuadros: son del perfilador.
  **El primer arreglo no alcanzaba:** ejercitaba a 143 px y el poder dibuja a 283, que va por otro camino del código. Siete medidas en PATRIA no lo mostraron,
  porque el tirón aparece al azar; lo delató la sesión larga (107 a 129 ms) y se reprodujo en CICLO.
- **Hojas enormes.** `Image.decode()` no evita la decodificación al leerla en un lienzo de CPU; leer el archivo a un `ImageBitmap`, sí (13 → 1,5 ms). El
  elemento aparece uno o dos cuadros después, lejos. Mismos píxeles en las cinco hojas (0 diferencias). El bitmap se suelta a los 8 s sin uso.
- **Munición.** Misma cuenta cuadro por cuadro: 0 bytes distintos en dos climas.
- **Entrar a LAS ISLAS: no se tocó.** El cuadro de 140 a 160 ms sigue, pero cae con el cartel CARGANDO LAS ISLAS quieto en pantalla (capturado): no se ve.
- **Salpicaduras:** seis juntas, peor cuadro 11 ms, mediana de 1,5 a 2,2. **Chancha** (pedido, cita, conexión y salida): mediana 1,5, peor 9 ms; para que viniera
  se levantó su límite de velocidad en una copia de prueba. **Derribo y eyección:** 16 a 20 ms la primera vez (código sin compilar), 8 a 10 la segunda; no se tocó.
- **Recolección de memoria:** unos 3 ms por pasada. Las pausas de 26 ms que se ven perfilando son del perfilador.
- **Paquete 0.32.0 de amigos (Mac), solo leído:** carga en 0,7 s, dos vueltas de cuatro niveles sin errores, 1017 → 976 MB; tiene el tirón de 77 ms al prender
  RASANTE. Se abrió su contenido con el Electron del repo, no la aplicación misma.

**Sesión de una hora** (con el primer arreglo): 121 partidas cambiando modo, avión y clima. Del minuto 6 al 60, huella del juego 1433 → 1447 MB (máximo 1577),
placa 1319 → 1241 (máximo 1356), mediana del cuadro 2,4 → 3,0 ms (osciló entre 2,4 y 3,1). No crece sin parar. **Repetida 13 minutos con el arreglo final**, despegando a mano en
CICLO: 26 partidas, peor cuadro 21 ms, sin errores. El poder estaba prendido al final de 9 de las 26; en las otras no se comprobó.

**Con LÍMITE DE FPS en 60**, prendiendo RASANTE en CICLO, 2 veces: 162 cuadros en 2,7 s (60 por segundo), peor cuadro 13 y 14 ms, ninguno se atrasó más de 2 ms.

Sin probar: Windows y sonido.

Pruebas del árbol: 350 de unidad y 73 de regresión, sin fallos.

# Optimización general, 24/12/2026: fase 1, solo medir

Pedido del autor (24/12): optimizar el juego "en su totalidad" "y mantenerlo optimizado". En esta fase no se tocó código del juego.

## En corto

- **Hoy no es más lento que la 0.34.1**, salvo con el buque dañado cerca: ~0,7 a 1 ms más por cuadro.
- **No hay fugas** en ningún modo.
- **El quilombo de la etapa 3 se reproduce:** el trabajo por cuadro se duplica después de pegarle al buque. Ya pasaba igual en la
  0.32.1. No tiene un culpable único.
- **En la Mac del autor sobra margen:** casi todo va a 120 fps. **La causa de la baja en Windows sigue sin conocerse.**

## Cómo se midió

- Tres copias aparte: 0.32.1 (la del informe de Windows), 0.34.1, y la carpeta principal de hoy a las 12:40 (539c6b95 más lo que
  estaba sin commitear). Lo que se cambió después de esa hora no está medido.
- Mac del autor (M4 Pro), 120 Hz, lienzo de 1920×1080, ventana escondida y muda, UPGRADE prendido. De a una prueba, versiones
  intercaladas y sin otro juego abierto. Carga de la Mac: 6 a 10.
- Dos pasadas por escena a velocidad normal y **una sola** con la CPU frenada 4 veces: ahí, una diferencia de menos de un 20 %
  puede ser ruido.
- "Trabajo" = milisegundos del hilo del juego por cuadro. A 60 fps hay 16,7 ms por cuadro.
- Los costos marcados con ≈ son una cuenta: el porcentaje del perfil por la duración del cuadro.

## Lista ordenada por impacto

| # | Qué | Costo medido | Causa | Arreglo propuesto | Riesgo visual |
|---|---|---|---|---|---|
| 1 | **Tirón en la etapa 3, al salir la demostración de la bomba** | Un cuadro de 24 a 33 ms en todas las corridas; 105 a 150 ms con CPU ÷4. Igual en las tres versiones | `render/mando.js drawDemoBomba`: la primera vez que se escribe con esa letra (18,6 ms solo en `fillText`) | Escribir ese texto una vez en la carga | Ninguno |
| 2 | **Poder RASANTE** | 4,8 a 4,9 ms, contra 1,6 a 2,4 de PATRIA. Con CPU ÷4: 33 a 46 fps, el modo más pesado. Igual en 0.34.1 | El mar (≈1,4 ms), el desenfoque (≈1 ms) y el tablero (≈0,9 ms) | No repetir la cuenta de la altura del mar en el mismo punto; revisar las copias del desenfoque | Mar: ninguno si la cuenta da lo mismo. Desenfoque: a comparar |
| 3 | **Etapa 3 después del impacto** (revisado en la tercera tanda) | De 2,0 a 3,5 ms, durante unos 4 s | Muchas cosas chicas a la vez: explosión, carteles, agua, partículas. El desenfoque no es el culpable | Ninguno que se note en la Mac del autor | — |
| 4 | **Pausas del recolector de memoria** (medido mejor en la fase 2) | Chicas: hasta 1 ms. Largas: 3,5 a 9 ms, 8 o 9 por ataque | Objetos temporales que se crean en cada cuadro. Las largas: disparador sin encontrar | Reutilizar los que más crean | Ninguno |
| 5 | **Primera ola de CICLO** (corregido, ver fase 2) | Hasta 2 ms más por cuadro durante ~1 s, en vuelo | Se prepara el salpicón de la ola (`salpicon_ola.js hornea`) en vuelo | Prepararlo en el despegue | Ninguno |
| 6 | **Buque dañado cerca (nuevo)** | 3,0 a 3,3 ms, contra 2,1 a 2,3 en 0.34.1. Sin límite de cuadros: 4,4 a 4,5 ms por cuadro, contra 3,7 a 3,9 | Fuego, humo negro y balazos, dibujados pieza por pieza (`incendio.js`, `balazos`) | Guardar el humo ya teñido; menos cambios de estado | Bajo |
| 7 | **Sombreado del buque dañado** | 0,2 a 0,6 ms de placa por dibujo en esta Mac | Calcula ruido para fuegos que están lejos | Saltear los lejanos: por la fórmula da el mismo resultado. En una copia bajó de ~0,44 a ~0,35 ms de cerca | Ninguno por fórmula; falta comparar la imagen |
| 8 | **Aviso de daños al impactar** | 3,5 ms, una vez | `busca` arma su índice en el primer impacto | Armarlo en la carga | Ninguno |

## Comparación por modo

Trabajo por cuadro (p50, en ms, de las dos pasadas). Todas a 120 fps.

| Escena | 0.34.1 | Hoy |
|---|---|---|
| PATRIA, 8 climas | 1,6 a 2,6 | 1,6 a 2,8 |
| CICLO en la pista | 2,8 a 3,0 | 2,8 a 3,1 |
| LAS ISLAS | 2,8 a 3,1 | 3,0 |
| VIENTOS (PAZ) en vuelo, una pasada | 2,6 | 2,7 |
| CONTRARRELOJ en vuelo, una pasada | 2,6 | 3,8 (con CPU ÷4: 12,7 y 11,7, así que lo tomo como ruido) |
| Libro, r5 | 2,7 a 3,4 | 2,0 a 2,5 |
| Tutorial 1 / 2 / 3 / 4, volando | 1,5–1,8 / 2,1–2,4 / 2,2–2,4 / 2,9–3,4 | 1,5–1,7 / 2,1–2,3 / 2,3 / 3,0–3,2 |
| Pausa | 0,1 a 0,2 | 0,1 a 0,2 |
| Fin de la partida | 1,1 | 1,0 a 1,4 |
| Menús (8 pantallas) | 1,2 a 1,8 | 1,1 a 1,5 |

El ataque de la etapa 3, trabajo p50 / p95 en ms:

| | 0.32.1 | 0.34.1 | Hoy |
|---|---|---|---|
| Normal, dos pasadas | 2,5 / 4,3 y 2,6 / 4,6 | 2,4 / 4,6 y 2,5 / 4,4 | 2,8 / 4,4 y 2,5 / 4,6 |
| CPU ÷4, una pasada | 11,5 / 19,7 | 13,6 / 23,7 | 14,9 / 25,8 |

Con la CPU frenada hay una tendencia a subir de versión en versión, pero es una sola pasada: hay que repetirla antes de darla por cierta.

## Memoria, carga y fugas

- Once grupos (PATRIA, CICLO, libro, tutorial, LAS ISLAS, arcade, muerte, RASANTE, pausa, menús y climas), cinco pasadas cada uno, en las
  dos versiones: imágenes, objetos de la placa, audio y timers quedan estables. La memoria usada sube de 1 a 3 MB por las copias
  chicas de dibujos ya hechos.
- El proceso del juego ocupa de 0,4 a 1,1 GB según el modo, parejo entre versiones. El más alto es el de la muerte repetida.
- Arranque de la página: 718 a 736 ms en 0.34.1 y 744 a 750 hoy. Armar CICLO: 19 a 20 ms, y 31 a 34 hoy.

## Lo nuevo, por separado

- **Sin costo apreciable:** tiros (al agua y contra la roca), globos, chapa de fallas, diálogo al empezar la etapa 4 y pantalla de mejoras
  (con las cartas y las letras nuevas).
- **Corredor entre paredes:** 2,8 a 3,6 ms, contra 1,6 a 2,0 a mar abierto. Igual en 0.34.1.
- **Marineros:** entran en la fila 6. En el perfil no aparecen como un gasto propio del hilo del juego.

## Lo que no se midió

- **Los puentes:** en ninguna captura llegó a aparecer uno.
- **La eyección a pedido:** las teclas de la prueba no la dispararon.
- **Las ráfagas de viento, las fallas en vuelo** (solo su aviso) y la charla por radio en pleno combate de la etapa 4.
- **Los sonidos de las bombas:** todo corrió mudo.
- **Windows.** Nada de esto dice cuánto tarda allá la placa, ni la primera compilación de sus programas.

## Sospechas, sin confirmar

- **El desenfoque de velocidad en una placa floja.** Pega la pantalla completa unas 15 veces por cuadro, y se prende con más de 80 % de
  potencia, no solo en el turbo. En esta Mac, prenderlo o apagarlo cambia ~0,2 ms, dentro del ruido.
- **La primera compilación en Windows** de los programas del buque y de la gente.

## Qué hace falta de Windows

1. Abrir la 0.34.1 o una más nueva y jugar la etapa 3 del tutorial entera, incluido el ataque al buque.
2. Seguir al menos 20 segundos más antes de cerrar: el archivo se escribe cada 20.
3. Mandar `rendimiento.txt`, que está en la carpeta de datos del juego (probablemente `%APPDATA%\RASANTE`; no lo verifiqué en Windows).

Desde la 0.33 ese archivo separa cada etapa del tutorial y anota los 20 peores tirones con el momento y lo que pasó antes.

## Recomendación

**Primero, los arreglos que no cambian un píxel:** 1, 5 y 8, que son tres preparaciones que pasan a la carga. Después 4 y 3, que atacan
el quilombo, y recién entonces 2, 6 y 7. Uno por vez, con medición antes y después y comparación de capturas.

**Para mantenerlo optimizado:** un comando nuevo (`npm run rendimiento`) con seis escenas fijas: PATRIA, RASANTE, ataque de la etapa 3, buque
dañado, LAS ISLAS y CICLO.

- Dice qué empeoró, cuánto y en qué función. (Hecho: ver el final.)
- Para tolerar una Mac cargada, corre la versión de referencia y la de hoy intercaladas y compara entre ellas. Si hay otro juego abierto, espera.
- Se corre antes de cada versión y cuando un chat termina algo pesado. Nunca al commitear.

## Fase 2, primera tanda (24/12, e1c0f68d)

Los tres arreglos que pasan trabajo a la carga: filas 1, 5 y 8. Se midió la carpeta de las 14:30 contra esa misma carpeta sin estos cambios.

| # | Qué se hizo | Antes | Después |
|---|---|---|---|
| 1 | La lámina de la bomba se dibuja una vez, invisible, al armar la etapa (`mando.js calientaDemoBomba`) | Un cuadro de 25 a 26 ms, en 3 de 3 pasadas; 120 a 122 con CPU ÷4, en 2 de 2 | No aparece en ninguna |
| 8 | El índice de los avisos se arma con la corrida (`aviso.js preparaAvisos`) | Cuadro del impacto: 9,6 a 10,2 ms | 8,0 a 8,2 ms en las dos pasadas limpias. Con CPU ÷4 no se distingue del ruido |
| 5 | El salpicón se prepara en la pista (`salpicon_ola.js preparaSalpicon`) | Segundo 3 de vuelo: 5,4 y 3,6 ms, con picos de 9 | 2,9 a 3,6 ms, con picos de 5 a 8. En la pista suma entre 0 y 0,6 ms |

- **Corrección de la fase 1:** los "4 a 8,5 ms al llegar al mar" de CICLO eran en buena parte de la prueba, que cambiaba el cielo a mano al
  despegar. Jugado tal cual son de 3,3 a 5,6 ms el primer segundo. El arreglo 5 gana menos de lo que había anunciado, y no sirve en los
  modos que empiezan en el aire.
- **Lo que sigue ahí:** un cuadro suelto de 19 a 22 ms al pasar del despegue al vuelo, igual antes y después. Causa sin buscar.
- **Imagen:** las seis láminas del salpicón tienen la misma huella de píxeles (en tormenta), y la lámina de la bomba se ve igual en las capturas.
- **Pruebas:** unit, regresión (107 de 107), sintaxis y los dos lint, en verde. No se corrió el gate completo (`npm run check`).

## Fase 2, segunda tanda: la memoria (24/12, e1c0f68d)

Ataque de la etapa 3. Tres arreglos, medidos contra la misma carpeta sin ellos:

| Dónde | Qué pasaba | Qué se hizo |
|---|---|---|
| `core/blanco.js simular` | La cuenta que predice si la bomba pega se repite decenas de veces por cuadro. El motor de Electron 43 guardaba un número por paso: ~900 KB por cuadro | El piso del buque se lee una vez y el choque se resuelve al salir del bucle. Hacen falta las dos cosas |
| `render/hud.js drawADI` | El horizonte recalculaba en cada cuadro distancias que no cambian: ~93 KB por cuadro | Se calculan una vez |
| `render/marco.js drawMarco` | El velo de los costados creaba 512 degradados por cuadro | Uno por color, guardado, que se estira con la transformación |

| | Antes | Después |
|---|---|---|
| Memoria creada por cuadro, acercándose (sin contar los degradados) | 1407 KB | 359 KB |
| Lo mismo, tras el impacto | 900 KB | 728 KB |
| Pausas chicas, sumadas en 13 s | 66 a 86 ms | 42 a 44 ms |
| Pausas largas en 13 s | 8 o 9 | 8: **sin cambio** |
| Trabajo por cuadro (p50) | 2,4 a 2,5 ms | 2,1 ms |
| Trabajo por cuadro con CPU ÷4 (p50), tres pasadas | 11,2 a 11,9 ms | 9,9 a 10,4 ms |
| Cuadros en 13 s con CPU ÷4 | 795 a 832 | 863 a 899 |

- **Las pausas largas siguen.** En esta Mac caen entre cuadro y cuadro. Con la CPU frenada caen adentro: 4 o 5 por ataque, de 11 a 19 ms (una
  sola vez, 34). No las disparan los degradados, el dibujo de lienzos, la lectura de píxeles ni el buque: se anuló cada uno por separado y
  no bajaron.
- **En CICLO** el ataque quedó igual (3,4 y 3,3 ms, una pasada).
- **Misma cuenta:** la predicción de la bomba da igual en 180.000 casos al azar, buques y estructuras. El horizonte dibuja los mismos rectángulos en
  6.000 posiciones.
- **El velo no es idéntico bit a bit:** en 60 cuadros de prueba cambia hasta el 0,2 % de los canales, por 1 nivel de 255 (2 en unos pocos puntos).
- **Queda sin tocar:** las partículas (~100 KB por cuadro tras el impacto). Nacen con 64 formas distintas en ocho archivos.
- **Pruebas:** unit (381), regresión y logros, sintaxis y los dos lint, en verde. No se corrió `npm run check` completo ni Windows.

## Fase 2, tercera tanda: después del impacto (24/12, sin cambios en el juego)

Se buscó qué suma los ~1,6 ms por cuadro que aparecen al pegarle al buque. **No se tocó código: nada de lo probado gana algo que se pueda medir.**

- **Corrección sobre el desenfoque.** El perfil le carga 0,42 ms, pero medido solo cuesta 0,02 ms de hilo y 0,5 a 0,7 de placa. El resto es el
  cuadro entero, que el motor termina de dibujar cuando se copia la pantalla. Lo mismo vale para el foco sobre los relojes. El ≈1 ms que la
  fila 2 le atribuye en RASANTE tiene el mismo problema.
- **Dos variantes del desenfoque, probadas aparte y descartadas:** saltear el centro que después se borra (imagen idéntica, sin ganancia clara) y hacerlo
  en una sola pasada en la placa (difiere hasta 3 niveles de 255; en esta Mac gana en turbo y pierde en RASANTE). Con la placa simulada por
  software, la segunda baja de 72–75 a 42–44 ms: puede servir si Windows muestra que el problema es la placa.
- **La explosión:** 0,36 ms. Ahorrarle el guardado y la vuelta de estado en cada bola espejada no se distinguió del ruido (cinco pares de pasadas).
- **Los seis arreglos de e1c0f68d no aceleran este tramo.** Intercalado con CPU ÷4, tres pares: 14 a 20 ms antes y 14 a 19 después. Lo que sí se
  confirma es el tirón de 94 a 100 ms de la lámina, que ya no está.
- **La carga de la Mac mueve estos números más que cualquier arreglo que queda:** la misma versión dio de 7,5 a 9,8 ms según el momento.

## `npm run rendimiento` (24/12)

Compara la carpeta de hoy con la última versión con tag, en seis escenas, con ventanas escondidas y mudas. Tarda unos 8 minutos con la Mac libre;
si algo da distinto, lo confirma con cuatro rondas más. `tools/rendimiento.js` (las copias, la espera y la cuenta) y `tools/rendimiento_escenas.js`.

- **Las dos versiones vuelan lo mismo:** el juego recibe un reloj de cuadros contados y el mismo azar. Con el reloj real, PATRIA mostraba otra cosa en
  cada pasada y la memoria iba de 186 a 389 KB sin tocar nada.
- **No acusa de más:** la v0.35.0 contra sí misma, tres rondas, no dio ningún «peor» en las seis escenas (`--mismo`).
- **Encuentra lo que empeora:** con el dibujo del buque 0,6 ms más lento en una copia, acusó solo al buque (2,1 → 2,9 ms), dejó PATRIA en «igual» y
  nombró `drawBuqueNuevo` (`--freno`).
- **No molesta:** si alguien abre el juego o graba un video, corta la pasada en el acto y espera un minuto de calma.
- **Lo que no ve:** Windows, lo que tarda la placa y las cargas. Un cambio menor a 0,3 ms o al 15 % del cuadro típico lo da por igual.

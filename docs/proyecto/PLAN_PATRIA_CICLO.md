# PLAN — POR LA PATRIA y CICLO DE MUERTE (3/12/2026)

Del feedback del autor, jugando POR LA PATRIA arriba de todo:
- "la forma de aparecer enemigos no tiene una estructura esquivable o destructible… la distribución es imposible, y NO SE ENTIENDE qué te mata"
- "los buques chicos son horribles porque en tamaños no tienen nada que ver a los buques reales; pongamos muchos menos y otras cosas, o quizá POR LA PATRIA debería tener más parte de tierra"
- "ciclo de muerte: más de agua, barco, agua"
- "buques reales bombardeables que molesten y que obvio no haga falta matarlos; reutilicemos las partes destruibles para ganar puntos y explotar partes del buque"
- "en ciclo de muerte, que no haya necesidad de clavar la bomba: si la clavamos más puntos; si esquivamos va bien; si lanzamos y no pega pero pasa cerca, va bien (menos puntos); si destruimos algo con metralleta más puntos; lo mayor es pegarle con la bomba, lo cual es difícil"

Ya hecho (3/12, sin commitear): helicópteros con 2 de vida (antes 4); Sea Dart del radar con tope de 6 a la vez y 0,8 s encendiéndose antes de salir (`RADAR_DART`).

---

## 1. Cómo está hoy (verificado en el código)

**Lo común a los dos** (`data/modos_sueltos.js`, `systems/spawn.js`)
- El mapa se arma en tramos de 1,4 a 3,2 km: mar 5 · costa 2 · tierra 2 · isla 1 (`modos_sueltos.js:96-103`).
- **Sobre tierra no nace nada.** Con geografía activa, solo se siembra donde hay mar (`spawn.js:76` y `:314`). Barcazas, carpas, antiaéreas, edificios, radares y soldados están escritos pero no salen nunca en estos modos. La tierra es solo relieve para esquivar.
- **En el mar sale todo suelto y al azar, de a uno por carril** (`spawn.js:482-488`): fragata chica 28 %, aves 14 %, globo 12 %, helicóptero 13 %, caza 11 %, bidón o globo el resto. Las olas, aparte, según el clima.
- **La fragata chica** (`mast`) mide 6,5 m de alto (`SHIP_H`), no tiene vida (las balas no la rompen) y chocarla mata.
- La presión sube con los km (rampa continua). Las "oleadas" cada 5 km solo cambian el cartel.

**POR LA PATRIA**: no tiene objetivo ni buque grande. Se vuela hasta que se acaba la escuadrilla.

**CICLO DE MUERTE**: un buque real al azar cada 3-4 km, con su climax (la suelta de la bomba).
- **Errar ya no castiga** (28/11): se pasa al blanco siguiente sin perder avión, pero sin los puntos ni la carta (`game.js:8559`).
- **Las partes destruibles del buque ya existen** (`data/sistemas_buque.js`): Sea Cat, director, Sea Wolf, radares 909/910, Sea Dart, cañón 4.5", 20 mm y 40 mm. Cada una va de VIVO a DAÑADO a FUERA, con puntos en cada paso; se rompen con el cañón (hasta 600 m) y con la bomba.
- **Puntos de hoy:**

  | Acción | Puntos |
  |---|---|
  | Hundir el buque con la bomba | 3000 |
  | Pegarle sin hundirlo | 600 |
  | Bomba que cae cerca o pasada | **0** |
  | Misil esquivado | 75 |
  | Romper una parte | Según la parte: por ejemplo Sea Cat 60 + 160, 4.5" 80 + 160 |

---

## 2. Propuesta

### POR LA PATRIA — oleadas con forma, menos fragatas, tierra con cosas
1. **Formaciones en vez de sueltos.** Cada tanto sale un GRUPO armado, por ejemplo:
   - una fila de helicópteros con un hueco;
   - dos cazas en tijera;
   - una pared de globos con uno de nafta;
   - una bandada que cruza.

   Cada formación tiene una salida (por dónde esquivarla) y un blanco que vale romper. Entre grupos queda aire. Lo suelto que queda baja mucho.
2. **Aviso de lo que viene.** Cada grupo se ve llegar de lejos con su firma: humo, luces, sombra sobre el agua. Así el jugador lee la formación antes de tenerla encima.
3. **Fragatas chicas: muchas menos**, por ejemplo del 28 % al 5 %, o fuera del todo.
4. **La tierra se puebla.** Encender en los tramos de tierra y costa lo que ya existe: antiaéreas, camiones, radares, carpas, barcazas en la orilla. Hoy está apagado por la decisión del 29/9 ("por ahora unidades no pongamos nada").
5. **Qué te mató.** En la pantalla de relevo, el nombre y el dibujo de lo que te bajó, por ejemplo "TE BAJÓ: SEA DART · VENÍA DE ARRIBA A LA IZQUIERDA". Hoy está la causa (`death_*`), pero no se ve claro.

### CICLO DE MUERTE — agua, barco, agua; el buque se ataca, no hace falta hundirlo
1. **El recorrido** pasa a ser tramo de agua, buque, tramo de agua, buque, y así siempre. Menos tierra entre buques, o nada.
2. **El buque molesta y no hace falta matarlo.** Te tira (Sea Cat, Sea Dart, cañones) y se puede atravesar. Hundirlo es el premio mayor, no la condición para seguir. Lo de seguir ya está: errar pasa al siguiente.
3. **Puntos por cómo lo pasaste**, de mayor a menor:

   | Acción | Hoy | Propuesta |
   |---|---|---|
   | Bomba que pega y lo hunde | 3000 | 3000 (lo más alto, lo difícil) |
   | Bomba que pega y no hunde | 600 | 600 |
   | Partes rotas con la metralleta | Ya suman | Suman, y además se ven explotar en el buque |
   | Bomba que pasa cerca (a menos de X m) | 0 | **Nuevo, por ejemplo 250** |
   | Pasar el buque esquivando todo | Solo misiles esquivados | **Nuevo, por ejemplo 300** |

4. **Explotar partes se ve**: humo, fuego y el pedazo que salta en el buque mismo, no solo los puntos.

---

## 3. Preguntas antes de arrancar
1. POR LA PATRIA: ¿más tierra con cosas (punto 4), o mar con formaciones (punto 1), o las dos?
2. ¿Las fragatas chicas se van del todo o quedan pocas?
3. CICLO: ¿cuántos metros cuenta como "pasó cerca"? ¿Y los puntos de cerca y de esquivar, te sirven 250 y 300?
4. ¿Por cuál modo empiezo?

Orden sugerido: CICLO primero, porque casi todo ya existe y es sumar puntos y efectos. Después POR LA PATRIA, que es el cambio grande (formaciones).

---

## 4. CICLO — hecho (3/12, sin commitear)
- **Bomba cerca: +250** (`BL.PTS_CERCA`), una por buque y solo si no le pegaste: corta a menos de `CERCA_Z` (30 u, ~35 m) antes del casco, larga a menos de `CERCA_Y` (12 u, ~14 m) por encima de los palos, o la que pegó sin armarse. Medido en Electron: corta a 12 u → +250.
- **Pasada limpia: +300** (`BL.PTS_PASADA`): pasar el buque sin chocarlo y sin perder un avión desde que asomó. También cuenta no soltar (el "momento perdido"). Medido.
- **Recorrido agua–buque–agua** (`MAPA.suelosCiclo`): entre buques solo mar (con acantilados y niebla). La tierra queda para el despegue del primero. Medido: 5 de 5 sorteos todo mar.
- **Partes que revientan se ven**: bola de fuego, tres secundarias y pedazos que saltan al quedar FUERA; chispas al quedar DAÑADA (`revientaPieza` en systems/blanco.js).
- **Super Etendard con la carta EXOCET** (el autor, 3/12): cada blanco trae su zona azul (30 %–85 % del tramo); con el radar prendido se tira el dado de búsqueda de siempre y al final de la zona queda ubicado solo. Ubicado, la tecla lanza el Exocet al toque (sin el Pulso), guiado al casco y sin chocar nada en el camino (`directo`). Pega con las reglas de la bomba (espoleta incluida) y cobra igual: 3000 hundido, 600 averiado. Medido: ubicado al 36–40 %, impacto a ~2,4 km en ~3,5 s.
  - El CICLO con Exocet antes iba al PULSO en el buque (decisión del 21/10); ahora es la suelta con búsqueda.
  - Sin la carta, el Super Etendard del CICLO sigue llevando bomba (`cargaSuelta`).
- Arreglo de paso: la bomba o el Exocet que pega y no detona (o detona tarde) frenaba la cámara aunque el buque estuviera a 2 km. Ahora espera a `LENTO_EXO`, como el que estalla. Afecta también a EL SHEFFIELD.
- Sondas nuevas: `__ciclo(avion)`, `__cartaExo()`, `__radarYa()`, `__bomba()`, `__pts()`, `__geoCiclo(enc)`.

## 5. POR LA PATRIA — hecho (3/12, sin commitear)
Con `cfg.siembraSuelta` (lo prende `aplicarPresion` en los dos modos sueltos), en `systems/spawn.js`:
- **Fragata chica: del 28 % al 5 %** del sorteo de mar (`SUELTOS.FRAGATA`).
- **Formaciones: el 30 % del sorteo de mar sale como grupo** (`SUELTOS.FORMA`, `formacion()`), quietos para que la forma se lea, y después `SUELTOS.PAUSA` turnos vacíos (el aire entre grupos):
  - fila: 5 helicópteros a lo ancho con un hueco;
  - tijera: 2 cazas cruzados a dos alturas;
  - pared: globos a lo ancho con un hueco;
  - escalera: 4 helicópteros en diagonal, cada uno más alto.
- **La tierra se puebla** (`siembraTierra()`): sobre tramos de tierra y costa nacen antiaéreas, camiones antiaéreos, radares, depósitos, carpas, edificios y torres, apoyados donde hay suelo, más aire y alguna formación. Las islas siguen sin siembra.
- **Qué te bajó**: fuera de la campaña, mientras cae el avión, una línea chica con la causa (`sq_teBajo`, render/squad.js). La dirección de donde vino no está.
- Medido en Electron (70-90 s, inmortal a 22 m): aparecen las cuatro formaciones y las unidades de tierra, y la fragata chica casi no sale.

**Rendimiento (encontrado al medir esto, no venía de lo nuevo):**
- **La causa grande**: la OLA GIGANTE leía el canvas del juego con `getImageData` cada cuadro (`aguaAlPie`, render/world.js). El navegador pasa ese canvas a dibujo por CPU y no vuelve: tormenta con gigante caía a 5-14 fps y quedaba así. Ahora se lee una copia chica cada 6 cuadros: 83-121 fps en la misma prueba.
- Manchones del pasto: un degradado y un save por mancha → plantilla por color (`manchaSprite`).
- Hoja HD del avión: se recorta el cuadro una vez (`render/cuadro.js`) en vez de dibujar desde hojas de 8400 px.
- Borde de luz: una ronda de lienzos en vez de uno compartido, y sin `willReadFrequently`.

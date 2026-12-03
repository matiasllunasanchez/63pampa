# Mejoras desde la 0.10.1 (para revisar) — 3/12/2026

Todo sale del diff contra `061d9323` (la 0.10.1). Donde dice **medido**, lo probé en Electron en la Mac. El resto está en el código, pero no lo jugué.

---

## 1. CICLO DE MUERTE
- **Recorrido agua–buque–agua** (`MAPA.suelosCiclo`): entre buques solo hay mar. La tierra queda para el despegue. **Medido**: 5 de 5 sorteos fueron todo mar.
- **No hace falta clavar la bomba.** Hay dos premios nuevos:
  - **Bomba cerca: +250** (¡CERCA!). Uno por buque, y solo si no le pegaste. **Medido**: +250 con una bomba corta a 12 u.
  - **Pasada limpia: +300** (¡PASASTE!). Se cobra si pasás el buque sin chocarlo y sin perder un avión. No soltar también cuenta. **Medido**.
- **Las partes del buque revientan a la vista.**
  - Al quedar FUERA: bola de fuego, explosiones secundarias y pedazos.
  - Al quedar DAÑADA: chispas.
- **Super Étendard con la carta EXOCET.**
  - Cada buque trae su zona de radar, del 30 % al 85 % del tramo.
  - Una vez ubicado el buque, la tecla lanza el Exocet al toque. Va derecho al casco, no choca nada en el camino y cobra como la bomba (3000 si hunde, 600 si avería).
  - **Medido**: ubicado al 36–40 % del tramo, pega a ~2,4 km en ~3,5 s.
  - Sin la carta, el Super Étendard sigue con bomba.
- **Arreglo de paso**: la bomba o el Exocet que pegaba sin detonar frenaba la cámara aunque el buque estuviera a 2 km. También afectaba a EL SHEFFIELD.

## 2. POR LA PATRIA
- **Fragata chica**: baja del 28 % al 5 % del sorteo de mar.
- **Formaciones**: el 30 % del mar sale como grupo, con aire entre un grupo y el siguiente:
  - fila de 5 helicópteros con un hueco;
  - tijera de 2 cazas;
  - pared de globos con un hueco;
  - escalera de 4 helicópteros.
- **La tierra se puebla** con antiaéreas, camiones, radares, depósitos, carpas, edificios y torres. Las islas siguen sin unidades.
- **Qué te bajó**: mientras cae el avión, una línea chica dice la causa. La dirección de donde vino **no** está.
- **Medido** (70–90 s volando): salen las cuatro formaciones y las unidades de tierra, y la fragata chica casi no aparece.
- Rige para los dos modos sueltos (PATRIA y CICLO):
  - Sea Dart del radar: como mucho 6 en el aire a la vez. Cada uno se queda 0,8 s encendiéndose antes de salir, para que se vea de dónde viene.
  - Helicópteros: 2 de vida (antes 4).
- En la FULL, en CICLO y PATRIA solo se eligen el A-4B, el A-4Q y el Super Étendard. Los demás aviones se ven con candado.

## 3. Rendimiento
- **La causa grande**: la OLA GIGANTE leía el canvas del juego cada cuadro, y eso pasaba el dibujo a CPU para siempre.
  - **Medido**: tormenta con gigante iba a 5–14 fps; ahora va a 83–121 fps.
  - **No verificado**: que esto sea el "1 fps de golpe" que viste. Tampoco lo probé en Windows.
- Manchones del pasto, hoja HD del avión y borde de luz: dibujo más barato. Sobre tierra, **medido**: de 21 a 121 fps.
- **Electron ya no frena la ventana** cuando cree que está tapada o en segundo plano. Era el caso de Windows con pantalla completa, overlay de Steam o dos monitores. **Sin verificar** en Windows.
- `tools/fuga.js`: entra y sale de partidas varias veces y anota la memoria vuelta a vuelta.
  - Libera las trincheras y banderas de las islas al salir.

## 4. Tutorial y feedback de Mario (2/12)
- **El toque del rasante tiene botón propio**: R1/RB en el mando, 5 en el teclado. Antes era SUBIR.
  - La demo del rasante muestra el botón real.
  - Mantener SUBIR sigue siendo la salida.
- **Acierto y error se ven sobre la barra**, no en la pantalla:
  - acierto: la zona azul parpadea, salen chispas y la aguja se pone amarilla;
  - error: la barra tiembla, salen partículas negras y la aguja se pone roja.
- **Cuándo soltar la bomba**: la línea tiene tres estados del mismo ámbar que la mira del buque: PREPARATE (quieto, tenue), SOLTÁ (titila) y gris.
- **Nombre de la pirueta** al terminarla. Si en el medio esquivaste algo, agrega "¡ESQUIVADO!" en verde.
- Etapas del tutorial:
  - las terminadas, con tilde y nombre en verde;
  - la etapa queda HECHA al terminarla, no al salir de los resultados (le pasó a tu amigo);
  - "PARA LO QUE SIGUE" va aparte, debajo de los consejos;
  - al salir de una etapa, el menú queda sobre la que volaste.
- Globos (etapa 1): salen recién yendo bajo. Si subís de más, vuelve a pedir bajar.
- Etapa 4: la marca del objetivo aparece recién cuando el tutorial manda a buscar con la brújula, y estando cerca.
- Pausa (etapa 1): ya no la abre sola.
- El zoom del tutorial junta en una sola caja las zonas que se pisan, como la nafta y la Chancha.
- **Botones según el mando**:
  - el botón de continuar es ✕/A con el mando y ENTER con el teclado;
  - volver y avanzar muestran los botones del mando.
- Textos de radio del Turco y del Pichón reescritos: olas, pausa, piruetas, botón del rasante y concentración.
- **MOMENTUM pasa a llamarse CONCENTRACIÓN.**
  - La segunda carga ya no baja a lo lento: se suma en el mismo nivel y dura el doble.
  - Con las dos cargas vuelven la sepia y el rótulo CONCENTRACIÓN MÁXIMA.

## 5. Vuelo y control
- **Stick izquierdo al fondo** (solo mando): hasta la mitad del recorrido todo igual. Al fondo, un poco más de velocidad hacia ese lado y la mira se corre un poco.
- **Picada a mano**: un 30 % más rápida.
- **Gas al 100 % durante 1 s**: el avión trepa como con ↑, para que no se juegue todo a fondo.
- **La nafta dura el doble.**
- **ISLAS**:
  - el mapa queda a escala 1/3 (solo lo horizontal);
  - al virar, el avión se corre en el cuadro y no queda clavado al medio.
- **Mando**: OPCIONES → MANDO tiene AUTOMÁTICO, TECLADO y JOYSTICK. Conectar un joystick en medio de la partida ya se detecta.
- **El mouse se esconde** a los 2 s quieto.

## 6. HUD y efectos
- **Misil de frente**:
  - ya no es el cuadrado rojo: es la ojiva con aletas, envuelta en humo y con fuego del motor;
  - de lejos es un punto redondo;
  - la palabra MISIL aparece solo en el tutorial.
- Chancha: salirse del cuadrado ya no larga partículas de daño.
- El toque del rasante ya no tiñe la pantalla de rojo o verde.

## 7. Opciones y pantalla
- **Modo de pantalla**: COMPLETA, VENTANA y SIN BORDES. Pasar a SIN BORDES o salir de él pide reiniciar.
- **Tamaño de la ventana** (solo en VENTANA). De fábrica: el tamaño del monitor.
- **Escala**: ENTERA (pixel perfecto) o LLENAR. De fábrica: LLENAR.
- **VSync**: sí o no. Se aplica al reiniciar. Sin VSync, tope de 240 fps.
- **Música en vuelo**: AL AZAR, INSTRUMENTAL o VOCAL. Elegir un tema puntual sigue en la pausa.
  - **Pendiente**: la lista de temas con voz (`CON_VOZ`) está vacía. Hasta que la pases, INSTRUMENTAL y VOCAL suenan todo.
- **Volúmenes desde la pausa**, ◄ ► de a 10 %.

## 8. Empaquetado
- Windows sale como **zip** en vez de portable (`dist:amigos` y build).
- `assets/hud` y `assets/mallas` entran al build.
- **No verificado**: no armé ni probé ningún build de Windows con esto.

---

## Lo que quedó afuera o pendiente
- Lista `CON_VOZ` de temas con voz: la tenés que pasar vos.
- "Qué te bajó" con la dirección de donde vino.
- Radar de RESCATE BELGRANO, por avión.
- Probar en Windows lo de rendimiento y la pantalla (SIN BORDES, VSync, zip).
- Sondas de prueba nuevas en `game.js` (quedan, no molestan): `__ciclo`, `__pts`, `__bomba`, `__geoCiclo`, `__radarYa`, `__cartaExo`, `__censo`, `__mundo`, `__borde`.

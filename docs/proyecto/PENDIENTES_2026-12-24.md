# Pendientes al cortar — 24/12/2026, 03:40

Matías frenó el desarrollo para seguir mañana. Los cuatro chats están frenados y todo lo de esta nota está
**sin commitear**. Lo que dice «informó» lo dijo el chat y no se verificó acá.

Comprobado a las 03:13: compilan la carpeta principal y la copia de prueba de los controles. A las 03:39 no
quedaban pruebas corriendo.

## Cómo cerró cada chat

### TECHO VISUAL — daño del buque y sonidos de las bombas
- Informó terminado: rotura del buque donde pega el golpe, regla de los agujeros, marineros en cubierta, CICLO
  DE MUERTE y el arreglo del Super Étendard que a veces chocaba solo después de pegar con el Exocet.
- Informó terminados los sonidos: arrancan con el primer cartel (¡IMPACTÓ!, ¡LE ERRASTE! o ¡NO IMPACTÓ!) y con
  el volumen medido. Nadie los escuchó en el juego. Son una prueba: se apagan todos con `TIRO_SON_ON = false`
  en `src/data/tiro_son.js`. Matías dijo que los audios son gratis.
- Informó 375 pruebas y regresión 84 de 84. La de la escolta del Exocet falló 2 veces de 3 en una tanda y
  después no volvió a fallar; no se sabe por qué. A CONTROLES también le falló una vez.
- Mañana: escuchar, ajustar volúmenes y repetir la tanda completa varias veces.

### FEEDBACK GENTE — cartel ¡LE ERRASTE!
- Informó terminado: un tercio más chico y justo debajo del avión, en el tutorial y en las misiones.
- De antes, también para probar: la guía de Pichón por radio, el motivo del error en blanco, el tiempo lento
  con la mira en verde y el arreglo de la bomba que desaparecía.
- Sin verificar: el avión muy abajo en la pantalla, la cabina a pantalla completa, joystick, inglés y FPS.

### LOGROS y ESTAMPAS — tarjeta ESCUADRILLA CON FALLAS
- Lo interrumpieron antes de informar. En el código la tarjeta ya sale a la mitad (`escala: 0.5` en
  `src/game.js`, dibujada en `src/render/hud.js`), pero no consta que se haya probado ni hay captura.
- Mañana: retomar en su chat, correr las pruebas y ver si se lee.

### CONTROLES — mando, teclado y HOTAS
- En la carpeta del juego: SOLO TECLADO, TECLADO + MOUSE y HOTAS, con sus dibujos. El joystick, como antes.
- Solo en la copia de prueba (`.claude/worktrees/controles`): el joystick nuevo.
- Informó que Matías le había dicho «Commitealo» para teclado, mouse y HOTAS, y que frenó ese commit por la
  pausa. Dejó preparados el parche y el mensaje (`controles_2026-12-24.patch` y
  `controles_2026-12-24_mensaje_commit.txt`, en su carpeta de notas).
- Sin probar con joystick, HOTAS ni mouse de verdad, ni en Windows.

## Preguntas para Matías
1. En CICLO, si chocás contra el buque, ¿el avión que sigue vuelve al mismo? Recomendado: sí.
2. ¿Los demás carteles de la bomba van con el tamaño y el lugar de ¡LE ERRASTE!? Recomendado: sí.
3. ¿AVIÓN CON FALLAS también a la mitad? Recomendado: sí.
4. ¿Qué te pareció el joystick nuevo? ¿Se deja el mouse? Recomendado: sí, SOLO TECLADO ya lo apaga.
5. Si la bomba rompe un mástil sin estallar, ¿decimos «ROMPIÓ EL MÁSTIL Y CAYÓ AL MAR»? Recomendado: sí.
6. ¿Sacaste a propósito el audio del contenedor metálico? Ya no está en la carpeta.
7. ¿El daño que hacen los marineros queda así?
8. ¿Puede CONTROLES borrar `tools/_dbg_ctl.mjs` y `tools/_dbg_ctl2.mjs` de su copia de prueba?

## Para retomar
1. Probar en el juego: sonidos de las bombas, los dos carteles achicados, el daño del buque y los controles.
2. Contestar las preguntas.
3. Commitear por tema: primero los controles, que ya tenían el OK. Varios chats tocaron los mismos archivos
   (`src/game.js`, `src/data/strings.js`, `tools/unit.js`): **no commitearlos enteros**, separar por partes.

## Aparte, de antes
- La versión 0.34.1 está armada. No consta que se haya subido a Steam. No incluye nada de lo de arriba.
- Sigue sin causa la baja de FPS en la etapa 3 del tutorial en Windows: falta su `rendimiento.txt` nuevo.

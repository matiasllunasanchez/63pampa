# Controles: análisis y propuesta

24/12/2026, sobre la versión 0.34.0 (`50ffb9fd`). La propuesta está **aplicada para probar, sin commitear**, en el worktree
`.claude/worktrees/controles` (rama `prueba/controles`). La carpeta principal no cambió.

Las líneas `input.js:N` son de `src/core/input.js` **en la 0.34.0**, antes de este cambio.
La distribución nueva vale volando con el REGULADOR, que es el modo de potencia que usa la app. Los otros modos siguen igual.

## 1. La idea en una frase

**Apuntar y apretar el gatillo suelta el arma secundaria; sin apuntar, el gatillo es el cañón.** Igual en los cuatro mandos.
Lo que se mantiene mucho va en un dedo que no vuela; lo que se toca, cerca de ese dedo.

## 2. Los problemas de la 0.34.0

De peor a menos grave. «Código» es lo que se lee en el programa; «criterio» es mi juicio.

| # | Problema | De dónde sale |
|---|---|---|
| 1 | **Mouse: mantener clic derecho y apretar el izquierdo no soltaba nada.** El navegador no avisa el segundo botón como un clic nuevo, y el juego solo escuchaba clics nuevos | Código: `input.js:782-811`. Norma: W3C, sección de botones combinados |
| 2 | **Joystick: la potencia pedía apretar R3 y empujar ese mismo stick**, el que rola, mira y hace piruetas. El freno estaba en L3, sobre el stick que vuela | Código: `input.js:1198` y `1335`. Que incomode: criterio |
| 3 | **Teclado: la potencia era SHIFT izquierdo + ↑ ↓**: dos manos para una cosa, y ↓ además es la mira. El mismo SHIFT también cuenta como toque del rasante | Código: `input.js:353`, `696`, `747` |
| 4 | **La R hacía dos cosas según el modo**: chafitas en una misión, volver a la base en Por la Patria y Ciclo. Ahí la R nunca tiraba chafitas | Código: `input.js:604` corta antes de llegar a `694` |
| 5 | **HOTAS: el mismo pulgar sostenía la mira (L3) y soltaba el arma (L1).** El Hércules no tenía botón | Código: `input.js:156`, `160`. Que sea el mismo pulgar sale de la foto y los comentarios, no del manual |
| 6 | Apuntar y soltar era distinto en cada mando (LT + □, ↓ + ENTER, derecho + izquierdo, L3 + L1) | Código y textos de `strings.js` |
| 7 | Q y E cambiaban de trabajo al mover el mouse | Código: configuración automática |
| 8 | Freno, Hércules y cambio de arma tenían atajo en el teclado numérico, que los teclados chicos no traen | Código: `input.js:713-716` |
| 9 | Con el EJE X invertido, soltar una flecha limpiaba el lado equivocado y el avión podía quedar rolando | Código: `input.js:756`. **Corregido, con prueba** |

SHIFT derecho mantenido puede despertar las teclas de accesibilidad de Windows. Lo sé de antes, **no lo busqué ni lo probé**: va en la lista de pruebas.

## 3. Qué dicen las fuentes

| Fuente | Qué aporta | Cómo se usó |
|---|---|---|
| [Xbox, guía de accesibilidad 107](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/107) | Evitar botones simultáneos, dar alternativa a mantener, poder reasignar | Menos combinaciones; la potencia también va de a toques |
| [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) | Controles simples y reasignables | Sección 6 |
| [W3C, Pointer Events](https://www.w3.org/TR/pointerevents/) | El segundo botón del mouse no llega como clic nuevo | Explica el problema 1 |
| [Ace Combat 7](https://www.magicgameworld.com/ace-combat-7-skies-unknown-xbox-one-controls/) | RT acelera, LT frena, A cañón, B misil | Es la alternativa de la sección 5 |
| [Project Wingman, teclado y mouse](https://gameplay.tips/guides/project-wingman-keyboard-and-mouse-controls.html) | Otra distribución del género | Comparación |
| [Microsoft, teclas simultáneas](https://www.microsoft.com/applied-sciences/projects/anti-ghosting-faq) | Muchos teclados pierden combinaciones de tres o más teclas | Falta probar los casos de la sección 8 |
| [T.Flight Hotas One](https://shop.thrustmaster.com/en_gb/t-flight-hotas-one.html) | 5 ejes y 14 botones | Es otro aparato que el Hotas X |

**No verificado:** el manual oficial del Hotas X (la descarga estaba bloqueada). El juego trata al Hotas One como un Hotas X; no pude confirmar que numere igual los botones.
**Criterio mío, sin fuente:** qué dedo se cansa y qué es «más cómodo». Eso lo decide probarlo.

## 4. La propuesta

### El mismo mapa en los cuatro mandos

| Acción | Teclado solo | Teclado + mouse | Joystick (Xbox / PS) | HOTAS X |
|---|---|---|---|---|
| Volar | W A S D | W A S D | stick izquierdo | stick |
| Rolar | ← → o Q E | Q E | stick derecho | girar el stick |
| **Apuntar** | mantener ↓ | mantener clic derecho | mantener LT / L2 | mantener L3 |
| **Cañón** | ESPACIO | clic izquierdo | A o RT / ✕ o R2 | gatillo |
| **Soltar el arma, apuntando** | ESPACIO | clic izquierdo | X / □ | gatillo |
| Potencia | R sube, F baja | ruedita (o R F) | cruceta ▲ ▼ | palanca |
| Poscombustión | SHIFT izquierdo | SHIFT izquierdo | LB / L1 | ○ |
| Freno | Z | Z | L3 | □ |
| Concentración | X | X | RB / R1 | R3 |
| Chafitas | C | C | B / ○ | R2 |
| Radar | G | G | Y / △ | △ |
| Acertar rasante | V | V | A / ✕ | ✕ |
| Elegir el arma | 1 2 | clic de la ruedita (o 1 2) | R3 + stick derecho (un toque, la que sigue) | L2 |
| Cambio de piloto | P | P | cruceta ► | — |
| Hércules | 3 | 3 | SELECT | SE, un toque |
| A la base | T; todos, Y | igual | cruceta ◄ | SE, mantenido |
| Eyectarse | Q + E (o ← + →) | Q + E | L1 + R1 | ○ + R3 |

**Dos configuraciones del joystick (24/12, pedido de Matías), a elegir en CONTROLES › DISPOSICIÓN y en OPCIONES.** La tabla es la CONFIGURACIÓN 1. **De fábrica viene la 2** (24/12, Matías: «La 2, la de hoy»): quien nunca eligió sigue con los botones que ya conoce. La CONFIGURACIÓN 2 es la de la 0.34.1: ✕ o L1 el cañón, R2 la poscombustión, R3 + stick la potencia, cruceta ▼ el arma, cruceta ► el Hércules. **PERSONALIZADA** la arma el jugador en su propia pantalla, sobre el mismo dibujo: elige la acción, la activa y aprieta un botón o una combinación de hasta tres. Es un borrador hasta GUARDAR; CANCELAR lo descarta y DESHACER vuelve un cambio por vez. Lo cambiado lleva un punto, lo que no se puede cambiar dice «fijo», y GUARDAR avisa una vez si quedó una acción sin botón (`src/core/mando_mio.js`). Parte de la 1. Son fijos los sticks, START (pausa) y L1 + R1 (eyección). Si el botón era de otra acción, se intercambian. Pendiente: contar en Steam cuál se usa.

### Por qué

- **Teclado.** La mano izquierda es una sola, con la derecha en las flechas o en el mouse. No se despega de W A S D: el índice llega a R F G V, el meñique a SHIFT, el pulgar al ESPACIO.
- **Mouse.** Cada dedo hace una cosa y la ruedita es la potencia.
- **Joystick** (segunda vuelta, 24/12, con Matías). Un botón, una cosa: el cañón y la bomba no comparten gatillo, porque ametrallando con R2 y levantando la mira, el toque siguiente gastaba una bomba. La contra: es el único mando donde soltar no es el mismo gatillo. En la cruceta, un toque lleva la potencia a la zona que sigue (25, 50, 75, 100) y mantenida la deja donde sueltes.
- **HOTAS.** El pulgar sostiene la mira y el índice suelta. La palanca manda la potencia, y tirar el stick hacia atrás sube siempre.

### Qué no cambia

Volar, rolar y las piruetas; las dos configuraciones del teclado; el HOTAS solo aparece si está conectado; la eyección con Q + E y L1 + R1.
**Siguen andando como respaldo:** ENTER con la mira puesta, 5 para el rasante, H para las chafitas, L1 del HOTAS para soltar, y el teclado numérico.

### Lo que cuesta

- Quien ya juega tiene que reaprender el gatillo, la poscombustión y la potencia.
- En el joystick, el pulgar deja el stick un instante para tocar la cruceta. Por eso el toque salta de zona.
- Apuntar y la poscombustión quedan en la misma mano (LT con el índice, LB con el mismo índice o el mayor).
- L1 + R1 eyecta solo si los apretás a la vez o los sostenés 0,6 segundos: así, usar poscombustión y concentración no te saca del avión.

### Decidido: con R3 apretado, el stick derecho es solo arriba y abajo

Matías, 24/12: «mientras presionas R3 el eje qe funciona en R es solo arriba y abajo, y no los laterales». Lo aplica el chat GENERAL en la carpeta
principal; **el worktree todavía no lo tiene**. Vale con cualquiera de las dos distribuciones.

- **Está bien y corrige algo real.** En la 0.34.0, con R3 apretado los laterales seguían rolando y podían hacer piruetas (`input.js:1358`, `1363-1364`).
- **Falta un detalle:** la potencia solo se mueve si el empuje vertical le gana al lateral (`input.js:1281`). Con los laterales anulados esa comparación
  tiene que salir, o un empuje en diagonal no hace nada.
- **¿Es cómodo para algo que se usa seguido? No como única forma** (criterio mío, sin probar en un mando). El pulgar aprieta hacia abajo y empuja a la vez,
  hasta 2 segundos de punta a punta (`REGULADOR.BARRE_S`), y mientras tanto no rola ni mira. La guía 107 de Xbox también pide evitar acciones simultáneas.
- **Recomendación:** dejar R3 + stick, ya sin laterales, como segunda forma, y la cruceta ▲ ▼ como principal. La cruceta también cuesta: el pulgar izquierdo
  suelta el stick de vuelo un instante. Conviene probar las dos en el mando antes de elegir.

## 5. La alternativa

**Dejar los gatillos como estaban (RT = poscombustión, como acelera Ace Combat 7) y mover solo la potencia y el freno.**
A favor: menos para reaprender y conocido para quien viene de ese juego. En contra: soltar el arma vuelve a ser LT + □, distinto del cañón y de los otros mandos.
Elegiría la propuesta, porque lo que más se usa y más se erra es apuntar y soltar.

## 6. Reasignar botones

- **Joystick:** Steam ya permite reasignarlo. No haría una pantalla propia antes del lanzamiento.
- **Teclado:** una pantalla simple sí vale la pena, pero después de lanzar. Hoy las teclas están repartidas en varios lugares de `input.js`.
- **HOTAS:** los demás modelos necesitan reasignación o que alguien con ese aparato lo mida. Hoy solo se reconoce la familia T.Flight Hotas.

## 7. Orden sugerido

| Orden | Cambio | Beneficio | Riesgo |
|---|---|---|---|
| 1 | Clic derecho + izquierdo, y el rolido trabado con el EJE X invertido | Alto | Bajo: son errores |
| 2 | Apuntar + gatillo en los cuatro mandos | Alto | Medio: cambia RT, LB y los textos del tutorial |
| 3 | Potencia y freno (R F Z, ruedita, cruceta, □) | Alto | Medio |
| 4 | Mano izquierda única (X, C, G, V, T, Y) | Medio | Medio: hábito |
| 5 | Hércules en SELECT y en SE | Medio | Bajo |
| 6 | Reasignar el teclado | Medio | Alto: después de lanzar |

**Al unir con la carpeta principal:** ahí hay cambios de otro chat sin commitear en el tutorial y `strings.js`. Sus frases nuevas de la bomba nombran □ y ENTER, y tienen que pasar a RT y ESPACIO.

## 8. Qué se probó y qué falta

**Probado el 24/12, simulado:** `tools/controles.mjs` maneja el juego entero con teclado, mouse, joystick de Xbox y de PS y Hotas X (10 casos, pasan). Pasan también las unitarias, la regresión, los logros, la física y las pruebas de eyección y cinemáticas.
**Fallan igual en la 0.34.0 sin tocar:** `smoke` (3), Exocet (7) y libro (8).
**No probado:** ningún aparato real, nada en Windows, y la comodidad.

Para probar a mano:

1. **Windows + joystick de Xbox:** LT + RT suelta una sola bomba. Soltar LT antes que RT no dispara el cañón. LB sostenido con toques de RB no eyecta. L1 + R1 juntos, cayendo, eyecta.
2. **Teclado:** W + A + SHIFT + ESPACIO a la vez. ↓ + ESPACIO mientras girás. R y F sin soltar W. SHIFT cinco veces y SHIFT sostenido, por los avisos de Windows. SHIFT + TAB abre Steam.
3. **Mouse:** derecho sostenido + izquierdo, varias veces seguidas. La ruedita con un mouse y con un panel táctil.
4. **HOTAS:** L3 sostenido + gatillo. SE con un toque y sostenido. Palanca a 0 y a 100. Tirar hacia atrás sube.
5. **Joystick de PS:** que diga □ y no X, y que la lámina se entienda: hoy dibuja un joystick de Xbox aunque conectes uno de PS.

**Aparte, sin tocar:** con el HOTAS, el pie de los menús dice «R2 Volver» y el que vuelve es ○. `CONTROLES.md` está desactualizado: conviene rehacerlo cuando se decida.

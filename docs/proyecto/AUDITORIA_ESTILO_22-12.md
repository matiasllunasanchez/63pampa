# Auditoría de estilo: qué es consistente hoy y qué no (22/12/2026)

Pedido de Matías: "analizar de lo que hay hoy si hay una guía de estilo consistente y qué NO está consistente hoy".
No se cambió nada del juego. Todo sale de 92 capturas en Electron y de leer el código que dibuja las pantallas.

**La foto es del 22/12/2026, alrededor de las 09:25,** con lo que había sin commitear. La barra de arriba y la columna de la
escuadrilla se estaban cambiando a la vez (+ VISUALES).

**Actualización, 22/12/2026, 10:45:** Matías decidió que **los títulos van con la letra del logo**. La auditoría y la guía ya lo tienen en cuenta. Los estilos
posibles y el detalle modo por modo están en la [propuesta](PROPUESTA_ESTILO_22-12.md).

## Respuesta corta

- **Sí hay un estilo, y se reconoce:** en tierra papel, en el aire chapa e instrumentos, y Juan en lápiz.
- **No está escrito en un solo lugar.** Está repartido en tres documentos, uno en parte viejo, y en comentarios del código.
- **Lo rompen dos cosas:** cuatro pantallas que todavía no pasaron al papel (resultado, controles, derrota y
  agradecimientos), y piezas chicas que cada pantalla dibuja a su manera (títulos, teclas, botones, pestañas).
- **Recomendación:** aprobar primero la guía de una página (al final, en borrador). Después, resultado y derrota juntas, luego
  controles, y al final las piezas chicas compartidas.

![Lo aprobado al lado de lo que lo rompe](../auditoria_ui/estilo_22-12_lamina_v2.jpg)

## 1. Las reglas que ya se cumplen

| Regla | Dónde se ve bien |
|---|---|
| En tierra, papel: hoja gastada, con su borde y su sombra | [Estadísticas](../auditoria_ui/estilo_22-12_si_estadisticas.jpg), [hoja de misión](../auditoria_ui/estilo_22-12_si_hoja_mision.jpg), [estampitas](../auditoria_ui/estilo_22-12_si_estampitas.jpg), [mejoras](../auditoria_ui/estilo_22-12_si_mejoras.jpg) |
| La fila elegida es una tira de papel | Menú, Historia, Arcade, Opciones, Estadísticas, Contrarreloj, pausa |
| En el aire, chapa con tornillos y relojes, y el nombre abajo | [Tablero del Skyhawk](../auditoria_ui/estilo_22-12_si_tablero.jpg) |
| El Super Étendard tiene tablero propio, negro y verde | [Tablero del Super Étendard](../auditoria_ui/estilo_22-12_si_tablero_su.jpg) |
| Lo que dice Juan va en lápiz, con su cara en marco rojo y su nombre | [Bienvenida](../auditoria_ui/estilo_22-12_si_aviso_juan.jpg), [Lo que pasó](../auditoria_ui/estilo_22-12_si_lo_que_paso.jpg), nota de la derrota |
| Los datos sobre papel van a máquina | Estadísticas, estampitas, hoja de misión |
| El amarillo del logo es el color de acento | Todas |
| El mundo en píxel y la interfaz nítida | Todo el vuelo |
| El inglés usa las mismas piezas | Menú, opciones, estadísticas, estampitas, elegir avión y resultado |

## 2. Inconsistente por error, de lo más visible a lo menos

El tamaño es del arreglo: chico (un texto o una pieza), mediano (una pantalla), grande (varias pantallas o rehacer una).

| # | Qué pasa | Qué debería seguir | Tamaño |
|---|---|---|---|
| 1 | **[Misión cumplida](../auditoria_ui/estilo_22-12_no_mision_cumplida.jpg)**, [fin de etapa](../auditoria_ui/estilo_22-12_no_fin_etapa.jpg) y campaña completada: velo negro, título gigante y tablas negras con borde azul y naranja. La pantalla siguiente ya es papel | Lo que pasó | Grande |
| 2 | **[Controles](../auditoria_ui/estilo_22-12_no_controles.jpg)**, desde opciones y desde la pausa: negro liso, pestañas y botón amarillos, leyenda en tres colores, sin papel. Mezcla teclas dibujadas con texto ("mantener ← + →") | Estadísticas | Grande |
| 3 | **[Fuera de combate](../auditoria_ui/estilo_22-12_no_fuera_de_combate.jpg)**: SÍ y NO son cajas amarillas. La nota de Juan usa otra hoja, recta y sin borde gastado | [Botones de papel](../auditoria_ui/estilo_22-12_si_aviso_botones.jpg) y la hoja común | Mediano |
| 4 | **La misma pantalla repite la causa:** "Te alcanzó el fuego desde tierra" y abajo "Te alcanzó el fuego antiaéreo." | Sin información repetida | Chico |
| 5 | **Los títulos cambian por pantalla:** gris y chico (Historia), claro y grande (Por la Patria), amarillo (Libro de vuelo), letra del logo en amarillo (Controles, Pausa, Mejoras, Agradecimientos) o en rojo (Estampitas). "Ataque HMS Sheffield" es rojo estarcido en la hoja y [claro y liso en la pantalla siguiente](../auditoria_ui/estilo_22-12_no_elegir_avion.jpg) | La letra del logo en todos: amarilla sobre oscuro, roja sobre papel | Mediano |
| 6 | **Las teclas al pie se muestran de cinco formas:** dibujadas, entre corchetes, flechas sueltas, texto pelado e ícono de mouse. Menú, Historia y Arcade no muestran ninguna | Estampitas: teclas dibujadas | Mediano |
| 7 | **[Agradecimientos](../auditoria_ui/estilo_22-12_no_agradecimientos.jpg):** texto suelto sobre la ilustración oscurecida | Una hoja de papel | Mediano |
| 8 | **La caja del que habla** cambia: [El Turco](../auditoria_ui/estilo_22-12_no_caja_turco.jpg) tiene borde gris y el nombre adentro; la radio y la frase de las cartas, borde amarillo | La de las cartas, pedida el 22/12 | Mediano |
| 9 | **Cuatro clases de pestañas:** tira de papel, subrayado amarillo, subrayado rojo y flechas "‹ ›" | Tira de papel | Chico |
| 10 | **Partidas guardadas vacía:** texto gris suelto, sin papel | Una hoja con el aviso | Chico |
| 11 | **La placa de música:** la opción "Mixto" es una caja con borde amarillo | Tira de papel | Chico |
| 12 | **El arranque dice "INSERTE FICHA"** y el mueble dibujado, "INSERTA FICHA" | Una sola forma | Chico |
| 13 | **Los números mezclan formatos:** "0.2 km" con punto decimal y "1.843.260" con punto de miles | Coma decimal en castellano | Chico |

La historia de Mateo, bloqueada para el jugador, también tiene caja y resultado negros. Es un pendiente conocido y no lo cuento
como error nuevo.

**Cambiando ahora mismo (+ VISUALES), no lo cuento como error:** la barra de arriba (la placa de kilómetros y la de puntos cambian
de forma por modo), las filas de misiles y la columna de la escuadrilla.

## 3. Distinto a propósito: no tocar

| Qué | De dónde sale la decisión |
|---|---|
| El tablero lleno de relojes | Decisión de Matías, en el pedido |
| El tablero negro y la mira verde del Super Étendard, aunque la guía vieja prohíba lo digital | Decisión de Matías, en el pedido |
| La lámpara roja del Skyhawk de noche y su horizonte carbón | Decisión de Matías, en el pedido |
| La pausa en mayúscula completa | `menus.js`, 21/12: "acá sí estaba bien la mayúscula completa" |
| La caja negra en la frase de las cartas | `menus.js`, 22/12: "tiene que tener un estilo similar al diálogo in game" |
| Salud sin la cruz | `hud.js`, 22/12 |
| El aviso de estampita sin cinta | `menus.js`, 22/12 |
| Las piruetas como poderes de pelea | `menus.js`, 19/11. Es la disposición; no encontré que se decidiera el fondo negro |
| El arranque de máquina arcade, con su letra de computadora | `arranque.js` |

## 4. Dudosas: las decidís vos (la 1 ya está decidida)

1. **La letra del logo en otros títulos. DECIDIDA el 22/12:** va en todos los títulos, porque es característica del juego.
2. **La cinta en los avisos del menú.** La bienvenida de Juan y el aviso del tutorial la tienen; el aviso de estampita ya no.
   Propongo sacarla también ahí, y dejarla en hojas y filas.
3. **Ícono y nombre juntos en los relojes.** Combustible, velocidad, altura y potencia tienen los dos, como tenía Salud.
   Propongo sacar los íconos por la misma razón.
4. **El [cartel del derribo](../auditoria_ui/estilo_22-12_dudoso_derribo.jpg)** brilla con un halo rojo, y la regla del 19/12 pide sin halos. Propongo
   dejar el cartel y sacar el halo.
5. **La noche.** El Skyhawk tiene una lámpara roja; en el [Super Étendard](../auditoria_ui/estilo_22-12_dudoso_noche.jpg) y el Dagger todo pasa a
   ámbar. Puede ser identidad de cada avión: falta decidirlo.
6. **Las caras de los pilotos.** Unos con casco y cabina, otros (Pichón, Puma) a cabeza descubierta con fondo gris.
7. **El velo de los menús.** Opciones y Estadísticas están más oscuras que Historia y Arcade. Propongo igualarlas a la más clara.
8. **Fotos en píxel y dibujos de línea** conviven en las hojas de misión. Si el dibujo es "de Juan", tiene sentido; propongo escribirlo
   como regla.
9. **La D estarcida** se confunde con "I)": SHEFFIELD se lee "SHEFFIELI)".
10. **Los consejos del tutorial nombran la tecla ESC.** La regla de no nombrar teclas: ¿vale también ahí?

## 5. Comparación por tema

| Tema | Estado hoy |
|---|---|
| Materiales | Bien, salvo los puntos 1, 2, 3, 7 y 8 |
| Letras | 9 familias vistas en pantalla. Algunas a propósito (arranque, Super Étendard, homenaje). El problema es el título, no la cantidad |
| Colores | A la vista se sostiene: papel, tinta, rojo sello y amarillo. En el código, no (ver números) |
| Íconos | Los del tablero repiten el nombre (duda 3) |
| Marcos y sombras | La hoja de papel es una pieza común. Los marcos rectos se dibujan a mano en cada pantalla |
| Píxel o nítido | Se cumple |
| Luz | Cambia de noche por avión (duda 5); el velo, por menú (duda 7) |
| Mayúsculas | Se cumple: títulos, filas y pausa en mayúscula; frases en minúscula |
| Quién habla | Juan, bien. Los demás, con dos cajas distintas (punto 8) |
| Teclas | Lo menos parejo de las piezas chicas (punto 6) |
| Avisos | Papel en el menú, con y sin cinta (duda 2) |
| Información repetida | La causa de la derrota y los íconos (punto 4, duda 3) |

## 6. Las reglas viejas, una por una

**`ANALISIS_UI_PARECE_IA.md` (19/12):**

| Regla | Hoy |
|---|---|
| Dos materiales | Vale y casi se cumple |
| Tres letras, ninguna del sistema | A medias: no vi ninguna del sistema, pero hay 9 familias. Propongo cambiarla por "una letra por tarea" |
| Una paleta de unos 16 colores en un archivo | La paleta existe (17). No se respeta |
| Un solo tamaño de píxel, sin halos | Cambiada a propósito: mundo en píxel, interfaz nítida. Quedan halos |
| Nada decorativo que simule información | Vale. No la revisé pantalla por pantalla |

**`ESTILO_VISUAL.md` (24/8):** es para generar dibujos. Siguen valiendo la época (nada posterior a 1982), la sobriedad y no inventar insignias.
"Sin pantallas digitales" se rompe a propósito en el Super Étendard. "Un solo rojo por escena" no se cumple en la interfaz: hay un rojo de alarma y otro de
sello. El amarillo que nombra es viejo: hoy es `#ffc441`.

**`CARTELES_AUDITORIA.md` (16/12):** trata carteles que se pisan, no estilo. No volví a medir esos choques.

**`TECHO VISUAL` (22/12, en paralelo):** propone un píxel del mundo más fino, con el tablero nítido. No choca con esta guía, pero puede cambiar la regla 3.

## 7. Los números y cómo se sacaron

Con el script `contar.mjs` (solo lee), corrido desde la raíz del repo. Descarta comentarios y no cuenta `game.bundle.js`, `vendor` ni `legacy`. Quedó en la
carpeta de notas de DEMO, `auditoria-estilo/`.

| Dato (22/12/2026) | Número |
|---|---|
| Colores en la paleta de interfaz `UI` | 17 |
| Colores distintos escritos a mano en 24 archivos de interfaz | 546, de los que 528 no están en `UI` ni en `P` |
| `hud.js` | 254 colores distintos, 242 fuera de las paletas; no usa `UI` ni una vez |
| Familias de letra vistas en 92 capturas | 9 |
| `monospace` en el código | 258, pero `ctx.js` lo cambia por la letra del juego. No apareció en ninguna captura |
| Lugares que piden la letra del logo (`titleFont`) | 21 |

Buena parte de los colores son sombras y brillos de los relojes, así que **528 no quiere decir 528 errores**. Sí muestra que cambiar un color del juego hoy
obliga a tocar muchos archivos.

Para repetir un control rápido sin el script (cuenta también los comentarios, por eso da un poco más):

```bash
grep -ohE '#[0-9a-fA-F]{6}\b' src/render/hud.js | tr A-Z a-z | sort -u | wc -l
```

```bash
grep -oE '\bUI\.\w+' src/render/hud.js | wc -l
```

```bash
grep -rnoE 'titleFont\(' src --include='*.js' --exclude=game.bundle.js | wc -l
```

El primero dio 257, el segundo 0 y el tercero 22 (incluye la definición). Las letras vistas salen de anotar cada texto que el juego dibujó en cada captura.

## 8. Lo que no vi

Contrarreloj, Destreza, Paz, sus finales y los controles con joystick se vieron después, para la propuesta. ARENA, PASADAS y PERSECUCIÓN están apartados y
el jugador no los ve.

- En vuelo: el aviso de estampita, Juan hablando en LAS ISLAS (volé unos 20 segundos y no apareció) y el pulso.
- Ranking con Steam, la pantalla del apodo y los avisos de restaurar o reiniciar.
- Las hojas completas de todas las misiones: vi enteras las dos primeras de la misión del Sheffield y una parte de la quinta misión.
- El juego en Windows.

---

# Guía de estilo de Rasante

**Estilo elegido por Matías el 22/12/2026: "cada mundo, lo suyo", con base fija** ([propuesta](PROPUESTA_ESTILO_22-12.md)). Cambia el material, no la forma
de usarlo. El juego todavía no la cumple. La regla 3 puede cambiar según TECHO VISUAL. Las marcadas con (?) dependen de la sección 4.

| # | Sí | No | Mirá |
|---|---|---|---|
| 1 | El papel es el protagonista y puede tapar el fondo: Historia, libro de vuelo y estampitas van en una hoja justa. Cuanto más adentro de la historia, más papel, máquina de escribir y Juan. En lo demás, el texto va directo sobre la imagen | Hojas más grandes que su contenido; cajas negras o chapas que tapen el fondo, y menos si hay arte | [Estilo elegido](../auditoria_ui/propuesta_22-12_titulos_logo.jpg) |
| 2 | En el aire, chapa, tornillos y relojes. En pausa, solo título y lista sobre el vuelo oscurecido | Papel en el tablero; papel o chapa detrás de la pausa | [Tablero](../auditoria_ui/estilo_22-12_si_tablero.jpg) |
| 3 | El mundo en píxel, la interfaz nítida | Letras pixeladas en menús, halos en carteles (?) | [Tablero](../auditoria_ui/estilo_22-12_si_tablero.jpg) |
| 4 | Lo que dice Juan, en lápiz, con su cara y su nombre | Lápiz para otro, o Juan en letra de menú | [Lo que pasó](../auditoria_ui/estilo_22-12_si_lo_que_paso.jpg) |
| 5 | Los que hablan en vuelo, en caja negra con borde amarillo | Una caja nueva por personaje | [Mejoras, la frase](../auditoria_ui/estilo_22-12_si_mejoras.jpg) |
| 6 | Una letra por tarea: logo para títulos, máquina para datos sobre papel, la de menú para filas y textos, estarcida para carteles en vuelo y cartas | Elegir la letra por pantalla | [Hoja de misión](../auditoria_ui/estilo_22-12_si_hoja_mision.jpg) |
| 7 | Todo título, igual al logo: misma letra, trazo y espacio ([medidas](PROPUESTA_ESTILO_22-12.md)), color plano. Amarillo sobre oscuro, rojo sello sobre papel. Para leer, se oscurece el fondo | Sombras, halos o cajas detrás; títulos grises, lisos o estarcidos; la letra del logo en filas o párrafos | [Estampitas](../auditoria_ui/estilo_22-12_si_estampitas.jpg) |
| 8 | Lo elegido lleva la insignia: estrella, nombre en color y línea. Una estrella a la izquierda; si la lista está centrada, una a cada lado. Amarilla; rojo sello sobre papel | Sombras, cajas amarillas u otra marca | [Estilo elegido](../auditoria_ui/propuesta_22-12_titulos_logo.jpg) |
| 9 | Las teclas, dibujadas, al pie | Corchetes, flechas sueltas, texto pelado | [Estampitas](../auditoria_ui/estilo_22-12_si_estampitas.jpg) |
| 10 | Amarillo del logo para lo activo; rojo sello en papel; rojo vivo solo para alarma | Un color nuevo escrito a mano | [Tablero](../auditoria_ui/estilo_22-12_si_tablero.jpg) |
| 11 | Cada dato, una vez: si está el nombre, sobra el ícono (?) | Dos frases o un ícono que repiten lo mismo | Salud, en el [tablero](../auditoria_ui/estilo_22-12_si_tablero.jpg) |
| 12 | Mayúscula en títulos, filas y pausa | Frases enteras en mayúscula | [Estadísticas](../auditoria_ui/estilo_22-12_si_estadisticas.jpg) |
| 13 | Cinta en hojas | Cinta en avisos (?) | [Mejoras](../auditoria_ui/estilo_22-12_si_mejoras.jpg), sin cinta |
| 14 | "Combustible"; coma decimal; voseo | "Nafta"; "0.2 km" | [Tablero](../auditoria_ui/estilo_22-12_si_tablero.jpg) |

**Excepciones aprobadas:** el tablero y la mira del Super Étendard, la lámpara roja del Skyhawk y el arranque de máquina arcade.

**Antes de sumar una pantalla:** ¿de qué mundo es?, ¿quién habla?, ¿usa el material, la insignia, el título y las teclas que ya existen?

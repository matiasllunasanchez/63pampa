# Por qué la UI parece "hecha en 2 horas" y qué cambiar

19/12/2026. Salió de recorrer el juego en Electron (menús, estampitas, libro, banco, vuelo, derrota), mirar los
clips verticales y leer el código que dibuja la UI. Nada de esto está hecho: son propuestas.

**Sin ver:** la pantalla de resultados de una misión, la historia de Mateo y el juego en Windows.
**Supuesto:** el video viral es el del modo RASANTE (`trailer/verticales/04_tira_gira*`). Falta confirmarlo.

![Seis pantallas del mismo juego](../auditoria_ui/seis_juegos_distintos.png)

## Diagnóstico

El mundo (cielo, mar, costas, aviones, retratos) muestra el trabajo. La UI que va encima, no. Cuatro causas:

1. **Los indicadores son cajas, no instrumentos.** Los nueve relojes usan la misma `plate()` (`src/render/hud.js`):
   fondo negro translúcido, borde de 1 px y cuatro esquinas claras. Adentro hay arcos, rayitas y un ícono.
   No hay bisel, vidrio, tornillos ni chapa.
2. **La letra principal es la que trae el sistema operativo.** `monospace` aparece unas 260 veces en el código. Es la
   letra de una terminal, y cambia según la computadora.
3. **Cada pantalla parece de otro juego.** Hay 9 tipografías con rol asignado, más la de los números y la monospace:
   11 en total. Y más de 900 colores distintos escritos a mano en `src/render/`.
4. **El arte está tapado.** Los menús ponen un velo casi negro sobre las ilustraciones.

La UI tampoco cumple la biblia del proyecto (`docs/historia/ESTILO_VISUAL.md`): pide paleta chica, sin
antialiasing, sin bloom, sin displays digitales y un solo rojo por escena.

## Indicadores de vuelo

![Los relojes de cerca](../auditoria_ui/indicadores_de_cerca.png)

Se quedan todos, en el mismo orden y lugar. Cambia de qué están hechos.

| Hoy | Propuesta |
|---|---|
| Nueve cajas sueltas flotando sobre el mar | Un solo tablero de chapa pintada, de lado a lado, con tornillos y desgaste |
| Esfera sin borde | Bisel redondo, esfera negra mate y reflejo de vidrio, horneados en Blender como los aviones |
| Arcos neón azul y verde, con halo suave | Marcas pintadas en la esfera: verde, ámbar y rojo apagados, en píxel duro |
| Cuatro estilos de aguja | Una aguja blanca, la misma en todos |
| Alarma = borde rojo de la caja | Una luz de alarma que se prende en el tablero |
| Íconos de app (surtidor, cruz, escudo, flechas) | El nombre grabado en la chapa, que ya está como rótulo |
| Números en letra de historieta (CCSuperHuman) | Números de instrumento, o ventanita de tambor |
| Ocho aviones blancos en una lista | Pizarra de la escuadrilla, con los números a tiza |

Ya existe la base: `assets/planes/cabina.png` es un tablero horneado con los huecos de los relojes, y `alTablero()`
ya sabe dibujar cada reloj adentro. Está escondido porque la primera persona sigue en PRÓXIMAMENTE.

Arriba: radar, ruta y puntaje pasan a ser parte del mismo material, en vez de tres barras negras.

## El resto del juego

- **Menú principal.** Es una lista con barra naranja a la izquierda y fondo oscuro, el molde de cualquier web. Bajar
  el velo, dejar ver el hangar y usarlo: pizarrón para HISTORIA, álbum para ESTAMPITAS, puerta para SALIR.
- **Contexto de las misiones.** Es lo que más suena a IA: terminal verde, monospace, texto que se tipea, radar
  decorativo, "EN LÍNEA" y "AZ 261°". Y viene justo después del mapa de Juan, en papel. Seguir en ese mismo papel,
  con fotos y recortes abrochados.
- **Mapa de Juan.** Es la pantalla con más identidad. Es la referencia para todo lo que pasa en tierra. A la costa le
  sobra el borde difuso.
- **Estampitas.** La idea es propia, pero viven en una grilla de casilleros. Darles páginas de álbum de papel, con el
  troquel y el número impreso en el hueco.
- **Mejoras.** Carta con borde brillante según el tipo, como en cualquier roguelike. Pasarlas a fichas de taller del
  Turco, con grasa, sello y firma.
- **Elegir avión.** El avión horneado es de lo mejor del juego y ocupa un tercio de la pantalla. Agrandarlo, sacar el
  velo y pasar la ficha a chapa o papel.
- **Derrota.** La foto del cementerio tiene peso y está tapada. Queda la foto, una línea y la nota de Juan.
- **Opciones, ranking y pausa.** Solo heredan la letra y los paneles nuevos.

## Las reglas

1. **Dos materiales.** En el aire, chapa y esfera de instrumento. En tierra, papel, cartón y pizarra.
2. **Tres letras.** Una estarcida para títulos y carteles, una de lectura y la manuscrita de Juan y Mateo.
   Ninguna del sistema.
3. **Una paleta de UI** de unos 16 colores, en un solo archivo.
4. **Un solo tamaño de píxel.** Sin halos ni curvas suaves en la UI.
5. **Nada decorativo que simule información.**

## Errores vistos al pasar

- El aviso NUEVA ESTAMPITA tapa la brújula, el cañón y la bomba en pleno vuelo, y el texto PRÓXIMA ETAPA al final
  de la etapa del tutorial.
- Los carteles pierden tildes: "PROXIMO BLANCO", "MASTILES". En `strings.js`, MÁSTILES está bien escrito.
- Los nombres de los sistemas del buque se enciman (DIRECTOR, SEA SLUG y otros dos).
- "Te estrellaste con AGUA" queda cortado, sin artículo.

## Mostrar el trabajo

- En los clips verticales el tablero sale cortado y los textos van en otra letra, blanca y amarilla con sombra, de
  plantilla de redes. Usar la letra del juego y el cuadro completo.
- El proceso es la mejor respuesta: del modelo de Blender al sprite, del plano real al mapa, las versiones del tablero.
- Números del repo para contarlo: 1.100 commits desde el 17/7/2026, 366 pruebas automáticas.
- No esconder la IA: Steam ya la declara. Lo que hay que mostrar son las decisiones.

## Orden propuesto

1. Tablero de vuelo: aparece en casi todos los videos y en casi toda la partida.
2. Letras y paleta: un cambio que llega a todas las pantallas.
3. Contexto de misión en papel.
4. Menú principal y elegir avión.
5. Estampitas, mejoras y derrota.
6. Clips y capturas de Steam nuevos, recién con eso hecho.

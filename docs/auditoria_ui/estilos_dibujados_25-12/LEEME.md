# Rasante dibujado: muestras de estilos (25/12/2026)

Matías preguntó qué implicaría darle a todo el juego una estética anime o dibujada. Estas son las muestras.
**Son imágenes fijas: nada de esto está en el juego y no hay nada aprobado para hacer.**

## Qué hay acá
- `hoja_*.jpg`: cada escena de hoy al lado de los estilos nuevos. Es lo primero para mirar.
- `con_el_tablero_de_hoy.jpg`: el anime con el tablero actual encima.
- `1_` a `4_` (`.png`): los nueve dibujos en grande.
- `como_se_hizo/`: los programas que los generaron.

## Qué se vio
| Estilo | A favor | En contra | Para qué |
|---|---|---|---|
| **Tinta**, con el rojo solo en el fuego | Mucho carácter, historieta de guerra | El avión se pierde sobre fondos cargados | Momentos fuertes: muerte, eyección, buque hundido |
| **Anime** | Se lee de un vistazo y convive con el tablero | Pierde el clima oscuro y pesado del mar | El candidato si algún día cambia todo, con colores más fríos y oscuros |
| **Lápiz y acuarela** | Muy linda quieta, parece un cuaderno | La menos clara para jugar | Libro de vuelo, cartas, recuerdos |

Se descartaron tres por flojas: LAS ISLAS en tinta y en acuarela, y el buque en acuarela.

## Las ideas de Matías
1. **La foto en tinta.** Al morir o al hundir un buque, el instante se congela como una foto dibujada; después sigue el juego o termina la misión. "Como si fuese cuando te matan en el GTA", "una foto pintada de ese momento en particular".
2. **El juego que muta.** A futuro, "porteo de diferentes estilos para que el juego vaya mutando en base al tiempo y a los momentos", "como un skin del juego en general".

## Orden recomendado (propuesta, después del lanzamiento)
1. La foto en tinta: lo más chico, y muestra si la mezcla de estilos funciona.
2. Una misión entera en otro estilo: ahí se ve cuánto cuesta y cómo rinde.
3. El skin completo, solo si esa misión convence.

El tablero queda igual en todos los estilos.

## Lo que implica cambiar todo
- Aviones, buques, enemigos y edificios salen de modelos 3D: se pueden volver a generar con otra luz y otro trazo.
- Mar, cielo, nubes, explosiones y efectos los dibuja en gran parte el código: es lo más pesado.
- Caras, historia, cartas y láminas hay que redibujarlas.

## Sin medir ni probar
- Ningún estilo en movimiento, ni cuánto le costaría al juego.
- Si la foto en tinta sale mejor como filtro sobre la pantalla real o con láminas ya dibujadas. Las muestras no son un filtro.

## Diferencias con el juego
El avión está agrandado y el misil mucho más. Al buque le faltan la bandera, el número y los marinos. El terreno de LAS ISLAS se armó para la muestra. El humo de los antiaéreos todavía parece piedra.

## Cómo se generaron
Los hizo el chat TECHO VISUAL, sin generación paga. Estos son los programas en su versión final; **no se volvieron a correr desde esta carpeta**.
1. `bufs.py` corre en Blender y saca cada modelo del juego: `Blender -b --factory-startup -P bufs.py -- avion` (también `buque`, `islas`, `misil`). Deja archivos muy pesados (1,5 GB en total) en `buf/`: no commitearlos.
2. `escenas.py` arma la escena con `mundo.py` y le pone el trazo con `estilos.py`: `.venv-art/bin/python3 escenas.py golpe` (también `buque`, `conc`, `islas`). Escribe en `sal/`.
3. `hojas.py CARPETA` arma las hojas comparativas. Necesita las capturas de hoy en `ref/`, que no se copiaron.

`buf/`, `sal/` y `ref/` van en la carpeta desde donde se corre. Conviene copiar los programas a una carpeta aparte.

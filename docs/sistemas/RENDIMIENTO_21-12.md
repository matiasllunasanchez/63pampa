# Rendimiento: el lag en Windows (21/12/2026)

Pedido del autor, vía DEMO: "acaba de probar un amigo en windows y al entrar en rasante se lagea todo, hace un
analisis profundo de optimizacion sin comprometer la calidad ni las funcionalidades ni la visualizacion del juego".

**Lo que se aprobó** (el autor, vía DEMO: "Yes, start with that"):
- el diagnóstico;
- tres arreglos que no cambian ni un píxel.

Lo demás de este documento son propuestas.

Sigue la regla del plan del 28/11 (`PLAN_OPTIMIZACION.md`): el mismo cuadro, más barato.

## Cómo se midió

- **Juego medido:** Electron con el juego real, en una copia de `src`.
  - Antes: `main` ac555501, versión 0.30.2.
  - Sin sonido y con la ventana sin foco.
- **Equipo:** Mac M del autor, monitor de 120 Hz.
- **Herramientas:**
  - `tools/perf.js`: tutorial etapa 3 (pasillo) y etapa 4 (islas), normal y con la CPU frenada 4 veces.
  - Un medidor de cuadros con reloj sintético y azar sembrado (PATRIA y CICLO).
  - Perfiles de CPU, y llamadas al canvas contadas por cuadro.
- **Lo que NO se pudo medir:** Windows, ANGLE/D3D11, GPUs integradas, y la máquina del amigo.

## El estado del 21/12, antes de los arreglos

| Escena | Normal (p50 / p95 ms) | CPU ÷4 | El 28/11 |
|---|---|---|---|
| Pasillo | 8,3 / 9,0 (el vsync de 120 Hz) | 48–49 fps · p95 25,7–25,9 | 52 fps · p95 25,7 |
| Islas | 8,3 / 9,2 | **36–44 fps** · p95 25,9–33,9 | 49 fps · p95 25,8 |
| PATRIA de día, solo mar | trabajo JS 4,7–5,2 ms | — | — |
| CICLO con tierra y lomas a la vista | trabajo JS **10,0–11,5 ms** | — | — |

- **Con la CPU ÷4, los fps saltan de a escalones del vsync** (8,3 ms en 120 Hz). Un cambio chico en ms no siempre mueve
  los fps; por eso los arreglos se miden también por función.
- **El tamaño de la ventana no cambia el costo.** El buffer es siempre 960×540 y se estira por CSS. Medido: 960×540 y
  1920×1080 dan los mismos ms.
- **RAM:** menú 1555–1626 MB (el 28/11, 1490); islas 1859–2032 MB.
- **Al entrar** a PATRIA, CICLO, m3, m14, t15 y los tutoriales 3 y 4: ninguna tarea larga de más de 50 ms en esta Mac.
  Al arrancar hay una sola, de 131–153 ms.
- **Lo que no pesa:**

  | Qué | Medido |
  |---|---|
  | Recolector de basura | 1–2 % |
  | `getImageData` | 0 |
  | `filter` / `shadowBlur` | 1–12 asignaciones por cuadro |
  | Copias del canvas del juego | 1,1 por cuadro |

- **Estimación, no medido:** una notebook Windows modesta, de 3 a 6 veces más lenta por núcleo, cae en la fila
  CPU ÷4 o peor: 25–50 ms por cuadro (20–40 fps).

### Qué pesa (perfil de CPU)

1. **El mar punteado.**
   - `drawSea` es el 27,9 % del tiempo total del pasillo; `drawSeaDots` solo, el 22,1 %.
   - Hace cerca de 18 000 `fillRect` por cuadro, y la mayoría son puntos del mar.
2. **Las lomas (`colinasHasta`).**
   - 14,9 % propio en una escena con costa.
   - Cada cara es un `beginPath` + `fill`, y duplican el cuadro.
3. **La red del radar en las islas** (`drawRedIslas` cerca del 10 % + `redRadar` 3–4 %). Es nueva desde el 28/11.
   - Son unos **2970 tramos por cuadro, cada uno con su propio `stroke`**.
   - Medido por función: 0,97 ms el dibujo + 0,34 ms el cálculo, por cuadro, en esta Mac.
4. **El tablero (`drawHUD`):** 7,5 %.
5. **La bruma de los costados (`drawMarco`):** unos 430 `createLinearGradient` por cuadro, con el color armado como
   texto en cada uno.

## Lo que se hizo

### Diagnóstico para jugadores

- **`rendimiento.txt`.** En la app, cada 20 s, se escribe `<userData>/rendimiento.txt` con:
  - el sistema (CPU, RAM, versión de Electron);
  - el monitor: tamaño, escala, Hz y si hay vsync;
  - la placa de video: `getGPUInfo('basic')`;
  - la aceleración por hardware: `getGPUFeatureStatus()`, que dice si el canvas corre en GPU o en software;
  - el `devicePixelRatio`, el tamaño del canvas y a qué tamaño se ve;
  - por modo: cuadros, fps, el intervalo entre cuadros (p50 / p95 / p99) y el trabajo de cada cuadro (p50 / p95 / p99).
- **Dónde está el archivo:** la carpeta de datos del juego. En Windows suele ser `%APPDATA%\RASANTE`; no se verificó
  en Windows.
- **OPCIONES → FPS (apagado de fábrica).** Un rótulo arriba a la izquierda, afuera del canvas: "FPS 60 · 16,7 ms ·
  peor 18,2 ms". No cambia ni un píxel del juego.
- **Código:** `src/render/rendimiento.js`, el canal `rendimiento-guardar` en `electron/main.js`, `preload.js`, y la
  fila `optdFps` en `game.js`.
- **Probado en Electron** (Mac): el rótulo se muestra y el informe arma la tabla por modo (menú, PATRIA, relevo).
  - Lo que lee de la placa y del monitor lo devolvió bien una prueba aparte.
  - El archivo escrito por la app real no se probó: en la prueba, la página lo mandaba a un receptor falso.
  - En Windows no se probó.

### Tres arreglos que no cambian ni un píxel

Comprobado comparando la función vieja con la nueva **en la misma página y el mismo cuadro**. Si los valores que van
al canvas son idénticos al bit, el dibujo es idéntico. Comparar la imagen entera no sirvió como prueba: dos corridas
del mismo código ya difieren en el agua del vidrio y el rocío, que tienen su propio azar.

| Arreglo | Comprobación | Diferencias | Ganancia medida |
|---|---|---|---|
| **Red del radar** (`islas.js redRadar`): sin objeto por punto ni por alfa; el arreglo de salida se reusa | 15 cuadros de la etapa 4, hasta 2969 tramos, comparados con `Object.is` | 0 | 0,34 → 0,30 ms por cuadro (−12 %) |
| **Colores del radar** (`islas_radar.js`): el texto `rgba(...)` recordado, y no se vuelve a fijar si es el mismo | 600 000 colores contra el armado viejo | 0 | `drawRedIslas` 0,97 → 0,89 ms (−8 %) |
| **Bruma** (`marco.js hexA`): el texto del color recordado por color y byte de alfa | 1,6 millones de casos, NaN e infinitos incluidos | 0 | sin medir aparte (son strings) |
| **Lomas** (`fx.js projEn`, `colinas.js`): la proyección escrita en un objeto reusado | 200 000 puntos por cuadro, con el zigzag | 0 | dentro del ruido de la medición |

**La verdad de los números.** Los tres arreglos son correctos y baratos, pero la ganancia es chica: cerca de 0,15 ms
por cuadro en las islas, en esta Mac. No devuelven los 49 fps de las islas, como se había estimado. Lo caro de la red
del radar son los ~2970 `stroke` nativos, no el armado de los colores.

## Lo que queda propuesto (nada de esto está hecho)

| Qué | Por qué no es "cero píxeles" | Ganancia esperada |
|---|---|---|
| Red del radar: los tramos del mismo color en un solo `stroke` | Donde dos tramos se tocan, hoy el extremo se pinta dos veces; juntos, una. Cambian unos píxeles en las uniones | La mayor parte de ~1 ms por cuadro en las islas |
| Lomas: las caras del mismo color en un solo `fill` | El antialias de las costuras entre caras | Grande en costa (el cuadro se duplica) |
| Mar punteado en un buffer propio (`Uint32Array`) | La mezcla de alfa propia puede diferir ±1 por canal de la de Skia | La mayor del juego (28 % del pasillo) |
| Tablero: la cara de cada reloj pintada una vez | Cero si la cara no cambia (P4 del plan) | 3–5 % |
| RAM: las `_hd` y la `cockpitv4` duplicada (P5) | Cero | Equipos de 8 GB |
| Tope de 60 fps en Windows | Cada cuadro igual, menos fluido en monitores rápidos | Hasta 2,4 veces menos trabajo en 144 Hz |

**Orden sugerido:**
1. Mandarle al amigo una versión con el diagnóstico y pedirle `rendimiento.txt`.
2. Según lo que diga ese archivo:
   - **la aceleración en software:** primero la configuración de Electron/ANGLE;
   - **CPU:** los agrupados de trazos y caras;
   - **RAM:** P5.

## Al prenderse el poder RASANTE (21/12, segunda tanda)

El autor, vía DEMO: «El error de rendimiento mi amigo lo tuvo en windows y generalmente cuando empieza el poder rasante, en
el tutorial». Medido en esta Mac, en Electron, con la CPU frenada por Chrome (DevTools), cuadro a cuadro desde que se prende
el poder. Es el trabajo del hilo del juego por cuadro, en ms; la sonda es `btr.js` del scratchpad, no está en el repo.

| | Cuadro normal antes | Primeros cuadros al prenderse | Mientras dura |
|---|---|---|---|
| **Antes**, CPU ÷4 | 21 | 150, 830, 250, 250, 416… (en 1 de cada 2 corridas) | ~250 |
| **Antes**, CPU ÷6 | 34 | 240, 1320, 395, 400… | ~395 |
| **Después**, CPU ÷4 | 25 | 90–100, y a veces 115–190 | 30–35 |
| **Después**, CPU ÷6 | 38 | 135–150, y a veces 190 | 40–50 |

Las corridas varían: son 3 a 6 por caso, con 6 a 8 s de vuelo antes de prender el poder.

**Las causas.**
1. **La hoja 10 de la corrida del poder** (4368×5376, ~94 MB decodificada) y su capa de carga del mismo tamaño pasan el
   cupo de imágenes decodificadas de Chrome. Mientras duraba el poder, Chrome las descartaba y las volvía a decodificar en
   cada cuadro. Eso daba los ~250 ms sostenidos.
2. **La primera vez de cada cosa nueva.** La ronda de lienzos del borde para los cuadros de 168 px, la lectura del vidrio
   de cada cuadro y la caja del avión que lee el HUD (`opacoDe`, que leía la hoja 10 en la CPU: 230–400 ms) se hacían todas
   en el mismo cuadro.

**Lo que se hizo.**
- `render/cuadro.js`: `dibujaHoja`, `residente`. Las hojas de más de 12 millones de píxeles se dibujan desde un
  `ImageBitmap` de la hoja entera, armado una vez y fuera del hilo del juego. Pasan por ahí `plane.js` (los `drawImage` del
  avión y de la carga), `borde.js` (las lecturas) y `hud.js` (`opacoDe`).
- `render/precalentar.js` (nuevo): desde el despegue y de a poco pide esos bitmaps, decodifica las hojas 3, 10, 4, 2 y 9,
  recorta los cuadros de `sheet3_hd` y deja armado el borde de cada cuadro de la hoja 3 (`borde.js precalentarBorde`, que
  no llama a los destellos porque usan el azar).
- `rendimiento.txt` suma «PODER RASANTE AL PRENDERSE»: los primeros 120 cuadros de las últimas 6 veces que se prendió.

**Comprobación de los píxeles.** Cada cosa se probó dibujando con el método viejo y con el nuevo en la misma página:
- La hoja entera desde el bitmap contra la imagen: 60 casos al azar por hoja, con escala, giro, alfa y con y sin suavizado.
  Dieron 0 valores distintos.
- Los recortes de `sheet3_hd`, la hoja 10 y la capa 10: 205 cuadros, también por un lienzo de GPU. Dieron 0.
- Un primer intento que dibujaba solo el cuadro recortado se descartó: con escala daba ±1 por canal.

**Lo que no se verificó.**
- Windows: está medido solo en esta Mac.
- La memoria: cada bitmap residente ocupa lo mismo que la hoja decodificada (hoja 10 ~94 MB, capa 10 ~94 MB, `sheet3_hd`
  ~56 MB) y ya no se libera. Sin medir en un equipo de 8 GB.
- Queda un tirón de 90–190 ms en el primer segundo del poder (÷4). El perfil lo reparte entre `tobera` (un `fill` de ~35
  ms, que parece la espera de la GPU) y lo que queda del borde.

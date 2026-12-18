# Horno de Blender — pendientes y mejoras

Ideas para cuando haya tiempo. Nada de esto está empezado.

## Las bocas de los cañones, medidas pose por pose (17/12/2026)

**Hoy (versión rápida):** `BOCAS` en `src/data/planes.js` pone el fogonazo y el nacimiento de las trazadoras
con dos números por avión: `raiz` (fracción del centro a la punta del ala) y `dy` (corrimiento vertical).
Las puntas son las que mide el horno, pero en la vista base son UNA tabla medida sobre el A-4 para todo el
roster, así que en los demás aviones la boca es una aproximación.

**La mejora (versión exacta):** medir la boca real de cada cañón en el modelo 3D, igual que hoy se miden
las puntas de ala.

1. **Modelos** (`tools/blender/modelos_aviones.py`): una lista `canones` por avión con el punto de cada boca
   en coordenadas del modelo (espejada si es par). Se guarda en la raíz como propiedad, igual que `rotores`.
2. **Medición** (`tools/blender/hornear.py`): en el mismo bucle que arma `tips`, proyectar cada boca con
   `al_cuadro(mw @ punto)` y escribir `bocas` en `tips.json`. No hace falta renderizar: conviene un modo
   que solo mida (saltear `bpy.ops.render.render`), así corre en minutos.
3. **Todas las hojas**: base, fina, ras (3 y 7), hoja 2, hoja 4 (cobra/mortal), hoja 9 (`rasvert`) y hoja 10
   (`esquive`), con las mismas fórmulas de pose que el horno.
4. **Salida**: un archivo generado aparte (por ejemplo `src/data/anclas_canon.js`: `[avion][vista][fila][col]`).
   **No** pasar por `armar_juego.py`, que rearma las hojas: un error ahí rehornea PNGs.
5. **Juego**: `render/plane.js` (`fogonazos`, `marcarBocas`) lee esa tabla por la clave del avión que se
   dibuja; sin entrada, cae a `BOCAS`.
6. **Verificar**: dibujar las bocas medidas sobre los cuadros reales de cada hoja antes de usarlas.

**Antes de medir**: la posición de los cañones de cada avión tiene que salir de una fuente. Hoy los docs solo
dicen DÓNDE para el A-4 ("uno en cada raíz alar", `docs/historia/ARMAMENTO_1982.md` §2). Dagger, Super
Étendard, Pucará, MB-339, T-34C y A109 están marcados ⚠ en `BOCAS`.

**Escuadrillas mezcladas**: la búsqueda es por la clave de cada avión dibujado (`bocasDe(key)`), nunca por el
elegido. Los compañeros (`flota`) hoy no tienen tipo de avión: el día que lo tengan, `render/squad.js` puede
pedir sus bocas con la misma función.

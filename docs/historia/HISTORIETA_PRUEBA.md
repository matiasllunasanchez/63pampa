# Historieta: página de prueba (13/12/2026)

El autor: "¿podemos utilizar el servicio para armar hojas de historieta?"; "la idea es contar las hojas de las misiones
del libro de vuelo en historietas".

## Cómo se arma
1. Cada cuadro se genera aparte con Retro Diffusion (RD Core, `rd_core__default`), pasando los retratos de los personajes
   como referencia: `node tools/rd_generar.mjs tools/lotes/<lote>.json` (la generación es asíncrona: el script espera la
   tarea; `--tarea <id> salida.png` baja una ya pedida sin volver a cobrar).
2. La página (grilla, globos, recuadros, título) la arma `tools/historieta_pagina.py <pagina.json> <salida.png>`.
   El texto no lo escribe el modelo: queda editable.

## La prueba 1 (`assets/source/historieta/prueba1/`)
Escena del tutorial (líneas 457–459, texto ya aprobado): Pichón y sus ideas para el cañón, el Turco que dice que no y afloja.
6 cuadros. 7 generaciones (una de más por un reintento del script antes de manejar lo asíncrono). Cuota del plan:
40 % → 39 %. Los dos personajes se sostienen en los seis cuadros. El recuadro "Fin de la primera etapa." es texto de prueba.

## Para las misiones del libro de vuelo
- Las reglas del libro siguen (src/data/libro_vuelo.js): SIN NOMBRES DE PERSONAS REALES; NO SE INVENTA TEXTO. La prosa
  aprobada de las hojas (contexto, plan, lo que pasó) va en los recuadros tal cual; un diálogo nuevo se propone y espera OK.
- Aviones, buques y lugares, los del hecho.

## Prueba 2: el Invincible en hojas horizontales (13/12/2026)

El autor: "hojas horizontales de historietas que cuenten el inicio y el fin del libro de vuelo del Invencible… la parte
historica… priorizando quitar texto y mostrar mas imagenes… la mejor disposicion de los cuadros para aprovechar el espacio
horizontal". En `assets/source/historieta/invincible/`: hoja 1 (el antes y el plan, R5_CONTEXTO) y hoja 2 (lo que pasó,
R5_LO_QUE_PASO), 1920×1080, cada una en dos disposiciones: A (mosaico, cuadros cerca de su proporción) y B (franjas de cine).
- Texto: solo fragmentos tal cual de la prosa aprobada y datos de la ficha (fecha, hora, base, nombres de buques).
- 17 generaciones (12 + 5 rehechas con los modelos del juego como referencia: con las láminas de línea salían un Super Étendard
  de doble deriva y A-4C de otro avión). Cuota del plan: 39 % → 36 %.
- Conclusión: la A rinde más. La B recorta demasiado (la franja final agranda los aviones hasta romperlos). Lo que sirve:
  generar cada cuadro YA en la proporción de su lugar en la hoja, y como referencia de aviones, los modelos del juego.

## El Invincible, final (13/12/2026): carpetas para insertar en código

El autor: "no vamos a poner los textos sobre las imagenes… solo generar las cuadriculas"; "antes de generar cada
cuadricula me vas a dar una descripcion… y yo te doy el ok"; "una carpeta con las cuadriculas y sus posiciones… numeradas,
y que cada numero tenga su descripcion". En `assets/source/historieta/invincible/final/hoja1_antes/` y `hoja2_lo_que_paso/`:
`NN.png` (ya al tamaño de su lugar en 1920×1080), `hoja.json` (rect, descripción aprobada, texto aprobado, fuente) y
`vista_previa.png` (sin texto). Disposición A (mosaico).
- MAQUETAS (`tools/historieta_maqueta.py`): los aviones del juego (sheet3 + cargas; seleccion_grande) pegados sobre un fondo,
  que RD redibuja (img2img, `input` + `strength` en `tools/rd_generar.mjs`). Con solo el prompt salían otros aviones. Con
  strength 0,6 el modelo todavía mueve cosas (puso la manguera del Hércules en el fuselaje); 0,42 respeta la maqueta.
  La tobera roja de los sprites se apaga (`sin_tobera`): el A-4C y el Super Étendard no tienen poscombustión.
- image_edit solo acepta hasta 256×256: no sirve para corregir estos cuadros.
- Correcciones del autor: el KC-130 carga con UNA manguera de la cápsula del ala (no del fuselaje); un solo Exocet y hacia
  adelante; "según los británicos" muestra el misil entrando al mar de punta Y el ataque a la Avenger sin acertar; los A-4C
  tienen que ser A-4C.
- Cuota del plan: 36 % → 34 %. H2·1 rehecho con la maqueta limpia (strength 0,45): misil legible, sin tobera roja.

## EN PAUSA (13/12/2026)

El autor: "Frenemos con esta idea por ahora. Me gusta bastante pero vamos a quemar todo el % de uso". Los cuadros que
fallaban sin vuelta: H2·1 (los A-4C de perfil siempre se ven pegados, o salen fantasmas) y H2·5 (el último intento
salió con aviones deformes: "esta completamente ROTO"). Con poco cambio sobre la maqueta, quedan como recortes; con
mucho, el servicio deforma los aviones. Los A-4C son los que peor salen; los buques, el Hércules y el Super Étendard
anduvieron. Cuota del plan: 41 % al empezar → 33 % al frenar. Las carpetas final/ quedan como están (H2·1 y H2·5 sin
resolver); las maquetas y los aviones de Blender (refs/blender/, `hornear.py --vista seleccion` con SEL_YAW/ELEV/ROLL)
quedan para retomar.

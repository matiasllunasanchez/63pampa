# Retratos en pixel art con Retro Diffusion — plan · 6/12/2026

*Autor: «Hay qe hacer casi todas de cero con otro estilo seguro, pruebas y definir».*

Estado (6/12/2026): **fase 1, primera prueba hecha.** Retro Diffusion conectado; plan **Creator** activo
hasta el 6/1/2027.

- **Prueba 1:** una cara neutra de cada uno de los 9 principales (Pichón, Turco, Tero, Puma, Gitano, Vasco,
  Mateo, Colorado, Chancha). RD Lite (`rd_lite__default`), 108×108 nativo, la cara vieja reducida a 64 px como
  `reference_images`, el estilo descrito con palabras en el prompt. En
  `assets/source/retratos/pixel/<personaje>/<personaje>_neutro_v1.png`; hoja comparativa en
  `assets/source/retratos/pixel/hoja_prueba1_nuevas_arriba_viejas_abajo.png`.
- **Gasto:** 9 imágenes → la cuota del plan pasó de 100 % a 99 % (`get_balance` redondea al entero).
- **El autor rechazó ese estilo** («bastante feo»). Quiere el de las caras de hoy: arcade de los 90
  (contorno oscuro grueso, sombreado con tramado, paleta corta), descrito con palabras, sin nombrar juego
  ni consola. Y el Tero **no** puede salir viejo ni deprimido: cansado pero atento.
- **Prueba 2:** Pichón y Tero en el estilo arcade con los tres modelos (Lite, Core y Pro), 6 imágenes.
  Hoja: `assets/source/retratos/pixel/hoja_prueba2_modelos.png`. Cuota: 98 %.
- **Autor sobre la prueba 2:** Core no mejora tanto y cuesta el doble; Pichón sale demasiado nene; Tero
  bien pero demasiado realista, perdió la caricatura. Mostró como dirección retratos arcade de los 90 muy
  caricaturizados (rasgos exagerados, sombreado marrón-rojizo en manchas). Se describen con palabras; esas
  imágenes NO se usan como referencia ni se nombran.
- **Prueba 4:** Pichón y Tero, caricatura fuerte, **sin** la cara vieja como referencia (la referencia los
  arrastraba al realismo), en Lite y en Core. Hoja: `assets/source/retratos/pixel/hoja_prueba4_caricatura.png`.
  Cuota: 97 %.
- **Elegido: RD Lite.** Core no vale el doble.
- **Problema:** describir el estilo con palabras no alcanza; la descripción del personaje arrastra el estilo
  (Pichón salía caricatura y Tero realista). Tampoco sirven las caras viejas como referencia: entre ellas
  ya tienen estilos distintos.
- **Solución en prueba (prueba 6):** un **ancla de estilo** = `pichon/pichon_neutro_v4_lite.png` como
  `reference_images` de todos, con «mismo estilo que la referencia, otra persona» + la descripción del
  personaje. Pichón y Tero salen con el mismo trazo, piel, sombreado y fondo. Hoja:
  `assets/source/retratos/pixel/hoja_prueba6_ancla.png`.
- **Autor sobre la prueba 6:** le gusta. Pide Pichón más chico en el cuadro (juventud) y pieles más
  claras y variadas por personaje: salían rojo-naranja. Causa: el prompt decía «warm brown and reddish skin»
  y el ancla tiene esa piel. Ahora: del ancla se copia solo el dibujo («do NOT copy its skin color») y la
  piel se dice por personaje.
- **Prueba 7:** pieles bien (Pichón clarito, Tero oliva natural), pero el fondo salió **blanco** en las dos y
  Pichón casi no se achicó. Hoja: `assets/source/retratos/pixel/hoja_prueba7_pieles.png`.
- **Ojo con el tamaño:** según su cabecera, `tools/install_retratos.py` recorta al contenido y reescala a
  108, así que achicar a Pichón dentro de la imagen se perdería al instalar.
- **Autor sobre la prueba 7:** Pichón quedó demasiado blanco («horrible»). Pide más rasgos de pibe y más
  detalle y sombras, como las caras del juego, que ve menos planas.
- **Dato medido:** las caras de RD a 108 tienen unos 53 colores; las del juego, unos 8000 (se hicieron
  grandes y se reducen). Por eso se ven más ricas.
- **Prueba 9:** Pichón generado a **216×216** en Lite (mismo precio que a 108) con sombreado detallado
  pedido en el prompt, y reducido a 108 (Lanczos, como el instalador). Más detalle, piel oliva-beige,
  cara más fina. Hoja: `assets/source/retratos/pixel/hoja_prueba9_detalle.png`.
- **Autor sobre la prueba 9:** bien, salvo que «se parece a un anime».
- **Prueba 10:** mismo método (216 → 108), pidiendo cómic occidental, «NOT anime»: nariz grande y redonda,
  ojos medianos sin brillos, cejas gruesas, mentón redondo. (a) piel amarillenta, descartada; (b) la
  mejor. Hoja: `assets/source/retratos/pixel/hoja_prueba10_sin_anime.png`.
- **Autor sobre la prueba 10:** «me sigue sin gustar, la (a) mejor».
- **Prueba 11:** a la (a) se le corrigió solo la piel, en local y sin costo (corrimiento de tono de los
  colores de piel: de amarillo a trigueño). Dos tonos: `pichon_neutro_v11e` (trigueña clara) y
  `v11f` (trigueña). Hoja: `assets/source/retratos/pixel/hoja_prueba11_piel_a.png`.
- **Límite práctico:** pasar como referencia una imagen de 216 px (≈10 KB en base64) falla al transcribirla;
  las anclas tienen que ser chicas (≈3 KB, 108 px con pocos colores).
- **El autor eligió** `tero/tero_neutro_v2_core` y `pichon/pichon_neutro_v3_lite`, con Pichón de ojos
  más chicos o un toque más real.
- **Prueba 12:** Pichón v3 (72 px, 24 colores, ≈2 KB) como referencia, Lite a 216 → 108, ojos chicos y
  proporciones más reales. `pichon_neutro_v12a` y `v12b`. Hoja (con Tero v2 core al lado):
  `assets/source/retratos/pixel/hoja_prueba12_pichon_ojos.png`.
- **Pichón aprobado: `pichon/pichon_neutro_v12b.png`** (base de Pichón y ancla de estilo junto con
  `tero/tero_neutro_v2_core.png`).
- **Prueba 13:** Turco con Pichón v12b como ancla (72 px, 24 colores), Lite a 216 → 108. Salió con
  fondo blanco: se pasó a gris en local (relleno desde las esquinas, sin costo) → `turco_neutro_v6ag` y
  `v6bg`. Hoja: `assets/source/retratos/pixel/hoja_prueba13_turco.png`.
- **Autor sobre la prueba 13:** «a los personajes les falta alma». Causa: se pedían caras neutras de
  frente (foto carnet). Nuevo criterio para las bases: el gesto propio de cada uno, cabeza a tres
  cuartos, mirada con intención, luz de costado y un objeto suyo si entra.
- **Prueba 14:** Turco con alma (media sonrisa, ceja levantada, mate en la mano, luz de la izquierda).
  `turco/turco_alma_v7a` y `v7b`. Hoja: `assets/source/retratos/pixel/hoja_prueba14_turco_alma.png`.
- **Prueba 15:** con `turco_alma_v7a` de referencia, para conservar el gesto y volver a meter los
  rasgos de la ficha. Mejoró el bigote ancho, el overol manchado, la piel más oscura y las cejas; la
  nariz sigue sin ser enorme y los ojos sin saltar. `turco/turco_alma_v8a` y `v8b`. Hoja:
  `assets/source/retratos/pixel/hoja_prueba15_turco_rasgos.png`.
- **Autor sobre la prueba 15:** el Turco quedó «completamente negro». Se aclaró la piel de la v8a en
  local, sin costo, en dos niveles: `turco_alma_v8ac` (+) y `v8ad` (++). La mano del mate quedó sin
  tocar (el mate tiene el mismo tono que la piel). Hoja: `hoja_prueba16_turco_piel.png`.
- **Prueba 17:** el autor eligió la piel ++. Tirada con `turco_alma_v8ad` de referencia y el tono de piel
  escrito (cara, orejas y mano iguales). La mano ya sale pareja. `turco/turco_alma_v9a` (mate en las dos
  manos) y `v9b` (tomando mate). Hoja: `assets/source/retratos/pixel/hoja_prueba17_turco_v9.png`.
- **Turco aprobado: `turco/turco_alma_v9b.png`** (base del Turco). Criterio «con alma» confirmado
  para todas las bases. Pichón (v12b, neutro) queda por rehacer con el mismo criterio.
- **Prueba 18:** Pichón con alma (tres cuartos, cejas de disculpa, casco en las manos). Por meter el
  casco salió de medio cuerpo: cara chica, sin pecas, parece de 12 años. No sirve como base.
  `pichon/pichon_alma_v13a` y `v13b`. Hoja: `assets/source/retratos/pixel/hoja_prueba18_pichon_alma.png`.
- **Autor sobre la prueba 18:** «demasiado niño, parece de 11; debe tener 17-18».
- **Prueba 19:** Pichón con v12b de referencia, sin casco, encuadre de cabeza y hombros como el Turco,
  «18 años, adulto joven, mandíbula marcada, nuez». Edad y encuadre bien, pecas de vuelta; el gesto
  salió más sonrisa tímida que disculpa. `pichon/pichon_alma_v14a` y `v14b`. Hoja:
  `assets/source/retratos/pixel/hoja_prueba19_pichon_18.png`.
- **Pichón aprobado: `pichon/pichon_alma_v14a.png`** (reemplaza a v12b como base de Pichón).
  Bases listas: Pichón (v14a) y Turco (v9b). Faltan Tero, Puma, Gitano, Vasco, Mateo, Colorado y Chancha.
- **Prueba 20:** Tero con alma, con `tero_neutro_v2_core` de referencia. `tero/tero_alma_v8a` y `v8b`.
  Salió triste otra vez (la ficha dice «cara triste», el autor no lo quiere deprimido). Hoja con los tres:
  `assets/source/retratos/pixel/hoja_prueba20_tero_y_elenco.png`.
- **Autor:** duda de que los tres tengan el mismo estilo. A ojo, no: Pichón limpio y claro, Turco cálido y
  con textura, Tero oscuro y realista. Causa: cada uno salió de una referencia distinta (Lite usa una sola).
- **Autor sobre la prueba 20:** «tres estilos diferentes, horrible». Pichón le resulta anime, el Turco
  de otro estudio, y el Tero deprimente y parecido a un personaje conocido de TV (prohibido por las reglas:
  ningún personaje puede parecerse a uno existente). **Pide un solo estilo, determinante, «como salidos
  del mismo estudio de animación»**, poco anime. Punto de partida: Pichón v14a (o el Turco v9b, pero no
  mezclados).
- **Plan:** adelantar la fase 2: `create_user_style` con el estilo elegido, y generar a todos con ese
  estilo fijo (no con una referencia distinta por personaje, que es lo que los separó).
- **Estilo elegido (autor):** primera opción el del **Turco v9b** («un intermedio más original»);
  segunda, el de Pichón v14a. El estilo propio (`create_user_style`) se arma desde el Turco v9b.
- **Fase 2 hecha (6/12): estilo propio creado.** `create_user_style` con el Turco v9b (72 px, 24 colores)
  como referencia de estilo. **id del estilo: `user__rasante_retratos_cf978039`** (nombre «Rasante
  retratos»). Crear el estilo no se cobró. Usa RD Pro: **US$0,18 por imagen**, hasta 256 px. Ya trae en
  la plantilla: cabeza y hombros, tres cuartos, luz de la izquierda, cómic arcade de los 90, poca
  caricatura, no anime, fondo gris; el prompt solo describe al personaje.
- **Prueba 21:** Pichón, Turco y Tero con el estilo propio, sin referencias por personaje, 216 → 108,
  2 de cada uno. Los seis salen de la misma mano. Tero cálido y atento, no triste. En
  `assets/source/retratos/pixel/estilo/`; hoja: `assets/source/retratos/pixel/hoja_prueba21_estilo_propio.png`.
- **Autor aprobó el estilo propio.** Prueba 22: Puma y Gitano (2 cada uno), Vasco, Mateo, Colorado y
  Chancha (1 cada uno). Hoja del elenco: `assets/source/retratos/pixel/hoja_prueba22_elenco.png`.
- **Referencias guardadas:** `assets/source/retratos/pixel/bases/` (cara base de cada uno a 108 y 216) y
  `bases/BASES.md` con el prompt exacto de cada personaje. Son propuestas hasta el OK del autor.
- **Pedido del autor (6/12):** una cara base para la Chancha y los demás pilotos, guardando sus
  referencias. Después, gestos y miniaturas **solo** de Tero, Pichón, Turco, Chancha, «Piloto 1» y
  «Piloto 2» (falta saber quiénes son). Y unas miniaturas de pilotos genéricos para el libro de vuelo.
- **Prueba 23:** bases de Cóndor, Norma y los 16 pilotos de avión, una cara cada uno, mismo estilo.
  Hoja: `assets/source/retratos/pixel/hoja_prueba23_pilotos.png`; caras y prompts en `bases/`.
  **Todas las bases del elenco están hechas** (27), pendientes del OK del autor.
- **Corrección sobre el gasto:** con el plan Creator los trabajos no cobran saldo (la lista de RD dice
  $0.000): consumen **cuota del plan**. Los US$ que se venían informando eran precios de lista. Lo que
  cuenta es el porcentaje: 100 % → 84 % con 50 imágenes en Lite y 32 en Pro (≈0,2 % por imagen en Pro).
  La cuota se renueva el 5/1/2027.
- **Fase 4 empezada (6/12): pack básico de gestos.** Cinco gestos por personaje además de la base:
  `sonrisa`, `preocupado`, `enojado`, `sorpresa`, `triste`. Método elegido por el autor: **sin
  referencia**, solo la descripción del personaje (sin el gesto de su base) + el gesto. Con la base como
  referencia (72 px) la persona salía idéntica pero borrosa y el gesto casi no cambiaba (prueba en
  `hoja_prueba24_gesto_metodo.png`).
- **Piel:** el autor pide que no se oscurezca. Se escribe «light/medium tan skin, NOT dark» en cada
  pedido, y después se empareja en local el brillo medio de la piel con el de la base (sin costo).
- **Tanda 1 hecha:** Tero, Pichón, Turco y Chancha, 20 caras en `assets/source/retratos/pixel/gestos/`
  (`<personaje>_<gesto>.png` a 108 y `_216.png`). Hoja: `hoja_pack_basico_1.png`.
- **Tanda 2 (pendiente):** 6 pilotos con casco (propuestos: Criollo, Pelado, Fino, Norteño, del Barro,
  Tano), 30 caras. Después se profundiza con Tero y Pichón.
- **Tanda 1 rechazada por el autor:** sin referencia cada gesto cambiaba a la persona (el Turco distinto
  en cada cara, Pichón cambiado, la Chancha enojada «un demonio» por la cara roja). Quedan en `gestos/`
  como descarte.
- **Método nuevo (6/12), con OK del autor:** `run_edit_tool` `image_edit` (RD Core, cobra cuota del plan)
  **sobre la cara base de 108** (24 colores, ~4–5 KB en base64), prompt «keep everything identical: …
  change ONLY his facial expression to …», con la piel, la ropa y el encuadre escritos. La persona se
  mantiene en los cinco gestos. Después, en local y sin costo: la piel se aclara hasta el brillo de la
  base (nunca se oscurece) y en el Turco la camisa vuelve al azul grisáceo de la base (fuera del fondo).
  Script: `tools/retratos_ajustar.py <personaje>…` (piel por HLS, camisa por tono de la base). Al Turco se le saca el mate.
- **Pack básico rehecho:** Tero, Pichón, Turco y Chancha, 20 caras (+1 prueba) en
  `assets/source/retratos/pixel/gestos_edit/`: `<personaje>_<gesto>.png` crudo de RD y `_aj.png`
  ajustado. Hoja: `hoja_pack_basico_edit.png`. OK del autor («Estamos bien», 6/12).
  - Tero: triste y preocupado contenidos, sin cara deprimente. La Chancha enojada es «harto», sin rojo.
  - **Bandera: siempre argentina** (celeste y blanca). En el Tero enojado RD la pintó roja y azul; se
    repintó a mano (el crudo quedó en `tero_enojado_bandera_mal.png`). Revisar la bandera en cada cara.
  - Turco preocupado: perdió la toalla y la piel quedó grisácea; si molesta, otra edición.
- **Radio (tutorial) y casco (6/12):** misma cadena de ediciones: primero una base nueva editando la
  base de siempre, después los cinco gestos editando esa base.
  - `radio/turco_radio_*`: auriculares sobre la gorra y tubo negro con cable en rulos, sin mate.
  - `radio/pichon_radio_*`: auriculares con micrófono.
  - `casco/tero_casco_*`: casco blanco con visor arriba y máscara colgando, dentro de la cabina (arco
    de la cúpula, cielo, tablero). La v1 salió sin cabina y con una bandera que no era argentina
    (`tero_casco_v1.png`); la v2 es la base. La sorpresa primera cambió el casco por antiparras y la
    cara (`tero_casco_sorpresa_v1_casco_mal.png`); se rehízo.
  - Ajuste local: `tools/retratos_ajustar.py turco_radio tero_casco` (camisa del Turco al azul
    grisáceo; en Tero con casco, la piel gris de RD vuelve a la saturación de la base, solo en la cara).
  - Hoja: `hoja_radio_casco.png` (usa los `_aj.png`). OK del autor (6/12).
- **Total hasta acá:** 104 generaciones + 41 ediciones (7 intentos rechazados o fallidos, no cuentan).
  Cuota del plan: 66 %.
- **Pendiente:** OK del autor al ancla; después los 7 restantes con la misma ancla, y decidir si
  `create_user_style` vale (usa la plantilla de RD Pro: costo por imagen sin verificar).

## El total

**570 caras, casi todas de cero** en el estilo nuevo: Pichón 75 · Turco 55 · Chancha 55 · Tero 60 ·
Gitano 35 · Puma 30 · Vasco 25 · Mateo 25 · Colorado 20 · Cóndor 15 · Norma 15 · 16 pilotos de avión × 10.
Una cara por imagen (no tiras de 5). Las caras actuales de Gemini quedan como **referencia de identidad**.

## Las cuatro fases

1. **Definir el estilo (con saldo suelto, US$5–10, no vence).** Solo Pichón. Variantes del dibujito
   clásico en pixel art: tamaño (64 / 96 / 128 px), contorno, paleta, cuánta caricatura. El autor elige
   una. Unas 30–50 imágenes.
2. **Fijar el estilo.** `create_user_style` con la imagen elegida, para que todo el elenco salga igual.
3. **Una base por personaje** (25 personajes, ~5 intentos cada uno ≈ 125 imágenes). El autor aprueba
   cada base antes de seguir. La base es la referencia de todas sus caras.
4. **Las caras**, derivadas de la base aprobada (`create_inference` con `reference_images` o
   `image_edit`), con la lista de emociones de cada uno (la de `PROMPTS_HOJAS_EMOCIONES.md`).
   570 + ~30 % de repeticiones ≈ 740.

**Total estimado: ~900 imágenes.** Con RD Core (US$0,10) o ediciones (US$0,12).

## Cómo pagarlo

- Fase 1 con **saldo suelto**.
- Fases 2–4 con **un plan mensual**: **Studio, un mes (US$60)** alcanza para todo; o **Creator
  (US$25)** y, si no alcanza, un segundo mes. Lo del plan se pierde a fin de mes: pagar recién con
  el estilo definido y el orden de trabajo armado. Cancelar al terminar.
- Antes de cada tanda: `estimate_inference_cost` (gratis).

## Reglas que siguen valiendo

- Cada personaje mantiene sus rasgos de `RETRATOS_CANON.md` (el bigote del Turco, las pecas de Pichón…).
- Los personajes no se parecen a ningún dibujito existente: el estilo se describe con palabras, sin
  nombrar dibujos ni personajes reales.
- Las variantes de fondo (gris, cabina, radio, hangar) se deciden en la fase 1.

## Instalados en el juego (6/12/2026)

Con OK del autor («guardá las imágenes en el juego para poder aplicarlas hoy»): `tools/retratos_pixel_instalar.py`
copia a `assets/portraits/` 151 retratos de Tero, Pichón, Turco y Chancha. Cada expresión del juego toma la más
cercana de las seis caras de su serie (la tabla `GESTO` del script). Radio → `radio/`, `tero_casco` → `casco/`,
`turco_hang_*` → la serie común, `turco_mate` → la base con mate. Siguen las viejas en `pichon_cab_*`,
`pichon_masc_*`, `chancha_cab_*` y `chancha_auriculares` (no hay serie nueva). Las 151 viejas quedaron
apartadas en `assets/source/retratos/viejos_2026-12-06/` para pruebas: volver atrás = copiarlas encima.
Después, `node tools/webp.js` (el juego en Electron lee los webp).

## Pilotos en vuelo y tutorial (6/12/2026, tarde)

- **Tero piloto:** el cuadro de la cara en vuelo (`data/gestos.js` CARA_PILOTO) y los modos sueltos
  (`data/pilotos_avion.js`, todos los aviones menos el Hércules) usan `tero_casco_<gesto>`. El autor: «mejor 2
  pilotos, Tero y Chancha». La radio ya usaba `tero_casco`.
- **Pilotos con casco descartados por ahora:** se hicieron las bases en cabina del Criollo, el Pelado y el Fino
  (`pilotos/*_cab_base.png`; la v1 del Criollo con antiparras quedó como descarte), sin gestos ni instalación.
- **Hecho e instalado (6/12, noche)** con `tools/rd_editar.mjs` (la imagen sale del archivo; clave `RD_API_KEY` en
  `.env`) y los lotes `tools/lotes/retratos_fase1.json` / `retratos_fase2.json`: 20 ediciones + 1 rehecha.
  - `radio2/turco_radio_*`: el Turco con HANDY en la mano, sin cable al auricular. Base + sonrisa, risa, aprueba,
    escucha, desconfiado, ceño (sin gritar), grito, preocupado: las caras que piden las frases del tutorial.
  - `radio2/pichon_radio_*`: explicando (33 frases), risa, alerta, pensativo, orgullo, corregido.
  - `chancha_cab/chancha_cab_*`: auriculares en la cabina del Hércules (interior verde, sin vidrio). Base +
    sonrisa, preocupado, concentrado, roto. El concentrado primero salió otra persona
    (`chancha_cab_concentrado_v1_otra_cara.png`); se rehízo.
  - `tools/retratos_pixel_instalar.py` (tabla `POR_NOMBRE`): 167 retratos en el juego; las viejas de
    `chancha_cab_*` y `chancha_auriculares` también quedaron apartadas en `viejos_2026-12-06/`. Siguen viejas:
    `pichon_cab_*` y `pichon_masc_*`.
  - Hoja: `hoja_tutorial_pilotos.png`. Cuota del plan: 60 %.
- **Aplicado (6/12, noche):** `data/tutorial.js` — 33 líneas cambiaron de cara según lo que dicen (las instrucciones
  del Turco pasan de `aprueba` a `escucha`, las advertencias a `desconfiado`, las de orgullo a `aprueba`; Pichón
  usa `orgullo`, `alerta`, `preocupado`, `explicando` donde corresponde). El texto no se tocó.
  `data/pilotos_avion.js`: la Chancha vuela los de transporte y multimotores (Hércules, Neptune, Learjet,
  Citation, Merlin, MU-2, Aerostar, Commander, Guaraní, Chinook, Skyvan); Tero el resto.
- **Cabina grande (6/12, noche):** el autor: «hacé otros 2 pilotos con cabina grande, la Chancha queda solo Chancha; los
  otros dos para el resto, de cara aleatoria», «del estilo argentino de la época». El Viejo y el de la Fábrica (de
  `bases/`), con overol oliva y parche argentino, en la cabina verde de avión grande (`cab_grande/`, lotes
  `tools/lotes/cabgrande_fase*.json`, 10 ediciones). En el juego: `piloto_<viejo|fabrica>_cab_<gesto>`.
  `data/pilotos_avion.js`: la Chancha solo en el Hércules; Neptune, Learjet, Citation, Merlin, MU-2, Aerostar,
  Commander, Guaraní, Chinook y Skyvan sortean uno de los dos por corrida (`pilotoDelAvion`, lo llama game.js con
  `run.t`). Tero sigue en el resto. Hoja: `hoja_cab_grande.png`. Cuota del plan: 58 %.
- **Todos al azar (6/12):** el autor: «estos dos aplicalos en todos de manera aleatoria excepto la Chancha». En los modos
  sueltos, todos los aviones sortean el Viejo o el de la Fábrica por corrida; el Hércules sigue con la Chancha. Tero con
  casco queda en la campaña y el tutorial (cuadro de la cara por nombre, `data/gestos.js`) y en la radio.

## Tutorial en caricatura + piruetas de Tero (6/12, noche)

El autor: "parece que se llevan mal… la idea es una dinamica graciosa"; "Pichon es un pibe vergonzoso, no creido, y
curioso; Turco es enojon gracioso, no enojon realmente"; "la idea de caricatura daba esas impresiones".

- `radio3/` (lote `tools/lotes/tutorial_caricatura*.json`): gestos exagerados. Pichon: ruborizado, verguenza, timido,
  pregunta, oops, explicando (calido, no sobrador). Turco: refunfuna (= ceno), ceja (= desconfiado), grito_comico
  (= grito), ojos_cielo, sonrisa_escondida, orgullo, carcajada, resoplido. Descartes en `radio3/descartes/`
  (entre ellos el Pichon "entusiasmado" que salio de 4 años).
- `radio4/` (lote `pichon_ojos.json`): Pichon rehecho desde su base pidiendo SUS ojos (iris oscuro), porque varias caras
  le cambiaban los ojos (blancos grandes o color piel): curioso, nervioso, preocupado, sorpresa (= alerta), pensativo
  (= duda, confundido), entusiasmado (= orgullo, que leia soberbio), corregido.
- `data/tutorial.js`: 46 lineas cambiaron de cara (texto intacto).
- Radio en vuelo (`core/voz.js`): Pichon y Turco hablan con la cara de auriculares (`*_radio_neutro`).
- Tero en vuelo: `tero_casco_pirueta` (aguanta las G durante `run.mv`), `_euforia` (al cerrar la pirueta),
  `_mareado` (dos piruetas en menos de 3 s). `data/gestos.js` GESTOS_EXTRA / GESTOS_ORDEN; `render/hud.js` gestoDeseado.
- Hoja: `hoja_tutorial_caricatura.png`. Cuota del plan al cerrar: 50 %.
- (despues) curioso y alerta rehechos con los ojos de la base: `radio4/pichon_radio_curioso` (= curioso_a, desde la base
  tocando solo cejas y boca) y `pichon_radio_alerta` (= alerta_d, desde curioso_a tocando solo la boca). Descartes: curioso_b,
  alerta_a (leia enojado), alerta_b (ojos blancos), alerta_c (fondo blanco), curioso_v1_ojos_blancos. Cuota: 48 %.

## Pozo de pilotos genericos (6/12, mas tarde)

El autor: "reutilicemos los pilotos existentes en el juego como ese de bigote y generemos 2 mas para utilizar de manera
aleatoria entre las misiones genericas y demas".
- Nuevos en cabina de caza (desde la base de Tero con casco, cambiando solo la cara): el FLACO y el TANO
  (`cab_caza/`, lotes `caza_bases.json` + `caza_gestos.json`; hoja `hoja_cab_caza.png`). En el juego: `piloto_{flaco,tano}_cab_*`.
- `data/pilotos_generales.js`: el pozo es CRIOLLO (el de bigote, `av_a4b_*`), VIEJO, FABRICA, FLACO y TANO. Salen las
  caras del elenco de la campaña que se usaban con otro apodo. Los usa el libro de vuelo (numerales y radio) y
  `data/pilotos_avion.js` (modos sueltos: uno por corrida; el Hercules sigue siendo la Chancha).
- Cuota del plan al cerrar: 46 %.

## Los 3 de los Skyhawk (6/12, mas tarde)

El autor: "generemos 3 mas", "3 para skyhawks eh". El CORDOBES, el CHAQUENO y el GALLEGO, en cabina de caza
(`cab_caza/`, hoja `hoja_pilotos_skyhawk.png`; en el juego `piloto_{cordobes,chaqueno,gallego}_cab_*`). El Gallego nacio en
cabina grande (`cab_grande/gallego_cab_*`, sin usar) y se paso a la de caza con la misma cara; descartes del Cordobes y el
Chaqueño v1 (se parecian al Flaco y al Tano) en `cab_caza/descartes/`.
- `data/pilotos_generales.js`: PILOTOS_SKYHAWK + `pilotosDe(key)`. Los A-4 (sky, a4c, a4q) sortean entre esos tres en los
  modos sueltos (`data/pilotos_avion.js`) y los numerales de las salidas del libro con A-4 salen de ahi (`game.js` libroRoster).
  Los demas aviones siguen con los cinco generales; el Hercules, la Chancha.
- Cuota del plan al cerrar: 41 %.

## ISAAC y URETA: los jugables del A-4C en EL INVINCIBLE (13/12)

Pedido del autor: "un pack de PILOTO ISAAC y piloto URETA solo para uso en mision de invencible", completos, en cabina y
con casco; "son los unicos dos jugables y se eligen de forma aleatoria al iniciar la mision siendo skyhawks".

- Referencias (cuadros hechos desde las fotos del autor): `cab_r5/ref/`.
- Bases: desde `cab_caza/cordobes_cab_base` cambiando la cara (lotes `r5_bases`, `r5_ureta_piel`). Las variantes `_a`
  (desde el cuadro, plano mas abierto) quedan aparte.
- Gestos (`r5_gestos`, `r5_isaac_preocupado`): neutro (=base), sonrisa, preocupado, ceno, roto, pirueta, euforia, mareado.
- En el juego: `isaac_casco_<gesto>` / `ureta_casco_<gesto>`; `CARA_PILOTO` y `GESTOS_EXTRA` (data/gestos.js), `jugables`
  en el A-4C de r5 (data/libro_vuelo.js) y el sorteo en `libroRoster` (game.js).

## FRANCISCO y COLLAVINO: los jugables del Super Étendard en EL INVINCIBLE (14/12)

Mismo camino que ISAAC y URETA, desde una foto en blanco y negro del autor:
- **Cuadros:** primero la versión en pista y el cuadro de escuadrilla, después pasados a color (`cab_se/ref/`).
- **Bases y gestos:**
  - las bases con casco salen del cuadro de escuadrilla (`tools/lotes/se_bases*.json`; a Francisco se le rehízo la base para que el visor quede levantado);
  - los 7 gestos, con `tools/lotes/se_gestos.json`.
- **Cielo:** las ediciones salieron con el cielo gris. Cada cara se pegó sobre la base solo en los píxeles que no son cielo; los crudos quedaron en `cab_se/crudos/`.
- **Tamaño:** salen de 256 y el instalador los baja a 108.
- **En el juego:** en la fila del Super Étendard (`libro_vuelo.js`) vuela siempre FRANCISCO (`jugables: ['FRANCISCO']`) y COLLAVINO es el que avisa por radio (`avisa`, game.js `avisaLibro`). Las caras, en `CARA_PILOTO` y `GESTOS_EXTRA` (`gestos.js`) y en `CARA_DE_RADIO` (`core/voz.js`).
- **Collavino rehecho (14/12):** el autor: "esta literalmente sentado sin agarrar nada". Base nueva con guantes y la mano en la palanca (`se_bases_collavino.json`, `se_gestos_collavino.json`); lo anterior, en `cab_se/descartes/`.

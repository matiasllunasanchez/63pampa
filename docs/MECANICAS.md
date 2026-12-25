# Mecánicas de RASANTE

Relevado el 16/12/2026 leyendo el código del árbol de trabajo, incluido lo que no está commiteado. **Nada de esto se probó jugando.** Los números salen del código (`data/tuning.js` y los archivos citados); lo que el código no deja confirmar va marcado *(no verificado)*.

Cada mecánica dice qué es, qué la dispara, qué cuesta, qué da, con qué se conecta y qué cambia por modo. Lleva además un **«¿Está justificada?»** con la misma vara que usó Matías para la velocidad:

- ¿Qué decisión concreta crea?
- ¿Qué gana y qué arriesga el jugador?
- ¿Alguien jugaría distinto si no existiera?

La nota es **justificada**, **débil** o **sin razón**.

> **Caso modelo, la velocidad.** Hoy da adrenalina, multiplica puntos y te lleva antes al punto B, y eso cambia poco: **débil**. El arreglo en curso lo está haciendo GENERAL y todavía no está leído acá: abajo del radar, la AMENAZA baja más rápido cuanto más rápido vas, y el rasante lo multiplica.

## Resumen de notas

**Débiles o sin razón hoy** (el detalle está en cada sección):

| Mecánica | Nota | Por qué, en una línea |
|---|---|---|
| Velocidad | débil | El diagnóstico de Matías; el arreglo de la AMENAZA está en curso (GENERAL). |
| LA CHANCHA | débil | Con `CH_SIEMPRE.ON = true` (`tuning.js:3189`) viene siempre que la pedís. Según la sección de vuelo, se saltea la barra, la espera y el costo de 1500 puntos. Con `FRENA` además frena a los enemigos mientras viene, así que sirve de refugio. |
| Nafta en PATRIA/CICLO | débil | La altura no cambia el gasto y la Chancha sale casi gratis: casi no presiona. |
| CONCENTRACIÓN / MOMENTUM | débil | En los modos sueltos cuesta 800 puntos y además lo que ganás adentro vale ×0,75 o ×0,5. Solo da margen para sobrevivir. La sección de puntos la califica justificada como contracara del turbo, así que las dos lecturas no coinciden. |
| Cuenta oculta `rasante_puntos` | sin razón | No se gasta en nada; solo sube al ranking TOTAL. |
| A-4C y A-4Q en PATRIA/CICLO | débil | Según los datos son un A-4B peor; lo único que justifica elegirlos es su tabla de ranking por avión. |
| Fallas al arrancar | débil | Se mandan solas al taller: no hay decisión. Las fallas que aparecen en vuelo sí la crean. |
| Aterrizaje en el pasillo | sin razón hoy | Está apagado: `ATERRIZAJE = false` (`game.js:6313`). |
| Lluvia | débil como mecánica | Es decisión tomada: una opción visual no puede ser una desventaja. |
| Piruetas | débil | Son unas 22, con efectos casi iguales. |
| Radar corto (Dagger, Mirage) | débil | — |
| VIENTOS PAZ | débil como juego | Buscado así: es para relajarse. |
| Dificultad | débil | No hay ranking separado por dificultad, así que FÁCIL rinde más puntos con menos riesgo. |

**Contradicciones para que decida Matías:**

- **Eyección.** Un comentario de `game.js:8161` dice que la eyección a pedido (Q+E / L1+R1) se sacó el 16/10 y pasó a decidirla el dado. Pero la sección de combate encuentra la eyección en el arrastre del choque (devuelve la pena y suma 2500), y la memoria del proyecto la da como vigente en la caída. No se verificó jugando cuál de las dos vale hoy.
- **"+1 s" del RASANTE.** El cartel lo promete, pero con la corrida actual la duración ya no depende de los segundos juntados.
- **El clímax de "3 pasadas"** que nombra `GOALS` es legado: hoy por defecto hay una sola pasada.
- **Turbo ×2.** Leyendo el código, el goteo de puntos con turbo daría ×4 y no ×2 *(no verificado)*.
- **`HIELO.RASANTE 60`** parece no usarse: `game.js` pasa 40 m fijo.

## Loops: causa → efecto

1. **Velocidad → nafta → Chancha → nafta** (la cadena del ejemplo de Matías). Más palanca o turbo da más velocidad, y con ella más esquive y más puntos. A cambio gasta más nafta (el turbo, ~2,4 veces el gasto base encima) y deja menos margen de roce. Con la nafta baja se llama a la Chancha y se repone. **Hueco:** con la Chancha siempre disponible y frenando al mundo, el costo del eslabón del medio casi desaparece.
2. **Bajo → puntos → poder RASANTE → sigilo.** Volar en la banda baja da puntos ×10 y mueve la aguja (×10 a ×40). Con 7 aciertos o más se gana el poder RASANTE: sigilo, distancia ×1,5, roces en cadena y ×1,5 contra el buque. Los aciertos de más dan escudos (máximo 3). El riesgo es tocar el agua, la sal en el parabrisas y, con ruta, más gasto de nafta.
3. **Alto → radar → AMENAZA → enemigos.** Arriba de 20 m se llena la barra del radar: vienen las alarmas, la AMENAZA sube y aparecen más enemigos. Arriba además pegan el viento, el hielo y las nubes (que lavan la sal). La salida es bajar, o tirar chafitas: borran las alarmas si bajás y engañan a los misiles de radar. **En curso:** la velocidad abajo del radar hará bajar la AMENAZA más rápido.
4. **Puntos = marcador y moneda** (PATRIA y CICLO). Los puntos pagan la Chancha (1500), el MOMENTUM (800), las chafitas (400) y el radar (300), y también la tienda de LAS ISLAS. La decisión de fondo es gastar para sobrevivir o guardar para el ranking.
5. **Golpe → esquive → escudo → integridad → relevo → −35 %.** El esquive sale de velocidad × pirueta, con tope de 75 %. Después vienen el escudo de chapa, la integridad y el relevo, que cobra el 35 % del puntaje. La eyección en el arrastre lo devuelve (ver la contradicción de arriba).
6. **Explosión cerca → esquirla → fallas → taller.** Volver con [R] cuesta 90 s sin esa vida, a cambio de recuperar un avión entero.
7. **Radar propio → Exocet.** Prender el radar te delata, pero sin él no hay Exocet. Es la única decisión de riesgo del Super Étendard.
8. **CICLO: apostar o asegurar.** Lo juntado en la pasada solo se cobra si cruzás el buque con vida.
9. **Distancia o buques → cartas.** Los km (o cada buque en CICLO) dan una carta, a elegir 1 de 3. El sesgo por avión hace que cada avión arme otra corrida.

**Huecos que salen de los loops:**

- La Chancha casi gratis rompe el loop 1, y por eso la velocidad y la nafta pesan poco.
- La cuenta `rasante_puntos` no cierra ningún loop.
- El MOMENTUM se paga dos veces: el costo de entrada y el ×0,75 o ×0,5 de lo que ganás adentro.
- Las fallas de arranque y las cartas pasivas no piden decisión: las primeras se resuelven solas y las cartas pasivas son siempre buenas.

---

## Vuelo y recursos

> Todo sale de leer el código (árbol de trabajo del 16/12, con cambios de otras sesiones sin commitear). **Nada de esto se probó jugando.** Los números de líneas pueden moverse. Lo marcado "(no verificado)" o "(cuenta mía)" no lo confirmé en el código o lo calculé yo a partir de las constantes.
>
> Rutas: todo bajo `src/`. "Modos sueltos" = POR LA PATRIA (`survival`) y CICLO DE MUERTE (`cycle`) (`game.js:425`).

### El GAS MODO (los cinco modos de la vertical)

- **Qué es:** cómo se maneja la altura y el gas. `VERT_MODOS = ['gas','fija','planeo','planeo_m','reg']` (`data/tuning.js:3015`): NORMAL (↑ empuja, al soltar cae), ESTABLE (sin gas, al soltar se queda a esa altura), SUAVE·CARGA / SUAVE·MANTENER (LT carga un "sostén" que dura 10 s, `VERT_SOSTEN.DURA_S`), REGULADOR (palanca de 0 a 100 % que manda la velocidad; la altura se maneja como en ESTABLE).
- **Default:** en la app es **REGULADOR**, y en producción no se puede cambiar: `cfg.vert` devuelve siempre `VERT_DEF` si es la app y no es DEV (`core/state.js:85-99`). En Node y en las pruebas es `'gas'` (NORMAL), porque los fixtures saben volar ese.
- **Diferencias por modo:** ninguna. El modo es global y no depende del modo de juego.
- **¿Está justificada?** (1) Para el jugador no crea ninguna decisión, porque en producción siempre es REGULADOR. (2) —. (3) No: NORMAL, ESTABLE y SUAVE solo los ve un dev. **Débil (como opción del jugador)**: hoy son modos de prueba. Mantenerlos tiene un costo: los fixtures vuelan en NORMAL y no en el modo que juega la gente.

### REGULADOR: la palanca, las cuatro zonas y el recalentamiento

- **Qué es:** una palanca continua de 0 a 1 que queda donde la dejás. RB/SHIFT la suben, LB/TAB la bajan, y también se mueve con el stick derecho vertical. De punta a punta tarda `BARRE_S` 1 s (`systems/flight.js:690-700`, `core/muescas.js:19`). Tiene cuatro zonas cortadas en 25/50/75 (`GAS_ZONAS`, `data/tuning.js:3065`):
  - **Velocidad por zona** `VEL [0.3, 0.5, 0.65, 0.8, 1.08]` sobre la velocidad de siempre, interpolada entre cortes (`core/muescas.js velMuesca`).
  - **Recarga del turbo por zona** `CARGA [1, 1, 0.5, 0.2, 0]`: en la zona 4 no recarga nunca.
  - **Turbo** solo desde la zona 3 (más de 50 %) (`turboEn`).
- **Qué cuesta:**
  - **Nafta:** el gasto va con la palanca. En ralentí se gasta el 30 % (`GASTO0 0.3`) y a fondo el 100 % (`flight.js:752`).
  - **Recalentamiento:** a partir del 90 % de palanca (`CALIENTA_DESDE`) el motor calienta. A los 6 s se corta: la palanca va a 0 y no sube hasta que enfría al 30 % (`REARMA`). Por debajo del 90 % enfría en 12 s (`flight.js:705-709`).
- **Freno:** frenar baja sola la palanca hasta el 20 % y, al soltar, vuelve a donde estaba (`flight.js:693-703`).
- **Con qué se conecta:** velocidad, turbo (zona y recarga), nafta, pérdida, esquive (lee la velocidad) y el sonido del motor (`motorSon`).
- **¿Está justificada?** (1) Ir rápido (más esquive, menos tiempo) o ir más despacio (gasta menos y recarga el turbo). Y no quedarse en la zona 4, porque recalienta. (2) Arriba del 50 % se gana el turbo disponible; arriba del 90 % se arriesga el corte del motor. (3) Sí: sin ella, la velocidad es fija. **Justificada en el código.** El trade-off está bien armado: la zona 4 es la más rápida, pero no recarga y recalienta. Si se siente o no (depende del juego, no verificado).

### Pérdida (stall)

- **Qué es:** solo en REGULADOR. Si la velocidad cae por debajo del 45 % de la de 100 % (`REGULADOR.PERDIDA`), `run.regPerdida` se prende: el avión pierde sustentación, planea hacia abajo y el stick arriba casi no lo sube (`SUBE_SIN 0.6 m/s`) (`flight.js:457`, `:194`, `:258-265`).
- **Mandos:** el control (costado y altura) muerde según la velocidad. En la pérdida responde al 45 % (`AUT_MIN`), llega al 100 % al 85 % de la velocidad (`AUT_LLENO`) y puede subir hasta 1,15 (`AUT_MAX`) (`flight.js:458-459`).
- **Qué lo dispara:** palanca muy baja (cuenta mía: con VEL0 0,3 y el corte de 25 % en 0,5, la pérdida arranca por debajo de ~19 % de palanca), trepar fuerte (la energía baja la velocidad) y el corte por recalentamiento.
- **¿Está justificada?** (1) No bajar demasiado el gas para ahorrar nafta o recargar el turbo. (2) Arriesga caer al agua. (3) Sí, porque le pone piso al "ahorro". **Justificada**: es el costo del extremo bajo de la palanca.

### Velocidad

- **Qué es:** `speedTarget` (`core/physics.js:76`). Parte de 62, crece con el tiempo de vuelo hasta 150, y se multiplica por:
  - la racha rasante,
  - el turbo ×1,5,
  - el after (hasta 5 escalones de +16 %),
  - el viento de frente,
  - la zona del REGULADOR,
  - la carga (soltar tanques o bombas da +7 a +20 %, `VEL_ARRASTRE_EXP`/`VEL_PESO_EXP`, `data/tuning.js:2538`),
  - las averías.

  Lo topa el Mach real de cada avión (`machMax`, `flight.js:420`). Picar suma velocidad y trepar la resta (`ENERGY_K`).
- **Qué da hoy, según el código:**
  - **Esquive:** la chance de que un disparo pase de largo es `(base + 0.25) × velU`, con tope 1,7 (`data/perfiles.js:66`, `core/esquive.js`, `systems/damage.js:83`). Para un A-4 da ~0,17 en zona 1, ~0,36 en zona 4 y ~0,53 con turbo (según el comentario del archivo).
  - **Puntos:** con turbo, ×2 (`TURBO_K`). Lo pasivo del vuelo, ×2 (`flight.js:903`).
  - **Llegar antes**, en distancia.
- **Qué cuesta:** el margen de roce se achica con la velocidad: 0,85 s lento y 0,18 s a fondo, ×0,55 con turbo (`scrapeLimit`, `core/physics.js:64`). Con REGULADOR, más nafta. La niebla corta el aviso en proporción (`FOG_FRAC`).
- **Diagnóstico del autor (caso modelo):** hoy la velocidad solo da adrenalina, multiplica puntos y te lleva antes al punto B; eso cambia poco → **débil**.
- **Arreglo en curso (GENERAL):** la AMENAZA baja más rápido con la velocidad bajo el radar (más rápido = perdés antes la alarma; el rasante multiplica). **En cambio (GENERAL), no lo leí.**
- **¿Está justificada?** (1) Hoy: ir rápido para esquivar más, o lento para tener más margen contra el agua y gastar menos. (2) Gana esquive y puntos; arriesga el roce. (3) Poco. **Débil** (el diagnóstico es del autor). Aparte: en el código la velocidad ya sube el esquive contra los disparos (12/12). Cuánto se nota eso jugando, depende del juego (no verificado).

### Turbo / poscombustión

- **Qué es:** multiplica la velocidad ×1,5 (`core/physics.js:80`). Tiene una carga propia `run.abCarga` (`AB_CARGA`, `data/tuning.js:3117`): llena dura 10 s de turbo y se recarga en 10 s sin usarlo, multiplicada por la zona del gas (`flight.js:332-364`).
- **Cuándo prende:** hace falta nafta mayor que 0, turbo sano (no roto por avería) y, en REGULADOR, palanca arriba del 50 %. Si se vació, vuelve a prender al soltar y apretar con cualquier carga (cambio del 16/12). Si no prende, avisa por qué: SIN NAFTA / ROTA / FALTA POTENCIA / SIN CARGA (`flight.js:353`).
- **Qué cuesta:**
  - **Nafta:** el extra es `base × (r³−1)`. Con r = 1,5 son ~2,4 veces el gasto base encima (`core/nafta.js:179`). En el tutorial, ×3 (`cfg.turboGastoX`).
  - **Roce:** el margen de roce queda ×0,55.
  - **La carga:** en la zona 4 no se repone.
- **Qué da:**
  - Velocidad, y con ella esquive.
  - Puntos ×2 (`TURBO_K`).
  - **Despegarse de misiles:** al prenderlo, cada misil guiado tira 75 % de chance de perderte (`BOOST_PIERDE`, `systems/collision.js:596`).
  - **After sostenido:** turbo y al ras (por debajo de 4,5 m) suben escalones cada 2 s, hasta 5 (`flight.js:383`, `AFTER_*`). Con el after entero, el Mirage y el Dagger pasan a Mach 1,30.
  - **Gratis con el poder RASANTE** puesto (`abGratis`).
- **¿Está justificada?** (1) Cuándo gastar 10 s de turbo (un misil encima, un duelo) contra guardarlo, y bajar el gas para recargar. (2) Gana el escape del misil y puntos dobles; arriesga el roce y la nafta. (3) Sí. **Justificada**: es la mecánica con más conexiones del área.

### Nafta

- **Cuándo existe:** `cfg.fuelOn` arranca apagado (tanque infinito, `core/state.js:106-110`). Se prende en:
  - los modos sueltos (`game.js:6398`),
  - el libro de vuelo (`cfgReal`, `data/libro_vuelo.js:115`, `fuelScale 0.065`),
  - algunas misiones de campaña (`data/missions.js:91`),
  - VIENTOS DEL ATLÁNTICO (`data/vientos.js:52`).
- **Dos cuentas:**
  - **Sin `ruta` (PATRIA, CICLO, LAS ISLAS):** el gasto es `FUEL_RATE 3.2 %/s × fase × gasK + extra del turbo`, ÷ `NAFTA_DURA 2`, × `fuelScale` (`flight.js:758-766`). En los modos sueltos no hay fases, así que **la altura no cambia el gasto** (cuenta mía a partir del código). Lo único que lo mueve es la palanca y el turbo.
    - PATRIA y CICLO: `fuelScale 0.25`. Cuenta mía: ~250 s a fondo sin turbo, bastante más en ralentí. El comentario de `modos_sueltos.js:110` dice "~2 min", pero es anterior a `NAFTA_DURA`.
    - LAS ISLAS: `0.1`.
  - **Con `ruta` (libro / campaña, `core/nafta.js`):** se mide en km: `km × fAltura × fCarga × turbo²`. Por altura (`ZONAS_GASTO`, `data/tuning.js:2498`): bajo 20 m ×1,5, entre 20 y 48 m ×1,25, arriba de 48 m ×1. Sostener el estado o poder rasante cobra la tarifa normal (`RAS_GASTO_F 1`).
- **Qué la baja además:**
  - cada pirueta cobra 1,5 % fijo (`FUEL_PIRUETA`, `systems/moves.js:71`),
  - los golpes blandos (onda expansiva, bandada) sacan 4 % (`systems/collision.js:64`),
  - la fauna, 3 % (`systems/fauna.js:238`).
- **Qué la repone:** los bidones +30 % (`collision.js:436`, solo con `fuelOn`), la Chancha y el aterrizaje en LAS ISLAS (`game.js:672`, la llena).
- **Excepción:** el Rescate del Belgrano tiene `naftaPiso`: la aguja nunca baja de 40 (`libro_vuelo.js:557`, `flight.js:771`).
- **¿Está justificada?** (1) Gas alto contra gas bajo, turbo sí o no, cuándo llamar a la Chancha, ir a buscar bidones. (2) Lo que se arriesga es caer. (3) Sí en el libro, donde con `ruta` la altura cambia el gasto. En PATRIA y CICLO pesa poco, porque la Chancha es gratis y está siempre (ver abajo). **Justificada en el libro / débil en los modos sueltos**: ahí falta un costo para reponerla (depende del juego, no verificado).

### Sin nafta = cae (nunca explota)

- **Qué es:** con el tanque seco el motor muere en todos los modos: no sostiene ni sube, el avión planea hacia abajo (`flight.js:183`, `:226-227`) y sale el cartel SIN NAFTA con la opción de eyectarse (Q+E / L1+R1). Recién al tocar el agua o el suelo cuenta como choque, y ahí entran el relevo o el final (`game.js:7509-7520`, `secoCayendo`). Lo muestra trompa abajo, con tos y flecha roja (`SECO_CAE`).
- **¿Está justificada?** (1) Eyectarse (te quedás con los puntos, `PENA_MUERTE` no cobra) o estirar el planeo. (2) Se juega la tajada del 35 % de puntos. (3) Sí. **Justificada**: es regla del autor (memoria) y da una decisión al final.

### Tanques externos (soltar)

- **Qué es:** los km extra que cuelgan de los pilones (+450 km cada uno, `TANQUE_EXTRA_KM`). Se sueltan primero los de ala (el par) y después el del centro (`core/nafta.js proximoPilon`). Al soltarlos el avión queda más liviano: hasta +20 % de velocidad, limpio del todo (`data/tuning.js:2527-2537`).
- **Como arma:** el tanque lleno daña como una bomba y explota depósitos y antiaéreos; el vacío saca 2 de vida o voltea lo que vuela (`TQ_*`, `:2553-2562`).
- **Qué cuesta:** si está lleno, tirás la nafta que tiene adentro.
- **¿Está justificada?** (1) Soltar lleno (velocidad y un arma fuerte, pero perdés alcance) o esperar a vaciarlos. (2) Gana velocidad y daño; pierde nafta. (3) Sí. **Justificada** (en el código; no verifiqué cuánto se usa en los modos sin `ruta`).

### Bidones

- **Qué es:** un pickup en el aire (o en tierra con `bidonSolo`) que da +30 % de tanque (`systems/collision.js:434-437`). Solo aparece con nafta activa (`systems/spawn.js:376`).
- **¿Está justificada?** (1) Desviarse para agarrarlo. (2) Arriesga meterse en la línea de otros obstáculos. (3) Poco, mientras la Chancha sea gratis. **Débil (depende del juego, no verificado).**

### LA CHANCHA (KC-130)

- **Cómo se pide:** con una tecla (la 5 según `systems/chancha.js:109`). Con `CH_SIEMPRE.ON = true` (`data/tuning.js:3187`) viene siempre: se saltean "ya la usaste", "todavía no" (`CH_MIN_T 240 s`), "fuera de zona", la barra (`CH_CHARGE 2000 pts`) **y el costo en puntos** de los modos sueltos (`COSTOS.chancha 1500`). Todo eso queda detrás de `!siempre` (`game.js:1593`, `chancha.js:126-140`). Si el poder RASANTE está puesto, lo corta (`game.js:1561-1563`).
- **Qué la frena del todo:**
  - avión sin sonda (`sonda: false`): Dagger, Mirage, Pampa, Pucará, MB-339, Neptune, ejecutivos, helicópteros (`data/planes.js:35…`; `game.js:1280`);
  - la falla "SONDA ROTA" (`falla('reabast') >= 3`);
  - misiones con `chancha:false`;
  - ARENA y PASADAS;
  - nafta apagada (`chancha.js:119-121`).
- **Flujo:**
  - Llega a los 10 s (`CH_ETA`; con ruta, 6 s; con el segundo KC-130 de los modos sueltos, la mitad).
  - La cita es a 48 m (`CH_ALT`), arriba del radar. Si estás bajo el radar, viene de costado a tu altura (`rasa`, `game.js:1582`).
  - Sosteniéndote 1,5 s en la caja (`CH_ENGANCHE`) quedás trabado y carga 6 %/s (`CH_RATE_TRABADO`).
  - La caja te acerca sola a la canasta (`CH_IMAN`). Se suelta con un toque de costado o abajo.
  - Se queda 30 s (`CH_WINDOW`). Conectado, el mundo avanza al 75 %.
  - En LAS ISLAS: sin costo, una cada 60 s (`game.js:1556`).
- **Riesgos:**
  - **Fallas de la sonda:** CARGA LENTA, SE DESENGANCHA, SONDA ROTA (`data/fallas.js:18`).
  - **El radar:** subir a 48 m te pone en zona de radar, pero con `CH_SIEMPRE.FRENA` el mundo se frena mientras viene y durante la cita. La barra de detección no carga, no salen oleadas nuevas de Sea Dart ni parejas nuevas de Harrier, y lo que ya está en el aire sigue (`flight.js:1077`, `tuning.js:3180-3186`).
- **¿Está justificada?** (1) Hoy casi ninguna: pedirla cuando baja la nafta. (2) **No cuesta nada**: es gratis, siempre disponible, y mientras dura el mundo deja de apretar. Hasta funciona como pausa contra el radar. (3) Poco. **Sin razón como decisión (hoy)**: se apagaron todos los costos (puntos, barra, espera, exposición). El diseño original decía que se paga "volando alto, lento y visible" (`tuning.js:542-545`), y `CH_SIEMPRE.FRENA` justamente borra eso.

### Altura, zona de radar, FUERA DE RADAR y alarma (estrellas)

- **Qué es:** el techo del radar está en `RADAR_ALT 20` (`data/tuning.js:169`); la misión lo puede correr con `techoRadar`.
  - **Arriba de 20 m:** carga la barra de detección. Tarda `cfg.detCargaS` (1,4 s de siempre; en los modos sueltos va de 5 s a 1,6 s según el nivel de la corrida, `DETECCION`, `game.js:545`).
  - **Abajo:** la barra se vacía en 0,9 s (`flight.js:1065-1082`).
  - **Barra llena:** suma una estrella o alarma (`est.sumar`), con tope de 4 (`EST_MAX`). Entre una alarma y la siguiente hay que esquivar 4 Sea Dart (`EST_SUBE_ESQ`).
  - **Perder una estrella:** 10 s seguidos bajo el techo (`EST_PERDER_S`), con 1,2 s de gracia para asomarte (`core/estrellas.js pasoEscondite`).
  - **Tu propio radar prendido te delata** aunque vueles al ras.
  - **En la corrida del poder rasante** el radar no te ve.
- **Qué da arriba:** se ve más lejos y, con ruta, se gasta menos nafta. Hay piruetas que necesitan altura. Hay una capa de nubes a 480 m (`ALTO`, `:2880`), y el techo es de 1.500 m.
- **¿Está justificada?** (1) Es el eje central: subir (ver, pelear, gastar menos) o quedarse abajo (escondido, pero con roce y más gasto). (2) Arriba arriesga alarma y misiles; abajo, el agua. (3) Sí. **Justificada.** **El decaimiento de la alarma está en cambio (GENERAL)**: va a depender de la velocidad. Lo de arriba describe el código de hoy.

### AMENAZA NV. (la oleada de los modos sueltos)

- **Qué es:** el indicador de dificultad que crece con los km. Sube un nivel cada 5 km (`OLEADA`), con el máximo en 50 km (`RAMPA.kmPleno`) (`data/modos_sueltos.js:46-56`; HUD `render/hud.js:1034`). La presión del spawn es `k(dificultad) × (1 + 2 × nivel) × alarma(estrellas)`: con alarma, un golpe de ×1,15 a ×1,7, +0,3 por cada estrella (`ALARMA`).
- **Qué la sube / baja:** el nivel solo sube con los km. La parte de alarma baja al perder estrellas (ver arriba). **En cambio (GENERAL):** el decaimiento con la velocidad; no lo leí.
- **¿Está justificada?** (1) Por sí sola, ninguna: es un reloj. Las decisiones están en la parte de la alarma. (2) —. (3) No. **Justificada como medidor, no como mecánica.**

### El haz del radar (25/12)

- El haz sale del buque: de adelante al ir, de atrás al escapar (`core/haz_radar.js`). La línea y el tinte siguen diciendo cuándo te ven.
- Con el buque hundido no hay haz **ni detección** (`flight.js`, `run.radarVisto`).

### Olas y columnas de agua: lo que se atraviesa (25/12)

- **La columna de agua del cañón y la de la bomba se atraviesan: no dañan.** La del cañón además sacude y corre el avión unos 3 m (`COLUMNA`, `core/cruce.js`). El agua se abre a los costados y moja el vidrio.
- **La ola común se abre a cañonazos** (`core/brecha.js`, `BRECHA`): 8 tiros seguidos al mismo lugar (menos de 1 s de ráfaga) abren un hueco de unos 12 m que dura 2 s. Por el hueco se pasa sin daño y empapado. La gigante no se abre, ni las olas de la corrida del poder RASANTE.
- **La ola que rozás** salpica desde la cresta; al vidrio llegan después unas gotas.
- **La ola gigante** mide 45 m (`OLA_GIGANTE.H`; eran 27 hasta el 25/12). Se dibuja a su altura real, la que choca, con cara, labio y lomo. Al subir se la ve desde arriba. Trepar de 4 a 46 m lleva 2,6 s; el cartel avisa entre 6 y 15 s antes, según la velocidad. Con el poder RASANTE la salta sola.
- **Al cruzar humo, polvo o nubes** queda un surco; es solo visual, y en LAS ISLAS está apagado.

### Roce con el agua, ALTURA BAJA y PELIGRO (el riesgo)

- **Qué es:** tocar el agua (o la tierra) gasta un margen de roce de `scrapeLimit`: 0,85 s lento → 0,18 s a fondo, ×0,55 con turbo (`core/physics.js:58-66`).
  - **Con chapa (INTEGRIDAD):** primero gasta el escudo y después la chapa. **En ESCUADRÓN:** agotar el margen mata (`flight.js:1005-1016`).
  - **Además:** frena la velocidad (×1,1/s, piso 34), sacude, corta la racha, el after y el aguante (`:1022-1024`).
  - **Recuperación:** al salir del agua, el margen se recupera a 0,35/s.
  - **Excepción:** el poder o el estado rasante es colchón y no roza.
  - **En la tierra de las islas:** tocar es chocar.
- **HUD:** ALTURA BAJA titila a 5 m o menos, rojo a 3 m o menos (`render/hud.js:3281`). El cartel PELIGRO está comentado (`game.js:13134`).
- **¿Está justificada?** (1) Cuánto bajar: la banda de 4,5 m es la que da el ×10 (fuera de mi área). (2) Arriesga la chapa y la racha. (3) Sí. **Justificada**: es el precio del rasante.

### Viento de altura y ráfagas

- **Viento de altura:** por capas, desde 80 m (nada) hasta 900 m (entero) (`VIENTO_ALTO`, `data/tuning.js:2937`; `systems/vientoAlto.js`):
  - de frente frena hasta −22 %,
  - de costado deriva 7 m/s,
  - correntadas que hunden 24 m/s,
  - turbulencia.

  Se multiplica por el clima: calmo 0,6, ventoso 1, tormenta 1,4.
- **Ráfagas de costado:** solo si la fase las declara (`RAFAGAS`, `:2913`). Al ras pegan al 25 %, enteras desde 60 m.
- **Viento viejo:** `windFactor` frena hasta −35 % arriba de 16 m, solo en tramos con `viento: true` (`flight.js:371-376`).
- **¿Está justificada?** (1) Le da a la altura un costo que no es el radar. (2) Arriesga perder velocidad y que te hunda. (3) Sí, porque castiga quedarse alto. **Justificada.**

### Salitre (sal en el parabrisas) y vidrio siliconado

- **Qué es:** volar bajo sobre el mar, con el aire a 6 °C o menos (`SAL_T`), junta una costra de sal que tapa la vista desde los bordes. Bajo 4,5 m pega entera; entre 4,5 y 9 m, menos (`SALITRE`, `data/tuning.js:2982`; `systems/salitre.js:10`). Se llena en 170 s y tapa como mucho el 80 % de la pantalla (`TAPA`).
- **Cómo se limpia:** adentro de la capa de nubes en 6 s; bajo la lluvia en 75 s.
- **La estampita SILICONADO** se gana solo eligiendo la carta (25/12), no por volar con sal.
- **Siliconado M-60:** es una carta (`data/upgrades.js:99`, banco suelto) que deja la sal en 0 para siempre (`siliconadoDe(pichon)`, `game.js:10011`).
- **¿Está justificada?** (1) Cada tanto subir a las nubes a lavar (te ven) o seguir medio ciego, o ganarse la carta. (2) Se arriesga la visión. (3) Sí, en corridas largas al ras. **Justificada** (aparece recién después de mucho rasante, así que en corridas cortas no pesa).

### Frío y hielo

- **Qué es:** la temperatura sale del cielo, la lluvia, la niebla y el sol, y baja 6,5 °C cada 1.000 m (`systems/frio.js tempPasillo`, `data/frio.js`).
  - **Hielo:** con 0 °C o menos y humedad (nube, lluvia, niebla) se junta hielo. Pesa hasta 8 m/s² hacia abajo (`HIELO.PESA`, `frio.js:31-33`).
  - **Cómo se va:** rasante sobre el mar, o por encima de las nubes (aire seco).
  - **Cañón:** a −5 °C o menos se traba antes y tira más lento.
  - **Turbulencia:** tormenta con frío.
  - **Arranque:** más fallas en el despegue si hace frío en la base.
  - **Perfil por avión** (`perfiles.js frio`).
- **Dato raro:** `data/frio.js` dice `HIELO.RASANTE: 60` m, pero `game.js:10007` pasa `rasante: y < 40` fijo. Parece que la constante no se usa (no verificado más allá de este grep).
- **¿Está justificada?** (1) Atravesar las nubes rápido o quedarse arriba o abajo. (2) Arriesga peso y el cañón trabado. (3) Sí, en cielos fríos. **Justificada.** Se conecta con el salitre: la nube que lava la sal es la misma que junta hielo. Buena tensión, si el jugador la ve (depende del juego, no verificado).

### Niebla

- **Qué es:** bancos que recortan la visión a una fracción del punto donde aparecen los obstáculos, con un piso en segundos (`FOG_FRAC`, `FOG_FLOOR`, `data/tuning.js:214-227`). El techo del banco está en 19 m, justo bajo el radar (20 m): queda una rendija de 1 m donde ves y no te pintan (`FOG_TOP`). Cuenta como humedad para el hielo. En los modos sueltos sale al azar (`ENTORNO.niebla 0.2`).
- **¿Está justificada?** (1) Volar a ciegas abajo o subir al radar para ver. (2) Arriesga chocar o que te detecten. (3) Sí. **Justificada** (la rendija de 1 m es muy fina, según su propio comentario).

### Lluvia y tormenta eléctrica

- **Lluvia:** es ambiente a propósito. No toca la detección ni la velocidad (`core/state.js` comentario de `rain`). Tiene efectos indirectos: baja la temperatura (`T_LLUVIA`), da humedad para el hielo, lava la sal despacio y, con lluvia fuerte, sube el viento de altura a "tormenta".
- **Tormenta eléctrica:** con el cielo `storm` hay turbulencia y rayos que pueden romper el radar propio o el altímetro por un rato (`TORMENTA_ELEC`, `data/tuning.js:2958`).
- **¿Está justificada?** Lluvia: **débil como mecánica propia**, y así está decidido (una opción no puede ser un handicap). Tormenta: **justificada** si se usa el radar o el altímetro (depende del juego, no verificado).

### Despegue

- **Carrera jugable (`core/despegue.js`):** se usa si la misión pide `despegueJugable`, en el tutorial, o fuera del libro con REGULADOR o en los modos sueltos (`game.js:6517`). Como REGULADOR es el default de la app, **casi todo lo que no es libro despega a mano** (cuenta mía a partir de la condición).
  - En REGULADOR la velocidad va hacia `SPD_MAX × gas`. Rota a 45 (`VR_REG`) con el stick arriba y la palanca en 60 % o más (`GAS_MIN_REG`).
  - Si se termina la pista, `sinPista`: lo suelta al vuelo como está (el agua hace el resto).
  - El control pasa a ser tuyo a los 8 m, o a los 3 s en el aire (`AIRE_MAX`).
- **Despegue automático:** rota a 0,69 s (`ROTA_AUTO`). Se usa en el libro: el libro despega automático, menos las misiones con `despegueJugable` (`libro_vuelo.js:522`).
- **En vuelo:** sin despegue, la palanca arranca en 70 % (`REGULADOR.ARRANCA`). En el relevo, como mínimo 40 % (`RELEVO`).
- **¿Está justificada?** (1) Dosificar gas y trompa. (2) Arriesga terminar en el agua. (3) Es habilidad, no estrategia. **Débil como decisión, justificada como enseñanza del gas** (depende del juego, no verificado).

### Aterrizaje

- **En el pasillo está apagado:** `const ATERRIZAJE = false` (`game.js:6313`, desde el 18/11). Al llegar a casa la misión cierra como VOLVISTE A SALVO (`:10099-10100`). La lógica de la corta final sigue escrita (`LAND_*`, `data/tuning.js:2589-2622`), pero no corre.
- **En LAS ISLAS sí está:** aterrizar en la BAM Malvinas (alineado ±35°, bajo, sin caer a más de 32 m/s) frena solo, llena la nafta, las bombas y las chafitas, y deja abrir la tienda desde la PAUSA (`game.js` `aterrizar`, 25/12).
- **¿Está justificada?** En el pasillo: **sin razón hoy**, porque está apagado. En las islas: **justificada** (es la única manera de reponer todo y comprar).

---

## Combate, riesgo y daño

> Todo esto sale de leer el código tal como está hoy en el árbol de trabajo (16/12). **No se verificó nada jugando.** Lo marcado "(no verificado)" no lo pude confirmar en el código. Rutas relativas a `src/`.

---

### La aguja (estado RASANTE / aguante)

- **Qué es:** el "juego de ritmo" de volar al ras. Una barrita negra va y viene; hay que dar un toque de gas cuando pasa por el sector azul.
- **Cómo se dispara:** 4 s de vuelo PERFECTO en la banda baja abren el estado (`AGU.CARGA`). Adentro, el avión queda clavado a la altura mientras le quede VENTANA (arranca en 3 s y se achica hasta 0,35 s). Cada acierto rellena la ventana, achica el sector (0,36 → 0,24) y acelera la aguja (1,5 → 2,1 vueltas/s). Pasados 8 aciertos (la "rodilla") la ventana se cierra mucho más rápido.
- **Qué cuesta:** atención. Tocar fuera del azul quema el 35 % de la ventana (`CASTIGO`): tres errores seguidos la vacían. Se sale limpio picando o con 1 s de gas apretado.
- **Qué da:** multiplicador de puntos x10 + 3 por acierto, con tope x40 (`mult`). Cada acierto prende una letra de R-A-S-A-N-T-E. Con 7 o más aciertos, cuando la racha se corta (por error, por salida o al llegar a 16) se **dispara solo** el poder RASANTE.
- **Con qué se conecta:** carga el poder RASANTE (lo explico abajo). Con el buque encarado a menos de 1200 m (`BL.VEDA_RAS_M`) la racha no carga y se corta sin dar el poder. En la etapa 1 del tutorial está apagada (`cfg.poderes === false`).
- **Por modo:** no encontré filtros por modo además de la veda y el tutorial. Si corre igual en LAS ISLAS o en VIENTOS, (no verificado).
- **Refs:** `core/aguante.js:29-200` (AGU, `mult` :131, `ventana` :145), `systems/aguante.js:86-161`, `systems/flight.js:842-900`.
- **¿Está justificada?** (1) Hay que decidir cuándo tocar y cuándo dejar pasar el azul para mirar el mundo. Eso compite con esquivar y disparar. (2) Si te sale, ganás hasta x40 y el poder; si errás, perdés la racha (no te morís). (3) Sí: sin la aguja, volar al ras sería quedarse abajo y listo. **Justificada:** es lo que convierte "volar bajo" en una habilidad, y además es el motor del poder.

### El poder RASANTE como minijuego (25/12, EN PRUEBA, sin aprobar)

- **Interruptor:** `RAS_JUEGO.ON` en `data/tuning.js`. Con `false` vuelve la corrida de esquive de abajo. Vale solo en el pasillo: ni en el tutorial ni en LAS ISLAS.
- **Qué es:** el avión vuela, esquiva, salta las olas y dispara solo, y nada lo toca. El jugador juega la aguja; de costado lo puede empujar.
- **Dura hasta que te equivocás:** sin tope de tiempo. Un error lo termina, salvo con la palabra congelada; un doble toque a menos de 0,15 s de acertar no cuenta. Acertar llena la palabra; sin tocar se apaga letra por letra (0,8 s, hasta 0,45 s) y vacía también termina. La aguja se apura con cada acierto (`VEL_K`, hasta `VEL_TOPE`). A 1200 m del buque devuelve el mando para que sueltes vos. **Al errar no desaparece de una:** la aguja queda clavada en rojo con una cruz donde tocaste, dice ERRASTE (o SE APAGÓ si se vació), y la palabra se parte y cae (`RAS_JUEGO.ROTO`); a los 0,65 s se va el poder. Al terminar, tirón hacia arriba y 1,8 s en que nada pega.
- **Piruetas solas (`RAS_JUEGO.PIR`):** cada acierto saca una (tonel, de canto, panza arriba), el centro una mayor (barril, doble tonel) y congelar, un triple con trepada; los esquives grandes también. No gastan combustible, no marean y no cuentan como del jugador. El avión se alinea solo con lo que puede bajar a tiros.
- **Congelar:** 3 aciertos seguidos en el centro de la zona (uno más cada vez) congelan la palabra 3,5 s: errar no cuesta y los puntos valen doble. Los aciertos de más con que se llenó la palabra lo arrancan congelado (0,5 s cada uno).
- **Las olas:** cuando el avión salta una, la aguja cambia de sentido.
- **Con un buque adelante** (1200 m) se termina solo, para que la bomba la tire el jugador.
- **Refs:** `core/ras_letras.js` (la regla), `systems/rasJuego.js` (el piloto), `systems/flight.js` (`pasoJuego`, `finJuego`).

### El poder RASANTE (la corrida de esquive)

- **Qué es:** con `RAS_LIBRE.ON = true` (lo que hay hoy) es una "corrida": el mar se llena de filas de fragatas y olas con una sola salida garantizada (`rasCorrida.patron`). El resorte te devuelve a 2,4 m y la cámara baja. Hay 4 niveles de dificultad que entran a los 0/8/18/30 s.
- **Cómo se dispara:** no se lanza a mano. Lo dispara la racha de la aguja con ≥7 aciertos (`flight.js:900`). La tecla 6 / **L3** solo lo **corta** (salida de emergencia, `rasante.toggle` → 'off'; `core/input.js:1165`).
- **Duración:** hasta que te pega algo sin escudo, o hasta `MAX_S` = 45 s (15 s en el tutorial). **Ojo:** con RAS_LIBRE los segundos que juntaste ya **no** fijan la duración. Solo cuentan para los escudos (ver abajo). El "+1s" que aparece por acierto (`flight.js:870`) hoy no compra segundos de corrida (inferido del código de `rasante.js:64-95`).
- **Escudos (`ras_escudos`):** 1 escudo por cada 3 aciertos por encima de 7: `floor((s-7)/3)`. Como la racha se corta en 16, el máximo es **3**. Cada escudo perdona un golpe (choque, ola, disparo) y da 1,5 s de gracia (`GRACIA`). Sin escudo, el golpe es normal (daño o muerte) y la corrida se apaga con el avión. La OLA GIGANTE no se perdona.
- **Roces y cadena:** pasar a ≤4 u de una fragata o por arriba de una ola es un ROCE. Encadenados a ≤2,5 s, pagan 100 × largo de la cadena, con tope x10 (`RAS_CORRIDA.ROCE_*`).
- **Qué más da:** SIGILO (al entrar, el radar enemigo pasa a 0, los misiles guiados pierden la guía y la placa AMENAZA se apaga), cañón automático (`AUTO_TIRO`) y la distancia rinde x1,5 hacia el objetivo (`KM_K`). Contra el buque: en los 2200 m previos deja de sembrar, cualquier altura sirve para soltar, el avión tira solo hacia arriba y la bomba paga x1,5 (`RAS_LIBRE.BUQUE`). La siembra se va adensando (+4 %/s, tope x2,2).
- **Qué cuesta:** la carga (la racha). Adentro no tiene costo: el riesgo es el mismo de siempre.
- **Con qué se conecta:** no convive con la Chancha (pedirla lo corta si `CH_SIEMPRE`; `game.js:1546-1568`). En `arena` y `pasadas` no existe. Con el Exocet pilotable no se dispara.
- **Refs:** `systems/rasante.js` (lanzar :64, aguanta :121), `systems/rasCorrida.js`, `data/tuning.js:897-964` (RAS_ASIST, RAS_LIBRE :910, RAS_CORRIDA :944), `systems/damage.js:111`, `game.js:8228` y `:10064/10294`.
- **¿Está justificada?** (1) Tenés que elegir entre cortar la racha en 7 (poder sin escudos) o estirarla hasta 10/13/16 (1 a 3 escudos, más riesgo). Adentro, la decisión es ir al roce o jugar seguro. (2) Ganás sigilo, distancia, roces y bono contra el buque; arriesgás lo mismo que fuera del poder. (3) Sí, por el sigilo y el bono del buque. **Justificada** como premio. **Débil** en un punto: los aciertos de más solo dan escudos, y el "+1s" le promete al jugador algo que ya no pasa.

### CONCENTRACIÓN / MOMENTUM (tecla 4, la cámara lenta del jugador)

- **Entrada (25/12):** el mundo no frena de golpe: baja de a poco en 1,5 s (`TEMPO_ENTRA_S`), y la segunda carga baja desde donde esté. El avión responde normal todo el tramo. Los misiles van con el reloj del mundo, también en LAS ISLAS (`core/carril_lento.js`).

- **Qué es:** parte el tiempo del mundo: el mundo va a x0,22 (común) o x0,10 (máxima, las dos cargas) y todo lo del avión —mando, piruetas, cámara— corre en segundos de verdad. El mando responde un 15 % / 25 % antes, con los mismos topes de velocidad (`TEMPO_MANO`). (25/12/2026)
- **Cómo se dispara:** tecla 4. La barra junta hasta **2 cargas**, que se llenan con **tiempo de vuelo** (no con puntos): 14 s por carga al nivel 0, bajando hasta 7 s con mejoras. Cada carga dura 4,8 s (nivel 0) y llega hasta 8 s. Un segundo toque con la otra carga lista las encadena (dura el doble; se ve sepia, "CONCENTRACIÓN MÁXIMA"). Otro toque lo corta y se pierde lo que se estaba gastando. Fuera del pasillo jugable no carga.
- **Qué cuesta:** en los modos sueltos (PATRIA, CICLO), 800 puntos por lanzarlo (`COSTOS.momentum`). Además, **los puntos que ganás adentro valen menos**: x0,75, y x0,5 en la máxima (`PUNTOS_K.CONC`, `game.js:13255`).
- **Qué da:** tiempo de reacción para esquivar, apuntar o acertar la ventana de suelta. El comentario de `BL.VENTANA` dice que el ralentí del clímax es a propósito "el MOMENTUM, que la use si quiere".
- **Lo que ve el piloto (25/12):** apenas la lanza y por 2 s, a mano, en tiza (`render/foco_piloto.js`), un círculo y el nombre de los tres enemigos más cercanos de adelante, con los segundos que le faltan al misil, los metros del Harrier o EN TU LÍNEA si vas a chocar (los puntos no se muestran). Mientras dura, el mundo suena más lejos y se oye al piloto: en la común, un reloj que se va frenando y, pasada la mitad de la barra, la respiración de a poco; en la máxima, de la respiración se pasa al latido (la entrada a la máxima es gradual, 2,8 s: mundo, sepia, estela y sonido juntos). La respiración y el latido se aceleran con el misil más cercano. El tablero entero se va de foco mientras dura y solo queda nítido, con más luz, lo que importa para sobrevivir (salud, combustible, cañón, altura, hielo, el radar que te ve y todo reloj en alarma o con una falla). La radio, el ambiente y las alarmas bajan y suenan más lentos (`FOCO_CONC`); queda entero lo que importa en ese momento: el misil que viene o, si no hay, el radar que te está viendo o la alarma del buque. En LAS ISLAS marca solo misiles y Harriers.
- **El cañón no frena tanto como el mundo (25/12):** las balas van a un cuarto de lo que frena todo lo demás (`CONC_BALA`), el gatillo responde en el cuadro y un tiro suelto no traba. En la máxima, los nombres en tiza se redibujan en hasta 10 blancos.
- **La mira se engancha (25/12, `core/enganche.js`):** en concentración, si la mira pasa cerca de un avión, helicóptero o pieza que el cañón puede bajar, se le pega y las balas van adonde va a estar. El círculo y el nombre de ese se borran. Cuando cae, pasa sola al siguiente cercano; se suelta llevando la mira lejos. A los misiles no se engancha: el cañón no los baja. El buque de la suelta queda como siempre.
- **Con qué se conecta:** no se lanza durante el lento del clímax (`blancoSys.lento()`). Muerte, relevo o clímax lo cortan, pero la carga sobrevive. La mejora del banco (nivel) acorta la recarga.
- **Por modo:** gratis fuera de los modos sueltos. En el tutorial hay una veda propia (`tutVeda('momentum')`).
- **Refs:** `systems/tempo.js`, `data/tuning.js:626-673` (TEMPO_SCALE 0,10, TEMPO_SUAVE 0,22, TEMPO_NIVELES), `game.js:7033-7039`, `data/tuning.js:446`.
- **¿Está justificada?** (1) Cuándo gastar una carga: ante un muro de misiles, en la suelta. (2) Ganás margen; perdés puntos (800 + entre 25 y 50 % de lo que hagas adentro). (3) Un jugador hábil probablemente no lo usaría: no da nada que no sea supervivencia, y encima resta. **Débil:** es un "botón de pánico" que cobra doble y no abre ninguna jugada nueva (depende del juego, no verificado).

### El lento automático del clímax (la suelta sobre el buque)

- **Qué es:** cuando una bomba ARMADA revienta en el casco, el mundo pasa a 1/3 hasta el cruce (`BL.LENTO`). En ese lento, el jugador tiene que tirar del morro para no llevarse los palos.
- **Nota de nombres:** en `GOALS` todavía dice `needsMomentum: true → el clímax de 3 pasadas` (`game.js:1351`). Hoy es legado: `systems/momentum.js` ya no existe, por defecto hay **1 pasada** (`BL.PASADAS: 1`) y una misión puede pedir más con `pasadas:` (la prueba t16 pide 3). El Exocet que pega lejos espera a `LENTO_EXO`.
- **Refs:** `data/blanco.js:75, 165-178`, `systems/blanco.js:407-435, 572`.
- **¿Está justificada?** (1) Solo una: el salto sobre el buque. (2) Si no saltás, te llevás los palos. (3) No cambia ninguna decisión de antes. **Justificada como cine**, no es una mecánica de decisión.

### Cañón

- **Qué es:** dos cañones que se turnan y convergen en la mira. Hay tres metrallas: común (9 tiros/s), PLATA (18) y ORO (31,5, que tarda 1 s en girar), que salen del banco.
- **Qué cuesta:** **calor**. No hay munición contada: no encontré contador de balas en el pasillo. Con la común aguanta ~3,1 s de ráfaga (`GUN_HEAT_SHOT 0,06`). Recalentado, se bloquea hasta bajar a 0,3. **Traba del tiro suelto:** soltar después de ≤2 tiros tiene un 12 % de chance de trabar, +10 % por cada suelto seguido, con tope 60 % (`TIRO_SUELTO`). Eso obliga a mantener el gatillo. El frío (LAS ISLAS) recarga más lento y traba solo.
- **Qué da:** derribos y piezas del buque (los sistemas se apuntan con la mira).
- **Con qué se conecta:** fallas del cañón (LEVE recalienta x1,5, MEDIA un solo cañón a media cadencia, TOTAL mudos), la bala perforante del banco (más daño, más calor), las maniobras (algunas no dejan disparar: `fire:false`) y el poder RASANTE (que lo hace tirar solo y sin calor).
- **Refs:** `data/tuning.js:436-459`, `systems/flight.js:1165-1278`.
- **¿Está justificada?** (1) Cuándo cortar la ráfaga y no hacer tiritos sueltos. (2) Ganás derribos y puntos; arriesgás quedarte trabado justo frente a un Harrier. (3) Sí. **Justificada.**

### Bomba: mira, suelta y espoleta

- **Cómo se usa:** con la mira levantada (RB / ↓ / clic derecho / F) se ve la caída y el gatillo suelta. Apretar el botón de bomba sin mira **no suelta nada** y muestra **SIN PREPARAR** durante 1,4 s (`SIN_PREP_S`, `flight.js:1305-1321`). La rueda de secundarios tiene "nada" como seguro.
- **Física:** es un tiro oblicuo (25/12): sale con la velocidad del avión, sin empuje propio hacia adelante (`BOMBA_ENVION` 0), y cae con `BOMBA_G` 22. Cargar el tiro la lanza un poco hacia arriba (`vyLanza`). Se suelta más cerca del buque que antes; el tiempo para soltar quedó parecido. La deriva lateral va a medias. "Frenar y tirar del morro" estira el tiro. La carga tipo granada (mantener = más lejos, `BOMBA_CARGA_*`) figura en tuning; si sigue activa con el esquema de mira + gatillo, (no verificado).
- **Contra el buque:** hay **espoleta**: menos de 0,5 s de caída (0,2 s con la Snakeye) y la bomba llega dormida. Altura ideal: 8–18 m; arriba de 20, el radar te ve. La ventana de suelta dura 0,85–2 s puros, y la misión le suma holgura según la dificultad (`HOLGURA`: tutorial 75 … experto 0). La cuenta 3-2-1 avisa.
- **Las bombas** (`data/bombas.js`):
  - **MK-17** (500 kg): detona entre 10 y 50 % aun bien tirada (frustración a propósito, histórico), con 3 fallidas seguidas máximo; holgura x0,5; se traba al soltar el 12 % de las veces. Es la de la campaña hasta M7.
  - **BRP-250:** detona siempre; si no pega en la zona de máquinas, hacen falta dos; holgura x1,4; se traba el 6 %. Es la de la campaña desde M7, y la de pruebas y ciclo.
  - **MK-82 SNAKEYE** (frenada): arma a los 0,2 s (se puede soltar bajo), detona del 90 al 100 %, hace menos daño y tiene holgura x0,8. **Solo en los modos sueltos, como carta del banco.**
- **Recarga:** fuera de la suelta, 1 bomba cada 7 s (`mslCada`). En LAS ISLAS es un casteo de 40 s. En la suelta son por pasada.
- **Peso:** cada bomba suma arrastre (+0,1) y kilos; soltarla acelera.
- **Refs:** `data/tuning.js:100-157`, `data/blanco.js:57-162`, `data/bombas.js`, `systems/flight.js:1281-1326`, `game.js:7815-7850`.
- **¿Está justificada?** (1) A qué altura y en qué momento soltar: alto arma pero te ve el radar; bajo es seguro pero la bomba llega dormida. (2) Ganás el hundimiento (3000) o la avería (600); arriesgás el radar y los palos. (3) Sí, es el núcleo. **Justificada.** La diferencia entre MK-17 y BRP no es una decisión del jugador en campaña (la pone la fecha): es dificultad histórica.

### La cámara de la bomba y la bomba trabada (25/12)

- **La cámara** (`render/caida_bomba.js`, `BOMBA_CAMARA`) queda alta y a un costado, y deja ver la curva entera. No persigue a la bomba. Es solo dibujo.
- **Trabada:** el disco muestra la bomba con una cruz roja y la chapa BOMBA TRABADA; al soltarse, BOMBA DESTRABADA. La carta se llama DESTRABAR.
- **Si morís con la bomba en el aire,** la bomba sigue y cuenta; si con eso hundís el buque con el último avión, es victoria.

### Errar la bomba

- **Qué pasa:** errar **nunca rompe el avión** (`erroSuelta`, `game.js:8100`, guardas en `onDeath`). Sale "¡LE ERRASTE!", fundido, y entra el **siguiente de la fila** a 2200 m del buque (`BL.FILA_M`) con su bomba. Si no queda nadie, derrota. En CICLO, una bomba que no pegó pero pasó cerca paga 250, pasarle por encima 300 y una armada que no estalló 400 (`PTS_CERCA/PASADA/FALLA`). Al errar, los Harriers que te seguían se despejan.
- **¿Está justificada?** Le da peso a cada pasada sin castigo doble. **Justificada.**

### Secundarios (rueda) y tanques

- **Rueda:** tanque / bomba / exocet / nada (`game.js:1835`). Solo ofrece lo que el avión lleva. En el mando y el HOTAS el botón solo abre el círculo: hay que mantenerlo y señalar (stick derecho, o el hat); un toque corto lo cierra sin cambiar nada (25/12).
- **Tanques:** dan nafta, pesan y frenan (arrastre +0,1). **Soltarlos** aliviana el avión y además funciona como **señuelo**: cada misil guiado en el aire se va contra el tanque más cercano y pagan 150 (`SENUELO_TQ`, `tuning.js:1308`). Si el tanque toca el agua antes, el misil pasa de largo.
- **¿Está justificada?** (1) Soltarlos ya (velocidad + salvarte de un misil) o guardar la nafta. (2) Ganás velocidad o esquivar un misil; perdés alcance. (3) Sí. **Justificada.**

### EXOCET (Super Étendard)

- **Cómo:** para lanzarlo hay que **ubicar el blanco con el radar propio** (o tener el buque a la vista); si no, sale "EXOCET SIN BLANCO / PRENDÉ EL RADAR EN LA ZONA AZUL". Fuera de rango aparece "EXOCET FUERA DE ALCANCE… SE SUELTA A 55 KM" (`strings.js:692`). Con el buque a tiro entra primero **EL PULSO** (un combo de teclas), después la cinemática, y el jugador **pilotea el misil**: x2 de velocidad, rozaolas, aguanta 5 disparos y vuela 30 s sin blanco (`EXO_PIL`). Cualquier parte del casco paga entero.
- **Por modo:** en el libro de vuelo, el Super Étendard tiene una sola vida y el último Exocet. En CICLO, el `supere` lo lleva (`game.js:598`). En LAS ISLAS manda el alcance, sin eco.
- **Refs:** `game.js:3815, 4266-4280, 7832-7838`, `data/tuning.js:2700-2713`.
- **¿Está justificada?** (1) Subir a prender el radar (te delata) para poder lanzar. (2) Ganás un golpe seguro y lejano; arriesgás las alarmas. (3) Sí. **Justificada.**

### Radar propio

- **Quién:** Super Étendard (Agave), Neptune (lejano, delata más, falla el 30 %), y Dagger y Mirage (radar corto).
- **Cómo:** solo ve por encima de **22 m**, o sea arriba del radar enemigo (20). La carga dura ~4 s y se recarga en ~25 s. **Te delata** (+0,45/s a la barra del radar enemigo). Detecta después de 1 s más 1,2 s; marca el blanco 12 s y también los Harrier y los otros buques. Cuesta 300 puntos en los modos sueltos.
- **Refs:** `data/radar_propio.js:12-79`, `core/radarPropio.js`.
- **¿Está justificada?** (1) Mirar es dejarse mirar: subir y emitir, o volar a ciegas. (2) Ganás saber dónde está todo y habilitar el Exocet; arriesgás estrellas. (3) Para el Super Étendard, sí. Para el Dagger y el Mirage, que no lanzan Exocet, el beneficio es solo marcar lo cercano. **Justificada** en el Super Étendard y el Neptune; **débil** en el Dagger y el Mirage (depende del juego, no verificado).

### Chafitas (chaff + bengala)

- **Cómo:** tecla H / ◯. Hay 2 cargas (de 1 a 4). Cada cartucho tira aluminio y **una bengala**.
- **A quién engaña:** el aluminio, a los guiados por radar (**Sea Dart y Sea Wolf**; no al **Sea Cat**, que guía un operador a ojo). La bengala, al **Sidewinder** de frente o de cola. Alcance: 160 u; la nube dura 4 s. Un misil engañado **explota en la nube el 50 %** de las veces (si está a menos de 8 u te sacude, con daño suave de 0,35) o se abre de costado. Paga 150 por misil.
- **Borra alarmas:** si te estaban viendo al soltar y **bajás del radar dentro de 4 s** (`borraAlarmas`).
- **Qué cuesta:** frena el avión un 15 % de golpe. En los modos sueltos, 400 puntos. En campaña hay que ganar la carta primero. Una explosión cerca puede tirar el dado de la esquirla (fallas).
- **Refs:** `core/chapitas.js`, `data/tuning.js:1360-1400`, `game.js:1893-1925`.
- **¿Está justificada?** (1) Cuándo gastarla y si después bajás a esconderte. (2) Salvás el avión y borrás estrellas; perdés velocidad. (3) Sí. **Justificada.**

### Maniobras, combos y esquive

- **Qué es:** más de 20 piruetas de 3–4 toques (`data/moves.js:67-166`). Durante la maniobra el control se pierde salvo un eje (`steer`). Las `tight` encogen el perfil de choque, y el roce con estilo paga **250 en vez de 75** (`collision.js:490`). Mortal + ↓↓ = picada (`MORTAL_PICADA`). La cobra y el mortal frenan. **El turbo sigue prendido en todas** si ya venías con él, y se corta en las dos cobras (25/12).
- **Esquive** (`core/esquive.js`, `data/perfiles.js:50-72`): la chance de que un disparo que te alcanzó pase de largo. Base: (esquive del avión + 0,25) × velocidad relativa (tope 1,7), multiplicada por (1 + 2 × bono de la pirueta), con **tope de 75 %**. Rolar con Q/E da hasta 0,3 de bono. Los aviones pesados aprovechan el 60 % del bono. Solo vale contra disparos y misiles, no contra choques.
- **Sidewinder:** **cualquier pirueta lo pierde** (`AIM9.COLA_SIEMPRE`).
- **¿Está justificada?** (1) Gastar control a cambio de esquive o roce. (2) Ganás esquive y puntos de estilo; arriesgás chocar sin mando. (3) Sí para tonel, mortal, barril y derrape (bono 0,35–0,5). **Débil** el catálogo: hay unas 22 con efectos casi iguales (varias con bono 0,1–0,15, como climb, dive, popup y mask) y no está claro por qué elegir una sobre otra (depende del juego, no verificado).

### Amenazas y qué mecánica obligan

| Amenaza | Qué la resuelve |
|---|---|
| **Sea Harrier + Sidewinder** (AIM-9, térmico, de cola o de frente) | pirueta (lo pierde siempre), bengala, tanques de señuelo, cañón |
| **Sea Dart** (radar, de lejos; tope de 6 en el aire) | volar bajo 20 m (`RADAR_ALT`), chafitas. Los últimos 0,6 s vuela sin guía (`RADAR_DART.SOLO`, `collision.js`): va derecho a donde estabas, así que un cambio de carril justo ahí lo hace pasar de largo; si no te movés, pega |
| **Sea Wolf** (alrededor del buque de la suelta, 600 u, una salva cada 0,6 s) | quiebre lateral en el tramo ciego (95 u), chafitas, cambiar de piloto con misiles en el aire |
| **Sea Cat** (operador a ojo) | las chafitas **no** sirven; queda el esquive y la maniobra (no verificado más allá de `porRadar`) |
| **AA / metralla del buque** (34 de daño) | esquive, escudo de chapa, sacar sistemas con el cañón |
| **Helicópteros** (2 de vida) | cañón (no verificado qué arma tienen) |
| **Radiosonda** (globo que sube y deriva, reemplaza a los globos de barrera, que están ocultos con `GLOBOS_OCULTOS`) | esquivarla (`tuning.js`, `RADIOSONDA`; desde el 25/12 la caja nunca arranca pegada al agua). Tiene estampita (`est:radiosonda`). Si choca y mata, no está verificado |

### Daño: salud, escudo de chapa y escalones

- **Integridad 100** y un **escudo de chapa** que para 30 puntos. Se recarga si pasás 1,2 s sin daño y tarda 3 s en llenarse (`core/damage.js:127`).
- **Daño por causa:** AA 34, ráfaga de caza 22, misil 45, onda de bomba 50, Aden 12… Todo lo que **no** está en la tabla (choques) **mata siempre** (`isFatal`).
- **Tres modelos** (`DMG_MODES`), que se eligen en OPCIONES:
  - **squad:** un toque y caés, salvo los golpes livianos (Aden 20, popa 34) que comen salud.
  - **integ:** escalones a 75/50/25 que quitan velocidad y agilidad; con <50 se va el turbo, y con <25 las piruetas.
  - **visual:** como integ, pero el avión vuela siempre igual.
- El roce con el agua gasta escudo y después chapa. Debajo de `AVERIA_HUMO` sale humo.
- **Refs:** `core/damage.js`, `systems/damage.js:97-160`.
- **¿Está justificada?** (1) Retirarse a recargar el escudo o seguir apretando. (2) Pocas, salvo en integ, donde perder el turbo cambia cómo se vuela. (3) Sí. **Justificada**, aunque el modo **visual** quita la consecuencia.

### Fallas del avión (+ esquirla)

- **Solo en POR LA PATRIA y CICLO** (`data/fallas.js`). Cada avión sale con su tirada por sistema: reabastecimiento 15 %, bombas 10 %, cañón 5 %, altímetro 3 %, escaladas según el avión y el frío. Hay grado LEVE/MEDIA/TOTAL y como máximo 2 fallas por avión.
- **Efectos verificados:**
  - Bombas: no salen el 25/50/100 % de las veces.
  - Cañón: recalienta / un solo cañón / mudos.
  - Reabastecimiento: la Chancha carga al 60/35/0 %, y con TOTAL no viene.
  - Altímetro: tiembla, atrasa o muere (efecto en el HUD, no verificado en detalle).
- **Esquirla:** una explosión cerca tiene un 25 % de chance de dañar un sistema o subirle un grado (`ESQUIRLA`, `game.js:966-975`).
- **¿Está justificada?** (1) Volar el avión roto o mandarlo al taller (ver abajo). (2) Arriesgás no poder soltar la bomba en la pasada clave. (3) Sí. **Justificada.**

### Taller, [R] a la base y EN REPARACIÓN

- **Al despegar,** los fallados se van solos al taller y la escuadrilla sale con los sanos; si todos están fallados, sale el menos roto. En el HUD aparecen las lengüetas **CON FALLAS** (en rojo) y **EN REPARACIÓN** (en ámbar) (`FALLA_ALERTA`).
- **[R]** manda al que vuela a la base y **[SHIFT+R]** a todos los fallados. Vuelven **reparados y llenos a los 90 s** (`BASE_T`). Mientras tanto **no son vidas**: si cae el último, se pierden. El último avión no se puede mandar.
- **Cartas del banco:** taller liviano (LEVES y MEDIAS de hasta 3 aviones), pesado (la TOTAL de uno) y "vuelta" (vuelven ya).
- **Refs:** `game.js:736-750, 860-955`.
- **¿Está justificada?** (1) Cambiar vidas presentes por aviones sanos dentro de 90 s. (2) Es una apuesta real. **Justificada.**

### Relevo

- Al caer, si queda escuadrilla, entra el siguiente. Pasa por un embudo único (`onDeath`, `game.js:8240-8330`) con gracia durante el relevo. Si venía atrás un numeral, el relevo sale de él.
- **Campaña:** el líder no revienta, vuelve averiado (es el guion).
- **Libro de vuelo:** los Skyhawk y el Super Étendard tienen **una sola vida**: `squad: 1`, los compañeros los vuela la máquina y no son vidas (`data/libro_vuelo.js:24-27, 487`).
- **¿Está justificada?** La escuadrilla es la barra de vida. **Justificada.**

### PENA_MUERTE

- Perder un avión y seguir jugando cuesta **el 35 % del puntaje** (`tuning.js:3152`, `game.js:8313`). Eyectarse lo evita (ver abajo). No vi filtro por modo en esa línea; si corre también en campaña, (no verificado).
- **¿Está justificada?** (1) Le da una razón a la eyección y hace que morir duela en los modos de puntaje. **Justificada.**

### Eyección

- **En el arrastre tras un choque:** Q+E / L1+R1 / ←+→ sostenidas 0,35 s → paracaídas, **+2500** y **te devuelve la pena** (`ARRASTRE.EYEC_*`, `game.js:7977-8010`).
- **Sin nafta** (todos los modos) **y a pedido en LAS ISLAS:** sostener `EYECCION_T` o el pad (◄ arma, ▲ eyecta). En LAS ISLAS el premio depende de la zona donde saltaste (`EYECCION_PREMIO`).
- **Derribado por misil o bala fuera de campaña/libro:** la eyección **es del dado** (70 %, `DERRIBO.P_EYECTA`). El comentario de `game.js:8161` dice que la eyección a pedido en la caída en llamas "se fue el 16/10". **Esto contradice la memoria** ("Q+E en la caída, PATRIA siempre"): en el código actual solo vi eyección a pedido en el arrastre, sin nafta y en LAS ISLAS.
- **¿Está justificada?** **Justificada** en el arrastre: hay un reflejo y un premio claros. Cuando te derriban de un disparo, el jugador no decide nada: **sin razón como mecánica** (es presentación).

### Derribo por causa

- **Choque:** el avión se arrastra, rebota y revienta al frenar (`ARRASTRE`).
- **Misil o bala fuera de campaña:** se tira un dado. Explota en el aire el 65 % (misil) o el 25 % (bala); si no, cae en llamas ~2 s (`CAIDA`) y revienta al tocar. Después puede estallar en el aire (45 %). En campaña y libro va por guion.
- **¿Está justificada?** No crea decisiones; le da lectura a "qué te mató" (también la caja roja con la causa en cada relevo). **Presentación, no mecánica.** La única ventana jugable sería eyectarse en la caída, y hoy no existe.

---

**Resumen de huecos:** MOMENTUM (cobra doble y no abre jugada), el "+1s" del poder RASANTE (ya no compra duración), el radar corto del Dagger y el Mirage, el catálogo de piruetas con efectos casi iguales, y la falta de eyección a pedido al ser derribado.

---

> **Todo lo de esta sección sale de leer el código (árbol de trabajo del 16/12, sin commitear incluido). Nada se probó jugando.** Los números son los de `src/data/*.js`; lo que no pude confirmar va marcado *(no verificado)*. Los veredictos de "¿Está justificada?" juzgan lo que hace el código; donde depende de cómo se siente, lo digo.

## Puntos y progresión

### El puntaje de la corrida (`run.score`)
- **Qué es:** el número único de la corrida. Todo lo que suma pasa por un setter que lo multiplica por `run.puntosK` (`src/core/run.js:241-255`); lo que resta va derecho.
- **Con qué se conecta:** es a la vez **marcador** (ranking, récord), **moneda** (costos de uso en PATRIA/CICLO, tienda de LAS ISLAS) y **carga de la Chancha** (2000 puntos llenan la barra, `CH_CHARGE`, `src/data/tuning.js:546`, `src/systems/chancha.js:174-178`).
- **¿Está justificada?** Que el mismo número sea marcador y moneda crea la decisión de fondo de los modos sueltos: gastar para sobrevivir o guardar para el ranking. **justificada**. Ojo: el banco suelto ya NO depende de puntos (va por km), así que la moneda solo pesa en los costos de uso y en la tienda.

### Goteo pasivo por altura (el ×10 al ras)
- **Qué da:** 12 puntos/s × multiplicador de altura, ×2 con turbo (`src/systems/flight.js:904-905`). Multiplicador: ≤4,5 m ×10, ≤9 m ×5, ≤16 m ×2, más alto ×1 (`multOf`, `src/core/util.js:23`; `BANDA_ALT`, `src/data/tuning.js:43`). Con el AGUANTE activo manda `agu.multAguante()` (`flight.js:901`).
- **Con qué se conecta:** la banda del ×10 es la misma que carga el poder RASANTE y abre el aguante (`tuning.js:25-43`). En VIENTOS no corre (lo reemplaza `puntosVientos`).
- **¿Está justificada?** Decisión: volar pegado al agua (riesgo de tocarla y morir) contra volar cómodo a ×1. Se gana 10 veces más por arriesgar. Sin esto nadie volaría al ras salvo para el radar. **justificada**: es el núcleo del juego.

### Turbo como multiplicador (`TURBO_K = 2`)
- **Qué da:** con la poscombustión prendida, todo lo que se suma vale ×2 (`src/data/tuning.js:1979`, `src/game.js:13255`). Leyendo el código, el goteo pasivo ya tiene su propio ×2 con turbo y además pasa por `puntosK`, así que **parecería quedar ×4** *(no verificado en juego; el comentario de `tuning.js:1977` dice que lo pasivo no se multiplica, y el de `game.js:13255` dice que sí)*.
- **¿Está justificada?** Decisión: ir más rápido (más difícil esquivar, gasta la carga del AB y nafta) a cambio de puntos dobles. **justificada** si el turbo cuesta de verdad *(depende del juego, no verificado)*; si el ×4 del goteo es real, puede volverse "turbo siempre" y perder la decisión.

### Concentración (MOMENTUM) resta puntos (`PUNTOS_K.CONC = [0,75; 0,5]`)
- **Qué da:** lo ganado en cámara lenta vale ×0,75 (nivel 1) o ×0,5 (máximo) (`tuning.js:446`, `game.js:13255`).
- **¿Está justificada?** Decisión: usar la ayuda y cobrar menos, o pelearla en tiempo real. Es la contracara exacta del turbo. **justificada**.

### Roces, piruetas, fauna y acciones sueltas
| Acción | Puntos | Dónde |
|---|---|---|
| Roce de obstáculo | 75 (250 si estás en pirueta) | `src/systems/collision.js:490` |
| Roce de la ráfaga del buque | 50 | `src/game.js:10286` |
| Roce en la corrida del poder RASANTE | 100 × cadena (hasta ×10, encadenar en 2,5 s) | `RAS_CORRIDA`, `tuning.js:945`; `game.js:10304` |
| Soldado pisado al ras | 120 × multiplicador | `collision.js:124` |
| Esquivar misil de tierra / Sea Dart / AIM-9 / Aden | 75 / 150 / 150 / 60 | `collision.js:831, 655, 715, 679` |
| Hacer que un AIM-9 choque | 400 por misil | `tuning.js:2780` |
| Derribo aéreo (helo / jet / otro) | 300 / 250 / 150 (+100 con misil) | `collision.js:893, 998` |
| Sea Harrier: ahuyentar / derribar / aguantarlo | 1500 / 6000 / 900 | `CAZA_PTS`, `tuning.js:1826` |
| Buque hundido / avería | 3000 / 600 | `src/data/blanco.js:193-194` |
- **¿Está justificada?** Los roces (×3 en pirueta) son la mejor decisión de esta lista: acercarse a lo que mata para cobrar. Los derribos y esquives premian lo que igual tenés que hacer para no morir. **justificada** en conjunto. El roce de la ráfaga (+50) es chico y no cambia nada (**débil**).
- *(no verificado)* el "AGUA −25" que pide el pedido: no encontré ninguna resta de 25 por tocar agua en el código.

### PENA_MUERTE y la eyección
- **Qué es:** si te bajan y la partida sigue, perdés el 35 % del puntaje (`PENA_MUERTE.PARTE`, `tuning.js:3152`; se cobra en `game.js:8313-8315`). Si te eyectás a pedido con relevo disponible, perdés el avión pero no los puntos (`game.js:7432-7440`). Si te eyectás mientras el avión se arrastra (Q+E / L1+R1 sostenido 0,35 s), sumás 2500 y te devuelven la tajada (`ARRASTRE.EYEC_T/EYEC_PTS`, `tuning.js:2717`; `game.js:7990-8010`).
- **En LAS ISLAS:** eyectarse da 0 en zona británica, 500 en zona neutral y 1500 en zona argentina (`EYECCION_PREMIO`, `src/data/islas_teatro.js:139`).
- **¿Está justificada?** Decisión: tirar un avión dañado a tiempo (perdés una vida, salvás los puntos) contra estirarlo. La eyección del arrastre es más reflejo que decisión: siempre conviene. **justificada** la pena. La eyección del arrastre es **débil** como decisión, pero tiene sentido como premio a la habilidad.

### Lo que cuesta usar (PATRIA y CICLO)
- **Qué es:** en los modos sueltos, usar ciertas cosas descuenta puntos: Chancha 1500, MOMENTUM 800, radar propio 300, chafitas 400 (`COSTOS`, `src/data/modos_sueltos.js:113-118`; `alcanza`/`cobrar`, `game.js:972-996`). Si no te alcanza, no sale. Las cartas +1 CHANCHA y RADAR DE GUARDIA lo hacen gratis.
- **¿Está justificada?** Decisión directa: gastar en sobrevivir o guardar para el ranking. El que va por el ranking juega distinto. **justificada**.

### La cuenta oculta (`rasante_puntos`)
- **Qué es:** en cada cuadro, todo lo que sube `run.score` se suma a un total de la instalación guardado en localStorage (`game.js:2336-2347`, llamado en `game.js:13137`). No se suma en las corridas de herramienta (`S.test`), y por eso tampoco en VIENTOS ni en LAS ISLAS (`sinRastro`, `game.js:2729`).
- **Qué da hoy:** solo se sube a la tabla TOTAL de Steam (`game.js:2450`). No se gasta en nada. El comentario lo presenta como "la plata del sistema que viene (desbloquear aviones)".
- **¿Está justificada?** Hoy no crea ninguna decisión: nadie juega distinto. **sin razón (todavía)**: es una reserva para un sistema futuro.

### Rankings y récords
- **Steam:** cuatro familias de tabla, todas con "la mejor marca": `TOTAL`, `MISION_<id>`, `MISION_<id>_<avion>` y `AVION_<avion>`. VIENTOS no sube a `AVION_` (`src/systems/ranking.js:1-99`). Hay tablas para r1–r6, PATRIA, CICLO, VIENTOS DESTREZA (ambas / solo atravesar / solo disparos) y VIENTOS PAZ. Antes de subir se descarta lo imposible: menos de 20 s, más de 400 pts/s o más de 50 M (`RANK`, `ranking.js:24-29`). Solo con el build de Steam y Steam abierto.
- **Récords locales:** `rasante_frontal_best` solo en POR LA PATRIA (`game.js:8154`), y `rasante_vientos_best_<tabla>` en VIENTOS (`game.js:2432-2435`).
- **¿Está justificada?** Es la meta de los modos sin fin. Que haya tabla por avión es lo único que le da motivo a elegir un avión peor (ver Perfiles). **justificada**.

### El banco suelto (cartas de PATRIA y CICLO)
- **Qué es:** un roguelike por corrida. Arrancás sin nada (metralla común, cinta corta, una MK-17) y elegís 1 carta de 3 (`BANCO_N`). Las cartas duran la corrida (`src/data/banco_suelto.js:1-20`).
- **Cuándo:** en PATRIA, cada 6 km (`BANCO_KM`); el perfil del avión puede cambiarlo: 5 km para los livianos, 8 km para el Super Étendard (`src/data/perfiles.js`). En CICLO, una por buque que dejás atrás con vida, acertado o errado (`game.js:7302-7303`). Se abre recién en un momento seguro, con el mundo en pausa (`bancoSeguro`, `game.js:627-636`). Al abrirse, el avión recarga bombas y chafitas (`game.js:641-643`).
- **Qué hay** (`banco_suelto.js:46-200`), por grupo:
  - **Armas:** METRALLA plata/oro, CINTA, CAÑÓN (solo para aviones sin cañón), BALA PERFORANTE I/II (+50 % / ×2), BRP-250, SNAKEYE, ESPOLETAS I/II, SOPORTE MÚLTIPLE I/II (+1 bomba cada uno, suma peso), EXOCET (solo Super Étendard y fuera del CICLO).
  - **Defensa:** CHAFITAS 1–4, REPUESTO (+1 cada 25 s), DENSAS (×1,5), CHAPA REFORZADA I/II (recarga del escudo ×2/×3), RELEVO VETERANO (×2), REPARACIÓN, AVIÓN AMIGO, KIT DE SUPERVIVENCIA (el eyectado vuelve a los 40 s).
  - **Taller:** SILICONA, TALLER LIVIANO, TALLER PESADO, DESATASCAR, VUELTA RÁPIDA, MUNICIÓN.
  - **Alcance:** TANQUES DE ALA, +1 CHANCHA, SEGUNDO KC-130 (la Chancha llega a la mitad del tiempo y carga ×1,6).
  - **Poderes:** CONCENTRACIÓN I–III, POSCOMBUSTIÓN LARGA I–III (18/26/35 s), ENCENDIDO RÁPIDO I–III (6/3/1 s), RASANTE FINO (banda ×1,4), RADAR DE GUARDIA.
  - **Inteligencia:** RADAR DE PUERTO ARGENTINO, NEPTUNE, TRACKER (alarma baja ×2), GUERRA ELECTRÓNICA (detección ×1,5 más lenta), BARRIDO DE MIRAGE (5 km sin Harriers nuevos), FÉNIX, ATAQUE COORDINADO (defensas ×0,6), CONOCER EL TERRENO (roce de tierra ×1,8), ITB (Exocet de tierra, solo en CICLO).
  - **Piruetas:** las 13 del banco del Pichón.
- **Reglas:** `requiere` (las mejoras de un ítem salen recién con el ítem), `pide` (las de uso solo aparecen si sirven), y no se ofrece lo que tu avión no puede llevar (`ofertaSuelta`, `banco_suelto.js:228-252`). El perfil sesga el sorteo: el A-4 ve más armas y taller, el Super Étendard más inteligencia.
- **Efectos:** `aplicarCarta` y `libretaEnRun` (`game.js:719-785`). Revisé que cada factor (`trackerK`, `detK`, `defK`, `terrenoK`, `relevoK`, `escudoK`, `potencia`, `chafK`, `kc130`, `mirageHasta`) se lea en otro sistema, pero no que el efecto se sienta.
- **¿Está justificada?** Elegir 1 de 3 es decisión real, y el sesgo por avión hace que cada avión arme otra corrida. **justificada** como sistema. Por carta:
  - **justificadas:** SOPORTE MÚLTIPLE (más bombas contra más peso y menos tanques, por `COLGADO_MAX`), TANQUES DE ALA, EXOCET, ITB, BARRIDO DE MIRAGE, AVIÓN AMIGO, REPARACIÓN y TALLER (dependen del estado de la corrida).
  - **débiles:** las pasivas sin costo (CHAPA, PERFORANTE, TRACKER, GUERRA ELECTRÓNICA, COORDINADO, TERRENO, VETERANO, RASANTE FINO, CONCENTRACIÓN). Son siempre buenas; la única decisión es "cuál de las tres", no "si conviene". Las escaleras de POSCOMBUSTIÓN tienen 6 cartas para dos números: diluyen la oferta *(depende del juego, no verificado)*.
  - **sin razón posible:** ESCUADRÓN FÉNIX ("desvía la próxima oleada"): `run.fenix` se lee en `flight.js`, pero no verifiqué qué hace.

### La tienda de LAS ISLAS
- **Qué es:** aterrizás en la pista de la BAM Malvinas (alineado ±35°, a menos de 3 m, bajando a menos de 32 m/s), el avión frena solo y, desde la PAUSA, se abre la tienda. En Puerto Argentino abre siempre; en otro lado la opción va en gris y dice dónde. La oferta cambia cada 12 km volados (`TIENDA_ROTA_KM`) y lo que no te alcanza va en gris: hasta 5 cartas del banco suelto con precio (`TIENDA_N`, `abrirTienda`, `game.js:670-676`; `src/data/islas_teatro.js:128-141`). Aterrizar también recarga nafta, bombas y chafitas.
- **Precios** (`precioDe`, `banco_suelto.js:255-262`): armas 1500, defensa 1200, alcance 1300, poderes 2000, piruetas 1000, taller 1000, inteligencia 1800. Las mejoras de un ítem cuestan ×1,6 y las de uso ×0,7, redondeado a 100.
- **¿Está justificada?** Decisión: volver a la base (tiempo, aterrizaje difícil) para convertir puntos en poder, o seguir cazando. **justificada**. Lo que gastás no baja ningún ranking, porque LAS ISLAS no sube puntos.

### El banco del Pichón (campaña EL CUADERNO DE MATEO, hoy bloqueada)
- **Qué es:** entre misión y misión se ofrecen las primeras cartas no aprendidas del orden causal: M1 ninguna, M2 una sin elegir, desde M3 una de dos, y M10 ninguna (`ofertaTrasMision`, `src/data/upgrades.js:190-196`). El banco tiene 23 cartas (`ORDEN`, `upgrades.js:120-122`): 13 piruetas, 4 chafitas, 2 metrallas, 2 cintas, la BRP con fecha (desde M7) y la silicona. Quedan muchas sin aprender por partida, a propósito. En campaña solo salen las piruetas aprendidas (`moveAllowed`). La BRP se puede apagar en OPCIONES → MEJORAS DEL PICHÓN (`APAGABLES`).
- **Hangar de cargas:** desde M3 se elige entre 2 tanques + bomba, 3 bombas, 1 bomba, o bomba de ala + centro (`CARGAS_ELEGIBLES`, `src/data/cargas.js`). Más bombas significa menos alcance sin Chancha.
- **¿Está justificada?** No se puede juzgar jugando: `CAMPANA_BLOQUEADA = true` (`src/data/libro_vuelo.js:37`). En el código la decisión (una de dos, sabiendo que quedan cartas afuera) es **justificada**. Hoy es **sin uso** para el jugador.

### Configuraciones = cargas por avión
- **Qué es:** cada avión tiene su carga propia fuera de la campaña: Dagger "India" (3 tanques + 2 bombas), Super Étendard Exocet + tanque, Hércules 12×250 kg o 6×500 kg (`CARGA_PROPIA`, `cargas.js`). El resto vuela 2 tanques + bomba (`CARGA_BASE`). Tope de 3 cosas colgadas (`COLGADO_MAX`, `game.js:605-613`). En PATRIA/CICLO la carga crece con cartas (TANQUES, SOPORTE, EXOCET).
- **¿Está justificada?** Decisión alcance contra fuego, sobre todo en aviones sin sonda (Dagger). **justificada**. La idea de "prender y apagar" cada configuración ganada solo existe para la BRP.

### Álbum y cartas
- **Qué es:** colección (temas, cartas, aviones, buques, misiones, fauna; `src/data/album.js:229`). Se destapa al elegir una carta, cumplir una misión, eyectarse, etc. No encontré que cambie nada del juego.
- **¿Está justificada?** Es meta y contexto histórico, no mecánica. Como mecánica es **sin efecto en el juego** (y no tiene por qué tenerlo).

### Escuadrilla = vidas, y relevo
- **Qué es:** cada avión de la escuadrilla es una vida. Al caer uno entra el siguiente (`canRelevo = lives > 1`, `src/core/squad.js:30`). Cuántos tenés lo pone la dificultad.
- **Volver a la base [R]:** el que vuela se va al taller (deja de ser vida) y vuelve sano y lleno a los 90 s (`BASE_T`, `src/data/fallas.js`; `aLaBase`, `game.js:880-893`). El último no se puede mandar. SHIFT+R manda a todos los fallados (`game.js:898-914`).
- **¿Está justificada?** Decisión: quedarte con menos vidas en el aire durante 90 s a cambio de recuperar un avión entero. **justificada**, y gana peso con pocas vidas.

### Fallas al arrancar (CON FALLAS) y taller
- **Qué es:** en cada salida cada avión tira un dado por sistema: reabastecimiento 15 %, lanzador de bombas 10 %, cañones 5 %, altímetro 3 %, con grado leve/media/total y un máximo de 2 fallas (`SISTEMAS`, `fallas.js`). Se multiplica por el perfil (A-4 ×1,3, Super Étendard ×0,5) y por el frío, con tope (`FALLAS_K`). Una explosión cerca tiene 25 % de romper algo (`ESQUIRLA`). Con escuadrilla de 1, como mucho una falla leve (`acotarFlota`, `game.js:850-865`).
- **Al despegar:** los fallados se van solos al taller y despegás con los sanos (`tallerAlDespegar`, `game.js:921-935`).
- **¿Está justificada?** Las fallas que aparecen en vuelo (esquirlas, el buque siguiente del CICLO) crean la decisión de [R]. Las del arranque se resuelven solas, así que ahí la decisión desaparece: solo bajan vidas durante 90 s. **débil** al arranque, **justificada** en vuelo.

### Dificultad (PATRIA y CICLO)
- **Qué es:** FÁCIL 8 aviones (presión ×0,75, ayudas), NORMAL 6 (×1, ayudas), DIFÍCIL 3 (×1,3, sin marcas de ayuda), CORONADO DE GLORIA 1 (×1,5, sin ayudas) (`DIFICULTADES`, `modos_sueltos.js:22-27`). Se arranca siempre en FÁCIL.
- **¿Está justificada?** Una sola perilla mueve vidas, presión y ayudas. No hay tabla de ranking por dificultad, así que FÁCIL rinde más puntos con menos riesgo *(no verificado si se compensa en otro lado)*. **justificada** como accesibilidad, **débil** para el ranking.

### Aviones y perfiles
- **Qué cambia por avión** (`src/data/perfiles.js`, `src/data/planes.js`): techo en Mach, clase de maniobras (ágil / rígido / pesado), rolido, esquive base, cada cuántos km abre el banco, sesgo de cartas, fallas, frío.
  - **A-4B:** Mach 0,90, lateral ×1,2, rolido ×1,25, esquive 15 %.
  - **A-4C y A-4Q:** Mach 0,90, esquive 10 %, sin el bono ágil.
  - **Dagger y Mirage:** supersónicos (Mach 1,13, 1,30 con AB), maniobras rígidas, sin giros cerrados por debajo de 25 m, sin sonda.
  - **Super Étendard:** Mach 0,97, radar, Exocet, banco cada 8 km sesgado a inteligencia, fallas ×0,5.
  - **Livianos (Pucará, MB-339, Pampa):** más lentos, rolido y esquive altos, banco cada 5 km, sin sonda.
  - **Hércules, Neptune y Guaraní:** pesados, sin piruetas.
  - **Fénix y helicópteros:** sin armas.
- **Dónde se eligen:** en el build sin FULL, solo el A-4B (`game.js:1339`). En FULL, PATRIA y CICLO dejan A-4B, A-4Q, A-4C y Super Étendard (`FULL_PATRIA_CICLO`, `game.js:1333`). LAS ISLAS deja A-4B y A-4Q (`SOBREVUELO`). VIENTOS, solo el A-4B. El libro, el avión de cada fila. El Pampa solo con el pack de apoyo (`PACK_APOYO`).
- **¿Está justificada?** El Super Étendard contra el A-4B es una elección real: menos cartas pero inteligencia y pocas fallas, contra agilidad y más armas. **justificada**. El A-4C y el A-4Q en PATRIA/CICLO: según los datos son un A-4B peor (menos esquive, sin el bono lateral ni de rolido, mismas fallas) y el A-4Q además arranca peor en frío. **sin razón** salvo su tabla de ranking propia o el gusto.

## Modos de juego

> En el menú JUEGO RÁPIDO aparecen CICLO, PATRIA, LAS ISLAS y VIENTOS. ARENA, PASADAS y PERSECUCIÓN están en cuarentena (`MODOS_EN_CUARENTENA`, `src/data/cuarentena.js`). La campaña está bloqueada. El LIBRO DE VUELO abre solo r5 (`LIBRO_PUBLICAS = ['r5']`, `libro_vuelo.js:593`).

### POR LA PATRIA (`survival`)
- **Objetivo:** durar y sumar. No tiene fin: el mapa cubre 400 km (`MAPA.largoKm`).
- **Cómo se pierde:** cae el último avión de la escuadrilla.
- **Qué pesa más:** la rampa por km (nivel = (km/50)^1,3, presión hasta ×3, `RAMPA`); la alarma con estrellas, que multiplica la presión de golpe (`ALARMA`); el director, que afloja o aprieta según cómo te va (`DIRECTOR`); el banco cada 6 km; los costos en puntos; las fallas y [R]; la PENA_MUERTE. La nafta dura unos 2 minutos (`NAFTA_ESCALA 0,25`). Arranca en pista, con 3 s de piloto automático y 1200 m sin radar (`ARRANQUE`). Mundo y clima al azar.
- **¿Fuerza decisiones distintas?** Sí: es el único modo donde se cruzan puntos como moneda, cartas, vidas y fallas. **justificada**. El riesgo es que, sin blanco, la decisión de ruta sea solo "sobrevivir" *(depende del juego, no verificado)*.

### CICLO DE MUERTE (`cycle`)
- **Objetivo:** encadenar buques al azar sin briefing; cada buque arranca un tramo nuevo con puntaje, vidas, estrellas, km y fallas heredados (`siguienteBlanco`, `game.js:7290-7320`). Entre buque y buque solo hay mar (`suelosCiclo`).
- **Ritmo:** el primer 30 % del tramo es zona tranquila; después entra la ZONA DE RADAR y la presión sube hasta el buque (`CICLO_RITMO`, `game.js:7287`, `game.js:565-575`). Al salir del buque, el escape arranca con presión ×1,35 y salen 3–5 escoltas a buscarte (`ESCAPE_CICLO`).
- **Puntos:** lo que hacés en la pasada (piezas, bomba, la que pasó cerca 250, la que pegó sin estallar 400) queda en juego y se cobra solo si cruzás el buque con vida, más 300 de pasada (`blanco.js:325-345`, `data/blanco.js:203-205`). Errar el Exocet resta 3000 (`game.js:4199`). Hay carta por buque que dejás atrás con vida, aunque lo hayas errado.
- **Cómo se pierde:** igual que PATRIA.
- **¿Fuerza decisiones distintas?** Sí. "Lo juntado se pierde si caés" convierte cada pasada en apostar o asegurar, algo que PATRIA no tiene. **justificada**.

### LIBRO DE VUELO (salidas históricas r1–r6; abierta solo r5, ATAQUE AL INVENCIBLE)
- **Objetivo:** cumplir la salida real (hundir o alcanzar el buque, o en r6 encontrar la mancha del Belgrano).
- **Reglas:** los Skyhawk y el Super Étendard tienen una sola vida (`squad: 1`). Los demás de la escuadrilla despegan y vuelan como compañeros de la máquina (`despeganCon`). Si te bajan, perdés la misión. En r5 elegís entre lanzar el Exocet (Super Étendard: encontrar, fijar y lanzar) o escoltarlo (A-4C: cuidar el misil hasta el portaaviones y después tirar 3 bombas) (`libro_vuelo.js:445-523`). Despegue a mano solo en r5; en las demás es automático. La Chancha llega cuando la nafta entra al rojo (`chanchaAlRojo`).
- **Puntos:** suben a `MISION_r5`, `MISION_r5_<avion>` y `AVION_<avion>`.
- **¿Fuerza decisiones distintas?** Sí: una vida y una tarea fija (lanzar o escoltar) cambian el juego de "aguantar" a "cumplir". **justificada**. El puntaje acá es secundario.

### VIENTOS DEL ATLÁNTICO · PAZ
- **Objetivo:** volar tranquilo con el A-4B. No termina solo: se sale desde la pausa (objetivo a 400 km).
- **Puntos** (`PUNTOS_VIENTOS`, `src/data/vientos.js`; `src/systems/puntosVientos.js`): 5/s en el aire, 100 por km, 12/s por debajo de 6 m, 150 por pirueta, 120 por pasar a menos de 8 m de fauna, y los roces de siempre (75 / 250).
- **Riesgo:** postes, torres, casas, olas y pájaros matan. La nafta se gasta y hay Chancha. Clima que cambia cada 3–6 km (frío, hielo, lluvia).
- **¿Fuerza decisiones distintas?** Es un modo para relajarse; la única decisión es cuánto arriesgar al ras o cerca de la fauna. **débil** como juego, buscado así por el autor. Las piruetas pagan 150 sin riesgo (salvo chocar), así que hacer piruetas sin parar es la estrategia obvia *(depende del juego, no verificado)*.

### VIENTOS DEL ATLÁNTICO · DESTREZA (los aros)
- **Objetivo:** encadenar aros en series de 5 a 8 que trazan una curva: al ras, por las lomas o dentro de las nubes (`AROS`, `vientos.js`).
- **Tipos:** atravesable, disparable o ambos (60/20/20). Antes de arrancar elegís solo atravesar, solo disparos o ambos, y cada opción tiene su ranking.
- **Multiplicador:** los primeros 5 de la racha son verdes y pagan 100. Desde el 6.º son dorados y pagan 100 × n (el 6.º ×6, el 7.º ×7…). Errar uno o morir vuelve la racha a cero (`multAro`, `ptsAro`, `cortar`, `src/systems/aros.js`). Suma además los puntos de PAZ.
- **Variedad:** tamaños de ×0,6 a ×2,1 y aros que se mueven en vertical, horizontal, en círculo o en S (`ARO_VARIA`).
- **¿Fuerza decisiones distintas?** Sí: con racha alta, cada aro difícil pide elegir entre el riesgo de chocar y el de perder el multiplicador. El multiplicador sin tope hace que la racha valga más que todo lo demás. **justificada**. Cobrar la racha en juego está pendiente según la memoria del proyecto, sin pedido.

### LAS ISLAS (sobrevuelo libre)
- **Objetivo:** sin objetivo único. Juntás puntos destruyendo blancos británicos: radar 1200, Rapier 1000, Harrier 1500, soldado 120… Lo argentino resta 800 (`PUNTOS`, `FUEGO_AMIGO`, `islas_teatro.js:132-134`). Bajar un avión da 1500; hundir un buque, 6000 (`systems/islas/islas.js:854, 868`).
- **Al entrar (25/12):** velo negro hasta que el paisaje está dibujado; el vuelo y el reloj esperan.
- **Viaje rápido (25/12, `core/viaje.js`):** solo volando. Llega nivelado, por encima de lo que haya adelante, y 3 s sin misiles.
- **Mapa (25/12):** flechas, Q/E, cruceta y L1/R1 recorren todos los lugares en ronda; WASD, stick y mouse mueven el cursor.
- **Banderas (25/12):** quedan pocas argentinas (terminal, 4 puestos, buques y algunos pozos de San Carlos), cada una gastada distinto. Donde hay una, el puesto es nuestro.
- **Economía:** aterrizás en la BAM Malvinas para comprar en la tienda y recargar. La nafta dura unos 5 minutos (`NAFTA_ISLAS`). Una sola bomba (`ISLAS_BOMBAS`). Solo A-4B o A-4Q. La eyección paga según la zona.
- **Puntos fuera de la corrida:** como es corrida de herramienta (`S.test`), no suma a la cuenta ni sube al ranking.
- **¿Fuerza decisiones distintas?** Sí: elegir blancos, cuándo volver a comprar y dónde eyectarse son decisiones de mapa abierto que el pasillo no tiene. **justificada**. Como no hay marcador que guarde nada, la motivación a largo plazo es **débil**.

### Tutorial (4 etapas)
- Enseña las mecánicas. Fuera del build FULL, cada etapa se abre al terminar la anterior (`game.js:3294`). Según la memoria del proyecto, solo la etapa 4 mata. No sube puntos.

### ARENA, PASADAS y PERSECUCIÓN (en cuarentena)
- Siguen compilando, pero no tienen fila en el menú (`cuarentena.js`).
- **ARENA:** puntos por zona y +1200 (`systems/arena.js:191, 204`).
- **PASADAS:** sapitos, roces y zonas (`systems/pasada.js:218-585`).
- **PERSECUCIÓN:** puntos por segundo y por tirón, × multiplicador de altura (`systems/persec.js:205, 365`).
- **¿Fuerzan decisiones distintas?** No se juegan hoy. No los evalué.

### Demo / build sin FULL
- **Aviones:** solo el A-4B en cualquier modo (`game.js:1339`).
- **Libro:** solo r5, igual que la FULL (`LIBRO_ABIERTAS_DEMO`).
- **Tutorial:** etapas en orden.
- **Campaña:** bloqueada en todos los builds.

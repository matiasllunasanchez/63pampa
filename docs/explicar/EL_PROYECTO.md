# El proyecto: qué es Rasante y cómo contarlo

> **Al 25/12/2026** (versión 0.37.0, rama `dev`). La primera mitad es para entenderlo; la segunda, [para exponerlo](#para-exponerlo).
> Las respuestas salen solo de lo que está escrito en el repo. Donde no hay nada escrito dice **FALTA TU RESPUESTA**.

### Qué actualizar y cuándo

| Si cambia… | Tocá… |
|---|---|
| Un modo o una salida se abre o se cierra ([cuarentena.js](../../src/data/cuarentena.js), [libro_vuelo.js](../../src/data/libro_vuelo.js)) | «Qué se puede jugar hoy» y la versión de 3 minutos |
| Sale una versión | «La historia» y «Estado» |
| Cambian los textos de Steam ([STEAM_TEXTOS_PARA_PEGAR](../publicacion/STEAM_TEXTOS_PARA_PEGAR.md)) | todo lo citado entre comillas |
| Matías contesta un **FALTA TU RESPUESTA** | ese punto y [la lista del final](#falta-tu-respuesta) |

---

## Qué es

**Rasante es un arcade de vuelo retro sobre la Guerra de Malvinas, contada desde la cabina argentina.** Un solo objetivo: volar bajo y volver.

- **No es un simulador:** «es rápido y directo, pero con lo difícil de verdad» ([textos de Steam](../publicacion/STEAM_TEXTOS_PARA_PEGAR.md)).
- **Tampoco es Ace Combat:** «es un arcade que intenta transmitir las complejidades que tenían nuestros pilotos durante la guerra, sin dejar de lado la adrenalina y la diversión» ([PLAN_MARKETING](../publicacion/PLAN_MARKETING.md)).

## Por qué existe

En palabras de Matías ([STEAM_TIENDA](../publicacion/STEAM_TIENDA.md)):

> «Soy ingeniero en informática y siempre quise hacer un juego, pero nunca tuve la motivación suficiente. Hasta que un día simplemente sucedió.»

> «No lo hice por dinero sino para despertar curiosidad.»

> «Para muchos, Malvinas es una bandera en la cancha, una frase de un cantito o un sticker de las islas en el auto.»

> «Si después de una misión te quedás con ganas de googlear un poco sobre el tema, entonces cumplió su objetivo. Es un homenaje a los que pusieron el cuerpo, y a los que no volvieron.»

En la pantalla de agradecimientos cuenta que lo motivó el trabajo de **@malvinasdiaxdia**: «Es el mejor documental sobre Malvinas. Lejos.»

## La idea y el tono

La tesis está escrita en el [apéndice del guion](../historia/GUION_LECTURA_APENDICE.md) (ojo: cuenta el final de la campaña):

1. **La culpa es de los de arriba.** «Nunca de los que pelearon.»
2. **El enemigo no es el inglés. El enemigo es la guerra.** «El juego no festeja muertes: las cuenta.»
3. **El coraje no redime a la guerra.**

De ahí salen reglas concretas:

| Regla | Dónde está |
|---|---|
| El punto de vista es argentino y se dice de frente. El respeto por los que pelearon es igual para los dos lados | [PREGUNTAS_HISTORICAS](../historia/PREGUNTAS_HISTORICAS.md), «ARA General Belgrano» |
| Las placas dan el hecho, el costo en gente y algo que el jugador se lleva. Muchas veces son generosas con el otro lado: «eso es lo que separa a este juego de un juego de propaganda» | [PLACAS_HISTORICAS](../historia/PLACAS_HISTORICAS.md) |
| Los personajes son ficticios; los hechos no | [PLACAS_HISTORICAS](../historia/PLACAS_HISTORICAS.md) |
| Si algo se cambió para poder jugarlo, se avisa | [PLACAS_HISTORICAS](../historia/PLACAS_HISTORICAS.md); la lista entera, en [LICENCIAS_Y_REALIDAD](LICENCIAS_Y_REALIDAD.md) |

---

## Qué se puede jugar hoy

| Modo | De qué va |
|---|---|
| **Tutorial** | Lo básico, en cuatro etapas |
| **Libro de vuelo** | Salidas reales. Contexto, avión, vuelo y lo que pasó. Hoy hay una abierta: el ataque al Invencible, 30/5/1982 |
| **POR LA PATRIA** | Puntaje infinito hasta morir |
| **CICLO DE MUERTE** | Objetivos al azar, cada vez más difícil |
| **LAS ISLAS** | Vuelo libre sobre el relieve real, 24/5/1982 |
| **VIENTOS DEL ATLÁNTICO** | En paz, o juntando aros |
| **CONTRARRELOJ** | Apostás puntos a juntar los aros a tiempo |

Alrededor: álbum de estampitas, estadísticas, logros y ranking de Steam. En español e inglés, con teclado, mouse o joystick.

**Lo que viene:** la campaña **«El cuaderno de Mateo»**, 14 misiones. Esteban, «Tero», vuela un A-4 en una escuadrilla ficticia; su hijo Mateo está en un pozo de las islas. Aparece bloqueada en el menú y no tiene fecha: «prefiero tardar un poco más y que salga bien».

## Qué lo hace distinto

1. **El peligro no es solo el enemigo.** El combustible, la sal en el vidrio, las fallas y las bombas que pegan y no explotan.
2. **La frustración es a propósito.** «Aunque hagas todo bien, la bomba no detonaba» ([bombas.js](../../src/data/bombas.js)).
3. **Volar bajo es la mecánica central**, y es también lo que hacían.
4. **Termina contando lo que pasó**, salga como salga tu vuelo.
5. **El tablero está lleno de relojes** porque esa es la experiencia.
6. **Anota sus dudas.** Hay un documento con lo que no está confirmado.

---

## La historia

Fechas del [CHANGELOG](../../CHANGELOG.md) y del historial de git.

| Cuándo | Qué |
|---|---|
| 17/7/2026 | Primer prototipo. Empieza de costado y pasa a la vista de atrás el mismo día |
| 19/7/2026 | Pasa a Electron: deja de ser una página y es un programa |
| 12/10/2026 | Se escriben las primeras salidas reales del Libro de vuelo |
| 24–25/11/2026 | 0.1.0, primera prueba cerrada en Steam |
| 26/11/2026 | 0.4.0, el rescate del Belgrano |
| 23/12/2026 | 0.32.0, el mundo dibujado de nuevo viene prendido; 0.33.0, logros |
| 25/12/2026 | 0.37.0, batalla en tierra en Puerto San Carlos |

## Equipo y créditos

- **Lo hizo una sola persona**, Matías Luna, «con mucha ayuda de la inteligencia artificial» ([STEAM_TIENDA](../publicacion/STEAM_TIENDA.md)). Qué hizo la IA y qué no: [TECNOLOGIA](TECNOLOGIA.md#hecho-con-ayuda-de-ia).
- **Agradecimientos en el juego:** @malvinasdiaxdia.
- **Propuesto, sin aprobar:** Voces de Malvinas, el canal de la entrevista a un piloto de A-4C ([CREDITOS_PENDIENTES](../publicacion/CREDITOS_PENDIENTES.md)).
- **Tipografías** y sus permisos: [CREDITOS_PENDIENTES](../publicacion/CREDITOS_PENDIENTES.md).
- **Datos del relieve:** Mapzen / Tilezen, con SRTM y ETOPO1 ([islas_dem.js](../../src/data/islas_dem.js) pide ponerlo en los créditos antes de publicar).

## Estado

- **Al 25/12/2026:** 0.37.0. Lo nuevo «todavía no se jugó, y no se probó en Windows ni con un joystick de verdad» ([CHANGELOG](../../CHANGELOG.md)).
- **Precio:** gratis en acceso anticipado, y «tenemos pensado mantenerlo gratis» después.
- **Lanzamiento:** sale en acceso anticipado, en Steam. **El repo no dice la fecha: FALTA TU RESPUESTA** (F-01).

---

# Para exponerlo

## En 30 segundos

> Rasante es un juego de aviones sobre Malvinas, contado desde la cabina argentina. No es un simulador: es un arcade, rápido. Pero lo difícil es lo que fue difícil de verdad: volar pegado al agua para que no te vea el radar, con el combustible justo, y con bombas que muchas veces pegaban y no explotaban. Lo hice solo, con mucha ayuda de inteligencia artificial, y es gratis. Si después de jugar te dan ganas de buscar qué pasó, cumplió.

## En 3 minutos

> **[La puerta]** Para muchos, Malvinas es una bandera en la cancha o un sticker en el auto. Yo quería que alguien, jugando, se preguntara qué hubo detrás.
>
> **[Qué es]** Rasante es un arcade de vuelo. Tenés un solo objetivo: volar bajo y volver. Si subís, te ve el radar. Si te ve el radar, vienen los Harrier. Si te quedás abajo, tenés las olas y la sal que te tapa el vidrio.
>
> **[Lo real]** Hay un Libro de vuelo con salidas que pasaron. Hoy se puede volar una: el ataque al Invencible, el 30 de mayo de 1982. Elegís el Super Étendard con el último Exocet, o el A-4C que va atrás. Y al final, ganes o pierdas, el juego te cuenta lo que pasó.
>
> **[La frustración]** Mi decisión favorita es la más antipática. Podés hacer todo perfecto, pegarle al buque, y que la bomba no explote. Es a propósito: a ellos les pasaba.
>
> **[La honestidad]** Es un juego, así que me tomo libertades. El avión hace piruetas que no hacía y el tiempo se frena. Pero llevo una lista de cada libertad y otra de lo que todavía no pude confirmar.
>
> **[Cómo se hizo]** Lo hice solo, con mucha ayuda de la inteligencia artificial en el código, las imágenes y la música. Lo mío fue la idea, la investigación, la historia y cómo contarla.
>
> **[El cierre]** El enemigo no es el inglés: el enemigo es la guerra. Es un homenaje a los que pusieron el cuerpo, y a los que no volvieron.

«Mi decisión favorita» es una forma de decirlo que escribí yo, no una frase tuya: cambiala si no te representa.

## Esquema de una charla

| # | Parte | Qué mostrar | De dónde sacar el material |
|---|---|---|---|
| 1 | Por qué Malvinas en un juego | El menú y la dedicatoria | [Por qué existe](#por-qué-existe) |
| 2 | Volar bajo | Jugar un minuto: bajo, alto, radar, Harrier | R-VU-01 a R-VU-03 |
| 3 | La bomba que no explota | Una suelta fallida | R-AR-01 y L-AR-02 |
| 4 | Real contra inventado | La tabla de licencias, dos o tres filas | [LICENCIAS_Y_REALIDAD](LICENCIAS_Y_REALIDAD.md) |
| 5 | Las dos versiones del Invencible | El final de la salida | «El Invencible, con las dos versiones», ahí mismo |
| 6 | Cómo se dibuja | Un avión: modelo, hoja, luz | [TECNOLOGIA](TECNOLOGIA.md#aviones-con-luz-de-verdad-sin-3d-en-vivo) |
| 7 | Una persona y la IA | Qué hizo cada uno | [TECNOLOGIA](TECNOLOGIA.md#hecho-con-ayuda-de-ia) |
| 8 | Lo que viene | La campaña bloqueada | [Qué se puede jugar hoy](#qué-se-puede-jugar-hoy) |
| 9 | Preguntas | — | abajo |

**Tres historias que funcionan solas:** la máquina de hacer fideos con la que cortaron el aluminio (R-AR-08), la silicona en el parabrisas (R-VU-06) y los dos únicos aviones cisterna (R-AV-03).

**Cuidado al exponer:** nada de la lista `C` se dice como hecho. En especial, **la frase del cierre** (C-GE-02) no se atribuye a nadie hasta resolverla, y las citas del piloto entrevistado hay que confirmarlas en el video ([TESTIMONIO_URETA](../historia/TESTIMONIO_URETA.md)).

---

## Preguntas difíciles

### ¿No glorifica la guerra?
La tesis escrita es la contraria: «La guerra no produce nada bueno». El juego «no festeja muertes: las cuenta», y la responsabilidad se la pone a los que mandaron, de los dos lados, nunca a los que pelearon ([apéndice del guion](../historia/GUION_LECTURA_APENDICE.md)).
**Ojo:** eso está sobre todo en la campaña, que hoy está bloqueada. En los modos rápidos se hacen puntos derribando aviones. Cómo contestás a eso: **FALTA TU RESPUESTA** (F-02).

### ¿Está bien hacer un juego divertido con esto?
«Rasante intenta ser divertido. Pero si después de una misión te quedás con ganas de googlear un poco sobre el tema, entonces cumplió su objetivo» ([STEAM_TIENDA](../publicacion/STEAM_TIENDA.md)).

### ¿Hablaste con veteranos? ¿Qué opinan?
El repo registra testimonios publicados y una entrevista en video, no una consulta directa a veteranos ni a familias. **FALTA TU RESPUESTA** (F-03).

Conviene llegar con esto pensado: con otro juego sobre Malvinas, el presidente del Centro y Museo de Ex Combatientes se opuso en público. El plan de difusión sugiere acercarse a centros de veteranos antes de una campaña grande ([PLAN_MARKETING](../publicacion/PLAN_MARKETING.md), punto 5).

### ¿Es fiel a la historia?
En los hechos, intenta serlo: fechas, buques, aviones y bajas tienen su documento. En cómo se vuela, es un arcade. Las tres listas están en [LICENCIAS_Y_REALIDAD](LICENCIAS_Y_REALIDAD.md): lo real, lo cambiado y lo que falta confirmar.

### ¿Le pegaron al Invencible?
El juego afirma la versión argentina: el Exocet y las bombas lo alcanzaron, y los pilotos lo contaron igual al ser interrogados por separado. La británica lo niega. El repo tiene anotadas las dos ([PLAN_INVINCIBLE](../historia/misiones/PLAN_INVINCIBLE.md)).

### ¿Y el lado británico?
El punto de vista es argentino y está declarado. A los que pelearon, de los dos lados, los trata con el mismo respeto. Hay una idea para después del lanzamiento: misiones británicas gratis, espejo de las argentinas. El lema es «REALIDAD, no RIVALIDAD» ([FUTURO_LADO_BRITANICO](../historia/misiones/FUTURO_LADO_BRITANICO.md)). Es una idea, no una promesa.

### ¿Por qué «Malvinas» y no «Falklands»?
El juego usa los nombres argentinos. La dedicatoria del guion dice que las islas «continúan siendo objeto de un reclamo de soberanía», «por medios diplomáticos y conforme al derecho internacional» ([GUION_3](../historia/GUION_3.md)). Una respuesta tuya para afuera: **FALTA TU RESPUESTA** (F-04).

### ¿Usa nombres de personas reales?
Los personajes son inventados y la regla escrita es no poner nombres reales en pantalla. **Hoy hay una excepción sin resolver** en la salida del Invencible (D-PE-01). Antes de contestar que no, hay que decidirla: **FALTA TU RESPUESTA** (F-05).

### ¿Es gratis? ¿Cuál es el negocio?
Gratis en acceso anticipado, y la idea es mantenerlo así ([textos de Steam](../publicacion/STEAM_TEXTOS_PARA_PEGAR.md)). «No lo hice por dinero.» Si te preguntan cómo se sostiene: **FALTA TU RESPUESTA** (F-06).

### ¿Lo hizo la IA?
«Rasante lo hice solo, con mucha ayuda de la inteligencia artificial. Gran parte del código, las imágenes y la música se generaron con IA. Lo mío fue la idea, la investigación, la historia de la campaña y la forma de contar lo que se vivió en el aire» ([STEAM_TIENDA](../publicacion/STEAM_TIENDA.md)).
La línea del proyecto: «No esconder la IA: Steam ya la declara. Lo que hay que mostrar son las decisiones» ([ANALISIS_UI_PARECE_IA](../proyecto/ANALISIS_UI_PARECE_IA.md)).

### ¿No le saca trabajo a artistas y músicos?
**FALTA TU RESPUESTA** (F-07).

### ¿Las voces son de personas o de IA?
El repo no dice de dónde salieron las grabaciones de los pilotos. **FALTA TU RESPUESTA** (F-08).

### ¿Por qué acceso anticipado?
«Me interesa saber qué sienten los jugadores al volar y pelear antes de terminar la campaña» ([textos de Steam](../publicacion/STEAM_TEXTOS_PARA_PEGAR.md)).

### ¿Cuándo sale la campaña?
«Todavía no tengo una fecha: prefiero tardar un poco más y que salga bien» (mismo texto).

### ¿Es para chicos?
**FALTA TU RESPUESTA** (F-09).

---

## FALTA TU RESPUESTA

| Id | Qué falta |
|---|---|
| **F-01** | La fecha de lanzamiento, escrita en el repo |
| **F-02** | Cómo contestás que los modos rápidos dan puntos por derribar |
| **F-03** | Si hablaste con veteranos o familias, y qué te dijeron |
| **F-04** | Tu respuesta sobre el nombre de las islas, para público de afuera |
| **F-05** | Los apellidos reales en la salida del Invencible: ¿se quedan, con permiso, o se cambian? |
| **F-06** | Cómo se sostiene un juego gratis |
| **F-07** | IA y trabajo de artistas y músicos |
| **F-08** | De dónde salen las voces de los pilotos |
| **F-09** | Para qué edad es |
